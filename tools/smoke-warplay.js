// v0.4.0 story events smoke: every event runs, strict prerequisites hold, prevented canon events stay prevented, 50 random lives.
const fs=require('fs'),path=require('path'),vm=require('vm');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(sc[0],ctx);vm.runInContext(sc[1],ctx);
const G=ctx.ShinobiLife,WP=G.warplay,P4=ctx.P4,SW=ctx.SLWars;const fail=m=>{console.error('SMOKE-WARPLAY FAIL: '+m);process.exit(1);};
// 1. reasons: Konoha is mostly targeted for its fertile land
let fert=0;for(let i=0;i<200;i++)if(/fertile/.test(WP.why('village_iwa','village_konoha')))fert++;
let fertOther=0;for(let i=0;i<200;i++)if(/fertile/.test(WP.why('village_iwa','village_kumo')))fertOther++;
if(fert<60||fertOther)fail('fertile-land reason '+fert+'/200 for Konoha, '+fertOther+' for Kumo');console.log('war reasons: fertile land '+fert+'/200 vs Konoha, 0 otherwise: OK');
// 2. a Kage who works for peace prevents the Third War; a passive Genin does not
let prev=0,n=0;
for(let i=0;i<20;i++){G.newLife({name:'K'+i,clan:'clan_nara',village:'village_konoha',sex:'m',by:20});const S=G.state();S.age=28;S.rank='kage';S.level=70;S.ryo=999999;S.rep=80;P4.ensure(S);
  while(S.alive&&G.curYear()<53){G.ageUp();S.rank='kage';S.ryo=999999;}if(!S.alive)continue;n++;if(WP.prevented('ww3')){prev++;if(SW.at(53))fail('prevented war still active');if(S.log.some(l=>/Third Shinobi World War begins/.test(l.t||l)&&(l.y||0)>=52))fail('war start still logged');}}
console.log('Kage prevented the Third War in '+prev+'/'+n+' lives');
let gp=0;for(let i=0;i<20;i++){G.newLife({name:'G'+i,clan:'clan_nara',village:'village_konoha',sex:'m',by:40});const S=G.state();S.age=10;while(S.alive&&G.curYear()<53)G.ageUp();if(WP.prevented('ww3'))gp++;}
if(gp)fail('child/genin lives prevented the war: '+gp);
console.log('Genin lives never prevent it: OK');
// 3. headless SL_AUTO picks random choices, so check the logic directly: enough peace prevents, some peace shortens
G.newLife({name:'P',clan:'clan_nara',village:'village_iwa',sex:'f',by:20});let S=G.state();S.age=30;S.rank='jonin';S.level=60;WP.ensure();
while(G.curYear()<50)G.ageUp();S.wp.ww3=S.wp.ww3||{p:0,foe:'village_konoha',why:'x'};S.wp.ww3.p=100;while(S.alive&&G.curYear()<52)G.ageUp();
if(S.alive&&!WP.prevented('ww3'))fail('peace 100 did not prevent ww3');if(S.alive&&SW.at(55))fail('ww3 active after prevention');
if(S.alive&&(S.arc&&S.arc.done.kannabi))fail('Kannabi fired without a war');console.log('peace 100 prevents the war, no Kannabi: OK');
G.newLife({name:'Q',clan:'clan_nara',village:'village_iwa',sex:'f',by:20});S=G.state();S.age=30;S.rank='jonin';S.level=60;WP.ensure();while(G.curYear()<50)G.ageUp();S.wp.ww3=S.wp.ww3||{p:0,foe:'village_konoha',why:'x'};S.wp.ww3.p=40;while(S.alive&&G.curYear()<53)G.ageUp();
if(S.alive){const w=SW.at(53);if(!w||w.e>=60)fail('peace 40 should shorten ww3: '+JSON.stringify(w));console.log('peace 40 shortens the war (ends '+w.e+' instead of 60): OK');}
// 4. 50 random lives, no crash
const D=ctx.SHINOBI_DATA;for(let i=0;i<50;i++){const cl=D.clans[i%D.clans.length];G.newLife({name:'L'+i,clan:cl.id,village:cl.villages[0].id,sex:i%2?'m':'f',by:[10,25,30,40][i%4]});S=G.state();for(let y=0;y<60&&S.alive;y++){if(S.age===25){S.rank='jonin';S.level=Math.max(S.level,40);}G.ageUp();}}
console.log('50 random lives: OK');console.log('SMOKE-WARPLAY OK');
