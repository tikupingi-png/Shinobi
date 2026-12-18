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
 shuriken:{n:'Shuriken',e:'✴️',v:15,mv:{n:'Shuriken Volley',r:'C',g:'off',c:4,cd:0,e:[{k:'d',p:220,s:'taijutsu'}]},d:'Throwing stars. 220 power.'},
 bomb:{n:'Paper bombs',e:'💥',v:120,mv:{n:'Paper Bomb',r:'B',g:'off',c:5,cd:1,e:[{k:'d',p:600,s:'ninjutsu'},{k:'t',s:'burning',c:0.5,t:2}]},d:'Explosive tags. 600 power, may burn.'},
 smoke:{n:'Smoke bombs',e:'💨',v:40,mv:{n:'Smoke Bomb',r:'C',g:'buf',c:0,cd:2,e:[{k:'b',st:'speed',v:45,t:3}]},d:'A cloud of smoke: much better dodging for 3 turns.'},
 wire:{n:'Ninja wire',e:'🧵',v:50,mv:{n:'Wire Trap',r:'C',g:'deb',c:5,cd:2,e:[{k:'t',s:'bound',c:0.6,t:1}]},d:'Steel wire that can tie the enemy up.'},
 caltrops:{n:'Caltrops',e:'📍',v:25,mv:{n:'Caltrop Scatter',r:'C',g:'deb',c:0,cd:2,e:[{k:'d',p:90,s:'taijutsu'},{k:'t',s:'slowed',c:0.7,t:2}]},d:'Spikes on the ground that slow the enemy.'}};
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

/* ---- Part 2 (v0.5.55): ⚒️ the village smith. Stock by village and rank, new stock every year, haggling, custom orders, selling ----
   S.wn.shop={y,v,it:[weapons],hg:haggle result this year (-0.2 .. +0.1),lk:locked by haggle},S.wn.smb=bond with the smith,S.wn.ord=[{t,g,y,n}] */
var WN_SMITH={
 village_konoha:{n:'Konoha Armoury',s:'old smith Tetsuo',b:['kunai','tanto','katana','senbon','chakra'],pf:1},
 village_suna:{n:'Sand Arms',s:'old Sabaku the armourer',b:['fan','scythe','kusa','senbon'],pf:1.05},
 village_kiri:{n:'Mist Blade Forge',s:'sword-maker Kaijin',b:['katana','nodachi','tanto','scythe'],pf:1},
 village_iwa:{n:'Stone Hall Smithy',s:'stone-smith Ganseki',b:['nodachi','gaunt','staff','scythe'],pf:0.95},
 village_kumo:{n:'Cloud Forge',s:'lightning-smith Raito',b:['chakra','katana','gaunt','tanto'],pf:1.05},
 village_ame:{n:'Rain Market Forge',s:'the masked smith',b:['senbon','kusa','tanto','kunai'],pf:1.1},
 village_oto:{n:'Sound Workshop',s:'the hidden smith',b:['senbon','kusa','scythe','chakra'],pf:1.1},
 village_taki:{n:'Waterfall Smithy',s:'smith Mizuo',b:['staff','katana','kunai'],pf:1},
 village_kusa:{n:'Grass Village Smith',s:'smith Kusabi',b:['kusa','scythe','staff','kunai'],pf:0.95},
 village_yuki_country:{n:'Snow Country Forge',s:'smith Hyōga',b:['nodachi','gaunt','katana'],pf:1.1},
 village_uzushio:{n:'Whirlpool Seal-Smith',s:'seal-smith Uzuki',b:['katana','tanto','chakra','staff'],pf:1},
 village_none:{n:'Wandering smith',s:'a travelling blade-seller',b:WN_TK,pf:1.25}};
function wnSmith(){return WN_SMITH[S.village]||WN_SMITH.village_none;}
function wnMaxG(){var r=RANK_IDX[S.rank]||0;return r>=4?2:r>=3?1:r>=2?0:-1;} // Masterwork is the best a shop will sell; Legendary and Mythical never
function wnPrice(it){var sm=wnSmith(),w=S.wn,hg=(w.shop&&w.shop.hg)||0,bd=Math.min(0.15,(w.smb||0)/400),rp=Math.min(0.1,(S.rep||0)/1000);
  return Math.max(10,Math.round(WN_G[it.g].val*WN_T[it.t].m*sm.pf*(1+hg-bd-rp)/10)*10);}
