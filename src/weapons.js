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
function wnIsWT(id){return /^tq_wn(tl|u)?_/.test(id||'');}
var _wnTP=techPool;techPool=function(){return _wnTP.apply(this,arguments).filter(function(id){return !wnIsWT(id);});};
var _wnSP=supPool;supPool=function(){return _wnSP.apply(this,arguments).filter(function(id){return !wnIsWT(id);});};

function wnGuess(n){n=String(n||'').toLowerCase();if(/kunai/.test(n))return 'kunai';if(/shuriken|wire/.test(n))return 'kunai';if(/tant/.test(n))return 'tanto';if(/fan/.test(n))return 'fan';if(/staff/.test(n))return 'staff';if(/needle|senbon/.test(n))return 'senbon';if(/chakra/.test(n))return 'chakra';if(/scythe/.test(n))return 'scythe';if(/axe|great|war blade/.test(n))return 'nodachi';return 'katana';}
function wnGradeOfRank(r){return {D:0,C:0,B:1,A:2,S:2}[r]||0;}
function wnAtk(t,g){return Math.round(WN_G[g].atk*WN_T[t].m*10)/10;}
function wnMake(t,g,o){o=o||{};var w=S.wn,it={id:w.nx++,t:t,g:g,n:o.n||(pickA(WN_NM[g])+' '+WN_T[t].n.toLowerCase()),atk:o.atk!=null?o.atk:wnAtk(t,g),from:o.from||'',y:curYear()};
  if(/^[a-z]/.test(it.n))it.n=it.n.charAt(0).toUpperCase()+it.n.slice(1);return it;}
