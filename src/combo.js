/* ---------- Teammate combo jutsu + fight highlights (combo.js, v0.5.150+): coordinator ideas 16 + 17, Tiku said "Build" ----------
   - 🤝 Combo jutsu: in a fight where your squad is with you (squad.js sqGetUnit: Genin cell, strike squad, ANBU cell, Kage guard), the
     teammate whose nature fits yours best joins in once per fight with a combo (Fire + Wind = Scorching Typhoon, Water + Lightning =
     Storm Current, ...; same nature = twin dragons; no nature = a taijutsu pincer). The combo is a real move (synthetic tech tq_cj_<key>,
     hidden from enemy pools) added to your fighter, so the normal combat code does the damage and status. Power grows with your level
     and your bond with that teammate; using it raises the bond. Duels, spars and feud fights stay one-on-one.
     Known combos (S.cj.k) are listed on ☰ → 🤝 Combo jutsu.
   - ⭐ Fight highlights: the qol.js battle log now marks the big moments (heavy hits, crits, combos, fight-ending seals, comebacks).
     Each fight gets a star count; the battle log can replay only the highlights; your 5 best fights are kept forever (S.cjBest).
   State S.cj={k:{key:{n,w,y,u}},u}. Prefix cj*, api window.CJ. */
var CJ_COMBO={
  'fire+wind':{n:'Scorching Typhoon',i:'🔥🌪️',m:1.25,t:{s:'burning',c:0.9,t:4},d:'Wind feeds the fire into a burning storm.'},
  'lightning+water':{n:'Storm Current',i:'💧⚡',m:1.15,t:{s:'paralysed',c:0.7,t:2},d:'A wave of water carries the lightning.'},
  'earth+water':{n:'Mudslide Coffin',i:'🪨💧',m:1.1,t:{s:'bound',c:0.85,t:3},d:'Earth and water become a river of mud that swallows the foe.'},
  'earth+fire':{n:'Lava Rain',i:'🔥🪨',m:1.2,t:{s:'burning',c:0.7,t:3},d:'Molten stone falls like rain.'},
  'water+wind':{n:'Hurricane Torrent',i:'🌪️💧',m:1.3,d:'A spinning wall of water and wind.'},
  'lightning+wind':{n:'Thunder Gale',i:'🌪️⚡',m:1.3,d:'Wind blades charged with lightning.'},
  'fire+lightning':{n:'Blazing Thunderbolt',i:'🔥⚡',m:1.25,t:{s:'burning',c:0.5,t:3},d:'Lightning rides a column of flame.'},
  'earth+lightning':{n:'Shattering Quake',i:'🪨⚡',m:1.1,t:{s:'stunned',c:0.6,t:1},d:'Lightning splits the ground under the foe.'},
  'fire+water':{n:'Scalding Steam Veil',i:'🔥💧',m:1.05,t:{s:'confused',c:0.7,t:3},d:'Boiling steam blinds and burns.'},
  'earth+wind':{n:'Dust Tempest',i:'🌪️🪨',m:1.1,t:{s:'confused',c:0.7,t:3},d:'A storm of grit and stone.'},
  'fire+fire':{n:'Twin Fire Dragons',i:'🔥🔥',m:1.2,t:{s:'burning',c:0.8,t:3},d:'Two fire dragons twist around each other.'},
  'water+water':{n:'Twin Water Dragons',i:'💧💧',m:1.2,t:{s:'bound',c:0.5,t:2},d:'Two water dragons crash down at once.'},
  'wind+wind':{n:'Twin Vacuum Blades',i:'🌪️🌪️',m:1.25,t:{s:'bleeding',c:0.6,t:3},d:'Crossed blades of wind.'},
  'earth+earth':{n:'Twin Earth Walls Crush',i:'🪨🪨',m:1.15,t:{s:'stunned',c:0.5,t:1},d:'Two earth walls slam together.'},
  'lightning+lightning':{n:'Twin Lightning Hounds',i:'⚡⚡',m:1.25,t:{s:'paralysed',c:0.5,t:1},d:'Two lightning hounds hunt the foe.'},
  'tai':{n:'Pincer Strike',i:'👊👊',m:1.1,sc:'taijutsu',t:{s:'stunned',c:0.4,t:1},d:'You and your teammate hit from both sides at once.'}
};
function cjS(){if(!S)return null;if(!S.cj||typeof S.cj!=='object')S.cj={};var c=S.cj;c.k=c.k||{};c.u=c.u||0;return c;}
function cjTid(k){return 'tq_cj_'+k.replace('+','_');}
(function(){Object.keys(CJ_COMBO).forEach(function(k){var C=CJ_COMBO[k];D.techs[cjTid(k)]={n:C.n,r:'S',t:C.sc||'ninjutsu',na:null,c:0,cd:99,e:[{k:'d',p:100,s:C.sc||'ninjutsu'}].concat(C.t?[{k:'t',s:C.t.s,c:C.t.c,t:C.t.t}]:[]),p:100,g:'off',cl:'canon',o:1,x:1,cj:k,d:'Teammate combo jutsu: '+C.d};});})();
function cjIsT(id){return /^tq_cj_/.test(id||'');}
var _cjTP=techPool;techPool=function(){return _cjTP.apply(this,arguments).filter(function(id){return !cjIsT(id);});};
var _cjSP=supPool;supPool=function(){return _cjSP.apply(this,arguments).filter(function(id){return !cjIsT(id);});};
function cjHash(s){var h=0;s=String(s||'');for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return Math.abs(h);}
function cjMateNat(m){var out=[];try{if(m.cid&&window.NPC_CARD&&NPC_CARD.profile){var p=NPC_CARD.profile({kind:'c',id:m.cid});(p&&p.natures||[]).forEach(function(n){n=String(n).toLowerCase();if(EL_LIST.indexOf(n)>=0&&out.indexOf(n)<0)out.push(n);});}}catch(e){}
  var raw=m.raw||{};if(raw.nature&&EL_LIST.indexOf(String(raw.nature).toLowerCase())>=0&&out.indexOf(String(raw.nature).toLowerCase())<0)out.push(String(raw.nature).toLowerCase());
  if(!out.length&&!m.cid)out.push(EL_LIST[cjHash(m.name)%EL_LIST.length]);return out;}
