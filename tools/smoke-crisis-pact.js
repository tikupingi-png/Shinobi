// Standalone Node smoke test for Wave 2 Event #4: The Truce & Senju-Uzumaki Pact (Year -2)
// Loads the real origin/main game bundle (read-only) + /workspace/shinobi-wave2-pact/crisis-pact.js
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert/strict');
const { execFileSync } = require('child_process');

const PACT_FILE = path.join(__dirname, '..', 'src', 'crisis-pact.js');
const REPO_DIR = path.join(__dirname, '..');

function loadBundleHtml() {
  if (process.argv[2] && fs.existsSync(process.argv[2])) {
    return fs.readFileSync(process.argv[2], 'utf8');
  }
  const localHtml = path.join(REPO_DIR, 'index.html');
  if (fs.existsSync(localHtml)) return fs.readFileSync(localHtml, 'utf8');
  return execFileSync('git', ['-C', REPO_DIR, 'show', 'origin/main:index.html'], {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024
  });
}

const html = loadBundleHtml();
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const pactSrc = fs.readFileSync(PACT_FILE, 'utf8');

function mkEl() {
  return {
    innerHTML: '', textContent: '', value: '', style: {},
    classList: { add() {}, remove() {}, toggle() {} },
    querySelectorAll() { return []; }, querySelector() { return null; },
    getAttribute() { return null; }, insertAdjacentHTML() {},
    appendChild() {}, remove() {}
  };
}

function createGame() {
  const els = {}, store = {};
  const ctx = {
    console, Math, JSON, Date, setTimeout, clearTimeout,
    confirm: () => true,
    document: {
      getElementById: id => els[id] || (els[id] = mkEl()),
      querySelectorAll: () => [],
      querySelector: () => null,
      addEventListener() {}, removeEventListener() {},
      createElement: () => mkEl(),
      body: mkEl(), head: mkEl()
    },
    localStorage: {
      getItem: k => (k in store ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); },
      removeItem: k => { delete store[k]; }
    }
  };
  ctx.window = ctx;
  ctx.SL_HEADLESS = true;
  ctx.SL_AUTO = true;
  ctx.SL_NO_NEWLIFE = true;
  ctx.SL_DEBUG = true;
  ctx.SL_CRISIS_MANUAL = true;ctx.SL_ANYONE=true;
  vm.createContext(ctx);
  for (let s of scripts) {
    if (s.includes('ENGINE.seal();')) {
      s = s.replace('ENGINE.seal();', pactSrc + '\nwindow.__ev=function(x){return eval(x)};window.__setS=function(ns){S=ns;};ENGINE.seal();');
    }
    vm.runInContext(s, ctx);
  }
  return ctx;
}

const H = 'char_hashirama_senju';
const T = 'char_tobirama_senju';
const M = 'char_madara_uchiha';
const MI = 'char_mito_uzumaki';
const WARLORD = 'char_ws_kurogane_hagoromo';

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log('PASS:', name);
}

const g = createGame();
const G = g.ShinobiLife;
const C = g.CRISIS;
const W = g.WLEDGER;
const ev = g.__ev;

function newLifeAtYearMinus3({ clan = 'clan_senju', village = 'village_konoha', ageAtMinus2 = 18, cc = null } = {}) {
  const by = -2 - ageAtMinus2;
  const opts = { name: 'Tester', by, clan, village, sex: 'm' };
  if (cc) opts.cc = cc;
  G.newLife(opts);
  const S = G.state();
  S.age = -3 - by; // Currently Year -3; next ageUp() enters Year -2
  S.health = 100;
  S.level = ageAtMinus2 < 12 ? 10 : 65;
  S.rank = ageAtMinus2 < 12 ? 'child' : 'jonin';
  S.stats = Object.assign(S.stats || {}, { intel: 60, speed: 60, charisma: 60, strength: 60 });
  // Mark ford already resolved so Year -3 ford does not interfere when starting at Year -3
  S.ford = { resolved: true, saved: true, tobiramaDead: false };
  ev('stS();p4ensure(S)');
  W.ensure(S);
  return S;
}

function triggerPact() {
  ev('ageUp()');
  const S = G.state();
  assert.equal(S.age + S.by, -2, 'Should be at Year -2');
  assert.equal(C.active()?.id, 'pact', 'Crisis pact should be active');
  assert(C.html().includes('data-crisis="pact"'), 'Crisis HTML should render data-crisis="pact"');
  // Calendar must stay frozen on ageUp() while crisis is active
  ev('ageUp()');
  assert.equal(S.age + S.by, -2, 'Calendar must stay frozen during active crisis');
  return S;
}

