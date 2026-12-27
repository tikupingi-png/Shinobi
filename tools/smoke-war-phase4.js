// War rework Phase 4 smoke: named commanders per front and era, dead-commander promotion, recurring rivals, famous clashes, old saves, blocklist clean.
const fs = require('fs'), path = require('path'), vm = require('vm'), cp = require('child_process');
const APP = path.join(__dirname, '..');
const fail = m => { console.error('SMOKE-WAR-PHASE4 FAIL: ' + m); process.exit(1); };
let checks = 0; const ok = (c, m) => { checks++; if (!c) fail(m); };

// 0. syntax + Era blocklist
for (const f of ['src/war-commanders.js', 'tools/smoke-war-phase4.js']) {
  try { cp.execFileSync(process.execPath, ['--check', path.join(APP, f)], { stdio: 'pipe' }); } catch (e) { fail('node --check ' + f + ': ' + e.stderr); }
}
// blocklist spelled in halves so this test file itself stays clean
const BLOCK = ['fun'+'ato','chino'+'ike','oya'+'shiro','ara'+'umi','is'+'ari','ka'+'ra','bor'+'uto','sar'+'ada','hima'+'wari','mit'+'suki','ka'+'waki','shin'+'_uchiha','momo'+'shiki','kin'+'shiki','ura'+'shiki','is'+'shiki','shi'+'bai','co'+'de','ei'+'da','dae'+'mon','ji'+'gen','del'+'ta','bo'+'ro','ka'+'shin','cho'+'cho','ino'+'jin','shika'+'dai','metal'+'_lee','mi'+'rai'];
let blockHits = 0;
for (const f of ['src/war-commanders.js', 'tools/smoke-war-phase4.js']) {
  const t = fs.readFileSync(path.join(APP, f), 'utf8').toLowerCase();
  for (const b of BLOCK) { const re = new RegExp('(^|[^a-z_])' + b + '([^a-z_]|$)'); if (re.test(t)) { blockHits++; console.error('blocklist hit ' + b + ' in ' + f); } }
}
ok(blockHits === 0, 'blocklist hits: ' + blockHits);
ok(/war-commanders\.js/.test(fs.readFileSync(path.join(APP, 'tools/bundle.py'), 'utf8')), 'bundle.py does not wire war-commanders.js');

// load built game
const html = fs.readFileSync(path.join(APP, 'index.html'), 'utf8');
const sc = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
function mkEl(){ return { innerHTML:'', textContent:'', value:'', style:{}, classList:{add(){},remove(){},toggle(){}}, querySelectorAll(){ return []; }, querySelector(){ return null; }, getAttribute(){ return null; }, insertAdjacentHTML(){}, appendChild(){}, removeChild(){}, setAttribute(){}, addEventListener(){} }; }
const els = {}, store = {};
const ctx = { console, Math, JSON, Date, setTimeout, clearTimeout, confirm: () => true,
  document: { getElementById: id => els[id] || (els[id] = mkEl()), querySelectorAll: () => [], addEventListener(){}, createElement: () => mkEl() },
  localStorage: { getItem: k => k in store ? store[k] : null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } } };
ctx.window = ctx; ctx.SL_HEADLESS = true; ctx.SL_AUTO = true; ctx.SL_NO_NEWLIFE = true; vm.createContext(ctx);
vm.runInContext(sc[0], ctx); vm.runInContext(sc[1], ctx);
const G = ctx.ShinobiLife, WC = ctx.WAR_COMMANDERS;
ok(!!WC, 'window.WAR_COMMANDERS missing from built index.html');
ok(WC.hooks.indexOf('warsYear') >= 0, 'warsYear hook not installed: ' + JSON.stringify(WC.hooks));
ok(WC.hooks.indexOf('newCombat') >= 0, 'newCombat hook not installed: ' + JSON.stringify(WC.hooks));
WC.installHooks(); WC.installHooks();
ok(vm.runInContext('warsYear.warCmd === 1 && window.warsYear.warCmd === 1', ctx), 'warsYear hook not idempotent / not on window');
ok(typeof WC.decorateCombat === 'function', 'combat decorator missing');

