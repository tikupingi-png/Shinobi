/* ---------- v0.3.0 jutsu mastery: 8 tracks (5 natures, Taijutsu, Genjutsu, Clan/Bloodline) + taken-eye tracks, level 1-5.
   Mastery replaces skill points, level gates and stat minimums for learning jutsu. Rank needs: D/C lv1, B lv2, A lv3, S lv5.
   Learning a jutsu you meet the mastery level for always succeeds (v0.5.4: mini-games removed). Sources stay the same (tree, Library scrolls, drops, sensei). ---------- */
var MT_KEYS=['fire','water','wind','earth','lightning','tai','gen','clan'];
var MT_NAME={fire:'🔥 Fire',water:'💧 Water',wind:'🌪️ Wind',earth:'🪨 Earth',lightning:'⚡ Lightning',tai:'👊 Taijutsu',gen:'🌀 Genjutsu',clan:'🩸 Clan & Bloodline'};
var MT_NEED={D:1,C:1,B:2,A:3,S:5};
var MT_XP=[0,80,180,320,500]; // xp to go from level i to i+1 (index = current level)
function mtEnsure(s){s=s||S;if(!s)return null;
  if(!s.mast){s.mast={};MT_KEYS.forEach(function(k){s.mast[k]={lv:1,xp:0};});
    // old saves keep every jutsu they know; tracks start at the level their best known jutsu needs
    Object.keys(s.learned||{}).forEach(function(id){var n=findNode(id);if(!n||n.type==='passive')return;var k=mtTrack(n,s),need=MT_NEED[n.rank]||1;var m=s.mast[k]||(s.mast[k]={lv:1,xp:0});if(m.lv<need)m.lv=need;});
  }
  if(s.sp>0){var best=mtBest(s);best.xp+=s.sp*8;s.sp=0;mtLevel(s,null,true);} // old unspent skill points become mastery
  MT_KEYS.forEach(function(k){if(!s.mast[k])s.mast[k]={lv:1,xp:0};});
  if(!s.mtCapFix2){s.mtCapFix2=1;var cp=mtCap(s);Object.keys(s.mast).forEach(function(k){if(s.mast[k].lv>cp){s.mast[k].lv=cp;s.mast[k].xp=0;}});} // v0.5.10: undo the learn snowball (mastery above your level's cap) (jutsu stay learned)
  return s.mast;}
function mtBest(s){var b=null,bk='clan';MT_KEYS.slice(0,5).forEach(function(k){var m=s.mast[k];if(natList(s).indexOf(k)>=0&&(!b||m.lv>b.lv))b=m;});return b||s.mast.clan;}
function mtTech(n){var ids=n&&n.technique_ids||[];for(var i=0;i<ids.length;i++)if(D.techs[ids[i]])return D.techs[ids[i]];return null;}
function mtTrack(n,s){ // which mastery track a node trains / is gated by
  s=s||S;var r=n.requirements||{},kgs=(r.kekkei_genkai||[]).concat(r.kg?[r.kg]:[]);
  for(var i=0;i<kgs.length;i++)if(s.eyeTaken&&s.eyeTaken[kgs[i]])return 'eye:'+kgs[i];
  var T=mtTech(n),na=(n.adapt||(T&&T.na));
  if(na&&MT_KEYS.indexOf(na)>=0&&MT_KEYS.indexOf(na)<5)return na;
  if(T&&T.t==='taijutsu')return 'tai'; if(T&&T.t==='genjutsu')return 'gen';
  if(n.open&&T&&T.t==='ninjutsu'){ // nature-less Library ninjutsu train your strongest own nature
    var best='clan',bl=0;natList(s).forEach(function(e){var m=s.mast&&s.mast[e];if(m&&m.lv>bl){bl=m.lv;best=e;}});return best;}
  return 'clan';}
