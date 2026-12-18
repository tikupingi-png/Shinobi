/* ---------- 8-Set Mangekyō Sharingan System + Story Options & Consequences (msys.js) ----------
   Ties together:
   - Socket-based Left/Right MS abilities + Dual-MS Susanoo progression
   - Faster blindness progression above 65 strain until EMS
   - EMS transplant (from relative or killed MS foe) with spinning EMS eye art
   - [👁️ Use ...] Story-event choices across coups, Kage/council talks, interrogations, infiltrations, war fronts, ambushes, prisoners & duels
   - Real consequences: strain, blindness risk, chakra/HP drain, Kotoamatsukami 10y/1y (Hashirama cells) CD, and story fallout. ---------- */
var MS_EMS='kg_eternal_mangekyo_sharingan';
var MS_SUS=[['st_uchiha_susanoo_ribcage',0,'Ribcage'],['st_uchiha_susanoo_skeletal',25,'Skeletal'],['st_uchiha_susanoo_armoured',50,'Armoured'],['st_uchiha_susanoo_perfect',50,'Perfect',1]];
function msWhyText(){var w=S&&S.mkWhy;if(w&&w.t&&(w.age==null||S.age-w.age<=1))return String(w.t).replace(/<[^>]+>/g,'');return null;}

var _msLog=log;log=function(t){var r=_msLog.apply(this,arguments);
  try{if(S&&typeof t==='string'){var tr=+S.trauma||0;if(tr>(+S._trS||0)+0.5&&!/awaken|Mangeky/i.test(t))S.mkWhy={t:t.replace(/^[^A-Za-z<]+/,''),age:S.age};S._trS=tr;}}catch(e){}
  return r;};

function msEyeM(){return typeof mkuMastery==='function'?mkuMastery():(S&&S.mk&&S.mk.u?(S.mk.u.m||0):0);}

function msSusSync(quiet){
  if(!S||!S.mk||!S.learned||!hasKG('kg_mangekyo_sharingan'))return [];
  if(typeof mkuDualMS==='function'&&!mkuDualMS())return []; // Susanoo requires both sockets to hold MS eyes
  var m=msEyeM(),ems=hasKG(MS_EMS),got=[];
  MS_SUS.forEach(function(x){if(S.learned[x[0]]||!findNode(x[0]))return;if(m>=x[1]&&(!x[3]||ems)){S.learned[x[0]]=1;got.push('Susanoo: '+x[2]);}});
  if(got.length&&!quiet){log('🩸 '+got.join(', ')+' unlocked (eye mastery '+m+(ems?', Eternal Mangekyō':'')+').','kg');if(typeof tlAdd==='function')tlAdd('🩸 '+got.join(', ')+' unlocked.','kg');}
  return got;
}
function msSusLine(){
  var m=msEyeM(),ems=hasKG(MS_EMS),dual=typeof mkuDualMS==='function'?mkuDualMS():true;
  if(!dual)return '<div class="muted">🛡️ Susanoo: 🔒 Requires Mangekyō eyes in both sockets</div>';
  return '<div class="muted">🛡️ Susanoo: '+MS_SUS.map(function(x){var has=S.learned&&S.learned[x[0]];return (has?'✅ ':'🔒 ')+x[2]+(has?'':x[3]?' (Eternal Mangekyō'+(m<x[1]?' + mastery '+x[1]:'')+')':' (mastery '+x[1]+')');}).join(' · ')+'</div>';
}

var _msAssign=assignMangekyo;assignMangekyo=function(){var r=_msAssign.apply(this,arguments);try{msSusSync(true);}catch(e){}return r;};
var _msAge=ageUp;ageUp=function(){var r=_msAge.apply(this,arguments);try{if(S&&S.alive)msSusSync(false);}catch(e){}return r;};
if(typeof trainKG==='function'){var _msTK=trainKG;trainKG=function(id){var r=_msTK.apply(this,arguments);try{if(id==='mk')msSusSync(false);}catch(e){}return r;};}

