/* Keep playable clan expansion independent from the original territorial map. */
(function(){
  var ids=window.CLAN_EXPANSION_IDS||[],extra={},heads={};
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
  // Formerly the expansion assigned each minor clan a one-tile state. Keep
  // the base geography intact; compute old seats only for save migration.
  function oldSeats(map){
    var locked={},seats={}; Object.keys(map.seat||{}).forEach(function(k){locked[map.seat[k]]=1;});
    Object.keys(extra).forEach(function(k){
      var c=extra[k],best=null,dist=Infinity;
      map.tiles.forEach(function(t){
        if(t.nat!==c.nat||locked[t.id]||t.lm||!t.dc)return;
        var dx=t.cx-c.s[0]*GW_K,dy=t.cy-c.s[1]*GW_K,d=dx*dx+dy*dy;
        if(d<dist){dist=d;best=t;}
      });
      if(best){seats[k]=best.id;locked[best.id]=1;}
    }); return seats;
  }
  function selectedExtra(){return S&&Object.keys(extra).filter(function(k){return extra[k].id===S.clan;})[0];}
  var originalClan=gwClan;
  gwClan=function(k){
    if(k==='_me'&&selectedExtra()&&!(S.oc&&S.oc.n))return extra[selectedExtra()];
    if(extra[k])return extra[k]; // historical entries remain readable, not map factions
    return originalClan(k);
  };
  var oldCid=twCid;
  twCid=function(k){if(k==='_me'&&selectedExtra())return S.clan;return oldCid.apply(this,arguments);};
  var ensure=gwEnsure;
  gwEnsure=function(){
    var g=ensure.apply(this,arguments);
    if(!g||g.expMapV===2)return g;
    var selected=selectedExtra(),map=gwBuild(),previous=g.expMapV===1;
    g.expMapV=2;
    Object.keys(g.own).forEach(function(id){
      var owner=g.own[id];
      if(extra[owner]){if(owner===selected)g.own[id]='_me';else delete g.own[id];}
    });
    // Preserve a selected minor clan's home only, rather than inventing other
    // independent factions. Never replace an explicitly captured tile.
    if(selected&&curYear()<0){
      var home=oldSeats(map)[selected];
      if(home&&!Object.prototype.hasOwnProperty.call(g.own,home))g.own[home]='_me';
    }
    if(previous&&S.tw){
      // A discontinued map faction cannot keep an active territorial war.
      var s=S.tw;s.past=s.past||[];
      s.wars=(s.wars||[]).filter(function(w){
        if(extra[w.foe]){s.past.push({n:w.n,foe:w.foe,y0:w.y0,y1:curYear(),res:'peace',tk:w.tk,ls:w.ls,dt:w.dt||null});return false;}
        w.fal=(w.fal||[]).filter(function(k){return !extra[k];});w.al=(w.al||[]).filter(function(k){return !extra[k];});return true;
      });
      s.offers=(s.offers||[]).filter(function(w){return !extra[w.foe];});
    }
    return g;
  };
  if(window.GW_API)GW_API.ensure=gwEnsure;
  var oldFoe=wsFoe;
  wsFoe=function(cl,young){
    var roster=WS_CL[cl]&&WS_CL[cl][5],isOriginal=roster&&roster.some(function(e){return heads[e];});
    if(isOriginal){var en=stEnemy(cname(cl)+' shinobi',null,young?'C':'B');en.wsClan=cl;return en;}
    return oldFoe.apply(this,arguments);
  };
})();

// New-life and random clan pools. Keep CLAN indexed for saved lives and historical actors.
(function(){
  var roster='uchiha senju namikaze sabaku hyuga uzumaki otsutsuki nara akimichi yamanaka aburame inuzuka sarutobi kaguya hozuki yuki terumi'.split(' ').map(function(k){return 'clan_'+k;});
  D.clans=D.clans.filter(function(c){return c.id==='clanless'||roster.indexOf(c.id)>=0;});
})();
