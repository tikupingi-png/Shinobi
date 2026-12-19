/* ---------- Warring States life (wslife.js, v0.5.142+, wl* prefix, S.wl, api window.WL) ----------
   Tiku's 40 approved Warring States ideas (Dec 19 "Build"), on top of tilewar.js (clan wars) and sengoku.js (era core).
   Part 1: training camps (1), first kill (2), funerals (3), famine (4), truce flags (5), night raids on compounds + kidnapping (6, 24),
   mercenary clans (7), legendary duels remembered in later eras (8), Uchiha eye hunts (9). */
function wlS(){if(!S)return null;var w=S.wl;if(!w||typeof w!=='object')w=S.wl={};w.leg=w.leg||[];w.kid=w.kid||[];w.y=w.y||{};return w;}
function wlWS(){try{return typeof twWS==='function'?twWS():curYear()<0;}catch(e){return false;}}
function wlOnce(k,gap){var w=wlS(),y=curYear();if(w.y[k]!=null&&y-w.y[k]<(gap||1))return false;w.y[k]=y;return true;}
function wlLog(t,c){try{log(t,c||'info');}catch(e){}}
function wlTl(t,c){if(typeof tlAdd==='function')tlAdd(t,c||'info');}
function wlMod(title,text,ch){queueModal({title:title,text:text,choices:ch.filter(Boolean)});}
function wlFight(title,en,win,lose,o){o=o||{};(TW_API.fight||fight)({kind:o.kind||'duel',rank:o.rank||rankOfLevel(en.lv),title:title+' — '+en.name,enemy:en,lethal:!!o.lethal,spar:!!o.spar,deathChance:o.dc||0.03,deathCause:o.cause||'Killed in the Warring States',
  onEnd:function(r){try{if(r==='win')win(en);else if(lose)lose(en,r);}catch(e){if(window.SL_DEBUG)throw e;}try{save();}catch(e){}}});}
function wlMyFoe(young){var me=twMine(),L=Object.keys(GW_CL).filter(function(k){var r=gwRel(k);return k!==me&&(r==='War'||r==='Feud');});if(!L.length)L=Object.keys(GW_CL).filter(function(k){return k!==me&&gwClan(k).nat===gwClan(me).nat;});return L.length?pickA(L):'senju';}
function wlKin(){var c=S.clan;return function(young){var en=null;try{if(window.WS&&WS.foe)en=WS.foe(c,young);}catch(e){}if(!en)en=genEnemy(young?'D':'C',{});return en;};}
/* 1. childhood training camps */
function wlCamp(){if(S.age<6||S.age>12||R()>0.5||!wlOnce('camp'))return;var w=wlS(),en=wlKin()(true);en.lv=Math.max(1,(S.level||1)+ri(-2,3));
  wlMod('🥋 Clan training camp','The clan children spar in a ring of rope while the elders watch. '+(w.camp?'You have won '+w.camp+' times before.':'Today the clan head came to watch.')+' Your opponent: '+en.name+'.',[
   {text:'🥋 Fight to win',fn:function(){wlFight('Training camp',en,function(){w.camp=(w.camp||0)+1;S.xp=(S.xp||0)+40;S.rep=(S.rep||0)+2;wlLog('🥋 You won the training camp bout. The clan head noticed you.','good');
     if(w.camp===3){S.titles=S.titles||[];if(S.titles.indexOf('Camp Champion')<0)S.titles.push('Camp Champion');S.clanStanding=clamp((S.clanStanding||40)+10,0,100);wlTl('🥋 Became the clan\u2019s Camp Champion.','good');}},function(){wlLog('🥋 You lost the bout and ate dirt in front of the elders.');},{spar:true});}},
   {text:'🤝 Go easy on them',fn:function(){S.happiness=clamp((S.happiness||50)+4,0,100);wlLog('🤝 You let your clanmate save face. Friends are worth more than one bout.');}}]);}
