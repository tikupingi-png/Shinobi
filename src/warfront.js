/* ---------- warfront.js (v0.5.5): the ⚔️ War tab ----------
   Inlined after eras.js (WARFRONT placeholder). One place for every war your village fights: the canon Shinobi World Wars (front strength in
   S.wmap, warfoes.js) and the world-map wars (S.world.wars, worldmap.js). Nothing is duplicated: front strength, posting and peace stay in
   those modules; this tab reads and moves them.
   - Your front: where you serve this year (the yearly front choice, or report here). Its strength bar and terrain.
   - Where to attack: the enemy regions on your front. Win the attack to push the front; with the front at 50+ you take the region (it changes
     owner on the world map). The enemy capital can be attacked once the front is at 85+, and taking it wins that front.
   - Key enemy shinobi: 8 named enemies per war (canon characters when the timeline allows it, otherwise named elites). Hunt them; kill all 8
     and the enemy surrenders, the war is won at once.
   - 3 war actions per year (attacks and hunts).
   The map's old "Wars" tab now opens this tab.
   State (lazy, old saves fine): S.wt={v:1,y,ap,post:{y,k,v},keys:{warKey:[{id,n,ep,v,t,cid,dead}]},won:{warKey:year}} */
var WT_AP=3,WT_CAPR={village_konoha:'konoha',village_suna:'suna',village_kiri:'kiri',village_iwa:'iwa',village_kumo:'kumo',village_ame:'ame',village_oto:'oto',village_taki:'taki',village_kusa:'kusa',village_uzushio:'uzu',village_yuki_country:'snow'};
var WT_EP=['the Iron Wall','of the Twin Blades','the Butcher','the Silent Needle','the Storm Hand','the Bone Breaker','of the Hundred Traps','the Ash Fox','the Red Hawk','the Stone Fist','the Hidden Fang','the Night Crane','the Mist Viper','the Thunder Ox','the Sand Wolf','the Black Lotus'];
var wtSpy=null;function wtQ(m){if(wtSpy)wtSpy(m);queueModal(m);}
function wtFight(sp){if(wtSpy)wtSpy({combatSpec:sp});fight(sp);}
function wtS(){if(!S)return null;var t=S.wt;if(!t||typeof t!=='object'||Array.isArray(t))t=S.wt={};t.v=1;
  if(!t.keys||typeof t.keys!=='object'||Array.isArray(t.keys))t.keys={};if(!t.won||typeof t.won!=='object'||Array.isArray(t.won))t.won={};
  if(t.y!==curYear()){t.y=curYear();t.ap=WT_AP;}t.ap=clamp(Number(t.ap)||0,0,WT_AP);
  if(t.post&&(typeof t.post!=='object'||t.post.y!==curYear()))t.post=null;return t;}
function wtCanon(){try{if(!S||S.village==='village_none'||typeof wmCur!=='function')return null;var w=wmCur();if(!w||!w.id)return null;if(typeof wpPrevented==='function'&&wpPrevented(w.id))return null;return w;}catch(e){return null;}}
/* every war your village fights now: {k, kind:'c'|'w', n, why, fronts:[v], w (canon) | x (world)} */
function wtWars(){var L=[];if(!S||!S.alive)return L;var cw=wtCanon();
  if(cw){var m=wmEnsure(cw);if(m)L.push({k:'c:'+cw.id,kind:'c',n:cw.n,why:(typeof WP_CANON!=='undefined'&&WP_CANON[cw.id])||'',w:cw,fronts:wfFronts(cw).filter(function(v){return m.s[v]!=null;})});}
  if(typeof wdEnsure==='function'){var wd=wdEnsure();(wd.wars||[]).forEach(function(x){var fr=Object.keys(x.fronts).filter(function(v){return !x.fronts[v].done;});if(!fr.length)return;
    L.push({k:x.id,kind:'w',n:'War with '+fr.map(vname).join(' and '),why:x.why||'',x:x,fronts:fr,since:x.start});});}
  return L;}
function wtWar(k){return wtWars().filter(function(q){return q.k===k;})[0]||null;}
function wtStr(war,v){if(war.kind==='c'){var m=wmEnsure(war.w);return m&&m.s[v]!=null?m.s[v]:50;}var fr=war.x.fronts[v];return fr?fr.s:50;}
function wtNudge(war,v,d,why){if(war.kind==='c'){wmNudge(v,d,why);return;}var fr=war.x.fronts[v];if(!fr||fr.done)return;fr.s=clamp(fr.s+d,0,100);if(fr.s>=100&&wdIsKage())wdSurrender(war.x,v);}
function wtPost(){var t=wtS();if(!t)return null;if(t.post){var war=wtWar(t.post.k);if(war&&war.fronts.indexOf(t.post.v)>=0)return {war:war,v:t.post.v};}
  if(typeof wdMyFront==='function'){var mf=wdMyFront();if(mf){var w2=wtWar(mf[0].id);if(w2&&w2.fronts.indexOf(mf[1])>=0)return {war:w2,v:mf[1]};}}return null;}
function wtSetPost(k,v){var t=wtS();if(t)t.post={y:curYear(),k:k,v:v};}
/* children stay at home: nobody is sent to a front before the age of ten, whatever their rank */
function wtCanAct(){return !!(S&&S.alive&&(S.age==null||S.age>=10)&&((RANK_IDX[S.rank]||0)>=2||S.rank==='kage'));}
function wtRank(){return RANK_IDX[S.rank]>=5||S.rank==='kage'?'A':RANK_IDX[S.rank]>=3?'B':'C';}
/* report to a front for the year (same posting the yearly front choice gives) */
function wtReport(k,v){var war=wtWar(k);if(!war||wtPost()||!wtCanAct())return;
  if(war.kind==='w'){var fr=war.x.fronts[v];if(!fr||fr.done)return;fr.me=1;fr.meY=curYear();wtSetPost(k,v);wdLog((S.rank==='kage'?'👑 You take the field':'🎒 You are posted')+' at the '+vname(v)+' front for the year.','info');wdFrontFight(war.x,v);}
  else{wtSetPost(k,v);log('🎒 You report to the '+(WF_FR[v]?WF_FR[v][0]:vname(v))+' for the year.','info');wfGo(war.w,curYear(),v,null,wfRisk(war.w,v));}
  save();}
/* ----- territory ----- */
function wtRegions(v){if(typeof wdRegionsOf!=='function')return [];return wdRegionsOf(v).slice().sort(function(a,b){return (a[0]===WT_CAPR[v]?1:0)-(b[0]===WT_CAPR[v]?1:0);});}
function wtIsCap(v,r){return r[0]===WT_CAPR[v];}
function wtAttackBlock(war,v,r){var t=wtS();if(!wtCanAct())return 'Genin aged 10 and up only';if(t.ap<=0)return 'No war actions left this year';var p=wtPost();if(!p||p.war.k!==war.k||p.v!==v)return 'Only on your own front';
  if(wtIsCap(v,r)&&wtStr(war,v)<85)return 'Push the front to 85 first';return null;}
function wtWinFront(war,v,why){if(war.kind==='w'){var fr=war.x.fronts[v];if(!fr||fr.done)return;wdSurrender(war.x,v,'land');wdLog('🏆 '+why,'good');}
  else{var m=wmEnsure(war.w);if(!m)return;m.s[v]=100;if(wdIsKage())wtDecideMine(war.w);if(m.why[v]&&m.why[v].length<3)m.why[v].push('their capital fell');log('🏆 '+why,'good');}}
function wtCapture(war,v,r){var wd=wdEnsure();wd.own[r[0]]=S.village;S.rep+=2;if(typeof addMerit==='function')addMerit(1);
  log('🚩 '+r[1]+' is taken. It now belongs to '+vname(S.village)+' (see the world map).','good');}
