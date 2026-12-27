// Smoke test for the 13 elemental & body Kekkei Genkai full-screen awakening animations.
const fs=require('fs'),path=require('path'),vm=require('vm');
const APP=path.join(__dirname,'..');
let fails=0,passes=0;
const ok=(cond,msg)=>{if(cond){passes++;}else{fails++;console.error('FAIL: '+msg);}};

const EXPECTED=[
  'kg_mokuton',
  'kg_ice_release',
  'kg_lava_release',
  'kg_boil_release',
  'kg_sand_release',
  'kg_gold_dust',
  'kg_magnet_release',
  'kg_shikotsumyaku',
  'kg_hydrification',
  'kg_tsunami_release',
  'kg_vitality_release',
  'kg_smoke',
  'kg_kurama_vision'
];

const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);

function fakeCtx(){
  const noop=()=>{};
  const grad={addColorStop(){}};
  return new Proxy(
    {createRadialGradient:()=>grad,createLinearGradient:()=>grad,measureText:()=>({width:10})},
    {get:(t,k)=>k in t?t[k]:(typeof k==='string'?noop:undefined),set:()=>true}
  );
}

const appended=[];
function mkEl(tag){
  const el={
    tagName:(tag||'DIV').toUpperCase(),
    id:'',innerHTML:'',textContent:'',value:'',
    clientWidth:390,clientHeight:844,width:390,height:844,
    style:{cssText:'',opacity:''},
    attrs:{},children:[],
    classList:{add(){},remove(){},toggle(){},contains(){return false;}},
    querySelectorAll(){return [];},
    querySelector(){return null;},
    getAttribute(k){return el.attrs[k]||null;},
    setAttribute(k,v){el.attrs[k]=String(v);},
    hasAttribute(k){return k in el.attrs;},
    insertAdjacentHTML(){},
    append(...kids){for(const k of kids)el.children.push(k);},
    appendChild(k){el.children.push(k);if(el===body)appended.push(k);return k;},
    addEventListener(){},
    remove(){el._removed=true;},
    getContext(){return fakeCtx();}
  };
  return el;
}

const els={},store={},rafs=[];
const body=mkEl('body');
const ctx={
  console,Math,JSON,Date,
  setTimeout(fn){return 1;},
  clearTimeout(){},
  cancelAnimationFrame(){},
  confirm:()=>true,
  document:{
    getElementById:id=>els[id]||(els[id]=mkEl('div')),
    querySelectorAll:()=>[],
    querySelector:()=>null,
    createElement:tag=>mkEl(tag),
    addEventListener(){},
    body,
    documentElement:mkEl('html')
  },
  localStorage:{
    getItem:k=>k in store?store[k]:null,
    setItem:(k,v)=>{store[k]=String(v);},
    removeItem:k=>delete store[k]
  },
  navigator:{userAgent:'node'},
  location:{href:'http://x/',search:''},
  matchMedia:()=>({matches:false,addEventListener(){}}),
  requestAnimationFrame(fn){rafs.push(fn);return rafs.length;},
  performance:{now:()=>0}
};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;
vm.createContext(ctx);
for(let s of scripts){
  if(s.includes('ENGINE.seal();')){
    s=s.replace(
      'ENGINE.seal();',
      'globalThis.__awaken=(id,why)=>awaken(id,why);globalThis.__bloodShowcase=(id)=>bloodShowcase(id);globalThis.__setH=(v)=>{HEADLESS=v;};globalThis.__setS=(s)=>{S=s;};ENGINE.seal();'
    );
  }
  vm.runInContext(s,ctx);
}

const KG=ctx.SL_KG_AWAKENINGS;
ok(!!KG,'SL_KG_AWAKENINGS hook is present');
ok(Array.isArray(KG.ids)&&KG.ids.length===13,'exactly 13 Kekkei Genkai awakening IDs registered ('+(KG.ids?KG.ids.length:0)+')');

// 1. All 13 IDs map to 13 unique, distinct scene drawers (0 duplicates)
const drawers=new Set();
for(const id of EXPECTED){
  ok(KG.sceneKey(id)===id,id+' resolves to its own sceneKey');
  const fn=KG.draw[id];
  ok(typeof fn==='function',id+' has a draw function');
  if(typeof fn==='function')drawers.add(fn);
}
ok(drawers.size===13,'all 13 Kekkei Genkai resolve to 13 unique distinct drawers ('+drawers.size+' of 13)');

