// v0.5.120 ownclan.js smoke: found a clan, kids inherit name/art/KG, scroll, laws, recruits, rival, heir carries the clan; 30 lives.
const fs=require('fs'),path=require('path'),vm=require('vm');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(sc[0],ctx);vm.runInContext(sc[1],ctx);
const G=ctx.ShinobiLife,OC=ctx.OC;const fail=m=>{console.error('SMOKE-OWNCLAN FAIL: '+m);process.exit(1);};if(!OC)fail('no OC');
// 1. gates + founding with a KG
{G.newLife({name:'Aya',clan:'clan_yuki',village:'village_kiri',sex:'f',by:40});const S=G.state();S.age=17;if(!OC.block())fail('age gate');S.age=20;S.level=20;S.ryo=50000;
 if(!S.kg.kg_ice_release)G.awaken('kg_ice_release','test');const arts=OC.arts();if(!arts.some(a=>a.id==='kg_ice_release'))fail('KG not offered as art');
 if(!OC.found({n:'Hyōga',g:'月',c:'#3e6fb0',wp:'katana',art:'kg_ice_release'}))fail('found failed');const o=OC.s();if(S.name!=='Aya Hyōga')fail('surname '+S.name);if(S.ryo!==30000)fail('cost');
 if(!(S.wn&&S.wn.own.some(i=>i.oc)))fail('no heirloom weapon');if(!o.rv||!ctx.SHINOBI_DATA.clans.some(c=>c.id===o.rv.clan))fail('no rival');if(S.clan!=='clan_oc'||G.playerClans().indexOf('clan_yuki')<0||G.playerClans().indexOf('clan_oc')<0)fail('not a real clan / lost old tree: '+S.clan+' '+G.playerClans());if((S.posts||[]).indexOf('clan_head')<0)fail('not head');
 console.log('founded '+S.name+', rival '+o.rv.clan+': OK');
 G.fam.forceMarry();let kg=0,N=40;for(let i=0;i<N;i++){const k=G.fam.birth();if(!/ Hyōga$/.test(k.name)||!k.oc)fail('kid not in clan: '+k.name);if(k.destiny.kg_ice_release)kg++;}
 if(kg<N*0.35||kg>N*0.95)fail('KG inherit rate '+kg+'/'+N);console.log('kids inherit Ice Release '+kg+'/'+N+': OK');
 // scroll + laws + recruits
 const id=Object.keys(S.learned)[0]||(()=>{const n=G.openNodes.find(n=>n.type==='technique');S.learned[n.id]=1;return n.id;})();
 if(!OC.inscribe(id))fail('inscribe');if(OC.inscribe(id))fail('two inscriptions a year');OC.law('pure');if(!o.law.pure)fail('law');if(!OC.writeLaw('Never bow to the Mizukage'))fail('write law');
 S.ryo=10000;if(!OC.recruit())fail('recruit');const p0=OC.power();for(let y=0;y<5;y++){S.ryo+=0;G.ageUp();}console.log('power '+p0+' → '+OC.power()+', scroll '+o.sc.length+', laws '+Object.keys(o.law)+': OK');
 // heir
 const k=S.kids.find(x=>x.alive&&x.oc);k.age=16;const scId=o.sc[0];if(!G.continueAs(k.id))fail('continueAs');const N2=G.state();if(!N2.oc||N2.oc.gen!==2)fail('clan not carried');if(N2.clan!=='clan_oc')fail('heir not in clan_oc: '+N2.clan);if(!N2.learned[scId])fail('scroll jutsu not learned');console.log('heir '+N2.name+' leads gen '+N2.oc.gen+': OK');}
// 2. Hiden for a KG-less founder
{G.newLife({name:'Ko',clan:'clanless',village:'village_konoha',sex:'m',by:40});const S=G.state();S.age=25;S.level=20;S.ryo=30000;OC.found({n:'Tsurugi'});if(OC.s().art.k!=='hiden')fail('no hiden');G.fam.forceMarry();const k=G.fam.birth();if(!k.hiden)fail('kid no hiden');
 const tr=OC.s().art.id;const lv0=S.mast[tr].lv;k.age=15;G.continueAs(k.id);if(G.state().mast[tr].lv<Math.min(5,lv0>1?3:3))fail('hiden mastery bonus');console.log('hiden '+OC.s().art.n+': OK');}
// 2b. reload registers the clan
{G.newLife({name:'R',clan:'clan_nara',village:'village_konoha',sex:'m',by:40});const S=G.state();S.age=25;S.level=20;S.ryo=30000;OC.found({n:'Kagero'});const j=JSON.stringify(S);delete ctx.CLAN;const s2=JSON.parse(j);s2.oc.n='Kagero2';G.remapLife(s2);if(G.playerClans(s2).indexOf('clan_oc')<0)fail('reload lost clan');console.log('reload: OK');}
// 3. 30 lives with a clan
for(let i=0;i<30;i++){const cl=ctx.SHINOBI_DATA.clans[i%ctx.SHINOBI_DATA.clans.length];G.newLife({name:'L'+i,clan:cl.id,village:cl.villages[0].id,sex:i%2?'m':'f',by:[0,30,45,60][i%4]});let S=G.state();
  for(let y=0;y<60&&S.alive;y++){if(S.age===20){S.level=Math.max(S.level,15);S.ryo+=20000;OC.found({n:'C'+i});}G.ageUp();if(y%10==0){OC.card();G.fam&&ctx.KN.famHTML();}}}
console.log('30 random lives: OK');console.log('SMOKE-OWNCLAN OK');
