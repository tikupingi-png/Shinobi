/* ---------- War reasons + preventable canon wars (warplay.js, v0.4.2) ----------
   Inlined after story.js (WARPLAY placeholder).
   - Every war shows why it is fought. The Land of Fire is the most fertile land, so Konoha is the favourite target.
   - In the 3 years before the Second and Third Shinobi World Wars, Kage, Jōnin, ANBU and clan heads can work for peace.
     Enough peace (S.wp[id].p >= 60) and the war never starts; some peace makes it end years early.
   State: S.wp={ww2:{p,y,why},ww3:{...}}; prevented wars are saved in S.wars[id].out='prevented'. */
var WP_CANON={
 ww1:'The young villages fight over borders and the farmland of the old clan lands. Nobody trusts anybody yet.',
 ww2:'The Land of Fire is the most fertile land in the world. Iwa, Kumo and Kiri want its rice fields and rivers, and Amegakure is trampled between them.',
 ww3:'After years of hunger the great villages are weak. Iwa wants the rich borderlands of Grass and Fire, Kumo hunts for bloodlines, and old grudges from the last war are still open.'};
var WP_WHY=[
 {k:'fertile',w:function(a,b){return b==='village_konoha'?10:0;},t:function(a,b){return vname(a)+' wants the fertile rice fields and rivers of the Land of Fire.';}},
 {k:'land',w:function(){return 2;},t:function(a,b){return vname(a)+' claims border land held by '+vname(b)+'.';}},
 {k:'water',w:function(a){return a==='village_suna'?3:0;},t:function(a,b){return 'Suna’s wells are drying up and '+vname(b)+' has water.';}},
 {k:'sea',w:function(a){return a==='village_kiri'?3:0;},t:function(a,b){return 'Kiri wants control of the sea routes near '+vname(b)+'.';}},
 {k:'blood',w:function(a){return a==='village_kumo'?3:1;},t:function(a,b){return vname(a)+' wants the bloodlines of '+vname(b)+'’s clans.';}},
 {k:'ore',w:function(a){return a==='village_iwa'?2:0;},t:function(a,b){return 'Iwa wants the iron and stone of '+vname(b)+'’s mountains.';}},
 {k:'revenge',w:function(){return 2;},t:function(a,b){return vname(a)+' wants revenge for the dead of the last war.';}},
 {k:'incident',w:function(){return 2;},t:function(a,b){return 'A border patrol from '+vname(b)+' killed a '+vname(a)+' envoy, or so '+vname(a)+' says.';}},
 {k:'insult',w:function(){return 1;},t:function(a,b){return (typeof wsOn==='function'&&wsOn())?'A clan head from '+vname(a)+' was insulted at the last clan council.':'The Kage of '+vname(a)+' was insulted at the last summit.';}},
 {k:'famine',w:function(a,b){return b==='village_konoha'?2:1;},t:function(a,b){return 'Famine in '+vname(a)+'’s land; '+vname(b)+'’s granaries are full.';}}];
function wpWhy(a,b){var tot=0,L=WP_WHY.map(function(r){var n=r.w(a,b);tot+=n;return n;}),x=R()*tot;for(var i=0;i<L.length;i++){x-=L[i];if(x<0)return WP_WHY[i].t(a,b);}return WP_WHY[1].t(a,b);}
function wpS(){if(!S)return null;if(!S.wp||typeof S.wp!=='object')S.wp={};return S.wp;}
function wpPrevented(id,s){s=s||S;return !!(s&&s.wars&&s.wars[id]&&s.wars[id].out==='prevented');}
/* a prevented war never starts */
var _wpEff=wEff;wEff=function(w){if(wpPrevented(w.id))return {id:w.id,n:w.n,s:w.s,e:w.s-1,ce:w.ce,out:'prevented'};return _wpEff(w);};
var _wpLines=warLines;warLines=function(y){var L=_wpLines(y);if(!S||!S.wars)return L;WW_LIST.forEach(function(w){if(!wpPrevented(w.id))return;L=L.filter(function(t){return String(t).indexOf(w.n)<0;});});return L;};
var _wpYE=yearEvents;yearEvents=function(){if(!S||!S.wars)return _wpYE();var all=CANON_EV;CANON_EV=all.filter(function(e){return !WW_LIST.some(function(w){return wpPrevented(w.id)&&e.y===w.s&&/World War/.test(e.t);});});try{return _wpYE();}finally{CANON_EV=all;}};
/* story events that need the war */
(function(){var need={hanzo:'ww2',kannabi:'ww3',rin:'ww3'};ST_EV.forEach(function(e){if(!need[e.id])return;var p=e.pre;e.pre=function(){return !wpPrevented(need[e.id])&&p();};});})();

