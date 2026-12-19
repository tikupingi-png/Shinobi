/* Expanded minor clans are registered after world-map/WS modules, before boot.
   Preserve old compound seats and captured tiles. New clans start with a small
   territory near their region's seed. No invented S-rank combatants. */
(function(){
  var ids=window.CLAN_EXPANSION_IDS||[],extra={},fresh=false,heads={};
  if(!ids.length||typeof GW_CL==='undefined'||typeof WS_CL==='undefined')return;
  ids.forEach(function(id){
    var c=CLAN[id],m=c.map,k=m.owner,v=c.villages[0].id;
    if(GW_CL[k])GW_CL[k].id=id; // reuse four existing named map groups
    else{extra[k]={n:c.name,g:m.glyph,c:m.color,tr:'normal',id:id,nat:m.nat,s:m.seed,w:2,h:c.name+' clan elders'};}
    WS_VIL[id]=v;
    if(WS_CL[id])return; // preserve the established Hagoromo leader
    var e='char_exp_ws_'+k,headName='Elder '+c.name;
    // Keep simulator-original heads out of D.chars / canon character selection.
    CHAR[e]={id:e,name:headName,clan:id,village:v,sex:'m',gen:'Warring States',role:'Simulator-original clan elder',tier:'B',cls:'simulator-original',ws:1,traits:['diplomatic'],kg:[],hooks:{greeting:'Welcome to our family compound.'},rels:[],bio:'Original clan elder created for Shindai.',techs:[]};
    TL[e]=[-85,10];heads[e]=1;
    WS_CL[id]=[c.name,v,m.glyph,'normal',[[e,-99]],[e]];
  });
  // Build base geography with its original factions, then assign each new
  // family a previously unmarked tile close to its seed. Keep all old seats,
  // landmarks, geometry and tile IDs exactly intact.
  var base=gwClans;
  function allocate(){
    var locked={};Object.keys(GW.seat||{}).forEach(function(k){locked[GW.seat[k]]=1;});
    Object.keys(extra).forEach(function(k){
      if(GW.seat[k])return;
      var c=extra[k],best=null,dist=Infinity;
      GW.tiles.forEach(function(t){
        if(t.nat!==c.nat||locked[t.id]||t.lm||!t.dc)return;
        var dx=t.cx-c.s[0]*GW_K,dy=t.cy-c.s[1]*GW_K,d=dx*dx+dy*dy;
        if(d<dist){dist=d;best=t;}
      });
      if(best){best.expOld=best.dc;best.dc=k;GW.seat[k]=best.id;locked[best.id]=1;}
    });
  }
  gwClans=function(){
    // The previous allocation calculation never sees the new minor groups.
    Object.keys(extra).forEach(function(k){delete GW_CL[k];});
    try{base.apply(this,arguments);}finally{Object.keys(extra).forEach(function(k){GW_CL[k]=extra[k];});}
    allocate();
  };
  Object.keys(extra).forEach(function(k){GW_CL[k]=extra[k];});
  if(GW)allocate();
  // Existing player's original native holdings and explicitly conquered tiles
  // are not taken away by the expansion during migration.
  var ensure=gwEnsure;
  gwEnsure=function(){
    var g=ensure.apply(this,arguments);
    if(!g||g.expMapV===1)return g;
    g.expMapV=1;
    if(!fresh){
      var mine=gwMine(),map=gwBuild();
      map.tiles.forEach(function(t){if(t.expOld===mine&&!Object.prototype.hasOwnProperty.call(g.own,t.id))g.own[t.id]=mine;});
    }
    return g;
  };
  if(window.GW_API)GW_API.ensure=gwEnsure;
  var nl=newLife;
  newLife=function(){fresh=true;try{
    var out=nl.apply(this,arguments);
    if(S){if(!S.gw)S.gw={};S.gw.expMapV=1;save();}
    return out;
  }finally{fresh=false;}};
  var oldFoe=wsFoe;
  wsFoe=function(cl,young){
    var roster=WS_CL[cl]&&WS_CL[cl][5],isOriginal=roster&&roster.some(function(e){return heads[e];});
    if(isOriginal){var en=stEnemy(cname(cl)+' shinobi',null,young?'C':'B');en.wsClan=cl;return en;}
    return oldFoe.apply(this,arguments);
  };
})();
