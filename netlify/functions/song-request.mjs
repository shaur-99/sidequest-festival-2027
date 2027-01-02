// Song requests: one song per Sidequest ticket.
//
// Routes (all under /api/song-request/):
//   POST tickets   {email}                       -> the tickets under that email, with any song already locked in
//   POST save      {email, ticketId, song}       -> locks in one song for one ticket; refuses a ticket that has one
//   GET  search?q= ...                           -> song search (Apple's iTunes Search API), with album covers
//   GET  admin     (x-dj-password header)        -> every request, grouped by song, for the DJ page
//   POST admin     {action: "close" | "open"}    -> stop or restart new requests
//
// Netlify environment variables (Project configuration -> Environment variables):
//   TT_API_KEY    Ticket Tailor API key (Box office settings -> API). Needs read access to orders and issued tickets.
//   DJ_PASSWORD   password for /song-request/dj
//   SQ_EVENT_ID   optional; the event number in your Ticket Tailor links (buytickets.at/sidequest1/2542022). Defaults to 2542022.
//
// Requests are stored in Netlify Blobs (store "song-requests"), one entry per ticket at req/<ticket id>.
// The write uses onlyIfNew, so a ticket can never get a second song, even if two saves race.

import { getStore } from '@netlify/blobs';

const TT = 'https://api.tickettailor.com/v1';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
// Ticket Tailor silently ignores a filter it doesn't like and returns every row, so a lookup for one email
// that comes back with more than this many rows is treated as a failed filter, never as that person's tickets.
const MAX_ROWS_FOR_ONE_EMAIL = 30;

const json = (status, body) => new Response(JSON.stringify(body), {
  status,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
});

export const store = () => getStore({ name: 'song-requests', consistency: 'strong' });

const eventId = () => String(process.env.SQ_EVENT_ID || '2542022').replace(/^(es_|ev_)/, '');
const masked = value => typeof value !== 'string' || !value.includes('@') || value.includes('*');
const firstName = t => {
  const name = String(t.first_name || t.full_name || '').trim().split(/\s+/)[0];
  return name ? (name.charAt(0).toUpperCase() + name.slice(1)).slice(0, 40) : '';
};
const isAdmission = t => t && typeof t.id === 'string' && (t.status ?? 'valid') === 'valid' && !t.add_on_id;
const inEvent = (t, id) => {
  const series = String(t.event_series_id ?? '');
  const ev = String(t.event_id ?? '');
  return (!series && !ev) || series.endsWith(id) || ev.endsWith(id);
};

