/* ---------- 8-Set Mangekyō Sharingan System (mkuniq.js) ----------
   8 canon/Founding-era Mangekyō sets, each with 2 distinct abilities (Left Eye + Right Eye) tied to the 2 eye sockets,
   plus shared Susanoo when both sockets hold Mangekyō eyes.
   Sets: Itachi, Sasuke, Obito/Kakashi, Shisui, Madara (Jikan), Naori, Naka, Izuna.
   Each set has its own spinning Mangekyō PNG in mangekyo/<set>.png (plus mangekyo/madara-ems.png for Madara EMS). */
var MKU_SETS={
  itachi:{id:'itachi',name:'Itachi',img:'mangekyo/itachi.png',L:'tsukuyomi',R:'amaterasu',d:'Illusionary torment in the left eye; inextinguishable black flames in the right.'},
  sasuke:{id:'sasuke',name:'Sasuke',img:'mangekyo/sasuke.png',L:'amaterasu',R:'kagutsuchi',d:'Black flames in the left eye; absolute flame-shaping control in the right.'},
  obito:{id:'obito',name:'Obito / Kakashi',img:'mangekyo/obito.png',L:'kamui_long',R:'kamui_short',d:'Long-range dimensional sniping in the left eye; close-range phasing and warp counters in the right.'},
  shisui:{id:'shisui',name:'Shisui',img:'mangekyo/shisui.png',L:'koto_subtle',R:'koto_command',d:'Unnoticeable mind-bending in the left eye; absolute command genjutsu in the right.'},
  madara:{id:'madara',name:'Madara (Jikan)',img:'mangekyo/madara.png',emsImg:'mangekyo/madara-ems.png',L:'jikan_record',R:'jikan_rewind',d:'Temporal sight that pierces deception in the left eye; brief time-rewind in the right.'},
  naori:{id:'naori',name:'Naori',img:'mangekyo/naori.png',L:'reality_gaze',R:'echo_loop',d:'Truth-shattering gaze in the left eye; inescapable fate-loop in the right.'},
  naka:{id:'naka',name:'Naka',img:'mangekyo/naka.png',L:'false_fate',R:'fate_reversal',d:'Armor-breaking fatal strike in the left eye; devastating blow-reversal in the right.'},
  izuna:{id:'izuna',name:'Izuna',img:'mangekyo/izuna.png',L:'severance_gaze',R:'zero_gap',d:'Shield-piercing visual slash in the left eye; instant speed-compression blitz in the right.'},
  fugaku:{id:'fugaku',name:'Fugaku',img:'mangekyo/fugaku.png',L:'beast_command',R:'foresight',d:'A look that makes tailed beasts stand still in the left eye; the next moment, already seen, in the right.'},
  kagami:{id:'kagami',name:'Kagami',img:'mangekyo/kagami.png',L:'mirror_world',R:'true_face',d:'An image that steps out of the mirror and fights beside you in the left eye; things as they really are in the right.'},
  tajima:{id:'tajima',name:'Tajima',img:'mangekyo/tajima.png',L:'blood_debt',R:'father_shield',d:'Every wound paid back in one blow in the left eye; the step in front of your own in the right.'},
  hollow:{id:'hollow',own:1,name:'Hollow Echo',img:'mangekyo/hollow.png',emsImg:'mangekyo/hollow-ems.svg',L:'hitoshizuku',R:'utsusemi',d:'One burning tear in the left eye; a hollow copy that gives every blow back in the right.'},
  floating:{id:'floating',own:1,name:'Floating World',img:'mangekyo/floating.png',emsImg:'mangekyo/floating-ems.svg',L:'shuen',R:'ukiyo',d:'A black tomoe that feeds until it erupts in the left eye; a whole false lifetime in one second in the right.'},
  lastlove:{id:'lastlove',own:1,name:'Love’s Last Wound',img:'mangekyo/lastlove.png',emsImg:'mangekyo/lastlove-ems.svg',L:'shikizuki',R:'aizogan',d:'The wound of somebody’s last day in the left eye; love that turns to hatred in the right.'},
  ancestors:{id:'ancestors',own:1,name:'Ancestors’ Gaze',img:'mangekyo/ancestors.png',emsImg:'mangekyo/ancestors-ems.svg',L:'senzogan',R:'kuyo',d:'The eyes of every Uchiha who died before you in the left eye; their memorial fire in the right.'}
};
var MKU_SET_IDS=['itachi','sasuke','obito','shisui','madara','naori','naka','izuna','fugaku','kagami','tajima','hollow','floating','lastlove','ancestors'];
var MKU_AB={
  tsukuyomi:{n:'Tsukuyomi',set:'itachi',side:'L',kind:'trance',pw:2800,cp:15,hp:4,vs:14,cd:4,
    d:'Massive psychic burst + 2-turn stun; instantly finishes weak or low-HP foes.',
    story:'Instant interrogation & intimidating rivals or elders.',
    fallout:'Heavy eye strain, HP recoil, shattered prisoners & clan blood-feuds.'},
  amaterasu:{n:'Amaterasu',set:'itachi',side:'R',kind:'pyre',pw:2500,cp:15,hp:4,vs:14,cd:4,
    d:'Huge black-flame strike + unstoppable burn that eats through defenses.',
    story:'Burn enemy seals, barriers, war camps, or fortifications.',
    fallout:'Heavy eye strain, HP recoil, collateral flames & village alarm.'},
  kagutsuchi:{n:'Kagutsuchi',set:'sasuke',side:'R',kind:'shaper',pw:2350,cp:13,hp:3,vs:11,cd:3,
    d:'Flame-control spikes (+30% vs burning foes) + blazing counter-shield.',
    story:'Shape, weaponize, or contain black flames in crisis events.',
    fallout:'Eye strain, scorched terrain & war-hawk suspicion.'},
  kamui_long:{n:'Kamui: Long-Range',set:'obito',side:'L',kind:'warp_snipe',pw:2750,cp:15,hp:5,vs:13,cd:4,
    d:'Massive warp-snipe that tears space and pierces guards and shields.',
    story:'Snipe high-value targets or sever threats from afar.',
    fallout:'Heavy eye strain, HP drain & eye-hunter attention.'},
  kamui_short:{n:'Kamui: Short-Range',set:'obito',side:'R',kind:'phase',pw:2250,cp:12,hp:3,vs:12,cd:3,
    d:'Phase dodge (attacks & statuses pass through) + lethal warp counter.',
    story:'Infiltrate villages, slip past guards, or escape capture.',
    fallout:'Eye strain & sensor/Byakugan suspicion.'},
  koto_subtle:{n:'Kotoamatsukami: Subtle',set:'shisui',side:'L',kind:'koto_subtle',pw:2400,cp:18,hp:5,vs:16,cd:6,koto:1,
    d:'Unblockable mind-crush burst that weakens enemy offense (10y CD; 1y with Hashirama cells).',
    story:'Silently sway a Kage, council vote, coup, or prisoner.',
    fallout:'Multi-year recharge, heavy strain & sensor/Byakugan exposure risk.'},
  koto_command:{n:'Kotoamatsukami: Command',set:'shisui',side:'R',kind:'command',pw:1600,cp:20,hp:6,vs:18,cd:6,koto:1,
    d:'Instant combat fight-ender / force surrender in duels (10y CD; 1y with Hashirama cells).',
    story:'Force immediate surrender or public capitulation in standoffs and coups.',
    fallout:'Multi-year recharge, severe strain & high sensor exposure scandal.'},
  jikan_record:{n:'Jikan: Record',set:'madara',side:'L',kind:'record',pw:2600,cp:13,hp:3,vs:12,cd:3,
    d:'Piercing counter-burst through clones and guards; strips enemy buffs.',
    story:'Read ambushes, plots, and Kage intentions before they strike.',
    fallout:'Eye strain & arrogance/paranoia suspicion.'},
  jikan_rewind:{n:'Jikan: Rewind',set:'madara',side:'R',kind:'rewind',pw:0,cp:16,hp:0,vs:16,cd:5,
    d:'Rewind three seconds to recover HP lost to the last opposing move, up to 30% of max HP at base.',
    story:'Works in the current fight and cannot reverse completed events.',
    fallout:'Uses chakra and incurs eye strain and cooldown.'},
  reality_gaze:{n:'Reality Gaze',set:'naori',side:'L',kind:'reality',pw:2500,cp:13,hp:3,vs:12,cd:3,
    d:'Heavy shatter-burst with +45% bonus damage vs illusions, shields, and buffs (strips them).',
    story:'Expose spies, lies, traps, or Kotoamatsukami manipulation.',
    fallout:'Eye strain & rival clan hostility.'},
  echo_loop:{n:'Echo Loop',set:'naori',side:'R',kind:'echo_loop',pw:2300,cp:15,hp:4,vs:14,cd:4,
    d:'Heavy loop burst + instant fight-ender against foes under 40% HP or lower tier.',
    story:'Force confessions or make scheming elders back down.',
    fallout:'Heavy eye strain & broken-foe moral backlash.'},
  false_fate:{n:'False Fate',set:'naka',side:'L',kind:'false_fate',pw:2900,cp:15,hp:5,vs:14,cd:4,
    d:'Massive armor-ignoring guaranteed critical strike that bypasses guards and shields.',
    story:'Swing failed duels, high-stakes gambles, or desperate clashes.',
    fallout:'Heavy eye strain, HP recoil & arrogance/eye-hunter attention.'},
  fate_reversal:{n:'Fate Reversal',set:'naka',side:'R',kind:'fate_rev',pw:2150,cp:14,hp:3,vs:13,cd:4,
    d:'Strike and weave a 2-turn fate ward reflecting 60% of heavy enemy blows back at them.',
    story:'Turn traps, assassinations, and betrayals back on their plotters.',
    fallout:'Eye strain & bitter blood-feuds with plotters.'},
  severance_gaze:{n:'Severance Gaze',set:'izuna',side:'L',kind:'severance',pw:2700,cp:14,hp:4,vs:14,cd:4,
    d:'Line-of-sight visual slash piercing shields for massive bleed + armor shred (-30% DEF).',
    story:'Cut down an enemy commander, sever bindings, or break a standoff.',
    fallout:'Heavy eye strain, HP drain, war-hawk notoriety & blood-feud.'},
  zero_gap:{n:'Zero-Gap',set:'izuna',side:'R',kind:'zero_gap',pw:2550,cp:14,hp:5,vs:13,cd:3,
    d:'Instant speed-compression first-strike burst (undodgeable); strips enemy speed/evasion.',
    story:'Intercept assassins or blitz front-line commanders before they react.',
    fallout:'Eye strain, severe physical recoil & war-hawk alarm.'},
  beast_command:{n:'Beast Command',set:'fugaku',side:'L',kind:'beastcmd',pw:2500,cp:16,hp:4,vs:20,cd:5,
    d:'A tailed beast or its host stands still for 2 turns and strikes itself. Without one, something enormous answers from far away for one breath. Costs a lot of sight.',
    story:'Tell something huge to lie down.',
    fallout:'Very heavy eye strain.'},
  foresight:{n:'Foresight',set:'fugaku',side:'R',kind:'foresight',pw:2300,cp:15,hp:3,vs:14,cd:6,
    d:'For 3 rounds you dodge nearly everything, and every dodge is answered with a blow.',
    story:'Every few years: a piece of the future, and a price for looking.',
    fallout:'Eye strain. Sometimes you cause exactly what you saw.'},
  mirror_world:{n:'Mirror World',set:'kagami',side:'L',kind:'mirrorworld',pw:2300,cp:15,hp:3,vs:13,cd:5,
    d:'Your image steps out of the mirror and fights beside you for 3 rounds. It answers with the last jutsu your enemy used.',
    story:'Be in two places for a moment.',
    fallout:'Eye strain. The image takes a little longer to leave each time.'},
  true_face:{n:'True Face',set:'kagami',side:'R',kind:'trueface',pw:2150,cp:13,hp:3,vs:12,cd:3,
    d:'Ends every trick of your enemy: shields, phasing, images, boosts. Clears your own head and shows the weak side (-25% DEF, worse at dodging).',
    story:'See who somebody really is.',
    fallout:'Eye strain, and you can’t unsee it.'},
  blood_debt:{n:'Blood Debt',set:'tajima',side:'L',kind:'blooddebt',pw:2400,cp:14,hp:2,vs:14,cd:5,
    d:'Gives back every wound of this fight in one blow. Hardly anything at the start, terrible at the end.',
    story:'Remember who did it.',
    fallout:'Heavy eye strain, and old scars that ache.'},
  father_shield:{n:'Father’s Shield',set:'tajima',side:'R',kind:'fathershield',pw:0,cp:14,hp:0,vs:14,cd:5,
    d:'For 3 rounds blows hit you half as hard and count twice for Blood Debt. In life: when a child, a relative or a companion would die, you can step in front.',
    story:'Take the blow that was meant for somebody else.',
    fallout:'A lot of eye strain. A saved life costs more sight than any fight.'},
  hitoshizuku:{n:'Hitoshizuku',set:'hollow',side:'L',kind:'tear',pw:2350,cp:15,hp:3,vs:14,cd:4,
    d:'One burning tear. It breaks every shield and guard where it lands, and bursts a second time a round later.',
    story:'One look, and a door isn’t there any more.',
    fallout:'Heavy eye strain. You can’t cry without hurting somebody.'},
  utsusemi:{n:'Utsusemi',set:'hollow',side:'R',kind:'husk',pw:0,cp:13,hp:0,vs:12,cd:4,
    d:'Leaves a hollow copy of you standing there. Whoever strikes it gets their own blow back.',
    story:'Be gone before the blade arrives.',
    fallout:'Eye strain. Sometimes you aren’t sure which of you walked home.'},
  shuen:{n:'Shūen no Hi',set:'floating',side:'L',kind:'endflame',pw:2600,cp:16,hp:4,vs:15,cd:5,
    d:'Stamps a black tomoe on the enemy. It eats their chakra for two rounds and erupts in black-red fire. The stronger and more desperate they are, the worse it gets.',
    story:'Let somebody burn on their own hatred.',
    fallout:'Heavy eye strain.'},
  ukiyo:{n:'Ukiyo',set:'floating',side:'R',kind:'lifetime',scale:'genjutsu',pw:2000,cp:18,hp:4,vs:18,cd:6,
    d:'In one second the enemy lives a whole false life in which they never learned a jutsu. They have none for the rest of the fight. Legends and beasts lose their two strongest. Once a fight.',
    story:'Give somebody sixty years that never were.',
    fallout:'Very heavy eye strain. You see a little of that life too.'},
  shikizuki:{n:'Shikizuki',set:'lastlove',side:'L',kind:'deathday',pw:2300,cp:17,hp:4,vs:22,cd:6,
    d:'Sees the wound the enemy will one day die of, and opens it now. It bleeds for 5 rounds until somebody heals it. Whoever is meant to die old only grows weak. Once a fight.',
    story:'Know how it ends.',
    fallout:'The highest price in sight of any eye.'},
  aizogan:{n:'Aizōgan',set:'lastlove',side:'R',kind:'lovehate',scale:'genjutsu',pw:2200,cp:16,hp:4,vs:16,cd:6,
    d:'The enemy sees the person they love most die by their own hand. For 2 turns they take their allies for the killers and strike them. Alone, they strike themselves.',
    story:'Turn love into hatred.',
    fallout:'Heavy eye strain, and faces you’ll dream about.'},
  senzogan:{n:'Senzogan',set:'ancestors',side:'L',kind:'thousandeyes',scale:'genjutsu',pw:2100,cp:14,hp:3,vs:13,cd:5,
    d:'You see through the eyes of every Uchiha who died before you. For 4 rounds no genjutsu reaches you, the enemy can hardly dodge, and every trick is seen through.',
    story:'Ask the dead what they saw.',
    fallout:'Eye strain. They don’t always look away when you do.'},
  kuyo:{n:'Kuyō no Hi',set:'ancestors',side:'R',kind:'memorial',scale:'ninjutsu',pw:2100,cp:17,hp:4,vs:15,cd:5,
    d:'The memorial fire. Fallen Uchiha rise as burning shadows and strike three times. The more of your family has died, the harder they strike.',
    story:'Light a lamp for each of them.',
    fallout:'Heavy eye strain. It’s strongest for whoever has lost the most.'},
  susanoo:{n:'Susanoo',set:'shared',side:'both',kind:'bulwark',pw:2900,cp:18,hp:4,vs:12,cd:4,
    d:'Shared dual-MS spectral titan: colossal damage + massive armor shield (requires both MS eyes).',
    story:'Hold a siege breach, defend allies, or crush war-front formations.',
    fallout:'Massive chakra drain, heavy strain until EMS & war-hawk alarm.'}
};
Object.keys(MKU_AB).forEach(function(k){MKU_AB[k].id=k;});
var MKU_POOL=MKU_SET_IDS.slice();
/* Legacy single-ability / non-canon ID -> 8-set mapping for old-save migration & SL_FORCE_MKU */
var MKU_LEGACY_SET={
  itachi:'itachi',sasuke:'sasuke',obito:'obito',kakashi:'obito',shisui:'shisui',madara:'madara',naori:'naori',naka:'naka',izuna:'izuna',
  tsukuyomi:'itachi',amaterasu:'sasuke',enton:'sasuke',kagutsuchi:'sasuke',
  kamui:'obito',kamui_long:'obito',kamui_short:'obito',
  kotoamatsukami:'shisui',koto_subtle:'shisui',koto_command:'shisui',
  jikan_record:'madara',jikan_rewind:'madara',
  reality_gaze:'naori',echo_loop:'naori',
  false_fate:'naka',fate_reversal:'naka',
  severance_gaze:'izuna',zero_gap:'izuna',
  beast_command:'fugaku',foresight:'fugaku',mirror_world:'kagami',true_face:'kagami',blood_debt:'tajima',father_shield:'tajima',
  hitoshizuku:'hollow',utsusemi:'hollow',shuen:'floating',ukiyo:'floating',shikizuki:'lastlove',aizogan:'lastlove',senzogan:'ancestors',kuyo:'ancestors',
  lunar_reverie:'itachi',stilled_hours:'madara',hollow_echo:'naori',omen_sight:'naka',
  ashen_pyre:'itachi',cinder_shaping:'sasuke',blood_tether:'izuna',rending_gaze:'izuna',
  twin_moons:'naka',void_slip:'obito',mirror_break:'naka',silent_command:'shisui'
};
var MKU_LEGACY_AB={
  enton:'kagutsuchi',kamui:'kamui_short',kotoamatsukami:'koto_command',
  lunar_reverie:'tsukuyomi',stilled_hours:'jikan_rewind',hollow_echo:'echo_loop',omen_sight:'reality_gaze',
  ashen_pyre:'amaterasu',cinder_shaping:'kagutsuchi',blood_tether:'severance_gaze',rending_gaze:'severance_gaze',
  twin_moons:'false_fate',void_slip:'kamui_short',mirror_break:'fate_reversal',silent_command:'koto_subtle'
};
var MKU_OWNERS={
  char_itachi_uchiha:['tsukuyomi','amaterasu','susanoo'],
  char_sasuke_uchiha:['amaterasu','kagutsuchi','susanoo'],
  char_obito_uchiha:['kamui_long','kamui_short','susanoo'],
  char_kakashi_hatake:['kamui_long'],
  char_shisui_uchiha:['koto_subtle','koto_command','susanoo'],
  char_madara_uchiha:['jikan_record','jikan_rewind','susanoo'],
  char_izuna_uchiha:['severance_gaze','zero_gap','susanoo'],
  char_naori_uchiha:['reality_gaze','echo_loop','susanoo'],
  char_naka_uchiha:['false_fate','fate_reversal','susanoo'],
  char_fugaku_uchiha:['beast_command','foresight','susanoo'],
  char_kagami_uchiha:['mirror_world','true_face','susanoo'],
  char_tajima_uchiha:['blood_debt','father_shield','susanoo']
};
var MKU_OWNER_SET={
  char_itachi_uchiha:'itachi',char_sasuke_uchiha:'sasuke',char_obito_uchiha:'obito',char_kakashi_hatake:'obito',
  char_shisui_uchiha:'shisui',char_madara_uchiha:'madara',char_izuna_uchiha:'izuna',char_naori_uchiha:'naori',char_naka_uchiha:'naka',
  char_fugaku_uchiha:'fugaku',char_kagami_uchiha:'kagami',char_tajima_uchiha:'tajima'
};
var MKU_STAGES=['Awakened','Adept','Master','Grandmaster'];

