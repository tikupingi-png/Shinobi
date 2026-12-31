// Year 50, the Sannin against Hanzō. Same headless harness as smoke-crisis.js.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
function game(){
  const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;vm.createContext(ctx);
  for(let s of sc){if(s.includes('boot();\n})();'))s=s.replace('boot();\n})();','window.__ev=function(x){return eval(x)};boot();\n})();');vm.runInContext(s,ctx);}
  return ctx;}
const g=game(),G=g.ShinobiLife,C=g.CRISIS,ev=g.__ev,W=g.WLEDGER;
const TSU='char_tsunade_senju',JIR='char_jiraiya',ORO='char_orochimaru',HAN='char_hanzo_ame',YAH='char_yahiko',HIR='char_hiruzen_sarutobi',NAG='char_nagato_uzumaki',BOOK='canon-tsunade_senju',THREE=[TSU,JIR,ORO];
const {WALK,count}=require('./crisis-walk.js')(C,W,ev);
let S;const deeds={};
function life(o){o=o||{};const by=o.by||20,v=o.village||'konoha';
  G.newLife({name:'Test',by,clan:'clan_'+(o.clan||'nara'),village:'village_'+v,sex:'f'});
  S=G.state();S.age=50-by;S.rank=o.rank||'jonin';S.health=100;S.level=o.level||60;S.rep=80;S.anbu=o.anbu?{rank:1}:null;S.posts=[];S.ledger=null;S.wars={};
  ev('stS(); p4ensure(S)');W.ensure(S);S.family=[];S.partner=null;S.npc={};const q=g._QUESTS_API.ensure(S);(q.stories??={})[BOOK]=Object.fromEntries((o.mem||'').split(' ').filter(Boolean).map(k=>[k,true]));for(let i=1;i<=(o.read||0);i++)q.resolved[BOOK+'-'+i]={status:'completed',year:48};
  if(o.bond)S.npc[TSU]={met:1,rel:o.bond,mt:{how:'x',y:40}};if(o.pal){const p=ev("NPCSIM.pool('village_konoha',{min:18,max:30})")[0];assert(p,'somebody to be friends with');S.npc[p.id]={met:1,rel:70,mt:{how:'x',y:40}};life.pal=p;}return S;}
const start=(id='sannin')=>assert(C.start(id),'the event starts'),past=(id='sannin')=>C.past(id),A=()=>C.active();
function go(r,c,v){const x=C.choose(r,c,v||'win');assert(x.ok,r+'/'+c+': '+x.reason);assert(!x.moved,r+'/'+c+' came too late');deeds[A()?.id+'/'+r+'/'+c]=1;deeds[r+'/'+c]=1;return x;}
function until(t){while(C.active()&&C.active().t<t)assert(C.wait());}
function finish(id){until(99);assert(past(id),'the day is recorded');}
const route=r=>C.routes().find(x=>x.id===r),dead=id=>W.actorStatus(id).state==='dead',flag=k=>S.ledger.flags['sannin.'+k],text=id=>past(id).text.join(' '),has=(r,c)=>C.choices(r).some(x=>x.id===c&&x.ok);
const kid=o=>life(Object.assign({by:40,rank:'student',level:3},o)),alive=()=>{for(const id of [...THREE,HAN])assert(!dead(id),id);};

