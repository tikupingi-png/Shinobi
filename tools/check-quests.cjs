const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const root=fs.existsSync('quests/arcs-shisui.json')?'':'engine/';
const ctx={window:{},S:null,setTimeout(){},RANK_IDX:{child:0,genin:2,chunin:3,jonin:5}};
vm.runInNewContext(fs.readFileSync(root+'src/quests.js','utf8'),ctx);
const api=ctx.window._QUESTS_API;
api.registerPack('arcs_shisui',JSON.parse(fs.readFileSync(root+'quests/arcs-shisui.json')));
const choices=['honest_talk','flank_with_itachi','defensive_roll','swear_peace','flip_moderates','back_shisui_and_expose','intercept_danzo','hide_shisui_alive','rally_for_dawn','crimson_dawn_peace'];
let s=ctx.S={by:52,age:10,village:'village_konoha',clan:'clan_uchiha',level:35,rank:'chunin',stats:{speed:50,intelligence:50,taijutsu:50},npc:{char_shisui_uchiha:{mt:1,rel:25}}};
for(const key of ['board','chronicles','pinnacles','saveable_deaths','village_quests','ws'])api.registerPack(key,{quests:[{id:'CH41-1'}]});
assert.equal(api.allQuests().length,10);
for(const invalid of [{npc:{}},{npc:{char_shisui_uchiha:{rel:90}}},{npc:{char_shisui_uchiha:{mt:{how:'your village'}}}},{captives:[{id:'char_shisui_uchiha'}]},{killed:{char_shisui_uchiha:61}},{arc:{f:{uchihaSafe:true}}},{village:'village_kiri'}]){
 const copy=JSON.parse(JSON.stringify({...s,...invalid}));assert(!api.accept('ARC-SHS-01',copy).ok);
 assert(!api.accept('CH41-1',copy).ok);
}
for(let i=0;i<10;i++){
 const id='ARC-SHS-'+String(i+1).padStart(2,'0');
 s.age=[10,10,11,11,13,14,15,15,16,17][i];
 const gate=api.accept(id,s);assert(gate.ok,id+' '+gate.reason);
  const lead=(i<8?'char_shisui_uchiha':'char_itachi_uchiha');
  for(const change of [{captives:[{id:lead}]},{killed:{[lead]:s.by+s.age}},{village:'village_kiri'}]){
    const resumed=JSON.parse(JSON.stringify({...s,...change}));
    const before=JSON.stringify(resumed.quests.active[id]);
    const result=api.choose(id,choices[i],resumed);
    assert.equal(result.ok,false,id+' should stop after '+Object.keys(change)[0]);
    assert.equal(JSON.stringify(resumed.quests.active[id]),before,id+' moved while blocked');
    assert(!resumed.quests.resolved[id]);
  }
 if(i===7){
   const alt=JSON.parse(JSON.stringify(s));
   const end=api.choose(id,'accept_legacy',alt);
   assert(end.ok&&end.completed&&end.narrative.includes('Eye jars'));
   assert.equal(alt.ey.jar[0].mkSet,'shisui');
   assert.equal(alt.ey.jar[0].side,'L');
   alt.age=16;
   assert(!api.accept('ARC-SHS-09',alt).ok);
   alt.ey.jar=[];api.ensure(alt);assert.equal(alt.ey.jar.length,0);
   delete alt.quests.claimedRewards.shisuiLeftEye;
   alt.quests.active['ARC-SHS-09']={};
   api.ensure(alt);api.ensure(alt);
   assert.equal(alt.ey.jar.length,1);assert(!alt.quests.active['ARC-SHS-09']);
 }
 const res=api.choose(id,choices[i],s);assert(res.ok&&res.passed&&res.completed,id+' '+res.reason);
 s=ctx.S=JSON.parse(JSON.stringify(s));
}
assert.equal(Object.keys(s.quests.resolved).length,10);
assert(s.quests.flags['world.uchiha_accord']);assert(s.arc.prev[70]);assert(s.arc.f.uchihaSafe);console.log('Shisui 10/10 and diplomacy passed');

assert(!s.ey?.jar?.length);
