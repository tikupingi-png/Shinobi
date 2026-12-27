// Earned ranks live with experience. NPCSIM still owns appointments and the
// council still decides who succeeds an outgoing Hokage.
(function(){
  if(typeof Growth==='undefined')return;
  const IT='char_itachi_uchiha',LEAF='village_konoha';
  const jobs=r=>(r.solo||0)+(r.missions||0);
  function serves(y){
    return S.canonId!==IT && uchihaHome(IT,y)===true && canonAlive(IT,y) &&
      !spExiled(IT) && !S.ledger?.flags?.['massacre.in_hiding'];
  }
  Growth.promote=function(id,r,y){
    if(id!==IT){
      const p=NPCSIM.who(id);
      if(!p||!NPCSIM.can(id,y).ok||id===S.canonId)return;
      const age=y-p.born,rank=NPCSIM.rank(id,y),k=p.k||{};
      const post=S.sim?.post?.[p.village]?.anbu_cmdr;
      if(post?.i===id&&r.commandYear==null)r.commandYear=post.f??y;
      if(k.free||(p.canon&&!r.missions&&!(S.saved&&S.saved[id]!=null)))return;
      if(rank==='genin'&&age>=13&&jobs(r)>=3&&r.levels>=2&&!r.chuninYear)r.chuninYear=y;
      if(['chunin','spjonin'].includes(rank)&&age>=17&&jobs(r)>=8&&r.levels>=4&&!r.joninYear)r.joninYear=y;
      return;
    }
    if(y<72||!serves(y)||!WLEDGER.actorStatus(id,S,y).available)return;
    if(!r.joninYear && r.levels>=2 && jobs(r)>=3){
      r.joninYear=y;
      if(S.village===LEAF)log('🍃 Itachi Uchiha earns his Jōnin vest after '+jobs(r)+' missions.','good');
    }
    const post=S.sim?.post?.[LEAF]?.anbu_cmdr;
    if(post?.i===IT && r.joninYear && !r.commandYear)r.commandYear=Math.max(r.joninYear,post.f??y);
  };
  Growth.rank=function(id,y=curYear()){
    if(id!==IT){
      const r=Growth.read(id);
      return r.joninYear<=y?'jonin':r.chuninYear<=y?'chunin':'';
    }
    if(!serves(y))return '';
    if(S.pol?.seat?.id===id && S.village===LEAF)return 'kage';
    return Growth.read(id)?.joninYear<=y?'jonin':'';
  };
  Growth.title=function(id){
    if(id!==IT||!serves(curYear()))return '';
    const g=NPCSIM.get(id);
    return g?.title||'Leaf shinobi';
  };
  Growth.commandReady=function(id,y){
    if(id===IT)return Growth.eligible(id,'anbu_cmdr',y);
    const r=Growth.read(id);
    if(r.levels<5||jobs(r)<10)return false;
    const p=NPCSIM.who(id);
    return p&&y-p.born>=20&&NPCSIM.rank(id,y)==='jonin'&&NPCSIM.can(id,y).ok;
  };
  Growth.veteran=function(id,y){
    const r=Growth.read(id);
    return r.commandYear<y&&r.levels>=6&&jobs(r)>=12&&NPCSIM.can(id,y).ok;
  };
  Growth.eligible=function(id,post,y){
    if(id!==IT)return true;
    const r=Growth.read(id);
    if(!(r?.joninYear<y)||!serves(y)||!WLEDGER.actorStatus(id,S,y).available)return false;
    if(post==='anbu_cmdr')return y>=74&&r.levels>=4&&jobs(r)>=6;
    if(post==='kage'){
      const cmd=S.sim?.post?.[LEAF]?.anbu_cmdr;
      const since=r.commandYear??(cmd?.i===IT?cmd.f:null);
      return y>=77&&since!=null&&since<y&&r.levels>=6&&jobs(r)>=9;
    }
    return false;
  };
})();