// 1. It interrupts the year once, through the old doorway, and time stands still while it runs. The old pop-up is gone.
life();S.age--;ev('ageUp()');assert.equal(A()?.id,'sannin');{const a=S.age;ev('ageUp()');assert.equal(S.age,a);}
assert.equal(ev("ST_EV.filter(function(e){return e.id==='hanzo'}).length"),1);
// 2. Left alone it goes the way everybody remembers it: the three live, Hanzō lives, the carts pay for it. One telling, no contradicting news.
finish();assert.equal(past().end,'three');alive();assert(!C.start('sannin'),'once');assert.equal(S.arc.done.hanzo,50);assert(!S.arc.f.beatHanzo);assert(/Four carts/.test(text()));
assert(!ev("ST_EV.filter(function(e){return e.id==='hanzo'})[0].pre()"),'the pop-up does not come back');
assert.equal(ev('worldLines(50)').filter(x=>/Sannin/.test(x)).length,1,'told once: '+ev('worldLines(50)').filter(x=>/Sannin/.test(x)));
life();assert.equal(ev('worldLines(50)').filter(x=>/Sannin/.test(x)).length,0,'nothing is known beforehand');assert.equal(ev('erNewsYear(50)'),null);
life({village:'kumo',clan:'yotsuki'});assert(!C.start('sannin'));assert(/Sannin/.test(ev('erNewsYear(50)')),'other villages still read it in the papers');
// 3. Lives in which it never comes to that.
for(const id of [HAN,JIR,ORO]){life();W.setStatus(id,'captive',{until:60});start();assert.equal(past().end,'prevented');assert(!/Sannin/.test(ev('erNewsYear(50)')));}
life();S.wars.ww2={out:'prevented'};start();assert.equal(past().end,'prevented');
life();W.recordDeath(TSU,{year:48,cause:'x',killer:'world'});assert(!C.start('sannin'));
// 4. All eleven carts: earned step by step.
life({read:9,mem:'lookrunning vinegar'});start();go('carts','ears');go('carts','keepit');go('carts','look');until(3);go('mist','cloths');go('mist','breath');until(6);go('river','rope');go('river','back');finish();
assert.equal(past().end,'carts');alive();assert(flag('suzu')&&flag('hachi'));assert(/HASN’T SEEN ANYTHING/.test(text())&&/ONE MORE STEP/.test(text())&&/teaches it to everyone/.test(text()));
life();start();go('carts','steps');go('carts','throw');until(6);go('river','rope','lose');finish();assert.equal(past().end,'three','half of it is not enough');
// 5. The friend on the third cart is really at stake, and never a face from the history books.
life({pal:1});start();const pal=life.pal.id;assert.equal(A().f.pal,pal);go('carts','ears');go('carts','keepit');go('carts','top');assert.equal(C.scene('carts').who,pal);go('carts','both');finish();
assert(W.getDeath(pal),'fell');assert.equal(W.getDeath(pal).killer,HAN);assert(ev("!NPCSIM.can('"+pal+"').ok"),'and is not met again next year');assert(text().includes(life.pal.name));
life({pal:1});start();go('carts','ears');go('carts','throw');go('carts','top');go('carts','same');finish();assert(!W.getDeath(life.pal.id));assert(/sup-per/i.test(text()));
life({pal:1});start();until(6);go('river','chain');go('river','back','lose');finish();assert(!W.getDeath(life.pal.id),'one person can be carried');
life({bond:70});assert.equal((start(),A().f.pal),null,'Tsunade is not the friend on the cart');finish();
// 6. In front of Hanzō. Nobody wins, and there is more than one way of not losing.
for(const v of ['win','lose']){life({bond:60});start();until(6);go('hanzo','joke');go('hanzo','fight',v);assert(S.alive);finish();assert.equal(past().end,v==='win'?'four':'three');assert.equal(!!S.arc.f.beatHanzo,v==='win');alive();}
life({rank:'genin',by:36});start();until(6);assert.equal(route('hanzo').st,'locked','a stranger does not get that far');finish();
life();start();until(6);go('hanzo','tired');assert(!has('hanzo','bet'),'only somebody who knows how she bets');go('hanzo','stand');go('hanzo','mask');finish();assert(flag('face'));
life();start();until(6);go('hanzo','joke');go('hanzo','stand','lose');assert(!has('hanzo','mask'),'he takes it off for nobody who has not spoken to him');go('hanzo','baker');finish();
life({read:9,mem:'againstme secret turnipday',bond:80});start();go('three','turnip');go('three','stand');until(6);go('hanzo','whose');{const x=go('hanzo','bet');assert(/SAYS THAT YOU’LL KILL US ALL/.test(x.text));}go('hanzo','names');until(9);go('fire','turn');{const x=go('fire','debt');assert(/You paid HANZŌ/.test(x.text));}finish();
assert.equal(past().end,'mask');alive();for(const k of ['suzu','hachi','bet','turnip'])assert(flag(k),k);assert(/ten ryō/i.test(ev('erNewsYear(50)')));
life({read:9,mem:'againstme',bond:80});start();until(6);go('hanzo','joke');go('hanzo','bet','lose');finish();assert.equal(past().end,'three');
// 7. It remembers the book.
for(const [mem,at,r,pre,c,word] of [['turnipday',0,'three',[],'turnip',/raining on all of us/],['holdsstone',10,'fire',['let'],'stone',/makes twenty/],['dansnote',10,'fire',['let'],'note',/I would make it again/],['stoodthere',3,'ibuse',['dark'],'bell',/DING/],['lookrunning',0,'carts',['ears','keepit'],'look',/boy on a stone nose/]]){
  life({read:9,mem,bond:70});start();until(at);pre.forEach(x=>go(r,x));assert(word.test(go(r,c).text),mem);
  life({bond:70});start();until(at);for(const x of pre)go(r,x==='dark'?'three':x);assert(!has(r,c),'without '+mem+' it is not offered');}