/* Combat action dispatch for eye:L, eye:R, eye:sus, eye:i, eye:u, eye:k + faster blindness roll above 65 strain */
function msUse(c,f,o,act){
  if(typeof mkuUseSocket==='function')mkuUseSocket(c,f,o,act);
}
var _msDo=doAction;doAction=function(c,f,o,act){
  var isEye=typeof act==='string'&&act.indexOf('eye:')===0;
  var r;
  if(f&&f.isP&&S&&S.mk&&isEye&&(act==='eye:L'||act==='eye:R'||act==='eye:sus'||act==='eye:i'||act==='eye:k'||act==='eye:u')){
    msUse(c,f,o,act);
  }else{
    r=_msDo.apply(this,arguments);
  }
  try{
    if(f&&f.isP&&S&&isEye&&!hasKG(MS_EMS)&&!S.blind&&f.strain>65){
      var risk=typeof mkuRisk==='function'?mkuRisk(f.strain):clamp((f.strain-65)/140,0,0.38);
      if(R()<risk){
        S.blind=true;
        c.log.push('🌑 Your eyes bleed and go dark. Eye strain '+Math.round(f.strain)+' was too much: the Mangekyō has blinded you.');
        log('🌑 You went blind in a fight: eye strain '+Math.round(f.strain)+' (above 65 strain every use risks blindness until EMS).','bad');
      }
    }
  }catch(e){}
  return r;
};
try{combatAPI.doAction=doAction;}catch(e){}

