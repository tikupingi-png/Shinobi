// The Gunbai: who may use the fan techniques, what Madara's adds, and what the new ones do.
const T=require('./engine-play.js'),path=require('path'),c=T.load(process.argv[2]||path.join(__dirname,'..','index.html')),G=c.ShinobiLife,ev=c.__ev,B=G.combat;
const ok=(x,m)=>{if(!x){console.error('SMOKE-GUNBAI FAIL: '+m);process.exit(1);}};
const FAN=['st_uchiha_gunbai_guard','st_uchiha_gunbai_flourish','st_tr_uchiha_uchiha_gunbai_sweep','st_uchiha_return','st_gunbai_gust','st_gunbai_answer','st_gunbai_titan'];
function life(know,eyes){c.SL_FORCE_MKU=null;G.newLife({name:'Aoi',clan:'clan_uchiha',village:'village_konoha',sex:'f',by:40});const S=G.state();S.age=30;S.rank='jonin';S.level=80;Object.keys(S.stats).forEach(k=>S.stats[k]=70);S.clanStanding=80;S.kg.kg_sharingan={stage:3,mastery:100};S.ey=S.ey||{};S.ey.sock={L:'kg_sharingan',R:'kg_sharingan'};
 if(eyes){c.SL_FORCE_MKU='madara';G.awaken('kg_mangekyo_sharingan','t');c.SL_FORCE_MKU=null;}ev('S.wn=null;wnS()');(know||[]).forEach(k=>S.learned[k]=1);return S;}