function wnTlPrice(k){var w=S.wn,hg=(w.shop&&w.shop.hg)||0;return Math.round(WN_TL[k].v*5*wnSmith().pf*(1+hg-Math.min(0.15,(w.smb||0)/400)));} // a bundle of 5
function wnShop(){var w=wnS(),y=curYear();if(w.shop&&w.shop.y===y&&w.shop.v===S.village)return w.shop;var sm=wnSmith(),mg=wnMaxG(),it=[];
  if(mg>=0)for(var i=0;i<6;i++){var t=R()<0.65?pickA(sm.b):pickA(WN_TK),g=Math.max(0,mg-(R()<0.5?1:0));if(mg===0&&R()<0.15)g=1;var x=wnMake(t,Math.min(2,g),{from:sm.n});w.nx--;x.id=-1-i;it.push(x);}
  w.shop={y:y,v:S.village,it:it,hg:0,lk:0};return w.shop;}
function wnBuy(i){var w=wnS(),sh=wnShop(),x=sh.it[i];if(!x)return false;var p=wnPrice(x);if(S.ryo<p){toast('Not enough ryō');return false;}if(w.own.length>=WN_MAX){toast('Your arsenal is full: sell a weapon first');return false;}
  S.ryo-=p;sh.it.splice(i,1);var it=wnMake(x.t,x.g,{n:x.n,from:'bought at '+wnSmith().n});w.smb=Math.min(100,(w.smb||0)+3);log('⚒️ Bought '+it.n+' for '+fmt(p)+' ryō.');wnGain(it,true);return true;}
function wnBuyTl(k){var w=wnS(),p=wnTlPrice(k);if(S.ryo<p){toast('Not enough ryō');return false;}S.ryo-=p;w.tl[k]=(w.tl[k]||0)+5;if(w.ts.length<2&&w.ts.indexOf(k)<0)w.ts.push(k);w.smb=Math.min(100,(w.smb||0)+1);return true;}
function wnHaggle(){var w=wnS(),sh=wnShop();if(sh.lk)return 'You already haggled this year.';sh.lk=1;var ch=0.35+(w.smb||0)/250+Math.min(0.2,(S.rep||0)/500)+((S.stats&&S.stats.intelligence)||40)/400;
  if(R()<ch){sh.hg=-(0.1+R()*0.1);w.smb=Math.min(100,(w.smb||0)+2);return 'The smith laughs and gives in: '+Math.round(-sh.hg*100)+'% off everything this year.';}
  sh.hg=0.1;w.smb=Math.max(0,(w.smb||0)-5);return 'The smith is offended. Prices are 10% higher for you this year.';}
function wnOrder(t,g){var w=wnS(),p=Math.round(WN_G[g].val*WN_T[t].m*wnSmith().pf*1.5/10)*10;if(S.ryo<p){toast('Not enough ryō');return false;}if((w.ord||[]).length>=2){toast('The smith already has two orders from you');return false;}
  S.ryo-=p;(w.ord=w.ord||[]).push({t:t,g:g,y:curYear()+1,v:S.village});w.smb=Math.min(100,(w.smb||0)+4);log('⚒️ Ordered a made-to-measure '+WN_G[g].n+' '+WN_T[t].n.toLowerCase()+' for '+fmt(p)+' ryō. Ready next year.');return true;}
function wnOrdYear(){var w=S.wn;if(!w||!w.ord||!w.ord.length)return;var y=curYear(),left=[];w.ord.forEach(function(o){if(o.y>y){left.push(o);return;}
  var it=wnMake(o.t,o.g,{n:(S.name||'Your')+'’s '+WN_T[o.t].n.toLowerCase(),from:'made to order by '+(WN_SMITH[o.v]||WN_SMITH.village_none).s});it.atk=Math.round(it.atk*1.1*10)/10;
  if(w.own.length>=WN_MAX){S.ryo+=Math.round(WN_G[o.g].val*0.4);log('⚒️ Your ordered weapon is ready, but your arsenal is full: the smith buys it back.');return;}wnGain(it,true);log('⚒️ Your made-to-order '+it.n+' is ready (+'+it.atk+'% attack, 10% better than shop stock).','good');});w.ord=left;}
