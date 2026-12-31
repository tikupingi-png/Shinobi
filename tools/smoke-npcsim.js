// NPC simulation: believable careers over many decades, canon untouched, nobody dead or captive acts, reload-safe, old saves load.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
let sd=0;const M=Object.create(Math);Object.getOwnPropertyNames(Math).forEach(k=>M[k]=Math[k]);
M.random=()=>{sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}; // seeded: a failure can be repeated
function game(){
  const els={},store={};const ctx={console,Math:M,JSON,Date,setTimeout:()=>0,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}},navigator:{},location:{reload(){}},scrollTo(){},addEventListener(){}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;vm.createContext(ctx);
  for(let s of sc){if(s.includes('ENGINE.seal();'))s=s.replace('ENGINE.seal();','window.__ev=function(x){return eval(x)};ENGINE.seal();');vm.runInContext(s,ctx);}
  return ctx;}
const g=game(),G=g.ShinobiLife,ev=g.__ev,N=g.NPCSIM,W=g.WLEDGER,FIVE=['village_konoha','village_suna','village_kiri','village_iwa','village_kumo'];
const ORD={child:0,student:1,genin:2,chunin:3,spjonin:4,jonin:5,anbu:5,kage:6},TL=ev('TL'),CHAR=ev('CHAR'),TERMS=ev('KAGE_TERMS');
let S,n=0;const t=(name,f)=>{const a=Date.now();try{f();n++;console.log('ok  '+name+' ('+(Date.now()-a)+' ms)');}catch(e){console.error('SMOKE-NPCSIM FAIL: '+name+'\n'+e.stack);process.exit(1);}};
const life=(o={})=>{sd=o.seed||1;G.newLife(Object.assign({name:'T',clan:'clanless',village:'village_konoha',sex:'f',by:50},o));return S=G.state();};
const load=x=>{ev('S=JSON.parse('+JSON.stringify(x)+')');return S=G.state();},Y=()=>S.by+S.age;
const only=k=>{for(let i=0;i<k;i++){S.age++;N.year();}};                      // the simulation alone, without the player's year
const real=k=>{for(let i=0;i<k&&S.alive;i++){S.health=100;S.injuries=[];ev('ageUp()');S=G.state();}};
const canonSeat=(v,y)=>{const r=(TERMS[v]||[]).filter(k=>y>=k[1]&&y<=k[2]);return r.map(k=>g.SHINOBI_DATA.chars.filter(c=>c.village===v&&(k[3]?c.id===k[3]:String(c.role).includes(k[0]))&&TL[c.id]&&y>=TL[c.id][0]&&y<=TL[c.id][1]).map(c=>c.id)).flat();};

