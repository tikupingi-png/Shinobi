/* ---------- teamwar.js (v0.5.7): power levels + team battles ----------
   Inlined after warfront.js (TEAMWAR placeholder).
   - Every shinobi has a power level (PL): canon characters by tier and age (CA), family/teammates by rank, generic soldiers by rank, you by rank, level and bloodline.
     Shown on People cards, in the War tab and in team battles.
   - Team battles: you fight your own duel (a real fight), the rest of both teams pair off and are decided by power level. The side that wins more
     power wins the battle, so a strong team can win even if you lose your duel (and a weak one can lose even if you win yours).
   - War tab attacks are now team battles: your squad (comrades from your village, canon allies of the war) against the garrison.
   State: none (the battle report goes to the log). window.TM = API. */
var TM_TIER={D:12,C:28,B:55,A:110,S:210},TM_RANK={genin:25,chunin:45,spjonin:70,jonin:90,anbu:100,kage:220};
function tmPL(x){ // x: {cid} | {tier} | {rank} | {pl}
  if(!x)return 10;if(x.pl)return Math.round(x.pl);
  if(x.cid&&CHAR[x.cid]){var c=CHAR[x.cid],t=c.tier,f=1;try{if(window.CA&&CA.tier)t=CA.tier(c,curYear())||t;if(window.CA&&CA.power)f=clamp(+CA.power(x.cid,curYear())||1,0.3,1);}catch(e){}
    var k=0;try{var kv=kageOf(c.village,curYear());if(kv&&kv.c&&kv.c.id===c.id)k=1;}catch(e){}return Math.round((TM_TIER[t]||40)*f*(k?1.4:1)*(c.tier==='S'?1.2:1));}
  if(x.tier)return TM_TIER[x.tier]||40;if(x.rank)return TM_RANK[x.rank]||20;return 20;}
function tmMyPL(){if(!S)return 0;var b=TM_RANK[S.rank]||(RANK_IDX[S.rank]>=2?25:8);var kg=Object.keys(S.kg||{}).length*8+(S.mk?25:0);
  return Math.round(b*(0.6+(S.level||1)/90)+kg-(S.injuries||[]).length*4);}
function tmChip(n){return '<span class="chip pl">⚡ '+n+'</span>';}
/* generic soldiers of a village */
var TM_GR=[['Genin',25],['Chūnin',45],['Jōnin',90],['ANBU',100]];
function tmGeneric(v,lvl){var V=VILLAGES[v]||{},r=TM_GR[clamp(lvl,0,3)];return {n:(V.s||vname(v))+' '+r[0],pl:Math.round(r[1]*(0.8+R()*0.4)),gen:1};}
/* people the world knows who could stand at a front this year: alive, free, of fighting age, not the Kage */
function tmCanon(v,n,skip){var y=curYear(),k=null,out=[],used={};(skip||[]).forEach(function(i){used[i]=1;});try{k=kageOf(v,y);}catch(e){}
  var L=D.chars.filter(function(x){if(x.village!==v||used[x.id]||'ABCS'.indexOf(x.tier)<0||k&&k.c&&k.c.id===x.id)return false;var a=charAgeIn(x,y);
    return a!=null&&a>=15&&a<=65&&canonAlive(x.id,y)&&!(S.killed&&S.killed[x.id]!=null)&&(!window.WLEDGER||WLEDGER.actorStatus(x.id).available);});
  while(L.length&&out.length<n)out.push(L.splice(Math.floor(R()*L.length),1)[0]);
  return out.map(function(x){var o={n:x.name,cid:x.id,canon:1,tier:x.tier};o.pl=tmPL({cid:x.id});return o;});}
