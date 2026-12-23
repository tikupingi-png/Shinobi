/* ---------- Era stories (eras.js, v0.5.3): every start era has its own story and current events ----------
   Inlined after swords.js (ERAS placeholder).
   - At birth: an intro line in your life log for the era you start in ("the world you are born into").
   - Every year: a 📰 world-news line with what is happening in the world that year (peace text if you prevented a war).
   - Era chapters: 29 playable events tied to the events of each era (founding, First War, Second War, Third War,
     post-war, Naruto era), with prerequisites (year, age, village, rank, war not prevented). At most one a year.
   State: S.era={intro,done:{id:year},news:{}}. Prefix er*. */
function erS(){if(!S)return null;if(!S.era||typeof S.era!=='object')S.era={};var e=S.era;e.done=e.done||{};return e;}
function erWar(id){try{return !wpPrevented(id);}catch(e){return true;}}
function erV(){return S.village;}
function erRank(){return RANK_IDX[S.rank]||0;}
function erGood(t,rep,xp){if(rep)S.rep=Math.max(0,(S.rep||0)+rep);if(xp)gainXP(xp,'era story');stOk(t);}
function erBad(t,hp,rep){if(hp)S.health=clamp(S.health-hp,1,100);if(rep)S.rep=Math.max(0,(S.rep||0)-rep);stOk(t,'bad');}
function erInfo(t){stOk(t,'info');}
function erFightC(label,name,tier,win,lose){return {text:label,fn:function(){stFight(label.replace(/^\S+\s/,'')+'',stEnemy(name,null,tier),tier,win,lose||function(){erBad('You are beaten and carried home.',20);});}};}

/* intro card per start era */
var ER_INTRO={
 found:['🌳 The Founding era','The age of endless clan wars has just ended. Hashirama Senju and Madara Uchiha shook hands, and clans that killed each other for generations now live behind one wall. Other lands copy the idea: villages are rising everywhere, and nobody yet knows if peace between clans can last.'],
 ww1:['⚔️ The First Shinobi World War','The new villages are young and hungry. Borders are unclear, the tailed beasts were handed out to keep the balance, and now the balance has broken. The First Shinobi World War has begun: the village needs every child it can train.'],
 ww2:['🔥 The Second Shinobi World War','The First War is over, but nobody has forgotten it. The great villages want land, and the Land of Fire has the best of it. You will be grown up when the Second War comes. So will three children born this year: Jiraiya, Tsunade and Orochimaru.'],
 war3:['🩸 The Third Shinobi World War','The great nations are worn out, and the smaller countries pay for it. Children graduate early and die young. Konoha’s White Fang and Yellow Flash are names that make enemies run.'],
 mass:['👁️ The years before the Massacre','The Third War is ending. Konoha has a new hero, Minato Namikaze, and an old fear: the Uchiha. In Kirigakure the Bloody Mist kills its own graduates, and in Amegakure Hanzō rules through rain.'],
 naruto:['🍥 The Naruto era','The Nine-Tails has just attacked Konoha and the Fourth Hokage is dead. The Third Hokage takes the hat again. A boy with whiskers is born in the same year as you. Somewhere in the dark, a masked man is already planning the end of the world.']};
function erEraId(by){var id='found';ERA_PICK.forEach(function(e){if(by>=e.by)id=e.id;});return id;}

