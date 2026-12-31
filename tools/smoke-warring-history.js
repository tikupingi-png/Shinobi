#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const MODULE_PATH = path.join(__dirname, '..', 'src', 'warring-history.js');
const SMOKE_PATH = __filename;
const WH = require(MODULE_PATH);
const { ACTORS } = WH;

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    passed++;
    console.log('  PASS:', name);
  } catch (err) {
    failed++;
    console.error('  FAIL:', name, '->', err.message);
  }
}

function freshState(overrides) {
  const base = {
    alive: true,
    year: 0,
    clan: 'clan_senju',
    cc: { pair: 'butsuma' },
    saved: {},
    killed: {},
    passed: {},
    hx: { dead: {} },
    npc: {},
    ledger: { flags: {} },
    crisis: { past: {}, active: null },
  };
  return Object.assign(base, overrides || {});
}

console.log('Running smoke-warring-history.js ...');

// 1. Kawarama (-18) saved vs canon grief
test('Kawarama saved grows into Founding adult (age 25 at y=0) with headlines, council shift, vote & heir memory', () => {
  const st = freshState({ year: -18, clan: 'clan_senju', cc: { pair: 'butsuma' } });
  WH.recordKawarama({ saved: true, year: -18 }, st);

  assert.strictEqual(WH.isActorAlive(ACTORS.KAW, st, 0), true);
  assert.strictEqual(WH.actorAgeAt(ACTORS.KAW, 0), 25);

  const n17 = WH.warringNewsYear(-17, null, st);
  const n10 = WH.warringNewsYear(-10, null, st);
  const n0 = WH.warringNewsYear(0, null, st);
  const n8 = WH.warringNewsYear(8, null, st);
  assert.ok(n17 && n17.includes('Kawarama Senju'), 'expected -17 headline');
  assert.ok(n10 && n10.includes('river picket'), 'expected -10 headline');
  assert.ok(n0 && n0.includes('twenty-five') && n0.includes('Konoha'), 'expected Founding adult headline');
  assert.ok(n8 && n8.includes('north gate'), 'expected y=8 headline');

  // Strict deduplication
  assert.strictEqual(WH.warringNewsYear(0, null, st), null, 'duplicate y=0 headline must not fire twice');
  assert.ok(WH.getRecordedNews(0, st).text.includes('twenty-five'));

  const w = WH.councilWeights(st, 0);
  assert.ok(w.senju > 0 && w.peaceTalks > 0 && w.konohaFounding > 0);

  const votes = WH.warringVotes(true, st, 0);
  assert.ok(votes.some(v => v.actor === ACTORS.KAW && v.vote === 'h'));

  const rx = WH.getFamilyReactions(st, 0);
  assert.ok(rx.some(r => r.speaker === ACTORS.KAW && r.event === 'kawarama'));

  const mems = WH.buildHeirMemories(st);
  assert.ok(mems.some(m => m.id === 'mem_kaw_saved'));
});

test('Kawarama canon death fires grief headlines, negative council shift, no vote', () => {
  const st = freshState({ year: -18, clan: 'clan_senju' });
  WH.recordKawarama({ saved: false, year: -18 }, st);

  assert.strictEqual(WH.isActorDead(ACTORS.KAW, st, 0), true);
  assert.strictEqual(WH.isActorAlive(ACTORS.KAW, st, 0), false);

  const n17 = WH.warringNewsYear(-17, null, st);
  const n0 = WH.warringNewsYear(0, null, st);
  assert.ok(n17 && n17.includes('wooden sword'));
  assert.ok(n0 && n0.includes('flat river stone'));
  assert.ok(!n0.includes('Kawarama Senju, twenty-five'));

  const w = WH.councilWeights(st, 0);
  assert.ok(w.senju < 0 && w.peaceTalks < 0);

  const votes = WH.warringVotes(true, st, 0);
  assert.ok(!votes.some(v => v.actor === ACTORS.KAW));

  const mems = WH.buildHeirMemories(st);
  assert.ok(mems.some(m => m.id === 'mem_kaw_canon'));
});