const seen={ranks:{},tenure:[],posts:0,people:0,jonin:{},adults:{}};
t('one hundred years: ranks, ages, levels and posts stay believable in every village',()=>{
  FIVE.forEach((v,vi)=>{life({village:v,by:8,seed:11+vi});const last={},since={};
    for(let i=0;i<100;i++){only(1);const y=Y(),L=N.list({});seen.people+=L.length;
      L.forEach(p=>{const a=p.age,w=p.name+' ('+p.id+') '+p.rank+' at '+a+' in '+y;
        assert(p.lv>=1&&p.lv<=100,'level '+p.lv+' '+w);assert(ORD[p.rank]!=null,w);
        if(!p.canon){assert(!(ORD[p.rank]>=2&&a<9),w);assert(!(ORD[p.rank]>=3&&a<12),w);assert(!(ORD[p.rank]>=5&&a<17),w);assert(a<=90,w);}
        else{assert(!(ORD[p.rank]>=3&&a<5),w);assert(!(ORD[p.rank]>=5&&a<11),w);}
        if(last[p.id]!=null&&p.rank!=='kage')assert(ORD[p.rank]>=last[p.id],'demoted: '+w);last[p.id]=p.rank==='kage'?0:ORD[p.rank];});
      if(i%10===9){N.pool(v,{min:14,max:60,talent:0}).forEach(p=>{assert(ORD[p.rank]>=3&&p.village===v&&p.alive);});}
      FIVE.forEach(q=>{const held={};Object.keys(N.POSTS).forEach(k=>{const h=N.holder(q,k);if(!h)return;seen.posts++;const w=k+' of '+q+' in '+y+': '+h.name+' '+h.age+' '+h.rank;
        assert(h.alive&&!h.nin&&h.village===q,w);assert(ORD[h.rank]>=(h.canon?4:5),w);assert(/elder/.test(k)?h.age>=45&&h.age<=86:h.age>=20&&h.age<=64,w);assert(!held[h.id],'two posts: '+w);held[h.id]=1;
        const st=W.actorStatus(h.id).state;assert(st==='available'||st==='injured',w+' '+st);assert.notEqual(ev("(kageOf('"+q+"',"+y+")||{c:{}}).c.id"),h.id,'Kage with a second post: '+w);
        const key=q+k;if(!since[key]||since[key][0]!==h.id){if(since[key])seen.tenure.push(y-since[key][1]);since[key]=[h.id,y];}});});}});
  const avg=seen.tenure.reduce((a,b)=>a+b,0)/seen.tenure.length;assert(avg>4&&avg<30,'average time in a post '+avg);assert(seen.posts>500*4,'posts are filled '+seen.posts);
  console.log('    '+seen.people+' person-years, '+seen.posts+' post-years, average time in a post '+avg.toFixed(1)+' years');});
t('careers: chūnin mostly in the teens, jōnin in the twenties, and most never get there',()=>{
  life({by:0,seed:5});const c=[],j=[];let all=0;for(let b=10;b<90;b++)for(let i=0;i<8;i++){const P=N.who('sim:konoha:'+b+':'+i);if(!P)continue;all++;let cy=null,jy=null;for(let a=8;a<60;a++){const r=ORD[N.rank(P.id,b+a)];if(cy==null&&r>=3)cy=a;if(jy==null&&r>=5)jy=a;}if(cy!=null)c.push(cy);if(jy!=null)j.push(jy);}
  const av=x=>x.reduce((a,b)=>a+b,0)/x.length;assert(all>=300,'cast '+all);assert(av(c)>=13&&av(c)<=21,'chūnin at '+av(c));assert(av(j)>=21&&av(j)<=33,'jōnin at '+av(j));assert(j.length/all>0.1&&j.length/all<0.5,'jōnin share '+j.length/all);
  console.log('    '+all+' generated people: chūnin at '+av(c).toFixed(1)+', jōnin at '+av(j).toFixed(1)+' ('+Math.round(100*j.length/all)+'%)');});
