/* ---------- More ANBU missions, given in conversation (v0.2.x) ----------
   Inlined into game.js by the bundler (ANBU2 placeholder, after KS). Shares S, P4 (politics.js), KS (killspare.js), log, queueModal, fight, genEnemy, gainXP, addMerit, power, injure, die, MISSIONS, VILLAGES, canonAlive, charMeetable, curYear.
   45 missions (D-S, 11 types). The ANBU mission button now opens "Report to the Commander": the Commander (or the Kage) briefs you, you accept or decline (-2 standing).
   ANBU Team Leaders and Commanders can also "Request a mission" (rank B/A/S + optional type). Missions sometimes arrive as a yearly summons.
   Assassination, hunt and Root orders run as a fight with a kill order (killspare.js asks Kill or Spare; killing completes the mission).
   State (lazy, old saves load as-is): S.a2 {cmdr:{n,m}, ask, dec, done, yr, rec:[ids]}. The old squad story operation stays available as one of the offers (P4.anbuMission is unchanged). */
var A2_TYPES={
  assassin:{e:'🗡️',n:'Assassination',need:'a quiet end to a problem',st:['speed','ninjutsu','perception'],fp:1,ko:1},
  escort:{e:'🛡️',n:'Escort',need:'someone kept alive on the road',st:['taijutsu','stamina','perception'],fp:0.4},
  infil:{e:'🕵️',n:'Infiltration',need:'eyes inside a closed door',st:['speed','genjutsu','intelligence'],fp:0.2},
  retrieve:{e:'📜',n:'Retrieval',need:'something taken back',st:['speed','chakra_control','intelligence'],fp:0.4},
  guard:{e:'👑',n:'Guard the Kage',need:'a shield around the Kage',st:['perception','taijutsu','stamina'],fp:0.5,who:'kage'},
  hunt:{e:'🎯',n:'Hunt missing-nin',need:'a renegade brought down',st:['speed','ninjutsu','perception'],fp:1,ko:1},
  sabotage:{e:'💥',n:'Sabotage',need:'an enemy plan wrecked',st:['intelligence','chakra_control','speed'],fp:0.3},
  rescue:{e:'🆘',n:'Rescue',need:'our people brought home',st:['speed','willpower','taijutsu'],fp:0.5},
  patrol:{e:'🔭',n:'Border patrol',need:'the border watched',st:['perception','stamina','speed'],fp:0.3},
  interro:{e:'🧠',n:'Interrogation support',need:'a prisoner made to talk',st:['genjutsu','intelligence','willpower'],fp:0.15},
  root:{e:'🌑',n:'Shady orders',need:'a problem that does not exist on paper',st:['speed','willpower','genjutsu'],fp:0.6,ko:0,shady:1},
  squad:{e:'🎭',n:'Squad operation',need:'the squad on a new operation',hide:1}};
var A2_ORDER=['assassin','escort','infil','retrieve','guard','hunt','sabotage','rescue','patrol','interro','root'];
var A2_REW={D:{xp:70,ry:[600,1500],mer:0,st:1,rep:1},C:{xp:150,ry:[2000,5000],mer:0,st:1,rep:2},B:{xp:320,ry:[6000,16000],mer:1,st:2,rep:3},A:{xp:640,ry:[20000,50000],mer:1,st:3,rep:5},S:{xp:1100,ry:[60000,160000],mer:2,st:4,rep:8}};
var A2_PLACES=['the northern border pass','a river-crossing town','the old mining road','a salt-marsh village','the cliffside monastery','a daimyō’s summer estate','the eastern customs gate','a ruined clan compound','a mountain hot-spring inn','the harbour warehouses'];
var A2_FOES=[[-99,34,['Warband deserter','Rogue clan mercenary','Renegade of the old clan wars','Defector from a clan war band']],
  [35,60,['Missing-nin of the Second War','Deserter from the stone front','Mist swordsman renegade','Sand puppet-master defector','Rogue medic of the Third War']],
  [61,77,['Akatsuki-linked rogue','Escapee from a snake laboratory','Cursed-seal experimenter','Sound renegade','Swordsman defector with a famous blade']],
  [78,999,['Alliance deserter','Masked-army straggler','War-front renegade','Kekkei genkai poacher']]];
var A2_CMDR=['Mizuhara Ren','Kurogane Ibuki','Sagara Shun','Hoshina Kaede','Tsukumo Daigo','Akagi Rin','Ibara Toki','Yamabuki Gen'];
var A2_OPEN_C=['Report.','Sit. Keep your mask on.','Close the door.','You’re on time. Good.'];
var A2_OPEN_K=['Come in.','I won’t keep you long.','Close the door behind you.'];
/* [rank, type, title, briefing, success, failure, opts{en,fp,dd,ko}] — tokens: {place} {foe} {vip} {kage} */
var A2_M=[
['D','patrol','Rooftop watch','Walk the rooftops above {place} through the night and report anything that moves without a lantern.','A quiet night. Your report is filed without a question.','You missed a signal flare and the Commander noticed.',{en:'Rooftop thief'}],
['D','infil','Market tail','A spice trader meets strangers too often. Follow him through the market and note who he meets.','Three names and one safehouse. Intelligence is pleased.','He doubled back and saw you. The trail is cold.',{en:'Jumpy trader’s guard'}],
['D','interro','Witness records','Interrogators need old statements cross-checked before the next session. Find the contradictions.','You found the lie in the third statement.','You missed the key line and the session stalls.',{en:'Records-room intruder'}],
['D','escort','The nervous witness','Walk a frightened witness to the tribunal without anyone learning which door you used.','The witness arrives unseen and still talking.','The witness bolted into a crowd and had to be dragged back.',{en:'Would-be silencer'}],
['C','patrol','Forest border sweep','Smugglers use the tree line near {place}. Sweep it and mark every camp.','Six camps mapped and two carts burned.','You walked into a trap line and had to fall back.',{en:'Smuggler lookout'}],
['C','retrieve','Stolen seal scroll','A courier lost a sealed scroll near {place}. Recover it unopened.','The seal is intact. The scroll is back in the archive.','The scroll was already gone. Someone beat you to it.',{en:'Scroll thief'}],
['C','sabotage','Spoil the cache','A smuggler ring keeps its poison stock at {place}. Ruin it quietly before it ships.','The cache is a puddle of ruined powder.','An alarm rang. The cache was moved before you could finish.',{en:'Smuggler guard'}],
['C','rescue','The lost courier','A village courier did not report in. Find him alive before the rogues do.','You bring him home with a broken ankle and a great story.','Too late. The rogues had moved him. You found only his bag.',{en:'Rogue kidnapper'}],
['C','infil','Tea-house informant','An informant sells village secrets over tea at {place}. Pose as a customer and learn who is buying.','You have the buyer’s description and his next date.','The informant noticed your mask-tan lines and left early.',{en:'Informant’s bodyguard'}],
['C','guard','Envoy’s night watch','Keep a visiting envoy alive for one night at {place}. She must never know you were there.','Dawn comes. The envoy never learns your name.','A blade was found in her room. You were a minute late.',{en:'Night intruder'}],
['C','hunt','Bandit turned shinobi','Target: {foe}. This renegade has been robbing caravans near {place}. The order is to end it.','The robberies stop. Merchants name no one.','The target slipped over the border before you could close.',{en:'{foe}'}],
['C','interro','Break the courier','A captured courier will not talk. Support the interrogator with pressure and genjutsu.','The courier finally speaks: a name, a place, a date.','He held out. The interrogator blames the room, not you.',{en:'Rescuer of the courier'}],
['B','assassin','The corrupt magistrate','A magistrate sells village routes to a rival. The Kage cannot arrest him in public. Remove him quietly at {place}.','The magistrate dies in his sleep. His ledger arrives unsigned at the Kage’s desk.','The bodyguards raised the alarm. The magistrate was moved overnight.',{en:'Corrupt magistrate'}],
['B','escort','The defector’s road','Escort {vip} safely to {place}. Rivals would pay well for a kidnapping, so every road is watched.','Your charge arrives unharmed. The Kage hears of it.','The convoy was cut in two. Your charge got through, barely.',{en:'Kidnapper squad'}],
['B','infil','Inside the merchant guild','A guild ledger hides payments to a missing-nin cell. Pose as a clerk, copy it, and leave no trace.','Every payment copied and the ink dry by morning.','A guild auditor recognised your handwriting. You ran.',{en:'Guild enforcer'}],
['B','retrieve','The forbidden scroll','A forbidden-technique scroll was stolen from the archive. It surfaced at {place}. Retrieve it before it is copied.','Recovered. The copyist wakes with no hands to remember.','The copy had already been made. Only the original is yours.',{en:'Scroll runner'}],
['B','guard','Night of the council','{kage} meets the council at {place}. Threats were sent. Guard the Kage from the shadows.','The council ends. The threat never came near.','An arrow struck the table. The Kage was unhurt, but you were seen.',{en:'Council assassin'}],
['B','hunt','Renegade at large','Target: {foe}, seen near {place} after killing two patrols. Hunt the target down.','The renegade falls. The border patrols breathe again.','The renegade vanished and left two more bodies on the road.',{en:'{foe}'}],
['B','sabotage','Burn the supply depot','A hostile force stores rations and explosive tags at {place}. Wreck it before the convoy leaves.','The depot burns for two nights. The convoy never leaves.','The depot guards caught you at the fence. The tags were moved.',{en:'Depot guard captain'}],
['B','rescue','Hostages in the mill','Rogue shinobi hold village workers at {place}. Get them out alive.','Every hostage walks free. The rogues do not.','The rogues fled with half the hostages. The rest are in shock.',{en:'Rogue hostage-taker'}],
['B','patrol','Border war party','Scouts report an enemy war party near {place}. Patrol, count, and decide whether to engage.','You count thirty-one blades and warn the village in time.','The war party saw you first. The warning came late.',{en:'War-party scout'}],
['B','interro','The captured spy','A captured spy knows where the next strike lands. Support the interrogation and verify every word.','He talks. You catch the lie in the middle, and the truth behind it.','He fed you a false target. The real one is not yet known.',{en:'Spy’s rescue team'}],
['B','root','The inconvenient clerk','These orders do not come through the usual channels. A clerk has seen something he must not repeat. Make sure he never does.','Nobody asks about the clerk. Nobody ever will.','He ran to a temple and talked. The Commander is not pleased.',{en:'Inconvenient clerk',ko:1}],
['A','assassin','The daimyō’s advisor','A foreign advisor poisons the daimyō against the village. {kage} wants it done and never traced.','The advisor is found dead in his bath. No marks.','His guards were jōnin. The target walked away with a wound.',{en:'Foreign advisor'}],
['A','escort','The peace envoy','Escort an envoy to the summit at {place}. Hardliners in two nations want her dead.','The treaty is signed. The envoy thanks a shadow.','The envoy lives, but the treaty is cancelled.',{en:'Hardliner assassin'}],
['A','infil','Embassy of the enemy','An enemy embassy hides a spy network. Slip inside as staff and read their dispatches.','Eleven dispatches copied. The network is mapped.','You were caught at the cipher desk and had to fight out.',{en:'Embassy guard'}],
['A','retrieve','The heirloom scroll','A sealed bloodline scroll was taken by a mercenary band. Recover it from their fortress at {place}.','The scroll comes home, and so do you.','The band burned the scroll rather than lose it.',{en:'Mercenary captain'}],
['A','guard','Summit protection','The Kage summit meets at {place}. You are the last line around {kage}.','Four Kage leave unhurt. The village’s name is clean.','A blade reached the table before you reached it.',{en:'Summit assassin'}],
['A','hunt','A bounty on a legend','Target: {foe}, who carries the highest bounty in the region. Hunt the target and end it.','The bounty is paid and the name is struck from the book.','The target left you with a scar and a trail that ends at sea.',{en:'{foe}'}],
['A','sabotage','Cut the war machine','An enemy puppet-and-explosives foundry at {place} feeds the front. Bring it down.','The foundry collapses. The front goes quiet.','The charges did not catch. The foundry now has a lookout on every wall.',{en:'Foundry warden'}],
['A','rescue','The captured squad','A genin squad was taken at {place} for ransom. Get them out. The kidnappers will not be missed.','The children are home. Their sensei weeps.','Two of the three were saved. You carry the third’s forehead protector home.',{en:'Ransom kidnapper'}],
['A','patrol','Closing the pass','A hostile army is probing the pass at {place}. Hold the line until reinforcements arrive.','The pass holds. Reinforcements arrive at dawn.','The line bent but broke at midnight. The pass is lost.',{en:'Vanguard raider'}],
['A','interro','Mind of the traitor','A jōnin is suspected of treason. Use genjutsu interrogation to learn whom he served.','You have a name, and the name is above you.','His mind was sealed. He died before the last question.',{en:'Traitor’s handler'}],
['A','root','The inconvenient clan','Shadow orders: a minor clan elder knows of a failed coup and may talk. Silence him. Tell no one.','The elder is gone. The coup is a rumour nobody can verify.','The elder talked first. Someone will be asking questions.',{en:'Clan elder',ko:1}],
['S','assassin','Head of the cell','An enemy shadow-cell leader orders attacks from {place}. Kill him and the cell falls apart.','The cell leaves your life with its leader.','The leader was a decoy. The real one is still out there.',{en:'Shadow-cell leader'}],
['S','escort','The daimyō’s heir','Bring the heir across a country at war. Every hunter alive is after this child.','The heir arrives alive and furious. The war council falls silent.','The heir was injured and the convoy lost three. The Kage is silent.',{en:'Elite kidnapper'}],
['S','infil','Heart of the hostile village','Infiltrate a rival village’s Kage tower and bring out the war plans.','The plans are on the Kage’s desk. The rival never learns.','You reached the floor and no further. The alarm was loud.',{en:'Tower sentinel'}],
['S','retrieve','The beast seal scroll','A sealing scroll said to hold a beast’s chakra was stolen. Retrieve it from {place} before it is opened.','The seal holds. The scroll goes into a vault no one knows.','The scroll was opened before you arrived. The consequences are not yours to fix.',{en:'Scroll thief'}],
['S','guard','Attack on the village','Elite assassins go for {kage} tonight. Stand with the guard and stop them.','Dawn. The Kage lives. The village sleeps.','The Kage is safe but wounded. The assassins withdrew in good order.',{en:'Elite assassin'}],
['S','hunt','Top of the bingo book','Target: {foe}, a hunted renegade whose crimes span three villages. Kill the target.','Three villages cheer in secret.','The renegade bled you and escaped. The bounty doubles.',{en:'{foe}'}],
['S','sabotage','Collapse the stronghold','Destroy the enemy’s forward stronghold at {place} from the inside.','The wall comes down at dawn. The campaign ends with it.','The charges were found. You left with the wounded.',{en:'Stronghold commander'}],
['S','rescue','The captured advisor','A trusted advisor was snatched on the road. Bring the advisor back alive from {place}.','The advisor is home. The Kage cannot find the words.','You were too late. The village will not say what it lost.',{en:'Elite captor'}],
['S','patrol','Hold the line','An invasion force marches. Lead the screen at {place} while the village evacuates.','The village is out. You bought them the day.','The screen collapsed, but the evacuation finished.',{en:'Invasion vanguard'}],
['S','interro','The prisoner of war','A famed prisoner holds war secrets. Break his mind quickly or the war goes badly.','The prisoner speaks. The war turns on his words.','His mind did not break. The war goes on, unchanged.',{en:'Prisoner’s rescuer'}],
['S','root','Erase the evidence','No file will exist. A disgraced squad knows where the bodies are buried and cannot reach the Kage’s ear. Make sure they never do.','There is no file. There never was.','They got a letter out. The Commander will have to answer for it.',{en:'Disgraced squad leader',ko:1}]];
function a2Mission(i){var r=A2_M[i],t=A2_TYPES[r[1]],o=r[6]||{};return {id:'a2_'+i,rk:r[0],ty:r[1],t:r[2],b:r[3],ok:r[4],bad:r[5],en:o.en||(t.n+' target'),fp:o.fp!=null?o.fp:t.fp,ko:o.ko!=null?!!o.ko:!!t.ko,dd:o.dd||0};}
var A2_LIST=A2_M.map(function(r,i){return a2Mission(i);});
/* ---- state and helpers ---- */
function a2Ensure(s){s=s||S;if(!s)return null;var a=s.a2;if(!a||typeof a!=='object'||Array.isArray(a))a=s.a2={};
  a.ask=Math.max(0,+a.ask||0);a.dec=Math.max(0,+a.dec||0);a.done=Math.max(0,+a.done||0);a.yr=isFinite(+a.yr)?+a.yr:-99;if(!Array.isArray(a.rec))a.rec=[];
  var M=(window.P4&&P4.MASKS)||[{id:'bear'}],h=null;                       // the post lives in the NPC simulation; a.cmdr only remembers the mask
  if(s===S&&window.NPCSIM&&s.village&&s.village!=='village_none'){if(!s.sim||s.sim.y==null)NPCSIM.year({quiet:1});h=NPCSIM.holder(s.village,'anbu_cmdr');}
  if(h&&!h.me){if(!a.cmdr||a.cmdr.pid!==h.id)a.cmdr={n:h.name,cid:h.canon?h.id:null,pid:h.id,m:pickA(M).id};}
  else if(!a.cmdr||typeof a.cmdr!=='object'||!a.cmdr.n||a.cmdr.pid)a.cmdr={n:pickA(A2_CMDR),cid:null,m:pickA(M).id};
  return a;}
