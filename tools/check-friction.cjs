// Quests that can go wrong: chemistry, choices that hurt, breaks, ways back, rivals.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2]||'index.html','utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
assert.equal(scripts.length,2,'two original game scripts expected');
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},clientWidth:390,clientHeight:640,scrollHeight:1200,scrollTop:0,scrollLeft:0,classList:{add(){},remove(){},toggle(){},contains(){return false;}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},setAttribute(){},addEventListener(){},insertAdjacentHTML(){}};}
const store={},els={},math=Object.create(Math);
let seed=74000;
math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const ctx={console,Math:math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,innerWidth:390,
 document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){}},
 localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;
vm.createContext(ctx);vm.runInContext(scripts[0],ctx,{timeout:10000});
const exposed=scripts[1].replace(/boot\(\);(\s*\}\)\(\);\s*)$/,'window.__ev=function(x){return eval(x)};boot();$1');
assert.notEqual(exposed,scripts[1],'boot hook not found');
vm.runInContext(exposed,ctx,{timeout:15000});
const G=ctx.ShinobiLife,D=ctx.SHINOBI_DATA,M=ctx.GW_API,T=ctx.TW,VF=ctx.VF,ev=ctx.__ev;
assert.ok(G&&D&&VF&&T&&M);
function life(clan,year,age=25,level=40){const db=D.clans.find(c=>c.id===clan);assert.ok(db,clan);G.newLife({name:'QA',clan,village:db.villages[0].id,sex:'m',by:year-age});const S=G.state();S.age=age;S.by=year-age;S.alive=true;S.level=level;S.ryo=100000;S.rep=80;S.posts=S.posts||[];if(!S.posts.includes('clan_head'))S.posts.push('clan_head');if(ctx.CDP&&ctx.CDP.kh)ctx.CDP.kh().power=80;return S;}
ctx.document.createElement=mkEl;ctx.document.getElementById("hd-quests").appendChild=()=>{};
const api=ctx._QUESTS_API;

const key='canon-killer_b',book=JSON.parse(fs.readFileSync(api.PACK_URLS[key]));api.registerPack(key,book);
const CH=ev('CHAR'),F=ctx.FRICTION,wl=ctx.WLEDGER,KEYS=['obito_uchiha','minato_namikaze','kakashi_hatake','tobirama_senju','shisui_uchiha','itachi_uchiha','tsunade_senju','fugaku_uchiha','kitsuchi','killer_b','hanzo_ame','orochimaru','might_guy','neji_hyuga','gaara_kazekage','sasuke_uchiha','naruto_uzumaki','jiraiya','madara_uchiha','izuna_uchiha','naori_uchiha','kawarama_senju','itama_senju','hashirama_senju','mito_uzumaki','kushina_uzumaki','sakumo_hatake','sasori','rock_lee','hinata_hyuga','shikamaru_nara','a_yotsuki','mei_terumi','onoki_tsuchikage','kisame_hoshigaki','rin_nohara','temari_kazekage','kabuto_yakushi','yugito_nii','iruka_umino','hiruzen_sarutobi','kurenai_yuhi'].map(k=>'canon-'+k);
assert(F,'friction module is in the bundle');
const base=life('clan_nara',48,14,60);
Object.assign(base,{team:null,rank:'jonin',family:[],early:{},npc:{},partner:null,villageStanding:75,killed:{},saved:{},passed:{},jin:null,bj:null,trauma:0,rep:40,crisis:{past:{}},posts:[]});
api.ensure(base);wl.ensure(base);const clean=JSON.stringify(base);
const copy=o=>JSON.parse(JSON.stringify(o));function use(s){ctx.input=s;ev('S=window.input');return s;}
ev('nextModal=function(){window.spec=modalQ.shift().combatSpec};save=function(){}');
const words=t=>String(t||'').split(/\s+/).filter(Boolean).length,terms=x=>String(x||'').split(/[|&]/).map(t=>t.replace('!','')).filter(Boolean);
const elig=(d,s)=>{const now=ev('S'),r=api.accept(d.id,use(copy(s)));use(now);return r;};
const wrong=c=>(c.bond||0)<=-6,sum={hurts:0,mend:0,rival:0};
const books=KEYS.map(key=>{const raw=JSON.parse(fs.readFileSync(api.PACK_URLS[key]));api.registerPack(key,raw);const B=raw.book[0];
 return {key,B,fr:B.friction,lead:B.actorId,ch:B.chapters.map((_,i)=>api.getQuest(key+'-'+(i+1))),aft:k=>api.getQuest('AFT-FRI-'+key.slice(6)+'-'+k)};});
