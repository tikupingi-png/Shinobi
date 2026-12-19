/* ---------- Clan diplomacy & fusions (clandip.js, v0.5.122): Tiku's master spec §4 (feuds, political marriages, vassalage, fusions) ----------
   Who: a clan head (khIsHead), the founder/head of your own clan (OC), or a Warring States Clan Head (WS.isHead).
   One 🤝 Clan diplomacy screen (Clan tab card + replaces the "Other clans of your village" list in the clan-head screen, whose
   peace/feud/absorb/marry buttons it takes over, so nothing is doubled). Actions use the clan head's 3 actions a year (or 3 of your own).
   States per clan (CDP.state(id)): war · feud · neutral · truce · ally · vassal (they serve you) · lord (you serve them).
   - 🔥 Feud (relation −35, a feud fight). Killing a clan's heir/head/strong member (ksKill) escalates a feud into ⚔️ total war; any
     kill of their member costs relation. Total war: raids every year until a truce.
   - 🩸 Blood-oath truce (ends feud/war; chance by relation and power). 💍 Political marriage (you, or a grown child) seals a truce
     with an oath, +25 relation and a marriage bond (needed for fusion with a non-vassal).
   - 🏳️ Demand vassalage (your power must beat theirs by 15): yearly tribute and power. 🙇 Swear vassalage to a stronger clan:
     protection (+30 relation, feuds against you calm down), you pay 10% of your ryō a year.
   - 💔 Break an oath (truce, vassalage, marriage pact) = treason: every clan −20, title "Oathbreaker".
   - 🧬 Fusion (vassal, or ally with a marriage bond): the clans merge. You and your heirs get both clans' skill trees (playerClans wrap),
     clan power +15 (absorbed list for clan heads). Ancestral fusions (CDP_ANC) add a lineage bonus: Senju+Uchiha (Asura+Indra:
     heirs may carry the Rinnegan), Senju+Uzumaki (Sage Body + Adamantine Sealing: health/chakra), Hyūga+Kaguya (Hamura line:
     Tenseigan chance), Yuki+Hōzuki (water bloodlines: water mastery), Hagoromo+Uchiha/Senju (Six Paths weapons & sealing) if the
     Hagoromo clan exists. Uchiha+Chinoike is NOT a fusion (Ketsuryūgan is Boruto-only).
   State S.cdp={r:{clanId:{st,oath,y,mb}},fus:[{c,k,a,y}],ap,apY,ob}. Carried to heirs. Prefix cdp*, api window.CDP. */
var CDP_ST={war:['⚔️ War','no'],feud:['🔥 Feud','no'],neutral:['⚪ Neutral',''],truce:['🩸 Truce','ok'],ally:['🤝 Ally','ok'],vassal:['🏳️ Your vassal','ok'],lord:['🙇 Your overlord','']};
var CDP_ANC=[
 {a:'clan_senju',b:'clan_uchiha',n:'Asura + Indra reunion',d:'Six Paths resonance: heirs may carry the Rinnegan; both skill trees.',kid:{kg_rinnegan:0.06}},
 {a:'clan_senju',b:'clan_uzumaki',n:'Twin Asura branches',d:'Sage Body + Adamantine Sealing: +15 Health and chakra now, heirs born with big chakra.',st:15},
 {a:'clan_hyuga',b:'clan_kaguya',n:'Hamura–Kaguya lineage',d:'Ōtsutsuki resonance: Byakugan + bone synergy, heirs may reach the Tenseigan.',kid:{kg_tenseigan:0.05}},
 {a:'clan_yuki',b:'clan_hozuki',n:'Water bloodline fusion',d:'Ice Release + Hydrification: +2 Water mastery levels, both trees.',mt:'water'},
 {a:'clan_hagoromo',b:'clan_uchiha',n:'Six Paths weapons (Indra)',d:'Ancient chakra-forged weapons and battlefield sealing: clan power +10 more.',pw:10},
 {a:'clan_hagoromo',b:'clan_senju',n:'Six Paths weapons (Asura)',d:'Ancient chakra-forged weapons and battlefield sealing: clan power +10 more.',pw:10}];
