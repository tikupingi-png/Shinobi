/* Years with a master, your own version of the art, and what becomes of your students (src/apprentice.js).
   node -r ./tools/smoke-shim.js tools/smoke-apprentice.js */
'use strict';
const path=require('path'),T=require('./engine-play.js'),FILE=path.join(__dirname,'..','index.html');
const c=T.load(FILE),ev=c.__ev,E=c.ENGINE,G=c.ShinobiLife,A=c.APPR,S=()=>G.state();let n=0;
function ok(x,m){n++;if(!x)throw Error('FAIL: '+m);}
c.SL_EN_MANUAL=true;
const IDS=['tobirama','jiraiya','tsunade','guy','chiyo','onoki','raikage','mei'];
ok(!E.problems().length,'left out: '+E.problems().map(p=>E.say(p)).join('; '));ok(E.list('mentor').length===8,'eight masters');
/* names: no version is called like a jutsu that exists, and no two are the same */
const names=[];E.list('mentor').forEach(m=>['a','b'].forEach(k=>names.push(m.data[k].t)));ok(new Set(names).size===16,'sixteen versions');
names.forEach(x=>ok(!ev(`Object.keys(D.techs).some(function(t){return D.techs[t].n===${JSON.stringify(x)};})`),'a jutsu is called '+x+' already'));
function person(id,age){
  const d=A.get(id).data,cid='char_'+d.who.replace(/^char_/,''),v=ev(`CHAR['${cid}'].village`);
  G.newLife({name:'Rin'+id,sex:'f',clan:'clanless',village:v,by:d.from+3-(age||20)});
  ev(`(function(){S.age=${age||20};S.rank='chunin';S.level=30;natList(S);S.nat=S.nat||{};S.nat.list=['fire','water','wind','earth','lightning'];S.nature='water';Object.keys(S.stats).forEach(function(k){S.stats[k]=60;});S.tp=5;var x=npc('${cid}');x.met=1;x.rel=70;x.mt={how:'test',y:curYear()};modalQ=[];modalOn=false;S.crisis=null;})()`);return cid;}
/* play the scene that is open. want: which effects to look for */
function scene(want,res){
  let g=0,v,seen=[];while((v=E.scene())&&g++<40){ok(v.ch.length,'no choice in '+v.k+' #'+v.n);seen.push(v.x.join(' '));ok(!/undefined|null|NaN|[{}\[\]]/.test(v.x.join(' ')+v.r),'broken text in '+v.k+' #'+v.n+': '+v.x.join(' '));
    const q=c.EPISODE.script(E.moments().by[v.k].d).s[v.n].c,L=v.ch.slice().sort((a,b)=>score(q[b.i])-score(q[a.i]))[0];const r=E.choose(L.i,q[L.i].lose?res||'win':undefined);ok(r.ok,'the choice does nothing in '+v.k);if(r.end)break;}
  ok(!S().en.cur,'the scene ends');return seen.join(' ');
  function score(x){return want.some(w=>x.fx.indexOf(w)>=0)?3:x.fx.some(f=>/^(taken|mastered|failed|own|peer|hidden|pause|leave)/.test(f))?0:x.lose?2:1;}}
const next=()=>ev('S.age++;S.tp=5;S.en.last=null;S.world&&0');
IDS.forEach((id,i)=>{
  const cid=person(id),t='tq_'+A.get(id).data.tech.replace(/^tq_/,''),k=i%2?'b':'a';
  ok(A.block(A.get(id))==='',id+' says no: '+A.block(A.get(id)));ok(!ev(`tcKnown('${t}')`),id+': the technique is known already');
  ok(A.ask(id),id+' can be asked');scene(['taken']);ok(A.now()&&A.now().m===id,id+' took you on');
  ok(!A.go(),id+': one visit a year');
  next();ok(A.stage(A.now())==='one'&&A.go(),id+' first year');scene([]);ok(A.now().st===1,id+' after the first year');
  next();ok(A.go(),id+' second year');scene([]);ok(A.now().st===2&&A.now().a+A.now().b>0,id+' has a direction');
  next();ok(A.go(),id+' trial');scene(['failed'],'lose');ok(A.now().f===1&&A.now().st===2&&!ev(`tcKnown('${t}')`),id+': the trial can go wrong');
  next();ok(A.go(),id+' trial again');scene(['mastered'],'win');ok(A.now().st===3&&ev(`tcKnown('${t}')`),id+': the trial teaches the technique');
  next();ok(A.go(),id+' own version');scene(['own:'+k]);
  const q=S().ap.done[id];ok(!A.now()&&q&&q.own,id+' is finished');const it=c.INVENT.item(q.own);ok(it.name===A.get(id).data[k].t&&S().learned['st_iv_'+it.id],id+': your own version is a jutsu');
  ok(c.INVENT.levels(it).length===3&&ev(`findNode('st_iv_${it.id}').rank`)==='A',id+': it has three levels');ok(/out of what .* taught/.test(ev(`D.techs['tq_iv_${it.id}'].d`)),'the sheet says where it comes from');
  ok(!A.peerReady(id),id+': not yet');for(let y=0;y<4;y++)next();
  if(ev(`canonAlive('${cid}')`)){ok(A.peerReady(id),id+' sends for you');const w=['peer:beat','peer:heir','peer:even'][i%3];ok(A.meet(id),id+' meets you');scene([w],w==='peer:beat'?'win':'lose');ok(S().ap.done[id].peer,id+': years later');ok(!A.peerReady(id),id+': once');}});
