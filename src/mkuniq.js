/* ---------- p2e: unique Mangekyō abilities ----------
   Every Mangekyō user has ONE personal eye power on top of the pair patterns (Tiku: "there needs to be unique Mangekyō Sharingan ability").
   Canon owners (Itachi, Shisui, Madara, Sasuke, Kakashi, Obito, Izuna) use their canon powers as NPC fighters.
   A player Uchiha gets one rolled power at awakening (saved in S.mk.u = {id,m,uses}, permanent, never rerolled); old saves roll one on load, once.
   Each power has two tree nodes (the power, free at awakening, and a Mastery node), a combat action, and drawbacks: chakra, eye strain, a blindness risk that grows with use. EMS removes strain and blindness. */
var MKU_AB={ // kind = combat behaviour; pw = power multiplier on basePow; cp = chakra cost (% of max chakra); vs = eye strain per use; cd = cooldown (turns)
  // player pool: canon-style, with their own names (canon owners keep the exact signatures below)
  lunar_reverie:{n:'Lunar Reverie',from:'canon-style',kind:'trance',pw:1.5,cp:12,vs:9,cd:3,d:'Drags the foe into a silver-lit dream: mental damage and a chance to leave them stunned.'},
  ashen_pyre:{n:'Ashen Pyre',from:'canon-style',kind:'pyre',pw:1.3,cp:13,vs:10,cd:3,d:'A pale flame that clings and will not go out: damage plus a long burn.'},
  cinder_shaping:{n:'Cinder Shaping',from:'canon-style',kind:'shaper',pw:1.2,cp:11,vs:8,cd:3,d:'Bends black embers into a blade and a shell: damage and a flame shield.'},
  void_slip:{n:'Void Slip',from:'canon-style',kind:'phase',pw:1.0,cp:10,vs:8,cd:3,d:'Slips your body half out of the world: the next hit passes through you, then you strike back.'},
  silent_command:{n:'Silent Command',from:'canon-style',kind:'command',pw:0.5,cp:16,vs:12,cd:5,d:'One spoken thought the foe cannot refuse: they lose a turn and fight weaker after.'},
  // player pool: original
  mirror_break:{n:'Mirror Break',from:'original',kind:'reflect',pw:1.2,cp:11,vs:8,cd:3,d:'Shatters a mirror image of the foe\u2019s strike: you guard hard and throw the damage back.'},
  blood_tether:{n:'Blood Tether',from:'original',kind:'drain',pw:1.3,cp:12,vs:9,cd:3,d:'A red thread between your eye and the foe: damage that heals you.'},
  stilled_hours:{n:'Stilled Hours',from:'original',kind:'slow',pw:1.0,cp:12,vs:9,cd:4,d:'Thickens the foe\u2019s time: they slow and weaken while your own cooldowns shorten.'},
  hollow_echo:{n:'Hollow Echo',from:'original',kind:'siphon',pw:1.0,cp:9,vs:7,cd:3,d:'Hollows out the foe\u2019s chakra and echoes it back to you.'},
  rending_gaze:{n:'Rending Gaze',from:'original',kind:'pierce',pw:1.9,cp:15,vs:11,cd:4,d:'A gaze that tears straight through guards and shields.'},
  omen_sight:{n:'Omen Sight',from:'original',kind:'curse',pw:0.7,cp:11,vs:8,cd:4,d:'Marks the foe with an omen: their defence and attack fall, your crits sharpen.'},
  twin_moons:{n:'Twin Moons',from:'original',kind:'twin',pw:0.95,cp:13,vs:10,cd:3,d:'Two crescent cuts of light from both eyes in one breath.'},
  // canon signatures (NPCs only; the player pool uses the distinct names above)
  tsukuyomi:{n:'Tsukuyomi',from:'canon',kind:'trance',pw:1.7,cp:14,vs:12,cd:4,d:'A world of the user\u2019s making.'},
  amaterasu:{n:'Amaterasu',from:'canon',kind:'pyre',pw:1.5,cp:14,vs:12,cd:4,d:'Black flames that burn until nothing is left.'},
  enton:{n:'Enton: Kagutsuchi',from:'canon',kind:'shaper',pw:1.4,cp:12,vs:9,cd:3,d:'Shapes the black flames into blades and shields.'},
  kamui:{n:'Kamui',from:'canon',kind:'phase',pw:1.2,cp:11,vs:10,cd:3,d:'Warps through space; attacks pass through.'},
  kotoamatsukami:{n:'Kotoamatsukami',from:'canon',kind:'command',pw:0.6,cp:18,vs:16,cd:6,d:'The ultimate genjutsu: the target thinks they chose it.'},
  susanoo:{n:'Susanoo',from:'canon',kind:'bulwark',pw:1.3,cp:14,vs:0,cd:4,d:'A giant spectral warrior.'},
};
/* v0.5.39 new Mangekyō system (Tiku: "use the ones already in the game"): the player's eye power is one of the canon powers. The 12 invented
   powers above stay only so old saves can be converted (MKU_OLD); nobody new gets them. Amaterasu holders also gain Enton: Kagutsuchi at Adept. */
