#!/usr/bin/env node
// Real Village Leadership — Phase 1A Smoke Test
// Verifies:
//  1. Unified Leadership Hub consolidation (window.VLEAD, S.vlead, legacy Kage menus consolidated,
//     extensibility hooks registerTab / registerSection / registerAction / registerTick).
//  2. Old-save compatibility, JSON save/reload round-trip, and heir carryover of S.vlead.
//  3. Full Village Roster: every living ninja in the player's village, excludes dead (WLEDGER.recordDeath)
//     & other-village/rogue ninja, filters accurately by clan, rank, division, and search query,
//     and every entry + rendered HTML contains age, strength, loyalty, and current assignment.
//  4. Zero duplicate canon Kage across all 5 great villages & seats (specifically Third Hokage / Hiruzen
//     Sarutobi + First/Fourth/Fifth Hokage, Kazekage, Mizukage, Raikage, Tsuchikage):
//     - Council members (zero displaced canon Kage AND zero duplicated council elders/members)
//     - People tab -> Powerhouses (peopleLists() & fieldRoster())
//     - Village Roster & Leadership Hub & Current Kage & Kage history
//     - hxRole (D3), KH_COUP.sittingKage & P4.kageNow (D4), Year-79 Summit (D5), post-death p4vacate/whPick (D7)
//     - Non-Kage normal canon Kage resolution still works cleanly.
//  5. Zero Boruto check.
'use strict';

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
    innerHTML: '', textContent: '', value: '', style: {}, children: [], dataset: {},
    classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
    querySelectorAll() { return []; }, querySelector() { return null; },
    getAttribute() { return null; }, setAttribute() {},
    insertAdjacentHTML() {}, appendChild() {}, removeChild() {}, addEventListener() {}
  };
}

function bootGame() {
  const els = {}, store = {};
  const ctx = {
    console: { log() {}, warn() {}, error() {}, info() {} },
    Math, JSON, Date, setTimeout, clearTimeout,
    confirm: () => true,
    document: {
      getElementById: id => els[id] || (els[id] = mkEl()),
      querySelectorAll: () => [],
      querySelector: () => null,
      createElement: () => mkEl(),
      addEventListener: () => {},
      body: mkEl(),
      documentElement: mkEl()
    },
    localStorage: {
      getItem: k => (k in store ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); },
      removeItem: k => { delete store[k]; }
    },
    navigator: { userAgent: 'node' },
    location: { href: 'file://x' },
    addEventListener() {},
    requestAnimationFrame() {},
    matchMedia: () => ({ matches: false, addEventListener() {} })
  };
  ctx.window = ctx;
  ctx.self = ctx;
  ctx.SL_HEADLESS = true;
  ctx.SL_AUTO = true;
  ctx.SL_NO_NEWLIFE = true;
  vm.createContext(ctx);
  sc.forEach(s => vm.runInContext(s, ctx));
  ctx.SL_DEBUG = true;
  return { ctx, store };
}

const { ctx, store } = bootGame();
const G = ctx.ShinobiLife;
const VLEAD = ctx.VLEAD;
const P4 = ctx.P4;
const CV = ctx.CV;
const WLEDGER = ctx.WLEDGER;

ok(!!VLEAD && typeof VLEAD === 'object', 'window.VLEAD is exposed');
ok(G && G.vlead === VLEAD, 'window.ShinobiLife.vlead aliases window.VLEAD');
['ensureState', 'carryOverToHeir', 'getDisplacedCanonKage', 'isDisplacedCanonKage', 'neutralRole',
  'getActiveKage', 'reconcileKageSeat', 'getRoster', 'getRosterFilters',
  'registerTab', 'registerSection', 'registerAction', 'registerTick',
  'getTabs', 'getSections', 'renderHub', 'openHub', 'handleAction'
].forEach(fn => ok(typeof VLEAD[fn] === 'function', 'VLEAD.' + fn + ' exists'));

