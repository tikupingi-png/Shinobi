// Year 79, Pain's attack. Same headless harness as smoke-crisis.js.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(process.argv[2]||path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
function game(){
  const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;vm.createContext(ctx);
  for(let s of sc){if(s.includes('ENGINE.seal();'))s=s.replace('ENGINE.seal();','window.__ev=function(x){return eval(x)};ENGINE.seal();');vm.runInContext(s,ctx);}
  return ctx;}
const g=game(),G=g.ShinobiLife,C=g.CRISIS,ev=g.__ev,W=g.WLEDGER;
const NAG='char_nagato_uzumaki',KON='char_konan',NA='char_naruto_uzumaki',KAK='char_kakashi_hatake',HI='char_hinata_hyuga',KO='char_konohamaru_sarutobi',TS='char_tsunade_senju';
const {WALK,count}=require('./crisis-walk.js')(C,W,ev);
let S;const deeds={};
function life(o){o=o||{};const by=o.by||52,v=o.village||'konoha';
  G.newLife({name:'Test',by,clan:'clan_'+(o.clan||'nara'),village:'village_'+v,sex:'f'});
  S=G.state();S.age=79-by;S.rank=o.rank||'jonin';S.health=100;S.level=o.level||60;S.rep=80;S.anbu=o.anbu?{rank:1}:null;S.posts=[];S.ledger=null;
  ev('stS(); p4ensure(S)');W.ensure(S);return S;}
const start=()=>assert(C.start('pain'),'the event starts'),past=()=>C.past('pain'),A=()=>C.active();
function go(r,c,v){const x=C.choose(r,c,v||'win');assert(x.ok,r+'/'+c+': '+x.reason);deeds[r+'/'+c]=1;return x;}
function until(t){while(C.active()&&C.active().t<t)assert(C.wait());}
function finish(){until(99);assert(past(),'the day is recorded');}
const route=r=>C.routes().find(x=>x.id===r),dead=id=>W.actorStatus(id).state==='dead',flag=k=>S.ledger.flags['pain.'+k],text=()=>past().text.join(' ');

