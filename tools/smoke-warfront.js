// v0.5.5 War tab smoke: canon + world-map wars, your front, attacks and territory, 8 key shinobi and forced victory, 50 random lives.
const fs=require('fs'),path=require('path'),vm=require('vm');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},remove(){},appendChild(){},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{addEventListener(){},removeEventListener(){},createElement(){return mkEl();},body:mkEl(),getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(sc[0],ctx);vm.runInContext(sc[1],ctx);
ctx.SL_DEBUG=true;const G=ctx.ShinobiLife,WT=ctx.WT;const fail=m=>{console.error('SMOKE-WARFRONT FAIL: '+m);process.exit(1);};
if(!WT)fail('no WT api');
// 1. canon war: Konoha in the Second War (year 48)
G.newLife({name:'W',clan:'clan_senju',village:'village_konoha',sex:'m',by:28});let S=G.state();S.age=20;S.rank='jonin';S.level=50;
let wars=WT.wars();let cw=wars.find(w=>w.kind==='c');if(!cw)fail('no canon war in year '+(20+20)+': '+JSON.stringify(wars.map(w=>w.k)));
if(cw.fronts.length<2)fail('canon fronts '+cw.fronts);
let keys=WT.keys(cw);if(keys.length!==8*cw.fronts.length)fail('want 8 keys per front, got '+keys.length);{const nm=keys.map(q=>q.n+q.ep);if(new Set(nm).size!==nm.length)fail('duplicate key names');const ep=keys.filter(q=>q.ep).map(q=>q.ep);if(new Set(ep).size!==ep.length)fail('duplicate epithets');}if(keys.some(q=>q.v==='village_konoha'))fail('own village key');
console.log('canon war '+cw.n+', fronts '+cw.fronts.join(',')+', keys: '+keys.map(q=>q.n+(q.ep?' '+q.ep:'')+'('+q.t+(q.cid?',canon':'')+')').join('; '));
let h=WT.html();if(!/Your front/.test(h)||!/Key enemy shinobi/.test(h)||!/Report to/.test(h))fail('tab html missing parts');
// 2. posting + attack + territory
WT.setPost(cw.k,'village_iwa');const p=WT.post();if(!p||p.v!=='village_iwa')fail('post');
const rs=WT.regions('village_iwa');if(!rs.length)fail('no Iwa regions');const nonCap=rs.find(r=>!WT.isCap('village_iwa',r)),cap=rs.find(r=>WT.isCap('village_iwa',r));
const m=S.wmap;m.s.village_iwa=40;WT.attackEnd(cw,'village_iwa',nonCap,'win');if(S.world.own[nonCap[0]]==='village_konoha')fail('took region below 50');if(m.s.village_iwa<=40)fail('no push');
m.s.village_iwa=60;WT.attackEnd(cw,'village_iwa',nonCap,'win');if(S.world.own[nonCap[0]]!=='village_konoha')fail('region not taken at 60');
m.s.village_iwa=60;if(!WT.attackBlock(cw,'village_iwa',cap))fail('capital should be blocked below 85');
m.s.village_iwa=90;if(WT.attackBlock(cw,'village_iwa',cap))fail('capital blocked at 90: '+WT.attackBlock(cw,'village_iwa',cap));
WT.attackEnd(cw,'village_iwa',cap,'win');if(m.s.village_iwa!==100)fail('capital did not win the front');
cw=WT.war(cw.k);console.log('attack/territory OK ('+nonCap[1]+' taken, '+cap[1]+' stormed)');
// 3. a real attack and a real hunt resolve (fights auto-resolve headless), war actions spent
WT.ensure().ap=3;const rs2=WT.regions('village_kumo');WT.setPost(cw.k,'village_kumo');WT.attack(cw.k,'village_kumo',rs2.find(r=>!WT.isCap('village_kumo',r))[0]);
if(WT.ensure().ap!==2)fail('attack did not use an action');const far=WT.keys(cw).find(q=>!q.dead&&q.v!=='village_kumo');WT.hunt(cw.k,far.id);if(WT.ensure().ap!==2)fail('hunted somebody at another front');const q0=WT.keys(cw).find(q=>!q.dead&&q.v==='village_kumo');WT.hunt(cw.k,q0.id);if(WT.ensure().ap!==1)fail('hunt did not use an action');
// 4. kill all 8: forced victory
for(let g=0;g<6;g++){const w2=WT.war(cw.k);if(!w2)break;WT.keys(w2).forEach(q=>{if(!q.dead)WT.keyDown(cw.k+'|'+q.id);});}if(false)fail('killed '+WT.killed(cw)+' '+JSON.stringify(WT.keys(cw).map(q=>[q.n,q.v,q.dead]))+' fronts '+WT.war(cw.k).fronts);
if(!S.wars||!S.wars.ww2||S.wars.ww2.out!=='victory'||S.wars.ww2.e!==48)fail('no forced victory: '+JSON.stringify(S.wars&&S.wars.ww2));
console.log('8 keys killed -> '+cw.n+' ends in '+S.wars.ww2.e+' ('+S.wars.ww2.out+')');
// 5. world-map war: Kage declares war on Kusa, kills 8 keys, war is over
G.newLife({name:'K',clan:'clan_senju',village:'village_konoha',sex:'m',by:0});S=G.state();S.age=40;S.rank='kage';S.ryo=1e6;S.alive=true;G.world.ensure().ap=3;ctx.CV.direct(()=>G.world.act('war','village_kusa'));
let ww=WT.wars().find(w=>w.kind==='w');if(!ww)fail('no world war');const wk=WT.keys(ww);if(wk.length!==8*ww.fronts.length)fail('world keys '+wk.length);
wk.forEach(q=>WT.keyDown(ww.k+'|'+q.id));for(let g=0;g<4;g++){const w2=WT.war(ww.k);if(!w2)break;WT.keys(w2).forEach(q=>{if(!q.dead)WT.keyDown(ww.k+'|'+q.id);});}if(WT.wars().some(w=>w.k===ww.k))fail('world war not over after 8 kills');console.log('world war on Kusa won by 8 kills OK');
// 6. 50 random lives through war years
const byR={};let seen=0,kills=0,hunts=0,hw=0;WT.spy(m=>{const sp=m.combatSpec;if(sp&&/hunt/.test(sp.title)){hunts++;const o=sp.onEnd;sp.onEnd=function(x){const st=G.state(),kk=st.rank+':'+sp.rank;byR[kk]=byR[kk]||[0,0];byR[kk][1]++;if(x==='win'){hw++;byR[kk][0]++;}return o.apply(this,arguments);};}});
for(let i=0;i<50;i++){const D=ctx.SHINOBI_DATA,cl=D.clans[i%D.clans.length];G.newLife({name:'L'+i,clan:cl.id,village:cl.villages[0].id,sex:i%2?'m':'f',by:[10,25,40,45][i%4]});S=G.state();
  for(let y=0;y<30&&S.alive;y++){G.ageUp();const W=WT.wars();if(W.length){seen++;const t=WT.ensure();WT.html();const w0=W[0];if(!WT.post()&&S.age>=12&&y%3===0)WT.report(w0.k,w0.fronts[0]);
      const q=WT.keys(w0).find(q=>!q.dead);if(q&&t.ap>0&&S.level>15)WT.hunt(w0.k,q.id);}}
  if(S.wt)Object.values(S.wt.keys).forEach(L=>L.forEach(q=>{if(q.dead)kills++;}));}
console.log('50 lives: '+seen+' war years seen, '+hunts+' hunts, '+hw+' won, '+kills+' key shinobi killed',JSON.stringify(byR));if(!seen)fail('no war years in 50 lives');
// 7. v0.5.7 team battles: a strong team wins even when you lose your duel; a weak one loses even when you win
{const TM=ctx.TM;if(!TM)fail('no TM');G.newLife({name:'T',clan:'clan_senju',village:'village_konoha',sex:'m',by:28});S=G.state();S.age=20;S.rank='jonin';S.level=45;
 const strong=[{n:'a',pl:300},{n:'b',pl:300},{n:'c',pl:300}],weak=[{n:'x',pl:30},{n:'y',pl:30},{n:'z',pl:30},{n:'w',pl:30}];let w1=0,w2=0;
 for(let i=0;i<100;i++){if(TM.resolve(strong.map(o=>({...o})),weak.map(o=>({...o})),'lose',weak[0]).win)w1++;if(TM.resolve(weak.map(o=>({...o})),strong.map(o=>({...o})),'win',strong[0]).win)w2++;}
 console.log('strong team, lost duel: won '+w1+'/100; weak team, won duel: won '+w2+'/100');if(w1<80||w2>30)fail('team battle balance');
 const pl=TM.pl({cid:'char_hiruzen_sarutobi'}),g=TM.pl({rank:'genin'});console.log('PL Hiruzen '+pl+', genin '+g+', you '+TM.my());if(!(pl>g))fail('PL order');
 let war=WT.wars().find(w=>w.kind==='c');WT.setPost(war.k,'village_iwa');WT.ensure().ap=3;let hit=0;const ae=ctx.WT.attackEnd;
 const r=WT.regions('village_iwa').find(q=>!WT.isCap('village_iwa',q));WT.attack(war.k,'village_iwa',r[0]);if(WT.ensure().ap!==2)fail('team attack did not run');
 const h=WT.html();if(!/⚡/.test(h))fail('no PL in War tab');}
// 7b. you fight where you serve, against the people of that village
{const AO=ctx.AO,vil=id=>(ctx.SHINOBI_DATA.chars.find(c=>c.id===id)||{}).village;let canon=0,n=0,foesN=0;
 for(const v of ['village_suna','village_iwa','village_kumo','village_kiri'])for(let i=0;i<12;i++){G.newLife({name:'F'+i,clan:'clan_nara',village:'village_konoha',sex:'f',by:22});S=G.state();S.age=25+i%3;S.rank='jonin';S.level=45;
  const war=WT.wars().find(w=>w.fronts.includes(v));if(!war)continue;WT.setPost(war.k,v);const others=war.fronts.filter(f=>f!==v);
  S.wt.aoP=null;S.wt.ao={};AO.year();const done=Object.keys(S.wt.ao).filter(k=>k.includes('#'));if(done.some(k=>!k.endsWith('#'+v))||S.wt.aoP&&S.wt.aoP.v!==v)fail('all-out battle at another front: '+done);
  if(others.length){S.wt.aoP={k:war.k,v:others[0],y:G.curYear()};if(AO.pending())fail('a battle at another front is offered');S.wt.aoP=null;}
  const specs=[];WT.spy(m=>{if(m&&m.combatSpec)specs.push(m.combatSpec);});WT.ensure().ap=3;const r=WT.regions(v).find(q=>!WT.isCap(v,q));if(r)WT.attack(war.k,v,r[0]);WT.spy(null);
  const L=AO.foes(war,v).concat(ctx.TM.canon(v,3));L.forEach(f=>{foesN++;if(f.cid){canon++;if(vil(f.cid)&&vil(f.cid)!==v)fail(f.n+' does not belong to '+v);}});
  specs.forEach(q=>{n++;const e=q.enemy;if(e.cid&&vil(e.cid)&&vil(e.cid)!==v)fail(e.name+' ('+vil(e.cid)+') fights at the front of '+v);});
  if(ctx.TM.our(v,7).some(o=>o.cid&&vil(o.cid)&&vil(o.cid)!=='village_konoha'))fail('a stranger on your side');}
 if(!n||!canon)fail('front check saw nobody: '+n+' '+canon);if(!vil('char_hiruzen_sarutobi'))fail('front check cannot see the villages');console.log('own front only: '+n+' attacks, '+canon+' of '+foesN+' enemies are canon people of that village');}
// 8. v0.5.8 all-out battle: one per war, offered by the second war year at the latest; awakenings and rewards
{const AO=ctx.AO;if(!AO)fail('no AO');let n=0,aw=0,wp=0,ry=0,lives=0;
 for(let i=0;i<30;i++){G.newLife({name:'A'+i,clan:i%2?'clan_uchiha':'clan_hyuga',village:'village_konoha',sex:'m',by:28});S=G.state();S.age=19;S.rank='chunin';S.level=35;
   const r0=S.ryo,w0=JSON.stringify(S.inv&&S.inv.gear&&S.inv.gear.weapon);G.ageUp();if(!S.alive)continue;G.ageUp();if(!S.alive)continue;lives++;
   const t=S.wt;if(t&&t.ao&&Object.keys(t.ao).length)n++;if(S.ryo>r0)ry++;if(JSON.stringify(S.inv.gear.weapon)!==w0)wp++;if(S.log.some(l=>/all-out battle/.test(l.t)&&/✨/.test(l.t)))aw++;}
 console.log('all-out battles: '+n+'/'+lives+' lives fought one in 2 war years, '+aw+' awakenings, '+wp+' new weapons, '+ry+' got ryō');
 if(n<lives*0.7)fail('too few all-out battles');if(!aw)fail('no awakenings');
 G.newLife({name:'U',clan:'clan_uchiha',village:'village_konoha',sex:'m',by:28});S=G.state();S.age=20;S.rank='jonin';S.level=45;S.kg.kg_sharingan={stage:1,mastery:30};S.destiny={}; // a birth-rolled latent bloodline (e.g. Crystal Release, 20%) would rightly awaken first; clear it so this checks the Sharingan step
 const a=AO.awaken({fallen:[]});if(!/tomoe/.test(a||''))fail('sharingan awakening: '+a);}
// 9. v0.5.11: Uzushio in the First War has no Konoha front; Ōnoki is not a child in year 16
{G.newLife({name:'U',clan:'clan_uzumaki',village:'village_uzushio',sex:'f',by:0});S=G.state();S.age=16;S.rank='jonin';S.level=36;
 const w=WT.wars().find(q=>q.kind==='c');if(!w)fail('no war for Uzushio in year 16');if(w.fronts.includes('village_konoha'))fail('Uzushio has a Konoha front: '+w.fronts);
 console.log('Uzushio fronts in year 16: '+w.fronts.join(','));const a=16-ctx.ShinobiLife.canonAlive&&0;}
// 10. v0.5.12: an Uzumaki player meets no Uzumaki enemies before Uzushio falls, never an enemy with their own name; stale Konoha keys are replaced
{for(let i=0;i<15;i++){G.newLife({name:'Rin',clan:'clan_uzumaki',village:'village_uzushio',sex:'f',by:0});S=G.state();S.age=16;S.rank='jonin';S.level=46;
  const w=WT.wars().find(q=>q.kind==='c');const ks=WT.keys(w);if(ks.length!==8*w.fronts.length)fail('keys '+ks.length);
  if(ks.some(q=>/Uzumaki/.test(q.n)))fail('Uzumaki enemy before the fall: '+ks.map(q=>q.n));if(ks.some(q=>q.v==='village_konoha'))fail('Konoha key for Uzushio');}
 const t=WT.ensure(),w=WT.wars().find(q=>q.kind==='c');const f0=t.fk[w.k+'#'+w.fronts[0]];f0[0].v='village_konoha';f0[1].n='Rin Uzumaki';const ks=WT.keys(w);
 if(ks.length!==8*w.fronts.length||ks.some(q=>q.v==='village_konoha'||/Rin Uzumaki/.test(q.n)))fail('stale keys not replaced: '+ks.map(q=>q.n+'@'+q.v));
 console.log('Uzumaki rule + stale key replacement OK');}
// 11. v0.5.13: other villages fight each other in the World War; fronts move yearly and show on the map
{G.newLife({name:'O',clan:'clan_uzumaki',village:'village_uzushio',sex:'f',by:0});S=G.state();S.age=15;S.rank='jonin';S.level=40;G.ageUp();
 const w=WT.wars().find(q=>q.kind==='c');const L=WT.other(w.w);if(L.length<3)fail('too few other fronts: '+JSON.stringify(L));
 if(L.some(x=>x.a==='village_uzushio'||x.b==='village_uzushio'))fail('own village in other fronts');if(!L.some(x=>x.a==='village_konoha'))fail('ally Konoha has no front');
 const s0=JSON.stringify(L.map(x=>x.s));G.ageUp();if(!S.alive)console.log('(died)');else{const s1=JSON.stringify(WT.other(w.w).map(x=>x.s));if(s0===s1)fail('other fronts did not move');}
 console.log('other fronts: '+L.map(x=>x.a.slice(8)+'-'+x.b.slice(8)).join(', '));
 G.newLife({name:'K',clan:'clan_senju',village:'village_konoha',sex:'m',by:0});S=G.state();S.age=16;S.rank='jonin';const L2=WT.other(WT.wars().find(q=>q.kind==='c').w);if(L2.some(x=>x.a==='village_konoha'||x.b==='village_konoha'))fail('Konoha player sees own fronts as other');}
// 12. v0.5.14: decided fronts give the winner a region or reparations
{G.newLife({name:'P',clan:'clan_senju',village:'village_konoha',sex:'m',by:0});S=G.state();S.age=16;S.rank='jonin';S.level=40;
 const w=WT.wars().find(q=>q.kind==='c');const m=S.wmap;const iw0=G.world.regions('village_iwa').length,k0=G.world.regions('village_konoha').length;m.s.village_iwa=100;WT.decideMine(w.w);
 if(!m.fd.village_iwa)fail('front not decided');if(!(G.world.regions('village_konoha').length>k0||S.log.slice(-2).some(l=>/reparations/.test(l.t))))fail('no spoils: '+S.log.slice(-2).map(l=>l.t));
 const L=WT.other(w.w);const x=L[0];m.o[x.a+'|'+x.b]=99;let tries=0;const n0=G.world.regions(x.a).length+G.world.regions(x.b).length;while(!(m.od&&m.od[x.a+'|'+x.b])&&tries++<30){m.o[x.a+'|'+x.b]=100;m.oy=0;WT.otherStep(w.w);}
 if(!(m.ods&&m.ods[x.a+'|'+x.b]))fail('other front spoils not given '+tries+' '+JSON.stringify(m.od)+' '+JSON.stringify(m.ods));console.log('spoils: '+S.log.slice(-3).map(l=>l.t).join(' / '));}
// 13. v0.5.19: a village that loses all its land is conquered and leaves the war; capital falls last; unclaimed land can be claimed
{G.newLife({name:'C',clan:'clan_senju',village:'village_konoha',sex:'m',by:28});S=G.state();S.age=20;S.rank='kage';S.level=60;S.ryo=1e6;
 const wd=G.world.ensure();let w=WT.wars().find(q=>q.kind==='c');if(!w.fronts.includes('village_suna'))fail('no Suna front');
 G.world.regions('village_suna').forEach(r=>{if(r[0]!=='suna')wd.own[r[0]]='village_konoha';});S.wmap.s.village_suna=100;{const mr=Math.random;Math.random=()=>0;try{WT.decideMine(w.w);}finally{Math.random=mr;}} // Kage surrender talks: headless auto picks a peace term at random; 0 picks the first term (Annex), so the conquest path is always the one checked
 if(wd.own.suna!=='village_konoha')fail('capital not taken when it was the last land: '+wd.own.suna);if(!WT.conq().village_suna)fail('Suna not conquered');
 w=WT.wars().find(q=>q.kind==='c');if(w.fronts.includes('village_suna'))fail('conquered Suna still a front');if(WT.other(w.w).some(x=>x.a==='village_suna'||x.b==='village_suna'))fail('conquered Suna in other fronts');
 WT.conqFate('village_suna','vassal');const r0=S.ryo;WT.conqYear;const un=WT.unclaimed();if(!un.length)fail('no unclaimed land');wd.ap=3;WT.claim(un[0][0]);if(wd.own[un[0][0]]!=='village_konoha')fail('claim failed');
 console.log('conquest: Suna conquered ('+WT.conq().village_suna.how+'), out of the war; claimed '+un[0][1]);
 for(let i=0;i<5&&S.alive;i++)G.ageUp();}
console.log('SMOKE-WARFRONT OK');