for(const [mem,word] of [['secret','only one who knows why'],['toldthem','Jiraiya has already looked round'],['','strikes you as odd']]){life({mem});start();go('three','letter');assert(C.scene('three').text.includes(word),mem);}
life({read:5});start();assert(/It’s YOU/.test(C.scene('carts').text));life();start();assert(!/It’s YOU/.test(C.scene('carts').text));
life({rank:'kage'});start();assert(/You’re the Hokage/.test(C.scene('three').text));until(6);assert(/I’m in charge/.test(C.scene('hanzo').text));
life();start();assert(!A().f.shield);until(8);assert(A().f.frozen,'nobody stood in front of her');life();start();go('three','letter');go('three','stand');until(8);assert(!A().f.frozen);
// 8. The hut stays empty if one of the three children isn't there.
life();W.recordDeath(YAH,{year:49,cause:'x',killer:'world'});start();until(10);assert.equal(route('hut').st,'locked');finish();assert(!/Jiraiya’s stayed/.test(text()));
life();start();until(10);go('hut','jir');finish();assert(/didn’t tell anybody/.test(text()));
// 9. Those who are too young bring the carts home from Konoha, but only with all three things.
const deedsHome=[['slug','hello','old'],['gate','street'],['beds','ring','run']],at=[0,3,6];
for(let skip=-1;skip<3;skip++){kid();start();assert.equal(route('three').st,'locked');deedsHome.forEach(([r,...cs],i)=>{if(i===skip)return;until(at[i]);cs.forEach(c=>go(r,c));});finish();assert.equal(past().end,skip<0?'carts':'three');alive();}
kid({read:5});start();go('slug','tsu');assert(/ALWAYS said so/.test(go('slug','four').text));
kid();W.recordDeath(HIR,{year:49,cause:'x',killer:'world'});start();until(3);assert(!/Hiruzen/.test(C.scene('gate').text));
// 10. The event is the last chapter of her book. It closes by itself, once, and only for those who have read the book.
const Q=g._QUESTS_API,book=BOOK+'-10';
life({read:9,bond:60});start();finish();Q.ensure(S);assert.equal(S.quests.resolved[book].status,'completed');assert.equal(S.quests.resolved[book].endingId,past().end);{const n=S.quests.consequences.length;Q.ensure(S);assert.equal(S.quests.consequences.length,n,'once');}
life({read:4});start();finish();Q.ensure(S);assert(!S.quests.resolved[book]);
// 11. Afterwards: the breakfast decides whether she goes, the turnip waits, the bread is burnt.
const ready=()=>Q.allQuests().filter(d=>/^AFT-SAN-/.test(d.id)&&Q.eligibility(d,S).ok).map(d=>d.id).sort().join();
function playAll(id,last){assert(Q.accept(id,S).ok,id);let n=0,r;do{const d=Q.allQuests().find(q=>q.id===id),sc=Q.liveScene(d,S.quests.active[id],S);assert(!/undefined|[{}]/.test(sc.prompt));r=null;for(const ch of last?[...sc.choices].reverse():sc.choices){r=Q.choose(id,ch.id,S);if(r.ok)break;}assert(r&&r.ok,id);n++;}while(!r.completed&&n<6);assert(r.completed,id);}
const breakfast=(ids)=>{assert(Q.accept('AFT-SAN-BREAKFAST',S).ok);for(const k of ids){const r=Q.choose('AFT-SAN-BREAKFAST',k,S);assert(r.ok,k+' '+r.reason);}};
life({bond:80});start();finish();S.age++;assert.equal(ready(),'AFT-SAN-BREAKFAST,AFT-SAN-TURNIP');playAll('AFT-SAN-TURNIP');breakfast(['girl','teach','bet']);S.age++;assert.equal(ev("hxAway('"+TSU+"')"),false,'she has stayed');
life({bond:80});start();finish();S.age++;playAll('AFT-SAN-TURNIP',1);breakfast(['bag','teach','free','toss']);S.age++;assert.equal(ev("hxAway('"+TSU+"')"),true,'she has gone, and owes twenty');
life();start();finish();S.age++;S.npc[TSU]={met:1,rel:10};assert(Q.accept('AFT-SAN-BREAKFAST',S).ok);assert(Q.choose('AFT-SAN-BREAKFAST','middle',S).ok);assert(!Q.choose('AFT-SAN-BREAKFAST','teach',S).ok,'nobody stays for a stranger');
// 12. The same day from the other side of the road is the last chapter of Hanzō's book, and it exists once: the old book chapter and the village quest that told it as well are gone.
const RAIN='canon-hanzo_ame',ame=o=>{o=Object.assign({village:'ame',clan:'uzumaki'},o);life(o);const q=S.quests;q.stories[RAIN]=Object.fromEntries((o.hmem||'').split(' ').filter(Boolean).map(k=>[k,true]));
  for(const k in q.stories[RAIN])W.setFlag('story.'+RAIN+'.'+k,true);for(let i=1;i<=(o.hread||0);i++)q.resolved[RAIN+'-'+i]={status:'completed',year:49};return S;};