function go(r, c, res = 'win') {
  const out = C.choose(r, c, res);
  assert(out.ok, 'Expected choice ' + r + '/' + c + ' to succeed, got: ' + out.reason);
  if (C.active()) {
    assert(C.html().includes('data-crisis="pact"'), 'HTML must render cleanly after ' + r + '/' + c);
  }
  return out;
}

function finishCrisis() {
  let guard = 20;
  while (C.active() && guard-- > 0) {
    assert(C.wait(), 'wait() should advance crisis clock');
  }
  assert(!C.active(), 'Crisis should finish within clock');
  assert(C.past('pact'), 'Past record for pact should exist');
  assert(!C.start('pact'), 'Completed pact must not restart');
  return G.state();
}

// 1. Year -2 trigger & zero collision with Year -3 (ford) and Year 1 (valley)
test('1. Year -2 trigger & zero collision with ford (Year -3) and valley (Year 1)', () => {
  assert.equal(C.defs.ford.year, -3);
  assert.equal(C.defs.pact.year, -2);
  assert.equal(C.defs.valley.year, 1);
  assert.notEqual(C.defs.pact.year, C.defs.ford.year);
  assert.notEqual(C.defs.pact.year, C.defs.valley.year);
  newLifeAtYearMinus3({ clan: 'clan_senju', ageAtMinus2: 18 });
  triggerPact();
  finishCrisis();
});

// 2. Clan entry: Senju, Uchiha, Uzumaki (village_uzushio), Allied clan + ineligible rejection
test('2. Clan entry (Senju, Uchiha, Uzumaki, allied) & ineligible rejection', () => {
  for (const cfg of [
    { clan: 'clan_senju', village: 'village_konoha' },
    { clan: 'clan_uchiha', village: 'village_konoha' },
    { clan: 'clan_uzumaki', village: 'village_uzushio' },
    { clan: 'clan_sarutobi', village: 'village_konoha' }
  ]) {
    newLifeAtYearMinus3({ clan: cfg.clan, village: cfg.village, ageAtMinus2: 16 });
    triggerPact();
    finishCrisis();
  }
  // Ineligible clan outside Fire/Uzushio
  newLifeAtYearMinus3({ clan: 'clan_sabaku', village: 'village_suna', ageAtMinus2: 18 });
  ev('ageUp()');
  assert.equal(C.active(), null, 'Suna clan_sabaku must not trigger pact');

  // Ineligible age (< 5)
  newLifeAtYearMinus3({ clan: 'clan_senju', village: 'village_konoha', ageAtMinus2: 3 });
  ev('ageUp()');
  assert.equal(C.active(), null, 'Age 3 child must not trigger pact');
});

// 3. Child (ages 5-11) vs Adult (ages 12+) routes, carryover HP/ch/wounds, retreat & sacrifice
test('3a. Child route (age 8): camp/watch/dispatch open, frontline combat locked', () => {
  const S = newLifeAtYearMinus3({ clan: 'clan_senju', ageAtMinus2: 8 });
  triggerPact();
  assert(!C.choose('landing', 'wave1_fight', 'win').ok, 'Child must not enter adult pier combat');
  assert(!C.choose('ambush', 'flank_tobirama', 'win').ok, 'Child must not enter adult ridge combat');
  go('watch', 'whistle');
  go('watch', 'pull_cord', 'win');
  go('watch', 'ring_bell');
  go('dispatch', 'smoke_call');
  go('dispatch', 'show_seal', 'win');
  go('dispatch', 'deliver_both');
  finishCrisis();
  assert.equal(S.pact.childRoute, true);
  assert.equal(S.pact.resolved, true);
});

