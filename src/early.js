/* ---------- Early-life features (early.js): birth event + sibling births, Academy classmates, Genin team + team test ----------
   Inlined into game.js by the bundler (EARLY placeholder). Shares S, log, queueModal, npc, canonAlive, TL, CHAR, D, vname, cname, gainXP, PROG, R/ri/pickA, nameFor, PN, uid, clamp.
   State (all optional, lazily created, old saves are fine): S.early={stud,cls:[ids],sibs,lastSib,born}, S.team={sensei:{id,name,canon},mates:[{id,name,canon,rel}],y,result}.
   Hooks: earlyBirth (newLife), earlyFamily (ageUp after famYear), earlyAcademy (ageUp after the age-6 Academy line), earlyGenin (promote), earlyCard (Ninja tab). */
function eaS(){if(!S)return null;if(!S.early||typeof S.early!=='object')S.early={cls:[]};if(!Array.isArray(S.early.cls))S.early.cls=[];return S.early;}
/* ---------- Single source of truth for Academy graduation & save repair (v0.5.172) ---------- */
function isGraduated(s){
  s=s||S; if(!s)return false;
  var rk=(typeof RANK_IDX!=='undefined'&&RANK_IDX[s.rank]!=null)?RANK_IDX[s.rank]:0;
  if(rk>=2)return true;
  if(s.early&&(s.early.graduated||s.early.gradAge!=null))return true;
  if(s.war&&s.war.early)return true;
  if(s.team&&s.team.sensei)return true;
  return false;
}
function isEarlyGrad(s){
  s=s||S; if(!s||!isGraduated(s))return false;
  var e=s.early||{};
  var genAge=(typeof RANK_RULES!=='undefined'&&RANK_RULES.genin)?RANK_RULES.genin.age:8;
  if(e.earlyGrad)return true;
  if(e.gradAge!=null&&e.gradAge<genAge)return true;
  if(s.war&&s.war.early)return true;
  if(s.age<genAge&&((typeof RANK_IDX!=='undefined'&&RANK_IDX[s.rank])||0)>=2)return true;
  return false;
}
function chuninMinAge(s){
  s=s||S;
  var rr=(typeof RANK_RULES!=='undefined'&&RANK_RULES.chunin)?RANK_RULES.chunin:{minAge:9};
  if(!s||!isEarlyGrad(s))return rr.minAge;
  var ga=s.early&&s.early.gradAge!=null?s.early.gradAge:6;
  return Math.min(rr.minAge,Math.max(6,ga));
}
function graduatePlayer(opts){
  opts=opts||{};
  if(!S||!S.alive)return false;
  if(isGraduated(S))return false; // single source of truth: never duplicate graduation
  var e=eaS(),y=curYear(),genAge=(typeof RANK_RULES!=='undefined'&&RANK_RULES.genin)?RANK_RULES.genin.age:8;
  e.acad=1; e.stud=1;
  e.graduated=true;
  e.gradAge=S.age;
  e.gradYear=y;
  e.earlyGrad=S.age<genAge||!!opts.warEarly;
  e.gradReason=opts.reason||(e.earlyGrad?'early':'exam');
  e.evDone=e.evDone||{}; e.evDone.exam=y;
  if(opts.warEarly){S.war=S.war||{};S.war.early=1;}
  // Ensure school & classmates exist before graduating so alumni are always preserved
  if(typeof acSchool==='function'&&S.village!=='village_none'&&!(typeof wsOn==='function'&&wsOn())){
    var sc=acSchool();
    if(sc)sc.alumni=true;
  }
  S.examTried=0;
  promote('genin',opts.why||'You graduated from the Academy and received your forehead protector.');
  if(typeof save==='function')save();
  return true;
}
function repairAcademyState(s){
  s=s||S; if(!s||!s.alive)return s;
  if(typeof wsOn==='function'){
    var _keepWs=S; S=s; var _isWs=false; try{_isWs=!!wsOn();}catch(x){} S=_keepWs;
    if(_isWs)return s;
  }
  var keep=S; S=s;
  try{
    var e=eaS(),y=curYear(),genAge=(typeof RANK_RULES!=='undefined'&&RANK_RULES.genin)?RANK_RULES.genin.age:8;
    var rk=(typeof RANK_IDX!=='undefined'&&RANK_IDX[s.rank]!=null)?RANK_IDX[s.rank]:0;
    // Detect graduation from any authoritative signal or historical log entry
    var logGradAge=null;
    if(Array.isArray(s.log)){
      for(var li=0;li<s.log.length;li++){
        var lt=String(s.log[li]&&s.log[li].t||'');
        var mEarly=/graduates you early at age (\d+)/i.exec(lt);
        if(mEarly){logGradAge=parseInt(mEarly[1],10);break;}
        if(/You are now Genin|early graduation exam|received your forehead protector/i.test(lt)){
          if(typeof s.log[li].a==='number')logGradAge=s.log[li].a;
          break;
        }
      }
    }
    var hasGradSignal=rk>=2||!!e.graduated||e.gradAge!=null||!!(e.evDone&&e.evDone.exam!=null)||!!(s.war&&s.war.early)||!!(s.team&&s.team.sensei)||logGradAge!=null;
    if(hasGradSignal){
      // Repair accidental rank reset back to child/student
      if(rk<2){s.rank='genin';rk=2;}
      e.acad=1; e.stud=1; e.graduated=true;
      if(e.gradAge==null){
        if(logGradAge!=null)e.gradAge=logGradAge;
        else if(s.age<genAge)e.gradAge=s.age;
        else if(s.war&&s.war.early)e.gradAge=Math.min(s.age,Math.max(6,genAge-1));
        else e.gradAge=Math.min(s.age,genAge);
      }
      if(e.gradYear==null)e.gradYear=(s.by||0)+e.gradAge;
      if(e.earlyGrad==null)e.earlyGrad=e.gradAge<genAge||!!(s.war&&s.war.early);
      e.evDone=e.evDone||{};
      if(e.evDone.exam==null)e.evDone.exam=e.gradYear;
      if(s.village&&s.village!=='village_none'&&typeof acSchool==='function'){
        var sc=acSchool();
        if(sc){
          sc.alumni=true;
          if(typeof acBackfillPeers==='function')acBackfillPeers(sc,y);
        }
      }
      // If graduated Genin has no team yet (e.g. wartime early grad before e.stud was set), form silently
      if(!s.team&&s.rank==='genin'&&s.village&&s.village!=='village_none'){
        earlyGenin(true);
      }
    }else if(s.rank==='student'&&s.village&&s.village!=='village_none'&&typeof acSchool==='function'){
      var sc2=acSchool();
      if(sc2&&typeof acBackfillPeers==='function')acBackfillPeers(sc2,y);
    }
  }finally{S=keep;}
  return s;
}

