// The Nine-Tails (62), the night of the Uchiha (70) and the Konoha Crush (75) are each told exactly once in every kind of life,
// the headline of the year fits what really happened, and no quest tells the same night a second time.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
function game(){
  const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;vm.createContext(ctx);
  for(let s of sc){if(s.includes('boot();\n})();'))s=s.replace('boot();\n})();','window.__ev=function(x){return eval(x)};boot();\n})();');vm.runInContext(s,ctx);}
  return ctx;}
const g=game(),G=g.ShinobiLife,C=g.CRISIS,ev=g.__ev,W=g.WLEDGER;
let S;
const EV=[
  {id:'kyuubi',ids:['kyuubi'],y:62,head:/Nine-Tails attacks Konoha|Fourth Hokage seals/,off:/🕯️ (Minato Namikaze|Kushina Uzumaki) /},
  {id:'massacre',ids:['massacre'],y:70,head:/The Uchiha Massacre: the/,off:/🕯️ (Fugaku|Mikoto|Izumi) Uchiha /},
  {id:'crush',ids:['crush','crush_suna'],y:75,head:/Chūnin Exams? (end|finals)/,off:/🕯️ (Hiruzen Sarutobi|Rasa) /}];
function life(y,village,o){o=o||{};const by=y-(o.age||24)-1;
  G.newLife({name:'Test',by,clan:o.clan||'clan_'+(village==='suna'?'sabaku':village==='konoha'?'nara':'hozuki'),village:'village_'+village,sex:'f'});
  S=G.state();S.age=y-1-by;S.rank=o.rank||'jonin';S.health=100;S.level=60;S.family=[];ev('stS(); p4ensure(S)');W.ensure(S);if(o.prep)o.prep();}
// one whole year: everything the life log and the year summary say
function year(){const n=S.log.length,seen=S.log.slice();ev('ageUp()');const world=ev('worldLines(curYear())').slice();
  if(C.active()){const during=ev('worldLines(curYear())');let i=0;while(C.active()&&i++<40)C.wait();return {log:fresh(seen),world:during,later:ev('worldLines(curYear())')};}
  return {log:fresh(seen),world,later:world};}
function fresh(seen){const old=new Set(seen);return S.log.filter(l=>!old.has(l)).map(l=>l.t||l.x||String(l));}
const count=(L,re)=>L.filter(t=>re.test(t)).length;
for(const e of EV){
  for(const v of ['konoha','suna','kiri']){
    life(e.y,v);const r=year(),rec=e.ids.map(i=>C.past(i)).filter(Boolean),plays=v==='konoha'||v==='suna'&&e.id==='crush';
    assert.equal(rec.length,plays?1:0,e.id+' in '+v);
    if(plays){assert.equal(count(r.world,/becomes the .* of Konohagakure/),0,'no successor before the event');
      for(const line of rec[0].text)assert.equal(count(r.log,new RegExp(line.slice(0,40).replace(/[.*+?^${}()|[\]\\]/g,'\\$&'))),1,'told once: '+line);
      for(const L of [r.log,r.world,r.later]){assert.equal(count(L,e.head),0,e.id+': the old headline is silent: '+L.join(' | '));assert.equal(count(L,e.off),0,e.id+': no obituary beside the story: '+L.join(' | '));assert.equal(count(L,/was killed by you/),0);}
      const n=S.log.length;for(const id of e.ids)assert(!C.start(id),'it cannot start again');assert.equal(S.log.length,n);
    }else{assert.equal(count(r.log,e.head),0);assert.equal(count(r.world,e.head),1,e.id+' reaches '+v+' as one headline: '+r.world.join(' | '));}
    const r2=year();for(const L of [r2.log,r2.world])assert.equal(count(L,e.head),0,'and not again next year');}}
// History that went another way gets no canon headline.
const quiet=[[62,'kiri',()=>S.arc.f.obitoSaved=1,/seals the beast/],[70,'konoha',()=>S.arc.prev[70]=1,/Uchiha Massacre/],[70,'kiri',()=>S.arc.f.uchihaSafe=1,/Uchiha Massacre/],
  [75,'konoha',()=>S.arc.prev[75]=1,/invasion/],[75,'kiri',()=>S.arc.prev[75]=1,/invasion/],[75,'suna',()=>S.arc.f.sunaNoInvasion=1,/invasion/],[75,'kiri',()=>ev("stSave('char_hiruzen_sarutobi')"),/Third Hokage falls/]];
for(const [y,v,prep,re] of quiet){life(y,v,{prep});const r=year();for(const L of [r.log,r.world])assert.equal(count(L,re),0,y+' '+v+': '+L.join(' | '));}
// The papers of the years after follow it too.
life(76,'kiri',{prep:()=>S.arc.prev[70]=1});assert(!/Sasuke/.test(ev('erNewsYear(76)')));life(76,'kiri');assert(/Sasuke/.test(ev('erNewsYear(76)')));
life(69,'kiri',{prep:()=>ev("stSave('char_shisui_uchiha')")});assert(!/Shisui Uchiha dies/.test(ev('erNewsYear(69)')));
// No second telling as a rescue quest or an old one-screen event.
const packs=fs.readdirSync(path.join(APP,'quests')).filter(f=>f.endsWith('.json')).map(f=>JSON.parse(fs.readFileSync(path.join(APP,'quests',f),'utf8')));
const all=[];(function walk(o){if(Array.isArray(o))o.forEach(walk);else if(o&&typeof o==='object'){if(o.id&&(o.steps||o.scenes)&&o.title)all.push(o);Object.values(o).forEach(walk);}})(packs);assert(all.length>100);
const key={62:['char_minato_namikaze','char_kushina_uzumaki'],69:['char_shisui_uchiha'],70:['char_fugaku_uchiha','char_mikoto_uchiha','char_izumi_uchiha'],75:['char_hiruzen_sarutobi']};
for(const q of all)for(const y in key)if(q.canonDeathYear==y)assert(!(q.targetNpcIds||[]).some(id=>key[y].includes(id)),q.id+' tells year '+y+' again');
for(const id of ['massacre_night','kyuubi','invasion'])assert.equal(ev("ST_EV.filter(e=>e.id==='"+id+"').length"),1);
assert(!/modal|stModal/.test(ev("ST_EV.filter(e=>['massacre_night','kyuubi','invasion'].includes(e.id)).map(e=>String(e.run)).join()")));
console.log('Told once: Nine-Tails, the night of the Uchiha and the Konoha Crush, in '+EV.length*3+' lives, with headlines that fit '+quiet.length+' changed histories.');
