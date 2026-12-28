// Temporary player wounds keep their original clock. NPC availability stays with WLEDGER.
var Scars=window.Scars=(function(){
  const wounds={
    arm:['Fractured arm','−25% taijutsu and hand-seal control'],
    leg:['Torn knee ligament','−25% speed and evasion'],
    network:['Chakra damage','−20% chakra capacity'],
    eye:['Eye trauma','Foresight and eye techniques unavailable'],
    ribs:['Cracked ribs','−12% maximum health'],
    severe:['Deep wound','−12% maximum health. No field deployment']
  };
  function type(name){
    if(/eye|vision|concussion/i.test(name))return 'eye';
    if(/arm|wrist|hand|shoulder/i.test(name))return 'arm';
    if(/leg|knee|ankle|foot/i.test(name))return 'leg';
    if(/chakra|burn/i.test(name))return 'network';
    return /deep|crush|shatter|severe/i.test(name)?'severe':'ribs';
  }
  function key(s){return s.canonId||s.growthId||s.myNode||'life_'+(s.gen||1);}
  function book(s){return WLEDGER.ensure(s).wounds;}
  function active(s,id){const r=s.ledger?.status?.[id];return r?.st==='injured'&&(r.until==null||r.until>=curYear(s));}
  function record(id,s,entry){
    const b=book(s), y=entry.year;
    if(b[id]?.year===y&&b[id].source===entry.why)return;
    const kinds=Object.keys(wounds);
    let seed=y;for(const c of String(id))seed=(seed*31+c.charCodeAt(0))|0;
    const k=kinds[Math.abs(seed)%kinds.length];
    b[id]={...b[id],kind:k,source:entry.why,year:y,
      scar:b[id]?.scar||(k==='severe'?'Field scar · Year '+y:null)};
    entry.why=(entry.why?entry.why+' · ':'')+wounds[k][0];
  }
  function actor(o){
    const id=o&&Growth.key(o);
    return id&&!o.gen&&(CHAR[id]||S.npc?.[id]||NPCSIM.who(id)||/^(anb:|riv:|f_|ac_peer)/.test(id)||
      [...(S.family||[]),...(S.kids||[]),...(S.team?.mates||[]),S.team?.sensei,S.partner].some(p=>p?.id===id))?id:null;
  }
  function hurt(o,why){
    const id=actor(o);
    if(!id||id===key(S)||!WLEDGER.actorStatus(id).available)return;
    if(WLEDGER.setStatus(id,'injured',{until:curYear()+1,why})){
      const r=book(S)[id];r.name=o.n||o.name;return id;
    }
  }
  function after(c){
    if(c.spar||!S.alive||c.res!=='win'||!c.lethal)return;
    const id=hurt(c.spec.enemy,c.spec.title);
    if(id)c.summary+=' '+c.e.name+' is off duty with '+wounds[book(S)[id].kind][0].toLowerCase()+'.';
  }
  function classify(j){
    j.kind=type(j.n);
    if(j.kind==='severe'){
      const b=book(S),id=key(S);b[id]={...b[id],scar:'Field scar · Year '+curYear()};
    }
  }
  function has(k){return (S.injuries||[]).some(j=>(j.kind||type(j.n))===k);}
  function eyeBlocked(f){return f?!!f.eyeWound:!!(S&&has('eye'));}
  function apply(f,id){
    const r=S.ledger?.wounds?.[id];
    const hit=k=>f.isP?has(k):r?.kind===k&&active(S,id);
    if(hit('arm')||r?.arm){
      const scale=hit('arm')?.75:r.fitted?.95:.8;
      f.st={...f.st,taijutsu:Math.round(f.st.taijutsu*scale),chakra_control:Math.round(f.st.chakra_control*scale)};
    }
    if(hit('leg')){f.speed*=.75;f.dodge*=.75;}
    if(hit('network')){f.maxch=Math.max(1,Math.floor(f.maxch*.8));f.ch=Math.min(f.maxch,f.ch);}
    if(hit('ribs')||hit('severe')){
      f.maxhp=Math.max(1,Math.floor(f.maxhp*.88));f.start=f.hp=Math.min(f.maxhp,f.hp);
    }
    if(hit('eye')){f.eyeWound=true;f.sharingan=0;f.eyes=[];f.mku=[];}
  }
  function start(c){apply(c.p,key(S));const id=actor(c.spec.enemy);if(id)apply(c.e,id);}
  function squad(r){
    for(const m of r.matchups||[]){
      if(!m.ally||!m.enemy)continue;
      const loser=m.allyWon?m.enemy:m.ally;
      if(hurt(loser,'Squad battle'))r.lines.push(loser.n+' needs two years of rehabilitation.');
    }
  }
  function shield(r,carry){
    const o=r.downedAllies?.find(a=>actor(a)&&active(S,actor(a)));
    if(!o||book(S)[key(S)]?.arm||HEADLESS||window.SL_AUTO)return null;
    const id=actor(o),entry=S.ledger.status[id];
    return {text:'Shield '+o.n+' and keep fighting · Permanent loss of one arm (−20% taijutsu and hand-seal control). They return to duty now.',fn:function(){
      if(!S.alive||entry!==S.ledger.status[id]||WLEDGER.actorStatus(id).state!=='injured')return;
      const b=book(S),me=key(S);b[me]={...b[me],arm:true,scar:'Lost an arm protecting '+o.n+' · Year '+curYear()};
      WLEDGER.setStatus(id,null);sqAddBond(o,18,'You took the strike meant for them.');
      log(b[me].scar+'. A prosthetic is available at the hospital.','bad');
      window.Shock?.protect(o.n);save();carry();
    }};
  }
  function expert(){return hasKG('kg_vitality_release')||eyMedic()||sjHasMedical(S);}
  function recovery(){return expert()?2:1;}
  function treatment(id,fit){
    if(!S.alive)return false;
    const me=key(S),r=book(S)[id],own=me===id,cost=fit?3000:expert()?0:400;
    if(fit?(!own||!r?.arm||r.fitted):own?!S.injuries.length:(!known(id)||WLEDGER.actorStatus(id).state!=='injured'||S.ledger.status[id].lost))return false;
    if(S.ryo<cost){toast('Need '+fmt(cost)+' ryō');return false;}
    if(!useAction())return false;
    S.ryo-=cost;
    if(fit){r.fitted=true;log('A fitted arm restores most of your grip. The permanent penalty falls to 5%.','good');}
    else if(own){
      for(const j of S.injuries)j.y-=recovery();
      S.injuries=S.injuries.filter(j=>j.y>0);
      log('Rehabilitation shortens each injury by '+recovery()+' year(s).','good');
    }else{
      const a=S.ledger.status[id];a.until=(a.until??curYear())-recovery();
      if(a.until<curYear())WLEDGER.setStatus(id,null);
      log('Treated '+name(id)+'. '+(active(S,id)?'Recovery continues.':'Fit for duty.'),'good');
    }
    save();render();return true;
  }
  function known(id){
    return S.npc?.[id]?.met||S.ledger?.folk?.[id]?.met||S.team?.bonds?.[id]!=null||
      [...(S.family||[]),...(S.kids||[]),...(S.team?.mates||[]),S.partner,S.team?.sensei].some(o=>o&&[o.cid,o.id,o.growthId,o.charId].includes(id))||
      NPCSIM.who(id)?.village===S.village||CHAR[id]?.village===S.village;
  }
  function name(id){return CHAR[id]?.name||NPCSIM.who(id)?.name||S.ledger?.wounds?.[id]?.name||S.npc?.[id]?.name||id;}
  function btn(id,fit){
    const label=fit?'Fit prosthetic · 3,000 ryō · residual penalty 5%':expert()?'Medical ninjutsu · 2 years · free':'Rehabilitation · 1 year · 400 ryō';
    return '<button class="btn" style="min-height:44px" data-rehab="'+esc(id)+'" data-fit="'+(fit?1:0)+'">'+label+' · 1 action</button>';
  }
  function self(){
    const id=key(S),r=S.ledger?.wounds?.[id];
    if(!S.injuries.length&&!r?.scar)return '';
    return '<div class="card"><b>Recovery</b>'+S.injuries.map(j=>'<p>'+esc(j.n)+' · '+j.y+' yr remaining<br>'+wounds[j.kind||type(j.n)][1]+'</p>').join('')+
      (r?.scar?'<p>'+esc(r.scar)+'</p>':'')+(r?.arm?'<p>Arm loss · −'+(r.fitted?'5% with prosthetic':'20%')+' taijutsu and hand-seal control</p>':'')+
      (S.alive&&S.injuries.length?btn(id,false):'')+(S.alive&&r?.arm&&!r.fitted?btn(id,true):'')+'</div>';
  }
  function roster(deploy){
    const lines=[];
    for(const id of Object.keys(S.ledger?.wounds||{})){
      const r=S.ledger.wounds[id];
      if(id===key(S)||(!active(S,id)&&(!r.scar||deploy))||!known(id))continue;
      const status=WLEDGER.actorStatus(id).state;
      if(!['available','injured'].includes(status))continue;
      const a=S.ledger.status[id],off=status==='injured';
      lines.push('<p><b>'+esc(name(id))+'</b> · '+(off?wounds[r.kind||'ribs'][0]+' · off duty through Year '+(a.until??curYear()):'Fit for duty')+
        (r.scar?'<br>'+esc(r.scar):'')+'</p>'+(!deploy&&off&&S.alive?btn(id,false):''));
    }
    return lines.length?'<details class="card"><summary style="line-height:44px">Field hospital · '+lines.length+'</summary>'+lines.join('')+'</details>':'';
  }
  if(!HEADLESS)document.addEventListener('click',e=>{
    const b=e.target.closest?.('[data-rehab]');if(!b)return;
    treatment(b.getAttribute('data-rehab'),b.getAttribute('data-fit')==='1');
  });
  return {record,classify,eyeBlocked,start,after,squad,shield,treatment,self,roster,key,blocked:()=>has('severe')};
})();