/* 2. your first kill */
function wlFirstKill(foe){var w=wlS();if(w.fk||!wlWS())return;w.fk=curYear();
  wlMod('🩸 Your first kill',(foe||'The enemy')+' does not get up again. You are '+S.age+'. Your hands will not stop shaking.',[
   {text:'🧊 Steel yourself: this is war',fn:function(){w.fkT='cold';S.trauma=(S.trauma||0)+4;wlLog('🧊 After your first kill something in you went cold. You hit harder now (+5% attack in clan wars).');wlTl('🩸 First kill at '+S.age+': went cold.','bad');}},
   {text:'😢 Cry where nobody sees',fn:function(){w.fkT='kind';S.happiness=clamp((S.happiness||50)-6,0,100);wlLog('😢 You cried over your first kill. You will never enjoy it, and you are kinder for it (medics and truces trust you).');wlTl('🩸 First kill at '+S.age+': it broke your heart.','info');}},
   {text:'⛩️ Pray for their soul',fn:function(){w.fkT='pious';S.trauma=Math.max(0,(S.trauma||0)-5);wlLog('⛩️ You prayed at the shrine for the one you killed. The weight stays lighter.');wlTl('🩸 First kill at '+S.age+': you prayed for them.','info');}}]);}
/* 3. funerals after battles */
function wlFuneral(w,res){if(!wlWS()||S.age<8||!wlOnce('fun'))return;var f=twCN(w.foe),eye=TW_EYE&&TW_EYE[w.foe];
  wlMod('⚱️ After the battle','The field is quiet. Your dead lie next to theirs. '+(res==='won'?'You won.':'You lost.'),[
   {text:'⚱️ Bury our dead with honour',fn:function(){S.happiness=clamp((S.happiness||50)+3,0,100);S.clanStanding=clamp((S.clanStanding||40)+3,0,100);wlLog('⚱️ You buried your clan\u2019s dead and burned incense for each name.','good');}},
   {text:'🫥 Take their dead for their secrets',fn:function(){S.rep=(S.rep||0)-3;twGwSet(w.foe,'Feud');var got='';
     if(eye&&typeof eyJarAdd==='function'&&R()<0.5){eyJarAdd(eye,'a dead '+f+' warrior',{lv:1});got='eyes';}else if(R()<0.35){var t=wlScroll(w.foe);if(t)got=t;}
     wlLog('🫥 You carried off '+f+' bodies'+(got?' and found '+(got==='eyes'?'their eyes still whole':'the secret of '+got):'. They kept their secrets')+'. The '+f+' will not forgive it.','bad');}},
   {text:'🔥 Burn everything and move on',fn:function(){wlLog('🔥 You burned the field. Nothing for anyone.');}}]);}
function wlScroll(k){var cid=twCid(k),C=cid&&CLAN[cid];if(!C||typeof tcMakeCopy!=='function')return null;var pool=[];C.nodes.forEach(function(n){if(n.type==='passive'||(n.branch||'').indexOf('mangekyo')===0||'CBA'.indexOf(n.rank||'')<0)return;var r=n.requirements||{};if((r.kekkei_genkai||[]).length||r.kg)return;(n.technique_ids||[]).forEach(function(t){if(D.techs[t])pool.push(t);});});
  for(var i=0;i<6&&pool.length;i++){var t=pool.splice(Math.floor(R()*pool.length),1)[0],nd=tcMakeCopy(t);if(nd&&!S.learned[nd.id]){S.learned[nd.id]=1;return D.techs[t].n;}}return null;}