function makeLife(opts) {
  G.newLife(Object.assign({ name: 'Ren', clan: 'clan_hyuga', village: 'village_konoha', sex: 'm', by: 10 }, opts || {}));
  const S = G.state();
  if (opts && opts.year != null) S.age = opts.year - S.by;
  P4.ensure(S);
  return S;
}

function makePlayerKage(village, year, clan) {
  const S = makeLife({ name: 'Ren', clan: clan || 'clan_hyuga', village, year, by: 0 });
  S.rank = 'kage';
  S.level = 60;
  S.rep = 200;
  S.villageStanding = 90;
  P4.ensure(S);
  S.pol.seat = { id: 'player', n: S.name, t: 'x', until: null, c: 0, player: 1 };
  S.pol.kage = S.name;
  S.pol.kageFrom = G.curYear();
  S.pol.override = 1;
  P4.ensure(S);
  VLEAD.reconcileKageSeat(S);
  return S;
}

// ---------- Suite 1: Unified Leadership Hub Consolidation & Plugin Hooks ----------
{
  const S = makePlayerKage('village_konoha', 41, 'clan_hyuga');
  const card = ctx.politicsCard();
  ok(card.includes('🏛️ Leadership'), 'politicsCard uses unified Leadership entry button');
  ok(!card.includes('data-kp="open"'), 'loose Clan politics button consolidated out of politicsCard');

  const hubOverview = P4.screenHTML();
  ok(hubOverview.includes('🏛️ Leadership'), 'p4screenHTML renders unified Leadership hub');
  ok(hubOverview.includes('data-vlead-hub="1"'), 'hub container marker present');
  ok(hubOverview.includes('You are the Hokage'), 'overview shows player Kage status');
  ok(hubOverview.includes('data-vlead-tab="kage"'), 'Kage section tab present');
  ok(hubOverview.includes('data-vlead-tab="jonin"'), 'Jonin Commander section tab present');
  ok(hubOverview.includes('data-vlead-tab="anbu"'), 'ANBU section tab present');
  ok(hubOverview.includes('data-vlead-tab="roster"'), 'Village Roster section tab present');
  ok(!hubOverview.includes('data-vlead-tab="succession"'), 'Succession tab hidden when no seat is open');

  // Switch to Kage tab
  S.vlead.ui.sec = 'kage';
  const hubKage = VLEAD.renderHub(S);
  ok(hubKage.includes('data-vlead-act="cabinet"'), 'Kage tab holds Kage cabinet entry');
  ok(hubKage.includes('data-vlead-act="clanpol"'), 'Kage tab holds Clan politics entry');
  ok(hubKage.includes('Council'), 'Kage tab holds Council panel');
  ok(hubKage.includes('Appointments'), 'Kage tab holds Appointments');

  // Switch to Jonin tab
  S.vlead.ui.sec = 'jonin';
  const hubJonin = VLEAD.renderHub(S);
  ok(hubJonin.includes('Jōnin Commander'), 'Jonin tab renders commander section');

  // Switch to ANBU tab
  S.vlead.ui.sec = 'anbu';
  const hubAnbu = VLEAD.renderHub(S);
  ok(hubAnbu.includes('data-vlead-act="anbu-roster"'), 'ANBU tab holds ANBU roster entry for Kage/Commander');

  // Extensibility hooks for Phases 1B/2/3/4
  let actFired = null;
  let tickFired = 0;
  VLEAD.registerSection('kage', 'p3-test-policy', {
    order: 99,
    render: () => '<div data-test-sec="p3">Policy hook OK</div>'
  });
  VLEAD.registerTab('p4-test-tab', {
    label: 'TestTab', icon: '🧪', order: 99,
    visible: s => !!(s && s.vlead && s.vlead.succ && s.vlead.succ.open),
    render: () => '<div data-test-tab="p4">Custom tab OK</div>'
  });
  VLEAD.registerAction('test-act', payload => { actFired = payload; });
  VLEAD.registerTick('test-tick', () => { tickFired++; });

  S.vlead.ui.sec = 'kage';
  ok(VLEAD.renderHub(S).includes('data-test-sec="p3"'), 'registerSection injects cleanly into hub tab');
  S.vlead.succ.open = 1;
  ok(VLEAD.getTabs(S).some(t => t.id === 'succession'), 'Succession tab appears when S.vlead.succ.open = 1');
  ok(VLEAD.getTabs(S).some(t => t.id === 'p4-test-tab'), 'registerTab custom tab visible when predicate passes');
  ok(VLEAD.handleAction('test-act', 'ping') === true && actFired === 'ping', 'registerAction dispatches cleanly');
  ctx.politicsYear();
  ok(tickFired >= 1, 'registerTick runs on politicsYear');
  S.vlead.succ.open = 0;
}

