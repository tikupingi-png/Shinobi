#!/usr/bin/env python3
"""The bot village: who works, who leads, who resents whom. See .claude/skills/village/SKILL.md
   status | who NAME | next JOB [JOB] | done NAME JOB [--bugs N] [--about TEXT] | said FROM TO TEXT
   council [--vote NAME=yes|no ...] | rank NAME up|down"""
import argparse, json, os, sys
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FILE = os.environ.get('VILLAGE_LEDGER') or os.path.join(HERE, '.claude', 'village', 'ledger.json')
NAMES = ['kunai', 'hayate', 'kiri', 'tetsu', 'raijin']
JOBS = ['build', 'fix', 'test', 'write']
RANKS = ['Genin', 'Chūnin', 'Jōnin']
EVERY = 3  # tasks between two councils


def fresh():
    return {'kage': None, 'tasks': 0, 'council': 0, 'may': {}, 'who': {n: {
        'rank': 0, 'done': 0, 'clean': 0, 'bugs': 0, 'jobs': {}, 'last': None, 'at': 0, 'falls': 0, 'back': False, 'feel': {}, 'heard': []} for n in NAMES}, 'log': []}


def load():
    if not os.path.exists(FILE):
        return fresh()
    with open(FILE, encoding='utf-8') as f:
        return json.load(f)


def save(v):
    v['log'] = v['log'][-60:]
    os.makedirs(os.path.dirname(FILE), exist_ok=True)
    tmp = FILE + '.new'
    with open(tmp, 'w', encoding='utf-8') as f:
        json.dump(v, f, ensure_ascii=False, indent=1)
        f.write('\n')
    os.replace(tmp, FILE)


def title(v, n): return 'Kage' if v['kage'] == n else RANKS[v['who'][n]['rank']]
def score(w): return w['clean'] * 3 + (w['done'] - w['clean']) - w['bugs'] * 2 + w['rank']
def feel(v, a, b, d): f = v['who'][a]['feel']; f[b] = max(-9, min(9, f.get(b, 0) + d))
def note(v, t): v['log'].append(t); print(t)


def nxt(v, jobs):
    """the one who has done this job least; nobody twice in a round, nobody the same job twice running"""
    out = []
    for j in jobs:
        free = [n for n in NAMES if n not in [x for _, x in out]]
        out.append((j, min(free, key=lambda n: (v['who'][n]['last'] == j, v['who'][n]['jobs'].get(j, 0), v['who'][n]['done'], v['who'][n]['at'], NAMES.index(n)))))
    return out


def done(v, n, job, bugs, about):
    w = v['who'][n]
    v['tasks'] += 1
    w['done'] += 1; w['bugs'] += bugs; w['last'] = job; w['at'] = v['tasks']
    w['jobs'][job] = w['jobs'].get(job, 0) + 1
    note(v, f"{n.title()} ({title(v, n)}): {job}, {about or 'a task'}, " + ('clean' if not bugs else f'{bugs} faults'))
    if not bugs:
        w['clean'] += 1
        if w['back']:
            w['back'] = False; w['falls'] = 0; w['rank'] = min(2, w['rank'] + 1)
            note(v, f'Comeback! {n.title()} is {title(v, n)} again.')
    if v['tasks'] - v['council'] >= EVERY:
        print('The council is due.')


def ballot(v, voter, b):
    return score(v['who'][b]) + v['who'][voter]['feel'].get(b, 0) + (2 if voter == b else 0)


def elect(v, out=None):
    top = max(v['who'][n]['rank'] for n in NAMES if n != out)
    run = [n for n in NAMES if n != out and v['who'][n]['rank'] == top]
    got = {n: 0 for n in run}
    for a in NAMES:
        got[max(run, key=lambda b: (ballot(v, a, b), -NAMES.index(b)))] += 1
    win = max(run, key=lambda n: (got[n], score(v['who'][n]), -NAMES.index(n)))
    v['kage'] = win
    note(v, f'{win.title()} is Kage. Votes: ' + ', '.join(f'{n.title()} {got[n]}' for n in run))
    for n in run:
        if n != win: feel(v, n, win, -1)


def council(v, votes):
    v['council'] = v['tasks']
    k = v['kage']
    if k:
        mean = sum(score(v['who'][n]) for n in NAMES) / len(NAMES)
        yes = no = 0
        for n in NAMES:
            ok = votes.get(n)
            if ok is None: ok = True if n == k else score(v['who'][k]) + v['who'][n]['feel'].get(k, 0) >= mean
            if ok: yes += 2 if n == k else 1
            else:
                no += 2 if n == k else 1
                feel(v, k, n, -2)
        note(v, f'Is {k.title()} good enough? {yes} yes, {no} no.')
        if no >= yes:
            v['who'][k]['rank'] = 2; v['kage'] = None
            note(v, f'{k.title()} hands in the hat and is Jōnin.')
            elect(v, k)
    else:
        elect(v)
    v['may'] = {'up': 1, 'down': 1}


