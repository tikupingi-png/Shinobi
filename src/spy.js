/* ---------- Spy on + story flags ----------
   Inlined into game.js by the bundler (SPY placeholder, right after KS). Shares S, log, queueModal, fight, genEnemy, gainXP, addMerit, npc, isMet, charMeetable, canonAlive, CHAR, CLAN, D, TIER_LV, curYear, p4has, KS.
   Spy on: ANBU members and higher (Kage, ANBU Commander, leadership posts) can spy on a known person, the partner or a living relative. Kage / ANBU Commander work "via ANBU agents": better odds, lower catch risk.
   A secret is generated once per person and stored on the person record (S.npc[id].sec, S.partner.sec, S.family[i].sec). Revealed secrets unlock Expose / Blackmail / Confront / Keep quiet.
   Story flags: S.story = {flags:{name:year}, queue:[{k,due,...}], n:{counters}, angry:{clanId:year}, exl:{canonId:year}, block:{}, done:{}, fired:[{id,y}]}. Old saves load as-is (everything optional, built lazily).
   Yearly follow-ups run through a wrapped ksYear (ageUp already calls it), so game.js needs no edit besides the marker. promote / propose are wrapped to apply "angry clan blocks you". */
function spN(v,d){v=Number(v);return isFinite(v)?v:d;}
function spEnsure(s){s=s||S;if(!s)return s;
  if(!s.story||typeof s.story!=='object'||Array.isArray(s.story))s.story={};var t=s.story;
  ['flags','n','angry','exl','block','done'].forEach(function(k){if(!t[k]||typeof t[k]!=='object'||Array.isArray(t[k]))t[k]={};});
  if(!Array.isArray(t.queue))t.queue=[];t.queue=t.queue.filter(function(q){return q&&typeof q==='object'&&typeof q.k==='string';});
  if(!Array.isArray(t.fired))t.fired=[];return s;}
function spFlag(name,val){spEnsure();S.story.flags[name]=val==null?curYear():val;}
function spHas(name){return !!(S&&S.story&&S.story.flags&&S.story.flags[name]!=null);}
function spCount(name,d){spEnsure();S.story.n[name]=spN(S.story.n[name],0)+(d==null?1:d);return S.story.n[name];}
function spNum(name){return S&&S.story&&S.story.n?spN(S.story.n[name],0):0;}
function spRep(n){S.rep=Math.max(0,spN(S.rep,0)+n);}
function spSt(n){if(typeof S.villageStanding==='number')S.villageStanding=clamp(S.villageStanding+n,0,100);}
function spTr(n){S.trauma=clamp(spN(S.trauma,0)+n,0,100);}
function spHap(n){S.happiness=clamp(S.happiness+n,0,100);}
function spPay(n){n=Math.min(n,Math.max(0,S.ryo));S.ryo-=n;return n;}
function spModal(title,text,choices,tag){queueModal({title:title,tag:tag||'Story',text:text,choices:choices});}
function spQueue(k,delay,o){spEnsure();var q=o||{};q.k=k;q.due=curYear()+(delay==null?ri(1,3):delay);S.story.queue.push(q);if(S.story.queue.length>30)S.story.queue.shift();return q;}
/* ---- who may spy, and how ---- */
function spAgents(){if(!S||!S.alive)return false;if(S.rank==='kage')return true;if(S.anbu&&S.anbu.rank>=3)return true;try{return !!(typeof p4has==='function'&&p4has(S,'anbu_cmdr'));}catch(e){return false;}}
function spCan(){if(!S||!S.alive||S.age<5)return false;if(S.anbu||S.rank==='kage')return true;try{return !!(typeof p4lead==='function'&&p4lead(S))||p4has(S,'anbu_cmdr');}catch(e){return false;}}
function spAvg(st,ks){var a=0;ks.forEach(function(k){a+=spN(st&&st[k],30);});return a/ks.length;}
/* targets: 'c:<canonId>' known canon person, 'p' partner, 'f:<familyId>' living relative */
function spTarget(key){if(!S||!key)return null;
  if(key==='p'){var p=S.partner;if(!p||!p.alive)return null;return {key:key,name:p.name,rec:p,clan:p.clan,lv:Math.round(spAvg(p.stats,['speed','perception','intelligence'])*0.7),sense:(p.kg||[]).indexOf('kg_byakugan')>=0?16:0,canon:0,prot:0,tier:'C',own:1,role:'partner'};}
  if(key.indexOf('f:')===0){var f=S.family.filter(function(x){return 'f:'+x.id===key;})[0];if(!f||!f.alive||f.age<12)return null;return {key:key,name:f.name,rec:f,clan:S.clan,lv:Math.round(8+f.age/3),sense:0,canon:0,prot:0,tier:'C',own:1,role:f.role};}
  if(key.indexOf('c:')===0){var id=key.slice(2),c=CHAR[id];if(!c||!canonAlive(id)||!isMet(c)||(window.WLEDGER&&/captive|missing|dead/.test(WLEDGER.actorStatus(id).state))||(S.story&&S.story.exl&&S.story.exl[id]!=null))return null;
    var sn=0,kg=c.kg||[];if(kg.indexOf('kg_byakugan')>=0||kg.indexOf('kg_tenseigan')>=0)sn+=16;if(kg.indexOf('kg_sharingan')>=0)sn+=10;if(c.clan==='clan_inuzuka'||c.clan==='clan_aburame')sn+=8;
    (c.traits||[]).forEach(function(t){if(/perceptive|observant|suspicious|guarded|sharp|secretive/.test(t))sn+=4;});
    var pr=false;try{pr=!!(window.KS&&KS.protectedId(id))||isVillageKage(c);}catch(e){}
    return {key:key,name:c.name,rec:npc(id),clan:c.clan,lv:TIER_LV[c.tier||'C']||20,sense:Math.min(sn,26),canon:1,prot:pr,tier:c.tier||'C',role:c.role,c:c};}
  return null;}