const amego=o=>{ame(o);start('sannin_ame');return S;},him=()=>A().m.him,aend=()=>{if(C.active())finish('sannin_ame');return past('sannin_ame').end;},atext=()=>text('sannin_ame');
amego();go('ridge','wind');go('cross','pot');go('cross','cloth');until(5);go('watch','cough');until(7);go('back','bread');assert.equal(aend(),'hill');alive();assert.equal(ev('worldLines(50)').filter(x=>/Sannin/.test(x)).length,1);
S.age++;assert.equal(ready(),'AFT-SAN-STOVE');playAll('AFT-SAN-STOVE');
amego();assert.equal(aend(),'dark','left alone it goes the way it always went');alive();
{const vq=JSON.parse(fs.readFileSync(path.join(APP,'quests/village-quests.json'),'utf8')).quests.filter(q=>q.arcId==='ame_hanzo');assert.deepEqual(vq.map(q=>[q.id,q.step,q.totalSteps,q.requiresQuest||'']),[['VQ-AME-02',1,2,''],['VQ-AME-03',2,2,'VQ-AME-02']],'the village quest of the same day is gone');}
for(const n of [0,5,9]){ame({hread:n});assert(C.start('sannin_ame'),'the book never takes the day away');aend();}
amego({hread:9});aend();Q.ensure(S);assert.equal(S.quests.resolved[RAIN+'-10'].endingId,'dark');
ame({hread:4});C.start('sannin_ame');aend();Q.ensure(S);assert(!S.quests.resolved[RAIN+'-10']);
amego({by:40,rank:'student'});assert.equal(route('ridge').st,'locked');go('cross','carry');until(2);assert.equal(route('behind').st,'locked');aend();
amego({rank:'kage'});assert(/You carry the title now/.test(C.defs.sannin_ame.intro({rank:5})));aend();
// 12a. What the book left behind can be felt: each of these is offered to the one who has it and to nobody else.
const ALL='pepper bless oath balcony napkins natsuo saidisao hisface counted';
for(const [mem,n,at,rt,pre,ch,word] of [
 ['breathed',9,0,'beast',[],'breathe',/puts one toe on top of you/],['quarrel',9,0,'cross',['pot'],'salt',/It’s been YEARS/],
 ['umbrella',9,2,'behind',[],'umbrella',/He always held it too far to the left/],['saidisao',9,3,'behind',['tenback'],'handsup',/said it by himself this time/]]){
 amego({hread:n,hmem:mem});until(at);for(const x of pre)go(rt,x);assert(word.test(go(rt,ch).text),mem);
 amego({hread:rt==='behind'&&ch==='handsup'?5:n});until(at);for(const x of pre)go(rt,x);assert(!has(rt,ch),'without '+mem+' it is not offered');}
