// episode.js: every episode, every choice, in many kinds of life. Lint of the scripts, walks with real people, arcs to every ending, save in the middle, quiet years only.
const fs=require('fs'),path=require('path'),vm=require('vm');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);
const last=sc.length-1;for(let i=0;i<sc.length;i++){let s=sc[i];if(s.includes('boot();\n})();'))s=s.replace('boot();\n})();','window.__ev=function(x){return eval(x)};boot();\n})();');vm.runInContext(s,ctx);}
const G=ctx.ShinobiLife,E=ctx.EPISODE,ev=ctx.__ev;ctx.SL_DEBUG=true;
const bad=[];const fail=m=>{if(!bad.includes(m)){bad.push(m);console.error('SMOKE-EPISODE FAIL: '+m);}if(bad.length>=(+process.env.EP_MAX||25)){process.exit(1);}};
if(!E||!ev){console.error('SMOKE-EPISODE FAIL: no EPISODE api');process.exit(1);}
const T0=Date.now(),pick=a=>a[Math.floor(Math.random()*a.length)];

/* ---- 1. lint ---- */
const AUTO=E.AUTO,FX=[/^bond:@?\w+[+-]\d+$/,/^happy[+-]\d+$/,/^(trauma|heal)\+\d+$/,/^hp[+-]\d+$/,/^xp\+\d+$/,/^ryo[+-]\d+$/,/^rep[+-]\d+$/,/^stat:\w+\+\d+$/,/^keep:[\w ]+$/,/^q:\w+=.+$/,/^mem:@?\w+=.+$/,/^item:[^=]+=.+$/,/^drop:.+$/,/^log:.+$/,/^end:\w+$/,/^do:\w+$/,/^fight:[^|]+(\|spar)?(\|[A-S])?$/];
const kept={},ends={},cov={};let scenes=0,words=0,choices=0;
for(const id of E.ORDER){kept[id]=new Set();ends[id]=new Set();E.T[id].eps.forEach((ep,i)=>{let s;try{s=E.script(ep);}catch(x){fail(id+'.'+(i+1)+': '+x.message);return;}
  words+=ep.b.split(/\s+/).length;kept[id].add('miss'+(i+1)).add('half'+(i+1));if(E.T[id].kind==='arc'||i)cov[id+'.'+i+'.start']=0;
  for(const n of s.order){scenes++;s.s[n].c.forEach((c,j)=>{choices++;cov[id+'.'+i+'.'+n+'.'+j]=0;for(const f of c.fx){let m;if((m=/^keep:(.+)$/.exec(f)))m[1].split(' ').forEach(k=>kept[id].add(k));if((m=/^end:(\w+)$/.exec(f))){ends[id].add(m[1]);kept[id].add('end_'+m[1]);}}});}});}
