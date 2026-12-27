// Shindai War Rework — Phase 2 (Real Fronts) smoke test
// Verifies supply, morale, intel, terrain, weather, scouting, supply-line raids,
// battle odds, yearly front drift, old-save compatibility, save/reload, zero Boruto,
// and zero mutation to WLEDGER.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const APP = path.join(__dirname, '..');
let passes = 0, fails = 0;
function ok(cond, msg) {
  if (cond) { passes++; }
  else { fails++; console.error('FAIL: ' + msg); }
}

const html = fs.readFileSync(path.join(APP, 'index.html'), 'utf8');
const sc = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
ok(sc.length >= 2, 'index.html has bundled data + game scripts');

function mkEl() {
  return {
    innerHTML: '', textContent: '', value: '', style: {},
    classList: { add() {}, remove() {}, toggle() {} },
    querySelectorAll() { return []; },
    querySelector() { return null; },
    getAttribute() { return null; },
    insertAdjacentHTML() {}
  };
}

const els = {}, store = {};
const ctx = {
  console, Math, JSON, Date, setTimeout, clearTimeout,
  confirm: () => true,
  document: {
    getElementById: id => els[id] || (els[id] = mkEl()),
    querySelectorAll: () => [],
    querySelector: () => null,
    createElement: () => mkEl(),
    addEventListener: () => {},
    body: mkEl()
  },
  localStorage: {
    getItem: k => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); }
  }
};
ctx.window = ctx;
ctx.SL_HEADLESS = true;
ctx.SL_AUTO = true;
ctx.SL_NO_NEWLIFE = true;
vm.createContext(ctx);
vm.runInContext(sc[0], ctx);
vm.runInContext(sc[1], ctx);
ctx.SL_DEBUG = true;

const G = ctx.ShinobiLife;
const WF2 = ctx.WarFronts;
const WT = ctx.WT;

// 1. Module registration
ok(!!WF2, 'window.WarFronts is exposed');
ok(G && G.warFronts === WF2, 'ShinobiLife.warFronts points to WarFronts');
ok(WF2 && WF2.version === 1, 'WarFronts.version === 1');
ok(Object.keys(WF2.TERRAINS).length >= 7, 'TERRAINS populated');
ok(Object.keys(WF2.WEATHER).length >= 6, 'WEATHER populated');
ok(Object.keys(WF2.PLANS).length >= 5, 'PLANS populated');

// 2. Zero Boruto check in src/war-fronts.js
const srcText = fs.readFileSync(path.join(APP, 'src', 'war-fronts.js'), 'utf8');
ok(!/\bboruto\b|\bkawaki\b|\bsarada\b|\bmitsuki\b|\biss?hiki\b|\bmomoshiki\b|\bkara\b/i.test(srcText), 'Zero Boruto content in src/war-fronts.js');

// 3. Old-save compatibility & JSON save/reload round-trip
G.newLife({ name: 'Hashi', clan: 'clan_senju', village: 'village_konoha', sex: 'm', by: 28 });
let S = G.state();
S.age = 20; S.rank = 'jonin'; S.level = 50;
// Snapshot WLEDGER before Phase 2 operations
const wledgerBefore = JSON.stringify(S.wledger || null);

// Simulate a legacy save with bare S.wars / S.wmap / S.world.wars and NO S.warFronts
delete S.warFronts;
S.wmap = { v: 1, war: 'ww2', s: { village_iwa: 50, village_suna: 50 }, base: { village_iwa: 50, village_suna: 50 }, prev: { village_iwa: 50, village_suna: 50 }, why: { village_iwa: [], village_suna: [] }, shown: { village_iwa: [], village_suna: [] }, y: 47, done: 0 };
S.wars = { ww2: { s: 45, e: 52, fronts: { village_iwa: 50, village_ame: 45 } } };
S.world = S.world || { v: 1, own: {}, rel: {}, ally: {}, wars: [], warn: {}, ap: 3, apY: 48, log: [] };
S.world.wars = [{ id: 'w48village_kiri', start: 48, by: 'player', side: 'village_konoha', fronts: { village_kiri: { s: 50, dep: { genin: 10, chunin: 5, jonin: 2, anbu: 1 }, clans: [], ph: [] } } }];

