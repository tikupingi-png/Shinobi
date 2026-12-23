/* ---------- Goals, achievements, hall of fame, New Game+ (legacy.js, v0.5.142+): coordinator ideas 9-12, Tiku said "Build" ----------
   - 🎯 Yearly goal card: three small goals each year (picked for your age/rank), live progress on the Ninja tab, rewards at Age up.
     All three = ⭐ Perfect year. The card sits at the top of the Missions group.
   - 🏅 Achievements: kept per life (S.lg.ach) AND across lives (localStorage LG_ACH_KEY, first life that earned it).
     Checked after Age up, fights, promotions and death. ☰ → 🏅 Goals & achievements.
   State S.lg={g:[{id,n,t}],snap:{},y,ach:{id:age},py (perfect years),gd (goals done)}. Prefix lg*, api window.LG. */
var LG_ACH_KEY='shindaiAchievements';
function lgS(){if(!S)return null;if(!S.lg||typeof S.lg!=='object')S.lg={};var g=S.lg;g.ach=g.ach||{};g.g=g.g||[];g.py=g.py||0;g.gd=g.gd||0;return g;}
function lgMisN(){var m=S.missions||{};return (m.D||0)+(m.C||0)+(m.B||0)+(m.A||0)+(m.S||0);}
function lgMisHi(){var m=S.missions||{};return (m.B||0)+(m.A||0)+(m.S||0);}
function lgBondSum(){var t=0;Object.keys(S.npc||{}).forEach(function(k){var n=S.npc[k];if(n&&!n.dead&&typeof n.rel==='number')t+=Math.max(0,n.rel);});return t;}
function lgMet(){var t=0;Object.keys(S.npc||{}).forEach(function(k){if(S.npc[k]&&S.npc[k].mt)t++;});return t;}
function lgSnap(){return {w:(S.combats||{}).w||0,ms:lgMisN(),hi:lgMisHi(),lr:Object.keys(S.learned||{}).length,ryo:S.ryo||0,lv:S.level||1,bd:lgBondSum(),mt:lgMet(),rep:S.rep||0};}
function lgRk(){return RANK_IDX[S.rank]||0;}
/* goal pool: id → {ok(): can be picked now, n(target): text, v(snap): progress now, t(): target} */
var LG_GOALS={
  win:{ok:function(){return S.age>=8;},t:function(){return lgRk()>=4?3:lgRk()>=2?2:1;},v:function(s){return S.combats.w-s.w;},n:function(t){return 'Win '+t+' fight'+(t>1?'s':'');}},
  mis:{ok:function(){return lgRk()>=2;},t:function(){return lgRk()>=3?3:2;},v:function(s){return lgMisN()-s.ms;},n:function(t){return 'Finish '+t+' missions';}},
  hi:{ok:function(){return lgRk()>=3;},t:function(){return 1;},v:function(s){return lgMisHi()-s.hi;},n:function(){return 'Finish a B-rank mission or harder';}},
  learn:{ok:function(){return S.age>=5;},t:function(){return 1;},v:function(s){return Object.keys(S.learned||{}).length-s.lr;},n:function(){return 'Learn a new jutsu';}},
  lv:{ok:function(){return S.age>=4&&S.level<99;},t:function(){return 1;},v:function(s){return S.level-s.lv;},n:function(){return 'Gain a level';}},
  ryo:{ok:function(){return lgRk()>=2;},t:function(){return lgRk()>=4?20000:lgRk()>=3?5000:800;},v:function(s){return Math.max(0,S.ryo-s.ryo);},n:function(t){return 'Earn '+fmt(t)+' ryō';},big:1},
  train:{ok:function(){return S.age>=4;},t:function(){return PROG.trainPts;},v:function(){return PROG.trainPts-trainLeft();},n:function(t){return 'Use all '+t+' training points';}},
  bond:{ok:function(){return S.age>=5;},t:function(){return 10;},v:function(s){return Math.max(0,lgBondSum()-s.bd);},n:function(){return 'Raise your bonds by 10';}},
  meet:{ok:function(){return S.age>=5&&S.age<40;},t:function(){return 1;},v:function(s){return lgMet()-s.mt;},n:function(){return 'Meet someone new';}},
  rep:{ok:function(){return lgRk()>=2;},t:function(){return 3;},v:function(s){return Math.max(0,S.rep-s.rep);},n:function(){return 'Gain 3 reputation';}}
};
function lgRoll(){var g=lgS();g.snap=lgSnap();g.y=S.age;
  var ids=Object.keys(LG_GOALS).filter(function(k){try{return LG_GOALS[k].ok();}catch(e){return false;}});
  for(var i=ids.length-1;i>0;i--){var j=Math.floor(R()*(i+1)),t=ids[i];ids[i]=ids[j];ids[j]=t;}
  g.g=ids.slice(0,3).map(function(k){var G=LG_GOALS[k],t=G.t();return {id:k,t:t,n:G.n(t)};});}
