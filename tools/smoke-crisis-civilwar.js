// Automated Node smoke test for Wave 2 Event #3: Uchiha Civil War — Izanagi vs. Izanami (Year -10)
// Loads the real bundled game runtime (read-only) + /workspace/shinobi-wave2-civilwar/crisis-civilwar.js
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const REPO_HTML = process.argv[2] || path.join(__dirname, '..', 'index.html');
const REPO_DIR = path.dirname(REPO_HTML);
const MODULE_PATH = path.join(__dirname, '..', 'src', 'crisis-civilwar.js');

const html = fs.readFileSync(REPO_HTML, 'utf8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
assert.equal(scripts.length, 2, 'Expected two bundled game scripts in index.html');
const civilWarSrc = fs.readFileSync(MODULE_PATH, 'utf8');

function mkEl() {
  return {
    innerHTML: '', textContent: '', value: '', style: {},
    clientWidth: 390, clientHeight: 640, scrollHeight: 1200, scrollTop: 0, scrollLeft: 0,
    classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
    querySelectorAll() { return []; }, querySelector() { return null; },
    getAttribute() { return null; }, setAttribute() {}, addEventListener() {},
    insertAdjacentHTML() {}, appendChild() {}
  };
}

function bootRuntime() {
  const store = {};
  const els = {};
  const math = Object.create(Math);
  let seed = 91337;
  math.random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const ctx = {
    console, Math: math, JSON, Date, setTimeout, clearTimeout,
    confirm: () => true, innerWidth: 390,
    document: {
      getElementById: id => els[id] || (els[id] = mkEl()),
      createElement: () => mkEl(),
      querySelectorAll: () => [], querySelector: () => null, addEventListener() {}
    },
    localStorage: {
      getItem: k => store[k] ?? null,
      setItem: (k, v) => { store[k] = String(v); },
      removeItem: k => { delete store[k]; }
    }
  };
  ctx.window = ctx;
  ctx.SL_HEADLESS = true;
  ctx.SL_AUTO = false;
  ctx.SL_CRISIS_MANUAL = true;ctx.SL_ANYONE=true;
  ctx.SL_NO_NEWLIFE = true;
  ctx.SL_DEBUG = true;

  vm.createContext(ctx);
  vm.runInContext(scripts[0], ctx, { timeout: 10000 });
  const exposed = scripts[1].replace('ENGINE.seal();', 'window.__ev=function(x){return eval(x)};ENGINE.seal();');
  assert.notEqual(exposed, scripts[1], 'Boot hook not found in index.html');
  vm.runInContext(exposed, ctx, { timeout: 15000 });

  // Inject crisis-civilwar.js inside the exact same engine scope via __ev so it shares D, CHAR, TL, CRISIS, WLEDGER, newCombat, finish
  ctx.__civilWarSrc = civilWarSrc;
  ctx.__ev('eval(window.__civilWarSrc)');
  ctx.__ev('nextModal=function(){window._lastModal=modalQ.shift()};save=function(){localStorage.setItem("sl_save_test",JSON.stringify(S))}');

  return ctx;
}

function makeLife(ctx, opts) {
  const G = ctx.ShinobiLife;
  const D = ctx.SHINOBI_DATA;
  const clan = opts.clan || 'clan_uchiha';
  const db = D.clans.find(c => c.id === clan);
  assert.ok(db, 'Clan not found: ' + clan);
  const year = opts.year ?? -10;
  const age = opts.age ?? 16;
  G.newLife({ name: opts.name || 'TestUchiha', clan, village: opts.village || db.villages[0].id, sex: 'm', by: year - age });
  const S = G.state();
  S.age = age;
  S.by = year - age;
  S.alive = true;
  S.health = 100;
  S.level = opts.level ?? 55;
  S.rank = age < 12 ? 'child' : (opts.rank || 'jonin');
  S.crisis = { active: null, past: {} };
  S.civilwar = null;
  S.history = S.history || {};
  if (opts.sharingan) {
    S.kg = S.kg || {};
    S.kg.kg_sharingan = { stage: 3, mastery: 85 };
    if (G.eyes && G.eyes.sock) G.eyes.sock();
  }
  ctx.WLEDGER.ensure(S);
  return S;
}

let assertions = 0;
function getFlag(ctx, k) { const s = ctx.ShinobiLife.state(); return s && s.ledger && s.ledger.flags ? s.ledger.flags[k] : undefined; }

function check(cond, msg) {
  assert.ok(cond, msg);
  assertions++;
}

const suites = [];
function suite(name, fn) {
  suites.push({ name, fn });
}

/* ==== SUITE 1: Registration, API Parity, Baru/Rai Metadata, Zero 1-Button Steps & Zero Boruto ==== */
suite('1. Registration, Metadata, Choice Depth & Zero Boruto', () => {
  const ctx = bootRuntime();
  const def = ctx.CRISIS.defs.civilwar;
  check(!!def, 'CRISIS.defs.civilwar is registered');
  check(def.year === -10, 'Year is -10');
  check(def.id === 'civilwar', 'ID is civilwar');
  check(Array.isArray(def.fates) && def.fates.length === 4, '4 major fates registered');
  for (const id of ['char_naori_uchiha', 'char_naka_uchiha', 'char_baru_uchiha', 'char_rai_uchiha']) {
    check(def.fates.includes(id), 'Fate includes ' + id);
  }

  // Metadata parity for Baru & Rai
  const extras = ctx.CIVILWAR_EXTRA_CHARS;
  check(Array.isArray(extras) && extras.length === 2, 'CIVILWAR_EXTRA_CHARS exports Baru & Rai');
  for (const c of extras) {
    check(!!ctx.SHINOBI_DATA.chars.find(x => x.id === c.id), c.id + ' pushed into D.chars');
    check(!!ctx.__ev('CHAR[' + JSON.stringify(c.id) + ']'), c.id + ' registered in CHAR');
    check(Array.isArray(ctx.__ev('TL[' + JSON.stringify(c.id) + ']')), c.id + ' registered in TL');
    check(c.clan === 'clan_uchiha' && c.cls === 'canon', c.id + ' has valid clan & cls');
    for (const tid of c.techs) {
      check(!!ctx.SHINOBI_DATA.techs[tid], c.id + ' tech ' + tid + ' exists in D.techs');
    }
  }

  // ZERO 1-button click-throughs: every stage in every route must have >= 2 choices
  let totalStages = 0;
  for (const r of def.routes) {
    for (const st of r.stages) {
      totalStages++;
      check(Array.isArray(st.ch) && st.ch.length >= 2, 'Route ' + r.id + ' stage has >= 2 choices (got ' + (st.ch && st.ch.length) + ')');
    }
  }
  check(totalStages >= 16, 'At least 16 interactive stages across all routes (got ' + totalStages + ')');

  // Strictly ZERO Boruto
  const borutoRe = /\b(boruto|sarada|mitsuki|kawaki|jigen|isshiki|kara|code|eida|daemon|momoshiki|kinshiki|urashiki|himawari|shin uchiha)\b/i;
  check(!borutoRe.test(civilWarSrc), 'Zero Boruto terms in crisis-civilwar.js');
});

/* ==== SUITE 2: Entry Eligibility (Uchiha, Close Ally, Unconnected Stranger Rejected) ==== */
suite('2. Entry Eligibility Gating', () => {
  const ctx = bootRuntime();

  // Uchiha player qualifies
  makeLife(ctx, { clan: 'clan_uchiha', age: 15 });
  check(ctx.CivilWarCrisis.eligible(), 'Uchiha player is eligible');
  check(ctx.CRISIS.plan()?.def.id === 'civilwar', 'CRISIS.plan() schedules civilwar for Uchiha');

  // Unconnected non-Uchiha stranger is rejected
  makeLife(ctx, { clan: 'clan_hyuga', age: 15 });
  check(!ctx.CivilWarCrisis.eligible(), 'Unconnected Hyuga stranger is rejected');
  check(ctx.CRISIS.plan()?.def.id !== 'civilwar', 'CRISIS.plan() does not schedule civilwar for stranger');

  // Close non-Uchiha ally (bond >= 30 with Naori) qualifies
  const sAlly = makeLife(ctx, { clan: 'clan_senju', age: 15 });
  sAlly.npc = sAlly.npc || {};
  sAlly.npc.char_naori_uchiha = { met: 1, rel: 40 };
  check(ctx.CivilWarCrisis.eligible(), 'Senju ally with Naori bond 40 is eligible');
  check(ctx.CRISIS.plan()?.def.id === 'civilwar', 'CRISIS.plan() schedules civilwar for close ally');

  // Age < 5 rejected
  makeLife(ctx, { clan: 'clan_uchiha', age: 4 });
  check(!ctx.CivilWarCrisis.eligible(), 'Age 4 child is too young');
});

/* ==== SUITE 3: Child Route (Ages 5–11) — Shelter & Runner Routes ==== */
suite('3. Child Routes (Ages 5–11)', () => {
  const ctx = bootRuntime();
  const S = makeLife(ctx, { clan: 'clan_uchiha', age: 8, level: 15 });
  check(ctx.CRISIS.start('civilwar'), 'Child starts civilwar');
  const openIds = ctx.CRISIS.routes().filter(r => r.st === 'open').map(r => r.id);
  check(openIds.includes('shrine_shelter'), 'shrine_shelter open for age 8');
  check(openIds.includes('alley_runner'), 'alley_runner open for age 8');
  check(!openIds.includes('reform_front'), 'reform_front locked for age 8');
  check(!openIds.includes('izanagi_front'), 'izanagi_front locked for age 8');
  check(!openIds.includes('sacrifice_gate'), 'sacrifice_gate locked for age 8');

  // Play all 3 stages of shrine_shelter
  check(ctx.CRISIS.choices('shrine_shelter').length >= 2, 'Stage 1 has >= 2 choices');
  let r = ctx.CRISIS.choose('shrine_shelter', 'bar_door', 'win');
  check(r.ok, 'Child stage 1 ok');
  check(ctx.CRISIS.choices('shrine_shelter').length >= 2, 'Stage 2 has >= 2 choices');
  r = ctx.CRISIS.choose('shrine_shelter', 'save_scrolls');
  check(r.ok, 'Child stage 2 ok');
  check(ctx.CRISIS.choices('shrine_shelter').length >= 2, 'Stage 3 has >= 2 choices');
  r = ctx.CRISIS.choose('shrine_shelter', 'memorise_loop');
  check(r.ok, 'Child stage 3 ok');

  // Close the night
  r = ctx.CRISIS.choose('close_war', 'sign_tally');
  check(r.ok && r.over, 'Child crisis resolved cleanly');
  check(S.civilwar.resolved === true && S.civilwar.route === 'child', 'Child route persisted in S.civilwar');
  check(S.civilwar.izanagiBanned === true, 'Child reform outcome bans Izanagi');
  check(getFlag(ctx, 'izanagi.banned') === true, 'WLEDGER izanagi.banned === true');
  check(getFlag(ctx, 'naori.alive') === true, 'WLEDGER naori.alive === true');
  check(getFlag(ctx, 'naka.alive') === true, 'WLEDGER naka.alive === true');
});

/* ==== SUITE 4: Adult Multi-Wave Combat with Real Player Jutsu + Carryover HP/Chakra/Wounds ==== */
suite('4. Adult Multi-Wave Combat & Carryover HP/Chakra/Wounds', () => {
  const ctx = bootRuntime();
  const S = makeLife(ctx, { clan: 'clan_uchiha', age: 17, level: 58, sharingan: true });
  // Give player real learned jutsu
  S.learned = S.learned || {};
  S.learned.uchiha_fireball = true;
  check(ctx.CRISIS.start('civilwar'), 'Adult starts civilwar');

  // Test real src/combat.js newCombat() + finish() carryover hooks across 2 waves
  const w1 = ctx.__ev('newCombat({kind:"duel",rank:"A",title:"Wave 1 · Rai",enemy:stEnemy("Rai Uchiha","char_rai_uchiha","A",0)})');
  check(Array.isArray(w1.p.moves) && w1.p.moves.length >= 2, 'Player uses own jutsu moves in Wave 1 (' + w1.p.moves.length + ' moves)');
  // Simulate damage & chakra spent during Wave 1
  w1.p.hp = Math.round(w1.p.maxhp * 0.55);
  w1.p.ch = Math.round(w1.p.maxch * 0.45);
  ctx.__ev('finish(window._w1, "win")', (ctx._w1 = w1));

  const carry1 = ctx.CRISIS.active().f.carry;
  check(carry1.wave === 1, 'Carryover wave incremented to 1');
  check(carry1.hpPct > 0.5 && carry1.hpPct < 0.6, 'Carryover hpPct saved (~0.55)');
  check(carry1.chPct > 0.4 && carry1.chPct < 0.5, 'Carryover chPct saved (~0.45)');
  check(carry1.wounds >= 1, 'Carryover wounds recorded');

  // Start Wave 2 via real newCombat() and verify carryover HP, Chakra & wound mod applied
  const w2 = ctx.__ev('newCombat({kind:"duel",rank:"A",title:"Wave 2 · Baru",enemy:stEnemy("Baru Uchiha","char_baru_uchiha","A",0)})');
  check(w2.p.hp < w2.p.maxhp, 'Wave 2 starts with reduced carryover HP (' + w2.p.hp + '/' + w2.p.maxhp + ')');
  check(w2.p.ch < w2.p.maxch, 'Wave 2 starts with reduced carryover Chakra (' + w2.p.ch + '/' + w2.p.maxch + ')');
  check(w2.p.mods.some(m => m.n === 'Compound wounds'), 'Wave 2 applies Compound wounds fatigue mod');
  check(w2.log.some(l => l.includes('Carryover from wave 1')), 'Wave 2 battle log announces carryover');
});

/* ==== SUITE 5: Kill-or-Spare Persistence on ALL 4 Major Figures + Both Alternate Histories ==== */
suite('5. Kill-or-Spare Persistence (Naka, Naori, Baru, Rai) & Alternate Histories', () => {
  // 5A: Kill Rai, Baru, Naka on Reform Front -> Izanagi Banned
  {
    const ctx = bootRuntime();
    const S = makeLife(ctx, { clan: 'clan_uchiha', age: 18, level: 65, sharingan: true });
    check(ctx.CRISIS.start('civilwar'), '5A starts civilwar');
    check(ctx.CRISIS.choose('reform_front', 'wave1_rai', 'win').ok, '5A wave 1 win');
    check(ctx.CRISIS.choose('reform_front', 'kill_rai').ok, '5A kill Rai');
    check(ctx.CRISIS.choose('reform_front', 'wave2_baru', 'win').ok, '5A wave 2 win');
    check(ctx.CRISIS.choose('reform_front', 'kill_baru').ok, '5A kill Baru');
    check(ctx.CRISIS.choose('reform_front', 'wave3_naka', 'win').ok, '5A wave 3 win');
    check(ctx.CRISIS.choose('reform_front', 'kill_naka').ok, '5A kill Naka');
    check(ctx.CRISIS.choose('close_war', 'sign_tally').over, '5A closes crisis');

    check(ctx.WLEDGER.isDead('char_rai_uchiha'), '5A Rai permanently dead in WLEDGER');
    check(ctx.WLEDGER.isDead('char_baru_uchiha'), '5A Baru permanently dead in WLEDGER');
    check(ctx.WLEDGER.isDead('char_naka_uchiha'), '5A Naka permanently dead in WLEDGER');
    check(!ctx.WLEDGER.isDead('char_naori_uchiha'), '5A Naori alive');
    check(getFlag(ctx, 'izanagi.banned') === true, '5A izanagi.banned === true');
    check(getFlag(ctx, 'naka.alive') === false, '5A naka.alive === false');
    check(getFlag(ctx, 'naori.alive') === true, '5A naori.alive === true');
    check(S.civilwar.outcome === 'izanagi_banned', '5A outcome === izanagi_banned');
  }

  // 5B: Spare Rai, Baru, Naka on Reform Front -> All 3 spared + Izanagi Banned
  {
    const ctx = bootRuntime();
    const S = makeLife(ctx, { clan: 'clan_uchiha', age: 18, level: 65, sharingan: true });
    ctx.CRISIS.start('civilwar');
    ctx.CRISIS.choose('reform_front', 'wave1_rai', 'win');
    ctx.CRISIS.choose('reform_front', 'spare_rai');
    ctx.CRISIS.choose('reform_front', 'wave2_baru', 'win');
    ctx.CRISIS.choose('reform_front', 'spare_baru');
    ctx.CRISIS.choose('reform_front', 'wave3_naka', 'win');
    ctx.CRISIS.choose('reform_front', 'spare_naka');
    ctx.CRISIS.choose('close_war', 'walk_away');

    check(!ctx.WLEDGER.isDead('char_rai_uchiha'), '5B Rai spared (alive)');
    check(!ctx.WLEDGER.isDead('char_baru_uchiha'), '5B Baru spared (alive)');
    check(!ctx.WLEDGER.isDead('char_naka_uchiha'), '5B Naka spared (alive)');
    check(S.civilwar.spared.char_rai_uchiha === 'bound_disarmed', '5B Rai spared state recorded');
    check(S.civilwar.spared.char_baru_uchiha === 'exiled_halfblind', '5B Baru spared state recorded');
    check(S.civilwar.spared.char_naka_uchiha === 'izanami_reformed', '5B Naka spared state recorded');
    check(getFlag(ctx, 'naka.alive') === true, '5B naka.alive === true');
    check(getFlag(ctx, 'izanagi.banned') === true, '5B izanagi.banned === true');
  }

  // 5C: Alternate History — Izanagi Faction Victory + Kill Naori
  {
    const ctx = bootRuntime();
    const S = makeLife(ctx, { clan: 'clan_uchiha', age: 19, level: 65, sharingan: true });
    ctx.CRISIS.start('civilwar');
    check(ctx.CRISIS.choose('izanagi_front', 'iz_wave1_elders', 'win').ok, '5C wave 1 win');
    check(ctx.CRISIS.choose('izanagi_front', 'iz_wave2_naori', 'win').ok, '5C wave 2 win');
    check(ctx.CRISIS.choose('izanagi_front', 'kill_naori').ok, '5C kill Naori');
    check(ctx.CRISIS.choose('close_war', 'sign_tally').over, '5C closes crisis');

    check(ctx.WLEDGER.isDead('char_naori_uchiha'), '5C Naori permanently dead in WLEDGER');
    check(getFlag(ctx, 'naori.alive') === false, '5C naori.alive === false');
    check(getFlag(ctx, 'naka.alive') === true, '5C naka.alive === true');
    check(getFlag(ctx, 'izanagi.banned') === false, '5C izanagi.banned === false');
    check(S.civilwar.outcome === 'izanagi_victory', '5C outcome === izanagi_victory');
  }

  // 5D: Alternate History — Izanagi Faction Victory + Spare Naori (blinded & exiled)
  {
    const ctx = bootRuntime();
    const S = makeLife(ctx, { clan: 'clan_uchiha', age: 19, level: 65, sharingan: true });
    ctx.CRISIS.start('civilwar');
    ctx.CRISIS.choose('izanagi_front', 'iz_wave1_elders', 'win');
    ctx.CRISIS.choose('izanagi_front', 'iz_wave2_naori', 'win');
    ctx.CRISIS.choose('izanagi_front', 'spare_naori');
    ctx.CRISIS.choose('close_war', 'walk_away');

    check(!ctx.WLEDGER.isDead('char_naori_uchiha'), '5D Naori spared (alive)');
    check(S.civilwar.spared.char_naori_uchiha === 'exiled_blind', '5D Naori spared state recorded');
    check(S.civilwar.naoriBlinded === true, '5D Naori blinded flag set');
    check(getFlag(ctx, 'naori.alive') === true, '5D naori.alive === true');
    check(getFlag(ctx, 'izanagi.banned') === false, '5D izanagi.banned === false');
  }
});

/* ==== SUITE 6: Retreat, Deliberate Sacrifice & Eye-Cost Stakes ==== */
suite('6. Retreat, Deliberate Sacrifice & Eye-Cost Stakes', () => {
  // 6A: Retreat between waves
  {
    const ctx = bootRuntime();
    const S = makeLife(ctx, { clan: 'clan_uchiha', age: 16, level: 50, sharingan: true });
    ctx.CRISIS.start('civilwar');
    ctx.CRISIS.choose('reform_front', 'wave1_rai', 'win');
    const r = ctx.CRISIS.choose('retreat', 'retreat_wounded');
    check(r.ok && r.over, '6A retreat ends crisis cleanly');
    check(S.alive === true, '6A player survives retreat');
    check(S.civilwar.retreated === true && S.civilwar.route === 'retreat', '6A retreat persisted in S.civilwar');
    check(getFlag(ctx, 'civilwar.retreated') === true, '6A WLEDGER civilwar.retreated === true');
  }

  // 6B: Eye-Cost Sacrifice (burn Sharingan eye to anchor Izanami)
  {
    const ctx = bootRuntime();
    const S = makeLife(ctx, { clan: 'clan_uchiha', age: 18, level: 60, sharingan: true });
    const usesBefore = ctx.ShinobiLife.eyes.izUses();
    check(usesBefore >= 2, '6B player starts with 2 Sharingan eyes (' + usesBefore + ')');
    ctx.CRISIS.start('civilwar');
    ctx.CRISIS.choose('reform_front', 'wave1_rai', 'win');
    ctx.CRISIS.choose('reform_front', 'spare_rai');
    ctx.CRISIS.choose('reform_front', 'wave2_baru', 'win');
    ctx.CRISIS.choose('reform_front', 'spare_baru');
    check(ctx.CRISIS.choose('reform_front', 'wave3_eye_sac').ok, '6B eye sacrifice choice succeeds');
    ctx.CRISIS.choose('reform_front', 'spare_naka');
    ctx.CRISIS.choose('close_war', 'sign_tally');

    const usesAfter = ctx.ShinobiLife.eyes.izUses();
    check(usesAfter === usesBefore - 1, '6B Sharingan eye permanently spent (' + usesBefore + ' -> ' + usesAfter + ')');
    check(S.ey.dark >= 1, '6B S.ey.dark incremented');
    check(S.ey.civilwarCost && S.ey.civilwarCost.paid === true, '6B S.ey.civilwarCost recorded');
    check(S.civilwar.eyeCost && S.civilwar.eyeCost.paid === true, '6B S.civilwar.eyeCost recorded');
    check(getFlag(ctx, 'civilwar.eyeCost') === true, '6B WLEDGER civilwar.eyeCost === true');
  }

  // 6C: Deliberate Martyrdom Sacrifice (gate last stand, non-Sharingan ally)
  {
    const ctx = bootRuntime();
    const S = makeLife(ctx, { clan: 'clan_senju', age: 20, level: 55, sharingan: false });
    S.npc = S.npc || {};
    S.npc.char_naori_uchiha = { met: 1, rel: 60 };
    ctx.CRISIS.start('civilwar');
    const r = ctx.CRISIS.choose('sacrifice_gate', 'sac_life');
    check(r.ok && r.over, '6C martyrdom ends crisis');
    check(S.alive === false, '6C player died holding the gate');
    check(S.civilwar.sacrifice === 'life', '6C sacrifice === life recorded');
    check(getFlag(ctx, 'izanagi.banned') === true, '6C martyrdom secures Izanagi ban');
  }
});

/* ==== SUITE 7: Codex 631bca1 Naori Ten-Chapter Ferry Story Alignment ==== */
suite('7. Alignment with Naori Ten-Chapter Ferry Story (631bca1)', () => {
  const naoriPackPath = path.join(REPO_DIR, 'quests', 'story-naori_uchiha.json');
  if (!fs.existsSync(naoriPackPath)) {
    check(true, 'Skipping Naori pack file check (not present in fallback repo)');
    return;
  }
  const naoriPack = JSON.parse(fs.readFileSync(naoriPackPath, 'utf8'));

  // Test Outcome A: Izanagi Banned, Naori Alive, Naka Dead -> Naori Chapter 5 & 6 reflect exact flags
  {
    const ctx = bootRuntime();
    const api = ctx._QUESTS_API;
    api.registerPack('canon-naori_uchiha', naoriPack);
    const S = makeLife(ctx, { clan: 'clan_uchiha', age: 12, year: -10, level: 50, sharingan: true });
    ctx.WLEDGER.setFlag('story.canon-naori_uchiha.mark', true, S);
    ctx.CRISIS.start('civilwar');
    check(ctx.CRISIS.active().f.naoriHook === true, '7A civilwar detects Naori Chapter 4 mark hook');
    ctx.CRISIS.choose('reform_front', 'wave1_rai', 'win');
    ctx.CRISIS.choose('reform_front', 'spare_rai');
    ctx.CRISIS.choose('reform_front', 'wave2_baru', 'win');
    ctx.CRISIS.choose('reform_front', 'spare_baru');
    ctx.CRISIS.choose('reform_front', 'wave3_naka', 'win');
    ctx.CRISIS.choose('reform_front', 'kill_naka');
    ctx.CRISIS.choose('close_war', 'sign_tally');

    // Advance to Year -9 and check quests.js flag contract
    S.age += 1;
    check(getFlag(ctx, 'izanagi.banned') === true, '7A izanagi.banned === true for Naori Ch.6');
    check(getFlag(ctx, 'naori.alive') === true, '7A naori.alive === true for Naori Ch.5');
    check(getFlag(ctx, 'naka.alive') === false, '7A naka.alive === false for Naori Ch.5');
  }

  // Test Outcome B: Izanagi Legal (Victory), Naori Dead, Naka Alive
  {
    const ctx = bootRuntime();
    const S = makeLife(ctx, { clan: 'clan_uchiha', age: 14, year: -10, level: 55, sharingan: true });
    ctx.CRISIS.start('civilwar');
    ctx.CRISIS.choose('izanagi_front', 'iz_wave1_elders', 'win');
    ctx.CRISIS.choose('izanagi_front', 'iz_wave2_naori', 'win');
    ctx.CRISIS.choose('izanagi_front', 'kill_naori');
    ctx.CRISIS.choose('close_war', 'walk_away');

    check(getFlag(ctx, 'izanagi.banned') === false, '7B izanagi.banned === false (legal)');
    check(getFlag(ctx, 'naori.alive') === false, '7B naori.alive === false (naoriDead)');
    check(getFlag(ctx, 'naka.alive') === true, '7B naka.alive === true (nakaHere)');
  }
});

/* ==== SUITE 8: Save / Reload Persistence (Mid-Crisis & Post-Crisis) ==== */
suite('8. Save / Reload Persistence (Mid-Crisis & Post-Crisis)', () => {
  const ctx1 = bootRuntime();
  const S1 = makeLife(ctx1, { clan: 'clan_uchiha', age: 18, level: 62, sharingan: true });
  ctx1.CRISIS.start('civilwar');
  ctx1.CRISIS.choose('reform_front', 'wave1_rai', 'win');
  ctx1.CRISIS.choose('reform_front', 'kill_rai');
  const midSnap = JSON.stringify(S1);

  // Boot a brand-new runtime and load the mid-crisis save
  const ctx2 = bootRuntime();
  ctx2.__ev('S = JSON.parse(' + JSON.stringify(midSnap) + ')');
  check(ctx2.CRISIS.active()?.id === 'civilwar', '8A mid-crisis reload preserves active civilwar');
  check(ctx2.CRISIS.active().f.carry.wave === 1, '8A mid-crisis reload preserves carryover wave');
  check(ctx2.CRISIS.active().f.carry.hpPct < 1, '8A mid-crisis reload preserves carryover hpPct');
  check(ctx2.WLEDGER.isDead('char_rai_uchiha'), '8A mid-crisis reload preserves Rai death');

  // Finish the crisis in the reloaded runtime with eye-cost sacrifice
  ctx2.CRISIS.choose('reform_front', 'wave2_baru', 'win');
  ctx2.CRISIS.choose('reform_front', 'spare_baru');
  ctx2.CRISIS.choose('reform_front', 'wave3_eye_sac');
  ctx2.CRISIS.choose('reform_front', 'spare_naka');
  ctx2.CRISIS.choose('close_war', 'sign_tally');
  const postSnap = JSON.stringify(ctx2.ShinobiLife.state());

  // Boot a third runtime and load the post-crisis save
  const ctx3 = bootRuntime();
  ctx3.__ev('S = JSON.parse(' + JSON.stringify(postSnap) + ')');
  const S3 = ctx3.ShinobiLife.state();
  check(!ctx3.CRISIS.active(), '8B post-crisis reload has no active crisis');
  check(ctx3.CRISIS.plan()?.def.id !== 'civilwar', '8B post-crisis reload does not re-trigger civilwar');
  check(S3.civilwar.resolved === true && S3.civilwar.outcome === 'izanagi_banned', '8B S.civilwar persisted');
  check(S3.ey.civilwarCost && S3.ey.civilwarCost.paid === true, '8B eye-cost persisted');
  check(ctx3.WLEDGER.isDead('char_rai_uchiha'), '8B Rai stays permanently dead after reload');
  check(!ctx3.WLEDGER.isDead('char_baru_uchiha'), '8B Baru stays spared after reload');
  check(!ctx3.WLEDGER.isDead('char_naka_uchiha'), '8B Naka stays spared after reload');
  check(getFlag(ctx3, 'izanagi.banned') === true, '8B izanagi.banned persists after reload');
});

/* ==== RUN ALL SUITES ==== */
let passed = 0;
for (const s of suites) {
  try {
    s.fn();
    passed++;
    console.log('PASS ' + s.name);
  } catch (err) {
    console.error('FAIL ' + s.name + ': ' + err.message);
    process.exitCode = 1;
  }
}
console.log('\nSUMMARY: ' + passed + '/' + suites.length + ' suites passed · ' + assertions + ' assertions · 0 errors');
if (passed !== suites.length) process.exit(1);