function wnShopModal(){var w=wnS(),sm=wnSmith(),sh=wnShop(),mg=wnMaxG();
  var h='<div class="card"><b>'+esc(sm.n)+'</b><div class="muted">Run by '+esc(sm.s)+'. Bond '+(w.smb||0)+'/100 (better bond, cheaper prices) · '+(sh.hg<0?'haggled: '+Math.round(-sh.hg*100)+'% off this year':sh.hg>0?'prices +10% for you this year':'normal prices')+' · you have '+fmt(S.ryo)+' ryō</div></div>';
  if(mg<0)h+='<div class="card muted">Only Academy graduates may buy weapons. You can still buy tools.</div>';
  else h+='<div class="card"><b>Weapons this year</b> (new stock every year'+(mg<2?'; rank up to see better grades':'')+')'+(sh.it.length?sh.it.map(function(x){return '<div style="margin:4px 0">'+esc(wnLabel(x))+' · <b>'+fmt(wnPrice(x))+' ryō</b><div class="muted">'+esc(wnInfo(x))+'</div></div>';}).join(''):'<div class="muted">Sold out until next year.</div>')+'</div>';
  h+='<div class="card"><b>Tools</b> (bundle of 5)'+Object.keys(WN_TL).map(function(k){return '<div>'+WN_TL[k].e+' '+WN_TL[k].n+' · '+fmt(wnTlPrice(k))+' ryō · you have '+(w.tl[k]||0)+'</div>';}).join('')+'</div>';
  if((w.ord||[]).length)h+='<div class="card"><b>Orders</b>'+w.ord.map(function(o){return '<div>'+WN_G[o.g].n+' '+WN_T[o.t].n+' · ready in '+o.y+'</div>';}).join('')+'</div>';
  var ch=[];sh.it.forEach(function(x,i){ch.push({text:'Buy '+x.n+' ('+fmt(wnPrice(x))+' ryō)',fn:function(){wnBuy(i);wnShopRe();}});});
  Object.keys(WN_TL).forEach(function(k){ch.push({text:'Buy 5 '+WN_TL[k].n+' ('+fmt(wnTlPrice(k))+' ryō)',fn:function(){wnBuyTl(k);wnShopRe();}});});
  if(!sh.lk&&mg>=0)ch.push({text:'💬 Haggle',fn:function(){var t=wnHaggle();toast(t);log('⚒️ '+t);wnShopRe();}});
  if(mg>=0)ch.push({text:'📝 Order a custom weapon (ready next year)',fn:function(){wnOrderModal();}});
  w.own.forEach(function(it){var v=wnSellVal(it);if(it.id!==w.eq&&v>0&&it.g<3)ch.push({text:'Sell '+it.n+' (+'+fmt(v)+' ryō)',fn:function(){w.own.splice(w.own.indexOf(it),1);S.ryo+=v;w.smb=Math.min(100,(w.smb||0)+1);wnShopRe();}});});
  ch.push({text:'Leave'});queueModal({title:'⚒️ '+sm.n,html:h,choices:ch});}
function wnOrderModal(){var mg=wnMaxG(),ch=[];WN_TK.forEach(function(t){for(var g=Math.max(0,mg-1);g<=mg;g++){(function(t,g){var p=Math.round(WN_G[g].val*WN_T[t].m*wnSmith().pf*1.5/10)*10;ch.push({text:WN_T[t].e+' '+WN_G[g].n+' '+WN_T[t].n+' · '+fmt(p)+' ryō',fn:function(){wnOrder(t,g);wnShopRe();}});})(t,g);}});
  ch.push({text:'Back',fn:function(){wnShopRe();}});queueModal({title:'📝 Custom order',text:'Choose the exact weapon you want. It costs 50% more than shop stock, is made to your hand (+10% attack), carries your name and is ready next year.',choices:ch});}
function wnShopRe(){save();if(!HEADLESS&&!window.SL_AUTO)wnShopModal();}
var _wnSat2=satchelHTML;satchelHTML=function(){var h=_wnSat2.apply(this,arguments);if(!S||!S.alive||(RANK_IDX[S.rank]||0)<1)return h;var sm=wnSmith();return h+act('wnshop','','⚒️ '+esc(sm.n),'Buy and sell weapons and tools, haggle, order a custom weapon');};
var _wnBind2=famBind;famBind=function(a,g){if(a==='wnshop')return wnShopModal();return _wnBind2.apply(this,arguments);};
var _wnAge2=ageUp;ageUp=function(){var r=_wnAge2.apply(this,arguments);try{if(S&&S.alive)wnOrdYear();}catch(e){if(window.SL_DEBUG)throw e;}return r;};
WNAPI.shop=wnShop;WNAPI.buy=wnBuy;WNAPI.buyTl=wnBuyTl;WNAPI.haggle=wnHaggle;WNAPI.order=wnOrder;WNAPI.price=wnPrice;WNAPI.shopModal=wnShopModal;WNAPI.maxG=wnMaxG;

/* ---- Part 3 (v0.5.57): weapon mastery per type (lvl 1-5, new techniques at 3 and 5) and durability (wear, repair, broken, snapping) ----
   S.wn.ms={type:xp}; items get .dur 0-100 (Mythical never wears). */