function lgProg(x){var g=lgS(),G=LG_GOALS[x.id];if(!G||!g.snap)return 0;var v=0;try{v=G.v(g.snap)||0;}catch(e){}return Math.max(0,Math.min(x.t,v));}
function lgReward(){var lv=S.level||1;return {xp:40+lv*4,ryo:lgRk()>=2?200+lv*60:0};}
function lgEval(){var g=lgS();if(!g.g.length||g.y!==S.age)return null;return g.g.filter(function(x){return lgProg(x)>=x.t;});}
function lgSettle(done){var g=lgS();if(done==null)done=lgEval();if(!done)return null;var rw=lgReward(),out=[];
  done.forEach(function(x){gainXP(rw.xp,'yearly goal');if(rw.ryo)S.ryo+=rw.ryo;out.push(x.n);});
  g.gd+=done.length;
  if(done.length)log('🎯 Goals done this year: '+out.join(', ')+' (+'+rw.xp*done.length+' XP'+(rw.ryo?', +'+fmt(rw.ryo*done.length)+' ryō':'')+').','good');
  if(done.length===g.g.length&&g.g.length===3){g.py++;S.happiness=clamp((S.happiness||50)+10,0,100);S.rep=(S.rep||0)+2;gainXP(rw.xp,'perfect year');log('⭐ Perfect year! You finished all three goals (+happiness, +reputation).','good');}
  return done.length;}
function lgCardHTML(){if(!S||!S.alive||S.age<4)return '';var g=lgS();if(!g.g.length||g.y!==S.age)lgRoll();
  var rw=lgReward();
  return '<div class="card" id="lg-card"><b>🎯 This year’s goals</b> <span class="muted">· each +'+rw.xp+' XP'+(rw.ryo?' +'+fmt(rw.ryo)+' ryō':'')+' · all three = ⭐</span>'+
    g.g.map(function(x){var p=lgProg(x),ok=p>=x.t;return '<div class="muted" style="margin-top:3px">'+(ok?'✅':'⬜')+' '+esc(x.n)+' <b>'+(LG_GOALS[x.id]&&LG_GOALS[x.id].big?fmt(p)+'/'+fmt(x.t):p+'/'+x.t)+'</b></div>';}).join('')+'</div>';}
