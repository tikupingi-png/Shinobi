/* Years in Akatsuki: the cloak, the hunt from both sides, the statue, the kitchen (src/cloak.js).
   node -r ./tools/smoke-shim.js tools/smoke-cloak.js */
'use strict';
const path=require('path'),T=require('./engine-play.js'),c=T.load(path.join(__dirname,'..','index.html'));
const ev=c.__ev,E=c.ENGINE,G=c.ShinobiLife,K=c.CLOAK,W=c.WLEDGER,S=()=>G.state();let n=0;c.SL_EN_MANUAL=true;
function ok(x,m){n++;if(!x)throw Error('FAIL: '+m);}
const alive=id=>W.actorStatus('char_'+id).state!=='dead',beast=(k,y)=>ev(`bjWho('${k}'${y?','+y:''})`),H={yugito_nii:'matatabi',roshi:'songoku',han_iwa:'kokuo',utakata:'saiken'};
ok(!E.problems().length,'left out: '+E.problems().map(p=>E.say(p)).join('; '));
function life(y,o={}){
  G.newLife({name:'Rin'+(o.n||''),sex:o.n%2?'m':'f',clan:'clanless',village:o.v||'village_konoha',by:y-24});
  ev(`(function(){S.age=24;S.rank='jonin';S.level=70;S.ryo=9000;Object.keys(S.stats).forEach(function(k){S.stats[k]=80;});stS();modalQ=[];modalOn=false;S.crisis=null;S.jin=null;})()`);
  if(o.peace){ev("stSave('char_yahiko');S.arc.f.yahiko=1;AKA.sync()");}if(o.member)S().arc.f.akatsuki=1;K.sync();return S();}
const next=()=>{K.settle();ev('S.age++;S.health=100;S.en.last=null');K.sync();};
const seen=new Set(),scripts={};
/* play the open scene. pick: text a wanted choice contains; the rest by dice */
function scene(pick,res,rnd){
  let g=0,v,out=[];while((v=E.scene())&&g++<40){
    const t=v.x.join(' ')+' '+v.r+' '+v.ch.map(x=>x.t).join(' ');ok(v.ch.length,'no choice in '+v.k+' #'+v.n);ok(v.x.join('').trim(),'no words in '+v.k+' #'+v.n);
    ok(!/undefined|null|NaN|[{}\[\]]/.test(t),'broken text in '+v.k+' #'+v.n+': '+t);seen.add(v.k+'#'+v.n);out.push(t);
    const q=c.EPISODE.script(E.moments().by[v.k].d).s[v.n].c;scripts[v.k]=c.EPISODE.script(E.moments().by[v.k].d);
    const L=(pick&&v.ch.find(x=>[].concat(pick).some(p=>x.t.indexOf(p)>=0||q[x.i].fx.some(f=>f===p))))||v.ch[Math.floor((rnd?rnd():0)*v.ch.length)];
    const r=E.choose(L.i,q[L.i].lose?(typeof res==='function'?res():res||'win'):undefined);ok(r.ok,'the choice does nothing in '+v.k+' #'+v.n);if(r.r)ok(!/undefined|null|NaN|[{}\[\]]/.test(r.r),'broken answer in '+v.k+': '+r.r);if(r.end)break;}
  ok(!S().en.cur&&!K.cur(),'the scene ends');return out.join(' ');}
