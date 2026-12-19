/* ---------- Tile wars (tilewar.js, v0.5.123+, tw* prefix, S.tw, api window.TW) ----------
   Tiku's master spec part 3 (Warring States only): wars are fought over real contested tiles of the 500-tile map (gmap.js).
   Part 1: clan wars start from Daimyō war contracts (rival bids, oathbreakers) or blood feuds; contested border tiles pulse on the map
   with War Momentum and morale; allied / vassal clans join both sides; your role scales with age and rank (kid on the front,
   frontline striker, war commander); every won clash pushes momentum and flips tiles live; wars end in a decisive battle against a
   real champion, where sparing or killing the rival heir changes history (saving Izuna keeps Madara loyal).
   Reads sengoku.js (window.WS) when present: WS.active, WS.rankName, WS.foe, WS.head, WS.rel. Map state stays in S.gw (gmap.js). */
var TW_AP=3,TW_MAXW=2;
var TW_TIERP={apex:9,kage:7,elite:5,normal:3};
var TW_CID={hagoromo:'clan_hagoromo',ishikawa:'ws_earth',byakuren:'ws_water',raikage:'ws_lightning',taki:'ws_taki'};
// canon war pacts of the Warring States: who comes to whose aid
var TW_PACT={uchiha:['hagoromo'],senju:['sarutobi','uzumaki'],hagoromo:['uchiha'],sarutobi:['senju'],uzumaki:['senju'],nara:['akimichi','yamanaka'],akimichi:['nara','yamanaka'],yamanaka:['nara','akimichi'],
 hyuga:['hatake'],hatake:['hyuga'],yuki:['hozuki'],hozuki:['yuki'],kaguya:[],chinoike:[],namikaze:['sarutobi']};
var TW_SEASON=['🌸 Spring','☀️ Summer','🍂 Autumn'];
var TW_DM={fire:'Fire Daimyō',earth:'Earth Daimyō',wind:'Wind Daimyō',lightning:'Lightning Daimyō',water:'Water Daimyō',rain:'Rain Daimyō',grass:'Grass Daimyō',falls:'Waterfall Daimyō',sound:'Rice Fields Daimyō',snow:'Snow Daimyō',hot:'Hot Water Daimyō',rivers:'Rivers Daimyō',waves:'Waves Daimyō',stone:'Stone Daimyō'};
function twS(){if(!S)return null;var t=S.tw;if(!t||typeof t!=='object')t=S.tw={};t.wars=t.wars||[];t.past=t.past||[];t.offers=t.offers||[];t.oath=t.oath||0;t.d=t.d||{};t.log=t.log||[];
  if(t.y!==curYear()){t.y=curYear();t.ap=TW_AP;}if(t.ap==null)t.ap=TW_AP;return t;}
function twWS(){try{return typeof gwWS==='function'&&gwWS();}catch(e){return false;}}
function twG(){gwBuild();return gwEnsure();}
function twCid(k){var c=GW_CL[k];return c&&c.id?c.id:(TW_CID[k]||null);}
function twCN(k){var n=gwClan(k).n;return curYear()<0?n.replace(/ \([^)]*(kage|Ame|village)[^)]*\)/i,''):n;}
function twTN(id){var t=GW.byId[id];if(!t)return '?';return curYear()<0&&t.lm&&t.lm.cap?t.n.replace(/gakure$/,'')+' heartland':t.n;} // no hidden villages before year 0
function twLog(w,t,c){var s=twS();(w?w.log:s.log).push({y:curYear(),t:t});if(w&&w.log.length>24)w.log.shift();if(!w&&s.log.length>24)s.log.shift();try{log(t,c||'info');}catch(e){}}
function twRole(){if(!S||!S.alive)return 'none';if(S.age<7)return 'none';if(S.age<15)return 'kid';var rn='';try{rn=window.WS&&WS.rankName?WS.rankName():'';}catch(e){}
  if(typeof khIsHead==='function'&&khIsHead())return 'head';if(S.age>=18&&/War Captain|Clan Heir|Clan Head/.test(rn))return 'cmd';if(S.age>=18&&(S.level||1)>=45&&!rn)return 'cmd';return 'striker';}
var TW_ROLE={none:['👶','Too young to fight'],kid:['🧒','Kid on the front (7–14)'],striker:['⚔️','Frontline striker'],cmd:['🎌','War captain'],head:['👑','Clan head · war commander']};
function twRoleName(){var r=twRole();try{if(window.WS&&WS.rankName&&twWS())return TW_ROLE[r][0]+' '+WS.rankName()+' · '+TW_ROLE[r][1];}catch(e){}return TW_ROLE[r][0]+' '+TW_ROLE[r][1];}
/* ----- sides, contested tiles, power ----- */
function twMine(){return gwMine();}
function twAllies(){var me=twMine(),L=[];Object.keys(GW_CL).forEach(function(k){if(k===me)return;var r=gwRel(k);if(r==='Ally'||r==='Vassal')L.push(k);});return L;}
function twOurSide(id){var o=gwOwner(id),me=twMine();if(o===me)return true;var r=gwRel(o);return r==='Ally'||r==='Vassal';}
function twContested(w){var B=gwBuild(),me=twMine(),foes=[w.foe].concat(w.fal||[]),ours={},theirs={};
  B.tiles.forEach(function(t){var o=gwOwner(t.id);if(foes.indexOf(o)<0)return;t.nb.forEach(function(n){var on=gwOwner(n);if(on===me||(w.al||[]).indexOf(on)>=0){theirs[t.id]=1;ours[n]=1;}});});
  if(!Object.keys(theirs).length){ // no shared border: an expedition to the foe tile nearest to our land
    var mine=B.tiles.filter(function(t){return gwOwner(t.id)===me;}),best=null,bd=1e18,from=null;
    B.tiles.forEach(function(t){if(gwOwner(t.id)!==w.foe)return;mine.forEach(function(m){var d=(m.cx-t.cx)*(m.cx-t.cx)+(m.cy-t.cy)*(m.cy-t.cy);if(d<bd){bd=d;best=t;from=m;}});});
    if(best){theirs[best.id]=1;w.exp=1;if(from)ours[from.id]=1;}}
  if(twFrozen())B.tiles.forEach(function(t){if(foes.indexOf(gwOwner(t.id))<0||theirs[t.id])return;if((t.ter==='river'||t.nb.some(function(n){return B.byId[n].ter==='river';}))&&t.nb.some(function(n){return B.byId[n].nb.some(function(m){var om=gwOwner(m);return om===me;});}))theirs[t.id]=1;});
  w.ct=Object.keys(theirs).filter(function(id){return !twIsSeat(id);}).slice(0,8);w.co=Object.keys(ours).filter(function(id){return !twIsSeat(id);}).slice(0,8);return w;}
function twPow(k){var c=gwClan(k),h=null;try{h=gwHead(k);}catch(e){}return TW_TIERP[(h&&h.tr)||c.tr]||3;}
function twSideP(w,us){var p=0;if(us){p=twPow(twMine())+(w.al||[]).reduce(function(a,k){return a+twPow(k)*0.5;},0)+Math.min(6,(S.level||1)/12);}else p=twPow(w.foe)+(w.fal||[]).reduce(function(a,k){return a+twPow(k)*0.5;},0);return p;}
function twWar(id){var s=twS();for(var i=0;i<s.wars.length;i++)if(s.wars[i].id===id)return s.wars[i];return null;}
function twAt(k){var s=twS();return s.wars.filter(function(w){return w.foe===k||(w.fal||[]).indexOf(k)>=0;})[0]||null;}
/* ----- starting a war ----- */
function twStart(foe,why,o){o=o||{};var s=twS(),g=twG(),me=twMine();if(!twWS()||foe===me||twAt(foe)||s.wars.length>=TW_MAXW)return null;
  var w={id:'w'+curYear()+'_'+foe+'_'+Math.floor(R()*1e4),foe:foe,why:why,y0:curYear(),mom:o.mom||50,mor:65,fm:65,al:[],fal:[],tk:0,ls:0,log:[],dm:o.dm||null,pay:o.pay||0,land:o.land||[],ops:0};
  twGwSet(foe,'War');try{var cid=twCid(foe);if(cid&&window.WS&&WS.rel)WS.rel(cid,-40);}catch(e){}
  // the foe's pact allies may join them; ours may join us
  (TW_PACT[foe]||[]).forEach(function(k){if(k!==me&&GW_CL[k]&&g.rel[k]!=='Ally'&&g.rel[k]!=='Vassal'&&R()<0.55){w.fal.push(k);twGwSet(k,'War');}});
  twAllies().forEach(function(k){if(k===foe||w.fal.indexOf(k)>=0)return;if(R()<(gwRel(k)==='Vassal'?0.8:0.35))w.al.push(k);});
  twContested(w);s.wars.push(w);
  var nm=twWarName(w);w.n=nm;twLog(w,'⚔️ '+nm+' begins. '+twWhyTxt(w),'bad');if(typeof tlAdd==='function')tlAdd('⚔️ '+nm+' began.','bad');
  try{if(typeof GWV!=='undefined')GWV.dirty=2;}catch(e){}return w;}
function twWarName(w){var f=twCN(w.foe),m=twCN(twMine());if(w.why==='contract')return 'The '+(TW_DM[w.dm]||'Daimyō')+'’s war on the '+f;if(w.why==='feud')return 'The '+m+'–'+f+' blood feud';if(w.why==='canon')return 'The '+m+'–'+f+' war';return 'The '+f+' invasion';}
function twWhyTxt(w){var f=twCN(w.foe);if(w.why==='contract')return 'The '+(TW_DM[w.dm]||'Daimyō')+' hired your clan for '+fmt(w.pay)+' ryō'+(w.land.length?' and the rights to '+w.land.length+' '+f+' tile'+(w.land.length>1?'s':''):'')+'. Breaking the contract brands you oathbreakers.';
  if(w.why==='feud')return 'Blood was spilled between your clans and the '+f+' now want it back with interest.';if(w.why==='canon')return 'The '+f+' and your clan have killed each other for generations.';return 'The '+f+' crossed your border.';}
/* ----- Daimyō war contracts ----- */
function twOffer(){var s=twS(),g=twG(),me=twMine(),B=gwBuild();if(s.wars.length>=TW_MAXW)return null;
  var near={};B.tiles.forEach(function(t){if(gwOwner(t.id)!==me)return;t.nb.forEach(function(n){var o=gwOwner(n);if(o!==me&&o!=='ruin'&&!twOurSide(n)&&!twAt(o)&&!/^_/.test(o))near[o]=(near[o]||0)+1;});});
  var foes=Object.keys(near);if(!foes.length)return null;var foe=pickA(foes),fn=gwClan(foe).nat||'fire',dms=Object.keys(TW_DM).filter(function(n){return n!==fn;}),dm=R()<0.5&&gwClan(me).nat&&gwClan(me).nat!==fn?gwClan(me).nat:pickA(dms);
  var pay=Math.round(({apex:40000,kage:28000,elite:18000,normal:10000}[gwClan(foe).tr]||10000)*(s.oath?0.5:1)*(0.8+R()*0.4)/100)*100;
  var land=B.tiles.filter(function(t){return gwOwner(t.id)===foe&&t.nb.some(function(n){return gwOwner(n)===me;});}).slice(0,1+Math.floor(R()*3)).map(function(t){return t.id;});
  var o={dm:dm,foe:foe,pay:pay,land:land,y:curYear()};
  // a rival bid: the foe's own Daimyō pays you to stay out
  if(TW_DM[fn]&&fn!==dm&&R()<0.5)o.rv={dm:fn,pay:Math.round(pay*0.45/100)*100};
  return o;}
function twOfferTxt(o){return 'The '+TW_DM[o.dm]+' offers '+fmt(o.pay)+' ryō'+(o.land.length?' and the rights to '+o.land.length+' '+twCN(o.foe)+' tile'+(o.land.length>1?'s':'')+' ('+o.land.map(function(id){return twTN(id);}).join(', ')+')':'')+' if your clan makes war on the '+twCN(o.foe)+'.'+(o.rv?' The '+TW_DM[o.rv.dm]+' bids '+fmt(o.rv.pay)+' ryō for you to stay out of it.':'')+(twS().oath?' (Your clan is known as oathbreakers: the money is halved.)':'');}
function twAccept(o){var s=twS();var w=twStart(o.foe,'contract',{dm:o.dm,pay:o.pay,land:o.land});if(!w)return null;w.con=1;var up=Math.round(o.pay*0.5);
  var cut=twRole()==='head'?up:Math.round(up*0.1);S.ryo=(S.ryo||0)+cut;twLog(w,'📜 Contract signed with the '+TW_DM[o.dm]+': half paid up front'+(cut?' (+'+fmt(cut)+' ryō to you)':'')+'.','good');return w;}
