/* ---------- jutsu gallery (v0.2.3): browse every technique, filter, known/locked, lazy list ---------- */
var JG={q:'',nature:'all',clan:'all',kg:'all',type:'all',rank:'all',knownOnly:false,shown:40,exp:{},idx:null,map:null,page:40};
var JG_EL={fire:'🔥',water:'💧',wind:'🌪️',lightning:'⚡',earth:'🪨',wood:'🌳',sand:'🏜️',gold_dust:'✨',vitality:'✚',ice:'❄️',lava:'🌋',boil:'♨️',magnet:'🧲'};
var JG_EL_SET={'fire':1,'water':1,'wind':1,'lightning':1,'earth':1,'wood':1,'sand':1,'gold_dust':1,'vitality':1,'ice':1,'lava':1,'boil':1,'magnet':1};
var JG_TYPE={ninjutsu:'Ninjutsu',taijutsu:'Taijutsu',genjutsu:'Genjutsu',fuinjutsu:'Fūinjutsu',dojutsu:'Dōjutsu',mangekyo:'Mangekyō',kekkei_genkai:'Kekkei Genkai',sensory:'Sensory',tool:'Tool',utility:'Utility'};
function jgEl(na){return na&&JG_EL[na]?JG_EL[na]:(na?'🌀':'');}
function jgNatureKey(na){if(!na)return 'none';return JG_EL_SET[na]?'elem:'+na:'other';}
function jgIsMedical(T){if(/mystic(?:al)? palm|medical ninjutsu|chakra scalpel|healing|\bheal\b/i.test((T.n||'')+' '+(T.d||'')))return true;return (T.e||[]).some(function(e){return e.k==='h';});}
function jgIsKen(T){return /\bkenjutsu\b|iaido|chakra blade|great blade style|quiet blade|sword style/i.test((T.n||'')+' '+(T.d||''));}
function jgIndex(){
  if(JG.idx)return JG.idx;
  var rec={},list=[];
  Object.keys(D.techs).forEach(function(id){var T=D.techs[id];rec[id]={id:id,n:T.n,r:T.r,t:T.t,na:T.na||null,c:T.c,cd:T.cd,p:T.p,d:T.d||'',cl:T.cl,o:T.o?1:0,lv:1,clans:[],kgs:[],nodeIds:[],medical:jgIsMedical(T),kenjutsu:jgIsKen(T)};});
  D.clans.forEach(function(c){(c.nodes||[]).forEach(function(n){
    var kgs=((n.requirements||{}).kekkei_genkai||[]).concat((n.requirements||{}).kg?[(n.requirements||{}).kg]:[]);
    (n.technique_ids||[]).forEach(function(id){var r=rec[id];if(!r)return;if(r.clans.indexOf(c.id)<0)r.clans.push(c.id);if(r.nodeIds.indexOf(n.id)<0){r.nodeIds.push(n.id);r.lv=Math.max(r.lv,nodeLv(n));}kgs.forEach(function(k){if(k&&r.kgs.indexOf(k)<0)r.kgs.push(k);});});
  });});
  Object.keys(rec).forEach(function(id){list.push(rec[id]);});
  list.sort(function(a,b){return 'DCBAS'.indexOf(a.r)-'DCBAS'.indexOf(b.r)||a.n.localeCompare(b.n);});
  JG.idx=list;JG.map=rec;return list;
}
function jgKnown(id){
  if(!S||!S.learned||!JG.map) {if(!JG.map)jgIndex();if(!S||!S.learned)return false;}
  var r=JG.map[id],i;if(!r)return false;for(i=0;i<r.nodeIds.length;i++)if(S.learned[r.nodeIds[i]])return true;return false;
}
function jgKnownSet(){var s={},i,r;jgIndex();if(!S||!S.learned)return s;for(i=0;i<JG.idx.length;i++){r=JG.idx[i];if(jgKnown(r.id))s[r.id]=1;}return s;}
function jgFilter(opts){
  opts=opts||{};var q=(opts.q!=null?opts.q:JG.q).trim().toLowerCase();
  var nature=opts.nature!=null?opts.nature:JG.nature, clan=opts.clan!=null?opts.clan:JG.clan, kg=opts.kg!=null?opts.kg:JG.kg;
  var typ=opts.type!=null?opts.type:JG.type, rank=opts.rank!=null?opts.rank:JG.rank, knownOnly=opts.knownOnly!=null?opts.knownOnly:JG.knownOnly;
  var out=[],i,r,known,hit,j,cn;
  jgIndex();
  for(i=0;i<JG.idx.length;i++){
    r=JG.idx[i];known=jgKnown(r.id);if(knownOnly&&!known)continue;
    if(rank!=='all'&&r.r!==rank)continue;
    if(typ!=='all'){if(typ==='medical'){if(!r.medical)continue;}else if(typ==='kenjutsu'){if(!r.kenjutsu)continue;}else if(typ==='passive'){continue;}else if(r.t!==typ)continue;}
    if(nature!=='all'){if(nature==='none'){if(r.na)continue;}else if(nature==='other'){if(!r.na||JG_EL_SET[r.na])continue;}else if(r.na!==nature)continue;}
    if(clan==='open'){if(!r.o)continue;}else if(clan==='shared'){if(r.clans.length<2)continue;}else if(clan!=='all'&&r.clans.indexOf(clan)<0)continue;
    if(kg==='none'){if(r.kgs.length)continue;}else if(kg!=='all'&&r.kgs.indexOf(kg)<0)continue;
    if(q){hit=r.n.toLowerCase().indexOf(q)>=0||(r.d&&r.d.toLowerCase().indexOf(q)>=0)||(r.t&&r.t.indexOf(q)>=0)||(r.na&&String(r.na).toLowerCase().indexOf(q)>=0);
      if(!hit)for(j=0;j<r.clans.length;j++){cn=cname(r.clans[j]);if(cn.toLowerCase().indexOf(q)>=0||r.clans[j].indexOf(q)>=0){hit=true;break;}}
      if(!hit)continue;}
    out.push(r);
  }
  return out;
}
function jgCounts(opts){
  jgIndex();var all=JG.idx,known=0,i;for(i=0;i<all.length;i++)if(jgKnown(all[i].id))known++;
  var f=jgFilter(opts||{});var fk=0;for(i=0;i<f.length;i++)if(jgKnown(f[i].id))fk++;
  return {total:all.length,known:known,filtered:f.length,filteredKnown:fk};
}
function jgSel(id,val,opts,lab){
  return '<label class="jg-lab">'+esc(lab)+'<select id="'+id+'">'+opts.map(function(o){return '<option value="'+esc(o.v)+'"'+(val===o.v?' selected':'')+'>'+esc(o.l)+'</option>';}).join('')+'</select></label>';
}
function jgCard(r,known){
  var open=!!JG.exp[r.id], el=jgEl(r.na), clans=r.clans.map(cname).join(', ');
  var typ=JG_TYPE[r.t]||r.t, cost=(r.c!=null&&r.c!=='')?'⚡ '+r.c:'';
  return '<button type="button" class="jg-card '+(known?'known':'lock')+(open?' open':'')+'" data-jid="'+esc(r.id)+'">'+
    '<div class="jg-top"><span class="rk '+r.r+'">'+r.r+'</span><b>'+esc(r.n)+'</b>'+(el?'<span class="jg-el" title="'+esc(r.na||'')+'">'+el+'</span>':'')+(r.o?'<span class="jg-op">Open</span>':'')+(!known&&MT_AGE[r.r]?'<span class="jg-lv">'+MT_AGE[r.r]+'+</span>':'')+(known?'<span class="jg-k">Known</span>':'<span class="jg-k lock">🔒</span>')+'</div>'+
    '<div class="jg-meta">'+esc(typ)+(cost?' · '+cost:'')+(clans?' · '+esc(clans):'')+(r.na?' · '+esc(r.na):'')+'</div>'+(open&&(r.r==='A'||r.r==='S')?'<div class="jg-art">'+jutsuArt(r.id,{w:'100%'})+'</div>':'')+
    '<div class="jg-d">'+esc(r.d||'No description.')+'</div></button>';
}
function jgFilterBar(){
  var natures=[{v:'all',l:'All natures'},{v:'none',l:'No nature'},{v:'fire',l:'🔥 Fire'},{v:'water',l:'💧 Water'},{v:'wind',l:'🌪️ Wind'},{v:'lightning',l:'⚡ Lightning'},{v:'earth',l:'🪨 Earth'},{v:'wood',l:'🌳 Wood'},{v:'sand',l:'🏜️ Sand'},{v:'gold_dust',l:'✨ Gold Dust'},{v:'vitality',l:'✚ Vitality'},{v:'other',l:'🌀 Other'}];
  var clans=[{v:'all',l:'All clans'},{v:'clanless',l:'Clanless'},{v:'open',l:'Open to everyone'},{v:'shared',l:'Shared'}];
  D.clans.slice().filter(function(c){return c.id!=='clanless';}).sort(function(a,b){return a.name.localeCompare(b.name);}).forEach(function(c){clans.push({v:c.id,l:c.name});});
  var kgs=[{v:'all',l:'All bloodlines'},{v:'none',l:'No Kekkei Genkai'}];
  Object.keys(D.kgs).forEach(function(id){kgs.push({v:id,l:D.kgs[id].name});});
  var types=[{v:'all',l:'All types'}];
  ['ninjutsu','taijutsu','genjutsu','fuinjutsu','dojutsu','mangekyo','kekkei_genkai','sensory','tool','utility','kenjutsu','medical'].forEach(function(t){types.push({v:t,l:JG_TYPE[t]||(t==='kenjutsu'?'Kenjutsu':t==='medical'?'Medical':t)});});
  var ranks=[{v:'all',l:'All ranks'}].concat(['D','C','B','A','S'].map(function(r){return {v:r,l:r+'-rank'};}));
  return '<div class="jg-filters">'+jgSel('jg-na',JG.nature,natures,'Nature')+jgSel('jg-cl',JG.clan,clans,'Clan')+jgSel('jg-kg',JG.kg,kgs,'Kekkei Genkai')+jgSel('jg-ty',JG.type,types,'Type')+jgSel('jg-rk',JG.rank,ranks,'Rank')+'</div>';
}
function jutsuGallery(){
  JG.shown=JG.page;JG.exp={};jgIndex();
  var el=$('jgal');if(!el)return;el.classList.add('on');
  jgPaint();
}
function jgPaint(){
  var el=$('jgal');if(!el)return;
  var cts=jgCounts(), list=jgFilter(); list=list.slice().sort(function(a,b){var ka=jgKnown(a.id)?0:1,kb=jgKnown(b.id)?0:1;return ka-kb;}); var slice=list.slice(0,JG.shown);
  var more=list.length>slice.length;
  var h='<div class="jg-head"><div class="jg-title"><b>📜 Jutsu gallery</b><span class="jg-count"><b>'+cts.known+'</b> / '+cts.total+' known'+(cts.filtered!==cts.total?' · showing '+cts.filtered:'')+'</span></div><button type="button" class="jg-x" id="jg-x" aria-label="Close">✕</button></div>';
  h+='<div class="jg-tools"><input id="jg-q" type="search" placeholder="Search jutsu, clan, nature…" value="'+esc(JG.q)+'" autocomplete="off">'+
    '<button type="button" class="jg-tog'+(JG.knownOnly?' on':'')+'" id="jg-ko" aria-pressed="'+(JG.knownOnly?'true':'false')+'">'+(JG.knownOnly?'✓ ':'')+'Known only</button></div>';
  h+=jgFilterBar();
  h+='<div class="jg-list" id="jg-list">'+slice.map(function(r){return jgCard(r,jgKnown(r.id));}).join('')+(slice.length?'':'<div class="jg-empty">No jutsu match those filters.</div>')+(more?'<div class="jg-more muted">Scroll for more · '+slice.length+' of '+list.length+'</div>':'')+'</div>';
  el.innerHTML=h;
  jgBind();
}
function jgBind(){
  var el=$('jgal'), list=$('jg-list');if(!el)return;
  function read(){var q=$('jg-q'),na=$('jg-na'),cl=$('jg-cl'),kg=$('jg-kg'),ty=$('jg-ty'),rk=$('jg-rk');
    JG.q=q?q.value:'';JG.nature=na?na.value:'all';JG.clan=cl?cl.value:'all';JG.kg=kg?kg.value:'all';JG.type=ty?ty.value:'all';JG.rank=rk?rk.value:'all';}
  function refill(){read();JG.shown=JG.page;jgPaint();}
  if($('jg-x'))$('jg-x').onclick=function(){jgClose();};
  ['jg-na','jg-cl','jg-kg','jg-ty','jg-rk'].forEach(function(id){if($(id))$(id).onchange=refill;});
  if($('jg-ko'))$('jg-ko').onclick=function(){JG.knownOnly=!JG.knownOnly;JG.shown=JG.page;jgPaint();};
  if($('jg-q')){var t; $('jg-q').oninput=function(){clearTimeout(t);t=setTimeout(refill,80);}; $('jg-q').onkeydown=function(e){if(e&&e.key==='Enter'){clearTimeout(t);refill();}};}
  if(list){list.onscroll=function(){if(list.scrollTop+list.clientHeight>list.scrollHeight-120){var n=jgFilter().length;if(JG.shown<n){JG.shown=Math.min(n,JG.shown+JG.page);var keep=list.scrollTop;jgPaint();if($('jg-list'))$('jg-list').scrollTop=keep;}}};}
  if(el.onclick){/* stub ok */}
  el.onclick=function(e){var t=e&&e.target&&e.target.closest?e.target.closest('[data-jid]'):null;if(!t)return;var id=t.getAttribute('data-jid');JG.exp[id]=!JG.exp[id];t.classList.toggle('open',!!JG.exp[id]);};
}
function jgClose(){var el=$('jgal');if(el){el.classList.remove('on');el.innerHTML='';}JG.q='';JG.nature=JG.clan=JG.kg=JG.type=JG.rank='all';JG.knownOnly=false;JG.shown=JG.page;}
var jgAPI={index:jgIndex,filter:jgFilter,known:jgKnown,counts:jgCounts,open:jutsuGallery,close:jgClose,state:function(){return JG;}};

