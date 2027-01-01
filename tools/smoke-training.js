/* Training (src/training.js, src/training-scenes.js): a plan for the year that grows by itself, talent, real fights, short trips, two journeys with a master,
   things that click, and trees in which only the step before (and the age) counts.
   node -r ./tools/smoke-shim.js tools/smoke-training.js index.html */
const fs=require('fs'),path=require('path'),P=require('./engine-play.js');
const file=process.argv[2]||path.join(__dirname,'..','index.html'),c=P.load(file),ev=c.__ev,E=c.ENGINE,T=c.TRAIN,G=c.ShinobiLife,S=()=>G.state();
let n=0;const ok=(x,m)=>{n++;if(!x)throw Error('FAIL: '+m);};let seed=5;c.Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
function life(o){o=o||{};c.SL_EN_MANUAL=o.quiet?false:true;G.newLife({name:o.name||'Ren Sato',sex:'m',clan:o.clan||'clan_uchiha',village:'village_konoha',by:o.by||28,tal:o.tal});const s=S();if(o.age)s.age=o.age;s.rank=o.rank||s.rank;s.actions=4;ev('modalQ=[];modalOn=false');return s;}
const year=()=>{S().health=100;ev('modalQ=[];modalOn=false');G.ageUp();ev('modalQ=[];modalOn=false');S().actions=4;};
function through(first){let g=0,v;while((v=E.scene())&&g++<30){const x=first?v.ch[0]:v.ch[v.ch.length-1];E.choose(x.i,x.fight?'win':undefined);}ok(!T.cur(),'the scene is over');ev('modalQ=[];modalOn=false');}

/* 1. how many things at a time, and the plan stays */
life({age:7});ok(T.slots()===1,'a child has one');S().rank='genin';ok(T.slots()===2,'a genin two');S().rank='jonin';ok(T.slots()===3,'a jōnin three');
life({age:9});T.set(['body']);let a=S().stats.speed+S().stats.strength,p=T.state().p.body||0;year();year();
ok(T.plan().join()==='body','the plan is the same two years later: '+T.plan());ok(S().stats.speed+S().stats.strength>a&&T.state().p.body>p,'it grew by itself');ok(!T.state().p.nature,'and only what was planned');
ok(T.state().res.L[0].k==='body'&&T.state().res.L[0].x.length,'the result says what came of it');ok(S().log.some(x=>x.group==='progress'&&/^🏋 Your training\. Body/.test(x.t)),'and it stands with the reports of the year');
S().rank='genin';ok(T.plan().length===2&&T.plan()[0]==='body','a free place fills itself');T.set(['body','chakra']);T.toggle('nature');ok(T.plan().join()==='chakra,nature','the first one makes room: '+T.plan());
ok(ev('PROG.trainPts')===3&&ev('trainLeft()')<=3,'a few extra sessions are left for lessons and children');

/* 2. talent */
life({age:12,tal:['body']});ok(T.state().tal.join()==='body'&&T.talent('body')>T.talent('chakra'),'chosen with the new life');T.gain('body',1);T.gain('chakra',1);ok(T.state().p.body>T.state().p.chakra*1.4,'learns it faster');
life({tal:['body','nature']});ok(T.talent('body')>1&&T.talent('body')<1.6,'two are each a bit less');life();ok([1,2].includes(T.state().tal.length),'left open, life decides');

/* 3. nothing wants stars or levels: a jutsu wants the one before it, and its age */
for(const cl of ['clan_uchiha','clan_nara','clan_hyuga','clan_inuzuka','clan_kaguya'])if(ev('!!CLAN["'+cl+'"]')){const v=ev('CLAN["'+cl+'"].villages[0].id');c.SL_EN_MANUAL=true;G.newLife({name:'T',clan:cl,village:v,sex:'m',by:30});const s=S();s.age=30;s.level=1;s.clanStanding=100;s.rank='jonin';ev('mtEnsure();MT_KEYS.forEach(function(k){mtGet(k).lv=1})');
  G.clanNodes(cl).concat(G.openNodes).filter(q=>!(q.rank==='S'&&G.legend.counts(q))).forEach(q=>{const sv=s.learned;s.learned={};(q.requires||[]).forEach(r=>s.learned[r]=1);const w=(G.nodeBlock(q)||'').replace(/^First: .*/,'');ok(!/mastery|level|star/i.test(w),cl+' '+q.name+' wants '+w);s.learned=sv;});}
