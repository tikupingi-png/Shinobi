/* The war at home: a street behind the front, nine evenings, six people, what the front feels of it, heirs (src/warhome.js).
   node -r ./tools/smoke-shim.js tools/smoke-warhome.js */
'use strict';
const path=require('path'),T=require('./engine-play.js'),c=T.load(path.join(__dirname,'..','index.html'));
const ev=c.__ev,E=c.ENGINE,G=c.ShinobiLife,H=c.HEARTH,S=()=>G.state();let n=0;c.SL_EN_MANUAL=true;c.SL_DEBUG=true;
function ok(x,m){n++;if(!x)throw Error('FAIL: '+m);}
ok(!E.problems().length,'left out: '+E.problems().map(p=>E.say(p)).join('; '));
const ALL=E.list('hearth')[0].data.scenes.map(s=>s.id);ok(ALL.length===9,'nine evenings');
let N=0;
function life(o={}){const y=o.y||52,age=o.age||24;G.newLife({name:'Rin'+(++N)+(o.seed||''),sex:N%2?'m':'f',clan:o.clan||'clan_nara',by:y-age,village:o.v||'village_konoha'});
  ev(`(function(){S.age=${age};S.rank=${JSON.stringify(o.rank||(age<12?'student':'jonin'))};S.level=40;S.ryo=90000;Object.keys(S.stats).forEach(function(k){S.stats[k]=70;});stS();modalQ=[];modalOn=false;S.crisis=null;S.jin=null;S.partner=null;S.kids=[];p4ensure(S);})()`);E.state();H.year();return S();}
const next=(k=1)=>{for(let i=0;i<k;i++){ev('S.age++;S.health=100;S.en.last=null;S.crisis=null');H.year();}};
const seen=new Set(),picked=new Set(),scripts={};
function scene(pick,res,rnd){let g=0,v,out=[];while((v=E.scene())&&g++<40){
    const t=v.x.join(' ')+' '+v.r+' '+v.ch.map(x=>x.t).join(' ');ok(v.ch.length,'no choice in '+v.k+' #'+v.n);ok(v.x.join('').trim(),'no words in '+v.k+' #'+v.n);ok(!/undefined|null|NaN|[{}\[\]|]/.test(t),'broken text in '+v.k+' #'+v.n+': '+t);
    seen.add(v.k+'#'+v.n);out.push(t);const sc=scripts[v.k]=c.EPISODE.script(E.moments().by[v.k].d),q=sc.s[v.n].c;
    const L=(pick&&v.ch.find(x=>[].concat(pick).some(p=>x.t.indexOf(p)>=0)))||rnd&&v.ch.find(x=>!picked.has(v.k+'#'+v.n+'#'+x.i))||v.ch[Math.floor((rnd?rnd():0)*v.ch.length)],k=q[L.i];picked.add(v.k+'#'+v.n+'#'+L.i);
    const r=E.choose(L.i,k.lose?(typeof res==='function'?res():res||'win'):undefined);ok(r.ok,'the choice does nothing in '+v.k+' #'+v.n);if(r.r)ok(!/undefined|null|NaN|[{}\[\]|]/.test(r.r),'broken answer in '+v.k+': '+r.r);out.push(r.r||'');if(r.end)break;}
  ok(!S().en.cur&&!H.cur(),'the scene ends');return out.join(' ');}