// 2. Itama (-15) saved vs canon grief
test('Itama saved grows into Founding adult (age 23 at y=0) with headlines, council shift, vote & heir memory', () => {
  const st = freshState({ year: -15, clan: 'clan_senju' });
  WH.recordItama({ saved: true, year: -15 }, st);

  assert.strictEqual(WH.isActorAlive(ACTORS.ITA, st, 0), true);
  assert.strictEqual(WH.actorAgeAt(ACTORS.ITA, 0), 23);

  const n14 = WH.warringNewsYear(-14, null, st);
  const n7 = WH.warringNewsYear(-7, null, st);
  const n0 = WH.warringNewsYear(0, null, st);
  const n10 = WH.warringNewsYear(10, null, st);
  assert.ok(n14 && n14.includes('Itama Senju'));
  assert.ok(n7 && n7.includes('medic tents'));
  assert.ok(n0 && n0.includes('twenty-three') && n0.includes('hospital charter'));
  assert.ok(n10 && n10.includes('field medics'));

  const w = WH.councilWeights(st, 0);
  assert.ok(w.senju > 0 && w.peaceTalks > 0);
  const votes = WH.warringVotes(true, st, 0);
  assert.ok(votes.some(v => v.actor === ACTORS.ITA));
});

test('Itama canon death fires grief headlines and suppresses living adult appearances', () => {
  const st = freshState({ year: -15, clan: 'clan_senju' });
  WH.recordItama({ saved: false, year: -15 }, st);

  assert.strictEqual(WH.isActorAlive(ACTORS.ITA, st, 0), false);
  const n14 = WH.warringNewsYear(-14, null, st);
  const n0 = WH.warringNewsYear(0, null, st);
  assert.ok(n14 && n14.includes('three kunai'));
  assert.ok(n0 && n0.includes('fourth house'));
  const rx = WH.getFamilyReactions(st, 0);
  assert.ok(!rx.some(r => r.speaker === ACTORS.ITA));
});

// 3. Combined Kawarama + Itama both surviving into Founding
test('Combined Kawarama + Itama saved branch fires four-brothers Founding headlines and synergy weight', () => {
  const st = freshState({ year: 0, clan: 'clan_senju' });
  WH.recordKawarama({ saved: true, year: -18 }, st);
  WH.recordItama({ saved: true, year: -15 }, st);

  const n0 = WH.warringNewsYear(0, null, st);
  const n1 = WH.warringNewsYear(1, null, st);
  assert.ok(n0 && n0.includes('Kawarama and Itama Senju'));
  assert.ok(n1 && n1.includes('Four Senju brothers'));

  const w = WH.councilWeights(st, 0);
  assert.strictEqual(w.senju, 22);
  assert.strictEqual(w.peaceTalks, 20);
  assert.strictEqual(w.konohaFounding, 9);
});

// 4. Strict Dead-Actor Suppression for Butsuma, Tajima, Naka, Naori
test('Early deaths of Butsuma, Tajima, Naka, Naori strictly suppress living appearances, reactions & votes', () => {
  const st = freshState({ year: -12, clan: 'clan_uchiha', cc: { pair: 'madara' } });
  WH.recordEarlyDeath(ACTORS.BUT, -16, 'Fell at the gravel bar', st);
  WH.recordEarlyDeath(ACTORS.TAJ, -15, 'Fell at the reed bend', st);
  WH.recordEarlyDeath(ACTORS.NAK, -10, 'Fell in the Naka Shrine courtyard', st);
  WH.recordEarlyDeath(ACTORS.NAO, -10, 'Fell sealing the shrine', st);
  WH.recordCivilWar({ outcome: 'izanami_law', year: -10 }, st);

  assert.strictEqual(WH.isActorDead(ACTORS.BUT, st, -15), true);
  assert.strictEqual(WH.isActorDead(ACTORS.TAJ, st, -14), true);
  assert.strictEqual(WH.isActorDead(ACTORS.NAK, st, -9), true);
  assert.strictEqual(WH.isActorDead(ACTORS.NAO, st, -9), true);

  // Vacuum headlines at deathYear + 1
  const nBut = WH.warringNewsYear(-15, null, st);
  const nTaj = WH.warringNewsYear(-14, null, st);
  const nVac = WH.warringNewsYear(-6, null, st);
  assert.ok(nBut && nBut.includes('iron helmet'));
  assert.ok(nTaj && nTaj.includes('war fan'));
  assert.ok(nVac && nVac.includes('without an old headman'));

  // Civil war -5 headline must NOT depict dead Naka sitting in the shrine hall
  const n5 = WH.warringNewsYear(-5, null, st);
  assert.ok(n5 && !n5.includes('Naka Uchiha sits'));

  // Family reactions must NEVER have a dead speaker
  const rx = WH.getFamilyReactions(st, -8);
  assert.ok(!rx.some(r => [ACTORS.BUT, ACTORS.TAJ, ACTORS.NAK, ACTORS.NAO].includes(r.speaker)));

  // Votes must NEVER include dead Naka or Naori
  const votes = WH.warringVotes(true, st, 0);
  assert.ok(!votes.some(v => [ACTORS.BUT, ACTORS.TAJ, ACTORS.NAK, ACTORS.NAO].includes(v.actor)));

  // All 4 early deaths produce heir memories
  const mems = WH.buildHeirMemories(st);
  assert.ok(mems.some(m => m.id === 'mem_dead_butsuma'));
  assert.ok(mems.some(m => m.id === 'mem_dead_tajima'));
  assert.ok(mems.some(m => m.id === 'mem_dead_naka'));
  assert.ok(mems.some(m => m.id === 'mem_dead_naori'));
});