// ---------- Suite 2: Old-save compatibility, JSON save/reload & heir carryover ----------
{
  const S = makeLife({ name: 'OldSave', clan: 'clan_nara', village: 'village_konoha', year: 45, by: 20 });
  delete S.vlead; // simulate legacy save with no S.vlead
  const vl = VLEAD.ensureState(S);
  ok(vl && vl.v === 1 && vl.vil === 'village_konoha', 'legacy save initializes S.vlead v1 cleanly');
  ok(!('loyalty' in vl) && !('roster' in vl), 'S.vlead does not duplicate loyalty or roster');

  vl.ui.sec = 'roster';
  vl.ui.f.clan = 'clan_nara';
  vl.policy.military = 2;
  vl.anbu.duty['char_kakashi_hatake'] = 'guard';

  const serialized = JSON.stringify(S);
  const restored = JSON.parse(serialized);
  const vl2 = VLEAD.ensureState(restored);
  ok(vl2.ui.sec === 'roster' && vl2.ui.f.clan === 'clan_nara', 'S.vlead ui & filters survive JSON save/reload');
  ok(vl2.policy.military === 2 && vl2.anbu.duty['char_kakashi_hatake'] === 'guard', 'S.vlead policy & anbu duty survive JSON save/reload');

  // Heir carryover: carries policy for same village, resets personal succession/ui
  vl.succ.camp = 3;
  vl.succ.deals = ['clan_hyuga'];
  const heir = makeLife({ name: 'Heir', clan: 'clan_nara', village: 'village_konoha', year: 65, by: 50 });
  VLEAD.carryOverToHeir(S, heir);
  ok(heir.vlead.policy.military === 2, 'heir carries village-level policy');
  ok(heir.vlead.succ.camp === 0 && heir.vlead.succ.deals.length === 0 && heir.vlead.ui.sec === 'overview', 'heir drops personal succession campaign & resets ui.sec');
}

