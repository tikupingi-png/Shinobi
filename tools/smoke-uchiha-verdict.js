// Year 71: what the village decides when most of the Uchiha got across the river. The clan lives in every ending, and Itachi never simply "fled".
const assert=require('assert/strict'),path=require('path');global.window=undefined;
const T=require('./engine-play.js');const g=T.load(process.argv[2]||path.join(__dirname,'..','index.html'));g.SL_CRISIS_MANUAL=true;g.SL_ANYONE=true;
const G=g.ShinobiLife,C=g.CRISIS,ev=g.__ev,W=g.WLEDGER;
const IT='char_itachi_uchiha',FU='char_fugaku_uchiha',SA='char_sasuke_uchiha',DA='char_danzo_shimura',HO='char_homura_mitokado';
const {WALK}=require('./crisis-walk.js')(C,W,ev);let S;const deeds={};
function life(o){o=o||{};const by=o.by||45;G.newLife({name:'Test',by,clan:'clan_'+(o.clan||'nara'),village:'village_'+(o.village||'konoha'),sex:'f'});
  S=G.state();S.age=(o.year||71)-by;S.rank=o.rank||'jonin';S.health=100;S.level=o.level||50;S.rep=80;S.anbu=o.anbu?{rank:1}:null;S.posts=[];S.ledger=null;ev('stS(); p4ensure(S)');W.ensure(S);
  if(o.refuge!==false&&!o.year){W.setFlag('massacre.occurred',true);W.setFlag('massacre.survivors',true);W.setFlag('massacre.refuge',true);W.setFlag('uchiha.itachi','held');}return S;}
const go=(r,c,v)=>{const x=C.choose(r,c,v||'win');assert(x.ok,r+'/'+c+': '+x.reason);deeds[r+'/'+c]=1;},end=()=>{let n=0;while(C.active()&&n++<40)assert(C.wait());return C.past('verdict');};
const flag=k=>S.ledger.flags[k],home=(id,y)=>{g.__a=[id,y];return ev('uchihaHome(__a[0],__a[1])');},foe=(id,y)=>{g.__a=[id,y];return ev('uchihaEnemy(__a[0],__a[1])');};
// 1. The night itself, played: the clan is alive in the summary, Itachi hasn't fled, and the year has no massacre in its name.
life({year:70});assert(C.start('massacre'));const until=t=>{while(C.active()&&C.active().t<t)assert(C.wait());};
go('fan','show');go('fan','photos');until(3);go('homes','mikoto');go('homes','hatch');go('homes','lure');until(99);
{const p=C.past('massacre'),t=p.text.join(' ');assert.equal(p.end,'refuge');assert(/The Uchiha clan is alive/.test(t)&&/armed part of the clan ended/.test(t)&&/Itachi hasn’t fled/.test(t),t);assert(!/killed his clan, and fled/.test(t),'the old sentence is still there');
 assert.equal(flag('uchiha.itachi'),'held');assert(!foe(IT,71),'he’s hunted');S.age++;assert(!/Massacre/.test(ev('eraName(curYear())')),ev('eraName(curYear())'));assert.equal(ev("ejStatus(EJ_CM.find(m=>m[0]===70))"),'changed');assert(C.start('verdict'),'the story doesn’t go on');}
// 2. Not without the river.
life({refuge:false});assert(!C.start('verdict'));life({village:'suna'});assert(!C.start('verdict'));
// 3. Home by the front gate.
life();ev("stSave('char_fugaku_uchiha')");assert(C.start('verdict'));go('tower','militant');go('ferry','fugaku');go('sign','home');{const p=C.past('verdict');assert.equal(p.end,'accepted');assert(flag('massacre.returned')&&flag('uchiha.itachi')==='cleared');assert(home(IT,72)&&home(SA,77)&&!foe(IT,72)&&!foe(SA,77));}
// 4. He takes it on himself, because somebody lets him. Only then is he an enemy.
life();C.start('verdict');go('cell','blame');end();assert.equal(C.past('verdict').end,'blame');assert.equal(flag('uchiha.itachi'),'exiled');assert(!home(IT,72)&&flag('massacre.in_hiding'));
// 5. Nobody decides anything.
life();C.start('verdict');{const p=end();assert.equal(p.end,'watched');assert.equal(flag('uchiha.itachi'),'held');assert(!home(IT,72)&&home(IT,74)&&!foe(IT,72));}
// 6. No Danzō, no Homura: nobody left to finish the list.
life();W.recordDeath(DA,{year:70,cause:'x',killer:'x'});W.recordDeath(HO,{year:70,cause:'x',killer:'x'});C.start('verdict');assert.equal(C.past('verdict').end,'prevented');assert.equal(flag('massacre.verdict'),'accepted');
// 7. A saved game goes on in the middle of it, and it's never told twice.
life();C.start('verdict');go('tower','count');{const s=JSON.stringify(S);ev('S=JSON.parse('+JSON.stringify(s)+')');S=G.state();assert(C.active());end();assert(!C.start('verdict'));}
// 8. Everybody, at random.
{const w=WALK('verdict',o=>{life(o);ev("stSave('char_fugaku_uchiha')");return S;},['nara','uchiha'],['konoha'],110,deeds);assert.deepEqual(w.never,[],'choices nobody can reach: '+w.never);for(const e of ['accepted','blame','watched'])assert(w.ends.includes(e),e);}
console.log('SMOKE-UCHIHA-VERDICT OK');