// 1. It interrupts the year once; time stands still while it runs; the old one-screen version is gone.
life();S.age--;ev('ageUp()');assert.equal(A()?.id,'pain');{const a=S.age;ev('ageUp()');assert.equal(S.age,a);}assert(!html.includes('Six bodies with the same ringed eyes walk into Konoha'));
// 2. Left alone it goes the way everybody remembers: the village is gone, Naruto answers, everyone comes back, Nagato dies of it.
finish();assert.equal(past().end,'return');assert(flag('flat')&&flag('peace')&&!flag('answered'));assert(dead(NAG)&&!dead(KAK)&&!dead(HI)&&!dead(TS));assert.notEqual(W.getDeath(NAG).killer,'player');assert(!C.start('pain'),'once');
// 3. Lives in which he never comes.
for(const f of [()=>S.arc.prev.pain=1,()=>S.arc.f.yahiko=1,()=>W.setStatus(NAG,'captive',{until:90})]){life();f();start();assert(!A());assert.equal(past().end,'prevented');assert(S.arc.prev.pain);}
life({village:'kiri'});assert(!C.start('pain'));
// 4. Silence buys time; pointing at the photograph costs it.
function whiteAt(fn){life();start();fn();let t=null;while(A()&&t==null){assert(C.wait());if(A())t=A().f.white??null;}return t;}
const quiet=whiteAt(()=>{go('gate','watch');go('gate','warn');go('street','eat');go('street','lie');}),loud=whiteAt(()=>{go('street','photo');go('street','point');});assert(quiet>loud,'quiet '+quiet+' loud '+loud);
// 5. The five seconds: beaten in the street, the village stays.
life({level:80});start();go('gate','watch');go('gate','west');until(3);go('deva','whose');go('deva','duel');assert(A().f.deva);until(9);assert(A().f.white==null);assert(route('dig').st!=='open');go('tree','talk');go('tree','story');go('tree','carry');finish();
assert.equal(past().end,'rain_stops');assert(!flag('flat')&&flag('nagato_alive')&&!dead(NAG));S.age+=2;assert(W.actorStatus(NAG).available,'and he goes on living');
life({level:80});start();go('gate','watch');until(3);go('deva','move');go('deva','duel');finish();assert.equal(past().end,'stands');assert(dead(NAG)&&!/hole/.test(text().replace(/round hole in the fence.*?\./,'')),text());
// 6. Whoever stands too close wakes up at the fire, once; nobody else can sit there.
life();start();until(4);go('deva','move');go('deva','hold');until(7);assert(A().f.dark);assert.equal(route('dark').st,'open');go('dark','miss');go('dark','back');assert.equal(route('dark').st,'done');assert(S.health>=35);finish();assert(flag('dark'));
life();start();until(8);assert.equal(route('dark').st,'locked');
life();S.family.push({name:'Aiko Nara',role:'Grandmother',sex:'f',alive:false,age:70});start();until(4);go('deva','move');go('deva','hold');until(7);assert(/Aiko Nara/.test(C.scene('dark').text));
// 7. Nobody answers him: nobody comes back.
life();W.setStatus(NA,'missing',{until:81});start();until(2);go('kak','five');go('kak','let');finish();assert.equal(past().end,'names');assert(dead(KAK)&&W.getDeath(KAK).killer===NAG);assert(!/Naruto/.test(text()));
life();start();go('gate','feel');go('gate','west');until(9);go('tree','yes');go('tree','anger');go('tree','strike');finish();assert.equal(past().end,'struck');assert(dead(NAG)&&!flag('peace'));
// 8. The player can answer without Naruto, and a child can as well.
life();W.setStatus(NA,'missing',{until:81});start();go('gate','feel');go('gate','west');until(9);go('tree','talk');go('tree','story');assert(!C.choices('tree').some(c=>c.id==='book'));go('tree','carry');finish();assert(flag('answered'));
life();ev("S.jin={k:'kurama'}");start();go('street','eat');assert(/hasn’t looked at you/.test(C.scene('street').text));until(8);assert(!A().f.here);assert.equal(route('tree').st,'open');finish();assert(!/Naruto climbs/.test(text()));
life({by:70,rank:'student',level:4});start();for(const r of ['gate','roof','deva','kak','read']){until(r==='gate'?0:3);assert.notEqual(route(r)?.st,'open',r+' is no place for a child');}
life({by:70,rank:'student',level:4});ev("S.jin={k:'kurama'}");start();until(8);go('tree','talk');go('tree','story');go('tree','child');finish();assert(flag('answered'));
// 9. Absent people stay absent.
life();W.setStatus(HI,'missing',{until:81});start();finish();assert(!/Hinata/.test(text()));
life();W.setStatus(KON,'missing',{until:81});start();go('gate','feel');go('gate','west');until(9);go('tree','talk');go('tree','story');go('tree','carry');finish();assert(!/Konan/.test(text()));
// 10. Same save, same day. (The war that begins right after it rolls its own dice; it isn't part of this day.)
life();S.war4={active:false,resolved:true};start();const snap=JSON.stringify(S);function replay(){ev('S=JSON.parse('+JSON.stringify(snap)+')');S=G.state();C.choose('street','eat');C.choose('street','lie');until(3);C.choose('kak','five');finish();return JSON.stringify([past(),S.ryo,S.health]);}assert.equal(replay(),replay());
// 11. The stories afterwards, each with its own condition, each once.
const Q=g.quests||g._QUESTS_API,ready=()=>Q.allQuests().filter(d=>/^AFT-PAI-/.test(d.id)&&Q.eligibility(d,S).ok).map(d=>d.id).sort().join();
function playAll(id){assert(Q.accept(id,S).ok,id);let n=0,r;do{const d=Q.allQuests().find(q=>q.id===id),p=(S.quests.active||{})[id],s=d.scenes.find(x=>x.id===(p&&(p.scene||p.sceneId)))||d.scenes[n];r=null;for(const ch of s.choices){r=Q.choose(id,ch.id,S);if(r.ok)break;}assert(r&&r.ok,id+' can be played: '+JSON.stringify(r));n++;}while(!r.completed&&n<6);assert(r.completed,id);assert(!ready().includes(id),'once');}
life();start();go('street','eat');until(3);go('kono','plan');go('kono','both');until(8);finish();assert.equal(ready(),'AFT-PAI-FENCE,AFT-PAI-FLOWERS,AFT-PAI-TENT');for(const q of ['FENCE','FLOWERS'])playAll('AFT-PAI-'+q);S.age++;playAll('AFT-PAI-TENT');
life({level:80});start();go('gate','watch');go('gate','west');until(3);go('deva','whose');go('deva','duel');until(9);go('tree','talk');go('tree','story');go('tree','carry');finish();S.age++;assert.equal(ready(),'AFT-PAI-BREAD');playAll('AFT-PAI-BREAD');
// 12. Random lives.
// The day remembers the story of Kakashi.
const mem=m=>{const q=g._QUESTS_API.ensure(S);(q.stories??={})['canon-kakashi_hatake']=Object.fromEntries(m.split(' ').map(k=>[k,true]));S.npc[KAK]={met:1,rel:70,mt:{how:'x',y:60}};};
life();mem('witness paws envelope breakfasts');start();until(2);assert(/You’re late/.test(C.scene('kak').text));assert(/eight/.test(go('kak','dogs').text));assert(/DON’T tell me/.test(C.scene('kak').text));go('kak','let');finish();assert(/eight o’clock/.test(text()));
life();start();until(2);assert(!/You’re late/.test(C.scene('kak').text));assert(!C.choose('kak','dogs').ok,'they do not come to strangers');finish();assert(!/eight o’clock/.test(text()));
// Naruto's own brother or sister may say so.
{const NAR='char_naruto_uzumaki',kin=()=>S.family.push({id:'f_nar',name:'Naruto Uzumaki',role:'Younger brother',sib:1,sex:'m',age:17,alive:true,rel:80,charId:NAR});
life();start();go('street','eat');assert(!C.choose('street','brother').ok,'only for his family');
life();kin();start();go('street','eat');assert(/Not by blood/.test(go('street','brother').text));finish();}
// Rain choices persist into the siege. The rescue, intelligence and negotiation are independent.
const JI='char_jiraiya';
function rainScene(flags){
  life();W.setFlag('rain.played',true);
  for(const key of flags)W.setFlag('rain.'+key,true);
}
rainScene(['peace']);start();assert(!A());assert.equal(past().end,'prevented');assert(!flag('flat'));assert(!flag('played'));assert(!ev("worldLines(79).join(' ').includes('levels Konoha')"));
life();W.recordDeath(NAG,{year:78,cause:'fell in Ame',source:'crisis'});start();assert(!A());assert.equal(past().end,'prevented');assert(dead(NAG));
rainScene([]);start();assert(!A().f.six);assert(A().m.knows>15);assert.notEqual(route('cistern').st,'open');until(2);assert(!C.scene('read').text.includes('Jiraiya'));finish();
rainScene(['intel','located']);start();assert(A().f.six&&A().f.quiet&&A().f.cold);assert(A().m.safe>8);finish();
function rescued(){rainScene(['saved']);ev("stSave('char_jiraiya')");assert(W.actorStatus(JI).available);}
rescued();start();go('cistern','bird');assert(A().f.six&&A().f.five);until(3);go('deva','move');go('deva','duel');finish();assert(!flag('flat'));assert.equal(flag('cistern'),'bird');
rescued();start();go('cistern','drain');finish();assert.equal(flag('cistern'),'field');
rescued();W.recordDeath(JI,{year:79,cause:'died on patrol',source:'crisis'});start();assert.notEqual(route('cistern').st,'open');finish();
life();(g._QUESTS_API.ensure(S).stories??={})['canon-tsunade_senju']={mudline:true};start();until(1);assert(/Hachi/.test(go('roof','squads').text));finish();assert.equal(flag('deployment'),'squads');
life();Object.assign(g._QUESTS_API.ensure(S).stories??={},{
 'canon-konan':{trust:true,refuge:true},'canon-nagato_uzumaki':{parley:true},'canon-naruto_uzumaki':{rescue:true,signal:true,pursuit:true}});
