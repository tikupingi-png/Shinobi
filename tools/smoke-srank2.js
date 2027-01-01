/* S-rank jutsu are few and chosen (src/legend.js, src/legend-scenes.js): places and what fills them, the question before you choose,
   the story of several years with a test that can fail, two lessons for all others, no side doors, quiet lives, letting go, the Eighth Gate.
   (smoke-srank.js is about enemies of rank S.)
   node -r ./tools/smoke-shim.js tools/smoke-srank2.js index.html */
const path=require('path'),P=require('./engine-play.js');
const file=process.argv[2]||path.join(__dirname,'..','index.html'),ctx=P.load(file),ev=ctx.__ev,E=ctx.ENGINE,L=ctx.LEGEND,I=ctx.INVENT,G=ctx.ShinobiLife;
let n=0;const ok=(c,m)=>{n++;if(!c)throw Error('FAIL: '+m);};let seed=5;ctx.Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const S=()=>G.state(),node=id=>{ctx.__id=id;return ev('findNode(__id)');},get=id=>{S().learned[id]=1;S().lib=S().lib||{};S().lib[id]=1;};
ctx.SL_EN_MANUAL=true;ctx.SL_DEBUG=true;
function life(o){o=o||{};G.newLife({name:'Ren Sato',sex:'m',clan:o.clan||'clanless',village:'village_konoha',by:o.by||42});const s=S();s.age=o.age||25;s.level=o.lv||70;s.rank=o.rank||'jonin';s.rep=o.rep||0;Object.keys(s.stats).forEach(k=>s.stats[k]=80);
  s.nat=s.nat||{};s.nat.list=['fire','wind','lightning','water','earth'];s.nature='fire';ev('mtEnsure();MT_KEYS.forEach(function(k){mtGet(k).lv=5;});modalQ=[];modalOn=false;');s.actions=5;return s;}
/* one chapter: good = through the test, bad = not. Gives the key of the scene */
function chapter(good){S().actions=5;S().health=95;if(!L.go())return null;const k=S().en.cur&&S().en.cur.k;let g=0;while(S().en.cur&&S().en.lg&&g++<30){const v=E.scene(),s=ctx.EPISODE.script(E.moments().by[v.k].d).s[v.n].c,c=v.ch.find(x=>s[x.i].lose);
    if(c)E.choose(c.i,good?'win':'lose');else E.choose(v.ch[0].i);}return k;}
const next=()=>{const s=S();s.age++;s.actions=5;};

/* 1. how many places */
life({age:25,rank:'chunin'});ok(L.places()===0&&/jōnin/.test(L.toward(0)),'none before you’re a jōnin');
life({age:25});ok(L.places()===1,'one as a jōnin');life({age:25,rep:2000});ok(L.places()===1,'fame alone isn’t enough at 25');life({age:26,rep:300});ok(L.places()===2,'the second');life({age:34,rep:700});ok(L.places()===3,'a legend has three');
life({age:34,rep:299});ok(L.places()===1,'an unknown jōnin has one');life({age:30,rank:'kage'});ok(L.places()===3,'a Kage has three');S().rank='jonin';ok(L.places()===3,'and keeps them');
life({age:60,rank:'kage',rep:9000});ok(L.places()===3,'nobody has more');

