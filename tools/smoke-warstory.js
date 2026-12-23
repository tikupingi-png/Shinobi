// v0.5.41 war stories: every war opens with a cause and a vow, keeps a chronicle, and ends with an outcome, memorial and medals. ~1 min.
const fs=require('fs'),path=require('path'),vm=require('vm');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(sc[0],ctx);vm.runInContext(sc[1],ctx);
ctx.SL_DEBUG=true;const G=ctx.ShinobiLife,WT=ctx.WT,WY=ctx.WY;const fail=m=>{console.error('SMOKE-WARSTORY FAIL: '+m);process.exit(1);};
if(!WY)fail('no WY api');const pops=[];WY.spy(m=>pops.push(m));
// 1. canon war: a Konoha Chūnin lives through the Second War
G.newLife({name:'W',clan:'clan_senju',village:'village_konoha',sex:'m',by:20});let S=G.state();S.age=15;S.rank='chunin';S.level=40;
for(let i=0;i<12&&S.alive;i++){G.ageUp();S.alive=true;S.health=100;}
let t=S.wy;if(!t)fail('no S.wy');const ww2=t.past.find(a=>a.k==='c:ww2');if(!ww2)fail('Second War did not end into Past wars: '+JSON.stringify(Object.keys(t.a))+' past '+t.past.map(a=>a.k));
const op=pops.find(m=>/War begins/.test(m.tag||''));if(!op||!/Why:/.test(op.text))fail('no opening pop-up with a reason');if(op.choices.length<3)fail('no vow choices for a Chūnin');
const en=pops.find(m=>/War ends/.test(m.tag||''));if(!en)fail('no ending pop-up');
if(ww2.ch.length<4)fail('chronicle too short: '+ww2.ch.length);if(!ww2.out)fail('no outcome');
if(process.env.V){console.log(ww2.ch.map(c=>c.y+' '+c.t).join('\n'));console.log(op.text);}console.log('WW2: '+ww2.n+' '+ww2.s+'-'+ww2.e+' → '+ww2.out+', '+ww2.ch.length+' chapters, vow '+ww2.vow+(ww2.medal?', medal '+ww2.medal:''));console.log('  ending: '+en.text.split('\n').join(' | ').slice(0,400));
console.log('  pop-ups: '+pops.map(m=>m.title).join(' | '));S.alive=true;let h=WY.html();if(!/Past wars/.test(h))fail('no Past wars in War tab');
// 2c. v0.5.43 chapters in three acts
{const chs=pops.filter(m=>/^📖 Chapter/.test(m.title||''));if(chs.length<5)fail('too few chapters: '+chs.length);if(!chs.some(m=>/Act III/.test(m.tag)))fail('no Act III');if(!/Act I\b/.test(chs[0].tag))fail('first chapter not Act I: '+chs[0].tag);
 console.log('chapters: '+chs.map(m=>m.title.replace('📖 ','')+' ['+m.tag.split('· ')[1]+']').join(' | '));if(process.env.V)console.log(chs[chs.length-1].text);}
// 2d. v0.5.44 turning points: at least one per war for a Chūnin; every turning point builds and its choices run
{const tps=pops.filter(m=>/turning point/.test(m.tag||''));console.log('turning points: '+tps.map(m=>m.title).join(' | ')+' → '+(ww2.tp||[]).map(x=>x.t).join(' / '));if(!tps.length||!(ww2.tp||[]).length)fail('no turning point in the Second War');if(!/Turning points/.test(en.text))fail('ending has no turning points');}
{G.newLife({name:'T',clan:'clan_senju',village:'village_konoha',sex:'m',by:20});const s2=G.state();s2.age=17;s2.rank='jonin';s2.level=45;G.ageUp();G.ageUp();const war=WT.wars()[0],a2=WY.arc(war.k);if(!a2)fail('no arc for turning-point test');
 WY.turns.forEach(tp=>{if(!tp.ok(war,a2))return;const m=tp.go(war,a2);if(!m||m.choices.length<2)fail('turning point '+tp.id+' has no choices');m.choices.forEach(c=>{if(s2.alive)c.fn();});});console.log('all turning points ran: '+(a2.tp||[]).length+' choices recorded, crimes '+(a2.crime||0));}
