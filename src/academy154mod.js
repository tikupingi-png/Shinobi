// One school record per life. Canon classmates read the same bond as People.
// v0.5.172: tracks classmate rank, graduation age, independent early graduations, promotions, and permanent alumni.
var acSubjects=['Map reading','Team formations','Chakra control'];
var acRankLabels={student:'Academy Student',genin:'Genin',chunin:'Chūnin',spjonin:'Special Jōnin',jonin:'Jōnin'};

function acRankLabel(rk){return acRankLabels[rk]||'Genin';}
function acHash(str){
  var h=0,s=String(str||'');
  for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;
  return h;
}
function acDefaultTalent(id,canon,idx,seed){
  if(canon&&typeof CHAR!=='undefined'&&CHAR[id]){
    var tier=CHAR[id].tier||'C';
    if(tier==='S')return 3;
    if(tier==='A')return 2;
    if(tier==='B')return 1;
    return 0;
  }
  // Ensure every Academy class has at least 2-3 talented classmates who can graduate early independently
  var r=(seed+idx*7)%10;
  if(idx===0||r===0)return 3;
  if(idx===1||r===1||r===2)return 2;
  if(r<=5)return 1;
  return 0;
}
function acUpgradeRow(p,idx,seed){
  if(!p||typeof p!=='object')return p;
  if(p.bornYear==null){
    var cb=(p.canon&&typeof TL!=='undefined'&&TL[p.id])?TL[p.id][0]:null;
    p.bornYear=cb!=null?cb:(S?S.by:0);
  }
  if(p.talent==null)p.talent=acDefaultTalent(p.id,p.canon,idx,seed);
  if(!p.rank)p.rank='student';
  if(p.gradAge===undefined)p.gradAge=null;
  if(p.gradYear===undefined)p.gradYear=null;
  if(p.earlyGrad===undefined)p.earlyGrad=false;
  if(!Array.isArray(p.promotions))p.promotions=[];
  return p;
}
function acUpgradeSchool(a){
  if(!a||typeof a!=='object')return a;
  var seed=acHash(String(S&&(S.myNode||S.name)||'')+(S?S.by:0));
  if(!Array.isArray(a.rows))a.rows=[];
  a.rows.forEach(function(p,i){acUpgradeRow(p,i,seed);});
  if(!Array.isArray(a.grades)||a.grades.length<3)a.grades=[0,0,0];
  if(!Array.isArray(a.history))a.history=[];
  if(a.alumni===undefined)a.alumni=typeof isGraduated==='function'?isGraduated(S):false;
  return a;
}
function acSchool(){
  var e=eaS();
  if(e.school)return acUpgradeSchool(e.school);
  var names='Akio Emiko Kana Rento Iori Junpei Yuuna Tsubasa Natsu Kenta Shiori Taiga Chika Mio Haruka Renji Maki Ritsu Kenji Sen Kiko Rin Chiyo Riku Shun Aki'.split(' ');
  var family='Kase Mitsui Fujino Asano Aoki Takeda Mori Ishii Amano Kondo Endo Shiba Sato Oda'.split(' ');
  var seed=acHash(String(S.myNode||S.name)+S.by);
  var rows=[],taken=[S.name,S.name+' '+cname(S.clan)];
  function add(id,name,canon){
    if(!name||taken.indexOf(name)>=0||rows.length>=12)return;
    taken.push(name);
    var idx=rows.length;
    var cb=(canon&&typeof TL!=='undefined'&&TL[id])?TL[id][0]:null;
    rows.push({
      id:id,name:name,canon:canon,rel:10,subject:(seed+idx)%3,
      bornYear:cb!=null?cb:S.by,
      talent:acDefaultTalent(id,canon,idx,seed),
      rank:'student',gradAge:null,gradYear:null,earlyGrad:false,promotions:[]
    });
  }
  (e.cls||[]).forEach(function(id){if(CHAR[id]&&id!==S.canonId)add(id,CHAR[id].name,1);});
  for(var i=0;rows.length<12;i++){
    var first=names[(seed+i)%names.length];
    if(first!==S.name)add('ac_peer_'+i,first+' '+family[(seed+i*3)%family.length],0);
  }
  e.school={
    rows:rows,
    teacher:family[(seed+7)%family.length],
    village:vname(S.village),
    grades:[0,0,0],
    history:[],
    alumni:typeof isGraduated==='function'?isGraduated(S):false,
    lastTickYear:null
  };
  return e.school;
}
function acLive(p){return !eaMemberDead(p)&&!(S.passed&&S.passed[p.id]!=null&&S.passed[p.id]<=curYear());}
function acRel(p){return p.canon?((S.npc[p.id]||{}).rel||0):p.rel;}
function acRaise(p,n){
  var obj=p.canon?npc(p.id):p;
  if(p.canon)obj.met=1;
  obj.rel=clamp((obj.rel||0)+n,-100,100);
}
function acPeerRank(id){
  if(!S||!S.early||!S.early.school||!Array.isArray(S.early.school.rows))return null;
  var p=S.early.school.rows.find(function(r){return r.id===id;});
  return p&&p.rank?p.rank:null;
}
function acPeerRoll(p,y,salt){
  return (acHash(String(p.id)+'|'+y+'|'+salt+'|'+(S?S.by:0))%1000)/1000;
}
function acAdvancePeerForYear(p,y,silent){
  if(!p||!acLive(p))return;
  var pAge=y-(p.bornYear!=null?p.bornYear:S.by);
  if(pAge<6)return;
  var genAge=(typeof RANK_RULES!=='undefined'&&RANK_RULES.genin)?RANK_RULES.genin.age:8;
  var failAge=(typeof RANK_RULES!=='undefined'&&RANK_RULES.genin)?RANK_RULES.genin.failAge:10;
  var atWar=typeof wWarAt==='function'&&!!wWarAt(y);
  var roll=acPeerRoll(p,y,'adv');
  var isFriend=acRel(p)>=35;
  // 1. Graduation (including independent early graduation for talented classmates)
  if(p.rank==='student'){
    var earlyChance=0;
    if(pAge>=6&&pAge<genAge){
      if(p.talent>=3)earlyChance=pAge===6?(atWar?0.65:0.45):(atWar?0.85:0.75);
      else if(p.talent===2)earlyChance=pAge===6?(atWar?0.25:0.12):(atWar?0.55:0.4);
      else if(atWar&&pAge===7)earlyChance=0.2;
    }
    var regChance=pAge>=failAge?1:(pAge>=genAge?(0.55+p.talent*0.15):0);
    if((earlyChance>0&&roll<earlyChance)||(regChance>0&&roll<regChance)){
      p.rank='genin';
      p.gradAge=pAge;
      p.gradYear=y;
      p.earlyGrad=pAge<genAge;
      p.promotions.push({rank:'genin',age:pAge,year:y});
      if(!silent&&(p.earlyGrad||isFriend)){
        log((p.earlyGrad?'⭐ ':'🎓 ')+'Academy classmate '+p.name+(p.earlyGrad?' graduated early as a Genin at age '+pAge+'!':' graduated as a Genin at age '+pAge+'.'),p.earlyGrad?'good':'info');
      }
    }
    return;
  }
  // 2. Subsequent promotions after graduation
  var yearsSinceGrad=p.gradYear!=null?(y-p.gradYear):Math.max(0,pAge-genAge);
  var lastPromo=p.promotions.length?p.promotions[p.promotions.length-1]:null;
  var yearsInRank=lastPromo?(y-lastPromo.year):yearsSinceGrad;
  if(p.rank==='genin'){
    var minChuAge=p.earlyGrad?Math.max(7,(p.gradAge||6)+1):9;
    if(pAge>=minChuAge&&yearsInRank>=1){
      var chuChance=p.talent>=3?0.42:p.talent===2?0.28:p.talent===1?0.16:0.08;
      if(atWar)chuChance+=0.1;
      if(yearsInRank>=4)chuChance+=0.15;
      if(roll<chuChance){
        p.rank='chunin';
        p.promotions.push({rank:'chunin',age:pAge,year:y});
        if(!silent&&isFriend)log('🎖️ Former classmate '+p.name+' was promoted to Chūnin (age '+pAge+').','info');
      }
    }
  }else if(p.rank==='chunin'){
    if(yearsInRank>=2&&pAge>=12){
      var spChance=p.talent>=3?0.28:p.talent===2?0.18:p.talent===1?0.09:0.03;
      if(atWar)spChance+=0.06;
      if(roll<spChance){
        var nextRk=(p.talent>=3&&pAge>=14&&acPeerRoll(p,y,'jon')<0.55)?'jonin':'spjonin';
        p.rank=nextRk;
        p.promotions.push({rank:nextRk,age:pAge,year:y});
        if(!silent&&isFriend)log('🎖️ Former classmate '+p.name+' was promoted to '+acRankLabel(nextRk)+' (age '+pAge+').','good');
      }
    }
  }else if(p.rank==='spjonin'){
    if(yearsInRank>=2&&pAge>=16){
      var jChance=p.talent>=3?0.35:p.talent===2?0.22:0.1;
      if(roll<jChance){
        p.rank='jonin';
        p.promotions.push({rank:'jonin',age:pAge,year:y});
        if(!silent&&isFriend)log('🎖️ Former classmate '+p.name+' reached the rank of Jōnin (age '+pAge+').','good');
      }
    }
  }
}
function acBackfillPeers(a,targetYear){
  if(!a||!S)return;
  acUpgradeSchool(a);
  var startY=(S.by||0)+6;
  var fromY=a.lastTickYear!=null?(a.lastTickYear+1):startY;
  if(fromY>targetYear)return;
  for(var yr=fromY;yr<=targetYear;yr++){
    a.rows.forEach(function(p){acAdvancePeerForYear(p,yr,true);});
  }
  a.lastTickYear=targetYear;
}
function acTickPeers(silent){
  if(!S||!S.alive||wsOn()||S.village==='village_none')return;
  var a=acSchool(),y=curYear();
  if(a.lastTickYear===y)return;
  if(a.lastTickYear!=null&&a.lastTickYear<y-1){
    acBackfillPeers(a,y-1);
  }else if(a.lastTickYear==null&&S.age>6){
    acBackfillPeers(a,y-1);
  }
  a.rows.forEach(function(p){acAdvancePeerForYear(p,y,!!silent);});
  a.lastTickYear=y;
  if(typeof isGraduated==='function'&&isGraduated(S))a.alumni=true;
}

