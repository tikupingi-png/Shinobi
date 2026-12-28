/* ---------- allout.js (v0.5.8): an all-out battle in every war ----------
   Inlined after teamwar.js (ALLOUT placeholder).
   - Every war your village fights has at least one all-out battle: each war year there is a 50% chance, and the second war year is certain if
     it has not happened yet. It arrives when you age up (Genin and up), and it waits in the War tab if you skip it.
   - You choose who to fight: the enemy's key shinobi still alive and their battle captains, all with power levels. Or hold the line at the rear.
   - It is a team battle (teamwar.js): the whole army on both sides, matched by power. Winning swings that front by +15 (losing: -10).
   - 50% chance of an awakening in the battle: an unawakened bloodline wakes up, a Sharingan gains a tomoe, a full Sharingan can become a
     Mangekyō if a comrade falls, other bloodlines jump a stage; v0.5.92: a clan bloodline can wake (30%) or your clan tree grows; clanless: the track you use most.
   - Survivors: dōjutsu level (+15 eye mastery), chance of a chakra-metal weapon and a war artifact, and ryō.
   State: S.wt.ao={warKey:year fought}, S.wt.aoP={k,v,y} (pending battle). */
var AO_WEAP={A:['Chakra-metal tantō','Chakra-metal war fan','Chakra-blade kunai set'],S:['Chakra-metal greatsword','Thunder-forged chakra blade','Chakra-metal twin swords']};
var AO_ART={A:['Battle-standard of the fallen captain','Cracked forehead protector of a hero','War scroll case'],S:['Ancient sealing urn','Sage’s prayer beads','Commander’s chakra-metal seal']};
function aoS(){var t=wtS();if(!t)return null;if(!t.ao||typeof t.ao!=='object'||Array.isArray(t.ao))t.ao={};if(t.aoP&&(typeof t.aoP!=='object'||!wtWar(t.aoP.k)))t.aoP=null;return t;}
/* you fight where you serve: a battle at another front is not yours */
function aoMine(p){var m=wtPost();return !m||m.war.k===p.k&&m.v===p.v;}
function aoPending(){var t=aoS();return t&&t.aoP&&t.aoP.y===curYear()&&aoMine(t.aoP)?t.aoP:null;}
/* yearly roll: one battle per war, 50% each year, certain by the second year */
function aoYear(){if(!S||!S.alive||!wtCanAct())return;var t=aoS();if(t.aoP&&t.aoP.y!==curYear())t.aoP=null;if(t.aoP)return;
  /* v0.5.24 (Tiku: more all-out war): every war year brings one all-out battle, on a front that has not had one yet (your own front first);
     once every front has had one, your front can have another (50%). */
  wtWars().forEach(function(war){if(t.aoP)return;var p=wtPost(),mine=p&&p.war.k===war.k?p.v:null;if(p&&!mine)return;
    var fresh=(mine?[mine]:war.fronts).filter(function(v){return !t.ao[war.k+'#'+v];});var v=mine&&fresh.indexOf(mine)>=0?mine:fresh.length?pickA(fresh):(R()<0.5*(typeof wyBoost==='function'?wyBoost():1)?(mine||pickA(war.fronts)):null);
    if(!v)return;t.aoP={k:war.k,v:v,y:curYear()};aoOffer();});}
function aoFoes(war,v){var L=[];wtKeys(war).forEach(function(q){if(!q.dead&&q.v===v)L.push({n:wtKeyName(q),cid:q.cid,tier:q.t,key:q,pl:q.cid?tmPL({cid:q.cid}):tmPL({tier:q.t})});});L.sort(function(a,b){return b.pl-a.pl;});
  tmCanon(v,Math.max(0,4-L.length),L.map(function(f){return f.cid;})).forEach(function(c){L.push(c);});
  var V=VILLAGES[v]||{};[['battle captain','A'],['ANBU commander','A'],['vanguard Jōnin','B']].forEach(function(c){if(L.length<4)L.push({n:(V.s||vname(v))+' '+c[0],tier:c[1],pl:Math.round(TM_TIER[c[1]]*(0.85+R()*0.3))});});
  return L.slice(0,4);}
