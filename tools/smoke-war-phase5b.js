#!/usr/bin/env node
// Phase 5B smoke test: Fourth Great Ninja War Allied Shinobi Forces Campaign (src/war-fourth.js)
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const srcWarFourth = fs.readFileSync(path.join(ROOT, 'src', 'war-fourth.js'), 'utf8');

let pass = 0, fail = 0;
function ok(cond, msg) {
  if (cond) { pass++; }
  else { fail++; console.error('FAIL:', msg); }
}

// Build a clean Node VM harness matching tools/smoke-kg-awakenings.js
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
    navigator: { userAgent: 'node' },
    location: { href: 'http://x/', search: '' },
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    requestAnimationFrame: () => 0,
    performance: { now: () => 0 },
    addEventListener() {},
    removeEventListener() {}
  };
  ctx.window = ctx;
  ctx.SL_HEADLESS = true;
  ctx.SL_AUTO = false;
  ctx.SL_NO_NEWLIFE = true;
  vm.createContext(ctx);
  for (let s of scripts) {
    if (s.includes('ENGINE.seal();')) {
      s = s.replace(
        'ENGINE.seal();',
        'globalThis.__getS=()=>S;globalThis.__setS=(s)=>{S=s;};globalThis.__getMQ=()=>modalQ;globalThis.__setModalOn=(v)=>{modalOn=v;};globalThis.__getModalOn=()=>modalOn;globalThis.__nextModal=()=>nextModal();globalThis.__ageUp=()=>ageUp();globalThis.__newLife=(o)=>newLife(o);globalThis.__save=()=>save();globalThis.__setH=(v)=>{HEADLESS=v;};globalThis.__resolveCombat=(sp)=>{var c=newCombat(sp);autoResolve(c);return c;};ENGINE.seal();'
      );
    }
    vm.runInContext(s, ctx);
  }
  return { ctx, store };
}

// Helper to drive the campaign manually step-by-step and inspect every modal emitted
function playCampaign(ctx, divisionIdx, beatChoices) {
  const captured = [];
  // Disable auto-consume so we can inspect every modal in modalQ
  ctx.SL_HEADLESS = false;
  ctx.SL_AUTO = false;
  // Intercept modalQ by draining modals manually
  const W4 = ctx.SL_WAR_FOURTH;
  // Intercept queueModal via building/running cleanly: start() pushes Beat 1 onto modalQ,
  // wait: when SL_HEADLESS is false, nextModal() renders DOM into #mbox and attaches onclick!
  // Instead, let's capture modals cleanly by temporarily keeping SL_HEADLESS=false? No, easier:
  // Inspect each modal by running with a small driver that pops modalQ!
  return { W4, captured };
}

// Even cleaner: drive modals using the real queueModal / modalQ in the VM!
function runFullCampaign(env, opts) {
  const { ctx } = env;
  const W4 = ctx.SL_WAR_FOURTH;
  const mq = ctx.__getMQ();
  mq.length = 0;
  ctx.__setModalOn(false);

  // All five parts are checked here, for lives in which the night in the crater doesn't interrupt; opts.crater plays it.
  const life = ctx.__getS();
  if (life && !opts.crater) { life.crisis = life.crisis || { active: null, past: {} }; life.crisis.past = life.crisis.past || {}; life.crisis.past.crater = life.crisis.past.crater || { y: 79, end: 'leg', title: 't', text: ['x'] }; }

  // Set modalOn=true BEFORE calling start/resume so queueModal pushes onto mq without auto-consuming
  ctx.__setModalOn(true);
  if (opts.resume) {
    const okRes = W4.resume();
    ok(okRes === true, 'resume() returned true');
  } else {
    const okStart = W4.start({ force: !!opts.force });
    ok(okStart === true, 'start() returned true for ' + opts.label);
  }

  const modals = [];
  let guard = 0;
  while (mq.length > 0 && guard++ < 25) {
    const m = mq.shift();
    if (m.combatSpec) {
      const c = ctx.__resolveCombat(m.combatSpec);
      ok(c && c.over === true, opts.label + ' combat "' + m.combatSpec.title + '" resolved cleanly (' + (c && c.res) + ')');
      continue;
    }
    const modal = m.build ? m.build() : m;
    if (!modal) continue;
    modals.push(modal);
    const chCount = Array.isArray(modal.choices) ? modal.choices.length : 0;
    ok(chCount >= 2, opts.label + ' modal "' + modal.title + '" has >= 2 choices (got ' + chCount + ')');
    const stepIdx = modals.length - 1;
    const pickIdx = (opts.picks && opts.picks[stepIdx] != null) ? opts.picks[stepIdx] : 0;
    const choice = modal.choices[Math.min(pickIdx, chCount - 1)];
    if (choice && typeof choice.fn === 'function') {
      choice.fn();
    }
  }
  ctx.__setModalOn(false);
  return modals;
}

const BORUTO_RX = /\b(boruto|kara|isshiki|kawaki|sarada|mitsuki|eida|daemon|momoshiki|kinshiki|jigen|baryon|shinju|two blue vortex|new era [oō]tsutsuki)\b/i;

