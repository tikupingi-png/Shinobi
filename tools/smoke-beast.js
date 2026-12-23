// beast.js: hosts with a story. Every way in, every scene and choice, four endings, an undiscovered host sees no beast names, the fight inside, powers, extraction, heirs, saves, headless speed.
const fs=require('fs'),path=require('path'),vm=require('vm');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},onclick:null,classList:{add(){},remove(){},toggle(){},contains(){return false;}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},setAttribute(){},insertAdjacentHTML(){},appendChild(){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}},navigator:{userAgent:'t',vibrate(){}},location:{hash:'',search:''},scrollTo(){},addEventListener(){},requestAnimationFrame:f=>setTimeout(f,0)};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);
for(let s of sc){if(s.includes('boot();\n})();'))s=s.replace('boot();\n})();','window.__ev=function(x){return eval(x)};boot();\n})();');vm.runInContext(s,ctx);}
const G=ctx.ShinobiLife,B=ctx.BEAST,E=ctx.EPISODE,ev=ctx.__ev;ctx.SL_DEBUG=true;const T0=Date.now();
const bad=[];const fail=m=>{if(!bad.includes(m)){bad.push(m);console.error('SMOKE-BEAST FAIL: '+m);}if(bad.length>=(+process.env.EP_MAX||25))process.exit(1);};
const ok=(c,m)=>{if(!c)fail(m);return c;};const pick=a=>a[Math.floor(Math.random()*a.length)];
if(!B||!ev){fail('no BEAST api');process.exit(1);}
const S=()=>G.state();
function life(o){ // a life at a given age without playing the years
  o=o||{};G.newLife(Object.assign({name:'Test Host',sex:pick(['f','m']),clan:'clanless',village:'village_konoha',by:60},o));const s=S();
  if(o.age!=null)s.age=o.age;
  if(o.orphan)(s.family||[]).forEach(f=>{f.alive=false;});s.health=100;s.happiness=70;return s;}
function child(s,age){s.partner={id:'pz',name:'Rin Test',sex:s.sex==='f'?'m':'f',clan:'clanless',age:s.age,alive:true,blood:{},stats:JSON.parse(JSON.stringify(s.stats)),traits:[],kg:[],status:'married',rel:70,node:null};const k=ev('birth()');k.age=age;k.rel=80;return k;}
function host(o){const s=life(o);ok(B.begin('kurama',Object.assign({how:'path'},o)),'begin refused '+JSON.stringify(o));return s;}
const setYear=(s,y)=>{s.by=y-s.age;};
const K='kurama';

/* ---- 1. lint: every branch leads somewhere, every flag exists, chapter lengths ---- */
const kept=new Set(['slip','killed','suzuscar','r_friends','r_beast','r_back','r_none','fromwar','peace']);const cov={};let words=0,nsc=0;
const list=[];for(const k of ['*',K])for(const id in B.SC[k])list.push(B.SC[k][id]);
for(const d of list){let s;try{s=B.script(d);}catch(x){fail(d.id+': '+x.message);continue;}words+=d.b.split(/\s+/).length;
  for(const n of s.order){nsc++;s.s[n].c.forEach((c,i)=>{cov[d.id+'.'+n+'.'+i]=0;c.fx.forEach(f=>{const m=/^keep:(.+)$/.exec(f);if(m)m[1].split(' ').forEach(x=>kept.add(x));});});if(!s.s[n].c.length)fail(d.id+'.'+n+' has no way out');}}
