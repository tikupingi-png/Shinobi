// v0.5.54+ fame: reputation titles, respect/fear, People card, reactions. ~1 min.
const fs=require('fs'),path=require('path'),vm=require('vm');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(sc[0],ctx);vm.runInContext(sc[1].replace('boot();\n})();','window.__ev=function(x){return eval(x)};boot();\n})();'),ctx);
ctx.SL_DEBUG=true;const G=ctx.ShinobiLife,FM=ctx.FM,ev=ctx.__ev;const fail=m=>{console.error('SMOKE-FAME FAIL: '+m);process.exit(1);};
if(!FM)fail('no FM api');
const pops=[];const _q=ev('queueModal');ev('(function(f){var o=queueModal;queueModal=function(m){f(m);return o.apply(this,arguments);};})')(m=>pops.push(m));
// 1. prodigy: Jōnin at 12
G.newLife({name:'P',clan:'clan_uchiha',village:'village_konoha',sex:'m',by:40});let S=G.state();S.age=12;S.rank='chunin';S.level=40;
ev("promote('jonin','test')");const tags=FM.tags().map(t=>t.id);if(!tags.includes('prodigy'))fail('Jōnin at 12 is not a prodigy: '+tags);
console.log('prodigy tags: '+FM.tags().map(t=>t.e+t.n+' ('+t.d+')').join(' | '));
const card=FM.card();if(!/Your name/.test(card)||!/Prodigy/.test(card))fail('no People card');const pt=ev('peopleTab()');if(!/fm-card/.test(pt))fail('card not on People tab');
// 2. monster: many kills
S.ks=S.ks||{};S.ks.kills=40;S.ks.crimes=2;if(!FM.tags().some(t=>t.id==='monster'))fail('no Monster tag');console.log('fear '+FM.fear()+' respect '+FM.respect());
// 3. dialogue mentions titles
let hit=0;for(let i=0;i<60;i++){const L=ev("dgContext(null,{},'c')");if(L.some(l=>/Jōnin at twelve|genius|stare|bodies|scare me/.test(l)))hit++;}if(!hit)fail('dialogue never mentions titles');
FM.modal();const md=pops.find(m=>/Your name/.test(m.title||''));if(!md)fail('modal did not open');
// 4. 30 random lives: no errors, tags appear
const seen={};for(let i=0;i<30;i++){const D=ctx.SHINOBI_DATA,cl=D.clans[i%D.clans.length];G.newLife({name:'L'+i,clan:cl.id,village:cl.villages[0].id,sex:i%2?'m':'f',by:[10,25,40,45,60][i%5]});S=G.state();
  for(let y=0;y<35&&S.alive;y++){G.ageUp();if(y%7===0){FM.card();ev('peopleTab()');}}FM.tags().forEach(t=>seen[t.id]=(seen[t.id]||0)+1);}
console.log('30 lives, tags seen: '+JSON.stringify(seen));if(Object.keys(seen).length<4)fail('too few tags in 30 lives');
// 5. part 2: milestone reactions with 3-5 voices and a thought
{G.newLife({name:'Kenta Test',clan:'clan_hyuga',village:'village_konoha',sex:'m',by:40});S=G.state();S.age=11;S.rank='chunin';S.level=40;pops.length=0;
 ev("promote('jonin','test')");const r=pops.find(m=>/Word spreads/.test(m.title||''));if(!r)fail('no reaction to Jōnin at 11');if(!/Jōnin at eleven/.test(r.tag))fail('bad tag '+r.tag);
 const nv=(r.html.match(/class="card"/g)||[]).length;if(nv<3||nv>5)fail('voices '+nv);if(!/💭/.test(r.html))fail('no inner thought');
 console.log('reaction: '+r.tag+' · '+nv+' voices\n  '+r.html.replace(/<div class="card"[^>]*><b>/g,'\n  ').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').slice(0,700));
 const rel0=S.rel.clan_hyuga||0;pops.length=0;S.ks=S.ks||{kills:0,mercy:0,crimes:0};S.ks.crimes=1;G.ageUp();if(!pops.some(m=>/What you did/.test(m.tag||'')))fail('no reaction to a crime');
 if((S.rel.clan_hyuga||0)>=rel0)fail('clan not ashamed: '+rel0+' → '+S.rel.clan_hyuga);
 pops.length=0;S.ks.kills=12;G.ageUp();if(!pops.some(m=>/12 kills|10 kills/.test(m.tag||'')))fail('no kills reaction: '+pops.map(m=>m.tag));
 if(!S.log.some(e=>/💭/.test(e.t)))fail('no thought in log');
 // all types build without errors
 Object.keys(FM.lines).forEach(t=>{pops.length=0;FM.react({t,rank:'Jōnin',age:12,war:'the Rice War',k:30});const m=pops[pops.length-1];if(!m||/\{|undefined/.test(m.html+m.tag))fail('bad reaction '+t+': '+(m&&m.html));});
 // a war ending gives a reaction
 G.newLife({name:'War',clan:'clan_senju',village:'village_konoha',sex:'f',by:20});S=G.state();S.age=15;S.rank='chunin';S.level=40;pops.length=0;
 for(let i=0;i<12&&S.alive;i++){G.ageUp();S.alive=true;S.health=100;}const wr=pops.filter(m=>/Word spreads/.test(m.title||'')).map(m=>m.tag);console.log('war life reactions: '+wr.join(' | '));
 if(!wr.some(t=>/war|War/.test(t)))fail('no war reaction');}
// 6. reactions per life are not spammy
{let tot=0,n=0;for(let i=0;i<20;i++){const D=ctx.SHINOBI_DATA,cl=D.clans[i%D.clans.length];G.newLife({name:'R'+i,clan:cl.id,village:cl.villages[0].id,sex:'m',by:[10,25,40,45][i%4]});S=G.state();pops.length=0;
  for(let y=0;y<40&&S.alive;y++)G.ageUp();tot+=pops.filter(m=>/Word spreads/.test(m.title||'')).length;n++;}console.log('reactions per 40-year life: '+(tot/n).toFixed(1));if(tot/n>12)fail('too many reactions');}
console.log('SMOKE-FAME OK');