/* the three inventions of a life stay three */
ok(c.INVENT.mine().filter(q=>!q.ap).length===0,'a version of a master’s art is not one of the three');
/* death: you finish it alone */
IDS.forEach(id=>{const cid=person(id);A.ask(id);scene(['taken']);next();ev(`WLEDGER.recordDeath('${cid}',{cause:'test',year:curYear()})`);
  ok(A.stage(A.now())==='alone',id+' is dead');ok(A.go(),id+': alone');scene(['own:a']);const t='tq_'+A.get(id).data.tech.replace(/^tq_/,'');ok(S().ap.done[id].end==='alone'&&ev(`tcKnown('${t}')`),id+': finished alone');});
/* a war between you */
person('chiyo');A.ask('chiyo');scene(['taken']);next();ev(`S.rogue={active:true}`);ok(A.stage(A.now())==='apart','a border between you');
ok(A.go(),'you meet once');scene(['pause']);ok(!A.go()&&A.now().st===0,'it waits');next();ok(A.go(),'again');scene(['hidden']);ok(A.now().sec===1&&A.stage(A.now())==='one','in secret');
next();A.go();scene([]);ok(A.now().st===1,'a lesson in secret counts');ev('S.rogue.active=false');next();A.go();scene([]);ok(!A.now().sec,'and when it’s over, nobody hides');
person('mei');A.ask('mei');scene(['taken']);next();ev(`S.rogue={active:true}`);A.go();scene(['leave']);ok(!A.now()&&S().ap.done.mei.end==='left'&&A.block(A.get('mei')),'you can leave, and that’s final');
/* no: too young, no bond, wrong nature */
person('onoki',20);ev('S.nat.list=["fire"]');ok(/Earth nature/.test(A.block(A.get('onoki'))),'Ōnoki wants earth');person('guy',11);ok(/13/.test(A.block(A.get('guy'))),'too young');
person('guy');ev(`S.npc.char_might_guy.rel=10`);ok(/Bond 45/.test(A.block(A.get('guy'))),'a bond first');
/* an open scene doesn't get lost over New Year */
person('guy');A.ask('guy');scene(['taken']);next();A.go();A.settle();ok(!A.cur()&&!S().en.cur&&A.now().st===1,'New Year ends the open scene');
/* your students */
person('guy',40);ev(`tcS().st=[{name:'Hana Mori',sex:'f',age:16,clan:'clanless',lv:20,bond:50,js:['x'],y:curYear()-5,tal:2}]`);
const act=(x,ref)=>ev(`EPISODE.apply([${JSON.stringify(x)}],{th:{id:'t'},E:ENGINE.state(),P:{P:EPISODE.person('stu:Hana Mori')}},{})`);
ok(ev(`EPISODE.person('stu:Hana Mori').sex`)==='f','a student is a person');act('pupil:P own');ok(S().tc.st[0].own,'her own trick');act('tie:P+5');ok(S().tc.st[0].bond===55,'the bond');
act('pupil:P left');ok(!S().tc.st.length&&A.grads()[0].left,'she goes');const a0=A.grads()[0].age;ev('tcStYear()');ok(A.grads()[0].age===a0+1,'and gets older');act('pupil:P won');act('pupil:P line');ok(A.grads()[0].duel==='won'&&A.grads()[0].pupil,'she beats you and teaches');
ok(/Hana Mori/.test(A.html()),'the People tab tells it');
/* an old save without the new fields */
ev(`tcS().grad.push({name:'Old Save',y:curYear()-3,lv:40,cid:null});tcStYear()`);ok(A.grads()[1].age===27,'a graduate from an old save');
/* heirs */
ev(`tcS().st=[{name:'Ken Ishida',sex:'m',age:14,clan:'clanless',lv:30,bond:50,js:[],y:curYear(),tal:2}];APPR.make({m:'guy',y0:curYear()-5,a:1,b:0},'a');S.tp=5;`);const own=c.INVENT.made().slice(-1)[0];
ev(`TC.st.teach(0,'st_iv_${own.id}')`);ok(own.to.some(t=>t.n==='Ken Ishida'),'a student has learned it from you');
ev(`S.kids=[{id:'k1',name:'Aya',sex:'f',age:14,alive:true,blood:{},eligible:{},destiny:{},traits:[],talents:[],stats:JSON.parse(JSON.stringify(S.stats)),rel:60,jutsu:[]}];S.alive=false;continueAs('k1','clanless')`);
ok(S().name==='Aya'&&A.old().some(g=>g.name==='Ken Ishida'&&g.by),'the child knows the student');ok(!S().learned['st_iv_'+own.id],'and can’t do it yet');ok(E.test('gives.x'),'but can get it');
ev(`EPISODE.apply(['pupil:P show'],{th:{id:'t'},E:ENGINE.state(),P:{P:EPISODE.person('stu:Ken Ishida')}},{})`);ok(S().learned['st_iv_'+own.id],'from him');
/* lives nobody watches */
c.SL_EN_MANUAL=false;let some=0;for(let i=0;i<14;i++){G.newLife({name:'Q'+i,sex:i%2?'f':'m',clan:'clanless',village:['village_konoha','village_suna','village_iwa','village_kumo'][i%4],by:26+i*2});for(let y=0;y<60&&S().alive;y++){ev('ageUp();modalQ=[]');if(S().age===16)ev(`ENGINE.list('mentor').forEach(function(m){var d='char_'+m.data.who.replace(/^char_/,'');if(CHAR[d].village===S.village&&canonAlive(d)){var x=npc(d);x.met=1;x.rel=70;x.mt={how:'t',y:1};}})`);}if(S().ap&&(S().ap.now||Object.keys(S().ap.done).length))some++;}
ok(some>0,'somebody finds a master without you');JSON.stringify(S());
console.log('smoke-apprentice OK: '+n+' checks, '+some+' of 14 unwatched lives had a master');
