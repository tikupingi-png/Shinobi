/* Preload for the smoke tests (node -r ./tools/smoke-shim.js tools/smoke-x.js). Repairs the environment only, never an assertion:
   - fake documents written before the game used document.addEventListener get no-op listeners;
   - playwright-core, including old hard-coded pnpm paths, resolves to the installed playwright. */
const vm=require('vm'),Module=require('module');
const create=vm.createContext;
vm.createContext=function(ctx,...rest){
  const d=ctx&&ctx.document;
  if(d&&typeof d==='object')for(const k of ['addEventListener','removeEventListener'])if(typeof d[k]!=='function')d[k]=function(){};
  // fake elements from the same era also miss a few DOM methods the interface calls now
  const fill=e=>{if(e&&typeof e==='object')for(const [k,v] of [['querySelector',null],['querySelectorAll',[]],['appendChild',null],['getAttribute',null],['setAttribute',undefined],['insertAdjacentHTML',undefined],['addEventListener',undefined],['remove',undefined]])if(typeof e[k]!=='function')e[k]=()=>v;return e;};
  if(d&&typeof d==='object'&&!(d.constructor&&d.constructor.name==='Document'))for(const k of ['getElementById','createElement']){const f=d[k];d[k]=typeof f==='function'?function(){return fill(f.apply(this,arguments));}:()=>fill({innerHTML:'',style:{},classList:{add(){},remove(){},toggle(){}}});}
  return create.call(vm,ctx,...rest);
};
const resolve=Module._resolveFilename;
Module._resolveFilename=function(req,...rest){
  try{return resolve.call(this,req,...rest);}
  catch(e){if(/playwright-core/.test(req))return resolve.call(this,'playwright',...rest);throw e;}
};
