// Year 78 in Kumo: two doors. Yugito Nii, two men who don't knock, and a school on top of it. Same headless harness as smoke-crisis-vigil.js.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(process.argv[2]||path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
function game(){
  const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;vm.createContext(ctx);
  for(let s of sc){if(s.includes('boot();\n})();'))s=s.replace('boot();\n})();','window.__ev=function(x){return eval(x)};boot();\n})();');vm.runInContext(s,ctx);}
  return ctx;}
const g=game(),G=g.ShinobiLife,C=g.CRISIS,ev=g.__ev,W=g.WLEDGER,Q=g._QUESTS_API;
const YUG='char_yugito_nii',HID='char_hidan',KAZ='char_kakuzu',BOOK='canon-yugito_nii';
const {WALK,count}=require('./crisis-walk.js')(C,W,ev);
let S;const deeds={};
function life(o){o=o||{};const by=o.by||54,v=o.village||'kumo';
  G.newLife({name:'Test',by,clan:o.clan?'clan_'+o.clan:'clanless',village:'village_'+v,sex:'f'});
  S=G.state();S.age=78-by;S.rank=o.rank||'genin';S.health=100;S.level=o.level||30;S.rep=80;S.nature=o.nature||'lightning';S.anbu=null;S.posts=[];S.ledger=null;S.jin=null;S.bj=null;
  ev('stS(); p4ensure(S)');W.ensure(S);S.family=[];S.partner=null;S.npc={};const q=Q.ensure(S);(q.stories??={})[BOOK]=Object.fromEntries((o.mem||'').split(' ').filter(Boolean).map(k=>[k,true]));for(const k of (o.mem||'').split(' ').filter(Boolean))S.ledger.flags['story.'+BOOK+'.'+k]=true;
  for(let i=1;i<=(o.read||0);i++)q.resolved[BOOK+'-'+i]={status:'completed',year:77};if(o.bond)S.npc[YUG]={met:1,rel:o.bond,mt:{how:'x',y:71}};return S;}
const start=()=>assert(C.start('twodoors'),'the event starts'),past=()=>C.past('twodoors'),A=()=>C.active();
function go(r,c,v){const x=C.choose(r,c,v||'win');assert(x.ok,r+'/'+c+': '+x.reason);assert(!x.moved,r+'/'+c+' came too late');deeds[r+'/'+c]=1;return x;}
function until(t){while(A()?.id==='twodoors'&&A().t<t)assert(C.wait());}
function finish(){until(99);assert(past(),'it is recorded');}
const route=r=>C.routes().find(x=>x.id===r),dead=id=>W.actorStatus(id).state==='dead',flag=k=>S.ledger.flags['twodoors.'+k],text=()=>past().text.join(' '),offered=(r,c)=>C.choices(r).some(x=>x.id===c);
const kill=(...a)=>a.forEach(id=>W.recordDeath(id,{year:76,cause:'x',killer:'world'}));


