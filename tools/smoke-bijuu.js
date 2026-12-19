// bijuu.js smoke: canon holders, wandering, sightings, calamities, Warring States block, hosting, capture, 30 random lives.
const fs=require('fs'),path=require('path'),vm=require('vm');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;vm.createContext(ctx);vm.runInContext(sc[0],ctx);vm.runInContext(sc[1],ctx);
const G=ctx.ShinobiLife,D=ctx.SHINOBI_DATA,B=ctx.BJ,CB=G.combat;const fail=m=>{console.error('SMOKE-BIJUU FAIL: '+m);process.exit(1);};const ok=m=>console.log(m+': OK');
let S;const life=(o)=>{o=Object.assign({name:'T',clan:'clan_nara',village:'village_konoha',sex:'m',by:40},o||{});G.newLife(o);S=G.state();if(o.by<0&&S.by!==o.by)S.by=o.by;return S;}; // Warring States era may not exist yet: force the birth year
// 1. canon holders
life({by:60});if(B.who('kurama',65).host!=='Naruto Uzumaki')fail('Kurama host at 65');if(!B.wild('shukaku',3))fail('Shukaku should be wild at year 3');
if(B.who('matatabi',77).aka!==1)fail('Matatabi not with Akatsuki at 77');if(!B.wild('isobu',82))fail('Isobu not wild after the war');if(B.who('gyuki',82).host!=='Killer B')fail('B keeps Gyuki');
if(!B.wild('kurama',-10))fail('Warring States beasts wild');ok('canon holders by year');
// 2. wandering stays near home, news + calamity
life({by:-20});S.age=10;const b=B.ensure();for(let i=0;i<30;i++)B.wander();const reg=Object.keys(b.loc);if(reg.length!==9)fail('9 wild beasts in Warring States, got '+reg.length);
let home=0;for(let i=0;i<200;i++){B.wander();if(B.D.songoku.reg.indexOf(b.loc.songoku)>=0)home++;}if(home<120)fail('Son Goku strays too far ('+home+'/200)');
b.loc.kurama='fire';b.nx.kurama='fire';delete b.cal[G.curYear()];let n0=S.log.length;for(let i=0;i<20&&!b.cal[G.curYear()];i++)B.calamity();if(!b.cal[G.curYear()])fail('no calamity with Kurama in the Land of Fire');
b.loc.shukaku='rivers';b.nx.shukaku='fire';B.news();if(!S.log.some(l=>/Beast sighting/.test(l.t)))fail('no sighting news');ok('wandering, sightings, calamity');
// 3. Warring States block
for(let i=0;i<40;i++){life({by:-20,village:'village_konoha'});for(let y=0;y<15&&S.alive;y++)G.ageUp();if(S.jin)fail('jinchuriki during the Warring States');}
life({by:-20});S.age=15;if(B.host('kurama','capture',10))fail('bjMakeHost allowed in Warring States');ok('Warring States: no jinchuriki');
// 4. hosting at birth / chosen
let born=0;for(let i=0;i<150;i++){life({by:65,village:'village_kumo',clan:'clanless'});G.ageUp();G.ageUp();if(S.jin){born++;if(['matatabi','gyuki'].indexOf(S.jin.k)<0)fail('Kumo host got '+S.jin.k);}}
console.log('born jinchuriki in Kumo: '+born+'/150');if(born<1||born>20)fail('birth rate off');
life({by:62});S.age=1;S.jin={b:'Nine-Tails',n:9,bond:20};B.ensure();G.ageUp();if(S.jin.k!=='kurama'||S.jin.path!=='hostile')fail('old save jin not migrated');ok('hosting + migration');
// 5. capture path
life({by:3,clan:'clan_senju'});S.age=20;S.level=60;if(B.apex())fail('apex without power');S.kg.kg_mokuton={stage:1};if(!B.apex())fail('wood release should be apex');
B.seal('shukaku','wild');let st=B.ensure().st.shukaku;if(!st)fail('no seal state');
life({by:3,clan:'clan_senju'});S.age=20;B.host('shukaku','capture',10);if(!S.jin||S.jin.k!=='shukaku'||B.who('shukaku').you!==1)fail('capture host');
life({by:0});S.age=9;B.ensure().st.isobu={jar:1};B.ensure().summit=0;B.summit();if(B.who('isobu').jar)fail('summit did not hand out jar');ok('capture, seal choices, summit');
const acts=B.acts();console.log('screen actions: '+acts.length);
// 6. 30 random lives
for(let i=0;i<30;i++){const cl=D.clans[i%D.clans.length];life({name:'L'+i,clan:cl.id,village:cl.villages[0].id,sex:i%2?'m':'f',by:[-20,0,30,62,78][i%5]});for(let y=0;y<40&&S.alive;y++)G.ageUp();}
ok('30 random lives');console.log('SMOKE-BIJUU OK');