function wtAttack(k,v,rid){var war=wtWar(k);if(!war)return;var r=wtRegions(v).filter(function(q){return q[0]===rid;})[0];if(!r||wtAttackBlock(war,v,r))return;var t=wtS();t.ap--;
  var cap=wtIsCap(v,r),rk=cap?(RANK_IDX[S.rank]>=4||S.rank==='kage'?'S':'A'):wtRank(),V=VILLAGES[v]||{};
  var en=typeof canonEnemy==='function'?canonEnemy(rk,{strict:1,village:v,minTier:cap?'A':'B',minAge:16,allowKage:false},(V.s||vname(v))+' '+(cap?'capital guard captain':'garrison commander')):genEnemy(rk);
  if(!en.canon)en.name=(V.s||vname(v))+' '+(cap?'capital guard captain':'garrison commander');
  wtFight({kind:'mission',rank:rk,title:'⚔️ War mission — attack on '+r[1]+' '+(WR_TER[r[4]]||''),enemy:en,lethal:true,deathChance:cap?0.06:0.04,deathCause:'Killed attacking '+r[1],noKS:true,
    onEnd:function(res){var w2=wtWar(k);if(!w2||w2.fronts.indexOf(v)<0)return;wtAttackEnd(w2,v,r,res);save();}});
  save();}
function wtAttackEnd(war,v,r,res){var cap=wtIsCap(v,r),s=wtStr(war,v);
  if(res==='win'){if(cap){wtCapture(war,v,r);wtWinFront(war,v,'You stormed '+r[1]+'. '+vname(v)+' can no longer hold its front.');return 'capital';}
    if(s>=50){wtCapture(war,v,r);wtNudge(war,v,5,'you took '+r[1]);return 'taken';}
    wtNudge(war,v,8,'you pushed into '+r[1]);log('⚔️ Your attack on '+r[1]+' pushes the '+vname(v)+' line back. Get the front to 50 to take the region.','good');return 'pushed';}
  if(res==='lose'){wtNudge(war,v,-5,'a failed attack on '+r[1]);log('⚔️ The attack on '+r[1]+' was thrown back.','bad');return 'lost';}
  return 'none';}
/* ----- 8 key enemy shinobi ----- */
function wtSurname(v){var cl=D.clans.filter(function(c){return c.id!=='clanless'&&(c.villages||[]).some(function(x){return x.id===v;});});return cl.length?cname(pickA(cl).id).replace(/ clan$/,''):'';}
function wtKeys(war){var t=wtS();if(t.keys[war.k])return t.keys[war.k];var y=curYear(),used={},L=[],vs=war.fronts.slice().sort(function(a,b){return (VSTR[b]||20)-(VSTR[a]||20);});if(!vs.length)return L;
  for(var i=0;i<8;i++){var v=vs[i%vs.length],c=null;
    var cand=D.chars.filter(function(x){if(x.village!==v||used[x.id]||'ABS'.indexOf(x.tier)<0)return false;var a=charAgeIn(x,y);if(a==null||a<16||a>65||!canonAlive(x.id,y))return false;
      if(S.killed&&S.killed[x.id]!=null)return false;try{if(typeof ksProt==='function'&&ksProt(x.id))return false;}catch(e){}var k=kageOf(v,y);return !(k&&k.c&&k.c.id===x.id);});
    if(!cand.length)cand=D.chars.filter(function(x){if(x.village!==v||used[x.id])return false;var a=charAgeIn(x,y);if(a==null||a<14||a>70||!canonAlive(x.id,y))return false;
      if(S.killed&&S.killed[x.id]!=null)return false;try{if(typeof ksProt==='function'&&ksProt(x.id))return false;}catch(e){}var k=kageOf(v,y);return !(k&&k.c&&k.c.id===x.id);});
    if(cand.length)c=pickA(cand);
    if(c){used[c.id]=1;L.push({id:c.id,cid:c.id,n:c.name,ep:'',v:v,t:c.tier,dead:0});}
    else{var sx=R()<0.5?'f':'m',sn=wtSurname(v);L.push({id:'wtk_'+war.k.replace(/\W/g,'')+'_'+i,n:nameFor(sx)+(sn?' '+sn:''),ep:pickA(WT_EP),v:v,t:'SSAAABBB'.charAt(i),dead:0});}}
  t.keys[war.k]=L;return L;}
function wtKeyName(q){return q.n+(q.ep?' '+q.ep:'');}
function wtKilled(war){return wtKeys(war).filter(function(q){return q.dead;}).length;}
/* you serve at one front: the enemy's people on the others are out of reach this year */
function wtHuntBlock(war,q){var p=wtPost();return p&&war.fronts.indexOf(q.v)>=0&&(p.war.k!==war.k||p.v!==q.v)?'At the '+wtFrontName(war,q.v):null;}
function wtHunt(k,id){var war=wtWar(k),t=wtS();if(!war||!wtCanAct()||t.ap<=0)return;var q=wtKeys(war).filter(function(x){return x.id===id;})[0];if(!q||q.dead||wtHuntBlock(war,q))return;t.ap--;
  var en=q.cid?stEnemy(q.n,q.cid,q.t):genEnemy(q.t,{generic:1});en.name=wtKeyName(q);en.tier=q.t;en.wtKey=k+'|'+q.id;en.tough=false;en.lv=Math.max(1,TIER_LV[q.t]+(q.t==='S'?4:1));
  wtFight({kind:'mission',rank:q.t,title:'⚔️ War mission — hunt '+wtKeyName(q)+' ('+vname(q.v)+')',enemy:en,lethal:true,deathChance:0.06,deathCause:'Killed hunting '+wtKeyName(q),
    onEnd:function(res){if(res!=='win'){var w2=wtWar(k);if(w2&&w2.fronts.indexOf(q.v)>=0)wtNudge(w2,q.v,-2,wtKeyName(q)+' got away');log('🎯 '+wtKeyName(q)+' got away.','bad');}save();}});
  save();}
function wtKeyDown(key){var p=String(key).split('|'),war=wtWar(p[0]);if(!war)return false;var q=wtKeys(war).filter(function(x){return x.id===p[1];})[0];if(!q||q.dead)return false;q.dead=curYear();
  if(war.fronts.indexOf(q.v)>=0)wtNudge(war,q.v,6,'you killed '+q.n);var n=wtKilled(war);
  log('🎯 '+wtKeyName(q)+', one of the 8 key shinobi of the enemy, is dead ('+n+'/8).','good');
  if(n>=8)wtForceWin(war);return true;}
function wtForceWin(war){var t=wtS();if(t.won[war.k])return;t.won[war.k]=curYear();S.rep+=15;if(typeof addMerit==='function')addMerit(3);
  if(war.kind==='w'){war.fronts.slice().forEach(function(v){var fr=war.x.fronts[v];if(fr&&!fr.done)wdSurrender(war.x,v,'land');});wdLog('🏆 All 8 key enemy shinobi are dead. The enemy surrenders: the war is won.','good');}
  else{var m=wmEnsure(war.w);if(m)Object.keys(m.s).forEach(function(v){m.s[v]=100;});try{var rec=wRec(war.w);rec.e=curYear();rec.out='victory';}catch(e){}
    log('🏆 All 8 key enemy shinobi are dead. The enemy villages sue for peace: the '+war.n+' ends this year in victory for '+vname(S.village)+'.','good');}
  wtQ({title:'🏆 The war is won',text:'You killed all 8 key shinobi of the enemy. Without them the enemy cannot fight on, and they surrender. '+vname(S.village)+' will remember your name.',choices:[
    {text:'🎖️ Stand with the survivors',fn:function(){S.rep=(S.rep||0)+2;S.happiness=clamp((S.happiness||50)+4,0,100);}},
    {text:'🪦 Walk the memorial stone and read the names',fn:function(){S.trauma=clamp((S.trauma||0)+3,0,100);S.happiness=clamp((S.happiness||50)-2,0,100);}}]});}
