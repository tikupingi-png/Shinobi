// Offices and headlines follow what happened in this life: the same Kage inside and outside the village, no dead person in office or in the news.
const T=require('./engine-play.js'),assert=require('assert/strict');
const c=T.load(process.argv[2]||'index.html'),ev=c.__ev,G=c.ShinobiLife,W=c.WLEDGER,A=n=>'char_'+n;c.SL_DEBUG=true;c.console.error=()=>{};
let S;function life(o={}){G.newLife({name:'T',by:o.by||20,clan:'clanless',village:'village_'+(o.v||'konoha'),sex:'f'});S=G.state();ev('stS()');W.ensure(S);S.rank='genin';Object.entries(o.save||{}).forEach(([n,y])=>S.saved[A(n)]=y);Object.entries(o.kill||{}).forEach(([n,y])=>W.recordDeath(A(n),{year:y,cause:'t',killer:'unknown'}));return S;}
const at=y=>S.age=y-S.by,kage=(v,y)=>{at(y);const k=ev(`kageOf('village_${v}',${y})`);return k?k.c.id.slice(5)+' '+k.title:'-';},news=y=>{at(y);return ev(`erNewsYear(${y})`)||'';};
// 1. the familiar line
life();for(const [y,w] of [[20,'hashirama_senju First'],[30,'tobirama_senju Second'],[40,'hiruzen_sarutobi Third'],[62,'minato_namikaze Fourth'],[70,'hiruzen_sarutobi Third'],[77,'tsunade_senju Fifth'],[85,'kakashi_hatake Sixth'],[95,'naruto_uzumaki Seventh']])assert.equal(kage('konoha',y),w+' Hokage');
assert.equal(kage('suna',77),'gaara_kazekage Fifth Kazekage');assert.equal(kage('kumo',35),'third_raikage Third Raikage');assert(/Tsunade becomes the Fifth Hokage.*Gaara becomes the Fifth Kazekage/.test(news(76)));
assert(/Tobirama Senju becomes the Second Hokage/.test(news(26))&&/Hiruzen Sarutobi becomes the Third Hokage/.test(news(32)));const plain=[];life();for(let y=1;y<=80;y++)plain.push(news(y)||(y===65&&ev("CRISIS.plan()?.def.id==='envoy'")?'the birthday tells it itself':''));
at(65);assert(!news(65));S.crisis={active:null,past:{envoy:{y:65,end:'given',title:'t',text:['x']}}};S.ledger.flags['env.played']=true;assert(/Hyūga heiress.*coffin goes to Kumo/.test(news(65)),'and afterwards it is in the news');delete S.ledger.flags['env.played'];S.crisis=null;
assert(plain.filter(Boolean).length>=44,'the familiar headlines are still printed: '+plain.filter(Boolean).length);
// 2. rescued Kage
life({save:{minato_namikaze:62}});for(const y of [63,70,77,85,94])assert.equal(kage('konoha',y),'minato_namikaze Fourth Hokage');assert.equal(kage('konoha',95),'naruto_uzumaki Fifth Hokage');assert(!/Tsunade/.test(news(76))&&/Gaara becomes/.test(news(76)),news(76));at(77);
at(76);assert(!ev("ER_BY.n_tsunade.pre()"),'nobody is made Hokage beside him');
life({save:{minato_namikaze:62},kill:{minato_namikaze:70}});assert.equal(kage('konoha',71),'hiruzen_sarutobi Third Hokage');assert.equal(kage('konoha',77),'tsunade_senju Fifth Hokage');
life({save:{rasa_kazekage:75}});assert.equal(kage('suna',80),'rasa_kazekage Fourth Kazekage');assert.equal(kage('suna',83),'gaara_kazekage Fifth Kazekage');assert(!/Gaara/.test(news(76))&&/Tsunade/.test(news(76)));
life({save:{second_raikage:32}});assert.equal(kage('kumo',38),'second_raikage Second Raikage');assert.equal(kage('kumo',41),'third_raikage Third Raikage');
life({save:{tobirama_senju:32}});assert.equal(kage('konoha',34),'hiruzen_sarutobi Third Hokage');life({save:{hashirama_senju:26}});assert.equal(kage('konoha',28),'tobirama_senju Second Hokage');
// 3. the dead do nothing in the papers and hold nothing
life({kill:{orochimaru:60}});assert(/Akatsuki/.test(news(72))&&!/Orochimaru/.test(news(72)),news(72));
life({kill:{tsunade_senju:74}});assert(!/Tsunade/.test(news(76))&&/Gaara/.test(news(76)));assert(!/tsunade/.test(kage('konoha',77)));life({kill:{gaara_kazekage:73}});assert(!/Gaara/.test(news(76))&&/Tsunade/.test(news(76)));
life({kill:{sasuke_uchiha:73}});assert(!/Sasuke/.test(news(76)));life({kill:{itachi_uchiha:64}});assert(!/Itachi/.test(news(66)));
const names=ev("D.chars.filter(c=>TL[c.id]&&TL[c.id][1]>20).map(c=>[c.id,c.name])");for(const [id,n] of names){life();W.recordDeath(id,{year:15,cause:'t',killer:'unknown'});for(let y=16;y<=80;y++){const t=news(y);if(t.includes(n))assert(/\b(dies?|died|killed?|dead|death|falls|gives his life|survive|does not come home)\b/i.test(t),n+' '+y+': '+t);}}
// 4. real years: the seat in your own village and the view from abroad agree, also after a reload
const run=(v,look,o,from,to)=>{life({...o,v,by:from-20});at(from-1);const out={};for(let y=from;y<=to;y++){S.health=100;S.rank='genin';S.trauma=0;G.ageUp();if(!S.alive){S.alive=true;S.health=100;}if(c.CRISIS.active())c.CRISIS.abandon();if(y%5===0){const s=JSON.parse(JSON.stringify(S));Object.keys(S).forEach(k=>delete S[k]);Object.assign(S,s);}
  const yy=S.by+S.age;out[yy]=v===look&&S.pol&&S.pol.seat?S.pol.seat.n:(c.P4.kageNow('village_'+look,yy)||{}).n;}return out;};
