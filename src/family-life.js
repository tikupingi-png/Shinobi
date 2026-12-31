// Home visits belong to the current player. The ledger owns relationships, promises
// and life status. Combat and historical events keep their own clocks and outcomes.
var FamilyLife=window.FamilyLife=(function(){
  const W=window.WLEDGER;
  const members=()=>[...(S.family||[]),...(S.kids||[]),S.partner].filter(Boolean);
  const key=f=>Growth.key(f);
  const kin=id=>id&&members().find(f=>key(f)===id||f.id===id);
  const child=f=>S.kids?.includes(f);
  const name=f=>f.name.split(' ')[0];
  const age=f=>TL[key(f)]?curYear()-TL[key(f)][0]:f.age;
  const busy=()=>!S?.alive||S.crisis?.active||S.ep?.cur||S.en?.cur||S.jin?.bk?.cur;
  function home(){
    return S.household??={done:{},choices:{},last:{},goals:{},tasks:{},archive:{}};
  }
  function dead(id){
    const f=kin(id);
    return f?.alive===false||W.isDead(id,curYear())||W.actorStatus(id,S).state==='dead';
  }
  function reason(f){
    if(!f||age(f)<0)return 'Not born yet';
    const id=key(f),a=W.actorStatus(id,S);
    if(f.alive===false||a.state==='dead')return 'Deceased';
    if(!a.available)return a.reason||'Unavailable';
    if(f.dead)return 'Deceased';
    if(f.captive||f.injured||f.missing)return 'Unavailable';
    if(id!==f.id&&S.ledger?.status?.[f.id]&&!W.actorStatus(f.id,S).available)return 'Unavailable';
    if(f.defected||f.exiled||S.npc?.[id]?.away||TL[id]&&(hxAway(id,curYear())||spExiled(id)))return 'Away from home';
    return '';
  }
  const available=f=>!reason(f);
  const has=k=>!!S.household?.choices?.[k];
  const task=id=>S.household?.tasks?.[id];
  const promise=id=>S.ledger?.promises?.[task(id)];
  const refuses=id=>promise(id)?.state==='broken'&&!promise(id).repaired;
  const trust=id=>refuses(id)?Math.min(30,kin(id)?.rel||0):Math.max(kin(id)?.rel||0,W.relation(id).trust);
  const labels={train:'Train together',visit:'Spend time together',mission:'Return together from a mission'};
  function relation(f,delta,comment){
    const id=key(f);
    if(!f||dead(id))return;
    if(comment)W.relate(id,{trust:delta,friendship:delta},comment);
    f.rel=clamp((f.rel||0)+delta,0,100);
    if(f.charId){
      const n=npc(id);
      n.rel=f.rel;if(f.cc)f.sy=f.rel;
      if(!n.mt){n.met=1;n.mt={how:'family',y:curYear()};}
    }
    const a=home().archive[id]??=[];
    if(comment)a.push({y:curYear(),t:comment});
    if(a.length>10)a.shift();
  }
  function pledge(f,offer){
    const h=home(),id=key(f),k='home.'+S.myNode+'.'+id+'.'+(h.serial=(h.serial||0)+1);
    if(!W.promise(k,id,offer.text))return false;
    h.tasks[id]=k;
    Object.assign(promise(id),offer,{due:curYear()+2});
    return true;
  }
  function settle(f,act){
    const id=key(f),p=promise(id);
    if(!p||p.task!==act)return;
    if(p.state==='open'&&W.settlePromise(task(id),true)){
      relation(f,12);log('You kept your word to '+name(f)+'.','good');
    }else if(refuses(id)){
      p.repaired=true;p.repairYear=curYear();
      relation(f,9,'You made amends. '+p.text);
      log(name(f)+' agrees to help again.','good');
    }
  }
  function expire(){
    for(const [id,k] of Object.entries(home().tasks)){
      const p=promise(id),f=kin(id);
      if(!p||p.state!=='open')continue;
      if(!f||dead(id)){p.state='closed';continue;}
      if(!available(f)){p.due+=Math.max(0,curYear()-(p.checked??p.year));}
      p.checked=curYear();
      if(curYear()>p.due&&W.settlePromise(k,false)){
        relation(f,-8);log(name(f)+' remembers your promise. '+p.repair,'bad');
      }
    }
  }
  const jobs={stamina:'defender',speed:'scout',chakra_control:'medic',ninjutsu:'technique specialist'};
  function goal(f){
    const h=home(),id=key(f);
    if(h.goals[id])return h.goals[id];
    const wish=child(f)&&window.LINEAGE&&LINEAGE.rec(f)?.w;
    if(wish)return h.goals[id]=({healer:'chakra_control',quiet:'chakra_control',maker:'ninjutsu',blade:'stamina',seat:'stamina'})[wish]||'speed';
    let stat=({kind:'chakra_control',studious:'chakra_control',quiet:'speed',rebel:'speed',bold:'stamina',loyal:'stamina',ambitious:'ninjutsu'})[f.pers];
    if(f.stats){
      const score=k=>(f.stats[k]||0)+(stat===k?15:0)+(k==='ninjutsu'&&Object.keys(f.destiny||{}).length?10:0);
      stat=Object.keys(jobs).sort((a,b)=>score(b)-score(a))[0];
    }
    return h.goals[id]=stat||Object.keys(jobs)[[...id].reduce((a,c)=>a+c.charCodeAt(0),0)%4];
  }
  function scenes(triggered='visit'){
    const h=home();
    return familyScenes({year:curYear(),age:S.age,role:uchihaKin(),kin,up:id=>available(kin(id)),dead,has,
      done:id=>h.done[id]!=null,trust,flags:S.ledger?.flags||{},triggered,S});
  }
  function personal(f,why){
    const id=key(f),who=name(f),h=home(),k=goal(f);
    const scene={id:'home_'+id+'_'+why+'_'+curYear(),actor:id,choices:[]};
    const pick=(label,result,extra={})=>scene.choices.push({label,result,...extra});
    const offer=(act,text,repair)=>({promise:{text,task:act,repair}});
    if(why==='loss'){
      scene.title='The empty hook';
      scene.text=who+' takes a coat off its peg. “Should I put this away?”';
      pick('Fold it together.','There is sand in both cuffs. You tip it out on the step.');
      pick('Leave it by the door for now.','You straighten the collar. '+who+' hangs it up again.');
    }else if(why==='injury'){
      scene.title='Fresh bandages';
      scene.text=who+' watches you try to tie the knot with one hand. “How long were you going to keep that from me?”';
      pick('Let them help and tell them what happened.','The second bandage holds. You finish the story before you stand up.',{rest:true});
      pick('Promise to come back after the dressing is changed.','“I’ll leave the gate open.”',offer('visit','Come back to talk about the injury.','Visit and tell me how you’re healing.'));
    }else if(why==='promotion'||why==='awakening'){
      scene.title=why==='promotion'?'The first pair':'A cracked cup';
      scene.text=why==='promotion'?who+' lays your first pair of sandals beside the new uniform. “You used to need help with the straps.”':
        'A thin crack runs down the cup you were holding. '+who+' puts it in the basin. “What happened just before it started?”';
      pick('Admit the part that frightened you.','“Good. Now I know what to look for.”',{support:true});
      pick('Ask them to keep this evening free.','The two of you agree on a place to meet.',offer('visit','Spend an evening at home.','Come home and stay for a conversation.'));
    }else if(why==='mission'&&f.sib&&age(f)>=6){
      scene.title='The way back';
      scene.text=who+' has drawn a fork in the road in the dust. “Which way would you take if you had to bring somebody back hurt?”';
      pick('Trace the longer path beside the stream.','“Water and no climbing.” '+who+' smooths out a bend with a thumb.',{lesson:'stamina'});
      pick('Mark a meeting place for a second team.','You agree on three short whistles. '+who+' makes you repeat them from the other side of the door.',{support:true});
    }else if(child(f)&&age(f)>=5&&f.stats&&h.taught?.[id]){
      const duty={stamina:'carry the litter',speed:'run ahead',chakra_control:'dress the wound',ninjutsu:'keep the path clear'}[k];
      scene.title='The second drill';
      scene.text=who+' has set up a course of overturned baskets. “This time I get to '+duty+'. You have to follow my orders.”';
      pick('Let them lead.','You take the wrong turn twice. Both times '+who+' spots it before you reach the last basket.',{lesson:k});
      pick('Switch jobs halfway through.','You finish the drill side by side. The two of you set up the baskets again.',{support:true});
    }else if(child(f)&&age(f)>=5){
      scene.title='A place on the team';
      scene.text=who+' has drawn the same four people on three scraps of paper. “I want to be the '+jobs[k]+'. Will you show me how?”';
      pick('Help them practise their chosen role.','You move the kitchen bench outside. It stays there all afternoon.',{lesson:k});
      const other=k==='speed'?'chakra_control':'speed';
      pick('Let them try the '+jobs[other]+'’s job too.','By supper the fourth drawing has a different formation.',{lesson:other});
    }else if(f===S.partner){
      scene.title='Two bowls';
      scene.text='Your bowl is cold. '+who+' has waited up. “I heard about the assignment from the neighbours.”';
      pick('Tell them where the next assignment takes you.','You mark your route together. Someone at home knows where to start looking.',{support:true});
      pick('Set a night aside for the two of you.','“Then I’ll cook when you get here.”',offer('visit','Spend a night at home.','Sit down with me and talk without rushing away.'));
    }else if(age(f)>=6&&S.age>=6&&f.sib){
      scene.title='The spare target';
      scene.text=who+' has dragged a second target into the yard. “I kept missing on the left. Come and watch my feet.”';
      pick('Take turns calling out mistakes.','After the tenth throw you catch yourself making the same mistake.',{lesson:k});
      pick('Promise a proper practice session.','“I’ll bring the wire. You bring the targets.”',offer('train','Practise together in the yard.','Come to the yard and finish the practice we missed.'));
    }else if(age(f)<6){
      scene.title='The long way round';
      scene.text=who+' stops at every second stone on the way home. “Wait for me.”';
      pick('Follow at their pace.','You come home with three pebbles in your pocket.');
      pick('Carry them the last stretch.','They are asleep by the time you get there.');
    }else{
      if(why==='mission'){
        scene.title='Mud on the step';
        scene.text=who+' takes your pack. “I counted the sandals at the door. Did everybody get back?”';
        pick('Tell them about your team.','You say each name slowly. '+who+' remembers them.',{support:true});
        pick('Make time for a longer conversation.','“You know where to find me.”',offer('visit','Come back to finish the story.','Come and tell me how the mission ended.'));
      }else{
        scene.title='The old pack';
        scene.text=who+' opens the bottom seam of a worn pack. A little roll of coins falls out. “My first pay. I’d forgotten where I put it.”';
        pick('Ask about the first time they left home.','You learn who taught '+who+' to find water by watching the birds.',{support:true});
        pick('Offer to mend the seam together tomorrow.','“Bring the heavy thread. The new stuff cuts through the cloth.”',offer('visit','Come back to mend the pack.','Bring the thread and spend an evening at home.'));
      }
    }
    if(scene.choices.some(c=>c.promise)&&(refuses(id)||promise(id)?.state==='open'))
      pick('Talk about what you agreed last time.',who+' remembers your exact words. “I’m still counting on you.”');
    return scene;
  }
  function profile(id){
    const f=kin(id);
    if(!f)return '';
    id=key(f);
    const p=promise(id),h=home();
    const status=p&&p.state!=='closed'?(p.repaired?'Made amends in Year '+p.repairYear:p.state==='open'?labels[p.task]+' by Year '+p.due:p.state==='kept'?'Kept in Year '+p.settled:'Trust broken. '+p.repair):'';
    const memories=[...(h.archive[id]||[]),...W.memories(id)]
      .filter((r,i,rows)=>rows.findIndex(a=>a.y===r.y&&a.t===r.t)===i).sort((a,b)=>a.y-b.y).slice(-5).reverse();
    return '<div class="house-notes">'+(status?'<p><b>'+esc(p.text)+'</b><br>'+esc(status)+'</p>':'')+
      (memories.length?'<h3>Shared memories</h3>'+memories.map(r=>'<p><small>Year '+r.y+'</small> '+esc(r.t)+'</p>').join(''):'')+'</div>';
  }
  function card(f){
    if(!S.alive||age(f)<0||!key(f))return '';
    const id=key(f),why=reason(f),p=promise(id);
    const detail=why||[child(f)&&age(f)>=5&&!(window.LINEAGE&&LINEAGE.rec(f))?'Aspiring '+jobs[goal(f)]:'',age(f)>=6?Growth.read(id).xp+' XP':'',
      refuses(id)?'Trust broken':p?.state==='open'?'Promise due in '+p.due:''].filter(Boolean).join(' · ');
    return '<div class="house-row">'+(detail?'<div class="muted">'+esc(detail)+'</div>':'')+
      (why&&!profile(id).includes('<p>')?'':'<button class="chip actchip" data-house="'+esc(id)+'">'+
      (why?'Memories':S.age>=4?'Visit':'Family')+'</button>')+'</div>';
  }
  function train(f){
    if(busy()||!available(f)||!Growth.canPractice(f)||!useTrain())return false;
    const gain=Growth.practice(f);
    if(!gain){S.tp++;return false;}
    const stat=goal(f);
    S.stats[stat]=Math.min(100,S.stats[stat]+(f.familyPractice>=8?3:2));
    if(f.stats)f.stats[stat]=Math.min(100,(f.stats[stat]||0)+2);
    relation(f,4,'You trained together in the yard.');settle(f,'train');
    log(name(f)+' trained with you. +'+gain+' XP for '+name(f)+' · Your '+stat.replace('_',' ')+' improved.','good');
    return true;
  }
  function options(scene){
    const id=scene.actor;
    if(!refuses(id)&&promise(id)?.state!=='open')return scene.choices;
    return scene.choices.filter(c=>!c.promise);
  }
  function choose(scene,c,auto=false){
    const f=kin(scene.actor),h=home();
    if(busy()||!available(f)||h.done[scene.id]!=null||!options(scene).includes(c))return false;
    if(!auto&&!useRel())return false;
    h.done[scene.id]=curYear();
    if(c.keep)h.choices[c.keep]=true;
    if(c.rest)S.health=Math.min(100,S.health+4);
    if(c.support)h.support=scene.actor;
    if(c.lesson){
      h.goals[scene.actor]=c.lesson;
      (h.taught??={})[scene.actor]=true;
      if(f.stats)f.stats[c.lesson]=Math.min(100,(f.stats[c.lesson]||0)+2);
    }
    relation(f,3,scene.title+' — '+c.label);
    if(!auto)settle(f,'visit');
    if(c.promise)pledge(f,c.promise);
    log(name(f)+' · '+c.result,'info');
    if(c.fx&&!HEADLESS)window.FoundingFX?.play(c.fx,age(f));
    return true;
  }
  function show(scene,auto=false){
    const f=kin(scene.actor);
    if(!available(f)||busy()||auto&&TRAIN.away())return; // on a long journey nobody sits at the kitchen table
    const life=S;
    queueModal({stillValid:()=>S===life&&available(kin(scene.actor))&&home().done[scene.id]==null&&options(scene).length>0,title:scene.title,tag:f.name+' · '+(auto?'Family':'1 relationship action'),text:scene.text,
      choices:options(scene).map(c=>({text:c.label,fn:()=>{
        if(S!==life||!choose(scene,c,auto))return;
        queueModal({title:name(f),text:c.result+(c.promise?'\n\n'+labels[c.promise.task]+' by Year '+promise(scene.actor).due+'.':''),
          choices:[{text:'Continue'}]});
      }})).concat({text:'Later'})});
  }
  function visit(id){
    const f=kin(id);
    if(!f||!S.alive)return;
    const h=home(),p=promise(id),choices=[],why=reason(f);
    if(!why&&!busy()&&S.age>=4){
      const privateScenes=scenes().filter(s=>s.actor===id);
      for(const scene of privateScenes)choices.push({text:scene.title+' · 1 talk',fn:()=>show(scene)});
      const quiet=personal(f,'visit');
      if(h.done[quiet.id]==null)choices.push({text:quiet.title+' · 1 talk',fn:()=>show(quiet)});
      if(p?.task==='visit'&&(refuses(id)||p.state==='open')){
        choices.push({text:(refuses(id)?'Make amends':'Keep your promise')+' · 1 talk',fn:()=>{
          if(busy()||!available(f)||!useRel())return;
          settle(f,'visit');
        }});
      }
      if(Growth.canPractice(f)&&(!refuses(id)||p.task==='train')){
        choices.push({text:(refuses(id)?'Make amends in the yard':'Train together')+' · 1 🏋',fn:()=>train(f)});
      }
      if(!refuses(id)&&age(f)>=7&&(trust(id)>=55||h.support===id)&&h.helpYear!==curYear()){
        choices.push({text:'Ask for help with practice · 1 talk',fn:()=>{
          if(busy()||!available(f)||refuses(id)||h.helpYear===curYear()||!useRel())return;
          h.helpYear=curYear();delete h.support;S.tp=trainLeft()+1;
          relation(f,2,'You asked for help. We made time to practise.');
          log(name(f)+' cleared an afternoon for you. one more 🏋.','good');
        }});
      }
    }
    const detail=[why,age(f)>=6&&!why?Growth.summary(id):'',refuses(id)?'“I’ll help when you keep your word.”':'',
      !why&&f.sib&&S.sibYear===curYear()?'You already trained with a sibling this year.':''].filter(Boolean);
    const face=typeof window._portraitHTML==='function'?window._portraitHTML(f,{size:'md',dead:dead(id)}):'';
    queueModal({title:f.name,tag:f.role||(child(f)?'Child':'Partner'),html:face+detail.map(x=>'<p>'+esc(x)+'</p>').join('')+profile(id),
      choices:choices.concat({text:'Close'})});
  }
  if(!HEADLESS)document.addEventListener('click',e=>{
    const button=e.target.closest?.('[data-house]');if(button&&!modalOn)visit(button.dataset.house);
  });

  // Observe only committed activity. A pending approach waits for the game's own
  // queue to drain. Never start a second event, or reroll a scene on load.
  function trigger(why,ids=[]){
    if(!S?.alive||S.age<4)return;
    const h=home(),y=curYear();
    if(h.pending&&h.pending.y!==y)delete h.pending;
    if(h.last[why]===y||h.pending&&(!['loss','injury'].includes(why)||h.pending.why==='loss'))return;
    const candidates=members().filter(f=>available(f)&&age(f)>=4&&key(f)&&h.last[key(f)]!==y);
    const f=candidates.find(a=>ids.includes(key(a)))||
      candidates.find(a=>why==='mission'?a.sib:why==='injury'?a===S.partner:/mother|father/i.test(a.role))||candidates[0];
    if(f)h.pending={id:key(f),why,y};
  }
  function drain(){
    if(!S?.alive||busy()||modalOn||modalQ.length||HEADLESS||window.SL_AUTO)return;
    const h=home(),p=h.pending;
    if(!p)return;
    delete h.pending;
    const f=kin(p.id);
    if(!available(f)||p.y!==curYear()||S.age<4||age(f)<4)return;
    const talks=p.why==='mission'?scenes(p.why).filter(a=>a.actor===p.id):[];
    const scene=talks.find(a=>a.id==='uSecret'&&(has('uCover')||has('uSignal')))||talks[0]||personal(f,p.why);
    // A routine return should not replay last year's conversation.
    if(p.why==='mission'&&!talks.length&&Object.keys(h.done).some(k=>k.startsWith('home_'+p.id+'_mission_')))return;
    h.last[p.id]=h.last[p.why]=p.y;
    save();show(scene,true);
  }
  function check(){
    if(!S?.alive||!S.family||!S.ledger||!S.stats)return;
    const h=home(),prev=h.prev;
    const now={year:curYear(),rank:S.rank,injuries:S.injuries?.length||0,health:S.health,
      missions:Object.values(S.missions||{}).reduce((a,b)=>a+(Number(b)||0),0),
      powers:Object.keys(S.kg||{}).filter(k=>S.kg[k]).length,lost:members().filter(f=>f.alive===false).length};
    h.prev=now;
    if(prev){
      if(prev.year!==now.year||now.lost>prev.lost)expire();
      if(now.lost>prev.lost)trigger('loss');
      else if(now.injuries>prev.injuries||now.health<=prev.health-15)trigger('injury');
      else if(now.powers>prev.powers)trigger('awakening');
      else if(prev.rank!==now.rank)trigger('promotion');
      else if(now.missions>prev.missions)trigger('mission');
    }
    if(h.pending&&!HEADLESS&&!window.SL_AUTO&&!busy()){
      const life=S;
      setTimeout(()=>{if(life===S)drain();},0);
    }
  }
  const oldSave=save;
  save=function(){check();return oldSave.apply(this,arguments);};
  const mission=Growth.mission;
  Growth.mission=function(team,rank,won){
    const ids=mission.apply(this,arguments);
    if(S?.alive)for(const id of ids){
      const f=kin(id);if(!f||!available(f))continue;
      relation(f,won?4:1,(won?'Completed':'Returned from')+' a '+rank+'-rank mission together.');
      settle(f,'mission');
    }
    if(!busy()&&ids.length)trigger('mission',ids);
    return ids;
  };
  return {available,reason,has,refuses,profile,card,visit,scenes,choose,train,check,trigger,settle};
})();