test('3b. Adult route (age 18): multi-wave combat carryover HP/chakra/wounds + tactical retreat', () => {
  const S = newLifeAtYearMinus3({ clan: 'clan_uchiha', ageAtMinus2: 18 });
  triggerPact();
  go('landing', 'wave1_fight', 'win');
  const f1 = C.active().f;
  assert.equal(f1.wavesFought, 1);
  assert(f1.hp < 100 && f1.ch < 100, 'Wave 1 must reduce carryover HP and chakra');
  const hpAfterW1 = f1.hp;

  go('landing', 'wave2_fight', 'lose');
  const f2 = C.active().f;
  assert.equal(f2.wavesFought, 2);
  assert(f2.hp < hpAfterW1, 'Wave 2 must carry over and further reduce HP');
  assert(f2.wounds.length >= 1, 'Losing/fighting multiple waves must record wounds');

  // Tactical regroup recovers HP/ch without ending crisis
  const hpBeforeRegroup = f2.hp;
  go('retreat', 'regroup');
  assert(C.active(), 'Regroup must keep crisis active');
  assert(C.active().f.hp > hpBeforeRegroup, 'Regroup must recover carryover HP');

  // Tactical full withdrawal ends crisis early
  go('retreat', 'leave');
  assert(!C.active(), 'Full withdrawal must end crisis');
  assert.equal(S.pact.retreated, true);
  assert(S.pact.wavesFought >= 2);
  assert(S.pact.wounds.length >= 1);
});

test('3c. Deliberate sacrifice route kills player and protects delegation', () => {
  const S = newLifeAtYearMinus3({ clan: 'clan_uzumaki', village: 'village_uzushio', ageAtMinus2: 20 });
  triggerPact();
  go('landing', 'wave1_fight', 'win');
  go('landing', 'shield_mito');
  // Abandon/finish if player died mid-event (matches crisis-ford.js behavior)
  if (!S.alive && C.active()) C.abandon();
  assert(!S.alive, 'Deliberate sacrifice must kill the player');
  assert.equal(S.pact.sacrifice, true);
  assert(C.past('pact'), 'Crisis must resolve after sacrifice');
});

// 4. All 3 Pact Outcomes: pact_succeeded, pact_weakened, pact_failed
test('4a. Outcome: pact_succeeded writes strong Konoha founding, blood_oath Mito alliance, balanced council', () => {
  const S = newLifeAtYearMinus3({ clan: 'clan_senju', ageAtMinus2: 20 });
  triggerPact();
  go('landing', 'wave1_fight', 'win');
  go('landing', 'wave2_fight', 'win');
  go('landing', 'wave3_warlord', 'win');
  go('landing', 'spare_warlord');
  go('mediate', 'present_proof');
  go('mediate', 'terms_equal');
  go('settlers', 'settlers_fight', 'win');
  go('settlers', 'settlers_escort');
  go('endpact', 'finish');
  assert(!C.active());
  assert.equal(S.pact.outcome, 'pact_succeeded');
  assert.equal(S.pact.konohaFounding, 'strong');
  assert.equal(S.pact.mitoAlliance, 'blood_oath');
  assert.equal(S.pact.mitoStrength, 100);
  assert.equal(S.pact.councilPower, 'balanced');
  assert.equal(S.pact.settlersSaved, true);
  assert.equal(S.ledger.flags['pact.outcome'], 'pact_succeeded');
  assert.equal(S.ledger.flags['pact.success'], true);
  assert.equal(S.ledger.flags['ws.pact_success'], true);
  assert.equal(S.ledger.flags['pact.konohaFounding'], 'strong');
  assert.equal(S.ledger.flags['pact.mitoAlliance'], 'blood_oath');
  assert.equal(S.ledger.flags['pact.councilPower'], 'balanced');
});

test('4b. Outcome: pact_weakened writes fragile Konoha founding, strained Mito alliance, contested council', () => {
  const S = newLifeAtYearMinus3({ clan: 'clan_uchiha', ageAtMinus2: 19 });
  triggerPact();
  go('watch', 'chalk');
  go('watch', 'stone_skiff');
  go('mediate', 'present_proof');
  go('mediate', 'terms_senju_uzu');
  finishCrisis();
  assert.equal(S.pact.outcome, 'pact_weakened');
  assert.equal(S.pact.konohaFounding, 'fragile');
  assert.equal(S.pact.mitoAlliance, 'strained');
  assert.equal(S.pact.mitoStrength, 50);
  assert.equal(S.pact.councilPower, 'contested');
  assert.equal(S.ledger.flags['pact.outcome'], 'pact_weakened');
  assert.equal(S.ledger.flags['pact.success'], true);
  assert.equal(S.ledger.flags['ws.pact_success'], true);
});

