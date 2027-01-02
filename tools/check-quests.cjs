const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const root=fs.existsSync('quests/story-shisui_uchiha.json')?'':'engine/';
const curYear=s=>s.by+s.age,ctx={window:{},S:null,setTimeout(){},curYear,charAgeIn:(id,y)=>y-({char_shisui_uchiha:52,char_itachi_uchiha:57}[id]??0),clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),RANK_IDX:{child:0,student:1,genin:2,chunin:3,jonin:5}};
for(const f of ['doors','quests'])vm.runInNewContext(fs.readFileSync(root+'src/'+f+'.js','utf8'),ctx);ctx.DOORS=ctx.window.DOORS;
const api=ctx.window._QUESTS_API,key='canon-shisui_uchiha',lead='char_shisui_uchiha';
api.registerPack(key,JSON.parse(fs.readFileSync(root+'quests/story-shisui_uchiha.json')));
let s=ctx.S={by:52,age:11,village:'village_konoha',clan:'clan_uchiha',level:35,rank:'chunin',stats:{speed:50,intelligence:50,taijutsu:50},npc:{[lead]:{mt:1,rel:25}}};
for(const k of ['board','chronicles','pinnacles','saveable_deaths','village_quests','ws','arcs_shisui'])api.registerPack(k,{quests:[{id:'CH41-1'},{id:'ARC-SHS-01'}]});
assert.equal(api.allQuests().length,10,'only the book is loaded: no retired pack, no old arc');
for(const invalid of [{npc:{[lead]:{alive:false}}},{captives:[{id:lead}]},{killed:{[lead]:61}},{rank:'child'},{age:5},{rogue:{active:true}},{village:'village_kiri'}]){
 const copy=JSON.parse(JSON.stringify({...s,...invalid}));assert(!api.accept(key+'-1',copy).ok,JSON.stringify(invalid));
 for(const old of ['CH41-1','ARC-SHS-01'])assert(!api.accept(old,copy).ok);
}
for(let i=1;i<=9;i++){
 const id=key+'-'+i,def=api.getQuest(id);
 if(i>1){const early=JSON.parse(JSON.stringify(s));delete early.quests.resolved[key+'-'+(i-1)];assert(!api.accept(id,early).ok,id+' needs the chapter before it');}
 s.age=def.yearMin-s.by-1;if(def.yearMin>63)assert(!api.accept(id,s).ok,id+' waits for its year');
 s.age=def.yearMin-s.by;
 const gate=api.accept(id,s);assert(gate.ok,id+' '+gate.reason);
 const live=()=>api.liveScene(def,s.quests.active[id],s);
 for(const change of [{captives:[{id:lead}]},{killed:{[lead]:curYear(s)}},{village:'village_kiri'}]){
   const resumed=JSON.parse(JSON.stringify({...s,...change})),before=JSON.stringify(resumed.quests.active[id]);
   assert.equal(api.choose(id,live().choices[0].id,resumed).ok,false,id+' should stop after '+Object.keys(change)[0]);
   assert.equal(JSON.stringify(resumed.quests.active[id]),before,id+' moved while blocked');
   assert(!resumed.quests.resolved[id]);
 }
 let r,n=0;do{const c=live().choices.find(c=>!c.battle&&!c.triggersAwakening);assert(c,id+' '+live().id+' has a peaceful way');r=api.choose(id,c.id,s);assert(r.ok,id+' '+r.reason);s=ctx.S=JSON.parse(JSON.stringify(s));}while(!r.completed&&++n<12);
 assert(r.completed&&s.quests.resolved[id].status==='completed',id);assert(!api.accept(id,s).ok,id+' only once');
}
// The tenth chapter is the event. It cannot be opened by hand, and the event's record closes it, once.
s.age=17;const last=key+'-10',gate=api.accept(last,s);assert(!gate.ok);assert.match(gate.reason,/event of year 69/);
s.crisis={past:{cliff:{y:69,end:'river',title:'The Naka',text:['x']}}};api.ensure(s);const n=s.quests.consequences.length;api.ensure(s);
assert.equal(s.quests.resolved[last].endingId,'river');assert.equal(s.quests.consequences.length,n);assert.equal(Object.keys(s.quests.resolved).length,10);
assert(!s.ey?.jar?.length,'nobody is handed an eye by a book');assert(s.npc[lead].met&&Object.keys(s.quests.stories[key]).length>8,'he remembers');
console.log('Shisui 10/10 passed: gates, blocked chapters, reloads, and the event as the last chapter');