const root = WF2.ensureAll(S);
ok(!!root && root.v === 1, 'ensureAll initializes S.warFronts on legacy save');
const fIwa = WF2.getFront('c:ww2', 'village_iwa');
const fSuna = WF2.getFront('c:ww2', 'village_suna');
const fKiri = WF2.getFront('w48village_kiri', 'village_kiri');
ok(fIwa.terrain === 'mountain', 'Konoha vs Iwa border terrain is mountain (got ' + fIwa.terrain + ')');
ok(fSuna.terrain === 'desert', 'Konoha vs Suna border terrain is desert (got ' + fSuna.terrain + ')');
ok(fKiri.terrain === 'sea', 'Konoha vs Kiri border terrain is sea (got ' + fKiri.terrain + ')');
ok(fIwa.allySupply === 75 && fIwa.enemySupply === 75, 'Default supply initialized to 75/75');
ok(fIwa.allyMorale === 65 && fIwa.enemyMorale === 65, 'Default morale initialized to 65/65');
ok(fIwa.intel === 20, 'Default intel initialized to 20');
ok(!!WF2.WEATHER[fIwa.weather], 'Valid default weather initialized (' + fIwa.weather + ')');
ok(!!(fIwa.enemyPlan && WF2.PLANS[fIwa.enemyPlan.id]), 'Valid default enemyPlan initialized');

// Corrupt/partial front fields heal cleanly
fIwa.allySupply = NaN;
fIwa.enemySupply = 999;
fIwa.terrain = 'invalid_ter';
fIwa.weather = 'invalid_wth';
fIwa.enemyPlan = null;
WF2.ensureFront('c:ww2', 'village_iwa');
ok(fIwa.allySupply >= 0 && fIwa.allySupply <= 100 && Number.isFinite(fIwa.allySupply), 'NaN supply healed cleanly');
ok(fIwa.enemySupply === 100, 'Out-of-range supply clamped to 100');
ok(fIwa.terrain === 'mountain', 'Invalid terrain healed to mountain');
ok(!!WF2.WEATHER[fIwa.weather], 'Invalid weather healed');
ok(!!(fIwa.enemyPlan && WF2.PLANS[fIwa.enemyPlan.id]), 'Missing enemyPlan healed');

// Save/reload round-trip
fIwa.enemySupply = 62;
fIwa.intel = 35;
const serialized = JSON.stringify(S);
const reloaded = JSON.parse(serialized);
WF2.ensureAll(reloaded);
const fReloaded = WF2.getFront('c:ww2', 'village_iwa', { state: reloaded });
ok(fReloaded.enemySupply === 62 && fReloaded.intel === 35, 'Save/reload round-trip preserves front state');

// 4. Scouting & Intel: raises intel, reveals enemyPlan, improves battleOdds
fIwa.intel = 18;
fIwa.enemyPlan = { id: 'flank_ambush', label: 'Flank Ambush', desc: WF2.PLANS.flank_ambush.desc, revealed: false, year: 48, countered: false };
const oddsBeforeScout = WF2.battleOdds('c:ww2', 'village_iwa');
const scoutRes = WF2.scoutFront('c:ww2', 'village_iwa', { silent: true });
const oddsAfterScout = WF2.battleOdds('c:ww2', 'village_iwa');
ok(scoutRes.ok, 'scoutFront succeeded');
ok(scoutRes.intelAfter > scoutRes.intelBefore, 'scoutFront increased intel (' + scoutRes.intelBefore + ' -> ' + scoutRes.intelAfter + ')');
ok(scoutRes.planRevealed === true, 'scoutFront revealed enemyPlan');
ok(oddsAfterScout.winOddsDelta > oddsBeforeScout.winOddsDelta, 'Scouting & revealing ambush improved battle odds (' + oddsBeforeScout.winOddsDelta + ' -> ' + oddsAfterScout.winOddsDelta + ')');
ok(oddsAfterScout.enemyAtkMod < oddsBeforeScout.enemyAtkMod, 'Revealing Flank Ambush reduced enemyAtkMod (' + oddsBeforeScout.enemyAtkMod + ' -> ' + oddsAfterScout.enemyAtkMod + ')');