function mtName(k){if(k.indexOf('eye:')===0){var kg=D.kgs[k.slice(4)];return '👁️ '+(kg?kg.name:'Eye')+' (taken)';}return MT_NAME[k]||k;}
function mtGet(k){mtEnsure();var m=S.mast[k];if(!m){m=S.mast[k]={lv:1,xp:0};}return m;}
/* v0.5.10: mastery is capped by your level (Tiku: levels, not rank): LV 1-9 → 1, LV 10 → 2, LV 20 → 3, LV 30 → 4, LV 40 → 5 */
var MT_CAP_LV=[0,10,20,30,40]; // level needed for mastery 1..5
function mtCap(s){s=s||S;var lv=(s&&s.level)||1,c=1;for(var i=1;i<5;i++)if(lv>=MT_CAP_LV[i])c=i+1;return c;}
function mtLevel(s,k,quiet){var any=false,cap=mtCap(s);Object.keys(s.mast).forEach(function(key){if(k&&key!==k)return;var m=s.mast[key];
  if(m.lv<5&&m.lv>=cap)m.xp=Math.min(m.xp,MT_XP[m.lv]); // xp waits at the cap until you are promoted
  while(m.lv<cap&&m.xp>=MT_XP[m.lv]){m.xp-=MT_XP[m.lv];m.lv++;any=true;if(!quiet&&s===S){log('🌀 Mastery level '+m.lv+' in '+mtName(key)+'.'+(m.lv===2?' B-rank jutsu unlocked for this track.':m.lv===3?' A-rank jutsu unlocked for this track.':m.lv===5?' S-rank jutsu unlocked for this track.':''),'good');}}
  if(m.lv>=5)m.xp=Math.min(m.xp,0);});return any;}
function mtAdd(k,x,why){if(!S||!k||!(x>0))return;mtEnsure();var m=mtGet(k);if(m.lv>=5)return;m.xp+=Math.round(x);mtLevel(S,k);}
/* v0.5.92 (Tiku): free mastery (war awakenings, fight insight, training grounds) goes to the track you actually use most, not a random one.
   "Use" = level then xp in that track (using a jutsu trains its track). Clan members with nothing trained lean to Clan & Bloodline. */
function mtUsed(s){s=s||S;if(!s)return 'clan';mtEnsure(s);var best=null,bv=-1;Object.keys(s.mast).forEach(function(k){if(k.indexOf('eye:')===0)return;var m=s.mast[k];if(!m)return;
  var v=(m.lv||1)*1000+(m.xp||0)+(k==='clan'&&s.clan!=='clanless'?1:0);if(v>bv){bv=v;best=k;}});
  if(best&&s.mast[best].lv>=5){var nx=Object.keys(s.mast).filter(function(k){return k.indexOf('eye:')<0&&s.mast[k].lv<5;}).sort(function(a,b){return ((s.mast[b].lv*1000)+s.mast[b].xp)-((s.mast[a].lv*1000)+s.mast[a].xp);})[0];if(nx)best=nx;}
  return best||'clan';}
function mtNeed(n){return MT_NEED[n.rank]||1;}
function mtBlock(n){ // reason string when your mastery is too low for this node, else null
  if(!S||!n||n.type==='passive')return null;mtEnsure();var k=mtTrack(n),need=mtNeed(n),m=mtGet(k);
  if(m.lv<need&&need>mtCap())return mtName(k).replace(/^\S+ /,'')+' mastery '+need+' (unlocks at LV '+MT_CAP_LV[need-1]+')';
  return m.lv<need?mtName(k).replace(/^\S+ /,'')+' mastery '+need+' (now '+m.lv+')':null;}
function mtPct(k){var m=mtGet(k);return m.lv>=5?100:Math.round(m.xp/MT_XP[m.lv]*100);}
function mtHTML(){
  mtEnsure();var nat=natList(S),keys=MT_KEYS.concat(Object.keys(S.mast).filter(function(k){return k.indexOf('eye:')===0;}));
  return '<div class="mt-grid">'+keys.map(function(k){var m=S.mast[k],own=k.length>5||k==='tai'||k==='gen'||k==='clan'||nat.indexOf(k)>=0;
    return '<div class="mt-row'+(own?'':' off')+'"><span class="mt-n">'+mtLabel(k)+'</span><span class="mt-lv">'+'★'.repeat(m.lv)+'<i>'+'☆'.repeat(5-m.lv)+'</i></span><div class="tbar"><i style="width:'+mtPct(k)+'%"></i></div>'+(own?'':'<small>not your nature</small>')+'</div>';}).join('')+'</div>'+
    '<div class="muted" style="margin-top:6px">Rank needs: D/C level 1 · B level 2 · A level 3 · S level 5. Using a track’s jutsu in fights, practising them and training the track raise it.</div>';}
