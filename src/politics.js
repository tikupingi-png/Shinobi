/* ---------- P4: ranks & politics (Special Jōnin, ANBU, leadership posts, Kage succession, clan head, council, standing) ----------
   Inlined into game.js by the bundler (POLITICS placeholder), so it shares S, log, queueModal, promote, power, etc.
   State it owns (all optional; ensure() fills defaults and migrates old saves):
     S.villageStanding, S.clanStanding  0-100
     S.anbu   null | {rank:0-3, codename, mask, missions, story}
     S.posts  [] of 'jonin_cmdr' | 'med_head' | 'intel_head' | 'anbu_cmdr' | 'clan_head'
     S.pol    {v, mf, anbuNext, sjNext, ovNext, postNext, noOffer, succ, amYear, am, lastRep, seen:{}, kage:'name of the sitting Kage', kageFrom,
              seat:{id,n,t,until,c,player}}  seat = who holds the Kage seat now (canon char id, NPC, or the player). nextElect (old) is dropped.
   Never on a timer, and never a public contest. The seat opens only when its holder dies or steps down; then the Jōnin council votes (weighted by rank).
   Candidates: the canon successor (tl2) or generic Jōnin, plus the player if qualified. */
var P4_ANBU_RANKS=['New ANBU','ANBU','ANBU Team Leader','ANBU Commander'];
var P4_MASKS=[{id:'fox',e:'🦊',n:'Kitsune'},{id:'wolf',e:'🐺',n:'Ōkami'},{id:'cat',e:'🐱',n:'Neko'},{id:'bear',e:'🐻',n:'Kuma'},{id:'hawk',e:'🦅',n:'Taka'},{id:'snake',e:'🐍',n:'Hebi'},{id:'tiger',e:'🐯',n:'Tora'},{id:'monkey',e:'🐵',n:'Saru'}];
var P4_POSTS={jonin_cmdr:{n:'Jōnin Commander',st:['intelligence','willpower'],req:function(s){return s.level>=30&&s.stats.intelligence>=45;}},
  med_head:{n:'Head of Medicine',st:['chakra_control','stamina'],req:function(s){return s.level>=25&&s.stats.chakra_control>=50&&s.stats.intelligence>=45;}},
  intel_head:{n:'Head of Intelligence',st:['intelligence','perception'],req:function(s){return s.level>=25&&s.stats.intelligence>=50&&s.stats.perception>=45;}},
  anbu_cmdr:{n:'ANBU Commander',st:['speed','perception'],req:function(){return false;}},
  clan_head:{n:'Clan Head',st:['willpower'],req:function(){return false;}}};
var P4_LEAD=['jonin_cmdr','med_head','intel_head','anbu_cmdr']; // one leadership post at a time; all are Jōnin posts
var P4_ANBU_STORY=[
  {t:'First night in the mask',x:'Your squad leader hands you a sealed order: shadow a merchant suspected of selling village maps.',a:['Tail him across the rooftops','Plant a listening seal in his shop'],d:22},
  {t:'The border cache',x:'A missing-nin cell hid weapons near the border. Your four-man squad must destroy it before dawn.',a:['Strike fast and burn it','Wait and capture the couriers'],d:28},
  {t:'Silent escort',x:'A defector from a rival village must reach the Kage alive. Nobody may know the ANBU were involved.',a:['Travel by night through the forest','Disguise the squad as a caravan'],d:32},
  {t:'Mole in the archive',x:'Someone inside the village is copying jutsu scrolls. The trail leads to a respected chūnin.',a:['Confront him with proof','Feed him a fake scroll and follow it'],d:36},
  {t:'Hostage at the dam',x:'Rogue shinobi hold engineers hostage at a river dam. Your team gets one chance.',a:['Genjutsu the guards first','Go in hard from both banks'],d:42},
  {t:'Cursed seal lab',x:'A hidden lab is experimenting on orphans. The squad is ordered to shut it down and bring the records.',a:['Free the children first','Secure the records first'],d:48},
  {t:'Assassin in the festival',x:'Intel says a killer will strike a council elder during the festival. Your squad works the crowd unseen.',a:['Guard the elder closely','Hunt the assassin before he moves'],d:54},
  {t:'The traitor squad',x:'Another ANBU squad has gone dark. Your team is sent to find out whether they defected.',a:['Try to talk them down','Ambush them at the rendezvous'],d:60}];
var P4_COUNCIL=[
  {id:'refugees',t:'Refugees at the gate',x:'Families fleeing a border war ask to settle inside the village.',c:[['Take them in',{v:4,ryo:-2000}],['Send aid but keep the gates shut',{v:1,ryo:-800}],['Turn them away',{v:-4,rep:-2}]]},
  {id:'budget',t:'The mission budget',x:'The daimyō cut funding. Someone has to lose money: the Academy, the hospital, or the ANBU.',c:[['Cut the ANBU',{v:2}],['Cut the hospital',{v:-3}],['Pay from the clans',{v:3,c:-5}]]},
  {id:'chunin_host',t:'Hosting the Chūnin Exam',x:'Your village is offered the next Chūnin Exam. It brings prestige and danger.',c:[['Host it',{v:3,rep:2}],['Decline politely',{v:-1}]]},
  {id:'clan_dispute',t:'Two clans feud over land',x:'Two clans are close to blows over training grounds.',c:[['Split the land evenly',{v:2,c:-1}],['Favour your own clan',{v:-3,c:6}],['Take the land for the village',{v:1,c:-3}]]},
  {id:'spy',t:'A captured spy',x:'An enemy spy was caught. The council must decide what to do with him.',c:[['Trade him for prisoners',{v:3}],['Interrogate him',{v:1,rep:1}],['Release him as a goodwill gesture',{v:-2,rep:2}]]},
  {id:'alliance',t:'An alliance offer',x:'A neighbouring village proposes a joint defence pact.',c:[['Sign it',{v:3}],['Ask for better terms',{v:1,ryo:1500}],['Refuse',{v:-2}]]},
  {id:'orphans',t:'War orphans',x:'The orphanage is overflowing after the last conflict.',c:[['Fund a new orphanage',{v:4,ryo:-3000}],['Ask the clans to adopt',{v:1,c:2}],['Do nothing',{v:-3}]]},
  {id:'forbidden',t:'The forbidden scroll',x:'An elder wants to study a forbidden jutsu "for defence".',c:[['Allow it under watch',{v:-1,rep:1}],['Seal it away forever',{v:2}]]},
  {id:'heirs',t:'A clan heir misbehaves',x:'A clan heir humiliated a foreign envoy. The envoy wants punishment.',c:[['Punish the heir',{v:3,c:-3}],['Apologise and pay',{v:1,ryo:-1500}],['Defend the heir',{v:-2,c:4}]]},
  {id:'festival',t:'The founding festival',x:'Should the village spend big on the founding festival this year?',c:[['Spend big',{v:3,ryo:-1000}],['Keep it modest',{v:0}]]}];

function p4in(s){s=s||S;return s;}
function p4num(v,d){return (typeof v==='number'&&isFinite(v))?clamp(v,0,100):d;}
function p4rollMF(s){
  if(!s.clan||s.clan==='clanless')return false;
  var me=s.tree&&s.myNode&&s.tree[s.myNode];
  if(me&&me.parents)for(var i=0;i<me.parents.length;i++){var p=s.tree[me.parents[i]];if(p&&p.clan===s.clan&&(p.p4h||p.p4mf))return p.p4h?true:R()<0.7;}
  return R()<(s.clan==='clan_hyuga'?0.3:0.18);
}
/* init / migrate: safe on any save (v1, v2.x, half-built). Returns s. */
function p4ensure(s){
  s=p4in(s); if(!s)return s;
  s.villageStanding=p4num(s.villageStanding,clamp(45+Math.round((s.rep||0)/4),0,90));
  s.clanStanding=p4num(s.clanStanding,s.clan==='clanless'?50:clamp(45+Math.round(((s.rel||{})[s.clan]||0)/4),0,90));
  if(!Array.isArray(s.posts))s.posts=[];
  if(s.anbu===undefined)s.anbu=null;
  if(s.rank==='anbu'){s.rank='jonin';if(!s.anbu){var m=pickA(P4_MASKS);s.anbu={rank:1,codename:m.n,mask:m.id,missions:3,story:0};}}
  if(s.anbu){var a=s.anbu;a.rank=[0,1,2,3].indexOf(+a.rank)>=0?+a.rank:0;if(a.rank===3&&!p4has(s,'anbu_cmdr'))a.rank=2;if(!a.mask||!P4_MASKS.some(function(x){return x.id===a.mask;}))a.mask='fox';a.codename=String(a.codename||'Kitsune').slice(0,16);a.missions=+a.missions||0;a.story=+a.story||0;}
  if(!s.pol||typeof s.pol!=='object'){var y=curYear(s);s.pol={v:1,mf:p4rollMF(s),anbuNext:0,sjNext:0,ovNext:0,postNext:0,amYear:-1,am:0,lastRep:s.rep||0,seen:{},kage:p4npc(s)};}
  clanRepair(s); var p=s.pol; if(!p.seen)p.seen={}; if(p.lastRep==null)p.lastRep=s.rep||0; if(!p.kage)p.kage=p4npc(s); delete p.nextElect;
  if(p.seat===undefined||(p.seat&&typeof p.seat!=='object'))p.seat=p4seed(s);
  if(s.rank==='kage'&&s.village!=='village_none'&&(!p.seat||!p.seat.player)){p.seat={id:'player',n:s.name,t:(VILLAGES[s.village]||{}).kage||'Kage',until:null,c:0,player:1};if(p.kageFrom==null)p.kageFrom=curYear(s);}
  if(p.seat)p.kage=p.seat.n;
  try{whMigrate(s);whRestore(s);whSync(s);}catch(e){window.__whErr=e;}
  return s;
}
function p4npc(s){s=s||S;
  if(typeof pickCanon==='function'&&s&&s.village&&s.village!=='village_none'){
    var pc=pickCanon({village:s.village,minTier:'A',minAge:20,maxAge:75,allowKage:false})||pickCanon({village:s.village,minTier:'B',minAge:18,maxAge:75,allowKage:false})||pickCanon({village:s.village,minAge:16,allowKage:false});
    if(pc)return pc.name;
  }
  var cl=D.clans.filter(function(c){return c.id!=='clanless'&&(c.villages||[]).some(function(v){return v.id===s.village;});});var c=cl.length?pickA(cl):null;return pickA(FIRST)+(c?' '+c.name:'');}
/* Real people for a vacant chair (npcsim.js): the strongest living, free jōnin of the village. [{id,n}], never a made-up name while somebody real can serve. */
function p4people(s,ex,count,y){
  var L=[];if(window.NPCSIM&&(!s||s===S)&&S&&S.village&&S.village!=='village_none'){try{L=NPCSIM.candidates(S.village,'kage',{exclude:ex,count:count,year:y}).map(function(g){return {id:g.id,n:g.name};});}catch(e){if(window.SL_DEBUG)throw e;}}
  var names={},g=0;(ex||[]).forEach(function(n){names[n]=1;});L.forEach(function(x){names[x.n]=1;});
  while(L.length<count&&g++<12){var nm=p4npc(s);if(names[nm])continue;names[nm]=1;L.push({id:null,n:nm});}
  return L;}
