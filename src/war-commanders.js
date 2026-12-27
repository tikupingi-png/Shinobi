/* ---------- war-commanders.js: War rework Phase 4 — named commanders, recurring rivals, famous clashes ----------
   Loaded late (before ENGINE.seal()) by tools/bundle.py. Self-contained: wraps existing yearly/combat hooks, edits no other module.
   1. Named enemy commander for every village front (and Warring States rival clan front) in every war era, with a personality and a battle
      plan (readable briefing + counterplay cue + small mechanical modifiers). Perspective-safe: never your own village or clan. A commander
      who is dead in this save (WLEDGER, S.killed, S.passed, S.hx.dead, S.warring.earlyDeaths — all read only) or not of fighting age is
      replaced by the next name in that front's chain (a lieutenant or successor).
   2. Recurring rivals: every clash with a named commander or field rival is remembered in S.warCmd.rivals[id] across war years and wars.
      A later meeting opens with a rematch line about the last one and changes the stakes (grudge aggression, wary respect).
   3. Famous leader / enemy Kage set-piece clashes at canon moments. They never start, block or change a frozen event (CRISIS): when the
      matching frozen event is running or already played, the clash is only its vanguard or its echo.
   State (lazy, old saves fine): S.warCmd = {v:1, rivals:{id:{...}}, clashesDone:{id:{y,front,outcome,role}}, brief:{year:1}, log:[]}.
   API: window.WAR_COMMANDERS. */
