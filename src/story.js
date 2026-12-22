/* ---------- Story events (story.js, v0.4.0): canon story arcs with strict prerequisites ----------
   Inlined after clanhead.js (STORY placeholder). One-shot events (S.arc.done) fire on age-up when
   their year window, village, rank, team and relationship prerequisites are met.
   S.arc={done:{},prev:{},f:{}}  prev = canon events you prevented (CANON_EV years), f = flags.
   S.saved={charId:year}  canon characters you saved; canonAlive treats them as alive past their canon death. */
function stS(){if(!S)return null;if(!S.arc||typeof S.arc!=='object')S.arc={};var s=S.arc;['done','prev','f'].forEach(function(k){if(!s[k]||typeof s[k]!=='object')s[k]={};});if(!S.saved||typeof S.saved!=='object')S.saved={};return s;}
function stRk(){return RANK_IDX[S.rank]||0;}
// v0.5.16: no village events in the year you arrive in a new village (e.g. Uzushio refugees reaching Konoha)
function stVilFresh(){if(!S)return false;if(S.vilLast!==S.village){if(S.vilLast)S.movedY=curYear();S.vilLast=S.village;}return S.movedY===curYear();}
function stHas(id){return !!(D.chars||[]).some(function(c){return c.id===id;});}
function stAlive(id){return !!(TL[id]&&canonAlive(id,curYear()));}
function stRel(id){return S.npc&&S.npc[id]&&typeof S.npc[id].rel==='number'?S.npc[id].rel:0;}
function stAddRel(id,d){if(!TL[id])return;var n=npc(id);n.rel=clamp((n.rel||0)+d,0,100);n.met=n.met||curYear();if(!n.mt)n.mt={how:'story event',y:curYear()};}
function stTeam(id){var t=S.team;if(!t)return false;if(t.sensei&&t.sensei.id===id)return true;return (t.mates||[]).some(function(m){return m.id===id;});}
function stSensei(id){return !!(S.team&&S.team.sensei&&S.team.sensei.id===id);}
function stKonoha(){return S.village==='village_konoha';}
function stHead(){return (S.posts||[]).indexOf('clan_head')>=0;}
function stSave(id){if(!TL[id])return;stS();S.saved[id]=curYear();if(S.killed)delete S.killed[id];if(S.npc&&S.npc[id])delete S.npc[id].dead;}
function stEnemy(name,cid,tier,lvAdj){tier=tier||'A';var c=cid&&CHAR[cid];
  var lv=Math.max(1,Math.round(TIER_LV[tier]*0.8+S.level*0.2)+(lvAdj||0));
  if(c)return {name:c.name,lv:lv,base:TIER_STAT[tier],techs:(c.techs||[]).filter(function(t){return D.techs[t];}),kg:c.kg||[],mku:MKU.canon(c.id),cid:c.id,canon:1,tier:tier};
  var e=genEnemy(tier,{generic:1});e.name=name;e.lv=lv;e.tier=e.tier||tier;return e;}
function stFight(title,en,rank,win,lose){fight({kind:'duel',rank:rank||en.tier||'A',title:title,enemy:en,lethal:false,onEnd:function(r){try{if(r==='win')win();else if(lose)lose();}catch(e){if(window.SL_DEBUG)throw e;}save();}});}
function stOk(t,x){log(t,x||'good');}
function stModal(title,text,ch){queueModal({title:title,text:text,choices:ch.filter(Boolean)});}

/* canon characters you saved stay alive past their canon death */
(function(){var _ca=canonAlive;canonAlive=function(id,y){var r=_ca(id,y);if(r||!S||!S.saved)return r;var i=id&&id.id?id.id:id;if(S.saved[i]==null||!TL[i])return r;
  if(S.killed&&S.killed[i]!=null)return r;y=y==null?curYear():y;return y>=TL[i][0]&&y<=TL[i][0]+85;};})();
/* canon disasters you prevented do not happen */
var _stYE=yearEvents;yearEvents=function(){if(!S||!S.arc||!S.arc.prev)return _stYE();var all=CANON_EV;CANON_EV=all.filter(function(e){return !S.arc.prev[e.y];});try{return _stYE();}finally{CANON_EV=all;}};

/* ---------- the events ----------
   y:[from,to] canon year window · pre():prerequisites · p:chance per eligible year (0-1) · run() */
