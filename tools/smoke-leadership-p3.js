#!/usr/bin/env node
// Real Village Leadership Phase 3 smoke test: Kage & Jōnin Commander Executive Decisions (src/village-exec.js)
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const srcExec = fs.readFileSync(path.join(ROOT, 'src', 'village-exec.js'), 'utf8');
const srcSmoke = fs.readFileSync(__filename, 'utf8');

let pass = 0, fail = 0;
function ok(cond, msg) {
  if (cond) { pass++; }
  else { fail++; console.error('FAIL:', msg); }
}

function createEnv() {
  const store = {};
  const els = {};
  function mkEl(tag) {
    return {
      tagName: (tag || 'DIV').toUpperCase(),
      style: {},
      className: '',
      classList: {
        _s: new Set(),
        add(c) { this._s.add(c); },
        remove(c) { this._s.delete(c); },
        toggle(c, f) { if (f === undefined) { if (this._s.has(c)) this._s.delete(c); else this._s.add(c); } else if (f) this._s.add(c); else this._s.delete(c); },
        contains(c) { return this._s.has(c); }
      },
      innerHTML: '',
      textContent: '',
      children: [],
      appendChild(c) { this.children.push(c); return c; },
      removeChild() {},
      remove() {},
      before() {},
      addEventListener() {},
      setAttribute() {},
      getAttribute() { return null; },
      querySelector() { return null; },
      querySelectorAll() { return []; },
      getContext() { return null; }
    };
  }
  const body = mkEl('body');
  const ctx = {
    console, Math, Date, JSON, Object, Array, String, Number, Boolean, RegExp, Error, Set, Map,
    parseInt, parseFloat, isNaN, isFinite,
    setTimeout: () => 0, clearTimeout: () => {}, setInterval: () => 0, clearInterval: () => {},
    document: {
      getElementById: id => els[id] || (els[id] = mkEl('div')),
      querySelectorAll: () => [],
      querySelector: () => null,
      createElement: tag => mkEl(tag),
      addEventListener() {},
      body,
      documentElement: mkEl('html')
    },
    localStorage: {
      getItem: k => (k in store ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); },
      removeItem: k => { delete store[k]; }
    },
    navigator: { userAgent: 'node-smoke' },
    location: { search: '', href: 'http://localhost/' },
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    addEventListener() {}, removeEventListener() {},
    HEADLESS: true,
    SL_AUTO: true
  };
  ctx.window = ctx;
  ctx.self = ctx;
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  for (let s of scripts) {
    if (!s.trim()) continue;
    if (s.includes('ENGINE.seal();')) {
      s = s.replace('ENGINE.seal();', 'globalThis.__getS=()=>S;globalThis.__newLife=(o)=>newLife(o);globalThis.__getMQ=()=>modalQ;globalThis.__setModalOn=(v)=>{modalOn=v;};ENGINE.seal();');
    }
    vm.runInContext(s, ctx);
  }
  return ctx;
}

const ctx = createEnv();
const VX = ctx.VLEAD_EXEC;
ok(!!VX && typeof VX === 'object', 'window.VLEAD_EXEC is exposed');

function makeLife(opts) {
  opts = opts || {};
  ctx.__newLife({
    name: opts.name || 'Tobirama Test',
    clan: opts.clan || 'clan_senju',
    village: opts.village || 'village_konoha',
    by: opts.by != null ? opts.by : 20
  });
  const s = ctx.__getS();
  s.age = opts.age != null ? opts.age : 28;
  s.rank = opts.rank || 'jonin';
  s.level = opts.level || 35;
  s.villageStanding = opts.standing != null ? opts.standing : 75;
  s.ryo = 50000;
  s.posts = Array.isArray(opts.posts) ? opts.posts.slice() : [];
  if (ctx.P4 && ctx.P4.ensure) ctx.P4.ensure(s);
  if (s.rank === 'kage' && s.pol) {
    s.pol.kage = s.name;
    s.pol.seat = { id: 'player', n: s.name, t: 'Hokage', since: s.by + s.age, player: 1 };
  }
  return s;
}

