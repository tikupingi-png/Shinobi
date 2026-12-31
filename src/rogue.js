/* ---------- rogue.js (v0.5.177): Shindai Rogue Shinobi System ----------
   Full Missing-Nin lifecycle, Underground Bounty Exchange Station (Bingo Book),
   Rogue War Intervention (Mercenary / Sabotage / "Kill Everyone" multi-wave massacre),
   Territory Protection (Rogue Warlord / Shadow Daimyo), Hunter-Nin pursuit,
   Mercenary Pacts & Kage Amnesty, World Map integration, and mobile-first UI.
   State: S.rogue (lazy-initialized & legacy-save-safe via ensureRogue(S)). */

var RG_RANKS = [
  { r: 'D', min: 0, label: 'D-Rank Deserter', col: '#9a90a8' },
  { r: 'C', min: 15000, label: 'C-Rank Missing-Nin', col: '#58b4ff' },
  { r: 'B', min: 50000, label: 'B-Rank Rogue', col: '#3ad18c' },
  { r: 'A', min: 150000, label: 'A-Rank Missing-Nin', col: '#f5a623' },
  { r: 'S', min: 400000, label: 'S-Rank Missing-Nin', col: '#ff4d6a' },
  { r: 'SS', min: 1000000, label: 'SS-Rank Flee-On-Sight', col: '#e033ff' }
];

var RG_TIERS = ['D', 'C', 'B', 'A', 'S'];
var RG_MAX_BOUNTY = 25000000;
var RG_MAX_BOUNTIES_PER_YEAR = 2;
var RG_MAX_TERRITORIES = 5;
var RG_MAX_AMNESTY_PER_LIFE = 1;

var RG_CANON_TARGETS = [
  { id: 'char_zabuza_momochi', name: 'Zabuza Momochi', tier: 'A', village: 'village_kiri', region: 'rivers', title: 'Demon of the Hidden Mist', payout: 140000, infamy: 14, desc: 'Former Seven Swordsmen assassin running mercenary operations near the border.' },
  { id: 'char_kisame_hoshigaki', name: 'Kisame Hoshigaki', tier: 'S', village: 'village_kiri', region: 'kiri', title: 'Tailless Tailed Beast', payout: 340000, infamy: 24, desc: 'Monster of the Mist spotted stalking coastal shipping lanes with Samehada.' },
  { id: 'char_orochimaru', name: 'Orochimaru', tier: 'S', village: 'village_konoha', region: 'oto', title: 'Sannin Defector', payout: 420000, infamy: 28, desc: 'Wanted across all Five Great Nations for forbidden kinjutsu experiments.' },
  { id: 'char_sasori', name: 'Sasori of the Red Sand', tier: 'S', village: 'village_suna', region: 'suna', title: 'Master Puppeteer', payout: 360000, infamy: 24, desc: 'Suspected of assassinating high-ranking Sand nobles and turning them into puppets.' },
  { id: 'char_deidara', name: 'Deidara', tier: 'S', village: 'village_iwa', region: 'earth_e', title: 'Mad Bomber of Iwa', payout: 310000, infamy: 22, desc: 'Stole forbidden Explosion Release kinjutsu and bombed an Iwagakure council hall.' },
  { id: 'char_kakuzu', name: 'Kakuzu', tier: 'S', village: 'village_taki', region: 'taki', title: 'Immortal Bounty Hunter', payout: 380000, infamy: 26, desc: 'Centuries-old Waterfall defector hunting high-value hearts along the border.' },
  { id: 'char_hidan', name: 'Hidan', tier: 'A', village: 'village_none', region: 'hotspr', title: 'Jashin Zealot', payout: 190000, infamy: 18, desc: 'Notorious ritual killer terrorizing shrines across the Land of Hot Springs.' },
  { id: 'char_itachi_uchiha', name: 'Itachi Uchiha', tier: 'S', village: 'village_konoha', region: 'fire_n', title: 'Clan Slayer', payout: 480000, infamy: 30, desc: 'S-Rank Missing-Nin of the Leaf. Extreme genjutsu hazard — engage only at full strength.' },
  { id: 'char_kabuto_yakushi', name: 'Kabuto Yakushi', tier: 'A', village: 'village_oto', region: 'fire_w', title: 'Silver-Tongued Spy', payout: 165000, infamy: 15, desc: 'Double agent wanted by Root and multiple border daimyō.' },
  { id: 'char_sasuke_uchiha', name: 'Sasuke Uchiha', tier: 'S', village: 'village_konoha', region: 'fire_s', title: 'Rogue Avenger', payout: 350000, infamy: 24, desc: 'Uchiha prodigy who cut ties with Konoha to pursue forbidden power.' },
  { id: 'char_kinkaku', name: 'Kinkaku', tier: 'S', village: 'village_kumo', region: 'light_s', title: 'Gold-Horned Criminal', payout: 410000, infamy: 27, desc: 'Infamous Cloud traitor who staged a coup during a Kage summit.' },
  { id: 'char_danzo_shimura', name: 'Danzō Shimura', tier: 'S', village: 'village_konoha', region: 'konoha', title: 'Shadow of Root', payout: 400000, infamy: 26, desc: 'Secret bounty placed by foreign daimyō on the covert architect of Root.' },
  { id: 'char_nagato_uzumaki', name: 'Nagato', tier: 'S', village: 'village_ame', region: 'ame', title: 'God of the Rain', payout: 520000, infamy: 32, desc: 'Unseen ruler of Amegakure; bounty offered by a coalition of terrified border lords.' },
  { id: 'char_konan', name: 'Konan', tier: 'A', village: 'village_ame', region: 'ame', title: 'Angel of Rain', payout: 210000, infamy: 18, desc: 'Master of paper ninjutsu guarding Amegakure approaches.' },
  { id: 'char_haku', name: 'Haku', tier: 'B', village: 'village_kiri', region: 'rivers', title: 'Ice Mirror Assassin', payout: 78000, infamy: 10, desc: 'Masked hunter-nin deserter wielding rare Ice Release along the Mist coast.' },
  { id: 'char_kimimaro_kaguya', name: 'Kimimaro Kaguya', tier: 'A', village: 'village_oto', region: 'oto', title: 'Bone Sovereign', payout: 175000, infamy: 16, desc: 'Last survivor of the Kaguya clan leading Sound vanguard raids.' }
];

var RG_GENERIC_POOL = {
  D: [
    { name: 'Genta the Deserter', title: 'Genin Runaway', payout: 9000, infamy: 3, desc: 'Fled border duty with a satchel of stolen kunai and village ration tickets.' },
    { name: 'Kuroi of the Bridge', title: 'Toll Bandit', payout: 11500, infamy: 4, desc: 'Ex-academy dropout extorting merchant caravans at the river crossing.' },
    { name: 'Tama the Pickpocket', title: 'Scroll Thief', payout: 13000, infamy: 4, desc: 'Snatched low-grade sealing notes from a frontier outpost.' }
  ],
  C: [
    { name: 'Raizo of the Fog', title: 'Rogue Chūnin', payout: 26000, infamy: 6, desc: 'Former Chūnin scout selling patrol schedules to border smugglers.' },
    { name: 'Shirogane Twins', title: 'Wire Assassins', payout: 32000, infamy: 7, desc: 'Notorious highway ambushers using razor-wire traps in mountain passes.' },
    { name: 'Mako the Arsonist', title: 'Fire-Tag Raider', payout: 29000, infamy: 6, desc: 'Torched three supply depots along the Grass-Fire border.' }
  ],
  B: [
    { name: 'Kagerō the Ghost', title: 'Missing-Nin Tracker', payout: 64000, infamy: 10, desc: 'Defected sensor who ambushes lone couriers and erases all traces.' },
    { name: 'Jūzō of the Iron Chain', title: 'Mercenary Enforcer', payout: 74000, infamy: 11, desc: 'Brutal ex-Jōnin hired by corrupt daimyō to break border garrisons.' },
    { name: 'Hibiki the Poisoner', title: 'Venom Chemist', payout: 68000, infamy: 10, desc: 'Wanted in three villages for contaminating frontier wells.' }
  ],
  A: [
    { name: 'Setsuna of the Crimson Blade', title: 'ANBU Defector', payout: 155000, infamy: 16, desc: 'Former black-ops captain carrying classified assassination lists.' },
    { name: 'Vajra the Thunderhand', title: 'War Criminal', payout: 180000, infamy: 18, desc: 'Massacred an entire forward camp during the last border flare-up.' }
  ]
};

var RG_GREAT_VILLAGES = ['village_konoha', 'village_suna', 'village_kiri', 'village_iwa', 'village_kumo'];
var RG_VIEW = { tab: 'status' };
var RG_CSS_INJECTED = false;

/* ---------- LAZY-LOADED ROGUE EXPANSION PACKS (v0.5.180) ---------- */
var RG_PACKS = { content: null, combat: null, relations: null, territories: null, loaded: false, loading: false, promise: null };

function rgCurEraId(){
  var e = (S && S.era) ? String(S.era) : 'naruto';
  return e === 'ws' ? 'warring' : e;
}

function rgEraMatches(eraList){
  if(!Array.isArray(eraList) || !eraList.length) return true;
  return eraList.indexOf(rgCurEraId()) >= 0;
}

function rgPackRegion(rid){
  if(!rid || !RG_PACKS.territories || !RG_PACKS.territories.byId) return null;
  return RG_PACKS.territories.byId[rid] || null;
}

function rgEnsurePacks(){
  if(RG_PACKS.loaded) return Promise.resolve(RG_PACKS);
  if(RG_PACKS.promise) return RG_PACKS.promise;
  if(HEADLESS || typeof fetch !== 'function') return Promise.resolve(RG_PACKS);
  RG_PACKS.loading = true;
  var urls = [
    ['content', 'rogue/rogue-content.json'],
    ['combat', 'rogue/rogue-combat.json'],
    ['relations', 'rogue/rogue-relations.json'],
    ['territories', 'rogue/territories.json']
  ];
  RG_PACKS.promise = Promise.all(urls.map(function(u){
    return fetch(u[1]).then(function(res){
      if(!res.ok) return null;
      return res.json();
    }).then(function(data){
      if(data) RG_PACKS[u[0]] = data;
    }).catch(function(){ return null; });
  })).then(function(){
    RG_PACKS.loading = false;
    RG_PACKS.loaded = !!(RG_PACKS.content || RG_PACKS.combat || RG_PACKS.relations || RG_PACKS.territories);
    try{
      if(!HEADLESS && typeof $ === 'function'){
        var m = $('modal');
        if(m && m.classList.contains('on') && $('rg-close')) rgDraw();
      }
    }catch(e){}
    return RG_PACKS;
  });
  return RG_PACKS.promise;
}

if(!HEADLESS && typeof window !== 'undefined' && typeof fetch === 'function'){
  setTimeout(function(){ try{ rgEnsurePacks(); }catch(e){} }, 500);
}

function rgInjectCSS(){
  if(RG_CSS_INJECTED || HEADLESS || typeof document === 'undefined' || !document.head) return;
  RG_CSS_INJECTED = true;
  var st = document.createElement('style');
  st.id = 'rg-style';
  st.textContent = [
    ':root[data-shindai-theme] header #crest.rg-crest,.crest.rg-crest{position:relative!important;background:linear-gradient(135deg,#7e1422,#240a10)!important;border:1.5px solid #ff4d6a!important;box-shadow:0 0 10px rgba(255,59,92,.55)!important}',
    ':root[data-shindai-theme] header #crest.rg-crest::before,.crest.rg-crest::before{display:none;content:"";position:absolute;left:3px;right:3px;top:50%;height:3px;background:linear-gradient(90deg,#ff2e4c,#ff6b81,#ff2e4c);transform:translateY(-50%) rotate(-26deg);box-shadow:0 0 5px #000,0 0 8px rgba(255,46,76,.9);z-index:6;pointer-events:none;border-radius:2px}',
    '.rg-banner{border:1px solid rgba(255,77,106,.55);border-left:4px solid #ff3b5c;background:linear-gradient(155deg,#2a1218,#19121a);border-radius:12px;padding:10px 12px;margin-bottom:10px}',
    '.rg-hb{display:inline-flex;align-items:center;justify-content:center;width:44px;height:28px;border-radius:6px;background:linear-gradient(180deg,#5b606e,#2e313a);border:1px solid #9aa1b2;position:relative;font-weight:800;font-size:14px;color:#f5f5f7;flex:none}',
    '.rg-hb.slashed::after{content:"";position:absolute;left:3px;right:3px;top:50%;height:2.5px;background:#ff2e4c;transform:rotate(-16deg);box-shadow:0 0 3px #000}',
    '.rg-tabs{display:grid;grid-template-columns:repeat(5,1fr);gap:4px;margin:8px 0 10px}',
    '.rg-tabs button{padding:6px 2px;border-radius:8px;border:1px solid var(--border);background:var(--surface);font-size:10.5px;font-weight:700;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}',
    '.rg-tabs button.on{background:linear-gradient(180deg,#b81d34,#6e0f1e);border-color:#ff5a72;color:#fff}',
    '.rg-row{display:flex;align-items:center;gap:9px}',
    '.rg-row .grow{flex:1;min-width:0}',
    '.rg-port{width:46px;height:55px;border-radius:8px;object-fit:cover;border:1.5px solid rgba(255,77,106,.65);background:#16111a;flex:none}',
    '.rg-port-ph{width:46px;height:55px;border-radius:8px;border:1.5px solid var(--border);background:linear-gradient(145deg,#2d1822,#18121e);display:flex;align-items:center;justify-content:center;font-size:20px;flex:none}',
    '.rg-grid2{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:6px}',
    '.rg-btn-sm{padding:7px 9px;border-radius:9px;border:1px solid var(--border);background:var(--surface);font-size:12px;font-weight:700;text-align:center}',
    '.rg-btn-sm.pri{background:linear-gradient(180deg,#c9243d,#7c1122);border-color:#ff6079;color:#fff}',
    '.rg-btn-sm.gold{background:linear-gradient(180deg,#a37416,#5d3f08);border-color:#ffc84a;color:#fff}',
    '.rg-btn-sm.ok{background:linear-gradient(180deg,#1d7d4d,#104b2d);border-color:#2fd47a;color:#fff}',
    '.rg-btn-sm:disabled{opacity:.42;cursor:not-allowed}',
    '.rg-pill{display:inline-block;padding:2px 7px;border-radius:999px;font-size:10.5px;font-weight:700;border:1px solid var(--border);background:rgba(255,255,255,.05);margin-right:4px;margin-top:3px}',
    '.rg-pill.bad{border-color:rgba(255,77,106,.6);color:#ff7b90;background:rgba(255,77,106,.12)}',
    '.rg-pill.gold{border-color:rgba(255,200,74,.6);color:#ffd56b;background:rgba(255,200,74,.12)}',
    '.rg-pill.ok{border-color:rgba(47,212,122,.6);color:#5be89d;background:rgba(47,212,122,.12)}',
    '.rg-killall{background:linear-gradient(135deg,#7d0919,#36040b)!important;border:1.5px solid #ff3b5c!important;color:#fff!important}'
  ].join('\n');
  document.head.appendChild(st);
}

