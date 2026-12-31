/* ---------- Batch D: "Switch to child" while alive (child.js) ----------
   Inlined into game.js by the bundler (CHILD placeholder), so it shares S, log, queueModal, continueAs, kidClans, syncTree, ...
   Plays on as one of your living children while YOU stay alive as an NPC relative (still ageing, can die via the normal NPC logic).
   Reuses continueAs() for the inheritance (half ryo, quarter rep, half clan and village standing, bloodline, traits, siblings, tree, generation+1).
   State it owns (optional; ensure() migrates old saves): S.past = [{name,gen,clan,village,age,year,rank,level,kg,mk,missions,rep,kids,node,living}], S.switches = count.
   Eligibility (CH_MIN_AGE): you are alive; the child is in S.kids (so you are the parent), is alive, and is age 6+ (Academy age). */
var CH_MIN_AGE=6;
function chEnsure(s){s=s||S;if(!s)return s;if(!Array.isArray(s.past))s.past=[];s.switches=+s.switches||0;if(!Array.isArray(s.kids))s.kids=[];return s;}
function chKid(id){return (S&&S.kids||[]).filter(function(k){return k.id===id;})[0]||null;}
function chCan(id){
  chEnsure();if(!S||!S.alive)return {ok:false,why:'You are no longer alive.'};var k=chKid(id);
  if(!k)return {ok:false,why:'Not your child.'};if(!k.alive)return {ok:false,why:k.name+' has died.'};
  if(k.age<CH_MIN_AGE)return {ok:false,why:'Too young (age '+k.age+'; needs '+CH_MIN_AGE+'+, Academy age).'};
  return {ok:true,why:''};
}
function chClans(k){return kidClans(k);}
function chSpec(id,only){ // the confirm modal spec: {title,text,choices}
  var c=chCan(id);if(!c.ok)return null;var k=chKid(id),cl=chClans(k),kage=S.rank==='kage';
  var txt='You will play on as '+k.name+' (age '+k.age+'). You, '+S.name+' (age '+S.age+', '+rankTitle()+'), stay in the family as a living relative: you keep ageing and can still die later.\n\n'+
    'Carried over: half your ryō ('+fmt(Math.floor(S.ryo/2))+'), a quarter of your reputation, half your clan and village standing, the bloodline and traits, and the memory of your life.\n'+
    'Left behind: your rank, level, jutsu and posts.'+(kage?'\nYou step down as '+VILLAGES[S.village].kage+' first; the council votes the next one.':'')+'\n\nThis cannot be undone.';
  var ch=cl.map(function(cid){return {text:'Switch to '+k.name+(cl.length>1?' ('+cname(cid)+')':''),fn:function(){chSwitch(id,cid);}};});
  ch.push({text:'Stay as '+S.name});
  return {title:'Play on as '+k.name+'?',tag:'Next generation',text:txt,choices:only?[ch[0]]:ch};
}
function chAsk(id){var m=chSpec(id);if(!m){var c=chCan(id);toast(c.why);return false;}queueModal(m);return true;}
function chPast(){var p={name:S.name,gen:S.gen,clan:cname(S.clan),village:vname(S.village),age:S.age,year:curYear(),rank:rankTitle(),level:S.level,
  kg:Object.keys(S.kg).map(function(x){return D.kgs[x]?D.kgs[x].name:x;}),mk:S.mk&&S.mk.u&&MKU.ab[S.mk.u.id]?MKU.ab[S.mk.u.id].n:null,missions:S.missions?S.missions.D+S.missions.C+S.missions.B+S.missions.A+S.missions.S:0,rep:Math.round(S.rep||0),kids:S.kids.length,node:S.myNode,living:true};return p;}