function mkuResolveSet(id){return (id&&MKU_SETS[id])?id:(id&&MKU_LEGACY_SET[id])||null;}
/* The Eternal Mangekyō carries both patterns: your own and that of the eyes you were given (S.mk.donorSet).
   The pictures come from tools/eternal-eyes.py, one for every pair. Without a known donor the old picture stays. */
function mkuMerged(setId){
  var m=S&&S.mk,d=m&&mkuResolveSet(m.donorSet),own=mkuResolveSet(setId);
  if(d&&own===d)own=mkuResolveSet(m.set); // a power of the donor is seen in the same eyes
  if(!d||!own||d===own||[m.set,m.L&&m.L.set,m.R&&m.R.set].map(mkuResolveSet).indexOf(own)<0)return null;
  return 'mangekyo/eternal/'+[own,d].sort().join('-')+'.webp';
}
function mkuImgFor(setId,ems,theirs){ // theirs: somebody else's eyes
  var s=MKU_SETS[setId]||MKU_SETS.itachi,both=ems&&!theirs&&mkuEMS()?mkuMerged(setId):null;
  if(both)return both;
  if(ems&&s.emsImg)return s.emsImg;
  return s.img;
}
function mkuEyeIconHTML(setId,cls,ems,alt,theirs){
  var src=mkuImgFor(setId,ems,theirs);
  return '<img class="ms-eye-ico '+(cls||'')+'" src="'+src+'" alt="'+esc(alt||(MKU_SETS[setId]?MKU_SETS[setId].name:'Mangekyō'))+'" loading="eager">';
}
function mkuAwakenHTML(setId,ems){
  var sid=mkuResolveSet(setId)||(S&&S.mk&&S.mk.set)||'itachi',st=MKU_SETS[sid]||MKU_SETS.itachi;
  var abL=MKU_AB[st.L],abR=MKU_AB[st.R];
  return '<div class="ms-awaken-wrap">'+
    '<div class="ms-awaken-ring">'+mkuEyeIconHTML(sid,'ms-eye-awaken',ems,st.name+' Mangekyō')+'</div>'+
    '<div class="ms-awaken-meta"><b>'+esc(st.name)+(ems?' · Eternal Mangekyō':' Mangekyō')+'</b>'+
    (ems&&mkuMerged(sid)?'<div class="muted">Two patterns in one: '+esc(st.name)+' and '+esc(MKU_SETS[mkuResolveSet(S.mk.donorSet)].name)+'</div>':'')+
    '<div class="muted">Left: '+esc(abL.n)+' · Right: '+esc(abR.n)+'</div></div></div>';
}