function wnS(){if(!S)return null;var fresh=!S.wn;if(fresh)S.wn={own:[],eq:null,tl:{},ts:[],st:0,nx:1};var w=S.wn;if(!w.own)w.own=[];if(!w.tl)w.tl={};if(!w.ts)w.ts=[];
  if(fresh){var iv=inv(),gw=iv.gear&&iv.gear.weapon;if(gw&&!gw.wn){var it=wnMake(wnGuess(gw.n),wnGradeOfRank(gw.r),{n:gw.n,atk:gw.v,from:'your old gear'});w.own.push(it);w.eq=it.id;w.st=1;}}
  if(!w.st&&RANK_IDX[S.rank]>=2){w.st=1;var _wsk=!!(window.WS&&WS.active());var k=wnMake('kunai',0,{n:_wsk?'Clan kunai set':'Academy kunai set',from:_wsk?'first battle gift':'graduation gift'});w.own.push(k);if(w.eq==null)w.eq=k.id;w.tl.shuriken=(w.tl.shuriken||0)+10;w.tl.smoke=(w.tl.smoke||0)+2;if(!w.ts.length)w.ts=['shuriken','smoke'];}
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
var _wnAge=ageUp;ageUp=function(){var r=_wnAge.apply(this,arguments);try{if(S&&S.alive)wnS();}catch(e){if(window.SL_DEBUG)throw e;}return r;};
var WNAPI={ensure:wnS,eq:wnEq,make:wnMake,gain:wnGain,sync:wnSync,G:WN_G,T:WN_T,TL:WN_TL,tid:wnTid,tlTid:wnTlTid,sell:wnSellVal,modal:wnModal,drop:wnRandDrop,
  _t:{pf:function(){return playerFighter();},legal:function(c,f){return legal(c,f);},act:function(c,f,o,a){return doAction(c,f,o,a);},pool:function(r){return techPool(r);},enemy:function(r){return enemyFighter(genEnemy(r));},dd:function(c,a,d,p,sc){return dealDamage(c,a,d,p,sc);}}};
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
WNAPI.msLv=wnMsLv;WNAPI.msAdd=wnMsAdd;WNAPI.dur=wnDur;WNAPI.repair=wnRepair;WNAPI.repCost=wnRepCost;WNAPI.artTid=wnArtTid;

/* ---- Part 4 (v0.5.62): Legendary clan weapons, Mythical weapons, named weapons and clan smiths ----
   Tiku: Mythical weapons can't be bought (Seven Swords of the Mist, the Kusanagi swords, Madara's gunbai...). Every clan has a weapon, most Legendary;
   only one clan per region holds a Mythical one. Choices made here: Fire = Uchiha (gunbai), Water = the Seven Swords (swords.js), Lightning = Yotsuki
   (Seven-Star Sword), Wind = Sabaku (Bashōsen), Earth = Kamizuru (Stone God Hammer), Whirlpool = Uzumaki (Seal-Blade). The Kusanagi swords belong to no clan.
   S.wn.tr={key:1} treasures you got; S.wn.my={key:1} Mythical weapons that have come to you (each exists once). */
var WN_U={ // unique weapons: g 3 Legendary / 4 Mythical; cl = clan treasure; h = canon holder you can take it from; mv = its own move
 gunbai:{n:'Madara’s Gunbai',t:'fan',g:4,cl:'clan_uchiha',h:['char_madara_uchiha'],mv:['Uchiwa Reflection',[{k:'s',v:1800,t:2},{k:'d',p:1200,s:'ninjutsu'}]],d:'The war fan of Madara Uchiha. It catches jutsu and throws them back.'},
 kusanagi:{n:'Kusanagi Sword of Orochimaru',t:'katana',g:4,h:['char_orochimaru'],mv:['Kusanagi Extension Thrust',[{k:'d',p:1600,s:'taijutsu'},{k:'t',s:'poisoned',c:0.5,t:3}]],d:'The Sword of Kusanagi that Orochimaru keeps in his throat. It stretches and cuts almost anything.'},
 chokuto:{n:'Chokutō Kusanagi',t:'katana',g:4,h:['char_sasuke_uchiha'],from:75,mv:['Chidori Blade Current',[{k:'d',p:1500,s:'taijutsu'},{k:'t',s:'paralysed',c:0.45,t:1}]],d:'A straight Kusanagi blade that carries lightning chakra.'},
 shichi:{n:'Shichiseiken, the Seven-Star Sword',t:'katana',g:4,cl:'clan_yotsuki',mv:['Kotodama Severance',[{k:'d',p:1800,s:'taijutsu'},{k:'t',s:'sealed',c:0.4,t:2}]],d:'One of the Sage of Six Paths’ treasured tools. Its blade is made of the wielder’s chakra and seals words and will.'},
 basho:{n:'Bashōsen, the Banana Fan',t:'fan',g:4,cl:'clan_sabaku',mv:['Five-Nature Gale',[{k:'d',p:1700,s:'ninjutsu'},{k:'t',s:'burning',c:0.5,t:3}]],d:'The Sage’s fan. One swing makes fire, wind, water, earth or lightning.'},
 ishigami:{n:'Ishigami, the Stone God Hammer',t:'nodachi',g:4,cl:'clan_kamizuru',mv:['Mountain God’s Fall',[{k:'d',p:2000,s:'taijutsu'},{k:'t',s:'stunned',c:0.4,t:1}]],d:'An ancient Iwa war hammer said to have split the first mountain pass. (Original to Shindai.)'},
 fujin:{n:'Fūjin-tō, the Whirlpool Seal-Blade',t:'katana',g:4,cl:'clan_uzumaki',mv:['Sealing Cut',[{k:'d',p:1400,s:'taijutsu'},{k:'t',s:'sealed',c:0.6,t:2}]],d:'An Uzumaki blade covered in sealing script. It cuts the chakra as well as the body. (Original to Shindai.)'},
 raijin:{n:'Sword of the Thunder God',t:'katana',g:3,cl:'clan_senju',h:['char_tobirama_senju'],mv:['Thunder God Slash',[{k:'d',p:1100,s:'taijutsu'},{k:'t',s:'shocked',c:0.5,t:1}]],d:'Tobirama Senju’s lightning sword.'},
 hakko:{n:'White Light Chakra Sabre',t:'tanto',g:3,cl:'clan_hatake',h:['char_sakumo_hatake'],mv:['White Fang Flash',[{k:'d',p:1100,s:'taijutsu'},{k:'t',s:'bleeding',c:0.4,t:2}]],d:'The White Fang’s short sword, glowing with white chakra.'},
 asuma:{n:'Sarutobi Flying Swallow Knives',t:'chakra',g:3,cl:'clan_sarutobi',h:['char_asuma_sarutobi'],mv:['Flying Swallow',[{k:'d',p:1050,s:'ninjutsu'}]],d:'Trench knives that lengthen with wind chakra.'},
 minato:{n:'Flying Thunder God Kunai',t:'kunai',g:3,cl:'clan_namikaze',h:['char_minato_namikaze'],mv:['Flash Kunai Strike',[{k:'d',p:950,s:'taijutsu'},{k:'b',st:'speed',v:40,t:2}]],d:'The three-pronged kunai of the Yellow Flash.'},
 hyuga:{n:'Hyūga Palm Guards',t:'gaunt',g:3,cl:'clan_hyuga',mv:['Sixty-Four Palm Guard Strike',[{k:'d',p:1000,s:'taijutsu'},{k:'t',s:'chakra_blocked',c:0.4,t:2}]],d:'Light guards worn by Hyūga elders.'},
 nara:{n:'Shadow-Bound Kunai',t:'kunai',g:3,cl:'clan_nara',mv:['Shadow Pin',[{k:'d',p:900,s:'taijutsu'},{k:'t',s:'bound',c:0.5,t:1}]],d:'Kunai that carry the Nara shadow along their blade.'},
 akimichi:{n:'Akimichi Iron Fists',t:'gaunt',g:3,cl:'clan_akimichi',mv:['Iron Boulder Punch',[{k:'d',p:1150,s:'taijutsu'}]],d:'Huge iron fists for the Expansion Technique.'},
 yamanaka:{n:'Yamanaka Flower Senbon',t:'senbon',g:3,cl:'clan_yamanaka',mv:['Petal Needle Rain',[{k:'d',p:850,s:'taijutsu'},{k:'t',s:'confused',c:0.4,t:2}]],d:'Needles soaked in the scent of the clan flowers.'},
 aburame:{n:'Hive Needle Case',t:'senbon',g:3,cl:'clan_aburame',mv:['Insect Needle Swarm',[{k:'d',p:850,s:'taijutsu'},{k:'t',s:'poisoned',c:0.55,t:3}]],d:'Hollow needles that carry kikaichū.'},
 inuzuka:{n:'Fang-Tooth Claws',t:'gaunt',g:3,cl:'clan_inuzuka',mv:['Twin Fang Claw',[{k:'d',p:1050,s:'taijutsu'},{k:'t',s:'bleeding',c:0.4,t:2}]],d:'Steel claws made from the fangs of the clan’s first ninken.'},
 shimura:{n:'Root Blade',t:'tanto',g:3,cl:'clan_shimura',mv:['Root Silent Kill',[{k:'d',p:1050,s:'taijutsu'},{k:'t',s:'bleeding',c:0.35,t:2}]],d:'A black tantō handed down in the Shimura family.'},
 kurama:{n:'Kurama Dream Staff',t:'staff',g:3,cl:'clan_kurama',mv:['Dreaming Strike',[{k:'d',p:950,s:'genjutsu'},{k:'t',s:'hypnotised',c:0.35,t:1}]],d:'A staff that carries the clan’s genjutsu.'},
 fuma:{n:'Fūma Windmill Shuriken',t:'kunai',g:3,cl:'clan_fuma',mv:['Windmill Shadow Shuriken',[{k:'d',p:1050,s:'taijutsu'}]],d:'The great folding shuriken of the Fūma.'},
 yuhi:{n:'Twilight Tantō',t:'tanto',g:3,cl:'clan_yuhi',mv:['Sunset Illusion Cut',[{k:'d',p:950,s:'genjutsu'},{k:'t',s:'hypnotised',c:0.3,t:1}]],d:'A tantō whose blade looks like evening light.'},
 hoshigaki:{n:'Shark-Tooth Cleaver',t:'nodachi',g:3,cl:'clan_hoshigaki',mv:['Shark Bite Cleave',[{k:'d',p:1150,s:'taijutsu'},{k:'t',s:'bleeding',c:0.4,t:2}]],d:'A jagged heavy blade.'},
 hozuki:{n:'Water-Moon Gauntlet',t:'gaunt',g:3,cl:'clan_hozuki',mv:['Water Gun Burst',[{k:'d',p:1000,s:'ninjutsu'}]],d:'A gauntlet that fires pressurised water.'},
 yuki:{n:'Frost Needle Case',t:'senbon',g:3,cl:'clan_yuki',mv:['Ice Needle Storm',[{k:'d',p:900,s:'taijutsu'},{k:'t',s:'frozen',c:0.3,t:1}]],d:'Ice-cold senbon of the Yuki clan.'},
 terumi:{n:'Coral Mist Fan',t:'fan',g:3,cl:'clan_terumi',mv:['Coral Steam Gust',[{k:'d',p:1000,s:'ninjutsu'},{k:'t',s:'burning',c:0.35,t:2}]],d:'A fan that throws boiling mist.'},
 otsutsuki:{n:'Truth-Seeking Staff',t:'staff',g:3,cl:'clan_otsutsuki',mv:['Seeking Rod',[{k:'d',p:1150,s:'ninjutsu'}]],d:'A staff formed from a Truth-Seeking Orb.'},
 iburi:{n:'Smoke Reaper Scythe',t:'scythe',g:3,cl:'clan_iburi',mv:['Smoke Reaping',[{k:'d',p:1000,s:'taijutsu'},{k:'t',s:'blinded',c:0.35,t:2}]],d:'A scythe that turns to smoke when struck.'},
 kaguya:{n:'Camellia Bone Blade',t:'tanto',g:3,cl:'clan_kaguya',mv:['Dance of the Camellia Strike',[{k:'d',p:1100,s:'taijutsu'},{k:'t',s:'bleeding',c:0.4,t:2}]],d:'A blade grown from the strongest Kaguya bone.'},
 chinoike:{n:'Blood-Iron Sickle',t:'kusa',g:3,cl:'clan_chinoike',mv:['Blood Chain Reap',[{k:'d',p:1000,s:'taijutsu'},{k:'t',s:'bleeding',c:0.5,t:2}]],d:'A chain-sickle forged from iron in the clan’s blood.'},
 funato:{n:'Sky Pirate Scythe',t:'scythe',g:3,cl:'clan_funato',mv:['Sky Harvest',[{k:'d',p:1000,s:'taijutsu'}]],d:'A scythe of the flying Funato.'}};
var WN_UK=Object.keys(WN_U);
(function(){WN_UK.forEach(function(k){var U=WN_U[k];D.techs['tq_wnu_'+k]={n:U.mv[0],r:U.g>=4?'S':'A',t:'taijutsu',na:null,c:U.g>=4?120:70,cd:U.g>=4?4:3,e:U.mv[1],p:(U.mv[1].filter(function(e){return e.k==='d';})[0]||{p:0}).p,g:'off',cl:'canon',o:1,x:1,wnu:k,d:U.n+': '+U.d};});})();
function wnCharName(cid){var c=(D.chars||[]).filter(function(x){return x.id===cid;})[0];return c?c.name:'its holder';}
function wnClanTr(cl){for(var i=0;i<WN_UK.length;i++)if(WN_U[WN_UK[i]].cl===cl)return WN_UK[i];return null;}
function wnHasU(k){return !!(S.wn&&S.wn.own.some(function(x){return x.u===k;}));}
function wnGiveU(k,how,quiet){var w=wnS(),U=WN_U[k];if(wnHasU(k))return null;if(U.g>=4&&w.my&&w.my[k]&&!how.again)return null;
  var it=wnMake(U.t,U.g,{n:U.n,from:how.why||how});it.u=k;(w.tr=w.tr||{})[k]=curYear();if(U.g>=4)(w.my=w.my||{})[k]=1;
  if(w.own.length>=WN_MAX){var c=w.own.filter(function(x){return x.id!==w.eq&&x.g<3;}).sort(function(a,b){return a.atk-b.atk;})[0];if(c){w.own.splice(w.own.indexOf(c),1);S.ryo+=wnSellVal(c);}}
  w.own.push(it);var e=wnEq();if(!e||it.atk>=e.atk)w.eq=it.id;wnSync();
  var t=(U.g>=4?'🟡 Mythical weapon: ':'🟣 Legendary weapon: ')+U.n+' ('+(how.why||how)+')';log(t,'good');
  if(!quiet&&!HEADLESS)queueModal({title:(U.g>=4?'🟡 ':'🟣 ')+U.n,tag:U.g>=4?'Mythical weapon':'Legendary weapon',text:U.d+'\n\n'+(how.why||how)+'.\n\nIn fights: +'+it.atk+'% attack and its own technique, '+U.mv[0]+'. It can never be sold.',choices:[{text:'Take it up'}]});
  return it;}
/* the unique weapon's own move */
var _wnPF4=playerFighter;playerFighter=function(){var f=_wnPF4.apply(this,arguments),e=S&&S.wn&&wnEq();if(e&&e.u&&WN_U[e.u]&&!f.wnBroken){var mv=mkMove('tq_wnu_'+e.u);if(mv){mv.name=(WN_U[e.u].g>=4?'🟡 ':'🟣 ')+mv.name;f.moves.push(mv);}}return f;};
try{combatAPI.playerFighter=playerFighter;}catch(e){}
/* clan treasures: the clan head carries the clan's weapon; the head may entrust it to a proven Jōnin of the clan */
function wnClanYear(){if(!S||!S.alive||!S.clan||S.clan==='clanless')return;var w=wnS(),k=wnClanTr(S.clan);if(!k||wnHasU(k)||(w.tr&&w.tr[k]))return;var U=WN_U[k],head=false;try{head=khIsHead();}catch(e){}
  if(head){wnGiveU(k,{why:'as head of the '+cname(S.clan)+' clan you take up the clan treasure'});return;}
  if((RANK_IDX[S.rank]||0)<5)return;var deeds=(S.titles||[]).length+Math.floor((S.rep||0)/50);var p=(U.g>=4?0.015:0.04)+Math.min(0.06,deeds*0.01);
  if(R()<p){var hc=null;try{hc=khHeadChar();}catch(e){}wnGiveU(k,{why:(hc?hc.name:'The clan head')+' entrusts you with the clan treasure for your deeds'});}}
/* named holders: kill them and the weapon is yours */
if(typeof ksKill==='function'){var _wnKs=ksKill;ksKill=function(c,o){var r=_wnKs.apply(this,arguments);try{var cid=o&&o.cid;if(cid&&S&&S.alive)WN_UK.forEach(function(k){var U=WN_U[k];if((U.h||[]).indexOf(cid)>=0&&(!U.from||curYear()>=U.from))wnGiveU(k,{why:'taken from '+wnCharName(cid)+', whom you killed',again:1});});}catch(x){if(window.SL_DEBUG)throw x;}return r;};}
/* the Seven Swords: your sword from swords.js is a Mythical weapon in your arsenal while you hold it */
function wnSwSync(){if(!S||!S.wn||typeof SW_LIST==='undefined')return;var w=S.wn,have=S.sw&&S.sw.have;
  w.own=w.own.filter(function(x){if(x.sw&&x.sw!==have){if(w.eq===x.id)w.eq=null;return false;}return true;});
  if(have&&SW_LIST[have]&&!w.own.some(function(x){return x.sw===have;})){var it=wnMake(have==='kabu'?'nodachi':have==='nui'?'senbon':'katana',4,{n:SW_LIST[have].n,from:'one of the Seven Swords of the Mist'});it.sw=have;w.own.push(it);w.eq=it.id;(w.my=w.my||{})['sw_'+have]=1;}
  wnSync();}
/* clan smith: your clan's smith always keeps one clan-style weapon; a clan head can build a clan forge (free repairs, better custom orders) */
var _wnShop4=wnShop;wnShop=function(){var w=wnS(),fresh=!(w.shop&&w.shop.y===curYear()&&w.shop.v===S.village);var sh=_wnShop4.apply(this,arguments);
  if(fresh&&wnMaxG()>=0){var k=wnClanTr(S.clan);if(k&&CLAN[S.clan]){var x=wnMake(WN_U[k].t,Math.max(1,wnMaxG()),{n:cname(S.clan)+'-style '+WN_T[WN_U[k].t].n.toLowerCase(),from:'the '+cname(S.clan)+' clan smith'});w.nx--;x.id=-99;x.clan=1;x.atk=Math.round(x.atk*1.1*10)/10;sh.it.push(x);}}return sh;};
var _wnRep4=wnRepCost;wnRepCost=function(it){return S.wn&&S.wn.forge?0:_wnRep4(it);};
var _wnOrd4=wnOrdYear;wnOrdYear=function(){var w=S.wn;if(w&&w.forge&&w.ord)w.ord.forEach(function(o){o.fg=1;});var n0=w&&w.own.length;_wnOrd4();if(w&&w.forge&&w.own.length>n0){var it=w.own[w.own.length-1];if(/made to order/.test(it.from)&&!it.fgb){it.fgb=1;it.atk=Math.round(it.atk/1.1*1.2*10)/10;wnSync();}}};
var _wnInfo4=wnInfo;wnInfo=function(it){var s=_wnInfo4(it);if(it.u&&WN_U[it.u])s+=' · own technique: '+WN_U[it.u].mv[0]+(WN_U[it.u].cl?' · '+cname(WN_U[it.u].cl)+' clan treasure':'');if(it.sw)s+=' · Seven Swords of the Mist';return s;};
var _wnAge4=ageUp;ageUp=function(){var r=_wnAge4.apply(this,arguments);try{if(S&&S.alive){wnSwSync();wnClanYear();}}catch(e){if(window.SL_DEBUG)throw e;}return r;};
var _wnS4=wnS;wnS=function(){var w=_wnS4.apply(this,arguments);if(w&&!w._sws){w._sws=1;try{wnSwSync();}catch(e){}delete w._sws;}return w;};
WNAPI.U=WN_U;WNAPI.giveU=wnGiveU;WNAPI.clanYear=wnClanYear;WNAPI.clanTr=wnClanTr;WNAPI.swSync=wnSwSync;WNAPI.hasU=wnHasU;

/* ---- Part 5: chakra metal, nature-tuned weapons and forging your own ----
   S.wn.cm = chakra metal you own; S.wn.fs = forging skill 0-100. Items: .nat (fire/water/wind/earth/lightning) once tuned with chakra metal. */
var WN_NAT={fire:{fx:{k:'t',s:'burning',c:0.4,t:2},t:'burns'},lightning:{fx:{k:'t',s:'paralysed',c:0.3,t:1},t:'can paralyse'},wind:{pw:1.25,t:'cuts further: +25% power'},
 earth:{fx:{k:'t',s:'staggered',c:0.4,t:1},sh:0.08,t:'can stagger, and you get a small stone guard'},water:{fx:{k:'h',v:6},t:'heals you 6% per hit'}};
function wnNatOK(){var L=[];try{L=playerNat();}catch(e){}return L.length?L:EL_LIST.slice();}
function wnCmAdd(n,why){var w=wnS();w.cm=(w.cm||0)+n;if(why)log('🔷 +'+n+' chakra metal ('+why+'). You have '+w.cm+'.','good');return w.cm;}
function wnTune(it,nat){var w=wnS();if(!it||it.g>=4||it.nat||(w.cm||0)<2||S.ryo<2000)return false;w.cm-=2;S.ryo-=2000;it.nat=nat;it.atk=Math.round(it.atk*1.15*10)/10;wnSync();log('🔷 '+it.n+' is now tuned to '+EL_NAME[nat]+' chakra (+15% attack, its move '+WN_NAT[nat].t+').','good');return true;}
var _wnPF5=playerFighter;playerFighter=function(){var f=_wnPF5.apply(this,arguments),e=S&&S.wn&&wnEq();if(!e||!e.nat||f.wnBroken)return f;var N=WN_NAT[e.nat];f.wnNat=e.nat;
  f.moves.forEach(function(m){if(!(m.tid&&(m.tid.indexOf('tq_wn_'+e.t+'_')===0||m.tid==='tq_wnu_'+e.u)))return;m.el=e.nat;m.name=m.name+' '+EL_ICON[e.nat];
    m.fx=m.fx.map(function(x){if(x.k!=='d'||!N.pw)return x;var y={};for(var k in x)y[k]=x[k];y.p=Math.round(x.p*N.pw);return y;});if(N.fx)m.fx=m.fx.concat([N.fx]);});
  if(N.sh){f.shield+=Math.round(f.maxhp*N.sh);f.shT=Math.max(f.shT||0,3);}return f;};
var _wnDD5=dealDamage;dealDamage=function(c,att,def,power,scale,noDodge){var p=power;if(att&&att.isP&&att.wnNat&&att.curEl===att.wnNat)p*=1.1;return _wnDD5.call(this,c,att,def,p,scale,noDodge);}; // the blade carries your jutsu of its nature: +10%
try{combatAPI.playerFighter=playerFighter;}catch(e){}
/* where chakra metal comes from: B+ missions and fights, all-out battles, the smith (Jōnin and up, 3 a year) */
var _wnDrop5=dropRewards;dropRewards=function(o){var out=_wnDrop5.apply(this,arguments);try{var p={B:0.08,A:0.15,S:0.25}[o&&o.rank]||0;if(o&&o.spar)p=0;if(p&&R()<p){var n=o.rank==='S'?ri(1,2):1;wnCmAdd(n);out.push({i:'🔷',t:'+'+n+' chakra metal (you have '+S.wn.cm+')'});}}catch(x){if(window.SL_DEBUG)throw x;}return out;};
if(typeof aoAfter==='function'){var _wnAo5=aoAfter;aoAfter=function(){var r=_wnAo5.apply(this,arguments);try{if(S&&S.alive)wnCmAdd(ri(2,4),'salvaged from the all-out battle');}catch(x){}return r;};}
function wnCmPrice(){return Math.round(2500*wnSmith().pf/10)*10;}
/* forging: Chūnin and up. Metal used + your forging skill + intelligence decide the grade; the blade is tuned to your nature */
function wnForgeOdds(m){var w=wnS(),fs=w.fs||0,q=(fs+((S.stats&&S.stats.intelligence)||40)/4)/40+m*0.7;
  var g=[Math.max(0,2-q),1.2,m>=2?Math.max(0.05,q*0.35-0.3):0.05,(m>=4&&fs>=60)?(fs-50)/100*0.8:0],t=g[0]+g[1]+g[2]+g[3];return g.map(function(x){return x/t;});}
function wnForge(t,m,nat){var w=wnS();if((RANK_IDX[S.rank]||0)<3)return null;if((w.cm||0)<m||m<1)return null;var fee=w.forge?0:500;if(S.ryo<fee)return null;
  if(w.own.length>=WN_MAX){toast('Your arsenal is full: sell a weapon first');return null;}
  w.cm-=m;S.ryo-=fee;var od=wnForgeOdds(m),r=R(),g=0;for(var i=0;i<4;i++){if(r<od[i]){g=i;break;}r-=od[i];g=i;}
  var it=wnMake(t,g,{n:(S.name||'Your')+'’s forged '+WN_T[t].n.toLowerCase(),from:'forged by your own hand'});it.nat=nat;it.atk=Math.round(it.atk*1.15*10)/10;it.forged=1;
  w.fs=Math.min(100,(w.fs||0)+5+m);log('🔥 You forged a '+WN_G[g].n+' '+WN_T[t].n.toLowerCase()+' tuned to '+EL_NAME[nat]+' chakra. Forging skill '+w.fs+'.','good');wnGain(it,true);return it;}
var _wnInfo5=wnInfo;wnInfo=function(it){var s=_wnInfo5(it);if(it.nat)s+=' · '+EL_ICON[it.nat]+' '+EL_NAME[it.nat]+' chakra metal: '+WN_NAT[it.nat].t+', +10% to your '+EL_NAME[it.nat]+' jutsu';return s;};
WNAPI.cmAdd=wnCmAdd;WNAPI.tune=wnTune;WNAPI.forge=wnForge;WNAPI.forgeOdds=wnForgeOdds;WNAPI.NAT=WN_NAT;

/* ---- Part 6: ⛏️ the Kage's chakra-metal mines and 🛡️ arming the village (war supply) ----
   S.wn.vk={m:mines,cm:village metal,arm:armoury level 0-3,cov:{village:year}} lives with the treasury (S.cv.tr) and is run by the Kage. */
var WN_MINE_COST=[40000,60000,80000],WN_ARM=[null,{n:'Iron',c:30000,up:3000,m:0,p:0.05},{n:'Steel',c:60000,up:6000,m:0,p:0.1},{n:'Chakra metal',c:60000,up:9000,m:10,p:0.16}];
function wnVk(){var w=wnS();if(!w)return null;var v=w.vk;if(!v||v.v!==S.village)v=w.vk={v:S.village,m:0,cm:0,arm:0,cov:{}};return v;}
function wnKage(){return !!(S&&S.alive&&S.rank==='kage'&&S.village!=='village_none'&&typeof cvTr==='function'&&S.cv&&cvTr());}
function wnMineOpen(){var v=wnVk(),t=cvTr();if(!wnKage()||v.m>=3)return false;var c=WN_MINE_COST[v.m];if(t.g<c){toast('The treasury is short');return false;}t.g-=c;v.m++;log('⛏️ You opened chakra-metal mine #'+v.m+' in the hills of '+vname(S.village)+' ('+fmt(c)+' ryō from the treasury).','good');return true;}
function wnArmUp(){var v=wnVk(),t=cvTr(),n=WN_ARM[v.arm+1];if(!wnKage()||!n)return false;if(t.g<n.c||v.cm<n.m){toast('The treasury or the metal store is short');return false;}t.g-=n.c;v.cm-=n.m;v.arm++;
  log('🛡️ The village armoury now issues '+n.n.toLowerCase()+' weapons to every shinobi (village power +'+Math.round(n.p*100)+'%).','good');try{if(S.cv&&S.cv.fac){}}catch(e){}return true;}
function wnMineYield(){var v=wnVk(),t=cvTr();if(!v||!v.m||!t)return 0;var eco=(t.bud&&t.bud.economy)||0;return v.m*2+Math.floor(v.m*eco/2);}
/* yearly: mines produce, the armoury costs upkeep, rivals covet the mines */
var _wnTrY=cvTrYear;cvTrYear=function(){var r=_wnTrY.apply(this,arguments);try{var v=S.wn&&S.wn.vk,t=cvTr();if(!v||v.v!==S.village||!t)return r;
  if(v.m){var y=wnMineYield();v.cm+=y;
    if(R()<v.m*0.05){var vs=cvVs().filter(function(x){return x!==S.village&&!(cvW()&&cvW().ally&&cvW().ally[x]);});if(vs.length){var foe=pickA(vs),w=cvW();v.cov[foe]=curYear();if(w&&w.rel)w.rel[foe]=clamp((w.rel[foe]||0)-12,-100,100);log('🔷 Spies report that '+vname(foe)+' covets our chakra-metal mines.','bad');}}}
  if(v.arm){var up=WN_ARM[v.arm].up;if(t.g>=up)t.g-=up;else{v.arm--;log('🛡️ The treasury could not pay the armoury: the village’s weapons fall back to '+(v.arm?WN_ARM[v.arm].n.toLowerCase():'whatever each shinobi owns')+'.','bad');}
    var w2=cvW();if(w2&&v.arm)w2.wars.forEach(function(x){Object.keys(x.fronts).forEach(function(fv){var fr=x.fronts[fv];if(!fr.done)fr.s=clamp(fr.s+v.arm*1.5,0,99);});});}
}catch(e){if(window.SL_DEBUG)throw e;}return r;};
var _wnPow=cvPower;cvPower=function(v){var p=_wnPow.apply(this,arguments);try{var k=S.wn&&S.wn.vk;if(v===S.village&&k&&k.v===S.village&&k.arm)p=Math.round(p*(1+WN_ARM[k.arm].p));}catch(e){}return p;};
/* a new war reason: the mines */
if(typeof wpWhy==='function'){var _wnWhy=wpWhy;wpWhy=function(a,b){try{var k=S&&S.wn&&S.wn.vk;if(k&&k.m&&k.v===b&&b===S.village&&(k.cov[a]||R()<0.3))return 'They want '+vname(b)+'’s chakra-metal mines.';}catch(e){}return _wnWhy.apply(this,arguments);};}
/* the treasury screen gets a mines and armoury card */
var _wnTrH=cvTrHTML;cvTrHTML=function(){var h=_wnTrH.apply(this,arguments);try{if(!h||!S.cv)return h;var v=wnVk(),K=wnKage(),nx=WN_ARM[v.arm+1];
  var c='<div class="card"><b>⛏️ Chakra-metal mines: '+v.m+'/3</b><div class="muted">'+(v.m?'They dig about '+wnMineYield()+' chakra metal a year (more with a higher Economy & trade level). Rich mines make other villages jealous.':'No mines yet. Mines dig chakra metal for the village, but other villages will covet them.')+' Village metal store: <b>'+v.cm+'</b>.</div>'+
   '<div class="muted" style="margin-top:4px"><b>🛡️ Armoury:</b> '+(v.arm?WN_ARM[v.arm].n+' weapons for every shinobi: village power +'+Math.round(WN_ARM[v.arm].p*100)+'%, war fronts hold better, upkeep '+fmt(WN_ARM[v.arm].up)+' ryō a year':'shinobi carry whatever they own')+'.</div>';
  if(K){if(v.m<3)c+='<button class="btn" data-wn="mine"><span>⛏️ Open a mine<small>'+fmt(WN_MINE_COST[v.m])+' ryō from the treasury</small></span></button>';
    if(nx)c+='<button class="btn" data-wn="arm"><span>🛡️ Arm the village: '+nx.n+'<small>'+fmt(nx.c)+' ryō'+(nx.m?' + '+nx.m+' village metal':'')+', then '+fmt(nx.up)+' ryō a year</small></span></button>';
    if(v.cm>0)c+='<button class="btn" data-wn="take"><span>🔷 Take 2 chakra metal for yourself<small>From the village store. The council won’t love it.</small></span></button><button class="btn" data-wn="sell"><span>💰 Sell 5 metal to merchants<small>+'+fmt(15000)+' ryō for the treasury</small></span></button>';}
  return h.replace(/<\/div>$/,'')+c+'</div>'+'</div>';}catch(e){return h;}};
function wnVkAct(a){var v=wnVk(),t=cvTr();if(!wnKage())return false;if(a==='mine')return wnMineOpen();if(a==='arm')return wnArmUp();
  if(a==='take'&&v.cm>=1){var n=Math.min(2,v.cm);v.cm-=n;wnCmAdd(n,'taken from the village store');try{if(typeof cvEmbezzle==='function'&&t.emb!=null)t.emb+=n*2500;}catch(e){}return true;}
  if(a==='sell'&&v.cm>=1){var n2=Math.min(5,v.cm);v.cm-=n2;t.g+=n2*3000;log('💰 Sold '+n2+' chakra metal: +'+fmt(n2*3000)+' ryō for the treasury.');return true;}return false;}
if(!HEADLESS&&typeof document!=='undefined'&&document.addEventListener){document.addEventListener('click',function(e){var el=e.target&&e.target.closest?e.target.closest('[data-wn]'):null;if(!el||!S)return;wnVkAct(el.getAttribute('data-wn'));save();try{p4refresh();}catch(x){}});}
WNAPI.vk=wnVk;WNAPI.vkAct=wnVkAct;WNAPI.mineYield=wnMineYield;WNAPI.ARM=WN_ARM;

/* ---- Tiku, Dec 18: the Seven Swords and the weapon system are ONE system, and every Mythical weapon has its canon special ability ----
   - A Seven Swords blade is a Mythical weapon in your arsenal. Its sword techniques (swords.js) and the swordsman's +15% Taijutsu only work while it is IN HAND.
   - Swords get no generic weapon move: their own techniques are their moves. swGain/swLose keep the arsenal in step at once.
   - WN_AB: a passive canon ability per Mythical weapon, applied on every hit you land while it is in hand. */
var WN_AB={
 sw_kubi:{n:'Blood Reforging',d:'Kubikiribōchō rebuilds itself from the iron in the blood it spills: every hit heals you for 10% of the damage, and it can never break.',heal:0.10},
 sw_same:{n:'Chakra Devourer',d:'Samehada shaves and eats chakra: every hit steals 6% of the enemy’s max chakra for you, and enemy ninjutsu does 20% less to you.',drain:0.06,ninRes:0.2},
 sw_kiba:{n:'Twin Lightning Fangs',d:'Kiba, the sharpest swords ever made, carry lightning: hits cut 15% deeper and may paralyse.',pw:0.15,st:{s:'paralysed',c:0.25,t:1}},
 sw_nui:{n:'Stitching Wire',d:'Nuibari threads wire through everything it pierces: hits may sew the enemy in place.',st:{s:'bound',c:0.3,t:1}},
 sw_shibuki:{n:'Blasting Blade',d:'Shibuki is lined with explosive tags: hits explode for 20% more damage and may burn.',pw:0.2,st:{s:'burning',c:0.35,t:2}},
 sw_kabu:{n:'Helmet Splitter',d:'Kabutowari smashes any guard: hits break shields first (double damage to shields) and may stagger.',shBreak:1,st:{s:'staggered',c:0.35,t:1}},
 sw_hira:{n:'Chakra Storage',d:'Hiramekarei stores your chakra and releases it in any shape: +20% max chakra, and each hit returns 3% of your chakra.',chMax:0.2,chBack:0.03},
 gunbai:{n:'Uchiwa Reflection',d:'Madara’s gunbai catches attacks and throws them back: 25% of the damage you take is reflected.',refl:0.25},
 kusanagi:{n:'Sword that Cuts Anything',d:'The Kusanagi of Orochimaru stretches and cuts almost anything: hits do 20% more damage and pass through 30% of the enemy’s shield.',pw:0.2,pierce:0.3},
 chokuto:{n:'Lightning Blade Current',d:'The Chokutō carries Chidori through its edge: hits may paralyse.',st:{s:'paralysed',c:0.3,t:1}},
 shichi:{n:'Kotodama Seal',d:'The Seven-Star Sword cuts the spirit of a word: hits may seal the enemy’s jutsu.',st:{s:'sealed',c:0.18,t:2}},
 basho:{n:'Five Natures',d:'Bashōsen makes fire, wind, water, earth or lightning: your hits strike the nature the enemy is weak to.',weak:1},
 ishigami:{n:'Mountain’s Weight',d:'The Stone God Hammer lands like a mountain: hits may stun.',st:{s:'stunned',c:0.18,t:1}},
 fujin:{n:'Sealing Script',d:'The Whirlpool Seal-Blade cuts chakra itself: hits may seal jutsu and drain 4% of the enemy’s chakra.',st:{s:'sealed',c:0.22,t:2},drain:0.04}};
function wnAbKey(it){return it?(it.sw?'sw_'+it.sw:it.u&&WN_AB[it.u]?it.u:null):null;}
/* sync: gain and lose a sword the moment it happens */
if(typeof swGain==='function'){var _wnSwG=swGain;swGain=function(){var r=_wnSwG.apply(this,arguments);try{if(S&&S.wn)wnSwSync();}catch(e){}return r;};}
if(typeof swLose==='function'){var _wnSwL=swLose;swLose=function(){var r=_wnSwL.apply(this,arguments);try{if(S&&S.wn)wnSwSync();}catch(e){}return r;};}
function wnSwInHand(){var e=S&&S.wn&&wnEq();return !!(e&&e.sw&&S.sw&&S.sw.have===e.sw);}
var _wnLegal7=legal;legal=function(c,f){var L=_wnLegal7.apply(this,arguments);if(!f||!f.isP||!S||!S.sw||!S.sw.have||typeof SW_T==='undefined')return L;if(!S.wn)wnS();var inH=wnSwInHand();
  return L.filter(function(x){var tid=x.id&&x.id.indexOf('t:')===0?x.id.slice(2):null,T=tid&&SW_T[tid];if(!T)return true;return inH;});};
var _wnPF7=playerFighter;playerFighter=function(){var f=_wnPF7.apply(this,arguments),e=S&&S.wn&&wnEq();if(!e)return f;
  if(e.sw)f.moves=f.moves.filter(function(m){return !(m.tid&&/^tq_wn_/.test(m.tid));}); // the sword's own techniques are its moves
  var k=wnAbKey(e),A=k&&WN_AB[k];if(A){f.wnAb=k;if(A.refl)f.refl=Math.max(f.refl||0,A.refl);if(A.chMax){var add=Math.round(f.maxch*A.chMax);f.maxch+=add;f.ch+=add;}}return f;};
var _wnDD7=dealDamage;dealDamage=function(c,att,def,power,scale,noDodge){var A=att&&att.isP&&att.wnAb?WN_AB[att.wnAb]:null,p=power,sh0=def?def.shield:0,pr=0;
  if(att&&att.isP&&scale==='taijutsu'&&S&&S.sw&&S.sw.have&&!wnSwInHand())p/=1.15; // the swordsman's +15% needs the sword in hand
  if(def&&def.isP&&def.wnAb&&WN_AB[def.wnAb].ninRes&&scale==='ninjutsu')p*=1-WN_AB[def.wnAb].ninRes;
  if(A){if(A.pw)p*=1+A.pw;if(A.weak&&def&&def.nat&&def.nat[0]&&!att.curEl){var wk=beatenBy(def.nat[0]);if(wk){att.curEl=wk;att._wnWk=1;}}
    if((A.shBreak||A.pierce)&&def.shield>0){pr=A.shBreak?Math.min(def.shield,Math.round(def.shield*0.5)):Math.round(def.shield*A.pierce);def.shield-=pr;}}
  var r=_wnDD7.call(this,c,att,def,p,scale,noDodge);if(att&&att._wnWk){att.curEl=null;att._wnWk=0;}
  if(pr&&r&&r.dodged)def.shield+=pr;
  if(A&&r&&!r.dodged&&r.dmg>0&&!c.over&&!att._wnIn){att._wnIn=1;try{
    if(A.heal){var h=Math.round(r.dmg*A.heal);att.hp=Math.min(att.maxhp,att.hp+h);}
    if(A.drain&&def.ch>0){var d=Math.min(def.ch,Math.round((def.maxch||0)*A.drain));def.ch-=d;att.ch=Math.min(att.maxch,att.ch+d);}
    if(A.chBack)att.ch=Math.min(att.maxch,att.ch+Math.round(att.maxch*A.chBack));
    if(A.st&&def.hp>0)applyStatus(c,att,def,{k:'t',s:A.st.s,c:A.st.c,t:A.st.t});}finally{att._wnIn=0;}}
  return r;};
try{combatAPI.legal=legal;combatAPI.playerFighter=playerFighter;}catch(e){}
var _wnInfo7=wnInfo;wnInfo=function(it){var s=_wnInfo7(it),k=wnAbKey(it);if(it.sw&&typeof SW_T!=='undefined')s=s.replace(/ · move: [^·]*\([0-9]+ power\)/,' · moves: its Swordsman techniques');if(k)s+=' · ✨ '+WN_AB[k].n+': '+WN_AB[k].d;return s;};
WNAPI.AB=WN_AB;WNAPI.abKey=wnAbKey;
/* enemies are armed too: a small attack bonus by rank, so the player's weapons don't tip equal fights (keeps Kage-vs-Kage near the old balance) */
var WN_EN_ATK={D:0.02,C:0.03,B:0.05,A:0.07,S:0.09};
var _wnEF=enemyFighter;enemyFighter=function(en){var f=_wnEF.apply(this,arguments);try{var rk=rankOfLevel(en&&en.lv||1);if(en&&en.tier&&'DCBAS'.indexOf(en.tier)<'DCBAS'.indexOf(rk))rk=en.tier;f.kgAtk+=WN_EN_ATK[rk]||0;}catch(e){}return f;};
try{combatAPI.enemyFighter=enemyFighter;}catch(e){}

/* ---- Part 7: weapons with a story. Named loot, weapon history, heirlooms, lost and stolen weapons, rivals who want your blade, gifts ----
   items: .b battles, .k kills, .h [{y,t}] notable moments (max 6). S.wn.lost=[{it,by,y,rk}]; family members/kids may hold a gift in .wpn. */
function wnHist(it,t){if(!it)return;it.h=it.h||[];it.h.push({y:curYear(),t:t});if(it.h.length>6)it.h.splice(1,1);}
var WN_GENERIC=(function(){var o={};Object.keys(ENEMY_NAMES).forEach(function(k){ENEMY_NAMES[k].forEach(function(n){o[n]=1;});});return o;})();
function wnNamedFoe(n){n=String(n||'').replace(/^Tough /,'');var rl=/\(([^)]+)\)$/.exec(n);if(rl&&foeNameless(rl[1]))n=rl[1].charAt(0).toUpperCase()+rl[1].slice(1); // a named nobody still carries ordinary gear
  return !!n&&!WN_GENERIC[n]&&!/^Young |fighter$|^Training|dummy|bandit|thug|mercenar|rogue|missing-nin|Sparring/i.test(n);}