// =========================================================================
// 1. Old-save hydration & S.vlead.exec default initialization
// =========================================================================
{
  const s1 = makeLife({ rank: 'jonin' });
  delete s1.vlead;
  const ex1 = VX.ensureState(s1);
  ok(!!ex1 && s1.vlead && s1.vlead.exec === ex1, '1.1 initializes S.vlead.exec on missing S.vlead');
  ok(ex1.policies.academyFunding === 'standard' && ex1.policies.militaryReadiness === 'peacetime' && ex1.policies.diplomacy === 'pragmatic' && ex1.policies.anbuSecrecy === 'standard', '1.2 default 4 policy levers initialized');
  ok(ex1.joninCmd.missionPriority === 'balanced' && ex1.joninCmd.homeDefense.level === 1, '1.3 default Jōnin Commander state initialized');

  // Partial S.vlead (simulating Phase 1/2 keys already present + partial/corrupt exec)
  const s2 = makeLife({ rank: 'kage' });
  s2.vlead = { role: 'kage', phase1Flag: 'kept', exec: { policies: { academyFunding: 'generous', diplomacy: 'INVALID' }, metrics: { publicTrust: 999 } } };
  const ex2 = VX.ensureState(s2);
  ok(s2.vlead.phase1Flag === 'kept', '1.4 preserves sibling Phase 1/2 keys on S.vlead');
  ok(ex2.policies.academyFunding === 'generous', '1.5 preserves valid partial policy');
  ok(ex2.policies.diplomacy === 'pragmatic', '1.6 repairs invalid policy level to default');
  ok(ex2.metrics.publicTrust === 100, '1.7 clamps out-of-range metric values');
}

// =========================================================================
// 2. Kage Appointments (Jōnin Commander & ANBU Commander)
// =========================================================================
{
  const s = makeLife({ rank: 'kage', name: 'Hashirama Test', by: 20, age: 30 });
  ok(VX.isKage(s) === true && VX.getRole(s) === 'kage', '2.1 Kage role detected');

  const jcCands = VX.listAppointeeCandidates('jonin_cmdr', s);
  const acCands = VX.listAppointeeCandidates('anbu_cmdr', s);
  ok(jcCands.length >= 2, '2.2 lists eligible Jōnin Commander candidates (' + jcCands.length + ')');
  ok(acCands.length >= 2, '2.3 lists eligible ANBU Commander candidates (' + acCands.length + ')');

  const defBefore = VX.ensureState(s).metrics.defenseReadiness;
  const r1 = VX.appointCommander('jonin_cmdr', jcCands[0].id, s);
  ok(r1.ok && s.vlead.exec.appointments.jonin_cmdr.id === jcCands[0].id, '2.4 appoints Jōnin Commander');
  ok(s.vlead.exec.metrics.defenseReadiness > defBefore, '2.5 Jōnin Commander appointment boosts defenseReadiness');

  const r1b = VX.appointCommander('jonin_cmdr', jcCands[1].id, s);
  ok(r1b.ok && s.vlead.exec.appointments.jonin_cmdr.id === jcCands[1].id, '2.6 replaces Jōnin Commander cleanly');
  ok(s.vlead.exec.appointmentHistory.length === 2 && s.vlead.exec.appointmentHistory[1].prevName === jcCands[0].name, '2.7 records replacement history');

  const intelBefore = s.vlead.exec.metrics.intelNetwork;
  const r2 = VX.appointCommander('anbu_cmdr', acCands[0].id, s);
  ok(r2.ok && s.vlead.exec.appointments.anbu_cmdr.id === acCands[0].id, '2.8 appoints ANBU Commander');
  ok(s.vlead.exec.metrics.intelNetwork > intelBefore, '2.9 ANBU Commander appointment boosts intelNetwork');

  const badRole = VX.appointCommander('invalid_role', jcCands[0].id, s);
  ok(!badRole.ok, '2.10 rejects unknown commander role');

  const nonKage = makeLife({ rank: 'jonin' });
  const denied = VX.appointCommander('jonin_cmdr', null, nonKage);
  ok(!denied.ok, '2.11 non-Kage cannot appoint commanders');
}