/* Per-ability 4-tier MS skill trees are injected in msys.js (msTreesInject). */
function mkuInject(){if(typeof msTreesInject==='function')msTreesInject();}

function mkuEMS(){return !!(S&&hasKG('kg_eternal_mangekyo_sharingan'));}
function mkuHasCells(){return !!(S&&((S.ey&&S.ey.cells)||S.clan==='clan_senju'));}
function mkuKotoCD(){return mkuHasCells()?1:10;}
function mkuKotoLeft(side){
  if(!S||!S.mk)return 0;
  var key=side==='L'?'kotoL':side==='R'?'kotoR':'koto';
  var last=S.mk[key]!=null?S.mk[key]:(S.mk.u&&S.mk.u.koto!=null?S.mk.u.koto:null);
  if(last==null)return 0;
  var need=mkuKotoCD();
  return Math.max(0,need-(S.age-last));
}
function mkuMarkKoto(side){
  if(!S||!S.mk)return;
  var key=side==='L'?'kotoL':side==='R'?'kotoR':'koto';
  S.mk[key]=S.age;
  if(S.mk.u)S.mk.u.koto=S.age;
}
function mkuSockState(){
  if(!S)return {L:null,R:null};
  if(S.ey&&S.ey.sock)return eySock();
  if(hasKG('kg_sharingan')||hasKG('kg_mangekyo_sharingan')||hasKG('kg_eternal_mangekyo_sharingan'))return {L:'kg_sharingan',R:'kg_sharingan'};
  return {L:null,R:null};
}
function mkuHasSocket(side){
  if(!S||!S.mk)return false;
  var sl=S.mk[side];
  if(!sl||!MKU_AB[sl.ab])return false;
  var sk=mkuSockState();
  // Socket holds MS if that socket is Sharingan (or Rinnegan evolved from EMS on that eye)
  if(sk[side]==='kg_sharingan')return true;
  if(sk[side]==='kg_rinnegan'&&mkuEMS())return true;
  return false;
}
function mkuDualMS(){return mkuHasSocket('L')&&mkuHasSocket('R');}
function mkuHas(){return !!(S&&S.mk&&(mkuHasSocket('L')||mkuHasSocket('R')||(S.mk.u&&MKU_AB[S.mk.u.id])));}
function mkuActiveSet(){
  if(!S||!S.mk)return null;
  if(S.mk.set&&MKU_SETS[S.mk.set])return S.mk.set;
  if(S.mk.L&&MKU_SETS[S.mk.L.set])return S.mk.L.set;
  if(S.mk.R&&MKU_SETS[S.mk.R.set])return S.mk.R.set;
  return null;
}
function mkuAbBonus(abId){
  if(typeof msTreeBonus==='function'&&abId)return msTreeBonus(abId);
  return {tier:0,dmg:1,ch:1,strain:1,cdSub:0,sig:false,emsPeak:false};
}
function mkuMastered(abId){
  if(abId&&typeof msTreeTier==='function')return msTreeTier(abId)>=2;
  if(!S||!S.learned)return false;
  if(typeof msOwnedAbilities==='function'&&typeof msTreeTier==='function'){
    var own=msOwnedAbilities(S);
    return Object.keys(own).some(function(k){return msTreeTier(k)>=2;});
  }
  return false;
}
function mkuStage(m){return Math.min(3,Math.floor((m||0)/25));}
function mkuMastery(){
  if(!S||!S.mk)return 0;
  var m=0;
  if(S.mk.u&&S.mk.u.m>m)m=S.mk.u.m;
  if(S.mk.L&&S.mk.L.m>m)m=S.mk.L.m;
  if(S.mk.R&&S.mk.R.m>m)m=S.mk.R.m;
  return clamp(m,0,100);
}
function mkuCost(a,f,mast){
  var b=mkuAbBonus(a&&a.id);
  var mult=b.tier>0?b.ch:(mast?0.85:1);
  return Math.max(1,Math.round(f.maxch*(a.cp||14)/100*mult));
}
function mkuRisk(strain,abId){ // faster blindness progression above 65 strain until EMS
  if(!mkuHas()||mkuEMS())return 0;
  var st=strain!=null?strain:(S.strain||0);
  if(st<=65)return 0;
  var r=clamp((st-65)/140,0,0.38);
  var b=abId?mkuAbBonus(abId):null;
  if(b&&b.tier>0)return r*b.strain;
  return mkuMastered()?r*0.7:r;
}