var WN_MS_XP=[0,25,70,150,280]; // xp needed for level 1..5
var WN_ART={tanto:['Shadow Cut Flurry','Silent Heart Pierce'],katana:['Crescent Moon Slash','Thousand Cuts Iaidō'],nodachi:['Mountain Splitter','Heaven and Earth Cleave'],kunai:['Kunai Rain','Hundred Kunai Storm'],
 chakra:['Chakra Edge Extension','Flowing Chakra Severance'],staff:['Whirlwind Staff','Pillar-Breaking Strike'],scythe:['Harvest Moon','Reaper’s Waltz'],kusa:['Serpent Chain','Chain Prison Sickle'],
 fan:['Cutting Gale','Great Typhoon Fan'],gaunt:['Iron Hammer Combo','Earthshaker Fist'],senbon:['Needle Rain','Thousand Needle Death']};
function wnArtTid(t,a,g){return 'tq_wn_'+t+'_a'+a+'_'+g;}
(function(){WN_TK.forEach(function(t){var T=WN_T[t];WN_G.forEach(function(G,g){[0,1].forEach(function(a){var p=Math.round(G.p*(T.pm||1)*(a?2.1:1.45)),e=[{k:'d',p:p,s:T.s||'taijutsu'}].concat((T.fx||[]).map(function(x){var y={};for(var k in x)y[k]=x[k];if(y.c)y.c=Math.min(0.9,y.c+(a?0.25:0.1));return y;}));
  D.techs[wnArtTid(t,a,g)]={n:WN_ART[t][a],r:a?(g>=2?'S':'A'):(g>=3?'S':g>=2?'A':'B'),t:'taijutsu',na:null,c:Math.round(G.cost*(T.cm||1)*(a?2.2:1.5)),cd:G.cd+(a?3:1),e:e,p:p,g:'off',cl:'canon',o:1,x:1,wn:t,
   d:T.n+' mastery '+(a?5:3)+' technique ('+G.n+'): '+p+' power.'};});});});})();
function wnMsLv(t){var x=((S.wn&&S.wn.ms)||{})[t]||0,l=1;for(var i=1;i<WN_MS_XP.length;i++)if(x>=WN_MS_XP[i])l=i+1;return l;}
function wnMsAdd(t,v){var w=wnS();w.ms=w.ms||{};var l0=wnMsLv(t);w.ms[t]=(w.ms[t]||0)+v;var l1=wnMsLv(t);
  if(l1>l0){var msg='🗡️ '+WN_T[t].n+' mastery level '+l1+'!'+(l1===3?' New technique: '+WN_ART[t][0]+'.':l1===5?' Secret technique: '+WN_ART[t][1]+'.':' Your '+WN_T[t].n.toLowerCase()+' moves hit 5% harder.');log(msg,'good');toast(msg);}}
function wnDur(it){return it.g>=4?100:(it.dur==null?100:it.dur);}
var _wnSync3=wnSync;wnSync=function(){_wnSync3();var e=wnEq(),iv=inv();if(e&&wnDur(e)<=0&&iv.gear.weapon)iv.gear.weapon.v=0;};
var _wnPF3=playerFighter;playerFighter=function(){var f=_wnPF3.apply(this,arguments),e=S&&S.wn&&wnEq();if(!e)return f;f.wnId=e.id;f.wnT=e.t;
  if(wnDur(e)<=0){f.moves=f.moves.filter(function(m){return !(m.tid&&m.tid.indexOf('tq_wn_'+e.t+'_')===0);});var pk=WN_T[e.t].pk||{};if(pk.dodge)f.dodge-=pk.dodge;if(pk.crit)f.crit-=pk.crit;f.wnTai=0;f.wnNin=0;f.wnBroken=1;return f;}
  var l=wnMsLv(e.t),bonus=(l-1)*0.05;f.moves.forEach(function(m){if(m.tid&&m.tid.indexOf('tq_wn_'+e.t+'_')===0&&bonus)m.fx=m.fx.map(function(x){if(x.k!=='d')return x;var y={};for(var k in x)y[k]=x[k];y.p=Math.round(x.p*(1+bonus));return y;});});
  [[3,0],[5,1]].forEach(function(q){if(l>=q[0]){var mv=mkMove(wnArtTid(e.t,q[1],e.g));if(mv){mv.name=WN_T[e.t].e+' '+mv.name;f.moves.push(mv);}}});
  return f;};