function spOdds(T){var ag=spAgents(),my=spAvg(S.stats,['speed','perception','intelligence'])+S.level*0.5+(S.anbu?3+S.anbu.rank*3:0),tg=T.lv*0.65+T.sense+6,diff=my-tg;
  var c=clamp(0.22-diff/110,0.04,0.75),r=clamp(0.75+diff/400,0.55,0.92);if(ag){c=clamp(c*0.4,0.02,0.4);r=Math.min(0.97,r+0.15);}
  return {catch:c,reveal:r,agents:ag,diff:diff};}
/* ---- secrets ---- */
var SPY_K={
  betrayal:{i:'🗡️',crime:1,sev:3,acts:['expose','blackmail','confront','keep'],tx:function(n,x){return n+' is passing village secrets to '+x.foe+'.';}},
  defect:{i:'🚪',crime:1,sev:3,acts:['expose','blackmail','confront','keep'],tx:function(n){return n+' is planning to defect and abandon the village within a few years.';}},
  jutsu:{i:'📜',crime:0,sev:2,acts:['expose','blackmail','confront','keep'],tx:function(n,x){return n+' hides a forbidden technique: '+x.j+'.';}},
  kg:{i:'👁️',crime:0,sev:2,acts:['expose','blackmail','confront','keep'],tx:function(n,x){return n+' has secretly awakened a bloodline power they never show: '+x.g+'.';}},
  affair:{i:'💔',crime:0,sev:1,acts:['expose','blackmail','confront','keep'],tx:function(n){return n+' is having a secret affair.';}},
  debt:{i:'🎲',crime:1,sev:2,acts:['expose','blackmail','confront','keep'],tx:function(n){return n+' is deep in debt to a gambling ring and has been taking bribes to cover it.';}},
  root:{i:'🕳️',crime:1,sev:3,acts:['expose','blackmail','confront','keep'],tx:function(n,x){return n+' takes orders from '+x.org+' that answers to no Kage.';}},
  scroll:{i:'🧾',crime:1,sev:2,acts:['expose','blackmail','confront','keep'],tx:function(n){return n+' stole a sealed scroll from the village archive.';}},
  grudge:{i:'😠',crime:0,sev:1,acts:['expose','confront','keep'],tx:function(n){return n+' holds a bitter grudge against you and is quietly gathering allies.';}},
  none:{i:'✅',crime:0,sev:0,acts:[],tx:function(n){return n+' has nothing to hide. Clean.';}}};
function spGen(T,force){var kinds={betrayal:8,defect:7,jutsu:12,kg:5,affair:12,debt:10,root:7,scroll:8,grudge:(T.rec.rel||0)>50?2:9,none:14};
  if(T.own){kinds={affair:25,debt:20,grudge:12,jutsu:8,none:30};}
  else{if(T.prot){delete kinds.betrayal;delete kinds.defect;delete kinds.root;}if('AS'.indexOf(T.tier)>=0){kinds.jutsu*=1.6;kinds.kg*=1.6;}if(!(T.c&&(T.c.kg||[]).length)&&!T.prot)kinds.kg*=0.4;}
  var k=force&&SPY_K[force]?force:null;if(!k){var tot=0;Object.keys(kinds).forEach(function(x){tot+=kinds[x];});var r=R()*tot;k='none';Object.keys(kinds).some(function(x){r-=kinds[x];if(r<=0){k=x;return true;}return false;});}
  var x={foe:pickA(['a rival village','a missing-nin ring','a foreign daimyō','a hostile clan']),org:pickA(['a Root-style black-ops cell','an Akatsuki-style mercenary circle','a hidden faction of the council']),j:'a forbidden technique',g:'a hidden bloodline trait'};
  if(T.c){var tl=(T.c.techs||[]).filter(function(t){return D.techs[t];});if(tl.length)x.j='“'+D.techs[pickA(tl)].n+'”';var kgs=(T.c.kg||[]).filter(function(g){return D.kgs[g];});if(kgs.length)x.g=D.kgs[pickA(kgs)].name+', far beyond what they admit';}
  var def=SPY_K[k];return {k:k,tx:def.tx(T.name,x),sev:def.sev,y:curYear(),rev:0,st:''};}
function spRel(T,d){var r=T.rec;r.rel=clamp(spN(r.rel,0)+d,-100,100);}
/* ---- catching, revealing ---- */
function spCaught(T,opt){var y=curYear(),ag=spAgents();spRel(T,-ri(22,38));spFlag('caught',y);spCount('caught');spRep(-2);T.rec.caughtY=y;
  var cl=T.clan&&T.clan!=='clanless'&&CLAN[T.clan]&&!T.own?T.clan:null,anger=false;
  if(cl&&R()<(ag?0.25:0.5)){anger=true;S.rel[cl]=clamp((S.rel[cl]||0)-ri(8,15),-100,100);S.story.angry[cl]=y;spFlag('clanAngry',y);}
  if(S.story.n.caught>=3&&!spHas('spyRumour'))spFlag('spyRumour',y); // armed: the whisper event follows
  log('🕵️ '+(ag?'Your agents were':'You were')+' caught spying on '+T.name+'. Their trust in you collapses.'+(anger?' The '+cname(cl)+' clan is furious.':''),'bad');
  spQueue('caught',1,{id:T.key,nm:T.name,cl:cl});
  if(!(opt&&opt.quiet))spModal('🕵️ Caught!',T.name+' caught '+(ag?'your agents':'you')+' watching. They will not forget.'+(anger?'\nThe '+cname(cl)+' clan takes it as an insult.':''),
    [{text:'Apologise (−300 ryō)',fn:function(){if(S.ryo>=300){spPay(300);spRel(T,12);log('You apologised to '+T.name+'.','info');}else log('You could not afford the gesture.','bad');}},{text:'Deny everything',fn:function(){if(R()<0.4+S.stats.intelligence/250){spRel(T,8);log(T.name+' is not sure what to believe.','info');}else{spRel(T,-6);log(T.name+' does not believe you.','bad');}}}],'Spy');}