function a2Leader(s){s=s||S;return !!(s&&s.anbu&&s.anbu.rank>=2);}
function a2IsCmdr(){return !!(S&&S.anbu&&(S.anbu.rank>=3||(S.posts&&S.posts.indexOf('anbu_cmdr')>=0)));}
function a2StSub(n){S.villageStanding=clamp((typeof S.villageStanding==='number'?S.villageStanding:50)+n,0,100);}
function a2Kage(){try{if(window.P4&&P4.kageNow&&S.village&&S.village!=='village_none'){var k=P4.kageNow(S.village,curYear());if(k&&k.n&&S.rank!=='kage')return k;}}catch(e){}return null;}
function a2Spk(kind){var v=VILLAGES[S.village]||{};
  if(kind==='kage'){var k=a2Kage();if(k)return {kind:'kage',n:(k.t&&String(k.n).indexOf(k.t)<0?k.t+' ':'')+k.n,role:(k.t||'Kage')+' of '+(v.n||'the village'),e:v.e||'🏛️'};}
  if(kind==='cmdr'&&!a2IsCmdr()){var a=a2Ensure(),M=(window.P4&&P4.MASKS)||[],m=M.filter(function(x){return x.id===a.cmdr.m;})[0]||{e:'🐻'};return {kind:'cmdr',n:'Commander '+a.cmdr.n,role:'ANBU Commander',e:m.e};}
  var k2=a2Kage();if(k2)return a2Spk('kage');return {kind:'cour',n:'Council courier',role:'Messenger of the council',e:'📜'};}
function a2Allowed(rk){var a=S.anbu,lv=S.level,minLv={D:0,C:0,B:14,A:22,S:35}[rk]||0,minR={D:0,C:0,B:0,A:1,S:2}[rk]||0;
  if(!a)return {ok:false,why:'rank'};if(a.rank<minR)return {ok:false,why:'rank',need:minR};if(lv<minLv)return {ok:false,why:'level',need:minLv};return {ok:true};}
function a2Fill(s,x){return String(s).replace(/\{place\}/g,x.place).replace(/\{foe\}/g,x.foe).replace(/\{vip\}/g,x.vip).replace(/\{kage\}/g,x.kage);}
function a2Foe(rk){
  if(rk!=='D'&&typeof pickCanon==='function'){
    var mt=rk==='S'?'S':rk==='A'?'A':'B';
    var cc=pickCanon({excludeVillage:S&&S.village!=='village_none'?S.village:undefined,minTier:mt,minAge:16,allowKage:false})||pickCanon({excludeVillage:S&&S.village!=='village_none'?S.village:undefined,minAge:16,allowKage:false});
    if(cc)return cc.name;
  }
  var y=curYear(),r=A2_FOES.filter(function(e){return y>=e[0]&&y<=e[1];})[0]||A2_FOES[1];return pickA(r[2]);}
function a2Vip(){try{var c=D.chars.filter(function(x){return x.village===S.village&&canonAlive(x.id)&&charMeetable(x)&&x.tier!=='S'&&!isVillageKage(x)&&a3Can(x.id);});if(c.length)return pickA(c).name;}catch(e){}return pickA(['a council elder','a clan head’s son','a visiting medic','the daimyō’s cousin']);}
function a2Weights(){var l=S.level;return l<20?{D:1,C:3,B:5,A:2,S:0}:l<30?{D:0.3,C:1.5,B:4,A:4,S:1}:l<45?{D:0,C:0.5,B:3,A:5,S:3}:{D:0,C:0,B:2,A:3,S:6};}
function a2Resolve(m,spk){var kg=a2Kage(),x={place:pickA(A2_PLACES),foe:a2Foe(m.rk),vip:m.ty==='escort'?a2Vip():'',kage:kg?((kg.t&&String(kg.n).indexOf(kg.t)<0?kg.t+' ':'')+kg.n):'the Kage'};
  var rw=A2_REW[m.rk],ar=S.anbu?S.anbu.rank:0,ry=Math.round(ri(rw.ry[0],rw.ry[1])*(1+0.2*ar)/10)*10;
  return {id:m.id,rk:m.rk,ty:m.ty,t:m.t,b:a2Fill(m.b,x),ok:m.ok,bad:m.bad,en:a2Fill(m.en,x),fp:m.fp,ko:m.ko,dd:m.dd,shady:!!A2_TYPES[m.ty].shady,spk:spk,
    rew:{xp:rw.xp,ry:ry,mer:rw.mer,st:rw.st,rep:rw.rep}};}
/* pick a mission for the player. opts {rank,type,speaker,legacy}. Returns the resolved offer. */
function a2Offer(opts){opts=opts||{};var a=S.anbu,A=a2Ensure(),m=null,w=a2Weights();
  if(opts.legacy||(!opts.rank&&!opts.type&&a.story<P4_ANBU_STORY.length&&R()<0.25)){var st=P4_ANBU_STORY[a.story%P4_ANBU_STORY.length];
    return {legacy:1,id:'a2_squad',rk:null,ty:'squad',t:st.t,b:st.x,ok:'',bad:'',en:'',spk:a2Spk(opts.speaker||'cmdr'),rew:{xp:120+a.rank*60,ry:0,mer:1,st:2,rep:0}};}
  var pool=A2_LIST.filter(function(x){return (!opts.rank||x.rk===opts.rank)&&(!opts.type||x.ty===opts.type)&&a2Allowed(x.rk).ok;});
  if(!pool.length&&opts.type)pool=A2_LIST.filter(function(x){return (!opts.rank||x.rk===opts.rank)&&a2Allowed(x.rk).ok;});
  if(!pool.length)pool=A2_LIST.filter(function(x){return a2Allowed(x.rk).ok;});
  var fresh=pool.filter(function(x){return A.rec.indexOf(x.id)<0;});if(fresh.length)pool=fresh;
  if(!opts.rank){var tot=0;pool.forEach(function(x){tot+=(w[x.rk]||0.1);});var r=R()*tot;for(var i=0;i<pool.length&&!m;i++){r-=(w[pool[i].rk]||0.1);if(r<=0)m=pool[i];}}
  m=m||pickA(pool);
  var kind=opts.speaker||(A2_TYPES[m.ty].who==='kage'||(m.rk==='S'&&R()<0.35)||(m.rk==='A'&&R()<0.2)||a2IsCmdr()?'kage':'cmdr');
  A.rec.push(m.id);if(A.rec.length>12)A.rec.shift();
  return a2Resolve(m,a2Spk(kind));}
var A2_REFUSE={
  rank:['“Not you. Not yet. Prove yourself on something smaller first.”','“A team leader asking for S-rank? Bold. The answer is no for now.”','“That kind of work needs a Commander’s signature. You don’t have it.”'],
  level:['“You’re not strong enough for that. Come back when you are.”','“I won’t bury another good shinobi. Get stronger first.”','“Ask me again when your name is better known in the bingo books.”']};
/* request a mission (team leaders and Commanders). Returns {ok,offer} or {ok:false,line} */
function a2Request(rk,ty){var A=a2Ensure();if(!a2Leader()){return {ok:false,line:'Only team leaders may request missions.'};}
  if(A2_REW[rk]==null)return {ok:false,line:'Name a rank.'};var al=a2Allowed(rk);A.ask++;
  if(!al.ok){var why=al.why==='level'?'level':'rank',L=A2_REFUSE[why];return {ok:false,why:why,need:al.need,line:L[(A.ask+rk.charCodeAt(0))%L.length]+(al.need&&why==='level'?' (Level '+al.need+' needed.)':'')};}
  var off=a2Offer({rank:rk,type:ty||null,speaker:a2IsCmdr()?'kage':'cmdr'});return {ok:true,offer:off};}
/* ---- running a mission ---- */
function a2Cap(){var p=S.pol,y=curYear();if(p.amYear!==y){p.amYear=y;p.am=0;}return p.am>=2;}
function a2Chance(off){var tot=0,st=(A2_TYPES[off.ty]||{}).st||[];st.forEach(function(k){tot+=(S.stats[k]||0);});var avg=st.length?tot/st.length:power(),eff=(power()*2+avg)/3;return clamp(0.5+(eff-((MISSIONS[off.rk]||MISSIONS.C).diff+(off.dd||0)))/40,0.08,0.97);}
function a2Rank(){var a=S.anbu;if(!a)return;if(a.rank===0&&a.missions>=3){a.rank=1;log('🎭 You are now a full ANBU operative.','good');}else if(a.rank===1&&a.missions>=8&&S.level>=25){a.rank=2;log('🎭 You now lead your own ANBU squad. You may request missions from the Commander.','good');}}
function a2Report(off,good,extra,lines){return {title:(good?'✅ ':'❌ ')+'Mission report: '+off.t,tag:'ANBU · '+A2_TYPES[off.ty].n,text:(good?off.ok:off.bad)+(extra?'\n'+extra:'')+(lines&&lines.length?'\n'+lines.join('\n'):''),choices:[{text:good?'Understood':'Dismissed'}]};}
function a2Succeed(off,extra){var a=S.anbu,rw=off.rew,lines=[],ry=rw.ry;if(off.shady)ry=Math.round(ry*1.3);
  if(a){a.missions++;a2Rank();}S.missions[off.rk]=(S.missions[off.rk]||0)+1;S.a2.done++;
  gainXP(rw.xp,'ANBU '+off.rk+'-rank mission');S.ryo+=ry;S.rep+=rw.rep;if(rw.mer)addMerit(rw.mer);a2StSub(rw.st);
  lines.push('⭐ XP +'+fmt(rw.xp)+' · 💰 '+fmt(ry)+' ryō · standing +'+rw.st+(rw.mer?' · merit +'+rw.mer:''));
  if(off.shady){S.trauma=clamp((S.trauma||0)+4,0,100);S.rep=Math.max(0,S.rep-2);lines.push('🌑 Shady work: trauma +4, reputation −2.');}
  log('🎭 ANBU '+off.rk+'-rank mission “'+off.t+'” succeeded. '+off.ok,'good');
  queueModal(a2Report(off,true,extra,lines));return true;}
