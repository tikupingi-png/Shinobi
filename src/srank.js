/* ---------- v0.3.5 S-rank enemies: every S-rank shinobi of another village (or a rogue) has 10 storylines of their own, told with
   their own words, jutsu, partners and rivals; beat them and you can take them prisoner, then build a relationship in the cell
   (talk, share a meal, interrogate, train, gain trust) until they escape, are traded, freed, recruited or more.
   Prisoners live in S.captives (shared with war captives from warmode.js: {id,name,...}); S-rank prisoners add {cid,srk:1,trust}.
   Story state: S.srk={cid:{a:arcsDone,last:year}}. Old saves are fine (created lazily). ---------- */
var SRK_ARCS=[
 {t:'First sighting',r:3,x:'Rumours reach you: {n} was seen near {land}. Witnesses repeat the same words: “{warn}”',
  c:[['🔍 Investigate the sighting','talk',{rel:0,xp:60,ins:1,line:'You find the burnt-out camp and the marks of {tech}. Now you know what {n} can do.'}],['📨 Report it to your superiors','talk',{rep:2,xp:30,line:'Your report is filed. Someone above you circles the name {n} in red.'}],['🚶 Stay out of it','skip',{}]]},
 {t:'The bounty',r:3,x:'The bingo book lists {n} of {v}: “{bio}” The bounty is enormous.',
  c:[['🎯 Hunt {n}','fight',{win:'You beat {n}! The bounty hunters will talk about this for years.',hold:'You hold {n} off long enough to get away alive.',ryo:15000}],['🕵️ Track them, but do not engage','talk',{xp:80,ins:1,line:'You follow {n} for days and learn their habits: {t0}, {t1}.'}],['❌ Leave it to the hunters','skip',{}]]},
 {t:'Ambush',r:3,x:'On the road home a shadow drops in front of you. {n}: “{greet}” There is no time to run.',
  c:[['⚔️ Fight','fight',{win:'{n} retreats, wounded and surprised.',hold:'You survive the ambush. {n} lets you go, curious.'}],['🗣️ Talk your way out','talk',{rel:8,line:'{n} listens. “{praise}” Then they vanish.',chance:.55,fail:'fight'}],['💨 Run','talk',{line:'You run until your lungs burn. {n} does not follow. This time.'}]]},
 {t:'A common enemy',r:3,x:'A band of rogue shinobi corners you and {n} at the same time. {n} glances at you: “{conf}”',
  c:[['🤝 Fight side by side','talk',{rel:18,xp:120,line:'Back to back you cut through them. {n} nods once before leaving. Something has changed between you.'}],['🗡️ Use the chaos to strike {n}','fight',{win:'You hit {n} while they were busy. It worked, but they will remember the betrayal.',rel:-20}],['💨 Slip away','skip',{}]]},
 {t:'Their past',r:3,x:'An old {v} shinobi in a tea house knew {n} long ago and tells you the story: {bio}',
  c:[['👂 Listen to all of it','talk',{xp:70,ins:1,rel:4,line:'You understand {n} a little better now: {t0}, and {t2}.'}],['💰 Pay for their secrets (3,000 ryō)','talk',{cost:3000,ins:2,xp:90,line:'For a price you learn how {n} fights and what they fear.'}],['🚶 Walk away','skip',{}]]},
 {t:'Partner and rival',r:3,x:'You cross paths with {p}, who is bound to {n} ({pt}). {p} wants to talk about {n}.',
  c:[['🗣️ Hear {p} out','talk',{rel:6,xp:80,line:'{p} tells you what {n} cares about. It is not what you expected.'}],['🤝 Offer {p} help against {n}','talk',{rel:-10,rep:3,xp:60,line:'{p} agrees to share what they know. {n} will hear about it.'}],['⚔️ Challenge {n} through {p}','fight',{win:'{n} came to answer the challenge, and lost.',hold:'{n} answered the challenge. You barely held on.'}]]},
 {t:'Signature technique',r:3,x:'You finally see {tech} with your own eyes. {n} uses it to end a fight in a single move.',
  c:[['📖 Study it from afar','talk',{mt:60,xp:60,line:'You break {tech} down move by move. Your own mastery grows.'}],['⚔️ Face it head on','fight',{win:'You weathered {tech} and won.',hold:'You lived through {tech}. Few can say that.',mt:40}],['🛡️ Avoid it','skip',{}]]},
 {t:'Into their village',r:5,x:'A mission takes you into {v}, the home of {n}. Their people watch you closely.',
  c:[['🕵️ Gather information quietly','talk',{xp:140,ryo:6000,ins:1,line:'You leave {v} with maps, names, and a better idea of how {n} thinks.'}],['🏮 Ask to meet {n} openly','talk',{rel:10,line:'{n} receives you. “{greet}” You talk until late.',chance:.6,fail:'fight'}],['🔥 Sabotage','fight',{win:'You escape {v} after a clash with {n}.',hold:'{n} chased you to the border.',rel:-15,rep:4}]]},
 {t:'The duel',r:5,x:'A letter, written in a firm hand: “{fav}” {n} names a valley and a day.',
  c:[['⚔️ Accept the duel','fight',{win:'The duel is yours. {n} kneels in the dust.',hold:'Neither of you falls. {n} salutes you as an equal.',rel:10}],['📜 Send a refusal','talk',{rel:-6,line:'{n} is disappointed. The next letter will not be polite.'}],['🪤 Set a trap at the valley','fight',{win:'The trap and your jutsu bring {n} down.',hold:'{n} saw through the trap and fought free.',rel:-15}]]},
 {t:'Final reckoning',r:5,x:'It all comes down to this. {n} stands before you, tired of running from your shadow. “{warn}”',
  c:[['⚔️ End it','fight',{win:'You stand over {n}. Their story is now in your hands.',hold:'{n} cannot beat you and you cannot beat them. You part as legends.',xp:300,final:1}],['🤝 Offer peace','talk',{rel:25,chance:.5,fail:'fight',line:'{n} lowers their guard. “{praise}” A new chapter begins between you.',final:1}],['🚶 Walk away for good','talk',{line:'You turn your back. Some stories have no ending.',final:1}]]}];