function cjKey(a,b){return [a,b].sort().join('+');}
function cjBond(m){if(m.cid&&S.npc&&S.npc[m.cid]&&typeof S.npc[m.cid].rel==='number')return S.npc[m.cid].rel;return typeof m.bond==='number'?m.bond:40;}
/* best combo for this fight: [{m, key}] — prefers a real two-nature combo, then twins, then taijutsu */
function cjPick(){var u=null;try{u=typeof sqGetUnit==='function'?sqGetUnit():null;}catch(e){u=null;}if(!u||!u.members||!u.members.length)return null;
  var mine=[];try{mine=(playerNat()||[]).filter(function(e){return EL_LIST.indexOf(e)>=0;});}catch(e){}var best=null;
  u.members.forEach(function(m){var th=cjMateNat(m),cand=[];mine.forEach(function(a){th.forEach(function(b){var k=cjKey(a,b);if(CJ_COMBO[k])cand.push({k:k,sc:(a===b?1:2)*CJ_COMBO[k].m});});});
    if(!cand.length)cand.push({k:'tai',sc:0.5});cand.sort(function(x,y){return y.sc-x.sc;});var c=cand[0],sc=c.sc+cjBond(m)/200;
    if(!best||sc>best.sc)best={m:m,k:c.k,sc:sc,th:th};});
  return best;}
function cjSolo(spec){return !spec||spec.spar||spec.solo||/^(duel|spar|feud|rival)$/.test(spec.kind||'')||/Rival|Duel|Spar|Funeral|Assassin/.test(spec.title||'');}
function cjPower(lv,bond){return Math.round(basePow(lv)*2.2*(0.85+Math.max(0,Math.min(100,bond))/200));}
var _cjNC=newCombat;newCombat=function(spec){var c=_cjNC.apply(this,arguments);
  try{if(S&&S.alive&&!cjSolo(spec)&&!c.spar){var b=cjPick();if(b){var C=CJ_COMBO[b.k],mv=mkMove(cjTid(b.k));if(mv){var bond=cjBond(b.m),p=cjPower(S.level,bond);
      mv.fx=mv.fx.map(function(e){var x={};for(var q in e)x[q]=e[q];if(x.k==='d')x.p=p;return x;});
      mv.cost=Math.round(c.p.maxch*0.15);mv.cd=99;mv.name=C.n+' (with '+String(b.m.name).split(' (')[0]+')';mv.cj=b.k;mv.el=b.k==='tai'?null:b.k.split('+')[0];
      c.p.moves.push(mv);c.cj={m:b.m,k:b.k,p:p};}}}}catch(e){if(window.SL_DEBUG)throw e;}
  return c;};
