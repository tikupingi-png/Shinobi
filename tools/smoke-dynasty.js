// dynasty.js smoke (v0.5.142+): eye inheritance log, eye bonding, mixing chart, mutations, dynasty, spirits, heirlooms, grandkids. ~20 s
const fs=require('fs'),path=require('path'),vm=require('vm');const APP=path.join(__dirname,'..');
let sc=[...fs.readFileSync(path.join(APP,'index.html'),'utf8').matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
sc[1]=sc[1].replace(/boot\(\);\n\}\)\(\);\s*$/,'window.__ev=function(x){return eval(x)};boot();\n})();');
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],addEventListener(){}},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(sc[0],ctx);vm.runInContext(sc[1],ctx);
ctx.EY_DIRECT=true;const G=ctx.ShinobiLife,CB=G.combat,E=ctx.__ev,DY=ctx.DY;const fail=m=>{console.error('SMOKE-DYNASTY FAIL: '+m);process.exit(1);};if(!DY)fail('no DY');
function life(clan,by){G.newLife({name:'Dy',clan:clan||'clan_uchiha',village:'village_konoha',sex:'m',by:by==null?40:by});const S=G.state();S.age=25;S.level=40;S.rank='jonin';S.ryo=99999;return S;}
// 1. eye inheritance log: your awakening is written down and shows on your child's card
{const S=life('clan_uchiha');E("awaken('kg_sharingan','watching a friend fall on the bridge')");const eh=S.dy.eh.kg_sharingan;if(!eh||!eh.length||!/bridge/.test(eh[0].how))fail('awakening not logged');
 G.fam.forceMarry();S.partner.blood={clan_uchiha:100};const k=G.fam.birth();k.destiny.kg_sharingan=k.destiny.kg_sharingan||{per:0.2,cond:[]};
 const h=DY.famHTML();if(!/Eye inheritance/.test(h)||!/bridge/.test(h))fail('kid card has no eye log');console.log('eye log on kid card: OK');
 // the heir carries the record, and their own awakening is added after it
 k.age=14;E("continueAs('"+k.id+"')");const N=G.state();if(N===S)fail('continueAs');if(!N.dy||!N.dy.eh.kg_sharingan||N.dy.eh.kg_sharingan.length<1)fail('eye log not carried');
 delete N.kg.kg_sharingan;E("awaken('kg_sharingan','a rival’s kunai')");if(N.dy.eh.kg_sharingan.length<2)fail('heir awakening not added');console.log('eye log carried to heir ('+N.dy.eh.kg_sharingan.length+' entries): OK');}
// 2. eye bonding: a transplanted eye bonds over the years, visions at 25/50/75/100
{const S=life('clan_nara');S._eyD={n:'Shisui Uchiha',lv:50,kgs:['kg_sharingan'],cid:null};CB.takeEyes('kg_sharingan','Shisui Uchiha');
 if(!S.kg.kg_sharingan)fail('no transplant');const b=S.dy.eb.kg_sharingan;if(!b||b.d!=='Shisui Uchiha')fail('no bond record: '+JSON.stringify(S.dy.eb));
 const eh=S.dy.eh.kg_sharingan;if(!eh||!eh[0].t)fail('transplant not logged');
 let n=0;for(let y=0;y<16&&b.b<100;y++){DY.bondYear();n++;}if(b.b<100)fail('bond stuck at '+b.b);if(b.v<4)fail('visions '+b.v);
 if(!/Eye bond/.test(DY.bondHTML()))fail('bond card');console.log('eye bond 100 after '+n+' years, '+b.v+' visions: OK');
 // kid of a transplant carrier does not get the transplant in their blood
 G.fam.forceMarry();const k=G.fam.birth();const L=DY.kidEyes(k);if(L.some(x=>/Shisui/.test(x)))fail('transplant shown as inherited');console.log('transplant not inherited: OK');}