const VILLAGES = ['village_konoha','village_suna','village_kumo','village_iwa','village_kiri','village_ame'];
const ERA_YEARS = { ws: -12, ww1: 18, ww2: 47, war3: 56, naruto: 75 };
const ds = fs.readFileSync(path.join(APP, 'data.js'), 'utf8'); const chars = {}; JSON.parse(ds.slice(ds.indexOf('=') + 1).replace(/;\s*$/, '')).chars.forEach(c => { chars[c.id] = c; });
// characters added by the game itself (extra timeline cast, Warring States people)
for (const f of ['src/game.js', 'src/sengoku.js']) for (const m of fs.readFileSync(path.join(APP, f), 'utf8').matchAll(/char_[a-z0-9_]+/g)) chars[m[0]] = chars[m[0]] || { id: m[0] };

// 1. every village front x war era, from every player village: valid, perspective-safe commander with personality + plan
let resolved = 0;
for (const era of Object.keys(ERA_YEARS)) {
  const y = ERA_YEARS[era];
  for (const pv of VILLAGES) {
    const s = { village: pv, clan: 'clan_senju', by: y - 25, age: 25, alive: true };
    for (const front of VILLAGES) {
      const cm = WC.getFrontCommander(front, { year: y, state: s });
      if (front === pv) { ok(cm === null, era + ': own village ' + pv + ' returned as enemy front'); continue; }
      ok(cm, era + ' y' + y + ' player ' + pv + ' front ' + front + ': no commander');
      ok(cm.village !== pv && cm.clan !== s.clan, era + ': commander ' + cm.id + ' is from the player village ' + pv);
      ok(cm.personality && cm.personality.length > 3, 'no personality for ' + cm.id);
      ok(cm.battlePlan && cm.battlePlan.style && cm.battlePlan.briefing && cm.battlePlan.counter && cm.battlePlan.mods, 'no battle plan for ' + cm.id);
      ok(cm.briefing && cm.briefing.length > 5, 'no briefing for ' + cm.id);
      if (cm.canonCharId) ok(chars[cm.canonCharId], 'canonCharId not in data: ' + cm.canonCharId);
      resolved++;
    }
  }
}
// Warring States rival clan fronts
const WS_CLANS = ['clan_senju','clan_uchiha','clan_hyuga','clan_hatake','clan_uzumaki','clan_kaguya'];
let wsResolved = 0;
for (const pc of WS_CLANS) for (const front of WS_CLANS) {
  const s = { village: 'village_none', clan: pc, by: -30, age: 18, alive: true };
  const cm = WC.getFrontCommander(front, { year: -12, state: s });
  if (front === pc) { ok(cm === null, 'WS own clan ' + pc + ' returned as enemy'); continue; }
  ok(cm && cm.clan === front, 'WS front ' + front + ' for ' + pc + ': ' + JSON.stringify(cm && cm.id));
  ok(cm.clan !== pc, 'WS commander from own clan');
  if (cm.canonCharId) ok(chars[cm.canonCharId], 'WS canonCharId not in data: ' + cm.canonCharId);
  wsResolved++;
}
// every commander record has required fields; every canon id exists
let nCmd = 0;
for (const id of Object.keys(WC.commanders)) { const c = WC.commanders[id]; nCmd++;
  for (const f of ['id','name','village','eras','personality','battlePlan']) ok(c[f] != null, id + ' missing ' + f);
  ok('canonCharId' in c && 'years' in c, id + ' missing canonCharId/years');
  ok(WC.plans[c.battlePlan], id + ' unknown plan ' + c.battlePlan);
  if (c.canonCharId) ok(chars[c.canonCharId], id + ' canonCharId not in data: ' + c.canonCharId);
}

