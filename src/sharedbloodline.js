/* v0.5.152 — A legitimately awakened kekkei genkai always exposes its existing
   bloodline progression, even when the carrier's clan has no native tree for it.
   The original node/technique IDs, requirements, mastery, and save data are retained.
   Clan arts with no bloodline requirement are never granted by this bridge. */
var SHARED_BLOODLINE_INDEX={},SHARED_BLOODLINE_IDS={};
function sharedBloodlineReq(n){
  var r=n.requirements||{};
  return (r.kekkei_genkai||[]).concat(r.kg?[r.kg]:[]);
}
(function(){
  D.clans.forEach(function(c){
    (c.nodes||[]).forEach(function(n){
      var kgs=sharedBloodlineReq(n),r=n.requirements||{};
      // Mangekyo socket ownership has its own existing dedicated system.
      // Event/clan-specific arts and passives are not transferable.
      if(n.type!=='technique'||n.open||n.msAb||n.dyMut||r.clan||(r.events||[]).length||!kgs.length||kgs.some(function(k){return !D.kgs[k]||k.indexOf('mangekyo_sharingan')>=0;}))return;
      if(SHARED_BLOODLINE_IDS[n.id])return;
      SHARED_BLOODLINE_IDS[n.id]=n;
      kgs.forEach(function(k){(SHARED_BLOODLINE_INDEX[k]||(SHARED_BLOODLINE_INDEX[k]=[])).push(n);});
    });
  });
})();
var _sharedBaseClanNodes=clanNodes;
function sharedBloodlineNodes(base){
  if(!S||!S.clan||!S.kg)return [];
  base=base||_sharedBaseClanNodes(S.clan);
  var native={},known={},candidates={},ordered=[];
  // If the player has a full native clan tree for a bloodline, leave it intact.
  playerClans(S).forEach(function(cid){
    var c=CLAN[cid];(c&&c.nodes||[]).forEach(function(n){
      if(n.type==='technique')sharedBloodlineReq(n).forEach(function(k){native[k]=1;});
    });
  });
  base.forEach(function(n){known[n.id]=1;});
  Object.keys(S.kg).forEach(function(k){
    if(native[k]||!SHARED_BLOODLINE_INDEX[k])return;
    SHARED_BLOODLINE_INDEX[k].forEach(function(n){
      if(known[n.id]||candidates[n.id]||!sharedBloodlineReq(n).every(function(x){return hasKG(x);}))return;
      var cp={};Object.keys(n).forEach(function(x){cp[x]=n[x];});
      cp.branch='shared_'+k;cp.sharedKg=k;cp.open=0;
      candidates[cp.id]=cp;ordered.push(cp.id);
    });
  });
  // Only surface nodes whose entire prerequisite chain is attainable through
  // the existing or bloodline tree (or was already learned). Never grant a
  // previous clan's hidden stance, tradition or other unrelated skill.
  var changed=true;
  while(changed){
    changed=false;ordered.forEach(function(id){
      var n=candidates[id];if(!n)return;
      if((n.requires||[]).some(function(p){return !known[p]&&!candidates[p]&&!(S.learned||{})[p];})){
        delete candidates[id];changed=true;
      }
    });
  }
  return ordered.filter(function(id){return !!candidates[id];}).map(function(id){
    var n=candidates[id];OPEN_BR[n.branch]=D.kgs[n.sharedKg].name+' · Bloodline';return n;
  });
}
clanNodes=function(cid){
  var base=_sharedBaseClanNodes.apply(this,arguments);
  return S&&cid===S.clan?base.concat(sharedBloodlineNodes(base)):base;
};
var _sharedBaseFindNode=findNode;
findNode=function(id){
  var n=_sharedBaseFindNode.apply(this,arguments);
  if(n||!S||!SHARED_BLOODLINE_IDS[id])return n;
  var ns=sharedBloodlineNodes();for(var i=0;i<ns.length;i++){if(ns[i].id===id)return ns[i];}return null;
};
window.SHARED_BLOODLINE={nodes:sharedBloodlineNodes};