function cdpS(){if(!S)return null;var c=S.cdp;if(!c||typeof c!=='object')c=S.cdp={};c.r=c.r||{};c.fus=c.fus||[];if(c.apY!==curYear()){c.apY=curYear();c.ap=3;}return c;}
function cdpCan(){try{if(typeof khIsHead==='function'&&khIsHead())return true;if(window.OC&&OC.isHead())return true;if(window.WS&&WS.isHead&&WS.isHead())return true;}catch(e){}return false;}
function cdpMine(){return window.OC&&OC.isHead()?OC.s().n:cname(S.clan);}
function cdpRel(c,d){if(d){S.rel[c]=clamp((S.rel[c]||0)+d,-100,100);try{if(window.WS&&WS.active&&WS.active()&&WS.rel)WS.rel(c,d);}catch(e){}}return Math.round(S.rel[c]||0);}
function cdpState(c){var s=cdpS(),r=s&&s.r[c];if(r&&r.st&&r.st!=='auto')return r.st;var v=S&&S.rel?S.rel[c]||0:0;return v<=-60?'feud':v>=60?'ally':'neutral';}
function cdpSet(c,st,o){var s=cdpS();var r=s.r[c]=s.r[c]||{};r.st=st;r.y=curYear();if(o&&'oath' in o)r.oath=o.oath;if(o&&o.mb)r.mb=1;return r;}
function cdpFused(c){return cdpS().fus.some(function(f){return f.c===c;});}
function cdpMyPow(){var p=20;try{if(typeof khIsHead==='function'&&khIsHead())p=Math.max(p,khEnsure().power);if(window.OC&&OC.isHead())p=Math.max(p,OC.power());}catch(e){}return p;}
function cdpPow(c){try{if(window.WS&&WS.tier){var t=WS.tier(c);if(t)return {apex:95,kage:80,elite:60,normal:40}[t]||45;}}catch(e){}
  var cl=CLAN[c];if(!cl)return 40;if(/uchiha|senju|otsutsuki/.test(c))return 85;if(/hyuga|uzumaki|sabaku/.test(c))return 70;return (cl.kg&&cl.kg.length)?60:40;}
function cdpClans(){var mine=CLAN[S.clan],vs=mine&&mine.villages?mine.villages.map(function(v){return v.id;}):[S.village],s=cdpS(),out=[];
  D.clans.forEach(function(c){if(c.id===S.clan||c.id==='clanless'||c.id==='clan_otsutsuki')return;var near=c.villages&&c.villages.some(function(v){return vs.indexOf(v.id)>=0;});
    if(near||s.r[c.id]||Math.abs(S.rel[c.id]||0)>=25||(window.OC&&OC.s()&&OC.s().rv&&OC.s().rv.clan===c.id))out.push(c.id);});
  return out.filter(function(c){return !cdpFused(c);});}
function cdpUseAp(){var s=cdpS();if(typeof khIsHead==='function'&&khIsHead()){var k=khEnsure();if(k.ap<=0){toast('No clan actions left this year.');return false;}k.ap--;return true;}
  if(s.ap<=0){toast('No clan actions left this year.');return false;}s.ap--;return true;}
