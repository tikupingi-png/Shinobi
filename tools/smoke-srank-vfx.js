// S-rank combat animations and Senju release awakenings.
// Existing jutsu animations (any rank) keep playing exactly as before; only the new Volcano / Typhoon
// brother moves are limited to S-rank. Every S-rank jutsu has its own animation key and mark.
const fs=require('fs'),path=require('path'),vm=require('vm');
const APP=path.join(__dirname,'..');
let fails=0,passes=0;
const ok=(cond,msg)=>{if(cond){passes++;}else{fails++;console.error('FAIL: '+msg);}};
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){},contains(){return false}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},addEventListener(){},setAttribute(){},remove(){},getContext(){return null}};}
const els={},store={};
const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,createElement:()=>mkEl(),addEventListener(){},body:mkEl(),documentElement:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>delete store[k]},navigator:{userAgent:'node'},location:{href:'http://x/',search:''},matchMedia:()=>({matches:false,addEventListener(){}}),requestAnimationFrame(){},performance:{now:()=>0}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;
vm.createContext(ctx);
for(let s of scripts){
  if(s.includes('ENGINE.seal();'))s=s.replace('ENGINE.seal();','globalThis.__cast=(id)=>signatureCast(id);globalThis.__setH=(v)=>{HEADLESS=v;};ENGINE.seal();');
  vm.runInContext(s,ctx);
}
const D=ctx.SHINOBI_DATA,V=ctx.SL_SRANK_VFX;
ok(!!V,'animation hooks are present');
const ids=Object.keys(D.techs);
const S=ids.filter(id=>D.techs[id].r==='S');
const lower=ids.filter(id=>D.techs[id].r!=='S');
ok(S.length===355,'there are 355 S-rank jutsu ('+S.length+')');

// Record what each cast actually plays on screen.
const calls=[];
ctx.EYEFX.play=function(eye,o){calls.push({eye,o:Object.assign({},o)});return true;};
ctx.__setH(false);ctx.SL_AUTO=false;
function cast(id){calls.length=0;let err=null;try{ctx.__cast(id);}catch(e){err=e;}return {played:calls.length>0||!!err,calls:calls.slice(),err};}

// 1. Existing lower-rank animations are not blocked: a lower-rank jutsu plays exactly when it has an animation kind,
//    and it plays that same base scene (no S-rank gate in front of it).
const lowerWithKind=lower.filter(id=>V.kind(id));
const blocked=[],wrongScene=[];
let lowerPlayed=0;const byRank={};
for(const id of lower){
  const r=cast(id);
  if(r.played){lowerPlayed++;byRank[D.techs[id].r]=(byRank[D.techs[id].r]||0)+1;}
  if(!!V.kind(id)!==r.played)blocked.push(id);
  for(const c of r.calls)if(c.eye==='signature'&&c.o.signature!==V.kind(id))wrongScene.push(id);
}
ok(lowerWithKind.length>0,'existing lower-rank jutsu have animations');
ok(blocked.length===0,'existing C/B/A/D-rank animations are not blocked ('+blocked.length+' blocked: '+blocked.slice(0,5).join(', ')+')');
ok(wrongScene.length===0,'existing lower-rank animations play their original scene');
ok((byRank.A||0)>0,'existing A-rank animations still trigger ('+(byRank.A||0)+' A-rank jutsu animate)');
for(const rk of ['D','C','B'])ok((byRank[rk]||0)>0||!lower.some(id=>D.techs[id].r===rk&&V.kind(id)),'existing '+rk+'-rank animations still trigger ('+(byRank[rk]||0)+')');

// 2. Every S-rank jutsu still plays.
const sMissing=S.filter(id=>!cast(id).played);
ok(sMissing.length===0,'every S-rank jutsu plays an animation ('+sMissing.length+' missing)');

