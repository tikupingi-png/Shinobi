/* ---------- Weapons (weapons.js, v0.5.53+) ----------
   Tiku, Dec 18: "Make a sword shop and real weapon system" (all 22 ideas approved + Mythical and clan weapons).
   Part 1: one main weapon + 2 tool slots, 11 weapon types, 5 grades (Common, Fine, Masterwork, Legendary, Mythical).
   Each weapon adds attack, a type perk and its own combat move; tools are consumables with their own move.
   Mythical weapons (Seven Swords, Kusanagi, Madara's gunbai...) are never sold anywhere.
   State: S.wn={own:[{id,t,g,n,atk,from,y}],eq:id|null,tl:{tool:count},ts:[tool,tool],st:starterGiven,nx}.
   inv().gear.weapon mirrors the equipped weapon, so older code that reads it keeps working. */
var WN_G=[
 {n:'Common',i:'⚪',atk:4,p:160,cost:8,cd:1,val:300,r:'C'},
 {n:'Fine',i:'🟢',atk:8,p:320,cost:15,cd:1,val:1500,r:'C'},
 {n:'Masterwork',i:'🔵',atk:13,p:520,cost:25,cd:2,val:6000,r:'B'},
 {n:'Legendary',i:'🟣',atk:20,p:900,cost:40,cd:3,val:40000,r:'A'},
 {n:'Mythical',i:'🟡',atk:30,p:1450,cost:60,cd:4,val:0,r:'S'}];
var WN_T={
 tanto:{n:'Tantō',e:'🗡️',m:1.0,pk:{dodge:3},pt:'+3 evasion',mv:'Quick-Draw Slash',fx:[{k:'t',s:'bleeding',c:0.25,t:2}],d:'A short blade, fast in close quarters.'},
 katana:{n:'Katana',e:'⚔️',m:1.15,pk:{crit:0.05},pt:'+5% critical hits',mv:'Iaidō Cut',fx:[{k:'t',s:'bleeding',c:0.3,t:2}],d:'The classic long sword.'},
 nodachi:{n:'Nōdachi',e:'🗡️',m:1.4,pm:1.25,pk:{dodge:-3},pt:'hits hardest, but -3 evasion',mv:'Great Sweep',fx:[{k:'t',s:'staggered',c:0.35,t:1}],d:'A huge two-handed field sword that breaks guards.'},
 kunai:{n:'Kunai set',e:'🔪',m:0.8,pm:0.85,cm:0.5,pk:{dodge:2},pt:'+2 evasion, cheap moves',mv:'Kunai Barrage',d:'Throwing knives for every situation.'},
 chakra:{n:'Chakra blades',e:'✨',m:1.1,s:'ninjutsu',pk:{},pt:'its move uses your Ninjutsu',mv:'Chakra Flow Strike',d:'Trench knives that carry your chakra.'},
 staff:{n:'Bō staff',e:'🦯',m:0.9,pk:{hp:0.05},pt:'+5% max HP',mv:'Staff Sweep',fx:[{k:'t',s:'stunned',c:0.25,t:1}],d:'A long staff for sweeping and blocking.'},
 scythe:{n:'War scythe',e:'🌙',m:1.25,pk:{},pt:'deep bleeding cuts',mv:'Reaping Arc',fx:[{k:'t',s:'bleeding',c:0.5,t:3}],d:'A cruel, heavy war scythe.'},
 kusa:{n:'Kusarigama',e:'⛓️',m:1.0,pk:{},pt:'its chain can bind',mv:'Chain Bind',fx:[{k:'t',s:'bound',c:0.35,t:1}],d:'A sickle on a weighted chain.'},
 fan:{n:'War fan',e:'🪭',m:1.0,s:'ninjutsu',pk:{nin:0.08},pt:'+8% Ninjutsu damage',mv:'Gale Swat',fx:[{k:'t',s:'knocked_back',c:0.4,t:1}],d:'An iron battle fan that throws wind.'},
 gaunt:{n:'Gauntlets',e:'🥊',m:1.05,pk:{tai:0.08},pt:'+8% Taijutsu damage',mv:'Iron Fist Rush',d:'Armoured fists for close fighters.'},
 senbon:{n:'Senbon',e:'🪡',m:0.7,pm:0.8,pk:{crit:0.08},pt:'+8% critical hits, poison',mv:'Pressure-Point Needles',fx:[{k:'t',s:'poisoned',c:0.55,t:3}],d:'Thin needles that strike nerve points.'}};
