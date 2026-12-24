// The five Kage: called because of a real quarrel, moved by what is said and not by dice, four ways to be there, results that last, and the summit of the year 79.
const T=require('./engine-play.js'),path=require('path'),c=T.load(process.argv[2]||path.join(__dirname,'..','index.html')),G=c.ShinobiLife,ev=c.__ev,E=c.ENGINE,U=c.SUMMIT;
const fail=m=>{console.error('SMOKE-SUMMIT FAIL: '+m);process.exit(1);},ok=(x,m)=>{if(!x)fail(m);};c.SL_DEBUG=true;
let seed=9;const R=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
function life(y=82,rank,v='village_konoha'){G.newLife({name:'Aoi',clan:'clanless',village:v,sex:'f',by:y-30});const S=G.state();S.age=30;if(rank)S.rank=rank;ev('QUARREL.on();wdEnsure()');Object.assign(S.world,{qu:{},qo:[],wars:[],warn:{},sms:[],tr:[],sk:{},sp:[],sm:null});return S;}
function quarrel(v,s,o){ev(`QUARREL.start('${v}','courier')`);return Object.assign(G.state().world.qu[v],{s,mx:s,h:70,t:'them',pr:1},o);}
const W=()=>G.state().world,chip=(x,C)=>ev(`EPISODE.apply(['${x}'],ENGINE.plain('as_kage'),{lg:''})`),has=x=>ev(`EPISODE.has('${x}',ENGINE.plain('as_kage'))`),txt=x=>E.text(x,E.plain('as_kage'));
const clean=(x,w)=>{if(/[{}\[\]]|undefined|NaN|null/.test(x))fail(w+': '+x.slice(0,160));};
ok(!E.problems().length,'the engine leaves something out: '+E.problems().map(p=>E.say(p)).join('; '));

// everybody who ever wore a hat has a seat of their own, and every line of it can be said
let hats=0;U.BIG.forEach(v=>{const seen={};for(let y=2;y<100;y++){life(y,'kage',v==='village_konoha'?'village_suna':'village_konoha');const k=U.who(v,y);k.v=v;if(!k.id||seen[k.id])continue;seen[k.id]=1;hats++;const p=E.get('seat',k.id);ok(p&&!p.data.any,'no seat for '+k.id);
  Object.values(p.data).forEach(x=>{if(typeof x==='string')clean(U.line(k,x),k.id);else if(x&&!Array.isArray(x)&&typeof x==='object')Object.values(x).forEach(z=>clean(U.line(k,z),k.id));});}});ok(hats>=26,'only '+hats+' Kage');

// what is said moves them, always the same way: no dice at the table
let S=life(82,'kage');quarrel('village_suna',3);let m=U.start('village_suna','kage');ok(m&&m.K.F.id==='char_gaara_kazekage'&&m.K.F.lean===-1,'Gaara isn’t opposite you');
const p0=JSON.stringify(m),tell=t=>{W().sm=JSON.parse(p0);U.argue(W().sm,t);return JSON.stringify([W().sm.K.F.lean,W().sm.K.A.lean,W().sm.K.B.lean,W().sm.K.C.lean]);};
for(const t of U.TAGS){c.Math.random=()=>.01;const a=tell(t);c.Math.random=()=>.99;ok(a===tell(t),'dice at the table: '+t);}c.Math.random=R;
ok(JSON.parse(tell('truth'))[0]>-1&&JSON.parse(tell('steel'))[0]<-1,'Gaara likes threats better than the truth');ok(/▲|▼/.test(U.head()),'nobody shows that they were moved');ok(!U.hand(W().sm,'steel'),'an argument can be used twice');
W().sm=JSON.parse(p0);U.argue(W().sm,'people');const soft=W().sm.K.C.lean;U.argue(W().sm,'steel');W().sm.K.A.lean;const mixed=W().sm.K.F.lean;W().sm=JSON.parse(p0);const f0=W().sm.K.F.lean;U.argue(W().sm,'steel');ok(mixed-Math.min(3,f0+2)<=W().sm.K.F.lean-f0,'tears first and then the sword is forgiven');
// a line in the paper pleases one and offends another
W().sm=m=JSON.parse(p0);m.K.F.lean=0;U.put(m,'students');ok(m.K.F.lean===2,'his own wish doesn’t please him');U.put(m,'beasts');ok(m.K.F.lean<0&&/cargo/.test(m.say.join(' ')),'he signs what he’d never sign');U.strike(m,'beasts');ok(m.K.F.lean>0&&m.deal.length===1,'crossing it out doesn’t help');
// a treaty: the quarrel is over, it’s written down, and it lasts
['A','B','C'].forEach(k=>m.K[k].lean=1);ok(U.settle(m)==='treaty','no treaty: '+m.out);ok(!W().qu.village_suna&&W().qo.slice(-1)[0].how==='treaty','the quarrel goes on');ok(W().tr.length===1&&has('treaty.students')===false,'the treaty is a year too early');
ok(ev("WLEDGER.eventsFor({})").some(e=>/five Kage/.test(e.summary||'')),'it isn’t in the chronicle');S.age++;ok(has('treaty.students'),'no treaty a year later');ok(U.calmer('village_suna')<1&&/Treaty of the year/.test(ev("wdRelHTML()")),'the treaty isn’t on the page');clean(ev("QUARREL.bar('village_suna')").replace(/<[^>]*>/g,''),'bar');
ok(U.memo({id:'char_gaara_kazekage',n:'Gaara',v:'village_suna'}).length>10,'Gaara doesn’t remember');
U.breakup(W().tr[0],ev('curYear()'));ok(!W().tr.length&&W().qu.village_suna&&has('tornup'),'a broken treaty has no consequence');