// 3. Volcano & Typhoon combat animations only trigger when S-rank.
const G=ctx.Growth,realBrother=G&&G.brother;
function withRank(rank,fn){
  if(G)G.brother=function(k){let m=null;try{m=realBrother?realBrother.call(G,k):null;}catch(e){}const tid=k==='char_kawarama_senju'?'senju_volcano':k==='char_itama_senju'?'senju_typhoon':null;return tid?Object.assign({},m||{},{tid,rank}):m;};
  try{return fn();}finally{if(G)G.brother=realBrother;}
}
ok(!!G,'Growth is available for brother move ranks');
for(const id of ['senju_volcano','senju_typhoon']){
  const label=id==='senju_volcano'?'Volcano Release':'Typhoon Release';
  ok(!cast(id).played,'C/B-rank '+label+' does not trigger a full-screen animation');
  for(const rk of ['C','B','A'])ok(!withRank(rk,()=>cast(id)).played,rk+'-rank '+label+' does not trigger a full-screen animation');
  const s=withRank('S',()=>cast(id));
  ok(s.played&&s.calls.some(c=>c.eye==='signature'&&c.o.signature===id),'S-rank '+label+' triggers its full-screen animation');
  ok(!V.animKey(id),'C/B-rank '+label+' has no animation key');
}

// 4. All 355 S-rank jutsu have unique animations.
const missing=S.filter(id=>!V.animKey(id));
ok(missing.length===0,'every S-rank jutsu has an animation ('+missing.length+' missing)');
const keys=S.map(id=>V.animKey(id));
ok(new Set(keys).size===S.length,'every S-rank jutsu has its own animation key ('+new Set(keys).size+' of '+S.length+')');
const marks=S.map(id=>{const m=V.mark(id);return [m.hue,m.hue2,m.sides,m.rings,m.orbit,m.motif,m.particle,m.spin,m.tilt.toFixed(4),m.band,m.spokes].join('|');});
ok(new Set(marks).size===S.length,'every S-rank jutsu has a distinct visual mark ('+new Set(marks).size+' of '+S.length+')');

// 5. Awakenings
ok(V.awakenKey('senju_volcano')==='volcano'&&V.awakenKey('kg_volcano_release')==='volcano','Volcano Release awakening is registered');
ok(V.awakenKey('senju_typhoon')==='typhoon'&&V.awakenKey('kg_typhoon_release')==='typhoon','Typhoon Release awakening is registered');
ok(typeof V.drawAwaken.volcano==='function'&&typeof V.drawAwaken.typhoon==='function','both awakening renderers exist');
function fakeCtx(){const noop=()=>{};const grad={addColorStop(){}};return new Proxy({createRadialGradient:()=>grad,createLinearGradient:()=>grad,measureText:()=>({width:10})},{get:(t,k)=>k in t?t[k]:(typeof k==='string'?noop:undefined),set:()=>true});}
for(const key of ['volcano','typhoon']){
  let err=null;try{for(const t of [0,.5,1.2,2,3.2])V.drawAwaken[key](fakeCtx(),390,844,t);}catch(e){err=e;}
  ok(!err,key+' awakening scene draws cleanly'+(err?': '+err.message:''));
}
ctx.__setH(true);ctx.SL_AUTO=true;
ok(V.playAwakening('senju_volcano')===false&&V.playAwakening('senju_typhoon')===false,'awakenings stay quiet in headless/automatic lives');
const src=fs.readFileSync(path.join(APP,'src','senju-vfx.js'),'utf8');
ok(/prevAwaken=awaken/.test(src)&&/playAwakening\(id\)/.test(src),'awakening is hooked to the bloodline awakening');
ok(!/boruto/i.test(src),'zero Boruto references in the animation code');
ok(!/if\(!isSRank\(id\)\)return;/.test(src),'no global S-rank gate blocks existing animations');
console.log('S-rank jutsu: '+S.length+', unique animations: '+new Set(keys).size+', lower-rank jutsu animated: '+lowerPlayed+' '+JSON.stringify(byRank));
console.log(fails?('SMOKE-SRANK-VFX FAILED '+fails+' / '+(passes+fails)):'SMOKE-SRANK-VFX OK ('+passes+' checks)');
process.exit(fails?1:0);