/* ---------- p2b: VILLAGE JUTSU LIBRARY (replaces the free 'Open' branches) ----------
   Generic (open) jutsu are no longer free tree branches. You take a scroll from your village's library, gated by rank and level (p2d: merit is only a small bonus);
   the scroll then shows in your skill tree (Library branches) and is learned there with SP (p2a base-before-variant still applies).
   Elemental scrolls you can't use can be ADAPTED to one of your natures (a new node + technique, e.g. "Water Release: ..."). Old saves keep every learned open jutsu. */
var LIB_EL=['fire','water','wind','earth','lightning'],LIB_ELN={fire:'Fire',water:'Water',wind:'Wind',earth:'Earth',lightning:'Lightning'};
var LIB_PER_YEAR=3;
var LIB_TIER={ // rank by NAME (spjonin-safe), never 'anbu'
  D:{rank:'genin',lv:1,t:'Academy graduates (Genin)'},
  C:{rank:'genin',lv:6,t:'Genin, level 6'},
  B:{rank:'chunin',lv:12,t:'Chūnin, level 12'},
  A:{rank:'spjonin',lv:20,t:'Special Jōnin, level 20'},
  S:{rank:'jonin',lv:30,t:'Jōnin, level 30'}};
function lib(){if(!S.lib||typeof S.lib!=='object')S.lib={};return S.lib;}
function libOwned(n){return !!(S&&(S.learned[n.id]||(S.lib&&S.lib[n.id])));}
function libMerit(){return Math.max(0,Math.round(typeof S.merit==='number'?S.merit:0));} // p2d: earned automatically (age-ups, missions, events)
var LIB_MERIT_STEP=25; // p2d: every 25 merit lowers a shelf's level requirement by 1, up to 3 levels
function libMeritBonus(){return Math.min(3,Math.floor(libMerit()/LIB_MERIT_STEP));}
function libTierLv(r){var T=LIB_TIER[r]||LIB_TIER.S;return T.lv>1?Math.max(2,T.lv-libMeritBonus()):T.lv;}
function libRankIdx(name){if(name==='spjonin'&&RANK_IDX.spjonin==null)name='jonin';return RANK_IDX[name];}
function libTierBlock(r){var T=LIB_TIER[r]||LIB_TIER.S,rows=[];
  rows.push({ok:RANK_IDX[S.rank]>=libRankIdx(T.rank),t:(T.rank==='genin'?(window.WS&&WS.active()?'Survive your first battle':'Graduate the Academy'):rankLabel(libRankIdx(T.rank))+' rank or higher')});
  if(T.lv>1){var need=libTierLv(r),bn=T.lv-need;rows.push({ok:S.level>=need,t:'Level '+need+' (now '+S.level+')'+(bn?' · merit bonus −'+bn:'')});}
  var bad=rows.filter(function(x){return !x.ok;})[0];return {ok:!bad,why:bad?bad.t:null,rows:rows};}
