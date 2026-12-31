const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(process.argv[2]||path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
function game(){
  const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;vm.createContext(ctx);
  for(let s of sc){if(s.includes('ENGINE.seal();'))s=s.replace('ENGINE.seal();','window.__ev=function(x){return eval(x)};ENGINE.seal();');vm.runInContext(s,ctx);}
  return ctx;}
const g=game(),G=g.ShinobiLife,C=g.CRISIS,ev=g.__ev,W=g.WLEDGER;
const cc=g.CCHILD, I='char_izuna_uchiha',T='char_tobirama_senju';
function life(k,y){
 const p=cc.PAIRS[k];
 G.newLife({cc:k,name:'Aki',sex:'f',clan:p.clan,village:p.village,by:y});
 let s=G.state();assert.equal(s.by,y,k);assert.equal(s.cc.pair,k);
 assert(!/NaN|undefined/.test(cc.preview(p,y)),k);
 for(const a of s.family.filter(a=>a.cc&&!a.sib))assert(a.age>=18&&a.age<=65,k+' '+a.name+' '+a.age);
 return s;
}
let count=0;
for(const k of cc.ORDER){
 const p=cc.PAIRS[k];
 for(const years of [p.by,p.alternate?.by].filter(Boolean)){
  for(let y=years[0];y<=years[1];y++){
   const s=life(k,y);count++;
   if(k==='izuna'){
    assert.equal(ev('TL.char_izuna_uchiha[0]'),y<=-15?-37:-27);
    s.age=-4-y; s.level=40;
    G.ageUp();assert.equal(C.active()?.id,'ford','age up '+y);
    assert(cc.fam(I).alive,'premature family death');
    assert.equal(C.routes().find(x=>x.id==='line').st==='open',s.age>=12);
    const age=s.age;G.ageUp();assert.equal(s.age,age);
    ev('S=JSON.parse(JSON.stringify(S));fixTimeline(S)');
    assert.equal(C.active()?.id,'ford');assert.equal(ev('TL.char_izuna_uchiha[0]'),y<=-15?-37:-27);
   }
  }
 }
}
console.log(count,'birth options verified');
for(const [pair,year,event,flag,choice] of [
 ['madara',-3,'ford','pair','pair'],
 ['tobirama',32,'decoy','map','map'],
 ['hashirama_mito',32,'decoy','key','key'],
 ['fugaku_mikoto',69,'cliff','','cover'],
 ['fugaku_mikoto',70,'massacre','alleys','alley'],
 ['minato_kushina',79,'pain','','west']]){
 const s=life(pair,cc.PAIRS[pair].by[0]);
 s.age=year-s.by;s.rank='jonin';s.level=65;
 ev('stS();p4ensure(S)');W.ensure(s);
 if(flag)cc.mark(flag);
 assert(C.start(event),event+' '+pair);
 const route='home_'+pair;
 assert(C.html().includes(route),route+' in '+event);
 assert(C.choose(route,choice).ok,route);
 ev('S=JSON.parse(JSON.stringify(S))');
 assert(!C.choose(route,choice).ok,'already played');
 let n=0;while(C.active()&&n++<35)C.wait();
 assert(C.past(event));assert.equal(G.state().ledger.flags['family.'+pair+'.'+event],choice);
 console.log('family',pair,event);
}