function mkuSetSockets(setId,sides){
  var sid=mkuResolveSet(setId)||pickA(MKU_SET_IDS),st=MKU_SETS[sid];
  if(!S.mk)S.mk={};
  S.mk.set=sid;
  var m0=mkuMastery();
  if(!sides||sides==='both'||sides==='L')S.mk.L={set:sid,ab:st.L,m:m0,uses:0};
  if(!sides||sides==='both'||sides==='R')S.mk.R={set:sid,ab:st.R,m:m0,uses:0};
  var primaryAb=(S.mk.L&&S.mk.L.ab)||(S.mk.R&&S.mk.R.ab)||st.L;
  S.mk.u={id:primaryAb,set:sid,m:m0,uses:(S.mk.u&&S.mk.u.uses)||0,gen:S.gen};
  return st;
}
function mkuSetOneSocket(side,setId,abId){
  var sid=mkuResolveSet(setId)||'obito',st=MKU_SETS[sid];
  if(!S.mk)S.mk={};
  var ab=(abId&&MKU_AB[abId])?abId:(side==='R'?st.R:st.L);
  S.mk[side]={set:sid,ab:ab,m:mkuMastery(),uses:0};
  if(!S.mk.set)S.mk.set=sid;
  if(!S.mk.u)S.mk.u={id:ab,set:sid,m:S.mk[side].m,uses:0,gen:S.gen};
}