const okc=(k)=>E.BASE[k]||/^(a|b|f|pw|y|clues|pair)\d+$|^(how|did|up|host|v)_\w+$|^old(mito|kushina|naruto)?$|^(before|meant|known|named|grown|indebted|lostit|canheir|PAR|SIB|MATE|SEN|LOVE|KID|HEIR|OLD|RES)$/.test(k)||B.HK['?'+k]||kept.has(k)||/^(PAR|SIB|MATE|SEN|LOVE|KID|HEIR|OLD|RES)\.(\w+)$/.test(k)&&E.PROP[k.split('.')[1]];
for(const d of list){const s=B.script(d);const cond=c=>c.split(/[&\/]/).forEach(k=>{k=k.replace(/^!/,'');if(!okc(k))fail(d.id+' unknown condition "'+k+'"');});
  const txt=t=>{let u=t,b;while((b=/\[[^\[\]]*\]/.exec(u))){u=u.slice(0,b.index)+'~'+u.slice(b.index+b[0].length);b[0].slice(1,-1).split('|').forEach(p=>{const m=/^([!\w.&\/]+):/.exec(p);if(m)cond(m[1]);});}if(/[\[\]|]/.test(u))fail(d.id+' brackets do not match: '+t.slice(0,80));if(/TODO|\*|\?\?/.test(t))fail(d.id+' rough text '+t.slice(0,50));};
  [d.t,d.d,d.p||''].forEach(txt);if(d.need)cond(d.need);if(!d.d)fail(d.id+' no card text');
  for(const n of s.order){for(const [c,t] of s.s[n].p){if(c)cond(c);txt(t);if(t.length>800)fail(d.id+'.'+n+' long paragraph '+t.length);}
    for(const c of s.s[n].c){if(c.if)cond(c.if);txt(c.t);txt(c.r);if(c.t.length>190)fail(d.id+'.'+n+' long choice '+c.t.length);
      const to=[];[c.to,c.lose].filter(Boolean).forEach(x=>{if(x[0]==='[')x.slice(1,-1).split('|').forEach(p=>{const m=/^([!\w.&\/]+):(.+)$/.exec(p);if(m)cond(m[1]);to.push(m?m[2]:p);});else to.push(x);});
      to.forEach(x=>{if(x!=='end'&&!s.s[x])fail(d.id+'.'+n+' leads to nowhere: '+x);});}}}
const nCh=B.DEF.kurama.order.length,clueN=list.filter(d=>d.kind==='clue').length,findN=list.filter(d=>d.kind==='find').length;
ok(nCh===10,'ten chapters, not '+nCh);ok(clueN>=8,'only '+clueN+' clues');ok(findN>=3,'only '+findN+' ways to find out');
// before you know, no text may name it: titles, cards, places and scenes of the clues
for(const d of list)if(d.kind==='clue'&&/kurama|nine-tails|\bfox\b|kyūbi|tailed beast|jinch/i.test(d.t+d.d+d.p+d.b))fail('clue '+d.id+' names the beast');
for(const d of list)if(d.kind==='find'&&/kurama|nine-tails|\bfox\b|jinch/i.test(d.t+d.d+d.p))fail('card of '+d.id+' names the beast');
console.log('scripts: '+list.length+' stories, '+nsc+' scenes, '+Object.keys(cov).length+' choices, '+words+' words');

