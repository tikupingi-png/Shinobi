#!/usr/bin/env node
/* Drawn faces (src/avatar.js): node tools/smoke-avatar.js [index.html] */
const T=require('./engine-play.js'),assert=require('assert'),fs=require('fs'),path=require('path'),file=process.argv[2]||'index.html';
const c=T.load(file),G=c.ShinobiLife,A=c.AVATAR;G.newLife({name:'Aki',by:46,clan:'clan_uchiha',village:'village_konoha',sex:'f'});const S=()=>G.state(),R=x=>JSON.parse(JSON.stringify(x));
assert.equal(A.me(),'','no pictures in headless runs');c.SL_FACES=1;
const before=JSON.stringify(S());let calls=0;const rnd=c.Math.random;c.Math.random=()=>{calls++;return rnd();};
// every clan, both sexes, all ages: complete drawings without holes
let n=0;const seen={};
for(const clan of Object.keys(A.CLANS))for(const sex of ['m','f'])for(const age of [0,2,5,11,13,17,30,50,64,85])for(const name of ['Ren','Mio','Goro']){
  const p={name:name+' X',clan,sex,age,village:'village_konoha',ninja:1},o=A.look(p),svg=A.draw(o);n++;
  assert(!/undefined|NaN|\[object/.test(svg),clan+' '+sex+age);assert.equal((svg.match(/<svg/g)||[]).length,1);
  const ids=[...svg.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length,'an id twice');
  for(const m of svg.matchAll(/url\(#([^)]+)\)/g))assert(ids.includes(m[1]),'missing '+m[1]);
  assert.deepEqual(R(A.look(p)),R(o),'the same person looks the same');if(age<12)assert(!o.band&&!o.beard&&!o.hat,'a child without a band');
  (seen[clan]=seen[clan]||new Set()).add(o.style+o.hair+o.shirt);}
for(const k in seen)assert(seen[k].size>=3,k+' has too few looks');
// a face grows older, but stays the same person
const a=A.look({name:'Ren X',clan:'clan_nara',sex:'m',age:9}),b=A.look({name:'Ren X',clan:'clan_nara',sex:'m',age:40});for(const k of ['style','hair','skin','eye'])assert.equal(a[k],b[k]);
// odd people don't break anything
[{},{name:''},{name:null,sex:'x'},{name:'<b>"x"',clan:'clan_nope',age:NaN},{name:'Q',village:'village_moon',age:-3},{name:'T',clan:null,kgs:null,kg:null}].forEach(p=>{const h=A.of(p);assert(h&&!/<b>/.test(h),JSON.stringify(p));});
// the eyes of the player, each socket for itself
const set=f=>{const s=S(),k=JSON.parse(before);for(const x in s)delete s[x];Object.assign(s,k);s.age=22;s.rank='jonin';s.happiness=50;f(s);return A.look(s);};
const sh=(s,t)=>{s.kg.kg_sharingan={stage:t,mastery:9};};
let o=set(()=>{});assert(!o.eyeL&&!o.eyeR,'no power, no colour');
for(const t of [1,2,3]){o=set(s=>sh(s,t));assert.equal(o.eyeL,'sharingan');assert.equal(o.tomoe,t);}
const ms=(s,l,r)=>{sh(s,3);s.kg.kg_mangekyo_sharingan={stage:0,mastery:9};s.mk={set:l,L:{set:l,ab:'amaterasu'},R:{set:r,ab:'susanoo'}};};
o=set(s=>ms(s,'itachi','obito'));assert.equal(o.eyeR,'ms:itachi');assert.equal(o.eyeL,'ms:obito');const page=A.me();assert(/<image/.test(page)&&/^<svg/.test(page),'a pattern has to stand in the page');
for(const m of page.matchAll(/href="([^"]+)"/g))assert(fs.existsSync(path.join(__dirname,'..',m[1].split('?')[0])),m[1]);
o=set(s=>{ms(s,'itachi','itachi');s.mk.donorSet='madara';s.kg.kg_eternal_mangekyo_sharingan={stage:0,mastery:1};});assert.equal(o.eyeL,'ms:itachi+ems');assert(/eternal\/itachi-madara/.test(A.me()),'both patterns');
o=set(s=>{sh(s,3);s.kg.kg_byakugan={stage:0,mastery:1};s.ey={jar:[],sock:{L:'kg_byakugan',R:'kg_sharingan'}};});assert.deepEqual([o.eyeR,o.eyeL],['byakugan','sharingan']);
o=set(s=>{sh(s,3);s.ey={jar:[],sock:{L:'kg_sharingan',R:null}};});assert.equal(o.eyeL,null);assert.equal(o.eyeR,'sharingan');
assert(set(s=>{s.blind=1;}).closed);
o=set(s=>{s.rank='kage';});assert(o.hat&&o.outfit==='kage');const img=A.me();assert(!/src="[^"]*'[^"]*"/.test(img)||/%22/.test(img),'quotes in the picture');
assert(decodeURIComponent(img.match(/src="data:image\/svg\+xml,([^"]+)"/)[1]).includes('font-family="'),'the sign on the hat survives');
o=set(s=>{s.arc={f:{akatsuki:1}};});assert(o.rogue&&o.outfit==='cloak');
set(()=>{});assert.equal(JSON.stringify(S()),before.replace(/"age":\d+/,'"age":22').replace(/"rank":"[a-z]+"/,'"rank":"jonin"').replace(/"happiness":\d+/,'"happiness":50'),'looking changes nothing');
assert.equal(calls,0,'faces never use the dice of the game');c.Math.random=rnd;
// where they appear: known people keep their picture, everybody else gets a face
const H=c._portraitHTML;assert(/portraits?\//.test(H('char_itachi_uchiha')),'Itachi keeps his picture');assert(/cport-av/.test(H('char_hana_inuzuka')),'Hana gets one');assert(/cport-av/.test(H({name:'Mio',sex:'f',age:20},{size:'md'})));assert.equal(H('nobody'),'');
const F=c.__ev('foeFace');c.SL_HEADLESS=true;
console.log('SMOKE-AVATAR OK: '+n+' faces, '+Object.keys(seen).length+' clans');