/* 17: named foes drop their own weapon, which keeps their name */
var _wnRR=rollRewards;rollRewards=function(c){var r=_wnRR.apply(this,arguments);try{if(c&&c.res==='win'&&!c.spar&&S&&S.alive&&wnNamedFoe(c.e&&c.e.name)){var rk=(c.spec&&c.spec.rank)||rankOfLevel(c.e.lv);
  if(R()<({D:0.05,C:0.1,B:0.18,A:0.28,S:0.4}[rk]||0.1)){var g={D:0,C:0,B:1,A:2,S:R()<0.1?3:2}[rk]||0,t=pickA(WN_TK),fn=c.e.name.replace(/^Tough /,'');var it=wnMake(t,g,{n:fn+'’s '+WN_T[t].n.toLowerCase(),from:'taken from '+fn});wnHist(it,'Taken from '+fn+' after you beat them');
    c.rewards.push({i:'🗡️',t:wnGain(it,true)});}}}catch(x){if(window.SL_DEBUG)throw x;}return r;};
/* 18: history. Battles and kills are counted on the weapon in hand */
var _wnFin7=finish;finish=function(c,res){var was=c&&c.over,k0=S&&S.kills;var r=_wnFin7.apply(this,arguments);try{if(!was&&S&&S.wn&&c.p&&c.p.wnId!=null&&!c.spar){var e=wnEq();if(e&&e.id===c.p.wnId){e.b=(e.b||0)+1;
  if(res==='win'&&(S.kills>k0||c.lethal)){e.k=(e.k||0)+1;if(wnNamedFoe(c.e&&c.e.name)&&(c.spec&&'AS'.indexOf(c.spec.rank)>=0))wnHist(e,'Cut down '+c.e.name.replace(/^Tough /,''));}
  if([10,50,100].indexOf(e.b)>=0)wnHist(e,e.b+' battles');}
  /* 19: a heavy defeat can cost you your weapon */
  if(res==='lose'&&e&&e.id===c.p.wnId&&!e.sw&&c.lethal!==false&&R()<0.08){var by=(c.e&&c.e.name||'your enemy').replace(/^Tough /,'');wnLoseIt(e,by,(c.spec&&c.spec.rank)||rankOfLevel(c.e.lv),'taken from you by '+by);}}}catch(x){if(window.SL_DEBUG)throw x;}return r;};
