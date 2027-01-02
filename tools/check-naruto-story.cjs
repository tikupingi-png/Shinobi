// Naruto's book ("The Front Row"): every way through all chapters, for the boy with the fox and without him, for the orphan and the son who's
// waited for, for a life in which you carry the fox yourself, with a friend who's left or stayed, a teacher dead or saved, a village flat or whole.
const T=require('./story-walk.cjs')('canon-naruto_uzumaki',process.argv[2]),{ctx,ev,api,wl,B,C,lead,chapters,memories,good,mem,kill,view,use,assert}=T;
assert.equal(chapters.length,11);assert.deepEqual(chapters.filter(d=>d.eventId).map(d=>d.step),[10]);
T.facts(['carries','youcarry','sasukeLeft','kin','wartime11','crushed']);
const PAR=[C.dad,C.mum],past=(s,k,y,end)=>s.crisis.past[k]={y,end,title:'t',text:['x']};
const more=(s,i,o)=>{const F=(s.ledger.flags??={}),y=s.by+s.age;
 if(o.parents)for(const id of o.parents)s.saved[id]=62;else kill(...PAR)(s);
 if(o.you)s.jin={k:'kurama',b:30,y:62,ex:[]};if(o.kush){s.bijuuTest=1;const b=ev('bjS()');b.st.kurama={host:'Kushina Uzumaki',cid:C.mum,vil:'village_konoha'};}
 if(o.left)F['uchiha.sasuke']='revenge';if(o.stays){F['uchiha.sasuke']='stay';F['massacre.occurred']=false;}
 if(y>=76)past(s,'crush',75,o.crush||'sand');if(i>8&&!o.before)past(s,'rain',78,'escape');if(o.played)F['rain.played']=true;if(o.jDead)kill(C.jTeacher)(s);
 if(i>10){past(s,'pain',79,o.flat?'return':'prevented');if(o.flat)F['pain.flat']=true;s.quests.resolved['canon-naruto_uzumaki-10']={status:'completed',year:79};}
 if(o.peace)s.wars={ww4:{out:'prevented'}};if(o.kin)s.family.push({id:'f_n',name:'Naruto Uzumaki',role:'Younger brother',sib:1,sex:'m',age:y-62,alive:true,rel:70,charId:lead});
 for(const f of o.flags||[])F[f]=true;};
const both={parents:PAR},lives={last:{},stranger:{o:{stranger:1},only:[1]},remembers:{f:s=>mem(s,...memories)},goodMem:{f:s=>mem(s,...good)},child:{o:{age:10,rank:'student'},only:[1,2,3,4]},genin:{o:{age:12,rank:'genin'}},kage:{o:{age:40,rank:'jonin'}},
 left:{o:{left:1}},stays:{o:{stays:1}},you:{o:{you:1}},youMem:{o:{you:1},f:s=>mem(s,...good)},youHome:{o:{you:1,...both}},son:{o:{...both,kush:1}},sonMem:{o:{...both,kush:1},f:s=>mem(s,...good)},sonFox:{o:both},justMum:{o:{parents:[C.mum],kush:1}},kin:{o:{kin:1}},
 noIruka:{f:kill(C.iruka)},noJiraiya:{o:{jDead:1}},before:{o:{before:1},only:[9]},saved:{o:{played:1},only:[9]},quiet:{o:{crush:'prevented'},only:[6]},exam:{o:{year:76,crush:'sand'},only:[6]},exam0:{o:{year:76,crush:'prevented'},only:[6]},
 flat:{o:{flat:1},only:[11]},flatMem:{o:{flat:1},f:s=>mem(s,...good),only:[11]},peace:{o:{peace:1},only:[11]},hurt11:{f:s=>mem(s,'forgottenyou'),only:[11]},hurt11b:{f:s=>mem(s,'nobodythere'),only:[11]},hurt11c:{f:s=>mem(s,'knewallalong'),only:[11]},blue:{o:{flags:['story.canon-konan.refuge']},only:[9]}};
const X=T.run(lives,more),has=(k,...r)=>r.forEach(q=>assert(q.test(X[k]),k+' says '+q)),not=(k,...r)=>r.forEach(q=>assert(!q.test(X[k]),k+' does not say '+q));
// 1. The fox: in him, in you, in neither.
has('3last',/There’s a law about that/,/I had a brother/);not('3you',/law about that/);has('3you',/They always go away when they see YOU/);has('3son',/Dad’s coming/);not('3son',/law about that/);has('3sonFox',/His own mother’s been wanting to tell him/);
has('4last',/It’s sitting in YOU, boy/);not('4you',/sitting in YOU, boy/);has('4you',/They know who your father was/);has('4son',/because of who your parents are/);
has('8last',/four tails/);not('8last',/You had a bit of a DREAM/,/a thousand needles/);has('8you',/You had a bit of a DREAM/);not('8you',/four tails/,/a thousand needles/);has('8son',/a thousand needles/);not('8son',/four tails/,/DREAM/);
has('6last',/There’s a gate there/);has('6you',/He’s a toad/);has('9you',/They want what’s in YOU/);has('11you',/chin on your head/);has('11last',/nine tails/);has('11son',/crooked, though/);
// 2. Who's at home.
has('1last',/There isn’t any light on in his window/);has('1son',/They’ve got a meeting/,/there really is somebody waiting/);has('1justMum',/belongs to Mum/);has('1kin',/That’s for FAMILY/);has('7son',/You EAT properly, ya know/);not('7last',/ya know/);
// 3. The friend, the teacher.
has('7left',/a scratch right through the middle/);has('7stays',/He’s been standing there for an hour/);not('7stays',/bring him back/);has('7noJiraiya',/a suitcase and a pocket watch/);not('7noJiraiya',/white hair/);not('8noJiraiya',/white hair/);
has('9noJiraiya',/They told him this afternoon/,/I wanted to wait/);not('9last',/They told him this afternoon/);has('9before',/He’s going away/);has('9saved',/They’ve sewn him together/);not('9saved',/He’s going away/);
// 4. The village: warned, whole or flat.
has('6exam',/three weeks since that day/,/wall’s been patched/);not('6exam',/time of the exams/);for(const k of ['6exam0','6last']){has(k,/time of the exams/);not(k,/three weeks since/);}has('11flat',/There isn’t a fence any more/);not('11last',/There isn’t a fence/);has('11last',/one arm/);not('11peace',/one arm/);has('9blue',/blue roof/);not('9last',/blue roof/);
// 5. What the day in Year 79 asks for can be learned here.
const keeps=new Set(chapters.flatMap(d=>d.scenes.flatMap(v=>v.choices.flatMap(c=>c.keep||[]))));for(const k of ['signal','rescue','pursuit'])assert(keeps.has(k),k);
// 6. One can come in late, and the last chapter waits for the day.
for(const i of [3,6,8,9]){const n=T.setup(i,{age:15,rank:'genin',year:chapters[i-2].yearMax+1},more);n.quests.resolved={};assert(api.accept(chapters[i-1].id,n).ok,'late start '+i+' '+api.accept(chapters[i-1].id,n).reason);}
{const n=T.setup(5,{age:11,rank:'student',exact:1},more);assert.match(api.accept(chapters[4].id,n).reason,/Graduate/);}
for(const i of [2,9,11]){const n=T.setup(i,{},more);kill(lead)(n);assert(!api.accept(chapters[i-1].id,n).ok);}
console.log('Naruto passed:',chapters.length,'chapters,',T.buttons.size,'choices,',T.paths(),'ways through');