function spReveal(T,free,quiet){spEnsure();var r=T.rec;if(!r.sec||typeof r.sec!=='object')r.sec=spGen(T);var s=r.sec;s.rev=1;s.ry=curYear();s.st=s.st||'new';spFlag('spied');spCount('spied');
  if(s.k==='betrayal'&&(T.own||r.rel>=60))Shock.attempt('betrayal',T.name,s);
  var d=SPY_K[s.k]||SPY_K.none;
  if(s.k==='none'){log('🕵️ '+(free?'Your agents report':'You watched')+' '+T.name+'. Nothing to hide.','info');if(!free&&!quiet)spModal('🕵️ '+T.name,s.tx,[{text:'OK'}],'Spy');return s;}
  log('🕵️ '+(free?'Your agents report':'You discover')+': '+s.tx,'info');
  if(!quiet)spModal('🕵️ Secret: '+T.name,d.i+' '+s.tx+'\n\nWhat will you do with it?',spChoices(T),'Spy');return s;}
function spChoices(T){var s=T.rec.sec,d=SPY_K[s.k]||{acts:[]},ch=[],acts=d.acts.filter(function(a){return !(T.own&&(a==='expose'||a==='blackmail'));});
  var L={expose:'📢 Expose',blackmail:'💰 Blackmail',confront:'🗣️ Confront',keep:'🤐 Keep quiet'};
  acts.forEach(function(a){if(a==='keep'&&s.st==='kept')return;ch.push({text:L[a],fn:function(){spAct(T.key,a);}});});ch.push({text:'Decide later'});return ch;}
function spSpy(key,opt){opt=opt||{};var T=spTarget(key);spEnsure();
  if(!T){toast('Cannot spy on them.');return false;}
  if(!spCan()){toast('Only ANBU and higher can spy.');return false;}
  var r=T.rec;if(r.sec&&r.sec.rev){toast('You already know all there is to know.');return false;}
  if(r.spyY===curYear()&&!opt.free){toast('You already watched '+T.name+' this year.');return false;}
  if(!opt.free&&!useRel())return false;r.spyY=curYear();var o=spOdds(T);
  var cr=opt.roll!=null?opt.roll:R();
  if(!opt.free&&cr<o.catch){spCaught(T,opt);return {caught:true,odds:o};}
  if(opt.kind&&!r.sec)r.sec=spGen(T,opt.kind);
  var rr=opt.rev!=null?opt.rev:R();if(!opt.free&&rr>=o.reveal){log('🕵️ You watched '+T.name+' for days but learned nothing useful.','info');spFlag('spied');spCount('spied');return {caught:false,none:true,odds:o};}
  var s=spReveal(T,!!opt.free,!!opt.quiet);return {caught:false,sec:s,odds:o};}
/* ---- follow-up actions ---- */
function spAct(key,act,opt){opt=opt||{};var T=spTarget(key);spEnsure();if(!T||!T.rec.sec||!T.rec.sec.rev)return false;var s=T.rec.sec,d=SPY_K[s.k];if(!d||d.acts.indexOf(act)<0)return false;
  if(s.st&&s.st!=='new'&&s.st!=='kept')return false;if(act==='keep'&&s.st==='kept')return false;if(T.own&&(act==='expose'||act==='blackmail'))return false;
  var y=curYear(),ag=spAgents();
  if(act==='keep'){s.st='kept';spFlag('kept',y);spCount('kept');spRel(T,3);spQueue('kept',ri(2,5),{id:key,nm:T.name,sk:s.k,rel:T.rec.rel,cl:T.clan,lv:T.lv});log('🤐 You kept '+T.name+'’s secret to yourself. It may repay you, or be used against you.','info');return true;}
  if(act==='expose'){s.st='exposed';spFlag('exposed',y);spCount('exposed');var crime=!!d.crime,cl=T.clan&&T.clan!=='clanless'&&CLAN[T.clan]&&!T.own?T.clan:null,out='';
    if(crime){spSt(4+d.sev*2);spRep(3);gainXP(50+T.lv*3,'Exposed a traitor');addMerit(1);S.ryo+=300*d.sev;spFlag('traitorExposed',y);spCount('traitor');
      if(T.canon&&!T.prot){S.story.exl[T.c.id]=y;out=R()<0.5?' They are arrested.':' They are exiled from the village.';}else out=' They are disgraced and watched.';spRel(T,-60);}
    else{spSt(-1);spRep(-2);spRel(T,-60);out=' They are shamed in front of everyone.';}
    var an=false;if(cl&&R()<(crime?0.55:0.75)){an=true;S.rel[cl]=clamp((S.rel[cl]||0)-ri(10,20),-100,100);S.story.angry[cl]=y;spFlag('clanAngry',y);}
    T.rec.st='enemy';log('📢 You exposed '+T.name+': '+s.tx+out+(an?' The '+cname(cl)+' clan is angry.':''),crime?'good':'bad');
    spQueue('revenge',ri(1,3),{id:key,nm:T.name,cl:cl,crime:crime?1:0,sk:s.k});if(crime)spQueue('hero',1,{nm:T.name});return true;}
  if(act==='blackmail'){
    if(!opt.mode){spModal('💰 Blackmail '+T.name,'What do you demand for your silence?',[{text:'Demand ryō',fn:function(){spAct(key,'blackmail',{mode:'ryo'});}},{text:'Demand a favour',fn:function(){spAct(key,'blackmail',{mode:'favour'});}},{text:'Back out'}],'Spy');return true;}
    var p=clamp(0.62+(ag?0.1:0)-d.sev*0.03+(T.rec.rel<0?0.05:0),0.3,0.9),rl=opt.roll!=null?opt.roll:R();
    if(rl<p){s.st='blackmailed';spFlag('blackmailed',y);spCount('blackmailed');spRep(-2);spRel(T,-25);
      if(opt.mode==='favour'){spSt(5);spRep(3);log('💰 You called in a favour from '+T.name+'. They vouch for you, through gritted teeth.','info');}
      else{var g=Math.round((400+T.lv*45)*Math.max(1,d.sev));S.ryo+=g;log('💰 '+T.name+' paid '+fmt(g)+' ryō for your silence.','good');}
      spQueue(R()<0.55?'retaliate':'payagain',ri(1,3),{id:key,nm:T.name,cl:T.clan,sk:s.k,lv:T.lv});return true;}
    s.st='confronted';spFlag('blackmailFailed',y);spRel(T,-35);spSt(-4);spRep(-4);log('💰 '+T.name+' refused and went straight to their superiors. Your reputation suffers.','bad');
    if(T.clan&&T.clan!=='clanless'&&CLAN[T.clan]&&!T.own&&R()<0.5){S.story.angry[T.clan]=y;spFlag('clanAngry',y);S.rel[T.clan]=clamp((S.rel[T.clan]||0)-8,-100,100);}return true;}
  if(act==='confront'){s.st='confronted';spFlag('confronted',y);spCount('confronted');var ok=R()<clamp(0.5+(T.rec.rel||0)/300,0.25,0.8);
    if(ok){spRel(T,6);spFlag('confrontedOk',y);log('🗣️ You confronted '+T.name+'. They admitted it and gave their word.','good');}
    else{spRel(T,-22);spFlag('confrontedBad',y);log('🗣️ You confronted '+T.name+'. They denied everything and turned cold.','bad');}
    spQueue('confront',ri(1,2),{id:key,nm:T.name,ok:ok?1:0,sk:s.k,cl:T.clan,lv:T.lv});return true;}
  return false;}