function p4rival(L){return L.length>1&&R()<0.4?L[1]:L[0];}   // the council does not always look at the very best first
function p4gone(id,y){return !!(id&&!TL[id]&&window.NPCSIM&&NPCSIM.who(id)&&!NPCSIM.alive(id,y));}
/* tl2 detection: KAGE_TERMS + canonAlive exist in v0.2.15+. On v0.2.14 there is no canon list, so seats are internal NPCs with a lifespan. */
function p4tl2(){return typeof KAGE_TERMS!=='undefined'&&typeof canonAlive==='function';}
function p4canon(v,y){ // same lookup as tl2's kageOf, but immune to the player-term override hook
  if(!p4tl2())return null;var t=kageTerms(v);if(!t)return null;var hit=null;
  t.forEach(function(k){if(y>=k[1]&&y<=k[2]){var c=D.chars.filter(function(x){return x.village===v&&(k[3]?x.id===k[3]:String(x.role).indexOf(k[0])>=0)&&canonAlive(x,y);})[0];if(c)hit={title:k[0],start:k[1],c:c};}});return hit||kageHeir(v,y);}
var p4heir=null; // successor voted in when the player dies in office; the heir's new life picks it up
function p4canonNext(v,y){ // {c,title} of the next canon Kage after y (successor not yet in office), or null
  if(!p4tl2()||!KAGE_TERMS[v])return null;var best=null;
  kageTerms(v).forEach(function(k){if(k[1]>y&&(!best||k[1]<best[1]))best=k;});if(!best)return null;
  if(best[1]>y+2)return null; // v0.5.31: a canon Kage years away (Mei in year 60) does not take the seat early; the gap gets an NPC Kage
  for(var yy=best[1];yy<=best[1]+3;yy++){var c=D.chars.filter(function(x){return x.village===v&&(best[3]?x.id===best[3]:String(x.role).indexOf(best[0])>=0)&&canonAlive(x,yy);})[0];if(c)return {c:c,title:best[0],start:best[1]};}
  return null;}
function p4mkSeat(s,y,cur,cand){
  if(cur)return {id:cur.c.id,n:cur.c.name,t:cur.title,until:null,c:1,since:(cur.start!=null?cur.start:y)};
  var nx=null,t=p4tl2()&&kageTerms(s.village);if(t)t.forEach(function(k){if(k[1]>y&&(nx==null||k[1]<nx))nx=k[1];});
  var until=(nx!=null&&nx-y<=25)?nx-1:y+ri(10,22);
  cand=cand||p4people(s,[],1,y)[0]||{id:null,n:p4npc(s)};                   // a stand-in is a real person too, but c stays 0: only canon terms carry c:1
  return {id:cand.id||null,n:cand.n,t:(VILLAGES[s.village]||{}).kage||'Kage',until:until,c:0,since:y};}
function p4seed(s){
  if(!s.village||s.village==='village_none')return null;var y=curYear(s);
  var hw=whGet(s,s.village);if(hw&&hw.div&&hw.seat&&!hw.seat.player)return JSON.parse(JSON.stringify(hw.seat));   // v0.2.26: history carried in the save
  if(p4heir&&p4heir.v===s.village&&y>=p4heir.y&&y<=p4heir.y+1){var h=p4heir.seat;p4heir=null;return h;}
  return p4mkSeat(s,y,p4canon(s.village,y));}
/* the player holds the seat: used by the optional kageOf override hook so canon people are not shown as Kage during the player's term */
function p4playerKage(v){return !!(S&&S.alive&&S.rank==='kage'&&(v==null||S.village===v));}
function p4has(s,id){return (s.posts||[]).indexOf(id)>=0;}
function p4lead(s){return P4_LEAD.filter(function(id){return p4has(s,id);})[0]||null;}
function p4council(s){s=p4in(s);return s.rank==='kage'||p4has(s,'clan_head')||!!p4lead(s);}
function p4top(s){return STATS.slice().sort(function(a,b){return s.stats[b]-s.stats[a];});}
/* eligibility: {ok, parts:[{t,ok}]} */
function p4chk(parts){return {ok:parts.every(function(p){return p.ok;}),parts:parts};}
function p4canSpJonin(s){s=p4in(s);var b=s.stats[p4top(s)[0]];return p4chk([{t:'Chūnin',ok:s.rank==='chunin'},{t:'Lv '+Math.min(s.level,12)+'/12',ok:s.level>=12},{t:'A stat at 50+ ('+b+')',ok:b>=50}]);}
function p4canAnbu(s){s=p4in(s);return p4chk([{t:'Chūnin or higher',ok:['chunin','spjonin','jonin'].indexOf(s.rank)>=0},{t:'Lv '+Math.min(s.level,14)+'/14',ok:s.level>=14},{t:'Village standing 60+',ok:s.villageStanding>=60},{t:'Has a village',ok:s.village!=='village_none'},{t:'Not already ANBU',ok:!s.anbu}]);}
function p4canKage(s){s=p4in(s);var K=RANK_RULES.kage;return p4chk([{t:'Jōnin',ok:s.rank==='jonin'},{t:'Lv '+Math.min(s.level,K.minLevel)+'/'+K.minLevel,ok:s.level>=K.minLevel},{t:'Rep '+Math.min(Math.round(s.rep),K.rep)+'/'+K.rep,ok:s.rep>=K.rep},{t:'Age '+K.age+'+',ok:s.age>=K.age},{t:'Village standing 70+',ok:s.villageStanding>=70},{t:'Has a village',ok:s.village!=='village_none'}]);}
function p4canOverthrow(s){s=p4in(s);return p4chk([{t:'In a clan',ok:s.clan!=='clanless'},{t:'Not clan head',ok:!p4has(s,'clan_head')},{t:'Age 18+',ok:s.age>=18},{t:'Lv '+Math.min(s.level,20)+'/20',ok:s.level>=20},{t:'Clan standing 60+',ok:s.clanStanding>=60},{t:'Not tried in the last 3 years',ok:curYear(s)>=(s.pol.ovNext||0)}]);}
function p4fx(fx){fx=fx||{};S.villageStanding=clamp(S.villageStanding+(fx.v||0),0,100);S.clanStanding=clamp(S.clanStanding+(fx.c||0),0,100);if(fx.rep)S.rep+=fx.rep;if(fx.ryo)S.ryo=Math.max(0,S.ryo+fx.ryo);}
function p4fxText(fx){var o=[];if(fx.v)o.push('village '+(fx.v>0?'+':'')+fx.v);if(fx.c&&S.clan!=='clanless')o.push('clan '+(fx.c>0?'+':'')+fx.c);if(fx.rep)o.push('rep '+(fx.rep>0?'+':'')+fx.rep);if(fx.ryo)o.push((fx.ryo>0?'+':'')+fmt(fx.ryo)+' ryō');return o.length?' ('+o.join(', ')+')':'';}
function p4mark(){var me=S.tree&&S.myNode&&S.tree[S.myNode];if(!me)return;if(p4has(S,'clan_head'))me.p4h=1;if(S.pol.mf)me.p4mf=1;}
function p4toJonin(why){if(RANK_IDX[S.rank]<RANK_IDX.jonin)promote('jonin',why||'Leadership posts are held by Jōnin.');}
function p4givePost(id){
  if(p4has(S,id))return; var P=P4_POSTS[id];
  if(P4_LEAD.indexOf(id)>=0){var cur=p4lead(S);if(cur)S.posts=S.posts.filter(function(x){return x!==cur;});p4toJonin();}
  if(P4_LEAD.indexOf(id)>=0&&window.NPCSIM&&NPCSIM.takeOver)NPCSIM.takeOver(id);   // whoever sat there makes room, and remembers it
  S.posts.push(id);P.st.forEach(function(k){if(S.stats[k]!=null)S.stats[k]=clamp(S.stats[k]+4,0,100);});
  S.rep+=4;log('🏛️ You are now the '+P.n+' of '+vname(S.village)+'. (+4 '+P.st.map(function(k){return STAT_LABEL[k];}).join(', +4 ')+')','good');p4mark();
}
function p4dropPost(id,why){if(!p4has(S,id))return;S.posts=S.posts.filter(function(x){return x!==id;});if(id==='anbu_cmdr'&&S.anbu)S.anbu.rank=2;log('🏛️ You stepped down as '+P4_POSTS[id].n+(why?' — '+why:'')+'.','info');}


/* ---------- v0.2.26: world history that carries over to the heir ----------
   S.wh = {v:1, vil:{ <village>: {div:1, seat:{id,n,t,num,since,until,c,player,npc}, line:[{id,n,t,num,from,to,end,player,npc,canon}] } } }
   Created the first time the player takes a Kage seat (history diverges). Copied by continueAs (death) and Switch to child, saved with the life.
   Once a village diverged, its seat follows the save: holders leave only when they die or their own term ends, never because the canon
   timeline changes Kage; every later Kage is numbered one above the previous holder in the save. */
var WH_ORD=['','First','Second','Third','Fourth','Fifth','Sixth','Seventh','Eighth','Ninth','Tenth','Eleventh','Twelfth','Thirteenth','Fourteenth','Fifteenth','Sixteenth','Seventeenth','Eighteenth','Nineteenth','Twentieth'];
function whOrdNum(t){t=String(t||'');for(var i=1;i<WH_ORD.length;i++)if(t.indexOf(WH_ORD[i]+' ')===0)return i;var m=t.match(/^(\d+)/);return m?+m[1]:0;}
function whOrdWord(n){if(WH_ORD[n])return WH_ORD[n];var s=n%10,h=n%100;return n+((h>=11&&h<=13)?'th':s===1?'st':s===2?'nd':s===3?'rd':'th');}
function whKageWord(v){return (VILLAGES[v]&&VILLAGES[v].kage)||'Kage';}
function whTitle(v,num){return num?whOrdWord(num)+' '+whKageWord(v):whKageWord(v);}
function whCanonNum(v,y){var c=p4canon(v,y);if(c)return whOrdNum(c.title);var L=P4_STATIC_KAGE[v]||[],n=0;L.forEach(function(r){if(r[1]<=y)n=Math.max(n,whOrdNum(r[0]));});return n;}
function whGet(s,v){s=s||S;v=v||(s&&s.village);return s&&s.wh&&s.wh.vil&&s.wh.vil[v]||null;}
function whDiverged(v,s){var w=whGet(s,v);return !!(w&&w.div);}
function whCanonLine(v,upto){ // canon terms that began before year 'upto' (entries: {id,n,t,num,from,to,canon:1})
  var out=[],L=null;
  if(p4tl2()&&KAGE_TERMS[v])L=kageTerms(v).map(function(k){var c=null;for(var yy=k[1];yy<=Math.min(k[2],k[1]+3)&&!c;yy++)c=D.chars.filter(function(x){return x.village===v&&(k[3]?x.id===k[3]:String(x.role).indexOf(k[0])>=0)&&canonAlive(x,yy);})[0];
    return [k[0],k[1],k[2],c?c.name:k[0],c?c.id:null];});
  else L=(P4_STATIC_KAGE[v]||[]).map(function(r){return r.slice();});
  L.forEach(function(r){if(r[1]<upto)out.push({id:r[4]||null,n:r[3],t:r[0],num:whOrdNum(r[0]),from:r[1],to:r[2],canon:1});});
  return out;}