var MKU_POOL=['tsukuyomi','amaterasu','kamui','kotoamatsukami'];
var MKU_OLD={lunar_reverie:'tsukuyomi',stilled_hours:'tsukuyomi',hollow_echo:'tsukuyomi',omen_sight:'tsukuyomi',ashen_pyre:'amaterasu',cinder_shaping:'amaterasu',blood_tether:'amaterasu',rending_gaze:'amaterasu',twin_moons:'amaterasu',void_slip:'kamui',mirror_break:'kamui',silent_command:'kotoamatsukami'};
var MKU_OWNERS={char_itachi_uchiha:['tsukuyomi','amaterasu','susanoo'],char_shisui_uchiha:['kotoamatsukami'],char_obito_uchiha:['kamui'],char_kakashi_hatake:['kamui'],
  char_sasuke_uchiha:['amaterasu','enton','susanoo'],char_madara_uchiha:['susanoo'],char_izuna_uchiha:['susanoo']};
var MKU_STAGES=['Awakened','Adept','Master','Grandmaster'];
Object.keys(MKU_AB).forEach(function(k){MKU_AB[k].id=k;});
/* tree: two nodes per pool power (power = free at awakening, Mastery = learned with SP), injected once into the Uchiha tree; only the owner sees them */
function mkuInject(){
  var c=CLAN.clan_uchiha; if(!c||c._mku)return; c._mku=1;
  MKU_POOL.forEach(function(id){var a=MKU_AB[id],b='mangekyo_u_'+id,n1='st_mku_'+id,kgr=['kg_mangekyo_sharingan'];
    c.branches[b]='Mangekyō: '+a.n;
    c.nodes.push({id:n1,type:'technique',name:a.n,rank:'B',branch:b,requirements:{min_level:1,min_stats:{},kekkei_genkai:kgr},sp_cost:1,u:1,
        effects:[{text:a.d+' Costs '+a.cp+'% chakra, eye strain +'+a.vs+' per use, and a blindness risk that grows with every use. Awakened with your eyes; power grows with Eye mastery. Permanent.'}]},
      {id:n1+'_m',type:'technique',name:a.n+': Mastery',rank:'A',branch:b,requires:[n1],requirements:{min_level:45,min_stats:{chakra_reserve:60},kekkei_genkai:kgr},sp_cost:6,u:1,
        effects:[{text:'+25% power · −15% chakra · −1 turn cooldown · blindness risk grows half as fast.'}]});
  });
}
mkuInject();
function mkuHas(){return !!(S&&S.mk&&S.mk.u&&MKU_AB[S.mk.u.id]);}
function mkuMastered(){return mkuHas()&&!!S.learned['st_mku_'+S.mk.u.id+'_m'];}
function mkuStage(m){return Math.min(3,Math.floor((m||0)/25));}
function mkuEMS(){return hasKG('kg_eternal_mangekyo_sharingan');}
function mkuCost(a,f,mast){return Math.max(1,Math.round(f.maxch*a.cp/100*(mast?0.85:1)));}
function mkuRisk(){ // chance per use that the eyes give out; grows with lifetime uses and with strain; Mastery slows the growth
  if(!mkuHas()||mkuEMS())return 0; return clamp(((S.strain||0)-70)/200,0,0.25);} // v0.5.39: one strain rule (risk only above 70 strain, see msys.js)