/* ---- events: queued consequences (revenge, retaliate, payagain, kept, confront, hero, caught, internal) ---- */
function spAvenger(q,nm){var rk=rankOfLevel(S.level);if('DCBAS'.indexOf(rk)<0)rk='C';var en=genEnemy(rk);en.tough=false;en.name=nm||('Avenger of '+q.nm);return en;}
function spFight(q,title,en,win,lose){fight({kind:'spy',title:title,enemy:en,lethal:true,deathChance:0.03,deathCause:'Killed in a vendetta over '+(q.nm||'a secret'),onEnd:function(res){if(res==='win'){if(win)win();}else{if(lose)lose(res);}}});}
var SPY_EV={
  revenge:function(q){var cr=q.crime;spFlag('revengeSeen');
    return spModal(cr?'🩸 The family seeks revenge':'😡 A grudge is settled',(cr?q.nm+'’s family has not forgiven the day you exposed them. A masked avenger waits on your road.':q.nm+' has not forgotten the humiliation. Their allies come for you.'),
      [{text:'⚔️ Face the avenger',fn:function(){spFight(q,'Vendetta: avenger of '+q.nm,spAvenger(q),function(){spFlag('revengeBeaten');spRep(2);delete S.story.angry[q.cl];log('You ended the vendetta over '+q.nm+'.','good');},function(){spFlag('vendetta');injure('vendetta wound',1,ri(8,18));log('The avenger of '+q.nm+' got away. The vendetta goes on.','bad');});}},
       {text:'💰 Pay blood-money (800 ryō)',fn:function(){if(S.ryo>=800){spPay(800);spFlag('paidOff');if(q.cl)delete S.story.angry[q.cl];log('You paid off '+q.nm+'’s family. They accept, for now.','info');}else{spFlag('vendetta');log('You could not pay. The vendetta goes on.','bad');}}},
       {text:'🚶 Ignore it',fn:function(){if(R()<0.5){injure('ambush wound',1,ri(10,22));spFlag('vendetta');log('You were ambushed on the road.','bad');}else log('The threat passed. This time.','info');}}],'Story');},
  retaliate:function(q){spFlag('retaliated');
    return spModal('💰 '+q.nm+' strikes back','The person you blackmailed is spreading whispers about you and has hired thugs.',
      [{text:'Squeeze them again',fn:function(){var g=500+(q.lv||20)*30;S.ryo+=g;spFlag('extorter');spCount('extorted');log('💰 You squeezed another '+fmt(g)+' ryō out of '+q.nm+'.','info');if(R()<0.4){spSt(-6);spRep(-4);spQueue('internal',ri(1,2),{nm:q.nm});log('Someone noticed the money.','bad');}}},
       {text:'Back off',fn:function(){spRep(-1);log('You let '+q.nm+' go. The whispers die down.','info');}},
       {text:'🎭 Make the problem disappear',fn:function(){if(!(S.anbu||spAgents())){log('You have no one to send. They go on talking.','bad');spRep(-3);return;}spFlag('silenced');spTr(8);spSt(-3);log('🎭 '+q.nm+' stopped talking. Nobody asks questions.','bad');if(R()<0.25){spFlag('spyRumour');log('A witness remembers a mask.','bad');}}}],'Story');},
  payagain:function(q){return spModal('💰 '+q.nm+' pays again','Another envelope is waiting on your table. '+q.nm+' wants this to end.',
      [{text:'Take it',fn:function(){var g=300+(q.lv||20)*25;S.ryo+=g;spFlag('extorter');spCount('extorted');log('💰 '+q.nm+' paid you another '+fmt(g)+' ryō.','good');if(spNum('extorted')>=2&&R()<0.5)spQueue('internal',ri(1,2),{nm:q.nm});}},
       {text:'Burn it, and the matter',fn:function(){spRep(1);spFlag('mercifulSpy');log('You burned the envelope. '+q.nm+' will not forget your restraint.','good');}}],'Story');},
  kept:function(q){var cr=/betrayal|defect|root|scroll/.test(q.sk),repay=R()<clamp(0.4+(q.rel||0)/200,0.2,0.8);
    if(cr&&!repay)return spModal('🚪 '+q.nm+' is gone','You knew. '+q.nm+' has defected, and someone remembers you sat on it.',
      [{text:'Admit you knew',fn:function(){spSt(-3);spRep(-2);spFlag('admitted');log('You admitted that you knew about '+q.nm+'.','bad');}},
       {text:'⚔️ Hunt the defector',fn:function(){spFight(q,'Hunt: '+q.nm,spAvenger(q,q.nm),function(){spSt(5);spRep(3);spFlag('defectorHunted');log('You brought '+q.nm+' down. The village forgives your silence.','good');},function(){spSt(-5);spRep(-3);log(q.nm+' escaped. The village blames you.','bad');});}},
       {text:'Bury it',fn:function(){spFlag('coverup');log('You buried the matter.','info');if(R()<0.6)spQueue('internal',ri(1,2),{nm:q.nm});}}],'Story');
    if(repay){var g=500+(q.lv||20)*30;return spModal('🤝 '+q.nm+' repays your silence',q.nm+' has not forgotten that you kept their secret, and comes to settle the debt.',
      [{text:'Take the reward',fn:function(){S.ryo+=g;spRelId(q.id,20);gainXP(60+(q.lv||20)*2,'A secret repaid');spFlag('secretRepaid');log('🤝 '+q.nm+' repaid you: '+fmt(g)+' ryō and a friend.','good');}},
       {text:'Ask for a favour instead',fn:function(){spSt(4);spRep(2);spRelId(q.id,10);spFlag('secretRepaid');log('🤝 '+q.nm+' vouches for you at the council.','good');}}],'Story');}
    return spModal('🗣️ Your silence is used against you',q.nm+' let it be known that you knew about their secret and said nothing. Others now whisper that you can be bought.',
      [{text:'Deny it',fn:function(){if(R()<0.45+S.stats.intelligence/250){spFlag('whisperDenied');log('You talked your way out of it.','info');}else{spRep(-4);spSt(-3);log('Nobody believes you.','bad');}}},
       {text:'Take the hit',fn:function(){spRep(-3);spFlag('secretUsed');log('Your name takes a bruise.','bad');}}],'Story');},
  confront:function(q){if(q.ok){var relapse=/betrayal|defect|root/.test(q.sk)&&R()<0.35;
      if(relapse)return spModal('🚪 '+q.nm+' broke their word','Months after swearing loyalty, '+q.nm+' is gone — and the trail leads away from the village.',
        [{text:'⚔️ Chase them down',fn:function(){spFight(q,'Oath-breaker: '+q.nm,spAvenger(q,q.nm),function(){spSt(4);spRep(2);log('You ran down '+q.nm+'.','good');},function(){spSt(-3);log(q.nm+' got away.','bad');});}},{text:'Let them go',fn:function(){spSt(-2);log('You let '+q.nm+' go.','info');}}],'Story');
      return spModal('🤝 '+q.nm+' keeps their word','Since you confronted them, '+q.nm+' has turned around and quietly stands behind you.',[{text:'Welcome them back',fn:function(){spRelId(q.id,12);spSt(1);gainXP(40+(q.lv||20)*2,'Trust earned');spFlag('redeemed');}}],'Story');}
    return spModal('😠 '+q.nm+' plots against you','Since you confronted them, '+q.nm+' has been working against you in the shadows.',
      [{text:'Strike first',fn:function(){spFight(q,'Duel: '+q.nm,spAvenger(q,q.nm),function(){spRep(2);log('You beat '+q.nm+' at their own game.','good');},function(){injure('plot wound',1,ri(8,16));spRep(-2);log(q.nm+' got the better of you.','bad');});}},
       {text:'Make peace (−400 ryō)',fn:function(){if(S.ryo>=400){spPay(400);spRelId(q.id,18);log('You bought '+q.nm+'’s peace.','info');}else log('You could not afford it.','bad');}},
       {text:'Watch your back',fn:function(){spHap(-3);}}],'Story');},
  hero:function(q){return spModal('🏅 The village honours you','The council learned that '+q.nm+' was a threat, and that you exposed it.',
      [{text:'Accept modestly',fn:function(){spRep(2);spSt(2);addMerit(1);log('You accepted the honour with a bow.','good');}},{text:'Let the village cheer',fn:function(){spRep(5);spSt(4);S.ryo+=500;spFlag('boaster');log('The village cheers your name, and the shadows take note.','good');}}],'Story');},
  caught:function(q){spFlag('caughtConfronted');return spModal('😠 '+q.nm+' confronts you','“I know you were watching me.” '+q.nm+' is demanding an explanation.',
      [{text:'Tell the truth',fn:function(){spRelId(q.id,10);log(q.nm+' respects the honesty, barely.','info');}},{text:'Threaten them',fn:function(){if(R()<0.5){spRelId(q.id,-5);spFlag('threatened');log(q.nm+' backs down, but hates you now.','bad');}else{spRelId(q.id,-20);spRep(-2);log(q.nm+' reports your threat.','bad');}}},{text:'Walk away',fn:function(){spHap(-2);}}],'Story');},
  internal:function(q){return spModal('🔎 Internal affairs','An inquiry has begun into '+(q.nm?'your dealings with '+q.nm:'your conduct')+'.',
      [{text:'Cooperate',fn:function(){spSt(-2);spRep(-1);log('You cooperated. It cost you some standing.','info');}},{text:'Bribe an investigator (−600 ryō)',fn:function(){if(S.ryo>=600){spPay(600);spFlag('coverup');log('The file went missing.','info');}else{spSt(-6);spRep(-4);log('You could not pay. The inquiry goes badly.','bad');}}},{text:'Deflect blame',fn:function(){if(R()<0.5){log('You pointed them somewhere else.','info');}else{spSt(-7);spRep(-5);log('They did not buy it.','bad');}}}],'Story');}
};
function spRelId(id,d){var T=id?spTarget(id):null;if(T){spRel(T,d);return;}var m=/^c:(.+)$/.exec(id||'');if(m&&S.npc&&S.npc[m[1]])S.npc[m[1]].rel=clamp((S.npc[m[1]].rel||0)+d,-100,100);}
/* ---- events: conditional on story flags (checked once a year, at most one fires) ---- */
function spSparedAlive(s,y){if(!s||s.dead)return false;var sid=s.id||(typeof ksNameId==='function'?ksNameId(s.n):'');if(sid){if(S.killed&&S.killed[sid]!=null){s.dead=1;return false;}if(typeof canonAlive==='function'&&TL&&TL[sid]&&!canonAlive(sid,y)){s.dead=1;return false;}if(typeof WF!=='undefined'&&WF&&WF.by&&WF.by[sid]&&typeof WF.alive==='function'&&!WF.alive(WF.by[sid],y)){s.dead=1;return false;}}return true;}
var SPY_COND=[
  {id:'rumour',ok:function(y){return spNum('caught')>=3&&!S.story.done.rumour&&spHas('spyRumour');},p:0.6,run:function(){S.story.done.rumour=1;spCount('rumours');
    spModal('🗣️ The village whispers: spy','After one too many near-misses, people say you are a spy who cannot be trusted.',
      [{text:'Deny it loudly',fn:function(){if(R()<0.4+S.stats.intelligence/250){spFlag('rumourDenied');log('The whispers fade.','info');}else{spRep(-5);spSt(-4);log('Denying only made it worse.','bad');}}},
       {text:'Let them fear you',fn:function(){spFlag('feared');spRep(-2);S.stats.willpower=clamp(S.stats.willpower+1,0,100);log('People lower their voices when you pass.','info');}},
       {text:'Hunt the source (−1 action)',fn:function(){if(S.actions>0)S.actions--;spRep(1);log('You found the loose tongue and settled it quietly.','info');}}],'Story');}},
  {id:'clanblock',ok:function(y){var a=S.story.angry;return Object.keys(a).some(function(c){return CLAN[c]&&y>=a[c]+1;})&&!(S.story.block.eY>=y-3);},p:0.5,run:function(){var y=curYear(),a=S.story.angry,cl=Object.keys(a).filter(function(c){return CLAN[c]&&y>=a[c]+1;})[0],nm=cname(cl);S.story.block.eY=y;
    var mar=S.partner&&S.partner.alive&&S.partner.clan===cl;
    spModal('🏯 The '+nm+' clan blocks you',mar?'The '+nm+' elders forbid the match with '+S.partner.name+'.':'The '+nm+' elders use their influence to block your next promotion.',
      [{text:'Apologise with a gift (−600 ryō)',fn:function(){if(S.ryo>=600){spPay(600);S.rel[cl]=clamp((S.rel[cl]||0)+12,-100,100);delete a[cl];spFlag('clanPlaced');log('The '+nm+' clan accepts your apology.','info');}else{log('You could not afford the gift.','bad');spBlock(cl,mar);}}},
       {text:'Appeal to your clan elders',fn:function(){if(S.clan!=='clanless'&&(S.rel[S.clan]||0)>=30){S.rel[S.clan]-=8;delete a[cl];spFlag('clanPlaced');log('Your clan vouched for you.','info');}else{log('Your clan will not stand up for you.','bad');spBlock(cl,mar);}}},
       {text:'Defy them',fn:function(){spFlag('defiedClan');spRep(1);S.rel[cl]=clamp((S.rel[cl]||0)-5,-100,100);spBlock(cl,mar);}}],'Story');}},
  {id:'spared',ok:function(y){var k=S.ks;return !!(k&&Array.isArray(k.sp)&&k.sp.some(function(s){return s&&s.ret&&!s.sv&&y>=s.ret+1&&spSparedAlive(s,y);}));},p:0.3,run:function(){var y=curYear(),s=S.ks.sp.filter(function(x){return x&&x.ret&&!x.sv&&y>=x.ret+1&&spSparedAlive(x,y);})[0];if(!s)return;s.sv=1;spFlag('sparedReturned');var f=s.f||'';
    if(f==='ally')return spModal('🤝 '+s.n+' returns with a secret',s.n+', whom you spared, found you to repay the debt: a name worth watching.',
      [{text:'Listen',fn:function(){var ks=Object.keys(S.npc||{}).filter(function(i){var T=spTarget('c:'+i);return T&&!(T.rec.sec&&T.rec.sec.rev);});if(ks.length&&spCan()){var T=spTarget('c:'+pickA(ks));if(T)spReveal(T,true);}else{S.ryo+=600;log(s.n+' gave you '+fmt(600)+' ryō and thanks.','good');}spRep(1);}},{text:'Send them away',fn:function(){}}],'Story');
    if(f==='rival')return spModal('🔥 '+s.n+' demands a rematch',s.n+', whom you spared, is back and stronger, and wants to settle the score.',
      [{text:'⚔️ Accept the duel',fn:function(){spFight({nm:s.n},'Rematch: '+s.n,spAvenger({nm:s.n},s.n),function(){spFlag('rivalBeaten');spRep(2);log('You beat '+s.n+' again.','good');},function(){spFlag('rivalWon');injure('rematch wound',1,ri(8,18));spRep(-1);});}},{text:'Decline',fn:function(){spRep(-2);log('You turned '+s.n+' away.','info');}}],'Story');
    return spModal('😠 '+s.n+' sends hired blades','Mercy was not enough. '+s.n+' hired killers to settle an old grudge.',
      [{text:'⚔️ Meet them',fn:function(){spFight({nm:s.n},'Hired blades: '+s.n,spAvenger({nm:s.n},'Hired blade'),function(){spRep(2);log('The hired blades learned the price.','good');},function(){injure('knife wound',1,ri(10,20));});}},{text:'Pay them off (−500 ryō)',fn:function(){if(S.ryo>=500){spPay(500);log('They took the money and left.','info');}else{injure('knife wound',1,ri(10,20));log('You could not pay.','bad');}}}],'Story');}},
  {id:'kin',ok:function(y){return !!(S.ks&&S.ks.kills>=3&&(S.story.done.kinY==null||y>=S.story.done.kinY+6));},p:0.25,run:function(){S.story.done.kinY=curYear();spFlag('kinRevenge');
    spModal('🩸 A killer’s shadow','The kin of someone you killed have been asking where you walk.',
      [{text:'⚔️ Face them',fn:function(){spFight({nm:'a victim'},'Vengeful kin',spAvenger({nm:'the fallen'}),function(){spRep(1);log('You settled it, again with blood.','info');spTr(4);},function(){injure('revenge wound',1,ri(8,18));});}},{text:'Seek forgiveness',fn:function(){spTr(-4);spHap(2);spRep(1);log('You laid a flower at the grave.','good');}},{text:'Ignore',fn:function(){spHap(-2);}}],'Story');}},
  {id:'agents',ok:function(y){return spAgents()&&spNum('spied')>=2&&!(S.story.done.agentY>=y-2);},p:0.25,run:function(){S.story.done.agentY=curYear();
    var ids=Object.keys(S.npc||{}).filter(function(i){var T=spTarget('c:'+i);return T&&!(T.rec.sec&&T.rec.sec.rev);});if(!ids.length)return;var T=spTarget('c:'+pickA(ids));if(T)spReveal(T,true);}}
];
function spBlock(cl,mar){var y=curYear();S.story.block[mar?'marry':'promo']={clan:cl,until:y+3};spFlag(mar?'marriageBlocked':'promoBlocked');log('🏯 The '+cname(cl)+' clan will block you for years if nothing changes.','bad');}
function spFire(q){var f=SPY_EV[q.k];if(!f)return;spEnsure();S.story.fired.push({id:q.k,y:curYear()});if(S.story.fired.length>40)S.story.fired.shift();f(q);}
function spyYear(){
  if(!S||!S.alive)return;spEnsure();var y=curYear(),st=S.story,n=0;
  var due=st.queue.filter(function(q){return spN(q.due,0)<=y;});st.queue=st.queue.filter(function(q){return spN(q.due,0)>y;});
  due.forEach(function(q){if(n<2){n++;try{spFire(q);}catch(e){}}else{q.due=y+1;st.queue.push(q);}});
  if(n<2){var c=SPY_COND.filter(function(c){try{return c.ok(y);}catch(e){return false;}});if(c.length){var e=pickA(c);if(R()<e.p){S.story.fired.push({id:e.id,y:y});if(S.story.fired.length>40)S.story.fired.shift();try{e.run();}catch(x){}}}}
  var b=st.block;['promo','marry'].forEach(function(k){if(b[k]&&b[k].until<y)delete b[k];});}