/* ---------- achievements ---------- */
function lgSaved(id){return !!(S.saved&&S.saved[id]!=null);}
function lgJin(k){return !!(S.jin&&!(window.BEAST&&BEAST.hidden()&&S.alive)&&(!k||S.jin.k===k||(S.jin.ex||[]).indexOf(k)>=0));}
var LG_ACH=[
  ['first_win','⚔️','First victory','Win your first fight.',function(){return S.combats.w>=1;}],
  ['hundred','🗡️','Hundred battles','Win 100 fights in one life.',function(){return S.combats.w>=100;}],
  ['genin','🎓','Headband','Become a Genin.',function(){return lgRk()>=2;}],
  ['chunin','🎖️','Chūnin vest','Become a Chūnin.',function(){return lgRk()>=3;}],
  ['jonin','🎖️','Elite','Become a Jōnin.',function(){return lgRk()>=4;}],
  ['anbu','🎭','Mask on','Join the ANBU.',function(){return !!S.anbu;}],
  ['kage','👑','Shadow','Become a Kage.',function(){return S.rank==='kage';}],
  ['s_rank','📜','S-rank','Finish an S-rank mission.',function(){return (S.missions.S||0)>=1;}],
  ['s_ten','📜','Legend for hire','Finish 10 S-rank missions.',function(){return (S.missions.S||0)>=10;}],
  ['missions100','📋','Workhorse','Finish 100 missions in one life.',function(){return lgMisN()>=100;}],
  ['lv50','⭐','Level 50','Reach level 50.',function(){return S.level>=50;}],
  ['lv80','🌟','Level 80','Reach level 80.',function(){return S.level>=80;}],
  ['jutsu50','🌀','Walking library','Know 50 jutsu.',function(){return Object.keys(S.learned||{}).length>=50;}],
  ['kg','🩸','Blood awakens','Awaken a Kekkei Genkai.',function(){return Object.keys(S.kg||{}).length>0;}],
  ['ms','👁️','Mangekyō','Awaken the Mangekyō Sharingan.',function(){return !!S.mk;}],
  ['ems','👁️','Eternal','Gain the Eternal Mangekyō.',function(){return hasKG('kg_eternal_mangekyo_sharingan');}],
  ['rinnegan','🌀','Eyes of the Sage','Gain the Rinnegan.',function(){return hasKG('kg_rinnegan');}],
  ['jin','🐉','Jinchūriki','Become a jinchūriki.',function(){return lgJin();}],
  ['nine','🦊','Owned 9 tails','Host the Nine-Tails.',function(){return lgJin('kurama');}],
  ['izuna','🕊️','Saved Izuna','Keep Izuna Uchiha alive past his death.',function(){return lgSaved('char_izuna_uchiha');}],
  ['fate','📖','Rewrote fate','Save a canon character from their death.',function(){return Object.keys(S.saved||{}).length>=1;}],
  ['fate5','📖','Fate breaker','Save 5 canon characters.',function(){return Object.keys(S.saved||{}).length>=5;}],
  ['village','🏯','Founded a village','Found your own hidden village.',function(){return !!(S.vf&&S.vf.done&&S.vf.k==='own');}],
  ['first_hokage','🍃','First Hokage','Win the very first Hokage election.',function(){return !!(S.vf&&S.vf.k==='konoha'&&S.rank==='kage');}],
  ['clan','🏮','Founder','Found your own clan.',function(){return !!(S.oc&&S.oc.n);}],
  ['sword','🗡️','Swordsman of the Mist','Become one of the Seven Swordsmen.',function(){return !!(S.sw&&S.sw.have);}],
  ['married','💍','Tied the knot','Get married.',function(){return !!(S.partner&&S.partner.status==='married');}],
  ['kids5','👨‍👩‍👧','Big family','Have 5 children.',function(){return (S.kids||[]).length>=5;}],
  ['gen3','🌳','Third generation','Play as a grandchild of your first life.',function(){return (S.gen||1)>=3;}],
  ['gen5','🌳','Dynasty','Reach generation 5.',function(){return (S.gen||1)>=5;}],
  ['old','🍵','Lived to 80','Reach age 80.',function(){return S.age>=80;}],
  ['rich','💰','Millionaire','Hold 1,000,000 ryō.',function(){return (S.ryo||0)>=1e6;}],
  ['war','🔥','Survivor','Live through a war story to its end.',function(){return !!(S.wy&&S.wy.past&&S.wy.past.length);}],
  ['perfect','⭐','Perfect year','Finish all three yearly goals.',function(){return lgS().py>=1;}],
  ['perfect5','⭐','Clockwork','Have 5 perfect years in one life.',function(){return lgS().py>=5;}],
  ['ngp','🔁','Second life','Start a New Game+ carrying a legacy from a past life.',function(){return !!lgS().ngp;}],
  ['hof1','🥇','Greatest of all','Finish a life at #1 in your hall of fame (with 3+ lives in it).',function(){return !!lgS().top;}]
];
function lgGlobal(){var o={};try{o=JSON.parse(localStorage.getItem(LG_ACH_KEY)||'{}')||{};}catch(e){}return o;}
function lgCheck(quiet){if(!S)return [];var g=lgS(),gl=lgGlobal(),nw=[],ch=false;
  LG_ACH.forEach(function(a){if(g.ach[a[0]]!=null)return;var ok=false;try{ok=a[4]();}catch(e){}if(!ok)return;g.ach[a[0]]=S.age;nw.push(a);
    if(!gl[a[0]]){gl[a[0]]={n:S.name,g:S.gen||1,y:curYear()};ch=true;}});
  if(ch)try{localStorage.setItem(LG_ACH_KEY,JSON.stringify(gl));}catch(e){}
  if(!quiet)nw.forEach(function(a){log('🏅 Achievement: '+a[2]+' — '+a[3],'good');if(!HEADLESS&&typeof toast==='function')toast('🏅 '+a[2]);});
  return nw;}
