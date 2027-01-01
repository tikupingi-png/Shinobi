/* ---------- Warring States life (wslife.js, v0.5.142+, wl* prefix, S.wl, api window.WL) ----------
   Tiku's 40 approved Warring States ideas (Dec 19 "Build"), on top of tilewar.js (clan wars) and sengoku.js (era core).
   Part 1: training camps (1), first kill (2), funerals (3), famine (4), truce flags (5), night raids on compounds + kidnapping (6, 24),
   mercenary clans (7), legendary duels remembered in later eras (8), Uchiha eye hunts (9). */
function wlS(){if(!S)return null;var w=S.wl;if(!w||typeof w!=='object')w=S.wl={};w.leg=w.leg||[];w.kid=w.kid||[];w.y=w.y||{};return w;}
function wlWS(){try{return typeof twWS==='function'?twWS():wsEra();}catch(e){return false;}}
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
function wlScroll(k,re){var cid=twCid(k),C=cid&&CLAN[cid];if(!C||typeof tcMakeCopy!=='function')return null;var pool=[];C.nodes.forEach(function(n){if(n.type==='passive'||(n.branch||'').indexOf('mangekyo')===0||'CBA'.indexOf(n.rank||'')<0)return;var r=n.requirements||{};if((r.kekkei_genkai||[]).length||r.kg)return;(n.technique_ids||[]).forEach(function(t){if(D.techs[t]&&(!re||re.test(D.techs[t].n)))pool.push(t);});});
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
   WL_REL[w.foe]&&wlRelicOf(w.foe)===w.foe?{text:WL_REL[w.foe][0]+' Steal '+WL_REL[w.foe][1],fn:function(){wlRelicSteal(w);}}:null,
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
function wlLegYear(){var w=wlS();if(wsEra()||!w.leg.length||R()>0.25)return;var L=pickA(w.leg);wlLog('📜 '+pickA(['Children in the training grounds still act out your duel with '+L.n+' (year '+L.y+').','An old storyteller in the market tells the tale of your fight with '+L.n+' at '+L.at+'. He gets half of it wrong.','A young shinobi asks you whether the story of you and '+L.n+' is true.']));S.rep=(S.rep||0)+1;}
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
/* ===== part 2: politics — secret letters (10), defecting (11), daimyō court (12), failing peace marriages & scandals (13, 32),
   a spy in your own family (25), clan civil war over the headship (33), blood debts (34), assassin clans (29) ===== */
// 10. secret letters with an enemy clan's child
function wlPen(){var wl=wlS();if(!wlWS()||S.age<9||S.age>16||wl.pen||R()>0.18)return;var k=wlMyFoe(true),cid=twCid(k),en=null;try{if(window.WS&&WS.foe)en=WS.foe(cid,true);}catch(e){}if(!en||!en.name)return;
  wlMod('✉️ A letter in a hollow tree','Tucked into a hollow tree on the border you find a letter: "Whoever reads this: I am tired of the war. — '+en.name.split(' ')[0]+'". The handwriting is a child\u2019s. The crest on the wax is the '+twCN(k)+'.',[
   {text:'✉️ Write back',fn:function(){wl.pen={k:k,n:en.name,cid:en.cid||null,b:20,y:curYear(),n2:1};wlLog('✉️ You wrote back to '+en.name+' of the '+twCN(k)+'. A secret only the two of you know.','good');}},
   {text:'🗣️ Hand it to your clan elders',fn:function(){S.clanStanding=clamp((S.clanStanding||40)+4,0,100);wlLog('🗣️ You gave the letter to the elders. They set a trap at the hollow tree.');}},
   {text:'🔥 Burn it',fn:function(){wlLog('🔥 You burned the letter.');}}]);}
function wlPenYear(){var p=S&&S.wl&&S.wl.pen;if(!p||p.end||!wlWS())return;p.n2++;
  if(R()<0.12){p.end='found';S.clanStanding=clamp((S.clanStanding||40)-12,0,100);wlLog('😨 Your clan found your letters to '+p.n+'. The elders are furious; you are watched now.','bad');return;}
  var ch=[{text:'✉️ Keep writing',fn:function(){p.b=Math.min(100,p.b+10);wlLog('✉️ Another letter to '+p.n+' (friendship '+p.b+').');}}];
  if(p.b>=40)ch.push({text:'🤝 Meet in secret',fn:function(){p.b=Math.min(100,p.b+15);p.met=1;S.happiness=clamp((S.happiness||50)+5,0,100);wlLog('🤝 You met '+p.n+' at the border at night. Two kids from enemy clans, laughing.','good');}});
  if(p.b>=60&&S.age>=14)ch.push({text:'🕊️ Plan peace between your clans',fn:function(){var w=twAt(p.k);if(R()<0.4+p.b/250){if(w)twEnd(w,'peace');twGwSet(p.k,'Truce');p.peace=curYear();wlLog('🕊️ You and '+p.n+' talked your clans into a truce. Nobody knows it started with letters.','good');}else wlLog('🕊️ The elders on both sides laughed at the idea. Not yet.');}});
  ch.push({text:'🛑 Stop writing',fn:function(){p.end='stop';}});wlMod('✉️ Letters to '+p.n,'Your secret friend in the '+twCN(p.k)+' writes again.',ch);}
// the friend warns you before attacks and won't fight you
var _wlStart=twStart;twStart=function(foe,why,o){var p=S&&S.wl&&S.wl.pen;if(p&&!p.end&&p.k===foe&&p.b>=50){o=o||{};o.mom=Math.max(o.mom||50,56);}var w=_wlStart.apply(this,arguments);if(w&&p&&!p.end&&p.k===foe&&p.b>=50)twLog(w,'✉️ '+p.n+' warned you in a letter before the war began.','good');return w;};
// 11. defecting to another clan
function wlDefCan(){if(!wlWS())return 'Only in the Warring States';if(S.age<14)return '14+';if(twRole()==='head')return 'A clan head cannot defect (step down first)';var d=S.wl&&S.wl.def;if(d&&d.y===curYear())return 'You just changed banners';return '';}
function wlDefect(k){var why=wlDefCan();if(why){toast(why);return;}var wl=wlS(),from=gwMine(),fn=twCN(from);if(k===from)return;var prev=wl.def;wl.def={to:k,from:prev?prev.from:from,y:curYear(),n:(prev?prev.n:0)+1};
  (twS().wars||[]).slice().forEach(function(w){twEnd(w,'peace');});twGwSet(from,'Feud');S.rep=(S.rep||0)-5;wl.price=Math.round(({apex:30000,kage:20000,elite:12000,normal:6000}[gwClan(from).tr]||6000)*(0.8+R()*0.4)/100)*100;
  S.titles=S.titles||[];if(S.titles.indexOf('Turncoat')<0)S.titles.push('Turncoat');wlLog('🏳️ You left the '+fn+' and now fight under the '+twCN(k)+' banner. The '+fn+' put a price of '+fmt(wl.price)+' ryō on your head.','bad');wlTl('🏳️ Defected from the '+fn+' to the '+twCN(k)+'.','bad');try{GWV.dirty=2;}catch(e){}}
var _wlMine=gwMine;gwMine=function(){var d=S&&S.wl&&S.wl.def;if(d&&d.to&&wsEra()&&GW_CL[d.to])return d.to;return _wlMine.apply(this,arguments);};GW_API.mine=gwMine;
function wlHunters(){var wl=S&&S.wl;if(!wl||!wl.def||!wl.price||!wlWS()||R()>0.35)return;var f=wl.def.from,en=twEnemy(f,{lv:2});
  wlMod('🗡️ Bounty hunters','Two hunters from the '+twCN(f)+' found you. The price on your head is '+fmt(wl.price)+' ryō.',[{text:'⚔️ Fight',fn:function(){wlFight('Hunters from your old clan',en,function(){wl.price=Math.round(wl.price*1.15/100)*100;wlLog('🗡️ You killed the hunters your old clan sent. The price on your head went up.','info');},null,{lethal:true,dc:0.05,cause:'Killed by bounty hunters from your old clan'});}},
   {text:'💰 Pay them off (half the price)',fn:function(){var c=Math.round(wl.price/2);if((S.ryo||0)>=c){S.ryo-=c;wlLog('💰 You paid the hunters to go home and lie.');}else wlLog('💰 You could not pay. They will be back.','bad');}}]);}
// 12. the daimyō court
function wlCourt(){if(!wlWS()||S.age<16||R()>0.15||!wlOnce('court',2))return;var wl=wlS(),dm=pickA(Object.keys(TW_DM).slice(0,5));
  wlMod('🏯 The '+TW_DM[dm]+'\u2019s court','You are summoned to the '+TW_DM[dm]+'\u2019s court with other clan envoys. Silk, incense, and a lord who likes to be adored.',[
   {text:'🙇 Bow deeply',fn:function(){wl.court=1.15;wlLog('🙇 You bowed and kept quiet. Your clan\u2019s next contract will pay a little more.');}},
   {text:'🎐 Flatter the lord',fn:function(){if(R()<0.55){wl.court=1.4;wlLog('🎐 The Daimyō loved your poem about his eyebrows. Your clan\u2019s contracts pay much more now.','good');}else{wl.court=0.8;wlLog('🎐 Your flattery was so obvious the whole court laughed. Contracts pay less for a while.','bad');}}},
   {text:'😤 Insult him to his face',fn:function(){wl.court=0;wl.courtY=curYear();S.rep=(S.rep||0)+6;S.titles=S.titles||[];if(S.titles.indexOf('The One Who Spat at the Daimyō')<0)S.titles.push('The One Who Spat at the Daimyō');wlLog('😤 You told the Daimyō what the clans think of him. No contracts for five years, but every warrior in the land knows your name.','bad');}}]);}
var _wlOffer=twOffer;twOffer=function(){var wl=S&&S.wl;if(wl&&wl.court===0&&curYear()-(wl.courtY||-999)<5)return null;var o=_wlOffer.apply(this,arguments);if(o&&wl&&wl.court){o.pay=Math.round(o.pay*wl.court/100)*100;if(o.rv)o.rv.pay=Math.round(o.rv.pay*wl.court/100)*100;}return o;};
// 13 + 32. peace marriages that fail, alliances broken by scandal
function wlScandal(){if(!wlWS()||!S.cdp||!S.cdp.r||R()>0.1)return;var L=Object.keys(S.cdp.r).filter(function(c){var r=S.cdp.r[c];return r.mb&&(r.st==='truce'||r.st==='ally');});if(!L.length||!wlOnce('scan',3))return;
  var c=pickA(L),k=twGwKey(c),nm=cname(c),what=pickA(['the bride was caught with a lover from your clan','the groom insulted the bride\u2019s father at the wedding feast','the bride ran home and says she was mistreated','a child of the marriage died, and each clan blames the other']);
  wlMod('💔 A marriage scandal','The marriage that sealed your peace with the '+nm+' is falling apart: '+what+'.',[
   {text:'💰 Cover it up (5,000 ryō)',fn:function(){if((S.ryo||0)>=5000){S.ryo-=5000;wlLog('💰 Gifts and quiet words saved the marriage pact with the '+nm+'.');}else{wlBreakPact(c,k,nm);}}},
   {text:'🙇 Apologise publicly',fn:function(){if(R()<0.6){cdpRel(c,-10);S.rep=(S.rep||0)-3;wlLog('🙇 Your clan apologised. The '+nm+' accepted, coldly.');}else wlBreakPact(c,k,nm);}},
   {text:'😤 Defend your clan\u2019s honour',fn:function(){wlBreakPact(c,k,nm);}}]);}
function wlBreakPact(c,k,nm){try{var r=S.cdp.r[c];r.mb=0;r.oath=false;cdpSet(c,'feud');}catch(e){}if(k){twGwSet(k,'Feud');if(R()<0.5)twStart(k,'feud',{});}wlLog('💔 The marriage pact with the '+nm+' is broken. The old feud is back.','bad');}
// 25. a spy in your own family
function wlSpySib(){if(!wlWS()||S.age<14||R()>0.06||!(twS().wars||[]).length||!wlOnce('sibspy',8))return;var sib=(S.fam||[]).filter(function(f){return f&&f.alive!==false&&f.sib;});if(!sib.length)return;var sb=pickA(sib),w=pickA(twS().wars),f=twCN(w.foe);
  wlMod('🕵️ A spy in the family','You follow '+sb.name+' at night and watch them hand a letter to a '+f+' scout. Your own '+(sb.sex==='f'?'sister':'brother')+' is spying for the enemy.',[
   {text:'⚖️ Expose them to the clan',fn:function(){sb.alive=false;sb.exiled=1;sb.role=(sb.role||'')+' (exiled as a traitor)';twShift(w,6,'The traitor in your clan was found');S.happiness=clamp((S.happiness||50)-12,0,100);wlLog('⚖️ You exposed '+sb.name+'. They were exiled from the clan. Your mother will not look at you.','bad');}},
   {text:'🔁 Turn them into a double agent',fn:function(){var t=gwBuild().tiles.filter(function(x){return gwOwner(x.id)===w.foe;});if(t.length){var g=twG();g.spy[pickA(t).id]=curYear();}sb.rel=clamp((sb.rel||50)+10,0,100);twShift(w,5,sb.name+' now feeds the '+f+' lies');wlLog('🔁 '+sb.name+' now works for you, feeding the '+f+' false reports.','good');}},
   {text:'🤐 Say nothing',fn:function(){w.spySib=1;wlLog('🤐 You kept your sibling\u2019s secret. The '+f+' always seem to know where your clan will be.','bad');}}]);}
// 33. clan civil war over the headship
function wlCivil(){if(!wlWS()||S.age<12||R()>0.04||!wlOnce('civ',10))return;var me=S.age>=18&&(S.level||1)>=30&&!(typeof khIsHead==='function'&&khIsHead());var a=wlKin()(false),b=wlKin()(false);if(a.name===b.name)b=genEnemy('B',{});
  var ch=[{text:'Back '+a.name,fn:function(){wlCivEnd(R()<0.5?a.name:b.name,a.name);}},{text:'Back '+b.name,fn:function(){wlCivEnd(R()<0.5?a.name:b.name,b.name);}}];
  if(me)ch.unshift({text:'⚔️ Claim the headship yourself (duel)',fn:function(){wlFight('Duel for the headship',a,function(){S.clanStanding=clamp((S.clanStanding||40)+20,0,100);S.titles=S.titles||[];if(S.titles.indexOf('Clan Heir')<0)S.titles.push('Clan Heir');try{if(S.ws)S.ws.claim=curYear();}catch(e){}wlLog('⚔️ You beat '+a.name+' and the elders named you heir. The clan civil war is over.','good');},function(){S.clanStanding=clamp((S.clanStanding||40)-15,0,100);wlLog('⚔️ '+a.name+' beat you and took the heir\u2019s seat. You are watched now.','bad');},{lethal:false});}});
  (twS().wars||[]).forEach(function(w){w.mor=clamp(w.mor-10,0,100);});
  wlMod('⚔️ Clan civil war','Two heirs claim the headship of your clan: '+a.name+' and '+b.name+'. Clansmen take sides and blood is spilled inside the compound. (Morale −10 in every war.)',ch);}
function wlCivEnd(win,backed){var ok=win===backed;S.clanStanding=clamp((S.clanStanding||40)+(ok?10:-10),0,100);wlLog('⚔️ The civil war is over: '+win+' won.'+(ok?' You backed the winner.':' You backed the loser.'),ok?'good':'bad');}
// 34. blood debts
function wlDebt(){var wl=wlS();if(!wlWS()||S.age<12)return;
  if(!wl.debt&&(twS().wars||[]).length&&R()<0.1){var al=null;try{if(window.WS&&WS.foe)al=WS.foe(S.clan,S.age<16);}catch(e){}if(!al||!al.name)return;wl.debt={n:al.name,y:curYear()};wlLog('🩸 '+al.name+' threw themselves between you and a blade that would have killed you. You owe them a blood debt.','info');return;}
  var d=wl.debt;if(d&&!d.done&&curYear()-d.y>=2&&R()<0.4){wlMod('🩸 '+d.n+' calls in the blood debt',d.n+' comes to you at night. "You owe me your life. Now I need something."',[
    {text:'🩸 Pay the debt (help them in a duel)',fn:function(){var en=twEnemy(wlMyFoe(false),{});wlFight('Paying a blood debt',en,function(){d.done='paid';S.rep=(S.rep||0)+3;wlLog('🩸 You fought '+en.name+' for '+d.n+'. The blood debt is paid.','good');},function(){d.done='paid';wlLog('🩸 You lost, but you came. '+d.n+' calls the debt paid.');},{lethal:true});}},
    {text:'💰 Pay in ryō (8,000)',fn:function(){if((S.ryo||0)>=8000){S.ryo-=8000;d.done='paid';wlLog('💰 '+d.n+' took the money. Something between you is broken.');}else{d.done='broken';wlBrokeDebt(d);}}},
    {text:'🚫 Refuse',fn:function(){d.done='broken';wlBrokeDebt(d);}}]);}}
function wlBrokeDebt(d){S.rep=(S.rep||0)-6;S.titles=S.titles||[];if(S.titles.indexOf('Debt Breaker')<0)S.titles.push('Debt Breaker');wlLog('🚫 You refused '+d.n+'\u2019s blood debt. Word spreads.','bad');}
// 29. assassin clans for hire
TW_OPS.hire={r:['head'],e:'🥷',n:'Hire assassins for their clan head',d:'A clan of assassins for hire. The stronger the head, the more it costs, and they might turn on you.'};
function wlHireCost(k){return {apex:60000,kage:30000,elite:15000,normal:8000}[gwClan(k).tr]||8000;}
TW_OPF.hire=function(w){var k=w.foe,c=wlHireCost(k),f=twCN(k);if((S.ryo||0)<c){toast('Needs '+fmt(c)+' ryō');twS().ap++;return;}S.ryo-=c;var hd=null;try{hd=gwHead(k);}catch(e){}var tier=(hd&&hd.tr)||gwClan(k).tr;
  if(R()<0.2){var en=genEnemy('A',{});en.name='an assassin you hired';wlLog('🥷 The assassins took your money, and the '+f+'\u2019s money, and came for you.','bad');wlFight('Your own assassins turn on you',en,function(){wlLog('🥷 You killed the assassin who came for you.');},null,{lethal:true,dc:0.05});return;}
  if(tier==='apex'||R()>({kage:0.3,elite:0.5,normal:0.65}[tier]||0.5)){twShift(w,-3,'The assassins failed against the '+f+' head');return;}
  if(hd&&hd.id){try{if(typeof ksKill==='function')ksKill(hd.id,hd.n);else{S.killed=S.killed||{};S.killed[hd.id]=curYear();}}catch(e){S.killed=S.killed||{};S.killed[hd.id]=curYear();}}
  try{twG().hd[k]=null;}catch(e){}w.fm=clamp(w.fm-25,0,100);twShift(w,15,'Your hired assassins killed '+((hd&&hd.n)||'the '+f+' clan head'));w.blood=1;};
function wlDefHTML(){if(!wlWS()||twRole()==='head'||S.age<14)return '';var wl=S.wl||{},me=gwMine(),L=Object.keys(GW_CL).filter(function(k){return k!==me&&gwClan(k).nat===gwClan(me).nat&&!twFallen(k);}).slice(0,6);
  return '<h3>🏳️ Change banners</h3><div class="card muted">'+(wl.def?'You fight for the '+esc(twCN(wl.def.to))+' (born '+esc(twCN(wl.def.from))+'). Price on your head: '+fmt(wl.price||0)+' ryō.':'Defect to another clan: your old clan puts a price on your head and sends hunters.')+'<div>'+L.map(function(k){return '<button class="chip actchip" data-a="tw" data-g="def|'+k+'">'+esc(twCN(k))+'</button>';}).join(' ')+'</div></div>';}
TW_ACTX.def=function(p){wlDefect(p[1]);};
var _wlXH2=twExtraHTML;twExtraHTML=function(){var h=_wlXH2.apply(this,arguments);try{var p=S.wl&&S.wl.pen;if(p)h+='<div class="muted">✉️ Secret letters with '+esc(p.n)+' ('+esc(twCN(p.k))+'): '+(p.end==='found'?'found out by your clan':p.end?'stopped':'friendship '+p.b)+'</div>';
  if(S.wl&&S.wl.debt&&!S.wl.debt.done)h+='<div class="muted">🩸 You owe '+esc(S.wl.debt.n)+' a blood debt.</div>';h+=wlDefHTML();}catch(e){}return h;};
/* ===== part 3: legends — young Hiruzen & co (14), the Uchiha stone tablet (15), Ashina's sealing lessons (16), joint battle formations (17),
   outcasts you take in (18), sacred relics (26), ronin duels (30), mountain hermits (31), war poets (35), clan banners (36), bandit clans (38) ===== */
// 14. the young Third generation (Founding era, for those born in the Warring States)
var WL_KIDS=[['char_hiruzen_sarutobi','Hiruzen Sarutobi'],['char_danzo_shimura','Danzō Shimura'],['char_koharu_utatane','Koharu Utatane'],['char_homura_mitokado','Homura Mitokado']];
function wlYoung(){if(wsDiverged())return;var wl=wlS(),y=curYear();if(wl.yg||y<9||y>20||!(S.by<0)||S.village!=='village_konoha'||S.age<20||R()>0.4)return;var L=WL_KIDS.filter(function(p){return TL[p[0]]&&canonAlive(p[0],y);});if(L.length<2)return;wl.yg=y;
  wlMod('🍃 Tobirama\u2019s students','On the training ground behind the Senju compound, Tobirama drills a group of children: '+L.map(function(p){return p[1].split(' ')[0];}).join(', ')+'. He sees you watching. "You fought in the old wars. Teach them something I can\u2019t."',
   L.map(function(p){return {text:'🎓 Take '+p[1].split(' ')[0]+' under your wing',fn:function(){wl.yg=p[0];twBond(p[0],35);if(p[0]==='char_hiruzen_sarutobi'){S.titles=S.titles||[];if(S.titles.indexOf('Teacher of the Third')<0)S.titles.push('Teacher of the Third');}wlLog('🎓 You took '+p[1]+' under your wing. They will remember who taught them in the years when the village was young.','good');wlTl('🎓 Mentored young '+p[1]+'.','good');}};}).concat([{text:'Teach them all a little',fn:function(){L.forEach(function(p){twBond(p[0],12);});wlLog('🎓 You taught Tobirama\u2019s whole class for a season.','good');}}]));}
// 15. the Uchiha stone tablet
function wlTablet(){var wl=wlS();if(!S.kg)return;var sh=!!S.kg.kg_sharingan,ms=!!(S.kg.kg_mangekyo_sharingan||(S.mk&&S.mk.m)),rin=!!S.kg.kg_rinnegan,lv=rin?3:ms?2:sh?1:0;
  var can=lv&&(S.clan==='clan_uchiha'||wlRelicMine('uchiha'));if(!can||(wl.tab||0)>=lv||R()>0.35)return;wl.tab=lv;
  var msg={1:'With the Sharingan you can read only part of it: the story of the Sage of Six Paths and a promise that the world can be made one. It sounds like salvation.',2:'With the Mangekyō, more of the tablet opens: the Sage\u2019s power, the moon, and a plan to cast one great dream over the world. The text is careful, almost too careful.',3:'With the Rinnegan you read all of it, and see what the others missed: the words were changed. Someone wanted the Uchiha to chase the moon. The tablet is a trap left for your clan.'}[lv];
  wlMod('🪨 The stone tablet','Under the seventh tatami mat of the Naka Shrine lies the Uchiha stone tablet.\n'+msg,[{text:'Remember it',fn:function(){S.xp=(S.xp||0)+150*lv;S.titles=S.titles||[];var t=lv===3?'Reader of the True Tablet':'Reader of the Tablet';if(S.titles.indexOf(t)<0)S.titles.push(t);wlLog('🪨 You read the Uchiha stone tablet ('+['','Sharingan','Mangekyō','Rinnegan'][lv]+' level).','kg');}}]);}
// 16. Ashina Uzumaki teaches sealing
function wlAshina(){var wl=wlS(),y=curYear();if(!wlWS()||S.age<14||S.clan==='clan_uzumaki'||(wl.ash||0)>=2||R()>0.15)return;if(!twAlive('char_ashina_uzumaki'))return;var r=gwRel('uzumaki');if(r!=='Ally'&&r!=='Vassal'&&!(S.ws&&S.ws.rel&&(S.ws.rel.clan_uzumaki||0)>=30))return;
  wlMod('🌀 Ashina Uzumaki','Ashina Uzumaki, head of the Uzumaki, visits your clan to talk alliance. He notices you watching his sealing tags. "Your clan has been a friend to Uzushio. Sit. I\u2019ll show you something."',[
   {text:'📜 Learn sealing from Ashina',fn:function(){var t=wlScroll('uzumaki',/Seal|Sealing|Barrier/);wl.ash=(wl.ash||0)+1;twBond('char_ashina_uzumaki',10);if(t)wlLog('🌀 Ashina Uzumaki taught you '+t+'.','good');else wlLog('🌀 Ashina taught you to read seals. Nothing new to learn this time.');}},
   {text:'Thank him and decline',fn:function(){twBond('char_ashina_uzumaki',3);}}]);}
// 17. joint battle formations (Hagoromo + Uchiha, and every war pact)
function wlFormPartner(w){var me=gwMine();var P=(TW_PACT[me]||[]).filter(function(k){return (w.al||[]).indexOf(k)>=0;});return P[0]||null;}
TW_OPS.form={r:['striker','cmd','head'],e:'🛡️',n:'Joint battle formation',d:'Fight as one army with your pact allies (Hagoromo with the Uchiha, Sarutobi with the Senju...).'};
var _wlCanOp=twCanOp;twCanOp=function(w,op){var r=_wlCanOp.apply(this,arguments);if(!r&&op==='form'&&!wlFormPartner(w))return 'No pact ally fights in this war';return r;};
TW_OPF.form=function(w,a,se){var p=wlFormPartner(w),pn=twCN(p);twFight(w,{lv:-4,title:se+' joint formation with the '+pn,lethal:true,dc:0.02,tile:w.ct[0],done:function(r,en){if(r==='win'){twShift(w,12,'Your clan and the '+pn+' fought as one army and broke '+en.name+'\u2019s line',w.ct[0]);w.fm=clamp(w.fm-6,0,100);}else twShift(w,-5,'The joint formation with the '+pn+' fell apart');}});};
// 18. outcasts you can take in
function wlOutcast(){var wl=wlS();if(!wlWS()||S.age<14||R()>0.07||!wlOnce('out',4))return;var cl=pickA(['clan_senju','clan_uchiha']);if(S.clan===cl)cl=cl==='clan_senju'?'clan_uchiha':'clan_senju';var en=null;try{if(window.WS&&WS.foe)en=WS.foe(cl,false);}catch(e){}if(!en||!en.name)return;var cn=cl==='clan_senju'?'Senju':'Uchiha';
  wlMod('🚶 An outcast at the gate',en.name+', cast out of the '+cn+' for refusing an order, stands at your clan\u2019s gate in the rain. "I have nowhere else to go."',[
   {text:'🏠 Take them in',fn:function(){wl.out=wl.out||[];wl.out.push({n:en.name,cl:cl,y:curYear()});(twS().wars||[]).forEach(function(w){w.mor=clamp(w.mor+3,0,100);});wlLog('🏠 You took in '+en.name+', an outcast '+cn+'. They fight for your clan now.','good');}},
   {text:'🚪 Turn them away',fn:function(){wlLog('🚪 You closed the gate on '+en.name+'.');}},
   {text:'🗡️ Hand them back to the '+cn,fn:function(){try{if(window.WS&&WS.rel)WS.rel(cl,10);}catch(e){}S.rep=(S.rep||0)-2;wlLog('🗡️ You handed '+en.name+' back to the '+cn+'. They were not seen again.','bad');}}]);}
var _wlSideP=twSideP;twSideP=function(w,us){var p=_wlSideP.apply(this,arguments);try{if(us&&S.wl){p+=Math.min(3,(S.wl.out||[]).length)*0.7+Math.min(4,(S.wl.ban||0))*0.5;}}catch(e){}return p;};
// 26. sacred clan relics
var WL_REL={uchiha:['🪨','the Uchiha stone tablet'],senju:['📿','the Senju first-head necklace'],uzumaki:['👹','the Uzumaki shrine masks'],hyuga:['🧿','the Hyūga main-house seal scroll'],hagoromo:['⚙️','the Hagoromo Six Paths rods']};
function wlRelicOf(k){var wl=S&&S.wl,o=wl&&wl.rel&&wl.rel[k];return o||k;}
function wlRelicMine(k){return wlRelicOf(k)===gwMine();}
function wlRelicSteal(w){var k=w.foe;if(!WL_REL[k]||wlRelicOf(k)!==k)return false;var wl=wlS();wl.rel=wl.rel||{};wl.rel[k]=gwMine();w.fm=clamp(w.fm-20,0,100);twShift(w,8,'You stole '+WL_REL[k][1]);wlLog(WL_REL[k][0]+' You stole '+WL_REL[k][1]+'. The '+twCN(k)+' will tear the world apart to get it back.','good');wlTl(WL_REL[k][0]+' Stole '+WL_REL[k][1]+'.','good');return true;}
function wlRelicYear(){var wl=wlS();Object.keys(WL_REL).forEach(function(k){var h=wlRelicOf(k);if(h===gwMine())(twS().wars||[]).forEach(function(w){w.mor=clamp(w.mor+2,0,100);});});
  var mine=gwMine();if(WL_REL[mine]&&wlRelicOf(mine)===mine&&(twS().wars||[]).length&&R()<0.12&&S.age>=12){var w=pickA(twS().wars),en=twEnemy(w.foe,{young:S.age<15});
    wlMod(WL_REL[mine][0]+' Thieves in the shrine','In the night '+en.name+' of the '+twCN(w.foe)+' slips into your shrine to steal '+WL_REL[mine][1]+'.',[{text:'⚔️ Stop them',fn:function(){wlFight('Defend '+WL_REL[mine][1],en,function(){S.clanStanding=clamp((S.clanStanding||40)+6,0,100);wlLog(WL_REL[mine][0]+' You stopped the thief. '+WL_REL[mine][1].charAt(0).toUpperCase()+WL_REL[mine][1].slice(1)+' is safe.','good');},function(){wl.rel=wl.rel||{};wl.rel[mine]=w.foe;(twS().wars||[]).forEach(function(x){x.mor=clamp(x.mor-10,0,100);});wlLog(WL_REL[mine][0]+' The '+twCN(w.foe)+' stole '+WL_REL[mine][1]+'. Morale −10.','bad');},{lethal:S.age>=15});}}]);}}
// 30. ronin who duel you for fame
function wlRonin(){if(!wlWS()||S.age<15||R()>0.15||!wlOnce('ron'))return;var rk=(S.level||1)>=50?'A':(S.level||1)>=30?'B':'C',en=null;try{en=canonEnemy(rk,{allowKage:false,minAge:18});}catch(e){en=genEnemy(rk,{});}
  wlMod('🎋 A wandering ronin','A clanless shinobi, '+en.name+', blocks the mountain road. "They say you are strong. I want to see it. Winner keeps the other\u2019s name in their stories."',[
   {text:'⚔️ Accept the duel',fn:function(){wlFight('Ronin duel',en,function(){S.rep=(S.rep||0)+3;S.xp=(S.xp||0)+80;var wl=wlS();wl.ronin=(wl.ronin||0)+1;wlLog('🎋 You beat the ronin '+en.name+'. Another story about you on the roads.','good');},function(){wlLog('🎋 '+en.name+' beat you and walked away laughing.','bad');});}},
   {text:'Walk around them',fn:function(){wlLog('🎋 You walked around the ronin. They spat on the road.');}}]);}
// 31. mountain hermits who teach forbidden arts
function wlHermit(){var wl=wlS();if(!wlWS()||S.age<16||R()>0.06||!wlOnce('her',5))return;var L=Object.keys(TC_FORBID||{}).filter(function(t){if(!D.techs[t])return false;var n=tcMakeCopy(t);return n&&n.rank!=='S'&&!S.learned[n.id]&&!(n.requirements&&(n.requirements.kekkei_genkai||[]).length);});if(!L.length)return;var t=pickA(L),T=D.techs[t];
  wlMod('🏔️ The mountain hermit','A hermit who lives above the clouds knows '+T.n+', a forbidden art. "For 20,000 ryō and a little of your life, I will teach you."',[
   {text:'📜 Pay and learn '+T.n,fn:function(){if((S.ryo||0)<20000){wlLog('🏔️ You could not pay the hermit.');return;}S.ryo-=20000;var n=tcMakeCopy(t);if(n)S.learned[n.id]=1;S.health=Math.max(10,(S.health||100)-15);S.titles=S.titles||[];if(S.titles.indexOf('Student of the Forbidden')<0)S.titles.push('Student of the Forbidden');wlLog('🏔️ The hermit taught you the forbidden '+T.n+'. It took something out of you (health −15).','kg');}},
   {text:'Leave the mountain',fn:function(){}}]);}
// 35. war poets
function wlPoet(){var wl=wlS();var ep=S.tw&&S.tw.ep&&S.tw.ep.length,lg=wl.leg.length;if(!wlWS()||!(ep||lg)||R()>0.2||!wlOnce('poet',2))return;var nm=ep?S.tw.ep[S.tw.ep.length-1][1]:S.name;
  wlMod('🪶 A war poet','A travelling poet wants to write a ballad about "'+nm+'". "For a small gift, every inn from here to the sea will sing it."',[
   {text:'💰 Pay the poet (2,000 ryō)',fn:function(){if((S.ryo||0)<2000)return;S.ryo-=2000;wl.fear=(wl.fear||0)+10;S.rep=(S.rep||0)+3;wlLog('🪶 The ballad of "'+nm+'" spreads from inn to inn. Enemies fear you more (fear '+wl.fear+').','good');}},
   {text:'🤫 Ask them to stay silent',fn:function(){wlLog('🪶 You sent the poet away. Some warriors prefer to stay unknown.');}}]);}
// 36. clan banners: the strongest colours make weak squads hesitate
var _wlNC2=newCombat;newCombat=function(spec){var c=_wlNC2.apply(this,arguments);try{var tw=spec&&spec.tw;if(tw&&tw.foe&&wlWS()){var mt=TW_TIERP[gwClan(gwMine()).tr]||3,ft=TW_TIERP[gwClan(tw.foe).tr]||3,fear=(S.wl&&S.wl.fear)||0;if(mt-ft>=4||(fear&&R()<fear/100)){c.e.mods.push({k:'atk',v:-8,t:99,n:'Fears your banner',fight:1});c.log.push('🎌 '+c.e.name+' sees the '+twCN(gwMine())+' banner and falters.');}}}catch(e){}return c;};
try{if(window.combatAPI)combatAPI.newCombat=newCombat;}catch(e){}
// 38. scattered clans become bandits
function wlBandits(){var f=S.tw&&S.tw.fall;if(!f||!wlWS())return;var L=Object.keys(f).filter(function(k){return f[k].how==='scatter';});if(!L.length||R()>0.25||!wlOnce('band'))return;var k=pickA(L),nm=twCN(k),en=twEnemy(k,{lv:-2});
  wlMod('🏴 Bandits on your roads','Survivors of the scattered '+nm+' clan have turned bandit. They burn a village on your land and rob your caravans.',[
   {text:'⚔️ Hunt them down',fn:function(){wlFight('Bandit hunt: the last of the '+nm,en,function(){S.ryo=(S.ryo||0)+1200;wlLog('🏴 You broke the '+nm+' bandits and took back the stolen goods.','good');},function(){S.ryo=Math.max(0,(S.ryo||0)-1500);wlLog('🏴 The '+nm+' bandits got away with your caravan.','bad');},{lethal:true});}},
   {text:'🎌 Offer them your banner (3,000 ryō)',fn:function(){if((S.ryo||0)>=3000){S.ryo-=3000;var wl=wlS();wl.ban=(wl.ban||0)+1;wlLog('🎌 The '+nm+' survivors swore to your banner. Your clan grows stronger.','good');}else wlLog('🎌 You could not pay them. They went back to the roads.','bad');}}]);}
var _wlXH3=twExtraHTML;twExtraHTML=function(){var h=_wlXH3.apply(this,arguments);try{var wl=S.wl||{},me=gwMine(),c=gwClan(me),rel=Object.keys(WL_REL).filter(function(k){return wlRelicOf(k)===me;});
  h+='<h3>🎌 Your banner</h3><div class="card muted"><span style="display:inline-block;width:14px;height:14px;border-radius:3px;background:'+esc(c.c||'#888')+';vertical-align:middle"></span> '+esc(twCN(me))+' · '+(GW_TIER[c.tr]||GW_TIER.normal)[0]+(wl.fear?' · 🪶 fear '+wl.fear:'')+((wl.out||[]).length?' · 🏠 outcasts '+wl.out.length:'')+(wl.ban?' · 🏴 sworn bandits '+wl.ban:'')+
   (rel.length?'<br>Sacred relics: '+rel.map(function(k){return WL_REL[k][0]+' '+esc(WL_REL[k][1])+(k!==me?' (stolen)':'');}).join(', '):'')+'<br>Weaker clans falter when they see a much stronger banner.</div>';}catch(e){}return h;};
/* ===== part 4: sieges & endings — wearing down a compound wall (21), escape tunnels (22), war trophies (23), child blood oaths (27),
   battlefield medics (28), the last stand (37), the peace festival (39), the dream of peace (40), your clan's legacy (19), the last survivor (20) ===== */
// 21. keep up the pressure and their compound wall weakens, season by season
TW_OPS.press={r:['striker','cmd','head'],e:'🧱',n:'Press their compound wall',d:'Keep the pressure on their compound for a season: each season their wall gets weaker and the siege easier.'};
function wlWall(w){w.wall=w.wall==null?3:w.wall;return w.wall;}
var _wlCanOp2=twCanOp;twCanOp=function(w,op){var r=_wlCanOp2.apply(this,arguments);if(!r&&op==='press'){if(!twSeat(w.foe))return 'Their compound is not on the map';if(wlWall(w)<=0)return 'Their wall is already broken';}return r;};
TW_OPF.press=function(w,a,se){var f=twCN(w.foe);twFight(w,{lv:-1,title:se+' pressure on the '+f+' wall',lethal:true,dc:0.03,tile:twSeat(w.foe),done:function(r){if(r==='win'){w.wall=Math.max(0,wlWall(w)-1);twShift(w,3,'Your clan kept the '+f+' compound under pressure all '+se.replace(/^\S+ /,'').toLowerCase()+' (wall '+w.wall+'/3)');}else twLog(w,'The '+f+' drove your men back from their wall.');}});};
var _wlChamp=twSiegeChamp;twSiegeChamp=function(k){var E=_wlChamp.apply(this,arguments);try{var w=twAt(k),lost=w?3-wlWall(w):0;if(lost)E.forEach(function(e){e.lv=Math.max(1,e.lv-lost*2);});}catch(e){}return E;};
var _wlSW=twSiegeWhy;twSiegeWhy=function(w){var r=_wlSW.apply(this,arguments);if(r&&/next to their compound/.test(r)&&w&&wlWall(w)===0)return '';return r;};
var _wlSH=twSiegeHTML;twSiegeHTML=function(w){var h=_wlSH.apply(this,arguments);if(h&&twSeat(w.foe))h=h.replace('</small>',' · their wall '+wlWall(w)+'/3</small>');return h;};
// 22. escape tunnels: a fallen clan's heir may get away and come back for revenge
var _wlFall=twFall;twFall=function(w,k,how){var wl=wlS(),esc0=how!=='vassal'&&R()<0.4,h=null;if(esc0){try{h=twHeir(k);}catch(e){}}var r=_wlFall.apply(this,arguments);
  try{if(esc0&&h&&h.n){S.captives=(S.captives||[]).filter(function(c){return c.tw!==k;});wl.rev=wl.rev||[];wl.rev.push({k:k,n:h.n,cid:h.id||null,y:curYear()});wlLog('🕳️ '+h.n+' escaped through a hidden tunnel under the '+twCN(k)+' compound. They will come back for revenge.','bad');}}catch(e){}return r;};
function wlRevenge(){var wl=wlS();(wl.rev||[]).forEach(function(v){if(v.done||curYear()-v.y<3||R()>0.3)return;v.done=1;var en=v.cid&&TL[v.cid]?twCanonEn(v.cid,v.n,'A'):twEnemy(v.k,{lv:6,rk:'A'});en.name=v.n;en.lv+=4;
  wlMod('🕳️ '+v.n+' returns','Years ago '+v.n+' crawled out of a tunnel under the burning '+twCN(v.k)+' compound. Now they stand at your door, grown, with the clan\u2019s last warriors behind them.',[{text:'⚔️ Finish it',fn:function(){wlFight('Revenge of the '+twCN(v.k)+' heir',en,function(){v.res='won';wlTro(v.n+'\u2019s blade');wlLog('🕳️ You ended '+v.n+'\u2019s revenge. The '+twCN(v.k)+' line is gone.','good');},function(){v.res='lost';var me=gwMine(),t=gwBuild().tiles.filter(function(x){return gwOwner(x.id)===me&&!twIsSeat(x.id);}).slice(0,3);t.forEach(function(x){gwFlip(x.id,v.k,'revenge');});wlLog('🕳️ '+v.n+' beat you and took back '+t.length+' tiles for the '+twCN(v.k)+'.','bad');},{lethal:true,dc:0.06});}}]);});}
// 23. war trophies in your compound
function wlTro(n){var wl=wlS();wl.tro=wl.tro||[];if(wl.tro.some(function(x){return x.n===n;}))return;wl.tro.push({n:n,y:curYear()});wlLog('🏆 '+n+' now hangs in your compound\u2019s trophy hall.','good');}
var WL_TRO={char_tajima_uchiha:'Tajima Uchiha\u2019s blade',char_butsuma_senju:'Butsuma Senju\u2019s armour',char_madara_uchiha:'Madara Uchiha\u2019s war fan cord',char_hashirama_senju:'a cutting from Hashirama\u2019s first tree',char_tobirama_senju:'Tobirama Senju\u2019s fur collar',char_izuna_uchiha:'Izuna Uchiha\u2019s headband',char_hikaku_uchiha:'Hikaku Uchiha\u2019s gauntlet',char_toka_senju:'Tōka Senju\u2019s war paint',char_ashina_uzumaki:'Ashina Uzumaki\u2019s seal brush'};
var _wlLeg=wlLegend;wlLegend=function(en,where){var r=_wlLeg.apply(this,arguments);try{var c=en&&(typeof en.canon==='string'?en.canon:en.cid);if(c&&en.lv>=40)wlTro(WL_TRO[c]||(en.name+'\u2019s '+pickA(['headband','blade','war banner','armour'])));}catch(e){}return r;};
var _wlFall2=twFall;twFall=function(w,k,how){var r=_wlFall2.apply(this,arguments);try{wlTro('the '+twCN(k)+' clan banner');}catch(e){}return r;};
// 27. child blood oaths at age 6
function wlOath(){var wl=wlS();if(!wlWS()||S.age!==6||wl.oath!=null)return;wl.oath=0;
  wlMod('🩸 The blood oath','At six, every child of your clan cuts their thumb on the clan blade and swears: never betray the clan, never spare its enemies, never run.',[
   {text:'🩸 Swear the oath',fn:function(){wl.oath=1;S.clanStanding=clamp((S.clanStanding||40)+8,0,100);wlLog('🩸 You swore the clan\u2019s blood oath at six. Breaking it will leave a scar.','info');}},
   {text:'✋ Pull your hand back',fn:function(){wl.oath=-1;S.clanStanding=clamp((S.clanStanding||40)-10,0,100);wlLog('✋ You would not swear. The elders will remember.','bad');}}]);}
function wlOathBreak(why){var wl=S&&S.wl;if(!wl||wl.oath!==1)return;wl.oath=2;S.trauma=(S.trauma||0)+12;S.happiness=clamp((S.happiness||50)-10,0,100);S.titles=S.titles||[];if(S.titles.indexOf('Oath-Scarred')<0)S.titles.push('Oath-Scarred');wlLog('🩸 You broke the blood oath you swore at six ('+why+'). The scar on your thumb burns at night.','bad');}
var _wlDef=wlDefect;wlDefect=function(k){var d0=S&&S.wl&&S.wl.def;var r=_wlDef.apply(this,arguments);if(S.wl&&S.wl.def!==d0)wlOathBreak('you left the clan');return r;};
var _wlSpare=twSpareHeir;twSpareHeir=function(){var r=_wlSpare.apply(this,arguments);wlOathBreak('you spared an enemy');return r;};
// 28. battlefield medics: tend the enemy wounded
TW_OPS.medic={r:['kid','striker','cmd','head'],e:'🩹',n:'Tend the enemy wounded',d:'Bind up their wounded after a battle. Peace gets closer; your clan likes it less.'};
TW_OPF.medic=function(w){w.med=(w.med||0)+1;w.fm=clamp(w.fm-2,0,100);S.clanStanding=clamp((S.clanStanding||40)-4,0,100);var kind=S.wl&&S.wl.fkT==='kind';try{if(window.WS&&WS.rel&&twCid(w.foe))WS.rel(twCid(w.foe),kind?12:6);}catch(e){}wlOathBreak('you saved an enemy');twLog(w,'🩹 You tended '+twCN(w.foe)+' wounded on the field'+(kind?' (they trust your kindness)':'')+'. Peace talks get easier (mercy '+w.med+').','good');};
var _wlTalk2=twTalk;twTalk=function(w,k){if(k==='cease'&&w.med){var m=w.mom;w.mom=Math.min(100,w.mom+4*w.med);var r=_wlTalk2.apply(this,arguments);if(!w.end)w.mom=m;return r;}return _wlTalk2.apply(this,arguments);};
// 37. the last stand: when your compound is about to fall, a clan head can burn their life to save it
var _wlMyFall=twMyFall;twMyFall=function(w){var me=this,args=arguments;if(w.lsDone)return _wlMyFall.apply(me,args);w.lsDone=1;var head=twRole()==='head',hd=null;try{hd=gwHead(gwMine());}catch(e){}
  var ch=[];if(head&&S.age>=16)ch.push({text:'🔥 Last stand: use the forbidden arts (costs your life)',fn:function(){w.mom=55;w.fm=clamp(w.fm-30,0,100);S.titles=S.titles||[];wlLog('🔥 You burned your life in a last stand at the gate. The '+twCN(w.foe)+' broke and ran. Your clan lives.','good');wlTl('🔥 Died in a last stand that saved the clan.','good');try{die('Burned their life in a last stand to save the clan compound');}catch(e){}}});
  else if(hd&&hd.n&&!hd.me)ch.push({text:'🙏 Beg '+hd.n+' to make a last stand',fn:function(){if(R()<0.6){w.mom=55;w.fm=clamp(w.fm-25,0,100);wlLog('🔥 '+hd.n+' used the forbidden arts in a last stand and gave their life. The compound stands.','good');if(hd.id){S.killed=S.killed||{};}try{twG().hd[gwMine()]=null;}catch(e){}}else _wlMyFall.apply(me,args);}});
  ch.push({text:'🏃 Get the children out through the tunnels',fn:function(){_wlMyFall.apply(me,args);wlLog('🕳️ You led the children out through the escape tunnels. The clan lives on in them.');}});
  wlMod('🔥 The compound is falling','The '+twCN(w.foe)+' are over the inner wall. There is one thing left.',ch);};
// 39. the peace festival after a long war
var _wlEnd2=twEnd;twEnd=function(w,res){var long=w&&!w.end&&curYear()-w.y0>=4;var r=_wlEnd2.apply(this,arguments);try{if(long&&res!=='lost'&&wlWS()&&S.age>=8)wlFestival(w);}catch(e){}return r;};
function wlFestival(w){var k=w.foe,en=null;try{if(window.WS&&WS.foe)en=WS.foe(twCid(k),S.age<18);}catch(e){}var nm=en&&en.name;
  wlMod('🏮 The peace festival','After '+(curYear()-w.y0)+' years of war, lanterns float down the river and the children of both clans are allowed to play together for one night.'+(nm?' '+nm+' of the '+twCN(k)+' asks you to dance.':''),[
   {text:'🏮 Dance'+(nm?' with '+nm.split(' ')[0]:''),fn:function(){S.happiness=clamp((S.happiness||50)+10,0,100);if(en&&en.cid&&typeof twBond==='function')twBond(en.cid,20);try{if(window.WS&&WS.rel)WS.rel(twCid(k),8);}catch(e){}wlLog('🏮 At the peace festival you danced'+(nm?' with '+nm:'')+'. For one night there were no clans.','good');}},
   {text:'🍶 Watch from the edge',fn:function(){S.happiness=clamp((S.happiness||50)+4,0,100);}}]);}
// 40. the dream of peace (end of the era)
function wlDream(){var wl=wlS(),y=curYear();if(wl.dream||y!==-1||S.age<10)return;wl.dream=1;var g=(S.ws&&S.ws.grief||[]).length,tw=S.tw||{},past=(tw.past||[]),won=past.filter(function(p){return p.res==='won';}).length,lost=past.filter(function(p){return p.res==='lost';}).length,fell=Object.keys(tw.fall||{}).length;
  var lines=[(g?'You buried '+g+' brother'+(g>1?'s and sisters':' or sister')+'.':'Your brothers and sisters lived. Most families cannot say that.'),past.length?'Your clan fought '+past.length+' wars: '+won+' won, '+lost+' lost.':'Your clan stayed out of the worst of it.',fell?fell+' clan'+(fell>1?'s':'')+' fell to you and will never rise again.':'',(S.wl.fkT?'You remember your first kill.':''),tw.fell?'Your own compound burned.':''].filter(Boolean);
  wlMod('🌅 A dream of peace','The last winter of the Warring States. You sit by the river where so much happened and look back:\n'+lines.join('\n')+'\nTomorrow there may be peace. What do you carry into it?',[
   {text:'🕊️ "Never again"',fn:function(){wl.dream='never';S.happiness=clamp((S.happiness||50)+10,0,100);S.trauma=Math.max(0,(S.trauma||0)-10);wlLog('🌅 You promised yourself: never again. You will fight so the next children don\u2019t have to.','good');}},
   {text:'⚔️ "It was worth it"',fn:function(){wl.dream='worth';S.rep=(S.rep||0)+5;wlLog('🌅 It was worth it. Every death bought what comes next.');}},
   {text:'🕯️ "I carry them with me"',fn:function(){wl.dream='carry';S.titles=S.titles||[];if(S.titles.indexOf('Keeper of the Fallen')<0)S.titles.push('Keeper of the Fallen');wlLog('🕯️ You will carry every name with you into the new age.','info');}}]);}
// 19. your clan's legacy in the Founding era
function wlLegacy(){if(wsDiverged())return;var wl=wlS(),y=curYear();if(wl.lgc||y<0||y>6||!(S.by<0)||S.age<18)return;var tw=S.tw||{},won=(tw.past||[]).filter(function(p){return p.res==='won';}).length,fell=Object.keys(tw.fall||{}).length,tiles=0;try{tiles=gwTiles(_wlMine());}catch(e){}
  var score=won*2+fell*3+(wl.leg||[]).length+(tiles>=15?2:0);if(score<4)return;wl.lgc=1;var cn=twCN(_wlMine());
  wlMod('🏛️ Your clan\u2019s legacy','The new village remembers who carried it through the wars. The founders offer to honour the '+cn+' clan.',[
   {text:'🏘️ A district named after the '+cn,fn:function(){wl.lgc='district';wlLog('🏘️ The '+cn+' District is marked out in the new village. Your clan earns rent from it every year.','good');}},
   {text:'🗿 A statue on the training ground',fn:function(){wl.lgc='statue';S.rep=(S.rep||0)+10;wlLog('🗿 A stone statue of the '+cn+' war heroes stands on the training ground.','good');}},
   {text:'🏯 A building: the '+cn+' hall',fn:function(){wl.lgc='hall';S.clanStanding=clamp((S.clanStanding||40)+15,0,100);wlLog('🏯 The '+cn+' Hall is built in the heart of the village.','good');}}]);
  S.titles=S.titles||[];if(S.titles.indexOf('Founding Legacy')<0)S.titles.push('Founding Legacy');}
function wlLegacyYear(){var wl=S&&S.wl;if(wl&&wl.lgc==='district'&&!wsEra())S.ryo=(S.ryo||0)+800;}
// 20. the last survivor of a wiped-out clan
function wlLast(){var tw=S.tw,wl=wlS();if(!tw||!tw.fell||wl.last||!wlWS())return;wl.last=1;var cn=twCN(_wlMine());S.titles=S.titles||[];var t='Last of the '+cn;if(S.titles.indexOf(t)<0)S.titles.push(t);
  wlMod('🕯️ The last of the '+cn,'Your clan\u2019s compound is ash and its land belongs to the '+twCN(tw.fell.by)+'. As far as you know, you are the last one left.',[
   {text:'🔥 Swear to rebuild the clan',fn:function(){wl.last='rebuild';wlLog('🔥 You swore to rebuild the '+cn+'. Take back your old compound (War tab) when you are strong enough.','info');}},
   {text:'🏳️ Find a new clan to serve',fn:function(){wl.last='serve';wlLog('🏳️ You will look for a new banner (War tab: Change banners).');}},
   {text:'🚶 Wander alone',fn:function(){wl.last='wander';S.happiness=clamp((S.happiness||50)-5,0,100);}}]);}
function wlRebuild(){var tw=S.tw,wl=S.wl;if(!tw||!tw.fell||!wl||wl.last!=='rebuild')return;if((S.level||1)<30){toast('LV 30+ to take back your compound');return;}var me=_wlMine(),seat=gwBuild().seat[me],by=tw.fell.by,en=twEnemy(by,{lv:4,rk:'A'});
  wlFight('Take back the '+twCN(me)+' compound',en,function(){gwFlip(seat,me,'reclaimed');gwBuild().byId[seat].nb.slice(0,3).forEach(function(n){if(gwOwner(n)===by)gwFlip(n,me,'reclaimed');});delete tw.fell;wl.last='rebuilt';wlLog('🔥 You took back the '+twCN(me)+' compound. The clan has a home again, and it starts with you.','good');wlTl('🔥 Rebuilt the fallen clan.','good');},function(){wlLog('🔥 The '+twCN(by)+' held your old compound. Not yet.','bad');},{lethal:true,dc:0.05});}
var _wlXH4=twExtraHTML;twExtraHTML=function(){var h=_wlXH4.apply(this,arguments);try{var wl=S.wl||{};if((wl.tro||[]).length)h+='<h3>🏆 Trophy hall</h3><div class="card muted">'+wl.tro.map(function(t){return esc(t.n)+' (year '+t.y+')';}).join(' · ')+'</div>';
  if(S.tw&&S.tw.fell&&wl.last==='rebuild')h+=act('tw','rebuild','🔥 Take back your clan compound','Fight the '+esc(twCN(S.tw.fell.by))+' garrison · LV 30+',(S.level||1)<30);
  if(wl.oath)h+='<div class="muted">🩸 Blood oath: '+({1:'sworn',2:'broken (scarred)','-1':'refused'}[wl.oath]||'')+'</div>';}catch(e){}return h;};
TW_ACTX.rebuild=function(){wlRebuild();};
function wlYear(){if(!S||!S.alive)return;wlS();wlLegYear();wlYoung();wlTablet();wlLegacy();wlLegacyYear();wlOath();wlDream();wlRevenge();wlLast();if(!wlWS())return;wlAshina();wlOutcast();wlRelicYear();wlRonin();wlHermit();wlPoet();wlBandits();wlCamp();wlFamine();wlEyeHunt();wlPen();wlPenYear();wlHunters();wlCourt();wlScandal();wlSpySib();wlCivil();wlDebt();(twS().wars||[]).forEach(function(w){if(!w.end){wlMercYear(w);wlTruce(w);}});}
var _wlAge=ageUp;ageUp=function(){var a=S&&S.age;var r=_wlAge.apply(this,arguments);if(S&&S.alive&&S.age!==a){try{wlYear();}catch(e){if(window.SL_DEBUG)throw e;}}return r;};
TW_API.end=twEnd;TW_API.fall=twFall;TW_API.canOp=twCanOp;TW_API.defSiege=twDefSiege;
var WL={S:wlS,year:wlYear,camp:wlCamp,firstKill:wlFirstKill,funeral:wlFuneral,famine:wlFamine,truce:wlTruce,night:wlNightRaid,kidnap:wlKidnap,kidBack:wlKidBack,buyMerc:wlBuyMerc,legend:wlLegend,eyeHunt:wlEyeHunt,oath:wlOath,dream:wlDream,legacy:wlLegacy,last:wlLast,rebuild:wlRebuild,festival:wlFestival,tro:wlTro,revenge:wlRevenge,young:wlYoung,tablet:wlTablet,ashina:wlAshina,outcast:wlOutcast,relicSteal:wlRelicSteal,relicOf:wlRelicOf,ronin:wlRonin,hermit:wlHermit,poet:wlPoet,bandits:wlBandits,pen:wlPen,penYear:wlPenYear,defect:wlDefect,hunters:wlHunters,court:wlCourt,scandal:wlScandal,spySib:wlSpySib,civil:wlCivil,debt:wlDebt,scroll:wlScroll};
window.WL=WL;TW_API.end=twEnd;TW_API.fight=TW_API.fight;if(window.ShinobiLife)window.ShinobiLife.wl=WL;
