// Kurenai's book ("One Thing Wrong"): every way through all chapters, for a stranger, a relative and a child;
// with and without the night of the fox, with Asuma dead or building a cradle, and after the ways the day with the missing corner can end.
const T=require('./story-walk.cjs')('canon-kurenai_yuhi',process.argv[2]),{ctx,ev,api,wl,lead,chapters,memories,good,mem,kill,assert}=T,fs=require('node:fs');
const AS='char_asuma_sarutobi',YA='char_yakumo_kurama';
assert.equal(chapters.length,11);assert.deepEqual(chapters.filter(d=>d.eventId).map(d=>d.step),[9]);
T.facts(['kin','quietfox','street.prevented']);
const more=(s,i,o)=>{if(o.kin)s.family=[{name:'Kurenai',charId:lead,rel:'aunt',alive:true}];wl.setFlag('kyuubi.attack',!o.quietfox);(s.saved??={});if(i>9){if(o.asuma)s.saved[AS]=78;else kill(AS)(s);}if(o.dead)kill(...o.dead)(s);
 if(i>9){const e=o.end||'own';s.crisis.past.wetpaint={y:77,end:e,title:'t',text:['x']};wl.setFlag('wetpaint.played',true);if(e!=='own')wl.setFlag('wetpaint.'+e,true);s.quests.resolved['canon-kurenai_yuhi-9']={status:'completed',year:77};}};
const lives={last:{},stranger:{o:{stranger:1},only:[1]},small:{o:{age:7,rank:'student'},only:[1]},kin:{o:{kin:1},only:[1]},remembers:{f:s=>mem(s,...memories)},goodMem:{f:s=>mem(s,...good)},
 quiet:{o:{quietfox:1},only:[3]},hat:{o:{dead:['char_hiruzen_sarutobi']},only:[6]},asuma:{o:{asuma:1},only:[10,11]},door:{o:{end:'door'},only:[11]},sealed:{o:{end:'sealed'},only:[11]},gone:{o:{dead:[YA]},only:[5,6,11],not:[5,6]},noasuma:{o:{dead:[AS]},only:[4,8],not:[4,8]}};
const X=T.run(lives,more),has=(k,...r)=>r.forEach(q=>assert(q.test(X[k]),k+' says '+q)),not=(k,...r)=>r.forEach(q=>assert(!q.test(X[k]),k+' does not say '+q));
// 1. The kitchen, and who's come to it.
has('1last',/borrowed ladder/);has('1small',/coming out to play/);has('3last',/night of the fox/);has('3quiet',/None of them’s come back/);not('3quiet',/night of the fox/);has('6last',/pipe in his hand/);has('6hat',/order all the same/);
// 2. The balcony, or the cradle.
has('10last',/He never turns round/,/It’s a drag, those stairs|it’s a drag, those stairs/,/hands over his ears/);not('10last',/sawdust in his beard/);has('10asuma',/sawdust in his beard/,/going to fall over in eleven moves/,/fallen over the cradle twice/);not('10asuma',/He never turns round/);
// 3. The parcel, and what Mirai asks.
has('11last',/lives by the sea/,/What was he like\? Dad/,/There was a carp/,/left thumb into her belt/);has('11asuma',/Grandpa Shinku/,/There was never a cat/,/exactly the right yawn/);not('11asuma',/There was a carp/);
has('11door',/paints doors on walls/);has('11sealed',/taken away from her twice/);has('11gone',/clearing it out/);
// What the day with the missing corner asks for can be learned before it.
const src=fs.readFileSync('src/crisis-wetpaint.js','utf8'),asked=[...src.matchAll(/(?:un|told)\(('[^)]*')\)/g)].flatMap(m=>m[1].replace(/'/g,'').split(',')),keeps=new Set(chapters.slice(0,8).flatMap(d=>d.scenes.flatMap(v=>v.choices.flatMap(c=>c.keep||[]))));
assert(asked.length>=9);for(const k of asked)assert(keeps.has(k),'the event asks for '+k);
// One can come in late.
for(const i of [2,3,4,5,6,7,8,10,11]){const n=T.setup(i,{age:15,rank:'genin',year:Math.max(chapters[i-2].yearMax+1,chapters[i-1].yearMin)},more);
 n.quests.resolved=i>9?{'canon-kurenai_yuhi-9':{status:'completed',year:77}}:{};const r=api.accept(chapters[i-1].id,n);assert(r.ok||n.by+n.age>chapters[i-1].yearMax,'late start '+i+' '+r.reason);}
console.log('Kurenai passed:',chapters.length,'chapters,',T.buttons.size,'choices,',T.paths(),'ways through');
