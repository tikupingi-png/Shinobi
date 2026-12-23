// v0.5.27 relationships smoke: a man born year 40 can seek out, date and marry Tsunade (16 years older); the spouse is real; 30 lives.
const fs=require('fs'),path=require('path'),vm=require('vm');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(sc[0],ctx);vm.runInContext(sc[1],ctx);
const G=ctx.ShinobiLife,RX=ctx.RX;const fail=m=>{console.error('SMOKE-ROMANCE2 FAIL: '+m);process.exit(1);};if(!RX)fail('no RX');
const TS='char_tsunade_senju',T=ctx.SHINOBI_DATA.chars.find(c=>c.id===TS);
// 1. the reported case: Konoha man born 40, age 26 in year 66, Tsunade 42
G.newLife({name:'P',clan:'clan_nara',village:'village_konoha',sex:'m',by:40});let S=G.state();S.age=26;S.partner=null;S.ryo=50000;S.flags.canonFam=1;
const yr=G.curYear();console.log('year '+yr+', Tsunade age '+G.charAgeIn(T,yr));
if(!G.charMeetable(T))fail('Tsunade not around');
if(!RX.steps(T).some(s=>!s[0]&&/met/.test(s[1]))&&!G.isMet(TS))fail('checklist misses "met"');
// seek out until met
for(let i=0;i<20&&!G.isMet(TS);i++){S.rp=6;RX.seek(TS);}if(!G.isMet(TS))fail('could not seek out Tsunade');
if(RX.block(T))fail('blocked after meeting: '+RX.block(T));
if(!/Romance/.test(RX.romanceHTML(T)))fail('no romance section');
// bond up by talk + dates
let n=S.npc[TS];for(let i=0;i<40&&n.rel<RX_PROP_();i++){S.rp=6;if(n.rel>=30)RX.date(TS);else G.charAct(TS,'talk');}
function RX_PROP_(){return 60;}
if(n.rel<60)fail('bond stuck at '+n.rel);if(!n.dates)fail('no dates');
for(let i=0;i<30&&!(S.partner&&S.partner.alive&&S.partner.status==='married');i++){S.rp=6;n.rel=Math.max(n.rel,60);if(S.partner&&S.partner.status==='engaged')RX.wed(false);else{if(!S.partner)RX.date(TS);S.partner.rel=Math.max(S.partner.rel,60);RX.propose(TS);}}
const p=S.partner;if(!p||p.charId!==TS||p.status!=='married')fail('not married to Tsunade: '+JSON.stringify(p&&{c:p.charId,s:p.status}));
if(p.role!=='Wife')fail('role '+p.role);if(!S.tree[p.node])fail('spouse not in family tree');
if(p.age!==G.charAgeIn(T,G.curYear()))fail('spouse age not canon');
console.log('married Tsunade at '+S.age+' (she is '+p.age+'), bond '+p.rel+': OK');
// partner card shows Interact; spouse ages with canon
const ph=RX.famHTML();if(!/f\|partner/.test(ph)||!/Lives with you/.test(ph))fail('partner card has no Interact / lives with you');
S.rp=6;const r0=p.rel;RX.socAct('f','partner','talk');if(p.rel<=r0&&p.rel<100)fail('talk with spouse did nothing');if(S.npc[TS].rel!==p.rel)fail('bond not shared');
for(let y=0;y<10&&S.alive;y++)G.ageUp();if(p.alive&&p.age!==G.charAgeIn(T,G.curYear()))fail('spouse age drift');console.log('spouse Interact + canon age: OK');
RX.menu('c',TS);RX.menu('f','partner');RX.menu('c','char_jiraiya');console.log('menus open: OK');
// 2. same sex: no romance, checklist says friendship
G.newLife({name:'F',clan:'clan_nara',village:'village_konoha',sex:'f',by:40});S=G.state();S.age=26;if(!/only be friendship/.test(RX.romanceHTML(T)))fail('same-sex text');if(RX.courtable(T))fail('woman can court Tsunade');
// 3. too-big gap is explained
G.newLife({name:'Y',clan:'clan_nara',village:'village_konoha',sex:'m',by:58});S=G.state();S.age=18;const b=RX.block(T);if(!/met|Age gap/.test(b))fail('gap not explained: '+b);console.log('same sex + gap explained: OK');
// 4. a canon spouse dies when their canon life ends (Kushina, TL end)
const KU='char_kushina_uzumaki',K=ctx.SHINOBI_DATA.chars.find(c=>c.id===KU),tl=G.TL[KU];
G.newLife({name:'M',clan:'clan_nara',village:'village_konoha',sex:'m',by:tl[0]});S=G.state();S.age=20;S.partner=null;S.flags.canonFam=1;
S.npc[KU]=Object.assign(S.npc[KU]||{},{rel:90,met:1,mt:{how:'t',y:G.curYear()}});
for(let i=0;i<30&&!(S.partner&&S.partner.alive);i++){S.rp=6;S.ryo=5000;RX.date(KU);}
if(!S.partner||S.partner.charId!==KU)fail('could not date Kushina');S.partner.rel=100;
if(S.partner&&S.partner.charId===KU){for(let y=0;y<80&&S.alive&&S.partner&&S.partner.alive;y++)G.ageUp();if(S.alive&&S.partner&&S.partner.alive&&G.curYear()>tl[1])fail('Kushina outlived her canon life');console.log('canon spouse death sync: OK');}
// 5. 30 lives
for(let i=0;i<30;i++){const cl=ctx.SHINOBI_DATA.clans[i%ctx.SHINOBI_DATA.clans.length];G.newLife({name:'L'+i,clan:cl.id,village:cl.villages[0].id,sex:i%2?'m':'f',by:[30,45,55,60][i%4]});S=G.state();
  for(let y=0;y<45&&S.alive;y++){G.ageUp();if(y%5==0){RX.peopleTab();RX.famHTML();}}}
console.log('30 random lives: OK');console.log('SMOKE-ROMANCE2 OK');
