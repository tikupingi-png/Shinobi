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

/* v0.5.168 — persistent clan campaign orders and postwar border settlements. */
function campAuthority(){return !!(S&&S.alive&&(twRole()==='head'||twRole()==='cmd'));}
function campOrders(w){return w.deployment||(w.deployment={squads:0,ph:[],report:[]});}
function campCapacity(){khFac();var k=khEnsure();return Math.max(1,Math.min(30,Math.floor((k.mem||60)/12),Math.floor((k.power||40)/10)+Math.max(0,+k.army||0)));}
function campFree(w){return Math.max(0,campCapacity()-twS().wars.reduce(function(n,x){return n+(x!==w&&!x.end?campOrders(x).squads:0);},0));}
function campRoster(w){return typeof fieldRoster==='function'?fieldRoster(S.village).filter(function(p){return !twS().wars.some(function(x){return x!==w&&!x.end&&campOrders(x).ph.indexOf(p.id)>=0;});}):[];}
function campSet(wid,count){var w=twWar(wid);if(!campAuthority()||!w||w.end)return false;campOrders(w).squads=clamp(Math.round(count),0,campFree(w));save();return true;}
function campPick(wid,id){var w=twWar(wid);if(!campAuthority()||!w||w.end)return false;var d=campOrders(w),i=d.ph.indexOf(id);if(i>=0)d.ph.splice(i,1);else if(d.ph.length<3&&campRoster(w).some(function(p){return p.id===id;}))d.ph.push(id);else return false;save();return true;}
function campMenu(wid){
  var w=twWar(wid);if(!w||!campAuthority())return;var d=campOrders(w),L=campRoster(w);
  var choices=[{text:'Add one squad ('+d.squads+'/'+campFree(w)+')',fn:function(){campSet(wid,d.squads+1);campMenu(wid);}},{text:'Withdraw one squad',fn:function(){campSet(wid,d.squads-1);campMenu(wid);}}];
  L.slice(0,20).forEach(function(p){choices.push({text:(d.ph.indexOf(p.id)>=0?'✓ Recall ':'Assign ')+p.name+' · '+p.tier,fn:function(){campPick(wid,p.id);campMenu(wid);}});});
  choices.push({text:'Done'});queueModal({title:'Campaign orders · '+twCN(w.foe),text:d.squads+' squads assigned. Choose up to three available commanders. They advance on adjacent enemy districts when you age up; no personal fight required.',choices:choices});
}
function campAdvance(w){
  if(!w||w.end||!S.alive||!twWS())return false;
  var d=campOrders(w);if(!d.squads||d.y===curYear())return false;d.y=curYear();
  var roster=campRoster(w),ph=roster.filter(function(p){return d.ph.indexOf(p.id)>=0;});
  var actual=Math.min(d.squads,campFree(w));if(!actual)return false;
  var power=actual*1.6+ph.reduce(function(n,p){return n+(p.tier==='S'?7:p.tier==='A'?4:2);},0);
  var battle=gwBuild().tiles.filter(function(t){return gwOwner(t.id)===w.foe&&terKind(t.id)!=='hq'&&terReachHQ(t.id);});
  battle.sort(function(a,b){return gwGarrison(a.id)-gwGarrison(b.id);});var wins=0;
  for(var i=0;i<Math.min(3,Math.floor(power/5));i++){
    var t=battle[i];if(!t||gwOwner(t.id)!==w.foe)continue;
    var def=terProfile(t.id),guard=gwGarrison(t.id)*1.6;
    if(def.rank==='S'&&!ph.some(function(p){return p.tier==='S';}))continue;
    if(power<guard)continue;
    if(R()<clamp(0.55+(power-guard)/40,0.55,0.92)){
      if(def.canonId)terDefeated(t.id,{territoryCanon:def.canonId,territorySite:t.id,tier:'S'});
      twTake(w,t.id,'delegated campaign');wins++;power-=guard*0.4;
      twLog(w,'Your deployed squads'+(ph.length?' under '+ph[0].name:'')+' secured '+twTN(t.id)+'.','good');
    }else{w.mor=clamp(w.mor-3,0,100);twLog(w,'Your deployed squads were stopped at '+twTN(t.id)+'.');}
  }
  d.report.push({y:curYear(),tiles:wins});if(d.report.length>8)d.report.shift();save();return wins;
}
var campYearBase=twYear;
twYear=function(){if(S&&S.alive&&twWS())twS().wars.slice().forEach(campAdvance);return campYearBase.apply(this,arguments);};
TW_API.year=twYear;TW_ACTX.campaign=function(p){campMenu(p[1]);};
// Track actual contested border transfers for a reversible and auditable settlement.
var campFlipBase=gwFlip;
gwFlip=function(id,to,why){
  var from=gwOwner(id),r=campFlipBase.apply(this,arguments);
  if(S&&twWS()&&S.tw&&from!==to){(S.tw.wars||[]).forEach(function(w){
    if(w.end||!((from===twMine()&&to===w.foe)||(to===twMine()&&from===w.foe)))return;
    w.occupied=w.occupied||{};if(!w.occupied[id])w.occupied[id]={before:from};w.occupied[id].after=to;
  });}return r;
};
function campSettlements(){var s=twS();return s.settlements||(s.settlements=[]);}
var campEndBase=twEnd;
twEnd=function(w,res,champ){
  if(!w||w.end||!twWS()||w.compoundSettlement)return campEndBase.apply(this,arguments);
  var s=campSettlements(),border=((res==='won'?w.ct:w.co)||[]).concat(res==='won'?(w.land||[]):[]),occ=w.occupied||{};
  var pending={id:w.id,foe:w.foe,name:w.n,y:curYear(),res:res,mom:w.mom,occupied:occ,candidates:border.slice(),state:'pending'};
  s.push(pending);if(s.length>24)s.shift();
  // Do not hand over additional districts simply because the war has ended.
  // Existing changes remain provisional until the treaty is signed.
  w.ct=[];w.co=[];w.land=[];
  var v=campEndBase.apply(this,arguments);
  if(gwRel(pending.foe)!=='Vassal')twGwSet(pending.foe,'Truce');
  twLog(null,'The ceasefire is in effect; the border settlement with '+twCN(w.foe)+' awaits signatures.');save();return v;
};
var campFallBase=twFall;twFall=function(w,k,how){if(w)w.compoundSettlement=true;return campFallBase.apply(this,arguments);};TW_API.fall=twFall;
function campTreaty(id,term,tile){
  var p=campSettlements().filter(function(x){return x.id===id;})[0];
  if(!p||p.state!=='pending'||twRole()!=='head'||twAt(p.foe))return false;
  if(term==='restore'){
    Object.keys(p.occupied).forEach(function(k){var o=p.occupied[k];if(gwOwner(k)===o.after&&o.before!==o.after&&terKind(k)!=='hq')gwFlip(k,o.before,'treaty');});
  }else if(term==='demand'){
    if(p.res!=='won'||p.attempt===curYear()||p.candidates.indexOf(tile)<0||gwOwner(tile)!==p.foe||terKind(tile)==='hq'||!terReachHQ(tile))return false;
    p.attempt=curYear();if(R()>clamp(0.45+(p.mom-50)/100,0.2,0.9)){twLog(null,'Your proposed border was rejected; the ceasefire continues.');save();return false;}gwFlip(tile,twMine(),'signed treaty');
  }else if(term==='concede'){
    if(p.res!=='lost'||p.candidates.indexOf(tile)<0||gwOwner(tile)!==twMine()||terKind(tile)==='hq'||!gwBuild().byId[tile].nb.some(function(n){return gwOwner(n)===p.foe;}))return false;
    gwFlip(tile,p.foe,'signed treaty');
  }else if(term!=='recognize')return false;
  p.state='signed';p.term=term;p.signed=curYear();twLog(null,'Border treaty signed with '+twCN(p.foe)+'.','good');save();return true;
}
function campTreatyMenu(id){var p=campSettlements().filter(function(x){return x.id===id;})[0];if(!p||p.state!=='pending'||twRole()!=='head')return;
  var choices=[{text:'Recognize current borders',fn:function(){campTreaty(id,'recognize');}},{text:'Propose mutual restoration of pre-war borders',fn:function(){campTreaty(id,'restore');}}];
  if(p.res==='won')p.candidates.filter(function(k){return gwOwner(k)===p.foe&&terKind(k)!=='hq'&&terReachHQ(k);}).slice(0,5).forEach(function(k){choices.push({text:'Demand '+twTN(k)+' in the treaty',fn:function(){campTreaty(id,'demand',k);}});});
  if(p.res==='lost')p.candidates.filter(function(k){return gwOwner(k)===twMine()&&terKind(k)!=='hq'&&gwBuild().byId[k].nb.some(function(n){return gwOwner(n)===p.foe;});}).slice(0,5).forEach(function(k){choices.push({text:'Offer '+twTN(k)+' as a concession',fn:function(){campTreaty(id,'concede',k);}});});
  choices.push({text:'Decide later'});queueModal({title:'Border negotiations · '+twCN(p.foe),text:'War ended in year '+p.y+'. Review territorial concessions while the ceasefire is in place.',choices:choices});
}
TW_ACTX.treaty=function(p){campTreatyMenu(p[1]);};
function campBorderCandidates(){
  return gwBuild().tiles.filter(function(t){var o=gwOwner(t.id);return o!==twMine()&&o!=='ruin'&&!twAt(o)&&gwRel(o)!=='War'&&terKind(t.id)==='tile'&&terReachHQ(t.id);});
}
function campBorderOffer(id){
  if(twRole()!=='head'||!campBorderCandidates().some(function(t){return t.id===id;}))return false;
  var g=gwEnsure(),owner=gwOwner(id),cost=4000+gwGarrison(id)*1500;
  if(g.ap<=0||S.ryo<cost||g.dip[owner]===curYear())return false;
  g.ap--;g.dip[owner]=curYear();
  if(R()<clamp(0.45+(gwRel(owner)==='Ally'?0.25:0)+(gwTiles(twMine())-gwTiles(owner))*0.025,0.1,0.85)){S.ryo-=cost;gwFlip(id,twMine(),'border purchase');twLog(null,'A negotiated border agreement transferred '+twTN(id)+' to your clan for '+fmt(cost)+' ryō.','good');}else twLog(null,twCN(owner)+' rejected your border offer.');
  save();return true;
}
function campBorderMenu(){
  if(twRole()!=='head')return;var L=campBorderCandidates().slice(0,15);
  queueModal({title:'Peaceful border negotiations',text:'Offer payment for an adjacent district. Headquarters are never for sale. One offer per clan each year.',choices:L.map(function(t){return {text:twTN(t.id)+' · '+twCN(gwOwner(t.id))+' · '+fmt(4000+gwGarrison(t.id)*1500)+' ryō',fn:function(){campBorderOffer(t.id);}};}).concat([{text:'Close'}])});
}
TW_ACTX.border=function(){campBorderMenu();};
var campHTMLBase=twHTML;twHTML=function(){var h=campHTMLBase.apply(this,arguments);
  if(campAuthority())twS().wars.forEach(function(w){var d=campOrders(w);h+='<div class="card"><b>'+esc(w.n)+'</b>'+act('tw','campaign|'+w.id,'Campaign orders',d.squads+' squads · '+d.ph.length+' named commanders · '+campFree(w)+' squad capacity')+'</div>';});
  if(twRole()==='head'){h+='<div class="card"><b>Border diplomacy</b>'+act('tw','border','Negotiate a border district','Purchase adjacent land without declaring war');campSettlements().filter(function(p){return p.state==='pending';}).forEach(function(p){h+=act('tw','treaty|'+p.id,'Sign peace with the '+esc(twCN(p.foe)),'War ended year '+p.y);});h+='</div>';}
  return h;
};
TW_API.end=twEnd;TW_API.html=twHTML;
window.CAMPAIGN={orders:campOrders,set:campSet,pick:campPick,advance:campAdvance,capacity:campCapacity,settlements:campSettlements,treaty:campTreaty,borderOffer:campBorderOffer};