function wpCanAct(){if(!S||!S.alive||S.village==='village_none'||S.age<16)return false;
  return S.rank==='kage'||(RANK_IDX[S.rank]||0)>=5||!!S.anbu||(S.posts||[]).indexOf('clan_head')>=0;}
function wpFoe(){var v=S.village;if(v==='village_konoha')return pickA(['village_iwa','village_kumo','village_kiri']);return v==='village_iwa'||v==='village_kumo'||v==='village_kiri'||v==='village_suna'?'village_konoha':pickA(['village_iwa','village_konoha']);}
function wpAdd(id,n,t){var w=wpS()[id];w.p=clamp((w.p||0)+n,0,150);log('🕊️ '+t+' (peace '+Math.min(100,Math.round(w.p/0.6))+'%)','good');}
function wpModal(b,y){var me=wpS()[b.id],kage=S.rank==='kage',foe=me.foe,left=b.s-y;
  var ch=[];
  if(kage){ch.push({text:'📜 Send envoys to '+vname(foe),fn:function(){wpAdd(b.id,R()<0.7?25:10,'Your envoys reach '+vname(foe)+'.');}});
    ch.push({text:'🤝 Sign a non-aggression pact (20,000 ryō)',fn:function(){if(S.ryo<20000){log('🕊️ The treasury cannot pay for the pact.','bad');return;}S.ryo-=20000;wpAdd(b.id,35,'A pact is signed with '+vname(foe)+'.');}});
    if(S.village==='village_konoha')ch.push({text:'🌾 Share Fire Country grain with hungry villages',fn:function(){S.rep=Math.max(0,S.rep-3);wpAdd(b.id,30,'Rice carts leave Konoha. Fewer people are hungry enough to fight for your fields.');}});
    ch.push({text:'🛡️ Prepare for war instead',fn:function(){me.prep=1;S.rep+=2;log('🛡️ You fortify the borders. If war comes, you will be ready.','info');}});}
  else{ch.push({text:'⚔️ Escort a peace envoy',fn:function(){stFight('🕊️ Warmonger ambush',stEnemy('Warmonger squad leader',null,S.level>=45?'A':'B'),'B',function(){wpAdd(b.id,15,'The envoy reaches '+vname(foe)+' safely.');},function(){log('🕊️ The envoy is killed on the road. Talk of war grows.','bad');});}});
    ch.push({text:'🕵️ Expose the warmongers in '+vname(foe),fn:function(){stFight('🕵️ Spy in '+vname(foe),stEnemy(vname(foe)+' war-hawk Jōnin',null,'A'),'A',function(){wpAdd(b.id,20,'You expose the war party in '+vname(foe)+'.');},function(){log('🕵️ You are caught and sent home in disgrace.','bad');S.rep=Math.max(0,S.rep-3);});}});
    ch.push({text:'🏛️ Petition your Kage for peace'+(S.rep>=50?'':' (needs reputation 50)'),fn:function(){if(S.rep>=50)wpAdd(b.id,10,'The Kage hears your petition.');else log('🏛️ Your petition is ignored.','info');}});
    ch.push({text:'🛡️ Train for the war to come',fn:function(){gainXP(300,'war prep');log('🛡️ You train hard for the war you expect.','info');}});}
  stModal('🌩️ War clouds',vname(foe)+' is gathering soldiers. '+me.why+(left>0?' War could break out in '+left+' year'+(left>1?'s':'')+'.':' War could break out this year.'),ch);}
