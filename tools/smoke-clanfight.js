#!/usr/bin/env node
/* Every clan fights by its own rules (src/clanfight.js): node tools/smoke-clanfight.js [index.html]
   Each rule from start to finish, for you and against you, the prices, nothing for anybody else, and a balance run. */
const T=require('./engine-play.js'),assert=require('assert');const c=T.load(process.argv[2]||'index.html'),ev=c.__ev,G=c.ShinobiLife,CF=c.CLANFIGHT,I=c.INTENT;c.SL_DEBUG=true;
const dice=n=>{let a=n|0;return ()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};};
const step=ev('step'),ai=ev('aiPick'),newCombat=ev('newCombat'),auto=ev('autoResolve'),finish=ev('finish'),basePow=ev('basePow'),S=()=>G.state();
const KNOW={sabaku:['puppet_basics','puppet_strings','puppet_squad','puppet_army','sand_coffin','wind_slash'],nara:['shadow_play','shadow_imitation','shadow_neck_bind','shadow_possession_wave','plan_ahead','deer_tonic'],uchiha:['ember_spark','great_fireball','phoenix_sage_fire','dragon_fire','great_fire_annihilation','sharingan_hypnosis'],hyuga:['gf_stance','footwork','chakra_strike','two_palm','air_palm','tenketsu_seal','trigrams_64','rotation'],akimichi:['boulder_roll','partial_expansion','human_boulder','spiked_boulder','giant_roll','padded_guard']};
let checks=0;const ok=(b,m)=>{checks++;assert(b,m);},eq=(a,b,m)=>{checks++;assert.equal(a,b,m);};
function life(clan,lv=50,tomoe=3){c.Math.random=dice(3);G.newLife({name:'Aki',clan:clan==='clanless'?clan:'clan_'+clan,village:'village_konoha',sex:'m',by:40});const s=S();s.age=24;s.rank='jonin';s.level=lv;s.blood={};Object.keys(s.stats).forEach(k=>s.stats[k]=62);
  if(clan==='uchiha'&&tomoe)s.kg.kg_sharingan={stage:tomoe,mastery:50};(KNOW[clan]||[]).forEach(x=>s.learned['st_'+clan+'_'+x]=1);return s;}
const M=o=>Object.assign({id:'t:zz_'+o.name,tid:'zz_'+o.name,rank:'B',cat:'off',cost:1,cd:0,el:null,fx:[{k:'d',p:100,s:'ninjutsu'}]},o);
const beam=M({name:'Beam'}),dart=M({name:'Dart'}),fire=M({name:'Fire',el:'fire'}),wall=M({name:'Wall',cat:'def',fr:'wall',fx:[{k:'s',v:1,t:1}]}),jump=M({name:'Jump',cat:'buf',fr:'move',fx:[{k:'b',st:'speed',v:1,t:3}]}),bind=M({name:'Bind',cat:'deb',fr:'bind',fx:[{k:'t',s:'bound',c:0,t:2}]});
/* a quiet fight: nobody dodges, nobody falls over by accident. o: the enemy and the fight */
function duel(o={},spec={}){c.SL_CLANFIGHT=true;const s=S();s.health=o.health||100;s.strain=o.strain||0;s.injuries=[];s.alive=true;const x=newCombat(Object.assign({kind:'mission',title:'T',rank:'B',noKS:true,enemy:Object.assign({name:'Daichi Mori (guard)',tier:'B',lv:35,base:50,techs:[],kg:[]},o.enemy||{})},spec));
  if(!o.raw)for(const f of [x.p,x.e]){f.maxhp=f.hp=f.start=1e6;f.dodge=-99;f.crit=0;f.regen=0;f.nat=[];f.shield=0;f.ch=f.maxch=1000;f.mods=[];f.paRules=[];f.refl=0;}x.outmatched=false;x.ratio=o.ratio||1;if(o.hard!=null)x.hard=o.hard;x.e.moves=o.moves||[beam];CF.begin(x);return x;}
/* one round: the enemy does what I say */
function round(x,act,foe){const m=typeof foe==='object'?foe:null,a=m?m.id:foe||'guard';if(m&&!x.e.moves.includes(m))x.e.moves.push(m);x.p.skip=x.e.skip=0;x.p.sts=[];x.e.sts=[];x.e.cds={};x.p.cds={};
  x.plan=null;const P=I.plan(x);if(!P.cf&&!(x.keep)){P.act=a;P.kind=P.show=I.kind(x,a);P.name=m?m.name:'';}const n=x.log.length;step(x,act);x.last5=x.log.slice(n).join('\n');return x;}