function mtModal(){queueModal({title:'🌀 Jutsu mastery',html:mtHTML(),choices:[{text:'Close'}]});}
var ART_GLYPH=['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥']; // seal glyphs drawn round clan jutsu pictures
/* ----- jutsu pictures for A/S rank (and any jutsu on request) ----- */
var ART_COL={fire:['#ff7a1a','#ffd23f','#c2261b'],water:['#2b8cff','#8fd3ff','#1a4e9e'],wind:['#57e0b5','#d6fff3','#1f8a6a'],lightning:['#ffe14a','#ffffff','#8a7dff'],earth:['#a87443','#e0b98a','#5e3d22'],
  gen:['#b45cff','#ffb3f0','#4a1a7a'],tai:['#ff4d6a','#ffd0a8','#7a1a2a'],clan:['#ff5a36','#ffc84a','#3a1020'],eye:['#ff2a3a','#111111','#ffd0d0']};
function jutsuArt(tid,o){
  o=o||{};var T=D.techs[tid];if(!T)return '';var h=faceHash(tid),k=T.na&&ART_COL[T.na]?T.na:T.t==='taijutsu'?'tai':T.t==='genjutsu'?'gen':(T.t==='dojutsu'||T.t==='mangekyo')?'eye':'clan',C=ART_COL[k],w=o.w||240,hh=o.h||110,r=T.r;
  var s='<svg class="jart" viewBox="0 0 240 110" width="'+w+'" height="'+hh+'" aria-label="'+esc(T.n)+'"><defs><radialGradient id="jg'+h+'" cx="50%" cy="55%" r="65%"><stop offset="0" stop-color="'+C[1]+'" stop-opacity=".9"/><stop offset=".45" stop-color="'+C[0]+'" stop-opacity=".8"/><stop offset="1" stop-color="#0f0d12"/></radialGradient></defs>';
  s+='<rect width="240" height="110" rx="12" fill="url(#jg'+h+')"/>';
  var i,x,y;
  if(k==='fire'){for(i=0;i<7;i++){x=30+i*30+(h>>>i&7);s+='<path d="M'+x+' 104 Q'+(x-18)+' 70 '+(x+2)+' '+(28+(h>>>(i+3)&15))+' Q'+(x+22)+' 70 '+(x+6)+' 104Z" fill="'+C[i%3]+'" opacity=".75"/>';}}
  else if(k==='water'){for(i=0;i<5;i++){y=30+i*16;s+='<path d="M0 '+y+' Q30 '+(y-14)+' 60 '+y+' T120 '+y+' T180 '+y+' T240 '+y+'" stroke="'+C[i%2]+'" stroke-width="'+(6-i)+'" fill="none" opacity=".8"/>';}s+='<circle cx="120" cy="55" r="20" fill="'+C[1]+'" opacity=".35"/>';}
  else if(k==='wind'){for(i=0;i<4;i++){s+='<path d="M'+(40+i*10)+' 55 a'+(70-i*14)+' '+(36-i*7)+' 0 1 1 '+(140-i*20)+' 0" stroke="'+C[i%2]+'" stroke-width="'+(5-i)+'" fill="none" opacity=".85"/>';}}
  else if(k==='lightning'){s+='<path d="M140 6 L100 52 L128 54 L88 104 L150 46 L122 44 L160 6Z" fill="'+C[0]+'" stroke="'+C[1]+'" stroke-width="2"/>';for(i=0;i<6;i++){x=20+i*40;s+='<path d="M'+x+' 10 l8 18 l-10 6 l12 22" stroke="'+C[2]+'" stroke-width="2" fill="none" opacity=".7"/>';}}
  else if(k==='earth'){for(i=0;i<6;i++){x=10+i*40;y=60+(h>>>i&15);s+='<path d="M'+x+' 110 L'+(x+8)+' '+y+' L'+(x+26)+' '+(y-20-(h>>>(i+2)&15))+' L'+(x+40)+' '+(y+4)+' L'+(x+44)+' 110Z" fill="'+C[i%3]+'" opacity=".85"/>';}}
  else if(k==='gen'){s+='<ellipse cx="120" cy="55" rx="70" ry="30" fill="none" stroke="'+C[1]+'" stroke-width="3"/><circle cx="120" cy="55" r="20" fill="'+C[0]+'"/><circle cx="120" cy="55" r="8" fill="#0f0d12"/>';for(i=0;i<8;i++)s+='<circle cx="'+(20+i*28)+'" cy="'+(15+(h>>>i&3)*25)+'" r="3" fill="'+C[1]+'" opacity=".6"/>';}
  else if(k==='tai'){for(i=0;i<9;i++){y=12+i*11;s+='<path d="M'+(10+(h>>>i&31))+' '+y+' h'+(60+(h>>>(i+1)&63))+'" stroke="'+C[1]+'" stroke-width="2" opacity=".6"/>';}s+='<path d="M150 35 h32 a10 10 0 0 1 10 10 v22 a10 10 0 0 1 -10 10 h-32 a8 8 0 0 1 -8 -8 v-26 a8 8 0 0 1 8 -8z" fill="'+C[0]+'" stroke="'+C[1]+'" stroke-width="2"/>';}
  else if(k==='eye'){s+='<ellipse cx="120" cy="55" rx="80" ry="34" fill="#f4eaea"/><circle cx="120" cy="55" r="30" fill="'+C[0]+'"/><circle cx="120" cy="55" r="9" fill="#111"/>';for(i=0;i<3;i++){var a=i*2.094+(h&7)*.3;s+='<circle cx="'+(120+18*Math.cos(a)).toFixed(1)+'" cy="'+(55+18*Math.sin(a)).toFixed(1)+'" r="4.5" fill="#111"/>';}}
  else {s+='<circle cx="120" cy="55" r="38" fill="none" stroke="'+C[1]+'" stroke-width="3"/><circle cx="120" cy="55" r="26" fill="none" stroke="'+C[0]+'" stroke-width="2"/>';for(i=0;i<8;i++){var b=i*0.785;s+='<text x="'+(120+46*Math.cos(b)).toFixed(0)+'" y="'+(60+46*Math.sin(b)).toFixed(0)+'" font-size="12" fill="'+C[1]+'" text-anchor="middle">'+ART_GLYPH[(h>>>i)%12]+'</text>';}}
  s+='<rect x="1.5" y="1.5" width="237" height="107" rx="11" fill="none" stroke="'+(r==='S'?'#ffc84a':r==='A'?'#d8dde8':'#6a6078')+'" stroke-width="'+(r==='S'?3:2)+'"/>';
  s+='<text x="12" y="22" font-size="13" font-weight="800" fill="#fff" stroke="#0008" stroke-width="3" paint-order="stroke">'+r+'</text></svg>';
  return s;}