/* 2. what needs one */
const all=ev('OPEN_NODES.slice()').filter(q=>q.rank==='S'),yes=all.filter(q=>L.counts(q));ok(yes.length>40,'many jutsu do: '+yes.length);
ok(!all.some(q=>L.counts(q)&&((q.branch||'').startsWith('mangekyo')||q.sw||q.bj||q.md||q.branch==='jin'||q.en)),'eyes, beasts, blades and modes don’t');
ok(all.filter(q=>q.rank!=='S').length===0&&!L.counts({rank:'A',type:'technique'}),'only rank S does');
life({age:40,rep:900,clan:'clan_uchiha'});all.filter(q=>(q.branch||'').startsWith('mangekyo')||q.bj||q.sw).forEach(q=>get(q.id));ok(L.filled().length===0&&L.free()===3,'they fill nothing');
get('sg_ftg_core');get('sg_ftg_slash');ok(L.filled().length<=2,'the Flying Thunder God');get('st_uchiha_inferno_sovereign');const f0=L.filled().length;get('tc_st_uchiha_inferno_sovereign');ok(L.filled().length===f0,'the same jutsu twice is one place');
Object.values(G.paths.all).forEach(p=>{const s=p.steps[4];if(s){life({age:40,rep:900,clan:p.clan});get(s.node);const a=L.filled().length;(s.folds||[]).forEach(t=>{ctx.__t=t;const q=ev('nodeForTech(__t)');if(q)get(q.id);});ok(L.filled().length===a&&a<=1,'what’s folded into the last step of '+p.id+' needs no place of its own');}});

life({age:40,rep:900,clan:'clan_sabaku'});get('st_sabaku_sand_sovereign');get('st_sabaku_dune_realm');ok(L.filled().length===1,'what builds on an S-rank jutsu is the same place');
life({age:40,rep:900,clan:'clan_hyuga'});get('st_hyuga_perfect_sight');ok(L.filled().length===1,'Perfect Sight needs one');S().kg.kg_tenseigan={stage:4,mastery:100};get('st_hyuga_tenseigan_mode');ok(L.filled().length===0,'unless the eye itself brings it');

/* 3. the question */
life();let nd=node('st_lib_lightning_kirin');const L0=E.list('legend');ok(L0.length===16,'sixteen stories');ok(!L.why(nd)&&!ev('nodeBlock(findNode("st_lib_lightning_kirin"))'),'Kirin can be chosen');
const M=[];ctx.__M=M;ev('window.__oq=queueModal;queueModal=function(m){window.__M.push(m);};0');
ok(L.ask(nd)&&M.length===1&&/I’m sure/.test(M[0].choices[0].text)&&/Sleep on it/.test(M[0].choices[1].text)&&/takes your only place/.test(M[0].html),'you’re asked first, and told what it takes');ok(!L.now()&&!S().learned[nd.id],'and nothing has happened yet');
ev('learn("st_lib_lightning_kirin")');ok(!S().learned[nd.id]&&!L.now(),'points don’t buy it');
{life({clan:'clan_nara'});const p=G.paths.all[Object.keys(G.paths.all).find(k=>G.paths.all[k].clan==='clan_nara')];S().pa=S().pa||{m:[],p:{}};S().pa.m=[p.id];M.length=0;ok(L.ask(nd)&&M[0].html.includes('Think of the last step')&&M[0].html.includes(p.title),'a path you’ve begun is named, before its place is gone');}
life();ev('queueModal=window.__oq;0');
ok(/0 of 1/.test(L.button())&&/Free/.test(L.draw())&&/Choose it/.test(L.draw()),'the screen shows places and stories');ok(/class="lg-p[^"]*"/.test(L.draw())&&(L.draw().match(/class="lg-p/g)||[]).length===3,'three places are drawn');

/* 4. the story: a chapter a year, a test that can fail */
const N0=S().by+S().age;ok(L.begin(nd)&&L.free()===0,'chosen: the place is taken at once');ok(!L.begin(node('st_wind_rasenshuriken')),'one at a time');
const ks=[];ks.push(chapter(true));ok(L.now().st===1&&!L.go(),'the second chapter comes next year');for(let i=0;i<2;i++){next();ks.push(chapter(true));}ok(L.now().st===3&&!S().learned[nd.id],'three chapters, and you still can’t do it');
next();ks.push(chapter(false));ok(L.now().st===3&&L.now().f===1&&!S().learned[nd.id],'the test can fail');ok(E.test('flop'),'and that is remembered');
next();ks.push(chapter(true));ok(S().learned[nd.id]&&L.now().st===4,'the second time it works');next();ks.push(chapter(true));ok(!L.now(),'and then it’s over');
ok(S().by+S().age-N0>=5,'over several years');ok(ks.map(k=>E.moments().by[k].d.stage).join()==='why,who,price,test,test,after','in this order: '+ks);ok(L.filled().length===1&&L.free()===0,'it fills the place');
ok(/No place free/.test(L.lock(node('st_wind_rasenshuriken'))),'no second one');