function twStayOut(o){var cut=twRole()==='head'?o.rv.pay:Math.round(o.rv.pay*0.1);S.ryo=(S.ryo||0)+cut;twLog(null,'💰 The '+TW_DM[o.rv.dm]+' paid your clan to stay out of the war on the '+twCN(o.foe)+(cut?' (+'+fmt(cut)+' ryō to you)':'')+'.','good');}
function twOfferModal(o){var head=twRole()==='head',ch=[];
  if(head){ch.push({text:'📜 Sign the contract: war on the '+twCN(o.foe),fn:function(){twAccept(o);}});if(o.rv)ch.push({text:'💰 Take the '+TW_DM[o.rv.dm]+'’s money and stay out',fn:function(){twStayOut(o);}});ch.push({text:'✋ Refuse both',fn:function(){twLog(null,'✋ You turned the '+TW_DM[o.dm]+' away.');}});}
  else if(S.age>=12){var dec=function(p){if(R()<p){twAccept(o);}else if(o.rv&&R()<0.6)twStayOut(o);else twLog(null,'The clan head turned the '+TW_DM[o.dm]+' away.');};
    ch.push({text:'🗣️ Speak for the war at the clan council',fn:function(){dec(0.8);}});ch.push({text:'🗣️ Speak against it',fn:function(){dec(0.25);}});ch.push({text:'🤐 Keep quiet',fn:function(){dec(0.55);}});}
  else{if(R()<0.55)twAccept(o);return;}
  queueModal({title:'📜 A Daimyō war contract',text:twOfferTxt(o)+(head?'':'\nThe clan head decides. You can speak at the council.'),choices:ch});}
function twBreak(w){var s=twS();s.oath++;var back=Math.round(w.pay*0.5),g=twG();if(twRole()==='head')S.ryo=Math.max(0,(S.ryo||0)-back);
  var nb=Object.keys(GW_CL).filter(function(k){return k!==twMine()&&g.rel[k]!=='War'&&gwClan(k).nat===gwClan(twMine()).nat;});for(var i=0;i<2&&nb.length;i++){var k=nb.splice(Math.floor(R()*nb.length),1)[0];twGwSet(k,(g.rel[k]==='Ally'||g.rel[k]==='Vassal')?'Truce':'Feud');}
  if(Array.isArray(S.titles)){if(S.titles.indexOf('Oathbreaker')<0)S.titles.push('Oathbreaker');}else S.titles=['Oathbreaker'];
  twLog(w,'💔 You broke the contract with the '+TW_DM[w.dm]+'. Your clan is branded oathbreakers: Daimyō pay half, and neighbours turn cold.','bad');}
/* ----- momentum & tiles ----- */
function twShift(w,d,why,id){if(!w||w.end)return 0;if(d>0&&why&&S.tw&&S.tw.cp&&S.tw.cp.tr&&S.tw.cp.tr.iron&&w._fx)d+=2;var m=d>0?twSupMul(w,id||w.ct[0]):1;d=Math.round(d*m);w.mom=clamp(w.mom+d,0,100);if(why)twLog(w,(d>=0?'📈 ':'📉 ')+why+' (momentum '+(d>=0?'+':'')+d+' → '+Math.round(w.mom)+')',d>=0?'good':'bad');twCheck(w,id);return d;}
function twTake(w,id,why){var t=GW.byId[id];if(!t)return;gwFlip(id,twMine(),why||'war');w.tk++;twLog(w,'🏴 '+twTN(id)+' falls to your clan. It flies the '+twCN(twMine())+' crest now.','good');twContested(w);}
function twLose(w,id,why){var t=GW.byId[id];if(!t)return;gwFlip(id,w.foe,why||'war');w.ls++;twLog(w,'🏳️ The '+twCN(w.foe)+' took '+twTN(id)+'.','bad');twContested(w);}
function twCheck(w,id){if(w.end)return;if(w.mom>=72&&w.ct.length){var tgt=id&&w.ct.indexOf(id)>=0?id:pickA(w.ct);twTake(w,tgt);w.mom=58;}
  else if(w.mom<=28&&w.co.length){var c=w.co.filter(function(x){return gwOwner(x)===twMine();});if(c.length){twLose(w,pickA(c));}w.mom=42;}}
/* ----- enemies ----- */
function twFoeRk(k){return {apex:'S',kage:'A',elite:'B',normal:'C'}[gwClan(k).tr]||'C';}
function twEnemy(k,o){o=o||{};var cid=twCid(k),en=null;try{if(window.WS&&WS.foe&&cid)en=WS.foe(cid,!!o.young);}catch(e){en=null;}
  if(!en){var rk=o.rk||(o.young?'D':twFoeRk(k)),opt={minAge:o.young?6:16,allowKage:false};if(o.young)opt.maxAge=15;if(gwClan(k).id)opt.clan=gwClan(k).id;try{en=canonEnemy(rk,opt);}catch(e){en=genEnemy(rk,opt);}}
  if(o.lv)en.lv=Math.max(1,en.lv+o.lv);if(o.young&&en.lv>S.level+6)en.lv=S.level+ri(0,5);return en;}
function twFight(w,o){var en=o.enemy||twEnemy(w.foe,o),t=o.tile?GW.byId[o.tile]:null,epn=twEpName(),hes=false;
  if(epn&&!en.canon&&!en.cid&&(en.lv||1)<(S.level||1)-3&&R()<0.3){if(R()<0.5){twLog(w,'🏷️ '+en.name+' recognised the "'+epn+'" and fled before the fight.','good');try{o.done('win',en);}catch(e){}return en;}hes=true;}
  (TW_API.fight||fight)({kind:o.kind||'mission',rank:o.rank||rankOfLevel(en.lv),title:o.title+' — '+en.name,enemy:en,lethal:!!o.lethal,spar:!!o.spar,deathChance:o.dc||0.03,deathCause:o.cause||('Fell in the '+w.n),tw:{w:w.id,tile:o.tile||null,foe:w.foe,atk:!!o.atk,hes:hes?epn:null},
    onEnd:function(res){w._fx=res==='win';try{o.done(res,en);}catch(e){if(window.SL_DEBUG)throw e;}w._fx=false;try{twEpCheck();}catch(e){}try{save();}catch(e){}}});return en;}
/* ----- operations by role ----- */
var TW_OPS={
 patrol:{r:['kid'],e:'🏞️',n:'River patrol',d:'Watch the river crossings with the other kids. A small fight, small gains.'},
 ambush:{r:['kid'],e:'🌿',n:'Border ambush',d:'Hide in the reeds and jump an enemy scout. Dangerous for a child.'},
 protect:{r:['kid'],e:'🛡️',n:'Protect your siblings',d:'Stay close to the youngest of your clan when the enemy comes.'},
 clash:{r:['striker','cmd','head'],e:'⚔️',n:'Vanguard clash',d:'Duel one of their real champions in front of both lines.'},
 sabotage:{r:['striker','cmd'],e:'🔥',n:'Supply / camp sabotage',d:'Burn their stores at night. Their morale drops.'},
 assassin:{r:['striker','cmd'],e:'🗡️',n:'Assassinate their heir or an elder',d:'The highest risk and the biggest swing. Killing an heir makes it a blood feud.'},
 defend:{r:['striker','cmd','head','kid'],e:'🏯',n:'Defend the compound',d:'Hold your home when they push. Only when the momentum is against you.'},
 invade:{r:['cmd','head'],e:'🗺️',n:'Invade a border tile',d:'Pick a contested tile and lead the attack. Win and it flips at once.'},
 tactic:{r:['cmd','head'],e:'🎌',n:'Choose a tactic',d:'Blitz, night raid or attrition for this season.'},
 allies:{r:['head'],e:'📯',n:'Call allies and vassals',d:'Ask clans on your side to send warriors.'},
 talk:{r:['head'],e:'🕊️',n:'Negotiate',d:'Ceasefire, tribute or vassalage.'}};
function twCanOp(w,op){var s=twS(),O=TW_OPS[op],r=twRole();if(!O)return 'Unknown';if(!S.alive)return 'Not alive';if(w.end)return 'This war is over';if(O.r.indexOf(r)<0)return {kid:'Not for kids',striker:'Needs a War Captain or the clan head',cmd:'Only the clan head',head:'Not for the clan head',none:'Too young'}[r]||'Not your role';
  if(op!=='talk'&&s.ap<=0)return 'No war actions left this year';if(op==='defend'&&w.mom>=50)return 'Only when the war goes against you (momentum under 50)';if(op==='invade'&&!w.ct.length)return 'No contested tile';
  if(op==='allies'&&w.callY===curYear())return 'You already called for help this year';if(op==='talk'&&w.talkY===curYear())return 'Envoys already went this year';if(op==='protect'&&w.protY===curYear())return 'Already done this year';return '';}
function twOp(id,op,arg){var w=twWar(id),why=w?twCanOp(w,op):'No war';if(why){toast(why);return false;}var s=twS();if(op!=='talk')s.ap--;w.ops++;var season=TW_SEASON[Math.min(2,TW_AP-1-s.ap)]||'';
  var F=TW_OPF[op];F(w,arg,season);return true;}
var TW_OPF={
 patrol:function(w,a,se){twFight(w,{young:true,title:se+' river patrol',spar:true,done:function(r){if(r==='win'){twShift(w,4,'You chased an enemy scout off the river crossing');twD('patrol');}else twLog(w,'The enemy kids drove your patrol off the crossing.');}});},
 ambush:function(w,a,se){twFight(w,{young:true,lv:3,title:se+' border ambush',lethal:true,dc:0.02,done:function(r){if(r==='win'){twShift(w,7,'Your ambush in the reeds caught an enemy scout');twD('ambush');twD('kills');}else twShift(w,-3,'The ambush failed and you ran home bleeding');}});},
 protect:function(w,a,se){w.protY=curYear();twProtect(w,se);},
 clash:function(w,a,se){var champ=twChamp(w,false);twFight(w,{enemy:champ,title:se+' vanguard clash',lethal:true,dc:0.04,tile:w.ct[0],done:function(r,en){if(r==='win'){twShift(w,10,'You beat '+en.name+' in front of both lines',w.ct[0]);twD('duels');twD('kills');w.fm=clamp(w.fm-8,0,100);}else if(r==='flee')twShift(w,-3,'You pulled back from '+en.name);else twShift(w,-6,en.name+' beat you in the vanguard clash');}});},
 sabotage:function(w,a,se){var sp=twSpyIn(w.foe);twFight(w,{lv:-3,title:se+' night sabotage',done:function(r){if(r==='win'||(sp&&R()<0.3)){w.fm=clamp(w.fm-12,0,100);twShift(w,8,'You burned the '+twCN(w.foe)+' stores'+(sp?' (your agent showed the way)':''));twD('sab');}else twShift(w,-2,'The guards saw your fire too early');}});},
 assassin:function(w,a,se){var h=twHeir(w.foe),sp=twSpyIn(w.foe);twFight(w,{enemy:h.en,lv:sp?-4:0,title:se+' assassination: '+h.en.name,lethal:true,dc:0.06,done:function(r,en){if(r==='win')twAssassinWon(w,h,en);else twShift(w,-5,'The assassination of '+en.name+' failed');}});},
 defend:function(w,a,se){twFight(w,{young:S.age<15,lv:twWall()*-1,title:se+' defend the compound',lethal:S.age>=15,done:function(r){if(r==='win'){twShift(w,8,'You held the compound gate');w.hold=curYear();twD('def');}else twShift(w,-4,'They broke through the outer wall');}});},
 invade:function(w,a,se){if(a)return twInvade(w,a,se);queueModal({title:'🗺️ Which tile do you invade?',text:'Contested '+twCN(w.foe)+' tiles. '+twTileHint(w),choices:w.ct.slice(0,6).map(function(id){return {text:twTileLbl(w,id),fn:function(){twInvade(w,id,se);}};})});},
 tactic:function(w,a,se){if(a)return twTactic(w,a,se);queueModal({title:'🎌 Tactic for the '+se.replace(/^\S+ /,'').toLowerCase(),text:'Blitz: a big swing either way. Night raid: better with an agent in their land. Attrition: 2,000 ryō from the war chest, slow but sure.',choices:[{text:'⚡ Blitz',fn:function(){twTactic(w,'blitz',se);}},{text:'🌙 Night raid',fn:function(){twTactic(w,'night',se);}},{text:'⏳ Attrition',fn:function(){twTactic(w,'attr',se);}}]});},
 allies:function(w){w.callY=curYear();var g=twG(),c=twAllies().filter(function(k){return k!==w.foe&&w.al.indexOf(k)<0&&w.fal.indexOf(k)<0;}),j=[];c.forEach(function(k){if(R()<(gwRel(k)==='Vassal'?0.85:0.45)){w.al.push(k);j.push(twCN(k));}});
   if(j.length)twShift(w,4*j.length,'Your call was answered: the '+j.join(', ')+' joined the war');else twLog(w,'📯 You called for help. Nobody came'+(c.length?'':' (you have no allies or vassals: make some on the map with 🤝 Diplomacy)')+'.');twContested(w);},
 talk:function(w,a){if(a)return twTalk(w,a);var ch=[{text:'🕊️ Ceasefire (truce)',fn:function(){twTalk(w,'cease');}}];if(w.mom>=60)ch.push({text:'💰 Demand tribute and peace',fn:function(){twTalk(w,'trib');}});if(w.mom>=75)ch.push({text:'🙇 Demand vassalage',fn:function(){twTalk(w,'vas');}});ch.push({text:'Keep fighting',fn:function(){}});
   queueModal({title:'🕊️ Envoys to the '+twCN(w.foe),text:'Momentum '+Math.round(w.mom)+'/100. Tribute needs 60, vassalage 75.'+(w.con?' You are under a Daimyō contract: a ceasefire before victory breaks it.':''),choices:ch});}};