/* ---------- state & rank helpers ---------- */
function ensureRogue(s){
  var st = s || S;
  if(!st || typeof st !== 'object') return null;
  var r = st.rogue;
  if(!r || typeof r !== 'object' || Array.isArray(r)) r = st.rogue = {};
  r.v = 1;
  r.active = !!r.active;
  if(r.sinceYear === undefined) r.sinceYear = null;
  if(r.originVillage === undefined) r.originVillage = (st.village && st.village !== 'village_none') ? st.village : null;
  r.forced = !!r.forced;
  r.bounty = Math.min(RG_MAX_BOUNTY, Math.max(0, Math.round(Number(r.bounty) || 0)));
  r.infamy = Math.max(0, Math.round(Number(r.infamy) || 0));
  r.kills = Math.max(0, Math.round(Number(r.kills) || 0));
  r.warMassacres = Math.max(0, Math.round(Number(r.warMassacres) || 0));
  if(!Array.isArray(r.huntedBy)) r.huntedBy = [];
  if(r.activeBounty === undefined) r.activeBounty = null;
  if(r.pendingTurnIn === undefined) r.pendingTurnIn = null;
  if(!Array.isArray(r.board)) r.board = [];
  if(r.boardYear === undefined) r.boardYear = null;
  if(!Array.isArray(r.completedBounties)) r.completedBounties = [];
  if(!Array.isArray(r.blackMarketBought)) r.blackMarketBought = [];
  if(!Array.isArray(r.factions)) r.factions = [];
  if(!r.contactsUsedYear || typeof r.contactsUsedYear !== 'object') r.contactsUsedYear = {};
  if(!Array.isArray(r.defeatedWarlords)) r.defeatedWarlords = [];
  if(!r.territories || typeof r.territories !== 'object' || Array.isArray(r.territories)) r.territories = {};
  if(typeof r.lastHunterYear !== 'number') r.lastHunterYear = -99;
  if(typeof r.lastRaidYear !== 'number') r.lastRaidYear = -99;
  if(typeof r.warActsYear !== 'number') r.warActsYear = -99;
  if(typeof r.warActsUsed !== 'number') r.warActsUsed = 0;
  if(!r.pacts || typeof r.pacts !== 'object' || Array.isArray(r.pacts)) r.pacts = {};
  r.amnestyCount = Math.max(0, Math.round(Number(r.amnestyCount) || 0));
  if(typeof r.lastAmnestyYear !== 'number') r.lastAmnestyYear = -99;
  if(typeof r.bountiesYear !== 'number') r.bountiesYear = -99;
  if(typeof r.bountiesUsed !== 'number') r.bountiesUsed = 0;
  if(typeof r.refreshYear !== 'number') r.refreshYear = -99;
  if(typeof r.refreshUsed !== 'number') r.refreshUsed = 0;
  if(!Array.isArray(r.log)) r.log = [];
  r.rank = rgCalcRank(r.bounty, r.infamy);
  return r;
}

function rgCalcRank(bounty, infamy){
  var score = (bounty || 0) + (infamy || 0) * 1800;
  var rk = 'D';
  for(var i = 0; i < RG_RANKS.length; i++){
    if(score >= RG_RANKS[i].min) rk = RG_RANKS[i].r;
  }
  return rk;
}

function rgRankInfo(rk){
  for(var i = 0; i < RG_RANKS.length; i++) if(RG_RANKS[i].r === rk) return RG_RANKS[i];
  return RG_RANKS[0];
}

function rgWarlordTitle(r){
  var n = Object.keys((r && r.territories) || {}).length;
  if(n >= 4) return 'Shadow Daimyō';
  if(n >= 2) return 'Rogue Warlord';
  if(n === 1) return 'Territory Boss';
  if(r && r.warMassacres >= 1) return 'Battlefield Demon';
  if(r && r.infamy >= 60) return 'Notorious Terror';
  if(r && r.active) return 'Missing-Nin';
  return 'Loyal Shinobi';
}

function rgSync(r){
  if(!r) return;
  r.bounty = Math.min(RG_MAX_BOUNTY, Math.max(0, Math.round(Number(r.bounty) || 0)));
  r.rank = rgCalcRank(r.bounty, r.infamy);
  if(S && S.titles){
    var wt = rgWarlordTitle(r);
    if((wt === 'Rogue Warlord' || wt === 'Shadow Daimyō' || wt === 'Battlefield Demon') && S.titles.indexOf(wt) < 0){
      S.titles.push(wt);
    }
  }
}

function rgAddLog(msg, cls){
  var r = ensureRogue();
  if(!r) return;
  r.log.push({ y: curYear(), t: msg });
  if(r.log.length > 50) r.log.shift();
  log(msg, cls || 'info');
}

function rgAddHunter(v){
  var r = ensureRogue();
  if(!r || !v || v === 'none' || v === 'village_none') return;
  var y = curYear();
  if(r.pacts[v] && r.pacts[v].expiresYear >= y) return;
  if(r.huntedBy.indexOf(v) < 0) r.huntedBy.push(v);
}

function rgIsWarringStates(){
  return (typeof gwWS === 'function' && gwWS()) || (typeof WS !== 'undefined' && WS && typeof WS.active === 'function' && WS.active()) || (S && S.era === 'era_warring');
}

function rgCanGoRogue(){
  if(!S || !S.alive) return { ok: false, why: 'This life is over.' };
  var r = ensureRogue();
  if(r.active) return { ok: false, why: 'You are already a Missing-Nin.' };
  if(rgIsWarringStates() || !S.village || S.village === 'village_none') return { ok: false, why: 'No Hidden Villages exist in the Warring States era.' };
  var rkIdx = RANK_IDX[S.rank] || 0;
  if(S.age < 12 && rkIdx < 2) return { ok: false, why: 'Must be age 12+ or at least Genin rank to go rogue.' };
  return { ok: true, why: '' };
}

function rgStartFight(spec){
  if(!HEADLESS && typeof $ === 'function'){
    modalOn = false;
    var m = $('modal');
    if(m) m.classList.remove('on');
  }
  fight(spec);
}

function rgPortraitHTML(charOrId, fallbackEmoji){
  var src = null;
  try{
    if(window.ShinobiLife && typeof window.ShinobiLife.portraitFor === 'function'){
      src = window.ShinobiLife.portraitFor(charOrId, curYear());
    }
  }catch(e){}
  if(src){
    return '<img class="rg-port" src="' + esc(src) + '" alt="" loading="lazy" decoding="async" onerror="this.style.display=\'none\'">';
  }
  var own = charOrId && typeof charOrId === 'object' ? AVATAR.of(charOrId, {cls: 'rg-port', alt: ''}) : charOrId ? AVATAR.char(charOrId, {cls: 'rg-port', alt: ''}) : '';
  if(own) return own;
  return '<div class="rg-port-ph">' + (fallbackEmoji || '🥷') + '</div>';
}

function rgRegionById(rid){
  if(typeof WR === 'undefined') return null;
  for(var i = 0; i < WR.length; i++) if(WR[i][0] === rid) return WR[i];
  return null;
}

function rgRegionOwner(rid){
  try{
    var w = typeof wdEnsure === 'function' ? wdEnsure() : null;
    if(w && w.own && w.own[rid]) return w.own[rid];
  }catch(e){}
  var rg = rgRegionById(rid);
  return rg ? rg[3] : 'none';
}

function rgMakeEnemy(name, tier, opts){
  opts = opts || {};
  var tierLv = TIER_LV;
  var tierBase = { D: 28, C: 42, B: 56, A: 70, S: 76 };
  var lv = opts.lv || Math.max(2, (tierLv[tier] || 15) + ri(-2, 2));
  var base = opts.base || clamp(Math.round((tierBase[tier] || 50) + (opts.powerAdj || 0)), 20, 96);
  var en = {
    name: name,
    cid: opts.cid || null,
    canon: opts.cid ? 1 : 0,
    tough: !!opts.tough,
    lv: lv,
    tier: tier || 'B',
    stats: null,
    base: base,
    techs: opts.techs || null,
    kg: opts.kg || [],
    mku: (opts.cid && window.MKU && MKU.canon) ? MKU.canon(opts.cid) : [],
    dmgBonus: opts.dmgBonus !== undefined ? opts.dmgBonus : ({ D: -0.30, C: -0.30, B: -0.35, A: -0.10, S: -0.43 }[tier || 'B'] || 0)
  };
  if(opts.cid && typeof CHAR !== 'undefined' && CHAR[opts.cid]){
    var ch = CHAR[opts.cid];
    if(!en.techs && ch.techs) en.techs = ch.techs.filter(function(t){ return D.techs && D.techs[t]; });
    if(!en.kg.length && ch.kg) en.kg = ch.kg.slice();
  }
  return en;
}

/* ---------- 1. GOING ROGUE (VOLUNTARY & FORCED) ---------- */
function goRogue(opts){
  opts = opts || {};
  if(!S || !S.alive) return false;
  if(rgIsWarringStates() || (!opts.forced && (!S.village || S.village === 'village_none'))){ toast('No Hidden Villages exist in the Warring States era.'); return false; }
  var r = ensureRogue();
  if(r.active) return false;
  if(!opts.forced){
    var chk = rgCanGoRogue();
    if(!chk.ok){ toast(chk.why); return false; }
  }
  var prevVil = (S.village && S.village !== 'village_none') ? S.village : (r.originVillage || 'village_konoha');
  var rkIdx = RANK_IDX[S.rank] || 0;
  var initBounty = opts.initialBounty || (15000 + rkIdx * 20000 + S.level * 1500 + (S.rank === 'kage' ? 180000 : 0) + (opts.forced ? 45000 : 0));
  var initInfamy = opts.initialInfamy || (12 + rkIdx * 6 + (opts.forced ? 18 : 0));

  r.active = true;
  r.sinceYear = curYear();
  r.originVillage = prevVil;
  r.forced = !!opts.forced;
  r.bounty += initBounty;
  r.infamy += initInfamy;
  rgAddHunter(prevVil);
  if(S.rank === 'kage'){
    S.rank = 'jonin';
  }
  S.village = 'village_none';
  S.rep = Math.max(0, (S.rep || 0) - 25);
  S.titles = S.titles || [];
  if(S.titles.indexOf('Missing-Nin') < 0) S.titles.push('Missing-Nin');
  rgSync(r);
  rgRefreshBoard(true);

  if(typeof bbDeed === 'function'){
    bbDeed(opts.forced ? ('🩸 Branded Missing-Nin by ' + vname(prevVil) + ' (' + (opts.reason || 'high treason') + ')') : ('🩸 Slashed your ' + vname(prevVil) + ' headband and went rogue'), prevVil, initBounty);
  }
  if(window.WLEDGER){
    window.WLEDGER.recordEvent({
      type: 'defection',
      actor: 'player',
      village: prevVil,
      summary: opts.forced ? ('Forced rogue from ' + vname(prevVil) + ': ' + (opts.reason || 'treason')) : ('Defected from ' + vname(prevVil) + ' and became a Missing-Nin'),
      meta: { forced: !!opts.forced, reason: opts.reason || '', bounty: initBounty, rank: r.rank }
    });
  }
  rgAddLog(
    opts.forced
      ? ('🩸 FORCED ROGUE: ' + (opts.reason || 'Branded a traitor by ' + vname(prevVil)) + '! You are now a ' + r.rank + '-Rank Missing-Nin with a ' + fmt(r.bounty) + ' ryō bounty.')
      : ('🩸 You drew a kunai across your ' + vname(prevVil) + ' headband and vanished into the night. You are now a ' + r.rank + '-Rank Missing-Nin! Starting Bingo Book bounty: ' + fmt(r.bounty) + ' ryō.'),
    'bad'
  );
  save();
  render();
  if(!HEADLESS) rgTriggerDefectionReaction(prevVil);
  return true;
}

function forceRogue(reason, villageId){
  if(!S || !S.alive) return false;
  var r = ensureRogue();
  if(r.active){
    r.bounty += 35000;
    r.infamy += 12;
    if(villageId) rgAddHunter(villageId);
    rgSync(r);
    rgAddLog('🩸 ' + (reason || 'Severe crime') + ' — your Bingo Book bounty rises to ' + fmt(r.bounty) + ' ryō!', 'bad');
    save();
    return true;
  }
  if(villageId && villageId !== 'village_none') r.originVillage = villageId;
  return goRogue({ forced: true, reason: reason || 'High treason against the village' });
}

function rgCommitTreason(){
  if(!S || !S.alive) return false;
  var r = ensureRogue();
  if(!r || r.active) return false;
  var chk = rgCanGoRogue();
  if(!chk.ok){ toast(chk.why); return false; }
  var prev = (S.village && S.village !== 'village_none') ? vname(S.village) : 'the village';
  var loot = ri(25000, 55000);
  S.ryo += loot;
  forceRogue('Raided the ' + prev + ' forbidden vault and fled with ' + fmt(loot) + ' ryō', S.village);
  return true;
}

/* ---------- REDEMPTION / AMNESTY & MERCENARY PACTS ---------- */
function rgSignMercenaryPact(villageId){
  var r = ensureRogue();
  if(!r || !r.active) return false;
  var cost = Math.max(15000, Math.round(r.bounty * 0.12));
  if(S.ryo < cost){ toast('Need ' + fmt(cost) + ' ryō for a mercenary pact'); return false; }
  S.ryo -= cost;
  r.pacts[villageId] = { type: 'mercenary', expiresYear: curYear() + 3 };
  r.huntedBy = r.huntedBy.filter(function(v){ return v !== villageId; });
  rgAddLog('🤝 You signed a 3-year underworld Mercenary Pact with ' + vname(villageId) + ' (' + fmt(cost) + ' ryō). Their hunter-nin will look the other way.', 'info');
  save();
  return true;
}

function rgSeekAmnesty(targetVillage){
  var r = ensureRogue();
  if(!r || !r.active) return false;
  var y = curYear();
  if(r.amnestyCount >= RG_MAX_AMNESTY_PER_LIFE){
    toast('A Kage will only grant Amnesty once in a lifetime');
    return false;
  }
  if(r.lastAmnestyYear >= 0 && y - r.lastAmnestyYear < 5){
    toast('Must wait 5 years between Kage Amnesty petitions');
    return false;
  }
  var v = targetVillage || r.originVillage || 'village_konoha';
  var cost = Math.min(250000, Math.max(40000, Math.round(r.bounty * 0.25)));
  if(S.ryo < cost){
    toast('Need ' + fmt(cost) + ' ryō in reparations for Kage Amnesty');
    return false;
  }
  S.ryo -= cost;
  var oldRank = r.rank;
  r.active = false;
  r.huntedBy = [];
  r.territories = {};
  r.activeBounty = null;
  r.pendingTurnIn = null;
  r.bounty = 0;
  r.amnestyCount++;
  r.lastAmnestyYear = y;
  rgSync(r);
  S.village = v;
  S.rep = Math.max(15, S.rep || 0);
  S.titles = S.titles || [];
  var ft = 'Former ' + oldRank + '-Rank Rogue';
  if(S.titles.indexOf(ft) < 0) S.titles.push(ft);
  if(window.WLEDGER){
    window.WLEDGER.recordEvent({
      type: 'amnesty',
      actor: 'player',
      village: v,
      summary: 'Granted Kage Amnesty by ' + vname(v),
      meta: { amnestyCount: r.amnestyCount }
    });
  }
  rgAddLog('🕊️ Kage Amnesty granted! Paid ' + fmt(cost) + ' ryō in reparations to ' + vname(v) + '. Your bounty was wiped and rogue territories relinquished.', 'good');
  save();
  render();
  return true;
}

/* ---------- 2. BINGO BOOK BOUNTY EXCHANGE STATION ---------- */
function rgBountiesLeft(r){
  r = r || ensureRogue();
  if(!r) return 0;
  var y = curYear();
  var used = (r.bountiesYear === y) ? (r.bountiesUsed || 0) : 0;
  return Math.max(0, RG_MAX_BOUNTIES_PER_YEAR - used);
}

