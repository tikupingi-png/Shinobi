// v0.5.56 bingo book: every war NPC is in the book, deeds raise your bounty, the dead are crossed out. ~1 min.
const fs=require('fs'),path=require('path'),vm=require('vm');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(sc[0],ctx);vm.runInContext(sc[1],ctx);
ctx.SL_DEBUG=true;const G=ctx.ShinobiLife,WT=ctx.WT,WY=ctx.WY,BB=ctx.BB;const fail=m=>{console.error('SMOKE-BINGO FAIL: '+m);process.exit(1);};
if(!BB)fail('no BB api');const TABS=['me','war','s','side','dead'];
function allTabs(){TABS.forEach(t=>{const h=BB.html(t);if(!h||/undefined|NaN/.test(h.replace(/data-[a-z]+="[^"]*"/g,'')))fail('tab '+t+' renders undefined/NaN: '+(h.match(/.{60}(undefined|NaN).{40}/)||[''])[0]);});}
// 1. a Konoha Chūnin in the Second War: every key of every front, the enemy Kage, the nemesis are in the book
G.newLife({name:'W',clan:'clan_senju',village:'village_konoha',sex:'m',by:20});let S=G.state();S.age=15;S.rank='chunin';S.level=40;
let checked=0;
for(let i=0;i<10&&S.alive;i++){G.ageUp();S.alive=true;S.health=100;const wars=WT.wars();if(!wars.length)continue;
  const E=BB.entries(),ids=new Set(E.map(e=>e.id));
  wars.forEach(w=>{w.fronts.forEach(v=>{WT.frontKeys(w,v).forEach(q=>{if(!ids.has('k:'+q.id))fail('key '+q.n+' of '+v+' missing from the book');checked++;});});
    const a=WY.arc(w.k);if(a&&a.cast&&a.cast.foe&&a.cast.foe.kid){const e=E.find(x=>x.id==='k:'+a.cast.foe.kid);if(!e||e.tags.indexOf('Nemesis')<0)fail('nemesis '+a.cast.foe.n+' not tagged');}});
  if(i===3){const w=wars[0],v=w.fronts[0],q=WT.frontKeys(w,v).find(x=>!x.dead);const b0=(S.bb&&S.bb.b[v])||0;WT.keyDown(w.k+'|'+q.id);
    const e=BB.find('k:'+q.id);if(!e||!e.dead||e.dead.by!=='you')fail('killed key not crossed out by you');if(!(S.bb.b[v]>b0))fail('no bounty in '+v+' after a key kill');
    if(!/<s>/.test(BB.html('dead'))||!/Killed by you in/.test(BB.html('dead')))fail('Fallen tab has no crossed-out kill');console.log('killed key '+q.n+' → bounty in '+v+': '+S.bb.b[v]);}
  if(!S.bbK){const k=BB.entries().filter(e=>e.kind==='kage');if(k.length){S.bbK=1;console.log('Kage entries: '+k.map(e=>e.n+' ('+e.front+')').join(', '));}}
  allTabs();}
if(!checked)fail('no war keys checked');console.log('keys checked: '+checked);
if(!S.bbK)fail('no enemy Kage in the book');
if(!BB.side().length)fail('no commander/comrade in Your side');console.log('side: '+BB.side().map(e=>e.tags[0]+' '+e.n+(e.dead?' †':'')).join(', '));
const fl=BB.entries().filter(e=>e.g==='K');if(fl.some(e=>!e.dead&&!e.cap&&!BB.flee(e)))fail('Kage-level entry not flee on sight');
// 2. Kage declares a world war, kills 8 keys → broken front deed
G.newLife({name:'K',clan:'clan_senju',village:'village_konoha',sex:'m',by:0});S=G.state();S.age=30;S.rank='kage';S.ryo=1e6;S.level=60;S.alive=true;G.world.ensure().ap=3;
ctx.CV.direct(()=>G.world.act('war','village_kusa'));const ww=WT.wars().find(w=>w.kind==='w');if(!ww)fail('no world war');
const E2=BB.entries();WT.frontKeys(ww,'village_kusa').forEach(q=>{if(!E2.find(e=>e.id==='k:'+q.id))fail('world-war key missing');});
WT.frontKeys(ww,'village_kusa').forEach(q=>WT.keyDown(ww.k+'|'+q.id));if(!S.bb.d.some(d=>/Broke the/.test(d.t)))fail('no broken-front deed');
console.log('Kage bounty: '+BB.total()+' · deeds '+S.bb.d.length+' · grade '+BB.grade());if(BB.grade()!=='K')fail('Kage not Kage-level');
const past=BB.entries().filter(e=>e.past);if(!past.length)fail('past war keys gone from the book');allTabs();
// 3. 30 random lives
let deeds=0,ents=0;for(let i=0;i<30;i++){const D=ctx.SHINOBI_DATA,cl=D.clans[i%D.clans.length];G.newLife({name:'L'+i,clan:cl.id,village:cl.villages[0].id,sex:i%2?'m':'f',by:[10,25,40,45][i%4]});S=G.state();
  for(let y=0;y<30&&S.alive;y++){G.ageUp();if(S.alive&&y%6===0)allTabs();}deeds+=(S.bb?S.bb.d.length:0);ents+=BB.entries().length;}
console.log('30 lives: '+deeds+' deeds, '+ents+' entries');
console.log('SMOKE-BINGO OK');