function libNatures(){var s={};if(S.nature)s[S.nature]=1;(S.natures||[]).forEach(function(n){s[n]=1;});return LIB_EL.filter(function(e){return s[e];});}
function libNa(n){var T=D.techs[(n.technique_ids||[])[0]];return T&&LIB_EL.indexOf(T.na)>=0?T.na:null;}
function libYearLeft(){var y=S.libY||{};return y.a===S.age?Math.max(0,LIB_PER_YEAR-(y.n||0)):LIB_PER_YEAR;}
function libAdaptName(name,el){var E=LIB_ELN[el];return /^(Fire|Water|Wind|Earth|Lightning) Release:/.test(name)?name.replace(/^(Fire|Water|Wind|Earth|Lightning) Release:/,E+' Release:'):name+' ('+E+' style)';}
function libAdapt(id,el){ // register (idempotent) the adapted copy of open node id for element el; returns the node
  var aid=id+'@'+el;if(OPEN_BY_ID[aid])return OPEN_BY_ID[aid];var o=OPEN_BY_ID[id];if(!o||LIB_EL.indexOf(el)<0)return null;
  var cp={};for(var k in o)cp[k]=o[k];cp.id=aid;cp.adapt=el;cp.aof=id;cp.aname=o.aname||o.name;cp.name=libAdaptName(o.name,el);
  var tid=(o.technique_ids||[])[0],T=D.techs[tid];if(T){var nt=tid+'@'+el,TT={};for(var q in T)TT[q]=T[q];TT.n=libAdaptName(T.n,el);TT.na=el;TT.d=(T.d||'')+' Adapted to '+LIB_ELN[el]+' Release from a village library scroll.';D.techs[nt]=TT;cp.technique_ids=[nt].concat((o.technique_ids||[]).slice(1));}
  OPEN_BY_ID[aid]=cp;OPEN_NODES.push(cp);
  cp.requires=(o.requires||[]).map(function(r){var p=OPEN_BY_ID[r];var pn=p&&libNa(p);return (pn&&pn!==el)?(libAdapt(r,el)||{}).id||r:r;});
  JF_IDX={};if(typeof JG!=='undefined'){JG.idx=null;JG.map=null;}return cp;}