// =========================================================================
// 3. Kage Village Direction & Policy (4 levers + yearly effects)
// =========================================================================
{
  const s = makeLife({ rank: 'kage', by: 20, age: 30 });
  const ex = VX.ensureState(s);

  const p1 = VX.setPolicy('academyFunding', 'generous', s);
  const p2 = VX.setPolicy('militaryReadiness', 'mobilized', s);
  const p3 = VX.setPolicy('diplomacy', 'coalition', s);
  const p4 = VX.setPolicy('anbuSecrecy', 'shadow', s);
  ok(p1.ok && p2.ok && p3.ok && p4.ok, '3.1 all 4 policy levers accept valid settings');
  ok(ex.policies.academyFunding === 'generous' && ex.policies.militaryReadiness === 'mobilized' && ex.policies.diplomacy === 'coalition' && ex.policies.anbuSecrecy === 'shadow', '3.2 all 4 policy levers stored');

  const badPol = VX.setPolicy('academyFunding', 'nonexistent', s);
  ok(!badPol.ok, '3.3 rejects invalid policy level');

  const recBefore = ex.metrics.recruitQuality;
  const defBefore = ex.metrics.defenseReadiness;
  const dipBefore = ex.metrics.diplomaticStanding;
  const intBefore = ex.metrics.intelNetwork;
  const trBefore = ex.metrics.treasuryReserve;

  const tick = VX.onYearTick(s);
  ok(!!tick && !tick.skipped && tick.policies && tick.policies.academyFunding === 'generous', '3.4 onYearTick applies policies');
  ok(ex.metrics.recruitQuality > recBefore, '3.5 generous academyFunding raises recruitQuality on yearly tick');
  ok(ex.metrics.defenseReadiness > defBefore, '3.6 mobilized militaryReadiness raises defenseReadiness on yearly tick');
  ok(ex.metrics.diplomaticStanding > dipBefore, '3.7 coalition diplomacy raises diplomaticStanding on yearly tick');
  ok(ex.metrics.intelNetwork > intBefore, '3.8 shadow anbuSecrecy raises intelNetwork on yearly tick');
  ok(ex.metrics.treasuryReserve !== trBefore, '3.9 yearly policy upkeep/trade modifies treasuryReserve');

  const tickDup = VX.onYearTick(s);
  ok(tickDup && tickDup.skipped === true, '3.10 onYearTick is idempotent within the same year');
}

// =========================================================================
// 4. Kage Major Promotion Approve / Veto Flow
// =========================================================================
{
  const s = makeLife({ rank: 'kage', by: 20, age: 30 });
  const ex = VX.ensureState(s);
  const seeded = VX.seedMajorPromotions(s, 2);
  ok(seeded.length === 2, '4.1 seeds 2 pending major promotion dossiers');

  const strBefore = ex.metrics.villageStrength;
  const idApprove = seeded[0].id;
  const idVeto = seeded[1].id;

  const rApp = VX.decideMajorPromotion(idApprove, 'approved', s);
  ok(rApp.ok && rApp.record.decision === 'approved', '4.2 approves major promotion');
  ok(ex.metrics.villageStrength > strBefore, '4.3 approved promotion boosts villageStrength');

  const rVet = VX.decideMajorPromotion(idVeto, 'vetoed', s);
  ok(rVet.ok && rVet.record.decision === 'vetoed', '4.4 vetoes major promotion');
  ok(ex.majorPromotions.pending.length === 0 && ex.majorPromotions.history.length === 2, '4.5 moves both dossiers to history');
}