/* your side: teammates/sensei if alive, canon war allies, village powerhouses at that front, then generic comrades */
function tmOurTeam(v,size){var L=[],y=curYear(),seen={};function add(o){if(!o||L.length>=size)return;if(seen[o.n]){if(!o.gen)return;var i=2;while(seen[o.n+' '+i])i++;o.n=o.n+' '+i;}seen[o.n]=1;L.push(o);}
  try{var w=window.WT&&WT.wars().filter(function(q){return q.kind==='c';})[0];if(w)wfAllies(w.w,y).forEach(function(a){add({n:a.f.n,cid:a.f.cid,pl:a.f.cid?0:tmPL({tier:a.p.tier}),canon:1});});}catch(e){}
  try{if(window.DUO)DUO.friends().filter(function(w){return w.cid&&w.bond>=60&&CHAR[w.cid].village===S.village&&(duAge(w.cid)||0)>=14&&WLEDGER.actorStatus(w.cid).available;}).slice(0,2).forEach(function(w){add({n:w.name,cid:w.cid,canon:1});});}catch(e){if(window.SL_DEBUG)throw e;}   // your friends come along
  try{var wd=S.world&&S.world.wars||[];wd.forEach(function(x){var fr=x.fronts[v];if(fr&&!fr.done)(fr.ph||[]).forEach(function(id){if(CHAR[id]&&WLEDGER.actorStatus(id).available)add({n:CHAR[id].name,cid:id,canon:1});});});}catch(e){}
  try{if(S.team&&Array.isArray(S.team.mates))S.team.mates.forEach(function(m){if(m.dead||(m.canon&&!canonAlive(m.id))||(window.NPCSIM&&!NPCSIM.can(m.id).ok))return;add(m.canon?{n:m.name,cid:m.id,canon:1}:{n:m.name,pl:tmPL({rank:S.rank==='kage'?'jonin':S.rank}),mate:1});});}catch(e){}
  try{tmCanon(S.village,Math.max(0,Math.min(3,size-L.length)),L.map(function(o){return o.cid;})).forEach(add);}catch(e){if(window.SL_DEBUG)throw e;}
  var lv=RANK_IDX[S.rank]>=5?2:RANK_IDX[S.rank]>=3?1:0;while(L.length<size)add(tmGeneric(S.village,lv+(R()<0.3?1:0)));
  L.forEach(function(o){o.pl=o.pl||tmPL(o);});return L;}
function tmTheirTeam(v,size,lead,lvl){var L=[];if(lead)L.push(lead);tmCanon(v,Math.min(2,Math.max(0,size-L.length)),[lead&&lead.cid]).forEach(function(o){L.push(o);});while(L.length<size)L.push(tmGeneric(v,clamp(lvl+(R()<0.3?1:R()<0.3?-1:0),0,3)));L.forEach(function(o){o.pl=o.pl||tmPL(o);});return L;}
/* people with a name do not fall in a report and stand in line again next week: they are carried home for the year, or they are gone */
function tmKnown(o){return !!(o&&o.id&&!o.canon&&window.NPCSIM&&NPCSIM.who(o.id));}
function tmHurt(o,L){if(WLEDGER.setStatus(o.id,'injured',{until:curYear(),why:'Wounded in battle at your side'}))L.push(o);}
function tmFall(o){WLEDGER.relate(o.id,{},'You were there at the end.');WLEDGER.recordDeath(o.id,{name:o.n,cause:'Fell in battle at your side',source:'war',killer:'war',village:S.village,silent:true});log('🕯️ '+o.n+' falls in battle at your side.','bad');}
/* resolve: the player's duel result + paired duels by power. Returns {win, our, their, lines, fallen} */
function tmResolve(us,them,myRes,myFoe){var our=0,their=0,lines=[],fallen=[],hurt=[];var mine=tmMyPL(),fp=myFoe?myFoe.pl:them[0]?them[0].pl:50;
  if(myRes==='win'){our+=fp+mine*0.5;lines.push('🥷 You beat '+myFoe.n+' ('+fp+')');}else if(myRes==='lose'){their+=mine+fp*0.5;lines.push('🥷 You lost to '+myFoe.n+' ('+fp+')');}
  else{our+=mine*0.3;their+=fp*0.3;lines.push('🥷 Your duel with '+myFoe.n+' ended without a winner');}
  var A=us.slice(),B=them.filter(function(o){return o!==myFoe;});
  A.sort(function(a,b){return b.pl-a.pl;});B.sort(function(a,b){return b.pl-a.pl;});
  var beat=[];var n=Math.max(A.length,B.length);for(var i=0;i<n;i++){var a=A[i%A.length],b=B[i%B.length];if(!a||!b)break;if(i>=A.length&&i>=B.length)break;
    var pa=Math.pow(a.pl,1.3),pb=Math.pow(b.pl,1.3),aw=R()<pa/(pa+pb);
    if(aw){if(beat.indexOf(b)<0)beat.push(b);our+=b.pl+a.pl*0.5;lines.push((a.canon?'⭐ ':'')+a.n+' ('+a.pl+') beat '+b.n+' ('+b.pl+')');}
    else{their+=a.pl+b.pl*0.5;lines.push((a.canon?'⭐ ':'')+a.n+' ('+a.pl+') lost to '+b.n+' ('+b.pl+')');if(!a.canon&&R()<0.35){if(tmKnown(a)&&R()<0.8)tmHurt(a,hurt);else if(MSNEW.comrade(a))lines.push('🩸 The blow that was meant for '+a.n+' hits you instead');else{a.dead=1;fallen.push(a);if(tmKnown(a))tmFall(a);}}}}
  Growth.mission(us,myFoe&&myFoe.tier||'B',our>their);
  return {win:our>their,our:Math.round(our),their:Math.round(their),lines:lines,fallen:fallen,hurt:hurt,left:B.filter(function(b){return beat.indexOf(b)<0;})};}