function twD(k,n){var s=twS();s.d[k]=(s.d[k]||0)+(n||1);}
function twSpyIn(k){if(twNatIn(k))return true;var g=twG(),y=curYear();return Object.keys(g.spy||{}).some(function(id){return g.spy[id]>=y-4&&gwOwner(id)===k;});}
function twInvade(w,id,se){var t=GW.byId[id];if(!t||w.ct.indexOf(id)<0)return;twFight(w,{atk:1,lv:Math.round(gwGarrison(id)/3)-1,title:se+' invasion of '+twTN(id),lethal:true,dc:0.04,tile:id,done:function(r,en){if(r==='win'){twD('kills');twShift(w,6,'Your attack broke the '+twTN(id)+' garrison under '+en.name,id);if(gwOwner(id)!==twMine())twTake(w,id);w.mom=Math.max(w.mom,55);}else twShift(w,-7,'Your attack on '+twTN(id)+' was thrown back');}});}
function twTactic(w,k,se){var adv=twSideP(w,true)-twSideP(w,false);
  if(k==='blitz'){var p=clamp(0.5+adv*0.04,0.15,0.85);if(R()<p)twShift(w,15,se+' blitz smashed their line');else twShift(w,-12,se+' blitz ran into a trap');}
  else if(k==='night'){var sp=twSpyIn(w.foe);if(R()<(sp?0.85:0.55))twShift(w,10,se+' night raid'+(sp?' (your agent opened the gate)':'')+' hit them in their sleep');else twShift(w,-5,se+' night raid was spotted');}
  else{if((S.ryo||0)<2000){toast('Attrition needs 2,000 ryō');twS().ap++;return;}S.ryo-=2000;w.fm=clamp(w.fm-8,0,100);twShift(w,6,se+' attrition wore them down');}}
function twTalk(w,k){w.talkY=curYear();var g=twG(),f=twCN(w.foe);
  if(k==='cease'){var p=clamp(0.35+(w.mom-50)/100+(w.fm<40?0.2:0),0.1,0.9);if(R()<p){if(w.con&&w.mom<72)twBreak(w);twEnd(w,'peace');}else twLog(w,'🕊️ The '+f+' sent your envoys back.');}
  else if(k==='trib'){if(R()<clamp(0.3+(w.mom-60)/50,0.2,0.9)){var amt=Math.round(TW_TIERP[gwClan(w.foe).tr]*1500/100)*100;S.ryo=(S.ryo||0)+(twRole()==='head'?amt:0);twLog(w,'💰 The '+f+' pay '+fmt(amt)+' ryō in tribute for peace.','good');twEnd(w,'won');}else twLog(w,'The '+f+' refuse to pay. Not yet.');}
  else if(k==='vas'){if(R()<clamp(0.25+(w.mom-75)/40,0.2,0.85)){twEnd(w,'won');twGwSet(w.foe,'Vassal');twLog(w,'🙇 The '+f+' swear vassalage to your clan.','good');}else twLog(w,'The '+f+' would rather die than kneel.');}}
/* ----- champions & heirs (real canon names) ----- */
var TW_CANON_CH={uchiha:[['char_madara_uchiha','Madara Uchiha'],['char_izuna_uchiha','Izuna Uchiha'],['char_tajima_uchiha','Tajima Uchiha'],['char_hikaku_uchiha','Hikaku Uchiha']],senju:[['char_hashirama_senju','Hashirama Senju'],['char_tobirama_senju','Tobirama Senju'],['char_butsuma_senju','Butsuma Senju'],['char_toka_senju','Tōka Senju']],uzumaki:[['char_ashina_uzumaki','Ashina Uzumaki']],sarutobi:[['char_sasuke_sarutobi','Sasuke Sarutobi']],taki:[['char_kakuzu','Kakuzu']]};
var TW_HEIR={uchiha:[['char_izuna_uchiha','Izuna Uchiha'],['char_madara_uchiha','Madara Uchiha']],senju:[['char_tobirama_senju','Tobirama Senju'],['char_hashirama_senju','Hashirama Senju']]};
function twCanonEn(id,n,rk){var y=curYear(),c=(D.chars||[]).filter(function(x){return x.id===id;})[0],age=c&&typeof charAgeIn==='function'?charAgeIn(c,y):(TL[id]?y-TL[id][0]:25);var en=null;
  try{if(typeof stEnemy==='function')en=stEnemy(n,id,rk);}catch(e){en=null;}if(!en){en=genEnemy(rk,{});en.name=n;}en.name=n;en.canon=id;en.lv=Math.max(5,Math.min(en.lv,8+age*3));return en;}
function twLiveCanon(L){var y=curYear();return (L||[]).filter(function(p){return TL[p[0]]&&canonAlive(p[0],y)&&!(S.killed&&S.killed[p[0]]!=null)&&y-TL[p[0]][0]>=12;});}
function twChamp(w,big){var L=twLiveCanon(TW_CANON_CH[w.foe]);if(L.length){var p=big?L[0]:pickA(L);return twCanonEn(p[0],p[1],big?'S':twFoeRk(w.foe));}return twEnemy(w.foe,{lv:big?6:0,rk:big?(twFoeRk(w.foe)==='C'?'B':twFoeRk(w.foe)):null});}
function twHeir(k){var L=twLiveCanon(TW_HEIR[k]);if(L.length)return {id:L[0][0],n:L[0][1],en:twCanonEn(L[0][0],L[0][1],'A'),heir:1};var en=twEnemy(k,{lv:2});return {id:(typeof en.canon==='string'?en.canon:en.cid)||null,n:en.name,en:en,heir:R()<0.5};}
function twAssassinWon(w,h,en){twD('ass');var nm=en.name;
  queueModal({title:'🗡️ '+nm+' is at your mercy',text:nm+' lies beaten at your feet. '+(h.heir?'The '+twCN(w.foe)+' heir. Killing them makes this a blood feud for generations. Sparing them might change everything.':'An elder of the '+twCN(w.foe)+'.'),choices:[
   {text:'🩸 Kill '+nm,fn:function(){twKillHeir(w,h,nm);}},{text:'🕊️ Spare '+nm,fn:function(){twSpareHeir(w,h,nm);}}]});}
function twKillHeir(w,h,nm){twD('kills');if(h.id){try{if(typeof ksKill==='function')ksKill(h.id,nm);else{S.killed=S.killed||{};S.killed[h.id]=curYear();}}catch(e){S.killed=S.killed||{};S.killed[h.id]=curYear();}}
  w.fm=clamp(w.fm-15,0,100);twShift(w,15,'You killed '+nm);if(h.heir){w.why='feud';w.n=twWarName(w);w.blood=1;twS().blood=twS().blood||{};twS().blood[w.foe]=curYear();twLog(w,'🩸 The '+twCN(w.foe)+' swear a blood feud for '+nm+'. It will not end with this war.','bad');}
  if(h.id==='char_izuna_uchiha'){twS().izuna='killed';twLog(w,'Madara Uchiha will never forgive the one who killed his brother.','bad');}}
function twSpareHeir(w,h,nm){var s=twS();twShift(w,5,'You spared '+nm+'; their warriors lose heart');if(h.id){s.spared=s.spared||{};s.spared[h.id]=curYear();}
  if(h.id==='char_izuna_uchiha'){s.izuna='spared';twBond(TW_M,15);if(typeof stSave==='function')stSave('char_izuna_uchiha');twLog(w,'🕊️ You spared Izuna Uchiha. If he lives, Madara has a reason to stay loyal to a peace.','good');}}
/* ----- protect your siblings (Kawarama / Itama for Senju) ----- */
function twProtect(w,se){var y=curYear(),sib=[['char_kawarama_senju','Kawarama Senju'],['char_itama_senju','Itama Senju']].filter(function(p){return S.clan==='clan_senju'&&TL[p[0]]&&canonAlive(p[0],y)&&TL[p[0]][1]-y<=1&&!(S.saved&&S.saved[p[0]]);})[0];
  if(sib){try{S.ws=S.ws||{};S.ws.svT=S.ws.svT||{};S.ws.svT[sib[0]]=1;}catch(e){}var nm=sib[1];
    twFight(w,{young:true,lv:4,title:se+' an Uchiha squad corners '+nm,lethal:true,dc:0.03,done:function(r,en){if(r==='win'){if(typeof stSave==='function')stSave(sib[0]);twD('saves');twShift(w,5,'You saved '+nm+' from '+en.name);if(typeof tlAdd==='function')tlAdd('🛡️ Saved '+nm+' in the war.','good');queueModal({title:'🛡️ '+nm+' lives',text:'You stood between '+nm+' and the Uchiha blade. In the old story '+nm.split(' ')[0]+' died on this battlefield. Not in yours.',choices:[{text:'Continue'}]});}
      else{twLog(w,'💔 You could not save '+nm+'.','bad');S.trauma=(S.trauma||0)+10;}}});return;}
  var kin=(S.fam||[]).filter(function(f){return f&&f.alive!==false&&(f.sib||/sibling|brother|sister/i.test(f.role||''))&&(f.age||0)<S.age;});
  if(kin.length&&R()<0.5){var k=pickA(kin);twFight(w,{young:true,title:se+' an enemy scout goes for '+(k.name||'your little sibling'),spar:true,done:function(r){if(r==='win'){twD('saves');twShift(w,3,'You kept '+(k.name||'your sibling')+' safe');}else twLog(w,(k.name||'Your sibling')+' got hurt in the raid.','bad');}});return;}
  w.mor=clamp(w.mor+5,0,100);twD('saves');twLog(w,'🛡️ You kept the youngest children of your clan safe through the '+se.replace(/^\S+ /,'').toLowerCase()+'. Morale +5.','good');}
/* ----- decisive battle & the end of a war ----- */
function twDecisive(w){if(w.dec||w.end)return;w.dec=1;var tile=(w.mom>=50?w.ct[0]:w.co[0])||w.ct[0]||w.co[0],t=tile&&GW.byId[tile],where=t?twTN(tile):'the border';w.dt=tile;var r=twRole();
  if(r==='kid'||r==='none'){var adv=twSideP(w,true)-twSideP(w,false)+(w.mom-50)/8,win=R()<clamp(0.5+adv*0.05,0.1,0.9);queueModal({title:'⚔️ The decisive battle at '+where,text:'The grown-ups of your clan marched out to settle the war with the '+twCN(w.foe)+'. You waited at the compound with the other children.\n'+(win?'They came home singing.':'Fewer came home than left.'),choices:[{text:'Continue',fn:function(){twEnd(w,win?'won':'lost');}}]});return;}
  var ch=twChamp(w,true);queueModal({title:'⚔️ The decisive battle at '+where,text:'Both clans meet at '+where+' to end it. '+ch.name+' steps out of the '+twCN(w.foe)+' ranks and calls for you.\nWin, and the war is yours. Lose, and your clan pays.',choices:[
   {text:'⚔️ Face '+ch.name,fn:function(){twFight(w,{enemy:ch,title:'Decisive battle at '+where,lethal:true,dc:0.06,tile:tile,done:function(res,en){if(res==='win'){twD('duels');twD('dec');twEnd(w,'won',en);}else twEnd(w,'lost',en);}});}},
   {text:'🎌 Command from the rear',fn:function(){var adv=twSideP(w,true)-twSideP(w,false)+(w.mom-50)/8;twEnd(w,R()<clamp(0.5+adv*0.05,0.1,0.9)?'won':'lost');}}]});}
function twEnd(w,res,champ){if(w.end)return;var s=twS(),g=twG(),f=twCN(w.foe);w.end=res;w.ye=curYear();
  if(res==='won'){var take=w.ct.slice(0,2).concat((w.land||[]).filter(function(id){return gwOwner(id)===w.foe;}));take.forEach(function(id){if(gwOwner(id)!==twMine())twTake(w,id,'victory');});
    if(w.con){var rest=w.pay-Math.round(w.pay*0.5),cut=twRole()==='head'?rest:Math.round(rest*0.1);S.ryo=(S.ryo||0)+cut;twLog(w,'📜 The '+TW_DM[w.dm]+' pays the rest of the contract'+(cut?' (+'+fmt(cut)+' ryō to you)':'')+'.','good');}
    if(g.rel[w.foe]!=='Vassal')twGwSet(w.foe,w.blood?'Feud':'Truce');twLog(w,'🏆 '+w.n+' is won. The '+f+' pull back'+(take.length?' and give up '+take.length+' tile'+(take.length>1?'s':''):'')+'.','good');S.rep=(S.rep||0)+5;
    var ccid=champ?(typeof champ.canon==='string'?champ.canon:champ.cid):null;if(ccid&&TW_HEIR[w.foe]&&TW_HEIR[w.foe].some(function(p){return p[0]===ccid;}))twAssassinWon(w,{id:ccid,n:champ.name,heir:1},champ);}
  else if(res==='lost'){var lose=w.co.filter(function(id){return gwOwner(id)===twMine();}).slice(0,2);lose.forEach(function(id){twLose(w,id,'defeat');});var rep=Math.min(S.ryo||0,Math.round(TW_TIERP[gwClan(w.foe).tr]*800));if(twRole()==='head'&&rep)S.ryo-=rep;
    twGwSet(w.foe,w.blood?'Feud':'Truce');twLog(w,'🏳️ '+w.n+' is lost. Your clan gives up '+lose.length+' tile'+(lose.length===1?'':'s')+(twRole()==='head'&&rep?' and pays '+fmt(rep)+' ryō':'')+'.','bad');}
  else{twGwSet(w.foe,w.blood?'Feud':'Truce');twLog(w,'🕊️ '+w.n+' ends in a ceasefire.');}
  (w.fal||[]).forEach(function(k){if(g.rel[k]==='War')twGwSet(k,'Truce');});
  if(typeof tlAdd==='function')tlAdd((res==='won'?'🏆 Won ':res==='lost'?'🏳️ Lost ':'🕊️ Ended ')+w.n+'.',res==='won'?'good':res==='lost'?'bad':'info');
  twAfterEnd(w,res);s.wars=s.wars.filter(function(x){return x!==w;});s.past.push({n:w.n,foe:w.foe,y0:w.y0,y1:curYear(),res:res,tk:w.tk,ls:w.ls,dt:w.dt||null});if(s.past.length>20)s.past.shift();try{GWV.dirty=2;}catch(e){}}