// 2. a world-map war declared by the Kage: opens at once, 8 kills end it in victory with a title
G.newLife({name:'K',clan:'clan_senju',village:'village_konoha',sex:'m',by:0});S=G.state();S.age=30;S.rank='kage';S.ryo=1e6;S.level=60;S.alive=true;G.world.ensure().ap=3;pops.length=0;
ctx.CV.direct(()=>G.world.act('war','village_kusa'));let ww=WT.wars().find(w=>w.kind==='w');if(!ww)fail('no world war');
const a=WY.arc(ww.k);if(!a)fail('world war did not open a story');if(!/War|war/.test(a.n))fail('bad name '+a.n);console.log('world war named: '+a.n+' — '+a.why);
h=WY.html();if(!/War story/.test(h))fail('no War story card');
for(let g=0;g<5;g++){const w2=WT.war(ww.k);if(!w2)break;WT.keys(w2).forEach(q=>{if(!q.dead)WT.keyDown(ww.k+'|'+q.id);});}
const p2=S.wy.past.find(x=>x.k===ww.k);if(!p2)fail('world war story did not end');if(p2.out!=='victory')fail('world war outcome '+p2.out);if(!p2.medal||!S.titles.includes(p2.medal))fail('Kage got no title');
console.log('world war → '+p2.out+', '+p2.me.kill+' kills, title: '+p2.medal);
// 2b. v0.5.42 cast: nemesis, commander, comrade; cast moments every war year; fates in the ending
if(!ww2.cast||!ww2.cast.foe||!ww2.cast.cmd||!ww2.cast.cm)fail('no cast');if(!/👥/.test(op.text)||!/🎯/.test(op.text))fail('opening does not introduce the cast');if(!/🎖️ Commander/.test(en.text))fail('ending has no fates');
console.log('cast: nemesis '+ww2.cast.foe.n+' ('+ww2.cast.foe.st+'), commander '+ww2.cast.cmd.n+' ('+ww2.cast.cmd.st+'), comrade '+ww2.cast.cm.n+' ('+ww2.cast.cm.st+')');
// 3. 40 random lives: stories open and close without errors
let opened=0,ended=0,outs={},kids=0,fates={};
for(let i=0;i<40;i++){const D=ctx.SHINOBI_DATA,cl=D.clans[i%D.clans.length];G.newLife({name:'L'+i,clan:cl.id,village:cl.villages[0].id,sex:i%2?'m':'f',by:[10,25,40,45][i%4]});S=G.state();
  for(let y=0;y<30&&S.alive;y++){G.ageUp();if(S.alive&&S.wy&&y%5===0)WY.html();}
  if(S.wy){opened+=S.wy.past.length+Object.keys(S.wy.a).length;ended+=S.wy.past.length;S.wy.past.forEach(x=>{outs[x.out]=(outs[x.out]||0)+1;if(x.sa<10)kids++;if(x.cast)['foe','cmd','cm'].forEach(r=>{const k=r+':'+x.cast[r].st;fates[k]=(fates[k]||0)+1;});});}}
console.log('40 lives: '+opened+' war stories opened, '+ended+' ended '+JSON.stringify(outs)+', '+kids+' lived through as children');console.log('fates '+JSON.stringify(fates));if(!opened||!ended)fail('no war stories in 40 lives');
// v0.5.46 war boost: 1 in peace, up to 1.5 in Act III
{G.newLife({name:'P',clan:'clan_senju',village:'village_konoha',sex:'m',by:60});const s3=G.state();s3.age=5;if(WY.boost()!==1)fail('boost in peace '+WY.boost());
 G.newLife({name:'B',clan:'clan_senju',village:'village_konoha',sex:'m',by:20});const s4=G.state();s4.age=15;s4.rank='chunin';s4.level=90;const bs=[];for(let i=0;i<8&&s4.alive;i++){s4.health=100;G.ageUp();bs.push(WY.boost());}
 console.log('boost by war year: '+bs.join(', '));if(Math.max(...bs)>1.5||Math.min(...bs.slice(1))<1.2)fail('boost range');}
