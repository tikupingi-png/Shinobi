// v0.5.32 smarter dialogue smoke: personalities, context lines, canon talk lines, spoken replies to Interact actions.
const fs=require('fs'),path=require('path'),vm=require('vm');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>null,setItem:()=>{}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(sc[0],ctx);vm.runInContext(sc[1],ctx);ctx.SL_DEBUG=true;
const G=ctx.ShinobiLife,DG=ctx.DG;const fail=m=>{console.error('SMOKE-DIALOG FAIL: '+m);process.exit(1);};if(!DG)fail('no DG');
if(DG.pers('char_naruto_uzumaki')!=='fiery'||DG.pers('char_kakashi_hatake')!=='lazy'||DG.pers('char_hinata_hyuga')!=='shy')fail('canon personalities');
G.newLife({name:'D',clan:'clan_senju',village:'village_konoha',sex:'m',by:40});const S=G.state();S.age=20;S.rank='chunin';S.level=30;
const lines=new Set();const id='char_hiruzen_sarutobi';const n=G.npc?G.npc(id):(S.npc[id]=S.npc[id]||{rel:0,st:'',met:1});
for(const rel of [-60,0,70])for(let i=0;i<20;i++){n.rel=rel;lines.add(DG.speak('c',id,n,null));}
if(lines.size<12)fail('too few distinct lines: '+lines.size);
const war=[...lines].some(l=>/war|front/i.test(l));console.log(lines.size+' distinct Hiruzen lines in a war year; war remarks: '+war);if(!war)fail('no war context in year 60');
const f=S.family[0];for(const a of ['meal','gift','insult','prank'])if(!DG.speak('f',f.id,f,a,'happy'))fail('no reply for '+a);
console.log('sample: '+[...lines].slice(0,4).join(' / '));console.log('SMOKE-DIALOG OK');