var chLiving=0; // set while switchTo runs, so the continueAs wrapper keeps the parent alive
function chSwitch(id,clanId){
  var c=chCan(id);if(!c.ok){return false;}
  var old=S,k=chKid(id);clanId=clanId||chClans(k)[0];
  chEnsure(old);syncTree();
  var past=chPast(),oldPast=old.past.slice(),sw=old.switches+1,oldLog=old.log.slice(),oldName=old.name,oldNode=old.myNode,oldStand=[old.villageStanding,old.clanStanding];
  var hadKage=old.rank==='kage',oldRole=sexOf(old)==='f'?'mother':'father';
  if(window.P4){ // posts/politics: mark clan-head lineage for the heir, and vacate the Kage seat through the normal step-down path
    try{P4.ensure(S);if(typeof p4mark==='function')p4mark();}catch(e){}
    if(hadKage&&P4.stepDown){var sa=window.SL_AUTO;window.SL_AUTO=true;try{P4.stepDown();}catch(e){window.__childErr=e;}if(sa===undefined)delete window.SL_AUTO;else window.SL_AUTO=sa;
      try{if(S.pol&&S.pol.seat&&!S.pol.seat.player)p4heir={v:S.village,y:curYear(),seat:S.pol.seat};}catch(e){}}
  }
  chLiving=1;var ok;try{ok=continueAs(id,clanId);}finally{chLiving=0;}
  if(!ok)return false;
  chEnsure();S.past=oldPast.concat([past]);S.switches=sw;
  var par=S.family.filter(function(f){return f.id==='f_p1';})[0];if(par){par.alive=true;par.switched=1;par.past=1;}
  S.trauma=0;S.flags.legacy=1;if(S.tree[oldNode]){S.tree[oldNode].alive=true;S.tree[oldNode].retired=true;}   // nobody died: no bereavement trauma (continueAs assumes the parent died)
  if(window.P4){P4.ensure(S);S.villageStanding=clamp(Math.round((S.villageStanding+(+oldStand[0]||S.villageStanding))/2),0,100);if(S.clan!=='clanless')S.clanStanding=clamp(Math.round((S.clanStanding+(+oldStand[1]||S.clanStanding))/2),0,100);}
  // memory: one summary line plus up to three milestones from the parent's own story
  log('🧠 Memory: your '+oldRole+' '+oldName+' is still alive ('+past.rank+', level '+past.level+', age '+past.age+', '+past.clan+'). '+past.missions+' missions, '+past.kids+' children'+(past.kg.length?', '+past.kg.join(' + '):'')+(past.mk?', Mangekyō '+past.mk:'')+'. You grew up in the shadow of that life.','info');
  var ms=oldLog.filter(function(e){return e&&(e.c==='kg'||/promot|became|married|voted|Kage|ANBU|awaken/i.test(String(e.t)));}).slice(-3);
  ms.forEach(function(e){log('📖 '+oldName+' (age '+e.a+'): '+String(e.t).replace(/^[^\w“"']+/,''),'info');});
  syncTree();save();if(!HEADLESS)render();
  return true;
}
/* continueAs wrapper: (1) the parent stays alive when switching while alive, (2) the tree "you" marker follows the new player, (3) the other parent shown is the child's real other parent */
(function(){
  var ca=continueAs;
  continueAs=function(kidId,clanId){
    var old=S,oldNode=old&&old.myNode,k=old&&old.kids?old.kids.filter(function(x){return x.id===kidId;})[0]:null,oldPartner=old&&old.partner;
    var r=ca(kidId,clanId);if(!r||!S||S===old)return r;
    try{var t=S.tree;if(t){Object.keys(t).forEach(function(id){if(t[id].self)delete t[id].self;});if(t[S.myNode])t[S.myNode].self=true;}
      if(chLiving){var f=S.family.filter(function(x){return x.id==='f_p1';})[0];if(f)f.alive=true;}
      var f2=S.family.filter(function(x){return x.id==='f_p2';})[0];
      if(f2&&k&&k.from&&f2.name!==k.from[1]){ // the current partner is not this child's parent: use the other parent recorded in the tree
        var kn=S.tree[S.myNode],pn=kn&&kn.parents.map(function(id){return S.tree[id];}).filter(function(n){return n&&n.id!==oldNode&&n.name===k.from[1];})[0];
        S.family=S.family.filter(function(x){return x.id!=='f_p2';});
        if(pn){var sx=sexOf(old)==='f'?'m':'f';S.family.push({id:'f_p2',name:pn.name,sex:sx,role:sx==='f'?'Mother':'Father',age:pn.age,alive:pn.alive!==false,rel:ri(40,80),node:pn.id});}}
      syncTree();}catch(e){}
    return r;
  };
})();
/* ---------- UI: a small card in the Ninja tab (one-line hook) ---------- */
function childCard(){
  if(!S||!S.alive)return '';chEnsure();var h='',kids=S.kids.filter(function(k){return k.alive;});
  if(!kids.length&&!S.past.length)return '';
  h+='<h3>👨‍👧 Next generation</h3><div class="card">';
  if(kids.length)h+='<div class="muted" style="margin-bottom:6px">Play on as one of your children (age '+CH_MIN_AGE+'+). You stay in the family as a living relative.</div>';
  kids.forEach(function(k){var c=chCan(k.id);
    h+=c.ok?'<button class="btn" style="min-height:44px" data-child="ask" data-g="'+esc(k.id)+'"><span>👶 Switch to '+esc(k.name)+'<small>'+PN(k).sym+' age '+k.age+' · '+esc(chClans(k).map(cname).join(' / '))+'</small></span></button>'
      :'<div class="muted" style="margin:4px 0">'+esc(k.name)+' · age '+k.age+' — '+esc(c.why)+'</div>';});
  S.past.slice(-3).forEach(function(p){var n=S.tree&&S.tree[p.node],al=!n||n.alive!==false;h+='<div class="muted" style="margin-top:6px">🧠 '+esc(p.name)+' (gen '+p.gen+', '+esc(p.rank)+', Lv '+p.level+') · '+(al?'still living':'† passed away')+'</div>';});
  return h+'</div>';
}
window.childCard=childCard;
if(!HEADLESS&&typeof document!=='undefined'&&document.addEventListener){
  document.addEventListener('click',function(e){var t=e.target&&e.target.closest?e.target.closest('[data-child]'):null;if(!t||!S)return;if(t.getAttribute('data-child')==='ask')chAsk(t.getAttribute('data-g'));});
}
window.ChildSwitch={can:chCan,spec:chSpec,ask:chAsk,switchTo:chSwitch,card:childCard,ensure:chEnsure,MIN_AGE:CH_MIN_AGE};