/* ----- the yearly war turn ----- */
function twYear(){if(!S||!S.alive)return;var s=twS();if(!twWS()){if(s.wars.length&&curYear()>=0){s.wars.slice().forEach(function(w){twEnd(w,'peace');});twLog(null,'🍃 The clans lay down their arms: the age of hidden villages begins and the old clan wars end.');}return;}gwBuild();var g=twG(),me=twMine();
  // canon: the Senju and the Uchiha are always at war in the Warring States
  if(!s.canon&&(me==='senju'||me==='uchiha')&&curYear()<-1){s.canon=1;twStart(me==='senju'?'uchiha':'senju','canon',{});}
  s.wars.slice().forEach(function(w){if(w.end)return;twContested(w);var drift=(twSideP(w,true)-twSideP(w,false))*1.2+(w.mor-w.fm)/12+(R()-0.5)*10;drift=twDrift(w,drift);
    if(w.hold===curYear()-1&&drift<0)drift=0;if(drift<0)drift*=Math.max(0.4,1-twWall()*0.12);w.mom=clamp(w.mom+drift,0,100);twCheck(w);w.fm=clamp(w.fm+ri(-3,4),5,100);w.mor=clamp(w.mor+ri(-3,3)+twMorY(w),5,100);
    if(w.mom<=15&&!w.end){var hm=twHome();if(hm&&gwBuild().byId[hm].nb.some(function(n){var o=gwOwner(n);return o===w.foe||(w.fal||[]).indexOf(o)>=0;}))twDefSiege(w);}if(w.end)return;var age=curYear()-w.y0;if((age>=2&&(Math.abs(w.mom-50)>=22||Math.abs(w.tk-w.ls)>=2))||age>=5)twDecisive(w);});
  twWinter();
  try{twRiverYear();}catch(e){if(window.SL_DEBUG)throw e;}
  try{twCpYear();twNetYear();twEpCheck();}catch(e){if(window.SL_DEBUG)throw e;}
  // blood feuds boil over
  Object.keys(g.rel).forEach(function(k){if(g.rel[k]==='Feud'&&!twAt(k)&&GW_CL[k]&&R()<0.18)twStart(k,'feud',{mom:(twSpyIn(k)||twNatIn(k)||(twS().warn&&twS().warn[k]>=curYear()-1))?55:47});});
  // Daimyō contracts
  if(S.age>=6&&s.wars.length<TW_MAXW&&R()<(s.oath?0.25:0.4)){var o=twOffer();if(o)twOfferModal(o);}}
var _twAge=ageUp;ageUp=function(){var a=S&&S.age;var r=_twAge.apply(this,arguments);if(S&&S.alive&&S.age!==a){try{twYear();}catch(e){if(window.SL_DEBUG)throw e;}}return r;};
/* a won map raid on a war foe pushes that war */
if(typeof gwRaid==='function'){var _twRaid=gwRaid;gwRaid=function(id){var o=gwOwner(id),w=twAt(o),f=GW_API.fight,b=twG().rel[o],sync=function(){try{var a=twG().rel[o];if(a&&a!==b){b=a;twGwSet(o,a);}}catch(e){}};
  var wrapF=function(spec){spec.tw=spec.tw||{tile:id,foe:o,atk:1};var d=spec.onEnd;spec.onEnd=function(res){d(res);sync();if(w&&res==='win')twShift(w,6,'Your raid took '+twTN(id));};(f||fight)(spec);};GW_API.fight=wrapF;try{return _twRaid.apply(this,arguments);}finally{sync();if(f)GW_API.fight=f;else delete GW_API.fight;}};GW_API.raid=gwRaid;}
/* ----- the War tab in the Warring States ----- */
function twBar(v,c1,c2){v=clamp(Math.round(v),0,100);return '<div class="tw-bar"><i style="width:'+v+'%;background:'+(c1||'#c9a24a')+'"></i><b>'+v+'</b></div>';}
function twHTML(){var s=twS(),r=twRole(),h='<h2>⚔️ Clan wars</h2><div class="card"><div><b>'+esc(twRoleName())+'</b></div><div class="muted">War actions left this year: <b>'+s.ap+'</b>/'+TW_AP+' · '+(TW_SEASON[Math.min(2,TW_AP-s.ap)]||'❄️ Winter')+(s.oath?' · 💔 Oathbreakers':'')+'</div></div>';
  if(!s.wars.length)h+='<div class="card muted">No clan war right now. Daimyō send contracts, and a feud (from a raid or a killed heir) can boil over into war. Your clan’s border is on the 🗺️ map.</div>';
  s.wars.forEach(function(w){var f=twCN(w.foe);h+='<div class="card tw-war"><b>'+esc(w.n)+'</b> <span class="muted">since year '+w.y0+'</span><div class="muted">'+esc(twWhyTxt(w))+'</div>'+
    '<div class="tw-l"><span>War momentum</span>'+twBar(w.mom)+'</div><div class="tw-l"><span>Our morale</span>'+twBar(w.mor,'#5aa06a')+'</div><div class="tw-l"><span>'+esc(f)+' morale</span>'+twBar(w.fm,'#b3262a')+'</div>'+
    '<div class="muted" style="font-size:12px">72 = you take a contested tile · 28 = you lose one · tiles taken '+w.tk+' / lost '+w.ls+'</div>'+
    '<div class="muted">Our side: '+esc([twCN(twMine())].concat(w.al.map(twCN)).join(', '))+'<br>Their side: '+esc([f].concat(w.fal.map(twCN)).join(', '))+'</div>'+
    '<div class="muted">Contested: '+(w.ct.length?w.ct.map(function(id){return esc(twTileLbl(w,id));}).join(', '):'none')+(w.exp?' (expedition: no shared border)':'')+'</div>'+twWarExtra(w)+
    act('tw','map|'+w.id,'🗺️ Show the front on the map','Contested tiles pulse red');
    h+=twSiegeHTML(w);
    Object.keys(TW_OPS).forEach(function(k){var O=TW_OPS[k];if(O.r.indexOf(r)<0)return;var b=twCanOp(w,k);h+=act('tw','op|'+w.id+'|'+k,O.e+' '+O.n,b?esc(b):esc(O.d)+(k==='talk'?'':' · 1 war action'),!!b);});
    var L=w.log.slice(-5).reverse();if(L.length)h+='<div class="tw-log">'+L.map(function(e){return '<div>Year '+e.y+': '+esc(e.t)+'</div>';}).join('')+'</div>';h+='</div>';});
  h+=twRvHTML()+twExtraHTML();
  if(s.past.length)h+='<h3>Past clan wars</h3>'+s.past.slice(-6).reverse().map(function(p){return '<div class="muted">'+p.y0+'–'+p.y1+': '+esc(p.n)+' · '+({won:'🏆 won',lost:'🏳️ lost',peace:'🕊️ ceasefire'}[p.res]||p.res)+'</div>';}).join('');
  var L2=s.log.slice(-4).reverse();if(L2.length)h+='<h3>Recent</h3>'+L2.map(function(e){return '<div class="muted">Year '+e.y+': '+esc(e.t)+'</div>';}).join('');return h;}
function twAct(g){var p=String(g).split('|');if(p[0]==='op')twOp(p[1],p[2],p[3]);else if(p[0]==='map'){var w=twWar(p[1]);if(w&&typeof gwOpen==='function'){gwOpen(w.ct[0]||null);return;}}else if(TW_ACTX[p[0]])TW_ACTX[p[0]](p);
  if(!modalOn&&typeof nextModal==='function')nextModal();try{save();}catch(e){}render();}
var TW_ACTX={};
if(typeof wtHTML==='function'){var _twHTML=wtHTML;wtHTML=function(){if(twWS())return twHTML();return _twHTML.apply(this,arguments);};}
if(typeof wtShowTab==='function'){var _twShow=wtShowTab;wtShowTab=function(){if(twWS())return !!(S&&S.alive&&S.age>=7);return _twShow.apply(this,arguments);};}
var _twRender=render;render=function(){var r=_twRender.apply(this,arguments);if(HEADLESS||!S||tab!=='war'||!twWS())return r;try{Array.prototype.forEach.call($('main').querySelectorAll('[data-a="tw"]'),function(el){el.onclick=function(){twAct(el.getAttribute('data-g'));};});}catch(e){if(window.SL_DEBUG)throw e;}return r;};
/* the map's tile sheet shows the war on contested tiles */
if(typeof gwSheet==='function'){var _twSheet=gwSheet;gwSheet=function(){var r=_twSheet.apply(this,arguments);try{var el=document.getElementById('gw-sheet'),id=GWV.sel;if(!el||!id||!S)return r;var add=twWS()?twSheetHTML(id):twHistHTML(id);if(!add)return r;
  var acts=el.querySelector&&el.querySelector('.gw-acts');if(acts&&acts.insertAdjacentHTML)acts.insertAdjacentHTML('beforebegin',add);else el.innerHTML+=add;
  Array.prototype.forEach.call(el.querySelectorAll('[data-twg]'),function(b){b.onclick=function(){var a=b.getAttribute('data-twg');if(a==='tab'){gwClose(true);tab='war';setTab();render();}else if(TW_SHEETX[a])TW_SHEETX[a](id,b);};});}catch(e){if(window.SL_DEBUG)throw e;}return r;};}
var TW_SHEETX={};
function twSheetHTML(id){var s=twS(),h='',o=gwOwner(id);s.wars.forEach(function(w){if(w.ct.indexOf(id)<0&&w.co.indexOf(id)<0)return;h+='<div class="gw-row"><span>⚔️ '+esc(w.n)+'</span><span>Momentum '+Math.round(w.mom)+' · morale '+Math.round(w.mor)+' vs '+Math.round(w.fm)+'</span></div>'+twBar(w.mom)+'<button class="gw-b" data-twg="tab" style="width:100%;margin:4px 0">⚔️ Open the war</button>';});return h+twSheetExtra(id);}
var TW_CSS='.tw-bar{position:relative;height:14px;background:#2a2520;border-radius:7px;overflow:hidden;flex:1;margin-left:8px}.tw-bar i{position:absolute;left:0;top:0;bottom:0;border-radius:7px}.tw-bar b{position:absolute;right:6px;top:-1px;font-size:11px;color:#fff;text-shadow:0 0 3px #000}'+
 '.tw-l{display:flex;align-items:center;margin:5px 0;font-size:13px}.tw-l>span{width:38%}.tw-log{margin-top:6px;font-size:12px;color:var(--muted,#aaa);border-top:1px solid #3a332a;padding-top:4px}';
(function(){if(typeof document==='undefined'||!document.createElement||HEADLESS)return;try{var st=document.createElement('style');st.textContent=TW_CSS;document.head.appendChild(st);}catch(e){}})();
/* ===== part 2: terrain bonuses, seasons, supply lines, battle scars, tile history (approved ideas 1-5) ===== */
// terrain: fighting on a tile that suits you makes you stronger (+12% attack, +8% defence); the enemy gets the same on their ground
var TW_TERB=12,TW_TERD=8;
function twNatOf(k){var c=gwClan(k);return c.nat||null;}
function twFitsMe(ter){if(!S)return false;var nat=libNatures?libNatures():[S.nature],land=twNatOf(twMine()),kg=S.kg||{},cl=S.clan;
  switch(ter){case 'forest':return cl==='clan_senju'||!!kg.kg_wood_release||!!kg.kg_mokuton||land==='fire';case 'mountain':return nat.indexOf('earth')>=0||land==='earth'||land==='stone';
   case 'desert':return nat.indexOf('wind')>=0||land==='wind';case 'mist':return nat.indexOf('water')>=0||land==='water'||land==='uzu'||land==='waves';
   case 'snow':return cl==='clan_yuki'||!!kg.kg_ice_release||land==='snow';case 'rain':return nat.indexOf('water')>=0||land==='rain';case 'river':return nat.indexOf('water')>=0||land==='rivers';}return false;}
function twFitsFoe(ter,k){var c=gwClan(k),land=c.nat,id=c.id;switch(ter){case 'forest':return id==='clan_senju'||land==='fire';case 'mountain':return land==='earth'||land==='stone';case 'desert':return land==='wind';
   case 'mist':return land==='water'||land==='uzu'||land==='waves';case 'snow':return id==='clan_yuki'||land==='snow';case 'rain':return land==='rain';case 'river':return land==='rivers'||id==='clan_hozuki';}return false;}