/* ---- 2. walk every story in many kinds of life ---- */
ctx.SL_BK_MANUAL=true;
const FL=['burned','sawlie','won1','sat','goheihand','leash','sit5','kept','said','brush','tight6','stay','suzuscar','shuteyes','lamp','muzzle','halfbowl','ingame','watch','hold77','missme','resisted','obeyed','truefirst','lifted'];
function setup(d){ // a life in which this story can be played
  const how=d.kind==='clue'||d.kind==='find'?'birth':/^h1$/.test(d.id)?'heir':pick(['birth','night','path','path']);
  const lo=Math.max(d.a[0],d.kind==='clue'?4:5),hi=Math.min(d.a[1],lo+pick([1,6,30]),d.a[1]),age=lo+Math.floor(Math.random()*(hi-lo+1));
  let y=d.yr?d.yr[0]+Math.floor(Math.random()*(d.yr[1]-d.yr[0]+1)):pick([30,50,63,68,75,90]);
  const gen=y-age;const s=life({by:gen,orphan:Math.random()<0.4});s.age=age;setYear(s,y);
  s.rank=/kage/.test(d.need||'')&&!/!kage/.test(d.need)?'kage':age<9?'student':age<13?'genin':age<18?'chunin':pick(['jonin','chunin']);s.level=Math.max(1,Math.min(70,age*2));
  if(Math.random()<0.5&&age>=9)s.team={y,sensei:{id:'t-sen',name:'Ren Aida',sex:'m',alive:true},mates:[{id:'t-m',name:'Hina Oda',sex:'f',alive:true}]};
  if(d.id==='pass'||/end_heir/.test(d.need||'')&&Math.random()<0.5)(s.kids=s.kids||[]).push({id:'kid1',name:'Aoi Test',sex:'f',age:pick([8,20]),alive:true,rel:70,clan:'clanless'});
  if(!B.begin(K,{how:how==='heir'?'path':how,know:d.kind==='clue'||d.kind==='find'?false:true}))return null;
  const e=s.jin.bk;if(d.id==='w_oldnaruto')e.old={n:'Naruto Uzumaki',cid:'char_naruto_uzumaki',meant:1};else if(d.id==='w_oldkushina')e.old={n:'Kushina Uzumaki',cid:'char_kushina_uzumaki',meant:0};else if(d.id==='c4'&&Math.random()<0.25)e.old=null;if(how==='heir'){e.how='heir';e.from='Mirai Test';if(Math.random()<0.5)e.f[K+'.fromwar']=y-3;}
  if(d.kind==='find')['k_folder','k_water','k_saucer'].forEach(x=>e.done[x]=y-1);
  s.jin.bond=pick([3,30,42,50,65,90]);e.pw=pick([0,2,4]);FL.forEach(f=>{if(Math.random()<0.3)e.f[K+'.'+f]=y-pick([0,2]);});
  if(/^c(8|9|10)$|pass/.test(d.id)&&Math.random()<0.45){e.f[K+'.war']=y-1;s.jin.bond=pick([2,10,30]);}
  if(d.kind==='hunt'){const p=B.pairs();if(!p.length)return null;e.hunt={p:pick(p),y};}
  if(/end_(\w+)/.test(d.need||'')&&d.kind==='after'){const w=d.id==='a_visit'?'free':pick(['taken','heir']);if(w==='heir'){if(!B.heirs().length)return null;e.hr={t:'kid',id:'kid1'};}B.end(e,w);if(s.jin)return null;}
  (d.need||'').split('&').forEach(q=>{const m=/^did_(\w+)$/.exec(q);if(m&&d.kind!=='find')e.done[m[1]]=y-2;});
  if(!B.store()||!B.able(B.store(),d))return null;return s;}
function walk(d,force){const s=setup(d);if(!s)return 0;let g=0,r,txt='',nw=0;
  const c0=B.start(d.id);if(!c0){return 0;}
  while(g++<30){let v;try{v=B.scene();}catch(x){fail(d.id+' '+x.message);return 0;}if(!v){fail(d.id+' lost its scene');return 0;}
    if(!v.ch.length){fail(d.id+'.'+v.n+' leaves no choice');return 0;}const t=[v.t,v.p].concat(v.x,v.ch.map(c=>c.t),v.r||'').join('\n');nw+=[].concat(v.x,v.r||'',v.ch.map(c=>c.t)).join(' ').split(/\s+/).length;
    if(/undefined|NaN|null|\{|\}|\[|\]| ,| \.(?!\.)|\|/.test(t))fail(d.id+'.'+v.n+' broken text: '+(/.{0,30}(undefined|NaN|null|\{|\}|\[|\]| ,|\|).{0,30}/.exec(t)||[t.slice(0,60)])[0]);
    if(Math.random()<0.1){const a=JSON.stringify(v);G.load?G.load(G.save()):0;const b2=B.scene();if(!b2||JSON.stringify(b2)!==a)fail(d.id+' changes when it is reloaded');}
    const least=v.ch.slice().sort((a,b)=>cov[d.id+'.'+v.n+'.'+a.i]-cov[d.id+'.'+v.n+'.'+b.i]||Math.random()-0.5)[0];const c=Math.random()<0.7?least:pick(v.ch);cov[d.id+'.'+v.n+'.'+c.i]++;
    try{r=B.choose(c.i);if(r.fight)r=B.choose(c.i,pick(['win','lose']));}catch(x){fail(d.id+'.'+v.n+'.'+c.i+' '+x.stack.split('\n').slice(0,2).join(' '));return 0;}
    if(!r.ok){fail(d.id+'.'+v.n+'.'+c.i+' refused');return 0;}if(r.end){nw+=(r.x||'').split(/\s+/).length;break;}}
  if(g>=30)fail(d.id+' does not end');return nw;}
