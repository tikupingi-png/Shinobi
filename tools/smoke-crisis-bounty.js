// Year 78: the small house by the road. Asuma, Shikamaru, Hidan and Kakuzu, a cleaning lady with a mop, and Jiraiya's night that comes after it in the same year. Same headless harness as smoke-crisis-forest.js.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(process.argv[2]||path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
function game(){
  const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;vm.createContext(ctx);
  for(let s of sc){if(s.includes('boot();\n})();'))s=s.replace('boot();\n})();','window.__ev=function(x){return eval(x)};boot();\n})();');vm.runInContext(s,ctx);}
  return ctx;}
const g=game(),G=g.ShinobiLife,C=g.CRISIS,ev=g.__ev,W=g.WLEDGER,Q=g._QUESTS_API;
const SHI='char_shikamaru_nara',ASU='char_asuma_sarutobi',CHO='char_choji_akimichi',INO='char_ino_yamanaka',KUR='char_kurenai_yuhi',HID='char_hidan',KAZ='char_kakuzu',BOOK='canon-shikamaru_nara';
const {WALK,count}=require('./crisis-walk.js')(C,W,ev);
let S;const deeds={};
function life(o){o=o||{};const by=o.by||60,v=o.village||'konoha';
  G.newLife({name:'Test',by,clan:o.clan?'clan_'+o.clan:'clanless',village:'village_'+v,sex:'f'});
  S=G.state();S.age=78-by;S.rank=o.rank||'genin';S.health=100;S.level=o.level||30;S.rep=80;S.nature=o.nature||'wind';S.anbu=null;S.posts=[];S.ledger=null;S.jin=null;S.bj=null;
  ev('stS(); p4ensure(S)');W.ensure(S);S.family=[];S.partner=null;S.npc={};const q=Q.ensure(S);(q.stories??={})[BOOK]=Object.fromEntries((o.mem||'').split(' ').filter(Boolean).map(k=>[k,true]));for(const k of (o.mem||'').split(' ').filter(Boolean))S.ledger.flags['story.'+BOOK+'.'+k]=true;
  for(let i=1;i<=(o.read||0);i++)q.resolved[BOOK+'-'+i]={status:'completed',year:77};if(o.bond)S.npc[SHI]={met:1,rel:o.bond,mt:{how:'x',y:70}};return S;}
const start=()=>assert(C.start('bounty'),'the event starts'),past=()=>C.past('bounty'),A=()=>C.active();
function go(r,c,v){const x=C.choose(r,c,v||'win');assert(x.ok,r+'/'+c+': '+x.reason);assert(!x.moved,r+'/'+c+' came too late');deeds[r+'/'+c]=1;return x;}
function until(t){while(A()?.id==='bounty'&&A().t<t)assert(C.wait());}
function finish(){until(99);assert(past(),'it is recorded');}
const route=r=>C.routes().find(x=>x.id===r),dead=id=>W.actorStatus(id).state==='dead',flag=k=>S.ledger.flags['bounty.'+k],text=()=>past().text.join(' '),offered=(r,c)=>C.choices(r).some(x=>x.id===c);
const kill=(...a)=>a.forEach(id=>W.recordDeath(id,{year:54,cause:'x',killer:'world'}));