function srkEnsure(){if(!S.srk||typeof S.srk!=='object')S.srk={};if(!Array.isArray(S.captives))S.captives=[];return S.srk;}
function srkRogue(c){return c.village==='village_none'||/orochimaru|madara|obito|kakuzu|hidan|deidara|sasori/i.test(c.id)||(c.rels||[]).some(function(r){return r.type==='former'&&/^village_/.test(r.t);})||/rogue|missing|Akatsuki|defect/i.test((c.role||'')+' '+(c.bio||''));}
function srkS(c){try{if(typeof CA_RAW!=='undefined'&&CA_RAW[c.id])return CA_RAW[c.id].tier==='S';}catch(e){}return c.tier==='S';} // S-rank by their canon peak, even while younger
function srkIsEnemy(c){return c&&srkS(c)&&(c.village!==S.village||srkRogue(c));}
function srkPool(){var y=curYear();return D.chars.filter(function(c){return srkIsEnemy(c)&&canonAlive(c.id,y)&&charAgeIn(c,y)>=16&&!(S.killed&&S.killed[c.id]!=null)&&!srkCaptive(c.id);});}
function srkCaptive(cid){srkEnsure();return S.captives.filter(function(p){return p.cid===cid&&!p.gone;})[0]||null;}
function srkVars(c){var h=c.hooks||{},tr=c.traits||[],te=(c.techs||[]).map(function(t){return D.techs[t]&&D.techs[t].n;}).filter(Boolean),rl=(c.rels||[]).filter(function(r){return CHAR[r.t];})[0];
  var land=(VILLAGES[c.village]||{}).n||'the border lands';
  return {n:c.name,v:c.village==='village_none'?'no village':vname(c.village),land:land,bio:c.bio||c.role||'',greet:h.greeting||'So you are the one.',warn:h.warning||'Do not get in my way.',conf:h.conflict||'Let us settle this later.',praise:h.praise||'Not bad.',fav:h.ask_favour||'Meet me and we will see who is stronger.',
    tech:te[0]||'their strongest jutsu',t0:tr[0]||'proud',t1:tr[1]||tr[0]||'patient',t2:tr[2]||tr[0]||'dangerous',p:rl?CHAR[rl.t].name:'an old comrade',pt:rl?rl.type:'old ties'};}
