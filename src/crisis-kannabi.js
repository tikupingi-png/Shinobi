/* ---------- crisis-kannabi.js: Kannabi Bridge (Year 61), told once, from both ends of the bridge ----------
   Konoha: twelve moments over two days. Left alone they end as history tells it: Rin is taken, Obito and Kakashi go back for her, the cave
   falls, Obito gives his eye away and is believed dead, and Minato arrives in time for the bridge and too late for the boy.
   The player's part (X.f.role) follows from age, rank, skills and who they know. Saving Obito needs several things done right in a row.
   Iwa: nine moments guarding the bridge. Kakkō, the cave and the gift are canon; every conversation is original to Shindai.
   Flags: kannabi.told/open/bridge_down/obito_saved/obito_lost/eye_given/rin_home/kakashi_home/promise/goggles/fought/no_war, rin_saved/rin_gone. */
(function(){
  'use strict';
  var OB='char_obito_uchiha',KA='char_kakashi_hatake',RI='char_rin_nohara',MI='char_minato_namikaze',KU='char_kushina_uzumaki',GU='char_might_guy',
    HI='char_hiruzen_sarutobi',ON='char_onoki_tsuchikage',LEAF='village_konoha',ROCK='village_iwa',
    CLOCK=['Day 1, dawn','Day 1, morning','Day 1, noon','Day 1, dusk','Day 1, night','Day 2, before dawn','Day 2, sunrise','Day 2, morning','Day 2, noon','Day 2, afternoon','Day 2, dusk','Day 2, nightfall','Day 2, night'];
  function flag(k,v){WLEDGER.setFlag('kannabi.'+k,v===undefined?true:v);}
  function isFlag(k){var L=S&&S.ledger;return !!(L&&L.flags&&L.flags['kannabi.'+k]);}
  function told(){return S&&S.crisis&&S.crisis.past&&(S.crisis.past.kannabi||S.crisis.past.kannabi_iwa)||null;}
  function knows(X,id){return X.bond(id)>=30||stTeam(id);}
  function girl(X){return X.up(RI)?'Rin':'the medic';}
  function she(X){var g=girl(X);return g.charAt(0).toUpperCase()+g.slice(1);}
  function chief(X){return X.up(MI)?'Minato':'the captain';}
  function good(X,id,f,t,mem){if(X.up(id))X.relate(id,{friendship:f,trust:t||0},mem);}

  /* ---- what is already decided before the year begins ---- */
  function check(){
    if(wsDiverged()||(S.rogue&&S.rogue.active)||told()||S.age<6)return null;
    var home=S.arc&&S.arc.f&&S.arc.f.obitoSaved,w=wWarAt(61);
    if(home)return {title:'🌉 The bridge is already down',prevented:'🌉 Kannabi Bridge was settled before this year began. Obito Uchiha is home, and complains about the food.',
      apply:function(){settle({saved:1,down:1});}};
    if(!w||w.id!=='ww3')return {title:'🌉 A bridge for farmers',prevented:'🌉 There is no front in the Land of Grass this year. Kannabi Bridge carries turnips and one very slow goat, and nobody’s squad is sent anywhere near it.',
      apply:function(){flag('no_war');settle({saved:1,down:0});}};
    return {run:1};}

  /* ---- the one place where the outcome is written into the world ---- */
  function settle(o){
    stS();S.arc.done.kannabi=61;flag('told');WLEDGER.setFlag('kannabi.open',false);
    flag('bridge_down',!!o.down);flag('obito_saved',!!o.saved);flag('obito_lost',!!o.lost);flag('eye_given',!!o.eye);flag('fought',!!o.fought);
    flag('rin_home',WLEDGER.actorStatus(RI).available);flag('kakashi_home',WLEDGER.actorStatus(KA).available);flag('kushina_home',WLEDGER.actorStatus(KU).available);
    flag('rin_saved',false);flag('rin_gone',false); // decided later this year, by the chapter on the coast road
    if(o.saved){
      S.arc.f.obitoSaved=1;
      if(o.fought){WLEDGER.setFlag('world.bridge_rescue',true);if(S.quests&&S.quests.flags)S.quests.flags['world.bridge_rescue']=true;}
      [OB,RI].forEach(function(id){if(WLEDGER.actorStatus(id).state!=='dead')stSave(id);}); // with Obito home, nobody needs Rin to break him
    }
    if(o.lost){
      var n=S.npc&&S.npc[OB];S.passed=S.passed||{};
      if(n&&n.mt)S.passed[OB]=S.passed[OB]||{name:CHAR[OB].name,how:n.mt.how,y:61,rel:n.rel,cause:'believed dead at Kannabi Bridge'};
      if((n&&n.rel||0)>=40){S.happiness=clamp(S.happiness-12,0,100);S.trauma=(S.trauma||0)+15;}
      WLEDGER.setStatus(OB,'missing',{until:79,why:'Believed dead since Kannabi Bridge',lost:1});
    }}

  /* ---- roles: the player's life decides where they stand ---- */
  function role(X){
    var kids=X.up(OB)&&X.up(KA),tie=[OB,KA,RI,MI].some(function(id){return stTeam(id)||X.bond(id)>=25;});
    if(X.rank<2)return 'child';
    if(S.rank==='kage'||X.post('council')||X.post('jonin_cmdr')||X.post('anbu_cmdr'))return 'commander';
    if(kids&&S.age>=9&&S.age<=18&&X.rank<=4&&(tie||X.rank>=3||S.clan==='clan_uchiha'||S.clan==='clan_hatake'))return 'squad';
    if(X.post('med_head')||X.skill('medic')&&X.rank<5)return 'medic';
    return X.rank>=3?'bridge':'courier';}
  function is(){var a=Array.prototype.slice.call(arguments);return function(X){return a.indexOf(X.f.role)>=0?'':'This is somebody else’s post.';};}
  function field(X){return X.f.role==='child'?'You are in the village, two days away.':'';}
  function prep(X){return ['call','signal','decoy','marked','united','read','roof','freed','kakko','doubt'].filter(function(k){return X.f[k];}).length;}
  function gate(X){var p=prep(X);return p>=3?'':'You would only be under it with him. You need three advantages in this cave and have '+p;}
  function add(X,k){X.f[k]=1;X.add('cave',12);X.pts(3);}
  function crush(X){ // the roof comes down on the one who went back
    if(X.f.crushed||X.f.saved||!X.up(OB))return;
    X.f.crushed=1;X.m.cave=0;
    X.say(X.up(KA)?'The cave comes down. Obito throws Kakashi clear of the last stone and is under it himself.':'The cave comes down. Obito throws '+girl(X)+' clear of the last stone and is under it himself.','bad');}
  function rescue(X,mem){X.f.saved=1;X.m.cave=0;X.pts(10);X.relate(OB,{friendship:30,trust:40,loyalty:25,respect:15},mem);if(X.up(KA))X.relate(KA,{friendship:15,trust:25,respect:20},mem);if(X.up(RI))X.relate(RI,{friendship:15,trust:20},mem);}
  function drop(X){X.m.bridge=0;X.add('front',20);}

  var BLADE={id:'kunai',who:MI,t:'“Give me one of those blades too.”',stat:'intelligence',dc:function(X){return X.bond(MI)>=50||stSensei(MI)?0:42;},
    ok:function(X){X.f.kunai=1;X.pts(2);X.relate(MI,{trust:5},'He gave you a marked blade before Kannabi.');return 'He looks at you for a moment, then slides a second three-pronged kunai out of his sleeve. “If this one flies, I come. But know what I leave behind when I do. There are fifty of them out there, and one of me.”';},
    bad:function(X){X.pts(1);return '“One is enough for a squad that stays together,” he says. He says it kindly, and it is still a no.';}};

  CRISIS.register({
    id:'kannabi',title:'🌉 Kannabi Bridge',village:LEAF,year:61,len:12,honor:'Veteran of Kannabi',met:'Kannabi Bridge',
    logStart:'🌉 One bridge feeds Iwa’s whole army. Konoha is sending three children to cut it.',
    clock:function(t){return CLOCK[t]||CLOCK[12];},
    words:{open:'Begin',log:'The two days so far',late:'It was decided before you arrived.',aidLog:function(X){return X.f.role==='child'?'You run errands for whoever looks busiest. It is better than listening to the gate.':X.f.taken&&X.f.role!=='commander'&&X.f.role!=='medic'?'You keep watch, carry water, and count the hours by the smoke.':'You make yourself useful: water, maps, somebody else’s boots.';}},
    phases:[{from:0,n:'Across the border',x:'The squads meet at the edge of the Land of Grass. The bridge is two days in.'},
      {from:3,n:'Behind the lines',x:'No fires bigger than a hand. Somewhere ahead, carts are crossing the bridge.'},
      {from:5,n:'One is missing',x:'A red flare hung over the forest before dawn. The bridge is one way. The cave is the other.'},
      {from:9,n:'What is left',x:'The forest has gone quiet. The bridge still has to be answered for.'}],
    meters:{front:{n:'The front holds',v:70,good:1},bridge:{n:'Iwa’s bridge',v:100},cave:{n:'Roof of the cave',v:100,good:1,hide:function(X){return !X.f.taken||X.f.crushed||X.f.saved||!X.up(OB);}}},
    check:check,

    begin:function(X){X.f.role=role(X);WLEDGER.setFlag('kannabi.open',true);X.f.gift=X.up(MI)?1:0;
      X.say(X.up(OB)?'Everybody is at the meeting point except Obito Uchiha.':'The squads gather at the edge of the tall grass.');},

    intro:function(X){
      var team=[KA,OB,RI].filter(X.up).map(function(id){return X.name(id).split(' ')[0];}),t=team.length?team.join(team.length>2?', ':' and ').replace(/, (\w+)$/,' and $1'):'A squad nobody has heard of';
      return 'Everything Iwa eats, wears and throws crosses one bridge in the Land of Grass. Konoha means to take it away. '+t+(team.length===1?' goes':' go')+' in behind the lines, '+(X.up(MI)?'while Minato Namikaze makes enough noise at the front for a hundred people.':'and nobody in particular is left to hold the front.')+'\n\n'+
        ({squad:'You are the fourth name on the order. You are roughly the same age as the others, which should worry somebody.',
          bridge:'You lead a second squad to the bridge itself, in case the first one does not arrive.',
          courier:'You carry the pouch between the front and the forest. Nobody notices couriers. That is the whole job.',
          medic:'You run the tent behind the front, where the war comes in on stretchers.',
          commander:'You command the front. You will spend these two days deciding who runs where, and then waiting to hear if they did.',
          child:'You are at home in the village, which is where children are meant to be. Someone should tell the war.'}[X.f.role])+
        '\n\nTwo days, twelve moments. The bridge and the people on the way to it will not always be in the same direction.';},

    actors:[
      {id:KA,n:'Kakashi',doing:function(X){var t=X.A.t,f=X.f;return t<3?'One day into being a jōnin':!f.taken?'On watch. He says he prefers it':t<7&&!f.united?'Walking toward the bridge, slowly':t<9&&!f.crushed&&!f.saved?'In the cave, on his blind side':f.crushed?'Carrying somebody else’s eye':'Counting heads, twice';}},
      {id:OB,n:'Obito',doing:function(X){var t=X.A.t,f=X.f;return t<1?'Late':!f.taken?'Trying to look like someone who was on time':f.saved?'Alive, loudly':f.crushed?'Under the stone':'Going back for '+girl(X);}},
      {id:RI,n:'Rin',doing:function(X){var f=X.f;return !f.taken?'Counting bandages':f.freed||f.saved||f.crushed?'Working with both hands':'A prisoner in the cave';}},
      {id:MI,n:'Minato',doing:function(X){var t=X.A.t;return t<2?'Walking with his team as far as he is allowed':X.f.mi?'With what is left of his team':X.f.free?'Running':'At the front, being fifty places at once';}},
      {id:KU,n:'Kushina',doing:function(){return 'In Konoha, peeling radishes nobody asked for';}}],

    tick:function(t,X){
      var f=X.f,kids=X.up(OB),k=X.up(KA);
      if(X.m.bridge>0)X.add('front',f.line?-2:-4);
      if(t===0&&kids)X.say('Obito arrives out of breath, with leaves in his hair and a story about an old woman and a cart.');
      if(t===1)X.say('Iwa’s scouts know that somebody has crossed the border. They do not know yet how short he is.');
      if(t===2)X.say(X.up(MI)?'Minato turns off toward the front. '+(k?'Kakashi keeps the marked kunai where he can reach it.':'He looks back once.'):'Nobody turns off toward the front, because nobody is left to send there.');
      if(t===3)X.say('The carts on the bridge do not stop at dusk.');
      if(t===4&&(kids||k)){
        f.taken=1;X.say('A red flare over the forest. Two Iwa jōnin stepped out of empty air, took '+girl(X)+' and stepped back into it.'+(f.marked?' One of them is bleeding.':''),'bad');}
      if(t===5&&f.taken){
        if(!kids)X.say('Kakashi reads his orders again, folds them, and goes the other way.');
        else if(f.united)X.say('Obito and Kakashi run for the cave together, not talking, in step.');
        else X.say(k?'Obito goes after her alone. Kakashi goes on toward the bridge.':'Obito goes after her without waiting for anyone.');}
      if(t===6&&f.taken&&kids&&k&&!f.saved&&!f.crushed){
        f.eye=1;X.say((f.united?'':'Kakashi turns round and gets there with a moment to spare. ')+'A blade nobody can see takes his left eye. Then Obito’s own eyes turn red, and he sees the man holding it. The man has time to look surprised.','bad');}
      if(f.taken)X.add('cave',t===4?-10:t===5?-15:t===6?-25:-30);
      if(t===7&&f.early||t===8){
        if(kids&&f.taken&&!f.saved&&!f.crushed){
          var odds=(f.free?0.45:0)+(f.squad2?0.12:0);
          if(X.up(MI)&&f.free&&X.roll()<odds){rescue(X,'You sent Minato to the cave in time.');X.say('Something yellow goes through the falling stone. When it stops, Minato is on one knee outside with Obito’s collar in his fist.','good');}
          else if(!f.free&&f.squad2&&X.roll()<odds){rescue(X,'The squad you sent dug him out.');X.say('The reserve squad reaches the cave as it goes. Four of them hold one stone for as long as it takes to pull a boy out from under it.','good');}
          else crush(X);}
        else if(!kids&&f.taken&&t===8){f.back=1;X.say('Kakashi walks out of the forest with the medic on his back. Behind him a cave falls in on nobody.');}}
      if(t===9){
        if(X.up(MI)){f.mi=1;X.say(f.crushed?'Minato comes out of the air beside Kakashi’s kunai. He counts, and gets the wrong number.':'Minato comes out of the air beside his team. The Iwa relief squads find him there.');}
        else if(f.crushed)X.say('Nobody comes. '+[KA,RI].filter(X.up).map(function(i){return X.name(i).split(' ')[0];}).join(' and ')+' walk out of the forest on foot, holding each other up.','bad');}
      if(t===10&&X.m.bridge>0){
        if(f.charges){drop(X);X.say('Your charges go off one after another, like somebody closing a row of doors. The bridge sits down in the river.');}
        else if(X.up(MI)&&X.m.front>25){drop(X);X.say('Minato'+(k?' and Kakashi':'')+' take the bridge at dusk. Nobody on it is a match for people in that mood.');}
        else X.say(X.up(MI)?'Minato is called back to a front that is breaking. The bridge is still standing.':'There is nobody left to send to the bridge. The carts roll on.','bad');}},
    over:function(){return false;},

    routes:[
      /* ===== the fourth member of the squad ===== */
      {id:'border',i:'🌾',t:'Walk with Team Minato',place:'The edge of the tall grass',at:'grass',from:0,to:4,secret:1,why:is('squad'),stages:[
        {x:function(X){return 'The grass comes up to your ribs. Kakashi Hatake stands on a tree stump with his hands in his pockets, trying to look as if he has been a jōnin for longer than a day.'+(X.up(RI)?' Rin Nohara is tying a ribbon around something flat.':'')+(knows(X,KA)?'':' “You’re the fourth,” he tells you, and seems to feel that covers it.')+' “He’s late,” he says. He does not say who.';},ch:[
          {id:'cover',free:1,t:'“He stopped to help somebody. He always does.”',ok:function(X){good(X,OB,6,5,'You stuck up for him before he arrived.');return '“It is remarkable,” says Kakashi, “how many old women live along his routes.” Four minutes later Obito falls out of the grass with his goggles crooked, holding a turnip. “She made me take it,” he says.';}},
          {id:'leave',free:1,t:'“Then we go without him.”',ok:function(X){good(X,KA,5,4);good(X,OB,-2);return 'Kakashi looks pleased to find another adult. “I heard that,” says the grass. Obito climbs out of it, scarlet, with a turnip under one arm.';}},
          {id:'sleep',free:1,t:'“Congratulations on the promotion. Have you slept?”',ok:function(X){good(X,KA,4,6,'You asked if he had slept.');return '“Four hours. It is sufficient.” '+(X.up(RI)?'“It is not sufficient,” says Rin, without looking up from her ribbon.':'It does not look sufficient.')+' Then Obito arrives, talking before he is in sight.';}}]},
        {x:function(X){return 'There are presents, because it is not every day that somebody makes jōnin at twelve. '+(X.up(MI)?'Minato gives Kakashi a heavy kunai with three points and a mark burnt into the grip. “Throw it, and I’ll be there.” ':'')+(X.up(RI)?'Rin gives him a field medical kit, with the ribbon. ':'')+'Then everybody looks at Obito, whose ears slowly turn red.';},ch:[
          {id:'lend',free:1,t:'Slip him your spare whetstone behind your back',ok:function(X){X.f.lent=1;good(X,OB,8,10,'You saved him from turning up without a present.');good(X,KA,2);return '“From both of us,” says Obito, much too loudly. Kakashi turns the stone over. “It has your initials on it,” he tells you. He keeps it, though.';}},
          {id:'say',free:1,t:'“You forgot. Just say it, it’s quicker.”',ok:function(X){good(X,OB,3,3);good(X,KA,3);return '“My present,” Obito announces, “is that I won’t argue with you all day.” “It expires at noon,” says Kakashi. It does not last that long.';}},
          {id:'rice',free:1,t:'Give Kakashi your last rice ball',ok:function(X){good(X,KA,7,4,'You gave him your last rice ball when he made jōnin.');return 'He thanks you with terrible formality and puts it away. Later you see him eat it, facing a tree.';}}]},
        {x:function(X){return chief(X)+' squats and draws in the dirt. A line, a river, a small square. “One bridge. I’ll be up here,” '+(X.up(MI)?'he says, tapping the line, “being as loud as I can, so that nobody thinks to look at you.”':'he says, tapping the line, without much hope.')+' Then: “Questions? I would rather have them now.”';},ch:[
          BLADE,
          {id:'taken',t:'“What do we do if one of us is taken?”',ok:function(X){X.f.asked=1;X.pts(2);good(X,OB,3,4);return 'Nobody laughs. “That would be Kakashi’s decision,” he says at last. “It is what the rank means.” “That isn’t an answer,” says Obito. “No,” he agrees. “It isn’t.”';}},
          {id:'foe',t:'“Who guards it? How do they fight?”',ok:function(X){X.f.hint=1;X.pts(2);return '“Earth users. They would sooner drop a hill on you than fight you on top of it. If you are ever under a roof with one of them,” he says, “look up.”';}}]},
        {x:'A mile inside the border Kakashi raises a fist. There is one Iwa scout by the stream, and then, as he sees you, there are twenty. Blue light starts to spit in Kakashi’s palm. It sounds like birds.',ch:[
          {id:'fight',t:'Find the real one and take him down',fight:{name:'Iwa scout',tier:'C',lv:22,title:'🪨 Twenty scouts, one shadow'},ok:function(X){X.f.map=1;X.pts(4);good(X,KA,3,3);return 'Nineteen of him fall apart into gravel. The twentieth is carrying a map case, and now you are.';},bad:function(X){X.wound(12);X.pts(1);return 'You pick the wrong one eleven times. '+(X.up(MI)?'Minato picks the right one once, and helps you up.':'The rest of the squad settles it without you.');}},
          {id:'case',t:'Ignore the fight and go for his map case',stat:'speed',dc:32,ok:function(X){X.f.map=1;X.pts(4);good(X,OB,3,3);return 'You come up out of the stream behind him with the strap in your teeth. Obito laughs so hard that he misses.';},bad:function(X){X.pts(1);X.wound(8);return 'He sees you in the water. You keep your head and lose a boot.';}},
          {id:'birds',t:'Catch Kakashi’s wrist. “It isn’t finished. You said so yourself.”',stat:'willpower',dc:36,ok:function(X){X.f.birds=1;X.pts(3);X.relate(KA,{trust:10,respect:8},'You stopped him from using a technique that would have got him killed.');return 'The birds stop. He is furious for about nine steps. “I can’t see to the sides when I use it,” he says then, to nobody. “It is a flaw.” It is the first thing he has told you that was not an order.';},bad:function(X){X.pts(1);X.wound(8);return 'The spark jumps to your sleeve. He goes anyway, and comes back with a cut he did not see coming.';}}]},
        {x:function(X){return (X.up(MI)?'Minato’s road turns off here. He walks a little way with you and Obito first, out of Kakashi’s hearing.':X.up(RI)?'At the next stream Rin waits until Kakashi has gone ahead.':'An old guide walks beside you and Obito until Kakashi is out of hearing.')+' “You know the name White Fang,” you are told. “That was his father. He gave up a mission to bring his friends home. The village blamed him. So did the friends. He could not carry it.” Obito has stopped kicking stones.';},ch:[
          {id:'why',t:'“Why are you telling us now?”',ok:function(X){X.f.fang=1;X.pts(2);good(X,MI,3,5);return '“Because tomorrow it may be Kakashi who has to choose, and I would like somebody beside him who knows what it costs him.”';}},
          {id:'wall',t:'“He uses the rules like a wall.”',ok:function(X){X.f.fang=1;X.pts(2);good(X,MI,5,3);return '“He built it the week after the funeral. It is a very good wall. Be patient about finding the door.”';}},
          {id:'obito',t:'Say nothing, and see what Obito does',ok:function(X){X.f.fang=1;X.pts(2);good(X,OB,6,8,'You were there when he learned who Kakashi’s father was.');return 'He is quiet for so long that you check on him. “I called him a rule book with hair,” he says. And then, a good while later: “I’d have liked his dad.”';}}]}]},

      {id:'camp',i:'🔥',t:'Make camp',place:'A hollow behind Iwa’s lines',at:'grass',from:3,to:5,secret:1,why:is('squad'),stages:[
        {x:'The fire is allowed to be as big as a hand. Obito cannot sit still. He has polished his goggles, dropped them, and polished them again.',ch:[
          {id:'goggles',free:1,t:'“Do those actually do anything?”',ok:function(X){good(X,OB,6,3,'You asked about his goggles.');return '“They keep my eyes safe. My clan’s eyes are sort of the whole point.” He looks at the fire. “Mine haven’t done it yet. The red. Everyone is being really nice about it, which is the worst part.”';}},
          {id:'hat',free:1,t:'“Why do you want to be Hokage?”',ok:function(X){good(X,OB,6,5,'You asked him why, and listened to the whole answer.');return 'You expect a speech. “So that nobody gets left out,” he says. “If you’re Hokage, everybody is on your team. They have to be.” He hears himself, goes red and offers you half a turnip.';}},
          {id:'looks',free:1,who:RI,t:'“You look at Rin quite a lot.”',why:function(X){return S.age>18?'That would be an odd thing for you to say':'';},ok:function(X){good(X,OB,7,4,'You noticed about Rin, and did not tell.');return 'He drops his rice in the fire. “I look at everybody! I’ve got goggles! It’s what they’re for!” Rin asks from across the hollow what all the shouting is about. You say it was a moth. He owes you for ever.';}}]},
        {x:'There is an hour before it is your turn to sleep. Kakashi has taken the first watch and is sitting with his back very straight.',ch:[
          {id:'map',t:'Copy the scout’s map and send it to the front by bird',why:function(X){return X.f.map?'':'You have no map to send';},ok:function(X){X.add('front',20);X.pts(4);if(X.up(MI))X.relate(MI,{trust:8},'Your map reached him before the attack did.');return 'Every Iwa position within ten miles, in your worst handwriting. The bird is back by midnight with one line: “Best letter I’ve had all week.”';}},
          {id:'watch',t:'Sit down next to Kakashi and share the watch',ok:function(X){X.f.close=1;X.pts(3);X.relate(KA,{friendship:10,trust:12},'You sat the watch with him before Kannabi.');return X.f.fang?'You do not mention his father. Neither does he. After an hour he says, “They told you.” “Yes.” “Hm,” he says. And then, much later, “He made terrible soup.”':'You talk about nothing. Knots. Dogs. He likes dogs. Around midnight he forgets to sit up straight.';}},
          {id:'left',t:'Drill with Obito: he never guards his left',ok:function(X){X.f.call=1;X.pts(3);X.relate(OB,{friendship:8,trust:10,respect:6},'You drilled him until he turned at your voice.');return 'You shout “left!” and he is too slow. You do it forty times. The forty-first time he has turned before you finish the word. “Ha!” he says, and walks into a tree.';}}]},
        {x:function(X){return 'Your watch, the last one. '+(X.up(RI)?'Rin is awake and gives you half her blanket. ':'')+'It is a while before you notice that the crickets have stopped.';},ch:[
          {id:'sense',t:'Reach out and feel for what is wrong',why:function(X){return X.skill('sense')?'':'Needs a sensory technique or eye bloodline';},ok:function(X){add(X,'marked');return 'Two of them, and one is standing where your eyes tell you there is a bush. You throw at the bush. The bush swears.';}},
          {id:'throw',t:'Throw at the place where it is too quiet',stat:'perception',dc:52,ok:function(X){add(X,'marked');return 'Your kunai stops in the empty air, and the empty air bleeds.';},bad:function(X){X.wound(12);X.pts(1);return 'You throw at the wrong silence. Something hits you behind the ear, and it is not a cricket.';}},
          {id:'rin',who:RI,t:'Talk to Rin until the light comes',ok:function(X){X.f.word=1;X.pts(2);X.relate(RI,{friendship:12,trust:12},'You talked until morning, the night she was taken.');return '“If anything happens to me,” she says, “don’t let those two be alone with each other. They’ll say something true and never forgive it.” You promise. She gets up to fetch water.';}}]}]},

      {id:'argue',i:'⚡',t:'Stop the two of them from tearing this in half',place:'The empty camp',at:'grass',from:5,to:7,secret:1,why:function(X){return is('squad')(X)||(X.f.taken?'':'Nothing has happened yet.');},stages:[
        {x:function(X){return she(X)+'’s blanket is still warm. Kakashi rolls up the map. “We go on to the bridge.” Obito has not moved. “Say that again,” he says. “Say it with '+(X.up(RI)?'her name':'her')+' in it.”';},ch:[
          {id:'hear',free:1,t:'“Let him finish, Obito. Kakashi, why?”',ok:function(X){good(X,KA,3,6);return '“If that bridge stands another week, a thousand people will die whom none of us has met. She knows that. She would say so.” His voice is perfectly even. The map is upside down.';}},
          {id:'him',free:1,t:'“Obito is right.”',ok:function(X){good(X,OB,6,6);X.f.lean=1;return '“Of course he is right,” Kakashi snaps. “That is not the same as being allowed.” It is the loudest you have ever heard him.';}},
          {id:'other',free:1,t:'“Kakashi is right.”',ok:function(X){good(X,OB,-5,-6);good(X,KA,3,3);return 'Obito looks at you as if you had taken off a mask. “Fine,” he says. “Then you two can explain it to her.”';}}]},
        {x:'They are an arm’s length apart. One of them is about to hit the other, or to cry, and neither would survive the embarrassment. You get one sentence.',ch:[
          {id:'father',final:1,excl:'side',t:'“Your father turned back. Was he wrong?”',why:function(X){return X.f.fang?'':'You do not know enough about him to say it';},stat:'willpower',dc:function(X){return 56-(X.f.asked?8:0)-(X.f.close?15:0)-(X.f.word?10:0);},
            ok:function(X){add(X,'united');X.relate(KA,{trust:15,respect:15},'You asked him if his father had been wrong.');X.relate(OB,{trust:10},'You got Kakashi to turn round.');return 'Nobody breathes. Kakashi puts the map away very carefully, like something that could go off. “No,” he says. Then: “Two hours. Then the bridge.” Obito is already running.';},
            bad:function(X){X.pts(1);X.relate(KA,{resentment:6,trust:-4});return '“Do not,” says Kakashi, “talk about my father.” He goes east. Obito goes west. You are left standing between them with your sentence.';}},
          {id:'dusk',final:1,excl:'side',t:'“The bridge will still be there at dusk. She won’t.”',stat:'intelligence',dc:function(X){return 58-(X.f.asked?10:0)-(X.f.close?12:0)-(X.f.word?10:0);},
            ok:function(X){add(X,'united');good(X,KA,4,10,'You gave him a reason he could use.');return 'You watch him check it for mistakes. He wants there to be none. “Dusk,” he says. “It could be done by dusk.” It is the first plan he has ever made backwards.';},
            bad:function(X){X.pts(1);return '“That is a guess,” says Kakashi. It is. Obito does not wait for the end of the discussion.';}},
          {id:'go',final:1,excl:'side',t:'Say nothing. Pick up your pack and go with Obito',ok:function(X){X.pts(2);X.relate(OB,{friendship:12,trust:15,loyalty:10},'You went with him without a word.');return 'Kakashi does not order you to stop. You hear him not doing it. “A rule that leaves her there isn’t one I can use,” Obito tells him over his shoulder, and then the grass closes behind you both.';}},
          {id:'east',final:1,excl:'side',t:'Go on to the bridge with Kakashi',ok:function(X){X.f.tags=1;X.pts(2);X.relate(KA,{friendship:6,trust:10},'You walked east with him, for an hour.');good(X,OB,-4,-6);return 'For an hour he does not say a word. Then he stops on the path. “My father would have turned round at the first tree,” he says. He puts the bundle of explosive tags in your arms. “Can you do the bridge without me?” He is gone before you answer.';}}]}]},

      /* ===== the cave: open to anybody in the field who gets there ===== */
      {id:'cave',i:'🕳️',t:'Go after the prisoner',place:'A cave in the western woods',at:'grass',from:5,to:9,secret:1,
        why:function(X){return field(X)||(X.f.role==='commander'&&!X.skill('space')?'The front is yours to hold. You would never reach it in time.':!X.f.taken?'Nobody has been taken.':X.f.crushed||X.f.saved?'There is no cave any more.':!X.up(OB)?'Kakashi has gone alone and left no trail.':'');},stages:[
        {x:function(X){return 'A crack in the rock behind a curtain of roots. Obito is crouched in front of it'+(X.f.united?' with Kakashi next to him, shoulder to shoulder, by accident':'')+'. '+(X.f.role==='squad'?'':knows(X,OB)?'“You came!” he whispers, much too loudly. ':'“Are you the rescue?” he whispers. “I thought I was the rescue.” ')+'Two sets of footprints go in. A third stops in the middle of the clearing, and there is nobody standing in it.';},ch:[
          {id:'sense',t:'Close your eyes and look for him that way',why:function(X){return X.skill('sense')?'':'Needs a sensory technique or eye bloodline';},ok:function(X){add(X,'read');return 'He is holding his breath four steps to your right. You point, and Obito’s fire makes a very surprised outline.';}},
          {id:'grass',t:'Watch the grass instead of the air',stat:'perception',dc:50,ok:function(X){add(X,'read');good(X,OB,4,6);return 'The dew is missing in a line, and the line is moving. “Left!” you shout. '+(X.f.call?'Obito has turned before you finish the word.':'Obito gets most of the way round.')+' The blade takes a lock of his hair and nothing else.';},bad:function(X){X.wound(18);X.pts(1);return 'You are watching the wrong grass. It feels like a cold ruler laid across your ribs.';}},
          {id:'calm',t:'Take Obito by the shoulders. “Breathe first. Then her.”',ok:function(X){X.pts(2);X.relate(OB,{friendship:8,trust:12},'You made him breathe before he went in.');return 'He breathes. He pushes the goggles up and wipes his face with a dirty sleeve. “They leak,” he says. “The goggles.” You agree that they are terrible goggles.';}}]},
        {x:function(X){return (X.up(RI)?'Rin sits':'The medic sits')+' against a pillar with her eyes open and nobody behind them. A very large man has both palms flat on the wall, as if he were taking its pulse. “Children,” says Kakkō of Iwa. He sounds more tired than angry. “They always send children. Go home.”'+(X.f.eye?' Obito’s eyes are red now, and he cannot stop looking at things.':'');},ch:[
          {id:'duel',t:'Get his hands off that wall',fight:{name:'Kakkō of Iwa',tier:'A',adj:2,lv:56,title:'🪨 The man who listens to stone'},ok:function(X){add(X,'kakko');X.pts(3);return 'He goes down on one knee, surprised, like a man missing a stair. One hand is broken. He looks at the other one, and then at the wall.';},bad:function(X){X.wound(22);X.pts(2);return 'It is like fighting a landslide with manners. He puts you down next to the prisoner, almost gently.';}},
          {id:'roof',t:'Look up',stat:'intelligence',dc:function(X){return X.f.hint?42:56;},ok:function(X){add(X,'roof');return 'There is one pillar he never turns his back on. If that goes, everything goes, and it will go from left to right. You know now where not to be.';},bad:function(X){X.pts(1);return 'It is dark, and it is a roof. That is as far as you get.';}},
          {id:'wake',t:'Break the illusion on the prisoner',stat:'genjutsu',dc:function(X){return X.skill('medic')?24:44;},ok:function(X){add(X,'freed');if(X.up(RI))X.relate(RI,{friendship:10,trust:15},'You were the first thing she saw in the cave.');return she(X)+' blinks, sees you, sees the roof, and is on her feet before you can explain. “Untie me later,” she says. “Which way is out?”';},bad:function(X){X.pts(1);return 'You get as far as her name. Whoever built this lock did not want it picked in a hurry.';}},
          {id:'talk',t:'“You don’t want to do this. You’ve got some at home.”',stat:'willpower',dc:54,ok:function(X){add(X,'doubt');return 'His hands come off the wall by the width of a finger. “Two,” he says. “Girls.” He is going to do it anyway, and all three of you know it. But he is going to be slow.';},bad:function(X){X.pts(1);return '“So had the man before you,” says Kakkō.';}}]},
        {x:function(X){return '“Then nobody goes home,” says Kakkō, and leans on the wall with everything he has left. The whole hill groans. You run. '+(X.up(KA)&&X.f.eye?'Kakashi is running on the left, on the side he can no longer see, and a stone the size of a fist puts him on the ground.':X.up(KA)?'Kakashi looks back at the wrong moment, and a stone the size of a fist puts him on the ground.':she(X)+' trips on her own rope and goes down.')+' Obito is almost in the daylight. He turns round.';},ch:[
          {id:'grab',final:1,t:'Go back for the one who went back',why:gate,stat:'speed',dc:function(X){return 84-prep(X)*9;},ok:function(X){X.wound(20);rescue(X,'You went back into the cave for him.');return 'You hit him at the waist, and he is holding somebody’s sleeve, and somebody else has your ankle. All of you come out of the hill in one knot. Then there is no hole for you to have come out of. “Ow,” says Obito, underneath. It is the best word you have ever heard.';},bad:function(X){X.wound(25);X.pts(3);crush(X);return 'You are one step short. You will always know exactly how long that step was.';}},
          {id:'arch',final:1,t:'Hold the roof up with your own jutsu',why:function(X){return X.skill('earth')?gate(X):'Needs an earth technique';},stat:'ninjutsu',dc:function(X){return 82-prep(X)*9;},ok:function(X){X.wound(15);rescue(X,'You held up a hill so that he could walk out from under it.');return 'You do not lift it. Nobody could. You only ask it to wait. It waits for four breaths. On the fourth, Obito drags the last of them past you, and then drags you.';},bad:function(X){X.wound(25);X.pts(3);crush(X);return 'Your arch holds for three breaths. He needed four.';}},
          {id:'throw',final:1,who:MI,t:'Throw Minato’s kunai past the falling stone',why:function(X){return !X.f.kunai?'You have no marked blade':prep(X)<1?'There is no gap you know of to throw it through':X.m.front<50?'He would feel it and look at the line in front of him, and the line would break (front 50% or more)':'';},stat:'speed',dc:34,ok:function(X){X.add('front',-10);rescue(X,'You threw the kunai, and Minato was there.');X.relate(MI,{friendship:12,trust:25,respect:15},'You threw it in time.');return 'It goes in under the last pillar, end over end, and it does not land. A hand catches it. Then all of you are lying in wet grass a long way from the hill, and Minato is counting heads aloud. He gets to the right number, and counts again.';},bad:function(X){X.pts(3);crush(X);return 'It strikes a falling stone and turns. He comes all the same, to the wrong side of the rock, and you hear him find that out.';}},
          {id:'fold',final:1,t:'Fold the space between you and him',why:function(X){return X.skill('space')?gate(X):'Needs a space-time technique';},stat:'chakra_reserve',dc:function(X){return 74-prep(X)*9;},ok:function(X){X.wound(15);rescue(X,'You pulled him out of the middle of a falling hill.');return 'For a moment you are holding him and a great deal of rock, and you have to choose what to bring. You bring the right one.';},bad:function(X){X.wound(20);X.pts(3);crush(X);return 'You arrive with your hands closed on his jacket. Only his jacket.';}},
          {id:'out',final:1,t:'Get the others out. He is shouting at you to',ok:function(X){X.f.out=1;X.pts(3);crush(X);return 'You do what he tells you, because somebody has to, and you hate it all the way to the light. Behind you he gives the one on the ground a shove that would have pleased any sensei.';}}]}]},

      {id:'stone',i:'🪨',t:'Stay with Obito',place:'What used to be a cave',at:'grass',from:7,to:11,secret:1,
        why:function(X){return X.f.crushed&&!X.f.saved&&X.A.cur==='cave'||X.f.stone&&!X.f.saved?'':'You are not there.';},stages:[
        {x:function(X){return 'The dust takes a long time to come down. Half of Obito is under a stone that nobody here can lift. The other half is trying to be funny about it. '+(X.up(KA)?'“You still haven’t said thank you,” he tells Kakashi. “Don’t. It’d be weird.”':'“Did you see that?” he says. “That was really cool. Tell people it was cool.”');},ch:[
          {id:'lift',free:1,t:'Try to lift it anyway',ok:function(X){X.f.stone=1;good(X,OB,6,8);return 'You all try. You try the way people push at a locked door they already know is locked. “Stop,” says Obito. “You’ll hurt your back. You’ll be a ninja with a bad back.”';}},
          {id:'hand',free:1,t:'Take the hand you can reach',ok:function(X){X.f.stone=1;good(X,OB,8,10);return 'It holds on much harder than you expected. Neither of you mentions it.';}},
          {id:'time',free:1,t:'“You were on time.”',ok:function(X){X.f.stone=1;good(X,OB,10,8);return 'It takes him a moment. Then he laughs, and it hurts him, and he goes on laughing. “Once,” he says. “Tell everybody.”';}}]},
        {x:function(X){return X.up(KA)?'“I never got you a present,” Obito says to Kakashi. “For making jōnin. And you’ve got a hole where an eye goes. And I’ve got one going spare, so.” '+(X.up(RI)?'Rin understands before the rest of you. She goes white, and then she opens the ribboned kit. ':'Nobody understands, and then everybody does. ')+'“It’s a really good one,” he says. “It just started working.”':'He is quiet for a while. “I only just got them,” he says. He means his eyes. “I saw everything, just for a minute. Even the leaves.”';},ch:[
          {id:'lamp',free:1,t:'Hold the light steady',ok:function(X){X.pts(2);if(X.up(RI))X.relate(RI,{trust:12,respect:6},'You held the lamp for her.');return X.up(KA)?(X.up(RI)?'Rin’s hands do not shake until it is over. ':'You do what the kit says, line by line. ')+'You look at the lamp and not at anything else. When Kakashi opens the eye it is crying, and the other one is not.':'You hold it until he says that it is nice, and that you can put it down now.';}},
          {id:'take',free:1,who:KA,t:'“Take it, Kakashi. You know he’ll only sulk.”',ok:function(X){X.pts(1);good(X,OB,5,5);X.relate(KA,{trust:8},'You told him to take the eye.');return '“I will,” says Obito. “For ever. I’ll haunt him.” Kakashi says something you cannot hear. It is the first time you have seen Obito with nothing to say back.';}},
          {id:'turn',free:1,t:'Look away, and keep watch',ok:function(X){X.pts(1);return 'You face the trees. Behind you people you know are speaking very quietly and very politely, the way people do when there is no time left to be anything else.';}}]},
        {x:'The hill is still moving. There are voices in the wood, a lot of them, and none of them are yours. “Go on,” says Obito. “I mean it. I’m not doing all this twice.”',ch:[
          {id:'dig',final:1,t:'Refuse. Stop the bleeding and dig him out',why:function(X){return !X.skill('medic')?'Needs a healing technique':!X.up(MI)?'There is nobody to hold off the voices in the wood':prep(X)<2?'You do not know how this rock lies (2 advantages needed)':'';},stat:'intelligence',dc:function(X){return 94-prep(X)*8;},ok:function(X){X.f.maimed=1;rescue(X,'You refused to leave him under the stone.');return 'You work with your cheek on the rock and your arm in it to the shoulder. There is a yellow light in the wood, and the voices stop. When Minato lifts, you pull. You do not get all of him. You get Obito.';},bad:function(X){X.pts(4);X.wound(20);return 'You have hold of him, and then the hill shrugs, and you have not. It takes two people to carry you away.';}},
          {id:'promise',final:1,t:'“Tell me what to look after.”',ok:function(X){X.f.promise=1;X.pts(3);return '“Him,” says Obito at once, and nods at the wrong tree. “Whatever he says. And '+girl(X)+'. And there’s an old lady on the east road.” He thinks. “That’s all. Isn’t that funny? It’s not a long list.” You promise all of it.';}},
          {id:'goggles',final:1,t:'Take the goggles he is holding out',ok:function(X){X.f.goggles=1;X.pts(3);return 'One of the lenses is broken. “Don’t give them to a museum,” he says. “Give them to somebody who’s late.”';}},
          {id:'last',final:1,t:'Stay until there is no more time at all',ok:function(X){X.wound(18);X.pts(3);return 'The others have to pull you out by the belt. The last thing you hear from inside is Obito, telling the roof that it is late.';}}]}]},

      /* ===== the second squad ===== */
      {id:'second',i:'🥾',t:'Meet the other squad at the fork',place:'The fork in the grass road',at:'span',from:0,to:4,secret:1,why:is('bridge'),stages:[
        {x:function(X){return X.up(KA)?'Two squads share a cold breakfast. A very small jōnin salutes you. “'+(X.rank>=5?'You are senior to me':'You have more field years than I do')+',” says Kakashi Hatake, “but the order gives me the approach.” He waits, chin up, to be laughed at.':'Two squads share a cold breakfast. The other one is short of a captain, and trying not to look at the empty place.';},ch:[
          {id:'back',free:1,t:'“Then it’s yours. Where do you want us?”',ok:function(X){good(X,KA,8,10,'You took his order without smiling.');return 'His shoulders come down by a finger’s width. “East bank. By dusk.” He has it all worked out. It is a good plan. You tell him so, and he does not know what to do with his face.';}},
          {id:'eat',free:1,t:'“It’s your approach. Eat something first.”',ok:function(X){good(X,KA,5,5);good(X,RI,4,3);return '“I am not—” he begins, and somebody puts a rice ball in his hand. He looks at it as if it were a trap. Then he eats it.';}},
          {id:'late',free:1,who:OB,t:'“Is that one yours, too?”',ok:function(X){good(X,OB,4,2);return 'A boy in orange goggles is running down the road with somebody’s shopping. '+(X.up(KA)?'“No,” says Kakashi. “Yes,” says the boy, arriving. ':'')+'“Obito Uchiha! Sorry! There was a lady!”';}}]},
        {x:function(X){return X.up(OB)?'Obito falls in beside you while the packs are loaded. '+(knows(X,OB)?'“Hey. Can I ask you something and you won’t tell Kakashi?”':'“You’re old,” he says. “I mean experienced.”')+' He walks three steps. “Are you ever scared?”':'One of your own squad falls in beside you. She has never been this far from home. “Are you ever scared?” she asks.';},ch:[
          {id:'yes',free:1,t:'“Every single time.”',ok:function(X){good(X,OB,7,8,'You told him that you are always scared too.');return 'The relief is so plain that you nearly laugh. “Oh, good,” he says. “I thought it was a thing you were meant to be done with.”';}},
          {id:'paper',free:1,t:'“Of the enemy, no. Of the reports, yes.”',ok:function(X){good(X,OB,6,3);return 'He laughs out loud, in enemy country, and claps both hands over his mouth.';}},
          {id:'who',free:1,t:'“Not for myself. For whoever is walking next to me.”',ok:function(X){good(X,OB,6,10,'You told him whom you are scared for.');return 'He looks sideways at the rest of his team. “Yeah,” he says. “That’s the one.”';}}]},
        {x:'The two squads will be out of sight of each other for a day and a half. This is the moment to agree on something.',ch:[
          {id:'signal',t:'“If you’re in trouble, send up red. I’ll come.”',ok:function(X){add(X,'signal');X.f.asked=1;good(X,OB,5,8);return X.up(KA)?'“That would endanger the bridge,” says Kakashi. “Yes,” you say. He writes it down. You notice that he underlines it.':'They write it down, all of them, on the backs of their hands.';}},
          {id:'noise',t:'“We’ll make noise on the east road. Nobody will look for you.”',ok:function(X){X.add('front',12);X.pts(3);return 'By noon half of Iwa’s patrols are looking for a very large, very clumsy army that consists of four people and some pots.';}},
          BLADE]},
        {x:function(X){return X.up(MI)?'Minato is about to turn off for the front. He watches his team argue about whose turn it is to carry the rope. “Do me a favour,” he says to you.':'The two squads split at the river. Nobody has a speech ready.';},ch:[
          {id:'which',who:MI,t:'“You want me to look after them. Which one most?”',ok:function(X){X.pts(2);X.relate(MI,{friendship:8,trust:12},'He asked you to keep an eye on his team.');return '“The one who thinks he doesn’t need it,” says Minato. You both look at all three of them.';}},
          {id:'race',t:'Get moving. The more time at the bridge, the better',ok:function(X){X.f.shift=1;X.pts(2);return 'You reach the ridge before the noon bell, and learn when the noon bell is.';}},
          {id:'foe',t:'Ask who guards the woods to the west',ok:function(X){X.f.hint=1;X.pts(2);return 'Two names, both jōnin. One you will not see. The other brings down roofs. “If you meet that one indoors,” you are told, “look up.”';}}]}]},

      {id:'span',i:'🌉',t:'Work on the bridge',place:'Kannabi Bridge',at:'span',from:3,to:12,
        why:function(X){return field(X)||(X.m.bridge<=0?'The bridge is in the river.':X.f.role==='commander'?'Your place is at the front.':X.f.role==='squad'&&!X.f.tags&&!X.f.saved&&!X.f.crushed?'Your squad goes to the bridge together, or not at all.':'');},stages:[
        {x:'It is bigger than the drawing. Carts stand nose to tail: rice, boots, roofing nails. There are forty guards, and a boy with a tray who sells them tea.',ch:[
          {id:'count',t:'Lie in the reeds and learn the watch by heart',stat:'perception',dc:34,ok:function(X){X.f.shift=1;X.pts(3);return 'They change at the bell. For ninety heartbeats everybody looks at the new sergeant and nobody looks at the river.';},bad:function(X){X.pts(1);return 'You count forty guards three times and get three numbers.';}},
          {id:'beams',t:'Climb in under the roadway',stat:'speed',dc:42,ok:function(X){X.f.shift=1;X.add('bridge',-20);X.pts(4);return 'Hand over hand, with the carts rumbling above your fingers. You find where the old timber carries the new stone.';},bad:function(X){X.wound(10);X.pts(1);return 'You drop a kunai into the river. It makes a sound like a dropped kunai.';}},
          {id:'tea',t:'Put on a carter’s hat and buy some tea',ok:function(X){X.f.shift=1;X.f.boy=1;X.pts(2);return 'It is terrible tea. “They change at the bell,” says the boy. “And they never look down. None of them can swim.” He is about eight. He wants to know if you have any sweets.';}}]},
        {x:'You have enough paper to turn a bridge into weather. Now it has to be in the right places.',ch:[
          {id:'set',t:'Set the tags during the change of guard',stat:'intelligence',dc:function(X){return X.f.shift?36:50;},ok:function(X){X.f.charges=1;X.add('bridge',-30);X.pts(5);return 'Four on the old timber, two on the keystone, and one more for luck. Your hands smell of glue and river.';},bad:function(X){X.f.charges=1;X.add('bridge',-15);X.wound(14);X.pts(3);return 'It takes twice as long as the bell gives you. You do the last ones with a spear going into the wood beside your head.';}},
          {id:'foot',t:'Loosen the footings with earth jutsu',why:function(X){return X.skill('earth')?'':'Needs an earth technique';},ok:function(X){X.f.charges=1;X.add('bridge',-50);X.pts(6);return 'The river bed remembers that it used to be mud. You remind it a little more.';}},
          {id:'draw',t:'Draw the captain of the guard away and beat him',fight:{name:'Captain of the bridge guard',tier:'B',adj:4,lv:44,title:'🌉 The east bank'},ok:function(X){X.f.charges=1;X.add('bridge',-30);X.pts(5);return 'While he is looking for his helmet, the others hang the last tag.';},bad:function(X){X.f.charges=1;X.add('bridge',-10);X.wound(18);X.pts(2);return 'You lose, which takes long enough. Behind him somebody has hung the last tag.';}}]},
        {x:function(X){return 'Everything is in place. The boy with the tea is on the bridge again. '+(X.f.taken&&!X.f.crushed&&!X.f.saved&&X.up(OB)?'Over the western woods the smoke of a red flare has not blown away yet. If the bridge goes now, every Iwa squad between here and there will come running back through those woods.':'In the south you can hear the front, like furniture being moved in another house.');},ch:[
          {id:'blow',final:1,excl:'bridge',t:'Blow it now',ok:function(X){if(X.f.taken&&!X.f.crushed&&!X.f.saved)X.f.early=1;drop(X);X.pts(6);return 'The middle of the bridge lifts, politely, like a hat. Then it is gone. In the south the noise falters for the first time in two days.'+(X.f.early?' In the west you see birds go up over the trees, all at once.':'');}},
          {id:'boy',final:1,excl:'bridge',t:'Get the boy and the carters off it first, then blow it',stat:'speed',dc:42,ok:function(X){if(X.f.taken&&!X.f.crushed&&!X.f.saved)X.f.early=1;X.f.clean=1;drop(X);X.pts(8);return 'You run down the middle of the enemy’s bridge shouting “Flood!” Nobody there can swim. When it goes up there is nothing on it but tea.';},bad:function(X){if(X.f.taken&&!X.f.crushed&&!X.f.saved)X.f.early=1;X.f.clean=1;drop(X);X.wound(24);X.pts(6);return 'You throw the boy off the end of the bridge, and the bridge throws you after him. You both land in the reeds. He has lost his tray and is extremely angry.';}},
          {id:'wait',final:1,excl:'bridge',t:'Leave it ready and wait until dusk',ok:function(X){X.f.later=1;X.pts(3);return 'Another two hundred carts. You count them, because you have decided to be somebody who counts them. The match stays in your sleeve until dusk.';}}]}]},

      /* ===== the courier ===== */
      {id:'pouch',i:'✉️',t:'Carry the pouch to the front',place:'The field post',at:'road',from:0,to:5,secret:1,why:is('courier'),stages:[
        {x:function(X){return X.up(MI)?'Minato Namikaze reads the first letter standing up and laughs, once, like a hiccup. “It’s from '+(X.up(KU)?'Kushina':'my landlady')+'. It’s marked urgent.” He turns it round. It says: EAT VEGETABLES.':'The clerk at the field post gives you a pouch, a hat and a look. “If you’re stopped,” he says, “you’re a boring person.”';},ch:[
          {id:'reply',free:1,t:'“Is there a reply?”',ok:function(X){good(X,MI,6,4,'You carried his letters.');return X.up(MI)?'He thinks about it with the same face he uses for maps. “Tell her I had a radish.” He has not had a radish.':'“The reply is don’t die,” says the clerk. “Standard form.”';}},
          {id:'team',free:1,t:'“Are those three really going in alone?”',ok:function(X){good(X,MI,4,6);return X.up(MI)?'He folds the letter smaller than it needs to be. “They’re better than I was,” he says. “I keep telling myself that. It’s true, and it doesn’t help.”':'“You’d rather it was you?” says the clerk. You find that you do not know.';}},
          {id:'hat',free:1,t:'Practise being a boring person',ok:function(){return 'You stand differently. You breathe through your mouth. “That’s very good,” says the clerk, unsettled.';}}]},
        {x:function(X){return X.up(OB)?'On the east road a boy in goggles is pushing an old woman’s cart uphill. He is going the wrong way, and he should have been at the border an hour ago. “You didn’t see me,” says Obito Uchiha, between breaths.':'On the east road an old woman’s cart is stuck halfway up the hill. “There’s usually a boy,” she says, looking down the empty road.';},ch:[
          {id:'push',t:'Put your shoulder to the cart',ok:function(X){X.pts(2);good(X,OB,10,8,'You pushed the cart with him.');return X.up(OB)?'It goes up twice as fast with two. “You’re all right,” says Obito, and is off down the road like something thrown. The old woman gives you his turnip.':'She pays you with a turnip and a long story about the boy.';}},
          {id:'swap',t:'“Go. I’ll finish this.”',ok:function(X){X.pts(3);X.f.boost=1;X.add('front',3);good(X,OB,8,12,'You finished his good deed so that he could be on time.');return X.up(OB)?'He stares at you. “Nobody ever says that,” he says. He is only a little late to the border.'+(X.up(KA)?' Kakashi asks who he is and what he has done with Obito.':''):'You finish it. It takes until noon. She tells you about the boy the whole way.';}},
          {id:'past',t:'Walk past. You have a pouch to deliver',ok:function(X){X.f.fast=1;X.pts(1);return 'You are a boring person with a job to do. You can hear the wheels squeak for a long time.';}}]},
        {x:'The last mile to the front is being watched from three sides, and the pouch holds tomorrow’s orders.',ch:[
          {id:'run',t:'Straight through, as fast as you can',stat:'speed',dc:function(X){return X.f.fast?28:36;},ok:function(X){X.add('front',18);X.pts(4);good(X,MI,3,6);return 'You arrive before the noise you were making. The whole left flank moves a hundred steps to the right, and an hour later a hill falls on the place where it was.';},bad:function(X){X.add('front',6);X.wound(16);X.pts(2);return 'You arrive with the pouch and with somebody’s wire round your leg.';}},
          {id:'ditch',t:'Crawl along the ditch',ok:function(X){X.add('front',10);X.pts(3);return 'It takes three hours. You learn more about frogs than you ever wanted to.';}}]}]},

      {id:'trail',i:'👣',t:'Look for the squad that missed its signal',place:'The empty camp',at:'road',from:5,to:8,secret:1,why:function(X){return is('courier')(X)||(X.f.taken?'':'They have not missed it yet.');},stages:[
        {x:function(X){return 'Four blankets, and three of them folded. A medical pouch lies in the grass with a broken strap. You are the only person within five miles who knows that '+girl(X)+' is gone, and you are holding a bag of letters.';},ch:[
          {id:'minato',who:MI,t:'Run back and tell Minato',stat:'speed',dc:46,ok:function(X){X.pts(5);var ok=X.m.front>=50;if(ok)X.f.free=1;X.add('front',ok?-12:0);X.relate(MI,{trust:15,respect:8},'You brought him the news from the camp.');return ok?'He listens to four words of it. He looks at the line, and the line is holding. “How long ago?” he says, and you are talking to an empty tent.':'He listens. Then he looks at the line behind you, and you watch him do the sum. “If I go now, there is no front,” he says. You have never seen anybody hate arithmetic so much.';},bad:function(X){X.pts(2);X.wound(10);return 'You run until you cannot feel your feet. By the time you have found him, the smoke over the woods has changed colour.';}},
          {id:'track',t:'Follow the tracks into the woods',stat:'perception',dc:36,ok:function(X){add(X,'signal');return 'One of them walks heavily and the other one walks hardly at all. They lead west, to a crack in the rock. You leave a letter on every tenth tree, so that somebody can find you.';},bad:function(X){X.pts(1);return 'The tracks go into a stream and do not come out. You choose a side of it, and it is the wrong one.';}},
          {id:'flares',t:'Fire every flare you have, in every direction',ok:function(X){add(X,'decoy');return 'Six flares, four colours. For the next hour every Iwa patrol in the woods is running toward somewhere else.';}}]}]},

      /* ===== the medic ===== */
      {id:'ward',i:'🩺',t:'Run the field tent',place:'Behind the front',at:'front',from:0,to:9,secret:1,why:is('medic'),stages:[
        {x:function(X){return X.up(RI)?'Rin Nohara has stopped at your tent to fill her kit. She counts bandages twice, takes one more, and puts it back. “Kakashi will say that he’s fine,” she tells you. “Obito will say that he’s dying. You just have to swap them round.”':'A new assistant is filling a field kit. He has packed four kinds of ointment and no bandages.';},ch:[
          {id:'pack',free:1,t:'Put the extra roll back in her bag',ok:function(X){good(X,RI,7,8,'You gave her the extra bandages.');return X.up(RI)?'“That’s yours,” she says. “It’s for the third time he says he’s fine.” She laughs, and signs for it. She has very neat handwriting.':'“Oh,” says the assistant, looking at the bandages. “Yes.”';}},
          {id:'teach',free:1,t:'Show her how to work with her eyes on something else',ok:function(X){good(X,RI,6,6,'You taught her to trust her hands.');return '“Look at his face. Your hands know the way.” You make '+(X.up(RI)?'Rin':'him')+' tie the same knot twenty times while telling you about breakfast. The twentieth is perfect.';}},
          {id:'ask',free:1,t:'“Who looks after you?”',ok:function(X){good(X,RI,8,10,'You asked who looks after her.');return X.up(RI)?'She opens her mouth and nothing comes out. “That’s a mean question,” she says at last. She is smiling, more or less.':'“My mother,” says the assistant. He looks at the front. “Used to.”';}}]},
        {x:'The first stretchers come in with the noon sun behind them. There are eleven, and you have four tables.',ch:[
          {id:'heal',t:'Work on all of them, one hand each if you must',why:function(X){return X.skill('medic')?'':'Needs a healing technique';},ok:function(X){X.add('front',12);X.pts(4);return 'Nine of them walk back to the line by evening. You tell them not to. They tell you not to stand there swaying.';}},
          {id:'sort',t:'Choose who goes first',stat:'intelligence',dc:32,ok:function(X){X.add('front',9);X.pts(3);return 'You are fast, and you are right, and you will not think about it until you are at least fifty.';},bad:function(X){X.add('front',4);X.pts(1);return 'You change your mind twice. That is once more than one of them had time for.';}}]},
        {x:'A prisoner, an Iwa boy with a crushed foot. The guards have left him till last. “It was our own man,” he says through his teeth. “He pulled the tunnel down with us still in it. Kakkō. He always does.”',ch:[
          {id:'treat',t:'Set the foot. Ask him how Kakkō does it',ok:function(X){add(X,'roof');X.f.hint=1;return 'He talks because it hurts, and because nobody has asked him anything in days. “There’s always one pillar. He never turns his back on it.” You write it down and send it to whoever is out there. He asks what your name is. You tell him.';}},
          {id:'line',t:'Your own wounded first. Then him',ok:function(X){X.add('front',6);X.pts(2);return 'It is the correct order. He watches you follow it. When you reach him he has stopped talking, but he lets you set the foot.';}}]},
        {x:'Something has gone wrong in the forest. A red flare, somebody says. One of theirs is a medic. Your kit is packed. You do not remember packing it.',ch:[
          {id:'go',t:'Take the kit and go toward the smoke',ok:function(X){add(X,'signal');return 'You leave the tent to the assistant, who has bandages now. The path into the woods is easy to find. Everybody else is running the other way.';}},
          {id:'stay',t:'Stay. The next stretcher is already here',ok:function(X){X.add('front',10);X.pts(3);return 'You stay. Somebody’s brother lives because you did. You never find out what was at the other end of the smoke, and then you do.';}}]}]},

      {id:'eye',i:'👁️',t:'See to Kakashi’s eye',place:'The field tent',at:'front',from:9,to:12,secret:1,why:function(X){return is('medic')(X)||(X.up(KA)&&X.f.eye?'':'Nobody has asked for you.');},stages:[
        {x:function(X){return 'Kakashi sits on a crate and refuses to lie down. '+(X.f.saved?'“He insisted,” he says. The new eye is red, and does not match, and is trying to look at everything at once.':'The new eye is red. It belongs to somebody else and it will not stop crying. The old one is quite dry.')+(X.up(RI)?' Rin stands next to him with her hands held away from her sides, as if they were wet.':'');},ch:[
          {id:'work',t:'Check her work. Tell them exactly how good it is',ok:function(X){X.pts(3);good(X,RI,8,12,'You told her how good her work was.');good(X,KA,3,5);return '“This is the best join I have ever seen,” you say, “and it was done in the dirt.” Nobody answers. But '+(X.up(RI)?'Rin':'Kakashi')+' sits down at last, all at once, like a dropped coat.';}},
          {id:'cloth',t:'Show him how to cover it, so that it can rest',ok:function(X){X.pts(3);X.relate(KA,{friendship:6,trust:10},'You showed him how to cover the eye.');return 'It takes all of his strength to keep it open and it will not close on its own. You pull his headband down at a slant. “Like this,” you say. “For now.” It looks as if it had always been there.';}},
          {id:'sit',t:'Send everyone else out, and sit down',ok:function(X){X.pts(2);X.relate(KA,{friendship:8,trust:14},'You sent everyone out of the tent.');return X.f.saved?'“I was going to leave her there,” he says after a while. You let him say it. It is the kind of thing that has to be said to somebody who is not in a stretcher next door.':'He says nothing for one hour and ten minutes. Then he says, “I was going to be on time for once.” You think he has got it backwards. Then you see that he has not.';}}]}]},

      /* ===== the commander ===== */
      {id:'tent',i:'🗺️',t:'Settle the plan with Minato',place:'The command tent',at:'front',from:0,to:4,secret:1,why:is('commander'),stages:[
        {x:function(X){return X.up(MI)?'Minato is looking at the map as if it owed him money. “I would like to tell you that it’s a good plan,” he says. “It’s a short plan.” Three small flags stand on the far side of the river. The names on them are in his handwriting.':'An aide has put three small flags on the far side of the river. Nobody has been told who will make the noise at the front.';},ch:[
          {id:'why',free:1,t:'“Why them?”',ok:function(X){good(X,MI,4,8);return X.up(MI)?'“Because nobody looks for children behind the lines.” He hears it after he has said it. “I didn’t say it was a reason I was proud of.”':'“They were the ones left,” says the aide.';}},
          {id:'me',free:1,t:'“Send me instead.”',ok:function(X){good(X,MI,8,8,'You offered to go in place of his team.');return X.up(MI)?'“They know your face. They’d have a hill on you before lunch.” He moves one of the flags by the width of a grain of rice. “Thank you for asking, though. Nobody else has.”':'The aide pretends not to have heard, out of kindness.';}},
          {id:'boy',free:1,who:KA,t:'“Kakashi has been a jōnin for a day.”',ok:function(X){good(X,MI,3,5);return '“He has been a jōnin since he was seven,” '+(X.up(MI)?'says Minato':'says the aide')+'. “It took the paperwork this long to notice. That isn’t a compliment.”';}}]},
        {x:function(X){return 'They come in to report before they leave, in a line, in order of height.'+(X.up(KA)?' Kakashi salutes.':'')+(X.up(OB)?' Obito salutes with the wrong hand and then with both.':'')+' They are waiting for a speech.';},ch:[
          {id:'order',t:'“Come back. That’s an order, and it outranks the bridge.”',ok:function(X){X.f.asked=1;X.pts(3);good(X,OB,8,8,'You ordered him to come back.');good(X,KA,2,6);good(X,MI,4,6);return X.up(KA)&&X.up(OB)?'Kakashi starts to say something about priorities. Obito steps on his foot. “Yes!” says Obito. “We can do that one!”':'They look at each other. It is not the speech they were expecting.';}},
          {id:'war',t:'Tell them honestly what the bridge is worth',ok:function(X){X.pts(2);good(X,KA,6,8,'You told him the numbers.');return 'You give them the numbers. A month of war, more or less; so many hundred names. '+(X.up(KA)?'Kakashi nods as if you had handed him something heavy and he had been expecting the weight.':'Nobody asks a question.');}},
          {id:'food',t:'Give them your lunch',ok:function(X){X.pts(1);[OB,KA,RI].forEach(function(id){good(X,id,5,3);});return 'It is a very good lunch. It is the only order that day that all of them follow at once.';}}]},
        {x:'You have one unit that is not already doing two jobs. Where does it go?',ch:[
          {id:'dig',t:'Into the ground in front of the river',excl:'unit',ok:function(X){X.f.line=1;X.add('front',8);X.pts(3);return 'It is dull, wet and correct. You will lose fewer people than you expected, and nobody will ever write a song about it.';}},
          {id:'spare',t:'Nowhere. Keep the fastest four awake and packed',excl:'unit',ok:function(X){X.f.reserve=1;X.pts(3);return 'They sit outside your tent with their sandals on, playing cards. They look at you every time you come out.';}},
          {id:'feint',t:'Up the east road with every drum you own',excl:'unit',ok:function(X){X.add('front',14);X.pts(3);return 'By noon Iwa has moved six hundred people to meet a brass band.';}}]}]},

      {id:'line',i:'⚔️',t:'Hold the line',place:'The river front',at:'front',from:3,to:9,secret:1,why:is('commander'),stages:[
        {x:'They come up out of the ground, fifty of them, on the side where the ground was supposed to be too wet.',ch:[
          {id:'lead',t:'Meet their commander yourself',fight:{name:'Iwa battalion commander',tier:'A',adj:6,lv:66,title:'⚔️ The river front'},ok:function(X){X.f.relief=1;X.add('front',18);X.pts(7);good(X,MI,5,10);return 'When he falls, the rest of them stop to look. That is all your line needs. '+(X.up(MI)?'Minato arrives from three places at once and finds nothing left to do.':'Somebody starts to cheer, and is told to be quiet.');},bad:function(X){X.wound(24);X.add('front',4);X.pts(3);return 'You are carried back past people who were carried back by you last week. The line bends. It does not break.';}},
          {id:'wall',t:'Close the ground under their feet',why:function(X){return X.skill('earth')?'':'Needs an earth technique';},ok:function(X){X.f.relief=1;X.add('front',14);X.pts(5);return 'Iwa thinks that earth is a thing that only listens to Iwa. It is a very bad moment to find out.';}},
          {id:'move',t:'Give them the first trench and shut the second one behind them',stat:'intelligence',dc:46,ok:function(X){X.add('front',14);X.pts(5);return 'They are so pleased with the first trench. You let them have it for a full minute.';},bad:function(X){X.add('front',3);X.pts(2);return 'The signal goes out late. The second trench shuts on some of your own.';}}]}]},

      {id:'runner',i:'🏃',t:'Answer the runner',place:'The command tent',at:'front',from:5,to:8,secret:1,why:function(X){return is('commander')(X)||(X.f.taken?'':'There is no news yet.');},stages:[
        {x:function(X){return 'The runner is about fourteen. “Red flare, west woods. They’ve got '+(X.up(RI)?'Rin Nohara':'the medic')+'.” '+(X.up(MI)?'Minato is standing in the entrance. He has heard. He does not ask you for anything. He looks at the line, and then at you, and waits.':'Nobody in the tent says anything. They are all looking at you.');},ch:[
          {id:'go',who:MI,t:'“Go. I have your half of the line.”',excl:'answer',why:function(X){return !X.f.relief?'You have not broken their attack. There is no half of the line to spare':'';},ok:function(X){X.f.free=1;X.add('front',-10);X.pts(5);X.relate(MI,{friendship:15,trust:25,loyalty:10},'You took his half of the line and told him to go.');return 'He is already not there. The flap of the tent moves, and that is all. You go outside and explain to four hundred people that they are now holding twice as much river.';}},
          {id:'four',t:'Send the four who are packed and ready',excl:'answer',why:function(X){return X.f.reserve?'':'You kept nobody back';},ok:function(X){X.f.squad2=1;X.pts(4);good(X,MI,5,10);return 'They leave the cards on the ground, face down. One of them asks you not to look at his hand.';}},
          {id:'hold',t:'“The bridge first. Nobody moves.”',excl:'answer',ok:function(X){X.f.cold=1;X.add('front',12);X.pts(2);good(X,MI,-4,-6);return X.up(MI)?'Minato says, “Understood.” He says it very correctly. You were right, by several hundred lives, and he will agree with you about it whenever you ask, for ever.':'The runner says, “Yes,” and then does not leave. “She set my arm once,” he says. Then he leaves.';}}]}]},

      /* ===== at home ===== */
      {id:'gate',i:'🏮',t:'Watch them leave',place:'The village gate',at:'village',from:0,to:4,secret:1,why:is('child'),stages:[
        {x:function(X){return X.up(OB)?'A boy in orange goggles is running down the main street in the wrong direction, one sandal on. '+(knows(X,OB)?'It is Obito. It is always Obito.':'He nearly runs you over. “Sorry! Obito Uchiha! Future Hokage! Which way is the gate?”'):'The gate is open early. People stand about with nothing in their hands, looking at the road.';},ch:[
          {id:'point',free:1,who:OB,t:'Point at the enormous gate behind him',ok:function(X){good(X,OB,6,3,'You showed him the gate.');return '“I knew that,” he says. He salutes you. Nobody has ever saluted you before.';}},
          {id:'whistle',free:1,who:OB,t:'Give him your whistle, for luck',ok:function(X){X.f.whistle=1;good(X,OB,10,10,'You lent him your whistle.');return 'He takes it seriously. That is what you remember afterwards. He hangs it round his neck, under the collar, where it will not rattle. “I’ll bring it back,” he says. “That’s a promise. I’m really good at those. It’s times I’m bad at.”';}},
          {id:'real',free:1,t:'“Are you going to the real war?”',ok:function(X){good(X,OB,5,4);return X.up(OB)?'He stops putting on his sandal. “Yeah,” he says. For a moment he looks about your age. “But I’m going with my friends. So.”':'“Go home, little one,” says a guard. He gives you a sweet. That is how you know that it is bad.';}}]},
        {x:function(X){return X.up(GU)?'A boy in green is walking round the gatepost on his hands. This is his forty-first time. “'+(X.up(KA)?'Kakashi left without accepting my challenge!':'Everyone has left without accepting my challenge!')+'” he explains, upside down. “I shall be warmed up for the return!”':'The dust on the road settles. Two chūnin close one half of the gate, and leave the other half open.';},ch:[
          {id:'join',t:'Join in',ok:function(X){X.pts(2);good(X,GU,10,6,'You walked round the gatepost with him.');return 'You manage two steps and a wall. “Splendid!” says '+(X.up(GU)?'Guy':'the guard')+'. You do it all morning. As long as somebody is counting, nobody has to look at the road.';}},
          {id:'back',t:'“What if they don’t come back?”',ok:function(X){X.pts(1);good(X,GU,6,8,'You asked him the question everybody was avoiding.');return X.up(GU)?'He comes down off his hands. He thinks about it properly, which is more than the grown-ups did. “Then I will need to be strong for two,” he says. “It is best to begin early.”':'The chūnin look at each other. “Then you’ll hear a bell,” says the older one.';}}]}]},

      {id:'kitchen',i:'🍱',t:'Help pack food for the front',place:'A kitchen full of radishes',at:'village',from:2,to:11,secret:1,why:is('child'),stages:[
        {x:function(X){return X.up(KU)?'A red-haired woman is attacking a radish. “I’m not worried,” says Kushina Uzumaki. Nobody had asked. “I’ve got nineteen of these to do. I hate radishes. He hates radishes. Sit down, ya know.”':'The Academy kitchen has been turned into a packing line. Every lunch box in the village is on the table.';},ch:[
          {id:'peel',free:1,t:'Take a knife and start peeling',ok:function(X){good(X,KU,8,6,'You peeled radishes with her during Kannabi.');return X.up(KU)?'She watches your hands. “Who taught you to hold a knife?” she says. “A butcher?” But she moves up, and now there are two of you not being worried.':'You are given a small knife and a large pile.';}},
          {id:'who',free:1,t:'“Who are you not worried about?”',ok:function(X){good(X,KU,8,8,'You asked whom she was not worried about.');return X.up(KU)?'The knife stops. “A big idiot with yellow hair,” she says, “and three little ones he brought home like cats.” She points the radish at you. “You didn’t see me say that.”':'“Everyone,” says the teacher.';}}]},
        {x:'There are two hundred boxes, and a cart that leaves in an hour.',ch:[
          {id:'pack',t:'Pack until your fingers are orange',ok:function(X){X.add('front',5);X.pts(3);return 'Rice, radish, rice. You are fast. The cart leaves full, and somebody at the front has a hot lunch in the rain.';}},
          {id:'note',t:'Put a note in one of them',ok:function(X){X.f.note=1;X.add('front',3);X.pts(3);return 'It says: DON’T BE LATE. You draw goggles on it, so that it finds the right person. It is the best you can do from here.';}}]},
        {x:function(X){return X.f.crushed||X.f.saved?'A messenger hawk goes over the roof, very low, toward the Hokage’s tower. '+(X.up(KU)?'Kushina watches it all the way in.':'The whole kitchen has stopped to look.'):'Then there is nothing left to pack. That is the worst part. '+(X.up(KU)?'Kushina scrubs a pan that is already clean.':'Somebody washes the same cup four times.');},ch:[
          {id:'sit',t:'Stay and keep her company',ok:function(X){X.pts(2);good(X,KU,10,10,'You waited with her.');return X.up(KU)?'She tells you how she once hit a boy with a bucket for laughing at her hair. It is a long story, with a second bucket. By the end of it, it is dark, and neither of you has looked at the door for nearly an hour.':'You all sit on the floor together. Nobody is sent home.';}},
          {id:'gate',t:'Go and stand at the gate',ok:function(X){X.f.stood=1;X.pts(2);return 'You are the first one there. After a while there are a lot of you.';}}]}]},

      /* ===== afterwards: everybody ===== */
      {id:'home',i:'🌙',t:'Be there when they come back',place:'The road home',at:'*',from:10,to:12,why:function(X){return X.up(KA)||X.up(RI)||X.up(MI)||X.f.saved?'':'Nobody is coming back along this road.';},stages:[
        {x:function(X){
          var w=X.f.whistle?(X.f.saved?' Obito finds you in the crowd and holds up a whistle. “Told you!” he yells.':X.f.crushed&&X.up(KA)?' He stops in front of you and holds out a whistle. “He said that he would bring it back,” he says.':''):'';
          if(X.f.saved)return 'You hear them before you see them. Obito is on a stretcher, telling the bearers how to carry it. '+(X.up(KA)?'Kakashi walks next to him with a bandage over one eye. “You are supposed to be unconscious,” he says. “You’re supposed to be grateful,” says Obito.':'“Mind the corners!” he says. There are no corners.')+w;
          if(X.f.crushed)return X.up(KA)?'Kakashi walks at the back, where nobody can see which way he keeps turning his head. There is a bandage over his left eye. “There is an old woman on the east road,” he says to nobody. “He used to carry her shopping. Somebody will have to tell her.”'+w:'They come back slowly, with one person fewer than they left with, and leave a gap in the line where he would be.';
          return 'They come back tired, dirty and complete. It hardly ever happens, and nobody quite knows how to stand.';},ch:[
          {id:'walk',t:function(X){return X.f.saved?'Walk alongside and let them bicker':'“I’ll come with you.”';},ok:function(X){X.pts(2);if(X.f.saved){good(X,OB,8,6);good(X,KA,5,6);return 'It lasts all the way to the hospital: who saved whom, who was late, who cried. Nobody mentions that '+(X.up(KA)?'Kakashi has not let go of the side of the stretcher once.':'nobody has let go of the stretcher.');}
            if(X.f.crushed){X.f.told=1;good(X,KA,12,14,'You went with him to tell the old woman.');return 'She listens to '+(X.up(KA)?'him':'you')+' with her hands in her apron. Then she goes inside and comes back with a turnip, because she had one ready for the boy. '+(X.up(KA)?'Kakashi carries it all the way home.':'You carry it all the way home.');}
            return 'You do not say much. It is a good kind of not much.';}},
          {id:'plain',who:KA,t:'“You don’t have to hold your face like that.”',ok:function(X){X.pts(2);X.relate(KA,{friendship:6,trust:12},'You told him that he did not have to hold his face like that.');return X.f.crushed&&!X.f.saved?'“I don’t know what happens if I stop,” he says. It is a perfectly practical answer. You stay where you are until it gets dark, in case it happens.':'“This is my face,” says Kakashi. But the corner of the mask moves.';}},
          {id:'bow',t:'Stand aside and bow as they pass',ok:function(X){X.pts(1);if(X.up(MI))X.relate(MI,{respect:5});return 'Others see you do it. By the time the last of them goes by, the whole street has its head down, and it is very quiet.';}}]},
        {x:function(X){return X.up(RI)?(X.f.crushed&&!X.f.saved?'Rin is washing her hands at the horse trough. They are clean. They have been clean for some time. “I took it out,” she says, “and I put it in, and I did it right. It’s the best thing I’ve ever done.” She looks at you. “Isn’t that horrible?”':'Rin has found somewhere to sit at last. “I was only going to fetch water,” she says, and starts to laugh, and cannot stop.'):X.up(MI)?'Minato is the last one through the gate. He stands there for a moment with his hand on the post, like somebody who has forgotten what he came for.':'The gate closes. Somebody ought to say something, and nobody does.';},ch:[
          {id:'stay',t:'Turn off the water. Stay with them',ok:function(X){X.pts(2);if(X.up(RI))X.relate(RI,{friendship:14,trust:16},'You turned off the water and stayed.');else good(X,MI,8,10,'You stayed at the gate with him.');return X.up(RI)?'You give her your sleeve, because there is no towel. She holds on to it for longer than it takes to dry two hands.':'You stand there too. After a time that seems to be enough.';}},
          {id:'say',t:function(X){return X.f.crushed&&!X.f.saved?'“He asked you because he knew that you could.”':'“You’re home. That’s the whole report.”';},ok:function(X){X.pts(2);if(X.up(RI))X.relate(RI,{friendship:10,trust:12,respect:6},'You told her why he had asked her.');else good(X,MI,6,8);return X.f.crushed&&!X.f.saved?'It does not help. It is meant to be kept, and to help later.':'“Write it down like that,” somebody says. Somebody does.';}}]}]}
    ],

    resolve:function(X){
      var f=X.f,T=[],down=X.m.bridge<=0,saved=!!f.saved,lost=!!f.crushed&&!saved,k=X.up(KA),end,title;
      if(saved){end=down?'home':'friend';title=down?'🌉 Everybody came home':'🌉 The bridge or the boy';
        T.push('🌉 Obito Uchiha came home from Kannabi'+(f.maimed?' on a stretcher, with one good arm and a great deal to say.':' with a broken arm, four stitches and a great deal to say.')+(k&&f.eye?' He gave Kakashi one of his eyes anyway. “It’s for the promotion,” he told the doctors. “I forgot to get him something.”':''));}
      else if(lost){end=down?'stone':'stands';title=down?'🪨 The boy who was on time':'🪨 A name for nothing';
        T.push('🪨 Obito Uchiha did not come home. He went back for his friends, and the hill fell on him.'+(k?' He gave Kakashi his left eye first. It was a present, for the promotion.':'')+' They never found a body to bury, only a great many stones.');}
      else{end=down?'quiet':'stands';title=down?'🌉 The bridge is down':'🌉 The bridge still stands';T.push('🌉 The squad came home from the Land of Grass without the names it had been missing when it left.');}
      T.push(down?'🌉 Kannabi Bridge lies in the river. Without it Iwa’s army gets hungry, then slow, and then polite. By winter there are envoys.':'🌉 Kannabi Bridge still stands. The front eats another season before both sides run out of people who are willing to go. The peace, when it comes, is signed in a tent, and nobody shakes hands.');
      if(f.clean)T.push('🍵 There was nobody on the bridge when it fell. In the Land of Grass they tell a story about a madman who shouted “Flood!”');
      var low=X.m.front;
      if(low<=25){T.push('🕯️ The front nearly broke. The mason who cuts the names has taken on an apprentice.');S.trauma=(S.trauma||0)+10;}
      else if(low>=70)T.push('⚔️ The front held far better than anybody had planned for. A lot of people eat dinner that night who were not expected to.');
      if(f.cold&&lost)T.push('🗺️ You held the line, and you were right. '+(X.up(MI)?'Minato never says':'Nobody ever says')+' otherwise.');
      if(f.promise&&lost)T.push('🤝 You have a promise to keep. It is not a long list.');
      if(f.whistle&&lost&&k)T.push('🎐 Your whistle came back. It does not have a scratch on it.');
      if(f.promise)flag('promise');if(f.goggles)flag('goggles');
      settle({down:down,saved:saved,lost:lost,eye:f.eye&&k&&(saved||lost),fought:1});
      return {id:end,title:title,text:T};},
    after:later
  });
  function later(){if(manualNow())try{erYear();}catch(e){if(window.SL_DEBUG)throw e;}} // news and chapters of the year waited for the outcome
  function manualNow(){return !HEADLESS||!!window.SL_CRISIS_MANUAL;}

  /* ================= the other side of the river ================= */
  function hold(X){var f=X.f;return (f.cut?1:0)+(f.mud?1:0)+(f.held?2:0)+(f.reserve?1:0)+(f.found?1:0);}
  function soldier(X){return X.rank<2?'You are in the village, two days away.':'';}
  CRISIS.register({
    id:'kannabi_iwa',title:'🌉 The Kannabi watch',village:ROCK,year:61,len:9,honor:'Warden of Kannabi Bridge',met:'the watch at Kannabi Bridge',
    logStart:'🌉 Everything the army eats comes over one bridge. This week you are part of what keeps it standing.',
    clock:function(t){return CLOCK[t+2]||CLOCK[12];},
    words:{open:'Take your post',log:'The watch so far',late:'It was decided before you arrived.',aidLog:function(X){return X.rank<2?'You carry water, and listen.':'You stand your watch. The carts go by.';}},
    phases:[{from:0,n:'Nose to tail',x:'Carts, day and night. The scouts say that Konoha children have been seen in the tall grass.'},
      {from:3,n:'The prisoner',x:'Taiseki and Kakkō have taken a Leaf medic. They say that her friends will come for her.'},
      {from:6,n:'Yellow light',x:'The flee-on-sight order has a face, and it is on its way to the bridge.'}],
    meters:{carts:{n:'Supplies across',v:20,good:1},bridge:{n:'The bridge',v:100,good:1}},check:check,
    intro:function(X){return 'Kannabi is an ordinary bridge. It is wide and ugly, and it has fed the whole army for nine years. '+
      (S.rank==='kage'?'You have looked at it on maps so often that you see it when you close your eyes.':X.rank<2?'Your class writes letters to the soldiers who guard it. Yours begins: “Dear bridge.”':'You have been posted there. The tea is terrible, and nobody on the watch can swim.')+'\n\nNine moments. You cannot guard the bridge, the carts and your conscience all at once.';},
    begin:function(X){WLEDGER.setFlag('kannabi.open',true);X.say('Another two hundred carts before dark. The tea boy is already on his third tray.');},
    actors:[
      {id:ON,n:'Ōnoki',doing:function(X){return X.f.reserve?'Watching the reserve march, and his back':'Floating over a map, complaining about it';}},
      {id:MI,n:'Minato',doing:function(X){return X.A.t<6?'Somewhere at the front. Everywhere at the front':X.f.flash?'On the bridge':'Coming';}},
      {id:RI,n:'Rin',doing:function(X){return X.A.t<2?'Somewhere in the tall grass':X.f.released?'Gone':X.f.fell?'Free, and grieving':'A prisoner in the western cave';}}],
    tick:function(t,X){
      var f=X.f;X.add('carts',f.rush?11:7);
      if(t===1)X.say('A scout does not report. Then his map case does not, either.');
      if(t===2)X.say('Taiseki and Kakkō bring in '+(X.up(RI)?'a Leaf medic. She is about thirteen':'a Leaf medic')+'.');
      if(t===5){
        if(f.released)X.say('Two Leaf boys reach an empty cave, and meet '+girl(X)+' on the path. Kakkō brings the roof down on nobody.');
        else if(X.up(OB)){f.fell=1;X.say('The cave in the western woods is gone, and Taiseki and Kakkō with it. One of the Leaf children is under it as well.','bad');}
        else X.say('The cave in the western woods is gone, and Taiseki and Kakkō with it. The prisoner is not in it.','bad');}
      if(t===6){f.flash=X.up(MI)?1:0;X.say(f.flash?'There is a kunai with three points sticking out of the middle of the road. Nobody saw it arrive.':'There are Leaf shinobi under the bridge. Quite a lot of them.','bad');X.add('bridge',-25);}
      if(t===8){f.stood=hold(X)>=(X.up(MI)?3:1);if(!f.stood){X.m.bridge=0;X.say('The middle of the bridge lifts like a hat, and is gone.','bad');}else X.say('Smoke, splinters, a great deal of shouting. When it clears, the bridge is still there. So are you.','good');}},
    over:function(){return false;},
    routes:[
      {id:'post',i:'🍵',t:'Stand the watch',place:'Kannabi Bridge',at:'bridge',from:0,to:6,why:soldier,stages:[
        {x:'The boy with the tray pours without being asked. “You’re new,” he says. “The last one cried in his sleep.” He is about eight, and lives under the east arch with a dog.',ch:[
          {id:'pay',free:1,t:'Pay him double',ok:function(X){X.f.boy=1;S.ryo=Math.max(0,(S.ryo||0)-20);X.pts(1);return 'He bites the coin. “For that you get to know something,” he says. “Somebody bought tea yesterday who holds his cup like a Leaf.”';}},
          {id:'home',free:1,t:'“Where are your parents?”',ok:function(X){X.f.boy=1;return 'He shrugs up the road, and then down the road. It depends on the year. “I’ve got the bridge,” he says.';}},
          {id:'swim',free:1,t:'“Is it true that nobody here can swim?”',ok:function(){return '“I can,” says the boy, with scorn.';}}]},
        {x:'You have the middle watch. The carts are backed up to the hill, and nobody has looked under the bridge since spring.',ch:[
          {id:'under',t:'Climb down and look',stat:'perception',dc:function(X){return X.f.boy?28:38;},ok:function(X){X.f.found=1;X.pts(4);return 'There is chalk on the old timber: six small, neat crosses. Somebody has been choosing places. You wash them off, and draw six others.';},bad:function(X){X.pts(1);return 'Spiders. Quite large ones.';}},
          {id:'rush',t:'Get the carts moving, two abreast',ok:function(X){X.f.rush=1;X.add('carts',18);X.pts(3);return 'You shout until you have no voice left. By evening there is a gap on the hill where the queue used to be.';}},
          {id:'drill',t:'Drill the watch until they hate you',why:function(X){return X.rank>=3?'':'Needs Chūnin rank';},ok:function(X){X.f.drill=1;X.pts(3);return 'Who looks up, who looks down, who runs for the bell. They hate you by noon. By dusk they are good.';}}]},
        {x:'Night on the bridge. The old corporal next to you has been here for nine years. “I’ve worked it out,” he says. “Every bowl of rice at the front came past me. And every one of them that came back.”',ch:[
          {id:'worth',t:'“Was it worth it?”',ok:function(X){X.pts(2);X.f.corporal=1;return 'He gives it some thought. “The rice was,” he says.';}},
          {id:'sleep',t:'Take his watch. Let him sleep',ok:function(X){X.pts(3);X.f.corporal=1;return 'He snores like a saw. You hear every other sound on that river for him, and one of them is a rope.';}}]}]},

      {id:'orders',i:'🪨',t:'Report to the Tsuchikage',place:'The war room in Iwa',at:'iwa',from:0,to:5,secret:1,why:function(X){return S.rank==='kage'||X.rank>=5||X.post('council')||X.post('jonin_cmdr')?'':'Only commanders are heard here.';},stages:[
        {x:function(X){return S.rank==='kage'?'The map room is yours. Everybody in it is waiting to be told that the bridge is safe.':X.up(ON)?'Ōnoki hovers above the map table with one hand on his back. “Three Leaf children in the long grass,” he says. “And their teacher making a circus at the front. What does that tell you?”':'The chair is empty, and the generals are talking to it.';},ch:[
          {id:'bridge',t:'“That the circus is for the bridge. Give me the reserve.”',excl:'res',stat:'intelligence',dc:function(){return S.rank==='kage'?0:44;},ok:function(X){X.f.reserve=1;X.pts(5);good(X,ON,8,10,'You saw what the circus was for.');return 'Three hundred people are on the road before the ink is dry. '+(X.up(ON)&&S.rank!=='kage'?'“Hmph,” says Ōnoki. From him that is a medal.':'You hope that three hundred is a number that means something to a flash of light.');},bad:function(X){X.pts(1);return '“Or that I am meant to think so,” says the old man, and leaves the reserve where it is.';}},
          {id:'carts',t:'“That we should move a month of rice in two days.”',excl:'res',ok:function(X){X.f.rush=1;X.add('carts',25);X.pts(4);return 'Every ox in the Land of Earth is suddenly in the army.';}},
          {id:'peace',t:'“That they are down to their children. So are we.”',excl:'res',ok:function(X){X.f.envoy=1;X.pts(3);good(X,ON,2,6,'You said that both sides were down to their children.');return 'It is quiet for some time. “Say that again in the winter,” '+(X.up(ON)&&S.rank!=='kage'?'says Ōnoki':'somebody says')+'. “In the winter I may be allowed to hear it.”';}}]}]},

      {id:'prisoner',i:'🕯️',t:'Guard the prisoner',place:'The western cave',at:'cave',from:3,to:6,why:function(X){return soldier(X)||(X.f.released?'There is nobody left to guard.':'');},stages:[
        {x:function(X){return 'Kakkō needs somebody to watch her while he listens to the walls. '+(X.up(RI)?'She':'The medic')+' looks at your hand. “That’s infected,” she says. “I can’t do anything about it with my wrists tied. I’m not asking. I’m just telling you that it’s infected.”';},ch:[
          {id:'show',free:1,t:'Hold out the hand, and loosen one rope',ok:function(X){X.f.trust=1;X.pts(2);good(X,RI,15,12,'You let her treat your hand.');return 'She does it with one hand and her teeth, in the light of a bad lamp, and is very strict about it. “Keep it dry,” she says. Then she remembers where she is.';}},
          {id:'name',free:1,t:'“What’s your name?”',ok:function(X){X.f.trust=1;good(X,RI,8,8,'You asked her name.');return X.up(RI)?'“Rin.” She waits. It takes you a moment to understand that it is your turn. You tell her.':'She tells you. You tell her yours. Now neither of you can pretend.';}},
          {id:'quiet',free:1,t:'Say nothing. Hide the hand',ok:function(){return 'She shrugs, as far as the rope allows. “It’ll smell, by Thursday,” she says.';}}]},
        {x:'“Two boys will come for her,” says Kakkō. “They always do. I shall not even have to fight. The roof will do it.” He does not say it as if he liked it. He goes to check the other pillar. You have about a minute.',ch:[
          {id:'free',final:1,excl:'girl',t:'Cut the ropes. “There’s a gap behind the roots. Run.”',why:function(X){return X.f.trust?'':'She would think that it was a trap';},stat:'speed',dc:62,ok:function(X){X.f.released=1;X.pts(6);X.relate(RI,{friendship:25,trust:35},'You cut the ropes and let her run.');return 'She looks at you for one whole second of the minute. Then the roots move, and there is only a cut rope, which you cut again, more messily, on the inside. Nobody ever proves anything. A few people look at you for a long time.';},bad:function(X){X.wound(20);X.pts(2);S.villageStanding=clamp((S.villageStanding||50)-6,0,100);return 'The minute is shorter than you thought. Kakkō takes the knife out of your hand. He does not report it. He only puts you outside, a long way from the roof. “Go and guard the bridge,” he says. “You’re no good at this.”';}},
          {id:'argue',final:1,excl:'girl',t:'“They’re children, Kakkō.”',ok:function(X){X.pts(2);X.f.spoke=1;return '“So was I,” says Kakkō, “when I started.” He puts his palms back on the wall. “Go outside, now. You don’t need to be here for this.”';}},
          {id:'obey',final:1,excl:'girl',t:'Check the knots and go back to your post',ok:function(X){X.pts(1);return 'The knots are fine. You think about them on the way back, and for some time after that.';}}]}]},

      {id:'flash',i:'⚡',t:'Face what is coming to the bridge',place:'The middle of Kannabi Bridge',at:'bridge',from:6,to:9,why:soldier,stages:[
        {x:function(X){return X.up(MI)?'A young man with yellow hair is standing next to the kunai. He looks as if he has been crying, and has stopped, and has not decided what to do instead. “I don’t want your people,” says Minato Namikaze. “I want the bridge.”':'They come up over both railings at once, and the bell starts to ring, and stops.';},ch:[
          {id:'fight',t:'Stand in his way',fight:{name:'The Yellow Flash',cid:MI,tier:'S',adj:4,lv:84,title:'⚡ The middle of the bridge'},ok:function(X){X.f.held=1;X.pts(10);if(X.up(MI))X.relate(MI,{respect:25,rivalry:20},'You stood in his way on Kannabi Bridge.');return 'He is behind you, and in front of you, and behind you. And then for once you are where he is going to be. He steps back and looks at the cut on his sleeve. “Who are you?” he says. He really wants to know.';},bad:function(X){X.wound(30);X.pts(4);if(X.up(MI))X.relate(MI,{respect:8},'You stood in his way on Kannabi Bridge.');return 'You see a sleeve. Then you see the sky for a while. You are alive because he moved the blade, and you both know it.';}},
          {id:'mud',t:'Sink every marked blade into the river mud',why:function(X){return X.skill('earth')?'':'Needs an earth technique';},ok:function(X){X.f.mud=1;X.pts(5);return 'Nine kunai, nine soft swallowing sounds. He has to walk now, like everybody else. He is still very fast at walking.';}},
          {id:'tags',t:'Leave him to the others. Find the charges',stat:'perception',dc:function(X){return 54-(X.f.found?16:0)-(X.f.drill?8:0);},ok:function(X){X.f.cut=1;X.pts(5);return 'Four on the old timber, two on the keystone. You throw them into the river one after another. The last one goes off while it is still in the air.';},bad:function(X){X.wound(14);X.pts(2);return 'You find five. There are six.';}},
          {id:'off',t:'“Everybody off! Leave the carts!”',ok:function(X){X.f.clear=1;X.pts(6);return 'They look at you as if you had shouted in another language. Then the corporal drops his spear, and that settles it. '+(X.up(MI)?'The yellow-haired man waits, with his hands at his sides, until the last of them is on the bank. He even moves the tea tray.':'The last one off is the boy, with his dog under one arm.');}}]},
        {x:'You have a few breaths left. The timbers have started to talk.',ch:[
          {id:'boy',t:'The tea boy is still under the east arch. Get him',ok:function(X){X.f.boyout=1;X.pts(4);X.wound(6);return 'He will not go without the dog. So you carry the dog.';}},
          {id:'stay',t:'Stay on the bridge, and hold it up if you have to',stat:'willpower',dc:44,ok:function(X){X.f.found=1;X.pts(4);return 'You find a rope, and forty people find the other end of it. It is not in any manual.';},bad:function(X){X.wound(18);X.pts(2);return 'The rope burns through your hands. You have the marks for the rest of your life.';}}]}]},

      {id:'school',i:'✏️',t:'Wait for news with your class',place:'A schoolroom in Iwa',at:'iwa',from:0,to:9,secret:1,why:function(X){return X.rank<2?'':'You are not a child any more.';},stages:[
        {x:'“Dear soldier,” your class writes, all of them at once. The teacher has a brother at Kannabi. She has corrected the same sentence four times.',ch:[
          {id:'ask',t:'Ask what his name is, and write to him',ok:function(X){X.pts(2);return 'She spells it for you. You ask if he can swim. She laughs, and has to go outside for a moment.';}},
          {id:'draw',t:'Draw the bridge, very big, with a dog',ok:function(X){X.pts(2);return 'It is pinned to the wall in the end, between the alphabet and the list of names.';}}]},
        {x:'There is a noise in the street, and then there is not. The teacher puts down the chalk.',ch:[
          {id:'sing',t:'Start singing, so that the little ones will not listen',ok:function(X){X.pts(3);return 'You only know one song. It is about a badger. You sing all nine verses, and at the sixth the teacher joins in.';}},
          {id:'look',t:'Go to the window and tell the others what you see',ok:function(X){X.pts(2);return '“A man with a paper,” you say. “He’s reading it. He’s reading it again.”';}}]}]}
    ],
    resolve:function(X){
      var f=X.f,T=[],down=!f.stood,saved=!!f.released&&X.up(OB),lost=!!f.fell;
      T.push(down?'🌉 Kannabi Bridge is in the river, and the army on the other side of it gets hungry. By winter Ōnoki’s envoys are on the road, walking slowly, so that nobody will think they were in a hurry.'.replace('Ōnoki’s envoys',X.up(ON)?'Ōnoki’s envoys':'Iwa’s envoys'):'🌉 Kannabi Bridge is still standing. It wins nobody the war. It only means that when the peace is signed in the winter, Iwa signs it sitting down.');
      T.push(X.m.carts>=75?'🍚 Almost everything was across before the end. Iwa’s soldiers go home thin, but they go home.':X.m.carts>=50?'🍚 Half of the winter’s rice got across. People will eat, if they share.':'🍚 The carts were still standing nose to tail on the wrong bank.');
      if(f.released)T.push('🪢 A Leaf medic got away from the western cave with a cut rope and a story that nobody could check. Somewhere in Konoha there is a boy who never had to go back for anybody.');
      else if(lost)T.push('🪨 Somebody in the relief party counted the sandals outside the cave: two pairs of ours, and one very small pair that was not.');
      if(f.clear&&down)T.push('🏞️ There was nobody on it when it went. Forty people who cannot swim are alive to say so.');
      if(f.boyout)T.push('🐕 The tea boy has moved in with the corporal. The dog did not ask.');
      if(f.envoy){T.push('🕊️ In the winter you say it again. This time you are allowed to be heard.');S.rep=(S.rep||0)+4;}
      settle({down:down,saved:saved,lost:lost,eye:lost&&X.up(KA),fought:1});
      return {id:down?'fell':'held',title:down?'🌉 The bridge is gone':'🌉 The bridge that stood',text:T};},
    after:later
  });

  /* ---- doorway: the old one-screen event starts the crisis ---- */
  var ev=ST_EV.filter(function(e){return e.id==='kannabi';})[0];
  ev.pre=function(){var p=CRISIS.plan();return !!p&&/^kannabi/.test(p.def.id);};
  ev.run=function(){var p=CRISIS.plan();delete S.arc.done.kannabi;if(p)CRISIS.start(p.def.id);};
  /* Rin's death belongs to the winter after the bridge. Whoever knew her hears of it once, when the year turns. */
  var rin=ST_EV.filter(function(e){return e.id==='rin';})[0];
  rin.pre=function(){return stKonoha()&&isFlag('obito_lost')&&!stAlive(RI)&&S.saved[RI]==null&&!WLEDGER.getDeath(RI)&&!!(stTeam(RI)||S.npc&&S.npc[RI]||S.passed&&S.passed[RI]);};
  rin.run=function(){
    var p=S.passed&&S.passed[RI],rel=p?p.rel||0:stRel(RI);
    log('💧 Rin Nohara died in the winter after Kannabi. Mist shinobi had sealed a tailed beast inside her and let her run for home, and she understood why. '+(isFlag('kakashi_home')?'She stepped in front of Kakashi’s lightning before she reached the gate.':'She stopped running a mile before the gate, and let them catch her.'),'bad');
    if(rel>=40){S.happiness=clamp(S.happiness-12,0,100);S.trauma=(S.trauma||0)+20;}};

  /* ---- news, lists and losses follow what really happened ---- */
  function waits(){return !!(S&&S.alive&&curYear()===61&&!told()&&(CRISIS.active()||CRISIS.plan()));}
  var ko=kageOf;kageOf=function(v,y){return ko.call(this,v,v===LEAF&&y===61&&waits()?60:y);}; // nobody is called the Fourth before the bridge
  var news=erNewsYear;erNewsYear=function(y){
    if(y!==61||!told())return news(y);
    if(isFlag('no_war'))return ER_NEWS[61][1];
    var b=isFlag('bridge_down'),o=isFlag('obito_saved')?'Obito Uchiha of Konoha comes home from it, and tells everybody.':isFlag('obito_lost')?'Obito Uchiha of Konoha does not come home.':'';
    return (b?'Kannabi Bridge falls, and Iwa’s supply line falls with it. ':'Kannabi Bridge still stands, and both armies go hungry around it. ')+o+(o?' ':'')+'By winter the Third War is over.';};
  var wl=worldLines;worldLines=function(y){
    var L=wl(y);if(y!==61||!S)return L;
    var lost=isFlag('obito_lost'),t=told();
    return L.filter(function(x){
      if(waits()&&(/Obito Uchiha|Rin Nohara|Third Shinobi World War ends/.test(x)||/becomes the Fourth Hokage/.test(x)&&S.village===LEAF))return false;
      if(t&&/^📰 Minato’s team/.test(x))return false;
      return true;
    }).map(function(x){return /^🕯️ Obito Uchiha/.test(x)?'🕯️ Obito Uchiha is believed dead after Kannabi Bridge.':/^🕯️ Rin Nohara/.test(x)?'🕯️ Rin Nohara dies in the winter.':x;})
      .concat(t&&!isFlag('no_war')?['📰 '+t.title.replace(/^\S+ /,'')+': '+(isFlag('bridge_down')?'Kannabi Bridge is destroyed.':'Kannabi Bridge still stands.')]:[]);};
  var loss=wCasualties;wCasualties=function(w,y){ // their fate this year is decided on the page, not by the yearly dice
    if(y!==61||!S.npc)return loss.apply(this,arguments);
    var kept={};[OB,RI].forEach(function(id){if(S.npc[id]){kept[id]=S.npc[id];delete S.npc[id];}});
    try{return loss.apply(this,arguments);}finally{Object.keys(kept).forEach(function(id){S.npc[id]=kept[id];});}};
  /* the hat: the ceremony is only told if Minato really got it, and not before the bridge */
  ER_CH.forEach(function(c){if(c.id!=='m_fourth')return;var p=c.pre;c.pre=function(){return !waits()&&!!(S.pol&&S.pol.seat&&S.pol.seat.id===MI)&&(!p||p());};});

  /* the coast road is a quest and quests only write flags: here the flag becomes a life or a death */
  function rinSync(){
    if(!S||!S.alive||!S.ledger)return;
    if(isFlag('rin_saved')&&(!S.saved||S.saved[RI]==null)&&!WLEDGER.isDead(RI))stSave(RI);
    if(isFlag('rin_gone')&&!WLEDGER.getDeath(RI)&&(!S.saved||S.saved[RI]==null))WLEDGER.recordDeath(RI,{year:61,cause:'she chose it, on the road home'});}
  var rn=render;render=function(){rinSync();return rn.apply(this,arguments);};
  var au=ageUp;ageUp=function(){
    rinSync();var r=au.apply(this,arguments);
    if(S&&S.alive&&curYear()===62&&!stS().done.rin&&rin.pre()){S.arc.done.rin=62;rin.run();} // a year has room for two big events; this is not one of them
    return r;};

  /* ---- consequence stories ---- */
  var F=function(k){return {flag:'kannabi.'+k};};
  function c(id,label,next,text,o){return Object.assign({id:id,label:label,nextScene:next,passText:text},o||{});}
  function rel(o,n){var r={};r[o]=n;return {relDelta:r};}
  function end(o,n,flagName,rw,more){var r=Object.assign({relDelta:{},flags:{},rewards:rw},more||{});r.relDelta[o]=n;r.flags['kannabi.'+flagName]=true;return r;}
  var WAIT='This story belongs to another history.';
  if(window._QUESTS_API&&window._QUESTS_API.registerConsequences)window._QUESTS_API.registerConsequences('after_kannabi',[
    {id:'AFT-KAN-STONE',title:'Late for the First Time',storyActor:KA,storyName:'Kakashi Hatake',village:LEAF,landmark:'Memorial stone',yearMin:61,yearMax:66,when:{all:[F('obito_lost'),F('kakashi_home')]},waitReason:WAIT,
      premise:'The mason has spelled the name right. Kakashi has checked.',scenes:[
        {id:'story_stone',prompt:'Kakashi has been standing in front of the memorial stone since before the gates opened. He is due at a briefing on the other side of the village. “I am late,” he says, as if he were trying on somebody’s coat. “I shall have to tell them something.”',choices:[
          c('cart','“Tell them there was an old woman with a cart.”','story_eye','He considers it. “It’s a good excuse,” he says. “Nobody ever checks.” He sounds as though he had only just noticed how good it was.',rel(KA,8)),
          c('stand','Stand beside him and be late as well','story_eye','You are missed at two different meetings. Nobody at either of them would believe the reason, so in the end neither of you gives one.',rel(KA,10)),
          c('goggles','Give him the goggles with the broken lens','story_eye','You were told to give them to somebody who was late. He holds them by the strap, away from himself, and then not away from himself. “They really do leak,” he says.',Object.assign({when:F('goggles')},rel(KA,16)))]},
        {id:'story_eye',prompt:'“It cries,” he says. “At night. Only that one. I lie there and I am quite calm, and it cries.” He touches the slanted headband. “I have tried to work out whether it is him or me.”',choices:[
          c('both','“Does it have to be one of you?”','story_habit','He has clearly made a list of possible answers, and that was not on it.',rel(KA,8)),
          c('promise','“He asked me to look after you. I said yes, so you don’t get a vote.”','story_habit','“That sounds like him,” says Kakashi. A long time goes by. “Was that all of the list?” You tell him about the old woman. He knows about the old woman. He has been carrying her shopping.',Object.assign({when:F('promise')},rel(KA,16))),
          c('let','“Then let it. It’s owed a bit of crying.”','story_habit','“That is not a medical opinion,” he says. But that night, he tells you later, he slept.',rel(KA,8))]},
        {id:'story_habit',prompt:'The bell goes for the second hour. He is now so late that it has stopped being an accident. “If I come here every morning,” he says slowly, “I shall be late every day of my life.”',choices:[
          c('good','“Good. Somebody has to be.”',null,'He bows to the stone, and then, after a moment’s thought, to you. The next morning he is on time for training after all. He has been to the stone first, in the dark. “I can’t do it yet,” he says stiffly. “Being late. I’ve tried. My feet just walk faster.” He sounds as if he’s putting it on a list for later.',end(KA,14,'kakashi_late',{xp:260,qc:4,rep:2})),
          c('turns','“Then we’ll take turns. You’ve got a village to help run.”',null,'So there is a list, in his square handwriting, of who brings the flowers on which day. Your name is on it more often than you agreed to. In all the years after that, the stone is never without somebody.',end(KA,16,'stone_list',{xp:260,qc:4,rep:3}))]}]},

    {id:'AFT-KAN-EYE',title:'The Side He Cannot See',storyActor:KA,storyName:'Kakashi Hatake',village:LEAF,landmark:'Training ground three',yearMin:61,yearMax:66,minAge:9,when:{all:[F('eye_given'),F('obito_lost'),F('kakashi_home')]},waitReason:WAIT,
      premise:'Kakashi is trying to learn a technique that nearly killed him, with an eye that is not his.',scenes:[
        {id:'story_yard',prompt:'You hear birds before you see the training ground. Kakashi runs at a post with lightning in his fist, and hits it. Then he sits down in the sawdust, quite suddenly, like a puppet that somebody has finished with. The post has a hole in it. It also has a pair of orange goggles drawn on it, in chalk, crossed out.',choices:[
          c('water','Bring water. Do not mention the chalk','story_flaw','He drinks it all. “It shows me everything,” he says. “I can see what the other man will do before he does. It takes about four minutes. Then I fall over.”',rel(KA,7)),
          c('chalk','“Is that who you’re hitting?”','story_flaw','“No,” he says. And then, because he is honest: “Not him. The one who was too slow.” You both look at the post.',rel(KA,9))]},
        {id:'story_flaw',prompt:'“There is a way to finish the technique now,” he says. “But when I use it I still look for him on my left. I leave the space open. It is a flaw.” He gets up. “Attack me. From that side. Please don’t be polite.”',choices:[
          c('hard','Do as he asks, forty times',  'story_left','He is on the ground thirty-one times. The last nine, he is not. Neither of you says anything about the way he starts to turn his head a moment before you move, as if somebody had called out.',Object.assign({check:{stat:'speed',dc:36},failText:'He is too good, even like this. You are on the ground more than he is. By the end you are both laughing, which neither of you had planned. He has begun to turn his head in time, though.'},rel(KA,10))),
          c('shout','Stand on his left and shout “left!”','story_left','The first time, he flinches so badly that you nearly stop. By the fortieth he turns on the word. “That was his drill,” he says. “He was awful at it.”',rel(KA,12))]},
        {id:'story_left',prompt:'It is nearly dark. The lightning in his hand is steady now, and small, and frighteningly bright. “I shall need a rule,” he says. “For what it is for. I have thrown away most of the old ones.”',choices:[
          c('friends','“Only for keeping someone alive.”',null,'He says it over to himself, checking it for mistakes. Then he wipes the chalk off the post with his sleeve, and puts his name down for the next mission that nobody else wants, on the condition that he chooses the team.',end(KA,14,'eye_rule',{xp:320,qc:5})),
          c('none','“Don’t make it a rule. Make it a habit.”',null,'“Those are harder,” says Kakashi. The next day he turns up on your left, unasked, and stays there for the whole patrol.',end(KA,14,'eye_habit',{xp:320,qc:5}))]}]},

    {id:'AFT-KAN-RIN',title:'Clean Hands',storyActor:RI,storyName:'Rin Nohara',village:LEAF,landmark:'Konoha hospital',yearMin:61,yearMax:61,when:{all:[F('obito_lost'),F('rin_home')]},waitReason:WAIT,
      premise:'Rin has not taken a day off since the bridge. The laundry has started to complain about the soap.',scenes:[
        {id:'story_soap',prompt:'It is past midnight in the hospital laundry. Rin has folded every sheet in the building. “People keep telling me that I was brave,” she says. “I was tied to a rock. The two of them were brave. I was the thing they were brave about.”',choices:[
          c('hands','“And then you did surgery in the dark on two people you love.”','story_window','She folds a pillowcase into a very small square. “Nobody says that part,” she says. “I think it frightens them.” It frightened her, too.',rel(RI,14)),
          c('fold','Take the other end of the sheet','story_window','It takes two to fold a sheet properly. You do eleven. Around the seventh she starts to talk about him: the time with the ladder, the time with the other ladder.',rel(RI,16)),
          c('angry','“You’re allowed to be angry with him.”','story_window','“I’m furious,” she says, amazed. “He never even asked me. He just said, ‘You can do it.’ And I could!” She throws a sheet at the wall. It is a very unsatisfying thing to throw. You hand her another.',rel(RI,15))]},
        {id:'story_window',prompt:'The window has begun to go grey. “They’ve given me a courier run,” she says. “The coast road, on my own. It’s only medicine. They think that it will do me good to see the sea.” She has already packed. “Kakashi offered to come. He offered in the voice he uses for reports.”',choices:[
          c('come','“Take him. He needs somebody to look after who’ll shout at him.”','story_road','She laughs, really laughs, and puts her hand over her mouth as if it had got out by accident. “That’s cunning,” she says. “I’ll ask him to carry the bags.”',rel(RI,12)),
          c('signal','Teach her a signal, so that somebody will know','story_road','Two short and a long. She practises it on the window frame until a patient bangs on the ceiling. “If you hear that,” she says, “you come. You don’t hold a meeting about it.”',rel(RI,16)),
          c('spar','“Before you go, get out of this hold.”','story_road','She gets out of it, in the end, with an elbow you will remember. “I’m not going to be tied to anything again,” she says. She is out of breath and pink in the face, and looks thirteen for the first time in weeks.',rel(RI,14))]},
        {id:'story_road',prompt:'You walk with her as far as the gate. It is cold enough for breath. The road goes east past a house with a cart outside it, and somebody has left a turnip on the wall. “When I get back,” says Rin, “I want to do something completely useless. For a whole day. Will you help?”',choices:[
          c('yes','“I’ve been training for that all my life.”',null,'She goes off down the road with her bag on her back, walking backwards for the first bit, so that she can wave. She is expected home before the snow.',end(RI,16,'rin_promise',{xp:260,qc:4})),
          c('kite','“I’ll bring a kite.”',null,'“There’s no wind here,” she calls. “There will be,” you call back. You buy the kite that afternoon. She is expected home before the snow.',end(RI,18,'rin_kite',{xp:260,qc:4}))]}]},

    {id:'AFT-KAN-SEA',title:'Two Short and a Long',storyActor:RI,storyName:'Rin Nohara',village:LEAF,landmark:'The east road',yearMin:61,yearMax:61,minAge:9,when:{all:[F('obito_lost'),F('rin_home'),F('kakashi_home'),{any:[F('rin_promise'),F('rin_kite')]}]},waitReason:'Rin has not left for the coast yet.',
      premise:'The first snow has come, and Rin has not.',scenes:[
        {id:'story_whistle',prompt:'You are on the wall when you hear it. Two short and a long, a great way off, and the long one stops in the middle. The guard beside you says that it was a bird. It is snowing, and there are no birds.',choices:[
          c('run','Go over the wall. Hold no meeting about it','story_snow','Behind you somebody shouts for a pass. You are already a line of footprints.',rel(RI,6)),
          c('tell','“Wake Kushina Uzumaki. Tell her east.” Then go','story_snow','You could not have said why her. Only that Rin had gone to the sea, and that the sea is where people lose things that ought to be kept in jars.',Object.assign({when:F('kushina_home')},rel(RI,6)))]},
        {id:'story_snow',prompt:'Kakashi has her by the wrist and they are running, and she is trying not to. “Don’t take me home!” There are masks among the trees behind them, the masks of the Mist, and they are not hurrying. “They put something in me,” says Rin. “It’s so big. It’s waiting for a wall to be inside of. They WANT you to take me home.”',choices:[
          c('fight','Stop, turn round, and meet the masks','story_step','',{battle:{name:'Mist hunter captain',rank:'A',win:'The captain’s mask comes apart along an old crack. He is quite young. The others look at him, and at you, and go back into the snow.',loss:'He is far better than you are. But you have cost him a minute, and in the snow a minute is a long way.'},lossScene:'story_late'}),
          c('ice','Lead them all across the frozen pond','story_step','You know this pond. You know where the spring comes up. Behind you four hunters find out, one after another.',{check:{stat:'speed',dc:46},failText:'It holds for them, too. You all come off the far side in one long string, with you at the back of it, bleeding.'})]},
        {id:'story_late',prompt:'You catch up with them where the road turns, and from there you can see the gate. Rin has stopped walking. Kakashi’s hand is full of lightning, because the masks are close; he is looking past her, at them. She is looking at his hand. “He wouldn’t have to do anything,” she says to you, very low. “It’s only one step.”',choices:[
          c('kushina','“There’s a woman in there who has carried one since she was a girl. Ask her first.”',null,'The step does not come. You watch it not come. Then there is somebody on the road in slippers, with red hair full of snow. “Budge up,” says Kushina to the thing in the seal. It takes until morning. At the end of it Rin is asleep with her mouth open, and there is a seal on her like a well-made knot.',{when:F('kushina_home'),check:{stat:'willpower',dc:62},failText:'You say it well. She even smiles. “There isn’t time, though,” says Rin, and she is right, and she is quick. Afterwards the snow is very quiet. Kakashi does not make any sound at all.',flags:{'kannabi.rin_saved':true},failFlags:{'kannabi.rin_gone':true},relDelta:{[RI]:25},rewards:{xp:600,qc:7,rep:6}}),
          c('stand','Stand between her and the lightning',null,'So that if she takes one step, she will have to take it through you. It is a very long minute. “That’s cheating,” says Rin at last, and sits down in the snow, and lets Kakashi go for help. The seal is changed that night, by six people, on a kitchen table a mile outside the wall.',{check:{stat:'speed',dc:66},failText:'You are one step short. It has been that kind of a year.',flags:{'kannabi.rin_saved':true},failFlags:{'kannabi.rin_gone':true},relDelta:{[RI]:20},rewards:{xp:600,qc:7,rep:6}}),
          c('let','Take her other hand, and do not tell her what to do',null,'She thinks about it with her whole face, the way she used to think about bandages. She asks you to look after the two of them. You do not correct the number. Then she lets go of your hand.',{flags:{'kannabi.rin_gone':true},relDelta:{[RI]:10,[KA]:8},rewards:{xp:300,qc:3}})]},
        {id:'story_step',prompt:'For the moment nobody is following. From here you can see the gate. Rin has stopped walking. Kakashi’s hand is still full of lightning; he has forgotten that it is there. She has not. “He wouldn’t have to do anything,” she says to you, very low. “It’s only one step.”',choices:[
          c('kushina','“There’s a woman in there who has carried one since she was a girl. Ask her first.”',null,'The step does not come. You watch it not come. Then there is somebody on the road in slippers, with red hair full of snow. “Budge up,” says Kushina to the thing in the seal. It takes until morning. At the end of it Rin is asleep with her mouth open, and there is a seal on her like a well-made knot.',{when:F('kushina_home'),check:{stat:'willpower',dc:44},failText:'You say it well. She even smiles. “I’d be inside the wall, though,” says Rin, and she is quick. Afterwards the snow is very quiet. Kakashi does not make any sound at all.',flags:{'kannabi.rin_saved':true},failFlags:{'kannabi.rin_gone':true},relDelta:{[RI]:25},rewards:{xp:600,qc:7,rep:6}}),
          c('useless','“You owe me one completely useless day.”',null,'She laughs. It is so much the wrong moment that she cannot stop. She sits down in the road and laughs until she cries, and Kakashi closes his hand, and the light goes out. The seal is changed that night, by six people, on a kitchen table a mile outside the wall. In the spring there is a kite.',{check:{stat:'intelligence',dc:48},failText:'“I know,” says Rin. “I’m sorry. I was looking forward to it.” And then she is quick. Afterwards the snow is very quiet.',flags:{'kannabi.rin_saved':true},failFlags:{'kannabi.rin_gone':true},relDelta:{[RI]:30},rewards:{xp:600,qc:7,rep:6}}),
          c('let','Take her other hand, and do not tell her what to do',null,'She thinks about it with her whole face, the way she used to think about bandages. She asks you to look after the two of them. You do not correct the number. Then she lets go of your hand.',{flags:{'kannabi.rin_gone':true},relDelta:{[RI]:10,[KA]:8},rewards:{xp:300,qc:3}})]}]},

    {id:'AFT-KAN-HOME',title:'Obito Uchiha Is on Time',storyActor:KA,storyName:'Kakashi Hatake',village:LEAF,landmark:'Konoha hospital',yearMin:61,yearMax:66,when:{all:[F('obito_saved'),F('fought'),F('kakashi_home')]},waitReason:WAIT,
      premise:'Kakashi has asked you to look in on Obito. The hospital would like to be told how one makes him rest.',scenes:[
        {id:'story_bed',prompt:'Obito is not in his bed. He is halfway along the corridor on one crutch, in a hospital gown, being passed by an old man with a walking frame. “It’s a race,” he explains. “He doesn’t know.”',choices:[
          c('bet','Put your money on the old man','story_night','“Traitor!” The old man wins by a clear length and does a small bow. He knew all along.',rel(OB,9)),
          c('arm','Give him your shoulder','story_night','He takes it as if he were doing you a favour. He weighs almost nothing. You had not expected that, and he sees that you had not. “Hospital food,” he says.',rel(OB,11))]},
        {id:'story_night',prompt:'Later, with the lamp out, he is a different size. “I keep being under it,” he says. “When I’m asleep. I’m under it, and you’re all going, and I’ve told you to go. I meant it, too. I really meant it.” The one good eye shines. “And then I wake up and I’m so angry with you all for going. Isn’t that stupid? You didn’t even go.”',choices:[
          c('here','“Wake me when it happens. I’ll come and be shouted at.”','story_field','He does. At two in the morning, by throwing a slipper at your window. You sit on the hospital steps until it is light, and he shouts for a bit, and then he falls asleep in the middle of a word.',rel(OB,16)),
          c('same','“I dream that I was one step short.”','story_field','Neither of you says anything for a while. “How short?” he asks. You show him with your hands. He takes hold of the nearer one and moves it, until there is no gap. “There,” he says. “Fixed.”',rel(OB,18))]},
        {id:'story_field',prompt:'Six weeks after that you come to the training ground at sunrise. Somebody is there already. He is leaning on a post, trying to look as if he had not run. “You’re LATE,” says Obito Uchiha. He has plainly been saving it up for years.',choices:[
          c('spar','“Then you’d better do something about it.”',null,'You spar until Kakashi arrives, on time, and is told that he is late as well. It is the first time that anyone has seen Kakashi lost for words twice in one year.',end(OB,18,'obito_spar',{xp:320,qc:5,rep:3})),
          c('cart','“There was an old woman with a cart.”',null,'His mouth falls open. Then he laughs so hard that he has to hold on to the post. “All right,” he says, wiping his eye. “All right. I deserved that.” And then: “How is she?” You go and see her together. She has a turnip ready.',end(OB,20,'obito_cart',{xp:300,qc:5,rep:4}))]}]}
  ]);
})();