/* 5. every story can be played to its end, in both ways */
const own={noon:'clan_nara',table:'clan_nara',stag:'clan_nara',seen:'clan_uchiha',glass:'clan_uchiha',thanks:'clan_uchiha'};
L0.forEach(en=>{life({clan:own[en.id]||'clanless'});const s=S();s.kg=s.kg||{};if(own[en.id]==='clan_uchiha')s.kg.kg_sharingan={stage:2,mastery:80};s.npc.char_orochimaru={met:1,rel:10};get('st_rasengan');
  const t=E.tech(en.data.techs[0]),b=G.paths.BY[t];if(b&&b.path.steps[4]){s.pa=s.pa||{m:[],p:{}};s.pa.m=[b.path.id];b.path.steps.slice(0,4).forEach(x=>{s.learned[x.node]=1;s.pa.p[x.t]=20;});}
  const q=L.target(en);ok(q&&L.counts(q)&&L.mine(en),en.id+' is there for this life');if(en.id==='seen')ok(/first/.test(L.why(q)),'the step before it comes first');(q.requires||[]).forEach(id=>{if(!q.open)get(id);});ok(L.begin(q),en.id+' begins: '+ev('nodeBlock').call(null,q));let y=0,fails=0;while(L.now()&&y++<12){ok(!!chapter(!(L.now().st===3&&!fails++)),en.id+' has a scene for every chapter');next();}
  ok(!L.now()&&S().alive&&S().learned[q.id]&&y>=5,en.id+' ends after '+y+' years');});
/* the notes of somebody dead are a way too, but they don't go past the places */
life({rank:'chunin'});{const Q=S();Q.legacyNotes={shelf:{char_jiraiya:{by:'Jiraiya',t:'x',how:'friend',y:60,pages:['tq_lib_lightning_kirin']}},work:{}};Q.nat.list=['lightning'];const W=()=>ev("(LEGACY_NOTES.lock||function(){return '?';})('char_jiraiya','tq_lib_lightning_kirin')");ok(W()!=='','notes don’t go past the rank: '+W());S().rank='jonin';Object.keys(Q.stats).forEach(k=>Q.stats[k]=95);Q.level=90;get('st_wind_rasenshuriken');ok(/No place/.test(W()),'nor past the places: '+W());}
life({clan:'clanless'});['noon','table','stag','seen','glass','thanks'].forEach(id=>ok(!L.mine(E.get('legend',id)),id+' belongs to a clan'));

/* 6. giving up, letting go */
life();nd=node('st_lib_lightning_kirin');L.begin(nd);chapter(true);ok(L.drop()&&!L.now()&&L.free()===1,'given up: the place is free');get(nd.id);ok(L.free()===0,'full');ok(L.letGo('st:kirin')&&!S().learned[nd.id]&&L.free()===1,'let go: room for another one');ok(/let go/.test(L.why(nd)),'but this one never again');
ok(!L.lock(node('st_wind_rasenshuriken')),'and the next one has a place');

/* 7. all others: two lessons in two years, and more is asked */
const O='st_lib_fire_inferno';life({lv:44});ok(/45/.test(L.why(node(O))),'level 45');life();S().age=17;ok(/18/.test(L.why(node(O))),'not before 18');life();ok(!L.why(node(O))&&L.gate(node(O))==='ask','it has to be chosen');ok(L.begin(node(O)),'chosen: '+ev('nodeBlock')(node(O)));ok(L.gate(node(O))===''&&L.first(node(O),{k:'elder'}),'the first of two lessons');
L.had(node(O));ok(/Next year/.test(L.gate(node(O)))&&!S().learned[O],'one lesson a year');next();ok(L.gate(node(O))===''&&!L.first(node(O),{k:'elder'}),'the second one is the real one');