(function(){
  'use strict';
  var G = typeof window !== 'undefined' ? window : globalThis;

  /* ---------- small helpers (never throw on odd saves) ---------- */
  function st(s){ return s || (typeof S !== 'undefined' ? S : null); }
  function num(x, d){ x = Number(x); return isFinite(x) ? x : d; }
  function yearOf(s, y){ if (y != null && isFinite(Number(y))) return Number(y); s = st(s);
    try { if (s && typeof curYear === 'function') return curYear(s); } catch (e) {}
    return s ? num(s.by, 62) + num(s.age, 0) : 62; }
  function isObj(x){ return !!x && typeof x === 'object' && !Array.isArray(x); }
  function recYear(v){ if (v == null || v === false) return null; if (v === true) return -9999;
    if (typeof v === 'number') return v; if (typeof v === 'string') { var n = Number(v); return isFinite(n) ? n : -9999; }
    if (isObj(v)) { if (v.y != null) return num(v.y, -9999); if (v.year != null) return num(v.year, -9999); return -9999; } return null; }
  function diedBy(v, y){ var d = recYear(v); return d != null && d <= y; }
  function clone(x){ return JSON.parse(JSON.stringify(x)); }

  var VILLAGES = ['village_konoha','village_suna','village_kumo','village_iwa','village_kiri','village_ame'];
  var VSHORT = {village_konoha:'Konoha',village_suna:'Suna',village_kumo:'Kumo',village_iwa:'Iwa',village_kiri:'Kiri',village_ame:'Ame'};
  var FRONT_ALIAS = {konoha:'village_konoha',suna:'village_suna',kumo:'village_kumo',iwa:'village_iwa',kiri:'village_kiri',ame:'village_ame',rain:'village_ame',
    leaf:'village_konoha',sand:'village_suna',cloud:'village_kumo',stone:'village_iwa',mist:'village_kiri'};
  function normFront(f){ if (!f) return null; f = String(f); if (FRONT_ALIAS[f]) return FRONT_ALIAS[f];
    if (f.indexOf('village_') === 0 || f.indexOf('clan_') === 0) return f; if (f.indexOf('ws:') === 0) return 'clan_' + f.slice(3); return 'clan_' + f; }
  function sideOf(front){ return front && front.indexOf('clan_') === 0 ? front : front; }

  /* eras on the Konoha year scale: Warring States < 0, founding 0–15, First War 16–21, Second War 44–50, Third War 52–61, Naruto era 62+ */
  var ERAS = ['ws','founding','ww1','peace1','ww2','peace2','war3','naruto'];
  function eraOf(y){ if (y < 0) return 'ws'; if (y <= 15) return 'founding'; if (y <= 21) return 'ww1'; if (y <= 43) return 'peace1';
    if (y <= 50) return 'ww2'; if (y === 51) return 'peace2'; if (y <= 61) return 'war3'; return 'naruto'; }
  function eraMatch(list, era){ if (!list || !list.length) return true; if (list.indexOf(era) >= 0) return true;
    if ((era === 'peace1' || era === 'peace2') && list.indexOf('peace') >= 0) return true; return false; }

  /* ---------- dead-commander guard (read only) ---------- */
  function isDead(id, s, y){
    s = st(s); if (!id || !s) return false; y = yearOf(s, y);
    try { if (G.WLEDGER && typeof G.WLEDGER.isDead === 'function' && G.WLEDGER.isDead(id, y, s)) return true; } catch (e) {}
    if (diedBy(s.killed && s.killed[id], y)) return true;
    if (diedBy(s.passed && s.passed[id], y)) return true;
    if (diedBy(s.hx && s.hx.dead && s.hx.dead[id], y)) return true;
    if (diedBy(s.warring && s.warring.earlyDeaths && s.warring.earlyDeaths[id], y)) return true;
    if (s.npc && s.npc[id] && s.npc[id].dead != null && s.npc[id].dead !== false && diedBy(s.npc[id].dead, y)) return true;
    try { var fl = s.ledger && s.ledger.flags; if (fl && (fl['warring.dead.' + id] === true || diedBy(fl['warring.dead.' + id], y) && fl['warring.dead.' + id] !== false)) return true; } catch (e) {}
    try { if (typeof TL !== 'undefined' && TL && TL[id]) { var t = TL[id];
      if (y < t[0]) return true; // not born yet: cannot lead
      if (y > t[1] && !(s.saved && s.saved[id] != null)) return true; } } catch (e) {}
    return false;
  }
  function ageOf(id, y){ try { if (id && typeof TL !== 'undefined' && TL && TL[id]) return y - TL[id][0]; } catch (e) {} return null; }

  /* ---------- battle plans ---------- */
  var PLANS = {
    attrition:  {style:'ruthless attrition', mods:{enemyHp:1.06, enemyDmg:1.02, playerChakra:0.96}, cue:'Break their supply line and force a short fight; every extra hour favours them.'},
    blitz:      {style:'lightning blitz',    mods:{enemySpd:1.08, enemyDmg:1.04, firstStrike:'enemy'}, cue:'Hold the first rush behind cover, then strike while their lightning cloak cools.'},
    puppet:     {style:'puppet poison trap', mods:{enemyDmg:1.03, poison:0.15, enemyHp:1.02}, cue:'Keep your distance from the strings and carry an antidote; the puppeteer is the one behind the dune.'},
    fog:        {style:'ambush fog',         mods:{enemyEva:1.08, playerAcc:0.95}, cue:'Fight back to back and listen for footsteps; do not chase shapes in the mist.'},
    stonewall:  {style:'stone wall siege',   mods:{enemyDef:1.08, enemyHp:1.05}, cue:'Go around the wall, not through it; their flanks are thinner than their front.'},
    feint:      {style:'tactical feint',     mods:{enemyEva:1.04, enemyDmg:1.03, counter:0.1}, cue:'Do not follow the retreat; the second line is waiting where the first one ran.'},
    iron:       {style:'iron sand grind',    mods:{enemyDef:1.05, enemyDmg:1.04}, cue:'Stay off the ground they have seeded; fight from stone or wood.'},
    bone:       {style:'bone charge',        mods:{enemyDmg:1.07, enemyDef:0.96}, cue:'Give ground and let the charge spend itself, then cut at the joints.'},
    shadow:     {style:'shadow net',         mods:{enemyAcc:1.05, bind:0.1}, cue:'Keep moving and keep the light at your back; shadows need a still target.'},
    swarm:      {style:'swarm screen',       mods:{enemyEva:1.05, poison:0.08}, cue:'Smoke or wind breaks the swarm; the keeper stands where the insects are thickest.'}
  };

  /* ---------- commanders ----------
     c(id, name, canonCharId, side, eras, years, personality, plan, brief, succ, opts)
     succ: ordered fallback ids when this one is dead / too young / not yet in charge. Field captains have canonCharId null. */
  var C = {}, ORDER = {};
  function c(id, name, cid, side, eras, years, personality, plan, brief, succ, o){
    C[id] = {id:id, name:name, canonCharId:cid || null, side:side, village: side, homeland: side, clan: side.indexOf('clan_') === 0 ? side : null,
      eras:eras, years:years || null, personality:personality, plan:plan, battlePlan:plan, brief:brief, succ:succ || [], minAge:(o && o.minAge) || 13, captain: !cid};
    (ORDER[side] = ORDER[side] || []).push(id);
  }
  var ALL = ERAS;
  /* Kumo */
  c('kumo_first_raikage','A, the First Raikage','char_first_raikage','village_kumo',['ws','founding','ww1'],[-40,17],'proud and immovable; spends lives to hold a ridge','stonewall','The First Raikage holds the high ground and dares anyone to climb it.',['kumo_raiju','kumo_capt_storm']);
  c('kumo_raiju','Raijū Yotsuki','char_ws_raiju_yotsuki','village_kumo',['ws'],[-40,-1],'storm-tempered; calls lightning down on packed ranks','blitz','Raijū Yotsuki gathers the storm over the pass.',['kumo_capt_storm']);
  c('kumo_second_raikage','A, the Second Raikage','char_second_raikage','village_kumo',['ww1','peace1','ww2'],[16,32],'hard bargainer who strikes during the handshake','feint','The Second Raikage offers terms with one hand and keeps a blade in the other.',['kumo_kinkaku','kumo_capt_storm']);
  c('kumo_kinkaku','Kinkaku of the Gold and Silver Brothers','char_kinkaku','village_kumo',['ww1','peace1','ww2'],[14,32],'grinning and brutal; carries treasure tools into the melee','blitz','Kinkaku walks ahead of the Gold and Silver Brothers, tools clinking at his belt.',['kumo_ginkaku','kumo_capt_storm']);
  c('kumo_ginkaku','Ginkaku of the Gold and Silver Brothers','char_ginkaku','village_kumo',['ww1','peace1','ww2'],[14,32],'patient sealer; waits for the enemy to tire','attrition','Ginkaku hangs back with the sealing tools and counts the enemy dead.',['kumo_capt_storm']);
  c('kumo_third_raikage','The Third Raikage','char_third_raikage','village_kumo',['peace1','ww2','peace2','war3'],[33,59],'unbreakable; fights whole armies alone so his men can withdraw','blitz','The Third Raikage stands alone in front of his line, lightning crawling over his skin.',['kumo_a','kumo_capt_storm']);
  c('kumo_a','A, heir of the Raikage','char_a_yotsuki','village_kumo',['ww2','peace2','war3','naruto'],[48,999],'hot-blooded and fast; leads from the front','blitz','A leads the Kumo charge himself, faster than the orders behind him.',['kumo_b','kumo_capt_storm']);
  c('kumo_b','Killer B','char_killer_b','village_kumo',['war3','naruto'],[56,999],'loose and unpredictable; eight blades, one rhythm','feint','Killer B comes down the slope humming, swords under his arms.',['kumo_capt_storm']);
  c('kumo_capt_storm','Kumo Storm Captain',null,'village_kumo',ALL,null,'disciplined raider officer','blitz','A Kumo storm captain forms the raiders into a wedge.',[]);
  /* Iwa */
  c('iwa_ishikawa','Ishikawa, the First Tsuchikage','char_ishikawa_tsuchikage','village_iwa',['ws','founding','ww1'],[-40,20],'stern builder of walls; wins by outlasting','stonewall','Ishikawa raises stone ramparts across the valley mouth.',['iwa_mu','iwa_capt_stone']);
  c('iwa_mu','Mū, the Second Tsuchikage','char_mu_tsuchikage','village_iwa',['ww1','peace1'],[17,32],'silent and unseen; removes whole squads without a trace','feint','Mū is somewhere on the ridge. Nobody has seen him today.',['iwa_onoki','iwa_capt_stone']);
  c('iwa_onoki','Ōnoki, the Third Tsuchikage','char_onoki_tsuchikage','village_iwa',['peace1','ww2','peace2','war3','naruto'],[33,105],'stubborn old hawk; spends columns of men for a single bridge','attrition','Ōnoki floats above the column and sends it forward again.',['iwa_kitsuchi','iwa_roshi','iwa_capt_stone']);
  c('iwa_kitsuchi','Kitsuchi','char_kitsuchi','village_iwa',['ww3','war3','naruto'],[50,999],'steady earth-wall commander; covers every retreat','stonewall','Kitsuchi lifts an earth wall and sets his men behind it.',['iwa_capt_stone']);
  c('iwa_roshi','Rōshi','char_roshi','village_iwa',['ww2','war3','naruto'],[42,78],'solitary and grim; carries the Four-Tails into the line','attrition','Rōshi walks alone ahead of the Iwa line, heat shimmering off him.',['iwa_han','iwa_capt_stone']);
  c('iwa_han','Han','char_han_iwa','village_iwa',['war3','naruto'],[48,78],'armoured and relentless; steam builds behind the mask','stonewall','Han advances in armour, steam hissing from the vents.',['iwa_capt_stone']);
  c('iwa_capt_stone','Iwa Stone Captain',null,'village_iwa',ALL,null,'patient siege officer','stonewall','An Iwa stone captain sets the sappers to work.',[]);
  /* Suna */
  c('suna_reto','Reto, the First Kazekage','char_reto_kazekage','village_suna',['ws','founding'],[-40,14],'unifying desert lord; trades water and blood by the same measure','attrition','Reto holds the wells and lets the desert do the rest.',['suna_shamon','suna_capt_sand']);
  c('suna_shamon','Shamon, the Second Kazekage','char_shamon_kazekage','village_suna',['founding','ww1','peace1'],[13,28],'cold researcher; iron sand scours the field','iron','Shamon lifts a black tide of iron sand over the dunes.',['suna_third','suna_capt_sand']);
  c('suna_third','The Third Kazekage','char_third_kazekage','village_suna',['peace1','ww2','peace2','war3'],[25,57],'quiet and absolute; the strongest Kazekage, iron sand laced with poison','iron','The Third Kazekage raises one hand and the sand turns black.',['suna_chiyo','suna_rasa','suna_capt_sand']);
  c('suna_chiyo','Chiyo of the Red Sand','char_chiyo','village_suna',['ww1','peace1','ww2','peace2','war3','naruto'],[20,78],'meticulous poisoner; answers every antidote with a new poison','puppet','Chiyo waits behind the dunes, ten puppets folded in their scrolls.',['suna_ebizo','suna_capt_sand']);
  c('suna_ebizo','Ebizō','char_ebizo','village_suna',['ww1','peace1','ww2','peace2','war3','naruto'],[22,90],'careful spymaster; prefers traps to open battle','feint','Ebizō has already walked this ground and buried something in it.',['suna_capt_sand']);
  c('suna_pakura','Pakura of the Sand','char_pakura','village_suna',['peace1','ww2','peace2','war3'],[30,56],'fierce and loyal; Scorch Release dries the air','attrition','Pakura opens her hands and the heat rolls across the dunes.',['suna_chiyo','suna_capt_sand']);
  c('suna_sasori','Sasori','char_sasori','village_suna',['war3'],[55,57],'cold young puppeteer; treats soldiers as parts','puppet','Sasori steps out with a cloak of hidden blades.',['suna_chiyo','suna_capt_sand']);
  c('suna_rasa','Rasa, the Fourth Kazekage','char_rasa_kazekage','village_suna',['war3','naruto'],[58,75],'calculating and poor; weighs every life against gold dust','iron','Rasa spreads gold dust across the sand and waits.',['suna_chiyo','suna_capt_sand']);
  c('suna_capt_sand','Suna Puppet Captain',null,'village_suna',ALL,null,'careful trap-setter','puppet','A Suna puppet captain strings wire between the dunes.',[]);
  /* Kiri */
  c('kiri_byakuren','Byakuren, the First Mizukage','char_byakuren_mizukage','village_kiri',['ws','founding','ww1'],[-40,20],'island lord; fights from boats and fog','fog','Byakuren brings the fog in off the water with the tide.',['kiri_gengetsu','kiri_capt_mist']);
  c('kiri_gengetsu','Gengetsu Hōzuki, the Second Mizukage','char_gengetsu_hozuki','village_kiri',['ww1','peace1'],[16,32],'sly showman; the mirage strikes while the real man laughs','fog','Gengetsu’s mist rolls in and the ground goes quiet.',['kiri_third','kiri_capt_mist']);
  c('kiri_third','The Third Mizukage','char_third_mizukage','village_kiri',['peace1','ww2','peace2','war3','naruto'],[33,60],'closed and watchful; keeps the swordsmen on a short leash','fog','The Third Mizukage sends the swordsmen in under the fog.',['kiri_fuguki','kiri_yagura','kiri_capt_mist']);
  c('kiri_fuguki','Fuguki Suikazan','char_fuguki_suikazan','village_kiri',['ww2','peace2','war3','naruto'],[44,70],'heavy and cruel; Samehada drinks chakra','attrition','Fuguki drags Samehada through the surf toward the line.',['kiri_mangetsu','kiri_capt_mist']);
  c('kiri_mangetsu','Mangetsu Hōzuki','char_mangetsu_hozuki','village_kiri',['war3','naruto'],[55,64],'gifted and cold; master of all seven blades','feint','Mangetsu walks out of the fog carrying more than one blade.',['kiri_capt_mist']);
  c('kiri_yagura','Yagura Karatachi','char_yagura_karatachi','village_kiri',['naruto'],[61,77],'small and merciless; the Bloody Mist given a face','fog','Yagura stands at the waterline with the staff on his shoulder.',['kiri_mangetsu','kiri_capt_mist']);
  c('kiri_capt_mist','Kiri Mist Captain',null,'village_kiri',ALL,null,'silent ambusher','fog','A Kiri mist captain spreads the silent killing formation.',[]);
  /* Ame */
  c('ame_hanzo','Hanzō of the Salamander','char_hanzo_ame','village_ame',['peace1','ww2','peace2','war3','naruto'],[25,63],'feared and absolute; poison breath, no mercy for invaders','fog','Hanzō stands in the rain with the salamander at his heel.',['ame_capt_rain']);
  c('ame_capt_rain','Ame Rain Captain',null,'village_ame',ALL,null,'bitter partisan leader','feint','An Ame partisan captain moves the ambush into the reeds.',[]);
  /* Konoha (enemy only for players outside Konoha) */
  c('konoha_hashirama','Hashirama Senju, the First Hokage','char_hashirama_senju','village_konoha',['founding','ww1'],[0,26],'generous and overwhelming; ends battles by sheer force','stonewall','Hashirama raises the forest itself across the road.',['konoha_tobirama','konoha_capt_leaf']);
  c('konoha_tobirama','Tobirama Senju','char_tobirama_senju','village_konoha',['founding','ww1','peace1'],[0,32],'cold tactician; plans the retreat before the attack','feint','Tobirama sets the formation and watches the flanks.',['konoha_hiruzen','konoha_capt_leaf']);
  c('konoha_hiruzen','Hiruzen Sarutobi, the Third Hokage','char_hiruzen_sarutobi','village_konoha',['peace1','ww2','peace2','war3','naruto'],[33,75],'the Professor; knows every technique on the field','stonewall','Hiruzen holds the centre and lets the enemy come to him.',['konoha_sakumo','konoha_danzo','konoha_minato','konoha_capt_leaf']);
  c('konoha_sakumo','Sakumo Hatake, the White Fang','char_sakumo_hatake','village_konoha',['peace1','ww2','peace2','war3'],[36,55],'quiet and lethal; values his comrades over the mission','blitz','Sakumo moves along the treeline, white blade low.',['konoha_hiruzen','konoha_capt_leaf']);
  c('konoha_danzo','Danzō Shimura','char_danzo_shimura','village_konoha',['peace1','ww2','peace2','war3','naruto'],[36,79],'ruthless; spends others first and calls it necessity','feint','Danzō’s Root agents are already behind your line.',['konoha_hiruzen','konoha_capt_leaf']);
  c('konoha_minato','Minato Namikaze, the Yellow Flash','char_minato_namikaze','village_konoha',['war3','naruto'],[54,62],'calm and blindingly fast; marks the field before the fight','blitz','The Yellow Flash has already marked the ground you stand on.',['konoha_hiruzen','konoha_capt_leaf']);
  c('konoha_capt_leaf','Konoha Front Captain',null,'village_konoha',ALL,null,'steady formation officer','stonewall','A Konoha front captain closes the formation.',[]);
  /* Warring States rival clans */
  c('ws_butsuma','Butsuma Senju','char_butsuma_senju','clan_senju',['ws'],[-40,-1],'harsh clan head; counts sons as soldiers','attrition','Butsuma Senju draws up the Senju line and waits for the charge.',['ws_hashirama','ws_tobirama','ws_toka','ws_capt_senju']);
  c('ws_hashirama','Hashirama Senju','char_hashirama_senju','clan_senju',['ws'],[-16,-1],'strong and reluctant; wants the fighting to end','stonewall','Hashirama walks out in front of the Senju, hoping for words first.',['ws_tobirama','ws_toka','ws_capt_senju']);
  c('ws_tobirama','Tobirama Senju','char_tobirama_senju','clan_senju',['ws'],[-14,-1],'cold and watchful; never trusts an Uchiha truce','feint','Tobirama watches the Uchiha line for the hidden second wave.',['ws_toka','ws_capt_senju']);
  c('ws_toka','Tōka Senju','char_toka_senju','clan_senju',['ws'],[-15,-1],'sharp genjutsu commander','shadow','Tōka Senju folds her hands and the field blurs.',['ws_capt_senju']);
  c('ws_capt_senju','Senju War Captain',null,'clan_senju',['ws'],null,'hard veteran of the river wars','attrition','A Senju war captain sets the shield line.',[]);
  c('ws_tajima','Tajima Uchiha','char_tajima_uchiha','clan_uchiha',['ws'],[-40,-1],'proud and unyielding; answers every slight with fire','blitz','Tajima Uchiha lights the signal fire and the Uchiha advance.',['ws_madara','ws_izuna','ws_hikaku','ws_capt_uchiha']);
  c('ws_madara','Madara Uchiha','char_madara_uchiha','clan_uchiha',['ws'],[-16,-1],'fierce and proud; seeks a worthy fight','blitz','Madara Uchiha steps ahead of his clan, eyes red.',['ws_izuna','ws_hikaku','ws_capt_uchiha']);
  c('ws_izuna','Izuna Uchiha','char_izuna_uchiha','clan_uchiha',['ws'],[-14,-3],'quick and devoted; guards his brother’s flank','feint','Izuna Uchiha circles to the flank.',['ws_hikaku','ws_capt_uchiha']);
  c('ws_hikaku','Hikaku Uchiha','char_hikaku_uchiha','clan_uchiha',['ws'],[-15,-1],'loyal right hand; holds the line when leaders fall','stonewall','Hikaku Uchiha takes the centre of the Uchiha line.',['ws_capt_uchiha']);
  c('ws_capt_uchiha','Uchiha War Captain',null,'clan_uchiha',['ws'],null,'fire-line veteran','blitz','An Uchiha war captain calls the fire volley.',[]);
  var WS_HEADS = {
    hyuga:['Sōgen Hyūga','char_ws_sogen_hyuga','shadow'], sarutobi:['Sasuke Sarutobi','char_sasuke_sarutobi','feint'], shimura:['Tadakatsu Shimura','char_ws_tadakatsu_shimura','feint'],
    hatake:['Gintō Hatake','char_ws_ginto_hatake','blitz'], namikaze:['Kazehaya Namikaze','char_ws_kazehaya_namikaze','blitz'], hagoromo:['Kurogane Hagoromo','char_ws_kurogane_hagoromo','stonewall'],
    nara:['Shikazane Nara','char_ws_shikazane_nara','shadow'], akimichi:['Chōmaru Akimichi','char_ws_chomaru_akimichi','bone'], yamanaka:['Inoshige Yamanaka','char_ws_inoshige_yamanaka','shadow'],
    aburame:['Mushiba Aburame','char_ws_mushiba_aburame','swarm'], inuzuka:['Garō Inuzuka','char_ws_garo_inuzuka','bone'], kaguya:['Ryōga Kaguya','char_ws_ryoga_kaguya','bone'],
    yuki:['Fubuki Yuki','char_ws_fubuki_yuki','fog'], hozuki:['Suigen Hōzuki','char_ws_suigen_hozuki','fog'], yotsuki:['Raijū Yotsuki','char_ws_raiju_yotsuki','blitz'],
    kamizuru:['Hachirō Kamizuru','char_ws_hachiro_kamizuru','swarm'], uzumaki:['Ashina Uzumaki',null,'stonewall']
  };
  Object.keys(WS_HEADS).forEach(function(k){ var h = WS_HEADS[k], side = 'clan_' + k, nm = h[0].replace(/’s/g, '');
    c('ws_' + k + '_head', h[0], h[1], side, ['ws'], [-40,-1], 'clan head of the Warring States; fights for land and name', h[2], h[0] + ' leads the ' + nm.split(' ').slice(-1)[0] + ' line in person.', ['ws_' + k + '_capt']);
    c('ws_' + k + '_capt', nm.split(' ').slice(-1)[0] + ' War Captain', null, side, ['ws'], null, 'veteran captain of the clan', h[2], 'A ' + nm.split(' ').slice(-1)[0] + ' war captain takes the front rank.', []);
  });

  /* front chains: priority order per front and era */
  var CHAIN = {
    village_kumo: {ws:['kumo_first_raikage','kumo_raiju'], founding:['kumo_first_raikage'], ww1:['kumo_second_raikage','kumo_kinkaku','kumo_first_raikage'], peace1:['kumo_second_raikage','kumo_kinkaku','kumo_third_raikage'],
      ww2:['kumo_kinkaku','kumo_second_raikage','kumo_third_raikage'], peace2:['kumo_third_raikage'], war3:['kumo_third_raikage','kumo_a'], naruto:['kumo_a','kumo_b']},
    village_iwa: {ws:['iwa_ishikawa'], founding:['iwa_ishikawa'], ww1:['iwa_mu','iwa_ishikawa'], peace1:['iwa_onoki','iwa_mu'], ww2:['iwa_onoki'], peace2:['iwa_onoki'], war3:['iwa_onoki','iwa_kitsuchi','iwa_roshi'], naruto:['iwa_onoki','iwa_kitsuchi','iwa_han']},
    village_suna: {ws:['suna_reto'], founding:['suna_reto','suna_shamon'], ww1:['suna_shamon','suna_chiyo'], peace1:['suna_third','suna_chiyo'], ww2:['suna_chiyo','suna_third','suna_pakura'], peace2:['suna_third','suna_chiyo'],
      war3:['suna_third','suna_pakura','suna_sasori','suna_rasa','suna_chiyo'], naruto:['suna_rasa','suna_chiyo']},
    village_kiri: {ws:['kiri_byakuren'], founding:['kiri_byakuren'], ww1:['kiri_gengetsu','kiri_byakuren'], peace1:['kiri_third','kiri_gengetsu'], ww2:['kiri_third','kiri_fuguki'], peace2:['kiri_third'], war3:['kiri_third','kiri_fuguki','kiri_mangetsu'], naruto:['kiri_yagura','kiri_mangetsu','kiri_fuguki']},
    village_ame: {ws:['ame_capt_rain'], founding:['ame_capt_rain'], ww1:['ame_capt_rain'], peace1:['ame_hanzo'], ww2:['ame_hanzo'], peace2:['ame_hanzo'], war3:['ame_hanzo'], naruto:['ame_hanzo']},
    village_konoha: {ws:['ws_hashirama','ws_butsuma'], founding:['konoha_hashirama','konoha_tobirama'], ww1:['konoha_tobirama','konoha_hashirama'], peace1:['konoha_tobirama','konoha_hiruzen','konoha_sakumo'], ww2:['konoha_hiruzen','konoha_sakumo','konoha_danzo'],
      peace2:['konoha_hiruzen','konoha_sakumo'], war3:['konoha_minato','konoha_hiruzen','konoha_sakumo','konoha_danzo'], naruto:['konoha_hiruzen','konoha_danzo']}
  };
  CHAIN.clan_senju = {ws:['ws_butsuma','ws_hashirama','ws_tobirama','ws_toka']};
  CHAIN.clan_uchiha = {ws:['ws_tajima','ws_madara','ws_izuna','ws_hikaku']};
  Object.keys(WS_HEADS).forEach(function(k){ CHAIN['clan_' + k] = {ws:['ws_' + k + '_head']}; });

  function ownSide(s, front){
    if (!s) return false;
    if (front.indexOf('village_') === 0) return s.village === front;
    if (front.indexOf('clan_') === 0) return s.clan === front;
    return false;
  }
  function fits(cm, s, y, era){
    if (!cm) return false;
    if (!eraMatch(cm.eras, era)) return false;
    if (cm.years && (y < cm.years[0] || y > cm.years[1])) return false;
    if (cm.canonCharId) { if (isDead(cm.canonCharId, s, y)) return false; var a = ageOf(cm.canonCharId, y); if (a != null && a < cm.minAge) return false; }
    else if (s && s.killed && s.killed[cm.id] != null && num(s.killed[cm.id], 9999) <= y) return false;
    return true;
  }
  function chainFor(front, era){ var t = CHAIN[front]; if (!t) return null; return t[era] || (era === 'peace1' || era === 'peace2' ? (t.peace || t.ww2 || t.ww1) : null) || null; }

  /* getFrontCommander(front, opts{year,state,era}) -> commander view or null (own side / unknown front / no era chain) */
  function getFrontCommander(front, o){
    o = o || {}; var s = st(o.state); front = normFront(front); if (!front) return null;
    var y = yearOf(s, o.year), era = o.era || eraOf(y);
    if (s && ownSide(s, front)) return null;
    var chain = chainFor(front, era); if (!chain) return null;
    /* Warring States: the Konoha front is the Senju–Uchiha feud. A Senju faces the Uchiha, an Uchiha faces the Senju, anyone else faces the Senju. */
    if (era === 'ws' && front === 'village_konoha' && s && s.clan === 'clan_senju') { front = 'clan_uchiha'; chain = chainFor(front, era); }
    else if (era === 'ws' && front === 'village_konoha') { front = 'clan_senju'; chain = chainFor(front, era); }
    if (s && ownSide(s, front)) return null;
    var skipped = [], pick = null, queue = chain.slice(), seen = {};
    while (queue.length) { var id = queue.shift(); if (seen[id]) continue; seen[id] = 1; var cm = C[id]; if (!cm) continue;
      if (fits(cm, s, y, era) && !(s && cm.clan && s.clan === cm.clan) && !(s && cm.village && s.village === cm.village)) { pick = cm; break; }
      skipped.push(id); queue = queue.concat(cm.succ || []); }
    if (!pick) return null;
    return view(pick, front, y, era, skipped, s);
  }
  function view(cm, front, y, era, skipped, s){
    var plan = getBattlePlan(cm.id);
    var promoted = skipped.length > 0 && !cm.captain ? skipped[0] : (skipped.length ? skipped[0] : null);
    return {id:cm.id, name:cm.name, canonCharId:cm.canonCharId, village:cm.village, clan:cm.clan, front:front, era:era, year:y, captain:cm.captain,
      personality:cm.personality, battlePlan:plan, promotedFrom: skipped.length ? skipped.slice() : [], successor: skipped.length > 0,
      briefing: briefingLine(cm, skipped, s, y)};
  }
  function briefingLine(cm, skipped, s, y){
    var lead = skipped.length ? 'With ' + (C[skipped[0]] ? C[skipped[0]].name : 'their commander') + ' gone, ' + cm.name + ' leads this front. ' : '';
    return lead + cm.brief;
  }
  function getBattlePlan(id){ var cm = C[id] || C[(byCanon(id) || {}).id]; if (!cm) return null; var p = PLANS[cm.plan] || PLANS.feint;
    return {id:cm.plan, style:p.style, mods:clone(p.mods), briefing:cm.brief, counter:p.cue, personality:cm.personality}; }
  function byCanon(cid){ for (var k in C) if (C[k].canonCharId === cid) return C[k]; return null; }

  /* ---------- state ---------- */
  function ensure(s){ s = st(s); if (!s) return null; if (!isObj(s.warCmd)) s.warCmd = {}; var w = s.warCmd; w.v = 1;
    if (!isObj(w.rivals)) w.rivals = {}; if (!isObj(w.clashesDone)) w.clashesDone = {}; if (!isObj(w.brief)) w.brief = {}; if (!Array.isArray(w.log)) w.log = [];
    Object.keys(w.rivals).forEach(function(k){ var r = w.rivals[k]; if (!isObj(r)) { delete w.rivals[k]; return; } normRival(r, k); });
    return w; }
  var STANCES = ['unknown','marked','bitter_rival','blood_grudge','grim_respect','nemesis'];
  function normRival(r, k){ r.id = r.id || k; ['encounters','playerWins','rivalWins','draws','spared','wounded'].forEach(function(f){ r[f] = Math.max(0, Math.floor(num(r[f], 0))); });
    if (STANCES.indexOf(r.stance) < 0) r.stance = r.encounters ? 'marked' : 'unknown';
    if (r.lastYear != null) r.lastYear = num(r.lastYear, null); if (r.lastFront != null) r.lastFront = String(r.lastFront);
    if (!Array.isArray(r.memoryLines)) r.memoryLines = []; r.memoryLines = r.memoryLines.filter(function(x){ return typeof x === 'string'; }).slice(-12); return r; }
  function migrateSave(s){ if (arguments.length && !s) return null; s = st(s); if (!s) return null; return ensure(s); }
  function rivalRec(w, id, name){ var r = w.rivals[id]; if (!r) r = w.rivals[id] = normRival({id:id, name:name || id, stance:'unknown'}, id); if (name && !r.name) r.name = name; return r; }

  function stanceOf(r){
    if (!r.encounters) return 'unknown';
    if (r.encounters >= 4 && (r.playerWins + r.rivalWins) >= 3) return 'nemesis';
    if (r.spared > 0 && (r.rivalWins === 0 || r.lastOutcome === 'spare')) return 'grim_respect';
    if (r.rivalWins > 0 && (r.wounded > 0 || r.rivalWins >= 2)) return 'blood_grudge';
    if (r.encounters >= 2) return 'bitter_rival';
    return 'marked';
  }
  /* recordEncounter(id, outcome, opts{year,front,state,name,wounded})
     outcome: 'win' | 'loss' | 'draw' | 'spare' | 'spared_by' (the rival spared you) */
  function recordEncounter(id, outcome, o){
    o = o || {}; var s = st(o.state), w = ensure(s); if (!w || !id) return null;
    var cm = C[id] || byCanon(id); if (cm) id = cm.id;
    var y = yearOf(s, o.year), r = rivalRec(w, id, o.name || (cm && cm.name));
    var prevYear = r.lastYear;
    r.encounters++;
    if (outcome === 'win') r.playerWins++; else if (outcome === 'spare') { r.playerWins++; r.spared++; }
    else if (outcome === 'loss' || outcome === 'spared_by') r.rivalWins++; else r.draws++;
    if (o.wounded) r.wounded++;
    r.lastOutcome = outcome;
    r.stance = stanceOf(r); r.lastYear = y; if (o.front) r.lastFront = normFront(o.front);
    var line = memoryLine(r, outcome, y, prevYear); r.memoryLines.push(line); if (r.memoryLines.length > 12) r.memoryLines.shift();
    w.log.push({id:id, y:y, outcome:outcome, front:r.lastFront || null}); if (w.log.length > 60) w.log.shift();
    return clone(r);
  }
  function memoryLine(r, outcome, y, prevYear){
    var again = prevYear != null && prevYear !== y ? ' Again, ' : ' ';
    if (outcome === 'spare') return 'Year ' + y + ':' + again + 'you beat ' + r.name + ' and let them live.';
    if (outcome === 'win') return 'Year ' + y + ':' + again + 'you beat ' + r.name + '.';
    if (outcome === 'loss') return 'Year ' + y + ':' + again + r.name + ' beat you.';
    if (outcome === 'spared_by') return 'Year ' + y + ':' + again + r.name + ' had you down and walked away.';
    return 'Year ' + y + ':' + again + 'you and ' + r.name + ' parted without a winner.';
  }
  function rematchLine(r){
    var y = r.lastYear, last = r.memoryLines[r.memoryLines.length - 1] || '';
    if (/let them live/.test(last)) return r.name + ': "You let me live in year ' + y + '. I have carried that since. Today I pay it back with my blade."';
    if (/walked away/.test(last)) return r.name + ': "I spared you in year ' + y + '. I will not make that mistake twice."';
    if (/beat you/.test(last)) return r.name + ': "You again. Year ' + y + ', you went down in front of me. Let us see if anything changed."';
    if (/you beat/.test(last)) return r.name + ': "You again. I still feel the blow from year ' + y + '. This time I finish it."';
    return r.name + ': "You again. Year ' + y + ' left this unfinished."';
  }
  var STAKES = {
    unknown:      {enemyDmg:1, label:'first meeting'},
    marked:       {enemyDmg:1.02, label:'they remember your face'},
    bitter_rival: {enemyDmg:1.05, enemySpd:1.03, label:'bitter rivalry'},
    blood_grudge: {enemyDmg:1.09, enemySpd:1.04, label:'blood grudge'},
    grim_respect: {enemyDmg:0.98, enemyAcc:1.03, label:'grim respect'},
    nemesis:      {enemyDmg:1.1, enemyHp:1.05, label:'nemesis'}
  };
  /* getRivalMemory(id, opts{year,state}) -> record + rematch callout if met in an earlier year */
  function getRivalMemory(id, o){
    o = o || {}; var s = st(o.state), w = ensure(s); if (!w) return null; var cm = C[id] || byCanon(id); if (cm) id = cm.id;
    var r = w.rivals[id]; if (!r) return {id:id, encounters:0, stance:'unknown', rematch:false, line:null, stakes:clone(STAKES.unknown)};
    var y = yearOf(s, o.year), rematch = r.encounters > 0 && r.lastYear != null && r.lastYear < y;
    var alive = !(cm && cm.canonCharId && isDead(cm.canonCharId, s, y));
    var out = clone(r); out.rematch = rematch && alive; out.line = out.rematch ? rematchLine(r) : null; out.stakes = clone(STAKES[r.stance] || STAKES.marked); out.alive = alive;
    return out;
  }

  /* ---------- famous clashes ----------
     frozen: matching frozen-event ids (read only). side: enemy side the clash belongs to. foes: commander ids in order. */
  var CLASHES = [
    {id:'ws_valley_feud', title:'Butsuma and Tajima at the river', side:'clan_senju', years:[-20,-11], eras:['ws'], foes:['ws_butsuma','ws_hashirama'], frozen:['kawarama','itama','riverbank'],
      text:'Butsuma Senju and Tajima Uchiha bring their sons to the same river again.', altSide:'clan_uchiha', altFoes:['ws_tajima','ws_madara']},
    {id:'ws_brothers_field', title:'Hashirama and Madara across the field', side:'clan_uchiha', years:[-9,-1], eras:['ws'], foes:['ws_madara','ws_izuna','ws_hikaku'], frozen:['ford','civilwar','pact'],
      text:'Madara Uchiha stands across the field from Hashirama, and neither side moves first.', altSide:'clan_senju', altFoes:['ws_hashirama','ws_tobirama']},
    {id:'ww1_tobirama_line', title:'Tobirama’s water line', side:'village_konoha', years:[16,21], eras:['ww1'], foes:['konoha_tobirama','konoha_hashirama'], frozen:[],
      text:'Tobirama Senju leads the Konoha line in person.'},
    {id:'ww1_second_raikage', title:'The Second Raikage’s lightning', side:'village_kumo', years:[16,21], eras:['ww1'], foes:['kumo_second_raikage','kumo_kinkaku'], frozen:[],
      text:'The Second Raikage comes to the front himself.'},
    {id:'kinkaku_force', title:'The Gold and Silver Brothers', side:'village_kumo', years:[30,32], eras:['peace1'], foes:['kumo_kinkaku','kumo_ginkaku'], frozen:['decoy_kumo','decoy'],
      text:'Kinkaku and Ginkaku lead the Kumo force that corners the Second Hokage.'},
    {id:'ww2_hanzo', title:'Hanzō of the Salamander', side:'village_ame', years:[46,50], eras:['ww2'], foes:['ame_hanzo'], frozen:['sannin'],
      text:'Hanzō of the Salamander holds Amegakure against every army that enters the rain.'},
    {id:'ww2_chiyo', title:'Chiyo of the Red Sand', side:'village_suna', years:[45,50], eras:['ww2'], foes:['suna_chiyo','suna_third'], frozen:[],
      text:'Chiyo of the Red Sand brings her puppets and her poisons to the front.'},
    {id:'ww2_onoki', title:'Ōnoki over the border', side:'village_iwa', years:[44,50], eras:['ww2'], foes:['iwa_onoki'], frozen:[],
      text:'Ōnoki floats over the border and turns outposts to dust.'},
    {id:'ww2_sakumo', title:'The White Fang', side:'village_konoha', years:[45,50], eras:['ww2'], foes:['konoha_sakumo','konoha_hiruzen'], frozen:[],
      text:'Sakumo Hatake, the White Fang, moves through the enemy camp at night.'},
    {id:'war3_third_raikage', title:'The Third Raikage’s last stand', side:'village_kumo', years:[53,56], eras:['war3'], foes:['kumo_third_raikage','kumo_a'], frozen:[],
      text:'The Third Raikage holds the pass alone so his army can withdraw.'},
    {id:'war3_minato_a_b', title:'A and Killer B against the Yellow Flash', side:'village_kumo', years:[57,61], eras:['war3'], foes:['kumo_a','kumo_b'], frozen:['kannabi'],
      text:'A and Killer B meet the Yellow Flash on the Kumo front.'},
    {id:'war3_iwa_jinchuriki', title:'Iwa’s jinchūriki on the front', side:'village_iwa', years:[54,61], eras:['war3'], foes:['iwa_roshi','iwa_han','iwa_onoki','iwa_kitsuchi'], frozen:['kannabi'],
      text:'Iwa sends Rōshi and Han with the columns through the Land of Grass.'},
    {id:'war3_suna_puppets', title:'Suna’s puppets and poison', side:'village_suna', years:[52,57], eras:['war3'], foes:['suna_third','suna_sasori','suna_pakura','suna_chiyo'], frozen:[],
      text:'Suna’s puppeteers work the dunes under the Third Kazekage.'},
    {id:'war3_kiri_swords', title:'The Seven Swordsmen', side:'village_kiri', years:[52,61], eras:['war3'], foes:['kiri_fuguki','kiri_mangetsu','kiri_third'], frozen:[],
      text:'The Seven Swordsmen of the Mist come ashore under cover of fog.'},
    {id:'naruto_konoha_leaders', title:'Konoha’s leaders', side:'village_konoha', years:[62,75], eras:['naruto'], foes:['konoha_hiruzen','konoha_danzo'], frozen:['crush'],
      text:'Hiruzen Sarutobi and Danzō Shimura stand behind Konoha’s walls.'},
    {id:'naruto_yagura', title:'Yagura and the Bloody Mist', side:'village_kiri', years:[62,77], eras:['naruto'], foes:['kiri_yagura','kiri_mangetsu'], frozen:[],
      text:'Yagura’s Mist hunts along the coast.'}
  ];
  function frozenRole(cl, s){
    if (!s || !cl.frozen || !cl.frozen.length) return 'standalone';
    var cr = s.crisis;
    if (cr && cr.active && cl.frozen.indexOf(cr.active.id) >= 0) return 'vanguard';
    if (cr && cr.past) for (var i = 0; i < cl.frozen.length; i++) if (cr.past[cl.frozen[i]]) return 'aftermath';
    return 'standalone';
  }
  /* River clash wording: never name Butsuma or Tajima once either has died. Use the living clan leaders, or neutral river-border wording. */
  function livingClanLeader(ids, s, y, era){
    for (var i = 0; i < ids.length; i++) {
      var cm = C[ids[i]];
      if (cm && !cm.captain && cm.canonCharId && fits(cm, s, y, era)) return cm;
    }
    return null;
  }
  function riverClashWording(cl, s, y, era){
    if (!cl || cl.id !== 'ws_valley_feud') return {title: cl.title, text: cl.text};
    var senjuGone = isDead('char_butsuma_senju', s, y);
    var uchihaGone = isDead('char_tajima_uchiha', s, y);
    if (!senjuGone && !uchihaGone) return {title: cl.title, text: cl.text};
    if (senjuGone && !uchihaGone) return {title: 'Tajima at the river', text: 'Tajima Uchiha brings his sons to the river. The Senju come down to the far bank.'};
    if (!senjuGone && uchihaGone) return {title: 'Butsuma at the river', text: 'Butsuma Senju brings his sons to the river. The Uchiha come down to the far bank.'};
    var senju = livingClanLeader(['ws_butsuma', 'ws_hashirama', 'ws_tobirama', 'ws_toka'], s, y, era);
    var uchiha = livingClanLeader(['ws_tajima', 'ws_madara', 'ws_izuna', 'ws_hikaku'], s, y, era);
    if (!senju || !uchiha) return {title: 'The river border', text: 'Senju and Uchiha forces meet at the same river again.'};
    var shortName = function(nm){ return String(nm || '').replace(/ (Senju|Uchiha)$/, ''); };
    return {
      title: shortName(senju.name) + ' and ' + shortName(uchiha.name) + ' at the river',
      text: senju.name + ' and ' + uchiha.name + ' bring their clans to the same river again.'
    };
  }
  function clashSides(cl, s){
    var L = [{side:cl.side, foes:cl.foes}]; if (cl.altSide) L.push({side:cl.altSide, foes:cl.altFoes});
    return L.filter(function(x){ return !(s && ownSide(s, x.side)); });
  }
  /* checkSetPieceClash(opts{year,front,state}) -> clash view or null. Read only; never touches CRISIS. */
  function checkSetPieceClash(o){
    o = o || {}; var s = st(o.state), w = s ? ensure(s) : null, y = yearOf(s, o.year), era = eraOf(y), front = o.front ? normFront(o.front) : null;
    for (var i = 0; i < CLASHES.length; i++) { var cl = CLASHES[i];
      if (y < cl.years[0] || y > cl.years[1]) continue;
      if (w && w.clashesDone[cl.id]) continue;
      var sides = clashSides(cl, s);
      for (var j = 0; j < sides.length; j++) { var sd = sides[j];
        if (front && front !== sd.side) continue;
        var foe = null, skipped = [];
        for (var k = 0; k < sd.foes.length; k++) { var cm = C[sd.foes[k]]; if (fits(cm, s, y, era)) { foe = cm; break; } skipped.push(sd.foes[k]); }
        if (!foe) { var fc = getFrontCommander(sd.side, {year:y, state:s}); if (fc) foe = C[fc.id]; }
        if (!foe) continue;
        var role = frozenRole(cl, s);
        var words = riverClashWording(cl, s, y, era);
        return {id:cl.id, title:words.title, front:sd.side, year:y, era:era, role:role, frozen:cl.frozen.slice(), foe:view(foe, sd.side, y, era, skipped, s),
          text:(role === 'vanguard' ? 'Before the day is decided: ' : role === 'aftermath' ? 'Afterward, on the same front: ' : '') + words.text,
          rival: s ? getRivalMemory(foe.id, {year:y, state:s}) : null};
      }
    }
    return null;
  }
  /* resolveClash(id, outcome, opts) -> records the clash once and the rival encounter */
  function resolveClash(id, outcome, o){
    o = o || {}; var s = st(o.state), w = ensure(s); if (!w) return null;
    var cl = null; CLASHES.forEach(function(x){ if (x.id === id) cl = x; }); if (!cl) return null;
    if (w.clashesDone[id]) return {id:id, duplicate:true, done:clone(w.clashesDone[id])};
    var y = yearOf(s, o.year), front = o.front ? normFront(o.front) : null;
    var foeId = o.foe || null;
    if (!foeId) { var v = checkSetPieceClash({year:y, state:s, front:front}); if (v && v.id === id) { foeId = v.foe.id; front = front || v.front; } }
    w.clashesDone[id] = {y:y, front:front, outcome:outcome || 'draw', role:frozenRole(cl, s)};
    var rival = foeId ? recordEncounter(foeId, outcome || 'draw', {year:y, front:front, state:s, wounded:o.wounded}) : null;
    return {id:id, duplicate:false, done:clone(w.clashesDone[id]), rival:rival};
  }

  /* ---------- hooks (idempotent) ---------- */
  function playerFront(s){
    try { var t = s.wt && s.wt.post; if (t && t.v) return normFront(t.v); } catch (e) {}
    return null;
  }
  function defaultFront(s, y){
    var era = eraOf(y), list = era === 'ws' ? Object.keys(CHAIN).filter(function(k){ return k.indexOf('clan_') === 0; }) : VILLAGES.slice();
    for (var i = 0; i < list.length; i++) if (!ownSide(s, list[i]) && getFrontCommander(list[i], {year:y, state:s})) return list[i];
    return null;
  }
  function yearTick(){
    var s = st(); if (!s || !s.alive) return null; var y = yearOf(s), era = eraOf(y);
    var warYear = era === 'ws' || era === 'ww1' || era === 'ww2' || era === 'war3' || y === 32 || y === 75 || y === 79;
    if (!warYear) return null;
    var w = ensure(s); if (w.brief[y]) return null;
    var front = playerFront(s) || defaultFront(s, y); if (!front || ownSide(s, front)) front = defaultFront(s, y); if (!front) return null;
    var cm = getFrontCommander(front, {year:y, state:s}); if (!cm) return null;
    w.brief[y] = 1;
    var msg = '⚔️ Enemy commander on the ' + frontName(front) + ': ' + cm.name + ' (' + cm.personality + '). Plan: ' + cm.battlePlan.style + '. ' + cm.briefing + ' Counter: ' + cm.battlePlan.counter;
    try { if (typeof log === 'function') log(msg, 'bad'); } catch (e) {}
    var rm = getRivalMemory(cm.id, {year:y, state:s});
    if (rm && rm.rematch && rm.line) { try { if (typeof log === 'function') log('🗡️ ' + rm.line, 'bad'); } catch (e) {} }
    var cl = checkSetPieceClash({year:y, state:s, front:front});
    if (cl) { try { if (typeof log === 'function') log('🔥 ' + cl.title + ': ' + cl.text, 'bad'); } catch (e) {} }
    return {front:front, commander:cm, clash:cl};
  }
  function frontName(f){ if (VSHORT[f]) return VSHORT[f] + ' front'; return f.replace(/^clan_/, '').replace(/^./, function(ch){ return ch.toUpperCase(); }) + ' front'; }
  function enemyCmdId(spec){
    var en = spec && spec.enemy; if (!en) return null;
    var keys = [en.wf, en.cid, en.charId, en.id];
    for (var i = 0; i < keys.length; i++) { var k = keys[i]; if (!k) continue; if (C[k]) return k; var cm = byCanon(k); if (cm) return cm.id; }
    return null;
  }
  function applyMods(en, mods){ if (!en || !mods) return;
    if (mods.enemyDmg && en.dmgBonus != null) en.dmgBonus += (mods.enemyDmg - 1); else if (mods.enemyDmg) en.dmgBonus = mods.enemyDmg - 1; }
  function decorateCombat(spec, cbt){
    var id = enemyCmdId(spec), s = st(); if (!id || !s) return;
    var y = yearOf(s), rm = getRivalMemory(id, {year:y, state:s});
    if (rm && rm.rematch && rm.line && cbt && Array.isArray(cbt.log) && cbt.log.indexOf('💬 ' + rm.line) < 0) cbt.log.push('💬 ' + rm.line);
    if (rm && rm.rematch && cbt && cbt.e && rm.stakes && rm.stakes.enemyDmg && rm.stakes.enemyDmg !== 1 && !cbt.e.warCmdMood) {
      cbt.e.warCmdMood = rm.stance; if (cbt.e.atk > 0) cbt.e.atk = Math.max(1, Math.round(cbt.e.atk * rm.stakes.enemyDmg)); }
  }
  function installHooks(){
    var done = [];
    try { if (typeof warsYear === 'function' && !warsYear.warCmd) { var wy = warsYear; warsYear = function(){ var r = wy.apply(this, arguments); try { yearTick(); } catch (e) {} return r; }; warsYear.warCmd = 1; try { G.warsYear = warsYear; } catch (e) {} done.push('warsYear'); } } catch (e) {}
    try { if (typeof newCombat === 'function' && !newCombat.warCmd) {
        /* combat modules hand their own copy of newCombat to combatAPI, and some fights start from that copy:
           wrap every distinct copy once and keep the shared binding and combatAPI pointing at the wrapped one. */
        var wrapNC = function(orig){ if (typeof orig !== 'function') return orig; if (orig.warCmd) return orig;
          var w = function(spec){ var cbt = orig.apply(this, arguments); try { decorateCombat(spec, cbt); } catch (e) {} return cbt; };
          for (var k in orig) { try { w[k] = orig[k]; } catch (e) {} } w.warCmd = 1; return w; };
        newCombat = wrapNC(newCombat);
        try { if (typeof combatAPI === 'object' && combatAPI && typeof combatAPI.newCombat === 'function') combatAPI.newCombat = wrapNC(combatAPI.newCombat); } catch (e) {}
        done.push('newCombat'); } } catch (e) {}
    API.hooks = done; return done;
  }

  var API = {
    version: 1, commanders: C, plans: PLANS, chains: CHAIN, clashes: CLASHES, villages: VILLAGES, eras: ERAS,
    eraOf: eraOf, isDead: isDead, ensure: ensure, migrateSave: migrateSave,
    getFrontCommander: getFrontCommander, getBattlePlan: getBattlePlan,
    recordEncounter: recordEncounter, getRivalMemory: getRivalMemory,
    checkSetPieceClash: checkSetPieceClash, resolveClash: resolveClash,
    yearTick: yearTick, decorateCombat: decorateCombat, installHooks: installHooks, hooks: []
  };
  G.WAR_COMMANDERS = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  try { installHooks(); } catch (e) {}
})();
