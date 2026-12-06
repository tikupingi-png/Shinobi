#!/usr/bin/env python3
"""Build Shinobi Life.

Writes index.html (src/app.html with src/style.css, data.js and src/game.js inlined).
If a db folder is found (sibling of this site root, or SHINOBI_DB), also rebuilds
data.js from the JSON sources. Otherwise the existing data.js is reused.

Run: python3 tools/bundle.py
"""
import json, os, re, datetime

APP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_db_candidates = [
    os.environ.get('SHINOBI_DB'),
    os.path.join(os.path.dirname(APP), 'db'),
    os.path.join(APP, 'db'),
]
DB = next((p for p in _db_candidates if p and os.path.isdir(p)), None)

def load(n):
    with open(os.path.join(DB, n), encoding='utf-8') as f:
        return json.load(f)

def cut(s, n=220):
    if not isinstance(s, str): return s
    return s if len(s) <= n else s[:n - 1].rstrip() + '…'

def pick(d, keys):
    return {k: d[k] for k in keys if k in d and d[k] not in (None, [], {})}


def rebuild_data():
    clans_db = load('clans.json'); tech_db = load('techniques.json'); kg_db = load('kekkei-genkai.json')
    mk_db = load('mangekyo.json'); ch_db = load('characters.json')

    clans = []
    for c in clans_db['clans']:
        st = c.get('skill_tree', {})
        nodes = [pick(n, ['id', 'type', 'name', 'rank', 'branch', 'technique_ids', 'requires', 'requirements', 'sp_cost', 'effects']) for n in st.get('nodes', [])]
        passives = []
        for n in st.get('passive_nodes', []):
            p = pick(n, ['id', 'type', 'name', 'rank', 'requires', 'requirements', 'sp_cost', 'effects'])
            p['branch'] = n.get('branch') or 'passive'; p['type'] = 'passive'
            passives.append(p)
        branches = dict(st.get('branches', {})); branches.setdefault('passive', 'Passives')
        events = []
        for e in c.get('events', []):
            events.append({'id': e['id'], 'name': e['name'], 'type': e.get('type'), 'trigger': e.get('trigger', {}),
                           'once': e.get('once_only', True), 'desc': e.get('description', ''),
                           'choices': [{'id': ch.get('id'), 'text': ch.get('text'), 'fx': ch.get('effects', {}), 'out': ch.get('outcome', '')} for ch in e.get('choices', [])]})
        rc = c.get('rival_clan') or {}
        na = c.get('natural_attributes', {})
        clans.append({
            'id': c['id'], 'name': c['name'], 'jp': c.get('name_jp', ''), 'cls': c.get('classification'),
            'summary': cut((c.get('origin') or {}).get('summary', ''), 260),
            'history': cut((c.get('history_traditions') or {}).get('summary', ''), 260),
            'villages': [{'id': v['village'], 'primary': v.get('primary', False), 'note': cut(v.get('note', ''), 160)} for v in c.get('allowed_villages', [])],
            'mods': na.get('stat_modifiers', {}), 'natures': na.get('chakra_natures', {}),
            'talents': [pick(t, ['name', 'chance', 'effect']) for t in na.get('talents', [])],
            'kg': c.get('kekkei_genkai', []),
            'awakening': [pick(a, ['kg_id', 'conditions', 'rarity_tier', 'chance_lifetime', 'chance_per_trigger', 'modifiers']) for a in c.get('awakening', [])],
            'prog': {r: pick(p, ['title', 'summary', 'standing', 'level']) for r, p in (c.get('progression') or {}).items()},
            'branches': branches, 'nodes': nodes + passives, 'events': events,
            'rival': {'clan': rc.get('clan_id'), 'origin': cut(rc.get('feud_origin', ''), 220),
                      'intensity': ((rc.get('effect_on_choices') or {}).get('intensity') or 50),
                      'events': rc.get('early_story_event_ids', [])} if rc else None,
        })

    techs = {}
    for t in tech_db['techniques']:
        pw = 0
        for e in t.get('effects', []):
            if isinstance(e.get('power'), (int, float)): pw = max(pw, e['power'])
        techs[t['id']] = {'n': t['name'], 'r': t['rank'], 't': t.get('type'), 'na': t.get('nature'), 'c': t.get('chakra_cost'),
                          'p': pw, 'd': cut(t.get('description', ''), 170), 'cl': t.get('classification')}

    kgs = {}
    for k in kg_db['kekkei_genkai']:
        kgs[k['id']] = {'name': k['name'], 'jp': k.get('name_jp', ''), 'type': k.get('type'), 'cls': k.get('classification'),
                        'clans': k.get('clans', []), 'desc': cut(k.get('description', ''), 260),
                        'stages': [{'name': s.get('name'), 'th': s.get('mastery_threshold', 0), 'fx': [cut(x, 120) for x in (s.get('effects') or [])][:3]} for s in k.get('stages', [])]}

    pairs = []
    for p in mk_db['pairs']:
        pairs.append({'id': p['id'], 'name': p['name'], 'status': cut(p.get('status', ''), 120), 'draft': 'DRAFT' in p.get('status', '').upper() and not p.get('status', '').upper().startswith('ESTABLISHED'),
                      'summary': cut(p.get('summary', ''), 240), 'pattern': p['pattern'],
                      'eyes': [{'side': e['side'], 'ability': e['ability'], 'concept': e.get('concept', ''), 'desc': cut(e.get('description', ''), 220),
                                'tq': e.get('technique_ids_reserved', []),
                                'stages': [{'name': s.get('name'), 'fx': cut(s.get('effect', ''), 140)} for s in e.get('progression', [])]} for e in p['eyes']]})

    chars = []
    for x in ch_db['characters']:
        chars.append({'id': x['id'], 'name': x['name'], 'clan': x.get('clan'), 'village': x.get('village'), 'gen': x.get('generation', ''),
                      'role': cut(x.get('role', ''), 90), 'tier': x.get('power_tier', 'C'), 'cls': x.get('classification'),
                      'traits': x.get('personality_traits', []), 'kg': (x.get('abilities') or {}).get('kekkei_genkai', []),
                      'hooks': {k: v for k, v in (x.get('dialogue_hooks') or {}).items() if k != 'classification'},
                      'rels': [{'t': r['target'], 'type': r['type']} for r in x.get('relationships', [])],
                      'bio': cut(x.get('backstory', ''), 240)})

    meta = {'stats': clans_db['meta']['stats'], 'rank_scale': clans_db['meta']['rank_scale'],
            'built': datetime.datetime.now().strftime('%Y-%m-%d %H:%M'),
            'counts': {'clans': len(clans), 'techniques': len(techs), 'kg': len(kgs), 'pairs': len(pairs), 'characters': len(chars)}}
    DATA = {'meta': meta, 'clans': clans, 'techs': techs, 'kgs': kgs, 'pairs': pairs, 'chars': chars}
    js = 'window.SHINOBI_DATA=' + json.dumps(DATA, ensure_ascii=False, separators=(',', ':')) + ';\n'
    js = js.replace('</', '<\\/')  # safe to inline inside <script>
    with open(os.path.join(APP, 'data.js'), 'w', encoding='utf-8') as f: f.write(js)
    return js, meta