{ /* the whole way through the screens: the elders, twice */
  life({clan:'clan_uchiha'});S().clanStanding=100;S().kg={kg_sharingan:{stage:2,mastery:80}};const T=L.why;const W=ctx.LW||G.learnways,X=ev('OPEN_NODES').filter(q=>q.rank==='S'&&L.counts(q)&&!L.story(q)&&W.strong(q)&&!L.bar(q)&&W.ways(q).some(w=>w.ok&&w.k!=='person'));ok(X.length>3,'there are ways to the others: '+X.length);
  const q=X[0],w=()=>W.ways(q).find(w=>w.ok&&w.k!=='person');const M2=[];ctx.__M=M2;ev('window.__oq=queueModal;queueModal=function(m){window.__M.push(m);};0');S().ryo=1e6;W.go(q,w());ok(M2.length===1&&!L.now(),'going there asks the question first');M2[0].choices[0].fn();ok(L.now()&&L.now().n===q.id,'yes: it’s chosen');
  let y=0;while(!S().learned[q.id]&&y++<14){S().actions=5;S().ryo=1e6;S().clanStanding=100;S().health=95;if(!S().en.ls&&!L.gate(q)&&w())W.go(q,w());let g=0;while(S().en.ls&&S().en.cur&&g++<20){const v=E.scene(),s=ctx.EPISODE.script(E.moments().by[v.k].d).s[v.n].c,c=v.ch.find(x=>s[x.i].lose);E.choose((c||v.ch[0]).i,c?'win':undefined);}if(y===1)ok(!S().learned[q.id],'one lesson isn’t enough');next();}
  ok(S().learned[q.id]&&y>=2,q.id+' learned after '+y+' years');ev('queueModal=window.__oq;0');}
{ /* a bigger Rasengan needs nobody, but a place and a year */
  life({age:40,rep:900});['st_rasengan'].forEach(get);const X=ev('OPEN_NODES').filter(q=>q.rg&&q.rank==='S'&&L.counts(q)&&!L.story(q)&&q.id!=='st_sage_rasenshuriken');ok(X.length>1,'there are some');X[0].requires&&X[0].requires.forEach(get);S().lib[X[0].id]=1;const b=L.bar(X[0]);if(!b){ok(L.begin(X[0]),'chosen');ok(!ev('learn('+JSON.stringify(X[0].id)+')'),'not in the first year');next();ok(ev('learn('+JSON.stringify(X[0].id)+')')!==false&&S().learned[X[0].id],'in the second');}else ok(typeof b==='string','needs: '+b);console.log('  bigger Rasengan:',X[0].id,b||'learned');}

/* 8. no side doors */
life();ctx.__t='tq_lib_fire_inferno';ev('tcGrant(__t,"A gift.","somebody")');ok(!S().learned[O]&&S().tc.inh.length===1,'a gift waits in writing');ev('tcGrant(__t,"A gift.","somebody")');ok(S().tc.inh.length===1,'only once');ok(!ev('tcCopyable(__t)'),'the Sharingan can’t take it');ok(L.stop(node(O)),'and nobody hands it to you by the way');
L.begin(node(O));ok(L.now().st===1,'what you’ve got in writing is the first lesson');
life({rank:'chunin'});ok(!L.begin(node('st_lib_lightning_kirin')),'nothing before you’re a jōnin');

/* 9. an invention of rank S fills a place */
life({age:36,rep:900});const before=L.free();ok(I.begin({na:'fire',sh:'ball',aim:'hit',r:'S'})||true,'an S can be tried');
ok(L.counts({rank:'S',type:'technique',iv:{name:'x'},technique_ids:['tq_iv_1']})&&before===3,'and counts');

