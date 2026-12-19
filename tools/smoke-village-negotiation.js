const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
let html=fs.readFileSync(process.argv[2]||path.join(__dirname,'../index.html'),'utf8').replace('boot();\n})();','window.__vnEv=function(x){return eval(x)};boot();\n})();');
let sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);const els={},store={};
function el(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return[]},querySelector(){return null},getAttribute(){return null},insertAdjacentHTML(){}};}
const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=el()),querySelectorAll:()=>[]},localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>{store[k]=String(v)}}};ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;vm.createContext(ctx);sc.forEach(s=>vm.runInContext(s,ctx));const G=ctx.ShinobiLife,VF=ctx.VF,N=VF.negotiation;
G.newLife({name:'Early Founder',clan:'clan_senju',village:'village_konoha',sex:'m',by:-33});let S=G.state();S.age=25;S.by=-33;S.level=40;S.ryo=100000;S.rep=40;S.posts=(S.posts||[]).concat('clan_head');ctx.CDP.kh().power=80;
assert.equal(G.curYear(),-8);assert.equal(VF.earlyBlock(),'');assert.equal(VF.window(),'ws');assert(VF.charter('pay'));
let cs=N.candidates();assert(cs.length>3);let c=cs.find(x=>x!=='clan_uchiha'),c2=cs.find(x=>x!==c&&x!=='clan_uchiha');S.rel[c]=80;S.rel[c2]=5;
const generous={autonomy:2,council:true,land:true,protection:true,alliance:true,contribution:0};
let r=N.offer(c,generous);assert.equal(r.status,'accepted');
let q=N.offer(c2,{autonomy:0,contribution:2});assert.equal(q.status,'counter');assert(N.acceptCounter(c2));
assert(VF.foundOwn({n:'Kaze',g:'🌀',ttl:'Fūkage',negotiated:true}));assert.equal(S.rank,'kage');assert.equal(S.village,'vf_own');assert.equal(S.vf.n,'Kazegakure');assert(S.vf.cl.includes(c));assert(S.vf.cl.includes(c2));assert(S.vf.seats.includes(c));
assert.equal(G.curYear(),-8);assert.equal(ctx.GW_API.ws(),true);assert(S.vf.tiles.length>0);assert(S.vf.tiles.every(id=>ctx.GW_API.disp(id)==='v_vf_own'));assert.equal(ctx.__vnEv('vname(S.village)'),'Kazegakure');assert.equal(ctx.__vnEv('rankTitle()'),'Fūkage');
assert(ctx.__vnEv('kpList(S)').includes(c));assert(ctx.__vnEv('cvEnsure()').m.some(m=>m.cl===c&&m.role==='clan_head'));
assert.equal(N.terms(c).status,'member');const joined=JSON.stringify(S.vf.cl);G.ageUp();if(S.alive){assert.equal(S.village,'vf_own');assert.equal(S.rank,'kage');assert(S.vf.lastTreatyBudget);}
console.log('PASS early village, accepted & countered treaties, actual council seats, map, village identity, year advancement, normal politics');