// 3. mixing chart: Uchiha x Senju shows Sharingan + Senju bloodlines and the Wood+Sharingan mutation
{const S=life('clan_uchiha');S.age=20;const r=DY.mixCalc({clan_senju:100},['kg_mokuton']);if(!r.kg.length)fail('no KG odds');if(!r.kg.some(x=>x.kg==='kg_sharingan'))fail('no sharingan odds '+JSON.stringify(r.kg));
 if(r.mut.indexOf('verdant')<0)fail('no verdant mutation option');const h=DY.mixHTML('Tsunade',{clan_senju:100},['kg_mokuton']);if(!/Verdant Sharingan/.test(h))fail('chart html');
 const n=DY.mixCalc({clan_nara:100},[]);if(n.mut.length)fail('nara mutation');S.partner=null;const rx=E("rxRomanceHTML(CHAR.char_tsunade_senju)");if(!/data-dymix="x:char_tsunade_senju"/.test(rx))fail('no chart button in Romance');DY.mix('x:char_tsunade_senju');
 let seen=null;const q=E('queueModal');E('(function(f){queueModal=function(m){f(m);};})')(m=>{if(/arranged/i.test(m.title))seen=m;});for(let i=0;i<40&&!seen;i++){S.partner=null;S.age=25;E('clArranged()');}E('(function(f){queueModal=f;})')(q);
 if(!seen||!/Bloodline potential/.test(seen.html||''))fail('arranged marriage has no chart');
 console.log('mixing chart: '+r.kg.map(x=>x.kg.slice(3)+' '+x.p+'%').join(', ')+' · mutations '+r.mut.join(',')+': OK');}
// 4. mutation kids: forced mutation, card chip, heir awakens it and learns the jutsu
{const S=life('clan_uchiha');G.fam.forceMarry();S.partner.blood={clan_senju:100};S.partner.kg=['kg_mokuton'];DY.s().forceMut='verdant';const k=G.fam.birth();
 if(k.mut!=='verdant')fail('no mutation');if(!/Verdant Sharingan/.test(DY.famHTML()))fail('no mutation chip');k.age=9;E("continueAs('"+k.id+"')");const N=G.state();
 if(!N.dy.mut||N.dy.mut.id!=='verdant')fail('mutation not carried');for(let y=0;y<10&&!N.dy.mut.aw;y++){N.age++;DY.mutYear();}if(!N.dy.mut.aw)fail('mutation never woke');
 if(!N.kg.kg_mokuton||!N.kg.kg_sharingan)fail('components not awakened');if(!N.learned.dy_mut_verdant_0)fail('mutation jutsu not learned');
 const f=E('playerFighter()');if(!f.moves.some(m=>/Thousand-Petal/.test(m.name||m.n||'')))fail('mutation move not in fight: '+f.moves.map(m=>m.name||m.n).join(','));
 if(!E("clanNodes(S.clan)").some(n=>n.id==='dy_mut_verdant_1'))fail('mutation branch not in tree');E('skillsTab()');
 N.level=45;for(let y=0;y<10&&!N.learned.dy_mut_verdant_1;y++)DY.mutYear();if(!N.learned.dy_mut_verdant_1)fail('S mutation jutsu');
 const S2=life('clan_uchiha');G.fam.forceMarry();S2.partner.blood={clan_senju:100};let m=0;for(let i=0;i<300;i++){const kk=G.fam.birth();if(kk.mut)m++;}if(!m||m>40)fail('mutation rate '+m);console.log('mutation kid → heir awakened Verdant Sharingan; natural rate '+m+'/300: OK');}
// 5. dynasty screen: three generations, deeds and causes; 6. ancestor spirits once a year
{const S=life('clan_hyuga');S.name='Hiro Hyūga';G.fam.forceMarry();let k=G.fam.birth();k.age=16;S.missions.S=3;S.ks=S.ks||{};S.ks.kills=7;E("die('Killed by Hanzō')");E("continueAs('"+k.id+"')");
 let N=G.state();if(N.dy.line.length!==1||!/Hanzō/.test(N.dy.line[0].c))fail('gen1 record: '+JSON.stringify(N.dy.line));if(!N.dy.line[0].deeds.some(d=>/S-rank/.test(d)))fail('no deeds');
 N.age=30;G.fam.forceMarry();k=G.fam.birth();k.age=12;E("ShinobiLife.child&&0");E("continueAs('"+k.id+"')");N=G.state();if(N.dy.line.length!==2)fail('gen2 record');
 const o=DY.html();if(!/Hiro/.test(o.h)||!/gen 1/.test(o.h)||!/you/.test(o.h))fail('dynasty html');if(!/data-dy="dyn"/.test(DY.famHTML()))fail('no dynasty button');DY.open();
 N.age=25;N.health=30;if(DY.spiritOK())fail('spirit blocked: '+DY.spiritOK());if(!DY.shrine())fail('shrine');if(!DY.spiritOK())fail('shrine twice a year');
 const adv=DY.advice(DY.ancestors()[0]);if(!adv.some(a=>/failing/.test(a)))fail('advice not fitting low health');
 console.log('dynasty: '+N.dy.line.map(r=>r.n+' ('+r.c+')').join(' → ')+'; spirit advice OK: OK');}