try{combatAPI.finish=finish;}catch(e){}
function wnLoseIt(e,by,rk,why){var w=S.wn,i=w.own.indexOf(e);if(i<0)return;w.own.splice(i,1);if(w.eq===e.id)w.eq=null;wnHist(e,'Lost to '+by);(w.lost=w.lost||[]).push({it:e,by:by,y:curYear(),rk:rk||'B'});if(w.lost.length>4)w.lost.shift();
  if(e.u&&WN_U[e.u]&&WN_U[e.u].g>=4&&w.my)delete w.my[e.u]; // a Mythical weapon you lost can come back to you
  wnSync();log('💔 Your '+e.n+' was '+why+'. You may hear where it went.','bad');}
/* 19: hunt down a lost weapon; 20: rivals who want your famous blade */
function wnLostYear(){var w=S.wn;if(!w||!w.lost||!w.lost.length||(RANK_IDX[S.rank]||0)<2)return;var L=w.lost[0];if(curYear()-L.y<1||R()>0.35)return;
  var lc=(D.chars||[]).filter(function(c){return c.name===L.by;})[0];
  var en=lc&&typeof stEnemy==='function'?stEnemy(lc.name,lc.id,L.rk):genEnemy(L.rk,{generic:1});en.name=L.by;en.lv=Math.max(en.lv,TIER_LV[L.rk]+ri(-2,3));
  queueModal({title:'🗡️ A lead on your '+L.it.n,tag:'Lost weapon',text:'Word reaches you: '+L.by+' was seen carrying your '+L.it.n+' near the border.',choices:[
   {text:'Hunt them down',fn:function(){fight({kind:'duel',rank:L.rk,title:'Take back your '+L.it.n,enemy:en,lethal:true,deathChance:0.02,deathCause:'Killed trying to take back a weapon',onEnd:function(res){
     if(res==='win'){var i=w.lost.indexOf(L);if(i>=0)w.lost.splice(i,1);wnHist(L.it,'Taken back from '+L.by);if(L.it.u&&WN_U[L.it.u]&&WN_U[L.it.u].g>=4)(w.my=w.my||{})[L.it.u]=1;w.own.push(L.it);wnSync();log('🗡️ You took back your '+L.it.n+'.','good');S.rep+=2;}
     else log('🗡️ '+L.by+' got away with your '+L.it.n+' again.','bad');}});}},
   {text:'Let it go',fn:function(){var i=w.lost.indexOf(L);if(i>=0)w.lost.splice(i,1);log('You let your '+L.it.n+' go.','info');}}]});}