amego({hread:9,hmem:'mogidead'});assert(/He did the voice better/.test(go('ridge','pepper').text));amego({hread:9,hmem:'mogifree'});assert(/Thirty-eight/.test(go('ridge','pepper').text));
amego({hread:9,hmem:'oath'});go('ridge','nod');assert(/little finger/.test(go('ridge','send').text));aend();assert(/seven times/.test(atext()));
amego({hread:9});aend();assert(/Shizuku breathed out once/.test(atext()));amego({hread:9,hmem:'shizukusafe'});go('ridge','nod');assert(!has('ridge','send'));go('ridge','wind');aend();assert(!/breathed out once/.test(atext()));
amego({hread:9,hmem:'verse shizukusafe'});go('cross','pot');go('cross','minutes');go('cross','cloth');{const b=him();assert(/for your own people/.test(go('cross','sing').text));assert(him()>b,'he hears the song');}aend();assert(/humming it/.test(atext()));
amego();go('cross','pot');go('cross','cloth');assert(!C.choices('cross').some(x=>x.id==='sing')||route('cross').st!=='open','nobody without the book knows the song');aend();assert(!/Goro|Kanta|Shizuku|Otsu|Nao/.test(atext()),'nobody is named who was never met');
amego({hread:9,hmem:ALL});assert(him()>=50);amego({hread:9,hmem:'mogidead letstrap'});assert(him()<=20,'cruelty is not forgotten either');
ame();S.learned.st_lib_earth_mud_wall=1;start('sannin_ame');assert(/It’s a better wall/.test(go('beast','wall').text));aend();amego();assert(!has('beast','wall'));aend();
// 12b. He opens the road only to somebody who has kept something of him.
amego();until(2);go('behind','name');go('behind','away');assert(!has('behind','enough'));aend();
const openRoad=v=>{amego({hread:9,hmem:ALL+' umbrella kantaout'});go('ridge','pepper');go('ridge','send');until(2);go('behind','umbrella');go('behind','handsup');go('behind','enough',v);};
openRoad('win');go('behind','askthem');until(7);go('back','proud');assert(/lamp/.test(go('back','lamp').text));assert.equal(aend(),'open');alive();assert(flag('kantaback'));assert(/opens the road/.test(ev('erNewsYear(50)')));
openRoad('lose');assert.notEqual(aend(),'open');alive();
// 12c. One of the three can only die if the player wins that fight and then nods. It is Hanzō's hand, and the world knows it.
for(const [k,id] of [['tsu',TSU],['jir',JIR],['oro',ORO]])for(const how of ['lose','spare','nodded']){
 amego();until(2);go('behind','tenback');go('behind','away');go('behind','side');go('behind',k,how==='lose'?'lose':'win');if(how!=='lose')go('behind',how);
 if(how==='nodded'){assert(dead(id));assert.equal(W.getDeath(id).killer,HAN);for(const o of THREE)if(o!==id)assert(!dead(o));}else alive();
 const e=aend();assert.equal(e==='two',how==='nodded');assert.equal(/One of the three from Konoha has stayed/.test(atext())&&dead(JIR),false);if(how==='nodded')assert(!/calls the Sannin/.test(ev('erNewsYear(50)')));}
