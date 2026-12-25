/* Translate the strategic regions onto the detailed tile map. Cache only geometry. */
var FRONTIERS=(function(){
 var original=gwDisp,previous=ageUp,regions={},tiles={};
 WR.forEach(function(r){if(r[3]!=='none')(regions[r[3]]||(regions[r[3]]=[])).push(r);});
 function region(id,v){
   var rows=regions[v];if(!rows)return;
   if(rows.length===1)return rows[0][0];
   if(!tiles[v]){
     var map=gwBuild(),group=map.tiles.filter(function(t){return gwNatV(t.nat)===v;}),out=tiles[v]={};
     function scale(list,get){
       var nums=list.map(get),lo=Math.min.apply(null,nums),hi=Math.max.apply(null,nums);
       return function(o){return hi===lo ? .5 :(get(o)-lo)/(hi-lo);};
     }
     var tx=scale(group,t=>t.cx),ty=scale(group,t=>t.cy),rx=scale(rows,r=>r[6][0]),ry=scale(rows,r=>r[6][1]);
     group.forEach(function(t){
       var best=Infinity;
       rows.forEach(function(r){
         var d=(tx(t)-rx(r))**2+(ty(t)-ry(r))**2;
         if(d<best){best=d;out[t.id]=r[0];}
       });
     });
     if(map.cap[v])out[map.cap[v]]=WT_CAPR[v];
   }
   return tiles[v][id];
 }
 gwDisp=function(id){
   if(!S?.world?.own||gwWS()||S.gw?.vo?.[id])return original(id);
   var key=gwVil(id);if(!key||!key.startsWith('v_'))return original(id);
   var v=key.slice(2),r=region(id,v),holder=S.world.own[r],c=S.world.conq?.[v];
   if(!holder||holder==='none'||holder===v||c&&c.how!=='annex'&&holder===c.by)return original(id);
   return 'v_'+holder;
 };
 function invalidate(){GWV.recolor=true;GWV.dirty=2;}
 var capture=wtCapture;wtCapture=function(){var r=capture.apply(this,arguments);invalidate();return r;};
 var peace=wdPeace;wdPeace=function(){var r=peace.apply(this,arguments);invalidate();return r;};
 var defense=wdDefense;wdDefense=function(v){
   var d=defense(v),squad=fieldRoster(v).sort((a,b)=>tmPL({cid:b.id,tier:b.tier})-tmPL({cid:a.id,tier:a.tier})).slice(3);
   d.troops+=squad.slice(0,8).reduce(function(n,p){return n+({S:18,A:14,B:10}[p.tier]||6);},0);
   return d;
 };
 var force=wtForceWin;
 wtForceWin=function(war){
   if(!wdIsKage())return force.apply(this,arguments);
   if(war.kind==='w')war.fronts.slice().forEach(function(v){wdSurrender(war.x,v,'land');});
   else{var m=wmEnsure(war.w);if(!m)return;Object.keys(m.s).forEach(function(v){if(!m.fd?.[v])m.s[v]=100;});wtDecideMine(war.w);}
 };
 WT.forceWin=wtForceWin;
 function talks(){
   if(!wdIsKage()||S.crisis?.active)return false;
   for(var x of S.world?.wars||[])for(var v in x.fronts){
     var f=x.fronts[v];if(!f.done&&(f.awaitingTerms||f.s>=100)){wdSurrender(x,v,'land');return true;}
   }
   var m=S.wmap,w=m&&wBase(m.war);
   if(w&&Object.keys(m.s||{}).some(v=>m.s[v]>=100&&!m.fd?.[v]&&!wtIsConq(v))){
     wtDecideMine(w);return true;
   }
   return false;
 }
 ageUp=function(){if(talks())return false;var r=previous.apply(this,arguments);invalidate();return r;};
 return {region:region,talks:talks};
})();
