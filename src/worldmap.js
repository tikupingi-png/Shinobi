/* ---------- v0.3.1 world map + Kage powers: territories, terrain, villages, who fights whom; relations with every village (envoys, alliances,
   wars you start, peace with reparations or territory, betrayal, helping allies); forces you send to each front (Genin/Chūnin/Jōnin/ANBU,
   clans, named powerhouses); promotions. Shinobi at a front stay there for the year. Canon World Wars stay in wars.js / warfoes.js;
   these are the non-canon wars and the map that shows both. State: S.world (created lazily; old saves are fine). ---------- */
var WR=[ // regions on a 400x300 map (north up): id, name, land, default owner, terrain, polygon, label xy
 ['snow','Land of Snow','Snow','village_yuki_country','snow','150,6 250,6 240,34 160,36',[200,22]],
 ['iwa','Iwagakure','Earth','village_iwa','mountain','8,8 140,8 150,70 96,92 8,96',[62,50]],
 ['earth_e','Eastern Earth','Earth','village_iwa','mountain','140,8 150,6 160,36 182,70 150,70',[156,46]],
 ['kumo','Kumogakure','Lightning','village_kumo','mountain','262,8 392,8 392,80 318,86 270,52',[334,44]],
 ['light_s','Southern Lightning','Lightning','village_kumo','forest','250,6 262,8 270,52 318,86 300,104 252,92 240,34',[270,68]],
 ['kusa','Kusagakure','Grass','village_kusa','plains','150,70 182,70 204,94 196,124 156,128 132,104',[168,100]],
 ['taki','Takigakure','Waterfall','village_taki','forest','182,70 240,34 252,92 236,112 204,94',[220,80]],
 ['oto','Rice Fields (Oto)','Rice','village_oto','plains','252,92 300,104 306,140 266,146 236,112',[272,122]],
 ['ame','Amegakure','Rain','village_ame','rain','96,92 150,70 132,104 156,128 150,170 106,176 74,134',[118,136]],
 ['suna','Sunagakure','Wind','village_suna','desert','8,96 96,92 74,134 106,176 96,292 8,292',[46,200]],
 ['wind_e','Eastern Wind','Wind','village_suna','desert','106,176 150,170 172,206 166,292 96,292',[132,240]],
 ['fire_w','Western Fire','Fire','village_konoha','forest','150,170 156,128 196,124 210,170 196,218 172,206',[180,176]],
 ['fire_n','Northern Fire','Fire','village_konoha','forest','196,124 236,112 266,146 262,172 210,170',[232,148]],
 ['konoha','Konohagakure','Fire','village_konoha','forest','210,170 262,172 306,140 322,206 296,262 222,286 172,206 196,218',[250,214]],
 ['fire_s','Southern Fire','Fire','village_konoha','plains','172,206 222,286 196,296 166,292',[190,262]],
 ['uzu','Uzushiogakure','Whirlpool','village_uzushio','sea','326,208 356,204 362,238 332,244',[344,226]],
 ['kiri','Kirigakure','Water','village_kiri','sea','336,124 396,118 396,188 346,196',[368,156]],
 ['water_s','Southern Water Isles','Water','village_kiri','sea','328,256 396,248 396,296 330,296',[362,274]]];
var WR_CAP={village_konoha:[250,212],village_suna:[46,206],village_kiri:[368,154],village_iwa:[60,52],village_kumo:[336,40],village_ame:[118,140],village_oto:[274,124],village_taki:[220,82],village_kusa:[168,102],village_uzushio:[344,224],village_yuki_country:[200,20]};
var WR_COL={village_konoha:'#3f8f4f',village_suna:'#c89a4a',village_kiri:'#3a7fb8',village_iwa:'#8a6a4a',village_kumo:'#d2c24a',village_ame:'#6a6f8f',village_oto:'#8a4a9a',village_taki:'#4aa8a0',village_kusa:'#7ab05a',village_uzushio:'#c0504a',village_yuki_country:'#b8c8d8',none:'#4a4450'};
var WR_TER={forest:'🌲',mountain:'⛰️',desert:'🏜️',sea:'🌊',plains:'🌾',snow:'❄️',rain:'🌧️'};
var VSTR={village_konoha:100,village_suna:80,village_kiri:85,village_iwa:95,village_kumo:95,village_ame:45,village_oto:30,village_taki:25,village_kusa:25,village_yuki_country:20,village_uzushio:40};
var WD_W={genin:1,chunin:2.5,jonin:6,anbu:8};
var WD_RANK={genin:'Genin',chunin:'Chūnin',jonin:'Jōnin',anbu:'ANBU'};
function wdVillages(){return Object.keys(VSTR).filter(function(v){return v!==S.village&&!(v==='village_uzushio'&&uzFallen());});}
function wdEnsure(){if(!S)return null;var w=S.world;
  if(!w||w.v!==1){w=S.world={v:1,own:{},rel:{},ally:{},wars:[],warn:{},ap:3,apY:curYear(),log:[]};WR.forEach(function(r){w.own[r[0]]=r[3];});
    Object.keys(VSTR).forEach(function(v){w.rel[v]=v===S.village?100:ri(-25,25);});var str=VSTR[S.village]||30;w.forces={genin:Math.round(str*2),chunin:Math.round(str*1.2),jonin:Math.round(str*0.5),anbu:Math.round(str*0.15)};}
  if(w.apY!==curYear()){w.apY=curYear();w.ap=3;}
  if(uzFallen()&&w.own.uzu==='village_uzushio')w.own.uzu='none';
  return w;}