test('4c. Outcome: pact_failed writes fractured Konoha founding, broken Mito alliance, splintered council', () => {
  const S = newLifeAtYearMinus3({ clan: 'clan_uchiha', ageAtMinus2: 19 });
  triggerPact();
  go('watch', 'whistle');
  go('mediate', 'present_proof');
  go('mediate', 'wreck_talks');
  finishCrisis();
  assert.equal(S.pact.outcome, 'pact_failed');
  assert.equal(S.pact.konohaFounding, 'fractured');
  assert.equal(S.pact.mitoAlliance, 'broken');
  assert.equal(S.pact.mitoStrength, 0);
  assert.equal(S.pact.councilPower, 'splintered');
  assert.equal(S.ledger.flags['pact.outcome'], 'pact_failed');
  assert.equal(S.ledger.flags['pact.success'], false);
  assert.equal(S.ledger.flags['ws.pact_success'], false);
});

// 5. Real Kill-or-Spare on beaten warlord AND rival faction leader
test('5. Real Kill-or-Spare permanently records deaths or spares', () => {
  // Kill Kurogane
  let S = newLifeAtYearMinus3({ clan: 'clan_senju', ageAtMinus2: 20 });
  triggerPact();
  go('landing', 'wave1_fight', 'win');
  go('landing', 'wave2_fight', 'win');
  go('landing', 'wave3_warlord', 'win');
  go('landing', 'kill_warlord');
  finishCrisis();
  assert.equal(S.pact.warlordFate, 'killed');
  assert(W.getDeath(WARLORD), 'Killed warlord must be permanently dead in WLEDGER');

  // Spare Kurogane
  S = newLifeAtYearMinus3({ clan: 'clan_senju', ageAtMinus2: 20 });
  triggerPact();
  go('landing', 'wave1_fight', 'win');
  go('landing', 'wave2_fight', 'win');
  go('landing', 'wave3_warlord', 'win');
  go('landing', 'spare_warlord');
  finishCrisis();
  assert.equal(S.pact.warlordFate, 'spared');
  assert(!W.getDeath(WARLORD), 'Spared warlord must remain alive in WLEDGER');

  // Fight beside Madara -> duel Tobirama -> Kill Tobirama => Tobirama permanently dead + pact_failed
  S = newLifeAtYearMinus3({ clan: 'clan_uchiha', ageAtMinus2: 22 });
  triggerPact();
  go('ambush', 'flank_madara');
  go('ambush', 'ridge_wave1', 'win');
  go('ambush', 'ridge_wave2_duel', 'win');
  go('ambush', 'kill_rival');
  finishCrisis();
  assert.equal(S.pact.flank, 'madara');
  assert.equal(S.pact.rivalFate, 'killed');
  assert(W.getDeath(T), 'Killed Tobirama must be permanently dead in WLEDGER');
  assert.equal(S.pact.outcome, 'pact_failed', 'Killing Tobirama at the summit must shatter the pact');

  // Fight beside Tobirama -> duel Madara -> Spare Madara => Madara alive
  S = newLifeAtYearMinus3({ clan: 'clan_senju', ageAtMinus2: 22 });
  triggerPact();
  go('ambush', 'flank_tobirama');
  go('ambush', 'ridge_wave1', 'win');
  go('ambush', 'ridge_wave2_duel', 'win');
  go('ambush', 'spare_rival');
  finishCrisis();
  assert.equal(S.pact.flank, 'tobirama');
  assert.equal(S.pact.rivalFate, 'spared');
  assert(!W.getDeath(M), 'Spared Madara must remain alive in WLEDGER');
});

