// Who is let into which story: every chapter and every frozen event, for every village, age and rank. Table: src/doors.js
// Reported by a player: eight years old and in the middle of Orochimaru's defection; from Konoha and offered the book of A, the Raikage.
const fs=require('node:fs'),assert=require('node:assert/strict');
const k=require('./story-walk.cjs')('canon-a_yotsuki'),{ctx,ev,api,wl}=k,C=ctx.CRISIS,R=ctx.REASONS,D=ctx.DOORS;ctx.SL_ANYONE=false;
for(const key of Object.keys(api.PACK_URLS))api.registerPack(key,JSON.parse(fs.readFileSync(api.PACK_URLS[key])));
const all=api.allQuests().filter(d=>d.written&&!d.friction),books=[...new Set(all.map(d=>d.arcId))],VIL=['konoha','suna','kumo','kiri','iwa','ame'].map(v=>'village_'+v);
function life(o){const s=k.setup(1,{exact:1,year:o.year,age:o.age??20,rank:o.rank||'jonin',stranger:1});s.village=o.village||'village_konoha';s.clan=o.clan||'clan_nara';s.npc={};s.family=[];s.quests.resolved={};s.quests.stories={};s.ledger=null;s.ws=null;s.crisis={past:{}};
  wl.ensure(s);return s;}
// how the book looks from here: every earlier chapter is done
function at(d,o){const s=life({year:d.yearMin,village:d.written.home,...o});for(let i=1;i<d.step;i++)s.quests.resolved[d.arcId+'-'+i]={status:'completed',year:d.yearMin};if(o.met)s.npc[d.storyActor]={met:1,rel:50,mt:{how:'x',y:d.yearMin-1}};o.more?.(s);return s;}
const reason=(d,o)=>{const s=at(d,o),r=api.eligibility(d,s);return r.ok?'':r.reason;};
const short=d=>d.arcId.replace('canon-','');

// 1. The table is complete: a new book or event without a row fails here.
for(const b of books){const row=D.BOOKS[b.replace('canon-','')],n=all.filter(d=>d.arcId===b).length;assert(row,b+' has a row');assert.equal(row.split(' ').length,n,b+' has one door per chapter');
  for(const d of all.filter(d=>d.arcId===b))assert.equal(D.row(short(d),d.step)===null,!!d.eventId,d.id+' is an event, or isn’t');}
assert.equal(Object.keys(D.BOOKS).length,books.length);
const dyn=Object.keys(C.defs).filter(id=>C.defs[id].dyn),cal=Object.keys(C.defs).filter(id=>!C.defs[id].dyn&&C.defs[id].year!=null&&!/^front_|^crow_/.test(id));
const other=['hearing','succession','verdict','rainwar','crater']; // the Uchiha's own, which ask for clan and age themselves, and the two nights of the war (from twelve)
for(const id of cal)assert(D.EVENTS[id]||D.OPEN.includes(id)||other.includes(id),id+' has a door');
for(const id of Object.keys(D.EVENTS).concat(D.OPEN))assert(C.defs[id],id+' exists');
for(const [id,e] of Object.entries(D.EVENTS)){assert(e.home<=(e.friend??e.any)&&(e.friend??e.any)<=e.any,id);assert(D.HEARD[id]||R.list[id],id+': something is said about it in the morning');for(const c of [...(e.who||[])])assert(ev('CHAR')[c],id+' '+c);for(const c of e.clan||[])assert(ev('CLAN')[c],c);}

// 2. Another village: a grown jōnin who doesn't know anybody there is never let in, in any year, war or no war.
let asked=0;
for(const d of all)if(!d.eventId)for(const v of VIL)if(v!==d.written.home)for(const year of [d.yearMin,d.yearMax]){asked++;const s=at(d,{village:v,year,age:30});if(!D.ABROAD[short(d)]){assert(!api.eligibility(d,s).ok,d.id+' '+v);
    s.npc[d.storyActor]={met:1,rel:60,mt:{how:'x',y:year}};assert(!api.eligibility(d,s).ok,d.id+' '+v+' met');}
  else if(short(d)==='minato_namikaze')assert(!api.eligibility(d,s).ok,d.id+' '+v);}
// the player's case, word for word
for(const d of all.filter(d=>d.arcId==='canon-a_yotsuki'&&!d.eventId)){assert.match(reason(d,{village:'village_konoha'}),/takes place in Kumo/);if(d.step===1)assert.equal(reason(d,{age:5,rank:'student'}),'');}
// the journal calls it by its name, and doesn't offer it
{const d=api.getQuest('canon-a_yotsuki-4'),s=at(d,{village:'village_konoha'});k.use(s);assert(!api.allQuests().some(q=>q.arcId===d.arcId&&api.statusOf(q,s)==='ready'));assert(!ctx.BOARD.cards().some(c=>/a_yotsuki/.test(c.g)));}
// the three books for somebody from outside: only for somebody they know, grown up, and with a headband
{const m=api.getQuest('canon-minato_namikaze-4'),o={village:'village_kumo',met:1};assert.equal(reason(m,{...o,age:14,rank:'genin'}),'');assert.match(reason(m,{...o,age:11,rank:'genin'}),/too young/);assert.match(reason(m,{...o,age:14,rank:'student'}),/Graduate/);assert.match(reason(m,{...o,met:0}),/know/);
 for(const b of ['nagato_uzumaki','konan']){const d=api.getQuest('canon-'+b+'-1'),road=s=>{s.quests.resolved['canon-jiraiya-1']={status:'completed',year:72};};
  assert.equal(reason(d,{village:'village_konoha',met:1}),'');assert.equal(reason(d,{village:'village_konoha',more:road}),'');assert.match(reason(d,{village:'village_konoha'}),/know/);assert.match(reason(d,{village:'village_konoha',met:1,age:13}),/too young/);assert.match(reason(d,{village:'village_konoha',met:1,age:16,rank:'genin'}),/chūnin/);}}