function eaBorn(id){var t=TL[id];return t?t[0]:null;}
function eaName(id){var c=CHAR[id];return c?c.name:String(id);}
function eaPeers(y,by,vil,skip){ // canon characters of this village born within ±2 years of the player and alive in year y
  var out=[];(D.chars||[]).forEach(function(c){if(!c||c.village!==vil||(skip&&skip.indexOf(c.id)>=0))return;var b=eaBorn(c.id);if(b==null||Math.abs(b-by)>2||!canonAlive(c.id,y)||!eaHere(c.id,y))return;out.push({c:c,d:Math.abs(b-by)+R()*0.9});});
  out.sort(function(a,b){return a.d-b.d;});return out.map(function(o){return o.c;});
}
function eaMeet(id,how){var n=npc(id);if(!n.mt){n.met=1;n.mt={how:how,y:curYear()};}if(!(n.rel>0))n.rel=ri(8,20);return n;}
/* 1a. birth event (newLife hook) */
function earlyBirth(){
  if(!S)return;var e=eaS();e.born=1;
  var fa=S.family.filter(function(f){return f.id==='f_father';})[0],mo=S.family.filter(function(f){return f.id==='f_mother';})[0];
  var sibs=S.family.filter(function(f){return f.sib&&f.age>=0;}).length;
  var txt='You were born in '+vname(S.village)+', in the year '+S.by+' ('+eraName(S.by)+'), '+(S.clan==='clanless'?'to a family without a clan':'into the '+cname(S.clan)+' clan')+'.'+(fa&&mo?' Your parents are '+fa.name+' and '+mo.name+'.':'')+(sibs?' You have '+sibs+' older '+(sibs>1?'siblings':'sibling')+'.':'');
  log('👨‍👩‍👧 '+txt,'info');
}
/* 1b. sibling births to living parents while the player is a child/teen (ageUp hook after famYear) */
function earlyFamily(){
  if(!S||!S.alive||!Array.isArray(S.family))return;var e=eaS();
  if(S.cc||(S.gen||1)>1||S.age<1||S.age>16)return;
  var fa=S.family.filter(function(f){return f.id==='f_father';})[0],mo=S.family.filter(function(f){return f.id==='f_mother';})[0];
  if(!fa||!mo||!fa.alive||!mo.alive||mo.age<19||mo.age>40||fa.age>62)return;
  var n=S.family.filter(function(f){return f.sib;}).length;if(n>=3)return;
  if(e.lastSib!=null&&S.age-e.lastSib<2)return;
  if(R()>0.09)return;
  var famIds=(S.family||[]).map(function(x){return x.charId;}).filter(Boolean);
  var cs=S.clan!=='clanless'&&typeof pickCanon==='function'?pickCanon({clan:S.clan,minAge:0,maxAge:1,year:curYear(),excludeIds:famIds}):null;
  var sx=cs?sexOf(cs):(R()<0.5?'f':'m'),sn=S.clan==='clanless'?'':' '+CLAN[S.clan].name,nm=cs?cs.name:(nameFor(sx)+sn),id='f_sibE'+(e.sibs||0)+'_'+S.age;
  var f={id:id,sex:sx,name:nm,role:'Younger '+PN({sex:sx}).bro,age:0,alive:true,rel:ri(50,90),sib:true,earlyBorn:1};
  if(cs){f.charId=cs.id;f.canon=1;}
  S.family.push(f);e.sibs=(e.sibs||0)+1;e.lastSib=S.age;
  try{if(S.tree&&fa.node&&mo.node&&S.tree[fa.node]&&S.tree[mo.node]){var nid='n_'+uid();f.node=nid;S.tree[nid]={id:nid,name:f.name,clan:S.clan,gen:S.gen,parents:[fa.node,mo.node],spouse:null,kids:[],alive:true,age:0};[fa,mo].forEach(function(p){var k=S.tree[p.node].kids;if(Array.isArray(k)&&k.indexOf(nid)<0)k.push(nid);});}}catch(x){}
  S.happiness=clamp(S.happiness+ri(1,4),0,100);
  log('👶 Your mother gave birth to a baby '+PN({sex:sx}).bro+', '+f.name+'.','good');
}
/* 2. Academy entrance + interactive Academy events (strictly gated: S.rank === 'student') */
function eaClassmate(){
  var e=eaS(),y=curYear(),live=(e.cls||[]).filter(function(id){return CHAR[id]&&canonAlive(id,y)&&!(S.killed&&S.killed[id]!=null);});
  if(live.length){var id=pickA(live);return {id:id,name:eaName(id),canon:1};}
  if(typeof pickCanon==='function'){
    var famIds=(S.family||[]).map(function(f){return f.charId;}).filter(Boolean);
    var c=pickCanon({village:S.village,minAge:Math.max(5,S.age-4),maxAge:S.age+4,allowKage:false,excludeIds:famIds})||pickCanon({village:S.village,minAge:Math.max(5,S.age-8),maxAge:S.age+8,allowKage:false,excludeIds:famIds});
    if(c)return {id:c.id,name:c.name,canon:1};
  }
  return {id:null,name:nameFor(R()<0.5?'f':'m'),canon:0};
}
function eaPeerRel(p,d){if(p&&p.canon&&p.id){var n=eaMeet(p.id,'Academy classmate');n.rel=clamp((n.rel||0)+d,-100,100);}}
function eaAvgStat(){var st=S.stats||{};return ((st.ninjutsu||0)+(st.taijutsu||0)+(st.intelligence||0)+(st.chakra_control||0))/4;}
function eaProdigy(){return !!(S&&S.rank==='student'&&!isGraduated(S)&&(S.level>=4||eaAvgStat()>=28));}
function eaAcadXP(mult){return Math.max(12,Math.round((PROG.academyXP?PROG.academyXP():35)*(mult||0.7)));}