var WN_TK=Object.keys(WN_T);
var WN_TL={
 shuriken:{n:'Shuriken',e:'✴️',v:60,mv:{n:'Shuriken Volley',r:'C',g:'off',c:4,cd:0,e:[{k:'d',p:220,s:'taijutsu'}]},d:'Throwing stars. 220 power.'},
 bomb:{n:'Paper bombs',e:'💥',v:400,mv:{n:'Paper Bomb',r:'B',g:'off',c:5,cd:1,e:[{k:'d',p:600,s:'ninjutsu'},{k:'t',s:'burning',c:0.5,t:2}]},d:'Explosive tags. 600 power, may burn.'},
 smoke:{n:'Smoke bombs',e:'💨',v:150,mv:{n:'Smoke Bomb',r:'C',g:'buf',c:0,cd:2,e:[{k:'b',st:'speed',v:45,t:3}]},d:'A cloud of smoke: much better dodging for 3 turns.'},
 wire:{n:'Ninja wire',e:'🧵',v:200,mv:{n:'Wire Trap',r:'C',g:'deb',c:5,cd:2,e:[{k:'t',s:'bound',c:0.6,t:1}]},d:'Steel wire that can tie the enemy up.'},
 caltrops:{n:'Caltrops',e:'📍',v:100,mv:{n:'Caltrop Scatter',r:'C',g:'deb',c:0,cd:2,e:[{k:'d',p:90,s:'taijutsu'},{k:'t',s:'slowed',c:0.7,t:2}]},d:'Spikes on the ground that slow the enemy.'}};
var WN_NM=[['Iron','Plain','Academy','Worn'],['Tempered','Balanced','Fine-steel','Well-made'],['Masterwork','Black-steel','Storm-forged','Folded-steel'],['Ancient','Fabled','Heroes\'','Old war'],['Divine','Sage-forged']];
var WN_MAX=12;
function wnTid(t,g){return 'tq_wn_'+t+'_'+g;}
function wnTlTid(k){return 'tq_wntl_'+k;}
(function(){ // register the weapon and tool moves (players only: they are filtered out of enemy pools below)
  WN_TK.forEach(function(t){var T=WN_T[t];WN_G.forEach(function(G,g){var p=Math.round(G.p*(T.pm||1)),e=[{k:'d',p:p,s:T.s||'taijutsu'}].concat(T.fx||[]);
    D.techs[wnTid(t,g)]={n:T.mv,r:G.r,t:'taijutsu',na:null,c:Math.round(G.cost*(T.cm||1)),cd:G.cd,e:e,p:p,g:'off',cl:'canon',o:1,x:1,wn:t,d:T.n+' technique ('+G.n+'): '+p+' power. '+T.d};});});
  Object.keys(WN_TL).forEach(function(k){var M=WN_TL[k].mv;D.techs[wnTlTid(k)]={n:M.n,r:M.r,t:'taijutsu',na:null,c:M.c,cd:M.cd,e:M.e,p:(M.e[0].k==='d'?M.e[0].p:0),g:M.g,cl:'canon',o:1,x:1,wntl:k,d:WN_TL[k].d+' Uses one from your pouch.'};});
})();
function wnIsWT(id){return /^tq_wn(tl)?_/.test(id||'');}
var _wnTP=techPool;techPool=function(){return _wnTP.apply(this,arguments).filter(function(id){return !wnIsWT(id);});};
var _wnSP=supPool;supPool=function(){return _wnSP.apply(this,arguments).filter(function(id){return !wnIsWT(id);});};

