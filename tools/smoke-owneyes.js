// The four pairs of one's own: every power does what its text says, the wish decides the eyes, nothing breaks a fight or a save.
const T=require('./engine-play.js'),path=require('path'),fs=require('fs'),root=path.join(__dirname,'..'),c=T.load(process.argv[2]||path.join(root,'index.html')),G=c.ShinobiLife,ev=c.__ev,M=G.mku;
const fail=m=>{console.error('SMOKE-OWNEYES FAIL: '+m);process.exit(1);},ok=(x,m)=>{if(!x)fail(m);},O=c.OWNEYES;
function life(set,ems){G.newLife({name:'Aoi',clan:'clan_uchiha',village:'village_konoha',sex:'f',by:40});const S=G.state();S.age=30;S.rank='jonin';S.level=60;Object.keys(S.stats).forEach(k=>S.stats[k]=70);S.kg.kg_sharingan={stage:3,mastery:100};S.ey=S.ey||{};S.ey.sock={L:'kg_sharingan',R:'kg_sharingan'};
 if(set){c.SL_FORCE_MKU=set;G.awaken('kg_mangekyo_sharingan','test');c.SL_FORCE_MKU=null;if(ems)S.kg.kg_eternal_mangekyo_sharingan={stage:0,mastery:0};}return S;}
// data
const seen=new Set();
for(const s of ['hollow','floating','lastlove','ancestors']){const st=M.sets[s];ok(st&&M.setIds.includes(s),s+' missing');ok(fs.existsSync(path.join(root,st.img))&&!seen.has(st.img),s+': one pair, one pattern');seen.add(st.img);
 for(const a of [st.L,st.R]){ok(M.ab[a]&&M.ab[a].set===s&&O.DO[M.ab[a].kind],a+' does nothing');ok(ev(`MS_TREE_BY_AB['${a}'].length`)===4,a+' has no tree');}
 ok([st.L,st.R].some(a=>M.ab[a].pw>=2100),s+' has no attack');}