function a2Fail(off,fromFight,extra){var lines=[];S.rep=Math.max(0,S.rep-1);a2StSub(-1);lines.push('Standing −1, reputation −1.');
  if(!fromFight&&R()<(MISSIONS[off.rk].risk+(off.shady?0.05:0))){injure(pickA(['deep cut','broken arm','cracked ribs','chakra exhaustion','poisoned wound']),ri(1,2),ri(12,30)*(off.rk==='S'?1.4:1));S.trauma=Math.max(S.trauma||0,30);lines.push('🩹 You were hurt.');
    if(S.health<=0||(off.rk==='S'&&R()<0.15&&S.health<30)){die('Killed in action on an ANBU '+off.rk+'-rank mission');return false;}}
  log('🎭 ANBU '+off.rk+'-rank mission “'+off.t+'” failed. '+off.bad,'bad');
  queueModal(a2Report(off,false,extra,lines));return false;}
function a2Fight(off){var en=off.rk==='D'?genEnemy('D'):(typeof canonEnemy==='function'?canonEnemy(off.rk,{excludeVillage:S.village!=='village_none'?S.village:undefined,minTier:off.rk==='S'?'S':off.rk==='A'?'A':'B',minAge:16,allowKage:false}):genEnemy(off.rk));
  if(off.rk==='D'||!en.canon){var nm=a2Fill(off.en,{place:'',foe:a2Foe(off.rk),vip:'',kage:''});en.name=(en.tough?'Tough ':'')+nm;}
  var lethal=off.ko||off.rk==='A'||off.rk==='S',dc=off.ko?{D:0,C:0,B:0.005,A:0.03,S:0.1}[off.rk]:(off.rk==='S'?0.1:off.rk==='A'?0.03:0);
  var spec={kind:'anbu',title:'🎭 '+off.t+' — '+en.name,enemy:en,lethal:lethal,deathChance:dc||0,deathCause:'Killed on an ANBU mission: '+off.t,a2:off,
    onEnd:function(res){if(res!=='win')a2Fail(off,true,res==='lose'?'You were beaten.':'You pulled out of the fight.');else if(!window.KS)a2Succeed(off);}};
  if(off.ko)spec.ko={type:'squad'};
  fight(spec);}
function a2Accept(off){if(!S||!S.alive||!S.anbu)return false;p4ensure(S);a2Ensure();
  if(a2Cap()){toast('ANBU missions this year: 2/2. Age up!');return false;}
  if(off.legacy){log('🎭 You accepted the ANBU squad mission “'+off.t+'”.','info');return a2OrigMission();}
  S.pol.am++;addMerit(1);log('🎭 You accepted the ANBU mission “'+off.t+'” ('+off.rk+'-rank).','info');
  if(off.ko||R()<off.fp){a2Fight(off);return true;}
  if(R()<a2Chance(off))return a2Succeed(off);return a2Fail(off,false);}
function a2Decline(off,silent){if(!S||!S.alive||!S.anbu)return false;a2Ensure();S.a2.dec++;a2StSub(-2);log('🎭 You declined the ANBU mission “'+off.t+'”. Standing −2.','bad');
  if(!silent)queueModal({title:off.spk.n,tag:'ANBU',html:a2Head(off.spk,off.spk.kind==='kage'?'I will find someone else. I will remember this.':'Someone else will do it. Remember who said no.'),choices:[{text:'Dismissed'}]});return true;}
/* success of a fight-based mission is decided after the Kill or Spare choice (wrapped KS.after queues a report) */
function a2FightDone(c,k0){var off=c.spec&&c.spec.a2;if(!off)return null;
  if(!S||!S.alive||S.health<=0)return {title:'🎭 Mission report',text:'',choices:[{text:'…'}]};
  if(off.ko&&!(S.ks&&S.ks.kills>k0)){var q=modalQ.length;a2Fail(off,true,'The target lived: a kill order needs a kill.');return modalQ.splice(q,1)[0]||{title:'Mission report',choices:[{text:'OK'}]};}
  return a2SucceedSilent(off);}
function a2SucceedSilent(off){var q=modalQ.length;a2Succeed(off);return modalQ.splice(q,1)[0]||{title:'Mission report',choices:[{text:'OK'}]};}
/* ---- the conversation ---- */
function a2Head(sp,line){return '<div class="a2-sp"><span class="a2-face">'+sp.e+'</span><div><b>'+esc(sp.n)+'</b><small>'+esc(sp.role)+'</small></div></div>'+(line?'<div class="a2-say">“'+esc(line)+'”</div>':'');}
function a2Filt(ch,key){if((HEADLESS||window.SL_AUTO)&&key){var f=ch.filter(function(x){return x.k===key;});if(f.length)return f;}return ch;}
function a2Chips(off){var t=A2_TYPES[off.ty],rw=off.rew,risk=off.rk?({D:'Low',C:'Low',B:'Moderate',A:'High',S:'Deadly'})[off.rk]:'Varies';
  return '<div class="a2-chips">'+(off.rk?'<span class="rk '+off.rk+'">'+off.rk+'</span>':'')+'<span class="chip">'+t.e+' '+esc(t.n)+'</span>'+(off.ko?'<span class="chip no">Kill order</span>':'')+'<span class="chip">Risk: '+risk+'</span></div>'+
    '<div class="a2-brief"><b>'+esc(off.t)+'</b><br>'+esc(off.b)+'</div>'+
    '<div class="a2-rw">Reward: XP ~'+fmt(rw.xp)+(rw.ry?' · ~'+fmt(rw.ry)+' ryō':'')+' · standing +'+rw.st+'</div>';}
function a2Line(off,summon){var sp=off.spk,pre=summon?'You have been summoned.':pickA(sp.kind==='kage'?A2_OPEN_K:A2_OPEN_C),t=A2_TYPES[off.ty];return pre+' We need '+t.need+'. Here’s the mission.';}
function a2OfferModal(off,o){o=o||{};var sp=off.spk,a=S.anbu,isK=sp.kind==='kage';
  var ch=[{text:'✅ Accept the mission',k:'accept',fn:function(){a2Accept(off);}},{text:'✋ Decline (−2 standing)',k:'decline',fn:function(){a2Decline(off);}}];
  if(a2Leader())ch.push({text:'📨 Request a mission',k:'request',fn:function(){queueModal(a2RankModal(off));}});
  ch=a2Filt(ch,window.SL_A2);
  return {title:o.summon?(isK?'📜 Summoned by the '+(S.village&&VILLAGES[S.village]?VILLAGES[S.village].kage:'Kage'):'📜 Summoned by the Commander'):(isK?'Orders from the '+(VILLAGES[S.village]?VILLAGES[S.village].kage:'Kage'):'Report to the Commander'),tag:'ANBU · '+esc(a.codename||'ANBU'),
    html:a2Head(sp,a2Line(off,o.summon))+a2Chips(off),choices:ch};}
function a2RankModal(prev){var sp=prev.spk,ch=['B','A','S'].map(function(r){return {text:'Rank '+r+' ('+({B:'steady',A:'dangerous',S:'deadly'})[r]+')',k:'rank_'+r,fn:function(){queueModal(a2TypeModal(prev,r));}};});
  ch.push({text:'← Back to the briefing',k:'back',fn:function(){queueModal(a2OfferModal(prev));}});
  return {title:'Request a mission',tag:'ANBU Team Leader',html:a2Head(sp,'You want to pick your own work? Name the rank.'),choices:a2Filt(ch,window.SL_A2R&&'rank_'+window.SL_A2R.rank)};}
function a2TypeModal(prev,rk){var sp=prev.spk,ch=[{text:'Any kind',k:'type_',fn:function(){a2Pick(prev,rk,null);}}];
  A2_ORDER.forEach(function(t){ch.push({text:A2_TYPES[t].e+' '+A2_TYPES[t].n,k:'type_'+t,fn:function(){a2Pick(prev,rk,t);}});});
  ch.push({text:'← Back',k:'back',fn:function(){queueModal(a2RankModal(prev));}});
  return {title:'Request '+(rk==='A'?'an':'a')+' '+rk+'-rank mission',tag:'ANBU Team Leader',html:a2Head(sp,'And what kind of work?'),choices:a2Filt(ch,window.SL_A2R&&'type_'+(window.SL_A2R.type||''))};}
function a2Pick(prev,rk,ty){var r=a2Request(rk,ty);
  if(!r.ok){queueModal({title:'Request refused',tag:'ANBU',html:a2Head(prev.spk,r.line.replace(/^“|”$/g,'')),choices:a2Filt([{text:'Back to the earlier briefing',k:'back',fn:function(){queueModal(a2OfferModal(prev));}},{text:'Leave',k:'leave',fn:function(){}}],window.SL_A2R&&window.SL_A2R.after)});return;}
  var off=r.offer;off.spk=prev.spk;queueModal(a2OfferModal(off,{req:1}));}
function a2Open(opts){opts=opts||{};if(!S||!S.alive||!S.anbu)return false;p4ensure(S);a2Ensure();
  if(a2Cap()){toast('ANBU missions this year: 2/2. Age up!');return false;}
  var off=a2Offer(opts);queueModal(a2OfferModal(off,opts));return true;}
/* ---- yearly summons ---- */
function a2Year(){if(!S||!S.alive||!S.anbu||S.rank==='kage')return;p4ensure(S);var A=a2Ensure(),y=curYear();if(A.yr===y)return;if(S.pol.amYear===y&&S.pol.am>=2)return;
  if(R()<0.35){A.yr=y;queueModal({build:function(){if(!S||!S.alive||!S.anbu||a2Cap())return {title:'ANBU',text:'No summons this year.',choices:[{text:'OK'}]};return a2OfferModal(a2Offer({}),{summon:1});}});}}
/* ---- wiring (wrappers; politics.js / killspare.js bodies untouched) ---- */
var a2OrigMission=p4anbuMission;
if(!p4anbuMission.a2){p4anbuMission=function(){if(!S||!S.anbu||!S.alive)return false;try{return a2Open({});}catch(e){return a2OrigMission.apply(this,arguments);}};p4anbuMission.a2=1;}
if(typeof politicsYear==='function'&&!politicsYear.a2){var a2PY=politicsYear;politicsYear=function(){var r=a2PY.apply(this,arguments);try{a2Year();}catch(e){}return r;};politicsYear.a2=1;window.politicsYear=politicsYear;}
if(window.KS&&KS.after&&!KS.after.a2){var a2KA=KS.after;KS.after=function(c){var sp=c&&c.spec,k0=S&&S.ks?S.ks.kills:0,r=a2KA.apply(this,arguments);
  if(sp&&sp.a2&&c.res==='win')queueModal({build:function(){return a2FightDone(c,k0);}});return r;};KS.after.a2=1;}
if(typeof anbuPanel==='function'&&!anbuPanel.a2){var a2AP=anbuPanel;anbuPanel=function(){var h=a2AP.apply(this,arguments);return h.replace('🎭 ANBU squad mission',a2IsCmdr()?'🎭 Orders from the Kage':'🎭 Report to the Commander').replace('Team-only story mission · ','Orders and missions · ');};anbuPanel.a2=1;window.anbuPanel=anbuPanel;}
if(typeof p4screenHTML==='function'&&!p4screenHTML.a2){var a2PS=p4screenHTML;p4screenHTML=function(){var h=a2PS.apply(this,arguments);return String(h).replace('🎭 Squad mission',a2IsCmdr()?'🎭 Orders from the Kage':'🎭 Report to the Commander').replace('Team-only story mission · ','Orders and missions · ');};p4screenHTML.a2=1;}
if(!HEADLESS&&typeof document!=='undefined'&&document.head&&document.createElement&&!document.getElementById('a2css')){var a2st=document.createElement('style');a2st.id='a2css';a2st.textContent=
  '.a2-sp{display:flex;gap:12px;align-items:center;margin:2px 0 10px}.a2-face{width:56px;height:56px;border-radius:50%;background:#f3eff7;display:flex;align-items:center;justify-content:center;font-size:32px;flex:none;border:2px solid #b3122a;box-shadow:0 0 10px rgba(179,18,42,.45)}'+
  '.a2-sp b{display:block;font-size:16px;color:var(--text)}.a2-sp small{color:var(--muted);font-size:12px}.a2-say{font-style:italic;margin:0 0 10px;line-height:1.5;color:#d9d2e3}'+
  '.a2-chips{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 8px;align-items:center}.a2-brief{background:var(--card);border:1px solid var(--border);border-left:4px solid #b3122a;border-radius:10px;padding:10px 12px;font-size:14px;line-height:1.5;margin-bottom:10px}.a2-rw{font-size:12px;color:var(--muted);margin-bottom:12px}';
  document.head.appendChild(a2st);}