if(typeof ksKill==='function'&&!ksKill.wt){var wtK0=ksKill;ksKill=function(c,o){var r=wtK0.apply(this,arguments);try{var k=o&&o.en&&o.en.wtKey;if(k)wtKeyDown(k);}catch(e){if(window.SL_DEBUG)throw e;}return r;};ksKill.wt=1;}
/* record the posting from the yearly front choices */
if(typeof wfGo==='function'&&!wfGo.wt){var wtGo0=wfGo;wfGo=function(w,y,fv){try{if(w&&w.id)wtSetPost('c:'+w.id,fv);}catch(e){}return wtGo0.apply(this,arguments);};wfGo.wt=1;}
if(typeof wdFrontFight==='function'&&!wdFrontFight.wt){var wtFF0=wdFrontFight;wdFrontFight=function(x,v){try{if(x&&x.id)wtSetPost(x.id,v);}catch(e){}return wtFF0.apply(this,arguments);};wdFrontFight.wt=1;}
/* ----- the tab ----- */
function wtBar(s){return typeof wdFrontBar==='function'?wdFrontBar(s):'<div class="muted">'+Math.round(s)+'/100</div>';}
function wtFrontName(war,v){return war.kind==='c'&&WF_FR[v]?WF_FR[v][0]:vname(v)+' front';}
function wtHTML(){var t=wtS(),wars=wtWars(),p=wtPost(),h='<h2>⚔️ War</h2>';
  if(wdIsKage()){
    var owned=wtConq();
    Object.keys(owned).forEach(function(v){if(owned[v].by===S.village&&owned[v].how==='annex')h+='<div class="card">🏯 '+esc(vname(v))+' · Annexed in year '+owned[v].y+' · annual taxes</div>';});
    wars.forEach(function(war){war.fronts.forEach(function(v){
      if(wtStr(war,v)>=100)h+=act('wt','terms|'+war.k+'|'+v,'🏳️ Negotiate with '+vname(v),'Finish the surrender');
    });});
  }
  if(!wars.length){h+='<div class="card muted">Peace, for now. When your village goes to war, your front, the places you can attack and the enemy’s key shinobi show up here.</div>';return h+wtOtherHTML();}
  h+='<div class="card"><div class="muted">War actions left this year: <b>'+t.ap+'</b>/'+WT_AP+' (attacks and hunts). Front strength: 100 = your side has won that front, 0 = it collapsed.</div></div>';
  wars.forEach(function(war){var mine=p&&p.war.k===war.k;
    h+='<div class="card"><b>'+(war.kind==='c'?'🔥 ':'⚔️ ')+esc(war.n)+'</b>'+(war.since?' <span class="muted">since '+war.since+'</span>':'')+(war.why?'<div class="muted">Why: '+esc(war.why)+'</div>':'');
    war.fronts.forEach(function(v){h+='<div style="margin-top:6px"><b>'+((VILLAGES[v]||{}).e||'')+' '+esc(wtFrontName(war,v))+'</b>'+(mine&&p.v===v?' <span class="chip ok">your front</span>':'')+wtBar(wtStr(war,v))+'</div>';});
    if(war.kind==='c'&&S.wmap&&S.wmap.y)h+='<div class="muted" style="font-size:12px">'+esc(wmSummary(wmEnsure(war.w)))+'</div>';
    if(war.kind==='w'&&S.rank==='kage')h+='<button class="chip actchip" data-wt="forces">🛡️ Send forces to the fronts</button>';
    h+='</div>';
    // your front
    h+='<h3>🎒 Your front</h3>';
    if(mine){var v=p.v,V=VILLAGES[v]||{},desc=war.kind==='c'&&WF_FR[v]?WF_FR[v][1]:'';h+='<div class="card"><b>'+(V.e||'')+' '+esc(wtFrontName(war,v))+'</b>'+(desc?'<div class="muted">'+esc(desc)+'</div>':'')+wtBar(wtStr(war,v))+'<div class="muted">You serve here for the rest of the year.</div></div>';
      h+='<h3>🗺️ Where to attack</h3><div class="muted" style="margin-bottom:6px">Win an attack to push the front. With the front at 50 or more you take the region. The capital can be stormed at 85, and taking it wins this front.</div>';
      var rs=wtRegions(v);if(!rs.length)h+='<div class="card muted">'+esc(vname(v))+' holds no land you can reach.</div>';
      rs.forEach(function(r){var b=wtAttackBlock(war,v,r),cap=wtIsCap(v,r);h+=act('wt','atk|'+war.k+'|'+v+'|'+r[0],(WR_TER[r[4]]||'🗺️')+' Attack '+esc(r[1])+(cap?' <span class="chip no">capital</span>':''),b?esc(b):(cap?'Storm the capital: win and the front is won':wtStr(war,v)>=50?'Win and the region is yours':'Win to push the front (+8)')+' · 1 war action',!!b);});}
    else if(wtCanAct()&&!p){h+='<div class="card muted">You are not posted at a front this year. Report to one: you serve there for the year and fight right away.</div>';
      war.fronts.forEach(function(v){h+=act('wt','rep|'+war.k+'|'+v,'🎒 Report to the '+esc(wtFrontName(war,v)),'Strength '+Math.round(wtStr(war,v))+'/100');});}
    else if(p)h+='<div class="card muted">You serve at the '+esc(wtFrontName(p.war,p.v))+' this year.</div>';
    else h+='<div class="card muted">Graduate from the Academy to serve at a front.</div>';
    // key shinobi
    h+=wtKeysHTML(war);});
  return h+wtOtherHTML();}
function wtOtherHTML(){if(typeof wdEnsure!=='function')return '';var w=wdEnsure(),h='';
  (w.ai||[]).forEach(function(x){h+='<div class="card muted">⚔️ '+esc(vname(x.a))+' and '+esc(vname(x.b))+' are at war (since '+x.y+').'+(x.why?' '+esc(x.why):'')+'</div>';});
  if(h)h='<h3>Wars elsewhere</h3>'+h;var L=(w.log||[]).slice(-6).reverse();if(L.length)h+='<h3>Recent</h3>'+L.map(function(e){return '<div class="muted">Year '+e.y+': '+esc(e.t)+'</div>';}).join('');
  return h;} // v0.5.96: no second map button here, the 🗺️ in the header opens the world map
function wtAct(g){var p=String(g).split('|');
  if(p[0]==='terms'&&wdIsKage()){
    var war=wtWar(p[1]);if(!war||war.fronts.indexOf(p[2])<0||wtStr(war,p[2])<100)return;
    if(war.kind==='c')wtDecideMine(war.w);else wdSurrender(war.x,p[2]);return;
  }if(p[0]==='atk')wtAttack(p[1],p[2],p[3]);else if(p[0]==='hunt')wtHunt(p[1],p[2]);else if(p[0]==='rep')wtReport(p[1],p[2]);
  else if(p[0]==='forces'){worldModal('forces');return;}else if(p[0]==='map'){worldModal('map');return;}
  if(!modalOn&&typeof nextModal==='function')nextModal();render();}
function wtShowTab(){return !!(S&&S.alive&&wtCanAct()&&S.village!=='village_none');}
var _wtRender=render;render=function(){var r=_wtRender.apply(this,arguments);if(HEADLESS||!S)return r;try{var b=$('tab-war');if(b)b.style.display=wtShowTab()||tab==='war'?'':'none';
  if(tab==='war'){var mn=$('main');mn.className='';mn.innerHTML=wtHTML();Array.prototype.forEach.call(mn.querySelectorAll('[data-a="wt"]'),function(el){el.onclick=function(){wtAct(el.getAttribute('data-g'));};});
    Array.prototype.forEach.call(mn.querySelectorAll('[data-wt]'),function(el){el.onclick=function(){wtAct(el.getAttribute('data-wt'));};});}}catch(e){if(window.SL_DEBUG)throw e;}return r;};
/* the map's old Wars tab now opens this tab (no second copy of the wars list) */
if(typeof wdDraw==='function'){var _wtDraw=wdDraw;wdDraw=function(){if(WDV.t==='war'){WDV.t='map';modalOn=false;$('modal').classList.remove('on');tab='war';setTab();render();if(typeof nextModal==='function')nextModal();return;}return _wtDraw.apply(this,arguments);};}
window.WT={ensure:wtS,wars:wtWars,war:wtWar,str:wtStr,nudge:wtNudge,post:wtPost,setPost:wtSetPost,report:wtReport,regions:wtRegions,isCap:wtIsCap,attack:wtAttack,attackEnd:wtAttackEnd,attackBlock:wtAttackBlock,
  keys:wtKeys,killed:wtKilled,hunt:wtHunt,keyDown:wtKeyDown,forceWin:wtForceWin,html:wtHTML,act:wtAct,spy:function(f){wtSpy=f;}};
/* v0.5.11: allies are never enemy fronts. Konoha and Uzushio are canon allies (while Uzushio stands); world-map alliances count too. */
var WT_CANON_ALLY={village_konoha:['village_uzushio'],village_uzushio:['village_konoha']};
function wtAllied(v){if(!S||!v||v===S.village)return v===S.village;var a=WT_CANON_ALLY[S.village]||[];if(a.indexOf(v)>=0&&!(typeof uzFallen==='function'&&uzFallen()))return true;
  try{return !!(S.world&&S.world.ally&&S.world.ally[v]);}catch(e){return false;}}