function srkFill(s,V){return String(s).replace(/\{(\w+)\}/g,function(m,k){return V[k]!=null?V[k]:m;});}
function srkEnemy(c){var lv=Math.max(1,Math.round(TIER_LV.S*0.8+S.level*0.2)),tech=(c.techs||[]).filter(function(t){return D.techs[t];});
  return {name:c.name,lv:lv,base:TIER_STAT.S,techs:tech,kg:c.kg||[],mku:MKU.canon(c.id),cid:c.id,canon:1,tier:'S'};}
/* run the next storyline of an S-rank enemy */
function srkNext(cid,forced){var st=srkEnsure(),c=CHAR[cid];if(!c)return false;var s=st[cid]||(st[cid]={a:0,last:0});if(s.a>=SRK_ARCS.length)return false;
  var A=SRK_ARCS[s.a];if((RANK_IDX[S.rank]||0)<A.r&&!forced)return false;var V=srkVars(c);s.last=curYear();if(!isMet(c))meetChar(c.id,'their storyline');
  queueModal({title:'📜 '+c.name+' · '+(s.a+1)+'/10 · '+A.t,text:srkFill(A.x,V),choices:A.c.map(function(o){return {text:srkFill(o[0],V),fn:function(){srkDo(c,s,o[1],o[2],V);}};})});return true;}
function srkDo(c,s,kind,o,V){var n=npc(c.id);s.a++;
  function done(t,cls){if(o.rel)n.rel=clamp((n.rel||0)+o.rel,-100,100);if(o.rep)S.rep+=o.rep;if(o.xp)gainXP(o.xp,c.name+'’s story');if(o.ins)s.ins=(s.ins||0)+o.ins;
    if(o.mt&&typeof mtAdd==='function'){try{mtAdd(mtTrack({rank:'A',technique_ids:c.techs||[]})||'clan',o.mt);}catch(e){}}
    log('📜 '+c.name+' ('+s.a+'/10): '+t,cls||'info');if(o.final)s.done=curYear();save();}
  if(kind==='skip'){s.a--;s.skip=(s.skip||0)+1;if(s.skip>=2){s.a++;s.skip=0;log('📜 You let '+c.name+'’s trail go cold.','info');}return;}
  if(kind==='talk'){if(o.cost){if(S.ryo<o.cost){s.a--;toast('Not enough ryō');return;}S.ryo-=o.cost;}
    if(o.chance&&R()>o.chance){log('📜 '+c.name+' was not in the mood to talk.','bad');return srkFight(c,s,{win:'You won the fight that followed.',hold:'You held '+c.name+' off.'},V,done);}
    if(o.ryo)S.ryo+=o.ryo;return done(srkFill(o.line,V),'good');}
  if(kind==='fight')return srkFight(c,s,o,V,done);}
function srkFight(c,s,o,V,done){var ins=Math.min(3,s.ins||0);
  fight({kind:'duel',rank:'S',title:'📜 '+c.name+' — '+SRK_ARCS[Math.max(0,s.a-1)].t,enemy:srkEnemy(c),lethal:true,deathChance:0.12,deathCause:'Killed by '+c.name,srk:c.id,insight:ins,
    onEnd:function(res){if(res==='win'){if(o.ryo)S.ryo+=o.ryo;S.rep+=5;done(srkFill(o.win||'You won.',V),'good');}
      else if(res==='hold'||res==='draw')done(srkFill(o.hold||'You held them off.',V),'info');
      else if(res==='flee'){log('📜 You fled from '+c.name+'.','bad');}
      else log('📜 '+c.name+' beat you.','bad');}});}