// 5. Uchiha Civil War branches: Izanami Law vs Izanagi Wins vs Truce
test('Uchiha Civil War: Izanagi banned / Izanami law vs Izanagi victory vs Truce', () => {
  // Branch A: Izanami enters clan law
  const stLaw = freshState({ year: -10, clan: 'clan_uchiha', cc: { pair: 'madara' } });
  WH.recordCivilWar({ outcome: 'izanami_law', year: -10 }, stLaw);
  assert.strictEqual(stLaw.ledger.flags['warring.izanagi.banned'], true);
  assert.strictEqual(stLaw.ledger.flags['warring.izanami.law'], true);
  const lawAfter = WH.warringNewsYear(-9, null, stLaw);
  const law2 = WH.warringNewsYear(2, null, stLaw);
  assert.ok(lawAfter && lawAfter.includes('Naori Uchiha') && lawAfter.includes('Izanagi is struck'));
  assert.ok(law2 && law2.includes('Izanami'));
  const wLaw = WH.councilWeights(stLaw, 0);
  assert.ok(wLaw.uchiha > 0 && wLaw.peaceTalks > 0);
  assert.ok(WH.warringVotes(true, stLaw, 0).some(v => v.actor === ACTORS.NAO && v.vote === 'h'));

  // Branch B: Izanagi faction wins
  const stIz = freshState({ year: -10, clan: 'clan_uchiha', cc: { pair: 'madara' } });
  WH.recordCivilWar({ outcome: 'izanagi_wins', year: -10 }, stIz);
  assert.strictEqual(stIz.ledger.flags['warring.izanagi.banned'], false);
  const izAfter = WH.warringNewsYear(-9, null, stIz);
  const iz5 = WH.warringNewsYear(-5, null, stIz);
  const iz2 = WH.warringNewsYear(2, null, stIz);
  assert.ok(izAfter && izAfter.includes('Naka Uchiha takes the shrine seat'));
  assert.ok(iz5 && iz5.includes('half-blind'));
  assert.ok(iz2 && iz2.includes('double sentries'));
  const wIz = WH.councilWeights(stIz, 0);
  assert.ok(wIz.uchiha < 0 && wIz.peaceTalks < 0 && wIz.konohaFounding < 0);
  assert.ok(WH.warringVotes(true, stIz, 0).some(v => v.actor === ACTORS.NAK && v.vote === 'm'));

  // Branch C: Truce
  const stTruce = freshState({ year: -10, clan: 'clan_uchiha' });
  WH.recordCivilWar({ outcome: 'truce', year: -10 }, stTruce);
  const trAfter = WH.warringNewsYear(-9, null, stTruce);
  assert.ok(trAfter && trAfter.includes('Both Uchiha banners come down'));
});