const Sr=G.openNodes.find(q=>q.rank==='S'&&q.type==='technique'&&!q.md);S().age=ev('MT_AGE.S')-1;ok(/^From age/.test(ev('mtBlock(findNode('+JSON.stringify(Sr.id)+'))')),'an S wants its age');

/* 4. the plan feeds the three levels of a jutsu, the one you picked most of all */
{const s=life({age:20,rank:'jonin',tal:['chakra']}),q=G.clanNodes('clan_uchiha').find(x=>x.type==='technique'&&!x.open&&x.rank==='C');s.learned[q.id]=1;const b=T.strike('ninjutsu',{tid:q.technique_ids[0]}),lv=ev('PATHS').level(ev('PATHS').step(q)),pr=(s.prac||{})[q.id]||0;
 for(let i=0;i<4;i++)T.gain('path',1);ok(T.ours(q)&&((s.prac||{})[q.id]>pr||ev('PATHS').level(ev('PATHS').step(q))>lv),'a clan without paths trains its own jutsu, too: '+q.name);ok(T.strike('ninjutsu',{tid:q.technique_ids[0]})>b,'and they hit harder');}
{const s=life({age:20,rank:'jonin',clan:'clan_nara'}),q=ev('PATHS.list()[0]');q.steps.slice(0,2).forEach(x=>s.learned[x.node]=1);ok(T.pinJutsu(q.steps[1].node)&&T.plan().includes('jutsu')&&T.pinned(q.steps[1].node),'a jutsu can be the plan');
 const L=()=>ev('PATHS.level(PATHS.step(findNode('+JSON.stringify(q.steps[1].node)+')))'),l=L();for(let i=0;i<4;i++)T.gain('jutsu',1);ok(L()>l,'its level goes up: '+l+' → '+L());}

/* 5. real fights: hard ones and bosses most, and not without end */
function fight(hard,res){const s=S();ev('window.__c={over:"'+res+'",log:[],rewards:[],hard:'+hard+',trB:3,spec:{}}');T.lesson(c.__c,res);return c.__c;}
{const by=h=>{life({age:25,rank:'jonin',tal:['chakra']});fight(h,'win');return T.state().p.body||0;},x=[0,1,2].map(by);ok(x[0]>0&&x[1]>x[0]*2&&x[2]>x[1],'the harder, the more: '+x);
 life({age:25,rank:'jonin',tal:['chakra']});const r=fight(2,'win');ok(r.rewards.length&&T.state().sp&&T.state().sp.by==='fight','a boss is shown, and something may click');for(let i=0;i<9;i++)fight(2,'win');const q=T.state().p.body;fight(2,'win');ok(T.state().p.body===q,'the twentieth boss of a year teaches nothing new');}

/* 6. a short trip */
{life({age:15,rank:'genin'});const s=S();ok(T.trip('chakra')&&T.cur()&&T.cur().st==='trip','a trip is a scene');ok(s.actions===4-T.TRIP,'and costs its days');const q=T.state().p.chakra||0;through(true);ok(T.state().p.chakra>q,'something came of it');ok(!T.trip('chakra'),'once a year');}