function setup(b,i,o={}){const d=b.ch[i-1],y=o.year||d.yearMin,age=o.age||(b.key==='canon-shisui_uchiha'||b.key==='canon-obito_uchiha'?14:25),s=use(JSON.parse(clean));s.by=y-age;s.age=age;s.village=b.B.rules.home;if(age<=15)s.rank='chunin';
 s.npc[b.lead]={met:true,rel:o.bond??50,bf:{trust:30},mt:{how:'x',y:y-1}};
 for(let n=1;n<i;n++)s.quests.resolved[b.key+'-'+n]={status:'completed',year:y-2};
 for(const q of b.ch.slice(0,i-1))if(q.eventId&&q.yearMin===y)s.crisis.past[q.eventId]={y,end:'given',title:'t',text:['t']}; // that day is over, and the next chapter's still in the same year
 if(b.key==='canon-obito_uchiha')s.quests.resolved['canon-minato_namikaze-5']={status:'completed',year:y-2};
 if(y>=61&&b.key!=='canon-obito_uchiha')s.crisis.past.kannabi={end:'stone'};if(y>=66&&b.key==='canon-itachi_uchiha')s.crisis.past.procession={y:66,end:'told'};
 for(const [n,y] of [['kawarama',-18],['itama',-15]])if(b.key==='canon-'+n+'_senju'&&i>1){(s.saved??={})[b.lead]=y;const f=((s.ledger??={}).flags??={});f[n+'.alive']=f[n+'.saved']=true;s.crisis.past[n]={y,end:'saved'};} // he came home
 if(b.key==='canon-obito_uchiha'&&i>=7){(s.saved??={})[b.lead]=61;s.crisis.past.kannabi={end:'home'};}
 return s;}