// 2. dead-commander promotion, read-only on WLEDGER
{
  const base = () => ({ village: 'village_konoha', clan: 'clan_senju', by: 31, age: 25, alive: true });
  const live = WC.getFrontCommander('village_iwa', { year: 56, state: base() });
  ok(live && live.id === 'iwa_onoki', 'war3 Iwa commander should be Ōnoki, got ' + (live && live.id));
  const deaths = {
    killed: s => { s.killed = { char_onoki_tsuchikage: 55 }; },
    passed: s => { s.passed = { char_onoki_tsuchikage: 55 }; },
    hx: s => { s.hx = { dead: { char_onoki_tsuchikage: 55 } }; },
    warring: s => { s.warring = { earlyDeaths: { char_onoki_tsuchikage: 55 } }; },
    ledger: s => { s.ledger = { deaths: { char_onoki_tsuchikage: { year: 55 } } }; },
  };
  for (const k of Object.keys(deaths)) {
    const s = base(); deaths[k](s);
    const before = JSON.stringify({ l: s.ledger, k: s.killed, p: s.passed, h: s.hx, w: s.warring });
    const cm = WC.getFrontCommander('village_iwa', { year: 56, state: s });
    ok(cm && cm.id !== 'iwa_onoki', 'dead Ōnoki (' + k + ') still leads Iwa');
    ok(cm.successor && cm.promotedFrom.indexOf('iwa_onoki') >= 0, 'promotion not reported (' + k + ')');
    ok(/gone/.test(cm.briefing), 'promotion briefing missing (' + k + ')');
    const after = JSON.stringify({ l: s.ledger, k: s.killed, p: s.passed, h: s.hx, w: s.warring });
    ok(before === after, 'death records mutated (' + k + ')');
  }
  // whole chain dead -> field captain
  const s = base(); s.killed = { char_onoki_tsuchikage: 55, char_kitsuchi: 55, char_roshi: 55, char_han_iwa: 55 };
  const cap = WC.getFrontCommander('village_iwa', { year: 56, state: s });
  ok(cap && cap.captain && cap.canonCharId === null, 'fallback field captain missing: ' + (cap && cap.id));
  // not born / too young never leads: Sasori born 42 -> age 8 in ww2, never picked
  const s2 = { village: 'village_konoha', by: 22, age: 25 };
  const su = WC.getFrontCommander('village_suna', { year: 47, state: s2 });
  ok(su && su.id !== 'suna_sasori', 'child Sasori leads Suna');
  // WLEDGER keys untouched in a real life
  G.newLife({ name: 'P', clan: 'clan_senju', village: 'village_konoha', sex: 'm', by: 31 });
  const S = G.state(); S.age = 25;
  const led = JSON.stringify(S.ledger || null);
  WC.getFrontCommander('village_kumo', { year: 56 }); WC.checkSetPieceClash({ year: 56 }); WC.yearTick();
  ok(JSON.stringify(S.ledger || null) === led, 'WLEDGER state changed by Phase 4 reads');
}