function wdRel(v){return wdEnsure().rel[v]||0;}
function wdAtWar(v){return wdEnsure().wars.filter(function(x){return x.fronts[v]&&!x.fronts[v].done;})[0]||null;}
function wdStatus(v){var w=wdEnsure();if(wdAtWar(v))return ['At war','no'];if(w.ally[v])return ['Ally','ok'];var r=w.rel[v]||0;return r<=-50?['Hostile','no']:r<=-15?['Tense','d']:r>=40?['Friendly','ok']:['Neutral',''];}
function wdIsKage(){return !!(S&&S.alive&&S.rank==='kage');}
function wdRegionsOf(v){var w=wdEnsure();return WR.filter(function(r){return w.own[r[0]]===v;});}
function wdStr(v){return (VSTR[v]||20)*(0.7+0.15*wdRegionsOf(v).length);}
function wdNb(a,b){ // a region of b that borders a's land (share a vertex roughly) for territory deals
  var w=wdEnsure(),ra=wdRegionsOf(a),rb=wdRegionsOf(b);function pts(r){return r[5].split(' ').map(function(p){return p.split(',').map(Number);});}
  var best=null,bd=1e9;rb.forEach(function(r){if(WR_CAP[b]&&r[0]===({village_konoha:'konoha',village_suna:'suna',village_kiri:'kiri',village_iwa:'iwa',village_kumo:'kumo',village_ame:'ame',village_oto:'oto',village_taki:'taki',village_kusa:'kusa',village_uzushio:'uzu',village_yuki_country:'snow'})[b])return;
    ra.forEach(function(q){var d=Math.hypot(r[6][0]-q[6][0],r[6][1]-q[6][1]);if(d<bd){bd=d;best=r;}});});return best;}
function wdLog(t,c){var w=wdEnsure();w.log.push({y:curYear(),t:t});if(w.log.length>40)w.log.shift();log(t,c);}
/* ----- canon wars on the map ----- */
function wdCanonWar(){try{var x=window.SLWars&&SLWars.at?SLWars.at(curYear()):null;if(!x)return null;var foes=(typeof WF_WARS!=='undefined'&&WF_WARS[x.id])||[];return {n:x.n,a:S.village==='village_konoha'?'village_konoha':S.village,foes:foes.filter(function(v){return v!==S.village;})};}catch(e){return null;}}
/* ----- the map ----- */
function wdMapSVG(sel){
  var w=wdEnsure(),h='<svg class="wd-map" viewBox="0 0 400 300" role="img" aria-label="World map"><rect width="400" height="300" fill="#16324a"/>';
  for(var i=0;i<26;i++)h+='<path d="M'+((i*53)%400)+' '+((i*97)%300)+' q6 -4 12 0 t12 0" stroke="#2a5578" stroke-width="1.2" fill="none"/>';
  WR.forEach(function(r){var o=w.own[r[0]]||'none',col=WR_COL[o]||WR_COL.none,war=o!==S.village&&o!=='none'&&wdAtWar(o)&&wdRegionsOf(S.village).length;
    h+='<polygon data-wr="'+r[0]+'" points="'+r[5]+'" fill="'+col+'" fill-opacity="'+(o===S.village?0.85:0.6)+'" stroke="'+(sel===r[0]?'#fff':'#0f0d12')+'" stroke-width="'+(sel===r[0]?2.5:1.2)+'"/>';
    h+='<text x="'+r[6][0]+'" y="'+(r[6][1]+14)+'" font-size="9" text-anchor="middle" opacity=".8">'+(WR_TER[r[4]]||'')+'</text>';});
  // who fights whom: custom wars (red) + the canon World War (orange)
  var lines=[];w.wars.forEach(function(x){Object.keys(x.fronts).forEach(function(v){if(!x.fronts[v].done)lines.push([x.side||S.village,v,'#ff4d6a']);});});
  (w.ai||[]).forEach(function(x){lines.push([x.a,x.b,'#ffb347']);});
  var cw=wdCanonWar();if(cw)cw.foes.forEach(function(v){lines.push([cw.a,v,'#ff8a3a']);});
  lines.forEach(function(L){var a=WR_CAP[L[0]],b=WR_CAP[L[1]];if(!a||!b)return;h+='<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" stroke="'+L[2]+'" stroke-width="2" stroke-dasharray="5 4"/><text x="'+((a[0]+b[0])/2)+'" y="'+((a[1]+b[1])/2+4)+'" font-size="12" text-anchor="middle">⚔️</text>';});
  Object.keys(WR_CAP).forEach(function(v){if(v==='village_uzushio'&&uzFallen())return;var c=WR_CAP[v],V=VILLAGES[v]||{};
    h+='<circle cx="'+c[0]+'" cy="'+c[1]+'" r="'+(v===S.village?7:5)+'" fill="#0f0d12" stroke="'+(v===S.village?'#ffc84a':'#fff')+'" stroke-width="1.5"/><text x="'+c[0]+'" y="'+(c[1]-9)+'" font-size="9" font-weight="700" fill="#fff" text-anchor="middle" stroke="#0f0d12" stroke-width="2.5" paint-order="stroke">'+esc(V.s||'')+'</text>';});
  return h+'</svg>';}
