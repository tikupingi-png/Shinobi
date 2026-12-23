// v0.4.0 story events smoke: every event runs, strict prerequisites hold, prevented canon events stay prevented, 50 random lives.
const fs=require('fs'),path=require('path'),vm=require('vm');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(sc[0],ctx);vm.runInContext(sc[1],ctx);
const G=ctx.ShinobiLife,ST=G.story,P4=ctx.P4;const fail=m=>{console.error('SMOKE-STORY FAIL: '+m);process.exit(1);};
const ids=ST.ev.map(e=>e.id);
// 1. every event's scene runs (random choices, fights auto-resolved) without throwing
ctx.SL_DEBUG=true;
const vil={kiri_purge:'village_kiri',missing_nin:'village_none',ame_war:'village_ame',suna_betrayal:'village_suna'};ST.ev.forEach(e=>{if(e.village)vil[e.id]=e.village;});
const byV={};ST.ev.forEach(e=>{if(e.village)byV[e.village]=(byV[e.village]||0)+1;});if(Object.keys(byV).length<12||Object.values(byV).some(n=>n<5))fail('village events missing: '+JSON.stringify(byV));console.log('village events: '+JSON.stringify(byV)+': OK');
for(const e of ST.ev){for(let i=0;i<8;i++){G.newLife({name:'E',clan:e.id==='kiri_purge'?'clan_yuki':(e.id==='hyuga_branch'||e.id==='kumo_kidnap'?'clan_hyuga':'clan_uchiha'),village:vil[e.id]||'village_konoha',sex:i%2?'m':'f',by:30});if(vil[e.id]==='village_none'){}
  const S=G.state();S.age=30;S.rank='jonin';S.level=70;S.kids.push({id:'k1',name:'Kid',age:13,alive:true,sex:'m'});S.family[0].alive=false;P4.ensure(S);ST.ensure();try{e.run();}catch(x){fail(e.id+' threw: '+x.stack);}}}
console.log(ids.length+' story events ran: OK');
ctx.SL_DEBUG=false;
// 2. Uchiha head on good terms: no massacre, Fugaku lives on
G.newLife({name:'U',clan:'clan_uchiha',village:'village_konoha',sex:'m',by:30});let S=G.state();S.age=35;S.rank='jonin';S.level=60;S.rep=60;S.clanStanding=70;P4.ensure(S);P4.givePost('clan_head');
for(let i=0;i<8&&S.alive;i++){G.ageUp();S.rep=Math.max(S.rep,60);S.clanStanding=Math.max(S.clanStanding,70);if(S.posts.indexOf('clan_head')<0)P4.givePost('clan_head');}
if(!S.alive)console.log('(head died early, skipping check)');else{
 if(!S.arc.prev[70])fail('massacre not prevented for Uchiha head: done='+JSON.stringify(S.arc.done));
 if(S.log.some(l=>/Uchiha Massacre/.test(l.t||l)))fail('massacre still logged');
 if(!ST.alive('char_fugaku_uchiha',75))fail('Fugaku not alive after prevention');
 console.log('Uchiha head prevents massacre, Fugaku alive in 75: OK');}
// 3. Rin's death (year 62, after Kannabi Bridge) is only told to people who knew her: her team, or somebody who met her at the bridge
let rinOther=0,rinTeam=0;
for(let i=0;i<50;i++){G.newLife({name:'R'+i,clan:'clan_nara',village:'village_konoha',sex:i%2?'m':'f',by:47});S=G.state();S.age=12;S.rank='genin';S.level=30;
  if(i<25)S.team={sensei:{id:'char_minato_namikaze',name:'Minato',canon:1},mates:[{id:'char_rin_nohara',name:'Rin',canon:1,rel:50},{id:'char_obito_uchiha',name:'Obito',canon:1,rel:50}],y:59};
  else S.team={sensei:{id:'g_sensei',name:'X',canon:0},mates:[{id:'g_mate0',name:'A',canon:0},{id:'g_mate1',name:'B',canon:0}],y:59};
  for(let y=0;y<3&&S.alive;y++)G.ageUp();if(S.arc&&S.arc.done.rin){if(i<25)rinTeam++;else if(!(S.npc&&S.npc.char_rin_nohara)&&!(S.passed&&S.passed.char_rin_nohara))rinOther++;}}
if(rinOther)fail('Rin event fired for '+rinOther+' players who never met her');if(rinTeam<15)fail('Rin event too rare for her team: '+rinTeam+'/25');
console.log('Rin event: team '+rinTeam+'/25, others '+rinOther+'/25: OK');
// 4. 50 random lives to 70: no crash, events fire
const cnt={};const D=G.data||ctx.SHINOBI_DATA;
for(let i=0;i<50;i++){const cl=D.clans[Math.floor(Math.random()*D.clans.length)];G.newLife({name:'L'+i,clan:cl.id,village:cl.villages[0].id,sex:i%2?'m':'f',by:[30,40,50,55,60][i%5]});S=G.state();for(let y=0;y<70&&S.alive;y++)G.ageUp();Object.keys((S.arc||{}).done||{}).forEach(k=>cnt[k]=(cnt[k]||0)+1);}
console.log('50 lives, events fired: '+JSON.stringify(cnt));if(Object.keys(cnt).length<6)fail('too few event types fired');
console.log('SMOKE-STORY OK');