// 6. Strict Zero Resurrection of Dead Leaders
test('6. Zero resurrection when Hashirama, Tobirama, Madara, and Mito are pre-killed', () => {
  const S = newLifeAtYearMinus3({ clan: 'clan_senju', ageAtMinus2: 20 });
  for (const id of [H, T, M, MI]) {
    W.recordDeath(id, { year: -3, cause: 'Fell in earlier Warring States battle', source: 'test' });
  }
  triggerPact();

  // Check intro uses fallback proxies and notes empty seats, never treats dead leaders as alive
  const introText = C.defs.pact.intro(C.ctx());
  assert(introText.includes('Empty seats mark the table'), 'Intro must acknowledge absent/dead leaders');
  assert(!introText.includes('Hashirama Senju waits'), 'Dead Hashirama must not be described as waiting');
  assert(!introText.includes('Mito Uzumaki steps down'), 'Dead Mito must not be described as stepping down');
  assert(!introText.includes('Madara Uchiha watches'), 'Dead Madara must not be described as watching');

  // Check ambush route flank scene uses proxies (Tōka / Izuna / Hikaku), never dead Tobirama/Madara
  const sc = C.scene('ambush');
  assert(sc && sc.text, 'Ambush scene should render');
  assert(!sc.text.includes('Tobirama Senju'), 'Dead Tobirama must not appear in ambush scene');
  assert(!sc.text.includes('Madara Uchiha'), 'Dead Madara must not appear in ambush scene');

  go('ambush', 'flank_tobirama');
  go('ambush', 'ridge_wave1', 'win');
  go('ambush', 'ridge_wave2_duel', 'win');
  go('ambush', 'spare_rival');
  go('mediate', 'invoke_ford', 'win');
  go('mediate', 'terms_military');
  finishCrisis();
  assert.equal(S.pact.type, 'military_defense', 'Dead principals must use military_defense pact type');
  assert.equal(S.pact.hashiramaMitoMarriage, false, 'Dead principals must not record Hashirama-Mito marriage');

  // Verify ALL 4 remain permanently dead in WLEDGER (zero resurrection!)
  for (const id of [H, T, M, MI]) {
    assert(W.getDeath(id), id + ' must remain dead in WLEDGER');
    assert.equal(W.actorStatus(id).state, 'dead', id + ' actorStatus must remain dead');
  }
  // Verify resolve text does not claim dead leaders clasped forearms
  const rec = C.past('pact');
  const joined = rec.text.join(' ');
  assert(!joined.includes('Hashirama Senju'), 'Dead Hashirama must not appear in aftermath');
  assert(!joined.includes('Mito Uzumaki'), 'Dead Mito must not appear in aftermath');
  assert(!joined.includes('Madara Uchiha'), 'Dead Madara must not appear in aftermath');
});

// 7. Save / Reload mid-crisis and post-crisis in a brand new VM instance
test('7. Save / Reload mid-crisis and post-crisis preserves exact state', () => {
  const S = newLifeAtYearMinus3({ clan: 'clan_uzumaki', village: 'village_uzushio', ageAtMinus2: 20 });
  triggerPact();
  go('landing', 'wave1_fight', 'win');
  go('landing', 'wave2_fight', 'win');
  const snapMid = JSON.stringify(S);
  const expectedT = C.active().t;
  const expectedHp = C.active().f.hp;
  const expectedCh = C.active().f.ch;
  const expectedWaves = C.active().f.wavesFought;

  // Fresh VM instance (simulating full page reload)
  const g2 = createGame();
  const parsedMid = JSON.parse(snapMid);
  g2.__setS(parsedMid);
  assert.equal(g2.CRISIS.active()?.id, 'pact', 'Reloaded VM must restore active pact crisis');
  assert.equal(g2.CRISIS.active().t, expectedT, 'Reloaded tick must match');
  assert.equal(g2.CRISIS.active().f.hp, expectedHp, 'Reloaded carryover HP must match');
  assert.equal(g2.CRISIS.active().f.ch, expectedCh, 'Reloaded carryover chakra must match');
  assert.equal(g2.CRISIS.active().f.wavesFought, expectedWaves, 'Reloaded wavesFought must match');
  assert(g2.CRISIS.html().includes('data-crisis="pact"'), 'Reloaded VM must render crisis HTML');

  // Finish crisis in reloaded VM
  assert(g2.CRISIS.choose('landing', 'wave3_warlord', 'win').ok);
  assert(g2.CRISIS.choose('landing', 'spare_warlord').ok);
  assert(g2.CRISIS.choose('mediate', 'present_proof').ok);
  assert(g2.CRISIS.choose('mediate', 'terms_equal').ok);
  assert(g2.CRISIS.choose('endpact', 'finish').ok);
  assert(!g2.CRISIS.active(), 'Reloaded crisis must finish cleanly');
  const S2 = g2.ShinobiLife.state();
  assert.equal(S2.pact.outcome, 'pact_succeeded');

  // Post-crisis reload into a third fresh VM
  const snapPost = JSON.stringify(S2);
  const g3 = createGame();
  g3.__setS(JSON.parse(snapPost));
  assert.equal(g3.CRISIS.active(), null);
  assert.equal(g3.CRISIS.past('pact')?.end, 'pact_succeeded');
  assert.equal(g3.ShinobiLife.state().pact.outcome, 'pact_succeeded');
  assert.equal(g3.CRISIS.start('pact'), false, 'Post-reload completed pact must not restart');
});