/* ---------- Pillar 2 & 3: Story-Event Options [👁️ Use ...] + Real Consequences & Fallout ---------- */
var MS_STORY={
  tsukuyomi:{cats:['interrogate','council','duel'],label:'[👁️ Use Tsukuyomi] Break their mind in an instant',
    outcome:'You lock eyes and drag them into 72 hours of crimson silence. They crumble and give you everything you want.',
    reward:function(){S.rep=(S.rep||0)+6;S.ryo=(S.ryo||0)+600;},
    falloutType:'shattered_feud',fallout:'Their mind is left half-shattered; their clan swears a blood-feud against you (standing −15, eye strain +14, HP −4).'},
  amaterasu:{cats:['war','infiltrate','coup'],label:'[👁️ Use Amaterasu] Incinerate the barrier & enemy camp',
    outcome:'Black flames erupt where your gaze falls, devouring wards, barricades, and supplies in seconds.',
    reward:function(){S.rep=(S.rep||0)+7;S.ryo=(S.ryo||0)+800;},
    falloutType:'collateral_flames',fallout:'Collateral black flames scorch nearby structures and trigger village alarm (reputation −5, happiness −5, eye strain +14).'},
  kagutsuchi:{cats:['war','coup','duel'],label:'[👁️ Use Kagutsuchi] Shape & weaponize the black flames',
    outcome:'You twist black fire into razor lances and a contained ring, seizing total command of the field.',
    reward:function(){S.rep=(S.rep||0)+6;S.ryo=(S.ryo||0)+500;},
    falloutType:'warhawk',fallout:'Witnesses whisper of ruthless Uchiha fire-craft (war-hawk suspicion, clan trust −6, eye strain +11).'},
  kamui_long:{cats:['war','duel','coup'],label:'[👁️ Use Kamui: Long-Range] Warp-snipe the target from afar',
    outcome:'Space twists around the target from across the field, severing the threat before a blade can rise.',
    reward:function(){S.rep=(S.rep||0)+8;S.ryo=(S.ryo||0)+750;},
    falloutType:'eye_hunter',fallout:'Word of your spatial eye spreads — eye hunters begin tracking your trail (eye-hunter heat +1, HP −5, eye strain +13).'},
  kamui_short:{cats:['infiltrate','interrogate','coup'],label:'[👁️ Use Kamui: Short-Range] Phase straight past guards & walls',
    outcome:'Your body turns intangible; locks, patrols, and traps pass harmlessly through you as you slip inside.',
    reward:function(){S.rep=(S.rep||0)+6;S.ryo=(S.ryo||0)+700;},
    falloutType:'sensor_exposure',fallout:'Village sensors detect an impossible chakra ripple (sensor suspicion, rep −4, eye strain +12).'},
  koto_subtle:{cats:['council','coup','interrogate'],label:'[👁️ Use Kotoamatsukami: Subtle] Silently rewrite their will',
    outcome:'Without a single hand seal, their conviction shifts. They believe your plan was their own idea all along.',
    reward:function(){S.rep=(S.rep||0)+12;S.ryo=(S.ryo||0)+1000;},
    falloutType:'sensor_exposure',fallout:'A Byakugan or elite sensor may notice the chakra echo (exposure risk, multi-year Kotoamatsukami recharge, eye strain +16).'},
  koto_command:{cats:['duel','coup','council'],label:'[👁️ Use Kotoamatsukami: Command] Force total surrender',
    outcome:'Your crimson gaze overrides their resistance outright; they kneel and lay down arms on the spot.',
    reward:function(){S.rep=(S.rep||0)+10;S.ryo=(S.ryo||0)+900;},
    falloutType:'sensor_exposure',fallout:'Blatant mind-control triggers immediate sensor/Byakugan scandal (rep −10, multi-year Kotoamatsukami recharge, eye strain +18).'},
  jikan_record:{cats:['council','war','infiltrate'],label:'[👁️ Use Jikan: Record] Read their ambush & hidden intent',
    outcome:'Your left eye records every twitch and feint, exposing the ambush and every schemer in the room.',
    reward:function(){S.rep=(S.rep||0)+7;S.ryo=(S.ryo||0)+600;},
    falloutType:'arrogance',fallout:'Rivals resent your uncanny omniscience (arrogance suspicion, council warmth −6, eye strain +12).'},
  jikan_rewind:{cats:['war','infiltrate','council','duel'],label:'[👁️ Use Jikan: Rewind] Turn back time & undo the disaster',
    outcome:'Seconds peel backward — the trap misses, the botched word is unsaid, and your allies walk away whole.',
    reward:function(){S.health=clamp((S.health||80)+10,0,100);S.rep=(S.rep||0)+8;},
    falloutType:'eye_hunter',fallout:'Severe temporal backlash bleeds behind your eyes and draws eye-hunter whispers (eye strain +16, eye-hunter heat +1).'},
  reality_gaze:{cats:['interrogate','council','infiltrate'],label:'[👁️ Use Reality Gaze] Expose spies, lies & genjutsu',
    outcome:'Your gaze strips away disguises, forged papers, and even hidden Kotoamatsukami threads in an instant.',
    reward:function(){S.rep=(S.rep||0)+8;S.ryo=(S.ryo||0)+650;},
    falloutType:'shattered_feud',fallout:'Exposed conspirators turn bitterly hostile (rival clan feud, standing −10, eye strain +12).'},
  echo_loop:{cats:['interrogate','council','duel'],label:'[👁️ Use Echo Loop] Trap them until they confess & yield',
    outcome:'Caught repeating the same hollow choice, they finally break, confess everything, and step down.',
    reward:function(){S.rep=(S.rep||0)+7;S.ryo=(S.ryo||0)+600;},
    falloutType:'shattered_feud',fallout:'Elders call the loop cruel — their faction holds a grudge (moral backlash, rep −5, eye strain +14).'},
  false_fate:{cats:['duel','war','coup'],label:'[👁️ Use False Fate] Force a decisive fatal swing',
    outcome:'You reject the losing exchange and carve a single armor-breaking strike that settles the contest.',
    reward:function(){S.rep=(S.rep||0)+8;S.ryo=(S.ryo||0)+700;},
    falloutType:'arrogance',fallout:'Your reckless gamble breeds arrogance rumours and eye-hunter curiosity (HP −5, eye-hunter heat +1, eye strain +14).'},
  fate_reversal:{cats:['coup','interrogate','duel','infiltrate'],label:'[👁️ Use Fate Reversal] Turn their trap back on the plotters',
    outcome:'The ambush springs — right back into the teeth of the conspirators who set it.',
    reward:function(){S.rep=(S.rep||0)+8;S.ryo=(S.ryo||0)+750;},
    falloutType:'shattered_feud',fallout:'Surviving plotters swear a vendetta against your bloodline (blood-feud, standing −12, eye strain +13).'},
  severance_gaze:{cats:['war','duel','coup'],label:'[👁️ Use Severance Gaze] Cut down the commander / sever bindings',
    outcome:'A line-of-sight crimson slash shears cleanly through steel bindings and breaks the enemy standoff.',
    reward:function(){S.rep=(S.rep||0)+9;S.ryo=(S.ryo||0)+800;},
    falloutType:'warhawk',fallout:'Your lethal visual slash cements a fearsome war-hawk blood-feud (HP −4, war-hawk suspicion, eye strain +14).'},
  zero_gap:{cats:['war','infiltrate','duel'],label:'[👁️ Use Zero-Gap] Instant speed-blitz the assassin / commander',
    outcome:'Distance vanishes between two heartbeats; you intercept the strike before they finish drawing steel.',
    reward:function(){S.rep=(S.rep||0)+8;S.ryo=(S.ryo||0)+700;},
    falloutType:'warhawk',fallout:'Extreme speed compression tears at your stamina and alarms cautious elders (HP −5, eye strain +13).'},
  susanoo:{cats:['war','coup'],label:'[👁️ Use Susanoo] Raise the spectral titan to hold the line',
    outcome:'A towering chakra warrior rises around you, shattering siege engines and shielding every ally behind you.',
    reward:function(){S.rep=(S.rep||0)+12;S.ryo=(S.ryo||0)+1000;},
    falloutType:'warhawk',fallout:'Unleashing a spectral titan shakes the entire battlefield — rivals fear a new Madara (war-hawk alarm, HP −4, eye strain +12).'}
};