function rgCanRefreshBoard(r){
  r = r || ensureRogue();
  if(!r) return false;
  var y = curYear();
  return !(r.refreshYear === y && r.refreshUsed >= 1);
}

function rgRefreshBoard(force, manual){
  var r = ensureRogue();
  if(!r) return [];
  var y = curYear();
  if(manual){
    if(!rgCanRefreshBoard(r)){
      toast('Bingo Book intel already refreshed this year (1/year)');
      return r.board;
    }
    r.refreshYear = y;
    r.refreshUsed = 1;
  }
  if(!force && r.boardYear === y && r.board.length >= 4) return r.board;
  r.boardYear = y;
  var list = [];
  var usedNames = {};

  // Pick up to 3 canon targets (era-aware via canonAlive, strictly excluding Shared World Ledger deaths)
  var canonPool = RG_CANON_TARGETS.filter(function(t){
    if(!uchihaEnemy(t.id,y))return false;
    if(S && S.canonId && t.id === S.canonId) return false;
    if(window.WLEDGER && window.WLEDGER.isDead(t.id)) return false;
    if(S && S.killed && S.killed[t.id] != null) return false;
    if(S && S.npc && S.npc[t.id] && S.npc[t.id].dead) return false;
    if(r.activeBounty && r.activeBounty.charId === t.id) return false;
    if(r.pendingTurnIn && r.pendingTurnIn.charId === t.id) return false;
    if(r.completedBounties.some(function(cb){ return cb && (cb.charId === t.id || cb.name === t.name); })) return false;
    if(typeof canonAlive === 'function' && !canonAlive(t.id, y)) return false;
    if(cloakOff(t.id) || t.id === 'char_sasori' && y < 58) return false; // nobody pays for somebody who's at home
    return true;
  });
  // Merge era-filtered targets from lazy-loaded rogue-content.json (49 canon portraits + pack targets)
  if(RG_PACKS.content && Array.isArray(RG_PACKS.content.bingoBook)){
    var packPool = RG_PACKS.content.bingoBook.filter(function(pt){
      if(!pt || !rgEraMatches(pt.timelines)) return false;
      var cid = (pt.portraitId && pt.portraitId.indexOf('char_') === 0) ? pt.portraitId : null;
      if(cid && S && S.canonId && cid === S.canonId) return false;
      if(window.WLEDGER && window.WLEDGER.isDead(cid || pt.name)) return false;
      if(cid && S && S.killed && S.killed[cid] != null) return false;
      if(cid && S && S.npc && S.npc[cid] && S.npc[cid].dead) return false;
      if(cid&&!uchihaEnemy(cid,y))return false;
      if(r.activeBounty && (r.activeBounty.packId === pt.id || (cid && r.activeBounty.charId === cid))) return false;
      if(r.pendingTurnIn && (r.pendingTurnIn.packId === pt.id || (cid && r.pendingTurnIn.charId === cid))) return false;
      if(r.completedBounties.some(function(cb){ return cb && (cb.packId === pt.id || (cid && cb.charId === cid) || cb.name === pt.name); })) return false;
      if(cid && typeof CHAR !== 'undefined' && CHAR && CHAR[cid] && typeof canonAlive === 'function' && !canonAlive(cid, y)) return false;
      return true;
    }).map(function(pt){
      var cid = (pt.portraitId && pt.portraitId.indexOf('char_') === 0) ? pt.portraitId : null;
      var tier = pt.tier === 'SS' ? 'S' : (pt.tier || 'B');
      return {
        id: cid || pt.id,
        packId: pt.id,
        charId: cid,
        portrait: pt.portrait || pt.portraitId || null,
        name: pt.name,
        title: pt.epithet || pt.faction || 'Missing-Nin',
        tier: tier,
        region: pt.region || 'rivers',
        village: 'village_' + String(pt.originVillage || 'none').toLowerCase(),
        payout: Math.min(350000, Math.max(8000, Math.round((pt.bountyRyo || 40000) * 0.35))),
        infamy: tier === 'S' ? 24 : tier === 'A' ? 16 : tier === 'B' ? 11 : 7,
        desc: pt.signatureStyle || pt.notes || 'Wanted missing-nin in the Bingo Book.'
      };
    });
    if(packPool.length) canonPool = packPool.concat(canonPool);
  }
  // Shuffle deterministically-ish with R()
  var shuffledCanon = canonPool.slice().sort(function(){ return R() - 0.5; });
  for(var i = 0; i < shuffledCanon.length && list.length < 3; i++){
    var ct = shuffledCanon[i];
    if(usedNames[ct.name]) continue;
    usedNames[ct.name] = 1;
    var rg = rgRegionById(ct.region);
    list.push({
      id: 'b_' + y + '_' + ct.id + '_' + i,
      packId: ct.packId || null,
      charId: ct.charId !== undefined ? ct.charId : ct.id,
      portrait: ct.portrait || null,
      name: ct.name,
      title: ct.title,
      tier: ct.tier,
      regionId: ct.region,
      regionName: rg ? rg[1] : 'Borderlands',
      originVillage: ct.village,
      payout: ct.payout,
      infamyGain: ct.infamy,
      desc: ct.desc,
      canon: true
    });
  }

  // Fill D, C, B, A generic contracts so all power levels have fun targets
  var regions = (typeof WR !== 'undefined' && WR.length) ? WR : [['rivers', 'Land of Rivers']];
  ['D', 'C', 'B', 'A'].forEach(function(tier, idx){
    if(list.length >= 6) return;
    var pool = (RG_GENERIC_POOL[tier] || RG_GENERIC_POOL.B).filter(function(cand){ return !(window.WLEDGER && window.WLEDGER.isDead(cand.name)); });
    if(!pool.length) return;
    var g = pickA(pool);
    if(usedNames[g.name]) return;
    usedNames[g.name] = 1;
    var reg = pickA(regions);
    var vil = pickA(RG_GREAT_VILLAGES);
    list.push({
      id: 'b_' + y + '_' + tier + '_' + idx,
      charId: null,
      name: g.name,
      title: g.title,
      tier: tier,
      regionId: reg[0],
      regionName: reg[1],
      originVillage: vil,
      payout: Math.round(g.payout * (0.9 + R() * 0.25)),
      infamyGain: g.infamy,
      desc: g.desc,
      canon: false
    });
  });

  // Sort by tier D -> S
  list.sort(function(a, b){ return RG_TIERS.indexOf(a.tier) - RG_TIERS.indexOf(b.tier); });
  r.board = list;
  return r.board;
}

function rgTakeBounty(bountyId){
  var r = ensureRogue();
  if(!r || !r.active){ toast('Go Rogue first to take Underground Exchange bounties'); return false; }
  if(rgBountiesLeft(r) <= 0){ toast('Yearly bounty limit reached (' + RG_MAX_BOUNTIES_PER_YEAR + '/year) — age up for new contracts'); return false; }
  if(r.activeBounty){ toast('Finish or abandon your active bounty first'); return false; }
  if(r.pendingTurnIn){ toast('Turn in your completed bounty at the Exchange Station first'); return false; }
  var b = r.board.filter(function(x){ return x.id === bountyId; })[0];
  if(!b){ toast('Bounty contract no longer available'); return false; }
  if(window.WLEDGER && window.WLEDGER.isDead(b.charId || b.name)){
    r.board = r.board.filter(function(x){ return x.id !== bountyId; });
    toast(b.name + ' is already dead');
    return false;
  }
  r.activeBounty = Object.assign({}, b, { acceptedYear: curYear() });
  r.board = r.board.filter(function(x){ return x.id !== bountyId; });
  rgAddLog('📕 Accepted Bingo Book contract: ' + b.name + ' (' + b.tier + '-Rank · ' + fmt(b.payout) + ' ryō) in ' + b.regionName + '.', 'info');
  save();
  return true;
}

function rgAbandonBounty(){
  var r = ensureRogue();
  if(!r || !r.activeBounty) return false;
  var nm = r.activeBounty.name;
  r.activeBounty = null;
  rgAddLog('📕 Abandoned bounty contract on ' + nm + '.', 'info');
  save();
  return true;
}

function rgHuntActiveBounty(){
  var r = ensureRogue();
  if(!r || !r.active || !r.activeBounty){ toast('No active bounty contract'); return false; }
  var b = r.activeBounty;
  var en = rgMakeEnemy(b.name, b.tier, { cid: b.charId, tough: b.tier === 'S' });
  rgStartFight({
    kind: 'mission',
    rank: b.tier,
    title: '📕 Bounty Hunt: ' + b.name,
    enemy: en,
    lethal: true,
    bb: true,
    noKS: true,
    deathChance: b.tier === 'S' ? 0.14 : b.tier === 'A' ? 0.09 : 0.04,
    deathCause: 'Slain while hunting ' + b.name,
    onEnd: function(res){
      var rr = ensureRogue();
      if(res === 'win'){
        rr.kills++;
        if(b.charId){
          S.killed = S.killed || {};
          S.killed[b.charId] = curYear();
          if(S.npc && S.npc[b.charId]) S.npc[b.charId].dead = 1;
        }
        rr.pendingTurnIn = Object.assign({}, b, { defeatedYear: curYear() });
        rr.activeBounty = null;
        if(window.WLEDGER){
          window.WLEDGER.recordDeath(b.charId || b.name, {
            name: b.name,
            year: curYear(),
            cause: 'Slain on Underground Bingo Book bounty',
            source: 'rogue_bounty',
            killer: 'player',
            village: b.originVillage,
            region: b.regionId,
            tier: b.tier
          });
        }
        rgAddLog('⚔️ You defeated Bingo Book target ' + b.name + ' in ' + b.regionName + '! Bring proof to the Underground Bounty Exchange Station to collect ' + fmt(b.payout) + ' ryō.', 'good');
      } else if(res === 'flee'){
        rgAddLog('🏃 You broke off the hunt against ' + b.name + '. The contract remains active.', 'info');
      } else {
        rgAddLog('🩸 ' + b.name + ' bested you in ' + b.regionName + '. Recover before hunting them again.', 'bad');
      }
      save();
    }
  });
  return true;
}

function rgTurnInBounty(){
  var r = ensureRogue();
  if(!r || !r.pendingTurnIn){ toast('No defeated bounty target to turn in'); return false; }
  var b = r.pendingTurnIn;
  var xp = { D: 35, C: 70, B: 130, A: 240, S: 420 }[b.tier] || 100;
  var bountySpike = Math.round(b.payout * 0.25);
  S.ryo += b.payout;
  gainXP(xp, 'Bingo Book bounty');
  r.infamy += b.infamyGain;
  r.bounty += bountySpike;
  if(b.originVillage && b.originVillage !== 'none' && b.originVillage !== 'village_none'){
    rgAddHunter(b.originVillage);
  }
  // Rare loot bonus on B+ bounties
  var lootMsg = '';
  if(RG_TIERS.indexOf(b.tier) >= 2 && typeof inv === 'function'){
    var bag = inv();
    if(bag){
      var bonusItem = b.tier === 'S' ? 'elixir' : 'herb';
      bag[bonusItem] = (bag[bonusItem] || 0) + 1;
      lootMsg = ' + 1 ' + (bonusItem === 'elixir' ? 'rare Chakra Elixir' : 'Medicinal Herb');
    }
  }
  var cy = curYear();
  if(r.bountiesYear !== cy){ r.bountiesYear = cy; r.bountiesUsed = 0; }
  r.bountiesUsed++;
  r.completedBounties.push({ id: b.id, charId: b.charId || null, name: b.name, tier: b.tier, payout: b.payout, year: cy });
  r.pendingTurnIn = null;
  rgSync(r);
  if(typeof bbDeed === 'function'){
    bbDeed('💰 Collected Underground Exchange bounty on ' + b.name + ' (' + b.tier + '-Rank)', b.originVillage, bountySpike);
  }
  if(window.WLEDGER){
    if(!window.WLEDGER.isDead(b.charId || b.name)) window.WLEDGER.recordDeath(b.charId || b.name, { name: b.name, year: curYear(), cause: 'Slain on Underground Bingo Book bounty', source: 'rogue_bounty', killer: 'player', village: b.originVillage, region: b.regionId, tier: b.tier });
    window.WLEDGER.recordEvent({
      type: 'bounty_collected',
      actor: 'player',
      target: b.charId || b.name,
      targetName: b.name,
      village: b.originVillage,
      region: b.regionId,
      summary: 'Collected ' + fmt(b.payout) + ' ryō bounty on ' + b.name + ' (' + b.tier + '-Rank)',
      meta: { tier: b.tier, payout: b.payout, bountySpike: bountySpike }
    });
  }
  rgAddLog('💰 Exchange Station Payout: Turned in ' + b.name + ' for ' + fmt(b.payout) + ' ryō, +' + xp + ' XP, +' + b.infamyGain + ' infamy' + lootMsg + '!', 'good');
  save();
  render();
  return true;
}

/* ---------- 3. ROGUE WAR INTERVENTION & "KILL EVERYONE" MASSACRE ---------- */
function rgListActiveWars(){
  var wars = [];
  var w = (typeof wdEnsure === 'function') ? wdEnsure() : null;
  if(w){
    (w.wars || []).forEach(function(x){
      Object.keys(x.fronts || {}).forEach(function(v){
        var fr = x.fronts[v];
        if(fr && !fr.done){
          wars.push({
            id: 'wd_' + x.id + '_' + v,
            kind: 'world',
            warObj: x,
            frontKey: v,
            sideA: x.side || 'village_konoha',
            sideB: v,
            label: vname(x.side || 'village_konoha') + ' vs ' + vname(v),
            strengthA: Math.round(fr.s || 50),
            strengthB: Math.round(100 - (fr.s || 50))
          });
        }
      });
    });
    (w.ai || []).forEach(function(x, idx){
      if(x && x.a && x.b){
        wars.push({
          id: 'ai_' + idx + '_' + x.a + '_' + x.b,
          kind: 'ai',
          aiObj: x,
          sideA: x.a,
          sideB: x.b,
          label: vname(x.a) + ' vs ' + vname(x.b),
          strengthA: Math.round(x.s || 50),
          strengthB: Math.round(100 - (x.s || 50))
        });
      }
    });
  }
  try{
    if(typeof wdCanonWar === 'function'){
      var cw = wdCanonWar();
      if(cw && cw.foes && cw.foes.length){
        wars.push({
          id: 'canon_' + curYear(),
          kind: 'canon',
          sideA: cw.a === 'village_none' ? 'village_konoha' : cw.a,
          sideB: cw.foes[0],
          label: (cw.n || 'Shinobi World War') + ' (' + vname(cw.a === 'village_none' ? 'village_konoha' : cw.a) + ' vs ' + vname(cw.foes[0]) + ')',
          strengthA: 55,
          strengthB: 55
        });
      }
    }
  }catch(e){}
  return wars;
}

function rgSparkBorderWar(vA, vB){
  var w = (typeof wdEnsure === 'function') ? wdEnsure() : null;
  if(!w) return null;
  var a = vA || pickA(RG_GREAT_VILLAGES);
  var others = RG_GREAT_VILLAGES.filter(function(x){ return x !== a; });
  var b = vB || pickA(others);
  w.ai = w.ai || [];
  var existing = w.ai.filter(function(x){ return (x.a === a && x.b === b) || (x.a === b && x.b === a); })[0];
  if(existing) return existing;
  var nw = { a: a, b: b, s: 50, start: curYear(), instigated: true };
  w.ai.push(nw);
  rgAddLog('🔥 Border Skirmish Erupts: Armed clashes broke out between ' + vname(a) + ' and ' + vname(b) + ' along the frontier!', 'bad');
  save();
  return nw;
}

