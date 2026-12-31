/* The Riverbank Standoff (Year -14): skipped stones, drawn steel, and the Naka line. */
(function(){
  'use strict';
  const H='char_hashirama_senju',T='char_tobirama_senju',B='char_butsuma_senju',
    TK='char_toka_senju',K='char_kawarama_senju',IT='char_itama_senju',
    M='char_madara_uchiha',I='char_izuna_uchiha',TJ='char_tajima_uchiha',
    HK='char_hikaku_uchiha',NK='char_naka_uchiha',NR='char_naori_uchiha';
  const ALLIED=['clan_senju','clan_uchiha','clan_uzumaki','clan_sarutobi','clan_hyuga','clan_hagoromo'];
  const isUchiha=()=>S.clan==='clan_uchiha';
  const isSenju=()=>S.clan==='clan_senju';
  const isOutsider=()=>!isSenju()&&!isUchiha();
  const bond=(id)=>S.npc&&S.npc[id]?Number(S.npc[id].rel)||0:0;
  const flag=(k)=>S?.ledger?.flags?.[k];
  // What his book (“No Helping”) has taught you
  const told=(...k)=>k.some(x=>flag('story.canon-hashirama_senju.'+x));
  const calm=(X,n)=>{X.f.peaceGesture=true;X.add('peace',n);X.add('standoff',-25);X.pts(6);};

  function eligible(){
    return S.age>=5&&(S.village==='village_konoha'||ALLIED.includes(S.clan)||
      bond(H)>=15||bond(M)>=15||bond(B)>=15||bond(TJ)>=15||bond(T)>=15||bond(I)>=15);
  }
  function avail(id){return WLEDGER.actorStatus(id).available;}
  function check(){
    if(!eligible()||S.riverbank?.resolved)return null;
    const anySenju=[H,T,B,TK,K,IT].some(avail);
    const anyUchiha=[M,I,TJ,HK,NK,NR].some(avail);
    if(!anySenju||!anyUchiha)return null;
    return {run:1};
  }

  // Snapshot who was alive when the standoff began so aftermath never misattributes prior deaths.
  function snapStart(X){
    if(X.f.aliveAtStart)return;
    X.f.aliveAtStart={};
    [H,T,B,TK,K,IT,M,I,TJ,HK,NK,NR].forEach(id=>{X.f.aliveAtStart[id]=X.alive(id);});
  }
  const diedHere=(X,id)=>!X.alive(id)&&(!X.f.aliveAtStart||X.f.aliveAtStart[id]!==false);

  // Prior Warring States history helpers (Kawarama -18, Itama -15, permanent deaths).
  function kawAlive(X){
    return X.alive(K)&&S.kawarama?.alive!==false&&flag('kawarama.alive')!==false;
  }
  function itaAlive(X){
    return X.alive(IT)&&S.itama?.alive!==false&&flag('itama.alive')!==false;
  }
  function kawSparedByUchiha(){
    return !!(S.kawarama?.sparedByUchiha||flag('kawarama.sparedByUchiha'));
  }
  function kawRescuerName(){
    return S.kawarama?.rescuerName||flag('kawarama.rescuerName')||null;
  }
  function itaPeacePath(){
    return !!(S.itama?.peacePath||flag('itama.peacePath'));
  }

  // Player living family members (parents, siblings, living partner, children age >= 5).
  function livingKin(){
    const list=[];
    if(S.partner&&S.partner.alive){
      list.push({name:S.partner.name,role:S.partner.status==='married'?'spouse':'partner',age:S.partner.age||S.age,adult:(S.partner.age||S.age)>=12});
    }
    if(Array.isArray(S.family)){
      S.family.forEach(f=>{
        if(f&&f.alive&&f.name)list.push({name:f.name,role:f.role||(f.sib?'sibling':'parent'),age:f.age||20,adult:(f.age||20)>=12});
      });
    }
    if(Array.isArray(S.kids)){
      S.kids.forEach(k=>{
        if(k&&k.alive&&k.name&&(k.age||0)>=5)list.push({name:k.name,role:'child',age:k.age,adult:k.age>=12});
      });
    }
    const adults=list.filter(k=>k.adult);
    const lead=adults[0]||list[0]||null;
    const summary=list.length===0?'':list.length===1?list[0].name:list.length===2?(list[0].name+' and '+list[1].name):(list[0].name+' and your kin');
    return {list,adults,lead,summary};
  }

  // Dynamic survivor-aware roster for both banks (NEVER includes dead actors).
  function roster(X){
    const senju=[];
    const sLead=X.alive(B)?B:X.alive(TK)?TK:X.alive(H)?H:X.alive(T)?T:null;
    [sLead,H,T].forEach(id=>{if(id&&X.alive(id)&&!senju.includes(id))senju.push(id);});
    if(kawAlive(X)&&!senju.includes(K))senju.push(K);
    if(itaAlive(X)&&!senju.includes(IT))senju.push(IT);

    const uchiha=[];
    const uLead=X.alive(TJ)?TJ:X.alive(HK)?HK:X.alive(M)?M:X.alive(NK)?NK:X.alive(NR)?NR:null;
    [uLead,M,I].forEach(id=>{if(id&&X.alive(id)&&!uchiha.includes(id))uchiha.push(id);});
    const reinforce=[];
    [HK,NK,NR].forEach(id=>{
      if(uchiha.length<senju.length&&X.alive(id)&&!uchiha.includes(id)){
        uchiha.push(id);
        reinforce.push(id);
      }
    });
    const nS=senju.length,nU=uchiha.length;
    const words={1:'one',2:'two',3:'three',4:'four',5:'five',6:'six'};
    const scaleText=(words[nS]||String(nS))+' against '+(words[nU]||String(nU));
    const scaleCode=nS+'v'+nU;
    return {senju,uchiha,sLead,uLead,reinforce,scaleText,scaleCode};
  }

  function shortName(id){
    const map={
      [H]:'Hashirama',[T]:'Tobirama',[B]:'Butsuma',[TK]:'Tōka',[K]:'Kawarama',[IT]:'Itama',
      [M]:'Madara',[I]:'Izuna',[TJ]:'Tajima',[HK]:'Hikaku',[NK]:'Naka',[NR]:'Naori'
    };
    return map[id]||'a captain';
  }
  function listNames(ids){
    const ns=ids.map(shortName);
    if(!ns.length)return 'the clan elders';
    if(ns.length===1)return ns[0];
    if(ns.length===2)return ns[0]+' and '+ns[1];
    return ns.slice(0,-1).join(', ')+', and '+ns[ns.length-1];
  }
  function senjuLeadName(X){const r=roster(X);return r.sLead?shortName(r.sLead):'the Senju captains';}
  function uchihaLeadName(X){const r=roster(X);return r.uLead?shortName(r.uLead):'the Uchiha captains';}
  function senjuLeadUp(X){return X.up(B)?B:X.up(TK)?TK:X.up(T)?T:null;}
  function uchihaLeadUp(X){return X.up(TJ)?TJ:X.up(HK)?HK:X.up(NK)?NK:X.up(NR)?NR:null;}

  const canPeace=X=>!!(itaAlive(X)&&itaPeacePath()||X.f.peaceGesture||X.f.peaceBacked||X.m.peace>0);
  const done=X=>!!(X.f.outcome||X.f.left);
  const hpNote=X=>X.f.hp!=null?' ('+X.f.hp+' HP · '+X.f.ch+' chakra left from the last bout.)':'';
  const fight=(name,tier,lv,title,cid)=>({name,tier,lv,title,cid});

  function settleOutcome(X,outcome){
    if(X.f.outcome)return;
    X.f.outcome=outcome;
    if(outcome==='canon_break')X.f.madaraSharingan=true;
    if(outcome==='fragile_truce'){X.add('peace',100);X.add('standoff',-60);}
    if(outcome==='reluctant_retreat'){X.add('standoff',-35);}
  }

  function record(X,outcome){
    const f=X.f,d=S.riverbank??={};
    const r=roster(X);
    const bondState=outcome==='fragile_truce'?'secret_truce':outcome==='reluctant_retreat'?'strained':'broken';
    const madaraSharingan=!!(f.madaraSharingan||outcome==='canon_break'||f.bloodyBreak);
    const butsumaDead=!X.alive(B),tajimaDead=!X.alive(TJ),hikakuDead=!X.alive(HK),
      tokaDead=!X.alive(TK),nakaDead=!X.alive(NK),naoriDead=!X.alive(NR);
    const kawaramaPresent=!!r.senju.includes(K);
    const itamaPresent=!!r.senju.includes(IT);
    const itamaPeaceAttempt=!!(itamaPresent&&itaPeacePath()&&(f.peaceBacked||outcome==='fragile_truce'||outcome==='reluctant_retreat'));
    Object.assign(d,{
      resolved:true,year:-14,outcome,bondState,madaraSharingan,
      scale:r.scaleCode,scaleText:r.scaleText,
      kawaramaPresent,itamaPresent,itamaPeaceAttempt,
      uchihaReinforcements:r.reinforce.slice(),
      familyBrought:!!f.familyBrought,familySheltered:!!f.familySheltered,
      warned:!!f.warned,sparedFoe:!!(f.sparedFoe||f.sparedSenju),
      butsumaDead,tajimaDead,hikakuDead,tokaDead,nakaDead,naoriDead
    });
    for(const k of ['resolved','year','outcome','bondState','madaraSharingan','scale','kawaramaPresent','itamaPresent','itamaPeaceAttempt','uchihaReinforcements','familyBrought','familySheltered','butsumaDead','tajimaDead','hikakuDead','tokaDead','nakaDead','naoriDead']){
      WLEDGER.setFlag('riverbank.'+k,d[k]);
    }
    WLEDGER.setFlag('warring.riverbank.outcome',outcome);
    WLEDGER.setFlag('warring.riverbank.scale',r.scaleCode);
    WLEDGER.setFlag('butsuma.alive',!butsumaDead);
    WLEDGER.setFlag('tajima.alive',!tajimaDead);
    WLEDGER.setFlag('hikaku.alive',!hikakuDead);
    WLEDGER.setFlag('toka.alive',!tokaDead);
    WLEDGER.setFlag('naka.alive',!nakaDead);
    WLEDGER.setFlag('naori.alive',!naoriDead);
    if(outcome==='fragile_truce'){
      if(X.alive(H))X.relate(H,10,'You kept a thread of peace alive on the Naka bank.');
      if(X.alive(M))X.relate(M,8,'You held the line without letting the bank turn to slaughter.');
      if(itamaPresent)X.relate(IT,10,'Your restraint gave his peace plea room to breathe.');
    }else if(outcome==='reluctant_retreat'){
      if(X.alive(H))X.relate(H,6,'Both clans left the Naka bank without a massacre.');
      if(X.alive(M))X.relate(M,5,'You helped pull the clans back from the water’s edge.');
    }else{
      if(isSenju()&&X.alive(H))X.relate(H,5,'You stood with the Senju on the afternoon his boyhood ended.');
      if(isUchiha()&&X.alive(M))X.relate(M,6,'You stood beside Madara when his Sharingan ignited on the Naka.');
    }
  }

  let PHASES=null;
  function refreshPhases(X){
    if(!PHASES)return;
    const r=roster(X);
    PHASES[1].x='Treeline shadows step onto the stones — '+r.scaleText+'. '+senjuLeadName(X)+' faces '+uchihaLeadName(X)+' across the shallow current.';
    PHASES[2].x=X.m.peace>=40?'Steel hangs a breath from the water while Hashirama and Madara search for a way out.':'Blades are bare on both banks. One wrong step turns the Naka red.';
  }

  // Carry HP and chakra across connected duels inside The Riverbank Standoff (saved in A.f for reload persistence).
  const playing=()=>S?.crisis?.active?.id==='riverbank'&&['senju_bank','uchiha_bank','ferry'].includes(S.crisis.active.pend?.r)?S.crisis.active.f:null;
  const beginCombat=newCombat,endCombat=finish;
  newCombat=function(){
    const c=beginCombat.apply(this,arguments),f=playing();
    if(f?.hp!=null){
      c.p.hp=c.p.start=Math.max(1,Math.min(f.hp,c.p.hp));
      c.p.ch=Math.min(f.ch,c.p.ch);
    }
    return c;
  };
  finish=function(c){
    const f=playing();
    if(f&&c?.p&&!c.over){f.hp=c.p.hp;f.ch=c.p.ch;}
    return endCombat.apply(this,arguments);
  };
  combatAPI.newCombat=newCombat;combatAPI.finish=finish;

  CRISIS.register({
    id:'riverbank',year:-14,village:'village_konoha',visiting:eligible,check,len:9,
    fates:[B,TJ,HK,TK,NK,NR],
    title:'The Riverbank Standoff',honor:'Witness of the Naka Bank',met:'on the Naka riverbank',
    clock:t=>'15:'+String(10+7*t).padStart(2,'0'),
    words:{open:'Watch the river',aid:'Hold the bank',aidLog:'River wind flattens the reeds between both clans.',log:'Word along the bank'},
    intro:X=>{
      const r=roster(X);
      const broNote=(kawAlive(X)||itaAlive(X))
        ?(' Because '+(kawAlive(X)&&itaAlive(X)?'both Kawarama and Itama survived the earlier raids':kawAlive(X)?'Kawarama survived the wet alder':'Itama survived the shingle crossing')+', the ambush has grown to '+r.scaleText+' — '+listNames(r.senju)+' facing '+listNames(r.uchiha)+'.')
        :(' It is '+r.scaleText+' across the shallow current — '+listNames(r.senju)+' facing '+listNames(r.uchiha)+'.');
      const perspective=isSenju()
        ?'Two boys have been skipping stones at the Naka bend, and both clans just sprang the same trap at once.'+broNote
        :isUchiha()
        ?'Madara’s secret riverbank meeting has been uncovered — both clans stepped out of the willows at the same heartbeat.'+broNote
        :'You are at the Naka crossing when steel flashes in both treelines at once. Neither clan is yours, yet the water between them is about to run red.'+broNote;
      const kawNote=(kawAlive(X)&&kawSparedByUchiha()&&isUchiha())
        ?'\n\nAcross the shallows, eleven-year-old Kawarama locks eyes with you — still wary of every Uchiha on the bank, yet remembering the one face that opened the ring for him.'
        :'';
      const ageHint=S.age<12
        ?'\n\nYou are too young for the killing bank, but you can skip a warning from Willow Ridge, watch from the ferry pier, or tend the river camp.'
        :isSenju()
        ?'\n\nYou can signal from Willow Ridge, hold the North Bank beside the Senju, or tend the river camp.'
        :isUchiha()
        ?'\n\nYou can signal from Willow Ridge, hold the South Bank beside the Uchiha, or tend the river camp.'
        :'\n\nYou can signal from Willow Ridge, work the Naka Ferry as an independent witness, or tend the river camp.';
      return perspective+kawNote+ageHint;
    },
    logStart:'Two flat stones hit the Naka at the exact same instant — and both treelines step into the sun.',
    phases:PHASES=[
      {from:0,n:'Skipped stones',x:'Two boys trade carved river stones before the shadows in the willows move.'},
      {from:3,n:'Steel at the waterline',x:'Both clans step onto the shingle — steel drawn across the shallow current.'},
      {from:6,n:'The break',x:'Blades are bare on both banks. One wrong step turns the Naka red.'}
    ],
    meters:{
      standoff:{n:'Standoff tension',good:0,v:35},
      warn:{n:'Boys warned',good:1,v:0,hide:X=>done(X)},
      peace:{n:'Peace opening',good:1,v:0,hide:X=>done(X)||!canPeace(X)}
    },
    actors:[
      {id:H,n:'Hashirama',doing:X=>X.f.outcome==='fragile_truce'?'Lowering his hand across the shallows':X.f.outcome==='canon_break'?'Watching his friend turn away':'Stepping between the steel and the water'},
      {id:T,n:'Tobirama',doing:X=>X.f.senjuLeadDown&&X.f.senjuLeadId===T?'Staggered back into the reeds':'Measuring every Uchiha stance'},
      {id:B,n:'Butsuma',doing:X=>X.f.senjuLeadDown&&X.f.senjuLeadId===B?'Down on the north shingle':'Commanding the Senju ambush'},
      {id:TK,n:'Tōka',doing:X=>X.f.senjuLeadDown&&X.f.senjuLeadId===TK?'Down by the willows':'Covering the Senju flank'},
      {id:K,n:'Kawarama',doing:X=>X.f.kawaramaVent?'Holding the bank with Volcano Release':'Crouched on the north gravel with smoke at his heels'},
      {id:IT,n:'Itama',doing:X=>itaPeacePath()?'Calling across the water to stop the blood':'Bracing wind and spray along the shallows'},
      {id:M,n:'Madara',doing:X=>X.f.madaraSharingan?'Sharingan burning crimson across the river':X.f.outcome==='fragile_truce'?'Holding his blade down by a breath':'Facing Hashirama across the current'},
      {id:I,n:'Izuna',doing:X=>X.f.izunaDown?'Driven back into the willows':'Guarding Madara’s right shoulder'},
      {id:TJ,n:'Tajima',doing:X=>X.f.uchihaLeadDown&&X.f.uchihaLeadId===TJ?'Down on the south shingle':'Commanding the Uchiha ambush'},
      {id:HK,n:'Hikaku',doing:X=>X.f.uchihaLeadDown&&X.f.uchihaLeadId===HK?'Down by the south reeds':'Reinforcing the Uchiha treeline'},
      {id:NK,n:'Naka',doing:X=>X.f.uchihaLeadDown&&X.f.uchihaLeadId===NK?'Down on the bank':'Stepping out from the south pines'},
      {id:NR,n:'Naori',doing:X=>X.f.uchihaLeadDown&&X.f.uchihaLeadId===NR?'Down by the bank':'Watching the Uchiha flank'}
    ],
    begin(X){
      snapStart(X);
      refreshPhases(X);
      const r=roster(X);
      X.f.scaleCode=r.scaleCode;
      if(itaAlive(X)&&itaPeacePath()){
        X.add('peace',20);
        X.say('Itama steps half a pace toward the water, remembering the mercy shown to him on the Naka shingle.','good');
      }
      if(kawAlive(X)){
        X.say('Kawarama is on the north bank — heat shimmers over the wet stones around his boots.',null);
      }
    },
    tick(t,X){
      snapStart(X);
      refreshPhases(X);
      if(done(X))return;
      X.add('standoff',10);
      if(t===3){
        const r=roster(X);
        X.say('Both treelines empty onto the stones: '+r.scaleText+'. '+(r.reinforce.length?'Extra Uchiha kin ('+listNames(r.reinforce)+') step forward to match the Senju numbers.':'Neither side blinks.'),'bad');
      }
      if(t===5&&kawAlive(X)){
        X.f.kawaramaVent=true;
        X.say('Kawarama stamps his heel and a hiss of Volcano Release · Fissure Vent splits the wet gravel between the front ranks.',null);
      }
      if(t===6&&itaAlive(X)){
        X.say(itaPeacePath()
          ?'Itama raises a spinning gust of Typhoon Release · Turning Wall to knock two stray kunai into the river — shouting for both fathers to stop.'
          :'Itama whips a curtain of Typhoon Release · Turning Wall across the shallows to screen the Senju flank.',null);
      }
      if(t===7&&X.m.standoff>=85&&!X.f.outcome){
        X.f.madaraSharingan=true;
        X.say('Madara’s eyes flash crimson across the river. He tells Izuna quietly that Hashirama is already stronger than he is.','bad');
      }
    },
    over:X=>done(X),
    routes:[
      {id:'ridge',at:'ridge',t:'Work Willow Ridge',place:'Willow Ridge',i:'🪨',from:0,to:8,
        why:X=>done(X)?'The standoff is already settled.':'',
        stages:[
          {when:X=>livingKin().list.length>0&&!X.f.familyDecided,
            x:X=>'Your family — '+livingKin().summary+' — is up on the willow trail behind you as steel flashes down at the bend. You have one breath to decide whether they come down to the bank with you or stay sheltered on the ridge.',
            ch:[
              {id:'bring_family',free:true,t:X=>'Bring '+livingKin().summary+' down to the riverbank',ok:X=>{
                X.f.familyDecided=true;X.f.familyBrought=true;
                X.add('standoff',-10);X.add('warn',15);X.pts(4);
                if(X.f.hp!=null)X.f.hp+=18;
                return livingKin().summary+(livingKin().list.length===1?' falls':' fall')+' in beside you. Having your own kin at your shoulder steadies the line when both clans look up.';}},
              {id:'shelter_family',free:true,t:X=>'Keep '+livingKin().summary+' back on the high ridge',ok:X=>{
                X.f.familyDecided=true;X.f.familySheltered=true;
                X.add('warn',25);X.pts(3);
                return 'You wave '+livingKin().summary+' behind the ridge pines where no stray kunai can reach, and they relay every shift in the treeline below.';}}
            ]},
          {x:X=>{
              const r=roster(X);
              return 'From the willow overhang you can see both banks clearly: '+r.scaleText+' ('+listNames(r.senju)+' vs. '+listNames(r.uchiha)+'). Two boys are still standing on the flat stones in the middle.';},
            ch:[
              {id:'skip_stone',t:'Skip a carved warning stone across the bend',stat:'dex',dc:X=>S.age<12?20:30,ok:X=>{
                X.f.warned=true;X.add('warn',55);X.add('standoff',-10);X.pts(5);
                return 'Your flat stone skips four times and clacks right between Hashirama’s and Madara’s boots. Both boys read the scratch-mark before the first kunai leaves the trees.';},
                bad:X=>{X.add('warn',20);X.add('standoff',10);return 'The stone sinks short in the riffle, though the splash still makes both boys glance up toward the willows.';}},
              {id:'mindthepot',t:'“MIND THE POT!”',hide:()=>!told('handsroundthepot','hesaidallright'),ok:X=>{X.f.warned=true;X.add('warn',40);calm(X,60);return 'There’s a cooking pot on the flat stone, right in the middle, between two armies. It’s come out of you before you could think about it. And they’ve all stopped. One can’t help it, if somebody shouts that. There are forty grown men standing on one leg and looking at their feet. “It’s got ten years to go,” you call down.';}},
              {id:'count_banks',t:'Read the treeline count and signal the flanks',stat:'intel',dc:24,ok:X=>{
                const r=roster(X);X.add('warn',40);X.pts(4);
                return 'You map every hidden blade on both sides — '+r.scaleText+(r.reinforce.length?' with '+listNames(r.reinforce)+' waiting in the south pines':'')+' — stripping the element of surprise from the ambush.';},
                bad:X=>{X.add('warn',15);return 'Wet glare off the water hides half the south treeline, though you still spot the commanders.';}},
              {id:'reed_whisper',hide:X=>S.age>=12,t:'Creep through the reeds to warn the boys quietly',stat:'stealth',dc:18,ok:X=>{
                X.f.warned=true;X.add('warn',50);X.add('standoff',-15);X.pts(5);
                return 'Small enough to stay under the reed tops, you hiss the ambush count to the boys on the shingle before slipping back into the grass.';},
                bad:X=>{X.add('warn',20);return 'A dry reed snaps under your heel, drawing a sharp glance from the bank, though you scramble clear.';}}
            ]},
          {x:X=>itaAlive(X)&&itaPeacePath()
            ?'Below you, Itama steps toward the waterline with his hands open, pleading for both clans to lower their blades.'
            :'Both commanders are one shouted word from charging across the shallow water.',
            ch:[
              {id:'back_itama',hide:X=>!(itaAlive(X)&&itaPeacePath()),t:'Back Itama’s peace plea across the water',stat:'charisma',dc:26,ok:X=>{
                X.f.peaceBacked=true;X.add('peace',55);X.add('standoff',-25);X.pts(6);
                return 'Your voice carries off the cliff face behind Itama’s. Even the elders hesitate as Typhoon Release wind flattens the dust between both lines.';},
                bad:X=>{X.add('peace',20);return 'Shouts from the banks drown half your words, yet Hashirama and Madara both hear you.';}},
              {id:'fortyone',final:true,t:'Call out the names. The ones from both banks',hide:()=>!told('fortyonenames','afraidofgeese','heasksnames'),ok:X=>{const out=X.m.peace>=40?'fragile_truce':'reluctant_retreat';settleOutcome(X,out);X.pts(7);return 'You begin with the one who was afraid of geese. You don’t get far by yourself. By the third one there’s somebody down there who’s saying it too, and then there’s somebody on the other side who’s adding one. They’re all so young. It takes a long time. Nobody wants to be the first to draw while somebody’s still reading out children. '+(out==='fragile_truce'?'At the end two boys lift a hand, one on each bank.':'At the end they go home, both of the armies. They’re not looking at each other.');}},
              {id:'hold_signal',t:'Keep the ridge beacon steady to prevent a blind flank',stat:'intel',dc:28,ok:X=>{
                X.add('warn',35);X.add('standoff',-20);X.pts(4);
                return 'Every time a scout shifts in the pines, your mirror-flash calls them out. Neither side can spring a clean flank.';},
                bad:X=>{X.add('standoff',10);return 'Cloud shadow kills the mirror glint, and both banks edge closer to the water.';}},
              {id:'child_clapper',hide:X=>S.age>=12,final:true,t:'Sound the ferry clapper and pull the boys clear',ok:X=>{
                const out=X.m.peace>=40?'fragile_truce':X.m.warn>=50?'reluctant_retreat':'canon_break';
                settleOutcome(X,out);X.pts(5);
                return out==='fragile_truce'
                  ?'The wooden clapper echoes down the gorge. With Itama’s plea hanging in the air, both fathers call their boys back under a fragile, unspoken truce.'
                  :out==='reluctant_retreat'
                  ?'The clapper breaks the spell before steel meets. Both clans glare across the Naka and pull back into the trees without blood.'
                  :'The clapper rings too late to mend the friendship — Madara’s Sharingan ignites as both clans pull back to opposite banks.';}}
            ]}
        ]},

      {id:'senju_bank',at:'bank',t:'Hold the Senju Bank',place:'North Bank',i:'⚔️',from:0,to:9,
        family:()=>isSenju(),
        why:X=>S.age<12?'You are too young for the killing bank — work Willow Ridge or the River Camp.':done(X)?'The standoff is already settled.':'',
        stages:[
          {who:X=>X.up(H)?H:X.up(B)?B:TK,
            x:X=>{
              const r=roster(X);
              return 'You step onto the north gravel beside '+listNames(r.senju)+' ('+r.scaleText+'). '+(X.f.familyBrought?livingKin().summary+' hold your flank. ':'')+(kawAlive(X)?'Kawarama’s Volcano Release simmers at the waterline. ':'')+(itaAlive(X)?'Itama’s Typhoon Release stirs the reeds. ':'')+'Across the current stands '+listNames(r.uchiha)+'.'+hpNote(X);},
            ch:[
              {id:'duel_izuna',hide:X=>!X.up(I),t:'Step beside Hashirama & Tobirama against Izuna Uchiha',fight:fight('Izuna Uchiha','A',64,'Steel on the shingle',I),
                ok:X=>{X.f.izunaDown=true;X.add('standoff',15);X.pts(6);return 'You turn Izuna’s fire-edged lunge into the shallows, forcing him back toward Madara’s shoulder.';},
                bad:X=>{X.wound(14);X.add('standoff',25);return 'Izuna’s blade clips your guard and forces you back a step onto the wet stones.';}},
              {id:'duel_vanguard',hide:X=>X.up(I),t:'Step beside the Senju line against the Uchiha vanguard',fight:fight('Uchiha Vanguard','A',58,'Steel on the shingle',null),
                ok:X=>{X.add('standoff',15);X.pts(5);return 'You drive the Uchiha vanguard back into the south reeds, keeping the ford clear.';},
                bad:X=>{X.wound(14);X.add('standoff',25);return 'The Uchiha vanguard presses you back toward the willows.';}},
              {id:'shield_brothers',hide:X=>!kawAlive(X)&&!itaAlive(X),t:'Shield the younger brothers as their releases flare',
                fight:fight('Uchiha Flank Captain','A',60,'Guarding the younger brothers',null),
                ok:X=>{
                  X.f.shieldedBros=true;X.pts(6);X.add('standoff',-10);
                  return (kawAlive(X)?'Kawarama’s Volcano Release · Fissure Vent cracks the mud beneath the raiders’ feet ':'')+(kawAlive(X)&&itaAlive(X)?'while ':'')+(itaAlive(X)?'Itama’s Typhoon Release · Turning Wall whips spray across their blades ':'')+'as you cut down the flanking rush.';},
                bad:X=>{X.wound(15);return 'The flanker batters your guard before Tobirama’s water wall forces them back.';}},
              {id:'sayittoo',t:'“They’re CHILDREN!” Shout it too',hide:()=>!told('onthespade','heasksnames','watercan','threeweeksearly'),ok:X=>{calm(X,50);return 'You’ve said it once before, by nineteen graves. It’s easier the second time. It isn’t only coming from you, either. There’s one behind you who’s let his spear sink. On the other bank there’s somebody who’s looking at the size of Hashirama’s shoes.';}},
              {id:'back_hashirama',t:'Back Hashirama’s cry to lower steel',stat:'charisma',dc:X=>itaPeacePath()?24:36,
                ok:X=>{X.f.peaceGesture=true;X.add('peace',50);X.add('standoff',-25);X.pts(6);return 'You plant your blade point-down in the gravel beside Hashirama. Across the current, Madara’s grip loosens a fraction.';},
                bad:X=>{X.add('standoff',15);return 'The elders hiss you down — neither father trusts an open hand on the Naka.';}}
            ]},
          {who:X=>uchihaLeadUp(X)||M,
            x:X=>{
              const u=uchihaLeadUp(X);
              return (u?shortName(u)+' steps forward from the south bank, steel raised. ':'The Uchiha captains press to the waterline. ')+'Hashirama and Madara lock eyes across the water.'+hpNote(X);},
            ch:[
              {id:'duel_tajima',hide:X=>!X.up(TJ),t:'Meet Tajima Uchiha blade-for-blade',fight:fight('Tajima Uchiha','S',78,'Patriarch of the South Bank',TJ),
                ok:X=>{X.f.uchihaLeadDown=true;X.f.uchihaLeadId=TJ;X.pts(8);return 'Your counter splits Tajima’s guard and drops him to one knee in the wet gravel.';},
                bad:X=>{X.wound(18);X.add('standoff',30);return 'Tajima’s sword drives you off the ford into the cold shallows.';}},
              {id:'duel_hikaku',hide:X=>X.up(TJ)||!X.up(HK),t:'Meet Hikaku Uchiha blade-for-blade',fight:fight('Hikaku Uchiha','S',72,'Captain of the South Bank',HK),
                ok:X=>{X.f.uchihaLeadDown=true;X.f.uchihaLeadId=HK;X.pts(7);return 'You break Hikaku’s stance and send his blade skittering across the wet pebbles.';},
                bad:X=>{X.wound(16);X.add('standoff',25);return 'Hikaku forces you back through the shallow surf.';}},
              {id:'duel_naka',hide:X=>X.up(TJ)||X.up(HK)||!X.up(NK),t:'Meet Naka Uchiha blade-for-blade',fight:fight('Naka Uchiha','A',66,'Blade of the South Bank',NK),
                ok:X=>{X.f.uchihaLeadDown=true;X.f.uchihaLeadId=NK;X.pts(6);return 'You disarm Naka on the shingle lip before his flank can close.';},
                bad:X=>{X.wound(15);X.add('standoff',20);return 'Naka’s genjutsu-feint forces you back onto the north stones.';}},
              {id:'duel_naori',hide:X=>X.up(TJ)||X.up(HK)||X.up(NK)||!X.up(NR),t:'Meet Naori Uchiha blade-for-blade',fight:fight('Naori Uchiha','A',66,'Blade of the South Bank',NR),
                ok:X=>{X.f.uchihaLeadDown=true;X.f.uchihaLeadId=NR;X.pts(6);return 'You turn Naori’s blade aside and force her back into the willows.';},
                bad:X=>{X.wound(15);X.add('standoff',20);return 'Naori reads your footing and pushes you back.';}},
              {id:'hold_standoff',final:true,t:'Hold the standoff and let Hashirama & Madara face each other',ok:X=>{
                settleOutcome(X,'canon_break');X.pts(6);
                return 'Neither clan charges. Across the water Madara’s Sharingan awakens crimson as he tells Izuna softly that Hashirama is already stronger — and turns his back on his friend.';}},
              {id:'seal_truce',hide:X=>!(X.m.peace>=40||(itaAlive(X)&&itaPeacePath()&&X.f.warned)),final:true,t:'Hold steel down and seal a fragile secret truce',ok:X=>{
                settleOutcome(X,'fragile_truce');X.pts(8);
                return 'Hashirama and Madara exchange one last unreadable glance over the water. Both clans pull back into the willows without blood — leaving a fragile secret thread between the two boys.';}}
            ]},
          {when:X=>X.f.uchihaLeadDown&&X.f.uchihaLeadId&&X.up(X.f.uchihaLeadId)&&!done(X),
            who:X=>X.f.uchihaLeadId,
            x:X=>shortName(X.f.uchihaLeadId)+' kneels bleeding on the south shingle, blade broken. One stroke ends their command forever.',
            ch:[
              {id:'kill_ulead',final:true,t:X=>'Kill '+shortName(X.f.uchihaLeadId),ok:X=>{
                const id=X.f.uchihaLeadId;
                X.f.bloodyBreak=true;
                X.die(id,'Slain on the Naka riverbank during the Year -14 standoff','player',S.name);
                settleOutcome(X,'canon_break');X.pts(7);
                return shortName(id)+' falls into the red shallows. Madara’s eyes blaze crimson as the Uchiha carry their dead into the pines.';}},
              {id:'spare_ulead',final:true,t:X=>'Spare '+shortName(X.f.uchihaLeadId)+' and force an Uchiha retreat',ok:X=>{
                const id=X.f.uchihaLeadId;
                X.f.sparedFoe=true;
                settleOutcome(X,'reluctant_retreat');X.pts(7);
                return 'You lower your steel. '+shortName(id)+' glares once, then signals pull-out as both clans withdraw from the Naka with their dead count at zero.';}}
            ]}
        ]},

      {id:'uchiha_bank',at:'bank',t:'Hold the Uchiha Bank',place:'South Bank',i:'⚔️',from:0,to:9,
        family:()=>isUchiha(),
        why:X=>S.age<12?'You are too young for the killing bank — work Willow Ridge or the River Camp.':done(X)?'The standoff is already settled.':'',
        stages:[
          {who:X=>X.up(M)?M:X.up(TJ)?TJ:HK,
            x:X=>{
              const r=roster(X);
              const kawLine=(kawAlive(X)&&kawSparedByUchiha())?' Across the water, Kawarama stares straight at you — distrusting every other Uchiha blade, yet hesitating at your face.':'';
              return 'You stand on the south gravel beside '+listNames(r.uchiha)+' ('+r.scaleText+'). '+(X.f.familyBrought?livingKin().summary+' watch your flank. ':'')+'Across the current wait '+listNames(r.senju)+'.'+kawLine+hpNote(X);},
            ch:[
              {id:'duel_tobirama',hide:X=>!X.up(T),t:'Stand beside Madara & Izuna against Tobirama Senju',fight:fight('Tobirama Senju','A',68,'Water and cold steel',T),
                ok:X=>{X.f.tobiramaChecked=true;X.add('standoff',15);X.pts(6);return 'You shear through Tobirama’s water-cutter and force him back to the north shingle.';},
                bad:X=>{X.wound(15);X.add('standoff',25);return 'Tobirama’s sudden water jet knocks you off balance onto the stones.';}},
              {id:'duel_senju_vanguard',hide:X=>X.up(T),t:'Stand beside the Uchiha line against the Senju vanguard',fight:fight('Senju Vanguard','A',58,'Steel on the shingle',null),
                ok:X=>{X.add('standoff',15);X.pts(5);return 'You break the Senju vanguard’s push at the water’s edge.';},
                bad:X=>{X.wound(14);X.add('standoff',25);return 'The Senju vanguard drives you back toward the pines.';}},
              {id:'tellmadara',t:'“Madara. How long has it got to go?”',hide:()=>!told('handsroundthepot','hesaidallright'),ok:X=>{calm(X,55);return 'He’s known at once what you mean. He’s got his sword in his hand, and he’s looking at a cooking pot. “Nine years and eleven months,” says Madara through his teeth. Hashirama’s nodded over there. You can see them both counting.';}},
              {id:'spare_senju',t:'Deflect a lethal kunai away from the younger Senju',ok:X=>{
                X.f.sparedSenju=true;X.f.peaceGesture=true;X.add('peace',45);X.add('standoff',-20);X.pts(5);
                if(X.up(TJ))X.relate(TJ,-8,'You broke ranks on the Naka bank to spare a Senju.');
                if(X.up(H))X.relate(H,8,'An Uchiha turned a killing throw aside at the river.');
                if(kawAlive(X))X.relate(K,6,'You stayed your clan’s steel again on the Naka bank.');
                if(itaAlive(X))X.relate(IT,8,'An Uchiha chose restraint across the water.');
                return 'Your kunai knocks a fatal throw into the river foam. Across the stones, Hashirama exhales — and '+(kawAlive(X)?'Kawarama’s jaw tightens in reluctant recognition':'the younger Senju stays on his feet')+'.';}},
              {id:'press_ambush',t:'Press the Uchiha pincer along the gravel bar',fight:fight('Senju River Guard','A',56,'Closing the bank',null),
                ok:X=>{X.add('standoff',25);X.pts(5);return 'You cut across the wet bar and pin the Senju flank against the northern reeds.';},
                bad:X=>{X.wound(14);X.add('standoff',20);return 'The Senju line holds firm and drives you back through the surf.';}}
            ]},
          {who:X=>senjuLeadUp(X)||H,
            x:X=>{
              const s=senjuLeadUp(X);
              return (s?shortName(s)+' steps into the shallow water from the north bank, steel bared. ':'The Senju captains close toward the ford. ')+'Madara’s hands tremble between loyalty to his clan and the friend across the river.'+hpNote(X);},
            ch:[
              {id:'duel_butsuma',hide:X=>!X.up(B),t:'Meet Butsuma Senju blade-for-blade',fight:fight('Butsuma Senju','S',78,'Patriarch of the North Bank',B),
                ok:X=>{X.f.senjuLeadDown=true;X.f.senjuLeadId=B;X.pts(8);return 'Your blade catches Butsuma’s shoulder plate and drops the Senju patriarch into the gravel.';},
                bad:X=>{X.wound(18);X.add('standoff',30);return 'Butsuma’s heavy iron guard slams you back onto the south bank.';}},
              {id:'duel_toka',hide:X=>X.up(B)||!X.up(TK),t:'Meet Tōka Senju blade-for-blade',fight:fight('Tōka Senju','S',72,'Captain of the North Bank',TK),
                ok:X=>{X.f.senjuLeadDown=true;X.f.senjuLeadId=TK;X.pts(7);return 'You shatter Tōka’s genjutsu-feint and knock her blade into the current.';},
                bad:X=>{X.wound(16);X.add('standoff',25);return 'Tōka’s counter forces you back into the south reeds.';}},
              {id:'witness_break',final:true,t:'Hold the south bank as Madara awakens his Sharingan',ok:X=>{
                settleOutcome(X,'canon_break');X.pts(6);
                return 'Crimson tomoe ignite in Madara’s eyes. He murmurs to Izuna that Hashirama is already stronger than he is, then calls the Uchiha back into the trees — childhood severed for good.';}},
              {id:'secret_truce',hide:X=>!(X.m.peace>=40||(itaAlive(X)&&itaPeacePath()&&(X.f.sparedSenju||X.f.warned))),final:true,t:'Back Madara and Hashirama’s quiet nod for a secret truce',ok:X=>{
                settleOutcome(X,'fragile_truce');X.pts(8);
                return 'You hold the Uchiha flank quiet as Madara lowers his steel by an inch. Both clans draw back without a kill, leaving a fragile secret truce buried under the river stones.';}}
            ]},
          {when:X=>X.f.senjuLeadDown&&X.f.senjuLeadId&&X.up(X.f.senjuLeadId)&&!done(X),
            who:X=>X.f.senjuLeadId,
            x:X=>shortName(X.f.senjuLeadId)+' is down on one knee in the shallows, sword arm hanging loose. One strike ends their command forever.',
            ch:[
              {id:'kill_slead',final:true,t:X=>'Kill '+shortName(X.f.senjuLeadId),ok:X=>{
                const id=X.f.senjuLeadId;
                X.f.bloodyBreak=true;
                X.die(id,'Slain on the Naka riverbank during the Year -14 standoff','player',S.name);
                settleOutcome(X,'canon_break');X.pts(7);
                return shortName(id)+' sinks into the Naka current. Hashirama’s face goes white as both clans break apart in blood and fury.';}},
              {id:'spare_slead',final:true,t:X=>'Stay your hand and pull back with Madara',ok:X=>{
                const id=X.f.senjuLeadId;
                X.f.sparedFoe=true;
                settleOutcome(X,'reluctant_retreat');X.pts(7);
                return 'You step back from '+shortName(id)+'. Madara gives a tight nod and leads the Uchiha up the south slope before the standoff can turn to slaughter.';}}
            ]}
        ]},

      {id:'ferry',at:'ferry',t:'Work the Naka Ferry',place:'Naka Ferry',i:'🚣',from:0,to:9,
        family:()=>isOutsider(),
        why:X=>done(X)?'The standoff is already settled.':'',
        stages:[
          {x:X=>{
              const r=roster(X);
              return 'You have no blood claim to either the Senju or the Uchiha, yet both clans just stepped out of opposite treelines right above your crossing ('+r.scaleText+'). Ferry passengers freeze behind the stone pier.';},
            ch:[
              {id:'warn_float',t:'Drop a painted ferry float into the current to warn the boys',stat:'intel',dc:22,ok:X=>{
                X.f.warned=true;X.add('warn',50);X.add('standoff',-10);X.pts(5);
                return 'The bright cedar float bumps against the mid-river stones. Both boys catch the warning before the ambush springs.';},
                bad:X=>{X.add('warn',15);return 'The eddy spins the float wide, though the splash still draws their eyes.';}},
              {id:'shelter_pier',t:'Haul travelers behind the stone pier out of steel’s reach',ok:X=>{
                X.add('warn',20);X.add('standoff',-15);X.pts(4);
                return 'You pack every traveler and bystander behind the dry masonry before the first kunai flies.';}},
              {id:'intervene_bank',hide:X=>S.age<12,t:'Step onto the gravel bar as an independent shinobi',fight:fight('Riverbank Ambush Scout','A',52,'Between two clans',null),
                ok:X=>{X.f.intervened=true;X.add('standoff',-25);X.add('peace',30);X.pts(6);return 'You deflect a forward scout’s rush into the foam, forcing both clan lines to hesitate at the sight of an armed outsider.';},
                bad:X=>{X.wound(14);X.add('standoff',15);return 'A stray slash drives you back behind the ferry pilings.';}}
            ]},
          {x:X=>'Steel hangs poised across the water. As an outside witness, you can stay low or try to break the deadlock.',
            ch:[
              {id:'force_retreat',hide:X=>S.age<12,final:true,t:'Throw up a smoke-and-earth screen between both banks',stat:'dex',dc:30,ok:X=>{
                settleOutcome(X,'reluctant_retreat');X.pts(6);
                return 'A sudden curtain of river mist and smoke blinds both banks. Neither commander risks charging blind — both clans withdraw into the trees.';},
                bad:X=>{settleOutcome(X,'canon_break');return 'The wind tears your smoke thin; across the stones, Madara’s Sharingan flashes crimson as the two boys part as enemies.';}},
              {id:'broker_truce',hide:X=>!(X.m.peace>=35||(itaAlive(X)&&itaPeacePath())),final:true,t:'Carry Itama’s peace plea across the crossing',ok:X=>{
                settleOutcome(X,'fragile_truce');X.pts(7);
                return 'An outsider’s neutral voice breaks the fathers’ pride just enough. Both clans step back from the water under a fragile secret truce.';}},
              {id:'watch_break',final:true,t:'Keep low behind the pilings and witness the break',ok:X=>{
                settleOutcome(X,'canon_break');X.pts(4);
                return 'You keep the ferry folk safe as Madara’s Sharingan awakens across the current and he tells Izuna that Hashirama is already stronger. Both clans vanish into the dusk.';}}
            ]}
        ]},

      {id:'camp',at:'camp',t:'Tend the River Camp',place:'River Camp',i:'⛺',from:0,to:8,
        why:X=>done(X)?'The standoff is already settled.':'',
        stages:[
          {x:X=>isUchiha()?'Uchiha runners crouch behind the south boulders with bandages and spare wire while the standoff tightens below.'
            :isSenju()?'Senju scouts wait under the north willows with bandages and fresh water while the river bend goes tense.'
            :'Travelers huddle beside the ferry cook-fire out of sight of the blades down on the shingle.',
            ch:[
              {id:'mend',t:'Bind cuts and steady your breath',ok:X=>{
                S.health=clamp(S.health+12,1,100);
                if(X.f.hp!=null)X.f.hp+=28;
                if(X.f.ch!=null)X.f.ch+=24;
                X.add('warn',15);X.pts(2);
                return 'You wrap your wrists, drink cold river water, and step back toward the slope.';}},
              {id:'leave',t:'Withdraw from the riverbank',final:true,ok:X=>{
                X.f.left=true;
                const out=X.m.peace>=45?'fragile_truce':X.m.warn>=55?'reluctant_retreat':'canon_break';
                settleOutcome(X,out);
                return 'You pull back up the wooded bank as the shouts along the Naka fade behind the trees.';}}
            ]}
        ]}
    ],
    resolve(X){
      const out=X.f.outcome||(X.m.peace>=45?'fragile_truce':X.m.warn>=60&&X.m.standoff<75?'reluctant_retreat':'canon_break');
      settleOutcome(X,out);
      record(X,out);
      const r=roster(X);
      const lines=[];
      if(out==='fragile_truce'){
        lines.push('The '+r.scaleText+' standoff on the Naka ends without slaughter. Hashirama and Madara step back into opposite treelines with a fragile, unspoken truce still breathing between them.');
      }else if(out==='reluctant_retreat'){
        lines.push('Both clans pull back from the '+r.scaleText+' riverbank line without a massacre, though the stones between Hashirama and Madara now lie cold in the current.');
      }else{
        lines.push('On the Naka riverbank ('+r.scaleText+'), the boyhood truce between Hashirama Senju and Madara Uchiha shatters. Madara’s Sharingan ignites as he admits quietly to Izuna that Hashirama is already stronger — and vows to meet him next as an enemy.');
      }
      if(r.senju.includes(K)||r.senju.includes(IT)){
        lines.push((r.senju.includes(K)&&r.senju.includes(IT)?'Both Kawarama and Itama stood on the north bank':'Only '+(r.senju.includes(K)?'Kawarama':'Itama')+' stood on the north bank')+(r.reinforce.length?', forcing the Uchiha to bring '+listNames(r.reinforce)+' out of the treeline to match numbers.':'.'));
      }
      if(X.f.familyBrought&&livingKin().list.length){
        lines.push(livingKin().summary+' stood beside you at the Naka bend and made it back up the slope intact.');
      }else if(X.f.familySheltered&&livingKin().list.length){
        lines.push(livingKin().summary+' stayed safely sheltered on the high ridge while you worked the riverbank.');
      }
      if(diedHere(X,TJ)){
        const heir=X.alive(M)?'Madara':X.alive(I)?'Izuna':X.alive(HK)?'Hikaku':null;
        lines.push('Tajima Uchiha fell on the south shingle. '+(heir?'Command of the Uchiha passes early to '+heir+'.':'The Uchiha elders take command of the clan.'));
      }
      if(diedHere(X,B)){
        const kin=[X.alive(H)?'Hashirama':null,X.alive(T)?'Tobirama':null].filter(Boolean);
        lines.push('Butsuma Senju fell on the north shingle. '+(kin.length?kin.join(' and ')+(kin.length>1?' inherit':' inherits')+' a clan suddenly without its patriarch.':'The Senju elders take command of the clan.'));
      }
      if(diedHere(X,HK))lines.push('Hikaku Uchiha did not rise from the south reeds.');
      if(diedHere(X,TK))lines.push('Tōka Senju fell defending the north bank.');
      if(diedHere(X,NK))lines.push('Naka Uchiha was cut down on the south bank.');
      if(diedHere(X,NR))lines.push('Naori Uchiha fell beside the south pines.');
      const title=out==='fragile_truce'?'A fragile thread across the Naka':out==='reluctant_retreat'?'Steel lowered at the Naka':'The Riverbank Standoff';
      return {id:out,title,text:lines};
    }
  });
})();