function twTerNote(id,foe){var t=GW.byId[id];if(!t)return '';var T=GW_TER[t.ter]||['',''],me=twFitsMe(t.ter),fe=foe&&twFitsFoe(t.ter,foe);return T[0]+' '+T[1]+(me&&fe?': both sides know this ground':me?': your ground (+'+TW_TERB+'%)':fe?': their ground (they +'+TW_TERB+'%)':': neutral ground');}
var _twNC=newCombat;newCombat=function(spec){var c=_twNC.apply(this,arguments);try{var tw=spec&&spec.tw;if(tw&&tw.tile&&GW&&GW.byId[tw.tile]&&curYear()<0){var t=GW.byId[tw.tile],T=GW_TER[t.ter]||['',''],foe=tw.foe||gwOwner(tw.tile);
  if(twFitsMe(t.ter)){c.p.mods.push({k:'atk',v:TW_TERB,t:99,n:T[1]+' ground',fight:1});c.p.mods.push({k:'def',v:TW_TERD,t:99,n:T[1]+' ground',fight:1});c.log.push(T[0]+' '+T[1]+': you know this ground (+'+TW_TERB+'% attack).');}
  if(foe&&twFitsFoe(t.ter,foe)){c.e.mods.push({k:'atk',v:TW_TERB,t:99,n:T[1]+' ground',fight:1});c.e.mods.push({k:'def',v:TW_TERD,t:99,n:T[1]+' ground',fight:1});c.log.push(T[0]+' '+T[1]+': the '+twCN(foe)+' fight on their own ground.');}
  if(tw.hes){c.e.mods.push({k:'atk',v:-15,t:99,n:'Hesitates',fight:1});c.log.push('🏷️ '+c.e.name+' hesitates: they know you as "'+tw.hes+'".');}
  if(t.ter==='river'&&tw.atk){c.p.mods.push({k:'dodge',v:-8,t:99,n:'River crossing',fight:1});c.log.push('🏞️ Wading across the river slows you.');}}}catch(e){if(window.SL_DEBUG)throw e;}return c;};
try{if(window.combatAPI)combatAPI.newCombat=newCombat;}catch(e){}
// seasons: three campaign seasons a year (one per war action); winter (the year's turn) slows armies; a harsh winter freezes the rivers into new crossings
function twFrozen(){var s=S&&S.tw;return !!(s&&s.frz===curYear());}
function twWinter(){var s=twS();if(R()<0.33){s.frz=curYear();twLog(null,'❄️ A harsh winter: the rivers froze solid. This year they are new crossings for raids and invasions.');}}
if(typeof gwBorder==='function'){var _twBor=gwBorder;gwBorder=function(id){if(_twBor.apply(this,arguments))return true;try{if(curYear()<0&&twFrozen()){var t=gwBuild().byId[id];if(t.ter==='river'||t.nb.some(function(n){return GW.byId[n].ter==='river';}))return t.nb.some(function(n){return GW.byId[n].nb.some(function(m){return gwSide(m);});});}}catch(e){}return false;};}
// supply lines: the further a contested tile is from your clan seat (walking only through your side's tiles), the weaker the push
function twHome(){var me=twMine(),g=gwBuild();if(g.seat&&g.seat[me]&&gwOwner(g.seat[me])===me)return g.seat[me];var t=g.tiles.filter(function(q){return gwOwner(q.id)===me;})[0];return t?t.id:null;}
function twDist(id){var h=twHome();if(!h)return 99;var g=gwBuild(),seen={},q=[[h,0]];seen[h]=1;while(q.length){var c=q.shift(),t=g.byId[c[0]];if(t.nb.indexOf(id)>=0||c[0]===id)return c[1]+1;t.nb.forEach(function(n){if(!seen[n]&&twOurSide(n)){seen[n]=1;q.push([n,c[1]+1]);}});}return 99;}
function twSupply(id){var d=twDist(id);return d>=99?['cut','✂️ Supply cut',0.5,-8]:d>6?['far','🐎 Long supply line',0.75,-4]:['ok','📦 Supplied',1,0];}
function twSupMul(w,id){return id?twSupply(id)[2]:1;}
function twMorY(w){var worst=0;(w.ct||[]).slice(0,4).forEach(function(id){worst=Math.min(worst,twSupply(id)[3]);});if(worst<0)twLog(w,'🐎 Long supply lines wear your warriors down (morale '+worst+').','bad');return worst;}
function twDrift(w,d){if(d>0&&w.ct.length)d*=twSupMul(w,w.ct[0]);return d*0.5;} // the yearly drift happens in winter: half speed
function twTileHint(w){var sup=w.ct.map(twSupply).filter(function(x){return x[0]!=='ok';}).length;return 'Your ground fights for you, theirs for them.'+(sup?' Far tiles push less (supply).':'')+(twFrozen()?' ❄️ The rivers are frozen.':'');}
function twTileLbl(w,id){var t=GW.byId[id],sp=twSupply(id);return twTerNote(id,w.foe)+' · '+twTN(id)+(sp[0]!=='ok'?' · '+sp[1]:'');}
function twWarExtra(w){var h='<div class="muted" style="font-size:12px">';w.ct.slice(0,4).forEach(function(id){h+='<div>'+esc(twTN(id))+': '+esc(twTerNote(id,w.foe))+' · '+twSupply(id)[1]+'</div>';});if(twFrozen())h+='<div>❄️ Harsh winter: frozen rivers are new crossings this year.</div>';return h+'</div>';}
// battle scars: a decisive battle leaves its mark on the map for good
function twScar(id,n){var g=twG();g.scar=g.scar||{};if(!id||g.scar[id])return;g.scar[id]={n:n,y:curYear()};try{GWV.dirty=2;}catch(e){}}
function twAfterEnd(w,res){if(w.dt&&w.dec)twScar(w.dt,'Battlefield of the '+w.n.replace(/^The /,''));}
if(typeof gwPaint==='function'){var _twPaint=gwPaint;gwPaint=function(ctx,dpr,W,H,s,ox,oy,now,mode){var r=_twPaint.apply(this,arguments);try{var sc=S&&S.gw&&S.gw.scar;if(mode==='static'&&sc){ctx.setTransform(dpr,0,0,dpr,0,0);var z=s/(GWV.fit||1);
  Object.keys(sc).forEach(function(id){var t=GW.byId[id];if(!t)return;var x=t.cx*s+ox,y=t.cy*s+oy;if(x<-40||y<-40||x>W+40||y>H+40)return;ctx.font=Math.round(Math.min(20,10+z*2))+'px sans-serif';ctx.textAlign='center';ctx.fillText('⚔️',x+10,y-8);
   if(z>2.4){ctx.font='italic 700 11px Georgia,serif';ctx.lineWidth=3;ctx.strokeStyle='rgba(12,8,4,.9)';ctx.strokeText(sc[id].n,x,y+18);ctx.fillStyle='#ff9a8a';ctx.fillText(sc[id].n,x,y+18);}});}}catch(e){}return r;};}
// tile history: who held each tile, and when
if(typeof gwFlip==='function'){var _twFlip=gwFlip;gwFlip=function(id,to,why){var g=gwEnsure(),from=gwOwner(id);var r=_twFlip.apply(this,arguments);try{if(from!==to){g.hist=g.hist||{};var L=g.hist[id]=g.hist[id]||[];L.push([curYear(),from,to,why||'raid']);if(L.length>10)L.shift();}}catch(e){}return r;};}
var TW_WHY={raid:'raid',war:'war',victory:'won in war',defeat:'lost in war'};
function twHistHTML(id){var g=S&&S.gw||{},L=(g.hist&&g.hist[id])||[],t=GW.byId[id],sc=g.scar&&g.scar[id];if(!L.length&&!sc)return '';
  var h='<div class="gw-row"><span>📜 Tile history</span><span style="text-align:right">'+(t&&t.dc?'Old lands of the '+esc(gwClan(t.dc).n):'');
  L.slice(-4).forEach(function(e){h+='<br>Year '+e[0]+': '+esc(gwClan(e[2]).n)+' ('+esc(TW_WHY[e[3]]||e[3])+')';});return h+'</span></div>'+(sc?'<div class="gw-row"><span>⚔️ Battle scar</span><span>'+esc(sc.n)+', year '+sc.y+'</span></div>':'');}
function twSheetExtra(id){var h='';try{if(twWS()&&GW.byId[id]&&twIsSeat(id)){var ow=gwOwner(id),wz=twAt(ow);h+='<div class="gw-row"><span>🏯 Clan compound</span><span>'+esc(twCN(ow))+' seat · falls only to a siege</span></div>';if(wz)h+='<button class="gw-b" data-twg="tab" style="width:100%;margin:4px 0">🏯 Siege it from the War tab</button>';}if(twWS()&&GW.byId[id]){var t=GW.byId[id];h+='<div class="gw-row"><span>Fight here</span><span>'+esc(twTerNote(id,gwOwner(id)))+'</span></div>';}h+=twHistHTML(id);}catch(e){}return h;}
/* ===== part 5 (Tiku, Dec 19): clan compounds & sieges =====
   Every clan's seat tile (GW.seat) is its compound. It never falls to raids or momentum: only a siege takes it, and only the
   strongest fight there: their top champion and their clan head against you (your clan's other champions settle the rest by power).
   Win and the clan falls: absorb it (its tiles and people join you), make it a vassal, or scatter it (tiles yours, the clan is gone).
   Your own compound can be besieged when a war goes badly; walls and sealed walls help. S.tw.fall {clanKey:{y,how,by}} */
var TW_SIEGE_LV=35;
function twSeat(k){var g=gwBuild();if(k===twMine())return twHome();var id=g.seat&&g.seat[k];return id&&gwOwner(id)===k?id:null;}
function twIsSeat(id){var g=gwBuild(),o=gwOwner(id);return !!(g.seat&&g.seat[o]===id)||(o===twMine()&&twHome()===id);}
function twFallen(k){return !!(S&&S.tw&&S.tw.fall&&S.tw.fall[k]);}
function twSiegeWhy(w){if(!w||w.end)return 'No war';if(!S.alive)return 'Not alive';var id=twSeat(w.foe);if(!id)return 'Their compound is not on the map';if(S.age<16)return 'Only the strongest fight at a compound (16+)';
  if((S.level||1)<TW_SIEGE_LV&&twRole()!=='head')return 'Only the strongest fight at a compound (LV '+TW_SIEGE_LV+'+ or clan head)';if(twS().ap<=0)return 'No war actions left this year';
  var near=gwBuild().byId[id].nb.some(function(n){return twOurSide(n);});if(!near&&w.mom<80)return 'Take a tile next to their compound first (or momentum 80+)';if(w.sgY===curYear())return 'One siege a year';return '';}
function twSiegeChamp(k){var L=twLiveCanon(TW_CANON_CH[k]),hd=null;try{hd=gwHead(k);}catch(e){}var hid=hd&&hd.id;
  var champ=L.filter(function(p){return p[0]!==hid;})[0];var c=champ?twCanonEn(champ[0],champ[1],twFoeRk(k)==='S'?'S':'A'):twEnemy(k,{lv:5,rk:twFoeRk(k)==='C'?'B':'A'});
  var h=hid&&TL[hid]?twCanonEn(hid,hd.n,'S'):twEnemy(k,{lv:8,rk:'S'});if(hd&&hd.n&&!hid)h.name=hd.n;h.lv+=3+(TW_TIERP[gwClan(k).tr]||3)-3;return [c,h];}
function twSiege(wid){var w=twWar(wid),why=twSiegeWhy(w);if(why){toast(why);return false;}var s=twS(),k=w.foe,id=twSeat(k),f=twCN(k),E=twSiegeChamp(k);s.ap--;w.sgY=curYear();
  // the other champions of both clans settle their duels by power
  var adv=twSideP(w,true)-twSideP(w,false)+(w.mom-50)/10,ours=R()<clamp(0.5+adv*0.05,0.15,0.85);
  twLog(w,'🏯 Siege of the '+f+' compound at '+twTN(id)+'. Only the strongest go in. '+(ours?'Your clan\u2019s champions won their duels.':'Their champions won the outer duels: it is all on you.'),ours?'good':'bad');
  var steps=ours?[E[1]]:[E[0],E[1]],i=0;
  var next=function(){if(i>=steps.length){twD('dec');twD('duels');twClanFalls(w,k);return;}var en=steps[i];
    twFight(w,{enemy:en,title:(i===steps.length-1?'🏯 The clan head: ':'🏯 Compound champion: ')+'siege of the '+f,lethal:true,dc:0.08,tile:id,atk:1,cause:'Killed storming the '+f+' compound',done:function(r){if(r==='win'){i++;next();}else{twShift(w,-15,'The siege of the '+f+' compound failed');w.fm=clamp(w.fm+10,0,100);}}});};
  next();return true;}
function twClanFalls(w,k){var f=twCN(k),hd=null;try{hd=gwHead(k);}catch(e){}
  queueModal({title:'🏯 The '+f+' compound has fallen',text:(hd&&hd.n?hd.n+' is beaten. ':'')+'The '+f+' clan is broken. What happens to them now is your call.',choices:[
   {text:'🫂 Absorb them: their land and people join your clan',fn:function(){twFall(w,k,'absorb');}},
   {text:'🙇 Make them your vassals',fn:function(){twFall(w,k,'vassal');}},
   {text:'🔥 Scatter them: take their land, end the clan',fn:function(){twFall(w,k,'scatter');}}]});}
