// The Eternal Mangekyō shows both patterns: the own one and that of the eyes that were given. One picture for every pair.
const T=require('./engine-play.js'),path=require('path'),fs=require('fs'),assert=require('node:assert/strict'),root=path.join(__dirname,'..'),c=T.load(process.argv[2]||path.join(root,'index.html')),G=c.ShinobiLife,ev=c.__ev,M=G.mku,E='kg_eternal_mangekyo_sharingan';
function life(set,donor){G.newLife({name:'Aoi',clan:'clan_uchiha',village:'village_konoha',sex:'f',by:40});const S=G.state();S.age=30;S.kg.kg_sharingan={stage:3,mastery:100};S.ey=S.ey||{};S.ey.sock={L:'kg_sharingan',R:'kg_sharingan'};c.SL_FORCE_MKU=set;G.awaken('kg_mangekyo_sharingan','test');c.SL_FORCE_MKU=null;
 if(donor!==undefined){S.kg[E]={stage:0,mastery:0};ev(`msInherit([],${JSON.stringify(donor)})`);}return S;}
const img=(s,e,t)=>M.imgFor(s,e,t),ids=M.setIds,seen=new Set();let n=0;
for(const a of ids)for(const b of ids){if(a===b)continue;life(a,b);const p=img(a,true);assert.equal(p,'mangekyo/eternal/'+[a,b].sort().join('-')+'.webp');assert(fs.statSync(path.join(root,p)).size>3000,p);seen.add(p);n++;
 assert.equal(img(b,true),p,'an inherited power shows the same eyes');assert.equal(img(a,true,true),M.sets[a].emsImg||M.sets[a].img,'somebody else keeps their own eyes');assert.equal(img(a,false),M.sets[a].img);
 const x=ids.find(i=>i!==a&&i!==b);assert.equal(img(x,true),M.sets[x].emsImg||M.sets[x].img,'a pattern the player hasn’t got');}
assert.equal(seen.size,ids.length*(ids.length-1)/2);
life('hollow','itachi');assert(ev("mkuAwakenHTML('hollow',true)").includes('Two patterns in one: Hollow Echo and Itachi'));
life('itachi');assert.equal(img('itachi',true),M.sets.itachi.img,'no Eternal Mangekyō yet');
life('hollow',null);assert.equal(img('hollow',true),'mangekyo/hollow-ems.svg','an old save without a known donor');
life('sasuke','sasuke');assert.equal(img('sasuke',true),M.sets.sasuke.emsImg||M.sets.sasuke.img,'the same pattern twice');
life('itachi','obito');const o=ev('msEyePair("itachi+ems").join()');assert.equal(o,'itachi+ems,itachi+ems');G.save&&G.save();
console.log('Eternal eyes passed: '+n+' ways, '+seen.size+' patterns');
