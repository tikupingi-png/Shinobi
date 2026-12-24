/* Your own jutsu (src/invent.js, src/invent-scenes.js): it takes years, it can go wrong, it gets your name for it, it works in a fight,
   other people learn it from you, and your heirs find it in the tree. One more family never sees it.
   node -r ./tools/smoke-shim.js tools/smoke-invent.js index.html */
const fs=require('fs'),path=require('path'),P=require('./engine-play.js');
const file=process.argv[2]||path.join(__dirname,'..','index.html'),ctx=P.load(file),ev=ctx.__ev,E=ctx.ENGINE,I=ctx.INVENT,G=ctx.ShinobiLife;
let n=0;const ok=(c,m)=>{n++;if(!c)throw Error('FAIL: '+m);};let seed=11;ctx.Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const S=()=>G.state();
function life(o){o=o||{};G.newLife({name:o.name||'Ren Sato',sex:'m',clan:o.clan||'clanless',village:'village_konoha',by:o.by||50});const s=S();s.age=o.age||25;s.level=o.lv||60;s.rank='jonin';Object.keys(s.stats).forEach(k=>s.stats[k]=o.stat||70);
  s.nat=s.nat||{};s.nat.list=['fire','wind'];s.nature='fire';ev("mtEnsure();MT_KEYS.forEach(function(k){mtGet(k).lv=5;})");s.actions=5;s.tp=5;return s;}
const next=()=>{const s=S();s.age++;s.actions=5;s.tp=5;s.health=90;};
/* one year: open the scene, and take the first or the last way */
function year(good){const w=I.work();if(!w)return null;const k=S().en.cur&&S().en.cur.k;let g=0;while(S().en.cur&&g++<30){const v=E.scene(),s=ctx.EPISODE.script(E.moments().by[v.k].d).s[v.n].c;
    const c=v.ch.map(x=>[x,s[x.i]]),pick=c.find(q=>good?q[1].fx.some(f=>/^work:/.test(f)):q[1].fx.some(f=>/^slip:/.test(f)))||c.find(q=>q[1].lose)||c[0];E.choose(pick[0].i,pick[1].lose?(good?'win':'lose'):undefined);}
  return k;}
ctx.SL_EN_MANUAL=true;

/* 1. the button is there, the old one is gone, and there is only one system */
life();ok(ev("skillsTab().includes('id=\"invent\"')"),'the button is in the skills tab');ok(!ev("skillsTab().includes('invent160')")&&ev("typeof labMake160")==='undefined','the old lab is gone');
ok(/Out of what\?/.test(I.draw())&&/Begin/.test(I.draw()),'the sheet asks what it should be');

/* 2. what you may try */
life({age:9,lv:3});ok(/^From age/.test(I.lock('B','fire')),'a child doesn’t invent a B');ok(!I.begin({na:'fire',sh:'blade',aim:'hit',r:'B'}),'and can’t begin it');
life();ok(!I.begin({na:'water',sh:'blade',aim:'hit',r:'C'}),'only out of a nature you have');ok(!I.begin({na:'fire',sh:'chair',aim:'hit',r:'C'}),'only shapes that exist');ev("mtGet('fire').lv=1");ok(!I.lock('A','fire'),'stars lock nothing: '+I.lock('A','fire'));

/* 3. several years, one step a year, and a scene for each */
life({name:'Ren Sato'});ok(I.begin({na:'wind',sh:'blade',aim:'hit',r:'B'}),'begun');ok(!I.begin({na:'fire',sh:'blade',aim:'hit',r:'C'}),'one thing at a time');
let ks=[],y0=S().by+S().age,g=0;while(I.now()&&!I.now().ok&&g++<20){const a=S().actions,k=year(true);ok(/^invention\|/.test(k),'every year has its scene');ks.push(k);ok(S().actions===a-1,'a year of work costs an action');ok(!I.work(),'once a year');ok(!S().en.iv&&!S().en.cur,'the scene is over');next();}
ok(I.now().ok&&ks.length>=3&&ks.length<=6,'a B takes some years, even when everything goes well: '+ks.length);ok(new Set(ks).size===ks.length,'and no scene twice');
const stages=ks.map(k=>E.moments().by[k].d.stage);ok(stages[0]==='idea'&&stages.includes('trial')&&stages.includes('flaw')&&stages[stages.length-1]==='proof','idea, try, what’s missing, last test: '+stages);