function twFall(w,k,how){var s=twS(),me=twMine(),f=twCN(k),n=0;s.fall=s.fall||{};
  if(how!=='vassal'){gwBuild().tiles.forEach(function(t){if(gwOwner(t.id)===k){gwFlip(t.id,me,how==='absorb'?'absorbed':'conquest');n++;}});}
  if(how==='vassal'){twEnd(w,'won');twGwSet(k,'Vassal');}else{w.ct=[];w.co=[];twEnd(w,'won');twGwSet(k,'Truce');}
  s.fall[k]={y:curYear(),how:how,by:me};try{twLoot(k,how);}catch(e){if(window.SL_DEBUG)throw e;}twScar(twSeat(k)||gwBuild().seat[k],'Fall of the '+f+' compound');
  var cid=twCid(k);try{if(cid&&typeof cdpSet==='function')cdpSet(cid,how==='vassal'?'vassal':'truce',{oath:true});if(how==='absorb'&&cid&&S.cdp&&S.cdp.fus&&!S.cdp.fus.some(function(x){return x.c===cid;}))S.cdp.fus.push({c:cid,k:'absorb',a:0,y:curYear()});}catch(e){}
  S.titles=S.titles||[];var t='Breaker of the '+f;if(S.titles.indexOf(t)<0)S.titles.push(t);S.rep=(S.rep||0)+10;
  twLog(null,{absorb:'🫂 The '+f+' clan is absorbed: '+n+' tiles and its people now fly your crest.',vassal:'🙇 The '+f+' clan kneels as your vassal.',scatter:'🔥 The '+f+' clan is scattered. '+n+' tiles are yours; the survivors flee to other lands.'}[how],'good');
  if(typeof tlAdd==='function')tlAdd('🏯 Took the '+f+' compound ('+how+').','good');try{GWV.dirty=2;}catch(e){}}
/* siege spoils (Tiku): the fallen clan's heir, its heirloom weapon, scrolls, eyes and treasury */
var TW_EYE={uchiha:'kg_sharingan',hyuga:'kg_byakugan'};
function twLoot(k,how){var f=twCN(k),cid=twCid(k),L=[];
  // the heir: a captive, or a hostage who keeps the vassal clan honest
  try{var h=twHeir(k);if(h&&h.n&&!(h.id&&S.killed&&S.killed[h.id]!=null)){if(!Array.isArray(S.captives))S.captives=[];var hid=h.id||('tw_'+k+'_heir');if(!S.captives.some(function(c){return c.id===hid;})){
    S.captives.push({id:hid,cid:h.id||null,name:h.n,title:(how==='scatter'?'Captured heir':'Hostage heir')+' of the '+f,v:null,y:curYear(),tw:k,trust:0,acts:0});L.push('👤 '+h.n+', heir of the '+f+(how==='scatter'?', is your prisoner':', lives in your compound as a hostage'));}}}catch(e){}
  // the clan heirloom weapon
  try{var hk=null;if(typeof WN_U!=='undefined')Object.keys(WN_U).forEach(function(x){if(!hk&&cid&&WN_U[x].cl===cid)hk=x;});if(hk&&typeof wnGiveU==='function'){var it=wnGiveU(hk,{why:'spoils of the '+f+' compound'},true);if(it)L.push('🗡️ The '+f+' heirloom: '+WN_U[hk].n);}}catch(e){}
  // scrolls: up to two of the clan's jutsu
  try{var C=cid&&CLAN[cid],got=[];if(C&&typeof tcMakeCopy==='function'){var pool=[];C.nodes.forEach(function(n){if(n.type==='passive'||(n.branch||'').indexOf('mangekyo')===0||'BA'.indexOf(n.rank||'')<0)return;var r=n.requirements||{};if((r.kekkei_genkai||[]).length||r.kg)return;(n.technique_ids||[]).forEach(function(t){if(D.techs[t]&&pool.indexOf(t)<0)pool.push(t);});});
    for(var i=0;i<2&&pool.length;i++){var t=pool.splice(Math.floor(R()*pool.length),1)[0],nd=tcMakeCopy(t);if(nd&&!S.learned[nd.id]){S.learned[nd.id]=1;got.push(D.techs[t].n);}}}
    if(got.length)L.push('📜 Clan scrolls: you learned '+got.join(' and '));}catch(e){}
  // eyes from the fallen
  try{var kg=TW_EYE[k];if(kg&&typeof eyJarAdd==='function'){var n=1+(R()<0.4?1:0);for(var j=0;j<n;j++)eyJarAdd(kg,'a fallen '+f+' warrior',{lv:2});L.push('🫙 '+n+' jar'+(n>1?'s':'')+' of '+(kg==='kg_sharingan'?'Sharingan':'Byakugan')+' eyes from their dead');}}catch(e){}
  // the clan treasury
  var ry={apex:30000,kage:20000,elite:12000,normal:6000}[gwClan(k).tr]||6000;S.ryo=(S.ryo||0)+ry;L.push('💰 '+fmt(ry)+' ryō from the clan treasury');
  twS().loot=twS().loot||[];twS().loot.push({k:k,y:curYear(),l:L});
  queueModal({title:'🎁 Spoils of the '+f+' compound',text:L.join('\n'),choices:[{text:'Continue'}]});L.forEach(function(x){twLog(null,x,'good');});return L;}
// your own compound can be besieged
function twDefSiege(w){var s=twS(),f=twCN(w.foe),id=twHome();if(!id||w.dsY===curYear())return;w.dsY=curYear();var wall=twWall();
  if(S.age<16){var p=clamp(0.35+wall*0.1+(w.mor-w.fm)/200,0.1,0.85);queueModal({title:'🏯 The '+f+' storm your compound',text:'The strongest '+f+' warriors break into the compound. The grown-ups send you to hide with the other children.',choices:[{text:'Hide and wait',fn:function(){if(R()<p){w.mom=45;twLog(w,'🏯 Your clan held the compound'+(wall?' behind its walls':'')+'.','good');}else twMyFall(w);}}]});return;}
  var E=twSiegeChamp(w.foe),en=E[1];en.lv=Math.max(1,en.lv-wall*2);
  queueModal({title:'🏯 The '+f+' besiege your compound',text:'Only the strongest come: '+en.name+' leads them over '+(wall?'your walls (level '+wall+')':'the fences')+'. If the compound falls, your clan falls with it.',choices:[{text:'⚔️ Face '+en.name+' at the gate',fn:function(){
    twFight(w,{enemy:en,title:'🏯 Defend the compound against '+en.name,lethal:true,dc:0.06,tile:id,cause:'Killed defending the clan compound',done:function(r){if(r==='win'){twD('def');w.mom=50;w.fm=clamp(w.fm-15,0,100);twLog(w,'🏯 You threw '+en.name+' back from the compound gate.','good');}else if(R()<0.35+wall*0.12){w.mom=35;twLog(w,'🏯 You fell, but the walls held. The compound stands.','info');}else twMyFall(w);}});}}]});}
function twMyFall(w){var s=twS(),me=twMine(),f=twCN(w.foe),n=0;gwBuild().tiles.forEach(function(t){if(gwOwner(t.id)===me){gwFlip(t.id,w.foe,'conquest');n++;}});
  s.fell={y:curYear(),by:w.foe};w.co=[];w.ct=[];twEnd(w,'lost');twGwSet(w.foe,'Feud');twScar(gwBuild().seat[me]||null,'Fall of the '+twCN(me)+' compound');S.happiness=Math.max(0,(S.happiness||50)-30);S.trauma=(S.trauma||0)+20;
  twLog(null,'🔥 The '+f+' took your clan compound. '+n+' tiles are lost; your clan is scattered. You survive, and you remember.','bad');if(typeof tlAdd==='function')tlAdd('🔥 Your clan compound fell to the '+f+'.','bad');}
// compounds never fall to raids or momentum
if(typeof gwCanRaid==='function'){var _twCR=gwCanRaid;gwCanRaid=function(id){var r=_twCR.apply(this,arguments);if(r&&/Your clan holds|allies|Warring States|Not alive/.test(r))return r;try{if(curYear()<0&&twIsSeat(id))return 'A clan compound only falls to a siege (⚔️ War tab)';}catch(e){}return r;};GW_API.canRaid=gwCanRaid;}
function twSiegeHTML(w){var id=twSeat(w.foe);if(!id)return '';var b=twSiegeWhy(w);return act('tw','siege|'+w.id,'🏯 Besiege the '+esc(twCN(w.foe))+' compound ('+esc(twTN(id))+')',b?esc(b):'Only the strongest: beat their champion and clan head, and the clan falls · 1 war action',!!b);}
TW_ACTX.siege=function(p){twSiege(p[1]);};
/* ===== part 4: clan compound economy (homeguard), region-by-region spy network, battlefield epithets ===== */
var TW_WALL=[0,3000,8000,20000],TW_SEAL=15000,TW_UPK=800;
var TW_TR={silk:['🧵','Silk road',5000,900,'Ryō every year'],iron:['⛓️','Iron trade',5000,600,'Ryō, and every won war fight pushes 2 more'],med:['🌿','Medicine trade',5000,500,'Ryō, and +3 morale in every war each year']};
function twCp(){var s=twS();s.cp=s.cp||{w:0,seal:0,tr:{}};s.cp.tr=s.cp.tr||{};return s.cp;}
function twWall(){var c=S&&S.tw&&S.tw.cp;return c?(c.w||0)+(c.seal?2:0):0;}
function twCpCan(k){if(!twWS())return 'Only in the Warring States';if(twRole()!=='head')return 'Only the clan head runs the compound';var c=twCp();
  if(k==='wall'){if(c.w>=3)return 'Walls at the highest level';return (S.ryo||0)<TW_WALL[c.w+1]?'Needs '+fmt(TW_WALL[c.w+1])+' ryō':'';}
  if(k==='seal'){if(c.seal)return 'Already sealed';if(c.w<1)return 'Build stone walls first';var cost=S.clan==='clan_uzumaki'?Math.round(TW_SEAL/2):TW_SEAL;return (S.ryo||0)<cost?'Needs '+fmt(cost)+' ryō':'';}
  var T=TW_TR[k];if(T){if(c.tr[k])return 'Already trading';return (S.ryo||0)<T[2]?'Needs '+fmt(T[2])+' ryō':'';}return 'Unknown';}
function twCpAct(k){var why=twCpCan(k);if(why){toast(why);return false;}var c=twCp();
  if(k==='wall'){S.ryo-=TW_WALL[c.w+1];c.w++;twLog(null,'🧱 The compound walls are now level '+c.w+'. Defending home is easier, and enemy pushes hurt less.','good');}
  else if(k==='seal'){var cost=S.clan==='clan_uzumaki'?Math.round(TW_SEAL/2):TW_SEAL;S.ryo-=cost;c.seal=1;twLog(null,'🧿 Sealing tags are worked into every wall stone. The compound counts as two wall levels stronger.','good');}
  else{var T=TW_TR[k];S.ryo-=T[2];c.tr[k]=curYear();twLog(null,T[0]+' Your clan opened the '+T[1].toLowerCase()+'.','good');}return true;}
function twCpYear(){var s=twS(),c=twCp(),head=twRole()==='head',inc=0,cut=[];
  Object.keys(c.tr).forEach(function(k){var T=TW_TR[k];if(!T)return;if(s.wars.length&&R()<0.15*s.wars.length){cut.push(T[1]);return;}inc+=T[3];});
  if(head&&inc){S.ryo=(S.ryo||0)+inc;}if(cut.length)twLog(null,'✂️ Enemy raiders cut your '+cut.join(' and ').toLowerCase()+' this year.','bad');
  if(c.tr.med)s.wars.forEach(function(w){w.mor=clamp(w.mor+3,0,100);});
  if(head&&s.wars.length){var up=TW_UPK*s.wars.length;if((S.ryo||0)>=up){S.ryo-=up;}else{s.wars.forEach(function(w){w.mor=clamp(w.mor-10,0,100);});twLog(null,'💸 The war chest is empty: your warriors go hungry (morale −10).','bad');}}
  if(head&&inc)twLog(null,'💰 Clan trade brought in '+fmt(inc)+' ryō'+(s.wars.length?' (war upkeep '+fmt(TW_UPK*s.wars.length)+')':'')+'.');}
function twCpHTML(){var c=twCp(),head=twRole()==='head',h='<h3>🏯 Compound & homeguard</h3><div class="card"><div class="muted">Walls level '+c.w+'/3'+(c.seal?' · 🧿 sealed':'')+' · trade: '+(Object.keys(c.tr).map(function(k){return TW_TR[k][0]+' '+TW_TR[k][1];}).join(', ')||'none')+' · war upkeep '+fmt(TW_UPK)+' ryō per war a year</div>';
  if(!head)return h+'<div class="muted">The clan head runs the compound.</div></div>';
  h+=act('tw','cp|wall','🧱 '+(c.w?'Raise':'Build')+' the walls',twCpCan('wall')||('Level '+(c.w+1)+' · '+fmt(TW_WALL[c.w+1]||0)+' ryō · stronger defence, softer enemy pushes'),!!twCpCan('wall'));
  h+=act('tw','cp|seal','🧿 Seal-reinforced walls',twCpCan('seal')||(fmt(S.clan==='clan_uzumaki'?TW_SEAL/2:TW_SEAL)+' ryō · counts as two more wall levels'),!!twCpCan('seal'));
  Object.keys(TW_TR).forEach(function(k){var T=TW_TR[k];h+=act('tw','cp|'+k,T[0]+' '+T[1],twCpCan(k)||(fmt(T[2])+' ryō · '+T[4]+' (+'+T[3]+'/year, raiders may cut it in war)'),!!twCpCan(k));});return h+'</div>';}
