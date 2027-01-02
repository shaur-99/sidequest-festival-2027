# Builds song-request/index.html from the main page: python3 tools/song-request/build.py (run from the repo root).
import re, sys
SRC = 'tools/song-request/'
s = open('index.html').read()
def one(old, new):
    global s
    assert s.count(old) == 1, old[:80]
    s = s.replace(old, new)

s = re.sub(r'((?:href|src|srcset)=")(apple-touch-icon|favicon-|preloader/|sidequest-hero)', r'\1../\2', s)
s = s.replace('url("fonts/', 'url("../fonts/').replace('url("sidequest-hero.', 'url("../sidequest-hero.')
T = 'Song requests — Sidequest, 9 January 2027'
D = 'One song request per ticket for Sidequest on Saturday 9 January 2027 at Mansions, Potts Point.'
s = re.sub(r'<title>.*?</title>', f'<title>{T}</title>', s, count=1)
for prop in ['name="description"', 'property="og:description"']:
    s = re.sub(r'(<meta ' + prop + r' content=")[^"]*', r'\g<1>' + D, s, count=1)
s = re.sub(r'(<meta property="og:title" content=")[^"]*', r'\g<1>' + T, s, count=1)
one('<meta property="og:url" content="https://sidequesttt.com/">', '<meta property="og:url" content="https://sidequesttt.com/song-request/">')
one('<link rel="preconnect" href="https://images.unsplash.com">', '<link rel="preconnect" href="https://is1-ssl.mzstatic.com">')

m = re.search(r'\n(    <!--[^\n]*-->\n)?    <div class="op-count', s); assert m, 'op-count block not found'
a = m.start() + 1; b = s.index('    <h1 class="op-title')
s = s[:a] + s[b:]
one('<a class="op-brand" href="#opening">Sidequest</a>', '<a class="op-brand" href="/">Sidequest</a>')
s = re.sub(r'<h1 class="op-title m-text-2" id="opening-title" style="--len:10">.*?</h1>',
  '<h1 class="op-title m-text-2" id="opening-title" style="--len:9"><span class="op-word op-word--a">YOUR</span> <span class="op-word op-word--b">SONG</span></h1>', s, count=1)
a = s.index('    <div class="op-lower">'); b = s.index('    <p class="op-credit">')
s = s[:a] + open(SRC + 'markup.html').read() + s[b:]

a = s.index('<!-- Before the drop') if '<!-- Before the drop' in s else s.index('<dialog class="tix"')
b = s.index('<script data-8b-part="section-script:opening">')
s = s[:a] + '<script data-8b-part="section-script:song-request">\n' + open(SRC + 'app.js').read() + '</script>\n' + s[b:]
i = s.index('@layer sections {\n/* Licence credit'); s = s[:i] + open(SRC + 'style.css').read() + s[i:]
assert 'tickets-dialog' not in s and 'tickettailor' not in s
open('song-request/index.html', 'w').write(s)