function wnRivalYear(){var w=S.wn,e=wnEq();if(!e||e.sw||e.g<3||(RANK_IDX[S.rank]||0)<3||R()>0.03)return; // swords have their own challengers in swords.js; Tiku finds rivals annoying, so this is rare
  var rk=e.g>=4?'S':'A',en=typeof canonEnemy==='function'?canonEnemy(rk,{excludeVillage:S.village!=='village_none'?S.village:undefined,minTier:rk,minAge:16,maxAge:68,allowKage:false,role:/sword|blade|samurai|duel|kiri|anbu|j[ōo]nin/i}):genEnemy(rk);
  en.lv=Math.max(en.lv,TIER_LV[rk]+ri(0,4));
  if(!en.canon)en.name=pickA(['A wandering swordsman','A blade collector','A missing-nin duellist','A Samurai of the Land of Iron'])+' ('+pickA(['Raizen','Kōga','Tsubaki','Hayate','Ginji','Akane','Mitsuki-no-Ken'])+')';
  queueModal({title:'⚔️ Someone wants your '+e.n,tag:'Challenge',text:((S.rep||0)>=50?'Your name and your '+e.n+' are talked about together now, and '+en.name+' has come to see if the talk is true.':en.name+' does not know your name. But one look at the '+e.n+' you carry is enough to know a '+WN_G[e.g].n.toLowerCase()+' weapon.')+' They challenge you for it. Win and your name grows. Lose and they take it.',choices:[
   {text:'Accept the duel',fn:function(){fight({kind:'duel',rank:rk,title:'Duel for the '+e.n,enemy:en,lethal:false,onEnd:function(res){if(res==='win'){S.rep+=4;wnHist(e,'Defended against '+en.name);log('⚔️ You beat '+en.name+' and kept your '+e.n+'.','good');}
     else if(res==='lose')wnLoseIt(e,en.name,rk,'won from you in a duel by '+en.name);}});}},
   {text:'Refuse (your reputation suffers)',fn:function(){S.rep=Math.max(0,(S.rep||0)-3);log('You refused '+en.name+'’s challenge. People talk.','info');}}]});}