const len={};
for(const d of list){len[d.id]=[];let n=0;for(let i=0;i<(n?d.kind==='ch'?70:45:600)&&n<(d.kind==='ch'?45:25);i++){const w=walk(d);if(w){n++;len[d.id].push(w);}}if(!n)fail(d.id+' can never be played');}
for(let pass=0;pass<2500;pass++){const miss=Object.keys(cov).filter(k=>!cov[k]);if(!miss.length)break;const ids=[...new Set(miss.map(k=>k.split('.')[0]))];ids.forEach(id=>walk(list.find(d=>d.id===id)));}
const miss=Object.keys(cov).filter(k=>!cov[k]);if(miss.length)fail(miss.length+' choices never reached: '+miss.slice(0,12).join(', '));
const avg=id=>Math.round(len[id].reduce((a,b)=>a+b,0)/len[id].length);
for(const i of B.DEF.kurama.order)if(avg(i)<850||avg(i)>1300)fail(i+' is '+avg(i)+' words long');
console.log('words read per chapter: '+B.DEF.kurama.order.concat('pass','h1','h78').map(i=>i+' '+avg(i)).join(', '));

/* ---- 3. ways in ---- */
{let s=life({by:62,host:true});ok(s.jin&&s.jin.k===K&&s.jin.bk&&s.jin.bk.how==='birth'&&!s.jin.bk.know,'the option at the start makes a hidden host');ok(ctx.BJ.who(K).you,'bjWho says it is you');
  ok(s.jin.bk.old&&s.jin.bk.old.meant,'born in 62: Naruto was meant');ok(!/Jinch/.test(ev("CHAR.char_naruto_uzumaki.role")),'Naruto is still called a host');
  s=life({by:63,host:'gyuki',village:'village_kumo'});ok(s.jin&&s.jin.k==='gyuki'&&!s.jin.bk,'a beast without a story keeps the old way');ok(/Jinch/.test(ev("CHAR.char_naruto_uzumaki.role")),'Naruto lost his fox in another life');
  s=host({how:'night',by:55,age:7});ok(s.jin.bk.know,'who is seven on the night knows');ok(s.jin.how==='night','how');
  s=host({how:'crisis',by:50,age:14});ok(s.jin.bk.how==='night','crisis counts as the night');
  s=host({how:'birth',by:40,age:0});ok(!s.jin.bk.know&&s.jin.bk.old.cid==='char_mito_uzumaki','born in 40: instead of Mito');
  s=life({by:50,age:20});ev("bjMakeHost('kurama','capture',5)");ok(s.jin.bk&&s.jin.bk.how==='path'&&s.jin.bk.know,'the hunt in bijuu.js leads into the story');
  ok(B.begin(K,{how:'path'})===true,'begin twice');ok(s.jin.bond<=10,'bond starts low');
  let n=0;for(let i=0;i<1500;i++){const q=life({by:64,clan:i%2?'clan_uzumaki':'clanless'});ev('bjHostRoll()');if(q.jin)n++;}ok(n>15&&n<220,'rare chance: '+n+' of 1500');
  s=life({by:44,age:25});s.rank='jonin';s.rep=300;for(let i=0;i<400;i++)ev('bjHostRoll()');ok(!s.jin,'no more yearly dice for grown-ups');console.log('ways in fine, born by chance '+n+'/1500');}
{ // old saves
  const s=life({by:50,age:25});s.jin={b:'Nine-Tails',n:9,bond:60};s.learned.st_mode_bijuu=1;s.learned.st_jin_v2=1;ev('bjFixJin()');ok(s.jin.bk&&s.jin.bk.know&&s.jin.bk.pw===3&&s.jin.bk.ch===3,'an old save goes on with its powers');}

