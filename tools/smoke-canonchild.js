// canonchild.js: born to Minato and Kushina. Every start year, every chapter and choice, every end of the night, the family tie, saves, the board and 40 whole lives.
const fs=require('fs'),path=require('path'),vm=require('vm');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,process.argv.find(a=>/\.html$/.test(a))||'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);
const last=sc.length-1;for(let i=0;i<sc.length;i++){let s=sc[i];if(s.includes('boot();\n})();'))s=s.replace('boot();\n})();','window.__ev=function(x){return eval(x)};boot();\n})();');vm.runInContext(s,ctx);}
const G=ctx.ShinobiLife,E=ctx.EPISODE,C=ctx.CCHILD,CR=ctx.CRISIS,BD=ctx.BOARD,ev=ctx.__ev;ctx.SL_DEBUG=true;
const QA=ctx._QUESTS_API;Object.keys(QA.PACK_URLS).forEach(k=>{const f=path.join(APP,QA.PACK_URLS[k]);if(/story-/.test(f)&&fs.existsSync(f))QA.registerPack(k,JSON.parse(fs.readFileSync(f,'utf8')));});
const bad=[];const fail=m=>{if(!bad.includes(m)){bad.push(m);console.error('SMOKE-CANONCHILD FAIL: '+m);}if(bad.length>=(+process.env.CC_MAX||30))process.exit(1);};
if(!C||!ev){console.error('SMOKE-CANONCHILD FAIL: no CCHILD api');process.exit(1);}
if(typeof E.show!=='function')fail('the board cannot open a chapter');
const T0=Date.now(),pick=a=>a[Math.floor(Math.random()*a.length)],S_=()=>G.state(),yr=()=>S_().by+S_().age,snap=()=>JSON.stringify(S_()),back=j=>{ctx.__j=j;ev('S=fixTimeline(JSON.parse(window.__j))');};
const MI='char_minato_namikaze',KU='char_kushina_uzumaki',NA='char_naruto_uzumaki',P=C.PAIRS.minato_kushina,TH=E.T.cc_minato_kushina,ID='cc_minato_kushina';
const PRE=5;

/* ---- 1. lint of the scripts ---- */
const kept=new Set(['n_there','n_moved','n_foiled','n_shared','n_returned','n_vessel','n_reaper','n_professor','n_loose','forgiven0','madeup']),cov={};
const FX=[/^bond:\w+[+-]\d+$/,/^happy[+-]\d+$/,/^(trauma|heal)\+\d+$/,/^hp[+-]\d+$/,/^xp\+\d+$/,/^ryo[+-]\d+$/,/^rep[+-]\d+$/,/^stat:\w+\+\d+$/,/^keep:[\w ]+$/,/^q:\w+=.+$/,/^mem:\w+=.+$/,/^item:[^=]+=.+$/,/^log:.+$/,/^end:\w+$/];
if(TH.eps.length!==10)fail('not ten chapters');let words=0,nch=0;
TH.eps.forEach((ep,i)=>{const s=E.script(ep);words+=ep.b.split(/\s+/).length;kept.add('miss'+(i+1)).add('half'+(i+1));s.order.forEach(n=>s.s[n].c.forEach((c,j)=>{nch++;cov[i+'.'+n+'.'+j]=0;c.fx.forEach(f=>{const m=/^keep:(.+)$/.exec(f);if(m)m[1].split(' ').forEach(k=>kept.add(k));if(/^end:/.test(f))kept.add('end_'+f.slice(4));});}));});
TH.eps.forEach((ep,i)=>{const at='chapter '+(i+1),s=E.script(ep),sl=Object.keys(P.cast).concat(E.AUTO);
  const cond=c=>c.split(/[&\/]/).forEach(k=>{k=k.replace(/^!/,'');if(!(E.BASE[k]||sl.includes(k)||/^a\d+$/.test(k)||kept.has(k)))fail(at+' unknown condition '+k);});
  const txt=t=>{let u=t,b;while((b=/\[[^\[\]]*\]/.exec(u))){b[0].slice(1,-1).split('|').forEach(p=>{const m=/^([!\w.&\/]+):/.exec(p);if(m)cond(m[1]);});u=u.slice(0,b.index)+'~'+u.slice(b.index+b[0].length);}if(/[\[\]|*]|TODO/.test(u))fail(at+' rough text: '+t.slice(0,90));if(/[\u{1F000}-\u{1FFFF}]/u.test(t))fail(at+' emoji in the text');};
  s.order.forEach(n=>{const q=s.s[n];if(!q.c.length)fail(at+' '+n+' has no choice');q.p.forEach(l=>{if(l[0])cond(l[0]);txt(l[1]);if(l[1].length>650)fail(at+' '+n+' long paragraph '+l[1].length+': '+l[1].slice(0,50));});
    q.c.forEach(c=>{if(c.if)cond(c.if);txt(c.t);txt(c.r);if(!c.r)fail(at+' '+n+' choice without an answer');if(c.t.length>120)fail(at+' '+n+' long choice');if(c.to!=='end'&&!s.s[c.to])fail(at+' '+n+' leads nowhere: '+c.to);if(c.to==='end'&&!c.fx.some(f=>/^log:/.test(f)))fail(at+' '+n+' ends without a line for the life');c.fx.forEach(f=>{if(!FX.some(r=>r.test(f)))fail(at+' bad effect '+f);});});});});