/* 4. famine years */
function wlFamine(){if(!wlWS()||S.age<6||R()>0.1||!wlOnce('fam',3))return;var k=wlMyFoe(false),f=twCN(k);
  wlMod('🌾 A famine year','The rice failed. The storehouses are empty by midwinter and the children are getting thin.',[
   {text:'⚔️ Raid the '+f+' granaries',fn:function(){var en=twEnemy(k,{young:S.age<14});wlFight('Granary raid on the '+f,en,function(){S.ryo=(S.ryo||0)+1500;twGwSet(k,gwRel(k)==='War'?'War':'Feud');wlLog('🌾 You came home with '+f+' rice. Nobody in your clan starved. The '+f+' remember.','good');},function(){S.health=Math.max(5,(S.health||100)-15);wlLog('🌾 The raid failed. The clan tightened its belts again.','bad');},{lethal:S.age>=15});}},
   {text:'💰 Trade for rice (3,000 ryō)',fn:function(){if((S.ryo||0)>=3000){S.ryo-=3000;wlLog('💰 You bought rice from a merchant caravan. Expensive, but nobody starved.');}else{S.health=Math.max(5,(S.health||100)-20);wlLog('💰 You could not afford the merchants\u2019 prices. The clan went hungry.','bad');}}},
   {text:'🍚 Share what is left and starve together',fn:function(){S.health=Math.max(5,(S.health||100)-15);S.happiness=clamp((S.happiness||50)-8,0,100);S.clanStanding=clamp((S.clanStanding||40)+5,0,100);(twS().wars||[]).forEach(function(x){x.mor=clamp(x.mor-8,0,100);});wlLog('🍚 The clan starved together. Nobody forgets who shared.','bad');}}]);}
/* 5. battlefield truce flags */
function wlTruce(w){if(w.end||R()>0.3||w.tfY===curYear())return;w.tfY=curYear();var f=twCN(w.foe);
  wlMod('🏳️ A truce flag','A '+f+' warrior walks out under a white flag: one day of truce, so both sides can carry home their dead.',[
   {text:'🏳️ Accept the one-day truce',fn:function(){w.tf=(w.tf||0)+1;w.mor=clamp(w.mor+4,0,100);w.fm=clamp(w.fm-3,0,100);wlLog('🏳️ For one day nobody fought. Both clans carried their dead home. (Truces kept: '+w.tf+', peace talks get easier.)','good');}},
   {text:'🚫 Refuse',fn:function(){wlLog('🚫 You sent the flag back. The dead stayed where they fell.');}},
   {text:'🗡️ Attack under the flag',fn:function(){w.fm=clamp(w.fm-12,0,100);twShift(w,10,'You struck while they gathered their dead');w.blood=1;S.rep=(S.rep||0)-6;S.titles=S.titles||[];if(S.titles.indexOf('Flag Breaker')<0)S.titles.push('Flag Breaker');wlLog('🗡️ You attacked under a truce flag. Nobody will trust a flag from your clan again.','bad');}}]);}
/* 6 + 24. night raids on enemy compounds: steal scrolls or kidnap a child */
function wlNightRaid(w){var f=twCN(w.foe),sp=twSpyIn(w.foe);twFight(w,{lv:sp?-3:1,title:'🌙 Night raid on the '+f+' compound',lethal:true,dc:0.04,tile:twSeat(w.foe),done:function(r){if(r!=='win'){twShift(w,-4,'The compound guards caught your night raid');return;}
  wlMod('🌙 Inside the '+f+' compound','You are over the wall and nobody has seen you yet. You have time for one thing.',[
   {text:'📜 Steal from their scroll room',fn:function(){var t=wlScroll(w.foe);if(t){twD('sab');wlLog('📜 You stole the '+f+' scroll of '+t+' and learned it.','good');}else wlLog('📜 The scroll room was empty: they moved their secrets.');}},
   {text:'👶 Take one of their children',fn:function(){wlKidnap(w.foe);}},
   {text:'🔥 Burn their storehouse',fn:function(){w.fm=clamp(w.fm-12,0,100);twShift(w,6,'Their storehouse burned');}}]);}});}