const names=()=>ev('playerFighter().moves.map(m=>m.tid)').filter(t=>c.GUNBAI.techs.indexOf(t)>=0),power=t=>ev(`(playerFighter().moves.find(m=>m.tid==='${t}').fx.find(e=>e.k==='d')||{}).p`);
let S=life();ok(!c.GUNBAI.have()&&!names().length,'a Gunbai for nothing');
S.learned[FAN[0]]=1;ev('wnS()');ok(c.GUNBAI.have(),'an older life loses its fan techniques');ok(S.wn.own.filter(c.GUNBAI.isOne).length===1&&(ev('wnS();wnS()'),S.wn.own.filter(c.GUNBAI.isOne).length===1),'one is not enough');
S=life(FAN.slice(0,6));ev('wnS()');ok(names().length===6,'fan techniques with a plain Gunbai: '+names());const plain=power('tq_uchiha_gunbai_flourish');
S.wn.own=S.wn.own.filter(x=>!c.GUNBAI.isOne(x));ok(!names().length,'fan techniques without a fan');ev('wnS()');ok(!c.GUNBAI.have(),'a sold Gunbai comes back');
S.wn.shop=null;const shop=ev('wnShop()').it;ok(shop.some(c.GUNBAI.isOne),'the smith has no Gunbai');S.ryo=1e6;c.__i=shop.findIndex(c.GUNBAI.isOne);S.wn.own.length=1;ok(ev('wnBuy(__i)')&&c.GUNBAI.have()&&names().length===6,'the bought one is no Gunbai');
ev("wnGiveU('gunbai','x',true);S.wn.eq=S.wn.own.find(x=>x.u==='gunbai').id;wnSync()");ok(c.GUNBAI.madara()&&power('tq_uchiha_gunbai_flourish')===Math.round(plain*1.25),'no boost from Madara’s: '+plain+' → '+power('tq_uchiha_gunbai_flourish'));
for(const r of 'DCBAS')ok(!ev(`techPool('${r}').concat(supPool('${r}'))`).some(t=>/^tq_gunbai/.test(t)),'enemies carry the new ones');
// in a fight
const fight=(know,eyes,mad)=>{S=life(know||FAN,eyes);ev('wnS()');if(mad)ev("wnGiveU('gunbai','x',true);S.wn.eq=S.wn.own.find(x=>x.u==='gunbai').id;wnSync()");const f=B.newCombat({kind:'duel',rank:'A',title:'t',enemy:B.genEnemy('A'),lethal:false});for(const x of [f.p,f.e]){x.maxhp=x.hp=60000;x.ch=x.maxch=9000;x.dodge=-999;x.crit=0;x.shield=0;x.skip=0;x.dots=[];x.sts=[];x.mods=[];x.phase=0;x.refl=0;x.kgs=[];}c.__c=f;return f;};
const act=a=>ev(`doAction(__c,__c.p,__c.e,'t:${a}')`),hit=(t,p)=>ev(`dealDamage(__c,__c.e,__c.p,${p||900},'${t}',true)`);
let f=fight();act('tq_uchiha_return');let hp=f.p.hp,sh=f.p.shield,e=f.e.hp;hit('ninjutsu');ok(f.p.hp===hp&&f.p.shield===sh&&f.e.hp<e,'the jutsu isn’t sent back');
f.e.gbHot=0;e=f.e.hp;hit('ninjutsu');ok(f.e.hp<e,'half a jutsu comes through');ev("doAction(__c,__c.e,__c.p,'charge')");e=f.e.hp;hit('ninjutsu');ok(f.e.hp===e,'the fan swallows every jutsu for ever');
f=fight();act('tq_uchiha_return');e=f.e.hp;f.p.shield=0;hp=f.p.hp;hit('taijutsu');ok(f.p.hp<hp&&f.e.hp===e,'the fan throws a fist back');
f=fight();f.p.shield=0;hp=f.p.hp;hit('taijutsu');const full=hp-f.p.hp;act('tq_gunbai_answer');f.p.shield=0;hp=f.p.hp;e=f.e.hp;hit('taijutsu');ok(hp-f.p.hp<full*.6&&f.e.hp<e,'Return doesn’t hold and answer');e=f.e.hp;hit('taijutsu');ok(f.e.hp===e,'Return answers twice');
act('tq_gunbai_answer');act('tq_uchiha_gunbai_guard');ok(!f.p.gbWait,'the stance outlives the next action');
f=fight();f.p.dots=[{id:'burn',pct:.04,t:3,lab:'burning'},{id:'black_flame',pct:.04,t:3,lab:'black flames'},{id:'poison',pct:.03,t:3,lab:'poisoned'}];f.p.sts=[{id:'confuse',k:'fum',t:3,expo:1.25}];const d=f.e.dodge;f.e.dodge+=15;f.e.mods=[{k:'dodgeTmp',v:15,t:3,n:'Smoke'}];act('tq_gunbai_gust');ok(f.p.dots.map(x=>x.id).join()==='black_flame,poison'&&!f.p.sts.length,'the wind takes the wrong things: '+f.p.dots.map(x=>x.id));ok(!f.e.mods.some(m=>m.k==='dodgeTmp')&&f.e.dodge===d,'the smoke stays');
// Susanoo's swing
ok(!names().includes('tq_gunbai_titan'),'Susanoo swings a plain fan');f=fight(FAN,1,1);const can=()=>B.legal(f,f.p).some(x=>x.id==='t:tq_gunbai_titan');ok(can(),'Susanoo can’t swing Madara’s');f.p.strain=0;f.e.shield=5e4;e=f.e.hp;act('tq_gunbai_titan');ok(f.e.hp<e&&!f.e.shield&&f.p.strain===20,'the great fan: strain '+f.p.strain);f.p.cds={};f.p.strain=100;ok(!can(),'it goes on with ruined eyes');f.p.strain=0;S.mk.R=null;ok(!can(),'one eye is enough');
S=life(FAN.slice(0,6),1);ok(/Madara/.test(ev("nodeBlock(findNode('st_gunbai_titan'))")||''),'the last one can be learned without Madara’s');
for(let i=0;i<40;i++){fight(FAN,i%2,i%4>1);const q=B.newCombat({kind:'duel',rank:'S',title:'t',enemy:B.genEnemy('S'),lethal:false});for(let k=0;!q.over&&k<150;k++){const L=B.legal(q,q.p).map(x=>x.id).filter(x=>c.GUNBAI.techs.indexOf(x.slice(2))>=0);B.step(q,L.length?L[k%L.length]:'basic');for(const x of [q.p,q.e])if(![x.hp,x.ch,x.shield].every(Number.isFinite)||x.hp>1e11)ok(0,'NaN');}ok(q.over,'a fight never ends');}
console.log('SMOKE-GUNBAI OK: flourish '+plain+' → '+Math.round(plain*1.25)+' with Madara’s');