/* 4. the name is yours */
ok(!I.name('<b>')&&!I.name('')&&!I.name('x'.repeat(33)),'no empty names and no signs');ok(!I.name(ctx.SHINOBI_DATA.techs.tq_uchiha_great_fireball.n),'no name that is taken');ok(I.ideas(I.now()).length===3,'three ideas for a name');ok(I.name('  Paper   Heron '),'named');
const q=I.made()[0],T='tq_iv_'+q.id,N='st_iv_'+q.id;ok(q.name==='Paper Heron'&&q.by==='Ren Sato'&&q.n>=3,'name, inventor and years are kept');ok(S().learned[N]&&ev('findNode('+JSON.stringify(N)+').name')==='Paper Heron','it is a jutsu now');
ok(ev('trNodes().some(function(n){return n.id==='+JSON.stringify(N)+'})')&&ev('trBranches(trNodes())').includes('iv_own')&&ev("trLabel('iv_own')")==='Your own jutsu','it has a place in the tree');
ok(!Object.keys(ctx.SHINOBI_DATA.techs).some(t=>/^tq_iv_/.test(t)),'and is in no list of the whole world');
ok(S().en.line.some(x=>/Paper Heron/.test(x.t)),'the family remembers it');

/* 5. levels and the fight */
const mv=()=>ev('playerFighter().moves.filter(function(m){return m.tid==='+JSON.stringify(T)+'})[0]');
let m=mv();ok(m&&m.pa&&m.pa.v===1&&m.cost===60&&m.cd===2&&ev("FR.use")(m)==='attack','a button in the fight: an attack at level 1');
ok(/Level 1/.test(G.paths.row(m)),'the button says its level');
const pw=x=>x.fx.filter(e=>e.k==='d').reduce((a,e)=>a+e.p,0),p1=pw(m);S().pa.p[T]=G.paths.NEED[1];m=mv();ok(m.pa.v===2&&pw(m)>p1&&m.pa.l.does.includes('through'),'level 2: stronger, and the blade goes through guards');
S().pa.p[T]=G.paths.NEED[2];m=mv();ok(m.pa.v===3&&m.fx.some(e=>e.k==='t'),'level 3: wind does what wind does');
S().pa.p[T]=0;ev("var c0=newCombat({title:'x',spar:true,enemy:genEnemy('B')});c0.p.ch=300;c0.e.hp=c0.e.maxhp=9999;doAction(c0,c0.p,c0.e,'t:"+T+"');window.__c=[c0.p.ch,c0.p.cds['t:"+T+"']]");ok(ctx.__c[0]===240&&ctx.__c[1]>=2,'it costs chakra and has to rest: '+ctx.__c);ok(S().pa.p[T]>0,'and gets better with use');
const sheet=G.paths.html(ev('findNode('+JSON.stringify(N)+')'));ok((sheet.match(/<b><i>/g)||[]).length===3,'three levels in the sheet');ok(/You invented it in year/.test(sheet),'and who invented it');