function wnGuess(n){n=String(n||'').toLowerCase();if(/kunai/.test(n))return 'kunai';if(/shuriken|wire/.test(n))return 'kunai';if(/tant/.test(n))return 'tanto';if(/fan/.test(n))return 'fan';if(/staff/.test(n))return 'staff';if(/needle|senbon/.test(n))return 'senbon';if(/chakra/.test(n))return 'chakra';if(/scythe/.test(n))return 'scythe';if(/axe|great|war blade/.test(n))return 'nodachi';return 'katana';}
function wnGradeOfRank(r){return {D:0,C:0,B:1,A:2,S:2}[r]||0;}
function wnAtk(t,g){return Math.round(WN_G[g].atk*WN_T[t].m*10)/10;}
function wnMake(t,g,o){o=o||{};var w=S.wn,it={id:w.nx++,t:t,g:g,n:o.n||(pickA(WN_NM[g])+' '+WN_T[t].n.toLowerCase()),atk:o.atk!=null?o.atk:wnAtk(t,g),from:o.from||'',y:curYear()};
  if(/^[a-z]/.test(it.n))it.n=it.n.charAt(0).toUpperCase()+it.n.slice(1);return it;}
function wnS(){if(!S)return null;var fresh=!S.wn;if(fresh)S.wn={own:[],eq:null,tl:{},ts:[],st:0,nx:1};var w=S.wn;if(!w.own)w.own=[];if(!w.tl)w.tl={};if(!w.ts)w.ts=[];
  if(fresh){var iv=inv(),gw=iv.gear&&iv.gear.weapon;if(gw&&!gw.wn){var it=wnMake(wnGuess(gw.n),wnGradeOfRank(gw.r),{n:gw.n,atk:gw.v,from:'your old gear'});w.own.push(it);w.eq=it.id;w.st=1;}}
  if(!w.st&&RANK_IDX[S.rank]>=2){w.st=1;var k=wnMake('kunai',0,{n:'Academy kunai set',from:'graduation gift'});w.own.push(k);if(w.eq==null)w.eq=k.id;w.tl.shuriken=(w.tl.shuriken||0)+10;w.tl.smoke=(w.tl.smoke||0)+2;if(!w.ts.length)w.ts=['shuriken','smoke'];}
  wnSync();return w;}
function wnEq(){var w=S&&S.wn;if(!w||w.eq==null)return null;for(var i=0;i<w.own.length;i++)if(w.own[i].id===w.eq)return w.own[i];return null;}
function wnSync(){var iv=inv(),e=wnEq();iv.gear.weapon=e?{n:e.n,v:e.atk,r:WN_G[e.g].r,wn:1}:null;}
function wnLabel(it){return WN_G[it.g].i+' '+it.n;}
function wnInfo(it){var T=WN_T[it.t];return WN_G[it.g].n+' '+T.n.toLowerCase()+' · +'+it.atk+'% attack · '+T.pt+' · move: '+T.mv+' ('+D.techs[wnTid(it.t,it.g)].p+' power)';}
function wnSellVal(it){return it.g>=4?0:Math.round(WN_G[it.g].val*WN_T[it.t].m*0.4);}
/* add a weapon you found or won; equip it if it is better than what you carry. Returns a line of text. */
function wnGain(it,quiet){var w=wnS(),e=wnEq(),txt;w.own.push(it);
  if(!e||it.atk>e.atk){w.eq=it.id;txt='Weapon: '+it.n+' ('+WN_G[it.g].n+', +'+it.atk+'% attack)'+(e?', now in your hand instead of your '+e.n:'');}
  else txt='Weapon: '+it.n+' ('+WN_G[it.g].n+') added to your arsenal';
  if(w.own.length>WN_MAX){var c=w.own.filter(function(x){return x.id!==w.eq&&x.g<3;}).sort(function(a,b){return a.atk-b.atk;})[0];if(c){w.own.splice(w.own.indexOf(c),1);var v=wnSellVal(c);S.ryo+=v;txt+=' (sold your '+c.n+' for '+fmt(v)+' ryō: arsenal full)';}}
  wnSync();if(!quiet)log('🗡️ '+txt+'.','good');return txt;}