if(typeof wfFronts==='function'){var _wtFr=wfFronts;wfFronts=function(w){return _wtFr.apply(this,arguments).filter(function(v){return !wtAllied(v);});};}
if(typeof wmFoes==='function'){var _wtFo=wmFoes;wmFoes=function(w){return _wtFo.apply(this,arguments).filter(function(v){return !wtAllied(v);});};}
WT.allied=wtAllied;
/* v0.5.12 (Tiku): no Uzumaki enemies while Uzushio stands (only scattered Uzumaki after its fall); enemy names never match yours;
   key shinobi from villages that are no longer enemy fronts (allies) are replaced. */
function wtUzuOK(){if(!S||S.clan!=='clan_uzumaki')return true;return typeof uzFallen==='function'?uzFallen():true;}
function wtBadName(n){if(!S||!n)return false;var me=(S.name+(surname()?' '+surname():'')).toLowerCase(),x=String(n).toLowerCase();return x===me||x.indexOf(me+' ')===0;}
function wtUzuName(n){return /uzumaki/i.test(String(n||''));}
var _wtSur=wtSurname;wtSurname=function(v){for(var i=0;i<8;i++){var s=_wtSur(v);if(wtUzuOK()||!/uzumaki/i.test(s))return s;}return '';};
function wtKeyBad(q,war){if(!q||q.dead)return false;if(war.fronts.length&&war.fronts.indexOf(q.v)<0)return true;if(wtBadName(q.n))return true;
  if(!wtUzuOK()&&(wtUzuName(q.n)||(q.cid&&CHAR[q.cid]&&CHAR[q.cid].clan==='clan_uzumaki')))return true;return false;}
var _wtKeys=wtKeys;wtKeys=function(war){var L=_wtKeys.apply(this,arguments),t=wtS();
  if(L.some(function(q){return wtKeyBad(q,war);})){var keep=L.filter(function(q){return !wtKeyBad(q,war);});delete t.keys[war.k];var g=0,fresh;
    do{fresh=_wtKeys(war);delete t.keys[war.k];g++;}while(g<6&&fresh.some(function(q){return wtKeyBad(q,war);}));
    var out=keep.slice();t.kgen=(t.kgen||0)+1;fresh.forEach(function(q){if(out.length<8&&!wtKeyBad(q,war)&&!out.some(function(o){return o.n===q.n||(q.cid&&o.cid===q.cid);})){if(!q.cid)q.id=q.id+'_g'+t.kgen;out.push(q);}});
    var i=0;while(out.length<8&&war.fronts.length&&i++<40){var v=war.fronts[out.length%war.fronts.length],sx=R()<0.5?'f':'m',sn=wtSurname(v),n=nameFor(sx)+(sn?' '+sn:'');if(wtBadName(n))continue;out.push({id:'wtk_'+war.k.replace(/\W/g,'')+'_r'+out.length+'_'+i+'_g'+t.kgen,n:n,ep:pickA(WT_EP),v:v,t:'SSAAABBB'.charAt(out.length),dead:0});}
    t.keys[war.k]=out;L=out;}
  return L;};
WT.keys=wtKeys;
/* canon war foes: no Uzumaki before Uzushio falls */
if(typeof wfFoeList==='function'){var _wtFL=wfFoeList;wfFoeList=function(){var L=_wtFL.apply(this,arguments);if(wtUzuOK())return L;return L.filter(function(x){var f=x.f||{};return !(wtUzuName(f.n)||(f.cid&&CHAR[f.cid]&&CHAR[f.cid].clan==='clan_uzumaki'));});};}
/* v0.5.13 (Tiku): in a Shinobi World War the other villages fight each other too. Each war has fronts between other villages
   (and between your allies and the enemy) in S.wmap.o {"a|b": strength of a, 0-100}. They move every war year, show on the map
   (orange lines) and in the War tab; a front that reaches 0 or 100 is decided. */
var WT_OTHER={ww1:[['village_iwa','village_kumo'],['village_kumo','village_kiri'],['village_suna','village_iwa'],['village_konoha','village_kumo'],['village_konoha','village_iwa'],['village_kiri','village_suna'],['village_ame','village_iwa'],['village_uzushio','village_kiri']],
  ww2:[['village_iwa','village_suna'],['village_kumo','village_kiri'],['village_konoha','village_iwa'],['village_konoha','village_suna'],['village_konoha','village_kiri'],['village_konoha','village_ame'],['village_iwa','village_kumo'],['village_uzushio','village_kiri']],
  ww3:[['village_iwa','village_suna'],['village_kumo','village_kiri'],['village_iwa','village_kumo'],['village_konoha','village_iwa'],['village_konoha','village_kumo'],['village_konoha','village_suna'],['village_kiri','village_suna']]};
function wtInBloc(v){return v===S.village||wtAllied(v);}
function wtOtherPairs(w){if(!w||!w.id||!S)return [];var fr=wfFronts(w);return (WT_OTHER[w.id]||[]).filter(function(p){
  if(p.indexOf('village_uzushio')>=0&&typeof uzFallen==='function'&&uzFallen())return false;var a=wtInBloc(p[0]),b=wtInBloc(p[1]);
  if(a&&b)return false;if(p[0]===S.village||p[1]===S.village)return false; // your own fronts are the normal ones
  if(!a&&!b)return true;return fr.indexOf(a?p[1]:p[0])>=0;}).map(function(p){return wtInBloc(p[1])?[p[1],p[0]]:p;});} // an ally is always side a
function wtOther(w){var m=w&&wmEnsure(w);if(!m)return [];if(!m.o||typeof m.o!=='object'||Array.isArray(m.o))m.o={};var L=wtOtherPairs(w),keep={};
  L.forEach(function(p){var k=p[0]+'|'+p[1];keep[k]=1;if(!isFinite(Number(m.o[k])))m.o[k]=clamp(50+ri(-10,10),0,100);});Object.keys(m.o).forEach(function(k){if(!keep[k])delete m.o[k];});
  return L.map(function(p){return {a:p[0],b:p[1],s:m.o[p[0]+'|'+p[1]]};});}
function wtOtherStep(w){var m=wmEnsure(w);if(!m)return;var L=wtOther(w);m.od=m.od||{};
  L.forEach(function(x){var k=x.a+'|'+x.b;if(m.od[k])return;var d=Math.round(((VSTR[x.a]||30)-(VSTR[x.b]||30))/12+ri(-9,9));m.o[k]=clamp(m.o[k]+d,0,100);
    if(m.o[k]>=100||m.o[k]<=0){m.od[k]=curYear();var win=m.o[k]>=100?x.a:x.b,los=win===x.a?x.b:x.a;log('🗺️ '+w.n+': '+vname(win)+' beat '+vname(los)+' on their front.',wtInBloc(win)?'good':'info');}});}
if(typeof wmStep==='function'){var _wtStep=wmStep;wmStep=function(w,y){var fresh=!(S.wmap&&S.wmap.war===w.id&&S.wmap.y===y);var r=_wtStep.apply(this,arguments);try{if(fresh&&S.wmap&&S.wmap.y===y&&S.wmap.oy!==y){S.wmap.oy=y;wtOtherStep(w);}}catch(e){if(window.SL_DEBUG)throw e;}return r;};}
if(typeof wdMapSVG==='function'){var _wtSVG=wdMapSVG;wdMapSVG=function(){var h=_wtSVG.apply(this,arguments);try{var w=wtCanon();if(!w)return h;var m=wmEnsure(w),ex='';
  wtOther(w).forEach(function(x){if(m.od&&m.od[x.a+'|'+x.b])return;var a=WR_CAP[x.a],b=WR_CAP[x.b];if(!a||!b)return;var mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2+12;
    ex+='<path d="M'+a[0]+' '+a[1]+' Q'+mx+' '+my+' '+b[0]+' '+b[1]+'" stroke="#1d1510" stroke-width="3.2" fill="none" opacity=".4"/><path d="M'+a[0]+' '+a[1]+' Q'+mx+' '+my+' '+b[0]+' '+b[1]+'" stroke="#ff6a1a" stroke-width="1.6" stroke-dasharray="3 3" fill="none"/><text x="'+mx+'" y="'+(my-2)+'" font-size="9" text-anchor="middle">⚔️</text>';});
  var i=h.lastIndexOf('</svg>');return i>=0?h.slice(0,i)+ex+h.slice(i):h;}catch(e){return h;}};}
