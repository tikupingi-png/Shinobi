#!/usr/bin/env node
/* An eye of your own (src/godeyes.js): node -r ./tools/smoke-shim.js tools/smoke-godeyes.js [index.html]
   Birth with the family and as a foundling, the clues and the truth, four levels, every button of every eye, the Shūkon, old lives, reloads, heirs and a balance run. */
const T=require('./engine-play.js'),assert=require('assert');const c=T.load(process.argv[2]||'index.html'),ev=c.__ev,G=c.ShinobiLife,CF=c.CLANFIGHT,I=c.INTENT,GE=c.GODEYES;c.SL_DEBUG=true;
const dice=n=>{let a=n|0;return ()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};};
const step=ev('step'),newCombat=ev('newCombat'),auto=ev('autoResolve'),finish=ev('finish'),ageUp=ev('ageUp'),migrate=ev('migrateProg'),S=()=>G.state();
let checks=0;const ok=(b,m)=>{checks++;assert(b,m);},eq=(a,b,m)=>{checks++;assert.equal(a,b,m);};
const SECRET=/Ōtsutsuki|moon’s people|sky’s people|Shūkon/;
/* collect the pop-ups instead of letting the shim answer them */
let seen=[],answer=null;ev('queueModal=(function(q){return function(m){if(window.__tap)return window.__tap(m);return q(m);};})(queueModal)');
c.__tap=null;const tap=on=>{seen=[];c.__tap=on?(m=>{seen.push(m);ev('modalQ').length=0;const h=m.choices||[],k=h[answer?answer(m):0];if(k&&k.fn){k.fn();const q=ev('modalQ').splice(0);q.forEach(x=>c.__tap(x));}}):null;};
const words=m=>(m.title||'')+' '+(m.tag||'')+' '+(m.text||'')+' '+String(m.html||'').replace(/<[^>]*>/g,' ')+' '+(m.choices||[]).map(x=>x.text).join(' ');
function life(o={}){c.Math.random=dice(o.seed||3);G.newLife({name:'Aki',clan:'clan_otsutsuki',village:o.v||'village_none',sex:o.sex||'m',by:o.by||50});const s=S();if(o.e)s.ot.e=o.e;if(o.l)s.ot.l=o.l;if(o.p!=null)s.ot.p=o.p;if(o.h)s.ot.h=1;
  if(o.age){s.age=o.age;s.rank='jonin';s.level=50;Object.keys(s.stats).forEach(k=>s.stats[k]=60);s.ot.s=1;}return s;}

/* 1. born with the family, or found */
{let s=life();ok(GE.has(s));eq(s.ot.l,1);ok(!s.ot.a&&!s.ot.f&&!s.ot.h,'a family and the Shūkon');ok(s.family.length>=2);
 const e={},b={};let h=0,n=0;for(let i=0;i<400;i++){s=life({v:'village_konoha',seed:i*77+5});e[s.ot.e]=(e[s.ot.e]||0)+1;b[s.ot.b]=(b[s.ot.b]||0)+1;if(s.ot.h)h++;n++;eq(s.family.length,0,'a foundling with a family');eq(s.village,'village_konoha');
   ok(!(s.ot.b==='moon'&&s.destiny.kg_rinnegan)&&!(s.ot.b==='sky'&&s.destiny.kg_tenseigan),'the wrong eye of the other branch');ok(!s.log.some(l=>SECRET.test(l.t)),'the log gives it away: '+(s.log.find(l=>SECRET.test(l.t))||{}).t);}
 eq(Object.keys(e).length,9,'an eye nobody gets');ok(b.moon>120&&b.sky>120);ok(h>45&&h<120,'Shūkon '+h);ok(e.kagan>e.shinju&&e.kagan>e.kokugan,'the small eye isn’t the common one');
 s=life({v:'village_konoha',by:-30});ok(!s.ot.f&&s.family.length>=2,'found in a village that isn’t there yet');
 c.Math.random=dice(3);G.newLife({name:'Aki',clan:'clan_nara',village:'village_konoha',sex:'f',by:60});ok(!S().ot&&S().family.length>=2,'an eye for everybody');}