function eaEvShuriken(){
  if(!S||!S.alive||S.rank!=='student')return false;
  var peer=eaClassmate();
  queueModal({title:'🎯 Shuriken & Kunai Practical',tag:'Academy',
    text:'Your instructor lines up the wooden targets in the Academy yard. Every student gets ten throws while '+peer.name+' and the rest of the class watch.',
    choices:[
      {text:'🎯 Aim for the bullseye (top score)',fn:function(){
        if(!S||!S.alive||S.rank!=='student')return;
        var ok=R()<0.4+((S.stats.taijutsu||0)+(S.stats.speed||0))/260;
        if(ok){var k=R()<0.5?'taijutsu':'speed';S.stats[k]=clamp((S.stats[k]||0)+ri(2,3),0,100);S.rep=(S.rep||0)+2;gainXP(eaAcadXP(0.9),'Shuriken practical');log('🎯 Shuriken practical: clean bullseyes across the board! '+STAT_LABEL[k]+' up and your instructor praises your form.','good');}
        else{gainXP(eaAcadXP(0.5),'Shuriken practical');log('🎯 Shuriken practical: a few throws drift wide, but your grip improves.','info');}}},
      {text:'🤝 Help '+peer.name+' adjust their grip',fn:function(){
        if(!S||!S.alive||S.rank!=='student')return;
        eaPeerRel(peer,10);S.happiness=clamp((S.happiness||50)+4,0,100);gainXP(eaAcadXP(0.65),'Shuriken practical');
        log('🤝 You coach '+peer.name+' through the stance. Their next throw hits dead centre, and they beam with gratitude.','good');}},
      {text:'⚡ Try a risky ricochet trick throw',fn:function(){
        if(!S||!S.alive||S.rank!=='student')return;
        var ok=R()<0.3+((S.stats.speed||0)+(S.stats.intelligence||0))/260;
        if(ok){S.stats.taijutsu=clamp((S.stats.taijutsu||0)+ri(2,4),0,100);S.rep=(S.rep||0)+3;gainXP(eaAcadXP(1.1),'Trick throw');log('⚡ Your kunai clips a post and deflects straight into the bullseye! The whole yard erupts in cheers.','good');}
        else{S.health=clamp((S.health||100)-3,1,100);S.stats.willpower=clamp((S.stats.willpower||0)+2,0,100);gainXP(eaAcadXP(0.5),'Trick throw');log('⚡ The ricochet clips your sleeve and leaves a minor bruise, but your resolve hardens.','info');}}}]});
  return true;
}