/* ---- wrappers ---- */
function spExiled(id){var i=id&&id.id?id.id:id;return !!(S&&S.story&&S.story.exl&&S.story.exl[i]!=null);}
if(typeof canonAlive==='function'&&!canonAlive.spy){var spCA=canonAlive;canonAlive=function(id,y){var r=spCA(id,y);if(r&&spExiled(id)&&S.story.exl[id&&id.id?id.id:id]<=(y==null?curYear():y))return false;return r;};canonAlive.spy=1;canonAlive.ks=spCA.ks;}
if(typeof charMeetable==='function'&&!charMeetable.spy){var spCM=charMeetable;charMeetable=function(c,y){var r=spCM(c,y);if(r&&c&&spExiled(c.id||c))return false;return r;};charMeetable.spy=1;charMeetable.ks=spCM.ks;}
if(typeof promote==='function'&&!promote.spy){var spPr=promote;promote=function(r,why){var b=S&&S.story&&S.story.block&&S.story.block.promo;if(b&&b.until>=curYear()&&(r==='chunin'||r==='jonin'||r==='spjonin')){if(b.logY!==curYear()){b.logY=curYear();log('🏯 The '+cname(b.clan)+' clan elders block your promotion.','bad');}return;}return spPr.apply(this,arguments);};promote.spy=1;}
if(typeof propose==='function'&&!propose.spy){var spPo=propose;propose=function(){var b=S&&S.story&&S.story.block&&S.story.block.marry;if(b&&b.until>=curYear()&&S.partner&&S.partner.clan===b.clan){toast('The '+cname(b.clan)+' clan forbids the match.');return;}return spPo.apply(this,arguments);};propose.spy=1;}
if(typeof continueAs==='function'&&!continueAs.spy){var spCO=continueAs;continueAs=function(){var o=S&&S.story?{exl:JSON.parse(JSON.stringify(S.story.exl||{})),angry:JSON.parse(JSON.stringify(S.story.angry||{}))}:null,prev=S,r=spCO.apply(this,arguments);if(o&&S&&S!==prev&&r!==false){spEnsure();S.story.exl=o.exl;S.story.angry=o.angry;}return r;};continueAs.spy=1;} // the world remembers who you exposed
if(typeof ksYear==='function'&&!ksYear.spy){var spKY=ksYear;ksYear=function(){try{return spKY.apply(this,arguments);}finally{try{spyYear();}catch(e){}}};ksYear.spy=1;window.ksYear=ksYear;} // ageUp calls the bare ksYear()
/* ---- UI: Spy chip + secret block on People rows, family section, story summary ---- */
function spChip(key){if(!spCan())return '';var T=spTarget(key);if(!T)return '';var s=T.rec.sec;if(s&&s.rev)return '';
  return '<button class="chip actchip" data-spy="'+esc(key)+'|spy">🕵️ spy'+(spAgents()?' (agents)':'')+'</button>';}