// 5. Supply Line Cutting & Store Raiding: drains enemy supply & weakens them over time
// Set up two identical fronts to compare raided vs unraided over 2 yearly ticks
const fRaided = WF2.ensureFront('c:ww2', 'village_iwa');
const fControl = WF2.ensureFront('c:ww2', 'village_kumo');
[fRaided, fControl].forEach(f => {
  f.terrain = 'mountain';
  f.weather = 'clear';
  f.allySupply = 75;
  f.enemySupply = 75;
  f.allyMorale = 65;
  f.enemyMorale = 65;
  f.intel = 50;
  f.supplyCutTurns = 0;
  f.lastTickYear = 47;
  f.enemyPlan = { id: 'supply_convoy', label: 'Supply Convoy', desc: WF2.PLANS.supply_convoy.desc, revealed: true, year: 48, countered: false };
});
S.wmap.s.village_iwa = 50;
S.wmap.s.village_kumo = 50;

const raidRes = WF2.raidSupply('c:ww2', 'village_iwa', { silent: true });
ok(raidRes.ok, 'raidSupply succeeded');
ok(raidRes.convoyHit === true, 'Raiding revealed Supply Convoy triggered convoy bonus');
ok(raidRes.enemySupplyAfter < 50, 'raidSupply drained enemy supply below 50 (now ' + raidRes.enemySupplyAfter + ')');
ok(raidRes.supplyCutTurns >= 2, 'raidSupply applied supplyCutTurns (' + raidRes.supplyCutTurns + ')');
ok(raidRes.enemyMoraleAfter < raidRes.enemyMoraleBefore, 'raidSupply dropped enemy morale');

// Tick both fronts across 2 campaign years deterministically
const rTick1 = WF2.tickFront('c:ww2', 'village_iwa', { year: 48, deterministic: true, keepWeather: true, keepPlan: true });
const cTick1 = WF2.tickFront('c:ww2', 'village_kumo', { year: 48, deterministic: true, keepWeather: true, keepPlan: true });
const rTick2 = WF2.tickFront('c:ww2', 'village_iwa', { year: 49, deterministic: true, keepWeather: true, keepPlan: true });
const cTick2 = WF2.tickFront('c:ww2', 'village_kumo', { year: 49, deterministic: true, keepWeather: true, keepPlan: true });

ok(fRaided.enemySupply < fControl.enemySupply, 'Raided enemy supply stays lower over time (' + fRaided.enemySupply + ' vs ' + fControl.enemySupply + ')');
ok(fRaided.enemyMorale < fControl.enemyMorale, 'Raided enemy morale erodes over time (' + fRaided.enemyMorale + ' vs ' + fControl.enemyMorale + ')');
ok((rTick1.delta + rTick2.delta) > (cTick1.delta + cTick2.delta), 'Raided front drifts in player favor over time (' + (rTick1.delta + rTick2.delta) + ' vs ' + (cTick1.delta + cTick2.delta) + ')');

const oddsRaided = WF2.battleOdds('c:ww2', 'village_iwa');
const oddsControl = WF2.battleOdds('c:ww2', 'village_kumo');
ok(oddsRaided.enemyAtkMod < oddsControl.enemyAtkMod, 'Starved enemy has lower combat atk mod (' + oddsRaided.enemyAtkMod + ' vs ' + oddsControl.enemyAtkMod + ')');
ok(oddsRaided.winOddsDelta > oddsControl.winOddsDelta, 'Starved enemy yields higher player winOddsDelta (' + oddsRaided.winOddsDelta + ' vs ' + oddsControl.winOddsDelta + ')');

// 6. Terrain & Weather effects on battleOdds, newCombat, and front drift
const fTest = WF2.ensureFront('c:ww2', 'village_suna');
fTest.allySupply = 75; fTest.enemySupply = 75; fTest.allyMorale = 65; fTest.enemyMorale = 65; fTest.intel = 30; fTest.supplyCutTurns = 0;
fTest.enemyPlan = { id: 'fortify_line', label: 'Fortify Line', desc: WF2.PLANS.fortify_line.desc, revealed: true, year: 48, countered: false };