eaClassmate=function(){return pickA(acSchool().rows.filter(acLive));};
eaPeerRel=acRaise;
function acTime(a){
  if(a.year!==curYear()){a.year=curYear();a.used=0;}
  var isStud=S.rank==='student'&&!(typeof isGraduated==='function'&&isGraduated(S));
  return (isStud?3:2)-a.used;
}
function acDo(index,kind){
  if(!S||!S.alive||wsOn()||S.rank==='child'||S.village==='village_none')return false;
  var a=acSchool(),p=a.rows[index];
  var isStud=S.rank==='student'&&!(typeof isGraduated==='function'&&isGraduated(S));
  if(!p||!acLive(p)||acTime(a)<=0||['study','meet','spar'].indexOf(kind)<0)return false;
  if(kind==='study'&&!isStud)return false;
  if(kind==='spar'&&isStud)return false;
  var prev=acRel(p),k=p.subject;
  a.used++;
  if(kind==='study'){
    a.grades[k]++;
    var stat=['intelligence','taijutsu','chakra_control'][k];
    S.stats[stat]=clamp(S.stats[stat]+1,0,100);
    gainXP(20,'Academy practice');acRaise(p,14);
    a.last=acSubjects[k]+' with '+p.name+' · +1 '+STAT_LABEL[stat]+' · +20 XP';
  }else if(kind==='spar'){
    var stat2=['intelligence','taijutsu','chakra_control'][k];
    S.stats[stat2]=clamp(S.stats[stat2]+1,0,100);
    gainXP(20,'Alumni sparring');acRaise(p,12);
    a.last='Trained with alumnus '+p.name+' ('+acRankLabel(p.rank)+') · +1 '+STAT_LABEL[stat2]+' · +20 XP';
  }else{
    S.happiness=clamp(S.happiness+4,0,100);acRaise(p,25);
    a.last='You shared lunch with '+p.name+' · +4 happiness';
  }
  if(prev<35&&acRel(p)>=35)a.last+='. You became friends!';
  log(a.last,'good');save();render();return true;
}
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('[data-ac-peer]');
  if(b&&!b.disabled&&!modalOn)acDo(+b.getAttribute('data-ac-peer'),b.getAttribute('data-ac-kind'));
});
function acCard(){
  if(!S||!S.alive||wsOn()||S.village==='village_none'||S.rank==='child')return '';
  if(typeof repairAcademyState==='function')repairAcademyState(S);
  var grad=typeof isGraduated==='function'?isGraduated(S):((RANK_IDX[S.rank]||0)>=2);
  var open=S.rank==='student'&&!grad;
  var a=acSchool(),left=acTime(a);
  if(a.lastTickYear==null&&S.age>=6)acBackfillPeers(a,curYear());
  var friends=a.rows.filter(function(p){return acLive(p)&&acRel(p)>=35;});
  var grads=a.rows.filter(function(p){return p.rank!=='student';});
  var earlyGrads=grads.filter(function(p){return p.earlyGrad;});
  var e=eaS();
  var gradBadge='';
  if(grad&&e.gradAge!=null){
    gradBadge=' · Graduated age '+e.gradAge+(isEarlyGrad(S)?' ⭐ Early graduate':'');
  }
  var title=open?('🏫 Academy · Year '+Math.max(1,S.age-5)):('🎓 Academy Alumni');
  var summary=a.rows.length+' classmates · '+friends.length+' friends'+(grads.length?' · '+grads.length+' graduated'+(earlyGrads.length?' ('+earlyGrads.length+' early)':''):'');
  var h='<section class="school-page" data-academy-card="'+(open?'active':'alumni')+'"><div class="school-head"><strong>'+title+'</strong><div>'+esc(a.village)+' · '+esc(a.teacher)+esc(gradBadge)+'</div><div class="school-numbers"><span><b>'+a.rows.length+'</b>Classmates</span><span><b>'+friends.length+'</b>Friends</span><span><b>'+left+'</b>Free periods</span></div></div>';
  h+='<h3>Report card</h3><div class="school-grades">'+acSubjects.map(function(t,i){return '<div>'+esc(t)+'<b>'+a.grades[i]+'</b></div>';}).join('')+'</div>';
  h+='<p class="muted">'+(open?'Regular graduation from age '+RANK_RULES.genin.age+'. Early graduation is possible for prodigies or during war.':'Graduates can train together.')+' Friendship starts at 35 bond.</p>';
  h+='<h3>Class roster</h3><div class="muted">'+grads.length+' graduated · '+earlyGrads.length+' early</div><input class="school-search" type="search" aria-label="Search classmates" placeholder="Search by name, rank or subject"><p class="school-empty" hidden>No matching classmates.</p>';
  if(a.last)h+='<p>'+esc(a.last)+'</p>';
  h+=a.rows.map(function(p,i){
    function btn(k,t){return '<button class="btn" data-ac-peer="'+i+'" data-ac-kind="'+k+'" '+(left<=0?'disabled':'')+'>'+t+'</button>';}
    var live=acLive(p),rel=acRel(p);
    var rkText=acRankLabel(p.rank);
    var gradText=p.gradAge!=null?('Graduated age '+p.gradAge+(p.earlyGrad?' ⭐':'')):'In Academy';
    var trail=(p.promotions&&p.promotions.length>1)?('<br><small class="muted">Career: '+p.promotions.map(function(pr){return acRankLabel(pr.rank)+' ('+pr.age+')';}).join(' → ')+'</small>'):'';
    var actions='';
    if(live){
      if(open)actions=(p.rank==='student'?btn('study','Study · +14 bond · +20 XP'):'')+btn('meet','Lunch · +25 bond');
      else actions=btn('meet','Lunch · +25 bond')+(p.rank!=='student'?btn('spar','Train together · +12 bond · +20 XP'):'');
    }
    return '<details style="border-top:1px solid #8885"><summary style="cursor:pointer;padding:11px 0">'+eaMemberLabel(p)+' · <b>'+esc(rkText)+'</b> · '+(live?(rel>=35?'Friend · ':'')+rel:'In memory')+'<br><small class="muted">'+esc(gradText)+' · '+acSubjects[p.subject]+'</small>'+trail+'</summary>'+actions+'</details>';
  }).join('');
  return h+'</section>';
}
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('input',function(e){
  if(!e.target.matches||!e.target.matches('.school-search'))return;
  var page=e.target.closest('.school-page'),query=e.target.value.trim().toLowerCase(),matches=0;
  page.querySelectorAll('details').forEach(function(row){
    row.hidden=!row.querySelector('summary').textContent.toLowerCase().includes(query);
    if(!row.hidden)matches++;
  });
  page.querySelector('.school-empty').hidden=!!matches;
});
var acPriorCard=earlyCard;
earlyCard=function(){return acCard()+acPriorCard();};
window.earlyCard=earlyCard;
window.EarlyLife.card=earlyCard;
window.Academy=window.Academy||{};
window.Academy.school=acSchool;
window.Academy.tickPeers=acTickPeers;
window.Academy.backfillPeers=acBackfillPeers;
window.Academy.peerRank=acPeerRank;
window.Academy.card=acCard;