function tmReportHTML(us,them,r){var sum=function(L){return L.reduce(function(s,o){return s+o.pl;},0);};
  return '<div class="muted">Your side: you ('+tmMyPL()+') + '+us.length+' (⚡ '+sum(us)+') · Their side: '+them.length+' (⚡ '+sum(them)+')</div><div style="margin-top:6px">'+r.lines.map(function(l){return '<div>'+esc(l)+'</div>';}).join('')+'</div>'+
    (r.fallen.length?'<div class="muted" style="margin-top:6px">🕯️ Fallen: '+r.fallen.map(function(o){return esc(o.n);}).join(', ')+'</div>':'')+(r.hurt&&r.hurt.length?'<div class="muted" style="margin-top:6px">🩹 Carried home, out until next year: '+r.hurt.map(function(o){return esc(o.n);}).join(', ')+'</div>':'')+'<div style="margin-top:6px"><b>'+(r.win?'🏆 Your side wins the battle':'💀 Your side loses the battle')+'</b> ('+r.our+' to '+r.their+')</div>';}
/* a team battle: o={title, v (enemy village), us:[...], them:[...], foe (the one you duel, from them), rank, lethal, deathChance, deathCause, onDone(result)} */
function tmBattle(o){var foe=o.foe||o.them[0],en=o.enemy;if(!en){en=foe.cid?stEnemy(foe.n,foe.cid,foe.tier||'A'):genEnemy(o.rank||'B',{generic:1});en.name=foe.n;if(!foe.gen&&typeof wtTitled==='function')wtTitled(en,o.rank||foe.tier||'B');}
  wtFight({kind:'mission',rank:o.rank||'B',title:o.title,enemy:en,lethal:o.lethal!==false,deathChance:o.deathChance||0.04,deathCause:o.deathCause||'Killed in battle',noKS:o.noKS,allies:o.us.map(function(a){return {cid:a.cid,id:a.id,n:a.n};}),
    onEnd:function(res){if(!S||!S.alive){return;}var r=tmResolve(o.us,o.them,res,foe);r.duel=res;
      log('⚔️ '+o.title+': '+(r.win?'your side wins':'your side loses')+(res==='win'&&!r.win?' even though you won your duel':res!=='win'&&r.win?' even though you lost your duel':'')+'.',r.win?'good':'bad');
      if(!HEADLESS&&!o.noReport)wtQ({title:(r.win?'🏆 ':'💀 ')+o.title,html:tmReportHTML(o.us,o.them,r),choices:[{text:'🩹 Help carry the wounded off the field',fn:function(){S.rep=(S.rep||0)+1;S.happiness=clamp((S.happiness||50)+2,0,100);}},{text:'🏕️ Rest and count who came back',fn:function(){S.health=clamp((S.health||50)+4,0,100);}}]});
      try{if(o.onDone)o.onDone(r);}catch(e){if(window.SL_DEBUG)throw e;}save();}});}
