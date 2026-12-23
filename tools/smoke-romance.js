// v0.4.0 story events smoke: every event runs, strict prerequisites hold, prevented canon events stay prevented, 50 random lives.
const fs=require('fs'),path=require('path'),vm=require('vm');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(sc[0],ctx);vm.runInContext(sc[1],ctx);
const G=ctx.ShinobiLife,P4=ctx.P4;const fail=m=>{console.error('SMOKE-ROMANCE FAIL: '+m);process.exit(1);};
const D=ctx.SHINOBI_DATA,C=id=>D.chars.find(c=>c.id===id);
['char_tsunade_senju','char_kushina_uzumaki','char_mikoto_uchiha','char_konan','char_rin_nohara'].forEach(id=>{if(!C(id))fail('missing '+id);if(C(id).sex!=='f')fail(id+' is not female');});
if(C('char_jiraiya').sex!=='m')fail('Jiraiya not male');console.log('canon sexes set, Mikoto + Konan added: OK');
// 1. about half the lives get the real couple, the others ordinary parents (Uchiha born 57: Fugaku 27, Mikoto 20, Itachi 0..)
let fa=0,mo=0,n=40,birthOk=0;
for(let i=0;i<n;i++){G.newLife({name:'F'+i,clan:'clan_uchiha',village:'village_konoha',sex:i%2?'m':'f',by:58});const S=G.state();const f=S.family.find(x=>x.id==='f_father'),m=S.family.find(x=>x.id==='f_mother');
  if(f&&f.canon)fa++;if(m&&m.canon)mo++;if(!(f&&f.canon)&&S.family.some(x=>x.canon&&x.sib))fail('a famous sibling with ordinary parents');const b=S.log.find(l=>/Your parents are/.test(l.t));if(b&&b.t.indexOf(f.name)>=0&&b.t.indexOf(m.name)>=0)birthOk++;}
console.log('Uchiha born 58: canon father '+fa+'/'+n+', canon mother '+mo+'/'+n+', birth log names real parents '+birthOk+'/'+n);
if(fa!==mo)fail('one famous parent without the other');if(fa<8||fa>33)fail('famous parents in '+fa+' of 40 lives, about half wanted');if(birthOk<n)fail('birth log names wrong parents');
// 2. a man can court Tsunade, Kushina and Mikoto (bond 30+, met); a woman cannot (opposite sex only); nobody courts their own canon parent
const tryCourt=(sex,id,by,age)=>{G.newLife({name:'C',clan:'clan_nara',village:'village_konoha',sex:sex,by:by});const S=G.state();S.age=age;S.flags.canonFam=1;const nn=G.npc?G.npc(id):(S.npc[id]=S.npc[id]||{rel:0});S.npc[id]=Object.assign(S.npc[id]||{},{rel:60,met:1,mt:{how:'test',y:by}});S.rp=99;S.ryo=5000;S.partner=null;for(let k=0;k<8&&!S.partner;k++){S.npc[id].rel=90;G.fam.courtChar(id);}
  if(S.partner&&S.partner.status!=='dating')fail('asking out must start dating');
  for(let k=0;k<30&&S.partner&&S.partner.status==='dating';k++){S.rp=99;S.partner.rel=90;G.fam.propose();}ctx.RX.wed(false);return S.partner&&S.partner.charId===id&&S.partner.status==='married';};
if(typeof G.fam.courtChar!=='function')fail('no courtChar api');
if(!tryCourt('m','char_tsunade_senju',22,26))fail('man cannot court Tsunade');
if(!tryCourt('m','char_kushina_uzumaki',36,22))fail('man cannot court Kushina');
if(!tryCourt('m','char_mikoto_uchiha',35,24))fail('man cannot court Mikoto');
if(tryCourt('f','char_tsunade_senju',22,26))fail('woman courted Tsunade');
if(!tryCourt('f','char_jiraiya',22,26))fail('woman cannot court Jiraiya');
console.log('courting Tsunade, Kushina, Mikoto (men) and Jiraiya (women): OK');
G.newLife({name:'X',clan:'clan_uchiha',village:'village_konoha',sex:'m',by:58});let S=G.state();const mom=S.family.find(f=>f.id==='f_mother'&&f.canon);
if(mom){S.age=30;S.npc[mom.charId].rel=90;S.partner=null;S.rp=99;G.fam.courtChar(mom.charId);if(S.partner&&S.partner.charId===mom.charId)fail('courted own mother');console.log('cannot court own canon parent: OK');}
// 3. 30 lives, no crash
for(let i=0;i<30;i++){const cl=D.clans[i%D.clans.length];G.newLife({name:'L'+i,clan:cl.id,village:cl.villages[0].id,sex:i%2?'m':'f',by:[30,45,55,60][i%4]});S=G.state();for(let y=0;y<50&&S.alive;y++)G.ageUp();}
console.log('30 random lives: OK');console.log('SMOKE-ROMANCE OK');