function wdRegionInfo(id){var w=wdEnsure(),r=WR.filter(function(x){return x[0]===id;})[0];if(!r)return '';var o=w.own[r[0]]||'none',st=o!=='none'&&o!==S.village?wdStatus(o):null;
  return '<div class="card"><b>'+esc(r[1])+'</b> <span class="chip">'+(WR_TER[r[4]]||'')+' '+r[4]+'</span><div class="muted">Land of '+esc(r[2])+' · held by '+(o==='none'?'nobody (ruins)':esc(vname(o)))+(o===S.village?' (your village)':'')+(r[3]!==o?' · originally '+esc(vname(r[3])):'')+'</div>'+(st?'<div class="muted">Relations: <span class="chip '+st[1]+'">'+st[0]+'</span> '+Math.round(wdRel(o))+'</div>':'')+'</div>';}
function wdTabsHTML(t){var tabs=[['map','🗺️ Map'],['rel','🤝 Villages'],['war','⚔️ Wars']];if(wdIsKage())tabs.push(['forces','🛡️ Forces']);return '<div class="cb-tabs">'+tabs.map(function(x){return '<button class="cb-tab'+(t===x[0]?' on':'')+'" data-wdt="'+x[0]+'">'+x[1]+'</button>';}).join('')+'</div>';}
var WDV={t:'map',sel:null};
function worldModal(t){wdEnsure();WDV.t=t||WDV.t||'map';modalOn=true;wdDraw();}
function wdDraw(){
  var w=wdEnsure(),t=WDV.t,h='<h3>🗺️ The shinobi world · Year '+curYear()+'</h3>'+wdTabsHTML(t);
  if(t==='map'){h+=wdMapSVG(WDV.sel)+'<div class="wd-leg">'+Object.keys(WR_COL).filter(function(v){return v!=='none'&&wdRegionsOf(v).length;}).map(function(v){return '<span><i style="background:'+WR_COL[v]+'"></i>'+esc((VILLAGES[v]||{}).s||v)+' '+wdRegionsOf(v).length+'</span>';}).join('')+'<span><i style="background:#ff4d6a"></i>your wars</span><span><i style="background:#ff8a3a"></i>World War</span></div>'+(WDV.sel?wdRegionInfo(WDV.sel):'<div class="muted">Tap a region for details.</div>');}
  if(t==='rel')h+=wdRelHTML();
  if(t==='war')h+=wdWarHTML();
  if(t==='forces')h+=wdForcesHTML();
  h+='<button class="btn" id="wd-x" style="margin-top:8px">Close</button>';
  $('mbox').innerHTML=h;$('modal').classList.add('on');
  Array.prototype.forEach.call($('mbox').querySelectorAll('[data-wdt]'),function(b){b.onclick=function(){WDV.t=b.getAttribute('data-wdt');wdDraw();};});
  Array.prototype.forEach.call($('mbox').querySelectorAll('[data-wr]'),function(b){b.onclick=function(){WDV.sel=b.getAttribute('data-wr');wdDraw();};});
  Array.prototype.forEach.call($('mbox').querySelectorAll('[data-wd]'),function(b){b.onclick=function(){var p=b.getAttribute('data-wd').split('|');wdAct(p[0],p[1],p[2]);};});
  $('wd-x').onclick=function(){modalOn=false;nextModal();render();};}
/* ----- villages & diplomacy ----- */
function wdRelHTML(){var w=wdEnsure(),K=wdIsKage(),h='<div class="muted" style="margin-bottom:6px">'+(K?'As '+esc((VILLAGES[S.village]||{}).kage||'Kage')+' you shape relations. Kage actions left this year: <b>'+w.ap+'</b>/3 · '+fmt(S.ryo)+' ryō.':'Your village’s relations. Only the Kage can act on them.')+'</div>';
  wdVillages().forEach(function(v){var st=wdStatus(v),r=Math.round(wdRel(v)),V=VILLAGES[v],wr=wdAtWar(v),al=w.ally[v],warn=w.warn[v];
    h+='<div class="card"><div class="row" style="display:flex;justify-content:space-between;align-items:center"><b>'+V.e+' '+esc(V.n)+'</b><span class="chip '+st[1]+'">'+st[0]+'</span></div>'+relBar(r)+'<div class="muted">Relations '+r+' · strength '+Math.round(wdStr(v))+' · '+wdRegionsOf(v).length+' regions'+(warn?' · ⚠️ preparing for war against you':'')+'</div>';
    if(K){var b=[];if(!wr){b.push(['envoy','🕊️ Envoy (2,000)',w.ap>0&&S.ryo>=2000]);if(!al)b.push(['ally','🤝 Alliance',w.ap>0&&r>=40]);if(al)b.push(['betray','🗡️ Betray',w.ap>0]);if(!al)b.push(['war','⚔️ Declare war',w.ap>0]);
        var aw=al&&w.wars.concat(w.ai||[]).filter(function(x){return x.a===v||x.b===v;})[0];if(aw)b.push(['help','🛡️ Help ally',w.ap>0]);}
      else b.push(['peace','🏳️ Negotiate peace',w.ap>0]);
      h+='<div class="wd-b">'+b.map(function(x){return '<button class="chip actchip" data-wd="'+x[0]+'|'+v+'"'+(x[2]?'':' disabled')+'>'+x[1]+'</button>';}).join('')+'</div>';}
    h+='</div>';});return h;}
