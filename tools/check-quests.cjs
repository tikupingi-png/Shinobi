const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const ctx={window:{},S:null,setTimeout(){},RANK_IDX:{child:0,genin:2,jonin:5}};
vm.runInNewContext(fs.readFileSync('src/quests.js','utf8'),ctx);
const api=ctx.window._QUESTS_API;
for(const [key,y] of Object.entries({ws:-5,found:8,ww1:20,ww2:32,war3:55,mass:70,naruto:80})){
 api.registerPack(key,JSON.parse(fs.readFileSync('quests/'+key+'.json')));
 let list=api.allQuests().filter(d=>d.id.startsWith('field-'+key+'-'));
 assert(new Set(list.map(d=>d.id)).size>=100);
 for(let branch=0;branch<2;branch++){
 let s=ctx.S={by:y-20,age:20,rank:'jonin',stats:{intelligence:40},level:30,rep:0,xp:0,ryo:0};
 for(const gate of [{minAge:21},{minRank:'genin',minStats:{intelligence:41}},{minRank:'kage'},{village:'other'},{clan:'other'},{timeline:'other'}]) assert(!api.eligibility({...list[0],...gate},s).ok);
 assert(!api.accept(list[1].id,s).ok);
 for(const d of list){
 assert(api.accept(d.id,s).ok,d.id);
 for(let i=0;i<5;i++){
 let scene=d.scenes.find(sc=>sc.id===s.quests.active[d.id].sceneId);
 assert(scene.choices.length>=2);
 let r=api.choose(d.id,scene.choices[branch].id,s);
 assert(r.ok);assert.equal(r.completed,i===4);
 }
 assert(!api.accept(d.id,s).ok);
 }
 }
 console.log(key,list.length);
}