function eaEvSpar(){
  if(!S||!S.alive||S.rank!=='student')return false;
  var peer=eaClassmate();
  queueModal({title:'⚔️ Academy Sparring Match',tag:'Academy',
    text:'Your instructor draws a chalk circle in the yard and calls your name opposite '+peer.name+'. Make the Seal of Confrontation — non-lethal practice only.',
    choices:[
      {text:'⚔️ Fight with full intensity',fn:function(){
        if(!S||!S.alive||S.rank!=='student')return;
        var win=R()<0.42+((S.stats.taijutsu||0)+(S.stats.speed||0))/260;
        if(win){S.stats.taijutsu=clamp((S.stats.taijutsu||0)+ri(2,3),0,100);S.stats.speed=clamp((S.stats.speed||0)+1,0,100);S.rep=(S.rep||0)+2;eaPeerRel(peer,6);gainXP(eaAcadXP(0.95),'Academy sparring');log('⚔️ You overwhelm '+peer.name+' and push them out of the chalk ring. You exchange the Seal of Reconciliation.','good');}
        else{S.stats.willpower=clamp((S.stats.willpower||0)+ri(2,3),0,100);eaPeerRel(peer,4);gainXP(eaAcadXP(0.65),'Academy sparring');log('⚔️ '+peer.name+' catches you with a sweep, but you bounce back up. Good practice.','info');}}},
      {text:'🧠 Outsmart them with feints and footwork',fn:function(){
        if(!S||!S.alive||S.rank!=='student')return;
        var win=R()<0.42+((S.stats.intelligence||0)+(S.stats.chakra_control||0))/260;
        if(win){S.stats.intelligence=clamp((S.stats.intelligence||0)+ri(2,3),0,100);S.stats.chakra_control=clamp((S.stats.chakra_control||0)+1,0,100);eaPeerRel(peer,5);gainXP(eaAcadXP(0.9),'Academy sparring');log('🧠 Your feint lures '+peer.name+' off balance and you score a clean tap. The instructor nods approvingly.','good');}
        else{S.stats.intelligence=clamp((S.stats.intelligence||0)+1,0,100);eaPeerRel(peer,3);gainXP(eaAcadXP(0.6),'Academy sparring');log('🧠 '+peer.name+' reads your feint, forcing a lively scramble until time is called.','info');}}},
      {text:'🤝 Treat it as friendly practice',fn:function(){
        if(!S||!S.alive||S.rank!=='student')return;
        S.stats.taijutsu=clamp((S.stats.taijutsu||0)+1,0,100);S.happiness=clamp((S.happiness||50)+4,0,100);eaPeerRel(peer,10);gainXP(eaAcadXP(0.7),'Academy sparring');
        log('🤝 You and '+peer.name+' trade clean counters and laugh through the match, forming a closer bond.','good');}}]});
  return true;
}