function wdUseAP(){var w=wdEnsure();if(w.ap<=0){toast('No Kage actions left this year');return false;}w.ap--;return true;}
function wdStartWar(v,by,surprise){var w=wdEnsure(),x={id:'w'+curYear()+v,start:curYear(),by:by,side:S.village,fronts:{}};x.fronts[v]={s:surprise?65:50,dep:{genin:0,chunin:0,jonin:0,anbu:0},clans:[],ph:[]};
  // the enemy's allies join; your allies join you (adding fronts against the enemy's allies)
  Object.keys(w.ally).forEach(function(a){if(w.ally[a]&&a!==v)w.rel[a]=clamp((w.rel[a]||0)+3,-100,100);});
  wdVillages().forEach(function(o){if(o!==v&&!w.ally[o]&&(w.rel[o]||0)<=-55&&R()<0.4){x.fronts[o]={s:50,dep:{genin:0,chunin:0,jonin:0,anbu:0},clans:[],ph:[]};}});
  w.wars.push(x);w.rel[v]=-100;delete w.ally[v];delete w.warn[v];
  wdAutoDeploy(x);return x;}
function wdAutoDeploy(x){ // the council sends a sensible force when the Kage has not chosen one (and for non-Kage lives)
  var w=wdEnsure(),fr=Object.keys(x.fronts).filter(function(v){return !x.fronts[v].done;}),n=fr.length||1,f=w.forces;
  fr.forEach(function(v){var d=x.fronts[v].dep;if(d.genin+d.chunin+d.jonin+d.anbu>0)return;d.genin=Math.floor(f.genin*0.4/n);d.chunin=Math.floor(f.chunin*0.5/n);d.jonin=Math.floor(f.jonin*0.5/n);d.anbu=Math.floor(f.anbu*0.3/n);});}
function wdAct(a,v,arg){
  var w=wdEnsure(),nm=vname(v);if(!wdIsKage()&&a!=='front')return;
  if(a==='envoy'){if(S.ryo<2000||!wdUseAP())return;S.ryo-=2000;var g=ri(8,16);w.rel[v]=clamp((w.rel[v]||0)+g,-100,100);if(w.warn[v]&&w.rel[v]>-40){delete w.warn[v];wdLog('🕊️ Your envoy calmed '+nm+'. The war they were planning is called off.','good');}else wdLog('🕊️ You sent an envoy to '+nm+' (relations +'+g+').','info');}
  if(a==='ally'){if(!wdUseAP())return;if(R()<clamp(0.3+(w.rel[v]-40)/80,0.2,0.95)){w.ally[v]=1;w.rel[v]=clamp(w.rel[v]+10,-100,100);wdLog('🤝 '+nm+' signed an alliance with '+vname(S.village)+'.','good');}else{w.rel[v]=clamp(w.rel[v]-4,-100,100);wdLog('🤝 '+nm+' turned down your alliance for now.','bad');}}
  if(a==='war'){if(!wdUseAP())return;var x=wdStartWar(v,'player');S.rep=Math.max(0,S.rep-3);wdVillages().forEach(function(o){if(o!==v)w.rel[o]=clamp((w.rel[o]||0)-4,-100,100);});
    wdLog('⚔️ You declared war on '+nm+'.'+(Object.keys(x.fronts).length>1?' '+Object.keys(x.fronts).filter(function(o){return o!==v;}).map(vname).join(', ')+' joined against you.':'')+' Set your forces in the Forces tab.','bad');WDV.t='forces';}
  if(a==='betray'){if(!wdUseAP())return;delete w.ally[v];wdStartWar(v,'player',true);S.rep=Math.max(0,S.rep-10);wdVillages().forEach(function(o){if(o!==v)w.rel[o]=clamp((w.rel[o]||0)-12,-100,100);});
    wdLog('🗡️ You betrayed your ally '+nm+' with a surprise attack. Every village trusts you less.','bad');WDV.t='forces';}
  if(a==='help'){if(!wdUseAP())return;var aw=(w.ai||[]).filter(function(x){return x.a===v||x.b===v;})[0];if(aw){var foe=aw.a===v?aw.b:aw.a;w.ai=w.ai.filter(function(x){return x!==aw;});wdStartWar(foe,'ally');w.rel[v]=clamp(w.rel[v]+15,-100,100);wdLog('🛡️ You joined your ally '+nm+' against '+vname(foe)+'.','info');WDV.t='forces';}}
  if(a==='peace'){wdPeaceModal(v);return;}
  if(a==='dep'){var p=arg.split(':'),x2=w.wars.filter(function(q){return q.id===p[0];})[0];if(!x2)return;var fr=x2.fronts[v],k=p[1],d=+p[2];if(!fr||fr.done)return;var free=wdFree(k);
    if(d>0)fr.dep[k]+=Math.min(d,free);else fr.dep[k]=Math.max(0,fr.dep[k]+d);}
  if(a==='clan'){var p2=arg.split(':'),x3=w.wars.filter(function(q){return q.id===p2[0];})[0];if(!x3)return;var f3=x3.fronts[v];w.wars.forEach(function(q){Object.keys(q.fronts).forEach(function(o){var c=q.fronts[o].clans;var i=c.indexOf(p2[1]);if(i>=0&&!(q===x3&&o===v))c.splice(i,1);});});var cl=f3.clans,j=cl.indexOf(p2[1]);if(j>=0)cl.splice(j,1);else cl.push(p2[1]);}
  if(a==='ph'){var p3=arg.split(':'),x4=w.wars.filter(function(q){return q.id===p3[0];})[0];if(!x4)return;var f4=x4.fronts[v];w.wars.forEach(function(q){Object.keys(q.fronts).forEach(function(o){var c=q.fronts[o].ph;var i=c.indexOf(p3[1]);if(i>=0&&!(q===x4&&o===v))c.splice(i,1);});});var ph=f4.ph,k2=ph.indexOf(p3[1]);if(k2>=0)ph.splice(k2,1);else ph.push(p3[1]);}
  if(a==='promote'){if(!wdUseAP())return;var f=w.forces;if(v==='chunin'){var n=Math.min(10,f.genin);f.genin-=n;f.chunin+=n;wdLog('🎖️ You promoted '+n+' Genin to Chūnin.','good');}else if(v==='jonin'){var n2=Math.min(5,f.chunin);f.chunin-=n2;f.jonin+=n2;wdLog('🎖️ You promoted '+n2+' Chūnin to Jōnin.','good');}else if(v==='anbu'){var n3=Math.min(2,f.jonin);f.jonin-=n3;f.anbu+=n3;wdLog('🎭 You moved '+n3+' Jōnin into the ANBU.','good');}}
  save();wdDraw();}