window.ANBU2={missions:A2_LIST,types:A2_TYPES,order:A2_ORDER,ensure:a2Ensure,open:a2Open,offer:a2Offer,accept:a2Accept,decline:a2Decline,request:a2Request,leader:a2Leader,allowed:a2Allowed,year:a2Year,legacy:a2OrigMission,speaker:a2Spk,modal:a2OfferModal,chance:a2Chance};

/* ---------- anbu3: ANBU Commander tools (roster, recruiting, agents' missions, story flags) ----------
   Appended to anbumiss.js (already wired by /*__ANBU2__*). Uses the anbu2 mission pool (A2_LIST), P4, KP (clan politics, optional) and the existing panel.
   Who: the ANBU Commander (S.anbu.rank>=3 / post anbu_cmdr) or the Kage (S.rank==='kage').
   State (lazy, old saves load as-is): S.anbuCmd {v, seeded, gen, seq, roster:[agents], flags:{...}, evY, dor}.
   Agents on the roster only work for a Commander or Kage; after an heir takes over they stay dormant until the heir is Commander or Kage again. */
var A3_SPEC={assassin:['assassin','hunt'],infil:['infil','interro','root'],escort:['escort','guard'],scout:['patrol','sabotage','retrieve','rescue']};
var A3_SPEC_N={assassin:'Assassination',infil:'Infiltration',escort:'Protection',scout:'Scouting'};
var A3_STATUS={active:'Active',injured:'Injured',missing:'Missing',dead:'Dead'};
var A3_GEN_N=['Hoshi','Ren','Kai','Sora','Aki','Tsubasa','Nao','Yoru','Shiro','Kuro','Iori','Mio','Daichi','Riku','Hana','Saya','Gin','Aoi','Takeru','Yui'];
var A3_GEN_F=['Mori','Takeda','Ishida','Kuroda','Saito','Araki','Hayashi','Fujita','Nakamura','Okada'];
var A3_VCLANS={village_konoha:['clan_uchiha','clan_senju','clan_hyuga','clan_nara','clan_akimichi','clan_yamanaka','clan_aburame','clan_inuzuka','clan_sarutobi','clan_hatake','clanless'],village_suna:['clan_sabaku','clanless'],village_kiri:['clan_hoshigaki','clan_hozuki','clan_yuki','clanless'],village_iwa:['clan_kamizuru','clanless'],village_kumo:['clan_yotsuki','clanless'],village_ame:['clanless']};
var A3_DIFF={D:12,C:22,B:32,A:45,S:58};
var A3_RANK_COST={D:1200,C:2000,B:4000,A:8000,S:15000};
function a3N(v,d){v=Number(v);return isFinite(v)?v:d;}
/* Who an agent really is: cid (canon), pid (the village's own people, npcsim.js) or, for agents of old saves, the agent record itself. */
function a3Pid(g){return g.cid||g.pid||'anb:'+g.id;}
function a3Can(id){return !window.NPCSIM||NPCSIM.can(id).ok;}
function a3Stat(g){var st=WLEDGER.actorStatus(a3Pid(g)).state;return st==='dead'||st==='unborn'?'dead':st==='injured'?'injured':st==='available'?'active':'missing';}   // a captive is missing as far as the roster knows
function a3SetStat(g,v){var id=a3Pid(g);
  if(v==='dead')WLEDGER.recordDeath(id,{name:g.name,cause:g.why||'Killed on an ANBU mission',source:'anbu',killer:g.by||'mission',village:S.village,clan:g.clan,age:g.age,silent:!g.cid||!!g.by});
  else WLEDGER.setStatus(id,v==='active'?null:v,{why:v==='injured'?'Hurt on an ANBU mission':'Missing after an ANBU mission'});}
/* status and loyalty are read from and written to the shared world memory, so the roster, the squads, the cards and the crises agree.
   Loyalty belongs to whoever commands: until you do, it stays in the record and says nothing about you. */
function a3Prop(g,k,get,set,v){Object.defineProperty(g,k,{configurable:true,enumerable:true,get:get,set:set});if(v!==undefined)g[k]=v;}
function a3Bind(g){if(!g||g.me||!window.WLEDGER)return g;var d=Object.getOwnPropertyDescriptor(g,'status'),boss=a3IsBoss();
  if(!d||!d.get){var sv=d&&A3_STATUS[d.value]?d.value:'active';a3Prop(g,'status',function(){return a3Stat(g);},function(v){a3SetStat(g,v);},sv==='active'?undefined:sv);}
  d=Object.getOwnPropertyDescriptor(g,'loyalty');var lv=clamp(a3N(g.loyalty,55),0,100);
  if(boss&&(!d||!d.get))a3Prop(g,'loyalty',function(){return WLEDGER.relation(a3Pid(g)).loyalty;},function(v){WLEDGER.setFacet(a3Pid(g),'loyalty',v);},lv);
  else if(!boss&&d&&d.get)Object.defineProperty(g,'loyalty',{configurable:true,enumerable:true,writable:true,value:lv});
  return g;}
function a3Feel(g,d,memory){if(g&&!g.me&&a3IsBoss()&&g.status!=='dead')WLEDGER.relate(a3Pid(g),d,memory);}
function a3IsBoss(s){s=s||S;if(!s||!s.alive)return false;return !!(s.rank==='kage'||(s.anbu&&(s.anbu.rank>=3||(s.posts&&s.posts.indexOf('anbu_cmdr')>=0))));}
function a3Ensure(s){s=s||S;if(!s)return null;var a=s.anbuCmd;if(!a||typeof a!=='object'||Array.isArray(a))a=s.anbuCmd={};
  a.seeded=a.seeded?1:0;a.gen=a3N(a.gen,a3N(s.gen,1));a.seq=Math.max(0,a3N(a.seq,0));a.evY=a3N(a.evY,-99);a.dor=a.dor?1:0;
  if(!Array.isArray(a.roster))a.roster=[];if(!a.flags||typeof a.flags!=='object'||Array.isArray(a.flags))a.flags={};
  a.roster.forEach(function(g){g.lv=Math.max(1,a3N(g.lv,15));if(s===S)a3Bind(g);else{g.loyalty=clamp(a3N(g.loyalty,55),0,100);if(!A3_STATUS[g.status])g.status='active';}if(!A3_SPEC[g.spec])g.spec='scout';g.wins=Math.max(0,a3N(g.wins,0));g.fails=Math.max(0,a3N(g.fails,0));g.injY=a3N(g.injY,0);g.name=String(g.name||'Agent');g.code=String(g.code||'Kitsune');});
  if(a.neg&&typeof a.neg!=='object')a.neg=null;return a;}
/* People die in the middle of a year too (events, wars, the village's own life): their mask goes to the memorial wall at once, and a mission they were on ends with them. */
function a3Bury(){if(!S||!S.anbuCmd)return;var A=S.anbuCmd,y=curYear(),dead=function(g){return !!g&&!g.me&&g.status==='dead';};
  var ro=Array.isArray(A.roster)?A.roster:[],co=Array.isArray(A.corps)?A.corps:[];if(!ro.some(dead)&&!co.some(dead))return;
  if(S.alive&&a3IsBoss())ro.filter(dead).forEach(function(g){if(g.deadY!=null)return;g.deadY=y;log('🕯️ '+g.name+(g.task?', one of your ANBU, died before “'+g.task.t+'” was finished.':', one of your ANBU, has died.'),'bad');g.task=null;});
  var same=A.corps===A.roster;A.roster=ro.filter(function(g){return !dead(g);});if(Array.isArray(A.corps))A.corps=same?A.roster:co.filter(function(g){return !dead(g);});}
/* seeds the roster the first time the player is Commander/Kage in this life (or takes over an inherited dormant roster) */
function a3Sync(){if(!S||!S.alive)return null;var A=a3Ensure(),gen=a3N(S.gen,1);
  if(A.gen!==gen){A.gen=gen;if(a3IsBoss()){A.dor=0;if(!A.roster.length)A.seeded=0;}else if(A.roster.length){A.dor=1;}}
  if(a3IsBoss()){A.dor=0;if(!A.seeded){A.seeded=1;if(!A.roster.length){var n=ri(4,5);for(var i=0;i<n;i++)A.roster.push(a3GenAgent());}log('🎭 You now command the ANBU. The whole corps answers to you.','info');}}
  return A;}
function a3Masks(){return (window.P4&&P4.MASKS)||[{id:'fox',e:'🦊',n:'Kitsune'}];}
function a3MaskOf(id){var M=a3Masks();return M.filter(function(x){return x.id===id;})[0]||M[0];}
function a3Known(A){var o={};(A.roster||[]).concat(A.corps||[]).forEach(function(g){if(g)o[a3Pid(g)]=1;});(A.gone||[]).forEach(function(i){o[i]=1;});(A.removed||[]).forEach(function(d){if(d&&(d.pid||d.cid))o[d.pid||d.cid]=1;});return o;}
function a3Make(A,x){var m=pickA(a3Masks());A.seq++;
  return a3Bind({id:'ag'+A.seq,name:x.name,code:m.n,mask:m.id,clan:x.clan||'clanless',cid:x.cid||null,pid:x.pid||null,lv:x.lv,age:x.age,spec:pickA(Object.keys(A3_SPEC)),loyalty:x.loy!=null?x.loy:ri(45,75),status:'active',injY:0,wins:0,fails:0,joined:curYear(),task:null,rel:x.rel||0});}
/* A new member is one of the village's own people, with a name, a clan and a life of their own. Canon people only wear a mask in the years canon gave them one, or when you recruit them. */
function a3GenAgent(){var A=a3Ensure(),L=window.NPCSIM&&S.village&&S.village!=='village_none'?NPCSIM.pool(S.village,{min:16,max:36,exclude:a3Known(A)}):[];
  if(L.length){var p=pickA(L);return a3Make(A,{name:p.name,clan:p.clan,pid:p.id,age:p.age,lv:clamp(p.lv+ri(-2,2),12,55)});}
  var ag=ri(16,36);return a3Make(A,{name:pickA(A3_GEN_N)+' '+pickA(A3_GEN_F),clan:pickA(A3_VCLANS[S.village]||['clanless']),age:ag,lv:clamp(ri(16,34)+Math.round((ag-22)*0.6),12,45)});}
function a3ClanName(c){try{return cname(c);}catch(e){return c||'No clan';}}
function a3Agent(id){var A=a3Ensure();return A.roster.filter(function(g){return g.id===id;})[0]||null;}
function a3Ready(g){return !!(g&&(g.status==='active'||g.status==='injured')&&!g.task);}
/* ---- roster panel ---- */
function a3LoyWord(l){return l>=75?'devoted':l>=50?'loyal':l>=30?'restless':'disloyal';}
function a3Card(g){var m=a3MaskOf(g.mask),st=g.status,busy=!!g.task;
  var h='<div class="a3-ag'+(st==='dead'?' dead':'')+'"><span class="a3-mk">'+m.e+'</span><div class="a3-in"><b>'+esc(g.name)+'</b> <span class="muted">“'+esc(g.code)+'”</span>'+
    '<div class="muted a3-sm">'+esc(a3ClanName(g.clan))+' · Lv '+Math.round(g.lv)+' · '+A3_SPEC_N[g.spec]+'</div>'+
    '<div class="muted a3-sm">Loyalty '+Math.round(g.loyalty)+' ('+a3LoyWord(g.loyalty)+') · <span class="a3-st a3-'+st+'">'+A3_STATUS[st]+'</span>'+(busy?' · 📨 on “'+esc(g.task.t)+'”':'')+'</div></div></div>';
  if(!busy&&st==='active')h+='<button class="btn a3-btn" data-a3="assign" data-g="'+g.id+'"><span>📋 Assign a mission</span></button>';
  return '<div class="a3-wrap">'+h+'</div>';}
function a3RosterModal(){a3Bury();a3Sync();var A=a3Ensure(),ro=A.roster,h='<div class="muted a3-sm">'+(a3IsBoss()?(S.rank==='kage'?'You are the Kage. The ANBU answer to you.':'You command the ANBU.')+(A.flags.owe?' · 🤝 You owe '+(A.flags.owe===1?'a favour':A.flags.owe+' favours')+'.':''):'Dormant: you are not Commander or Kage.')+'</div>';
  if(!ro.length)h+='<div class="muted">The roster is empty.</div>';
  ro.forEach(function(g){h+=a3Card(g);});
  var ch=[];if(a3IsBoss())ch.push({text:'➕ Recruit to ANBU',k:'recruit',fn:function(){queueModal(a3RecruitModal());}});
  ch.push({text:'Close',k:'close',fn:function(){}});
  return {title:'🎭 ANBU roster',tag:'ANBU',html:h,choices:ch};}