/* 6. as strong as other jutsu of its rank, never the strongest thing there is */
const by={};Object.values(G.paths.all).forEach(p=>p.steps.forEach(s=>s.levels.forEach((l,i)=>{const d=pw(l);if(d)(by[s.rank+i]=by[s.rank+i]||[]).push(d);})));
Object.keys(I.SHAPE).forEach(sh=>['C','B','A','S'].forEach(r=>I.levels({na:'fire',sh,aim:'hit',r}).forEach((l,i)=>{const L=by[r+i],hi=Math.max(...L),lo=Math.min(...L);ok(pw(l)<=hi*1.12&&pw(l)>=lo*.8,`${r} ${sh} level ${i+1}: ${pw(l)} against ${lo} to ${hi}`);})));
Object.keys(I.NATURE).forEach(na=>Object.keys(I.SHAPE).forEach(sh=>Object.keys(I.AIM).forEach(aim=>{const L=I.levels({na,sh,aim,r:'B'});ok(L.length===3&&L.every(l=>l.fx.length&&l.t&&l.x&&!/undefined|NaN/.test(JSON.stringify(l))),'every mixture works: '+[na,sh,aim]);
  ok(L.every(l=>l.does.every(d=>G.paths.DOES[d.split(':')[0]])),'and only does what exists');const u=ev('FR.use')({fx:L[2].fx,use:L[2].use,cat:I.AIM[aim].g});ok(u&&ev('FR.KINDS')[u],'and has a use in a fight');})));

/* 7. it can go wrong */
life();I.begin({na:'fire',sh:'ball',aim:'hit',r:'A'});year(true);next();let bad=0;for(let i=0;i<6;i++){const w=I.now().w;year(false);if(I.now().bad){bad++;ok(I.now().w<=w&&I.now().w>=1,'an accident throws you back, but never to nothing');next();ok(I.stage(I.now())==='flaw','and then you look for the reason');}else next();}
ok(bad>=2&&I.now().f===bad,'accidents happen and are counted');ok(E.moments().some(x=>x.kind==='invention'&&/wound:/.test(x.d.b)),'and can hurt');
ok(I.drop()&&!I.now(),'you can put it away');

/* 8. year's end with the scene still open: nothing gets stuck */
life();I.begin({na:'fire',sh:'ball',aim:'hit',r:'C'});I.work();ok(S().en.iv&&S().en.cur,'the scene is open');const w0=I.now().w;ev('ageUp();modalQ=[]');ok(!S().en.iv&&I.now().w>w0,'the year counts all the same');

/* 9. somebody learns it from you */
life({age:40,by:20});ev("S.kids.push({id:'k1',name:'Aki Sato',sex:'f',age:14,alive:true,rel:70,stats:{ninjutsu:30,taijutsu:30,genjutsu:30,intelligence:30,speed:30,stamina:30,strength:30,willpower:30,chakra_control:30,perception:30},clan:'clanless',blood:{},eligible:{},destiny:{},traits:[],talents:[],nature:'fire',jutsu:[],lv:12,rank:'genin',pot:1.2})");
I.begin({na:'fire',sh:'animal',aim:'hit',r:'C'});I.now().ok=1;I.now().t=3;ok(I.name('Stove Fox'),'named');const F=I.made()[0];
const pup=I.pupils(F).find(p=>p.ref==='kid:k1');ok(pup,'your daughter could learn it');const tp=S().tp;ok(I.teach(F.id,'kid:k1')&&S().en.iv&&S().en.iv.st==='teach','there is a scene for it');
let v=E.scene();ok(/Aki/.test(v.x.join(' ')+JSON.stringify(v.who))&&!/undefined/.test(v.x.join('')),'with her in it');while(S().en.cur){v=E.scene();E.choose(v.ch[0].i);}ok(S().kids[0].jutsu.includes('st_iv_'+F.id)&&F.to[0].n==='Aki Sato','she can do it now');ok(!I.pupils(F).some(p=>p.ref==='kid:k1'),'once is enough');ok(!I.teach(F.id,'kid:k1'),'one lesson a year');
ev("var id='char_kakashi_hatake',c=npc(id);c.met=1;c.rel=80;c.mt={how:'x',y:curYear()}");I.hand(F.id,'npc:char_kakashi_hatake');ok(F.to.length===2,'a friend can learn it, too');
/* and one that nobody finished, and one she was never taught */
I.begin({na:'wind',sh:'rain',aim:'guard',r:'B'});I.now().ok=1;I.now().t=4;ok(I.name('Late Rain'),'a second one');I.begin({na:'fire',sh:'thread',aim:'hold',r:'C'});next();year(true);next();year(true);ok(I.now().w>=2,'a third one, half done');

