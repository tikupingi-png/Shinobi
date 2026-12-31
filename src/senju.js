/* ---------- Senju Clan Rework (senju.js): Guaranteed Equal KGs, Wood Suppression, 3 Signature Paths & Story Events ---------- */
var SJ_KGS=['kg_mokuton','kg_tsunami_release','kg_vitality_release','kg_volcano_release','kg_typhoon_release'];
// Register these before creating any life. The brothers' historical status only controls their own moves.
for(const [id,name,desc,steps] of [
  ['kg_volcano_release','Volcano Release','Fissure Vent combines Earth and Fire to erupt beneath an attacker and interrupt their strike.',['Ember','Fault','Vent','Caldera','Eruption']],
  ['kg_typhoon_release','Typhoon Release','Turning Wall drives the enemy back with Wind, raising a shield and boosting speed.',['Draft','Eddy','Gale','Vortex','Eye']]
]){
  D.kgs[id]={name,jp:'',type:'kekkei_genkai',cls:'simulator-original',clans:['clan_senju'],desc,
    stages:steps.map((name,i)=>({name,th:[0,20,40,65,85][i],fx:[]}))};
  CLAN.clan_senju.awakening.push({kg_id:id,conditions:[],chance_per_trigger:.25,chance_lifetime:.2});
}
for(const a of CLAN.clan_senju.awakening)if(SJ_KGS.includes(a.kg_id))a.chance_lifetime=.2;

var SJ_INVENTIONS=[
  'High-Pressure Water Needle Matrix',
  'Space-Time Kunai Seal Array',
  'Multi-Layer Shadow Clone Relay',
  'Hydro-Kinetic Barrier Formula',
  'Flying Raijin Step-Echo Variant',
  'Forbidden Chakra Conduit Theory',
  'Senju Thousand-Skill Tactical Codex'
];

function sjS(st){
  st=st||S; if(!st)return null;
  if(!st.sj||typeof st.sj!=='object')st.sj={byakugo:0,byakugoAuto:1,byakugoYr:-1,labCount:0,labYr:-1,inventions:[],edoUses:0,suspicion:0,hospitalChief:0,triageYr:-1,fate:null,uchiha:null,cellHunters:0,ev:{}};
  if(!st.sj.ev)st.sj.ev={};
  if(!Array.isArray(st.sj.inventions))st.sj.inventions=[];
  return st.sj;
}

function sjHasAnyKG(st){
  st=st||S; if(!st||!st.kg)return false;
  return SJ_KGS.some(function(k){return !!st.kg[k];});
}

function sjHasDestKG(st){
  st=st||S; if(!st||!st.destiny)return false;
  return SJ_KGS.some(function(k){return !!st.destiny[k];});
}

function sjEnsureDestiny(st){
  st=st||S; if(!st||st.clan!=='clan_senju')return null;
  if(sjHasAnyKG(st)||sjHasDestKG(st))return null;
  var pool=SJ_KGS.filter(function(k){return !!D.kgs[k];});
  if(!pool.length)return null;
  var pick=pool[Math.floor(R()*pool.length)];
  var aw=((CLAN.clan_senju&&CLAN.clan_senju.awakening)||[]).filter(function(a){return a.kg_id===pick;})[0]||{};
  st.destiny=st.destiny||{};
  st.destiny[pick]={per:Math.max(aw.chance_per_trigger||0.25,0.25),cond:aw.conditions||[],guaranteed:1};
  return pick;
}

function sjHasMedical(st){
  st=st||S; if(!st)return false;
  var L=st.learned||{};
  return !!(L.st_senju_mystical_palm||L.st_senju_adv_mystical_palm||L.st_senju_creation_rebirth||L.st_senju_strength_of_hundred||hasKG('kg_vitality_release'));
}

function sjHasByakugoAccess(st){
  st=st||S; if(!st||st.clan!=='clan_senju')return false;
  var L=st.learned||{};
  return !!(L.st_senju_strength_of_hundred||L.st_senju_creation_rebirth||hasKG('kg_vitality_release')||L.st_senju_mystical_palm);
}

function sjHasRaijin(st){
  st=st||S; if(!st)return false;
  var L=st.learned||{};
  return !!(L.st_senju_flying_thunder_god||L.st_namikaze_ftg||(sjS(st)&&sjS(st).labCount>=2));
}

function sjIsWoodMove(m){
  if(!m)return false;
  var tid=m.tid||'', nm=m.name||'';
  if(/^tq_senju_(wood|deep_forest|four_pillar|true_thousand_hands)/.test(tid))return true;
  if(/Wood Release|Mokuton|Mokujin|Thousand Hands|World of Trees|Cutting Technique/i.test(nm))return true;
  return false;
}

