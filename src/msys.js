/* ---------- 8-Set Mangekyō Sharingan System + Story Options & Consequences (msys.js) ----------
   Ties together:
   - Socket-based Left/Right MS abilities + Dual-MS Susanoo progression
   - Faster blindness progression above 65 strain until EMS
   - EMS transplant (from relative or killed MS foe) with spinning EMS eye art
   - [👁️ Use ...] Story-event choices across coups, Kage/council talks, interrogations, infiltrations, war fronts, ambushes, prisoners & duels
   - Real consequences: strain, blindness risk, chakra/HP drain, Kotoamatsukami 10y/1y (Hashirama cells) CD, and story fallout. ---------- */
var MS_EMS='kg_eternal_mangekyo_sharingan';
var MS_SUS=[['st_uchiha_susanoo_ribcage',0,'Ribcage'],['st_uchiha_susanoo_skeletal',25,'Skeletal'],['st_uchiha_susanoo_humanoid',40,'Humanoid'],['st_uchiha_susanoo_armoured',50,'Armored'],['st_uchiha_susanoo_perfect',50,'Perfect',1]];
function msWhyText(){var w=S&&S.mkWhy;if(w&&w.t&&(w.age==null||S.age-w.age<=1))return String(w.t).replace(/<[^>]+>/g,'');return null;}

var _msLog=log;log=function(t){var r=_msLog.apply(this,arguments);
  try{if(S&&typeof t==='string'){var tr=+S.trauma||0;if(tr>(+S._trS||0)+0.5&&!/awaken|Mangeky/i.test(t))S.mkWhy={t:t.replace(/^[^A-Za-z<]+/,''),age:S.age};S._trS=tr;}}catch(e){}
  return r;};

function msEyeM(){return typeof mkuMastery==='function'?mkuMastery():(S&&S.mk&&S.mk.u?(S.mk.u.m||0):0);}

