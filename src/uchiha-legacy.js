// Family identity belongs to this life. World outcomes follow the heir.
function uchihaKin(s=S){
 if(s?.cc?.pair!=='fugaku_mikoto')return '';
 return s.by<57?'oldest':s.by===57?'itachiTwin':s.by<62?'older':s.by===62?'sasukeTwin':'younger';
}
function uchihaLine(lines,s=S){return lines[uchihaKin(s)]||'';}
function uchihaHome(id,y,s=S){
 const f=s?.ledger?.flags||{},peace=f['massacre.occurred']===false||s?.arc?.prev?.[70]||s?.arc?.f?.uchihaSafe||f['world.uchiha_accord'];
 if(id==='char_itachi_uchiha'&&y>=70){
   const state=f['uchiha.itachi'];
   if(state)return state==='loyal'||(state==='cleared'&&y>=71)||(state==='held'&&y>=74); // held: three years in somebody else’s service
   if(peace)return true;
 }
 if(id==='char_sasuke_uchiha'&&y>=76){
   const state=f['uchiha.sasuke'];
   if(state)return state==='stay'||(state==='return'&&y>=(f['uchiha.returnYear']||76));
   if(peace||f['massacre.refuge']&&f['massacre.verdict']!=='blame')return true; // his people are alive, and so is his brother’s good name
 }
 return null;
}
function uchihaBookLine(d,a,s,scene){
 if(!scene||scene.reason||a.branchLog?.length||!uchihaKin(s)||d.scenes[0].id!==scene.id)return scene;
 const kin=uchihaKin(s),bro=s.sex==='f'?'sister':'brother';
 const lines={
  'canon-itachi_uchiha':{
   oldest:['“You’re the eldest. Tell me the truth. Did you ever pretend to be asleep so Dad would carry you in?”','“He still asks you first. Tonight I need you to answer before he asks.”'],
   itachiTwin:['“Mum says you kicked me first. I’ve had seven years to get even.” Itachi nudges your ankle with his.','Itachi taps twice against your wrist. Your old signal for a lie. “I’m all right,” he says.'],
   older:['“How does it feel being someone’s big '+bro+' now?” Itachi waits for a real answer.','“When you stand between us I can never tell which of us you’re protecting.”'],
   sasukeTwin:['“You used to wake up at exactly the same minute. Now you take turns. Is that on purpose?”','“You and Sasuke asked me the same question this morning. I owe both of you an answer.”'],
   younger:['“You’ve grown into my sandals. Don’t tell Mum I let you wear them.”','“You’re the youngest. Everyone thinks that means you hear the least.”']},
  'canon-shisui_uchiha':{
   oldest:['“Your little brother says you’re impossible to fool. Close your eyes.”','“If I send him home, can you keep him there for an hour?”'],
   itachiTwin:['“I know which twin you are. You’re the one who checks my pockets.”','“He can fool a whole squad. How long has he been fooling you?”'],
   older:['“You’re the one in the middle. Do you ever get a whole dumpling?”','“Your brothers keep sending messages through you. What do YOU want me to do?”'],
   sasukeTwin:['“Which of you two stole my lid?” He opens his fist. It’s been there all along.','“You and Sasuke have a hiding place, right? Don’t tell me where.”'],
   younger:['“Smallest in the house gets first refusal. That’s a rule I just made up.”','“If a mask asks where your brothers went, you can say no. Even to mine.”']},
  'canon-fugaku_uchiha':{
   oldest:['“My first patrol was the night you were born. I walked past our window eleven times.”','“I keep asking you to look after the others. I forgot to ask who looks after you.”'],
   itachiTwin:['“You took your first steps holding each other up.”','“I gave your twin an order. I am asking you a question. There is a difference.”'],
   older:['“Between those two I sometimes lose sight of you. Walk beside me today.”','“You hear both sides at supper. Which one have I stopped listening to?”'],
   sasukeTwin:['“Two names on the same line. Your mother made me write yours separately.”','“If I send you home together, will you and Sasuke actually go?”'],
   younger:['“Last one out of the house locks up. Today that means you.”','“You’re my youngest. I should have let you ask first.”']}
 };
 const pair=lines[d.arcId]?.[kin];if(!pair)return scene;
 // One intimate exchange early and one before the shared crisis.
 const first=d.arcId==='canon-fugaku_uchiha'?7:(s.by>=62?6:1);
 if(d.step!==first&&d.step!==9)return scene;
 return {...scene,prompt:pair[d.step===9?1:0]+'\n\n'+scene.prompt};
}
function uchihaDoor(event){
 if(event==='cliff')return uchihaLine({
  oldest:'“You’re the eldest. You can order him back.” The mask has no idea how little that means to Itachi.',
  itachiTwin:'“You were seen on the river.” He has mistaken you for your twin. You have a moment before he notices.',
  older:'“Which brother?” you ask. His hesitation tells you he has never been inside your house.',
  sasukeTwin:'“Sasuke?” You shake your head. The mask checks his description again.',
  younger:'“Go find an adult.” He turns his back on you. A mistake.'});
 if(event==='massacre')return uchihaLine({
  oldest:'You hear a child whisper the words you taught your brothers during storms. “Shoes first. Then the back window.”',
  itachiTwin:'A neighbour grabs your sleeve. “I saw you on the roof.” For once you wish nobody could tell the two of you apart.',
  older:'One knock for Itachi, two for Sasuke. Three means you. Someone behind the wall answers your third knock.',
  sasukeTwin:'“Where’s your other half?” a little girl asks. It’s the first time you’ve hated that nickname.',
  younger:'“You’re too small to lift the latch.” You pull the stool out from under the stove.'});
 return '';
}
function uchihaEnemy(id,y){
 if(id!=='char_itachi_uchiha'&&id!=='char_sasuke_uchiha')return true;
 if(y<(id==='char_itachi_uchiha'?70:76))return false;
 if(id==='char_itachi_uchiha'&&(S?.ledger?.flags?.['uchiha.itachi']==='framed'||S?.ledger?.flags?.['uchiha.itachi']==='held'||S?.ledger?.flags?.['massacre.in_hiding']))return false;
 return !uchihaHome(id,y)&&canonAlive(id,y);
}