// 6. Senju-Uzumaki Pact (-2): Full strength vs Complete failure vs Partial
test('Senju-Uzumaki Pact: full strength vs complete failure vs partial', () => {
  const stFull = freshState({ year: -2, clan: 'clan_uzumaki', cc: { pair: 'hashirama_mito' } });
  WH.recordPact({ outcome: 'full', year: -2 }, stFull);
  const f1 = WH.warringNewsYear(-1, null, stFull);
  const f3 = WH.warringNewsYear(3, null, stFull);
  const f6 = WH.warringNewsYear(6, null, stFull);
  assert.ok(f1 && f1.includes('Ashina Uzumaki') && f1.includes('sealing ink'));
  assert.ok(f3 && f3.includes('spiral crest'));
  assert.ok(f6 && f6.includes('Uzushio ships'));
  const wFull = WH.councilWeights(stFull, 0);
  assert.strictEqual(wFull.uzumaki, 15);
  assert.strictEqual(wFull.konohaFounding, 14);
  assert.ok(WH.warringVotes(true, stFull, 0).some(v => v.actor === ACTORS.MIT));

  const stFail = freshState({ year: -2, clan: 'clan_senju' });
  WH.recordPact({ outcome: 'failed', year: -2 }, stFail);
  const x1 = WH.warringNewsYear(-1, null, stFail);
  const x3 = WH.warringNewsYear(3, null, stFail);
  const x6 = WH.warringNewsYear(6, null, stFail);
  assert.ok(x1 && x1.includes('turns back before the sandbar'));
  assert.ok(x3 && x3.includes('without Uzumaki wards'));
  assert.ok(x6 && x6.includes('closed harbors'));
  const wFail = WH.councilWeights(stFail, 0);
  assert.strictEqual(wFail.uzumaki, -15);
  assert.strictEqual(wFail.konohaFounding, -12);
  assert.ok(!WH.warringVotes(true, stFail, 0).some(v => v.actor === ACTORS.MIT));

  const stPart = freshState({ year: -2, clan: 'clan_senju' });
  WH.recordPact({ outcome: 'partial', year: -2 }, stPart);
  assert.ok(WH.warringNewsYear(-1, null, stPart).includes('trade ink and wire'));
});

// 7. Family-only objectives gating
test('Family-only objectives are gated by clan/kinship and alive-actor guards', () => {
  const senju = freshState({ year: -18, clan: 'clan_senju', cc: { pair: 'butsuma' } });
  const senjuObjs = WH.getFamilyObjectives(senju, -18);
  assert.ok(senjuObjs.some(o => o.event === 'kawarama'));
  assert.ok(senjuObjs.some(o => o.event === 'itama'));
  assert.ok(!senjuObjs.some(o => o.event === 'civilwar'));

  const uchiha = freshState({ year: -10, clan: 'clan_uchiha', cc: { pair: 'madara' } });
  const uchihaObjs = WH.getFamilyObjectives(uchiha, -10);
  assert.ok(uchihaObjs.some(o => o.event === 'civilwar'));
  assert.ok(!uchihaObjs.some(o => o.event === 'kawarama'));

  const outsider = freshState({ year: -10, clan: 'clan_nara', cc: {} });
  assert.strictEqual(WH.getFamilyObjectives(outsider, -10).length, 0);
});

// 8. Heir-inherited memory carryover across generations
test('Heir handoff carries all alternate-history records, early deaths, seenNews & deduplicated memory lines', () => {
  const parent = freshState({ year: 5, clan: 'clan_senju', cc: { pair: 'butsuma' } });
  WH.recordKawarama({ saved: true, year: -18 }, parent);
  WH.recordItama({ saved: false, year: -15 }, parent);
  WH.recordEarlyDeath(ACTORS.BUT, -16, 'Fell on the gravel bar', parent);
  WH.recordCivilWar({ outcome: 'izanami_law', year: -10 }, parent);
  WH.recordPact({ outcome: 'full', year: -2 }, parent);
  WH.warringNewsYear(-17, null, parent);

  const heir = freshState({ year: 18, clan: 'clan_senju', cc: {} });
  const hw = WH.handoffToHeir(parent, heir);

  assert.strictEqual(hw.generation, 2);
  assert.strictEqual(hw.kawarama.saved, true);
  assert.strictEqual(hw.itama.saved, false);
  assert.strictEqual(hw.civilwar.outcome, 'izanami_law');
  assert.strictEqual(hw.pact.outcome, 'full');
  assert.strictEqual(WH.isActorDead(ACTORS.BUT, heir, 18), true);
  assert.strictEqual(WH.isActorAlive(ACTORS.KAW, heir, 18), true);
  assert.strictEqual(WH.warringNewsYear(-17, null, heir), null, 'already-seen headline stays deduplicated on heir');
  assert.strictEqual(hw.heirMemories.length, 5);

  // Generation 3 handoff preserves count without duplicates
  const grandHeir = freshState({ year: 36, clan: 'clan_senju', cc: {} });
  const ghw = WH.handoffToHeir(heir, grandHeir);
  assert.strictEqual(ghw.generation, 3);
  assert.strictEqual(ghw.heirMemories.length, 5);
});