async function tt(path, params) {
  const key = process.env.TT_API_KEY;
  if (!key) throw Object.assign(new Error('TT_API_KEY is not set'), { status: 503 });
  const res = await fetch(`${TT}/${path}?${new URLSearchParams(params)}`, {
    headers: { Accept: 'application/json', Authorization: `Basic ${Buffer.from(`${key}:`).toString('base64')}` },
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    console.error(`Ticket Tailor ${path} failed (${res.status}):`, text);
    let reason = ''; try { const b = JSON.parse(text); reason = String(b.message || b.error || b.errors?.[0]?.message || '').slice(0, 160); } catch {}
    const bad = res.status === 401 || res.status === 403;
    throw Object.assign(new Error(`Ticket Tailor ${path} returned ${res.status}`), { status: bad ? 503 : 502, code: bad ? 'bad_key' : 'tt_error', detail: `${path} ${res.status}${reason ? `: ${reason}` : ''}` });
  }
  const body = await res.json();
  return Array.isArray(body?.data) ? body.data : [];
}

// Every valid admission ticket for this event that the email bought (buyer on the order)
// or holds (attendee email on the ticket). Returns [{ id, name }].
export async function ticketsForEmail(rawEmail) {
  const email = String(rawEmail || '').trim().toLowerCase();
  if (!EMAIL_RE.test(email)) return null;
  const id = eventId();
  const found = new Map();
  const add = (t, orderOk, fallbackName = '') => {
    if (!isAdmission(t) || !inEvent(t, id)) return;
    if (!orderOk && !masked(t.email) && t.email.trim().toLowerCase() !== email) return;
    const name = firstName(t) || fallbackName;
    const had = found.get(t.id);
    if (!had) found.set(t.id, { id: t.id, name });
    else if (!had.name && name) had.name = name;
  };

  // Ticket Tailor has rejected some filter combinations with "One or more fields failed validation" (400).
  // So try the email filter first, and if it is refused, page through the list and match the email here.
  // The event is always checked here rather than in the query, so a series or an event id both work.
  const own = value => !masked(value) && value.trim().toLowerCase() === email;
  const via = {};
  const lookup = async (path, emailOf) => {
    for (const params of [{ email, limit: '100' }, { email }]) {
      try {
        const rows = await tt(path, params);
        if (rows.length <= MAX_ROWS_FOR_ONE_EMAIL) { via[path] = `filter(${Object.keys(params).join('+')})`; return rows; }
        console.error(`${path} returned ${rows.length} rows for one email; the filter was ignored, scanning instead.`);
        break;
      } catch (e) { if (e.status !== 502 || !/ 400/.test(e.detail || '')) throw e; }
    }
    const all = [];
    let after = '', limit = '100';
    for (let page = 0; page < 60; page++) {
      const params = { ...(limit ? { limit } : {}), ...(after ? { starting_after: after } : {}) };
      let rows;
      try { rows = await tt(path, params); }
      catch (e) { if (limit && / 400/.test(e.detail || '')) { limit = ''; page--; continue; } throw e; }
      if (!rows.length || rows[rows.length - 1].id === after) break;
      all.push(...rows);
      after = rows[rows.length - 1].id;
    }
    const mine = all.filter(r => own(emailOf(r)));
    via[path] = `scan(${all.length} rows, ${all.filter(r => masked(emailOf(r))).length} masked, ${mine.length} match)`;
    return mine;
  };
  const results = await Promise.allSettled([
    lookup('orders', o => o.buyer_details?.email ?? o.email),
    lookup('issued_tickets', t => t.email),
  ]);
  const failed = results.filter(r => r.status === 'rejected');
  if (failed.length === results.length) {
    const e = failed[0].reason;
    e.detail = failed.map(r => r.reason?.detail || r.reason?.message).join(' | ');
    throw e;
  }
  failed.forEach(r => console.error('One Ticket Tailor lookup failed; using the other:', r.reason?.detail || r.reason?.message));
  const orders = results[0].value ?? [];
  const issued = results[1].value ?? [];

  for (const order of orders) {
    if (order.status && order.status !== 'completed') continue;
    const buyer = order.buyer_details?.email ?? order.email;
    if (!masked(buyer) && buyer.trim().toLowerCase() !== email) continue;
    const summary = order.event_summary ?? {};
    if (!inEvent({ event_series_id: summary.event_series_id, event_id: summary.event_id }, id)) continue;
    // A ticket often has no holder name of its own; then the buyer's first name is used.
    const buyerName = firstName(order.buyer_details ?? {}) || firstName({ full_name: order.buyer_details?.name });
    for (const t of Array.isArray(order.issued_tickets) ? order.issued_tickets : []) add(t, true, buyerName);
  }
  for (const t of issued) add(t, false);

  return [...found.values()].sort((a, b) => a.id.localeCompare(b.id, 'en', { numeric: true }));
}

const cleanSong = s => {
  if (!s || typeof s !== 'object') return null;
  const song = {
    id: String(s.id ?? '').slice(0, 40),
    title: String(s.title ?? '').trim().slice(0, 200),
    artist: String(s.artist ?? '').trim().slice(0, 200),
    artwork: String(s.artwork ?? ''),
  };
  if (!/^\d{1,20}$/.test(song.id) || !song.title || !song.artist) return null;
  if (!/^https:\/\/[a-z0-9.-]+\.mzstatic\.com\//i.test(song.artwork)) song.artwork = '';
  return song;
};

async function readBody(req) {
  try { return await req.json(); } catch { return {}; }
}

async function isClosed(s) {
  return (await s.get('settings/closed', { type: 'json' }))?.closed === true;
}

async function routeTickets(req) {
  const { email } = await readBody(req);
  const tickets = await ticketsForEmail(email);
  if (!tickets) return json(400, { error: 'bad_email' });
  const s = store();
  const withSongs = await Promise.all(tickets.map(async (t, i) => {
    const r = await s.get(`req/${t.id}`, { type: 'json' });
    return { id: t.id, number: i + 1, name: t.name, song: r?.song ?? null };
  }));
  return json(200, { tickets: withSongs, closed: await isClosed(s) });
}

async function routeSave(req) {
  const { email, ticketId, song: rawSong } = await readBody(req);
  const song = cleanSong(rawSong);
  if (!song) return json(400, { error: 'bad_song' });
  const tickets = await ticketsForEmail(email);
  if (!tickets) return json(400, { error: 'bad_email' });
  const ticket = tickets.find(t => t.id === ticketId);
  if (!ticket) return json(403, { error: 'not_your_ticket' });
  const s = store();
  if (await isClosed(s)) return json(423, { error: 'closed' });
  const entry = { ticketId: ticket.id, name: ticket.name, song, at: new Date().toISOString() };
  const { modified } = await s.setJSON(`req/${ticket.id}`, entry, { onlyIfNew: true });
  if (!modified) {
    const existing = await s.get(`req/${ticket.id}`, { type: 'json' });
    return json(409, { error: 'already_requested', song: existing?.song ?? null });
  }
  return json(200, { ok: true, song });
}

async function routeSearch(url) {
  const q = (url.searchParams.get('q') || '').trim().slice(0, 100);
  if (q.length < 2) return json(200, { results: [] });
  const params = new URLSearchParams({ term: q, media: 'music', entity: 'song', limit: '12', country: 'AU' });
  const res = await fetch(`https://itunes.apple.com/search?${params}`);
  if (!res.ok) return json(502, { error: 'search_failed' });
  const body = await res.json();
  const results = (body.results || []).filter(r => r.trackId && r.trackName).map(r => ({
    id: String(r.trackId),
    title: r.trackName,
    artist: r.artistName || '',
    artwork: String(r.artworkUrl100 || '').replace(/\/\d+x\d+bb\./, '/300x300bb.'),
    explicit: r.trackExplicitness === 'explicit',
  }));
  return new Response(JSON.stringify({ results }), {
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=300' },
  });
}

function djAllowed(req) {
  const pass = process.env.DJ_PASSWORD;
  return Boolean(pass) && req.headers.get('x-dj-password') === pass;
}

async function routeAdmin(req) {
  if (!process.env.DJ_PASSWORD) return json(503, { error: 'no_password_set' });
  if (!djAllowed(req)) return json(401, { error: 'wrong_password' });
  const s = store();
  if (req.method === 'POST') {
    const { action } = await readBody(req);
    if (action !== 'close' && action !== 'open') return json(400, { error: 'bad_action' });
    await s.setJSON('settings/closed', { closed: action === 'close', at: new Date().toISOString() });
    return json(200, { closed: action === 'close' });
  }
  const { blobs } = await s.list({ prefix: 'req/' });
  const entries = (await Promise.all(blobs.map(b => s.get(b.key, { type: 'json' })))).filter(Boolean);
  const songs = new Map();
  for (const e of entries) {
    const k = e.song.id;
    const row = songs.get(k) ?? { ...e.song, count: 0, last: '', by: [] };
    row.count += 1;
    row.by.push(e.name || 'Guest');
    if (e.at > row.last) row.last = e.at;
    songs.set(k, row);
  }
  return json(200, {
    total: entries.length,
    songs: [...songs.values()].sort((a, b) => b.count - a.count || b.last.localeCompare(a.last)),
    requests: entries.sort((a, b) => b.at.localeCompare(a.at)),
    closed: await isClosed(s),
  });
}

// Health check for setup: says which part works, never any secret or guest data.
async function routeStatus() {
  const out = { function: 'ok', ticket_tailor_key_set: Boolean(process.env.TT_API_KEY), dj_password_set: Boolean(process.env.DJ_PASSWORD), event_id: eventId() };
  try { const s = store(); await s.setJSON('settings/ping', { at: new Date().toISOString() }); await s.get('settings/ping', { type: 'json' }); out.storage = 'ok'; }
  catch (e) { out.storage = `error: ${e.name}: ${String(e.message).slice(0, 200)}`; }
  for (const path of ['orders', 'issued_tickets']) {
    if (!out.ticket_tailor_key_set) { out[path] = 'skipped (no key)'; continue; }
    try {
      const res = await fetch(`${TT}/${path}?limit=1`, { headers: { Accept: 'application/json', Authorization: `Basic ${Buffer.from(`${process.env.TT_API_KEY}:`).toString('base64')}` } });
      const text = await res.text();
      out[path] = res.ok ? `ok (${res.status})` : `error ${res.status}: ${text.slice(0, 200)}`;
    } catch (e) { out[path] = `error: ${String(e.message).slice(0, 200)}`; }
  }
  return json(200, out);
}

export default async (req) => {
  const url = new URL(req.url);
  const route = url.pathname.replace(/^\/api\/song-request\/?/, '').replace(/\/$/, '');
  try {
    if (route === 'status' && req.method === 'GET') return await routeStatus();
    if (route === 'tickets' && req.method === 'POST') return await routeTickets(req);
    if (route === 'save' && req.method === 'POST') return await routeSave(req);
    if (route === 'search' && req.method === 'GET') return await routeSearch(url);
    if (route === 'admin' && (req.method === 'GET' || req.method === 'POST')) return await routeAdmin(req);
    return json(404, { error: 'not_found' });
  } catch (error) {
    console.error(error);
    // detail is Ticket Tailor's own error message (no ticket or guest data), so a failed lookup can be diagnosed.
    return json(error.status || 500, { error: error.code || (error.status === 503 ? 'not_set_up' : 'server_error'), detail: error.detail });
  }
};

export const config = { path: '/api/song-request/*' };