function sjIsHighChakraFoe(o){
  if(!o)return false;
  if(o.mode&&o.mode.k==='bijuu')return true;
  if(o.shield>0)return true;
  if((o.maxch||0)>=800||(o.ch||0)>=600)return true;
  if((o.kgs||[]).some(function(k){return /rinnegan|mangekyo|tenseigan/.test(k);}))return true;
  if(/tailed|bijuu|bijū|jinch|kurama|kyubi|kyūbi|shukaku|gyuki|gyūki|susanoo|madara|obito|kaguya|hashirama/i.test((o.name||'')+' '+(o.id||'')))return true;
  return false;
}

function sjActivateByakugo(c,f,auto){
  var sj=sjS(); if(!sj||sj.byakugo<40||f.sjByakugoUsed)return false;
  var spent=Math.min(50,sj.byakugo);
  sj.byakugo=Math.max(0,Math.round(sj.byakugo-spent));
  f.sjByakugoUsed=1;
  f.sjByakugoT=4;
  f.sjByakugoRegen=0.18;
  var heal=Math.max(1,Math.round(f.maxhp*(auto?0.45:0.35)));
  f.hp=Math.min(f.maxhp,(f.hp<=0?0:f.hp)+heal);
  addMod(f,'atk',55,4,'Byakugō Seal');
  addMod(f,'def',25,4,'Byakugō Seal');
  c.log.push(auto
    ?'💎 Lethal blow intercepted! Your Hundred Healings Seal (Byakugō) shatters open — healed +'+heal+' HP, +55% ATK, +25% DEF, and rapid mitotic regen (4t)!'
    :'💎 You release the Hundred Healings Seal (Byakugō)! Healed +'+heal+' HP, +55% ATK, +25% DEF, and rapid mitotic regen (4t)!');
  return true;
}

/* ---- Combat Hooks: Wood Suppression, Wood Sage Mode, Edo Tensei Consequences, Byakugō ---- */
var _sjLegal=legal;
legal=function(c,f){
  var L=_sjLegal.apply(this,arguments);
  try{
    if(f&&f.isP&&S&&S.clan==='clan_senju'){
      var sj=sjS();
      if(sj&&sj.byakugo>=40&&!f.sjByakugoUsed){
        L.push({id:'sj:byakugo',label:'💎 Unleash Byakugō Seal ('+Math.round(sj.byakugo)+'%)',cost:0,cat:'buf'});
      }
    }
  }catch(e){}
  return L;
};
if(typeof combatAPI==='object'&&combatAPI)combatAPI.legal=legal;
var _sjCatItems=catItems;
catItems=function(c){
  var g=_sjCatItems.apply(this,arguments);
  try{
    var L=legal(c,c.p),bya=L.filter(function(x){return x.id==='sj:byakugo';})[0];
    if(bya&&g&&g.buf)g.buf.push({x:bya,ok:true});
  }catch(e){}
  return g;
};