function a3OpenRoster(){if(!a3IsBoss()){toast('Only the ANBU Commander or the Kage can see the roster.');return false;}queueModal(a3RosterModal());return true;}
/* ---- recruiting ---- */
function a3TierLv(t){return ({D:6,C:20,B:35,A:55,S:78})[t]||10;}
function a3Candidates(){var out=[],yr=curYear(),A=a3Ensure();
  try{D.chars.forEach(function(x){if(x.village!==S.village||!charMeetable(x,yr)||!canonAlive(x.id,yr))return;if(S.killed&&S.killed[x.id]!=null)return;try{if(isVillageKage(x))return;}catch(e){}
    if('DCBAS'.indexOf(x.tier)<2||a3TierLv(x.tier)<14)return;var age=charAgeIn(x,yr);if(age!=null&&(age<14||age>60))return;
    if(A.roster.some(function(g){return g.cid===x.id&&g.status!=='dead';})||(A.gone&&A.gone.indexOf(x.id)>=0))return;
    if(!a3Can(x.id)||(window.NPCSIM&&NPCSIM.get(x.id,yr).post))return;             // captive, missing, hurt, gone from the village, or already sitting on another post
    out.push(x);});}catch(e){}
  return out;}
function a3RecruitModal(){a3Sync();var L=a3Candidates(),h='<div class="muted a3-sm">Eligible ninja of your village: Chūnin level or better, alive, not already ANBU.</div>';
  if(!L.length)h+='<div class="muted">No one is eligible right now.</div>';
  L.slice(0,14).forEach(function(x){var n=S.npc[x.id]||{rel:0};h+='<div class="a3-wrap"><div class="a3-ag"><span class="a3-mk">🥷</span><div class="a3-in"><b>'+esc(x.name)+'</b> <span class="chip">'+x.tier+'</span><div class="muted a3-sm">'+esc(a3ClanName(x.clan))+' · relationship '+Math.round(n.rel||0)+(a3ClanRefuses(x.clan)?' · ⚠️ clan refuses ANBU':'')+'</div></div></div>'+
    '<button class="btn a3-btn" data-a3="recruit" data-g="'+x.id+'"><span>🎭 Recruit to ANBU</span></button></div>';});
  return {title:'➕ Recruit to ANBU',tag:'ANBU',html:h,choices:[{text:'← Back to the roster',fn:function(){queueModal(a3RosterModal());}},{text:'Close',fn:function(){}}]};}
function a3ClanRefuses(clan){try{if(window.KP&&KP.clanRefusesAnbu&&clan)return !!KP.clanRefusesAnbu(clan);}catch(e){}return false;}
function a3Rel(cid){var n=S.npc[cid];return n?a3N(n.rel,0):0;}
function a3ClanRel(clan){return clan&&S.rel&&S.rel[clan]!=null?a3N(S.rel[clan],0):0;}
/* chance to refuse: relationship, clan relations, clan standing, KP clan refusal */
function a3RefuseP(x){if(a3ClanRefuses(x.clan))return 1;var p=0.3-a3Rel(x.id)/250-a3ClanRel(x.clan)/400-(a3N(S.clanStanding,50)-50)/500;return clamp(p,0.03,0.95);}
function a3Join(x){var A=a3Ensure(),g=a3Make(A,{name:x.name,clan:x.clan,cid:x.id,age:charAgeIn(x,curYear()),lv:a3TierLv(x.tier)+ri(-2,4),loy:clamp(50+Math.round(a3Rel(x.id)/4),20,95),rel:a3Rel(x.id)});
  A.roster.push(g);a3Feel(g,{respect:3},'You asked them to put on the mask.');try{if(window.KP&&KP.onAnbuRecruit&&x.clan)KP.onAnbuRecruit(x.clan);}catch(e){}
  log('🎭 '+x.name+' joined the ANBU as “'+g.code+'”.','good');return g;}
/* returns {ok:true,agent} | {ok:false,refused:true} | {ok:false,why} */
function a3Recruit(cid,force){if(!a3IsBoss())return {ok:false,why:'notboss'};a3Sync();var x=D.chars.filter(function(c){return c.id===cid;})[0];if(!x)return {ok:false,why:'unknown'};
  if(!a3Candidates().some(function(c){return c.id===cid;}))return {ok:false,why:'ineligible'};
  var clanRef=a3ClanRefuses(x.clan);
  var refuse=force==='refuse'?true:force==='accept'?false:(clanRef||R()<a3RefuseP(x));
  if(!refuse){var g=a3Join(x);return {ok:true,agent:g};}
  a3Ensure().neg={cid:cid,y:curYear(),why:clanRef?'clan':'person'};log('🎭 '+x.name+(clanRef?'’s clan refuses':' refuses')+' to join the ANBU. You can negotiate.','bad');
  return {ok:false,refused:true,cid:cid};}
function a3NegModal(cid){var x=D.chars.filter(function(c){return c.id===cid;})[0];if(!x)return {title:'Recruit',choices:[{text:'OK'}]};var cost=A3_RANK_COST[x.tier]||4000,A=a3Ensure();
  var who=a3ClanRefuses(x.clan)?a3ClanName(x.clan)+' clan refuses to send '+x.name:'';
  var ch=[{text:'🤝 Offer a favour',k:'favour',fn:function(){a3Negotiate(cid,'favour');}},
    {text:'💰 Pay '+fmt(cost)+' ryō',k:'money',fn:function(){a3Negotiate(cid,'money');}},
    {text:'🎌 Appeal to duty',k:'duty',fn:function(){a3Negotiate(cid,'duty');}},
    {text:'😠 Threaten',k:'threat',fn:function(){a3Negotiate(cid,'threat');}},
    {text:'Leave it',k:'leave',fn:function(){A.neg=null;queueModal(a3RecruitModal());}}];
  return {title:'Negotiate: '+x.name,tag:'ANBU recruiting',html:'<div class="a3-brief">'+(who?esc(who)+'.':'')+' '+esc(x.name)+' is not convinced. Choose how to persuade '+(x.name.indexOf(' ')>0?x.name.split(' ')[0]:x.name)+'.</div>'+
    '<div class="muted a3-sm">Favour: you owe one later. Money: costs ryō. Duty: works better with high village standing. Threat: works more often, but hurts the relationship and angers the clan.</div>',choices:a2Filt(ch,window.SL_A3N)};}
/* opt: favour|money|duty|threat. Returns {ok, joined, why} */
function a3Negotiate(cid,opt,force){var A=a3Ensure(),x=D.chars.filter(function(c){return c.id===cid;})[0];if(!x||!a3IsBoss())return {ok:false,why:'invalid'};
  var cost=A3_RANK_COST[x.tier]||4000,p,clan=x.clan,n=npc(cid);
  if(opt==='money'&&a3N(S.ryo,0)<cost){toast('Need '+fmt(cost)+' ryō');return {ok:false,why:'money'};}
  if(opt==='favour'){p=0.7;A.flags.owe=a3N(A.flags.owe,0)+1;}
  else if(opt==='money'){p=0.68;S.ryo-=cost;}
  if(opt==='duty'){p=clamp(0.3+(a3N(S.villageStanding,50)-40)/80,0.1,0.85);}
  if(opt==='threat'){p=0.82;}
  if(p==null)return {ok:false,why:'option'};
  var ok=force===true?true:force===false?false:R()<p;
  if(opt==='threat'){n.rel=clamp(a3N(n.rel,0)-15,-100,100);if(clan){S.rel[clan]=clamp(a3ClanRel(clan)-8,-100,100);A.flags.angry=A.flags.angry||{};A.flags.angry[clan]=curYear();}
    try{if(window.KP&&KP.onDecision&&clan)KP.onDecision(clan,-6,'ANBU threat');}catch(e){}
    log('😠 You threatened '+x.name+(clan?' and the '+a3ClanName(clan)+' clan':'')+'. The relationship suffers.','bad');}
  if(opt==='threat')WLEDGER.relate(cid,{fear:20,resentment:18,trust:-15},'You threatened them to get them into the ANBU.');
  if(ok){var g=a3Join(x);if(opt==='threat')g.loyalty=clamp(g.loyalty-20,5,100);if(opt==='money')g.loyalty=clamp(g.loyalty+5,0,100);
    A.neg=null;queueModal({title:'🎭 Recruited',tag:'ANBU',text:x.name+' joined the ANBU as “'+g.code+'”.'+(opt==='favour'?' You owe a favour.':''),choices:[{text:'Back to the roster',fn:function(){queueModal(a3RosterModal());}}]});
    return {ok:true,joined:true,agent:g,opt:opt};}
  A.neg=null;log('🎭 '+(opt==='threat'?'Even a threat did not move ':'The negotiation failed: ')+x.name+' still refuses.','bad');
  queueModal({title:'Refused',tag:'ANBU recruiting',text:x.name+' still refuses to join the ANBU.'+(opt==='favour'?' Your offered favour was not taken.':'')+(opt==='money'?' The ryō is spent.':''),choices:[{text:'Back to the roster',fn:function(){queueModal(a3RecruitModal());}}]});
  return {ok:true,joined:false,opt:opt};}
/* ---- assigning missions to agents ---- */
function a3PickMission(rk,ty){var pool=A2_LIST.filter(function(m){return (!rk||m.rk===rk)&&(!ty||m.ty===ty);});if(!pool.length)pool=A2_LIST.filter(function(m){return !rk||m.rk===rk;});return pickA(pool);}
function a3MissionModal(gid,rk,ty){var g=a3Agent(gid);if(!g)return {title:'Roster',choices:[{text:'OK'}]};
  var ch=[];if(!rk){['C','B','A','S'].forEach(function(r){ch.push({text:'Rank '+r,k:'r_'+r,fn:function(){queueModal(a3MissionModal(gid,r,null));}});});ch.push({text:'🎲 Any rank',k:'r_any',fn:function(){queueModal(a3BriefModal(gid,a3PickMission(null,null)));}});}
  else{ch.push({text:'Any kind (Commander\'s choice)',k:'t_any',fn:function(){queueModal(a3BriefModal(gid,a3PickMission(rk,null)));}});
    A2_ORDER.forEach(function(t){ch.push({text:A2_TYPES[t].e+' '+A2_TYPES[t].n,k:'t_'+t,fn:function(){queueModal(a3BriefModal(gid,a3PickMission(rk,t)));}});});
    ch.push({text:'← Back',k:'back',fn:function(){queueModal(a3MissionModal(gid));}});}
  return {title:'Assign '+(rk?rk+'-rank ':'')+'mission: '+g.name,tag:'ANBU Commander',html:'<div class="muted a3-sm">'+(rk?'Pick the kind of mission.':'Pick a mission rank, then a kind. The agent works in the field and reports back next year.')+'</div>',choices:a2Filt(ch,window.SL_A3A)};}
function a3MissionText(m){var t=A2_TYPES[m.ty];return '<div class="a2-chips"><span class="rk '+m.rk+'">'+m.rk+'</span><span class="chip">'+t.e+' '+esc(t.n)+'</span>'+(m.ko?'<span class="chip no">Kill order</span>':'')+'</div><div class="a2-brief"><b>'+esc(m.t)+'</b><br>'+esc(m.b)+'</div>';}
function a3ResolveFor(m){return a2Resolve(m,a2Spk('cmdr'));}
function a3BriefModal(gid,m){var g=a3Agent(gid);if(!g)return {title:'Roster',choices:[{text:'OK'}]};var off=a3ResolveFor(m),pct=Math.round(a3WinP(g,off.rk)*100);
  return {title:'Briefing for '+g.name,tag:'ANBU Commander',html:a3MissionText(off)+'<div class="muted a3-sm">Agent: '+esc(g.name)+' · Lv '+Math.round(g.lv)+' · '+A3_SPEC_N[g.spec]+' · chance about '+pct+'%. The result arrives next year.</div>',
    choices:a2Filt([{text:'✅ Send '+g.name,k:'send',fn:function(){a3Assign(gid,m.id);}},{text:'🥷 Go personally instead',k:'self',fn:function(){a2Accept(off);}},{text:'← Other mission',k:'other',fn:function(){queueModal(a3MissionModal(gid));}},{text:'Cancel',k:'cancel',fn:function(){queueModal(a3RosterModal());}}],window.SL_A3B)};}
/* chance the agent succeeds */
function a3WinP(g,rk){var sp=(A3_SPEC[g.spec]||[]);var p=0.55+(g.lv-A3_DIFF[rk])*0.014+(g.loyalty-50)*0.002;if(g.status==='injured')p-=0.12;if(sp.length&&g._ty&&sp.indexOf(g._ty)>=0)p+=0.08;return clamp(p,0.08,0.95);}
function a3Assign(gid,mid){var g=a3Agent(gid);if(!g||!a3IsBoss())return {ok:false,why:'invalid'};if(!a3Ready(g))return {ok:false,why:'busy'};
  var m=A2_LIST.filter(function(x){return x.id===mid;})[0];if(!m)return {ok:false,why:'mission'};var off=a3ResolveFor(m);
  g.task={id:m.id,t:off.t,rk:off.rk,ty:off.ty,y:curYear(),b:off.b,ok:off.ok,bad:off.bad,ko:off.ko,shady:off.shady};
  log('📋 You sent '+g.name+' on the '+off.rk+'-rank ANBU mission “'+off.t+'”.','info');return {ok:true,task:g.task};}