function wlKidnap(k){var f=twCN(k),wl=wlS(),en=null;try{if(window.WS&&WS.foe)en=WS.foe(twCid(k),true);}catch(e){}var nm=en&&en.name?en.name:'a '+f+' child';var c={k:k,n:nm,cid:en&&en.cid||null,y:curYear(),age:ri(4,9)};wl.kid.push(c);twGwSet(k,twAt(k)?'War':'Feud');
  wlLog('👶 You carried '+nm+' out of the '+f+' compound. The whole clan is hunting for that child now.','bad');
  wlMod('👶 '+nm,'The child stares at you and does not cry. What will you do with them?',[
   {text:'💰 Keep them as a bargaining chip',fn:function(){c.use='chip';wlLog('💰 '+nm+' is your bargaining chip: give them back for peace or ransom (War tab).');}},
   {text:'🏡 Raise them as your own',fn:function(){c.use='raise';S.fam=S.fam||[];if(S.age>=18)S.fam.push({id:'f_wlk'+Math.floor(R()*1e6),sex:R()<0.5?'m':'f',name:nm.split(' ')[0],role:'Adopted child (taken from the '+f+')',age:c.age,alive:true,rel:20,adopt:true});wlLog('🏡 You decided to raise '+nm+' as your own. One day they will ask where they came from.');}}]);}
function wlKidBack(i,how){var wl=wlS(),c=wl.kid[i];if(!c||c.use!=='chip')return;wl.kid.splice(i,1);var w=twAt(c.k),f=twCN(c.k);
  if(how==='peace'){if(w)twEnd(w,'peace');twGwSet(c.k,'Truce');wlLog('🕊️ You gave '+c.n+' back to the '+f+'. They agreed to peace for the child.','good');}
  else{var r={apex:15000,kage:10000,elite:7000,normal:4000}[gwClan(c.k).tr]||4000;S.ryo=(S.ryo||0)+r;wlLog('💰 The '+f+' paid '+fmt(r)+' ryō to get '+c.n+' back.','good');}}
/* 7. mercenary clans that switch sides */
function wlMercs(w){(w.fal||[]).concat(w.al||[]).forEach(function(k){if(w.merc&&w.merc[k]!=null)return;w.merc=w.merc||{};var tr=gwClan(k).tr;w.merc[k]=(tr==='normal'||tr==='elite')&&R()<0.5?Math.round(({normal:4000,elite:8000}[tr])*(0.8+R()*0.4)/100)*100:0;});}
function wlMercYear(w){wlMercs(w);Object.keys(w.merc||{}).forEach(function(k){var p=w.merc[k];if(!p)return;var ours=w.al.indexOf(k)>=0;if(ours&&R()<0.2){w.al.splice(w.al.indexOf(k),1);w.fal.push(k);twGwSet(k,'War');twLog(w,'💰 The '+twCN(k)+' mercenaries took '+twCN(w.foe)+' money and switched sides.','bad');}});}
function wlBuyMerc(wid,k){var w=twWar(wid);if(!w||!w.merc||!w.merc[k])return;var p=w.merc[k];if((S.ryo||0)<p){toast('Needs '+fmt(p)+' ryō');return;}if(twRole()!=='head'&&twRole()!=='cmd'){toast('Only the clan head or a war captain can hire them');return;}
  S.ryo-=p;w.fal.splice(w.fal.indexOf(k),1);w.al.push(k);twGwSet(k,'Ally');w.merc[k]=Math.round(p*1.3/100)*100;twShift(w,6,'You outbid the '+twCN(w.foe)+': the '+twCN(k)+' mercenaries now fight for you');}
/* 8. legendary duels, remembered in later eras */
function wlLegend(en,where){if(!en||!(en.canon||en.cid))return;var c=typeof en.canon==='string'?en.canon:en.cid;var w=wlS();if(w.leg.some(function(x){return x.c===c;}))return;var hd=CHAR&&CHAR[c],tier=en.lv>=55?'legend':'famous';if(en.lv<40)return;
  w.leg.push({c:c,n:en.name,y:curYear(),at:where||'the river'});wlLog('📜 Your duel with '+en.name+' at '+(where||'the river')+' will be told for generations.','good');wlTl('📜 Legendary duel: beat '+en.name+'.','good');}