function msSusSync(quiet){
  msSyncRanks();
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
  if(f&&f.isP&&S&&S.mk&&isEye&&(act==='eye:L'||act==='eye:R'||act==='eye:sus'||act==='eye:i'||act==='eye:i2'||act==='eye:k'||act==='eye:u'||window.ENTON&&ENTON.act[act])){
    msUse(c,f,o,act);
  }else{
    r=_msDo.apply(this,arguments);
  }
  try{
    if(f&&f.isP&&S&&isEye&&!hasKG(MS_EMS)&&!S.blind&&f.strain>65){
      if(c)c._msBlindRolled=true;
      var actAb=act==='eye:L'?(S.mk.L&&S.mk.L.ab):act==='eye:R'?(S.mk.R&&S.mk.R.ab):act==='eye:sus'?'susanoo':act==='eye:i'?S.mk.u2:null;
      var risk=typeof mkuRisk==='function'?mkuRisk(f.strain,actAb):clamp((f.strain-65)/140,0,0.38);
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
  if(!S||!S.alive||S.blind||window.Scars?.eyeBlocked()||!S.mk||typeof mkuHas!=='function'||!mkuHas())return [];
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
  msInherited().forEach(function(id){tryAdd(id,'I');});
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
  else if(st.falloutType==='collateral_flames'){if(window.ENTON&&ENTON.knows('out'))log('⚫ The black fire jumps to the next roof. You look at it, and it goes out.','kg');else{S.rep=Math.max(-100,(S.rep||0)-5);S.happiness=clamp((S.happiness||50)-5,0,100);}}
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

/* v0.5.110: the global queueModal hook that injected [👁️ Use ...] MS choices into every story popup was removed (Tiku: popup spam).
   MS powers act in combat only; MS_STORY/msApplyStory stay as data/helpers but are never auto-injected. */

/* Eternal Mangekyō from the eyes of a Mangekyō user you killed */
if(typeof ksKill==='function'){var _msKK=ksKill;ksKill=function(c,o){
  try{var en=(o&&o.en)||{},kg=(en.kg||[]).slice(),ch=o&&o.cid?CHAR[o.cid]:null;if(ch)kg=kg.concat(ch.kg||[]);
    S._msKill=kg.some(function(k){return /mangekyo/.test(k);})?{n:en.name||(ch&&ch.name)||'your foe',cid:o&&o.cid||null}:null;}catch(e){}
  return _msKK.apply(this,arguments);};}

function msEmsTransplant(d){
  var why='you transplanted the Mangekyō eyes of '+d.n+', whom you killed';
  if(R()<0.5){
    const alreadyEternal=mkuEMS();
    S.kg[MS_EMS]={stage:0,mastery:0};S.strain=0;S.blind=false;
    var owned=[S.mk&&S.mk.L&&S.mk.L.ab,S.mk&&S.mk.R&&S.mk.R.ab];
    var pw=(MKU_OWNERS[d.cid]||[]).filter(function(i){return i!=='susanoo'&&MKU_AB[i]&&owned.indexOf(i)<0;});
    msInherit(pw,MKU_OWNER_SET[d.cid]);
    if(!alreadyEternal)CineAwakening.eternal(d.n,false);
    var got=msSusSync(true);
    log('♾️ Eternal Mangekyō Sharingan: '+why+'.'+(msDonorNames()?' You inherit '+msDonorNames()+'.':''),'kg');
    if(typeof tlAdd==='function')tlAdd('♾️ Eternal Mangekyō from '+d.n+'’s eyes.','kg');
    queueModal({ems:true,html:(typeof mkuAwakenHTML==='function'?mkuAwakenHTML(S.mk&&S.mk.set,true):''),title:'♾️ Eternal Mangekyō Sharingan',text:'How it happened (age '+S.age+'): '+why+'. The transplant took (50% chance).\n\nYour own Mangekyō powers stay. '+(msDonorNames()?'You inherit '+msDonorNames()+' from their eyes. ':'')+'Eye strain and blindness are gone for good'+(got.length?', and '+got.join(', ')+' is unlocked':'; Perfect Susanoo unlocks at eye mastery 50')+'.',choices:[{text:'Continue'}]});
  }else{S.health=clamp(S.health-15,0,100);log('The transplant of '+d.n+'’s eyes failed. Your body rejected them.','bad');
    queueModal({title:'👁️ Transplant failed',text:'You tried to take '+d.n+'’s Mangekyō for an Eternal Mangekyō. Your body rejected the eyes (50% chance). Health −15.',choices:[{text:'Continue'}]});}
  return true;
}

if(typeof takeEyes==='function'){var _msTE=takeEyes;takeEyes=function(kg,from){
  var d=S&&S._msKill;if(S)S._msKill=null;
  if(d&&S.mk&&hasKG('kg_mangekyo_sharingan')&&!hasKG(MS_EMS)&&/sharingan/.test(kg||''))return msEmsTransplant(d);
  return _msTE.apply(this,arguments);};}

var _msLoad=MKU.ensure;MKU.ensure=function(s){var r=_msLoad.apply(this,arguments);var keep=S;S=s;try{msSusSync(true);}catch(e){}finally{S=keep;}return r;};

/* ---------- Per-Ability Mangekyō Sharingan Skill Trees (15 unique MS abilities + Susanoo) ----------
   Each individual MS ability has its own dedicated 4-tier skill tree (branch: mangekyo_ab_<abId>),
   dynamically visible & learnable ONLY when the player's actual eye sockets / EMS inheritance possess that ability.
   Generic Uchiha EMS branch (TR_KG.ems) and per-set 2-node branches are removed. ---------- */
var MS_TREE_DEFS={
  tsukuyomi:{set:'itachi',label:'Mangekyō: Tsukuyomi',tiers:[
    ['Tsukuyomi: Base Mastery','B','+12% Tsukuyomi power · −5% chakra & eye strain.'],
    ['Tsukuyomi: Temporal Control','B','+18% power · −20% chakra · −30% eye strain & blindness risk · −1 turn CD.'],
    ['Tsukuyomi: 72-Hour Nightmare','A','+35% power · fight-ender threshold raised to 45% enemy HP.'],
    ['Tsukuyomi: Eternal Moon','S','EMS peak: +55% power · −35% chakra · −2t CD · 0 strain · 3-turn stun & 55% HP fight-ender.']
  ]},
  amaterasu:{set:'itachi',label:'Mangekyō: Amaterasu',tiers:[
    ['Amaterasu: Base Mastery','B','+12% Amaterasu power · −5% chakra & eye strain.'],
    ['Amaterasu: Focused Ignition','B','+18% power · −20% chakra · −30% eye strain & blindness risk · −1 turn CD.'],
    ['Amaterasu: Unfading Pyre','A','+35% power · black flames burn 5 turns with +35% burn intensity.'],
    ['Amaterasu: Eternal Black Sun','S','EMS peak: +55% power · −35% chakra · −2t CD · 0 strain · 6-turn burn & incinerates guards/shields.']
  ]},
  kagutsuchi:{set:'sasuke',label:'Mangekyō: Kagutsuchi',tiers:[
    ['Kagutsuchi: Base Mastery','B','+12% Kagutsuchi power · −5% chakra & eye strain.'],
    ['Kagutsuchi: Flame Temper','B','+18% power · −20% chakra · −30% eye strain & blindness risk · −1 turn CD.'],
    ['Kagutsuchi: Blaze Spikes','A','+35% power · +50% damage vs burning foes · +25% stronger flame shield (4 turns).'],
    ['Kagutsuchi: Sovereign Blaze','S','EMS peak: +55% power · −35% chakra · −2t CD · 0 strain · +65% vs burning & 5-turn flame shield.']
  ]},
  kamui_long:{set:'obito',label:'Mangekyō: Kamui Long-Range',tiers:[
    ['Kamui Snipe: Base Mastery','B','+12% Kamui Long-Range power · −5% chakra & eye strain.'],
    ['Kamui Snipe: Spatial Lock','B','+18% power · −20% chakra · −30% eye strain & blindness risk · −1 turn CD.'],
    ['Kamui Snipe: Dimensional Tear','A','+35% power · warps armor away (−25% enemy DEF for 3 turns).'],
    ['Kamui Snipe: Abyssal Singularity','S','EMS peak: +55% power · −35% chakra · −2t CD · 0 strain · −40% DEF & execute bonus below 50% HP.']
  ]},
  kamui_short:{set:'obito',label:'Mangekyō: Kamui Short-Range',tiers:[
    ['Kamui Phase: Base Mastery','B','+12% Kamui Short-Range power · −5% chakra & eye strain.'],
    ['Kamui Phase: Intangible Rhythm','B','+18% power · −20% chakra · −30% eye strain & blindness risk · −1 turn CD.'],
    ['Kamui Phase: Phantom Slip','A','+35% power · 3-turn phase dodge + +15% SPD for 3 turns.'],
    ['Kamui Phase: Sovereign Void','S','EMS peak: +55% power · −35% chakra · −2t CD · 0 strain · 4-turn phase & +20% ATK warp counter.']
  ]},
  koto_subtle:{set:'shisui',label:'Mangekyō: Koto Subtle',tiers:[
    ['Koto Subtle: Base Mastery','B','+12% Kotoamatsukami: Subtle power · −5% chakra & eye strain.'],
    ['Koto Subtle: Silent Whisper','B','+18% power · −20% chakra · −30% eye strain & blindness risk · −1 turn CD.'],
    ['Koto Subtle: Unseen Marionette','A','+35% power · −45% enemy ATK & 2-turn hesitation.'],
    ['Koto Subtle: Eternal Puppeteer','S','EMS peak: +55% power · −35% chakra · −2t CD · 0 strain · −55% ATK, −25% DEF & stronger recharge hit.']
  ]},
  koto_command:{set:'shisui',label:'Mangekyō: Koto Command',tiers:[
    ['Koto Command: Base Mastery','B','+12% Kotoamatsukami: Command power · −5% chakra & eye strain.'],
    ['Koto Command: Calm Decree','B','+18% power · −20% chakra · −30% eye strain & blindness risk · −1 turn CD.'],
    ['Koto Command: Absolute Edict','A','+35% power · breaks foes up to 3.5× your max HP (2-turn stun on stagger).'],
    ['Koto Command: Sovereign Will','S','EMS peak: +55% power · −35% chakra · −2t CD · 0 strain · breaks foes up to 5× HP & 3-turn stagger.']
  ]},
  jikan_record:{set:'madara',label:'Mangekyō: Jikan Record',tiers:[
    ['Jikan Record: Base Mastery','B','+12% Jikan: Record power · −5% chakra & eye strain.'],
    ['Jikan Record: Clear Cadence','B','+18% power · −20% chakra · −30% eye strain & blindness risk · −1 turn CD.'],
    ['Jikan Record: Foresight Counter','A','+35% power · +35% self ATK & +20% SPD for 3 turns.'],
    ['Jikan Record: Eternal Chronicle','S','EMS peak: +55% power · −35% chakra · −2t CD · 0 strain · +45% ATK, +30% SPD & strips phase/shields.']
  ]},
  jikan_rewind:{set:'madara',label:'Mangekyō: Jikan Rewind',tiers:[
    ['Jikan Rewind: Base Mastery','B','Recovers up to 35% max HP lost to the last opposing move · −5% chakra & eye strain.'],
    ['Jikan Rewind: Temporal Anchor','B','Recovers up to 35% max HP · −20% chakra · −30% eye strain & blindness risk · −1 turn CD.'],
    ['Jikan Rewind: Deep Undo','A','Recovers up to 40% max HP lost to the last opposing move.'],
    ['Jikan Rewind: Eternal Hourglass','S','EMS peak: recovers up to 50% max HP lost to the last opposing move · −35% chakra · −2t CD · 0 strain.']
  ]},
  reality_gaze:{set:'naori',label:'Mangekyō: Reality Gaze',tiers:[
    ['Reality Gaze: Base Mastery','B','+12% Reality Gaze power · −5% chakra & eye strain.'],
    ['Reality Gaze: Lucid Focus','B','+18% power · −20% chakra · −30% eye strain & blindness risk · −1 turn CD.'],
    ['Reality Gaze: Shatter Truth','A','+35% power · +65% bonus vs illusions/buffs/shields + 1-turn stun.'],
    ['Reality Gaze: Absolute Clarity','S','EMS peak: +55% power · −35% chakra · −2t CD · 0 strain · +85% bonus vs buffs & −25% enemy ATK.']
  ]},
  echo_loop:{set:'naori',label:'Mangekyō: Echo Loop',tiers:[
    ['Echo Loop: Base Mastery','B','+12% Echo Loop power · −5% chakra & eye strain.'],
    ['Echo Loop: Tightened Cycle','B','+18% power · −20% chakra · −30% eye strain & blindness risk · −1 turn CD.'],
    ['Echo Loop: Recurring Fate','A','+35% power · fight-ender threshold raised to 50% enemy HP.'],
    ['Echo Loop: Eternal Recursion','S','EMS peak: +55% power · −35% chakra · −2t CD · 0 strain · 60% HP fight-ender & 2-turn stun.']
  ]},
  false_fate:{set:'naka',label:'Mangekyō: False Fate',tiers:[
    ['False Fate: Base Mastery','B','+12% False Fate power · −5% chakra & eye strain.'],
    ['False Fate: Loaded Die','B','+18% power · −20% chakra · −30% eye strain & blindness risk · −1 turn CD.'],
    ['False Fate: Severed Odds','A','+35% power · armor-ignoring critical multiplier raised to 1.45×.'],
    ['False Fate: Eternal Gambit','S','EMS peak: +55% power · −35% chakra · −2t CD · 0 strain · 1.65× crit & shatters enemy shields.']
  ]},
  fate_reversal:{set:'naka',label:'Mangekyō: Fate Reversal',tiers:[
    ['Fate Reversal: Base Mastery','B','+12% Fate Reversal power · −5% chakra & eye strain.'],
    ['Fate Reversal: Mirror Poise','B','+18% power · −20% chakra · −30% eye strain & blindness risk · −1 turn CD.'],
    ['Fate Reversal: Karma Ward','A','+35% power · reflects 75% of enemy damage for 3 turns.'],
    ['Fate Reversal: Eternal Mirror','S','EMS peak: +55% power · −35% chakra · −2t CD · 0 strain · reflects 90% for 3 turns & +20% DEF.']
  ]},
  severance_gaze:{set:'izuna',label:'Mangekyō: Severance Gaze',tiers:[
    ['Severance Gaze: Base Mastery','B','+12% Severance Gaze power · −5% chakra & eye strain.'],
    ['Severance Gaze: Razor Focus','B','+18% power · −20% chakra · −30% eye strain & blindness risk · −1 turn CD.'],
    ['Severance Gaze: Crimson Cleave','A','+35% power · 5-turn deep bleed & −45% enemy DEF shred.'],
    ['Severance Gaze: Eternal Edge','S','EMS peak: +55% power · −35% chakra · −2t CD · 0 strain · 6-turn massive bleed & −60% DEF shred.']
  ]},
  zero_gap:{set:'izuna',label:'Mangekyō: Zero-Gap',tiers:[
    ['Zero-Gap: Base Mastery','B','+12% Zero-Gap power · −5% chakra & eye strain.'],
    ['Zero-Gap: Breathless Step','B','+18% power · −20% chakra · −30% eye strain & blindness risk · −1 turn CD.'],
    ['Zero-Gap: Blink Compression','A','+35% power · −45% enemy SPD, +35% self SPD & 1-turn stun.'],
    ['Zero-Gap: Eternal Flash','S','EMS peak: +55% power · −35% chakra · −2t CD · 0 strain · −55% enemy SPD & +45% self SPD.']
  ]},
  beast_command:{set:'fugaku',label:'Mangekyō: Beast Command',tiers:[
    ['Beast Command: Base Mastery','B','+12% power · −5% chakra & eye strain.'],
    ['Beast Command: Calm Voice','B','+18% power · −20% chakra · −30% eye strain & blindness risk · −1 turn CD.'],
    ['Beast Command: Down','A','+35% power · beasts stand still for 3 turns.'],
    ['Beast Command: Even the Nine Tails','S','EMS peak: +55% power · −35% chakra · −2t CD · 0 strain · −35% enemy ATK for beasts, 2 turns of dread for everybody else.']
  ]},
  foresight:{set:'fugaku',label:'Mangekyō: Foresight',tiers:[
    ['Foresight: Base Mastery','B','+12% power · −5% chakra & eye strain.'],
    ['Foresight: Half a Breath','B','+18% power · −20% chakra · −30% eye strain & blindness risk · −1 turn CD.'],
    ['Foresight: One Breath','A','+35% power · 4 rounds, answers hit at 65%.'],
    ['Foresight: Already Over','S','EMS peak: +55% power · −35% chakra · −2t CD · 0 strain · 5 rounds, answers hit at 80%.']
  ]},
  mirror_world:{set:'kagami',label:'Mangekyō: Mirror World',tiers:[
    ['Mirror World: Base Mastery','B','+12% power · −5% chakra & eye strain.'],
    ['Mirror World: Clean Glass','B','+18% power · −20% chakra · −30% eye strain & blindness risk · −1 turn CD.'],
    ['Mirror World: Left-Handed Twin','A','+35% power · the image stays 4 rounds and hits at 65%.'],
    ['Mirror World: Hall of Mirrors','S','EMS peak: +55% power · −35% chakra · −2t CD · 0 strain · the image stays 5 rounds and hits at 80%.']
  ]},
  true_face:{set:'kagami',label:'Mangekyō: True Face',tiers:[
    ['True Face: Base Mastery','B','+12% power · −5% chakra & eye strain.'],
    ['True Face: Steady Look','B','+18% power · −20% chakra · −30% eye strain & blindness risk · −1 turn CD.'],
    ['True Face: Under the Mask','A','+35% power · −35% enemy DEF · +45% against tricks.'],
    ['True Face: Nothing Hidden','S','EMS peak: +55% power · −35% chakra · −2t CD · 0 strain · −45% enemy DEF.']
  ]},
  blood_debt:{set:'tajima',label:'Mangekyō: Blood Debt',tiers:[
    ['Blood Debt: Base Mastery','B','+12% power · −5% chakra & eye strain.'],
    ['Blood Debt: Good Memory','B','+18% power · −20% chakra · −30% eye strain & blindness risk · −1 turn CD.'],
    ['Blood Debt: Interest','A','+35% power · the debt grows faster and can get bigger.'],
    ['Blood Debt: Paid in Full','S','EMS peak: +55% power · −35% chakra · −2t CD · 0 strain · the debt grows fastest, up to 5.2×.']
  ]},
  father_shield:{set:'tajima',label:'Mangekyō: Father’s Shield',tiers:[
    ['Father’s Shield: Base Mastery','B','+12% power · −5% chakra & eye strain.'],
    ['Father’s Shield: Firm Stand','B','+18% power · −20% chakra · −30% eye strain & blindness risk · −1 turn CD.'],
    ['Father’s Shield: Five Sons','A','+35% power · blows are cut to 42%, and you catch your breath (+14% HP).'],
    ['Father’s Shield: Nobody Behind Me Falls','S','EMS peak: +55% power · −35% chakra · −2t CD · 0 strain · 4 rounds, blows are cut to 35%.']
  ]},
  hitoshizuku:{set:'hollow',label:'Mangekyō: Hitoshizuku',tiers:[
    ['Hitoshizuku: One Drop','B','+12% power · −5% chakra & eye strain.'],
    ['Hitoshizuku: Dry Eyes','B','+18% power · −20% chakra · −30% eye strain & blindness risk · −1 turn CD.'],
    ['Hitoshizuku: It Rains','A','+35% power · the second burst hits at 75%.'],
    ['Hitoshizuku: Sea of Tears','S','EMS peak: +55% power · −35% chakra · −2t CD · 0 strain · the second burst hits at 95%.']
  ]},
  utsusemi:{set:'hollow',label:'Mangekyō: Utsusemi',tiers:[
    ['Utsusemi: Shed Skin','B','+12% power · −5% chakra & eye strain.'],
    ['Utsusemi: Light Step','B','+18% power · −20% chakra · −30% eye strain & blindness risk · −1 turn CD.'],
    ['Utsusemi: Empty House','A','+35% power · 2 copies · blows come back at 115%.'],
    ['Utsusemi: Nobody Home','S','EMS peak: +55% power · −35% chakra · −2t CD · 0 strain · 3 copies · blows come back at 130%.']
  ]},
  shuen:{set:'floating',label:'Mangekyō: Shūen no Hi',tiers:[
    ['Shūen no Hi: Black Seed','B','+12% power · −5% chakra & eye strain.'],
    ['Shūen no Hi: Slow Burn','B','+18% power · −20% chakra · −30% eye strain & blindness risk · −1 turn CD.'],
    ['Shūen no Hi: Hungry Flame','A','+35% power · the eruption is 10% bigger.'],
    ['Shūen no Hi: The Last Fire','S','EMS peak: +55% power · −35% chakra · −2t CD · 0 strain · the eruption is 25% bigger.']
  ]},
  ukiyo:{set:'floating',label:'Mangekyō: Ukiyo',tiers:[
    ['Ukiyo: A Childhood','B','+12% power · −5% chakra & eye strain.'],
    ['Ukiyo: A House by the River','B','+18% power · −20% chakra · −30% eye strain & blindness risk · −1 turn CD.'],
    ['Ukiyo: Grandchildren','A','+35% power · the enemy also loses a turn.'],
    ['Ukiyo: A Whole Life','S','EMS peak: +55% power · −35% chakra · −2t CD · 0 strain · even legends and beasts forget every jutsu.']
  ]},
  shikizuki:{set:'lastlove',label:'Mangekyō: Shikizuki',tiers:[
    ['Shikizuki: Pencil Line','B','+12% power · −5% chakra & eye strain.'],
    ['Shikizuki: Steady Hand','B','+18% power · −20% chakra · −30% eye strain & blindness risk · −1 turn CD.'],
    ['Shikizuki: The Hour','A','+35% power · the wound bleeds 20% harder.'],
    ['Shikizuki: The Last Day','S','EMS peak: +55% power · −35% chakra · −2t CD · 0 strain · the wound bleeds 40% harder, for 6 rounds.']
  ]},
  aizogan:{set:'lastlove',label:'Mangekyō: Aizōgan',tiers:[
    ['Aizōgan: A Known Face','B','+12% power · −5% chakra & eye strain.'],
    ['Aizōgan: Without Blinking','B','+18% power · −20% chakra · −30% eye strain & blindness risk · −1 turn CD.'],
    ['Aizōgan: Their Own Hand','A','+35% power · 3 turns.'],
    ['Aizōgan: Nobody Left to Love','S','EMS peak: +55% power · −35% chakra · −2t CD · 0 strain · 4 turns, even against legends and beasts.']
  ]},
  senzogan:{set:'ancestors',label:'Mangekyō: Senzogan',tiers:[
    ['Senzogan: A Few Lamps','B','+12% power · −5% chakra & eye strain.'],
    ['Senzogan: Lowered Lids','B','+18% power · −20% chakra · −30% eye strain & blindness risk · −1 turn CD.'],
    ['Senzogan: A Hundred Lamps','A','+35% power · 5 rounds · +30% ATK.'],
    ['Senzogan: The Whole Clan Watches','S','EMS peak: +55% power · −35% chakra · −2t CD · 0 strain · 6 rounds · +40% ATK · enemy −40% dodge.']
  ]},
  kuyo:{set:'ancestors',label:'Mangekyō: Kuyō no Hi',tiers:[
    ['Kuyō no Hi: First Lamp','B','+12% power · −5% chakra & eye strain.'],
    ['Kuyō no Hi: Steady Flame','B','+18% power · −20% chakra · −30% eye strain & blindness risk · −1 turn CD.'],
    ['Kuyō no Hi: Procession','A','+35% power · the shadows strike 8% harder.'],
    ['Kuyō no Hi: Everybody Comes Home','S','EMS peak: +55% power · −35% chakra · −2t CD · 0 strain · the shadows strike 20% harder.']
  ]},
  susanoo:{set:'shared',label:'Mangekyō: Susanoo',useExisting:['st_uchiha_susanoo_ribcage','st_uchiha_susanoo_skeletal','st_uchiha_susanoo_armoured','st_uchiha_susanoo_perfect'],tiers:[
    ['Susanoo: Ribcage','A','+12% Susanoo power · −5% chakra & eye strain · Spectral ribcage armor.'],
    ['Susanoo: Skeletal','S','+18% power · −20% chakra · −30% eye strain & blindness risk · −1 turn CD.'],
    ['Susanoo: Armoured','S','+35% power · 42% max-HP armor shield.'],
    ['Susanoo: Perfect','S','EMS peak: +55% power · −35% chakra · −2t CD · 0 strain · 55% max-HP armor shield & 4-turn guard.']
  ]}
};
MS_TREE_DEFS.susanoo.useExisting=MS_SUS.map(function(row){return row[0];});
MS_TREE_DEFS.susanoo.tiers.splice(2,0,['Susanoo: Humanoid','A','+26% power · 36% armor · −25% eye strain.']);
var MS_TREE_IDS=Object.keys(MS_TREE_DEFS);
var MS_TREE_BY_AB={};

function msTreesInject(){
  var c=CLAN.clan_uchiha; if(!c||c._msAbTrees)return; c._msAbTrees=1;
  // Remove legacy generic Uchiha EMS / old Susanoo / old per-set branches so only per-ability MS trees exist
  delete c.branches.ems;
  delete c.branches.susanoo;
  Object.keys(c.branches).forEach(function(b){if(b.indexOf('mangekyo_u_')===0)delete c.branches[b];});
  c.nodes=c.nodes.filter(function(n){var b=n.branch||'';return b!=='ems'&&b.indexOf('mangekyo_u_')!==0;});
  MS_TREE_IDS.forEach(function(abId){
    var def=MS_TREE_DEFS[abId],br='mangekyo_ab_'+abId;
    c.branches[br]=def.label;
    MS_TREE_BY_AB[abId]=[];
    if(def.useExisting){
      var armor=c.nodes.find(function(n){return n.id==='st_uchiha_susanoo_armoured';});
      var human={id:MS_SUS[2][0],name:'Susanoo: Humanoid',type:'technique',rank:'A',requires:[MS_SUS[1][0]],requirements:{kekkei_genkai:['kg_mangekyo_sharingan']},effects:[],sp_cost:0,u:1};
      c.nodes.splice(c.nodes.indexOf(armor),0,human);
      armor.requires=[human.id];
      def.useExisting.forEach(function(nid,i){
        var ex=c.nodes.filter(function(x){return x.id===nid;})[0];
        if(ex){
          ex.branch=br;ex.msAb=abId;ex.msTier=i+1;
          ex.technique_ids=[];ex.effects=[];ex.name='Susanoo: '+MS_SUS[i][2];ex.requirements.kekkei_genkai=[i===4?MS_EMS:'kg_mangekyo_sharingan'];
          ex.effects.push({text:def.tiers[i][2]});
          MS_TREE_BY_AB[abId].push(ex);
        }
      });
      return;
    }
    var prev=null;
    def.tiers.forEach(function(t,i){
      var tier=i+1,nid='st_ms_'+abId+'_'+tier;
      var kgs=tier===4?[MS_EMS]:['kg_mangekyo_sharingan'];
      var node={
        id:nid,type:'technique',name:t[0],rank:t[1],branch:br,
        requires:prev?[prev]:[],
        requirements:{min_level:1,min_stats:{},kekkei_genkai:kgs},
        sp_cost:0,u:1,msAb:abId,msTier:tier,
        effects:[{text:t[2]}]
      };
      c.nodes.push(node);
      MS_TREE_BY_AB[abId].push(node);
      prev=nid;
    });
  });
}
msTreesInject();

function msOwnedAbilities(s){
  s=s||S;
  var out={};
  if(!s||!s.mk)return out;
  var keep=S;S=s;
  try{
    if(typeof mkuHasSocket==='function'){
      if(mkuHasSocket('L')&&s.mk.L&&MKU_AB[s.mk.L.ab])out[s.mk.L.ab]={side:'L',set:s.mk.L.set||MKU_AB[s.mk.L.ab].set};
      if(mkuHasSocket('R')&&s.mk.R&&MKU_AB[s.mk.R.ab])out[s.mk.R.ab]={side:'R',set:s.mk.R.set||MKU_AB[s.mk.R.ab].set};
      if(typeof mkuDualMS==='function'&&mkuDualMS())out.susanoo={side:'both',set:(typeof mkuActiveSet==='function'&&mkuActiveSet())||'itachi'};
    }
    msInherited().forEach(function(id){out[id]={side:'I',set:s.mk.donorSet||MKU_AB[id].set};});
  }finally{S=keep;}
  return out;
}

function msTreeTier(abId,s){
  s=s||S;
  if(!s||!s.learned||!abId)return 0;
  var def=MS_TREE_DEFS[abId];
  if(!def)return 0;
  var best=0;
  if(def.useExisting){
    def.useExisting.forEach(function(nid,i){if(s.learned[nid])best=Math.max(best,i+1);});
  }else{
    for(var t=1;t<=4;t++){if(s.learned['st_ms_'+abId+'_'+t])best=t;}
  }
  return s.kg&&s.kg[MS_EMS]?best:Math.min(best,abId==='susanoo'?4:3);
}

var MS_TIER_STATS=[
  {tier:0,dmg:1.00,ch:1.00,strain:1.00,cdSub:0,sig:false,emsPeak:false},
  {tier:1,dmg:1.12,ch:0.95,strain:0.95,cdSub:0,sig:false,emsPeak:false},
  {tier:2,dmg:1.18,ch:0.80,strain:0.70,cdSub:1,sig:false,emsPeak:false},
  {tier:3,dmg:1.35,ch:0.75,strain:0.65,cdSub:1,sig:true,emsPeak:false},
  {tier:4,dmg:1.55,ch:0.65,strain:0.00,cdSub:2,sig:true,emsPeak:true}
];
function msTreeBonus(abId,s){
  var t=msTreeTier(abId,s);
  if(abId==='susanoo'){
    if(t===3)return {tier:3,dmg:1.26,ch:.78,strain:.75,cdSub:1,sig:false,emsPeak:false};
    if(t>3)return Object.assign({},MS_TIER_STATS[t-1],{tier:t});
  }
  return MS_TIER_STATS[t]||MS_TIER_STATS[0];
}

function msBranchAbId(br){
  if(typeof br==='string'&&br.indexOf('mangekyo_ab_')===0)return br.slice(12);
  return null;
}
function msBranchSetId(abOrBr){
  var abId=msBranchAbId(abOrBr)||abOrBr;
  if(!abId)return (typeof mkuActiveSet==='function'&&mkuActiveSet())||'itachi';
  var own=msOwnedAbilities(S);
  if(own[abId]&&own[abId].set&&MKU_SETS[own[abId].set])return own[abId].set;
  var def=MS_TREE_DEFS[abId];
  if(def&&def.set&&MKU_SETS[def.set])return def.set;
  return (typeof mkuActiveSet==='function'&&mkuActiveSet())||'itachi';
}
function msTreeIconHTML(abOrBr,cls){
  if(typeof mkuEyeIconHTML!=='function')return '';
  var abId=msBranchAbId(abOrBr)||abOrBr;
  var sid=msBranchSetId(abId);
  var ems=typeof mkuEMS==='function'&&mkuEMS();
  var nm=(MKU_AB[abId]&&MKU_AB[abId].n)||(MKU_SETS[sid]&&MKU_SETS[sid].name)||'Mangekyō';
  return mkuEyeIconHTML(sid,cls||'ms-eye-hub',ems,nm);
}

/* Strict dynamic gating: players can ONLY view or learn MS ability trees their actual eyes possess */
var _msVis=nodeVisible;
nodeVisible=function(n){
  if(n){
    var abId=n.msAb||msBranchAbId(n.branch);
    if(abId)return !!msOwnedAbilities(S)[abId];
  }
  return _msVis.apply(this,arguments);
};
var _msBlock=nodeBlock;
nodeBlock=function(n){
  if(n){
    var abId=n.msAb||msBranchAbId(n.branch);
    if(abId&&!msOwnedAbilities(S)[abId]){
      return 'Requires '+(MKU_AB[abId]?MKU_AB[abId].n:abId)+' in your Mangekyō eyes';
    }
  }
  return _msBlock.apply(this,arguments);
};
var _msBr=myBranches;
myBranches=function(){
  var br=_msBr.apply(this,arguments),own=msOwnedAbilities(S);
  Object.keys(br).forEach(function(k){
    var abId=msBranchAbId(k);
    if(abId&&!own[abId])delete br[k];
  });
  return br;
};

/* Eye-taking fixes: non-Uchiha with any MS eye socket sees ONLY their owned per-ability MS trees; transplant restores sight */
function msNonUchihaNodes(){
  var out=[];
  if(!S||!S.mk||S.clan==='clan_uchiha'||!CLAN.clan_uchiha)return out;
  var own=msOwnedAbilities(S),u=CLAN.clan_uchiha;
  Object.keys(own).forEach(function(abId){
    var br='mangekyo_ab_'+abId;
    if(!OPEN_BR[br])OPEN_BR[br]=u.branches[br]||('Mangekyō: '+(MKU_AB[abId]?MKU_AB[abId].n:abId));
    (MS_TREE_BY_AB[abId]||[]).forEach(function(n){out.push(n);});
  });
  return out;
}
var _msETN=eyeTreeNodes;eyeTreeNodes=function(){var out=_msETN.apply(this,arguments);
  try{var extra=msNonUchihaNodes();if(extra.length){var have={};out.forEach(function(n){have[n.id]=1;});out=out.concat(extra.filter(function(n){return !have[n.id];}));}}catch(e){}
  return out;};
var _msCN=clanNodes;clanNodes=function(cid){var r=_msCN.apply(this,arguments);
  try{if(S&&cid===S.clan&&S.mk&&S.clan!=='clan_uchiha'){var extra=msNonUchihaNodes();if(extra.length){var have={};r.forEach(function(n){have[n.id]=1;});r=r.concat(extra.filter(function(n){return !have[n.id];}));}}}catch(e){}
  return r;};
var _msFN=findNode;findNode=function(id){var n=_msFN.apply(this,arguments);
  if(n||!S||!S.mk||S.clan==='clan_uchiha')return n;
  var extra=msNonUchihaNodes();for(var i=0;i<extra.length;i++)if(extra[i].id===id)return extra[i];
  return null;};

var _msTE2=takeEyes;takeEyes=function(kg,from){
  if(S&&S.blind&&kg){var nm=(D.kgs[kg]||{}).name||kg;if(hasKG(kg)){S.blind=false;S.strain=0;
      log('👁️ You had '+from+'’s '+nm+' transplanted in place of your ruined eyes. You can see again.','kg');if(typeof tlAdd==='function')tlAdd('👁️ Sight restored with '+from+'’s eyes.','kg');
      queueModal({title:'👁️ Sight restored',text:'How it happened: you took '+from+'’s '+nm+' and had them transplanted in place of your blind eyes. Your sight is back and eye strain starts again from 0.',choices:[{text:'Continue'}]});return true;}
    var r=_msTE2.apply(this,arguments);if(r){S.blind=false;S.strain=0;log('👁️ The new eyes also gave you your sight back.','kg');}return r;}
  return _msTE2.apply(this,arguments);};
try{combatAPI.takeEyes=takeEyes;}catch(e){}

function msDupFix(s){if(!s||!s.learned||typeof TR_DUP==='undefined')return;Object.keys(TR_DUP).forEach(function(id){if(s.learned[id]){delete s.learned[id];s.learned[TR_DUP[id]]=1;}});}
var _msLoad2=MKU.ensure;MKU.ensure=function(s){msDupFix(s);return _msLoad2.apply(this,arguments);};

var MSYS={log:function(t,c){log(t,c);},why:msWhyText,sus:msSusSync,eyeM:msEyeM,ems:msEmsTransplant,use:msUse,storyMap:MS_STORY,storyChoices:msStoryChoices,applyStory:msApplyStory,detectStoryCat:msDetectStoryCat,trees:MS_TREE_DEFS,treeIds:MS_TREE_IDS,treeNodes:MS_TREE_BY_AB,ownedAbilities:msOwnedAbilities,treeTier:msTreeTier,treeBonus:msTreeBonus,treeIconHTML:msTreeIconHTML,branchSetId:msBranchSetId};