function msDetectStoryCat(m){
  if(!m||m.combatSpec||m.ems||m._msStoryDone)return null;
  var txt=(String(m.title||'')+' '+String(m.tag||'')+' '+String(m.text||'')).toLowerCase();
  if(/mangeky|awakened|transplant|which eye|blindness|sight restored|new life|died/.test(txt))return null;
  if(/coup|revolt|overthrow|uprising|plot|conspir|betray/.test(txt))return 'coup';
  if(/council|kage|petition|vote|clan politics|elder|diplomac|treaty|negoti/.test(txt))return 'council';
  if(/interrogat|prisoner|captive|confess|spy|spies|torture|informant/.test(txt))return 'interrogate';
  if(/infiltrat|stealth|guard|escape|sneak|barrier|seal|camp|scout/.test(txt))return 'infiltrate';
  if(/war|siege|front|ambush|commander|battle|invasion|raid|patrol/.test(txt))return 'war';
  if(/duel|standoff|rival|assassin|trap|gamble|challenge|feud/.test(txt))return 'duel';
  return null;
}

function msPlayerReadyStoryAbilities(cat){
  if(!S||!S.alive||S.blind||!S.mk||typeof mkuHas!=='function'||!mkuHas())return [];
  var out=[],seen={};
  function tryAdd(abId,side){
    if(!abId||seen[abId]||!MS_STORY[abId]||!MKU_AB[abId])return;
    var st=MS_STORY[abId];
    if(cat&&st.cats.indexOf(cat)<0)return;
    if(MKU_AB[abId].koto&&typeof mkuKotoLeft==='function'&&mkuKotoLeft(side)>0)return;
    seen[abId]=1;
    out.push({abId:abId,side:side,story:st,ab:MKU_AB[abId]});
  }
  if(typeof mkuHasSocket==='function'&&mkuHasSocket('L'))tryAdd(S.mk.L.ab,'L');
  if(typeof mkuHasSocket==='function'&&mkuHasSocket('R'))tryAdd(S.mk.R.ab,'R');
  if(typeof mkuDualMS==='function'&&mkuDualMS())tryAdd('susanoo','both');
  if(S.mk.u2)tryAdd(S.mk.u2,'I');
  return out;
}