const wh=()=>H.state();
function evening(id,pick,res){const h=wh();if(id!=='rice'&&id!=='home'&&h.done.indexOf('rice')<0)h.done.push('rice');ALL.forEach(x=>{if(x!==id&&x!=='home'&&h.done.indexOf(x)<0)h.done.push(x);});h.done=h.done.filter(x=>x!==id);h.l=null;ok(H.plan()===id,'expected '+id+', got '+H.plan());ok(H.go(),'it starts');const t=scene(pick,res);h.done=h.pl.slice();return t;}
const peace=()=>{ev("S.wars=S.wars||{};S.wars.ww3={e:curYear()-1,out:'peace',dy:curYear(),d:[],lines:{}};if(S.wmap)S.wmap.done=1;");next();ok(wh().over,'the war’s over');};
/* 1. six people, all of the right age, no name twice, the same after a reload */
life();{const h=wh();ok(h.w==='c:ww3'&&h.f&&h.town,'a war, an enemy, a town');const L=Object.values(h.p);ok(L.length===6&&new Set(L.map(p=>p.n)).size===6,'six names');ok(52-h.p.b.by>=11&&52-h.p.b.by<=12,'the boy is a boy');}
life({y:40});ok(!S().wh&&!H.plan()&&H.html()==='','no war, no card');life({age:6});ok(!H.plan(),'too small');{life();S().village='village_none';ok(!H.plan(),'not without a village');}
/* 2. the shop first, then a year in between */
life();ok(H.plan()==='rice','the shop is first');H.go();ok(H.cur()&&E.scene(),'in the middle of it');{const k=S().en.cur.k;c.__j=JSON.stringify(S());ev('S=JSON.parse(__j)');ok(E.scene()&&S().en.cur.k===k,'you come back into the middle of it');}
scene(['back of the queue','A bit less','Leave them']);ok(wh().sp===3&&wh().br===3&&wh().pl[0]==='rice'&&wh().mk.length===1,'the street knows it: '+JSON.stringify(wh()).slice(0,200));ok(!H.plan(),'once a year');next();ok(!H.plan()&&/quiet/.test(H.html()),'a quiet year in a long war');next();ok(H.plan()&&H.plan()!=='rice','and then the next evening');
/* 3. the front feels it, both ways, and not before anybody has been outside */
for(const [br,sp,dir] of [[4,4,1],[0,0,-1],[2,2,0]]){life();c.WarFronts.ensureAll();wh().pl=['rice'];wh().br=br;wh().sp=sp;const F=S().warFronts.fronts,a=JSON.parse(JSON.stringify(F)),k=H.front(wh()),K=Object.keys(F);ok(dir?k===K.length&&k>0:k===0,'all fronts of this war: '+k+' of '+K.length);K.forEach(q=>ok(Math.sign(F[q].allySupply-a[q].allySupply)===dir||F[q].allySupply===100||F[q].allySupply===0,'supply goes '+dir));}
life();c.WarFronts.ensureAll();ok(H.front(wh())===0,'nobody’s been outside yet');
/* 4. what one evening leaves for another */
life();evening('cart',['Why the door','You’re staying','Hang it up']);ok(H.fact('cart_stayed')&&!H.fact('cart_gone'),'they stayed');{const t=evening('whistle',['Listen','Stand between','Give him half']);ok(/Our house/.test(t),'{K} knows who did it');ok(H.fact('whistle_kind')&&wh().kind,'remembered over there');}peace();{const t=evening('home',['Carry','Say the names']);ok(/Captain/.test(t)&&/Forty-One/.test(t),'the hen and the whistle are there');ok(['together','tired','bitter'].includes(wh().ends['c:ww3']),'an end');ok(!H.plan(),'over is over');}
life();evening('cart',['Why the door','The school']);peace();{const t=evening('home');ok(/never came by again/.test(t)&&!/Captain/.test(t),'they went on');}
life();evening('string',['Sit down','Tomorrow','Go next door','Say his name','Stay until']);peace();ok(/place laid for Kazu/.test(evening('home')),'his place');
life();evening('leave',['Climb','What ought','I won’t']);ok(wh().done.push('x')&&E.test('!thiswar.string',E.plain('athome')),'he’s still alive');peace();ok(/Kazu’s there/.test(evening('home')),'he comes home');
{const both={};for(let i=0;i<60&&Object.keys(both).length<2;i++){life({seed:'b'+i});evening('brick',['That’s a good','Let']);ok(H.fact('brick_gone')&&H.fact('brick_back')!==H.fact('brick_lost'),'he comes back or he doesn’t');wh().done=['rice'];ok(!E.list('hearth')[0].data.scenes.filter(s=>['leave','string'].includes(s.id)).some(s=>E.test(s.if,E.plain('athome'))),'a boy at the front isn’t on the stairs');peace();const t=evening('home');both[/’s back\./.test(t)?'back':'lost']=1;}ok(both.back&&both.lost,'both happen');}
{const both={};for(let i=0;i<60&&Object.keys(both).length<2;i++){life({seed:'l'+i});const real=E.test('lampreal');const t=evening('lamp',['One of us',real?'I have to':'At eleven']);both[real]=1;ok(real?H.fact('lamp_away'):H.fact('lamp_friend'),'the truth about the lamp');ok(/daughter/.test(t)===real,'the same truth all evening');}ok(both.true&&both.false,'both happen');}
/* 5. the three ends */
for(const [sp,e] of [[4,'together'],[2,'tired'],[0,'bitter']]){life();evening('rice');wh().sp=sp;peace();const b=S().villageStanding;evening('home',['Carry','Eat','Stay sitting']);ok(wh().ends['c:ww3']===e,'the street is '+e+': '+wh().ends['c:ww3']);}
/* 6. nobody goes: a line, and no more. Nobody was ever outside: nothing at all */
life();evening('rice');peace();next(5);ok(wh().ends['c:ww3']==='alone'&&!H.plan(),'the place was still laid');life();peace();next(5);ok(!Object.keys(wh().ends).length,'nothing');
/* 7. two wars in one life: no evening twice, new children, the old ones get older */
life({y:44,age:16});let g=0;const w1=[];for(let y=44;y<68;y++){const p=H.plan();if(p){ok(H.go(),'starts');scene();w1.push(wh().n+':'+p);}next();}
ok(w1.length>=6&&new Set(w1.filter(x=>!/home$/.test(x)).map(x=>x.split(':')[1])).size===w1.filter(x=>!/home$/.test(x)).length,'no evening twice: '+w1.join(', '));ok(w1.filter(x=>/home$/.test(x)).length===2&&Object.keys(wh().ends).length===2,'tables after both wars: '+w1.join(', '));
/* 8. heirs: the same street, in the same village only */
{life();evening('rice');const o=S(),q={name:'Heir',village:o.village};H.carry(o,q);ok(q.wh.mk.length&&q.wh.gen===1&&q.wh!==o.wh,'they grow up in it');const r={name:'Heir',village:'village_suna'};H.carry(o,r);ok(!r.wh,'not somewhere else');}
/* 9. an old save in the middle of a war, and junk */
life();delete S().wh;next();ok(H.plan()==='rice','begins in the next year');S().wh={v:S().village,w:'c:ww3',p:null,pl:null,mk:0};ok(H.html()!=null&&H.state().mk.length===0,'filled up');
/* 10. every village, every age, every way through */
let r=11;const rnd=()=>(r=(r*16807)%2147483647)/2147483647,V=['village_konoha','village_suna','village_kiri','village_iwa','village_kumo'];let eves=0;
for(let i=0;i<150;i++){const age=[8,11,15,24,40,66][i%6];life({v:V[i%5],clan:'clanless',y:[16,44,52][i%3],age,rank:i%13===5?'kage':undefined});const first=S().wh.w;
  for(let y=0;y<16;y++){if(H.plan()){ok(H.go(),'it starts');scene(null,()=>rnd()<.5?'win':'lose',rnd);eves++;}ok(!/undefined|NaN|null|[{}\[\]]/.test(H.html())&&!wh().mk.some(m=>/[{}\[\]|]/.test(m.t)),'the card is whole');next();if(wh().over&&wh().ends[first])break;if(y===9&&rnd()<.4)break;}}
{let g=0;const miss=()=>{const m=[];ALL.forEach(id=>{const k='hearth|athome|'+id,x=scripts[k];if(!x){m.push(k);return;}Object.keys(x.s).forEach(s=>x.s[s].c.forEach((_,i)=>{if(!picked.has(k+'#'+s+'#'+i))m.push(k+'#'+s+'#'+i);}));});return m;};
 while(miss().length&&g++<500){const id=miss()[0].split('|')[2].split('#')[0];life({v:V[g%5],clan:'clanless',rank:g%2?'kage':'jonin',seed:'m'+g});if(id==='home')evening(['rice','bell','cart'][g%3],null,g%2?'win':'lose');wh().sp=[0,2,4][g%3];if(id==='home')peace();
   const h=wh();ALL.forEach(x=>{if(x!==id&&x!=='home'&&h.done.indexOf(x)<0)h.done.push(x);});h.done=h.done.filter(x=>x!==id);h.l=null;if(H.plan()!==id)continue;H.go();scene(null,()=>rnd()<.5?'win':'lose',rnd);}
 ok(!miss().length,'never taken: '+miss().join(', '));}
console.log('WARHOME_OK '+n+' checks, '+eves+' evenings, '+picked.size+' choices taken');