// =========================================================================
// 5. Kage Yearly Village Crises (Kage Office ONLY — NEVER forced frontline)
// =========================================================================
{
  const s = makeLife({ rank: 'kage', by: 20, age: 25 }); // year 45 = during WW2 (44-48)
  const ex = VX.ensureState(s);
  ok(VX.isKageExemptFromFrontline(s) === true, '5.1 isKageExemptFromFrontline returns true for Kage');

  // Appoint a Jōnin Commander so commander bonus applies
  VX.appointCommander('jonin_cmdr', null, s);

  const trig = VX.triggerYearlyCrisis(s, { key: 'border_skirmish', force: true });
  ok(trig.ok && trig.crisis && trig.crisis.key === 'border_skirmish', '5.2 triggers Kage Office yearly crisis');
  ok(trig.crisis.officeOnly === true && trig.crisis.forcedFrontline === false, '5.3 crisis is strictly officeOnly and never forces frontline');
  ok(trig.crisis.choices.length >= 2, '5.4 crisis provides >= 2 executive choices (' + trig.crisis.choices.length + ')');

  const res = VX.resolveCrisis('dispatch_jonin', s);
  ok(res.ok && res.record.handledFrom === 'kage_office' && res.record.forcedFrontline === false, '5.5 crisis resolved strictly from Kage Office');
  ok(ex.crises.active === null && ex.crises.history.length === 1, '5.6 crisis archived to history');

  // Verify warsYear() during an active Great War NEVER forces Kage into foot-soldier wEvent
  let footSoldierTriggered = false;
  const mq = ctx.__getMQ();
  ctx.__setModalOn(true);
  for (let i = 0; i < 15; i++) {
    mq.length = 0;
    s.war = { on: null, squad: [], ev: -1, offer: -1, early: 0, cas: 0, mu: null };
    ctx.warsYear();
    if (mq.some(m => m && Array.isArray(m.choices) && m.choices.some(c => /war mission/i.test(c.text || '')))) {
      footSoldierTriggered = true;
    }
  }
  mq.length = 0;
  ctx.__setModalOn(false);
  ok(!footSoldierTriggered, '5.7 warsYear never forces Kage into foot-soldier frontline wEvent');
}

