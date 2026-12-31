// Sasuke's book ("Ninety-One Pots"): every way through all chapters, for the last boy in the street, for the one who leaves, for the one who
// stays, and for the one whose street is full; with a brother at home, on the run, saved, or long dead.
const T=require('./story-walk.cjs')('canon-sasuke_uchiha',process.argv[2]),{ctx,ev,api,wl,B,C,lead,chapters,memories,good,mem,kill,view,use,assert,fs}=T;
assert.equal(chapters.length,10);assert(!chapters.some(d=>d.eventId));
T.facts(['whole','teacherHere','evidence','rescued','knowsTruth','left','gone','kin','uchiha','itlives','itearly','masked8','sasukeWon','playerWon','itachiWon']);
const IT=C.brother,more=(s,i,o)=>{const F=(s.ledger.flags??={});
 F['massacre.occurred']=!o.whole;F['uchiha.itachi']=o.whole?o.it||'loyal':o.it||'exiled';if(!o.whole&&!o.parents)kill(C.father,C.mother)(s);else for(const id of [C.father,C.mother])s.saved[id]=70;
 if(o.path)F['uchiha.sasuke']=o.path;if(o.path==='return')F['uchiha.returnYear']=80;if(o.itSaved)s.saved[IT]=78;if(o.itDead)wl.recordDeath(IT,{year:o.itDead,cause:'test',killer:'world',state:s});
 if(o.whole&&i===10&&!o.open)o={...o,head:o.head||'local'};
 if(o.head){F['uchiha.head']=o.head;s.crisis.past.succession={y:80,end:o.head,title:'t',text:['x']};}
 for(const f of o.flags||[])F[f]=true;if(o.obito)(s.arc??={f:{}}).f.obitoSaved=1;if(o.peace)s.wars={ww4:{out:'prevented'}};if(o.clan)s.clan=o.clan;if(o.pair)s.cc={pair:o.pair};};
const later=[7,8,9,10],W={whole:1},all=['massacre.care_kept','massacre.little_book','massacre.survivors','massacre.sasuke_suspects','massacre.truth'];
const lives={last:{},stranger:{o:{stranger:1},only:[1]},uchiha:{o:{clan:'clan_uchiha'},only:[1]},remembers:{f:s=>mem(s,...memories)},goodMem:{f:s=>mem(s,...good)},facts:{o:{flags:all},f:s=>mem(s,...good)},child:{o:{age:10,rank:'student'}},kage:{o:{age:40,rank:'kage'}},
 gone:{o:{path:'revenge'},only:later},goneMem:{o:{path:'revenge'},f:s=>mem(s,...good),only:later},goneSaved:{o:{path:'revenge',itSaved:1},only:later},goneEarly:{o:{path:'revenge',itDead:74},only:[5,...later]},goneTruth:{o:{path:'revenge',flags:['uchiha.truth']},only:[8]},goneObito:{o:{path:'revenge',obito:1},only:[8]},gonePeace:{o:{path:'revenge',peace:1},only:[9]},
 stay:{o:{path:'stay'},only:later},staySaved:{o:{path:'stay',itSaved:1},f:s=>mem(s,...good),only:later},stayDead:{o:{path:'stay',itDead:74},only:later},cleared:{o:{it:'cleared',path:'stay'},only:[5,...later]},stayPeace:{o:{path:'stay',peace:1},only:[9]},back:{o:{path:'return'},only:[10]},
 noNaruto:{f:kill(C.naruto)},goneNoNaruto:{o:{path:'revenge'},f:kill(C.naruto),only:later},noDanzo:{o:{path:'revenge'},f:kill(C.danzo),only:[9]},
 whole:{o:W},wholeMem:{o:W,f:s=>mem(s,...good)},wholeNoItachi:{o:{...W,itDead:69}},wholeFramed:{o:{...W,it:'exiled'}},wholeNoFather:{o:W,f:kill(C.father)},wholeOrphan:{o:{...W,itDead:69},f:kill(C.father,C.mother)},wholeNoParents:{o:W,f:kill(C.father,C.mother)},wholePeace:{o:{...W,peace:1},only:[9]},wholeNoNaruto:{o:W,f:kill(C.naruto),only:[4,5]},
 headS:{o:{...W,head:'char_sasuke_uchiha'},only:[10]},headI:{o:{...W,head:'char_itachi_uchiha'},only:[10]},headP:{o:{...W,head:'player'},only:[10]}};
