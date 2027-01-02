#!/usr/bin/env node
/* Make your own face (src/facemaker.js): node tools/smoke-facemaker.js [index.html] */
const T=require('./engine-play.js'),assert=require('assert'),c=T.load(process.argv[2]||'index.html'),G=c.ShinobiLife,A=c.AVATAR;c.SL_FACES=1;
const S=()=>G.state(),R=x=>JSON.parse(JSON.stringify(x)),life=(o)=>{G.newLife(Object.assign({name:'Aki',by:46,clan:'clan_nara',village:'village_konoha',sex:'m'},o));return S();};
// nothing chosen: the face stays as it was, and the save doesn't grow
let s=life();assert(!s.av);const born=R(A.look(s,{age:30}));s.av={};assert.deepEqual(R(A.look(s,{age:30})),born);
// every choice shows, at every age, and the drawing has no holes
const good=(p,x)=>{const g=A.draw(A.look(p,x));assert(!/undefined|NaN|\[object/.test(g));return g;};
let n=0;for(const sex of ['m','f'])for(const style of A.styles)for(const age of [0,6,14,25,70])for(const extra of [{},{beard:'full',marks:'whisk',scar:'eye',glasses:1},{beard:'stubble',marks:'gills',scar:'nose',mask:1,band:0}]){
  s=life({sex});s.rank='chunin';s.av=Object.assign({style,hair:'#123456',skin:4,eye:'gold',shirt:'#654321'},extra);const o=A.look(s,{age});n++;
  assert.deepEqual([o.style,o.hair,o.skin,o.eye,o.shirt],[style,'#123456',4,'gold','#654321']);good(s,{age});
  if(extra.beard)assert.equal(!!o.beard,sex==='m'&&age>=18&&extra.beard==='full');if(age<17)assert(!o.stubble&&!o.beard);if(extra.band===0)assert(!o.band);if(extra.mask)assert.equal(!!o.mask,age>=5);}
// a second colour shows on everybody but babies, the old and the shaved, and only in the two ways there are
for(const sex of ['m','f'])for(const style of A.styles)for(const dye of ['streak','tips'])for(const age of [1,8,25,70]){s=life({sex});s.av={style,hair:'#1f1d2b'};const plain=good(s,{age});s.av={style,hair:'#1f1d2b',dye,hair2:'#4aa0d8'};const two=good(s,{age});n++;
  assert.equal(two.includes('#4aa0d8'),age>=3&&age<60&&style!=='buzz',[style,dye,age].join());assert(!plain.includes('#4aa0d8'));}
assert.deepEqual(R(A.chosen({dye:'all',hair2:'red'})),{});assert.equal(A.styles.length,25);
// people in an older life keep their hair; in a new one there's more of it, and an heir's world stays as it was
{const ppl=[];for(const clan of Object.keys(A.CLANS).concat('clan_none'))for(const sex of ['m','f'])for(let i=0;i<12;i++)ppl.push({name:'Nin'+i+' X',clan,sex,village:'village_kumo',age:20});
 s=life();assert.equal(s.hv,1);const now=new Set(ppl.map(p=>A.look(p).style));assert(now.size>=22,'only '+now.size);delete s.hv;const old=new Set(ppl.map(p=>A.look(p).style));assert.deepEqual([...old].sort(),['bob','buns','crop','duck','long','side','spiky','tail','wild']);}
// rubbish out of a save doesn't get into the picture
for(const av of [null,7,'x',[],{style:'constructor'},{style:'baby'},{style:'__proto__',hair:'"/><script>',skin:99,eye:'toString',shirt:'url(x)',marks:{},scar:'<b>',beard:1,mask:'1',tone:['#fff',2]},{tone:['"','"']}]){
  s=life();s.av=av;const g=good(s);assert(!/script|<b>|url\(x\)/.test(g));assert.deepEqual(R(A.chosen(av)),{},JSON.stringify(av));}
// a power of the eyes wins over a chosen colour, and the colour comes back without it
s=life({clan:'clan_uchiha'});s.age=20;s.av={eye:'blue'};assert.equal(A.look(s).eye,'blue');s.kg.kg_sharingan={stage:3,mastery:90};assert.equal(A.look(s).eyeL,'sharingan');
s=life({clan:'clan_hyuga'});s.av={eye:'red'};assert.equal(A.look(s).eye,'byakugan');s.av={eye:'blue'};assert.equal(A.look(s).eye,'byakugan');
// Hoshigaki skin stays unless somebody picks another one
s=life({clan:'clan_hoshigaki',village:'village_kiri'});assert(A.look(s).skinTone);s.av={skin:2};assert(!A.look(s).skinTone);
// the family you're born into has your skin, your partner doesn't
s=life();s.av={skin:4};const fam=s.family.filter(f=>/^(Mother|Father)$/.test(f.role)&&!f.charId);assert(fam.length);fam.forEach(f=>assert.equal(A.look(f).skin,4));
// a face given to a new life, and what's kept of a face looks the same
s=life({av:{style:'buns',hair:'#abcdef',junk:1}});assert.deepEqual(R(s.av),{style:'buns',hair:'#abcdef'});
for(const clan of Object.keys(A.CLANS))for(const sex of ['m','f']){const p={name:'Kuro',clan,sex,village:'village_konoha',ninja:1},q=Object.assign({},p,{av:A.keep(p)}),a=A.look(p,{age:16}),b=A.look(q,{age:16});for(const k of ['style','hair','skin','skinTone','eye','shirt','glasses','marks'])assert.deepEqual(R(b[k]||null),R(a[k]||null),clan+' '+k);}
// the heir keeps the face they had as a child, and the parent keeps theirs
s=life();s.age=40;s.av={style:'long',hair:'#ff0000',skin:0};const kid={id:'k1',name:'Mio Nara',sex:'f',age:14,alive:true,stats:R(s.stats),blood:{clan_nara:100},eligible:{},destiny:{},traits:[],talents:[],nature:null,node:'n9',rel:50};s.kids=[kid];
const before=R(A.look(kid,{age:14}));G.continueAs?G.continueAs('k1','clan_nara'):c.famAPI.continueAs('k1','clan_nara');assert.notEqual(S(),s);
const after=R(A.look(S(),{age:14}));for(const k of ['style','hair','skin','eye','shirt'])assert.deepEqual(after[k],before[k],'heir '+k);
const dad=S().family.find(f=>f.id==='f_p1');assert.deepEqual([A.look(dad).style,A.look(dad).hair],['long','#ff0000']);
// it survives a save, and only the picture's dice are used
let calls=0;const rnd=c.Math.random;c.Math.random=()=>{calls++;return rnd();};A.look(S());A.keep(S());assert.equal(calls,0);
console.log('SMOKE-FACEMAKER OK: '+n+' faces, an heir, bad saves and eye powers');