var _sjDo=doAction;
doAction=function(c,f,o,act){
  if(act==='sj:byakugo'){
    sjActivateByakugo(c,f,false);
    return;
  }
  var hadSage=f&&f.mode&&f.mode.k==='sage';
  var r=_sjDo.apply(this,arguments);
  try{
    // 1. Wood Sage Mode enhancement when Senju + Mokuton activates Sage Mode
    if(act==='t:tq_mode_sage'&&!hadSage&&f&&f.mode&&f.mode.k==='sage'&&!c.over){
      var hasWood=f.isP?hasKG('kg_mokuton'):((f.kgs||[]).indexOf('kg_mokuton')>=0);
      if(hasWood){
        f.mode.woodSage=1;
        f.mode.all=1.5;
        c.log.push('🌲 Wood Sage Mode awakened! Nature energy amplifies your Wood Release (+50% power, +5% HP regen/turn, boosted chakra suppression).');
      }
    }
    // 2. Wood Release Chakra & Tailed-Beast Suppression
    if(act&&act.indexOf('t:')===0&&f&&o&&!c.over){
      var mv=(f.moves||[]).filter(function(x){return x.id===act;})[0];
      var fHasWood=f.isP?hasKG('kg_mokuton'):((f.kgs||[]).indexOf('kg_mokuton')>=0);
      if(mv&&fHasWood&&sjIsWoodMove(mv)){
        var mast=(f.isP&&S.kg&&S.kg.kg_mokuton)?(S.kg.kg_mokuton.mastery||0):30;
        var woodSageBoost=(f.mode&&f.mode.woodSage&&!f.mode.gather)?1.25:1;
        var drainPct=Math.min(0.32,(0.12+mast*0.0012)*woodSageBoost);
        var drain=Math.min(o.ch,Math.max(25,Math.round((o.maxch||300)*drainPct)));
        if(drain>0)o.ch=Math.max(0,o.ch-drain);
        var bonus=0;
        if(sjIsHighChakraFoe(o)&&o.hp>0){
          var mult=(o.mode&&o.mode.k==='bijuu')?0.9:0.55;
          bonus=Math.round(Math.max(20,basePow(f.lv)*mult)*ampSage154(f));
          var shCut=0;
          if(o.shield>0){shCut=Math.min(o.shield,bonus);o.shield-=shCut;}
          var hpCut=Math.max(0,bonus-shCut);
          if(hpCut>0)o.hp=Math.max(0,o.hp-hpCut);
          if(o.mode&&o.mode.k==='bijuu'&&o.mode.t>1)o.mode.t--;
        }
        c.log.push('🌲 Wood Release suppresses '+(o.isP?'your':o.name+'’s')+' chakra'+(drain>0?' (-'+drain+' chakra':'')+(bonus>0?(drain>0?', +':' (+')+bonus+' suppression impact!':(drain>0?')':''))+(drain>0&&bonus>0?')':'')+'!');
        if(f.isP)addMastery('kg_mokuton',2);
      }
      // 3. Edo Tensei dark consequences on cast
      if(mv&&mv.tid==='tq_senju_edo_tensei'&&f.isP&&S){
        var sj=sjS();
        sj.edoUses++;
        sj.suspicion=clamp((sj.suspicion||0)+18,0,100);
        S.rep=Math.max(0,S.rep-3);
        c.log.push('⚰️ Edo Tensei tears a soul back from the Pure Land. Dark rumors will follow you (suspicion '+sj.suspicion+'/100).');
      }
    }
    // 4. Byakugō Lethal Fight Auto-Save (intercepts critical/fatal hits before finish)
    if(o&&o.isP&&!c.over&&c.lethal&&!c.spar&&S&&S.clan==='clan_senju'){
      var sj2=sjS();
      if(sj2&&sj2.byakugoAuto&&sj2.byakugo>=40&&!o.sjByakugoUsed&&o.hp<=Math.round(o.maxhp*0.25)){
        sjActivateByakugo(c,o,true);
      }
    }
  }catch(e){}
  return r;
};
if(typeof combatAPI==='object'&&combatAPI)combatAPI.doAction=doAction;

var _sjEndTurn=endTurn;
endTurn=function(c,f,o){
  _sjEndTurn.apply(this,arguments);
  try{
    if(f&&f.hp>0){
      if(f.sjByakugoT>0){
        var h1=Math.max(1,Math.round(f.maxhp*(f.sjByakugoRegen||0.18)));
        f.hp=Math.min(f.maxhp,f.hp+h1);
        f.sjByakugoT--;
        c.log.push('💎 Byakugō mitotic regeneration restores +'+h1+' HP.');
      }
      if(f.mode&&f.mode.woodSage&&!f.mode.gather&&f.mode.t>0){
        var h2=Math.max(1,Math.round(f.maxhp*0.05));
        f.hp=Math.min(f.maxhp,f.hp+h2);
        c.log.push('🌲 Wood Sage vitality restores +'+h2+' HP.');
      }
    }
  }catch(e){}
};

var _sjLearn=learn;
learn=function(id){
  var r=_sjLearn.apply(this,arguments);
  try{
    if(r&&id==='st_senju_edo_tensei'&&S){
      var sj=sjS();
      sj.suspicion=clamp((sj.suspicion||0)+12,0,100);
      log('⚰️ You mastered Tobirama’s forbidden Edo Tensei. Konoha’s elders watch necromancy with dread (suspicion '+sj.suspicion+'/100).','bad');
    }
  }catch(e){}
  return r;
};

