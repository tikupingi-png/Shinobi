// Kagutsuchi's tree: who may learn it, what each step does, and that it never costs an eye.
const T=require('./engine-play.js'),path=require('path'),c=T.load(process.argv[2]||path.join(__dirname,'..','index.html')),G=c.ShinobiLife,ev=c.__ev,M=G.mku,N=c.ENTON,B=G.combat;
const ok=(x,m)=>{if(!x){console.error('SMOKE-ENTON FAIL: '+m);process.exit(1);}};
const IDS=N.nodes.map(n=>n.id);
function life(set,clan,ems){G.newLife({name:'Aoi',clan:clan||'clan_uchiha',village:'village_konoha',sex:'f',by:40});const S=G.state();S.age=30;S.rank='jonin';S.level=80;S.clanStanding=80;Object.keys(S.stats).forEach(k=>S.stats[k]=70);S.kg.kg_sharingan={stage:3,mastery:100};S.ey=S.ey||{};S.ey.sock={L:'kg_sharingan',R:'kg_sharingan'};
 if(set){c.SL_FORCE_MKU=set;G.awaken('kg_mangekyo_sharingan','test');c.SL_FORCE_MKU=null;}ev("mtEnsure();mtGet('clan').lv=5");if(ems)S.kg.kg_eternal_mangekyo_sharingan={stage:0,mastery:0};return S;}