/* 📰 world news by year (village-specific lines first) */
var ER_NEWS={
 1:'Madara Uchiha leaves the village. People say he fought Hashirama at a valley and did not come back. Mito Uzumaki seals the Nine-Tails inside herself.',
 2:'Clans from all over the Land of Fire ask to join the new village.',4:'The Land of Wind founds Sunagakure. The Land of Water founds Kirigakure.',
 5:'The Land of Lightning founds Kumogakure; Iwagakure rises in the Land of Earth.',7:'The first Five Kage Summit meets. Hashirama offers the tailed beasts to the other villages.',
 9:'Konoha and Uzushio call themselves brothers. The spiral of the Uzumaki is sewn onto every Konoha vest.',11:'Tobirama Senju opens the Academy and writes the village’s first laws.',
 13:'Smaller villages appear: Takigakure, Kusagakure and Amegakure guard the roads between the great nations.',15:'Border clashes grow. Kumo and Iwa test each other’s patience.',
 16:['The First Shinobi World War begins. Too few villages, too much land.','Talks between the villages hold. The First War never comes.','ww1'],
 18:['Hashirama Senju fights on three fronts at once. Every village fears his Wood Release.','The villages trade more than they fight.','ww1'],
 20:['The war wears on. Whole clans are wiped out on the borders.','Villages swap students and scrolls.','ww1'],
 22:'A peace treaty ends the war. Hashirama’s dream of peace is badly scarred.',24:'The Uzumaki seal masters strengthen Konoha’s barriers.',
 26:'The First Hokage, Hashirama Senju, dies. Tobirama Senju becomes the Second Hokage.',28:'Tobirama founds the Konoha Military Police and gives it to the Uchiha.',
 30:'Kumogakure offers peace talks to Konoha. The Kinkaku Force does not like it.',32:'The Second Hokage dies covering his students’ escape from the Kinkaku Force. Hiruzen Sarutobi becomes the Third Hokage.',
 34:'The Fire daimyō grows rich, and the other nations look at the Land of Fire’s fields with envy.',
 38:'Kumo and Iwa build new armies. The peace is thin.',
 45:['The Second War spreads to the small countries. Ame is a battlefield for everyone.','Uneasy peace: armies march to the borders and back.','ww2'],
 46:['Konoha’s three students become famous: Jiraiya, Tsunade and Orochimaru.','The three students of the Third Hokage make their names on missions, not battlefields.','ww2'],
 47:['Suna’s puppet master Chiyo holds the Konoha front with her puppet brigade.','Chiyo of Suna perfects her puppets in peace.','ww2'],
 50:['At Amegakure, Hanzō of the Salamander faces three Konoha shinobi and lets them live. After that day they are called the Sannin.','Hanzō closes the borders of Amegakure. Nobody has asked him to open them.','ww2'],
 51:['The Second War ends. Konoha has come out ahead, which means that it buried fewer people than the others.','The treaties are signed again. Nobody has read them, but they hold.','ww2'],
 49:'Danzō Shimura builds Root, a hidden branch of ANBU that answers only to him.',
 52:'Orochimaru is rumoured to be running experiments under the village.',
 55:['Sakumo Hatake, Konoha’s White Fang, abandons a mission to save his team. The village turns on him.','Without a war, Sakumo Hatake trains Konoha’s next generation.','ww3'],
 56:['Kiri’s Bloody Mist graduation makes students kill each other to graduate.','In Kirigakure, the graduation exam is still a fight to the death.','ww3'],
 58:['Suna’s Sasori vanishes. Some say he killed the Third Kazekage.','Rumours say a Suna puppeteer is collecting human puppets.','ww3'],
 59:['Iwa posters in every border inn: a yellow-haired man, a very large number, and the advice not to try.','Konoha’s Minato Namikaze becomes famous for a technique no one can follow.','ww3'],
 60:['The Third War enters its ninth year. Academies on every side graduate children who still need help with the headband.','Traders say the roads through the Land of Grass have never been so quiet.','ww3'],
 61:['Kannabi Bridge falls and Iwa’s supply line falls with it. Obito Uchiha of Konoha does not come home. By winter the Third War is over.','No army ever crosses Kannabi Bridge. Farmers use it, mostly on market days.','ww3'],
 63:'The Uchiha are moved to the edge of Konoha. Many blame them for the Nine-Tails.',64:'In Kiri, Yagura’s rule turns bloody. Kekkei genkai users are hunted.',
 65:'A Kumo envoy tries to kidnap a Hyūga heiress. Hizashi Hyūga gives his life to stop a war.',66:'Itachi Uchiha is nine and takes missions that older Genin turn down. The ANBU have begun to watch him.',
 68:'The Wind daimyō cuts Suna’s budget. The Fourth Kazekage grows desperate.',
 69:'Shisui Uchiha dies at the Naka River. The Uchiha say the village did it.',71:'Zabuza Momochi fails to kill the Mizukage and flees Kiri.',
 72:'Akatsuki starts taking contracts as mercenaries. Iwa hires them. In the Land of Rice Fields, Orochimaru founds Otogakure.',
 75:'In the Land of Waves, a bridge builder hires Konoha shinobi.',
 76:'Tsunade becomes the Fifth Hokage. Sasuke Uchiha leaves the village. In Suna, Gaara becomes the Fifth Kazekage.',
 78:'Akatsuki comes out of the dark and begins hunting the tailed beasts, one village after another.',
 79:'The Fourth Great Ninja War ends. Madara and Kaguya are sealed away, and the villages become allies at last.',
 80:'The five villages sign a lasting alliance. A new peace begins.'};