function eaEvChakra(){
  if(!S||!S.alive||S.rank!=='student')return false;
  var hasClan=S.clan&&S.clan!=='clanless'&&CLAN[S.clan];
  queueModal({title:'🍃 Chakra Control & Class Day',tag:'Academy',
    text:'Afternoon lessons split between leaf-concentration drills in the courtyard and shinobi theory indoors. How do you spend the afternoon?',
    choices:[
      {text:'🍃 Practice leaf-concentration training',fn:function(){
        if(!S||!S.alive||S.rank!=='student')return;
        var g=ri(2,4);S.stats.chakra_control=clamp((S.stats.chakra_control||0)+g,0,100);gainXP(eaAcadXP(0.85),'Leaf concentration');
        log('🍃 You keep the leaf pinned to your forehead until sundown. Chakra Control +'+g+'.','good');}},
      {text:'🌲 Sneak out to train '+(hasClan?'with a '+cname(S.clan)+' elder':'solo in the woods'),fn:function(){
        if(!S||!S.alive||S.rank!=='student')return;
        var k=R()<0.5?'ninjutsu':'taijutsu',g=ri(2,4);S.stats[k]=clamp((S.stats[k]||0)+g,0,100);
        if(hasClan&&S.rel)S.rel[S.clan]=clamp((S.rel[S.clan]||0)+4,-100,100);
        gainXP(eaAcadXP(0.95),'Secret training');
        if(R()<0.25){S.happiness=clamp((S.happiness||50)-2,0,100);log('🌲 You gained '+STAT_LABEL[k]+' +'+g+' from secret training, though your instructor caught you slipping back in and scolded you.','info');}
        else log('🌲 Secret training pays off! '+STAT_LABEL[k]+' +'+g+(hasClan?' and clan elders take note.':' in the quiet woods.'),'good');}},
      {text:'📜 Study shinobi scroll theory',fn:function(){
        if(!S||!S.alive||S.rank!=='student')return;
        var g=ri(2,4);S.stats.intelligence=clamp((S.stats.intelligence||0)+g,0,100);S.rep=(S.rep||0)+1;gainXP(eaAcadXP(0.8),'Scroll theory');
        log('📜 You study hand-seal theory and village history until dusk. Intellect +'+g+'.','good');}}]});
  return true;
}

function earlyAcademyExam(isEarly){
  if(!S||!S.alive||S.rank!=='student'||isGraduated(S))return false;
  var e=eaS(),y=curYear(),prodigy=eaProdigy(),mustPass=S.age>=RANK_RULES.genin.failAge;
  e.evY=y;e.evDone=e.evDone||{};
  var passExam=function(why,repB,xpM){
    if(!S||!S.alive||S.rank!=='student'||isGraduated(S))return;
    if(repB)S.rep=(S.rep||0)+repB;
    gainXP(eaAcadXP(xpM||1.0),'Academy Graduation Exam');
    graduatePlayer({reason:isEarly?'prodigy':'exam',why:why});
  };
  var tryExam=function(kind){
    if(!S||!S.alive||S.rank!=='student')return;
    var base=kind==='clone'?((S.stats.ninjutsu||0)+(S.stats.chakra_control||0))/2:((S.stats.intelligence||0)+(S.stats.chakra_control||0))/2;
    var pass=mustPass||(base+ri(-6,14)>=22);
    if(pass){
      passExam(kind==='clone'?'Your Clone Jutsu passed the Academy Graduation Exam and earned your forehead protector.':'Your Transformation Jutsu passed the Academy Graduation Exam and earned your forehead protector.',2,1.0);
    }else{
      gainXP(eaAcadXP(0.55),'Graduation exam attempt');
      log('📜 Your '+(kind==='clone'?'Clone':'Transformation')+' Jutsu faltered in the Academy Graduation Exam. You will stay in the Academy and try again next year.','bad');
    }
  };
  if(isEarly){
    e.earlyGradAsked=1;
    queueModal({title:'⭐ Academy Early Graduation Exam',tag:'Academy',
      text:'Your instructors have noticed you are far ahead of your classmates. The Academy offers you a rare prodigy test: pass the Clone & Transformation practical now to graduate early as a Genin, or stay with your class.',
      choices:[
        {text:'⭐ Take the early graduation exam now',fn:function(){
          if(!S||!S.alive||S.rank!=='student')return;
          S.stats.willpower=clamp((S.stats.willpower||0)+2,0,100);
          passExam('As an Academy prodigy, you passed the early graduation exam and received your forehead protector!',5,1.3);}},
        {text:'🏫 Stay with your class until regular graduation',fn:function(){
          if(!S||!S.alive||S.rank!=='student')return;
          S.happiness=clamp((S.happiness||50)+4,0,100);
          var p=eaClassmate();eaPeerRel(p,8);gainXP(eaAcadXP(0.7),'Academy camaraderie');
          log('🏫 You turn down early graduation to grow alongside your classmates.','info');}}]});
    return true;
  }
  var ch=[
    {text:'🌀 Perform the Clone Jutsu (Ninjutsu & Control)',fn:function(){tryExam('clone');}},
    {text:'🎭 Perform the Transformation Jutsu (Intellect & Control)',fn:function(){tryExam('transform');}}
  ];
  if(prodigy)ch.push({text:'⭐ Demonstrate an advanced technique (Prodigy honours)',fn:function(){
    if(!S||!S.alive||S.rank!=='student')return;
    passExam('You stunned the examiners and graduated at the top of your Academy class with prodigy honours!',5,1.25);}});
  if(!mustPass)ch.push({text:'⏳ Ask to stay in the Academy another year',fn:function(){
    if(!S||!S.alive||S.rank!=='student')return;
    S.stats.chakra_control=clamp((S.stats.chakra_control||0)+1,0,100);gainXP(eaAcadXP(0.6),'Extra Academy study');
    log('⏳ You ask to sharpen your fundamentals for one more year before taking the forehead protector.','info');}});
  queueModal({title:'📜 Academy Graduation Exam',tag:'Academy',
    text:'Examination day at the '+vname(S.village)+' Academy. The examiners sit behind a row of forehead protectors and ask you to demonstrate your practical jutsu.',
    choices:ch});
  return true;
}