function cdpApLeft(){return typeof khIsHead==='function'&&khIsHead()?khEnsure().ap:cdpS().ap;}
function cdpPw(d){try{if(typeof khIsHead==='function'&&khIsHead()){var k=khEnsure();k.power=clamp(k.power+d,0,100);}if(window.OC&&OC.s()){OC.s().pwB=(OC.s().pwB||0)+d;}}catch(e){}}
function cdpAnc(a,b){return CDP_ANC.filter(function(x){return (x.a===a&&x.b===b)||(x.a===b&&x.b===a);})[0]||null;}
function cdpMyClans(){var L=[S.clan];cdpS().fus.forEach(function(f){L.push(f.c);});return L;}
function cdpAncFor(c){var best=null;cdpMyClans().forEach(function(m){var x=cdpAnc(m,c);if(x&&CLAN[x.a]&&CLAN[x.b])best=x;});return best;}
/* what each action needs: returns '' if ok, else the reason */
function cdpWhy(a,c){var st=cdpState(c),v=cdpRel(c),r=cdpS().r[c]||{};if(!cdpCan())return 'Only a clan head can do this.';if(cdpApLeft()<=0&&a!=='break')return 'No clan actions left this year.';
  if(a==='feud')return st==='war'||st==='feud'?'Already fighting.':st==='lord'?'They are your overlord: break the oath first.':'';
  if(a==='truce')return st==='war'||st==='feud'||st==='neutral'?'':'Already at peace.';
  if(a==='marry')return S.age<16&&!cdpKidFor()?'Needs you (16+) or a grown child.':st==='war'?'Not during total war: make a truce first.':r.mb?'Already bound by marriage.':'';
  if(a==='vassal')return st==='vassal'?'Already your vassal.':st==='lord'?'They are your overlord.':cdpMyPow()<cdpPow(c)+15?'Your clan power ('+cdpMyPow()+') must beat theirs ('+cdpPow(c)+') by 15.':'';
  if(a==='swear')return st==='lord'?'Already your overlord.':st==='vassal'?'They serve you.':cdpPow(c)<=cdpMyPow()?'Only to a stronger clan.':st==='war'?'Not during total war.':'';
  if(a==='fuse')return !CLAN[c]?'':st==='vassal'||(st==='ally'||st==='truce')&&r.mb?'':'Needs them as your vassal, or allied with a marriage bond.';
  if(a==='break')return r.oath?'':'No oath to break.';return '';}