function lgAchModal(){var g=lgS(),gl=lgGlobal(),n=0;LG_ACH.forEach(function(a){if(gl[a[0]])n++;});
  var h='<div class="muted" style="margin-bottom:6px">Unlocked across all lives: <b>'+n+'/'+LG_ACH.length+'</b> · this life: <b>'+Object.keys(g.ach).length+'</b> · perfect years: <b>'+g.py+'</b> · goals done: <b>'+g.gd+'</b></div>';
  if(S&&S.alive)h+=lgCardHTML();
  h+=LG_ACH.map(function(a){var me=g.ach[a[0]]!=null,ev=gl[a[0]];return '<div class="card'+(me||ev?'':' muted')+'" style="padding:6px 10px'+(me||ev?'':';opacity:.55')+'"><b>'+(me||ev?a[1]:'🔒')+' '+esc(a[2])+'</b>'+(me?' <span class="chip ok">this life, age '+g.ach[a[0]]+'</span>':ev?' <span class="chip">'+esc(ev.n)+', gen '+ev.g+'</span>':'')+'<div class="muted">'+esc(a[3])+'</div></div>';}).join('');
  queueModal({title:'🏅 Goals & achievements',html:h,choices:[{text:'Close'}]});}
/* ---------- hooks ---------- */
var _lgAge=ageUp;ageUp=function(){var a=S&&S.age,pre=null;try{if(S&&S.alive&&!modalOn)pre=lgEval();}catch(e){if(window.SL_DEBUG)throw e;}
  var r=_lgAge.apply(this,arguments);
  if(S&&S.age!==a){try{if(pre)lgSettle(pre);if(S.alive)lgRoll();lgCheck();}catch(e){if(window.SL_DEBUG)throw e;}}
  return r;};
var _lgFin=finish;finish=function(c,res){var was=c&&c.over,r=_lgFin.apply(this,arguments);if(!was&&S)try{lgCheck();}catch(e){if(window.SL_DEBUG)throw e;}return r;};
var _lgProm=promote;promote=function(){var r=_lgProm.apply(this,arguments);try{lgCheck();}catch(e){if(window.SL_DEBUG)throw e;}return r;};
var _lgDie=die;die=function(cause){if(S&&S.alive)try{lgCheck();}catch(e){}return _lgDie.apply(this,arguments);};
var _lgNinja=ninjaTab;ninjaTab=function(){var h=_lgNinja.apply(this,arguments);if(!S||!S.alive)return h;var c=lgCardHTML();if(!c)return h;
  var i=h.indexOf('<h3>');return i<0?h+c:h.slice(0,i)+c+h.slice(i);};
var _lgMenu=menu;menu=function(){var r=_lgMenu.apply(this,arguments);var cl=$('m-close');
  if(cl&&cl.insertAdjacentHTML&&!$('m-ach')){cl.insertAdjacentHTML('beforebegin','<button class="btn" id="m-ach">🏅 Goals & achievements</button>');
    var b=$('m-ach');if(b)b.onclick=function(){$('menu').classList.remove('on');lgAchModal();};}
  return r;};
/* ---------- 🏛️ Hall of fame (idea 12): every finished life gets a legend score; it extends the old Graveyard ---------- */
var LG_HOF_KEY='shindaiHallOfFame',LG_NGP_KEY='shindaiNewGamePlus';
function lgHof(){var o=[];try{o=JSON.parse(localStorage.getItem(LG_HOF_KEY)||'[]')||[];}catch(e){}return Array.isArray(o)?o:[];}
function lgScore(){var g=lgS(),sv=Object.keys(S.saved||{}).length,ri=lgRk(),m=S.missions||{};
  return Math.round((S.level||1)*10+ri*40+(S.rank==='kage'?150:0)+(m.S||0)*15+(m.A||0)*4+Object.keys(g.ach).length*25+sv*40+Math.min((S.kids||[]).length,6)*10+
    (S.oc&&S.oc.n?100:0)+(S.vf&&S.vf.k==='own'?150:0)+(S.jin&&S.jin.k?60:0)+((S.wy&&S.wy.past||[]).length)*30+(S.mk?50:0)+Math.min(S.age||0,90));}