function mkuRoll(why){
  if(!S||!S.mk||S.mk.u)return null;
  var f=typeof window!=='undefined'&&window.SL_FORCE_MKU,id=(f&&MKU_AB[f]&&MKU_POOL.indexOf(f)>=0)?f:pickA(MKU_POOL),a=MKU_AB[id];
  S.mk.u={id:id,m:0,uses:0,gen:S.gen};
  var n=findNode('st_mku_'+id); if(n&&!S.learned[n.id])S.learned[n.id]=1; // the power itself is free; Mastery is learned with SP
  if(why==='migrate')log('👁️ Your Mangekyō has settled into one personal power: '+a.n+' ('+a.d+')','kg');
  else log('🩸 Your Mangekyō carries one power no one else has: '+a.n+'.','kg');
  queueModal({title:'🩸 Mangekyō power: '+a.n,text:a.d+'\n\nAlongside your two pattern abilities, your eyes hold '+a.n+'. It is yours for life.'+(id==='amaterasu'?' At Adept eye mastery (25) you can also shape the black flames: Enton: Kagutsuchi.':'')+(id==='kotoamatsukami'?' It ends a fight outright (your one fight-ender), then needs 10 years to recharge.':'')+'\n\nSusanoo grows with your eye mastery: Ribcage now, Skeletal at 25, Armoured at 50, Perfect with the Eternal Mangekyō.\n\nEach use costs '+a.cp+'% chakra and +'+a.vs+' eye strain. Strain fades each year; above 70 strain every use risks blindness. An Eternal Mangekyō ends strain and blindness.',choices:[{text:'Accept your eyes'}]});
  return a;
}
function mkuChildClean(s){ // a new generation (heir / Switch to child) never carries the parent's power or unique-power nodes
  if(!s)return s; if(s.mk&&s.mk.u&&s.mk.u.gen!=null&&s.mk.u.gen!==s.gen)delete s.mk.u;
  if(s.learned&&!(s.mk&&s.mk.u))Object.keys(s.learned).forEach(function(k){if(k.indexOf('st_mku_')===0)delete s.learned[k];});
  return s;}
function mkuMigrate(){ // v0.5.39: an invented power from an older save becomes its canon twin, keeping mastery and uses
  var u=S.mk.u,nw=MKU_OLD[u.id];if(!nw)return;var old=MKU_AB[u.id];
  ['','_m'].forEach(function(x){if(S.learned&&S.learned['st_mku_'+u.id+x]){delete S.learned['st_mku_'+u.id+x];S.learned['st_mku_'+nw+x]=1;}});
  u.id=nw;if(S.learned)S.learned['st_mku_'+nw]=1;
  log('🩸 New Mangekyō system: your '+old.n+' is now '+MKU_AB[nw].n+' (mastery '+(u.m||0)+' kept).','kg');
  queueModal({title:'🩸 Mangekyō updated',text:'The Mangekyō now uses the real canon powers. Your '+old.n+' became '+MKU_AB[nw].n+'. Your mastery ('+(u.m||0)+') and your two pattern abilities stay.\n\n'+MKU_AB[nw].d,choices:[{text:'Continue'}]});}
function mkuEnsure(s){var keep=S;S=s;try{if(S&&S.mk&&S.mk.u&&MKU_OLD[S.mk.u.id])mkuMigrate();
    if(S&&S.mk&&S.mk.u2&&!MKU_AB[S.mk.u2])delete S.mk.u2;
    if(S&&S.mk&&S.mk.u&&!(MKU_AB[S.mk.u.id]&&MKU_POOL.indexOf(S.mk.u.id)>=0)){delete S.mk.u;} // saved power with an unknown id: repaired by one fresh roll
    if(S&&S.mk&&!S.mk.u)mkuRoll('migrate');}finally{S=keep;}return s;} // old saves with a Mangekyō and no power: one roll, once