function wnRandDrop(rk){var g=wnGradeOfRank(rk);if(rk==='C'&&R()<0.2)g=1;if(rk==='S'&&R()<0.5)g=2;return wnMake(pickA(WN_TK),g,{from:'battle loot ('+rk+'-rank)'});}

/* ---- loot: weapon drops become real weapons in your arsenal (instead of replacing a single gear slot) ---- */
var _wnDrop=dropRewards;dropRewards=function(o){var w=wnS(),iv=inv(),snap=iv.gear.weapon,ry=S.ryo;var out=_wnDrop.apply(this,arguments);
  if(iv.gear.weapon!==snap){var g=iv.gear.weapon;out.forEach(function(x){if(x.i==='🎒'&&x.t.indexOf(g.n)>=0){var it=wnMake(wnGuess(g.n),wnGradeOfRank(g.r),{n:g.n,atk:g.v,from:'battle loot'});wnSync();x.i='🗡️';x.t=wnGain(it,true);}});wnSync();}
  return out;};
if(typeof aoAfter==='function'){var _wnAo=aoAfter;aoAfter=function(){var iv=inv();wnS();var snap=iv.gear.weapon;var r=_wnAo.apply(this,arguments);
  if(S&&iv.gear.weapon!==snap&&iv.gear.weapon){var g=iv.gear.weapon,it=wnMake(wnGuess(g.n),2,{n:g.n,atk:g.v,from:'all-out battle'});wnSync();wnGain(it,true);}return r;};}

/* ---- combat: equipped weapon gives its perk and its move; carried tools give theirs while the pouch has any ---- */
var _wnPF=playerFighter;playerFighter=function(){var w=wnS();var f=_wnPF.apply(this,arguments);if(!w)return f;var e=wnEq();
  if(e){var T=WN_T[e.t],pk=T.pk||{};if(pk.dodge)f.dodge+=pk.dodge;if(pk.crit)f.crit+=pk.crit;if(pk.hp){var a=Math.round(f.maxhp*pk.hp);f.maxhp+=a;f.hp+=a;}f.wnTai=pk.tai||0;f.wnNin=pk.nin||0;
    var mv=mkMove(wnTid(e.t,e.g));if(mv){mv.name=WN_T[e.t].e+' '+mv.name;f.moves.push(mv);}}
  w.ts.forEach(function(k){if(WN_TL[k]&&(w.tl[k]||0)>0){var m2=mkMove(wnTlTid(k));if(m2){m2.name=WN_TL[k].e+' '+m2.name;m2.wntl=k;f.moves.push(m2);}}});
  return f;};
var _wnLegal=legal;legal=function(c,f){var L=_wnLegal.apply(this,arguments);if(!f||!f.isP||!S||!S.wn)return L;var w=S.wn;
  return L.filter(function(x){var tid=x.id&&x.id.indexOf('t:')===0?x.id.slice(2):null;if(!tid||tid.indexOf('tq_wntl_')!==0)return true;return (w.tl[tid.slice(8)]||0)>0;});};
var _wnDo=doAction;doAction=function(c,f,o,act){if(f&&f.isP&&S&&S.wn&&act&&act.indexOf('t:tq_wntl_')===0){var k=act.slice(10);if((S.wn.tl[k]||0)>0)S.wn.tl[k]--;}return _wnDo.apply(this,arguments);};
var _wnDD=dealDamage;dealDamage=function(c,att,def,power,scale,noDodge){var p=power;if(att&&att.isP){if(att.wnTai&&scale==='taijutsu')p*=1+att.wnTai;if(att.wnNin&&scale==='ninjutsu')p*=1+att.wnNin;}return _wnDD.call(this,c,att,def,p,scale,noDodge);};
try{combatAPI.legal=legal;combatAPI.playerFighter=playerFighter;}catch(e){}

/* ---- Ninja tab: arsenal under the Satchel ---- */
var _wnSat=satchelHTML;satchelHTML=function(){var h=_wnSat.apply(this,arguments);var w=wnS();if(!w)return h;var e=wnEq();
  var tools=w.ts.map(function(k){return WN_TL[k].e+' '+WN_TL[k].n+' ×'+(w.tl[k]||0);}).join(', ')||'none carried';
  return h+act('wnarm','','🗡️ Weapons & tools',(e?esc(e.n)+' · '+WN_G[e.g].n+' · +'+e.atk+'% attack':'No weapon in hand')+' · Tools: '+esc(tools)+' · '+w.own.length+'/'+WN_MAX+' weapons');};