function msApplyStory(abId,cat,side){
  var ab=MKU_AB[abId],st=MS_STORY[abId];
  if(!S||!ab||!st)return null;
  var ems=hasKG(MS_EMS);
  if(ab.koto&&typeof mkuMarkKoto==='function')mkuMarkKoto(side||'L');
  if(st.reward)st.reward();
  // Consequences: eye strain, HP recoil, blindness check, and story fallout
  if(!ems){
    S.strain=Math.min(120,(S.strain||0)+(ab.vs||12));
    if(ab.hp)S.health=clamp((S.health||80)-ab.hp,1,100);
    var risk=typeof mkuRisk==='function'?mkuRisk(S.strain):0;
    if(S.strain>65&&R()<risk){
      S.blind=true;
      log('🌑 Pushing '+ab.n+' past strain '+Math.round(S.strain)+' has blinded you!','bad');
    }
  }
  // Story fallout by type
  S.msFallout=S.msFallout||[];
  S.msFallout.push({ab:abId,cat:cat||'story',type:st.falloutType,age:S.age});
  if(st.falloutType==='sensor_exposure'){S.rep=Math.max(-100,(S.rep||0)-6);}
  else if(st.falloutType==='shattered_feud'){S.rep=Math.max(-100,(S.rep||0)-4);if(S.rel&&S.clan)S.rel[S.clan]=clamp((S.rel[S.clan]||0)-5,-100,100);}
  else if(st.falloutType==='collateral_flames'){S.rep=Math.max(-100,(S.rep||0)-5);S.happiness=clamp((S.happiness||50)-5,0,100);}
  else if(st.falloutType==='eye_hunter'){S.ey=S.ey||{};S.ey.heat=(S.ey.heat||0)+1;}
  else if(st.falloutType==='warhawk'||st.falloutType==='arrogance'){S.rep=Math.max(-100,(S.rep||0)-4);}
  log('👁️ '+ab.n+': '+st.outcome,'kg');
  log('⚠️ Fallout ('+ab.n+'): '+st.fallout,'bad');
  return {ab:abId,outcome:st.outcome,fallout:st.fallout,falloutType:st.falloutType,strain:S.strain||0};
}

function msStoryChoices(cat){
  return msPlayerReadyStoryAbilities(cat).map(function(it){
    return {
      abId:it.abId,
      text:it.story.label,
      fn:function(){msApplyStory(it.abId,cat,it.side);}
    };
  });
}

/* Hook queueModal so real gameplay story modals automatically offer [👁️ Use ...] MS choices */
var _msQM=queueModal;
queueModal=function(m){
  try{
    if(m&&!m.combatSpec&&Array.isArray(m.choices)&&m.choices.length>=2){
      var cat=msDetectStoryCat(m);
      if(cat){
        var opts=msStoryChoices(cat);
        if(opts.length){
          var existing=m.choices.map(function(c){return c&&c.text||'';}).join('|');
          opts.forEach(function(o){
            if(existing.indexOf(o.text)<0)m.choices.push(o);
          });
          m._msStoryDone=1;
        }
      }
    }
  }catch(e){}
  return _msQM.apply(this,arguments);
};

/* Eternal Mangekyō from the eyes of a Mangekyō user you killed */
if(typeof ksKill==='function'){var _msKK=ksKill;ksKill=function(c,o){
  try{var en=(o&&o.en)||{},kg=(en.kg||[]).slice(),ch=o&&o.cid?CHAR[o.cid]:null;if(ch)kg=kg.concat(ch.kg||[]);
    S._msKill=kg.some(function(k){return /mangekyo/.test(k);})?{n:en.name||(ch&&ch.name)||'your foe',cid:o&&o.cid||null}:null;}catch(e){}
  return _msKK.apply(this,arguments);};}

function msEmsTransplant(d){
  var why='you transplanted the Mangekyō eyes of '+d.n+', whom you killed';
  if(R()<0.5){
    S.kg[MS_EMS]={stage:0,mastery:0};S.strain=0;S.blind=false;
    var owned=[S.mk&&S.mk.L&&S.mk.L.ab,S.mk&&S.mk.R&&S.mk.R.ab];
    var pw=(MKU_OWNERS[d.cid]||[]).filter(function(i){return i!=='susanoo'&&MKU_AB[i]&&owned.indexOf(i)<0;});
    if(pw.length)S.mk.u2=pw[0];
    var got=msSusSync(true);
    log('♾️ Eternal Mangekyō Sharingan: '+why+'.'+(S.mk.u2?' You inherit '+MKU_AB[S.mk.u2].n+'.':''),'kg');
    if(typeof tlAdd==='function')tlAdd('♾️ Eternal Mangekyō from '+d.n+'’s eyes.','kg');
    queueModal({ems:true,html:(typeof mkuAwakenHTML==='function'?mkuAwakenHTML(S.mk&&S.mk.set,true):''),title:'♾️ Eternal Mangekyō Sharingan',text:'How it happened (age '+S.age+'): '+why+'. The transplant took (50% chance).\n\nYour own Mangekyō powers stay. '+(S.mk.u2?'You inherit '+MKU_AB[S.mk.u2].n+' from their eyes. ':'')+'Eye strain and blindness are gone for good'+(got.length?', and '+got.join(', ')+' is unlocked':'; Perfect Susanoo unlocks at eye mastery 50')+'.',choices:[{text:'Continue'}]});
  }else{S.health=clamp(S.health-15,0,100);log('The transplant of '+d.n+'’s eyes failed. Your body rejected them.','bad');
    queueModal({title:'👁️ Transplant failed',text:'You tried to take '+d.n+'’s Mangekyō for an Eternal Mangekyō. Your body rejected the eyes (50% chance). Health −15.',choices:[{text:'Continue'}]});}
  return true;
}