function aoOffer(){var p=aoPending();if(!p)return;var war=wtWar(p.k);if(!war)return;var v=war.fronts.indexOf(p.v)>=0?p.v:war.fronts[0];var foes=aoFoes(war,v);
  var ch=foes.map(function(f){return {text:'⚔️ Fight '+(window.FRONTLINE?FRONTLINE.icon(war.k,v,f):'')+f.n+' ('+f.tier+' · ⚡'+f.pl+')',fn:function(){aoFight(war,v,foes,f);}};});
  ch.push({text:'🛡️ Hold the line at the rear (no duel)',fn:function(){aoFight(war,v,foes,null);}});
  ch.push({text:'⏳ Not yet (it waits in the War tab this year)',fn:function(){}});
  wtQ({title:'🔥 The all-out battle',tag:war.n,text:'Both armies meet at the '+wtFrontName(war,v)+'. Everyone fights. Choose your opponent: the battle is decided by both whole armies, matched by power, and your squads fight through two positions before your chosen opponent. Your power: ⚡'+tmMyPL()+'.\nAwakenings happen in battles like this one.',choices:ch});}
function aoFight(war,v,foes,f){var t=aoS();if(t.aoD===curYear()+'#'+war.k+'#'+v)return;t.aoD=curYear()+'#'+war.k+'#'+v;t.ao[war.k+'#'+v]=curYear();t.ao[war.k]=curYear();t.aoP=null;
  var us=tmOurTeam(v,7),them=foes.slice();tmCanon(v,2,foes.map(function(o){return o.cid;})).forEach(function(o){them.push(o);});while(them.length<8)them.push(tmGeneric(v,R()<0.4?2:1));them.forEach(function(o){o.pl=o.pl||tmPL(o);});
  if(!f){var r=tmResolve(us,them,'none',them[0]);r.lines[0]='🛡️ You held the line at the rear';aoAfter(war,v,r,false);return;}
  var en=null;if(f.key){en=f.cid?stEnemy(f.key.n,f.cid,f.tier):genEnemy(f.tier,{generic:1});en.name=f.n;en.tier=f.tier;en.wtKey=war.k+'|'+f.key.id;en.tough=false;en.lv=Math.max(1,TIER_LV[f.tier]+(f.tier==='S'?4:1));if(!f.cid)wtTitled(en,f.tier);}
  wdBattleLine(war,v,function(field){tmBattle({title:field[0]+' · '+field[7]+' — '+wtFrontName(war,v),v:v,us:us,them:them,foe:f,enemy:en,rank:f.tier,deathChance:0.07,deathCause:'Fell in the all-out battle of the '+war.n,noKS:!f.key,noReport:true,
    onDone:function(r){aoAfter(war,v,r,true);}});});}
