// duo.js: combo jutsu you learn with a friend, and only have when that friend is there
const fs=require('fs'),path=require('path'),vm=require('vm');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);
const last=sc.length-1;for(let i=0;i<sc.length;i++){let s=sc[i];if(s.includes('boot();\n})();'))s=s.replace('boot();\n})();','window.__ev=function(x){return eval(x)};boot();\n})();');vm.runInContext(s,ctx);}
const G=ctx.ShinobiLife,DUO=ctx.DUO,ev=ctx.__ev;const fail=m=>{console.error('SMOKE-DUO FAIL: '+m);process.exit(1);};ctx.SL_DEBUG=true;
if(!DUO||!ev)fail('no DUO api');
const CH=ev('CHAR'),TL=ev('TL'),ids=Object.keys(DUO.F);
// 1. the texts: complete, one right answer, nothing said twice
{const seen={};for(const id of ids){const f=DUO.F[id];if(!f.n||!f.i||!f.o||!f.q||!f.c||!f.d||!(f.a>=12)||f.r.length!==2||f.w.length!==2)fail('incomplete '+id);
  for(const t of [f.n,f.o,f.q,f.c,f.d,...f.r,...f.w.flat()]){if(!t||/undefined|\{|\}/.test(t))fail('bad text '+id+': '+t);if(seen[t])fail('twice: '+t);seen[t]=1;}
  if(f.t&&!ev('STS_ALIAS')[f.t[0]]&&!ev('STS')?.[f.t[0]])fail('unknown status '+f.t[0]);}
 if(ids.filter(i=>CH[i]).length<35)fail('too few famous friends');console.log(ids.length+' famous combos, not in this game: '+(ids.filter(i=>!CH[i]).join(', ')||'none'));}
function life(id,o={}){const c=CH[id],t=TL[id],by=t[0];G.newLife({name:'Duo',clan:'clanless',village:c.village&&c.village!=='village_none'?c.village:'village_konoha',sex:'f',by});const S=G.state();S.age=DUO.F[id].a;S.rank='jonin';S.level=50;S.npc=S.npc||{};S.npc[id]=Object.assign(S.npc[id]||{},{rel:o.rel??80,met:1,st:'friend'});return S;}
// 2. learn with each of them through the real scene, right and wrong answers
const Q=[];let learned=0,skipped=[];
for(const id of ids.filter(i=>CH[i]&&TL[i]))for(const pick of [0,1,2]){const S=life(id);if(!ev('canonAlive')(id)){skipped.push(id);break;}
 const no=DUO.block(id);if(no){skipped.push(id+' ('+no+')');break;}
 ctx.__q=Q;Q.length=0;ev('window.__oq=queueModal;queueModal=function(m){window.__q.push(m);};0');DUO.train(id);const m=Q[0];if(!m||m.choices.length!==4)fail('no scene for '+id);
 const ch=m.choices[pick];ch.fn();ev('queueModal=window.__oq;0');const r=DUO.S().k[id];if(!r)fail('not learned '+id);if(!Q[1]||/undefined|\{n\}/.test(m.text+Q[1].text))fail('text '+id);
 if(!!r.s!==(ch.text===DUO.F[id].r[0]))fail('sync '+id);learned++;
 if(pick)continue;
 // only there when they are in the fight
 const sp=a=>({kind:'mission',title:'Battle',enemy:ev("genEnemy('A',{generic:1})"),allies:a});
 if(ev('newCombat')(sp([])).cj)fail(CH[id].name+' is not there, but the combo is');
 const c=ev('newCombat')(sp([{cid:id,n:CH[id].name}])),mv=c.p.moves.find(x=>x.duo===id);if(!mv)fail('friend is there, combo is missing: '+id);
 const hp=c.e.maxhp,d=mv.fx.find(e=>e.k==='d').p;if(d/hp<0.14)fail('too weak '+id+' '+(d/hp).toFixed(2));
 const fa=ev('FRONTB').ally;ev('FRONTB').ally=()=>[id];if(!ev('newCombat')(sp([])).cj)fail('front ally does not count');ev('FRONTB').ally=fa;
 if(!DUO.block(id))fail('can be learned twice');}