function rgCheckWarQuota(){
  var r = ensureRogue();
  var y = curYear();
  if(r.warActsYear !== y){ r.warActsYear = y; r.warActsUsed = 0; }
  if(r.warActsUsed >= 2){ toast('You already intervened on 2 warfronts this year'); return false; }
  return true;
}

function rgApplyWarImpact(war, deltaA, shatterBoth){
  var w = (typeof wdEnsure === 'function') ? wdEnsure() : null;
  if(!war || !w) return;
  if(war.kind === 'world' && war.warObj && war.warObj.fronts && war.warObj.fronts[war.frontKey]){
    var fr = war.warObj.fronts[war.frontKey];
    if(shatterBoth){
      fr.s = clamp(Math.round((fr.s || 50) + ri(-18, 18)), 15, 85);
      if(fr.dep){
        ['genin', 'chunin', 'jonin', 'anbu'].forEach(function(k){
          if(fr.dep[k]) fr.dep[k] = Math.max(0, Math.floor(fr.dep[k] * 0.65));
        });
      }
      if(w.rel){
        w.rel[war.sideA] = clamp((w.rel[war.sideA] || 0) - 20, -100, 100);
        w.rel[war.sideB] = clamp((w.rel[war.sideB] || 0) - 20, -100, 100);
      }
    } else {
      fr.s = clamp((fr.s || 50) + deltaA, 5, 95);
    }
  } else if(war.kind === 'ai' && war.aiObj){
    if(shatterBoth){
      war.aiObj.shattered = (war.aiObj.shattered || 0) + 1;
      war.aiObj.s = 50;
      if(war.aiObj.shattered >= 2){
        w.ai = (w.ai || []).filter(function(q){ return q !== war.aiObj; });
        rgAddLog('💀 Both ' + vname(war.sideA) + ' and ' + vname(war.sideB) + ' pulled back in horror — your massacre shattered the warfront!', 'bad');
      }
    } else {
      war.aiObj.s = clamp((war.aiObj.s || 50) + deltaA, 5, 95);
    }
  }
}

function rgWarMercenary(warId, hireSide){
  var r = ensureRogue();
  if(!r || !r.active){ toast('Go Rogue first to take war mercenary contracts'); return false; }
  if(!rgCheckWarQuota()) return false;
  var war = rgListActiveWars().filter(function(x){ return x.id === warId; })[0];
  if(!war){ toast('Warfront is no longer active'); return false; }
  var foe = (hireSide === 'A') ? war.sideB : war.sideA;
  var ally = (hireSide === 'A') ? war.sideA : war.sideB;
  var rk = 'A';
  var pay = { C: 32000, B: 62000, A: 110000, S: 160000 }[rk] || 50000;
  var en = rgMakeEnemy(vname(foe) + ' Vanguard Captain', rk, { tough: rk === 'A' });
  r.warActsUsed++;
  rgStartFight({
    kind: 'war',
    rank: rk,
    title: '💰 Mercenary Contract (' + vname(ally) + ' vs ' + vname(foe) + ')',
    enemy: en,
    lethal: true,
    noKS: true,
    deathChance: 0.06,
    deathCause: 'Killed fighting as a mercenary against ' + vname(foe),
    onEnd: function(res){
      var rr = ensureRogue();
      if(res === 'win'){
        S.ryo += pay;
        rr.kills += ri(3, 8);
        rr.infamy += 10;
        rr.bounty += Math.round(pay * 0.45);
        rgAddHunter(foe);
        rgApplyWarImpact(war, hireSide === 'A' ? 14 : -14, false);
        rgSync(rr);
        if(typeof bbDeed === 'function') bbDeed('💰 Fought as a mercenary for ' + vname(ally) + ' against ' + vname(foe), foe, Math.round(pay * 0.45));
        rgAddLog('💰 Mercenary Victory: You broke ' + vname(foe) + '\'s line for ' + vname(ally) + ' and collected ' + fmt(pay) + ' ryō without swearing loyalty.', 'good');
      } else {
        rgAddLog('⚔️ You were forced off the ' + vname(foe) + ' front. No mercenary payout.', 'bad');
      }
      save();
    }
  });
  return true;
}

function rgWarSabotage(warId){
  var r = ensureRogue();
  if(!r || !r.active){ toast('Go Rogue first to raid war supply lines'); return false; }
  if(!rgCheckWarQuota()) return false;
  var war = rgListActiveWars().filter(function(x){ return x.id === warId; })[0];
  if(!war){ toast('Warfront is no longer active'); return false; }
  var targetVil = R() < 0.5 ? war.sideA : war.sideB;
  var rk = 'B';
  var loot = ri(38000, 82000);
  var en = rgMakeEnemy(vname(targetVil) + ' Supply Commander', rk);
  r.warActsUsed++;
  rgStartFight({
    kind: 'war',
    rank: rk,
    title: '🔥 Warfront Sabotage (' + vname(targetVil) + ')',
    enemy: en,
    lethal: true,
    noKS: true,
    deathChance: 0.05,
    deathCause: 'Cut down during a supply-line raid against ' + vname(targetVil),
    onEnd: function(res){
      var rr = ensureRogue();
      if(res === 'win'){
        S.ryo += loot;
        rr.kills += ri(2, 5);
        rr.infamy += 14;
        rr.bounty += 38000;
        rgAddHunter(targetVil);
        rgApplyWarImpact(war, targetVil === war.sideA ? -12 : 12, false);
        rgSync(rr);
        rgAddLog('🔥 Sabotage Success: You assassinated the ' + vname(targetVil) + ' supply commander and plundered ' + fmt(loot) + ' ryō in war materiel!', 'good');
      } else {
        rgAddLog('🔥 Your sabotage raid on ' + vname(targetVil) + ' was repelled.', 'bad');
      }
      save();
    }
  });
  return true;
}

function rgWarKillEveryone(warId){
  var r = ensureRogue();
  if(!r || !r.active){ toast('Go Rogue first to unleash a Third-Party Massacre'); return false; }
  if(!rgCheckWarQuota()) return false;
  var war = rgListActiveWars().filter(function(x){ return x.id === warId; })[0];
  if(!war){ toast('Warfront is no longer active'); return false; }
  r.warActsUsed++;
  var baseTier = 'B';
  var bossTier = 'S';

  function finishMassacre(wavesCleared){
    var rr = ensureRogue();
    var bodyCount = wavesCleared === 3 ? ri(28, 65) : wavesCleared === 2 ? ri(14, 30) : ri(6, 14);
    var loot = wavesCleared * ri(35000, 58000);
    var bountySpike = wavesCleared === 3 ? ri(140000, 260000) : ri(50000, 100000);
    var infamyGain = wavesCleared === 3 ? 38 : wavesCleared === 2 ? 20 : 10;
    S.ryo += loot;
    gainXP(wavesCleared * 110, 'Warfront Massacre');
    rr.kills += bodyCount;
    rr.infamy += infamyGain;
    rr.bounty += bountySpike;
    if(wavesCleared === 3) rr.warMassacres++;
    rgAddHunter(war.sideA);
    rgAddHunter(war.sideB);
    rgApplyWarImpact(war, 0, true);
    rgSync(rr);
    if(typeof bbDeed === 'function'){
      bbDeed('💀 "Kill Everyone" Massacre: Slaughtered both ' + vname(war.sideA) + ' and ' + vname(war.sideB) + ' forces (' + bodyCount + ' slain)', war.sideA, Math.round(bountySpike * 0.5));
      bbDeed('💀 "Kill Everyone" Massacre: Slaughtered both ' + vname(war.sideA) + ' and ' + vname(war.sideB) + ' forces (' + bodyCount + ' slain)', war.sideB, Math.round(bountySpike * 0.5));
    }
    if(window.WLEDGER){
      window.WLEDGER.recordEvent({
        type: 'war_massacre',
        actor: 'player',
        village: war.sideA,
        villages: [war.sideA, war.sideB],
        summary: 'War Massacre (' + war.label + '): ' + bodyCount + ' slain across ' + wavesCleared + ' wave(s)',
        meta: { warId: war.id, warLabel: war.label, wavesCleared: wavesCleared, bodyCount: bodyCount, loot: loot, bountySpike: bountySpike }
      });
    }
    rgAddLog(
      wavesCleared === 3
        ? ('💀 DEMON OF THE WARFRONT: You waded into the ' + war.label + ' battle and KILLED EVERYONE on both sides (' + bodyCount + ' shinobi felled across 3 waves)! Plundered ' + fmt(loot) + ' ryō. Bingo Book bounty skyrocketed +' + fmt(bountySpike) + ' ryō!')
        : ('💀 BLOODY RAMPAGE: You tore through ' + wavesCleared + ' wave(s) of both ' + vname(war.sideA) + ' and ' + vname(war.sideB) + ' forces (' + bodyCount + ' slain) before withdrawing with ' + fmt(loot) + ' ryō! Bounty +' + fmt(bountySpike) + ' ryō.'),
      wavesCleared === 3 ? 'good' : 'info'
    );
    save();
  }

  var wave3Spec = {
    kind: 'war',
    rank: bossTier,
    title: '💀 KILL EVERYONE (Wave 3/3): Joint Coalition Survivors',
    enemy: rgMakeEnemy('Joint ' + (VILLAGES[war.sideA] ? VILLAGES[war.sideA].s : 'Side A') + '-' + (VILLAGES[war.sideB] ? VILLAGES[war.sideB].s : 'Side B') + ' Kill Squad', bossTier, { tough: true, powerAdj: 4 }),
    lethal: true,
    noKS: true,
    deathChance: 0.12,
    deathCause: 'Overwhelmed during a third-party war massacre',
    onEnd: function(res3){
      if(res3 === 'win') finishMassacre(3);
      else finishMassacre(2);
    }
  };

  var wave2Spec = {
    kind: 'war',
    rank: baseTier,
    title: '💀 KILL EVERYONE (Wave 2/3): ' + vname(war.sideB) + ' Elites',
    enemy: rgMakeEnemy(vname(war.sideB) + ' Frontline Platoon', baseTier, { powerAdj: 0 }),
    lethal: true,
    noKS: true,
    deathChance: 0.08,
    deathCause: 'Slain by ' + vname(war.sideB) + ' elites during a war massacre',
    onEnd: function(res2){
      if(res2 === 'win'){
        modalQ.unshift({ combatSpec: wave3Spec });
      } else {
        finishMassacre(1);
      }
    }
  };

  var wave1Spec = {
    kind: 'war',
    rank: baseTier,
    title: '💀 KILL EVERYONE (Wave 1/3): ' + vname(war.sideA) + ' Vanguard',
    enemy: rgMakeEnemy(vname(war.sideA) + ' Vanguard Squad', baseTier, { powerAdj: -4 }),
    lethal: true,
    noKS: true,
    deathChance: 0.06,
    deathCause: 'Slain by ' + vname(war.sideA) + ' vanguard during a war massacre',
    onEnd: function(res1){
      if(res1 === 'win'){
        modalQ.unshift({ combatSpec: wave2Spec });
      } else {
        rgAddLog('💀 You charged into the ' + war.label + ' battlefield, but the opening vanguard drove you back.', 'bad');
        save();
      }
    }
  };

  rgStartFight(wave1Spec);
  return true;
}

/* ---------- 4. TERRITORY PROTECTION (ROGUE WARLORD SYSTEM) ---------- */
function rgBaseTribute(rid){
  var pr = rgPackRegion(rid);
  if(pr && pr.protectionTribute && pr.protectionTribute.ryoPerYear){
    return clamp(Math.round(pr.protectionTribute.ryoPerYear), 14000, 32000);
  }
  var owner = rgRegionOwner(rid);
  if(owner === 'none') return 14000;
  if(RG_GREAT_VILLAGES.indexOf(owner) >= 0) return 26000;
  return 18000;
}

function rgCalcUpkeep(t){
  if(!t) return 0;
  var g = t.garrison || 1;
  return Math.round(g * 2800 + Math.max(0, g - 1) * 1200);
}

function rgCalcTribute(t){
  if(!t) return 0;
  var base = t.baseTribute || rgBaseTribute(t.id);
  var stabMult = 0.5 + (clamp(t.stability || 50, 0, 100) / 100) * 0.7;
  var garMult = 1 + ((t.garrison || 1) - 1) * 0.25;
  return Math.max(0, Math.round(base * stabMult * garMult) - rgCalcUpkeep(t));
}

function rgClaimTerritory(regionId, mode){
  var r = ensureRogue();
  if(!r || !r.active){ toast('Go Rogue first to claim territory under your protection'); return false; }
  var reg = rgRegionById(regionId);
  if(!reg){ toast('Unknown World Map region'); return false; }
  if(r.territories[regionId]){ toast(reg[1] + ' is already under your protection'); return false; }
  if(Object.keys(r.territories).length >= RG_MAX_TERRITORIES){ toast('Maximum ' + RG_MAX_TERRITORIES + ' protected territories reached — release one first'); return false; }
  var owner = rgRegionOwner(regionId);
  var isIndep = (owner === 'none');

  function finalizeClaim(methodLabel){
    var rr = ensureRogue();
    var baseTrib = rgBaseTribute(regionId);
    var t = {
      id: regionId,
      name: reg[1],
      land: reg[2],
      prevOwner: owner,
      claimedYear: curYear(),
      stability: methodLabel === 'intimidate' ? 70 : 62,
      baseTribute: baseTrib,
      tribute: 0,
      garrison: 1,
      threat: isIndep ? pickA(RG_GREAT_VILLAGES) : owner,
      underAttack: null,
      lastTributeYear: curYear()
    };
    t.tribute = rgCalcTribute(t);
    rr.territories[regionId] = t;
    rr.infamy += isIndep ? 14 : 26;
    rr.bounty += isIndep ? 28000 : 75000;
    if(!isIndep) rgAddHunter(owner);
    rgSync(rr);
    if(typeof bbDeed === 'function' && !isIndep){
      bbDeed('🏰 Seized ' + reg[1] + ' under rogue protection', owner, 75000);
    }
    if(window.WLEDGER){
      window.WLEDGER.recordEvent({
        type: 'territory_claim',
        actor: 'player',
        village: isIndep ? '' : owner,
        region: regionId,
        summary: 'Claimed ' + reg[1] + ' (' + reg[2] + ') under rogue protection',
        meta: { regionName: reg[1], land: reg[2], prevOwner: owner, method: methodLabel, tribute: t.tribute }
      });
    }
    rgAddLog('🏰 TERRITORY CLAIMED: ' + reg[1] + ' (' + reg[2] + ') is now under your protection! Yearly tribute: ' + fmt(t.tribute) + ' ryō. Title: ' + rgWarlordTitle(rr) + '.', 'good');
    save();
    render();
  }

  if(mode === 'intimidate'){
    if(!isIndep){ toast('Only independent borderlands can be intimidated bloodlessly'); return false; }
    var rkOk = ['B', 'A', 'S', 'SS'].indexOf(r.rank) >= 0;
    if(!rkOk){ toast('Need B-Rank Missing-Nin or higher to intimidate borderlands'); return false; }
    finalizeClaim('intimidate');
    return true;
  }

  // Combat takeover
  var tier = isIndep ? 'C' : 'B';
  var foeName = isIndep ? (reg[1] + ' Bandit Warlord') : (vname(owner) + ' Garrison Captain (' + reg[1] + ')');
  rgStartFight({
    kind: 'mission',
    rank: tier,
    title: '🏰 Claim Territory: ' + reg[1],
    enemy: rgMakeEnemy(foeName, tier, { tough: !isIndep }),
    lethal: true,
    noKS: true,
    deathChance: isIndep ? 0.04 : 0.08,
    deathCause: 'Slain trying to seize ' + reg[1],
    onEnd: function(res){
      if(res === 'win'){
        ensureRogue().kills += ri(2, 6);
        finalizeClaim('fight');
      } else {
        rgAddLog('🏰 Your attempt to seize ' + reg[1] + ' failed — the local defenders held.', 'bad');
        save();
      }
    }
  });
  return true;
}