function spBlockHTML(key){var T=spTarget(key);if(!T||!T.rec.sec||!T.rec.sec.rev)return '';var s=T.rec.sec,d=SPY_K[s.k]||SPY_K.none,h='<div class="spy-sec"><div><b>'+d.i+' Secret:</b> '+esc(s.tx)+'</div>';
  var stt={'':'','new':'Unresolved','kept':'You are keeping quiet','exposed':'Exposed','blackmailed':'Blackmailed','confronted':'Confronted'}[s.st||''];if(stt)h+='<div class="muted" style="font-size:12px">'+stt+'</div>';
  if(s.k!=='none'&&(s.st==='new'||s.st==='kept')){var L={expose:'📢 Expose',blackmail:'💰 Blackmail',confront:'🗣️ Confront',keep:'🤐 Keep quiet'};
    h+='<div style="display:flex;gap:5px;flex-wrap:wrap">'+d.acts.filter(function(a){return !(T.own&&(a==='expose'||a==='blackmail'))&&!(a==='keep'&&s.st==='kept');}).map(function(a){return '<button class="chip actchip" data-spy="'+esc(key)+'|'+a+'">'+L[a]+'</button>';}).join('')+'</div>';}
  return h+'</div>';}
function spInject(h){var re=/data-a="soc" data-g="c\|([^"]+)">💬 Interact<\/button>/g,m,out='',pos=0; // v0.3.0: anchors on the Interact button of each People card
  while((m=re.exec(h))){var key='c:'+m[1],chipEnd=m.index+m[0].length,endCard=h.indexOf('</div></div>',chipEnd);if(endCard<0)continue;
    out+=h.slice(pos,chipEnd)+spChip(key)+h.slice(chipEnd,endCard)+spBlockHTML(key);pos=endCard;re.lastIndex=pos;}
  return out+h.slice(pos);}