start();assert(A().f.quiet);until(9);assert(A().f.tower);go('tree','escort');go('tree','story');go('tree','armistice');finish();assert(flag('peace')&&flag('answered'));assert(!flag('hinata'));
// What the two rain books remember: a knock, an egg, a banister, and one word that nobody else may say to him.
const book=(k,m)=>{(g._QUESTS_API.ensure(S).stories??={})['canon-'+k]=m;};
life();start();for(const c of ['knock'])assert(!C.scene('deva')?.choices?.some(x=>x.id===c));finish();
life();book('nagato_uzumaki',{fourknocks:true});start();until(3);{const k=A().m.knows;assert(/I hear you/.test(go('deva','knock').text));assert(A().f.asked&&A().m.knows<k);}finish();
life();book('konan',{eggatgate:true});book('nagato_uzumaki',{rubbish9:true,tower:true});start();until(9);assert(/did look down/.test(go('tree','egg').text));go('tree','story');assert(/Rubbish|best part/.test(go('tree','rubbish').text));finish();assert(flag('peace')&&flag('answered'));
life();book('konan',{loosestair:true});book('nagato_uzumaki',{tower:true});start();until(9);assert(/third one/.test(go('tree','stair').text));finish();
// What Hinata's book remembers: a present, and somebody who counts.
life();start();while(A()&&!A().f.here)C.wait();assert(!C.choices('hina').some(x=>x.id==='present'));go('hina','why');assert(!C.choices('hina').some(x=>x.id==='count'),'only for somebody who has counted for her before');finish();
life();book('hinata_hyuga',{itsapresent:true,sixtyfour:true});start();while(A()&&!A().f.here)C.wait();assert(/put it on the shelf/.test(go('hina','present').text));go('hina','count');assert.equal(A().f.hina,'with');finish();assert(flag('hinata'));
const w=WALK('pain',o=>life(o),['nara','uchiha','hyuga'],['konoha'],260,deeds);assert.deepEqual(w.never,[],'every choice can be reached');for(const e of ['return','names','struck','rain_stops'])assert(w.ends.includes(e),e+' '+w.ends);
console.log('Year 79 passed: prevention, time bought by silence, the fire, the paper tree, absent people, replay, follow-ups and '+count()+' random days. Endings: '+w.ends.join(', '));