/* 10. the heir */
const old=S();ok(G.continueAs('k1')!==false&&S()!==old,'Aki goes on');const R=I.made().find(x=>x.name==='Late Rain'),rn=ev('findNode('+JSON.stringify('st_iv_'+R.id)+')');
ok(S().learned['st_iv_'+F.id],'she can do what she was taught');ok(!S().learned[rn.id]&&ev('trNodes().some(function(n){return n.id==='+JSON.stringify(rn.id)+'})'),'the other one is waiting in the tree');ok(ev("trLabel('iv_own')")==='Your family’s own jutsu','under the name of the family');ok(/Ren Sato invented it/.test(ctx.SHINOBI_DATA.techs[rn.technique_ids[0]].d),'with the name of the inventor');
ok(I.now()&&I.now().from==='Ren Sato'&&I.now().w>=1,'and what he never finished can be finished');
S().age=16;S().level=50;ev("mtEnsure();MT_KEYS.forEach(function(k){mtGet(k).lv=5;});natList(S);S.nat={list:['fire','wind']}");let W=G.learnways.ways(rn);ok(W.some(w=>w.k==='notes'&&w.ok),'his notes are there: '+JSON.stringify(W));
ok(G.learn(rn.id),'she reads them');if(S().en.cur){let h=0;while(S().en.cur&&h++<20){v=E.scene();E.choose(v.ch[0].i,'win');}}ok(S().learned[rn.id],'and can do it');
ok(S().en.cur==null&&S().en.ls==null,'and the lesson is over');

/* 11. saved and loaded */
ev('S=JSON.parse(JSON.stringify(S))');ok(ev('playerFighter().moves.filter(function(m){return /^tq_iv_/.test(m.tid)}).length')===2,'both are there after loading');
/* 12. another family knows nothing about it */
life({clan:'clan_uchiha'});ok(!ev('trNodes().some(function(n){return n.iv})')&&!ev('playerFighter().moves.some(function(m){return /^tq_iv_/.test(m.tid)})')&&ev('findNode('+JSON.stringify(rn.id)+')')===null&&!ctx.SHINOBI_DATA.techs['tq_iv_'+R.id],'another life doesn’t know it');

/* 13. every stage always has a scene, for everything somebody can think of, also without friends */
life();S().family=[];S().team=null;S().npc={};['idea','trial','flaw','proof','teach'].forEach(st=>Object.keys(I.NATURE).forEach(na=>['hit','mend'].forEach(aim=>{I.sample(st,[na,'blade',aim,'C'],1);const c=S().en.iv;S().en.iv=null;if(st!=='teach')ok(I.choice(st,c),'a scene for '+[st,na,aim]);})));

/* 14. lives nobody plays: rarely, but it happens. And never in lives that are played */
ctx.SL_EN_MANUAL=false;let inv=0,done=0,kids=0;for(let i=0;i<100;i++){G.newLife({name:'Quiet'+i,sex:i%2?'f':'m',clan:['clanless','clan_uchiha','clan_nara','clan_hyuga'][i%4],village:'village_konoha',by:30+i%30});S().lineage='Q'+i;for(let a=0;a<60&&S().alive;a++)ev('S.health=Math.max(S.health,60);ageUp();modalQ=[]');const L=I.made();if(L.length){inv++;done+=L.length;L.forEach(x=>ok(x.n>=2&&x.name&&S().learned['st_iv_'+x.id],'finished, named, known'));kids+=L.reduce((a,x)=>a+x.to.length,0);}}
console.log(inv+' of 100 quiet lives invented something ('+done+' jutsu, '+kids+' times taught)');ok(inv>=2&&inv<=25,'rarely, but it happens: '+inv);

console.log('INVENT OK, '+n+' checks');
