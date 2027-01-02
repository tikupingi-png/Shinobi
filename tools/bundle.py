#!/usr/bin/env python3
"""Build Shinobi Life v0.2.

Writes index.html (src/app.html with src/style.css, data.js, and src/{game,combat,family,tree,gallery}.js inlined).
If a db folder is found (sibling of this site root, or SHINOBI_DB), also rebuilds
data.js from the JSON sources. Otherwise the existing data.js is reused.

Relative asset paths (icons/, mangekyo/, manifest.webmanifest) are left as-is so
the site works opened locally and on GitHub Pages (e.g. /Shinobi/).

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
        fg = c.get('family_generation') or {}
        par = fg.get('parents') or {}
        pv = [v for v in par.values() if isinstance(v, (int, float))]
        inh = fg.get('inheritance') or {}
        ELIG = {'sharingan_eligibility', 'sand_release_chance', 'byakugan', 'smoke_gene', 'vision_gene', 'bone_gene', 'water_gene', 'ice_gene', 'eye_gene', 'heat_gene'}
        def bo(d):
            b = next((v for k, v in d.items() if 'both' in k and isinstance(v, (int, float))), None)
            o = next((v for k, v in d.items() if k.startswith('one') and isinstance(v, (int, float))), None)
            return (b, o) if b is not None and o is not None else None
        elig = None; gifts = []
        for k, v in inh.items():
            if not isinstance(v, dict): continue
            r = bo(v)
            if not r: continue
            if k in ELIG and elig is None: elig = {'key': k, 'both': r[0], 'one': r[1]}
            elif k not in ('gold_dust_potential', 'rinnegan_potential'): gifts.append({'key': k, 'both': r[0], 'one': r[1]})
        fam = {'kids': (fg.get('household') or {}).get('typical_children', [1, 3]), 'p_both': pv[0] if pv else 0.6, 'p_one': pv[1] if len(pv) > 1 else 0.4,
               'elig': elig, 'gifts': gifts, 'traits': [pick(t, ['trait', 'chance']) for t in fg.get('birth_traits', [])],
               'house': inh.get('house'), 'gold': inh.get('gold_dust_potential'), 'rinn': inh.get('rinnegan_potential'),
               'surname': fg.get('surname', '')}
        clans.append({
            'fam': fam,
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
        ef = []
        for e in t.get('effects', []):
            k = e.get('kind')
            if k == 'damage': ef.append({'k': 'd', 'p': e.get('power', 0), 's': e.get('scales_with') or 'ninjutsu'})
            elif k == 'heal': ef.append({'k': 'h', 'v': e.get('pct_max_hp', 0)})
            elif k == 'shield': ef.append({'k': 's', 'v': e.get('absorb', 0), 't': e.get('duration_turns', 2)})
            elif k == 'buff': ef.append({'k': 'b', 'st': e.get('stat'), 'v': e.get('pct', 0), 't': e.get('duration_turns', 2)})
            elif k == 'debuff': ef.append({'k': 'x', 'st': e.get('stat'), 'v': e.get('pct', 0), 't': e.get('duration_turns', 2)})
            elif k == 'status': ef.append({'k': 't', 's': e.get('status'), 'c': e.get('base_chance', 0.3), 't': e.get('duration_turns', 2)})
            elif k == 'vision_strain': ef.append({'k': 'v', 'v': e.get('value', 0)})
        techs[t['id']] = {'n': t['name'], 'r': t['rank'], 't': t.get('type'), 'na': t.get('nature'), 'c': t.get('chakra_cost'),
                          'cd': t.get('cooldown_turns'), 'e': ef,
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
                                'stages': [{'name': s.get('name'), 'fx': cut(s.get('effect', ''), 140), 'cc': s.get('chakra_cost_per_use', 40), 'vs': s.get('vision_strain_per_use', 3)} for s in e.get('progression', [])]} for e in p['eyes']]})

    chars = []
    for x in ch_db['characters']:
        chars.append({'id': x['id'], 'name': x['name'], 'clan': x.get('clan'), 'village': x.get('village'), 'gen': x.get('generation', ''),
                      'role': cut(x.get('role', ''), 90), 'tier': x.get('power_tier', 'C'), 'cls': x.get('classification'),
                      'traits': x.get('personality_traits', []), 'kg': (x.get('abilities') or {}).get('kekkei_genkai', []),
                      'hooks': {k: v for k, v in (x.get('dialogue_hooks') or {}).items() if k != 'classification'},
                      'rels': [{'t': r['target'], 'type': r['type']} for r in x.get('relationships', [])],
                      'bio': cut(x.get('backstory', ''), 240), 'techs': (x.get('abilities') or {}).get('techniques', [])})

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

def js_src(name):
    # every catch block first tells window.SLERR (game.js) what went wrong; the hidden page ?debug=1 lists it. catch(_) stays silent on purpose.
    s = open(os.path.join(APP, 'src', name), encoding='utf-8').read()
    return re.sub(r"\bcatch\s*\((?!_\))(\w+)\)\s*\{", lambda m: "catch(%s){SLERR(%s,'%s');" % (m.group(1), m.group(1), name[:-3]), s)

def write_index(js, meta):
    src = os.path.join(APP, 'src')
    html = open(os.path.join(src, 'app.html'), encoding='utf-8').read()
    css = open(os.path.join(src, 'style.css'), encoding='utf-8').read()
    _th = os.path.join(src, 'theme.css')
    if os.path.exists(_th): css += '\n' + open(_th, encoding='utf-8').read()
    for _n in ['quests.css', 'crisis.css', 'npcsim.css', 'clanfolk.css', 'upgrades.css','travel.css']: css += '\n' + open(os.path.join(src, _n), encoding='utf-8').read()
    game = js_src('game.js')
    game = game.replace('/*__COMBAT__*/', js_src('combat.js')).replace('/*__FAMILY__*/', js_src('family.js')).replace('/*__TREE__*/', js_src('tree.js')).replace('/*__GALLERY__*/', js_src('gallery.js')).replace('/*__POLITICS__*/', js_src('politics.js')).replace('/*__CHILD__*/', js_src('child.js')).replace('/*__WARS__*/', js_src('wars.js')).replace('/*__MKU__*/', js_src('mkuniq.js')).replace('/*__KS__*/', js_src('killspare.js')).replace('/*__ANBU2__*/', js_src('anbumiss.js')).replace('/*__SPY__*/', js_src('spy.js')).replace('/*__EARLY__*/', js_src('early.js')).replace('/*__TEAMBOND__*/', js_src('teambond.js')).replace('/*__KAGEPOL__*/', js_src('kagepol.js')).replace('/*__CANONAGE__*/', js_src('canonage.js')).replace('/*__WFOE__*/', js_src('warfoes.js')).replace('/*__WARMODE__*/', js_src('warmode.js'))
    for _m in ['faces', 'qol', 'mastery', 'combat2', 'social', 'progress', 'worldmap', 'srank', 'uzu', 'clanhead', 'story', 'warplay', 'romance', 'dmgrank', 'mkboost', 'rasengan', 'modes', 'cleanup', 'newkg', 'trees', 'libplus', 'swords', 'eras', 'seals', 'warfront', 'teamwar', 'allout', 'dialog', 'council', 'romance2', 'history', 'heirs', 'menus', 'msys', 'warstory', 'weapons', 'fame', 'bingo', 'teach', 'clanlife', 'eyes', 'dedup', 'senju', 'allycard', 'squad', 'sengoku', 'gmap', 'kin', 'bijuu', 'ownclan', 'clandip', 'founding', 'tilewar', 'wslife', 'legacy', 'dynasty', 'rumour', 'combo', 'duo', 'board', 'episode', 'episode-arcs', 'episode-people', 'episode-trips', 'beast', 'beast-kurama', 'beast-world', 'canonchild', 'canonchild-minato', 'canonchild-minato2', 'intent', 'frontline', 'erajump']:
        _f = os.path.join(src, _m + '.js')
        if os.path.exists(_f): game = game.replace('/*__' + _m.upper() + '__*/', js_src(_m + '.js'))
    for _m in ["clanexpansion","clanexpansion-map","village-negotiation","territory","sharedbloodline","vista","clanmemory","chronicle","academy154mod","sage154mod","combat154mod","story154154mod","relationships154mod","councilvote154mod","brush","navart","skillart","portraits","avatar","rogue","world-ledger","friction","doors","quests","quest-bridge","crisis","crisis-kyuubi","crisis-kannabi","crisis-reasons","crisis-massacre","crisis-massacre-ways","crisis-crush","crisis-pain","crisis-rain","crisis-decoy","crisis-clay","crisis-harbour","crisis-leaving","crisis-farbank","crisis-envoy","crisis-threedays","crisis-whitefang","crisis-redsand","crisis-forest","crisis-bounty","crisis-keyhole","crisis-kettle","crisis-loud","crisis-fourth","crisis-quiet","crisis-vigil","crisis-blank","crisis-twodoors","crisis-mill","crisis-shortway","crisis-wetpaint","crisis-procession","crisis-blindside","crisis-ways","crisis-kinkaku","crisis-sannin","crisis-cliff","crisis-front","engine","engine-world","engine-kinds","engine-inspect","quarrel","quarrel-scenes","summit","summit-kage","summit-scenes","charquests1","charquests2","msnew","msnew-scenes","fightread","hardfoe","paths","learnways","learnways-scenes","paths-data","alllevels","invent","invent-scenes","training","training-scenes","legend","legend-scenes","facemaker","eyefx","warroad","clanfight","npcsim","clanfolk","upgrades","travel","spin","cine-spin","godeyes","landing"]:
        _f = os.path.join(src, _m + '.js')
        game = game.replace('/*__' + _m.upper() + '__*/', js_src(_m + '.js'))
    # Late extensions wrap existing gameplay and must run before registration closes.
    for name in (
        'beast-east', 'beast-west', 'nine-paths', 'legacy-notes', 'legendfamilies',
        'continuity', 'madara', 'battlecraft', 'campaign', 'frontiers',
        'livinghistory', 'powerlegacy', 'cabinet', 'outcasts', 'historyguard', 'moments', 'fordeyes', 'crisis-ford', 'ford-history', 'crisis-kawarama', 'crisis-itama', 'crisis-riverbank', 'crisis-civilwar', 'crisis-pact', 'warring-history', 'fate-events', 'uchiha-legacy', 'uchiha-hearing', 'uchiha-cup', 'crisis-valley', 'growth', 'growth-career', 'nine-defense', 'nine-combat', 'senju-vfx', 'tobirama-rumor', 'kg-awakenings', 'founding-fx', 'founding-links', 'family-scenes', 'family-life', 'family-repair', 'war-year', 'war-fronts', 'war-roles', 'war-fourth',
    ):
        marker = '/*__' + name.upper() + '__*/'
        if game.count(marker) != 1 or game.index(marker) >= game.index('ENGINE.seal();'):
            raise ValueError(f'Expected exactly one {marker} before ENGINE.seal()')
        game = game.replace(marker, js_src(name + '.js'))
    # War rework Phase 4: named commanders, rivals and famous clashes (self-contained, runs before registration closes).
    if os.path.exists(os.path.join(src, 'war-commanders.js')):
        if game.count('ENGINE.seal();') != 1:
            raise ValueError('Expected exactly one ENGINE.seal();')
        game = game.replace('ENGINE.seal();', js_src('war-commanders.js') + '\nENGINE.seal();', 1)
    # War rework Phase 5A: peace talks, prisoners, aftermath and rogues (self-contained, after every other module).
    if os.path.exists(os.path.join(src, 'war-peace.js')):
        if game.count('ENGINE.seal();') != 1: raise ValueError('Expected exactly one ENGINE.seal();')
        game = game.replace('ENGINE.seal();', js_src('war-peace.js') + '\nENGINE.seal();', 1)
    # Real Village Leadership Phase 1A: unified leadership hub, village roster & duplicate canon Kage fix.
    if os.path.exists(os.path.join(src, 'village-roster.js')):
        if game.count('ENGINE.seal();') != 1: raise ValueError('Expected exactly one ENGINE.seal();')
        game = game.replace('ENGINE.seal();', js_src('village-roster.js') + '\nENGINE.seal();', 1)
    # Real Village Leadership Phase 2: ANBU recruitment & noble clan prodigy negotiations (self-contained, before ENGINE.seal()).
    if os.path.exists(os.path.join(src, 'anbu-recruit.js')):
        if game.count('ENGINE.seal();') != 1: raise ValueError('Expected exactly one ENGINE.seal();')
        game = game.replace('ENGINE.seal();', js_src('anbu-recruit.js') + '\nENGINE.seal();', 1)
    # Real Village Leadership Phase 3: Kage & Jonin Commander executive decisions (self-contained, before ENGINE.seal).
    if os.path.exists(os.path.join(src, 'village-exec.js')):
        if game.count('ENGINE.seal();') != 1: raise ValueError('Expected exactly one ENGINE.seal();')
        game = game.replace('ENGINE.seal();', js_src('village-exec.js') + '\nENGINE.seal();', 1)
    game = game.replace("ENGINE.seal();", js_src("village-vote.js") + "\nENGINE.seal();", 1)
    for module in ('akatsuki.js', 'crisis-rainwar.js', 'crisis-crater.js', 'survivors.js', 'uchiha-verdict.js', 'bonds.js', 'kin-scenes.js', 'scars.js', 'pathfx.js', 'blood-paths.js', 'shock.js', 'field-intel.js', 'letters.js', 'loyal-crow.js', 'field.js', 'owneyes.js', 'enton.js', 'gunbai.js', 'flash.js', 'apprentice.js', 'apprentice-scenes.js', 'students-scenes.js', 'cloak.js', 'cloak-scenes.js', 'house.js', 'house-scenes.js', 'affairs.js', 'affairs-scenes.js', 'warhome.js', 'warhome-scenes.js', 'parley.js', 'parley-scenes.js', 'lineage.js', 'lineage-scenes.js',
                   'cine-iii.js', 'cine-camera.js', 'cine-guardian.js', 'cine-earth.js', 'cine-legend.js', 'cine-ocular.js', 'cine-wishes.js', 'cine-arms.js', 'cine-legacy.js', 'cine-time.js', 'cine-life.js', 'cine-strike.js', 'cine-sound.js', 'cinema.js'):
        game = game.replace('ENGINE.seal();', js_src(module) + '\nENGINE.seal();', 1)
    # The life outside the Earth runs instead of ageUp, so it has to wrap everything else: last of all.
    game = game.replace('ENGINE.seal();', js_src('wander-scenes.js') + '\n' + js_src('wander.js') + '\nENGINE.seal();', 1)
    html = html.replace('/*__CSS__*/', css)
    from designs import design_css
    html = html.replace('/*__APPEARANCE_CSS__*/', open(os.path.join(src, 'appearance.css'), encoding='utf-8').read() + '\n' + design_css(src))
    html = html.replace('<!--__APPEARANCE_JS__-->', '<script data-shindai-appearance>\n' + open(os.path.join(src, 'appearance.js'), encoding='utf-8').read() + '\n</script>')
    html = html.replace('<!--__DATA__-->', '<script>' + js + '</script>')
    html = html.replace('<!--__GAME__-->', '<script>\n' + game + '\n</script>')
    with open(os.path.join(APP, 'index.html'), 'w', encoding='utf-8') as f: f.write(html)
    print('data.js %d bytes, index.html %d bytes' % (len(js.encode()), len(html.encode())), meta.get('counts'), '(db)' if DB else '(reused data.js)')

if DB:
    js, meta = rebuild_data()
else:
    js, meta = load_existing_data()
import subprocess
subprocess.run(["node", "tools/check-quests.cjs"], cwd=APP, check=True)
write_index(js, meta)