function whStart(s,v,y,prevSeat){ // history diverges: the player takes the seat
  if(!s.wh||typeof s.wh!=='object')s.wh={v:1,vil:{}};if(!s.wh.vil)s.wh.vil={};
  var w=s.wh.vil[v];if(w&&w.div)return w;
  var line=whCanonLine(v,y),num;
  var prev=line.length?line[line.length-1]:null;
  var prevCur=prev&&(prev.to>=y||prev.to>=y-1);
  if(prevSeat&&prevSeat.num)num=prevSeat.num+(prevSeat.player?0:1);
  else if(prevCur&&prevSeat&&prevSeat.id&&prev.id===prevSeat.id&&prev.from<y)num=prev.num+1;       // the sitting canon Kage left: next number
  else if(prevCur&&prev.from<y)num=prev.num;                                                     // the player takes the sitting Kage's place
  else num=(prev?prev.num:whCanonNum(v,y-1))+1;                                                   // seat was empty: next number
  if(prevSeat&&prevSeat.player)num=prevSeat.num||num;
  line.forEach(function(e){if(e.to>=y)e.to=y;});
  w={div:1,seat:null,line:line,since:y};s.wh.vil[v]=w;
  w.playerNum=num;return w;}
function whDropCanonDup(w){ // v0.2.27: if the player holds (or held) a Kage number, the canon holder of that same number leaves the history
  if(!w||!w.line)return;var held={};
  w.line.forEach(function(e){if(e.player&&e.num)held[e.num]=1;});
  if(w.seat&&w.seat.player&&w.seat.num)held[w.seat.num]=1;
  var keep=w.line.filter(function(e){return !(!e.player&&e.canon&&e.num&&held[e.num]);});
  if(keep.length!==w.line.length)w.line=keep;}
function whSame(a,b){return a&&b&&((a.player&&b.player)||(!a.player&&!b.player&&a.id&&a.id===b.id)||(!a.id&&!b.id&&!a.player&&!b.player&&a.n===b.n));}
function whSync(s){ // keep S.wh in step with the player's village seat
  s=s||S;if(!s||!s.pol||!s.village||s.village==='village_none')return;
  var v=s.village,p=s.pol,y=curYear(s),st=p.seat;if(!st)return;
  var w=whGet(s,v);
  if(st.player&&s.rank==='kage'&&(!w||!w.div)){
    var from=p.kageFrom!=null?p.kageFrom:y;
    w=whStart(s,v,from,null);
    if(!w.playerNum)w.playerNum=whCanonNum(v,from)||1;
  }
  if(!w||!w.div)return;
  if(st.player&&s.rank==='kage'){
    if(!st.num){
      // history had already left the canon line before the player took the seat: count on from the last holder in the save
      var before=w.line.length?w.line[w.line.length-1]:null;
      if(before&&before.num&&!before.canon&&!before.player)w.playerNum=before.num+1;
      st.num=w.playerNum||whCanonNum(v,p.kageFrom!=null?p.kageFrom:y)||1;
    }
    st.t=whTitle(v,st.num);
  }else if(!st.player&&!st.num){
    // a holder installed without a number (e.g. voted in after the player died): one above the last recorded holder
    var last=w.line.length?w.line[w.line.length-1]:null;
    st.num=whSame(last,st)?last.num:((last?last.num:0)+1||whCanonNum(v,y));st.t=whTitle(v,st.num);
  }
  var cur=w.line.length?w.line[w.line.length-1]:null;
  if(!whSame(cur,st)||(cur&&cur.to!=null&&cur.to<y&&!whSame(w.seat,st))){
    if(cur&&(cur.to==null||cur.to>y))cur.to=y;
    var from2=st.since!=null?st.since:y;
    w.line.push({id:st.player?'player':(st.id||null),n:st.n,t:st.num?whTitle(v,st.num):st.t,num:st.num||0,from:from2,to:null,player:st.player?1:0,npc:st.c?0:1});
  }else if(cur&&st.num&&cur.num!==st.num){cur.num=st.num;cur.t=whTitle(v,st.num);}
  w.seat=JSON.parse(JSON.stringify(st));
  whDropCanonDup(w); // v0.2.27: also cleans saves/heirs that already have the duplicate
}
function whNextNum(v,old){ // number of the Kage after 'old'
  var w=whGet(S,v),n=old&&old.num;
  if(!n&&old&&old.player&&w)n=w.playerNum;
  if(!n&&old)n=whOrdNum(old.t);
  if(!n)n=whCanonNum(v,curYear()-1)||whCanonNum(v,curYear());
  return (n||0)+1;}
function whDead(st,y){if(!st||!st.id||st.player)return false;if(p4gone(st.id,y))return true;if(CHAR[st.id]&&S&&!canonAlive(st.id,y))return true;if(S&&S.saved&&S.saved[st.id]!=null&&canonAlive(st.id,y))return false;var t=typeof TL!=='undefined'&&TL[st.id];return !!(t&&y>t[1]);}
function whLine(v){var w=whGet(S,v);if(!w)return [];return w.line;}
function whHistoryHTML(){
  if(!S||!whDiverged(S.village))return '';var v=S.village,L=whLine(v),y=curYear();
  var h='<h3>Kage history · '+esc(vname(v))+'</h3><div class="card p4-hist" id="p4-hist">';
  h+=L.map(function(e,i){var last=i===L.length-1,open=e.to==null||(last&&e.to>=y);
    return '<div class="stat" data-kage-num="'+esc(e.num)+'"><span>'+esc(e.num?whTitle(v,e.num):e.t)+' <b style="color:var(--text)">'+esc(String(e.n).replace(' ('+e.t+')',''))+'</b>'+(e.player?' <span class="chip ok">'+(S.rank==='kage'&&last?'You':'your family')+'</span>':'')+'</span><b>year '+esc(e.from)+(open?' – now':' – '+esc(e.to))+'</b></div>';}).join('');
  return h+'<div class="muted">History since your family changed it. Each new '+esc(whKageWord(v))+' is numbered after the one before.</div></div>';}
function whCarry(old,N){ // continueAs / heir: world history and the seat come from the parent's save
  if(!old||!N)return;
  if(old.wh)N.wh=JSON.parse(JSON.stringify(old.wh));
  if(old.passed){N.passed=N.passed||{};Object.keys(old.passed).forEach(function(k){if(!N.passed[k])N.passed[k]=old.passed[k];});}
  var v=old.village;if(!v||v==='village_none')return;
  var w=whGet(N,v);if(!w||!w.div)return;
  var y=curYear(N),seat=null;
  var gone=!old.alive||!(typeof chLiving!=='undefined'&&chLiving);   // continueAs after death marks the parent dead; Switch to child keeps them alive
  if(p4heir&&p4heir.v===v){seat=p4heir.seat;p4heir=null;}
  else if(old.rank==='kage'&&gone){ // died in office but no vote was recorded: hold an emergency council vote now
    var keep=S;S=old;try{p4vacate();}catch(e){}finally{S=keep;}
    if(p4heir&&p4heir.v===v){seat=p4heir.seat;p4heir=null;}
  }
  if(!seat&&old.pol&&old.pol.seat&&!(old.pol.seat.player&&gone))seat=old.pol.seat;
  if(!seat&&w.seat&&!(w.seat.player&&gone))seat=w.seat;
  p4ensure(N);
  if(!seat)return;
  seat=JSON.parse(JSON.stringify(seat));if(seat.player)return;
  p4ensure(N);
  if(N.village===v){N.pol.seat=seat;N.pol.kage=seat.n;N.pol.override=0;}
  w.seat=JSON.parse(JSON.stringify(seat));
  var cur=w.line.length?w.line[w.line.length-1]:null;
  if(!whSame(cur,seat)){if(cur&&(cur.to==null||cur.to>y))cur.to=y;w.line.push({id:seat.id||null,n:seat.n,t:seat.num?whTitle(v,seat.num):seat.t,num:seat.num||0,from:seat.since!=null?seat.since:y,to:null,player:0,npc:seat.c?0:1});}
}