function aoAfter(war,v,r,duel){if(!S||!S.alive)return;var w2=wtWar(war.k);if(w2&&w2.fronts.indexOf(v)>=0)wtNudge(w2,v,r.win?15:-10,r.win?'the all-out battle was won':'the all-out battle was lost');
  var out=[];if(R()<0.5*(typeof wyBoost==='function'?wyBoost():1)){var a=aoAwaken(r);if(a)out.push('✨ '+a);}
  var eye=Object.keys(S.kg||{}).filter(function(id){return /sharingan$|byakugan|rinnegan$|tenseigan|ketsuryugan/.test(id)&&D.kgs[id]&&id!=='kg_mangekyo_sharingan';})[0];
  if(eye){addMastery(eye,15);out.push('👁️ '+D.kgs[eye].name+' +15 mastery');}
  var rk=r.win?'S':'A',iv=inv();
  if(R()<(r.win?0.5:0.25)*(typeof wyBoost==='function'?wyBoost():1)){var wv=Math.round(RW.gearV.weapon[rk]*(1.1+R()*0.3)*10)/10,wn=pickA(AO_WEAP[rk]),ow=iv.gear.weapon;if(!ow||wv>ow.v){iv.gear.weapon={n:wn,v:wv,r:rk};out.push('🗡️ Weapon: '+wn+' (+'+wv+'% attack)');}else{S.ryo+=Math.round(wv*60);out.push('🗡️ '+wn+' (weaker than yours, sold)');}}
  if(R()<(r.win?0.35:0.15)*(typeof wyBoost==='function'?wyBoost():1)){var av=Math.round(RW.gearV.charm[rk]*(1.1+R()*0.3)*10)/10,an=pickA(AO_ART[rk]),oc=iv.gear.charm;if(!oc||av>oc.v){iv.gear.charm={n:an,v:av,r:rk};out.push('🏺 Artifact: '+an+' (+'+av+' evasion)');}else{S.ryo+=Math.round(av*200);out.push('🏺 '+an+' (sold)');}}
  var ry=r.win?ri(8000,20000):ri(2000,5000);S.ryo+=ry;out.push('💰 +'+fmt(ry)+' ryō');if(r.win){S.rep+=4;if(typeof addMerit==='function')addMerit(2);}
  log('🔥 You survived the all-out battle of the '+war.n+'. '+out.join(' · '),r.win?'good':'info');
  if(!HEADLESS)wtQ({title:(r.win?'🏆':'💀')+' All-out battle',html:tmReportHTML(r.us||[],r.them||[],r)+'<div class="card rw" style="margin-top:8px"><b>🎁 You survived</b>'+out.map(function(x){return '<div>'+esc(x)+'</div>';}).join('')+'</div>',choices:[{text:'🎁 Keep what you took and rest',fn:function(){S.health=clamp((S.health||50)+5,0,100);}},{text:'🤝 Share your spoils with the wounded',fn:function(){var g=Math.min(S.ryo||0,1500);S.ryo=(S.ryo||0)-g;S.rep=(S.rep||0)+2;S.happiness=clamp((S.happiness||50)+3,0,100);log('🤝 You shared '+fmt(g)+' ryō of your spoils with the wounded.','good');}}]});
  save();}
function aoAwaken(r){var why='In the chaos of the all-out battle,';
  var ds=Object.keys(S.destiny||{}).filter(function(id){return !hasKG(id)&&D.kgs[id]&&id.indexOf('mangekyo')<0&&id.indexOf('eternal')<0&&!(KG_REQ[id]&&!KG_REQ[id]());});
  if(ds.length){var id=pickA(ds);if(awaken(id,why))return 'Awakening: '+D.kgs[id].name;}
  if(hasKG('kg_sharingan')&&kgStage('kg_sharingan')<3){var st=D.kgs.kg_sharingan.stages,nx=st[kgStage('kg_sharingan')+1];addMastery('kg_sharingan',Math.max(5,(nx?nx.th:0)-S.kg.kg_sharingan.mastery));return 'Your Sharingan gains a tomoe';}
  var near=S.mkC||{},dear=(r.fallen||[]).filter(function(f){return Object.keys(near).some(function(k){return near[k]===f.n;});})[0]; // somebody close, not just anybody
  if(hasKG('kg_sharingan')&&!hasKG('kg_mangekyo_sharingan')&&!S.mk&&dear&&R()<0.7){S.trauma=clamp((S.trauma||0)+15,0,100);if(awaken('kg_mangekyo_sharingan','Your comrade '+dear.n+' fell beside you in the all-out battle, and the grief broke something open behind your eyes.'))return 'Mangekyō Sharingan';}
  var ks=Object.keys(S.kg||{}).filter(function(id){var k=D.kgs[id];return k&&k.stages&&S.kg[id].stage<k.stages.length-1&&id!=='kg_sharingan'&&id.indexOf('mangekyo')<0;});
  if(ks.length){var k=pickA(ks),s2=D.kgs[k].stages[S.kg[k].stage+1];addMastery(k,Math.max(5,(s2?s2.th:0)-S.kg[k].mastery));return D.kgs[k].name+' awakens further';}
  /* v0.5.92 (Tiku): war awakens your clan's bloodline. A clan bloodline you were not destined for can still wake (30%), otherwise
     the battle pushes your clan tree (Clan & Bloodline mastery, and the next clan jutsu it opens). No clan: the track you use most. */
  var cb=aoClanKG();if(cb.length&&R()<0.3){var c2=pickA(cb);if(awaken(c2,why+' the blood of your clan answers.'))return 'Bloodline awakening: '+D.kgs[c2].name;}
  if(S.clan&&S.clan!=='clanless'&&CLAN[S.clan]){var ct=aoClanPush();if(ct)return ct;}
  try{var mk=mtUsed();if(mk){mtAdd(mk,60,'all-out battle');return 'Breakthrough: '+mtName(mk).replace(/^\S+ /,'')+' mastery +60 (your strongest track)';}}catch(e){}
  return null;}