TW_ACTX.cp=function(p){twCpAct(p[1]);};TW_ACTX.spy=function(p){twSpyNat(p[1]);};
// spy network, region by region: your map agents (🕵️ on any tile) grouped by land
function twNet(){var g=twG(),y=curYear(),n={};Object.keys(g.spy||{}).forEach(function(id){if(g.spy[id]<y-4)return;var t=GW.byId[id];if(t)n[t.nat]=(n[t.nat]||0)+1;});return n;}
function twNatIn(k){var c=gwClan(k);return c.nat?(twNet()[c.nat]||0)>0:false;}
function twSpyNat(nat){var me=twMine(),L=gwBuild().tiles.filter(function(t){return t.nat===nat&&gwOwner(t.id)!==me&&!(twG().spy[t.id]>=curYear()-4);});if(!L.length){toast('No tile left for an agent there');return;}gwSpy(pickA(L).id);}
function twNetYear(){var net=twNet(),s=twS();Object.keys(net).forEach(function(nat){if(R()>0.35)return;var foes=Object.keys(GW_CL).filter(function(k){return gwClan(k).nat===nat&&k!==twMine();});if(!foes.length)return;var k=pickA(foes),r=gwRel(k),N=GW_NAT[nat];
  if(r==='War'||r==='Feud'){s.warn=s.warn||{};s.warn[k]=curYear();twLog(null,'🕵️ '+N.n+': your agents warn that the '+twCN(k)+' are gathering for an attack. If they come, you are ready.');}
  else twLog(null,'🕵️ '+N.n+': your agents report the '+twCN(k)+' are '+pickA(['quiet this year','hiring ronin','arguing over their heir','short of rice','sharpening blades','talking to a Daimyō'])+'.');});}
function twNetHTML(){var net=twNet(),y=curYear(),h='<h3>🕵️ Spy network</h3><div class="card"><div class="muted">Agents planted on map tiles report from their land: early war warnings (you start defensive wars ahead), easier night raids, sabotage and assassinations. An agent serves 5 years, 100 ryō.</div>';
  var lands=Object.keys(GW_NAT).filter(function(n){return n!==(gwClan(twMine()).nat);});h+='<div class="muted">'+(Object.keys(net).length?Object.keys(net).map(function(n){return GW_NAT[n].k+' '+esc(GW_NAT[n].n)+': '+net[n];}).join(' · '):'No agents yet.')+'</div>';
  if(S.age>=14&&(S.ryo||0)>=100){var opts=lands.filter(function(n){return !net[n];});if(opts.length)h+='<div class="muted" style="margin-top:6px">🕵️ Plant an agent (100 ryō):</div><div>'+opts.map(function(n){return '<button class="chip actchip" data-a="tw" data-g="spy|'+n+'">'+GW_NAT[n].k+' '+esc(GW_NAT[n].n.replace(/^Land of (the )?/,''))+'</button>';}).join(' ')+'</div>';}return h+'</div>';}
// battlefield epithets: feared names earned by deeds; weaker enemies hesitate or flee
function twEpCands(){var d=twS().d||{},me=gwClan(twMine()),land=GW_NAT[me.nat||'fire']||GW_NAT.fire,f=S.sex==='f',L=[];
  if((d.duels||0)>=5)L.push(['duel',(gwClan(twMine()).nat==='fire'?'Demon of the Naka':'Demon of '+land.n.replace(/^Land of /,''))]);
  if((d.kills||0)>=12)L.push(['kill',f?'Bloody Princess':'Crimson Reaper of '+land.n.replace(/^Land of /,'')]);
  if((d.ass||0)>=2)L.push(['ass','Shadow of the '+land.n.replace(/^Land of /,'')]);
  if((d.saves||0)>=3)L.push(['save','Shield of the '+me.n.replace(/ \(.*\)$/,'')]);
  if((d.sab||0)>=3)L.push(['sab','Night Firebrand']);if((d.dec||0)>=2)L.push(['dec','Breaker of Lines']);if((d.def||0)>=3)L.push(['def','The Unbroken Gate']);
  if(S.clan==='clan_namikaze'&&(d.duels||0)+(d.ambush||0)>=4)L.push(['nz','The Pale Gale\u2019s Heir']);return L;}
function twEpCheck(){if(!S||!S.alive||!twWS())return;var s=twS();s.ep=s.ep||[];twEpCands().forEach(function(e){if(s.ep.some(function(x){return x[0]===e[0];}))return;s.ep.push([e[0],e[1],curYear()]);S.titles=S.titles||[];if(S.titles.indexOf(e[1])<0)S.titles.push(e[1]);
  if(typeof tlAdd==='function')tlAdd('🏷️ Earned the battlefield name "'+e[1]+'".','good');queueModal({title:'🏷️ "'+e[1]+'"',text:'Enemy warriors have started calling you "'+e[1]+'". Weaker squads now hesitate when they see you, and some run before the first blade is drawn.',choices:[{text:'Continue'}]});});}
function twEpName(){var e=S&&S.tw&&S.tw.ep;return e&&e.length?e[e.length-1][1]:null;}
function twEpHTML(){var e=S&&S.tw&&S.tw.ep||[];return '<h3>🏷️ Battlefield names</h3><div class="card muted">'+(e.length?e.map(function(x){return '"'+esc(x[1])+'" (year '+x[2]+')';}).join(' · ')+'<br>Weaker enemies hesitate (−15% attack) or flee before a fight.':'None yet. Win duels, save your people, hold the gate or haunt their camps at night, and the enemy will give you a name.')+'</div>';}
function twExtraHTML(){return twCpHTML()+twNetHTML()+twEpHTML();}
/* ===== part 3: The Third at the River (Land of Fire story arc) =====
   Land of Fire children meet young Hashirama and Madara skipping stones at the Naka River and become the third in their secret
   trio. Bonds are the real People bonds (S.npc[char].rel), so founding.js's Hokage election reads them too.
   S.tw.rv {st:0 none|1 met|2 meetings|3 ambush done|-1 left, n meetings, dream, amb, izy, end, pact} */
var TW_H='char_hashirama_senju',TW_M='char_madara_uchiha',TW_IZ='char_izuna_uchiha',TW_TB='char_tobirama_senju';
function twRv(){var s=twS();s.rv=s.rv||{st:0,n:0};return s.rv;}
function twAgeOf(id){return TL[id]?curYear()-TL[id][0]:null;}
function twAlive(id){return !!TL[id]&&canonAlive(id,curYear())&&!(S.killed&&S.killed[id]!=null);}
function twBond(id,d){try{if(typeof meetChar==='function')meetChar(id,'the Naka River');var n=npc(id);n.rel=clamp((n.rel||0)+d,-100,100);return n.rel;}catch(e){return 0;}}
function twB(id){try{return (S.npc&&S.npc[id]&&S.npc[id].rel)||0;}catch(e){return 0;}}
function twRvOK(){return twWS()&&twNatOf(twMine())==='fire'&&twAlive(TW_H)&&twAlive(TW_M);}
function twRiverYear(){if(!S||!S.alive||!twWS())return;var rv=twRv(),y=curYear(),ha=twAgeOf(TW_H);if(rv.st<0||rv.end)return;
  if(rv.st===0){if(twRvOK()&&S.age>=8&&S.age<=10&&ha>=7&&ha<=12)twRvMeet();return;}
  if(rv.st===1||rv.st===2){if(!twRvOK()){rv.st=3;return;}if(ha>=12&&rv.n>=1)twRvAmbush();else twRvSecret();return;}
  if(rv.st===3){if(S.age>=15&&R()<0.35)twRvReunion();if(twAlive(TW_IZ)&&!(S.saved&&S.saved[TW_IZ])&&rv.izy==null&&S.age>=16&&y>=-6&&y<0&&R()<0.5)twRvIzuna();
    if(y===-1&&S.age>=18)twRvEnding();}}
function twRvMeet(){var rv=twRv(),me=S.clan==='clan_senju'?'Senju':S.clan==='clan_uchiha'?'Uchiha':twCN(twMine());
  queueModal({title:'🏞️ Stones on the Naka River',text:'At the Naka River two boys your age are skipping stones. One, with a bowl cut, keeps failing and sulks dramatically. The other, with wild black hair, gets his stone to the far bank on the first try.\n"I\u2019m Hashirama," says the first. "Just Hashirama." The other only says: "Madara."\nNeither gives a clan name. You understand why: you are '+me+'.',choices:[
   {text:'🪨 Skip stones with them',fn:function(){rv.st=1;rv.y=curYear();twBond(TW_H,15);twBond(TW_M,15);twRvLog('🏞️ You skipped stones with Hashirama and Madara at the Naka River. Three kids, no clan names.');}},
   {text:'🏆 Beat Madara\u2019s throw',fn:function(){rv.st=1;rv.y=curYear();var win=R()<0.5;twBond(TW_M,win?20:12);twBond(TW_H,10);twRvLog(win?'🏆 Your stone reached the far bank. Madara stared, then grinned. "Again."':'Madara\u2019s stone went further. "Not bad," he said. From him, a compliment.');}},
   {text:'🗣️ Tell your clan about them',fn:function(){rv.st=-1;S.rep=(S.rep||0)+3;twBond(TW_H,-10);twBond(TW_M,-10);twRvLog('You told the elders about the boys at the river. They were never there again.');}},
   {text:'🚶 Walk away',fn:function(){rv.st=-1;}}]});}
function twRvSecret(){var rv=twRv();rv.st=2;rv.n++;
  queueModal({title:'🤫 The secret meeting #'+rv.n,text:'Behind your clan\u2019s back you meet again at the river. Both boys have brothers on the battlefield, and both are afraid of the day the war takes them. Sitting on the rocks, Hashirama asks: "What would you build, if the fighting stopped?"',choices:[
   {text:'🏘️ "A village where children don\u2019t have to fight"',fn:function(){rv.dream='peace';twBond(TW_H,12);twBond(TW_M,10);twRvLog('🏘️ You shared the dream: a village where children don\u2019t have to die. Hashirama cried. Madara looked away and agreed.');}},
   {text:'🔥 "A clan so strong nobody dares attack it"',fn:function(){rv.dream='power';twBond(TW_M,12);twBond(TW_H,4);twRvLog('🔥 "Strength keeps us alive," you said. Madara nodded slowly.');}},
   {text:'🥋 Just train together',fn:function(){rv.dream=rv.dream||'train';twBond(TW_H,8);twBond(TW_M,8);S.xp=(S.xp||0)+60;twRvLog('🥋 The three of you sparred until dark: tree-climbing races, shuriken at the cliff, a draw every time.');}}]});}
function twRvAmbush(){var rv=twRv(),sen=S.clan==='clan_senju',uch=S.clan==='clan_uchiha';
  queueModal({title:'🩸 The river ambush',text:'Butsuma Senju and Tajima Uchiha found out. Today they wait in the trees by the river, and Tobirama and Izuna wait with them, blades out. Hashirama and Madara are walking straight into it, and you know before either of them.',choices:[
   {text:'🕊️ Warn both of them',fn:function(){rv.amb='warn';twBond(TW_H,15);twBond(TW_M,15);if(R()<0.4){S.rep=(S.rep||0)-4;twRvLog('🕊️ You warned both boys. Your clan suspects someone talked.');}else twRvLog('🕊️ You warned both boys. Nobody died at the river that day.');rv.st=3;}},
   {text:'⚔️ Get between Tobirama and Izuna',fn:function(){var en=twCanonEn(TW_TB,'Tobirama Senju','C');if(sen&&twAlive(TW_IZ))en=twCanonEn(TW_IZ,'Izuna Uchiha','C');
     (TW_API.fight||fight)({kind:'feud',rank:'C',title:'At the river: stop '+en.name,enemy:en,spar:true,lethal:false,onEnd:function(r){rv.st=3;if(r==='win'){rv.amb='stop';twBond(TW_H,12);twBond(TW_M,12);twRvLog('⚔️ You knocked '+en.name+'\u2019s blade aside. Tobirama and Izuna both walked away alive. Hashirama and Madara will not forget it.');}else{rv.amb='tried';twBond(TW_H,5);twBond(TW_M,5);twRvLog(en.name+' threw you into the river. The fathers ended it themselves.');}}});}},
   {text:sen?'🌲 Stand with the Senju':uch?'🔥 Stand with the Uchiha':'🌲 Side with your clan',fn:function(){rv.amb='clan';rv.st=3;if(sen||!uch){twBond(TW_M,-30);twBond(TW_H,5);}if(uch){twBond(TW_H,-30);twBond(TW_M,5);}S.rep=(S.rep||0)+4;twRvLog('You stood with your clan at the river. The secret trio was over.');}}]});
  twRvLog('🏞️ Hashirama and Madara parted ways at the river, as the old story says. Whether you are still their friend is up to you.');}