function erNewsYear(y){var n=ER_NEWS[y];if(y===32&&S.saved&&S.saved.char_tobirama_senju!=null)return 'The Second Hokage survives the Kinkaku Force ambush and names Hiruzen Sarutobi his heir.';if(!n)return null;if(typeof n==='string')return n;return erWar(n[2])?n[0]:n[1];}

/* era chapters: [id, yFrom, yTo, minAge, maxAge, villages|null, minRank, chance, title, text, choices(fn), pre(fn)|null] */
function erCh(a){return {id:a[0],y:[a[1],a[2]],age:[a[3],a[4]],v:a[5],rk:a[6],p:a[7],t:a[8],x:a[9],c:a[10],pre:a[11]||null};}
var KON=['village_konoha'],FIVE=['village_konoha','village_suna','village_kiri','village_kumo','village_iwa'];
var ER_CH=[
 // ---- Founding era ----
 erCh(['f_join',1,6,8,80,null,0,0.5,'🌳 Clans join the villages','Your clan elders argue all night: should the clan give up its land and join the new village, or stay free like the old days?',function(){return [
  {text:'🤝 Speak for joining',fn:function(){erGood('The elders listen to you. Your clan moves inside the walls.',8,60);}},
  {text:'⛰️ Speak for the old ways',fn:function(){erInfo('The elders call you brave and foolish. The clan joins anyway, but people remember what you said.');}}];}]),
 erCh(['f_beasts',7,9,10,80,FIVE,0,0.6,'🦊 The tailed beasts are shared','The First Hokage offers tailed beasts to the other villages to keep the balance. Your village’s envoys ask young shinobi to guard the transfer.',function(){return [
  erFightC('⚔️ Guard the caravan','Beast-thief rogue','C',function(){erGood('The beast reaches the village safely. The Kage learns your name.',10,120);}),
  {text:'👀 Watch from the walls',fn:function(){erInfo('You watch a giant sealed jar pass through the gate. The world just changed.');}}];}]),
 erCh(['f_academy',11,15,6,12,null,0,0.7,'🏫 The first Academy','The village opens its first Academy. Children of rival clans share the same benches for the first time.',function(){return [
  {text:'🤝 Sit next to a rival clan’s child',fn:function(){erGood('You end up best friends with a child your parents were taught to hate.',4,80);}},
  {text:'📚 Study hard and alone',fn:function(){erGood('You finish first in your year.',2,120);}}];}]),
 erCh(['f_ww1',16,21,14,60,null,2,0.6,'⚔️ Called to the First War','The First Shinobi World War reaches your border. Genin and Chūnin are sent to the front.',function(){return [
  erFightC('⚔️ Hold the border','Enemy war party','B',function(){erGood('Your squad holds the border for three days. The war goes on, but your village is safe.',10,200);S.warMerit=(S.warMerit||0)+1;}),
  {text:'🩹 Work in the field hospital',fn:function(){erGood('You save more lives than you take. The medics want to keep you.',5,120);}}];},function(){return erWar('ww1');}]),
 erCh(['f_peace',22,24,14,80,null,0,0.6,'🕊️ The first armistice','The war ends with a treaty. Your village honours its dead and its heroes.',function(){return [
  {text:'🕯️ Visit the memorial stone',fn:function(){erInfo('You read the names. Some of them were your friends.');S.trauma=Math.max(0,(S.trauma||0)-5);}},
  {text:'🍶 Celebrate with your squad',fn:function(){erGood('The whole village parties for three nights.',3,40);}}];}]),
 erCh(['f_hashirama',26,26,6,80,KON,0,1,'🌳 The First Hokage is dead','Hashirama Senju, the God of Shinobi, has died. The whole village stands in the rain at his funeral. Tobirama Senju is named the Second Hokage.',function(){return [
  {text:'🌳 Lay a leaf on his grave',fn:function(){erInfo('Tobirama notices you and nods. "My brother believed in children like you."');}},
  {text:'💪 Swear to protect his village',fn:function(){erGood('You swear on the Will of Fire.',5,60);}}];}]),
 erCh(['f_kinkaku',30,32,12,80,['village_konoha','village_kumo'],2,1,'⚡ The Kumo peace talks','Konoha and Kumogakure meet for peace talks. But the Kinkaku Force, Kumo soldiers who want war, are hiding in the hills.',function(){return erV()==='village_konoha'?[
  erFightC('⚔️ Stay as Tobirama’s decoy','Kinkaku Force','S',function(){stSave('char_tobirama_senju');erGood('You hold off the Kinkaku Force long enough for the Second Hokage to escape alive. History has changed.',25,600);},function(){erBad('The Kinkaku Force is too strong. Tobirama sends you away and stays behind himself.',25);}),
  {text:'🏃 Escape with Hiruzen',fn:function(){erInfo('You run. Behind you, the Second Hokage stays to fight alone.');}}]:[
  {text:'🛑 Report the Kinkaku Force to the Raikage',fn:function(){stSave('char_tobirama_senju');erGood('The Kinkaku brothers are arrested before the ambush. The peace talks go on, and the Second Hokage survives.',12,300);}},
  {text:'⚡ Join the coup',fn:function(){erBad('The coup fails. Kinkaku and Ginkaku are imprisoned, and you with them for a year.',0,15);}}];}]),
 // ---- Second War ----
 erCh(['w2_front',44,50,14,60,FIVE,2,0.5,'🔥 The Second War front','The Second Shinobi World War has reached the small countries. Your village needs a squad to hold the line in the Land of Rain.',function(){return [
  erFightC('⚔️ Fight in the rain','Enemy jōnin squad','A',function(){erGood('Your squad breaks the enemy line. Your Kage hears about it.',12,300);S.warMerit=(S.warMerit||0)+1;}),
  {text:'🛡️ Guard the refugees',fn:function(){erGood('You lead a column of orphans out of the war zone. One of them never forgets your face.',6,150);}}];},function(){return erWar('ww2');}]),
 erCh(['w2_sannin',36,43,10,30,KON,1,0.4,'🐸 The Third’s three students','Jiraiya, Tsunade and Orochimaru train at the same grounds as you. One of them notices your work.',function(){return [
  {text:'🐸 Ask Jiraiya for tips',fn:function(){stAddRel('char_jiraiya',15);erGood('Jiraiya laughs and shows you how to make your chakra flow faster.',0,150);}},
  {text:'💪 Ask Tsunade to spar',fn:function(){stAddRel('char_tsunade_senju',15);erGood('Tsunade sends you flying with one finger. You learn a lot about taking a hit.',0,150);}},
  {text:'🐍 Ask Orochimaru what he is reading',fn:function(){stAddRel('char_orochimaru',15);erInfo('Orochimaru smiles. "Come back when you are not afraid of the answer."');}}];}]),
 erCh(['w2_chiyo',45,50,14,70,['village_suna'],2,0.6,'🎎 Chiyo’s puppet brigade','Lady Chiyo is looking for new puppeteers for the Konoha front.',function(){return [
  {text:'🎎 Join the puppet brigade',fn:function(){erGood('Chiyo teaches you to fight with chakra threads.',8,250);try{addMastery('taijutsu',15);}catch(e){}}},
  {text:'💊 Learn her poisons instead',fn:function(){erGood('Chiyo shows you poisons that even Konoha’s medics cannot cure.',5,200);}}];},function(){return erWar('ww2');}]),
 erCh(['w2_uzu_ref',47,50,12,80,['village_konoha','village_kiri','village_kumo','village_iwa','village_suna'],0,0.5,'🌀 Uzumaki refugees','Survivors of Uzushiogakure’s fall arrive at your gates, carrying sealing scrolls and nothing else.',function(){return [
  {text:'🏠 Help them settle',fn:function(){erGood('An old Uzumaki seal master thanks you with a sealing lesson.',8,180);}},
  {text:'🚪 Leave it to the Kage',fn:function(){erInfo('You walk past. Some of the children stare after you.');}}];},function(){return !(S.uz&&S.uz.saved);}]),
 // ---- between the wars ----
 erCh(['p_root',49,54,16,80,KON,3,0.5,'🕶️ Danzō’s offer','Danzō Shimura invites you to a quiet room. "The village needs people who work in the dark. Root has a place for you."',function(){return [
  {text:'🕶️ Accept, secretly',fn:function(){erGood('You serve two masters now. Root gives you missions no one will ever know about.',0,300);}},
  {text:'🔥 Tell the Third Hokage',fn:function(){erGood('Hiruzen thanks you and has a long talk with Danzō.',10,100);}}];}]),
 erCh(['p_oro_lab',50,55,16,80,KON,3,0.4,'🐍 The lab under the village','You find a hidden lab under the village. Glass tanks hold children who should not be there.',function(){return [
  {text:'📢 Report it to the Hokage',fn:function(){erGood('The lab is shut down. Orochimaru disappears before ANBU arrive.',15,250);}},
  erFightC('⚔️ Free the children yourself','Orochimaru’s lab guard','A',function(){erGood('You carry three children out of the lab. One of them will be a famous ninja one day.',18,350);})];}]),
 // ---- Third War ----
 erCh(['w3_front',52,61,13,60,FIVE,2,0.5,'🩸 The Third War','The Third Shinobi World War needs everyone. Your squad is sent to the front, and half of you are under fifteen.',function(){return [
  erFightC('⚔️ Take the front line','Enemy war squad','A',function(){erGood('You survive your first real battle, and so does most of your squad.',12,350);S.warMerit=(S.warMerit||0)+1;}),
  {text:'🛰️ Scout behind enemy lines',fn:function(){if(R()<0.6)erGood('You map the enemy camps. The attack the next morning is a success.',10,300);else erBad('You are spotted and barely escape.',20);}}];},function(){return erWar('ww3');}]),
 erCh(['w3_sakumo',55,55,14,60,KON,2,1,'🐺 The White Fang’s choice','You are on Sakumo Hatake’s team. A teammate is captured, and the mission will fail if you go back for them.',function(){return [
  {text:'🤝 Save your comrade with Sakumo',fn:function(){stSave('char_sakumo_hatake');erGood('You stand by Sakumo when the village blames him, and he does not stand alone. The White Fang lives.',10,300);}},
  {text:'📜 Finish the mission',fn:function(){erInfo('The mission succeeds. Your comrade does not come home.');}}];},function(){return erWar('ww3');}]),
 erCh(['w3_flash',58,59,14,60,['village_iwa'],2,0.8,'⚡ The Yellow Flash','A Konoha shinobi appears in a flash of yellow. In seconds your whole company is on the ground.',function(){return [
  {text:'🏃 Run and warn the others',fn:function(){erGood('You live to report it. Iwa’s order spreads: if you see the Yellow Flash, run.',5,200);}},
  erFightC('⚔️ Fight the Yellow Flash','Minato Namikaze','S',function(){erGood('You land one hit on the Yellow Flash and live. No one in Iwa believes you.',20,600);},function(){erBad('A kunai with a seal lands beside you. Then nothing. You wake up three days later.',40);})];},function(){return erWar('ww3');}]),
 erCh(['w3_sasori',58,59,14,70,['village_suna'],2,0.5,'🦂 Sasori of the Red Sand','Sasori, Suna’s best puppeteer, has been missing for days. You are sent to find him.',function(){return [
  erFightC('⚔️ Follow his trail','Sasori’s puppet','A',function(){erGood('You destroy one of his puppets. Sasori is gone, but you bring back his notes.',10,300);}),
  {text:'🛑 Report that he defected',fn:function(){erInfo('Chiyo listens in silence. Her grandson is gone.');}}];}]),
 erCh(['w3_mist',55,60,12,20,['village_kiri'],1,0.3,'🌫️ The Bloody Mist','The Academy is about to hold its graduation. Students must fight each other to the death.',function(){return [
  {text:'🗡️ Fight to graduate',fn:function(){erGood('You graduate. You do not sleep for a week.',0,250);S.trauma=Math.min(100,(S.trauma||0)+20);}},
  {text:'🤝 Refuse to kill your friend',fn:function(){if(R()<0.5)erGood('Your friend refuses too. The instructors let you both pass, to save face.',5,150);else erBad('The instructors punish you both.',25);}}];}]),
 // ---- post-war and the years before the Massacre ----
 erCh(['m_fourth',61,61,8,80,KON,0,1,'⚡ The Fourth Hokage','Minato Namikaze is named the Fourth Hokage. The whole village cheers, and so do you.',function(){return [
  {text:'🎉 Join the celebration',fn:function(){stAddRel('char_minato_namikaze',10);erGood('Minato shakes your hand in the crowd and remembers your name.',3,60);}},
  {text:'📜 Ask to serve on his guard',fn:function(){if(erRank()>=3){stAddRel('char_minato_namikaze',15);erGood('Minato accepts you into his guard.',8,200);}else erInfo('"Come back when you are a Chūnin," says the guard captain.');}}];}]),
 erCh(['m_uchiha',63,69,14,80,KON,2,0.3,'👁️ The Uchiha district','Since the Nine-Tails, the Uchiha live at the edge of the village. People whisper about them.',function(){return S.clan==='clan_uchiha'?[
  {text:'🔥 Defend your clan’s honour in the council',fn:function(){erGood('The council listens. Some of the elders feel ashamed.',8,150);}},
  {text:'😠 Join the angry young Uchiha',fn:function(){erBad('Your name ends up on a list in Danzō’s office.',0,10);}}]:[
  {text:'🤝 Make friends in the Uchiha district',fn:function(){erGood('The Uchiha treat you as a friend. That will matter one day.',5,100);}},
  {text:'👀 Keep your distance',fn:function(){erInfo('You do what everyone else does: you look away.');}}];}]),
 erCh(['m_yagura',64,71,14,80,['village_kiri'],2,0.5,'🌊 Yagura’s purge','The Mizukage orders all kekkei genkai users hunted. Your neighbours, a Yuki family, are next on the list.',function(){return [
  {text:'🏠 Hide them',fn:function(){if(R()<0.7)erGood('The family escapes by boat at night. They never forget you.',5,250);else erBad('Hunter-nin find them, and you.',30,10);}},
  {text:'📜 Follow orders',fn:function(){erInfo('You follow orders. You do not look at their windows again.');S.trauma=Math.min(100,(S.trauma||0)+15);}}];}]),
 erCh(['m_rasa',66,72,14,80,['village_suna'],2,0.5,'💰 The Fourth Kazekage’s gold','The Wind daimyō cuts Suna’s budget. The Kazekage uses his Gold Dust to keep the village fed, but it will not be enough.',function(){return [
  {text:'⛏️ Help mine the gold',fn:function(){erGood('You spend a year mining gold dust. The village eats.',8,200);}},
  {text:'⚔️ Take more missions abroad',fn:function(){erGood('You take every paid mission you can find.',5,250);}}];}]),
 erCh(['m_raikage',66,72,14,80,['village_kumo'],2,0.5,'⚡ The Raikage’s brothers','A, the Fourth Raikage, is looking for a training partner for his brother, Killer B.',function(){return [
  erFightC('⚔️ Spar with Killer B','Killer B','S',function(){erGood('You hold your own against the jinchūriki. B makes up a rap about you.',12,400);},function(){erInfo('B beats you, laughs, and buys you lunch.');}),
  {text:'💪 Train with the Raikage instead',fn:function(){erGood('The Raikage pushes you through a wall. Twice. You are faster now.',5,300);}}];}]),
 erCh(['m_akatsuki_iwa',72,76,16,80,['village_iwa'],3,0.5,'☁️ Akatsuki for hire','Iwa’s council hires Akatsuki mercenaries to fight Iwa’s wars cheaply. You are told to work with them.',function(){return [
  {text:'🤝 Work with Akatsuki',fn:function(){erGood('The mission goes well, but the man in the orange mask watches you too closely.',5,300);}},
  {text:'🛑 Warn the Tsuchikage',fn:function(){erGood('Ōnoki grumbles but listens. Iwa ends the contract early.',10,150);}}];}]),
 // ---- Naruto era ----
 erCh(['n_exam',75,75,12,18,['village_kiri','village_kumo','village_iwa','village_ame','village_taki','village_kusa'],2,0.6,'📜 The Chūnin Exams in Konoha','Your village sends a team to the Chūnin Exams in Konoha. Rumours say something big is planned for the finals.',function(){var calm=!CRISIS.crushComes();return [
  erFightC('⚔️ Enter the exams','Exam rival','C',function(){erGood(calm?'You make it to the finals and lose to a boy who talks to shadows. The whole stadium cheers anyway.':'You make it to the finals. Then white feathers begin to fall, and nobody asks for the score any more.',10,350);}),
  {text:'🚪 Stay home this time',fn:function(){erInfo(calm?'You hear later that it was a good year for the finals.':'You hear later that the exams ended in an invasion.');}}];}]),
 erCh(['n_tsunade',76,76,10,80,KON,0,1,'💊 The Fifth Hokage','Jiraiya and a loud blond boy have brought Tsunade back. She is the new Hokage.',function(){return [
  {text:'💊 Ask Tsunade to teach medical ninjutsu',fn:function(){stAddRel('char_tsunade_senju',12);erGood('Tsunade says yes, if you can survive her training.',5,250);}},
  {text:'🎉 Cheer with the crowd',fn:function(){erGood('The village feels alive again.',2,50);}}];}]),
 erCh(['n_gaara',76,76,10,80,['village_suna'],0,1,'🏜️ The Fifth Kazekage','Gaara, the boy everyone feared, is named Kazekage. Many in Suna still do not trust him.',function(){return [
  {text:'🤝 Stand by Gaara',fn:function(){erGood('Gaara remembers who stood by him first.',8,200);}},
  {text:'🤔 Wait and see',fn:function(){erInfo('You wait. He proves himself anyway.');}}];}]),
 erCh(['n_alliance',79,79,14,80,null,2,1,'🌍 The Allied Shinobi Forces','For the Fourth Great Ninja War, all five great villages fight as one army. You must choose a division.',function(){return [
  erFightC('⚔️ First Division: the front line','White Zetsu army','A',function(){erGood('Your division holds against thousands of Zetsu clones.',15,500);S.warMerit=(S.warMerit||0)+1;}),
  {text:'🩹 Medical division',fn:function(){erGood('You save hundreds of lives in the field hospital.',12,400);}},
  {text:'🛰️ Sensor division',fn:function(){erGood('Your reports keep the army one step ahead of the enemy.',10,400);}}];}]),
 erCh(['n_peace',80,85,16,80,null,0,0.5,'🕊️ A new peace','For the first time in history, the five villages are true allies. Shinobi from every village train together.',function(){return [
  {text:'🤝 Join a joint mission',fn:function(){erGood('You make friends from four other villages.',8,250);}},
  {text:'🏡 Rest at home',fn:function(){erInfo('You finally have time to rest.');S.health=clamp(S.health+10,1,100);}}];}])];