var _wtOHTML=wtHTML;wtHTML=function(){var h=_wtOHTML.apply(this,arguments);try{var w=wtCanon();if(!w)return h;var m=wmEnsure(w),L=wtOther(w);if(!L.length)return h;
  var s='<h3>🗺️ Fronts between other villages</h3><div class="card">';L.forEach(function(x){var done=m.od&&m.od[x.a+'|'+x.b];
    s+='<div style="margin-top:4px"><b>'+((VILLAGES[x.a]||{}).e||'')+' '+esc((VILLAGES[x.a]||{}).s||vname(x.a))+' vs '+((VILLAGES[x.b]||{}).e||'')+' '+esc((VILLAGES[x.b]||{}).s||vname(x.b))+'</b>'+(wtAllied(x.a)?' <span class="chip ok">your ally</span>':'')+
      (done?' <span class="chip">decided: '+esc(vname(x.s>=100?x.a:x.b))+' won</span>':wtBar(x.s))+'</div>';});
  s+='<div class="muted" style="font-size:12px">Bars show the first village’s side. These fronts move every war year.</div></div>';
  var i=h.indexOf('<h3>🎒 Your front</h3>');return i>=0?h.slice(0,i)+s+h.slice(i):h+s;}catch(e){if(window.SL_DEBUG)throw e;return h;}};
WT.other=wtOther;WT.otherStep=wtOtherStep;
/* v0.5.14 (Tiku): a decided front gives the winner something. The winner takes a border region from the loser on the world map;
   if there is none to take, the winner gets reparations (and your side may get a forbidden scroll). Your own World War fronts are
   decided at 100 (won) or 0 (lost) too. All of it shows in the news. State: S.wmap.fd {village: year} for your fronts. */
function wtSpoils(win,los,why){var r=null;try{r=wdNb(win,los);}catch(e){}var wd=wdEnsure(),mine=wtInBloc(win),lost=wtInBloc(los),t='';
  if(r){wd.own[r[0]]=win;t=vname(win)+' takes '+r[1]+' from '+vname(los)+'.';}
  else{var g=ri(20000,60000);t=vname(los)+' pays '+vname(win)+' '+fmt(g)+' ryō in reparations.';if(mine){var sh=Math.round(g*(S.rank==='kage'?1:0.1));S.ryo+=sh;t+=' Your share: '+fmt(sh)+' ryō.';}}
  if(mine&&win===S.village||mine&&R()<0.4){try{var sc=rwPickScroll('S')||rwPickScroll('A');if(sc){if(window.CV&&CV.law&&CV.law('forbidden')){t+=' A forbidden scroll of '+vname(los)+' ('+scrollName(sc)+') is sealed in the village vault: forbidden jutsu are banned.';}else{inv().scrolls.push(sc);t+=' A forbidden scroll of '+vname(los)+' falls into your hands: '+scrollName(sc)+'.';}}}catch(e){}}
  if(lost&&los===S.village&&!r){var pay=Math.min(S.ryo,S.rank==='kage'?ri(10000,30000):ri(500,2000));S.ryo-=pay;t+=' You lose '+fmt(pay)+' ryō.';}
  log('🏳️ '+why+' '+t,mine?'good':lost?'bad':'info');return t;}
function wtDecideMine(w){var m=wmEnsure(w);if(!m)return;m.fd=m.fd||{};Object.keys(m.s).forEach(function(v){if(m.fd[v])return;var s=m.s[v];if(s<100&&s>0)return;
  if(s>=100&&wdIsKage()&&!wtIsConq(v)){
    m.talks=m.talks||{};var fr=m.talks[v]||(m.talks[v]={s:100}),x={fronts:{}};x.fronts[v]=fr;
    wdSurrender(x,v,null,function(k){
      if(m.fd[v]||S.wmap!==m)return;
      m.fd[v]=curYear();m.fw=m.fw||{};m.fw[v]=1;delete m.talks[v];
      if(k==='annex'||k==='vassal')wdTakeVillage(v,k);
      else if(k==='land')wtSpoils(S.village,v,w.n+' · treaty');
      else if(k==='rep'){var pay=ri(20000,60000);S.ryo+=pay;wdLog(vname(v)+' pays '+fmt(pay)+' ryō in reparations.','good');}
      else wdLog('White peace signed with '+vname(v)+'.','info');
      if(Object.keys(m.s).every(function(a){return m.fw[a];}))wtFinishFronts(w,m);
    });return;
  }
  m.fd[v]=curYear();m.fw=m.fw||{};m.fw[v]=s>=100?1:0;
  if(s>=100)wtSpoils(S.village,v,w.n+': '+vname(v)+' is beaten on its front.');else wtSpoils(v,S.village,w.n+': the '+(WF_FR[v]?WF_FR[v][0]:vname(v)+' front')+' collapsed.');});}
/* other villages' fronts: spoils when decided */
var _wtOS=wtOtherStep;wtOtherStep=function(w){var m=wmEnsure(w),before=m&&m.od?Object.keys(m.od).length:0;var r=_wtOS.apply(this,arguments);try{m=wmEnsure(w);
  Object.keys(m.od||{}).forEach(function(k){if(m.od[k]!==curYear()||(m.ods&&m.ods[k]))return;m.ods=m.ods||{};m.ods[k]=1;var p=k.split('|'),win=m.o[k]>=100?p[0]:p[1],los=win===p[0]?p[1]:p[0];wtSpoils(win,los,w.n+':');});
  if(m.fd&&m.fw)Object.keys(m.fd).forEach(function(v){if(m.s[v]!=null)m.s[v]=m.fw[v]?100:0;});wtDecideMine(w);}catch(e){if(window.SL_DEBUG)throw e;}return r;};
if(typeof wmNudge==='function'){var _wtMN=wmNudge;wmNudge=function(){var r=_wtMN.apply(this,arguments);try{var w=wtCanon();if(w)wtDecideMine(w);}catch(e){if(window.SL_DEBUG)throw e;}return r;};}
/* a decided front stays decided (no drift back); the War tab shows it */
var _wtDHTML=wtHTML;wtHTML=function(){var h=_wtDHTML.apply(this,arguments);try{var w=wtCanon(),m=w&&wmEnsure(w);if(m&&m.fd)Object.keys(m.fd).forEach(function(v){var nm=esc(WF_FR[v]?WF_FR[v][0]:vname(v)+' front');h=h.replace('<b>'+((VILLAGES[v]||{}).e||'')+' '+nm+'</b>','<b>'+((VILLAGES[v]||{}).e||'')+' '+nm+'</b> <span class="chip '+(m.fw&&m.fw[v]?'ok':'no')+'">'+(m.fw&&m.fw[v]?'won':'lost')+' in '+m.fd[v]+'</span>');});}catch(e){}return h;};
WT.spoils=wtSpoils;WT.decideMine=wtDecideMine;WT.otherStep=wtOtherStep;
/* v0.5.18 (Tiku): titled enemies are as strong as their rank. Named war foes (clan heads, canon foes, key shinobi, commanders) use
   their rank's HP and level instead of being tuned down to you, and can never roll "Rookie". Clan heads get a real name and are at
   least A-rank (a strong Jōnin). */
function wtTitled(en,tier){if(!en)return en;en.tier=tier||en.tier||'A';en.canon=1;en.tough=false;var lv=Math.max(1,TIER_LV[en.tier]);en.lv=Math.max(en.lv||1,lv);return en;}
if(typeof wfClanHead==='function'){var _wtCH=wfClanHead;wfClanHead=function(w,fv,y){var r=_wtCH.apply(this,arguments);try{if(r&&r.f&&r.f.o&&r.f.o.ch){
    if(r.f.cid&&(!canonAlive(r.f.cid,y)||charAgeIn(CHAR[r.f.cid],y)<12)){r.f.o.named=0;delete r.f.cid;if(r.f.o.baseN)r.f.n=r.f.o.baseN;}
    if(!r.f.o.named){r.f.o.baseN=r.f.o.baseN||r.f.n;var c=r.f.o.baseN.replace(/^Clan head of the /,'').replace(/ clan$/,'');
    var clObj=(D.clans||[]).filter(function(x){return x.name===c||x.name===c+' clan';})[0];
    var cc=typeof pickCanon==='function'?((clObj?pickCanon({clan:clObj.id,minAge:20,allowKage:false,year:y}):null)||pickCanon({village:fv,minTier:'A',minAge:20,allowKage:false,year:y})):null;
    if(cc){r.f.n=cc.name+', head of the '+c+' clan';r.f.cid=cc.id;r.f.o.named=1;r.p=wfProf(r.f,y);}
    else{var sx=R()<0.75?'m':'f',fn=nameFor(sx),g=0;while(fn===c&&g++<10)fn=nameFor(sx);var nm=fn+' '+c;
    if(typeof wtBadName==='function'&&wtBadName(nm))nm=nameFor(sx==='m'?'f':'m')+' '+c;r.f.n=nm+', head of the '+c+' clan';r.f.o.named=1;r.p=wfProf(r.f,y);}}}}catch(e){}return r;};}