// 1. It comes in its year, in every life in Kumo, and only once.
for(let i=0;i<20;i++){life({rank:['student','genin','chunin','jonin'][i%4],by:i%4?54:69});S.age--;if(i%5===0)W.setStatus(YUG,'injured',{until:78,why:'x'});ev('ageUp()');if(!S.alive)continue;assert.equal(A()?.id,'twodoors','it comes in every life '+i);finish();assert(!C.start('twodoors'),'once');}
// 2. Left alone it goes as it is written, and the two men go on to Konoha.
life();start();finish();assert.equal(past().end,'taken',text());assert(dead(YUG)&&!flag('alive')&&!dead(HID)&&!dead(KAZ));assert(/two chairs/i.test(text())&&/three days/.test(text()));
// 3. Where it doesn't come, and where they don't.
life({village:'konoha'});assert(!C.start('twodoors'));life({by:73});assert(!C.start('twodoors'),'too small');life();kill(YUG);assert(!C.start('twodoors'));life();S.jin={k:'matatabi'};assert(!C.start('twodoors'),'two hosts');
for(const f of ['peace','one']){life();if(f==='peace'){ev('stS()');S.arc.f.yahiko=1;}else kill(HID);C.start('twodoors');for(let g=0;A()&&g<3;g++)C.wait();assert.equal(past()?.end,'prevented',f);assert(flag('calm')&&flag('alive')&&!dead(YUG));}
// 4. A door that somebody opens. They've got to want to leave first.
const bored=(a,b)=>{go('priest',a||'knock');go('counter',b||'bill');};
life();start();until(4);assert(route('open').st!=='open'||route('open').why,'not yet');bored();go('open','manners');finish();assert.equal(past().end,'guest',text());assert(flag('alive')&&!dead(YUG)&&flag('school'));assert(/footprint on it/.test(text()));
for(const [a,b] of [['word','price'],['scythe','heart']]){life({level:70,rank:'jonin'});start();until(4);go('priest',a,'win');go('counter',b,'win');go('open','run');finish();assert.equal(past().end,'guest',a);}
// 5. The loose stone: she comes along, with the wall or without it.
for(const c of ['kick','pull']){life();start();go('kids','calls');until(4);go('stone','hand');go('stone',c);finish();assert.equal(past().end,'out',text());assert(!dead(YUG)&&flag('alive'));}
// 6. The school. With desks under it it holds in any case.
life();start();go('kids','prop','win');finish();assert.equal(past().end,'taken');assert(flag('school')&&/print of a hand/.test(text()));
life();start();finish();assert(!flag('school')&&/arm broken/.test(text()));life();start();go('kids','prop','lose');finish();assert(/nobody in there/.test(text())||flag('school'));
// 7. Killer B's night in the harbour: she gets out by herself.
life();W.setFlag('harbour.yugito',true);start();finish();assert.equal(past().end,'out',text());assert(!dead(YUG)&&/sung in two voices/.test(text()));
// 8. Second goes.
life({level:60,rank:'jonin'});start();until(3);go('priest','word','lose');go('priest','draught');go('counter','price','lose');go('counter','slate');go('open','manners');finish();assert.equal(past().end,'guest',text());
life({level:60,rank:'jonin'});start();until(3);go('priest','scythe','lose');go('counter','heart','lose');finish();assert.equal(past().end,'taken');
// 9. A child who's counted along with the others.
life({by:69,rank:'student',level:3});start();until(4);assert(!offered('priest','scythe')&&!offered('counter','heart'));bored();go('open','manners');finish();assert.equal(past().end,'guest');assert(/pair of slippers/.test(text().slice(-120)));
// 10. What the book teaches: a latch on the inside, fifty people at six o'clock, a knock.
life();start();assert(!offered('cushion','latch')&&!offered('cushion','oil')&&!offered('kids','gong'));go('cushion','missing');finish();
life({mem:'thatsidesforme onlytenminutes'});start();go('cushion','latch');go('kids','gong');until(3);bored();assert(offered('open','latch2'));go('open','latch2');finish();assert.equal(past().end,'guest');assert(/opened it herself/.test(text())&&/with the flour/.test(text()));
life({mem:'twicethenapause onlypractisingopen'});start();go('cushion','oil');until(4);go('stone','knock2');go('stone','kick');finish();assert.equal(past().end,'out');
// 11. The event closes the eighth chapter, and the next one knows how it went.
Q.registerPack(BOOK,JSON.parse(fs.readFileSync(path.join(APP,'quests/story-yugito_nii.json'))));
for(const win of [0,1]){life({read:7,bond:40});start();if(win){until(4);go('stone','hand');go('stone','kick');}finish();S.crisis.active=null;Q.ensure(S);assert.equal(S.quests.resolved[BOOK+'-8'].status,'completed');S.age+=1;ev('stS(); p4ensure(S)');S.crisis.active=null;const r=Q.accept(BOOK+'-9',S);assert(r.ok,win+' '+r.reason);const v=Q.liveScene(Q.getQuest(BOOK+'-9'),S.quests.active[BOOK+'-9'],S);assert.equal(/gone for a year/.test(v.prompt),!win);}
// 12. Saving and loading in the middle changes nothing.
life();start();go('kids','calls');{const a=JSON.stringify(S.crisis);assert.equal(JSON.stringify(JSON.parse(JSON.stringify(S)).crisis),a);}finish();
// 13. Random evenings.
{const M=['','thatsidesforme onlytenminutes','twicethenapause onlypractisingopen'];let i=0;const w=WALK('twodoors',o=>{const k=i++;return life(Object.assign(o,{mem:M[k%3],by:k%5?54:69,rank:k%5?['genin','chunin','jonin'][k%3]:'student'}));},[null,'nara'],['kumo'],300,deeds);assert.deepEqual(w.never,[],'every choice can really be reached');
 console.log('Year 78 in Kumo passed: three ways it can end, a latch on the inside, a prayer that is interrupted eleven times, desks under a ceiling, the harbour, two men who never came, a child with slippers and '+count()+' random evenings. Endings: '+w.ends.join(', '));}