const B=G.combat;function fight(lv,en){en=en||B.genEnemy('A');if(lv)en.lv=lv;const f=B.newCombat({kind:'duel',rank:'A',title:'t',enemy:en,lethal:false});for(const x of [f.p,f.e]){x.maxhp=x.hp=60000;x.ch=x.maxch;x.dodge=-999;x.shield=0;x.skip=0;x.husk=0;x.mku=[];x.who=null;}f.e.refl=0;f.e.phase=0;return f;}
const fire=(f,side)=>{c.__c=f;f.p.cds={};f.p.ch=f.p.maxch;ev(`mkuUseSocket(__c,__c.p,__c.e,'eye:${side}')`);},end=(f,w)=>{c.__c=f;ev(w==='p'?'endTurn(__c,__c.p,__c.e)':'endTurn(__c,__c.e,__c.p)');};
// Hollow Echo
life('hollow');let f=fight();f.e.shield=9e5;fire(f,'L');ok(f.e.hp<60000,'a shield stops the tear');let h=f.e.hp;f.e.dots=[];f.e.regen=0;end(f,'e');end(f,'e');ok(f.e.hp<h&&!f.e.tear,'the tear never bursts again');
f=fight();fire(f,'R');ok(f.p.husk===1,'no copy');c.__c=f;h=f.e.hp;const ph=f.p.hp;ev("dealDamage(__c,__c.e,__c.p,1500,'ninjutsu')");ok(f.p.hp===ph&&f.e.hp<h&&!f.p.husk,'the blow doesn’t come back');ev("dealDamage(__c,__c.e,__c.p,1500,'ninjutsu',true)");ok(f.p.hp<ph,'the copy never ends');
// Floating World
life('floating');const erupt=(ch,hp)=>{let s=0;for(let i=0;i<30;i++){f=fight(50);fire(f,'L');f.e.ch=f.e.maxch*ch;f.e.hp=60000*hp;f.e.regen=0;f.e.dots=[];const a=f.e.hp;end(f,'e');end(f,'e');ok(!f.e.ember,'the tomoe never erupts');s+=a-f.e.hp;}return s;};
const calm=erupt(.1,1),wild=erupt(1,.4);ok(wild>calm*1.3,'the flame doesn’t feed: '+calm+' → '+wild);
f=fight(50);const mv=f.e.moves.length;fire(f,'R');ok(mv&&!f.e.moves.some(m=>m.id.startsWith('t:')),'Ukiyo leaves jutsu');
// worldOpponent caps generated A ranks at 60. Set the test fighter's level after generation
// and give it three known jutsu so forgetting all three can't pass as forgetting two.
f=fight(90);f.e.lv=90;
f.e.moves=[200,600,400].map(p=>({id:'t:'+p,name:String(p),fx:[{k:'d',p,s:'ninjutsu'}],cost:1}));
fire(f,'R');ok(f.e.moves.length===1&&f.e.moves[0].id==='t:200','a legend should keep the weakest jutsu');
f.e.moves=[{id:'t:x',name:'x',fx:[],cost:1}];fire(f,'R');ok(f.e.moves.length===1,'Ukiyo works twice');
// Love's Last Wound
life('lastlove');f=fight(50);fire(f,'L');ok(f.e.lastday,'no wound');f.e.regen=0;f.e.dots=[];h=f.e.hp;for(let i=0;i<6;i++)end(f,'e');const bled=(h-f.e.hp)/60000;ok(bled>.35&&bled<.75&&!f.e.lastday,'it bleeds '+bled);
f=fight(50);fire(f,'L');f.e.moves=[{id:'t:tq_x',tid:'tq_x',name:'Mend',cat:'hea',rank:'B',cost:1,cd:1,fx:[{k:'h',v:10}]}];c.__c=f;ev("doAction(__c,__c.e,__c.p,'t:tq_x')");ok(!f.e.lastday,'healing doesn’t close it');
f=fight(50);f.e.who='char_tsunade_senju';f.e.who=ev("Object.keys(TL).find(k=>TL[k][1]===999)");fire(f,'L');ok(!f.e.lastday&&f.e.mods.some(m=>m.k==='atk'&&m.v<0),'fate doesn’t count');
f=fight(50);fire(f,'R');h=f.e.hp;const p0=f.p.hp;c.__c=f;ev("doAction(__c,__c.e,__c.p,'basic')");ok(f.e.hp<h&&f.p.hp===p0&&f.e.hate===1,'alone, nobody is struck');
f=fight(50);fire(f,'R');const ally=fight(50).e;Object.defineProperty(f,'mates',{value:()=>[ally]});h=f.e.hp;c.__c=f;ev("doAction(__c,__c.e,__c.p,'basic')");ok(ally.hp<60000&&f.e.hp===h,'the ally isn’t struck');
f=fight(50);f.e.hp=3;fire(f,'R');f.e.hp=3;c.__c=f;ev("doAction(__c,__c.e,__c.p,'basic')");ok(f.e.hp>0,'Aizōgan makes somebody die by their own hand');
// Ancestors' Gaze
const mem=dead=>{let s=0;for(let i=0;i<12;i++){const S=life('ancestors');S.family=Array.from({length:10},(_,j)=>({id:'k'+j,name:'Ren '+j,role:'Uncle',alive:!dead,age:50,rel:50}));f=fight(50);f.e.dots=[];fire(f,'R');s+=60000-f.e.hp;}return s;};
const some=mem(0),all=mem(1);ok(all>some*1.5,'the dead don’t count: '+some+' → '+all);
life('ancestors');f=fight(50);f.e.phase=1;f.e.husk=2;fire(f,'L');ok(!f.e.phase&&!f.e.husk&&f.p.anc,'tricks stay');c.__c=f;f.p.ctlImm=0;for(let i=0;i<30;i++)ev("applyStatus(__c,__c.e,__c.p,{s:'hypnotised',c:1,t:2})");ok(!f.p.skip&&!f.p.sts.length,'genjutsu reaches the dead');
// long random fights: no NaN, always an end; as an enemy's eyes too
for(const s of O.sets)for(const ems of [0,1])for(let i=0;i<14;i++){life(s,ems);const st=M.sets[s],en=B.genEnemy('S');if(i%2)en.mku=[st.L,st.R];const q=B.newCombat({kind:'duel',rank:'S',title:'t',enemy:en,lethal:false});for(let k=0;!q.over&&k<150;k++){const a=k%4===0?'eye:L':k%4===2?'eye:R':'basic';B.step(q,B.legal(q,q.p).some(x=>x.id===a)?a:'basic');for(const x of [q.p,q.e])if(![x.hp,x.ch,x.shield].every(Number.isFinite))fail('NaN with '+s);}ok(q.over,s+': a fight never ends');}
// squad fights: an enemy who hates strikes their own side, and every pair gets through a whole battle
{const F=c.Field,men=(n,v)=>Array.from({length:n},(_,i)=>({gen:1,n:v+i,tier:'B',pl:55,v:v==='Stone'?'village_iwa':'village_konoha'}));
 for(const s of O.sets){life(s);const b=F.create({title:'Hill',rank:'B',v:'village_iwa',us:men(3,'Leaf'),them:men(6,'Stone')}),foe=b.units.filter(u=>u.side===1&&u.active);
  if(s==='lastlove'){const x=foe[0].f,hp=()=>foe.slice(1).reduce((n,u)=>n+u.f.hp,0),a=hp(),m=x.hp;x.hate=1;c.__b=b;c.__x=x;ev("doAction(__b.c,__x,__b.c.p,'basic')");ok(hp()<a&&x.hp===m,'in a squad nobody strikes their own side');}
  const st=M.sets[s];foe.forEach(u=>u.f.mku=[st.L,st.R]);
  let end=0;b.o.onDone=()=>end++;F.auto(b);F.settle(b);ok(end===1,s+': the battle never ends');for(const u of b.units)ok(Number.isFinite(u.f.hp)&&Number.isFinite(u.f.ch),s+': NaN in a battle');}}