/* resolves finished tasks; force = 'success'|'fail'|'injury'|'death'|'missing' for tests */
function a3Report(g,force){var A=a3Ensure(),t=g.task,rk=t.rk,rw=A2_REW[rk],out,g2=Object.create(g);g2._ty=t.ty;var p=a3WinP(g2,rk);
  if(force)out=force;else if(R()<p)out='success';else{var r=R(),dr={D:0.02,C:0.03,B:0.06,A:0.12,S:0.22}[rk];if(r<dr)out='death';else if(r<dr+0.08)out='missing';else if(r<dr+0.08+0.4)out='injury';else out='fail';}
  g.task=null;g.repY=curYear();var res={agent:g.id,name:g.name,outcome:out,t:t.t,rk:rk,lines:[]};
  if(out==='success'){g.wins++;g.lv+=ri(1,2);g.loyalty=clamp(g.loyalty+ri(2,5),0,100);a3Feel(g,{trust:2,respect:1},rk==='S'||(rk==='A'&&g.wins===1)?'You trusted them with “'+t.t+'”, and they brought it home.':'');a2StSub(Math.max(1,Math.round(rw.st/2)));if(rw.mer)addMerit(rw.mer);S.rep+=Math.max(1,Math.round(rw.rep/2));S.ryo+=Math.round(rw.ry[0]*(0.3));gainXP(Math.round(rw.xp/3),'ANBU command');
    res.lines.push('Standing up, merit and XP for a clean job.');log('✅ '+g.name+' reports: “'+t.t+'” succeeded. '+t.ok,'good');if(g.wins>=3&&!g.promoted&&R()<0.5){A.flags.promo={id:g.id,n:g.name};}}
  else if(out==='fail'){g.fails++;g.loyalty=clamp(g.loyalty-ri(3,7),0,100);a2StSub(-1);log('❌ '+g.name+' reports: “'+t.t+'” failed. '+t.bad,'bad');A.flags.fail=(a3N(A.flags.fail,0))+1;}
  else if(out==='injury'){g.fails++;g.status='injured';g.injY=curYear();a3Feel(g,{resentment:2});g.loyalty=clamp(g.loyalty-ri(2,6),0,100);a2StSub(-1);log('🩹 '+g.name+' came back hurt from “'+t.t+'”. The mission failed.','bad');}
  else if(out==='missing'){g.status='missing';g.missY=curYear();g.loyalty=clamp(g.loyalty-5,0,100);a2StSub(-1);log('❓ '+g.name+' went missing on “'+t.t+'”. No word yet.','bad');A.flags.missing=a3N(A.flags.missing,0)+1;}
  else if(out==='death'){g.status='dead';g.deadY=curYear();a2StSub(-2);A.flags.dead=(A.flags.dead||[]);A.flags.dead.push({id:g.id,n:g.name,clan:g.clan,y:curYear(),cid:g.cid});
    log('🕯️ '+g.name+' (“'+g.code+'”) was killed on “'+t.t+'”. The mask is placed on the memorial wall.','bad');
    if(g.clan&&g.clan!=='clanless'&&(g.lv>=35||rk==='S'||rk==='A')){try{if(window.KP&&KP.onDecision)KP.onDecision(g.clan,-8,'ANBU agent died');}catch(e){}S.rel[g.clan]=clamp(a3ClanRel(g.clan)-6,-100,100);}}
  res.text=(out==='success'?'✅ Success: ':out==='death'?'🕯️ Killed: ':out==='missing'?'❓ Missing: ':out==='injury'?'🩹 Injured: ':'❌ Failed: ')+g.name+' — '+t.t;
  return res;}
function a3Year(){if(!S||!S.alive)return;var A=a3Sync();if(!A)return;var y=curYear(),reps=[];
  // canon recruits who died of natural causes leave the roster
  A.roster.forEach(function(g){if(!g.me&&g.status==='dead'&&g.deadY==null&&!g.task){g.deadY=y;log('🕯️ '+g.name+', one of your ANBU, has died.','bad');}});
  if(a3IsBoss()){
    A.roster.forEach(function(g){if(g.task&&y>g.task.y)reps.push(a3Report(g,window.SL_A3O||null));});
    A.roster.forEach(function(g){if(g.status==='injured'&&y>=g.injY+1&&R()<0.7){g.status='active';log('🩹 '+g.name+' recovered from injuries.','info');}
      if(g.status==='missing'&&y>=g.missY+1){if(R()<0.5){g.status='active';g.loyalty=clamp(g.loyalty-5,0,100);a3Feel(g,{trust:4},'You kept their place open while they were missing.');log('🔎 '+g.name+', missing, has returned to the village.','good');}else{g.status='dead';g.deadY=y;A.flags.dead=(A.flags.dead||[]);A.flags.dead.push({id:g.id,n:g.name,clan:g.clan,y:y,cid:g.cid});log('🕯️ '+g.name+' is confirmed dead. The mask joins the memorial wall.','bad');}}});
    if(reps.length)queueModal({build:function(){return {title:'📨 ANBU mission reports',tag:'ANBU Commander',text:reps.map(function(r){return r.text;}).join('\n'),choices:[{text:'Understood'}]};}});
    a3Events(A,y);}
  // remove the dead from the roster (after the memorial line)
  A.roster=A.roster.filter(function(g){return g.status!=='dead';});}
/* ---- story events driven by flags ---- */
function a3Events(A,y){if(A.evY===y)return;var F=A.flags,done=false;
  // 1. defection after low loyalty
  var low=A.roster.filter(function(g){return g.loyalty<30&&!g.task&&g.status!=='dead';});
  if(low.length&&R()<0.3){var g=low[0];A.roster=A.roster.filter(function(x){return x!==g;});A.gone=A.gone||[];A.gone.push(a3Pid(g));
    if(!/^anb:/.test(a3Pid(g)))WLEDGER.setStatus(a3Pid(g),'missing',{until:g.cid?y+3:null,why:'Deserted the ANBU'});F.defected=(a3N(F.defected,0))+1;a2StSub(-3);A.evY=y;
    log('🏃 '+g.name+' (“'+g.code+'”) defected from the ANBU and vanished with village secrets. Standing −3.','bad');
    queueModal({title:'🏃 An agent defected',tag:'ANBU Commander',text:g.name+' lost faith in you and left the village. Secrets went with them. You may hunt the defector.',choices:[{text:'Noted'}]});return;}
  // 2. dead agent's family grieves or blames you
  if(F.dead&&F.dead.length&&R()<0.6){var d=F.dead.shift();A.evY=y;var blame=R()<0.55;
    if(blame){a2StSub(-2);log('🕯️ The family of '+d.n+' blames you for the death. Standing −2.','bad');S.happiness=clamp(S.happiness-3,0,100);if(d.clan&&d.clan!=='clanless')S.rel[d.clan]=clamp(a3ClanRel(d.clan)-5,-100,100);
      queueModal({title:'🕯️ A family blames you',tag:'ANBU Commander',text:'The family of '+d.n+' says you sent their '+(d.clan&&d.clan!=='clanless'?'kin':'child')+' to die. Standing −2.',choices:[{text:'I will remember',fn:function(){}},{text:'Offer compensation (3,000 ryō)',fn:function(){if(S.ryo>=3000){S.ryo-=3000;a2StSub(2);log('You paid compensation to the family of '+d.n+'.','info');}else toast('Not enough ryō');}}]});}
    else{log('🕯️ The family of '+d.n+' mourns in silence.','info');queueModal({title:'🕯️ A family grieves',tag:'ANBU Commander',text:'The family of '+d.n+' mourns in silence. They ask only that the name is remembered.',choices:[{text:'Remember them',fn:function(){S.happiness=clamp(S.happiness-1,0,100);}}]});}
    return;}
  // 3. successful agent is promoted
  if(F.promo&&R()<0.6){var pg=a3Agent(F.promo.id);F.promo=null;if(pg){pg.promoted=1;pg.loyalty=clamp(pg.loyalty+8,0,100);if(!(window.NPCSIM&&NPCSIM.promote(a3Pid(pg),'jonin')))a3Feel(pg,{respect:5,trust:4},'You gave them a squad of their own.');pg.lv+=2;A.evY=y;addMerit(1);
    log('🎖️ '+pg.name+' is promoted to squad leader for a string of successes.','good');queueModal({title:'🎖️ Promotion',tag:'ANBU Commander',text:pg.name+' has earned a squad of their own. Loyalty +8.',choices:[{text:'Well done'}]});return;}}
  // 4. a loyal agent returns a favour
  var loy=A.roster.filter(function(g){return g.loyalty>=80&&g.wins>=2;});
  if(loy.length&&R()<0.25){var lg=loy[0];A.evY=y;var ry=ri(2000,6000);S.ryo+=ry;a2StSub(1);
    log('🎁 '+lg.name+' returns a favour: '+fmt(ry)+' ryō and a good word with the council.','good');queueModal({title:'🎁 A favour returned',tag:'ANBU Commander',text:lg.name+' remembers how you treated them. +'+fmt(ry)+' ryō, standing +1.',choices:[{text:'Thank them'}]});return;}
  // 5. owed favour is called in
  if(a3N(F.owe,0)>0&&R()<0.25){F.owe--;A.evY=y;var c=ri(1500,4000);if(S.ryo>=c){S.ryo-=c;log('🤝 A clan calls in the favour you promised when recruiting: '+fmt(c)+' ryō.','info');}else{a2StSub(-2);log('🤝 A clan calls in a favour you promised and you cannot pay. Standing −2.','bad');}
    queueModal({title:'🤝 A favour is called in',tag:'ANBU Commander',text:'The favour you promised during recruiting is due.',choices:[{text:'Understood'}]});return;}
  // 6. angry clan after a threat
  if(F.angry&&Object.keys(F.angry).length&&R()<0.3){var ck=Object.keys(F.angry)[0];delete F.angry[ck];A.evY=y;a2StSub(-1);
    queueModal({title:'😠 An angry clan',tag:'ANBU Commander',text:'The '+a3ClanName(ck)+' clan has not forgotten your threat. They complain to the council. Standing −1.',choices:[{text:'Noted'}]});return;}}
/* ---- People tab: Recruit button ---- */
function a3PeopleChip(cid){return '<button class="chip actchip a3-rec" data-a3="recruit" data-g="'+cid+'">recruit to ANBU</button>';}
function a3DecoratePeople(){if(HEADLESS||typeof document==='undefined'||!document.querySelectorAll||!a3IsBoss())return;
  try{Array.prototype.forEach.call(document.querySelectorAll('#main [data-a="char"]'),function(b){var p=String(b.getAttribute('data-g')||'').split('|');if(p[1]!=='talk'||!p[0])return;var row=b.parentNode;if(!row||row.querySelector('[data-a3="recruit"]'))return;
    if(!a3Candidates().some(function(c){return c.id===p[0];}))return;var nb=document.createElement('button');nb.className='chip actchip a3-rec';nb.setAttribute('data-a3','recruit');nb.setAttribute('data-g',p[0]);nb.textContent='recruit to ANBU';row.appendChild(nb);});}catch(e){}}
function a3PanelBlock(){if(!S||!S.alive)return '';a3Sync();if(!a3IsBoss())return '';var A=a3Ensure(),n=A.roster.length,busy=A.roster.filter(function(g){return !!g.task;}).length;
  return '<div class="anbu-a3"><button class="btn" data-a3="roster"><span>🎭 ANBU roster<small>'+n+' agent'+(n===1?'':'s')+(busy?' · '+busy+' on mission':'')+' · recruit and assign missions</small></span></button></div>';}
/* ---- wiring ---- */
if(typeof anbuPanel==='function'&&!anbuPanel.a3){var a3AP=anbuPanel;anbuPanel=function(){var h=a3AP.apply(this,arguments),b='';try{b=a3PanelBlock();}catch(e){}if(b){var i=h.lastIndexOf('</section>');h=i>=0?h.slice(0,i)+b+h.slice(i):h+b;}return h;};anbuPanel.a3=1;window.anbuPanel=anbuPanel;}
if(typeof render==='function'&&!render.a3){var a3R=render;render=function(){var r=a3R.apply(this,arguments);try{a3DecoratePeople();}catch(e){}return r;};render.a3=1;window.render=render;}
if(typeof politicsYear==='function'&&!politicsYear.a3){var a3PY=politicsYear;politicsYear=function(){var r=a3PY.apply(this,arguments);try{a3Year();}catch(e){}return r;};politicsYear.a3=1;window.politicsYear=politicsYear;}
if(typeof continueAs==='function'&&!continueAs.a3){var a3CO=continueAs;continueAs=function(){var old=S&&S.anbuCmd?JSON.parse(JSON.stringify(S.anbuCmd)):null,prev=S,r=a3CO.apply(this,arguments);
  if(old&&S&&S!==prev&&r!==false){try{old.gen=a3N(S.gen,1);old.roster.forEach(function(g){g.task=null;});S.anbuCmd=old;a3Sync();}catch(e){}}return r;};continueAs.a3=1;}