function mkuRoll(why,cause){
  if(!S||!S.mk)return null;
  if(S.mk.L||S.mk.R)return MKU_SETS[S.mk.set]||null;
  var f=typeof window!=='undefined'&&window.SL_FORCE_MKU;
  var fordSide=FordEyes?.awakening();
  var sid=fordSide?'izuna':mkuResolveSet(f)||pickA(MKU_SET_IDS);
  var singleSide=typeof window!=='undefined'&&window.SL_FORCE_MKU_SIDE; // 'L' or 'R' for single-socket transplant
  if(fordSide)singleSide=fordSide==='both'?null:fordSide;
  var st=mkuSetSockets(sid,singleSide||'both');
  var abL=MKU_AB[st.L],abR=MKU_AB[st.R];
  if(why==='migrate'){
    log('👁️ Your Mangekyō settled into the '+st.name+' set ('+abL.n+' · '+abR.n+').','kg');
  }else{
    log('🩸 Your Mangekyō Sharingan awakened: '+st.name+' ('+abL.n+' & '+abR.n+').','kg');
  }
  var isKoto=(sid==='shisui');
  queueModal({
    title:'🩸 Mangekyō Sharingan: '+st.name,
    html:mkuAwakenHTML(sid,mkuEMS()),
    text:(cause?'How it happened (age '+S.age+'): '+cause+'\n\n':'')+st.d+'\n\n'+
      '👁️ Left Eye: '+abL.n+' — '+abL.d+'\n'+
      '👁️ Right Eye: '+abR.n+' — '+abR.d+'\n'+
      (singleSide?'⚠️ Single-eye Mangekyō: Susanoo requires both eye sockets to hold Mangekyō eyes.\n':'🛡️ Dual-MS: Susanoo unlocked (Ribcage now, Skeletal at 25, Humanoid at 40, Armored at 50, Perfect with EMS).\n')+
      (isKoto?'\n🌀 Kotoamatsukami carries a 10-year recharge (shortened to 1 year with Hashirama cells).\n':'')+
      '\n⚠️ Heavy eye strain risks blindness above 65 strain until you attain the Eternal Mangekyō.',
    choices:[{text:'Accept your eyes'}]
  });
  return st;
}

function mkuChildClean(s){
  if(!s)return s;
  if(s.mk&&s.mk.u&&s.mk.u.gen!=null&&s.mk.u.gen!==s.gen){delete s.mk.u;delete s.mk.L;delete s.mk.R;delete s.mk.set;}
  if(s.learned&&!(s.mk&&(s.mk.L||s.mk.R||s.mk.u)))Object.keys(s.learned).forEach(function(k){if(k.indexOf('st_mku_')===0||k.indexOf('st_ms_')===0||k.indexOf('st_uchiha_susanoo_')===0)delete s.learned[k];});
  return s;
}
function mkuCleanMkObj(mk){
  if(!mk||typeof mk!=='object')return;
  var bestM=0;
  if(Array.isArray(mk.m))mk.m.forEach(function(v){if(v>bestM)bestM=v;});
  if(mk.inh&&mk.inh.m>bestM)bestM=mk.inh.m;
  if(mk.u&&mk.u.m>bestM)bestM=mk.u.m;
  delete mk.pair; delete mk.inh; delete mk.m;
  var sid=mkuResolveSet(mk.set||(mk.u&&mk.u.set)||(mk.u&&mk.u.id));
  if(sid){
    var st=MKU_SETS[sid];
    mk.set=sid;
    if(!mk.L||!MKU_AB[mk.L.ab])mk.L={set:sid,ab:st.L,m:clamp(bestM,0,100),uses:(mk.u&&mk.u.uses)||0};
    if(!mk.R||!MKU_AB[mk.R.ab])mk.R={set:sid,ab:st.R,m:clamp(bestM,0,100),uses:(mk.u&&mk.u.uses)||0};
    mk.u={id:mk.L.ab,set:sid,m:clamp(bestM,0,100),uses:(mk.u&&mk.u.uses)||0,gen:mk.u&&mk.u.gen,koto:mk.u&&mk.u.koto};
  }
  if(mk.u2){
    if(MKU_LEGACY_AB[mk.u2])mk.u2=MKU_LEGACY_AB[mk.u2];
    if(!MKU_AB[mk.u2])delete mk.u2;
  }
}

