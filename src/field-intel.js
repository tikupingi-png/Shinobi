// Recognition of a face is public. Knowledge of a technique needs a witness.
// Reports are delivered to exactly one dispatched squad. No name-based identity.
var FieldIntel=window.FieldIntel=(function(){
  function knownVillage(v){return v&&v!==S.village&&v!=='village_none'&&VILLAGES[v];}
  function idOf(m){
    if(!m)return null;
    const k=Growth.key(m);
    return k&&(CHAR[k]||S.npc?.[k]||String(k).startsWith('sim:'))?k:null;
  }
  function home(m,o){
    const k=idOf(m);
    return m?.v||m?.village||CHAR[k]?.village||o.v||o.enemyVillage||o.foe?.v;
  }
  function state(){
    if(!S.fieldIntel)S.fieldIntel={villages:{},witnesses:{}};
    return S.fieldIntel;
  }
  function file(v){
    const villages=state().villages;
    return villages[v]||(villages[v]={score:0,orders:0,warnings:0,dispatch:[],feats:[]});
  }
  function same(a,b){
    return a===b||!!(idOf(a)&&idOf(a)===idOf(b));
  }
  function name(m){return m.n||m.name||'the scout';}
  function key(id){
    if(id==='eye:L'||id==='eye:R')return id+':'+(S.mk?.[id.slice(-1)]?.ab||'');
    if(id==='eye:i'||id==='eye:i2')return id+':'+(S.mk?.donorSet||'');
    return id;
  }
  function knows(o,m,moveId){
    const v=home(m,o),a=idOf(m),k=key(moveId);
    if(!knownVillage(v)||!k||(a&&WLEDGER.actorStatus(a,S,curYear()).state==='dead'))return false;
    return !!(a&&S.fieldIntel?.witnesses[a]?.includes(k))||
      !!(o._brief?.[v]?.some(r=>r.id===k)&&o.them?.some(x=>same(x,m)));
  }
  function send(list,item,n){
    const i=list.findIndex(a=>a.id===item.id);
    if(i>=0)list.splice(i,1);
    list.unshift(item);
    list.length=Math.min(n,list.length);
  }
  function feat(v,members,o,r){
    // A village can verify the loss of its unit without knowing what beat it.
    if(!r.win||r.retreated||r.unopposed)return;
    const a=file(v),old=a.score;
    const leader=members.find(m=>idOf(m)&&idOf(m)===o._seats?.[v]&&!r.survivingEnemies?.some(x=>same(x,m)));
    const elite=members.length>=2&&(o.rank==='A'||o.rank==='S'||members.filter(m=>['A','S'].includes(m.tier)).length>=2);
    const points=leader?8:elite?4:members.length>1?2:1;
    const claim=leader?'Defeated '+name(leader)+' in office':elite?'Beat an elite squad':members.length>1?'Defeated a patrol':'Won a duel against '+name(members[0]);
    a.score+=points;
    a.feats.unshift({year:curYear(),claim,points});
    a.feats.length=Math.min(6,a.feats.length);
    if(old<8&&a.score>=8){
      a.orders=curYear()||true;
      const title='Scourge of '+vname(v);
      S.titles=S.titles||[];
      if(!S.titles.includes(title))S.titles.push(title);
      const msg=vname(v)+' orders patrols to flee on sight. You earned “'+title+'”.';
      log(msg,'good');bbDeed(msg,v,0);
      if(r.lines)r.lines.push(msg);
    }
  }
  function report(o,r,seen){
    if(!S?.alive||o._intelDone||o.spar||o.lethal===false)return;
    o._intelDone=true;
    const groups={};
    for(const m of o.them||[]){
      const v=home(m,o);if(knownVillage(v))(groups[v]||(groups[v]=[])).push(m);
    }
    for(const v of Object.keys(groups)){
      const team=groups[v];feat(v,team,o,r);
      for(const row of seen||[]){
        if(!row.id||['basic','guard','charge','flee'].includes(row.id))continue;
        for(const m of row.witnesses||[]){
          if(!team.some(x=>same(x,m))||r.fallen?.some(x=>same(x,m)))continue;
          const id=idOf(m),status=id?WLEDGER.actorStatus(id,S,curYear()).state:'available';
          if(status==='dead')continue;
          const k=key(row.id);
          // A survivor carried out with injuries remembers, but cannot deliver a dispatch.
          if(id){
            const who=state().witnesses;
            who[id]=[k,...(who[id]||[]).filter(a=>a!==k)].slice(0,12);
          }
          if(status!=='available'||!r.survivingEnemies?.some(x=>same(x,m)))continue;
          send(file(v).dispatch,{id:k,n:row.name||row.id,source:name(m),year:curYear()},6);
        }
      }
    }
  }
  function brief(o){
    o._brief={};o._seats={};
    for(const m of o.them||[]){
      const v=home(m,o);
      if(!knownVillage(v)||v in o._brief)continue;
      o._seats[v]=VLEAD.getActiveKage(v,curYear(),S)?.id;
      const a=S.fieldIntel?.villages[v];
      o._brief[v]=a?a.dispatch.splice(0):[];
      if(o._brief[v].length)log(vname(v)+' issued a field report on '+o._brief[v].map(x=>x.n).join(', ')+'.','info');
      if(a?.alert){o.warned=true;a.alert=false;log('A warning reached '+vname(v)+' before you. Their squad is ready.','info');}
    }
  }
  function pursuit(o,v,scout,run,next){
    const a=file(v),ally=(o.us||[]).slice().sort((x,y)=>y.pl-x.pl)[0];
    const remaining=o.them.filter(m=>!run.includes(m));
    let decided=false;
    function act(who){
      if(decided)return;decided=true;
      const sent=who==='ally',runner=sent?ally:null;
      const power=sent?runner.pl:tmMyPL();
      const p=clamp(.65+(power-(scout.pl||55))*.003+(sent?sqMemberBond(runner)*.001:0),.2,.98);
      const clear=who!=='pass'&&R()<p;
      if(sent){
        o.us=o.us.filter(m=>m!==runner);
        sqAddBond(runner,clear?3:1,'You trusted them to stop the dispatch.');
      }
      if(who==='me')S.chakra=Math.max(0,S.chakra-8);
      o.them=remaining;
      if(remaining.length)brief(o); // a warning from this encounter goes to the NEXT patrol
      if(!clear){
        a.warnings++;a.alert=true;
        log(name(scout)+' escaped. The next '+vname(v)+' patrol will have advance warning.','bad');
      }else log((sent?name(runner):'You')+' intercepted the warning before it reached '+vname(v)+'.','good');
      o.opening=who==='pass';
      if(!remaining.includes(o.foe)){o.foe=remaining[0];o.enemy=null;}
      if(remaining.length){
        return next(o);
      }
      const result={win:true,unopposed:true,scoreWin:true,duel:'none',fallen:[],hurt:[],matchups:[],survivingEnemies:[],
        downedAllies:[],wonAllies:o.us||[],lines:['The patrol withdrew. You secured the objective without a fight.'],our:1,their:0};
      log(result.lines[0],'good');
      const q=sqS();if(q)q.wins=(q.wins||0)+1;
      o.onDone?.(result);save();
    }
    const choices=[];
    if(S.chakra>=8)choices.push({text:'Pursue the scout · 8% chakra',fn:()=>act('me')});
    if(ally)choices.push({text:'Send '+name(ally)+' · they leave the field',fn:()=>act('ally')});
    choices.push({text:remaining.length?'Take the opening · act faster, let the warning through':'Finish the mission · let the warning through',fn:()=>act('pass')});
    if(HEADLESS||window.SL_AUTO){
      const pick=HEADLESS&&window.SL_SCOUT_CHOICE;
      return act(pick==='me'&&S.chakra>=8?'me':pick==='ally'&&ally?'ally':'pass');
    }
    queueModal({title:'The patrol breaks',tag:vname(v)+' · Flee on sight',text:'“Not this one.” '+name(scout)+' cuts across the slope with a dispatch. '+
      (remaining.length?'The elite stay behind to buy time. ':'The way ahead is clear. ')+'The warning carries your position. It reveals no new techniques.',choices});
  }
  function before(o,next){
    if(o._brief||o.spar||o.lethal===false)return next(o);
    const v=home(o.foe||o.them?.[0],o);
    const a=S?.fieldIntel?.villages[v];
    const hold=o.protected||o.isWar||o.defending||o.critical||['infiltration','s_elimination'].includes(o.mission?.id);
    if(a?.orders&&knownVillage(v)&&!hold){
      const fleeing=(o.them||[]).filter(m=>home(m,o)===v&&!m.protecting&&!m.defending&&!m.kage&&
        !['S','A'].includes(m.tier)&&(!idOf(m)||idOf(m)!==VLEAD.getActiveKage(v,curYear(),S)?.id));
      if(fleeing.length)return pursuit(o,v,fleeing[fleeing.length-1],fleeing,next);
    }
    brief(o);return next(o);
  }
  function panel(){
    const a=S.fieldIntel?.villages||{},keys=Object.keys(a).sort((x,y)=>a[y].score-a[x].score);
    return '<details class="card" data-field-intel><summary style="min-height:44px;align-content:center">Village intelligence · '+keys.length+' files</summary>'+
      '<p class="muted">Eight verified points earn a flee-on-sight order. A Kage defeat earns eight, elite squads four, patrols two and duels one. Only eyewitnesses and briefed squads can anticipate a technique.</p>'+
      keys.map(v=>{
        const f=a[v];
        return '<details style="overflow-wrap:anywhere"><summary style="min-height:44px;align-content:center"><b>'+esc(vname(v))+'</b> · '+
          (f.orders?'Flee on sight':f.score>=4?'Respected':f.score?'Recognized':'Sighted')+' · '+f.score+'</summary>'+
          (f.alert?'<p>Scouts warned the next squad.</p>':'')+
          f.dispatch.map(x=>'<p>Year '+x.year+' · '+esc(x.source)+' reported '+esc(x.n)+' to the next squad.</p>').join('')+
          f.feats.map(x=>'<p>Year '+x.year+' · '+esc(x.claim)+' (+'+x.points+')</p>').join('')+'</details>';
      }).join('')+'</details>';
  }
  // Solo mission eyewitnesses can file a report but do not consume a squad's briefing.
  function duel(c){
    if(c.intel)return c.intel;
    const sp=c.spec,m=sp?.enemy;
    if(c.fieldBattle||sp?.fieldBattle||c.spar||!c.lethal||sp?.kind!=='mission'||!m?.cid)return;
    const v=home(m,{});
    if(!knownVillage(v))return;
    return c.intel={o:{them:[m],foe:m,_seats:{[v]:VLEAD.getActiveKage(v,curYear(),S)?.id}},seen:[]};
  }
  const action=doAction,end=finish,standing=bbStand;
  bbStand=function(v){
    return knownVillage(v)&&S.fieldIntel?.villages[v]?.orders?'Flee on sight':standing(v);
  };
  doAction=function(c,f,target,act){
    const d=f===c.p&&target===c.e&&act?.startsWith('t:')&&duel(c);
    const move=d&&f.moves.find(m=>m.id===act);
    if(!move||hasSts(target,'blind'))return action.apply(this,arguments);
    const guard=target.guard;
    if(move.fx.some(e=>e.k==='d')&&knows(d.o,d.o.foe,act)&&!(guard>=.15)){
      target.guard=.15;
      c.log.push(target.name+' remembers '+move.name+' and braces for the hit.');
    }
    try{
      const result=action.apply(this,arguments);
      d.seen.push({id:act,name:move.name,witnesses:d.o.them});
      return result;
    }finally{target.guard=guard;}
  };
  finish=function(c,res){
    const d=!c.over&&duel(c);
    const result=end.apply(this,arguments);
    if(d)report(d.o,{win:res==='win',survivingEnemies:c.e.hp>0?d.o.them:[]},d.seen);
    return result;
  };
  return {before,knows,report,panel,brief};
})();