/* 2. growing up: levels 2 and 3 by age, the fourth after a fight, all texts */
{for(const v of ['village_none','village_suna'])for(const e of GE.IDS){const s=life({v,e,seed:9});tap(true);s.ot.s=0;for(let l=1;l<=4;l++){if(l===1){s.ot.s=0;s.age=0;ageUp();}else GE.grow(l);}
   const t=seen.map(words).join('\n');ok(!/\{\w+\}|undefined|NaN|\[object/.test(t),e+' '+t.slice(0,200));ok(new RegExp(GE.EYES[e].n).test(t));if(v!=='village_none')ok(!/your (father|mother|grandmother|cousin)/i.test(seen.filter(m=>/Found|level/.test(m.title)).map(words).join(' ')),e+': a foundling with parents');
   eq(s.ot.l,4);ok(s.ot.p===0);tap(false);}
 const s=life({seed:12});tap(true);while(s.age<15)ageUp();eq(s.ot.l,3,'three levels by fifteen');for(let i=0;i<3&&s.alive;i++){s.ot.w4=0;ageUp();}eq(s.ot.l,3,'the fourth without a fight');s.ot.w4=1;answer=m=>/level 4/.test(m.title)?1:0;ageUp();eq(s.ot.l,4);eq(s.ot.p,1,'the chosen path');answer=null;tap(false);}

/* 3. the clues: three, two years apart, then the truth; nothing is said beforehand */
{const met={};for(let i=0;i<40;i++){const s=life({v:GE.VIL[i%5],seed:100+i*13});if(i%2)s.ot.h=1;else delete s.ot.h;s.ot.s=1;s.ot.u=3;s.ot.l=3;tap(true);const at=[];
   for(s.age=5;s.age<40&&!s.ot.f.t;s.age++){const n=s.ot.f.c.length,t0=s.ot.f.t,k=seen.length,sec=GE.secret();GE.foundYear();if(s.ot.f.c.length>n){at.push(s.age);ok(!SECRET.test(words(seen[k])+words(seen[k+1])),'a clue says it all: '+words(seen[k]));}if(!s.ot.f.t)ok(!SECRET.test(GE.tree().replace(/<[^>]*>/g,' ')),'the tree says it all');}
   eq(s.ot.f.c.length,3);eq(new Set(s.ot.f.c).size,3);ok(s.ot.f.t,'never found out '+JSON.stringify(s.ot));at.forEach((a,j)=>ok(!j||a-at[j-1]>=2,'too quick'));s.ot.f.c.forEach(x=>met[x]=(met[x]||0)+1);if(s.ot.h)ok(s.ot.f.c.includes('night'),'the Shūkon without the counting');else ok(!s.ot.f.c.includes('night'));
   const t=words(seen[seen.length-1]);eq(/main family/.test(t),!!s.ot.h,'who’s from the main family');ok(/Ōtsutsuki/.test(t));ok(s.ot.f.m==='up');ok(/moon|world/.test(t));tap(false);}
 eq(Object.keys(met).length,GE.CLUES.length,'a clue nobody gets: '+Object.keys(met));
 const s=life({v:'village_kiri'});GE.CLUES.forEach(q=>{const t=typeof q.x==='function'?q.x(s):q.x;ok(t.length>120&&q.a.length===2);q.a.forEach(a=>ok(s.stats[a[2]]!=null&&a[1].length>20));});
 for(const [i,m] of ['up','here','hide'].entries()){const q=life({v:'village_kumo'});q.ot.f.c=['a','b','c'];answer=()=>i;tap(true);GE.truth();eq(q.ot.f.m,m);tap(false);answer=null;}
 const q=life({v:'village_konoha'});for(let i=0;i<20;i++){q.age=7+i%30;ok(!ev('pickClanEvent')(),'a grandfather on a hill');}ok(!ev('p4canOverthrow')().ok,'leads a clan that isn’t here');}

/* 4. fights */
const M=o=>Object.assign({id:'t:zz_'+o.name,tid:'zz_'+o.name,rank:'B',cat:'off',cost:1,cd:0,el:null,fx:[{k:'d',p:300,s:'ninjutsu'}]},o),beam=M({name:'Beam'}),fist=M({name:'Fist',fx:[{k:'d',p:300,s:'taijutsu'}]});
function duel(o={},en={}){c.SL_CLANFIGHT=true;const s=S();s.health=100;s.strain=0;s.injuries=[];s.alive=true;const x=newCombat({kind:'mission',title:'T',rank:'B',noKS:true,enemy:Object.assign({name:'Daichi Mori (guard)',tier:'B',lv:50,base:60,techs:[],kg:[]},en)});
  for(const f of [x.p,x.e]){f.maxhp=f.hp=f.start=1e6;f.dodge=-99;f.crit=0;f.regen=0;f.nat=[];f.shield=0;f.ch=f.maxch=1000;f.mods=[];f.paRules=[];f.refl=0;}x.outmatched=false;x.ratio=1;x.hard=!!o.hard;x.e.moves=[beam,fist];CF.begin(x);return x;}
function round(x,act,foe){const a=typeof foe==='object'?foe.id:foe||'guard';x.p.skip=x.e.skip=0;x.p.sts=[];if(!x.keep)x.e.sts=[];x.e.cds={};x.p.cds={};x.plan=null;const P=I.plan(x);P.act=a;P.kind=P.show=I.kind(x,a);const n=x.log.length,hp=[x.p.hp,x.e.hp];step(x,act);x.txt=x.log.slice(n).join('\n');x.lost=GE.me(x)?GE.me(x).last:hp[0]-x.p.hp;x.did=hp[1]-x.e.hp;return x;}
const clean=x=>{const h=CF.html(x);assert(!/undefined|NaN|null|\[object|\{\w+\}/.test(h+x.log.join('\n')),h+x.log.slice(-4));return h;},B=k=>'cf:otsutsuki:p:'+k,btn=(x,k)=>(CF.rules.otsutsuki.view(x,GE.me(x)).b).find(b=>b.k===k);
const avg=(f,n=12)=>{let t=0;for(let i=0;i<n;i++)t+=f(i);return t/n;};
{life({age:25,e:'shinju',l:1});eq(duel().cf.length,0,'the first level only sees');life({age:25,e:'jiku',l:2});let x=duel();I.plan(x);ok(btn(x,'a')&&!btn(x,'d')&&!btn(x,'g'));S().ot.l=3;ok(btn(x,'d')&&!btn(x,'g'));S().blind=true;eq(duel().cf.length,0);S().blind=false;
 life({age:25,e:'jiku',l:4,p:0});c.SL_CLANFIGHT=false;const y=newCombat({kind:'mission',title:'T',enemy:{name:'D',tier:'B',lv:40,base:50,techs:[],kg:[]}});CF.begin(y);ok(!y.cf);auto(y);ok(y.over);}
for(const e of GE.IDS)for(const p of [0,1]){life({age:25,e,l:4,p});let x=duel();clean((I.plan(x),x));const base=avg(()=>round(duel(),'basic').did),hitp=avg(()=>round(duel(),'charge',beam).lost);
  ok(avg(()=>round(duel(),B('a')).did)>base*.8,e+' small one is too weak');let d=avg(()=>{const q=round(duel(),B('d'),beam);clean(q);return q.lost;});ok(d<hitp*.55,e+' doesn’t protect '+d+'/'+hitp);
  x=round(duel(),B('a'));clean(x);ok(x.p.ch<1000,'free');x=round(duel(),B('d'),beam);x.plan=null;I.plan(x);ok(btn(x,'d').off,'again at once');if(GE.BTN[e].g&&e!=='kokugan'){const q=duel();GE.me(q).store=100;ok(avg(()=>{const z=duel();GE.me(z).store=100;return round(z,B('g')).did;})>base*(e==='jiku'?.6:1),e+' great one');}}
{ // each one by itself
 life({age:25,e:'shinju',l:4,p:0});let x=duel(),st=GE.me(x);x.e.ch=500;round(x,B('a'));ok(x.e.ch<500&&st.store===44,'the root drinks');round(x,B('d'),beam);eq(st.store,74,'the bark feeds the store');const s0=st.store;round(x,B('g'));eq(st.store,Math.round(s0/3),'a third stays');ok(avg(()=>{const q=duel();GE.me(q).store=100;return round(q,B('g')).did;})>avg(()=>{const q=duel();GE.me(q).store=30;return round(q,B('g')).did;})*1.5,'a full store hits harder');x=duel();GE.me(x).store=10;I.plan(x);ok(btn(x,'g').off);
 S().ot.p=1;x=duel();x.p.hp=5e5;round(x,B('a'));ok(x.p.hp>5e5,'roots heal');
 life({age:25,e:'jiku',l:4,p:1});x=duel();st=GE.me(x);round(x,B('d'),beam);eq(x.lost,0,'the step');round(x,B('g'),beam);let free=x.lost===0?1:0;for(let i=0;i<3;i++){round(x,'charge',beam);if(!x.lost)free++;}ok(free>=2&&free<=3,'every other round '+free);round(x,'charge',beam);ok(x.lost>0);I.plan(x);const hp=x.p.hp;ok(btn(x,'u'));CF.press(x,B('u'),1);ok(x.p.hp>hp&&!btn(x,'u'),'it never happened, once');
 S().ot.p=0;const up=()=>{const q=duel();round(q,'charge','guard');ok(q.e.guard>0);return round(q,B('a')).did;},g=avg(up);S().ot.p=1;ok(g>avg(up)*1.2,'through the guard');
 life({age:25,e:'nichirin',l:4,p:0});x=duel();round(x,B('a'));const b1=x.did;const L=[];for(let i=0;i<3;i++){round(x,'charge');L.push(x.did);}ok(L[0]>0&&L[1]>L[0]&&L[2]===0,'burns, hotter, then out '+L);round(x,B('d'),beam);eq(x.lost,0);x=duel();x.e.shield=5e5;round(x,B('g'),'guard');ok(x.e.hp<1e6&&x.e.shield===5e5,'through a shield');S().ot.p=1;x=duel();x.p.hp=5e5;round(x,B('a'));ok(x.p.hp>5e5);
 life({age:25,e:'kokugan',l:4,p:0});x=duel();st=GE.me(x);eq(st.kept,0);round(x,B('g'),beam);eq(x.lost,0,'caught');eq(st.kept,1);x.plan=null;I.plan(x);ok(/back/.test(btn(x,'g').t));const one=x.e.hp;round(x,B('g'));ok(one-x.e.hp>0&&st.kept===0);x=duel();round(x,B('g'),fist);ok(x.lost>0&&GE.me(x).kept===0,'you can’t catch a fist');S().ot.p=1;eq(GE.me(duel()).kept,2,'put by');S().ot.p=0;ok(avg(()=>{const q=duel();round(q,B('d'));return round(q,B('a')).did;},30)>avg(()=>round(duel(),B('a')).did,30)*1.15,'from below');
 life({age:25,e:'tengoku',l:4,p:0});ok(avg(()=>round(duel(),B('a'),beam).lost,150)<avg(()=>round(duel(),'charge',beam).lost,150)*.85,'heavy arms');x=duel();round(x,B('g'),beam);eq(x.lost,0);round(x,'charge',beam);eq(x.lost,0,'two rounds in the well');round(x,'charge',beam);ok(x.lost>0,'and out');x=duel({hard:true});round(x,B('g'),beam);round(x,'charge',beam);ok(x.lost>0,'a boss gets out sooner');
 life({age:25,e:'kagan',l:4,p:0});x=duel();x.p.hp=5e5;round(x,'charge');const h0=x.p.hp;S().ot.p=1;x=duel();x.p.hp=5e5;round(x,'charge');ok(h0>x.p.hp&&x.p.hp>5e5,'the garden heals twice');let dz=0;for(let i=0;i<60;i++){x=round(duel(),B('a'));if(GE.me(x).doze||/nodded/.test(x.txt))dz++;}ok(dz>10&&dz<45,'sleepy '+dz);}

{ // the two from the story
 life({age:25,e:'jogan',l:4,p:0});const M0=c.Math.random;let x=duel(),st=GE.me(x);const L=[0,1,2,3].map(n=>avg(()=>{const q=duel();GE.me(q).pt=n;return round(q,B('a')).did;},60));ok(L[1]>L[0]&&L[2]>L[1]&&L[3]>L[2],'easier each time '+L);round(x,B('a'));eq(st.pt,1);
 x=round(duel(),B('d'),beam);eq(x.lost,0);ok(x.did>0,'the gate gives it back');x=round(duel(),B('d'),'guard');eq(x.did,0,'nothing went in');S().ot.p=1;x=round(duel(),B('d'),beam);eq(x.did,0);
 x=duel();x.keep=1;for(let i=0;i<3;i++)round(x,B('a'));ok(x.e.sts.some(q=>q.k==='seal')&&GE.me(x).pt===0,'the third point');S().ot.p=0;x=duel();x.keep=1;for(let i=0;i<3;i++)round(x,B('a'));ok(!x.e.sts.some(q=>q.k==='seal')&&GE.me(x).pt===3);
 ok(avg(()=>{const q=round(duel(),B('g'),beam);eq(q.lost,0,'falling');return round(q,'charge',beam).lost;})>0,'landed');ok(avg(()=>{const q=duel();q.p.hp=3e5;round(q,'charge',beam);eq(q.lost,0,'it wakes by itself');return round(q,'charge',beam).lost;})>0,'only once');
 life({age:25,e:'senri',l:4,p:1});x=duel();st=GE.me(x);eq(st.watch,0);for(let i=0;i<7;i++)round(x,'charge');eq(st.watch,5,'five at most');const W=[0,5].map(n=>avg(()=>{const q=duel();GE.me(q).watch=n;return round(q,B('a')).did;},40));ok(W[1]>W[0]*1.3,'watching helps '+W);
 let low=0;for(let i=0;i<200;i++)if(/lowers their arm/.test(round(duel(),'charge',beam).txt))low++;ok(low>25&&low<75,'lowers the weapon '+low);low=0;for(let i=0;i<60;i++)if(/lowers their arm/.test(round(duel({},{clan:'clan_otsutsuki'}),'charge',beam).txt))low++;eq(low,0,'doesn’t work on their own');
 S().ot.p=0;eq(GE.me(duel()).watch,4,'watched for weeks');const they=avg(()=>round(duel(),B('d'),beam).lost,40),boss=avg(()=>round(duel({hard:true}),B('d'),beam).lost,40),own=avg(()=>round(duel({},{clan:'clan_otsutsuki'}),B('d'),beam).lost,40);ok(they<boss&&boss<own,'they can’t '+[they,boss,own]);
 ok(avg(()=>{const q=duel();round(q,B('g'),beam);eq(q.lost,0);round(q,'charge',beam);eq(q.lost,0,'two rounds ahead');return round(q,'charge',beam).lost;})>0,'and then it’s over');}
{ // creation: the animal stays, and a jutsu taken apart is gone for good
 life({age:25,e:'sozo',l:4,p:0});let x=duel();x.keep=1;round(x,B('g'));eq(GE.me(x).pets,2);const L=[];for(let i=0;i<4;i++){const h=x.e.hp;round(x,'charge');L.push(h-x.e.hp);}ok(L[0]>0&&L[1]>0&&L[2]>0&&L[3]===0,'four rounds with the first '+L);S().ot.p=1;x=duel();round(x,B('g'));eq(GE.me(x).pets,1);
 const weak=avg(()=>{const q=duel();GE.me(q).pet=3;GE.me(q).pets=1;return round(q,'charge',beam).lost;},60),bare=avg(()=>round(duel(),'charge',beam).lost,60);ok(weak<bare*.95,'it gets in the way '+weak+'/'+bare);
 x=duel();eq(x.e.moves.length,2);round(x,B('d'),beam);ok(/comes apart/.test(x.txt)&&/nothing left/i.test(x.txt));ok(!x.e.moves.some(q=>q.id===beam.id)&&x.e.moves.length===1,'the jutsu’s gone');for(let i=0;i<4;i++)round(x,'charge','guard');round(x,B('d'),fist);eq(x.e.moves.length,1,'the last one stays');S().ot.p=0;x=duel();round(x,B('d'),beam);eq(x.e.moves.length,2,'only the unmaker');x=duel();round(x,B('d'),'basic');ok(!/comes apart/.test(x.txt));}
{ // small scenes of the eyes that have them: each once, three years apart, nothing said too early, and no wooing
 for(const e of Object.keys(GE.TALES))for(const v of ['village_none','village_suna']){const s=life({v,e,l:3,seed:77});s.ot.s=1;tap(true);const at=[];for(s.age=7;s.age<70;s.age++){const n=(s.ot.n||[]).length;s.__y=s.age;ev('S').by=s.by;GE.tale();if((s.ot.n||[]).length>n)at.push(s.age);}
   eq(s.ot.n.length,GE.TALES[e].length,e+' '+s.ot.n);eq(new Set(s.ot.n).size,s.ot.n.length);at.forEach((a,i)=>ok(!i||a-at[i-1]>=3));const t=seen.map(words).join('\n');ok(!/\{\w+\}|undefined|NaN/.test(t));if(v!=='village_none')ok(!SECRET.test(t),'a small scene gives it away');ok(!/marry|wedding|kiss|date\b/i.test(t));tap(false);}
 const s=life({e:'senri',l:3});for(s.age=7;s.age<18;s.age++)GE.TALES.senri.filter(q=>/flowers|leek/.test(q.id)).forEach(q=>ok(!q.ok(s),'a child with flowers'));const q=life({e:'jiku',l:4});q.age=30;ok(!GE.tale());}

/* 5. the Shūkon */
{life({age:25,e:'jiku',l:3,h:1});let x=duel();I.plan(x);ok(btn(x,'h')&&!btn(x,'k'));CF.press(x,B('h'),1);const st=GE.me(x);ok(st.e!=='jiku'&&st.lent&&!btn(x,'h'),'once');ok(/borrowed/.test(clean(x)));for(const k of ['a','d','g'])for(const e of GE.IDS){st.e=e;st.cd={};round(x,B(k),beam);clean(x);}
 eq(S().ot.e,'jiku','the lent eye stays');delete S().ot.h;I.plan(x=duel());ok(!btn(x,'h'));
 life({age:25,e:'jiku',l:4,p:0,h:1});x=duel({},{clan:'clan_otsutsuki',tier:'S'});x.keep=1;I.plan(x);ok(btn(x,'k'),'one of your own');const soft=avg(()=>round(duel({},{clan:'clan_otsutsuki'}),'charge',beam).lost,30),hard=avg(()=>round(duel(),'charge',beam).lost,30);ok(soft<hard*.8,'they hold back '+soft+'/'+hard);round(x,B('k'),beam);eq(x.lost,0);ok(x.e.sts.some(q=>q.k==='seal'),'taken back');I.plan(x);ok(!btn(x,'k'));clean(x);I.plan(x=duel());ok(!btn(x,'k'),'from anybody');}

/* 6. after the fight: practice, what the roots drank, the fight that mattered */
{const s=life({age:25,e:'shinju',l:3});let x=duel();round(x,B('a'));x.e.hp=0;x.ratio=1.2;x.over=false;finish(x);if(!x.over){x.over='win';}
 const y=duel();round(y,B('a'));y.ratio=1.2;y.e.hp=1;for(let i=0;i<9&&!y.over;i++)round(y,'basic');ok(y.over,'not over');ok(s.ot.u>=1&&s.ot.w4===1&&s.ot.d>=1,JSON.stringify(s.ot));const a=ev('playerFighter')().maxch;s.ot.d=40;ok(ev('playerFighter')().maxch>a*1.2,'more chakra for good');}

/* 7. reload, broken saves, old lives, heirs */
{const s=life({v:'village_iwa',e:'kokugan',l:4,p:1,h:1});s.ot.f.c=['stone'];const r=JSON.parse(JSON.stringify(s));migrate(r);assert.deepEqual(JSON.parse(JSON.stringify(r.ot)),JSON.parse(JSON.stringify(s.ot)));checks++;
 for(const bad of [5,'x',[],{e:'nope'},{e:'jiku',l:'9',f:7,u:-4,d:1e9},{e:'jiku',l:4,p:'1'}]){const q=JSON.parse(JSON.stringify(s));q.ot=bad;migrate(q);ok(!q.ot||GE.EYES[q.ot.e]&&q.ot.l>=1&&q.ot.l<=4,JSON.stringify(bad));if(q.ot&&q.ot.f)ok(Array.isArray(q.ot.f.c));}
 const o=life({seed:21});delete o.ot;o.age=30;tap(true);answer=()=>1;ageUp();answer=null;ok(o.ot&&o.ot.l===3&&o.ot.b==='sky'&&!o.ot.f&&!o.ot.a,'an old life '+JSON.stringify(o.ot));ok(seen.some(m=>/come from/.test(m.title))&&seen.some(m=>/born with/.test(m.title)));tap(false);
 const p=life({v:'village_konoha',seed:31,h:1});p.age=45;p.rank='jonin';p.ot.b='moon';p.ot.f.t=80;p.kids.push({id:'k1',name:'Mio',sex:'f',age:18,alive:true,stats:JSON.parse(JSON.stringify(p.stats)),blood:{clan_otsutsuki:60},eligible:{clan_otsutsuki:true},destiny:{},traits:[],talents:[],nature:'water',node:'n_k1',rel:80});p.tree.n_k1={id:'n_k1',name:'Mio',clan:'clan_otsutsuki',gen:2,parents:[p.myNode],spouse:null,kids:[],alive:true,age:18};
 ok(ev('continueAs')('k1'),'no heir');const k=S();ok(k!==p&&k.ot&&k.ot.h===1&&k.ot.b==='moon'&&k.ot.a===1&&!k.ot.f,JSON.stringify(k.ot));eq(k.village,'village_konoha','moved away');eq(k.ot.l,3);ok(!GE.secret());}

/* 8. balance: whole fights against an equal, with a simple player */
{const HP=+process.env.HP||1.6,res={};const fight=(e,p,use,seed)=>{c.Math.random=dice(seed);const s=S();s.ot.e=e;s.ot.p=p;s.health=100;s.injuries=[];s.alive=true;c.SL_CLANFIGHT=use;const x=newCombat({kind:'spar0',title:'T',rank:'A',noKS:true,enemy:{name:'Daichi Mori (guard)',tier:'A',lv:54,base:66,techs:[],kg:[]}});x.hard=false;x.ratio=1;x.e.st=Object.assign({},x.p.st);x.e.maxhp=x.e.hp=Math.round(x.p.maxhp*HP);x.e.lv=x.p.lv;x.e.speed=x.p.speed;x.e.dmgK=1;x.e.moves=[M({name:'Beam',fx:[{k:'d',p:420,s:'ninjutsu'}],cost:20,cd:1}),M({name:'Fist',fx:[{k:'d',p:380,s:'taijutsu'}],cost:10,cd:1})];x.spec.lethal=false;CF.begin(x);let n=0;
   while(!x.over&&n++<60){let a='basic';I.plan(x);if(use){const v=CF.rules.otsutsuki.view(x,GE.me(x)).b.filter(b=>!b.off&&!b.free);const P=x.plan,nin=P&&/Beam/.test(P.act),want=e==='kokugan'?(GE.me(x).kept||nin?'g':n%3===2?'d':'a'):n%4===1?'g':n%4===3?'d':'a',b=v.find(q=>q.k===want)||v.find(q=>q.k==='a');if(b)a=B(b.k);}step(x,a);}
   return x.e.hp<=0?1:0;};
 life({age:25,e:'jiku',l:4,p:0});for(const e of GE.IDS){res[e]=[0,1].map(p=>{let w=0;for(let i=0;i<30;i++)w+=fight(e,p,true,i*7+1);return w;}).join('/');}let w0=0;for(let i=0;i<30;i++)w0+=fight('jiku',0,false,i*7+1);console.log('wins of 30 with the eye, path 1/2:',JSON.stringify(res),'without its buttons:',w0);}
console.log('godeyes: '+checks+' checks passed');