function earlyAcademyYear(){
  if(!S||!S.alive||S.rank!=='student'||isGraduated(S))return false;
  var e=eaS(),y=curYear();
  if(e.evY===y)return false; // at most 1 Academy event per year
  if(S.age>=RANK_RULES.genin.age)return false; // Graduation Exam handles age >= genin.age
  e.evDone=e.evDone||{};
  if(S.age>=6&&eaProdigy()&&!e.earlyGradAsked&&R()<0.35){
    return earlyAcademyExam(true);
  }
  var pool=['shuriken','spar','chakra'],unseen=pool.filter(function(k){return !e.evDone[k];});
  var pick=pickA(unseen.length?unseen:pool);
  e.evDone[pick]=y;e.evY=y;
  if(pick==='shuriken')return eaEvShuriken();
  if(pick==='spar')return eaEvSpar();
  return eaEvChakra();
}

function earlyAcademy(){
  if(!S||!S.alive)return;var e=eaS();
  if(S.rank==='student'&&!isGraduated(S))e.stud=1;
  // Always advance classmates & alumni every year once the Academy intake exists (even after player graduates!)
  if(!(typeof wsOn==='function'&&wsOn())&&S.village&&S.village!=='village_none'&&(e.school||S.age>=6)&&typeof acTickPeers==='function'){
    acTickPeers(false);
  }
  if(S.rank!=='student'||isGraduated(S))return;
  var y=curYear();
  if(S.age===6&&!e.acad){
    e.acad=1;e.evY=y;
    var pool=eaPeers(y,S.by,S.village,[]).filter(function(c){
      return c.id!==S.canonId&&!(S.captives||[]).some(function(p){return p.cid===c.id||p.id===c.id;});
    }),pick=pool.slice(0,S.generation?12:ri(2,4));
    e.intake={year:y,village:S.village};
    if(pick.length<2)pick=pool.slice(0,pool.length);
    var vn=vname(S.village),txt;
    if(pick.length){
      pick.forEach(function(c){eaMeet(c.id,'Academy classmate');e.cls.push(c.id);npc(c.id).classmateYear=y;});
      var names=pick.map(function(c){return c.name;}),list=names.length>1?names.slice(0,-1).join(', ')+' and '+names[names.length-1]:names[0];
      txt='Your first day at the '+vn+' Academy. Sharing your class: '+list+'.';
      log('🏫 '+txt,'info');
    }else{
      txt='Your first day at the '+vn+' Academy. It is a quiet class, with no faces you will remember in the history books.';
      log('🏫 '+txt,'info');
    }
    queueModal({title:'🏫 Academy entrance',tag:'Academy',text:txt,choices:[{text:'Take your seat'}]});
    return;
  }
  if(S.age>6&&S.age<RANK_RULES.genin.age)earlyAcademyYear();
}
/* 3. Genin cell: sensei + two mates + team test (promote hook) */
/* Who can't be given a team: on the run since (the same people as in crisis-front.js, one year earlier for whoever leaves in the middle of one), or with something else to do all day. */
var EA_LEFT={char_sasori:57,char_zabuza_momochi:71,char_kisame_hoshigaki:68,char_juzo_biwa:65,char_utakata:72,char_suigetsu_hozuki:72,char_deidara:72,char_obito_uchiha:61},
  EA_BUSY={char_mito_uzumaki:1,char_hanzo_ame:1,char_nagato_uzumaki:1,char_konan:1,char_danzo_shimura:1,char_kinkaku:1,char_ginkaku:1};