function cdpKidFor(){return (S.kids||[]).filter(function(k){return k.alive&&!k.defected&&k.age>=16&&!k.spouse;})[0]||null;}
function cdpAct(a,c,quiet){var why=cdpWhy(a,c);if(why){if(!quiet)toast(why);return false;}var nm=cname(c),line='',v,s=cdpS();
  if(a!=='break'&&!cdpUseAp())return false;
  if(a==='feud'){cdpRel(c,-35);cdpSet(c,cdpRel(c)<=-80?'war':'feud',{oath:false});line='You declare a blood feud against the '+nm+'.';try{if(typeof feudFight==='function'&&CLAN[c])feudFight(c,S.rel[c]);}catch(e){if(window.SL_DEBUG)throw e;}}
  if(a==='truce'){v=cdpRel(c);var p=clamp(0.45+(v+40)/200+(cdpMyPow()-cdpPow(c))/200,0.1,0.95);if(R()<p||s.forceOk){cdpSet(c,'truce',{oath:true});cdpRel(c,25);line='You and the '+nm+' swear a blood-oath truce. Breaking it would be treason.';}
    else{cdpRel(c,-5);line='The '+nm+' spat on the truce offer.';}}
  if(a==='marry'){var who='';if(S.age>=16&&!(S.partner&&S.partner.alive&&S.partner.status==='married')&&typeof socAllianceSpouse==='function'){var w=socAllianceSpouse(c);who='you marry '+(typeof w==='string'?w:(S.partner&&S.partner.name)||'their heir');}
    else{var k=cdpKidFor();if(!k){if(typeof khIsHead==='function'&&khIsHead())khEnsure().ap++;else s.ap++;toast('Nobody free to marry.');return false;}var cc=null;try{cc=typeof pickCanon==='function'?pickCanon({clan:c,minAge:Math.max(16,k.age-6),maxAge:k.age+8,allowKage:false}):null;if(cc&&sexOf(cc)===k.sex)cc=null;}catch(e){}
      k.spouse={name:cc?cc.name:(knRandName?knRandName(k.sex==='f'?'m':'f'):'Heir')+' '+nm,clan:c,charId:cc?cc.id:undefined};who='your '+(k.sex==='f'?'daughter':'son')+' '+k.name.split(' ')[0]+' marries '+k.spouse.name;}
    cdpRel(c,25);cdpPw(5);var st=cdpState(c);cdpSet(c,st==='feud'||st==='neutral'?'truce':st==='vassal'||st==='lord'?st:'ally',{oath:true,mb:1});line='A political marriage binds the '+nm+' to you: '+who+'.';}
  if(a==='vassal'){var p2=clamp(0.4+(cdpMyPow()-cdpPow(c)-15)/60+(cdpRel(c)+20)/200,0.1,0.95);if(R()<p2||s.forceOk){cdpSet(c,'vassal',{oath:true});cdpPw(6);line='The '+nm+' bend the knee and swear vassalage to the '+cdpMine()+'.';}
    else{cdpRel(c,-20);if(cdpRel(c)<=-60)cdpSet(c,'feud',{oath:false});line='The '+nm+' refuse to kneel. Their pride burns.';}}
  if(a==='swear'){cdpSet(c,'lord',{oath:true});cdpRel(c,30);line='You swear vassalage to the '+nm+'. They will protect you, and you will pay tribute.';}
  if(a==='break'){var r=s.r[c];r.oath=false;r.st=cdpRel(c,-40)<=-60?'feud':'neutral';delete r.mb;s.ob=curYear();
    D.clans.forEach(function(o){var x=o.id;if(x!=='clanless'&&x!==S.clan&&x!==c)S.rel[x]=clamp((S.rel[x]||0)-20,-100,100);});S.titles=S.titles||[];if(S.titles.indexOf('Oathbreaker')<0)S.titles.push('Oathbreaker');
    line='You broke your oath to the '+nm+'. Every clan now calls the '+cdpMine()+' oathbreakers.';}
  if(a==='fuse')line=cdpFuse(c);
  log('🤝 '+line,/spat|refuse|broke/.test(line)?'bad':'good');save();return line;}
function cdpFuse(c){var s=cdpS(),nm=cname(c),anc=cdpAncFor(c);s.fus.push({c:c,k:anc?'anc':'str',a:anc?anc.n:null,y:curYear()});delete s.r[c];cdpPw(15);
  try{if(typeof khIsHead==='function'&&khIsHead()){var k=khEnsure();if(k.absorbed.indexOf(c)<0)k.absorbed.push(c);k.mem+=ri(15,25);}}catch(e){}
  if(anc){if(anc.st){S.stats.stamina=clamp(S.stats.stamina+anc.st,0,100);S.stats.chakra_reserve=clamp(S.stats.chakra_reserve+anc.st,0,100);}if(anc.pw)cdpPw(anc.pw);
    if(anc.mt){try{mtEnsure();var m=S.mast[anc.mt];if(m)m.lv=Math.min(5,m.lv+2);}catch(e){}}}
  return 'The '+nm+' and the '+cdpMine()+' become one clan'+(anc?' — the ancient '+anc.n+'! '+anc.d:'. You and your heirs can learn both clans’ skill trees.');}
/* both skill trees for fused clans */
var _cdpPC=playerClans;playerClans=function(s){var out=_cdpPC.apply(this,arguments);try{s=s||S;if(s&&s.cdp&&s.cdp.fus)s.cdp.fus.forEach(function(f){if(CLAN[f.c]&&out.indexOf(f.c)<0)out.push(f.c);});}catch(e){}return out;};
/* ancestral fusion bonuses for newborns */
try{KN_HOOKS.push(function(k){var s=S&&S.cdp;if(!s||!s.fus)return;s.fus.forEach(function(f){if(f.k!=='anc')return;var anc=CDP_ANC.filter(function(x){return x.n===f.a;})[0];if(!anc)return;
  if(anc.kid)Object.keys(anc.kid).forEach(function(kg){if(D.kgs[kg]&&R()<anc.kid[kg]){k.destiny=k.destiny||{};k.destiny[kg]={per:0.02,cond:['inherited']};}});
  if(anc.st&&k.stats){k.stats.chakra_reserve=clamp((k.stats.chakra_reserve||30)+10,0,100);k.stats.stamina=clamp((k.stats.stamina||30)+10,0,100);}
  if(CLAN[f.c]&&k.blood&&!k.blood[f.c]){k.blood[f.c]=25;try{k.blood=normalizeBlood(k.blood);}catch(e){}}});});}catch(e){}
