/* Year 71, after a night on which most of the Uchiha got across the river (massacre.refuge).
   The tower can't accept a clan that planned a coup. It can accept that the ones who planned it are dead. Danzō wants the rest of his list.
   Endings: accepted (they come home, Itachi with them), blame (Itachi takes the whole night on himself and leaves), watched (nobody decided:
   Root does the counting, Itachi serves until 74). The clan lives in every one of them. Read by uchihaHome and uchihaEnemy (uchiha-legacy.js). */
var UCHIHA_VERDICT=(function(){
  'use strict';
  var IT='char_itachi_uchiha',FU='char_fugaku_uchiha',MI='char_mikoto_uchiha',SA='char_sasuke_uchiha',DA='char_danzo_shimura',HO='char_homura_mitokado',KON='village_konoha';
  function fl(){return S&&S.ledger&&S.ledger.flags||{};}
  function refuge(){var f=fl();return !!f['massacre.occurred']&&(!!f['massacre.refuge']||f['massacre.refuge']==null&&f['massacre.homes_warned']>=60);} // a night played before this chapter existed counts as well
  function set(k,v){WLEDGER.setFlag(k,v);}
  function schemer(X){return X.up(DA)?'Danzō':'Homura';}
  function hat(X){if(X.rank>=6)return S.name.split(' ')[0];var k=kageOf(KON,71);return k&&k.c&&k.c.id!==DA?k.c.name.split(' ')[0]:'the acting Hokage';}
  function me(X){return X.rank>=6;}
  function home(){set('massacre.verdict','accepted');set('massacre.returned',true);set('massacre.in_hiding',false);if(WLEDGER.actorStatus(IT).state!=='dead')set('uchiha.itachi','cleared');}

  CRISIS.register({
    id:'verdict',title:'⚖️ What the tower can live with',village:KON,year:71,tells:'uchiha_verdict',len:7,honor:'The One Who Counted',met:'the winter after the night of the Uchiha',
    logStart:'⚖️ The Uchiha across the river are still on somebody’s list. Today the tower decides about them.',
    words:{open:'Go up to the tower',aid:'Carry firewood across the river',aidLog:'You carry wood. Whoever’s carrying something gets asked fewer questions.',log:'The day so far',late:'It was decided without you.'},
    clock:function(t){return (9+t)+':00';},
    phases:[{from:0,n:'The list on the table',x:'There are ticks on it. There are a great many names without a tick.'},
      {from:3,n:'White masks by the ferry',x:'Nobody’s given an order yet. They’re already there.'},
      {from:6,n:'The last hour',x:'The clerk’s putting his brushes away.'}],
    meters:{hat:{n:'📜 The tower can live with it',v:15,good:1},root:{n:'🎭 Root is counting',v:15}},
    actors:[{id:IT,n:'Itachi',doing:function(){return 'In a room that has no handle on the inside';}},
      {id:DA,n:'Danzō',doing:function(X){return X.f.burnt?'Looking at a very small heap of ash':'Reading out names';}},
      {id:FU,n:'Fugaku',doing:function(X){return X.f.fugaku?'Sitting on the bench outside the council room, very upright':'At the ferryman’s, chopping wood badly';}}],

    check:function(){
      if(!refuge()||wsDiverged()||(S.rogue&&S.rogue.active))return null;
      var up=function(id){return WLEDGER.actorStatus(id).available;};
      if(!up(DA)&&!up(HO))return {title:'⚖️ A list without a reader',prevented:'⚖️ The one who wanted to finish the list isn’t there to read it out. The Hokage puts it in the stove. On Sunday the Uchiha come home by the front gate. The ones who wanted a coup are dead, says the tower. The others only live here.',apply:home};
      return S.age>=10?{run:1}:null;},
    intro:function(X){return 'The armed Uchiha are dead, the ones who sat under the shrine with their swords on their knees. The others are living on a ferryman’s stairs, and it’s winter.\n\n'+schemer(X)+'’s put a list on the '+(me(X)?'table in front of you':'Hokage’s table')+'. “The work isn’t finished,” it says at the top, in very neat writing.\n\nYou’ve got until four in the afternoon.';},
    begin:function(X){
      if(fl()['massacre.signed']){X.add('hat',10);X.say('You’ve brought the original order with you, in your sleeve. You don’t have to show it to anybody. They can see how you’re holding your arm.');}
      if(X.kin(SA)&&X.up(SA))X.say('Sasuke’s sewn a button on for you. “So that they listen,” he says. It’s the wrong colour.');},
    tick:function(t,X){
      if(t===3){X.add('root',20);X.say('Three white masks are standing at the ferry. They aren’t doing anything. They’re counting washing.','bad');}
      if(t===5&&!X.f.held){X.add('root',25);X.say('At the ferryman’s they’ve put the lights out, in the middle of the day.','bad');}},
    over:function(X){return !!X.f.end;},

    routes:[
      {id:'tower',i:'🏯',t:'Speak to the tower',place:'The council room',from:0,to:6,stages:[
        {x:function(X){return me(X)?'You’re sitting in the big chair. The others aren’t looking at you, they’re looking at the pen in your hand. “They planned a coup,” says '+schemer(X)+'. “You can’t govern a village and forgive that.”':'“They planned a coup, '+(S.age<16?'child':S.name.split(' ')[0])+',” says '+hat(X)+'. The pipe’s gone out long ago. “I can’t tell the village that we simply forgot about it.” He isn’t saying no. He’s looking for a sentence that he can say aloud.';},ch:[
          {id:'militant',t:'“The ones with the swords are dead. Say THAT aloud.”',ok:function(X){X.f.line=1;X.add('hat',25);X.pts(4);return 'It’s quiet for a while. “The armed part of the clan no longer exists,” says the clerk slowly, and he’s writing. Nobody stops him. '+schemer(X)+' says that’s a sentence and not a solution. “It’s the first one today that’s true,” says old Koharu.';}},
          {id:'count',t:'Read out the names that have no tick',ok:function(X){X.f.names=1;X.add('hat',20);X.pts(3);return 'You read. After each name you say the age. Seven. Seventy-one. Four. Four, they’re twins. At the thirtieth somebody asks you to stop. You go on to the end.';}},
          {id:'shame',t:'“You ordered it. Now look at what’s left.”',stat:'willpower',dc:34,ok:function(X){X.add('hat',30);X.pts(5);return 'You say it so quietly that they have to lean forward. Nobody in this room has said the word “ordered” since that night. '+(me(X)?'You’re saying it to yourself as well.':hat(X)+' takes his hat off and puts it on the table. Without it he’s a small old man.');},bad:function(X){X.add('hat',5);X.pts(1);return 'It comes out too loud. Now they’re all offended, and that’s easier for them than being ashamed.';}}]},
        {x:'“And who promises me that there isn’t another sword under another floor?” asks Homura. It’s a fair question, really. That’s the unpleasant thing about it.',ch:[
          {id:'vouch',t:'“I do. With my name.”',ok:function(X){X.f.vouch=1;X.add('hat',20);X.pts(3);return 'The clerk writes your name under a hundred others. It looks like one of them.';}},
          {id:'police',t:'“Take other clans into the police. Let them watch each other.”',ok:function(X){X.f.police=1;X.add('hat',20);X.pts(3);return '“They’ll hate that,” says Homura. “Yes,” you say. “But they’ll be alive to do it.” It’s the only time today that somebody laughs.';}},
          {id:'free',t:'“Nobody. You’ll have to live with it, as they do.”',ok:function(X){X.f.free=1;X.add('hat',8);X.pts(4);if(S.clan==='clan_uchiha'&&typeof S.clanStanding==='number')S.clanStanding=clamp(S.clanStanding+8,0,100);return 'It goes down badly. Across the river they’ll be telling each other that sentence for thirty years.';}}]}]},

      {id:'ferry',i:'⛴️',t:'Go to the people across the river',place:'The ferryman’s house',from:0,to:6,stages:[
        {x:'There are nets full of children’s socks hanging over the stove. Uruchi’s baking on a shovel. “So what do they want from us?” she asks. “We’ve only got what we were wearing.” That isn’t quite true. Everybody’s looking at the woodpile.',ch:[
          {id:'swords',t:'“The swords. All of them. I’ll carry them across myself.”',ok:function(X){X.f.swords=1;X.add('hat',25);X.pts(4);return 'There are nineteen of them behind the wood. An old man doesn’t want to let go of his. He’s had it for fifty years, and he’s never drawn it. “Then it’s easy,” says Uruchi. He gives it to you wrapped up in his scarf.';}},
          {id:'write',t:'“Write to the tower. Each of you. Write what you do all day.”',ok:function(X){X.f.letters=1;X.add('hat',20);X.pts(3);return 'You get a whole basket full. I bake. I mend roofs. I’m five and I can whistle. One sheet only says: I was against it. That one’s been written with such a shaky hand that you put it on top.';}},
          {id:'fugaku',who:FU,t:'Ask Fugaku what HE wants to do',ok:function(X){X.f.fugaku=1;X.add('hat',40);X.pts(5);X.relate(FU,{trust:12},'You asked him, and he went to the tower himself.');return 'He puts the axe down. “It was my coup,” says Fugaku. “They keep on asking who’s left. I am.” He walks through the whole village in daylight, in his old uniform, and sits down on the bench outside the council room. He gives up the police, the headship, and his seat. He doesn’t ask for anything. That’s what they can’t cope with.';}}]}]},

      {id:'cell',i:'🚪',t:'Visit Itachi',place:'A room without a handle',from:0,to:7,why:function(X){return X.up(IT)?'':'Itachi isn’t here.';},stages:[
        {who:IT,x:function(){return 'He’s folded his blanket so exactly that it looks like a box. '+(uchihaKin()?'He shifts over, as he used to at home, although there’s room enough.':'He offers you the only chair.')+'\n\n“There’s a simple way,” says Itachi. “Say that I did it to all of them. Say there’s nobody left. Then he’ll stop counting.” He’s thought it all out. He’s got it ready, like a report. “I only have to go away.”';},ch:[
          {id:'no',t:'“No. You’re not going to pay for that as well.”',ok:function(X){X.f.stay=1;X.add('hat',5);X.pts(4);X.relate(IT,{trust:15,friendship:8},'You wouldn’t let him take the blame.');return 'He’s got four more arguments. You say no to each of them. After the fourth he looks at the blanket. “Nobody’s ever argued with me about it,” says Itachi. He sounds as if he had a cold.';}},
          {id:'report',t:'“Then report. But what really happened.”',ok:function(X){X.f.report=1;X.f.stay=1;X.add('hat',25);X.pts(5);X.relate(IT,{trust:10},'You wrote down what he really did that night.');return 'He dictates for an hour. Who’d drawn. Who hadn’t. Whose door he walked past, twice, because there was a light on. You write down every word. When he’s finished, he asks you to read it back to him, and then he can’t listen to it.';}},
          {id:'blame',t:'“All right. Go.” (Itachi leaves the village as a murderer)',ok:function(X){X.f.end='blame';X.pts(2);X.relate(IT,{trust:6},'You let him carry it.');return 'He nods, and he’s relieved. That’s the terrible thing. “Would you look in on Sasuke,” he says. It isn’t a question. In the evening the room’s empty, and the blanket’s still a box.';}}]}]},

      {id:'root',i:'🎭',t:'Deal with the one who’s counting',place:'The ferry landing',from:2,to:6,stages:[
        {x:function(X){return schemer(X)+'’s standing on the landing. '+(X.up(DA)?'He’s leaning on his stick.':'He’s cold, and it’s making him impatient.')+' “I’m a reasonable man,” he says. “The dead ones don’t need their eyes any more. Give me the box, and I’ll forget how to count.”\n\nThere really is a box. The old women kept it, so as to bury it.';},ch:[
          {id:'give',t:'Give him the box',ok:function(X){X.f.held=1;X.f.eyes=1;X.add('root',-40);X.add('hat',15);X.pts(1);if(X.up(DA))X.relate(DA,{respect:8},'You handed over the box.');return 'He doesn’t open it. He weighs it in his hand, and he’s satisfied. The masks are gone within the hour. Across the river an old woman’s asking everybody whether they’ve seen a box.';}},
          {id:'burn',t:'Burn it in front of him',ok:function(X){X.f.burnt=1;X.f.held=1;X.add('root',-10);X.pts(5);if(X.up(DA))X.relate(DA,{resentment:20},'You burnt what he’d come for.');return 'It doesn’t take long. He watches it until the very end, and there’s something in his face that you’ll dream about. Now he’s got nothing left to bargain with. Neither have you. Behind you the women have started to pray.';}},
          {id:'fight',t:'“You’ll have to get past me.”',fight:{name:'The masked man at the ferry',tier:'A',title:'🎭 The ferry landing'},ok:function(X){X.f.held=1;X.add('root',-45);X.pts(6);return 'The first one lands in the river. The other two look at the water. It’s got ice on it. They look at their orders, and there aren’t any. “Then we were never here,” says one of them, and fishes his colleague out.';},bad:function(X){X.add('root',15);X.wound(16);X.pts(2);return 'You’re lying on the planks with a boot on your chest. “Two hundred and eleven,” says a voice above you, quite calmly. He’s finished counting.';}},
          {id:'lanterns',t:'Fetch the neighbours. With lanterns, with soup, with everything',ok:function(X){X.f.held=1;X.f.lanterns=1;X.add('root',-35);X.add('hat',15);X.pts(5);return 'The baker comes. Then his sister, and the whole night shift of the hospital. They stand on the landing and hand soup across. A mask that nobody’s afraid of looks quite silly. A small boy asks one of them if he’d like some.';}}]}]},

      {id:'sign',i:'🖋️',at:'*',t:'Put the paper on the table',place:'The council room',from:1,to:7,why:function(X){return X.m.hat>=60?'':'Nobody in that room can agree to it yet (60 needed).';},stages:[
        {x:function(X){return 'It’s only four lines. The armed Uchiha are dead. The others are citizens of this village. The list is to be burnt. '+(X.up(IT)?'The fourth line’s about Itachi, and it’s empty.':'The fourth line’s a date.');},ch:[
          {id:'home',t:function(X){return X.up(IT)?'Write: “Itachi Uchiha was given an order. He comes home.”':'Write: “Sunday. By the front gate.”';},ok:function(X){X.f.end='accepted';X.pts(6);return me(X)?'You sign it. It’s the shortest law of your time in office.':hat(X)+' signs it. It takes him longer than four lines ought to take.';}}]}]}
    ],

    resolve:function(X){
      var f=X.f,T=[],end=f.end||'watched',it=X.alive(IT);
      if(end==='accepted'){
        home();
        T.push('⚖️ The village is told that the armed part of the Uchiha is dead, and that the coup died with it. It’s told that the others are coming home. It’s the first notice about that night in which every word’s true.');
        T.push('🏮 On Sunday they come over the bridge, all of them at the same time, with pans and bundles of washing. For a moment nobody in the street knows what to do. Then somebody picks up a broom.');
        if(it)T.push('🚪 Somebody’s screwed a handle on to the inside of the door. Itachi looks at it for quite a while before he uses it. '+(X.up(SA)?'Sasuke’s waiting on the other side. He’s practised a sentence, and he’s forgotten it. He holds on to his brother’s sleeve all the way home, in silence, and doesn’t let go of it at dinner either.':'He goes home the long way round, past every door.'));
        if(f.eyes)T.push('🎭 Nobody mentions the box. '+schemer(X)+'’s sitting further back in the council nowadays. He’s in a remarkably good mood.');
        else T.push('🎭 '+schemer(X)+' votes against it. He’s the only one. “I’ll remind you of this,” he says at the door. He means it as a promise.');
      }else if(end==='blame'){
        set('massacre.verdict','blame');set('massacre.in_hiding',true);if(it)set('uchiha.itachi','exiled');
        T.push('⚖️ “Itachi Uchiha killed his clan, and fled.” That’s what they read out. It’s a lie, and it holds like a roof. Under it two hundred people are living in four villages, with other names.');
        T.push('🎭 '+schemer(X)+' puts a line under the list. There’s nobody left on it, officially.');
        if(X.up(SA))T.push('🎒 They’ve told Sasuke the same sentence as everybody else. You know where his great-aunt lives. You’re not allowed to tell him.');
      }else{
        set('massacre.verdict','watched');if(it)set('uchiha.itachi','held');
        T.push('⚖️ At four o’clock the clerk shuts his box. Nothing’s been signed. So the Uchiha may live, but nobody’s said so, and Root’s putting a hut up next to the ferry.');
        T.push(X.m.root>=60?'🎭 The masks come at night, twice that winter. There are questions, and doors that don’t shut properly afterwards. Eleven people move to the coast. They write that they’ve got there. Nine of them do.':'🎭 They count the washing every morning. After a while the old women start hanging it up in a pattern, to annoy them.');
        if(it)T.push('🚪 Itachi’s offered '+schemer(X)+' something in exchange: three years, wherever he’s sent, without asking. It says 74 on the paper. He’s written it on the wall of the room as well, quite small.');
      }
      if(f.fugaku&&X.alive(FU)&&end!=='blame')T.push('🪓 Fugaku Uchiha’s neither chief nor head of anything any more. In the mornings he stands in front of the police station out of habit. '+(X.alive(MI)?'Mikoto comes and fetches him for breakfast.':'After a month somebody puts a chair out there for him.'));
      if(f.vouch&&end==='accepted')T.push('🖋️ Your name’s at the bottom of their list. In the Uchiha street they’ve started to set a place for you.');
      if(S.clan==='clan_uchiha')S.happiness=clamp((S.happiness||0)+(end==='accepted'?14:end==='watched'?-4:-8),0,100);
      return {id:end,title:{accepted:'⚖️ Home by the front gate',blame:'⚖️ A lie that holds',watched:'⚖️ A hut beside the ferry'}[end],text:T};}
  });
  return {refuge:refuge};
})();
