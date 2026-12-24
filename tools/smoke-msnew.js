// Fugaku's, Kagami's and Tajima's Mangekyō: each power does what it says, eyes run in families, the shield saves people, every scene can be read.
const T=require('./engine-play.js'),path=require('path'),fs=require('fs'),root=path.join(__dirname,'..'),c=T.load(process.argv[2]||path.join(root,'index.html')),G=c.ShinobiLife,ev=c.__ev,M=G.mku;
const fail=m=>{console.error('SMOKE-MSNEW FAIL: '+m);process.exit(1);},ok=(x,m)=>{if(!x)fail(m);};
function life(set,by=40){G.newLife({name:'Aoi',clan:'clan_uchiha',village:'village_konoha',sex:'f',by});const S=G.state();S.age=30;S.rank='jonin';S.level=60;Object.keys(S.stats).forEach(k=>S.stats[k]=70);S.kg.kg_sharingan={stage:3,mastery:100};S.ey=S.ey||{};S.ey.sock={L:'kg_sharingan',R:'kg_sharingan'};
 if(set){c.SL_FORCE_MKU=set;G.awaken('kg_mangekyo_sharingan','test');c.SL_FORCE_MKU=null;}return S;}
for(const s of ['fugaku','kagami','tajima']){const st=M.sets[s];ok(M.setIds.includes(s),s+' is in no draw');ok(M.ab[st.L]&&M.ab[st.R],s+' powers');ok(fs.existsSync(path.join(root,st.img)),st.img+' missing');ok(M.ownerSet['char_'+s+'_uchiha']===s,s+' has no owner');}
const B=G.combat;function fight(en){const f=B.newCombat({kind:'duel',rank:'A',title:'t',enemy:en||B.genEnemy('A'),lethal:false});for(const x of [f.p,f.e]){x.maxhp=x.hp=60000;x.ch=x.maxch;x.dodge=-999;x.shield=0;x.skip=0;}return f;}
c.__c=null;const fire=(f,side)=>{c.__c=f;f.p.cds={};f.p.ch=f.p.maxch;ev(`mkuUseSocket(__c,__c.p,__c.e,'eye:${side}')`);},hit=(f,n)=>{c.__c=f;let d=0;for(let i=0;i<n;i++)d+=ev("dealDamage(__c,__c.e,__c.p,1500,'ninjutsu')").dmg||0;return d;};
// Tajima
life('tajima');let f=fight();fire(f,'L');const weak=60000-f.e.hp;f=fight();hit(f,30);f.p.debt=Math.max(f.p.debt,f.p.maxhp*.8);fire(f,'L');const strong=60000-f.e.hp;ok(strong>weak*3,'Blood Debt: '+weak+' → '+strong);ok(!f.p.debt,'the debt stays');
let open=0,shut=0;for(let q=0;q<8;q++){f=fight();open+=hit(f,60);f=fight();fire(f,'R');const one=hit(f,60);shut+=one;if(q===7)shut=[shut,one];}const last=shut[1];shut=shut[0]; // many blows, so that a lucky dodge decides nothing
ok(shut<open*.65&&shut>open*.35,'Father’s Shield: '+open+' → '+shut);ok(f.p.debt>last*1.8,'shielded blows don’t count twice');
// Kagami
life('kagami');f=fight();fire(f,'L');f.e.lastJ={n:'Water Dragon',p:2000,s:'ninjutsu'};let n=0;for(let i=0;i<5;i++){f.p.ch=f.p.maxch;ev("doAction(__c,__c.p,__c.e,'guard')");}n=f.log.filter(l=>/answers with .*Water Dragon/.test(l)).length;ok(n===3||n===2&&f.p.mir===0,'the image struck '+n+' times');
f=fight();Object.assign(f.e,{shield:5000,phase:2,refl:.5});f.e.mods.push({k:'atk',v:40,t:5});fire(f,'R');ok(!f.e.shield&&!f.e.phase&&!f.e.refl&&!f.e.mods.some(m=>m.v>0),'True Face leaves tricks');ok(f.e.mods.some(m=>m.k==='def'&&m.v<0),'no weak side');
// Fugaku
life('fugaku');f=fight();fire(f,'R');let miss=0;const h0=f.e.hp;for(let i=0;i<400;i++){c.__c=f;f.p.hp=f.p.maxhp;f.e.hp=Math.max(f.e.hp,1000);if(ev("dealDamage(__c,__c.e,__c.p,1500,'ninjutsu')").dodged)miss++;}ok(miss>310&&miss<395,'Foresight dodged '+miss+' of 400');ok(f.e.hp<h0,'no counter');for(let i=0;i<4;i++)ev('endTurn(__c,__c.p,__c.e)');ok(f.p.fgs===0,'Foresight never ends');
let man=0,s1=0,bst=0,s2=0;for(let q=0;q<25;q++){f=fight();fire(f,'L');man+=60000-f.e.hp;s1+=f.e.skip;f=fight();f.e.beastK=1;fire(f,'L');bst+=60000-f.e.hp;s2+=f.e.skip;}ok(s2>s1&&bst>man,'a beast isn’t commanded');ok(ev("enemyFighter(bjBeastFoe('kurama'in BJ_D?'kurama':BJ_K[0],0)).beastK")===1,'beasts aren’t recognised');
// long random fights, player and canon owner: no NaN, always an end
for(const [s,cid] of [['fugaku','char_fugaku_uchiha'],['kagami','char_kagami_uchiha'],['tajima','char_tajima_uchiha']])for(let i=0;i<12;i++){life(s);const en=B.genEnemy('S');en.mku=M.canon(cid);const q=B.newCombat({kind:'duel',rank:'S',title:'t',enemy:en,lethal:false});let k=0;for(;!q.over&&k<150;k++){const a=k%4===0?'eye:L':k%4===2?'eye:R':'basic';B.step(q,a);for(const x of [q.p,q.e])if(![x.hp,x.ch].every(Number.isFinite))fail('NaN with '+s);}ok(q.over,s+': a fight never ends');}
// the eyes of the family
const cnt=(rel,ids)=>{let k=0;for(let i=0;i<120;i++){const S=life(null);S.family=rel;S.mk={};ev("mkuRoll('x','y')");if(ids.includes(S.mk.set))k++;S.modalQ=[];}return k;};
const kid=cnt([{id:'a',name:'Fugaku Uchiha',role:'Father',charId:'char_fugaku_uchiha',alive:true,age:40,rel:50}],['fugaku']),none=cnt([],['fugaku']);ok(kid>45&&none<30,'Fugaku’s child: '+kid+'/120, a stranger: '+none+'/120');
// Father's Shield in life
let S=life('tajima');S.family=[{id:'b',name:'Ren',role:'Younger brother',sib:1,alive:true,age:20,rel:60}];S.strain=0;ev('famDeath(S.family[0])');ok(S.family[0].alive&&S.strain===38,'the brother isn’t saved');S.strain=80;ev('famDeath(S.family[0])');ok(S.blind,'saving is free');ev('famDeath(S.family[0])');ok(!S.family[0].alive,'blind eyes still save');
S=life('kagami');S.family=[{id:'b',name:'Ren',role:'Younger brother',sib:1,alive:true,age:20,rel:60}];ev('famDeath(S.family[0])');ok(!S.family[0].alive,'the wrong eye saves');
const sc=ev("ENGINE.get('event','eyelife').data.scenes.map(s=>s.id)");ok(sc.length>=11,'scenes missing: '+sc);
console.log('SMOKE-MSNEW OK: debt '+weak+'→'+strong+', shield '+open+'→'+shut+', foresight '+miss+'/400, father’s eyes '+kid+'/120 (stranger '+none+')');
