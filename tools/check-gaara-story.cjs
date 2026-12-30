// Gaara's book ("Good Night"): every way through all chapters, after every outcome of the three days, with and without a war, a hat or a father.
const T=require('./story-walk.cjs')('canon-gaara_kazekage',process.argv[2]),{api,wl,B,R,C,lead,chapters,kept,memories,good,mem,kill,view,assert,fs}=T;
assert.equal(chapters.length,11);assert.deepEqual(chapters.filter(d=>d.eventId).map(d=>d.step+d.eventId),['5crush_suna','8threedays']);
T.facts();
const more=(s,i,o)=>{const F=s.ledger.flags;if(o.rasa)s.saved[C.rasa]=74;
 if(i>5&&!o.noCrush){s.crisis.past.crush_suna={y:75,end:o.calm?'prevented':'last_seal',title:'t',text:['x']};if(o.calm)F['crush.prevented']=true;if(o.sib)F['crush.siblings']=true;}
 if(i>8){const e=o.end||'breath';s.crisis.past.threedays={y:78,end:e,title:'t',text:['x']};if(e!=='prevented')F['tdy.played']=true;if(['stands','early','prevented'].includes(e))F['tdy.home']=true;if(o.watch)F['tdy.watch']=true;
  if(['stands','prevented'].includes(e))F['tdy.'+e]=true;if(['stands','early','shared','prevented'].includes(e)){F['tdy.gran']=true;s.saved[C.chiyo]=78;}if(e==='grave'){F['tdy.grave']=true;kill(lead)(s);}}
 if(o.peace)s.wars={ww4:{out:'prevented'}};};
const setup=(i,o)=>T.setup(i,o,more);
assert(T.asked(fs.readFileSync('src/crisis-threedays.js','utf8'),'N',8)>=4,'the three days remember the book');
const lives={friend:{},stranger:{o:{stranger:1},not:[6,7,9,10,11]},stranger76:{o:{stranger:1,year:76},only:[6]},stranger77:{o:{stranger:1,year:77},only:[7]},stranger79:{o:{stranger:1,year:79},only:[9]},stranger80:{o:{stranger:1,year:80},only:[10]},stranger81:{o:{stranger:1,year:81},only:[11]},hokage:{o:{age:40,rank:'kage'}},child:{o:{age:7,rank:'student'}},remembers:{f:s=>mem(s,...memories)},goodMemories:{f:s=>mem(s,...good)},
 rasa:{o:{rasa:1}},siblings:{o:{sib:1},only:[6]},calm:{o:{calm:1},only:[6]},
 stands:{o:{end:'stands',watch:1},only:[9,10,11],f:s=>mem(s,...good)},early:{o:{end:'early'},only:[9,10,11]},quiet:{o:{end:'prevented'},only:[9,10,11]},shared:{o:{end:'shared',watch:1},only:[9,10,11]},
 peace:{o:{peace:1},only:[10]},peaceRasa:{o:{peace:1,rasa:1},only:[10]},peaceMem:{o:{peace:1},f:s=>mem(s,...good),only:[10]},old:{o:{year:93},only:[11]},
 grave:{o:{end:'grave'},only:[11]},graveMem:{o:{end:'grave'},f:s=>mem(s,...good),only:[11]},
 noBaki:{f:kill(C.baki),not:[4]},noTemari:{f:kill(C.temari),only:[1,2,7,9,11]},noChiyo:{f:kill(C.chiyo)}};
const texts=T.run(lives,more);
// 3. The beast in him, or a very quiet stomach; a war or a hole in the wall; the living and the dead.
for(const k of ['9stands','9early','9quiet'])assert(/THE MAGNIFICENT/.test(texts[k])&&!/It’s stopped. I’m alone/.test(texts[k]),k);
for(const k of ['9friend','9shared'])assert(/I’m alone in there/.test(texts[k])&&!/TEAPOT/.test(texts[k]),k);
assert(/eighty thousand people/.test(texts['10friend'])&&/We take turns/.test(texts['10stands']));
for(const k of ['10peace','10rasa','10peaceRasa'])assert(/Kankurō was only trying to hang up a shelf/.test(texts[k])&&!/the dead man/.test(texts[k]),k);
assert(/I gave the order/.test(texts['10rasa'])&&!/Their father’s dead/.test(texts['10rasa'])&&/Their father’s dead/.test(texts['10peace']));
assert(/There was a hat/.test(texts['7friend'])&&/next to the brooms/.test(texts['7rasa']));
for(const k of ['11grave','11graveMem'])assert(/He lives there/.test(texts[k])&&!/says Gaara/.test(texts[k]),k+': the dead don’t speak');
assert(/He’s got his mouth open/.test(texts['11friend'])&&/GOOD NIGHT, it says on your sleeve/.test(texts['11grave']));assert(/thirty or not far off/.test(texts['11old']));
// 4. The two events can't be opened by hand; each closes its chapter; somebody can step in late.
for(const [i,id,y] of [[5,'crush_suna',75],[8,'threedays',78]]){const s=setup(i),g=api.accept(chapters[i-1].id,s);assert(!g.ok);assert.match(g.reason||'',new RegExp('event of year '+y));
 s.crisis.past[id]={y,end:'x',title:'It is over',text:['It is over.']};api.ensure(s);assert.equal(s.quests.resolved[B.key+'-'+i].endingId,'x');}
for(const step of [3,4,6,7,9,10,11]){const s=setup(step,{age:13,rank:'genin',stranger:1,year:{6:76,7:77,9:79,10:80,11:81}[step]});const r=api.accept(chapters[step-1].id,s);assert(r.ok,'late start '+step+' '+r.reason);view(s,chapters[step-1]);}
for(const step of [3,7,9,10]){const s=setup(step);kill(lead)(s);assert(!api.accept(chapters[step-1].id,s).ok,'dead is dead '+step);}
{const s=setup(1);s.village='village_konoha';assert(!api.accept(chapters[0].id,s).ok);}
console.log('Gaara passed:',chapters.length,'chapters,',T.buttons.size,'choices,',T.paths(),'ways through');