function whMigrate(s){ // old saves: a life where the player is (or was voted) Kage gets a history record; nothing else changes
  if(!s||!s.pol||!s.village||s.village==='village_none')return;
  if(s.wh&&s.wh.vil)return;
  if(s.rank==='kage'||(s.pol.seat&&s.pol.seat.player))s.wh={v:1,vil:{}};
}
function whRestore(s){ // the seat of a diverged village comes from the saved history when politics state is missing or was re-seeded from canon
  var w=whGet(s,s.village);if(!w||!w.div||!w.seat||!s.pol)return;
  if(s.rank==='kage'&&s.alive)return;
  var st=s.pol.seat;
  if(!st||st.player||(!st.wh&&st.c&&!whSame(st,w.seat)&&!(st.w&&st.since!=null&&w.seat.since!=null&&st.since>w.seat.since))){
    if(!st||!whSame(st,w.seat)){s.pol.seat=JSON.parse(JSON.stringify(w.seat));s.pol.kage=s.pol.seat.n;}
  }
}
function whSeatTick(y){ // diverged village: the holder leaves only by death or the end of their own term
  var p=S.pol,v=S.village,st=p.seat,w=whGet(S,v);
  if((!st||st.player)&&w&&w.seat&&!w.seat.player){st=p.seat=JSON.parse(JSON.stringify(w.seat));}
  if(!st||st.player){ // the previous player held it and is gone without a recorded successor
    var old=st&&st.player?st:{id:'player',n:'?',t:whTitle(v,(w&&w.playerNum)||0),player:1,num:w&&w.playerNum};
    whSucceed(y,old,'died');return;}
  var verb=null;
  if(whDead(st,y))verb='died';
  else if(st.until!=null&&y>st.until)verb=whDead({id:st.id},st.until+1)?'died':'stepped down';
  if(verb)whSucceed(y,st,verb);else p.kage=st.n;
}
// The ANBU can put forward its own qualified commander on an open ballot.
// Consult the real shortlist so injuries, exile, death and the outgoing seat apply.
function p4commandNominee(v,y,title,cands,names){
  if(typeof Growth==='undefined')return;
  var g=NPCSIM.candidates(v,'kage',{year:y,exclude:Object.keys(names)}).filter(c=>
    !cands.some(a=>a.id===c.id)&& (c.id==='char_itachi_uchiha'?Growth.eligible(c.id,'kage',y):Growth.veteran(c.id,y)));
  var nominee=g.find(c=>c.id==='char_itachi_uchiha')||g[0];
  if(nominee)cands.push({id:nominee.id,n:nominee.name,t:title,v:0});
}
function whPick(v,y,num,exclude){ // successor pool after history diverged: the canon Kage of this year only if they are alive and not the one leaving, plus village Jōnin
  var K=whTitle(v,num),cands=[],names={};(exclude||[]).forEach(function(n){names[n]=1;});
  if(window.VLEAD&&VLEAD.getDisplacedCanonKage){VLEAD.getDisplacedCanonKage(v,y).ids.forEach(function(id){names[id]=1;if(CHAR[id])names[CHAR[id].name]=1;});}
  var c=p4canon(v,y);if(c&&(names[c.c.name]||names[c.c.id]||!canonAlive(c.c,y)))c=p4canon(v,y+1); // the holder died in office: whoever history calls next is asked first
  if(c&&!names[c.c.name]&&!names[c.c.id]&&canonAlive(c.c,y)){cands.push({id:c.c.id,n:c.c.name,t:K,canon:1,v:0});names[c.c.name]=1;}
  var n=cands.length?1:2;
  p4people(S,Object.keys(names),n+2,y).filter(function(x){return !x.id||typeof hxAway!=='function'||!hxAway(x.id,y+2);}).slice(0,n).forEach(function(x){cands.push({id:x.id,n:x.n,t:K,v:0});});
  p4commandNominee(v,y,K,cands,names);
  return cands;
}
function whVote(cands){
  var canon=cands.filter(function(c){return c.canon;})[0];
  P4_COUNCIL_SEATS.forEach(function(seat){for(var i=0;i<seat[2];i++){var pick;
    if(canon){if(R()<0.66)pick=canon;else{var o=cands.filter(function(c){return !c.canon;});pick=o.length?pickA(o):canon;}}else pick=pickA(cands);
    pick.v+=seat[1];}});
  (canon&&R()<0.7?canon:pickA(cands.filter(function(c){return !c.canon;}).concat(canon?[]:[cands[0]]))).v+=P4_W.endorse;
  var best=cands[0];cands.forEach(function(c){if(c.v>best.v||(c.v===best.v&&c.canon))best=c;});return best;
}
function whSeatFor(v,y,best,num){
  var ns=best.id&&(best.canon||best.c)?p4mkSeat(S,y,{title:whTitle(v,num),c:{id:best.id,name:best.n}}):p4mkSeat(S,y,null,{id:best.id,n:best.n});
  ns.num=num;ns.t=whTitle(v,num);ns.since=y;ns.w=1;ns.wh=1;
  if(ns.c&&ns.id&&typeof TL!=='undefined'&&TL[ns.id]&&TL[ns.id][1]<999)ns.until=TL[ns.id][1]; // a canon holder serves until death, not until the canon handover
  else if(ns.c)ns.until=null;
  return ns;
}
function whSucceed(y,old,forced){ // succession in diverged history (or right after the player): next number = previous + 1
  var p=S.pol,v=S.village,K=VILLAGES[v].kage;
  if(!whDiverged(v))whStart(S,v,y,old&&old.player?null:null);
  var tl=typeof TL!=='undefined'&&old.id&&TL[old.id];
  var verb=forced||(whDead(old,y)?'died':(old.c?(tl&&tl[1]<y?'died':'stepped down'):old.id?'stepped down':(R()<0.5?'died':'stepped down')));
  var num=whNextNum(v,old),cands=whPick(v,y,num,[old.n]);
  var T={old:old,verb:verb,cands:cands,y:y,K:K,stand:false,done:false,wh:1,num:num};
  p.succ=(p.succ||0)+1;
  var oldT=old.num?whTitle(v,old.num):(old.player?whTitle(v,num-1):old.t);
  var who=verb==='died'?oldT:oldT+' '+old.n;
  var intro='The '+who+' has '+verb+'. The Jōnin council votes for the next '+K+'.';
  if(S.alive&&p4canKage(S).ok&&y>=(p.noOffer||0)){
    queueModal({title:'Succession: stand as candidate?',tag:'Council vote',text:intro+' Candidates so far: '+cands.map(function(c){return c.n;}).join(', ')+'.',
      choices:[{text:'Stand as candidate',fn:function(){T.stand=true;cands.push({id:'me',n:S.name,t:whTitle(v,num),me:1,v:0});p4askVote(T);}},
               {text:'Do not stand',fn:function(){p4askVote(T);}}]});
  }else p4askVote(T);
}
function whResolve(T,myPick){
  if(T.done)return;T.done=true;var p=S.pol,v=S.village,cands=T.cands,num=T.num,KT=whTitle(v,num);
  var canon=cands.filter(function(c){return c.canon;})[0],me=cands.filter(function(c){return c.me;})[0];
  var pMe=0;if(me){pMe=clamp(0.28+(S.villageStanding-70)/100*0.5+Math.min(S.rep,150)/150*0.12+(p4lead(S)?0.06:0)+(p4has(S,'clan_head')?0.05:0)+(window.KP&&KP.voteMod?KP.voteMod(S):0),0.1,0.62);}
  function npcPick(){if(me&&R()<pMe)return me;if(canon){if(R()<0.66)return canon;var o=cands.filter(function(c){return !c.canon&&!c.me;});return o.length?pickA(o):canon;}
    var g=cands.filter(function(c){return !c.me;});return pickA(g.length?g:cands);}
  P4_COUNCIL_SEATS.forEach(function(seat){for(var i=0;i<seat[2];i++)npcPick().v+=seat[1];});
  p4endorse(T).v+=P4_W.endorse;
  var w=S.alive?p4playerWeight(S):0;if(w>0&&myPick)myPick.v+=w;
  var best=cands[0];cands.forEach(function(c){if(c.v>best.v||(c.v===best.v&&c.canon))best=c;});
  var tally=p4tallyText(cands),oldT=T.old.num?whTitle(v,T.old.num):(T.old.player?whTitle(v,num-1):T.old.t);
  var head='🏯 The '+(T.verb==='died'?oldT:oldT+' '+T.old.n)+' '+T.verb+'. ';
  var w0=whGet(S,v);if(w0){var lastE=w0.line[w0.line.length-1];if(lastE&&lastE.to==null){lastE.to=T.y;lastE.end=T.verb;}}
  if(best.me){
    S.posts=S.posts.filter(function(x){return P4_LEAD.indexOf(x)<0;});if(S.anbu){log('🎭 You leave the ANBU to lead the village.','info');S.anbu=null;}
    promote('kage','The Jōnin council votes you in as '+KT+'.');S.villageStanding=clamp(S.villageStanding+5,0,100);
    p.seat={id:'player',n:S.name,t:KT,num:num,until:null,c:0,player:1,since:T.y};p.kage=S.name;p.kageFrom=T.y;p.override=1;if(!p4has(S,'kage'))S.posts.push('kage');p4mark();
    log(head+'You are voted in as '+KT+'. '+tally+'.','good');
  }else{
    var ns=whSeatFor(v,T.y,best,num);p.seat=ns;p.kage=ns.n;
    log(head+best.n.replace(' ('+best.t+')','')+' is voted in as '+KT+'. '+tally+'.','info');
  }
  if(!(HEADLESS||window.SL_AUTO))queueModal({title:'Council vote result',tag:'Succession',text:(best.me?'You are the new '+KT+'.':best.n+' is the new '+KT+'.')+'\n'+tally,choices:[{text:'Continue'}]});
  p.lastTally=tally;whSync(S);p4rerender();
}

/* ---------- yearly tick (called once from ageUp) ---------- */
function politicsYear(){
  if(!S||!S.alive)return; p4ensure(S); var p=S.pol,y=curYear();
  // standing drift
  var dr=clamp(Math.round((S.rep-p.lastRep)/2),-3,4);p.lastRep=S.rep;
  S.villageStanding=clamp(S.villageStanding+dr+(S.anbu?1:0)+(p4lead(S)||S.rank==='kage'?1:0)+(S.villageStanding>80&&R()<0.3?-1:0)+(S.villageStanding<30&&R()<0.3?1:0),0,100);
  if(S.clan!=='clanless')S.clanStanding=clamp(S.clanStanding+(p4has(S,'clan_head')?1:0)+(S.clanStanding>55&&R()<0.25?-1:S.clanStanding<45&&R()<0.25?1:0),0,100);
  if(p4lead(S)||S.rank==='kage'){var stip=S.rank==='kage'?8000:3000;S.ryo+=stip;}
  p4seatTick();
  if(S.age<12&&(RANK_IDX[S.rank]||0)<3)return;
  // Special Jōnin selection
  if(p4canSpJonin(S).ok&&y>=p.sjNext&&R()<0.5){p.sjNext=y+3;var t=p4top(S);
    queueModal({title:'Special Jōnin',tag:'Promotion',text:'The Jōnin Commander has watched your work. The village wants you as a Special Jōnin: a specialist trusted with jōnin-level missions in one field.',
      choices:[t[0],t[1]].map(function(k){return {text:'Accept: '+STAT_LABEL[k]+' specialist',fn:function(){p.spec=k;S.stats[k]=clamp(S.stats[k]+3,0,100);promote('spjonin','You are named a '+STAT_LABEL[k]+' specialist.');}};}).concat([{text:'Stay a Chūnin for now'}])});}
  // ANBU selection (not a rank)
  if(p4canAnbu(S).ok&&!S.anbuDeclined&&S.age<=40&&y>=p.anbuNext&&R()<0.1){p.anbuNext=y+5;
    queueModal({title:'A white mask on your table',tag:'ANBU',text:'No note, just a porcelain mask. The ANBU only choose loyal shinobi. Joining means secret, team-only missions in the Kage\'s shadow.',
      choices:[{text:'Put on the mask',fn:function(){p4pickMask();}},{text:'Leave it on the table',fn:function(){S.villageStanding=clamp(S.villageStanding-1,0,100);S.anbuDeclined=curYear();log('🎭 You leave the mask. The ANBU will not invite you again. You can still take the entrance mission yourself.','info');}}]});}
  // Leadership posts (council appointment when vacant)
  if(S.rank==='jonin'&&!p4lead(S)&&S.villageStanding>=65&&y>=(p.postNext||0)&&R()<0.12){
    var ids=['jonin_cmdr','med_head','intel_head'].filter(function(id){return P4_POSTS[id].req(S);});
    if(ids.length){var id=pickA(ids);p.postNext=y+4;queueModal({title:P4_POSTS[id].n+' wanted',tag:'Appointment',text:(p4held(id)?p4held(id)+' is leaving the post of '+P4_POSTS[id].n:'The post of '+P4_POSTS[id].n+' is vacant')+', and the council names you. Leadership heads sit on the council.',
      choices:[{text:'Accept the post',fn:function(){p4givePost(id);}},{text:'Decline',fn:function(){S.villageStanding=clamp(S.villageStanding-2,0,100);}}]});}}
  // Clan head by birth
  if(S.clan!=='clanless'&&p.mf&&!p4has(S,'clan_head')&&S.age>=18&&R()<0.07+cbBook().votes/100){
    queueModal({title:'Head of the '+cname(S.clan),tag:'Clan',text:'The clan head has stepped down. As the heir of the main family, the elders name you head of the clan.',
      choices:[{text:'Accept',fn:function(){p4givePost('clan_head');S.clanStanding=clamp(S.clanStanding+5,0,100);}},{text:'Refuse for now',fn:function(){S.clanStanding=clamp(S.clanStanding-5,0,100);}}]});}
  // Kage retirement
  if(S.rank==='kage'&&S.age>=62&&R()<0.25)queueModal({title:'Time to step down?',tag:'Kage',text:'The elders hint that it is time for a younger '+VILLAGES[S.village].kage+'.',choices:[{text:'Step down',fn:function(){p4stepDown();}},{text:'Stay on',fn:function(){S.villageStanding=clamp(S.villageStanding-3,0,100);}}]});
  // ANBU Commander vacancy
  if(S.anbu&&S.anbu.rank===2&&S.anbu.missions>=12&&S.level>=30&&!p4lead(S)&&R()<0.3)
    queueModal({title:'ANBU Commander',tag:'ANBU',text:(p4held('anbu_cmdr')?p4held('anbu_cmdr')+', the ANBU Commander,':'The ANBU Commander')+' is retiring and names you as successor. The Commander is always a Jōnin.',choices:[{text:'Accept command',fn:function(){S.anbu.rank=3;p4givePost('anbu_cmdr');}},{text:'Stay a team leader',fn:function(){}}]});
  // Council meeting
  if(p4council(S)&&R()<0.6)p4meeting();
  p4mark();
}
function p4held(id){var h=window.NPCSIM?NPCSIM.holder(S.village,id):null;return h&&!h.me?h.name:'';}
/* the Kage fills the chairs of the village: one change of each post a year */
function p4appoint(post){
  if(!S||!S.alive||S.rank!=='kage'||!window.NPCSIM||!NPCSIM.POSTS[post])return false;var y=curYear(),A=S.pol.ap||(S.pol.ap={}),h=NPCSIM.holder(S.village,post);
  if(A[post]===y){toast('You already changed this post this year.');return false;}
  var L=NPCSIM.candidates(S.village,post,{count:4,exclude:h?[h.id]:[]});if(!L.length){toast('Nobody else is fit for this post right now.');return false;}
  queueModal({title:NPCSIM.postName(post),tag:'Appointment',text:(h?h.name+' holds the post. Whoever you replace will remember it.':'The chair is empty.')+' Whom do you name?',
    choices:L.map(function(g){return {text:g.name+' · '+g.rankName+', level '+g.lv+', age '+g.age,fn:function(){if(NPCSIM.appoint(S.village,post,g.id)){A[post]=y;log('🏛️ You name '+g.name+' '+NPCSIM.postName(post)+(h?' in place of '+h.name:'')+'.','info');}p4refresh();}};}).concat([{text:h?'Keep '+h.name:'Decide later'}])});
  return true;}
