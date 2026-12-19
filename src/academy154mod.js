// One school record per life. Canon classmates read the same bond as People.
var acSubjects=['Map reading','Team formations','Chakra control'];
function acSchool(){
  var e=eaS();
  if(e.school)return e.school;
  var names='Akio Emiko Kana Rento Iori Junpei Yuuna Tsubasa Natsu Kenta Shiori Taiga Chika Mio Haruka Renji Maki Ritsu Kenji Sen Kiko Rin Chiyo Riku Shun Aki'.split(' ');
  var family='Kase Mitsui Fujino Asano Aoki Takeda Mori Ishii Amano Kondo Endo Shiba Sato Oda'.split(' ');
  var seed=0,key=String(S.myNode||S.name)+S.by;
  for(var i=0;i<key.length;i++)seed=(seed*31+key.charCodeAt(i))>>>0;
  var rows=[],taken=[S.name,S.name+' '+cname(S.clan)];
  function add(id,name,canon){
    if(!name||taken.indexOf(name)>=0||rows.length>=12)return;
    taken.push(name);
    rows.push({id:id,name:name,canon:canon,rel:10,subject:(seed+rows.length)%3});
  }
  (e.cls||[]).forEach(function(id){if(CHAR[id]&&id!==S.canonId)add(id,CHAR[id].name,1);});
  for(i=0;rows.length<12;i++){
    var first=names[(seed+i)%names.length];
    if(first!==S.name)add('ac_peer_'+i,first+' '+family[(seed+i*3)%family.length],0);
  }
  return e.school={rows:rows,teacher:family[(seed+7)%family.length],village:vname(S.village),grades:[0,0,0],history:[]};
}
function acLive(p){return !eaMemberDead(p)&&!(S.passed&&S.passed[p.id]!=null&&S.passed[p.id]<=curYear());}
function acRel(p){return p.canon?((S.npc[p.id]||{}).rel||0):p.rel;}
function acRaise(p,n){
  var obj=p.canon?npc(p.id):p;
  if(p.canon)obj.met=1;
  obj.rel=clamp((obj.rel||0)+n,-100,100);
}
eaClassmate=function(){return pickA(acSchool().rows.filter(acLive));};
eaPeerRel=acRaise;
function acTime(a){if(a.year!==curYear()){a.year=curYear();a.used=0;}return (S.rank==='student'?3:1)-a.used;}
function acDo(index,kind){
  if(!S||!S.alive||wsOn()||S.rank==='child'||S.village==='village_none')return false;
  var a=acSchool(),p=a.rows[index];
  if(!p||!acLive(p)||acTime(a)<=0||['study','meet'].indexOf(kind)<0||kind==='study'&&S.rank!=='student')return false;
  var prev=acRel(p),k=p.subject;
  a.used++;
  if(kind==='study'){
    a.grades[k]++;
    var stat=['intelligence','taijutsu','chakra_control'][k];
    S.stats[stat]=clamp(S.stats[stat]+1,0,100);
    gainXP(20,'Academy practice');acRaise(p,14);
    a.last=acSubjects[k]+' with '+p.name+' · +1 '+STAT_LABEL[stat]+' · +20 XP';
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
  if(!S||!S.alive||wsOn()||S.village==='village_none'||S.rank==='child'||(RANK_IDX[S.rank]>2&&!(S.early&&S.early.school)))return '';
  var a=acSchool(),open=S.rank==='student',left=acTime(a),friends=a.rows.filter(function(p){return acLive(p)&&acRel(p)>=35;});
  var h='<details class="card"'+(open?' open':'')+'><summary style="cursor:pointer;padding:6px 0"><b>🏫 '+(open?'Academy · Year '+Math.max(1,S.age-5):'Academy alumni')+'</b> · '+a.rows.length+' classmates · '+friends.length+' friends</summary>';
  h+='<p>'+esc(a.village)+' · Instructor '+esc(a.teacher)+'</p><div class="muted">'+(open?'Graduate from age '+RANK_RULES.genin.age+'. Study with a classmate to prepare for the Chūnin Exam. ':'Meet up with a former classmate. ')+'Free periods left this year · '+left+'<br>Friendship at 35 bond.</div>';
  h+='<p>'+acSubjects.map(function(t,i){return t+' '+a.grades[i];}).join(' · ')+'</p>';
  if(a.last)h+='<p>'+esc(a.last)+'</p>';
  h+=a.rows.map(function(p,i){
    function btn(k,t){return '<button class="btn" data-ac-peer="'+i+'" data-ac-kind="'+k+'" '+(left<=0?'disabled':'')+'>'+t+'</button>';}
    return '<details style="border-top:1px solid #8885"><summary style="cursor:pointer;padding:11px 0">'+eaMemberLabel(p)+' · '+(acLive(p)?(acRel(p)>=35?'Friend · ':'')+acRel(p):'In memory')+'<br><small class="muted">'+acSubjects[p.subject]+'</small></summary>'+(acLive(p)?((open?btn('study','Study · +14 bond · +20 XP'):'')+btn('meet','Lunch · +25 bond')):'')+'</details>';
  }).join('');
  return h+'</details>';
}
var acPriorCard=earlyCard;
earlyCard=function(){return acCard()+acPriorCard();};
window.earlyCard=earlyCard;
window.EarlyLife.card=earlyCard;

// Each choice advances exactly one persisted stage. Reloading in a final restarts that spar.
function acPending(){var x=S.early&&S.early.school&&S.early.school.exam;return x&&x.age===S.age&&!x.done?x:null;}
function acExamButton(){
  var rr=RANK_RULES.chunin,x=acPending(),last=S.early&&S.early.school&&S.early.school.exam;
  var lock=S.examTried===S.age?'Next attempt at age '+(S.age+1):S.age<rr.minAge?'Age '+rr.minAge+' required':S.level<rr.minLevel?'Reach level '+rr.minLevel:'';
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
  if(S.examTried===S.age||S.age<RANK_RULES.chunin.minAge||S.level<RANK_RULES.chunin.minLevel||!useAction())return;
  var a=acSchool(),peers=a.rows.filter(acLive),friend=peers.find(function(p){return acRel(p)>=35;});
  var enemy=genEnemy('C',{generic:1});
  var rival=peers.find(function(p){return p!==friend&&!(S.team&&S.team.mates||[]).some(function(m){return m.id===p.id;});});
  if(rival)enemy.name=rival.name;
  var prep=Math.min(2,Number(!!a.grades[0])+Number(!!S.flags.chuEligible)+Number(!!friend));
  S.examTried=S.age;
  x=a.exam={age:S.age,stage:0,score:prep,friend:friend&&friend.name,enemy:enemy,alt:!!(S.age%2),notes:['Preparation +'+prep+(friend?' with '+friend.name:'')+'.']};
  save();acStage(x);
};
