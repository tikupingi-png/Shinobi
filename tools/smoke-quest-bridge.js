#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const PATHS = {
  familyGraph: '/workspace/shinobi-family-graph/extended-family.json',
  saveableDeaths: '/workspace/shinobi-saveable-deaths/saveable-deaths.json',
  worldLedger: '/workspace/shinobi-world-ledger/src/world-ledger.js',
  dataJs: '/workspace/shinobi-world-ledger/data.js',
  questsJs: '/workspace/shinobi-quest-engine/src/quests.js',
  bridgeJs: '/workspace/shinobi-quest-bridge/quest-continuity-bridge.js'
};

let passed = 0;
let failed = 0;
const suiteResults = [];

function runSuite(name, fn) {
  let suitePassed = 0;
  const ok = (cond, msg) => {
    assert.ok(cond, msg);
    suitePassed++;
    passed++;
  };
  const eq = (a, b, msg) => {
    assert.strictEqual(a, b, msg || ('Expected ' + JSON.stringify(b) + ', got ' + JSON.stringify(a)));
    suitePassed++;
    passed++;
  };
  try {
    fn({ ok, eq });
    suiteResults.push({ name, status: 'PASS', assertions: suitePassed });
    console.log('  [PASS] ' + name + ' (' + suitePassed + ' assertions)');
  } catch (err) {
    failed++;
    suiteResults.push({ name, status: 'FAIL', error: err.message });
    console.error('  [FAIL] ' + name + ': ' + err.message);
  }
}