/* 21: gifts to family, spouse and children. They value it; a child who later becomes you inherits it */
function wnGiftTargets(){var L=[];(S.family||[]).forEach(function(f){if(f.alive&&f.age>=10&&!f.wpn)L.push({n:f.name,role:f.role,o:f,kind:'f'});});if(S.partner&&S.partner.alive&&!S.partner.wpn)L.push({n:S.partner.name,role:'spouse',o:S.partner,kind:'p'});
  (S.kids||[]).forEach(function(k){if(k.alive&&k.age>=8&&!k.wpn)L.push({n:k.name,role:'child',o:k,kind:'k'});});return L;}
function wnGift(it,tg){var w=S.wn,i=w.own.indexOf(it);if(i<0||it.sw)return false;w.own.splice(i,1);if(w.eq===it.id)w.eq=null;wnHist(it,'Given to '+tg.n);tg.o.wpn=it;var b=[6,10,15,25,35][it.g];
  if(tg.o.rel!=null)tg.o.rel=clamp(tg.o.rel+b,0,100);if(tg.kind==='k'&&tg.o.lv!=null)tg.o.lv+=it.g;wnSync();log('🎁 You gave your '+it.n+' to '+tg.n+' ('+tg.role+'). They are moved'+(tg.o.rel!=null?' (+'+b+' bond)':'')+'.','good');return true;}
/* 18 + 21: heirlooms. Playing on as a child keeps the weapon you gave them, plus your best Legendary/Mythical weapon (not a Seven Swords blade, which Kiri reclaims) */
var _wnCont=continueAs;continueAs=function(kidId,clanId){var k=S&&(S.kids||[]).filter(function(x){return x.id===kidId;})[0],w=S&&S.wn,keep=[];
  try{if(k&&k.wpn)keep.push(k.wpn);if(w){var best=w.own.filter(function(x){return x.g>=3&&!x.sw;}).sort(function(a,b){return b.atk-a.atk;})[0];if(best&&keep.indexOf(best)<0)keep.push(best);}keep=JSON.parse(JSON.stringify(keep));}catch(e){keep=[];}
  var parent=S&&S.name,myth=w&&w.my?JSON.parse(JSON.stringify(w.my)):null,r=_wnCont.apply(this,arguments);
  try{if(S&&keep.length){var w2=wnS();w2.my=Object.assign({},w2.my||{},myth||{});keep.forEach(function(it){it.id=w2.nx++;it.dur=100;wnHist(it,'Heirloom from '+parent);w2.own.push(it);var e=wnEq();if(!e||it.atk>e.atk)w2.eq=it.id;});wnSync();
    log('🗡️ You carry your parent’s '+keep.map(function(x){return x.n;}).join(' and ')+' as '+(keep.length>1?'heirlooms':'an heirloom')+'.','good');save();}}catch(e){if(window.SL_DEBUG)throw e;}return r;};
try{famAPI.continueAs=continueAs;}catch(e){}
var _wnAge7=ageUp;ageUp=function(){var r=_wnAge7.apply(this,arguments);try{if(S&&S.alive&&S.wn){wnLostYear();wnRivalYear();}}catch(e){if(window.SL_DEBUG)throw e;}return r;};
WNAPI.hist=wnHist;WNAPI.lose=wnLoseIt;WNAPI.gift=wnGift;WNAPI.giftTargets=wnGiftTargets;WNAPI.namedFoe=wnNamedFoe;WNAPI.lostYear=wnLostYear;WNAPI.rivalYear=wnRivalYear;

/* ---- Part 8 (v0.5.114): the Weapons & tools screen, rebuilt (Tiku: "this looks terrible") ----
   One screen, three tabs: 🗡️ Arsenal · ⚒️ Smith · 🔥 Forge. Every weapon is a card; tapping it opens one small action sheet
   (Equip / Put away, Repair, Tune, Gift → pick a person, Sell, and its story). No per-weapon button lists anywhere.
   WN_UI holds the open tab, the open sheet and the forge/order picks; every tap changes it and redraws (wnRe). */
var WN_RC=['#9a9a9a','#3fbf6a','#3f8fe0','#a56be0','#e8b84a'];
var WN_UI={tab:'arm',sh:null,fm:1,ft:null,fn:null,ot:null,og:null,sc:0};
function wnSellOK(it){return !!it&&!it.sw&&it.g<3&&wnSellVal(it)>0;}
function wnSell(it){var w=S.wn,i=w.own.indexOf(it),v=wnSellVal(it);if(i<0||!wnSellOK(it))return false;w.own.splice(i,1);if(w.eq===it.id)w.eq=null;S.ryo+=v;w.smb=Math.min(100,(w.smb||0)+1);wnSync();log('💰 Sold '+it.n+' for '+fmt(v)+' ryō.');return true;}
function wnCanBuyCm(){var sh=wnShop();return (RANK_IDX[S.rank]||0)>=4&&(sh.cmb||0)<3;}
function wnBuyCm(){var sh=wnShop(),p=wnCmPrice();if(!wnCanBuyCm())return false;if(S.ryo<p){toast('Not enough ryō');return false;}S.ryo-=p;sh.cmb=(sh.cmb||0)+1;wnCmAdd(1);return true;}
function wnHead(){try{return !!khIsHead();}catch(e){return false;}}
function wnBuildForge(){var w=wnS();if(w.forge||!wnHead())return false;if(S.ryo<20000){toast('Not enough ryō');return false;}S.ryo-=20000;w.forge=curYear();log('🏯 You built a forge for the '+cname(S.clan)+' clan.','good');return true;}
function wnOrdPrice(t,g){return Math.round(WN_G[g].val*WN_T[t].m*wnSmith().pf*1.5/10)*10;}
function wnById(id){var w=S.wn;for(var i=0;i<w.own.length;i++)if(w.own[i].id===id)return w.own[i];return null;}
function wnTabs(){var r=RANK_IDX[S.rank]||0,t=[['arm','🗡️ Arsenal']];if(S.alive&&r>=1)t.push(['smith','⚒️ Smith']);if(S.alive&&r>=3)t.push(['forge','🔥 Forge']);return t;}
/* small pieces */
function wnBarH(d){return '<span class="wn-dur"><i style="width:'+Math.max(0,d)+'%;background:'+(d<=25?'var(--bad)':d<=60?'var(--gold)':'var(--good)')+'"></i></span>';}
function wnPill(g){return '<span class="wn-rar" style="--rc:'+WN_RC[g]+'">'+WN_G[g].n+'</span>';}
function wnIcon(it){return (WN_T[it.t]&&WN_T[it.t].e)||'🗡️';}
function wnCardH(it,a,price){var d=wnDur(it),tag=(it.nat?EL_ICON[it.nat]:'')+(it.sw?'🌊':'')+(it.u&&WN_U[it.u]&&WN_U[it.u].cl?'🏯':'')+(((it.h&&it.h.length)||it.b)?'📜':'');
  return '<button class="wn-card" data-wa="'+a+'" style="--rc:'+WN_RC[it.g]+'"><span class="wn-ct"><span class="wn-ic">'+wnIcon(it)+'</span><span class="wn-tg">'+tag+'</span></span>'+
    '<b class="wn-cn">'+esc(it.n)+'</b><span class="wn-cr">'+WN_G[it.g].n+'</span><span class="wn-atk">+'+it.atk+'% atk'+(it.g<4&&d<=0?' · <em>broken</em>':'')+'</span>'+(it.g<4&&price==null?wnBarH(d):'')+(price!=null?'<span class="wn-pr">'+fmt(price)+' ryō</span>':'')+'</button>';}
