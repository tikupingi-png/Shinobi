/* ---------- crisis-massacre.js: the Uchiha crisis of year 70 on the event engine (roadmap stage 11) ---------- */
(function(){
  'use strict';
  var FU='char_fugaku_uchiha',MI='char_mikoto_uchiha',IT='char_itachi_uchiha',SH='char_shisui_uchiha';
  function peace(){
    return !!(S.arc?.prev?.[70]||S.arc?.f?.uchihaSafe||S.ledger?.flags?.['world.uchiha_accord']||S.quests?.flags?.['world.uchiha_accord']);
  }
  function ratify(X){
    var a=stS();a.prev[70]=1;a.f.uchihaSafe=1;
    WLEDGER.setFlag('world.uchiha_accord',true);
    [FU,MI].forEach(function(id){if(X.alive(id))stSave(id);});
  }
  function friend(X,id){return S.npc?.[id]?.met&&X.bond(id)>=45;}
  function authority(X){return S.rank==='kage'||X.post('elder')||X.post('anbu_cmdr')||X.rank>=5&&S.rep>=70;}
  function unavailable(X,id){return !X.up(id)?'Unavailable · '+WLEDGER.actorStatus(id).reason:'';}
  function clan(){return S.clan==='clan_uchiha';}
  function evidence(X){return X.f.copy||X.f.witness||X.f.seal;}
  function shelter(X,n){X.add('safe',n);X.pts(2);}
  function contact(id,name,job){return {id:id,n:name,doing:function(){return job;}};}
  CRISIS.register({
    id:'massacre',year:70,village:'village_konoha',len:8,title:'The last patrol',honor:'Keeper of the Accord',
    logStart:'The Uchiha district has been left off tonight’s patrol map.',
    clock:function(t){return (18+Math.floor(t/2))+':'+(t%2?'30':'00');},
    phases:[
      {from:0,n:'A blank map',x:'Every patrol has been sent west. The eastern streets are empty.'},
      {from:3,n:'Two orders',x:'One seal calls for a meeting. Another orders the district closed.'},
      {from:6,n:'The last bell',x:'The gates are closing. The hospital is still taking people in.'}
    ],
    meters:{voice:{n:'Clan support',v:0,good:1},safe:{n:'Homes warned',v:0,good:1}},
    actors:[contact(FU,'Fugaku','At the clan hall'),contact(IT,'Itachi','Watching the roofline'),contact(SH,'Shisui','Following the messengers')],
    check:function(){
      if(wsDiverged()||S.rogue?.active)return null;
      if(peace())return {title:'The accord holds',prevented:'The council honors the agreement. Police and village patrols share the watch tonight.',apply:function(X){ratify(X);WLEDGER.setFlag('massacre.occurred',false);}};
      return S.age>=6?{}:null;
    },
    intro:function(X){return (clan()?'Someone has taken the crest off your gate.':S.anbu?'Your copy of the order has no countersign.':'The last patrol passes your street twice.')+' You have eight moments before the district closes. To stop the attack, bring proof and clan support to the council. Travel takes time.';},
    begin:function(X){
      if(S.ledger?.flags?.['kyuubi.uchiha_cleared']){X.add('voice',25);X.say('The police still have the village commendation from the night of the fox.');}
      if(clan()&&stHead()&&S.clanStanding>=50)X.add('voice',25);
      X.say('A runner leaves a stack of unsigned orders at the gate.');
    },
    tick:function(t,X){
      if(t===1)X.say(X.f.copy?'The clerk locks an empty drawer.':'The duty clerk locks the original roster away.');
      if(t===3)X.say(X.f.witness?'A witness waits outside the council room.':'The last courier leaves by the canal.');
      if(t===5&&!X.f.truce)X.say('The council bolts its outer door. Only a delegation can get through.');
      if(t===6&&X.m.safe<50)X.say('The east lane goes dark. A hospital porter signals from the laundry yard.');
    },
    over:function(X){return !!X.f.truce;},
    routes:[
      {id:'street',i:'🏮',t:'Follow the empty patrol',place:'East market',from:0,to:8,stages:[
        {x:'A grocer shutters his shop with customers still inside. A runner slips a wet envelope into the drain.',ch:[
          {id:'paper',t:'Recover the envelope',stat:'perception',dc:26,why:X=>X.t>=4?'The canal has risen.':'',
            ok:X=>{X.f.copy=1;X.pts(2);return 'A duplicate patrol list. Both copies bear the same hour and different orders.';},
            bad:X=>{shelter(X,15);return 'The ink runs. The grocer opens his back door to bring you inside.';}},
          {id:'knock',t:'Lead the customers through the kitchens',ok:X=>{shelter(X,35);return 'The cooks pass the warning down the lane. The runner is gone.';}}]},
        {x:'A handcart blocks the alley. Its owner wants to go back for his neighbors.',ch:[
          {id:'cart',t:'Take the cart to the hospital',ok:X=>{shelter(X,25);return 'The laundry staff clear a space for the new arrivals.';}},
          {id:'lane',t:'Clear the alley for everyone',stat:'strength',dc:32,ok:X=>{shelter(X,50);return 'The axle comes free. Families file through the gap.';},bad:X=>{X.wound(5);shelter(X,10);return 'The axle snaps. You carry the nearest passenger out.';}}]}
      ]},
      {id:'clan',i:'🏮',t:'Call the households',place:'Clan hall',from:0,to:5,why:X=>!clan()?'Only clan members can speak here.':S.age<12?'The household delegates meet without you.':'',stages:[
        {x:X=>stHead()?'The floor is yours. Half the room wants a public vote.':'The elders refuse to put the dissenting families on record.',ch:[
          {id:'vote',t:'Put your name first',why:X=>S.clanStanding>=50||stHead()?'':'Needs 50 clan standing.',
            ok:X=>{X.add('voice',60);S.clanStanding=clamp((S.clanStanding||0)-10,0,100);X.pts(3);return 'Six households sign. Your own supporters walk out.';}},
          {id:'private',t:'Collect pledges behind a screen',stat:'willpower',dc:36,ok:X=>{X.add('voice',50);X.pts(3);return 'A stack of folded slips lands on the mat.';},bad:X=>{X.add('voice',20);return 'Only two seals come back.';}}]},
        {x:'The elders offer a single escort. They want to know who gets it.',ch:[
          {id:'escort',t:'Send a delegate to the tower',ok:X=>{X.f.delegate=1;X.add('voice',20);X.pts(1);return 'A delegate carries the tally inside his sleeve.';}},
          {id:'homes',t:'Send the escort door to door',ok:X=>{shelter(X,45);return 'The eastern households leave in small groups.';}}]}
      ]},
      {id:'police',i:'📜',t:'Audit the watch book',place:'Police archive',from:0,to:4,
        why:X=>X.rank<2||!(clan()||authority(X)||friend(X,FU)&&X.up(FU))?'Police clearance or a trusted introduction required.':'',stages:[
        {x:'The book has two pages numbered forty. One assigns the same patrol to both ends of town.',ch:[
          {id:'trace',t:'Match the seals to the duty ledger',stat:'intelligence',dc:37,ok:X=>{X.f.seal=1;X.pts(3);return 'The second seal was issued after the desk closed. You keep the impression.';},bad:X=>{X.add('voice',15);return 'The pages stick together. The clerk agrees to contest the order anyway.';}},
          {id:'recall',t:'Recall the patrol in public',ok:X=>{X.add('voice',35);shelter(X,25);return 'The patrol returns. Its captain takes the book with him.';}}]}
      ]},
      {id:'anbu',i:'🎭',t:'Intercept the second order',place:'Relay roof',from:0,to:5,why:X=>!S.anbu&&S.rank!=='anbu'&&!X.post('anbu_cmdr')?'Requires ANBU service.':'',stages:[
        {x:'The courier gives yesterday’s password. He reaches for the packet on his belt.',ch:[
          {id:'duel',t:'Disarm the courier',fight:{tier:'A',name:'Masked courier',title:'The intercepted dispatch',lv:45},
            ok:X=>{X.f.copy=1;X.f.delegate=1;X.pts(4);return 'The packet contains a duplicate order and a tower pass.';},bad:X=>{X.wound(18);return 'The courier cuts the roof line. You land on the awning below.';}},
          {id:'shadow',t:'Follow the relay back to its source',stat:'speed',dc:42,ok:X=>{X.f.witness=1;X.add('voice',20);X.pts(3);return 'The second runner agrees to testify in exchange for protection.';},bad:X=>{shelter(X,10);return 'You lose the runner but find a side gate still open.';}}]}
      ]},
      {id:'shisui',i:'🍃',t:'Find Shisui’s witness',place:'River steps',from:0,to:4,
        why:X=>unavailable(X,SH)||(!friend(X,SH)?'Requires a prior bond of 45.':''),
        stages:[{x:'Shisui stands in the shallows. “The messenger saw both orders. If I bring him in myself, they’ll say I changed his mind.”',ch:[
          {id:'witness',t:'Bring the witness under your own name',ok:X=>{X.f.witness=1;X.add('voice',30);X.pts(3);S.rep=Math.max(0,S.rep-5);X.relate(SH,{trust:8},'You put your name on the testimony.');return 'The clerk reads your name aloud. Five officers leave in protest.';}},
          {id:'hide',t:'Move the witness to a safe house',ok:X=>{shelter(X,40);X.relate(SH,{trust:4},'You kept the messenger safe.');return 'The messenger shows three families a way across the river.';}}]}]},
      {id:'itachi',i:'🌙',t:'Reach Itachi',place:'Shrine roof',from:1,to:7,
        why:X=>unavailable(X,IT)||(!(friend(X,IT)||S.anbu||clan()&&S.age>=12||authority(X))?'Requires a bond of 45, clan access or official clearance.':''),
        stages:[{x:X=>friend(X,IT)?'Itachi leaves room beside him. “If I wait, who keeps the patrols apart?”':'Itachi keeps his distance. “Show me who sent you.”',ch:[
          {id:'hold',t:'Offer to stand between the patrols',why:X=>friend(X,IT)||evidence(X)?'':'Bring proof or earn his trust.',
            ok:X=>{X.f.delay=1;X.f.delegate=1;X.add('voice',35);X.pts(3);X.relate(IT,{trust:7},'You took the watch at the shrine.');return 'Itachi hands you the gate token. His patrol agrees to wait for a ruling.';}},
          {id:'door',t:'Ask for one open gate',ok:X=>{shelter(X,35);X.relate(IT,{respect:3},'You asked for a way out for the families.');return 'He puts the key on a roof tile and steps back.';}}]},
        {x:'Two squads meet below. One captain demands the name of the officer who delayed the order.',ch:[
          {id:'claim',t:'Take responsibility for the delay',stat:'willpower',dc:40,
            ok:X=>{X.add('voice',30);X.pts(3);X.relate(IT,{trust:5},'You faced the captains.');return 'Both captains agree to wait. Your name goes into the inquiry book.';},
            bad:X=>{X.wound(8);return 'The captains push past. You lose the crossing.';}},
          {id:'divert',t:'Guide the waiting families through',ok:X=>{shelter(X,35);return 'Sandals scrape the roof tiles above the arguing captains.';}}]}]},
      {id:'council',i:'📜',t:'Demand a hearing',place:'Council chamber',from:2,to:8,
        why:X=>!(authority(X)||X.f.delegate||clan()&&stHead()||X.rank>=3&&evidence(X))?'Bring a delegate, official authority or evidence as a Chūnin.':'',
        stages:[{x:X=>S.rank==='kage'?'The elders demand your seal on the closure order. The clan wants a written guarantee.':'A clerk slides two forms across the table. One opens an inquiry. The other opens the gates.',ch:[
          {id:'inquiry',t:'Enter the conflicting orders into evidence',why:X=>evidence(X)?'':'Find a witness, copy or seal first.',
            ok:X=>{X.f.hearing=1;X.pts(2);return 'The clerk breaks the seal on the minutes. The session is now public.';}},
          {id:'pass',t:'Issue evacuation passes instead',final:1,ok:X=>{shelter(X,60);return 'A stamp hits the desk again and again. The hearing adjourns.';}}]},
        {x:'The patrols will stand down if the households accept joint oversight. The dissenting elders want the vote delayed.',ch:[
          {id:'accord',t:'Bind both patrols to joint review',why:X=>X.m.voice>=60?'':'Needs 60% clan support.',
            ok:X=>{X.f.truce=1;X.pts(5);return 'Both captains turn in their orders. The clerk pins the new watch list outside.';}},
          {id:'appeal',t:'Ask the undecided households to sign',stat:'willpower',dc:48,why:X=>X.m.voice>=30?'':'Needs 30% clan support.',
            ok:X=>{X.f.truce=1;X.pts(4);return 'The last seal lands beside the first. The bells sound the recall.';},
            bad:X=>{shelter(X,25);return 'The vote falls short. The clerk quietly leaves the side gate open.';}},
          {id:'withdraw',t:'Use the hearing to open a relief corridor',ok:X=>{shelter(X,50);return 'The guards escort the first group through the tower.';}}]}]}
    ],
    resolve:function(X){
      var safe=X.m.safe,accord=X.f.truce||peace(),text=[],a=stS();
      a.done.massacre_night=70;
      WLEDGER.setFlag('massacre.homes_warned',safe);
      WLEDGER.setFlag('massacre.evidence',!!evidence(X));
      WLEDGER.setFlag('massacre.occurred',!accord);
      if(accord){
        ratify(X);
        text.push('The orders are withdrawn. The Uchiha district opens for the morning shift.');
        if(X.up(IT)&&X.f.delay)text.push('Itachi returns his gate token to the desk.');
      }else{
        text.push('The district falls silent. By dawn Konoha has lost most of the Uchiha clan.');
        if(X.up(IT))text.push('Itachi leaves the village before the gates reopen.');
        [FU,MI].forEach(function(id){
          if(!X.up(id)||S.saved?.[id]!=null)return;
          WLEDGER.recordDeath(id,{year:70,cause:'The fall of the Uchiha district',source:'crisis'});
        });
        if(safe>0)text.push(safe>=60?'Families fill the hospital courtyard. The staff turn the laundry into a second ward.':'A handful of families spend the morning under the hospital eaves.');
        if(X.f.hearing)text.push('A copy of the testimony survives in the public minutes.');
      }
      return {id:accord?'accord':safe>=60?'refuge':'massacre',title:accord?'A shared watch':safe>=60?'The open gate':'An empty district',text:text};
    }
  });

  // Keep the existing Year 70 story slot, including its once-per-life guard.
  var night=ST_EV.find(e=>e.id==='massacre_night');
  night.pre=function(){return CRISIS.plan()?.def.id==='massacre';};
  night.run=function(){CRISIS.start('massacre');};
})();