var _cjDo=doAction;doAction=function(c,f,o,act){var isCj=f&&f.isP&&c.cj&&act===('t:'+cjTid(c.cj.k));
  if(isCj){c.log.push('🤝 '+String(c.cj.m.name).split(' (')[0]+' moves with you: '+CJ_COMBO[c.cj.k].i+' '+CJ_COMBO[c.cj.k].n+'!');}
  var r=_cjDo.apply(this,arguments);
  if(isCj){try{var s=cjS(),k=c.cj.k,m=c.cj.m,id=k+'|'+(m.cid||m.name),first=!s.k[id];s.u++;s.k[id]=s.k[id]||{k:k,n:CJ_COMBO[k].n,w:String(m.name).split(' (')[0],y:curYear(),u:0};s.k[id].u++;c.cj.used=1;
    if(m.cid&&S.npc&&S.npc[m.cid]&&typeof S.npc[m.cid].rel==='number')S.npc[m.cid].rel=Math.min(100,S.npc[m.cid].rel+2);
    if(first)log('🤝 New combo jutsu: '+CJ_COMBO[k].n+' with '+s.k[id].w+'.','good');}catch(e){if(window.SL_DEBUG)throw e;}}
  return r;};
function cjModal(){var s=cjS(),L=Object.keys(s.k).map(function(id){return s.k[id];});
  var b=cjPick(),h='<div class="muted" style="margin-bottom:6px">When your squad fights with you, the teammate whose nature fits yours joins in with a combo, once per fight. Power grows with your level and your bond; each use raises the bond.</div>';
  if(b)h+='<div class="card"><b>Next fight:</b> '+CJ_COMBO[b.k].i+' '+esc(CJ_COMBO[b.k].n)+' with '+esc(String(b.m.name).split(' (')[0])+'<div class="muted">'+esc(CJ_COMBO[b.k].d)+' · about '+cjPower(S.level,cjBond(b.m))+' power</div></div>';
  else h+='<div class="card muted">You have no squad right now (Genin cell, strike squad, ANBU cell or Kage guard), so no combos.</div>';
  h+='<h3>Combos you have done ('+L.length+')</h3>'+(L.length?L.map(function(x){return '<div class="card">'+CJ_COMBO[x.k].i+' <b>'+esc(x.n)+'</b> <span class="muted">with '+esc(x.w)+' · used '+x.u+'× · first in year '+x.y+'</span></div>';}).join(''):'<div class="muted">None yet.</div>');
  h+='<h3>All combos</h3><div class="muted">'+Object.keys(CJ_COMBO).map(function(k){var C=CJ_COMBO[k];return C.i+' '+C.n+(k==='tai'?' (no nature)':' ('+k.split('+').map(function(e){return EL_NAME[e];}).join(' + ')+')');}).join(' · ')+'</div>';
  queueModal({title:'🤝 Combo jutsu',html:h,choices:[{text:'Close'}]});}
/* ---------- ⭐ fight highlights (extends qol.js battle log) ---------- */
function cjHighlights(B){var L=B.L||[],out=[],pm=B.p[1]||1,em=B.e[1]||1,low=false;
  for(var i=0;i<L.length;i++){var t=L[i][0],pr=i?L[i-1]:[null,pm,em],tag=null;
    if(/^🤝/.test(t))tag='🤝 Combo';else if(/ends the fight|sealed away|is sealed|Reaper|fight-ending/i.test(t))tag='🔒 Fight-ender';
    else if(/awaken/i.test(t))tag='👁️ Awakening';else if(pr[2]-L[i][2]>=em*0.18)tag='💥 Big hit';else if(pr[1]-L[i][1]>=pm*0.25)tag='😱 Heavy blow';else if(/crit/.test(t)&&pr[2]-L[i][2]>=em*0.08)tag='🎯 Critical';
    if(L[i][1]<pm*0.2&&L[i][1]>0)low=true;if(tag)out.push([i,tag]);}
  if(low&&B.res==='win')out.push([L.length-1,'🔥 Comeback win']);
  return out.slice(0,12);}