const me=(x,id)=>CF.find(x,id,'p'),foe=(x,id)=>CF.find(x,id,'e'),view=(x,st)=>CF.rules[st.id].view(x,st),btn=(x,st,k)=>(view(x,st).b||[]).find(b=>b.k===k);
const clean=x=>{const h=CF.html(x);assert(!/undefined|NaN|null|\[object|\{\w\}|\*/.test(h+x.log.join('\n')),h+x.log.slice(-6));(h.match(/<button[^>]*>/g)||[]).forEach(b=>assert(/aria-label="[^"]{5,}"/.test(b),b));return h;};

/* 1. nobody else sees anything, and neither does a fight you don't play */
{for(const cl of ['aburame','senju','clanless']){life(cl);const x=duel();eq(x.cf.length,0,cl);round(x,'basic',beam);eq(CF.html(x),'');}
 life('nara');c.SL_CLANFIGHT=false;let x=newCombat({kind:'mission',title:'T',enemy:{name:'Daichi',tier:'B',lv:35,base:50,techs:[],kg:[]}});CF.begin(x);ok(!x.cf,'headless');I.plan(x);step(x,'basic');ok(!x.cf);
 x=duel();I.plan(x);auto(x);ok(x.over&&!x.log.some(l=>/shadow (creeps|slides)|Caught/.test(l)),'auto-resolve plays by the rules');
 x=duel();x.outmatched=true;eq(CF.html(x),'','outmatched');
 life('nara').learned={};eq(duel().cf.length,0,'a Nara without a shadow jutsu');
 life('hyuga').learned={};eq(duel().cf.length,0,'a Hyūga who hasn’t learnt to touch');life('hyuga').blind=true;eq(duel().cf.length,0,'points that nobody sees');
 life('uchiha',50,0);eq(duel().cf.length,0,'no Sharingan');life('uchiha').blind=true;eq(duel().cf.length,0,'blind');}

/* 2. Nara, yours */
{life('nara');let x=duel(),st=me(x,'nara');eq(st.d,4);ok(st.intro&&/cf-x/.test((I.plan(x),clean(x))),'the first explanation');
 for(let i=3;i>=1;i--){round(x,'basic');eq(st.d,i,'one step a round');clean(x);}ok(!/cf-x/.test(CF.html(x)));round(x,'basic');eq(st.held,2,'caught');
 ok(!duel().cf[0].intro,'explained twice');
 // everything that moves it
 x=duel();st=me(x,'nara');round(x,'cf:nara:p:run');eq(st.d,2,'it runs');round(x,'basic',fire);eq(st.d,3,'light');round(x,'basic',jump);eq(st.d,4,'moving away');round(x,'cf:nara:p:run',M({name:'Lit',el:'lightning'}));eq(st.d,4,'running against the light');
 x.p.moves.push(bind);round(x,bind.id,'charge');eq(st.d,2,'the right bind');x.p.maxhp=x.p.hp=2000;round(x,'basic',M({name:'Hammer',fx:[{k:'d',p:900,s:'ninjutsu'}]}));ok(x.over||st.d===3,'a hard hit '+st.d);
 // hold, turn, neck, let go
 const caught=(o)=>{const y=duel(o);me(y,'nara').d=1;round(y,'basic');ok(me(y,'nara').held>0);return y;};
 x=caught();st=me(x,'nara');x.plan=null;I.plan(x);clean(x);let ch=x.p.ch,hp=x.p.hp;round(x,'cf:nara:p:hold',beam);ok(x.p.ch<ch,'holding is free');eq(x.p.hp,hp,'held, and still hits');eq(st.held,1);eq(x.frOp,x.turn,'no opening');
 hp=x.p.hp;let eh=x.e.hp;ch=x.e.ch;round(x,'cf:nara:p:turn',beam);const self=eh-x.e.hp;ok(self>0&&x.p.hp===hp,'turned on them');ok(/Beam goes straight back home/.test(x.last5));eq(st.held,0);eq(st.d,4,'loose again');
 {let mx=0,own=0;for(let i=0;i<60;i++){const a=duel();a.p.guard=0;const h=a.p.hp;round(a,'charge',beam);mx=Math.max(mx,h-a.p.hp);const b=caught(),q=b.e.hp;round(b,'cf:nara:p:turn',beam);own=Math.max(own,q-b.e.hp);}ok(own<=mx*1.35,'more than their own jutsu: '+own+' / '+mx);}
 x=caught();eh=x.e.hp;round(x,'cf:nara:p:turn','charge');ok(x.e.hp<eh&&/hit yourself, very gently/.test(x.last5),'a fist when nothing was planned');
 x=caught();eh=x.e.hp;ok(btn(x,me(x,'nara'),'neck'),'no neck');round(x,'cf:nara:p:neck',beam);ok(eh-x.e.hp>basePow(50)&&/neck/.test(x.last5));
 {const s=S();delete s.learned.st_nara_shadow_neck_bind;delete s.learned.st_nara_shadow_possession_wave;x=caught();ok(!btn(x,me(x,'nara'),'neck'),'the neck without the level');eh=x.e.hp;s.learned.st_nara_shadow_neck_bind=1;x=caught();ok(!btn(x,me(x,'nara'),'neck'),'level one is not enough');}
 x=caught();hp=x.p.hp;round(x,'basic',beam);ok(x.p.hp<hp&&me(x,'nara').held===0&&me(x,'nara').d===4&&/lets go/.test(x.last5),'anything else lets go');
 x=caught();x.p.ch=0;x.plan=null;I.plan(x);ok(btn(x,me(x,'nara'),'hold').off,'holding without chakra');ok(!btn(x,me(x,'nara'),'turn').off);
 x=caught({hard:1});eq(me(x,'nara').held,1,'a strong one tears loose sooner');round(x,'cf:nara:p:hold',beam);eq(me(x,'nara').d,5);
 x=caught({hard:2});eq(me(x,'nara').held,1,'a boss is never immune');}

/* 3. Nara, theirs */
const NARA={name:'Shin Nara (jōnin)',tier:'A',lv:50,clan:'clan_nara'};
{life('senju');eq(duel({enemy:Object.assign({},NARA,{tier:'B'})}).cf.length,0,'a weak one has no rule');eq(duel({enemy:{name:'Shikamaru Nara',cid:'char_shikamaru_nara',tier:'S',lv:60}}).cf.length,foeYear('char_shikamaru_nara'));
 let x=duel({enemy:NARA}),st=foe(x,'nara');eq(st.d,4);for(let i=3;i>=1;i--){round(x,'basic');eq(st.d,i);}ok(view(x,st).hot&&/One step/.test(view(x,st).say),'not shown before it bites');
 x.p.moves.push(fire,jump);round(x,fire.id);eq(st.d,2,'my light');round(x,'it:dod');eq(st.d,3,'a step aside');round(x,jump.id);eq(st.d,4);
 st.d=1;round(x,'basic');eq(st.held,1);clean(x);eq(view(x,st).b.length,2);let eh=x.e.hp;round(x,'basic',beam);eq(x.e.hp,eh,'hits although caught');eq(st.held,0);eq(st.d,4,'only one round');
 let got={};for(let i=0;i<60;i++){x=duel({enemy:NARA});st=foe(x,'nara');st.d=1;round(x,'guard');c.Math.random=dice(i);const hp=x.p.hp;round(x,'cf:nara:e:tear',beam);const free=/You’re loose/.test(x.last5);if(free)eq(x.p.hp,hp,'loose, and still hit');if(free||x.p.hp<hp)got[free]=1;}ok(got.true&&got.false,'tearing always ends the same way');
 st.d=1;round(x,'guard');eh=x.e.hp;const hp=x.p.hp;round(x,'cf:nara:e:both',beam);ok(x.e.hp<eh&&x.p.hp<hp,'both get hurt');
 st.d=1;round(x,'guard');round(x,'hold',beam);eq(x.hold,1,'holding them off still counts');}
function foeYear(id){const a=ev('charAgeIn')(ev('CHAR')[id],ev('curYear')());return a!=null&&a<12?0:1;}

/* 4. Uchiha, yours */
{for(const [t,n] of [[1,2],[2,2],[3,1]]){life('uchiha',50,t);const x=duel(),st=me(x,'uchiha');for(let i=1;i<=n;i++){ok(!btn(x,st,'thru'));round(x,'basic',beam);eq(!!st.k[beam.id].ok,i>=n,t+' tomoe, time '+i);}clean(x);}
 let x=duel(),st=me(x,'uchiha');round(x,'basic',beam);const plan=()=>{x.plan=null;const P=I.plan(x);P.act=beam.id;P.kind=P.show='strike';P.name='Beam';};plan();ok(btn(x,st,'thru')&&!btn(x,st,'thru').off);clean(x);
 let hp=x.p.hp,eh=x.e.hp,sr=x.p.strain;round(x,'cf:uchiha:p:thru',beam);ok(x.p.hp===hp&&x.e.hp<eh,'without a scratch');ok(x.p.strain>sr,'the eyes don’t pay');plan();ok(!btn(x,st,'thru'),'twice');round(x,'basic',beam);ok(!CF.html(x).includes('thru'),'learned a second time');
 round(x,'cf:uchiha:p:thru',beam);ok(x.p.strain===sr+6,'a button that isn’t there');
 x=duel();st=me(x,'uchiha');round(x,'basic',beam);plan();hp=x.p.hp;eh=x.e.hp;const ch=x.p.ch;round(x,'cf:uchiha:p:same',beam);ok(x.p.hp===hp&&x.e.hp===eh,'both cancel');ok(x.p.ch<=ch&&x.p.strain===3&&x.frOp===x.turn);
 // what it can't do
 x=duel({strain:97});round(x,'basic',beam);plan();ok(/eyes can’t/.test(btn(x,me(x,'uchiha'),'thru').off),'tired eyes');round(x,'cf:uchiha:p:thru',beam);ok(x.p.strain<100);
 x=duel();const big=M({name:'Big',rank:'S'});round(x,'basic',big);ok(!me(x,'uchiha').k[big.id].ok);round(x,'basic',big);ok(me(x,'uchiha').k[big.id].ok,'S-rank takes one more look');x.plan=null;Object.assign(I.plan(x),{act:big.id});ok(btn(x,me(x,'uchiha'),'same').off);
 const end=M({name:'End',tid:Object.keys(ev('FIGHT_END'))[0]});x=duel();round(x,'basic',end);ok(!me(x,'uchiha').k[end.id],'fight-ending jutsu stay what they are');
 x=duel();round(x,'basic',wall);ok(!Object.keys(me(x,'uchiha').k).length,'a wall is nothing to dodge');
 x=duel();round(x,'basic',beam);S().blind=true;plan();ok(!sees(x),'blind in the middle of it');round(x,'cf:uchiha:p:thru',beam);ok(!me(x,'uchiha').k[beam.id].sp);S().blind=false;
 function sees(y){return !btn(y,me(y,'uchiha'),'thru').off;}
 // somebody clever leaves it alone, somebody simple doesn't
 const avoid=(o,lv)=>{let n=0;for(let i=0;i<200;i++){const y=duel(Object.assign({moves:[beam,dart]},o));y.e.lv=lv;y.e.moves=[beam,dart];const s=me(y,'uchiha');s.k[beam.id]={n:1,ok:1,t:'Beam'};c.Math.random=dice(i);y.plan=null;const P=I.plan(y);if(P.act===beam.id)n++;}return n;};
 const weak=avoid({},30),strong=avoid({hard:2},60);ok(strong<weak*.5,'the clever ones walk into it: '+strong+' / '+weak);
 // the permanent copying of jutsu is left alone
 const L=JSON.stringify(S().learned);x=duel();round(x,'basic',beam);round(x,'cf:uchiha:p:same',beam);eq(JSON.stringify(S().learned),L);}

/* 5. Uchiha, theirs */
const UCHI={name:'Ren Uchiha (jōnin)',tier:'A',lv:50,clan:'clan_uchiha',kg:['kg_sharingan']};
{life('senju');eq(duel({enemy:Object.assign({},UCHI,{kg:[]})}).cf.length,0,'no eyes, no rule');let x=duel({enemy:UCHI,hard:0}),st=foe(x,'uchiha');eq(st.left,2);x.p.moves.push(beam,dart);const mark=()=>CF.rules.uchiha.mark(x,st,beam);
 round(x,beam.id);ok(!mark());round(x,beam.id);ok(mark(),'not shown before it bites');clean(x);let eh=x.e.hp;round(x,dart.id);ok(x.e.hp<eh,'another one works');eh=x.e.hp;const hp=x.p.hp;round(x,beam.id);ok(x.e.hp===eh&&x.p.hp<hp,'a known jutsu lands');eq(st.left,1);ok(!mark());eh=x.e.hp;round(x,beam.id);ok(x.e.hp<eh,'once per jutsu');
 round(x,dart.id);round(x,dart.id);eq(st.left,0,'the eyes get tired');clean(x);
 x=duel({enemy:UCHI,hard:0});st=foe(x,'uchiha');x.p.moves.push(beam,M({name:'Hammer',fx:[{k:'d',p:1500,s:'ninjutsu'}]}));round(x,beam.id,'charge');round(x,beam.id,'charge');ok(mark());x.e.maxhp=x.e.hp=4000;round(x,'t:zz_Hammer');ok(x.over||!mark(),'a hard hit makes them forget');}

/* 6. Akimichi, yours */
{let s=life('akimichi');eq(CF.meal(),9);s.health=20;const low=CF.meal();s.health=100;s.level=5;ok(low<9&&CF.meal()<9,'health and level fill the pot');s.level=50;
 let x=duel(),st=me(x,'akimichi');eq(st.b,9);I.plan(x);clean(x);const c0=I.plan(x)&&(x.plan.kind='strike',I.chance(x,'dod'));let eh=x.e.hp;round(x,'cf:akimichi:p:grow');eq(st.b,6);ok(x.e.hp<eh);ok(x.p.mods.some(m=>m.k==='atk'&&m.v===25)&&x.p.mods.some(m=>m.k==='dodge'&&m.v<0),'bigger, and easier to hit');
 x.plan={turn:x.turn,act:'basic',kind:'strike',show:'strike'};ok(I.chance(x,'dod')<c0,'slips away worse');for(let i=0;i<3;i++)round(x,'guard','charge');ok(!x.p.mods.some(m=>m.n==='Grown')&&st.big===0,'stays big');
 eh=x.e.hp;round(x,'cf:akimichi:p:all');eq(st.b,0);const a6=eh-x.e.hp;ok(a6>basePow(50)*1.5);ok(btn(x,st,'grow').off&&btn(x,st,'all').off,'hungry');eh=x.e.hp;round(x,'cf:akimichi:p:all');eq(x.e.hp,eh,'a blow out of nothing');
 // the pills: one after the other, each with its price
 const pills=(list,res,o)=>{const y=duel(o),h=S().health;for(const [k,f] of list){y.p.hp=y.p.maxhp*f;y.plan=null;I.plan(y);const b=btn(y,me(y,'akimichi'),k);ok(b&&b.free&&/then −\d+ kg, −\d+ health/.test(b.s),k+' without its price');clean(y);const t=y.turn;CF.press(y,'cf:akimichi:p:'+k,1);eq(y.turn,t,'a pill takes a round');ok(!btn(y,me(y,'akimichi'),k),'twice');}y.p.start=y.p.hp;finish(y,res);return {y,lost:h-S().health};};
 x=duel();x.p.hp=x.p.maxhp*.6;I.plan(x);ok(!CF.PILL.some(q=>btn(x,me(x,'akimichi'),q.k)),'pills without need');CF.press(x,'cf:akimichi:p:red',1);ok(!me(x,'akimichi').pill.red);
 delete s.cf;let r=pills([['green',.3]],'flee');eq(r.lost,4);eq(s.cf.w,3);ok(/3 kilos/.test(r.y.summary));eq(s.injuries.length,0);
 r=pills([['green',.3],['yellow',.2]],'draw');eq(r.lost,13);eq(s.cf.w,14);s.health=100;const thin=CF.meal();ok(thin<9,'the meals are as big as before');s.age+=3;eq(CF.meal(),9,'the weight never comes back');s.age-=3;
 delete s.cf;r=pills([['green',.3],['yellow',.2],['red',.1]],'flee');ok(s.injuries.length===1&&/hospital/.test(r.y.summary)&&s.injuries[0].kind==='network','the red one is too cheap');eq(s.cf.w,26);
 for(const h of [30,23,22,9,3]){r=pills([['red',.05]],'draw',{health:h});ok(s.alive&&s.health>=Math.min(h,22)&&s.health<=h,'killed by a pill: '+h+' > '+s.health);}
 x=duel({},{spar:true});x.p.hp=1;I.plan(x);ok(!btn(x,me(x,'akimichi'),'green'),'pills in a spar');}

/* 7. Akimichi, theirs */
{life('senju');const AK={name:'Goro Akimichi (jōnin)',tier:'A',lv:50,clan:'clan_akimichi'};let x=duel({enemy:AK}),st=foe(x,'akimichi');eq(st.b,8-(x.hard?0:2));x.e.hp=x.e.maxhp*.7;round(x,'guard');eq(st.next,'grow');ok(/About to grow/.test(view(x,st).say));round(x,'guard',beam);ok(x.e.mods.some(m=>m.n==='Grown'));eq(st.b,3);
 const last=()=>{x=duel({enemy:AK});st=foe(x,'akimichi');x.e.hp=x.e.maxhp*.35;round(x,'guard');eq(st.next,'all');x.keep=1;x.plan=null;I.plan(x);ok(x.plan.cf==='all'&&/deep breath/.test(I.text(x).t)&&view(x,st).hot,'the big one comes without a warning');clean(x);};
 const take=a=>{last();const h=x.p.hp;round(x,a);return h-x.p.hp;};const full=take('basic'),grd=take('guard');ok(full>0&&grd<full*.6,'a guard helps: '+grd+' of '+full);eq(st.b,0);ok(st.next!=='all');
 let way={};for(let i=0;i<40;i++){last();c.Math.random=dice(i);const h=x.p.hp,a=i%2?'it:int':'it:dod';round(x,a);if(x.p.hp===h){way[a]=1;eq(st.b,0,'the rice comes back');}}ok(way['it:int']&&way['it:dod'],'no way out: '+Object.keys(way));}

/* 7b. Hyūga, yours and theirs */
{life('hyuga');let x=duel(),st=me(x,'hyuga');ok(st&&st.n===0&&btn(x,st,'arm').off,'an arm for nothing');round(x,'basic',beam);eq(st.n,1,'a touch closes two points');clean(x);ok(x.e.mods.some(m=>m.n==='Closed points'&&m.v<0));
 round(x,'cf:hyuga:p:two',beam);eq(st.n,3);eq(x.e.mods.filter(m=>m.n==='Closed points').length,1);round(x,'cf:hyuga:p:two','guard');eq(st.n,4,'they breathe, and one opens');let h=x.p.hp;round(x,'cf:hyuga:p:arm',beam);eq(x.p.hp,h,'the arm still works');eq(st.n,2);
 const all=o=>{const y=duel(o);me(y,'hyuga').n=6;y.plan=null;I.plan(y);return y;};x=all();st=me(x,'hyuga');clean(x);ok(btn(x,st,'palms')&&!btn(x,st,'two'),'no sixty-four palms');let eh=x.e.hp,ch=x.e.ch;round(x,'cf:hyuga:p:palms',beam);ok(eh-x.e.hp>basePow(50)*1.5&&x.e.ch<ch-300&&st.n===2,'sixty-four: '+(eh-x.e.hp)+', '+st.n);eh=x.e.hp;round(x,'cf:hyuga:p:palms',beam);eq(x.e.hp,eh,'twice');
 x=all({hard:2});me(x,'hyuga').n=3;ok(/from 16/.test(btn(x,me(x,'hyuga'),'arm').off),'a boss needs more');delete S().learned.st_hyuga_trigrams_64;x=all();ok(!btn(x,me(x,'hyuga'),'palms'),'palms that nobody taught you');
 x=duel();st=me(x,'hyuga');st.n=3;x.p.maxhp=x.p.hp=2000;round(x,'charge',M({name:'Hammer',fx:[{k:'d',p:900,s:'ninjutsu'}]}));ok(x.over||st.n===2,'a hard hit opens one');
 life('senju');const HY={name:'Kō Hyūga (jōnin)',tier:'A',lv:50,clan:'clan_hyuga'};x=duel({enemy:HY});st=foe(x,'hyuga');round(x,'basic',beam);eq(st.n,1,'theirs');clean(x);round(x,'charge',beam);eq(st.n,0,'breathing opens them');
 st.n=5;round(x,'basic',beam);eq(st.next,'palms');x.keep=1;x.plan=null;I.plan(x);ok(x.plan.cf==='palms'&&/sixty-four palms/.test(I.text(x).d)&&view(x,st).hot,'without a warning');clean(x);ch=x.p.ch;CF.press(x,'cf:hyuga:e:open',1);ok(st.n===4&&!st.next&&x.p.ch<ch,'pushed open');ok(btn(x,st,'open').off,'twice a round');
 const last=()=>{x=duel({enemy:HY});st=foe(x,'hyuga');st.n=6;st.next='palms';x.keep=1;x.plan=null;I.plan(x);};const take=a=>{last();const h0=x.p.hp;round(x,a);return h0-x.p.hp;};const full=take('basic'),g=take('guard');ok(full>0&&g<full*.6,'a guard helps: '+g+' of '+full);eq(st.n,2);
 let way={};for(let i=0;i<40;i++){last();c.Math.random=dice(i);const h0=x.p.hp,a=i%2?'it:int':'it:dod';round(x,a);if(x.p.hp===h0){way[a]=1;ok(!st.next);}}ok(way['it:int']&&way['it:dod'],'no way out: '+Object.keys(way));}

/* 7c. puppets: yours, and theirs */
{life('sabaku');let x=duel(),st=me(x,'sabaku');ok(st&&st.h===5,'no puppet');let h=x.e.hp;round(x,'guard',beam);ok(x.e.hp<h,'it strikes while you guard');clean(x);eq(st.h,5);h=x.turn;CF.press(x,'cf:sabaku:p:wall',1);eq(x.turn,h,'an order takes no time');eq(st.o,'wall');
 const hit=o=>{let m=0;for(let i=0;i<20;i++){const y=duel();me(y,'sabaku').o=o;const q=y.p.hp;round(y,'charge',beam);m+=q-y.p.hp;}return m;};const a=hit('claw'),b=hit('wall');ok(b<a*.7,'it stands in front: '+b+' of '+a);
 round(x,'charge',beam);eq(st.h,4,'wood splinters');st.o='claw';round(x,'charge',fire);eq(st.h,3,'wood burns');h=x.p.hp;let eh=x.e.hp;round(x,'cf:sabaku:p:trick',beam);ok(x.p.hp===h&&eh-x.e.hp>basePow(50)&&st.h===1&&st.tr,'they hit the puppet');ok(!btn(x,st,'trick')&&btn(x,st,'mend'),'twice');round(x,'charge',fire);eq(st.h,0);eh=x.e.hp;round(x,'charge',beam);eq(x.e.hp,eh,'a heap of wood doesn’t strike');clean(x);round(x,'cf:sabaku:p:mend',beam);eq(st.h,3);
 life('sabaku').learned={};eq(duel().cf.length,0,'a Sabaku without a puppet');
 life('senju');for(const id of ['char_chiyo','char_sasori'])ok(foe(duel({enemy:{name:'X',tier:'S',lv:50,id,cid:id}}),'chikamatsu'),id+' without a puppet');ok(!duel({enemy:{name:'X',tier:'S',lv:50,cid:'char_temari_kazekage'}}).cf.length,'Temari has a fan');
 const PU={name:'Ren Chikamatsu (jōnin)',tier:'A',lv:50,clan:'clan_chikamatsu'};x=duel({enemy:PU});st=foe(x,'chikamatsu');const n0=st.h;h=x.p.hp;round(x,'basic','guard');ok(x.p.hp<h,'theirs strikes as well');clean(x);round(x,'cf:chikamatsu:e:cut','guard');eq(st.h,n0-2);x.p.moves.push(fire);round(x,fire.id,'guard');ok(st.h<=0&&x.e.mods.some(m=>m.n==='No puppet'),'fire breaks it');clean(x);h=x.p.hp;round(x,'guard','guard');eq(x.p.hp,h,'broken and still strikes');for(let i=0;i<6;i++)round(x,'guard','guard');eq(st.h,2,'the second scroll');
 const box=()=>{x=duel({enemy:PU});st=foe(x,'chikamatsu');st.next='box';x.keep=1;x.plan=null;I.plan(x);};box();ok(x.plan.cf==='box'&&/opens its chest/.test(I.text(x).t)&&view(x,st).hot,'without a warning');clean(x);const take=q=>{box();const g=x.p.hp;round(x,q);return g-x.p.hp;};const full=take('basic'),g=take('guard');ok(full>0&&g<full*.6,'a guard helps');
 let way={};for(let i=0;i<40;i++){box();c.Math.random=dice(i);round(x,i%2?'it:int':'it:dod');if(/snaps shut/.test(x.last5))way[i%2]=1;}ok(way[0]&&way[1],'no way out of the box');box();st.h=2;round(x,'cf:chikamatsu:e:cut');ok(!/smells of oil/.test(x.last5),'broken, and it still closes');}

/* 8. saves */
{const s=life('nara');for(const bad of [undefined,null,7,'x',[],{s:null},{s:4,w:'q'}]){s.cf=bad;const x=duel();ok(x.cf.length===1&&S().cf.s.nara===1,'an odd save');}
 const back=JSON.parse(JSON.stringify(s));assert.deepEqual(back.cf,JSON.parse(JSON.stringify(s.cf)));const x=duel();round(x,'basic',beam);const y=JSON.parse(JSON.stringify(x.cf));assert.deepEqual(y,JSON.parse(JSON.stringify(x.cf)));ok(y.every(q=>q.id&&q.side),'the state is plain data');}

/* 9. balance: the same level, health and blows evened out (once exactly, once with a fifth more health for them), 240 seeds each, every fight from the same life. Whoever uses the rule against whoever has it and ignores it */
{const EVEN={nara:[[1,1],[1.2,1]],uchiha:[[1,1],[1.2,1]],akimichi:[[1,1],[1.2,1]],hyuga:[[1,1],[1.2,1]],sabaku:[[1,1],[1.2,1]]},out=[];
 const smart=(cl,x)=>{const st=me(x,cl),h=k=>(view(x,st).b||[]).find(b=>b.k===k&&!b.off);if(x.p.skip>0)return null;
  if(cl==='nara'){if(st.held){const m=x.e.moves.find(q=>q.id===x.plan.act);return h('neck')?'neck':m&&m.cat==='off'?'turn':h('hold')?'hold':'turn';}return x.plan.show==='guard'||x.p.ch<x.p.maxch*.15?'run':null;}
  if(cl==='uchiha')return h('thru')?'thru':null;
  if(cl==='hyuga')return h('palms')?'palms':h('arm')&&x.plan.show==='heavy'?'arm':h('two')?'two':null;
  if(cl==='sabaku'){const o=x.plan.show==='heavy'&&st.h>2?'wall':'claw';if(st.h&&st.o!==o)CF.press(x,'cf:sabaku:p:'+o,1);return h('trick')&&x.plan.show==='heavy'?'trick':h('mend')&&st.h<=0?'mend':null;}
  const q=(view(x,st).b||[]).find(b=>b.free);if(q)CF.press(x,'cf:akimichi:p:'+q.k,1);return h('all')&&(x.e.hp<x.e.maxhp*.3||st.b<6&&!st.big)?'all':h('grow')&&!st.big?'grow':null;};
 for(const cl of Object.keys(EVEN)){const s=life(cl);s.pa={m:[],p:{}};KNOW[cl].forEach(x=>s.pa.p['tq_'+cl+'_'+x]=8);const L=JSON.stringify(s),N=120,win={on:0,off:0};c.SL_CLANFIGHT=true;
  for(const k of EVEN[cl])for(const mode of ['on','off'])for(let i=0;i<N;i++){c.Math.random=dice(i*7+1);for(const q in s)delete s[q];Object.assign(s,JSON.parse(L));
   const e=ev("genEnemy('A',{generic:1})");e.lv=50;const x=newCombat({kind:'mission',title:'T',rank:'A',noKS:true,enemy:e});x.e.maxhp=x.e.hp=Math.round(x.p.maxhp*k[0]);x.e.dmgK=(x.p.dmgK||1)*k[1];CF.begin(x);let g=0;
   while(!x.over&&g++<80){I.plan(x);const a=mode==='on'&&smart(cl,x);step(x,a?'cf:'+cl+':p:'+a:ai(x,x.p,x.e,false));}if(x.res==='win')win[mode]++;}
  const a=win.off/N/EVEN[cl].length*100,b=win.on/N/EVEN[cl].length*100;out.push(cl+' '+Math.round(a)+'% → '+Math.round(b)+'%');win.d=b-a;win.b=b;EVEN[cl]=win;}
 console.log('ignoring the rule → using it: '+out.join(' · '));for(const cl in EVEN){ok(EVEN[cl].d>=5&&EVEN[cl].d<=20,cl+' is worth '+EVEN[cl].d+' points');ok(EVEN[cl].b<=90,cl+' wins too much');}}
console.log('SMOKE-CLANFIGHT OK, '+checks+' checks');process.exit(0);