/* buttons inside an open modal: the current modal is still 'on', so swap it for the new one */
function a3Show(m){if(typeof modalOn!=='undefined'&&modalOn&&typeof modalQ!=='undefined'){modalQ.unshift(m);nextModal();save();return;}queueModal(m);}
function a3RecruitClick(cid){var r=a3Recruit(cid);if(!r.ok&&r.refused)a3Show(a3NegModal(cid));else if(r.ok)a3Show({title:'🎭 Recruited',tag:'ANBU',text:r.agent.name+' joined the ANBU as “'+r.agent.code+'”.',choices:[{text:'Open the roster',fn:function(){queueModal(a3RosterModal());}},{text:'Close',fn:function(){}}]});else if(r.why==='ineligible')toast('Not eligible for ANBU.');}
if(!HEADLESS&&typeof document!=='undefined'&&document.addEventListener){
  document.addEventListener('click',function(e){var t=e.target&&e.target.closest?e.target.closest('[data-a3]'):null;if(!t||!S)return;var a=t.getAttribute('data-a3'),g=t.getAttribute('data-g');
    try{if(a==='roster'){if(window.VLEAD&&VLEAD.openHub)VLEAD.openHub('anbu');else a3OpenRoster();}else if(a==='recruit')a3RecruitClick(g);else if(a==='assign')a3Show(a3MissionModal(g));}catch(err){}
    save();render();});
  if(document.head&&document.createElement&&!document.getElementById('a3css')){var a3st=document.createElement('style');a3st.id='a3css';a3st.textContent=
    '.a3-wrap{border-top:1px solid var(--border);padding:8px 0}.a3-ag{display:flex;gap:10px;align-items:flex-start}.a3-mk{width:44px;height:44px;border-radius:50%;background:#f3eff7;display:flex;align-items:center;justify-content:center;font-size:24px;flex:none;border:2px solid #b3122a}.a3-in{flex:1;min-width:0}.a3-sm{font-size:12px;line-height:1.4}'+
    '.a3-btn{min-height:44px;margin:6px 0 0}.a3-st{font-weight:700}.a3-active{color:#8fe0ae}.a3-injured{color:#f2c14e}.a3-missing{color:#c9a0ff}.a3-dead{color:#ff6b7a}.anbu-a3 .btn,.anbu-panel .a3-btn{min-height:50px}';
    document.head.appendChild(a3st);}}
/* hooked in last of all (end of game.js), so that nothing that happens later in the year is missed */
function a3Last(){function late(f){return function(){var r=f.apply(this,arguments);try{a3Bury();}catch(e){if(window.SL_DEBUG)throw e;}return r;};}
  var same=window.ShinobiLife&&ShinobiLife.ageUp===ageUp;ageUp=late(ageUp);if(window.ShinobiLife&&ShinobiLife.ageUp)ShinobiLife.ageUp=same?ageUp:late(ShinobiLife.ageUp);}
window.ANBU3={ensure:a3Ensure,bury:a3Bury,sync:function(){return a3Sync();},boss:a3IsBoss,roster:function(){return a3Ensure().roster;},candidates:a3Candidates,recruit:a3Recruit,negotiate:a3Negotiate,refuseP:a3RefuseP,assign:a3Assign,pick:a3PickMission,year:function(){return a3Year();},report:a3Report,winP:a3WinP,events:a3Events,open:a3OpenRoster,panel:a3PanelBlock,gen:a3GenAgent};

/* ---------- anbu4: the village ANBU corps (about 30 members) ----------
   Appended to anbumiss.js. The corps lives in S.anbuCmd.corps (save-safe, built lazily) and exists even before the player is Commander.
   While the player is Commander/Kage, A.roster IS the corps (same array), so every anbu3 feature (assign, reports, deaths, defection, recruiting) works on all members.
   Members gain: rank (Agent, Squad member, Team Leader, Captain), age. The player, once in the ANBU, is one of them (me:1).
   Natural churn each year keeps the corps near 30 unless the player's choices change it. */
var A4_RANKS=['Agent','Squad member','Team Leader','Captain'];
var A4_TARGET=30;
function a4HasVillage(){return !!(S&&S.village&&S.village!=='village_none');}
function a4RankOf(lv,wins){return lv>=35?'Captain':lv>=28?'Team Leader':lv>=21?'Squad member':'Agent';}
function a4Age(g){return g.age;}
function a4Codes(A){var used={};A.corps.forEach(function(g){used[g.code]=1;});return used;}
function a4Uniq(A){var seen={};A.corps.forEach(function(g){var b=String(g.code||'Kitsune').replace(/ \d+$/,'');if(!seen[g.code]){seen[g.code]=1;return;}for(var i=2;i<80;i++){var c=b+' '+i;if(!seen[c]){g.code=c;seen[c]=1;return;}}});}
function a4UniqCode(A,base){var used=a4Codes(A);if(!used[base])return base;for(var i=2;i<60;i++)if(!used[base+' '+i])return base+' '+i;return base+' '+ri(60,99);}
/* a new generated member (keeps existing anbu3 fields) */
function a4New(A){var g=a3GenAgent();g.rank=a4RankOf(g.lv);g.code=a4UniqCode(A,g.code);g.v=A.cv;return g;}
function a4Fix(A,g){if(g.age==null||!isFinite(+g.age))g.age=clamp(Math.round(16+g.lv*0.45)+ri(-2,3),15,55);g.age=Math.round(+g.age);
  if(A4_RANKS.indexOf(g.rank)<0&&g.rank!=='Commander')g.rank=a4RankOf(g.lv);if(!g.v)g.v=A.cv;return a3Bind(g);}
/* canon people who wear a mask this year stand in the corps, and leave it when canon says so */
function a4Canon(A){if(!window.NPCSIM)return;var y=curYear(),known=a3Known(A);
  Object.keys(NPCSIM.CAREER).forEach(function(k){var o=NPCSIM.CAREER[k],id='char_'+k,c=CHAR[id];if(!o.an||!c||c.village!==S.village||known[id]||id===S.canonId||y<o.an[0]||y>=o.an[1]||!a3Can(id))return;
    var x=NPCSIM.get(id);if(x.post)return;var g=a3Make(A,{name:c.name,clan:c.clan,cid:id,age:x.age,lv:Math.max(12,x.lv)});g.cn=o.an[1];g.rank=a4RankOf(g.lv);g.code=a4UniqCode(A,g.code);g.v=A.cv;A.corps.push(g);});}
/* old saves filled the corps with canon people who never wore a mask. Unless you command them, their places go to people of the village. */
function a4Migrate(A){if(A.simv)return;A.simv=1;if(a3IsBoss()||A.dor||!window.NPCSIM)return;var y=curYear();
  A.corps.forEach(function(g){var o=g.cid&&NPCSIM.CAREER[String(g.cid).slice(5)];if(!g.cid||(o&&o.an&&y>=o.an[0]&&y<=o.an[1]))return;
    var p=pickA(NPCSIM.pool(S.village,{min:16,max:40,exclude:a3Known(A)}));if(p){g.cid=null;g.pid=p.id;g.name=p.name;g.clan=p.clan;g.age=p.age;}});}
function a4PlayerRank(){var a=S.anbu;if(!a)return null;return a.rank>=3?'Commander':a.rank===2?'Team Leader':a.rank===1?'Squad member':'Agent';}
function a4SyncPlayer(A){var me=A.corps.filter(function(g){return g.me;})[0];
  if(S.anbu&&!a3IsBoss()){ if(!me){me={id:'me',me:1,name:S.name,code:S.anbu.codename||'Kitsune',mask:S.anbu.mask||'fox',clan:S.clan||'clanless',lv:S.level,age:S.age,spec:'scout',loyalty:70,status:'active',injY:0,wins:0,fails:0,joined:curYear(),task:null,rel:0,v:A.cv};A.corps.push(me);}
    me.name=S.name;me.code=S.anbu.codename||me.code;me.mask=S.anbu.mask||me.mask;me.lv=S.level;me.age=S.age;me.rank=a4PlayerRank();}
  else if(me){A.corps.splice(A.corps.indexOf(me),1);}}
function a4Count(A){return A.corps.length;}
/* builds / migrates the corps once per village and life */
function a4Ensure(){if(!S||!S.alive)return null;var A=a3Ensure();if(!a4HasVillage())return A;
  if(!Array.isArray(A.corps))A.corps=[];
  if(!A.cv)A.cv=S.village;
  if(A.cv!==S.village){A.corps=[];A.cv=S.village;A.corpsMade=0;}
  // migration: anbu3 roster agents join the corps (keep them)
  if(A.roster&&A.roster!==A.corps&&A.roster.length&&(a3IsBoss()||A.dor)){A.roster.forEach(function(g){if(A.corps.indexOf(g)<0&&!A.corps.some(function(c){return c.id===g.id;}))A.corps.push(g);});}
  if(A.corpsMade)a4Migrate(A);else A.simv=1;
  if(!A.corpsMade){A.corpsMade=1;var t=ri(28,32);a4Canon(A);A.target=t;while(A.corps.filter(function(g){return !g.me;}).length<t-(S.anbu&&!a3IsBoss()?1:0))A.corps.push(a4New(A));}
  if(!A.target)A.target=A4_TARGET;
  A.corps.forEach(function(g){a4Fix(A,g);});
  a4SyncPlayer(A);a4Uniq(A);
  if(a3IsBoss())A.roster=A.corps;
  return A;}
/* yearly churn: ageing, retirement, deaths on missions, intake */
function a4Churn(){if(!S||!S.alive)return;var A=a4Ensure();if(!A||!Array.isArray(A.corps)||!A.corpsMade)return;var y=curYear();if(A.churnY===y)return;A.churnY=y;
  var boss=a3IsBoss(),gone=[];
  A.corps.forEach(function(g){if(g.me)return;var P=window.NPCSIM&&(g.cid||g.pid)?NPCSIM.who(g.cid||g.pid):null;g.age=P?y-P.born:g.age+1;g.lv=Math.min(60,g.lv+(g.age<40&&R()<0.5?1:0));if(A4_RANKS.indexOf(g.rank)>=0)g.rank=a4RankOf(g.lv,g.wins);});
  // retirement (older members) and quiet deaths on missions, only for members not away on an assigned task
  // canon people never die here: canon, or a mission you sent them on, decides that
  A.corps=A.corps.filter(function(g){if(g.me||g.task)return true;
    if(g.status==='dead'){gone.push(['died',g]);return false;}
    if(g.cn!=null&&y>=g.cn){gone.push(['left',g]);return false;}
    if(g.age>=46&&R()<0.12+(g.age-46)*0.06){gone.push(['retired',g]);return false;}
    if(g.age>=60){gone.push(['retired',g]);return false;}
    if(!g.cid&&g.repY!==y&&R()<0.009){g.status='dead';gone.push(['died',g]);return false;}
    return true;});
  gone.forEach(function(x){if(x[0]!=='died'&&window.NPCSIM&&NPCSIM.setLevel)NPCSIM.setLevel(a3Pid(x[1]),x[1].lv);});   // what they learned in the corps stays with them
  a4Canon(A);
  // intake
  // small natural intake, 0-2 a year, never pulled back toward the starting size (no cap on recruiting)
  var add=R()<0.3?0:R()<0.75?1:2;
  for(var i=0;i<add;i++)A.corps.push(a4New(A));
  if(boss){A.roster=A.corps;gone.forEach(function(x){if(x[0]==='died'&&x[1].deadY!=null)return;log(x[0]!=='died'?'🎖️ '+x[1].name+' (“'+x[1].code+'”) '+(x[0]==='left'?'left':'retired from')+' the ANBU.':'🕯️ '+x[1].name+' (“'+x[1].code+'”) died on an ANBU mission.','info');});
    if(add)log('🎭 '+add+' new recruit'+(add>1?'s':'')+' joined the ANBU.','info');}
  else if(A.dor){}
}
/* ---- roster view: grouped by rank or status, scrollable ---- */
function a4SortKey(){var A=a3Ensure();return A.sort==='status'?'status':'rank';}
function a4Sorted(ro,key){var stO={active:0,injured:1,missing:2,dead:3},rkO={'Commander':0,'Captain':1,'Team Leader':2,'Squad member':3,'Agent':4};
  return ro.slice().sort(function(a,b){if(key==='status'){var d=(stO[a.status]||0)-(stO[b.status]||0);if(d)return d;}var r=(rkO[a.rank]==null?5:rkO[a.rank])-(rkO[b.rank]==null?5:rkO[b.rank]);if(r)return r;return b.lv-a.lv;});}
function a4Card(g){var h=a3Card(g);
  var extra='<div class="muted a3-sm a4-meta">'+esc(g.rank||'Agent')+' · age '+Math.round(g.age)+(g.me?' · <b>you</b>':'')+'</div>';
  h=h.replace('<div class="muted a3-sm">'+esc(a3ClanName(g.clan)),extra+'<div class="muted a3-sm">'+esc(a3ClanName(g.clan)));
  if(g.me)h=h.replace(/<button class="btn a3-btn" data-a3="assign"[\s\S]*?<\/button>/,'');
  return h;}