// nobody signs: war is near. An empty chair: it’s there
S=life(82,'kage');quarrel('village_iwa',3);m=U.start('village_iwa','kage');m.K.F.lean=-3;ok(U.settle(m)==='war'&&W().warn.village_iwa&&W().qu.village_iwa.s===4,'somebody leaves the table, and nothing happens');W().sm=null;S.age++;ev('QUARREL.year(wdEnsure(),curYear(),null)');ok(ev("!!wdAtWar('village_iwa')"),'no war after the empty chair');
// promises: kept in the paper, or remembered
S=life(82,'kage');quarrel('village_suna',3);m=U.start('village_suna','kage');chip('visit:B');chip('grant:B');const wish=m.deal[0];ok(wish&&m.K.B.pr===wish,'no promise');U.strike(m,wish);ok(U.feel(m.K.B)<0,'a broken promise is forgotten');
chip('grant:C');m.K.F.lean=-1;U.settle(m);ok(W().sp.length===1,'the promise is lost');W().sm=null;S.age++;ok(has('owing'),'nobody writes about it');chip('honour');ok(!has('owing'),'kept and still owed');
// called only when it’s serious, rarely, and not in the year 79 or in a great war
S=life(82,'kage');quarrel('village_kumo',1);ok(!U.call('village_kumo'),'called because of an incident');W().qu.village_kumo.s=2;ok(/Call the five Kage/.test(ev("QUARREL.bar('village_kumo')")),'no button');ok(U.call('village_kumo'),'the Kage can’t call it');ok(U.holds('village_kumo'),'the ladder doesn’t stand still');const h=W().qu.village_kumo.h;
ok(!/Call the five/.test(ev("QUARREL.bar('village_kumo')")),'called twice');c.SL_EN_MANUAL=true;S.age++;ev('QUARREL.year(wdEnsure(),curYear(),null)');ok(W().sm&&W().sm.me==='kage'&&W().qu.village_kumo.h===h,'the year after nobody meets');
ok(E.card()&&/Five Hats/.test(E.card().t),'the summit isn’t the card of the year: '+JSON.stringify(E.card()));
// left in the middle: at New Year it’s settled without you
E.start();ok(E.scene(),'no scene');S.age++;ev('QUARREL.year(wdEnsure(),curYear(),null)');ok(!W().sm&&!S.en.cur&&W().sms.length===1,'an unfinished summit stays for ever');ok(!U.able('village_iwa'),'another summit a year later');S.age+=U.GAP;ok(U.able('village_iwa'),'never again');
S=life(79,'kage');quarrel('village_iwa',4);ok(!U.able('village_iwa'),'two summits in the year 79');S=life(82,'kage');quarrel('village_iwa',4);W().sm=U.make('village_iwa','kage');ev("QUARREL.year(wdEnsure(),curYear(),{n:'war'})");ok(!W().sm,'a summit in a great war');
// the part you play depends on the life
S=life(82,'jonin');let q=quarrel('village_kumo',3);S.stats.intelligence=30;S.stats.ninjutsu=60;S.anbu=null;S.posts=[];ok(U.role(q)==='guard','a jōnin isn’t a guard: '+U.role(q));q.me=20;q.mn='Aoi';ok(U.role(q)==='envoy','whoever found out isn’t sent to talk');S.anbu={active:true};ok(/spy|guard/.test(U.role(q)),'the mask talks');S.anbu=null;S.rank='genin';ok(U.role(q)==='','a genin at the table');S.rank='kage';ok(U.role(q)==='kage','the Kage isn’t the Kage');
S.rank='jonin';S.en.d['summit|as_envoy|doors']=70;ok(U.role(q)==='guard','the same story twice');
// nobody plays: one line, one result, every time
const A={};for(let i=0;i<60;i++){S=life(60+i,null,U.BIG[i%5]);const v=U.BIG[(i+1+i%4)%5];if(v===S.village)continue;quarrel(v,3+i%2,{t:['us','them','third'][i%3]});const s=U.start(v,'');if(!s)fail('no summit '+i);const r=U.auto(s);A[r]=(A[r]||0)+1;ok(!W().sm&&W().sms.length===1,'the quiet summit isn’t over');}ok(Object.keys(A).length>=3,'always the same end: '+JSON.stringify(A));
// all four scripts and the year 79, by many ways, from every village: every text is whole, nobody gets stuck, every end is reached
const M=E.moments().filter(x=>x.kind==='summit'||/after_summit/.test(x.k)),ends={},words={};let plays=0;ok(M.filter(x=>x.kind==='summit').length===5,'a script is missing');
M.forEach(x=>{const my=x.kind==='summit'&&x.en.data.role,N=my?90:12;let wc=0;
 for(let n=0;n<N;n++){S=life(my==='iron'?79:20+n%80,my==='kage'||my==='iron'&&n%3===0||/(^|&)kage/.test(x.d.when||'')?'kage':'jonin',U.BIG[n%5]);S.ryo=50000;S.health=100;S.lineage='s'+n;c.SL_EN_MANUAL=true;if(my==='iron')U.iron();ok(E.preview.start(x.k),x.k+' can’t be opened');let g=0,r;
  for(;g<70;g++){const v=E.preview.scene();ok(v&&v.ch.length,x.k+' #'+(v&&v.n)+': stuck');v.x.concat(v.r||[],v.t,v.p,v.c,v.ch.map(z=>z.t)).forEach(z=>{if(!z)return;clean(z,x.k+' #'+v.n);ok(!/=>| $|  |\bthe the\b|^\w+ yet\. /i.test(z.trim()+'x'),x.k+' #'+v.n+' odd text: '+z);});wc+=v.x.concat(v.r||'').join(' ').split(' ').length;v.c.forEach(z=>{if(/A treaty|Half a page|No signature|An empty chair/.test(z))ends[my+' '+z.slice(3).trim()]=1;});
   const o=v.ch[Math.floor(R()*v.ch.length)];r=E.preview.choose(o.i,o.fight?(R()<.5?'win':'lose'):undefined);ok(r.ok,x.k+': “'+o.t+'” does nothing');if(r.end)break;}ok(g<70,x.k+' goes on for ever');plays++;}E.preview.stop();words[x.d.id]=Math.round(wc/N);});
