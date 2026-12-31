#!/usr/bin/env python3
"""What is already in the game? python3 tools/whats-in.py [word ...]
Without words: writes docs/what-is-in-the-game.md (events, books, families). With words: every place in the game and the plans that has them.
Run it before suggesting something new."""
import glob, json, os, re, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(R)
def rd(p): return open(p, encoding='utf-8').read()
def events():
    out = {}
    for f in sorted(glob.glob('src/*.js')):
        t = rd(f)
        if not re.search('crisis|verdict', f): continue
        head = re.sub(r'\s+', ' ', t[:900]); d = re.search(r'^/[/*][ -]*(?:[\w-]+\.js:?)?\s*(.+?)(?:-{6,}|\*/| \(function| var )', head)
        what = (d[1].strip(' -') if d else '')[:130]
        for m in re.finditer(r"\byear:\s*(-?\d+)\s*,", t):  # an event has a fixed year and, close by, its title
            near = [(abs(x.start() - m.start()), x[1]) for x in re.finditer(r"\btitle:\s*'([^']+)'", t) if abs(x.start() - m.start()) < 420]
            if near: out[(f, min(near)[1])] = (int(m[1]), min(near)[1], f, what)
    return sorted(((y, i[1], n, f, d) for i, (y, n, f, d) in out.items()))
def books():
    L = []
    for f in sorted(glob.glob('quests/story-*.json')):
        j = json.loads(rd(f)); s = json.dumps(j, ensure_ascii=False); L.append((os.path.basename(f)[6:-5].replace('_', ' ').title(), len(set(re.findall(r'"passText"', s))), len(re.findall('"passText"', s))))
    return L
if len(sys.argv) > 1:
    n = 0
    for f in sorted(glob.glob('src/*.js') + glob.glob('quests/*.json') + glob.glob('docs/*.md') + ['data.js', 'CHANGELOG.md']):
        t = rd(f)
        if all(re.search(w, t, re.I) for w in sys.argv[1:]):
            m = re.search(sys.argv[1], t, re.I); n += 1
            print(f"{f} ({len(re.findall(sys.argv[1], t, re.I))}x): …{re.sub(chr(10), ' ', t[max(0, m.start() - 60):m.end() + 80])}…")
    print(n, 'files' if n else 'files: this is not in the game or the plans'); sys.exit()
E_, B = events(), books()
o = ['# What is in the game', '', 'Written by `python3 tools/whats-in.py`. Look here, or search with `python3 tools/whats-in.py word`, before suggesting anything new.', '', f'## Frozen events ({len(E_)})', '', '| Year | Event | What | File |', '|---|---|---|---|']
o += [f'| {y} | {n} | {d.replace("|", "/")} | {os.path.basename(f)} |' for y, i, n, f, d in E_]
o += ['', f'## Character books ({len(B)})', '', ', '.join(b[0] for b in B), '']
o += ['## Released so far (titles, newest first)', ''] + ['- ' + x for x in re.findall(r'^## (.+)$', rd('CHANGELOG.md'), re.M)[:150]]
open('docs/what-is-in-the-game.md', 'w', encoding='utf-8').write('\n'.join(o) + '\n'); print(len(E_), 'events,', len(B), 'books')