/* insight from the storylines softens the S-rank enemy a little in the fight */
var _srkNC=newCombat; newCombat=function(spec){var c=_srkNC(spec);try{if(spec&&spec.insight&&c.e){var k=1-0.06*spec.insight;c.e.maxhp=Math.round(c.e.maxhp*k);c.e.hp=Math.min(c.e.hp,c.e.maxhp);c.e.start=c.e.hp;c.log.push('📖 What you learned about '+c.e.name+' helps you (enemy HP −'+Math.round(6*spec.insight)+'%).');}}catch(e){}return c;};
/* take a beaten S-rank enemy prisoner (any fight against them) */
var _srkFin=finish; finish=function(c,res){var was=c&&c.over,sp=c&&c.spec,en=sp&&sp.enemy,cid=en&&(en.cid||sp.srk),k0=cid&&S.killed?S.killed[cid]:null;var r=_srkFin.apply(this,arguments);try{
  if(!was&&res==='win'&&cid&&CHAR[cid]&&srkIsEnemy(CHAR[cid])&&!sp.spar&&!srkCaptive(cid)&&!(S.killed&&S.killed[cid]!=null)&&S.alive){var ch=CHAR[cid];
    queueModal({title:'⛓️ '+ch.name+' is beaten',text:ch.name+' is down and cannot fight on. What now?',choices:[
      {text:'⛓️ Take them prisoner',fn:function(){srkCapture(cid);}},{text:'🕊️ Let them go',fn:function(){var n=npc(cid);if(!n.mt){n.met=1;n.mt={how:'spared after battle',y:curYear()};}n.rel=clamp((n.rel||0)+12,-100,100);log('🕊️ You let '+ch.name+' go. They will not forget it.','info');}}]});}}catch(e){if(window.SL_DEBUG)throw e;}return r;};
function srkCapture(cid){var c=CHAR[cid];srkEnsure();if(!isMet(c))meetChar(cid,'taken prisoner');var n=npc(cid);if(!n.mt){n.met=1;n.mt={how:'taken prisoner',y:curYear()};}n.rel=Math.min(n.rel||0,-30);
  S.captives.push({id:cid,cid:cid,name:c.name,title:c.role||'',v:c.village,y:curYear(),srk:1,trust:0,acts:0});S.rep+=8;gainXP(150,'capturing '+c.name);
  log('⛓️ You took '+c.name+' prisoner. They sit in a sealed cell in '+vname(S.village)+'.','good');save();}
/* the prison: build a relationship */
var SRK_PA=[['talk','💬 Talk'],['meal','🍱 Share a meal'],['story','📖 Ask about their life'],['interrogate','🧠 Interrogate'],['train','🥋 Train together'],['gift','🎁 Bring a gift (1,000)'],['free','🕊️ Set them free'],['recruit','🤝 Ask them to join you'],['court','💞 Ask them out'],['trade','💱 Trade them back (ryō)']];
function srkPrisonHTML(){srkEnsure();var L=S.captives.filter(function(p){return p.cid&&!p.gone;});
  if(!L.length)return '<div class="muted">No S-rank prisoners. Beat an S-rank enemy and take them prisoner.</div>';
  return L.map(function(p){var c=CHAR[p.cid],n=npc(p.cid),e=socEmo(n.rel||0,n);return '<div class="card"><b>⛓️ '+esc(p.name)+'</b> <span class="chip">since '+p.y+'</span> '+socEmoChip(e)+relBar(Math.round(n.rel||0))+
    '<div class="muted">Trust '+p.trust+'/100 · '+esc(c&&c.role||'')+' · actions left this year: '+Math.max(0,3-(p.acts||0))+'</div><div class="wd-b">'+
    SRK_PA.map(function(a){return '<button class="chip actchip" data-pa="'+a[0]+'|'+p.cid+'"'+(srkPAok(p,a[0])?'':' disabled')+'>'+a[1]+'</button>';}).join('')+'</div></div>';}).join('');}