/* ---- Signature Senju Clan Actions: Tobirama Lab, Byakugō Charging, Konoha Hospital ---- */
function sjLostNotes(){return !!S?.ford?.tobiramaDead;}
function sjLabResearch(){
  if(!S||S.clan!=='clan_senju'||!S.alive)return false;
  var sj=sjS();
  if(S.age<12){log('🧪 You must be at least 12 to research in the Senju Clan Lab.','info');return false;}
  if(sj.labYr===S.age){log('🧪 You’ve already sat over Tobirama’s notes this year.','info');return false;}
  sj.labYr=S.age;
  sj.labCount++;
  // The incomplete notebooks survive. Reconstruct the seal before advancing the original research.
  var reconstruct=sjLostNotes()&&!sj.reconstructed&&sj.labCount<=2;
  if(reconstruct){sj.reconstructed=true;sj.labCount--;}
  var invName=reconstruct?'Reconstructed river seal':SJ_INVENTIONS[(sj.labCount-1)%SJ_INVENTIONS.length];
  if(sj.inventions.indexOf(invName)<0)sj.inventions.push(invName);
  S.stats.intelligence=clamp((S.stats.intelligence||20)+2,1,100);
  S.stats.ninjutsu=clamp((S.stats.ninjutsu||20)+2,1,100);
  S.stats.speed=clamp((S.stats.speed||20)+1,1,100);
  gainXP(35,'Senju Clan Lab research');
  var extra='';
  if(sj.labCount===2){
    S.rep+=3;
    extra=' Your space-time formulas unlock tactical Flying Raijin insight!';
  }else if(sj.labCount===3){
    S.rep+=4;
    extra=' You uncovered Tobirama’s sealed forbidden jutsu notes.';
  }
  log('🧪 Senju Clan Lab · '+(reconstruct?'Tobirama left a torn notebook at the ford. You reconstructed its missing diagram. ':sjLostNotes()?'Working from the recovered fragments, you developed the ':'You sat over Tobirama’s notes until you understood the ')+invName+' (+2 INT, +2 NIN, +1 SPD).'+extra,'good');
  save(); if(!HEADLESS)render();
  return true;
}

function sjChargeByakugo(){
  if(!S||S.clan!=='clan_senju'||!S.alive)return false;
  var sj=sjS();
  if(!sjHasByakugoAccess(S)){log('💎 Learn medical ninjutsu or Vitality Release first to form a Byakugō seal.','info');return false;}
  if(sj.byakugoYr===S.age){log('💎 You already focused chakra into your Byakugō seal this year.','info');return false;}
  if(sj.byakugo>=100){log('💎 Your Hundred Healings Seal is already at 100% capacity!','info');return false;}
  sj.byakugoYr=S.age;
  sj.byakugo=clamp(sj.byakugo+20,0,100);
  S.stats.chakra_control=clamp((S.stats.chakra_control||20)+2,1,100);
  log('💎 You stored pure chakra into your forehead diamond seal. Byakugō charge: '+sj.byakugo+'% (+2 Chakra Control).','good');
  save(); if(!HEADLESS)render();
  return true;
}

function sjHospitalAction(){
  if(!S||S.clan!=='clan_senju'||!S.alive)return false;
  var sj=sjS();
  if(S.age<16||!sjHasMedical(S)){log('🏥 Requires age 16+ and medical ninjutsu (or Vitality Release) to lead the Konoha Hospital.','info');return false;}
  if(!sj.hospitalChief){
    sj.hospitalChief=1;
    sj.triageYr=S.age;
    S.rel[S.village]=clamp((S.rel[S.village]||0)+10,-100,100);
    S.rep+=6;
    S.ryo+=2500;
    log('🏥 Following Tsunade’s legacy, you are appointed Chief of the Konoha Hospital! (+10 village standing, +6 rep, +2,500 ryō/yr stipend).','good');
    save(); if(!HEADLESS)render();
    return true;
  }
  if(sj.triageYr===S.age){log('🏥 You already led a hospital triage rotation this year.','info');return false;}
  sj.triageYr=S.age;
  S.health=clamp(S.health+20,0,100);
  if(S.injuries&&S.injuries.length)S.injuries.shift();
  S.rel[S.village]=clamp((S.rel[S.village]||0)+4,-100,100);
  S.rep+=3;
  S.ryo+=1000;
  log('🏥 Konoha Hospital War-Front Triage: You saved critical shinobi and steadied the ward (+20 health, +4 village standing, +3 rep, +1,000 ryō).','good');
  save(); if(!HEADLESS)render();
  return true;
}

/* ---- Senju Story Events ---- */
function sjRunEvent(id,choiceIdx){
  if(!S||!S.alive)return false;
  var sj=sjS();
  var def=SJ_EVENTS[id];
  if(!def)return false;
  var ev=def();
  sj.ev[id]=(sj.ev[id]||0)+1;
  if(HEADLESS||typeof choiceIdx==='number'){
    var idx=typeof choiceIdx==='number'?choiceIdx:0;
    var ch=ev.choices[idx]||ev.choices[0];
    if(ch&&ch.fn)ch.fn();
    return true;
  }
  queueModal({title:ev.title,text:ev.text,choices:ev.choices});
  return true;
}