// 12d. Who takes him home, and what he finds there.
for(const [mem,ch,word] of [['kantacell','cellar',/You’re soaked/],['kantaout','lamp',/moves to the left/],['','nao',/doesn’t forgive him/]]){amego({hread:9,hmem:ALL+' '+mem});go('ridge','pepper');until(7);go('back','before');assert(word.test(go('back',ch).text),ch);aend();}
amego({hread:9,hmem:ALL+' heitafree'});until(7);go('back','before');assert(!has('back','nao'),'Heita is alive');aend();
ame();W.recordDeath(YAH,{year:49,cause:'x',killer:'world'});start('sannin_ame');until(7);assert.equal(route('hut').st,'locked');aend();assert(!/three children/.test(atext()));
// 12e. Afterwards, in Ame.
const later=()=>Q.allQuests().filter(d=>/^AFT-HAN-/.test(d.id)&&Q.eligibility(d,S).ok).map(d=>d.id).sort().join();
for(const last of [0,1]){amego({hread:9,hmem:'treaty kantaout pepper saidisao'});aend();S.age=53-S.by;assert.equal(later(),'AFT-HAN-RIVER,AFT-HAN-TEA');playAll('AFT-HAN-TEA',last);playAll('AFT-HAN-RIVER',last);
 S.age=65-S.by;assert(!W.actorStatus(HAN).available,'he does not outlive his time');W.recordDeath(HAN,{year:63,cause:'x',killer:NAG});assert.equal(later(),'AFT-HAN-WHO');playAll('AFT-HAN-WHO',last);}
amego();aend();S.age=53-S.by;assert.equal(later(),'AFT-HAN-TEA','without the book nobody knows Kanta');
life();start();finish();S.age=53-S.by;assert.equal(later(),'','nothing of it in Konoha');
// 13. Same save, same day.
life({pal:1});start();const snap=JSON.stringify(S),run=()=>{ev('S=JSON.parse('+JSON.stringify(snap)+')');S=G.state();C.choose('three','letter');C.choose('carts','ears');C.choose('carts','keepit');until(3);C.choose('mist','push');finish();return JSON.stringify([past(),S.ryo,S.health]);};assert.equal(run(),run());
// 14. Random days on both sides.
{let i=0;const mems=['','turnipday stoodthere lookrunning vinegar secret holdsstone againstme palmed','voices pumpkin toldthem dansnote mudline'];
 const w=WALK('sannin',o=>life(Object.assign(o,{read:[0,9,9][i++%3],mem:mems[i%3],bond:[0,60,70][i%3],pal:i%2})),['nara','uchiha','senju'],['konoha'],220,deeds);assert.deepEqual(w.never,[],'every choice can really be reached');
 let h=0;const hm=['',ALL+' breathed quarrel umbrella verse kantaout pepper','mogidead kantacell oath bless saidisao counted natsuo','shizukusafe saidaloud heitafree breathed umbrella hisface kantaout bless oath napkins'];
 const a=WALK('sannin_ame',o=>{h++;return ame(Object.assign(o,{hread:[0,9,9,9,5][h%5],hmem:hm[h%4]}));},['uzumaki'],['ame'],200,deeds);for(const e of ['open','two','hill','dark'])assert(a.ends.includes(e),e+' can happen');assert.deepEqual(a.never,[]);
 console.log('Year 50 passed: cart road, home, Hanzō, absent people, last chapter, breakfast, Ame, replay and '+count()+' random days. Endings: '+w.ends.join(', ')+' / '+a.ends.join(', '));}