// 2. Render every scene cleanly across multiple timestamps (0.2, 1.2, 2.2, 3.2)
const TIMESTAMPS=[0.2,1.2,2.2,3.2];
for(const id of EXPECTED){
  let err=null;
  try{
    for(const t of TIMESTAMPS)KG.draw[id](fakeCtx(),390,844,t);
  }catch(e){err=e;}
  ok(!err,id+' draws cleanly across t=0.2,1.2,2.2,3.2'+(err?': '+err.message:''));
}

// 3. Playback via playAwakening(id) and awaken(id) in non-headless mode
ctx.__setH(false);ctx.SL_AUTO=false;
for(const id of EXPECTED){
  appended.length=0;rafs.length=0;
  const started=KG.playAwakening(id);
  ok(started===true,'playAwakening('+id+') starts full-screen overlay');
  const box=appended[appended.length-1];
  ok(!!box&&box.id==='kg-awaken-fx',id+' appends #kg-awaken-fx overlay');
  let rErr=null;
  try{
    if(rafs.length)rafs[0](2200);
  }catch(e){rErr=e;}
  ok(!rErr,id+' RAF frame renders cleanly'+(rErr?': '+rErr.message:''));
}

// Test awaken(id) hook on live D.kgs entries
const D=ctx.SHINOBI_DATA;
const liveIds=EXPECTED.filter(id=>!!D.kgs[id]);
ok(liveIds.length>=12,'at least 12 of the 13 IDs are live in D.kgs ('+liveIds.length+')');
for(const id of liveIds){
  ctx.__setS({kg:{},age:12,by:0,log:[],stats:{},traits:[],family:[],npc:{},combats:{w:0,l:0,f:0},missions:{D:0,C:0,B:0,A:0,S:0},injuries:[]});
  appended.length=0;
  const r=ctx.__awaken(id,'test awakening');
  ok(r===true,'awaken('+id+') succeeds');
  ok(appended.some(el=>el.id==='kg-awaken-fx'),'awaken('+id+') triggers #kg-awaken-fx full-screen scene');
}

// 4. Bloodline-tab replay button
for(const id of EXPECTED){
  const btn=ctx.__bloodShowcase(id);
  ok(typeof btn==='string'&&btn.includes('data-kg-awaken="'+id+'"'),'bloodShowcase('+id+') renders replay button');
}

// 5. Animation-off setting suppresses playback cleanly
const fxKey=(ctx.EYEFX&&ctx.EYEFX.KEY)||'shindaiEyeFx';
ctx.localStorage.setItem(fxKey,'off');
for(const id of EXPECTED){
  ok(KG.playAwakening(id)===false,'EYEFX.KEY=off suppresses '+id);
}
ctx.localStorage.removeItem(fxKey);

// Headless / SL_AUTO suppresses playback cleanly
ctx.__setH(true);
ok(KG.playAwakening('kg_mokuton')===false,'HEADLESS suppresses playback');
ctx.__setH(false);ctx.SL_AUTO=true;
ok(KG.playAwakening('kg_mokuton')===false,'SL_AUTO suppresses playback');
ctx.SL_AUTO=false;

// 6. Existing eye awakenings & Volcano/Typhoon awakenings remain untouched
const eyeShows=[];
const origEyeShow=ctx.EYEFX.show;
ctx.EYEFX.show=function(id){const res=origEyeShow.call(this,id);eyeShows.push({id,res});return res;};
for(const eyeId of ['kg_sharingan','kg_byakugan','kg_rinnegan']){
  ok(KG.sceneKey(eyeId)==='','KG awakenings do not intercept '+eyeId);
  ctx.__setS({kg:{},age:12,by:0,log:[],stats:{},traits:[],family:[],npc:{},combats:{w:0,l:0,f:0},missions:{D:0,C:0,B:0,A:0,S:0},injuries:[]});
  eyeShows.length=0;
  ctx.__awaken(eyeId,'eye test');
  ok(eyeShows.some(x=>x.id===eyeId&&x.res===true),'existing eye awakening '+eyeId+' still triggers EYEFX.show');
}
ctx.EYEFX.show=origEyeShow;

const V=ctx.SL_SRANK_VFX;
ok(!!V&&V.awakenKey('senju_volcano')==='volcano'&&V.awakenKey('senju_typhoon')==='typhoon','Volcano & Typhoon awakenings remain intact');

// 7. Zero Boruto references in src/kg-awakenings.js
const src=fs.readFileSync(path.join(APP,'src','kg-awakenings.js'),'utf8');
ok(!/boruto|chinoike|funato|iburi/i.test(src),'zero Boruto references in src/kg-awakenings.js');

console.log(fails?('SMOKE-KG-AWAKENINGS FAILED '+fails+' / '+(passes+fails)):('SMOKE-KG-AWAKENINGS OK ('+passes+' checks)'));
process.exit(fails?1:0);