var _wnDo3=doAction;doAction=function(c,f,o,act){if(f&&f.isP&&act&&act.indexOf('t:tq_wn_')===0&&f.wnT&&act.indexOf('t:tq_wn_'+f.wnT+'_')===0)c.wnUse=(c.wnUse||0)+1;return _wnDo3.apply(this,arguments);};
var _wnFin=finish;finish=function(c,res){var was=c&&c.over,r=_wnFin.apply(this,arguments);try{if(!was&&S&&S.wn&&c.p&&c.p.wnId!=null){var e=wnEq();if(e&&e.id===c.p.wnId){
    if(!c.spar||c.wnUse)wnMsAdd(e.t,Math.min(10,(c.wnUse||0)*2)+(res==='win'?2:1));
    if(e.g<4&&!c.p.wnBroken){var loss=ri(1,3)+(c.wnUse>3?1:0);if(e.g===3)loss=Math.ceil(loss/2);e.dur=Math.max(0,wnDur(e)-loss);if(e.dur<=0){log('💔 Your '+e.n+' is broken. Repair it at the smith.','bad');wnSync();}}}}}catch(x){if(window.SL_DEBUG)throw x;}return r;};
try{combatAPI.finish=finish;combatAPI.legal=legal;combatAPI.playerFighter=playerFighter;}catch(e){}
/* big battles wear weapons hard; worn Common/Fine weapons may snap */
if(typeof aoAfter==='function'){var _wnAo3=aoAfter;aoAfter=function(){var e=S&&S.wn&&wnEq();var r=_wnAo3.apply(this,arguments);try{if(e&&S&&S.alive&&e.g<4){var d0=wnDur(e);e.dur=Math.max(0,d0-(e.g===3?5:10));
  if(e.g<=1&&d0<30&&R()<0.3){S.wn.own.splice(S.wn.own.indexOf(e),1);S.wn.eq=null;wnSync();log('💥 Your '+e.n+' snapped in the all-out battle.','bad');}else if(e.dur<=0){log('💔 Your '+e.n+' broke in the all-out battle.','bad');wnSync();}
  if(S.wn.ms)wnMsAdd(e.t,6);}}catch(x){if(window.SL_DEBUG)throw x;}return r;};}
function wnRepCost(it){return it.g>=4?0:Math.max(20,Math.round((100-wnDur(it))/100*WN_G[it.g].val*WN_T[it.t].m*0.15*wnSmith().pf/10)*10);}
function wnRepair(it){var c=wnRepCost(it);if(wnDur(it)>=100)return false;if(S.ryo<c){toast('Not enough ryō');return false;}S.ryo-=c;it.dur=100;S.wn.smb=Math.min(100,(S.wn.smb||0)+1);wnSync();log('⚒️ Repaired '+it.n+' for '+fmt(c)+' ryō.');return true;}
var _wnInfo3=wnInfo;wnInfo=function(it){var d=wnDur(it);return _wnInfo3(it)+' · '+(it.g>=4?'never wears':d<=0?'BROKEN':'condition '+d+'%')+' · '+WN_T[it.t].n+' mastery '+wnMsLv(it.t)+'/5';};
var _wnShopM3=wnShopModal;wnShopModal=function(){var _q=queueModal;try{queueModal=function(m){var w=S.wn;w.own.forEach(function(it){if(it.g<4&&wnDur(it)<100)m.choices.splice(m.choices.length-1,0,{text:'🔧 Repair '+it.n+' ('+wnDur(it)+'% → 100%, '+fmt(wnRepCost(it))+' ryō)',fn:function(){wnRepair(it);wnShopRe();}});});return _q.apply(this,arguments);};return _wnShopM3.apply(this,arguments);}finally{queueModal=_q;}};
var _wnMod3=wnModal;wnModal=function(){var _q=queueModal;try{queueModal=function(m){var w=S.wn,ms=w.ms||{},ks=Object.keys(ms).filter(function(t){return ms[t]>0;});
  if(ks.length)m.html+='<div class="card"><b>Weapon mastery</b>'+ks.map(function(t){var l=wnMsLv(t);return '<div>'+WN_T[t].e+' '+WN_T[t].n+': level '+l+'/5'+(l<5?' ('+ms[t]+'/'+WN_MS_XP[l]+' xp)':'')+(l>=3?' · '+WN_ART[t][0]:'')+(l>=5?', '+WN_ART[t][1]:'')+'</div>';}).join('')+'<div class="muted">Use a weapon’s move in fights to raise its mastery. Level 3 and 5 unlock new techniques; each level adds 5% damage.</div></div>';
  return _q.apply(this,arguments);};return _wnMod3.apply(this,arguments);}finally{queueModal=_q;}};
WNAPI.msLv=wnMsLv;WNAPI.msAdd=wnMsAdd;WNAPI.dur=wnDur;WNAPI.repair=wnRepair;WNAPI.repCost=wnRepCost;WNAPI.artTid=wnArtTid;