function createBrowserSandbox() {
  const timers = [];
  const docEl = {
    innerHTML: '',
    textContent: '',
    style: {},
    classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
    addEventListener() {},
    querySelector() { return null; },
    querySelectorAll() { return []; },
    appendChild() {},
    setAttribute() {}
  };
  const sandbox = {
    console,
    Math,
    Date,
    JSON,
    Object,
    Array,
    String,
    Number,
    Boolean,
    RegExp,
    Map,
    Set,
    Error,
    parseInt,
    parseFloat,
    isNaN,
    setTimeout(fn) { timers.push(fn); return timers.length; },
    clearTimeout() {},
    ShinobiLife: {},
    S: null,
    D: {},
    CHAR: {},
    document: {
      getElementById() { return null; },
      querySelector() { return null; },
      querySelectorAll() { return []; },
      createElement() { return Object.assign({}, docEl); },
      body: Object.assign({}, docEl),
      head: Object.assign({}, docEl),
      addEventListener() {}
    },
    localStorage: {
      _m: Object.create(null),
      getItem(k) { return this._m[k] != null ? this._m[k] : null; },
      setItem(k, v) { this._m[k] = String(v); },
      removeItem(k) { delete this._m[k]; }
    },
    curYear(s) {
      s = s || sandbox.S;
      if (!s) return 0;
      if (typeof s.year === 'number') return s.year;
      return (s.by != null ? s.by : 62) + (s.age || 0);
    },
    canonAlive(id, y) {
      const c = sandbox.CHAR && sandbox.CHAR[id];
      if (!c) return true;
      const yr = y == null ? sandbox.curYear(sandbox.S) : y;
      if (c.dy != null && yr >= c.dy) return false;
      if (c.by != null && yr < c.by) return false;
      return true;
    },
    charMeetable(c, y) {
      const id = c && c.id ? c.id : c;
      return sandbox.canonAlive(id, y);
    }
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  sandbox.self = sandbox;
  vm.createContext(sandbox);

  // Load real data.js (CHAR)
  const dataCode = fs.readFileSync(PATHS.dataJs, 'utf8');
  vm.runInContext(dataCode, sandbox, { filename: 'data.js' });
  // Ensure CHAR alias is populated if data.js defines D.chars or CHAR
  if ((!sandbox.CHAR || !Object.keys(sandbox.CHAR).length) && sandbox.D && sandbox.D.chars) {
    sandbox.CHAR = sandbox.D.chars;
  }

  // Load real world-ledger.js
  vm.runInContext(fs.readFileSync(PATHS.worldLedger, 'utf8'), sandbox, { filename: 'world-ledger.js' });

  // Load real quests.js
  vm.runInContext(fs.readFileSync(PATHS.questsJs, 'utf8'), sandbox, { filename: 'quests.js' });

  // Load quest-continuity-bridge.js
  vm.runInContext(fs.readFileSync(PATHS.bridgeJs, 'utf8'), sandbox, { filename: 'quest-continuity-bridge.js' });

  return sandbox;
}

const familyPack = JSON.parse(fs.readFileSync(PATHS.familyGraph, 'utf8'));
const saveablePack = JSON.parse(fs.readFileSync(PATHS.saveableDeaths, 'utf8'));

console.log('=== Shindai Quest Continuity Bridge Smoke Test ===');

// ----------------------------------------------------------------------------
// SUITE 1: Real Pack Loading, Indexing & Hard NO_BORUTO Filter
// ----------------------------------------------------------------------------
runSuite('Suite 1: Real Pack Loading, Wiring & NO_BORUTO Filter', ({ ok, eq }) => {
  const sb = createBrowserSandbox();
  ok(!!sb.WLEDGER, 'window.WLEDGER loaded from src/world-ledger.js');
  ok(!!sb._QUESTS_API, 'window._QUESTS_API loaded from src/quests.js');
  ok(!!sb.QBRIDGE, 'window.QBRIDGE exposed in browser sandbox');
  ok(sb.ShinobiLife.questBridge === sb.QBRIDGE, 'window.ShinobiLife.questBridge aliases window.QBRIDGE');

  const initRes = sb.QBRIDGE.init({
    familyGraph: familyPack,
    saveableDeaths: saveablePack
  });
  eq(initRes.ok, true, 'init returns ok: true');
  eq(initRes.familyTrees, 12, '12 canon family trees indexed');
  eq(initRes.familyNodes, 77, '77 canon family nodes indexed');
  eq(initRes.saveableDeaths, 33, '33 saveable canon death quests indexed');
  eq(initRes.borutoStripped.family, 0, '0 Boruto nodes in clean extended-family.json');
  eq(initRes.borutoStripped.saveableDeaths, 0, '0 Boruto quests in clean saveable-deaths.json');
  eq(initRes.wiredLedger, true, 'WLEDGER wired');
  eq(initRes.wiredQuestEngine, true, 'src/quests.js wired');
  eq(initRes.canonAliveHooked, true, 'canonAlive hooked');
  ok(!!sb._QUESTS_API.getPack('saveable_deaths'), 'saveable_deaths registered into src/quests.js');

  // Poison test: inject Boruto entries and confirm 100% stripped
  const poisonedFamily = JSON.parse(JSON.stringify(familyPack));
  const firstTreeKey = Object.keys(poisonedFamily.canonTrees)[0];
  poisonedFamily.canonTrees[firstTreeKey].nodes.push(
    { id: 'char_boruto_uzumaki', name: 'Boruto Uzumaki', sex: 'M', parents: ['char_naruto_uzumaki'] },
    { id: 'char_kawaki', name: 'Kawaki', sex: 'M', parents: [] }
  );
  const poisonedDeaths = JSON.parse(JSON.stringify(saveablePack));
  poisonedDeaths.quests.push(
    { id: 'SCD-BORUTO-01', title: 'Stop Isshiki Otsutsuki & Kara', targetNpcIds: ['char_jigen'], allowStranger: false, worldLedgerKey: 'canon_death_jigen', timelines: ['naruto'], requiresConnection: [] },
    { id: 'SCD-BORUTO-02', title: 'Defeat Shin Uchiha', targetNpcIds: ['bb_shin_uchiha'], allowStranger: false, worldLedgerKey: 'canon_death_shin', timelines: ['naruto'], requiresConnection: [] }
  );

  const poisonInit = sb.QBRIDGE.init({
    familyGraph: poisonedFamily,
    saveableDeaths: poisonedDeaths
  });
  eq(poisonInit.borutoStripped.family, 2, 'NO_BORUTO stripped 2 poisoned family nodes');
  eq(poisonInit.borutoStripped.saveableDeaths, 2, 'NO_BORUTO stripped 2 poisoned saveable deaths');
  eq(poisonInit.familyNodes, 77, 'familyNodes remains 77 after Boruto strip');
  eq(poisonInit.saveableDeaths, 33, 'saveableDeaths remains 33 after Boruto strip');
  eq(sb.QBRIDGE.getSaveableDeath('SCD-BORUTO-01'), null, 'Boruto quest lookup returns null');
  eq(sb.QBRIDGE.NO_BORUTO.test('Momoshiki Karma Baryon'), true, 'NO_BORUTO detects Momoshiki/Karma/Baryon');
});

// ----------------------------------------------------------------------------
// SUITE 2: deriveExtendedFamily & hasFamilyTie (Uncles/Aunts/Cousins/Dynamic Kids)
// ----------------------------------------------------------------------------
runSuite('Suite 2: deriveExtendedFamily & hasFamilyTie (Canon + Dynamic NPC Kids)', ({ ok, eq }) => {
  const sb = createBrowserSandbox();
  sb.QBRIDGE.init({ familyGraph: familyPack, saveableDeaths: saveablePack });

  // Tiku's Tobirama's Son worked trace
  const S = {
    myNode: 'player_tobirama_son',
    name: 'Kenji Senju',
    sex: 'M',
    clan: 'Senju',
    by: -10,
    age: 18,
    parents: ['char_tobirama_senju'],
    npc: {},
    tree: {
      // Dynamic NPC kid born to Hashirama's brother Itama (dynamic cousin for player!)
      dyn_itama_kid: {
        id: 'dyn_itama_kid',
        name: 'Haru Senju',
        sex: 'M',
        parents: ['char_itama_senju']
      }
    },
    kids: [
      { id: 'player_kid_1', name: 'Aoi Senju', sex: 'F' }
    ]
  };
  sb.S = S;

  const derived = sb.QBRIDGE.deriveExtendedFamily(S, 'player_tobirama_son');
  eq(derived.relatives.get('char_tobirama_senju').relation, 'parent', 'Tobirama is parent');
  eq(derived.relatives.get('char_butsuma_senju').relation, 'grandparent', 'Butsuma is grandparent');
  eq(derived.relatives.get('char_hashirama_senju').relation, 'uncle', 'Hashirama is uncle');
  eq(derived.relatives.get('char_mito_uzumaki').relation, 'aunt', 'Mito is aunt by marriage');
  eq(derived.relatives.get('char_kawarama_senju').relation, 'uncle', 'Kawarama is uncle');
  eq(derived.relatives.get('char_itama_senju').relation, 'uncle', 'Itama is uncle');
  eq(derived.relatives.get('char_tsunade_senju').relation, 'cousin', 'Tsunade is cousin (first once removed)');
  eq(derived.relatives.get('char_nawaki_senju').relation, 'cousin', 'Nawaki is cousin (first once removed)');
  eq(derived.relatives.get('dyn_itama_kid').relation, 'cousin', 'Dynamic NPC kid of uncle Itama is cousin');
  eq(derived.relatives.get('dyn_itama_kid').viaDynamicKid, true, 'viaDynamicKid flagged true for dynamic NPC kid');
  eq(derived.relatives.get('player_kid_1').relation, 'child', 'Player dynamic kid is child');

  // Cross-pack ID normalization: gen:kawarama_senju -> char_kawarama_senju
  const tieKaw = sb.QBRIDGE.hasFamilyTie(S, 'player_tobirama_son', 'gen:kawarama_senju');
  eq(tieKaw.linked, true, 'hasFamilyTie bridges gen:kawarama_senju -> char_kawarama_senju');
  eq(tieKaw.tied, true, 'tied alias matches linked');
  eq(tieKaw.relation, 'uncle', 'gen:kawarama_senju is uncle');
  eq(tieKaw.saveTieWeight, 75, 'uncle saveTieWeight is 75');
  eq(tieKaw.rescueHook, 'kin_vanguard_intervention', 'uncle rescueHook is kin_vanguard_intervention');

  // Virtual bridge alias: gen:hizashi_hyuga -> bridge_hyuga_hizashi (Hinata's uncle!)
  const tieHizashi = sb.QBRIDGE.hasFamilyTie(S, 'char_hinata_hyuga', 'gen:hizashi_hyuga');
  eq(tieHizashi.linked, true, 'Hinata has family tie to gen:hizashi_hyuga via bridge_hyuga_hizashi');
  eq(tieHizashi.relation, 'uncle', 'Hizashi is Hinata uncle');

  // Non-relative check
  const tieStranger = sb.QBRIDGE.hasFamilyTie(S, 'player_tobirama_son', 'char_madara_uchiha');
  eq(tieStranger.linked, false, 'Madara Uchiha has no family tie to Tobirama son');
  eq(tieStranger.saveTieWeight, 0, 'Non-relative saveTieWeight is 0');
});

// ----------------------------------------------------------------------------
// SUITE 3: Strict allowStranger: false & requiresConnection Enforcement
// ----------------------------------------------------------------------------
runSuite('Suite 3: Strict allowStranger: false & requiresConnection Gate', ({ ok, eq }) => {
  const sb = createBrowserSandbox();
  sb.QBRIDGE.init({ familyGraph: familyPack, saveableDeaths: saveablePack });

  // Complete stranger in Warring States year -4 (Izuna canon death year)
  const strangerState = {
    myNode: 'player_stranger',
    name: 'Random Ronin',
    sex: 'M',
    clan: 'Civilian',
    by: -22,
    age: 18, // curYear = -4 (ws / warring)
    npc: {},
    parents: []
  };
  sb.S = strangerState;

  const izunaCheckStranger = sb.QBRIDGE.canTriggerSaveableDeath(strangerState, 'SCD-WS-05');
  eq(izunaCheckStranger.eligible, false, 'Stranger strictly blocked from saving Izuna');
  eq(izunaCheckStranger.reason, 'no_connection_stranger_blocked', 'Reason is no_connection_stranger_blocked');
  eq(izunaCheckStranger.allowStranger, false, 'allowStranger reported false');

  const eligibleForStranger = sb.QBRIDGE.getEligibleSaveableDeaths(strangerState, -4);
  eq(eligibleForStranger.length, 0, 'Stranger gets 0 eligible saveable deaths');

  // Low bond (met, rel 30 < 60) still blocked!
  strangerState.npc.char_izuna_uchiha = { met: 1, rel: 30, st: 'friend', alive: true };
  const lowBondCheck = sb.QBRIDGE.canTriggerSaveableDeath(strangerState, 'char_izuna_uchiha');
  eq(lowBondCheck.eligible, false, 'Low bond (30 < 60) still blocked');

  // Raise bond to 65 -> unlocked via closeBond!
  strangerState.npc.char_izuna_uchiha.rel = 65;
  const highBondCheck = sb.QBRIDGE.canTriggerSaveableDeath(strangerState, 'char_izuna_uchiha');
  eq(highBondCheck.eligible, true, 'Close bond (65 >= 60) unlocks Save Izuna');
  eq(highBondCheck.matchedRules[0].type, 'closeBond', 'Matched via closeBond rule');

  // Extended family tie unlocks Kawarama (gen:kawarama_senju) in year -38 even without sameClan!
  const nephewState = {
    myNode: 'player_nephew',
    name: 'Tobirama Son',
    sex: 'M',
    clan: 'Uzumaki', // different clan to prove family tie alone unlocks it!
    by: -52,
    age: 14, // curYear = -38
    parents: ['char_tobirama_senju'],
    npc: {}
  };
  sb.S = nephewState;
  const kawCheck = sb.QBRIDGE.canTriggerSaveableDeath(nephewState, 'SCD-WS-01');
  eq(kawCheck.eligible, true, 'Extended family tie (uncle) unlocks Save Kawarama');
  eq(kawCheck.matchedRules[0].type, 'family', 'Matched via family rule');
  eq(kawCheck.matchedRules[0].relation, 'uncle', 'Matched relation is uncle');
});

// ----------------------------------------------------------------------------
// SUITE 4: alive_saved Path, canonAlive Protection & Once-Only Rewards
// ----------------------------------------------------------------------------
runSuite('Suite 4: alive_saved Path, canonAlive Protection & Once-Only Rewards', ({ ok, eq }) => {
  const sb = createBrowserSandbox();
  sb.QBRIDGE.init({ familyGraph: familyPack, saveableDeaths: saveablePack });

  // Give CHAR.char_izuna_uchiha a canon death year of -4
  sb.CHAR.char_izuna_uchiha = Object.assign({ id: 'char_izuna_uchiha', name: 'Izuna Uchiha', by: -28, dy: -4 }, sb.CHAR.char_izuna_uchiha || {});

  const S = {
    myNode: 'player_uchiha',
    name: 'Ren Uchiha',
    sex: 'M',
    clan: 'Uchiha',
    by: -22,
    age: 18, // year = -4
    qCredits: 0,
    ryo: 100,
    xp: 0,
    rep: 0,
    npc: {
      char_izuna_uchiha: { met: 1, rel: 70, st: 'friend', alive: true }
    }
  };
  sb.S = S;

  const res1 = sb.QBRIDGE.resolveSaveableDeath(S, 'SCD-WS-05', 'alive_saved', { year: -4 });
  eq(res1.ok, true, 'resolveSaveableDeath(alive_saved) succeeds');
  eq(res1.outcome, 'alive_saved', 'outcome is alive_saved');
  eq(res1.rewardsApplied, true, 'rewards applied on first resolution');
  ok(!!S.saved.char_izuna_uchiha, 'S.saved.char_izuna_uchiha populated');
  eq(S.ledger.savedCanon.canon_death_izuna_uchiha.worldLedgerState, 'alive_saved', 'S.ledger.savedCanon marked alive_saved');
  eq(S.quests.savedDeaths['SCD-WS-05'].outcome, 'alive_saved', 'S.quests.savedDeaths recorded');
  ok(S.qCredits > 0, 'Quest Credits awarded');
  ok(S.npc.char_izuna_uchiha.rel > 70, 'followUpBondBonus applied');

  // Once-only reward guard on duplicate call
  const qcBefore = S.qCredits;
  const res2 = sb.QBRIDGE.resolveSaveableDeath(S, 'SCD-WS-05', 'alive_saved', { year: -4 });
  eq(res2.alreadyResolved, true, 'duplicate alive_saved returns alreadyResolved: true');
  eq(S.qCredits, qcBefore, 'No double rewards on duplicate resolve');

  // canonAlive keeps Izuna alive past canon death year (-4 -> year 10)!
  eq(sb.canonAlive('char_izuna_uchiha', 10), true, 'canonAlive returns true for alive_saved character past dy');
  const actorState = sb.QBRIDGE.evaluateQuestActorState(S, 'char_izuna_uchiha', 10);
  eq(actorState.state, 'alive_saved', 'evaluateQuestActorState returns alive_saved');
  eq(actorState.dead, false, 'actorState.dead is false');

  // WLEDGER recorded canon_death_averted event
  const evs = sb.WLEDGER.eventsFor('char_izuna_uchiha', S);
  ok(evs.some((e) => e.type === 'canon_death_averted'), 'WLEDGER recorded canon_death_averted event');
});

// ----------------------------------------------------------------------------
// SUITE 5: dead_canon Path, Permanent Death, Zero-Resurrection & Aftermath Routing
// ----------------------------------------------------------------------------
runSuite('Suite 5: dead_canon Path, Permanent Ledger Death & Family Grief', ({ ok, eq }) => {
  const sb = createBrowserSandbox();
  sb.QBRIDGE.init({ familyGraph: familyPack, saveableDeaths: saveablePack });

  const S = {
    myNode: 'player_senju',
    name: 'Koji Senju',
    sex: 'M',
    clan: 'Senju',
    by: -52,
    age: 14, // year = -38
    parents: ['char_tobirama_senju'],
    npc: {
      'gen:kawarama_senju': { met: 1, rel: 75, st: 'family', alive: true },
      char_kawarama_senju: { met: 1, rel: 75, st: 'family', alive: true }
    },
    quests: {
      v: 1,
      active: {
        'Q-SENJU-PATROL': { id: 'Q-SENJU-PATROL', actors: ['char_kawarama_senju'], step: 1 }
      },
      resolved: {},
      flags: {},
      claimedRewards: {},
      awakenings: {},
      consequences: []
    }
  };
  sb.S = S;

  const failRes = sb.QBRIDGE.resolveSaveableDeath(S, 'SCD-WS-01', 'dead_canon', { year: -38 });
  eq(failRes.ok, true, 'resolveSaveableDeath(dead_canon) succeeds');
  eq(failRes.outcome, 'dead_canon', 'outcome is dead_canon');
  eq(sb.WLEDGER.isDead('gen:kawarama_senju', -35, S), true, 'WLEDGER.isDead(gen:kawarama_senju) === true');
  eq(sb.WLEDGER.isDead('char_kawarama_senju', -35, S), true, 'WLEDGER.isDead(char_kawarama_senju) === true');
  eq(S.npc.char_kawarama_senju.dead, 1, 'S.npc.char_kawarama_senju.dead === 1');
  eq(S.npc.char_kawarama_senju.alive, false, 'S.npc.char_kawarama_senju.alive === false');
  eq(S.quests.flags['dead.char_kawarama_senju'], true, 'S.quests.flags dead flag set');
  ok(!!S.quests.deadActors.char_kawarama_senju, 'S.quests.deadActors populated');
  eq(sb.canonAlive('char_kawarama_senju', -35), false, 'canonAlive returns false for dead_canon');

  // Active quest routed to aftermath
  eq(failRes.aftermathRoutedCount, 1, '1 active quest routed to aftermath');
  ok(!!S.quests.aftermathRoutes['Q-SENJU-PATROL'], 'aftermathRoutes records Q-SENJU-PATROL');
  eq(S.quests.active['Q-SENJU-PATROL'].aftermathRouted, true, 'active quest flagged aftermathRouted');

  // Extended family grief reactions propagated to Hashirama, Tobirama, Butsuma
  ok(failRes.familyReactionsCount >= 3, 'Surviving extended family received grief reactions');
  const hashiRx = sb.WLEDGER.getReactionsFor('char_hashirama_senju', S);
  ok(hashiRx.some((r) => r.type === 'kin_grief'), 'Hashirama received kin_grief reaction');

  // Zero-resurrection guard: cannot save or re-trigger after dead_canon!
  const resAttempt = sb.QBRIDGE.resolveSaveableDeath(S, 'SCD-WS-01', 'alive_saved', { year: -37, skipConnectionCheck: true });
  eq(resAttempt.ok, false, 'Resurrection attempt rejected');
  eq(resAttempt.reason, 'cannot_resurrect_dead_actor', 'Rejection reason is cannot_resurrect_dead_actor');

  const retrigger = sb.QBRIDGE.canTriggerSaveableDeath(S, 'SCD-WS-01', { year: -37 });
  eq(retrigger.eligible, false, 'Cannot re-trigger resolved dead_canon quest');

  // deriveExtendedFamily reflects dead status
  const fam = sb.QBRIDGE.deriveExtendedFamily(S, 'player_senju');
  eq(fam.relatives.get('char_kawarama_senju').dead, true, 'deriveExtendedFamily marks Kawarama dead');
  eq(fam.relatives.get('char_kawarama_senju').alive, false, 'deriveExtendedFamily marks Kawarama alive: false');
});

// ----------------------------------------------------------------------------
// SUITE 6: onQuestEvent, Export/Import Round-Trip & CommonJS/Browser Parity
// ----------------------------------------------------------------------------
runSuite('Suite 6: onQuestEvent, Reload Round-Trip & CommonJS Parity', ({ ok, eq }) => {
  const sb = createBrowserSandbox();
  sb.QBRIDGE.init({ familyGraph: familyPack, saveableDeaths: saveablePack });

  const S = {
    myNode: 'player_main',
    name: 'Sora Senju',
    sex: 'M',
    clan: 'Senju',
    by: -22,
    age: 18, // year -4
    parents: ['char_tobirama_senju'],
    npc: {
      char_izuna_uchiha: { met: 1, rel: 72, st: 'friend', alive: true },
      char_tajima_uchiha: { met: 1, rel: 10, st: 'rival', alive: true }
    },
    quests: {
      v: 1,
      active: {},
      resolved: {},
      flags: { 'dead.char_dan_kato': true }, // legacy quest-only death flag to test backfill!
      claimedRewards: {},
      awakenings: {},
      consequences: []
    }
  };
  sb.S = S;

  // 1. Save Izuna (alive_saved)
  eq(sb.QBRIDGE.resolveSaveableDeath(S, 'SCD-WS-05', 'alive_saved', { year: -4 }).ok, true, 'Saved Izuna');

  // 2. Quest awakening event with witness propagation to present family (Tobirama)
  const awk = sb.QBRIDGE.onQuestEvent(S, {
    type: 'quest_awakening',
    questId: 'ARC-SENJU-01',
    year: -4,
    actors: ['char_tobirama_senju'],
    summary: 'Awakened Water Release mastery before Tobirama.'
  });
  eq(awk.ok, true, 'onQuestEvent(quest_awakening) succeeded');
  ok(awk.witnessesNotified >= 1, 'Present family witness notified');
  ok(sb.WLEDGER.getReactionsFor('char_tobirama_senju', S).some((r) => r.type === 'witnessed_quest_awakening'), 'Tobirama recorded witnessed_quest_awakening');

  // 3. Quest kill event -> WLEDGER.recordDeath + kin_vendetta on Madara (Tajima's son!)
  const killRes = sb.QBRIDGE.onQuestEvent(S, {
    type: 'quest_kill',
    questId: 'Q-WAR-09',
    year: -4,
    killedNpcId: 'char_tajima_uchiha',
    targetName: 'Tajima Uchiha',
    killer: 'player',
    summary: 'Slew Tajima Uchiha on the Naka front.'
  });
  eq(killRes.ok, true, 'onQuestEvent(quest_kill) succeeded');
  eq(sb.WLEDGER.isDead('char_tajima_uchiha', -4, S), true, 'Tajima permanently dead in WLEDGER');
  ok(!!S.ledger.vendettas.char_madara_uchiha, 'Madara Uchiha triggered kin_vendetta for slain father Tajima');

  // 4. syncQuestContinuity backfills legacy S.quests.flags['dead.char_dan_kato'] -> WLEDGER
  const sync1 = sb.QBRIDGE.syncQuestContinuity(S);
  eq(sync1.questDeathsBackfilled, 1, 'Backfilled 1 legacy quest-only death flag into WLEDGER');
  eq(sb.WLEDGER.isDead('char_dan_kato', -4, S), true, 'char_dan_kato now dead in WLEDGER');

  // 5. Full exportLedger -> fresh save -> importLedger -> syncQuestContinuity round-trip
  const exported = sb.WLEDGER.exportLedger(S);
  const S2 = {
    myNode: 'player_main',
    by: -22,
    age: 25, // year +3
    npc: { char_izuna_uchiha: { met: 1, rel: 80, st: 'friend', alive: true } },
    saved: {}
  };
  sb.S = S2;
  eq(sb.WLEDGER.importLedger(exported, S2), true, 'importLedger succeeded on fresh save');
  const sync2 = sb.QBRIDGE.syncQuestContinuity(S2);
  ok(sync2.savedReconciled >= 1, 'alive_saved reconciled onto fresh save');
  ok(sync2.deathsReconciled >= 2, 'permanent deaths reconciled onto fresh save');
  eq(sb.QBRIDGE.evaluateQuestActorState(S2, 'char_izuna_uchiha', 3).state, 'alive_saved', 'Izuna remains alive_saved after reload');
  eq(sb.QBRIDGE.evaluateQuestActorState(S2, 'char_tajima_uchiha', 3).dead, true, 'Tajima remains permanently dead after reload');

  // 6. CommonJS parity check
  const cjsBridge = require(PATHS.bridgeJs);
  const browserKeys = Object.keys(sb.QBRIDGE).sort();
  const cjsKeys = Object.keys(cjsBridge).sort();
  eq(JSON.stringify(cjsKeys), JSON.stringify(browserKeys), 'CommonJS exports match browser window.QBRIDGE 1:1');
  const cjsInit = cjsBridge.init({ familyGraph: familyPack, saveableDeaths: saveablePack });
  eq(cjsInit.saveableDeaths, 33, 'CommonJS init loads all 33 saveable deaths');
  eq(cjsInit.familyNodes, 77, 'CommonJS init loads all 77 family nodes');
});

console.log('\n=== SUMMARY ===');
console.log('Suites: ' + suiteResults.filter((s) => s.status === 'PASS').length + '/' + suiteResults.length + ' PASS | Assertions: ' + passed + ' passed, ' + failed + ' failed');
if (failed > 0) process.exit(1);