/* 🗡️ Arsenal tab */
function wnArmH(){var w=S.wn,e=wnEq(),h='';
  if(e){var d=wnDur(e),T=WN_T[e.t];h+='<button class="wn-hero" data-wa="it:'+e.id+'" style="--rc:'+WN_RC[e.g]+'"><span class="wn-big">'+wnIcon(e)+'</span><span class="wn-hi"><span class="wn-lab">In hand</span><b class="wn-hn">'+esc(e.n)+'</b>'+
    wnPill(e.g)+' <span class="wn-atk">+'+e.atk+'% attack</span>'+(e.g<4?wnBarH(d)+'<span class="wn-sm">Condition '+(d<=0?'<em>broken</em>':d+'%')+'</span>':'<span class="wn-sm">Never wears</span>')+
    '<span class="wn-sm">'+esc(T.pt)+' · move: '+esc(T.mv)+(e.nat?' · '+EL_ICON[e.nat]+' '+EL_NAME[e.nat]:'')+'</span></span><span class="wn-more">⋯</span></button>';}
  else h+='<div class="wn-hero empty"><span class="wn-big">✋</span><span class="wn-hi"><span class="wn-lab">In hand</span><b class="wn-hn">Nothing</b><span class="wn-sm">Tap a weapon below to equip it.</span></span></div>';
  var rest=w.own.filter(function(it){return !e||it.id!==e.id;});
  h+='<div class="wn-sec">Arsenal <small>'+w.own.length+'/'+WN_MAX+' · tap a weapon</small></div>';
  h+=rest.length?'<div class="wn-grid">'+rest.map(function(it){return wnCardH(it,'it:'+it.id);}).join('')+'</div>':'<div class="wn-empty">No other weapons yet. Win them in fights or buy them from the smith.</div>';
  h+='<div class="wn-sec">Tool pouch <small>carry 2 · tap to carry or put back</small></div><div class="wn-tools">'+Object.keys(WN_TL).map(function(k){var t=WN_TL[k],n=w.tl[k]||0,on=w.ts.indexOf(k)>=0;
    return '<button class="wn-tool'+(on?' on':'')+(n?'':' none')+'" data-wa="tl:'+k+'"><span class="wn-ti">'+t.e+'</span><b>'+esc(t.n)+'</b><span class="wn-tn">×'+n+'</span><span class="wn-tt">'+(on?'Carried':n?'In storage':'None')+'</span></button>';}).join('')+'</div>';
  var ms=w.ms||{},ks=Object.keys(ms).filter(function(t){return ms[t]>0&&WN_T[t];});
  if(ks.length)h+='<div class="wn-sec">Mastery <small>level 3 and 5 unlock techniques</small></div><div class="wn-ms">'+ks.map(function(t){var l=wnMsLv(t),pc=l>=5?100:Math.round((ms[t]-(WN_MS_XP[l-1]||0))/(WN_MS_XP[l]-(WN_MS_XP[l-1]||0))*100);
    return '<span class="wn-mc">'+WN_T[t].e+' <b>'+esc(WN_T[t].n)+'</b> Lv '+l+'<span class="wn-mb">'+[1,2,3,4,5].map(function(i){return '<i class="'+(i<l?'f':i===l?'p':'')+'"'+(i===l&&l<5?' style="--p:'+Math.max(0,Math.min(100,pc))+'%"':'')+'></i>';}).join('')+'</span></span>';}).join('')+'</div>';
  if(w.lost&&w.lost.length)h+='<div class="wn-lost">💔 Lost: '+w.lost.map(function(L){return esc(L.it.n)+' (taken by '+esc(L.by)+', '+L.y+')';}).join(' · ')+'. You may hear where they went.</div>';
  return h;}
/* ⚒️ Smith tab */
function wnSmithH(){var w=S.wn,sm=wnSmith(),sh=wnShop(),mg=wnMaxG(),h='';
  h+='<div class="wn-shop"><b class="wn-hn">'+esc(sm.n)+'</b><span class="wn-sm">Run by '+esc(sm.s)+' · '+(sh.hg<0?'haggled: '+Math.round(-sh.hg*100)+'% off this year':sh.hg>0?'prices +10% for you this year':'normal prices')+(w.forge?' · 🏯 clan forge: free repairs':'')+'</span>'+
    '<span class="wn-bond">Bond '+(w.smb||0)+'/100'+wnBarH(w.smb||0)+'</span></div>';
  if(mg<0)h+='<div class="wn-empty">Only Academy graduates may buy weapons. You can still buy tools.</div>';
  else h+='<div class="wn-sec">Weapons this year <small>new stock every year'+(mg<2?' · rank up for better grades':'')+'</small></div>'+(sh.it.length?'<div class="wn-grid">'+sh.it.map(function(x,i){return wnCardH(x,'buy:'+i,wnPrice(x));}).join('')+'</div>':'<div class="wn-empty">Sold out until next year.</div>');
  h+='<div class="wn-sec">Tools <small>bundles of 5</small></div><div class="wn-tools">'+Object.keys(WN_TL).map(function(k){var t=WN_TL[k];return '<button class="wn-tool" data-wa="btl:'+k+'"><span class="wn-ti">'+t.e+'</span><b>'+esc(t.n)+'</b><span class="wn-tn">×'+(w.tl[k]||0)+'</span><span class="wn-tt">'+fmt(wnTlPrice(k))+' ryō</span></button>';}).join('')+'</div>';
  var sv=[];if(mg>=0&&!sh.lk)sv.push(['hag','💬','Haggle','once a year']);if(mg>=0)sv.push(['ord','📝','Custom order','ready next year']);
  if(wnCanBuyCm())sv.push(['cm','🔷','Chakra metal',fmt(wnCmPrice())+' ryō · '+(3-(sh.cmb||0))+' left']);if(!w.forge&&wnHead())sv.push(['bf','🏯','Clan forge','20,000 ryō · free repairs']);
  if(sv.length)h+='<div class="wn-sec">Services</div><div class="wn-svc">'+sv.map(function(s){return '<button class="wn-sv" data-wa="'+s[0]+'"><span>'+s[1]+'</span><b>'+s[2]+'</b><small>'+s[3]+'</small></button>';}).join('')+'</div>';
  if((w.ord||[]).length)h+='<div class="wn-lost">📝 On order: '+w.ord.map(function(o){return WN_G[o.g].n+' '+WN_T[o.t].n+' (ready '+o.y+')';}).join(' · ')+'</div>';
  h+='<div class="wn-lost">Repairs and tuning: tap a weapon on the Arsenal tab. 🔷 Chakra metal '+(RANK_IDX[S.rank]>=4?'is sold here to Special Jōnin and above.':'is sold only to Special Jōnin and above.')+'</div>';
  return h;}
/* 🔥 Forge tab */
function wnForgeH(){var w=S.wn,cm=w.cm||0,nats=wnNatOK(),U=WN_UI,h='';if(!U.fn||nats.indexOf(U.fn)<0)U.fn=nats[0];if(!U.ft)U.ft=WN_TK[0];U.fm=Math.max(1,Math.min(4,U.fm||1));
  h+='<div class="wn-shop"><span class="wn-sm">🔷 Chakra metal <b>'+cm+'</b> · 🔥 Forging skill <b>'+(w.fs||0)+'</b>/100 · '+(w.forge?'clan forge (free)':'forge fee 500 ryō')+'</span>'+wnBarH(w.fs||0)+'</div>';
  function chips(a,list,cur,lab,dis){return '<div class="wn-chips">'+list.map(function(v){var d=dis&&dis(v);return '<button class="wn-chip'+(v===cur?' on':'')+(d?' off':'')+'" data-wa="'+a+':'+v+'">'+lab(v)+'</button>';}).join('')+'</div>';}
  h+='<div class="wn-sec">Metal to use</div>'+chips('fm',[1,2,3,4],U.fm,function(m){return m+' 🔷';},function(m){return m>cm;});
  var od=wnForgeOdds(U.fm),C=['Common','Fine','Masterwork','Legendary'];
  h+='<div class="wn-odds">'+od.map(function(p,i){return p>0.005?'<i style="flex:'+p+';background:'+WN_RC[i]+'" title="'+C[i]+'"></i>':'';}).join('')+'</div><div class="wn-sm wn-ol">'+od.map(function(p,i){return p>0.005?'<span style="color:'+WN_RC[i]+'">'+C[i]+' '+Math.round(p*100)+'%</span>':'';}).filter(Boolean).join(' · ')+'</div>';
  h+='<div class="wn-sec">Weapon</div>'+chips('ft',WN_TK,U.ft,function(t){return WN_T[t].e+' '+WN_T[t].n;});
  h+='<div class="wn-sec">Chakra nature</div>'+chips('fn',nats,U.fn,function(n){return EL_ICON[n]+' '+EL_NAME[n];});
  var ok=cm>=U.fm&&(w.forge||S.ryo>=500);
  h+='<button class="wn-go'+(ok?'':' off')+'" data-wa="forge">🔥 Forge '+WN_T[U.ft].n.toLowerCase()+' with '+U.fm+' metal</button><div class="wn-lost">Legendary needs 4 metal and forging skill 60+. Every forge raises your skill. '+(cm<1?'You have no chakra metal: win it on B-rank+ missions, in all-out battles, or buy it from the smith.':'')+'</div>';
  return h;}