/* ---- 4. an undiscovered host never reads a name ---- */
{ctx.SL_HEADLESS=true;const NAME=/kurama|nine-tails|kyūbi|jinch|\bthe fox\b|tailed beast is sealed|sealed inside you/i;let years=0,found=0,how={};
  for(let L=0;L<24;L++){const s=life({by:pick([63,64,50,52]),orphan:L%4===0,sex:L%2?'f':'m'});s.age=0;ok(B.begin(K,{how:'birth'}),'begin birth');
    for(let g=0;g<14&&s.alive&&S()===s&&s.jin&&s.jin.bk&&!s.jin.bk.know;g++){const n0=s.log.length;const top=JSON.stringify(s.log[0]||null);G.ageUp();years++;if(!s.alive||S()!==s)break;s.health=100;
      if(s.jin&&s.jin.bk&&!s.jin.bk.know){const lines=JSON.stringify(s.log.filter(l=>/seal|beast|fox|tails/i.test(JSON.stringify(l))&&/you/i.test(JSON.stringify(l))));if(/sealed inside you|you are a jinch|your beast|host of the/i.test(lines))fail('the log gives it away: '+lines.slice(0,200));
        let h='';try{const Q0=ev('modalQ.length');const seen=[];const q=ev('queueModal');ctx.__cap=m=>seen.push(m);ev('queueModal=function(m){window.__cap(m);}');try{ev('bjScreen()');h=seen.map(m=>(m.title||'')+(m.html||'')+(m.text||'')).join('');}finally{ctx.__q=q;ev('queueModal=window.__q');}}catch(x){fail('bjScreen '+x.message);}
        const mine=/\?\?\?/.test(h);if(!mine||/Nine-Tails|Kurama|Sealed inside you/.test(h))fail('the list of beasts gives it away: '+(/.{40}(Nine-Tails|Kurama|Sealed inside you).{40}/.exec(h)||['no ???'])[0]);
        const root=ev("(function(){var L=[];Object.keys(OPEN_BY_ID).forEach(function(i){var n=OPEN_BY_ID[i];if(n.bj&&S.learned[i])L.push(i)});return L.join()})()");if(root)fail('powers before you know: '+root);
        if(ev('fmSnap&&fmSnap().jin'))fail('fame knows');const c=B.card();if(c&&NAME.test(c.t+c.d))fail('board card: '+c.t);if(els['content']&&/Talk with the Nine/.test(els.content.innerHTML))fail('menu');
        const o=B.offer();if(o){B.start(o.id);let r,k=0;while(k++<25){const v=B.scene();const d=B.sc(B.store(),v.id);if(d.kind==='clue'&&NAME.test(v.t+v.p+v.x.join()+v.r+v.ch.map(c=>c.t).join()))fail('clue scene '+v.id);r=B.choose(pick(v.ch).i);if(r.end)break;}}}}
    if(s.jin&&s.jin.bk&&s.jin.bk.know){found++;how[s.jin.bk.kh]=1;ok(s.age<=15,'found out only at '+s.age);}}
  ok(found>=15,'only '+found+' of 24 found out');ok(Object.keys(how).length>=2,'ways to find out: '+Object.keys(how));console.log('hidden: '+years+' years without a name, '+found+'/24 found out, '+Object.keys(how));}

