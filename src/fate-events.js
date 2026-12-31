/* Observe committed transitions. A load, preview copy or new heir gets its own
   baseline. Never put presentation flags in the world ledger or save file. */
(function(){
  if(HEADLESS||window.SL_AUTO)return;
  const legends=D.chars.filter(c=>c.cls==='canon'&&c.tier==='S');
  let life,previous,pending;
  function snapshot(s){
    const flags=s.ledger?.flags||{},a=s.crisis?.active;
    return {
      // At the road a stranger can still wave to the cat and go home.
      crisis:a?.id==='procession'&&a.ask?null:a?.id,
      alive:s.alive,rank:s.rank,kage:s.rank==='kage',rogue:!!s.rogue?.active,
      massacre:!!flags['massacre.occurred'],
      flat:!!flags['pain.flat']||(a?.id==='pain'&&a.f?.white!=null),
      sword:s.sw?.have,arms:new Set((s.wn?.own||[]).map(w=>w.id)),
      war:s.war?.on,world:new Set((s.world?.wars||[]).map(w=>w.id)),
      clans:new Set((s.tw?.wars||[]).map(w=>w.id)),
      dead:new Set(Object.keys(s.ledger?.deaths||{}))
    };
  }
  function timeline(s){
    const out=['Age 0 · '+s.name];
    const milestones=(s.log||[]).filter(e=>e.c==='good'&&e.a>0&&e.a<s.age);
    for(const entry of [milestones[0],milestones.at(-1)]){
      if(!entry)continue;
      const label='Age '+entry.a+' · '+entry.t.replace(/<[^>]*>/g,'').trim();
      if(!out.includes(label))out.push(label);
    }
    out.push('Age '+s.age+' · '+rankTitle()+' · Lv '+s.level);
    return out;
  }
  function changed(s,b,n){
    const show=MOMENTS.fate;
    if(!b.alive)return;
    if(!n.alive)return show(10,s.name,timeline(s));
    if(n.massacre&&!b.massacre)return show(4,'Uchiha district');
    if(n.flat&&!b.flat)return show(6,vname('village_konoha'));
    if(n.crisis&&n.crisis!==b.crisis&&CRISIS.defs[n.crisis])
      return show(11,CRISIS.defs[n.crisis].title,n.crisis);
    if(n.rogue&&!b.rogue)return show(8,vname(s.rogue.originVillage)||s.name);
    if(n.kage&&!b.kage)return show(3,VILLAGES[s.village]?.kage||s.name);
    if(n.rank==='jonin'&&RANK_IDX[b.rank]<RANK_IDX.jonin)
      return show(12,vname(s.village));
    if(n.sword&&n.sword!==b.sword&&SW_LIST[n.sword])return show(9,SW_LIST[n.sword].n);
    const weapon=s.wn?.own?.find(w=>w.g>=3&&!b.arms.has(w.id));
    if(weapon)return show(9,weapon.n);
    const war=s.world?.wars?.find(w=>!b.world.has(w.id));
    if(war){
      const sides=[war.side||s.village,Object.keys(war.fronts||{})[0]];
      return show(7,sides.filter(Boolean).map(id=>vname(id)).join(' · '),sides);
    }
    const clanWar=s.tw?.wars?.find(w=>!b.clans.has(w.id));
    if(clanWar)return show(7,clanWar.n);
    if(n.war&&n.war!==b.war)return show(7,n.war);
    const y=curYear();
    for(const c of legends){
      if(b.dead.has(c.id)||!n.dead.has(c.id))continue;
      const rec=s.ledger.deaths[c.id];
      if(rec.year===y&&rec.id===c.id)
        return show(5,c.name,window.ShinobiLife.portraitFor(c.id,y));
    }
  }
  // Nested saves, crisis resolution and rendering can happen in one action.
  // Read only the final outcome and give the most consequential scene priority.
  function observe(){
    if(!S||pending===S)return;
    if(life!==S){
      life=S;previous=snapshot(S);
      return;
    }
    const s=pending=S;
    queueMicrotask(()=>{
      if(pending!==s)return;
      pending=null;
      if(S!==s||life!==s)return;
      try{
        const before=previous;
        previous=snapshot(s);
        if(EYEFX.on())changed(s,before,previous);
      }catch(e){SLERR(e,'fate events');}
    });
  }
  function watch(fn){
    return function(){
      const result=fn.apply(this,arguments);
      try{observe();}catch(e){SLERR(e,'fate observer');}
      return result;
    };
  }
  save=watch(save);
  render=watch(render);
})();
