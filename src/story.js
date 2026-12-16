/* ---------- Story events (story.js, v0.4.0): canon story arcs with strict prerequisites ----------
   Inlined after clanhead.js (STORY placeholder). One-shot events (S.arc.done) fire on age-up when
   their year window, village, rank, team and relationship prerequisites are met.
   S.arc={done:{},prev:{},f:{}}  prev = canon events you prevented (CANON_EV years), f = flags.
   S.saved={charId:year}  canon characters you saved; canonAlive treats them as alive past their canon death. */
function stS(){if(!S)return null;if(!S.arc||typeof S.arc!=='object')S.arc={};var s=S.arc;['done','prev','f'].forEach(function(k){if(!s[k]||typeof s[k]!=='object')s[k]={};});if(!S.saved||typeof S.saved!=='object')S.saved={};return s;}
function stRk(){return RANK_IDX[S.rank]||0;}
function stHas(id){return !!(D.chars||[]).some(function(c){return c.id===id;});}
function stAlive(id){return !!(TL[id]&&canonAlive(id,curYear()));}
function stRel(id){return S.npc&&S.npc[id]&&typeof S.npc[id].rel==='number'?S.npc[id].rel:0;}
function stAddRel(id,d){if(!TL[id])return;var n=npc(id);n.rel=clamp((n.rel||0)+d,0,100);n.met=n.met||curYear();}
function stTeam(id){var t=S.team;if(!t)return false;if(t.sensei&&t.sensei.id===id)return true;return (t.mates||[]).some(function(m){return m.id===id;});}
function stSensei(id){return !!(S.team&&S.team.sensei&&S.team.sensei.id===id);}
function stKonoha(){return S.village==='village_konoha';}
function stHead(){return (S.posts||[]).indexOf('clan_head')>=0;}
function stSave(id){if(!TL[id])return;stS();S.saved[id]=curYear();if(S.killed)delete S.killed[id];var n=npc(id);delete n.dead;}
function stEnemy(name,cid,tier,lvAdj){tier=tier||'A';var c=cid&&CHAR[cid];
  var lv=Math.max(1,Math.round(TIER_LV[tier]*0.8+S.level*0.2)+(lvAdj||0));
  if(c)return {name:c.name,lv:lv,base:TIER_STAT[tier],techs:(c.techs||[]).filter(function(t){return D.techs[t];}),kg:c.kg||[],mku:MKU.canon(c.id),cid:c.id,canon:1,tier:tier};
  var e=genEnemy(tier);e.name=name;e.lv=lv;e.tier=e.tier||tier;return e;}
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
  var talk=(S.level>=40&&(itr>=55||shr>=55))||(S.rep>=70&&stRk()>=5);
  stModal('🌙 Whispers of a coup',(uch?'Your clan is planning a coup. ':'The Uchiha are planning a coup, and the elders are planning an answer. ')+'Itachi looks like a man carrying a terrible order.',[
   {text:'🗣️ Mediate between the clan and the Hokage'+(talk?'':' (needs Lv 40 + a close bond with Itachi or Shisui, or great renown as Jōnin)'),fn:function(){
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
  var nm=f?f.name:pickA(['Hanzō of the Salamander','Kimimaro Kaguya','Mangetsu Hōzuki','Sakumo Hatake']);
  stModal('⚰️ Edo Tensei',(f?'Through the dust of the battlefield walks your '+f.role.toLowerCase()+', '+nm+', reanimated, with cracked skin and black eyes.':nm+' rises from a coffin on the battlefield, reanimated by Kabuto.'),[
  {text:'⚔️ Fight and seal them',fn:function(){stFight('⚰️ '+nm+' (reanimated)',stEnemy(nm,null,'A',4),'A',function(){S.rep+=12;gainXP(700,'story');stOk('⚰️ You seal '+nm+'. '+(f?'You say goodbye a second time.':'One less nightmare on the field.'));});}},
  f?{text:'🗣️ Talk to them',fn:function(){S.trauma=Math.max(0,S.trauma-25);S.happiness=clamp(S.happiness+10,0,100);stOk('⚰️ '+nm+' tells you they are proud of you before the sealing team arrives.');}}:null]);}},
{id:'kiri_purge',t:'The Bloody Mist',y:[55,70],p:0.35,
 pre:function(){return S.village==='village_kiri'&&S.age>=8&&(Object.keys(S.kg||{}).length>0||(CLAN[S.clan]&&(CLAN[S.clan].kg||[]).length));},
 run:function(){stModal('🌫️ Bloodline purge','The Mizukage has ordered the hunt of bloodline users. Hunter-nin search house by house.',[
  {text:'🫥 Hide your bloodline',fn:function(){S.happiness=clamp(S.happiness-15,0,100);stOk('🌫️ You hide your bloodline and survive the purge years.','info');}},
  {text:'🗡️ Join the rebellion',fn:function(){stFight('🌫️ Kiri hunter-nin',stEnemy('Kiri hunter-nin',null,'B',2),'B',function(){S.arc.f.kiriRebel=1;S.rep+=10;stOk('🌫️ You join the rebels. When the Bloody Mist ends, they remember you.');},function(){S.health=clamp(S.health-30,1,100);stOk('🌫️ You escape the hunters, wounded.','bad');});}}]);}},
{id:'missing_nin',t:'Life on the run',y:[0,200],p:0.3,
 pre:function(){return S.village==='village_none'&&S.age>=16;},
 run:function(){stModal('🧭 Bounty hunters','Your face is in a bingo book. Two hunters wait at the inn.',[
  {text:'⚔️ Fight them',fn:function(){stFight('🧭 Bounty hunters',stEnemy('Bounty hunter',null,'B',2),'B',function(){S.ryo+=ri(3000,9000);stOk('🧭 You take their purse instead.');});}},
  {text:'💰 Pay them off',fn:function(){S.ryo=Math.max(0,S.ryo-5000);stOk('🧭 Money buys you another year.','info');}}]);}},
{id:'sensei',t:'Your own Genin team',y:[0,200],p:0.3,
 pre:function(){return S.village!=='village_none'&&stRk()>=5&&S.age>=22&&S.age<=55;},
 run:function(){var st=[nameFor('m'),nameFor('f'),nameFor(R()<0.5?'m':'f')];S.arc.f.students=st;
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
 pre:function(){return S.village!=='village_none'&&stRk()>=5&&S.age>=18;},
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
 run:function(){var sx=R()<0.5?'m':'f',n=nameFor(sx);S.arc.f.rival={n:n,w:0,l:0,y:S.age};
  stModal('🥊 A rival','At the Academy, '+n+' decides you are the one to beat.',[
  {text:'🥊 Accept the rivalry',fn:function(){stOk('🥊 '+n+' is your rival now.');}},
  {text:'🤝 Offer friendship',fn:function(){S.arc.f.rival.friend=1;stOk('🥊 '+n+' laughs, but shakes your hand.');}}]);}}
];
/* rival rematches every few years until one of you is clearly ahead */
function stRivalYear(){var r=S.arc.f.rival;if(!r||r.end||S.age<13||S.age-r.y<3||R()>0.4)return;r.y=S.age;
  var en=stEnemy(r.n+' (your rival)',null,S.level>=50?'A':S.level>=25?'B':'C',ri(0,4));
  stModal('🥊 '+r.n+' again',r.n+' blocks your road. “'+(r.friend?'Friendly spar?':'This time I win.')+'”',[
   {text:'⚔️ Fight',fn:function(){stFight('🥊 '+r.n,en,en.tier,function(){r.w++;S.rep+=3;if(r.w>=3&&!r.friend){r.end=1;stOk('🥊 After a third loss '+r.n+' becomes your sworn nemesis and leaves the village.','info');}else stOk('🥊 You beat '+r.n+' ('+r.w+'-'+r.l+').');},function(){r.l++;stOk('🥊 '+r.n+' wins this one ('+r.w+'-'+r.l+').','info');});}},
   {text:'🚶 Walk away',fn:function(){stOk('🥊 '+r.n+' calls you a coward.','info');}}]);}

function stYear(){if(!S||!S.alive)return;var s=stS(),y=curYear(),n=0;
  ST_EV.forEach(function(e){if(n>=2||s.done[e.id])return;if(y<e.y[0]||y>e.y[1])return;var ok=false;try{ok=e.pre();}catch(x){ok=false;}if(!ok||R()>=e.p)return;
    s.done[e.id]=y;n++;try{e.run();}catch(x){if(window.SL_DEBUG)throw x;}});
  if(!n){try{stRivalYear();}catch(x){if(window.SL_DEBUG)throw x;}}}
var _stAge=ageUp;ageUp=function(){var a=S&&S.age;var r=_stAge.apply(this,arguments);if(S&&S.alive&&S.age!==a){try{stYear();}catch(e){if(window.SL_DEBUG)throw e;}}return r;};