// 8. Zero Boruto check
test('8. Zero Boruto terms in crisis-pact.js', () => {
  const borutoRe = /\b(boruto|sarada|mitsuki|kawaki|jigen|isshiki|momoshiki|kinshiki|kara|eida|daemon|amado|himawari|shikadai|inojin|chocho|metal\s+lee|sumire|kashin\s+koji|baryon|shinju)\b/i;
  const match = pactSrc.match(borutoRe);
  assert.equal(match, null, 'Found forbidden Boruto term: ' + (match && match[0]));
});

// 9. Codex coordination: Military & Defense Pact achieves full pact without Hashirama marrying Mito
test('9. Military & Defense Pact achieves full pact_succeeded without marriage', () => {
  const S = newLifeAtYearMinus3({ clan: 'clan_senju', ageAtMinus2: 20 });
  triggerPact();
  go('landing', 'wave1_fight', 'win');
  go('landing', 'wave2_fight', 'win');
  go('landing', 'wave3_warlord', 'win');
  go('landing', 'spare_warlord');
  go('mediate', 'present_proof');
  go('mediate', 'terms_military');
  go('endpact', 'finish');
  assert.equal(S.pact.outcome, 'pact_succeeded');
  assert.equal(S.pact.type, 'military_defense');
  assert.equal(S.pact.uzushioDefenseGuaranteed, true);
  assert.equal(S.pact.hashiramaMitoMarriage, false);
  assert.equal(S.pact.mitoStrength, 100);
  assert.equal(S.ledger.flags['pact.success'], true);
  assert.equal(S.ledger.flags['ws.pact_success'], true);
  assert.equal(S.ledger.flags['pact.type'], 'military_defense');
  assert.equal(S.ledger.flags['pact.uzushioDefenseGuaranteed'], true);
  assert.equal(S.ledger.flags['pact.hashiramaMitoMarriage'], false);
  assert.equal(S.ledger.flags['mito.rescuerId'], 'player');
  assert.equal(S.ledger.flags['hashirama.alive'], true);
  assert.equal(S.ledger.flags['mito.alive'], true);
});

// 10. Codex coordination: Player dating/married to Mito — Hashirama accepts as loyal friend, no forced marriage
test('10. Player dating/married to Mito preserves partner, hides marriage option, and Hashirama stays loyal friend', () => {
  const S = newLifeAtYearMinus3({ clan: 'clan_senju', ageAtMinus2: 20 });
  S.partner = { charId: MI, name: 'Mito Uzumaki', alive: true, status: 'married', rel: 92 };
  triggerPact();
  go('landing', 'wave1_fight', 'win');
  go('landing', 'wave2_fight', 'win');
  go('landing', 'wave3_warlord', 'win');
  go('landing', 'spare_warlord');
  go('mediate', 'present_proof');
  const medChoices = C.choices('mediate').map(c => c.id);
  assert(!medChoices.includes('terms_equal'), 'Marriage Alliance must be hidden when player is with Mito');
  assert(medChoices.includes('terms_military'), 'Military & Defense Pact must be offered when player is with Mito');
  go('mediate', 'terms_military');
  go('endpact', 'finish');
  assert.equal(S.partner.charId, MI, 'Player partner Mito must remain intact');
  assert.equal(S.partner.status, 'married', 'Player marriage to Mito must not be overwritten');
  assert.equal(S.pact.outcome, 'pact_succeeded');
  assert.equal(S.pact.type, 'military_defense');
  assert.equal(S.pact.hashiramaMitoMarriage, false);
  assert.equal(S.pact.uzushioDefenseGuaranteed, true);
  assert.equal(S.pact.mitoPlayerPartner, true);
  assert.equal(S.pact.hashiramaLoyalFriend, true);
  assert.equal(S.ledger.flags['mito.playerPartner'], true);
  assert.equal(S.ledger.flags['hashirama.loyalFriend'], true);
  assert.equal(S.ledger.flags['pact.hashiramaMitoMarriage'], false);
  const rec = C.past('pact');
  assert(rec && rec.text.join(' ').includes('loyal friend'), 'Resolve text notes Hashirama remains a loyal friend');
});

console.log('\nALL ' + passed + ' SMOKE CHECKS PASSED (0 errors, 0 Boruto).');