if(learned<90)fail('only '+learned+' scenes played; skipped: '+skipped);
// 3. what stands in the way
{const id='char_tobirama_senju';let S=life(id,{rel:59});if(!/bond/.test(DUO.block(id)))fail('59 bond is enough');S.npc[id].rel=60;if(DUO.block(id))fail('60 bond is not enough: '+DUO.block(id));S.rank='student';if(!DUO.block(id))fail('a student');S.rank='jonin';
 const h2=['char_hashirama_senju','char_hiruzen_sarutobi','char_kagami_uchiha'].find(x=>{ev('npc')(x).rel=80;return !DUO.block(x);});if(!h2)fail('nobody else to learn with');DUO.learn(id,1);if(!/a year/.test(DUO.block(h2)||''))fail('two in one year');const n=DUO.S().k[id].u;
 const spec={kind:'mission',title:'B',enemy:ev("genEnemy('A',{generic:1})"),allies:[id]},c=ev('newCombat')(spec),mv=c.p.moves.find(x=>x.duo);c.p.ch=c.p.maxch;c.e.dodge=500;const h0=c.e.hp;ev('doAction')(c,c.p,c.e,mv.id);if(!(c.e.hp<h0))fail('it was dodged');if(c.e.dodge!==500)fail('dodge not restored');if(DUO.S().k[id].u!==n+1)fail('use not counted');if(!c.log.some(l=>/Now,/.test(l)))fail('Tobirama says nothing');}
// 4. how hard it hits: share of an equal enemy's health
{const id='char_tobirama_senju',out=[];for(const lv of [15,40,70]){const S=life(id);S.level=lv;Object.keys(S.stats).forEach(k=>S.stats[k]={15:30,40:55,70:78}[lv]);DUO.learn(id,1);let s=0,n=200;for(let i=0;i<n;i++){const c=ev('newCombat')({kind:'mission',title:'B',enemy:ev("genEnemy('B',{generic:1})"),allies:[id]}),h=c.e.hp;ev('doAction')(c,c.p,c.e,c.p.moves.find(x=>x.duo).id);s+=(h-c.e.hp)/c.e.maxhp;}out.push('level '+lv+': '+Math.round(s/n*100)+'%');if(s/n<0.3||s/n>0.85)fail('power out of range at level '+lv+': '+(s/n));}console.log('Tobirama combo takes '+out.join(', ')+' of an equal enemy');}
// 5. your friends stand on your side of a battle
{const id='char_tobirama_senju';life(id);let k=0;for(let i=0;i<20;i++)if(ctx.TM.our('village_iwa',7).some(o=>o.cid===id))k++;if(k<18)fail('a close friend is missing from the battle: '+k+'/20');}
// 6. the real battle hands your side to the fight, and a nameless enemy stays nameless
{const id='char_tobirama_senju';life(id);DUO.learn(id,1);ctx.__b={title:'Battle',v:'village_iwa',rank:'A',noReport:true,us:[{n:CH[id].name,cid:id,pl:50},{n:'Leaf Genin',gen:1,pl:20}],them:[{n:'Stone Jōnin',gen:1,tier:'A',pl:40}]};
 const seen=[];ctx.__see=x=>seen.push(x);ev('window.__wf=wtFight;wtFight=function(x){__see(x);}');for(let i=0;i<20;i++)ev('tmBattle(__b)');ev('wtFight=window.__wf');
 if(seen.length!==20)fail('battle did not start: '+seen.length);if(!ev('newCombat')(seen[0]).cj)fail('your friend is in the battle, but the combo is missing');
 const w=seen.find(x=>x.enemy.cid);if(w)fail('a nameless enemy is really '+w.enemy.cid);}
console.log('scenes played '+learned+(skipped.length?', skipped '+[...new Set(skipped)].join(', '):''));console.log('SMOKE-DUO OK');