function srkPAok(p,a){var n=npc(p.cid);if((p.acts||0)>=3)return false;if(a==='train')return n.rel>=20;if(a==='recruit')return n.rel>=60&&p.trust>=50;if(a==='court'){var c=CHAR[p.cid];return n.rel>=40&&p.trust>=30&&S.age>=16&&c&&typeof courtable==='function'&&courtable(c);}if(a==='gift')return S.ryo>=1000;return true;}
function srkPA(a,cid){var p=srkCaptive(cid),c=CHAR[cid];if(!p||!c||!srkPAok(p,a))return;var n=npc(cid),V=srkVars(c),h=c.hooks||{};p.acts=(p.acts||0)+1;
  function rel(d){n.rel=clamp((n.rel||0)+d,-100,100);}function tr(d){p.trust=clamp(p.trust+d,0,100);}var line='';
  if(a==='talk'){var ok=R()<0.45+(n.rel+100)/400;rel(ok?ri(3,7):-1);tr(ok?ri(2,5):0);line=ok?c.name+': “'+(h.praise||'You are persistent.')+'”':c.name+' stares at the wall and says nothing.';}
  if(a==='meal'){rel(ri(4,8));tr(ri(3,6));line='You eat together in silence. '+c.name+' finishes every bite.';}
  if(a==='story'){if(n.rel<-10){rel(-2);line=c.name+': “'+(h.warning||'Leave me be.')+'”';}else{rel(ri(3,6));tr(ri(4,8));line=c.name+' tells you about their life: '+(c.bio||'')+'';}}
  if(a==='interrogate'){rel(-ri(8,14));tr(-ri(5,10));var g=ri(2000,8000);S.ryo+=g;gainXP(80,'interrogating '+c.name);S.rep+=1;line='You break a few secrets out of '+c.name+' (+'+fmt(g)+' ryō in intelligence). They hate you a little more.';}
  if(a==='train'){rel(ri(5,9));tr(ri(3,6));gainXP(120,'training with '+c.name);if(typeof mtAdd==='function'){try{mtAdd(mtTrack({rank:'A',technique_ids:c.techs||[]})||'clan',35);}catch(e){}}line=c.name+' shows you a few moves through the bars. “'+(h.ask_favour||'Again.')+'”';}
  if(a==='gift'){S.ryo-=1000;rel(ri(6,10));tr(ri(2,5));line=c.name+' accepts the gift without a word, but keeps it.';}
  if(a==='free'){p.gone='freed';rel(35);n.st=n.rel>=40?'friend':n.st;S.rep=Math.max(0,S.rep-4);line='You open the cell. '+c.name+' looks at you for a long time. “I owe you.”';srkStory(cid,1);}
  if(a==='recruit'){if(R()<0.35+p.trust/200){p.gone='joined';n.st='friend';rel(20);S.recruits=S.recruits||[];S.recruits.push({cid:cid,y:curYear()});S.rep+=10;line=c.name+' agrees to fight for '+vname(S.village)+'. The village does not know whether to cheer or panic.';}else{rel(-3);line=c.name+': “Not yet.”';}}
  if(a==='court'){if(typeof courtChar==='function'){p.acts--;save();courtChar(cid);return srkPrison();}}
  if(a==='trade'){var gg=ri(20000,50000);p.gone='traded';S.ryo+=gg;line='You trade '+c.name+' back to '+V.v+' for '+fmt(gg)+' ryō.';if(S.world&&S.world.rel&&c.village in S.world.rel)S.world.rel[c.village]=clamp(S.world.rel[c.village]+15,-100,100);}
  if(typeof socSet==='function'){try{socSet(n,n.rel>=40?'happy':n.rel<=-35?'angry':n.rel<=-10?'sad':'neutral');}catch(e){}}
  log('⛓️ '+line,a==='interrogate'?'bad':'info');save();srkPrison(line);}
function srkStory(cid,boost){var s=srkEnsure()[cid]||(S.srk[cid]={a:0,last:0});if(boost&&s.a<SRK_ARCS.length-1)s.a++;}
function srkPrison(msg){if(HEADLESS)return;modalOn=true;var h='<h3>⛓️ Prisoners</h3>'+(msg?'<div class="card">'+esc(msg)+'</div>':'')+srkPrisonHTML()+'<button class="btn" id="pa-x" style="margin-top:8px">Close</button>';
  $('mbox').innerHTML=h;$('modal').classList.add('on');
  Array.prototype.forEach.call($('mbox').querySelectorAll('[data-pa]'),function(b){b.onclick=function(){var q=b.getAttribute('data-pa').split('|');srkPA(q[0],q[1]);};});
  $('pa-x').onclick=function(){modalOn=false;nextModal();render();};}
