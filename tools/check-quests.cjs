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
