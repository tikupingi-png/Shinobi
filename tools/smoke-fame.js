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
 {const cr=pops.find(m=>/What you did/.test(m.tag||''));if(!/ashamed \(-8\)/.test(cr.html))fail('clan not ashamed: '+cr.html);}
 pops.length=0;S.ks.kills=12;G.ageUp();if(!pops.some(m=>/12 kills|10 kills/.test(m.tag||'')))fail('no kills reaction: '+pops.map(m=>m.tag));
 if(!S.log.some(e=>/💭/.test(e.t)))fail('no thought in log');
 // all types build without errors
 Object.keys(FM.lines).forEach(t=>{pops.length=0;FM.react({t,rank:'Jōnin',age:12,war:'the Rice War',k:30});const m=pops[pops.length-1];if(!m||/\{|undefined/.test(m.html+m.tag))fail('bad reaction '+t+': '+(m&&m.html));});
 // a war ending gives a reaction
 G.newLife({name:'War',clan:'clan_senju',village:'village_konoha',sex:'f',by:28});S=G.state();S.age=15;S.rank='chunin';S.level=40;pops.length=0;
 for(let i=0;i<12&&S.alive;i++){G.ageUp();S.alive=true;S.health=100;}const wr=pops.filter(m=>/Word spreads/.test(m.title||'')).map(m=>m.tag);console.log('war life reactions: '+wr.join(' | '));
 if(!wr.some(t=>/war|War/.test(t)))fail('no war reaction');}
// 7. part 3: gossip, kids, family, enemies who know your name
{G.newLife({name:'Gos',clan:'clan_uchiha',village:'village_konoha',sex:'f',by:40});S=G.state();S.age=16;S.rank='jonin';S.level=50;S.rep=70;pops.length=0;
 for(let i=0;i<10;i++)FM.gossip();const g=S.fm.gos;if(!g.length||g.some(x=>/\{|undefined/.test(x.t)))fail('bad gossip '+JSON.stringify(g));console.log('gossip: '+g.slice(-3).map(x=>x.t).join(' / '));
 let kid=null;for(let i=0;i<60&&!kid;i++){FM.kids();kid=pops.find(m=>/A kid from the Academy/.test(m.title||''));}if(!kid)fail('no Academy kid in 60 tries');console.log('kid: '+kid.text);
 if(S.fm.fans<1&&!S.log.some(e=>/brush/.test(e.t)))fail('kid choice did nothing');
 S.fm.ms.test=G.state().by+S.age;S.rep=90;let fam=0;for(let i=0;i<40;i++){const n=S.log.length;FM.famYear();if(S.log.length>n)fam++;}console.log('family lines in 40 tries: '+fam+' · '+S.log.filter(e=>/👪|💔|🏯 The clan|🥀 At/.test(e.t)).slice(-1).map(e=>e.t));if(!fam)fail('no family line');
 // enemies: famous + feared → some flee, some challenge
 S.ks={kills:45,mercy:0,crimes:0};S.titles=['Kage-slayer — Bane of Kirigakure'];S.level=60;let fled=0,chal=0,n=0;
 for(let i=0;i<300;i++){const en=ev("genEnemy('C')");en.lv=20;const c=ev('newCombat')({kind:'mission',title:'C-rank mission — test',enemy:en,lethal:false});n++;if(c.fmFled){fled++;if(!c.over||c.res!=='win')fail('fled but not won');}if(c.fmCh)chal++;}
 console.log('300 fights as a feared Kage-slayer: '+fled+' fled, '+chal+' challenged');if(!fled||!chal)fail('no flee/challenge');if(fled+chal>120)fail('too many recognitions');
 const dc=ev('newCombat')({kind:'duel',title:'Duel',enemy:ev("genEnemy('C')"),lethal:false});if(dc.fmFled||dc.fmCh)fail('duel recognised');
 const pops0=pops.length;S.age=30;G.ageUp();}
// 8. part 4: canon characters notice you; headlines
{G.newLife({name:'Can',clan:'clan_hatake',village:'village_konoha',sex:'m',by:60});S=G.state();S.age=22;S.rank='jonin';S.level=99;pops.length=0;
 const L=FM.canon();console.log('canon you surpass at lv99 (year '+(S.by+S.age)+'): '+L.map(id=>ev('CHAR')[id].name).join(', '));if(!L.length)fail('no canon candidates');
 FM.canonSay(L[0]);const m=pops.find(x=>/notices you/.test(x.title||''));if(!m||/\{|undefined/.test(m.html))fail('bad canon modal');console.log('  '+m.title+': '+m.html.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').slice(0,220));
 if(FM.canon().includes(L[0]))fail('same canon twice');
 S.age=11;S.level=40;S.rank='chunin';S.fm.sn.rank='chunin';ev("promote('jonin','t')");FM.headline();const hl=S.fm.hl.slice(-1)[0];if(!hl||!/CHILD JŌNIN/.test(hl.t))fail('no prodigy headline: '+JSON.stringify(hl));console.log('headline: '+hl.t);
 ['kage','slayer','war_win','legend','canon'].forEach(t=>{S.fm.yn=[{y:S.by+S.age,t,war:'the Rice War',canon:'Kakashi Hatake',rank:'Kage'}];FM.headline();const h=S.fm.hl.slice(-1)[0].t;if(/\{|undefined/.test(h))fail('bad headline '+h);console.log('  '+h);});
 let can=0,hls=0;for(let i=0;i<20;i++){const D=ctx.SHINOBI_DATA,cl=D.clans[i%D.clans.length];G.newLife({name:'C'+i,clan:cl.id,village:cl.villages[0].id,sex:'f',by:[40,45,55,60][i%4]});S=G.state();
  for(let y=0;y<40&&S.alive;y++){G.ageUp();if(y===14){S.level=Math.max(S.level,70);S.rank='jonin';}}can+=Object.keys(S.fm.sp).length;hls+=S.fm.hl.length;}console.log('20 lives: '+can+' canon comments, '+hls+' headlines');}
// 6. reactions per life are not spammy
{let tot=0,n=0;for(let i=0;i<20;i++){const D=ctx.SHINOBI_DATA,cl=D.clans[i%D.clans.length];G.newLife({name:'R'+i,clan:cl.id,village:cl.villages[0].id,sex:'m',by:[10,25,40,45][i%4]});S=G.state();pops.length=0;
  for(let y=0;y<40&&S.alive;y++)G.ageUp();tot+=pops.filter(m=>/Word spreads/.test(m.title||'')).length;n++;}console.log('reactions per 40-year life: '+(tot/n).toFixed(1));if(tot/n>12)fail('too many reactions');}
console.log('SMOKE-FAME OK');