def rank(v, n, way):
    if not v['kage']: sys.exit('There is no Kage yet: hold a council first.')
    if n == v['kage']: sys.exit('The Kage does not raise or lower the Kage. That is what the vote is for.')
    if not v['may'].get(way): sys.exit(f'One step {way} for each council. This one is used.')
    w, k = v['who'][n], v['kage']
    if (way == 'up' and w['rank'] == 2) or (way == 'down' and w['rank'] == 0): sys.exit(f'{n.title()} is {title(v, n)}. There is nothing further {way}.')
    v['may'][way] = 0
    w['rank'] += 1 if way == 'up' else -1
    feel(v, n, k, 3 if way == 'up' else -4)
    if way == 'up':
        w['falls'] = 0
        for o in NAMES:
            if o not in (n, k) and v['who'][o]['rank'] < w['rank']: feel(v, o, n, -1)
    else:
        w['falls'] += 1
        if w['falls'] >= 2: w['back'] = True; note(v, f'{n.title()} gets a comeback mission: one clean task.')
    note(v, f"{k.title()} makes {n.title()} {title(v, n)}.")


def who(v, n):
    w = v['who'][n]
    kage = 'You are the Kage.' if v['kage'] == n else (f"The Kage is {v['kage'].title()}." if v['kage'] else 'There is no Kage yet.')
    print(f"You are {n.title()}, {title(v, n)}. {kage} {w['done']} tasks, {w['clean']} clean, {w['bugs']} faults.")
    for o, f in sorted(w['feel'].items(), key=lambda x: x[1]):
        if f: print(f"  {o.title()}: " + ('you cannot stand them' if f <= -5 else 'you hold something against them' if f < 0 else 'you like them' if f < 5 else 'you would follow them anywhere'))
    for a, t in w['heard'][-2:]: print(f'  {a.title()} said to you: "{t}"')
    if w['back']: print('  This is your comeback mission. One clean task and the rank is yours again.')


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); s = p.add_subparsers(dest='do', required=True)
    s.add_parser('status'); a = s.add_parser('who'); a.add_argument('name', choices=NAMES)
    a = s.add_parser('next'); a.add_argument('jobs', nargs='+', choices=JOBS)
    a = s.add_parser('done'); a.add_argument('name', choices=NAMES); a.add_argument('job', choices=JOBS); a.add_argument('--bugs', type=int, default=0); a.add_argument('--about', default='')
    a = s.add_parser('said'); a.add_argument('a', choices=NAMES); a.add_argument('b', choices=NAMES); a.add_argument('text')
    a = s.add_parser('council'); a.add_argument('--vote', action='append', default=[])
    a = s.add_parser('rank'); a.add_argument('name', choices=NAMES); a.add_argument('way', choices=['up', 'down'])
    o = p.parse_args(); v = load()
    if o.do == 'status':
        for n in sorted(NAMES, key=lambda n: (v['kage'] != n, -v['who'][n]['rank'], -score(v['who'][n]))):
            w = v['who'][n]; print(f"{title(v, n):7} {n.title():7} {w['done']} tasks, {w['clean']} clean, {w['bugs']} faults" + (', comeback mission' if w['back'] else ''))
        print('Law     neutral, no vote'); [print('  ' + t) for t in v['log'][-5:]]
        return
    if o.do == 'who': return who(v, o.name)
    if o.do == 'next':
        if len(o.jobs) > 2: sys.exit('Two at a time. More only burns usage.')
        for j, n in nxt(v, o.jobs): print(f'{j}: {n}')
        return
    if o.do == 'done':
        if o.bugs < 0: sys.exit('Faults are counted from 0.')
        done(v, o.name, o.job, o.bugs, o.about)
    if o.do == 'said':
        if o.a == o.b: sys.exit('Talking to yourself is not politics.')
        v['who'][o.b]['heard'] = (v['who'][o.b]['heard'] + [[o.a, o.text[:200]]])[-3:]; feel(v, o.b, o.a, -1); print('Noted. So has ' + o.b.title() + '.')
    if o.do == 'council':
        votes = {}
        for x in o.vote:
            n, _, y = x.partition('=')
            if n not in NAMES or y not in ('yes', 'no'): sys.exit(f'{x}? It has to be name=yes or name=no.')
            votes[n] = y == 'yes'
        council(v, votes)
    if o.do == 'rank': rank(v, o.name, o.way)
    save(v)


if __name__ == '__main__': main()