// 3. rival memory across war years + save/load round trip
{
  G.newLife({ name: 'R', clan: 'clan_senju', village: 'village_konoha', sex: 'm', by: 22 });
  let S = G.state(); S.age = 25; // year 47, Second War
  ok(S.warCmd === undefined || S.warCmd, 'state readable');
  const m0 = WC.getRivalMemory('iwa_onoki', { year: 47 });
  ok(m0 && m0.encounters === 0 && m0.stance === 'unknown' && !m0.rematch, 'fresh rival not unknown');
  const r1 = WC.recordEncounter('iwa_onoki', 'loss', { year: 47, front: 'village_iwa', wounded: true });
  ok(r1.encounters === 1 && r1.rivalWins === 1 && r1.wounded === 1 && r1.stance === 'blood_grudge', 'encounter 1 record: ' + JSON.stringify(r1));
  S.age = 26; // year 48
  const m1 = WC.getRivalMemory('iwa_onoki', { year: 48 });
  ok(m1.rematch && /Year 47|year 47/.test(m1.line) && /went down/.test(m1.line), 'rematch line missing: ' + JSON.stringify(m1.line));
  ok(m1.stakes.enemyDmg > 1, 'grudge stakes not applied');
  const r2 = WC.recordEncounter('char_onoki_tsuchikage', 'spare', { year: 48, front: 'village_iwa' });
  ok(r2.id === 'iwa_onoki' && r2.encounters === 2 && r2.spared === 1, 'canon id not mapped to commander: ' + JSON.stringify(r2));
  S.age = 34; // year 56, Third War
  const m2 = WC.getRivalMemory('iwa_onoki', { year: 56 });
  ok(m2.rematch && /let me live/.test(m2.line) && /year 48/.test(m2.line), 'later-war rematch line: ' + m2.line);
  ok(m2.stance === 'grim_respect', 'mercy should turn to grim respect, got ' + m2.stance);
  S.age = 36; WC.recordEncounter('iwa_onoki', 'win', { year: 56 }); WC.recordEncounter('iwa_onoki', 'loss', { year: 57 });
  ok(WC.getRivalMemory('iwa_onoki', { year: 58 }).stance === 'nemesis', 'nemesis progression');
  // round trip
  const saved = JSON.parse(JSON.stringify(S));
  const back = WC.migrateSave(saved);
  ok(JSON.stringify(back.rivals.iwa_onoki) === JSON.stringify(S.warCmd.rivals.iwa_onoki), 'save/load round trip changed rival record');
  ok(back.rivals.iwa_onoki.memoryLines.length === 4, 'memory lines lost');
  // combat hook adds the rematch line
  // newCombat lives inside the game closure; the hook decorates the combat it returns (checked here through the same decorator)
  const fake = { log: ['⚔️ t'], e: { atk: 100 } };
  WC.decorateCombat({ enemy: { name: 'Ōnoki', cid: 'char_onoki_tsuchikage' } }, fake);
  ok(fake.log.some(l => /Ōnoki/.test(l)), 'combat rematch line not added: ' + JSON.stringify(fake.log));
  ok(fake.e.atk !== 100 && fake.e.warCmdMood, 'rematch stakes not applied to enemy: ' + JSON.stringify(fake.e));
  const fresh = { log: [], e: { atk: 100 } };
  WC.decorateCombat({ enemy: { name: 'x', cid: 'char_chiyo' } }, fresh);
  ok(fresh.log.length === 0 && fresh.e.atk === 100, 'unmet foe got a rematch line');
}

// 4. old save: bare legacy S without warCmd
{
  const legacy = { v: 2, name: 'Old', clan: 'clan_uchiha', village: 'village_konoha', age: 30, by: 20, alive: true };
  const w = WC.migrateSave(legacy);
  ok(w && w.v === 1 && typeof w.rivals === 'object' && typeof w.clashesDone === 'object', 'legacy migrate failed');
  ok(WC.getFrontCommander('village_kumo', { year: 50, state: legacy }), 'legacy commander lookup');
  ok(WC.getRivalMemory('kumo_third_raikage', { state: legacy }).encounters === 0, 'legacy rival lookup');
  const broken = { village: 'village_suna', warCmd: { rivals: [], clashesDone: 3, brief: null } };
  WC.migrateSave(broken); ok(!Array.isArray(broken.warCmd.rivals) && typeof broken.warCmd.clashesDone === 'object', 'broken warCmd not repaired');
  ok(WC.migrateSave(null) === null, 'null state');
  // loading a legacy save through the game's own loader path is not needed: lazy ensure covers it
}