function libRegister(s){ // old saves / reloads: recreate adapted nodes named in lib or learned
  if(!s)return s;Object.keys(s.lib||{}).concat(Object.keys(s.learned||{})).forEach(function(id){var m=/^(.*)@(fire|water|wind|earth|lightning)$/.exec(id);if(m)libAdapt(m[1],m[2]);});return s;}
function libList(){return OPEN_NODES.filter(function(n){return !n.adapt&&n.src!==S.clan&&n.type==='technique';});}
function libScrollBlock(n,el){ // null = you may take it (n = original; el = adapt target or undefined)
  if(!S.alive)return 'You are dead';var tb=libTierBlock(n.rank);if(!tb.ok)return tb.why;
  var na=libNa(n),me=libNatures();
  if(el){if(!na)return 'Not an elemental scroll';if(me.indexOf(el)<0)return 'You cannot use '+LIB_ELN[el];var a=libAdapt(n.id,el);if(libOwned(a))return 'Already taken';}
  else{if(libOwned(n))return 'Already taken';if(na&&me.length&&me.indexOf(na)<0)return 'Needs '+LIB_ELN[na]+' nature (adapt it)';}
  if(libYearLeft()<=0)return 'Library limit: '+LIB_PER_YEAR+' scrolls a year';
  return null;}
function libTake(id,el){var n=OPEN_BY_ID[id];if(!n||n.adapt)return false;if(libScrollBlock(n,el))return false;
  var t=el?libAdapt(id,el):n;lib()[t.id]=1;var y=S.libY||{};if(y.a!==S.age)y={a:S.age,n:0};y.n++;S.libY=y;
  log('📚 Took the scroll '+t.name+' from the Village Library. Learn it in your skill tree.','good');save();return t;}
var LIBV={tier:'D',open:{}};
/* p2b3: village library scrolls for thin nature shelves, so every rank shelf D-S lists all 5 natures (Wind/Earth had none on D, Earth none at all).
   Library-only open nodes (src 'village_library'), registered in OPEN_NODES/D.techs at load; data.js is unchanged so the build stays reproducible.
   Values follow the existing scrolls of the same rank (chakra c, power p, cooldown cd, SP, old min_level that nodeLv scales). No requires: each is a standalone scroll. */
