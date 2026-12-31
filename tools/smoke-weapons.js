// v0.5.53 weapons: arsenal, grades, weapon/tool moves in fights, loot. ~1 min.
const fs=require('fs'),path=require('path'),vm=require('vm');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{addEventListener(){},createElement:mkEl,getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(sc[0],ctx);vm.runInContext(sc[1],ctx);
ctx.SL_DEBUG=true;const G=ctx.ShinobiLife,WN=ctx.WN;const fail=m=>{console.error('SMOKE-WEAPONS FAIL: '+m);process.exit(1);};
if(!WN)fail('no WN api');
// 1. graduation gives a starter kit
G.newLife({name:'A',clan:'clan_uchiha',village:'village_konoha',sex:'m',by:40});let S=G.state();
// Inspect the starter kit before automated missions can spend its tools.
S.age=12;S.rank='genin';let w=WN.ensure();
if(!w.own.length||!WN.eq())fail('no starter weapon');if(!(w.tl.shuriken>0))fail('no shuriken');
console.log('starter: '+WN.eq().n+' +'+WN.eq().atk+'% · tools '+JSON.stringify(w.tl)+' carried '+w.ts);
// 2. fighter gets weapon move + tool moves + perks
let it=WN.make('fan',4);WN.gain(it,true);if(WN.eq().id!==it.id)fail('better weapon not equipped');
let f=WN._t.pf();const names=f.moves.map(m=>m.name);
if(!names.some(n=>/Gale Swat/.test(n)))fail('no weapon move: '+names.slice(-4));if(!names.some(n=>/Shuriken Volley/.test(n)))fail('no tool move');if(f.wnNin!==0.08)fail('fan perk missing');
console.log('moves added: '+names.filter(n=>/Gale|Shuriken|Smoke/.test(n)).join(', '));
// 3. enemies never get weapon moves
for(const r of 'DCBAS'){if(WN._t.pool(r).some(id=>/^tq_wn/.test(id)))fail('weapon move in enemy pool '+r);}
// 4. tool use consumes the pouch; with none left the move is not legal
S.wn.tl.shuriken=1;const c={log:[],spec:{}};f=WN._t.pf();const e=WN._t.enemy('C');
WN._t.act(c,f,e,'t:tq_wntl_shuriken');if(S.wn.tl.shuriken!==0)fail('shuriken not consumed');
if(WN._t.legal(c,f).some(x=>x.id==='t:tq_wntl_shuriken'))fail('tool still legal with empty pouch');
// 5. old save with gear.weapon migrates
S.wn=null;S.inv.gear.weapon={n:'Chakra-steel tantō',v:7,r:'B'};w=WN.ensure();if(!WN.eq()||WN.eq().t!=='tanto'||WN.eq().atk!==7)fail('old gear not migrated: '+JSON.stringify(WN.eq()));
// 6. mythical can't be sold; 40 random lives run clean with fights
if(WN.sell(WN.make('katana',4))!==0)fail('mythical sells');
let drops=0,wins=0;for(let i=0;i<40;i++){const D=ctx.SHINOBI_DATA,cl=D.clans[i%D.clans.length];G.newLife({name:'L'+i,clan:cl.id,village:cl.villages[0].id,sex:i%2?'m':'f',by:[10,25,40,45][i%4]});S=G.state();
  for(let y=0;y<30&&S.alive;y++){G.ageUp();}if(S.wn){drops+=S.wn.own.filter(x=>/loot|all-out/.test(x.from)).length;}wins+=S.combats?S.combats.w:0;}
console.log('40 lives: '+wins+' fights won, '+drops+' weapons looted (kept)');
console.log('SMOKE-WEAPONS OK');
// v0.5.55 shop: stock by rank, buy, haggle, order arrives next year
{G.newLife({name:'Sh',clan:'clan_uchiha',village:'village_kiri',sex:'f',by:40});const s=G.state();s.age=20;s.rank='jonin';s.level=40;s.ryo=1e6;const w=WN.ensure();
 const sh=WN.shop();if(sh.it.length!==6)fail('shop stock '+sh.it.length);if(sh.it.some(x=>x.g>2))fail('shop sells Legendary+');if(WN.maxG()!==2)fail('jonin max grade');
 const n0=w.own.length,r0=s.ryo,p=WN.price(sh.it[0]);if(!WN.buy(0))fail('buy failed');if(w.own.length!==n0+1||s.ryo!==r0-p)fail('buy bookkeeping');
 if(!WN.buyTl('bomb')||w.tl.bomb<5)fail('tool buy');const hg=WN.haggle();if(!/off|offended/.test(hg))fail('haggle text');if(!/already/.test(WN.haggle()))fail('haggle twice');
 if(!WN.order('nodachi',2))fail('order');const n1=w.own.length;G.ageUp();if(!w.own.some(x=>/made to order/.test(x.from)))fail('order not delivered '+w.own.map(x=>x.n+':'+x.from));
 s.rank='genin';s.wn.shop=null;if(WN.shop().it.some(x=>x.g>1))fail('genin sees masterwork');console.log('shop OK: '+hg);}
console.log('SMOKE-WEAPONS SHOP OK');
// v0.5.57 mastery + durability
{G.newLife({name:'Ms',clan:'clan_uchiha',village:'village_konoha',sex:'m',by:40});const s=G.state();s.age=20;s.rank='jonin';s.level=40;s.ryo=1e6;const w=WN.ensure();
 const k=WN.make('katana',2);WN.gain(k,true);w.eq=k.id;WN.sync();WN.msAdd('katana',300);if(WN.msLv('katana')!==5)fail('mastery level');
 const f=WN._t.pf();const nm=f.moves.map(m=>m.name);if(!nm.some(n=>/Crescent Moon/.test(n))||!nm.some(n=>/Thousand Cuts/.test(n)))fail('no mastery techniques: '+nm.slice(-5));
 k.dur=0;WN.sync();const f2=WN._t.pf();if(f2.moves.some(m=>/Iaid|Crescent/.test(m.name)))fail('broken weapon still has moves');if(s.inv.gear.weapon.v!==0)fail('broken weapon still gives attack');
 if(!WN.repair(k)||k.dur!==100)fail('repair');
 let d0=k.dur;for(let i=0;i<6;i++){s.health=100;s.alive=true;G.ageUp();}console.log('katana after 6 years: condition '+k.dur+', mastery xp '+w.ms.katana);}
console.log('SMOKE-WEAPONS MASTERY OK');
// v0.5.62 clan / mythical / named weapons
{G.newLife({name:'Uh',clan:'clan_uchiha',village:'village_konoha',sex:'m',by:40});const s=G.state();s.age=30;s.rank='jonin';s.level=50;const w=WN.ensure();
 if(WN.clanTr('clan_uchiha')!=='gunbai'||WN.clanTr('clan_hatake')!=='hakko')fail('clan treasure map');
 const it=WN.giveU('gunbai',{why:'test'},true);if(!it||it.g!==4||WN.eq().u!=='gunbai')fail('gunbai not given/equipped');if(WN.sell(it)!==0)fail('gunbai sells');
 const f=WN._t.pf();if(!f.moves.some(m=>/Uchiwa Reflection/.test(m.name)))fail('no unique move');
 if(WN.giveU('gunbai',{why:'again'},true))fail('mythical given twice');
 // every canon clan (not clanless) has a treasure, Mythical only for one clan per region
 const D=ctx.SHINOBI_DATA;const miss=D.clans.filter(c=>c.id!=='clanless'&&!WN.clanTr(c.id)).map(c=>c.id);if(miss.length)fail('clans without weapon: '+miss);
 const myth=Object.keys(WN.U).filter(k=>WN.U[k].g===4&&WN.U[k].cl).map(k=>WN.U[k].cl);console.log('mythical clans: '+myth.join(', '));
 // clan head gets the treasure
 G.newLife({name:'Hk',clan:'clan_hatake',village:'village_konoha',sex:'m',by:40});const s2=G.state();s2.age=30;s2.rank='jonin';s2.level=50;WN.ensure();
 s2.posts=s2.posts||[];try{G.clan.take();}catch(e){}WN.clanYear();if(!WN.hasU('hakko'))fail('clan head got no treasure');console.log('hatake head has sabre: '+WN.hasU('hakko'));
 // swordsman sync
 s2.sw={have:'kubi',ever:1};WN.swSync();if(!s2.wn.own.some(x=>x.sw==='kubi'&&x.g===4))fail('sword not in arsenal');s2.sw.have=null;WN.swSync();if(s2.wn.own.some(x=>x.sw))fail('lost sword still in arsenal');}
console.log('SMOKE-WEAPONS UNIQUE OK');
// chakra metal, tuning, forging
{G.newLife({name:'Fg',clan:'clan_senju',village:'village_konoha',sex:'m',by:40});const s=G.state();s.age=25;s.rank='jonin';s.level=45;s.ryo=1e6;const w=WN.ensure();
 const k=WN.make('katana',2);WN.gain(k,true);w.eq=k.id;WN.sync();WN.cmAdd(10);const a0=k.atk;if(!WN.tune(k,'lightning')||k.nat!=='lightning'||!(k.atk>a0))fail('tune');if(w.cm!==8)fail('tune metal cost');
 const f=WN._t.pf();const mv=f.moves.find(m=>/Iaid/.test(m.name));if(!mv||mv.el!=='lightning'||!mv.fx.some(x=>x.s==='paralysed'))fail('nature move');
 const gs=[0,0,0,0];w.fs=0;for(let i=0;i<8;i++){w.cm=4;const it=WN.forge('nodachi',4,'fire');if(!it)fail('forge failed');gs[it.g]++;w.own=w.own.filter(x=>x!==it);WN.sync();}
 w.fs=100;let leg=0;for(let i=0;i<30;i++){w.cm=4;const it=WN.forge('katana',4,'wind');if(it.g===3)leg++;w.own=w.own.filter(x=>x!==it);}
 console.log('forge grades (skill rising from 0): '+gs.join('/')+' · legendary at skill 100: '+leg+'/30');if(!leg)fail('never forged legendary at skill 100');
 s.rank='genin';w.cm=4;if(WN.forge('katana',1,'fire'))fail('genin can forge');}
console.log('SMOKE-WEAPONS FORGE OK');
// Kage mines + armoury
{G.newLife({name:'Kg',clan:'clan_senju',village:'village_konoha',sex:'m',by:30});const s=G.state();s.age=40;s.rank='kage';s.level=70;s.alive=true;const CV=ctx.CV;CV.power();
 const t=s.cv&&s.cv.tr;if(!t)fail('no treasury');t.g=500000;const p0=CV.power();
 if(!WN.vkAct('mine')||!WN.vkAct('mine'))fail('mine open');const v=WN.vk();if(v.m!==2)fail('mines '+v.m);
 for(let i=0;i<3;i++){s.health=100;s.alive=true;G.ageUp();}if(!(v.cm>=8))fail('mines produced only '+v.cm);
 if(!WN.vkAct('arm'))fail('arm 1');if(!(CV.power()>p0))fail('armoury did not raise power '+p0+' -> '+CV.power());
 const c0=s.wn.cm||0;WN.vkAct('take');if((s.wn.cm||0)!==c0+2)fail('take metal');
 const why=ctx.ShinobiLife.warplay.why('village_iwa','village_konoha');console.log('mines '+v.m+', metal '+v.cm+', armoury '+v.arm+', power '+p0+' → '+CV.power()+', sample war reason: '+why);
 const h=ctx.WN._t.trh?ctx.WN._t.trh():'';}
console.log('SMOKE-WEAPONS KAGE OK');
// one system with the Seven Swords + Mythical abilities
{G.newLife({name:'Sw',clan:'clan_hozuki',village:'village_kiri',sex:'m',by:40});const s=G.state();s.age=25;s.rank='jonin';s.level=50;const w=WN.ensure();
 const SW=ctx.ShinobiLife.swords;SW.gain('same','trial','test');if(!w.own.some(x=>x.sw==='same'))fail('swGain not synced');const it=w.own.find(x=>x.sw==='same');if(WN.eq().id!==it.id)fail('sword not in hand');
 let f=WN._t.pf();if(f.wnAb!=='sw_same')fail('no Samehada ability');if(f.moves.some(m=>/^tq_wn_/.test(m.tid||'')))fail('sword has a generic move');
 const e=WN._t.enemy('B');e.ch=e.maxch;const ch0=e.ch;const c={log:[],spec:{}};let hit=0;for(let i=0;i<10;i++){const r=ctx.WN._t.dd(c,f,e,300,'taijutsu');if(!r.dodged)hit++;}
 if(hit&&!(e.ch<ch0))fail('Samehada did not eat chakra');
 const k=WN.make('katana',1);w.own.push(k);w.eq=k.id;WN.sync();f=WN._t.pf();
 const swMoves=WN._t.legal({log:[]},f).filter(x=>/tq_sw_/.test(x.id||''));if(swMoves.length)fail('sword techniques usable without the sword in hand');
 SW.lose('Rival','test');if(w.own.some(x=>x.sw))fail('swLose not synced');
 const nAb=Object.keys(WN.U).filter(k=>WN.U[k].g===4&&!WN.AB[k]);if(nAb.length)fail('mythical without ability: '+nAb);console.log('Samehada drained '+(ch0-e.ch)+' chakra in '+hit+' hits');}
console.log('SMOKE-WEAPONS SWORDS OK');
// part 7: history, loss and recovery, gifts, heirlooms
{G.newLife({name:'Hs',clan:'clan_senju',village:'village_konoha',sex:'m',by:30});const s=G.state();s.age=30;s.rank='jonin';s.level=50;const w=WN.ensure();
 if(WN.namedFoe('Rogue genin')||WN.namedFoe('Tough Assassin')||!WN.namedFoe('Kakuzu'))fail('named foe check');
 const it=WN.make('katana',3);WN.gain(it,true);w.eq=it.id;WN.sync();for(let i=0;i<5;i++){s.health=100;s.alive=true;G.ageUp();}console.log('katana after 5 years: '+(it.b||0)+' battles, '+(it.k||0)+' kills');
 WN.lose(it,'Kisame-ish thief','A','stolen');if(w.own.includes(it)||!w.lost.length)fail('lose');
 const p=WN.giftTargets();const g=WN.make('tanto',1);w.own.push(g);if(p.length){if(!WN.gift(g,p[0])||w.own.includes(g))fail('gift');console.log('gave tantō to '+p[0].n+' ('+p[0].role+')');}
 // heirloom: kid inherits
 G.fam.forceMarry();const k=G.fam.birth();k.age=14;const kg=WN.make('fan',2);w.own.push(kg);WN.gift(kg,{n:k.name,role:'child',o:k,kind:'k'});
 const leg=WN.make('nodachi',3);w.own.push(leg);G.continueAs(k.id);const N=G.state();const own=(N.wn&&N.wn.own)||[];
 if(!own.some(x=>x.t==='fan'&&x.g===2)||!own.some(x=>x.t==='nodachi'&&x.g===3))fail('heirlooms not carried: '+own.map(x=>x.n));console.log('heirlooms: '+own.filter(x=>(x.h||[]).some(h=>/Heirloom/.test(h.t))).map(x=>x.n).join(', '));}
console.log('SMOKE-WEAPONS STORY OK');
