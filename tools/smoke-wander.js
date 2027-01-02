/* The Ōtsutsuki outside the Earth: src/wander.js. node -r ./tools/smoke-shim.js tools/smoke-wander.js [index.html] [lives] [lives|rest]: the two halves can run side by side */
const {load}=require('./engine-play.js');const c=load(process.argv[2]||'index.html');c.SL_DEBUG=1;const ev=s=>c.__ev(s),PART=process.argv[4]||'',LIVES=PART==='rest'?0:+process.argv[3]||36;let n=0;
const ok=(a,t)=>{n++;if(!a)throw new Error(t||'check '+n);},eq=(a,b,t)=>ok(a===b,(t||'')+' '+a+' is not '+b);
const dice=s=>()=>{s=(s*16807)%2147483647;return (s-1)/2147483646;};
const S=()=>ev('S'),W=ev('WANDER'),G=ev('GODEYES'),X=ev('WSC');const BAD=/\{|\bundefined\b|NaN|\[object|null/;
ev('queueModal=(function(q){return function(m){if(window.__see)window.__see(m);if(window.__tap)return window.__tap(m);return q(m);};})(queueModal)');
const seen=new Set();let hold=false,kept=[];c.__see=m=>{if(m.combatSpec)return;const t=[m.title,m.text||'',(m.html||'').replace(/<[^>]+>/g,' ')].concat((m.choices||[]).map(x=>x.text)).join(' ');seen.add(m.title);ok(!BAD.test(t),'text: '+t.slice(0,300));};
const born=(o={})=>{c.Math.random=dice(o.seed||3);c.__tap=null;ev(`newLife({name:'Aki',clan:'clan_otsutsuki',village:'${o.v||'otsu_out'}',sex:'${o.sex||'f'}',by:${o.by==null?40:o.by}})`);ev('modalQ.length=0;modalOn=false');return S();};
const quiet=()=>{kept=[];c.__tap=m=>{kept.push(m);};},q=()=>{const r=kept.concat(ev('modalQ.slice()'));kept=[];ev('modalQ.length=0;modalOn=false');return r;},free=()=>{c.__tap=null;ev('modalQ.length=0;modalOn=false');};
const tap=(m,re)=>{const k=(m.choices||[]).find(x=>re.test(x.text));ok(k,m.title+' has no '+re+': '+(m.choices||[]).map(x=>x.text));if(k.fn)k.fn();return q();};
const grown=(o={})=>{const s=born(o);s.age=o.age||20;s.rank='genin';s.level=o.lv||35;Object.keys(s.stats).forEach(k=>s.stats[k]=o.st||60);s.ot.l=o.l||3;s.ot.s=1;Object.assign(s.ot.w,{sent:1,kin:s.family,at:o.at||'desert',hi:o.hi==null?1:o.hi});s.family=[];s.ot.w.pt={id:o.pt||'kinta',b:o.b==null?70:o.b,by:s.by,k:1};s.by=40-0;return s;};
// the start: nothing of the Earth in it
{const s=born();ok(W.out()&&s.ot.b==='sky'&&!s.ot.a&&!s.ot.f&&s.village==='village_none');eq(s.family.length,2);ok(/red sky/.test(s.log.map(l=>l.t).join()),s.log.map(l=>l.t).join('|'));ok(!ev('wsOn()'));const h=W.page();ok(!BAD.test(h.replace(/<[^>]*>/g,' ')),h);}
{const s=born({by:-40});ok(!ev('wsOn()'),'no Warring States out there');}
{const s=born({v:'village_none'});ok(!s.ot.w,'with the family on the Earth as before');ok(W.why()!=='');}
// every scene of a childhood, every answer
for(const a of Object.keys(X.kid))for(const i of [0,1]){const s=born({seed:+a*7+i});s.age=+a;quiet();W.story();const m=q();eq(m.length,1,'kid '+a);const r=tap(m[0],new RegExp(W.fill(X.kid[a].a[i][0]).slice(0,9).replace(/[?*.]/g,'.')));eq(r.length,1);free();}
// whole lives, everything by chance
const end={};let fr=0,home=0,empty=0,spared=0;for(let i=0;i<LIVES;i++){const s=born({seed:11+i*17,sex:i%2?'m':'f',by:i%4?[30,55,-60][i%3]:10});let g=0;while(S().alive&&g++<46){if(W.out()){const d=W.deeds().filter(x=>!x[3]&&(x[0]!=='door'||ev('R()')<.25)&&(x[0]!=='burn'||ev('R()')<.1));if(d.length&&S().ot.w.act!==ev('curYear()'))W.act(d[Math.floor(ev('R()')*d.length)][0]);ok(!BAD.test(W.page().replace(/<svg.*?<\/svg>|<[^>]*>/g,' ')),'page');}
    const y=ev('curYear()');ev('ageUp()');if(S().alive)eq(ev('curYear()'),y+1,'a year is a year');ev('modalQ.length=0;modalOn=false');S().health=Math.max(60,S().health);}
  const t=S();fr+=W.fruits();const w=t.ot&&t.ot.w||{d:{}};if(!w.out)home++;Object.values(w.d||{}).forEach(x=>x==='empty'?empty++:spared++);end[t.cause||'alive']=(end[t.cause||'alive']||0)+1;
  const j=JSON.stringify(t);ev(`S=migrateProg(JSON.parse(${JSON.stringify(j)}))`);eq(JSON.stringify(S().ot),JSON.stringify(t.ot),'reload');}
let R0='-',R1='-',R2='-';if(PART!=='lives'){
// partners: each kind of ending at the tree
for(const id of Object.keys(X.PT)){for(const [hi,b,re,chk] of [[1,70,/Yes/,s=>s.ot.w.pt===null],[1,70,/Nobody/,s=>s.ot.w.pt&&s.ot.w.d.desert==='spared'],[0,70,/Run away/,s=>s.ot.w.pt&&s.ot.w.d.desert==='spared'],[0,20,/crying/,s=>s.ot.w.pt&&s.ot.w.pt.b>=60]]){
  const s=grown({hi,b,pt:id,age:24,seed:9});s.ot.w.t={w:'desert',y:ev('curYear()')-4,h:100};quiet();W.story();let m=q();eq(m.length,1);const r=tap(m[0],re);ok(chk(S()),id+hi+b+re+JSON.stringify(s.ot.w));r.forEach(x=>c.__see(x));
  if(/Yes/.test(re)){const t=tap(r.filter(x=>/^🌳/.test(x.title))[0],/Take/);const f=tap(t.find(x=>/fruit/.test(x.title)),/Eat/);eq(W.fruits(),1);eq(s.ot.l,5,'level 5');eq(s.ot.w.r,3);eq(s.ot.w.d.desert,'empty');ok(f.some(x=>/first fruit/.test(x.title)));f.forEach(x=>c.__see(x));}free();}
  for(let i=0;i<2;i++){const s=grown({pt:id});s.ot.w.ps=i;quiet();c.Math.random=()=>.1;s.ot.w.y-=3;W.story();const m=q();eq(m.length,1,'partner scene');m[0].choices.forEach(x=>{x.fn();q();});free();}}
for(const [id,w] of [['tsuru','she her her She'],['kinta','he him his He']]){grown({pt:id});eq(W.fill('{he} {him} {his} {He}'),w);}
// nobody under eighteen is given to a tree
{const s=grown({age:17,hi:1});s.ot.w.t={w:'desert',y:ev('curYear()')-4,h:100};quiet();W.story();eq(q().length,0,'the bud waits');free();}
// giving the fruit away, and talking them out of it
{const s=grown({age:24,hi:1});s.ot.w.t={w:'heavy',y:ev('curYear()')-4,h:100};s.ot.w.at='heavy';s.ot.w.th=3;quiet();W.story();ok(!q()[0].choices.some(x=>/rock/.test(x.text)),'three thieves are all there are');free();}
{const s=grown({age:24});s.ot.w.p.desert=3;s.ot.w.t={w:'desert',y:ev('curYear()')-2,h:100};quiet();W.story();let m=q();ok(m[0].choices.some(x=>/talk/.test(x.text)));m=tap(m[0],/talk/);m=tap(m[0],/Pull/);eq(s.ot.w.d.desert,'spared');eq(s.ot.w.r,2);ok(!s.ot.w.t);ok(m.some(x=>/No fruit/.test(x.title)));free();}
// the people and the animals, step by step
for(const at of ['desert','heavy','moon']){const s=grown({at,st:70});quiet();for(let i=0;i<3;i++){s.ot.w.act=null;W.act('ppl');const m=q();eq(m.length,1);tap(m[0],/./);}ok(s.ot.w.p[at]>=3);ok(!W.deeds().some(d=>d[0]==='ppl'));if(X.ani[at]){for(let i=0;i<3;i++){s.ot.w.act=null;W.act('ani');const m=q();m[0].choices.forEach(x=>c.__see({title:x.text}));tap(m[0],/./);}eq(s.ot.w.el[at],'respect');}free();}
{const s=grown({st:20});s.ot.w.a.desert=1;quiet();W.act('ani');ok(!q()[0].choices.some(x=>/Follow/.test(x.text)),'too weak for the test');free();}
// how strong: nobody without a fruit beats Hashirama from level 50, whoever's eaten nearly always does (here in auto-resolve, with nothing but thrown kunai), and somebody who has eaten as well is a real fight
const H=ev("(function(){var c=CHAR.char_hashirama_senju;return canonEnemy?c.name:'';})()");
function duel(f,god,lv,seed){const s=grown({lv,st:62,age:28,l:f?5:4});s.ot.p=0;s.ot.e='kagan';if(f)s.ot.fr=Array.from({length:f},()=>({w:'desert',y:1,of:'x'}));c.Math.random=dice(seed);const r={};const C=ev('newCombat')({kind:'mission',title:'t',rank:'S',noKS:true,enemy:{name:'Hashirama Senju',cid:god?undefined:'char_hashirama_senju',id:god?undefined:'char_hashirama_senju',god,tier:'S',lv:95,base:92,kg:[]}});ev('autoResolve')(C);return C.res==='win';}
const rate=(f,g,lv)=>{let w=0;for(let i=0;i<14;i++)if(duel(f,g,lv,100+i*31))w++;return w;};R0=rate(0,0,50);R1=rate(1,0,50);R2=rate(1,3,80);
ok(R0<=2,'without a fruit '+R0);ok(R1>=10,'with a fruit, and nothing but thrown kunai '+R1);ok(R2<=4,'against somebody with three '+R2);
c.SL_CLANFIGHT=1;
// every eye has its great one, and both elders come once
for(const e of G.IDS){const s=grown({lv:60,l:5,age:30});s.ot.e=e;s.ot.p=0;s.ot.fr=[{w:'desert',y:1,of:'x'}];s.ot.w.el={desert:'respect',heavy:'respect'};c.Math.random=dice(77);const C=ev('newCombat')({kind:'mission',title:'t',rank:'S',noKS:true,enemy:{name:'Daichi Mori',tier:'S',lv:70,base:70,god:1,kg:[]}});C.maxTurns=99;ev('CLANFIGHT').begin(C);
  const before=C.e.hp,f='cf:otsutsuki:p:';go=a=>{if(C.over)return;C.e.moves=[];C.p.skip=0;C.p.sts=Array.isArray(C.p.sts)?[]:C.p.sts;c.INTENT.plan(C);ev('step')(C,a);};go(f+'x');ok(C.e.hp<before,e+' does nothing');for(const k of ['z','z','basic','a','d'])go(k==='basic'?k:f+k);ok(!BAD.test(C.log.join(' ')),C.log.join('\n'));ok(/scorpion|dune/i.test(C.log.join(' '))&&/hill/i.test(C.log.join(' ')),e+' elders: '+C.log.slice(-9).join('|'));ok(!W.summon(ev('CLANFIGHT').find(C,'otsutsuki','p')),'only once');}
// from the Earth and back
{const s=born({v:'village_konoha',by:45});s.age=25;s.rank='jonin';s.level=50;s.ot.l=4;s.ot.p=0;s.ot.s=1;ok(W.why()!=='','somebody who doesn’t know');s.ot.f.t=60;eq(W.why(),'');quiet();W.leave();let m=q();m=tap(m[0],/desert/);ok(W.out()&&s.village==='village_konoha');ev('ageUp()');m=q();ok(m.some(x=>/alone/.test(x.title)),'Lady Kasa brings somebody: '+m.map(x=>x.title));ok(s.ot.w.pt&&!s.ot.w.pt.k);for(let i=0;i<4;i++){ev('ageUp()');q();}
 W.earth();m=q();ok(!W.out()&&/5 years ago/.test(m[0].html),m[0].html);free();ev('ageUp()');ok(S().alive?S().age===31:true);}
{const s=born({v:'village_konoha',by:45});s.age=25;s.ot.l=4;s.ot.p=0;s.ot.s=1;s.ot.f.t=60;quiet();W.leave();tap(q()[0],/Stay/);ok(!s.ot.w,'changed your mind');s.kids.push({id:'k',age:4,alive:true});ok(/supper/.test(W.why()));free();}
for(const by of [30,-45]){const s=grown({age:22,lv:40,by});s.by=by;quiet();W.earth();let m=q();if(by>0){m=tap(m[0],/Suna|Sand/);eq(s.village,'village_suna');eq(s.rank,'chunin');}else{m=tap(m[0],/place/);ok(s.ot.ld&&+ev("gwTiles('_me')")>0,'land of your own');ok(ev('khIsHead()'),'you lead it');}
 free();const a=s.age;for(let i=0;i<6&&S().alive;i++){S().health=90;ev('ageUp()');ev('modalQ.length=0;modalOn=false');}ok(!W.out());}
// an heir of somebody who died out there stands on the Earth, without the fruit
{const s=born({v:'village_konoha',by:45});s.age=50;s.rank='jonin';s.ot.l=5;s.ot.p=0;s.ot.s=1;s.ot.f.t=60;s.ot.fr=[{w:'desert',y:80,of:'x'}];s.kids.push({id:'k1',name:'Ren',sex:'m',age:20,alive:true,stats:JSON.parse(JSON.stringify(s.stats)),blood:{clan_otsutsuki:60},eligible:{clan_otsutsuki:true},destiny:{},traits:[],talents:[],nature:'water',node:'n_k1',rel:80});s.tree.n_k1={id:'n_k1',name:'Ren',clan:'clan_otsutsuki',gen:2,parents:[s.myNode],spouse:null,kids:[],alive:true,age:20};quiet();W.leave();tap(q()[0],/desert/);ok(W.out());ev('S.alive=false;S.cause="test"');ok(ev("continueAs('k1')"),'no heir');q();free();const k=S();ok(k.name.indexOf('Ren')===0&&k.alive,'the heir');ok(!W.out()&&W.fruits()===0&&!(k.ot&&k.ot.w),JSON.stringify(k.ot));ev('ageUp()');ok(!W.out());}
}
console.log('wander: '+n+' checks, '+LIVES+' lives: '+fr+' fruits, '+empty+' worlds empty, '+spared+' spared, '+home+' came down; '+JSON.stringify(end)+'; Hashirama '+R0+'/14 without, '+R1+'/14 with a fruit, '+R2+'/14 against three');