function p4pickMask(){
  var sel=P4_MASKS[0].id;
  var h='<div class="p4-masks">'+P4_MASKS.map(function(m,i){return '<button type="button" class="p4-mask'+(i?'':' on')+'" data-p4mask="'+m.id+'" aria-label="'+m.n+' mask">'+m.e+'</button>';}).join('')+'</div>'+
    '<label class="p4-lbl" for="p4-cn">Codename</label><input id="p4-cn" class="p4-in" maxlength="16" value="'+esc(P4_MASKS[0].n)+'" autocomplete="off">';
  queueModal({title:'Choose your mask and codename',tag:'ANBU',html:h,text:'Inside the ANBU nobody uses your real name.',choices:[{text:'Confirm',fn:function(){
    var b=document.querySelector&&document.querySelector('.p4-mask.on'),inp=document.getElementById&&document.getElementById('p4-cn');
    var mid=(b&&b.getAttribute&&b.getAttribute('data-p4mask'))||(HEADLESS||window.SL_AUTO?pickA(P4_MASKS).id:sel),m=P4_MASKS.filter(function(x){return x.id===mid;})[0]||P4_MASKS[0];
    var cn=(inp&&typeof inp.value==='string'&&inp.value.trim())||m.n;cn=cn.replace(/[<>&"]/g,'').slice(0,16)||m.n;
    S.anbu={rank:0,codename:cn,mask:m.id,missions:0,story:0};log('🎭 You joined the ANBU as “'+cn+'”.','good');p4refresh();}}]});
}
function p4seatTick(){
  if(!S.pol)p4ensure(S);
  if(window.CRISIS&&(CRISIS.active()||CRISIS.plan()))return;   // v0.5.186: who leads is decided by the crisis; it calls this again when it ends
  var p=S.pol,y=curYear(),v=S.village;if(!v||v==='village_none')return;
  if(S.rank==='kage'){if(!p.seat||!p.seat.player)p.seat={id:'player',n:S.name,t:VILLAGES[v].kage,until:null,c:0,player:1};p.kage=S.name;whSync(S);return;}
  if(whDiverged(v)){whSeatTick(y);whSync(S);return;}   // v0.2.26: diverged history follows the save, not canon
  var cur=p4canon(v,y),st=p.seat;
  if(!st||st.player){p.seat=p4mkSeat(S,y,cur);p.kage=p.seat.n;return;}   // new life, or the player left office: re-seed quietly
  var why=null;
  if(cur){if(st.id!==cur.c.id)why='handover';}                     // canon holder changed (tl2)
  else if(st.c){var nxc=p4canonNext(v,y);if(!(nxc&&nxc.c.id===st.id&&canonAlive(st.id,y)))why='gap';}  // canon Kage's term/death passed and tl2 has no successor this year
  else if(y>st.until||whDead(st,y))why='term';                     // a stand-in reached the end of his life or tenure
  if(why)p4succeed(y,cur,st);
  else p.kage=st.n;
  whSync(S);
}
/* ---- Kage succession: the seat opens ONLY when its holder dies or steps down; the Jōnin COUNCIL votes, weighted by rank ----
   Council weights: Special Jōnin 1 · Jōnin 2 · leadership post / commander 3 · clan head 3 · elders & advisors 4 · outgoing Kage's endorsement 4.
   Council make-up: 3 Special Jōnin, 6 Jōnin, 2 post holders, 2 clan heads, 2 elders = 33, plus the endorsement (4) = 37, plus your own weighted vote. */
var P4_W={spjonin:1,jonin:2,post:3,clan_head:3,elder:4,endorse:4};
var P4_COUNCIL_SEATS=[['Special Jōnin',1,3],['Jōnin',2,6],['post holder',3,2],['clan head',3,2],['elder',4,2]];
function p4playerWeight(s){s=p4in(s);var w=s.rank==='spjonin'?P4_W.spjonin:['jonin','kage'].indexOf(s.rank)>=0?P4_W.jonin:0;
  if(w&&p4lead(s))w=Math.max(w,P4_W.post);if(w&&p4has(s,'clan_head'))w=Math.max(w,P4_W.clan_head);return w;}
function p4rerender(){if(HEADLESS)return;try{render();p4refresh();}catch(e){}} // header bars + Next rank update at once (no stale 'Kage: when the seat opens')
function p4tallyText(cands){return 'Council vote: '+cands.slice().sort(function(a,b){return b.v-a.v;}).map(function(c){return (c.me?'You':c.n.replace(' ('+c.t+')',''))+' '+c.v;}).join(', ');}
function p4succeed(y,cur,old,forced){
  if(old&&(old.player||whDiverged(S.village)))return whSucceed(y,old,forced);
  var p=S.pol,v=S.village,K=VILLAGES[v].kage,tl=typeof TL!=='undefined'&&old.id&&TL[old.id];
  var verb=forced||(whDead(old,y)||(old.c&&tl&&tl[1]<y&&!canonAlive(old.id,y))?'died':old.id||old.c?'stepped down':(R()<0.5?'died':'stepped down'));
  var target=cur?{c:cur.c,title:cur.title}:p4canonNext(v,y);      // canon successor (incl. one who takes office after a gap year)
  var pre=null;if(!p4tl2()){pre=p4mkSeat(S,y,null);target={c:{id:null,name:pre.n},title:pre.t,pre:1};} // v0.2.14: internal designated successor
  var cands=[];
  if(target)cands.push({id:target.c.id,n:target.c.name,t:target.title,canon:1,pre:target.pre?pre:null,v:0});
  var n=target?1:ri(1,2),names={};            // the designated successor always faces at least one rival
  names[old.n]=1;if(target)names[target.c.name]=1;
  var ppl=p4people(S,Object.keys(names),target?2:n,y);if(target)ppl=[p4rival(ppl)];
  ppl.forEach(function(x){cands.push({id:x.id,n:x.n,t:K,v:0});});
  p4commandNominee(v,y,K,cands,names);
  var T={old:old,verb:verb,cands:cands,y:y,K:K,stand:false,done:false};
  p.succ=(p.succ||0)+1;
  var who=verb==='died'?old.t:old.t+' '+old.n;   // a Kage who died is named by title only (tl2: no dead canon names in the log)
  var intro='The '+who+' has '+verb+'. The Jōnin council votes for the next '+K+'.';
  if(S.alive&&p4canKage(S).ok&&y>=(p.noOffer||0)){
    queueModal({title:'Succession: stand as candidate?',tag:'Council vote',text:intro+' Candidates so far: '+cands.map(function(c){return c.n;}).join(', ')+'.',
      choices:[{text:'Stand as candidate',fn:function(){T.stand=true;cands.push({id:'me',n:S.name,t:K,me:1,v:0});p4askVote(T);}},
               {text:'Do not stand',fn:function(){p4askVote(T);}}]});
  }else p4askVote(T);
}
function p4askVote(T){
  var w=S.alive?p4playerWeight(S):0;
  if(w>0&&T.cands.length>1&&!(HEADLESS||window.SL_AUTO)){
    queueModal({title:'Your council vote',tag:'Council vote · weight '+w,text:'Cast your weighted vote ('+w+') for the next '+T.K+'.',
      choices:T.cands.map(function(c){return {text:'Vote for '+(c.me?'yourself':c.n),fn:function(){p4resolve(T,c);}};})});
  }else p4resolve(T,w>0&&T.stand?T.cands.filter(function(c){return c.me;})[0]:null);
}
function p4endorse(T){ // the outgoing Kage endorses the canon successor (most of the time) or a rival
  var c=T.cands.filter(function(x){return x.canon;})[0];
  if(c&&R()<0.7)return c;var o=T.cands.filter(function(x){return !x.canon&&!x.me;});return o.length?pickA(o):(c||pickA(T.cands));}
function p4resolve(T,myPick){
  if(T.wh)return whResolve(T,myPick);
  if(T.done)return;T.done=true;var p=S.pol,cands=T.cands,K=T.K;
  var canon=cands.filter(function(c){return c.canon;})[0],me=cands.filter(function(c){return c.me;})[0];
  var pMe=0;if(me){pMe=clamp(0.28+(S.villageStanding-70)/100*0.5+Math.min(S.rep,150)/150*0.12+(p4lead(S)?0.06:0)+(p4has(S,'clan_head')?0.05:0)+(window.KP&&KP.voteMod?KP.voteMod(S):0),0.1,0.62);}
  function npcPick(){
    if(me&&R()<pMe)return me;
    if(canon){if(R()<0.66)return canon;var o=cands.filter(function(c){return !c.canon&&!c.me;});return o.length?pickA(o):canon;}
    var g=cands.filter(function(c){return !c.me;});return pickA(g.length?g:cands);
  }
  P4_COUNCIL_SEATS.forEach(function(seat){for(var i=0;i<seat[2];i++)npcPick().v+=seat[1];});
  p4endorse(T).v+=P4_W.endorse;
  // while history is untouched the elders do not leave the known successor to chance; your actions can also put a loyal Itachi on the ballot
  if(canon){var top=cands.filter(function(c){return !c.me&&!c.canon&&c.id!=='char_itachi_uchiha'&&c.v>canon.v;})[0];if(top){var tv=top.v;top.v=canon.v;canon.v=tv;}}
  var w=S.alive?p4playerWeight(S):0;if(w>0&&myPick)myPick.v+=w;
  // winner; ties go to the canon successor, then the candidate with most support
  var best=cands[0];cands.forEach(function(c){if(c.v>best.v||(c.v===best.v&&c.canon))best=c;});
  var tally=p4tallyText(cands),head='🏯 The '+(T.verb==='died'?T.old.t:T.old.t+' '+T.old.n)+' '+T.verb+'. ';
  if(best.me){
    S.posts=S.posts.filter(function(x){return P4_LEAD.indexOf(x)<0;});if(S.anbu){log('🎭 You leave the ANBU to lead the village.','info');S.anbu=null;}
    promote('kage','The Jōnin council votes you in as '+K+'.');S.villageStanding=clamp(S.villageStanding+5,0,100);
    p.seat={id:'player',n:S.name,t:K,until:null,c:0,player:1};p.kage=S.name;p.kageFrom=T.y;p.override=1;if(!p4has(S,'kage'))S.posts.push('kage');p4mark();
    log(head+'You are voted in as '+K+'. '+tally+'.','good');
    p4rerender();
  }else{
    var ns;
    if(best.pre){ns=best.pre;ns.d=1;}
    else if(best.canon)ns=p4mkSeat(S,T.y,{title:best.t,c:{id:best.id,name:best.n}});
    else ns=p4mkSeat(S,T.y,null,{id:best.id,n:best.n});
    if(canon&&!best.canon&&!best.pre&&!whDiverged(S.village)){ // your vote chose somebody else: from here on the village follows this save, not canon
      whStart(S,S.village,T.y,T.old);ns.until=Math.max(ns.until||0,T.y+ri(10,22));}
    ns.w=1;if(ns.since==null||!ns.c)ns.since=T.y;
    p.seat=ns;p.kage=ns.n;
    log(head+best.n.replace(' ('+best.t+')','')+' is voted in as '+best.t+'. '+tally+'.','info');
  }
  if(!(HEADLESS||window.SL_AUTO))queueModal({title:'Council vote result',tag:'Succession',text:(best.me?'You are the new '+K+'.':best.n+' is the new '+best.t+'.')+'\n'+tally,choices:[{text:'Continue'}]});
  p.lastTally=tally;
  try{whSync(S);}catch(e){}
}
function p4stepDown(){ // the player steps down: the seat opens and the council votes (the player endorses a successor)
  if(S.rank!=='kage')return;var y=curYear(),v=S.village,K=VILLAGES[v].kage,old={id:'player',n:S.name,t:K,c:0,player:1};
  S.rank='jonin';S.posts=S.posts.filter(function(x){return x!=='kage';});S.pol.override=0;S.pol.noOffer=y+10;   // the one who stepped down does not stand in this council vote
  p4succeed(y,p4canon(v,y),old,'stepped down');p4refresh();}
function p4vacate(){ // the player dies in office: the seat opens and the Jōnin council votes (NPC council only); the heir's new life picks up the result
  var y=curYear(),v=S.village,K=VILLAGES[v].kage,cur=p4canon(v,y),names={};names[S.name]=1;
  if(window.VLEAD&&VLEAD.getDisplacedCanonKage){VLEAD.getDisplacedCanonKage(v,y).ids.forEach(function(id){names[id]=1;if(CHAR[id])names[CHAR[id].name]=1;});}
  if(cur&&cur.c&&(names[cur.c.id]||names[cur.c.name]))cur=null;
  var nxt=p4canonNext(v,y);if(nxt&&nxt.c&&(names[nxt.c.id]||names[nxt.c.name]))nxt=null;
  var target=cur?{c:cur.c,title:cur.title}:nxt,pre=null;
  if(!p4tl2()){pre=p4mkSeat(S,y,null);target={c:{id:null,name:pre.n},title:pre.t};}
  var cands=[];if(target)cands.push({id:target.c.id,n:target.c.name,t:target.title,canon:1,pre:pre,v:0});
  var n=target?1:2;if(target)names[target.c.name]=1;
  var ppl=p4people(S,Object.keys(names),2,y);if(target)ppl=[p4rival(ppl)];
  ppl.slice(0,n).forEach(function(x){cands.push({id:x.id,n:x.n,t:K,v:0});});
  p4commandNominee(v,y,K,cands,names);
  var canon=cands.filter(function(c){return c.canon;})[0];
  P4_COUNCIL_SEATS.forEach(function(seat){for(var i=0;i<seat[2];i++){var pick;
    if(canon){if(R()<0.66)pick=canon;else{var o=cands.filter(function(c){return !c.canon;});pick=o.length?pickA(o):canon;}}else pick=pickA(cands);
    pick.v+=seat[1];}});
  (canon&&R()<0.7?canon:pickA(cands.filter(function(c){return !c.canon;}).concat(canon?[]:[cands[0]]))).v+=P4_W.endorse;
  var best=cands[0];cands.forEach(function(c){if(c.v>best.v||(c.v===best.v&&c.canon))best=c;});
  var ns=best.pre?best.pre:(best.canon?p4mkSeat(S,y,{title:best.t,c:{id:best.id,name:best.n}}):null);
  if(!ns)ns=p4mkSeat(S,y,null,{id:best.id,n:best.n});if(best.pre)ns.d=1;
  if((S.pol.seat&&S.pol.seat.player)||whDiverged(v)){ // v0.2.26: the successor is numbered one above the player, never by the canon title
    whSync(S);var nn=whNextNum(v,(S.pol.seat&&S.pol.seat.player)?S.pol.seat:{player:1,num:(whGet(S,v)||{}).playerNum});
    ns.num=nn;ns.t=whTitle(v,nn);ns.since=y;ns.wh=1;if(ns.c&&ns.id&&typeof TL!=='undefined'&&TL[ns.id]&&TL[ns.id][1]<999)ns.until=TL[ns.id][1];else if(ns.c)ns.until=null;
    best.t=ns.t;
    var w0=whGet(S,v);if(w0){var lastE=w0.line[w0.line.length-1];if(lastE&&lastE.player&&lastE.to==null){lastE.to=y;lastE.end='died';}}
  }
  p4heir={v:v,y:y,seat:ns};S.posts=S.posts.filter(function(x){return x!=='kage';});S.pol.override=0;
  log('🏯 The '+K+' '+S.name+' dies in office. '+best.n+' is voted in as '+best.t+'. '+p4tallyText(cands)+'.','info');}
if(typeof die==='function'&&!die.p4){var p4die=die;die=function(){try{if(S&&S.alive&&S.rank==='kage'&&S.pol)p4vacate();}catch(e){}return p4die.apply(this,arguments);};die.p4=1;}
function p4meeting(){
  addMerit(1);var p=S.pol,pool=P4_COUNCIL.filter(function(c){return !p.seen[c.id];});if(!pool.length){p.seen={};pool=P4_COUNCIL.slice();}
  var c=pickA(pool);p.seen[c.id]=1;var role=S.rank==='kage'?'As '+VILLAGES[S.village].kage+', the final word is yours.':'You have a seat at the table.';
  queueModal({title:'Council: '+c.t,tag:'Council meeting',text:c.x+' '+role,choices:c.c.map(function(o){return {text:o[0],fn:function(){var fx=o[1];if(S.rank!=='kage'&&R()<0.35){log('🏛️ Council — '+c.t+': you argued to “'+o[0].toLowerCase()+'”, but the council overrules you.','info');return;}p4fx(fx);log('🏛️ Council — '+c.t+': '+(S.rank==='kage'?'you rule: ':'the elders side with you: ')+o[0].toLowerCase()+'.'+p4fxText(fx),'info');}};})});
}
/* player actions from the screen */
function p4anbuMission(){
  p4ensure(S);var a=S.anbu,p=S.pol,y=curYear();if(!a||!S.alive)return false;
  if(p.amYear!==y){p.amYear=y;p.am=0;} if(p.am>=2){toast('ANBU missions this year: 2/2. Age up!');return false;}
  p.am++;addMerit(1);var st=P4_ANBU_STORY[a.story%P4_ANBU_STORY.length],loop=a.story>=P4_ANBU_STORY.length,diff=st.d+a.rank*6+(loop?10:0);
  queueModal({title:(loop?'Operation: ':'')+st.t,tag:'ANBU squad mission · '+P4_ANBU_RANKS[a.rank],text:st.x+' Your squad waits for your call.',choices:st.a.map(function(txt,i){return {text:txt,fn:function(){
    var ch=clamp(0.55+(power()-diff)/50+(i===0?0.03:-0.03)*(R()<0.5?1:-1),0.1,0.95);
    if(R()<ch){a.missions++;a.story++;gainXP(120+a.rank*60,'ANBU mission');S.ryo+=ri(2000,5000)*(a.rank+1);S.villageStanding=clamp(S.villageStanding+2,0,100);log('🎭 ANBU mission “'+st.t+'” succeeded. The squad returns unseen.','good');p4anbuRank();}
    else{injure(pickA(['deep cut','cracked ribs','chakra burns']),1,ri(10,22));S.villageStanding=clamp(S.villageStanding-1,0,100);log('🎭 ANBU mission “'+st.t+'” went wrong. Your squad pulled you out.','bad');}
    p4refresh();}};})});
  return true;
}
function p4anbuRank(){var a=S.anbu;if(a.rank===0&&a.missions>=3){a.rank=1;log('🎭 You are now a full ANBU operative.','good');}else if(a.rank===1&&a.missions>=8&&S.level>=25){a.rank=2;log('🎭 You now lead your own ANBU squad.','good');}}
function p4leaveAnbu(){if(!S.anbu)return;if(p4has(S,'anbu_cmdr'))S.posts=S.posts.filter(function(x){return x!=='anbu_cmdr';});log('🎭 You hung up the mask and left the ANBU.','info');S.anbu=null;p4refresh();}
function p4overthrow(){
  p4ensure(S);if(!p4canOverthrow(S).ok||!useAction())return false;S.pol.ovNext=curYear()+3;
  queueModal({title:'Challenge the clan head',tag:'Clan',text:'You call out the head of the '+cname(S.clan)+' in front of the elders. There is no going back.',choices:[{text:'Fight for the clan',fn:function(){
    var me=power()+S.clanStanding*0.3+ri(-10,10),head=25+S.level*0.4+ri(0,30);
    if(me>head){p4givePost('clan_head');S.clanStanding=clamp(S.clanStanding+5,0,100);S.villageStanding=clamp(S.villageStanding-3,0,100);log('⚔️ You defeated the clan head and took the clan.','good');}
    else{S.clanStanding=clamp(S.clanStanding-20,0,100);injure('humiliating defeat',1,ri(10,20));log('⚔️ You challenged the clan head and lost.','bad');}p4refresh();}},
    {text:'Back down',fn:function(){S.clanStanding=clamp(S.clanStanding-5,0,100);p4refresh();}}]});
  return true;
}

/* ---------- UI ---------- */
function p4bar(lbl,v,col){return '<div class="bar p4-bar">'+lbl+' <b style="color:var(--text)">'+Math.round(v)+'</b><div class="tr"><div class="fi" style="width:'+clamp(v,0,100)+'%;background:'+col+'"></div></div></div>';}
function p4mask(id){var m=P4_MASKS.filter(function(x){return x.id===id;})[0]||P4_MASKS[0];return m.e;}
function p4rows(c){return '<div class="p4-req">'+c.parts.map(function(x){return '<span class="chip '+(x.ok?'ok':'no')+'">'+(x.ok?'✓ ':'')+esc(x.t)+'</span>';}).join('')+'</div>';}
function p4btn(a,label,sub,dis){return '<button class="btn" data-p4="'+a+'"'+(dis?' disabled':'')+'><span>'+label+(sub?'<small>'+sub+'</small>':'')+'</span></button>';}
/* Ninja-tab card (one line hook in ninjaTab) */
function politicsCard(){
  if(!S)return ''; p4ensure(S);
  if(window.WS&&WS.active()){
    return '<h3>Clan standing</h3><div class="card">'+(S.clan!=='clanless'?p4bar('🏮 Clan standing',S.clanStanding,'var(--gold)'):'<div class="muted">No clan · '+esc(vname(S.village))+'</div>')+'</div>'+p4btn('open','🏛️ Clan rank &amp; headship','Warring States rank path &amp; clan headship');
  }
  var bits=[];
  if(S.anbu)bits.push(p4mask(S.anbu.mask)+' '+esc(S.anbu.codename)+' · '+P4_ANBU_RANKS[S.anbu.rank]);
  S.posts.forEach(function(id){if(P4_POSTS[id])bits.push('🏛️ '+P4_POSTS[id].n);});
  return '<h3>Village & clan</h3><div class="card">'+p4bar('🏯 Village standing',S.villageStanding,'var(--accent2)')+(S.clan!=='clanless'?p4bar('🏮 Clan standing',S.clanStanding,'var(--gold)'):'')+
    (bits.length?'<div class="muted" style="margin-top:6px">'+bits.join(' · ')+'</div>':'')+'</div>'+p4btn('open','🏛️ Leadership','Overview, Kage office, commanders, village roster &amp; council');
}
/* ---- Current Kage of the five great villages (King's addition) ---- */
var P4_FIVE=[['village_konoha','Hokage'],['village_suna','Kazekage'],['village_kiri','Mizukage'],['village_kumo','Raikage'],['village_iwa','Tsuchikage']];
/* static canon list for v0.2.14 (no tl2) and for villages tl2 has no terms for (Iwa): [title, from, to, name, char id or null] */
var P4_STATIC_KAGE={
  village_konoha:[['First Hokage',0,26,'Hashirama Senju','char_hashirama_senju'],['Second Hokage',27,32,'Tobirama Senju','char_tobirama_senju'],['Third Hokage',33,60,'Hiruzen Sarutobi','char_hiruzen_sarutobi'],
    ['Fourth Hokage',61,62,'Minato Namikaze','char_minato_namikaze'],['Third Hokage',63,75,'Hiruzen Sarutobi','char_hiruzen_sarutobi'],['Fifth Hokage',76,79,'Tsunade','char_tsunade_senju'],
    ['Sixth Hokage',80,94,'Kakashi Hatake','char_kakashi_hatake'],['Seventh Hokage',95,999,'Naruto Uzumaki','char_naruto_uzumaki']],
  village_suna:[['First Kazekage',0,12,'Reto','char_reto_kazekage'],['Second Kazekage',13,24,'Shamon','char_shamon_kazekage'],['Third Kazekage',25,57,'The Third Kazekage','char_third_kazekage'],['Fourth Kazekage',58,75,'Rasa','char_rasa_kazekage'],['Fifth Kazekage',76,999,'Gaara','char_gaara_kazekage']],
  village_kiri:[['First Mizukage',0,15,'Byakuren','char_byakuren_mizukage'],['Second Mizukage',16,32,'Gengetsu Hōzuki','char_gengetsu_hozuki'],['Third Mizukage',33,60,'Third Mizukage','char_third_mizukage'],['Fourth Mizukage',61,76,'Yagura Karatachi','char_yagura_karatachi'],['Fifth Mizukage',77,94,'Mei Terumī','char_mei_terumi'],['Sixth Mizukage',95,999,'Chōjūrō','char_chojuro']],
  village_kumo:[['First Raikage',0,15,'A (First Raikage)','char_first_raikage'],['Second Raikage',16,32,'A (Second Raikage)','char_second_raikage'],['Third Raikage',33,59,'The Third Raikage','char_third_raikage'],['Fourth Raikage',60,94,'A (Fourth Raikage)','char_a_yotsuki'],['Fifth Raikage',95,999,'Darui','char_darui']],
  village_iwa:[['First Tsuchikage',0,16,'Ishikawa','char_ishikawa_tsuchikage'],['Second Tsuchikage',17,32,'Mū','char_mu_tsuchikage'],['Third Tsuchikage',33,95,'Ōnoki','char_onoki_tsuchikage'],['Fourth Tsuchikage',96,999,'Kurotsuchi','char_kurotsuchi']]};
function p4aliveAt(id,y){if(!id)return true;if(p4tl2())return canonAlive(id,y);var t=typeof TL!=='undefined'&&TL[id];return t?y>=t[0]&&y<=t[1]:true;}
function p4kageNow(v,y){ // {t,n,since} or null (vacant)
  if(S&&S.village===v&&(S.rank==='kage'||(S.pol&&S.pol.seat&&S.pol.seat.player))){var stP=S.pol&&S.pol.seat,akP=window.VLEAD&&VLEAD.getActiveKage?VLEAD.getActiveKage(v,y):null;return {t:(stP&&stP.t&&stP.t!=='x')?stP.t:(akP?akP.title:((VILLAGES[v]&&VILLAGES[v].kage)||'Kage')),n:S.name,since:S.pol&&S.pol.kageFrom!=null?S.pol.kageFrom:y,player:1};}
  if(p4tl2()&&typeof KAGE_TERMS!=='undefined'&&KAGE_TERMS[v]){var k=p4canon(v,y);return k?{t:k.title,n:k.c.name,since:k.start}:null;}
  var L=P4_STATIC_KAGE[v]||[],hit=null;L.forEach(function(r){if(y>=r[1]&&y<=r[2]&&p4aliveAt(r[4],y))hit=r;});
  return hit?{t:hit[0],n:hit[3],since:hit[1]}:null;}
function p4tn(t,n){t=String(t||'');n=String(n||'');var x=n.replace(' ('+t+')','');return x.indexOf(t)>=0?x:(t+' '+x).trim();} // 'Fourth Raikage A', not 'Fourth Raikage A (Fourth Raikage)'
function p4currentKageHTML(){
  if(!S)return '';var y=curYear(),rows=P4_FIVE.map(function(f){
    var v=f[0],title=(VILLAGES[v]&&VILLAGES[v].kage)||f[1],line,mine=v===S.village;
    if(mine&&S.alive&&S.rank==='kage')line='<b>'+esc(title)+' '+esc(S.name)+'</b> <span class="chip ok">You</span><div class="muted">since year '+esc(S.pol&&S.pol.kageFrom!=null?S.pol.kageFrom:y)+'</div>';
    else if(mine&&S.pol&&S.pol.seat&&!S.pol.seat.player&&(p4tl2()||S.pol.seat.d||S.pol.seat.w)){var st=S.pol.seat;
      line='<b>'+esc(p4tn(st.t||title,st.n))+'</b><div class="muted">since year '+esc(st.since!=null?st.since:y)+'</div>';}
    else{var k=p4kageNow(v,y);
      if(!k&&mine&&S.pol&&S.pol.seat&&!S.pol.seat.player){var gs=S.pol.seat;k={t:gs.t||title,n:gs.n,since:gs.since!=null?gs.since:y};}   // gap year: whoever the council voted in
      if(!k&&!mine&&window.NPCSIM){var ak=NPCSIM.acting(v);if(ak)k={t:'Acting '+title,n:ak.name,since:ak.since};}
      line=k?'<b>'+esc(p4tn(k.t,k.n))+'</b><div class="muted">since year '+esc(k.since)+'</div>':'<b>'+esc(title)+'</b><div class="muted">Seat vacant — council convening</div>';}
    return '<div class="p4-kv" data-p4v="'+v+'"><span class="p4-kve">'+esc((VILLAGES[v]&&VILLAGES[v].e)||'🏯')+'</span><div><div class="muted p4-kvn">'+esc(vname(v))+'</div>'+line+'</div></div>';}).join('');
  return '<h3>Current Kage</h3><div class="card p4-kages" id="p4-kages"><div class="muted">Year '+esc(y)+'</div>'+rows+'</div>';}
function p4screenHTML(){
  var y=curYear();
  if(window.WS&&WS.active()){
    var wh='<div class="p4-top"><b>🏛️ Clan rank &amp; headship</b><button class="p4-x" data-p4="close" aria-label="Close">✕</button></div><div class="p4-body">';
    wh+='<div class="card">'+(S.clan!=='clanless'?p4bar('🏮 Clan standing',S.clanStanding,'var(--gold)'):'')+'<div class="muted" style="margin-top:6px">'+esc(rankTitle())+' · '+esc(vname(S.village))+' · Year '+esc(y)+'</div></div>';
    if(!S.alive)return wh+'<div class="muted">This life is over.</div></div>';
    var nr=typeof nextRankInfo==='function'?nextRankInfo():null;
    wh+='<h3>Warring States rank path</h3><div class="card"><b>'+esc(rankTitle())+'</b>'+(nr?'<div class="muted">'+esc(nr.text)+'</div>'+(nr.parts&&nr.parts.length?p4rows({parts:nr.parts}):''):'')+'</div>';
    if(S.clan!=='clanless'){
      var hd={name:cbLeader()};
      wh+='<h3>'+esc(cname(S.clan))+' headship</h3><div class="card"><div class="muted">'+(p4has(S,'clan_head')?'👑 You are Clan Head.':(hd?'Current Clan Head: <b>'+esc(hd.name)+'</b>. ':'')+(S.pol.mf?'You are of the main family: you can inherit the headship.':'Branch family: the headship is won by challenge.'))+'</div>';
      if(!p4has(S,'clan_head'))wh+=p4rows(p4canOverthrow(S));
      wh+='</div>';
      if(!p4has(S,'clan_head'))wh+=p4btn('overthrow','⚔️ Challenge the clan head','Uses 1 energy · win or lose standing',!p4canOverthrow(S).ok);
    }
    return wh+'</div>';
  }
  var K=VILLAGES[S.village]?VILLAGES[S.village].kage:'Kage',h='<div class="p4-top"><b>🏛️ Ranks & politics</b><button class="p4-x" data-p4="close" aria-label="Close">✕</button></div><div class="p4-body">';
  h+='<div class="card">'+p4bar('🏯 Village standing',S.villageStanding,'var(--accent2)')+(S.clan!=='clanless'?p4bar('🏮 Clan standing',S.clanStanding,'var(--gold)'):'')+
    '<div class="muted" style="margin-top:6px">'+esc(rankTitle())+(S.pol.spec?' · '+STAT_LABEL[S.pol.spec]+' specialist':'')+' · '+esc(vname(S.village))+(S.rank!=='kage'?' · '+esc(K)+': '+esc(S.pol.kage):'')+'</div></div>';
  if(!S.alive)return h+'<div class="muted">This life is over.</div></div>';
  // rank path
  h+='<h3>Rank path</h3>';
  if(S.rank==='chunin')h+='<div class="card"><b>Special Jōnin</b><div class="muted">Chosen by the Jōnin Commander from strong specialists.</div>'+p4rows(p4canSpJonin(S))+'</div>';
  if(S.rank==='kage')h+='<div class="card"><b>You are the '+esc(K)+'</b><div class="muted">You have the final word in council. Stipend 8,000 ryō a year.</div></div>'+p4btn('stepdown','🏯 Step down','Hand the hat to a successor');
  else h+='<div class="card"><b>'+esc(K)+'</b><div class="muted">'+(S.pol.seat?esc(S.pol.seat.t)+' '+esc(S.pol.seat.n)+' holds the seat. ':'')+'It opens only when the '+esc(K)+' dies or steps down; then the Jōnin council votes for the next '+esc(K)+', weighted by rank. A qualified Jōnin can stand as a candidate.</div>'+p4rows(p4canKage(S))+'</div>';
  h+=p4currentKageHTML();
  try{h+=whHistoryHTML();}catch(e){}
  // ANBU
  h+='<h3>ANBU</h3>';
  if(S.anbu){var a=S.anbu,pp=S.pol,left=2-(pp.amYear===y?pp.am:0);
    h+='<div class="card p4-anbu"><span class="p4-face">'+p4mask(a.mask)+'</span><div><b>'+esc(a.codename)+'</b><div class="muted">'+P4_ANBU_RANKS[a.rank]+' · '+a.missions+' missions</div></div></div>'+
      p4btn('anbu','🎭 Squad mission','Team-only story mission · '+left+'/2 left this year',left<=0)+p4btn('leave','Leave the ANBU','',false);}
  else h+='<div class="card"><div class="muted">The ANBU select loyal shinobi from Chūnin up. You cannot apply; a mask appears on your table.</div>'+p4rows(p4canAnbu(S))+'</div>';
  // posts
  h+='<h3>Leadership posts</h3><div class="card">';
  ['jonin_cmdr','anbu_cmdr','med_head','intel_head'].forEach(function(id){h+='<div class="stat"><span>'+P4_POSTS[id].n+'</span><b>'+(p4has(S,id)?'You':esc(p4held(id)||'—'))+'</b></div>';});
  var eld=['elder1','elder2'].map(p4held).filter(Boolean);if(eld.length)h+='<div class="stat"><span>'+(eld.length>1?'Village elders':'Village elder')+'</span><b>'+esc(eld.join(', '))+'</b></div>';
  h+='<div class="muted">Posts are Jōnin-only, offered by the council when vacant, and give a stat buff, a stipend and a council seat.</div></div>';
  if(S.rank==='kage')h+=['jonin_cmdr','anbu_cmdr','med_head','intel_head'].filter(function(id){return !p4has(S,id);}).map(function(id){return p4btn('ap:'+id,'Name a new '+P4_POSTS[id].n,p4held(id)?'Now '+esc(p4held(id)):'The chair is empty',S.pol.ap&&S.pol.ap[id]===y);}).join('');
  var ld=p4lead(S);if(ld)h+=p4btn('resign','Resign as '+P4_POSTS[ld].n,'');
  // clan
  if(S.clan!=='clanless'){h+='<h3>'+esc(cname(S.clan))+' clan</h3><div class="card"><div class="muted">'+(p4has(S,'clan_head')?'👑 You are clan head.':S.pol.mf?'You are of the main family: you can inherit the headship.':'Branch family: the headship is won by challenge.')+(khIsHead()?'':' Current head · '+esc(cbLeader()))+'</div>';
    if(!p4has(S,'clan_head'))h+=p4rows(p4canOverthrow(S));h+='</div>';
    if(!p4has(S,'clan_head'))h+=p4btn('overthrow','⚔️ Challenge the clan head','Uses 1 energy · win or lose standing',!p4canOverthrow(S).ok);}
  h+='<h3>Council</h3><div class="card muted">'+(p4council(S)?'You attend council meetings. They appear as pop-ups during the year.':'Clan heads, leadership heads and the Kage attend the council.')+'</div>';
  return h+'</div>';
}
function p4refresh(){if(HEADLESS)return;var el=$('p4scr');if(el&&el.classList.contains('on'))el.innerHTML=p4screenHTML();}
function p4open(){if(HEADLESS||!S)return;p4ensure(S);p4css();var el=$('p4scr');if(!el){el=document.createElement('div');el.id='p4scr';document.body.appendChild(el);}el.classList.add('on');el.innerHTML=p4screenHTML();}
function p4close(){var el=$('p4scr');if(el){el.classList.remove('on');el.innerHTML='';}save();render();}
function p4css(){if(document.getElementById('p4css'))return;var st=document.createElement('style');st.id='p4css';st.textContent=
  '#p4scr{display:none;position:fixed;inset:0;z-index:45;background:var(--bg);flex-direction:column;max-width:560px;margin:0 auto;padding-top:env(safe-area-inset-top,0px)}#p4scr.on{display:flex}'+
  '.p4-top{display:flex;align-items:center;justify-content:space-between;padding:8px 8px 8px 14px;border-bottom:1px solid var(--border);flex:none}.p4-top b{font-size:16px}'+
  '.p4-x{background:none;border:0;color:var(--muted);font-size:20px;min-width:44px;min-height:44px}'+
  '.p4-body{flex:1;overflow-y:auto;padding:12px 14px calc(20px + env(safe-area-inset-bottom,0px))}.p4-body .btn,#main .btn[data-p4]{min-height:44px}'+
  '.p4-kv{display:flex;gap:10px;align-items:flex-start;padding:6px 0;border-top:1px solid var(--border)}.p4-kve{font-size:18px;width:24px;text-align:center}.p4-kvn{font-size:12px}'+
  '.p4-bar{margin-bottom:6px}.p4-req{margin-top:6px}.p4-anbu{display:flex;gap:12px;align-items:center}.p4-face{width:48px;height:48px;border-radius:50%;background:#f3eff7;display:flex;align-items:center;justify-content:center;font-size:28px;flex:none}'+
  '.p4-masks{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:6px 0 10px}.p4-mask{min-height:52px;border-radius:12px;border:2px solid var(--border);background:#f3eff7;font-size:28px}.p4-mask.on{border-color:var(--accent);box-shadow:0 0 0 2px var(--accent)}'+
  '.p4-lbl{display:block;font-size:12px;color:var(--muted);font-weight:700;text-transform:uppercase;margin:4px 0}.p4-in{width:100%;font-size:16px;padding:11px 12px;border-radius:11px;border:1px solid var(--border);background:var(--card);color:var(--text);margin-bottom:10px;min-height:44px}';
  document.head.appendChild(st);}
if(!HEADLESS&&typeof document!=='undefined'&&document.addEventListener){
  p4css();
  document.addEventListener('click',function(e){
    var t=e.target&&e.target.closest?e.target.closest('[data-p4],[data-p4mask]'):null;if(!t)return;
    if(t.hasAttribute('data-p4mask')){Array.prototype.forEach.call(document.querySelectorAll('.p4-mask'),function(b){b.classList.toggle('on',b===t);});var m=P4_MASKS.filter(function(x){return x.id===t.getAttribute('data-p4mask');})[0],inp=$('p4-cn');if(m&&inp&&(!inp.value||P4_MASKS.some(function(x){return x.n===inp.value;})))inp.value=m.n;return;}
    var a=t.getAttribute('data-p4');if(!S)return;
    if(a==='open')p4open();else if(a==='close')p4close();
    else if(a==='anbu')p4anbuMission();else if(a==='leave'){if(confirm('Leave the ANBU?'))p4leaveAnbu();}
    else if(a.indexOf('ap:')===0)p4appoint(a.slice(3));
    else if(a==='overthrow')p4overthrow();else if(a==='stepdown'){if(confirm('Step down as Kage?'))p4stepDown();}
    else if(a==='resign'){var ld=p4lead(S);if(ld){p4dropPost(ld);p4refresh();}}
    save();p4refresh();
  });
}
window.politicsYear=politicsYear; window.politicsCard=politicsCard;
window.P4={seatTick:p4seatTick,wh:{get:whGet,diverged:whDiverged,line:whLine,carry:whCarry,sync:whSync,title:whTitle},ensure:p4ensure,year:politicsYear,card:politicsCard,open:p4open,close:p4close,screenHTML:p4screenHTML,canSpJonin:p4canSpJonin,canAnbu:p4canAnbu,canKage:p4canKage,canSucceed:p4canKage,playerKage:p4playerKage,canon:p4canon,seatTick:p4seatTick,seed:p4seed,canOverthrow:p4canOverthrow,
  currentKage:p4currentKageHTML,kageNow:p4kageNow,council:p4council,meeting:p4meeting,succeed:p4succeed,vacate:p4vacate,anbuMission:p4anbuMission,leaveAnbu:p4leaveAnbu,overthrow:p4overthrow,stepDown:p4stepDown,givePost:p4givePost,dropPost:p4dropPost,appoint:p4appoint,people:p4people,resolve:p4resolve,pickMask:p4pickMask,ANBU_RANKS:P4_ANBU_RANKS,POSTS:P4_POSTS,MASKS:P4_MASKS};

/* ---------- v0.2.24: ANBU panel on the Ninja tab + header badge (CSS/text only, no art) ---------- */
function anbuPanel(){
  if(!S||!S.alive||(window.WS&&WS.active())||(S.rank==='kage'&&!S.anbu))return ''; p4ensure(S); var y=curYear();
  var vn=vname(S.village);if(/No village|Rogue/i.test(vn))vn='';
  var h='<section class="anbu-panel" id="anbu-panel" aria-label="ANBU"><div class="anbu-hd"><b class="anbu-title">ANBU</b><span class="anbu-tag">'+esc(vn)+' Black Ops</span></div>';
  if(S.anbu){var a=S.anbu,pp=S.pol,left=2-(pp.amYear===y?pp.am:0);
    h+='<div class="anbu-rank">'+esc(P4_ANBU_RANKS[a.rank]||'ANBU')+'</div><div class="anbu-code">Codename <b>“'+esc(a.codename||'—')+'”</b> · '+a.missions+' ANBU mission'+(a.missions===1?'':'s')+'</div>';
    var nx=a.rank===0?'Full ANBU at 3 missions ('+Math.min(a.missions,3)+'/3)':a.rank===1?'Team Leader at 8 missions ('+Math.min(a.missions,8)+'/8) and level 25':a.rank===2?'Commander: named by the retiring Commander (12+ missions, level 30+)':'You command the ANBU';
    h+='<div class="anbu-next">'+esc(nx)+'</div>';
    h+=p4btn('anbu','🎭 ANBU squad mission','Team-only story mission · '+left+'/2 left this year',left<=0)+p4btn('open','🏛️ Ranks &amp; politics','ANBU record, posts, Kage succession')+p4btn('leave','Leave the ANBU','Hang up the mask',false);
  }else{
    var c=p4canAnbu(S),old=S.age>40,done=c.parts.filter(function(x){return x.ok;}).length-1,tot=c.parts.length-1;
    var st=old?'Too old for ANBU selection (after age 40)':(c.ok?'Eligible — the ANBU may leave you a mask':'Not selected yet · '+done+'/'+tot+' requirements met');
    h+='<div class="anbu-rank small">'+esc(st)+'</div>';
    h+='<div class="anbu-teaser">How to be picked: be Chūnin or higher, level 14+, village standing 60+, with a village, aged 40 or younger. You cannot apply — if chosen, a mask is left on your table each year.</div>';
    h+='<div class="anbu-prog">'+c.parts.filter(function(x){return x.t!=='Not already ANBU';}).map(function(x){return '<span class="anbu-req'+(x.ok?' ok':'')+'">'+(x.ok?'✓ ':'✗ ')+esc(x.t.replace(/ (\d+)\/\1$/,''))+'</span>';}).join('')+'</div>';
  }
  return h+'</section>';
}
window.anbuPanel=anbuPanel;
var _anbuRender=render;
render=function(){var r=_anbuRender.apply(this,arguments);
  try{if(S&&typeof document!=='undefined'&&document.getElementById){var hs=document.getElementById('hsub'),old=document.getElementById('anbu-badge');
    if(old&&old.parentNode)old.parentNode.removeChild(old);
    if(hs&&S.anbu&&S.alive){var b=document.createElement('span');b.id='anbu-badge';b.className='anbu-badge';b.textContent='ANBU';hs.appendChild(document.createTextNode(' '));hs.appendChild(b);}}}catch(e){}
  return r;};