// =========================================================================
// 6. Jōnin Commander Duties
// =========================================================================
{
  const s = makeLife({ rank: 'jonin', posts: ['jonin_cmdr'], name: 'Shikaku Test', by: 20, age: 32 });
  const ex = VX.ensureState(s);
  ok(VX.isJoninCommander(s) === true && VX.getRole(s) === 'jonin_cmdr', '6.1 Jōnin Commander role detected');
  ok(VX.isKageExemptFromFrontline(s) === false, '6.2 non-Kage Jōnin Commander is not Kage-exempt');

  // 6a. Approve / Defer / Deny Jōnin Promotions
  const dossiers = VX.seedJoninPromotions(s, 3);
  ok(dossiers.length === 3, '6.3 seeds 3 Jōnin promotion dossiers');
  const strBefore = ex.metrics.villageStrength;
  const [jpId0, jpId1, jpId2] = dossiers.map(d => d.id);
  const jp1 = VX.reviewJoninPromotion(jpId0, 'approved', s);
  const jp2 = VX.reviewJoninPromotion(jpId1, 'deferred', s);
  const jp3 = VX.reviewJoninPromotion(jpId2, 'denied', s);
  ok(jp1.ok && jp2.ok && jp3.ok, '6.4 supports approved, deferred, and denied Jōnin promotion decisions');
  ok(ex.metrics.villageStrength > strBefore, '6.5 approved Jōnin promotion boosts villageStrength');
  ok(ex.joninCmd.promotionQueue.length === 0 && ex.joninCmd.promotionHistory.length === 3, '6.6 Jōnin promotion history recorded');

  // 6b. Set Village Mission Priorities
  const mpRes = VX.setMissionPriority('intel_recon', s);
  ok(mpRes.ok && ex.joninCmd.missionPriority === 'intel_recon', '6.7 sets mission priority to intel_recon');
  const mpRes2 = VX.setMissionPriority('high_rank_contracts', s);
  ok(mpRes2.ok && ex.joninCmd.missionPriority === 'high_rank_contracts', '6.8 switches mission priority to high_rank_contracts');
  ok(!VX.setMissionPriority('bad_priority', s).ok, '6.9 rejects unknown mission priority');

  // 6c. Organize Home Defense
  const rat0 = ex.joninCmd.homeDefense.defenseRating;
  const hd1 = VX.organizeHomeDefense('set_posture', { posture: 'barrier_perimeter' }, s);
  const hd2 = VX.organizeHomeDefense('assign_patrols', { patrolSectors: 5, garrisonAssigned: 90 }, s);
  const hd3 = VX.organizeHomeDefense('upgrade_level', {}, s);
  const hd4 = VX.organizeHomeDefense('run_drill', {}, s);
  ok(hd1.ok && hd2.ok && hd3.ok && hd4.ok, '6.10 home defense posture, patrols, upgrade, and drill all succeed');
  ok(ex.joninCmd.homeDefense.level === 2 && ex.joninCmd.homeDefense.drillsCompleted === 1, '6.11 home defense level & drill count updated');
  ok(ex.joninCmd.homeDefense.defenseRating > rat0, '6.12 home defense rating improved (' + rat0 + ' -> ' + ex.joninCmd.homeDefense.defenseRating + ')');
  ok(!VX.organizeHomeDefense('run_drill', {}, s).ok, '6.13 prevents duplicate emergency drill in same year');

  // 6d. Chair Succession Talks
  const scOpen = VX.conveneSuccessionTalks('Kage seat vacant', s);
  ok(scOpen.ok && scOpen.session && scOpen.session.candidates.length >= 2, '6.14 convenes Kage succession talks');
  const candId = scOpen.session.candidates[0].id;
  const votesBefore = scOpen.session.candidates[0].votes;
  const scEnd = VX.endorseSuccessionCandidate(candId, s);
  ok(scEnd.ok && scEnd.endorsed.votes === votesBefore + 5, '6.15 chair endorsement adds decisive vote weight');
  const scDone = VX.concludeSuccessionTalks(s);
  ok(scDone.ok && scDone.record && scDone.record.winnerId && scDone.record.tally.length >= 2, '6.16 concludes succession talks and records winner & tally');
  ok(ex.joninCmd.succession.active === null && ex.joninCmd.succession.history.length === 1, '6.17 archives succession outcome to history');
}

// =========================================================================
// 7. Save / Load Persistence Round-Trip
// =========================================================================
{
  const s = makeLife({ rank: 'kage', posts: ['jonin_cmdr'], name: 'Persist Kage', by: 20, age: 35 });
  VX.appointCommander('jonin_cmdr', null, s);
  VX.appointCommander('anbu_cmdr', null, s);
  VX.setPolicy('academyFunding', 'generous', s);
  VX.setPolicy('diplomacy', 'coalition', s);
  VX.seedMajorPromotions(s, 1);
  VX.decideMajorPromotion(s.vlead.exec.majorPromotions.pending[0].id, 'approved', s);
  VX.triggerYearlyCrisis(s, { key: 'spy_leak', force: true });
  VX.resolveCrisis('anbu_purge', s);
  VX.setMissionPriority('village_defense', s);
  VX.organizeHomeDefense('set_posture', { posture: 'rapid_response' }, s);
  VX.conveneSuccessionTalks('Planned retirement', s);
  VX.concludeSuccessionTalks(s);

  const rawJson = JSON.stringify(s);
  const parsed = JSON.parse(rawJson);
  const restored = makeLife({ rank: 'kage' });
  VX.hydrate(parsed.vlead.exec, restored);

  ok(JSON.stringify(restored.vlead.exec) === JSON.stringify(s.vlead.exec), '7.1 full JSON save/load round-trip preserves S.vlead.exec identically');
  ok(restored.vlead.exec.appointments.jonin_cmdr.name === s.vlead.exec.appointments.jonin_cmdr.name, '7.2 appointments persist across reload');
  ok(restored.vlead.exec.policies.academyFunding === 'generous' && restored.vlead.exec.policies.diplomacy === 'coalition', '7.3 policies persist across reload');
  ok(restored.vlead.exec.crises.history.length === 1 && restored.vlead.exec.joninCmd.succession.history.length === 1, '7.4 crisis & succession records persist across reload');
}