const master=(S,m)=>{for(const k of ['L','R','u'])if(S.mk[k])S.mk[k].m=m;},block=id=>ev(`nodeBlock(findNode('${id}'))`),shown=()=>ev("clanNodes(S.clan).filter(n=>n.enton&&nodeVisible(n)).length"),br=()=>!!ev("myBranches().enton");
// who
let S=life(null);ok(!shown()&&!br(),'without a Mangekyō the tree shows');
S=life('shisui');ok(!shown()&&!br()&&block(IDS[0]),'Shisui’s eyes learn black fire');
S=life('itachi');ok(shown()===5&&br(),'Amaterasu doesn’t open the tree');ok(!S.learned[IDS[0]],'Itachi’s pair starts with a step');
S=life('sasuke');ev('msSyncRanks()');ok(S.learned[IDS[0]]&&!S.learned[IDS[1]],'Sasuke’s pair doesn’t start with the first step');
S=life('itachi','clan_nara');S.clan='clan_nara';S.blood={clan_nara:60,clan_uchiha:40};ok(shown()===5&&br()&&ev(`!!findNode('${IDS[0]}')`),'half an Uchiha can’t learn it');S.blood={clan_nara:100};ok(ev("playerClans(S).indexOf('clan_uchiha')")<0&&shown()===5&&br()&&ev(`!!findNode('${IDS[0]}')`),'a transplanted Amaterasu can’t learn it');
// steps in order, by mastery of the eyes
S=life('itachi');master(S,0);ok(ev(`learn('${IDS[0]}')`),'first step: '+block(IDS[0]));ok(!ev(`learn('${IDS[1]}')`)&&/mastery 15/.test(block(IDS[1])),'the wall asks for nothing: '+block(IDS[1]));
master(S,100);ok(/Requires/.test(block(IDS[3])),'steps can be skipped');const before=JSON.stringify([S.mk.L.ab,S.mk.R.ab]);
for(const id of IDS.slice(1))ok(ev(`learn('${id}')`),id+': '+block(id));ok(JSON.stringify([S.mk.L.ab,S.mk.R.ab])===before,'it took an eye');
const know=(set,clan,ems)=>{const S=life(set,clan,ems);master(S,60);IDS.forEach(i=>S.learned[i]=1);return S;};
S=know('itachi');ok(M.eyes().map(e=>e.id).join()==='eye:L,eye:R,eye:sus,eye:e2,eye:e3,eye:e4','powers: '+M.eyes().map(e=>e.id));
S.mk.R=null;ok(!M.eyes().some(e=>/eye:e/.test(e.id)),'black fire without the eye');
ok(!Object.keys(M.ab).some(k=>/^enton/.test(k)),'the forms are in the pool of eye powers');
// in a fight
const fight=()=>{const f=B.newCombat({kind:'duel',rank:'A',title:'t',enemy:B.genEnemy('A'),lethal:false});for(const x of [f.p,f.e]){x.maxhp=x.hp=60000;x.ch=x.maxch;x.dodge=-999;x.shield=0;x.skip=0;x.dots=[];x.regen=0;x.mku=[];}f.e.refl=0;f.e.phase=0;f.p.strain=0;return f;};
const use=(f,a)=>{f.p.cds={};f.p.ch=f.p.maxch;f.p.strain=0;f.e.guard=0;const h=f.e.hp;c.__c=f;ev(`doAction(__c,__c.p,__c.e,'${a}')`);return h-f.e.hp;},hit=f=>{c.__c=f;ev("dealDamage(__c,__c.e,__c.p,900,'taijutsu',true)");},end=(f,w)=>{c.__c=f;ev(`endTurn(__c,__c.${w},__c.${w==='p'?'e':'p'})`);};
const mean=fn=>{let s=0;for(let i=0;i<40;i++)s+=fn();return s/40;};
know('itachi');const cold=mean(()=>use(fight(),'eye:e3')),hot=mean(()=>{const f=fight();use(f,'eye:R');return use(f,'eye:e3');});ok(cold>0&&hot>cold*1.2,'the blade doesn’t care about fire: '+cold+' → '+hot);
let f=fight();f.e.shield=9e5;ok(use(f,'eye:e3')>0&&f.e.shield===9e5,'a shield stops the blade');
f=fight();const thin=use(f,'eye:e4');f=fight();c.__c=f;ev("ENTON.light(__c.e,__c.p,5,1)");const fuel=N.fuel(f.e);ok(use(f,'eye:e4')>fuel&&!f.e.dots.some(d=>d.id==='black_flame'),'the spear leaves the fire');
f=fight();use(f,'eye:e2');ok(f.p.shield>0,'no wall');f.p.shield=0;hit(f);ok(f.e.dots.some(d=>d.id==='black_flame'),'whoever touches the wall doesn’t burn');end(f,'p');end(f,'p');end(f,'p');f.e.dots=[];hit(f);ok(!f.e.dots.length,'the wall never ends');
f=fight();use(f,'eye:sus');ok(f.p.clad&&f.e.dots.some(d=>d.id==='black_flame'),'Susanoo stays cold');
f=fight();f.p.dots=[{id:'black_flame',pct:.1,t:4,lab:'black flames'}];let h=f.p.hp;end(f,'p');ok(!f.p.dots.length&&f.p.hp>=h,'your own eyes can’t put it out');f.p.dots=[{id:'black_flame',pct:.1,t:4,lab:'black flames'}];f.p.ch=0;end(f,'p');ok(f.p.dots.length,'it goes out without chakra');
f=fight();f.e.dots=[{id:'black_flame',pct:.02,t:4,lab:'black flames'}];end(f,'e');ok(f.e.dots.length,'the fire on the enemy goes out');
// everything costs sight, except with eternal eyes
for(const ems of [0,1]){know('itachi',null,ems);for(const a of ['eye:e2','eye:e3','eye:e4','eye:sus']){const q=fight();use(q,a);ok(ems?q.p.strain===0:q.p.strain>=8,a+' costs '+q.p.strain+' strain'+(ems?' with eternal eyes':''));}
 const q=fight();q.p.dots=[{id:'black_flame',pct:.1,t:4,lab:'black flames'}];end(q,'p');ok(q.p.strain===(ems?0:5),'putting it out costs '+q.p.strain);}
{const q=fight();know('itachi');use(q,'eye:R');const fire=q.p.strain;for(const a of ['eye:e2','eye:e3','eye:e4']){const z=fight();use(z,a);ok(z.p.strain>fire,a+' costs no more than Amaterasu: '+z.p.strain+' / '+fire);}}
{const S=know('itachi'),q=fight();use(q,'eye:sus');const on=q.p.strain;delete S.learned.st_enton_giant;const z=fight();use(z,'eye:sus');ok(on===z.p.strain+12,'the fire around Susanoo is free');}
// long fights end, with every pair that can have it
for(const [set,clan,ems] of [['itachi'],['sasuke'],['itachi',null,1],['itachi','clan_nara']])for(let i=0;i<20;i++){know(set,clan,ems);const q=B.newCombat({kind:'duel',rank:'S',title:'t',enemy:B.genEnemy('S'),lethal:false});for(let k=0;!q.over&&k<150;k++){const L=B.legal(q,q.p).map(x=>x.id),e=L.filter(x=>/^eye:/.test(x));B.step(q,e.length?e[k%e.length]:'basic');for(const x of [q.p,q.e])if(![x.hp,x.ch,x.shield].every(Number.isFinite))ok(0,'NaN');}ok(q.over,'a fight never ends');}
console.log('SMOKE-ENTON OK: blade '+Math.round(cold)+' → '+Math.round(hot)+' on fire, spear '+thin+' → '+(thin+Math.round(fuel*1.15)));
