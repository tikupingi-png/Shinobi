const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const ctx={window:{},S:null,setTimeout(){},RANK_IDX:{child:0,genin:2,jonin:5}};
vm.runInNewContext(fs.readFileSync('src/quests.js','utf8'),ctx);
const api=ctx.window._QUESTS_API;
for(const key of ['ws','found','ww1','ww2','war3','mass','naruto','village-quests','mist-quests','pinnacles','arcs-shisui']){
 const data=JSON.parse(fs.readFileSync('quests/'+key+'.json'));
 api.registerPack(key,data);
 assert(data.quests.length);
 for(const d of data.quests)assert(api.getQuest(d.id),d.id);
}
assert(!api.allQuests().some(q=>/^(field-|job_)/.test(q.id)));
for(const witness of [true,false]){
 let s=ctx.S={by:-15,age:10,rank:'genin',level:10,quests:{active:{'job_old':{},'field-ws-0-0':{}},pendingBeats:['job_old'],claimedRewards:{old:true}},qCredits:9};
 const q=api.ensure(s);
 assert.equal(Object.keys(q.active).length,0);assert.equal(q.pendingBeats.length,0);assert(q.claimedRewards.old);
 const id='FORD-BELL',d=api.getQuest(id);
 assert(!api.accept(id,s).ok);
 q.resolved['FORD-2']={status:'archived_era',year:-5};assert(!api.accept(id,s).ok);
 q.resolved['FORD-2'].status='completed';q.flags['ford.2.3']=witness;
 assert(!api.matches({not:{path:'missing',eq:1}},s));
 assert(api.matches({any:[{path:'rank',eq:'genin'},{flag:'other'}]},s));
 s.age+=2;assert(!api.accept(id,s).ok);s.age-=2;
 assert(api.followUps('FORD-2',s).some(d=>d.id==='FORD-3'));
 assert(api.followUps('FORD-2',s).some(d=>d.id===id));
 assert(api.accept(id,s).ok);assert(!api.accept('FORD-3',s).ok);
 assert.equal(api.liveScene(d,q.active[id],s).prompt.includes('healer'),witness);
 s=ctx.S=JSON.parse(JSON.stringify(s));
 for(const choice of ['follow','hide',witness?'song':'parcel','stand',witness?'code':'seal'])assert(api.choose(id,choice,s).ok,choice);
 assert.equal(s.quests.resolved[id].branchLog.length,5);
 assert.equal(s.qCredits,witness?12:11);assert(!api.accept(id,s).ok);
 assert(api.accept('FORD-3',s).ok);
 assert.equal(api.choose('FORD-3','answer',s).ok,witness);
}
let s=ctx.S={age:12,by:-20,npc:{friend:{rel:65,met:true}}};
const d={id:'fixture',category:'main',actors:[{charId:'friend',required:true}],when:{path:'$actor.friend.bond',gte:60},scenes:[{id:'one',choices:[{id:'go',relDelta:{friend:5}}]}]};
api.registerPack('fixture',{quests:[d]});assert(api.accept(d.id,s).ok);
s.captives=[{cid:'friend'}];assert(!api.choose(d.id,'go',s).ok);
s.captives[0].gone=true;s.npc.friend.dead=true;assert(!api.choose(d.id,'go',s).ok);
s.npc.friend.dead=false;assert(api.choose(d.id,'go',s).ok);assert.equal(s.npc.friend.rel,70);
console.log('Quest continuity checks passed');

for(const d of api.allQuests().filter(q=>q.id.startsWith('VQ-')&&q.nextQuestId))assert.equal(api.getQuest(d.nextQuestId).requiresQuest,d.id);
s.early={cls:[{id:'friend'}]};s.team={mates:[{id:'friend'}]};
assert(api.matches({path:'$actor.friend.classmate',eq:true},s));
assert(api.matches({path:'$actor.friend.teammate',eq:true},s));
s.passed={friend:0};assert(api.matches({path:'$actor.friend.dead',eq:true},s));

const pack=JSON.parse(fs.readFileSync('quests/chronicles.json'));
assert.equal(new Set(pack.book.map(a=>a.name)).size,50);
api.registerPack('chronicles',pack);
for(const a of pack.book)for(const route of ['a','b']){
 const y={ws:-10,found:3,ww1:16,ww2:30,war3:53,mass:65,naruto:80}[a.era];
 let state=ctx.S={by:y-12,age:12,village:a.village,stats:{speed:30,intelligence:30},rank:'genin',npc:{}};
 assert.equal(a.chapters.length,10);
 for(let i=1;i<=10;i++){
  const id=a.key+'-'+i;
  if(i===4||i===8){assert(!api.accept(id,state).ok);state.age++}
  assert(api.accept(id,state).ok,id);
  for(const key of route==='a'?['together','speed','a','private','study']:['self','wait','b','public','pay']){
   const res=api.choose(id,key,state);assert(res.ok,id+' '+key+' '+res.reason);
  }
  assert.equal(state.quests.resolved[id].endingId,route);
  assert(!api.accept(id,state).ok);
  state=ctx.S=JSON.parse(JSON.stringify(state));
 }
 assert(state.npc['story_'+a.key].rel>0);
}
console.log('50 arcs, 500 chapters, 1000 completions passed');

for(const key of Object.keys(api.PACK_URLS).filter(k=>k.startsWith('story-'))){
 const data=JSON.parse(fs.readFileSync(api.PACK_URLS[key]));
 api.registerPack(key,data);
 const a=data.book[0];
 assert.equal(a.chapters.length,10);
 for(const route of ['a','b']){
  const s=ctx.S={by:a.from-12,age:12,rank:'genin',village:a.village,stats:{speed:30},family:route==='a'?[{charId:a.actorId,role:'father',rel:40,alive:true}]:[],npc:{}};
  s.captives=[{id:a.actorId}];assert(!api.accept(key+'-1',s).ok);s.captives=[];
  for(let i=1;i<=10;i++){
   const id=key+'-'+i;
   if(i===4||i===8){assert(!api.accept(id,s).ok);s.age++}
   assert(api.accept(id,s).ok,id);
   const sc=api.liveScene(api.getQuest(id),s.quests.active[id],s);
   if(route==='a')assert(sc.prompt.includes('father'),id);
   for(const action of [i===10&&route==='a'?'endorse':'self','speed',route,'private','study'])assert(api.choose(id,action,s).ok,id+' '+action);
   s.quests=JSON.parse(JSON.stringify(s.quests));
   assert.equal(s.quests.resolved[id].endingId,route);
  }
  assert(s.npc[a.actorId].mt);
  if(s.family.length)assert.equal(s.npc[a.actorId].rel,s.family[0].rel);
 }
 console.log(key,'both endings passed');
}