function rgUpgradeTerritory(regionId){
  var r = ensureRogue();
  if(!r || !r.territories[regionId]) return false;
  var t = r.territories[regionId];
  if(t.garrison >= 5){ toast('Garrison is already at maximum level (Lv 5)'); return false; }
  var cost = t.garrison * 18000;
  if(S.ryo < cost){ toast('Need ' + fmt(cost) + ' ryō to upgrade garrison'); return false; }
  S.ryo -= cost;
  t.garrison++;
  t.stability = clamp((t.stability || 60) + 12, 0, 100);
  t.tribute = rgCalcTribute(t);
  rgAddLog('🛡️ Upgraded ' + t.name + ' garrison to Lv ' + t.garrison + ' (' + fmt(cost) + ' ryō). Stability ' + t.stability + '%, yearly tribute ' + fmt(t.tribute) + ' ryō.', 'good');
  save();
  render();
  return true;
}

function rgCollectAllTribute(silent){
  var r = ensureRogue();
  if(!r || !r.active) return 0;
  var y = curYear();
  var total = 0, count = 0;
  Object.keys(r.territories).forEach(function(rid){
    var t = r.territories[rid];
    if(!t || t.underAttack || t.lastTributeYear === y) return;
    t.tribute = rgCalcTribute(t);
    total += t.tribute;
    t.lastTributeYear = y;
    t.stability = clamp((t.stability || 60) + 3, 0, 100);
    count++;
  });
  if(total > 0){
    S.ryo += total;
    if(!silent) rgAddLog('💰 Territory Tribute: Collected ' + fmt(total) + ' ryō from ' + count + ' protected ' + (count === 1 ? 'region' : 'regions') + '.', 'good');
    save();
  }
  return total;
}

function rgTriggerTerritoryRaid(regionId){
  var r = ensureRogue();
  if(!r || !r.active) return null;
  var ids = Object.keys(r.territories);
  if(!ids.length) return null;
  var rid = (regionId && r.territories[regionId]) ? regionId : pickA(ids);
  var t = r.territories[rid];
  if(!t || t.underAttack) return null;
  var pr = rgPackRegion(rid);
  var prRaid = (pr && Array.isArray(pr.raids) && pr.raids.length) ? pickA(pr.raids) : null;
  var prCoal = (pr && pr.reclamationCoalition && pr.reclamationCoalition.name) ? pr.reclamationCoalition.name : null;
  var attacker = (t.threat && t.threat !== 'none') ? (prCoal || (vname(t.threat) + ' Reclamation Squad')) : (prRaid ? prRaid.name : 'Rival Rogue Syndicate');
  var tier = t.garrison >= 4 || r.rank === 'S' || r.rank === 'SS' ? 'A' : 'B';
  t.underAttack = {
    attacker: attacker,
    village: t.threat || null,
    tier: tier,
    year: curYear()
  };
  r.lastRaidYear = curYear();
  rgAddLog('🚨 RAID ALERT: ' + attacker + ' is attacking your protected territory of ' + t.name + '! Defend it from the Rogue Hub or World Map.', 'bad');
  save();
  return t.underAttack;
}

function rgDefendTerritory(regionId, mode){
  var r = ensureRogue();
  if(!r || !r.territories[regionId]) return false;
  var t = r.territories[regionId];
  var raid = t.underAttack;

  if(mode === 'abandon'){
    delete r.territories[regionId];
    if(raid){
      rgAddLog('🏳️ You abandoned ' + t.name + ' to ' + raid.attacker + '.', 'bad');
    } else {
      rgAddLog('🏳️ You released ' + t.name + ' from your protection.', 'info');
    }
    save();
    render();
    return true;
  }

  if(!raid){ toast(t.name + ' is not currently under attack'); return false; }

  if(mode === 'garrison'){
    var winChance = clamp(0.28 + (t.garrison || 1) * 0.14 + (t.stability || 50) * 0.002, 0.25, 0.92);
    if(R() < winChance){
      t.underAttack = null;
      t.stability = clamp((t.stability || 60) + 5, 0, 100);
      t.tribute = rgCalcTribute(t);
      rgAddLog('🛡️ Your Lv ' + t.garrison + ' garrison in ' + t.name + ' repelled ' + raid.attacker + '!', 'good');
    } else {
      t.stability = (t.stability || 60) - 35;
      t.underAttack = null;
      if(t.stability <= 10){
        delete r.territories[regionId];
        rgAddLog('💥 Your garrison in ' + t.name + ' collapsed! ' + raid.attacker + ' reclaimed the territory.', 'bad');
      } else {
        t.tribute = rgCalcTribute(t);
        rgAddLog('⚠️ Your garrison barely survived the raid on ' + t.name + ', but stability fell to ' + t.stability + '%.', 'bad');
      }
    }
    save();
    render();
    return true;
  }

  // Personal combat defense
  rgStartFight({
    kind: 'mission',
    rank: raid.tier || 'B',
    title: '⚔️ Defend ' + t.name + ' vs ' + raid.attacker,
    enemy: rgMakeEnemy(raid.attacker, raid.tier || 'B', { tough: raid.tier === 'A' }),
    lethal: true,
    noKS: true,
    deathChance: 0.07,
    deathCause: 'Killed defending ' + t.name,
    onEnd: function(res){
      var rr = ensureRogue();
      var tt = rr.territories[regionId];
      if(!tt) return;
      if(res === 'win'){
        var loot = ri(18000, 42000);
        S.ryo += loot;
        tt.underAttack = null;
        tt.stability = clamp((tt.stability || 60) + 15, 0, 100);
        tt.tribute = rgCalcTribute(tt);
        rr.kills += ri(2, 5);
        rr.infamy += 12;
        rr.bounty += 30000;
        rgSync(rr);
        rgAddLog('⚔️ TERRITORY DEFENDED: You crushed ' + raid.attacker + ' in ' + tt.name + '! Loot +' + fmt(loot) + ' ryō, stability ' + tt.stability + '%.', 'good');
      } else {
        delete rr.territories[regionId];
        rgAddLog('💥 You were driven out of ' + tt.name + ' by ' + raid.attacker + '. The territory is lost.', 'bad');
      }
      save();
    }
  });
  return true;
}

/* ---------- 5. HUNTER-NIN / ANBU PURSUIT ---------- */
function rgTriggerHunterPursuit(force){
  var r = ensureRogue();
  if(!r || !r.active || !S.alive) return null;
  var y = curYear();
  if(!force){
    if(r.bounty < 15000) return null;
    if(y - r.lastHunterYear < 2) return null;
    if(R() > clamp(0.16 + r.bounty / 1200000, 0.16, 0.45)) return null;
  }
  var _wlVens = window.WLEDGER ? window.WLEDGER.getVendettas(true) : [];
  var _venVils = _wlVens.map(function(v){ var c = typeof CHAR !== 'undefined' && CHAR && CHAR[v.charId]; return c && c.village && c.village !== 'village_none' ? c.village : ''; }).filter(Boolean);
  var _rawPool = r.huntedBy.length ? r.huntedBy : (_venVils.length ? _venVils : []);
  var activeHunters = _rawPool.filter(function(v){ return v && v !== 'none' && v !== 'village_none' && !(r.pacts[v] && r.pacts[v].expiresYear >= y); });
  if(!activeHunters.length) return null;
  var hunterVil = pickA(activeHunters);
  if(window.WLEDGER){
    window.WLEDGER.recordEvent({
      type: 'hunter_retaliation',
      actor: hunterVil,
      target: 'player',
      village: hunterVil,
      summary: vname(hunterVil) + ' dispatched Hunter-Nin / ANBU kill-squad',
      meta: { bounty: r.bounty, activeVendettas: _wlVens.length }
    });
  }
  var tierMap = { D: 'C', C: 'C', B: 'B', A: 'A', S: 'S', SS: 'S' };
  var tier = tierMap[r.rank] || 'B';
  var squadName = (r.rank === 'S' || r.rank === 'SS')
    ? (vname(hunterVil) + ' ANBU Kill Squad')
    : (vname(hunterVil) + ' Hunter-Nin Squad');
  var bribeCost = Math.max(5000, Math.round(r.bounty * 0.15));
  r.lastHunterYear = y;

  var modalSpec = {
    title: '🎭 ' + squadName,
    tag: r.rank + '-Rank Missing-Nin · Bounty ' + fmt(r.bounty) + ' ryō',
    text: 'Masked ' + squadName + ' agents drop from the treeline, blades drawn. Your crossed headband is worth ' + fmt(r.bounty) + ' ryō in ' + vname(hunterVil) + '.',
    choices: [
      {
        text: '⚔️ Fight the ' + squadName,
        fn: function(){
          rgStartFight({
            kind: 'mission',
            rank: tier,
            title: '🎭 Ambush: ' + squadName,
            enemy: rgMakeEnemy(squadName, tier, { tough: r.rank === 'SS', powerAdj: r.rank === 'SS' ? -4 : (tier === 'S' ? -6 : 0), dmgBonus: r.rank === 'SS' ? -0.46 : (tier === 'S' ? -0.48 : undefined) }),
            lethal: true,
            noKS: true,
            deathChance: tier === 'S' ? 0.12 : 0.06,
            deathCause: 'Hunted down by ' + squadName,
            onEnd: function(res){
              var rr = ensureRogue();
              if(res === 'win'){
                var loot = ri(12000, 32000) * (tier === 'S' ? 3 : tier === 'A' ? 2 : 1);
                var tierBaseGain = { D: 8000, C: 12000, B: 22000, A: 40000, S: 65000 }[tier] || 20000;
                var bGain = Math.max(5000, Math.round(tierBaseGain / (1 + rr.bounty / 1500000)));
                S.ryo += loot;
                rr.kills += ri(2, 4);
                rr.infamy += 10;
                rr.bounty = Math.min(RG_MAX_BOUNTY, rr.bounty + bGain);
                rgSync(rr);
                rgAddLog('🎭 You annihilated the ' + squadName + '! Looted ' + fmt(loot) + ' ryō and your bounty jumped +' + fmt(bGain) + ' ryō.', 'good');
              } else if(res === 'flee'){
                rgAddLog('🏃 You slipped past the ' + squadName + ' into the shadows.', 'info');
              } else {
                rgAddLog('🩸 The ' + squadName + ' left you bleeding, though you escaped with your life.', 'bad');
              }
              save();
            }
          });
        }
      },
      {
        text: '💰 Bribe / Pay Off (' + fmt(bribeCost) + ' ryō)',
        fn: function(){
          if(S.ryo < bribeCost){
            toast('Not enough ryō — forced to flee!');
            S.health = clamp(S.health - ri(6, 14), 1, 100);
            rgAddLog('🎭 You lacked the ' + fmt(bribeCost) + ' ryō to bribe the hunters and escaped bruised.', 'bad');
            return;
          }
          S.ryo -= bribeCost;
          rgAddLog('💰 You slipped ' + fmt(bribeCost) + ' ryō to an informant within the ' + squadName + '. They reported the trail cold.', 'info');
        }
      },
      {
        text: '🏃 Evade & Vanish',
        fn: function(){
          var chance = clamp(0.45 + ((S.stats.speed || 30) + (S.stats.perception || 30)) / 300, 0.45, 0.88);
          if(R() < chance){
            rgAddLog('🏃 You erased your tracks and vanished before the ' + squadName + ' could close the net.', 'info');
          } else {
            S.health = clamp(S.health - ri(8, 16), 1, 100);
            rgAddLog('🩸 The ' + squadName + ' grazed you with a poisoned senbon before you broke line of sight.', 'bad');
          }
        }
      }
    ]
  };
  queueModal(modalSpec);
  return modalSpec;
}

/* ---------- YEARLY TICK ---------- */
function rgYearTick(){
  if(!S || !S.alive) return;
  var r = ensureRogue();
  if(!r) return;
  var y = curYear();
  // Expire mercenary pacts
  Object.keys(r.pacts).forEach(function(v){
    if(r.pacts[v] && r.pacts[v].expiresYear < y) delete r.pacts[v];
  });
  if(!r.active) return;

  // Refresh Bingo Book board yearly
  rgRefreshBoard(false);

  // Collect yearly territory tribute cleanly
  rgCollectAllTribute(false);

  // Territory reclamation raid chance (max 1 per 2 years)
  var tIds = Object.keys(r.territories);
  if(tIds.length && y - r.lastRaidYear >= 2 && R() < clamp(0.18 + tIds.length * 0.06, 0.18, 0.45)){
    rgTriggerTerritoryRaid();
  }

  // Hunter-Nin pursuit check
  rgTriggerHunterPursuit(false);
}

/* ---------- 6. MOBILE-FIRST ROGUE / BINGO BOOK HUB UI ---------- */
function rgOpen(tabName){
  rgEnsurePacks();
  if(!S) return;
  rgInjectCSS();
  var r = ensureRogue();
  if(tabName) RG_VIEW.tab = tabName;
  if(r.active) rgRefreshBoard(false);
  modalOn = true;
  rgDraw();
}

