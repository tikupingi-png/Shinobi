// v0.5.117 kin.js smoke: Make Love, name pop-up data, twins, prodigy, personalities, family dinner; 30 lives.
const fs=require('fs'),path=require('path'),vm=require('vm');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {appendChild(){},innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{createElement:mkEl,addEventListener(){},getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(sc[0],ctx);vm.runInContext(sc[1],ctx);
const G=ctx.ShinobiLife,KN=ctx.KN;const fail=m=>{console.error('SMOKE-KIN FAIL: '+m);process.exit(1);};if(!KN)fail('no KN');
// 1. Make Love gives babies, blocked when unmarried / young / twice a year
{G.newLife({name:'A',clan:'clan_uchiha',village:'village_konoha',sex:'m',by:40});const S=G.state();S.age=15;if(!KN.block())fail('unmarried not blocked');
 S.age=24;G.fam.forceMarry();S.partner.age=24;S.partner.rel=80;S.rp=50;if(KN.block())fail('blocked: '+KN.block());
 let babies=0,tries=0;for(let y=0;y<12;y++){S.rp=50;S.kin.preg=null;for(let t=0;t<3;t++){tries++;const r=KN.love();if(r&&r!==false)babies++;}}
 if(!babies)fail('no babies from Make Love');if(babies>12)fail('more than one pregnancy a year');console.log('make love: '+babies+' babies from '+tries+' tries over 12 years: OK');
 S.kin.preg=null;S.kin.forceLove=1;S.rp=5;const k=KN.love();if(!k||!k.pers)fail('baby has no personality');
 KN.rename(k,'Itsuki');if(!/^Itsuki/.test(k.name))fail('rename');if(S.tree[k.node].name!==k.name)fail('tree name not renamed');console.log('name your child: '+k.name+': OK');
 S.partner.age=60;S.sex='m';if(!/old/.test(KN.block()))fail('age gate');}
// 2. twins + prodigy
{G.newLife({name:'B',clan:'clan_hyuga',village:'village_konoha',sex:'f',by:40});const S=G.state();S.age=25;G.fam.forceMarry();KN.s().forceTwin=1;KN.s().forceProd=1;const n=S.kids.length;G.fam.birth();
 if(S.kids.length!==n+2)fail('no twins');const a=S.kids[S.kids.length-2],b=S.kids[S.kids.length-1];if(a.twin!==b.id||b.twin!==a.id)fail('twin link');if(!a.prodigy||a.pot<1.8)fail('prodigy');
 const h=KN.famHTML();if(!/twin/.test(h)||!/prodigy/.test(h))fail('card tags');console.log('twins + prodigy: OK');}
// 3. dinner + personalities move bonds; rebels can defect
{G.newLife({name:'C',clan:'clan_nara',village:'village_konoha',sex:'m',by:40});const S=G.state();S.age=30;G.fam.forceMarry();const k=G.fam.birth();k.age=10;k.pers='rebel';k.rel=50;KN.dinner('duty');if(k.rel>=50)fail('rebel liked the lecture');
 const before=S.partner.rel;KN.dinner('talk');console.log('dinner: rebel bond '+k.rel+', partner '+before+'→'+S.partner.rel+': OK');
 let def=0;for(let i=0;i<40;i++){G.newLife({name:'D'+i,clan:'clan_nara',village:'village_konoha',sex:'m',by:40});const s=G.state();s.age=35;G.fam.forceMarry();const kk=G.fam.birth();kk.age=16;kk.pers='rebel';kk.rel=5;for(let y=0;y<5;y++){kk.rel=5;KN.year();}if(kk.defected)def++;}
 if(!def)fail('rebels never defect');console.log('rebels defected: '+def+'/40: OK');}
// 3b. half-bloods at birth get both trees
{let hb=0;for(let i=0;i<40;i++){G.newLife({name:'HB'+i,clan:'clan_nara',village:'village_konoha',sex:'m',by:60});if(G.playerClans().length>1)hb++;}if(hb<3)fail('no half-bloods ('+hb+')');console.log('half-bloods with 2 trees: '+hb+'/40: OK');}
// 4. 30 random lives
for(let i=0;i<30;i++){const cl=ctx.SHINOBI_DATA.clans[i%ctx.SHINOBI_DATA.clans.length];G.newLife({name:'L'+i,clan:cl.id,village:cl.villages[0].id,sex:i%2?'m':'f',by:[0,30,45,60][i%4]});let S=G.state();
  for(let y=0;y<60&&S.alive;y++){G.ageUp();if(S.partner&&S.partner.alive&&y%3==0){S.rp=3;KN.love();}if(y%10==0)KN.famHTML();}}
console.log('30 random lives: OK');console.log('SMOKE-KIN OK');