// the wish decides; words for everybody
const roles={'Younger brother':'sibling','Older sister':'sibling',Father:'parent',Grandmother:'elder',Son:'child',Wife:'partner'};
for(const r in roles){const S=life(null);S.family=[{id:'q',name:'Ren Uchiha',role:r,alive:false,age:30,rel:80}];const p=O.find('Ren Uchiha');ok(O.group(p.role)===roles[r],r+' → '+O.group(p.role));}
for(const g in O.OPEN)ok(!/undefined|null|NaN/.test(O.OPEN[g]('Ren')),'words for '+g);
{const S=life(null);S.tl=[{a:9,t:'🎏 You and Ren Uchiha caught the big carp.'},{a:20,t:'⚰️ Ren Uchiha died.'}];const m=O.memory('Ren Uchiha');ok(m&&m.a===9&&/carp/.test(m.t),'the memory is the death');}
O.WISH.forEach((w,i)=>{const S=life('itachi');ev("msSyncRanks()");S.lastShock=null;S.mk.ask={who:'Ren Uchiha',why:'',kin:null};S.strain=0;O.settle(i);ok(S.mk.set===w.s&&S.mk.L.ab===M.sets[w.s].L&&!S.mk.ask&&S.strain===8,'wish '+i+' gives '+S.mk.set);ok(!S.learned.st_ms_tsukuyomi_1&&S.learned['st_ms_'+M.sets[w.s].L+'_1'],'old ranks stay');
 const keep=JSON.stringify(S.mk);M.ensure(S);ok(JSON.stringify(S.mk)===keep,'loading changes the eyes');});
{const S=life('sasuke');S.mk.ask={who:'',why:'',kin:null};O.settle(-1);ok(S.mk.set==='sasuke','no wish still changes the eyes');}
console.log('SMOKE-OWNEYES OK: flame '+calm+'→'+wild+', last day '+Math.round(bled*100)+'% , memorial '+some+'→'+all);
