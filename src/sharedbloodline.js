/* v0.5.167 — Uzumaki hereditary arts. Canon-inspired powers, original RPG advancement. */
var UZU_BLOOD_CHAIN='kg_adamantine_chains',UZU_BLOOD_HEAL='kg_heal_bite';
(function(){
  var c=CLAN.clan_uzumaki,stages=function(names){return names.map(function(n,i){return {name:n,th:[0,20,40,65,85][i],fx:['Unlocks the next tier of this bloodline.']};});};
  D.kgs[UZU_BLOOD_CHAIN]={name:'Adamantine Chakra Chains',type:'kekkei_genkai',cls:'canon-inspired-game-classification',clans:[c.id],desc:'An inherited aptitude for manifesting and controlling sealing chains. Shindai treats the clan art as a bloodline.',stages:stages(['Manifestation','Binding','Fortification','Adamantine','Mastery'])};
  D.kgs[UZU_BLOOD_HEAL]={name:'Healing Bite',type:'kekkei_genkai',cls:'canon-inspired-game-classification',clans:[c.id],desc:'Rare restorative chakra, inspired by Karin. Shindai treats it as an inherited ability.',stages:stages(['Awakening','Recovery','Restoration','Vital Surge','Mastery'])};
  c.kg=(c.kg||[]).concat([UZU_BLOOD_CHAIN,UZU_BLOOD_HEAL]);
  c.awakening=(c.awakening||[]).concat([{kg_id:UZU_BLOOD_CHAIN,chance_lifetime:0.99,chance_per_trigger:0.35,rarity_tier:'common',conditions:['Uzumaki ancestry']},{kg_id:UZU_BLOOD_HEAL,chance_lifetime:0.15,chance_per_trigger:0.35,rarity_tier:'rare',conditions:['Rare Uzumaki inheritance']}]);
  c.branches.adamantine='Adamantine Chakra Chains';c.branches.heal_bite='Healing Bite';
  function node(k,branch,id,tid,name,rank,stage,pre,cost,fx,cat,desc){
    var old=c.nodes.filter(function(n){return n.id===id;})[0];
    if(!old){old={id:id,name:name,type:'technique',rank:rank,technique_ids:[tid]};c.nodes.push(old);}
    old.branch=branch;old.requirements={kekkei_genkai:[k],bloodStage:stage};old.requires=pre?[pre]:[];
    if(!D.techs[tid])D.techs[tid]={n:name,r:rank,t:'kekkei_genkai',c:cost,cd:rank==='S'?4:rank==='A'?3:1,e:fx,p:0,g:cat,cl:'simulator-original',o:0,d:desc};
    if(typeof CLAN_TECH!=='undefined')CLAN_TECH[tid]=c.id;
    return id;
  }
  var p=null;
  p=node(UZU_BLOOD_CHAIN,'adamantine','st_uzu_chain_manifest','tq_uzu_chain_manifest','Chain Manifestation','D',0,p,12,[{k:'t',s:'bound',c:0.35,t:1}],'deb','Manifest a small binding chain.');
  p=node(UZU_BLOOD_CHAIN,'adamantine','st_uzu_chain_guard','tq_uzu_chain_guard','Chain Guard','C',1,p,28,[{k:'s',v:180,t:2}],'def','Create a protective ring of chakra chains.');
  p=node(UZU_BLOOD_CHAIN,'adamantine','st_uzu_chain_bind','tq_uzu_chain_bind','Chakra Chain Restraint','B',2,p,65,[{k:'t',s:'bound',c:0.65,t:2}],'deb','Restrain a resisting opponent.');
  p=node(UZU_BLOOD_CHAIN,'adamantine','st_uzumaki_chakra_chains','tq_uzumaki_chakra_chains','Adamantine Sealing Chains','A',3,p,140,[],'deb','The established Uzumaki sealing technique.');
  node(UZU_BLOOD_CHAIN,'adamantine','st_uzu_chain_barrier','tq_uzu_chain_barrier','Adamantine Fortress','S',4,p,260,[{k:'s',v:900,t:3},{k:'t',s:'bound',c:0.75,t:3}],'def','A powerful protective and restraining barrier.');
  p=node(UZU_BLOOD_HEAL,'heal_bite','st_uzu_heal_spark','tq_uzu_heal_spark','Restorative Chakra','D',0,null,15,[{k:'h',v:8}],'hea','Begin to channel restorative chakra.');
  p=node(UZU_BLOOD_HEAL,'heal_bite','st_uzu_heal_control','tq_uzu_heal_control','Restorative Control','C',1,p,30,[{k:'h',v:15}],'hea','Recover with controlled chakra expenditure.');
  p=node(UZU_BLOOD_HEAL,'heal_bite','st_tr_uzumaki_uzumaki_healing_bite','tq_tr_uzumaki_uzumaki_healing_bite','Uzumaki Healing Bite','B',2,p,60,[],'hea','The established healing technique.');
  p=node(UZU_BLOOD_HEAL,'heal_bite','st_uzu_heal_deep','tq_uzu_heal_deep','Vital Restoration','A',3,p,125,[{k:'h',v:40}],'hea','Restore a substantial portion of health.');
  node(UZU_BLOOD_HEAL,'heal_bite','st_uzu_heal_master','tq_uzu_heal_master','Life Chakra Mastery','S',4,p,245,[{k:'h',v:65}],'hea','A high-cost restorative chakra technique.');
  // The reserve is hereditary, not a selectable combat action.
  var rn=c.nodes.filter(function(n){return n.id==='st_tr_uzumaki_uzumaki_chakra_reserves';})[0];
  if(rn){rn.type='passive';rn.branch='passive';rn.technique_ids=[];rn.effects=[{kind:'text',text:'Inherited chakra reserves are always active; no combat action is needed.'}];}
  var rt=D.techs.tq_tr_uzumaki_uzumaki_chakra_reserves;if(rt){rt.g='passive';rt.e=[];}
  // Existing named canon users receive the corresponding gameplay classification.
  ['char_kushina_uzumaki','char_karin_uzumaki'].forEach(function(id){var x=CHAR[id];if(!x)return;x.kg=x.kg||[];if(x.kg.indexOf(UZU_BLOOD_CHAIN)<0)x.kg.push(UZU_BLOOD_CHAIN);if(/karin/.test(id)&&x.kg.indexOf(UZU_BLOOD_HEAL)<0)x.kg.push(UZU_BLOOD_HEAL);});
})();
KGB[UZU_BLOOD_CHAIN]={};KGB[UZU_BLOOD_HEAL]={};
var uzuBirthInProgress=false,uzuBirthBase=newLife;
newLife=function(){uzuBirthInProgress=true;try{return uzuBirthBase.apply(this,arguments);}finally{uzuBirthInProgress=false;}};
var uzuRollBase=rollDestinyFor;
rollDestinyFor=function(b,e){var out=uzuRollBase.apply(this,arguments),p=Number(b&&b.clan_uzumaki)||0;if(p>=60&&!(e&&e.clan_uzumaki===false))out[UZU_BLOOD_CHAIN]={per:0.35,cond:[]};return out;};
KG_REQ[UZU_BLOOD_CHAIN]=function(){return !!(S.destiny&&S.destiny[UZU_BLOOD_CHAIN]);};
KG_REQ[UZU_BLOOD_HEAL]=function(){return !!(S.destiny&&S.destiny[UZU_BLOOD_HEAL]);};
function uzuMigrate(){
  if(!S||S.uzuBloodV)return;
  S.uzuBloodV=1;S.kg=S.kg||{};S.destiny=S.destiny||{};
  var p=Number(S.blood&&S.blood.clan_uzumaki)||((S.clan==='clan_uzumaki')?60:0);
  // New births already rolled their destiny. Only migrate pre-existing lives.
  if(p>=20&&!uzuBirthInProgress){
    if(p>=60||R()<p/100)S.destiny[UZU_BLOOD_CHAIN]=S.destiny[UZU_BLOOD_CHAIN]||{per:0.35,cond:[]};
    if(!S.destiny[UZU_BLOOD_HEAL]&&R()<0.15*p/100)S.destiny[UZU_BLOOD_HEAL]={per:0.35,cond:[]};
  }
  // Existing learned jutsu are never removed; grandfather the necessary art/stages.
  function grandfather(id,kg,n,pr){if(!S.learned||!S.learned[id])return;var m=[0,20,40,65,85][n],v=S.kg[kg]||{stage:0,mastery:0};v.stage=Math.max(v.stage,n);v.mastery=Math.max(v.mastery,m);S.kg[kg]=v;pr.forEach(function(k){S.learned[k]=1;});}
  grandfather('st_uzumaki_chakra_chains',UZU_BLOOD_CHAIN,3,['st_uzu_chain_manifest','st_uzu_chain_guard','st_uzu_chain_bind']);
  grandfather('st_tr_uzumaki_uzumaki_healing_bite',UZU_BLOOD_HEAL,2,['st_uzu_heal_spark','st_uzu_heal_control']);
  save();
}
var uzuRender=render;render=function(){uzuMigrate();return uzuRender.apply(this,arguments);};
var uzuYear=yearlyAwakening;yearlyAwakening=function(){uzuMigrate();return uzuYear.apply(this,arguments);};
function uzuStageBlock(n){var r=n&&n.requirements||{},k=(r.kekkei_genkai||[])[0];if(r.bloodStage==null||!k||!hasKG(k))return null;if(kgStage(k)<r.bloodStage)return D.kgs[k].name+' stage '+(r.bloodStage+1);return null;}
var uzuNB=nodeBlock;nodeBlock=function(n){return uzuNB.apply(this,arguments)||uzuStageBlock(n);};
var uzuTB=tqBlock;tqBlock=function(n){return uzuTB.apply(this,arguments)||uzuStageBlock(n);};
var uzuRows=reqRows;reqRows=function(n){var rows=uzuRows.apply(this,arguments),r=n.requirements||{};if(r.bloodStage!=null){var k=(r.kekkei_genkai||[])[0];rows.push({ok:hasKG(k)&&kgStage(k)>=r.bloodStage,t:D.kgs[k].name+' stage '+(r.bloodStage+1)});}return rows;};
// Canon-inspired balance values, not official numeric lore. Mixed heritage uses its
// strongest inherited contribution instead of stacking several multipliers.
function uzuCapacity(s,cl){var b=s&&s.blood||{},u=b.clan_uzumaki||(cl==='clan_uzumaki'?100:0),se=b.clan_senju||(cl==='clan_senju'?100:0);if(cl==='clan_uzumaki')u=Math.max(100,u);if(cl==='clan_senju')se=Math.max(100,se);return 1+Math.max(Math.min(100,u)/100,0.5*Math.min(100,se)/100);}
function uzuApplyCapacity(f,m){if(m<=1)return f;f.maxch=Math.round(f.maxch*m);f.ch=Math.round(f.ch*m);return f;}
var uzuPF=playerFighter;playerFighter=function(){uzuMigrate();return uzuApplyCapacity(uzuPF.apply(this,arguments),uzuCapacity(S,S.clan));};
var uzuEF=enemyFighter;enemyFighter=function(e){var f=uzuEF.apply(this,arguments),c=CHAR[e.cid]||{},cl=e.wsClan||e.clan||c.clan;return uzuApplyCapacity(f,uzuCapacity(null,cl));};
combatAPI.playerFighter=playerFighter;combatAPI.enemyFighter=enemyFighter;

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