function srkList(){if(HEADLESS)return;modalOn=true;var pool=srkPool(),st=srkEnsure();pool.sort(function(a,b){return ((st[b.id]||{}).a||0)-((st[a.id]||{}).a||0);});
  var h='<h3>📜 S-rank storylines</h3><div class="muted">Each S-rank enemy has 10 storylines. Pursuing one uses an action. Chūnin and up.</div>'+
    pool.map(function(c){var s=st[c.id]||{a:0},A=SRK_ARCS[s.a],ok=A&&(RANK_IDX[S.rank]||0)>=A.r&&S.actions>0&&S.alive;
      return '<div class="card"><b>'+esc(c.name)+'</b> <span class="muted">'+esc(srkRogue(c)?'rogue':vname(c.village))+'</span><div class="wm-row"><div class="wm-bar"><i class="wm-w" style="width:'+s.a*10+'%"></i></div><span class="wm-lb">'+s.a+'/10</span></div>'+
        (A?'<button class="chip actchip" data-sk="'+c.id+'"'+(ok?'':' disabled')+'>Next: '+esc(A.t)+'</button>':'<span class="chip ok">story complete</span>')+'</div>';}).join('')+
    '<button class="btn" id="sk-p">⛓️ Prisoners ('+S.captives.filter(function(p){return p.cid&&!p.gone;}).length+')</button><button class="btn" id="sk-x">Close</button>';
  $('mbox').innerHTML=h;$('modal').classList.add('on');
  Array.prototype.forEach.call($('mbox').querySelectorAll('[data-sk]'),function(b){b.onclick=function(){if(!useAction())return;modalOn=false;srkNext(b.getAttribute('data-sk'));save();render();};});
  $('sk-p').onclick=function(){srkPrison();};$('sk-x').onclick=function(){modalOn=false;nextModal();render();};}
/* yearly: storylines find you; prisoners may escape or be rescued */
function srkYear(){if(!S||!S.alive)return;srkEnsure();S.captives.forEach(function(p){if(!p.cid||p.gone)return;p.acts=0;var n=npc(p.cid),c=CHAR[p.cid];
    if(!c||!canonAlive(p.cid,curYear())){p.gone='died';log('🕯️ '+p.name+' died in captivity.','info');return;}
    var esc2=clamp(0.12-(n.rel||0)/800-p.trust/900,0.02,0.25);if(R()<esc2){p.gone='escaped';n.rel=clamp((n.rel||0)-10,-100,100);log('💨 '+p.name+' broke out of their cell and escaped!'+(n.rel>20?' They left a note: “Thank you for the meals.”':''),'bad');}});
  if((RANK_IDX[S.rank]||0)>=3&&S.age>=14&&R()<0.3){var pool=srkPool(),st=S.srk,cur=pool.filter(function(c){var s=st[c.id];return s&&s.a>0&&s.a<10;});var c=cur.length&&R()<0.7?pickA(cur):pool.length?pickA(pool):null;if(c)srkNext(c.id);}}
var _srkAge=ageUp; ageUp=function(){var a=S&&S.age;var r=_srkAge.apply(this,arguments);if(S&&S.alive&&S.age!==a){try{srkYear();}catch(e){if(window.SL_DEBUG)throw e;}}return r;};
var _srkMenu=menu; menu=function(){_srkMenu();var cl=$('m-close');if(!cl||!S)return;cl.insertAdjacentHTML('beforebegin','<button class="btn" id="m-srk">📜 S-rank storylines & prisoners</button>');$('m-srk').onclick=function(){$('menu').classList.remove('on');srkList();};};
combatAPI.newCombat=newCombat;combatAPI.finish=finish;