function rgStatusHTML(r){
  var rk = rgRankInfo(r.rank);
  var wt = rgWarlordTitle(r);
  var vilE = (VILLAGES[r.originVillage || S.village] || {}).e || '忍';
  var h = '<div class="rg-banner"><div class="rg-row">' +
    '<div class="rg-hb' + (r.active ? ' slashed' : '') + '">' + vilE + '</div>' +
    '<div class="grow"><b>' + (r.active ? esc(rk.label) : 'Loyal Shinobi') + '</b>' +
    '<div class="muted" style="font-size:12px">' + (r.active ? ('Title: <b style="color:var(--gold)">' + esc(wt) + '</b> · Since Yr ' + r.sinceYear) : ('Village: ' + esc(vname(S.village)))) + '</div></div></div>' +
    '<div style="margin-top:8px">' +
    '<span class="rg-pill bad">💰 Bounty: ' + fmt(r.bounty) + ' ryō</span>' +
    '<span class="rg-pill gold">🔥 Infamy: ' + r.infamy + '</span>' +
    '<span class="rg-pill">☠️ Rogue Kills: ' + r.kills + '</span>' +
    '<span class="rg-pill ok">🏰 Territories: ' + Object.keys(r.territories).length + '</span>' +
    '</div></div>';

  if(!r.active){
    var chk = rgCanGoRogue();
    h += '<div class="card"><b>🩸 Cut Your Headband (Go Rogue)</b>' +
      '<div class="muted" style="margin:4px 0 8px">Defect from ' + esc(vname(S.village)) + ' to become a Missing-Nin. Unlocks Underground Bingo Book Bounties, War Intervention (including "Kill Everyone" massacres), and World Map Territory Protection. Hunter-Nin will pursue you.</div>' +
      '<button class="btn pri" data-rg="go_rogue"' + (chk.ok ? '' : ' disabled') + '><div class="grow">🩸 Go Rogue — Slash Headband<small>' + esc(chk.ok ? 'Leave your village & enter the underworld' : chk.why) + '</small></div></button>' +
      (chk.ok ? '<button class="btn" data-rg="treason" style="margin-top:6px"><div class="grow">🔥 Raid Village Vault & Defect<small>Forced Rogue · steal 25k–55k ryō & spike starting bounty</small></div></button>' : '') +
      '</div>';
  } else {
    h += '<div class="card"><b>🎭 Pursuing Villages (Hunted By)</b>';
    if(r.huntedBy.length){
      h += '<div style="margin:5px 0">' + r.huntedBy.map(function(v){
        var cost = Math.max(15000, Math.round(r.bounty * 0.12));
        return '<div class="rg-row" style="padding:4px 0;border-bottom:1px solid var(--border)"><div class="grow"><b>' + esc(vname(v)) + '</b><div class="muted" style="font-size:11px">Hunter-Nin active</div></div>' +
          '<button class="rg-btn-sm gold" data-rg="pact|' + esc(v) + '"' + (S.ryo >= cost ? '' : ' disabled') + '>Pact (' + fmt(cost) + ')</button></div>';
      }).join('') + '</div>';
    } else {
      h += '<div class="muted" style="margin-top:4px">No Great Village is actively hunting you right now.</div>';
    }
    h += '</div>';

    var amnestyCost = Math.min(250000, Math.max(40000, Math.round(r.bounty * 0.25)));
    var canAmnesty = r.amnestyCount < RG_MAX_AMNESTY_PER_LIFE && S.ryo >= amnestyCost;
    var homeV = r.originVillage || 'village_konoha';
    h += '<div class="card"><b>🕊️ Kage Amnesty / Redemption</b>' +
      '<div class="muted" style="margin:4px 0 8px">' + (r.amnestyCount >= RG_MAX_AMNESTY_PER_LIFE ? 'You have already used your once-in-a-lifetime Kage Amnesty.' : ('Petition ' + esc(vname(homeV)) + ' for a pardon. Requires ' + fmt(amnestyCost) + ' ryō in reparations (once per life; clears bounty & rogue territories).')) + '</div>' +
      '<button class="rg-btn-sm ok" style="width:100%" data-rg="amnesty|' + esc(homeV) + '"' + (canAmnesty ? '' : ' disabled') + '>🕊️ Seek Kage Amnesty (' + esc(vname(homeV)) + ')</button></div>';
  }
  return h;
}

function rgBountiesHTML(r){
  var h = '';
  if(!r.active){
    h += '<div class="card muted">Go Rogue in the <b>Status</b> tab to accept contracts at the Underground Bounty Exchange Station. Preview of current targets below:</div>';
  }
  if(r.pendingTurnIn){
    var p = r.pendingTurnIn;
    h += '<div class="rg-banner"><b>💰 Exchange Station: Ready to Collect!</b>' +
      '<div class="muted" style="margin:4px 0 8px">Target <b>' + esc(p.name) + '</b> (' + p.tier + '-Rank) defeated. Turn in proof for <b>' + fmt(p.payout) + ' ryō</b> + XP + loot!</div>' +
      '<button class="rg-btn-sm gold" style="width:100%" data-rg="turnin">💰 Collect ' + fmt(p.payout) + ' ryō at Exchange Station</button></div>';
  }
  if(r.activeBounty){
    var a = r.activeBounty;
    h += '<div class="rg-banner"><div class="rg-row">' + rgPortraitHTML(a.charId || a.name, '🎯') +
      '<div class="grow"><b>Active Contract: ' + esc(a.name) + '</b> <span class="rk ' + a.tier + '">' + a.tier + '</span>' +
      '<div class="muted" style="font-size:12px">' + esc(a.title) + ' · ' + esc(a.regionName) + ' · <b>' + fmt(a.payout) + ' ryō</b></div></div></div>' +
      '<div class="rg-grid2"><button class="rg-btn-sm pri" data-rg="hunt">⚔️ Track & Fight</button><button class="rg-btn-sm" data-rg="abandon">✕ Abandon</button></div></div>';
  }
  var board = r.board.length ? r.board : rgRefreshBoard(true);
  var bLeft = rgBountiesLeft(r);
  var canRef = rgCanRefreshBoard(r);
  h += '<div class="rg-row" style="margin-bottom:6px"><div class="grow"><b>📕 Bingo Book Board (' + board.length + ')</b>' +
    (r.active ? '<div class="muted" style="font-size:11px">Contracts left this year: <b>' + bLeft + '/' + RG_MAX_BOUNTIES_PER_YEAR + '</b></div>' : '') + '</div>' +
    (r.active ? '<button class="rg-btn-sm" data-rg="refresh_board"' + (canRef ? '' : ' disabled') + '>🔄 Refresh</button>' : '') + '</div>';
  board.forEach(function(b){
    var canTake = r.active && bLeft > 0 && !r.activeBounty && !r.pendingTurnIn;
    h += '<div class="card"><div class="rg-row">' + rgPortraitHTML(b.portrait || b.charId || b.name || b.name, '🥷') +
      '<div class="grow"><b>' + esc(b.name) + '</b> <span class="rk ' + b.tier + '">' + b.tier + '</span>' +
      '<div class="muted" style="font-size:11.5px">' + esc(b.title) + ' · 📍 ' + esc(b.regionName) + '</div>' +
      '<div style="font-size:12px;margin-top:2px;color:var(--gold)">💰 ' + fmt(b.payout) + ' ryō · 🔥 +' + b.infamyGain + ' infamy</div></div>' +
      '<button class="rg-btn-sm pri" data-rg="take|' + esc(b.id) + '"' + (canTake ? '' : ' disabled') + '>Take</button></div>' +
      '<div class="muted" style="font-size:11.5px;margin-top:5px">' + esc(b.desc) + '</div></div>';
  });
  if(r.completedBounties.length){
    h += '<div class="muted" style="font-size:11.5px;margin-top:6px">Completed contracts: <b>' + r.completedBounties.length + '</b></div>';
  }
  // Underground Exchange Station & Black Market (from rogue-content.json)
  if(RG_PACKS.content && RG_PACKS.content.undergroundExchange){
    var ue = RG_PACKS.content.undergroundExchange;
    if(Array.isArray(ue.stations) && ue.stations.length){
      var st = ue.stations[(curYear() || 0) % ue.stations.length];
      h += '<div class="card"><div style="font-size:12px"><b>🏦 ' + esc(st.name) + '</b> <span class="rg-pill">Cut ' + (st.cutPct || 15) + '%</span></div>' +
        '<div class="muted" style="font-size:11px;margin-top:2px">' + esc(st.brokerName) + ' (' + esc(st.brokerTitle) + ') — ' + esc((st.dialogue && st.dialogue.arrival) || st.atmosphere || '') + '</div></div>';
    }
    if(Array.isArray(ue.blackMarketRewards) && ue.blackMarketRewards.length){
      var bmItems = ue.blackMarketRewards.filter(function(it){ return r.blackMarketBought.indexOf(it.id) < 0; }).slice(0, 4);
      if(bmItems.length){
        h += '<div class="muted" style="font-size:11.5px;margin:8px 0 4px"><b>🕳️ Underground Black Market</b></div>';
        bmItems.forEach(function(it){
          var canBuy = r.active && (S.ryo || 0) >= it.costRyo && (r.infamy || 0) >= (it.minInfamy || 0);
          h += '<div class="card"><div class="rg-row"><div class="grow"><b>' + esc(it.name) + '</b> <span class="rg-pill gold">' + fmt(it.costRyo) + ' ryō</span>' +
            '<div class="muted" style="font-size:11px">' + esc(it.effect || it.flavor || '') + ' · Min Infamy ' + (it.minInfamy || 0) + '</div></div>' +
            '<button class="rg-btn-sm gold" data-rg="bmbuy|' + esc(it.id) + '"' + (canBuy ? '' : ' disabled') + '>Buy</button></div></div>';
        });
      }
    }
  }
  return h;
}

function rgWarsHTML(r){
  var wars = rgListActiveWars();
  var y = curYear();
  var used = (r.warActsYear === y) ? r.warActsUsed : 0;
  var h = '<div class="card muted" style="font-size:12px">Intervene in active shinobi wars as a paid mercenary, a saboteur, or wade in and <b>KILL EVERYONE</b> on both sides (3-wave massacre). Actions left this year: <b>' + Math.max(0, 2 - used) + '/2</b>.</div>';
  if(!wars.length){
    h += '<div class="card"><b>🕊️ Quiet Borders</b><div class="muted" style="margin:4px 0 8px">No major wars are raging right now. As a rogue, you can provoke a border skirmish between two Great Nations and profit from the chaos.</div>' +
      '<button class="rg-btn-sm pri" style="width:100%" data-rg="spark_war"' + (r.active ? '' : ' disabled') + '>🔥 Instigate Border Skirmish</button></div>';
    return h;
  }
  wars.forEach(function(w){
    var dis = (!r.active || used >= 2) ? ' disabled' : '';
    var sA = (VILLAGES[w.sideA] || {}).s || w.sideA;
    var sB = (VILLAGES[w.sideB] || {}).s || w.sideB;
    h += '<div class="card"><b>⚔️ ' + esc(w.label) + '</b>' +
      '<div class="muted" style="font-size:11.5px;margin:3px 0 7px">Front balance: ' + esc(sA) + ' ' + w.strengthA + '% · ' + esc(sB) + ' ' + w.strengthB + '%</div>' +
      '<div class="rg-grid2">' +
      '<button class="rg-btn-sm gold" data-rg="wmercA|' + esc(w.id) + '"' + dis + '>💰 Fight for ' + esc(sA) + '</button>' +
      '<button class="rg-btn-sm gold" data-rg="wmercB|' + esc(w.id) + '"' + dis + '>💰 Fight for ' + esc(sB) + '</button>' +
      '</div>' +
      '<div class="rg-grid2" style="margin-top:6px">' +
      '<button class="rg-btn-sm" data-rg="wsab|' + esc(w.id) + '"' + dis + '>🔥 Sabotage Raid</button>' +
      '<button class="rg-btn-sm rg-killall" data-rg="wkill|' + esc(w.id) + '"' + dis + '>💀 KILL EVERYONE</button>' +
      '</div></div>';
  });
  return h;
}

function rgTerritoriesHTML(r){
  var ids = Object.keys(r.territories);
  var totalTrib = 0;
  ids.forEach(function(id){ totalTrib += rgCalcTribute(r.territories[id]); });
  var h = '<div class="rg-banner"><b>🏰 ' + esc(rgWarlordTitle(r)) + '</b>' +
    '<div class="muted" style="font-size:12px;margin-top:2px">Protected regions: <b>' + ids.length + '/' + RG_MAX_TERRITORIES + '</b> · Net yearly tribute: <b style="color:var(--gold)">' + fmt(totalTrib) + ' ryō/yr</b> (after garrison upkeep)</div></div>';

  if(ids.length){
    ids.forEach(function(id){
      var t = r.territories[id];
      var upgCost = t.garrison * 18000;
      h += '<div class="card"><div class="rg-row"><div class="grow"><b>🏰 ' + esc(t.name) + '</b> <span class="rg-pill ok">Garrison Lv ' + t.garrison + '</span>' +
        '<div class="muted" style="font-size:11.5px">Stability ' + t.stability + '% · Tribute ' + fmt(rgCalcTribute(t)) + ' ryō/yr' + (t.threat ? ' · Threat: ' + esc(vname(t.threat)) : '') + '</div></div></div>';
      if(t.underAttack){
        h += '<div style="margin-top:6px;padding:7px;border-radius:8px;background:rgba(255,77,106,.15);border:1px solid #ff4d6a;font-size:12px"><b>🚨 UNDER ATTACK:</b> ' + esc(t.underAttack.attacker) +
          '<div class="rg-grid2"><button class="rg-btn-sm pri" data-rg="tdef|' + esc(id) + '">⚔️ Defend</button><button class="rg-btn-sm" data-rg="tgar|' + esc(id) + '">🛡️ Garrison</button></div></div>';
      } else {
        h += '<div class="rg-grid2"><button class="rg-btn-sm gold" data-rg="tupg|' + esc(id) + '"' + (t.garrison < 5 && S.ryo >= upgCost ? '' : ' disabled') + '>🛡️ Upgrade (' + (t.garrison >= 5 ? 'MAX' : fmt(upgCost)) + ')</button>' +
          '<button class="rg-btn-sm" data-rg="tabd|' + esc(id) + '">🏳️ Release</button></div>';
      }
      h += '</div>';
    });
  } else {
    h += '<div class="card muted" style="font-size:12px">You do not protect any World Map regions yet. Seize independent borderlands or Great Nation frontiers below (or tap any region on the World Map!).</div>';
  }

  // Claimable regions list
  var claimable = (typeof WR !== 'undefined' ? WR : []).filter(function(reg){ return !r.territories[reg[0]]; }).slice(0, 8);
  h += '<b style="display:block;margin:10px 0 6px">🗺️ Claim World Map Territory</b>';
  claimable.forEach(function(reg){
    var owner = rgRegionOwner(reg[0]);
    var isIndep = owner === 'none';
    var canIntim = r.active && isIndep && ['B', 'A', 'S', 'SS'].indexOf(r.rank) >= 0;
    h += '<div class="card"><div class="rg-row"><div class="grow"><b>' + esc(reg[1]) + '</b> <span class="rg-pill">' + esc(reg[2]) + '</span>' +
      '<div class="muted" style="font-size:11.5px">' + (isIndep ? 'Independent borderland' : 'Held by ' + esc(vname(owner))) + ' · ~' + fmt(rgBaseTribute(reg[0])) + ' ryō/yr</div></div></div>' +
      '<div class="rg-grid2"><button class="rg-btn-sm pri" data-rg="tclaim|' + esc(reg[0]) + '"' + (r.active ? '' : ' disabled') + '>⚔️ Seize by Force</button>' +
      '<button class="rg-btn-sm gold" data-rg="tintim|' + esc(reg[0]) + '"' + (canIntim ? '' : ' disabled') + '>👁️ Intimidate</button></div></div>';
  });
  return h;
}

