// Read a slot before fixTimeline can convert an undated family marker into a permanent death.
// Work on a private copy. Nothing reaches the slot until the backup and all decisions are ready.
window.FamilyRepair=(function(){
  'use strict';
  function inspect(s){
    const changes=[],questions=[];
    if(!s||s.v!==2||!CLAN[s.clan]||!Number.isFinite(s.age))return {changes,questions};
    const year=(s.by??BIRTH_DEFAULT)+s.age, ledger=s.ledger||{};
    const past=y=>Number.isFinite(y)&&y<=year;
    const kin=new Map(),rescue=new Map();
    for(const f of [...(s.family||[]),...(s.kids||[]),s.partner]){
      const id=f?.charId||f?.growthId||f?.id;
      if(!id)continue;
      if(!kin.has(id))kin.set(id,[]);
      kin.get(id).push(f);
    }
    for(const r of Object.values(ledger.savedCanon||{})){
      if(!r?.saved||r.worldLedgerState!=='alive_saved'||!past(r.year))continue;
      for(const id of r.keepAliveNpcIds||r.npcIds||[])if(CHAR[id])rescue.set(id,r.year);
    }
    for(const [id,rec] of Object.entries(s.saved||{})){
      const y=rec?.saved===true?rec.year:rec;
      if(CHAR[id]&&past(y))rescue.set(id,y);
    }
    const team=[s.team?.sensei,...(s.team?.mates||[])].filter(Boolean);
    const memberId=m=>m.charId||m.cid||m.id;
    const ids=new Set([...kin.keys(),...rescue.keys(),...team.map(memberId)]);
    for(const id of ids){
      if(!id||id===s.canonId)continue;
      const family=kin.get(id)||[], n=s.npc?.[id], r=ledger.deaths?.[id]||
        family.map(f=>ledger.deaths?.[f.id]).find(d=>d?.id===id);
      const name=CHAR[id]?.name||family[0]?.name||r?.name||id;
      const removed=family.filter(f=>f.alive===false);
      const q=s.quests?.deadActors?.[id], b=s.bb?.e?.['c:'+id];
      // A memorial can also mean "missing". Never turn one into a death on its own.
      const date=[r?.year,s.killed?.[id],s.hx?.dead?.[id],s.warring?.earlyDeaths?.[id],
        q?.year??q,b?.k==='kill'?b.y:null,n?.dead?n.deadYear:null,...removed.map(f=>f.deadYear)].find(past);
      const confirmed=date!=null||r&&r.year==null||n?.dead||s.quests?.flags?.['dead.'+id]||
        s.ledger?.flags?.['warring.dead.'+id]===true||
        removed.some(f=>f.deadCause)||b?.k==='kill'&&b.y==null;
      const conflict=family.some(f=>f.alive===true||s.tree?.[f.node]?.alive===true)||
        team.some(m=>memberId(m)===id&&!m.dead)||s.saved?.[id]!=null;
      if(confirmed&&conflict){
        changes.push({id,name,alive:false,year:date??year});
      }else if(!confirmed&&rescue.has(id)&&removed.length){
        // No date, cause, kill, quest death or ledger record supports the mark.
        questions.push({id,name,rescued:rescue.get(id),year});
      }else if(!confirmed&&rescue.has(id)&&s.saved?.[id]==null&&!removed.length){
        changes.push({id,name,alive:true,year:rescue.get(id)});
      }else if(!confirmed&&!removed.length&&family.some(f=>f.alive&&s.tree?.[f.node]?.alive===false)){
        changes.push({id,name,treeOnly:true});
      }
    }
    return {changes,questions};
  }
  function apply(s,changes){
    for(const row of changes){
      const {id,year,alive}=row;
      if(alive)(s.saved??={})[id]??=year;
      else if(!row.treeOnly){
        // Use the ordinary idempotent death path. No second grief reaction or reward.
        const cause=(s.family||[]).find(f=>f&&(f.charId||f.growthId||f.id)===id)?.deadCause||s.npc?.[id]?.deadCause||'Deceased';
        WLEDGER.recordDeath(id,{state:s,year,source:'legacy',killer:'unknown',cause,silent:true});
        if(s.saved)delete s.saved[id];
      }
      for(const f of [...(s.family||[]),...(s.kids||[]),s.partner]){
        if(!f||(f.charId||f.growthId||f.id)!==id)continue;
        if(!row.treeOnly)f.alive=alive;
        if(s.tree?.[f.node])s.tree[f.node].alive=f.alive;
      }
      if(!row.treeOnly&&!alive){
        for(const m of [s.team?.sensei,...(s.team?.mates||[])])
          if(m&&(m.charId||m.cid||m.id)===id)m.dead=1;
      }
    }
  }
  const needsReview=s=>{const r=inspect(s);return !!(r.changes.length||r.questions.length);};
  const normalBoot=boot;
  boot=function(){
    if(HEADLESS)return normalBoot();
    let raw,s,review;
    try{
      raw=localStorage.getItem(SAVE_KEY);
      s=JSON.parse(raw);
      review=inspect(s);
    }catch(_){return normalBoot();} // Leave malformed data to the existing rescue screen.
    const {changes,questions}=review;
    if(!changes.length&&!questions.length)return normalBoot();
    // Boot has not yet installed the ordinary modal queue. Closing the tab here leaves the slot untouched.
    function prompt(title,message,buttons){
      const box=$('mbox');
      box.innerHTML='<h3>'+esc(title)+'</h3><div class="mt">'+esc(message)+'</div>';
      for(const [label,fn] of buttons){
        const b=document.createElement('button');b.className='btn';b.textContent=label;b.onclick=fn;box.appendChild(b);
      }
      $('modal').classList.add('on');
    }
    function failed(){
      prompt('Your original save is unchanged','Make room for a backup or save a copy of the original file. Reload after freeing browser storage.',[
        ['Download original save',()=>{
          const a=document.createElement('a');
          a.download='shindai-slot-'+curSlot()+'.json';
          a.href=URL.createObjectURL(new Blob([raw],{type:'application/json'}));a.click();
          setTimeout(()=>URL.revokeObjectURL(a.href),1000);
        }],['Retry',()=>location.reload()]]);
    }
    function commit(){
      try{
        if(localStorage.getItem(SAVE_KEY)!==raw)return location.reload();
        backupNow(true);
        if(!backupList(curSlot()).some(b=>localStorage.getItem(b.k)===raw))return failed();
        apply(s,changes);
        localStorage.setItem(SAVE_KEY,JSON.stringify(s));
      }catch(e){if(window.SL_DEBUG)console.warn(e);return failed();}
      $('modal').classList.remove('on');
      normalBoot();
      if(!S)return;
      const lines=changes.map(c=>c.name+' · '+(c.treeOnly?'family tree updated':c.alive?'rescue preserved':'death confirmed'));
      queueModal({title:'Family records restored',text:lines.join('\n')+'\n\nYour original save is under Save slots → Automatic backups.',choices:[{text:'Continue'}]});
    }
    function next(){
      const q=questions.shift();
      if(!q)return commit();
      function decide(alive){changes.push({...q,alive,year:alive?q.rescued:q.year});next();}
      prompt('Two records disagree',q.name+' was saved in Year '+q.rescued+'. A family entry lists a death without a date or cause. What happened after the rescue?',[
        ['Survived',()=>decide(true)],['Died after the rescue',()=>decide(false)]]);
    }
    next();
  };
  return {needsReview};
})();