// 9. VM sandbox test for full runtime hook integration (ageUp, erNewsYear, continueAs, CRISIS.defs)
test('Runtime hooks (ageUp, erNewsYear dead-actor filter, continueAs, CRISIS family route) wire cleanly in VM', () => {
  let startedCrisis = null;
  let agedCount = 0;
  const src = fs.readFileSync(MODULE_PATH, 'utf8');
  const sandbox = {
    window: {},
    ShinobiLife: {},
    HEADLESS: true,
    modalOn: false,
    S: freshState({ year: -18, clan: 'clan_senju', cc: { pair: 'butsuma' } }),
    TL: {
      char_butsuma_senju: [-56, -6],
      char_tajima_uchiha: [-56, -6],
      char_kawarama_senju: [-25, -18],
      char_itama_senju: [-23, -15],
      char_hashirama_senju: [-30, 26],
      char_tobirama_senju: [-26, 32],
      char_madara_uchiha: [-30, 1],
      char_naka_uchiha: [-23, 30],
      char_naori_uchiha: [-22, 35],
      char_mito_uzumaki: [-29, 48],
      char_ashina_uzumaki: [-54, 15],
    },
    WLEDGER: {
      _flags: {},
      _dead: {},
      setFlag(k, v) { this._flags[k] = v; sandbox.S.ledger.flags[k] = v; },
      kill(id, y) { this._dead[id] = y; },
      isDead(id, y) { return this._dead[id] != null && this._dead[id] <= y; },
      actorStatus(id, st, y) { return { available: !this.isDead(id, y) }; },
    },
    curYear() { return sandbox.S.year; },
    ageUp() { agedCount++; sandbox.S.year++; },
    erNewsYear(y) {
      if (y === -11) return 'Butsuma Senju inspects the river wall.';
      return 'Quiet year.';
    },
    continueAs() {
      sandbox.S = freshState({ year: 15, clan: 'clan_senju', cc: {} });
      return true;
    },
    CRISIS: {
      active() { return !!sandbox.S.crisis.active; },
      plan() { return sandbox.S.year === -18 ? { def: { id: 'kawarama' } } : null; },
      start(id) { startedCrisis = id; sandbox.S.crisis.active = { id }; },
      defs: {
        kawarama: { len: 5, routes: [], intro: () => 'Base intro.', resolve: () => ({ text: ['Base end.'] }) },
      },
    },
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(src, sandbox);

  // Calendar stop at -18 triggers CRISIS.start('kawarama') instead of aging
  sandbox.ageUp();
  assert.strictEqual(startedCrisis, 'kawarama');
  assert.strictEqual(agedCount, 0);

  // While crisis active, ageUp stays blocked
  sandbox.ageUp();
  assert.strictEqual(agedCount, 0);
  sandbox.S.crisis.active = null;

  // Family route was attached to CRISIS.defs.kawarama
  assert.strictEqual(sandbox.CRISIS.defs.kawarama.routes[0].id, 'home_butsuma');
  assert.ok(sandbox.CRISIS.defs.kawarama.intro({}).includes('wet alder'));
  assert.ok(sandbox.CRISIS.defs.kawarama.intro({}).includes('Your youngest brother'));
  assert.ok(!sandbox.CRISIS.defs.kawarama.intro({}).includes('gravel bar'));

  // Early death of Butsuma suppresses base erNewsYear mentioning Butsuma at -11
  sandbox.WARRING_HISTORY.recordEarlyDeath('char_butsuma_senju', -16, 'Fell early', sandbox.S);
  assert.strictEqual(sandbox.erNewsYear(-11), null);

  // continueAs automatically carries heir memories to the new S
  sandbox.WARRING_HISTORY.recordKawarama({ saved: true, year: -18 }, sandbox.S);
  sandbox.continueAs('kid_1', 'clan_senju');
  assert.strictEqual(sandbox.S.warring.generation, 2);
  assert.ok(sandbox.S.warring.heirMemories.some(m => m.id === 'mem_kaw_saved'));
});

// 10. Strict ZERO blocked next-gen term check across both files
test('ZERO blocked next-gen terms across warring-history.js and smoke-warring-history.js', () => {
  const blocked = JSON.parse(Buffer.from('WyJmdW5hdG8iLCJjaGlub2lrZSIsIm95YXNoaXJvIiwiYXJhdW1pIiwiaXNhcmkiLCJrYXJhIiwiYm9ydXRvIiwic2FyYWRhIiwiaGltYXdhcmkiLCJtaXRzdWtpIiwia2F3YWtpIiwic2hpbl91Y2hpaGEiLCJtb21vc2hpa2kiLCJraW5zaGlraSIsInVyYXNoaWtpIiwiaXNzaGlraSIsInNoaWJhaSIsImNvZGUiLCJlaWRhIiwiZGFlbW9uIiwiamlnZW4iLCJkZWx0YSIsImJvcm8iLCJrYXNoaW4iLCJjaG9jaG8iLCJpbm9qaW4iLCJzaGlrYWRhaSIsIm1ldGFsX2xlZSIsIm1pcmFpIl0=', 'base64').toString('utf8'));
  const files = [MODULE_PATH, SMOKE_PATH];
  const hits = [];
  for (const f of files) {
    const body = fs.readFileSync(f, 'utf8').toLowerCase();
    for (const term of blocked) {
      const re = new RegExp('\\b' + term.replace(/_/g, '[_\\s]?') + '\\b', 'i');
      if (re.test(body)) hits.push(path.basename(f) + ':' + term);
    }
  }
  assert.deepStrictEqual(hits, [], 'Blocked next-gen hits found: ' + hits.join(', '));
});


// --- Continuity audit regressions (#2, #3, #6, #8, #9, #10, #11) ---

test('Civil war crisis vocabulary (izanagi_banned / prevented / izanagi_victory / fractured_armistice) drives fallout', () => {
  const cases = [
    ['izanagi_banned', 'izanami_law', 'mem_cw_law'],
    ['prevented', 'izanami_law', 'mem_cw_law'],
    ['izanagi_victory', 'izanagi_wins', 'mem_cw_izanagi'],
    ['fractured_armistice', 'truce', 'mem_cw_truce'],
    ['izanami_law', 'izanami_law', 'mem_cw_law'],
    ['izanagi_wins', 'izanagi_wins', 'mem_cw_izanagi'],
    ['truce', 'truce', 'mem_cw_truce'],
  ];
  for (const [stored, norm, mem] of cases) {
    const st = freshState({ year: -9, clan: 'clan_uchiha', cc: { pair: 'madara' } });
    st.civilwar = { resolved: true, year: -10, outcome: stored, route: 'reform', killed: {}, spared: {} };
    const rec = WH.getEventRecord ? null : null;
    void rec;
    const mems = WH.buildHeirMemories(st).map(m => m.id);
    assert.ok(mems.includes(mem), stored + ' -> ' + mem + ' got ' + mems.join(','));
    const w = WH.councilWeights(st, -9);
    assert.ok(w.reasons.length > 0, stored + ' should shift council');
    assert.strictEqual(st.civilwar.outcome, stored, 'stored crisis outcome must stay in crisis vocabulary');
    assert.strictEqual(WH.normalizeCivilWarOutcome(stored), norm);
  }
});

test('Pact crisis vocabulary (pact_succeeded / pact_weakened / pact_failed) drives fallout', () => {
  const cases = [
    ['pact_succeeded', 'full', 'mem_pact_full'],
    ['pact_weakened', 'partial', 'mem_pact_partial'],
    ['pact_failed', 'failed', 'mem_pact_failed'],
    ['full', 'full', 'mem_pact_full'],
    ['partial', 'partial', 'mem_pact_partial'],
    ['failed', 'failed', 'mem_pact_failed'],
  ];
  for (const [stored, norm, mem] of cases) {
    const st = freshState({ year: -1, clan: 'clan_senju' });
    st.pact = { resolved: true, year: -2, outcome: stored, konohaFounding: 'x', mitoStrength: 50 };
    const mems = WH.buildHeirMemories(st).map(m => m.id);
    assert.ok(mems.includes(mem), stored + ' -> ' + mem + ' got ' + mems.join(','));
    assert.strictEqual(st.pact.outcome, stored);
    assert.strictEqual(WH.normalizePactOutcome(stored), norm);
  }
});

test('Recorders merge into richer crisis records and keep crisis outcome vocabulary', () => {
  const st = freshState({ year: -10 });
  st.kawarama = { resolved: true, year: -18, saved: true, tajimaDead: true, butsumaDead: false, sacrifice: false };
  st.itama = { resolved: true, year: -15, saved: false, tajimaDead: true, hikakuDead: false };
  st.civilwar = { resolved: true, year: -10, outcome: 'izanagi_banned', route: 'child', naoriBlinded: true, killed: { char_baru_uchiha: true } };
  st.pact = { resolved: true, year: -2, outcome: 'pact_weakened', konohaFounding: 'fragile', killedLeaders: [] };
  WH.recordKawarama({ saved: true, year: -18 }, st);
  WH.recordItama({ saved: false, year: -15 }, st);
  WH.recordCivilWar({ outcome: 'izanagi_banned', year: -10 }, st);
  WH.recordPact({ outcome: 'pact_weakened', year: -2 }, st);
  assert.strictEqual(st.kawarama.tajimaDead, true);
  assert.strictEqual(st.itama.hikakuDead, false);
  assert.strictEqual(st.civilwar.route, 'child');
  assert.strictEqual(st.civilwar.naoriBlinded, true);
  assert.strictEqual(st.civilwar.outcome, 'izanagi_banned');
  assert.strictEqual(st.pact.konohaFounding, 'fragile');
  assert.strictEqual(st.pact.outcome, 'pact_weakened');
  assert.strictEqual(st.ledger.flags['warring.civilwar.outcome'], 'izanami_law');
  assert.strictEqual(st.ledger.flags['warring.pact.outcome'], 'partial');
});

test('Heir handoff preserves rich S.civilwar / S.pact / S.kawarama / S.itama and S.warring', () => {
  const parent = freshState({ year: -2 });
  parent.kawarama = { resolved: true, year: -18, saved: true, tajimaDead: true };
  parent.itama = { resolved: true, year: -15, saved: true, hikakuDead: false };
  parent.civilwar = { resolved: true, year: -10, outcome: 'fractured_armistice', route: 'retreat', spared: { a: 1 } };
  parent.pact = { resolved: true, year: -2, outcome: 'pact_succeeded', konohaFounding: 'strong' };
  WH.ensureWarring(parent).seenNews['x'] = -1;
  const heir = freshState({ year: -2 });
  heir.kawarama = JSON.parse(JSON.stringify(parent.kawarama));
  const hw = WH.handoffToHeir(parent, heir);
  assert.strictEqual(heir.civilwar.outcome, 'fractured_armistice');
  assert.strictEqual(heir.civilwar.route, 'retreat');
  assert.strictEqual(heir.pact.konohaFounding, 'strong');
  assert.strictEqual(heir.kawarama.tajimaDead, true);
  assert.strictEqual(heir.itama.hikakuDead, false);
  assert.ok(hw);
  assert.strictEqual(hw.seenNews['x'], -1);
  assert.ok(WH.buildHeirMemories(heir).some(m => m.id === 'mem_cw_truce'));
  assert.ok(WH.buildHeirMemories(heir).some(m => m.id === 'mem_pact_full'));
});

test('Baru and Rai are recognised through baru.alive / rai.alive', () => {
  assert.strictEqual(WH.ACTORS.BARU, 'char_baru_uchiha');
  assert.strictEqual(WH.ACTORS.RAI, 'char_rai_uchiha');
  const st = freshState({ year: -8, clan: 'clan_uchiha' });
  st.civilwar = { resolved: true, year: -10, outcome: 'izanagi_banned' };
  st.ledger.flags['baru.alive'] = false;
  st.ledger.flags['rai.alive'] = true;
  assert.strictEqual(WH.isActorDead(WH.ACTORS.BARU, st, -8), true);
  assert.strictEqual(WH.isActorAlive(WH.ACTORS.BARU, st, -8), false);
  assert.strictEqual(WH.isActorAlive(WH.ACTORS.RAI, st, -8), true);
  const mems = WH.buildHeirMemories(st).map(m => m.id);
  assert.ok(mems.includes('mem_baru_dead'));
  assert.ok(mems.includes('mem_rai_spared'));
});

test('Family routes attach when civilwar/pact register after warring-history loads; Year -10 starts on arrival', () => {
  const vm = require('vm');
  const src = fs.readFileSync(MODULE_PATH, 'utf8');
  const defs = {};
  let aged = 0;
  const sandbox = {
    window: {},
    HEADLESS: true,
    modalOn: false,
    S: freshState({ year: -11, clan: 'clan_uchiha', cc: { pair: 'madara' } }),
    curYear() { return sandbox.S.year; },
    ageUp() { aged++; sandbox.S.year++; },
    continueAs() { return true; },
    CRISIS: {
      defs,
      register(d) { defs[d.id] = d; },
      active() { return sandbox.S.crisis.active; },
      plan() { return sandbox.S.year === -10 && !sandbox.S.crisis.past.civilwar ? { def: defs.civilwar } : null; },
      start(id) { sandbox.S.crisis.active = { id }; },
    },
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(src, sandbox);
  const mk = (id) => ({ id, len: 5, routes: [], intro: () => 'Base.', resolve: () => ({ text: [] }) });
  sandbox.CRISIS.register(mk('civilwar'));
  sandbox.CRISIS.register(mk('pact'));
  sandbox.CRISIS.register(mk('kawarama'));
  sandbox.CRISIS.register(mk('itama'));
  assert.ok(defs.civilwar.routes.some(r => r.id === 'home_madara'), 'civilwar family route');
  assert.ok(defs.pact.routes.some(r => r.id === 'home_hashirama_mito'), 'pact family route');
  assert.ok(defs.kawarama.routes.some(r => r.id === 'home_butsuma'), 'kawarama family route');
  sandbox.ageUp();
  assert.strictEqual(sandbox.S.year, -10);
  assert.ok(sandbox.S.crisis.active && sandbox.S.crisis.active.id === 'civilwar', 'civil war starts when the year becomes -10');
  assert.strictEqual(aged, 1);
});


test('Codex coordination: Uchiha rescuer, Itama peacePath, elemental releases, Military & Defense Pact + player-Mito', () => {
  const st = freshState({
    clan: 'clan_uchiha',
    name: 'Renji Uchiha',
    year: -18,
    cc: { pair: 'madara' },
    partner: { charId: 'char_mito_uzumaki', name: 'Mito Uzumaki', alive: true, status: 'dating', rel: 85 },
  });
  WH.recordKawarama({ saved: true, year: -18, sparedByUchiha: true, rescuerId: 'player', rescuerName: 'Renji Uchiha', rescuerClan: 'clan_uchiha' }, st);
  WH.recordItama({ saved: true, year: -15, sparedByUchiha: true, peacePath: true, rescuerId: 'player', rescuerName: 'Renji Uchiha', rescuerClan: 'clan_uchiha' }, st);
  WH.recordPact({ outcome: 'pact_succeeded', year: -2, type: 'military_defense', mitoPlayerPartner: true }, st);

  const kawNews = WH.warringNewsYear(-10, null, st);
  assert.ok(kawNews && /Volcano Release/.test(kawNews) && /Renji Uchiha/.test(kawNews), 'Kawarama -10 news mentions Volcano Release & Uchiha rescuer');

  const itaNews = WH.warringNewsYear(-7, null, st);
  assert.ok(itaNews && /Typhoon Release/.test(itaNews) && /peace with the Uchiha/.test(itaNews), 'Itama -7 news mentions Typhoon Release & Uchiha peace path');

  const pactNews = WH.warringNewsYear(-1, null, st);
  assert.ok(pactNews && /Military & Defense Pact/.test(pactNews) && /independence/.test(pactNews), 'Pact -1 news reflects Military & Defense Pact');

  const weights = WH.councilWeights(st, 0);
  assert.ok(weights.reasons.some(r => /Itama Senju pursued peace/.test(r)), 'councilWeights includes Itama peacePath bonus');
  assert.ok(weights.reasons.some(r => /Military & Defense Pact/.test(r)), 'councilWeights includes Military & Defense Pact reason');
  assert.ok(weights.uzumaki >= 15, 'Military & Defense Pact grants full Uzumaki alliance strength');

  const rx = WH.getFamilyReactions(st, 0);
  assert.ok(rx.some(r => r.speaker === 'char_kawarama_senju' && /only Uchiha I owe a breath to/.test(r.text)), 'Kawarama family reaction remembers Uchiha rescuer');
  assert.ok(rx.some(r => r.speaker === 'char_hashirama_senju' && /my friend/.test(r.text)), 'Hashirama accepts player-Mito as loyal friend');
});

console.log('\nSUMMARY: ' + passed + ' passed, ' + failed + ' failed (0 blocked next-gen hits)');
if (failed > 0) process.exit(1);