function rgDraw(){
  if(HEADLESS || typeof $ !== 'function') return;
  var r = ensureRogue();
  var t = RG_VIEW.tab || 'status';
  var tabs = [
    ['status', '🩸 Status'],
    ['bounties', '📕 Bounties'],
    ['wars', '⚔️ Wars'],
    ['territory', '🏰 Territory'],
    ['underworld', '🕸️ Shadow']
  ];
  var h = '<h3>🏴 Rogue & Bingo Book</h3>' +
    '<div class="rg-tabs">' + tabs.map(function(x){
      return '<button data-rgt="' + x[0] + '" class="' + (t === x[0] ? 'on' : '') + '">' + x[1] + '</button>';
    }).join('') + '</div>';

  if(t === 'status') h += rgStatusHTML(r);
  if(t === 'bounties') h += rgBountiesHTML(r);
  if(t === 'wars') h += rgWarsHTML(r);
  if(t === 'territory') h += rgTerritoriesHTML(r);
  if(t === 'underworld') h += rgUnderworldHTML(r);
  h += '<button class="btn" id="rg-close" style="margin-top:8px">Close</button>';

  var box = $('mbox');
  box.innerHTML = h;
  $('modal').classList.add('on');

  Array.prototype.forEach.call(box.querySelectorAll('[data-rgt]'), function(b){
    b.onclick = function(){ RG_VIEW.tab = b.getAttribute('data-rgt'); rgDraw(); };
  });
  Array.prototype.forEach.call(box.querySelectorAll('[data-rg]'), function(b){
    b.onclick = function(){
      var p = b.getAttribute('data-rg').split('|');
      var act = p[0], arg = p[1];
      if(act === 'go_rogue'){ goRogue(); rgDraw(); }
      else if(act === 'treason'){ rgCommitTreason(); rgDraw(); }
      else if(act === 'pact'){ rgSignMercenaryPact(arg); rgDraw(); }
      else if(act === 'amnesty'){ rgSeekAmnesty(arg); rgDraw(); }
      else if(act === 'refresh_board'){ rgRefreshBoard(true, true); rgDraw(); }
      else if(act === 'take'){ rgTakeBounty(arg); rgDraw(); }
      else if(act === 'abandon'){ rgAbandonBounty(); rgDraw(); }
      else if(act === 'hunt'){ rgHuntActiveBounty(); }
      else if(act === 'turnin'){ rgTurnInBounty(); rgDraw(); }
      else if(act === 'spark_war'){ rgSparkBorderWar(); rgDraw(); }
      else if(act === 'wmercA'){ rgWarMercenary(arg, 'A'); }
      else if(act === 'wmercB'){ rgWarMercenary(arg, 'B'); }
      else if(act === 'wsab'){ rgWarSabotage(arg); }
      else if(act === 'wkill'){ rgWarKillEveryone(arg); }
      else if(act === 'tclaim'){ rgClaimTerritory(arg, 'fight'); }
      else if(act === 'tintim'){ rgClaimTerritory(arg, 'intimidate'); rgDraw(); }
      else if(act === 'tupg'){ rgUpgradeTerritory(arg); rgDraw(); }
      else if(act === 'tdef'){ rgDefendTerritory(arg, 'fight'); }
      else if(act === 'tgar'){ rgDefendTerritory(arg, 'garrison'); rgDraw(); }
      else if(act === 'tabd'){ rgDefendTerritory(arg, 'abandon'); rgDraw(); }
      else if(act === 'bmbuy'){ rgBuyBlackMarket(arg); rgDraw(); }
      else if(act === 'uwcontact'){ rgVisitContact(arg); rgDraw(); }
      else if(act === 'uwfac'){ rgJoinFaction(arg); rgDraw(); }
      else if(act === 'uwwarlord'){ rgEngageWarlord(arg, 'fight'); }
      else if(act === 'uwparley'){ rgEngageWarlord(arg, 'parley'); rgDraw(); }
    };
  });
  var cl = $('rg-close');
  if(cl) cl.onclick = function(){ modalOn = false; nextModal(); render(); };
}

/* ---------- CLEAN WRAPPERS FOR EXISTING GAME HOOKS ---------- */
// 1. render(): crossed headband crest + rogue subtitle + Ninja tab Rogue card
if(typeof render === 'function'){
  var _rgRender = render;
  render = function(){
    var res = _rgRender.apply(this, arguments);
    if(HEADLESS || !S) return res;
    rgInjectCSS();
    var r = ensureRogue();
    var crest = $('crest');
    if(crest && crest.classList){
      crest.classList.toggle('rg-crest', !!(r && r.active));
      crest.classList.toggle('rg-slashed', !!(r && r.active));
    }
    if(r && r.active){
      var hsub = $('hsub');
      if(hsub) hsub.textContent = r.rank + '-Rank Rogue · Lv ' + S.level + ' · 💰' + fmt(r.bounty);
    }
    if(tab === 'ninja'){
      var mn = $('main');
      if(mn && !mn.querySelector('#rg-ninja-card')){
        var card = document.createElement('div');
        card.id = 'rg-ninja-card';
        card.className = r.active ? 'rg-banner' : 'card';
        var raidCount = Object.keys(r.territories).filter(function(k){ return r.territories[k].underAttack; }).length;
        card.innerHTML = '<div class="rg-row"><div class="grow"><b>' + (r.active ? ('🩸 ' + esc(rgRankInfo(r.rank).label) + ' · ' + esc(rgWarlordTitle(r))) : '🏴 Rogue Shinobi Path') + '</b>' +
          '<div class="muted" style="font-size:11.5px">' + (r.active ? ('Bounty ' + fmt(r.bounty) + ' ryō · ' + Object.keys(r.territories).length + ' territories' + (raidCount ? ' · 🚨 ' + raidCount + ' RAID' : '')) : 'Go Rogue for Bingo Book bounties, war massacres & territory protection') + '</div></div>' +
          '<button class="rg-btn-sm pri" id="rg-open-btn">' + (r.active ? 'Rogue Hub' : 'Open') + '</button></div>';
        var h2 = mn.querySelector('h2');
        if(h2 && h2.nextSibling) mn.insertBefore(card, h2.nextSibling);
        else mn.insertBefore(card, mn.firstChild);
        var btn = card.querySelector('#rg-open-btn');
        if(btn) btn.onclick = function(){ rgOpen(r.active ? (raidCount ? 'territory' : 'bounties') : 'status'); };
      }
    }
    return res;
  };
}

// 1b. nextRankInfo(): replace village Kage progression with Rogue Rank progression while active rogue
if(typeof nextRankInfo === 'function'){
  var _rgNextRankInfo = nextRankInfo;
  nextRankInfo = function(){
    if(S && S.alive && S.rogue && S.rogue.active){
      var r = ensureRogue();
      var score = (r.bounty || 0) + (r.infamy || 0) * 1800;
      var nextR = null;
      for(var i = 0; i < RG_RANKS.length; i++){
        if(RG_RANKS[i].min > score){ nextR = RG_RANKS[i]; break; }
      }
      if(nextR){
        return {
          text: nextR.label + ' (Rogue Path)',
          parts: [
            { t: 'Bounty ' + fmt(r.bounty), ok: false },
            { t: 'Notoriety ' + fmt(score) + '/' + fmt(nextR.min), ok: false }
          ]
        };
      }
      return {
        text: rgRankInfo(r.rank).label + ' · ' + rgWarlordTitle(r),
        parts: [{ t: 'Max Rogue Rank', ok: true }]
      };
    }
    return _rgNextRankInfo.apply(this, arguments);
  };
}

// 2. ageUp(): yearly rogue tick
if(typeof ageUp === 'function'){
  var _rgAgeUp = ageUp;
  ageUp = function(){
    var res = _rgAgeUp.apply(this, arguments);
    try{ rgYearTick(); }catch(e){ if(window.SL_DEBUG) throw e; }
    return res;
  };
}

// 3. menu(): add 🏴 Rogue & Bounties entry in ☰ Menu (works both before & after menus.js reorganization)
if(typeof menu === 'function'){
  var _rgMenu = menu;
  menu = function(){
    _rgMenu.apply(this, arguments);
    if(!S || $('m-rogue')) return;
    var r = ensureRogue();
    var lbl = (r && r.active) ? ('🏴 Rogue Hub (' + r.rank + '-Rank)') : '🏴 Rogue & Bounties';
    var btnHTML = '<button class="btn mn-it" id="m-rogue">' + lbl + '</button>';
    var cl = $('m-close');
    var bb = $('m-bb');
    var pn = $('menu-pn');
    if(bb && bb.insertAdjacentHTML){
      bb.insertAdjacentHTML('afterend', btnHTML);
    } else if(cl && cl.insertAdjacentHTML){
      cl.insertAdjacentHTML('beforebegin', btnHTML);
    } else if(pn && pn.insertAdjacentHTML){
      pn.insertAdjacentHTML('beforeend', btnHTML);
    }
    var mb = $('m-rogue');
    if(mb) mb.onclick = function(){ $('menu').classList.remove('on'); rgOpen(); };
  };
}

// 3b. wdMapSVG(): highlight Rogue-protected territories on the World Map SVG
if(typeof wdMapSVG === 'function'){
  var _rgWdMapSVG = wdMapSVG;
  wdMapSVG = function(sel){
    var svg = _rgWdMapSVG.apply(this, arguments);
    var r = ensureRogue();
    if(!r || !r.territories || typeof WR === 'undefined') return svg;
    var ids = Object.keys(r.territories);
    if(!ids.length) return svg;
    var overlay = '';
    ids.forEach(function(rid){
      var reg = rgRegionById(rid);
      if(!reg) return;
      var t = r.territories[rid];
      overlay += '<polygon points="' + reg[5] + '" fill="#ff2e4c" fill-opacity=".16" stroke="' + (t.underAttack ? '#ff2e4c' : '#ff6b81') + '" stroke-width="1.8" stroke-dasharray="3 2" stroke-linejoin="round" pointer-events="none"/>';
      overlay += '<text x="' + reg[6][0] + '" y="' + (reg[6][1] + 4) + '" font-size="9" text-anchor="middle" pointer-events="none">' + (t.underAttack ? '🚨' : '🏴') + '</text>';
    });
    return svg.replace('</svg>', overlay + '</svg>');
  };
}

// 4. World Map integration: Rogue territory markers + region claim/defend/war buttons
if(typeof wdRegionInfo === 'function'){
  var _rgWdRegionInfo = wdRegionInfo;
  wdRegionInfo = function(id){
    var html = _rgWdRegionInfo.apply(this, arguments);
    var r = ensureRogue();
    if(!r || !id) return html;
    var t = r.territories[id];
    var reg = rgRegionById(id);
    if(!reg) return html;
    var extra = '<div class="card" style="border-left:3px solid #ff4d6a">';
    if(t){
      extra += '<b>🏰 Under Your Rogue Protection</b> <span class="rg-pill ok">Garrison Lv ' + t.garrison + '</span>' +
        '<div class="muted" style="font-size:11.5px">Stability ' + t.stability + '% · Tribute ' + fmt(rgCalcTribute(t)) + ' ryō/yr</div>' +
        '<div class="rg-grid2">' +
        (t.underAttack
          ? '<button class="rg-btn-sm pri" data-rgmap="tdef|' + esc(id) + '">⚔️ Defend Raid</button>'
          : '<button class="rg-btn-sm gold" data-rgmap="tupg|' + esc(id) + '">🛡️ Upgrade Garrison</button>') +
        '<button class="rg-btn-sm" data-rgmap="hub|territory">🏴 Rogue Hub</button></div>';
    } else if(r.active){
      extra += '<b>🏴 Rogue Territory Action</b>' +
        '<div class="muted" style="font-size:11.5px">Claim ' + esc(reg[1]) + ' under your protection (~' + fmt(rgBaseTribute(id)) + ' ryō/yr)</div>' +
        '<div class="rg-grid2"><button class="rg-btn-sm pri" data-rgmap="tclaim|' + esc(id) + '">⚔️ Claim Territory</button>' +
        '<button class="rg-btn-sm" data-rgmap="hub|wars">💀 War Intervention</button></div>';
    } else {
      extra += '<b>🏴 Rogue Operations</b><div class="muted" style="font-size:11.5px">Go Rogue to seize territories or intervene in wars on the World Map.</div>' +
        '<button class="rg-btn-sm pri" style="width:100%;margin-top:5px" data-rgmap="hub|status">🏴 Open Rogue Hub</button>';
    }
    extra += '</div>';
    return html + extra;
  };
}

if(typeof wdDraw === 'function'){
  var _rgWdDraw = wdDraw;
  wdDraw = function(){
    var res = _rgWdDraw.apply(this, arguments);
    if(HEADLESS || typeof $ !== 'function') return res;
    rgInjectCSS();
    var box = $('mbox');
    if(!box) return res;
    Array.prototype.forEach.call(box.querySelectorAll('[data-rgmap]'), function(b){
      b.onclick = function(){
        var p = b.getAttribute('data-rgmap').split('|');
        if(p[0] === 'hub') rgOpen(p[1] || 'status');
        else if(p[0] === 'tclaim') rgClaimTerritory(p[1], 'fight');
        else if(p[0] === 'tupg'){ rgUpgradeTerritory(p[1]); wdDraw(); }
        else if(p[0] === 'tdef') rgDefendTerritory(p[1], 'fight');
      };
    });
    return res;
  };
}

// 4b. gmap.js (live 500-tile canvas World Map) integration: top bar 🏴 button + tile sheet Rogue Territory actions
var RG_NAT_TO_REG = { fire: 'fire_w', earth: 'earth_e', wind: 'wind_e', lightning: 'light_s', water: 'kiri', uzu: 'uzu', rain: 'ame', grass: 'kusa', waterfall: 'taki', rice: 'oto', rivers: 'rivers', frost: 'frost', hotspr: 'hotspr', snow: 'snow' };

if(typeof gwOpen === 'function'){
  var _rgGwOpen = gwOpen;
  gwOpen = function(){
    var res = _rgGwOpen.apply(this, arguments);
    if(HEADLESS || typeof document === 'undefined') return res;
    rgInjectCSS();
    var top = document.querySelector('#gw-ov .gw-top');
    if(top && !document.getElementById('gw-rogue')){
      var btn = document.createElement('button');
      btn.className = 'gw-b';
      btn.id = 'gw-rogue';
      btn.title = 'Rogue & Bounties';
      btn.textContent = '🏴';
      btn.onclick = function(){ if(typeof gwClose === 'function') gwClose(true); rgOpen('territory'); };
      top.appendChild(btn);
    }
    return res;
  };
  if(window.GW_API) window.GW_API.open = gwOpen;
}

if(typeof gwSheet === 'function'){
  var _rgGwSheet = gwSheet;
  gwSheet = function(){
    var res = _rgGwSheet.apply(this, arguments);
    if(HEADLESS || typeof document === 'undefined' || !S) return res;
    var el = document.getElementById('gw-sheet');
    if(!el || !el.classList.contains('on') || !window.GW_API || !GW_API.view || GW_API.view.sel == null) return res;
    var r = ensureRogue();
    if(!r) return res;
    var tile = GW_API.view.geo && GW_API.view.geo.tiles ? GW_API.view.geo.tiles[GW_API.view.sel] : null;
    var rid = tile ? (RG_NAT_TO_REG[tile.nat] || 'rivers') : 'rivers';
    var reg = rgRegionById(rid) || ['rivers', 'Land of Rivers', 'Rivers'];
    var t = r.territories[rid];
    var wrap = document.createElement('div');
    wrap.id = 'gw-rogue-box';
    wrap.style.cssText = 'margin-top:10px;padding-top:8px;border-top:1px solid #4a2a2a';
    if(t){
      wrap.innerHTML = '<div style="font-size:12px;font-weight:700;color:#ff7b90;margin-bottom:5px">🏴 Protected by You: ' + esc(t.name) + ' (Garrison Lv ' + t.garrison + ' · ' + fmt(rgCalcTribute(t)) + ' ryō/yr)</div>' +
        '<div class="gw-acts">' +
        (t.underAttack
          ? '<button class="red" data-gwr="tdef|' + esc(rid) + '">⚔️ Defend Raid<small>' + esc(t.underAttack.attacker) + '</small></button>'
          : '<button data-gwr="tupg|' + esc(rid) + '">🛡️ Upgrade Garrison<small>Lv ' + t.garrison + ' → ' + Math.min(5, t.garrison + 1) + '</small></button>') +
        '<button data-gwr="hub|territory">🏴 Rogue Hub<small>Manage territories</small></button></div>';
    } else if(r.active){
      wrap.innerHTML = '<div style="font-size:12px;font-weight:700;color:#ff7b90;margin-bottom:5px">🏴 Rogue Operations (' + esc(reg[1]) + ')</div>' +
        '<div class="gw-acts"><button class="red" data-gwr="tclaim|' + esc(rid) + '">⚔️ Claim Territory<small>~' + fmt(rgBaseTribute(rid)) + ' ryō/yr tribute</small></button>' +
        '<button data-gwr="hub|wars">💀 War Fronts<small>Mercenary / Kill Everyone</small></button></div>';
    } else {
      wrap.innerHTML = '<div class="gw-acts"><button data-gwr="hub|status">🏴 Go Rogue<small>Bounties, Wars & Territory</small></button></div>';
    }
    el.appendChild(wrap);
    Array.prototype.forEach.call(wrap.querySelectorAll('[data-gwr]'), function(b){
      b.onclick = function(){
        var p = b.getAttribute('data-gwr').split('|');
        if(typeof gwClose === 'function') gwClose(true);
        if(p[0] === 'hub') rgOpen(p[1] || 'status');
        else if(p[0] === 'tclaim') rgClaimTerritory(p[1], 'fight');
        else if(p[0] === 'tupg'){ rgUpgradeTerritory(p[1]); rgOpen('territory'); }
        else if(p[0] === 'tdef') rgDefendTerritory(p[1], 'fight');
      };
    });
    return res;
  };
}