console.log(`lint: 10 chapters, ${nch} choices, ${words} words`);

/* ---- 2. a life, and what must always be true of it ---- */
ctx.SL_EP_MANUAL=true;ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;
function born(by,sex){G.newLife({name:sex==='f'?'Hina':'Bo',sex:sex||'m',cc:'minato_kushina',by});const S=S_();S.traits=S.traits||[];return S;}
function whole(why){
  const S=S_(),F=S.family,by=id=>F.filter(f=>f.charId===id);
  for(const [id,role,sx] of [[MI,'Father','m'],[KU,'Mother','f']]){if(by(id).length!==1)fail(why+' '+role+' is there '+by(id).length+' times');else{const f=by(id)[0];if(f.role!==role||f.sex!==sx||f.name!==ev('CHAR')[id].name)fail(why+' wrong '+role+' '+f.name);
    const dead=ev('WLEDGER.actorStatus("'+id+'").state')==='dead';if(dead===f.alive)fail(why+' '+role+' is '+(f.alive?'alive in the family and dead in the ledger':'dead in the family and alive in the ledger'));
    if(f.alive&&f.age!==yr()-34)fail(why+' '+role+' is '+f.age+' in '+yr());if((S.npc[id]||{}).st!=='family')fail(why+' '+role+' has status '+(S.npc[id]||{}).st);}}
  if(F.filter(f=>f.role==='Father').length!==1||F.filter(f=>f.role==='Mother').length!==1)fail(why+' doubled parents');
  if(by(NA).length>1||yr()>62&&!by(NA).length)fail(why+' Naruto is there '+by(NA).length+' times');if(F.some(f=>f.sib&&f.charId!==NA))fail(why+' a generic sibling');
  for(const id of [MI,KU,NA]){if((S.cands||[]).some(c=>(c.id||c.charId)===id)||S.partner&&(S.partner.charId===id||S.partner.id===id))fail(why+' romance with '+id);if(ev('typeof courtable')==='function'&&S.age>=16){let ok=false;try{ok=ev('courtable(CHAR["'+id+'"])');}catch(e){}if(ok===true)fail(why+' may court '+id);}}
}
function speakers(v,why){ // nobody who is dead or not there says anything
  const S=S_(),txt=v.x.concat([v.r]).join(' ')+v.ch.map(c=>c.t).join(' ');
  if(v.who&&!v.who.ok)fail(why+' '+v.who.name+' cannot be here');
  for(const [id,re] of [[MI,/(says|asks|shouts|yells) your father/],[KU,/(says|asks|shouts|yells|croaks) your mother/],['char_kakashi_hatake',/says Kakashi/],['char_jiraiya',/says Jiraiya/]])if(re.test(txt)&&!ev('WLEDGER.actorStatus("'+id+'").available'))fail(why+' '+id+' speaks: '+txt.match(re)[0]);
  for(const t of v.x.concat(v.ch.map(c=>c.t),v.r?[v.r]:[],v.c))if(/undefined|NaN|\bnull\b|\[object|[{}\[\]|*]|\s[,.!?;](?!\.)|“”|\.\.(?!\.)|’s’s/.test(t))fail(why+' broken text: '+t.slice(0,140));
}
const len=[];
function play(why,way){ // the chapter that waits, to its end
  const c=S_().ep.cur,i=c.st;let n=0,w=0,g=0;
  while(true){C.sync();const v=E.scene(),k=S_().ep.cur.n;if(!v.ch.length){fail(why+' '+k+' no way on');return;}speakers(v,why+' ch'+(i+1)+'.'+k);
    w+=v.x.concat([v.r]).join(' ').split(/\s+/).length;
    if(n===2){back(snap());const a=JSON.stringify(E.scene()),b=JSON.stringify(v);if(a!==b){let q=0;while(a[q]===b[q])q++;fail(why+' ch'+(i+1)+' differs after loading: '+b.slice(q-40,q+60)+' / '+a.slice(q-40,q+60));}}
    const lo=Math.min(...v.ch.map(x=>cov[i+'.'+k+'.'+x.i])),L=v.ch.filter(x=>cov[i+'.'+k+'.'+x.i]<=lo),ch=way&&way(i,k,v)||pick(L);cov[i+'.'+k+'.'+ch.i]++;w+=ch.t.split(/\s+/).length;
    const o=E.choose(ch.i);if(!o.ok){fail(why+' refused');return;}n++;if(++g>12){fail(why+' never ends');return;}
    if(o.end){if(!o.x)fail(why+' ends without words');w+=o.x.split(/\s+/).length;(len[i]=len[i]||[]).push(w);return;}}}
function advance(why){let g=0;const y=yr();while(yr()===y&&S_().alive&&g++<4){S_().health=Math.max(S_().health,90);if(CR.active()){finishNight(why);continue;}G.ageUp();}}
/* the night, on the way that is asked for */
function finishNight(why,want){let g=0;while(CR.active()&&g++<60){const A=CR.active(),X=CR.ctx();
    if(A.id!=='kyuubi'){const o=CR.routes().filter(r=>r.st==='open');const r=o.length?pick(o):null,c=r?CR.choices(r.id).filter(x=>x.ok):[];if(c.length&&Math.random()<0.8)CR.choose(r.id,pick(c).id,Math.random()<0.6?'win':'lose');else CR.wait();continue;}
    const open=CR.routes().filter(r=>r.st==='open'&&/^cc_|^rite$/.test(r.id));let done=false;
    for(const r of open){const L=CR.choices(r.id).filter(x=>x.ok).map(x=>x.id);let p=null;
      if(want)p=want.find(w=>L.includes(w));if(!p&&(!want||!L.some(x=>/under|me|home|let/.test(x))))p=pick(L);if(!p&&L.length)p=L.find(x=>x==='let')||pick(L);
      if(p){const o=CR.choose(r.id,p,'win');nseen[r.id+'.'+p]=1;if(!o.ok)fail(why+' night '+r.id+'.'+p+': '+o.reason);else if(/undefined|NaN|\[object/.test(o.text||''))fail(why+' night text '+o.text);done=true;break;}}
    if(!done)CR.wait();}
  if(CR.active())fail(why+' the night never ends');}
const nseen={},ends={};

/* ---- 3. every start year; all five chapters before the night; the night waits for them ---- */
for(let by=P.by[0];by<=P.by[1];by++)for(const sx of ['m','f'])for(let rep=0;rep<3;rep++){
  const why='born '+by+sx;born(by,sx);whole(why+' at birth');let n=0;
  if(S_().clan!=='clan_namikaze'||S_().village!=='village_konoha'||S_().by!==by)fail(why+' wrong start');
  if(!S_().blood.clan_uzumaki||!S_().blood.clan_namikaze)fail(why+' no blood of both');
  while(yr()<62&&S_().alive){advance(why);whole(why+' '+yr());let c;while((c=C.card())&&S_().ep){if(c.g!=='cc')break;if(C.night()&&!C.due())break;if(!C.start()){fail(why+' '+c.t+' does not start');break;}play(why);n++;if(n>5)break;}}
  if(n!==PRE)fail(why+' played '+n+' chapters before the night, year '+yr()+(S_().alive?'':', dead: '+S_().cause)+': '+S_().log.slice(0,4).map(l=>l.t).join(' / '));if(yr()!==62||!C.night())fail(why+' the night does not wait');
  const c=BD.cards()[0];if(!c||c.g!=='cc'||c.t!==P.night.t)fail(why+' no card for the night');
  if(!S_().family.every(f=>f.alive))fail(why+' somebody died before the night: '+S_().family.filter(f=>!f.alive).map(f=>f.name+' '+f.deadYear+' '+f.deadCause+' '+JSON.stringify(ev('WLEDGER.getDeath("'+f.charId+'")')||0).slice(0,200)));const a=S_().age;G.ageUp();if(S_().age!==a||!CR.active()&&((S_().crisis||{past:{}}).past.kyuubi||{}).end!=='prevented')fail(why+' growing older does not begin the night');
}
const tick=n=>{if(process.env.CC_T)console.log(n+' '+Math.round((Date.now()-T0)/1000)+' s');};tick('births');
/* ---- 4. every end of the night, and the life after it ---- */
const WAYS={vessel:['window','hand','under','altar','back2','back','altar2','cc_six','me'],reaper:['dont','under','sing','cc_hug','let'],reaper2:['hand','under','dowant','altar','back2','let'],returned:['hand','under','back','altar2','cc_frog','home'],home:['pans','spoon','leek'],stay:['stay','door'],any:null};
function toNight(by){born(by,pick(['m','f']));while(yr()<62)advance('x');for(let i=0;i<5&&C.due()&&C.start();i++)play('to the night '+by);C.begin();}
const casts={};
function after(why,skip){
  whole(why+' after the night');
  let g=0;while(S_().alive&&yr()<87&&g++<40){
    let c,k=0;while((c=C.card())&&c.g==='cc'&&k++<3){if(skip&&Math.random()<skip)break;
      if(BD.cards()[0].g!=='cc'&&BD.cards()[0].p<96)fail(why+' the chapter is not first on the board');if(!C.start()){fail(why+' '+c.t+' does not start');break;}
      const F=ev('CCHILD.here("'+MI+'")'),M=ev('CCHILD.here("'+KU+'")'),ho=S_().jin&&S_().jin.k==='kurama';casts['ch'+(S_().ep.cur.st+1)+(F?' father':'')+(M?' mother':'')+(ho?' me':'')]=1;play(why);}
    advance(why);whole(why+' '+yr());}
  const en=S_().ep.end&&S_().ep.end[ID];if(en)ends[en]=(ends[en]||0)+1;}
const until=Date.now()+(+process.env.CC_SEC||35)*1000,endsN={};let lives=0;
for(let r=0;r<40&&Date.now()<until;r++)for(const w in WAYS){if(Date.now()>until)break;const by=55+(r+lives)%5,why='night '+w+' '+by;toNight(by);if(!CR.active()){const q=(S_().crisis||{past:{}}).past.kyuubi;if(q&&q.end==='prevented'){endsN.prevented=(endsN.prevented||0)+1;if(!C.fam(NA)||!C.here(NA))fail(why+' no Naruto after a quiet night');after(why+' (quiet)',0);lives++;}else fail(why+' no night: '+yr()+' '+S_().alive+' '+JSON.stringify(S_().crisis||0).slice(0,200));continue;}
  finishNight(why,WAYS[w]);const p=S_().crisis.past.kyuubi;endsN[p.end]=(endsN[p.end]||0)+1;
  if(w==='vessel'){if(p.end!=='vessel'||!S_().jin||S_().jin.k!=='kurama')fail(why+' you are not the host: '+p.end);if(!C.here(NA)||!C.fam(NA))fail(why+' Naruto is not alive');if(ev('bjWho("kurama",63)').cid===NA)fail(why+' Naruto is a host as well');}
  if(w==='returned'&&p.end!=='returned')fail(why+' ended '+p.end);if(/^reaper/.test(w)&&(p.end!=='reaper'||C.here(MI)))fail(why+' ended '+p.end);
  for(const t of p.text)if(/undefined|NaN|will never know what you took/.test(t))fail(why+' '+t);
  if(S_().ledger&&ev('WLEDGER.actorStatus("'+NA+'").state')==='dead')fail(why+' Naruto is dead');
  // the friend's book and the friend's consequence stories stay closed for the child
  const A=ctx._QUESTS_API,q=A.allQuests();for(const d of q)if((d.arcId==='canon-minato_namikaze'||/^AFT-KYU-(CHAIR|DAWN|RAMEN)$/.test(d.id))&&A.statusOf(d,S_())==='ready')fail(why+' '+d.id+' is open for his own child');
  after(why,r%3===2?0.5:0);lives++;}
/* the friend's book says why it is closed */
{born(55);S_().by=50;S_().age=7;const A=ctx._QUESTS_API,d=A.allQuests().find(x=>x.arcId==='canon-minato_namikaze'&&x.step===1);if(!d||A.statusOf(d,S_())==='ready')fail('Minato’s book is open for his child: '+(d?A.statusOf(d,S_()):'no such chapter'));else if(!/He is your father/.test(A.eligibility(d,S_()).reason||''))fail('no reason for the closed book: '+A.eligibility(d,S_()).reason);}
tick('nights '+lives);
/* ---- 5. ends of the story that must be possible ---- */
const rare=()=>Object.keys(cov).some(k=>!cov[k]); // and the scenes that only a rare life reaches
for(let r=0;r<80&&Date.now()<until+110000&&(Object.keys(ends).length<3||rare());r++){const w=r%3===2;toNight(55+r%5);if(!CR.active())continue;finishNight('far',r%2?WAYS.reaper:pick(Object.values(WAYS)));while(S_().alive&&yr()<87){while(C.due()&&C.start())play('far',(i,k,v)=>w?null:i===5&&k==='decide'?v.ch.find(c=>/warm there|away/.test(c.t)):i===6&&k==='fence'?v.ch.find(c=>/Nobody/.test(c.t)):i===7&&k==='asks'?v.ch.find(c=>/yellow hair/.test(c.t)):null);advance('far');}const en=S_().ep.end&&S_().ep.end[ID];if(en)ends[en]=(ends[en]||0)+1;}
for(const e of ['table','road','stranger'])if(!ends[e])fail('ending never reached: '+e);
/* ---- 6. other lives are not touched ---- */
{const S=(G.newLife({name:'Bo',clan:'clanless',village:'village_konoha',by:57}),S_());if(S.cc||C.card())fail('a normal life has a chapter');if(ev('TL')[MI][0]!==38||ev('TL')[KU][0]!==38)fail('the years of the parents stay shifted');
 let hit=0;for(let i=0;i<400;i++){G.newLife({name:'Bo',clan:'clan_namikaze',village:'village_konoha',by:57});if(S_().cc)hit++;}if(hit<140||hit>260)fail('born to them by chance '+hit+' of 400');
 for(let i=0;i<60;i++){G.newLife({name:'Bo',clan:'clan_namikaze',village:'village_konoha',by:62});if(S_().cc)fail('child of the house in the wrong year');}
 born(55);const j=snap();G.newLife({name:'Bo',clan:'clanless',village:'village_konoha',by:62});back(j);if(ev('TL')[MI][0]!==34)fail('a loaded life forgets the shift');}
tick('others');
/* ---- 7. forty whole random lives, simulated ---- */
ctx.SL_EP_MANUAL=false;ctx.SL_CRISIS_MANUAL=false;let L=0;const upto=Date.now()+200000;
for(;L<40&&Date.now()<upto;L++){born(55+L%5,L%2?'m':'f');let g=0;while(S_().alive&&g++<95){G.ageUp();if(yr()<100&&S_().alive)whole('whole life '+L+' '+yr());}if((S_().ep&&S_().ep.log||[]).length)fail('a simulated life plays chapters');}
if(L<40)fail('only '+L+' whole lives in time');
const never=Object.keys(cov).filter(k=>!cov[k]);if(never.length)fail(never.length+' choices never taken: '+never.slice(0,14).join(', '));
const NR=CR.defs.kyuubi.routes.filter(r=>/^cc_/.test(r.id));for(const r of NR)for(const s of r.stages)for(const c of s.ch)if(!nseen[r.id+'.'+c.id])console.log('note: night choice not seen: '+r.id+'.'+c.id);
console.log('words per playthrough: '+len.map((a,i)=>(i+1)+': '+Math.min(...a)+'-'+Math.max(...a)+' (avg '+Math.round(a.reduce((x,y)=>x+y,0)/a.length)+')').join(' · '));
len.forEach((a,i)=>{const m=a.reduce((x,y)=>x+y,0)/a.length;if(m<880||m>1280)fail('chapter '+(i+1)+' is '+Math.round(m)+' words long');});
console.log(lives+' nights played: '+JSON.stringify(endsN)+' · endings '+JSON.stringify(ends)+' · casts '+Object.keys(casts).sort().join(', '));
console.log(L+' whole lives · '+Math.round((Date.now()-T0)/1000)+' s');
if(bad.length){console.error(bad.length+' problems');process.exit(1);}console.log('SMOKE-CANONCHILD OK');process.exit(0);