// ---------- Suite 3: Full Village Roster & Filtering ----------
{
  const S = makePlayerKage('village_konoha', 41, 'clan_uchiha');
  const all = VLEAD.getRoster({ village: 'village_konoha', state: S });
  ok(all.length >= 10, 'Konoha year-41 roster lists living village ninja (' + all.length + ')');
  ok(all.some(r => r.isPlayer && r.id === 'player'), 'player appears in their village roster');

  // Every entry has required fields: age, strength, loyalty, assignment, clan, rank, division
  const badRow = all.find(r =>
    typeof r.age !== 'number' || r.age < 0 ||
    typeof r.strength !== 'number' || r.strength <= 0 ||
    typeof r.loyalty !== 'number' || r.loyalty < 0 || r.loyalty > 100 ||
    !r.assignment || !r.rank || !r.division || !r.clan
  );
  ok(!badRow, 'every roster entry has valid age, strength, loyalty, assignment, clan, rank, division' + (badRow ? ' (bad: ' + JSON.stringify(badRow) + ')' : ''));

  // Excludes other-village ninja (e.g. Gaara / Rasa / Onoki / Mei)
  ok(!all.some(r => r.id === 'char_rasa_kazekage' || r.id === 'char_onoki_tsuchikage'), 'other-village ninja excluded from Konoha roster');

  // Excludes dead characters recorded via WLEDGER.recordDeath
  const victim = all.find(r => r.canon && !r.isPlayer && r.id !== 'char_hiruzen_sarutobi');
  ok(!!victim, 'found a living canon ninja to test WLEDGER death exclusion');
  if (victim) {
    WLEDGER.recordDeath(victim.id, { name: victim.name, year: 41, cause: 'Battle', source: 'smoke' });
    const afterDeath = VLEAD.getRoster({ village: 'village_konoha', state: S });
    ok(!afterDeath.some(r => r.id === victim.id), 'dead ninja (' + victim.name + ') excluded from roster');
  }

  // Filters: clan, rank, division, combined, and search query
  const uchihaOnly = VLEAD.getRoster({ village: 'village_konoha', state: S, clan: 'clan_uchiha' });
  ok(uchihaOnly.length >= 1 && uchihaOnly.every(r => r.clan === 'clan_uchiha'), 'clan filter returns only Uchiha (' + uchihaOnly.length + ')');

  const kageOnly = VLEAD.getRoster({ village: 'village_konoha', state: S, rank: 'kage' });
  ok(kageOnly.length === 1 && kageOnly[0].isPlayer, 'rank=kage filter returns strictly 1 Kage (the player)');

  const joninOnly = VLEAD.getRoster({ village: 'village_konoha', state: S, rank: 'jonin' });
  ok(joninOnly.length >= 1 && joninOnly.every(r => r.rank === 'jonin'), 'rank=jonin filter returns only Jonin (' + joninOnly.length + ')');

  const regOnly = VLEAD.getRoster({ village: 'village_konoha', state: S, division: 'regular' });
  ok(regOnly.length >= 1 && regOnly.every(r => r.division === 'regular'), 'division=regular filter returns only Regular Forces (' + regOnly.length + ')');

  const combined = VLEAD.getRoster({ village: 'village_konoha', state: S, clan: 'clan_uchiha', rank: 'kage', division: 'kage_office' });
  ok(combined.length === 1 && combined[0].isPlayer, 'combined clan+rank+division filter works accurately');

  const searchRes = VLEAD.getRoster({ village: 'village_konoha', state: S, query: 'Hiruzen' });
  ok(searchRes.length === 1 && searchRes[0].id === 'char_hiruzen_sarutobi', 'search query finds Hiruzen cleanly');

  // Rendered HTML includes age, strength, loyalty, assignment & filter controls
  S.vlead.ui.sec = 'roster';
  const rHtml = VLEAD.renderHub(S);
  ok(rHtml.includes('data-vlead-filter="clan"') && rHtml.includes('data-vlead-filter="rank"') && rHtml.includes('data-vlead-filter="div"'), 'Roster HTML renders clan, rank, division filters');
  ok(rHtml.includes('Strength') && rHtml.includes('Loyalty') && rHtml.includes('Assignment:') && rHtml.includes('Age '), 'Roster HTML displays age, strength, loyalty, and assignment');
}

// ---------- Suite 4: Zero Duplicate Canon Kage (All 5 Great Villages & All Bug Sites) ----------
const KAGE_TITLE_RX = /(First|Second|Third|Fourth|Fifth|Sixth|Seventh)\s+(Hokage|Kazekage|Mizukage|Raikage|Tsuchikage)/i;
const FIVE = [
  ['village_konoha', 'clan_hyuga', 41, 'char_hiruzen_sarutobi', 'Third Hokage'],
  ['village_konoha', 'clan_hyuga', 62, 'char_minato_namikaze', 'Fourth Hokage'],
  ['village_konoha', 'clan_hyuga', 77, 'char_tsunade_senju', 'Fifth Hokage'],
  ['village_suna', 'clan_sabaku', 41, 'char_third_kazekage', 'Third Kazekage'],
  ['village_kiri', 'clan_hozuki', 41, 'char_third_mizukage', 'Third Mizukage'],
  ['village_kumo', 'clanless', 41, 'char_third_raikage', 'Third Raikage'],
  ['village_iwa', 'clanless', 41, 'char_onoki_tsuchikage', 'Third Tsuchikage']
];