// 5. Save/Import migration hook
if(typeof importSave === 'function'){
  var _rgImp = importSave;
  importSave = function(){
    var res = _rgImp.apply(this, arguments);
    if(S) ensureRogue(S);
    return res;
  };
  if(window.ShinobiLife && window.ShinobiLife.qol){
    window.ShinobiLife.qol.importSave = importSave;
  }
}

/* ---------- EXPANSION ACTIONS (v0.5.180: Black Market, Underworld, Factions, Warlords, Defection) ---------- */
function rgBuyBlackMarket(itemId){
  var r = ensureRogue();
  if(!r || !r.active){ toast('Go Rogue first to trade on the Black Market'); return false; }
  if(!RG_PACKS.content || !RG_PACKS.content.undergroundExchange) return false;
  var items = RG_PACKS.content.undergroundExchange.blackMarketRewards || [];
  var it = items.filter(function(x){ return x.id === itemId; })[0];
  if(!it) return false;
  if(r.blackMarketBought.indexOf(itemId) >= 0){ toast('Already acquired ' + it.name); return false; }
  if((r.infamy || 0) < (it.minInfamy || 0)){ toast('Need ' + it.minInfamy + ' infamy'); return false; }
  if((S.ryo || 0) < it.costRyo){ toast('Not enough ryō (' + fmt(it.costRyo) + ' needed)'); return false; }
  S.ryo -= it.costRyo;
  r.blackMarketBought.push(itemId);
  r.infamy += 4;
  if(S.stats){ S.stats.nin = Math.min(99, (S.stats.nin || 10) + 2); S.stats.tai = Math.min(99, (S.stats.tai || 10) + 2); }
  rgAddLog('🕳️ Acquired Black Market item: ' + it.name + ' (' + fmt(it.costRyo) + ' ryō).', 'good');
  if(window.WLEDGER){
    window.WLEDGER.recordEvent({ type: 'black_market', actor: 'player', summary: 'Purchased ' + it.name + ' at the Underground Exchange', meta: { itemId: itemId, cost: it.costRyo } });
  }
  save(); render();
  return true;
}

function rgTriggerDefectionReaction(prevVil){
  if(HEADLESS || !RG_PACKS.relations || !Array.isArray(RG_PACKS.relations.defectionReactions)) return;
  var pool = RG_PACKS.relations.defectionReactions.filter(function(rx){
    if(!rgEraMatches(rx.eraIds)) return false;
    if(rx.canonCharId){
      if(window.WLEDGER && window.WLEDGER.isDead(rx.canonCharId)) return false;
      if(S && S.killed && S.killed[rx.canonCharId] != null) return false;
      if(typeof canonAlive === 'function' && !canonAlive(rx.canonCharId, curYear())) return false;
    }
    return true;
  });
  if(!pool.length) return;
  var rx = pickA(pool);
  var portHTML = rgPortraitHTML(rx.portraitId || rx.canonCharId, '🩸');
  var choices = (rx.choices || []).slice(0, 3).map(function(ch){
    return {
      text: ch.label || ch.text || 'Respond',
      fn: function(){
        var r = ensureRogue();
        if(ch.effects && ch.effects.infamy) r.infamy = Math.max(0, r.infamy + ch.effects.infamy);
        if(ch.effects && ch.effects.bounty) r.bounty = Math.max(0, r.bounty + ch.effects.bounty);
        if(ch.effects && ch.effects.ryo) S.ryo = Math.max(0, (S.ryo || 0) + ch.effects.ryo);
        rgAddLog('🩸 ' + (rx.sceneTitle || 'Defection') + ': ' + (ch.outcomeText || ch.label || 'You walked away into the shadows.'), 'bad');
        save(); render();
      }
    };
  });
  if(!choices.length) choices = [{ text: 'Leave the village behind' }];
  if(typeof queueModal === 'function'){
    queueModal({
      title: '🩸 ' + (rx.sceneTitle || 'Defection Fallout'),
      html: '<div class="rg-row">' + portHTML + '<div class="grow" style="font-size:12.5px">' + esc((rx.narrative || '').replace(/{role}/g, 'ally').replace(/{village}/g, vname(prevVil))) + '</div></div>',
      choices: choices
    });
  }
}

function rgVisitContact(contactId){
  var r = ensureRogue();
  if(!r || !r.active){ toast('Go Rogue first to deal with Underworld Contacts'); return false; }
  if(!RG_PACKS.relations || !Array.isArray(RG_PACKS.relations.underworldContacts)) return false;
  var c = RG_PACKS.relations.underworldContacts.filter(function(x){ return x.id === contactId; })[0];
  if(!c) return false;
  var y = curYear();
  if(r.contactsUsedYear[contactId] === y){ toast(c.name + ' has no new deals this year'); return false; }
  var fee = 2500;
  if((S.ryo || 0) < fee){ toast('Need ' + fmt(fee) + ' ryō for broker fee'); return false; }
  S.ryo -= fee;
  r.contactsUsedYear[contactId] = y;
  r.bounty = Math.max(5000, Math.round(r.bounty * 0.94));
  r.infamy += 2;
  rgAddLog('🕵️ Met ' + c.name + ' (' + c.role + ') at ' + c.location + '. Scrubbed 6% of your bounty trail.', 'good');
  if(window.WLEDGER){
    window.WLEDGER.recordEvent({ type: 'underworld_contact', actor: 'player', summary: 'Dealt with ' + c.name, meta: { contactId: contactId } });
  }
  save(); render();
  return true;
}

function rgJoinFaction(facId){
  var r = ensureRogue();
  if(!r || !r.active){ toast('Go Rogue first to join a Rogue Faction'); return false; }
  if(!RG_PACKS.relations || !Array.isArray(RG_PACKS.relations.factionInvitations)) return false;
  var f = RG_PACKS.relations.factionInvitations.filter(function(x){ return x.id === facId; })[0];
  if(!f) return false;
  if(r.factions.indexOf(f.factionId || f.id) >= 0){ toast('Already a member of ' + f.name); return false; }
  var prereq = f.prerequisites || {};
  if(prereq.minInfamy && (r.infamy || 0) < prereq.minInfamy){ toast('Need ' + prereq.minInfamy + ' infamy to join ' + f.name); return false; }
  if(prereq.minBounty && (r.bounty || 0) < prereq.minBounty){ toast('Need ' + fmt(prereq.minBounty) + ' ryō bounty to join ' + f.name); return false; }
  r.factions.push(f.factionId || f.id);
  r.infamy += 15;
  r.bounty += 25000;
  if(/akatsuki/i.test(f.name || f.factionId || '')) {
    S.arc = S.arc || {}; S.arc.f = S.arc.f || {}; S.arc.f.akatsuki = 1;
  }
  S.titles = S.titles || [];
  if(S.titles.indexOf(f.name) < 0) S.titles.push(f.name);
  rgAddLog('🌑 Joined rogue faction: ' + f.name + ' (recruited by ' + (f.recruiter || 'emissary') + ')!', 'bad');
  if(window.WLEDGER){
    window.WLEDGER.recordEvent({ type: 'rogue_faction', actor: 'player', summary: 'Joined ' + f.name, meta: { factionId: f.factionId || f.id } });
  }
  save(); render();
  return true;
}

function rgEngageWarlord(wlId, mode){
  var r = ensureRogue();
  if(!r || !r.active){ toast('Go Rogue first to confront Rival Warlords'); return false; }
  if(!RG_PACKS.relations || !Array.isArray(RG_PACKS.relations.rivalWarlords)) return false;
  var w = RG_PACKS.relations.rivalWarlords.filter(function(x){ return x.id === wlId; })[0];
  if(!w) return false;
  if(window.WLEDGER && window.WLEDGER.isDead(w.canonCharId || w.name)){ toast(w.name + ' is already dead'); return false; }
  if(mode === 'parley'){
    var tribute = Math.min(S.ryo || 0, 5000);
    S.ryo = Math.max(0, (S.ryo || 0) - tribute);
    r.infamy += 4;
    rgAddLog('🤝 Parleyed with Rival Warlord ' + w.name + ' in ' + w.territory + ' for temporary safe passage.', 'good');
    save(); render();
    return true;
  }
  var tier = (w.powerTier === 'K' || w.powerTier === 'SS') ? 'S' : (w.powerTier || 'A');
  var enemy = rgMakeEnemy(w.name, tier, { cid: w.canonCharId || null, tough: true });
  rgStartFight({
    title: '⚔️ Rival Warlord: ' + w.name,
    tag: w.title || 'Rival Rogue Warlord',
    enemy: enemy,
    canFlee: true,
    onWin: function(){
      var loot = Math.round((w.bounty || 120000) * 0.25);
      S.ryo = (S.ryo || 0) + loot;
      r.infamy += 22;
      r.bounty += 35000;
      if(r.defeatedWarlords.indexOf(w.id) < 0) r.defeatedWarlords.push(w.id);
      if(window.WLEDGER){
        window.WLEDGER.recordDeath(w.canonCharId || w.name, { name: w.name, killer: 'player', cause: 'slain in rogue warlord duel', permanent: true });
      }
      rgAddLog('☠️ Defeated Rival Rogue Warlord ' + w.name + '! Seized ' + fmt(loot) + ' ryō from their war chest.', 'good');
      save(); render();
    },
    onLose: function(){
      S.ryo = Math.max(0, Math.round((S.ryo || 0) * 0.85));
      rgAddLog('🩸 Driven back by Rival Warlord ' + w.name + ' in ' + w.territory + '.', 'bad');
      save(); render();
    }
  });
  return true;
}

function rgUnderworldHTML(r){
  var h = '';
  if(!RG_PACKS.relations){
    return '<div class="card muted">Loading Underworld contacts, rogue factions &amp; rival warlords…</div>';
  }
  var rel = RG_PACKS.relations;
  var contacts = (rel.underworldContacts || []).filter(function(c){ return rgEraMatches(c.eraIds); });
  var factions = (rel.factionInvitations || []).filter(function(f){ return rgEraMatches(f.eraIds); });
  var warlords = (rel.rivalWarlords || []).filter(function(w){
    if(!rgEraMatches(w.eraIds)) return false;
    if(r.defeatedWarlords.indexOf(w.id) >= 0) return false;
    if(window.WLEDGER && window.WLEDGER.isDead(w.canonCharId || w.name)) return false;
    return true;
  });

  h += '<div class="muted" style="font-size:11.5px;margin-bottom:5px"><b>🕵️ Underworld Contacts (' + contacts.length + ')</b></div>';
  contacts.slice(0, 4).forEach(function(c){
    var used = r.contactsUsedYear[c.id] === curYear();
    h += '<div class="card"><div class="rg-row">' + rgPortraitHTML(c.portraitId || c.canonCharId, '🕵️') +
      '<div class="grow"><b>' + esc(c.name) + '</b><div class="muted" style="font-size:11px">' + esc(c.role) + ' · ' + esc(c.location) + '</div></div>' +
      '<button class="rg-btn-sm" data-rg="uwcontact|' + esc(c.id) + '"' + (r.active && !used ? '' : ' disabled') + '>' + (used ? 'Used' : 'Deal (2.5k)') + '</button></div></div>';
  });

  h += '<div class="muted" style="font-size:11.5px;margin:8px 0 5px"><b>🌑 Rogue Factions (' + factions.length + ')</b></div>';
  factions.forEach(function(f){
    var joined = r.factions.indexOf(f.factionId || f.id) >= 0;
    h += '<div class="card"><div class="rg-row">' + rgPortraitHTML(f.portraitId || f.canonCharId, '🌑') +
      '<div class="grow"><b>' + esc(f.name) + '</b> ' + (joined ? '<span class="rg-pill ok">Member</span>' : '') +
      '<div class="muted" style="font-size:11px">Recruiter: ' + esc(f.recruiter || 'Emissary') + ' · Min Infamy ' + ((f.prerequisites && f.prerequisites.minInfamy) || 0) + '</div></div>' +
      '<button class="rg-btn-sm pri" data-rg="uwfac|' + esc(f.id) + '"' + (r.active && !joined ? '' : ' disabled') + '>' + (joined ? 'Joined' : 'Join') + '</button></div></div>';
  });

  h += '<div class="muted" style="font-size:11.5px;margin:8px 0 5px"><b>⚔️ Rival Rogue Warlords (' + warlords.length + ')</b></div>';
  warlords.forEach(function(w){
    h += '<div class="card"><div class="rg-row">' + rgPortraitHTML(w.portraitId || w.canonCharId, '💀') +
      '<div class="grow"><b>' + esc(w.name) + '</b> <span class="rg-pill bad">' + esc(w.powerTier || 'A') + '-Rank</span>' +
      '<div class="muted" style="font-size:11px">' + esc(w.title) + ' · ' + esc(w.territory) + ' · Bounty ' + fmt(w.bounty || 100000) + '</div></div></div>' +
      '<div class="rg-grid2"><button class="rg-btn-sm pri" data-rg="uwwarlord|' + esc(w.id) + '"' + (r.active ? '' : ' disabled') + '>⚔️ Challenge</button>' +
      '<button class="rg-btn-sm gold" data-rg="uwparley|' + esc(w.id) + '"' + (r.active ? '' : ' disabled') + '>🤝 Parley</button></div></div>';
  });
  return h;
}

/* ---------- PUBLIC API ---------- */
var RG_API = {
  ensure: ensureRogue,
  canGoRogue: rgCanGoRogue,
  goRogue: goRogue,
  forceRogue: forceRogue,
  commitTreason: rgCommitTreason,
  signPact: rgSignMercenaryPact,
  seekAmnesty: rgSeekAmnesty,
  refreshBoard: rgRefreshBoard,
  takeBounty: rgTakeBounty,
  abandonBounty: rgAbandonBounty,
  huntBounty: rgHuntActiveBounty,
  turnInBounty: rgTurnInBounty,
  listWars: rgListActiveWars,
  sparkWar: rgSparkBorderWar,
  warMercenary: rgWarMercenary,
  warSabotage: rgWarSabotage,
  warKillEveryone: rgWarKillEveryone,
  claimTerritory: rgClaimTerritory,
  upgradeTerritory: rgUpgradeTerritory,
  collectTribute: rgCollectAllTribute,
  triggerRaid: rgTriggerTerritoryRaid,
  defendTerritory: rgDefendTerritory,
  triggerHunters: rgTriggerHunterPursuit,
  yearTick: rgYearTick,
  warlordTitle: rgWarlordTitle,
  open: rgOpen,
  packs: RG_PACKS,
  loadPacks: rgEnsurePacks,
  buyBlackMarket: rgBuyBlackMarket,
  visitContact: rgVisitContact,
  joinFaction: rgJoinFaction,
  engageWarlord: rgEngageWarlord,
  RANKS: RG_RANKS
};
window.RG = RG_API;
if(window.ShinobiLife) window.ShinobiLife.rogue = RG_API;