var _wnBind=famBind;famBind=function(a,g){if(a==='wnarm')return wnModal();return _wnBind.apply(this,arguments);};
function wnModal(){var w=wnS(),e=wnEq();
  var h='<div class="card"><b>In hand</b><div>'+(e?esc(wnLabel(e))+'<div class="muted">'+esc(wnInfo(e))+(e.from?' · from '+esc(e.from):'')+'</div>':'<span class="muted">Nothing. Equip a weapon below.</span>')+'</div></div>';
  h+='<div class="card"><b>Arsenal</b> ('+w.own.length+'/'+WN_MAX+')'+w.own.map(function(it){return '<div style="margin:4px 0">'+esc(wnLabel(it))+(it.id===w.eq?' <b style="color:var(--good)">(in hand)</b>':'')+'<div class="muted">'+esc(wnInfo(it))+'</div></div>';}).join('')+'</div>';
  h+='<div class="card"><b>Tool pouch</b> (carry 2)'+Object.keys(WN_TL).map(function(k){var T=WN_TL[k];return '<div style="margin:4px 0">'+T.e+' '+T.n+' ×'+(w.tl[k]||0)+(w.ts.indexOf(k)>=0?' <b style="color:var(--good)">(carried)</b>':'')+'<div class="muted">'+esc(T.d)+'</div></div>';}).join('')+'</div>';
  var ch=[];w.own.forEach(function(it){if(it.id!==w.eq)ch.push({text:'Equip '+it.n,fn:function(){w.eq=it.id;wnSync();wnRe();}});});
  if(e)ch.push({text:'Put away '+e.n,fn:function(){w.eq=null;wnSync();wnRe();}});
  Object.keys(WN_TL).forEach(function(k){var on=w.ts.indexOf(k)>=0;if(on)ch.push({text:'Stop carrying '+WN_TL[k].n,fn:function(){w.ts.splice(w.ts.indexOf(k),1);wnRe();}});else if((w.tl[k]||0)>0)ch.push({text:'Carry '+WN_TL[k].n+(w.ts.length>=2?' (replaces '+WN_TL[w.ts[0]].n+')':''),fn:function(){if(w.ts.length>=2)w.ts.shift();w.ts.push(k);wnRe();}});});
  w.own.forEach(function(it){var v=wnSellVal(it);if(it.id!==w.eq&&v>0&&it.g<3)ch.push({text:'Sell '+it.n+' (+'+fmt(v)+' ryō)',fn:function(){w.own.splice(w.own.indexOf(it),1);S.ryo+=v;log('💰 Sold '+it.n+' for '+fmt(v)+' ryō.');wnRe();}});});
  ch.push({text:'Close'});
  queueModal({title:'🗡️ Weapons & tools',html:h,text:'Your weapon adds attack, a perk and its own move in fights. Tools give a move while you have some left in your pouch. Mythical weapons can never be bought or sold.',choices:ch});}
function wnRe(){save();if(!HEADLESS&&!window.SL_AUTO)wnModal();}
var _wnAge=ageUp;ageUp=function(){var r=_wnAge.apply(this,arguments);try{if(S&&S.alive)wnS();}catch(e){if(window.SL_DEBUG)throw e;}return r;};
var WNAPI={ensure:wnS,eq:wnEq,make:wnMake,gain:wnGain,sync:wnSync,G:WN_G,T:WN_T,TL:WN_TL,tid:wnTid,tlTid:wnTlTid,sell:wnSellVal,modal:wnModal,drop:wnRandDrop,
  _t:{pf:function(){return playerFighter();},legal:function(c,f){return legal(c,f);},act:function(c,f,o,a){return doAction(c,f,o,a);},pool:function(r){return techPool(r);},enemy:function(r){return enemyFighter(genEnemy(r));}}};
window.WN=WNAPI;
