/* ---------- apprentice.js: years with a master, and what becomes of your own students ----------
   teach.js sells single lessons. This is the long way: you ask one of the great names to take you on, and it takes at least five years.
   One scene a year, always because you went there: ask, one, two, trial (again next year if it goes wrong), own (your version of their art), and years later peer (you surpass them, or take over).
   The master dies: the scene `alone` lets you finish with what is left. Your villages fight or you are on the run: `apart`. Hurt, captive or missing: the year waits.
   Your version is an entry of INVENT (S.iv.made, with ap: the master), so it has three levels, can be taught, and heirs find it in their tree.
   S.ap = {now:{m, st, y0, y, a, b, f, sec, sig}, done:{master:{y, end, own, peer}}, no:{master:year}, old:[graduates of the parent]}. Texts: apprentice-scenes.js, students-scenes.js. */
var APPR=(function(){
  var E=ENGINE,EP=EPISODE,ORDER=['one','two','trial','own'],MAX=2,BOND=45,PEER=4,
    NAMEOF={ask:'you ask',one:'the first year',two:'the second year',trial:'the trial',own:'something of your own',peer:'years later',alone:'alone',apart:'on two sides'};
  function ap(s){s=s||S;if(!s.ap||typeof s.ap!=='object')s.ap={now:null,done:{},no:{}};if(!s.ap.done)s.ap.done={};if(!s.ap.no)s.ap.no={};return s.ap;}
  function get(id){return E.list('mentor').filter(function(x){return x.id===id;})[0]||null;}
  function cid(en){return E.full('person',en.data.who);}
  function now(){return S&&S.ap&&S.ap.now||null;}
  function cur(){return S&&S.en&&S.en.ap||null;}
  function nm(en){return en.data.nm;}
  function state(id){try{var s=WLEDGER.actorStatus(id,S);return tcDead(id)||s&&s.state==='dead'?'dead':s&&!s.available?s.state||'missing':'ok';}catch(x){if(window.SL_DEBUG)throw x;return 'ok';}}
  function foe(id){return !!(S.rogue&&S.rogue.active)||tcHostile(id);}
  function busy(){return cur()||S.en&&(S.en.ls||S.en.iv||S.en.wh||S.en.par||S.en.trs);}

  /* ---- may I ask? '' or the reason ---- */
  function block(en){
    var a=ap(),c=cid(en),y=curYear(),d=en.data,b=tcBond(c),s=state(c);
    if(!S.alive)return 'Your life is over';if(a.done[en.id])return 'You’ve been this way already';if(a.now)return 'One master at a time';
    if(Object.keys(a.done).length>=MAX)return 'Two masters are enough for one life. Now it’s your turn to teach';if(S.canonId===c)return 'That’s you';
    if(s==='dead')return 'Dead';if(s!=='ok')return {captive:'Is being held captive',injured:'Is hurt'}[s]||'Is away';
    if(y<d.from)return 'Takes nobody on yet';if(!isMet(CHAR[c]))return 'You haven’t met yet';if(foe(c))return 'The two of you are on different sides';
    if(S.age<13)return 'Not before you’re 13';if(S.age>45)return 'You’re too set in your ways by now';if((RANK_IDX[S.rank]||0)<RANK_IDX.genin)return 'Only for shinobi with a headband';
    if(d.nature&&natList(S).indexOf(d.nature)<0)return 'Needs '+NAT_NAME[d.nature]+' nature';if(b<BOND&&!tcIsSensei(c)&&!tcFamily(c))return 'Bond '+BOND+' first (now '+Math.round(b)+')';
    if(a.no[en.id]===y)return 'You’ve asked this year. Next year again';return '';}
  /* where you are, and why it doesn't go on right now */
  function stage(p){var en=get(p.m),c=cid(en);return state(c)==='dead'?'alone':foe(c)&&!p.sec?'apart':ORDER[p.st];}
  function wait(p){
    var s=state(cid(get(p.m)));if(s!=='ok'&&s!=='dead')return nm(get(p.m))+' is '+({captive:'being held captive',injured:'hurt'}[s]||'away')+'. The lessons wait';
    if(TRAIN.away())return 'You’re on the road. The lessons wait';
    if(p.y===curYear())return 'That was this year. It has to settle first';if(p.apart===curYear())return 'Not this year. Not while it’s like this';
    return trainLeft()<=0?'No training left this year':'';}
  function peerReady(id){var q=ap().done[id],en=get(id);return !!q&&!!en&&!q.peer&&q.end==='own'&&curYear()-q.y>=PEER&&state(cid(en))==='ok'&&!foe(cid(en));}

  /* ---- the scenes ---- */
  E.kind('mentor',{title:'A master',icon:'🥋',order:59.6,
    fields:{title:'str!',icon:'str',nm:'str!',who:'person!',from:'int!',stat:'stat!',nature:'str',tech:'tech!',text:'str!',a:'any!',b:'any!',scenes:'scenes!'},scene:{stage:'enum:ask|one|two|trial|own|peer|alone!'},
    check:function(en,bad){
      var L=Array.isArray(en.data.scenes)?en.data.scenes:[],NEED={ask:/\btaken\b/,trial:/\bmastered\b[\s\S]*\bfailed\b|\bfailed\b[\s\S]*\bmastered\b/,own:/own:a[\s\S]*own:b|own:b[\s\S]*own:a/,peer:/peer:/,alone:/own:/};
      ['ask','one','two','trial','own','peer','alone'].forEach(function(k){var s=L.filter(function(x){return x&&x.stage===k;})[0];if(!s)bad('scenes','the stage "'+k+'" is missing');else if(NEED[k]&&!NEED[k].test(s.b))bad('scenes','nothing comes of the stage "'+k+'"');});
      ['a','b'].forEach(function(k){var w=en.data[k]||{};if(!w.t||!INVENT.NATURE[w.na]||!INVENT.SHAPE[w.sh]||!INVENT.AIM[w.aim])bad(k,'needs t, na, sh and aim');});},
    scenes:function(en){return en.data.scenes;},skip:function(){return true;},block:function(){return 'comes when you go to your master';},label:function(m){return m.en.data.title+' · '+NAMEOF[m.d.stage];},
    played:function(m,e,y,half){var c=e.ap;if(!c)return;back(e,c);after(c,half);}});
  E.kind('apart',{title:'On two sides',icon:'🚧',order:59.7,fields:{title:'str!',icon:'str',scenes:'scenes!'},scenes:function(en){return en.data.scenes;},skip:function(){return true;},block:function(){return 'comes when a war stands between you and your master';},label:function(){return 'On two sides';},
    played:function(m,e,y,half){var c=e.ap;if(!c)return;back(e,c);after(c,half);}});
  function back(e,c){e.last=c.b.last;e.kind=c.b.kind;e.mood=c.b.mood;e.ap=null;if(c.b.cur)e.cur=c.b.cur;if(c.b.off)e.off=c.b.off;}
  E.role('mentor',function(){var c=cur(),en=c&&get(c.m);return en?[cid(en)].map(function(id){var f=(S.family||[]).filter(function(x){return x.charId===id;})[0];return f?'fam:'+f.id:'npc:'+id;}):[];});
  E.word('master',{fn:function(){var c=cur(),en=c&&get(c.m);return en?nm(en):'your master';}});
  E.word('art',{fn:function(){var c=cur(),en=c&&get(c.m);return en?LW.nice(tcTarget(E.tech(en.data.tech))):'it';}});
  E.word('mine',{fn:function(){var c=cur(),q=c&&ap().done[c.m],i=q&&q.own&&INVENT.item(q.own);return i?i.name:'what you made of it';}});
  E.condition('leans',{args:'word',say:function(a){return 'you went way '+a[0]+' more often';},fn:function(a){var p=now();return !!p&&(a[0]==='a'?p.a>p.b:p.b>=p.a);}});
  E.condition('tried',{args:'int',say:function(){return 'the trial has gone wrong before';},fn:function(a){var p=now();return !!p&&p.f>=+a[0];}});
  E.condition('passed',{args:'word',say:function(){return 'you have passed the trial';},fn:function(){var p=now();return !!p&&!!p.sig;}});
  function fx(name,args,f){E.effect(name,{args:args,fn:function(a){var c=cur();if(!c||c.did&&name!=='way')return '';return f(c,String(a||'').trim())||'';}});}
  fx('way','word',function(c,k){var p=now();if(p&&(k==='a'||k==='b'))p[k]++;});
  fx('taken','',function(c){c.did=1;ap().now={m:c.m,st:0,y0:curYear(),y:curYear(),a:0,b:0,f:0};log('🥋 '+nm(get(c.m))+' took you on as an apprentice.','good');return '🥋 You have a master';});
  fx('mastered','',function(c){c.did=1;return sign(now());});
  fx('failed','',function(c){c.did=1;now().f++;return 'Again next year';});
  fx('own','word',function(c,k){c.did=1;return make(now(),k);});
  fx('peer','word',function(c,k){c.did=1;ap().done[c.m].peer=k;var en=get(c.m);if(k==='beat'){S.rep=(S.rep||0)+15;log('🥋 You surpassed your master, '+nm(en)+'.','good');}
    else if(k==='heir'){S.rep=(S.rep||0)+10;log('🥋 '+nm(en)+' left the art to you. Whoever wants to learn it now comes to you.','good');}});
  fx('hidden','',function(c){c.did=1;now().sec=1;return '🤫 Nobody may see you';});
  fx('pause','',function(c){c.did=1;now().apart=curYear();return 'The lessons wait';});
  fx('leave','',function(c){c.did=1;quit();});
  function sign(p){ // the technique of the master
    if(!p||p.sig)return '';var en=get(p.m),n=tcTarget(E.tech(en.data.tech));p.sig=1;if(!n)return '';
    if(tcKnown(E.tech(en.data.tech))){S.prac=S.prac||{};S.prac[n.id]=Math.min(18,(S.prac[n.id]||0)+8);return '🌀 '+LW.nice(n)+' sits deeper now';}
    S.lib=S.lib||{};if(n.open)S.lib[n.id]=1;grantNode(n);S.learned[n.id]=S.learned[n.id]||1;try{sgSync();}catch(x){if(window.SL_DEBUG)throw x;}
    log('🥋 You passed the trial of '+nm(en)+' and learned '+n.name+'.','good');return '🌀 New: '+LW.nice(n);}
  function make(p,k){ // your own version of it
    if(!p)return '';var en=get(p.m),w=en.data[k==='b'?'b':'a'],na=INVENT.natures().indexOf(w.na)>=0?w.na:'chakra';sign(p);
    var q=INVENT.grow({name:w.t,na:na,sh:w.sh,aim:w.aim,r:S.level>=20?'A':'B',n:Math.max(1,curYear()-p.y0),ap:nm(en)});
    ap().done[p.m]={y:curYear(),y0:p.y0,end:state(cid(en))==='dead'?'alone':'own',own:q.id};ap().now=null;S.rep=(S.rep||0)+6;
    log('🥋 '+q.name+': what '+nm(en)+' taught you, the way only you do it.','good');E.run(['line:master='+S.name+' learned from '+nm(en)+' and made “'+q.name+'” out of it.']);return '🌀 New: '+q.name;}
  function quit(){var p=now();if(!p)return;var en=get(p.m);ap().done[p.m]={y:curYear(),y0:p.y0,end:'left'};ap().now=null;if(state(cid(en))!=='dead')tcAddBond(cid(en),-12);log('🚪 You left your master, '+nm(en)+'.','info');}
  function after(c,half){ // the scene is over: another year of it
    var p=now(),en=get(c.m);if(c.st==='ask'){if(!c.did)ap().no[c.m]=curYear();return;}if(c.st==='peer'){if(!c.did)ap().done[c.m].later=curYear();return;}
    if(!p||c.st==='apart')return;p.y=curYear();if(half)return;if(c.st==='one'||c.st==='two')p.st++;else if(c.st==='trial'&&p.sig)p.st=3;
    S.stats[en.data.stat]=clamp((S.stats[en.data.stat]||0)+2,0,100);if(state(cid(en))==='ok')tcAddBond(cid(en),3);
    if(p.sec&&foe(cid(en))&&E.roll('apx'+curYear()+p.m)<.2){S.rep=Math.max(0,(S.rep||0)-12);log('👀 Somebody saw you with '+nm(en)+'. Reputation −12.','bad');}if(p.sec&&!foe(cid(en)))p.sec=0;}
  function key(id,st){var m=E.moments().filter(function(x){return st==='apart'?x.kind==='apart':x.kind==='mentor'&&x.en.id===id&&x.d.stage===st;})[0];return m&&m.k;}
  function play(id,st){
    var e=E.state(),k=key(id,st),c={m:id,st:st};if(!k)return false;delete e.d[k];
    c.b={last:e.last==null?null:e.last,kind:e.kind||null,mood:e.mood||null,cur:e.cur||null,off:e.off||null};e.ap=c;e.cur=null;if(!E.start(k)){back(e,c);return false;}if(!HEADLESS)E.show();return true;}
  function settle(){ // the year is over and the scene is still open
    var e=S&&S.en,c=e&&e.ap;if(!c)return;e.cur=null;back(e,c);if(c.st==='ask'&&!c.did)return;after(c,!c.did&&c.st!=='one'&&c.st!=='two');}

  /* ---- going there ---- */
  function ask(id){var en=get(id),w=en&&block(en);if(!en||w){if(w)toast(w+'.');return false;}if(busy()){toast('You’re in the middle of something.');return false;}var r=play(id,'ask');save();return r;}
  function go(){var p=now(),w=p&&wait(p);if(!p||w){if(w)toast(w+'.');return false;}if(busy()){toast('You’re in the middle of something.');return false;}if(!useTrain())return false;var r=play(p.m,stage(p));save();return r;}
  function meet(id){if(!peerReady(id)||busy()||ap().done[id].later===curYear())return false;var r=play(id,'peer');save();return r;}

  /* ---- lives nobody plays ---- */
  function quiet(){
    var a=ap(),y=curYear(),p=a.now;
    if(!p){if(E.roll('ap'+y+S.name)>=.08)return;var L=E.list('mentor').filter(function(en){return !block(en);});if(!L.length)return;var en=L[Math.floor(E.roll('apw'+y)*L.length)];a.now={m:en.id,st:0,y0:y,y:y,a:0,b:0,f:0};log('🥋 '+nm(en)+' took you on as an apprentice.','good');return;}
    if(p.y===y)return;var st=stage(p),s=state(cid(get(p.m)));if(st==='apart'||s!=='ok'&&s!=='dead')return;p.y=y;
    if(st==='alone'||st==='own')make(p,E.roll('apk'+y)<.5?'a':'b');else if(st==='trial'){if(E.roll('apt'+y)<.6){sign(p);p.st=3;}else p.f++;}else p.st++;}
  var _ag=ageUp;ageUp=function(){
    try{settle();}catch(x){if(window.SL_DEBUG)throw x;}var a=S&&S.age,was={},r;
    if(S&&S.ap)Object.keys(S.ap.done||{}).forEach(function(id){var en=get(id);if(en&&state(cid(en))!=='dead')was[id]=1;});
    r=_ag.apply(this,arguments);if(!S||!S.alive||S.age===a)return r;
    try{Object.keys(was).forEach(function(id){var en=get(id),q=S.ap.done[id],i=q&&q.own&&INVENT.item(q.own);if(i&&state(cid(en))==='dead')log('🕯️ '+cap(nm(en))+' is dead. '+i.name+' is still there.','info');});if(!E.manual())quiet();}catch(x){if(window.SL_DEBUG)throw x;}return r;};
  function cap(s){return s.charAt(0).toUpperCase()+s.slice(1);}

  /* ==== your own students: they keep a life after the last lesson ==== */
  function list(){return S&&S.tc?tcStS():[];}
  function grads(){return S&&S.tc?(tcStS(),S.tc.grad):[];}
  function old(){return S&&S.ap&&S.ap.old||[];}
  function alive(g){return !g.dead&&(!g.cid||canonAlive(g.cid));}
  function stu(k){return list().concat(grads(),old()).filter(function(g){return g.name===k;})[0]||null;}
  var _ext=EP.EXT.person;EP.EXT.person=function(k,id,mk){
    if(k!=='stu')return _ext?_ext.apply(this,arguments):null;var g=stu(id);if(!g)return null;
    return mk('stu:'+id,{id:g.cid||'stu_'+id,charId:g.cid||null,name:g.name,age:g.age||(g.y0!=null?curYear()-g.y0:25),sex:g.sex||(g.cid&&CHAR[g.cid]?sexOf(CHAR[g.cid]):'m'),alive:alive(g)},'student',{bond:g.bond||40});};
  function role(n,f){E.role(n,function(){return S?f().filter(alive).map(function(g){return 'stu:'+g.name;}):[];});}
  role('student',list);role('changed',function(){return list().filter(function(g){return !g.own&&g.js.length;});});
  role('graduate',grads);role('restless',function(){return list().filter(function(g){return !g.left&&curYear()-g.y>=2;});});
  role('grown',function(){return grads().filter(function(g){return !g.duel&&curYear()-g.y>=3;});});
  role('teaching',function(){return grads().filter(function(g){return !g.pupil&&(g.age||0)>=26;});});
  role('oldstudent',old);
  function of(C,s){var r=C&&C.P&&C.P[s];return r&&/^stu:/.test(r.ref)?stu(r.ref.slice(4)):null;}
  /* pupil:P own|left|won|lost|line|show, and tie:P+5 */
  var WORD={fire:['Ember','Candle'],body:['Elbow','Heel'],chakra:['Thread','Blue Knot'],mind:['Echo','Half Shadow']},END=['Turn','Trick','Answer','Way'];
  E.effect('pupil',{check:function(){return '';},fn:function(a,C){
    var q=String(a).trim().split(' '),g=of(C,q[0]),y=curYear();if(!g)return '';
    if(q[1]==='own'){var K=Object.keys(WORD),k=K[Math.floor(E.roll('pw'+g.name)*K.length)];g.own=g.name.split(' ')[0]+'’s '+WORD[k][Math.floor(E.roll('pv'+g.name)*2)]+' '+END[Math.floor(E.roll('pe'+g.name)*4)];g.lv=(g.lv||10)+3;log('🎓 '+g.name+' made something new out of your lessons: “'+g.own+'”.','good');return '🎓 “'+g.own+'”';}
    if(q[1]==='left'){g.left=y;var i=list().indexOf(g);if(i>=0){list().splice(i,1);g.y0=y-g.age;g.y=y;g.lv+=6;grads().push(g);}log('🎓 '+g.name+' left you for another master.','info');return '';}
    if(q[1]==='won'||q[1]==='lost'){g.duel=q[1];log(q[1]==='won'?'🎓 '+g.name+' beat you, fair and square. You taught '+(sx(g)==='f'?'her':'him')+' that.':'🎓 '+g.name+' still can’t beat you. Not yet.','info');return '';}
    if(q[1]==='line'){g.pupil=nameFor(E.roll('pl'+g.name)<.5?'f':'m');log('🎓 '+g.name+' has a student now: '+g.pupil+'.','good');return '';}
    if(q[1]==='show'){var it=(S.iv&&S.iv.made||[]).filter(function(x){return x.me!==(S.gen||1)&&(x.to||[]).some(function(t){return t.n===g.name;})&&!S.learned['st_iv_'+x.id];})[0];if(!it)return '';S.learned['st_iv_'+it.id]=1;log('🎓 '+g.name+' showed you '+it.name+', the way '+it.by+' did it.','good');return '🌀 New: '+it.name;}
    return '';}});
  function sx(g){return g.sex||(g.cid&&CHAR[g.cid]?sexOf(CHAR[g.cid]):'m');}
  E.effect('tie',{check:function(){return '';},fn:function(a,C){var m=/^(\w+)([+-]\d+)$/.exec(String(a).trim()),g=m&&of(C,m[1]);if(!g)return '';g.bond=clamp((g.bond||40)+ +m[2],0,100);if(g.cid)tcAddBond(g.cid,+m[2]);return g.name.split(' ')[0]+' '+m[2];}});
  E.word('theirs',{fn:function(a,C){var g=C&&of(C,'P');return g&&g.own?'“'+g.own+'”':'it';}});
  E.word('small',{fn:function(a,C){var g=C&&of(C,'P');return g&&g.pupil||'the little one';}});
  E.word('parentart',{fn:function(a,C){var g=C&&of(C,'P'),it=g&&(S.iv&&S.iv.made||[]).filter(function(x){return (x.to||[]).some(function(t){return t.n===g.name;});})[0];return it?it.name:'what I know';}});
  E.condition('gives',{args:'word',say:function(){return 'can show you a jutsu of your family';},fn:function(){return old().some(function(g){return (S.iv&&S.iv.made||[]).some(function(x){return (x.to||[]).some(function(t){return t.n===g.name;})&&!S.learned['st_iv_'+x.id];});});}});
  /* what you teach them is written down with the jutsu, so that an heir can ask them */
  var _teach=tcStTeach;tcStTeach=function(i,nid){var g=tcStGet(i),n=findNode(nid),had=g&&g.js.length,r=_teach.apply(this,arguments);if(g&&n&&n.iv&&g.js.length>had)(n.iv.to=n.iv.to||[]).push({ref:g.cid?'npc:'+g.cid:'stu:'+g.name,cid:g.cid||null,n:g.name,y:curYear()});return r;};
  /* the ones who left: another year for them, too */
  function grow(){grads().forEach(function(g){if(!alive(g)){if(!g.dead){g.dead=curYear();log('🕯️ '+g.name+', who was once your student, is dead.','bad');}return;}if(g.age==null)g.age=24+Math.max(0,curYear()-g.y);else g.age++;if(g.age<45)g.lv=(g.lv||40)+1;else if(!g.cid&&g.age>62&&E.roll('gd'+curYear()+g.name)<.06){g.dead=curYear();log('🕯️ '+g.name+', who was once your student, is dead.','bad');}});}
  var _yr=tcStYear;tcStYear=function(){var r=_yr.apply(this,arguments);if(S&&S.alive)grow();return r;};
  function carry(o,n){ // an heir knows who learned from the parent
    var L=o.tc&&(o.tc.grad||[]).concat(o.tc.st||[])||[],y=curYear(n);ap(n).old=JSON.parse(JSON.stringify(L.concat(o.ap&&o.ap.old||[]).filter(function(g){return !g.dead;}).slice(0,12)));n.ap.old.forEach(function(g){g.by=g.by||o.name;if(g.age==null)g.age=24+Math.max(0,y-g.y);g.y0=y-g.age;delete g.age;});}
  var _co=continueAs;continueAs=function(){var o=S,r=_co.apply(this,arguments);if(r&&S!==o)try{carry(o,S);save();}catch(x){if(window.SL_DEBUG)throw x;}return r;};

  /* ==== the screens ==== */
  function step(p){var L=['one','two','trial','own'];return '<div class="iv-r">'+L.map(function(k,i){return '<span class="chip'+(i<p.st?' ok':'')+'">'+(i<p.st?'✓ ':'')+{one:'First year',two:'Second year',trial:'Trial',own:'Your own'}[k]+'</span>';}).join('')+'</div>';}
  var SAY={one:'The lessons begin.',two:'It goes on.',trial:'The trial.',own:'You’ve got the art. Now make it yours.',alone:'Your master is dead. You can still finish it.',apart:'Your master stands on the other side now.'};
  function html(){ // the card on the People tab
    if(!S||!S.alive)return '';var p=now(),h='';
    if(p){var en=get(p.m);if(!en)return '';var w=wait(p),st=stage(p);h+='<div class="card" id="ap-card"><b>'+(en.data.icon||'🥋')+' Your master: '+esc(CHAR[cid(en)].name)+'</b><div class="muted">'+esc(en.data.title)+' · since year '+p.y0+'</div>'+step(p)+'<p>'+esc(p.f&&st==='trial'?'The trial went wrong. You may try again.':SAY[st])+'</p>'+
      (cur()?'<button class="btn" data-ap="on">Go on</button>':'<button class="btn" data-ap="go"'+(w?' disabled':'')+'>'+(st==='alone'?'Finish it alone':'Go there')+' · 1 🏋</button>')+(w&&!cur()?'<div class="muted">'+esc(w)+'.</div>':'')+' <button class="chip actchip" data-ap="quit">Leave your master</button></div>';}
    var D0=ap().done;Object.keys(D0).forEach(function(id){var en=get(id),q=D0[id],i=q.own&&INVENT.item(q.own);if(!en)return;h+='<div class="card"><b>'+(en.data.icon||'🥋')+' '+esc(CHAR[cid(en)].name)+'</b><div class="muted">'+(q.end==='left'?'You left in year '+q.y+'.':'Your master from year '+q.y0+' to '+q.y+'. '+(i?'Yours: '+esc(i.name)+'.':'')+(q.peer==='beat'?' You surpassed '+(sexOf(CHAR[cid(en)])==='f'?'her':'him')+'.':q.peer==='heir'?' You carry the art on.':''))+'</div>'+(peerReady(id)&&q.later!==curYear()?'<button class="btn" data-ap="peer|'+id+'">Go and see '+esc(nm(en))+'</button>':'')+'</div>';});
    var G=grads();if(G.length)h+='<div class="card"><b>🎓 What became of your students</b>'+G.slice(-8).reverse().map(function(g){return '<div class="muted" style="margin-top:6px"><b>'+esc(g.name)+'</b> '+(alive(g)?(g.left?'left you in year '+g.left:'finished in year '+g.y)+' · level '+g.lv:'is dead')+(g.own?' · made “'+esc(g.own)+'”':'')+(g.duel==='won'?' · beat you':'')+(g.pupil?' · teaches '+esc(g.pupil):'')+'</div>';}).join('')+'</div>';
    var O=old();if(O.length)h+='<div class="card"><b>🎓 They learned from your family</b>'+O.filter(alive).slice(0,6).map(function(g){return '<div class="muted" style="margin-top:6px">'+esc(g.name)+' · from '+esc(g.by)+'</div>';}).join('')+'</div>';
    return h;}
  var _pt=peopleTab;peopleTab=function(){var h=_pt.apply(this,arguments),m=html();return (m?'<h3>🥋 Masters and students</h3>'+m:'')+h;};
  var _tl=tcListHTML;tcListHTML=function(c){
    var h=_tl.apply(this,arguments),en=E.list('mentor').filter(function(x){return cid(x)===c;})[0];if(!en)return h;var p=now(),mine=p&&p.m===en.id,w=mine?'':block(en);
    return '<div class="card"><b>🥋 '+esc(en.data.title)+'</b><p>'+esc(en.data.text)+'</p>'+(mine?'<div class="muted">You’re an apprentice here. Go on from the People tab.</div>':'<button class="btn" data-ap="ask|'+en.id+'"'+(w?' disabled':'')+'>Ask to become an apprentice</button><div class="muted">'+esc(w?w+'.':(/unavailable/.test(tcCanTeach(c)||'')?'On the road at the moment. You’d travel after '+(sexOf(CHAR[c])==='f'?'her':'him')+'. ':'')+'It takes at least five years, one visit a year.')+'</div>')+'</div>'+h;};
  function click(g){var q=g.split('|');
    if(q[0]==='ask')ask(q[1]);else if(q[0]==='go')go();else if(q[0]==='on')E.show();else if(q[0]==='peer')meet(q[1]);
    else if(q[0]==='quit')return queueModal({title:'🚪 Leave your master?',text:'What you’ve learned so far stays with you. But you can’t come back to this master in this life.',choices:[{text:'Leave',fn:function(){if(cur()){S.en.cur=null;back(S.en,cur());}quit();save();render();}},{text:'Stay'}]});
    if(!modalOn)render();}
  if(!HEADLESS&&document.addEventListener)document.addEventListener('click',function(e){var b=e.target&&e.target.closest&&e.target.closest('[data-ap]');if(!b||b.disabled)return;
    if(modalOn){if(!b.closest('#mbox'))return;modalOn=false;$('modal').classList.remove('on');}click(b.getAttribute('data-ap'));});
  E.source('mentor',{title:'Your master',cards:function(){
      if(!E.manual()||!S.alive||S.crisis&&S.crisis.active)return [];var p=now(),L=[],a=ap(),y=curYear();
      if(p){var en=get(p.m);if(en&&(cur()||!wait(p)))L.push({i:en.data.icon||'🥋',t:en.data.title,d:cur()?'You are in the middle of it.':SAY[stage(p)],b:cur()?'Continue':'Go there',p:cur()?93:80,g:'ap|'+(cur()?'on':'go')});return L;}
      Object.keys(a.done).forEach(function(id){if(peerReady(id)&&a.done[id].later!==y)L.push({i:get(id).data.icon||'🥋',t:cap(nm(get(id)))+' sent for you',d:'It’s been '+(y-a.done[id].y)+' years.',b:'Go there',p:77,g:'ap|peer|'+id});});
      if(!L.length&&!cur()){var M=E.list('mentor').filter(function(en){return !block(en)&&!(a.no[en.id]>y-4);}).sort(function(q,r){return tcBond(cid(r))-tcBond(cid(q));})[0];if(M)L.push({i:M.data.icon||'🥋',t:M.data.title,d:M.data.text,b:'Ask',p:61,g:'ap|ask|'+M.id});}return L;},
    rows:function(){var a=ap(),p=a.now;return (p?[{k:'mentor',id:p.m,t:get(p.m).data.title,s:wait(p)?'wait':'now',r:wait(p)||stage(p)}]:[]).concat(Object.keys(a.done).map(function(id){return {k:'mentor',id:id,t:get(id)?get(id).data.title:id,s:'done',r:a.done[id].end+', year '+a.done[id].y};}));}});
  return {state:ap,block:block,get:get,stage:stage,wait:wait,ask:ask,go:go,meet:meet,play:play,quiet:quiet,settle:settle,cur:cur,now:now,html:html,click:click,quit:quit,make:make,sign:sign,peerReady:peerReady,grads:grads,old:old,carry:carry,ORDER:ORDER};
})();
window.APPR=APPR;
