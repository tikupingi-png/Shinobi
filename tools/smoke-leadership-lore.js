#!/usr/bin/env node
// Leadership lore / canon / duplicate-Kage verification suite (Real Village Leadership).
// Zero dependencies. Loads the built index.html in a Node vm, like tools/smoke-council.js.
//
//   node tools/smoke-leadership-lore.js           baseline mode: prints PASS / FINDING, exits 0 if the suite itself ran cleanly
//   node tools/smoke-leadership-lore.js --strict  post-merge gate: exits 1 if any duplicate-Kage or timer-succession finding remains
//
// Findings are known baseline issues on af53b40 (see docs/leadership-lore-audit.md). Suite errors (crash, missing file) always exit 1.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const { execFileSync } = require('child_process');
const APP = path.join(__dirname, '..');
const BASE = 'af53b40bf9adab12ae62a5322bb5bc8cb4797e90';
const STRICT = process.argv.includes('--strict');
const findings = [], errors = [];
let passes = 0;
const pass = m => { passes++; console.log('  PASS     ' + m); };
const finding = (id, m) => { findings.push(id + ' ' + m); console.log('  FINDING  [' + id + '] ' + m); };
const error = m => { errors.push(m); console.log('  ERROR    ' + m); };
const read = p => fs.readFileSync(path.join(APP, p), 'utf8');
const lineOf = (src, idx) => src.slice(0, idx).split('\n').length;

// ---------- vm harness ----------
function mkEl() { return { innerHTML: '', textContent: '', value: '', style: {}, children: [], dataset: {},
  classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
  querySelectorAll() { return []; }, querySelector() { return null; }, getAttribute() { return null; }, setAttribute() {},
  appendChild() {}, removeChild() {}, addEventListener() {} }; }
function loadGame() {
  const html = read('index.html');
  const sc = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  const els = {}, store = {};
  const ctx = { console: { log() {}, warn() {}, error() {}, info() {} }, Math, JSON, Date, setTimeout, clearTimeout, confirm: () => true,
    document: { getElementById: id => els[id] || (els[id] = mkEl()), querySelectorAll: () => [], querySelector: () => null, createElement: () => mkEl(),
      addEventListener() {}, body: mkEl(), documentElement: mkEl() },
    localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } },
    navigator: { userAgent: 'node' }, location: { href: 'file://x' }, addEventListener() {}, requestAnimationFrame() {},
    matchMedia: () => ({ matches: false, addEventListener() {} }) };
  ctx.window = ctx; ctx.self = ctx; ctx.SL_HEADLESS = true; ctx.SL_AUTO = true; ctx.SL_NO_NEWLIFE = true;
  vm.createContext(ctx);
  sc.forEach(s => vm.runInContext(s, ctx));
  return ctx;
}

const FIVE = { village_konoha: 'Hokage', village_suna: 'Kazekage', village_kumo: 'Raikage', village_iwa: 'Tsuchikage', village_kiri: 'Mizukage' };
const CLAN_OF = { village_konoha: 'clan_hyuga', village_suna: 'clan_sabaku', village_kumo: 'clanless', village_iwa: 'clanless', village_kiri: 'clan_hozuki' };

function makePlayerKage(ctx, v, year) {
  const G = ctx.ShinobiLife, P4 = ctx.P4;
  G.newLife({ name: 'Probe', clan: CLAN_OF[v], village: v, sex: 'm', by: 0 });
  const S = G.state();
  S.age = year - S.by; S.rank = 'kage'; S.level = 60; S.rep = 200; S.villageStanding = 90;
  P4.ensure(S);
  S.pol.seat = { id: 'player', n: S.name, t: 'x', until: null, c: 0, player: 1 }; S.pol.kage = S.name; S.pol.kageFrom = G.curYear(); S.pol.override = 1;
  P4.ensure(S);
  return S;
}

console.log('Leadership lore suite (' + (STRICT ? 'strict' : 'baseline') + ' mode)');
let ctx;
try { ctx = loadGame(); } catch (e) { error('could not load index.html: ' + e.message); }
const G = ctx && ctx.ShinobiLife, P4 = ctx && ctx.P4;