function tmCapitalLead(v){
  var y=curYear(),seat=kageOf(v,y),leader=seat&&seat.c&&seat.c.id;
  var candidates=D.chars.filter(function(c){
    if(c.id===S.canonId||c.village!==v&&c.id!==leader||!canonAlive(c.id,y)||!fieldAvailable(c.id))return false;
    var age=charAgeIn(c,y);
    return (c.id===leader||age!=null&&age>=15&&age<=85)&&(!window.WLEDGER||WLEDGER.actorStatus(c.id).available);
  }).map(function(c){
    return {n:c.name,cid:c.id,canon:1,tier:c.id===leader?'S':c.tier||'B',pl:tmPL({cid:c.id})};
  });
  if(!candidates.length)fieldRoster(v).forEach(function(a){
    if(!CHAR[a.id])candidates.push({n:a.name,gen:1,tier:a.tier==='S'?'A':a.tier,pl:tmPL({tier:a.tier})});
  });
  return candidates.sort(function(a,b){return b.pl-a.pl||a.n.localeCompare(b.n);})[0]||null;
}
/* War tab attacks become team battles */
wtAttack=function(k,v,rid){var war=wtWar(k);if(!war)return;var r=wtRegions(v).filter(function(q){return q[0]===rid;})[0];if(!r||wtAttackBlock(war,v,r))return;var t=wtS();t.ap--;
  var cap=wtIsCap(v,r),rk=cap?(RANK_IDX[S.rank]>=4||S.rank==='kage'?'S':'A'):wtRank(),lvl=cap?3:RANK_IDX[S.rank]>=5?2:1,V=VILLAGES[v]||{};
  var lead={n:(V.s||vname(v))+' '+(cap?'capital guard captain':'garrison commander'),pl:Math.round(TM_TIER[rk]*(0.85+R()*0.3))};
  var boss=cap?tmCapitalLead(v):tmCanon(v,8).filter(function(c){return 'ABC'.indexOf(c.tier)>=0;})[0];
  if(boss){lead=boss;rk=boss.tier||rk;}else if(cap){lead={n:vname(v)+' remaining garrison',gen:1,tier:'B',pl:TM_TIER.B};rk='B';}   // whoever really holds that place
  var them=tmTheirTeam(v,cap?6:4,lead,lvl),us=tmOurTeam(v,cap?5:3);
  tmBattle({title:(cap?'🏯 Capital assault · ':'⚔️ Attack on ')+r[1]+' · '+lead.n,v:v,us:us,them:them,foe:lead,rank:rk,deathChance:cap?0.06:0.04,deathCause:'Killed attacking '+r[1],noKS:true,
    onDone:function(res){var w2=wtWar(k);if(!w2||w2.fronts.indexOf(v)<0)return;wtAttackEnd(w2,v,r,res.win?'win':'lose');}});
  save();};
/* power levels on People cards and in the War tab */
if(typeof peopleTab==='function'){var _tmPT=peopleTab;peopleTab=function(){var h=_tmPT.apply(this,arguments);try{
  h=h.replace(/(<button class="chip actchip" data-a="soc" data-g="c\|)([^"]+)(")/g,function(m,a,id,b){return tmChip(tmPL({cid:id}))+' '+a+id+b;});
  h=h.replace(/(<button class="chip actchip" data-a="soc" data-g="f\|)([^"]+)(")/g,function(m,a,id,b){var f=(S.family||[]).filter(function(q){return q.id===id;})[0];if(!f||f.age<12)return m;var fc=f.cid||f.charId;var pl=fc?tmPL({cid:fc}):tmPL({rank:f.rank||(f.age>=25?'chunin':'genin')});return tmChip(pl)+' '+a+id+b;});
  h=h.replace('<h2>👥 People</h2>','<h2>👥 People</h2><div class="muted" style="margin-bottom:6px">⚡ = power level. You: <b>'+tmMyPL()+'</b>. In team battles, power decides the duels you are not part of.</div>');}catch(e){if(window.SL_DEBUG)throw e;}return h;};}
var _tmHTML=wtHTML;wtHTML=function(){var h=_tmHTML.apply(this,arguments);try{
  h=h.replace('<h2>⚔️ War</h2>','<h2>⚔️ War</h2><div class="muted">Your power level: '+tmChip(tmMyPL())+'</div>');
  h=h.replace('Win an attack to push the front.','Attacks are team battles: you duel the commander while your squad fights the rest, matched by power. Win the battle to push the front.');}catch(e){if(window.SL_DEBUG)throw e;}return h;};
WT.attack=wtAttack;
window.TM={canon:tmCanon,pl:tmPL,my:tmMyPL,our:tmOurTeam,their:tmTheirTeam,generic:tmGeneric,resolve:tmResolve,battle:tmBattle,report:tmReportHTML};
