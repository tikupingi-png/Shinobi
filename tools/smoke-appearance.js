// Tests the appearance designs without loading game state or touching save slots.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=fs.readFileSync(process.argv[2]||path.join(__dirname,'../src/appearance.js'),'utf8');
const ids=['navy','ink','crimson','indigo','raijin','scroll','fate','manga'],attrs={},meta={},store={'shindai.save.0':'unchanged'},handlers={};
const mk=()=>({attrs:{},events:{},classList:{add(){}},setAttribute(k,v){this.attrs[k]=v},getAttribute(k){return this.attrs[k]},addEventListener(k,f){this.events[k]=f}});
const options=ids.map(id=>Object.assign(mk(),{label:{textContent:''},attrs:{'data-theme-choice':id},querySelector(){return this.label}}));
const panel={entry:null,querySelector(q){return q==='#m-close'?closeButton:q==='#shindai-appearance-entry'?this.entry:null},insertBefore(b){this.entry=b}};
const closeButton={};let dialog;
const document={readyState:'loading',documentElement:{setAttribute(k,v){attrs[k]=v}},body:{appendChild(n){dialog=n}},activeElement:{isConnected:true,focus(){}},
 querySelector(q){return q==='meta[name="theme-color"]'?{setAttribute(k,v){meta[k]=v}}:null},querySelectorAll(){return []},
 getElementById(id){return id==='menu-pn'?panel:null},
 createElement(tag){const n=mk();if(tag==='dialog')Object.assign(n,{open:false,querySelectorAll(){return options},showModal(){this.open=true},close(){this.open=false;this.events.close()}});return n},
 addEventListener(k,f){handlers[k]=f}};
const localStorage={getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v)}};
const ctx={document,localStorage,window:{addEventListener(k,f){handlers[k]=f}}};vm.createContext(ctx);vm.runInContext(source,ctx);
assert.equal(attrs['data-shindai-theme'],'navy');handlers.DOMContentLoaded();assert.ok(panel.entry);
panel.entry.events.click();assert.equal(dialog.open,true);
for(const [i,id] of ids.entries()){
 dialog.events.click({target:{closest:q=>q==='[data-theme-choice]'?options[i]:null}});
 assert.equal(attrs['data-shindai-theme'],id);assert.equal(store['shindai.appearance.v1'],id);
 assert.equal(meta.content,['#101722','#f4f1e8','#100f0e','#11111e','#0c0e13','#f5e8ce','#0d0e16','#eee'][i]);assert.equal(store['shindai.save.0'],'unchanged');
 for(const [j,opt] of options.entries())assert.equal(opt.attrs['aria-pressed'],String(i===j));
}
dialog.events.click({target:{closest:q=>q==='[data-theme-close]'?{}:null}});assert.equal(dialog.open,false);
handlers.storage({key:'shindai.appearance.v1',newValue:'ink'});assert.equal(attrs['data-shindai-theme'],'ink');
handlers.storage({key:'shindai.appearance.v1',newValue:'invalid'});assert.equal(attrs['data-shindai-theme'],'navy');
vm.runInContext(source,ctx);assert.equal(attrs['data-shindai-theme'],'manga');
console.log('SMOKE-APPEARANCE OK: 8 choices, selected state, storage persistence, invalid preference fallback, unchanged save');