/* killing a clan's people */
if(typeof ksKill==='function'){var _cdpKK=ksKill;ksKill=function(c,o){var r=_cdpKK.apply(this,arguments);try{var x=o&&o.cid&&CHAR[o.cid],cl=x&&x.clan;
  if(cl&&CLAN[cl]&&cl!==S.clan&&!cdpFused(cl)){var big=/heir|head|leader|patriarch|matriarch/i.test(x.role||'')||'SA'.indexOf(x.tier||'C')>=0,st=cdpState(cl);cdpRel(cl,big?-50:-15);
    if(big&&(st==='feud'||st==='war'||cdpRel(cl)<=-60)){var rr=cdpSet(cl,'war',{oath:false});log('⚔️ You killed '+x.name+'. The '+cname(cl)+' swear total war on your clan.','bad');}
    else if(cdpS().r[cl]&&cdpS().r[cl].oath&&(st==='truce'||st==='ally'||st==='vassal'||st==='lord')){cdpS().r[cl].oath=false;cdpS().r[cl].st='feud';log('🩸 Killing '+x.name+' broke the oath with the '+cname(cl)+'. It is a blood feud now.','bad');}
    else if(cdpRel(cl)<=-60&&st!=='war')cdpSet(cl,'feud');}}catch(e){if(window.SL_DEBUG)throw e;}return r;};}
/* yearly: tribute, wars, truces fading */
function cdpYear(){if(!S||!S.alive||!S.cdp)return;var s=cdpS(),y=curYear();
  Object.keys(s.r).forEach(function(c){var r=s.r[c],nm=cname(c);if(!CLAN[c])return;
    if(r.st==='vassal'){var t=cdpPow(c)*80;S.ryo+=t;if(R()<0.4)log('🏳️ The '+nm+' sent '+fmt(t)+' ryō in tribute.','info');if(cdpRel(c)<-30&&R()<0.25){r.st='feud';r.oath=false;log('🔥 The '+nm+' rose up against your rule and threw off vassalage.','bad');}}
    if(r.st==='lord'){var p=Math.round(S.ryo*0.1);S.ryo-=p;cdpRel(c,1);}
    if(r.st==='war'&&S.age>=12&&R()<0.3){log('⚔️ The '+nm+' raid your clan’s lands.','bad');cdpPw(-2);try{if(typeof feudFight==='function')feudFight(c,S.rel[c]);}catch(e){if(window.SL_DEBUG)throw e;}}
    if(r.st==='feud'&&cdpRel(c)<=-85&&R()<0.2){r.st='war';log('⚔️ The feud with the '+nm+' boils over into total war.','bad');}
    if(r.st==='truce'&&!r.oath&&y-r.y>=5)r.st='auto';});
  if(Object.keys(s.r).some(function(c){return s.r[c].st==='lord';}))Object.keys(s.r).forEach(function(c){if(s.r[c].st==='feud'&&R()<0.3)cdpRel(c,4);});}