t('canon Kage, lifespans and ranks are unchanged where the player did not change history',()=>{
  let seats=0,lives=0;[[30,'village_konoha'],[30,'village_suna'],[50,'village_kiri'],[62,'village_konoha'],[45,'village_kumo'],[45,'village_iwa']].forEach(([by,v],k)=>{
    life({by,village:v,seed:70+k});ev('die=function(){}');lives++;
    for(let i=0;i<55&&S.alive;i++){real(1);const y=Y();
      FIVE.forEach(q=>{const own=q===S.village;if(g.P4.wh.diverged(q)||(own&&S.pol&&S.pol.seat&&S.pol.seat.player))return;
        const want=canonSeat(q,y).filter(id=>!(S.killed&&S.killed[id]!=null)&&W.actorStatus(id).state!=='captive'&&!W.isDead(id));if(!want.length||canonSeat(q,y).length!==want.length)return;
        const k0=ev("kageOf('"+q+"',"+y+")");seats++;assert(k0&&want.includes(k0.c.id),q+' '+y+' has '+(k0&&k0.c.id)+' not '+want);
        if(own&&S.rank!=='kage'){const s=S.pol&&S.pol.seat;assert(s&&(want.includes(s.id)||s.until!=null||(TERMS[q]||[]).some(r=>r[1]===y)),q+' '+y+' seat '+JSON.stringify(s));}});
      if(i%6===5)Object.keys(TL).forEach(id=>{if(!CHAR[id])return;const c=ev("canonAlive('"+id+"',"+y+")"),want=y>=TL[id][0]&&y<=TL[id][1];
        if(c!==want&&!(S.killed&&S.killed[id]!=null)&&!(S.saved&&S.saved[id]!=null)&&!(S.story&&S.story.exl&&S.story.exl[id]!=null)&&!(g.AKA&&!g.AKA.hunts()&&[].concat(g.AKA.HUNTED,g.AKA.GREATWAR).includes(id))/* Yahiko lived: no hunt and no war, so nobody kills them */){const d=W.getDeath(id);assert(d&&d.source!=='npcsim',id+' '+y+' alive '+c+' canon '+want);}});
      Object.keys(S.ledger.deaths||{}).forEach(id=>{if(CHAR[id])assert.notEqual(S.ledger.deaths[id].source,'npcsim','the simulation killed '+id);});}});
  assert(seats>600,'seats compared '+seats);console.log('    '+seats+' canon seats compared in '+lives+' lives');
  life({by:55,seed:3});S.age=5;[['kakashi_hatake',60,'jonin'],['kakashi_hatake',54,'chunin'],['itachi_uchiha',64,'genin'],['itachi_uchiha',67,'chunin'],['iruka_umino',74,'chunin'],['naruto_uzumaki',77,'genin'],['shikamaru_nara',75,'chunin'],['might_guy',70,'jonin'],['ebisu',74,'spjonin']].forEach(([id,y,r])=>{if(CHAR['char_'+id])assert.equal(N.rank('char_'+id,y),r,id+' in '+y);});});
t('nobody dead, captive or missing serves, fights beside you or answers a call',()=>{
  life({by:48,seed:21});real(27);const team=()=>{const u=g.SQUAD.getUnit();return u?u.members:[];};
  S.alive=true;S.rank='jonin';S.level=50;if(S.anbu)S.anbu=null;S.pol&&S.pol.seat&&(S.pol.seat.player=0);
  for(const how of ['captive','missing','injured','dead']){let hit=0;for(let i=0;i<4;i++){const m=team()[0];if(!m)break;const id=m.cid||m.id;if(how==='dead')W.recordDeath(id,{name:m.n,cause:'test',source:'test',killer:'test',silent:true});else W.setStatus(id,how,{until:Y()+1});hit++;
      assert(!team().some(x=>(x.cid||x.id)===id),how+' '+m.n+' is still in the squad');assert.equal(N.can(id).ok,false);assert(!ev("tmOurTeam('village_konoha',8)").some(x=>x&&(x.cid||x.id)===id),how+' '+m.n+' is in the war team');}assert(hit,'nobody to test '+how);}
  const v='village_konoha';['jonin_cmdr','anbu_cmdr','elder1'].forEach(k=>{const h=N.holder(v,k);if(!h)return;W.recordDeath(h.id,{name:h.name,cause:'test',source:'test',killer:'test',silent:true});assert(!N.holder(v,k)||N.holder(v,k).id!==h.id,k+' is held by the dead');only(1);const x=N.holder(v,k);assert(x&&x.id!==h.id&&x.alive,k+' has no successor');});
  const c=N.candidates(v,'kage',{count:6});assert(c.length>=3);const id=c[0].id;W.setStatus(id,'captive',{});assert(!N.candidates(v,'kage',{count:20}).some(x=>x.id===id),'a captive stands for Kage');});
