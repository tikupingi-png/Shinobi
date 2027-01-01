/* ---------- legend.js: S-rank jutsu are few and chosen ----------
   One place as a jōnin, a second one when people know your name, three as Kage or legend. LEGEND.filled() says what fills them.
   counts(n): does this jutsu need a place? Not: what an eye, a beast, a blade or a mode gives by itself.
   A family is one place: all nodes of the same jutsu, the whole Flying Thunder God, a step of a path with everything folded into it, an S-rank jutsu and what builds on it.
   Two ways: a story of its own (kind 'legend', texts in legend-scenes.js: why, who, price, test, after; one chapter a year), or, for all others,
   two lessons in two different years (learnways.js), and more is asked of you. A place is taken when you choose, not when you can do it.
   S.few = {now:{n:node, en:story or null, st:chapter, y0, y, f:failed}, top:most places you ever had, gone:{family:year}, l:chapters left out} */
var LEGEND=(function(){
  var E=ENGINE,EP=EPISODE,STAGE=['why','who','price','test','after'],POWER=1.5,WAIT=1;
  function mem(){if(!S.few||typeof S.few!=='object')S.few={};if(!S.few.gone)S.few.gone={};return S.few;}
  function tid(n){return (n.technique_ids||[])[0];}
  function cap(s){return s.charAt(0).toUpperCase()+s.slice(1);}
  function now(){return S&&S.few&&S.few.now||null;}

  /* ==== what needs a place, and which one ==== */
  function counts(n){
    if(!n||n.rank!=='S'||n.type!=='technique'||n.sw||n.md||n.bj||n.en||(n.branch||'').indexOf('mangekyo')===0||n.branch==='jin'||n.branch==='tenseigan'||/(mode_sage|sage_mode)$/.test(tid(n)||'')||n.id==='st_hyuga_perfect_sight'&&S&&hasKG('kg_tenseigan'))return false;
    if(n.rg)return !(typeof RG_GATE!=='undefined'&&/jn/.test(RG_GATE[n.id]||''));
    return !(n.requirements&&((n.requirements.kekkei_genkai||[]).concat(n.requirements.kg||[]).some(function(k){return /mangekyo|rinne|tenseigan/.test(k);})));}
  var STORY=null;
  function stories(){if(!STORY||STORY.n!==E.list('legend').length){STORY={n:E.list('legend').length,t:{}};E.list('legend').forEach(function(en){en.data.techs.forEach(function(t){STORY.t[E.tech(t)]=en;});});}return STORY.t;}
  function story(n){var en=n&&stories()[lead(tid(n))];return en&&mine(en)?en:null;}
  function lead(t){var f=PATHS.FOLD[t];return f&&S&&playerClans(S).indexOf(f.cl)>=0?f.s.t:t;} // a jutsu folded into a step is the step
  function fam(n){
    var t=lead(tid(n)),en=stories()[t],g=n.sg||(SG_BY_TECH[t]||{}).sg;if(en)return 'st:'+en.id;if(n.rg)return 'rg';if(g)return 'sg:'+g;
    var up=(n.requires||[]).map(function(i){return findNode(i)||OPEN_BY_ID[i];}).filter(counts)[0];return up&&up!==n?fam(up):t;} // the next step of the same art
  var FC=null;
  function held(){ // {family: node} of everything that fills a place
    var K=Object.keys(S.learned||{});if(FC&&FC.s===S&&FC.l===S.learned&&FC.k===K.length+'|'+Object.keys(S.kg||{}).length)return FC.o;var o={};
    K.forEach(function(id){var n=S.learned[id]&&findNode(id);if(!counts(n))return;var f=fam(n),q=o[f];if(!q||tid(n)===lead(tid(n))&&tid(q)!==lead(tid(q)))o[f]=n;});
    FC={s:S,l:S.learned,k:K.length+'|'+Object.keys(S.kg||{}).length,o:o};return o;}
  function has(n){return !!held()[fam(n)];}
  function filled(){var o=held();return Object.keys(o).map(function(f){return {f:f,n:o[f]};});}
  function wild(){return !!(S.rogue&&S.rogue.active&&S.level>=50);}
  function rep(){return Math.abs(S.rep||0);}
  var AT=[{},{age:26,rep:300},{age:34,rep:700}];
  function reach(){
    var a=S.age,r=rep();if(S.rank==='kage')return 3;if((RANK_IDX[S.rank]||0)<RANK_IDX.jonin&&!wild())return 0;
    return a>=AT[2].age&&r>=AT[2].rep?3:a>=AT[1].age&&r>=AT[1].rep?2:1;}
  function places(){var q=mem(),n=reach();if(!(q.top>=n))q.top=n;return q.top;} // whoever steps down doesn't forget anything
  function free(){var p=now();return places()-filled().length-(p&&p.st<4&&!S.learned[p.n]?1:0);}
  function toward(i){ // what the next place asks for, in words
    if(i===0)return 'when you’re a jōnin';var q=AT[i],L=[];if(places()<1)L.push('as a jōnin');if(S.age<q.age)L.push('from age '+q.age);if(rep()<q.rep)L.push('with reputation '+q.rep+' (now '+Math.round(rep())+')');
    return (i===1?'when people know your name beyond '+(S.village==='village_none'?'the camp':vname(S.village).replace(/gakure$/,''))+': ':'as a legend: ')+(L.join(', ')||'next year')+'. Or as Kage';}
  function room(){return places()>2?'You have three S-rank jutsu, and nobody has more places than that':'No place free. The next one comes '+toward(places());}
  function name(n){var iv=n.iv;return iv?iv.name:LW.nice(n);}

  /* ==== why not ==== */
  function lock(n){ // '' : there's room for it
    var p=now(),f=fam(n);if(p&&p.n===n.id)return '';if(mem().gone[f])return 'You let go of this one in year '+mem().gone[f];
    if(places()<1)return 'Your first S-rank jutsu comes '+toward(0);if(p)return 'One at a time. You’re busy with '+name(findNode(p.n)||{technique_ids:[]});return free()<1?room():'';}
  function kgOf(n){var r=n.requirements||{};return (r.kekkei_genkai||[]).concat(r.kg||[]).filter(function(k){return !hasKG(k);})[0];}
  function base(n,en){ // what you have to be able to do before the story begins
    var k=kgOf(n),r;if(k)return 'Needs '+(D.kgs[k]?D.kgs[k].name:k);if(S.level<JUTSU_GATE.S)return 'From level '+JUTSU_GATE.S+' (you’re at '+S.level+')';
    r=PATHS.why(n)||mtBlock(n)||natGate(n)||(n.rg||!n.open?(n.requires||[]).filter(function(i){return !S.learned[i];}).map(function(i){return 'Learn '+(findNode(i)||{}).name+' first';})[0]:'');if(r)return r;
    if(en&&en.data.when&&!E.test(en.data.when))return cap(en.data.lack||E.lacks(en.data.when).join(', '));return '';}
  function tough(n){ // all others: no story, but not for everybody either
    var st=pracStat(n);return S.age<18?'Not before you’re 18':S.level<45?'From level 45 (you’re at '+S.level+')':S.stats[st]<65?STAT_LABEL[st]+' 65 first (now '+Math.round(S.stats[st])+')':'';}
  function why(n){var en=story(n);return en?base(n,en)||lock(n):lock(n)||tough(n);}
  function plain(n){return !story(n)&&!n.iv&&!n.tc&&!LW.strong(n);} // nobody has to show you this one (a bigger Rasengan): you choose it and work on it for a year
  function bar(n){ // may it be chosen? Who could show it is another question: that comes with the lessons
    if(story(n))return why(n);var m=base(n)||why(n);if(m)return m;if(plain(n)||n.nk||!n.open&&!n.tc)return nodeBlock(n)||'';
    m=famMissing(n)[0]||(n.requires||[]).filter(function(i){return !S.learned[i];}).map(findNode)[0];return m?'Learn '+m.name+' first':'';}
  var _nb=nodeBlock;nodeBlock=function(n){
    if(!n||n.rank!=='S'||!S||S.learned[n.id]||!counts(n)||has(n)||n.pf||n.pfo&&PATHS.FOLD[tid(n)]&&lead(tid(n))!==tid(n))return _nb.apply(this,arguments);
    var p=now(),w;if(p&&p.n===n.id&&p.en)return 'You’re in the middle of it';if(story(n))return why(n)||null;w=_nb.apply(this,arguments);return w||why(n)||null;};
  var _tq=tqBlock;tqBlock=function(n){var r=_tq.apply(this,arguments);return r||(n&&S&&!S.learned[n.id]&&counts(n)&&!has(n)?why(n)||null:r);};
  var _bo=tcBlockOf;tcBlockOf=function(cid,t){
    var b=_bo.apply(this,arguments),n=b?null:tcTarget(t);if(b||!n||!counts(n)||S.learned[n.id]||has(n))return b;
    return why(n)||(story(n)?'a story of its own. Look under “S-rank” in the tree':b);};
  var _cb=tcCopyBlock;tcCopyBlock=function(t){ // scrolls somebody left you wait until you choose them
    var r=_cb.apply(this,arguments),n=r?null:tcTarget(t),p=now();if(r||!n||!counts(n)||has(n))return r;return p&&p.n===n.id&&!p.en&&p.st>0?r:'an S-rank jutsu has to be chosen';};
  var _cp=tcCopyable;tcCopyable=function(t){var T=D.techs[t];return !(T&&T.r==='S')&&_cp.apply(this,arguments);}; // you can't steal one of these with a look

  var _gr=tcGrant;tcGrant=function(t,why,from){ // gifts, archives, what you spied out: you've got it in writing, and it waits until you choose it. A past life may bring its own
    var n=tcTarget(t),p=now();if(!n||!counts(n)||S.learned[n.id]||has(n)||/^New Game\+/.test(why||'')||p&&p.n===n.id&&!p.en&&p.st>0)return _gr.apply(this,arguments);
    var c=tcS();c.inh=c.inh||[];if(!c.inh.some(function(x){return x.t===t;})){c.inh.push({t:t,c:null});log('📜 You’ve got '+D.techs[t].n+' in writing now. An S-rank jutsu has to be chosen, so it waits in your box.','info');}return true;};
  /* ==== choosing ==== */
  function target(en){var t=E.tech(en.data.techs[0]),n=null;en.data.techs.some(function(x){var o=nodeForTech(E.tech(x));if(o&&!o.open){n=o;return true;}return false;});return n||SG_BY_TECH[t]||nodeForTech(t)||tcTarget(t);}
  function mine(en){ // whom this story is for at all: the last step of a path is for those who can walk it, unless it stands in every library
    var t=E.tech(en.data.techs[0]),s=PATHS.BY[t];if(s&&!/^tq_lib_/.test(t)&&playerClans(S).indexOf(s.path.clan)<0)return false;return !en.data.only||E.test(en.data.only);}
  function begin(n){
    if(!S||!S.alive||!n||S.learned[n.id]||has(n)||now()||bar(n))return false;var en=story(n);
    mem().now={n:n.id,en:en?en.id:null,st:0,y0:curYear(),y:null,f:0};if(!en&&(plain(n)||((S.tc||{}).inh||[]).some(function(x){return x.t===tid(n);}))){S.few.now.st=1;S.few.now.y=curYear();} // you've got it in writing: that's the first lesson
    log('✴️ You choose '+name(n)+'. There won’t be many like that.','info');return true;}
  function drop(){var p=now();if(!p||p.st>3)return false;log('✴️ You give up on '+name(findNode(p.n))+'. The place is free again.','info');S.few.now=null;return true;}
  function letGo(f){ // for good: everything that belongs to it
    var h=held()[f];if(!h)return false;Object.keys(S.learned).forEach(function(id){var n=findNode(id);if(n&&counts(n)&&fam(n)===f)delete S.learned[id];});FC=null;
    if(now()&&now().n===h.id)S.few.now=null;mem().gone[f]=curYear();log('✴️ You let go of '+name(h)+'. Your hands still know it for a while. Then they don’t.','info');return true;}
  function paths(n){ // a path you've begun needs a place for its last step: say so before it's gone
    return PATHS.chosen().map(function(id){return PATHS.all[id];}).filter(function(p){var s=p&&p.steps[4],x=s&&findNode(s.node);return x&&counts(x)&&!has(x)&&fam(x)!==fam(n);});}
  function ask(n,then){ // are you sure?
    if(!n||S.learned[n.id])return false;var w=bar(n),en=story(n),P;if(w){toast('Not yet: '+w);return false;}P=paths(n);
    var left=free()-1,warn=P.length>left?P.slice(Math.max(0,left)).map(function(p){return '“'+p.title+'”';}).join(' and '):'';
    queueModal({title:'✴️ '+name(n),tag:'S-rank · a decision',html:'<div id="lg-box">'+(en?'<p>'+esc(en.data.text)+'</p>':D.techs[tid(n)].d?'<p>'+esc(D.techs[tid(n)].d)+'</p>':'')+pips()+
      '<p class="muted">'+(left>0?'After this one you’ve got '+(left===1?'one place':left+' places')+' left.':'This takes your '+(places()>1?'last':'only')+' place.')+' '+(en?'It takes about four years: '+(en.data.who?'you have to find somebody who can do it, ':'')+'it has a price, and the test can go wrong.':plain(n)?'You’ll work on it for a year before it holds.':'It takes two lessons in two different years, and the second one can go wrong.')+'</p>'+
      (warn?'<p class="lg-w">Think of the last step of '+esc(warn)+'. It needs a place as well'+(places()>2?'.':', and the next one comes '+esc(toward(places()))+'.')+'</p>':'')+'</div>',
      choices:[{text:'I’m sure. This one',fn:function(){if(begin(n)){if(en)go();else if(plain(n))return save(),render();else if(then)then();else LW.sheet(n.id);}save();render();}},{text:'Sleep on it'}]});
    return true;}

  /* ==== the story, a chapter a year ==== */
  function cur(){return S&&S.en&&S.en.lg||null;}
  function entry(){var p=now();return p&&p.en?E.get('legend',p.en):null;}
  E.kind('legend',{title:'An S-rank jutsu',icon:'✴️',order:59.7,
    fields:{title:'str!',icon:'str',text:'str!',techs:'list:tech!',who:'str',only:'cond',when:'cond',lack:'str',toll:{t:'fx',d:[]},scenes:'scenes!'},scene:{stage:'enum:why|who|price|test|after!'},
    check:function(en,bad){var L=Array.isArray(en.data.scenes)?en.data.scenes:[];STAGE.forEach(function(st){var Q=L.filter(function(s){return s&&s.stage===st;});if(st==='after'&&!Q.length)return;
        if(!Q.some(function(s){return !s.when&&!s.w&&!s.yr&&!s.a;}))bad('scenes','the chapter “'+st+'” needs a scene that always fits: no when, w, yr or a');
        if(st==='test')Q.forEach(function(s){if(!/;\s*learnt\b/.test(s.b)||!/;\s*flunk\b/.test(s.b))bad('scenes','a test needs a way with “learnt” and one with “flunk”: '+s.id);});});},
    scenes:function(en){return en.data.scenes;},skip:function(){return true;},block:function(){return 'comes when you choose this jutsu';},label:function(m){return m.en.data.title+' · '+({why:'the beginning',who:'somebody who can',price:'the price',test:'the test',after:'afterwards'})[m.d.stage];},
    played:function(m,e,y,half){var c=e.lg;if(!c)return;back(e,c);if(!c.did&&(c.st!=='test'))on();}});
  function back(e,c){e.last=c.b.last;e.kind=c.b.kind;e.mood=c.b.mood;e.lg=null;if(c.b.cur)e.cur=c.b.cur;if(c.b.off)e.off=c.b.off;}
  function on(){var p=now();if(!p)return;p.st++;if(p.st>4||p.st===4&&!has4(p))S.few.now=null;}
  function has4(p){var en=p.en&&E.get('legend',p.en);return !!en&&en.data.scenes.some(function(s){return s.stage==='after';});}
  function grant(n){if(S.learned[n.id])return;if(n.open){S.lib=S.lib||{};S.lib[n.id]=1;}
    if(n.sg){var g=SG_BY_NODE[n.id];S.lib[n.id]=1;(n.requires||[]).forEach(function(r){if(!S.learned[r]){S.lib[r]=1;S.learned[r]=1;}});if(g)try{sgSync();}catch(_){}}
    mtLearn(n.id,{hint:'',free:true});S.prac=S.prac||{};S.prac[n.id]=Math.max(3,S.prac[n.id]||0);S.rep=(S.rep||0)+15;gainXP(260,'an S-rank jutsu');FC=null;}
  function master(){var p=now(),n=p&&findNode(p.n);if(!n||p.st!==3)return '';p.st=4;grant(n);if(!has4(p))S.few.now=null;return '✴️ New: '+name(n);}
  E.effect('learnt',{fn:function(){var c=cur();if(!c||c.did)return '';c.did=1;return master();}});
  E.effect('flunk',{fn:function(){var c=cur(),p=now();if(!c||c.did||!p)return '';c.did=1;p.f++;return '✴️ Not this time';}});
  E.condition('flop',{fn:function(){var p=now();return !!p&&p.f>0;},say:function(){return 'after a failed test';}});
  var _hard=E.hard;E.hard=function(){var h=_hard?_hard():0,c=cur(),p=now(),ls=S&&S.en&&S.en.ls,n=ls&&findNode(ls.n);return h+(c&&p?-6*Math.min(4,p.f):0)+(n&&n.rank==='S'&&!n.iv?8:0);}; // whoever has tried before knows where it hurts
  function choice(st,en){
    var y=curYear(),e=E.state(),L=[];E.moments().forEach(function(m){
      var s=m.d,w,at;if(m.kind!=='legend'||m.en.id!==en.id||s.stage!==st||s.a&&(S.age<s.a[0]||S.age>s.a[1])||s.yr&&(y<s.yr[0]||y>s.yr[1]))return;w=E.cast(s);if(!w||s.when&&!E.test(s.when,E.plain(en.id,w)))return;at=e.d[m.k];
      L.push([(at==null?0:200)-(s.when||s.yr?40:0)-(s.w?20:0)-(s.pr||0)+E.roll('lg'+m.k)*10,m.k]);});
    return L.length?L.sort(function(a,b){return a[0]-b[0]||(a[1]<b[1]?-1:1);})[0][1]:null;}
  function wait(){var p=now();return !p?'':p.y===curYear()?'One chapter a year. Let it settle':S.actions<=0?'No time left this year':S.crisis&&S.crisis.active?'Not now':'';}
  function go(){ // the next chapter
    var p=now(),en=entry(),w,k,e;if(!en)return false;w=wait();if(w){toast(w+'.');return false;}if(cur()||S.en&&(S.en.ls||S.en.iv)){toast('You’re in the middle of something.');return false;}
    if(!useAction())return false;p.y=curYear();k=E.manual()&&choice(STAGE[p.st],en);if(!k){quiet(p);save();return true;}
    e=E.state();var c={st:STAGE[p.st],b:{last:e.last==null?null:e.last,kind:e.kind||null,mood:e.mood||null,cur:e.cur||null,off:e.off||null}};e.lg=c;e.cur=null;
    if(!E.start(k)){back(e,c);quiet(p);save();return true;}if(!HEADLESS)E.show();save();return true;}
  function settle(){ // the year is over and the chapter is still open
    var e=S&&S.en,c=e&&e.lg;if(!c)return;e.cur=null;back(e,c);if(c.did)return;if(c.st==='test')now().f++;else on();}

  /* ==== lives nobody plays ==== */
  function quiet(p){
    var en=p.en&&E.get('legend',p.en),n=findNode(p.n);p.y=curYear();if(!n){S.few.now=null;return;}
    if(!en){if(p.st<1)p.st=1;else{log('✴️ The second lesson, and it works.','good');grant(n);S.few.now=null;}return;}
    if(p.st===2)E.run(en.data.toll,E.plain(en.id));if(p.st===3){if(E.roll('lgt'+curYear()+p.n)<.65+.1*p.f)master();else{p.f++;if(E.roll('lgw'+curYear())<.4)injure('a pulled muscle',1,5);}return;}
    if(p.st>=4){S.few.now=null;return;}p.st++;}
  function nodeMove(n){var m=mkMove(tid(n));return !!m&&m.fx.some(function(e){return e.k==='d';});}
  function worth(n){ // the last step of the path first, then what the clan is known for, then the big stories
    var s=PATHS.step(n);return (s&&s.i===4?100:!n.open&&nodeMove(n)?80:story(n)?50:20)+E.roll('lgc'+n.id)*45;}
  function options(){ // every S-rank jutsu this life could choose now
    var L=[],seen={};function put(n){if(!n||seen[n.id]||S.learned[n.id]||!counts(n)||has(n)||seen[fam(n)]||nodeBlock(n))return;seen[n.id]=seen[fam(n)]=1;L.push(n);}
    E.list('legend').forEach(function(en){if(mine(en))put(target(en));});clanNodes(S.clan).forEach(function(n){if(n.rank==='S'&&(n.open?libOwned(n):nodeVisible(n)))put(n);});return L;}
  function auto(){
    var p=now(),L;if(p){if(p.y!==curYear())quiet(p);return;}if(S.level<JUTSU_GATE.S||free()<1||E.roll('lga'+curYear())>.6)return;L=options().filter(function(n){return !FIGHT_END_COST[tid(n)];}); /* nobody pays the Reaper on their own account */if(L.length)begin(L.sort(function(a,b){return worth(b)-worth(a)||(a.id<b.id?-1:1);})[0]);}
  var _ag=ageUp;ageUp=function(){
    try{settle();}catch(x){if(window.SL_DEBUG)throw x;}var a=S&&S.age,r=_ag.apply(this,arguments);
    if(S&&S.alive&&S.age!==a){places();var p=now();if(p&&p.st<4&&(S.learned[p.n]||!findNode(p.n)))S.few.now=null;if(!E.manual())auto();}return r;};
  /* a lesson for one of the others: the first one is only a beginning */
  function first(n,w){ // called by LW.go. true: this is the first of two lessons
    var p=now();if(!p||p.n!==n.id||p.en||w.k==='person'||w.k==='pupil'||w.k==='notes')return false;return p.st<1;}
  function had(n){var p=now();if(p&&p.n===n.id){p.st=1;p.y=curYear();}}
  function gate(n){ // called by LW.go: '' go on, 'ask' it has to be chosen first, otherwise why not
    if(!counts(n)||has(n))return '';var p=now();if(!p||p.n!==n.id)return 'ask';if(p.en)return 'story';return p.st>0&&p.y===curYear()?(plain(n)?'You’re working on it. Next year it holds':'You’ve had your lesson. Next year the second one'):'';}
  var _ln=learn;learn=function(id){
    var n=S&&findNode(id);if(!counts(n)||S.learned[id]||has(n))return _ln.apply(this,arguments);if(!nodeVisible(n)||nodeBlock(n))return false;
    if(!E.manual())return begin(n);var g=gate(n);if(g==='ask')return ask(n);if(g&&plain(n)){toast(g+'.');return false;}return _ln.apply(this,arguments);};
  var _ml=mtLearn;mtLearn=function(id,o){var n=S&&findNode(id);if(o&&o.free||!counts(n)||S.learned[id]||has(n))return _ml.apply(this,arguments);return learn(id);};
  var _ta=tcAsk;tcAsk=function(cid,t){
    var n=S&&CHAR[cid]&&D.techs[t]&&tcTarget(t);if(E.manual()&&counts(n)&&!S.learned[n.id]&&!has(n)&&gate(n)==='ask'){var w=tcCanTeach(cid)||tcBlockOf(cid,t);if(!w)return ask(n,function(){tcAsk(cid,t);});}return _ta.apply(this,arguments);};

  TC.block=tcBlockOf;TC.ask=tcAsk;

  /* ==== in the fight: whoever has few of them has practised them more ==== */
  function might(){return 1+(POWER-1)*Math.min(1,3/Math.max(1,filled().length));} // lives from before this rule may have ten of them: then there's less practice for each
  var _pf=playerFighter;playerFighter=function(){
    var f=_pf.apply(this,arguments);if(POWER===1)return f;f.moves.forEach(function(m){
      if(m.rank!=='S'||!m.tid)return;var n=nodeOf(m.tid);if(!n||!counts(n))return;m.lg=1;boost(m);});return f;};
  function nodeOf(t){var o=held(),r=null;Object.keys(S.learned).some(function(id){var n=findNode(id);if(n&&n.rank==='S'&&tid(n)===t){r=n;return true;}return false;});return r&&o[fam(r)]?r:null;}
  function boost(m){if(typeof m.fx==='function')return;var K=might();m.fx=m.fx.map(function(e){var q=Object.assign({},e);if(e.k==='d'&&e.p)q.p=Math.round(e.p*K);else if((e.k==='s'||e.k==='h')&&e.v){q.v=e.k==='h'?Math.max(e.v,Math.min(75,Math.round(e.v*K))):Math.round(e.v*K);}return q;});m.cd=Math.max(2,(m.cd||0)-WAIT);}

  /* somebody hands you one of these: it has to be chosen first. true: not like this */
  function stop(n){if(!n||S.learned[n.id]||!counts(n)||has(n))return false;if(E.manual())LW.sheet(n.id);return true;}

  /* ==== the screen ==== */
  function pips(){
    var F=filled(),p=now(),P=places(),h='';for(var i=0;i<3;i++){var q=F[i],busy=!q&&p&&!S.learned[p.n]&&i===F.length;
      h+='<div class="lg-p'+(q?' on':busy?' half':i<P?' free':'')+'"><i>'+(q?'✴️':busy?'⏳':i<P?'○':'🔒')+'</i><span>'+(q?'<b>'+esc(name(q.n))+'</b>':busy?'<b>'+esc(name(findNode(p.n)))+'</b><small>you’re working on it</small>':i<P?'<b>Free</b>':'<small>'+esc(cap(toward(i)))+'</small>')+'</span>'+(q&&UI.go?'<button type="button" class="stbtn sm" data-l="'+esc(q.f)+'">'+(UI.sure===q.f?'Really? For good':'Let go')+'</button>':'')+'</div>';}
    F.slice(3).forEach(function(q){h+='<div class="lg-p on"><i>✴️</i><span><b>'+esc(name(q.n))+'</b><small>one more than anybody should have</small></span></div>';});return h;}
  var UI={},CH=['The beginning','Somebody who can do it','The price','The test','Afterwards'];
  function nowHTML(){
    var p=now(),en=entry(),n=p&&findNode(p.n),w;if(!n)return '';w=wait();
    if(!en&&plain(n))return '<div class="pa-card mine"><b>'+esc(name(n))+'</b><small>'+(w?'You’re working on it. Next year it holds':'A year of work. Now it holds')+'</small>'+(w?'':'<div class="iv-r"><button type="button" class="stbtn pri" data-i="learn">You can do it</button></div>')+quit()+'</div>';
    if(!en)return '<div class="pa-card mine"><b>'+esc(name(n))+'</b><small>'+(p.st?'One lesson done. The second one is the difficult one':'Two lessons in two different years. The first one is still to come')+'</small><div class="iv-r"><button type="button" class="stbtn pri" data-i="ways">Who can show you</button></div>'+quit()+'</div>';
    return '<div class="pa-card mine"><b>'+esc((en.data.icon||'✴️')+' '+en.data.title)+'</b><small>'+esc(name(n))+' · since year '+p.y0+(p.f?' · failed '+(p.f===1?'once':p.f===2?'twice':p.f+' times'):'')+'</small><div class="lg-c">'+CH.slice(0,has4(p)?5:4).map(function(x,i){return '<span class="'+(i<p.st?'ok':i===p.st?'now':'')+'">'+(i<p.st?'✓ ':'')+x+'</span>';}).join('')+'</div>'+
      (cur()?'<button type="button" class="stbtn pri" data-i="on">Go on</button>':'<button type="button" class="stbtn pri" data-i="go"'+(w?' disabled':'')+'>'+(p.st===3&&p.f?'Try again':CH[p.st])+' · 1 ⚡</button>'+(w?'<small>'+esc(w)+'.</small>':''))+(p.st<4?quit():'')+'</div>';}
  function quit(){return '<button type="button" class="stbtn sm" data-i="drop">'+(UI.drop?'Really? What you’ve paid so far is gone':'Give it up')+'</button>';}
  function draw(){
    var h=pips(),p=now(),L=E.list('legend').filter(mine).map(function(en){return [en,target(en)];}).filter(function(q){return q[1]&&!has(q[1])&&(!p||p.n!==q[1].id);}).map(function(q){return q.concat(base(q[1],q[0])||lock(q[1]));});
    if(filled().length)h+='<button type="button" class="stbtn sm" data-i="edit">'+(UI.go?'Leave it as it is':'Make room')+'</button>'+(UI.go?'<p class="muted">What you let go of is gone for this life. A step of a path can go as well; then the path ends one step earlier.</p>':'');
    h+=nowHTML()+'<p class="muted">An S-rank jutsu is one of the few big things in a life. Eyes, tailed beasts and swords with a name don’t need a place, and the rest of an art you’ve chosen doesn’t either. You practise the chosen ones more than anything else: in a fight they’re '+(might()===2?'twice as strong':Math.round((might()-1)*100)+'% stronger')+', and ready again a round sooner.'+(filled().length>3?' You can do '+filled().length+', more than anybody has time for, so each of them gets a smaller share of it.':'')+'</p>';
    if(L.length)h+='<div class="sh-sub">Those with a story of their own</div>'+L.sort(function(a,b){return !!a[2]-!!b[2];}).map(function(q){var en=q[0].data;
      return '<div class="pa-card'+(q[2]?' shut':'')+'"><b>'+esc((en.icon||'✴️')+' '+name(q[1]))+'</b><p>'+esc(en.text)+'</p>'+(en.who?'<small>'+esc(en.who)+'</small>':'')+(q[2]?'<small>Not yet: '+esc(q[2])+'</small>':'<button type="button" class="stbtn pri" data-c="'+esc(q[1].id)+'">Choose it</button>')+'</div>';}).join('');
    return h+'<p class="muted">All others you’ll find in the tree. They need two lessons, level 45 and somebody who shows them to you.</p>';}
  function open(){if(!S||!S.alive||modalOn)return;UI={};queueModal({title:'✴️ S-rank jutsu',html:'<div id="lg-box">'+draw()+'</div>',choices:[{text:'Close'}],bind:bind});}
  function leave(f){modalOn=false;$('modal').classList.remove('on');f();save();if(!modalOn){nextModal();render();}}
  function bind(){
    var b=$('lg-box');if(!b)return;function all(q,f){Array.prototype.forEach.call(b.querySelectorAll(q),function(x){x.onclick=function(){f(x);};});}function again(){b.innerHTML=draw();bind();}
    all('[data-c]',function(x){var id=x.getAttribute('data-c');leave(function(){ask(findNode(id)||OPEN_BY_ID[id]);});});
    all('[data-l]',function(x){var f=x.getAttribute('data-l');if(UI.sure===f){letGo(f);UI={};save();}else UI.sure=f;again();});
    all('[data-i]',function(x){var a=x.getAttribute('data-i');if(a==='go')leave(go);else if(a==='on')leave(function(){E.show();});else if(a==='learn')leave(function(){learn(now().n);});else if(a==='ways')leave(function(){LW.sheet(now().n);});else if(a==='edit'){UI={go:!UI.go};again();}else if(a==='drop'){if(UI.drop){drop();UI={};save();}else UI.drop=1;again();}});}
  function button(){var p=now();return S&&S.alive&&(places()||p)?'<button id="legend" type="button">'+(p&&p.en&&!wait()?'● ':'')+'✴️ S-rank · '+filled().length+' of '+places()+'</button>':'';}
  if(!HEADLESS&&document.addEventListener)document.addEventListener('click',function(e){if(!modalOn&&e.target&&e.target.id==='legend')open();});
  /* the sheet of a jutsu in the tree */
  var _sh=LW.shows,_ht=LW.html;LW.shows=function(n){return !!S&&S.alive&&!!n&&!S.learned[n.id]&&!n.iv&&counts(n)&&!has(n)||_sh(n);};
  LW.html=function(n){
    if(!counts(n)||has(n)||n.iv)return _ht(n);var en=story(n),p=now(),me=p&&p.n===n.id,w=me?'':bar(n),line='<div class="muted lw-n">S-rank: '+filled().length+' of '+places()+' places filled</div>';
    if(en)return '<div class="sh-sub">A story of its own</div><p class="pa-x">'+esc(en.data.text)+'</p>'+(en.data.who?'<div class="muted">'+esc(en.data.who)+'</div>':'')+(n.sg&&(n.requires||[]).some(function(i){return !S.learned[i];})?'<div class="muted">You learn the steps before it along the way.</div>':'')+'<div class="sh-act">'+(me?'<button class="stbtn pri" data-a="lgo">Your story with it</button>':w?'<button class="stbtn" disabled>Not yet</button><span class="muted">'+esc(w)+'</span>':'<button class="stbtn pri" data-a="lgc" data-g="'+esc(n.id)+'">Choose it</button>')+'</div>'+line;
    if(plain(n))return '<div class="sh-act">'+(me?(p.y===curYear()?'<span class="muted">You’re working on it. Next year it holds.</span>':'<button class="stbtn pri" data-a="learn" data-g="'+esc(n.id)+'">✋ Learn</button>'):w?'<button class="stbtn" disabled>Not yet</button><span class="muted">'+esc(w)+'</span>':'<button class="stbtn pri" data-a="lgc" data-g="'+esc(n.id)+'">Choose it</button>')+'</div>'+line;
    var x=me?(p.st?'One lesson done. The second one is the difficult one.':'You’ve chosen it. Two lessons in two different years.'):lock(n)||tough(n)||'You have to choose it first: it takes one of your places.';return '<p class="muted">'+esc(x)+'</p>'+_ht(n)+line;};
  var _tr=treeAction;treeAction=function(a,g){if(a==='lgo')return open();if(a==='lgc')return ask(findNode(g)||OPEN_BY_ID[g]);return _tr.apply(this,arguments);};
  E.source('legend',{title:'S-rank jutsu',cards:function(){
      var p=now(),en=entry(),n=en&&findNode(p.n);if(!E.manual()||!S.alive||!n||cur()||wait())return [];
      return [{i:en.data.icon||'✴️',t:en.data.title,d:['It begins.','You need somebody who can do it.','It has a price.',p.f?'You try it again.':'The test.','And afterwards.'][p.st],b:'Go on',p:62,g:'lg'}];},
    rows:function(){var p=now();return (p?[{k:'legend',id:'now',t:name(findNode(p.n)),s:wait()?'wait':'now',r:wait()||STAGE[p.st]}]:[]).concat(filled().map(function(q){return {k:'legend',id:q.f,t:name(q.n),s:'done',r:'fills a place'};}));}});
  /* for the checks: the story as a scene wants to have it */
  function sample(en,st,t){var n=target(en)||{id:en.data.techs[0]};S.few={gone:{},top:3,now:{n:n.id,en:en.id,st:STAGE.indexOf(st),y0:curYear()-2,y:curYear(),f:t%2}};E.state().lg={st:st,b:{}};}
  return {counts:counts,fam:fam,story:story,target:target,mine:mine,held:held,has:has,filled:filled,places:places,free:free,toward:toward,lock:lock,why:why,bar:bar,base:base,begin:begin,drop:drop,letGo:letGo,ask:ask,go:go,gate:gate,stop:stop,first:first,had:had,now:now,cur:cur,wait:wait,choice:choice,settle:settle,options:options,auto:auto,sample:sample,open:open,draw:draw,button:button,STAGE:STAGE,AT:AT,
    get power(){return POWER;},set power(v){POWER=v;}};
})();
window.LEGEND=LEGEND;