// v0.5.193: nobody famous calls the name of a stranger
{const setup=(rank,age,rep,known,bounty)=>{G.newLife({name:'D',clan:'clan_senju',village:'village_konoha',sex:'m',by:20});const s=G.state();s.age=age-2;s.by=40-s.age;s.rank=rank;s.level=30;s.rep=rep;s.health=100;s.posts=[];G.ageUp();G.ageUp();s.alive=true;s.rank=rank;s.health=100;s.rep=rep;s.npc={};s.wf={met:{}};s.bb={b:{}};
   const war=WT.wars()[0];if(!war)fail('no war for the duel test');const a=WY.arc(war.k);a.cast=null;WY.cast(war,a);a.duel=0;a.first=0;a.cduel=0;a.act=3;a.cast.foe.st='ok';WY.known();s.wy.known={};
   if(known)s.wy.known[a.cast.foe.cid||a.cast.foe.n]={y:G.curYear()-(known.ago||0),how:known.how};if(bounty)s.bb.b[a.cast.foe.v]=bounty;return {s,war,a,f:a.cast.foe};};
 const why=(...x)=>{const q=setup(...x);return WY.knows(q.f);};
 if(why('genin',13,5))fail('a genin nobody knows is known: '+why('genin',13,5));if(why('chunin',16,40))fail('a chunin nobody knows is known');
 if(!why('jonin',25,80))fail('a famous jonin is unknown');if(!/bingo book/.test(why('genin',14,5,null,90000)))fail('a wanted genin is unknown');if(why('genin',14,5,null,500))fail('a tiny bounty makes nobody famous');
 if(!/gap in the line/.test(why('chunin',17,10,{how:'gap',ago:3})))fail('the first meeting is not remembered');if(why('chunin',17,10,{how:'gap',ago:0}))fail('recognised in the same year');if(why('chunin',17,10,{how:'ran',ago:5}))fail('somebody who ran is remembered');
 let calls=0,first=0,other=0;for(let i=0;i<60;i++){const q=setup('genin',13,5),n0=pops.length;q.s.wt&&(q.s.wt.post=null);WY.castYear(q.war,q.a);const p=pops.slice(n0);if(p.some(m=>/calls your name/.test(m.text||'')))calls++;if(p.some(m=>/The line breaks/.test(m.title||'')))first++;}
 if(calls)fail('a genin was called out by name '+calls+' times');if(!first)fail('the first meeting never happens');
 for(const k of [0,1,2]){for(let i=0;i<8;i++){const q=setup('genin',13,5),n0=pops.length;q.a.cast.cm.st='ok';WY.first(q.war,q.a);const m=pops[n0];if(m.choices.length!==3)fail('first meeting choices');m.choices[k].fn();if(!WY.known()[q.f.cid||q.f.n])fail('first meeting not recorded');}}
 {const q=setup('genin',13,5),n0=pops.length;WY.other(q.war,q.a);if(pops[n0].choices.length!==1)fail('an unknown genin may step out');const r=setup('jonin',25,10),n1=pops.length;WY.other(r.war,r.a);if(pops[n1].choices.length!==2)fail('a jonin may not step out');pops[n0].choices[0].fn();}
 const D=ctx.SHINOBI_DATA,K='char_kitsuchi';if(G.TL[K][0]!==35)fail('Kitsuchi birth year');
 console.log('strangers: 60 genin, 0 called by name, '+first+' first meetings');}
console.log('SMOKE-WARSTORY OK');