function mkuEnsure(s){
  firstTomoe(s);
  if(!s)return s;
  var keep=S;S=s;
  try{
    if(S.kg&&S.ey&&S.ey.sock)eySock();
    if(S.learned){Object.keys(S.learned).forEach(function(k){if(k.indexOf('st_mk_')===0||k.indexOf('tq_mk_')===0)delete S.learned[k];});}
    if(Array.isArray(S.techs))S.techs=S.techs.filter(function(t){return String(t).indexOf('tq_mk_')!==0;});
    if(Array.isArray(S.eq))S.eq=S.eq.filter(function(t){return String(t).indexOf('tq_mk_')!==0;});
    if(S.kg&&S.kg.kg_mangekyo_sharingan&&S.kg.kg_mangekyo_sharingan.pair!=null)delete S.kg.kg_mangekyo_sharingan.pair;
    if(S.ey&&Array.isArray(S.ey.jar)){S.ey.jar.forEach(function(j){if(j&&j.mk)mkuCleanMkObj(j.mk);});}
    if(Array.isArray(S.family)){S.family.forEach(function(f){if(!f)return;
      if(typeof f.mk==='string')f.mk=true;
      if(f.mku){var rs=mkuResolveSet(f.mku);if(rs)f.mku=rs;else delete f.mku;}
      if(f.mk&&!f.mku)mkuFamTag(f);
    });}
    // Clean up deleted generic EMS skill-tree nodes from old saves without error
    var OLD_EMS=['st_tr_uchiha_eternal_sight','st_tr_uchiha_eternal_kagutsuchi','st_tr_uchiha_unfading_amaterasu','st_tr_uchiha_eternal_tsukuyomi','st_tr_uchiha_perfect_susanoo_flight','st_tr_uchiha_susanoo_yasaka_magatama','st_tr_uchiha_yata_mirror','st_tr_uchiha_susanoo_totsuka_blade','st_tr_uchiha_indra_s_arrow'];
    var OLD_EMS_TQ=OLD_EMS.map(function(x){return 'tq_'+x.slice(3);});
    if(S.learned)OLD_EMS.forEach(function(k){if(S.learned[k])delete S.learned[k];});
    if(Array.isArray(S.techs))S.techs=S.techs.filter(function(t){return OLD_EMS_TQ.indexOf(t)<0;});
    if(Array.isArray(S.eq))S.eq=S.eq.filter(function(t){return OLD_EMS_TQ.indexOf(t)<0;});
    if(S.mk){
      var hadAnyBase=false,hadAnyMast=false;
      if(S.learned){Object.keys(S.learned).forEach(function(k){if(k.indexOf('st_mku_')===0){hadAnyBase=true;if(k.slice(-2)==='_m')hadAnyMast=true;delete S.learned[k];}});}
      mkuCleanMkObj(S.mk);
      if(!S.mk.set||(!S.mk.L&&!S.mk.R))mkuRoll('migrate');
      if(S.learned&&(hadAnyBase||hadAnyMast)){
        var abs=[];
        if(S.mk.L&&S.mk.L.ab)abs.push(S.mk.L.ab);
        if(S.mk.R&&S.mk.R.ab&&abs.indexOf(S.mk.R.ab)<0)abs.push(S.mk.R.ab);
        abs.forEach(function(abId){
          S.learned['st_ms_'+abId+'_1']=1;
          if(hadAnyMast)S.learned['st_ms_'+abId+'_2']=1;
        });
      }
    }else if(S.learned){
      Object.keys(S.learned).forEach(function(k){if(k.indexOf('st_mku_')===0||k.indexOf('st_ms_')===0)delete S.learned[k];});
    }
  }finally{S=keep;}
  return s;
}

/* ---- combat actions ---- */
function mkuFire(c,f,o,a,stg,mast,pl){
  var A=pl?'You':f.name,T=pl?o.name:'you',pw=basePow(f.lv)*(a.pw||2000)/1400*(1+0.25*stg)*(mast?1.2:1);
  var x=dealDamage(c,f,o,pw,'genjutsu',true);
  c.log.push('🩸 '+A+' use'+(pl?'':'s')+' '+a.n+' — '+(x.dodged?'dodged':x.dmg+' damage')+'.');
}
function mkuMakeAction(id,ab,setId,side,mast){
  var mx=chFor(S.level,S.stats.chakra_reserve),ems=mkuEMS(),b=mkuAbBonus(ab&&ab.id);
  var cc=Math.max(1,Math.round(mx*(ab.cp||14)/100*(b.tier>0?b.ch:(mast?0.85:1))));
  var vs=ems?0:Math.max(0,Math.round((ab.vs||12)*(b.tier>0?b.strain:1)));
  var stages=MKU_STAGES.map(function(){return {name:ab.id==='susanoo'?SUS_STAGE_NAMES[b.tier-1]:'Lv. '+b.tier,cc:cc,vs:vs};});
  return {
    id:id,name:ab.n,abId:ab.id,setId:setId,side:side,
    img:mkuImgFor(setId,ems),
    eye:{stages:stages},
    m:function(){return mkuMastery();},
    uq:true
  };
}
// One action per power. Store both donor powers even if a socket currently duplicates one.
function msInherit(ids,setId){
  if(!S.mk)return;
  var pair=MKU_SETS[setId];
  var list=pair?[pair.L,pair.R]:ids;
  S.mk.u2s=Array.from(new Set(list.filter(function(id){return id!=='susanoo'&&MKU_AB[id];}))).slice(0,2);
  S.mk.donorSet=pair?setId:null;
  S.mk.u2=S.mk.u2s[0]||null;
  msSyncRanks();
}
function msInherited(){
  if(!S||!S.mk||!mkuEMS())return [];
  var m=S.mk;
  return Array.from(new Set([m.u2].concat(m.u2s||[]))).filter(function(id){
    return id&&MKU_AB[id]&&id!=='susanoo'&&!(mkuHasSocket('L')&&m.L.ab===id)&&!(mkuHasSocket('R')&&m.R.ab===id);
  }).slice(0,2);
}
function msDonorNames(){return msInherited().map(function(id){return MKU_AB[id].n;}).join(' & ');}
function msSyncRanks(){
  if(!S||!S.mk||!S.learned||!MS_TREE_BY_AB)return;
  var m=S.mk;
  // Old saves had only one inherited ID. Recover a partner only for an unambiguous set.
  if(mkuEMS()&&m.u2&&!m.u2s){
    var sets=MKU_SET_IDS.filter(function(id){var pair=MKU_SETS[id];return pair.L===m.u2||pair.R===m.u2;});
    if(sets.length===1){m.donorSet=sets[0];var pair=MKU_SETS[m.donorSet];m.u2s=[m.u2,m.u2===pair.L?pair.R:pair.L];}
  }
  Object.keys(msOwnedAbilities(S)).forEach(function(id){
    var rank=Math.max(1,msTreeTier(id,S));
    (MS_TREE_BY_AB[id]||[]).slice(0,rank).forEach(function(node){S.learned[node.id]=1;});
  });
}
function msCastVisual(act){
  if(HEADLESS||!EYEFX.on())return;
  var action=(mkuEyes()||[]).find(function(item){return item.id===act;});
  if(!action)return;
  if(action.abId==='susanoo')return showSusStage(msTreeTier('susanoo'));
  var eye=action.setId+(mkuEMS()?'+ems':'');
  return EYEFX.play(eye,{eyePair:action.side==='I'?null:msEyePair(eye),title:action.name,jutsu:EYEFX.JUTSU[action.abId]||''});
}