var LIB_EXTRA=[
  // [key, name, rank, nature, chakra, power, desc, effect(optional)]
  ['wind_gale_palm','Wind Release: Gale Palm (Kaze no Shō)','D','wind',8,13,'A sharp gust pushed from the palm that knocks a foe off balance; the first Wind Release taught to academy graduates.'],
  ['wind_air_bullet','Wind Release: Air Bullet','D','wind',7,12,'A small ball of compressed air spat at the target. Cheap and quick, good for harassing at range.'],
  ['earth_mud_wall','Earth Release: Mud Wall','D','earth',9,0,'Raises a wall of mud and packed earth to block attacks.',[{k:'s',v:24,t:2}]],
  ['earth_stone_bullet','Earth Release: Stone Bullet','D','earth',8,14,'Hurls a hardened stone from the ground at the opponent.'],
  ['fire_flame_bullet','Fire Release: Flame Bullet','D','fire',8,14,'Spits a small fireball; a basic Fire Release drill.',[{k:'d',p:14,s:'ninjutsu'},{k:'t',s:'burning',c:0.2,t:2}]],
  ['lightning_thunder_needle','Lightning Release: Thunder Needle','D','lightning',7,13,'A thin needle of lightning thrown from the fingertips.',[{k:'d',p:13,s:'ninjutsu'},{k:'t',s:'shocked',c:0.2,t:1}]],
  ['fire_great_flame_flower','Fire Release: Great Flame Flower','D','fire',8,13,'Small bursts of flame scattered from the mouth; a simple Fire Release exercise.',[{k:'d',p:13,s:'ninjutsu'},{k:'t',s:'burning',c:0.2,t:2}]],
  ['earth_earth_spear','Earth Release: Earth Spear','C','earth',26,58,'Hardens the body like rock, then strikes with a stone-tipped fist.',[{k:'d',p:58,s:'ninjutsu'},{k:'s',v:40,t:2}]],
  ['earth_rock_pillar','Earth Release: Rock Pillar','C','earth',28,64,'A pillar of rock bursts from the ground under the foe.'],
  ['lightning_spark_stream','Lightning Release: Spark Stream','C','lightning',24,54,'A crackling stream of lightning that runs along the ground.',[{k:'d',p:54,s:'ninjutsu'},{k:'t',s:'shocked',c:0.4,t:2}]],
  ['fire_flame_whirlwind','Fire Release: Flame Whirlwind','B','fire',60,170,'A spinning whirlwind of fire that surrounds the target.',[{k:'d',p:170,s:'ninjutsu'},{k:'t',s:'burning',c:0.5,t:3}]],
  ['fire_running_fire','Fire Release: Running Fire','B','fire',58,180,'Streams of fire run along the ground or a guide wire toward the foe.',[{k:'d',p:180,s:'ninjutsu'},{k:'t',s:'burning',c:0.5,t:3}]],
  ['fire_great_dragon_fire','Fire Release: Great Dragon Fire Technique','A','fire',135,480,'A huge dragon-shaped flame rushes at the target.',[{k:'d',p:480,s:'ninjutsu'},{k:'t',s:'burning',c:0.65,t:4}]],
  ['earth_headhunter','Earth Release: Headhunter Jutsu','B','earth',60,170,'The user hides underground and drags the target down into the earth.',[{k:'d',p:170,s:'ninjutsu'},{k:'t',s:'bound',c:0.45,t:2}]],
  ['earth_earth_flow_river','Earth Release: Earth Flow River','B','earth',62,190,'Turns the ground into a river of mud that sweeps foes off their feet.',[{k:'d',p:190,s:'ninjutsu'},{k:'t',s:'swept',c:0.45,t:2}]],
  ['earth_earth_dragon_bullet','Earth Release: Earth Dragon Bullet','A','earth',135,500,'A dragon head of rock rises and spits mud balls at the target.'],
  ['earth_mud_dragon','Earth Release: Mud Dragon Bullet','A','earth',140,530,'Shapes mud into a dragon that slams into the foe and drags them down.'],
  ['fire_great_fire_destruction','Fire Release: Great Fire Destruction','A','fire',140,510,'A huge stream of fire breathed out in a wide arc.',[{k:'d',p:510,s:'ninjutsu'},{k:'t',s:'burning',c:0.7,t:4}]],
  ['fire_burning_ash','Fire Release: Burning Ash','S','fire',270,980,'A cloud of burning ash that ignites around the foe.',[{k:'d',p:980,s:'ninjutsu'},{k:'t',s:'burning',c:0.85,t:5}]],
  ['wind_vacuum_sphere','Wind Release: Vacuum Sphere','S','wind',270,1050,'Spits a rapid volley of compressed air spheres that tear through anything.'],
  ['wind_pressure_damage','Wind Release: Pressure Damage','S','wind',280,1100,'A huge blast of high-pressure wind that flattens everything in front of the user.',[{k:'d',p:1100,s:'ninjutsu'},{k:'t',s:'knocked_back',c:0.7,t:2}]],
  ['earth_earth_dome','Earth Release: Earth Dome','S','earth',260,600,'Raises a massive dome of rock that shields allies and crushes attackers.',[{k:'s',v:1100,t:4},{k:'d',p:600,s:'ninjutsu'}]],
  ['earth_moving_earth_core','Earth Release: Moving Earth Core','S','earth',290,1150,'Lifts and moves a huge mass of earth, hurling it or reshaping the battlefield.'],
  ['fire_majestic_destroyer_flame','Fire Release: Majestic Destroyer Flame','S','fire',280,1000,'A towering wall of flame that engulfs a wide area.',[{k:'d',p:1000,s:'ninjutsu'},{k:'t',s:'burning',c:0.85,t:5}]],
  ['water_shark_bullet','Water Release: Great Shark Bullet','A','water',135,470,'A torrent shaped into a charging shark that bites through guards (v0.3.6: keeps the A-rank Water shelf full after the Funato clan was removed).'],
  ['water_great_waterfall','Water Release: Great Waterfall Technique','S','water',300,1200,'Summons a huge waterfall that crashes down on the enemy.',[{k:'d',p:1200,s:'ninjutsu'},{k:'t',s:'swept',c:0.7,t:3}]],
  ['lightning_kirin','Lightning Release: Kirin','S','lightning',300,1250,'Guides a bolt of natural lightning shaped like a beast down onto the foe.',[{k:'d',p:1250,s:'ninjutsu'},{k:'t',s:'paralysed',c:0.5,t:2}]]
];
var LIB_EXTRA_RANK={D:{cd:0,sp:1,ml:1,ms:{}},C:{cd:1,sp:2,ml:15,ms:{ninjutsu:28}},B:{cd:2,sp:4,ml:30,ms:{ninjutsu:48}},A:{cd:3,sp:7,ml:50,ms:{ninjutsu:70}},S:{cd:5,sp:12,ml:80,ms:{ninjutsu:86}}};
(function(){LIB_EXTRA.forEach(function(x){var id='st_lib_'+x[0],tid='tq_lib_'+x[0];if(OPEN_BY_ID[id])return;var R=LIB_EXTRA_RANK[x[2]];
  if(!D.techs[tid])D.techs[tid]={n:x[1],r:x[2],t:'ninjutsu',na:x[3],c:x[4],cd:R.cd,e:x[7]||(x[5]?[{k:'d',p:x[5],s:'ninjutsu'}]:[]),p:x[5],d:x[6],cl:'canon',o:1,g:x[5]?'off':'def'};
  var n={id:id,type:'technique',name:x[1],rank:x[2],branch:'open_ninjutsu',technique_ids:[tid],requires:[],requirements:{min_level:R.ml,min_stats:R.ms},sp_cost:R.sp,open:1,src:'village_library',libx:1};
  OPEN_NODES.push(n);OPEN_BY_ID[id]=n;});})();
/* p2b2: sub-sections by chakra nature inside each rank shelf */
var LIB_SEC=[['fire','🔥 Fire'],['water','💧 Water'],['wind','🌪️ Wind'],['earth','⛰️ Earth'],['lightning','⚡ Lightning'],['taijutsu','🥋 Taijutsu'],['genjutsu','👁️ Genjutsu'],['support','📜 Fūinjutsu & Support'],['other','🌀 Other Ninjutsu']];
function libSection(n){
  var T=D.techs[(n.technique_ids||[])[0]]||{},na=libNa(n);
  if(na)return na;
  if(T.t==='taijutsu')return 'taijutsu'; if(T.t==='genjutsu')return 'genjutsu';
  if(T.t==='fuinjutsu'||T.t==='sensory'||T.t==='tool'||T.t==='utility')return 'support';
  return 'other';}