if(typeof wfEnemy==='function'){var _wtEn=wfEnemy;wfEnemy=function(F,w,fv,y,risk){var en=_wtEn.apply(this,arguments);try{if(F&&!F.generic&&F.f){var t=en.tier||'B';if(F.f.o&&F.f.o.ch&&'DCBAS'.indexOf(t)<3)t='A';wtTitled(en,t);
    if(F.f.o&&F.f.o.ch)en.name=en.name.replace(/, (Genin|Chūnin|Jōnin)\)$/,', clan head)');}}catch(e){if(window.SL_DEBUG)throw e;}return en;};}
/* key shinobi and battle leaders */
var _wtHunt=wtHunt;wtHunt=function(k,id){var sp0=wtSpy;wtSpy=function(m){try{if(m&&m.combatSpec&&m.combatSpec.enemy&&m.combatSpec.enemy.wtKey){var e=m.combatSpec.enemy;if(!e.cid)wtTitled(e,e.tier);}}catch(x){}if(sp0)sp0(m);};try{return _wtHunt.apply(this,arguments);}finally{wtSpy=sp0;}};
WT.hunt=wtHunt;if(window.WF){WF.clanHead=wfClanHead;WF.enemy=wfEnemy;}
/* v0.5.20 (Tiku): a village that loses all its land is conquered. It leaves every war (its fronts end, no war lines), the map marks
   it occupied, and the conqueror decides its fate: annex (its shinobi join you), vassal (yearly tribute) or occupation (plunder now,
   high rebellion risk). Every year a conquered village may rise up and take back its capital. State: S.world.conq {v:{by,y,how}}. */
function wtConq(){var w=wdEnsure();if(!w.conq||typeof w.conq!=='object'||Array.isArray(w.conq))w.conq={};return w.conq;}
function wtIsConq(v){try{return !!wtConq()[v];}catch(e){return false;}}
function wtConqCheck(){if(!S||!S.alive||typeof wdEnsure!=='function')return;var w=wdEnsure(),c=wtConq();
  Object.keys(VSTR).forEach(function(v){if(c[v]){if(wdRegionsOf(v).length){delete c[v];log('🏯 '+vname(v)+' is free again.','info');}return;}
    if(v===S.village||(v==='village_uzushio'&&typeof uzFallen==='function'&&uzFallen()))return;if(wdRegionsOf(v).length)return;
    var cap=WT_CAPR[v],by=cap&&w.own[cap]&&w.own[cap]!=='none'?w.own[cap]:null;if(!by){var cnt={};WR.forEach(function(r){if(r[3]===v&&w.own[r[0]]&&w.own[r[0]]!=='none')cnt[w.own[r[0]]]=(cnt[w.own[r[0]]]||0)+1;});by=Object.keys(cnt).sort(function(a,b){return cnt[b]-cnt[a];})[0]||null;}
    if(!by)return;
    var active=wdAtWar(v);
    if(!active&&S.wmap&&S.wmap.talks&&S.wmap.talks[v])return;
    if(!active&&by===S.village&&wdIsKage()&&S.wmap&&S.wmap.s&&S.wmap.s[v]!=null&&wtCanon()&&!(S.wmap.fd&&S.wmap.fd[v])){S.wmap.s[v]=100;wtDecideMine(wtCanon());return;}
    if(active&&by===S.village&&wdIsKage()){wdSurrender(active,v);return;}
    c[v]={by:by,y:curYear(),how:''};
    (w.wars||[]).forEach(function(x){if(x.fronts[v]&&!x.fronts[v].done){x.fronts[v].done='conquered';}});(w.wars||[]).slice().forEach(function(x){wdEndCheck(x);});
    w.ai=(w.ai||[]).filter(function(x){return x.a!==v&&x.b!==v;});delete w.warn[v];
    var mine=by===S.village||wtAllied(by);
    if(by===S.village&&S.rank==='kage'&&!HEADLESS){wtQ({title:'🏯 '+vname(v)+' has fallen',text:vname(v)+' has lost all of its land. Its Kage surrenders to you. What becomes of it?',choices:[
        {text:'🤝 Annex it: its land and taxes are yours (its shinobi resent you; some go missing-nin)',fn:function(){wtConqFate(v,'annex');}},
        {text:'📜 Make it a vassal: it keeps its Kage and pays you tribute every year',fn:function(){wtConqFate(v,'vassal');}},
        {text:'⛓️ Occupy and plunder it: ryō now, but a high risk of rebellion',fn:function(){wtConqFate(v,'occupy');}}]});}
    else wtConqFate(v,pickA(['annex','vassal','occupy']),true);
    log('🏯 '+vname(v)+' has lost all of its land and is conquered by '+vname(by)+'. It leaves the war.',mine?'good':'info');});}
function wtConqFate(v,how,quiet){var c=wtConq()[v];if(!c)return;c.how=how;var w=wdEnsure(),mine=c.by===S.village,K=mine&&S.rank==='kage';
  if(how==='annex'){if(mine&&w.forces){var f=w.forces,str=VSTR[v]||30;f.genin+=Math.round(str*0.8);f.chunin+=Math.round(str*0.4);f.jonin+=Math.round(str*0.15);}
    log('🤝 '+vname(v)+' is annexed by '+vname(c.by)+'.'+(mine?' Many of its shinobi join your village; some refuse and go into hiding.':''),mine?'good':'info');}
  else if(how==='vassal')log('📜 '+vname(v)+' becomes a vassal of '+vname(c.by)+' and must pay tribute every year.',mine?'good':'info');
  else{var g=ri(30000,80000);if(K)S.ryo+=g;log('⛓️ '+vname(c.by)+' occupies '+vname(v)+(K?' and plunders '+fmt(g)+' ryō for your treasury.':'.')+' Its people seethe.',mine?'good':'info');}
  if(!quiet)save();}
function wtConqYear(){if(!S||!S.alive||typeof wdEnsure!=='function')return;var c=wtConq(),w=wdEnsure();Object.keys(c).forEach(function(v){var q=c[v];if(q.y===curYear())return;
    if(q.how==='vassal'&&q.by===S.village&&S.rank==='kage'){var t=ri(4000,9000);S.ryo+=t;log('📜 '+vname(v)+' pays you '+fmt(t)+' ryō in tribute.','good');}
    if(q.how==='annex')return;var risk=q.how==='vassal'?0.05:0.2;if(R()<risk){var cap=WT_CAPR[v];if(cap&&w.own[cap]!==undefined){w.own[cap]=v;delete c[v];log('🔥 Rebellion! '+vname(v)+' rises up and takes back its capital from '+vname(q.by)+'.',q.by===S.village?'bad':'info');if(q.by===S.village)w.rel[v]=-80;}}});}