function wdPeaceModal(v){var w=wdEnsure(),x=wdAtWar(v);if(!x)return;var s=x.fronts[v].s,nm=vname(v);
  var terms=[['white','🕊️ White peace (no terms)',clamp(0.25+s/150,0.1,0.9)],['rep','💰 Demand reparations',s>=60?clamp((s-40)/60,0.1,0.95):0],['land','🗺️ Demand territory',s>=75?clamp((s-55)/50,0.1,0.95):0],['pay','💸 Offer reparations (20,000 ryō)',S.ryo>=20000?clamp(0.5+(60-s)/80,0.3,0.95):0]];
  var h='<h3>🏳️ Peace talks with '+esc(nm)+'</h3><div class="muted">Front strength '+Math.round(s)+'/100 (50 = even). Stronger fronts let you ask for more. Talks use a Kage action.</div>'+
    terms.map(function(t){return '<button class="btn" data-pt="'+t[0]+'"'+(t[2]>0&&w.ap>0?'':' disabled')+'><div class="grow">'+t[1]+'<small>'+(t[2]>0?'Chance about '+Math.round(t[2]*100)+'%':'Your front is not strong enough')+'</small></div></button>';}).join('')+'<button class="btn" id="pt-x">Back</button>';
  $('mbox').innerHTML=h;$('pt-x').onclick=function(){wdDraw();};
  Array.prototype.forEach.call($('mbox').querySelectorAll('[data-pt]'),function(b){b.onclick=function(){var k=b.getAttribute('data-pt'),t=terms.filter(function(q){return q[0]===k;})[0];if(!wdUseAP())return;
    if(R()<t[2])wdPeace(x,v,k);else{w.rel[v]=clamp(w.rel[v]-3,-100,100);wdLog('🏳️ '+nm+' rejected your terms. The war goes on.','bad');}save();wdDraw();};});}
function wdPeace(x,v,k){var w=wdEnsure(),nm=vname(v),fr=x.fronts[v];fr.done=k||'white';w.rel[v]=-30;
  if(k==='rep'){var g=ri(20000,60000);S.ryo+=g;wdLog('🏳️ Peace with '+nm+': they pay '+fmt(g)+' ryō in reparations.','good');}
  else if(k==='land'){var r=wdNb(S.village,v);if(r){w.own[r[0]]=S.village;wdLog('🏳️ Peace with '+nm+': '+r[1]+' becomes part of '+vname(S.village)+'.','good');}else wdLog('🏳️ Peace with '+nm+'.','good');}
  else if(k==='pay'){S.ryo-=20000;wdLog('🏳️ You paid '+nm+' 20,000 ryō to end the war.','info');}
  else wdLog('🏳️ White peace with '+nm+'. The front goes quiet.','info');
  wdEndCheck(x);}