function twRvReunion(){var rv=twRv();rv.re=(rv.re||0)+1;
  queueModal({title:'🌊 Across the river, years later',text:'The clans clash at the river again. On the far bank you see Hashirama and Madara, grown men now, leading their clans against each other. For a moment both of them look at you.',choices:[
   {text:'🤝 Carry a message of peace between them',fn:function(){rv.pact=(rv.pact||0)+1;twBond(TW_H,8);twBond(TW_M,8);twRvLog('🤝 You carried words of peace across the river (talk '+rv.pact+').');}},
   {text:'🛑 Hold back your blade today',fn:function(){twBond(TW_H,4);twBond(TW_M,4);twRvLog('🛑 You held back. Old friends noticed.');}},
   {text:'⚔️ Fight as hard as anyone',fn:function(){S.rep=(S.rep||0)+3;twBond(TW_H,-4);twBond(TW_M,-6);twD('kills');twRvLog('⚔️ You fought without holding back.');}}]});}
function twRvIzuna(){var rv=twRv();rv.izy=curYear();
  queueModal({title:'🗡️ Tobirama\u2019s blade',text:'In the thick of the battle Tobirama Senju\u2019s sword finds an opening on Izuna Uchiha. In the old story Izuna dies of this wound, and Madara never forgives the world. You are closer than anyone.',choices:[
   {text:'🛡️ Throw yourself between them',fn:function(){var en=twCanonEn(TW_TB,'Tobirama Senju','A');(TW_API.fight||fight)({kind:'mission',rank:'A',title:'Save Izuna: stop Tobirama Senju',enemy:en,lethal:true,deathChance:0.05,deathCause:'Cut down shielding Izuna Uchiha',onEnd:function(r){if(r==='win')twIzunaSaved('shield');else twRvLog('Tobirama was too fast. Izuna fell.','bad');}});}},
   {text:'🩹 Drag Izuna out and stop the bleeding',fn:function(){if(R()<0.45+Math.min(0.3,(S.level||1)/200))twIzunaSaved('heal');else twRvLog('🩹 You got Izuna off the field, but the wound was too deep.','bad');}},
   {text:'Let it happen',fn:function(){twRvLog('You did not move. Madara\u2019s scream carried across the whole battlefield.','bad');}}]});}
function twIzunaSaved(how){var rv=twRv();if(typeof stSave==='function')stSave(TW_IZ);twS().izuna='saved';rv.izs=how;twBond(TW_M,25);twBond(TW_IZ,30);twBond(TW_H,how==='shield'?5:8);twD('saves');
  if(typeof tlAdd==='function')tlAdd('🛡️ Saved Izuna Uchiha from Tobirama\u2019s blade.','good');twRvLog('🛡️ Izuna Uchiha lives. Madara owes you his brother, and the darkness that took him in the old story has one reason less.','good');}
function twRvEnding(){var rv=twRv(),bh=twB(TW_H),bm=twB(TW_M),ch=[];rv.endY=curYear();
  if(bh>=50&&bm>=50&&twAlive(TW_H)&&twAlive(TW_M))ch.push({text:'🍃 Found the village together: a three-way pact',fn:function(){twRvEnd('pact');}});
  if((bh>=60||bm>=60)&&(S.level||1)>=40)ch.push({text:'👑 Claim the first leader’s seat yourself',fn:function(){twRvEnd('claim');}});
  if(twAlive(TW_IZ)&&!(S.saved&&S.saved[TW_IZ]))ch.push({text:'🛡️ Make Izuna\u2019s life part of the peace (save him)',fn:function(){twIzunaSaved('pact');twRvEnd('izuna');}});
  ch.push({text:'🩸 Betray their dream and conquer the Land of Fire',fn:function(){twRvEnd('betray');}});
  ch.push({text:'🚶 Step aside and let them decide',fn:function(){twRvEnd('aside');}});
  queueModal({title:'🏞️ The Third at the River',text:'The war is ending. Hashirama and Madara are finally talking peace, and both of them send for you, the third kid from the river.\nBond with Hashirama: '+bh+' · with Madara: '+bm+'.',choices:ch});}
function twRvEnd(k){var rv=twRv();rv.end=k;S.titles=S.titles||[];var add=function(t){if(S.titles.indexOf(t)<0)S.titles.push(t);};
  if(k==='pact'){add('Third Founder');twBond(TW_H,10);twBond(TW_M,10);S.rep=(S.rep||0)+15;rv.vote=1;twRvLog('🍃 Three kids from the river shake hands as grown men: you, Hashirama and Madara swear the founding pact together. The new village will have three founders.','good');}
  else if(k==='claim'){rv.vote=2;S.rep=(S.rep||0)+8;twRvLog('👑 You tell them plainly: you want to be the village\u2019s first leader. Hashirama laughs; Madara does not. The clans will vote when the village is founded.','good');}
  else if(k==='aside'){twRvLog('🚶 You let the two of them make the peace. Some say the third kid from the river was the wisest of the three.');}
  else if(k==='betray')twRvBetray();
  if(typeof tlAdd==='function')tlAdd('🏞️ The Third at the River: '+({pact:'three-way founding pact',claim:'claimed the first leader\u2019s seat',izuna:'Izuna saved for the peace',betray:'betrayed the dream',aside:'stepped aside'}[k]||k)+'.',k==='betray'?'bad':'good');}
function twRvBetray(){var rv=twRv();twBond(TW_H,-60);twBond(TW_M,-60);S.titles=S.titles||[];
  var fire=gwBuild().tiles.filter(function(t){return t.nat==='fire';}),steps=[['char_hashirama_senju','Hashirama Senju'],['char_madara_uchiha','Madara Uchiha']].filter(function(p){return twAlive(p[0]);});
  var next=function(i){if(i>=steps.length){var me=twMine(),n=0;fire.forEach(function(t){var o=gwOwner(t.id);if(o!==me&&(o==='senju'||o==='uchiha'||gwRel(o)!=='Ally')){gwFlip(t.id,me,'conquest');n++;}});rv.won=1;if(S.titles.indexOf('Conqueror of the Land of Fire')<0)S.titles.push('Conqueror of the Land of Fire');
      twScar(fire.filter(function(t){return t.lm&&/Naka/.test(t.lm.n);}).map(function(t){return t.id;})[0]||fire[0].id,'Where the river dream died');twRvLog('🩸 You broke the Senju and the Uchiha. '+n+' tiles of the Land of Fire fly your crest. There will be no village of peace, only yours.','good');return;}
    var p=steps[i],en=twCanonEn(p[0],p[1],'S');en.lv+=4;(TW_API.fight||fight)({kind:'mission',rank:'S',title:'The betrayal: '+p[1],enemy:en,lethal:true,deathChance:0.25,deathCause:'Killed by '+p[1]+' after betraying the river dream',onEnd:function(r){if(r==='win'){twD('duels');twD('kills');next(i+1);}else twRvLog('🩸 '+p[1]+' stopped your betrayal. You fled the Land of Fire.','bad');}});};
  twRvLog('🩸 You turned on the river dream.','bad');next(0);}
function twRvLog(t,c){twLog(null,t,c||'info');}
// founding.js: the river bond counts in the First Hokage election
if(typeof vfLean==='function'){var _twLean=vfLean;vfLean=function(c){var r=_twLean.apply(this,arguments);try{var rv=S&&S.tw&&S.tw.rv;if(rv&&rv.vote){if(c==='clan_senju'&&twB(TW_H)>=(rv.vote===2?70:55))return 100;if(c==='clan_uchiha'&&twB(TW_M)>=(rv.vote===2?70:55))return 100;if(rv.vote===1)r+=15;}}catch(e){}return r;};}
function twRvHTML(){var rv=S&&S.tw&&S.tw.rv;if(!rv||!rv.st)return '';var bh=twB(TW_H),bm=twB(TW_M);
  return '<h3>🏞️ The Third at the River</h3><div class="card"><div class="muted">'+(rv.st<0?'You walked away from the river.':rv.end?'Ending: '+esc({pact:'🍃 three-way founding pact',claim:'👑 you claimed the first leader\u2019s seat',izuna:'🛡️ Izuna saved for the peace',betray:'🩸 betrayed the dream'+(rv.won?' and conquered the Land of Fire':''),aside:'🚶 stepped aside'}[rv.end]||rv.end):rv.st<3?'The secret trio: you, Hashirama and Madara.':'The river trio split up. Old bonds remain.')+'</div>'+
    (rv.st>0?'<div class="tw-l"><span>Hashirama</span>'+twBar(Math.max(0,bh),'#4f8a4a')+'</div><div class="tw-l"><span>Madara</span>'+twBar(Math.max(0,bm),'#b3262a')+'</div>':'')+(twS().izuna?'<div class="muted">Izuna: '+(twS().izuna==='saved'||twS().izuna==='spared'?'alive thanks to you':'killed')+'</div>':'')+'</div>';}
/* ----- one relation picture: clandip.js (S.cdp, by clan id) + the map (S.gw.rel, by map clan) + these wars -----
   A tile war IS the "total war" of clan diplomacy: CDP war → a tile war on the map; a tile war's start/end writes CDP states;
   CDP's random yearly war raids are skipped for clans you fight on the map (the war ops replace them). */
var TW_G2C={War:'war',Feud:'feud',Truce:'truce',Ally:'ally',Vassal:'vassal'},TW_C2G={war:'War',feud:'Feud',truce:'Truce',neutral:'Truce',ally:'Ally',vassal:'Vassal',lord:'Ally'};
function twCdpSet(k,gst){var cid=GW_CL[k]&&GW_CL[k].id;if(!cid||typeof cdpSet!=='function'||!S)return;try{var st=TW_G2C[gst];if(st)cdpSet(cid,st,st==='truce'?{oath:true}:null);}catch(e){}}
function twGwKey(cid){for(var k in GW_CL)if(GW_CL[k].id===cid)return k;return null;}
if(typeof gwRel==='function'){var _twRel=gwRel;gwRel=function(k){var r=_twRel.apply(this,arguments);try{if(r==='Own'||!S)return r;if(r==='Ally'&&curYear()<0&&!(S.gw&&S.gw.rel&&S.gw.rel[k]))r=twWsRel(k);if(!S.cdp||!S.cdp.r)return r;var cid=GW_CL[k]&&GW_CL[k].id,c=cid&&S.cdp.r[cid];if(c&&c.st&&c.st!=='auto'&&TW_C2G[c.st]){var G0=S.gw;if(!(G0&&G0.rel&&G0.rel[k]&&G0.ry&&G0.ry[k]>(c.y||-999)))return TW_C2G[c.st];}}catch(e){}return r;};}
/* before Konoha there is no village to make every Land of Fire clan an ally: old pacts and clan standing decide */
function twWsRel(k){var me=twMine();if((TW_PACT[me]||[]).indexOf(k)>=0)return 'Ally';var cid=twCid(k),v=0;try{v=cid&&S.ws&&S.ws.rel?S.ws.rel[cid]||0:0;}catch(e){}return v>=40?'Ally':v<=-40?'Feud':'Truce';}
function twGwSet(k,st){var g=twG();g.rel[k]=st;g.ry=g.ry||{};g.ry[k]=curYear()+0.5;twCdpSet(k,st);}
// map raids / map diplomacy also write the clan-diplomacy state
if(typeof gwDip==='function'){var _twDip=gwDip;gwDip=function(id){var o=gwOwner(id),b=twG().rel[o];var r=_twDip.apply(this,arguments);try{var a=twG().rel[o];if(a&&a!==b)twCdpSet(o,a);}catch(e){}return r;};GW_API.dip=gwDip;}
if(typeof cdpYear==='function'){var _twCdpY=cdpYear;cdpYear=function(){var hold=[];try{if(twWS()&&S&&S.cdp&&S.cdp.r)Object.keys(S.cdp.r).forEach(function(c){var r=S.cdp.r[c],k=twGwKey(c);if(r.st==='war'&&k){if(!twAt(k))twStart(k,'feud',{});if(twAt(k)){r.st='twar';hold.push(r);}}});}catch(e){}
  try{return _twCdpY.apply(this,arguments);}finally{hold.forEach(function(r){if(r.st==='twar')r.st='war';});}};}
/* fame lines about "Academy kids" before the Academy exists (fame grows with battlefield names) */
if(typeof WS_LOGFIX!=='undefined'&&WS_LOGFIX.push){WS_LOGFIX.push([/\bAcademy (kids?|teachers?|students?)\b/g,'clan $1']);WS_LOGFIX.push([/\bat the Academy\b/g,'in the training camp']);WS_LOGFIX.push([/\bAcademy\b/g,'training camp']);WS_LOGFIX.push([/\bKage-level\b/g,'legendary']);WS_LOGFIX.push([/\bKage-class\b/g,'legendary']);}
var TW_API={S:twS,start:twStart,offer:twOffer,accept:twAccept,stayOut:twStayOut,brk:twBreak,op:twOp,canOp:twCanOp,role:twRole,year:twYear,shift:twShift,end:twEnd,decisive:twDecisive,war:twWar,at:twAt,html:twHTML,contested:twContested,heir:twHeir,champ:twChamp,ops:TW_OPS,scar:twScar,loot:twLoot,siege:twSiege,siegeWhy:twSiegeWhy,seat:twSeat,fall:twFall,defSiege:twDefSiege,cp:twCp,cpAct:twCpAct,cpYear:twCpYear,net:twNet,epCheck:twEpCheck,rv:twRv,riverYear:twRiverYear,rvEnd:twRvEnd,bond:twB,supply:twSupply,terNote:twTerNote};
window.TW=TW_API;if(window.ShinobiLife)window.ShinobiLife.tw=TW_API;