/* conquered villages are out of every war */
if(typeof wfFronts==='function'){var _wtFrC=wfFronts;wfFronts=function(){return _wtFrC.apply(this,arguments).filter(function(v){return !wtIsConq(v);});};}
if(typeof wmFoes==='function'){var _wtFoC=wmFoes;wmFoes=function(){return _wtFoC.apply(this,arguments).filter(function(v){return !wtIsConq(v);});};}
var _wtOPC=wtOtherPairs;wtOtherPairs=function(){return _wtOPC.apply(this,arguments).filter(function(p){return !wtIsConq(p[0])&&!wtIsConq(p[1]);});};
if(typeof wdVillages==='function'){var _wtVil=wdVillages;wdVillages=function(){var L=_wtVil.apply(this,arguments);try{var c=S&&S.world&&S.world.conq;if(c)L=L.filter(function(v){return !c[v];});}catch(e){}return L;};}
/* checks: after spoils and captures, and every year */
var _wtSpC=wtSpoils;wtSpoils=function(){var r=_wtSpC.apply(this,arguments);try{wtConqCheck();}catch(e){if(window.SL_DEBUG)throw e;}return r;};
var _wtCapC=wtCapture;wtCapture=function(){var r=_wtCapC.apply(this,arguments);try{wtConqCheck();}catch(e){if(window.SL_DEBUG)throw e;}return r;};
if(typeof wdPeace==='function'){var _wtPC=wdPeace;wdPeace=function(){var r=_wtPC.apply(this,arguments);try{wtConqCheck();}catch(e){if(window.SL_DEBUG)throw e;}return r;};}
var _wtAgeC=ageUp;ageUp=function(){var a=S&&S.age;var r=_wtAgeC.apply(this,arguments);if(S&&S.alive&&S.age!==a){try{wtConqYear();wtConqCheck();}catch(e){if(window.SL_DEBUG)throw e;}}return r;};
/* the map: conquered villages are marked; the region panel says who holds them */
if(typeof wdMapSVG==='function'){var _wtSVGc=wdMapSVG;wdMapSVG=function(){var h=_wtSVGc.apply(this,arguments);try{var c=S&&S.world&&S.world.conq;if(c)Object.keys(c).forEach(function(v){var V=VILLAGES[v]||{};if(!V.s)return;
  var tag=c[v].how==='vassal'?' (vassal)':c[v].how==='annex'?' (annexed)':' (occupied)';h=h.split('>'+esc(V.s)+'</text>').join('>'+esc(V.s)+tag+'</text>');});}catch(e){}return h;};}
var _wtCHTML=wtHTML;wtHTML=function(){var h=_wtCHTML.apply(this,arguments);try{var c=S&&S.world&&S.world.conq;if(c&&Object.keys(c).length){var s='<h3>🏯 Conquered villages</h3>'+Object.keys(c).map(function(v){var q=c[v];return '<div class="card muted">'+((VILLAGES[v]||{}).e||'')+' <b>'+esc(vname(v))+'</b>: '+({annex:'annexed by',vassal:'vassal of',occupy:'occupied by'}[q.how]||'conquered by')+' '+esc(vname(q.by))+' since '+q.y+'. It can rebel.</div>';}).join('');
  var i=h.indexOf('<h3>Wars elsewhere</h3>');if(i<0)i=h.indexOf('<h3>Recent</h3>');if(i<0)i=h.lastIndexOf('<button class="btn" data-wt="map">');h=i>=0?h.slice(0,i)+s+h.slice(i):h+s;}}catch(e){}return h;};
WT.conq=wtConq;WT.conqCheck=wtConqCheck;WT.conqYear=wtConqYear;WT.conqFate=wtConqFate;
/* every land can be taken: once a village holds only its capital, winning a front against it takes the capital too (then it is
   conquered). Unclaimed lands (Rivers, Frost, Hot Springs, the Uzushio ruins...) can be claimed by a Kage; AI villages claim them too. */
if(typeof wdNb==='function'){var _wtNb=wdNb;wdNb=function(a,b){var r=_wtNb.apply(this,arguments);if(r||!S||b===S.village)return r;var L=wdRegionsOf(b);return L.length?L[0]:null;};}
function wtUnclaimed(){var w=wdEnsure();return WR.filter(function(r){return w.own[r[0]]==='none';});}
function wtClaim(rid){var w=wdEnsure();if(S.rank!=='kage'||w.ap<=0||S.ryo<10000)return;var r=WR.filter(function(q){return q[0]===rid;})[0];if(!r||w.own[rid]!=='none')return;
  w.ap--;S.ryo-=10000;w.own[rid]=S.village;wdLog('🚩 You claim '+r[1]+' for '+vname(S.village)+' (10,000 ryō, 1 Kage action).','good');save();}
var _wtYC=wtConqYear;wtConqYear=function(){_wtYC.apply(this,arguments);try{var w=wdEnsure(),un=wtUnclaimed();if(un.length&&R()<0.08){var r=pickA(un),vs=wdVillages().filter(function(v){return v!==S.village&&wdRegionsOf(v).length;});
  if(vs.length){var v=pickA(vs);w.own[r[0]]=v;log('🚩 '+vname(v)+' claims the unclaimed land of '+r[1]+'.','info');}}}catch(e){if(window.SL_DEBUG)throw e;}};
var _wtUHTML=wtHTML;wtHTML=function(){var h=_wtUHTML.apply(this,arguments);try{if(S&&S.rank==='kage'){var w=wdEnsure(),un=wtUnclaimed();if(un.length){var s='<h3>🚩 Unclaimed lands</h3><div class="muted" style="margin-bottom:6px">As Kage you can claim land nobody holds: 10,000 ryō and 1 Kage action ('+w.ap+'/3 left).</div>'+
  un.map(function(r){return act('wt','claim|'+r[0],(WR_TER[r[4]]||'🗺️')+' Claim '+esc(r[1]),esc(r[2])+' · held by nobody',w.ap<=0||S.ryo<10000);}).join('');var i=h.lastIndexOf('<button class="btn" data-wt="map">');h=i>=0?h.slice(0,i)+s+h.slice(i):h+s;}}}catch(e){if(window.SL_DEBUG)throw e;}return h;};
var _wtActU=wtAct;wtAct=function(g){var p=String(g).split('|');if(p[0]==='claim'){wtClaim(p[1]);render();return;}return _wtActU.apply(this,arguments);};WT.act=wtAct;WT.claim=wtClaim;WT.unclaimed=wtUnclaimed;

/* v0.5.24 (Tiku): every front has its own people. Each enemy front has its own 8 key shinobi from that village, with names and
   epithets unique in the war. Kill all 8 of a front and that village surrenders on its front (it is decided: you take land or
   reparations). Win every front and the war is won. Keys of conquered villages disappear with their front.
   State: S.wt.fk {"war#village":[keys]}, S.wt.fu {war:{names}}, S.wt.won["war#village"]=year. Old war-wide lists: dead keys carry over. */
var WT_EP2=WT_EP.concat(['the Crimson Blade','the Iron Lotus','of the Seven Kunai','the Ghost Fist','the Rock Serpent','the Gale Fang','the Pale Moth','the Last Ember','the Ironwood','the Grey Heron','the Bloody Crane','the Quiet Storm',
  'of the Burning Sands','the Hollow Mask','the Deep Current','the Cliff Breaker','the Lightning Mantis','the Frost Viper','the Dune Jackal','the Tide Lord','the Coal Bear','the Cloud Tiger','the Steel Moth','the Rain Shade',
  'the Twin Fang','the Bone Crow','the Golden Hornet','the Mud Dragon','the Scarlet Kite','the Night Wolf','the Thousand Wires','the Blind Archer','the Ash Monk','the Smiling Blade','the Broken Horn','the River Ghost',
  'the Stone Widow','the Copper Wasp','the Storm Crow','the Hidden Mist','the Long Shadow','the Burning Fox']);
