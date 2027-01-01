/* ---------- Team bonds (teambond.js): befriend Genin teammates and your sensei ----------
   Inlined after early.js (TEAMBOND placeholder). Wraps earlyCard() to add buttons to the "Your team" card.
   State (lazy, old saves fine): S.tb={y,used:{key:count},mile:{id:1}}, S.team.bonds={id:0-100} for non-canon people.
   Canon people use S.npc[id].rel (kept 0-100 here). Active while alive, Genin or Chūnin, team exists. */
var TB_PER_PERSON=3; // interactions per person per year
function tbS(){if(!S)return null;if(!S.tb||typeof S.tb!=='object')S.tb={};var t=S.tb;if(!t.used||typeof t.used!=='object')t.used={};if(!t.mile||typeof t.mile!=='object')t.mile={};if(t.y!==S.age){t.y=S.age;t.used={};}if(S.team&&(!S.team.bonds||typeof S.team.bonds!=='object'))S.team.bonds={};return t;}
function tbActive(){return !!(S&&S.alive&&S.team&&S.team.sensei&&Array.isArray(S.team.mates)&&(S.rank==='genin'||S.rank==='chunin'));}
function tbTitle(p){try{if(window.CA&&typeof CA.title==='function'&&p.canon){var x=CA.title(p.id);if(x)return String(x);}}catch(e){}return '';}
function tbAlive(p,sensei){ // {ok, why}
  if(!p)return {ok:false,why:'gone'};
  if(p.dead)return {ok:false,why:'has died'};
  if(p.canon&&typeof canonAlive==='function'&&!canonAlive(p.id))return {ok:false,why:'has died'};
  if(sensei&&p.retired)return {ok:false,why:'has retired'};
  var st=window.WLEDGER?WLEDGER.actorStatus(p.id):null;             // v0.5.187: captive, missing and injured people cannot train with you
  if(st&&st.exists&&!st.available)return {ok:false,why:{dead:'has died',captive:'is held captive',missing:'is missing',injured:'is recovering from injuries'}[st.state]||'is away'};
  if(sensei&&p.canon&&TL[p.id]&&curYear()-TL[p.id][0]>=60)return {ok:false,why:'has retired'};
  return {ok:true};
}
/* the bond is the friendship of the shared relationship (WLEDGER): S.npc[id].rel for canon people, S.team.bonds[id] for the others. Every step also builds a little trust. */
function tbBond(p){return clamp(Math.round(WLEDGER.relation(p.id).friendship)||0,0,100);}
function tbAdd(p,d){var b=tbBond(p),v=clamp(b+d,0,100),f=WLEDGER.relation(p.id).friendship;if(p.canon)npc(p.id);
  WLEDGER.relate(p.id,{friendship:v-f,trust:Math.max(1,Math.round(d/3))});tbMilestone(p);return tbBond(p);}
function tbLabel(b){return b>=80?'best friends':b>=60?'close':b>=35?'friendly':b>=15?'getting along':'distant';}
function tbMilestone(p){var t=tbS(),b=tbBond(p);if(t.mile[p.id]||b<80)return;t.mile[p.id]=1;
  if(p.sensei){var st=pickA(STATS);S.stats[st]=clamp(S.stats[st]+2,0,100);S.happiness=clamp(S.happiness+5,0,100);WLEDGER.relate(p.id,{respect:10,loyalty:10},'You were the student they gave a keepsake to.');log('🎁 '+p.name+' sees you as a true student and gives you a keepsake. +2 '+STAT_LABEL[st]+'.','good');}
  else{WLEDGER.relate(p.id,{loyalty:15},'You became best friends.');S.happiness=clamp(S.happiness+6,0,100);log('💛 '+p.name+' is your best friend now. You would trust them with your life.','good');}}
function tbUsed(key){var t=tbS();return t.used[key]||0;}
function tbSpend(key){var t=tbS();if(tbUsed(key)>=TB_PER_PERSON){toast('You have spent enough time with them this year.');return false;}t.used[key]=(t.used[key]||0)+1;return true;}
function tbFind(id){var t=S.team;if(!t)return null;if(t.sensei&&('s:'+t.sensei.id)===id){var s={id:t.sensei.id,name:t.sensei.name,canon:t.sensei.canon,sensei:1,dead:t.sensei.dead,retired:t.sensei.retired};return s;}
  var m=(t.mates||[]).filter(function(x){return 'm:'+x.id===id;})[0];return m?{id:m.id,name:m.name,canon:m.canon,dead:m.dead,ref:m}:null;}
