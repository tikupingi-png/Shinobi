/* ---------- Early-life features (early.js): birth event + sibling births, Academy classmates, Genin team + team test ----------
   Inlined into game.js by the bundler (EARLY placeholder). Shares S, log, queueModal, npc, canonAlive, TL, CHAR, D, vname, cname, gainXP, PROG, R/ri/pickA, nameFor, PN, uid, clamp.
   State (all optional, lazily created, old saves are fine): S.early={stud,cls:[ids],sibs,lastSib,born}, S.team={sensei:{id,name,canon},mates:[{id,name,canon,rel}],y,result}.
   Hooks: earlyBirth (newLife), earlyFamily (ageUp after famYear), earlyAcademy (ageUp after the age-6 Academy line), earlyGenin (promote), earlyCard (Ninja tab). */
function eaS(){if(!S)return null;if(!S.early||typeof S.early!=='object')S.early={cls:[]};if(!Array.isArray(S.early.cls))S.early.cls=[];return S.early;}
function eaBorn(id){var t=TL[id];return t?t[0]:null;}
function eaName(id){var c=CHAR[id];return c?c.name:String(id);}
function eaPeers(y,by,vil,skip){ // canon characters of this village born within ±2 years of the player and alive in year y
  var out=[];(D.chars||[]).forEach(function(c){if(!c||c.village!==vil||(skip&&skip.indexOf(c.id)>=0))return;var b=eaBorn(c.id);if(b==null||Math.abs(b-by)>2||!canonAlive(c.id,y))return;out.push({c:c,d:Math.abs(b-by)+R()*0.9});});
  out.sort(function(a,b){return a.d-b.d;});return out.map(function(o){return o.c;});
}
function eaMeet(id,how){var n=npc(id);if(!n.mt){n.met=1;n.mt={how:how,y:curYear()};}if(!(n.rel>0))n.rel=ri(8,20);return n;}
/* 1a. birth event (newLife hook) */
function earlyBirth(){
  if(!S)return;var e=eaS();e.born=1;
  var fa=S.family.filter(function(f){return f.id==='f_father';})[0],mo=S.family.filter(function(f){return f.id==='f_mother';})[0];
  var sibs=S.family.filter(function(f){return f.sib&&f.age>=0;}).length;
  var txt='You were born in '+vname(S.village)+', in the year '+S.by+' ('+eraName(S.by)+'), '+(S.clan==='clanless'?'to a family without a clan':'into the '+cname(S.clan)+' clan')+'.'+(fa&&mo?' Your parents are '+fa.name+' and '+mo.name+'.':'')+(sibs?' You have '+sibs+' older '+(sibs>1?'siblings':'sibling')+'.':'');
  log('👨‍👩‍👧 '+txt,'info');
}
/* 1b. sibling births to living parents while the player is a child/teen (ageUp hook after famYear) */
function earlyFamily(){
  if(!S||!S.alive||!Array.isArray(S.family))return;var e=eaS();
  if((S.gen||1)>1||S.age<1||S.age>16)return;
  var fa=S.family.filter(function(f){return f.id==='f_father';})[0],mo=S.family.filter(function(f){return f.id==='f_mother';})[0];
  if(!fa||!mo||!fa.alive||!mo.alive||mo.age<19||mo.age>40||fa.age>62)return;
  var n=S.family.filter(function(f){return f.sib;}).length;if(n>=3)return;
  if(e.lastSib!=null&&S.age-e.lastSib<2)return;
  if(R()>0.09)return;
  var sx=R()<0.5?'f':'m',sn=S.clan==='clanless'?'':' '+CLAN[S.clan].name,nm=nameFor(sx),id='f_sibE'+(e.sibs||0)+'_'+S.age;
  var f={id:id,sex:sx,name:nm+sn,role:'Younger '+PN({sex:sx}).bro,age:0,alive:true,rel:ri(50,90),sib:true,earlyBorn:1};
  S.family.push(f);e.sibs=(e.sibs||0)+1;e.lastSib=S.age;
  try{if(S.tree&&fa.node&&mo.node&&S.tree[fa.node]&&S.tree[mo.node]){var nid='n_'+uid();f.node=nid;S.tree[nid]={id:nid,name:f.name,clan:S.clan,gen:S.gen,parents:[fa.node,mo.node],spouse:null,kids:[],alive:true,age:0};[fa,mo].forEach(function(p){var k=S.tree[p.node].kids;if(Array.isArray(k)&&k.indexOf(nid)<0)k.push(nid);});}}catch(x){}
  S.happiness=clamp(S.happiness+ri(1,4),0,100);
  log('👶 Your mother gave birth to a baby '+PN({sex:sx}).bro+', '+f.name+'.','good');
}
/* 2. Academy entrance with canon classmates (ageUp hook after "entered the Ninja Academy") */
function earlyAcademy(){
  if(!S||!S.alive)return;var e=eaS();if(S.rank==='student')e.stud=1;
  if(S.age!==6||e.acad)return;e.acad=1;
  var y=curYear(),pool=eaPeers(y,S.by,S.village,[]),pick=pool.slice(0,Math.min(pool.length,ri(2,4)));
  if(pick.length<2)pick=pool.slice(0,pool.length);
  var vn=vname(S.village),txt;
  if(pick.length){
    pick.forEach(function(c){eaMeet(c.id,'Academy classmate');e.cls.push(c.id);});
    var names=pick.map(function(c){return c.name;}),list=names.length>1?names.slice(0,-1).join(', ')+' and '+names[names.length-1]:names[0];
    txt='Your first day at the '+vn+' Academy. Sharing your class: '+list+'.';
    log('🏫 '+txt,'info');
  }else{
    txt='Your first day at the '+vn+' Academy. It is a quiet class, with no faces you will remember in the history books.';
    log('🏫 '+txt,'info');
  }
  queueModal({title:'🏫 Academy entrance',text:txt,choices:[{text:'Take your seat'}]});
}
/* 3. Genin cell: sensei + two mates + team test (promote hook) */
function eaSensei(y,vil){
  var pool=[];(D.chars||[]).forEach(function(c){if(!c||c.village!==vil)return;var b=eaBorn(c.id);if(b==null||!canonAlive(c.id,y))return;var a=y-b;if(a<22||a>66)return;var r=String(c.role||'');if(/kage\b|Leader|Founder/i.test(r)&&!/J[ōo]nin/.test(r))return;try{var kg=kageOf(vil,y);if(kg&&kg.c&&kg.c.id===c.id)return;}catch(e){}pool.push({c:c,j:/J[ōo]nin|instructor|Sannin|Captain/.test(r)?0:1});});
  var best=pool.filter(function(p){return p.j===0;});if(!best.length)best=pool;
  return best.length?pickA(best).c:null;
}
function earlyGenin(){
  if(!S||!S.alive||S.team)return;var e=eaS();if(!e.stud)return; // only players who went through the Academy
  var y=curYear(),sen=eaSensei(y,S.village),senObj;
  if(sen){senObj={id:sen.id,name:sen.name,canon:1};eaMeet(sen.id,'Your Genin team sensei');}
  else{var sx=R()<0.5?'f':'m';senObj={id:'g_sensei',name:'Jōnin '+nameFor(sx),canon:0};}
  var skip=[sen&&sen.id].filter(Boolean),peers=eaPeers(y,S.by,S.village,skip),mates=[];
  (e.cls||[]).forEach(function(id){if(mates.length<2&&skip.indexOf(id)<0&&canonAlive(id,y)&&peers.some(function(c){return c.id===id;}))mates.push(id);});
  peers.forEach(function(c){if(mates.length<2&&mates.indexOf(c.id)<0&&R()<0.8)mates.push(c.id);});
  var mo=mates.map(function(id){eaMeet(id,'Genin teammate');return {id:id,name:eaName(id),canon:1,rel:npc(id).rel};});
  while(mo.length<2){var s2=R()<0.5?'f':'m';mo.push({id:'g_mate'+mo.length,name:nameFor(s2),canon:0,rel:ri(30,60)});}
  S.team={sensei:senObj,mates:mo,y:y};
  var txt='Team assignment: you join a three-person cell with '+mo[0].name+' and '+mo[1].name+', under '+senObj.name+'.';
  log('🧑‍🤝‍🧑 '+txt,'info');
  queueModal({title:'🔔 The team test',text:txt+'\n\n'+senObj.name+' holds up two bells and gives you until noon: take one, and whoever has none goes back to the Academy. What is your plan?',choices:[
    {text:'🤝 Work together with your team',fn:function(){eaTest('team');}},
    {text:'🏃 Go solo for a bell',fn:function(){eaTest('solo');}},
    {text:'🎭 Trick the sensei with a decoy',fn:function(){eaTest('trick');}}]});
}
function eaTest(kind){
  if(!S||!S.team)return;var t=S.team,m=t.mates,sn=t.sensei.name,xp=Math.max(10,Math.round((PROG.yearXP?PROG.yearXP():60)*0.5)),res,rel=0;
  var bump=function(d){m.forEach(function(x){x.rel=clamp((x.rel||0)+d,0,100);if(x.canon&&S.npc[x.id])S.npc[x.id].rel=clamp((S.npc[x.id].rel||0)+d,-100,100);});if(t.sensei.canon&&S.npc[t.sensei.id])S.npc[t.sensei.id].rel=clamp((S.npc[t.sensei.id].rel||0)+Math.abs(d)/2,-100,100);};
  if(kind==='team'){res='pass';bump(8);log('🔔 Team test: '+m[0].name+', '+m[1].name+' and you pin '+sn+' down together and share the bells. "You pass. Teamwork over everything."','good');}
  else if(kind==='trick'){if(R()<0.35+(S.stats.intelligence||0)/200){res='pass';bump(3);xp=Math.round(xp*1.2);log('🔔 Team test: your decoy fools '+sn+' long enough to grab a bell. "Clever. You pass, but do not forget your team."','good');}else{res='partial';xp=Math.round(xp*0.6);bump(-2);log('🔔 Team test: '+sn+' sees through the decoy. You are tied to a post for the lunch break and your team is left hungry.','bad');}}
  else{if(R()<0.15){res='partial';xp=Math.round(xp*0.6);bump(-4);log('🔔 Team test: you snatch a bell alone, but your team fails. '+sn+' gives everyone a second chance.','info');}else{res='fail';xp=Math.round(xp*0.4);bump(-6);log('🔔 Team test: going solo, you are caught at once. "Alone you are nothing." '+sn+' makes the team try again next morning.','bad');}}
  t.result=res;S.happiness=clamp(S.happiness+(res==='pass'?3:-1),0,100);gainXP(xp,'the team test');
}
/* Ninja tab card */
function earlyCard(){
  if(!S||!S.team||!S.team.sensei)return '';var t=S.team;
  return '<div class="card"><b>🧑‍🤝‍🧑 Your team</b> <span class="muted">formed '+t.y+(t.result?' · test: '+t.result:'')+'</span><div class="muted">Sensei: '+esc(t.sensei.name)+' · Teammates: '+esc((t.mates||[]).map(function(m){return m.name;}).join(', '))+'</div></div>';
}
window.EarlyLife={birth:earlyBirth,family:earlyFamily,academy:earlyAcademy,genin:earlyGenin,test:eaTest,card:earlyCard,peers:eaPeers,sensei:eaSensei};
window.earlyCard=earlyCard;window.earlyBirth=earlyBirth;window.earlyFamily=earlyFamily;window.earlyAcademy=earlyAcademy;window.earlyGenin=earlyGenin;
