#!/usr/bin/env python3
"""python3 tools/check-village.py : plays the bot village in a ledger of its own"""
import json, os, random, subprocess, sys, tempfile
T = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'village.py'); d = tempfile.mkdtemp(); L = os.path.join(d, 'l.json')
def go(*a, ok=True):
    r = subprocess.run([sys.executable, T, *a], capture_output=True, text=True, env={**os.environ, 'VILLAGE_LEDGER': L})
    assert (r.returncode == 0) == ok, (a, r.stdout, r.stderr); return r.stdout + r.stderr
def v(): return json.load(open(L, encoding='utf-8'))
go('status'); go('rank', 'kunai', 'up', ok=False); go('next', 'build', 'test', 'fix', ok=False)
R = random.Random(4); jobs = ['build', 'fix', 'test', 'write']; last = {}; kages = set(); backs = 0
for i in range(24):
    two = [x.split(': ') for x in go('next', *R.sample(jobs, 2)).split('\n') if x]
    assert two[0][1] != two[1][1]
    for j, n in two:
        assert last.get(n) != j, 'the same job twice running'; last[n] = j
        out = go('done', n, j, '--bugs', str(R.choice([0, 0, 0, 1, 2]))); backs += 'Comeback!' in out
    go('said', two[0][1], two[1][1], 'Slow.'); go('who', two[1][1])
    if v()['tasks'] - v()['council'] >= 3:
        go('council', *(['--vote', 'kiri=no', '--vote', 'tetsu=no', '--vote', 'raijin=no'] if i % 5 == 4 else [])); k = v()['kage']; assert k; kages.add(k); go('rank', k, 'up', ok=False)
        low = [n for n in v()['who'] if n != k and v()['who'][n]['rank'] > 0]
        up = [n for n in v()['who'] if n != k and v()['who'][n]['rank'] < 2]
        if up: go('rank', up[0], 'up')
        if low: go('rank', low[-1], 'down') if v()['who'][low[-1]]['rank'] else None
a = v(); n = [w['done'] for w in a['who'].values()]
assert sum(n) == 48 and max(n) - min(n) <= 3, n
assert len(kages) >= 2 and all(0 <= w['rank'] <= 2 for w in a['who'].values())
# the double vote of the Kage: three against two, but one of the two is the Kage
a['kage'] = 'kunai'; json.dump(a, open(L, 'w', encoding='utf-8')); o = go('council', '--vote', 'kunai=yes', '--vote', 'hayate=yes', '--vote', 'kiri=yes', '--vote', 'tetsu=no', '--vote', 'raijin=no'); assert '4 yes, 2 no' in o, o
a = v(); a['who']['kiri'].update(rank=2, falls=0, back=False); json.dump(a, open(L, 'w', encoding='utf-8')); go('rank', 'kiri', 'down'); go('council', '--vote', 'hayate=yes', '--vote', 'kiri=yes', '--vote', 'tetsu=yes', '--vote', 'raijin=yes'); assert 'comeback mission' in go('rank', 'kiri', 'down')
assert 'Comeback!' in go('done', 'kiri', 'fix'); assert v()['who']['kiri']['rank'] == 1
go('council', '--vote', 'law=no', ok=False)
for f in ['kunai', 'hayate', 'kiri', 'tetsu', 'raijin', 'law']: assert os.path.exists(os.path.join(os.path.dirname(T), '..', '.claude', 'agents', f + '.md')), f
print('VILLAGE OK: 24 rounds, tasks each', n, '| Kages', sorted(kages))