/* ---- 5. whole stories to every ending, with powers in order ---- */
{const ends={};let tries=0;const want=['partner','free','war','heir','taken','dead'];
  const run=(goal)=>{const s=host({by:pick([20,30,95]),age:16,how:'path'});s.rank='jonin';s.level=40;let last=0;
    for(let g=0;g<45&&s.alive&&S()===s&&s.jin&&!s.jin.bk.end;g++){s.age++;s.health=100;const e=s.jin.bk;if(goal!=='war'&&!B.atWar())s.jin.bond=Math.max(s.jin.bond,Math.min(90,e.ch*8));e.last=null;
      const o=B.offer();if(!o)continue;const d=B.sc(e,o.id);if(!B.start(o.id))continue;let k=0,r;
      while(k++<30){const v=B.scene();const sc0=B.script(d).s[v.n];let c=pick(v.ch);const by=(re)=>v.ch.find(q=>re.test(sc0.c[q.i].fx.join(';')));
        if(goal==='war')c=by(/end:war/)||by(/keep:war/)||v.ch.find(q=>/war7|fear10/.test(sc0.c[q.i].to))||pick(v.ch.filter(q=>!/peace|unchain/.test(sc0.c[q.i].fx.join(';'))))||c;else c=v.ch.filter(q=>!/keep:war|end:war/.test(sc0.c[q.i].fx.join(';'))&&!/war7|tight|chains$/.test(sc0.c[q.i].to))[0]&&pick(v.ch.filter(q=>!/keep:war|end:war/.test(sc0.c[q.i].fx.join(';'))&&!/war7|tight$/.test(sc0.c[q.i].to)))||c;
        if(v.n==='door10'&&goal!=='war')c=v.ch.find(q=>sc0.c[q.i].to===(goal==='free'?'free10':'partner10'))||c;
        r=B.choose(c.i);if(r.fight)r=B.choose(c.i,pick(['win','lose']));if(r.end)break;}
      if(s.jin&&s.jin.bk){const p=s.jin.bk.pw;if(p<last)fail('power went back');last=p;const L=s.learned,ids=['st_mode_bijuu','st_jin_v2','st_jin_part','st_jin_full','st_bijuu_bomb'];ids.forEach((id,i)=>{if(!!L[id]!==(p>=i+2))fail('step '+p+' and '+id+' '+!!L[id]);});}}
    return s;};
  for(const goal of ['partner','free','war','partner','free','war']){const s=run(goal),e=B.store();ok(e&&e.end===goal,'story for '+goal+' ended as '+(e&&e.end)+' at chapter '+(e&&e.ch));if(!e||e.end!==goal)continue;ends[e.end]=1;
    if(goal==='free'){ok(s.alive&&!s.jin,'free: you live without it');ok(ctx.BJ.who(K).wild,'free: it roams');ok(!s.learned.st_bijuu_bomb,'free: no bomb left');ok(B.past()&&B.past().k===K,'free: remembered');}
    else{ok(e.pw===6,goal+' has all powers');ok(goal!=='partner'||s.jin.tn,'partner: genjutsu breaks');ok(goal!=='war'||s.jin.path==='force','war: by force');}}
  // passed on, and the heir goes on with it
  for(const war of [0,1]){const s=run(war?'war':'partner');s.age=60;s.by=30;child(s,20);
    B.start('pass');let k=0,r;while(k++<20){const v=B.scene();const x=B.script(B.sc(B.store(),'pass')).s[v.n];r=B.choose((v.ch.find(q=>/end:heir|unchain/.test(x.c[q.i].fx.join(';')))||v.ch[0]).i);if(r.end)break;}
    const kid=s.kids.filter(q=>q.jin===K)[0];ok(kid&&kid.bk&&!s.jin&&s.alive,'passed on, still alive');ok(ctx.BJ.who(K).host===kid.name,'who has it: '+JSON.stringify(ctx.BJ.who(K)));
    s.alive=false;try{ev("continueAs('"+kid.id+"')");}catch(x){fail('continueAs '+x.stack.split('\n').slice(0,3));}const h=S();ok(h!==s&&h.jin&&h.jin.k===K&&h.jin.bk.how==='heir'&&h.jin.bk.list[0]==='h1','the heir goes on with it '+JSON.stringify(h.jin&&h.jin.bk&&h.jin.bk.list));ok(ctx.BJ.who(K).you,'the heir holds it');ends.heir=1;}
  console.log('endings: '+Object.keys(ends).join(', '));}
{ // the host dies with the beast inside: the child does not have it
  const s=host({by:30,age:50});const ky=child(s,18);s.alive=false;ev("continueAs('"+ky.id+"')");const h=S();ok(h!==s&&!h.jin&&!ctx.BJ.who(K).you&&ctx.BJ.who(K).wild,'after a death the beast is free, not yours: '+JSON.stringify(ctx.BJ.who(K)));}