var _cdpAge=ageUp;ageUp=function(){var a=S&&S.age;var r=_cdpAge.apply(this,arguments);if(S&&S.alive&&S.age!==a){try{cdpYear();}catch(e){if(window.SL_DEBUG)throw e;}}return r;};
/* heirs keep the clan's oaths, wars and fusions */
var _cdpCont=continueAs;continueAs=function(id,cid){var keep=S&&S.cdp?JSON.parse(JSON.stringify(S.cdp)):null;var r=_cdpCont.apply(this,arguments);try{if(r&&keep&&S){keep.apY=null;S.cdp=keep;save();}}catch(e){}return r;};
try{famAPI.continueAs=continueAs;}catch(e){}
/* ---- UI ---- */
var CDP_BTN=[['feud','🔥 Feud'],['truce','🩸 Truce'],['marry','💍 Marry'],['vassal','🏳️ Demand vassalage'],['swear','🙇 Swear vassalage'],['fuse','🧬 Fuse'],['break','💔 Break oath']];
function cdpRowHTML(c){var st=cdpState(c),t=CDP_ST[st],r=cdpS().r[c]||{},anc=cdpAncFor(c);
  return '<div style="padding:8px 0;border-top:1px solid rgba(255,255,255,.08)"><div><b>'+esc(cname(c))+'</b> <span class="chip '+t[1]+'">'+t[0]+'</span>'+(r.oath?' <span class="chip">🩸 oath</span>':'')+(r.mb?' <span class="chip">💍 bond</span>':'')+
    '<div class="muted" style="font-size:12px">relation '+cdpRel(c)+' · power '+cdpPow(c)+(anc?' · 🧬 ancestral: '+esc(anc.n):'')+'</div></div><div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:6px">'+
    CDP_BTN.filter(function(b){var w=cdpWhy(b[0],c);return !(b[0]==='break'&&w)&&!(b[0]==='swear'&&w)&&!(b[0]==='fuse'&&w&&!r.mb&&st!=='ally');}).map(function(b){var w=cdpWhy(b[0],c);
      return '<button class="chip actchip" style="width:auto;flex:0 0 auto" data-cdp="'+b[0]+'" data-id="'+c+'"'+(w?' disabled title="'+esc(w)+'" style="width:auto;flex:0 0 auto;opacity:.4"':'')+'>'+b[1]+'</button>';}).join('')+'</div></div>';}
function cdpModal(msg){if(HEADLESS)return;var s=cdpS(),L=cdpClans().sort(function(a,b){return Math.abs(cdpRel(b))-Math.abs(cdpRel(a));});
  var h='<div class="muted" style="margin:-4px 0 8px">Your clan: <b>'+esc(cdpMine())+'</b> · power '+cdpMyPow()+' · '+cdpApLeft()+'/3 clan actions this year'+(s.ob?' · <span style="color:var(--bad)">Oathbreakers</span>':'')+'</div>'+(msg?'<div class="card kh-msg">'+esc(msg)+'</div>':'')+
   (cdpCan()?'':'<div class="card muted">Only a clan head can act. Become clan head, or found your own clan.</div>')+
   (s.fus.length?'<div class="card"><div class="kh-h">🧬 Fused clans</div>'+s.fus.map(function(f){return '<div class="muted">'+esc(cname(f.c))+' (since '+f.y+')'+(f.a?' · ancestral: <b>'+esc(f.a)+'</b>':' · strategic')+'</div>';}).join('')+'<small class="muted">You and your heirs can learn their skill trees.</small></div>':'')+
   '<div class="card"><small class="muted">Feud and war bring raids. A blood-oath truce or a marriage ends them. Vassals pay tribute; an overlord protects you for 10% of your ryō a year. Fuse with a vassal, or with an ally bound by marriage. Breaking any oath is treason.</small>'+L.map(cdpRowHTML).join('')+'</div>'+
   '<button class="btn" id="cdp-x" style="margin-top:8px">Close</button>';
  modalOn=true;$('mbox').innerHTML='<h3>🤝 Clan diplomacy</h3>'+h;$('modal').classList.add('on');
  Array.prototype.forEach.call($('mbox').querySelectorAll('[data-cdp]'),function(b){b.onclick=function(){var a=b.getAttribute('data-cdp'),c=b.getAttribute('data-id');
    if(a==='fuse'||a==='break'){var nm=cname(c);queueModal({title:a==='fuse'?'🧬 Fuse with the '+nm+'?':'💔 Break the oath?',text:a==='fuse'?'The two clans become one for good. You and your heirs get both skill trees'+(cdpAncFor(c)?' and the ancient '+cdpAncFor(c).n+' bonus':'')+'.':'Every clan will call you oathbreakers (all relations −20).',
      choices:[{text:a==='fuse'?'🧬 Fuse':'💔 Break it',fn:function(){var l=cdpAct(a,c);setTimeout(function(){cdpModal(l||'');},0);}},{text:'Cancel',fn:function(){setTimeout(function(){cdpModal();},0);}}]});modalOn=false;nextModal();return;}
    var l=cdpAct(a,c);if(!modalOn||$('cdp-x'))cdpModal(l||'');};});
  $('cdp-x').onclick=function(){modalOn=false;$('modal').classList.remove('on');nextModal();render();};}