// 5. set-piece clashes: canon years/fronts, dedupe, frozen-event safe
{
  const konoha = () => ({ village: 'village_konoha', clan: 'clan_senju', by: 0, age: 0, alive: true, crisis: { active: null, past: {} } });
  const cases = [
    ['kinkaku_force', 32, 'village_kumo'], ['ww2_hanzo', 49, 'village_ame'], ['war3_third_raikage', 55, 'village_kumo'],
    ['war3_minato_a_b', 58, 'village_kumo'], ['war3_iwa_jinchuriki', 57, 'village_iwa'], ['war3_suna_puppets', 54, 'village_suna'],
    ['war3_kiri_swords', 56, 'village_kiri'], ['ww2_chiyo', 46, 'village_suna'], ['ww2_onoki', 45, 'village_iwa'],
  ];
  for (const [id, y, front] of cases) {
    const s = konoha(); s.by = y - 25; s.age = 25;
    const cl = WC.checkSetPieceClash({ year: y, state: s, front });
    ok(cl && cl.id === id, 'clash ' + id + ' at year ' + y + ' front ' + front + ': got ' + (cl && cl.id));
    ok(cl.foe && (cl.foe.village === front || cl.foe.clan === front), 'clash foe not from front ' + front);
    ok(cl.role === 'standalone', 'unexpected role ' + cl.role);
  }
  // wrong year: no clash
  { const s = konoha(); ok(WC.checkSetPieceClash({ year: 40, state: s, front: 'village_kumo' }) === null, 'clash outside canon years'); }
  // perspective: Kumo player never faces a Kumo clash; faces Konoha leaders instead
  { const s = konoha(); s.village = 'village_kumo'; const cl = WC.checkSetPieceClash({ year: 58, state: s, front: 'village_kumo' }); ok(cl === null, 'Kumo player got Kumo clash'); }
  { const s = konoha(); s.village = 'village_iwa'; const cl = WC.checkSetPieceClash({ year: 58, state: s }); ok(!cl || cl.front !== 'village_iwa', 'Iwa player got Iwa clash'); }
  // frozen-event harmony
  const defsBefore = vm.runInContext('window.CRISIS ? Object.keys(CRISIS.defs).sort().join(",") : ""', ctx);
  { const s = konoha(); s.crisis.active = { id: 'sannin', y: 50 }; const cl = WC.checkSetPieceClash({ year: 50, state: s, front: 'village_ame' });
    ok(cl && cl.id === 'ww2_hanzo' && cl.role === 'vanguard', 'active sannin should make Hanzō clash a vanguard: ' + JSON.stringify(cl && [cl.id, cl.role]));
    ok(s.crisis.active.id === 'sannin', 'active frozen event changed'); }
  { const s = konoha(); s.crisis.past.kannabi = { y: 61, end: 'x' }; const cl = WC.checkSetPieceClash({ year: 58, state: s, front: 'village_kumo' });
    ok(cl && cl.role === 'aftermath', 'played Kannabi should make clash an echo'); }
  // dedupe + resolve records rival
  { const s = konoha(); const r = WC.resolveClash('war3_third_raikage', 'win', { year: 55, state: s, front: 'village_kumo' });
    ok(r && !r.duplicate && s.warCmd.clashesDone.war3_third_raikage, 'resolve failed');
    ok(r.rival && r.rival.encounters === 1, 'resolve did not record rival');
    ok(WC.checkSetPieceClash({ year: 56, state: s, front: 'village_kumo' }) === null || WC.checkSetPieceClash({ year: 56, state: s, front: 'village_kumo' }).id !== 'war3_third_raikage', 'clash not deduplicated');
    const r2 = WC.resolveClash('war3_third_raikage', 'loss', { year: 56, state: s }); ok(r2.duplicate, 'second resolve not flagged duplicate'); }
  const defsAfter = vm.runInContext('window.CRISIS ? Object.keys(CRISIS.defs).sort().join(",") : ""', ctx);
  ok(defsBefore === defsAfter && defsBefore.length > 0, 'CRISIS defs changed');
  for (const id of ['kinkaku_force','sannin','kannabi']) { /* ids referenced read-only */ }
  ok(vm.runInContext("!!CRISIS.defs.sannin && !!CRISIS.defs.kannabi && !!CRISIS.defs.decoy_kumo", ctx), 'frozen events missing');
  // Warring States clashes perspective
  { const s = { village: 'village_none', clan: 'clan_senju', by: -30, age: 18, crisis: { past: {} } }; const cl = WC.checkSetPieceClash({ year: -12, state: s });
    ok(cl && cl.id === 'ws_valley_feud' && cl.front === 'clan_uchiha', 'Senju WS clash should face Uchiha: ' + JSON.stringify(cl && [cl.id, cl.front])); }
  { const s = { village: 'village_none', clan: 'clan_uchiha', by: -30, age: 18, crisis: { past: {} } }; const cl = WC.checkSetPieceClash({ year: -12, state: s });
    ok(cl && cl.front === 'clan_senju', 'Uchiha WS clash should face Senju'); }
  // river clash wording must not claim a dead clan head brought his sons to the river
  for (const clan of ['clan_senju', 'clan_uchiha', 'clan_hyuga']) {
    const mk = deaths => { const s = { village: 'village_none', clan: clan, by: -30, age: 12, crisis: { past: {} }, warring: { earlyDeaths: {} } };
      deaths.forEach(id => { s.warring.earlyDeaths[id] = -18; }); return s; };
    const live = WC.checkSetPieceClash({ year: -18, state: mk([]) });
    ok(live && live.id === 'ws_valley_feud' && live.title === 'Butsuma and Tajima at the river', 'living leaders keep river title (' + clan + '): ' + JSON.stringify(live && live.title));
    const cases = [
      [['char_butsuma_senju'], ['Butsuma']],
      [['char_tajima_uchiha'], ['Tajima']],
      [['char_butsuma_senju', 'char_tajima_uchiha'], ['Butsuma', 'Tajima']]
    ];
    for (const [deaths, names] of cases) {
      const cl = WC.checkSetPieceClash({ year: -18, state: mk(deaths) });
      ok(cl && cl.id === 'ws_valley_feud', 'river clash missing at -18 (' + clan + ', dead ' + deaths.join('+') + ')');
      const blob = cl.title + ': ' + cl.text;
      for (const n of names) ok(blob.indexOf(n) < 0, 'dead ' + n + ' named in river clash (' + clan + '): ' + blob);
      ok(!/bring their sons/.test(blob) || names.length === 0, 'river clash claims sons brought by a dead leader: ' + blob);
      if (deaths.length === 1 && deaths[0] === 'char_butsuma_senju') ok(/Tajima/.test(blob), 'living Tajima should still be named: ' + blob);
      if (deaths.length === 1 && deaths[0] === 'char_tajima_uchiha') ok(/Butsuma/.test(blob), 'living Butsuma should still be named: ' + blob);
    }
  }
}

// 6. yearly tick in a real life: briefing once per war year, no crash across years, old-save safe
{
  G.newLife({ name: 'Y', clan: 'clan_hyuga', village: 'village_konoha', sex: 'f', by: 30 });
  const S = G.state(); S.age = 25; S.rank = 'jonin'; delete S.warCmd;
  const t = WC.yearTick(); ok(t && t.commander && t.commander.village !== 'village_konoha', 'year tick briefing: ' + JSON.stringify(t && t.front));
  ok(WC.yearTick() === null, 'briefing repeated in same year');
  let errs = 0;
  for (let i = 0; i < 6; i++) { try { G.ageUp ? G.ageUp() : vm.runInContext('ageUp()', ctx); } catch (e) { errs++; console.error(e.message); } }
  ok(errs === 0, 'ageUp errors');
}

console.log('SMOKE-WAR-PHASE4 PASS: ' + checks + ' checks, ' + nCmd + ' commanders, ' + resolved + ' village-front resolutions, ' + wsResolved + ' Warring States clan-front resolutions, ' + WC.clashes.length + ' set-piece clashes, 0 blocklist hits');