for (const [v, cl, yr, dispId, expectedTitle] of FIVE) {
  const S = makePlayerKage(v, yr, cl);
  const disp = VLEAD.getDisplacedCanonKage(v, yr, S);
  ok(disp.ids.includes(dispId), v + '@' + yr + ': detects displaced canon Kage ' + dispId);

  const active = VLEAD.getActiveKage(v, yr, S);
  ok(active && active.isPlayer && active.title === expectedTitle, v + '@' + yr + ': active Kage is player (' + expectedTitle + ')');

  // 4A. Village Roster: strictly 1 Kage, displaced canon Kage is NOT Kage and has no Kage title
  const roster = VLEAD.getRoster({ village: v, state: S });
  const kages = roster.filter(r => r.isKage || r.rank === 'kage');
  ok(kages.length === 1 && kages[0].isPlayer, v + '@' + yr + ': Roster has strictly 1 Kage (player)');
  const dispRow = roster.find(r => r.id === dispId);
  if (dispRow) {
    ok(!dispRow.isKage && dispRow.rank !== 'kage' && !KAGE_TITLE_RX.test(dispRow.role) && !KAGE_TITLE_RX.test(dispRow.rankLabel),
      v + '@' + yr + ': Roster gives displaced ' + dispId + ' neutral non-Kage role (' + dispRow.role + ')');
  }

  // 4B. Council members (D1): zero displaced canon Kage AND zero duplicate elders/members
  // Also inject a stale displaced member + duplicate elder to verify cvEnsure cleans old saves!
  const c0 = CV.ensure();
  c0.m.push({ n: 'Dup Elder', cid: 'char_dup_test', role: 'elder', w: 4, f: 'trad', op: 50, cl: 'clanless', y: yr });
  c0.m.push({ n: 'Dup Elder', cid: 'char_dup_test', role: 'elder', w: 4, f: 'trad', op: 50, cl: 'clanless', y: yr });
  c0.m.push({ n: 'Displaced Kage', cid: dispId, role: 'post', w: 3, f: 'trad', op: 50, cl: 'clanless', y: yr });
  const c = CV.ensure();
  ok(!c.m.some(m => m.cid === dispId), v + '@' + yr + ': Council excludes displaced canon Kage ' + dispId);
  const seenKeys = new Set();
  let dupFound = false;
  c.m.forEach(m => {
    const k = (m.cid || m.n.toLowerCase()) + '|' + m.role;
    if (seenKeys.has(k)) dupFound = true;
    seenKeys.add(k);
  });
  ok(!dupFound, v + '@' + yr + ': Council has zero duplicate elders or members');

  // 4C. People tab -> Powerhouses & peopleLists() (D2)
  const pl = G.peopleLists();
  const plDisp = pl.alive.find(x => x.id === dispId);
  if (plDisp) {
    ok(!KAGE_TITLE_RX.test(String(plDisp.role || '')), v + '@' + yr + ': peopleLists() strips Kage title from ' + dispId + ' (' + plDisp.role + ')');
  }
  if (typeof ctx.fieldRoster === 'function') {
    const fr = ctx.fieldRoster(v);
    const frDisp = fr.find(x => x.id === dispId);
    if (frDisp) {
      ok(!KAGE_TITLE_RX.test(String(frDisp.role || '')), v + '@' + yr + ': fieldRoster() Powerhouses has no Kage title on ' + dispId);
    }
  }

  // 4D. hxRole (D3)
  if (typeof ctx.hxRole === 'function' && ctx.CHAR && ctx.CHAR[dispId]) {
    const hr = ctx.hxRole(ctx.CHAR[dispId], yr);
    ok(!KAGE_TITLE_RX.test(hr), v + '@' + yr + ': hxRole strips Kage title from ' + dispId + ' (' + hr + ')');
  }

  // 4E. KH_COUP.sittingKage & P4.kageNow (D4)
  if (ctx.KH_COUP && ctx.KH_COUP.sittingKage) {
    const sk = ctx.KH_COUP.sittingKage(v, yr);
    ok(sk && sk.player && sk.cid !== dispId, v + '@' + yr + ': KH_COUP.sittingKage returns player, not ' + dispId);
  }
  const pk = P4.kageNow(v, yr);
  ok(pk && pk.player && pk.n === S.name, v + '@' + yr + ': P4.kageNow returns player, not ' + dispId);
}