function lgSurname(){try{return typeof surname==='function'?surname():'';}catch(e){return '';}}
function lgRecord(){var g=lgS();if(!S||S.alive||g.hof)return null;g.hof=1;
  var r={id:uid(),n:S.name+(lgSurname()?' '+lgSurname():''),clan:cname(S.clan),v:vname(S.village),gen:S.gen||1,age:S.age,by:curYear()-S.age,dy:curYear(),rank:rankTitle(),lv:S.level,
    ach:Object.keys(g.ach).length,sv:Object.keys(S.saved||{}).length,kids:(S.kids||[]).length,cause:S.cause||'',sc:lgScore(),mk:!!S.mk,py:g.py,t:(S.titles||[]).slice(-3)};
  var L=lgHof();L.unshift(r);L=L.slice(0,60);try{localStorage.setItem(LG_HOF_KEY,JSON.stringify(L));}catch(e){}
  var pos=L.slice().sort(function(a,b){return b.sc-a.sc;}).map(function(x){return x.id;}).indexOf(r.id)+1;
  if(pos===1&&L.length>=3){g.top=1;try{lgCheck();}catch(e){}}
  log('🏛️ Legend score '+r.sc+' · #'+pos+' of '+L.length+' in your hall of fame.','good');
  try{lgNgpStore(r);}catch(e){if(window.SL_DEBUG)throw e;}
  return {r:r,pos:pos};}
function lgHofModal(){var L=lgHof().slice().sort(function(a,b){return b.sc-a.sc;}),md=['🥇','🥈','🥉'];
  var h='<div class="muted" style="margin-bottom:6px">Every life you finish gets a legend score from its rank, level, deeds, achievements, people saved, children and wars.</div>';
  h+=L.length?L.slice(0,25).map(function(r,i){return '<div class="card"><b>'+(md[i]||('#'+(i+1)))+' '+esc(r.n)+'</b> <span class="chip ok">'+r.sc+'</span> <span class="chip">gen '+r.gen+'</span>'+
    '<div class="muted">'+esc(r.clan)+' · '+esc(r.v)+' · '+esc(r.rank)+' · LV '+r.lv+' · Year '+r.by+'–'+r.dy+' (age '+r.age+')</div>'+
    '<div class="muted">🏅 '+r.ach+' achievements'+(r.sv?' · 🕊️ saved '+r.sv:'')+(r.kids?' · 👶 '+r.kids:'')+(r.py?' · ⭐ '+r.py+' perfect years':'')+(r.t&&r.t.length?' · '+esc(r.t.join(', ')):'')+'</div>'+
    '<div class="muted">⚰️ '+esc(r.cause)+'</div>'+(r.ep&&window.EJ?'<button class="chip actchip" data-ej="'+r.id+'">⏳ 50 years later</button>':'')+'</div>';}).join(''):'<div class="muted">No life has ended yet. Finished lives are ranked here.</div>';
  var g=[];try{g=JSON.parse(localStorage.getItem(GRAVE_KEY)||'[]');}catch(e){}
  var old=g.filter(function(s){return !L.some(function(r){return r.n.indexOf(s.name)===0&&r.age===s.age;});});
  if(old.length)h+='<h3>Older lives (before the hall of fame)</h3>'+old.map(function(s){return '<div class="muted">† '+esc(s.name)+' · '+esc(s.clan)+' · '+esc(s.rank)+' · died at '+s.age+'</div>';}).join('');
  if(S){var fam=S.family.filter(function(f){return !f.alive;}).map(function(f){return '<div class="muted">† '+esc(f.name)+' ('+esc(f.role)+', '+f.age+')</div>';}).join('')+S.kids.filter(function(k){return !k.alive;}).map(function(k){return '<div class="muted">† '+esc(k.name)+' ('+PN(k).son+', '+k.age+')</div>';}).join('');if(fam)h+='<h3>🪦 Your family graves</h3>'+fam;}
  queueModal({title:'🏛️ Hall of fame',html:h,choices:[{text:'Close'}],bind:function(){Array.prototype.forEach.call($('mbox').querySelectorAll('[data-ej]'),function(b){b.onclick=function(){if(window.EJ)EJ.epModal(b.getAttribute('data-ej'));};});}});}