function cjStars(hl){return Math.min(5,Math.ceil(hl.length/2));}
var _cjFin=finish;finish=function(c,res){var was=c.over,r=_cjFin.apply(this,arguments);
  if(!was&&S&&S.battles&&S.battles.length&&c.full){try{var B=S.battles[S.battles.length-1];if(B&&B.L&&B.t===c.spec.title){B.hl=cjHighlights(B);B.st=cjStars(B.hl);
    if(B.st>=3){S.cjBest=S.cjBest||[];S.cjBest.push(B);S.cjBest.sort(function(a,b){return (b.st-a.st)||(b.y-a.y);});S.cjBest=S.cjBest.slice(0,5);}}}catch(e){if(window.SL_DEBUG)throw e;}}
  return r;};
function cjHlReplay(B){if(!B)return;var hl=B.hl||cjHighlights(B),L=[];
  hl.forEach(function(h){var i=h[0];if(i>0&&(!L.length||L[L.length-1].src!==i-1))L.push({src:i-1,v:B.L[i-1]});var x=B.L[i].slice();x[0]=h[1]+' · '+x[0];L.push({src:i,v:x});});
  var C={t:B.t+' · ⭐ highlights',a:B.a,y:B.y,res:B.res,p:B.p,e:B.e,L:L.map(function(x){return x.v;})};if(!C.L.length)C.L=B.L.slice(-3);replay(C);}
battlesModal=function(){var b=(S.battles||[]).map(function(x,i){return {B:x,i:i,src:'b'};}).reverse(),best=(S.cjBest||[]).map(function(x,i){return {B:x,i:i,src:'best'};});
  function row(o){var x=o.B,hl=x.hl||cjHighlights(x),st=x.st!=null?x.st:cjStars(hl);
    return '<div class="card"><b>'+esc(x.t)+'</b> '+(st?'<span class="chip ok">'+'⭐'.repeat(st)+'</span>':'')+'<div class="muted">Age '+x.a+' · Year '+x.y+' · vs '+esc(x.e[0])+' · '+(RES_LAB[x.res]||x.res)+(hl.length?' · '+hl.map(function(h){return h[1];}).filter(function(v,i,a){return a.indexOf(v)===i;}).join(', '):'')+'</div>'+
      '<button class="chip actchip" data-bl="'+o.src+'|'+o.i+'|f">📼 Full replay</button>'+(hl.length?'<button class="chip actchip" data-bl="'+o.src+'|'+o.i+'|h">⭐ Highlights</button>':'')+'</div>';}
  var h=(best.length?'<h3>🏆 Best fights (kept forever)</h3>'+best.map(row).join(''):'')+'<h3>Recent fights</h3>'+(b.length?b.map(row).join(''):'<div class="muted">No fights recorded yet. Your next fights will show up here.</div>');
  queueModal({title:'📼 Battle log',html:h,choices:[{text:'Close'}],bind:function(){Array.prototype.forEach.call($('mbox').querySelectorAll('[data-bl]'),function(x){x.onclick=function(){var p=x.getAttribute('data-bl').split('|'),B=(p[0]==='best'?S.cjBest:S.battles)[+p[1]];if(p[2]==='h')cjHlReplay(B);else replay(B);};});}});};
var _cjMenu=menu;menu=function(){var r=_cjMenu.apply(this,arguments);var cl=$('m-close');
  if(S&&cl&&cl.insertAdjacentHTML&&!$('m-cj')){cl.insertAdjacentHTML('beforebegin','<button class="btn" id="m-cj">🤝 Combo jutsu</button>');var b=$('m-cj');if(b)b.onclick=function(){$('menu').classList.remove('on');cjModal();};}
  return r;};
window.CJ={S:cjS,pick:cjPick,power:cjPower,highlights:cjHighlights,modal:cjModal,COMBO:CJ_COMBO,solo:cjSolo,hlReplay:cjHlReplay};