def load_existing_data():
    path = os.path.join(APP, 'data.js')
    if not os.path.isfile(path):
        raise SystemExit('No db folder and no data.js — cannot bundle.')
    js = open(path, encoding='utf-8').read()
    if 'window.SHINOBI_DATA=' not in js:
        raise SystemExit('data.js does not look like a Shinobi Life data file.')
    meta = {'counts': '(existing data.js)'}
    return js, meta

def write_index(js, meta):
    src = os.path.join(APP, 'src')
    html = open(os.path.join(src, 'app.html'), encoding='utf-8').read()
    css = open(os.path.join(src, 'style.css'), encoding='utf-8').read()
    game = open(os.path.join(src, 'game.js'), encoding='utf-8').read()
    html = html.replace('/*__CSS__*/', css)
    html = html.replace('<!--__DATA__-->', '<script>' + js + '</script>')
    html = html.replace('<!--__GAME__-->', '<script>\n' + game + '\n</script>')
    with open(os.path.join(APP, 'index.html'), 'w', encoding='utf-8') as f: f.write(html)
    print('data.js %d bytes, index.html %d bytes' % (len(js.encode()), len(html.encode())), meta.get('counts'), '(db)' if DB else '(reused data.js)')

if DB:
    js, meta = rebuild_data()
else:
    js, meta = load_existing_data()
write_index(js, meta)