/* ---- 6. the fight inside ---- */
{const res={},hurt=[];let died=0;
  for(let i=0;i<700;i++){const s=host({by:40,age:20});s.level=30;s.stats.willpower=pick([10,60,95]);s.jin.bond=pick([2,30,70]);s.jin.bk.pw=pick([1,2,3]);
    s.team={y:60,sensei:{id:'t-sen',name:'Ren Aida',sex:'m',alive:true},mates:[{id:'t-m',name:'Hina Oda',sex:'f',alive:true}]};
    const c=ev("newCombat({enemy:genEnemy('B',{generic:1}),kind:'mission',title:'t',rank:'B'})");delete ctx.SL_AUTO;c.p.hp=Math.round(c.p.maxhp*0.2);ok(B.trigger(c,'t'),'trigger');ok(c.bkI.on===1,'waits for the player');
    const h=B.innerHTML(c);if(/undefined|NaN|\{/.test(h))fail('inner screen '+(/.{30}(undefined|NaN|\{).{30}/.exec(h)||[''])[0]);
    let g=0;const st=pick(['mix','out','hold','argue']);while(c.bkI.on&&g++<9){const A=B.acts(c);B.turn(c,A.includes(st)?st:pick(A));const t=(c.bkI.last||[]).join(' ');if(/undefined|\{|NaN/.test(t))fail('inner line '+t);}
    ctx.SL_AUTO=true;ok(!c.bkI.on,'the fight inside ends');res[c.bkI.done]=(res[c.bkI.done]||0)+1;ok(!/undefined|\{|NaN/.test((c.bkI.end||[]).join(' ')),'inner end '+c.bkI.end);
    if(s.jin.bk.hurt)hurt.push(...s.jin.bk.hurt);died+=(s.jin.bk.hurt||[]).filter(x=>x.d).length;}
  ok(res.back&&res.cost&&res.lost,'all three outcomes: '+JSON.stringify(res));ok(hurt.length>30,'people are hurt: '+hurt.length);ok(died<hurt.length*0.15,'people rarely die: '+died+'/'+hurt.length);
  const s=S();ok(true);const p=host({by:40,age:25});p.jin.bk.end='partner';const c=ev("newCombat({enemy:genEnemy('B',{generic:1}),kind:'mission',title:'t',rank:'B'})");ok(!B.trigger(c,'t'),'a partner never loses control');
  // kids are never killed
  let kidDead=0;for(let i=0;i<150;i++){const q=host({by:50,age:12});q.jin.bond=0;q.team={y:62,mates:[{id:'t-m',name:'Hina Oda',sex:'f',alive:true,age:12}]};const c2=ev("newCombat({enemy:genEnemy('D',{generic:1}),kind:'mission',title:'t',rank:'D'})");c2.bkAuto=1;c2.p.hp=1;B.trigger(c2,'t');if((q.jin.bk.hurt||[]).some(x=>x.d))kidDead++;}ok(!kidDead,'a child was killed');
  console.log('inner fight: '+JSON.stringify(res)+', hurt '+hurt.length+', died '+died);}
{ // whole fights, silently
  let t=Date.now(),n=0;for(let i=0;i<120;i++){const s=host({by:40,age:20});s.level=30;s.jin.bk.pw=pick([0,2,5]);B.sync();ctx.SL_BK_MANUAL=false;ev("fight({enemy:genEnemy('A',{generic:1}),kind:'mission',title:'t',rank:'A',lethal:false,noKS:true})");n++;ctx.SL_BK_MANUAL=true;}ok(Date.now()-t<20000,'fights are slow: '+(Date.now()-t));}

/* ---- 7. extraction ---- */
{const r={};for(let i=0;i<500;i++){const friends=i%2,s=host({by:57,age:21});if(!friends)s.family=[];else{s.team={y:70,mates:[{id:'t-m',name:'Hina Oda',sex:'f',alive:true}]};ctx.WLEDGER.relate('t-m',{friendship:90,trust:80},'');s.jin.bk.f[K+'.watch']=77;}s.jin.bond=i%4<2?10:80;const x=B.extract('Iwa')||'dead';r[x+(friends?'+friends':'')+(i%4<2?'':'+bond')]=(r[x+(friends?'+friends':'')+(i%4<2?'':'+bond')]||0)+1;
    if(x==='dead')ok(!s.alive,'extraction kills');else ok(s.alive,'prevented but dead');if(x==='back')ok(!s.jin,'brought back without it');}
  ok(r.dead>60,'alone and without a bond you die: '+JSON.stringify(r));ok(!r['dead+friends']&&r['friends+friends']>50,'friends beforehand save you');ok(r['beast+bond']>50,'the beast fights for you');console.log('extraction '+JSON.stringify(r));}

/* ---- 8. headless lives: fast, silent, with endings ---- */
{ctx.SL_BK_MANUAL=false;const t=Date.now(),e2={};let know=0,yrs=0;for(let i=0;i<14;i++){const s=life({by:pick([20,63,90]),host:true});if(!s.jin){B.begin(K,{how:'birth'});}for(let g=0;g<60&&s.alive&&S()===s;g++){G.ageUp();yrs++;}const e=B.store();if(e){if(e.know)know++;e2[e.end||'open']=(e2[e.end||'open']||0)+1;ok(!e.cur,'a scene opened in a simulated life');}}
  const ms=(Date.now()-t)/Math.max(1,yrs);ok(know>=8,'headless hosts find out: '+know);ok(ms<400,'headless year '+ms+' ms');console.log('headless: '+yrs+' years, '+ms.toFixed(1)+' ms each, '+JSON.stringify(e2));}
if(bad.length)process.exit(1);
console.log('smoke-beast OK in '+Math.round((Date.now()-T0)/1000)+' s');process.exit(0);
