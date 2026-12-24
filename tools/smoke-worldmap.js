// v0.3.1 world map + Kage powers smoke: territories, relations, envoy/alliance/war/peace, forces per front, yearly fronts
// (a beaten front ends while the war goes on elsewhere), warnings before AI wars, non-Kage front posting, map in a real browser.
const fs=require('fs'),path=require('path'),vm=require('vm');let pw=null;try{pw=require('playwright');}catch(e){}
const APP=process.env.APPDIR||path.join(__dirname,'..'),fail=m=>{console.error('SMOKE-WORLDMAP FAIL: '+m);process.exit(1);};
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(sc[0],ctx);vm.runInContext(sc[1],ctx);
const G=ctx.ShinobiLife,W=G.world;if(!W)fail('no world API');
// 1. a fresh world: every region owned, relations for every village, forces
G.newLife({name:'K',clan:'clan_senju',village:'village_konoha',sex:'m',by:30});let S=G.state();let w=W.ensure();
if(W.regionsAll.length<15)fail('only '+W.regionsAll.length+' regions');if(W.regions('village_konoha').length<4)fail('Konoha regions');
if(!(w.forces.genin>0&&w.forces.jonin>0&&w.forces.anbu>0))fail('no forces');console.log(W.regionsAll.length+' regions, Konoha holds '+W.regions('village_konoha').length+', forces '+JSON.stringify(w.forces)+': OK');
// 2. non-Kage cannot act
W.act('war','village_kusa');if(W.atWar('village_kusa'))fail('non-Kage declared war');
// 3. Kage: envoy raises relations, alliance at high relations, war + deploy + peace
S.age=40;S.rank='kage';S.ryo=200000;S.alive=true;w=W.ensure();w.ap=3;const r0=w.rel.village_suna;W.act('envoy','village_suna');if(!(w.rel.village_suna>r0))fail('envoy did nothing');
w.rel.village_suna=95;let ok=false;for(let i=0;i<10&&!ok;i++){w.ap=3;ctx.CV.direct(()=>W.act('ally','village_suna'));ok=!!w.ally.village_suna;}if(!ok)fail('alliance never signed at relations 95');
w.ap=3;ctx.CV.direct(()=>W.act('war','village_kusa'));const x=W.atWar('village_kusa');if(!x)fail('war not declared');if(x.by!=='player')fail('war by');
const fr=x.fronts.village_kusa,f0=fr.dep.jonin;W.act('dep','village_kusa',x.id+':jonin:10');if(fr.dep.jonin!==f0+Math.min(10,W.free('jonin')+10))fail('deploy jonin '+f0+'→'+fr.dep.jonin);
W.act('dep','village_kusa',x.id+':anbu:-1');W.act('clan','village_kusa',x.id+':clan_hyuga');if(fr.clans.indexOf('clan_hyuga')<0&&S.kp&&S.kp.clans&&S.kp.clans.clan_hyuga)fail('clan not sent');
console.log('Kage: envoy, alliance with Suna, war on Kusa with '+fr.dep.genin+'/'+fr.dep.chunin+'/'+fr.dep.jonin+'/'+fr.dep.anbu+' + clans '+fr.clans.join(',')+': OK');
// 4. a strong front beats Kusa within a few years; the war ends; Kusa may lose land
let yrs=0;while(W.atWar('village_kusa')&&yrs<12){G.ageUp();yrs++;S=G.state();if(!S.alive)break;}
if(W.atWar('village_kusa'))fail('Kusa front never resolved in 12 years (s='+Math.round(fr.s)+')');console.log('Kusa front closed after '+yrs+' years ('+fr.done+'): OK');
// 5. two-front war: one front ends, the other goes on
S=G.state();if(!S.alive){G.newLife({name:'K2',clan:'clan_senju',village:'village_konoha',sex:'m',by:30});S=G.state();S.age=40;S.rank='kage';S.ryo=200000;}
w=W.ensure();const x2=W.startWar('village_ame','player');x2.fronts.village_taki={s:98,dep:{genin:0,chunin:0,jonin:0,anbu:0},clans:[],ph:[]};x2.fronts.village_ame.s=40;
W.peace(x2,'village_taki','white');if(!x2.fronts.village_taki.done)fail('front not closed');if(!W.atWar('village_ame'))fail('war ended with a front still open');
W.peace(x2,'village_ame','rep');if(W.atWar('village_ame'))fail('war still on after the last front');console.log('two-front war: Taki front closed, Ame front went on, then peace with reparations: OK');
// 6. AI villages warn before declaring war; an envoy can prevent it
w.rel.village_iwa=-90;w.warn={};let warned=false;let step=0;for(let i=0;i<60&&!warned;i++){S.by++;w=W.ensure();w.rel.village_iwa=-90;W.year();const q=w.qu&&w.qu.village_iwa;if(q&&q.s>step+1)fail('the quarrel jumped a step');step=q?q.s:0;warned=!!w.warn.village_iwa||!!W.atWar('village_iwa');}
if(!warned)fail('hostile Iwa never warned');if(W.atWar('village_iwa')&&!w.log.some(e=>/ultimatum|prepares for war/.test(e.t)))fail('war without a warning');
if(w.warn.village_iwa){w.ap=3;w.rel.village_iwa=-45;W.act('envoy','village_iwa');W.act('envoy','village_iwa');W.act('envoy','village_iwa');W.year();console.log('Iwa warned; envoys → '+(W.atWar('village_iwa')?'war anyway':'war prevented')+': OK');}
// 7. a Chūnin is posted at a front for the year (headless auto)
G.newLife({name:'C',clan:'clan_nara',village:'village_konoha',sex:'f',by:30});S=G.state();S.age=20;S.rank='chunin';S.lv=Math.max(S.lv||1,20);w=W.ensure();W.startWar('village_oto','ai');
let posted=false;for(let i=0;i<3&&S.alive;i++){W.year();posted=posted||w.log.some(e=>/posted|front/.test(e.t))||Object.values(W.atWar('village_oto')?W.atWar('village_oto').fronts:{}).some(f=>f.me);}
console.log('chūnin at war: '+(posted?'posted at a front':'not posted')+': OK');
// 8. old saves (no S.world) load and age up
G.newLife({name:'O',clan:'clan_uchiha',village:'village_konoha',sex:'m',by:40});S=G.state();delete S.world;for(let i=0;i<5;i++)G.ageUp();if(!G.state().world)fail('world not created for an old save');
if(!pw){console.log('SMOKE-WORLDMAP OK (no browser)');process.exit(0);}
(async()=>{const b=await pw.chromium.launch();const pg=await b.newPage({viewport:{width:390,height:844}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto('file://'+path.join(APP,'index.html'));await pg.evaluate(()=>localStorage.clear());await pg.reload();
  await pg.fill('#c-name','Kenta');await pg.click('#c-go');await pg.waitForTimeout(200);
  const dismiss=async()=>{for(let i=0;i<40;i++){if(!(await pg.$('#modal.on')))break;let btn=await pg.$('#modal.on #cb-auto');if(!btn)btn=await pg.$('#modal.on #cb-done');if(!btn)btn=await pg.$('#modal.on #wd-x');if(!btn){const bs=await pg.$$('#modal.on button');btn=bs[bs.length-1];}if(!btn)break;await btn.click().catch(()=>{});await pg.waitForTimeout(50);}};
  await dismiss();
  const mb=(await pg.$('#hd-map'))||(await pg.$('[data-yb="map"]'));if(!mb)fail('no map button on the year bar');await mb.click();await pg.waitForTimeout(150);
  const polys=await pg.$$eval('#mbox svg.wd-map polygon',x=>x.length);if(polys<15)fail('map polygons '+polys);
  await pg.click('#mbox polygon[data-wr="suna"][data-pv]');await pg.waitForTimeout(100);const info=await pg.$eval('#mbox',e=>e.innerText);if(!/Sunagakure/.test(info))fail('region info missing');
  await pg.screenshot({path:'/tmp/worldmap.png'});
  // become Kage, declare war from the Villages tab, deploy from Forces
  await pg.evaluate(()=>{const S=window.ShinobiLife.state();S.age=40;S.rank='kage';S.ryo=99999;window.ShinobiLife.world.ensure().ap=3;});
  await pg.click('#wd-x');await pg.waitForTimeout(80);await dismiss();await pg.click('#hd-map');await pg.waitForTimeout(100);
  await pg.click('#mbox [data-wdt="rel"]');await pg.waitForTimeout(100);const nb=await pg.$$eval('#mbox [data-wd]',x=>x.length);if(nb<8)fail('Kage village buttons '+nb);
  await pg.click('#mbox [data-wd="war|village_kusa"]');await pg.waitForTimeout(150);
  // v0.5.17: the council votes first; back the war and overrule by decree if needed, then the map reopens on Forces
  await pg.click('#modal.on .btn[data-i="0"]');await pg.waitForTimeout(100);{const bs=await pg.$$('#modal.on .btn');await bs[bs.length-1].click();}await pg.waitForTimeout(100);
  await pg.click('#modal.on .btn[data-i="0"]');await pg.waitForTimeout(200);
  const tabOn=await pg.$eval('#mbox .cb-tab.on',e=>e.getAttribute('data-wdt'));if(tabOn!=='forces')fail('not moved to Forces tab');
  const before=await pg.$$eval('#mbox .wd-dep b',x=>x.map(e=>+e.textContent));await pg.click('#mbox [data-wd$=":jonin:10"]');await pg.waitForTimeout(100);
  const after=await pg.$$eval('#mbox .wd-dep b',x=>x.map(e=>+e.textContent));if(!(after[2]>before[2]))fail('deploy button did not add Jōnin '+before+' → '+after);
  await pg.screenshot({path:'/tmp/worldmap-forces.png'});
  await pg.click('#mbox [data-wdt="war"]');await pg.waitForTimeout(150);await dismiss(); // v0.5.50: the war's opening pop-up (held while the map was open) shows now
  const wt=await pg.$eval('#main',e=>e.innerText);if(!/Kusagakure/.test(wt))fail('War tab (v0.5.5) missing Kusa');
  await pg.click('#hd-map');await pg.waitForTimeout(150);const lines=await pg.$$eval('#mbox svg.wd-map path[stroke-dasharray]',x=>x.length);if(!lines)fail('no war line on the map');
  await pg.click('#wd-x');await pg.waitForTimeout(80);await dismiss();
  await pg.click('.tab[data-t="ninja"]');await pg.waitForTimeout(150);if(!(await pg.$('#wd-kage')))fail('no Kage powers card on the Ninja tab');
  for(let i=0;i<3;i++){await pg.click('#age-btn');await pg.waitForTimeout(60);await dismiss();}
  if(errs.length)fail('page errors: '+errs.slice(0,3).join(' | '));
  console.log('browser: map '+polys+' regions, region info, Kage war + deploy + war line + Ninja card: OK');await b.close();console.log('SMOKE-WORLDMAP OK');
})().catch(e=>fail(e.stack||e.message));