var SJ_EVENTS={
  sj_ev_wood_choice:function(){
    var hasW=hasKG('kg_mokuton');
    var choices=[];
    if(hasW){
      choices.push({text:'🌲 [Use Wood Release] Suppress the Tailed Beast surge & rebuild the town',fn:function(){
        S.rel[S.village]=clamp((S.rel[S.village]||0)+18,-100,100);
        S.rep+=12; S.clanStanding=clamp((S.clanStanding||50)+10,0,100);
        addMastery('kg_mokuton',8);
        log('🌲 [Use Wood Release] Giant wooden pillars erupt to bind the rampaging Tailed Beast chakra, then bloom into new timber homes for the displaced townsfolk! (+18 village standing, +12 rep).','kg');
      }});
    }
    choices.push({text:'🛡️ Evacuate the civilians and hold the perimeter',fn:function(){
      S.rel[S.village]=clamp((S.rel[S.village]||0)+6,-100,100);
      S.rep+=4; S.health=clamp(S.health-8,1,100);
      log('🛡️ You led the civilian evacuation through the storm of chakra (+6 village standing, +4 rep, -8 health).','info');
    }});
    return {
      title:'🌲 Rampage at the Border Town',
      text:'A Jinchūriki’s seal fractures near a war-torn border town, unleashing violent Tailed Beast chakra that threatens to flatten every shelter.',
      choices:choices
    };
  },

  sj_ev_raijin_choice:function(){
    var hasR=sjHasRaijin(S);
    var choices=[];
    if(hasR){
      choices.push({text:'⚡ [Use Flying Raijin] Flash-extract the entire pinned squad',fn:function(){
        S.rep+=10; S.rel[S.village]=clamp((S.rel[S.village]||0)+12,-100,100);
        S.stats.speed=clamp((S.stats.speed||20)+2,1,100);
        log('⚡ [Use Flying Raijin] In a blinding flash of yellow seals, you teleport your entire pinned squad past the kill-zone with zero casualties! (+12 village standing, +10 rep, +2 SPD).','good');
      }});
    }
    choices.push({text:'⚔️ Fight a rearguard action to buy your squad time',fn:function(){
      S.rep+=5; S.health=clamp(S.health-12,1,100);
      log('⚔️ You held the choke point against the ambush long enough for your squad to break out (+5 rep, -12 health).','info');
    }});
    return {
      title:'⚡ Ambush in the Gorge',
      text:'Enemy hunter-nin spring an explosive-tag encirclement around your squad. Without an instant escape, half your comrades will not make it out.',
      choices:choices
    };
  },

  sj_ev_byakugo_choice:function(){
    var sj=sjS();
    var hasB=sj.byakugo>=35||!!(S.learned&&S.learned.st_senju_strength_of_hundred);
    var choices=[];
    if(hasB){
      choices.push({text:'💎 [Use Byakugō] Unleash the Hundred Healings Seal across the war ward',fn:function(){
        sj.byakugo=Math.max(0,sj.byakugo-35);
        S.rel[S.village]=clamp((S.rel[S.village]||0)+16,-100,100);
        S.rep+=11; S.happiness=clamp(S.happiness+8,0,100);
        log('💎 [Use Byakugō] Your diamond seal blooms as you channel massive mitotic healing across the triage tent, pulling dozens of dying comrades back from the brink! (+16 village standing, +11 rep).','good');
      }});
    }
    choices.push({text:'🩹 Perform grueling triage by hand through the night',fn:function(){
      S.rel[S.village]=clamp((S.rel[S.village]||0)+5,-100,100);
      S.health=clamp(S.health-10,1,100);
      log('🩹 You worked until dawn stabilizing the wounded (+5 village standing, -10 health).','info');
    }});
    return {
      title:'💎 The Dying War Front',
      text:'A shattered frontline division floods the field hospital. Dozens of shinobi are fading fast—ordinary medical ninjutsu cannot reach them all in time.',
      choices:choices
    };
  },

  sj_ev_cell_hunters:function(){
    var sj=sjS();
    sj.cellHunters=(sj.cellHunters||0)+1;
    var foeName=sj.cellHunters%2===1?'Orochimaru’s Cell Harvesters':'Danzō’s Root Extraction Squad';
    return {
      title:'🧬 Cell Hunters in the Shadows',
      text:foeName+' corner you on a quiet road. They whisper of the First Hokage’s flesh—and demand a sample of your living Senju cells.',
      choices:[
        {text:'⚔️ Fight them off!',fn:function(){
          var en=combatAPI.genEnemy(S.level>=30?'A':'B');
          en.name=foeName;
          en.maxch=Math.max(en.maxch||600,850); en.ch=en.maxch;
          runCombat({kind:'senju_hunters',rank:S.level>=30?'A':'B',title:'Defending against '+foeName,enemy:en,lethal:true,deathChance:0.15,onEnd:function(res){
            if(res==='win'){S.rep+=8;S.clanStanding=clamp((S.clanStanding||50)+8,0,100);log('⚔️ You drove off '+foeName+' and protected the Senju bloodline (+8 rep, +8 clan standing).','good');}
          }});
        }},
        {text:'🕶️ Cut a dark deal (ryō & forbidden notes, heavy cost)',fn:function(){
          S.ryo+=5000;
          S.stats.ninjutsu=clamp((S.stats.ninjutsu||20)+3,1,100);
          S.health=clamp(S.health-15,1,100);
          S.rep=Math.max(0,S.rep-8);
          sj.suspicion=clamp((sj.suspicion||0)+20,0,100);
          log('🕶️ You surrendered a vial of Senju cells in secret (+5,000 ryō, +3 NIN, -15 health, -8 rep, suspicion +20).','bad');
        }},
        {text:'🌿 Channel your Senju vitality to fortify yourself & heal allies',fn:function(){
          S.health=clamp(S.health+15,0,100);
          S.clanStanding=clamp((S.clanStanding||50)+6,0,100);
          S.rel[S.village]=clamp((S.rel[S.village]||0)+6,-100,100);
          if(hasKG('kg_vitality_release'))addMastery('kg_vitality_release',6);
          else if(hasKG('kg_mokuton'))addMastery('kg_mokuton',5);
          log('🌿 You refused to let your blood become a weapon, instead pouring your Senju vitality into healing wounded Konoha shinobi (+15 health, +6 clan & village standing).','good');
        }}
      ]
    };
  },

  sj_ev_clan_fate:function(){
    var sj=sjS();
    return {
      title:'🏯 The Fate of the Senju Clan',
      text:'Konoha’s elders gather before the Senju compound. Will you preserve the Senju as a separate, proud great clan—or follow Hashirama’s dream and blend the Senju into the fabric of Konoha itself?',
      choices:[
        {text:'🌳 Keep Senju as a Separate Great Clan (clan power & treasury)',fn:function(){
          sj.fate='separate';
          S.clanStanding=clamp((S.clanStanding||50)+15,0,100);
          S.ryo+=4000;
          S.rep+=5;
          log('🌳 Senju Clan Fate: You preserved the Senju as a proud separate great clan (+15 clan standing, +4,000 ryō treasury, +5 rep).','good');
        }},
        {text:'🍃 Blend into Konoha (trade exclusivity for Hokage backing)',fn:function(){
          sj.fate='blend';
          S.rel[S.village]=clamp((S.rel[S.village]||0)+25,-100,100);
          S.rep+=15;
          ['clan_sarutobi','clan_nara','clan_akimichi','clan_yamanaka','clan_hyuga'].forEach(function(cid){
            S.rel[cid]=clamp((S.rel[cid]||0)+12,-100,100);
          });
          log('🍃 Senju Clan Fate: You chose to blend the Senju into Konoha—trading clan exclusivity for village-wide Hokage backing (+25 village standing, +15 rep, allied clan respect).','good');
        }}
      ]
    };
  },

  sj_ev_uchiha_diplomacy:function(){
    var sj=sjS();
    return {
      title:'⚖️ The Senju–Uchiha Question',
      text:'Tensions stir between the Senju legacy and the Uchiha Police Force. The village looks to you to set the Senju stance toward Konoha’s other founding clan.',
      choices:[
        {text:'🕊️ Hashirama’s Peace Stance (reconciliation & shared trust)',fn:function(){
          sj.uchiha='peace';
          S.rel.clan_uchiha=clamp((S.rel.clan_uchiha||0)+30,-100,100);
          S.rel[S.village]=clamp((S.rel[S.village]||0)+10,-100,100);
          S.rep+=6;
          log('🕊️ Uchiha Diplomacy: You upheld Hashirama’s dream of peace (+30 Uchiha relations, +10 village standing, +6 rep).','good');
        }},
        {text:'🛡️ Tobirama’s Hardline Stance (security, vigilance & authority)',fn:function(){
          sj.uchiha='hardline';
          S.rel.clan_uchiha=clamp((S.rel.clan_uchiha||0)-25,-100,100);
          S.rel[S.village]=clamp((S.rel[S.village]||0)+12,-100,100);
          S.stats.intelligence=clamp((S.stats.intelligence||20)+4,1,100);
          S.stats.perception=clamp((S.stats.perception||20)+4,1,100);
          log('🛡️ Uchiha Diplomacy: You adopted Tobirama’s pragmatic hardline stance (+12 village standing, +4 INT, +4 PER, -25 Uchiha relations).','info');
        }}
      ]
    };
  },

  sj_ev_edo_consequence:function(){
    var sj=sjS();
    return {
      title:'⚰️ Shadows of the Impure World',
      text:'Konoha’s elders summon you behind closed doors. Word has leaked of your Edo Tensei work—the forbidden art Tobirama himself feared.',
      choices:[
        {text:'📜 Seal the scroll and swear never to abuse it',fn:function(){
          sj.suspicion=Math.max(0,sj.suspicion-25);
          S.rel[S.village]=clamp((S.rel[S.village]||0)+8,-100,100);
          S.rep+=4;
          log('📜 You sealed your Edo Tensei notes before the council, calming village fears (suspicion -25, +8 village standing).','good');
        }},
        {text:'⚖️ Defend Tobirama’s doctrine — forbidden arts exist to protect Konoha',fn:function(){
          sj.suspicion=clamp(sj.suspicion+10,0,100);
          S.stats.willpower=clamp((S.stats.willpower||20)+4,1,100);
          S.rep=Math.max(0,S.rep-4);
          log('⚖️ You stood your ground before the elders (+4 Willpower, -4 rep, suspicion +10).','info');
        }},
        {text:'🕶️ Move the research underground with Root',fn:function(){
          sj.suspicion=clamp(sj.suspicion+25,0,100);
          S.ryo+=3500;
          S.stats.ninjutsu=clamp((S.stats.ninjutsu||20)+3,1,100);
          S.rep=Math.max(0,S.rep-10);
          log('🕶️ Root shelters your forbidden research in the dark (+3,500 ryō, +3 NIN, -10 rep, suspicion +25).','bad');
        }}
      ]
    };
  }
};

