// The crisis owns the interruption and the saved duel. Rebuild callbacks from
// fightNow on reload, retaining the exact combatants, cooldowns and timing.
var NineCombat=(function(){
  function pending(){
    const a=CRISIS.active();
    return a?.id==='kyuubi' && a.pend && ['chamber','hunt','subdue'].includes(a.pend.r) ? a.pend : null;
  }
  function checkpoint(c,p){
    const {spec,manualCast,...state}=c;
    // Technique paths contain a cycle through their steps. Keep the identity only.
    p.battle=JSON.parse(JSON.stringify(state,(k,v)=>k==='path'&&v?.steps?{id:v.id,clan:v.clan}:v));
    save();
  }
  const create=newCombat,act=doAction,hit=dealDamage,advance=step,auto=autoResolve,display=showCombat;
  // A fixed anonymous opponent keeps the masked man's identity secret and
  // prevents the ordinary enemy generator assigning him a rookie variant.
  const health=cbEnemyHP;
  cbEnemyHP=function(en,e){return en?.nightMask?4200:health.apply(this,arguments);};
  newCombat=function(spec){
    const p=pending();
    if(p?.r==='subdue'){
      // Use the physical beast, not a random S-rank human from stEnemy.
      if(!p.fox){
        p.fox=bjBeastFoe('kurama');
        p.fox.lv=95;
        p.fox.techs=['tq_bijuu_bomb'];
        p.fox.hpX*=Math.max(.4,CRISIS.active().m.fox/100);
      }
      spec.enemy={...p.fox};
    }
    if(p&&p.r!=='subdue'){
      spec.enemy={nightMask:true,name:'The masked man',tier:'S',lv:64,base:70,techs:['tq_uchiha_great_fireball'],kg:[]};
    }
    const c=create.apply(this,arguments);
    if(!p)return c;
    if(p.battle){
      const state=JSON.parse(JSON.stringify(p.battle));
      // Keep live eye mastery functions and the replay recorder.
      state.p.eyes=c.p.eyes;
      for(const key of ['log','full']){
        c[key].splice(0,c[key].length,...state[key]);
        delete state[key];
      }
      Object.assign(c,state);
    }else{
      c.night={mask:p.r!=='subdue',specialist:CRISIS.skill('space')||(!S.blind&&(!!eyeSight(c.p)||CRISIS.skill('sense')))};
      checkpoint(c,p);
    }
    return c;
  };
  // Each attack requires a solid hand. Guarding through his approach buys
  // a guaranteed opening on the next beat, even without a dōjutsu.
  function cue(c){
    if(!c.night?.mask)return '';
    const read=c.night.specialist||CRISIS.active()?.f.maskRead;
    if(!read)return 'Rain falls through his sleeve. Watch his hand as he reaches for you.';
    if(c.turn%2)return 'Solid · His fingers close around the chain. Strike now before he slips away.';
    return 'Phasing · Your strike will pass through. Guard or gather chakra. He’ll be solid next turn.';
  }
  doAction=function(c,f,o,id){
    if(!c.night?.mask||f!==c.p||c.turn%2===0)return act.apply(this,arguments);
    if(FIGHT_END[id.slice(2)]){
      const move=f.moves.find(m=>m.id===id);
      if(move){f.ch-=move.cost;f.cds[id]=move.cd;}
      c.log.push('🌀 Your seal passes through his coat and burns out.');
      return;
    }
    const phase=o.phase;
    o.phase=1;
    try{return act.apply(this,arguments);}finally{o.phase=phase||0;}
  };
  dealDamage=function(c,f,o,power,scale,sure){
    if(!c.night?.mask||f!==c.p||o!==c.e)return hit.apply(this,arguments);
    if(c.turn%2){o.phasedHit=true;return {dmg:0,dodged:true,phased:true};}
    return hit.call(this,c,f,o,power,scale,true);
  };
  step=function(c,id){
    const p=c.night&&pending();
    if(!p||c.over)return advance.apply(this,arguments);
    if(p.alert)return c;
    const result=advance.apply(this,arguments);
    if(c.over)return result;
    const X=CRISIS.ctx();
    if(c.night.mask&&!X.f.maskRead){
      X.f.maskRead=1;
      c.log.push('🌀 The chain goes taut. He has to become solid to grab you.');
    }
    if(c.turn===1&&p.r!=='chamber'&&!X.f.rescue&&!X.f.shelterSaved&&!X.f.shelterLost)p.alert=true;
    checkpoint(c,p);
    return result;
  };
  // Auto-battle must also stop for the player's decision.
  autoResolve=function(c){
    const p=c.night&&pending();
    if(!p||p.r==='chamber'||CRISIS.active().f.rescue||CRISIS.active().f.shelterSaved||CRISIS.active().f.shelterLost)return auto.apply(this,arguments);
    if(!c.over&&!p.alert)step(c,c.night.mask?'guard':aiPick(c,c.p,c.e,true));
    return c;
  };
  function answer(c,kind,id){
    const p=pending(),X=CRISIS.ctx();
    if(!c.night||c.over||!p?.alert||X.f.rescue)return false;
    if(kind==='send'){if(!NineDefense.rescue(X,id))return false;}
    else if(kind==='withdraw')NineDefense.withdraw(X);
    else if(kind==='delay')NineDefense.delay(X);
    else return false;
    delete p.alert;
    if(kind==='withdraw')finish(c,'flee');
    else{
      checkpoint(c,p);
      if(S.autoCombat)autoResolve(c);
    }
    return true;
  }
  function alertCard(X){
    const allies=NineDefense.available(X);
    let html='<h3>Three knocks from below</h3><div class="card">A runner skids to a stop. “The shelter stairs came down. I heard a child knocking through the floor. Her family’s still down there.”</div>'+
      '<button class="btn pri" data-aid="withdraw">Leave the fight and dig them out</button>';
    html+='<h4>Send an ally · 60 power needed</h4>';
    for(const a of allies)html+='<button class="btn" data-aid="send" data-ally="'+esc(a.id)+'">'+esc(a.name)+' · '+a.power+' power'+(a.front==='hunt'?' · leaves the rooftops':a.front==='wall'?' · leaves the wall':' · already nearby')+'</button>';
    if(!allies.length)html+='<p>No one can break away.</p>';
    return html+'<button class="btn" data-aid="delay">Finish the fight first · risk losing the family</button><div class="muted">Requires victory and 65% defences. Now '+Math.round(X.m.defence)+'%.</div>';
  }
  showCombat=function(c){
    const p=!c.over&&c.night&&pending();
    if(p?.alert&&!HEADLESS){
      const box=$('mbox');
      box.innerHTML=alertCard(CRISIS.ctx());
      $('modal').classList.add('on');
      box.scrollTop=0;
      box.querySelectorAll('[data-aid]').forEach(b=>b.onclick=function(){
        answer(c,b.getAttribute('data-aid'),b.getAttribute('data-ally'));
        showCombat(c);
      });
      return;
    }
    const result=display.apply(this,arguments);
    if(p&&c.night.mask&&!HEADLESS)$('mbox').querySelector('.cb-bars')?.insertAdjacentHTML('afterend','<div class="cb-warn">'+cue(c)+'</div>');
    return result;
  };
  Object.assign(combatAPI,{newCombat,step,autoResolve,doAction});
  return {cue,answer,alertCard};
})();