function spFamilyHTML(){if(!S||!S.alive)return '';var rows=[];if(S.partner&&S.partner.alive)rows.push(['p',S.partner.name,'partner']);
  (S.family||[]).forEach(function(f){if(f.alive&&f.age>=12)rows.push(['f:'+f.id,f.name,f.role]);});
  rows=rows.filter(function(r){var T=spTarget(r[0]);return T&&(spCan()||(T.rec.sec&&T.rec.sec.rev));});if(!rows.length)return '';
  return '<h3>🕵️ Spy on those close to you</h3>'+rows.map(function(r){return '<div class="card"><b>'+esc(r[1])+'</b> <span class="muted">'+esc(r[2])+'</span><div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:6px">'+spChip(r[0])+'</div>'+spBlockHTML(r[0])+'</div>';}).join('');}
function spStoryCard(){if(!S||!S.story)return '';var n=S.story.n||{},f=[];[['spied','🕵️ spied'],['caught','🚨 caught'],['exposed','📢 exposed'],['blackmailed','💰 blackmailed'],['kept','🤐 kept quiet'],['confronted','🗣️ confronted']].forEach(function(x){if(n[x[0]])f.push(x[1]+' '+n[x[0]]);});
  var an=Object.keys(S.story.angry||{}).filter(function(c){return CLAN[c];}).map(cname),sp=(S.ks&&S.ks.sp?S.ks.sp.length:0);
  if(!f.length&&!an.length)return '';return '<div class="card"><b>📖 Your choices</b><div class="muted" style="font-size:12px;margin-top:4px">'+f.join(' · ')+(sp?' · 🕊️ spared '+sp:'')+(an.length?'<br>😠 Angry clans: '+esc(an.join(', ')):'')+(S.story.queue.length?'<br>⏳ '+S.story.queue.length+' consequence'+(S.story.queue.length>1?'s':'')+' on the way':'')+'</div></div>';}
