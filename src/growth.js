// Earned experience follows the person across family, team and command roles.
var Growth=window.Growth=(function(){
  function key(x){return typeof x==='string'?x:x&&(x.cid||x.charId||x.pid||x.id);}
  function empty(){return {xp:0,levels:0,training:0,solo:0,missions:0};}
  function read(x){var k=key(x);return S&&S.growth&&S.growth[k]||empty();}
  function limit(k){return CHAR[k]?({D:8,C:10,B:13,A:17,S:22}[CHAR[k].tier]||12):8;}
  function power(x,base){
    var k=key(x),p=base+read(k).levels*3;
    return CHAR[k]?p:Math.min(145,p);
  }
  function earn(k,amount,y,shared,solo){
    var map=S.growth||(S.growth={}),r=map[k]||(map[k]=empty()),old=r.levels;
    if(shared)r.missions++;
    else {r.year=y;r.training++;if(solo)r.solo++;}
    r.xp+=amount;r.levels=Math.min(limit(k),Math.floor(r.xp/100));
    if(Growth.promote)Growth.promote(k,r,y);
    return r.levels-old;
  }
  function mission(team,rank,won){
    var seen={},amount=({D:20,C:32,B:50,A:75,S:100}[rank]||50);
    if(!won)amount=Math.ceil(amount/3);
    team.forEach(function(m){
      var k=key(m);
      if(!k||seen[k]||k===S.canonId||m.gen||m.dead||WLEDGER.isDead(k,curYear()))return;
      seen[k]=true;
      var up=earn(k,amount,curYear(),true,false);
      log('🥋 '+(m.name||m.n||k)+' · +'+amount+' XP'+(up?' · Level up! +3 power':''),'good');
    });
  }
  function year(){
    var y=curYear(),seen={};
    function train(x){
      var k=key(x);
      if(!k||seen[k]||k===S.canonId||x.dead||x.alive===false||read(k).year>=y)return;
      seen[k]=true;
      var p=NPCSIM.who(k),age=p?y-p.born:CHAR[k]?charAgeIn(CHAR[k],y):x.age;
      if(!(age>=7&&age<=68)||!WLEDGER.actorStatus(k,S,y).available)return;
      if(p){
        var status=NPCSIM.can(k,y);
        if(!NPCSIM.alive(k,y)||(!status.ok&&status.st!=='nin'&&status.st!=='exiled'))return;
      }
      var talent=p?p.tal:0.5;
      var solo=age>=10&&(talent>=.8||(y+k.length)%3!==0);
      var xp=12+Math.round(10*(talent||.5))+(solo?18:0);
      earn(k,xp,y,false,solo);
    }
    D.chars.forEach(train);
    NPCSIM.trainRoster(y,train);
    NPCSIM.near().forEach(train);
    (S.kids||[]).forEach(train);
    train(S.partner);
    (S.family||[]).forEach(train);
    if(S.team){train(S.team.sensei);(S.team.mates||[]).forEach(train);}
    (S.early&&S.early.school&&S.early.school.rows||[]).forEach(train);
    Object.keys(Object.assign({},S.sim&&S.sim.p,S.growth,S.ledger&&S.ledger.folk)).forEach(function(k){
      if(!seen[k]&&NPCSIM.who(k))train(k);
    });
  }
  function summary(x){
    var k=key(x),r=read(k);
    return r.xp+' XP · '+(r.levels>=limit(k)?'Peak training':(100-r.xp%100)+' XP to next level')+
      ' · '+r.missions+' together · '+r.solo+' solo missions · '+r.training+' years trained';
  }
  return {read:read,power:power,year:year,mission:mission,summary:summary};
})();