/* ----- learning: no mini-game, it just works when the mastery gate is met ----- */
function mtLearn(id,o){ // o: {hint:'Sensei name', free:true, onDone:fn(ok)}
  o=o||{};var n=findNode(id);if(!n)return false;var bl=o.free?null:nodeBlock(n);if(bl){toast('Locked: '+bl);return false;}
  if(o.free)grantNode(n);else learn(id); // v0.5.6: learning gives no mastery (it snowballed); mastery comes from using, practising and training
  var tid=(n.technique_ids||[])[0];
  if(!HEADLESS&&tid&&(n.rank==='A'||n.rank==='S'))queueModal({title:'✨ '+n.name+' learned',html:jutsuArt(tid,{w:'100%'})+'<div class="muted">'+esc(mtName(mtTrack(n)))+' · '+n.rank+'-rank'+(o.hint?' · taught by '+esc(o.hint):'')+'</div>',choices:[{text:'Continue'}]});
  save();render();if(o.onDone)o.onDone(true);return true;}
/* ----- hooks ----- */
// practice in the tree and fights raise the jutsu's track
var _mtPrac=practise; practise=function(id){var n=findNode(id),tl=trainLeft();_mtPrac(id);if(n&&trainLeft()<tl)mtAdd(mtTrack(n),18);};
var _mtDo=doAction; doAction=function(c,f,o,act){var r=_mtDo.apply(this,arguments);try{if(f&&f.isP&&!c.spar&&typeof act==='string'&&act.indexOf('t:')===0){var tid=act.slice(2),n=nodeForTech(tid);if(n)mtAdd(mtTrack(n),{D:2,C:3,B:4,A:5,S:6}[n.rank]||2);}else if(f&&f.isP&&c.spar&&typeof act==='string'&&act.indexOf('t:')===0){var n2=nodeForTech(act.slice(2));if(n2)mtAdd(mtTrack(n2),1);}}catch(e){}return r;};
function mtTrainTrack(k){if(!S.alive||S.age<4)return;if(!useTrain())return;var g=ri(14,22)+Math.round((S.stats.chakra_control||30)/12);mtAdd(k,g);gainXP(8+S.level,'training '+mtName(k));log('🏋 Trained '+mtName(k)+' (+'+g+' mastery).');save();render();}
var _mtTreeAct=treeAction; treeAction=function(a,g){if(a==='tmt'){mtTrainTrack(g);return;}if(a==='mtall'){mtModal();return;}return _mtTreeAct(a,g);};
// yearly: Academy and active shinobi study a little in the tracks they use
var _mtAge=ageUp; ageUp=function(){var a=S&&S.age;var r=_mtAge.apply(this,arguments);if(S&&S.alive&&S.age!==a){mtEnsure();
  var used={};Object.keys(S.learned).forEach(function(id){var n=findNode(id);if(n&&n.type!=='passive')used[mtTrack(n)]=1;});
  mtLevel(S,null);var yr=S.rank==='student'?6:[0,0,8,11,13,15,18][RANK_IDX[S.rank]]||8;Object.keys(used).forEach(function(k){mtAdd(k,yr);});}return r;};
