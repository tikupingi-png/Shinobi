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
  if(!a.cmdr||typeof a.cmdr!=='object'||!a.cmdr.n){var M=(window.P4&&P4.MASKS)||[{id:'bear'}];a.cmdr={n:pickA(A2_CMDR),m:pickA(M).id};}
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
function a2Foe(){var y=curYear(),r=A2_FOES.filter(function(e){return y>=e[0]&&y<=e[1];})[0]||A2_FOES[1];return pickA(r[2]);}
function a2Vip(){try{var c=D.chars.filter(function(x){return x.village===S.village&&canonAlive(x.id)&&charMeetable(x)&&x.tier!=='S'&&!isVillageKage(x);});if(c.length)return pickA(c).name;}catch(e){}return pickA(['a council elder','a clan head’s son','a visiting medic','the daimyō’s cousin']);}
function a2Weights(){var l=S.level;return l<20?{D:1,C:3,B:5,A:2,S:0}:l<30?{D:0.3,C:1.5,B:4,A:4,S:1}:l<45?{D:0,C:0.5,B:3,A:5,S:3}:{D:0,C:0,B:2,A:3,S:6};}
function a2Resolve(m,spk){var kg=a2Kage(),x={place:pickA(A2_PLACES),foe:a2Foe(),vip:m.ty==='escort'?a2Vip():'',kage:kg?((kg.t&&String(kg.n).indexOf(kg.t)<0?kg.t+' ':'')+kg.n):'the Kage'};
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
function a2Fight(off){var en=genEnemy(off.rk),nm=a2Fill(off.en,{place:'',foe:a2Foe(),vip:'',kage:''});en.name=(en.tough?'Tough ':'')+nm;
  var lethal=off.ko||off.rk==='A'||off.rk==='S',dc=off.ko?{D:0,C:0,B:0.005,A:0.03,S:0.1}[off.rk]:(off.rk==='S'?0.1:off.rk==='A'?0.03:0);
  var spec={kind:'anbu',title:'🎭 '+off.t+' — '+en.name,enemy:en,lethal:lethal,deathChance:dc||0,deathCause:'Killed on an ANBU mission: '+off.t,a2:off,
    onEnd:function(res){if(res!=='win')a2Fail(off,true,res==='lose'?'You were beaten.':'You pulled out of the fight.');else if(!window.KS)a2Succeed(off);}};
  if(off.ko)spec.ko={type:'squad'};
  fight(spec);}
function a2Accept(off){if(!S||!S.alive||!S.anbu)return false;p4ensure(S);a2Ensure();
  if(a2Cap()){toast('ANBU missions this year: 2/2. Age up!');return false;}
  if(off.legacy)return a2OrigMission();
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
