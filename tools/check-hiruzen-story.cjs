// The book of Hiruzen and Danzō ("I Was Just About To"): every way through all chapters, for a stranger, a relative and a child;
// with somebody else under the hat, with one of them, both of them or neither of them still there at the end, and after the four ways the evening in the wood can go.
const T=require('./story-walk.cjs')('canon-hiruzen_sarutobi',process.argv[2]),{ctx,ev,api,wl,lead,chapters,memories,good,mem,kill,assert}=T,fs=require('node:fs');
const DA='char_danzo_shimura',TO='char_tobirama_senju',MI='char_minato_namikaze';
assert.equal(chapters.length,11);assert.deepEqual(chapters.filter(d=>d.eventId).map(d=>d.step),[8]);
T.facts(['kin','quietfox','street.prevented']);
const more=(s,i,o)=>{if(o.kin)s.family=[{name:'Hiruzen',charId:lead,rel:'uncle',alive:true}];wl.setFlag('kyuubi.attack',!o.quietfox);if(o.flat)wl.setFlag('pain.flat',true);
 (s.saved??={});if(o.second)s.saved[TO]=32;if(i>9){if(o.hi)s.saved[lead]=75;else kill(lead)(s);if(i>10&&!o.dan)kill(DA)(s);else if(i>10)s.saved[DA]=79;}if(o.dead)kill(...o.dead)(s);
 if(i>8){const e=o.end||'known';s.crisis.past.shortway={y:64,end:e,title:'t',text:['x']};wl.setFlag('shortway.played',true);if(e!=='known')wl.setFlag('shortway.'+e,true);s.quests.resolved['canon-hiruzen_sarutobi-8']={status:'completed',year:64};s.crisis.past.massacre={y:70,end:o.street||'night',title:'t',text:['x']};}};
const L=[9,10],lives={last:{},stranger:{o:{stranger:1},only:[1]},small:{o:{age:7,rank:'student'},only:[1]},kin:{o:{kin:1},only:[1]},remembers:{f:s=>mem(s,...memories)},goodMem:{f:s=>mem(s,...good)},
 second:{o:{second:1},only:[3]},quiet:{o:{quietfox:1},only:[7]},nostreet:{o:{street:'prevented'},only:[9]},said:{o:{end:'said'},only:L},off:{o:{end:'off'},only:L},calm:{o:{end:'calm'},only:L},
 both:{o:{hi:1,dan:1},only:[10,11]},hi:{o:{hi:1},only:[11]},dan:{o:{dan:1},only:[11]},flat:{o:{flat:1},only:[11]},nodan:{o:{dead:[DA]},only:[1,4,9],not:[1,4,9]}};
const X=T.run(lives,more),has=(k,...r)=>r.forEach(q=>assert(q.test(X[k]),k+' says '+q)),not=(k,...r)=>r.forEach(q=>assert(!q.test(X[k]),k+' does not say '+q));
// 1. The door frame, the hat, the fox.
has('1last',/put a spade back/);has('1small',/exactly the right size/);has('3last',/came back without him/);has('3second',/sending all the nurses away/);not('3second',/came back without him/);
has('7last',/night of the fox/);has('7quiet',/He isn’t sitting up there any more|he isn’t sitting up there any more/);not('7quiet',/night of the fox/);
// 2. The stairs: why he goes down there, and what's standing between them.
has('9last',/empty since one single night/,/like a fourth person/);has('9nostreet',/ask after a boy/);not('9nostreet',/empty since/);has('9said',/an illness that one’s got over/);has('9off',/nothing happened/);has('9goodMem',/different floor/);
// 3. Six o'clock, at a stone or at a hedge.
has('10last',/There’s a stone with a name on it/,/offered me a biscuit/,/pipe box/);has('10both',/tomato plant/,/THAT HE’S TOO OLD TO WAIT/);not('10both',/pipe box/);has('10said',/You’ve got wet feet/);has('10off',/the first one at anything/);has('10calm',/only needed a reason/);
// 4. A door without a house, and who's still sitting outside.
has('11last',/died a while ago/,/The H was Hokage/,/found it in his coat/,/old school’s been pulled down/);has('11both',/pile of boards/,/arguing about whether a monkey/,/wrapped in a clean handkerchief/);not('11both',/died a while ago/);
has('11hi',/The H is sitting out there/);has('11dan',/The D’s sitting out there/);has('11flat',/blown away in one morning/);
// What the evening in the wood asks for can be learned before it.
const src=fs.readFileSync('src/crisis-shortway.js','utf8'),asked=[...src.matchAll(/(?:un|told)\(('[^)]*')\)/g)].flatMap(m=>m[1].replace(/'/g,'').split(',')),keeps=new Set(chapters.slice(0,7).flatMap(d=>d.scenes.flatMap(v=>v.choices.flatMap(c=>c.keep||[]))));
assert(asked.length>=9);for(const k of asked)assert(keeps.has(k),'the event asks for '+k);
// Year 61: the hat can be Minato's already that year, and the chapter's there all the same.
{const lead6=k=>{const s=T.setup(6,{},more);if(k)s.killed={};wl.ensure(s);ctx.kageWas??=ev('kageOf');ev("kageOf=function(v,y){return v==='village_konoha'&&y===61?{title:'x',start:61,c:CHAR['"+k+"']}:window.kageWas(v,y)}");const r=api.accept(chapters[5].id,s);ev('kageOf=window.kageWas');return r;};for(const k of [lead,MI])assert(lead6(k).ok,'Year 61 with '+k+' under the hat: '+lead6(k).reason);assert(!lead6(TO).ok);}
// One can come in late.
for(const i of [2,3,4,5,6,7,9,10,11]){const n=T.setup(i,{age:15,rank:'genin',year:Math.max(chapters[i-2].yearMax+1,chapters[i-1].yearMin)},more);
 n.quests.resolved=i>8?{'canon-hiruzen_sarutobi-8':{status:'completed',year:64}}:{};const r=api.accept(chapters[i-1].id,n);assert(r.ok||n.by+n.age>chapters[i-1].yearMax,'late start '+i+' '+r.reason);}
console.log('Hiruzen and Danzō passed:',chapters.length,'chapters,',T.buttons.size,'choices,',T.paths(),'ways through');