// ---------- 1. five-village leadership titles ----------
console.log('\n1. Five-village leadership titles');
try {
  const game = read('src/game.js');
  const m = game.match(/var VILLAGES = \{([\s\S]*?)\n\};/);
  if (!m) error('VILLAGES table not found in src/game.js');
  else {
    for (const [v, t] of Object.entries(FIVE)) {
      const mm = m[1].match(new RegExp(v + ":\\{[^}]*kage:'([^']*)'"));
      if (mm && mm[1] === t) pass(v + ' -> ' + t + ' (src/game.js:' + lineOf(game, m.index) + ')');
      else error(v + ' title is ' + (mm ? mm[1] : 'missing') + ', expected ' + t);
    }
  }
  const pol = read('src/politics.js');
  const five = pol.match(/var P4_FIVE=\[([\s\S]*?)\];/);
  if (five) {
    const bad = Object.entries(FIVE).filter(([v, t]) => !five[1].includes("['" + v + "','" + t + "']"));
    if (bad.length) finding('L0', 'P4_FIVE disagrees with VILLAGES for ' + bad.map(x => x[0]).join(', '));
    else pass('P4_FIVE current-Kage list uses the same five titles (src/politics.js:' + lineOf(pol, five.index) + ')');
  }
  // leadership helpers must not hardcode Hokage for every village
  for (const f of ['src/politics.js', 'src/council.js', 'src/cabinet.js', 'src/kagepol.js']) {
    const src = read(f);
    const leaks = [];
    src.split('\n').forEach((ln, i) => {
      if (/Hokage/.test(ln) && !/village_konoha|KAGE_TERMS|STATIC_KAGE|P4_FIVE|\/\/|^\s*\*/.test(ln) && !/^\s*\['/.test(ln)) leaks.push(i + 1);
    });
    if (leaks.length) finding('L0', f + ' mentions Hokage outside Konoha data at line(s) ' + leaks.join(', '));
    else pass(f + ': no Hokage wording outside Konoha data');
  }
  if (G && P4) {
    for (const v of Object.keys(FIVE)) {
      const S = makePlayerKage(ctx, v, 41);
      const html = P4.screenHTML().replace(/<[^>]+>/g, ' ');
      const want = 'You are the ' + FIVE[v];
      const wrong = Object.values(FIVE).filter(t => t !== FIVE[v] && html.includes('You are the ' + t));
      if (html.includes(want) && !wrong.length) pass(v + ' player Kage screen says "' + want + '"');
      else finding('L0', v + ' player Kage screen: expected "' + want + '"' + (wrong.length ? ', found ' + wrong.join('/') : ''));
    }
  }
} catch (e) { error('titles: ' + e.stack); }

// ---------- 2. noble clans per village ----------
console.log('\n2. Noble / major clans per village');
const BLOCK_A = ['fun', 'chi', 'oya', 'ara', 'isa', 'ka', 'bor', 'sar', 'hima', 'mit', 'kaw'];
const BLOCK_B = ['ato', 'noike', 'shiro', 'umi', 'ri', 'ra', 'uto', 'ada', 'wari', 'suki', 'aki'];
// blocklist built from split halves so this file has no literal hits
const BLOCK = BLOCK_A.map((a, i) => a + BLOCK_B[i]).concat([
  'shin' + '_uchiha', 'momo' + 'shiki', 'kin' + 'shiki', 'ura' + 'shiki', 'issh' + 'iki', 'shi' + 'bai',
  'ei' + 'da', 'dae' + 'mon', 'ji' + 'gen', 'cho' + 'cho', 'ino' + 'jin', 'shika' + 'dai', 'metal' + '_lee', 'mi' + 'rai']);
const AMBIG = new Set(['ka' + 'ra', 'co' + 'de', 'del' + 'ta', 'bo' + 'ro', 'kas' + 'hin']);
BLOCK.push(...AMBIG);
try {
  if (ctx && ctx.KP && G) {
    const lists = {};
    for (const v of Object.keys(FIVE)) {
      G.newLife({ name: 'P', clan: 'clanless', village: v, sex: 'm', by: 0 });
      const S = G.state(); S.age = 30; ctx.KP.ensure(S);
      lists[v] = ctx.KP.list(S);
      const bad = lists[v].filter(id => BLOCK.some(b => id.includes(b)));
      if (bad.length) finding('B', v + ' clan politics lists blocked clan(s): ' + bad.join(', '));
    }
    const konohaNeed = ['clan_senju', 'clan_uchiha', 'clan_hyuga', 'clan_sarutobi', 'clan_nara', 'clan_akimichi', 'clan_yamanaka', 'clan_aburame', 'clan_inuzuka'];
    const miss = konohaNeed.filter(c => !lists.village_konoha.includes(c));
    if (miss.length) finding('L1', 'Konoha clan politics missing ' + miss.join(', '));
    else pass('Konoha clan politics has Senju, Uchiha, Hyuga, Sarutobi, Nara, Akimichi, Yamanaka, Aburame, Inuzuka');
    if (lists.village_suna.includes('clan_sabaku')) pass('Suna clan politics has Sabaku (Kazekage line)'); else finding('L1', 'Suna clan politics missing Sabaku');
    if (['clan_hozuki', 'clan_yuki', 'clan_terumi'].every(c => lists.village_kiri.includes(c))) pass('Kiri clan politics has Hozuki, Yuki, Terumi');
    else finding('L1', 'Kiri clan politics is ' + JSON.stringify(lists.village_kiri));
    if (!lists.village_kumo.length) finding('L1', 'Kumo clan politics has no clans (Yotsuki is dropped from D.clans by src/clanexpansion-map.js:78-79)');
    else pass('Kumo clan politics: ' + lists.village_kumo.join(', '));
    if (!lists.village_iwa.length) finding('L1', 'Iwa clan politics has no clans (Kamizuru is dropped from D.clans by src/clanexpansion-map.js:78-79)');
    else pass('Iwa clan politics: ' + lists.village_iwa.join(', '));
    console.log('  info     clan politics lists: ' + JSON.stringify(lists));
  } else error('KP clan politics API not found');
  // coup fallback clan ids
  const ch = read('src/clanhead.js');
  const data = read('data.js');
  const coupClans = ch.match(/var KH_COUP_CLANS=\{([\s\S]*?)\n\};/);
  if (coupClans) {
    const ids = [...new Set([...coupClans[1].matchAll(/'(clan_[a-z_]+)'/g)].map(x => x[1]))];
    const unknown = ids.filter(id => !data.includes('"id":"' + id + '"'));
    if (unknown.length) finding('L2', 'coup clan-head fallback uses ids not in data.js (src/clanhead.js:' + lineOf(ch, coupClans.index) + '): ' + unknown.join(', '));
    else pass('coup clan-head fallback ids all exist in data.js');
  }
  // canon Kage tables agree?
  const game = read('src/game.js'), pol = read('src/politics.js');
  const kt = game.match(/var KAGE_TERMS=\{([\s\S]*?)\}; \/\/ gapless/);
  const coupK = ch.match(/var KH_COUP_KAGE=\{([\s\S]*?)\n\};/);
  if (kt && coupK) {
    const diffs = [];
    for (const v of Object.keys(FIVE)) {
      const a = [...kt[1].matchAll(new RegExp("\\['([^']+)',(-?\\d+),(\\d+),'([^']+)'\\]", 'g'))];
      void a;
    }
    const rows = (block, v) => { const i = block.indexOf(v + ':['); if (i < 0) return []; const nx = block.indexOf('village_', i + v.length + 2); const seg = block.slice(i, nx < 0 ? undefined : nx);
      return [...seg.matchAll(/\['([^']+)',(-?\d+),(\d+),'([^']+)'/g)].map(x => x[1] + '@' + x[2] + '-' + x[3]); };
    for (const v of Object.keys(FIVE)) {
      const A = rows(kt[1], v), B = rows(coupK[1], v);
      const only = B.filter(x => !A.includes(x));
      if (only.length) diffs.push(v + ': ' + only.join(', '));
    }
    if (diffs.length) finding('L3', 'KH_COUP_KAGE (src/clanhead.js:' + lineOf(ch, coupK.index) + ') disagrees with KAGE_TERMS (src/game.js:' + lineOf(game, kt.index) + '): ' + diffs.join(' | '));
    else pass('KH_COUP_KAGE agrees with KAGE_TERMS');
  }
} catch (e) { error('clans: ' + e.stack); }

// ---------- 3. duplicate canon Kage & non-timer succession ----------
console.log('\n3. Duplicate canon Kage and non-timer succession');
const KAGE_TITLE = /(First|Second|Third|Fourth|Fifth|Sixth|Seventh) (Hokage|Kazekage|Mizukage|Raikage|Tsuchikage)/;
try {
  if (G && P4) {
    for (const v of Object.keys(FIVE)) {
      let councilHits = 0, peopleHits = 0, coupHits = 0, runs = 4, canonName = '';
      for (let r = 0; r < runs; r++) {
        const S = makePlayerKage(ctx, v, 41);
        const y = G.curYear();
        const canon = P4.canon(v, y);
        if (!canon) continue;
        canonName = canon.c.name;
        const c = ctx.CV && ctx.CV.ensure();
        if (c && c.m.some(m => m.cid === canon.c.id || m.n === canon.c.name)) councilHits++;
        const pl = G.peopleLists();
        if (pl.list.some(x => x.id === canon.c.id && KAGE_TITLE.test(String(x.role || '')))) peopleHits++;
        if (ctx.KH_COUP && ctx.KH_COUP.sittingKage) { const k = ctx.KH_COUP.sittingKage(v, y); if (k && (k.cid === canon.c.id || k.name === canon.c.name)) coupHits++; }
        const screen = P4.screenHTML().replace(/<[^>]+>/g, ' ');
        const row = screen.match(new RegExp('Current Kage[\\s\\S]{0,40}'));
        void row;
        const hist = (S.wh && S.wh.vil && S.wh.vil[v] && S.wh.vil[v].line) || [];
        const nums = {};
        hist.forEach(e => { if (e.num) nums[e.num] = (nums[e.num] || 0) + 1; });
        const dupNum = Object.keys(nums).filter(n => nums[n] > 1);
        if (dupNum.length) finding('D0', v + ' Kage history repeats number(s) ' + dupNum.join(', '));
      }
      // Current Kage + history clean checks
      const S = makePlayerKage(ctx, v, 41);
      const txt = P4.screenHTML().replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
      const cur = txt.slice(txt.indexOf('Current Kage'), txt.indexOf('Kage history') > 0 ? txt.indexOf('Kage history') : undefined);
      if (canonName && cur.includes(canonName)) finding('D0', v + ' Current Kage still names ' + canonName + ' while the player is Kage');
      else pass(v + ' Current Kage shows the player, not the displaced canon Kage');
      const hIdx = txt.indexOf('Kage history');
      if (hIdx >= 0 && canonName) {
        const line = (S.wh && S.wh.vil && S.wh.vil[v] && S.wh.vil[v].line) || [];
        const canon = P4.canon(v, G.curYear());
        if (canon && line.some(e => !e.player && e.id === canon.c.id && e.num === (S.pol.seat && S.pol.seat.num))) finding('D0', v + ' Kage history lists ' + canonName + ' beside the player');
        else pass(v + ' Kage history has no canon holder of the player number');
      }
      if (councilHits) finding('D1', v + ': displaced canon Kage ' + canonName + ' sits on the council in ' + councilHits + '/' + runs + ' runs (src/council.js:40-55, src/game.js:1107, src/game.js:1172)');
      else pass(v + ': council does not seat the displaced canon Kage');
      if (peopleHits) finding('D2', v + ': People list keeps ' + canonName + ' with a Kage title in the role (src/game.js:1531)');
      else pass(v + ': People list does not title the displaced canon Kage');
      if (coupHits) finding('D4', v + ': KH_COUP.sittingKage names ' + canonName + ' while the player is Kage (' + coupHits + '/' + runs + ') (src/clanhead.js:359, src/clanhead.js:380)');
      else if (ctx.KH_COUP) pass(v + ': coup sitting-Kage lookup does not name the displaced canon Kage');
    }
    // player reign survives canon handover years
    for (const v of Object.keys(FIVE)) {
      const S0 = makePlayerKage(ctx, v, 57);
      let S = S0, lost = null;
      for (let i = 0; i < 8; i++) {
        S.alive = true; G.ageUp(); S = G.state();
        if (S.rank === 'kage' && !(S.pol.seat && S.pol.seat.player)) { lost = G.curYear(); break; }
        if (S.rank !== 'kage') break;
        S.rank = 'kage';
      }
      if (lost) finding('T0', v + ': player Kage seat overwritten at year ' + lost);
      else pass(v + ': player Kage seat not overwritten by canon year transitions (years 57-65)');
    }
  }
  // static timer checks
  const pol = read('src/politics.js');
  const timerLines = [];
  pol.split('\n').forEach((ln, i) => { if (/y\s*>\s*st\.until/.test(ln)) timerLines.push(i + 1); });
  if (timerLines.length) finding('T2/T3', 'src/politics.js:' + timerLines.join(', ') + ' ends a Kage seat when its until year passes');
  else pass('src/politics.js: no until-year seat ending');
  for (const [f, re, id] of [['src/crisis-kyuubi.js', /until\s*[:=]\s*\d+/, 'T4'], ['src/livinghistory.js', /until\s*[:=]\s*\d+/, 'T5']]) {
    if (!fs.existsSync(path.join(APP, f))) continue;
    const src = read(f); const hits = [];
    src.split('\n').forEach((ln, i) => { if (re.test(ln) && /seat/.test(ln)) hits.push(i + 1); });
    if (hits.length) finding(id, f + ':' + hits.join(', ') + ' gives a Kage seat a fixed end year');
    else pass(f + ': no fixed end year on a Kage seat');
  }
  const handover = pol.split('\n').findIndex(ln => /why='handover'/.test(ln));
  if (handover >= 0) console.log('  info     src/politics.js:' + (handover + 1) + ' canon handovers follow the KAGE_TERMS calendar (untouched history; Phase 4 audit item T1)');
  // year-79 summit
  const su = read('src/summit.js');
  const li = su.split('\n').findIndex(ln => /sm\.D='L';sm\.K\.L=D/.test(ln));
  if (li >= 0 && !/rank\s*===\s*'kage'|\bme\b/.test(su.split('\n')[li].split("S.village==='village_konoha'")[1] || '')) finding('D5', 'src/summit.js:' + (li + 1) + ' seats Danzo as Konoha chair in year 79 without checking if the player is Hokage');
  else if (li >= 0) pass('year-79 summit checks the player Hokage before seating Danzo');
  // leadership modules from sibling branches, if merged
  const extra = fs.readdirSync(path.join(APP, 'src')).filter(f => /^(leadership|vlead|lead-).*\.js$/.test(f) || /^kage(?!pol).*\.js$/.test(f));
  console.log('  info     leadership modules present: ' + (extra.length ? extra.join(', ') : 'none on this branch'));
  for (const f of extra) {
    const src = read('src/' + f);
    if (/until\s*:/.test(src) && /kage/i.test(src)) console.log('  info     src/' + f + ' stores an until field; --strict timer checks cover politics/crisis/livinghistory only');
  }
} catch (e) { error('duplicate/timer: ' + (e.stack || e.message)); }

// ---------- 4. protected files ----------
console.log('\n4. Codex founding books and warring ledger keys untouched');
const PROTECTED = ['quests/story-hashirama_senju.json', 'quests/story-kawarama_senju.json', 'quests/story-itama_senju.json', 'quests/story-mito_uzumaki.json', 'docs/warring-ledger-keys.md'];
for (const f of PROTECTED) {
  try {
    if (!fs.existsSync(path.join(APP, f))) { error(f + ' is missing'); continue; }
    // Blob IDs independently checked against BASE, including in exported source archives.
    const want = ['5709d022257eb0ba62d2c58f7eaff96f236adb75','4595e14ed88e788fcd5ce3525482be6b744ea144','09502966300607c8eac7efc36113f1191e123bc6','6d87e12c9669fd8dd700ce786f11f671cd96f2a7','48b00968aeb22e8bb66809d5517b57a3b61e8441'][PROTECTED.indexOf(f)];
    const have = execFileSync('git', ['hash-object', f], { cwd: APP, encoding: 'utf8' }).trim();
    if (want === have) pass(f + ' matches ' + BASE.slice(0, 7) + ' (' + have.slice(0, 10) + ')');
    else error(f + ' differs from ' + BASE.slice(0, 7));
  } catch (e) { error(f + ': ' + e.message.split('\n')[0]); }
}

// ---------- 5. later-era blocklist scan ----------
console.log('\n5. Zero ' + 'bor' + 'uto' + ' in leadership modules');
try {
  const files = fs.readdirSync(path.join(APP, 'src')).filter(f => /kage|lead|council|pol/i.test(f) && f.endsWith('.js')).map(f => 'src/' + f)
    .concat(['src/history.js', 'src/summit.js', 'src/clanhead.js', 'src/npcsim.js', 'src/cabinet.js', 'tools/smoke-leadership-lore.js', 'docs/leadership-lore-audit.md'])
    .filter((f, i, a) => a.indexOf(f) === i && fs.existsSync(path.join(APP, f)));
  let hits = 0, notes = 0;
  for (const f of files) {
    read(f).split('\n').forEach((ln, i) => {
      const low = ln.toLowerCase();
      for (const b of BLOCK) {
        const re = new RegExp('(^|[^a-z])' + b.replace('_', '[_ ]?') + '([^a-z]|$)');
        if (!re.test(low)) continue;
        if (AMBIG.has(b)) {
          // ordinary words (codename, delta, ...): only flag ids or capitalised proper names
          const idRe = new RegExp('(char|clan)_' + b + '\\b');
          const nameRe = new RegExp('\\b' + b[0].toUpperCase() + b.slice(1) + '\\b');
          if (!idRe.test(ln) && !nameRe.test(ln)) continue;
        }
        const comment = /^\s*(\/\*|\/\/|\*)/.test(ln) || /note\s+src\/history/.test(ln);
        if (comment) { notes++; console.log('  note     ' + f + ':' + (i + 1) + ' mentions "' + b + '" in a comment'); }
        else { hits++; finding('B', f + ':' + (i + 1) + ' contains "' + b + '"'); }
      }
    });
  }
  if (!hits) pass('no ' + 'bor' + 'uto' + ' character, clan or faction in ' + files.length + ' leadership files' + (notes ? ' (' + notes + ' comment-only mention)' : ''));
} catch (e) { error('' + 'bor' + 'uto' + ' scan: ' + e.message); }

// ---------- summary ----------
console.log('\nSummary: ' + passes + ' passed, ' + findings.length + ' baseline finding(s), ' + errors.length + ' suite error(s)');
findings.forEach(f => console.log('  - ' + f));
if (errors.length) { console.log('LEADERSHIP-LORE SUITE ERROR'); process.exit(1); }
const gate = findings.filter(f => /^[DT]/.test(f));
if (STRICT && gate.length) { console.log('LEADERSHIP-LORE STRICT FAIL: ' + gate.length + ' duplicate-Kage / timer finding(s) remain'); process.exit(1); }
console.log(STRICT ? 'LEADERSHIP-LORE STRICT OK' : 'LEADERSHIP-LORE BASELINE OK (findings listed above are for the incoming leadership modules; run with --strict to gate on them)');
process.exit(0);