ok(Object.keys(ends).length>=15,'some ends can’t be reached: '+Object.keys(ends).join(', '));ok(words.table>900&&words.doors>600&&words.chair>500&&words.walls>450,'too short for a story point: '+JSON.stringify(words));
// the year 79: with somebody at the screen the table, for everybody else the old page; both have the alliance
S=life(79,'jonin');c.SL_EN_MANUAL=true;ok(U.iron()&&W().sm.iron&&W().sm.K.C.id==='char_gaara_kazekage','the wrong table in the Land of Iron');ok(E.card()&&/Land of Iron/.test(E.card().t),'no card in 79');S.age++;ev('QUARREL.year(wdEnsure(),curYear(),null)');ok(!W().sm&&S.arc.f.alliance===1,'no alliance if nobody plays');
c.SL_EN_MANUAL=false;S=life(79,'jonin');ok(!U.iron()&&!W().sm,'a quiet life gets a card');
// older saves know nothing of all this
S=life(82,'jonin');['sm','sms','tr','sk','sp'].forEach(k=>delete S.world[k]);quarrel('village_kiri',2);ev('QUARREL.year(wdEnsure(),curYear(),null)');ok(ev("QUARREL.bar('village_kiri')").length>50&&JSON.parse(JSON.stringify(S)).world,'an old save breaks');
console.log('SMOKE-SUMMIT OK: '+hats+' Kage, '+plays+' plays, ends '+Object.keys(ends).length+', quiet '+JSON.stringify(A)+', words '+JSON.stringify(words));