function wdEndCheck(x){var w=wdEnsure();if(Object.keys(x.fronts).every(function(v){return x.fronts[v].done;})){w.wars=w.wars.filter(function(q){return q!==x;});wdLog('🕊️ The war that began in '+x.start+' is over.','info');}}
/* ----- forces ----- */
function wdFree(k){var w=wdEnsure(),used=0;w.wars.forEach(function(x){Object.keys(x.fronts).forEach(function(v){if(!x.fronts[v].done)used+=x.fronts[v].dep[k]||0;});});return Math.max(0,(w.forces[k]||0)-used);}
function wdPowerhouses(){var y=curYear();return D.chars.filter(function(c){return c.village===S.village&&(c.tier==='S'||c.tier==='A')&&charMeetable(c,y)&&charAgeIn(c,y)>=16&&!(S.killed&&S.killed[c.id]!=null);}).slice(0,10);}
function wdClans(){var ks=S.kp&&S.kp.clans?Object.keys(S.kp.clans):D.clans.filter(function(c){return c.villages.some(function(x){return x.id===S.village;});}).map(function(c){return c.id;});return ks.filter(function(c){return CLAN[c]&&c!=='clanless'&&!(S.kp&&S.kp.clans&&S.kp.clans[c]&&S.kp.clans[c].def);}).slice(0,12);}
function wdForcesHTML(){var w=wdEnsure(),f=w.forces,h='<div class="card"><b>🛡️ '+esc(vname(S.village))+' forces</b><div class="wd-f">'+['genin','chunin','jonin','anbu'].map(function(k){return '<span><b>'+f[k]+'</b> '+WD_RANK[k]+' <small>('+wdFree(k)+' free)</small></span>';}).join('')+'</div>'+
  '<div class="wd-b"><button class="chip actchip" data-wd="promote|chunin"'+(w.ap>0?'':' disabled')+'>🎖️ Promote 10 Genin → Chūnin</button><button class="chip actchip" data-wd="promote|jonin"'+(w.ap>0?'':' disabled')+'>🎖️ Promote 5 Chūnin → Jōnin</button><button class="chip actchip" data-wd="promote|anbu"'+(w.ap>0?'':' disabled')+'>🎭 2 Jōnin → ANBU</button></div><div class="muted">Kage actions left: '+w.ap+'/3. Academy graduates join every year.</div></div>';
  if(!w.wars.length)return h+'<div class="muted">No war right now. Declare one in the Villages tab, or help an ally.</div>';
  var phs=wdPowerhouses(),cls=wdClans();
  w.wars.forEach(function(x){Object.keys(x.fronts).forEach(function(v){var fr=x.fronts[v];if(fr.done)return;var V=VILLAGES[v];
    h+='<div class="card"><b>⚔️ Front: '+V.e+' '+esc(V.n)+'</b>'+wdFrontBar(fr.s)+['genin','chunin','jonin','anbu'].map(function(k){return '<div class="wd-dep"><span>'+WD_RANK[k]+'</span><button class="chip actchip" data-wd="dep|'+v+'|'+x.id+':'+k+':-10">−10</button><button class="chip actchip" data-wd="dep|'+v+'|'+x.id+':'+k+':-1">−1</button><b>'+fr.dep[k]+'</b><button class="chip actchip" data-wd="dep|'+v+'|'+x.id+':'+k+':1">+1</button><button class="chip actchip" data-wd="dep|'+v+'|'+x.id+':'+k+':10">+10</button></div>';}).join('')+
      '<div class="sh-sub" style="margin-top:6px">Clans at this front</div><div class="wd-b">'+cls.map(function(c){var on=fr.clans.indexOf(c)>=0;return '<button class="chip actchip'+(on?' on':'')+'" data-wd="clan|'+v+'|'+x.id+':'+c+'">'+(on?'✓ ':'')+esc(cname(c).replace(/ clan$/,''))+'</button>';}).join('')+'</div>'+
      (phs.length?'<div class="sh-sub" style="margin-top:6px">Powerhouses</div><div class="wd-b">'+phs.map(function(c){var on=fr.ph.indexOf(c.id)>=0;return '<button class="chip actchip'+(on?' on':'')+'" data-wd="ph|'+v+'|'+x.id+':'+c.id+'">'+(on?'✓ ':'')+esc(c.name)+' ('+c.tier+')</button>';}).join('')+'</div>':'')+
      '<div class="muted">Our power '+Math.round(wdOurPow(fr))+' vs their '+Math.round(wdTheirPow(x,v))+' · moving units between fronts shifts your forces.</div></div>';});});
  return h;}
function wdFrontBar(s){s=clamp(s,0,100);var c=s>=65?'wm-w':s>=40?'wm-h':s>=20?'wm-l':'wm-c',l=s>=65?'Winning':s>=40?'Holding':s>=20?'Losing':'Collapsing';return '<div class="wm-row"><div class="wm-bar"><i class="'+c+'" style="width:'+s+'%"></i></div><span class="wm-lb '+c+'">'+l+' '+Math.round(s)+'</span></div>';}
function wdOurPow(fr){var p=0;Object.keys(WD_W).forEach(function(k){p+=(fr.dep[k]||0)*WD_W[k];});var kp=S.kp&&S.kp.clans;fr.clans.forEach(function(c){var sup=kp&&kp[c]&&typeof kp[c].sup==='number'?kp[c].sup:50;if(kp&&kp[c]&&kp[c].def)return;p+=12+sup*0.25;});
  fr.ph.forEach(function(id){var c=CHAR[id];p+=c&&c.tier==='S'?45:22;});if(fr.me)p+=20;return p;}