var ST_EV=[
/* LIST 1 */
{id:'massacre_head',t:'The Uchiha coup is averted',y:[66,69],p:1,
 pre:function(){return stKonoha()&&S.clan==='clan_uchiha'&&stHead()&&(S.clanStanding||0)>=50&&S.rep>=40;},
 run:function(){S.arc.prev[70]=1;['char_fugaku_uchiha','char_shisui_uchiha'].forEach(stSave);S.arc.f.uchihaSafe=1;
  stModal('🔥 The Uchiha question','As clan head you sit with the Hokage and the elders. Your standing in the clan and your good name in the village let you defuse the coup talk before it turns to blood.',[{text:'🤝 Seal the agreement',fn:function(){S.rep+=10;S.clanStanding=clamp(S.clanStanding+8,0,100);gainXP(400,'story');stOk('🔥 You negotiated a new place for the Uchiha in Konoha. The massacre will not happen.');}}]);}},
{id:'massacre',t:'The night of the Uchiha',y:[68,69],p:1,
 pre:function(){return stKonoha()&&S.age>=12&&!S.arc.prev[70]&&(S.clan==='clan_uchiha'||stRk()>=5||S.anbu);},
 run:function(){var uch=S.clan==='clan_uchiha',sh=stAlive('char_shisui_uchiha'),itr=stRel('char_itachi_uchiha'),shr=stRel('char_shisui_uchiha');
  var talk=(S.level>=40&&(itr>=55||shr>=55))||(S.rep>=70&&stRk()>=5)||(stRk()>=3&&!!(S.ledger&&S.ledger.flags&&S.ledger.flags['kyuubi.uchiha_cleared']));
  stModal('🌙 Whispers of a coup',(uch?'Your clan is planning a coup. ':'The Uchiha are planning a coup, and the elders are planning an answer. ')+'Itachi looks like a man carrying a terrible order.',[
   {text:'🗣️ Mediate between the clan and the Hokage'+(talk?'':' (needs Lv 40 + a close bond with Itachi or Shisui, great renown as Jōnin, or a clan cleared of blame for the Nine-Tails)'),fn:function(){
     if(talk&&R()<0.8){S.arc.prev[70]=1;['char_fugaku_uchiha','char_shisui_uchiha'].forEach(stSave);S.arc.f.uchihaSafe=1;S.rep+=12;stAddRel('char_itachi_uchiha',15);gainXP(500,'story');stOk('🌙 Your mediation works. The coup is called off and the Uchiha massacre never happens.');}
     else stOk('🌙 Nobody listens to you. The plans go on.','bad');}},
   sh?{text:'👁️ Help Shisui use Kotoamatsukami on the clan',fn:function(){stFight('👁️ Protect Shisui from Danzō',stEnemy('Danzō Shimura','char_danzo_shimura','S',-6),'S',function(){stSave('char_shisui_uchiha');stAddRel('char_shisui_uchiha',25);if(R()<0.6){S.arc.prev[70]=1;stSave('char_fugaku_uchiha');S.arc.f.uchihaSafe=1;stOk('👁️ Shisui keeps both eyes. His genjutsu turns the clan from the coup. The massacre never happens.');}else stOk('👁️ Shisui lives, but the clan cannot be turned.','info');},function(){stOk('👁️ Danzō takes Shisui’s eye. Shisui is lost.','bad');});}}:null,
   {text:'🚶 Stay out of it',fn:function(){stOk('🌙 You keep your head down.','info');}}]);}},
{id:'massacre_night',t:'The Uchiha massacre',y:[70,70],p:1,
 pre:function(){return stKonoha()&&S.clan==='clan_uchiha'&&!S.arc.prev[70];},
 run:function(){stModal('🩸 The Uchiha massacre','Screams in the Uchiha district. Itachi moves through the streets with his sword drawn.',[
  {text:'⚔️ Face Itachi',fn:function(){stFight('🩸 Itachi Uchiha',stEnemy('Itachi Uchiha','char_itachi_uchiha','S'),'S',function(){S.rep+=15;S.arc.f.beatItachi=1;stOk('🩸 You hold Itachi off. He vanishes into the night, leaving you alive among the ruins.');},function(){S.health=clamp(S.health-40,1,100);stOk('🩸 Itachi beats you and, for reasons he never says, leaves you alive.','bad');});}},
  {text:'🏃 Run with the children',fn:function(){S.happiness=clamp(S.happiness-15,0,100);S.rep+=5;stOk('🩸 You carry two children out of the district. You are among the few survivors.','bad');}}]);}},
{id:'kyuubi',t:'The Nine-Tails attack',y:[62,62],p:1,
 pre:function(){return stKonoha()&&S.age>=12;},
 run:function(){var strong=S.level>=40;stModal('🦊 The Nine-Tails attack','A masked man has torn the Nine-Tails out of Kushina. The fox is smashing the village.',[
  strong?{text:'⚔️ Hunt the masked man',fn:function(){stFight('🦊 The masked man',stEnemy('Masked man','char_obito_uchiha','S',4),'S',function(){S.arc.prev.k62=1;stSave('char_kushina_uzumaki');S.rep+=25;gainXP(800,'story');stOk('🦊 You drive the masked man off before he can finish Kushina. Minato still seals the fox, but Kushina survives.');},function(){stOk('🦊 The masked man slips through space and away.','bad');});}}:null,
  {text:'🏠 Evacuate the civilians',fn:function(){S.rep+=8;gainXP(200,'story');stOk('🦊 You lead dozens of families to the shelters.');}},
  {text:'🛡️ Hold the line against the fox',fn:function(){S.health=clamp(S.health-25,1,100);S.rep+=12;gainXP(350,'story');stOk('🦊 You stand with the Jōnin against the fox until the Fourth arrives.');}}]);}},
{id:'akatsuki',t:'Akatsuki comes knocking',y:[68,77],p:0.3,
 pre:function(){return S.age>=18&&S.level>=45&&(S.village==='village_none'||S.rep<15||S.trauma>=60);},
 run:function(){stModal('☁️ A red-clouded cloak','Two figures in black cloaks with red clouds find you. “Our leader wants strong people. Join Akatsuki.”',[
  {text:'☁️ Join Akatsuki',fn:function(){S.arc.f.akatsuki=1;S.ryo+=20000;S.rep-=10;stOk('☁️ You take the cloak and the ring. Akatsuki pays well.','info');}},
  {text:'✋ Refuse',fn:function(){stFight('☁️ Kisame does not take no',stEnemy('Kisame Hoshigaki','char_kisame_hoshigaki','S'),'S',function(){S.rep+=10;stOk('☁️ You beat back Kisame. Akatsuki will remember your name.');},function(){S.health=clamp(S.health-30,1,100);stOk('☁️ They leave you in the dirt with a warning.','bad');});}},
  S.village!=='village_none'?{text:'📜 Report them to your village',fn:function(){S.rep+=12;stOk('☁️ Your report puts Akatsuki in your village’s bingo book.');}}:null]);}},
{id:'orochimaru',t:'Orochimaru’s experiments',y:[55,66],p:0.2,
 pre:function(){return stKonoha()&&S.age>=12&&stAlive('char_orochimaru');},
 run:function(){stModal('🐍 Missing children','Children keep vanishing near the old training grounds. A pale Sannin smiles at you a little too long.',[
  {text:'🔦 Investigate the hidden lab',fn:function(){stFight('🐍 Orochimaru’s guard',stEnemy('Orochimaru’s test subject',null,'B',2),'B',function(){S.rep+=15;S.arc.f.exposedOro=1;stOk('🐍 You find the lab and free three children. Orochimaru flees the village.');},function(){stOk('🐍 You barely escape the lab.','bad');});}},
  {text:'📜 Report to the Hokage',fn:function(){S.rep+=6;stAddRel('char_hiruzen_sarutobi',10);stOk('🐍 The Third listens quietly. He looks older than ever.');}},
  {text:'⚡ Accept his offer of power',fn:function(){S.arc.f.curseMark=1;gainXP(900,'story');S.rep-=10;S.health=clamp(S.health-15,1,100);stOk('🐍 Orochimaru marks your neck. Power burns through you.','info');}}]);}},
{id:'root',t:'Root wants you',y:[50,78],p:0.12,
 pre:function(){return stKonoha()&&stRk()>=3&&stAlive('char_danzo_shimura')&&S.age>=15;},
 run:function(){stModal('🌑 Root','Danzō Shimura invites you to Root: no name, no feelings, only the village.',[
  {text:'🌑 Join Root',fn:function(){S.arc.f.root=1;gainXP(600,'story');S.happiness=clamp(S.happiness-12,0,100);stAddRel('char_danzo_shimura',20);stOk('🌑 You take the cursed tongue seal and vanish into Root.','info');}},
  {text:'✋ Refuse',fn:function(){stAddRel('char_danzo_shimura',-15);stOk('🌑 Danzō says nothing. Root agents follow you for a while.','info');}},
  {text:'📜 Tell the Hokage',fn:function(){S.rep+=8;stAddRel('char_hiruzen_sarutobi',12);stAddRel('char_danzo_shimura',-25);stOk('🌑 The Hokage thanks you. Danzō now sees you as a problem.');}}]);}},
{id:'invasion',t:'The Konoha Crush',y:[74,74],p:1,
 pre:function(){return stKonoha()&&S.age>=12&&stAlive('char_hiruzen_sarutobi');},
 run:function(){var strong=stRk()>=5&&S.level>=55;stModal('🍂 The Chūnin Exam invasion','Sand and Sound ninja flood the arena. On the roof, Orochimaru has trapped the Hokage in a barrier.',[
  strong?{text:'⚔️ Break the barrier and help the Third',fn:function(){stFight('🍂 Orochimaru',stEnemy('Orochimaru','char_orochimaru','S'),'S',function(){S.arc.prev[74]=1;stSave('char_hiruzen_sarutobi');S.rep+=30;gainXP(900,'story');stOk('🍂 You and the Third drive Orochimaru off. The Hokage lives, though he will step down.');},function(){stOk('🍂 You cannot break through. The Third falls.','bad');});}}:null,
  {text:'🛡️ Defend the stands',fn:function(){stFight('🍂 Sound ninja',stEnemy('Sound Jōnin',null,'B'),'B',function(){S.rep+=10;stOk('🍂 You protect the civilians in the stands.');});}},
  {text:'🏠 Evacuate the Academy',fn:function(){S.rep+=6;stOk('🍂 Every Academy child gets out safely.');}}]);}},
{id:'pain',t:'Pain’s assault',y:[77,77],p:1,
 pre:function(){return stKonoha()&&S.age>=14;},
 run:function(){var strong=S.level>=65;stModal('🌧️ Pain','Six bodies with the same ringed eyes walk into Konoha looking for the Nine-Tails.',[
  strong?{text:'⚔️ Fight the Deva Path',fn:function(){stFight('🌧️ Pain (Deva Path)',stEnemy('Pain (Deva Path)','char_nagato_uzumaki','S',4),'S',function(){S.arc.prev[77]=1;S.rep+=35;gainXP(1200,'story');stOk('🌧️ You break the Deva Path before Almighty Push. Konoha stands.');},function(){S.health=clamp(S.health-40,1,100);stOk('🌧️ Pain throws you through three walls.','bad');});}}:null,
  {text:'🛡️ Protect the civilians',fn:function(){S.rep+=10;S.health=clamp(S.health-15,1,100);stOk('🌧️ You dig families out of the rubble.');}}]);}},
{id:'ww4_edo',t:'The reanimated dead',y:[78,79],p:0.9,
 pre:function(){return S.village!=='village_none'&&S.age>=16&&stRk()>=2;},
 run:function(){var dead=(S.family||[]).filter(function(f){return f.alive===false;}),f=dead.length?pickA(dead):null;
  var edoC=null;
  if(!f){var y=curYear(),deadC=(D.chars||[]).filter(function(c){return c&&c.id&&TL[c.id]&&TL[c.id][0]<y&&!canonAlive(c.id,y)&&(!S.saved||!S.saved[c.id])&&c.id!==S.canonId;});
    var hi=deadC.filter(function(c){return c.tier==='S'||c.tier==='A';});
    edoC=hi.length?pickA(hi):(deadC.length?pickA(deadC):null);}
  var nm=f?f.name:(edoC?edoC.name:pickA(['Hanzō of the Salamander','Kimimaro Kaguya','Mangetsu Hōzuki','Sakumo Hatake']));
  var edoCid=f?(f.charId||null):(edoC?edoC.id:null);
  stModal('⚰️ Edo Tensei',(f?'Through the dust of the battlefield walks your '+f.role.toLowerCase()+', '+nm+', reanimated, with cracked skin and black eyes.':nm+' rises from a coffin on the battlefield, reanimated by Kabuto.'),[
  {text:'⚔️ Fight and seal them',fn:function(){var en=stEnemy(nm+' (reanimated)',edoCid,'A',4);en.name=nm+' (reanimated)';stFight('⚰️ '+nm+' (reanimated)',en,'A',function(){S.rep+=12;gainXP(700,'story');stOk('⚰️ You seal the reanimated '+nm+'. '+(f?'You say goodbye a second time.':'One less nightmare on the field.'));});}},
  f?{text:'🗣️ Talk to them',fn:function(){S.trauma=Math.max(0,S.trauma-25);S.happiness=clamp(S.happiness+10,0,100);stOk('⚰️ '+nm+' tells you they are proud of you before the sealing team arrives.');}}:null]);}},
{id:'kiri_purge',t:'The Bloody Mist',y:[55,70],p:0.35,
 pre:function(){return S.village==='village_kiri'&&S.age>=8&&(Object.keys(S.kg||{}).length>0||(CLAN[S.clan]&&(CLAN[S.clan].kg||[]).length));},
 run:function(){stModal('🌫️ Bloodline purge','The Mizukage has ordered the hunt of bloodline users. Hunter-nin search house by house.',[
  {text:'🫥 Hide your bloodline',fn:function(){S.happiness=clamp(S.happiness-15,0,100);stOk('🌫️ You hide your bloodline and survive the purge years.','info');}},
  {text:'🗡️ Join the rebellion',fn:function(){var h=typeof canonEnemy==='function'?canonEnemy('B',{village:'village_kiri',minTier:'B',minAge:16,allowKage:false,lvAdj:2},'Kiri hunter-nin'):stEnemy('Kiri hunter-nin',null,'B',2);stFight('🌫️ '+h.name,h,'B',function(){S.arc.f.kiriRebel=1;S.rep+=10;stOk('🌫️ You join the rebels. When the Bloody Mist ends, they remember you.');},function(){S.health=clamp(S.health-30,1,100);stOk('🌫️ You escape the hunters, wounded.','bad');});}}]);}},
{id:'missing_nin',t:'Life on the run',y:[0,200],p:0.3,
 pre:function(){return S.village==='village_none'&&S.age>=16;},
 run:function(){stModal('🧭 Bounty hunters','Your face is in a bingo book. Two hunters wait at the inn.',[
  {text:'⚔️ Fight them',fn:function(){var bh=typeof canonEnemy==='function'?canonEnemy('B',{minTier:'B',minAge:16,allowKage:false,lvAdj:2},'Bounty hunter'):stEnemy('Bounty hunter',null,'B',2);stFight('🧭 '+bh.name,bh,'B',function(){S.ryo+=ri(3000,9000);stOk('🧭 You take their purse instead.');});}},
  {text:'💰 Pay them off',fn:function(){S.ryo=Math.max(0,S.ryo-5000);stOk('🧭 Money buys you another year.','info');}}]);}},
{id:'sensei',t:'Your own Genin team',y:[0,200],p:0.3,
 pre:function(){return S.village!=='village_none'&&stRk()>=5&&S.age>=22&&S.age<=55;},
 run:function(){var picks=typeof pickCanon==='function'?pickCanon({village:S.village,minAge:8,maxAge:16,allowKage:false,count:3}):[];
  if(picks.length<3&&typeof pickCanon==='function'){var rawM=pickCanon({village:S.village,minAge:6,maxAge:18,allowKage:false,excludeIds:picks.map(function(c){return c.id;}),count:3});var more=Array.isArray(rawM)?rawM:(rawM?[rawM]:[]);picks=picks.concat(more).slice(0,3);}
  var st=picks.map(function(c){return c.name;});while(st.length<3)st.push(nameFor(st.length%2?'f':'m'));S.arc.f.students=st;S.arc.f.studentIds=picks.map(function(c){return c.id;});
  stModal('🔔 Jōnin sensei','You are given three new Genin: '+st.join(', ')+'. How do you test them?',[
  {text:'🔔 The bell test',fn:function(){gainXP(300,'story');S.rep+=5;stOk('🔔 They fail, then learn teamwork. You pass them.');}},
  {text:'💪 Hard training from day one',fn:function(){gainXP(300,'story');stOk('🔔 Your Genin hate you for a year and love you after.');}},
  {text:'🍜 Treat them to ramen first',fn:function(){S.happiness=clamp(S.happiness+8,0,100);stOk('🔔 Your team bonds over ramen. Teamwork comes easy.');}}]);}},
{id:'legacy',t:'Your child’s exam',y:[0,200],p:0.5,
 pre:function(){return (S.kids||[]).some(function(k){return k.alive&&k.age>=12&&k.age<=15;});},
 run:function(){var k=S.kids.filter(function(k){return k.alive&&k.age>=12&&k.age<=15;})[0];
  stModal('🎓 '+k.name+'’s Chūnin Exam',k.name+' enters the Chūnin Exam. Your name hangs over them.',[
  {text:'👀 Watch from the stands',fn:function(){S.happiness=clamp(S.happiness+8,0,100);stOk('🎓 '+k.name+' fights well. You are proud.');}},
  {text:'🏋️ Train them before the finals',fn:function(){k.rel=clamp((k.rel||60)+12,0,100);stOk('🎓 You spend a month training '+k.name+'. They make Chūnin.');}},
  {text:'🤫 Pull strings for them',fn:function(){S.rep-=6;stOk('🎓 '+k.name+' passes, but people whisper.','info');}}]);}},
/* LIST 2 */
{id:'hyuga_branch',t:'The Caged Bird Seal',y:[0,200],p:1,
 pre:function(){return S.clan==='clan_hyuga'&&S.age>=4&&S.age<=6&&!stHead();},
 run:function(){stModal('🕊️ Main house or branch house','The elders gather. A child of the branch house receives the Caged Bird Seal.',[
  {text:'🕊️ Accept the seal',fn:function(){S.arc.f.caged=1;S.clanStanding=clamp((S.clanStanding||50)+5,0,100);S.happiness=clamp(S.happiness-10,0,100);stOk('🕊️ The seal is burned into your forehead.','bad');}},
  {text:'💪 Beat the main-house heir in a spar',fn:function(){if(R()<0.35){S.arc.f.mainHouse=1;S.clanStanding=clamp((S.clanStanding||50)+10,0,100);stOk('🕊️ You win the spar. The elders delay your sealing. You are counted as main house.');}else{S.arc.f.caged=1;stOk('🕊️ You lose, and the seal is placed anyway.','bad');}}}]);}},
{id:'kumo_kidnap',t:'The Hyūga Affair',y:[65,65],p:1,
 pre:function(){return stKonoha()&&S.age>=12&&(S.clan==='clan_hyuga'||(stRk()>=5&&R()<0.3));},
 run:function(){stModal('⚡ The Hyūga Affair','At night a Kumo head ninja carries the Hyūga heiress over the wall.',[
  {text:'⚔️ Stop him',fn:function(){stFight('⚡ Kumo head ninja',stEnemy('Kumo head ninja',null,'A'),'A',function(){S.rep+=15;stAddRel('char_hiashi_hyuga',20);
    stModal('⚡ Kumo demands a body','Kumo says its envoy was murdered and demands the Hyūga head’s body. Hizashi offers himself.',[
     {text:'🏛️ Argue in council with the evidence you saw',fn:function(){if(S.rep>=50){S.arc.f.hizashi=1;S.rep+=10;stOk('⚡ Your testimony shames Kumo. Hizashi Hyūga lives.');}else stOk('⚡ Nobody listens to someone of your standing. Hizashi dies.','bad');}},
     {text:'🕯️ Let it happen',fn:function(){stOk('⚡ Hizashi Hyūga gives his life for his brother.','bad');}}]);});}},
  {text:'🔔 Sound the alarm',fn:function(){S.rep+=4;stOk('⚡ Hiashi catches the kidnapper himself.','info');}}]);}},
{id:'kannabi',t:'Kannabi Bridge',y:[59,59],p:1,
 pre:function(){var tm=stSensei('char_minato_namikaze')||stTeam('char_obito_uchiha')||stTeam('char_rin_nohara')||stTeam('char_kakashi_hatake');return stKonoha()&&S.age>=11&&(tm?R()<0.9:(stRk()>=3&&R()<0.3));},
 run:function(){var tm=stSensei('char_minato_namikaze')||stTeam('char_obito_uchiha')||stTeam('char_rin_nohara');
  stModal('🌉 Kannabi Bridge',(tm?'Team Minato is sent behind Iwa lines to destroy Kannabi Bridge. ':'You are with the support unit near Kannabi Bridge. ')+'Iwa ninja take Rin. Kakashi wants to finish the mission; Obito refuses to leave her.',[
  {text:'🏃 Go with Obito to save Rin',fn:function(){stFight('🌉 Iwa ambush squad',stEnemy('Iwa Jōnin',null,'A',2),'A',function(){S.arc.f.obitoSaved=1;stSave('char_obito_uchiha');stAddRel('char_obito_uchiha',25);stAddRel('char_rin_nohara',20);S.rep+=15;gainXP(700,'story');stOk('🌉 You pull Obito out from under the falling rocks. He lives, and stays in Konoha.');},function(){stOk('🌉 The cave collapses on Obito. You could not reach him.','bad');});}},
  {text:'📜 Finish the mission',fn:function(){gainXP(300,'story');stOk('🌉 The bridge falls. So does Obito.','bad');}}]);}},
{id:'rin',t:'Rin and the Three-Tails',y:[60,60],p:0.9,
 pre:function(){return stKonoha()&&(stTeam('char_rin_nohara')||stSensei('char_minato_namikaze')||S.arc.f.obitoSaved)&&stAlive('char_rin_nohara');},
 run:function(){stModal('🐢 Rin','Kiri has kidnapped Rin and sealed the Three-Tails inside her. They plan to let it loose in Konoha.',[
  {text:'⚔️ Rescue her before Kiri catches up',fn:function(){stFight('🐢 Kiri ANBU squad',stEnemy('Kiri ANBU captain',null,'A',3),'A',function(){
    stModal('🐢 Rin’s choice','Rin wants to die rather than become a weapon against Konoha.',[
     {text:'🌀 Ask Kushina to seal the beast safely',fn:function(){stSave('char_rin_nohara');stAddRel('char_rin_nohara',30);S.rep+=20;gainXP(800,'story');stOk('🐢 Kushina’s seals hold the Three-Tails. Rin lives.');}},
     {text:'🕯️ You cannot stop her',fn:function(){S.trauma=Math.max(S.trauma,70);stOk('🐢 Rin throws herself onto Kakashi’s Chidori.','bad');}}]);},function(){S.trauma=Math.max(S.trauma,60);stOk('🐢 Kiri catches you. Rin dies in the fighting.','bad');});}},
  {text:'🕯️ Leave it to Kakashi',fn:function(){S.trauma=Math.max(S.trauma,50);stOk('🐢 Rin dies. Kakashi never talks about it.','bad');}}]);}},
{id:'hanzo',t:'The Sannin and Hanzō',y:[43,43],p:1,
 pre:function(){return stKonoha()&&S.age>=14&&stRk()>=2&&stAlive('char_hanzo_ame');},
 run:function(){var strong=S.level>=35;stModal('🦎 Hanzō of the Salamander','In the rain, three young Konoha ninja, Jiraiya, Tsunade and Orochimaru, stand against Hanzō alone.',[
  strong?{text:'⚔️ Fight beside them',fn:function(){stFight('🦎 Hanzō of the Salamander',stEnemy('Hanzō','char_hanzo_ame','S'),'S',function(){S.arc.f.beatHanzo=1;S.rep+=30;['char_jiraiya','char_tsunade_senju','char_orochimaru'].forEach(function(id){stAddRel(id,25);});gainXP(1000,'story');stOk('🦎 Together you beat Hanzō. He names four Legendary Ninja that day, and you are one of them.');},function(){stOk('🦎 Hanzō throws you aside. He spares the Sannin and names them anyway.','bad');});}}:null,
  {text:'👀 Watch from the ranks',fn:function(){stOk('🦎 Hanzō spares the three and names them the Sannin.','info');}}]);}},
{id:'waves',t:'The Land of Waves',y:[73,75],p:1,
 pre:function(){return stKonoha()&&S.age>=12&&stRk()>=2&&stRk()<=3&&(stSensei('char_kakashi_hatake')?R()<0.9:R()<0.12);},
 run:function(){stModal('🌊 The Land of Waves','An escort mission for a bridge builder turns into an ambush by Zabuza Momochi, the Demon of the Mist, and his masked apprentice Haku.',[
  {text:'⚔️ Fight Zabuza',fn:function(){stFight('🌊 Zabuza Momochi',stEnemy('Zabuza Momochi',null,'A'),'A',function(){gainXP(600,'story');S.rep+=12;
    stModal('🌊 Haku','Haku throws himself in front of Zabuza. You can stop the final blow.',[
     {text:'🤲 Spare Haku',fn:function(){stSave('char_haku_yuki');stAddRel('char_haku_yuki',30);stOk('🌊 Haku lives. He and Zabuza leave Gatō’s service.');}},
     {text:'⚔️ Finish it',fn:function(){stOk('🌊 The mission is over. The bridge is built.','info');}}]);});}},
  {text:'🛡️ Guard the bridge builder',fn:function(){S.rep+=6;stOk('🌊 The client survives. The bridge is named after a Konoha ninja.');}}]);}},
{id:'retrieval',t:'The Sasuke Retrieval',y:[75,75],p:0.6,
 pre:function(){return stKonoha()&&S.age>=12&&S.age<=20&&stRk()>=2&&stRk()<=3&&stAlive('char_sasuke_uchiha')&&!S.arc.f.uchihaSafe;},
 run:function(){stModal('🎴 Sasuke leaves','Sasuke Uchiha is leaving for Orochimaru with the Sound Four. A team of Genin is sent after him.',[
  {text:'⚔️ Chase him to the Valley of the End',fn:function(){stFight('🎴 The Sound Four',stEnemy('Sound Four',null,'B',3),'B',function(){stFight('🎴 Sasuke Uchiha',stEnemy('Sasuke Uchiha','char_sasuke_uchiha','A'),'A',function(){S.arc.f.sasukeHome=1;stAddRel('char_sasuke_uchiha',20);S.rep+=20;stOk('🎴 You bring Sasuke back. He is angry, but home.');},function(){stOk('🎴 Sasuke gets away.','bad');});});}},
  {text:'🏥 Stay behind with the wounded',fn:function(){stOk('🎴 Sasuke leaves the village.','info');}}]);}},
{id:'summit',t:'The Five Kage Summit',y:[77,77],p:1,
 pre:function(){return S.village!=='village_none'&&(S.rank==='kage'||((stRk()>=5||S.anbu)&&R()<0.5));},
 run:function(){var me=S.rank==='kage';stModal('🏔️ The Five Kage Summit',(me?'You take your seat with the other four Kage.':'You guard your Kage at the summit.')+' Sasuke attacks, and Danzō is caught using Shisui’s eye on the Mizukage’s guard.',[
  {text:'🤝 Push for an alliance',fn:function(){S.rep+=15;S.arc.f.alliance=1;stOk('🏔️ The Allied Shinobi Forces are born.');}},
  stKonoha()?{text:'👁️ Expose Danzō',fn:function(){S.rep+=10;stAddRel('char_danzo_shimura',-30);stOk('🏔️ Danzō’s eye is exposed. He flees the summit.');}}:null,
  {text:'⚔️ Fight Sasuke',fn:function(){stFight('🏔️ Sasuke Uchiha',stEnemy('Sasuke Uchiha','char_sasuke_uchiha','A',4),'A',function(){S.rep+=12;stOk('🏔️ You drive Sasuke out of the hall.');});}}]);}},
{id:'bijuu_hunt',t:'The tailed-beast hunt',y:[75,77],p:0.25,
 pre:function(){return S.village!=='village_none'&&stRk()>=5&&S.age>=18&&!S.jin;}, // a jinchūriki player gets bijuu.js's own Akatsuki hunt
 run:function(){var pair=pickA([['Deidara','Sasori'],['Hidan','Kakuzu'],['Itachi Uchiha','Kisame Hoshigaki']]);
  stModal('🐾 Akatsuki hunts the jinchūriki',pair.join(' and ')+' are after your village’s jinchūriki.',[
  {text:'⚔️ Intercept them',fn:function(){stFight('🐾 '+pair[0],stEnemy(pair[0],pair[0]==='Itachi Uchiha'?'char_itachi_uchiha':null,'S'),'S',function(){S.rep+=25;gainXP(900,'story');stOk('🐾 You beat '+pair[0]+'. The jinchūriki is safe for now.');},function(){stOk('🐾 Akatsuki takes the jinchūriki.','bad');});}},
  {text:'🛡️ Hide the jinchūriki',fn:function(){if(R()<0.5){S.rep+=8;stOk('🐾 Akatsuki searches in vain.');}else stOk('🐾 They find the hideout anyway.','bad');}}]);}},
{id:'ame_war',t:'The Rain civil war',y:[55,63],p:0.3,
 pre:function(){return S.age>=15&&(S.village==='village_ame'||(S.level>=40&&R()<0.3));},
 run:function(){stModal('☔ Hanzō and the young Akatsuki','Yahiko’s young Akatsuki preach peace and grow popular. Hanzō, with Danzō’s Root, sets a trap for them.',[
  {text:'🛡️ Warn Yahiko',fn:function(){stFight('☔ Root ambush',stEnemy('Root agent',null,'B',3),'B',function(){S.arc.f.yahiko=1;S.rep+=10;stOk('☔ You break the trap. Yahiko lives, and Akatsuki stays a peace movement.');},function(){stOk('☔ The trap closes. Yahiko dies, and Nagato becomes Pain.','bad');});}},
  {text:'💰 Side with Hanzō',fn:function(){S.ryo+=8000;S.rep-=5;stOk('☔ Hanzō pays you well.','info');}},
  {text:'🚶 Stay out of it',fn:function(){stOk('☔ The rain keeps falling.','info');}}]);}},
{id:'suna_betrayal',t:'The false Kazekage',y:[73,74],p:1,
 pre:function(){return S.village==='village_suna'&&S.age>=14&&stRk()>=2&&stAlive('char_rasa_kazekage');},
 run:function(){var strong=stRk()>=5&&S.level>=45;stModal('🏜️ The Kazekage acts strangely','The Kazekage has agreed to invade Konoha with Sound. Something about him is wrong.',[
  strong?{text:'🔎 Search the desert for the truth',fn:function(){stFight('🏜️ Orochimaru’s agents',stEnemy('Sound Jōnin',null,'A'),'A',function(){S.arc.f.sunaNoInvasion=1;stSave('char_rasa_kazekage');S.rep+=25;stOk('🏜️ You find the real Kazekage held prisoner and free him. Suna calls off the invasion.');},function(){stOk('🏜️ You find only sand. Suna marches on Konoha.','bad');});}}:null,
  {text:'⚔️ Follow orders',fn:function(){S.rep+=4;stOk('🏜️ Suna marches with Sound. It ends in disaster.','info');}}]);}},
{id:'rival',t:'An Academy rival',y:[0,200],p:1,
 pre:function(){return S.age>=8&&S.age<=11&&stRk()>=1&&!S.arc.f.rival;},
 run:function(){var famIds=(S.family||[]).map(function(f){return f.charId;}).filter(Boolean);
  var rc=typeof pickCanon==='function'?(pickCanon({village:S.village,minAge:Math.max(5,S.age-5),maxAge:S.age+5,allowKage:false,excludeIds:famIds})||pickCanon({village:S.village,minAge:Math.max(5,S.age-8),maxAge:S.age+8,allowKage:false,excludeIds:famIds})):null;
  var n=rc?rc.name:nameFor(R()<0.5?'m':'f');S.arc.f.rival={n:n,cid:rc?rc.id:null,w:0,l:0,y:S.age};
  stModal('🥊 A rival','At the Academy, '+n+' decides you are the one to beat.',[
  {text:'🥊 Accept the rivalry',fn:function(){stOk('🥊 '+n+' is your rival now.');}},
  {text:'🤝 Offer friendship',fn:function(){S.arc.f.rival.friend=1;stOk('🥊 '+n+' laughs, but shakes your hand.');}}]);}}
];
/* rival rematches every few years until one of you is clearly ahead */
function stRivalYear(){var r=S.arc.f.rival;if(!r||r.end||r.dead||S.age<13||S.age-r.y<5||R()>0.15)return;if(r.cid&&!canonAlive(r.cid,curYear())){r.dead=1;return;}if((r.w||0)+(r.l||0)>=4){r.end=1;return;} /* v0.5.38 (Tiku): rivals much rarer, at most 4 meetings */r.y=S.age;
  var en=stEnemy(r.n+' (your rival)',r.cid||null,S.level>=50?'A':S.level>=25?'B':'C',ri(0,4));en.name=r.n+' (your rival)';
  stModal('🥊 '+r.n+' again',r.n+' blocks your road. “'+(r.friend?'Friendly spar?':'This time I win.')+'”',[
   {text:'⚔️ Fight',fn:function(){stFight('🥊 '+r.n,en,en.tier,function(){r.w++;S.rep+=3;if(r.w>=3&&!r.friend){r.end=1;stOk('🥊 After a third loss '+r.n+' becomes your sworn nemesis and leaves the village.','info');}else stOk('🥊 You beat '+r.n+' ('+r.w+'-'+r.l+').');},function(){r.l++;stOk('🥊 '+r.n+' wins this one ('+r.w+'-'+r.l+').','info');});}},
   {text:'🚶 Walk away',fn:function(){stOk('🥊 '+r.n+' calls you a coward.','info');}}]);}

