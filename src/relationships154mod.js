// Relationship state belongs to this life. A date never creates a spouse.
function r154Peer(a){
  return S.alive&&S.age>=13&&a>=13&&(S.age<18||a<18 ?
    S.age<18&&a<18&&Math.abs(S.age-a)<=2 : Math.abs(S.age-a)<=RX_GAP);
}
function r154Free(x){
  return x&&x.id!==S.canonId&&sexOf(x)!==S.sex&&x.clan!=='clan_otsutsuki'&&
    charMeetable(x)&&!rmIsFamily(x.id)&&!(S.killed&&S.killed[x.id]!=null)&&
    !(S.captives||[]).some(function(p){return p.cid===x.id&&!p.gone;});
}
function r154Eligible(p){
  return !!(p&&p.alive&&r154Peer(p.age)&&(!p.charId||
    r154Free(CHAR[p.charId])&&r154Peer(rxAge(CHAR[p.charId]))));
}
function r154Ready(p){
  return r154Eligible(p)&&p.status==='dating'&&p.dates>=1&&p.rel>=RX_PROP&&S.age>=18&&p.age>=18;
}
function r154Alliance(cl){return r154Ready(S.partner)&&S.partner.clan===cl;}
function r154Parent(s,k){
  var node=s.tree[k.node],pid=node&&node.parents&&node.parents.find(function(id){return id!==s.myNode;});
  if(!pid)return s.partner&&k.from&&k.from[1]===s.partner.name?s.partner:null;
  if(s.partner&&s.partner.node===pid)return s.partner;
  var t=s.tree[pid];if(!t)return null;
  return {name:t.name,node:pid,clan:t.clan,charId:t.charId,sex:t.sex||(s.sex==='m'?'f':'m'),age:t.age,alive:t.alive!==false};
}
courtable=function(x){return !!(x&&!hasPartner()&&r154Free(x)&&r154Peer(rxAge(x)));};
rxSteps=function(x){
  var a=rxAge(x),n=npc(x.id);
  return [[!!isMet(x),'You have met'],[!!r154Free(x),'Available and unrelated'],[!hasPartner(),'Single'],
    [r154Peer(a),'Age gap ok (ages '+S.age+' and '+a+' · teens 13–17 within two years, or adults within '+RX_GAP+' years)'],
    [S.alive,'Able to meet'],[n.rel>=RX_DATE,'First date · bond '+n.rel+'/'+RX_DATE],
    [!!(rxSpouseOf(x.id)&&r154Ready(S.partner)),'Date first. Propose once both are 18+ with bond 60.']];
};
function r154Start(p){
  if(hasPartner()||!r154Eligible(p)||!useRel())return false;
  p.status='dating';p.role='Dating';p.dates=1;p.since=curYear();p.rel=Math.max(p.rel||0,40);
  S.partner=p;S.cands=[];rxSync();log('You and '+p.name+' started dating.','good');save();render();return true;
}
rxDate=function(id){
  var x=CHAR[id];if(!x||relLeft()<1)return false;
  if(rxSpouseOf(id)&&S.partner&&S.partner.status==='dating'){
    if(!r154Eligible(S.partner))return false;
    if(S.ryo<RX_DATE_COST){toast('Not enough ryō');return false;}
    rxNight();npc(id).dates=S.partner.dates||1;return true;
  }
  if(rxBlock(x)||!courtable(x)||npc(id).rel<RX_DATE)return false;
  if(S.ryo<RX_DATE_COST){toast('Not enough ryō');return false;}
  S.ryo-=RX_DATE_COST;
  _clCourt(id);
  if(!rxSpouseOf(id)){S.ryo+=RX_DATE_COST;return false;}
  var p=S.partner;p.rel=clamp(p.rel+8,0,100);p.role='Dating';p.dates=Math.max(1,p.dates||1);npc(id).dates=p.dates;rxSync();
  log('You watched the lantern festival together. Bond +8.','good');save();render();return true;
};
courtChar=function(id){
  var x=CHAR[id],n=x&&npc(id);
  if(!x||!isMet(x)||!r154Free(x)||!r154Peer(rxAge(x))||relLeft()<1)return false;
  if(rxSpouseOf(id)&&S.partner&&S.partner.status==='dating'){
    if(r154Ready(S.partner)){propose();return !!(S.partner&&S.partner.status==='married');}
    return rxDate(id);
  }
  if(hasPartner())return false;
  if(S.age>=18&&rxAge(x)>=18&&(n.rel||0)>=RX_PROP){
    if(R()<clamp(0.35+n.rel/150,0.3,0.95)){
      _clCourt(id);
      if(!rxSpouseOf(id))return false;
      var p=S.partner;p.dates=Math.max(1,p.dates||1);p.rel=Math.max(RX_PROP,n.rel||RX_PROP);
      marry(true);
      if(p.node&&S.tree[p.node]){S.tree[p.node].charId=p.charId;S.tree[p.node].sex=p.sex;}
      rxSync();save();render();return p.status==='married';
    }
    n.rel=clamp(n.rel-10,0,100);log('💔 '+x.name+' said not yet.','bad');save();render();return false;
  }
  return rxDate(id);
};
rxPropose=function(id){
  if(rxSpouseOf(id)&&S.partner&&S.partner.status==='dating'){S.partner.rel=Math.max(S.partner.rel||0,(npc(id).rel||0));if(r154Ready(S.partner)){propose();return;}}
  if(!hasPartner()){var x=CHAR[id];if(x&&courtable(x)&&isMet(x)&&S.age>=18&&rxAge(x)>=18&&(npc(id).rel||0)>=RX_PROP)courtChar(id);}
};
var r154Propose=propose;
propose=function(){if(!r154Ready(S.partner))return;var p=S.partner;r154Propose();if(p.node&&S.tree[p.node]){S.tree[p.node].charId=p.charId;S.tree[p.node].sex=p.sex;}rxSync();save();render();};
function r154End(status){
  var p=S.partner;if(!S.alive||!p||!p.alive||p.status!==status)return false;
  if(p.charId){var n=npc(p.charId);n.st='former partner';n.crush=0;n.dates=0;n.rel=Math.max(0,p.rel-15);}
  if(p.node&&S.tree[p.node]){var t=S.tree[p.node];t.spouse=null;t.charId=p.charId;t.sex=p.sex;t.separated=curYear();}
  if(p.node&&S.tree[S.myNode].spouse===p.node)S.tree[S.myNode].spouse=null;
  if(p.alliance&&S.cdp&&S.cdp.r&&S.cdp.r[p.alliance])S.cdp.r[p.alliance].mb=0;
  log((status==='married'?'You divorced ':'You broke up with ')+p.name+'.','info');
  S.partner=null;S.happiness=clamp(S.happiness-6,0,100);save();render();return true;
}
breakUp=function(){return r154End('dating');};
var r154FY=famYear;
famYear=function(){
  var prev=S.partner,r=r154FY.apply(this,arguments);
  if(prev&&prev.charId&&!S.partner)npc(prev.charId).st='former partner';
  Object.keys(S.tree||{}).forEach(function(k){var t=S.tree[k];if(t.separated!=null&&t.alive){t.age++;if(t.charId&&!canonAlive(t.charId))t.alive=false;}});
  return r;
};
function r154Brief(){
  var p=S.partner;if(!r154Eligible(p)||p.status!=='dating'||S.age<18||p.age<18||
    p.rel<40||S.age>48||p.age>48||knS().preg===curYear()||!useRel())return false;
  var kid=null;
  if(R()<0.2){
    p.node='n_'+uid();S.tree[p.node]={id:p.node,name:p.name,sex:p.sex,charId:p.charId,clan:p.clan,
      age:p.age,gen:S.gen,parents:[],kids:[],spouse:null,alive:true};
    knS().preg=curYear();kid=birth();
  }
  log('You and '+p.name+' agreed to part ways after a brief romance.'+(kid?' You will raise a child together.':''),'info');
  r154End('dating');return true;
}
var r154Fam=famPeopleHTML;
famPeopleHTML=function(){
  var h=r154Fam.apply(this,arguments),p=S.partner;
  if(!hasPartner())return h.replace(/Too young to marry\.|Not married\. To marry a canon character[^<]*/,S.age<13?'Dating opens at age 13.':'Meet a peer in People → Interact. Flirt or start dating at bond 30. Marriage requires a date, bond 60 and both adults.');
  if(!S.alive)return h;
  function btn(k,v,ok){return '<button class="chip actchip" data-rel154="'+k+'" '+(ok?'':'disabled')+'>'+v+'</button>';}
  var b='';
  if(p.status==='dating'){
    b='<div class="card"><b>Dating · '+(p.dates||0)+' dates</b><div class="muted">Bond '+p.rel+'/60 · marriage from 18 for both</div>'+
      btn('date','Date · 300 ryō',r154Eligible(p)&&relLeft()>0&&S.ryo>=300)+btn('propose','Propose',r154Ready(p)&&relLeft()>0)+btn('end','Break up',true);
    if(S.age>=18&&p.age>=18&&p.rel>=40&&S.age<=48&&p.age<=48)b+=btn('brief','Brief romance & part ways',r154Eligible(p)&&relLeft()>0&&knS().preg!==curYear());
    b+='</div>';
  }else if(p.status==='married')b='<div>'+btn('end','Divorce',true)+'</div>';
  return h.replace('<h3>👶 Children</h3>',b+'<h3>👶 Children</h3>');
};
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('click',function(e){
  var el=e.target.closest&&e.target.closest('[data-rel154]');if(!el||el.disabled||modalOn||!hasPartner())return;
  var p=S.partner,a=el.getAttribute('data-rel154');
  if(a==='date')return rxNight();
  if(a==='propose')return propose();
  var brief=a==='brief',status=p.status;
  queueModal({title:brief?'A brief romance':status==='married'?'Divorce '+p.name+'?':'End this relationship?',
    text:brief?'You both agree this will be your last date. The relationship ends, with a 20% chance of a child. Costs one talk.':'Your children keep both parents in their family tree.',
    choices:[{text:'Cancel'},{text:'Confirm',fn:function(){if(S.partner===p){if(brief)r154Brief();else r154End(status);}}}]});
});
famAPI.meet=function(i){return r154Start(S.cands[i]);};famAPI.dateAct=rxNight;famAPI.propose=propose;famAPI.breakUp=breakUp;
famAPI.courtChar=courtChar;famAPI.courtable=courtable;RX.steps=rxSteps;RX.date=rxDate;RX.propose=rxPropose;