/* ---- Yearly & Lifecycle Hooks ---- */
function sjYear(){
  if(!S||S.clan!=='clan_senju'||!S.alive)return;
  var sj=sjS();
  sjEnsureDestiny(S);
  // Passive Byakugō forehead seal charging
  if(sjHasByakugoAccess(S)&&sj.byakugo<100){
    sj.byakugo=clamp(sj.byakugo+12,0,100);
  }
  // Konoha Hospital Chief passive yearly stipend & standing
  if(sj.hospitalChief){
    S.ryo+=2500;
    S.rel[S.village]=clamp((S.rel[S.village]||0)+2,-100,100);
  }
  // Separate clan fate passive training bonus
  if(sj.fate==='separate'){
    S.clanStanding=clamp((S.clanStanding||50)+1,0,100);
  }
  // Trigger Senju story events cleanly
  if(!HEADLESS){
    if(S.age>=16&&!sj.uchiha&&!sj.ev.sj_ev_uchiha_diplomacy&&R()<0.35){sjRunEvent('sj_ev_uchiha_diplomacy');return;}
    if(S.age>=18&&!sj.fate&&!sj.ev.sj_ev_clan_fate&&R()<0.35){sjRunEvent('sj_ev_clan_fate');return;}
    if((sj.edoUses>0||sj.suspicion>=20)&&!sj.ev.sj_ev_edo_consequence&&R()<0.5){sjRunEvent('sj_ev_edo_consequence');return;}
    if(S.age>=14&&hasKG('kg_mokuton')&&!sj.ev.sj_ev_wood_choice&&R()<0.25){sjRunEvent('sj_ev_wood_choice');return;}
    if(S.age>=15&&sjHasRaijin(S)&&!sj.ev.sj_ev_raijin_choice&&R()<0.25){sjRunEvent('sj_ev_raijin_choice');return;}
    if(S.age>=16&&sj.byakugo>=35&&!sj.ev.sj_ev_byakugo_choice&&R()<0.25){sjRunEvent('sj_ev_byakugo_choice');return;}
    if(S.age>=15&&sj.cellHunters<2&&R()<0.14){sjRunEvent('sj_ev_cell_hunters');return;}
  }
}

