// The flash: only a gifted Uchiha, once, against a deadly blow, and the pair you saw is the pair you get.
const T=require('./engine-play.js'),path=require('path'),c=T.load(process.argv[2]||path.join(__dirname,'..','index.html')),G=c.ShinobiLife,ev=c.__ev,F=c.FLASH;
const ok=(x,m)=>{if(!x){console.error('SMOKE-FLASH FAIL: '+m);process.exit(1);}};
function life(o){o=o||{};G.newLife({name:'Aoi',clan:o.clan||'clan_uchiha',village:'village_konoha',sex:'f',by:40});const S=G.state();if(o.clan)S.blood={[o.clan]:100};S.age=o.age||13;S.rank='genin';S.health=90;S.talents=o.plain?[]:[{name:'Prodigy'}];delete S.flashEarly;S.kg.kg_sharingan={stage:o.st==null?2:o.st,mastery:60};S.ey=S.ey||{};S.ey.sock={L:'kg_sharingan',R:'kg_sharingan'};return S;}
const die=w=>{c.__w=w||'Killed by a bandit';ev('die(__w)');};
let S=life();die();ok(S.alive&&S.flash&&S.health===8&&!S.mk,'the flash doesn’t come');ok(c.MKU||ev('!!MKU_SETS[S.flash.set]'),'no pair');die();ok(!S.alive,'it comes twice');
for(const [o,w] of [[{plain:1},'somebody without the gift'],[{st:1},'one tomoe'],[{clan:'clan_nara'},'a Nara']]){S=life(o);die();ok(!S.alive,w+' has it');}
S=life();die('Died of illness');ok(!S.alive,'it cures an illness');
S=life();S.blind=true;die();ok(!S.alive,'blind eyes flash');
S=life();S.ey.izNo=1;die();ok(!S.alive,'somebody who wanted to go is brought back');
S=life({plain:1});ev('render()');S.flashEarly=S.flashEarly||(S.age<=14?1:0);S.age=25;die();ok(S.alive,'two tomoe as a child don’t count as a gift');
// it costs
S=life();S.actions=4;die();ok(S.actions===2&&S.strain>=60&&S.injuries.some(i=>i.n==='burning eyes'),'it’s free');ok(!ev('playerFighter().sharingan'),'the Sharingan is open the same year');S.age++;ok(ev('playerFighter().sharingan'),'the Sharingan never opens again');
// later
for(let i=0;i<25;i++){S=life();die();const set=S.flash.set;S.age=20;S.kg.kg_sharingan={stage:3,mastery:100};G.awaken('kg_mangekyo_sharingan','test');ok(S.mk&&S.mk.set===set&&S.mk.L&&S.mk.R&&S.mk.u,'another pair than the one you saw');}
// in a real fight
let saved=0;for(let i=0;i<12;i++){S=life();const q=G.combat.newCombat({kind:'mission',rank:'S',title:'t',enemy:G.combat.genEnemy('S'),lethal:true,deathChance:1,deathCause:'Killed in a test'});for(let k=0;!q.over&&k<90;k++)G.combat.step(q,'basic');if(q.res==='lose'){ok(S.alive&&S.flash,'lost and dead');saved++;}}ok(saved,'nobody lost');
// every pair has its own breath, and the scene is whole
S=life();die();for(const id of ev('MKU_SET_IDS')){ok(F.BREATH[id],'no breath for '+id);S.flash.set=id;const m=F.scene();ok(m.choices.length>=2&&!/undefined|NaN|\[object/.test(m.html+m.choices.map(x=>x.text)),'scene of '+id);}
{const m=F.scene();m.choices[0].fn();ok(S.flash.told&&!S.flash.open,'telling somebody isn’t remembered');}
S=JSON.parse(JSON.stringify(S));ok(S.flash.set,'lost in the save');
let g=0;for(let i=0;i<200;i++){G.newLife({name:'A',clan:'clan_uchiha',village:'village_konoha',sex:'f',by:40});const s=G.state();if(s.talents.some(t=>/Prodigy|Sharp Eyed/.test(t.name)))g++;}
console.log('SMOKE-FLASH OK: '+saved+' lost fights survived, '+Math.round(g/2)+'% of Uchiha are born gifted');