if(typeof peopleTab==='function'&&!peopleTab.spy){var spPT=peopleTab;peopleTab=function(){var h=spPT.apply(this,arguments);try{spEnsure();h=spInject(h);var fh=spFamilyHTML()+spStoryCard();if(fh)h=h+fh;}catch(e){}return h;};peopleTab.spy=1;}
if(!HEADLESS&&typeof document!=='undefined'&&document.head&&!document.getElementById('spy-css')){var spSt_=document.createElement('style');spSt_.id='spy-css';spSt_.textContent='.spy-sec{margin-top:8px;padding:9px 10px;border:1px solid #7a1626;border-radius:10px;background:#1c0e10;font-size:13px;line-height:1.35}.spy-sec .actchip{min-height:44px}';document.head.appendChild(spSt_);}
if(!HEADLESS&&typeof document!=='undefined'&&document.addEventListener){document.addEventListener('click',function(e){var t=e.target&&e.target.closest?e.target.closest('[data-spy]'):null;if(!t||!S)return;var p=String(t.getAttribute('data-spy')||'').split('|'),a=p.pop(),key=p.join('|');
  if(a==='spy')spSpy(key);else spAct(key,a);save();render();});}
window.SPY={ensure:spEnsure,can:spCan,agents:spAgents,odds:spOdds,target:spTarget,gen:spGen,spy:spSpy,act:spAct,year:spyYear,flag:spFlag,has:spHas,fire:spFire,EV:SPY_EV,COND:SPY_COND,kinds:SPY_K,tab:function(){return peopleTab();},chip:spChip,block:spBlockHTML,card:spStoryCard,queue:spQueue};
