// One emotional roll per resolved incident. Each source owns its consumed marker.
// A successful awakening goes through the normal art and eye socket hooks.
var Shock=window.Shock=(function(){
  const MS='kg_mangekyo_sharingan',SH='kg_sharingan';
  const base={danger:.28,protect:.60,betrayal:.48,loss:.55,comrade:.70,story:.80};
  const text={
    danger:'You barely get your feet under you before the next strike.',
    protect:'You put yourself between the blade and ',
    betrayal:'The handwriting on the order belongs to ',
    loss:'You call out once. No answer from ',
    comrade:'You turn to cover the flank. The place beside you is empty. You lost ',
    story:'You remember '
  };
  function choose(kind){
    if(!S?.alive||S.age<6)return null;
    const uchiha=(S.clan==='clan_uchiha'||S.blood?.clan_uchiha>=20)&&S.eligible?.clan_uchiha!==false;
    if(uchiha&&['loss','story','comrade'].includes(kind)&&kgStage(SH)>=3&&!S.blind&&!S.mk&&!hasKG(MS)&&
        !S.eyeTaken?.[SH]&&!hasKG('kg_eternal_mangekyo_sharingan')&&!hasKG('kg_rinnegan')&&!S.ey?.stolen)
      return [MS,kind==='loss'?MK_TRIGGER:base[kind]];
    const choices=[];
    for(const [id,d] of Object.entries(S.destiny||{})){
      if(!d||!D.kgs[id]||hasKG(id)||/mangekyo|rinne|tenseigan|gold_dust/.test(id))continue;
      if(id===SH&&(!uchiha||S.age<8||S.blind||S.mk||S.ey?.stolen||hasKG('kg_rinnegan')))continue;
      if(id==='kg_byakugan'&&(S.blind||S.ey?.stolen||hasKG('kg_tenseigan')))continue;
      if(KG_REQ[id]&&!KG_REQ[id]())continue;
      const lines=[S.clan,...Object.keys(S.blood||{})].filter(cl=>S.eligible?.[cl]!==false&&
        (cl===S.clan||S.blood[cl]>=20)&&((CLAN[cl]?.awakening||[]).some(a=>a.kg_id===id)||D.kgs[id].clans?.includes(cl)));
      if(!lines.length)continue;
      const strength=Math.max(...lines.map(cl=>S.blood?.[cl]??(cl===S.clan?100:0)));
      choices.push([id,base[kind]*(.6+.004*Math.min(100,strength))]);
    }
    return choices.sort((a,b)=>b[1]-a[1])[0];
  }
  function refresh(f,id){
    if(!f.kgs.includes(id)){
      const b=kgBonus([id],{});
      f.kgs.push(id);
      f.kgAtk+=(b.atk||0)+(id===MS ? .08 : 0);
      f.crit+=b.crit||0;f.regen+=b.regen||0;f.sand+=b.sand||0;f.dodge+=b.dodge||0;
      if(id===SH){f.sharingan=1;f.dodge+=2;}
      if(id===MS)f.eyes=MKU.eyes()||[];
    }
    window.Paths?.sync(f);
  }
  let pending=null;
  function committed(){
    // Called after the actual KG and, where relevant, both eye sockets exist.
    if(!pending)return;
    const {fight,id}=pending;
    if(fight){
      refresh(fight.p,id);
      // Custom lineages without a full-screen awakening use their own first form.
      if(!EYEFX.mine(id)&&!window.SL_KG_AWAKENINGS?.sceneKey(id)&&!window.SL_SRANK_VFX?.awakenKey(id))
        window.PathFX?.play(id,0,D.kgs[id].name+' awakened');
      fight.log.push('✨ '+S.lastShock.why+' '+D.kgs[id].name+' awakened.');
    }
    if(!HEADLESS)save();
  }
  function attempt(kind,person,owner,fight){
    if(!owner||owner.emotionRolled||!base[kind]||!S?.alive)return;
    owner.emotionRolled=true;
    const candidate=choose(kind);
    if(!candidate)return;
    const [id,chance]=candidate;
    const why=text[kind]+(kind==='danger'?'':person+'.');
    S.lastShock={year:curYear(),why,kind,id,chance,success:R()<chance};
    if(!S.lastShock.success){if(!HEADLESS)save();return;}
    pending={fight,id};
    try{if(awaken(id,why))return id;}finally{pending=null;}
  }
  function consume(name){
    for(const k of Object.keys(S.mkC||{}))if(S.mkC[k]===name)delete S.mkC[k];
  }
  function mark(X,id,loss){
    if(X.A.absent||!X.kin(id)&&X.bond(id)<(loss?40:60))return;
    // Some resolutions reaffirm a rescue already credited on a previous route.
    const seen=X.A.emotions||(X.A.emotions={}),key=(loss?'loss:':'saved:')+id;
    if(seen[key])return;
    seen[key]=true;
    if(loss)consume(X.name(id));
    if(!X.A.shock||loss)X.A.shock={name:X.name(id),loss};
  }
  function flush(A){
    const event=A.shock;
    if(!event||A.absent||A.slain||!S.alive)return;
    delete A.shock;
    const marked=event.loss&&S.mkWhy?.sure&&S.mkWhy.age===S.age;
    if(marked)S.mkWhy.sure=0;
    const id=attempt(event.loss?(marked?'story':'loss'):'protect',event.name,{});
    if(id)A.log.push({t:A.t,x:'✨ '+S.lastShock.why+' '+D.kgs[id].name+' awakened.',c:'you'});
  }
  function afterTurn(c){
    if(c.over||c.spar||!c.p.hp||c.p.hp>c.p.maxhp*.20||c.p.hp>=c.p.start)return;
    const A=S.crisis?.active;
    if(!c.lethal&&!A&&c.spec.kind!=='mission'&&!c.spec.emotionalDanger)return;
    // The pending choice survives a reload of a frozen combat.
    attempt('danger',null,A?.pend||c,c);
  }
  const before=step;
  step=function(c,act){
    const r=before.apply(this,arguments);
    if(!c.over)afterTurn(c);
    return r;
  };
  combatAPI.step=step;
  return {attempt,choose,afterTurn,committed,mark,flush,consume,protect:name=>attempt('protect',name,{}),
    fighting:()=>!!pending?.fight,fight:()=>pending?.fight||null};
})();