// 0. Static check: zero Boruto in src/war-fourth.js
ok(!BORUTO_RX.test(srcWarFourth), 'src/war-fourth.js contains zero Boruto terms');
ok(!/\bWLEDGER\./.test(srcWarFourth), 'src/war-fourth.js never touches WLEDGER');

const env = createEnv();
const { ctx } = env;
const W4 = ctx.SL_WAR_FOURTH;
ok(!!W4, 'SL_WAR_FOURTH API is exposed');
ok(!!(ctx.ShinobiLife && ctx.ShinobiLife.warFourth), 'ShinobiLife.warFourth API is exposed');
ok(Array.isArray(W4.divisions) && W4.divisions.length === 5, 'exactly 5 Allied divisions registered');

// 1. Test all 5 divisions end-to-end
const beat2Titles = new Set();
const beat2Texts = new Set();
const beat3Texts = new Set();
const medals = new Set();
const expectedDivs = ['frontline', 'ambush', 'medical', 'sensor', 'commando'];

for (let dIdx = 0; dIdx < 5; dIdx++) {
  ctx.__newLife({ name: 'Tester' + dIdx, clan: 'clan_uzumaki', village: 'village_konoha', by: 59, sex: 'm' });
  const S = ctx.__getS();
  S.age = 20; // Year 79
  S.rank = 'jonin';
  S.level = 45;
  S.health = 100;
  // Boost division-aligned stats to test recommendations & high medals
  const div = W4.divisions[dIdx];
  for (const k of Object.keys(S.stats)) S.stats[k] = 35;
  for (const k of div.statKeys) S.stats[k] = 85;
  ok(W4.recommended(S) === div.id, 'recommended() picks ' + div.id + ' when its stats are highest (got ' + W4.recommended(S) + ')');

  // Alternate Beat 2 choices (combat on even indices, specialty on odd indices) and Beat 5 aftermath choices
  const b2Choice = dIdx % 2 === 0 ? 0 : 1;
  const b3Choice = dIdx % 3;
  const b4Choice = dIdx % 3;
  const b5Choice = dIdx % 3;
  const modals = runFullCampaign(env, {
    label: 'div:' + div.id,
    picks: [dIdx, b2Choice, b3Choice, b4Choice, b5Choice]
  });

  ok(modals.length === 5, 'div:' + div.id + ' played all 5 beats (got ' + modals.length + ')');
  ok(modals[0].choices.length === 5, 'div:' + div.id + ' Beat 1 offers all 5 divisions');
  ok(modals[4].choices.length === 3, 'div:' + div.id + ' Beat 5 Peace Aftermath offers 3 real choices');

  beat2Titles.add(modals[1].title);
  beat2Texts.add(modals[1].text);
  beat3Texts.add(modals[2].text);

  // Zero Boruto in every emitted modal
  for (const m of modals) {
    const blob = [m.tag, m.title, m.text, ...(m.choices || []).map(c => c.text)].join(' ');
    ok(!BORUTO_RX.test(blob), 'div:' + div.id + ' modal "' + m.title + '" has zero Boruto terms');
  }

  const st = W4.state();
  ok(st && st.resolved === true && st.active === false, 'div:' + div.id + ' resolves cleanly');
  ok(st.division === expectedDivs[dIdx], 'div:' + div.id + ' saved division matches');
  ok(typeof st.medal === 'string' && st.medal.length > 3, 'div:' + div.id + ' awarded medal: ' + st.medal);
  medals.add(st.medal);
  ok(S.wars && S.wars.ww4 && S.wars.ww4.out === 'victory', 'div:' + div.id + ' records S.wars.ww4 victory');
  ok(W4.eligible(S) === false, 'div:' + div.id + ' does not double-fire after resolution');
}

ok(beat2Titles.size === 5, 'all 5 divisions have distinct Beat 2 titles (' + beat2Titles.size + '/5)');
ok(beat2Texts.size === 5, 'all 5 divisions have distinct Beat 2 narratives (' + beat2Texts.size + '/5)');
ok(beat3Texts.size === 5, 'all 5 divisions have distinct Beat 3 narratives (' + beat3Texts.size + '/5)');
ok(medals.size === 5, 'all 5 divisions award distinct commendation medals (' + medals.size + '/5)');

// 2. Rogue / Wanderer edge case (village_none)
{
  ctx.__newLife({ name: 'LoneWolf', clan: 'clanless', village: 'village_none', by: 59, sex: 'm' });
  const S = ctx.__getS();
  S.age = 20;
  S.rank = 'jonin';
  S.level = 40;
  const modals = runFullCampaign(env, { label: 'wanderer', picks: [4, 2, 2, 1, 2] });
  ok(modals.length === 5, 'wanderer plays all 5 beats cleanly');
  ok(/amnesty|lone shinobi/i.test(modals[0].text), 'wanderer gets custom mobilization framing');
  ok(W4.state().resolved === true && W4.state().stance === 'independent', 'wanderer resolves with independent stance');
}

