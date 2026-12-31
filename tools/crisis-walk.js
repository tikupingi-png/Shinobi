// Shared by the event checks: random lives with random deeds. Nothing breaks, nobody absent speaks, every scene can be left, nobody blames the player.
const assert=require('assert/strict');
module.exports=function(C,W,ev,state){let S,walks=0;
function WALK(id,life,clans,villages,n,also){
  const D=C.defs[id],Y=D.year;assert(D,'the definition can be read');
  const bad=/undefined|NaN|\[object|function ?\(|\*\w/;let seed=7;const rnd=k=>(seed=(seed*16807)%2147483647)%k;// one node for each kind of technique a scene may ask for
  const skills=ev("(function(){var o={},s=S,k0=S.learned;['seal','medic','earth'].forEach(function(k){D.clans.forEach(function(c){clanNodes(c.id).forEach(function(n){if(o[k])return;S.learned={};S.learned[n.id]=1;if(CRISIS.skill(k))o[k]=n.id;});});});S.learned=k0;return o;})()");
  for(const k of ['seal','medic','earth'])assert(skills[k],'a node teaches '+k);
  const seen=Object.assign({},also),ends={};
  const all=[];D.routes.filter(r=>!r.own /* what a stranger comes for: smoke-crisis-reasons.js plays every choice of those */).forEach(r=>r.stages.forEach(s=>s.ch.forEach(c=>all.push(r.id+'/'+c.id))));
  assert.equal(new Set(all).size,all.length,'every choice of a route has its own name');
  // Random clan lives cannot reach parent-specific choices. Play each as that child.
  for(const r of D.routes.filter(r=>r.family)){
    const pair=r.id.slice(5);
    for(const c of r.stages[0].ch){
      ev(`(()=>{const k=${JSON.stringify(pair)},p=CCHILD.PAIRS[k],by=p.by[0];
        window.ShinobiLife.newLife({name:'Aki',sex:'f',cc:k,by,clan:p.clan,village:p.village});
        S.age=${Y}-by;S.rank='jonin';S.level=65;stS();p4ensure(S);WLEDGER.ensure(S);
        CCHILD.mark(${JSON.stringify(c.id==='alley'?'alleys':c.id)});})()`);
      assert(C.start(id));assert(C.choose(r.id,c.id).ok,r.id+'/'+c.id);
      seen[r.id+'/'+c.id]=1;
    }
  }
  const left=()=>all.filter(k=>!seen[k]);
  const ranks=['student','genin','chunin','jonin','anbu','kage'];
  for(let i=0;i<n*4&&(i<n||left().length);i++){
    const rank=ranks[rnd(ranks.length)],by=rank==='student'?Y-6-rnd(5):Y-14-rnd(40);
    if(villages[0]==='suna'&&rank==='student')continue;
    S=life({clan:clans[rnd(clans.length)],village:villages[0],by,rank,level:5+rnd(70),anbu:rank==='anbu'});
    for(const k in skills)if(rnd(3)===0)S.learned[skills[k]]=1;
    const cast=D.actors.filter(a=>!a.sim).map(a=>a.id); // somebody without a record can't go missing
    if(rnd(3)===0&&cast.length){const x=cast[rnd(cast.length)];if(W.actorStatus(x).available)W.setStatus(x,['missing','captive','injured'][rnd(3)],{until:90});}
    if(rnd(4)===0&&cast.length)S.npc[cast[rnd(cast.length)]]={met:1,rel:60,mt:2};
    if(!C.start(id))continue;walks++;let guard=0;
    while(C.active()&&guard++<120){
      assert(!bad.test(C.html().replace(/<[^>]*>/g,' ')),'panel: '+(C.html().replace(/<[^>]*>/g,' ').match(bad)||[]));
      for(const q of C.routes().filter(x=>x.st==='open')){const sc=C.scene(q.id);assert(sc.text&&!bad.test(sc.text),q.id+': '+sc.text);
        assert(!sc.who||sc.who==='char_obito_uchiha'||W.actorStatus(sc.who).available,q.id+': '+sc.who+' cannot be here');assert(C.choices(q.id).some(c=>c.ok),id+'/'+q.id+' always leaves one choice: '+sc.text.slice(0,60));}
      const open=C.routes().filter(x=>x.st==='open');if(!open.length||rnd(6)===0){C.wait();continue;}
      const q=open[rnd(open.length)],ch=C.choices(q.id).filter(c=>c.ok),c=ch[rnd(ch.length)];const o=C.choose(q.id,c.id,rnd(2)?'win':'lose');
      assert(o.ok,o.reason);if(!o.moved){assert(o.text&&!bad.test(o.text),q.id+'/'+c.id+': '+o.text);seen[q.id+'/'+c.id]=1;}}
    const p=C.past(id);assert(p,'settled');ends[p.end]=1;assert(!bad.test(p.text.join(' ')),p.text.join(' '));
    for(const x of cast){const dd=W.getDeath(x);if(dd&&dd.source==='crisis')assert.notEqual(dd.killer,'player',x);}
    assert(!Object.values(S.npc).some(q=>q&&q.killedByPlayer));}
  return {never:left(),ends:Object.keys(ends)};}
  return {WALK,count:()=>walks};};