function mkuEyes(){
  if(!mkuHas()||S.blind||window.Scars?.eyeBlocked())return null;
  msSyncRanks();
  var mast=mkuMastered(),out=[],seen={};
  if(mkuHasSocket('L')){
    var sl=S.mk.L,abL=MKU_AB[sl.ab];
    if(abL){out.push(mkuMakeAction('eye:L',abL,sl.set,'L',mast));seen[abL.id]=1;}
  }
  if(mkuHasSocket('R')){
    var sr=S.mk.R,abR=MKU_AB[sr.ab];
    if(abR&&!seen[abR.id]){out.push(mkuMakeAction('eye:R',abR,sr.set,'R',mast));seen[abR.id]=1;}
  }
  if(mkuDualMS()){
    var sus=MKU_AB.susanoo;
    out.push(mkuMakeAction('eye:sus',sus,mkuActiveSet()||'itachi','both',mast));
    seen.susanoo=1;
  }
  msInherited().forEach(function(id,i){
    var ab=MKU_AB[id];
    out.push(mkuMakeAction(i?'eye:i2':'eye:i',ab,S.mk.donorSet||ab.set||mkuActiveSet(),'I',false));
  });
  return out.length?out:null;
}
function mkuUseSocket(c,f,o,act){
  var ab=null,side='L';
  if(act==='eye:L'||act==='eye:u'){side='L';ab=S.mk&&S.mk.L?MKU_AB[S.mk.L.ab]:(S.mk&&S.mk.R?MKU_AB[S.mk.R.ab]:null);}
  else if(act==='eye:R'){side='R';ab=S.mk&&S.mk.R?MKU_AB[S.mk.R.ab]:null;}
  else if(act==='eye:sus'){side='both';ab=mkuDualMS()?MKU_AB.susanoo:null;}
  else if(act==='eye:i'||act==='eye:i2'){side='I';ab=MKU_AB[msInherited()[act==='eye:i'?0:1]];}
  else if(act==='eye:k'){side='R';ab=MKU_AB.kagutsuchi;}
  else if(window.ENTON&&ENTON.act[act]){side='I';ab=MKU_AB[ENTON.act[act]];}
  if(!ab)return;
  var b=mkuAbBonus(ab.id),mast=b.tier>=2||mkuMastered(ab.id),stg=mkuStage(mkuMastery()),cc=mkuCost(ab,f,mast);
  f.ch=Math.max(0,f.ch-cc);
  f.cds[act]=Math.max(1,(ab.cd||4)-(b.tier>0?b.cdSub:(mast?1:0)));
  if(ab.hp&&!mkuEMS()){
    var hpMult=b.tier>=2?0.7:1;
    var recoil=Math.max(1,Math.round(f.maxhp*ab.hp/100*hpMult));
    f.hp=Math.max(1,f.hp-recoil);
  }
  if(!mkuEMS()){
    var vsAdd=Math.max(0,Math.round((ab.vs||12)*(b.tier>0?b.strain:1)));
    f.strain=Math.min(120,(f.strain||0)+vsAdd);
  }
  const visual=mkuFire(c,f,o,ab,stg,mast,true,side);
  Paths.socket(c,f,o,act);
  if(f.isP&&c.manualCast===act&&!HEADLESS&&!window.SL_AUTO&&EYEFX.on()){
    const set=side==='I'?S.mk.donorSet:S.mk[side]?.set;
    Cinematic.eyeCast(c,act,ab.id,set||ab.set||mkuActiveSet(),side,o,visual);
  }
  if(S.mk){
    if(side==='L'&&S.mk.L){S.mk.L.uses=(S.mk.L.uses||0)+1;S.mk.L.m=clamp((S.mk.L.m||0)+2,0,100);}
    if(side==='R'&&S.mk.R){S.mk.R.uses=(S.mk.R.uses||0)+1;S.mk.R.m=clamp((S.mk.R.m||0)+2,0,100);}
    if(S.mk.u){S.mk.u.uses=(S.mk.u.uses||0)+1;S.mk.u.m=clamp(Math.max(S.mk.u.m||0,mkuMastery())+1,0,100);}
  }
}
function mkuUsePlayer(c,f,o){mkuUseSocket(c,f,o,'eye:L');}
function mkuNpcReady(f,id){var a=MKU_AB[id];return a&&f.ch>=Math.round(f.maxch*(a.cp||14)/100)&&!(f.cds['mku:'+id]>0);}
function mkuAiPick(f){var ready=(f.mku||[]).filter(function(id){return mkuNpcReady(f,id);});if(ready.length&&R()<0.4)return 'mku:'+pickA(ready);return null;}
function mkuUseNpc(c,f,o,id){var a=MKU_AB[id];if(!a)return;f.ch=Math.max(0,f.ch-Math.round(f.maxch*(a.cp||14)/100));f.cds['mku:'+id]=a.cd||4;mkuFire(c,f,o,a,2,false,false);}
function mkuTrain(){
  if(!mkuHas())return;
  var g=ri(5,9);
  if(S.mk.L)S.mk.L.m=clamp((S.mk.L.m||0)+g,0,100);
  if(S.mk.R)S.mk.R.m=clamp((S.mk.R.m||0)+g,0,100);
  if(S.mk.u)S.mk.u.m=clamp(mkuMastery(),0,100);
  var st=MKU_SETS[mkuActiveSet()];
  log('Trained '+(st?st.name+' ':'')+'Mangekyō (mastery '+mkuMastery()+').','kg');
}