// 4E-2. D5: Year-79 Summit does not seat Danzo as Konoha chair when player is Hokage
{
  const suSrc = fs.readFileSync(path.join(APP, 'src/summit.js'), 'utf8');
  const d5Line = suSrc.split('\n').find(ln => /sm\.D='L';sm\.K\.L=D/.test(ln)) || '';
  ok(/if\(!me\)/.test(d5Line), 'D5: src/summit.js checks player Hokage (!me) before seating Danzo in year 79');
}

// 4E-3. D7: After player dies in office as Third Hokage, displaced Hiruzen is NOT voted in as Fourth Hokage
{
  let reElected = 0;
  for (let trial = 0; trial < 5; trial++) {
    const S = makePlayerKage('village_konoha', 41, 'clan_hyuga');
    S.alive = false;
    if (typeof ctx.p4vacate === 'function') {
      ctx.p4vacate();
      if (S.pol && S.pol.seat && (S.pol.seat.id === 'char_hiruzen_sarutobi' || /Hiruzen/i.test(String(S.pol.seat.n || '')))) {
        reElected++;
      }
    }
  }
  ok(reElected === 0, 'D7: displaced Hiruzen is never voted in as Fourth Hokage after player dies in office');
}

// 4F. Non-Kage player: normal canon Kage resolution still works cleanly!
{
  const S = makeLife({ name: 'GeninRen', clan: 'clan_hyuga', village: 'village_konoha', year: 41, by: 25 });
  S.rank = 'genin';
  const disp = VLEAD.getDisplacedCanonKage('village_konoha', 41, S);
  ok(disp.ids.length === 0, 'non-Kage player displaces zero canon Kage');
  const active = VLEAD.getActiveKage('village_konoha', 41, S);
  ok(active && !active.isPlayer && active.id === 'char_hiruzen_sarutobi', 'non-Kage Konoha year-41 active Kage is Hiruzen Sarutobi');
  const roster = VLEAD.getRoster({ village: 'village_konoha', state: S });
  const kages = roster.filter(r => r.isKage);
  ok(kages.length === 1 && kages[0].id === 'char_hiruzen_sarutobi', 'non-Kage Konoha roster has strictly 1 canon Kage (Hiruzen)');
}

// ---------- Suite 5: Zero Boruto check ----------
{
  const vrSrc = fs.readFileSync(path.join(APP, 'src/village-roster.js'), 'utf8').toLowerCase();
  const banned = ['boruto', 'sarada', 'mitsuki', 'kawaki', 'himawari', 'isshiki', 'momoshiki', 'eida', 'jigen', 'kara'];
  const hit = banned.find(w => vrSrc.includes(w));
  ok(!hit, 'src/village-roster.js has zero Boruto content' + (hit ? ' (hit: ' + hit + ')' : ''));
}

console.log('smoke-leadership-p1: ' + passes + ' passed, ' + fails + ' failed');
process.exit(fails ? 1 : 0);
