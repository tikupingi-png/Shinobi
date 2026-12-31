// Neji's book ("One Degree"): every way through all chapters, in the three worlds of his father and after every night in the crater.
const T=require('./story-walk.cjs')('canon-neji_hyuga',process.argv[2]),{api,wl,B,R,C,lead,chapters,kept,memories,good,mem,kill,view,assert,fs}=T;
assert.equal(chapters.length,11);assert.deepEqual(chapters.filter(d=>d.eventId).map(d=>d.step+d.eventId),['2envoy','10crater']);
T.facts();
const FATHER={given:{},farewell:{farewell:1},held:{held:1},dad:{dad:1},hidden:{hidden:1},told:{hidden:1,toldneji:1},cousins:{cousins:1}};
const more=(s,i,o)=>{if(i>2){s.ledger.flags['env.played']=true;for(const k of Object.keys(FATHER[o.father]||{}))s.ledger.flags['env.'+k]=true;s.crisis.past.envoy={y:65,end:o.father==='dad'?'word':['hidden','told'].includes(o.father)?'hidden':'given',title:'t',text:['x']};}
 if(i>10){if(o.peace){s.wars={ww4:{out:'prevented'}};s.saved[lead]=79;}else{s.ledger.flags['crt.played']=true;s.crisis.past.crater={y:79,end:'leg',title:'t',text:['x']};if(o.fell)kill(lead)(s);else{s.saved[lead]=79;s.ledger.flags['crt.neji']=true;}}}};
const setup=(i,o)=>T.setup(i,o,more);
assert.equal(T.asked(fs.readFileSync('src/crisis-envoy.js','utf8'),'N',2),3,'the birthday remembers the kite');assert.equal(T.asked(fs.readFileSync('src/crisis-crater.js','utf8'),'N',10),2,'the crater remembers the one degree');
const lives={friend:{},stranger:{o:{stranger:1},not:[7]},hokage:{o:{age:40,rank:'kage'}},child:{o:{age:7,rank:'student'}},remembers:{f:s=>mem(s,...memories)},goodMemories:{f:s=>mem(s,...good)},
 farewell:{o:{father:'farewell'}},dad:{o:{father:'dad'},f:s=>mem(s,...good)},hidden:{o:{father:'hidden'}},told:{o:{father:'told'},f:s=>mem(s,...good)},held:{o:{father:'held'}},cousins:{o:{father:'cousins'}},
 fell:{o:{fell:1},only:[11]},fellMem:{o:{fell:1},f:s=>mem(s,...good),only:[11]},fellDad:{o:{fell:1,father:'dad'},only:[11]},fellHidden:{o:{fell:1,father:'hidden'},only:[11]},fellTable:{o:{fell:1,father:'cousins'},only:[11]},peace:{o:{peace:1},only:[11]},
 noLee:{f:kill(C.lee),not:[5]},noNaruto:{f:kill(C.naruto),not:[7]},noTsunade:{f:kill(C.tsunade)},noHinata:{f:kill(C.hinata),not:[1,6,8,9,11]},noHiashi:{f:kill(C.hiashi),not:[1,3,7,9,11]}};
const texts=T.run(lives,more);
// 3. Three worlds: whoever is dead has no hands, whoever lives isn't mourned.
assert(/NOBODY ORDERED ME TO/.test(texts['7friend'])&&/I’ve known that since I was four/.test(texts['7told'])&&/a village on the coast/.test(texts['7hidden'])&&/I’d put his coat on already/.test(texts['7dad'])&&/Is that a lie/.test(texts['7farewell']));
assert(!/coffin that went to Kumo|been dead for a year/.test(['3dad','7dad','9dad'].map(k=>texts[k]).join(' ')),'his father is alive');
assert(/HE DID NOT CRY OUT/.test(texts['3held'])&&/HE CRIED OUT ONCE/.test(texts['3friend']));
assert(/UNDER THAT TABLE/.test(texts['6cousins'])&&!/UNDER THAT TABLE/.test(texts['6friend']));
assert(/six arms|upside down/.test(texts['8friend']));
for(const k of ['11fell','11fellMem','11fellDad','11fellHidden','11fellTable'])assert(/There’s a kite in the pear tree/.test(texts[k])&&!/says Neji/.test(texts[k]),k+': the dead don’t speak');
for(const k of ['11friend','11peace','11dad'])assert(/They KNOCKED/.test(texts[k])&&!/He doesn’t need it any more/.test(texts[k]),k);
assert(/There are TWO of them/.test(texts['11hidden'])&&/In the spring/.test(texts['11fellHidden']));
// 4. The two events can't be opened by hand; each closes its chapter; somebody can step in late.
for(const [i,id,y] of [[2,'envoy',65],[10,'crater',79]]){const s=setup(i),g=api.accept(chapters[i-1].id,s);assert(!g.ok);assert.match(g.reason||'',new RegExp('event of year '+y));
 s.crisis.past[id]={y,end:'x',title:'It is over',text:['It is over.']};api.ensure(s);assert.equal(s.quests.resolved[B.key+'-'+i].endingId,'x');}
for(const step of [3,5,8,9,11]){const s=setup(step,{age:13,rank:'genin',stranger:1});const r=api.accept(chapters[step-1].id,s);assert(r.ok,'late start '+step+' '+r.reason);view(s,chapters[step-1]);}
for(const step of [3,8,9]){const s=setup(step);kill(lead)(s);assert(!api.accept(chapters[step-1].id,s).ok,'dead is dead '+step);}
{const s=setup(1);s.village='village_kiri';assert(!api.accept(chapters[0].id,s).ok);}
console.log('Neji passed:',chapters.length,'chapters,',T.buttons.size,'choices,',T.paths(),'ways through');