const bondOf=(b,s)=>api.actorInfo(b.lead,s).bond;
function pick(d,c,s,win=true){if(c.check)s.stats[c.check.stat]=c.check.dc-(win?0:1);const r=api.choose(d.id,c.id,s);assert(r.ok,d.id+' '+c.id+' '+r.reason);if(c.battle){ctx.spec.onEnd(win?'win':'loss',{});use(s);}return r;}
const live=(d,s)=>{const v=api.liveScene(d,s.quests.active[d.id],s);assert(v&&!v.reason&&v.choices.length,d.id+' '+(v?.reason||'no scene'));const all=[v.prompt,...v.choices.flatMap(c=>[c.label,c.passText])].join(' ');assert(!/[{}]|undefined|\[object/.test(all),d.id+' '+v.id+': '+(all.match(/.{40}([{}]|undefined).{20}/)||[])[0]);return v;};
// Reads one chapter; choose(v) gives back the answer.
function read(b,d,s,choose){const g=api.accept(d.id,s);if(!g.ok)return g;for(let n=0;s.quests.active[d.id];n++){assert(n<30,d.id);const v=live(d,s);pick(d,choose(v),use(s));}return {ok:true};}

for(const b of books){
 const {key,B,fr,ch}=b,tag=key.slice(6),place=(x)=>tag+': '+x;
 assert(fr,place('has friction'));for(const id of fr.loved||[])assert(CH[id],place(id));
 // 1. What is written: enough choices that hurt, spread out, none of them out of all proportion, and every one comes back later.
 const hurts=ch.flatMap(d=>d.scenes.flatMap(v=>v.choices.filter(wrong).map(c=>({d,v,c}))));sum.hurts+=hurts.length;
 assert(hurts.length>=6,place(hurts.length+' choices that hurt'));assert(new Set(hurts.map(h=>h.d.step)).size>=6,place('spread over the chapters'));
 const kept=new Map();ch.forEach(d=>d.scenes.forEach(v=>v.choices.forEach(c=>(c.keep||[]).forEach(k=>kept.set(k,Math.min(kept.get(k)??99,d.step))))));
 const probe=setup(b,1);const cast=Object.keys(B.rules.cast);
 const roles=new Set(['met','home','visitor','friend','enemy','junior','student','squadmate','classmate','relative','authority','rival','present','date','reciprocal','leader','returned','by_never','by_blood','by_sore','by_breaks','retry','mended',...cast,...cast.map(k=>k+'Gone'),...cast.map(k=>k+'Leads'),...Object.keys(B.rules.conditions),...Object.keys(B.rules.combine||{}),...Object.keys(B.rules.events||{})]);
 for(const {d,v,c} of hurts){const at=place(d.step+' '+v.id+' '+c.id);assert(c.bond>=-18,at+' '+c.bond);assert(words(c.passText)>=25,at+' they react on the spot');assert(c.keep?.length,at+' is remembered');
  assert(v.choices.some(x=>!wrong(x)&&!x.if),at+' there is another answer');for(const id of c.tell||[])assert(CH[id],at+' '+id);}
 const last=ch.findLastIndex(d=>d.eventId)+1||B.rules.after||ch.length;
 for(const {d,c} of hurts)if(d.step<=last-3)assert(fr.echo.some(e=>c.keep.includes(e[0])&&e[1]>d.step&&e[1]<=ch.length),place(c.keep+' comes back in a later chapter'));
 for(const [k,from,text,when] of fr.echo){assert(kept.get(k)<from,place('echo '+k));assert(words(text)>8);for(const t of terms(when))assert(roles.has(t)||kept.has(t),place('echo '+t));}
 for(const r of fr.doors){const v=ch[r.step-1].scenes.find(v=>v.id===r.scene);assert(v?.choices.some(c=>c.id===r.choice&&!wrong(c)),place('door '+r.scene));assert(v.choices.filter(c=>c.id!==r.choice&&!c.if).length,place('a shut door leaves another one open'));for(const t of terms(r.if))assert(kept.get(t)<=r.step,place(t));
  const s=setup(b,r.step);(s.quests.stories??={})[key]={};let g=api.accept(ch[r.step-1].id,s);if(!g.ok){assert(!/undefined/.test(g.reason));continue;}s.quests.active[ch[r.step-1].id].sceneId=v.id;s.quests.active[ch[r.step-1].id].branchLog=['x'];
  const w=v.choices.find(c=>c.id===r.choice),open=live(ch[r.step-1],s).choices.some(c=>c.id===r.choice);s.quests.stories[key]=Object.fromEntries(terms(r.if).map(t=>[t,true]));const after=live(ch[r.step-1],s);
  assert(!after.choices.some(c=>c.id===r.choice),place('the door is shut'));assert(after.prompt.includes(r.say.slice(0,30)),place('and it says so'));if(!w.if)assert(open);}
 for(const [k,rows] of Object.entries(fr.lines))for(const [cond] of rows)for(const t of terms(cond))assert(roles.has(t)||kept.has(t),place('line '+k+' '+t));
 for(const k of ['why'])assert.equal(fr.lines[k].at(-1)[0],'',place(k+' has a last word'));
 for(const k of ['never','slow','quick','mended'])assert(words(fr.line[k])>5,place('line '+k));
 for(const [w,rows] of [['cool',fr.cool],['warm',fr.warm]])for(const n of Object.keys(rows))assert(ch[n-1],place(w+' '+n));
 // 2. Every choice that hurts can be chosen, costs what it should, and somebody who hears of it thinks less of you.
 for(const {d,v,c} of hurts){
  const start=d.scenes.filter(x=>x.id.startsWith('story_')||x.entry||x===d.scenes[0]).map(x=>x.id),seen=new Set(start),todo=[...start];
  while(todo.length)for(const x of d.scenes.find(q=>q.id===todo[0]).choices.concat(todo.shift()&&[]))for(const n of [x.nextScene,x.failScene,x.lossScene])if(n&&!seen.has(n)){seen.add(n);todo.push(n);}
  assert(seen.has(v.id),place(d.step+' '+v.id+' is on a way through'));
  let hit=false,no='';for(const o of [{},{age:9},{age:14},{year:d.yearMax},{child:1,age:9}]){const s=setup(b,d.step,o);if(o.age===9){s.rank='student';}
   for(const t of [v.needs,v.entry,c.if].flatMap(terms))if(kept.has(t))((s.quests.stories??={})[key]??={})[t]=true;
   for(const id of c.tell||[])s.npc[id]={met:true,rel:40,bf:{trust:20}};
   const g=api.accept(d.id,s);if(!g.ok){no+=g.reason+' ';continue;}const a=s.quests.active[d.id];a.sceneId=v.id;if(v.id!==d.scenes[0].id)a.branchLog=['x'];
   const w=api.liveScene(d,a,s);if(!w||w.reason||w.id!==v.id||!w.choices.some(x=>x.id===c.id)){no+=(w?.reason||w?.id)+' ';continue;}live(d,s);
   const had=bondOf(b,s),told=(c.tell||[]).map(id=>s.npc[id].rel);pick(d,w.choices.find(x=>x.id===c.id),s);
   const lost=had-bondOf(b,s);assert(lost>=5&&lost<=24,place(c.keep[0]+' cost '+lost));assert(F.peek(key,s).strain>=5);(c.tell||[]).forEach((id,i)=>assert(s.npc[id].rel<told[i],place(id+' heard about it')));
   assert.equal(s.quests.stories[key][c.keep[0]],true);hit=true;break;}
  assert(hit,place(d.step+' '+v.id+' '+c.id+' can be chosen '+no));
 }
 // 3. The break, for every reason there is, with every last choice; then what comes after it.
 const brk=b.aft('break'),mend=fr.mend&&b.aft('mend'),rival=fr.rival&&b.aft('rival');assert(brk,place('has a break'));
 assert(mend||rival,place('it goes on somehow'));sum.mend+=!!mend;sum.rival+=!!rival;
 const pw=words(fr.break.scenes[0].prompt)+Math.max(...fr.lines.why.map(r=>words(r[1])))+20;assert(pw>=150&&pw<=300,place('break of '+pw+' words'));assert(fr.break.scenes.at(-1).choices.length>=2);
 const step=Math.min(4,last-1),d=ch[step-1],next=ch[step];
 const whys=[...new Set(['sore','breaks','never','blood',...fr.lines.why.map(r=>r[0]).filter(c=>c&&!c.startsWith('by_'))])];
 for(const w of whys)for(const c of brk.scenes.at(-1).choices){
  const cause=/^(never|blood|breaks)$/.test(w)?w:'sore',s=setup(b,step+1);const st=F.state(key,s);st.at=step;st.due={cause,y:s.by+s.age};
  if(cause==='sore'&&w!=='sore')(s.quests.stories??={})[key]={[w.split('|')[0].split('&')[0]]:true};
  const shut=api.accept(next.id,s);assert(!shut.ok&&shut.reason.includes(fr.break.title),place('the chapters wait for the break: '+shut.reason));
  assert(api.accept(brk.id,s).ok,place('break opens'));let v=live(brk,s);assert(v.prompt.length>400);
  while(v.id!==brk.scenes.at(-1).id){pick(brk,v.choices[0],s);v=live(brk,s);}
  const back=use(copy(s));api.ensure(back);assert.equal(live(brk,back).id,v.id,place('saved in the middle of it'));
  pick(brk,c,back);assert(F.broken(key,back)&&!F.due(key,back));
  const e=elig(next,back);assert(!e.ok&&e.status==='broken'&&words(e.reason)>10,place('a clear reason: '+e.reason));
  assert(bondOf(b,back)<=15,place('events see it: '+bondOf(b,back)));
  const old=use(copy(back));api.ensure(old);assert(F.broken(key,old),place('still broken after loading'));assert(!api.accept(next.id,old).ok);
  if(c!==brk.scenes.at(-1).choices[0])continue;
  if(mend){assert(!api.accept(mend.id,use(copy(back))).ok,place('not in the same year'));
   const later=n=>{const z=use(copy(back));z.age+=n;return z;};
   if(cause==='never'||cause==='blood'){assert(!api.accept(mend.id,later(3)).ok,place('no way back after '+cause));}
   else{
    for(const x of mend.scenes.at(-1).choices){const z=later(fr.mend.after||1);assert((fr.mend.after||1)>=1);assert(api.accept(mend.id,z).ok,place('a way back'));let m=live(mend,z);while(m.id!==mend.scenes.at(-1).id){pick(mend,m.choices[0],z);m=live(mend,z);}pick(mend,x,z);
     if(x.mend){assert(F.mended(key,z)&&!F.broken(key,z)&&bondOf(b,z)>=25,place('friends again'));const y=z.by+z.age,open=ch.slice(step).filter(q=>!q.eventId&&y>=q.yearMin&&y<=q.yearMax);for(const q of open.slice(0,1)){const r=elig(q,z);assert(r.status!=='broken',place(r.reason));}
      assert(elig(next,z).status!=='broken');z.age+=1;const t=F.of(key,z);assert(t.pace!=='never'&&t.line);}
     else{assert(F.broken(key,z));assert(!api.accept(mend.id,z).ok,place('not again at once'));z.age+=2;const again=api.accept(mend.id,z),twice=again.ok;if(/is unavailable/.test(again.reason||'')){assert(!/Perhaps/.test(F.reason(key,z))||api.actorInfo(b.lead,z).away,place(F.reason(key,z)));continue;}assert.equal(twice,(fr.mend.tries||1)>1,place('a second try: '+again.reason));
      if(twice){let q=live(mend,z);while(q.id!==mend.scenes.at(-1).id){pick(mend,q.choices[0],z);q=live(mend,z);}pick(mend,x,z);z.age+=4;assert(!api.accept(mend.id,z).ok,place('that was the last time'));if(rival){const q=api.accept(rival.id,z);assert(q.ok||/is unavailable/.test(q.reason||'')&&!wl.actorStatus(b.lead,z,z.by+z.age).available,place('then as rivals'));}assert(words(F.reason(key,z))>8);}}
    }}}
  if(rival&&(cause==='never'||!mend)&&cause!=='blood'){const z=use(copy(back));z.age+=1;const g=api.accept(rival.id,z);assert(g.ok,place('rivals: '+g.reason));pick(rival,live(rival,z).choices[0],z);assert(F.peek(key,z).rival);assert.equal(elig(next,z).status,'broken');}
 }
 // 4. Nobody speaks who is dead.
 {const s=setup(b,step+1),st=F.state(key,s);st.at=step;st.due={cause:'sore',y:1};wl.recordDeath(b.lead,{cause:'test',killer:'world',state:s});for(const x of [brk,mend,rival].filter(Boolean))assert(!api.accept(x.id,s).ok,place('dead is dead '+x.id));
  api.ensure(s);assert(F.broken(key,s)&&!F.due(key,s),place('the last word was never said'));assert(!/Perhaps it can be mended|run into each other/.test(F.reason(key,s)));}
 {const s=setup(b,step+1);F.state(key,s).broken={y:1,cause:'sore',step};wl.recordDeath(b.lead,{cause:'test',killer:'world',state:s});s.age+=3;for(const x of [brk,mend,rival].filter(Boolean))assert(!api.accept(x.id,s).ok);}
 for(const [who,id] of Object.entries(B.rules.cast)){const name=(api.actorInfo(id,probe).name||'').split(' ')[0];if(!name)continue;const says=new RegExp('(says|asks|shouts|tells|whispers) '+name+'|'+name+'’s asking');
  const free=[...brk.scenes,...(mend?.scenes||[]),...(rival?.scenes||[])].flatMap(v=>[v.prompt,...v.choices.map(c=>c.passText)]).concat(Object.values(fr.lines).flat().filter(r=>!terms(r[0]).includes(who)).map(r=>r[1]));for(const t of free)assert(!says.test(t),place(name+' may be gone: '+t.slice(0,80)));
  for(const [n,t] of [...Object.entries(fr.cool),...Object.entries(fr.warm),...fr.echo.filter(e=>!terms(e[3]).includes(who)).map(e=>[e[1],e[2]])])if(says.test(t))assert(terms(B.rules.with?.[n]).includes(who),place(name+' may be gone in '+n+': '+t.slice(0,80)));}
 // 5. Chemistry: now and then somebody it will never work with. Not too often, and never a number.
 {const s=setup(b,2);delete s.quests.chem;assert.equal(F.of(key,s).pace==='never',false,place('an old save has no secret grudge'));let n=0;const N=3000,pace={};for(let i=0;i<N;i++){s.quests.chem=i*7919+13;const o=F.of(key,s);pace[o.pace]=(pace[o.pace]||0)+1;if(o.never)n++;assert(!/\d\d|%/.test(o.line),o.line);if(o.pace!=='normal')assert(words(o.line)>5,place(o.pace));}
  b.share=n/N;assert(b.share>=.05&&b.share<=.25,place('never friends: '+b.share));assert(pace.slow&&pace.quick&&pace.normal,place('slow, normal and quick: '+JSON.stringify(pace)));
  const f=copy(s);use(f);f.killed={a:1,b:1,c:1,d:1};f.rep=-40;(f.ledger.promises??={}).z={state:'broken'};let m=0;for(let i=0;i<N;i++){f.quests.chem=i*7919+13;if(F.of(key,f).never)m++;}assert(m/N<=.53,place('at worst '+m/N));b.worst=m/N;
  const k=copy(s);use(k);k.family=[{charId:b.lead,rel:60,relation:'brother',alive:true}];for(let i=0;i<300;i++){k.quests.chem=i;assert(!F.of(key,k).never,place('family stays family'));}assert(F.limit(key,k)>=F.limit(key,use(f))+15,place('harder to lose'));}
 // 6. Play: with care every book can be read to the end, even with a wrong word in it; without care it breaks, and nobody is left hanging.
 const play=(choose,o={})=>{const s=setup(b,1,{age:o.age});if(o.chem!=null)s.quests.chem=o.chem;const read1=[];for(const q of ch){if(q.eventId&&(q.step<7||ch.some(d=>d.eventId&&d.step>q.step))){s.age=q.yearMin-s.by;s.crisis.past[q.eventId]={y:q.yearMin,end:'given',title:'t',text:['t']};s.quests.resolved[q.id]={status:'completed',year:q.yearMin};if(q.step<7){(s.saved??={})[b.lead]=q.yearMin;Object.assign(s.ledger.flags??={},{[q.eventId+'.alive']:true,[q.eventId+'.saved']:true});}continue;} // an event in the middle of the book
  if(q.eventId||q.epilogue&&!ch.some(d=>d.eventId&&d.step<7))break;const y=Math.max(q.yearMin,s.by+s.age);if(y>q.yearMax)continue;s.age=y-s.by;if(y>=61&&key!=='canon-obito_uchiha')s.crisis.past.kannabi={end:'stone'};if(y>=66&&key==='canon-itachi_uchiha')s.crisis.past.procession={y:66,end:'told'};if(q.step>=7&&b.key==='canon-obito_uchiha'){s.saved[b.lead]=61;s.crisis.past.kannabi={end:'home'};}
   if(q.step%3===0){const z=copy(s);api.ensure(z);Object.keys(s).forEach(k=>delete s[k]);Object.assign(s,z);use(s);}
   if(F.due(key,s)||F.broken(key,s)){read1.stop=q.step;break;}const g=read(b,q,s,v=>choose(v,q,s));if(g.ok)read1.push(q.step);else{assert(words(g.reason)>2);(read1.why??=[]).push(q.step+' '+g.reason);}}read1.s=s;return read1;};
 const best=v=>v.choices.filter(c=>!wrong(c)).sort((a,b)=>(b.bond||0)-(a.bond||0))[0],any=v=>{const c=v.choices.filter(c=>!wrong(c));return c[Math.floor(math.random()*c.length)];};
 const most=play(best);assert(most.length>=6,place('chapters read '+most+' '+most.why));
 for(let i=0;i<12;i++){const r=play(any);assert(!r.stop,place('careless but never cruel, and it broke at '+r.stop));}
 for(const h of hurts){let used=0;const r=play(v=>{const c=v.choices.find(c=>wrong(c)&&c.id===h.c.id&&v.id===h.v.id);if(c&&!used){used=1;return c;}return best(v);});assert(!r.stop,place('one mistake is not the end: '+h.c.keep[0]));}
 {const leads=(q,id,n=0)=>{const v=q.scenes.find(x=>x.id===id);return !!v&&n<12&&v.choices.some(c=>wrong(c)||leads(q,c.nextScene,n+1));};
  const r=play((v,q)=>v.choices.find(wrong)||v.choices.find(c=>leads(q,c.nextScene))||best(v));assert(r.stop&&r.stop<=9,place('hurt them every time and it ends'));b.stop=r.stop;assert(F.due(key,r.s));assert(elig(brk,r.s).ok,place('the break can be read at once'));}
 {let i=0;while(!F.of(key,Object.assign(setup(b,1),{quests:{...setup(b,1).quests,chem:i}})).never)i++;const r=play(best,{chem:i});assert(r.stop,place('a never-friend does not come to the end of the book'));assert(r.stop>=(fr.at||4),place('but it takes a while: '+r.stop));assert.equal(F.peek(key,r.s).due.cause,'never');assert(bondOf(b,r.s)<=30+50);}
}
// Obito's book waits for a chapter of Minato's. If that friendship breaks first, it doesn't wait for ever.
{const b=books[0],s=setup(b,1);delete s.quests.resolved['canon-minato_namikaze-5'];assert(!api.accept(b.ch[0].id,s).ok);F.state('canon-minato_namikaze',s).broken={y:1,cause:'sore',step:3};const g=api.accept(b.ch[0].id,s);assert(g.ok,g.reason);}
assert(sum.rival>=4,'at least four books can end as rivals');assert(sum.mend>=4);
const mean=books.reduce((a,b)=>a+b.share,0)/books.length;assert(mean>.13&&mean<.2,'one in '+(1/mean).toFixed(1));
console.log('Never friends:',books.map(b=>b.key.slice(6)+' '+Math.round(b.share*100)+'% (at worst '+Math.round(b.worst*100)+'%, stops at '+b.stop+')').join(', '));
console.log('Friction passed:',books.length,'books,',sum.hurts,'choices that hurt,',sum.mend,'ways back,',sum.rival,'endings as rivals; on average one never-friend in',(1/mean).toFixed(1));
