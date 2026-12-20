/* Warring States campaign objectives: clan compounds and distinguishable strategic sites.
   Hooks loaded after tilewar/wslife, clan expansion, and village negotiation, before boot. */
var TERRITORY_STRATEGIC={'Naka River':1,'Turtle Island':1,'Tenbin Oasis':1,'Mount Shumisen':1,'Rōran':1};
var _terSeat=twSeat;
twSeat=function(k){
  var id=_terSeat(k);if(id)return id;
  var G=gwBuild(),old=G.byId[G.seat&&G.seat[k]],best=null,dist=Infinity;
  G.tiles.forEach(function(t){if(gwOwner(t.id)!==k)return;var d=old?Math.pow(t.cx-old.cx,2)+Math.pow(t.cy-old.cy,2):0;if(d<dist){best=t.id;dist=d;}});
  return best;
};
function terKind(id){
  var t=gwBuild().byId[id];if(!t)return null;var k=gwOwner(id);
  if(k!=='ruin'&&twSeat(k)===id)return 'hq';
  if(t.lm&&(t.lm.cap||TERRITORY_STRATEGIC[t.lm.n]))return 'strategic';
  return 'tile';
}
twIsSeat=function(id){return terKind(id)==='hq';};
function terSites(){
  if(!S||!gwWS())return [];
  var G=gwBuild(),keys={},out=[];
  G.tiles.forEach(function(t){keys[gwOwner(t.id)]=1;});
  Object.keys(keys).sort().forEach(function(k){if(k==='ruin')return;var id=twSeat(k);if(id)out.push({id:id,owner:k,kind:'hq',label:twCN(k)+' compound'});});
  var hqs={};out.forEach(function(x){hqs[x.id]=1;});
  G.tiles.forEach(function(t){if(!hqs[t.id]&&t.lm&&(t.lm.cap||TERRITORY_STRATEGIC[t.lm.n]))out.push({id:t.id,owner:gwOwner(t.id),kind:'strategic',label:twTN(t.id)});});
  return out;
}
function terCanonAvailable(cid) {
  var c=CHAR[cid],y=curYear(),g=gwEnsure();
  return !!(c&&c.cls==='canon'&&c.tier==='S'&&TL[cid]&&canonAlive(cid,y)&&y-TL[cid][0]>=16&&!(S.killed&&S.killed[cid]!=null)&&!(g.hqRetired&&g.hqRetired[cid])&&!(S.captives||[]).some(function(x){return x.cid===cid||x.id===cid;}));
}
function terCanonPool(k){
  var ids=(TW_CANON_CH[k]||[]).map(function(x){return x[0];}),cid=twCid(k);
  if(cid)(D.chars||[]).forEach(function(c){if(c.clan===cid&&ids.indexOf(c.id)<0)ids.push(c.id);});
  return ids.filter(terCanonAvailable);
}
function terProfile(id){
  var t=gwBuild().byId[id];if(!t||!S)return null;
  var owner=gwOwner(id),kind=gwWS()?terKind(id):'tile',c=gwClan(owner),rank='C',label='Chūnin squad',canonId=null;
  if(owner==='ruin')return {id:id,kind:kind,owner:owner,rank:null,label:'Unoccupied',canonId:null};
  if(kind==='hq'||kind==='strategic'){
    // Reserve the first available canonical champion for the HQ; each other one gets at most one strategic site.
    var ordered=terSites().filter(function(x){return x.owner===owner;});
    var idx=ordered.map(function(x){return x.id;}).indexOf(id),pool=terCanonPool(owner);
    if(idx>=0&&idx<pool.length)canonId=pool[idx];
    rank=canonId?'S':kind==='hq'?'A':'B';
    label=canonId?CHAR[canonId].name+' · S-rank champion':kind==='hq'?'Elite clan commander':'Jōnin stronghold guard';
  } else if(c.tr==='apex'||c.tr==='kage'||c.tr==='elite'){
    // Strong clans still hold ordinary districts with ordinary shinobi.
    rank='B';label='Jōnin defender';
  }
  return {id:id,kind:kind,owner:owner,rank:rank,label:label,canonId:canonId};
}
function terEnemy(rank,label,adj){
  var e=genEnemy(rank,{generic:1});
  var lo={D:4,C:16,B:30,A:50,S:75},hi={D:14,C:28,B:44,A:65,S:85};
  e.lv=clamp(Math.round(TIER_LV[rank]*0.8+(S.level||1)*0.2)+(adj||0),lo[rank],hi[rank]);
  e.base=Math.min(e.base||TIER_STAT[rank],TIER_STAT[rank]);e.tier=rank;e.name=label;
  delete e.cid;delete e.canon;return e;
}
function terDefender(id,adj){
  var p=terProfile(id);if(!p||!p.rank)return null;var e;
  if(p.canonId){e=twCanonEn(p.canonId,CHAR[p.canonId].name,'S');e.lv=clamp(e.lv+(adj||0),75,85);e.tier='S';e.cid=p.canonId;e.canon=p.canonId;e.name=CHAR[p.canonId].name;}
  else e=terEnemy(p.rank,twCN(p.owner)+' '+p.label,adj);
  e.territorySite=id;e.territoryCanon=p.canonId;e.territoryKind=p.kind;
  return e;
}
function terDefeated(id,en){
  if(!en||!en.territoryCanon||en.territorySite!==id||en.tier!=='S')return false;
  var g=gwEnsure();g.hqRetired=g.hqRetired||{};
  if(g.hqRetired[en.territoryCanon])return false;
  g.hqRetired[en.territoryCanon]={y:curYear(),tile:id};
  GWV.dirty=2;return true;
}
var _terGar=gwGarrison;
gwGarrison=function(id){if(!S||!gwWS())return _terGar.apply(this,arguments);var p=terProfile(id);return !p||!p.rank?0:{C:3,B:5,A:8,S:10}[p.rank];};
// Reuse the game's raid/war wrapper to keep diplomacy and momentum functioning.
_twRaid=function(id){
  var t=gwBuild().byId[id];if(!t)return false;var why=gwCanRaid(id);if(why){toast(why);return false;}
  var g=gwEnsure(),o=gwOwner(id),c=gwClan(o),me=gwMine();g.ap--;
  if(o==='ruin'){gwFlip(id,me);gwLog('🏴 You claimed '+t.n+' for '+gwClan(me).n+'.','good');gwSheet();try{save();}catch(e){}return true;}
  var adj=(g.sc[id]===curYear()?-2:0)+(Object.keys(g.spy).some(function(s){return gwOwner(s)===o&&g.spy[s]>=curYear()-4;})?-2:0);
  var en=terDefender(id,adj),rk=en.tier;if(gwRel(o)==='Truce')g.rel[o]='Feud';gwClose(true);
  (GW_API.fight||fight)({kind:'mission',rank:rk,title:'Conquer '+twTN(id)+' — '+en.name,enemy:en,lethal:false,onEnd:function(res){
    if(res==='win'){terDefeated(id,en);gwFlip(id,me,'raid');if(gwRel(o)==='Feud'&&R()<0.4)g.rel[o]='War';
      gwLog('🏴 '+twTN(id)+' is yours. The '+c.n+' garrison withdrew.','good');
      if(typeof tlAdd==='function')tlAdd('🏴 Conquered '+twTN(id)+' from '+c.n+'.','good');
      queueModal({title:'🏴 '+twTN(id)+' conquered',text:'Your clan now controls this tile. Capture the clan compound to claim all of its remaining territory.',choices:[{text:'🗺️ See it on the map',fn:function(){setTimeout(function(){gwOpen(id);},30);}},{text:'Continue'}]});
    }else gwLog('The '+c.n+' held '+twTN(id)+'.','bad');try{save();}catch(e){}
  }});return true;
};
var _terFight=twFight;
twFight=function(w,o){
  var tile=o.tile&&GW&&GW.byId[o.tile],en=o.enemy;
  if(tile&&!en&&twWS()&&gwOwner(o.tile)!==twMine()&&o.atk)en=terDefender(o.tile,o.lv||0);
  if(!en&&twWS()&&!o.young&&!o.atk){en=terEnemy(o.rk==='D'?'D':'B',twCN(w.foe)+' field guard',o.lv||0);}
  if(en){
    var d=o.done,rank=en.tier||rankOfLevel(en.lv),id=o.tile;
    var copy=Object.assign({},o,{enemy:en,rank:rank,done:function(res,foe){if(res==='win'&&id)terDefeated(id,foe||en);if(d)d(res,foe||en);}});
    return _terFight.call(this,w,copy);
  }
  return _terFight.apply(this,arguments);
};
twChamp=function(w,big){
  var id=big?((w.mom>=50?w.ct[0]:w.co[0])||w.ct[0]||w.co[0]):w.ct[0];
  return id&&gwOwner(id)===w.foe?terDefender(id,0):terEnemy('B',twCN(w.foe)+' field commander',0);
};
twSiegeChamp=function(k){
  var id=twSeat(k),en=id?terDefender(id,0):null;if(!en)en=terEnemy('A',twCN(k)+' elite clan commander',0);
  var w=twAt(k),lost=w?3-wlWall(w):0;en.lv=Math.max(en.tier==='S'?75:50,en.lv-lost*2);
  return [terEnemy('B',twCN(k)+' compound guard',0),en];
};
// Compound victories remain the existing absorb / vassal / scatter resolution, not hundreds of raids.
var _terSiegeWhy=twSiegeWhy;
function terReachHQ(id){var t=gwBuild().byId[id];return !!(t&&t.nb.some(function(n){return gwOwner(n)===twMine();}));}
twSiegeWhy=function(w){var r=_terSiegeWhy.apply(this,arguments);if(r&&!/Take a tile next to their compound/.test(r))return r;
  return terReachHQ(twSeat(w.foe))?'':'Capture a tile next to their compound first';};
