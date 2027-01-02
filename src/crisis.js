/* ---------- crisis.js (v0.5.186): Historical Event Engine ----------
   A major event freezes the annual clock and runs on its own action clock. While the player follows one route, every other actor keeps
   acting; when the clock runs out (or the event is settled early) the outcome is computed from what actually happened.

   An event is registered with CRISIS.register(def); see crisis-kyuubi.js for a full one.
     def.id, title, village, year, len (ticks), phases [{from,n,x}], clock(t)
     def.check()              null | {run:1} | {title,prevented:text,apply(X)}
     def.actors [{id,n,role,doing(X),look(X)}] (look: whose face is shown, '' for somebody in disguise), def.meters {key:{n,v,good,hide(X)}}
     def.begin(X), def.tick(t,X), def.over(X) (settled early?), def.resolve(X) -> {id,title,text[]}
     def.routes [{id,i,t,place,from,to,why(X),stages:[{x,ch:[choice]}]}]
       route.at: routes with the same `at` are next to each other and cost no travel; '*' is on everybody's way
       stage {who:id|[id,label],when(X),x,ch}; a stage whose when() is false is passed over
     choice {id,t|t(X),why(X),hide(X),stat,dc,fight,ok(X)->text,bad(X)->text,final,excl,free,who}; who = the person it is about: not offered without them
       free: a line of conversation; it costs no time and the talk goes straight on
       talk: a question before the decision: no time, the same moment stays open, and it can be asked once
     def.words {open,aid,aidLog,log,late}: how this event names its own moments
     def.tells village of the CANON_EV headline this event replaces (default def.village), def.fates people whose end is decided here,
     def.news(line,mode): the headline for a life in which nobody played the event
     def.after(X,rec) runs once when it is over
     def.dyn: no fixed year; its own module calls start(id,1), and it may come back in a later year. def.pay scales the reward, def.tag names the opening,
     an actor {sim:1,out:why} is somebody without a record in the books
   State: S.crisis={active:A|null,past:{id:record}}
     A={id,y,t,rng,m,f,st:{actor:{hurt}},prog:{route:n},cur,pts,log,pend,took:{group:choice}}
   All rolls use the event's own saved random state, so reloading cannot reroll a result. */