function libSections(rows){var g={},out=[];rows.forEach(function(n){var k=libSection(n);(g[k]=g[k]||[]).push(n);});
  LIB_SEC.forEach(function(s){if(g[s[0]]||LIB_EL.indexOf(s[0])>=0)out.push({k:s[0],label:s[1],rows:g[s[0]]||[]});});return out;} // p2b3: the 5 natures always show
function libSecOpen(k,secs){var key=LIBV.tier+'|'+k;if(LIBV.open[key]!=null)return !!LIBV.open[key];var me=libNatures();if(me.indexOf(k)>=0)return true;if(secs&&secs.length&&secs[0].k===k&&!secs.some(function(x){return me.indexOf(x.k)>=0;}))return true;return !me.length&&['taijutsu','genjutsu','support','other'].indexOf(k)>=0;}
function libraryTab(){
  var vn=(typeof vname==='function'?vname(S.village):'Village'),me=libNatures(),list=libList();
  var h='<div class="lib"><div class="lib-top"><button class="lib-back" data-a="libx">‹ Skill tree</button><div class="lib-title">📚 '+esc(vn)+' Jutsu Library</div></div>';
  h+='<div class="lib-info muted">Merit <b>'+libMerit()+'</b>'+(libMeritBonus()?' (shelves open '+libMeritBonus()+' level'+(libMeritBonus()>1?'s':'')+' earlier)':' (every '+LIB_MERIT_STEP+' merit opens shelves 1 level earlier)')+' · Scrolls left this year <b>'+libYearLeft()+'</b>/'+LIB_PER_YEAR+' · Your natures: <b>'+(me.length?me.map(function(e){return LIB_ELN[e];}).join(', '):'none')+'</b></div>';
  h+='<div class="lib-tiers">'+'DCBAS'.split('').map(function(r){var ok=libTierBlock(r).ok;return '<button class="lib-tier'+(LIBV.tier===r?' on':'')+(ok?'':' lk')+'" data-a="libtier" data-g="'+r+'">'+(ok?'':'🔒 ')+r+'</button>';}).join('')+'</div>';
  var tb=libTierBlock(LIBV.tier);
  h+='<div class="lib-req">'+esc(LIBV.tier)+'-rank shelf: '+tb.rows.map(function(x){return '<span class="'+(x.ok?'ok':'no')+'">'+(x.ok?'✓':'✗')+' '+esc(x.t)+'</span>';}).join(' ')+'</div>';
  var rows=list.filter(function(n){return n.rank===LIBV.tier;}).sort(function(a,b){return nodeLv(a)-nodeLv(b)||a.name.localeCompare(b.name);});
  function rowHTML(n){var h='';var T=D.techs[(n.technique_ids||[])[0]]||{},na=libNa(n),own=libOwned(n),b=libScrollBlock(n),fm=famMissing(n);
    var ad=na&&me.length&&me.indexOf(na)<0?me.map(function(e){var a=OPEN_BY_ID[n.id+'@'+e];return {e:e,own:a&&libOwned(a),b:libScrollBlock(n,e)};}):[];
    h+='<div class="lib-row"><div class="lib-n"><b>'+esc(n.name)+'</b><small>'+esc(T.t||'')+(na?' · '+jgEl(na)+' '+LIB_ELN[na]:'')+(MT_AGE[n.rank]?' · From age '+MT_AGE[n.rank]:'')+(fm.length?' · Requires '+esc(fm[0].name)+' first':'')+'</small></div>';
    if(own)h+='<span class="lib-own">✓ In your tree</span>';
    else if(ad.length)h+=ad.map(function(x){return x.own?'<span class="lib-own">✓ '+LIB_ELN[x.e]+'</span>':'<button class="lib-btn" data-a="libtake" data-g="'+esc(n.id+'@'+x.e)+'"'+(x.b?' disabled title="'+esc(x.b)+'"':'')+'>Adapt → '+LIB_ELN[x.e]+'</button>';}).join('');
    else h+='<button class="lib-btn" data-a="libtake" data-g="'+esc(n.id)+'"'+(b?' disabled title="'+esc(b)+'"':'')+'>'+(b&&!tb.ok?'🔒':'Take scroll')+'</button>'+(LW.shows(n)&&b?'<button class="lib-btn" data-a="lwm" data-g="'+esc(n.id)+'">Where else?</button>':'');
    h+='</div>';return h;}
  h+='<div class="lib-list">';
  libSections(rows).forEach(function(sec){var op=libSecOpen(sec.k,libSections(rows));
    h+='<button class="lib-sec'+(op?' on':'')+'" data-a="libsec" data-g="'+esc(sec.k)+'" aria-expanded="'+(op?'true':'false')+'"><span>'+(op?'▾':'▸')+' '+sec.label+'</span><b>'+sec.rows.length+'</b></button>';
    if(op)h+='<div class="lib-secbody" data-sec="'+esc(sec.k)+'">'+(sec.rows.length?sec.rows.map(rowHTML).join(''):'<div class="muted lib-empty">No scrolls on this shelf yet</div>')+'</div>';});
  if(!rows.length)h+='<div class="muted">No scrolls on this shelf.</div>';
  return h+'</div></div>';
}
var LIB_BOOK_ICO='<svg class="st-ico" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M2.2 3.2c1.8-.6 3.8-.5 5.4.5 1.6-1 3.6-1.1 5.4-.5v9.4c-1.8-.6-3.8-.5-5.4.5-1.6-1-3.6-1.1-5.4-.5V3.2z" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round"/><path d="M7.6 3.7v9.4" stroke="currentColor" stroke-width="1.2"/></svg>';
var LIB_LOCK_ICO='<svg class="st-ico sm" viewBox="0 0 14 16" width="11" height="12" aria-hidden="true"><path d="M4.2 7V5a2.8 2.8 0 0 1 5.6 0v2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><rect x="2.2" y="7" width="9.6" height="7.4" rx="1.8" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
function natIconSVG(el){
  if(el==='lightning')return '<svg class="nat-ico" viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M9.5 1.5L3.8 8.8h4L6.5 14.5l5.7-7.3h-4l1.3-5.7z" fill="currentColor"/></svg>';
  if(el==='fire')return '<svg class="nat-ico" viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M8.4 1.6c.4 2.4-1.2 3.6-1.2 5.4 0 1 .7 1.7 1.5 1.7.9 0 1.6-.8 1.6-2 1.7 1.2 2.5 2.8 2.5 4.4A4.8 4.8 0 0 1 8 15a4.8 4.8 0 0 1-4.8-4.7c0-2.7 1.9-5.1 5.2-8.7z" fill="currentColor"/></svg>';
  if(el==='water')return '<svg class="nat-ico" viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M8 1.8C5.4 5.5 3.4 8 3.4 10.4a4.6 4.6 0 0 0 9.2 0C12.6 8 10.6 5.5 8 1.8z" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M5.6 10.8c.4 1.1 1.3 1.8 2.4 1.8" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>';
  if(el==='wind')return '<svg class="nat-ico" viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M2 6.2h8.2a1.8 1.8 0 1 0-1.6-2.6M2 9.4h10.2a1.8 1.8 0 1 1-1.6 2.6M2 12.2h5.2" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
  if(el==='earth')return '<svg class="nat-ico" viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M1.8 13L6.2 4.6l2.6 4.5 1.8-2.6L14.2 13H1.8z" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round"/></svg>';
  return '<svg class="nat-ico" viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M8 4.2a3.8 3.8 0 0 1 0 7.6 2.2 2.2 0 0 1 0-4.4" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"/></svg>';
}
function libBarHTML(){var n=libList().filter(function(x){return libOwned(x);}).length,left=libYearLeft();
  return '<button class="lib-open" data-a="lib" aria-label="Village Jutsu Library, '+(RANK_IDX[S.rank]>=RANK_IDX.genin?left+' scrolls left this year':'opens when you graduate')+'">'+LIB_BOOK_ICO+'<span>Library</span>'+(RANK_IDX[S.rank]>=RANK_IDX.genin?' <small>'+left+'/3</small>':' <small>'+LIB_LOCK_ICO+'</small>')+'</button>';}