function wtFK(){var t=wtS();if(!t.fk||typeof t.fk!=='object'||Array.isArray(t.fk))t.fk={};if(!t.fu||typeof t.fu!=='object'||Array.isArray(t.fu))t.fu={};return t;}
function wtFrontKeys(war,v){var t=wtFK(),k=war.k+'#'+v,L=t.fk[k];var used=t.fu[war.k]=t.fu[war.k]||{};
  if(L)L=L.filter(function(q){return q.dead||!wtKeyBad(q,war);});else{L=[];(t.keys[war.k]||[]).forEach(function(q){if(q.dead&&q.v===v){L.push(q);used[q.n]=1;if(q.ep)used[q.ep]=1;}});}
  var y=curYear(),g=0;while(L.length<8&&g++<60){var i=L.length,c=null;
    var cand=D.chars.filter(function(x){if(x.village!==v||used[x.name]||'ABS'.indexOf(x.tier)<0)return false;var a=charAgeIn(x,y);if(a==null||a<16||a>65||!canonAlive(x.id,y))return false;
      if(S.killed&&S.killed[x.id]!=null)return false;try{if(typeof ksProt==='function'&&ksProt(x.id))return false;}catch(e){}var kv=kageOf(v,y);if(kv&&kv.c&&kv.c.id===x.id)return false;if(!wtUzuOK()&&x.clan==='clan_uzumaki')return false;return !wtBadName(x.name);});
    if(!cand.length)cand=D.chars.filter(function(x){if(x.village!==v||used[x.name])return false;var a=charAgeIn(x,y);if(a==null||a<14||a>70||!canonAlive(x.id,y))return false;
      if(S.killed&&S.killed[x.id]!=null)return false;try{if(typeof ksProt==='function'&&ksProt(x.id))return false;}catch(e){}var kv=kageOf(v,y);if(kv&&kv.c&&kv.c.id===x.id)return false;if(!wtUzuOK()&&x.clan==='clan_uzumaki')return false;return !wtBadName(x.name);});
    if(cand.length)c=pickA(cand);
    if(c){used[c.name]=1;L.push({id:'wtk_'+c.id+'_'+war.k.replace(/\W/g,''),cid:c.id,n:c.name,ep:'',v:v,t:c.tier,dead:0});continue;}
    var sx=R()<0.5?'f':'m',sn=wtSurname(v),n=nameFor(sx)+(sn?' '+sn:''),ep=pickA(WT_EP2.filter(function(e){return !used[e];}))||pickA(WT_EP2);if(used[n]||wtBadName(n)||(sn&&n.split(' ')[0]===sn))continue;
    used[n]=1;used[ep]=1;L.push({id:'wtk_'+war.k.replace(/\W/g,'')+'_'+v.replace('village_','')+'_'+i+'_'+(t.kgen=(t.kgen||0)+1),n:n,ep:ep,v:v,t:'SSAAABBB'.charAt(i),dead:0});}
  L.sort(function(a,b){return 'SABCD'.indexOf(a.t)-'SABCD'.indexOf(b.t);});t.fk[k]=L;return L;}
wtKeys=function(war){var L=[];war.fronts.forEach(function(v){L=L.concat(wtFrontKeys(war,v));});return L;};
wtKilled=function(war,v){var L=v?wtFrontKeys(war,v):wtKeys(war);return L.filter(function(q){return q.dead;}).length;};
wtKeyDown=function(key){var p=String(key).split('|'),war=wtWar(p[0]);if(!war)return false;var q=wtKeys(war).filter(function(x){return x.id===p[1];})[0];if(!q||q.dead)return false;q.dead=curYear();
  var n=wtKilled(war,q.v);log('🎯 '+wtKeyName(q)+', one of the 8 key shinobi of the '+wtFrontName(war,q.v)+', is dead ('+n+'/8).','good');
  if(n>=8)wtFrontFall(war,q.v);else wtNudge(war,q.v,6,'you killed '+q.n);return true;};
function wtFinishFronts(w,m){
  var t=wtS(),k='c:'+w.id;if(t.won[k])return;
  t.won[k]=curYear();var rec=wRec(w);rec.e=curYear();rec.out='victory';S.rep+=10;
  wtQ({title:'🏆 The war is won',text:'Every front has signed terms with '+vname(S.village)+'.',choices:[
    {text:'🎖️ Stand with the survivors',fn:function(){S.rep=(S.rep||0)+2;S.happiness=clamp((S.happiness||50)+4,0,100);}},
    {text:'🪦 Walk the memorial stone and read the names',fn:function(){S.trauma=clamp((S.trauma||0)+3,0,100);S.happiness=clamp((S.happiness||50)-2,0,100);}}]});
}
function wtFrontFall(war,v){var t=wtS(),k=war.k+'#'+v;if(t.won[k])return;t.won[k]=curYear();S.rep+=6;if(typeof addMerit==='function')addMerit(2);
  log('🏆 All 8 key shinobi of the '+wtFrontName(war,v)+' are dead. '+vname(v)+' surrenders on its front.','good');
  if(war.kind==='w'){var fr=war.x.fronts[v];if(fr&&!fr.done)wdSurrender(war.x,v,'land');}
  else{var m=wmEnsure(war.w);if(m){m.s[v]=100;wtDecideMine(war.w);var all=Object.keys(m.s).every(function(x){return m.fw&&m.fw[x];});
    if(all&&!t.won[war.k]){t.won[war.k]=curYear();try{var rec=wRec(war.w);rec.e=curYear();rec.out='victory';}catch(e){}S.rep+=10;log('🏆 Every front is won. The '+war.n+' ends this year in victory for '+vname(S.village)+'.','good');
      wtQ({title:'🏆 The war is won',text:'Every enemy front has surrendered. '+vname(S.village)+' will remember your name.',choices:[
    {text:'🎖️ Stand with the survivors',fn:function(){S.rep=(S.rep||0)+2;S.happiness=clamp((S.happiness||50)+4,0,100);}},
    {text:'🪦 Walk the memorial stone and read the names',fn:function(){S.trauma=clamp((S.trauma||0)+3,0,100);S.happiness=clamp((S.happiness||50)-2,0,100);}}]});}}}}
function wtKeysHTML(war){var t=wtS(),p=wtPost(),h='',fv=p&&p.war.k===war.k?p.v:war.fronts[0];if(!fv)return '';
  h+='<h3>🎯 Key enemy shinobi</h3><div class="muted" style="margin-bottom:6px">Every front has its own 8. Kill all 8 of a front and that village surrenders there (the victorious Kage sets terms). Win the hunt, then choose to kill them.</div>';
  h+='<div class="card">'+war.fronts.map(function(v){var n=wtKilled(war,v),won=t.won[war.k+'#'+v];return '<div'+(v===fv?' style="font-weight:700"':'')+'>'+((VILLAGES[v]||{}).e||'')+' '+esc(wtFrontName(war,v))+': '+(won?(n>=8?'all 8 dead, surrendered':'this front is over'):n+'/8 killed')+(v===fv?' ← shown below':'')+'</div>';}).join('')+'</div>';
  wtFrontKeys(war,fv).forEach(function(q){if(q.dead){h+='<div class="card muted">☠️ <s>'+esc(wtKeyName(q))+'</s> · killed in '+q.dead+'</div>';return;}
    var dis=!wtCanAct()||t.ap<=0||!!t.won[war.k+'#'+fv];h+=act('wt','hunt|'+war.k+'|'+q.id,'🎯 '+esc(wtKeyName(q))+' <span class="rk '+q.t+'">'+q.t+'</span>'+(typeof tmPL==='function'?' '+tmChip(q.cid?tmPL({cid:q.cid}):tmPL({tier:q.t})):''),
      esc(vname(q.v))+(q.cid?' · canon':'')+(dis?(wtCanAct()?' · no war actions left':' · Genin aged 10 and up only'):' · Hunt: a deadly fight · 1 war action'),dis);});
  if(!p||p.war.k!==war.k)h+='<div class="muted">Report to a front to see its own key shinobi.</div>';return h;}
/* annex no longer adds the conquered village's shinobi to yours (Tiku): it gives income; its shinobi resent you, some go missing-nin */
var _wtFate=wtConqFate;wtConqFate=function(v,how,quiet){if(how!=='annex')return _wtFate.apply(this,arguments);var c=wtConq()[v];if(!c)return;c.how='annex';
  var world=wdEnsure();wdRegionsOf(v).forEach(function(r){world.own[r[0]]=c.by;});
  if(typeof GWV!=='undefined'){GWV.recolor=true;GWV.dirty=2;}
  var mine=c.by===S.village,K=mine&&S.rank==='kage';
  log('🤝 '+vname(v)+' is annexed by '+vname(c.by)+'. Its land and taxes now belong to '+vname(c.by)+'. Its shinobi resent the new masters; some flee and become missing-nin.',mine?'good':'info');if(!quiet)save();};
var _wtCY2=wtConqYear;wtConqYear=function(){try{var c=wtConq();Object.keys(c).forEach(function(v){var q=c[v];if(q.how==='annex'&&q.by===S.village&&S.rank==='kage'&&q.y!==curYear()){var g=ri(3000,7000);S.ryo+=g;log('🏯 Taxes from annexed '+vname(v)+': '+fmt(g)+' ryō.','good');}});}catch(e){}return _wtCY2.apply(this,arguments);};
WT.keys=wtKeys;WT.killed=wtKilled;WT.keyDown=wtKeyDown;WT.frontKeys=wtFrontKeys;WT.frontFall=wtFrontFall;WT.conqFate=wtConqFate;WT.conqYear=wtConqYear;
