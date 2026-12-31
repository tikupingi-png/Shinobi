// Friends with plans of their own: every scene and choice, promises kept and broken, who refuses help, how trust comes back, and what an heir finds.
const T=require('./engine-play.js'),assert=require('assert/strict');
const c=T.load(process.argv[2]||'index.html'),ev=c.__ev,G=c.ShinobiLife,W=c.WLEDGER,B=c.BONDS;c.SL_DEBUG=true;c.SL_CRISIS_MANUAL=true;c.SL_ANYONE=true;
ev("window.__sm=null;queueModal=function(m){window.__sm=m;}");ev("fight=function(s){window.__fights=(window.__fights||0)+1;s.onEnd(window.__out);}");
let S;const at=y=>S.age=y-S.by,Y=()=>S.by+S.age,bad=/undefined|NaN|\[object|null|  +/,E=id=>B.events.find(e=>e.id===id),K=Object.keys(B.people),short=k=>k.slice(0,2);
const A=k=>B.people[k].id,V=k=>B.people[k].v;
function life(y,v,o={}){G.newLife({name:'T',by:y-(o.age||22),clan:o.clan||'clanless',village:v,sex:o.sex||'f'});S=G.state();S.rank='jonin';S.level=60;S.health=100;S.ryo=5000;ev('stS()');W.ensure(S);at(y);return S;}
const reload=()=>{const s=JSON.parse(JSON.stringify(S));Object.keys(S).forEach(k=>delete S[k]);Object.assign(S,s);};
const log=()=>S.log.map(x=>x.t).join('\n');
const play=(e,i)=>{c.__sm=null;S.arc.done[e.id]=Y();e.run();const m=c.__sm;assert(m,e.id+' says something');assert(m.choices.length>=2,e.id);assert(!bad.test(m.title+m.text+m.choices.map(x=>x.text).join('|')),e.id+': '+m.text);
  const x=m.choices[i==null?Math.floor(Math.random()*m.choices.length):i%m.choices.length];const n=S.log.length;x.fn();assert(!bad.test(log()),log().slice(0,300));assert(S.health>0&&S.health<=100&&S.happiness>=0&&S.ryo>=0&&S.rep>=0);reload();return x.text;};
// 1. whole friendships, thousands of ways through them
const seen={},ends={};let scenes=0;
for(let n=0;n<4500;n++){const k=K[n%K.length],e1=E('bo_'+short(k)+'1'),home=Math.floor(n/6)%3!==0||k==='kagami'||k==='pakura',y0=e1.y[0]+n%4;
  life(y0,home?V(k):['village_konoha','village_suna','village_kiri','village_kumo','village_iwa'].filter(v=>v!==V(k))[Math.floor(n/18)%4]);c.__out=n%2?'win':'lose';
  assert(e1.pre(),e1.id+' '+y0+' '+S.village);
  for(let y=y0;y<=e1.y[1]+14;y++){at(y);S.health=100;if(W.actorStatus(A(k)).state==='dead')break;
    if(k==='kurotsuchi'&&y===y0+1&&n%4===1)W.recordDeath('char_onoki_tsuchikage',{year:y,cause:'t'});const L=B.events.filter(e=>e.who===k&&!S.arc.done[e.id]&&y>=e.y[0]&&y<=e.y[1]&&e.pre());assert(L.length<=1||k==='pakura','one thing at a time: '+L.map(x=>x.id));if(!L.length)continue;
    const e=L[L.length-1],t=play(e);scenes++;(seen[e.id]=seen[e.id]||new Set()).add(t);
    const r=B.rec(k);assert.equal(B.refuses(A(k)),!!(r.hurt||r.gone));if(r.hurt){assert(r.fix&&c.NPCSIM.cardHTML(A(k)).includes('Trust broken'),'the card says what it takes');assert.equal(ev(`!!tcCanTeach('${A(k)}')`),true);}
    if(r.end)ends[k]=(ends[k]||new Set()).add(r.end);}}
for(const e of B.events)assert(seen[e.id]&&seen[e.id].size>=2,e.id+' was never reached');
// every single choice that exists has been taken
const src=require('fs').readFileSync(__dirname+'/../src/bonds.js','utf8');const all=new Set(Object.values(seen).flatMap(s=>[...s]));
const written=[...new Set([...src.matchAll(/\{text:'([^']*)'/g)].map(m=>m[1]))],missing=written.filter(t=>![...all].some(x=>x.startsWith(t)));assert.equal(missing.join(' | '),'','choices nobody could take');
// 2. a promise: kept brings the next chapter, broken closes the door until that exact thing is done
life(80,'village_suna');const te=E('bo_te1');te.run();c.__sm.choices.find(x=>/shade season/.test(x.text)).fn();assert.equal(Object.values(S.ledger.promises).find(p=>p.to===A('temari')).state,'open');at(81);assert(!E('bo_te2').pre()&&E('bo_te_w').pre());
E('bo_te_w').run();c.__sm.choices.find(x=>/don’t write/.test(x.text)).fn();assert(B.refuses(A('temari')));const p=Object.values(S.ledger.promises).find(p=>p.to===A('temari'));assert.equal(p.state,'broken');at(82);assert(!E('bo_te2').pre()&&!E('bo_te3').pre(),'no new chapter while she is hurt');
S.npc[A('temari')].rel=100;assert(B.refuses(A('temari')),'liking somebody does not replace it');assert(ev(`tcCanTeach('${A('temari')}')`));
S.arc.done.bo_te_m=82;E('bo_te_m').run();c.__sm.choices.find(x=>/flowers/.test(x.text)).fn();assert(B.refuses(A('temari'))&&!S.arc.done.bo_te_m,'flowers are not enough, but the way stays open');
at(83);const rnd=c.Math.random;c.Math.random=()=>.01;E('bo_te_m').run();c.__sm.choices[0].fn();c.Math.random=rnd;assert(!B.refuses(A('temari')));assert(p.repaired&&p.state==='broken','the broken word stays in the record');at(85);assert(E('bo_te2').pre());
// hurt twice: there is a way back twice
E('bo_te2').run();c.__sm.choices.find(x=>/Say nothing/.test(x.text)).fn();at(86);assert(B.refuses(A('temari'))&&!S.arc.done.bo_te_m&&E('bo_te_m').pre());
// 3. whoever is dead, captive, family or at war with you doesn't come
for(const k of K){const e=E('bo_'+short(k)+'1'),y=e.y[0];life(y,V(k));assert(e.pre());W.setStatus(A(k),'captive',{until:y,why:'t'});assert(!e.pre(),k+' captive');life(y,V(k));W.recordDeath(A(k),{year:y,cause:'t'});assert(!e.pre(),k+' dead');
  life(y,V(k));S.family.push({id:'x',charId:A(k),name:'X',alive:true,role:'Sister'});assert(!e.pre(),k+' is family');
  if(k!=='kagami'&&k!=='pakura'){life(y,'village_konoha');assert(e.pre()||V(k)==='village_konoha');ev(`wdStartWar('${V(k)}','t')`);assert(!e.pre(),k+' at war');}else{life(y,'village_kumo');assert(!e.pre());}}
// 4. Pakura: a friend can save her, a stranger can't, and somebody who hurt her isn't told
life(54,'village_suna');assert(!E('bo_pa3').pre());S.bo={pakura:{a:'did',y:50}};assert(E('bo_pa3').pre());E('bo_pa3').run();c.__out='win';c.__sm.choices[0].fn();assert(S.saved[A('pakura')]);at(60);assert(ev(`canonAlive('${A('pakura')}',60)`));assert(W.actorStatus(A('pakura')).available);
life(54,'village_suna');S.bo={pakura:{a:'broke',hurt:1,fix:'x',y:50}};E('bo_pa3').run();assert(/third one’s empty/.test(c.__sm.text)&&c.__sm.choices.length===2);c.__sm.choices[0].fn();at(60);assert(!ev(`canonAlive('${A('pakura')}',60)`));
// 5. the heir lives in the same world but starts with his own friends
life(80,'village_suna');E('bo_te1').run();c.__sm.choices[3].fn();S.age=30;G.fam.forceMarry();let kid=G.fam.birth();if(Array.isArray(kid))kid=kid[0];kid.age=17;assert(G.continueAs(kid.id)!==false);S=G.state();assert(!S.bo||!S.bo.temari);assert(!E('bo_te1').pre(),'nobody asks twice');assert(!B.refuses(A('temari')));
for(const k of K)console.log(k,[...(ends[k]||[])].join(' '));
console.log('SMOKE-BONDS OK: 4500 friendships, '+scenes+' scenes, '+all.size+' different choices');