function wdTheirPow(x,v){var n=Object.keys(x.fronts).length;return wdStr(v)*1.6/Math.max(1,Math.sqrt(n));}
function wdWarHTML(){var w=wdEnsure(),h='',cw=wdCanonWar();
  if(cw)h+='<div class="card"><b>🔥 '+esc(cw.n)+'</b><div class="muted">'+esc(vname(cw.a))+' against '+cw.foes.map(vname).join(', ')+'. The Shinobi World War is fought on its own fronts (war missions and the war map).</div></div>';
  w.wars.forEach(function(x){h+='<div class="card"><b>⚔️ War since '+x.start+'</b> <span class="muted">'+(x.by==='player'?'you declared it':x.by==='ally'?'helping an ally':'declared on you')+'</span>';
    Object.keys(x.fronts).forEach(function(v){var fr=x.fronts[v];h+='<div style="margin-top:6px"><b>'+(VILLAGES[v]||{}).e+' '+esc(vname(v))+'</b>'+(fr.done?' <span class="chip">front closed: '+esc(fr.done)+'</span>':wdFrontBar(fr.s)+(S.alive&&RANK_IDX[S.rank]>=2?(fr.me?'<span class="chip ok">you are here this year</span>':(wdMyFront()?'':'<button class="chip actchip" data-wd="front|'+v+'|'+x.id+'">🎒 Go to this front for the year</button>')):(wdIsKage()&&!fr.me?'<button class="chip actchip" data-wd="front|'+v+'|'+x.id+'">👑 Take the field here</button>':'')))+'</div>';});
    h+='</div>';});
  (w.ai||[]).forEach(function(x){h+='<div class="card muted">⚔️ '+esc(vname(x.a))+' and '+esc(vname(x.b))+' are at war (since '+x.y+').</div>';});
  if(!h)h='<div class="muted">Peace — for now. '+(wdIsKage()?'You can declare war or prevent one in the Villages tab.':'Wars your village fights will show here.')+'</div>';
  var L=w.log.slice(-6).reverse();if(L.length)h+='<h3 style="margin-top:8px">Recent</h3>'+L.map(function(e){return '<div class="muted">Year '+e.y+': '+esc(e.t)+'</div>';}).join('');
  return h;}
function wdMyFront(){var w=wdEnsure(),r=null;w.wars.forEach(function(x){Object.keys(x.fronts).forEach(function(v){if(x.fronts[v].me&&x.fronts[v].meY===curYear())r=[x,v];});});return r;}
var _wdAct0=wdAct;wdAct=function(a,v,arg){if(a==='front'){var w=wdEnsure(),x=w.wars.filter(function(q){return q.id===arg;})[0];if(!x||wdMyFront())return;var fr=x.fronts[v];fr.me=1;fr.meY=curYear();
  wdLog((wdIsKage()?'👑 You take the field':'🎒 You are posted')+' at the '+vname(v)+' front for the year.','info');save();modalOn=false;nextModal();wdFrontFight(x,v);return;}return _wdAct0(a,v,arg);};
function wdFrontFight(x,v){var fr=x.fronts[v],rk=RANK_IDX[S.rank]>=5?'A':RANK_IDX[S.rank]>=3?'B':'C',en=genEnemy(rk);en.name=(VILLAGES[v]||{}).s+' '+en.name.replace(/^Tough /,'');
  fight({kind:'mission',rank:rk,title:'⚔️ War front — '+en.name,enemy:en,lethal:true,deathChance:0.05,deathCause:'Killed at the '+vname(v)+' front',onEnd:function(res){if(fr.done)return;fr.s=clamp(fr.s+(res==='win'?7:res==='lose'?-5:0),0,100);}});}