twSiege=function(wid){
  var w=twWar(wid),why=twSiegeWhy(w);if(why){toast(why);return false;}
  var s=twS(),k=w.foe,id=twSeat(k),f=twCN(k),en=twSiegeChamp(k)[1],count=gwTiles(k);
  s.ap--;w.sgY=curYear();twLog(w,'🏯 Your clan challenges the '+f+' compound at '+twTN(id)+'. Victory can secure all '+count+' remaining tiles.');
  twFight(w,{enemy:en,title:'🏯 Compound siege: '+f,lethal:false,tile:id,atk:1,done:function(r){
    if(r==='win'){twD('dec');twD('duels');twClanFalls(w,k);}
    else {twShift(w,-15,'The compound siege failed');w.fm=clamp(w.fm+10,0,100);}
  }});return true;
};
twClanFalls=function(w,k){
  var f=twCN(k),n=gwTiles(k);
  queueModal({title:'🏯 '+f+' compound secured',text:'The clan’s headquarters has fallen. All '+n+' remaining territories can now be claimed without individual battles.',choices:[
    {text:'🏴 Absorb the clan — claim all '+n+' tiles',fn:function(){twFall(w,k,'absorb');try{save();}catch(e){}}},
    {text:'🤝 Vassal agreement — autonomous allies keep their land',fn:function(){twFall(w,k,'vassal');try{save();}catch(e){}}},
    {text:'🏳️ Dissolve their rule — claim all '+n+' tiles',fn:function(){twFall(w,k,'scatter');try{save();}catch(e){}}}
  ]});
};
var _terFall=twFall;
twFall=function(w,k,how){
  if(!w||w.end)return false;
  if(how!=='vassal')w.tk=(w.tk||0)+gwTiles(k);
  return _terFall.apply(this,arguments);
};
var _terTake=twTake,_terLose=twLose;
twTake=function(w,id,why){if(twWS()&&twIsSeat(id))return;return _terTake.apply(this,arguments);};
twLose=function(w,id,why){if(twWS()&&twIsSeat(id))return;return _terLose.apply(this,arguments);};
function terSiegeReason(id){
  if(!S||!S.alive)return 'Not alive';if(!twWS())return 'Only in the Warring States';
  if(terKind(id)!=='hq')return 'Not a clan compound';var o=gwOwner(id),r=gwRel(o);
  if(r==='Own'||r==='Ally'||r==='Vassal')return 'Your clan or an ally holds this compound';
  var w=twAt(o);
  if(w&&w.foe!==o)return 'Settle the main enemy’s war first';
  if(w)return twSiegeWhy(w);
  if(S.age<16)return 'Compound siege is available at age 16+';
  if((S.level||1)<TW_SIEGE_LV&&twRole()!=='head')return 'Requires Lv '+TW_SIEGE_LV+'+ or clan head';
  if(twS().ap<=0)return 'No war actions left this year';
  if(twS().wars.length>=TW_MAXW)return 'Too many active clan wars';
  if(!terReachHQ(id))return 'Capture a tile next to their compound first';
  return '';
}
function terSiege(id){
  var why=terSiegeReason(id);if(why){toast(why);return false;}
  var o=gwOwner(id),w=twAt(o)||twStart(o,'feud');if(!w)return false;
  gwClose(true);var r=twSiege(w.id);try{save();}catch(e){}return r;
}
// Existing War tab uses the same direct HQ duel and provides a map shortcut.
var _terSiegeHTML=twSiegeHTML;
twSiegeHTML=function(w){var id=twSeat(w.foe);if(!id)return '';var b=twSiegeWhy(w),p=terProfile(id);
  return act('tw','siege|'+w.id,'🏯 Conquer '+esc(twCN(w.foe))+' compound',(b?esc(b):esc(p.label)+' · win to capture all '+gwTiles(w.foe)+' tiles · 1 war action')+' · their wall '+wlWall(w)+'/3',!!b)+act('tw','hqmap|'+w.id,'🗺️ Locate the enemy headquarters',esc(twTN(id)));
};
TW_ACTX.hqmap=function(p){var w=twWar(p[1]);if(w)gwOpen(twSeat(w.foe));};
// Canvas overlay: drawn in screen coordinates to keep the markers readable while zooming.
var _terPaint=gwPaint;
gwPaint=function(ctx,dpr,W,H,s,ox,oy,now,mode){
  var r=_terPaint.apply(this,arguments);if(mode!=='anim'||!S||!gwWS())return r;
  ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);var z=s/(GWV.fit||1),sites=terSites();
  GWV.hqHits=[];sites.sort(function(a,b){return a.kind==='hq'?1:-1;});
  sites.forEach(function(a){var t=GW.byId[a.id],x=t.cx*s+ox,y=t.cy*s+oy-(a.kind==='hq'?12:7);if(x<-30||x>W+30||y<-30||y>H+30)return;
    var hq=a.kind==='hq',rr=hq?11:7,rel=gwRel(a.owner);ctx.lineWidth=1.5;ctx.strokeStyle=hq?'#f7d780':'#ffb3a5';ctx.fillStyle=rel==='Own'||rel==='Ally'||rel==='Vassal'?'#305641':rel==='War'||rel==='Feud'?'#742321':'#28251f';
    ctx.beginPath();if(hq)ctx.arc(x,y,rr,0,Math.PI*2);else{ctx.moveTo(x,y-rr);ctx.lineTo(x+rr,y);ctx.lineTo(x,y+rr);ctx.lineTo(x-rr,y);ctx.closePath();}ctx.fill();ctx.stroke();
    if(hq){ctx.fillStyle='#fff0c3';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='700 9px sans-serif';ctx.fillText('HQ',x,y);}
    if(hq&&z>=3.2){ctx.textAlign='center';ctx.textBaseline='bottom';ctx.font='700 10px sans-serif';ctx.strokeStyle='#17120d';ctx.lineWidth=3;ctx.strokeText(twCN(a.owner),x,y-rr-2);ctx.fillStyle='#fff1d2';ctx.fillText(twCN(a.owner),x,y-rr-2);}
    GWV.hqHits.push({id:a.id,x:x,y:y,r:rr+5});
  });ctx.restore();return r;
};
var _terTap=gwTap;
gwTap=function(x,y){if(S&&gwWS()){var best=null,d=Infinity;(GWV.hqHits||[]).forEach(function(a){var d2=Math.pow(a.x-x,2)+Math.pow(a.y-y,2);if(d2<=a.r*a.r&&d2<d){best=a.id;d=d2;}});if(best){GWV.sel=best;gwSheet();GWV.dirty=1;var t=GW.byId[best];if(t.cy*GWV.s+GWV.oy>GWV.ch*0.38)gwAnimTo(Math.max(GWV.s,GWV.fit*2.2),t.cx,t.cy,300);return;}}
  return _terTap.apply(this,arguments);
};
// Replace generic garrison copy and expose the one-click siege or war declaration on the bottom sheet.
var _terSheet=gwSheet;
gwSheet=function(){
  var r=_terSheet.apply(this,arguments);if(HEADLESS||!S||!gwWS()||!GWV.sel)return r;
  var el=document.getElementById('gw-sheet'),p=terProfile(GWV.sel);if(!el||!p)return r;
  var title=el.querySelector&&el.querySelector('.gw-hd b');if(title&&p.kind==='hq')title.textContent=twCN(p.owner)+' compound · '+twTN(p.id);
  var rows=el.querySelectorAll('.gw-row');Array.prototype.forEach.call(rows,function(row){var c=row.children;if(c&&c.length>=2&&c[0].textContent==='Garrison')c[1].textContent=p.label+(p.rank?' ('+p.rank+' rank)':'');});
  var raid=el.querySelector('[data-ga="raid"]'),acts=el.querySelector('.gw-acts');
  if(raid){var sm=raid.querySelector('small');if(sm&&p.kind!=='hq'&&!raid.disabled)sm.textContent=p.label+' · win claims this tile';}
  if(p.kind==='hq'&&acts){
    var why=terSiegeReason(p.id),b=document.createElement('button');b.className='red';b.style.gridColumn='1 / -1';b.disabled=!!why;
    b.innerHTML=(twAt(p.owner)?'🏯 Siege clan headquarters':'🏯 Declare war & siege HQ')+'<small>'+esc(why||('Win to claim '+gwTiles(p.owner)+' remaining tiles · 1 war action'))+'</small>';b.onclick=function(){terSiege(p.id);};
    if(raid)raid.replaceWith(b);else acts.appendChild(b);
  }else if(p.kind==='strategic'&&title)title.textContent='◆ '+twTN(p.id)+' · Strategic site';
  return r;
};
function terHQList(){
  var el=document.getElementById('gw-sheet');if(!el)return;
  var list=terSites().filter(function(x){return x.kind==='hq';}).sort(function(a,b){return a.label.localeCompare(b.label);});
  el.innerHTML='<div class="gw-grab"></div><div class="gw-hd"><div><b>Clan headquarters</b><small>🏯 Select a clan to locate its compound</small></div><button class="gw-b gw-x" id="gw-sx">✕</button></div><div class="gw-acts">'+list.map(function(a){return '<button data-hq-focus="'+esc(a.id)+'">🏯 '+esc(a.label)+'<small>'+gwTiles(a.owner)+' tiles · '+esc(gwRel(a.owner))+'</small></button>';}).join('')+'</div>';
  el.classList.add('on');document.getElementById('gw-sx').onclick=function(){GWV.sel=null;gwSheet();GWV.dirty=1;};
  Array.prototype.forEach.call(el.querySelectorAll('[data-hq-focus]'),function(b){b.onclick=function(){gwOpen(b.getAttribute('data-hq-focus'));};});
}
var _terOpen=gwOpen;
gwOpen=function(){
  var r=_terOpen.apply(this,arguments);if(HEADLESS||!S)return r;
  var top=document.querySelector('.gw-top');if(top){var b=document.getElementById('gw-hq');if(!b){b=document.createElement('button');b.id='gw-hq';b.className='gw-b';b.textContent='🏯';b.title='Clan headquarters';b.setAttribute('aria-label','List clan headquarters');top.appendChild(b);b.onclick=terHQList;}b.style.display=gwWS()?'':'none';}
  var zl=document.getElementById('gw-zl');if(zl&&zl.parentNode){var leg=document.getElementById('gw-hq-legend');if(!leg){leg=document.createElement('span');leg.id='gw-hq-legend';leg.textContent=' · HQ / ◆ strategic';zl.parentNode.appendChild(leg);}leg.style.display=gwWS()?'':'none';}
  return r;
};
GW_API.open=gwOpen;GW_API.headquarters=terSites;GW_API.defender=terProfile;GW_API.siege=terSiege;
TW_API.seat=twSeat;TW_API.siege=twSiege;TW_API.siegeWhy=twSiegeWhy;TW_API.fall=twFall;TW_API.champ=twChamp;TW_API.defSiege=twDefSiege;
window.TERRITORY={sites:terSites,profile:terProfile,defender:terDefender,defeated:terDefeated,siegeReason:terSiegeReason,siege:terSiege};
