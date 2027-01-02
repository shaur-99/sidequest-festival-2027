(() => {
  const root = document.getElementById('opening');
  const app = root.querySelector('.sra');
  const $ = sel => app.querySelector(sel);
  const out = name => app.querySelector(`[data-out="${name}"]`);
  const steps = [...app.querySelectorAll('[data-step]')];
  const state = { email: '', tickets: [], closed: false, ticket: null, song: null };
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const label = t => t.name ? `Ticket ${t.number} · ${t.name}` : `Ticket ${t.number}`;
  const who = t => t.name || `Ticket ${t.number}`;

  const api = async (path, body) => {
    const res = await fetch(`/api/song-request/${path}`, body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : {});
    let data = {}; try { data = await res.json(); } catch {}
    return { status: res.status, data };
  };

  const show = name => {
    steps.forEach(s => { s.hidden = s.dataset.step !== name; });
    root.classList.toggle('is-deep', name !== 'email');
    const step = steps.find(s => s.dataset.step === name);
    if (name !== 'email') { window.scrollTo({ top: 0 }); step.querySelector('.sra__h')?.focus({ preventScroll: true }); }
  };
  const say = (node, text) => { node.textContent = text || ''; node.hidden = !text; };

  const songCard = (song, extra) => {
    const card = el('div', 'sra__songcard');
    const img = el('img', 'sra__art'); img.alt = ''; img.loading = 'lazy'; img.width = 56; img.height = 56;
    if (song.artwork) img.src = song.artwork; else img.classList.add('is-empty');
    const text = el('span', 'sra__songtext');
    text.append(el('span', 'sra__title', song.title), el('span', 'sra__artist', extra ? `${song.artist} · ${extra}` : song.artist));
    card.append(img, text);
    return card;
  };

  // Step 1
  const find = $('.sra__find');
  const findMsg = find.querySelector('.sra__msg');
  const findBtn = find.querySelector('button');
  find.addEventListener('submit', async event => {
    event.preventDefault();
    const email = find.email.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email)) { say(findMsg, "That doesn't look like an email address."); find.email.focus(); return; }
    say(findMsg, ''); findBtn.disabled = true;
    try {
      const { status, data } = await api('tickets', { email });
      if (status === 400) say(findMsg, "That doesn't look like an email address.");
      else if (status !== 200) say(findMsg, ({ not_set_up: "Song requests aren't switched on yet. Check back soon.", bad_key: "Song requests can't reach Ticket Tailor right now. We're on it." })[data.error] || `Song requests aren't working right now. Try again in a minute. (${data.error || 'error'} ${status})`);
      else if (!data.tickets.length) say(findMsg, "We couldn't find a ticket under that email. Try the one on your Ticket Tailor confirmation.");
      else {
        Object.assign(state, { email, tickets: data.tickets, closed: data.closed });
        try { sessionStorage.setItem('sq-song-email', email); } catch {}
        renderTickets(); show('tickets');
      }
    } catch { say(findMsg, "That didn't go through. Check your connection and try again."); }
    findBtn.disabled = false;
  });

  // Step 2
  const renderTickets = () => {
    out('email').textContent = state.email;
    const n = state.tickets.length;
    out('count').textContent = n === 1 ? 'Your ticket' : `${n} tickets on this email`;
    out('closed').hidden = !state.closed;
    out('ticketinvite').hidden = !state.tickets.some(t => t.song); // once they've picked, invite friends here too
    const list = out('tickets'); list.replaceChildren();
    for (const t of state.tickets) {
      const li = el('li', 'sra__ticket');
      const head = el('div', 'sra__thead');
      head.append(el('span', 'sra__tname', label(t)));
      if (t.song) {
        const done = el('span', 'sra__locked', 'Locked in');
        head.append(done); li.append(head, songCard(t.song));
      } else {
        head.append(el('span', 'sra__none', 'No song yet'));
        const pick = el('button', 'm-btn sra__pick'); pick.type = 'button';
        pick.append(el('span', 'm-btn__label', 'Pick a song'));
        pick.disabled = state.closed;
        pick.addEventListener('click', () => startPick(t));
        li.classList.add('is-open'); li.append(head, pick);
      }
      list.append(li);
    }
  };

  // Step 3
  const q = $('#sra-q');
  const results = out('results');
  const status = out('status');
  const lockBtn = $('[data-action="lock"]');
  const lockMsg = out('lockmsg');
  let timer, ctrl;
  const startPick = t => {
    Object.assign(state, { ticket: t, song: null });
    out('ticket').textContent = label(t);
    q.value = ''; results.replaceChildren(); status.textContent = 'Type a song or an artist.';
    say(lockMsg, ''); updateLock(); show('pick'); q.focus({ preventScroll: true });
  };
  const updateLock = () => {
    lockBtn.disabled = !state.song;
    out('lock').textContent = state.song ? `Lock in for ${who(state.ticket)}` : 'Pick a song first';
  };
  const search = async term => {
    ctrl?.abort(); ctrl = new AbortController();
    status.textContent = 'Searching…';
    try {
      const res = await fetch(`/api/song-request/search?q=${encodeURIComponent(term)}`, { signal: ctrl.signal });
      const { results: songs = [] } = await res.json();
      results.replaceChildren();
      status.textContent = songs.length ? '' : `No songs found for "${term}".`;
      for (const song of songs) {
        const li = el('li');
        const b = el('button', 'sra__result'); b.type = 'button'; b.setAttribute('aria-pressed', 'false');
        b.append(songCard(song, song.explicit ? 'Explicit' : ''));
        b.insertAdjacentHTML('beforeend', '<svg class="sra__check" aria-hidden="true" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>');
        b.addEventListener('click', () => {
          results.querySelectorAll('[aria-pressed="true"]').forEach(x => x.setAttribute('aria-pressed', 'false'));
          b.setAttribute('aria-pressed', 'true'); state.song = song; say(lockMsg, ''); updateLock();
        });
        li.append(b); results.append(li);
      }
      if (state.song && !songs.some(s => s.id === state.song.id)) { state.song = null; updateLock(); }
    } catch (e) { if (e.name !== 'AbortError') status.textContent = "Search isn't working right now. Try again."; }
  };
  q.addEventListener('input', () => {
    clearTimeout(timer);
    const term = q.value.trim();
    if (term.length < 2) { ctrl?.abort(); results.replaceChildren(); status.textContent = 'Type a song or an artist.'; state.song = null; updateLock(); return; }
    timer = setTimeout(() => search(term), 300);
  });
  q.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); clearTimeout(timer); if (q.value.trim().length >= 2) search(q.value.trim()); } });

  lockBtn.addEventListener('click', async () => {
    const t = state.ticket; if (!t || !state.song) return;
    lockBtn.disabled = true; say(lockMsg, '');
    try {
      const { status: code, data } = await api('save', { email: state.email, ticketId: t.id, song: state.song });
      if (code === 200) { t.song = data.song; showDone(t, false); return; }
      if (code === 409) { t.song = data.song; showDone(t, true); return; }
      say(lockMsg, code === 423 ? 'Requests are closed for this event.' : code === 403 ? "That ticket isn't on this email any more." : "That didn't lock in. Try again in a minute.");
    } catch { say(lockMsg, "That didn't go through. Check your connection and try again."); }
    lockBtn.disabled = false;
  });

  // Step 4
  let copyTimer;
  const copyInvite = async btn => {
    const link = btn.dataset.link, lbl = btn.querySelector('.m-btn__label');
    let ok = false;
    try { await navigator.clipboard.writeText(link); ok = true; } catch {
      const t = document.createElement('textarea'); t.value = link; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.append(t); t.select(); try { ok = document.execCommand('copy'); } catch {} t.remove();
    }
    lbl.textContent = ok ? 'Link copied' : link;
    clearTimeout(copyTimer); copyTimer = setTimeout(() => { lbl.textContent = 'Copy invite link'; }, 2500);
  };
  const nextBtn = $('[data-action="next"]');
  const showDone = (t, already) => {
    // Only shown when the ticket already had a song, so the guest knows their new pick didn't replace it.
    out('donetext').textContent = already ? `${who(t)} already had a song locked in, so that one stays.` : '';
    out('donetext').hidden = !already;
    out('donesong').replaceChildren(t.song ? songCard(t.song, `Ticket ${t.number}`) : '');
    const done = state.tickets.filter(x => x.song).length, n = state.tickets.length;
    out('progress').textContent = n > 1 ? `${done} of ${n} tickets on this email have a song` : '';
    const next = state.tickets.find(x => !x.song);
    nextBtn.hidden = !next || state.closed;
    if (next) out('nextlabel').textContent = `Pick for ${label(next)}`;
    renderTickets(); show('done');
  };
  nextBtn.addEventListener('click', () => { const next = state.tickets.find(x => !x.song); if (next) startPick(next); });

  app.addEventListener('click', e => {
    const action = e.target.closest('[data-action]')?.dataset.action;
    if (action === 'tickets') { renderTickets(); show('tickets'); }
    if (action === 'copy') copyInvite(e.target.closest('[data-action]'));
    if (action === 'restart') { try { sessionStorage.removeItem('sq-song-email'); } catch {} find.reset(); say(findMsg, ''); show('email'); find.email.focus(); }
  });

  try { const saved = sessionStorage.getItem('sq-song-email'); if (saved) { find.email.value = saved; } } catch {}
})();