if(typeof takeEyes==='function'){var _msTE=takeEyes;takeEyes=function(kg,from){
  var d=S&&S._msKill;if(S)S._msKill=null;
  if(d&&S.mk&&hasKG('kg_mangekyo_sharingan')&&!hasKG(MS_EMS)&&/sharingan/.test(kg||''))return msEmsTransplant(d);
  return _msTE.apply(this,arguments);};}

var _msLoad=MKU.ensure;MKU.ensure=function(s){var r=_msLoad.apply(this,arguments);var keep=S;S=s;try{msSusSync(true);}catch(e){}finally{S=keep;}return r;};

/* Eye-taking fixes: non-Uchiha with taken Sharingan+MS sees MS tree; transplant restores sight */
var _msETN=eyeTreeNodes,MS_TK={};eyeTreeNodes=function(){var out=_msETN.apply(this,arguments);
  try{if(S&&S.eyeTaken&&S.eyeTaken.kg_sharingan&&S.mk&&S.clan!=='clan_uchiha'&&CLAN.clan_uchiha){var u=CLAN.clan_uchiha,sid=(typeof mkuActiveSet==='function'?mkuActiveSet():null)||'itachi',key=sid||'ms';
    if(!MS_TK[key])MS_TK[key]=u.nodes.filter(function(n){var b=n.branch||'';return b==='susanoo'||b==='ems'||(sid&&b==='mangekyo_u_'+sid);});
    MS_TK[key].forEach(function(n){var b=n.branch;if(!OPEN_BR[b])OPEN_BR[b]='👁️ '+(u.branches[b]||b);});
    var have={};out.forEach(function(n){have[n.id]=1;});out=out.concat(MS_TK[key].filter(function(n){return !have[n.id];}));}}catch(e){}
  return out;};

var _msTE2=takeEyes;takeEyes=function(kg,from){
  if(S&&S.blind&&kg){var nm=(D.kgs[kg]||{}).name||kg;if(hasKG(kg)){S.blind=false;S.strain=0;
      log('👁️ You had '+from+'’s '+nm+' transplanted in place of your ruined eyes. You can see again.','kg');if(typeof tlAdd==='function')tlAdd('👁️ Sight restored with '+from+'’s eyes.','kg');
      queueModal({title:'👁️ Sight restored',text:'How it happened: you took '+from+'’s '+nm+' and had them transplanted in place of your blind eyes. Your sight is back and eye strain starts again from 0.',choices:[{text:'Continue'}]});return true;}
    var r=_msTE2.apply(this,arguments);if(r){S.blind=false;S.strain=0;log('👁️ The new eyes also gave you your sight back.','kg');}return r;}
  return _msTE2.apply(this,arguments);};
try{combatAPI.takeEyes=takeEyes;}catch(e){}

function msDupFix(s){if(!s||!s.learned||typeof TR_DUP==='undefined')return;Object.keys(TR_DUP).forEach(function(id){if(s.learned[id]){delete s.learned[id];s.learned[TR_DUP[id]]=1;}});}
var _msLoad2=MKU.ensure;MKU.ensure=function(s){msDupFix(s);return _msLoad2.apply(this,arguments);};

var MSYS={log:function(t,c){log(t,c);},why:msWhyText,sus:msSusSync,eyeM:msEyeM,ems:msEmsTransplant,use:msUse,storyMap:MS_STORY,storyChoices:msStoryChoices,applyStory:msApplyStory,detectStoryCat:msDetectStoryCat};