var CRISIS=(function(){
  'use strict';
  var DEFS={};
  function store(s){s=s||S;if(!s)return null;if(!s.crisis||typeof s.crisis!=='object')s.crisis={};var c=s.crisis;
    if(!c.past||typeof c.past!=='object')c.past={};
    if(c.active&&(typeof c.active!=='object'||!DEFS[c.active.id]))c.active=null;
    return c;}
  function active(){var c=S&&S.crisis&&store(S);return c&&S.alive?c.active||null:null;}
  function manual(){return !HEADLESS||!!window.SL_CRISIS_MANUAL;}
  function call(v,X){return typeof v==='function'?v(X):v;}
  function roll(A){A.rng=(A.rng+0x6D2B79F5)|0;var t=Math.imul(A.rng^A.rng>>>15,1|A.rng);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;}

  /* ---- what the player can bring ---- */
  var SKILL={seal:/\bseal|sealing|barrier|fūin|fuin/i,medic:/medical|mystic palm|heal|mending|life force/i,swift:/flicker|swift|vanish/i,space:/thunder god|raijin/i,sense:/sens(e|ing|ory)|byakugan|mind.?s eye/i,summon:/summon/i,earth:/earth|mud|stone wall/i};
  function skill(k){
    if(!S)return false;
    if(k==='space'&&S.learned&&(S.learned.sg_ftg_core||S.learned.ptq_hiraishin))return true;
    if(k==='sense'&&(hasKG('kg_byakugan')||hasKG('kg_sharingan')||hasKG('kg_kurama_vision')))return true;
    return Object.keys(S.learned||{}).some(function(id){var n=findNode(id);if(!n)return false;
      return SKILL[k].test(n.name||'')||(n.technique_ids||[]).some(function(t){var q=D.techs[t];return q&&(SKILL[k].test(q.n)||(k==='medic'&&q.g==='hea'));});});
  }
  function ctx(def,A){
    var X={A:A,m:A.m,f:A.f,t:A.t,year:A.y,skill:skill,rank:RANK_IDX[S.rank]||0,
      post:function(p){return (S.posts||[]).indexOf(p)>=0;},
      bond:function(id){return S.npc&&S.npc[id]?Number(S.npc[id].rel)||0:0;},
      // up = alive, free and not hurt tonight. Everyone asks this same question.
      up:function(id){return !A.st[id]&&WLEDGER.actorStatus(id).available;},
      alive:function(id){return WLEDGER.actorStatus(id).state!=='dead'&&WLEDGER.actorStatus(id).state!=='unborn';},
      name:function(id){return CHAR[id]?CHAR[id].name:id;},
      add:function(k,d){A.m[k]=clamp(A.m[k]+d,0,100);},
      say:function(text,cls){A.log.push({t:A.t,x:text,c:cls||''});if(A.log.length>60)A.log.shift();},
      roll:function(){return roll(A);},
      knows:function(id){var n=S.npc&&S.npc[id];return !!(n&&n.met&&(n.mt||n.rel>=20));},
      kin:function(id){return (S.family||[]).concat(S.kids||[],S.partner?[S.partner]:[]).some(function(f){return f&&f.charId===id;});},
      // the two ways a famous life can turn here; both are written to the ledger once
      spare:function(id,why){if(!X.alive(id))return;stSave(id);Shock.mark(X,id,false);var L=WLEDGER.ensure(S);L.savedCanon=L.savedCanon||{};
        L.savedCanon['canon_death_'+id.replace(/^char_/,'')]={saved:true,worldLedgerState:'alive_saved',year:A.y,questId:'crisis-'+def.id,npcIds:[id],keepAliveNpcIds:[id],rippleEffect:'',chronicleLog:why||''};},
      die:function(id,cause,killer,killerName){if(!X.alive(id))return;
        WLEDGER.recordDeath(id,{year:A.y,cause:cause,source:'crisis',killer:killer||'unknown',killerName:killerName||'Unknown'});
        Shock.mark(X,id,true);
        if(!A.out&&(X.bond(id)>=40||X.kin(id))){S.happiness=clamp(S.happiness-12,0,100);S.trauma=(S.trauma||0)+15;}},
      hurtActor:function(id,why){if(!X.up(id))return false;A.st[id]={hurt:1,why:why};X.say('🩹 '+why,'bad');return true;},
      kill:function(cause){if(A.out)return;A.slain=cause;}, // the player falls once the scene has been told; Izanagi still gets its say
      wound:function(n){if(A.out)return;S.health=clamp(S.health-n,1,100);},
      pts:function(n){A.pts+=n;},
      relate:function(id,d,mem){if(!A.out&&X.alive(id)){met(id,def);WLEDGER.relate(id,d,mem);}}
    };
    return X;}
  function met(id,def){if(!CHAR[id])return;var n=npc(id);n.met=n.met||1;if(!n.mt||n.mt.how==='your village')n.mt={how:def.met||def.title,y:curYear()};}

  /* ---- lifecycle ---- */
  function plan(id){ // which registered event, if any, belongs to this year of this life. Two in one year: the one marked `first` opens it and starts the other itself
    if(!S||!S.alive||active())return null;
    var past=store().past,y=curYear(),hit=null;
    for(var k in DEFS){var d=DEFS[k];if(id&&k!==id||hit&&!d.first||d.year!==y||past[k]||(d.village!==S.village&&!d.visiting?.()))continue;var c=d.check();if(c)hit={def:d,c:c};}
    return hit;}
  function next(d){ // the events that the one marked `first` still has to start this year: they belong to this life already, although it's not their turn yet
    if(!d||!d.first)return [];var past=store().past;
    return Object.keys(DEFS).map(function(k){return DEFS[k];}).filter(function(x){if(x===d||x.first||x.year!==d.year||past[x.id]||x.village!==S.village&&!x.visiting?.())return false;var c=x.check();return !!(c&&c.run);});}
  function start(id,own){ // own: an event that is called by its own module, not by the calendar (def.dyn)
    var p=own&&DEFS[id]&&DEFS[id].dyn&&S&&S.alive&&!active()?{def:DEFS[id],c:{run:1}}:plan(id);if(!p||(id&&p.def.id!==id))return false;
    var def=p.def,A={id:def.id,y:curYear(),t:0,rng:Math.floor(R()*2147483647)|0,m:{},f:{},st:{},prog:{},took:{},cur:null,pts:0,log:[],pend:null};
    Object.keys(def.meters).forEach(function(k){A.m[k]=def.meters[k].v;});
    var X=ctx(def,A);
    if(p.c.prevented){
      p.c.apply(X);store().past[def.id]={y:A.y,end:'prevented',title:p.c.title,text:[p.c.prevented],pts:0};
      log(p.c.prevented,'good');WLEDGER.recordEvent({type:'crisis',summary:p.c.title+'. '+p.c.prevented,village:def.village,dedupKey:'crisis_'+def.id,meta:{end:'prevented'}},{silent:true});
      if(!HEADLESS)queueModal({title:p.c.title,tag:'Your choices changed history',text:p.c.prevented,choices:[{text:'Continue'}]});
      seat();save();return true;}
    store().active=A;
    var why=own||!window.REASONS?null:REASONS.ask(def); // null: this life has got business there
    if(why&&(!manual()||!why.ways.length))unseen(def,A);
    else if(why){A.ask=1;save();if(!HEADLESS)queueModal(askModal(def,why));}
    else enter(def,A);
    return true;}
  function enter(def,A){
    var X=ctx(def,A);def.begin(X);
    log(def.logStart,'info');
    var mine=window.REASONS&&REASONS.intro(def.id,A.f.came); // came for a reason of their own: another opening
    if(manual()){if(!HEADLESS)queueModal({crIntro:1,title:def.title,tag:def.tag||'Historical crisis · time is frozen',text:mine||def.intro(X),choices:[{text:mine?'Go there':word(def,'open')}]});save();}
    else autoplay();}
  /* somebody without any business there says first why they'd go (crisis-reasons.js) */
  function askModal(def,why){return {crIntro:1,title:def.title,tag:'What’s it got to do with you?',text:why.text,choices:why.ways.map(function(w){return {text:w.t,fn:function(){answer(w.id);}};}).concat([{text:why.stay,fn:function(){answer('');}}])};}
  function answer(id){
    var A=active();if(!A||!A.ask)return false;var def=DEFS[A.id],why=REASONS.ask(def),w=id&&why&&why.ways.filter(function(x){return x.id===id;})[0];
    if(id&&!w)return false;A.ask=null;
    if(!w){REASONS.stay(def.id);unseen(def,A);if(!modalOn&&!HEADLESS)render();return true;}
    A.f.came=id;enter(def,A);if(w.start)w.start(ctx(def,A));save();return true;}
  function unseen(def,A){ // it happens without the player, exactly as if nobody had lifted a finger
    var c=store(),g=0;A.ask=null;A.absent=1;A.out=1;def.begin(ctx(def,A));
    while(c.active===A&&g++<50)tick(def,A);}
  var WORDS={open:'Face the night',aid:'Help where you stand',aidLog:'You help where you stand: carrying the wounded, passing messages, digging.',log:'The night so far',late:'The night was decided before you arrived.'};
  function word(def,k,X){var w=def.words&&def.words[k];return w?call(w,X):WORDS[k];}
  function tick(def,A){ // one step of the internal clock: simultaneous events happen exactly once
    def.tick(A.t,ctx(def,A));A.t++;
    var ph=def.phases.filter(function(p){return p.from===A.t;})[0];
    if(ph&&!def.over(ctx(def,A)))A.log.push({t:A.t,x:'— '+ph.n+' —',c:'ph'});
    if(A.t>=def.len||def.over(ctx(def,A)))finish(def,A);else Shock.flush(A);
    save();}
  function spend(def,A,n){while(n-->0&&store().active===A)tick(def,A);}
  function seat(){if(S.alive&&window.P4&&P4.seatTick)P4.seatTick();} // the succession that waited for the outcome
  function finish(def,A){
    var c=store();if(c.active!==A)return;c.active=null;
    var mine=A.out&&[S.happiness,S.trauma,S.health];
    var X=ctx(def,A),o=def.resolve(X);
    if(A.out){S.happiness=mine[0];S.trauma=mine[1];S.health=mine[2];var hd=REASONS.heard(def.id,o.id);o={id:o.id,title:hd.title,text:[].concat(hd.text)};} // whoever wasn't there only knows what everybody says
    Object.keys(A.st).forEach(function(id){WLEDGER.setStatus(id,'injured',{until:A.y,why:A.st[id].why});});
    var rec={y:A.y,end:o.id,title:o.title,text:o.text,pts:A.pts,routes:Object.keys(A.prog)};if(A.out)rec.out=1;c.past[def.id]=rec;
    if(S.alive&&!A.absent){rec.rw=reward(def,A);}
    o.text.forEach(function(t){log(t,'info');});
    WLEDGER.recordEvent({type:'crisis',summary:o.title+'. '+o.text[0],village:def.village,dedupKey:'crisis_'+def.id+(def.dyn?'_'+A.y:''),meta:{end:o.id,contribution:A.pts}},{silent:true});
    if(!A.out&&window._QUESTS_API&&window._QUESTS_API.ensure){var q=window._QUESTS_API.ensure(S);if(q)q.consequences.push({year:A.y,age:S.age,questId:'crisis-'+def.id,text:o.title});}
    Shock.flush(A);save();
    if(!HEADLESS&&S.alive)queueModal({title:o.title,tag:A.out?'What people say in the morning':'Aftermath',html:aftermathHTML(rec),choices:[{text:'Let the year go on'}]});
    if(def.after&&S.alive&&(!A.absent||A.out))def.after(X,rec);
    if(!A.absent||A.out){seat();save();} // first what happened, then who follows
    if(window.w4After&&A.y===79&&(!A.absent||A.out))w4After(); // the Fourth War waits for its events
  }
  function reward(def,A){ // paid for contribution, not attendance; the past record makes it once per life
    var p=A.pts,r={xp:80+p*45,rep:Math.round(p*1.5),qc:Math.min(12,Math.floor(p/2)),ryo:p*120};
    if(p<=0)r={xp:40,rep:0,qc:0,ryo:0};
    if(def.pay)Object.keys(r).forEach(function(k){r[k]=Math.round(r[k]*def.pay);});
    S.rep=(S.rep||0)+r.rep;S.ryo=(S.ryo||0)+r.ryo;S.qCredits=(S.qCredits||0)+r.qc;
    if(typeof S.villageStanding==='number')S.villageStanding=clamp(S.villageStanding+Math.min(12,p),0,100);
    if(p>=12&&def.honor){S.titles=Array.isArray(S.titles)?S.titles:[];if(S.titles.indexOf(def.honor)<0)S.titles.push(def.honor);r.honor=def.honor;}
    gainXP(r.xp,def.title);return r;}
  function abandon(){ // the player died mid-event: the world still finishes the night without them
    var c=S&&store(),A=c&&c.active;if(!A)return;A.pend=null;A.absent=1;var def=DEFS[A.id],g=0;
    while(c.active===A&&g++<50)tick(def,A);}

  /* ---- routes ---- */
  function travel(A,r){
    var c=A.cur&&DEFS[A.id].routes.filter(function(x){return x.id===A.cur;})[0];
    return c&&c!==r&&!(r.at&&(r.at===c.at||r.at==='*'))&&!(skill('swift')||skill('space'))?1:0;}
  function at(A,r,X){var i=A.prog[r.id]||0;while(i<r.stages.length&&r.stages[i].when&&!r.stages[i].when(X))i++;return i;} // the stage that is really next
  function routes(){
    var A=active();if(!A)return [];var def=DEFS[A.id],X=ctx(def,A);
    return def.routes.filter(r=>!r.family||r.family(X)).map(function(r){
      var i=at(A,r,X),done=i>=r.stages.length,why='',tr=travel(A,r),st='open';
      if(done){st='done';why=A.prog[r.id]?'You have done what you could here.':'There is nobody here any more.';}
      else if(A.t+tr>=r.to){st='missed';why=A.t<r.to?'You could not get there in time.':'Too late. This moment has passed.';}
      else if(A.t<r.from){st='later';why='From '+def.clock(r.from)+'.';}
      else {var hold=def.hold&&def.hold(X);why=hold&&hold!==r.id?'Somebody is standing in your way.':r.why?r.why(X)||'':'';if(why)st='locked';}
      return {r:r,id:r.id,st:st,why:why,stage:i,travel:tr,left:r.to-A.t};});}
  function choices(id){
    var A=active();if(!A)return [];var def=DEFS[A.id],X=ctx(def,A),e=routes().filter(function(x){return x.id===id&&x.st==='open';})[0];if(!e)return [];
    return e.r.stages[e.stage].ch.filter(function(c){return !(c.hide&&c.hide(X))&&(!c.who||X.up(c.who))&&!(c.talk&&A.took['?'+id+'/'+c.id]);}).map(function(c){
      var why=c.excl&&A.took[c.excl]?'You already chose another way.':c.why?c.why(X)||'':'';
      return {c:c,id:c.id,ok:!why,why:why,odds:c.stat?odds(c,X):null};});}
  function odds(c,X){var v=(S.stats[c.stat]||0)*0.6+S.level*0.5;return clamp(0.5+(v-call(c.dc,X))/60,0.08,0.95);}
  function oddsWord(p){return p>=0.8?'very likely':p>=0.6?'likely':p>=0.4?'even odds':p>=0.2?'risky':'desperate';}
  function wait(){var A=active();if(!A||A.pend||A.ask)return false;
    if(A.f.operation)return choose('battleline','hold'+A.t).ok;
    var def=DEFS[A.id];A.log.push({t:A.t,x:word(def,'aidLog',ctx(def,A)),c:'you'});
    A.aid=(A.aid||0)+1;if(A.aid<=2)A.pts++;tick(def,A);return true;}
  function choose(rid,cid,result){ // result: only for tests and headless callers that decide a fight or a roll themselves
    var A=active();if(!A||A.pend)return {ok:false,reason:'Finish the fight first.'};
    if(A.ask)return {ok:false,reason:'First you’ve got to know why you’re going there.'};
    var def=DEFS[A.id],e=routes().filter(function(x){return x.id===rid;})[0];
    if(!e||e.st!=='open')return {ok:false,reason:e?e.why:'Unknown objective.'};
    var c=choices(rid).filter(function(x){return x.id===cid;})[0];
    if(!c||!c.ok)return {ok:false,reason:c?c.why:'Unknown choice.'};
    if(e.travel){ // the road there costs time, and the night does not wait
      A.log.push({t:A.t,x:'You run for '+e.r.place+'.',c:'you'});A.cur=rid;spend(def,A,e.travel);
      if(store().active!==A)return {ok:true,over:true,text:word(def,'late')};
      e=routes().filter(function(x){return x.id===rid;})[0];c=choices(rid).filter(function(x){return x.id===cid;})[0];
      if(!e||e.st!=='open'||!c||!c.ok){save();return {ok:true,moved:true,text:'By the time you arrive the situation has changed. '+(e.why||(c&&c.why)||'')};}
    }
    A.cur=rid;
    if(c.c.fight){
      A.pend={r:rid,c:cid};save();
      if(!HEADLESS)return fightNow();
      return settle(result||(roll(A)<fightOdds(call(c.c.fight,ctx(def,A)))?'win':'lose'));}
    var pass=c.odds==null||(result?result==='win':roll(A)<c.odds);
    return apply(def,A,e.r,c.c,pass);}
  function fightOdds(f){return clamp(0.5+(S.level-(f.lv||60))/60,0.05,0.9);}
  function fightNow(){
    var A=active(),p=A&&A.pend;if(!p)return {ok:false};
    var c=findChoice(p),f=call(c.fight,ctx(DEFS[A.id],A)),en=stEnemy(f.name,f.cid||null,f.tier,f.adj||0);en.name=f.name;
    queueModal({combatSpec:{kind:'duel',rank:f.tier,title:f.title,enemy:en,lethal:false,noKS:1,onEnd:function(r){var o=settle(r);if(o.ok&&!A.f.operation)queueResult(o);}}});
    return {ok:true,fight:true};}
  function findChoice(p){var r=DEFS[active().id].routes.filter(function(x){return x.id===p.r;})[0],out=null;
    r.stages.forEach(function(s){s.ch.forEach(function(c){if(c.id===p.c)out=c;});});return out;}
  function settle(res){ // a pending fight is settled once, whatever happened in between
    var A=active();if(!A||!A.pend)return {ok:false};
    var def=DEFS[A.id],p=A.pend,c=findChoice(p),r=def.routes.filter(function(x){return x.id===p.r;})[0];A.pend=null;
    return apply(def,A,r,c,res==='win');}
  function apply(def,A,r,c,pass){
    var X=ctx(def,A),from=at(A,r,X);if(c.excl)A.took[c.excl]=c.id;
    var text=call(pass?c.ok:(c.bad||c.ok),X);
    if(c.talk)A.took['?'+r.id+'/'+c.id]=1;else A.prog[r.id]=c.final?r.stages.length:from+1;
    A.log.push({t:A.t,x:r.i+' '+text,c:'you'});
    var slain=A.slain;if(slain){A.slain=null;die(slain);if(!S.alive)return {ok:true,pass:pass,text:text,r:r.id,route:r.id,over:true};}
    if(c.free||c.talk){Shock.flush(A);save();}else tick(def,A);
    return {ok:true,pass:pass,text:text,free:!!(c.free||c.talk),talk:!!c.talk,r:r.id,route:r.id,over:!!slain||store().active!==A};}
  function autoplay(){ // headless lives: wander through the night with random but legal choices
    var g=0,A=active();
    while(A&&active()===A&&g++<160){
      var open=routes().filter(function(x){return x.st==='open';}),r=open.length&&R()<0.85?pickA(open):null;
      var ch=r?choices(r.id).filter(function(c){return c.ok;}):[];
      if(ch.length)choose(r.id,pickA(ch).id);else wait();
      if(!S.alive)abandon();}}

  /* ---- the dashboard replaces the main screen while the event is active ---- */
  function meterHTML(k,d,v){var c=(d.good?v:100-v)>=60?'var(--good)':(d.good?v:100-v)>=30?'var(--gold)':'var(--bad)';
    return '<div class="cr-m"><span>'+esc(d.n)+'</span><b>'+Math.round(v)+'%</b><div class="tr"><div class="fi" style="width:'+Math.round(v)+'%;background:'+c+'"></div></div></div>';}
  function face(id){var u=null;try{u=window._portraitFor?window._portraitFor(id,curYear()):null;}catch(e){}return u?'<img src="'+esc(u)+'" alt="" loading="lazy">':AVATAR.char(id,{cls:'cr-av',alt:''})||'<i>忍</i>';}
  function actorsHTML(def,A,X){
    return def.actors.filter(function(a){return a.sim||WLEDGER.actorStatus(a.id).exists;}).map(function(a){
      var ws=a.sim?{available:!a.out,reason:a.out}:WLEDGER.actorStatus(a.id),hurt=A.st[a.id],up=!hurt&&ws.available;
      return '<div class="cr-a'+(up?'':' out')+'">'+face(a.look?a.look(X):a.id)+'<div><b>'+esc(call(a.n,X))+'</b><small>'+esc(hurt?hurt.why:up?a.doing(X):ws.reason)+'</small></div></div>';}).join('');}
  function html(){
    var A=active(),def=DEFS[A.id],X=ctx(def,A),ph=def.phases.filter(function(p){return p.from<=A.t;}).pop(),L=routes();
    if(A.f.operation)return FRONT_CAMPAIGN.view(A);
    if(A.ask){var why=REASONS.ask(def)||{text:'',ways:[],stay:'Go home'}; // after a reload the question is still there
      return '<section class="cr" data-crisis="'+esc(A.id)+'" aria-label="Historical crisis"><div class="cr-h"><small>Year '+A.y+' · time is frozen</small><h2>'+esc(def.title)+'</h2></div>'+
        why.text.split('\n\n').map(function(t){return '<p class="cr-p">'+esc(t)+'</p>';}).join('')+'<h3>What’s it got to do with you?</h3>'+
        why.ways.concat([{id:'',t:why.stay}]).map(function(w){return '<button class="btn cr-r" data-cr="why" data-w="'+w.id+'"><div class="grow">'+esc(w.t)+'</div></button>';}).join('')+'</section>';}
    var h='<section class="cr" data-crisis="'+esc(A.id)+'" data-blast="'+(A.f.white!=null?'yes':'no')+'" aria-label="Historical crisis"><div class="cr-h"><small>Year '+A.y+' · time is frozen</small><h2>'+esc(def.title)+'</h2><p><b>'+esc(ph.n)+'</b> · '+esc(ph.x)+'</p>'+
      '<div class="cr-c" role="img" aria-label="'+(def.len-A.t)+' of '+def.len+' moments left">'+Array.from({length:def.len},function(_,i){return '<i class="'+(i<A.t?'on':i===A.t?'now':'')+'"></i>';}).join('')+'</div>'+
      '<small>'+esc(def.clock(A.t))+' · '+(def.len-A.t)+' moment'+(def.len-A.t===1?'':'s')+' left before this is decided</small></div>';
    h+='<div class="cr-ms">'+Object.keys(def.meters).filter(function(k){return !def.meters[k].hide||!def.meters[k].hide(X);}).map(function(k){return meterHTML(k,def.meters[k],A.m[k]);}).join('')+'</div>';
    if(A.pend)h+='<button class="btn pri" data-cr="fight">⚔️ The fight is not over. Go back in</button>';
    else{
      h+='<h3>What will you do?</h3>'+L.filter(function(x){return x.st==='open';}).map(function(x){
        return '<button class="btn cr-r" data-cr="go" data-r="'+x.id+'"><span class="cr-i">'+x.r.i+'</span><div class="grow">'+esc(x.r.t)+(A.cur===x.id?' <span class="chip ok">You are here</span>':'')+'<small>'+esc(x.r.place)+' · '+(1+x.travel)+' moment'+(x.travel?'s, including the road':'')+(x.left<=2?' · closing soon':'')+'</small></div></button>';}).join('')+
        '<button class="btn cr-r" data-cr="wait"><span class="cr-i">🤲</span><div class="grow">'+esc(word(def,'aid',X))+'<small>1 moment · small but useful</small></div></button>';
      var rest=L.filter(function(x){return x.st!=='open'&&!(x.r.secret&&x.st!=='done'&&(x.st==='locked'||x.r.why&&x.r.why(X)));});
      if(rest.length)h+='<details class="card cr-x"><summary>Other objectives ('+rest.length+')</summary>'+rest.map(function(x){return '<div><b>'+x.r.i+' '+esc(x.r.t)+'</b><small>'+esc(x.why)+'</small></div>';}).join('')+'</details>';
    }
    h+='<h3>Meanwhile</h3><div class="cr-as">'+actorsHTML(def,A,X)+'</div>';
    h+='<h3>'+esc(word(def,'log'))+'</h3><div class="cr-l" aria-live="polite">'+A.log.slice().reverse().slice(0,24).map(function(e){return '<p class="'+(e.c||'')+'"><small>'+esc(def.clock(e.t))+'</small> '+esc(e.x)+'</p>';}).join('')+'</div></section>';
    return h;}
  function aftermathHTML(rec){
    var r=rec.rw||{};
    return rec.text.map(function(t){return '<p class="cr-p">'+esc(t)+'</p>';}).join('')+(rec.rw?'<div class="card"><b>Your part in it: '+rec.pts+'</b><div class="muted">+'+r.xp+' XP'+(r.rep?' · +'+r.rep+' reputation':'')+(r.ryo?' · +'+fmt(r.ryo)+' ryō':'')+(r.qc?' · +'+r.qc+' quest credits':'')+(r.honor?' · title: '+esc(r.honor):'')+'</div></div>':'');}
  function queueResult(o){ // the scene goes on here if the person in front of you is not finished with you
    var e=!o.over&&!o.moved&&o.r&&active()?routes().filter(function(x){return x.id===o.r&&x.st==='open';})[0]:null,ch=[{text:e?'Leave it there for now':'Continue'}];
    if(e)ch.unshift({text:'Stay with this',fn:function(){openRoute(o.r);}});
    var m={title:o.moved?'Too late':o.r?route(o.r):'What happens',tag:o.pass===false?'It goes wrong':'',text:o.text,choices:ch};
    if(o.over&&modalOn)modalQ.unshift(m);else queueModal(m);} // your last deed is told before the aftermath
  function route(id){var r=null;Object.keys(DEFS).forEach(function(k){DEFS[k].routes.forEach(function(x){if(x.id===id&&(!r||active()&&active().id===k))r=x;});});return r?r.i+' '+r.t:'What happens';}
  function whoHTML(w){if(!w)return '';var id=Array.isArray(w)?w[0]:w,n=Array.isArray(w)?w[1]:CHAR[id]?CHAR[id].name:'';return '<div class="cr-w">'+face(id)+'<b>'+esc(n)+'</b></div>';}
  function openRoute(id,lead,talk){ // talk: an answer to a question; the scene itself isn't told again
    var A=active(),e=routes().filter(function(x){return x.id===id&&x.st==='open';})[0];if(!A||!e)return;
    var st=e.r.stages[e.stage],X=ctx(DEFS[A.id],A);
    var ch=choices(id).map(function(c){
      return {text:(c.ok?'':'🔒 ')+call(c.c.t,X)+(c.ok?(c.odds!=null?' ('+oddsWord(c.odds)+')':c.c.fight?' (fight)':''):' · '+c.why)+(c.ok&&(c.c.excl||c.c.final)?' · cannot be undone':''),
        fn:function(){if(!c.ok){toast(c.why);openRoute(id);return;}var o=choose(id,c.id);if(!o.ok)return toast(o.reason);if(o.fight)return;
          if(o.free&&routes().some(function(x){return x.id===id&&x.st==='open';}))openRoute(id,o.text,o.talk);else queueResult(o);}};});
    ch.push({text:lead?'← Break off':'← Decide otherwise'});
    queueModal({title:e.r.i+' '+e.r.t,tag:e.r.place+(e.travel?' · the road costs 1 moment':''),html:whoHTML(call(st.who,X)),text:talk?lead:(lead?lead+'\n\n':'')+call(st.x,X),choices:ch});}

  /* ---- world chronicle: what the world remembers, beside the personal life log ---- */
  var CHRON={crisis:'⛩️',death:'🕯️',canon_death_averted:'✨',war_massacre:'🔥',territory_claim:'🗺️',defection:'🩸',amnesty:'🕊️',treaty:'📜',leadership:'🏛️',worldchange:'🌍'};
  function chronicle(){
    var L=WLEDGER.eventsFor({}).filter(function(e){return CHRON[e.type]&&e.summary;}).slice().sort(function(a,b){return b.year-a.year||b.seq-a.seq;}).slice(0,120),y=null;
    var h=L.map(function(e){var hd=e.year!==y?'<h3>Year '+esc(e.year)+'</h3>':'';y=e.year;return hd+'<div class="card">'+CHRON[e.type]+' '+esc(e.summary)+'</div>';}).join('');
    queueModal({title:'📖 World chronicle',html:h||'<div class="muted">Nothing the world will remember has happened in this life yet.</div>',choices:[{text:'Close'}]});}

  /* ---- wiring ---- */
  function onClick(e){
    var t=e.target&&e.target.closest?e.target.closest('[data-cr]'):null;
    if(t&&active()&&!modalOn){var a=t.getAttribute('data-cr');
      if(a==='order'&&active().f.operation){
        var o=choose('battleline',t.getAttribute('data-order'));
        if(!o.ok)toast(o.reason);
        else if(!o.fight&&!o.over)render();
      }else if(a==='go')openRoute(t.getAttribute('data-r'));else if(a==='wait'){wait();render();}else if(a==='fight')fightNow();else if(a==='why'){answer(t.getAttribute('data-w'));render();}
      e.stopPropagation();return;}
  }
  var SAFE='#modal,#create,#m-close,#mn-x,#m-new,#m-tree,#m-grave,#m-jgal,#m-auto,#m-chron,#m-slots,#shindai-appearance-entry,#jgal,dialog,.cr-x,[data-cr]';
  function guard(e){ // everything that belongs to ordinary years waits until the event is over
    if(!active()||!e.target||!e.target.closest)return;
    if(e.target.closest(SAFE)||e.target.id==='menu'||e.target.closest('#menu-btn'))return;
    if(e.target.closest('button,[data-a],a,canvas')){e.stopPropagation();e.preventDefault();toast('Not now. The crisis comes first.');}
  }
  function install(){
    /* Every event is told exactly once. While it is still to be played, and once it has been played, its canon headline stays silent
       in the life log and in the "World this year" panel; a life that never plays it gets the headline that fits its own history. */
    function told(fn,mode){return function(y){
      if(!S)return fn.apply(this,arguments);
      if(mode==='log')y=curYear();
      var all=CANON_EV,past=store()?store().past:{},p=y===curYear()?plan():null,now=y===curYear()?next(p?p.def:active()?DEFS[active().id]:null):[],fates={};
      CANON_EV=all.map(function(x){
        for(var k in DEFS){var d=DEFS[k],mine=!d.first&&d.year===x.y&&x.v===(d.tells||d.village);if(!mine)continue;
          if(p&&p.def===d||now.indexOf(d)>=0||past[k]||active()&&active().id===k){d.fates&&d.fates.forEach(function(id){fates[id]=1;});return null;}}
        for(k in DEFS){d=DEFS[k];if(d.news&&d.year===x.y&&x.v===(d.tells||d.village)){var t=d.news(x.t,mode);return t===x.t?x:t?Object.assign({},x,{t:t}):null;}}
        return x;}).filter(Boolean);
      try{var L=fn.apply(this,arguments);}finally{CANON_EV=all;}
      if(!Array.isArray(L))return L;
      var due=y===curYear()&&(p?p.def:active()?DEFS[active().id]:null),seatOf=due&&' of '+vname(due.tells||due.village)+'.';
      return L.filter(function(t){
        if(due&&t.slice(-seatOf.length)===seatOf&&/ becomes the /.test(t))return false; // who sits there afterwards is what the event decides
        for(var id in fates){var c=CHAR[id];if(c&&t.indexOf('🕯️ '+c.name+' ')===0)return false;}
        var m=/^🗡️ (.*) was killed by you\.$/.exec(t);if(!m)return true; // the ledger knows who really did it
        var hit=Object.keys(S.killed||{}).filter(function(id){return CHAR[id]&&CHAR[id].name===m[1];})[0],dth=hit&&WLEDGER.getDeath(hit);
        return !dth||!dth.killer||dth.killer==='player';});};}
    // the ordinary news of the year is dealt with first; after the opening scene the event has the player to itself
    var nm=nextModal;nextModal=function(){
      if(modalQ.length>1&&modalQ[0]&&modalQ[0].crIntro)modalQ.push(modalQ.shift());
      return nm.apply(this,arguments);};
    // a relative whose fate the coming event decides does not die off stage in the same week
    var fd=famDeath;famDeath=function(f){var p=f&&f.charId&&plan();if(p&&[p.def].concat(next(p.def)).some(function(d){return (d.fates||[]).indexOf(f.charId)>=0;}))return;return fd.apply(this,arguments);};
    yearEvents=told(yearEvents,'log');
    worldLines=told(worldLines,'world');
    var au=ageUp;ageUp=function(){
      if(active()){toast('Time is frozen until the crisis is over.');if(!modalOn)render();return;}
      return au.apply(this,arguments);};
    var gates={useAction:useAction,useTrain:useTrain,useRel:useRel};
    useAction=function(){return active()?(toast('Not during the crisis.'),false):gates.useAction.apply(this,arguments);};
    useTrain=function(){return active()?(toast('Not during the crisis.'),false):gates.useTrain.apply(this,arguments);};
    useRel=function(){return active()?(toast('Not during the crisis.'),false):gates.useRel.apply(this,arguments);};
    var dd=die;die=function(){var r=dd.apply(this,arguments);if(S&&!S.alive&&S.crisis&&S.crisis.active)abandon();return r;}; // after it: Izanagi may have stopped this death
    var rn=render;render=function(){
      var m0=HEADLESS||!document.body||!document.body.classList?null:$('main'),at=m0&&document.body.classList.contains('cr-on')?m0.scrollTop:0;
      var r=rn.apply(this,arguments);if(HEADLESS||!S)return r;var on=!!active();
      if(document.body&&document.body.classList)document.body.classList.toggle('cr-on',on);
      if(on){var m=$('main');m.className='';m.innerHTML=html();$('age-btn').innerHTML='⏳<br>'+(DEFS[S.crisis.active.id].len-S.crisis.active.t);m.scrollTop=at;}
      return r;};
    var mn=menu;menu=function(){var r=mn.apply(this,arguments),c=$('m-close');
      if(S&&c&&c.insertAdjacentHTML&&!$('m-chron')){c.insertAdjacentHTML('beforebegin','<button class="btn" id="m-chron">📖 World chronicle</button>');
        var b=$('m-chron');if(b)b.onclick=function(){$('menu').classList.remove('on');chronicle();};}
      return r;};
    var ca=continueAs;continueAs=function(){ // the heir is born into the world the parent changed
      var o=S,r=ca.apply(this,arguments);
      if(r!==false&&S&&S!==o&&o){
        S.crisis={active:null,past:JSON.parse(JSON.stringify((o.crisis&&o.crisis.past)||{}))};Object.keys(S.crisis.past).forEach(function(k){S.crisis.past[k].old=1;}); // old: it was the parent who was there
        S.saved=Object.assign({},o.saved,S.saved);
        if(o.ford)S.ford=JSON.parse(JSON.stringify(o.ford));
        if(o.kawarama)S.kawarama=JSON.parse(JSON.stringify(o.kawarama));
        if(o.itama)S.itama=JSON.parse(JSON.stringify(o.itama));
        if(o.civilwar)S.civilwar=JSON.parse(JSON.stringify(o.civilwar));
        if(o.pact)S.pact=JSON.parse(JSON.stringify(o.pact));
        if(o.warring)S.warring=JSON.parse(JSON.stringify(o.warring));
        if(o.growth)S.growth=JSON.parse(JSON.stringify(o.growth));
        var L=WLEDGER.ensure(S),P=o.ledger||{};
        L.flags=Object.assign({},P.flags,L.flags);L.deaths=Object.assign({},P.deaths,L.deaths);L.deadNames=Object.assign({},P.deadNames,L.deadNames);
        Object.keys(P.status||{}).forEach(function(k){if(P.status[k].lost)L.status[k]=Object.assign({},P.status[k]);});
        if(o.arc&&o.arc.prev){stS();S.arc.prev=Object.assign({},o.arc.prev,S.arc.prev);}
        if(o.bj&&o.bj.st&&S.bj!==o.bj){var b=bjS();b.st=Object.assign({},JSON.parse(JSON.stringify(o.bj.st)),b.st);}
        save();render();}
      return r;};
    try{famAPI.continueAs=continueAs;}catch(e){}
    if(!HEADLESS&&typeof document!=='undefined'&&document.addEventListener){document.addEventListener('click',guard,true);document.addEventListener('click',onClick);}
  }
  // who stands in front of you on this route now, and what is said (also used by the checks)
  function scene(id){var A=active();if(!A)return null;var X=ctx(DEFS[A.id],A),e=routes().filter(function(x){return x.id===id;})[0],st=e&&e.r.stages[e.stage],w=st&&call(st.who,X);
    return st?{who:Array.isArray(w)?w[0]:w||null,text:call(st.x,X)}:null;}
  return {register:function(d){DEFS[d.id]=d;},defs:DEFS,scene:scene,ctx:function(){var A=active();return A?ctx(DEFS[A.id],A):null;},ensure:store,active:active,plan:plan,start:start,answer:answer,routes:routes,choices:choices,choose:choose,wait:wait,
    settle:settle,skill:skill,html:html,chronicle:chronicle,abandon:abandon,autoplay:autoplay,install:install,past:function(id){return S?store().past[id]||null:null;}};
})();
window.CRISIS=CRISIS;