/* 7. the long journey: with somebody the character knows, at the right time, and life goes on */
{const know=(id,b)=>ev('(function(){var n=npc("'+id+'");n.met=1;n.rel='+b+';n.mt=n.mt||{how:"x",y:curYear()};})()');
 life({age:14,rank:'genin',by:49});know('char_jiraiya',80);let m=T.masters().find(x=>x.cid==='char_jiraiya');ok(m&&!m.why&&m.max===3,'Jiraiya would take you along: '+JSON.stringify(m));
 S().by=61;m=T.masters().find(x=>x.cid==='char_jiraiya');ok(!m||m.why,'not while he has Naruto with him');S().by=49;
 know('char_jiraiya',5);m=T.masters().find(x=>x.cid==='char_jiraiya');ok(m&&/Bond/.test(m.why),'a stranger doesn’t');know('char_jiraiya',80);
 S().rank='kage';ok(/Kage/.test(T.roadBlock()),'a Kage stays');S().rank='genin';ok(T.go('char_jiraiya',2),'off you go');ok(T.cur().st==='leave','there’s a goodbye');through(true);ok(T.away()&&S().tr.jn===1,'on the road');
 const p0=T.state().p.chakra||0,seen=[];for(let i=0;i<2;i++){ok(T.road()&&T.cur().st==='road','a scene on the road');seen.push(S().en.cur.k);ok(!T.road(),'one a year');
   let g=0,v;while((v=E.scene())&&g++<30){const L=ev('EPISODE').script(E.moments().by[v.k].d).s[v.n].c,x=v.ch.find(q=>!(L[q.i].fx||[]).includes('turnback'))||v.ch[0];E.choose(x.i,x.fight?'win':undefined);}ok(T.away(),'still on the road');year();}
 ok(seen[0]!==seen[1],'never the same twice');ok(S().tr.j&&S().tr.j.end,'two years are over');ok(T.state().p.chakra-p0>4,'far more than at home: '+(T.state().p.chakra-p0));T.road();ok(T.cur().st==='back','coming home is a scene');through(true);ok(!S().tr.j&&/You’re home after 2 years/.test(JSON.stringify(S().log)),'home, and it’s written down');
 S().tr.jn=T.JMAX;ok(/Two long journeys/.test(T.roadBlock()),'two in a life');}

{life({age:22,rank:'jonin',by:47,clan:'clan_nara'});const s=S();ok(E.plan&&!!E.plan().cards.find(x=>/good at/.test(x.t)),'whoever has never chosen is asked');T.set(['body','path','chakra']);
 s.tr.j={cid:'char_jiraiya',n:3,d:1,k:'chakra',on:1,p0:{}};s.crisis={active:{id:'x'},past:{}};T.hurry();ok(!T.away()&&s.tr.j.end===1&&/run the whole way back/.test(JSON.stringify(s.log)),'something big at home ends the journey');s.crisis=null;T.home();ok(!s.tr.j,'and home it is');}

/* 8. something clicks */
{life({age:16,rank:'genin'});T.state().sp={k:'body',y:0,by:'year'};ok(T.spark()&&T.cur().st==='spark','a scene');const q=T.state().p.body||0;through(false);ok(T.state().p.body>q&&!T.state().sp,'and a leap');}
{life({age:16,rank:'genin'});T.trip('body');ok(T.cur(),'open');year();ok(!T.cur()&&T.state().p.body>0,'a scene left open doesn’t get lost at the end of the year');}

/* 9. the page: five things, one tap, the last result */
{const s=life({age:20,rank:'jonin'});year();const h=T.draw();ok((h.match(/data-t="f\|/g)||[]).length===5&&/Last year/.test(h)&&/A few months away/.test(h)&&/A long journey/.test(h),'everything on one page');ev("TR.sel='root'");ok(ev('trSheet()').includes('Your training')&&!/data-a="tstat"/.test(ev('trSheet()')),'the tree leads to it');
 const G9=E.moments().filter(m=>m.kind==='training'),st=k=>G9.filter(m=>m.d.stage===k).length;ok(st('trip')>=10&&st('road')>=18&&st('spark')>=10&&st('leave')>=4&&st('back')>=4,'enough scenes');}

/* 10. a quiet life does it all by itself, and an heir often has the parent's gift */
{let trips=0,roads=0,lvl=0;for(let i=0;i<12;i++){life({quiet:true,name:'Q'+i,by:20+i*3,clan:['clan_nara','clan_uchiha','clanless'][i%3]});let g=0;while(S().alive&&S().age<35&&g++<40){S().health=100;G.ageUp();if(S().age===20)S().rank='jonin';}const t=T.state();if(t.ty!=null)trips++;roads+=t.jn;ok(t.jn<=2,'two at most');ok(!S().alive||T.plan().length>=1,'has a plan');lvl=Math.max(lvl,...T.KEYS.map(T.lv));}
 ok(trips>4,'they go on trips, too: '+trips);ok(lvl>=5&&lvl<=10,'and get good at something: '+lvl);
 let same=0;for(let i=0;i<60;i++){ev('S.name="H'+i+'"');if(T.birth(['chakra']).includes('chakra'))same++;}ok(same>30&&same<58,'an heir often has it: '+same+' of 60');}
console.log('TRAINING OK ('+n+' checks)');