t('Genin team: a captive teammate cannot train, an injured one comes back, bonds feed trust',()=>{
  life({by:50,seed:8});for(let i=0;i<20&&!S.team;i++)real(1);assert(S.team);S.rank='genin';const m=S.team.mates[0];const T=g.TeamBond,b=()=>W.relation(m.id);
  S.actions=5;const f0=b().friendship,t0=b().trust;for(let i=0;i<3;i++)T.act('talk','m:'+m.id);assert(b().friendship>=f0);assert(b().trust>t0,'trust did not grow '+t0+' '+b().trust);
  W.setStatus(m.id,'captive',{});const x=JSON.stringify([b(),S.tb]);T.act('spar','m:'+m.id);assert.equal(JSON.stringify([b(),S.tb]),x,'a captive trained');assert(/is held captive/.test(ev('earlyCard()')),'the card says why');
  W.setStatus(m.id,'available');assert(N.can(m.id).ok);W.setStatus(m.id,'injured',{until:Y()});assert(!N.can(m.id).ok);S.age++;assert(N.can(m.id).ok,'recovered');});
t('the same world after a reload, every year, without using the random numbers of the game',()=>{
  life({by:40,seed:33});real(14);S.alive=true;const start=JSON.stringify(S);const run=rl=>{load(start);const s0=sd;for(let i=0;i<40;i++){only(1);if(rl)load(JSON.stringify(S));}assert.equal(sd,s0,'the simulation used the random numbers');return JSON.stringify([S.sim,S.ledger.folk||{},S.ledger.status||{}]);};
  const a=run(0);assert.equal(run(1),a);assert.equal(run(0),a);});
t('old saves: no record, fake ANBU cell, plain agents',()=>{
  life({by:50,seed:12});real(25);S.alive=true;const L=N.list({post:true}).length;assert(L>10);
  delete S.sim;delete S.ledger.folk;S.sq={y:Y(),used:0,anbuCell:[{id:'anbu_karasu',name:'ANBU “Karasu”',rank:'anbu',bond:35}],strike:[]};S.anbu=S.anbu||{codename:'Fox',rank:1};S.rank='anbu';
  if(S.anbuCmd&&S.anbuCmd.corps)S.anbuCmd.corps.forEach(x=>{if(x&&!x.me){const st=x.status,lo=x.loyalty;delete x.status;delete x.loyalty;x.status=st;x.loyalty=lo;}});
  load(JSON.stringify(S));const u=g.SQUAD.getUnit();assert(u&&u.members.length>=2,'cell');assert(!u.members.some(m=>/Karasu/.test(m.n)&&!N.who(m.cid||m.id)),'the invented cellmate is gone');u.members.forEach(m=>assert(N.who(m.cid||m.id)||m.mate,'unknown person '+m.id));
  real(3);assert(S.sim&&S.sim.y===Y()||!S.alive);if(S.alive)assert(N.list({post:true}).length>10);
  ['nonsense',[],{p:3,post:null,r:'x'}].forEach(x=>{S.sim=x;S.alive=true;N.year();N.list({near:true});assert(S.sim.p&&S.sim.post&&S.sim.r);});});
t('a crisis stops the clock for everybody',()=>{
  life({by:37,seed:4});S.age=24;N.year();S.rank='jonin';S.level=60;ev('p4ensure(S)');S.arc=S.arc||{};g.SL_CRISIS_MANUAL=true;g.SL_ANYONE=true;S.age=25;assert(g.CRISIS.start('kyuubi'));const a=JSON.stringify(S.sim);assert.equal(N.year(),null);assert.equal(JSON.stringify(S.sim),a);
  let i=0;while(g.CRISIS.active()&&i++<40)g.CRISIS.wait();assert(!g.CRISIS.active());assert(N.year(),'time moves again');g.SL_CRISIS_MANUAL=false;});
