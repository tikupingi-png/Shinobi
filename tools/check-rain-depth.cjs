// Nagato's and Konan's books after they were extended: every way through all chapters, in Rain and from outside, for the living and the dead,
// with and without Yahiko. A chapter that was left half read in an old save goes on into the new scenes.
const assert=require('node:assert/strict'),walk=require('./story-walk.cjs'),N='char_nagato_uzumaki',K='char_konan',Y='char_yahiko';
const out=[];
for(const [key,who,other] of [['canon-nagato_uzumaki',N,K],['canon-konan',K,N]]){
 const T=walk(key,process.argv[2],{plain:true}),{api,wl,B,chapters,memories,mem,kill,kept}=T;
 assert.equal(chapters.length,11);assert.deepEqual(chapters.filter(d=>d.eventId).map(d=>d.step+d.eventId),['10pain']);T.facts(['dispatch','swift']);
 const more=(s,i,o)=>{s.stats={...s.stats,speed:o.weak?10:90,perception:o.weak?10:90,chakra_control:o.weak?10:90,intelligence:o.weak?10:90,willpower:90};
  if(i>10){s.crisis.past.pain={y:79,end:o.end||'rain_stops',title:'t',text:['x']};const F=s.ledger.flags;F['pain.played']=!o.quiet;if(o.quiet)F['pain.prevented']=true;if(!o.dead){s.saved[who]=79;if(!o.alone)s.saved[other]=79;}}
  if(o.flags)for(const k of o.flags)s.ledger.flags[k]=true;if(o.yahiko)s.saved[Y]=57;};
 const setup=(i,o)=>T.setup(i,o,more),torch=['story.canon-nagato_uzumaki.orders','story.canon-naruto_uzumaki.signal','story.canon-konan.both'];
 const texts=T.run({rain:{},visitor:{o:{away:1},f:s=>{s.village='village_konoha';}},kage:{o:{rank:'kage',age:40}},weak:{o:{weak:1}},remembers:{o:{flags:torch},f:s=>mem(s,...memories)},
  yahiko:{o:{yahiko:1},not:[],only:[1,2,3,4,5,6,7,8,9]},quiet:{o:{quiet:1},only:[11]},alone:{o:{alone:1},only:[11]},dead:{o:{dead:1},only:[11]},deadMem:{o:{dead:1},f:s=>mem(s,...memories),only:[11]}},more);
 for(const t of Object.values(texts))assert(!/\*\w/.test(t),'no asterisks on the page');
 for(const k of ['11dead','11deadMem'])assert(!/story_bell|says Nagato/.test(texts[k]),k);
 if(who===N){assert(/Every Tuesday/.test(texts['11rain'])&&/It’s been quiet since that/.test(texts['11dead']));assert(/quite white, his hair/.test(texts['11rain'])&&/It’s red, his hair/.test(texts['11quiet']));
  assert(/somewhere else these days/.test(texts['9yahiko'])&&/very long time now/.test(texts['9rain']));assert(/You aren’t from the Leaf/.test(texts['9rain'])&&/You’ve got people there/.test(texts['9visitor']));}
 else{assert(/FIRST HOUSE/.test(texts['11rain'])&&/KONAN, you write/.test(texts['11dead']));assert(/says Nagato/.test(texts['11rain'])&&!/says Nagato/.test(texts['11alone']));
  assert(/Since the spring/.test(texts['5yahiko'])&&/Fifteen years/.test(texts['5rain']));}
 // an old save that stopped in the middle of the old last scene
 for(const step of [1,4,8]){const s=setup(step,{});assert(api.accept(chapters[step-1].id,s).ok);s.quests.active[chapters[step-1].id].sceneId='turn';const v=api.liveScene(chapters[step-1],s.quests.active[chapters[step-1].id],s);
  const r=api.choose(chapters[step-1].id,v.choices[0].id,s);assert(r.ok&&!r.completed,'the old scene goes on '+step);assert(s.quests.active[chapters[step-1].id].sceneId!=='turn');}
 // somebody who finished the old ten chapters finds the eleventh, and only after the year of the event
 {const s=setup(11,{year:79});assert(!api.accept(chapters[10].id,s).ok);}
 {const s=setup(11,{});for(let i=1;i<=9;i++)s.quests.resolved[key+'-'+i]={status:'completed',year:77};api.ensure(s);assert.equal(s.quests.resolved[key+'-10'].status,'completed');assert(api.accept(chapters[10].id,s).ok);}
 // what the event asks for can have happened by then
 for(const m of T.fs.readFileSync('src/crisis-pain.js','utf8').matchAll(/remembers\('(\w+)','(\w+)'\)/g))if('canon-'+m[1]===key)assert(kept.get(m[2])<10,m[2]);
 out.push(key.slice(6)+' '+T.buttons.size+' choices, '+T.paths()+' ways');
}
console.log('Rain depth passed:',out.join('; '));