/* Clan tab card */
var _cdpClanHTML=mnClanHTML;mnClanHTML=function(){var h=_cdpClanHTML.apply(this,arguments);try{if(cdpCan()||(S.cdp&&(S.cdp.fus||[]).length)){var s=cdpS(),n={};cdpClans().forEach(function(c){var st=cdpState(c);n[st]=(n[st]||0)+1;});
    var card='<div class="card"><b>🤝 Clan diplomacy</b><div class="muted">'+Object.keys(n).map(function(k){return CDP_ST[k][0]+' '+n[k];}).join(' · ')+(s.fus.length?' · 🧬 '+s.fus.length+' fused':'')+'</div><button class="btn" data-cdpo="1">🤝 Feuds, truces, marriages, vassals & fusions</button></div>';
    var i=h.indexOf('<h3>Clans of your village</h3>');if(i<0)i=h.indexOf('<h3>Clan relations</h3>');h=i>=0?h.slice(0,i)+card+h.slice(i):h+card;}}catch(e){if(window.SL_DEBUG)throw e;}return h;};
var _cdpClan=mnClan;mnClan=function(){var r=_cdpClan.apply(this,arguments);try{var b=$('main').querySelector('[data-cdpo]');if(b)b.onclick=function(){if(!modalOn)cdpModal();};}catch(e){}return r;};
/* clan-head screen: the village clan list (peace/feud/absorb/marry) and the marry card move into Clan diplomacy */
try{KH_SEC.forEach(function(s){s[1]=s[1].filter(function(a){return a!=='marry';});});}catch(e){}
if(typeof khModal==='function'){var _cdpKH=khModal;khModal=function(msg){var r=_cdpKH.apply(this,arguments);try{if(HEADLESS||!$('mbox').querySelectorAll)return r;
  var hs=$('mbox').querySelectorAll('.kh-s');Array.prototype.forEach.call(hs,function(el){if(!/Other clans of your village/.test(el.textContent||''))return;var nx=el.nextElementSibling;if(nx&&nx.classList.contains('card'))nx.remove();
    el.textContent='🤝 Other clans';el.insertAdjacentHTML('afterend','<div class="card"><small class="muted">Feuds, truces, political marriages, vassals and fusions.</small><button class="btn" id="cdp-open">🤝 Open clan diplomacy</button></div>');
    $('cdp-open').onclick=function(){cdpModal();};});}catch(e){if(window.SL_DEBUG)throw e;}return r;};}
var CDP={kh:function(){return khEnsure();},kill:function(c,o){return ksKill(c,o);},s:cdpS,state:cdpState,act:cdpAct,why:cdpWhy,can:cdpCan,pow:cdpPow,myPow:cdpMyPow,clans:cdpClans,fused:cdpFused,anc:cdpAnc,ancFor:cdpAncFor,year:cdpYear,ANC:CDP_ANC,modal:cdpModal,rowHTML:cdpRowHTML};window.CDP=CDP;