t('the Kage names people to posts, promotes them, and they remember it',()=>{
  life({by:40,seed:6});S.age=40;N.year();const v=S.village,c=N.candidates(v,'jonin_cmdr',{count:4}).filter(x=>!N.holder(v,'jonin_cmdr')||x.id!==N.holder(v,'jonin_cmdr').id)[0];assert(c);
  assert(N.appoint(v,'jonin_cmdr',c.id));assert.equal(N.holder(v,'jonin_cmdr').id,c.id);assert(W.memories(c.id).length,'no memory of it');assert(/ns-box/.test(N.cardHTML(c.id)));only(3);assert.equal(N.holder(v,'jonin_cmdr').id,c.id,'overruled the Kage');
  const p=N.pool(v,{min:18,max:30}).filter(x=>x.rank==='chunin')[0];assert(p);N.promote(p.id,'jonin');assert.equal(N.get(p.id).rank,'jonin');assert(N.history(p.id).some(h=>/jōnin/i.test(h.t)));assert(!/undefined|NaN|\[object/.test(N.cardHTML(p.id)));});
t('the council seats real people when canon has nobody',()=>{
  life({by:50,seed:14});real(20);S.alive=true;const L=g.P4.people(S,[],5,Y());assert.equal(L.length,5);L.forEach(x=>{assert(x.id,'invented candidate '+x.n);const p=N.get(x.id);assert(p&&p.alive&&ORD[p.rank]>=5&&p.age>=20&&p.village===S.village,JSON.stringify(p));});});
t('forty random lives: no errors, quiet news, small saves, nobody acts after death',()=>{
  const cl=ev('D.clans').filter(c=>c.village_id||c.villages);let years=0,news=0,big=0;const V=FIVE.concat(['village_ame','village_oto']);
  for(let i=0;i<40;i++){life({by:5+(i*7)%85,village:V[i%V.length],sex:i%2?'m':'f',seed:900+i*17});
    for(let k=0;k<45&&S.alive;k++){const age=S.age,at=S.log.length;ev('ageUp()');S=G.state();if(!S.alive||S.age===age)break;years++;
      const L=S.log.filter(e=>e.a===S.age&&/^🗞️/.test(e.t));news+=L.length;assert(L.length<=3,'news '+L.map(e=>e.t));L.forEach(e=>assert(!/undefined|NaN|\{o\}|\{p\}|\[object/.test(e.t),e.t));}
    if(S.sim){big=Math.max(big,JSON.stringify(S.sim).length);Object.keys(S.sim.p).forEach(id=>{const d=W.getDeath(id);N.history(id).forEach(h=>{assert(!/undefined|NaN|\{|\[object/.test(h.t),id+' '+h.t);if(d)assert(h.y<=d.year,id+' acts in '+h.y+' after dying in '+d.year);});});
      N.list({near:true}).forEach(p=>assert(!/undefined|NaN/.test(N.cardHTML(p.id)),p.id));}}
  assert(years>500,'years '+years);assert(news/years<=2.2,'news per year '+news/years);assert(big<14000,'record '+big);console.log('    '+years+' years, '+(news/years).toFixed(2)+' news lines a year, largest record '+big+' bytes');});
t('fast enough for a phone',()=>{
  life({by:45,seed:2});real(30);S.alive=true;const snap=JSON.stringify(S),ts=[];for(let k=0;k<15;k++){load(snap);S.sim.y=Y()-1;const a=process.hrtime.bigint();N.year();ts.push(Number(process.hrtime.bigint()-a)/1e6);}ts.sort((a,b)=>a-b);
  console.log('    one year takes '+ts[7].toFixed(1)+' ms (median), '+ts[0].toFixed(1)+' ms (best)');assert(ts[0]<30,'slow: '+ts[0]);});
t('an heir lives in the same world',()=>{
  life({by:40,seed:19});only(30);G.fam.forceMarry();const kid=G.fam.birth();kid.age=14;const c=N.candidates('village_konoha','jonin_cmdr',{count:1})[0];N.appoint('village_konoha','jonin_cmdr',c.id);
  const a=JSON.stringify(S.sim.post),y0=Y(),h=N.history(c.id).map(x=>x.y+x.t).join();S.alive=false;G.continueAs(kid.id);S=G.state();assert.equal(S.name.split(' ')[0],kid.name.split(' ')[0],'plays on as the child');
  assert.equal(Y(),y0,'the same year');assert.equal(JSON.stringify(S.sim.post),a);assert.equal(N.history(c.id).map(x=>x.y+x.t).join(),h,'another past');only(5);assert(N.holder('village_konoha','jonin_cmdr'));});
console.log('SMOKE-NPCSIM PASS: '+n+' checks');