// Water user in rain vs fire user in rain
fTest.terrain = 'rain'; fTest.weather = 'rain';
const waterInRain = WF2.battleOdds('c:ww2', 'village_suna', { playerNatures: ['water'], enemyNatures: ['fire'] });
const fireInRain = WF2.battleOdds('c:ww2', 'village_suna', { playerNatures: ['fire'], enemyNatures: ['water'] });
ok(waterInRain.playerAtkMod > fireInRain.playerAtkMod, 'Heavy rain boosts Water over Fire (' + waterInRain.playerAtkMod + ' vs ' + fireInRain.playerAtkMod + ')');

// Clear plains vs snow blizzard drift & supply burn
fTest.terrain = 'plains'; fTest.weather = 'clear';
const driftPlainsClear = WF2.driftDelta('c:ww2', 'village_suna');
fTest.terrain = 'snow'; fTest.weather = 'snow';
const driftSnowBlizzard = WF2.driftDelta('c:ww2', 'village_suna');
ok(driftSnowBlizzard.driftScale < driftPlainsClear.driftScale, 'Blizzard on snow slows front drift vs clear plains (' + driftSnowBlizzard.driftScale + ' vs ' + driftPlainsClear.driftScale + ')');
ok(driftSnowBlizzard.allySupplyDelta < driftPlainsClear.allySupplyDelta, 'Blizzard on snow burns more supply than clear plains (' + driftSnowBlizzard.allySupplyDelta + ' vs ' + driftPlainsClear.allySupplyDelta + ')');

// newCombat integration check
const combatObj = G.combat.newCombat({
  kind: 'mission',
  rank: 'A',
  title: 'War mission — front clash',
  enemy: { name: 'Iwa Captain', hp: 200, maxHp: 200, ch: 150, maxCh: 150, lv: 30, tier: 'A', stats: { taijutsu: 30, ninjutsu: 30, genjutsu: 20, speed: 30, stamina: 30, chakra: 30, perception: 25, willpower: 25 } },
  warFront: { warKey: 'c:ww2', village: 'village_iwa' }
});
const hasFrontMod = combatObj && (combatObj.p.mods.some(m => /Front/.test(m.n)) || combatObj.e.mods.some(m => /Front/.test(m.n)));
ok(hasFrontMod, 'newCombat applies front conditions modifiers to war battles');

// 7. War tab UI & WT.act integration
G.newLife({ name: 'WarUI', clan: 'clan_senju', village: 'village_konoha', sex: 'm', by: 28 });
S = G.state(); S.age = 20; S.rank = 'jonin'; S.level = 50;
const cw = WT.wars().find(w => w.kind === 'c');
ok(!!cw, 'Canon war active for War tab UI check');
if (cw) {
  const fv = cw.fronts[0];
  WT.setPost(cw.k, fv);
  WT.ensure().ap = 3;
  const tabHtml = WT.html();
  ok(/Front conditions/.test(tabHtml), 'WT.html() displays Front conditions summary');
  ok(/Scout front/.test(tabHtml), 'WT.html() displays Scout front action');
  ok(/Cut supply lines/.test(tabHtml), 'WT.html() displays Cut supply lines action');
  const fUi = WF2.getFront(cw.k, fv);
  const intel0 = fUi.intel;
  WT.act('wf2scout|' + cw.k + '|' + fv);
  ok(WT.ensure().ap === 2 && fUi.intel > intel0, 'WT.act wf2scout spends 1 AP and raises intel');
  const sup0 = fUi.enemySupply;
  WT.act('wf2raid|' + cw.k + '|' + fv);
  ok(WT.ensure().ap === 1 && fUi.enemySupply < sup0, 'WT.act wf2raid spends 1 AP and drains enemy supply');

  // wmStep yearly drift hook
  const m = ctx.WF.wm.ensure(cw.w);
  m.y = 47;
  fUi.lastTickYear = 47;
  ctx.WF.wm.step(cw.w, 48);
  ok(fUi.lastTickYear === 48, 'wmStep automatically ticks WarFronts for canon war year');
}

// 8. WLEDGER untouched
ok(JSON.stringify(S.wledger || null) === wledgerBefore, 'WLEDGER untouched by WarFronts');

console.log('smoke-war-phase2: ' + passes + ' passed, ' + fails + ' failed');
if (fails > 0) process.exit(1);
