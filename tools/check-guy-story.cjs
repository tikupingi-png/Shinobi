// Might Guy's book ("Once Round the Village"): every way through all chapters for very different lives, and after all three nights in the crater.
const T=require('./story-walk.cjs')('canon-might_guy',process.argv[2]),{api,wl,B,R,C,lead,chapters,kept,memories,good,mem,kill,view,assert,fs}=T,F=B.friction;
assert.equal(chapters.length,10);assert.deepEqual(chapters.filter(d=>d.eventId).map(d=>d.step),[8]);
T.facts();
const more=(s,i,o)=>{if(i>8){if(o.peace)s.wars={ww4:{out:'prevented'}};else{s.ledger.flags[o.walks?'crt.walks':'crt.leg']=true;s.crisis.past.crater={y:79,end:o.walks?'walks':'leg',title:'t',text:['x']};}}};
const setup=(i,o)=>T.setup(i,o,more);
assert(T.asked(fs.readFileSync('src/crisis-crater.js','utf8'),'G',8)>=12,'the night remembers the book');
const late=[9,10],lives={friend:{},stranger:{o:{stranger:1}},hokage:{o:{age:40,rank:'kage'}},child:{o:{age:7,rank:'student'}},childStranger:{o:{age:6,rank:'student',stranger:1}},
 classmate:{f:s=>{s.npc[lead]={met:true,rel:20,classmateYear:54};}},student:{f:s=>{s.team={sensei:{id:lead},mates:[]};}},remembers:{f:s=>mem(s,...memories)},goodMemories:{f:s=>mem(s,...good)},
 noKakashi:{f:kill(C.kakashi),not:[2,4]},noLee:{f:kill(C.lee),not:[5,6,7]},alone:{f:kill(C.kakashi,C.lee,C.neji,C.tsunade,C.gaara),not:[2,4,5,6,7]},noNeji:{f:kill(C.neji),not:[5]},noSakumo:{f:kill(C.sakumo),only:[1]},
 walks:{o:{walks:1},only:late},peace:{o:{peace:1},f:s=>mem(s,...good),only:late},nejiLives:{f:s=>{s.saved[C.neji]=79;mem(s,...good);},only:[10]},kakashiHokage:{f:s=>mem(s,'livewith','loudpushups','brokeshutter'),only:late}};
const texts=T.run(lives,more);
// 3. His leg, his two legs and the bridge are three different stories; people who are gone aren't there.
assert(/He opened the eighth one/.test(texts['9friend'])&&/came down from that ridge on his own feet/.test(texts['9walks'])&&/There wasn’t a war/.test(texts['9peace']));
assert(!/burned through/.test(texts['9walks']+texts['9peace']));
assert(/It’s Kakashi/.test(texts['9friend'])&&/It’s Lee/.test(texts['9noKakashi'])&&/Mrs Suzuki’s\. “My hip/.test(texts['9alone']));
assert(!/says Kakashi|It’s Lee|says Lee/.test(texts['9alone']+texts['10alone']),'nobody speaks who is dead');
assert(/says Neji/.test(texts['10nejiLives'])&&!/says Neji/.test(texts['10friend']));
assert(/Remember her name/.test(texts['10remembers'])&&!/Remember her name/.test(texts['10friend']));
assert(/White Fang\. People/.test(texts['1friend'])&&!/White Fang\. People/.test(texts['1noSakumo']));
// 4. Whoever isn't there isn't on stage. A life can step in late, and the night itself can't be opened by hand.
for(const [step,who] of [[2,C.kakashi],[4,C.kakashi],[5,C.lee],[5,C.neji],[6,C.gaara],[7,C.tsunade]]){const s=setup(step);kill(who)(s);const r=api.accept(chapters[step-1].id,s);assert(!r.ok,step+' '+who);assert.match(r.reason,/isn’t here/);}
for(const step of [5,7,9,10]){const s=setup(step,{age:12,rank:'genin',stranger:1});assert(api.accept(chapters[step-1].id,s).ok,'late start '+step);view(s,chapters[step-1]);}
{const s=setup(8),g=api.accept(chapters[7].id,s);assert(!g.ok);assert.match(g.reason||JSON.stringify(g),/event of year 79/);
 s.crisis.past.crater={y:79,end:'leg',title:'He came down again',text:['It is over.']};api.ensure(s);assert.equal(s.quests.resolved[B.key+'-8'].endingId,'leg');}
for(const step of [3,9,10]){const s=setup(step);kill(lead)(s);assert(!api.accept(chapters[step-1].id,s).ok,'dead is dead '+step);}
{const s=setup(1);s.village='village_kiri';assert(!api.accept(chapters[0].id,s).ok);}
console.log('Might Guy passed:',chapters.length,'chapters,',T.buttons.size,'choices,',T.paths(),'ways through');