function libAction(a,g){
  if(a==='lib'){TR.lib=true;render();return true;} if(a==='libx'){TR.lib=false;render();return true;}
  if(a==='libtier'){LIBV.tier=g;render();return true;}
  if(a==='libsec'){var sk=LIBV.tier+'|'+g;var ss=libSections(libList().filter(function(n){return n.rank===LIBV.tier;}));LIBV.open[sk]=!libSecOpen(g,ss);render();return true;}
  if(a==='libtake'){var m=/^(.*?)(?:@(fire|water|wind|earth|lightning))?$/.exec(g);var t=libTake(m[1],m[2]);if(t)toast('📜 '+t.name+' added to your skill tree');render();return true;}
  return false;}

/* ---------- p2g: limited chakra natures ----------
   S.nat = {v:1, list:[...], slots:1.., old:0/1, hy:0/1}. S.nature stays the birth nature (other code reads it).
   Birth: 1 nature (already rolled with clan bias in newLife). Hyūga lean taijutsu: 50% are born with no nature.
   +1 nature at Chūnin or level 20, a 3rd at Jōnin or level 40 (logged as training). Cap 3; 5 for the Rinnegan or Ōtsutsuki.
   Kekkei genkai that combine natures grant their components (they count toward the cap).
   Elemental ninjutsu of a nature you lack cannot be learned in the tree or from scrolls; the Library already offers "Adapt" for those.
   Old saves: natures = S.nature + elements of learned jutsu (+ KG components), capped; every learned jutsu stays learned (grandfathered). */
var NAT_EL=['fire','water','wind','earth','lightning'],NAT_NAME={fire:'Fire',water:'Water',wind:'Wind',earth:'Earth',lightning:'Lightning'};
var NAT_KG={kg_mokuton:['earth','water'],kg_ice_release:['water','wind'],kg_lava_release:['fire','earth'],kg_boil_release:['fire','water'],
  kg_sand_release:['wind','earth'],kg_magnet_release:['wind','earth'],kg_gold_dust:['wind','earth'],kg_storm_release:['lightning','water'],kg_scorch_release:['fire','wind']};
function natCap(s){return (s.kg&&s.kg.kg_rinnegan)||s.clan==='clan_otsutsuki'?5:3;}
function natTechEl(tid){var T=D.techs[tid];return T&&NAT_EL.indexOf(T.na)>=0?T.na:null;}
function natNodeEl(n){if(!n||n.type!=='technique')return null;var ids=n.technique_ids||[];for(var i=0;i<ids.length;i++){var e=natTechEl(ids[i]);if(e)return e;}return null;}
function natList(s){return s&&s.nat&&Array.isArray(s.nat.list)?s.nat.list.slice():[];}
function natKGAdd(s){Object.keys(NAT_KG).forEach(function(k){if(s.kg&&s.kg[k])NAT_KG[k].forEach(function(e){if(s.nat.list.indexOf(e)<0&&s.nat.list.length<natCap(s))s.nat.list.push(e);});});}
function natPick(s){ // weighted by clan bias, not already owned
  var c=CLAN[s.clan]||{},w=NAT_EL.filter(function(e){return s.nat.list.indexOf(e)<0;});if(!w.length)return null;
  var tot=0,ws=w.map(function(e){var x=Math.max(0.05,(c.natures&&c.natures[e])||0.1);tot+=x;return x;}),r=R()*tot;
  for(var i=0;i<w.length;i++){r-=ws[i];if(r<=0)return w[i];}return w[w.length-1];}
