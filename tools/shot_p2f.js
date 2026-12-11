const path=require('path'),fs=require('fs'),cp=require('child_process');const {webkit}=require('playwright');
const APP=path.join(__dirname,'..'),OUT='/workspace/shinobi/app-p2f-shots';
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);const vm=require('vm');
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},scrollTop:0,scrollHeight:0,classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},getAttribute(){return null;},set onclick(f){},set onchange(f){}};}
const els={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem(){return null},setItem(){}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(scripts[0],ctx);vm.runInContext(scripts[1],ctx);
const G=ctx.ShinobiLife;G.newLife({name:'Toneri',sex:'m',clan:'clan_hyuga',village:'village_konoha'});const S=G.state();
S.level=95;S.rank='jonin';S.sp=500;S.age=30;Object.keys(S.stats).forEach(k=>S.stats[k]=95);S.kg.kg_byakugan={stage:4,mastery:100};S.kg.kg_tenseigan={stage:4,mastery:100};
const all=G.clanNodes('clan_hyuga');for(let p=0;p<8;p++)all.forEach(n=>{if(!G.nodeBlock(n))G.learn(n.id);});
const save=JSON.stringify(S);
(async()=>{const b=await webkit.launch();const pg=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
await pg.goto('file://'+path.join(APP,'index.html'));await pg.evaluate(s=>{localStorage.setItem('shinobiLifeSave_v2',s);},save);await pg.reload();await pg.waitForTimeout(600);
await pg.evaluate(()=>{const G=window.ShinobiLife;G.setTab('skills');});await pg.waitForTimeout(300);
const sel=await pg.$('select');if(sel){const opts=await sel.$$eval('option',o=>o.map(x=>[x.value,x.textContent]));const t=opts.find(o=>/tenseigan/i.test(o[0]+o[1]));if(t){await sel.selectOption(t[0]);await pg.waitForTimeout(400);}}
await pg.evaluate(()=>{const sc=[...document.querySelectorAll('#main *')].filter(e=>e.scrollHeight>e.clientHeight+20&&/(auto|scroll)/.test(getComputedStyle(e).overflowY));sc.forEach(e=>e.scrollTop=0);window.scrollTo(0,0);});await pg.waitForTimeout(300);
await pg.screenshot({path:path.join(OUT,'p2f-tenseigan-tree-390.png')});
const txt=await pg.evaluate(()=>document.body.innerText);console.log('tree has golden wheel:',/Golden Wheel/.test(txt),'gravity:',/Gravity Pull/.test(txt));
await b.close();})();