const X=T.run(lives,more),has=(k,...r)=>r.forEach(q=>assert(q.test(X[k]),k+' says '+q)),not=(k,...r)=>r.forEach(q=>assert(!q.test(X[k]),k+' does not say '+q));
// 1. Two worlds that never touch.
for(let i=1;i<=10;i++){if(i===3||i===4)continue;for(const a of X[i+'last'].split(/(?<=[.!?”])\s+/).filter(t=>t.length>90))assert(!X[i+'whole'].includes(a),i+': the empty street and the full one say the same: '+a);}
has('3last',/He’s a murderer/);not('3whole',/murderer/);has('4last',/It’s a tomato/);not('4whole',/It’s a tomato/);
// 2. The brother: at home, on the run, saved, or long dead.
has('8gone',/It’s quite peaceful/);has('8goneSaved',/His chest is moving/,/if he’s stupid enough/);not('8goneSaved',/quite peaceful/);has('8goneEarly',/a stone at the foot of the wall/);not('8goneEarly',/on every wanted poster/,/HE SMILED/i);
has('8stay',/the shape of a forehead/,/a bump on his forehead/);has('8stayDead',/A crow’s sitting/);not('8stayDead',/says Itachi/,/bump on his forehead/);has('8cleared',/He’s never set foot in here/);
for(const i of [1,2,3,4,5,6,7,8,9,10])not(i+'wholeOrphan',/(says|asks|murmurs|repeats) (Itachi|Fugaku|Mikoto)/);
has('8goneTruth',/You’d said it yourself/);has('8gone',/one hole in his mask/);not('8goneObito',/hole in his mask/);
has('10back',/good timing/);has('10goneSaved',/He means Itachi/);not('10gone',/He means Itachi/);
// 3. War or water, who won the key, who sits on the bench.
has('9gone',/There’s a war starting/);not('9gonePeace',/There’s a war starting/);has('9whole',/All five villages/);has('9wholePeace',/The dam up in the north/);
has('6whole',/It’s Itachi/);has('6wholeNoItachi',/It’s Mikoto/);has('6wholeOrphan',/the old lady from number three/);has('10headP',/You’ve won/);has('10headS',/Sasuke’s won/);has('10headI',/Itachi’s won/);
// 4. What he decides is written into the world: ch. 6 opens one of two seventh chapters, ch. 9 lessons count for the succession.
const play=(i,o,pick)=>{const s=T.setup(i,o,more),d=chapters[i-1];o.f?.(s);assert(api.accept(d.id,s).ok,d.id);let g=0;while(s.quests.active[d.id]&&g++<9){const v=view(use(s),d),c=pick(v);const r=api.choose(d.id,c.id,s);assert(r.ok,r.reason);if(c.battle)ctx.spec.onEnd('win',{});}return s;};
const by=re=>v=>v.choices.find(c=>re.test(c.label))||v.choices[0];
let s=play(6,{f:s=>mem(s,'tomato')},by(/tomatoes will be ripe/));assert.equal(s.ledger.flags['uchiha.sasuke'],'stay');s=play(6,{},by(/only miss you/));assert.equal(s.ledger.flags['uchiha.sasuke'],'revenge');
s=play(6,{flags:['massacre.truth']},by(/doesn’t fit/));assert(s.ledger.flags['uchiha.truth']&&s.ledger.flags['uchiha.sasuke']==='stay'&&s.saved[IT]);
s=play(10,{path:'revenge'},by(/chimneys|beans/));assert.equal(s.ledger.flags['uchiha.sasuke'],'return');s=play(10,{path:'revenge'},by(/Let him go on/));assert.equal(s.ledger.flags['uchiha.sasuke'],'revenge');
const lessons=new Set(chapters.flatMap(d=>d.scenes.flatMap(v=>v.choices.filter(c=>c.training).flatMap(c=>c.keep))).filter(k=>/^lesson/.test(k)));assert.equal(lessons.size,9);
s=T.setup(1,W,more);for(const d of chapters.slice(0,9)){s.age=d.yearMin-s.by;assert(api.accept(d.id,s).ok,d.id);let g=0;while(s.quests.active[d.id]&&g++<9){const v=view(use(s),d),c=v.choices.find(x=>x.training)||v.choices[0];assert(api.choose(d.id,c.id,s).ok);if(c.battle)ctx.spec.onEnd('win',{});}}
assert.equal(s.ledger.flags['uchiha.support'],9,'all nine lessons in one life');
{const n=T.setup(10,{...W,open:1},more);assert.match(api.accept(chapters[9].id,n).reason,/tournament first/);}
// 5. Somebody can step in late; the dead don't open doors.
for(const i of [3,5,8]){const n=T.setup(i,{age:13,rank:'genin',year:chapters[i-1].yearMin+1},more);n.quests.resolved={};assert(api.accept(chapters[i-1].id,n).ok,'late start '+i);}
for(const i of [2,9]){const n=T.setup(i,{},more);kill(lead)(n);assert(!api.accept(chapters[i-1].id,n).ok);}
console.log('Sasuke passed:',chapters.length,'chapters,',T.buttons.size,'choices,',T.paths(),'ways through');