var _sjNewLife=newLife;
newLife=function(){
  var r=_sjNewLife.apply(this,arguments);
  try{if(S&&S.clan==='clan_senju'){sjS();sjEnsureDestiny(S);}}catch(e){}
  return r;
};

var _sjContinueAs=continueAs;
continueAs=function(){
  var r=_sjContinueAs.apply(this,arguments);
  try{if(S&&S.clan==='clan_senju'){sjS();sjEnsureDestiny(S);}}catch(e){}
  return r;
};

var _sjAgeUp=ageUp;
ageUp=function(){
  var r=_sjAgeUp.apply(this,arguments);
  try{sjYear();}catch(e){}
  return r;
};

/* ---- Senju Clan Hall UI (Ninja Tab Card + Modal, 390px mobile-safe) ---- */
function sjHTML(){
  var sj=sjS();
  var kgs=SJ_KGS.filter(function(k){return hasKG(k);}).map(function(k){return D.kgs[k]?D.kgs[k].name:k;});
  var h='<div class="card" style="margin-bottom:8px"><b>🌳 Clan of a Thousand Skills</b>'+
    '<div class="muted" style="margin-top:4px">Bloodline: '+(kgs.length?esc(kgs.join(', ')):'Dormant (awakens by age 12)')+'</div>'+
    '<div class="muted">Clan Lab Inventions: '+sj.labCount+(sj.hospitalChief?' · 🏥 Konoha Hospital Chief':'')+(sj.fate?' · Fate: '+(sj.fate==='blend'?'Blended into Konoha':'Separate Great Clan'):'')+(sj.uchiha?' · Uchiha: '+(sj.uchiha==='peace'?'Hashirama Peace':'Tobirama Hardline'):'')+'</div>'+
    (sj.suspicion>0?'<div class="muted" style="color:var(--bad)">⚰️ Forbidden Suspicion: '+sj.suspicion+'/100</div>':'')+
    '</div>';
  h+='<div class="card" style="margin-bottom:8px"><b>💎 Hundred Healings Seal (Byakugō)</b>'+
    bar('Seal Charge',sj.byakugo,'#a855f7')+
    '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px">'+
    '<button class="chip actchip" data-sj="byakugo"'+(sj.byakugoYr===S.age||sj.byakugo>=100||!sjHasByakugoAccess(S)?' disabled':'')+'>💎 Charge Seal (+20%)</button>'+
    '<button class="chip" data-sj="auto">'+(sj.byakugoAuto?'✅':'⬜')+' Lethal Auto-Save</button>'+
    '</div></div>';
  h+='<div class="card" style="margin-bottom:8px"><b>🏛️ Three Signature Paths</b>'+
    '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px">'+
    '<button class="chip actchip" data-sj="lab"'+(S.age<12||sj.labYr===S.age?' disabled':'')+'>🧪 Clan Lab: '+(sjLostNotes()?'The unfinished notebook':'Tobirama’s Notes')+'</button>'+
    '<button class="chip actchip" data-sj="hosp"'+(S.age<16||!sjHasMedical(S)||(sj.hospitalChief&&sj.triageYr===S.age)?' disabled':'')+'>🏥 '+(sj.hospitalChief?'War-Front Triage':'Lead Konoha Hospital')+'</button>'+
    '<button class="chip actchip" data-sj="own">💡 Your own jutsu</button>'+
    (!sj.fate&&S.age>=16?'<button class="chip actchip" data-sj="fate">🏯 Decide Clan Fate</button>':'')+
    (!sj.uchiha&&S.age>=14?'<button class="chip actchip" data-sj="uchiha">⚖️ Uchiha Diplomacy</button>':'')+
    '</div></div>';
  return h;
}