// =========================================================================
// 8. Hub Rendering Smoke Check
// =========================================================================
{
  const sk = makeLife({ rank: 'kage', name: 'Render Kage', by: 20, age: 30 });
  VX.triggerYearlyCrisis(sk, { key: 'clan_dispute', force: true });
  VX.seedMajorPromotions(sk, 1);
  const kHtml = VX.renderSection(sk);
  ok(kHtml.includes('Executive Decisions') && kHtml.includes('Command Appointments') && kHtml.includes('Village Direction') && kHtml.includes('Kage Office Crisis'), '8.1 Kage hub panel renders all expected sections');
  ok(!/\bundefined\b|\bNaN\b/.test(kHtml), '8.2 Kage hub HTML has zero undefined/NaN');

  const sj = makeLife({ rank: 'jonin', posts: ['jonin_cmdr'], name: 'Render JCmd', by: 20, age: 30 });
  VX.seedJoninPromotions(sj, 1);
  const jHtml = VX.renderSection(sj);
  ok(jHtml.includes('Village Mission Priorities') && jHtml.includes('Home Defense Organization') && jHtml.includes('Jōnin Promotion Dossiers') && jHtml.includes('Succession Talks'), '8.3 Jōnin Commander hub panel renders all expected sections');
  ok(!/\bundefined\b|\bNaN\b/.test(jHtml), '8.4 Jōnin Commander hub HTML has zero undefined/NaN');

  // Verify the unified Leadership hub includes Executive Decisions on the Kage tab
  const hubState = ctx.__getS();
  if (hubState && hubState.vlead) { hubState.vlead.ui = hubState.vlead.ui || {}; hubState.vlead.ui.sec = 'kage'; }
  const p4Html = ctx.P4.screenHTML();
  ok(p4Html.includes('vlead-exec-panel'), '8.5 P4.screenHTML integrates Executive Decisions panel cleanly');
}

// =========================================================================
// 9. Canon-Only Next-Gen Term Scan
// =========================================================================
{
  // Build banned-term regex from parts so the smoke test file itself contains zero literal banned terms
  const banned = new RegExp('\\b(' + [
    'bor' + 'uto', 'ka' + 'waki', 'sar' + 'ada', 'mit' + 'suki',
    'is' + 'shiki', 'momo' + 'shiki', 'kin' + 'shiki', 'ura' + 'shiki',
    'shi' + 'bai', 'ei' + 'da', 'dae' + 'mon', 'ji' + 'gen',
    'ka' + 'ra', 'am' + 'ado', 'hi' + 'mawari'
  ].join('|') + ')\\b', 'i');

  ok(!banned.test(srcExec), '9.1 src/village-exec.js contains ZERO banned next-gen terms');
  ok(!banned.test(srcSmoke), '9.2 tools/smoke-leadership-p3.js contains ZERO banned next-gen terms');
}

console.log('smoke-leadership-p3: ' + pass + ' passed, ' + fail + ' failed');
process.exit(fail > 0 ? 1 : 0);