function mtSum(){mtEnsure();var ks=Object.keys(S.mast).sort(function(a,b){return S.mast[b].lv-S.mast[a].lv||S.mast[b].xp-S.mast[a].xp;}).slice(0,2);
  return ks.map(function(k){return (mtName(k).split(' ')[0])+S.mast[k].lv;}).join(' ');}
function mtSenseiPick(se){ // a jutsu the sensei really knows (canon techs), else one from your clan or Library that fits your natures
  if(!se)return null;var ch=se.id&&D.chars.filter(function(c){return c.id===se.id;})[0],cand=[];
  function ok(n){return n&&n.type==='technique'&&!tqBlock(n,false)&&(n.branch||'').indexOf('mangekyo')!==0;}
  ((ch&&ch.techs)||[]).forEach(function(t){var n=nodeForTech(t);if(!n)n=OPEN_NODES.filter(function(o){return (o.technique_ids||[]).indexOf(t)>=0;})[0];if(ok(n)&&cand.indexOf(n)<0)cand.push(n);});
  if(cand.length)return pickA(cand);
  clanNodes(S.clan).forEach(function(n){if(nodeVisible(n)&&ok(n)&&!n.open)cand.push(n);});
  if(!cand.length)OPEN_NODES.forEach(function(n){if(ok(n)&&'DCB'.indexOf(n.rank)>=0)cand.push(n);});
  cand.sort(function(a,b){return 'DCBAS'.indexOf(a.rank)-'DCBAS'.indexOf(b.rank);});
  return cand.length?pickA(cand.slice(0,6)):null;}
// v0.5.10: when your level rises past a cap, saved mastery xp levels up right away
var _mtGX=gainXP; gainXP=function(){var lv=S&&S.level,r=_mtGX.apply(this,arguments);try{if(S&&S.mast&&S.level!==lv)mtLevel(S,null);}catch(e){}return r;};