for(const [look,o,from,to,want] of [['konoha',{save:{hiruzen_sarutobi:75}},76,82,{78:'Tsunade',81:'Kakashi Hatake'}],['konoha',{save:{minato_namikaze:62}},63,97,{64:'Minato Namikaze',80:'Minato Namikaze',96:'Naruto Uzumaki'}],['suna',{save:{rasa_kazekage:75}},76,85,{78:'Rasa',84:'Gaara'}],['konoha',{save:{tobirama_senju:32}},33,40,{35:'Hiruzen Sarutobi'}]])
  for(const v of [look,'kiri']){const r=run(v,look,o,from,to);for(const [y,n] of Object.entries(want))assert.equal(r[y],n,`${look} ${y} seen from ${v}`);}
// 5. an old save with a rescued Kage who overstayed catches up; a child inherits the line
life({save:{tobirama_senju:32},by:20});at(44);G.ageUp();S.pol.seat={id:A('tobirama_senju'),n:'Tobirama Senju',t:'Second Hokage',c:1,since:27};if(S.alive){G.ageUp();if(S.alive)assert.equal(S.pol.seat.n,'Hiruzen Sarutobi','an older save');}
life({save:{minato_namikaze:62},by:40});at(70);G.fam.forceMarry();let k=G.fam.birth();if(Array.isArray(k))k=k[0];k.age=15;assert(G.continueAs(k.id)!==false);S=G.state();assert.equal(kage('konoha',72),'minato_namikaze Fourth Hokage','the heir lives in the same world');
// 6. a Fourth Hokage who lived is there when his village is attacked; the finals change how Leaf and Sand stand to each other
c.SL_CRISIS_MANUAL=true;c.SL_ANYONE=true;const C=c.CRISIS;const play=(id,v,y,o)=>{life({...o,v,by:y-25});at(y);S.rank='jonin';S.level=80;Object.keys(S.stats).forEach(k=>S.stats[k]=80);assert(C.start(id),id);const seen=JSON.stringify(C.active());let g=0;while(C.active()&&g++<70){const r=C.routes().filter(x=>x.st==='open');if(!r.length){C.wait();continue;}const x=r[Math.floor(Math.random()*r.length)],q=C.choices(x.id).filter(z=>z.ok);if(!q.length){C.wait();continue;}C.choose(x.id,q[Math.floor(Math.random()*q.length)].id,'win');}return seen+JSON.stringify(C.ensure().past[id]);};
for(let i=0;i<4;i++){const t=play('pain','konoha',79,{save:{minato_namikaze:62}});assert(/three prongs/.test(t)&&/Minato (finds|goes)/.test(t),'Minato defends his village');assert(!/Minato/.test(play('pain','konoha',79,{})));}
const suna=ev("Object.keys(CRISIS.defs).filter(k=>/crush/.test(k))");let moved=0;for(let i=0;i<6;i++)for(const [id,v,w] of suna.map(k=>[k,C.defs[k].village.slice(8),C.defs[k].village==='village_konoha'?'village_suna':'village_konoha'])){play(id,v,C.defs[id].year||75,{});const r=S.world.rel[w]||0;assert(Math.abs(r)<=100);if(r)moved++;}assert(moved>=6,'relations moved '+moved+' '+suna);
console.log('SMOKE-OUTCOMES OK: '+names.length+' people taken out of history, one at a time');
