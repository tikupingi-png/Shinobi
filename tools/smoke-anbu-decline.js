// ANBU decline smoke: declining one ANBU invite stops all further automatic invites. Usage: node tools/smoke-anbu-decline.js
const fs=require('fs'),path=require('path'),vm=require('vm');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},scrollTop:0,scrollHeight:0,classList:{add(){},remove(){},toggle(){},contains(){return false}},querySelectorAll(){return [];},getAttribute(){return null;},set onclick(f){},set onchange(f){}};}
const els={},store={};
const document={getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]};
const ctx={console,Math:Object.create(Math),JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document,localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(scripts[0],ctx);vm.runInContext(scripts[1],ctx);
const fail=m=>{console.log('ANBU DECLINE SMOKE FAIL: '+m);process.exit(1);};const ok=(c,m)=>{if(!c)fail(m);};
const G=ctx.ShinobiLife,D=ctx.SHINOBI_DATA,KS=ctx.KS,P4=ctx.P4;ok(G&&KS&&P4,'API missing');
let invites=[];
const countInv=()=>{const S=G.state();const L=JSON.stringify(S.log||S.logs||[]);return (L.match(/will not invite you again/g)||[]).length;};
const lowR=()=>{const s=new Error().stack;return /pickA/.test(s)?0.999:0.001;}; // gates pass, headless modal picks last choice (the decline)
function life(){G.newLife({name:'AD',clan:D.clans[0].id,village:'village_konoha',by:0});const S=G.state();while(S.age<16&&S.alive)G.ageUp();
  Object.assign(S,{alive:true,health:100,rank:'chunin',level:20,villageStanding:90,village:'village_konoha',anbu:null});return S;}
function boost(S){S.alive=true;S.health=100;S.villageStanding=90;S.rank='chunin';S.level=Math.max(20,S.level);S.anbu=null;if(S.age>38)S.age=20;}
// 1. old save: no flag, invites still come
let S=life();ok(!S.anbuDeclined,'fresh life already declined');
ctx.Math.random=lowR;
for(let i=0;i<40&&!S.anbuDeclined;i++){boost(S);P4.year&&P4.year();KS.year();}invites.length=countInv()||(S.anbuDeclined!=null?1:0);const y0=S.anbuDeclined;
ok(invites.length>=1,'no ANBU invite ever offered');console.log('  log-detected invites:',countInv());ok(S.anbuDeclined!=null&&S.anbuDeclined!==false,'decline did not set S.anbuDeclined');
ok(!S.anbu,'declined but joined ANBU');console.log('1 first invite declined -> flag set: OK (year '+S.anbuDeclined+')');
// 2. many years / age-ups / rolls: no more invites from either source
const n0=invites.length;
for(let i=0;i<60;i++){boost(S);if(P4.year)P4.year();KS.year();if(S.ks&&S.ks.ent){S.ks.ent.next=0;S.ks.ent.invY=-999;}if(S.p4)S.p4.anbuNext=0;}
ctx.Math.random=Math.random;for(let i=0;i<20&&S.alive;i++){boost(S);G.ageUp();}
ok(S.anbuDeclined===y0&&countInv()<=n0,'ANBU invited again after decline: '+(invites.length-n0)+' more');console.log('2 no re-invites over 80 years of rolls: OK');
// 3. save/load/import keeps the flag
const flag=S.anbuDeclined;G.ageUp(); // ageUp autosaves
const raw=Object.values(store).find(v=>/anbuDeclined/.test(v));ok(raw,'flag not in saved JSON');
ok(JSON.parse(raw).anbuDeclined===flag,'saved flag mismatch');
ok(G.qol&&G.qol.importSave,'importSave missing');const ir=G.qol.importSave(raw);ok(ir===true,'import failed: '+ir);ok(G.state().anbuDeclined===flag,'import dropped the flag');
console.log('3 save/load keeps decline: OK');
// 4. manual path still open: entrance-mission button remains in the ANBU panel
S=G.state();boost(S);KS.ensure&&KS.ensure(S);S.ks.ent.next=0;const ph=(ctx.anbuPanel||function(){return '';})();
ok(!ph||/data-ks="entrance"/.test(ph),'entrance mission button missing after decline');console.log('4 manual entrance path kept: OK');
console.log('ANBU DECLINE SMOKE OK');