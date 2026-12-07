#!/usr/bin/env python3
"""Piece 2: add o:1 to every technique anyone may learn (non-clan, non-KG). Reads ../db for the clan/KG facts, edits data.js in place (JSON round-trip)."""
import json,re,sys,os
APP=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DB=sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(APP),'db')
raw=open(os.path.join(APP,'data.js'),encoding='utf-8').read()
pre='window.SHINOBI_DATA='; assert raw.startswith(pre)
body=raw[len(pre):].rstrip(); tail=';' if body.endswith(';') else ''; body=body.rstrip(';')
D=json.loads(body)
assert json.dumps(D,ensure_ascii=False,separators=(',',':'))==body, 'roundtrip differs'
L={t['id']:t for t in json.load(open(os.path.join(DB,'techniques.json'),encoding='utf-8'))['techniques']}
KGT={'kekkei_genkai','mangekyo','dojutsu'}
GENERIC={'tq_uchiha_shurikenjutsu','tq_senju_clone','tq_senju_substitution','tq_senju_shadow_clone','tq_senju_mystical_palm','tq_senju_multi_shadow_clone','tq_senju_adv_mystical_palm',
 'tq_uzumaki_seal_basics','tq_uzumaki_explosive_tag','tq_uzumaki_barrier_seal','tq_uzumaki_storage_seal','tq_sarutobi_shuriken_basics','tq_sarutobi_shadow_clone','tq_hatake_kunai_basics',
 'tq_hatake_flash_draw','tq_hatake_chakra_blade_light','tq_shimura_seal_tags','tq_fuma_shuriken_drill','tq_fuma_wire_basics','tq_fuma_wire_snare',
 # piece 4 retag: generic elemental / village / tools / kenjutsu / sealing / medical, not uniquely clan-tied in canon
 'tq_hoshigaki_water_prison','tq_hoshigaki_water_clone',
 'tq_funato_tidal_wave','tq_funato_water_serpent','tq_funato_whirlpool_trap','tq_funato_maelstrom',
 'tq_hatake_lightning_edge','tq_hatake_lightning_tempest','tq_shimura_wind_tempest',
 'tq_uchiha_inferno_sovereign','tq_yotsuki_storm_sovereign',
 'tq_uchiha_kunai_dance','tq_senju_clone_ambush','tq_sabaku_wire_guard',
 'tq_sabaku_puppet_basics','tq_sabaku_puppet_strings','tq_sabaku_puppet_squad','tq_sabaku_puppet_army',
 'tq_hatake_parry_and_cut','tq_hatake_quiet_blade_care','tq_hatake_chakra_flow_blade','tq_hatake_scout_route',
 'tq_uzumaki_ink_and_brush','tq_uzumaki_seal_reading','tq_uzumaki_seal_breaking','tq_uzumaki_scroll_arsenal','tq_uzumaki_tag_sensing',
 'tq_namikaze_kunai_balance','tq_namikaze_reflex_drill','tq_namikaze_chakra_sphere','tq_namikaze_spiralling_sphere','tq_namikaze_great_spiralling_sphere'}
SIG=re.compile(r'Sovereign|Dominion|Colossus|Leviathan|Shark|Abyssal|Maelstrom|Whirlpool|Flood|Tidal|Lance|Serpent|Prison|Hōzuki|Water Double|Demon Wind|Shadow Windmill|Thousand Needles|Lightning Edge|Tempest|Water Clone')
nodeKG={}
for c in D['clans']:
    for n in c['nodes']:
        r=n.get('requirements') or {}
        if (r.get('kekkei_genkai') or r.get('kg')):
            for t in n.get('technique_ids') or []: nodeKG[t]=1
opn=0;rest=0
for tid,T in D['techs'].items():
    s=L[tid]; kg=s['type'] in KGT or s['prerequisites'].get('kekkei_genkai') or nodeKG.get(tid)
    if kg: continue
    ok=s['clan']=='clanless' or tid in GENERIC or (s['nature'] and not SIG.search(s['name']))
    if ok: T['o']=1; opn+=1
print('open',opn,'of',len(D['techs']))
open(os.path.join(APP,'data.js'),'w',encoding='utf-8').write(pre+json.dumps(D,ensure_ascii=False,separators=(',',':'))+tail+('\n' if raw.endswith('\n') else ''))
