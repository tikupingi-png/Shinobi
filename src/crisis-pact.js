/* The Truce & Senju-Uzumaki Pact (Year -2).
   Cleanly between the Naka crossing (Year -3) and the river peace (Year -1).
   No dead leader is ever raised to speak, fight, or sign. */
(function(){
  'use strict';

  function st(){
    if(typeof S!=='undefined'&&S)return S;
    if(typeof ShinobiLife!=='undefined'&&ShinobiLife&&ShinobiLife.state)return ShinobiLife.state();
    return null;
  }
  function clampVal(v,lo,hi){
    if(typeof clamp==='function')return clamp(v,lo,hi);
    return Math.max(lo,Math.min(hi,v));
  }

  const H='char_hashirama_senju';
  const T='char_tobirama_senju';
  const M='char_madara_uchiha';
  const MI='char_mito_uzumaki';
  const A='char_ashina_uzumaki';
  const I='char_izuna_uchiha';
  const TOK='char_toka_senju';
  const HIK='char_hikaku_uchiha';
  const WARLORD='char_ws_kurogane_hagoromo';

  const CORE_CLANS=['clan_senju','clan_uchiha','clan_uzumaki'];
  const ALLIED_CLANS=[
    'clan_sarutobi','clan_shimura','clan_hyuga','clan_nara','clan_akimichi',
    'clan_yamanaka','clan_aburame','clan_inuzuka','clan_hatake','clan_namikaze',
    'clan_kurama','clan_yuhi','clan_hagoromo'
  ];
  const FAM_PAIRS=['hashirama_mito','tobirama','madara','izuna'];

  // What you did together in her book gives you answers here.
  const told=(...k)=>k.some(x=>st()?.ledger?.flags?.['story.canon-mito_uzumaki.'+x]);

  /* ---- strict no-resurrection helpers ---- */
  function isAlive(id){
    if(!id)return false;
    const s=st();if(s){if(s.dead&&s.dead[id])return false;if(s.killed&&s.killed[id]!=null)return false;}
    if(typeof WLEDGER!=='undefined'&&WLEDGER){
      if(WLEDGER.getDeath&&WLEDGER.getDeath(id))return false;
      if(WLEDGER.actorStatus){
        const st=WLEDGER.actorStatus(id);
        if(st&&(st.state==='dead'||st.state==='unborn'))return false;
      }
    }
    return true;
  }

  function present(X,id){
    return isAlive(id)&&(!X||X.alive(id));
  }

  function live(X,id){
    return present(X,id)&&(!X||X.up(id));
  }

  function senjuLead(X){
    if(present(X,H))return {id:H,name:'Hashirama',full:'Hashirama Senju',proxy:false};
    if(present(X,T))return {id:T,name:'Tobirama',full:'Tobirama Senju',proxy:true};
    if(present(X,TOK))return {id:TOK,name:'Tōka',full:'Tōka Senju',proxy:true};
    return {id:null,name:'the Senju elder',full:'the Senju elder',proxy:true};
  }

  function tobiramaLead(X){
    if(present(X,T))return {id:T,name:'Tobirama',full:'Tobirama Senju',proxy:false};
    if(present(X,TOK))return {id:TOK,name:'Tōka',full:'Tōka Senju',proxy:true};
    if(present(X,H))return {id:H,name:'Hashirama',full:'Hashirama Senju',proxy:true};
    return {id:null,name:'the Senju flank captain',full:'the Senju flank captain',proxy:true};
  }

  function madaraLead(X){
    if(present(X,M))return {id:M,name:'Madara',full:'Madara Uchiha',proxy:false};
    if(present(X,I))return {id:I,name:'Izuna',full:'Izuna Uchiha',proxy:true};
    if(present(X,HIK))return {id:HIK,name:'Hikaku',full:'Hikaku Uchiha',proxy:true};
    return {id:null,name:'the Uchiha war-captain',full:'the Uchiha war-captain',proxy:true};
  }

  function mitoLead(X){
    if(present(X,MI))return {id:MI,name:'Mito',full:'Mito Uzumaki',proxy:false};
    if(present(X,A))return {id:A,name:'Ashina',full:'Ashina Uzumaki',proxy:true};
    return {id:null,name:'the Uzushio seal-keeper',full:'the Uzushio seal-keeper',proxy:true};
  }

  function capStart(name){
    name=String(name||'');
    return name?name.charAt(0).toUpperCase()+name.slice(1):name;
  }

  function playerWithMito(){
    const s=st();
    if(!s)return false;
    if(s.partner&&s.partner.alive!==false&&s.partner.charId===MI){
      const stv=s.partner.status||'married';
      if(stv==='dating'||stv==='engaged'||stv==='married')return true;
    }
    const n=s.npc&&s.npc[MI];
    if(n&&(n.st==='partner'||n.st==='spouse'||n.st==='dating'||n.st==='married'))return true;
    if(s.ledger&&s.ledger.flags&&s.ledger.flags['mito.playerPartner']===true)return true;
    return false;
  }
  function canHashiramaMarryMito(X){
    return present(X,H)&&present(X,MI)&&!playerWithMito();
  }

  function ashinaLead(X){
    if(present(X,A))return {id:A,name:'Ashina',full:'Ashina Uzumaki',proxy:false};
    if(present(X,MI))return {id:MI,name:'Mito',full:'Mito Uzumaki',proxy:true};
    return {id:null,name:'the Whirlpool envoy',full:'the Whirlpool envoy',proxy:true};
  }

  /* ---- eligibility (Senju, Uchiha, Uzumaki, allied Fire clans, or clan bond) ---- */
  function eligible(){
    const s=st();if(!s||!s.alive)return false;
    if((st()?.age||0)<5)return false;
    if(CORE_CLANS.includes(st()?.clan)||ALLIED_CLANS.includes(st()?.clan))return true;
    if(st()?.cc&&FAM_PAIRS.includes(st()?.cc.pair))return true;
    if(st()?.ws&&st()?.ws.rel){
      if((st()?.ws.rel.clan_senju||0)>=20||(st()?.ws.rel.clan_uchiha||0)>=20||(st()?.ws.rel.clan_uzumaki||0)>=20)return true;
    }
    return false;
  }

  function check(){
    if(!eligible()||st()?.pact?.resolved)return null;
    return {run:1};
  }

  /* ---- carryover HP, chakra, and wounds across multi-wave combat ---- */
  const playing=()=>st()?.crisis?.active?.id==='pact'&&
    (st().crisis.active.pend?.r==='landing'||st().crisis.active.pend?.r==='ambush'||st().crisis.active.pend?.r==='settlers')
    ?st().crisis.active.f:null;

  if(typeof newCombat==='function'&&typeof finish==='function'){
    const beginCombat=newCombat,endCombat=finish;
    newCombat=function(){
      const c=beginCombat.apply(this,arguments),f=playing();
      if(f&&f.hp!=null&&c&&c.p){
        c.p.hp=c.p.start=Math.max(1,Math.min(f.hp,c.p.hp));
        if(f.ch!=null)c.p.ch=Math.max(0,Math.min(f.ch,c.p.ch));
      }
      return c;
    };
    finish=function(c){
      const f=playing();
      if(f&&c&&c.p&&!c.over){
        f.hp=Math.max(1,Math.round(c.p.hp));
        f.ch=Math.max(0,Math.round(c.p.ch));
      }
      return endCombat.apply(this,arguments);
    };
    if(typeof combatAPI!=='undefined'&&combatAPI){
      combatAPI.newCombat=newCombat;
      combatAPI.finish=finish;
    }
  }

  function initWear(X){
    if(X.f.hp==null)X.f.hp=Math.max(20,Math.round(st().health||100));
    if(X.f.ch==null)X.f.ch=100;
    if(!Array.isArray(X.f.wounds))X.f.wounds=[];
    if(X.f.wavesFought==null)X.f.wavesFought=0;
  }

  function applyWaveWear(X,won,hpCost,chCost,woundLabel){
    initWear(X);
    X.f.wavesFought++;
    const dmg=won?hpCost:Math.round(hpCost*1.7);
    const ch=won?chCost:Math.round(chCost*1.3);
    X.f.hp=Math.max(1,X.f.hp-dmg);
    X.f.ch=Math.max(0,X.f.ch-ch);
    X.wound(won?Math.max(3,Math.round(hpCost*0.4)):Math.max(8,Math.round(hpCost*0.9)));
    if(woundLabel&&(!won||X.f.wavesFought>=2)){
      if(!X.f.wounds.includes(woundLabel))X.f.wounds.push(woundLabel);
    }
  }

  function wearNote(X){
    initWear(X);
    if(!X.f.wavesFought)return '';
    const w=X.f.wounds.length?' Wounds: '+X.f.wounds.join(', ')+'.':'';
    return ' (Carryover: '+X.f.hp+' HP, '+X.f.ch+' chakra after '+X.f.wavesFought+' wave'+(X.f.wavesFought===1?'':'s')+'.'+w+')';
  }

  const fight=(name,tier,lv,title,cid)=>({name,tier,lv,title,cid:cid||null});

  function done(X){
    return !!(X.f.left||X.f.closed||X.f.sacrifice);
  }

  function adultGate(X){
    if((st()?.age||0)<12)return 'Age 12 required. Hold the reed-bank watch or carry dispatches instead.';
    if(done(X))return 'The landing is already decided.';
    return '';
  }

  /* ---- deliberate sacrifice helper ---- */
  function sacrificeSelf(X,whoText,causeText,flagKey){
    X.f.sacrifice=true;
    if(flagKey)X.f[flagKey]=true;
    X.add('truce',25);
    X.add('uzushio',30);
    X.add('ambush',-35);
    X.pts(10);
    X.kill(causeText);
    return whoText;
  }

  /* ---- persistent outcome & world ledger recording ---- */
  function computeOutcome(X){
    const f=X.f;
    if(f.leaderKilled||f.sabotaged)return 'pact_failed';
    if(X.m.truce<35||X.m.uzushio<25)return 'pact_failed';
    if(X.m.ambush>=65&&!f.mitoSafe&&!f.ambushCrushed)return 'pact_failed';
    if(X.m.truce>=70&&X.m.uzushio>=65&&(X.m.ambush<=30||f.ambushCrushed||f.warlordDown))return 'pact_succeeded';
    return 'pact_weakened';
  }

  function record(X,outcome){
    const f=X.f;
    const mitoPartner=playerWithMito();
    const canMarry=canHashiramaMarryMito(X);
    let pactType='failed';
    if(outcome==='pact_succeeded'){
      if(f.pactType==='military_defense'||!canMarry)pactType='military_defense';
      else pactType='marriage';
    }else if(outcome==='pact_weakened'){
      pactType='partial';
    }
    const uzushioDefenseGuaranteed=outcome==='pact_succeeded';
    const hashiramaMitoMarriage=outcome==='pact_succeeded'&&pactType==='marriage'&&canMarry;
    const hashiramaLoyalFriend=mitoPartner&&present(X,H)&&outcome!=='pact_failed';

    const konohaFounding=outcome==='pact_succeeded'?'strong':outcome==='pact_weakened'?'fragile':'fractured';
    const mitoAlliance=outcome==='pact_succeeded'
      ?(pactType==='military_defense'?'military_defense':'blood_oath')
      :outcome==='pact_weakened'?'strained':'broken';
    const mitoStrength=outcome==='pact_succeeded'?100:outcome==='pact_weakened'?50:0;
    const councilPower=outcome==='pact_succeeded'?'balanced':outcome==='pact_weakened'?'contested':'splintered';

    const rescuers={};
    const pRec={id:'player',name:st()?.name||null,clan:st()?.clan||null};
    if(f.mitoSafe&&present(X,MI))rescuers[MI]=Object.assign({},pRec);
    if(Array.isArray(f.sparedLeaders)){
      for(const sid of f.sparedLeaders){
        if(sid&&sid.indexOf('char_')===0&&present(X,sid))rescuers[sid]=Object.assign({},pRec);
      }
    }

    const d=(st().pact??={});
    Object.assign(d,{
      resolved:true,
      year:X.year,
      outcome,
      type:pactType,
      uzushioDefenseGuaranteed,
      hashiramaMitoMarriage,
      mitoPlayerPartner:mitoPartner,
      hashiramaLoyalFriend,
      konohaFounding,
      mitoAlliance,
      mitoStrength,
      councilPower,
      warlordFate:f.warlordFate||null,
      rivalFate:f.rivalFate||null,
      killedLeaders:Array.isArray(f.killedLeaders)?f.killedLeaders.slice():[],
      sparedLeaders:Array.isArray(f.sparedLeaders)?f.sparedLeaders.slice():[],
      rescuers,
      flank:f.flank||null,
      settlersSaved:!!f.settlersSaved,
      sacrifice:!!f.sacrifice,
      retreated:!!f.left,
      childRoute:!!f.childRoute,
      wavesFought:f.wavesFought||0,
      wounds:Array.isArray(f.wounds)?f.wounds.slice():[]
    });

    if(typeof WLEDGER!=='undefined'&&WLEDGER.setFlag){
      WLEDGER.setFlag('pact.resolved',true);
      WLEDGER.setFlag('pact.outcome',outcome);
      const pactSuccess=outcome==='pact_succeeded'||outcome==='pact_weakened';
      WLEDGER.setFlag('pact.success',pactSuccess);
      WLEDGER.setFlag('ws.pact_success',pactSuccess);
      WLEDGER.setFlag('pact.type',pactType);
      WLEDGER.setFlag('pact.uzushioDefenseGuaranteed',uzushioDefenseGuaranteed);
      WLEDGER.setFlag('pact.hashiramaMitoMarriage',hashiramaMitoMarriage);
      WLEDGER.setFlag('mito.playerPartner',mitoPartner);
      WLEDGER.setFlag('hashirama.loyalFriend',hashiramaLoyalFriend);
      WLEDGER.setFlag('pact.konohaFounding',konohaFounding);
      WLEDGER.setFlag('pact.mitoAlliance',mitoAlliance);
      WLEDGER.setFlag('pact.mitoStrength',mitoStrength);
      WLEDGER.setFlag('pact.councilPower',councilPower);
      WLEDGER.setFlag('pact.warlordFate',d.warlordFate);
      WLEDGER.setFlag('pact.rivalFate',d.rivalFate);
      WLEDGER.setFlag('hashirama.alive',present(X,H));
      WLEDGER.setFlag('tobirama.alive',present(X,T));
      WLEDGER.setFlag('madara.alive',present(X,M));
      WLEDGER.setFlag('mito.alive',present(X,MI));
      WLEDGER.setFlag('ashina.alive',present(X,A));
      const mRes=rescuers[MI]||null;
      WLEDGER.setFlag('mito.rescuerId',mRes?mRes.id:null);
      WLEDGER.setFlag('mito.rescuerName',mRes?mRes.name:null);
      WLEDGER.setFlag('mito.rescuerClan',mRes?mRes.clan:null);
    }

    if(typeof st()?.ws==='object'&&st()?.ws&&st()?.ws.rel){
      const delta=outcome==='pact_succeeded'?15:outcome==='pact_weakened'?4:-18;
      st().ws.rel.clan_uzumaki=clampVal((st().ws.rel.clan_uzumaki||0)+delta,-100,100);
    }
    return d;
  }

  /* ---- dynamic rival leader on the ridge (never resurrects a dead leader) ---- */
  function opposingLeader(X){
    if(X.f.flank==='madara'){
      if(live(X,T))return {id:T,name:'Tobirama Senju',short:'Tobirama',tier:'S',lv:76};
      if(live(X,TOK))return {id:TOK,name:'Tōka Senju',short:'Tōka',tier:'S',lv:68};
      return {id:null,name:'the Senju flank commander',short:'the Senju commander',tier:'A',lv:58};
    }
    if(X.f.flank==='tobirama'){
      if(live(X,M))return {id:M,name:'Madara Uchiha',short:'Madara',tier:'S',lv:78};
      if(live(X,I))return {id:I,name:'Izuna Uchiha',short:'Izuna',tier:'S',lv:72};
      if(live(X,HIK))return {id:HIK,name:'Hikaku Uchiha',short:'Hikaku',tier:'S',lv:68};
      return {id:null,name:'the Uchiha ridge commander',short:'the Uchiha commander',tier:'A',lv:58};
    }
    return {id:null,name:'the hired mercenary captain',short:'the mercenary captain',tier:'A',lv:62};
  }

  function absentNotice(X){
    const gone=[];
    if(!present(X,H))gone.push('Hashirama');
    if(!present(X,T))gone.push('Tobirama');
    if(!present(X,M))gone.push('Madara');
    if(!present(X,MI))gone.push('Mito');
    if(!gone.length)return '';
    return '\n\nEmpty seats mark the table: '+gone.join(', ')+' already fell before this season. Their surviving deputies hold the ink.';
  }

  CRISIS.register({
    id:'pact',
    year:-2,
    village:'village_konoha',
    visiting:eligible,
    check,
    len:11,
    fates:[H,T,M,MI,A],
    title:'The Truce & Senju–Uzumaki Pact',
    tag:'Warring States · Year -2 · Time is frozen',
    honor:'Witness of the Spiral Pact',
    met:'at the red-willow landing',
    clock:t=>'15:'+String(10+5*t).padStart(2,'0'),
    words:{
      open:'Step onto the landing',
      aid:'Hold the camp perimeter',
      aidLog:'You check the mooring lines, haul water for the wounded, and keep the river reeds under watch.',
      log:'Dispatches from the landing'
    },
    intro(X){
      const sl=senjuLead(X),ml=madaraLead(X),ul=mitoLead(X);
      return 'Red-willow stakes mark the neutral landing where the river widens. Three banners hang damp in the mist: Senju wood, Uchiha fan, and the red spiral of Uzushio.'+
        '\n\n'+capStart(ul.full)+' steps down the gangplank with a lacquered seal-chest. '+capStart(sl.full)+' waits by the pavilion table; '+ml.full+' watches from the cedar ridge with steel half-drawn.'+
        '\n\nDownstream, wet mud slides off a cut mooring rope. Hired warbands from the river borderlands have slipped into the reeds to drown the truce before the wax cools.'+
        absentNotice(X)+
        ((st()?.age||0)<12
          ?'\n\nYou are too young for the ridge line, but you can watch the reeds, ring the bell, or run sealed dispatches between pier and pavilion.'
          :'\n\nYou can hold the pier for the Uzushio barge, break the ambush on the cedar ridge, mediate at the table, or pull the river-folk out of the fire.');
    },
    logStart:'The Uzushio barge touches the stakes. A clay pot of oil shatters in the reeds.',
    phases:[
      {from:0,n:'The landing',x:'The Uzushio barge moors at the red willows. Saboteurs are cutting the lines.'},
      {from:2,n:'Smoke in the reeds',x:'Paper tags flare along the pier. Senju and Uchiha sentries draw on each other.'},
      {from:4,n:'The cedar ambush',x:'Mercenary warbands pour down the ridge toward the truce pavilion.'},
      {from:7,n:'The breaking point',x:'Either the wax is stamped in blood-oath or the landing burns.'},
      {from:9,n:'Dusk on the river',x:'The surviving envoys count their dead and weigh the pact.'}
    ],
    meters:{
      truce:{n:'Truce stability',good:1,v:45},
      uzushio:{n:'Uzushio delegation',good:1,v:55},
      ambush:{n:'Saboteur threat',good:0,v:70}
    },
    actors:[
      {id:H,n:'Hashirama',doing:X=>!present(X,H)?'Fallen before this year':X.f.mediated?'Holding the table steady':'Calling for calm at the pavilion'},
      {id:T,n:'Tobirama',doing:X=>!present(X,T)?'Fallen before this year':X.f.flank==='tobirama'?'Holding the north creek with you':'Watching the Uchiha ridge'},
      {id:M,n:'Madara',doing:X=>!present(X,M)?'Fallen before this year':X.f.flank==='madara'?'Breaking the ridge line with you':'Guarding the cedar crest'},
      {id:MI,n:'Mito',doing:X=>!present(X,MI)?'Fallen before this year':X.f.mitoSafe?'Sealing the pavilion perimeter':'Holding the Uzushio gangplank'},
      {id:A,n:'Ashina',doing:X=>!present(X,A)?'Fallen before this year':X.f.mitoSafe?'Guarding the seal-chest':'Directing the Whirlpool boatmen'}
    ],
    begin(X){
      initWear(X);
      X.f.killedLeaders=[];
      X.f.sparedLeaders=[];
      if((st()?.age||0)<12)X.f.childRoute=true;
      if(st()?.ford?.resolved){
        if(S.ford.saved){
          X.add('truce',8);
          X.say('Word from the Naka crossing precedes you: fewer Uchiha mourn this autumn, and the ridge watches with less venom.','good');
        }else{
          X.add('truce',-6);
          X.say('The bitter memory of the Naka ford hangs over the table. Both flanks keep thumbs on their hilts.','bad');
        }
        if(S.ford.tobiramaDead||!present(X,T)){
          X.add('truce',-5);
          X.say('The Senju flank marches without Tobirama. His replacement trusts no Uchiha shadow.','bad');
        }
      }
      if(!present(X,H)||!present(X,M)||!present(X,MI)){
        X.add('truce',-8);
      }
    },
    tick(t,X){
      if(done(X))return;
      if(t===2&&!X.f.reedsCleared){
        X.add('uzushio',-10);
        X.add('ambush',5);
        X.say('Explosive tags crack along the lower pilings. The Uzushio barge lists in the current.','bad');
      }
      if(t===4&&!X.f.ambushCrushed){
        X.add('truce',-10);
        X.say('Arrows rain from the cedars. Both clans shout betrayal in the smoke.','bad');
      }
      if(t===6&&!X.f.settlersSaved){
        X.add('truce',-6);
        X.say('A burning cart blocks the willow flats. River families scatter toward the water.','bad');
      }
      if(t===8&&X.m.ambush>50&&!X.f.warlordDown){
        X.add('uzushio',-12);
        X.add('truce',-8);
        X.say('The mercenary warlord presses the pier unopposed. Boatmen reach for their poles to cast off.','bad');
      }
    },
    over:X=>done(X),
    routes:[
      /* ---- CHILD & CAMP ROUTE 1: Reed-Bank Perimeter Watch (ages 5-11 primary, open to all) ---- */
      {
        id:'watch',at:'camp',t:'Watch the reed bank',place:'The lower reeds',i:'🔔',from:0,to:9,
        why:X=>done(X)?'The landing is already decided.':'',
        stages:[
          {
            x:'Boot-prints sink deep in the black silt beside a severed mooring rope. Two men in river-grey cloaks crouch under the willows, unrolling paper tags.',
            ch:[
              {
                id:'trace',t:'Count their tracks and note their clan ironwork',stat:'intel',dc:22,
                ok:X=>{X.f.spotted=true;X.f.childRoute=X.f.childRoute||(st()?.age||0)<12;X.add('ambush',-12);X.add('truce',8);X.pts(3);
                  return 'Not Senju, not Uchiha — notched Hagoromo iron and river-country twine. You memorize every detail.';},
                bad:X=>{X.f.spotted=true;X.add('ambush',-5);X.wound(4);
                  return 'A twig snaps under your heel. A thrown pebble grazes your cheek before you duck back into the cattails.';}
              },
              {
                id:'chalk',t:'Mark the reed-stalks with white camp chalk for the sentries',
                ok:X=>{X.f.spotted=true;X.f.childRoute=X.f.childRoute||(st()?.age||0)<12;X.add('ambush',-10);X.add('uzushio',8);X.pts(2);
                  return 'Three white slashes on the tallest stalks. The pier lookout catches the gleam and shifts his bow.';}
              },
              {
                id:'threetugs',t:'There’s a red cord on the landing. Tug. Three times',hide:()=>!told('holdstheotherend','properslips','notfinishedyet','defense'),
                ok:X=>{X.f.spotted=true;X.f.reedsCleared=true;X.add('ambush',-16);X.add('uzushio',12);X.pts(3);
                  return 'It goes from post to post, right along to the barge. One wouldn’t see it if one didn’t know. You’ve tugged. It’s been quiet for a moment, there’s only the river. Then somebody’s tugged back, once, quite calmly. And out there forty lamps have gone out all at the same time. They know.';}
              },
              {
                id:'whistle',t:'Blow the clay watch-whistle now',
                ok:X=>{X.f.spotted=true;X.f.reedsCleared=true;X.add('ambush',-14);X.add('uzushio',10);X.pts(3);
                  return 'The sharp note cuts over the water. The saboteurs bolt before they can light the second fuse.';}
              }
            ]
          },
          {
            x:'Under the Uzushio gangplank, a thin hemp fuse hisses toward three red-ink explosive tags.',
            ch:[
              {
                id:'pull_cord',t:'Yank the fuse cord clear from under the planks',stat:'speed',dc:24,
                ok:X=>{X.f.reedsCleared=true;X.add('uzushio',16);X.add('ambush',-14);X.pts(4);
                  return 'The damp cord whips free and drops into the mud. The tags go dark.';},
                bad:X=>{X.wound(6);X.add('uzushio',6);X.add('ambush',-6);
                  return 'Sparks blister your knuckles, but two of the three tags drown in the shallows.';}
              },
              {
                id:'stone_skiff',t:'Skip a flat stone against the barge hull to alert the boatmen',
                ok:X=>{X.f.reedsCleared=true;X.add('uzushio',14);X.add('ambush',-10);X.pts(3);
                  return 'An Uzushio seal-warden leans over the rail, spots the smoke, and douses the piling with a water jar.';}
              }
            ]
          },
          {
            x:'Smoke rolls over the dyke. Younger kin and ferrymen’s children huddle by the empty rice carts while the iron warning bell hangs silent on its post.',
            ch:[
              {
                id:'ring_bell',t:'Ring the iron bell twice — the truce-breach signal',
                ok:X=>{X.f.bellRung=true;X.add('truce',16);X.add('ambush',-10);X.pts(4);
                  return 'Two flat iron notes roll across both camps. Both flanks hear it: outside ambush, not betrayal.';}
              },
              {
                id:'shelter_kin',t:'Lead the younger kin and settlers into the stone cellar trench',
                ok:X=>{X.f.settlersSaved=true;X.add('truce',12);X.add('uzushio',10);X.pts(4);
                  return 'You count every head into the trench and bar the timber shutter until the arrows stop.';}
              }
            ]
          }
        ]
      },

      /* ---- CHILD & CAMP ROUTE 2: Sealed Dispatch (ages 5-11 primary, open to all) ---- */
      {
        id:'dispatch',at:'camp',t:'Carry the sealed dispatch',place:'Pier to pavilion',i:'📜',from:0,to:9,
        why:X=>done(X)?'The landing is already decided.':'',
        stages:[
          {
            x:X=>'An Uzushio courier lies pinned behind an overturned skiff. The red-wax scroll addressed to '+senjuLead(X).full+' and '+madaraLead(X).full+' sits in the mud ten paces out.',
            ch:[
              {
                id:'ditch',t:'Crawl the drainage ditch and snatch the scroll',stat:'speed',dc:23,
                ok:X=>{X.f.hasScroll=true;X.f.childRoute=X.f.childRoute||(st()?.age||0)<12;X.add('uzushio',12);X.pts(3);
                  return 'Cold mud fills your sleeves, but the wax seal stays unbroken in your coat.';},
                bad:X=>{X.f.hasScroll=true;X.wound(5);X.add('uzushio',8);
                  return 'A splinter catches your shoulder as you roll clear, scroll clutched tight.';}
              },
              {
                id:'smoke_call',t:'Call the river-code so the boatmen lay covering smoke',
                ok:X=>{X.f.hasScroll=true;X.f.childRoute=X.f.childRoute||(st()?.age||0)<12;X.add('uzushio',10);X.add('truce',6);X.pts(3);
                  return 'Grey smoke swallows the pier. You scoop up the scroll and sprint for the footbridge.';}
              }
            ]
          },
          {
            x:'On the footbridge, a Senju spearman and an Uchiha scout stand steel to steel. Each swears the other’s clan lit the reeds.',
            ch:[
              {
                id:'show_seal',t:'Hold the unbroken Uzushio wax seal between their blades',stat:'charisma',dc:24,
                ok:X=>{X.add('truce',16);X.pts(4);
                  return 'Both men drop their points an inch. “Whirlpool ink,” the Uchiha mutters. “Get it to the table.”';},
                bad:X=>{X.add('truce',8);
                  return 'They do not sheath their steel, but they step aside long enough for you to pass.';}
              },
              {
                id:'name_saboteurs',t:'Tell them the attackers wore river-grey cloaks and notched iron',
                ok:X=>{X.add('truce',14);X.add('ambush',-8);X.pts(3);
                  return 'The Senju lowers his spear first. Both sentries turn their backs to each other and face the reeds.';}
              }
            ]
          },
          {
            x:X=>'Arrows rattle off the pavilion eaves. '+capStart(mitoLead(X).full)+' and '+senjuLead(X).full+' stand over the half-signed parchment.',
            ch:[
              {
                id:'deliver_both',t:'Lay the scroll flat between the Senju and Uchiha seals',
                ok:X=>{X.f.dispatchDone=true;X.f.mitoSafe=true;X.add('truce',18);X.add('uzushio',18);X.pts(5);
                  if(present(X,MI))X.relate(MI,10,'You brought the Uzushio terms through the smoke.');
                  if(present(X,H))X.relate(H,8,'You kept the ink moving while steel flew.');
                  return 'Both envoys read the same line at once: Uzushio guarantees the truce only if both clans sign before dusk.';}
              },
              {
                id:'deliver_uzu',t:'Hand the scroll directly to the Uzushio envoy and guard the screen',
                ok:X=>{X.f.dispatchDone=true;X.f.mitoSafe=true;X.add('uzushio',22);X.add('truce',10);X.pts(4);
                  if(present(X,MI))X.relate(MI,12,'You stood by the Uzushio delegation under fire.');
                  if(present(X,A))X.relate(A,10,'You guarded the Whirlpool courier line.');
                  return mitoLead(X).name+' breaks the wax, nods once, and activates the red barrier tags around the pavilion.';}
              }
            ]
          }
        ]
      },

      /* ---- ADULT MULTI-WAVE COMBAT ROUTE 1: Protect Mito's Uzushio Delegation (age 12+) ---- */
      {
        id:'landing',at:'pier',t:'Protect the Uzushio delegation',place:'The red-willow landing',i:'🌀',from:0,to:11,
        why:adultGate,
        stages:[
          {
            x:X=>'Wave 1: River-country saboteurs rush the gangplank with oil jars and hooked blades. '+capStart(mitoLead(X).full)+' stands in front of the seal-chest, red ink already glowing on the planks.'+wearNote(X),
            ch:[
              {
                id:'wave1_fight',t:'Break the saboteur vanguard on the pier',
                fight:fight('River-Country Saboteur Vanguard','B',32,'Smoke on the gangplank'),
                ok:X=>{applyWaveWear(X,true,10,15,'rope burn');X.f.reedsCleared=true;X.add('uzushio',14);X.add('ambush',-18);X.pts(4);
                  return 'You sweep the oil jars into the current and drive the vanguard off the planks.';},
                bad:X=>{applyWaveWear(X,false,14,18,'shallow slash across the ribs');X.add('uzushio',-4);X.add('ambush',-6);
                  return 'A hooked blade opens your sleeve before the Uzushio boatmen shove them back with poles.';}
              },
              {
                id:'inthebarrels',t:'“Mito! The BARRELS!”',hide:X=>!told('properslips','notfinishedyet','satossister','holdyourbreath')||!X.up('char_mito_uzumaki'),
                ok:X=>{initWear(X);X.f.reedsCleared=true;X.add('uzushio',18);X.add('ambush',-20);X.pts(5);
                  return 'She’s got the brush behind her ear already. There are eleven herring barrels standing on that gangplank. A moment later they’re all swearing. “Name?” says Mito to the first one, there are arrows sticking in the wood right and left of her. “Go to HELL!” “How do you spell that?” One of them’s begun to laugh in there. One could hear that he hadn’t meant to.';}
              },
              {
                id:'wave1_seal',t:'Snap their explosive tag-ring with sealing or sensory skill',
                why:X=>X.skill('seal')||X.skill('sense')?'':'Requires sealing or chakra sensing',
                ok:X=>{initWear(X);X.f.ch=Math.max(0,X.f.ch-10);X.f.reedsCleared=true;X.add('uzushio',18);X.add('ambush',-20);X.pts(5);
                  return 'You cut the central chakra thread. Every tag along the pilings drops dead into the silt.';}
              }
            ]
          },
          {
            x:X=>'Wave 2: A mercenary blade-squad crashes through the willows straight at '+mitoLead(X).full+'. Your breathing is sharp; the planks are slick with river water and blood.'+wearNote(X),
            ch:[
              {
                id:'wave2_fight',t:'Hold the gangplank against the mercenary blade-captain',
                fight:fight('Mercenary Blade-Captain','A',52,'Steel at the mooring posts'),
                ok:X=>{applyWaveWear(X,true,14,20,'bruised shoulder');X.f.mitoSafe=true;X.add('uzushio',18);X.add('ambush',-20);X.pts(5);
                  if(present(X,MI))X.relate(MI,12,'You held the red-willow pier for her delegation.');
                  return 'Your counter snaps his guard. '+mitoLead(X).name+' seals the mooring posts behind you.';},
                bad:X=>{applyWaveWear(X,false,18,22,'deep forearm cut');X.add('uzushio',-8);X.add('ambush',-8);
                  return 'He drives you back to the gunwale. '+mitoLead(X).name+' throws up a crimson chain to keep him off the chest.';}
              },
              {
                id:'wave2_cover',t:'Raise an earth wall or medical screen to pull the delegation back',
                why:X=>X.skill('earth')||X.skill('medic')?'':'Requires earth release or medical ninjutsu',
                ok:X=>{applyWaveWear(X,true,8,22,null);X.f.mitoSafe=true;X.add('uzushio',16);X.add('ambush',-14);X.pts(4);
                  return 'Stone and chakra hold the narrow neck of the pier long enough for the seal-chest to reach high ground.';}
              },
              {
                id:'shield_mito',t:'Hold the burning pier alone at the cost of your life',final:true,
                ok:X=>sacrificeSelf(
                  X,
                  'You plant your feet on the burning planks and lock the gate behind '+mitoLead(X).full+'. The barge clears the stakes; the river takes the rest.',
                  'Gave your life holding the red-willow pier for the Uzushio delegation',
                  'mitoSafe'
                )
              }
            ]
          },
          {
            x:X=>'Wave 3: Through the ash steps Kurogane of the Hagoromo warband, twin iron cleavers wet with river mud. “No village. No pact. We were paid in gold to keep the clans bleeding.”'+wearNote(X),
            ch:[
              {
                id:'wave3_warlord',t:'Duel Kurogane of the Hagoromo',
                fight:fight('Kurogane of the Hagoromo','S',70,'The saboteur warlord',WARLORD),
                ok:X=>{applyWaveWear(X,true,16,24,'split brow');X.f.warlordDown=true;X.f.mitoSafe=true;X.add('ambush',-35);X.add('uzushio',16);X.add('truce',14);X.pts(7);
                  return 'One cleaver spins into the mud. Kurogane drops to a knee with your steel at his throat.';},
                bad:X=>{applyWaveWear(X,false,20,25,'cracked ribs');X.add('ambush',-10);X.add('uzushio',-10);
                  return 'His iron catches your ribs and sends you skidding across the gravel. He laughs, then pulls back into the smoke as reinforcements arrive.';}
              },
              {
                id:'wave3_retreat_pier',t:'Break contact and fall back to the pavilion',
                ok:X=>{X.add('ambush',-5);X.add('uzushio',-6);return 'You throw smoke and haul the wounded back behind the pavilion stakes.';}
              }
            ]
          },
          {
            when:X=>!!X.f.warlordDown,
            x:'Kurogane spits blood onto the pebbles. His hired bannermen watch from the reeds to see whether the new truce begins with an execution or a chain.',
            ch:[
              {
                id:'kill_warlord',t:'Execute Kurogane on the landing',final:true,
                ok:X=>{
                  X.f.warlordFate='killed';
                  X.die(WARLORD,'Executed on the red-willow landing after the Year -2 summit ambush.','player',st()?.name);
                  X.f.killedLeaders.push(WARLORD);
                  X.add('ambush',-20);X.add('truce',6);X.pts(3);
                  return 'One clean stroke. His mercenaries break and scatter into the river brush.';
                }
              },
              {
                id:'spare_warlord',t:'Bind him alive in Uzushio chains and expose his employers',final:true,
                ok:X=>{
                  X.f.warlordFate='spared';
                  X.f.intelExposed=true;
                  X.f.sparedLeaders.push(WARLORD);
                  X.add('truce',16);X.add('uzushio',10);X.add('ambush',-15);X.pts(4);
                  if(present(X,H))X.relate(H,8,'You spared the saboteur warlord to prove who paid him.');
                  return 'He talks before the wax cools — naming the borderland lords who paid to shatter the truce. Both clans lower their blades.';
                }
              }
            ]
          }
        ]
      },

      /* ---- ADULT MULTI-WAVE COMBAT ROUTE 2: Crush the Summit Ambush / Madara or Tobirama Flank (age 12+) ---- */
      {
        id:'ambush',at:'ridge',t:'Crush the summit ambush on the ridge',place:'The cedar ridge',i:'⚔️',from:0,to:11,
        why:adultGate,
        stages:[
          {
            x:X=>'Smoke splits the cedar ridge in two. To the north, '+tobiramaLead(X).full+' is forming a water line by the creek. To the south, '+madaraLead(X).full+' is cutting straight into the mercenary flank. Whose shoulder do you fight at?',
            ch:[
              {
                id:'flank_tobirama',excl:'flank',
                t:X=>'Fight beside '+tobiramaLead(X).name+' on the north creek',
                ok:X=>{X.f.flank='tobirama';X.add('ambush',-10);X.pts(2);
                  if(present(X,T))X.relate(T,10,'You took the north creek flank beside him.');
                  return tobiramaLead(X).name+' nods once without looking away from the trees. “Watch the blind slope. Do not let them turn our rear.”';}
              },
              {
                id:'flank_madara',excl:'flank',
                t:X=>'Fight beside '+madaraLead(X).name+' on the south ridge',
                ok:X=>{X.f.flank='madara';X.add('ambush',-10);X.pts(2);
                  if(present(X,M))X.relate(M,10,'You took the south ridge flank beside him.');
                  return madaraLead(X).name+' shifts his grip on his weapon. “Keep pace, then. Anyone who lingers in this smoke burns.”';}
              },
              {
                id:'flank_center',excl:'flank',
                t:'Hold the center trail alone so neither flank turns on the other',
                ok:X=>{X.f.flank='center';X.add('truce',12);X.add('ambush',-8);X.pts(3);
                  return 'You plant yourself on the wet stone marker between both banners. No one crosses without answering to you.';}
              }
            ]
          },
          {
            x:X=>'Wave 1: Hired ridge-runners and dissident scouts surge through the cedar smoke with fire-arrows aimed at the pavilion roof.'+wearNote(X),
            ch:[
              {
                id:'ridge_wave1',t:'Cut through the hired ridge captain’s line',
                fight:fight('Hired Ridge Captain','A',48,'Fire in the cedars'),
                ok:X=>{applyWaveWear(X,true,12,18,'smoke-burned lungs');X.add('ambush',-22);X.add('truce',10);X.pts(4);
                  return 'The fire-arrows scatter into wet moss. The ridge line holds.';},
                bad:X=>{applyWaveWear(X,false,16,20,'arrow graze on the calf');X.add('ambush',-6);X.add('truce',-6);
                  return 'A shaft clips your calf as you roll behind a trunk. The pavilion roof catches a stray spark.';}
              },
              {
                id:'ridge_sweep',t:'Flush the bowmen out with speed or chakra sensing',
                stat:'speed',dc:34,
                ok:X=>{applyWaveWear(X,true,6,14,null);X.add('ambush',-18);X.add('truce',8);X.pts(4);
                  return 'You move from trunk to trunk faster than they can nock. Three bowmen drop their quivers and run.';},
                bad:X=>{applyWaveWear(X,false,12,16,'thorn-torn palms');X.add('ambush',-6);
                  return 'Wet pine needles betray your footing, and the volley still lands near the camp.';}
              }
            ]
          },
          {
            x:X=>{
              const opp=opposingLeader(X);
              return 'Wave 2: Through the clearing smoke, '+opp.name+' misreads the flank signal and charges straight across the truce line, steel bare.'+wearNote(X);
            },
            ch:[
              {
                id:'ridge_wave2_duel',
                t:X=>'Meet '+opposingLeader(X).short+' blade to blade',
                fight:fight('Rival Faction Commander','S',66,'Swords drawn under the truce banner'),
                ok:X=>{applyWaveWear(X,true,16,24,'gashed shoulder');X.f.rivalDown=true;X.f.ambushCrushed=true;X.add('ambush',-25);X.pts(6);
                  return 'Steel rings across the clearing. '+opposingLeader(X).name+' hits one knee, weapon knocked three paces into the ferns.';},
                bad:X=>{applyWaveWear(X,false,20,24,'deep chest bruise');X.add('truce',-14);X.add('ambush',-6);
                  return opposingLeader(X).name+' breaks your guard and forces you back into the ditch. Both clans roar for blood.';}
              },
              {
                id:'ridge_step_between',t:'Throw down your own blade and shout the truce-breach proof',stat:'charisma',dc:36,
                ok:X=>{X.f.ambushCrushed=true;X.add('truce',20);X.add('ambush',-20);X.pts(5);
                  return opposingLeader(X).name+' checks the swing an inch from your collar, sees the notched Hagoromo iron at your feet, and lowers the blade.';},
                bad:X=>{applyWaveWear(X,false,10,10,'cut cheek');X.add('truce',-10);
                  return 'Your shout is drowned in fire. Steel still clashes along the ridge.';}
              },
              {
                id:'shield_truce',t:'Throw yourself across the breaking line at the cost of your life',final:true,
                ok:X=>sacrificeSelf(
                  X,
                  'You catch both blades on your own guard until the captains freeze in shock. Neither clan can swing again over your body.',
                  'Gave your life stopping a faction massacre on the cedar ridge',
                  'ambushCrushed'
                )
              }
            ]
          },
          {
            when:X=>!!X.f.rivalDown,
            x:X=>{
              const opp=opposingLeader(X);
              return opp.name+' kneels in the wet ferns, breathing hard. Both flanks have gone dead silent. One wrist-turn ends a generation of rivalry — or ends the truce forever.';
            },
            ch:[
              {
                id:'spare_rival',t:X=>'Offer a hand and spare '+opposingLeader(X).short,final:true,
                ok:X=>{
                  const opp=opposingLeader(X);
                  X.f.rivalFate='spared';
                  if(opp.id){
                    X.f.sparedLeaders.push(opp.id);
                    if(present(X,opp.id))X.relate(opp.id,10,'You stayed your hand on the cedar ridge.');
                  }
                  X.add('truce',20);X.add('ambush',-15);X.pts(5);
                  return opp.name+' takes your forearm, rises, and calls off the flank. “Hired blades,” '+opp.short+' says quietly. “Back to the table.”';
                }
              },
              {
                id:'kill_rival',t:X=>'Kill '+opposingLeader(X).short+' where they kneel',final:true,
                ok:X=>{
                  const opp=opposingLeader(X);
                  X.f.rivalFate='killed';
                  if(opp.id){
                    X.f.leaderKilled=true;
                    X.f.killedLeaders.push(opp.id);
                    X.die(opp.id,'Slain on the cedar ridge during the Year -2 truce summit.','player',st()?.name);
                  }else{
                    X.f.killedLeaders.push('mercenary_captain');
                  }
                  X.add('truce',-45);X.add('uzushio',-20);X.pts(2);
                  return 'The blade comes down. A single howl rises from the trees, and every truce banner along the river is torn from its staff.';
                }
              }
            ]
          }
        ]
      },

      /* ---- MEDIATION ROUTE: Hold the Truce Together at the Pavilion ---- */
      {
        id:'mediate',at:'pavilion',t:'Mediate at the truce pavilion',place:'The truce pavilion',i:'⚖️',from:1,to:11,
        why:X=>done(X)?'The landing is already decided.':(st()?.age||0)<12&&!X.f.dispatchDone?'Deliver the sealed dispatch before speaking at the table.':'',
        stages:[
          {
            x:X=>'Inside the open pavilion, '+senjuLead(X).full+' and '+madaraLead(X).full+' stand on opposite sides of the wet inkstone while '+mitoLead(X).full+' keeps one hand on the red seal-box.',
            ch:[
              {
                id:'present_proof',t:'Lay the saboteurs’ notched iron and payment proof on the map',
                why:X=>X.f.spotted||X.f.intelExposed||X.f.reedsCleared||X.f.dispatchDone?'':'Gather proof at the reeds, pier, or dispatch first',
                ok:X=>{X.f.mediated=true;X.add('truce',22);X.add('uzushio',14);X.pts(5);
                  return 'Nobody speaks for five heartbeats. Then '+senjuLead(X).name+' slides the inkstone back to the center of the table.';}
              },
              {
                id:'nobut',t:'“Show them the other sheet. The one with the ‘but’ on it”',hide:X=>!told('defense','nobut','apaperboat','letthemsleep','mindingtheshoes')||!X.up('char_mito_uzumaki'),
                ok:X=>{X.f.mediated=true;X.add('truce',20);X.add('uzushio',16);X.pts(5);
                  return 'Mito’s got red ears. She’s fetched a stack of slips out of her sleeve, they’re all from the Senju camp. OLD MAN BY THE FIRE. THEY’VE GIVEN HIM THE BEST PLACE. She’s laid them on the table, one after the other, between the swords. “I was there,” she says. “I sold ink. I wanted to know whether you’re people one can tie a rope to.” They’ve read them. They’ve all looked for their own.';}
              },
              {
                id:'invoke_ford',t:'Remind both clans what the Naka crossing already cost',stat:'charisma',dc:30,
                ok:X=>{X.f.mediated=true;X.add('truce',18);X.add('uzushio',10);X.pts(4);
                  return 'The room goes quiet. Even the youngest captains drop their hands from their hilts.';},
                bad:X=>{X.add('truce',4);
                  return 'Old grief cuts both ways, but at least no steel leaves its scabbard.';}
              }
            ]
          },
          {
            x:X=>capStart(mitoLead(X).full)+' sets the spiral brush beside the parchment. '+(playerWithMito()
              ?'She glances at you with quiet steadiness while '+senjuLead(X).name+' gives you an easy, ungrudging nod. “Uzushio will bind its seals to this peace by treaty of arms and independence — no marriage match needed.”'
              :'“Uzushio will bind its seals to this peace — by marriage alliance or by a formal military treaty guaranteeing Uzushio’s independence and defense.”'),
            ch:[
              {
                id:'terms_military',t:'Seal the Military & Defense Pact: guarantee Uzushio’s independence and mutual defense',
                ok:X=>{X.f.terms='military_defense';X.f.pactType='military_defense';X.f.mediated=true;X.add('truce',24);X.add('uzushio',22);X.add('ambush',-10);X.pts(6);
                  if(playerWithMito()){
                    if(present(X,H))X.relate(H,12,'Hashirama accepted your bond with Mito without bitterness and sealed the military pact as your loyal friend.');
                    if(present(X,MI))X.relate(MI,14,'You secured Uzushio’s independence and defense while honoring your bond together.');
                    if(present(X,M))X.relate(M,8,'You defended the Uchiha seat at the table.');
                    return 'Hashirama clasps your shoulder with a warm, ungrudging grin — “She chose well, my friend. Steel and seals bind two nations better than any arranged match.” Three seals press into warm red wax, guaranteeing Uzushio’s independence and mutual defense.';
                  }
                  if(present(X,H))X.relate(H,10,'You brokered the Senju–Uzumaki military and defense pact.');
                  if(present(X,MI))X.relate(MI,12,'You guaranteed Uzushio’s independence and mutual defense.');
                  if(present(X,M))X.relate(M,8,'You defended the Uchiha seat at the table.');
                  return 'Three seals press into warm red wax: wood, fan, and spiral. The formal military pact guarantees Uzushio’s independence and mutual defense without requiring a marriage match.';}
              },
              {
                id:'sixwhocome',t:'“Six people who come when you ring. With names”',hide:X=>!told('defense')||!X.up('char_mito_uzumaki'),
                ok:X=>{X.f.terms='military_defense';X.f.pactType='military_defense';X.f.mediated=true;X.add('truce',26);X.add('uzushio',26);X.add('ambush',-12);X.pts(7);
                  if(present(X,H))X.relate(H,10,'You two asked for six people instead of a fleet.');
                  X.relate(MI,14,'Your name was already standing on her sheet when she put it on the table.');
                  if(present(X,M))X.relate(M,8,'You defended the Uchiha seat at the table.');
                  return 'That was all. Eleven clan heads had been expecting a fleet. “Only six?” somebody’s asked. “Six real ones,” says Mito. “They’re to say it themselves.” There’s one name on it already. It’s got a thumbprint on it. It was quiet for a while, and then a chair’s been pushed back. And another one. By the time it had got dark, there were nineteen names, and they’d run out of sheet.';}
              },
              {
                id:'terms_equal',t:'Seal the Marriage Alliance: equal council seats and Hashirama–Mito blood-oath',
                hide:X=>!canHashiramaMarryMito(X),
                ok:X=>{X.f.terms='equal';X.f.pactType='marriage';X.f.mediated=true;X.add('truce',24);X.add('uzushio',22);X.add('ambush',-10);X.pts(6);
                  if(present(X,H))X.relate(H,10,'You brokered the equal three-way truce.');
                  if(present(X,MI))X.relate(MI,12,'You honored Uzushio’s blood-oath.');
                  if(present(X,M))X.relate(M,8,'You defended the Uchiha seat at the table.');
                  return 'Three seals press into warm red wax: wood, fan, and spiral.';}
              },
              {
                id:'terms_senju_uzu',t:'Seal the Senju–Uzumaki pact first and leave the Uchiha terms for later',
                ok:X=>{X.f.terms='senju_uzu';X.add('uzushio',18);X.add('truce',-10);X.pts(3);
                  if(present(X,MI))X.relate(MI,8,'You secured Uzushio’s bond with the Senju.');
                  if(present(X,M))X.relate(M,-14,'You sidelined the Uchiha at the pact table.');
                  return 'The spiral and wood seals dry fast. Across the table, '+madaraLead(X).name+' folds his arms and says nothing.';}
              },
              {
                id:'wreck_talks',t:'Denounce the pact and overturn the inkstone',final:true,
                ok:X=>{X.f.sabotaged=true;X.add('truce',-50);X.add('uzushio',-35);
                  return 'Black ink runs across the parchment and drips onto the mud. '+mitoLead(X).name+' snaps the seal-box shut and turns back toward the barge.';}
              }
            ]
          }
        ]
      },

      /* ---- SETTLERS ROUTE: Defend the Unarmed River-Folk ---- */
      {
        id:'settlers',at:'flats',t:'Defend the settlers on the willow flats',place:'The willow flats',i:'🛖',from:0,to:11,
        why:X=>done(X)?'The landing is already decided.':'',
        stages:[
          {
            x:X=>'Three family carts stand wedged between burning river grass and fleeing mercenaries. Unarmed settlers hold their children against the wheels.'+wearNote(X),
            ch:[
              {
                id:'settlers_fight',t:'Drive off the mercenary arson squad',
                hide:()=>(st()?.age||0)<12,
                fight:fight('Mercenary Arson Squad','B',36,'The willow flats'),
                ok:X=>{applyWaveWear(X,true,10,14,null);X.add('ambush',-14);X.add('truce',12);X.pts(4);
                  return 'You scatter the torch-bearers into the marsh before the second wagon catches.';},
                bad:X=>{applyWaveWear(X,false,14,16,'singed forearm');X.add('ambush',-5);X.add('truce',4);
                  return 'Smoke blinds you for a beat, but the settlers still clear the burning wheel-ruts.';}
              },
              {
                id:'settlers_trench',t:'Cut a firebreak and guide the carts down the shallow bank',stat:'speed',dc:25,
                ok:X=>{X.add('truce',12);X.add('uzushio',8);X.pts(3);
                  return 'Wet mud smothers the grass line. All three carts roll clear toward the stone shrine.';},
                bad:X=>{X.wound(5);X.add('truce',6);
                  return 'Sparks scorch your hem, yet every family reaches the shallows alive.';}
              }
            ]
          },
          {
            x:'The river-folk reach the stone shrine, watching both clan banners through the smoke. “If this is peace,” an old boatman asks, “who keeps us safe tomorrow?”',
            ch:[
              {
                id:'settlers_escort',t:'Escort them to the Uzushio barge and post joint sentries',
                ok:X=>{X.f.settlersSaved=true;X.add('truce',14);X.add('uzushio',12);X.pts(4);
                  return 'Senju and Uchiha outriders take the shrine steps side by side. The old boatman finally puts his oar down.';}
              },
              {
                id:'settlers_heal',t:'Bind the burned and wounded before returning to the landing',
                ok:X=>{X.f.settlersSaved=true;X.add('truce',10);X.add('uzushio',8);X.pts(3);
                  return 'Clean cloth, river water, and steady hands. Word of who stood by the river-folk reaches the pavilion before dusk.';}
              }
            ]
          }
        ]
      },

      /* ---- TACTICAL RETREAT ROUTE ---- */
      {
        id:'retreat',at:'*',t:'Tactical retreat from the landing',place:'The high bank',i:'🛶',from:0,to:11,
        why:X=>done(X)?'The landing is already decided.':'',
        stages:[
          {
            x:X=>'The high bank overlooks the entire red-willow landing. You can catch your breath and bind your wounds here, or pull out of the summit completely.'+wearNote(X),
            ch:[
              {
                id:'regroup',t:'Pull back briefly to bind wounds and steady your chakra',
                ok:X=>{
                  initWear(X);
                  X.f.hp=Math.min(100,X.f.hp+18);
                  X.f.ch=Math.min(100,X.f.ch+25);
                  st().health=clampVal((st().health||100)+10,1,100);
                  X.add('ambush',4);
                  return 'Cold water on your wrists, tight linen over the cuts. You are still in the fight.';
                }
              },
              {
                id:'leave',t:'Withdraw from the landing completely',final:true,
                ok:X=>{
                  X.f.left=true;
                  return 'You turn your back on the smoke and take the high road out of the valley. Whatever is signed tonight will be signed without you.';
                }
              }
            ]
          },
          {
            x:X=>'Smoke climbs past the willow tops below. Your bandages are tight; the high road behind you is still open.'+wearNote(X),
            ch:[
              {
                id:'leave',t:'Withdraw from the landing completely',final:true,
                ok:X=>{
                  X.f.left=true;
                  return 'You turn your back on the smoke and take the high road out of the valley. Whatever is signed tonight will be signed without you.';
                }
              },
              {
                id:'rally',t:'Steady your breath and drop back toward the pier',final:true,
                ok:X=>{
                  X.add('truce',4);
                  return 'You tighten your sandal-straps and go back down into the smoke.';
                }
              }
            ]
          }
        ]
      },

      /* ---- CLOSE ROUTE ---- */
      {
        id:'endpact',at:'*',t:'Seal the evening at the landing',place:'Dusk on the river',i:'🌅',from:0,to:11,secret:true,
        why:X=>X.f.warlordDown||X.f.ambushCrushed||X.f.dispatchDone||X.f.mediated?'':'The ambush is still underway.',
        stages:[
          {
            x:'The last smoke drifts downstream. Envoys gather around the lantern at the pavilion.',
            ch:[
              {
                id:'finish',t:'Let the evening’s terms stand',final:true,
                ok:X=>{X.f.closed=true;return 'The lanterns are dipped twice. The landing goes quiet.';}
              }
            ]
          }
        ]
      }
    ],
    resolve(X){
      const outcome=computeOutcome(X);
      const d=record(X,outcome);
      const sl=senjuLead(X),ml=madaraLead(X),ul=mitoLead(X),al=ashinaLead(X);
      const text=[];

      if(outcome==='pact_succeeded'){
        // Only mark surviving canon actors spared — never touch dead actors
        if(present(X,MI))X.spare(MI,'Survived the Year -2 summit ambush and sealed the Spiral Pact.');
        if(present(X,H))X.spare(H,'Held the Year -2 truce table.');
        if(present(X,M))X.spare(M,'Kept the Uchiha banner at the Year -2 truce.');
        text.push(
          'Before dusk, red wax cools over three emblems at the willow landing. '+
          capStart(ul.full)+' clasps forearms with '+sl.full+', binding Uzushio’s seals to the coming village while '+
          ml.full+' sheaths steel on the ridge.'
        );
        text.push(
          'Konoha’s founding stands on firm ground: Uzushio’s blood-oath alliance is strong, and the First Hokage’s council opens in balance.'
        );
      }else if(outcome==='pact_weakened'){
        text.push(
          'The truce holds by a frayed thread. '+capStart(ul.full)+' and '+al.full+
          ' depart with scorched crates and grim faces; '+sl.full+' and '+ml.full+
          ' sign the parchment without meeting each other’s eyes.'
        );
        text.push(
          'Konoha’s founding will go forward fragile: Uzushio’s alliance is strained, and every seat on the First Hokage’s council will be contested.'
        );
      }else{
        text.push(
          'The summit collapses in blood and river smoke. '+capStart(ul.full)+
          ' orders the mooring lines cut before the wax can be pressed, and the red spiral vanishes into the mist downstream.'
        );
        text.push(
          'Konoha’s founding is fractured before its first wall is raised: Uzushio withdraws its guarantee, and the balance of the First Hokage’s council shifts permanently.'
        );
      }

      if(outcome==='pact_succeeded'&&d.type==='military_defense'){
        text.push('The Senju–Uzumaki Military & Defense Pact guarantees Uzushio’s independence and mutual defense by treaty of arms — no marriage match required.');
      }
      if(d.mitoPlayerPartner&&present(X,H)&&outcome!=='pact_failed'){
        text.push('Hashirama accepts your relationship with Mito without a trace of bitterness, clasping your forearm as a loyal friend as the treaty dries.');
      }
      if(d.warlordFate==='killed')text.push('Kurogane of the Hagoromo lies dead on the gravel; his hired warband dissolves.');
      else if(d.warlordFate==='spared')text.push('Kurogane is led away in Uzushio chains, his employers’ names written into the summit record.');

      if(d.sacrifice)text.push('They set an empty cup beside the red-willow lantern for the shinobi who held the line alone.');
      if(d.settlersSaved)text.push('The river-folk return to the flats at dawn, remembering who pulled their carts out of the fire.');

      return {
        id:outcome,
        title:outcome==='pact_succeeded'
          ?'The Spiral Pact holds'
          :outcome==='pact_weakened'
            ?'A frayed truce'
            :'Blood on the willow landing',
        text
      };
    }
  });

  if(typeof ST_EV!=='undefined'&&Array.isArray(ST_EV)){
    ST_EV.unshift({
      id:'pact',
      t:'The Truce & Senju–Uzumaki Pact',
      y:[-2,-2],
      p:1,
      pre:function(){const p=CRISIS.plan();return !!p&&p.def.id==='pact';},
      run:function(){CRISIS.start('pact');}
    });
  }
})();