// 3. Too young, or without a headband: nobody gets in under the age in the table; at that age the door is open.
let doors=0;
for(const d of all){const r=D.row(short(d),d.step);if(!r)continue;const rank=r.rank===3?'chunin':r.rank||d.step>=d.written.fieldFrom?'genin':r.age<6?'student':r.age>=12?'genin':'student',met={met:1};doors++;
  for(let age=1;age<r.age;age++)assert(!api.eligibility(d,at(d,{...met,age,rank:'jonin'})).ok,d.id+' at '+age);
  const now=reason(d,{...met,age:r.age,rank});assert(!/too young|Graduate|chūnin/.test(now),d.id+' at '+r.age+': '+now);
  if(r.rank)assert(!api.eligibility(d,at(d,{...met,age:20,rank:r.rank===3?'genin':'student'})).ok,d.id+' without a headband');
  if(r.age>=9&&!r.rank&&!['retold'].includes(d.arcId)){const kin=s=>{s.family=[{id:'f',charId:d.storyActor,name:d.storyName,alive:true,rel:60,sib:1}];};assert(!/too young/.test(reason(d,{...met,age:r.age-3,rank:d.step>=d.written.fieldFrom?'genin':'student',more:kin})),d.id+' at home');}}
// what has begun may be finished, even in a life that wouldn't be let in today
{const d=api.getQuest('canon-rock_lee-4'),s=at(d,{met:1,age:20});assert(api.accept(d.id,s).ok);s.by=d.yearMin-8;s.age=8;s.rank='student';k.use(s);const v=api.liveScene(d,s.quests.active[d.id],s);assert(!v.reason&&v.choices.length);assert(api.choose(d.id,v.choices[0].id,s).ok);}

// 4. The frozen events. Every one of them, seen by a child, a friend, the family and a grown stranger.
const home=id=>C.defs[id].village;
function event(id,o){const s=life({year:C.defs[id].year,village:home(id),clan:'clan_nara',...o});if(C.defs[id].year<0||id==='valley')s.ws={on:1};s.villageStanding=90;s.rep=80;o.more?.(s);return k.use(s);}
for(const [id,e] of Object.entries(D.EVENTS)){
  for(let a=3;a<e.any;a++){event(id,{age:a,rank:'genin'});if(R.close(id)==='any'){assert(R.young(id),id+' at '+a);assert.deepEqual([...R.ask(C.defs[id]).ways],[],id+': nobody asks a child');}}
  event(id,{age:e.any,rank:'genin'});assert(!R.young(id),id+' from '+e.any);
  if(e.g){event(id,{age:25,rank:'student'});assert(R.young(id),id+' needs a headband');}
  const who=(R.list[id]?.who||[]).concat(e.who||[])[0];if(!who)continue;
  event(id,{age:e.home,rank:'genin',more:s=>{s.family=[{id:'f',charId:who,name:'x',alive:true,rel:60}];}});assert.equal(R.close(id),'home');assert(!R.young(id),id+' at home from '+e.home);
  event(id,{age:e.friend??e.any,rank:'genin',more:s=>{s.npc[who]={met:1,rel:60};}});if(R.close(id)!=='home')assert.equal(R.close(id),'friend');assert(!R.young(id),id+' as a friend');}
// the player's case, word for word: eight, in the Academy, in the year he goes. Even knowing Anko, and even with the child missing from the lane
for(const [age,rank,rel] of [[8,'student',0],[8,'student',60],[11,'genin',60],[13,'student',60]]){const s=event('leaving',{age,rank,more:s=>{if(rel)s.npc.char_anko_mitarashi={met:1,rel};}}),b=JSON.stringify([s.health,s.trauma||0,s.happiness,s.xp]);
  assert(C.start('leaving'));assert(!C.active(),'nothing to play');const p=C.past('leaving');assert(p.out&&!p.rw);assert.equal(JSON.stringify([s.health,s.trauma||0,s.happiness,s.xp]),b);assert(s.ledger.flags['leaving.played']||p.end);}