function tbAct(kind,id){
  if(!tbActive())return;var p=tbFind(id);if(!p)return;var a=tbAlive(p,p.sensei);if(!a.ok){toast(p.name+' '+a.why+'.');return;}
  if(!tbSpend(id))return;
  var b;
  if(p.sensei){
    if(kind==='train'){if(R()<0.4&&tbTeach()){}else{var st=pickA(STATS);S.stats[st]=clamp(S.stats[st]+ri(1,2),0,100);log('🥋 '+p.name+' drills you hard. Your '+STAT_LABEL[st]+' improves.','good');}b=tbAdd(p,ri(4,7));}
    else if(kind==='advice'){var tips=['Watch your opponent\'s feet, not their hands.','Chakra control beats raw power.','Rest is part of training.','Know your teammates\' limits and cover them.','A shinobi who breaks the rules is scum, but one who abandons friends is worse.'];S.happiness=clamp(S.happiness+ri(2,5),0,100);if(R()<0.5){var s2='intelligence';S.stats[s2]=clamp(S.stats[s2]+1,0,100);}log('💡 '+p.name+' advises you: "'+pickA(tips)+'"','info');b=tbAdd(p,ri(3,6));}
    else if(kind==='mission'){var rk=S.rank==='chunin'&&R()<0.3?'C':(R()<0.5?'C':'D');log('📜 '+p.name+' arranges an extra '+rk+'-rank mission for your team.','info');b=tbAdd(p,ri(2,5));try{mission(rk);}catch(e){}}
    else return;
  }else{
    if(kind==='talk'){b=tbAdd(p,ri(3,6));log('💬 You talk with '+p.name+' about training and dreams.','info');}
    else if(kind==='spar'){var w=R()<0.5+(power()-30)/200;var st3=pickA(['taijutsu','speed','strength']);if(w){S.stats[st3]=clamp(S.stats[st3]+1,0,100);log('🥊 You spar with '+p.name+' and win. +1 '+STAT_LABEL[st3]+'.','good');b=tbAdd(p,ri(3,6));}else{S.health=clamp(S.health-ri(1,4),1,100);log('🥊 You spar with '+p.name+' and lose, but learn from it.','info');b=tbAdd(p,ri(2,5));}}
    else if(kind==='train'){var st4=pickA(STATS);S.stats[st4]=clamp(S.stats[st4]+1,0,100);gainXP(12,'training with '+p.name);log('🏋️ You train together with '+p.name+'. +1 '+STAT_LABEL[st4]+'.','good');b=tbAdd(p,ri(4,7));}
    else if(kind==='hang'){S.happiness=clamp(S.happiness+ri(3,7),0,100);log('🍜 You hang out with '+p.name+' after practice.','info');b=tbAdd(p,ri(4,8));}
    else if(kind==='bond'){b=tbAdd(p,ri(6,10));log('🤝 You and '+p.name+' make a promise to watch each other\'s backs.','good');}
    else return;
  }
  save();render();
}
function tbTeach(){ // v0.3.0: the sensei teaches one of THEIR OWN jutsu when you can use it (else a fitting jutsu)
  try{var se=S.team.sensei,n=mtSenseiPick(se);if(!n||LEGEND.stop(n))return false;
    if(LW.strong(n)&&LW.manual())return LW.earn(n,{k:'sensei',ref:'sen:'+se.id});log('📜 '+se.name+' teaches you '+n.name+' ('+n.rank+'-rank).','good');return mtLearn(n.id,{hint:se.name,free:true})!==false;}catch(e){return false;}
}
function tbBtn(kind,id,label,left){return '<button class="btn" style="min-height:44px;min-width:44px;padding:6px 10px;margin:3px 3px 0 0;font-size:13px'+(left?'':';opacity:.45')+'" data-tb="'+kind+'" data-id="'+esc(id)+'"'+(left?'':' disabled')+'>'+label+'</button>';}
function tbCard(){
  if(!tbActive())return '';tbS();var t=S.team,h='<div class="card"><b>🤝 Team bonds</b>';
  var rows=[{p:{id:t.sensei.id,name:t.sensei.name,canon:t.sensei.canon,sensei:1,dead:t.sensei.dead,retired:t.sensei.retired},key:'s:'+t.sensei.id}].concat(t.mates.map(function(m){return {p:m,key:'m:'+m.id};}));
  rows.forEach(function(r){var p=r.p,a=tbAlive(p,p.sensei),b=tbBond(p),ti=tbTitle(p),left=TB_PER_PERSON-tbUsed(r.key);
    h+='<div style="margin-top:8px;border-top:1px solid rgba(255,255,255,.08);padding-top:6px"><b>'+esc(p.name)+'</b> <span class="muted">'+(p.sensei?'sensei':'teammate')+(ti?' · '+esc(ti):'')+' · bond '+b+' ('+tbLabel(b)+')'+(a.ok?'':' · '+a.why)+'</span>';
    h+='<div style="height:6px;background:rgba(255,255,255,.1);border-radius:3px;margin:4px 0"><div style="height:6px;width:'+b+'%;background:#e0a030;border-radius:3px"></div></div>';
    if(a.ok){h+='<div>';if(p.sensei){h+=tbBtn('train',r.key,'🥋 Ask for training',left)+tbBtn('advice',r.key,'💡 Ask for advice',left)+tbBtn('mission',r.key,'📜 Ask for a mission',left);}
      else{h+=tbBtn('talk',r.key,'💬 Talk',left)+tbBtn('spar',r.key,'🥊 Spar',left)+tbBtn('train',r.key,'🏋️ Train together',left)+tbBtn('hang',r.key,'🍜 Hang out',left)+tbBtn('bond',r.key,'🤝 Bond',left);}
      h+='</div><div class="muted" style="font-size:12px">'+left+' of '+TB_PER_PERSON+' left this year</div>';}
    h+='</div>';});
  return h+'</div>';
}
(function(){var orig=typeof earlyCard==='function'?earlyCard:null;if(!orig)return;var w=function(){var h=orig();try{if(h)h+=tbCard();}catch(e){}return h;};earlyCard=w;window.earlyCard=w;})();
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('click',function(e){var t=e.target&&e.target.closest?e.target.closest('[data-tb]'):null;if(!t||t.disabled||!S)return;tbAct(t.getAttribute('data-tb'),t.getAttribute('data-id'));});
window.TeamBond={act:tbAct,card:tbCard,bond:tbBond,active:tbActive,alive:tbAlive};
