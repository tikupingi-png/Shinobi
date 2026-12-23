/* Konoha Crush, Year 74. One invasion, two mutually exclusive village viewpoints. */
(function(){
  'use strict';
  var LEAF='village_konoha',SAND='village_suna',THIRD='char_hiruzen_sarutobi',
      ORO='char_orochimaru',KAK='char_kakashi_hatake',BAKI='char_baki';
  function fact(k,v){WLEDGER.setFlag('crush.'+k,v);}
  function spared(){
    stS().prev[74]=1;
    if(WLEDGER.actorStatus(THIRD).available&&S.saved[THIRD]==null)stSave(THIRD);
  }
  function check(){
    if(wsDiverged()||S.rogue?.active||S.crisis?.past?.crush||S.crisis?.past?.crush_suna)return null;
    var prior=S.arc?.prev?.[74]||S.ledger?.flags?.['crush.prevented'];
    if(prior||!WLEDGER.actorStatus(ORO).available){
      return {title:'The finals go ahead',prevented:prior?'Your earlier intervention holds. The signal for an attack never comes.':
        'The architect of the invasion is unavailable. The two forces never receive a joint signal.',
        apply:function(){fact('prevented',true);spared();}};
    }
    return S.age>=6&&(S.village===LEAF||stRk()>=2)?{run:1}:null;
  }
  function clock(t){return '14:'+String(t*5).padStart(2,'0');}
  function fighter(X){return X.rank>=2?'':'Requires Genin rank.';}
  function save(X,n){X.add('safe',n);X.pts(2);}
  function contact(id,name,job){return {id:id,n:name,doing:job};}
  function thirdOnDuty(){return kageOf(LEAF,74)?.c?.id===THIRD&&WLEDGER.actorStatus(THIRD).available;}
  function begin(X){
    X.f.third=thirdOnDuty()&&S.saved?.[THIRD]==null;
    X.say(X.f.third?'A violet barrier closes around the Third Hokage.':'A barrier cuts the roof guard off from the arena.');
  }
  function finish(X,sand){
    var f=X.f,t=[],rescued=f.breach||f.warning,third=f.third&&X.up(THIRD);
    fact('prevented',false);
    fact('homes_safe',X.m.safe);
    fact('roof_open',!!rescued);
    if(third&&!rescued&&X.up(ORO)&&S.saved?.[THIRD]==null){
      WLEDGER.recordDeath(THIRD,{year:74,source:'crisis',cause:'The last seal on the arena roof'});
      t.push('The Third Hokage dies sealing Orochimaru’s arms. The barrier falls.');
      fact('arms_sealed',true);
      if(X.bond(THIRD)>=40)S.happiness=clamp(S.happiness-12,0,100);
    }else{
      if(X.up(THIRD))spared();
      fact('arms_sealed',false);
      t.push(third?'The guard reaches the Third before he begins his last seal. He lives to step down.':
        'The roof guard regroups at the stairs. The attackers leave the arena.');
    }
    fact('third_alive',X.alive(THIRD));
    if(sand){
      fact('withdrawal',!!f.recall);
      fact('warning',!!f.warning);
      t.push(f.warning?'The copied orders reach Konoha in time to expose the false command.':
        f.recall?'The Sand companies return under their own banners.':'The retreat begins without a common signal.');
      t.push(X.m.safe>=60?'The field station accounts for every squad on your list.':'There are gaps in the muster roll.');
    }else{
      fact('wall_held',!!f.wall);
      fact('ward_open',!!f.ward);
      t.push(f.wall?'The eastern wall holds. The shops below it reopen in the morning.':'The eastern market closes for repairs.');
      t.push(X.m.safe>=60?'Everyone on the shelter list answers the roll call.':'A search party goes back to the stands.');
      if(f.ward)t.push('The hospital keeps its doors open through the night.');
    }
    return {id:rescued?'breakthrough':third&&!X.alive(THIRD)?'last_seal':'withdrawal',
      title:rescued?'The barrier opens':'After the finals',text:t};
  }

  CRISIS.register({
    id:'crush',village:LEAF,year:74,len:9,title:'The Konoha Crush',clock:clock,check:check,
    logStart:'White feathers drift over the Chūnin Exam finals.',honor:'Defender of the Leaf',
    phases:[{from:0,n:'Falling feathers',x:'Spectators slump in their seats. A second signal rises beyond the wall.'},
      {from:3,n:'The breach',x:'The hospital calls for help. The guard needs a way onto the roof.'},
      {from:7,n:'The last seal',x:'The roof tiles are splitting. The last stretchers are coming in.'}],
    meters:{safe:{n:'Evacuation',v:0,good:1},wall:{n:'East wall',v:85,good:1}},
    actors:[contact(KAK,'Kakashi',X=>X.f.awake?'Covering the exits':'Breaking the sleep spell'),
      contact(ORO,'Orochimaru',X=>X.f.breach?'Withdrawing':'Inside the barrier')],
    intro:X=>(S.rank==='kage'?'Your guard awaits orders.':X.rank<2?'Your teacher points you toward the shelter.':'Your squad hears the eastern alarm.')+
      ' Nine moves remain. Changing locations costs a move unless you can travel swiftly.',
    begin:begin,
    tick:function(t,X){
      if(t===1&&X.up(KAK)){X.add('safe',X.f.awake?20:10);X.say(X.f.awake?'Kakashi covers the exits while the ushers move people out.':'Kakashi wakes the front rows.');}
      if(t===2||t===4||t===6){
        if(!X.f.wall)X.add('wall',X.f.brace?-10:-30);
        X.say(X.f.wall?'The east patrol reports a clear road.':X.m.wall?'The gate beam bends.':'The market road is blocked by rubble.');
      }
      if(t===5&&!X.f.ward)X.say('The waiting room is full. The porters move beds into the yard.');
      if(t===7&&!X.f.breach)X.say('The barrier flashes white. The guard has one move left.');
    },
    over:()=>false,resolve:X=>finish(X,false),
    routes:[
      {id:'evac',i:'🏮',t:'Empty the Academy',place:'School lane',from:0,to:9,stages:[
        {x:'The teacher has two class lists. A whole row of names appears on both.',ch:[
          {id:'count',t:'Check the lists against the shoe racks',stat:'perception',dc:19,
            ok:X=>{X.f.count=1;save(X,35);return 'Six pairs are still here. You find the class in the music room.';},
            bad:X=>{save(X,10);return 'The racks are mixed up. You lead the first group out by hand.';}},
          {id:'pairs',t:'Pair each student with a neighbor',ok:X=>{save(X,25);return 'The line moves slowly. Each pair calls out as it passes.';}}]},
        {x:X=>X.m.wall?'The market road is open. A porter offers you a shortcut.':'The market road is buried. The porter turns toward the canal.',ch:[
          {id:'market',t:'Take the signed route',why:X=>X.m.wall?'':'The east wall fell.',ok:X=>{save(X,30);return 'The crossing guard waves your line into the shelter.';}},
          {id:'canal',t:'Follow the canal',ok:X=>{save(X,X.f.count?40:20);return X.f.count?'Your corrected list gets everyone through the checkpoint.':'The guard stops each group to check its names.';}}]}
      ]},
      {id:'arena',i:'🪶',t:'Break the sleep spell',place:'Exam stands',from:0,to:4,why:fighter,stages:[
        {x:'A feather passes straight through a railing. The whole west stand has gone quiet.',ch:[
          {id:'release',t:'Disrupt the illusion row by row',stat:'genjutsu',dc:30,
            ok:X=>{X.f.awake=1;save(X,35);return 'Three ushers wake. One points out a weak corner of the roof barrier.';},
            bad:X=>{X.wound(5);return 'Your vision swims. A sharp whistle brings you back.';}},
          {id:'ushers',t:'Locate the ushers by chakra',why:X=>X.skill('sense')?'':'Needs sensory ability.',
            ok:X=>{X.f.awake=1;save(X,30);return 'You pick out the ushers and wake them. One has seen the barrier form.';}},
          {id:'shield',t:'Cover the nearest section',ok:X=>{save(X,20);return 'You pull the awning over the seats before the glass comes down.';}}]},
        {x:'A Sound shinobi blocks the stairs. A service hatch opens beneath the seats.',ch:[
          {id:'stand',t:'Win back the stairs',fight:{name:'Sound shinobi',tier:'B',lv:32,title:'The west stair'},
            ok:X=>{save(X,30);if(X.up(KAK))X.relate(KAK,{respect:5},'You held the west stair.');return 'The stairs clear. The last spectators leave in pairs.';},
            bad:X=>{X.wound(12);return 'You fall back under the benches. The stairs are lost.';}},
          {id:'hatch',t:'Crawl through with the spectators',ok:X=>{save(X,15);return 'One by one they squeeze through the gap.';}}]}
      ]},
      {id:'walls',i:'🛡️',t:'Hold the eastern wall',place:'East gate',from:0,to:7,why:fighter,stages:[
        {x:'The hinges split under a summoned snake. A squad waits for a signal on the other side.',ch:[
          {id:'brace',t:'Brace the hinge with earth',why:X=>X.skill('earth')?'':'Requires Earth Style.',
            ok:X=>{X.f.brace=1;X.add('wall',15);X.pts(2);return 'Stone closes around the hinge. The beam stops moving.';}},
          {id:'signal',t:'Call the reserve squad',why:X=>X.rank>=3?'':'Requires Chūnin command.',
            ok:X=>{X.f.brace=1;X.pts(2);return 'The reserve squad takes the strain. No one is left to escort the carts.';}},
          {id:'cart',t:'Jam a cart under the beam',stat:'strength',dc:30,ok:X=>{X.f.brace=1;X.pts(2);return 'The wheels buckle. The cart holds.';},bad:X=>{X.add('wall',-15);return 'The cart slides into the ditch.';}}]},
        {x:'The gate captain offers you the bell rope. One pull closes the gate. Two bring the carts inside first.',ch:[
          {id:'close',t:'Close it now',ok:X=>{X.f.wall=1;X.pts(3);X.add('wall',25);return 'The bar drops. The carts turn toward the long road.';}},
          {id:'both',t:'Wait for the carts',stat:'speed',dc:39,ok:X=>{X.f.wall=1;save(X,25);X.add('wall',15);return 'The last wheel clears the gate as you drop the bar.';},bad:X=>{save(X,15);X.add('wall',-35);return 'The carts get through. The bar misses its socket.';}}]}
      ]},
      {id:'hospital',i:'🩹',t:'Open a second ward',place:'Hospital',from:2,to:9,stages:[
        {x:'The treatment room has beds but no staff. The courtyard has staff but no cover.',ch:[
          {id:'clinic',t:'Take a treatment shift',why:X=>X.skill('medic')||X.post('med_head')?'':'Needs medical training.',
            ok:X=>{X.f.ward=1;save(X,35);return 'A nurse takes your place outside. The first beds fill.';}},
          {id:'tent',t:'Pitch a canopy in the yard',stat:'stamina',dc:22,ok:X=>{X.f.ward=1;save(X,20);return 'The porters anchor the cloth to two carts.';},
            bad:X=>{save(X,10);return 'The wind tears the canopy. You clear a corridor instead.';}}]},
        {x:X=>X.f.ward?'The extra ward can spare two runners.':'There is one runner left at the desk.',ch:[
          {id:'guard',t:'Send supplies to the roof guard',why:X=>X.f.ward&&!X.f.breach&&X.t<6?'':'Needs an open ward and time to reach the roof.',
            ok:X=>{X.f.kit=1;X.pts(2);return 'A runner brings the guard enough chakra pills for another attempt.';}},
          {id:'beds',t:'Organize a stretcher line',ok:X=>{save(X,X.f.ward?30:15);return 'An orderly writes each destination on a strip of cloth.';}}]}
      ]},
      {id:'roof',i:'🔥',t:'Reach the roof guard',place:'Arena roof',from:1,to:9,
        why:X=>!X.up(ORO)?'The attacker is no longer here.':(X.rank>=5&&S.level>=55||S.rank==='kage')?'':'Requires Jōnin rank and level 55 or the Hokage seat.',
        stages:[
          {x:X=>X.f.third&&X.up(THIRD)?'The Third signals for the guard to stand back. Four points of violet light pin the barrier in place.':'The roof guard is cut off. A narrow seam flickers above the tiles.',ch:[
            {id:'seam',t:'Open the seam with a sealing formula',why:X=>X.skill('seal')||X.f.awake?'':'Requires sealing knowledge or an usher’s report.',
              ok:X=>{X.f.open=1;X.pts(3);return 'One corner lifts. The guards wedge their blades beneath it.';}},
            {id:'force',t:'Force an opening',stat:'ninjutsu',dc:54,ok:X=>{X.f.open=1;X.pts(3);return 'The tiles lift in a narrow strip. You step through.';},
              bad:X=>{X.wound(15);return 'The barrier throws you back. The guard checks its supplies.';}}]},
          {x:X=>X.f.open?'Orochimaru turns as the first guard steps through.':'The seam shuts. The captain asks for another approach.',ch:[
            {id:'duel',t:'Drive Orochimaru back',why:X=>X.f.open||X.f.kit?'':'Bring supplies from the hospital or open the seam.',
              fight:{name:'Orochimaru',cid:ORO,tier:'S',lv:72,title:'The violet barrier'},
              ok:X=>{X.f.breach=1;X.pts(7);if(X.f.third&&X.up(THIRD))X.relate(THIRD,{trust:12,respect:10},'You broke the siege on the arena roof.');return 'The guards rush through. Orochimaru retreats across the ridge.';},
              bad:X=>{X.wound(25);return 'The guards haul you clear. The barrier closes behind you.';}},
            {id:'rope',t:'Lower a rope for the stranded guards',ok:X=>{save(X,15);return 'Two guards slide down to the gallery. The barrier still stands.';}}]}
      ]}
    ]
  });

  // Sand has its own chain of command. No hostile action is selected for the player.
  CRISIS.register({
    id:'crush_suna',village:SAND,year:74,len:6,title:'Orders in the dust',clock:clock,check:check,
    logStart:'The Sand relay receives contradictory orders from the finals.',
    phases:[{from:0,n:'A broken seal',x:'Two orders carry the Kazekage’s seal. Only one has a dispatch number.'},
      {from:3,n:'The return road',x:'The runners need a rally point before the pass closes.'}],
    actors:[contact(BAKI,'Baki',X=>X.f.recall?'Counting the returning squads':'Checking the orders')],
    meters:{safe:{n:'Squads accounted for',v:0,good:1}},
    intro:X=>S.rank==='kage'?'Someone has issued an order in your name. Your runners await a correction.':
      'Your duty is to the Sand. You can trace the order, recall your squads or help the wounded.',
    begin:begin,tick:function(t,X){
      if(t===2&&X.up(BAKI)){X.add('safe',15);X.say('Baki brings the scouts back from the pass.');}
      if(t===4)X.say(X.f.recall?'The rally flags rise.':'The companies scatter along the road.');
    },over:()=>false,resolve:X=>finish(X,true),
    routes:[
      {id:'relay',i:'📜',t:'Check the dispatch',place:'Relay post',from:0,to:4,stages:[
        {x:'The clerk recognizes the signature. The paper comes from a different supply chest.',ch:[
          {id:'ink',t:'Compare the seal to the register',stat:'intelligence',dc:36,
            ok:X=>{X.f.proof=1;X.pts(3);return 'The stamp covers an older signature. You keep the carbon copy.';},
            bad:X=>{return 'The copy is too faint. The clerk refuses to certify it.';}},
          {id:'return',t:'Send a runner to check on your scouts',ok:X=>{save(X,30);return 'Three scouts return along the riverbed.';}}]},
        {x:'The last courier has room for a single message.',ch:[
          {id:'warn',t:'Warn the Leaf guard about the false orders',why:X=>X.f.proof?'':'Requires verified orders.',
            stat:'speed',dc:40,ok:X=>{X.f.warning=1;X.pts(5);return 'The courier reaches the roof guard with the counterseal.';},
            bad:X=>{return 'The message reaches the outer gate too late.';}},
          {id:'recall',t:'Redirect Sand squads to the pass',ok:X=>{X.f.recall=1;save(X,35);if(X.up(BAKI))X.relate(BAKI,{trust:5},'You sent the scouts a safe route home.');return 'The courier takes the recall flags to the pass.';}}]}
      ]},
      {id:'station',i:'🩹',t:'Staff the field station',place:'Sand camp',from:0,to:6,stages:[
        {x:'A medic needs a clear tent. The quartermaster has filled it with supply crates.',ch:[
          {id:'clear',t:'Move the crates yourself',ok:X=>{save(X,25);return 'The first group settles under the canvas.';}},
          {id:'command',t:'Reassign the supply detail',why:X=>X.rank>=3?'':'Requires Chūnin rank.',ok:X=>{save(X,40);return 'The detail clears the tent and marks the path with flags.';}}]},
        {x:'An exhausted scout reports a second group on the ridge.',ch:[
          {id:'guide',t:'Guide them down',stat:'stamina',dc:28,ok:X=>{save(X,35);return 'Every scout makes it down the ridge.';},
            bad:X=>{save(X,10);X.wound(5);return 'The path crumbles. You bring the nearest pair back.';}},
          {id:'signals',t:'Signal from camp',ok:X=>{save(X,20);return 'Two signal lamps answer from the ridge.';}}]}
      ]}
    ]
  });
})();