// 7. heirloom names: famous owner kills a strong foe → renamed; famous parent → heirloom renamed for the heir
{const S=life('clan_uchiha');S.rank='kage';const W=ctx.WN;W.ensure();const it=W.make(Object.keys(ctx.WN_T||W.T)[0],3,{});W.gain(it,true);E('wnSync()');const eq=E('wnEq()');if(!eq)fail('no equipped weapon');
 E('ksEnsure()');E("ksKill({lethal:true},{en:{name:'Kakuzu',lv:60},vic:'foe'})");if(!eq.nms||!eq.nms.length)fail('not renamed after kill: '+eq.n);const n1=eq.n;E("ksKill({lethal:true},{en:{name:'Hidan',lv:60},vic:'foe'})");if(eq.nms.length!==1)fail('renamed twice by one owner');
 G.fam.forceMarry();const k=G.fam.birth();k.age=16;E("die('Died peacefully of old age')");E("continueAs('"+k.id+"')");const N=G.state();const h=(N.wn&&N.wn.own||[]).find(x=>x.nms&&x.nms.length>=1);
 if(!h)fail('heirloom name not carried: '+JSON.stringify((N.wn&&N.wn.own||[]).map(x=>x.n)));
 {const S2=life('clan_hyuga');S2.rank='kage';W.ensure();const i2=W.make(Object.keys(ctx.WN_T||W.T)[0],3,{});W.gain(i2,true);G.fam.forceMarry();const k2=G.fam.birth();k2.age=16;E("die('Died peacefully of old age')");E("continueAs('"+k2.id+"')");
  const h2=(G.state().wn.own||[]).find(x=>x.nms&&x.nms.length);if(!h2)fail('famous parent heirloom not renamed: '+JSON.stringify(G.state().wn.own.map(x=>x.n)));console.log('heirloom from a famous Kage parent: '+h2.n+': OK');}if(!/Named heirlooms/.test(DY.html().h))fail('dynasty heirloom section');console.log('heirloom: '+n1+' → '+h.n+': OK');}
// 8. grandkids: married kid has children, grandparent 50+ trains them, then they become the heir's children
{const S=life('clan_nara');S.age=48;G.fam.forceMarry();const k=G.fam.birth();k.age=24;k.spouse={name:'Mio Akimichi',clan:'clan_akimichi'};
 for(let y=0;y<30&&!(k.gk&&k.gk.length);y++)DY.gkYear();if(!k.gk||!k.gk.length)fail('no grandkids');const g=k.gk[0];g.age=8;S.age=45;if(DY.gkTrain(g.id))fail('trained before 50');
 S.age=55;S.tp=5;S.learned=S.learned||{};const tn=E("OPEN_NODES.filter(n=>n.type==='technique'&&(n.rank==='D'||n.rank==='C'))[0]");S.learned[tn.id]=1;let t=0;for(let i=0;i<4;i++){S.tp=5;if(DY.gkTrain(g.id))t++;}if(!t||g.tr<1)fail('grandkid train');
 if(!/Grandchildren/.test(DY.famHTML()))fail('grandkid card');const lv=g.lv,js=g.jutsu.slice();E("continueAs('"+k.id+"')");const N=G.state();const c=N.kids.find(x=>x.name===g.name);if(!c)fail('grandkid not a child of the heir');
 if(c.lv<lv)fail('level lost');if(js.length&&c.jutsu.length<js.length)fail('taught jutsu lost');DY.famHTML();for(let y=0;y<5;y++)G.ageUp();console.log('grandkids: '+k.gk.length+' born, trained '+g.tr+'×, LV '+lv+', jutsu '+js.length+' → heir\'s children: OK');}
// N. random lives
for(let i=0;i<20;i++){const cl=ctx.SHINOBI_DATA.clans[i%ctx.SHINOBI_DATA.clans.length];G.newLife({name:'L'+i,clan:cl.id,village:cl.villages[0].id,sex:i%2?'m':'f',by:[-19,0,30,45,60][i%5]});let S=G.state();
  for(let y=0;y<60&&S.alive;y++){G.ageUp();if(y%10==0){DY.famHTML();E('bloodTab()');}}}
console.log('20 random lives: OK');console.log('SMOKE-DYNASTY OK');