function go(id,pick,res,rnd){const p=K.plan();ok(p,'nothing to do in '+ev('curYear()')+', expected '+id);ok(!id||p.id+'.'+p.s.id===id||id.endsWith('.*')&&p.id===id.slice(0,-2),'expected '+id+', got '+p.id+'.'+p.s.id);ok(K.go(),'it starts');return scene(pick,res,rnd);}
/* 1. the red road, through every stage */
life(72,{member:1});ok(K.side()!=='peace','red');go('red.ring','Kisame');ok(S().ck.mate==='char_kisame_hoshigaki','the partner you chose');ok(!K.plan(),'one visit a year');
next();ok(/knock/.test(go('red.bill','Find the one')),'the partner speaks');ok(S().ryo>9000,'it pays');next();go('red.doubt','Tell');next();go('red.mask','stop him');
next();const t0=go('red.throne',['Yahiko','on the stairs']);ok(/Konan/.test(t0),'Konan stands in the door');
ok(ev('curYear()')===76&&c.AKA.path()==='peace'&&K.side()==='peace','the hunt never begins');ok(!c.AKA.hunts(),'no hunts');
ok(Object.keys(H).every(h=>{ev('S.age+=4');const r=alive(h)&&beast(H[h]).cid==='char_'+h;ev('S.age-=4');return r;}),'all four hosts live past 78');ev('S.age+=3');ok(c.CRISIS.defs.pain.check().prevented,'and Pain never comes');ev('S.age-=3');
next();go('peace.pot','Konan');const s=JSON.parse(JSON.stringify(S()));ok(s.ck.side==='peace'&&s.ck.mate==='char_konan','it is saved');
/* 2. the hunt as a hunter: each host caught, let go, missed */
const HOSTS=Object.keys(H);
function hunter(h){life(76,{member:1});HOSTS.forEach(x=>{if(x!==h)K.state().h['char_'+x]={y:77,out:'free'};});K.state();S().ck.y=null;K.sync();S().en.f['red.saidring']=76;S().en.f['red.saidbill']=76;S().ck.mate='char_kakuzu';}
HOSTS.forEach(h=>{const id='red.'+({yugito_nii:'yugito',han_iwa:'han'}[h]||h),cid='char_'+h;
  hunter(h);go(id,['Attack','Stand in his way','Lock the door','Prop','Take him along','No.” Take','Fish','catch'],'win');ok(S().ck.q&&S().ck.q.c===cid&&W.actorStatus(cid).state==='captive',h+' is captured');
  go('red.statue',['Hold out','Look at']);ok(!alive(h)&&S().ck.h[cid].out==='drained'&&!S().ck.q,h+' dies once');ok(beast(H[h]).aka,'the beast is in the statue');next();ok(!alive(h),h+' stays dead');ok(!K.hostOk(cid),'nobody hunts the dead');
  hunter(h);go(id,['Attack','catch'],'win');go('red.statue',['Cut the chain','Look'],'win');ok(alive(h)&&S().ck.h[cid].out==='free'&&S().ck.sec,h+' is cut loose');ev('S.age+=6');ok(alive(h)&&beast(H[h]).cid===cid,h+' lives on with the beast');
  hunter(h);go(id,['Attack','Stand in','Lock the door'],'lose');ok(alive(h)&&S().ck.h[cid].out==='slip',h+' got away');next();ok(K.plan().s.host===({yugito_nii:'yugito_nii'}[h]||h),'and is on the list again');
  hunter(h);go(id,['warned','others are coming','Walk north','back way','across the lake']);ok(alive(h)&&S().ck.h[cid].out==='free',h+' was warned');});
hunter('roshi');S().ck.t=5;go('red.roshi',['Walk north']);ok(S().ck.out.how==='thrown'&&!S().arc.f.akatsuki,'one lie too many');next();next();ok(K.plan()&&K.plan().s.id==='price','the partner comes');go('red.price','Finish');next();ok(!K.plan()||K.plan().id==='blue','only once');
hunter('han_iwa');go('red.han',['Lock the door','catch'],'win');next();ok(!alive('han_iwa')&&!S().ck.q,'a host left at the statue over New Year is dead');
/* 3. the same hunt from the other side */
HOSTS.forEach(h=>{const cid='char_'+h,v=ev(`CHAR['${cid}'].village`),only=()=>{life(76,{v});HOSTS.forEach(x=>{if(x!==h)K.state().h['char_'+x]={y:77,out:'free'};});};
  only();go('blue.*',null,'win');ok(alive(h)&&S().ck.h[cid].out==='free'&&!K.plan(),h+' defended');ev('S.age+=5');ok(alive(h)&&beast(H[h]).cid===cid,h+' lives on');
  only();go('blue.*',null,'lose');ok(W.actorStatus(cid).state==='captive',h+' was taken');go('blue.lair',null,'win');ok(alive(h)&&W.actorStatus(cid).available,h+' rescued');ev('S.age+=5');ok(alive(h),h+' lives on after the rescue');
  only();go('blue.*',null,'lose');go('blue.lair',null,'lose');ok(!alive(h)&&beast(H[h]).aka,h+' died behind the rock');
  only();go('blue.*',null,'lose');next();ok(!alive(h),'nobody went to the cave');});