var ER_BY={};ER_CH.forEach(function(c){ER_BY[c.id]=c;});
function erOK(c,y){if(y<c.y[0]||y>c.y[1])return false;if(S.age<c.age[0]||S.age>c.age[1])return false;if(c.v&&(c.v.indexOf(S.village)<0||(typeof stVilFresh==='function'&&stVilFresh())))return false;if(erRank()<c.rk)return false;if(c.pre&&!c.pre())return false;return true;}
function erPlay(c){var e=erS();e.done[c.id]=curYear();var ch=c.c();stModal(c.t,c.x,ch);}
function erYear(){if(wsDiverged()&&curYear()>=0)return;if(!S||!S.alive)return;if(window.CRISIS&&CRISIS.active()&&/^kannabi/.test(CRISIS.active().id))return; /* this year's news waits for the outcome; the crisis calls back */
  var e=erS(),y=curYear();
  e.news=e.news||{};var n=erNewsYear(y);if(n&&!e.news[y]){e.news[y]=1;log('📰 Year '+y+': '+n,'info');}
  var list=ER_CH.filter(function(c){return !e.done[c.id]&&erOK(c,y);});if(!list.length)return;
  for(var i=0;i<list.length;i++){var c=list[i];if(c.p>=1||R()<c.p*(typeof wyBoost==='function'?wyBoost():1)){erPlay(c);return;}}}
var _erAge=ageUp;ageUp=function(){var a=S&&S.age;var r=_erAge.apply(this,arguments);if(S&&S.alive&&S.age!==a){try{erYear();}catch(err){if(window.SL_DEBUG)throw err;}}return r;};
var _erNew=newLife;newLife=function(o){var r=_erNew.apply(this,arguments);try{var e=erS();e.news={};var id=erEraId(S.by),I=ER_INTRO[id];if(I&&!e.intro){e.intro=id;log(I[0]+' (year '+curYear()+'): '+I[1],'good');}}catch(err){if(window.SL_DEBUG)throw err;}return r;};
