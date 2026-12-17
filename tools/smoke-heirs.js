// v0.5.31 stronger children smoke: kids level, rank up, learn jutsu, can be trained, keep it all when you play on as them; 30 lives.
const fs=require('fs'),path=require('path'),vm=require('vm');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(sc[0],ctx);vm.runInContext(sc[1],ctx);
const G=ctx.ShinobiLife,HR=ctx.HR;const fail=m=>{console.error('SMOKE-HEIRS FAIL: '+m);process.exit(1);};if(!HR)fail('no HR');
// 1. raise kids to 20
const ranks={},pls=[];let lvs=[],js=0,n=0;
for(let i=0;i<12;i++){G.newLife({name:'P'+i,clan:['clan_uchiha','clan_hyuga','clan_nara','clanless'][i%4],village:'village_konoha',sex:i%2?'m':'f',by:40});const S=G.state();S.age=22;S.level=30;
  G.fam.forceMarry();const k=G.fam.birth();for(let y=0;y<20&&S.alive&&k.alive;y++){S.tp=5;G.ageUp();if(y%2==0&&S.alive)HR.train(k.id);}
  if(!k.alive||!S.alive)continue;n++;ranks[k.rank]=(ranks[k.rank]||0)+1;lvs.push(k.lv);js+=k.jutsu.length;pls.push(HR.pl(k));
  if(Object.values(k.stats).some(v=>v>100))fail('stat over 100');}
if(!n)fail('no kid reached 20');lvs.sort((a,b)=>a-b);
console.log(n+' kids at 20: ranks '+JSON.stringify(ranks)+', LV '+lvs[0]+'-'+lvs[lvs.length-1]+' (median '+lvs[lvs.length>>1]+'), avg jutsu '+(js/n).toFixed(1)+', PL '+Math.min(...pls)+'-'+Math.max(...pls));
if(lvs[lvs.length>>1]<20)fail('kids too weak');if(js/n<2)fail('kids learn too few jutsu');if(!ranks.chunin&&!ranks.jonin)fail('no kid above Genin');
// 1b. prodigies (potential 1.5+) can match Kakashi: Genin 5, Chūnin 6, Jōnin ~12-13; normal kids stay slower
{const ag={g:[],c:[],j:[]};let nj=0,N=20;for(let i=0;i<N;i++){G.newLife({name:'Q'+i,clan:'clan_hatake',village:'village_konoha',sex:'m',by:40});const S=G.state();S.age=24;S.level=40;G.fam.forceMarry();const k=G.fam.birth();k.pot=1.8;const seen={};
  for(let y=0;y<16&&S.alive&&k.alive;y++){S.tp=5;G.ageUp();if(k.age>=4)HR.train(k.id);if(!seen[k.rank]){seen[k.rank]=k.age;}}
  if(seen.genin!=null)ag.g.push(seen.genin);if(seen.chunin!=null)ag.c.push(seen.chunin);if(seen.jonin!=null){ag.j.push(seen.jonin);if(seen.jonin<=13)nj++;}}
 const mn=a=>a.length?Math.min(...a):'-';console.log('prodigies: youngest Genin '+mn(ag.g)+', Chūnin '+mn(ag.c)+', Jōnin '+mn(ag.j)+'; Jōnin by 13: '+nj+'/'+N);
 if(mn(ag.j)>13||nj<N/3)fail('prodigies do not reach Jōnin like Kakashi');if(mn(ag.g)<5||mn(ag.j)<12)fail('too young');}
// 2. card shows rank/level/power + train button
{G.newLife({name:'C',clan:'clan_nara',village:'village_konoha',sex:'m',by:40});const S=G.state();S.age=30;G.fam.forceMarry();const k=G.fam.birth();k.age=10;}const h=HR.famHTML();if(!/LV \d+/.test(h)||!/kidtrain/.test(h)||!/⚡/.test(h))fail('kid card missing info');console.log('kid card: OK');
// 3. continue as the kid keeps level, rank, jutsu
{const S=G.state();const k=S.kids.find(x=>x.alive);if(k){const lv=k.lv,j=k.jutsu.length;G.continueAs(k.id);const N=G.state();if(N.level<lv)fail('level lost '+N.level+'<'+lv);if(Object.keys(N.learned).length<j)fail('jutsu lost');console.log('play on as child: LV '+N.level+', '+N.rank+', '+Object.keys(N.learned).length+' jutsu: OK');}}
// 4. old kids without lv migrate
{G.newLife({name:'O',clan:'clan_nara',village:'village_konoha',sex:'m',by:40});const S=G.state();S.age=40;G.fam.forceMarry();const k=G.fam.birth();k.age=14;delete k.lv;HR.ensure(k);if(!(k.lv>1)||k.rank!=='genin')fail('old kid migration');console.log('old save kid: LV '+k.lv+' '+k.rank+': OK');}
// 5. 30 lives
for(let i=0;i<30;i++){const cl=ctx.SHINOBI_DATA.clans[i%ctx.SHINOBI_DATA.clans.length];G.newLife({name:'L'+i,clan:cl.id,village:cl.villages[0].id,sex:i%2?'m':'f',by:[30,45,55,60][i%4]});let S=G.state();
  for(let y=0;y<60&&S.alive;y++){G.ageUp();if(y%10==0)HR.famHTML();}}
console.log('30 random lives: OK');console.log('SMOKE-HEIRS OK');
