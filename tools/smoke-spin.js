#!/usr/bin/env node
/* What you're born with (src/spin.js): node -r ./tools/smoke-shim.js tools/smoke-spin.js [index.html] */
const T=require('./engine-play.js'),assert=require('assert'),c=T.load(process.argv[2]||'index.html'),G=c.ShinobiLife,P=c.SPIN,S=()=>G.state(),J=x=>JSON.parse(JSON.stringify(x));
const clear=()=>P.write({}),sum=L=>L.reduce((a,x)=>a+x.p,0),life=o=>{G.newLife(Object.assign({name:'Aki',by:62,clan:'clan_nara',village:'village_konoha',sex:'m'},o));return S();};
// every chance adds up, every clan in the game can come, and what you've just got can't come again
for(const k of ['clan','kin','inner']){assert(Math.abs(sum(P.odds(k))-1)<1e-9);assert(P.odds(k).every(x=>x.p>0));}
assert.equal(P.odds('clan').length,18);
assert(!P.odds('clan','clan_uchiha').some(x=>x.id==='clan_uchiha'));assert(Math.abs(sum(P.odds('clan','clan_uchiha'))-1)<1e-9);
assert(Math.abs(P.odds('kin').find(x=>x.id==='nobody').p-.5)<.01,'about half the spins bring nobody');assert(P.odds('clan').find(x=>x.id==='clan_otsutsuki').p<.015);
// a first hand: a clan and three spins. Looking again is no free spin
clear();let d=J(P.hand());assert.equal(d.left,3);assert(d.clan&&!d.kin&&!d.inner);for(let i=0;i<20;i++)assert.deepEqual(J(P.hand()),d);
// a spin always changes the clan; parents bring their clan; another clan loses them; there's no fourth spin
const seen={clan:{},kin:{},inner:{}};let N=0;
for(let i=0;i<4000;i++){clear();let h=J(P.hand());seen.clan[h.clan]=(seen.clan[h.clan]||0)+1;N++;
  for(let n=3;n>0;n--){const k=['clan','kin','inner'][i*7+n*5+(i>>3)&3]||'kin',was=J(P.hand()),pr=was.kin&&was.kin!=='nobody';const r=P.spin(k);
    if(!r){assert(k==='inner'&&pr);break;}const now=J(P.hand());assert.equal(now.left,was.left-1);if(k!=='clan')seen[k][now[k]]=1;
    if(k==='clan'){assert.notEqual(now.clan,was.clan);if(pr)assert(!now.kin);}
    if(k==='kin'&&now.kin!=='nobody'){assert.equal(now.clan,c.CCHILD.PAIRS[now.kin].clan);assert.equal(now.inner,'');}
    if(now.left===0)for(const q of ['clan','kin','inner'])assert.equal(P.spin(q),null);}}