/* the action sheet */
function wnSheetH(){var U=WN_UI,s=U.sh,w=S.wn,h='';if(!s)return '';
  function b(a,lab,cls,sub){return '<button class="wn-b '+(cls||'')+'" data-wa="'+a+'">'+lab+(sub?'<small>'+sub+'</small>':'')+'</button>';}
  if(s.k==='it'){var it=wnById(s.id);if(!it){U.sh=null;return '';}var e=wnEq(),inH=e&&e.id===it.id,d=wnDur(it);
    h+='<div class="wn-sh-h" style="--rc:'+WN_RC[it.g]+'"><span class="wn-big">'+wnIcon(it)+'</span><span class="wn-hi"><b class="wn-hn">'+esc(it.n)+'</b>'+wnPill(it.g)+' <span class="wn-atk">+'+it.atk+'% attack</span>'+(it.g<4?wnBarH(d):'')+'</span></div>';
    if(s.sub==='tune'){h+='<div class="wn-sm">Tuning costs 2 🔷 chakra metal and 2,000 ryō: +15% attack, and its move takes the nature’s effect. You have '+(w.cm||0)+' metal.</div><div class="wn-acts">'+wnNatOK().map(function(n){return b('tn:'+it.id+':'+n,EL_ICON[n]+' '+EL_NAME[n],'',WN_NAT[n].t);}).join('')+'</div>'+b('it:'+it.id,'‹ Back','x');return h;}
    if(s.sub==='gift'){var tg=wnGiftTargets();h+='<div class="wn-sm">A weapon is a serious gift. A child who later carries on your line keeps it as an heirloom.</div>'+(tg.length?'<div class="wn-acts">'+tg.map(function(t,i){return b('gv:'+it.id+':'+i,esc(t.n),'',t.role);}).join('')+'</div>':'<div class="wn-empty">No one to give it to: family 10+, your spouse and children 8+ who have no weapon from you yet.</div>')+b('it:'+it.id,'‹ Back','x');return h;}
    h+='<div class="wn-sm">'+esc(wnInfo(it))+(it.from?' · from '+esc(it.from):'')+'</div>';
    var A=[];A.push(inH?b('aw','✋ Put away'):b('eq:'+it.id,'Equip','pri',d<=0&&it.g<4?'broken':''));
    if(it.g<4&&d<100)A.push(b('rep:'+it.id,'🔧 Repair','',wnRepCost(it)?fmt(wnRepCost(it))+' ryō':'free'));
    if(it.g<4&&!it.nat)A.push(b('tune:'+it.id,'🔷 Tune','',(w.cm||0)>=2?'2 metal':'needs 2 metal'));
    if(!it.sw)A.push(b('gift:'+it.id,'🎁 Gift','','choose who'));
    if(wnSellOK(it))A.push(b('sell:'+it.id,'💰 Sell','','+'+fmt(wnSellVal(it))+' ryō'));
    h+='<div class="wn-acts">'+A.join('')+'</div>';
    if((it.h&&it.h.length)||it.b)h+='<div class="wn-story"><b>📜 Story</b> · '+(it.b||0)+' battles, '+(it.k||0)+' kills'+(it.h||[]).map(function(x){return '<div>'+x.y+': '+esc(x.t)+'</div>';}).join('')+'</div>';
    return h+b('x','Close','x');}
  if(s.k==='buy'){var x=wnShop().it[s.i];if(!x){U.sh=null;return '';}var p=wnPrice(x);
    return '<div class="wn-sh-h" style="--rc:'+WN_RC[x.g]+'"><span class="wn-big">'+wnIcon(x)+'</span><span class="wn-hi"><b class="wn-hn">'+esc(x.n)+'</b>'+wnPill(x.g)+' <span class="wn-atk">+'+x.atk+'% attack</span></span></div><div class="wn-sm">'+esc(wnInfo(x))+'</div>'+
      '<div class="wn-acts">'+b('b:'+s.i,'Buy','pri',fmt(p)+' ryō')+'</div><div class="wn-sm">You have '+fmt(S.ryo)+' ryō · arsenal '+w.own.length+'/'+WN_MAX+'</div>'+b('x','Close','x');}
  if(s.k==='tl'){var t=WN_TL[s.t];return '<div class="wn-sh-h"><span class="wn-big">'+t.e+'</span><span class="wn-hi"><b class="wn-hn">'+esc(t.n)+'</b><span class="wn-sm">You have '+(w.tl[s.t]||0)+'</span></span></div><div class="wn-sm">'+esc(t.d)+'</div><div class="wn-acts">'+b('bt:'+s.t,'Buy 5','pri',fmt(wnTlPrice(s.t))+' ryō')+'</div>'+b('x','Close','x');}
  if(s.k==='ord'){var mg=wnMaxG();if(!U.ot)U.ot=WN_TK[0];if(U.og==null||U.og>mg||U.og<Math.max(0,mg-1))U.og=mg;var gs=[];for(var g=Math.max(0,mg-1);g<=mg;g++)gs.push(g);
    return '<div class="wn-sh-h"><span class="wn-big">📝</span><span class="wn-hi"><b class="wn-hn">Custom order</b><span class="wn-sm">Made to your hand (+10% attack'+(w.forge?', +20% with your clan forge':'')+'), carries your name, ready next year. Costs 50% more than shop stock.</span></span></div>'+
      '<div class="wn-chips">'+WN_TK.map(function(t){return '<button class="wn-chip'+(t===U.ot?' on':'')+'" data-wa="ot:'+t+'">'+WN_T[t].e+' '+WN_T[t].n+'</button>';}).join('')+'</div>'+
      '<div class="wn-chips">'+gs.map(function(g){return '<button class="wn-chip'+(g===U.og?' on':'')+'" style="--rc:'+WN_RC[g]+'" data-wa="og:'+g+'">'+WN_G[g].n+'</button>';}).join('')+'</div>'+
      '<div class="wn-acts">'+b('od','Order','pri',fmt(wnOrdPrice(U.ot,U.og))+' ryō')+'</div>'+b('x','Close','x');}
  return '';}
function wnScreen(){var U=WN_UI,tabs=wnTabs();if(!tabs.some(function(t){return t[0]===U.tab;}))U.tab='arm';var w=S.wn;
  var h='<div id="wn-root"><div class="wn-tabs">'+tabs.map(function(t){return '<button class="'+(t[0]===U.tab?'on':'')+'" data-wa="tab:'+t[0]+'">'+t[1]+'</button>';}).join('')+'</div>'+
    '<div class="wn-purse">💰 '+fmt(S.ryo)+' ryō'+((w.cm||0)?' · 🔷 '+w.cm+' chakra metal':'')+'</div>';
  h+=U.tab==='smith'?wnSmithH():U.tab==='forge'?wnForgeH():wnArmH();
  var sh=wnSheetH();if(sh)h+='<div class="wn-shade" data-wa="x"></div><div class="wn-sheet">'+sh+'</div>';
  return h+'</div>';}
function wnClick(a){var w=S.wn,U=WN_UI,p=a.split(':'),k=p[0],it=p[1]!=null&&/^-?\d+$/.test(p[1])?wnById(+p[1]):null,keep=false;
  switch(k){
   case 'tab':U.tab=p[1];U.sh=null;U.sc=0;break;
   case 'x':U.sh=null;break;
   case 'it':U.sh={k:'it',id:+p[1]};break;
   case 'eq':if(it){w.eq=it.id;wnSync();toast('Equipped '+it.n);}U.sh=null;break;
   case 'aw':w.eq=null;wnSync();U.sh=null;break;
   case 'rep':if(it&&wnRepair(it))toast('Repaired');break;
   case 'tune':U.sh={k:'it',id:+p[1],sub:'tune'};break;
   case 'tn':if(it){if(wnTune(it,p[2]))U.sh={k:'it',id:it.id};else toast((w.cm||0)<2?'You need 2 chakra metal':'Not enough ryō');}break;
   case 'gift':U.sh={k:'it',id:+p[1],sub:'gift'};break;
   case 'gv':var tg=wnGiftTargets()[+p[2]];if(it&&tg&&wnGift(it,tg)){toast('Given to '+tg.n);U.sh=null;}break;
   case 'sell':if(it&&wnSell(it)){toast('Sold for '+fmt(wnSellVal(it))+' ryō');U.sh=null;}break;
   case 'tl':var n=w.tl[p[1]]||0,ix=w.ts.indexOf(p[1]);if(ix>=0)w.ts.splice(ix,1);else if(!n)toast('You have none. The smith sells them.');else{if(w.ts.length>=2)toast('Put back '+WN_TL[w.ts.shift()].n);w.ts.push(p[1]);}break;
   case 'buy':U.sh={k:'buy',i:+p[1]};break;
   case 'b':if(wnBuy(+p[1])){toast('Bought');U.sh=null;}break;
   case 'btl':U.sh={k:'tl',t:p[1]};break;
   case 'bt':if(wnBuyTl(p[1]))toast('Bought 5 '+WN_TL[p[1]].n);break;
   case 'hag':var t=wnHaggle();toast(t);log('⚒️ '+t);break;
   case 'ord':U.sh={k:'ord'};break;
   case 'ot':U.ot=p[1];break;
   case 'og':U.og=+p[1];break;
   case 'od':if(wnOrder(U.ot,U.og)){toast('Ordered: ready next year');U.sh=null;}break;
   case 'cm':if(wnBuyCm())toast('+1 chakra metal');break;
   case 'bf':wnBuildForge();break;
   case 'fm':if(+p[1]<=(w.cm||0))U.fm=+p[1];else toast('You only have '+(w.cm||0)+' chakra metal');break;
   case 'ft':U.ft=p[1];break;
   case 'fn':U.fn=p[1];break;
   case 'forge':var f=wnForge(U.ft,U.fm,U.fn);if(f){toast('Forged: '+WN_G[f.g].n+' '+f.n);U.tab='arm';U.sh={k:'it',id:f.id};U.sc=0;}else toast((w.cm||0)<U.fm?'Not enough chakra metal':S.ryo<500?'Not enough ryō':'Your arsenal is full');break;
   default:keep=true;}
  if(!keep)wnRe();}
function wnBuildM(){return {title:'🗡️ Weapons & tools',html:wnScreen(),choices:[{text:'Close',fn:function(){WN_UI.sh=null;}}],
  bind:function(){var r=$('wn-root'),bx=$('mbox');if(!r)return;bx.classList.add('mn-wn');r.onclick=function(ev){var t=ev.target.closest&&ev.target.closest('[data-wa]');if(t)wnClick(t.getAttribute('data-wa'));};if(WN_UI.sc)bx.scrollTop=WN_UI.sc;}};}
function wnModal(){wnS();WN_UI.sh=null;WN_UI.sc=0;queueModal(wnBuildM());}
function wnShopModal(){WN_UI.tab='smith';wnModal();}
function wnRe(){save();if(HEADLESS||window.SL_AUTO)return;var bx=$('mbox');WN_UI.sc=bx?bx.scrollTop:0;modalQ.unshift(wnBuildM());nextModal();}
WNAPI.modal=wnModal;WNAPI.shopModal=wnShopModal;WNAPI.screen=wnScreen;WNAPI.click=wnClick;WNAPI.UI=WN_UI;WNAPI.sellIt=wnSell;WNAPI.buyCm=wnBuyCm;
