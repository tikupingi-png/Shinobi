// Year 69, the cliff. Same headless harness as smoke-crisis.js.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
function game(){
  const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;vm.createContext(ctx);
for(let s of sc){if(s.includes('ENGINE.seal();'))s=s.replace('ENGINE.seal();','window.__ev=function(x){return eval(x)};ENGINE.seal();');vm.runInContext(s,ctx);}
  return ctx;}
const g=game(),G=g.ShinobiLife,C=g.CRISIS,ev=g.__ev,W=g.WLEDGER;

const {WALK,count}=require('./crisis-walk.js')(C,W,ev);
const SH='char_shisui_uchiha',IT='char_itachi_uchiha',DA='char_danzo_shimura',HI='char_hiruzen_sarutobi',FU='char_fugaku_uchiha',BOOK='canon-shisui_uchiha';
let S;const deeds={};
function life(o){o=o||{};const by=o.by||44,v=o.village||'konoha';
  G.newLife({name:'Test',by,clan:'clan_'+(o.clan||'nara'),village:'village_'+v,sex:'f'});
  S=G.state();S.age=69-by;S.rank=o.rank||'jonin';S.health=100;S.level=o.level||60;S.rep=80;S.anbu=o.anbu?{rank:1}:null;S.posts=[];S.ledger=null;
  ev('stS(); p4ensure(S)');W.ensure(S);S.trauma=0;S.mkWhy=null;S.family=[];S.partner=null;S.npc={};if(o.root)S.arc.f.root=1;
  if(o.sib)S.family.push({name:'Shisui Uchiha',role:'Brother',charId:SH,sex:'m',alive:true,age:17,rel:70});
  const q=g._QUESTS_API.ensure(S);(q.stories??={})[BOOK]=Object.fromEntries((o.mem||'').split(' ').filter(Boolean).map(k=>[k,true]));for(let i=1;i<=(o.read||0);i++)q.resolved[BOOK+'-'+i]={status:'completed',year:68};if(o.bond)S.npc[SH]={met:1,rel:o.bond,mt:{how:'x',y:63}};return S;}
const start=()=>assert(C.start('cliff'),'the event starts'),past=()=>C.past('cliff'),A=()=>C.active();
function go(r,c,v){const x=C.choose(r,c,v||'win');assert(x.ok,r+'/'+c+': '+x.reason);assert(!x.moved,r+'/'+c+': '+x.text);deeds[r+'/'+c]=1;return x;}
function until(t){while(A()&&A().t<t)assert(C.wait());}
function finish(){until(99);assert(past(),'the night is recorded');}
const route=r=>C.routes().find(x=>x.id===r),dead=id=>W.actorStatus(id).state==='dead',flag=k=>S.ledger.flags['cliff.'+k],text=()=>past().text.join(' ');
const kid=o=>life(Object.assign({by:61,rank:'student',level:3},o));
const learn=k=>assert(ev("D.clans.some(function(c){return clanNodes(c.id).some(function(n){if(S.learned[n.id])return false;S.learned[n.id]=1;if(CRISIS.skill('"+k+"'))return true;delete S.learned[n.id];});})"),k);

