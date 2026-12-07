#!/usr/bin/env python3
"""Piece 3: tag every technique in data.js with g = off|buf|def|deb|hea (exactly one). From its combat effects, else from name/description keywords."""
import json,re,os,collections
APP=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
raw=open(os.path.join(APP,'data.js'),encoding='utf-8').read()
pre='window.SHINOBI_DATA='; assert raw.startswith(pre)
body=raw[len(pre):].rstrip(); tail=';' if body.endswith(';') else ''; body=body.rstrip(';')
D=json.loads(body); assert json.dumps(D,ensure_ascii=False,separators=(',',':'))==body
HEAL=re.compile(r'\b(heal|heals|healing|restor\w*|mend\w*|recover\w*|cure|regenerat\w*|revive|rebirth|medical|antidote|salve|tonic|bandage)\b',re.I)
DEF=re.compile(r'\b(shield\w*|guard\w*|barrier|block\w*|deflect\w*|ward\w*|protect\w*|defen[cs]\w*|parry|substitut\w*|evade|evasion|dodge|absorb\w*|armou?r\w*|wall|bulwark|fortress|cloak|screen|veil|cover|brace|endure|survive)\b',re.I)
DEB=re.compile(r'\b(weaken\w*|slow\w*|bind\w*|restrain\w*|paraly\w*|stun\w*|drain\w*|suppress\w*|hypno\w*|confus\w*|blind\w*|curse\w*|disrupt\w*|jam\w*|trap\w*|lock\w*|seal\w*|sap\w*|dull\w*|fog|mist|haze|hinder\w*|pin|pins|snare\w*|debuff|reduce\w*|lower\w*)\b',re.I)
OFF=re.compile(r'\b(strike\w*|blast\w*|damage\w*|slash\w*|cut\w*|crush\w*|smash\w*|burn\w*|explo\w*|bolt|beam|spear|barrage|attack\w*|hit|hits|punch\w*|kick\w*|pierce\w*|shock\w*|bullet|dragon|wave|storm|slam\w*|hurl\w*|launch\w*|fire|flame\w*|blade\w*)\b',re.I)
def cat(T):
    ks=[e['k'] for e in T.get('e') or []]
    if 'd' in ks: return 'off'
    if 'h' in ks: return 'hea'
    if 's' in ks: return 'def'
    bs=[e for e in T.get('e') or [] if e['k']=='b']
    if bs: return 'def' if all(e.get('st') in ('stamina','willpower') for e in bs) else 'buf'
    if 'x' in ks or 't' in ks: return 'deb'
    txt=T['n']+' '+T.get('d','')
    first=T['n']
    for rx,c in ((HEAL,'hea'),(DEF,'def'),(DEB,'deb'),(OFF,'off')):
        if rx.search(first): return c
    for rx,c in ((HEAL,'hea'),(DEF,'def'),(DEB,'deb'),(OFF,'off')):
        if rx.search(txt): return c
    return 'buf'
cnt=collections.Counter()
for tid,T in D['techs'].items():
    T['g']=cat(T); cnt[T['g']]+=1
print(dict(cnt),sum(cnt.values()))
open(os.path.join(APP,'data.js'),'w',encoding='utf-8').write(pre+json.dumps(D,ensure_ascii=False,separators=(',',':'))+tail+('\n' if raw.endswith('\n') else ''))
