/* Notes of the Dead. Keep discovery, study and technique ownership separate.
   Every learned page resolves to the same skill-tree record as a living teacher. */
var LEGACY_NOTES=(function(){
  'use strict';
  var MIN='char_minato_namikaze',KUS='char_kushina_uzumaki',KAK='char_kakashi_hatake';
  var CHAIN=['tq_uzu_chain_manifest','tq_uzu_chain_guard','tq_uzu_chain_bind','tq_uzumaki_chakra_chains','tq_uzu_chain_barrier'];
  var special={};
  special[MIN]=['tq_sg_ftg_mark','tq_namikaze_flying_thunder_step','tq_senju_flying_thunder_god','tq_namikaze_flying_thunder_flash','tq_sg_ftg_barrier','tq_sg_ftg_slash','tq_namikaze_yellow_flash'];
  special[KUS]=CHAIN.concat(['tq_uzumaki_uzumaki_sealing_method','tq_tr_uzumaki_barrier_canopy_method_formation']);
  function data(){return S.legacyNotes||(S.legacyNotes={shelf:{},work:{}});}
  function safe(){return !!(S&&S.alive&&!S.crisis?.active&&!S.ep?.cur&&!S.en?.cur&&!S.jin?.bk?.cur);}
  function kin(id){return (S.family||[]).find(function(f){return f.charId===id;});}
  function child(id){return (id===MIN||id===KUS)&&(S.cc?.pair==='minato_kushina'||/^(Mother|Father)$/.test(kin(id)?.role||''));}
  function gone(id){
    if(!CHAR[id]||S.canonId===id||!TL[id]||curYear()<TL[id][0])return false;
    if(WLEDGER.isDead(id,curYear())||S.killed?.[id]!=null&&S.killed[id]<=curYear())return true;
    if(canonAlive(id))return false;
    return curYear()>TL[id][1]||!!S.npc?.[id]?.dead;
  }
  function link(id){
    if(child(id)||kin(id)||S.partner?.charId===id)return 'family';
    if(tcIsSensei(id)||S.legacyNotes?.pupils?.[id]||Object.keys(S.tc?.p||{}).some(function(k){return k.indexOf(id+'|')===0;}))return 'pupil';
    if(tcBond(id)>=65)return 'friend';
    return '';
  }
  function useful(t){
    var a=D.techs[t],n=TC_TECH[t]?.n;
    return a&&a.r&&a.g!=='passive'&&a.t!=='mangekyo'&&a.t!=='dojutsu'&&!/susanoo|^tq_(?:jin_|mode_|bijuu_|mk_|sw_|wn_|wnu_|otsutsuki_|rinne_|sage_|tr_uchiha_)/.test(t)&&
      !(n&&(n.type!=='technique'||n.bj||n.sw||n.md||n.rg||n.en||n.msAb))&&!tcForbidden(t);
  }
  function pages(id){
    if(special[id])return special[id].filter(useful);
    return Array.from(new Set((CHAR[id]?.techs||[]).concat(TC_KNOW[id]||[])))
      .filter(useful).sort(function(a,b){return 'DCBAS'.indexOf(D.techs[a].r)-'DCBAS'.indexOf(D.techs[b].r);}).slice(0,6);
  }
  function personal(id){
    return !data().shelf[id]&&gone(id)&&link(id)&&S.age>=(child(id)?id===MIN?10:11:10)&&pages(id).length>0;
  }
  function due(){
    if(!safe()||S.age<10)return [];
    var ids=[MIN,KUS,S.team?.sensei?.id,S.partner?.charId].concat(Object.keys(S.legacyNotes?.pupils||{}),(S.family||[]).map(function(f){return f.charId;}),Object.keys(S.npc||{}),Object.keys(S.tc?.p||{}).map(function(k){return k.split('|')[0];}));
    return Array.from(new Set(ids)).filter(personal);
  }
  function title(id){return child(id)?id===MIN?'Minato’s box':'Kushina’s book':CHAR[id].name+'’s notes';}
  function story(id){
    if(child(id)&&id===MIN){
      var visitor=canonAlive(KAK)&&WLEDGER.actorStatus(KAK).available;
      return (visitor?'Kakashi has to turn sideways to get the box through the door. “Your father said to deliver this when you turned ten.” He sets it down and rubs his shoulder. “He didn’t say it was full of stones.”':'A wooden box arrives from storage. Your father wrote your name on it twice, once on the lid and once underneath. It takes both hands to lift it.')+
        '\n\nEvery stone has a mark. You arrange them in order of size. The smallest carries a little drawing of your front door.\n\nThe first page says, “Before you learn to go anywhere, pick a place you want to come back to.”';
    }
    if(child(id)&&id===KUS)return 'A spoon rolls behind the stove. When you reach for it, your fingers slide under a loose tile. A red notebook is wedged in the gap.\n\nYou know the handwriting from the labels on the rice jars. Your mother has crossed out “advanced sealing” and written “start with one link” in enormous letters.\n\nA red thread runs through the page. When you pull it, the drawing of a chain unfolds all the way across the kitchen floor.';
    var who=CHAR[id].name,rel=link(id);
    return (rel==='family'?'Between two old family photographs you find a folded packet.':rel==='pupil'?'The training hall is being cleared. Your instructor’s old case still has your name scratched into the wood.':'An envelope arrives with your name on it. The postmark is years old.')+
      '\n\n'+who+' drew the same movement seven times. Only the last drawing looks familiar. You remember seeing it from the other side.\n\nThe margin says, “Try the bad ones too. You need to feel why.”';
  }
  function shelve(id,how){
    var d=data();
    if(!safe()||d.shelf[id]||!gone(id))return false;
    d.shelf[id]={by:CHAR[id].name,t:title(id),how:how,y:curYear(),pages:pages(id)};
    log('📓 '+title(id)+' added to Skills → Notes.','good');save();render();return true;
  }
  function discover(id){
    if(!safe()||!personal(id))return;
    queueModal({title:'📓 '+title(id),tag:'A legacy · age '+S.age,text:story(id),choices:[
      {text:'Keep it in my skill tree',fn:function(){if(personal(id))shelve(id,link(id));}},{text:'Leave it for another day'}]});
  }
  function cards(){
    return due().slice(0,1).map(function(id){return {i:'📓',t:title(id),d:child(id)?id===KUS?'Something behind the stove':'A delivery from your father':'What '+CHAR[id].name+' left behind',g:'legacy|'+id,b:'Open',p:94};});
  }
  ENGINE.source('legacyNotes',{title:'Notes of the Dead',cards:cards});
  var oldGo=bdGo;bdGo=function(g){if(String(g).indexOf('legacy|')===0){if(!modalOn)discover(g.slice(7));return;}return oldGo.apply(this,arguments);};
  window.BOARD.go=bdGo;

  // One sitting per technique per year. Different manuscripts share progress.
  function node(t){
    if(CHAIN.indexOf(t)>=0)return findNode('st_'+t.slice(3))||tcTarget(t);
    return tcTarget(t);
  }
  function years(t){return {A:2,S:3}[D.techs[t].r]||1;}
  function known(t){return tcKnown(t)||!!S.learned[node(t)?.id];}
  function control(t){
    var talent=(S.talents||[]).some(function(q){return /prod[i]gy|genius|gifted|control|sealing|space.time/i.test((q.name||'')+' '+(q.effect||''));});
    return Math.max(10,({D:15,C:20,B:30,A:45,S:60}[D.techs[t].r]||30)-(talent?5:0));
  }
  function lock(id,t){
    var d=data(),q=d.shelf[id],n;
    if(!safe()||!q||q.away||q.pages.indexOf(t)<0||!useful(t)||!(n=node(t))||!findNode(n.id))return 'Unavailable';
    if(known(t))return 'Learned';
    if(d.work[t]?.y===curYear())return 'Continue next year';
    if(S.age<6)return 'Age 6';
    var r=D.techs[t].r,need=techRankMin(r),chain=CHAIN.indexOf(t);
    if((RANK_IDX[S.rank]||0)<need)return rankLabel(need)+' rank';
    if(chain>=0&&!hasKG(UZU_BLOOD_CHAIN))return 'Awaken Chakra Chains first';
    if(chain>0&&!known(CHAIN[chain-1]))return D.techs[CHAIN[chain-1]].n+' first';
    var native=TC_TECH[t]?.n,blocks=[n,native].filter(Boolean);
    for(var x of blocks){
      var req=x.requirements||{};
      for(var k of sharedBloodlineReq(x))if(!hasKG(k))return 'Needs '+(D.kgs[k]?.name||k);
      if(req.clan&&playerClans(S).indexOf(req.clan)<0)return cname(req.clan)+' clan';
      if(x===n&&(req.events||[]).some(function(key){return !S.done?.[key];}))return 'Clan event first';
      for(var stat of Object.keys(req.min_stats||{}))if((S.stats[stat]||0)<req.min_stats[stat])return stat.replace(/_/g,' ')+' '+req.min_stats[stat];
    }
    if((S.stats.chakra_control||0)<control(t))return 'Chakra control '+control(t);
    if(r==='S'&&(S.stats.intelligence||0)<60)return 'Intelligence 60';
    if(n.sg){var reqBlock=sgReqBlock(n);if(reqBlock)return reqBlock;}
    else for(var pre of n.requires||[])if(!S.learned[pre])return (findNode(pre)?.name||'Previous technique')+' first';
    if(window.LEGEND&&LEGEND.counts(n)&&!LEGEND.has(n)&&!d.work[t]){var full=LEGEND.lock(n);if(full)return full;} // an S-rank jutsu needs a place, whoever wrote it down
    return clanStandBlock(n)||famBlock(n)||mtBlock(n)||(trainLeft()<1?'No training left':'');
  }
  function study(id,t){
    if(lock(id,t)||!useTrain())return false;
    var d=data(),work=d.work[t]||(d.work[t]={n:0}),n=node(t),q=d.shelf[id];
    work.y=curYear();work.n++;
    if(work.n===years(t)){
      if(n.open){S.lib=S.lib||{};S.lib[n.id]=1;}
      mtLearn(n.id,{hint:q.by+'’s notes',free:true});sgSync();
      log('📓 You learned '+D.techs[t].n+' from '+q.by+'’s notes.','good');
    }else{
      var msg=work.n===1?'You copy the diagrams until the missing stroke becomes obvious.':'This time the technique holds for a breath. You circle the point where it slipped.';
      log('📓 '+D.techs[t].n+' · '+work.n+'/'+years(t)+' years of study.','info');
      queueModal({title:D.techs[t].n,text:msg+'\n\n'+work.n+' of '+years(t)+' studies complete. Return next year.',choices:[{text:'Mark the page'}]});
    }
    save();render();return true;
  }
  function gateChain(){
    if(hasKG(UZU_BLOOD_CHAIN))return 'Already awakened';
    if(!((S.blood?.clan_uzumaki||0)>=20||S.clan==='clan_uzumaki')||S.eligible?.clan_uzumaki===false)return 'Requires Uzumaki ancestry';
    if((S.stats.chakra_control||0)<35)return 'Chakra control 35';
    if((S.stats.willpower||0)<35)return 'Willpower 35';
    return trainLeft()?'':'No training left';
  }
  function awakenChains(){
    if(!safe()||!data().shelf[KUS]||data().shelf[KUS].away||gateChain()||!useTrain())return false;
    S.destiny=S.destiny||{};S.destiny[UZU_BLOOD_CHAIN]={per:.35,cond:[]};
    awaken(UZU_BLOOD_CHAIN,'A single link answers the thread in Kushina’s notebook.');
    save();render();return true;
  }
  function read(id){
    var q=data().shelf[id];if(!safe()||!q||q.away)return;
    var choices=[];
    if(id===KUS&&!hasKG(UZU_BLOOD_CHAIN)){
      var why=gateChain();
      choices.push({text:why?'🔒 First link · '+why:'🩸 Trace the first link · 1 training',fn:why?function(){read(id);}:awakenChains});
    }
    q.pages.forEach(function(t){
      if(!D.techs[t])return;
      var why=lock(id,t),done=why==='Learned',count=done?years(t):data().work[t]?.n||0;
      choices.push({text:(done?'✓ ':why?'🔒 ':'📖 ')+D.techs[t].n+' · '+D.techs[t].r+' · '+count+'/'+years(t)+(why?' · '+why:' · 1 training'),
        fn:function(){if(why)read(id);else study(id,t);}});
    });
    if(q.how==='recovered')choices.push({text:'Sell the stolen copy',fn:function(){
      queueModal({title:'Give up this notebook?',text:'Receive 1,200 ryō and lose 2 reputation. The manuscript will be gone permanently. You keep techniques already learned.',choices:[
        {text:'Keep it',fn:function(){read(id);}},{text:'Sell it',fn:function(){sale(id);}}]});
    }});
    choices.push({text:'Back to notes',fn:shelf},{text:'Close'});
    queueModal({title:q.t,tag:'Year '+q.y+' · '+q.how,text:'Study a page once a year. B rank and below take one sitting, A takes two and S takes three. Training uses your normal points.',choices:choices});
  }

  // The Kage grants access to the local catalogue. Raiders offer another path.
  function permit(){
    if(!S.village||S.village==='village_none'||S.rogue?.active)return 'Return to your village';
    if(S.rank==='kage')return '';
    if((RANK_IDX[S.rank]||0)<RANK_IDX.jonin)return 'Jōnin rank required';
    if((S.villageStanding||0)<70)return 'Village standing 70 required';
    return '';
  }
  function catalogue(local){
    return Object.keys(CHAR).filter(function(id){return (CHAR[id].village===S.village)===local&&gone(id)&&!data().shelf[id]&&!link(id)&&pages(id).length;})
      .sort(function(a,b){return CHAR[a].name.localeCompare(CHAR[b].name);});
  }
  function archive(id){
    if(!safe()||permit()||catalogue(true).indexOf(id)<0||data().vaultYear===curYear()||!useAction())return false;
    data().vaultYear=curYear();
    return shelve(id,'village archive');
  }
  function raid(id){
    if(!safe()||S.age<12||(RANK_IDX[S.rank]||0)<RANK_IDX.chunin||catalogue(false).indexOf(id)<0||data().raidYear===curYear()||!useAction())return false;
    var owner=S,tier=CHAR[id].tier==='S'?'A':'B';
    data().raidYear=curYear();save();
    fight({kind:'duel',rank:tier,title:'The missing packet · '+CHAR[id].name,enemy:stEnemy('Scroll smuggler',null,tier),lethal:false,onEnd:function(res){
      if(S!==owner||!S.alive)return;
      if(res==='win'&&shelve(id,'recovered'))log('The smuggler dropped the packet beside the ford.','good');
      else log('The courier escapes across the border.','bad');
      save();render();
    }});return true;
  }
  function list(local,page){
    var L=catalogue(local),at=page*6,why=local?permit()||(data().vaultYear===curYear()?'One archive request per year':''):
      S.age<12||RANK_IDX[S.rank]<RANK_IDX.chunin?'Age 12 and Chūnin rank required':data().raidYear===curYear()?'One pursuit per year':'';
    if(!why&&!S.actions)why='No activity actions left';
    var ch=why?[]:L.slice(at,at+6).map(function(id){
      return {text:CHAR[id].name+' · '+D.techs[pages(id)[0]].n,fn:function(){
        queueModal({title:title(id),text:pages(id).map(function(t){return D.techs[t].n;}).join(' · '),choices:[
          {text:local?S.rank==='kage'?'Authorize a copy · 1 action':'Request the Kage’s permission · 1 action':'Fight the smuggler · '+(CHAR[id].tier==='S'?'A':'B')+' rank · 1 action',fn:function(){if(local)archive(id);else raid(id);}},
          {text:'Back',fn:function(){list(local,page);}}]});
      }};
    });
    if(!why&&at+6<L.length)ch.push({text:'Next page',fn:function(){list(local,page+1);}});
    if(!why&&page)ch.push({text:'Previous page',fn:function(){list(local,page-1);}});
    ch.push({text:'Back',fn:shelf});
    queueModal({title:local?'Restricted archive':'Stolen research',text:why||(L.length?local?'Trusted Jōnin may request one sealed copy each year.':'Track down a stolen notebook from another village. Defeat its smuggler to keep it.':'No unclaimed manuscripts yet.'),choices:ch});
  }
  // A teacher stays part of your history when the team or lesson ends.
  function remember(id){
    if(!S||!CHAR[id])return;
    var d=data();(d.pupils||(d.pupils={}))[id]=1;
  }
  var originalTeach=tcDone;tcDone=function(id,t){
    var r=originalTeach.apply(this,arguments);if(tcKnown(t))remember(id);return r;
  };
  var originalAge=ageUp;ageUp=function(){
    if(S?.alive&&S.team?.sensei?.id)remember(S.team.sensei.id);
    return originalAge.apply(this,arguments);
  };
  // Children inherit the manuscripts, never the parent's study progress or permits.
  var originalContinue=continueAs;continueAs=function(){
    var previous=S,cache=previous?.legacyNotes?.shelf;
    var r=originalContinue.apply(this,arguments);
    if(r!==false&&S&&S!==previous&&cache){
      var d=data();
      Object.keys(cache).forEach(function(id){
        var q=cache[id];if(q.away||!q.pages?.length||q.how==='village archive')return;
        d.shelf[id]={t:q.t,by:q.by,how:'family heirloom',pages:q.pages.slice(),y:curYear()};
      });
      if(Object.keys(d.shelf).length){log('📓 You inherit the family notebooks. Find them in Skills → Notes.','good');save();}
    }
    return r;
  };
  famAPI.continueAs=continueAs;
  function sale(id){
    var q=data().shelf[id];
    if(!safe()||!q||q.away||q.how!=='recovered')return false;
    q.away='sold';S.ryo+=1200;S.rep=Math.max(0,S.rep-2);
    log('You sold the stolen copy of '+q.t+' for 1,200 ryō. Reputation −2.','bad');
    save();render();return true;
  }
  function shelf(){
    if(!safe())return;
    var d=data(),ch=due().map(function(id){return {text:'✉️ '+title(id),fn:function(){discover(id);}};});
    Object.keys(d.shelf).forEach(function(id){
      var q=d.shelf[id];if(q.away)return;
      ch.push({text:'📓 '+q.t+' · '+q.pages.filter(known).length+'/'+q.pages.length,fn:function(){read(id);}});
    });
    ch.push({text:'🔏 Restricted village archive',fn:function(){list(true,0);}},{text:'⚔️ Recover stolen research',fn:function(){list(false,0);}},{text:'Close'});
    queueModal({title:'Notes of the Dead',text:'Family, close friends and teachers can leave you their work. Reading a manuscript never erases a bloodline requirement.',choices:ch});
  }
  var originalBar=LW.bar;LW.bar=function(){return originalBar.apply(this,arguments)+(S?.alive&&S.age>=6?'<button type="button" class="lib-open" data-a="legacyNotes"><span>Notes</span></button>':'');};
  var originalAction=treeAction;treeAction=function(a){if(a==='legacyNotes')return shelf();return originalAction.apply(this,arguments);};
  return {teachable:useful,cards:cards,discover:discover,shelf:shelf,read:read,lock:lock,study:study,archive:archive,raid:raid,sale:sale,catalogue:catalogue,awakenChains:awakenChains};
})();