function eaHere(id,y){
  if(EA_LEFT[id]&&y>=EA_LEFT[id]&&!cloakOff(id)&&!(id==='char_obito_uchiha'&&S.arc&&S.arc.f&&S.arc.f.obitoSaved))return false;
  return !hxAway(id,y)&&WLEDGER.actorStatus(id,S).available;}
function eaSensei(y,vil){
  var pool=[];(D.chars||[]).forEach(function(c){if(!c||c.village!==vil)return;var b=eaBorn(c.id);if(b==null||!canonAlive(c.id,y)||EA_BUSY[c.id]||!eaHere(c.id,y))return;var a=y-b;if(a<22||a>66)return;var r=String(c.role||'');if(/kage\b|Leader|Founder/i.test(r)&&!/J[ōo]nin/.test(r))return;try{var kg=kageOf(vil,y);if(kg&&kg.c&&kg.c.id===c.id)return;}catch(e){}pool.push({c:c,j:/J[ōo]nin|instructor|Sannin|Captain/.test(r)?0:1});});
  var best=pool.filter(function(p){return p.j===0;});if(!best.length)best=pool;
  if(best.length)return pickA(best).c;
  var more=typeof pickCanon==='function'?pickCanon({village:vil,minAge:20,maxAge:68,allowKage:false,year:y,count:12}):null;
  more=(Array.isArray(more)?more:more?[more]:[]).filter(function(c){return !EA_BUSY[c.id]&&eaHere(c.id,y);});
  return more.length?pickA(more):null;
}
function earlyGenin(silent){
  if(!S||!S.alive||S.team)return;var e=eaS();if(!e.stud&&!isGraduated(S))return;
  var y=curYear(),sen=eaSensei(y,S.village),senObj;
  if(sen){senObj={id:sen.id,name:sen.name,canon:1};eaMeet(sen.id,'Your Genin team sensei');}
  else{var sx=R()<0.5?'f':'m';senObj={id:'g_sensei',name:'Jōnin '+nameFor(sx),canon:0};}
  var skip=[sen&&sen.id].filter(Boolean),peers=eaPeers(y,S.by,S.village,skip),mates=[];
  (e.cls||[]).forEach(function(id){if(mates.length<2&&skip.indexOf(id)<0&&canonAlive(id,y)&&peers.some(function(c){return c.id===id;}))mates.push(id);});
  peers.forEach(function(c){if(mates.length<2&&mates.indexOf(c.id)<0)mates.push(c.id);});
  if(mates.length<2&&typeof pickCanon==='function'){
    var raw=pickCanon({village:S.village,minAge:Math.max(7,S.age-6),maxAge:S.age+6,allowKage:false,excludeIds:skip.concat(mates),count:2});
    var extra=Array.isArray(raw)?raw:(raw?[raw]:[]);
    extra.forEach(function(c){if(mates.length<2&&mates.indexOf(c.id)<0&&eaHere(c.id,y))mates.push(c.id);});
  }
  var mo=mates.map(function(id){eaMeet(id,'Genin teammate');return {id:id,name:eaName(id),canon:1,rel:npc(id).rel};});
  while(mo.length<2){var s2=R()<0.5?'f':'m';mo.push({id:'g_mate'+mo.length,name:nameFor(s2),canon:0,rel:ri(30,60)});}
  S.team={sensei:senObj,mates:mo,y:y};
  var txt='Team assignment: you join a three-person cell with '+mo[0].name+' and '+mo[1].name+', under '+senObj.name+'.';
  if(silent){S.team.result='pass';return;}
  log('🧑‍🤝‍🧑 '+txt,'info');
  queueModal({title:'🔔 The team test',text:txt+'\n\n'+senObj.name+' holds up two bells and gives you until noon: take one, and whoever has none goes back to the Academy. What is your plan?',choices:[
    {text:'🤝 Work together with your team',fn:function(){eaTest('team');}},
    {text:'🏃 Go solo for a bell',fn:function(){eaTest('solo');}},
    {text:'🎭 Trick the sensei with a decoy',fn:function(){eaTest('trick');}}]});
}
function eaTest(kind){
  if(!S||!S.team)return;var t=S.team,m=t.mates,sn=t.sensei.name,xp=Math.max(10,Math.round((PROG.yearXP?PROG.yearXP():60)*0.5)),res,rel=0;
  var bump=function(d){m.forEach(function(x){x.rel=clamp((x.rel||0)+d,0,100);if(x.canon&&S.npc[x.id])S.npc[x.id].rel=clamp((S.npc[x.id].rel||0)+d,-100,100);});if(t.sensei.canon&&S.npc[t.sensei.id])S.npc[t.sensei.id].rel=clamp((S.npc[t.sensei.id].rel||0)+Math.abs(d)/2,-100,100);};
  if(kind==='team'){res='pass';bump(8);log('🔔 Team test: '+m[0].name+', '+m[1].name+' and you pin '+sn+' down together and share the bells. "You pass. Teamwork over everything."','good');}
  else if(kind==='trick'){if(R()<0.35+(S.stats.intelligence||0)/200){res='pass';bump(3);xp=Math.round(xp*1.2);log('🔔 Team test: your decoy fools '+sn+' long enough to grab a bell. "Clever. You pass, but do not forget your team."','good');}else{res='partial';xp=Math.round(xp*0.6);bump(-2);log('🔔 Team test: '+sn+' sees through the decoy. You are tied to a post for the lunch break and your team is left hungry.','bad');}}
  else{if(R()<0.15){res='partial';xp=Math.round(xp*0.6);bump(-4);log('🔔 Team test: you snatch a bell alone, but your team fails. '+sn+' gives everyone a second chance.','info');}else{res='fail';xp=Math.round(xp*0.4);bump(-6);log('🔔 Team test: going solo, you are caught at once. "Alone you are nothing." '+sn+' makes the team try again next morning.','bad');}}
  t.result=res;S.happiness=clamp(S.happiness+(res==='pass'?3:-1),0,100);gainXP(xp,'the team test');
}
/* Ninja tab card */
function eaMemberDead(m){if(!m)return false;if(m.dead||m.alive===false)return true;if(m.id&&S&&S.killed&&S.killed[m.id]!=null)return true;if(m.canon&&typeof canonAlive==='function'&&!canonAlive(m.id))return true;return false;}
function eaMemberLabel(m){if(!m)return '';return eaMemberDead(m)?'<span class="fallen" style="opacity:.65;text-decoration:line-through">'+esc(m.name)+'</span> <span title="Fallen">✝</span>':esc(m.name);}
function earlyCard(){
  if(!S||!S.team||!S.team.sensei)return '';var t=S.team;
  return '<div class="card"><b>🧑‍🤝‍🧑 Your team</b> <span class="muted">formed '+t.y+(t.result?' · test: '+t.result:'')+'</span><div class="muted">Sensei: '+eaMemberLabel(t.sensei)+' · Teammates: '+(t.mates||[]).map(eaMemberLabel).join(', ')+'</div></div>';
}
window.EarlyLife={birth:earlyBirth,family:earlyFamily,academy:earlyAcademy,acadYear:earlyAcademyYear,acadExam:earlyAcademyExam,acadEvents:{shuriken:eaEvShuriken,spar:eaEvSpar,chakra:eaEvChakra,exam:earlyAcademyExam},genin:earlyGenin,test:eaTest,card:earlyCard,peers:eaPeers,sensei:eaSensei,isGraduated:isGraduated,isEarlyGrad:isEarlyGrad,chuninMinAge:chuninMinAge,graduate:graduatePlayer,repair:repairAcademyState};
window.Academy={isGraduated:isGraduated,isEarlyGrad:isEarlyGrad,chuninMinAge:chuninMinAge,graduate:graduatePlayer,repair:repairAcademyState};
window.earlyCard=earlyCard;window.earlyBirth=earlyBirth;window.earlyFamily=earlyFamily;window.earlyAcademy=earlyAcademy;window.earlyAcademyYear=earlyAcademyYear;window.earlyAcademyExam=earlyAcademyExam;window.earlyGenin=earlyGenin;