/* ---- combat ---- */
function mkuFire(c,f,o,a,stg,mast,pl){
  var A=pl?'You':f.name,T=pl?o.name:'you',pw=basePow(f.lv)*a.pw*(1+0.28*stg)*(mast?1.25:1),k=a.kind,txt=[],r;
  function hit(m,nd){var x=dealDamage(c,f,o,pw*m,'genjutsu',nd!==false);txt.push(x.dodged?'dodged':x.dmg+' damage');return x;}
  if(k==='trance'){r=hit(1);if(R()<0.55+0.1*stg){o.skip=Math.max(o.skip,stg>=2?2:1);txt.push(T+' '+(pl?'is':'are')+' lost in the illusion (stunned)');}}
  else if(k==='pyre'){hit(0.8);o.dots.push({pct:0.045,t:3+Math.floor(stg/2)});txt.push('burning');}
  else if(k==='shaper'){hit(0.8);var sv=Math.round(f.maxhp*(0.10+0.03*stg)*(mast?1.25:1));f.shield+=sv;f.shT=Math.max(f.shT,3);txt.push('+'+sv+' shield');}
  else if(k==='phase'){hit(0.7);f.phase=2;txt.push('the next hit passes through');}
  else if(k==='command'){hit(1);var p=0.7+0.08*stg;if(R()<p){o.skip=Math.max(o.skip,1);addMod(o,'atk',-25,3);txt.push('the order lands: no action, then weaker');}else txt.push('the order is resisted');}
  else if(k==='reflect'){hit(0.8);f.refl=0.4;f.reflT=2;f.guard=Math.max(f.guard>1?0.6:f.guard,0.6);txt.push('guarding 60% of the next hit');}
  else if(k==='drain'){r=hit(1);if(r&&r.dmg>0){var hl=Math.round(r.dmg*0.5);f.hp=Math.min(f.maxhp,f.hp+hl);txt.push('heals '+hl);}}
  else if(k==='slow'){hit(0.8);addMod(o,'dodge',-20,3);addMod(o,'atk',-15,3);Object.keys(f.cds).forEach(function(q){if(f.cds[q]>0)f.cds[q]--;});txt.push('time thickens around them');}
  else if(k==='siphon'){hit(0.8);var dr=Math.min(o.ch,Math.round(o.maxch*0.3));o.ch=Math.max(0,o.ch-dr);f.ch=Math.min(f.maxch,f.ch+Math.round(dr*0.7));txt.push('drains '+dr+' chakra');}
  else if(k==='pierce'){var g0=o.guard,s0=o.shield;o.guard=0;o.shield=0;hit(1);o.guard=g0;o.shield=s0;txt.push('ignores guards and shields');}
  else if(k==='curse'){hit(1);addMod(o,'def',-30,4);addMod(o,'atk',-20,4);if(!f.omen){f.crit+=0.08;f.omen=1;}txt.push('an omen settles on them');}
  else if(k==='twin'){hit(1);hit(1);}
  else if(k==='bulwark'){hit(0.8);var bs=Math.round(f.maxhp*0.22);f.shield+=bs;f.shT=Math.max(f.shT,3);f.guard=Math.max(f.guard>1?0.6:f.guard,0.5);txt.push('a spectral guardian (+'+bs+' shield)');}
  c.log.push('🩸 '+A+' use'+(pl?'':'s')+' '+a.n+' — '+txt.join(', ')+'.');
}
function mkuEyes(){ // the player's unique power as a combat action (same shape as the pair eyes, so the existing menus and auto-fight pick it up)
  if(!mkuHas()||S.blind)return null; var a=MKU_AB[S.mk.u.id],mast=mkuMastered(),mx=chFor(S.level,S.stats.chakra_reserve);
  var stages=MKU_STAGES.map(function(n){return {name:n,cc:Math.max(1,Math.round(mx*a.cp/100*(mast?0.85:1))),vs:a.vs};});
  var out=[{id:'eye:u',name:a.n,eye:{stages:stages},m:function(){return S&&S.mk&&S.mk.u?S.mk.u.m||0:0;},side:0,uq:true}];
  function extra(key,id){var b=MKU_AB[id];if(!b)return;out.push({id:key,name:b.n,eye:{stages:MKU_STAGES.map(function(n){return {name:n,cc:Math.max(1,Math.round(mx*b.cp/100)),vs:b.vs};})},m:function(){return S&&S.mk&&S.mk.u?S.mk.u.m||0:0;},side:0,uq:true});}
  if(S.mk.u.id==='amaterasu'&&mkuStage(S.mk.u.m)>=1)extra('eye:k','enton');
  if(S.mk.u2&&S.mk.u2!==S.mk.u.id)extra('eye:i',S.mk.u2);
  return out;
}
function mkuUsePlayer(c,f,o){
  var a=MKU_AB[S.mk.u.id],mast=mkuMastered(),stg=mkuStage(S.mk.u.m),cc=mkuCost(a,f,mast);
  f.ch-=cc; f.cds['eye:u']=Math.max(1,a.cd-(mast?1:0)); if(!mkuEMS())f.strain=Math.min(120,f.strain+a.vs);
  mkuFire(c,f,o,a,stg,mast,true);
  S.mk.u.uses=(S.mk.u.uses||0)+1; S.mk.u.m=clamp(S.mk.u.m+2,0,100);
  // v0.5.39: blindness is rolled once per eye use from fight strain in msys.js
}
function mkuNpcReady(f,id){var a=MKU_AB[id];return a&&f.ch>=Math.round(f.maxch*a.cp/100)&&!(f.cds['mku:'+id]>0);}
function mkuAiPick(f){var ready=(f.mku||[]).filter(function(id){return mkuNpcReady(f,id);});if(ready.length&&R()<0.4)return 'mku:'+pickA(ready);return null;}
function mkuUseNpc(c,f,o,id){var a=MKU_AB[id];if(!a)return;f.ch-=Math.round(f.maxch*a.cp/100);f.cds['mku:'+id]=a.cd;mkuFire(c,f,o,a,2,false,false);}
function mkuTrain(){if(!mkuHas())return;S.mk.u.m=clamp(S.mk.u.m+ri(5,9),0,100);log('Trained '+MKU_AB[S.mk.u.id].n+' (mastery '+S.mk.u.m+').','kg');}
/* ---- people / views ---- */
function mkuCanon(cid){return (MKU_OWNERS[cid]||[]).slice();}
function mkuNames(ids){return ids.map(function(i){return MKU_AB[i].n;}).join(' · ');}
function mkuCharLine(cid){var o=MKU_OWNERS[cid];return o?'<div class="muted" style="font-size:12px">🩸 Mangekyō powers: '+esc(mkuNames(o))+'</div>':'';}
function mkuFamTag(f){ // relatives with a Mangekyō carry one pool power each, picked from their name so it never changes
  if(!f.mku||!MKU_AB[f.mku]){var h=0,s=String(f.id||'')+String(f.name||'');for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;f.mku=MKU_POOL[h%MKU_POOL.length];}
  return ' · '+MKU_AB[f.mku].n;}
