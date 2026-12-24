// Every jutsu of every clan has three levels (src/alllevels.js), a level never locks anything, ordinary enemies stay as they were, a name isn't doubled.   node tools/smoke-alllevels.js index.html
const T=require('./engine-play.js'),c=T.load(process.argv.find(x=>/\.html$/.test(x))||'index.html'),ev=c.__ev,G=c.ShinobiLife,P=G.paths,S=()=>G.state();
let n=0,bad=0;const ok=(x,m)=>{n++;if(!x){bad++;if(bad<40)console.log('SMOKE-ALLLEVELS FAIL: '+m);}},DEAF=/undefined|null|NaN|\[object/;c.SL_DEBUG=true;
const CL=ev('CLAN'),find=ev('findNode'),none={};let with3=0,moves=0;
function life(cl){G.newLife({name:'Taro',sex:'m',clan:cl,village:cl==='clanless'?'village_konoha':CL[cl].villages[0].id,by:40});const s=S();s.age=20;s.pa=null;P.chosen();return s;}
/* 1. every clan, every jutsu you can use in a fight */
Object.keys(CL).forEach(cl=>{const s=life(cl);let k=0;
 CL[cl].nodes.concat(cl==='clanless'?ev('OPEN_NODES'):[]).forEach(x=>{const t=(x.technique_ids||[])[0];c.__t=t;if(x.type!=='technique'||x.pf||x.md||x.bj||x.sw||!t||!ev('mkMove(window.__t)'))return;const D=ev('D').techs[t];if(/^(mangekyo|dojutsu)$/.test(D.t))return;if(P.FOLD[t]&&P.FOLD[t].s.path.clan===cl)return; // part of a written step, which has the levels
  moves++;
  const q=P.step(x);if(!q){(none[cl]=none[cl]||[]).push(x.id);return;}with3++;k++;ok(q.levels.length===3,x.id+' levels');if(!q.auto)return;
  s.learned[x.id]=1;const h=P.html(x);ok(/Level 1 of 3/.test(h)&&!DEAF.test(h),x.id+' sheet: '+(h.match(DEAF)||''));ok(/tn-p/.test(P.pips(x)),x.id+' no dots in the tree');delete s.learned[x.id];
  ok(!/level|mastery/i.test(P.why(x)||''),x.id+' is locked by a level: '+P.why(x));});
 ok(k>0,cl+' has no jutsu with levels');});
ok(!Object.keys(none).length,'without levels: '+JSON.stringify(none).slice(0,900));
/* 2. a level changes the jutsu in your hands: practice, fights, and nothing gets worse */
let better=0,worse=[];Object.keys(CL).forEach(cl=>{const s=life(cl);CL[cl].nodes.forEach(x=>{const q=P.step(x);if(q&&q.auto)s.learned[x.id]=1;});
 const at=v=>{Object.keys(s.learned).forEach(id=>{const q=P.step(find(id));if(q&&q.auto)s.pa.p[q.t]=P.NEED[v-1];});const f=ev('playerFighter()'),o={};f.moves.forEach(m=>{if(m.pa&&m.pa.s.auto)o[m.tid]=m;});return o;},A=at(1),B=at(2),C=at(3),pw=m=>m.fx.reduce((a,e)=>a+(e.p||0)+(typeof e.v==='number'?Math.abs(e.v):0),0);
 Object.keys(A).forEach(t=>{const a=A[t],b=B[t],d=C[t];if(!b||!d)return ok(false,t+' disappears');if(pw(d)<pw(a)||d.cost>a.cost||d.cd>a.cd)worse.push(t);if(d.pa.l.does.length&&(d.cost<a.cost||d.cd<a.cd||pw(d)>pw(a)))better++;else ok(a.cost<4,t+': level 3 is no better');ok(a.name===d.name&&a.name,t+' name');});});
ok(!worse.length,'worse at level 3: '+worse.slice(0,8));ok(better>200,'better: '+better);
{const s=life('clan_namikaze'),x=CL.clan_namikaze.nodes.find(y=>P.step(y)&&P.step(y).auto),q=P.step(x);s.learned[x.id]=1;P.grow(q,7);ok(P.level(q)===2,'practice doesn’t raise the level');
 const r=CL.clan_namikaze.nodes.filter(y=>(y.requires||[]).indexOf(x.id)>=0);s.pa.p={};r.forEach(y=>ok(!P.why(y),y.id+' waits for level 2: '+P.why(y)));}
/* unlocking only wants the jutsu before: no clan asks for a mastery */
Object.keys(CL).forEach(cl=>{const s=life(cl);ev('mtEnsure()');Object.keys(s.mast).forEach(k=>{s.mast[k]={lv:1,xp:0};});ev('clanNodes(S.clan)').forEach(x=>{if(x.open||x.type!=='technique')return;c.__n=x;const w=ev('mtBlock(window.__n)');ok(!w,cl+' '+x.id+' wants a mastery: '+w);});});
/* 3. ordinary enemies don't get them, big ones do */
{life('clanless');const mv=e=>{c.__en=e;return ev('enemyFighter(window.__en)').moves.filter(m=>m.pa&&m.pa.s.auto);},e=ev("genEnemy('B')");e.lv=70;delete e.cid;delete e.boss;e.tier='B';ok(mv(e).every(m=>m.pa.v===1),'an ordinary enemy got stronger');let hi=0;for(let i=0;i<20;i++){const b=ev("genEnemy('S')");b.lv=90;b.boss=1;hi+=mv(b).some(m=>m.pa.v>1);}ok(hi>0,'bosses have no levels');}
/* 4. the name */
G.newLife({name:'Kaede Namikaze',sex:'f',clan:'clan_namikaze',village:'village_konoha',by:81});ok(S().name==='Kaede','name: '+S().name);G.newLife({name:'Kaede',sex:'f',clan:'clan_namikaze',village:'village_konoha',by:81});ok(S().name==='Kaede','name 2');G.newLife({name:'Namikaze',sex:'f',clan:'clan_namikaze',village:'village_konoha',by:81});ok(S().name==='Namikaze','name 3');
console.log('jutsu with three levels: '+with3+' of '+moves+' in '+Object.keys(CL).length+' clans');console.log(bad?'SMOKE-ALLLEVELS: '+bad+' of '+n+' failed':'SMOKE-ALLLEVELS OK, '+n+' checks');process.exit(bad?1:0);