// 1. It comes first in its year, in every life; the fifth knock follows it where that belongs, once.
let rain=0;for(let i=0;i<30;i++){life({rank:['student','genin','chunin','jonin'][i%4],by:i%4?58:68});S.age--;if(i%5===0)W.setStatus(ASU,'injured',{until:78,why:'x'});ev('ageUp()');if(!S.alive)continue;assert.equal(A()?.id,'bounty','it comes in every life');finish();if(A()?.id==='rain')rain++;for(let g=0;A()&&g<40;g++)C.wait();assert(S.crisis.past.bounty);assert(!C.start('bounty'),'once');}assert(rain,'the fifth knock comes after it');
// 2. Left alone it goes as it is written.
life();start();finish();assert.equal(past().end,'fell',text());assert(dead(ASU)&&W.getDeath(ASU).killer===HID);assert(flag('played')&&!flag('asuma')&&!flag('closed'));assert(/burned down by itself/.test(text())&&/a bit of wood in his pocket/.test(text())&&/red flowers in the window/.test(text()));assert(!dead(SHI));
// 3. Where it doesn't come.
life({village:'suna'});assert(!C.start('bounty'));life({by:73});assert(!C.start('bounty'),'too small');for(const id of [SHI,ASU,HID,KAZ]){life();kill(id);assert(!C.start('bounty'),id);}
life();S.arc.f.yahiko=1;assert(!g.AKA.hunts());assert(!C.start('bounty'),'nobody hunts in that world');
life();(S.ledger.savedCanon??={}).canon_death_asuma_sarutobi={questId:'SCD-NR-03'};assert(!C.start('bounty'),'this life has told that day already');
// 4. Knocked out of his circle.
life({level:60,rank:'jonin'});start();until(3);go('ring','fight','win');finish();assert.equal(past().end,'stood',text());assert(flag('asuma')&&!dead(ASU));S.age++;assert(W.actorStatus(ASU).available,'and he goes on living');
life();start();until(3);go('ring','fight','lose');finish();assert(['fell','stood'].includes(past().end));
// 5. The mop: borrowed, or in the hands of the person whose gravel it is. A child can do that as well.
for(const o of [{},{by:68,rank:'student',level:3}]){life(o);start();go('mop','take');until(3);assert.equal(route('ring').st,'open');if(o.by)assert(!offered('ring','fight')&&!offered('ring','swap'));go('ring','mop');finish();assert(flag('asuma')&&flag('mop'),JSON.stringify(o)+text());assert(/two hundred and eleven names/.test(text()));}
life({by:68,rank:'student',level:3});start();assert.notEqual(route('ferns').st,'open');assert(!offered('mop','tell'));until(3);assert.notEqual(route('ring').st,'open','a child without a mop stays behind the house');go('mop','tell');finish();assert(flag('asuma'));
life();start();until(5);assert(A().f.cursed);go('mop','tell');finish();assert(flag('asuma'),text());
// 6. The wrong blood.
life();start();until(3);{const h=S.health;go('ring','swap','win');assert(S.health<h);}finish();assert(flag('asuma')&&/one of one’s own/.test(text()));life();start();until(3);go('ring','swap','lose');finish();
// 7. The others.
for(const c of ['last','sign']){life();start();go('fetch',c);finish();assert.equal(past().end,'stood',c+text());assert(/Is he all RIGHT/.test(text()));}
life();kill(CHO,INO);start();assert.notEqual(route('fetch').st,'open');finish();
// 8. What it costs. He calls it off himself.
life();start();go('mop','till');go('till','five');go('till','rid');finish();assert.equal(past().end,'closed',text());assert(flag('closed')&&flag('asuma'));
life();start();go('till','buyer','win');go('till','rid');finish();assert.equal(past().end,'closed');life();start();assert(!offered('till','five'));go('till','buyer','lose');go('till','egg');finish();
life();start();go('till','count');go('till','door');finish();life();start();go('mop','help');finish();
// 9. Things from the book: he runs, they stand in a heap, he hears which way is left.
life();start();assert(!offered('ferns','run')&&!offered('ferns','heap'));go('ferns','king');until(3);assert(!offered('ring','shadow'));finish();
life({mem:'illrunifyoudo allinaheap youwentleft'});start();go('ferns','run');until(3);assert(/Three steps to the left/.test(A().log.map(x=>x.x||x.t||x).join(' ')+JSON.stringify(A().log)));go('ring','shadow');finish();
life({mem:'allinaheap'});start();go('ferns','heap');finish();for(const v of ['win','lose']){life();start();go('ferns','plan',v);until(3);assert.equal(offered('ring','shadow'),v==='win');finish();}
// 10. Beside him: his hands held shut, a light, a bit of wood.
life();start();until(5);go('asuma','hold');finish();assert(flag('asuma'),text());
for(const c of ['light','king']){life();start();until(6);assert(A().f.fell);go('asuma',c);finish();assert.equal(past().end,'fell');assert(/You were there/.test(text()));}
life();start();assert.notEqual(route('asuma').st,'open');finish();life();kill(KUR);start();finish();assert(!/Kurenai/.test(text()));
// 11. The event closes the eighth chapter, and the ninth knows how it went. The old rescue quest is told here now.
Q.registerPack(BOOK,JSON.parse(fs.readFileSync(path.join(APP,'quests/story-shikamaru_nara.json'))));
for(const win of [0,1]){life({read:7,bond:40});start();if(win)go('fetch','last');finish();for(let g=0;A()&&g<40;g++)C.wait();Q.ensure(S);assert.equal(S.quests.resolved[BOOK+'-8'].status,'completed');const r=Q.accept(BOOK+'-9',S);assert(r.ok,win+' '+r.reason);const v=Q.liveScene(Q.getQuest(BOOK+'-9'),S.quests.active[BOOK+'-9'],S);assert.equal(/I’ve counted the ceiling/.test(v.prompt),!!win);}
// 12. Saving and loading in the middle changes nothing.
life();start();go('mop','take');{const a=JSON.stringify(S.crisis);assert.equal(JSON.stringify(JSON.parse(JSON.stringify(S)).crisis),a);}finish();
// 13. Random afternoons.
{const L=['','illrunifyoudo allinaheap','youwentleft hehadanitch','notthatstupid allinaheap'];let i=0;const w=WALK('bounty',o=>life(Object.assign(o,{mem:L[i++%4],by:60,rank:['genin','chunin','jonin'][i%3]})),[null,'nara'],['konoha'],240,deeds);assert.deepEqual(w.never,[],'every choice can really be reached');
 console.log('Year 78 passed: three ways it can end, a cleaning lady, the wrong blood, what it costs, a child behind the house, the fifth knock after it, absent people and '+count()+' random afternoons. Endings: '+w.ends.join(', '));}