function wlLegYear(){var w=wlS();if(curYear()<0||!w.leg.length||R()>0.25)return;var L=pickA(w.leg);wlLog('📜 '+pickA(['Children in the training grounds still act out your duel with '+L.n+' (year '+L.y+').','An old storyteller in the market tells the tale of your fight with '+L.n+' at '+L.at+'. He gets half of it wrong.','A young shinobi asks you whether the story of you and '+L.n+' is true.']));S.rep=(S.rep||0)+1;}
/* 9. Uchiha eye hunts */
function wlEyeHunt(){if(!wlWS()||S.age<10||R()>0.12||!wlOnce('eye',2))return;var uch=S.clan==='clan_uchiha';
  if(uch){var en=twEnemy(wlMyFoe(false),{young:S.age<15});wlMod('👁️ Eye hunters','Hunters from another clan crept into the Uchiha woods to catch children whose Sharingan has just woken. They have two of your cousins.',[
    {text:'⚔️ Go after them',fn:function(){wlFight('Eye hunters',en,function(){S.clanStanding=clamp((S.clanStanding||40)+6,0,100);wlLog('👁️ You brought the children home with their eyes. The clan will remember.','good');},function(){S.trauma=(S.trauma||0)+8;wlLog('👁️ The hunters got away. Two Uchiha children came home blind.','bad');},{lethal:S.age>=15});}},
    {text:'Leave it to the adults',fn:function(){wlLog('👁️ The adults went after the eye hunters. You stayed behind.');}}]);return;}
  var u=Object.keys(GW_CL).indexOf('uchiha')>=0?'uchiha':null;if(!u)return;
  wlMod('👁️ An eye hunt','Men from your clan are going to hunt Uchiha children for their Sharingan. Eyes sell for a fortune and make your clan stronger. They want you to come.',[
   {text:'👁️ Join the hunt',fn:function(){var en=twEnemy('uchiha',{young:true});wlFight('Eye hunt in the Uchiha woods',en,function(){if(typeof eyJarAdd==='function')eyJarAdd('kg_sharingan','an Uchiha child',{lv:1});twGwSet('uchiha',gwRel('uchiha')==='War'?'War':'Feud');S.rep=(S.rep||0)-5;S.trauma=(S.trauma||0)+6;wlLog('👁️ You came back with a jar of Sharingan eyes. You try not to think about whose.','bad');},function(){wlLog('👁️ The Uchiha caught the hunters. You barely got away.','bad');},{lethal:true});}},
   {text:'🚫 Refuse',fn:function(){wlLog('🚫 You refused to hunt children.');}},
   {text:'🕊️ Warn the Uchiha in secret',fn:function(){try{if(window.WS&&WS.rel)WS.rel('clan_uchiha',15);}catch(e){}S.clanStanding=clamp((S.clanStanding||40)-5,0,100);wlLog('🕊️ You warned the Uchiha. The hunters found an empty forest. Somebody in your clan suspects you.');}}]);}
