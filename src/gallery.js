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
    '<div class="jg-top"><span class="rk '+r.r+'">'+r.r+'</span><b>'+esc(r.n)+'</b>'+(el?'<span class="jg-el" title="'+esc(r.na||'')+'">'+el+'</span>':'')+(r.o?'<span class="jg-op">Open</span>':'')+(!known&&r.lv>1&&S&&S.level<r.lv?'<span class="jg-lv">Lv '+r.lv+'</span>':'')+(known?'<span class="jg-k">Known</span>':'<span class="jg-k lock">🔒</span>')+'</div>'+
    '<div class="jg-meta">'+esc(typ)+(cost?' · '+cost:'')+(clans?' · '+esc(clans):'')+(r.na?' · '+esc(r.na):'')+'</div>'+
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
