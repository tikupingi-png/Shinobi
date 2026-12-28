/* One world across generations. Keep combat and personal postings local to each life. */
var SUCCESSION=(function(){
  var previous=continueAs,card=childCard,can=chCan;
  chCan=function(id){
    var c=can(id);
    if(c.ok&&!WLEDGER.actorStatus(Growth.key(chKid(id)),S,curYear()).available)
      return {ok:false,why:'This child is unavailable.'};
    return c.ok&&(S.crisis?.active||S.ep?.cur||S.en?.cur||S.jin?.bk?.cur)?{ok:false,why:'Finish the current event before retiring.'}:c;
  };
  ChildSwitch.can=chCan;
  function lessons(){
    return Object.keys(D.techs).filter(LEGACY_NOTES.teachable).filter(function(t){
      return S.learned[TC_TECH[t]?.n?.id]||S.learned[tcCopyId(t)];
    }).sort(function(a,b){return 'SABCD'.indexOf(D.techs[a].r)-'SABCD'.indexOf(D.techs[b].r);}).slice(0,5);
  }
  continueAs=function(id){
    var p=S,k=chKid(id);if(!k||!k.alive||!WLEDGER.actorStatus(Growth.key(k),S,curYear()).available)return false;
    const heirId=Growth.key(k),parentId=p.canonId||p.growthId||p.myNode;
    const relatives=new Map((p.kids||[]).concat(p.partner||[]).filter(f=>f.node).map(f=>[f.node,f]));
    var book=lessons(),state={},retiring=!!chLiving;
    ['world','wmap','gw','wt','wars','ws'].forEach(function(key){
      if(p[key]!=null)state[key]=JSON.parse(JSON.stringify(p[key]));
    });
    if(state.wt)delete state.wt.post;
    var r=previous.apply(this,arguments);
    if(!r||S===p)return r;
    Object.assign(S,state);
    S.growthId=heirId;
    // Carry the same earned levels shown in the former child’s ally profile.
    S.level=Math.max(S.level,Math.min(44,(k.lv||1)+Growth.read(heirId).levels));
    for(const f of S.family){
      const source=relatives.get(f.node);
      const actor=f.id==='f_p1'?parentId:source&&(source.charId||source.cid||source.pid||source.growthId||source.id);
      if(actor&&!f.charId)f.growthId=actor;
      if(f.sib&&source){
        // A child is now the heir's sibling. Keep their own talents and progress,
        // but calculate their relationship with the heir separately.
        for(const field of ['pers','prodigy','pot','nature','clan','lv','rank','defected','growthId','talents','jutsu'])
          if(source[field]!=null)f[field]=JSON.parse(JSON.stringify(source[field]));
      }
    }
    // Preserve public history and current absences without giving the heir
    // someone else's private memories, promise obligations or relationship.
    const ledger=WLEDGER.ensure(S),old=p.ledger||{};
    ledger.wounds=Object.assign({},JSON.parse(JSON.stringify(old.wounds||{})),ledger.wounds);
    ledger.status=Object.assign({},JSON.parse(JSON.stringify(old.status||{})),ledger.status);
    if(old.events?.length){
      const prior=JSON.parse(JSON.stringify(old.events));
      let seq=old.seq||0;
      for(const row of ledger.events){row.seq=++seq;row.id='ev_'+seq;}
      ledger.events=prior.concat(ledger.events).slice(-2000);
      ledger.seq=seq;
    }
    S.legacyDrill={name:p.name,stats:['stamina','speed','chakra_control'].map(function(s){return [s,clamp(Math.round((p.stats[s]||0)/15),2,7)];})};
    if(book.length){
      var notes=S.legacyNotes||(S.legacyNotes={shelf:{},work:{}});
      notes.shelf['generation_'+p.gen]={t:p.name+'’s field manual',by:p.name,how:'family heirloom',pages:book,y:curYear()};
      log('📓 Study '+p.name+'’s field manual in Skills → Notes.','good');
    }
    var parent=S.family.find(function(f){return f.id==='f_p1';});
    if(parent){parent.alive=retiring;parent.rel=k.rel??parent.rel;parent.retired=retiring;}
    if(typeof GWV!=='undefined'){GWV.recolor=true;GWV.dirty=2;}
    save();if(!HEADLESS)render();return r;
  };
  famAPI.continueAs=continueAs;
  // The public API was created before the final succession wrappers loaded.
  window.ShinobiLife.continueAs=function(){return continueAs.apply(this,arguments);};
  function drill(i){
    var d=S.legacyDrill,pair=d?.stats[i];if(!pair||d.choice||S.age<6||!S.alive||S.crisis?.active||S.stats[pair[0]]>=100||!useTrain())return false;
    d.choice=pair[0];S.stats[d.choice]=Math.min(100,S.stats[d.choice]+pair[1]);
    var f=S.family.find(function(f){return f.id==='f_p1'&&f.alive;});
    if(f)f.rel=Math.min(100,(f.rel||0)+6);
    log((f?'You train beside '+f.name:'You follow the drills in '+d.name+'’s handwriting')+'. Your '+d.choice.replace('_',' ')+' improves.','good');
    save();if(!HEADLESS)render();return true;
  }
  childCard=function(){
    var h=card().replace('Next generation','Retire &amp; choose an heir').replaceAll('Switch to ','Retire as '+esc(S.name)+' · Play as '),d=S.legacyDrill;
    if(!d||d.choice||!S.alive||S.age<6)return h;
    return '<h3>Family training</h3><div class="card">Choose one of '+esc(d.name)+'’s drills · 1 training point'+d.stats.map(function(pair,i){
      return '<button class="btn" data-heir-drill="'+i+'" '+(S.stats[pair[0]]>=100||trainLeft()<1?'disabled':'')+'>'+['Endurance run','Footwork','Leaf balancing'][i]+' · +'+Math.min(100-S.stats[pair[0]],pair[1])+' '+pair[0].replace('_',' ')+'</button>';
    }).join('')+'</div>'+h;
  };
  window.childCard=ChildSwitch.card=childCard;
  if(!HEADLESS)document.addEventListener('click',function(e){var b=e.target.closest('[data-heir-drill]');if(b)drill(+b.dataset.heirDrill);});
  return {drill:drill,lessons:lessons};
})();
(function(){
 var advance=ageUp;
 ageUp=function(){
   var p=S,y=curYear(),r=advance.apply(this,arguments);
   if(S!==p||!S.alive||curYear()===y)return r;
   // One automatic year of practice, separate from a joint training session.
   S.family.forEach(function(f){
     if(f.sib&&f.alive&&f.age>=6&&(Growth.read(f).year===curYear()||
       (f.age===6&&WLEDGER.actorStatus(Growth.key(f)).available)))
       f.familyPractice=Math.min(10,(f.familyPractice||0)+1);
   });
   save();return r;
 };
})();