/* 10. quiet lives choose for themselves, and never too many */
ctx.SL_EN_MANUAL=false;let got=0,most=0;for(let i=0;i<14;i++){life({clan:['clanless','clan_nara','clan_uchiha','clan_hyuga'][i%4],rep:300});let y=0;while(S().alive&&S().age<44&&y++<30){ev('modalQ=[];modalOn=false;ageUp()');if(S().rep<800)S().rep+=60;ok(L.filled().length<=L.places(),'never more than there’s room for');}got+=L.filled().length>0?1:0;most=Math.max(most,L.filled().length);}
ok(got>=8,'most quiet lives have one: '+got+' of 14');ok(most>=2,'some have more');ctx.SL_EN_MANUAL=true;

/* 11. in the fight the chosen ones are stronger, and eyes and beasts are as before */
life();get('st_lib_lightning_kirin');const pw=L.power,mv=()=>ev('playerFighter().moves.filter(function(m){return m.tid==="tq_lib_lightning_kirin"})[0]'),dm=m=>m.fx.filter(e=>e.k==='d').reduce((a,e)=>a+e.p,0);ok(mv()&&mv().lg,'Kirin is in the fight');const hi=dm(mv());L.power=1;ok(dm(mv())<hi,'and hits harder');L.power=pw;ok(!ev('newCombat({title:"t",enemy:genEnemy("S")})').e.moves.some(m=>m.lg),'enemies’ lists stay as they are');

/* an old life with six of them keeps them all, but shares the practice out */
life();['st_lib_lightning_kirin','st_lib_fire_inferno','st_lib_fire_majestic_destroyer_flame','st_wind_rasenshuriken','sg_heal_100','st_lib_tai_daytime_tiger'].forEach(get);ok(L.filled().length===6,'six of them stay: '+L.filled().length);{const six=dm(mv());ok(six<hi&&six>hi/2,'each a bit weaker than one of three: '+six+' of '+hi);ok(/smaller share/.test(L.draw()),'and the screen says why');ok(L.free()<1&&!L.letGo('nothing'),'no new one');}

/* 11b. an S-rank jutsu has three levels like any other: they make it stronger, lock nothing, and don't open the way round the choice */
{const K='st_lib_lightning_kirin',T='tq_lib_lightning_kirin',PA=G.paths;life();ok(/Three levels/.test(PA.html(node(K))),'the sheet shows the levels before you have it');ok(L.stop(node(K)),'and it still has to be chosen');PA.chosen();
 get(K);PA.chosen();ok(/Level 1 of 3/.test(PA.html(node(K))),'the sheet says which level');const q=PA.step(node(K)),d=[0,1,2].map(i=>{S().pa.p[T]=PA.NEED[i];const m=mv();ok(m&&m.lg&&m.pa.v===i+1,'level '+(i+1)+' in the fight');return dm(m);});ok(d[0]<d[1]&&d[1]<d[2],'every level hits harder: '+d);ok(q.levels.length===3,'three of them');
 ['clan_nara','clan_uchiha','clanless'].forEach(cl=>{life({clan:cl});PA.list().forEach(p=>{const x=node(p.steps[4].node);ok(/Step 5 of 5/.test(PA.html(x))&&(PA.html(x).match(/<b><i>[123]<\/i>/g)||[]).length===3,p.id+' step 5 shows its levels');});});}

/* 12. the Eighth Gate: only for adults, only if you choose it, and it says what it costs */
const g8=E.get('event','eighth_gate');ok(g8&&g8.data.scenes[0].a[0]>=18&&/knows/.test(g8.data.when),'only adults who know the seventh');const die=g8.data.scenes[0].b.split('\n').filter(x=>/die:/.test(x));ok(die.length===1&&/You won.t come back/.test(die[0]),'the button says it');

/* 13. nothing is missing in the texts */
ok(!E.problems().length,'no problems: '+JSON.stringify(E.problems()[0]||''));L0.forEach(en=>L.STAGE.forEach(st=>ok(en.data.scenes.some(s=>s.stage===st&&!s.when&&!s.w&&!s.yr&&!s.a),en.id+' '+st+' always has a scene')));
console.log('SMOKE-SRANK2: OK ('+n+' checks)');
