// A saved roll call, with five independent votes and one annual petition.
function petitionState(){
 var book=cbBook();
 return book.council||(book.council={access:{},history:[]});
}
function petitionList(){
 return Array.from(new Set((MB_FORB[S.clan]||[]).concat(['tq_senju_multi_shadow_clone']))).filter(function(t){
   return D.techs[t]&&tcTarget(t)&&!tcKnown(t);
 });
}
function petitionStart(t){
 var s=petitionState(),y=curYear(),m=mbS();
 if(!S.alive||(S.age<12&&(RANK_IDX[S.rank]||0)<2)||s.pending||m.forb===y||s.access[t]||!petitionList().includes(t))return false;
 var elders=cbRows().filter(function(a){return a.role==='Elder';}).slice(0,5);
 if(elders.length<5||!(khIsHead()?khEnsure().ap>0:mbUse()))return false;
 if(khIsHead())khEnsure().ap--;
 m.forb=y;
 var appeal=mbStand()+m.rk*5+cbBook().votes*2+(khIsHead()?12:0);
 s.pending={t:t,y:y,index:0,turns:2,rows:elders.map(function(e,i){
   return {name:e.name,need:['Safe practice','Village service','Clan loyalty','Mentorship','Discipline'][i],
     support:Math.round(appeal+e.bond/4+[S.stats.chakra_control/5,(S.villageStanding||0)/5,mbStand()/5,(m.ms||0)*3,S.level/3][i]),
     threshold:[48,65,68,82,92][i]};
 })};
 save();return true;
}
function petitionPlead(index,argument){
 var p=petitionState().pending,r=p&&p.rows[index];
 if(!r||p.index||!p.turns||r.heard||!Number.isInteger(argument)||argument<0||argument>2)return false;
 r.heard=true;r.support+=([0,1,1,2,0][index]===argument?30:6);p.turns--;save();return true;
}
function petitionVote(){
 var s=petitionState(),p=s.pending;if(!p)return false;
 var r=p.rows[p.index++];r.yes=r.support>=r.threshold;
 if(p.index===5){
   p.yes=p.rows.filter(function(a){return a.yes;}).length;
   if(p.yes>=3)s.access[p.t]=true;
   s.history.unshift(p);s.history=s.history.slice(0,8);delete s.pending;
   log('Council · '+D.techs[p.t].n+' · '+p.yes+'–'+(5-p.yes)+(p.yes>=3?' approved. Study at the forbidden shelf.':' declined. Petition again next year.'),p.yes>=3?'good':'info');
 }
 save();return true;
}
function petitionStudy(t){
 if(!S.alive||!petitionState().access[t]||!petitionList().includes(t)||tcCopyBlock(t))return false;
 return tcGrant(t,'The elders open the archive. You learn '+D.techs[t].n+'.','Clan council');
}
function petitionOpen(){
 if(!S.alive||(S.age<12&&(RANK_IDX[S.rank]||0)<2)||S.clan==='clanless'||HEADLESS)return;
 var s=petitionState(),p=s.pending,ch=[],h='';
 function option(label,fn){ch.push({text:label,fn:function(){fn();petitionOpen();}});}
 if(p){
  h='<b>'+esc(D.techs[p.t].n)+'</b><p>Three votes carry the motion. '+(p.index?'Voting has begun.':'You can speak to '+p.turns+' more elders before voting.')+'</p>';
  p.rows.forEach(function(r,i){
   h+='<div class="card">'+esc(r.name)+' · '+r.need+'<br><b>'+(i<p.index?(r.yes?'Yes':'No'):(r.support>=r.threshold?'Leaning yes':'Needs '+(r.threshold-r.support)+' more support'))+'</b></div>';
   if(!p.index&&p.turns&&!r.heard)ch.push({text:'Speak to '+r.name,fn:function(){
     queueModal({title:r.name,text:'My concern is '+r.need.toLowerCase()+'. What can you offer?',choices:['Demonstrate chakra control','Present your service record','Offer supervised lessons'].map(function(label,j){return {text:label,fn:function(){petitionPlead(i,j);petitionOpen();}};}).concat([{text:'Back',fn:petitionOpen}])});
   }});
  });
  option('Hear '+p.rows[p.index].name+' vote',petitionVote);
  option('Watch the remaining votes',function(){while(s.pending)petitionVote();});
 }else{
  h='<p>One petition per year · 1 clan action. Approval lasts until you can meet the mastery requirements.</p>';
  if(mbS().forb===curYear())h+='<p>Next petition in year '+(curYear()+1)+'.</p>';
  var ap=khIsHead()?khEnsure().ap:mbS().ap;
  h+='Actions left · '+ap;
  var list=petitionList();
  if(!list.length)h+='<p>You know every available scroll.</p>';
  list.forEach(function(t){
   var name=D.techs[t].n,lock=tcCopyBlock(t);
   if(s.access[t]){
    if(lock==='req'){
      var node=SG_BY_TECH[t],pre=OPEN_BY_ID[node.requires[0]];
      lock=sgReqBlock(node);
      if(pre&&!mtBlock(pre)&&!tcForbidden(pre.technique_ids[0]))ch.push({text:'Study prerequisite · '+pre.name,fn:function(){if(s.access[t]&&!tcKnown(pre.technique_ids[0]))tcGrant(pre.technique_ids[0],'The council assigns you '+pre.name+'.','Clan tutor');}});
    }
    if(lock==='kg')lock='Requires the matching bloodline';
    if(lock)h+='<p>'+esc(name)+' · Approved · '+esc(lock)+'</p>';
    else ch.push({text:'Study '+name,fn:function(){petitionStudy(t);}});
   }else if(ap>0&&mbS().forb!==curYear())option('Petition for '+name,function(){petitionStart(t);});
  });
  s.history.forEach(function(a){h+='<details open><summary>Year '+a.y+' · '+esc(D.techs[a.t].n)+' · '+(a.yes>=3?'Approved':'Declined')+' '+a.yes+'–'+(5-a.yes)+'</summary>'+a.rows.map(function(r){return esc(r.name)+' · '+(r.yes?'Yes':'No');}).join('<br>')+'</details>';});
 }
 ch.push({text:p?'Resume later':'Close'});queueModal({title:'Forbidden shelf · Clan council',html:h,choices:ch});
}
mbForb=petitionOpen;
var petitionClan=mnClanHTML;
mnClanHTML=function(){return (S.alive&&S.clan!=='clanless'&&CLAN[S.clan]&&(S.age>=12||(RANK_IDX[S.rank]||0)>=2)?'<button class="btn" data-petition-open>Forbidden shelf · '+(petitionState().pending?'Resume vote':'Clan council')+'</button>':'')+petitionClan();};
if(!HEADLESS&&document.addEventListener)document.addEventListener('click',function(e){if(!modalOn&&e.target.closest('[data-petition-open]'))petitionOpen();});