function a4RosterModal(){a3Bury();a3Sync();var A=a4Ensure(),ro=A.corps,key=a4SortKey(),boss=a3IsBoss();
  var h='<div class="muted a3-sm">'+(boss?(S.rank==='kage'?'You are the Kage. The ANBU answer to you.':'You command the ANBU.'):'Dormant: you are not Commander or Kage.')+(A.flags.owe?' · 🤝 You owe '+(A.flags.owe===1?'a favour':A.flags.owe+' favours')+'.':'')+'</div>';
  var cnt={};ro.forEach(function(g){cnt[g.status]=(cnt[g.status]||0)+1;});
  h+='<div class="a4-sum">'+ro.length+' members · '+(cnt.active||0)+' active'+(cnt.injured?' · '+cnt.injured+' injured':'')+(cnt.missing?' · '+cnt.missing+' missing':'')+'</div>';
  h+='<div class="a4-sort"><button class="chip actchip a4-sb'+(key==='rank'?' on':'')+'" data-a3="sort" data-g="rank">Sort by rank</button><button class="chip actchip a4-sb'+(key==='status'?' on':'')+'" data-a3="sort" data-g="status">Sort by status</button></div>';
  h+='<div class="a4-list">';
  if(!ro.length)h+='<div class="muted">The roster is empty.</div>';
  var last=null;a4Sorted(ro,key).forEach(function(g){var grp=key==='status'?A3_STATUS[g.status]:(g.rank||'Agent');if(grp!==last){h+='<div class="a4-grp">'+esc(grp)+'</div>';last=grp;}h+=a4Card(g);});
  h+='</div>';
  var ch=[];if(boss)ch.push({text:'➕ Recruit to ANBU',k:'recruit',fn:function(){queueModal(a3RecruitModal());}});
  ch.push({text:'Close',k:'close',fn:function(){}});
  return {title:'🎭 ANBU roster',tag:'ANBU',html:h,choices:ch};}
/* squadmates named in the missions the Commander gives the player */
function a4SquadLine(){try{if(!S||!S.anbu||a3IsBoss())return '';var A=a4Ensure();if(!A||!A.corps)return '';
  var pool=A.corps.filter(function(g){return !g.me&&g.status==='active';});if(!pool.length)return '';
  var n=Math.min(pool.length,ri(1,3)),pick=[],c=pool.slice();while(pick.length<n&&c.length){pick.push(c.splice(Math.floor(R()*c.length),1)[0]);}
  return '<div class="muted a3-sm a4-squad">🎭 Your squad: '+pick.map(function(g){return '“'+esc(g.code)+'” ('+esc(g.rank||'Agent')+')';}).join(', ')+'</div>';}catch(e){return '';}}
/* ---- wrappers ---- */
var a4OldSync=a3Sync;
a3Sync=function(){var A=a4OldSync.apply(this,arguments);try{a4Ensure();}catch(e){}return a3Ensure();};
var a4OldYear=a3Year;
a3Year=function(){var before=null;try{var A0=a3Ensure();before=A0.roster;}catch(e){}
  var r=a4OldYear.apply(this,arguments);
  try{var A=a3Ensure();
    // deaths / defections removed members from A.roster (a new array); mirror that into the corps
    if(Array.isArray(A.corps)&&before&&A.roster!==before&&A.corps===before){var keep=A.roster;A.corps=A.corps.filter(function(g){return keep.indexOf(g)>=0||keep.some(function(k){return k.id===g.id;});});A.roster=A.corps;}
    else if(Array.isArray(A.corps)&&A.roster!==A.corps&&a3IsBoss()){A.roster=A.corps;}
    a4Churn();}catch(e){}
  return r;};
a3RosterModal=function(){try{return a4RosterModal();}catch(e){return {title:'🎭 ANBU roster',text:'',choices:[{text:'Close'}]}};};
var a4OldChips=a2Chips;
a2Chips=function(off){var h=a4OldChips.apply(this,arguments);try{h+=a4SquadLine();}catch(e){}return h;};
var a4OldJoin=a3Join;
a3Join=function(x){var g=a4OldJoin.apply(this,arguments);try{var A=a4Ensure();a4Fix(A,g);g.rank=a4RankOf(g.lv);if(x&&x.id){var age=charAgeIn(x,curYear());if(age!=null)g.age=age;}g.code=a4UniqCode(A,g.code);}catch(e){}return g;};
if(typeof continueAs==='function'&&!continueAs.a4){var a4CO=continueAs;continueAs=function(){var r=a4CO.apply(this,arguments);try{if(S&&S.anbuCmd){a4Ensure();}}catch(e){}return r;};continueAs.a4=1;}
if(!HEADLESS&&typeof document!=='undefined'&&document.addEventListener){
  document.addEventListener('click',function(e){var t=e.target&&e.target.closest?e.target.closest('[data-a3]'):null;if(!t||!S||t.getAttribute('data-a3')!=='sort')return;var A=a3Ensure();A.sort=t.getAttribute('data-g')==='status'?'status':'rank';a3Show(a3RosterModal());save();});
  if(document.head&&document.createElement&&!document.getElementById('a4css')){var a4st=document.createElement('style');a4st.id='a4css';a4st.textContent=
    '.a4-list{max-height:52dvh;overflow-y:auto;-webkit-overflow-scrolling:touch;border:1px solid var(--border);border-radius:10px;padding:0 8px;margin:6px 0}.a4-grp{position:sticky;top:0;background:var(--surface);color:#ffb3bd;font-weight:800;font-size:12px;letter-spacing:.08em;text-transform:uppercase;padding:8px 0 2px}'+
    '.a4-sort{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}.a4-sb{min-height:44px}.a4-sb.on{border-color:#b3122a;color:#fff;background:#3a0f17}.a4-sum{font-size:13px;font-weight:700;margin-top:4px}.a4-squad{margin:-4px 0 10px}';
    document.head.appendChild(a4st);}}
window.ANBU4={newMember:function(){var A=a4Ensure();var g=a4New(A);A.corps.push(g);return g;},ensure:a4Ensure,churn:a4Churn,corps:function(){var A=a4Ensure();return A?A.corps:[];},ranks:A4_RANKS,modal:a4RosterModal,squad:a4SquadLine,sync:a3Sync};

/* ---------- anbu4b: "Remove from ANBU" (Commander or Kage). ANBU is secret, so removal normally means silencing the member. ----------
   Each roster member (not the player) gets a "Remove from ANBU" button that opens three choices:
   1. Eliminate (silence): default and expected, no standing penalty. The member dies ("Codename X was silenced."). Small trauma only if the player is not ANBU.
      KP.onKill(clanId) if KP exists. Small chance the family or clan grows suspicious later (yearly event).
   2. Seal their memories and release: costs standing (and tires you). Small chance the seal fails later and they leak ANBU secrets.
   3. Release without precautions: breaks protocol, big standing loss, high chance of a leak or defection later.
   Removed members are remembered in S.anbuCmd.removed [{id,n,code,cid,clan,y,how,ev,leak}] and can never be assigned again. */
function a4RemoveModal(gid){var g=a3Agent(gid);if(!g||g.me)return {title:'Remove from ANBU',text:'This member cannot be removed.',choices:[{text:'Back',fn:function(){a3Show(a3RosterModal());}}]};
  return {title:'Remove '+g.name+' from ANBU?',tag:'ANBU',html:'<div class="a3-brief"><b>'+esc(g.name)+'</b> “'+esc(g.code)+'” · '+esc(g.rank||'Agent')+' · Lv '+Math.round(g.lv)+' · loyalty '+Math.round(g.loyalty)+'<br>Nobody outside may know about the ANBU. Choose how they leave.</div>'+
    '<div class="muted a3-sm">Eliminate is normal protocol: no penalty. Sealing memories is costly. Releasing without precautions breaks protocol.</div>',
    choices:[{text:'🗡️ Eliminate (silence)',k:'eliminate',fn:function(){a4Remove(gid,'eliminate');}},
      {text:'🔏 Seal their memories and release',k:'seal',fn:function(){a4Remove(gid,'seal');}},
      {text:'🚪 Release without precautions',k:'release',fn:function(){a4Remove(gid,'release');}},
      {text:'Cancel',k:'cancel',fn:function(){a3Show(a3RosterModal());}}]};}
/* how: eliminate|seal|release. Returns {ok,how,standing,trauma} */
function a4Remove(gid,how){var A=a4Ensure();if(!a3IsBoss())return {ok:false,why:'notboss'};var g=a3Agent(gid);if(!g||g.me)return {ok:false,why:'invalid'};
  if(['eliminate','seal','release'].indexOf(how)<0)return {ok:false,why:'how'};
  var res={ok:true,how:how,name:g.name,standing:0,trauma:0};
  A.corps=A.corps.filter(function(x){return x!==g&&x.id!==g.id;});A.roster=A.corps;
  if(!Array.isArray(A.removed))A.removed=[];
  var rec={id:g.id,n:g.name,code:g.code,cid:g.cid||null,pid:a3Pid(g),clan:g.clan,y:curYear(),how:how,ev:0,leak:0};A.removed.push(rec);
  if(how==='eliminate'){
    g.why='Silenced by the ANBU';g.by='player';g.status='dead';                      // recorded in the world memory; nobody outside knows whose order it was
    if(!S.anbu){S.trauma=clamp((S.trauma||0)+3,0,100);res.trauma=3;}
    if(g.clan){try{if(window.KP&&KP.onKill)KP.onKill(g.clan);}catch(e){}}
    log('🗡️ Codename '+g.code+' was silenced.','info');res.text='Codename '+g.code+' was silenced.';}
  else if(how==='seal'){a2StSub(-1);WLEDGER.forget(a3Pid(g));res.standing=-1;S.health=clamp(S.health-8,1,100);rec.leak=R()<0.15?1:0;
    log('🔏 '+g.name+' (“'+g.code+'”) had their memories sealed and was released from the ANBU. Standing −1.','info');res.text=g.name+' was released with sealed memories. Standing −1.';}
  else{WLEDGER.relate(a3Pid(g),{trust:8},'You let them walk away from the ANBU with their memories.');a2StSub(-8);res.standing=-8;rec.leak=R()<0.7?1:0;
    log('🚪 '+g.name+' (“'+g.code+'”) was released from the ANBU without precautions. Protocol broken: standing −8.','bad');res.text=g.name+' was released without precautions. Standing −8.';}
  a3Show({title:how==='eliminate'?'🗡️ Silenced':'Removed from ANBU',tag:'ANBU',text:res.text,choices:[{text:'Back to the roster',fn:function(){a3Show(a3RosterModal());}},{text:'Close',fn:function(){}}]});
  return res;}
/* yearly follow-ups for removed members */
function a4RemoveYear(){if(!S||!S.alive||!a3IsBoss())return;var A=a3Ensure();if(!Array.isArray(A.removed))return;var y=curYear();if(A.removedEvY===y)return;
  for(var i=0;i<A.removed.length;i++){var d=A.removed[i];if(d.ev||y<d.y+1)continue;
    if(d.how==='eliminate'){if(R()<0.08){d.ev=1;A.removedEvY=y;if(d.clan&&d.clan!=='clanless')S.rel[d.clan]=clamp(a3ClanRel(d.clan)-3,-100,100);
      log('🕵️ The family of codename '+d.code+' has grown suspicious about the disappearance.','bad');queueModal({title:'🕵️ Suspicion',tag:'ANBU',text:'The family of codename '+d.code+' asks questions about the disappearance. Nothing is proven.',choices:[{text:'Noted'}]});return;}}
    else if(d.leak&&R()<0.5){d.ev=1;A.removedEvY=y;var big=d.how==='release';a2StSub(big?-4:-3);
      log('🗣️ '+d.n+(d.how==='seal'?', whose memory seal failed,':'')+' leaked ANBU secrets'+(big?' and may defect':'')+'. Standing '+(big?'−4':'−3')+'.','bad');
      queueModal({title:'🗣️ ANBU secrets leaked',tag:'ANBU',text:d.n+(d.how==='seal'?' broke the memory seal and':'')+' talked about the ANBU. Standing '+(big?'−4':'−3')+'.',choices:[{text:'Noted'}]});return;}}}
var a4bOldCard=a4Card;
a4Card=function(g){var h=a4bOldCard(g);if(!g.me&&a3IsBoss()&&g.status!=='dead'){h=h.replace(/<\/div>$/,'<button class="btn a3-btn a4-dis" data-a3="remove" data-g="'+g.id+'"><span>🚪 Remove from ANBU</span></button></div>');}return h;};
var a4bOldYear=a3Year;
a3Year=function(){var r=a4bOldYear.apply(this,arguments);try{a4RemoveYear();}catch(e){}return r;};
if(!HEADLESS&&typeof document!=='undefined'&&document.addEventListener){
  document.addEventListener('click',function(e){var t=e.target&&e.target.closest?e.target.closest('[data-a3]'):null;if(!t||!S||t.getAttribute('data-a3')!=='remove')return;try{a3Show(a4RemoveModal(t.getAttribute('data-g')));}catch(err){}save();});}
window.ANBU4.remove=a4Remove;window.ANBU4.removeModal=a4RemoveModal;window.ANBU4.removeYear=a4RemoveYear;