function natNodeById(s,id){var c=CLAN[s.clan];if(!c)return null;for(var i=0;i<c.nodes.length;i++)if(c.nodes[i].id===id)return c.nodes[i];var o=OPEN_BY_ID[id];if(o)return o;
  var m=/^(.*)@(fire|water|wind|earth|lightning)$/.exec(id);return m?{technique_ids:[],adaptEl:m[2]}:null;}
function natEnsure(s){
  if(!s||!CLAN[s.clan])return;
  if(!s.nat||!Array.isArray(s.nat.list)){ // first time: new life (nothing learned) or old save (derive)
    var learned=Object.keys(s.learned||{}).filter(function(id){return s.learned[id];});
    var old=learned.length>0||s.age>0&&s.natOldHint;
    s.nat={v:1,list:[],slots:1,old:0};
    if(s.nature&&NAT_EL.indexOf(s.nature)>=0)s.nat.list.push(s.nature);
    if(learned.length){s.nat.old=1;
      learned.forEach(function(id){var n=natNodeById(s,id),e=n&&(n.adaptEl||natNodeEl(n));if(e&&s.nat.list.indexOf(e)<0&&s.nat.list.length<natCap(s))s.nat.list.push(e);});}
    else if(s.clan==='clan_hyuga'&&R()<0.5){s.nat.hy=1;s.nat.list=[];}
    natKGAdd(s);
  }
  if(!Array.isArray(s.natures))s.natures=[];
  natSync(s);
}
function natSync(s){ // S.natures = extra natures beyond S.nature, read by the Library (libNatures)
  var L=s.nat.list;s.natures=L.filter(function(e){return e!==s.nature||s.nat.hy;});
  if(s.nat.hy&&s.nature&&L.indexOf(s.nature)<0)s.natOff=1; else delete s.natOff;}
var _p2gLibNatures=libNatures;
libNatures=function(){if(S&&S.natOff){var s={};(S.natures||[]).forEach(function(n){s[n]=1;});return LIB_EL.filter(function(e){return s[e];});}return _p2gLibNatures();};
function natSlotsDue(s){var ri=RANK_IDX[s.rank]||0,sl=1;
  if(ri>=RANK_IDX.chunin||s.level>=20)sl=2;
  if(ri>=RANK_IDX.jonin||s.level>=40)sl=3;
  if(natCap(s)>3&&(ri>=RANK_IDX.kage||s.level>=60))sl=5;
  return sl;}
function natProgress(s,quiet){ // unlock due natures
  if(!s||!s.nat)return;
  var due=natSlotsDue(s);
  while(s.nat.slots<due){s.nat.slots++;
    if(s.nat.list.length<Math.min(s.nat.slots,natCap(s))||(s.nat.hy&&s.nat.list.length<s.nat.slots)){var e=natPick(s);
      if(e){s.nat.list.push(e);if(!quiet)log('🌀 Through training you unlocked a new chakra nature: '+NAT_NAME[e]+' Release. Your natures: '+natText(s)+'.','good');}}}
  natKGAdd(s);natSync(s);}
function natText(s){var L=natList(s);return L.length?L.map(function(e){return NAT_NAME[e];}).join(', '):'none yet';}
function natGate(n){ // reason string if the node's element is not one of yours
  if(!S||!S.nat||!n||S.learned[n.id])return null;var e=n.adapt||natNodeEl(n);if(!e)return null;
  return natList(S).indexOf(e)<0?'Needs '+NAT_NAME[e]+' nature'+(n.open?' (adapt it in the Library)':''):null;}
var _p2gNodeBlock=nodeBlock;
nodeBlock=function(n){var b=_p2gNodeBlock(n);if(b)return b;return natGate(n);};
var _p2gTqBlock=tqBlock;
tqBlock=function(n,strict){var b=_p2gTqBlock(n,strict);if(b)return b;return natGate(n);};
var _p2gAgeUp=ageUp;
ageUp=function(){var a=S&&S.age,alive=S&&S.alive;var r=_p2gAgeUp.apply(this,arguments);if(S&&S.alive&&alive&&S.age!==a){natEnsure(S);natProgress(S);}return r;};
var _p2gRender=render;
render=function(){if(S){natEnsure(S);natProgress(S,true);}
  if(window.ShinobiLife&&!window.ShinobiLife.nat)window.ShinobiLife.nat=window.P2G_NAT;
  var r=_p2gRender.apply(this,arguments);
  try{if(S&&S.nat&&typeof document!=='undefined'&&document.getElementById){var chip='<div class="muted nat-chip" style="margin:2px 0 6px">'+natIconSVG(natList(S)[0])+'<span>Chakra natures: <b>'+natText(S)+'</b> ('+natList(S).length+'/'+natCap(S)+')</span></div>';
    var st=document.querySelector&&document.querySelector('.st-top');if(st&&st.insertAdjacentHTML&&!(st.innerHTML||'').match('nat-chip'))st.insertAdjacentHTML('afterend',chip);
    var m=document.getElementById('main');if(m&&/^<h2>🥷/.test(m.innerHTML||'')&&!(m.innerHTML||'').match('nat-chip')){var h2=m.querySelector&&m.querySelector('h2');if(h2&&h2.insertAdjacentHTML)h2.insertAdjacentHTML('afterend',chip);} /* v0.2.23: insert the chip in place; rewriting m.innerHTML dropped every Ninja-tab button handler */}}catch(e){}
  return r;};
window.P2G_NAT={ensure:natEnsure,progress:natProgress,list:natList,cap:natCap,gate:natGate,text:natText,slots:natSlotsDue,kg:NAT_KG};
var _p2gLibBlock=libScrollBlock;
libScrollBlock=function(n,el){var b=_p2gLibBlock(n,el);if(b)return b;
  if(!el&&S&&S.nat&&!libNatures().length){var na=libNa(n);if(na)return 'You have no chakra nature yet (adapt it once you unlock one)';}
  return null;};