life(77,{v:'village_kiri'});W.recordDeath('char_utakata',{year:76,cause:'test'});ok(!K.plan()||K.plan().s.host!=='utakata','nobody defends the dead');
/* 4. you are the host */
[['win',true],['lose',false]].forEach(([r,k])=>{life(77);S().jin={k:'matatabi',bond:20,n:2,ex:[]};ok(K.statue(),'they have got you');scene(null,r);ok(!!S().jin===k&&S().alive,'host '+r);if(!k)ok(beast('matatabi').aka,'your beast is in the statue');});
/* 5. the same years in the kitchen */
life(72,{member:1,peace:1});ok(K.side()==='peace','peace');go('peace.pot','Yahiko');next();go('peace.hire','Sen');ok(S().ck.crew.n==='Sen','Sen is in');next();ok(/Sen/.test(go('peace.convoy','stay','win')),'she is on the road with you');next();go('peace.salt','Cook','win');next();go('peace.spy',['Unpack','once more'],'win');
next();ok(ev('curYear()')===77&&K.plan().id==='peace','nobody hunts in 77');go('peace.chair','Get up','win');ok(S().ck.lead&&S().arc.f.akaLead,'voted with onions');ev('S.age=52');K.sync();go('peace.lastpot','stop');ok(S().ck.out.how==='end'&&!S().arc.f.akatsuki&&!K.plan(),'it is over');ok(E.line('pot'),'the family remembers the pot');
/* 6. leading, leaving, the last meeting */
life(75,{member:1});K.sync();['saidring','saidbill','saiddoubt','saidmask','with'].forEach(f=>S().en.f['red.'+f]=74);S().ck.mate='char_kisame_hoshigaki';go('red.throne',['take your place','Now','But nobody'],'win');ok(S().ck.lead&&c.AKA.hunts()&&K.side()==='red','you lead, and it goes on');
ev('S.age+=6');K.sync();go('red.ashes','Bury');ok(S().ck.out.how==='end','the rings are buried');
life(74,{member:1});go('red.ring','Kakuzu');W.recordDeath('char_kakuzu',{year:74,cause:'test'});next();go('red.newmate','Kisame');ok(S().ck.mate==='char_kisame_hoshigaki','a new partner');K.out('left');next();next();ok(K.plan()&&K.plan().s.id==='price','he comes');go('red.price',['Do you want some tea','Come in for good'],'win');next();ok(!K.plan()||K.plan().id==='blue','and doesn’t come twice');
/* 7. late reform */
life(78,{member:1});K.sync();['saidring','saidbill','saiddoubt','saidmask','plotkonan'].forEach(f=>S().en.f['red.'+f]=77);S().ck.mate='char_konan';HOSTS.forEach(x=>S().ck.h['char_'+x]={y:77,out:'free'});go('red.throne',['Yahiko','on the stairs']);ev('S.age++');ok(c.AKA.path()==='ended'&&c.CRISIS.defs.pain.check().prevented,'too late for the beasts, not for Konoha');
/* 8. random lives on both roads, until every scene has been seen from every side */
let seed=7;const R=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};let steps=0;
for(let i=0;i<260;i++){const pe=i%2;life(68+i%10,{n:i,member:i%5!==4,peace:pe,v:['village_konoha','village_kumo','village_iwa','village_kiri'][i%4]});for(let y=0;y<16;y++){let g=0;while(K.plan()&&g++<3){go('',null,()=>R()<.5?'win':'lose',R);steps++;}JSON.stringify(S());next();if(i%7===0&&y===9)ev('S.age=52');}}
for(let i=0;i<60;i++){const h=HOSTS[i%4],r=()=>R()<.5?'win':'lose';hunter(h);go('red.*',['Attack','Stand in','Lock the door','catch'],'win');if(S().ck.q)go('red.statue',null,r,R);
  life(77);S().jin={k:'matatabi',bond:20,n:2,ex:[]};K.statue();scene(null,r,R);life(76,{v:ev(`CHAR['char_${h}'].village`)});go('blue.*',null,'lose',R);if(S().ck.q){K.go();scene(null,r,R);}}
const all=[];Object.keys(scripts).forEach(k=>Object.keys(scripts[k].s).forEach(x=>{if(!seen.has(k+'#'+x))all.push(k+'#'+x);}));ok(!all.length,'never seen: '+all.join(', '));
const parts=E.moments().filter(m=>m.kind==='cloak'),miss=parts.filter(m=>!scripts[m.k]).map(m=>m.k);ok(!miss.length,'never came: '+miss.join(', '));
/* 9. lives nobody watches, and an old save */
c.SL_EN_MANUAL=false;life(74,{member:1});delete S().ck;for(let y=0;y<10&&S().alive;y++)ev('ageUp();modalQ=[]');ok(!K.plan(),'nothing is offered to a life nobody plays');
console.log('smoke-cloak OK: '+n+' checks, '+steps+' scenes in 260 lives, '+seen.size+' parts seen');