function mkuEyeHTML(){
  if(!mkuHas())return '';
  var u=S.mk.u,a=MKU_AB[u.id],stg=mkuStage(u.m),mast=mkuMastered(),risk=mkuRisk();
  return '<div class="mku-card" style="margin-top:10px;padding:9px 10px;border:1px solid var(--bad);border-radius:10px;background:rgba(150,16,22,.12)"><b>🩸 Unique power — '+esc(a.n)+'</b> <span class="chip d">'+(a.from==='original'?'Original':'Canon-style')+'</span><span class="chip">permanent</span>'+(mast?'<span class="chip ok">Mastered</span>':'')+
    '<div class="muted">'+esc(a.d)+'</div><div class="muted">Stage: '+MKU_STAGES[stg]+' · Mastery '+u.m+'/100</div>'+relBarPos(u.m)+
    '<div class="muted" style="margin-top:5px">Costs '+Math.round(a.cp*(mast?0.85:1))+'% chakra · strain +'+a.vs+' per use · '+(mkuEMS()?'no strain or blindness (Eternal Mangekyō)':'strain '+Math.round(S.strain||0)+'/100'+(risk>0?' · blindness risk <b>'+Math.round(risk*100)+'%</b> per use (strain over 70)':' · safe below 70 strain'))+'</div>'+
    (u.id==='amaterasu'?'<div class="muted">🔥 Enton: Kagutsuchi '+(stg>=1?'unlocked':'unlocks at Adept (mastery 25)')+'</div>':'')+
    (u.id==='kotoamatsukami'?'<div class="muted">🌀 '+(u.koto!=null&&S.age-u.koto<10?'Recharging: ready at age '+(u.koto+10):'Ready to rewrite a mind (ends a fight)')+'</div>':'')+
    (S.mk.u2&&MKU_AB[S.mk.u2]?'<div class="muted">♾️ Inherited power: '+esc(MKU_AB[S.mk.u2].n)+'</div>':'')+
    (typeof msSusLine==='function'?msSusLine():'')+'</div>';
}
var MKU={childClean:mkuChildClean,ab:MKU_AB,pool:MKU_POOL,owners:MKU_OWNERS,roll:mkuRoll,ensure:mkuEnsure,canon:mkuCanon,risk:mkuRisk,has:mkuHas,eyes:mkuEyes,usePlayer:mkuUsePlayer,useNpc:mkuUseNpc,aiPick:mkuAiPick,train:mkuTrain,charLine:mkuCharLine,famTag:mkuFamTag,eyeHTML:mkuEyeHTML,fire:mkuFire,inject:mkuInject};