// 1. It interrupts the year once, and time stands still while it runs.
life();S.age--;ev('ageUp()');assert.equal(A()?.id,'cliff');{const a=S.age;ev('ageUp()');assert.equal(S.age,a);}
assert.equal(ev('erNewsYear(69)'),null,'the papers do not tell the end first');
// 2. Left alone he is lost. Danzō did it, not the player, not Itachi; one eye each.
finish();assert.equal(past().end,'river');assert(dead(SH));assert.equal(W.getDeath(SH).killer,DA);assert(!dead(IT));assert(flag('danzo_eye')&&flag('itachi_eye')&&!flag('player_eye')&&!flag('alive'));assert(!C.start('cliff'),'once');
assert.equal(S.ledger.flags['arc.shisui.shisui_alive'],false);
// 3. How it is told: nothing is solved by it, nobody left behind is to blame, and no word about how.
{const src=fs.readFileSync(path.join(APP,'src/crisis-cliff.js'),'utf8').replace(/\/\*[\s\S]*?\*\//g,'');
 assert(!/\bjump(s|ed|ing)? (off|down|in)|suicid|kill(s|ed)? himself|took his own life|at peace now|better off|beautiful death|had to die|only way out/i.test(src));
 for(const o of [{},{sib:1,clan:'uchiha'},{bond:80,mem:'promise'},{by:61,rank:'student'}]){life(o);start();finish();if(past().end!=='river')continue;assert(/It saved nobody\. It put nothing right/.test(text()));assert(/wasn’t his fault/.test(text()),'Itachi is not to blame');if(o.bond||o.sib)assert(/None of you is to blame|not because of you/.test(text()));assert(!W.eventsFor({}).some(e=>/because of you/.test(e.summary||'')));}}
// 4. Lives in which it never comes to that.
life();S.arc.prev[70]=1;start();assert.equal(past().end,'prevented');assert(!dead(SH));S.age+=3;assert(W.actorStatus(SH).available);
life();W.setStatus(DA,'captive',{until:80});start();assert.equal(past().end,'prevented');assert(!dead(SH));
life();ev("stSave('char_shisui_uchiha')");start();assert.equal(past().end,'prevented','whoever saved him before does not lose him again');assert(!dead(SH));
life();W.recordDeath(SH,{year:66,cause:'x',killer:'world'});assert(!C.start('cliff'));
life({village:'kumo',clan:'yotsuki'});assert(!C.start('cliff'));assert.match(ev('erNewsYear(69)'),/Shisui/);
// 5. He comes back from the edge if there was enough that evening to hold on to; an empty evening isn't enough.
life();start();until(8);go('cliff','no');assert(!C.choose('cliff','hold').ok);finish();assert(dead(SH));
life({bond:70,mem:'promise',read:9});start();go('tea','keep');go('tea','come');until(8);assert(/Let me go/.test(C.scene('cliff').text));go('cliff','no');assert(A()?C.choices('cliff').find(c=>c.id==='hold').ok:0);go('cliff','hold');finish();assert(!dead(SH)&&flag('alive'));assert.equal(S.ledger.flags['arc.shisui.shisui_alive'],true);
life({bond:70});learn('swift');start();go('tea','keep');go('tea','promise');until(5);go('mill','knock');go('mill','sit');go('mill','up');go('cliff','eggs');go('cliff','hold');finish();assert.equal(past().end,'open','the masks find them, and nobody lets go');
life({bond:70,mem:'promise'});learn('swift');start();go('tea','keep');go('tea','promise');until(5);go('hunters','lie');go('hunters','back');until(8);go('cliff','no');go('cliff','hold');finish();assert.equal(past().end,'hidden');assert.equal(W.actorStatus(SH).state,'missing');S.age++;assert(W.actorStatus(SH).available,'next year he can sit with Itachi again');
life({bond:60,mem:'promise'});start();until(8);go('cliff','no');assert(!C.choose('cliff','hold').ok);go('cliff','keep');assert.equal(A().t,9,'words cost no time');go('cliff','talk');finish();assert(dead(SH));
life({bond:60,mem:'promise'});start();go('tea','laugh');go('tea','who');until(8);go('cliff','eggs');go('cliff','eyeit');A().m.net=20;A().m.held=60;go('cliff','grab');finish();assert(!dead(SH)&&!flag('itachi_eye'),'it was only lent');
// 6. Hidden in the mill; the masks must be led astray as well.
life({bond:70});learn('swift');start();go('tea','keep');until(5);go('mill','soft');go('mill','bind');go('mill','hide');assert.equal(route('cliff').st,'locked');go('mill','barrel');finish();assert(dead(SH),'hiding alone is not enough while they have the trail');
life({bond:70,mem:'promise'});learn('swift');start();go('tea','keep');go('tea','promise');until(5);go('hunters','lie');go('mill','soft');go('mill','bind');finish();
life({bond:70,mem:'promise'});learn('swift');start();go('tea','keep');go('tea','promise');until(4);go('fugaku','shisui');go('mill','soft');go('mill','bind');go('mill','hide');go('mill','tomorrow');finish();assert.equal(past().end,'hidden');
life();learn('swift');start();until(5);go('mill','knock');go('mill','bind');go('mill','fetch');finish();
life();learn('swift');start();until(5);go('mill','soft');go('mill','bind');assert(!C.choose('mill','hide').ok,'one stranger is not enough');finish();
// 7. A child can do it: slippers and lanterns.
kid();start();assert.equal((until(3),route('pond').st),'locked');finish();assert(dead(SH));
kid({bond:50});start();until(1);go('kids','count');go('kids','knock');until(4);go('people','truth');go('people','cliff');until(8);go('cliff','tired');go('cliff','hold');finish();assert.equal(past().end,'open');assert(/Tamae/.test(text()));
kid();start();until(8);assert.equal(route('cliff').st,'locked','not alone in the dark');finish();
// 8. The pond.
for(const v of ['win','lose']){life();start();until(3);go('pond','fight',v);assert(S.alive);until(6);finish();assert.equal(!flag('one_eye'),v==='win');}
life();start();go('tower','guard');until(6);assert(A().f.noeye&&A().f.proof,'the guards were in the reeds');finish();assert(!flag('danzo_eye'));
// 9. Danzō is caught, but only with proof. If it comes too late for Shisui, at least it is known.
life();start();until(5);assert.equal(route('danzo').st,'locked');finish();
life();start();until(3);go('pond','watch');until(5);go('danzo','arrest');finish();assert.equal(past().end,'open');assert.equal(W.actorStatus(DA).state,'captive');assert(!flag('danzo_eye'));
life();start();until(3);go('pond','watch');finish();assert.equal(past().end,'named');assert(dead(SH)&&flag('danzo_caught'));assert(/didn’t bring him back/.test(text()));
life({rank:'kage'});start();assert.equal(C.scene('tower').who,null);go('tower','guard');go('tower','chair');until(5);go('danzo','arrest');finish();assert(!dead(SH));assert(!/Hiruzen/.test(text()));
// 10. The plan works, without the eye: a chair, a man who listens, no hunt, and a blindfold.
function asked(last){life({bond:60});learn('swift');start();go('tower','guard');go('tower','chair');go('fugaku','hear');go('fugaku','ask');until(5);go('danzo','arrest');go('ask',last);assert(past(),'settled at once');return past();}
for(const k of ['chair','hand']){assert.equal(asked(k).end,'asked');assert(!dead(SH));assert(S.arc.prev[70]&&S.arc.f.uchihaSafe&&S.ledger.flags['world.uchiha_accord']);S.age++;assert(C.start('massacre'));assert.equal(C.past('massacre').end,'prevented','no night of the Uchiha');}
life();start();go('tower','guard');until(5);go('danzo','arrest');assert.equal(route('ask').st,'locked');finish();
// 11. Danzō's own people have a way to refuse.
life();start();assert.equal(route('root').st,'locked');assert(!/Your orders/.test(C.html()));finish();
life({root:1});start();go('root','names');go('root','sick');until(3);assert(!C.choices('pond').find(c=>c.id==='fight').ok);until(5);go('danzo','call');finish();assert(/without a name has turned up/.test(text()));
life({root:1});start();go('root','obey');go('root','quiet');finish();assert(dead(SH));
// 12. The eye.
life({bond:70});start();until(8);go('cliff','no');go('cliff','eyeme');finish();if(dead(SH)){assert(flag('player_eye')&&!flag('itachi_eye'));assert.equal(S.ey.jar.filter(e=>e.cid===SH).length,1);assert.equal(S.ledger.flags['arc.shisui.eye_entrusted'],true);}
life({bond:70});start();until(8);go('cliff','no');go('cliff','eyeit');finish();assert(flag('itachi_eye')&&!(S.ey?.jar||[]).some(e=>e.cid===SH));
// 13. What it does to those close to him.
life({clan:'uchiha',sib:1});start();finish();assert(dead(SH)&&S.trauma>=70);assert.equal(S.mkWhy.age,S.age);
life({clan:'uchiha'});start();finish();assert(S.trauma<30&&!S.mkWhy,'a stranger is sad, no more');
// 14. Who isn't there isn't there.
for(const id of [IT,FU,HI]){for(const st of ['dead','captive']){life({bond:70});if(st==='dead')W.recordDeath(id,{year:66,cause:'x',killer:'world'});else W.setStatus(id,'captive',{until:75});start();until(8);const sc=C.scene('cliff').text,n={[IT]:/Itachi/,[FU]:/Fugaku/,[HI]:/Hiruzen/}[id];assert(!n.test(sc),id);go('cliff','no');assert(!n.test(C.scene('cliff').text),id);finish();assert(!n.test(text()),id+' '+text());}}
for(const [id,role] of [[IT,'Brother'],[DA,'Grandfather'],[FU,'Father']]){life({clan:id===DA?'nara':'uchiha'});S.family.push({name:'x',role,charId:id,sex:'m',alive:true,age:40,rel:60});start();finish();assert(past());}
// 15. The night of the Uchiha follows from it: whoever lived sits beside Itachi, whoever didn't has left a cushion empty.
for(const lives of [true,false]){life({bond:70,mem:'promise'});start();if(lives){go('tea','keep');go('tea','come');until(8);go('cliff','no');go('cliff','hold');}finish();assert.equal(!dead(SH),lives);S.age++;assert(C.start('massacre'));const x=C.defs.massacre.routes.flatMap(r=>r.stages.map(s=>typeof s.x==='function'?(()=>{try{return s.x(C.ctx());}catch(e){return '';}})():s.x)).join(' ');assert.equal(/It was Shisui’s/.test(x),!lives);assert.equal(/explaining clouds/.test(x),lives);C.active()&&(()=>{while(C.active())C.wait();})();}
// 16. The event is the last chapter of his book. It closes by itself, once, and only for those who have read the book.
const Q=g._QUESTS_API,book=BOOK+'-10';
life({read:9,bond:60});start();finish();Q.ensure(S);assert.equal(S.quests.resolved[book].status,'completed');assert.equal(S.quests.resolved[book].endingId,past().end);{const n=S.quests.consequences.length;Q.ensure(S);assert.equal(S.quests.consequences.length,n,'once');}
life({read:4});start();finish();Q.ensure(S);assert(!S.quests.resolved[book]);
// 17. Afterwards.
const ready=()=>Q.allQuests().filter(d=>/^AFT-CLF-/.test(d.id)&&Q.eligibility(d,S).ok).map(d=>d.id).sort().join();
function playAll(id){assert(Q.accept(id,S).ok,id);let n=0,r;do{const d=Q.allQuests().find(q=>q.id===id),sc=Q.liveScene(d,S.quests.active[id],S);r=null;for(const ch of sc.choices){r=Q.choose(id,ch.id,S);if(r.ok)break;}assert(r&&r.ok,id);n++;}while(!r.completed&&n<6);assert(r.completed,id);}
life();start();finish();assert.equal(ready(),'AFT-CLF-DANGO');playAll('AFT-CLF-DANGO');
life({bond:70,mem:'promise'});start();go('tea','keep');go('tea','come');until(8);go('cliff','no');go('cliff','hold');finish();S.age++;assert.equal(ready(),'AFT-CLF-TABLE');playAll('AFT-CLF-TABLE');
// 18. Same save, same night.
life();start();const snap=JSON.stringify(S),run=()=>{ev('S=JSON.parse('+JSON.stringify(snap)+')');S=G.state();C.choose('tea','why');C.choose('hunters','lie');finish();return JSON.stringify([past(),S.ryo,S.health]);};assert.equal(run(),run());
// 19. Random nights.
life();learn('medic');start();until(5);go('mill','soft');go('mill','heal');finish();
{let i=0;const w=WALK('cliff',o=>life(Object.assign(o,{read:[0,3,9][i++%3],mem:['','promise','promise hugged'][i%3],bond:[0,60,70][i%3],root:i%4===0,sib:i%5===0&&o.clan==='uchiha'})),['nara','uchiha','senju'],['konoha'],170,deeds);assert.deepEqual(w.never,[],'every choice can really be reached');
 console.log('Year 69 passed: five endings and two quiet years, children, Root, the eye, absent people, last chapter, the year after, follow-ups, replay and '+count()+' random nights. Endings: '+w.ends.join(', '));}