/* ---- people / views ---- */
function mkuCanon(cid){return (MKU_OWNERS[cid]||[]).slice();}
function mkuNames(ids){return ids.map(function(i){return MKU_AB[i]?MKU_AB[i].n:i;}).join(' · ');}
function mkuCharLine(cid){
  var o=MKU_OWNERS[cid],sid=MKU_OWNER_SET[cid];
  if(!o)return '';
  var ico=sid?mkuEyeIconHTML(sid,'ms-eye-mini',cid==='char_madara_uchiha'&&FordEyes?.madaraEMS(),MKU_SETS[sid].name):'🩸';
  return '<div class="muted ms-char-line" style="font-size:12px">'+ico+' <span>Mangekyō: '+esc(mkuNames(o))+'</span></div>';
}
function mkuFamTag(f){
  if(!f.mku||!MKU_SETS[f.mku]){
    var rs=mkuResolveSet(f.mku);
    if(rs)f.mku=rs;
    else{var h=0,s=String(f.id||'')+String(f.name||'');for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;f.mku=MKU_SET_IDS[h%MKU_SET_IDS.length];}
  }
  return ' · '+MKU_SETS[f.mku].name+' MS';
}
function mkuTechCardHTML(label,sideTag,setId,ab,ems){
  if(!ab)return '';
  var bonus=msTreeBonus(ab.id),kotoNote='';
  if(ab.koto){
    var left=mkuKotoLeft(sideTag);
    kotoNote='<div class="muted">🌀 '+(left>0?'Recharging: '+left+' yr'+(left===1?'':'s')+' left (CD '+mkuKotoCD()+'y'+(mkuHasCells()?' · Hashirama cells':'')+')':'Ready · CD '+mkuKotoCD()+'y'+(mkuHasCells()?' (Hashirama cells)':' (1y with Hashirama cells)'))+'</div>';
  }
  return '<div class="ms-tech-card">'+
    mkuEyeIconHTML(setId,'ms-eye-tech',ems,ab.n)+
    '<div class="ms-tech-body">'+
      '<div class="ms-tech-head"><b>'+esc(ab.n)+'</b> <span class="chip">'+esc(label)+' · Lv. '+bonus.tier+'</span></div>'+
      '<div class="muted">'+esc(ab.d)+'</div>'+
      '<div class="muted">📖 Story: '+esc(ab.story)+'</div>'+
      '<div class="muted">⚠️ Cost: '+Math.round(ab.cp*bonus.ch*10)/10+'% chakra'+(ab.hp&&!ems?' · '+ab.hp*(bonus.tier>=2?.7:1)+'% HP':'')+' · +'+(ems?0:Math.round(ab.vs*bonus.strain))+' strain · cd '+Math.max(1,ab.cd-bonus.cdSub)+'t</div>'+
      kotoNote+
      (Cinematic.eyeScene(ab.id)?'<button type="button" class="btn ms-tech-preview" data-wish-preview="'+esc(ab.id)+'"><span aria-hidden="true">▶</span> Preview '+esc(ab.n)+'</button>':'')+
    '</div></div>';
}
function mkuEyeHTML(){
  if(!mkuHas())return '';
  var sid=mkuActiveSet()||'itachi',st=MKU_SETS[sid]||MKU_SETS.itachi,ems=mkuEMS(),m=mkuMastery(),stg=mkuStage(m),mast=mkuMastered(),risk=mkuRisk();
  var hasL=mkuHasSocket('L'),hasR=mkuHasSocket('R'),dual=mkuDualMS();
  var h='<div class="mku-card">'+
    '<div class="ms-head-row">'+mkuEyeIconHTML(sid,'ms-eye-hdr',ems,st.name+' Mangekyō')+
    '<div><b>🩸 Mangekyō — '+esc(st.name)+'</b> '+(ems?'<span class="chip ok">Eternal</span>':'<span class="chip ok">'+(st.own?'Your own':'Canon')+'</span>')+(mast?'<span class="chip ok">Mastered</span>':'')+
    '<div class="muted">Stage: '+MKU_STAGES[stg]+' · Mastery '+m+'/100</div></div></div>'+
    relBarPos(m)+
    '<div class="muted" style="margin-top:5px">'+(ems?'♾️ Eternal Mangekyō: 0 eye strain, no blindness':'Eye strain '+Math.round(S.strain||0)+'/100'+(risk>0?' · blindness risk <b>'+Math.round(risk*100)+'%</b>/use (above 65 strain)':' · safe below 65 strain'))+'</div>';
  h+='<div class="ms-tech-list">';
  if(hasL)h+=mkuTechCardHTML('Left Eye','L',S.mk.L.set,MKU_AB[S.mk.L.ab],ems);
  else h+='<div class="muted" style="font-size:12px">Left Eye socket: no Mangekyō eye</div>';
  if(hasR)h+=mkuTechCardHTML('Right Eye','R',S.mk.R.set,MKU_AB[S.mk.R.ab],ems);
  else h+='<div class="muted" style="font-size:12px">Right Eye socket: no Mangekyō eye</div>';
  if(dual)h+=mkuTechCardHTML('Dual-MS','both',sid,MKU_AB.susanoo,ems);
  else h+='<div class="muted" style="font-size:12px">🛡️ Susanoo locked — requires Mangekyō eyes in both sockets.</div>';
  msInherited().forEach(function(id){h+=mkuTechCardHTML('Inherited EMS','I',S.mk.donorSet||MKU_AB[id].set||sid,MKU_AB[id],ems);});
  h+='</div>';
  h+=(typeof msSusLine==='function'?msSusLine():'')+'</div>';
  return h;
}

var MKU={
  sets:MKU_SETS,setIds:MKU_SET_IDS,ab:MKU_AB,pool:MKU_POOL,owners:MKU_OWNERS,ownerSet:MKU_OWNER_SET,
  resolveSet:mkuResolveSet,imgFor:mkuImgFor,iconHTML:mkuEyeIconHTML,awakenHTML:mkuAwakenHTML,
  hasSocket:mkuHasSocket,dualMS:mkuDualMS,activeSet:mkuActiveSet,mastery:mkuMastery,
  kotoCD:mkuKotoCD,kotoLeft:mkuKotoLeft,markKoto:mkuMarkKoto,
  setSockets:mkuSetSockets,setOneSocket:mkuSetOneSocket,
  childClean:mkuChildClean,roll:mkuRoll,ensure:mkuEnsure,canon:mkuCanon,risk:mkuRisk,
  has:mkuHas,eyes:mkuEyes,usePlayer:mkuUsePlayer,useSocket:mkuUseSocket,
  useNpc:mkuUseNpc,aiPick:mkuAiPick,train:mkuTrain,charLine:mkuCharLine,famTag:mkuFamTag,
  eyeHTML:mkuEyeHTML,fire:mkuFire,inject:mkuInject
};