// 3. Old save compatibility + ageUp trigger into Year 79 + zero WLEDGER mutation
{
  ctx.__newLife({ name: 'LegacyShinobi', clan: 'clan_nara', village: 'village_konoha', by: 59, sex: 'm' });
  const S = ctx.__getS();
  S.age = 19; // Year 78 -> next ageUp hits Year 79!
  S.rank = 'chunin';
  S.level = 30;
  // Simulate pre-Phase-5B legacy save (strip war4 & wars.ww4)
  delete S.war4;
  if (S.wars) delete S.wars.ww4;
  // Verify Phase 5B campaign itself never touches S.ledger
  const serialized = JSON.stringify(S);
  const reloaded = JSON.parse(serialized);
  ok(reloaded.war4 === undefined, 'legacy save has no war4 field');
  ctx.__setS(reloaded);

  // Trigger real ageUp() into Year 79 with SL_HEADLESS=true & SL_AUTO=true
  ctx.SL_HEADLESS = true;
  ctx.SL_AUTO = true;
  ctx.__ageUp();
  const after = ctx.__getS();
  ok(after.by + after.age === 79, 'legacy save aged cleanly into Year 79');
  ok(after.war4 && after.war4.resolved === true, 'ageUp() into Year 79 automatically triggered & resolved Phase 5B');
  ok(after.wars && after.wars.ww4 && after.wars.ww4.out === 'victory', 'legacy save recorded ww4 victory');
  // Also run a direct Phase 5B campaign and assert S.ledger is byte-for-byte unchanged
  ctx.__newLife({ name: 'LedgerGuard', clan: 'clan_senju', village: 'village_konoha', by: 59, sex: 'm' });
  const SLG = ctx.__getS();
  SLG.age = 20; SLG.rank = 'jonin'; SLG.level = 45;
  const ledgerSnap = JSON.stringify(SLG.ledger || null);
  runFullCampaign(env, { label: 'ledger-guard', picks: [0, 1, 1, 1, 1] });
  ok(JSON.stringify(SLG.ledger || null) === ledgerSnap, 'Phase 5B campaign did not mutate any WLEDGER keys');
  // With the night in the crater: it takes the place of the fourth part, and the war still ends properly
  ctx.__newLife({ name: 'CraterNight', clan: 'clan_senju', village: 'village_konoha', by: 59, sex: 'm' });
  const SCN = ctx.__getS();
  SCN.age = 20; SCN.rank = 'jonin'; SCN.level = 45; SCN.wars = SCN.wars || {}; delete SCN.wars.ww4; delete SCN.war4;
  const night = runFullCampaign(env, { label: 'crater', crater: true, force: true, picks: [0, 1, 1, 1] });
  ok(ctx.__getS().crisis.past.crater && ctx.__getS().crisis.past.crater.y === 79, 'the crater was played inside the campaign');
  ok(night.filter(m => /Beat 4/.test(m.tag || '')).length === 0 && night.some(m => /5 of 5/.test(m.tag || '')), 'the crater replaces the fourth part, the peace follows');
  ok(ctx.__getS().war4.resolved === true && !!ctx.__getS().war4.medal, 'the war is over and a medal was given');

  // Verify save/reload persistence after completion & no double-fire
  const savedAfter = JSON.parse(JSON.stringify(after));
  ctx.__setS(savedAfter);
  ok(W4.eligible(savedAfter) === false, 'post-campaign reloaded save is not eligible to double-fire');
  ok(W4.start() === false, 'start() returns false on already-resolved reloaded save');
}

// 4. Mid-campaign save/reload persistence (resume at Beat 3)
{
  ctx.__newLife({ name: 'MidSave', clan: 'clan_hyuga', village: 'village_konoha', by: 59, sex: 'f' });
  const S = ctx.__getS();
  S.age = 20;
  S.rank = 'jonin';
  S.level = 42;
  // Manually simulate saving mid-campaign at Beat 3
  const w = W4.ensure(S);
  w.active = true;
  w.resolved = false;
  w.beat = 3;
  w.division = 'sensor';
  w.score = 4;
  w.lastNote = 'Saved after Night One sensor sweep.';
  const reloaded = JSON.parse(JSON.stringify(S));
  ctx.__setS(reloaded);

  const modals = runFullCampaign(env, { label: 'mid-resume', resume: true, picks: [1, 1, 0] });
  ok(modals.length === 3, 'mid-campaign resume plays remaining 3 beats (Beats 3, 4, 5)');
  ok(/Turning the Tide/.test(modals[0].title), 'resume starts cleanly at Beat 3');
  ok(/Armistice/.test(modals[2].title), 'resume finishes cleanly at Beat 5 Peace Aftermath');
  ok(W4.state().resolved === true && W4.state().division === 'sensor' && W4.state().aftermath === 'memorial', 'resumed campaign persists division and aftermath');
}

console.log('smoke-war-phase5b: ' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