/* clan bloodlines this life could still wake (no Mangekyō/Eternal/Rinnegan, canon gates kept) */
var AO_NOKG=/mangekyo|eternal|rinnegan|tenseigan|ketsuryugan|rinne/;
function aoClanKG(){var c=CLAN[S.clan];if(!c||S.clan==='clanless')return [];return (c.awakening||[]).map(function(a){return a.kg_id;}).filter(function(id,i,L){return id&&L.indexOf(id)===i&&D.kgs[id]&&!hasKG(id)&&!AO_NOKG.test(id)&&!(KG_REQ[id]&&!KG_REQ[id]())&&!(id==='kg_sharingan'&&S.age<8);});}
function aoClanPush(){var full=mtGet('clan').lv>=5;if(!full)mtAdd('clan',60,'all-out battle');var got=null;
  try{var c=CLAN[S.clan];(c.nodes||[]).some(function(n){if(n.type==='passive'||S.learned[n.id]||mtTrack(n)!=='clan')return false;if(!nodeVisible(n)||LW.rule(n))return false;if(LW.raw(n.id)){got=n;return true;}return false;});}catch(e){if(window.SL_DEBUG)throw e;}
  if(full&&!got)return null;return 'Your clan blood stirs: '+(full?'':'🩸 Clan & Bloodline mastery +60')+(got?(full?'':' · ')+'learned '+got.name+' in the battle':'');}
/* tmResolve does not keep the teams; keep them for the report */
var _aoRes=tmResolve;tmResolve=function(us,them){var r=_aoRes.apply(this,arguments);r.us=us;r.them=them;return r;};
var _aoAge=ageUp;ageUp=function(){var a=S&&S.age;var r=_aoAge.apply(this,arguments);if(S&&S.alive&&S.age!==a){try{aoYear();}catch(e){if(window.SL_DEBUG)throw e;}}return r;};
var _aoHTML=wtHTML;wtHTML=function(){var h=_aoHTML.apply(this,arguments);try{var p=aoPending();if(p){var war=wtWar(p.k);if(war)h=h.replace('<h3>🎒 Your front</h3>','<div class="card"><b>🔥 The all-out battle is coming</b><div class="muted">Both armies meet at the '+esc(wtFrontName(war,p.v))+' this year.</div><button class="chip actchip" data-wt="ao">⚔️ Join the all-out battle</button></div><h3>🎒 Your front</h3>');}}catch(e){if(window.SL_DEBUG)throw e;}return h;};
var _aoAct=wtAct;wtAct=function(g){if(g==='ao'){aoOffer();if(!modalOn&&typeof nextModal==='function')nextModal();render();return;}return _aoAct.apply(this,arguments);};
WT.act=wtAct;window.AO={year:aoYear,offer:aoOffer,fight:aoFight,after:aoAfter,awaken:aoAwaken,foes:aoFoes,pending:aoPending,ensure:aoS};
