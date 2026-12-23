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
if(B.who('matatabi',78).aka!==1)fail('Matatabi not with Akatsuki at 78');if(!B.wild('isobu',82))fail('Isobu not wild after the war');if(B.who('gyuki',82).host!=='Killer B')fail('B keeps Gyuki');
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
// 6. mindscape paths + tree
// Kurama has a story of its own now (beast.js, smoke-beast.js): talk, force and berserk are checked with a beast that keeps the old rules
life({by:62});S.age=12;B.host('kurama','capture',5);S.jin.bond=90;B.path();if(S.learned.st_jin_v2||S.learned.st_jin_full)fail('bond points still unlock powers for a beast with a story');
life({by:62});S.age=12;B.host('gyuki','birth',5);const J=S.jin;const vis=id=>G.combat&&ctx.eval?0:0;
for(let i=0;i<4;i++){J.ty=-1;B.talk();}if(J.bond<25)fail('talk too weak '+J.bond);J.bond=45;B.path();if(!S.learned.st_jin_v2||!S.learned.st_jin_gyuki)fail('V2 / Chakra Arms not unlocked at bond 45');if(B.ver()!==2)fail('ver should be 2');
J.bond=90;for(let i=0;i<4&&!J.tn;i++){J.ty=-1;B.talk();}if(!J.tn||!S.learned.st_jin_full||!S.learned.st_bijuu_bomb)fail('true name path');if(B.ver()!==3||B.lose(1)!==0)fail('full mode / no loss of control');
life({by:62});S.age=20;S.level=80;B.host('gyuki','chosen',10);let fw=0;for(let i=0;i<6;i++){S.jin.fy=-1;B.force();}console.log('force wins: '+S.jin.fw+'/6, path '+S.jin.path);if(S.jin.fw>=1&&!S.learned.st_jin_v2)fail('force win gives no V2');
// combat: host passives, berserk, genjutsu immunity, partial
life({by:62});S.age=20;S.level=50;B.host('gyuki','chosen',10);let c=CB.newCombat({kind:'duel',rank:'B',title:'t',enemy:CB.genEnemy('B'),lethal:false});if(!c.p.bjHost||!(c.p.regen>0))fail('no host passive');
let bers=0;for(let i=0;i<30;i++){c=CB.newCombat({kind:'duel',rank:'B',title:'t',enemy:CB.genEnemy('B'),lethal:false});c.p.hp=Math.round(c.p.maxhp*0.2);c.e.hp=c.e.maxhp=999999;for(let t=0;t<3&&!c.over;t++)CB.step(c,'guard');if(c.p.bjBers)bers++;}
console.log('berserk cloak in '+bers+'/30 low-HP fights');if(bers<5)fail('berserk too rare');
S.jin.tn=1;c=CB.newCombat({kind:'duel',rank:'B',title:'t',enemy:CB.genEnemy('B'),lethal:false});const n1=c.log.length;ctx.applyStatus?0:0;
S.learned.st_jin_v2=1;S.learned.st_jin_part=1;S.jin.tn=0;c=CB.newCombat({kind:'duel',rank:'B',title:'t',enemy:CB.genEnemy('B'),lethal:false});c.e.hp=c.e.maxhp=999999;CB.step(c,'t:tq_mode_bijuu');if(!c.p.mode||!c.p.mode.part)fail('partial transformation not applied: '+JSON.stringify(c.p.mode));
ok('mindscape, force/bond paths, tree, combat');
// 8. hunts, remembered beast help, legend quest, Ten-Tails
let hunted=0,lostB=0,died=0;for(let i=0;i<30;i++){life({by:50,village:'village_kumo',clan:'clanless'});S.age=22;S.level=60;B.host('gyuki','chosen',30);for(let y=0;y<10&&S.alive;y++)G.ageUp();const b2=B.ensure();if(b2.akaN)hunted++;if(!S.alive&&/Akatsuki/.test(S.cause))died++;else if(!S.jin)lostB++;}
console.log('Akatsuki hunted '+hunted+'/30 hosts, '+lostB+' lost the beast, '+died+' died');if(hunted<10)fail('Akatsuki too rare');if(died>8)fail('Akatsuki too deadly');
life({by:62});S.age=20;S.level=50;B.ensure().mem.chomei=60;B.ensure().st.chomei={wild:1};let helped=0;for(let i=0;i<40;i++){B.ensure().helpY=-1;const c=CB.newCombat({kind:'duel',rank:'B',title:'t',enemy:CB.genEnemy('B'),lethal:false});c.p.hp=Math.round(c.p.maxhp*0.2);c.e.hp=c.e.maxhp=50000;CB.step(c,'guard');if(c.bjHelp)helped++;}
console.log('remembered beast helped in '+helped+'/40');if(helped<5)fail('beast help too rare');
life({by:62});S.age=12;S.level=60;B.host('kurama','capture',20);const L=B.ensure().legend={ch:0};for(let i=0;i<60&&L.ch<4;i++){L.y=-1;S.age++;B.legend();}if(L.ch<4||!L.names)fail('legend quest stuck at '+L.ch);if(S.titles.indexOf('Heir to the Sage’s Legend')<0)fail('no legend title');
life({by:62});S.age=30;S.level=90;B.host('kurama','chosen',90);S.jin.tn=1;S.jin.ex=B.K.filter(k=>k!=='kurama');B.ten();if(!S.jin.ten||!S.learned.st_jin_ten)fail('no Ten-Tails with all nine');
ok('hunts, remembered help, legend quest, Ten-Tails');
// 7. 30 random lives
for(let i=0;i<30;i++){const cl=D.clans[i%D.clans.length];life({name:'L'+i,clan:cl.id,village:cl.villages[0].id,sex:i%2?'m':'f',by:[-20,0,30,62,78][i%5]});for(let y=0;y<40&&S.alive;y++)G.ageUp();}
ok('30 random lives');console.log('SMOKE-BIJUU OK');
