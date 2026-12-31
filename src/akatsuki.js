/* What Akatsuki is in this life. One answer for every hunt, recruiter, beast, headline and book.
   See docs/living-shinobi-world.md. Three stories can save Yahiko and each kept its own note; sync() turns them into one rescue.
     red    nobody changed it: hunts from 77, the beasts are taken in 78
     peace  Yahiko lived through Hanzo's trap: no hunts, no extraction, and those the hunt would have killed live on
     ended  the treaty in the Rain, or Nagato gone: the hunt stops there and the taken beasts go free
   Only a recorded decision changes the direction, never a date. S.arc.f.akaTurn is kept for a later story that turns it again. */
// Somebody of theirs who never left home in this life: Deidara (crisis-clay.js), Sasori (crisis-redsand.js). They don’t wear the cloak.
function cloakOff(id){var F=S&&S.ledger&&S.ledger.flags||{};return !!(id==='char_deidara'&&(F['clay.home']||F['loud.boy'])||id==='char_sasori'&&F['redsand.home']||id==='char_kisame_hoshigaki'&&F['fourth.home']);}
var AKA=(function(){
  'use strict';
  var YAH='char_yahiko',KON='char_konan',NAG='char_nagato_uzumaki',HAN='char_hanzo_ame',KEY='canon_death_yahiko';
  // Only people whose recorded death is the hunt itself, or what followed from it.
  var HUNTED=['char_yugito_nii','char_roshi','char_han_iwa','char_utakata','char_asuma_sarutobi','char_chiyo','char_jiraiya',KON,NAG];
  // Killed in the Fourth Great Ninja War. Without the beasts that war never comes (crisis-rainwar.js).
  var GREATWAR=['char_neji_hyuga','char_shikaku_nara','char_inoichi_yamanaka','char_ao','char_mabui'];
  function flag(k,s){return !!(s.ledger&&s.ledger.flags&&s.ledger.flags[k]||s.quests&&s.quests.flags&&s.quests.flags[k]);}
  function gone(id,s){return !!(s.killed&&s.killed[id]!=null||s.ledger&&s.ledger.deaths&&s.ledger.deaths[id]);}
  function rescued(s){
    s=s||S;if(!s)return false;var c=s.ledger&&s.ledger.savedCanon&&s.ledger.savedCanon[KEY];
    return !!(s.arc&&s.arc.f&&s.arc.f.yahiko||s.saved&&s.saved[YAH]!=null||c&&c.worldLedgerState==='alive_saved'||flag('world.akatsuki_remained_peaceful',s));}
  function path(s){
    s=s||S;if(!s)return 'red';if(s.arc&&s.arc.f&&s.arc.f.akaTurn==='red')return 'red';
    if(rescued(s)||flag('cloak.early',s))return 'peace'; // cloak.js: somebody talked Pain down before the hunt began
    return flag('rain.peace',s)||flag('pain.peace',s)||gone(NAG,s)||s.arc&&s.arc.prev&&s.arc.prev.pain?'ended':'red';}
  function peace(s){return path(s)==='peace';}
  function hunts(){return path()==='red';}
  // where the seven beasts are that the hunt would have taken: true = in the statue, false = back in the wild, null = nobody took them
  function taken(y){var p=path();return p==='peace'?null:y<80&&!(p==='ended'&&y>=79);}
  function sync(){
    if(!S||!rescued())return;stS();S.arc.f.yahiko=S.arc.f.yahiko||1;
    if(gone(YAH,S))return; // he was rescued, and a later story killed him: that stays
    if(S.saved[YAH]==null)stSave(YAH);
    var L=WLEDGER.ensure(S);L.savedCanon=L.savedCanon||{};
    if(!L.savedCanon[KEY])L.savedCanon[KEY]={saved:true,worldLedgerState:'alive_saved',year:curYear(),questId:'ame_war',npcIds:[YAH],keepAliveNpcIds:[YAH],rippleEffect:'',chronicleLog:'Yahiko walked out of Hanzō’s trap.'};}
  function up(id){return WLEDGER.actorStatus(id).available;}
  function head(){return up(YAH)?YAH:up(KON)?KON:NAG;}
  function first(id){return CHAR[id].name.split(' ')[0];}
  function mine(){return !!(S.arc&&S.arc.f&&S.arc.f.akatsuki);}
  function did(k){return S.arc.f['aka_'+k];}
  function keep(k,v){S.arc.f['aka_'+k]=v==null?1:v;}
  function roll(stat,dc){return R()<clamp(0.5+((S.stats[stat]||20)-dc)/90,0.12,0.94);}
  function tie(id,n,why){if(up(id))WLEDGER.relate(id,{friendship:n,trust:n},why);}

  /* people the hunt would have killed. They live on without counting as your rescues. */
  var _ca=canonAlive;canonAlive=function(id,y){
    var r=_ca.apply(this,arguments);if(r||!S)return r;var i=id&&id.id?id.id:id;
    if(HUNTED.indexOf(i)<0&&GREATWAR.indexOf(i)<0||!TL[i]||!peace()||gone(i,S))return r;
    y=y==null?curYear():y;return y>=TL[i][0]&&y<=TL[i][0]+85;};
  ['ks','spy'].forEach(function(k){if(_ca[k])canonAlive[k]=_ca[k];});
  if(window.ShinobiLife&&window.ShinobiLife.canonAlive)window.ShinobiLife.canonAlive=canonAlive;
  var _age=ageUp;ageUp=function(){try{sync();}catch(e){if(window.SL_DEBUG)throw e;}return _age.apply(this,arguments);};

  /* what people read */
  var _news=erNewsYear;erNewsYear=function(y){
    if(S&&y===72&&peace())return 'People in orange scarves are mending bridges between the Rain and the Stone. They call themselves Akatsuki. In the Land of Rice Fields, Orochimaru founds Otogakure.';
    if(S&&y===78&&peace())return 'Kumo sends a cart of dried fish to the Land of Rain. Its jinchūriki got lost in the fog, and Akatsuki walked her home.';
    return _news.apply(this,arguments);};
  var hire=ER_BY.m_akatsuki_iwa,hp=hire&&hire.pre;if(hire)hire.pre=function(){return !peace()&&(!hp||hp.apply(this,arguments));};
  var _join=rgJoinFaction;rgJoinFaction=function(id){
    if(/akatsuki/.test(id)&&!/proto/.test(id)&&path()!=='red'){toast(peace()?'Yahiko doesn’t hire by bounty.':'There’s nobody left handing out cloaks.');return false;}
    return _join.apply(this,arguments);};

  /* ---- the older events ask here ---- */
  function ev(id){return ST_EV.filter(function(e){return e.id===id;})[0];}
  function gate(id,ok){var e=ev(id),p=e.pre;e.pre=function(){return ok()&&p.apply(this,arguments);};}
  gate('akatsuki',hunts);gate('bijuu_hunt',hunts);
  gate('ame_war',function(){return !rescued()&&up(YAH)&&up(HAN);});
  var iron=ST_EV.filter(function(e){return /SUMMIT\.iron/.test(String(e.run));})[0];
  if(iron){var ip=iron.pre;iron.pre=function(){return !peace()&&(!ip||ip.apply(this,arguments));};}

  /* ---- Akatsuki as Yahiko wanted it ---- */
  var L=[
  {id:'aka_soup',t:'A man on a barrel',y:[62,78],p:0.3,
   pre:function(){return peace()&&!mine()&&!bjWS()&&S.age>=16&&stRk()>=2&&up(YAH)&&up(KON);},
   run:function(){stModal('☁️ A man on a barrel','There’s a man standing on a barrel at the ferry, explaining how he’ll save the country. He’s at point four. The barrel isn’t up to it.\n\nHe talks to you from the ground. “You’re the one with the good boots. We need somebody for the roads. The pay’s soup.”\n\n“It isn’t good soup,” says the woman behind him. She’s folding a crane out of the ferry timetable.',[
    {text:'☁️ “When do I start?”',fn:function(){S.arc.f.akatsuki=1;keep('since',curYear());S.rep+=4;tie(YAH,14,'You signed up for bad soup.');tie(KON,8,'You came to the ferry when he asked.');
      stOk('☁️ You join Yahiko’s Akatsuki. The cloak’s too long. Konan takes it up a hand’s width while you’re still wearing it.');}},
    {text:'🍲 “I’ll carry the pot. This once.”',fn:function(){S.happiness=clamp(S.happiness+4,0,100);tie(YAH,5,'You carried the pot, once.');stOk('☁️ You carry the pot as far as the refugee camp. It really isn’t good soup.','info');}},
    {text:'🚶 “My village needs me.”',fn:function(){tie(YAH,2,'You told him the truth at the ferry.');stOk('☁️ “Good,” says Yahiko. “Somebody has to keep an eye on them.”','info');}}]);}},

  {id:'aka_well',t:'One well',y:[63,90],p:0.45,
   pre:function(){return peace()&&mine()&&up(head());},
   run:function(){var h=first(head());stModal('🪣 One well','Two villages, one well, and it’s nearly dry. In the upper village they’ve taken the rope away. In the lower one they’ve sharpened the hoes. '+h+' has sent you, with a loaf and the words: “Don’t win. Just don’t let anybody else win, either.”\n\nThe two headwomen are sitting on either side of the hole. They’re sisters.',[
    {text:'🧠 Climb down and find out where the water’s going',fn:function(){
      if(roll('intelligence',42)){keep('well','spring');S.rep+=8;gainXP(420,'Akatsuki');stOk('🪣 Below, in the dark, you hear it running. Forty steps to the side there’s a second spring. They dig for three days, both villages, and quarrel the whole time about how to hold a shovel.');}
      else{keep('well','rope');S.health=clamp(S.health-12,1,100);stOk('🪣 It’s only mud down there, and then the ladder breaks. Both villages pull you out on the one rope. Nobody lets go first.','info');}}},
    {text:'🗣️ Ask the sisters who used to fetch the water',fn:function(){
      if(roll('willpower',38)){keep('well','sisters');S.rep+=6;gainXP(380,'Akatsuki');stOk('🪣 “She did,” they both say. Then it’s quiet for a long time. In the evening the rope’s hanging in the well again. It’s got a knot in the middle, for halving the day.');}
      else{keep('well','broken');stOk('🪣 It was the wrong question. It was about their mother. The lower village moves away that winter, with everything it can carry.','bad');}}},
    {text:'⚔️ Stand between the hoes until they’re tired',fn:function(){
      stFight('🪣 The upper village’s strongman',stEnemy('A smith with a hoe',null,'C',4),'C',function(){keep('well','guard');S.rep+=2;stOk('🪣 He sits down in the dust and laughs. So nobody’s fighting today. You sleep beside the well for a month, to make sure it stays like that.','info');},
        function(){keep('well','broken');S.health=clamp(S.health-15,1,100);stOk('🪣 The hoe’s got more reach than you thought. When you wake up, half the lower village’s on the road.','bad');});}}]);}},

  {id:'aka_bridge',t:'Nineteen and a goat',y:[64,92],p:0.45,
   pre:function(){return peace()&&mine()&&S.level>=25&&up(head());},
   run:function(){var h=first(head()),low=did('well')==='broken';stModal('🌉 Nineteen and a goat',h+' needs people taken across the pass before the snow. Nineteen of them, and a goat.'+(low?' You know some of the faces. The last time you saw them, they were sitting around a well.':'')+'\n\nAt the rope bridge three men are waiting who earn their living by taking a toll. The one in the middle has a sword with a name. You can see that he wants to be asked what it’s called.',[
    {text:'⚔️ Go first',fn:function(){stFight('🌉 The toll at the rope bridge',stEnemy('Toll-keeper with a named sword',null,'B',2),'B',function(){keep('bridge','all');S.rep+=12;gainXP(650,'Akatsuki');stOk('🌉 All nineteen get across, and the goat. The sword was called Dawn. '+h+' hangs it over the stove, as a towel rail.');},
      function(){keep('bridge','cost');S.health=clamp(S.health-25,1,100);stOk('🌉 You hold the bridge for as long as it takes to cut it. Sixteen are across. Three aren’t. You know their names. You’ll go on knowing them.','bad');});}},
    {text:'🧗 Take them below, along the rock',fn:function(){
      if(roll('perception',45)){keep('bridge','all');S.rep+=9;gainXP(560,'Akatsuki');stOk('🌉 It takes all night. The goat finds the way, and you follow the goat. Above you three men are guarding an empty bridge until morning.');}
      else{keep('bridge','late');S.health=clamp(S.health-10,1,100);stOk('🌉 You’re halfway when the snow comes. You get everybody across, but two old people lose toes, and one of them never talks to you again.','info');}}},
    {text:'💰 Pay the toll out of your own pocket · 3,000 ryō',fn:function(){
      if(S.ryo>=3000){S.ryo-=3000;keep('bridge','paid');S.rep+=3;stOk('🌉 Three thousand ryō. You ask what the sword’s called, too. He’s so pleased that he holds the rope for the children.','info');}
      else{keep('bridge','cost');stOk('🌉 You turn your pockets out. It isn’t enough, and he’s counted the people. You get sixteen across before he starts on the rope.','bad');}}}]);}},

  {id:'aka_answer',t:'What came of it',y:[66,96],p:0.5,
   pre:function(){return peace()&&mine()&&!!did('well')&&!!did('bridge')&&up(head());},
   run:function(){var id=head(),h=first(id),w=did('well'),b=did('bridge'),bad=b==='cost'||w==='broken';
    stModal('🍲 The back room',(w==='broken'?'Somebody from the lower village’s standing in the kitchen at headquarters. She doesn’t want to come in. She wants to look at you.':w==='guard'?'The smith with the hoe has turned up. He wants to join. He’s brought the hoe.':'The sisters from the well have sent a barrel. It’s water. It’s the best thing you’ve ever drunk.')+
      '\n\n'+(b==='cost'?'On the wall by the stove there are three names, in '+h+'’s crooked writing. There’s a space next to them.':b==='paid'?'The toll-keeper’s bridge is still standing. He takes half from people with children now. He’s told everybody it was his own idea.':'The goat has had kids. One of them’s called after you.')+
      '\n\n'+h+' puts a bowl in front of you. “I’d like you to lead the next one,” '+(PN(CHAR[id]).he||'they')+' says. “And I’d like you to tell me honestly if that’s a mistake.”',[
     {text:'☁️ “I’ll lead it.”',fn:function(){S.arc.f.akaLead=1;S.titles=S.titles||[];if(S.titles.indexOf('Road Captain of Akatsuki')<0)S.titles.push('Road Captain of Akatsuki');S.rep+=bad?4:10;tie(id,12,'You took over the roads.');stOk('☁️ '+(bad?'Before you go you ask the names once more, and learn them by heart. Then you take the lamp.':'You get the lamp, the map, and the pot.')+' You lead Akatsuki’s road crews now.');}},
     {text:'🗣️ “It is a mistake. Let me go with somebody better.”',fn:function(){S.arc.f.akaLead=0;S.happiness=clamp(S.happiness+6,0,100);tie(id,16,'You told the truth in the back room.');stOk('☁️ “That’s what I’d have said,” says '+h+', “and look where they put me.” You go as second, and you sleep better than you have for years.');}},
     {text:'🚪 Give the cloak back',fn:function(){S.arc.f.akatsuki=0;keep('left',curYear());tie(id,-3,'You gave the cloak back.');stOk('☁️ You lay the cloak on the table, folded. It’s still a hand’s width shorter than the others. “It’ll keep,” says '+h+'.','info');}}]);}},

  // A host is not hunted in this life. Somebody else still wants the beast, and Akatsuki comes to say so.
  {id:'aka_host',t:'Nobody’s hunting you',y:[77,79],p:1,
   pre:function(){return peace()&&!!S.jin&&!bjHid()&&S.age>=9&&up(KON);},
   run:function(){if(!S.jin)return;var d=BJ_D[S.jin.k],b=bjS();stModal('🕊️ Nobody’s hunting you','A paper crane’s sitting on your windowsill. It’s soaked through and it’s in a bad mood. It unfolds.\n\n“There are people who’ll pay for the '+d.n+',” somebody has written, in very small, very straight letters. “They came to us because of the cloaks. We’ve thrown them in the river. They can swim. Be careful in the autumn. Konan.”\n\n'+(up(YAH)?'Underneath, much bigger: “COME FOR SOUP! Y.”':'Underneath, smaller: “There is soup.”'),[
    {text:'🍲 Go for soup',fn:function(){keep('host','friend');b.hate={};S.happiness=clamp(S.happiness+8,0,100);tie(YAH,12,'You came for soup, and brought the beast.');tie(KON,12,'You believed a wet crane.');if(!S.jin.bk||S.jin.bk.know)S.jin.bond=clamp((S.jin.bond||0)+4,0,100);
      stOk('🕊️ Nobody at the table moves away from you. A child asks whether the '+d.n+' would like some as well. Afterwards Akatsuki’s people watch the roads to your house, and the buyers stay away.');}},
    {text:'📜 Show the letter to your village',fn:function(){keep('host','warned');S.rep+=4;tie(KON,3,'You passed her warning on.');stOk('🕊️ The gate guard’s doubled in the autumn. In November two men are caught in the reeds, still damp.','info');}},
    {text:'🔥 Burn it. You trust nobody.',fn:function(){keep('host','alone');tie(KON,-4,'You burned her warning.');stOk('🕊️ The crane curls up in the flame. For a moment it looks as if it were shrugging.','info');}}]);}}
  ];
  L.forEach(function(e){ST_EV.push(e);});
  return {path:path,peace:peace,hunts:hunts,taken:taken,rescued:rescued,sync:sync,head:head,events:L,HUNTED:HUNTED,GREATWAR:GREATWAR};
})();
window.AKA=AKA;