function wpYear(){if(!S||!S.alive)return;var y=curYear();
  WW_LIST.forEach(function(w){var b=wBase(w.id);if(b.id==='ww1'||wpPrevented(b.id))return;var me=wpS()[b.id];
    if(y>=b.s-3&&y<b.s){if(!me){me=S.wp[b.id]={p:0,foe:wpFoe()};me.why=wpWhy(me.foe,S.village==='village_konoha'||R()<0.5?'village_konoha':S.village);if(S.village!=='village_none')log('🌩️ '+b.n.replace('Shinobi World War','war')+' looms: '+me.why,'bad');}
      if(wpCanAct()&&me.y!==y){me.y=y;wpModal(b,y);}}
    else if(y===b.s&&me&&!me.done){me.done=1;
      if(me.p>=60){if(!S.wars||typeof S.wars!=='object')S.wars={};S.wars[b.id]={e:b.s-1,out:'prevented',dy:y,d:[],lines:{}};S.rep+=20;
        if(b.id==='ww2'){S.uz=S.uz||{};S.uz.saved=1;}
        log('🕊️ The '+b.n+' never happens. The peace you worked for holds.','good');}
      else if(me.p>=30){var r=wRec(b);r.e=Math.max(b.s+1,b.ce-3);r.out='peace';log('🕊️ War breaks out, but thanks to the peace talks it should end years early.','info');}
      else if(me.why)log('⚔️ The '+b.n+' breaks out. '+(WP_CANON[b.id]||''),'bad');}});}
var _wpAge=ageUp;ageUp=function(){var a=S&&S.age;var r=_wpAge.apply(this,arguments);if(S&&S.alive&&S.age!==a){try{wpYear();}catch(e){if(window.SL_DEBUG)throw e;}}return r;};

/* reasons on the world map: wars declared, warnings and wars elsewhere */
var _wpStart=wdStartWar;wdStartWar=function(v,by,surprise){var x=_wpStart.apply(this,arguments);try{if(x&&!x.why){x.why=by==='ai'?wpWhy(v,S.village):wpWhy(S.village,v);if(by==='ai')log('⚔️ Why: '+x.why,'bad');}}catch(e){}return x;};
var _wpWdYear=wdYear;wdYear=function(){var r=_wpWdYear.apply(this,arguments);try{var w=wdEnsure();w.why=w.why||{};
  Object.keys(w.warn||{}).forEach(function(v){if(!w.why[v]){w.why[v]=wpWhy(v,S.village);wdLog('⚠️ Their reason: '+w.why[v],'bad');}});
  Object.keys(w.why).forEach(function(v){if(!w.warn[v]&&!wdAtWar(v))delete w.why[v];});
  (w.ai||[]).forEach(function(x){if(!x.why)x.why=wpWhy(x.a,x.b);});}catch(e){if(window.SL_DEBUG)throw e;}return r;};
var _wpHTML=wdWarHTML;wdWarHTML=function(){var h=_wpHTML.apply(this,arguments);try{var w=wdEnsure(),cw=wdCanonWar();
  if(cw){var x=window.SLWars&&SLWars.at(curYear());if(x&&WP_CANON[x.id])h=h.replace('The Shinobi World War is fought','Why: '+esc(WP_CANON[x.id])+' The Shinobi World War is fought');}
  w.wars.forEach(function(x){if(x.why)h=h.replace('<b>⚔️ War since '+x.start+'</b>','<b>⚔️ War since '+x.start+'</b> <div class="muted">Why: '+esc(x.why)+'</div>');});
  (w.ai||[]).forEach(function(x){if(x.why)h=h.replace('are at war (since '+x.y+').','are at war (since '+x.y+'). '+esc(x.why));});}catch(e){}return h;};