/* ----- hooks ----- */
var _wlTwFight=twFight;twFight=function(w,o){var d=o.done,lethal=!!o.lethal;o.done=function(res,en){d(res,en);try{if(res==='win'&&lethal&&wlWS()){if(!(S.wl&&S.wl.fk))wlFirstKill(en&&en.name);if(/Decisive|clash|Compound|clan head/i.test(o.title||''))wlLegend(en,o.tile&&GW.byId[o.tile]?twTN(o.tile):null);}}catch(e){if(window.SL_DEBUG)throw e;}};return _wlTwFight.apply(this,arguments);};
var _wlTwEnd=twEnd;twEnd=function(w,res){var dec=w&&w.dec&&!w.end;var r=_wlTwEnd.apply(this,arguments);try{if(dec&&(res==='won'||res==='lost'))wlFuneral(w,res);}catch(e){if(window.SL_DEBUG)throw e;}return r;};
// truce flags make ceasefires easier
var _wlTalk=twTalk;twTalk=function(w,k){if(k==='cease'&&w.tf){var m=w.mom;w.mom=Math.min(100,w.mom+5*w.tf);var r=_wlTalk.apply(this,arguments);if(!w.end)w.mom=m;return r;}return _wlTalk.apply(this,arguments);};
// first kill personality: cold killers hit harder in clan wars
var _wlNC=newCombat;newCombat=function(spec){var c=_wlNC.apply(this,arguments);try{if(spec&&spec.tw&&S&&S.wl&&S.wl.fkT==='cold')c.p.mods.push({k:'atk',v:5,t:99,n:'Cold since your first kill',fight:1});}catch(e){}return c;};
try{if(window.combatAPI)combatAPI.newCombat=newCombat;}catch(e){}
TW_OPS.night={r:['striker','cmd','head'],e:'🌙',n:'Night raid on their compound',d:'Get over their wall: steal a scroll, take a child, or burn their stores.'};
TW_OPF.night=function(w){wlNightRaid(w);};
var _wlWX=twWarExtra;twWarExtra=function(w){var h=_wlWX.apply(this,arguments);try{wlMercs(w);var m=Object.keys(w.merc||{}).filter(function(k){return w.merc[k]&&w.fal.indexOf(k)>=0;});
  m.forEach(function(k){h+=act('tw','merc|'+w.id+'|'+k,'💰 Outbid the '+twCN(k)+' mercenaries','They fight for whoever pays: '+fmt(w.merc[k])+' ryō and they switch to your side',(S.ryo||0)<w.merc[k]||(twRole()!=='head'&&twRole()!=='cmd'));});
  if(w.tf)h+='<div class="muted" style="font-size:12px">🏳️ Truce days kept: '+w.tf+' (ceasefire talks are easier)</div>';}catch(e){}return h;};
var _wlXH=twExtraHTML;twExtraHTML=function(){var h=_wlXH.apply(this,arguments),wl=S&&S.wl;if(wl&&wl.kid&&wl.kid.length){h+='<h3>👶 Children you took</h3><div class="card">';wl.kid.forEach(function(c,i){h+='<div>'+esc(c.n)+' <span class="muted">(from the '+esc(twCN(c.k))+', year '+c.y+', '+(c.use==='raise'?'raised as yours':'bargaining chip')+')</span></div>';
  if(c.use==='chip')h+=act('tw','kid|'+i+'|peace','🕊️ Give '+esc(c.n.split(' ')[0])+' back for peace','Ends the war with the '+esc(twCN(c.k)))+act('tw','kid|'+i+'|ransom','💰 Ransom '+esc(c.n.split(' ')[0]),'Their clan pays to get the child back');});h+='</div>';}
  if(wl&&wl.fkT)h+='<div class="muted">🩸 Since your first kill: '+({cold:'🧊 cold (+5% attack in clan wars)',kind:'😢 kind',pious:'⛩️ at peace with the dead'}[wl.fkT])+'</div>';return h;};
TW_ACTX.merc=function(p){wlBuyMerc(p[1],p[2]);};TW_ACTX.kid=function(p){wlKidBack(+p[1],p[2]);};
function wlYear(){if(!S||!S.alive)return;wlS();wlLegYear();if(!wlWS())return;wlCamp();wlFamine();wlEyeHunt();(twS().wars||[]).forEach(function(w){if(!w.end){wlMercYear(w);wlTruce(w);}});}
var _wlAge=ageUp;ageUp=function(){var a=S&&S.age;var r=_wlAge.apply(this,arguments);if(S&&S.alive&&S.age!==a){try{wlYear();}catch(e){if(window.SL_DEBUG)throw e;}}return r;};
var WL={S:wlS,year:wlYear,camp:wlCamp,firstKill:wlFirstKill,funeral:wlFuneral,famine:wlFamine,truce:wlTruce,night:wlNightRaid,kidnap:wlKidnap,kidBack:wlKidBack,buyMerc:wlBuyMerc,legend:wlLegend,eyeHunt:wlEyeHunt,scroll:wlScroll};
window.WL=WL;TW_API.end=twEnd;TW_API.fight=TW_API.fight;if(window.ShinobiLife)window.ShinobiLife.wl=WL;
