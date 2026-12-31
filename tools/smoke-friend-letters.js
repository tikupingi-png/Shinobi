// Run real mailbox, growth and frozen clocks against the shipped bundle.
const assert=require('node:assert/strict');
const c=require('./engine-play').load(process.argv[2]||'index.html');
const {BONDS:B,Letters:L,NPCSIM:N,CRISIS:C,ShinobiLife:G,WLEDGER:W,__ev:ev}=c;
c.SL_CRISIS_MANUAL=true;c.SL_ANYONE=true;
let s;
function life(y,v='konoha'){
  const by=y-22;
  G.newLife({name:'Nao',by,clan:'clan_nara',village:'village_'+v,sex:'f'});
  s=G.state();
  Object.assign(s,{age:22,rank:'jonin',level:48,family:[],kids:[],partner:null,team:null,npc:{},letters:null});
  ev('stS();p4ensure(S)');W.ensure(s);N.ensure();
}
function reload(){
  const data=JSON.stringify(s);
  ev('S=JSON.parse('+JSON.stringify(data)+')');s=G.state();
}
const at=y=>s.age=y-s.by;
function mail(k,rel=85){
  const id=B.people[k]?.id||k;
  s.npc[id]={met:1,rel};
  L.year();L.year();
  const msgs=s.letters.pending.filter(m=>m.id===id);
  assert.equal(msgs.length,1,k+' in '+(s.by+s.age));
  return msgs[0];
}
for(const [k,y] of Object.entries({kagami:29,pakura:48,darui:73,temari:78,chojuro:78,kurotsuchi:78})){
  life(y,k==='kagami'?'suna':'konoha');
  const m=mail(k);
  assert.equal(m.kind,k);assert.equal(m.from,B.people[k].v);
  const save=JSON.stringify(s),answers=new Set();
  for(const a of [0,1,2]){
    ev('S=JSON.parse('+JSON.stringify(save)+')');s=G.state();
    assert(L.answer(m.key,a));assert(!L.answer(m.key,a));
    assert.equal(s.letters.history.length,1);answers.add(s.letters.history[0].reply);
    assert(!/undefined|NaN/.test(s.letters.history[0].reply));
    assert.equal(s.letters.plans[m.id].year,y+1);
    assert.equal(s.letters.lessons[m.id].field,a===0);
    at(y+1);ev('Growth.year()');
    const growth=ev('Growth.read("'+m.id+'")');
    assert(growth.xp>=s.letters.plans[m.id].xp);
    const xp=growth.xp;ev('Growth.year()');assert.equal(growth.xp,xp);
    at(y+4);L.year();assert(!s.letters.pending.some(n=>n.kind===k));
  }
  assert.equal(answers.size,3,k+' has three replies');
}
// An earned story friendship does not require grinding a second meter.
life(78);s.bo={darui:{a:'kept',y:77}};
const d=mail('darui',12);s.bo.darui.hurt=1;
assert(!L.notice());assert(!L.answer(d.key,1));delete s.bo.darui.hurt;
s.world={wars:[{fronts:{village_kumo:{}}}]};assert(!L.notice());assert(!L.answer(d.key,0));
s.world.wars[0].fronts.village_kumo.done=1;
assert(L.notice());reload();assert(L.answer(d.key,1));
// A smaller village can send a personal message too.
life(72);s.npc.char_konan={met:1,rel:85};
const resident='sim:ame:50:0';
W.relate(resident,{trust:80},'Met at the crossing');
L.year();assert(!s.letters.pending.some(m=>m.id==='char_konan'),'Konan has left Ame');
const ame=s.letters.pending.find(m=>m.id===resident);assert(ame);assert.equal(ame.from,'village_ame');assert.equal(ame.kind,'border');
W.recordDeath(ame.id,{year:72,source:'test',silent:true});assert(!L.answer(ame.key,0));L.year();assert(!L.notice());
for(const [event,k,other,year,n,field,training] of [
  ['decoy','kagami','char_tobirama_senju',32,5,'lead','squad'],
  ['pain','temari','char_shikamaru_nara',79,2,'safe','knows'],
  ['rainwar','kurotsuchi','char_akatsuchi',79,3,'safe','dam']
]){
  for(const mode of ['unmet','field','training','lost','hurt','rival','self','late']){
    life(year-1);
    const id=B.people[k].id;
    let m;
    if(mode!=='unmet'){
      if(k==='kagami')s.bo={kagami:{a:'did',y:year-2}};
      m=mail(k);
      assert.equal(m.kind,k);
      if(mode!=='late')assert(L.answer(m.key,mode==='training'?1:0));
    }
    at(year);
    if(event==='rainwar'){s.arc.f.yahiko=1;c.AKA.sync();}
    if(mode==='self')s.canonId=other;
    if(mode==='lost')W.setStatus(id,'missing',{why:'away'});
    const orig=N.ties;
    if(mode==='rival')N.ties=()=>[{id:other,kind:'rival'}];
    assert(C.start(event,event==='rainwar'),event+' '+mode+' '+ev('curYear()')+' '+JSON.stringify(C.plan()?.c));
    if(mode==='late')assert(L.answer(m.key,0));
    if(mode==='hurt')C.ctx().hurtActor(id,'Hurt during the crisis.');
    for(let i=1;i<n;i++)C.wait();
    reload();
    // Replay the same beat with the friendship removed. Only the pair's
    // action should account for the difference between the two meter values.
    const save=JSON.stringify(s);
    N.ties=()=>[];C.wait();
    const alone={...C.active().m};
    ev('S=JSON.parse('+JSON.stringify(save)+')');s=G.state();
    N.ties=mode==='rival'?()=>[{id:other,kind:'rival'}]:orig;
    C.wait();N.ties=orig;
    const pair=C.active().f.friends;
    if(['lost','hurt','rival','self'].includes(mode))assert(!pair,event+' '+mode);
    else{
      assert(pair,event+' '+mode);
      assert.deepEqual([...pair.pair],[id,other]);
      if(mode==='field'||mode==='training')assert.equal(pair.move,mode==='field'?field:training);
      if(mode==='late'||mode==='unmet')assert(Math.abs(pair.amount)<=6);
      assert.equal(C.active().m[pair.move]-alone[pair.move],pair.amount);
      const record=JSON.stringify(pair);
      reload();C.wait();assert.equal(JSON.stringify(C.active().f.friends),record);
    }
  }
}
console.log('PASS cross-village letters, advice, training, availability, 24 crisis histories and reloads');