const taken=new Set([...ev('FIRST_F'),...ev('FIRST_M')]);
for(const k in E.NP)if(taken.has(E.NP[k].n))fail('invented name could be a real person of the player: '+E.NP[k].n);
for(const id of E.ORDER){const th=E.T[id];if(th.kind==='people'&&(th.eps.length<2||th.eps.length>3)||th.kind==='arc'&&th.eps.length!==6)fail(id+' has '+th.eps.length+' episodes');
  th.eps.forEach((ep,i)=>{const at=id+'.'+(i+1),s=E.script(ep),slots=Object.keys(Object.assign({},th.w,ep.w)).concat(AUTO),opt=k=>AUTO.includes(k)||/^~/.test(Object.assign({},th.w,ep.w)[k]);
    const cond=c=>c.split(/[&\/]/).forEach(k=>{k=k.replace(/^!/,'');if(E.BASE[k]||slots.includes(k)||/^a\d+$|^v_\w+$/.test(k))return;let m;
      if((m=/^o_(\w+)$/.exec(k))&&E.T[m[1]])return;if((m=/^q\.(\w+)$/.exec(k)))return;if((m=/^(\w+)\.(\w+)$/.exec(k))){if(slots.includes(m[1])&&E.PROP[m[2]])return;if(kept[m[1]]&&kept[m[1]].has(m[2]))return;}
      if(kept[id].has(k))return;fail(at+' unknown condition "'+k+'"');});
    const txt=t=>{let u=t,b;while((b=/\[[^\[\]]*\]/.exec(u))){u=u.slice(0,b.index)+'~'+u.slice(b.index+b[0].length);b[0].slice(1,-1).split('|').forEach(p=>{const m=/^([!\w.&\/]+):/.exec(p);if(m)cond(m[1]);});}if(/[\[\]|]/.test(u))fail(at+' brackets do not match: '+t.slice(0,80));
      if(/\*|_dummy|TODO|\?\?/.test(t))fail(at+' rough text: '+t.slice(0,60));if(/\byour (mother|father|brother|sister|husband|wife|mum|dad)\b/i.test(t.replace(/“[^”]*”/g,'')))fail(at+' names a relative who may not exist: '+t.slice(0,80));
      (t.match(/\{[^}]+\}/g)||[]).forEach(k=>{const a=k.slice(1,-1).replace(/^\^/,'').split(/[.~]/)[0];if(/^(S|V|v|kagename|kid|son|bro|nature|clan|age|ago:.*|q:.*)$/.test(a))return;if(!slots.includes(a))fail(at+' unknown person '+k);});
      let m;const re=/\{ago:([\w.]+)\}/g;while((m=re.exec(t)))if(!kept[id].has(m[1]))fail(at+' ago of nothing '+m[1]);};
    [ep.t,ep.d,ep.p||''].forEach(txt);if(!ep.d||!ep.t)fail(at+' no title or card text');if(ep.need)cond(ep.need);
    const seen=new Set([s.start]),q=[s.start];while(q.length){const n=q.pop();const S0=s.s[n];if(!S0.c.length)fail(at+' '+n+' has no choice');
      if(!S0.c.some(c=>!c.if)&&S0.c.length<2)fail(at+' '+n+' may have no choice');
      S0.p.forEach(l=>{if(l[0])cond(l[0]);txt(l[1]);if(l[1].length>620)fail(at+' '+n+' long paragraph');});
      S0.c.forEach(c=>{if(c.if)cond(c.if);txt(c.t);txt(c.r);if(c.t.length>150)fail(at+' '+n+' long choice: '+c.t);c.fx.forEach(f=>{if(!FX.some(r=>r.test(f)))fail(at+' '+n+' bad effect "'+f+'"');let m;if((m=/^do:(\w+)/.exec(f))&&!E.HOOKS[m[1]])fail(at+' no hook '+m[1]);if((m=/^bond:@(\w+?)[+-]/.exec(f))&&!E.NP[m[1]])fail(at+' no such person @'+m[1]);if(/^(log|item|mem|q):/.test(f))txt(f);});
        if(!!c.lose!==c.fx.some(f=>/^fight:/.test(f)))fail(at+' '+n+' fight without both ways out');
        [c.to,c.lose].filter(Boolean).forEach(t=>{if(t==='end')return;if(!s.s[t])return fail(at+' '+n+' leads nowhere: '+t);if(!seen.has(t)){seen.add(t);q.push(t);}});});}
    s.order.forEach(n=>{if(!seen.has(n))fail(at+' scene never reached: '+n);});
    if(s.order.length<3||s.order.length>14)fail(at+' has '+s.order.length+' scenes');
    if(i&&th.kind!=='trip'||i>1){const early=new Set();for(let j=0;j<i;j++)for(const n of E.script(th.eps[j]).order)for(const c of E.script(th.eps[j]).s[n].c)for(const f of c.fx){const m=/^(?:keep|q):([\w ]+)/.exec(f);if(m)m[1].split(' ').forEach(k=>early.add(k));}
      if(![...early].some(k=>new RegExp('[\\[|&/?!.: ]'+k+'[:&/|=}]').test(ep.b+(ep.d||''))))fail(at+' never mentions anything you did before');}
  });
  if(th.kind==='arc'&&ends[id].size<3)fail(id+' has only '+ends[id].size+' endings');}
const kinds=k=>E.ORDER.filter(i=>E.T[i].kind===k).length;
if(kinds('arc')!==4||kinds('people')<10||kinds('trip')<8)fail('not enough threads');
console.log(`lint: ${E.ORDER.length} threads, ${E.ORDER.reduce((a,i)=>a+E.T[i].eps.length,0)} episodes, ${scenes} scenes, ${choices} choices, ${words} words`);
if(process.argv.includes('--lint'))process.exit(bad.length?1:0);