assert(Math.abs(seen.clan.clanless/N-P.odds('clan').find(x=>x.id==='clanless').p)<.03,'the chances shown are the chances there are');
assert.equal(Object.keys(seen.kin).length,P.odds('kin').length);assert.equal(Object.keys(seen.inner).length,Object.keys(P.INNER).length);
assert.equal(P.spin('rubbish'),null);
// a broken memory doesn't stop a new life
for(const x of ['null','[]','7','{"draw":{"clan":"nope"}}','{"draw":{"clan":"clan_nara","kin":"x","left":-4}}','{"earned":"9","draw":{"clan":"clan_nara","left":1e9}}','{{']){c.localStorage.setItem(P.KEY,x);const h=P.hand();assert(h.left>=0&&h.left<=6,x);}
// a good life earns spins, a short one doesn't, and a life that was chosen earns nothing
clear();let s=life();assert.equal(P.worth(s),0);s.level=90;s.rank='kage';s.age=70;s.missions.S=20;s.missions.A=40;const w=P.worth(s);assert(w>=2);assert.equal(S(),s);s.spun={left:0,god:1};assert.equal(P.worth(s),0);delete s.spun;
G.die?G.die('Old age'):c.die&&c.die('Old age');P.pay(s);P.pay(s);assert.equal(P.read().earned,w);d=P.hand();assert.equal(d.left,3+w);assert.equal(P.hand().left,3+w,'paid once');
// the life begins: the hand is gone, what's left goes along
P.spin('clan');const left=P.hand().left;s=life();P.begin(s,P.hand(),false);assert.equal(s.spun.left,left);assert(!P.read().draw);assert.equal(P.hand().left,3);
for(const k of Object.keys(P.INNER)){const x=P.INNER[k];s=life();const was=J(s.stats);P.begin(s,{clan:'clan_nara',inner:k,left:0},false);if(x.st)assert.equal(s.stats[x.st],Math.min(70,was[x.st]+14));else assert.deepEqual(J(s.stats),was);}
// the paper: only from three on, only once, never for lives from before
s=life();s.age=3;assert(!P.due(s),'an old save has no paper');P.begin(s,{clan:'clan_nara',left:3},false);s.age=2;assert(!P.due(s));s.age=3;assert(P.due(s));
let n=s.nature;for(let i=0;i<3;i++){assert(P.again('nature'));assert.notEqual(s.nature,n);assert.deepEqual(J(s.nat.list).slice(0,1),[s.nature]);n=s.nature;}assert(!P.again('nature'));assert(!P.again('blood'));
P.accept();assert(!P.due(s));assert.equal(s.spun.left,0);
// the bloodline: a Hyūga can lose it and find it, what's awake stays
let yes=0,no=0;for(let i=0;i<300;i++){s=life({clan:'clan_hyuga'});s.age=4;P.begin(s,{clan:'clan_hyuga',left:1},false);P.again('blood');P.asleep(s).includes('kg_byakugan')?yes++:no++;}assert(yes>100);
s=life({clan:'clan_yuki',village:'village_kiri'});s.age=4;P.begin(s,{clan:'clan_yuki',left:3},false);s.kg.kg_ice_release={stage:1,mastery:25};s.destiny.kg_ice_release={per:.3,cond:[]};P.again('blood');assert(s.kg.kg_ice_release&&s.destiny.kg_ice_release);P.again('nature');assert(s.nat.list.includes('water')&&s.nat.list.includes('wind'));
// learnt already: the nature stays. Famous parents: the blood is theirs
s=life();s.age=5;P.begin(s,{clan:'clan_nara',left:3},false);s.learned.x=1;assert(!P.again('nature'));
s=life({cc:'minato_kushina',clan:'clan_namikaze',by:58});s.age=3;P.begin(s,{clan:'clan_namikaze',kin:'minato_kushina',inner:'deep',left:2},false);assert(s.cc&&!s.spun.inner);assert(!P.again('blood'));assert(P.again('nature'));
// it survives a save
const q=J(S().spun);G.save&&G.save();assert.deepEqual(J(JSON.parse(c.localStorage.getItem('shinobiLifeSave_v2')||JSON.stringify(S())).spun),q);
// for one day the state was called S.sp, where old rewards still put skill points
{c.__o={pv:3,sp:{left:2,inner:'deep'}};let o=c.__ev('migrateProg(__o)');assert.deepEqual(J(o),{pv:3,sp:0,spun:{left:2,inner:'deep'}});c.__o={pv:3,sp:'[object Object]1'};assert.equal(c.__ev('migrateProg(__o)').sp,0);c.__o={pv:3,sp:5};assert.equal(c.__ev('migrateProg(__o)').sp,5);
s=life();const xp=()=>Object.values(c.__ev('mtEnsure();S.mast')).reduce((a,m)=>a+m.lv*1000+m.xp,0),a=xp();c.__ev('mtGift(S,2)');assert(xp()>a,'the reward does something');assert.equal(typeof S().sp,'number');}
console.log('SMOKE-SPIN OK: '+N+' hands, '+P.odds('clan').length+' clans, yes/no Byakugan '+yes+'/'+no);