// Each choice advances exactly one persisted stage. Reloading in a final restarts that spar.
function acPending(){var x=S.early&&S.early.school&&S.early.school.exam;return x&&x.age===S.age&&!x.done?x:null;}
function acExamButton(){
  var rr=RANK_RULES.chunin,x=acPending(),last=S.early&&S.early.school&&S.early.school.exam;
  var minAge=typeof chuninMinAge==='function'?chuninMinAge(S):rr.minAge;
  var lock=S.examTried===S.age?'Next attempt at age '+(S.age+1):S.age<minAge?'Age '+minAge+' required':S.level<rr.minLevel?'Reach level '+rr.minLevel:'';
  return act('exam','',(x?'Resume · ':'')+'📝 Chūnin Exam',x?'Trial '+(x.stage+1)+' of 3':lock||'Written paper · Forest · Arena · 1 energy',!x&&!!lock)+(last&&last.done?'<div class="card muted">'+esc(last.report)+'</div>':'');
}
function acConclude(x,result){
  if(acPending()!==x||S.rank!=='genin'||!S.alive)return;
  var a=acSchool(),points=result==='win'?5:result==='draw'?2:0;
  x.done=true;x.result=result;x.score+=points;
  var passed=x.score>=8&&result!=='flee';
  x.report='Age '+x.age+' · '+(passed?'Promoted':'Try again next year')+' · '+x.score+' points (8 needed). '+x.notes.join(' ')+' Arena '+result+' +'+points+'.';
  a.history.push(x.report);
  gainXP(passed?250+S.level*8:80+S.level*3,'Chūnin Exam');
  if(passed)promote('chunin','The examiners trust you to lead a squad.');
  else log('📝 '+x.report,'bad');
  save();queueModal({title:passed?'Chūnin · Passed':'Exam review',text:x.report,choices:[{text:'Leave the arena'}]});
}
function acStage(x){
  if(acPending()!==x||S.rank!=='genin'||!S.alive)return;
  var a=acSchool(),i=x.stage;
  if(i===2){
    fight({kind:'spar',rank:'C',title:'Chūnin Exam · Arena vs '+x.enemy.name,enemy:JSON.parse(JSON.stringify(x.enemy)),spar:true,lethal:false,onEnd:function(res){acConclude(x,res);}});
    return;
  }
  var q=x.alt?['A convoy leaves at 07:10 and covers 3 km every 20 minutes. When will it reach a checkpoint 12 km away?',['08:10','08:30','09:10'],1]:['The map uses 1 cm for 2 km. Your route measures 6 cm. A washed-out bridge adds 3 km. How far will you travel?',['9 km','12 km','15 km'],2];
  var opts=i===0?q[1].map(function(t,j){return [t,j===q[2]?3:0,j===q[2]?'Correct.':'The answer was '+q[1][q[2]]+'.'];}):[
    ['Run ahead with both scrolls',0,'You reached the gate before your team.'],
    ['Use a decoy while the team regroups',S.stats.chakra_control>=25||a.grades[2]?3:1,'Your team regrouped under cover.'],
    ['Escort the entire team along the ridge',a.grades[1]||x.friend?3:2,'Everyone reached the gate together.']
  ];
  queueModal({title:i?'2 / 3 · Forest crossing':'1 / 3 · Written paper',tag:'Chūnin Exam · '+x.score+' / 8 points',
    text:i?x.notes.join(' ')+'\nYour team has both scrolls. A teammate has twisted an ankle and another squad is closing in. The judges score teamwork. A clean decoy takes 25 chakra control or a lesson in control.\n\nNext is a spar against '+x.enemy.name+'. Win +5, draw +2. Fleeing disqualifies you.':'Earn 8 points across three trials. Your preparation adds up to 2 points.\n\n'+q[0],
    choices:opts.map(function(o){return {text:o[0],fn:function(){
      if(acPending()!==x||x.stage!==i)return;
      x.score+=o[1];x.notes.push(o[2]+' +'+o[1]+'.');x.stage++;save();acStage(x);
    }};})});
}
chuninExam=function(){
  if(!S||!S.alive||wsOn()||S.village==='village_none'||S.rank!=='genin')return;
  var x=acPending();if(x)return acStage(x);
  var minAge=typeof chuninMinAge==='function'?chuninMinAge(S):RANK_RULES.chunin.minAge;
  if(S.examTried===S.age||S.age<minAge||S.level<RANK_RULES.chunin.minLevel||!useAction())return;
  var a=acSchool(),peers=a.rows.filter(acLive),friend=peers.find(function(p){return acRel(p)>=35;});
  var enemy=genEnemy('C',{generic:1});
  var rival=peers.find(function(p){return p!==friend&&!(S.team&&S.team.mates||[]).some(function(m){return m.id===p.id;});});
  if(rival)enemy.name=rival.name;
  var prep=Math.min(2,Number(!!a.grades[0])+Number(!!S.flags.chuEligible)+Number(!!friend));
  S.examTried=S.age;
  x=a.exam={age:S.age,stage:0,score:prep,friend:friend&&friend.name,enemy:enemy,alt:!!(S.age%2),notes:['Preparation +'+prep+(friend?' with '+friend.name:'')+'.']};
  save();acStage(x);
};
