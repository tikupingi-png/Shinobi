// Shared by the check-*-story.cjs files of the newer character books: loads the built game, proves that every remembered choice and every
// condition is real, and walks every choice of every chapter in very different lives.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
// opt.plain: an older book that was extended later. It has no friction, and its chapters may share a shape.
module.exports=function(key,file,opt={}){
 const html=fs.readFileSync(file||'index.html','utf8'),scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
 function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},clientWidth:390,clientHeight:640,scrollHeight:1200,scrollTop:0,scrollLeft:0,classList:{add(){},remove(){},toggle(){},contains(){return false;}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},setAttribute(){},addEventListener(){},insertAdjacentHTML(){}};}
 const store={},els={},math=Object.create(Math);let seed=74000;
 math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const ctx={console,Math:math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,innerWidth:390,
  document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){}},
  localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
 ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;
 vm.createContext(ctx);vm.runInContext(scripts[0],ctx,{timeout:10000});
 const exposed=scripts[1].replace(/boot\(\);(\s*\}\)\(\);\s*)$/,'window.__ev=function(x){return eval(x)};boot();$1');
 assert.notEqual(exposed,scripts[1],'boot hook not found');vm.runInContext(exposed,ctx,{timeout:15000});
 ctx.document.createElement=mkEl;ctx.document.getElementById('hd-quests').appendChild=()=>{};
 const G=ctx.ShinobiLife,ev=ctx.__ev,api=ctx._QUESTS_API,wl=ctx.WLEDGER;
 assert(api.PACK_URLS[key],'the journal can fetch '+key);const book=JSON.parse(fs.readFileSync(api.PACK_URLS[key]));api.registerPack(key,book);
 const B=book.book[0],FR=B.friction||{echo:[],doors:[],lines:{why:[],sentence:[]}},lead=B.actorId,R=B.rules,chapters=B.chapters.map((_,i)=>api.getQuest(key+'-'+(i+1))),C=R.cast,played=chapters.filter(d=>!d.eventId);
 G.newLife({name:'QA',clan:'clan_nara',village:R.home,sex:'f',by:40});
 const base=G.state();Object.assign(base,{level:60,ryo:100000,rep:20,posts:[],team:null,rank:'jonin',family:[],early:{},npc:{},partner:null,villageStanding:75,killed:{},saved:{},passed:{},crisis:{past:{}},anbu:null});
 api.ensure(base);wl.ensure(base);const clean=JSON.stringify(base),copy=o=>JSON.parse(JSON.stringify(o));
 ev('nextModal=function(){window.spec=modalQ.shift().combatSpec};save=function(){}');
 function use(s){ctx.input=s;ev('S=window.input');return s;}
 function setup(i,o={},more){const s=use(JSON.parse(clean)),y=o.year||chapters[i-1].yearMin;const door=o.exact?null:ctx.DOORS.row(key.replace('canon-',''),i); // a small life comes as early as doors.js lets it in
  const age=Math.max(o.age||20,door?.age||0);s.by=y-age;s.age=age;if(o.rank)s.rank=door?.rank===2&&['child','student'].includes(o.rank)?'genin':door?.rank===3&&o.rank!=='jonin'?'chunin':o.rank;
  if(!o.stranger){s.npc[lead]={met:true,rel:o.rel??60,mt:{how:'x',y:B.from},bf:{trust:32}};if(i>1)s.quests.resolved[key+'-'+(i-1)]={status:'completed',year:y};}
  more?.(s,i,o);return s;}
 const mem=(s,...k)=>{const m=((s.quests.stories??={})[key]??={});k.forEach(x=>m[x]=true);return s;},kill=(...ids)=>s=>ids.forEach(id=>wl.recordDeath(id,{cause:'test',killer:'world',state:s}));
 const kept=new Map();for(const d of played)for(const v of d.scenes)for(const c of v.choices)for(const k of [...(c.keep||[]),...(c.miss||[])])kept.set(k,Math.min(kept.get(k)??99,d.step));
 // 1. Every memory that is asked for can exist by then, and every condition names something real.
 function facts(more=[]){
  const built=new Set(['','met','home','visitor','friend','enemy','junior','student','squadmate','classmate','relative','authority','rival','fallen','present','leader','sasukeLeft','wartime','yahikoLives',...more,...Object.keys(R.events),...Object.keys(C),...Object.keys(C).flatMap(k=>[k+'Gone',k+'Leads']),...Object.keys(R.conditions),...Object.keys(R.combine||{})]);
  const inText=(t,k)=>t.includes('{'+k+'}')||t.includes('{^'+k+'}'),texts=d=>d.scenes.flatMap(v=>[v.prompt,...v.choices.flatMap(c=>[c.passText,c.label,c.failText||'',c.battle?.win||'',c.battle?.loss||''])]);
  const usedIn=k=>Math.min(...played.filter(d=>texts(d).some(t=>inText(t,k))).map(d=>d.step),...Object.entries(R.lines).filter(([n,rows])=>n!==k&&rows.some(r=>inText(r[1],k))).map(([n])=>usedIn(n)));
  const real=(expr,at,where)=>{for(const t of (expr||'').split(/[|&]/).map(x=>x.replace('!','')))assert(built.has(t)||kept.get(t)<=at,where+': '+t);};
  for(const [k,rows] of Object.entries(R.lines)){const at=usedIn(k);assert(at<99,k+' is used');assert.equal(rows.at(-1)[0],'',k+' has a last word');for(const [c] of rows)real(c,at,k);}
  for(const x of Object.values(R.combine||{}))for(const t of x.split(/[|&]/))assert(built.has(t.replace('!',''))||kept.has(t.replace('!','')),'combine '+t);
  for(const d of played){real(R.with?.[d.step],0,d.id);for(const v of d.scenes){real(v.needs,d.step,v.id);real(v.entry,d.step,v.id);for(const c of v.choices)real(c.if,d.step,v.id);}}
  for(const k of kept.keys())assert(!built.has(k),'a memory may not overwrite a role: '+k);
  for(const e of FR.echo)assert(kept.get(e[0])<e[1],'echo '+e[0]);
  for(const r of FR.doors){real(r.if,r.step,'door');const v=chapters[r.step-1].scenes.find(x=>x.id===r.scene);assert(v?.choices.some(c=>c.id===r.choice),'door '+r.scene);}
  for(const t of FR.lines.why.concat(FR.lines.sentence))real(t[0].replace(/by_\w+/g,''),10,'why');}
 // Memories that an event asks for with one of the named helpers: M('a b')
 function asked(src,helper,before){const L=new Set([...src.matchAll(new RegExp('\\b'+helper+"\\('([\\w ]+)'\\)",'g'))].flatMap(m=>m[1].split(' ')));for(const k of L)assert(kept.get(k)<before,'the event remembers something that can have happened: '+k);return L.size;}
 // 2. Walk every choice of every chapter in very different lives.
 const cond=[...Object.values(R.lines).flatMap(r=>r.map(x=>x[0])),...Object.values(R.combine||{}),...played.flatMap(d=>d.scenes.flatMap(v=>v.choices.map(c=>c.if||'')))].flatMap(x=>x.split(/[|&!]/));
 const gates=[...new Set(played.flatMap(d=>d.scenes.flatMap(v=>v.choices.flatMap(c=>(c.if||'').split(/[|&!]/).filter(k=>kept.has(k))))))],memories=[...new Set(cond.filter(k=>kept.has(k)))];
 const doorKeys=FR.doors.flatMap(r=>r.if.split(/[|&]/)),good=memories.filter(k=>!doorKeys.includes(k));
 const buttons=new Set(),shapes=new Set(),said=new Set(),done=new Set();let paths=0;
 function view(s,d){const v=api.liveScene(d,s.quests.active[d.id],s);assert(v&&!v.reason&&v.choices.length,d.id+' '+v?.id+' '+v?.reason);
  const all=[v.prompt,...v.choices.flatMap(c=>[c.label,c.passText,c.failText||'',c.battle?.win||'',c.battle?.loss||''])].join(' ');assert(!/[{}]|undefined|\\n/.test(all),d.id+' '+v.id+' '+(all.match(/.{30}(?:[{}]|undefined|\\n).{20}/)||[''])[0]);assert(!/ {2}|\n\n\n/.test(v.prompt.trim()),d.id+' '+v.id+' gap');said.add(all);return v;}
 function walk(s,d,tag,depth=0){assert(depth<=d.scenes.length);const v=view(use(s),d);
  const seen=tag+v.id+Object.keys(s.quests.stories?.[key]||{}).filter(k=>gates.includes(k)).join();if(depth&&done.has(seen))return;done.add(seen);
  for(const c of v.choices){buttons.add(d.id+'/'+v.id+'/'+c.id);
   for(const win of c.battle||c.check?[true,false]:[true]){const n=use(copy(s));if(c.check)n.stats[c.check.stat]=c.check.dc-(win?0:1);
    const r=api.choose(d.id,c.id,n);assert(r.ok,d.id+' '+v.id+' '+c.id+' '+r.reason);
    if(c.battle){assert(r.battle);assert(!ctx.spec.lethal);ctx.spec.onEnd(win?'win':'loss',{});use(n);}
    const next=win?c.nextScene:c.lossScene||c.failScene||c.nextScene;
    if(next){assert.equal(n.quests.active[d.id].sceneId,next);walk(n,d,tag,depth+1);}else{assert(r.completed,d.id+' '+v.id+' ends');paths++;}}}}
 const era=y=>y<0?'ws':y<=15?'found':y<=23?'ww1':y<=51?'ww2':y<=57?'war3':y<=74?'mass':'naruto'; // as in quests.js
 function run(lives,more){const texts={};
  for(const d of played){
   for(const y of [d.yearMin,d.yearMax])assert(!d.timelines||d.timelines.includes(era(y)),d.id+' is open in Year '+y);
   const shape=JSON.stringify(d.scenes.map(v=>v.choices.map(c=>[c.nextScene,c.lossScene,c.failScene].map(id=>d.scenes.findIndex(t=>t.id===id)))));assert(opt.plain||!shapes.has(shape),d.id+' has a shape of its own');shapes.add(shape);
   for(const [name,L] of Object.entries(lives)){if(L.only&&!L.only.includes(d.step))continue;const s=setup(d.step,L.o||{},more);L.f?.(s);
    const g=api.accept(d.id,s);if(L.not?.includes(d.step)){assert(!g.ok,d.id+' '+name+' is shut');continue;}
    assert(g.ok,d.id+' '+name+' '+g.reason);said.clear();done.clear();walk(s,d,d.id+name);texts[d.step+name]=[...said].join(' ');}
   for(const v of d.scenes)for(const c of v.choices)assert(buttons.has(d.id+'/'+v.id+'/'+c.id),d.id+' '+v.id+'/'+c.id+' can be reached');}
  const all=Object.values(texts).join(' ');assert(!/\b(kiss|lover|phone|computer|television|video|e-?mail)\b/i.test(all),'nothing modern, nobody courted');assert(!/Boruto|Mitsuki|Sarada/.test(all));
  return texts;}
 return {ctx,ev,G,api,wl,B,R,C,lead,chapters,played,kept,memories,good,base,setup:(i,o,more)=>setup(i,o,more),mem,kill,view,use,facts,asked,run,buttons,paths:()=>paths,assert,fs};
};