showGrave=lgHofModal;
var _lgSum=showSummary;showSummary=function(){try{if(S&&!S.alive)lgRecord();}catch(e){if(window.SL_DEBUG)throw e;}return _lgSum.apply(this,arguments);};
/* ---------- 🔁 New Game+ (idea 11): a fresh life may carry ONE heirloom weapon or ONE jutsu from the last finished life ---------- */
function lgNgpJutsu(){var out=[],seen={},RK={S:5,A:4,B:3,C:2,D:1};
  Object.keys(S.learned||{}).forEach(function(nid){var n=typeof findNode==='function'?findNode(nid):null;if(!n)return;(n.technique_ids||[]).forEach(function(t){var T=D.techs[t];
    if(!T||seen[t]||/^tq_wn/.test(t)||T.t==='mangekyo'||T.t==='dojutsu'||T.t==='kekkei_genkai')return;seen[t]=1;out.push({t:t,n:T.n,r:T.r||'C'});});});
  out.sort(function(a,b){return (RK[b.r]||0)-(RK[a.r]||0);});return out.slice(0,4);}
function lgNgpStore(r){var w=S.wn,best=null;
  if(w&&w.own)best=w.own.filter(function(x){return !x.sw&&(x.g||0)<4;}).sort(function(a,b){return (b.atk||0)-(a.atk||0);})[0]||null;
  var o={n:r.n,y:r.dy,gen:r.gen,w:best?JSON.parse(JSON.stringify(best)):null,j:lgNgpJutsu(),used:0};
  try{localStorage.setItem(LG_NGP_KEY,JSON.stringify(o));}catch(e){}return o;}
function lgNgp(){var o=null;try{o=JSON.parse(localStorage.getItem(LG_NGP_KEY)||'null');}catch(e){}return o&&!o.used&&(o.w||(o.j&&o.j.length))?o:null;}
function lgNgpUse(o,k){var g=lgS();o.used=1;try{localStorage.setItem(LG_NGP_KEY,JSON.stringify(o));}catch(e){}if(k==null)return false;
  if(k==='w'&&o.w){var w=wnS(),it=JSON.parse(JSON.stringify(o.w));it.id=w.nx++;it.dur=100;try{wnHist(it,'Carried over from a past life as '+o.n);}catch(e){}w.own.push(it);var e=wnEq();if(!e||it.atk>e.atk)w.eq=it.id;wnSync();
    g.ngp={k:'w',n:it.n,from:o.n};log('🔁 New Game+: you were born with a strange pull toward an old blade. You find it: '+it.n+', once carried by '+o.n+'.','good');}
  else{var j=o.j[k];if(!j)return false;var ok=false;try{ok=typeof tcGrant==='function'&&tcGrant(j.t,'New Game+: '+j.n+' comes to you like a memory from a past life ('+o.n+').',o.n);}catch(e){ok=false;}
    if(!ok){inv().scrolls.push(j.t);log('🔁 New Game+: a scroll of '+j.n+' turns up in your satchel. It feels like you wrote it yourself, long ago ('+o.n+').','good');}
    g.ngp={k:'j',n:j.n,from:o.n};}
  try{lgCheck();}catch(e){}save();return true;}
function lgNgpOffer(){var o=lgNgp();if(!o||!S||!S.alive)return false;var ch=[];
  if(o.w)ch.push({text:'🗡️ Heirloom: '+o.w.n,fn:function(){lgNgpUse(o,'w');render();}});
  (o.j||[]).forEach(function(j,i){ch.push({text:'📜 Jutsu: '+j.n+' ('+j.r+'-rank)',fn:function(){lgNgpUse(o,i);render();}});});
  ch.push({text:'🌱 Nothing, a truly fresh start',fn:function(){lgNgpUse(o,null);}});
  queueModal({title:'🔁 New Game+',text:'Your last life, '+o.n+', ended in year '+o.y+'. You may carry ONE thing from it into this new life.',choices:ch});return true;}
var _lgNew=newLife;newLife=function(){var r=_lgNew.apply(this,arguments);try{if(!HEADLESS)lgNgpOffer();}catch(e){if(window.SL_DEBUG)throw e;}return r;};
var _lgMenu2=menu;menu=function(){var r=_lgMenu2.apply(this,arguments);var b=$('m-grave');if(b&&b.textContent!=null)b.textContent='🏛️ Hall of fame';return r;};
window.LG={hof:lgHof,record:lgRecord,score:lgScore,hofModal:lgHofModal,ngp:{get:lgNgp,offer:lgNgpOffer,use:lgNgpUse,store:lgNgpStore,jutsu:lgNgpJutsu},S:lgS,roll:lgRoll,settle:lgSettle,eval:lgEval,prog:lgProg,check:lgCheck,card:lgCardHTML,modal:lgAchModal,GOALS:LG_GOALS,ACH:LG_ACH,global:lgGlobal};