/* ---- 2. walks ---- */
let walks=0;const reached={},quoted={},casts={};
const S_=()=>G.state(),snap=()=>JSON.stringify(S_()),back=j=>{ctx.__j=j;ev('S=JSON.parse(window.__j)');};
function look(v,why){
  const S=S_(),all=[v.t,v.p,v.r,...v.x,...v.ch.map(c=>c.t),...v.c];
  if(!v.x.length&&!v.r)fail(why+' empty scene');if(!v.ch.length)fail(why+' no way on');
  for(const t of all){if(/undefined|NaN|\bnull\b|\[object|[{}\[\]|]|_dummy|\s[,.!?;](?!\.)|“”|\(\)|“\s|\bYour? ?’s\b/.test(t))fail(why+' broken text: '+t.slice(0,140));if(/(^|[^.])\.\.([^.]|$)/.test(t))fail(why+' two full stops: '+t.slice(0,140));if(/^(your|you|a|an|the)\b/.test(t)&&v.x.includes(t))fail(why+' small first letter: '+t.slice(0,80));}
  const cur=S.ep.cur,th=E.T[cur.id],W=Object.assign({},th.w,th.eps[cur.st].w);
  for(const k in cur.w){const p=E.person(cur.w[k]),lost=W[k].replace('~','')==='lost';if(!p||!p.name)fail(why+' nobody in slot '+k);else if(lost?p.alive:!p.ok)fail(why+' '+k+' '+p.name+(lost?' is alive':' cannot be here'));casts[W[k].replace('~','')]=(casts[W[k].replace('~','')]||0)+1;}
  const txt=all.join(' ');for(const [r,w] of [['Father','father'],['Mother','mother']]){const f=(S.family||[]).filter(x=>x.role===r);if(f.length&&!f.some(x=>x.alive)&&new RegExp('\\b[Yy]our '+w+'\\b').test(txt)&&!Object.values(W).includes('lost'))fail(why+' speaks of a dead '+w+': '+txt.slice(0,100));}
}
/* play the running episode to the end; the least-used way is taken first */
function walk(why){
  let steps=0,o;while(true){
    const c=S_().ep.cur;if(!c){fail(why+' lost its place');return null;}
    const key=c.id+'.'+c.st+'.',at=why+' '+key+c.n;let v;try{v=E.scene();}catch(x){fail(at+' '+x.message);S_().ep.cur=null;return null;}
    look(v,at);if(++steps>16){fail(at+' never ends');return null;}
    if(!v.ch.length){S_().ep.cur=null;return null;}
    if(Math.random()<0.12){back(snap());const w=E.scene();if(JSON.stringify(w)!==JSON.stringify(v))fail(at+' is different after loading');}
    const lo=Math.min(...v.ch.map(x=>cov[key+c.n+'.'+x.i])),ch=pick(v.ch.filter(x=>cov[key+c.n+'.'+x.i]<=lo+1));cov[key+c.n+'.'+ch.i]++;
    try{o=E.choose(ch.i);if(o.fight){if(!o.fight[0])fail(at+' fights nobody');o=E.choose(ch.i,Math.random()<0.5?'win':'lose');}}catch(x){fail(at+' choice '+ch.i+': '+x.message);S_().ep.cur=null;return null;}
    if(!o.ok){fail(at+' choice refused');return null;}
    if(o.end){walks++;const t=(o.x||'')+' '+(o.c||[]).join(' ')+' '+(S_().ep.log.slice(-1)[0]||{}).s;if(/undefined|NaN|[{}\[\]|]/.test(t))fail(at+' broken end: '+t.slice(0,140));if(steps<3&&!/doesn’t come to that/.test(o.x))fail(at+' is over after '+steps+' scenes');return o;}}}
/* put one episode on the table now, with the same people in all its parts */
function force(id,st,why){
  const S=S_(),th=E.T[id];let e=E.state();if(th.kind==='arc')e.arc=id;const w=E.able(id,st);if(!w)return false;
  for(let i=0;i<=st;i++){
    e=E.state();const mayMiss=th.kind==='arc'||th.eps[i+1]&&th.eps[i+1].ok;if(i<st&&mayMiss&&Math.random()<0.22){e.f[id+'.miss'+(i+1)]=S.by+S.age;continue;}
    const full=Object.assign({},th.w,th.eps[i].w);if(Object.keys(full).some(k=>!w[k]&&!/^~/.test(full[k]))){if(!mayMiss)return false;e.f[id+'.miss'+(i+1)]=S.by+S.age;continue;}
    e.off=null;e.last=null;e.cur={id,st:i,y:S.by+S.age,w,n:E.script(th.eps[i]).start,r:'',c:[],lg:''};if(i===st)cov[id+'.'+st+'.start']++;if(!walk(why))return false;}
  if(th.kind==='arc'){const en=(S_().ep.end||{})[id];if(en)(reached[id]=reached[id]||{})[en]=((reached[id]||{})[en]||0)+1;}
  return true;}
ctx.SL_EP_MANUAL=true;
const V=['village_konoha','village_suna','village_kumo','village_iwa','village_kiri','village_ame','village_none'],CL=ev('Object.values(CLAN)');
function life(n){
  const v=V[n%V.length],byv=CL.filter(c=>c.village===v||c.home===v||(c.villages||[]).includes(v)).map(c=>c.id).concat('clanless');G.newLife({name:n%2?'Bo':'Rei',sex:n%2?'m':'f',clan:n%3?pick(byv):'clanless',village:v,by:pick([8,20,24,34,46,60,63,72,82])});return S_();}
const N=+process.env.EP_LIVES||70;let years=0,quietY=0,played=0,cards=0,band={};const until=T0+(+process.env.EP_SEC||125)*1000;
let L=0;for(;L<N&&Date.now()<until;L++){
  life(L);const plan=L%3===2;                                       // every third life is simply lived with the board; the others are frozen at some ages and everything possible is played
  while(S_().alive&&S_().age<92&&Date.now()<until){
    const S=S_(),why='life '+L+' '+S.village.slice(8)+' '+S.rank+' '+S.age;
    if(plan&&S.age>=5){
      years++;const q=E.quiet(),c=E.card();if(!q&&c)fail(why+' card in a loud year');const b=S.age<13?'5-12':S.age<18?'13-17':S.age<46?'18-45':'46+';band[b]=band[b]||[0,0];
      if(q){quietY++;band[b][0]++;}if(c){cards++;band[b][1]++;if(/undefined|NaN|[{}\[\]|]/.test(c.t+c.d+c.b)||!c.t||!c.d)fail(why+' bad card '+JSON.stringify(c));
        if(JSON.stringify(E.card())!==JSON.stringify(c))fail(why+' card changes');
        if(Math.random()<0.75){if(!E.start())fail(why+' does not start');if(Math.random()<0.93){walk(why);played++;if(E.card())fail(why+' two episodes in one year');}else{const v=E.scene();E.choose(v.ch[0].i,'win');}}}
      const en=S_().ep.end||{};for(const k in en)(reached[k]=reached[k]||{})[en[k]]=((reached[k]||{})[en[k]]||0)+1;}
    if(!plan&&S.age>=5&&(S.age%4===L%4||S.age>74)){const j0=snap();
      // the simulation rarely marries or promotes: give this life the ranks, children, friends and enemies a played one would have
      const alt=Math.floor(Math.random()*4);if(S.age>=23&&alt){S.kills=alt;S.kids=(S.kids||[]).filter(k=>k.alive);for(let q=0;q<2;q++){const a=5+Math.floor(Math.random()*Math.min(17,S.age-22));S.kids.push({id:'tk'+q,name:['Ayu','Hiro'][q],sex:q?'m':'f',age:a,alive:true,rel:70,clan:S.clan,stats:{},traits:[]});}}
      if(alt)S.rank=S.age<12?S.rank:S.age<16?pick(['genin','chunin']):S.age<24?pick(['chunin','jonin']):S.village==='village_none'?'jonin':pick(['jonin','kage','kage']);
      if(alt>1)Object.keys(ev('CHAR')).filter(id=>{const c=ev('CHAR')[id];const a=ev('charAgeIn')(c,S.by+S.age);return c.village===S.village&&a>8&&Math.abs(a-S.age)<13&&ev('canonAlive')(id);}).slice(0,6).forEach((id,q)=>{if(!S.npc[id])S.npc[id]={rel:q%2?70:-40,met:1,st:q%2?'friend':'rival'};});
      const j=snap();
      const todo=[];for(const id of E.ORDER)E.T[id].eps.forEach((_,i)=>{const k=id+'.'+i+'.';let lo=1e9;for(const c in cov)if(c.indexOf(k)===0&&!/start$/.test(c)&&cov[c]<lo)lo=cov[c];todo.push([lo+Math.random(),id,i]);});
      todo.sort((a,b)=>a[0]-b[0]);let done=0;for(const [,id,i] of todo){if(done>=26)break;try{if(force(id,i,why))done++;}catch(x){fail(why+' '+id+'.'+(i+1)+' '+x.message);}back(j);}back(j0);}
    G.ageUp();}}
const miss=Object.keys(cov).filter(k=>!cov[k]&&!/start$/.test(k));
console.log(`${L} lives, ${walks} episodes walked; lived year by year: ${years} years, ${quietY} quiet, ${cards} cards, ${played} played`);
console.log('cards per quiet year: '+Object.keys(band).map(b=>b+' '+Math.round(100*band[b][1]/Math.max(1,band[b][0]))+'%').join(', '));
console.log('people in the main parts: '+JSON.stringify(casts));console.log('endings: '+JSON.stringify(reached));
if(miss.length)fail(miss.length+' choices never taken: '+miss.slice(0,12).join(', '));
for(const id of E.ORDER)if(E.T[id].kind==='arc')for(const x of ends[id])if(!(reached[id]||{})[x])fail('ending never reached: '+id+' '+x);

/* ---- 3. only quiet years, silent for simulations, a real run through the windows ---- */
const at=(o,x)=>{G.newLife(Object.assign({name:'Bo',clan:'clanless',village:'village_konoha',by:62},o));return Object.assign(S_(),x);};
{at({},{age:9,rank:'student'});if(!E.card())fail('no card for a nine-year-old');S_().crisis={active:{id:'x'}};if(E.card())fail('card during a crisis');}
{at({by:28},{age:20,rank:'jonin',level:40});const w=ctx.WT.wars()[0];ctx.WT.setPost(w.k,w.fronts[0]);if(E.card())fail('card while serving at a front');ctx.WT.ensure().aoP={k:w.k,v:w.fronts[0],y:S_().by+S_().age};if(E.card())fail('card with a frozen battle');}
{at({by:62},{age:12,rank:'genin'});S_().rogue={active:{}};if(E.card())fail('card on the run');}
{let n=0;for(const by of [-60,-40,-30,-20,-12])try{at({by},{age:10,rank:'genin'});if(ev('wsOn()')){n++;if(E.card())fail('card in the warring states');}}catch(x){}if(!n)console.log('note: no warring-states life could be started here');}
{at({},{age:9,rank:'student'});const c1=E.card();back(snap());if(JSON.stringify(E.card())!==JSON.stringify(c1))fail('another card after loading');const e=E.start();if(!e)fail('no start');E.choose(E.scene().ch[0].i,'win');const t=JSON.stringify(E.scene());ev('save()');if(ev('typeof load')==='function'){ev('load()');}if(JSON.stringify(E.scene())!==t)fail('the running episode is not in the save');if(!/middle/.test(E.card().d))fail('card does not say continue');
  S_().age++;const L0=S_().ep.log.length;E.card();if(S_().ep.cur&&S_().ep.cur.y!==S_().by+S_().age)fail('an old episode is still running');if(S_().ep.log.length!==L0+1)fail('a half-played episode leaves no trace');}
{let n=0;for(let i=0;i<14;i++){at({by:62},{age:14,rank:'genin',level:12,hp:999});const id=['point','fly','dare','iron'][i%4];S_().ep=null;E.state().arc=id;const st=id==='point'?2:id==='fly'?1:0,w=E.able(id,id==='dare'?1:st)||{};const T=E.T[id];if(Object.keys(Object.assign({},T.w)).some(k=>!w[k]))continue;S_().ep.cur={id,st,y:S_().by+S_().age,w,n:E.script(T.eps[st]).start,r:'',c:[],lg:''};S_().ep.off={y:S_().by+S_().age,id,st,w};
  try{E.open();ev('nextModal()');}catch(x){fail('in the windows: '+id+' '+x.message);}if(S_().alive&&S_().ep.cur)fail('windows stop in the middle of '+id+' at '+S_().ep.cur.n);else n++;}
 console.log(n+' episodes played through the real windows, fights included');}
{ctx.SL_EP_MANUAL=false;at({by:62},{});while(S_().alive&&S_().age<30)G.ageUp();if(E.card()||E.open()||S_().ep&&S_().ep.log.length)fail('simulated lives must stay silent');}
console.log(Math.round((Date.now()-T0)/1000)+' s');
if(bad.length){console.error(bad.length+' problems');process.exit(1);}console.log('SMOKE-EPISODE OK');process.exit(0);
