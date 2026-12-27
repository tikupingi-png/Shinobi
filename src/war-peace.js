/* ---------- war-peace.js (War rework Phase 5A): Peace Talks, Prisoners, Aftermath & Rogues in Canon Wars ----------
   Inlined by tools/bundle.py just before ENGINE.seal(). Self-contained; talks to the rest of the game only through thin, guarded wrappers
   (fixTimeline, warsYear, wCasualties, wtAttackEnd, wtKeyDown, the Kage "Negotiate peace" choice, rgApplyWarImpact and the rogue war actions).
   State (all lazy, old saves load as-is):
     S.warPrisoners = {v:1, taken:[{id,name,village,rank,value,capturedYear,warId,status,front}], lost:[...], seq}
     S.warMemorial  = [{id,name,relation,village,rank,year,warId,cause,visitedCount}]
     S.warAftermath = {v:1, trauma, morale, rebuilt, lastWar, endedYear, open, visits, counsel, comradeship, rebuilds, log:[]}
     S.warGrudges   = [{id,holder,against,reason,kind,year,heat,active,sparks,lastSpark}]
     S.warPeace     = {v:1, talks:{...}|null, treaties:[...], history:[...], seq}
   Never touches the world ledger or the Warring States books. */
(function(){
'use strict';
var WP_V=1;
function wpS(s){return s||(typeof S!=='undefined'?S:null);}
function wpNum(n,d){n=Number(n);return isFinite(n)?n:(d||0);}
function wpClamp(n,a,b){n=wpNum(n,a);return Math.max(a,Math.min(b,n));}
function wpYear(s){try{if(typeof curYear==='function')return curYear(s);}catch(e){}s=wpS(s);return s?wpNum(s.by,0)+wpNum(s.age,0):0;}
function wpVName(v){try{if(typeof vname==='function')return vname(v);}catch(e){}return String(v||'the enemy').replace(/^village_/,'');}
function wpLog(t,c){try{if(typeof log==='function')log(t,c||'info');}catch(e){}}
function wpObj(o){return !!o&&typeof o==='object'&&!Array.isArray(o);}
function wpHeadless(){try{return !!(typeof HEADLESS!=='undefined'&&HEADLESS)||!!(typeof window!=='undefined'&&window.SL_AUTO);}catch(e){return false;}}
function wpWarNow(s){s=wpS(s);try{if(typeof SLWars!=='undefined'&&SLWars.at&&s){var w=SLWars.at(wpYear(s));if(w&&w.id)return w;}}catch(e){}return null;}
function wpWarId(s){var w=wpWarNow(s);if(w)return w.id;s=wpS(s);if(s&&s.wmap&&s.wmap.war)return s.wmap.war;return null;}
function wpWarName(id){var n={ww1:'First Shinobi World War',ww2:'Second Shinobi World War',ww3:'Third Shinobi World War',ww4:'Fourth Shinobi World War'};return n[id]||'war';}

/* ---------------- state: safe on any legacy save ---------------- */
function ensure(s){s=wpS(s);if(!wpObj(s))return null;
  var p=s.warPrisoners;if(!wpObj(p))p=s.warPrisoners={v:WP_V,taken:[],lost:[],seq:0};
  if(!Array.isArray(p.taken))p.taken=[];if(!Array.isArray(p.lost))p.lost=[];p.seq=Math.max(0,Math.round(wpNum(p.seq,0)));
  p.taken=p.taken.filter(wpObj);p.lost=p.lost.filter(wpObj);
  if(!Array.isArray(s.warMemorial))s.warMemorial=[];s.warMemorial=s.warMemorial.filter(wpObj);
  s.warMemorial.forEach(function(m){m.visitedCount=Math.max(0,Math.round(wpNum(m.visitedCount,0)));});
  var a=s.warAftermath;if(!wpObj(a))a=s.warAftermath={v:WP_V,trauma:0,morale:50,rebuilt:0,lastWar:null,endedYear:null,open:false,visits:0,counsel:0,comradeship:0,rebuilds:0,log:[]};
  a.trauma=wpClamp(a.trauma,0,100);a.morale=wpClamp(a.morale==null?50:a.morale,0,100);a.rebuilt=wpClamp(a.rebuilt,0,100);
  ['visits','counsel','comradeship','rebuilds'].forEach(function(k){a[k]=Math.max(0,Math.round(wpNum(a[k],0)));});
  if(!Array.isArray(a.log))a.log=[];a.open=!!a.open;
  if(!Array.isArray(s.warGrudges))s.warGrudges=[];s.warGrudges=s.warGrudges.filter(wpObj);
  s.warGrudges.forEach(function(g){g.heat=wpClamp(g.heat,0,100);g.sparks=Math.max(0,Math.round(wpNum(g.sparks,0)));if(g.active==null)g.active=g.heat>0;});
  var t=s.warPeace;if(!wpObj(t))t=s.warPeace={v:WP_V,talks:null,treaties:[],history:[],seq:0};
  if(t.talks!=null&&!wpObj(t.talks))t.talks=null;if(!Array.isArray(t.treaties))t.treaties=[];if(!Array.isArray(t.history))t.history=[];
  t.seq=Math.max(0,Math.round(wpNum(t.seq,0)));
  return s;}

/* ---------------- prisoners ---------------- */
var WP_VALUE={genin:1,chunin:2,spjonin:3,jonin:4,anbu:4,'S':5,'A':3,'B':2,'C':1,'D':1,kage:8};
function held(list){return list.filter(function(x){return x.status==='held';});}
function capture(side,info){var s=ensure();if(!s)return null;info=info||{};var p=s.warPrisoners;
  var list=side==='lost'?p.lost:p.taken;p.seq++;
  var rank=info.rank||'chunin';
  var rec={id:info.id||('wp'+(side==='lost'?'L':'T')+p.seq),name:info.name||(side==='lost'?'Captured comrade':'Enemy prisoner')+' '+p.seq,
    village:info.village||(side==='lost'?s.village:null),rank:rank,value:wpClamp(info.value!=null?info.value:(WP_VALUE[rank]||2),1,10),
    capturedYear:info.capturedYear!=null?info.capturedYear:wpYear(s),warId:info.warId!==undefined?info.warId:wpWarId(s),status:'held',front:info.front||null,relation:info.relation||null};
  list.push(rec);
  var a=s.warAftermath;
  if(side==='lost'){a.morale=wpClamp(a.morale-3*Math.min(3,rec.value/2),0,100);a.trauma=wpClamp(a.trauma+(rec.relation?8:3),0,100);
    wpLog('⛓️ '+rec.name+' ('+wpVName(rec.village)+') was taken prisoner by the enemy.','bad');}
  else{a.morale=wpClamp(a.morale+2,0,100);wpLog('⛓️ Your side captured '+rec.name+' of '+wpVName(rec.village)+'.','good');}
  return rec;}
function prisonerBalance(s){s=ensure(s);if(!s)return {taken:0,lost:0,takenValue:0,lostValue:0,net:0};
  var t=held(s.warPrisoners.taken),l=held(s.warPrisoners.lost),tv=0,lv=0;t.forEach(function(x){tv+=wpNum(x.value,1);});l.forEach(function(x){lv+=wpNum(x.value,1);});
  return {taken:t.length,lost:l.length,takenValue:tv,lostValue:lv,net:tv-lv};}
/* morale: holding enemy prisoners lifts it, lost comrades drag it down and add urgency to the talks */
function moraleDelta(s){var b=prisonerBalance(s);return wpClamp(Math.round(b.takenValue*1.5-b.lostValue*2.5),-30,30);}
function warMorale(s){s=ensure(s);if(!s)return 50;return wpClamp(s.warAftermath.morale+moraleDelta(s),0,100);}
function findHeld(list,id){for(var i=0;i<list.length;i++)if(list[i].status==='held'&&(id==null||list[i].id===id))return list[i];return null;}
/* rescue a lost comrade (from enemy captivity) */
function rescue(id){var s=ensure();if(!s)return null;var x=findHeld(s.warPrisoners.lost,id);if(!x)return null;x.status='rescued';x.freedYear=wpYear(s);
  s.warAftermath.morale=wpClamp(s.warAftermath.morale+4,0,100);s.warAftermath.trauma=wpClamp(s.warAftermath.trauma-3,0,100);
  wpLog('🕊️ '+x.name+' was rescued from enemy captivity.','good');return x;}
/* ransom: pay to free a lost comrade, or accept payment for an enemy prisoner we hold */
function ransom(side,id,price){var s=ensure();if(!s)return null;
  if(side==='lost'){var x=findHeld(s.warPrisoners.lost,id);if(!x)return null;price=price!=null?price:x.value*8000;if(wpNum(s.ryo,0)<price)return {ok:false,why:'not enough ryō',price:price};
    s.ryo-=price;x.status='ransomed';x.freedYear=wpYear(s);s.warAftermath.morale=wpClamp(s.warAftermath.morale+3,0,100);wpLog('💰 You paid '+price+' ryō to ransom '+x.name+'.','good');return {ok:true,prisoner:x,price:price};}
  var y=findHeld(s.warPrisoners.taken,id);if(!y)return null;price=price!=null?price:y.value*8000;s.ryo=wpNum(s.ryo,0)+price;y.status='ransomed';y.freedYear=wpYear(s);
  wpLog('💰 '+wpVName(y.village)+' paid '+price+' ryō to ransom '+y.name+'.','info');return {ok:true,prisoner:y,price:price};}
/* resolve the prisoner-exchange term of a treaty. Returns {returned:[lost freed], released:[taken freed], ransomPaid, ransomGot} */
function exchangePrisoners(term,s){s=ensure(s);var p=s.warPrisoners,y=wpYear(s),out={term:term,returned:[],released:[],ransomPaid:0,ransomGot:0};
  var T=held(p.taken),L=held(p.lost);
  function free(x,st,arr){x.status=st;x.freedYear=y;arr.push(x);}
  if(term==='all_for_all'){L.forEach(function(x){free(x,'exchanged',out.returned);});T.forEach(function(x){free(x,'exchanged',out.released);});}
  else if(term==='selective'){ // high-value only (value >= 3), swapped one for one by value order
    var th=T.filter(function(x){return x.value>=3;}).sort(function(a,b){return b.value-a.value;}),lh=L.filter(function(x){return x.value>=3;}).sort(function(a,b){return b.value-a.value;});
    var n=Math.max(th.length,lh.length);for(var i=0;i<n;i++){if(lh[i])free(lh[i],'exchanged',out.returned);if(th[i])free(th[i],'exchanged',out.released);}}
  else if(term==='ransom'){ // we buy our people back; the enemy buys theirs back
    L.forEach(function(x){out.ransomPaid+=x.value*6000;free(x,'ransomed',out.returned);});
    T.forEach(function(x){out.ransomGot+=x.value*6000;free(x,'ransomed',out.released);});
    s.ryo=Math.max(0,wpNum(s.ryo,0)-out.ransomPaid)+out.ransomGot;}
  else if(term==='hold'){ /* both sides keep their prisoners as leverage */ }
  return out;}

/* ---------------- memorial ---------------- */
function remember(info){var s=ensure();if(!s||!info)return null;var y=info.year!=null?info.year:wpYear(s);
  var id=info.id||('wm_'+(info.relation||'comrade')+'_'+String(info.name||'unknown').replace(/\W+/g,'_')+'_'+y);
  for(var i=0;i<s.warMemorial.length;i++)if(s.warMemorial[i].id===id)return s.warMemorial[i];
  var rec={id:id,name:info.name||'Unknown shinobi',relation:info.relation||'comrade',village:info.village||s.village||null,rank:info.rank||null,year:y,
    warId:info.warId!==undefined?info.warId:wpWarId(s),cause:info.cause||'fell in the war',visitedCount:0};
  s.warMemorial.push(rec);var a=s.warAftermath;a.trauma=wpClamp(a.trauma+(rec.relation==='family'||rec.relation==='mentor'?14:rec.relation==='squadmate'?10:7),0,100);
  a.morale=wpClamp(a.morale-3,0,100);return rec;}
/* snapshot living people before the yearly war casualties, then record the ones who fell (structured, no log reading) */
function fallenSnap(s){s=wpS(s);if(!s)return null;var o={fam:[],sq:[],npc:[]};
  (Array.isArray(s.family)?s.family:[]).forEach(function(f){if(f&&f.alive)o.fam.push(f);});
  if(s.war&&Array.isArray(s.war.squad))s.war.squad.forEach(function(m){if(m&&m.alive)o.sq.push(m);});
  if(wpObj(s.npc))Object.keys(s.npc).forEach(function(id){o.npc.push(id);});
  if(s.partner&&s.partner.alive)o.partner=s.partner;return o;}
function fallenDiff(s,o,warId){s=wpS(s);if(!s||!o)return [];var out=[],y=wpYear(s);
  o.fam.forEach(function(f){if(!f.alive)out.push(remember({name:f.name,relation:'family',rank:f.rank||null,year:y,warId:warId,cause:'fell in the '+wpWarName(warId),id:'wm_family_'+String(f.name).replace(/\W+/g,'_')+'_'+y}));});
  o.sq.forEach(function(m){if(!m.alive)out.push(remember({name:m.n,relation:'squadmate',year:y,warId:warId,cause:'killed in the '+wpWarName(warId),id:'wm_squad_'+String(m.n).replace(/\W+/g,'_')+'_'+y}));});
  if(o.partner&&!o.partner.alive)out.push(remember({name:o.partner.name,relation:'family',year:y,warId:warId,cause:'fell in the '+wpWarName(warId)}));
  if(wpObj(s.passed))o.npc.forEach(function(id){var pz=s.passed[id];if(!pz||s.npc[id])return;var n0=o.npcRel&&o.npcRel[id];if(n0&&!(n0.st==='friend'||wpNum(n0.rel,0)>=40))return;
    out.push(remember({id:'wm_friend_'+id+'_'+y,name:pz.name||id,relation:n0&&n0.mentor?'mentor':'friend',year:y,warId:warId,cause:'fell during the '+wpWarName(warId)}));});
  return out;}
function npcRelSnap(s,o){if(!o||!wpObj(s.npc))return o;o.npcRel={};o.npc.forEach(function(id){var n=s.npc[id];if(n)o.npcRel[id]={st:n.st,rel:n.rel,mentor:!!(n.mentor||n.role==='mentor')};});return o;}

/* ---------------- aftermath ---------------- */
function traumaState(s){s=ensure(s);var t=Math.max(s.warAftermath.trauma,wpClamp(s.trauma,0,100));return {trauma:s.warAftermath.trauma,level:t>=70?'severe':t>=40?'heavy':t>=15?'shaken':'steady'};}
function recover(path,id){var s=ensure();if(!s)return null;var a=s.warAftermath,before=a.trauma,gain=0,note='';
  if(path==='memorial'){var m=null;for(var i=0;i<s.warMemorial.length;i++)if(id==null||s.warMemorial[i].id===id){m=s.warMemorial[i];break;}
    if(!m)return {ok:false,why:'no one to visit'};m.visitedCount++;a.visits++;gain=m.visitedCount===1?10:5;
    try{if(s.stats&&typeof s.stats.willpower==='number')s.stats.willpower=wpClamp(s.stats.willpower+(m.visitedCount===1?3:1),0,100);}catch(e){}
    note='You visit the memorial stone and honour '+m.name+'.';a.log.push({y:wpYear(s),t:note});}
  else if(path==='counsel'){a.counsel++;gain=8;note='You talk through the war with someone who listens.';}
  else if(path==='comradeship'){a.comradeship++;gain=6;note='An evening with surviving comrades eases the weight.';}
  else if(path==='time'){gain=3;note='Time dulls the worst of it.';}
  else return {ok:false,why:'unknown path'};
  a.trauma=wpClamp(a.trauma-gain,0,100);if(typeof s.trauma==='number')s.trauma=wpClamp(s.trauma-Math.round(gain/2),0,100);
  s.happiness=wpClamp(wpNum(s.happiness,50)+Math.round(gain/3),0,100);
  wpLog('🕯️ '+note+' (trauma '+Math.round(before)+' → '+Math.round(a.trauma)+')','good');
  return {ok:true,path:path,before:before,after:a.trauma,gain:gain};}
function rebuild(effort){var s=ensure();if(!s)return null;var a=s.warAftermath;effort=wpClamp(effort==null?1:effort,1,3);
  var cost=effort*15000;if(wpNum(s.ryo,0)<cost)return {ok:false,why:'not enough ryō',cost:cost};
  s.ryo-=cost;var add=effort*12;a.rebuilt=wpClamp(a.rebuilt+add,0,100);a.rebuilds++;a.morale=wpClamp(a.morale+effort*2,0,100);
  if(typeof s.villageStanding==='number'||s.villageStanding==null)s.villageStanding=wpClamp(wpNum(s.villageStanding,50)+effort*3,0,100);
  wpLog('🏗️ You help rebuild the village after the war ('+Math.round(a.rebuilt)+'% restored).','good');
  return {ok:true,cost:cost,rebuilt:a.rebuilt};}
function openAftermath(warId,s){s=ensure(s);var a=s.warAftermath;a.open=true;a.lastWar=warId||a.lastWar;a.endedYear=wpYear(s);
  var lost=held(s.warPrisoners.lost).length;if(lost)addGrudge({holder:s.village,against:null,kind:'unreturned_prisoners',reason:lost+' of our people are still held prisoner after the '+wpWarName(warId),heat:Math.min(60,20+lost*8)});
  return a;}

/* ---------------- grudges ---------------- */
function addGrudge(g){var s=ensure();if(!s)return null;g=g||{};var y=g.year!=null?g.year:wpYear(s);
  var id=g.id||('wg_'+(g.kind||'grievance')+'_'+String(g.holder||'')+'_'+String(g.against||'')+'_'+y);
  for(var i=0;i<s.warGrudges.length;i++)if(s.warGrudges[i].id===id){s.warGrudges[i].heat=wpClamp(s.warGrudges[i].heat+wpNum(g.heat,10),0,100);return s.warGrudges[i];}
  var rec={id:id,holder:g.holder||null,against:g.against||null,reason:g.reason||'wartime grievance',kind:g.kind||'grievance',year:y,heat:wpClamp(g.heat==null?30:g.heat,0,100),active:true,sparks:0,lastSpark:null};
  s.warGrudges.push(rec);return rec;}
/* each year: grudges cool slowly; a hot grudge (>=50) can spark a border incident or diplomatic friction */
function grudgeYear(s){s=ensure(s);if(!s)return [];var y=wpYear(s),out=[];
  s.warGrudges.forEach(function(g){if(!g.active)return;var age=y-wpNum(g.year,y);
    if(age>=1&&g.heat>=50&&g.lastSpark!==y){var chance=wpClamp((g.heat-40)/100,0,0.6);var roll;try{roll=typeof R==='function'?R():0.5;}catch(e){roll=0.5;}
      if(roll<chance){g.sparks++;g.lastSpark=y;var kind=g.heat>=75?'border incident':'diplomatic friction';
        if(typeof s.villageStanding==='number')s.villageStanding=wpClamp(s.villageStanding-(kind==='border incident'?3:1),0,100);
        var t='💢 '+kind.charAt(0).toUpperCase()+kind.slice(1)+': '+g.reason+(g.holder?' ('+wpVName(g.holder)+' remembers)':'')+'.';wpLog(t,'bad');out.push({id:g.id,kind:kind,year:y});}}
    if(age>=1)g.heat=wpClamp(g.heat-4,0,100);if(g.heat<=0)g.active=false;});
  return out;}
function tension(s){s=ensure(s);if(!s)return 0;var t=0;s.warGrudges.forEach(function(g){if(g.active)t+=g.heat;});return t;}

/* ---------------- peace negotiations ---------------- */
var TERMS={
  borders:{status_quo:{n:'Status quo borders',d:0},return_occupied:{n:'Return occupied territory',d:12},cede_borderlands:{n:'Cede contested borderlands',d:-14},buffer_zone:{n:'Demilitarized buffer zone',d:4}},
  reparations:{none:{n:'No reparations',d:0},modest:{n:'Modest supply indemnity',d:8},heavy:{n:'Heavy ryō and resource tribute',d:18},trade:{n:'Trade concessions',d:6}},
  prisoners:{all_for_all:{n:'All-for-all prisoner swap',d:0},selective:{n:'Selective high-value exchange',d:3},ransom:{n:'Release for ransom',d:2},hold:{n:'Detain and hold as leverage',d:7}},
  hostages:{none:{n:'No hostages',d:0},ward_exchange:{n:'Clan or noble ward exchange',d:3},nonaggression_seal:{n:'Mutual non-aggression seal',d:-2},kage_surety:{n:'Kage-level surety',d:6}}
};
var CATS=['borders','reparations','prisoners','hostages'];
var DEFAULT_TERMS={borders:'status_quo',reparations:'none',prisoners:'all_for_all',hostages:'none'};
function frontsAvg(s){s=wpS(s);var m=s&&s.wmap;if(!wpObj(m)||!wpObj(m.s))return 50;var k=Object.keys(m.s);if(!k.length)return 50;var t=0;k.forEach(function(v){t+=wpNum(m.s[v],50);});return t/k.length;}
function frontControl(s){s=wpS(s);var m=s&&s.wmap;if(!wpObj(m)||!wpObj(m.s))return 0;var k=Object.keys(m.s);if(!k.length)return 0;var hi=0,lo=0;k.forEach(function(v){if(m.s[v]>=60)hi++;if(m.s[v]<=40)lo++;});return (hi-lo)/k.length;}
/* transparent leverage breakdown, all deterministic */
function leverage(s,foe){s=ensure(s);var w=wpWarNow(s),avg=frontsAvg(s),b=prisonerBalance(s),parts={};
  parts.warScore=Math.round((avg-50)*0.6);
  parts.frontControl=Math.round(frontControl(s)*10);
  parts.prisoners=wpClamp(Math.round(b.net*2),-16,16);
  var ex=0;if(w){var len=Math.max(1,wpNum(w.e,0)-wpNum(w.s,0)+1);ex=wpClamp((wpYear(s)-wpNum(w.s,0))/len,0,1);}parts.exhaustion=Math.round(ex*10);
  var rk=0;try{rk=(typeof RANK_IDX!=='undefined'&&RANK_IDX[s.rank])||0;}catch(e){}
  var dip=rk*1.5+wpClamp(wpNum(s.rep,0)/100,0,6)+(typeof s.villageStanding==='number'?(s.villageStanding-50)/10:0);
  try{if(s.stats&&typeof s.stats.intelligence==='number')dip+=(s.stats.intelligence-50)/20;}catch(e){}
  try{if(typeof wIsHokage==='function'&&wIsHokage())dip+=4;}catch(e){}
  parts.diplomacy=Math.round(dip*10)/10;
  parts.morale=Math.round((warMorale(s)-50)/5);
  var total=50;CATS.forEach(function(){});Object.keys(parts).forEach(function(k){total+=parts[k];});
  return {total:Math.round(wpClamp(total,0,100)*10)/10,parts:parts,frontAvg:Math.round(avg),prisoners:b};}
function demandOf(terms){var d=0;CATS.forEach(function(c){var o=TERMS[c][terms[c]];d+=o?o.d:0;});return d;}
function normTerms(t){var o={};CATS.forEach(function(c){o[c]=t&&TERMS[c][t[c]]?t[c]:DEFAULT_TERMS[c];});return o;}
function openTalks(opts){var s=ensure();if(!s)return null;opts=opts||{};var w=wpWarNow(s);
  var foe=opts.foe||null;if(!foe&&s.wmap&&wpObj(s.wmap.s))foe=Object.keys(s.wmap.s)[0]||null;
  var wid=opts.warId!==undefined?opts.warId:(w?w.id:wpWarId(s));
  var rec=wid&&s.wars&&s.wars[wid], yy=wpYear(s);
  if(rec&&typeof rec==='object'&&(rec.out==='prevented'||((rec.out==='peace'||rec.out==='victory')&&(typeof rec.e!=='number'||rec.e<=yy))))return null;
  s.warPeace.seq++;
  var t={id:'talk'+s.warPeace.seq,warId:wid,foe:foe,year:yy,terms:normTerms(opts.terms),status:'open',rounds:0,counter:null,log:[]};
  s.warPeace.talks=t;return t;}
function setTerm(cat,val){var s=ensure();if(!s||!s.warPeace.talks||s.warPeace.talks.status!=='open')return null;if(!TERMS[cat]||!TERMS[cat][val])return null;s.warPeace.talks.terms[cat]=val;return s.warPeace.talks;}
function evaluate(terms,s){s=ensure(s);var t=s.warPeace.talks;terms=normTerms(terms||(t&&t.terms)||DEFAULT_TERMS);var lv=leverage(s,t&&t.foe),dem=demandOf(terms);
  var accept=lv.total-dem; // enemy signs when leverage covers what we demand
  return {terms:terms,demand:dem,leverage:lv.total,margin:Math.round((accept-45)*10)/10,accepts:accept>=45,parts:lv.parts};}
/* soften the harshest demand one step to build a counter-offer */
var SOFT={borders:{return_occupied:'buffer_zone',buffer_zone:'status_quo',status_quo:'cede_borderlands'},
  reparations:{heavy:'modest',modest:'trade',trade:'none'},
  prisoners:{hold:'selective',selective:'all_for_all',ransom:'all_for_all'},
  hostages:{kage_surety:'ward_exchange',ward_exchange:'none'}};
function counterOffer(terms,s){var c=normTerms(terms),best=null,bd=-99;CATS.forEach(function(k){var o=TERMS[k][c[k]];if(SOFT[k][c[k]]&&o.d>bd){bd=o.d;best=k;}});
  if(best)c[best]=SOFT[best][c[best]];return c;}
function propose(terms){var s=ensure();if(!s)return null;var t=s.warPeace.talks;if(!t||t.status!=='open')return null;if(terms)t.terms=normTerms(terms);
  t.rounds++;var ev=evaluate(t.terms,s),res;
  if(ev.accepts){res={result:'accepted',eval:ev};t.counter=null;}
  else if(ev.margin>=-12){var co=counterOffer(t.terms,s);t.counter=co;res={result:'counter',counter:co,counterEval:evaluate(co,s),eval:ev};}
  else {res={result:'rejected',eval:ev};t.counter=null;}
  t.log.push({round:t.rounds,terms:normTerms(t.terms),result:res.result,margin:ev.margin});
  s.warPeace.history.push({talk:t.id,year:wpYear(s),round:t.rounds,result:res.result});return res;}
function acceptCounter(){var s=ensure();if(!s)return null;var t=s.warPeace.talks;if(!t||t.status!=='open'||!t.counter)return null;t.terms=normTerms(t.counter);t.counter=null;t.agreedCounter=true;var r=sign();t.agreedCounter=false;return r;} // their offer: signing it needs no further check
function walkAway(){var s=ensure();if(!s)return null;var t=s.warPeace.talks;if(!t)return null;t.status='walked_away';s.warPeace.history.push({talk:t.id,year:wpYear(s),result:'walked_away'});
  s.warAftermath.morale=wpClamp(s.warAftermath.morale-2,0,100);wpLog('🚪 The peace talks break off. The war goes on.','bad');s.warPeace.talks=null;return {result:'walked_away',talk:t};}
function concede(cat){var s=ensure();if(!s)return null;var t=s.warPeace.talks;if(!t||t.status!=='open')return null;var c=t.terms;if(cat&&SOFT[cat]&&SOFT[cat][c[cat]])c[cat]=SOFT[cat][c[cat]];else{var co=counterOffer(c,s);t.terms=co;}
  return t;}
function sign(){var s=ensure();if(!s)return null;var t=s.warPeace.talks;if(!t||t.status!=='open')return null;var ev=evaluate(t.terms,s);if(!ev.accepts&&!t.agreedCounter)return {result:'not_accepted',eval:ev};
  var terms=normTerms(t.terms),y=wpYear(s),fx={ryo:0,standing:0,prisoners:null,endedWar:false,grudges:[]},foe=t.foe,us=s.village;
  // borders
  if(terms.borders==='return_occupied'){fx.standing+=2;}
  else if(terms.borders==='cede_borderlands'){fx.grudges.push(addGrudge({holder:us,against:foe,kind:'land_ceded',reason:'Contested borderlands were ceded to '+wpVName(foe)+' in the peace of year '+y,heat:55}));fx.standing-=3;}
  else if(terms.borders==='buffer_zone'){fx.standing+=1;}
  // reparations
  var pay={none:0,modest:40000,heavy:120000,trade:25000}[terms.reparations]||0;if(pay){s.ryo=wpNum(s.ryo,0)+pay;fx.ryo+=pay;
    fx.grudges.push(addGrudge({holder:foe,against:us,kind:'reparations',reason:wpVName(foe)+' resents the '+(terms.reparations==='heavy'?'heavy tribute':terms.reparations==='trade'?'trade concessions':'supply indemnity')+' imposed in year '+y,heat:terms.reparations==='heavy'?70:terms.reparations==='modest'?40:30}));}
  // prisoners
  fx.prisoners=exchangePrisoners(terms.prisoners,s);
  if(terms.prisoners==='hold'){var lb=held(s.warPrisoners.lost).length,tb=held(s.warPrisoners.taken).length;
    if(lb)fx.grudges.push(addGrudge({holder:us,against:foe,kind:'unreturned_prisoners',reason:lb+' of our people stayed in '+wpVName(foe)+' captivity after the treaty',heat:Math.min(80,35+lb*10)}));
    if(tb)fx.grudges.push(addGrudge({holder:foe,against:us,kind:'unreturned_prisoners',reason:tb+' of '+wpVName(foe)+'’s shinobi stayed in our captivity after the treaty',heat:Math.min(80,30+tb*8)}));}
  if(terms.prisoners==='selective'){var left=held(s.warPrisoners.lost).length;if(left)fx.grudges.push(addGrudge({holder:us,against:foe,kind:'unreturned_prisoners',reason:left+' lower-ranked captives were left out of the selective exchange',heat:30+left*5}));}
  // hostages / guarantees
  if(terms.hostages==='kage_surety')fx.grudges.push(addGrudge({holder:foe,against:us,kind:'hostage_surety',reason:wpVName(foe)+' chafes under the Kage-level surety demanded in year '+y,heat:35}));
  if(terms.hostages==='nonaggression_seal')fx.standing+=2;
  if(typeof s.villageStanding==='number'||fx.standing)s.villageStanding=wpClamp(wpNum(s.villageStanding,50)+fx.standing,0,100);
  // end the canon war when the treaty is signed during it
  var w=wpWarNow(s);if(w&&w.id===t.warId){try{if(!wpObj(s.wars))s.wars={};var b=w;var rec=s.wars[w.id];
      if(!wpObj(rec))rec=s.wars[w.id]={e:wpNum(w.ce,w.e),out:'canon',dy:-1,d:[],lines:{}};
      rec.e=y;rec.out='peace';rec.dy=y;if(!Array.isArray(rec.d))rec.d=[];if(!wpObj(rec.lines))rec.lines={};rec.d.push({y:y,k:'treaty'});
      rec.lines[y]='🕊️ A treaty ends the '+w.n+': '+CATS.map(function(c){return TERMS[c][terms[c]].n.toLowerCase();}).join(', ')+'.';fx.endedWar=true;
      if(s.wmap&&typeof s.wmap==='object')s.wmap.done=1;
      if(s.war&&s.war.on===w.n)s.war.on=null;
      try{if(typeof wyCheck==='function')wyCheck(false);}catch(e2){}
    }catch(e){}}
  t.status='signed';t.signedYear=y;
  var treaty={id:t.id,warId:t.warId,foe:foe,year:y,terms:terms,effects:{ryo:fx.ryo,standing:fx.standing,returned:fx.prisoners.returned.length,released:fx.prisoners.released.length,endedWar:fx.endedWar}};
  s.warPeace.treaties.push(treaty);s.warPeace.history.push({talk:t.id,year:y,result:'signed'});s.warPeace.talks=null;
  s.rep=wpNum(s.rep,0)+5;wpLog('🕊️ Treaty signed with '+wpVName(foe)+': '+CATS.map(function(c){return TERMS[c][terms[c]].n.toLowerCase();}).join(', ')+'.','good');
  openAftermath(t.warId,s);
  return {result:'signed',treaty:treaty,effects:fx};}

/* ---------------- rogue shinobi in canon world wars ---------------- */
var ROGUE_ACTS={mercenary:1,raid:1,sabotage:1,breakout:1,abduction:1,intel:1};
/* act: mercenary (opts.side = village hired by), raid, sabotage (opts.target), breakout (free our lost prisoners), abduction (take enemy prisoners), intel (opts.side) */
function rogueAct(act,opts){var s=ensure();if(!s||!ROGUE_ACTS[act])return null;opts=opts||{};var w=wpWarNow(s);if(!w&&!opts.force)return {ok:false,why:'no canon world war right now'};
  var warId=w?w.id:wpWarId(s),m=s.wmap,fronts=wpObj(m)&&wpObj(m.s)?Object.keys(m.s):[],front=opts.front&&fronts.indexOf(opts.front)>=0?opts.front:(fronts[0]||null);
  var rg=wpObj(s.rogue)?s.rogue:null,out={ok:true,act:act,warId:warId,front:front,shift:0,prisoners:[],grudge:null,bounty:0};
  function shift(d,why){if(front&&m&&!m.done&&m.s[front]!=null){var b4=m.s[front];m.s[front]=wpClamp(Math.round(b4+d),0,100);out.shift=m.s[front]-b4;if(Array.isArray(m.why&&m.why[front])&&m.why[front].length<3)m.why[front].push(why);}}
  function bounty(n){if(rg){rg.bounty=Math.max(0,Math.round(wpNum(rg.bounty,0)+n));rg.infamy=Math.max(0,Math.round(wpNum(rg.infamy,0)+Math.round(n/8000)));}out.bounty=n;}
  var foeV=front,mine=s.village;
  if(act==='mercenary'){var side=opts.side||mine;var forUs=side===mine;shift(forUs?10:-10,'a rogue mercenary');bounty(45000);
    out.grudge=addGrudge({holder:forUs?foeV:mine,against:'rogue',kind:'rogue_mercenary',reason:'A rogue mercenary fought for '+wpVName(side)+' in the '+wpWarName(warId),heat:35});}
  else if(act==='raid'){var tv=opts.target||foeV;shift(tv===mine?-8:8,'a rogue border raid');bounty(30000);
    out.grudge=addGrudge({holder:tv,against:'rogue',kind:'rogue_raid',reason:'A rogue raided '+wpVName(tv)+'’s border posts during the '+wpWarName(warId),heat:40});}
  else if(act==='sabotage'){var sv=opts.target||foeV;shift(sv===mine?-9:9,'rogue supply sabotage');bounty(38000);
    out.grudge=addGrudge({holder:sv,against:'rogue',kind:'rogue_sabotage',reason:'A rogue burned '+wpVName(sv)+'’s supply lines in the '+wpWarName(warId),heat:38});}
  else if(act==='breakout'){var L=held(s.warPrisoners.lost),n=Math.max(1,Math.round(wpNum(opts.count,1)));
    if(!L.length){for(var i=0;i<n;i++)L.push(capture('lost',{name:'Captured shinobi',village:mine}));L=held(s.warPrisoners.lost);}
    L.slice(0,n).forEach(function(x){x.status='rescued';x.freedYear=wpYear(s);x.freedBy='rogue';out.prisoners.push(x);});shift(4,'a rogue broke prisoners out');bounty(25000);}
  else if(act==='abduction'){var k=Math.max(1,Math.round(wpNum(opts.count,1)));for(var j=0;j<k;j++)out.prisoners.push(capture('taken',{name:opts.name||('Abducted '+wpVName(opts.target||foeV)+' shinobi'),village:opts.target||foeV,rank:opts.rank||'jonin'}));
    shift(3,'a rogue abduction');bounty(42000);out.grudge=addGrudge({holder:opts.target||foeV,against:'rogue',kind:'rogue_abduction',reason:'A rogue abducted shinobi of '+wpVName(opts.target||foeV)+' during the '+wpWarName(warId),heat:45});}
  else if(act==='intel'){var isd=opts.side||mine;shift(isd===mine?6:-6,'a rogue sold intel');bounty(20000);
    out.grudge=addGrudge({holder:isd===mine?foeV:mine,against:'rogue',kind:'rogue_intel',reason:'A rogue leaked battle plans to '+wpVName(isd)+' in the '+wpWarName(warId),heat:30});}
  wpLog('🥷 Rogue action ('+act+') on the '+wpWarName(warId)+(front?' · '+wpVName(front)+' front '+(out.shift>=0?'+':'')+out.shift:''),'info');
  return out;}

/* ---------------- UI: existing modal helpers only ---------------- */
function wpQ(m){try{if(typeof queueModal==='function')queueModal(m);}catch(e){}}
function termsText(t){return CATS.map(function(c){return c.charAt(0).toUpperCase()+c.slice(1)+': '+TERMS[c][t[c]].n;}).join(' · ');}
function talksModal(){var s=ensure();if(!s)return;var t=s.warPeace.talks;if(!t||t.status!=='open')t=openTalks({});var ev=evaluate(t.terms,s);
  var txt='Peace talks with '+wpVName(t.foe)+' ('+wpWarName(t.warId)+'). '+termsText(t.terms)+'. Your leverage '+ev.leverage+'/100 (war score '+(ev.parts.warScore>=0?'+':'')+ev.parts.warScore+', fronts '+(ev.parts.frontControl>=0?'+':'')+ev.parts.frontControl+', prisoners '+(ev.parts.prisoners>=0?'+':'')+ev.parts.prisoners+', exhaustion +'+ev.parts.exhaustion+', diplomacy '+(ev.parts.diplomacy>=0?'+':'')+ev.parts.diplomacy+', morale '+(ev.parts.morale>=0?'+':'')+ev.parts.morale+'). Your demands weigh '+ev.demand+'. '+(ev.accepts?'They would sign this.':ev.margin>=-12?'They would counter-offer.':'They would reject this.');
  var ch=[];CATS.forEach(function(c){var keys=Object.keys(TERMS[c]),i=keys.indexOf(t.terms[c]),nx=keys[(i+1)%keys.length];
    ch.push({text:'Change '+c+': '+TERMS[c][nx].n,fn:function(){setTerm(c,nx);talksModal();}});});
  ch.push({text:'📜 Propose these terms',fn:function(){var r=propose();if(!r)return;
    if(r.result==='accepted')wpQ({title:'🕊️ They accept',text:'The other side accepts your terms. '+termsText(t.terms)+'.',choices:[{text:'Sign the treaty',fn:function(){sign();}},{text:'Keep negotiating',fn:function(){talksModal();}}]});
    else if(r.result==='counter')wpQ({title:'🤝 Counter-offer',text:'They will not sign that, but offer: '+termsText(r.counter)+'.',choices:[{text:'Accept the counter-offer',fn:function(){acceptCounter();}},{text:'Make a concession',fn:function(){concede();talksModal();}},{text:'Walk away',fn:function(){walkAway();}}]});
    else wpQ({title:'🚫 Terms rejected',text:'They reject these terms outright. The war continues.',choices:[{text:'Soften the terms',fn:function(){concede();talksModal();}},{text:'Walk away',fn:function(){walkAway();}}]});}});
  ch.push({text:'Walk away (war continues)',fn:function(){walkAway();}});
  wpQ({title:'🕊️ Peace negotiations',tag:wpWarName(t.warId),text:txt,choices:ch});}
function aftermathModal(){var s=ensure();if(!s)return;var a=s.warAftermath,mem=s.warMemorial,ts=traumaState(s);
  var txt='The '+wpWarName(a.lastWar)+' is over. Fallen remembered: '+mem.length+'. Trauma: '+ts.level+' ('+Math.round(a.trauma)+'). Village rebuilt: '+Math.round(a.rebuilt)+'%. Open grudges: '+s.warGrudges.filter(function(g){return g.active;}).length+'.';
  var ch=[];if(mem.length)ch.push({text:'🕯️ Visit the memorial stone',fn:function(){var m=mem.slice().sort(function(x,y){return x.visitedCount-y.visitedCount;})[0];recover('memorial',m.id);}});
  ch.push({text:'🏗️ Help rebuild the village',fn:function(){rebuild(1);}});
  ch.push({text:'💬 Seek counsel',fn:function(){recover('counsel');}});
  ch.push({text:'🍶 Spend time with comrades',fn:function(){recover('comradeship');}});
  ch.push({text:'Move on',fn:function(){a.open=false;}});
  wpQ({title:'🕊️ After the war',text:txt,choices:ch});}

/* ---------------- hooks ---------------- */
function yearly(s){s=ensure(s);if(!s)return;var w=wpWarNow(s),a=s.warAftermath,id=w?w.id:null;
  if(id){a.curWar=id;a.open=false;}
  else if(a.curWar){var ended=a.curWar;a.curWar=null;openAftermath(ended,s);if(!wpHeadless()&&s.alive)aftermathModal();}
  if(!id&&a.trauma>0)a.trauma=wpClamp(a.trauma-3,0,100); // time heals, slowly
  grudgeYear(s);}
try{if(typeof fixTimeline==='function'&&!fixTimeline.wp5a){var _wpFix=fixTimeline;fixTimeline=function(s){var r=_wpFix.apply(this,arguments);try{ensure(s||r);}catch(e){}return r;};fixTimeline.wp5a=1;}}catch(e){}
try{if(typeof warsYear==='function'&&!warsYear.wp5a){var _wpWY=warsYear;warsYear=function(){var r=_wpWY.apply(this,arguments);try{yearly();}catch(e){if(typeof window!=='undefined'&&window.WP_DEBUG)throw e;}return r;};warsYear.wp5a=1;if(typeof window!=='undefined')window.warsYear=warsYear;}}catch(e){}
try{if(typeof wCasualties==='function'&&!wCasualties.wp5a){var _wpCas=wCasualties;wCasualties=function wpCas(w,y){var s=wpS(),snap=null;try{snap=npcRelSnap(s,fallenSnap(s));}catch(e){}
    var r=_wpCas.apply(this,arguments);try{if(snap)fallenDiff(s,snap,w&&w.id);}catch(e){}return r;};wCasualties.wp5a=1;try{if(typeof SLWars!=='undefined'&&SLWars&&typeof SLWars.casualties==='function'&&SLWars.casualties!==wCasualties&&!SLWars.casualties.wp5a){var _wpCasX=SLWars.casualties;SLWars.casualties=function(w,y){var s2=wpS(),sn=null;try{sn=npcRelSnap(s2,fallenSnap(s2));}catch(e){}var r2=_wpCasX.apply(this,arguments);try{if(sn)fallenDiff(s2,sn,w&&w.id);}catch(e){}return r2;};SLWars.casualties.wp5a=1;}else if(typeof SLWars!=='undefined'&&SLWars&&SLWars.casualties===_wpCas)SLWars.casualties=wCasualties;}catch(e){}}}catch(e){}
/* war-tab battles: wins can take prisoners, losses can cost them */
try{if(typeof wtAttackEnd==='function'&&!wtAttackEnd.wp5a){var _wpAE=wtAttackEnd;wtAttackEnd=function wpAE(war,v,r,res){var out=_wpAE.apply(this,arguments);
    try{if(war&&war.kind==='c'){var roll=typeof R==='function'?R():1;if(res==='win'&&roll<0.35)capture('taken',{village:v,rank:out==='capital'?'jonin':'chunin',front:v,warId:war.w&&war.w.id});
      else if(res==='lose'&&roll<0.2)capture('lost',{village:wpS().village,rank:'chunin',front:v,warId:war.w&&war.w.id});}}catch(e){}
    return out;};wtAttackEnd.wp5a=1;try{if(typeof WT!=='undefined'&&WT&&WT.attackEnd===_wpAE)WT.attackEnd=wtAttackEnd;}catch(e){}}}catch(e){}
/* Kage "Negotiate peace": real multi-term talks instead of one dice roll (tests in headless keep the old path) */
try{if(typeof queueModal==='function'&&!queueModal.wp5a){var _wpQM=queueModal;queueModal=function(m){
    try{if(m&&!wpHeadless()&&Array.isArray(m.choices)&&/decision$/.test(String(m.title||''))&&typeof wIsHokage==='function'){
      m.choices.forEach(function(c){if(c&&/^Negotiate peace/.test(String(c.text||''))){c.fn=function(){openTalks({});talksModal();};c.text='🕊️ Negotiate peace (treaty talks)';}});}}catch(e){}
    return _wpQM.apply(this,arguments);};queueModal.wp5a=1;}}catch(e){}
/* rogue war actions: remember which action is under way so its impact can be classified */
var wpPending=null;
try{if(typeof rgWarMercenary==='function'&&!rgWarMercenary.wp5a){var _wpM=rgWarMercenary;rgWarMercenary=function(id,side){wpPending={act:'mercenary',side:side,id:id};return _wpM.apply(this,arguments);};rgWarMercenary.wp5a=1;}}catch(e){}
try{if(typeof rgWarSabotage==='function'&&!rgWarSabotage.wp5a){var _wpSb=rgWarSabotage;rgWarSabotage=function(id){wpPending={act:'sabotage',id:id};return _wpSb.apply(this,arguments);};rgWarSabotage.wp5a=1;}}catch(e){}
try{if(typeof rgWarKillEveryone==='function'&&!rgWarKillEveryone.wp5a){var _wpK=rgWarKillEveryone;rgWarKillEveryone=function(id){wpPending={act:'massacre',id:id};return _wpK.apply(this,arguments);};rgWarKillEveryone.wp5a=1;}}catch(e){}
/* canon world war fronts were skipped by rgApplyWarImpact (only world/ai kinds): apply them here */
try{if(typeof rgApplyWarImpact==='function'&&!rgApplyWarImpact.wp5a){var _wpAI=rgApplyWarImpact;rgApplyWarImpact=function(war,deltaA,shatterBoth){var r=_wpAI.apply(this,arguments);
    try{if(war&&war.kind==='canon'){var s=ensure(),pend=wpPending||{},m=s&&s.wmap;if(s&&wpObj(m)&&wpObj(m.s)&&!m.done){
      var fronts=Object.keys(m.s),front=war.sideB&&fronts.indexOf(war.sideB)>=0?war.sideB:fronts[0];
      var aIsMine=war.sideA===s.village||(s.village==='village_none'&&war.sideA==='village_konoha');
      var d=shatterBoth?-6:(aIsMine?wpNum(deltaA,0):-wpNum(deltaA,0));
      if(front&&m.s[front]!=null){m.s[front]=wpClamp(Math.round(m.s[front]+d),0,100);if(Array.isArray(m.why&&m.why[front])&&m.why[front].length<3)m.why[front].push('rogue intervention');}
      var hurt=shatterBoth?[war.sideA,war.sideB]:[wpNum(deltaA,0)>0?war.sideB:war.sideA];
      hurt.forEach(function(v){if(v)addGrudge({holder:v,against:'rogue',kind:'rogue_'+(pend.act||(shatterBoth?'massacre':'intervention')),reason:'A rogue struck '+wpVName(v)+' during the '+(war.label||'Shinobi World War'),heat:shatterBoth?60:35});});
      if(rg=wpObj(s.rogue)?s.rogue:null){}
    }}}catch(e){}
    wpPending=null;return r;};rgApplyWarImpact.wp5a=1;var rg;}}catch(e){}
try{ensure();}catch(e){}

var API={version:'5A',ensure:ensure,TERMS:TERMS,CATS:CATS,
  prisoners:{capture:capture,balance:prisonerBalance,moraleDelta:moraleDelta,morale:warMorale,rescue:rescue,ransom:ransom,exchange:exchangePrisoners},
  memorial:{remember:remember,list:function(s){s=ensure(s);return s?s.warMemorial:[];}},
  aftermath:{open:openAftermath,visit:function(id){return recover('memorial',id);},recover:recover,rebuild:rebuild,trauma:traumaState,modal:aftermathModal},
  grudges:{add:addGrudge,year:grudgeYear,tension:tension},
  peace:{open:openTalks,setTerm:setTerm,leverage:leverage,evaluate:evaluate,propose:propose,counterOffer:counterOffer,acceptCounter:acceptCounter,concede:concede,walkAway:walkAway,sign:sign,modal:talksModal},
  rogue:{act:rogueAct,acts:Object.keys(ROGUE_ACTS)},yearly:yearly};
if(typeof window!=='undefined')window.WAR_PEACE=API;
})();