function sjModal(){
  if(!S||S.clan!=='clan_senju')return;
  sjS();
  queueModal({title:'🌳 Senju Clan Hall',html:sjHTML(),choices:[{text:'Close'}],bind:function(){
    var box=$('mbox');
    function cl(){modalOn=false;$('modal').classList.remove('on');modalQ=[];}
    Array.prototype.forEach.call(box.querySelectorAll('[data-sj]'),function(b){
      b.onclick=function(){
        var a=b.getAttribute('data-sj');
        if(a==='auto'){var sj=sjS();sj.byakugoAuto=sj.byakugoAuto?0:1;save();cl();sjModal();return;}
        cl();
        if(a==='lab')sjLabResearch();
        else if(a==='own')INVENT.open();
        else if(a==='byakugo')sjChargeByakugo();
        else if(a==='hosp')sjHospitalAction();
        else if(a==='fate')sjRunEvent('sj_ev_clan_fate');
        else if(a==='uchiha')sjRunEvent('sj_ev_uchiha_diplomacy');
      };
    });
  }});
}

var _sjRender=render;
render=function(){
  _sjRender.apply(this,arguments);
  if(HEADLESS||!S||tab!=='ninja'||S.clan!=='clan_senju')return;
  var mm=$('main'), anchor=$('mb-card')||(mm&&mm.querySelector?mm.querySelector('h2'):null);
  if(anchor&&!$('sj-card')){
    var sj=sjS();
    anchor.insertAdjacentHTML('afterend','<div class="card" id="sj-card"><b>🌳 Senju Clan Hall</b><div class="muted">Byakugō Seal '+Math.round(sj.byakugo)+'% · Lab #'+sj.labCount+(sj.hospitalChief?' · 🏥 Hospital Chief':'')+'</div><button class="btn" id="sj-open">Open Senju Paths</button></div>');
    $('sj-open').onclick=function(){sjModal();};
  }
};

var SJ={
  KGS:SJ_KGS,
  ensure:sjS,
  ensureDestiny:sjEnsureDestiny,
  isWoodMove:sjIsWoodMove,
  isHighChakraFoe:sjIsHighChakraFoe,
  labResearch:sjLabResearch,
  chargeByakugo:sjChargeByakugo,
  hospitalAction:sjHospitalAction,
  activateByakugo:sjActivateByakugo,
  triggerEvent:sjRunEvent,
  EVENTS:SJ_EVENTS,
  html:sjHTML,
  modal:sjModal,
  year:sjYear
};