event('leaving',{age:12,rank:'genin'});assert(R.ask(C.defs.leaving).ways.some(w=>w.id==='shoe'),'from twelve, with a headband, somebody asks');
// both ends of the bridge, and the morning after: everybody hears something, nobody is told that they were there
for(const id of Object.keys(D.EVENTS)){const s=event(id,{age:5,rank:'student'});if(!C.plan(id)||C.plan(id).c.prevented)continue;const min=D.EVENTS[id];if(min.home<=5&&R.close(id)==='home')continue;assert(C.start(id),id);assert(!C.active(),id);const p=C.past(id);assert(p&&p.out,id);assert(p.title&&p.text.join('').length>40,id+' '+p.title);}
// saved and loaded in between, and handed on to an heir: a young life stays outside
{const s=event('kannabi',{age:6,rank:'student'});k.use(JSON.parse(JSON.stringify(s)));assert(C.start('kannabi'));assert(C.past('kannabi').out);k.use(JSON.parse(JSON.stringify(ev('S'))));assert(C.past('kannabi').out&&!C.active());}
// 5. The small stories of every year: what a child may meet is from the schoolyard, and a story about somebody needs that somebody.
{const ST=ev('ST_EV'),ER=ev('ER_BY'),small=new Set(['rival','k_fire','k_rock','hyuga_branch','s_water','s_gaara','i_stone','u_storm','a_orphans','a_angel']),open=(id,o)=>{const e=ST.find(x=>x.id===id),s=life(o);ev('stS()');const y=ev('curYear()');return y>=e.y[0]&&y<=e.y[1]&&!!e.pre();};
 for(let year=1;year<=98;year++)for(const village of VIL){const s=life({year,village,age:8,rank:'student'});ev('stS()');for(const e of ST){if(year<e.y[0]||year>e.y[1]||C.defs[e.id]||['hanzo','massacre_night','invasion'].includes(e.id))continue;let ok;try{ok=e.pre();}catch(x){ok=false;}assert(!ok||small.has(e.id),e.id+' asks a child of eight in Year '+year);}}
 const G='char_gaara_kazekage';assert(open('s_gaara',{year:68,village:'village_suna',age:9,rank:'student'}));assert(!open('s_gaara',{year:76,village:'village_suna',age:9,rank:'student'}));
 {life({year:68,village:'village_suna',age:9,rank:'student'});wl.setStatus(G,'missing',{until:80});assert(!ST.find(x=>x.id==='s_gaara').pre(),'nobody sits on that swing');}
 const er=(id,o)=>{life(o);return ev('erOK')(ER[id],o.year);};
 assert(!er('f_beasts',{year:8,age:11,rank:'student'}));assert(er('f_beasts',{year:8,age:15,rank:'genin'}));assert(!er('n_tsunade',{year:76,age:11,rank:'student'}));assert(!er('n_alliance',{year:79,age:20,village:'village_ame'}));assert(er('n_alliance',{year:79,age:20,village:'village_kiri'}));}
// 6. A team's teacher lives in the village in that year, and has time for three children.
for(const [v,from,to,never] of [['konoha',63,90,'orochimaru'],['konoha',63,74,'jiraiya'],['konoha',5,40,'mito_uzumaki'],['suna',58,90,'sasori'],['kiri',69,90,'kisame_hoshigaki'],['ame',25,79,'hanzo_ame'],['ame',63,79,'nagato_uzumaki']])for(let y=from;y<=to;y+=4){life({year:y,village:'village_'+v});for(let i=0;i<20;i++)assert.notEqual(ev("(eaSensei("+y+",'village_"+v+"')||{}).id"),'char_'+never,never+' teaches in Year '+y);}
{life({year:60});let n=0;for(let i=0;i<80;i++)if(ev("(eaSensei(60,'village_konoha')||{}).id")==='char_orochimaru')n++;assert(n,'before he left he had pupils');}
// 7. What comes after an event: for whoever was there, or is close to the person it's about.
{const A=api.getQuest('AFT-LEA-SHOES'),T=api.getQuest('AFT-UCH-TABLE'),D=ev('DOORS'),s=life({year:64,age:20});s.ledger.flags['oro.played']=1;
 const rec=x=>{s.crisis={past:{leaving:x}};return api.eligibility(A,s).ok;};
 assert(rec({y:63,end:'gone'}),'you were there');assert(!rec({y:63,end:'gone',out:1}),'you only heard of it');assert(!rec({y:63,end:'gone',old:1}),'your mother was there');
 s.crisis.past.massacre={y:70,end:'massacre',out:1};assert(D.after(T,s));s.npc.char_sasuke_uchiha={met:1,rel:40};assert.equal(D.after(T,s),'','a friend may come to dinner');
 const hut=api.getQuest('AFT-KIT-HUT-LEAF'),h=life({year:56,age:10,rank:'student'});assert(!api.eligibility(hut,h).ok,'no child leads a squad into the snow');assert(api.eligibility(hut,life({year:56,age:13})).ok);
 for(const d of api.allQuests().filter(d=>d.of))assert(C.defs[({hanzo:'sannin_ame'})[d.of]||d.of],d.id+' belongs to no event');}
console.log(`The doors hold: ${books.length} books, ${doors} chapters, ${asked} visits from abroad, ${Object.keys(D.EVENTS).length} events with a door and ${D.OPEN.length} without.`);