/* ----- yearly world ----- */
function wdYear(){
  var w=wdEnsure(),y=curYear();if(!S.alive)return;var f=w.forces,str=VSTR[S.village]||30;
  f.genin+=Math.round(str*0.12);f.chunin+=Math.round(str*0.04);f.jonin+=R()<0.5?1:0; // Academy graduates and field promotions
  wdVillages().forEach(function(v){var r=w.rel[v]||0;w.rel[v]=clamp(r+(r>0?-1:r<0?1:0)+ri(-4,4)+(w.ally[v]?1:0),-100,100);});
  // a hostile village warns first, then declares war the next year unless relations recover (prevent wars)
  var cw=wdCanonWar();
  wdVillages().forEach(function(v){if(wdAtWar(v)||w.ally[v])return;var r=w.rel[v];
    if(w.warn[v]){if(r<=-40&&!cw){var x=wdStartWar(v,'ai');wdLog('⚔️ '+vname(v)+' declared war on '+vname(S.village)+'!','bad');}else wdLog('🕊️ '+vname(v)+' stepped back from war.','info');delete w.warn[v];return;}
    if(r<=-55&&R()<0.35&&!cw){w.warn[v]=y;wdLog('⚠️ Spies report that '+vname(v)+' is preparing for war against '+vname(S.village)+'.'+(wdIsKage()?' Send envoys or make allies to prevent it.':''),'bad');}});
  // wars elsewhere (who fights whom on the map)
  w.ai=(w.ai||[]).filter(function(x){return R()>0.3;});if(!cw&&R()<0.12&&w.ai.length<2){var vs=wdVillages(),a=pickA(vs),b=pickA(vs);if(a!==b)w.ai.push({a:a,b:b,y:y});}
  // fronts move
  w.wars.slice().forEach(function(x){wdAutoDeploy(x);Object.keys(x.fronts).forEach(function(v){var fr=x.fronts[v];if(fr.done)return;var our=wdOurPow(fr),th=wdTheirPow(x,v)*(0.8+R()*0.4);
    var d=clamp((our-th)/Math.max(10,th)*18,-22,22)+ri(-4,4);fr.s=clamp(fr.s+d,0,100);
    var loss=d<0?0.08:0.04;Object.keys(WD_W).forEach(function(k){var l=Math.round((fr.dep[k]||0)*loss*R());fr.dep[k]-=l;w.forces[k]=Math.max(0,w.forces[k]-l);});
    fr.me=fr.meY===y?fr.me:0;
    if(fr.s>=100){wdPeace(x,v,R()<0.5?'land':'rep');wdLog('🏆 '+vname(v)+' was beaten on its front and sued for peace. Your forces there are free for the other fronts.','good');}
    else if(fr.s<=0){fr.done='lost';var r=wdNb(v,S.village);if(r){w.own[r[0]]=v;}var pay=Math.min(S.ryo,ri(10000,30000));if(wdIsKage())S.ryo-=pay;w.rel[v]=-40;wdLog('💀 The '+vname(v)+' front collapsed.'+(r?' '+r[1]+' was lost to '+vname(v)+'.':'')+(wdIsKage()?' You paid '+fmt(pay)+' ryō in reparations.':''),'bad');wdEndCheck(x);}
  });});
  // a shinobi of the village at war stays at a front for the year
  if(!wdIsKage()&&RANK_IDX[S.rank]>=2&&w.wars.length&&!HEADLESS){var open=[];w.wars.forEach(function(x){Object.keys(x.fronts).forEach(function(v){if(!x.fronts[v].done)open.push([x,v]);});});
    if(open.length)queueModal({title:'🗺️ The war needs you',text:'Your village is at war. Choose the front where you will serve this year (you stay there for the whole year).',choices:open.slice(0,4).map(function(o){return {text:'🎒 '+vname(o[1])+' front ('+Math.round(o[0].fronts[o[1]].s)+'/100)',fn:function(){var fr=o[0].fronts[o[1]];fr.me=1;fr.meY=curYear();wdLog('🎒 You are posted at the '+vname(o[1])+' front for the year.','info');wdFrontFight(o[0],o[1]);}};})});}
  else if(!wdIsKage()&&RANK_IDX[S.rank]>=2&&w.wars.length&&HEADLESS){var x0=w.wars[0],v0=Object.keys(x0.fronts).filter(function(v){return !x0.fronts[v].done;})[0];if(v0){x0.fronts[v0].me=1;x0.fronts[v0].meY=curYear();wdFrontFight(x0,v0);}}
}
var _wdAge=ageUp; ageUp=function(){var a=S&&S.age;var r=_wdAge.apply(this,arguments);if(S&&S.alive&&S.age!==a){try{wdYear();}catch(e){if(window.SL_DEBUG)throw e;}}return r;};
/* entry points: menu, year bar, Kage card on the Ninja tab */
var _wdMenu=menu; menu=function(){_wdMenu();var cl=$('m-close');if(!cl||!S)return;cl.insertAdjacentHTML('beforebegin','<button class="btn" id="m-world">🗺️ World map'+(wdIsKage()?' & Kage powers':'')+'</button>');$('m-world').onclick=function(){$('menu').classList.remove('on');worldModal('map');};};
var _wdRender=render; render=function(){_wdRender();if(HEADLESS||!S)return;var t=$('yearbar')&&$('yearbar').querySelector?$('yearbar').querySelector('.yb-t'):null;if(t&&!t.querySelector('[data-yb="map"]')){t.insertAdjacentHTML('afterbegin','<button data-yb="map" title="World map">🗺️</button>');t.querySelector('[data-yb="map"]').onclick=function(){if(!modalOn)worldModal('map');};}
  if(tab==='ninja'&&wdIsKage()){var m=$('main'),h2=m&&m.querySelector?m.querySelector('h2'):null;if(h2&&!$('wd-kage')){var w=wdEnsure();h2.insertAdjacentHTML('afterend','<div class="card" id="wd-kage"><b>👑 Kage powers</b><div class="muted">'+w.wars.length+' war'+(w.wars.length===1?'':'s')+' · '+Object.keys(w.ally).length+' allies · '+Object.keys(w.warn).length+' threats · '+w.ap+'/3 Kage actions left</div><div class="wd-b"><button class="chip actchip" id="wd-k1">🤝 Villages</button><button class="chip actchip" id="wd-k2">🛡️ Forces</button><button class="chip actchip" id="wd-k3">🗺️ Map</button></div></div>');
    $('wd-k1').onclick=function(){worldModal('rel');};$('wd-k2').onclick=function(){worldModal('forces');};$('wd-k3').onclick=function(){worldModal('map');};}}};