function stYear(){if(!S||!S.alive)return;var s=stS(),y=curYear(),n=0;
  ST_EV.forEach(function(e){if(n>=2||s.done[e.id])return;if(y<e.y[0]||y>e.y[1])return;var ok=false;try{ok=e.pre();}catch(x){ok=false;}if(!ok||R()>=e.p*(typeof wyBoost==='function'?wyBoost():1))return;
    s.done[e.id]=y;n++;try{e.run();}catch(x){if(window.SL_DEBUG)throw x;}});
  if(!n){try{stRivalYear();}catch(x){if(window.SL_DEBUG)throw x;}}}
var _stAge=ageUp;ageUp=function(){var a=S&&S.age;var r=_stAge.apply(this,arguments);if(S&&S.alive&&S.age!==a){try{stYear();}catch(e){if(window.SL_DEBUG)throw e;}}return r;};

/* ---------- Village story events (v0.4.1): 5 per village ----------
   [village, id, title, yFrom, yTo, minAge, minRank(RANK_IDX), chance, text, choices]
   choice: {t:label, lv:min level, r:rep, x:xp, y:ryo, h:happiness, hp:health, rel:[charId,d], f:[enemy,tier,winText,loseText], m:text, fl:flag, bad:1} */
var ST_VE=[
/* Konoha */
['village_konoha','k_fire','The Will of Fire',0,200,7,1,0.4,'The Hokage visits your Academy class and asks what the Will of Fire means to you.',[{t:'🔥 “Protecting everyone in the village”',r:4,x:80,m:'The Hokage smiles and ruffles your hair.'},{t:'💪 “Becoming the strongest”',x:120,m:'The Hokage laughs. “Strength is only the start.”'}]],
['village_konoha','k_harvest','Raiders in the rice fields',0,200,13,2,0.3,'The Land of Fire is the most fertile land in the world, and everyone knows it. Raiders from a poorer land are burning the harvest outside the walls.',[{t:'⚔️ Drive them off',f:['Raider captain','B','The harvest is saved. The farmers send rice to your door for a year.','The raiders escape with a cart of rice.'],r:6,y:2000},{t:'🌾 Help bring the harvest in early',r:3,h:5,m:'Most of the crop is saved.'}]],
['village_konoha','k_rock','The Hokage Rock prank',0,200,9,1,0.3,'Someone has painted the Hokage faces in orange paint. The Chūnin are looking for the culprit, and it was you.',[{t:'🙋 Confess',r:2,m:'You scrub the Hokage faces for a week. Iruka buys you ramen after.'},{t:'🤫 Stay quiet',h:6,r:-2,m:'Nobody finds out, but your classmates know.'}]],
['village_konoha','k_forest','Trouble in the Forest of Death',0,200,12,2,0.3,'A training exercise goes wrong in the Forest of Death. A Genin from another squad is caught by a giant centipede.',[{t:'⚔️ Save them',f:['Giant centipede','C','You pull the Genin out. Their squad owes you.','The centipede throws you into the river.'],r:5,x:150},{t:'📣 Go for help',r:1,m:'A Jōnin arrives in time.'}]],
['village_konoha','k_police','Police and the clans',40,69,16,3,0.25,'The Uchiha Military Police arrest a Hyūga branch member. A crowd gathers and both clans are angry.',[{t:'🤝 Calm both sides',r:6,m:'You talk both clans down. The elders take note of you.',lv:20},{t:'🚶 Stay out of it',m:'The quarrel festers for weeks.'}]],
/* Suna */
['village_suna','s_water','The water ration',0,200,8,0,0.35,'The wells run low. Every family gets one cup a day. Your neighbour’s child is sick from thirst.',[{t:'💧 Share your water',r:4,h:4,hp:-6,m:'The child recovers. You are thirsty for a month.'},{t:'🏜️ Lead a search for the old oasis',lv:12,f:['Desert scorpion swarm','C','You find the oasis. Suna will not go thirsty this year.','The sand beats you back.'],r:10,x:200}]],
['village_suna','s_puppet','Chiyo’s puppet test',0,200,12,2,0.3,'The Puppet Brigade is testing Genin for chakra threads. Old Chiyo watches with narrowed eyes.',[{t:'🎎 Try the test',x:250,m:'Your threads are clumsy, but Chiyo nods. “There is something there.”'},{t:'🗡️ Show her your own style',x:150,r:2,m:'Chiyo snorts. “Fine. Do it your way.”'}]],
['village_suna','s_daimyo','The Daimyō cuts the funds',58,74,16,3,0.3,'The Wind Daimyō sends his missions to Konoha instead of Suna. The village is going hungry.',[{t:'📜 Take extra missions',y:6000,hp:-8,m:'You work yourself to the bone to keep Suna fed.'},{t:'🗣️ Propose a trade deal with Konoha’s farmers',lv:30,r:8,m:'Grain from the Land of Fire reaches Suna. Some elders call it shameful.'}]],
['village_suna','s_storm','Buried caravan',0,200,12,2,0.3,'A sandstorm has buried a merchant caravan just outside the walls.',[{t:'⛏️ Dig them out',r:5,y:1500,m:'You save the merchants. They pay you in silk.'},{t:'🌪️ Use your jutsu to part the sand',lv:20,r:7,x:150,m:'The sand lifts away at your command.'}]],
['village_suna','s_gaara','The lonely boy',67,76,8,0,0.35,'A small boy with a gourd sits alone on a swing. Everyone fears the One-Tail inside him.',[{t:'🤝 Sit with him',rel:['char_gaara_kazekage',25],h:3,m:'Gaara does not speak, but he does not leave either.'},{t:'🏃 Keep your distance',m:'The boy watches you go.'}]],
/* Kiri */
['village_kiri','m_grad','The graduation exam',0,60,12,1,0.6,'This is the Bloody Mist. To graduate, students fight each other to the death.',[{t:'⚔️ Fight your classmate',f:['Your classmate','C','You graduate. You do not sleep for a week.','You fall, and wake up in the infirmary. You fail.'],x:200,h:-12},{t:'✋ Refuse',r:-4,h:4,m:'You are held back a year, but your hands are clean.'}]],
['village_kiri','m_hunter','The hunter-nin',0,200,16,3,0.25,'The Hunter-nin Corps wants you: track down missing-nin and destroy their bodies so the village’s secrets stay safe.',[{t:'🎭 Take the mask',f:['Missing-nin','B','Your first target falls. You burn the body on the shore.','Your target escapes.'],r:6,y:4000},{t:'✋ Decline',m:'The masked recruiter vanishes into the mist.'}]],
['village_kiri','m_pirates','Pirates in the mist',0,200,14,2,0.3,'Pirates are raiding the fishing boats around the Land of Water.',[{t:'⚔️ Board their ship',f:['Pirate captain','B','You sink the pirate ship.','The pirates escape into the fog.'],r:6,y:3000},{t:'🛶 Escort the fishing fleet',r:3,m:'The fleet comes home safe.'}]],
['village_kiri','m_yagura','The Mizukage’s eyes',60,70,16,3,0.3,'Yagura’s eyes look strange, like a pattern spinning in them. Some say someone is controlling the Mizukage.',[{t:'🔎 Investigate',lv:35,f:['Masked man’s spy','A','You find signs of genjutsu on the Mizukage, and the rebels listen to you.','You are nearly caught by the Mizukage’s guard.'],r:8,fl:'yaguraTruth'},{t:'🤐 Stay silent',m:'You say nothing. The purges go on.'}]],
['village_kiri','m_mei','Mei’s rebellion',66,72,16,2,0.35,'Mei Terumi’s rebels want to end the Bloody Mist.',[{t:'🌋 Join Mei',rel:['char_mei_terumi',25],r:8,fl:'meiRebel',m:'You join the rebellion. When Mei becomes Mizukage, she remembers you.'},{t:'📜 Report them',r:-6,y:5000,m:'You are paid well, and Mei’s people curse your name.'}]],
/* Iwa */
['village_iwa','i_stone','Carrying stone',0,200,8,1,0.35,'Iwa children train by carrying boulders up the mountain.',[{t:'🪨 Carry the biggest one',hp:-5,x:150,m:'Your legs shake for days. You are stronger for it.'},{t:'🧠 Build a pulley',x:80,r:2,m:'The instructor is not impressed, but the engineers are.'}]],
['village_iwa','i_onoki','Ōnoki’s lesson',30,105,14,2,0.3,'The Tsuchikage floats over the training field and shows the Genin a cube of Dust Release.',[{t:'🙇 Ask to learn from him',rel:['char_onoki_tsuchikage',15],x:200,m:'Ōnoki grumbles about his back, then teaches you for an hour.'},{t:'😴 Watch from the back',m:'Ōnoki gives a long speech about the old days.'}]],
['village_iwa','i_boom','The Explosion Corps lab',0,200,16,3,0.25,'An experiment in the Explosion Corps lab has gone wrong. The clay is ticking.',[{t:'💥 Throw it off the cliff',hp:-10,r:8,m:'The blast shakes the whole valley, but nobody dies.'},{t:'🏃 Evacuate',r:3,m:'The lab is gone, the people are safe.'}]],
['village_iwa','i_fire','The fertile border',45,60,16,3,0.3,'The elders want Kannabi and the rich fields beyond it. “The Land of Fire is fat while our children eat stones.”',[{t:'⚔️ Volunteer for the raid',f:['Konoha border guard','B','You bring back grain carts from Fire Country.','Konoha’s border guard throws you back.'],y:4000,r:4},{t:'🕊️ Speak for peace in council',lv:30,r:3,fl:'iwaPeace',m:'Some elders listen. The raid is smaller than planned.'}]],
['village_iwa','i_slide','Landslide',0,200,12,2,0.3,'A landslide buries a mountain hamlet below the village.',[{t:'🪨 Dig the families out',r:6,hp:-5,m:'You pull out eleven people alive.'},{t:'⛰️ Hold the slope with Earth Release',lv:20,r:8,x:150,m:'You stop the second slide before it hits.'}]],
/* Kumo */
['village_kumo','u_arm','Arm-wrestling the Raikage',0,200,16,2,0.25,'The Raikage challenges any shinobi in the hall to arm-wrestle.',[{t:'💪 Take the challenge',hp:-6,r:6,m:'You lose, of course, but the Raikage slaps your back and laughs.'},{t:'🍶 Cheer from the side',h:5,m:'It is a good night.'}]],
['village_kumo','u_bee','The rapping jinchūriki',60,200,12,2,0.3,'A big man with eight-tailed rhymes is training on the Cloud cliffs.',[{t:'🎤 Rap back at him',h:8,x:100,m:'Killer B calls you “a fool, ya fool,” which seems to be a compliment.'},{t:'🏋️ Train with him',x:250,hp:-6,m:'His training is brutal.'}]],
['village_kumo','u_blood','Orders to steal a bloodline',0,200,20,5,0.25,'The council orders you to bring back a bloodline child from another village.',[{t:'⚡ Carry out the order',f:['Enemy clan guard','A','You bring the child back. Kumo grows stronger.','The mission fails and you barely escape.'],y:8000,r:4,h:-10},{t:'✋ Refuse',r:-6,h:4,m:'You are cut from the mission roster for a year.'},{t:'🕳️ Sabotage it quietly',lv:35,h:4,m:'The mission fails, and nobody knows why.'}]],
['village_kumo','u_storm','The storm festival',0,200,6,0,0.35,'Lightning dances over the Cloud peaks during the storm festival.',[{t:'⚡ Join the lightning race',x:100,h:6,m:'You finish third and singe your eyebrows.'},{t:'🏮 Watch with friends',h:8,m:'A night you will remember.'}]],
['village_kumo','u_iron','Talks in the Land of Iron',0,200,20,5,0.25,'You escort an envoy to the samurai of the Land of Iron for border talks.',[{t:'🗣️ Speak at the table',lv:30,r:6,m:'The samurai respect your plain words.'},{t:'🛡️ Stand guard',r:2,m:'The talks go quietly.'}]],
/* Ame */
['village_ame','a_orphans','War orphans',0,200,7,0,0.4,'The great nations fight their wars on Rain soil. Orphans beg in the streets.',[{t:'🍙 Share your food',h:5,hp:-4,r:3,m:'Three children follow you home.'},{t:'🚶 Walk past',h:-4,m:'You try not to remember their faces.'}]],
['village_ame','a_hanzo','Hanzō’s purge',30,63,15,2,0.3,'Hanzō is rooting out anyone who speaks against him. A friend of yours is on the list.',[{t:'🕳️ Hide your friend',lv:15,r:4,h:4,m:'Your friend escapes the Land of Rain.'},{t:'🤐 Do nothing',h:-10,m:'Your friend disappears.'}]],
['village_ame','a_angel','The angel’s paper',66,77,10,0,0.35,'Paper flowers fall from the sky. People say God’s angel watches the village.',[{t:'🙏 Pray to the angel',h:4,m:'You feel safe for the first time in years.'},{t:'🔎 Wonder who Pain really is',lv:25,x:150,m:'You notice six bodies that move as one.'}]],
['village_ame','a_trampled','Battleground again',0,200,12,2,0.3,'Two great villages are fighting in the Land of Rain again, and your neighbourhood is in the way.',[{t:'⚔️ Defend the houses',f:['Foreign Chūnin','B','The foreign ninja move their fight elsewhere.','They trample on through.'],r:6},{t:'🏠 Evacuate families',r:3,m:'Everyone gets out.'}]],
['village_ame','a_rice','Smuggling Fire Country rice',0,200,16,2,0.3,'Fire Country rice could feed the Rain for a year. The border guards are strict.',[{t:'🌾 Smuggle a shipment',f:['Fire border patrol','B','The rice reaches Rain. The village eats well.','You lose the shipment.'],y:3000,r:5},{t:'✋ Too risky',m:'You let the smugglers go without you.'}]],
/* Oto */
['village_oto','o_curse','The curse mark volunteers',66,200,12,2,0.4,'Orochimaru asks for volunteers for his curse mark.',[{t:'🐍 Volunteer',x:600,hp:-25,fl:'curseMark',m:'You survive the mark. Few do.'},{t:'✋ Step back',m:'You watch others scream.'}]],
['village_oto','o_kabuto','Kabuto’s lab',66,200,14,2,0.3,'Kabuto needs an assistant in his medical lab.',[{t:'🧪 Assist him',x:300,m:'You learn more about chakra and bodies than you wanted to.'},{t:'🗝️ Free the prisoners',f:['Lab guard','B','The prisoners escape into the night.','You are thrown into a cell yourself for a month.'],r:-4,h:6}]],
['village_oto','o_four','Sound Four tryout',66,200,14,2,0.3,'Orochimaru’s elite guard, the Sound Four, is looking for a replacement.',[{t:'⚔️ Fight for the place',f:['Sound Four member','B','You earn a place among the elite.','You are beaten bloody.'],r:6,x:250},{t:'✋ Not interested',m:'Fine by them.'}]],
['village_oto','o_riot','Hideout riot',66,200,16,3,0.25,'The prisoners in a hideout have broken out of their cells.',[{t:'⚔️ Put it down',f:['Rioting test subject','B','The riot is over.','The hideout burns.'],y:3000},{t:'🏃 Let them escape',r:-4,h:4,m:'Some of them make it out.'}]],
['village_oto','o_vessel','A new body',66,200,18,3,0.25,'Orochimaru is looking at you like a vessel for his next body.',[{t:'🏃 Flee Oto',r:-6,h:4,m:'You flee the village before he decides.'},{t:'⚔️ Make yourself too strong to take',lv:40,f:['Orochimaru','S','Orochimaru decides you are not worth the trouble.','Orochimaru laughs. You are lucky to keep your body.'],x:500}]],
/* Taki */
['village_taki','t_hero','The Hero Water',0,200,16,2,0.25,'The village keeps the Hero Water: drink it for power, at the cost of years of your life.',[{t:'💧 Drink',x:700,hp:-25,m:'Power floods your body. Something in you is spent.'},{t:'✋ Leave it',m:'You leave the water untouched.'}]],
['village_taki','t_fu','The Seven-Tails girl',60,200,10,1,0.3,'Fū, the Seven-Tails jinchūriki, is shunned by everyone.',[{t:'🤝 Be her friend',h:6,m:'Fū shows you her favourite place behind the falls.'},{t:'🚶 Avoid her',m:'Fū flies off alone.'}]],
['village_taki','t_gate','Guard the waterfall',0,200,12,2,0.3,'The only way into Takigakure is behind the great waterfall. Tonight it is your post.',[{t:'⚔️ Stop the intruder',f:['Intruder','C','You catch a spy at the falls.','The intruder slips past.'],r:5},{t:'🔔 Sound the alarm',r:2,m:'The guard turns out in force.'}]],
['village_taki','t_kakuzu','Kakuzu’s shadow',40,77,16,3,0.25,'The village traitor Kakuzu is back, collecting bounties on Taki’s own ninja.',[{t:'⚔️ Face him',lv:35,f:['Kakuzu','S','You drive Kakuzu off. Taki sings your name.','Kakuzu takes your purse and nearly your heart.'],r:15},{t:'🏃 Warn the village',r:4,m:'The village hides until he leaves.'}]],
['village_taki','t_ally','A small village’s friend',0,200,20,5,0.25,'Taki is small. Your elders want a great village as an ally.',[{t:'🍃 Court Konoha',r:6,m:'Konoha signs a trade pact for Fire Country grain.'},{t:'⛰️ Court Iwa',r:4,m:'Iwa sends stonemasons to strengthen the falls.'}]],
/* Kusa */
['village_kusa','g_prison','The Grass prison',0,200,16,3,0.3,'Kusa’s great prison holds dangerous shinobi. Tonight you are on the night watch.',[{t:'⚔️ Stop the break-out',f:['Escaping prisoner','B','The prisoner is back in their cell.','The prisoner escapes.'],r:5},{t:'🗝️ Take a bribe',y:5000,r:-6,m:'A prisoner walks free.'}]],
['village_kusa','g_uzu','Uzumaki refugees',40,70,12,1,0.4,'Red-haired refugees from fallen Uzushio beg for shelter.',[{t:'🏠 Take them in',h:4,r:3,m:'A small Uzumaki family settles near you.'},{t:'🚪 Turn them away',h:-6,m:'They walk on toward Konoha.'}]],
['village_kusa','g_war','Between Fire and Stone',52,60,14,2,0.4,'Konoha and Iwa fight over the Land of Grass.',[{t:'⚔️ Guard the village',f:['Iwa raider','B','The village stays out of the war.','The raiders burn a farm.'],r:6},{t:'🕊️ Ask Konoha for protection',r:3,m:'A Konoha squad camps nearby.'}]],
['village_kusa','g_herbs','Herb fields',0,200,8,0,0.35,'The healing herbs of the Grass need harvesting before the rains.',[{t:'🌿 Work the fields',y:1000,h:4,m:'You smell of mint for a month.'},{t:'📚 Study them',x:150,m:'You learn the herbs that close wounds.'}]],
['village_kusa','g_karin','The healer girl',65,74,14,2,0.35,'The village uses a red-haired girl as a healing battery, letting the wounded bite her.',[{t:'🛡️ Stop it',lv:20,r:-4,h:8,rel:['char_karin_uzumaki',25],m:'You protect Karin. She never forgets it.'},{t:'🤐 Look away',h:-8,m:'The bites never stop.'}]],
/* Yuki */
['village_yuki','y_armor','Chakra armour',0,200,16,2,0.3,'Snow’s engineers have a new chakra armour that needs a tester.',[{t:'🛡️ Test it',x:300,hp:-8,m:'The armour works, mostly.'},{t:'✋ Let someone else',m:'The tester comes back frozen.'}]],
['village_yuki','y_koyuki','The princess flees',60,74,14,2,0.35,'Dotō has seized the throne. Little Princess Koyuki escapes the palace.',[{t:'🛡️ Help her escape',f:['Dotō’s soldier','B','Koyuki gets away safely.','The soldiers chase you into the snow.'],r:6},{t:'🏰 Serve Dotō',y:5000,r:-4,m:'Dotō pays well.'}]],
['village_yuki','y_snow','Avalanche',0,200,12,2,0.3,'An avalanche buries a mountain road.',[{t:'⛏️ Dig out the travellers',r:5,hp:-6,m:'Everyone lives.'},{t:'🔥 Melt the snow',lv:20,r:6,x:150,m:'Steam rises over the valley.'}]],
['village_yuki','y_fest','The ice festival',0,200,6,0,0.35,'Ice statues line the streets for the winter festival.',[{t:'🧊 Carve a statue',h:8,m:'Yours is lopsided, but loved.'},{t:'⛸️ Skate all night',h:6,m:'You fall a lot.'}]],
['village_yuki','y_spring','The spring legend',0,200,14,1,0.3,'Legends say a machine under the mountain could bring spring to the Land of Snow.',[{t:'🔎 Search for it',lv:15,x:250,fl:'snowSpring',m:'You find old machinery deep under the ice.'},{t:'❄️ Just a story',m:'Snow stays snow.'}]],
/* Uzushio */
['village_uzushio','z_seal','The sealing exam',0,200,8,1,0.45,'Uzushio children must draw a perfect binding seal from memory.',[{t:'🖌️ Draw it',x:200,m:'Your seal glows on the first try.'},{t:'📖 Study another year',x:80,m:'Your teacher says patience is a sealing art.'}]],
['village_uzushio','z_sea','The whirlpool charts',0,200,14,2,0.3,'The whirlpools that guard the island shift each season. The charts must be redrawn.',[{t:'🌀 Chart the whirlpools',r:5,x:150,m:'Your charts keep the island safe another year.'},{t:'🚣 Row the survey boat',hp:-4,r:2,m:'You get very wet.'}]],
['village_uzushio','z_mito','The bond with the Senju',0,30,12,1,0.4,'Mito Uzumaki has married Hashirama Senju. Uzushio and Konoha are now family.',[{t:'🍃 Visit Konoha with the envoy',r:5,h:4,m:'Konoha treats you like a cousin.'},{t:'🌀 Stay home',m:'You hear stories of the great Senju village.'}]],
['village_uzushio','z_thief','Thief in the library',0,200,16,2,0.3,'A thief has broken into the sealing library.',[{t:'⚔️ Catch them',f:['Kiri infiltrator','B','You catch a Kiri spy with a stolen scroll.','The thief escapes with a scroll.'],r:8},{t:'📜 Seal the doors',r:3,m:'The thief is trapped inside.'}]],
['village_uzushio','z_long','The long life festival',0,200,6,0,0.35,'The Uzumaki celebrate their long lives with a festival of red lanterns.',[{t:'🏮 Light a lantern',h:8,m:'Your lantern drifts out over the whirlpools.'},{t:'🍡 Eat too much',h:6,hp:-2,m:'Worth it.'}]],
/* Wanderers */
['village_none','w_board','The bounty board',0,200,16,0,0.35,'A crumpled bounty sheet in a tavern offers good money for a bandit leader.',[{t:'⚔️ Take the job',f:['Bandit leader','B','You collect the bounty.','The bandits drive you out of the valley.'],y:5000},{t:'🍶 Have another drink',h:4,m:'Someone else will do it.'}]],
['village_none','w_offer','A village’s offer',0,200,18,0,0.3,'A small hidden village offers you a home if you stay and fight for them.',[{t:'🏠 Fight for them a while',r:6,y:3000,m:'They pay you and ask you to stay.'},{t:'🧭 Keep wandering',h:4,m:'The road calls you on.'}]],
['village_none','w_ruins','Ruins of a lost clan',0,200,14,0,0.3,'You find the ruins of a clan wiped out in an old war.',[{t:'🔎 Search the ruins',x:300,m:'You find a scroll of old techniques.'},{t:'🕯️ Pay your respects',h:4,m:'You leave a lantern burning.'}]],
['village_none','w_lord','The bandit lord',0,200,20,0,0.25,'A bandit lord is squeezing a valley of farmers dry.',[{t:'⚔️ Bring him down',f:['Bandit lord','A','The farmers are free. They will feed you whenever you pass.','The bandit lord laughs you out of the valley.'],r:8},{t:'🚶 Not your fight',m:'You move on.'}]],
['village_none','w_caravan','Merchant caravan',0,200,14,0,0.35,'A merchant caravan needs a guard to cross the Land of Wind.',[{t:'🐪 Guard them',f:['Desert bandits','C','The caravan arrives safely.','You lose half the goods.'],y:3000},{t:'🚶 Travel alone',m:'Quieter, at least.'}]]
];
function stVeApply(c,ok){if(c.r)S.rep+=c.r;if(c.x)gainXP(c.x,'story');if(c.y)S.ryo=Math.max(0,S.ryo+c.y);if(c.h)S.happiness=clamp(S.happiness+c.h,0,100);if(c.hp)S.health=clamp(S.health+c.hp,1,100);if(c.rel)stAddRel(c.rel[0],c.rel[1]);if(c.fl)S.arc.f[c.fl]=curYear();if(ok)stOk(ok,c.h<0||c.r<0?'info':'good');}
function stVeRun(v){var title=v[2],text=v[8],ch=v[9].filter(function(c){return !c.lv||S.level>=c.lv;}).map(function(c){return {text:c.t,fn:function(){
  if(c.f){var cid=null;D.chars.some(function(x){if(x.name===c.f[0]){cid=x.id;return true;}return false;});stFight('📜 '+title,stEnemy(c.f[0],cid,c.f[1]),c.f[1],function(){stVeApply(c,'📜 '+c.f[2]);},function(){S.health=clamp(S.health-10,1,100);stOk('📜 '+c.f[3],'bad');});}
  else stVeApply(c,'📜 '+(c.m||title));}};});
  stModal('📜 '+title,text,ch);}
ST_VE.forEach(function(v){ST_EV.push({id:v[1],t:v[2],y:[v[3],v[4]],p:v[7],village:v[0],pre:function(){return S.village===v[0]&&!stVilFresh()&&S.age>=v[5]&&stRk()>=v[6]&&!(/Academy class/.test(v[8])&&stRk()>1);},run:function(){stVeRun(v);}});});
