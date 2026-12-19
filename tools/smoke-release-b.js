// Release B (Zero Fake Names Pass) verification smoke
const fs = require('fs'), path = require('path'), vm = require('vm');
const APP = process.env.APPDIR || path.join(__dirname, '..');
const html = fs.readFileSync(path.join(APP, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const fail = m => { console.error('SMOKE-RELEASE-B FAIL: ' + m); process.exit(1); };
const ok = (c, m) => { if (!c) fail(m); };

// 1. Static check: 0 deliberate coin-flip canon skips remain in the 6 audited files
{
  const checks = [
    ['src/romance.js', /dads\.length\s*&&\s*R\(\)|moms\.length\s*&&\s*R\(\)|sibs\.length\s*&&\s*R\(\)/],
    ['src/social.js', /dads\.length\s*&&\s*R\(\)|moms\.length\s*&&\s*R\(\)|sibs\.length\s*&&\s*R\(\)/],
    ['src/teach.js', /pool\.length\s*&&\s*R\(\)<0\.35/],
    ['src/early.js', /mates\.indexOf\(c\.id\)<0\s*&&\s*R\(\)<0\.8/],
    ['src/warfront.js', /cand\.length\s*&&\s*R\(\)<0\.7|if\(R\(\)<0\.6\)\{var cand=/],
    ['src/warstory.js', /L\.length\s*&&\s*R\(\)<0\.65/]
  ];
  for (const [rel, rx] of checks) {
    const src = fs.readFileSync(path.join(APP, rel), 'utf8');
    ok(!rx.test(src), 'coin-flip canon skip still present in ' + rel);
  }
  console.log('1 static check (0 coin-flip canon skips across 6 files): OK');
}

function mkEl() {
  return {
    innerHTML: '', textContent: '', value: '', style: {}, scrollTop: 0, scrollHeight: 0,
    classList: { add(){}, remove(){}, toggle(){}, contains(){ return false; } },
    querySelectorAll(){ return []; }, querySelector(){ return null; },
    getAttribute(){ return null; }, setAttribute(){}, appendChild(){},
    addEventListener(){}, remove(){}, focus(){}, set onclick(f){}, set onchange(f){}
  };
}
function makeCtx() {
  const els = {}, store = {};
  const document = {
    getElementById: id => els[id] || (els[id] = mkEl()),
    querySelectorAll: () => [], querySelector: () => null,
    createElement: mkEl, body: mkEl(), head: mkEl(), addEventListener(){}
  };
  const ctx = {
    console, Math, JSON, Date, setTimeout, clearTimeout, confirm: () => true,
    document, localStorage: { getItem: k => k in store ? store[k] : null, setItem: (k, v) => { store[k] = String(v); } },
    addEventListener(){}, navigator: {}
  };
  ctx.window = ctx; ctx.SL_HEADLESS = true; ctx.SL_AUTO = true; ctx.SL_NO_NEWLIFE = true;
  ctx.SL_COMBAT_MODE = 'auto';
  // Expose a read-only probe inside the game IIFE for internal helper testing
  const probed = scripts[1].replace(
    'window.ShinobiLife=',
    'window.__RB={genEnemy:genEnemy,genCandidate:genCandidate,refreshCands:refreshCands,eaClassmate:eaClassmate,cvEnsure:cvEnsure,cvMkMember:cvMkMember,a2Ensure:a2Ensure,a2Foe:a2Foe,a3GenAgent:a3GenAgent,khHeadChar:khHeadChar,khTm:khTm,wName:wName,wyCmdPick:wyCmdPick,fmSpeakers:fmSpeakers,fmGen:fmGen,p4npc:p4npc};window.ShinobiLife='
  );
  vm.createContext(ctx);
  vm.runInContext(scripts[0], ctx);
  vm.runInContext(probed, ctx);
  return ctx;
}

const ctx = makeCtx();
const G = ctx.ShinobiLife, D = ctx.SHINOBI_DATA, RB = ctx.__RB;
const CHAR = {};
D.chars.forEach(c => { CHAR[c.id] = c; });
ok(typeof ctx.pickCanon === 'function', 'window.pickCanon missing');
ok(typeof ctx.canonEnemy === 'function', 'window.canonEnemy missing');
ok(RB && typeof RB.genEnemy === 'function', '__RB probe missing');

// 2. Runtime multi-life check across all 5 great villages & 5 eras (25 lives)
{
  const villages = ['village_konoha', 'village_suna', 'village_kiri', 'village_kumo', 'village_iwa'];
  const clansByV = {
    village_konoha: 'clan_uchiha',
    village_suna: 'clan_sabaku',
    village_kiri: 'clan_hozuki',
    village_kumo: 'clan_yotsuki',
    village_iwa: 'clan_kamizuru'
  };
  const birthYears = [10, 30, 50, 62, 74];
  let genTotal = 0, genCanon = 0, dBandits = 0;
  let totalChecks = 0, canonHits = 0, maxNonCanonPerLife = 0, totalNonCanon = 0;

  for (let vi = 0; vi < villages.length; vi++) {
    const v = villages[vi];
    for (let bi = 0; bi < birthYears.length; bi++) {
      const by = birthYears[bi];
      let lifeNonCanon = 0;
      G.newLife({ name: 'TestOC', clan: clansByV[v], village: v, sex: bi % 2 ? 'f' : 'm', by });
      const S = G.state();
      S.age = 20; S.rank = 'jonin'; S.level = 38; S.alive = true; S.health = 100;

      // Combat genEnemy C/B/A/S must be canon; D stays petty bandit
      const dEn = RB.genEnemy('D');
      ok(dEn && !dEn.canon && dEn.name, 'D-rank enemy broken');
      dBandits++;
      for (const rk of ['C', 'B', 'A', 'S']) {
        const en = RB.genEnemy(rk);
        genTotal++;
        if (en && en.canon && en.cid && CHAR[en.cid]) genCanon++;
        else lifeNonCanon++;
      }

      // Dating candidates (3)
      RB.refreshCands();
      for (const cd of S.cands) {
        totalChecks++;
        if (cd.canon && cd.charId && CHAR[cd.charId]) canonHits++;
        else lifeNonCanon++;
      }

      // Academy classmate
      const cls = RB.eaClassmate();
      totalChecks++;
      if (cls && cls.canon && cls.id && CHAR[cls.id]) canonHits++;
      else lifeNonCanon++;

      // Council members (non-kage seats)
      delete S.cv;
      const cv = RB.cvEnsure();
      const cvNonK = (cv.m || []).filter(m => m.role !== 'kage');
      ok(cvNonK.length > 0, 'council empty for ' + v);
      let cvCanon = 0;
      cvNonK.forEach(m => { if (m.canon && m.cid && CHAR[m.cid]) cvCanon++; });
      totalChecks++;
      if (cvCanon > 0) canonHits++; else lifeNonCanon++;

      // ANBU commander + B/A/S foe
      delete S.a2;
      const a2 = RB.a2Ensure();
      totalChecks++;
      if (a2.cmdr && a2.cmdr.cid && CHAR[a2.cmdr.cid]) canonHits++;
      else lifeNonCanon++;
      const a2f = RB.a2Foe('A');
      totalChecks++;
      if (D.chars.some(c => c.name === a2f)) canonHits++;
      else lifeNonCanon++;

      // Clan head troublemaker
      delete S.ch;
      const tm = RB.khTm();
      totalChecks++;
      if (tm && tm.cid && CHAR[tm.cid]) canonHits++;
      else lifeNonCanon++;

      // War squadmate + war commander + fame enemy
      const wn = RB.wName();
      totalChecks++;
      if (D.chars.some(c => c.name === wn)) canonHits++;
      else lifeNonCanon++;

      const cmd = RB.wyCmdPick();
      totalChecks++;
      if (cmd && CHAR[cmd.id]) canonHits++;
      else lifeNonCanon++;

      const sp = RB.fmSpeakers({ t: 'rank', rank: 'Jōnin', age: 20 });
      totalChecks++;
      if (sp.enemy && sp.enemy.cid && CHAR[sp.enemy.cid]) canonHits++;
      else lifeNonCanon++;

      totalNonCanon += lifeNonCanon;
      if (lifeNonCanon > maxNonCanonPerLife) maxNonCanonPerLife = lifeNonCanon;
    }
  }

  const genPct = Math.round(genCanon * 1000 / genTotal) / 10;
  const sysPct = Math.round(canonHits * 1000 / totalChecks) / 10;
  const avgNonCanon = Math.round(totalNonCanon * 100 / 25) / 100;
  ok(genPct >= 98, 'genEnemy C/B/A/S canon rate too low: ' + genPct + '%');
  ok(sysPct >= 90, 'subsystem canon rate too low: ' + sysPct + '%');
  ok(avgNonCanon <= 2, 'avg non-canon per life too high: ' + avgNonCanon);
  ok(maxNonCanonPerLife <= 5, 'max non-canon per life exceeded 5: ' + maxNonCanonPerLife);
  console.log('2 multi-life check (25 lives, 5 villages x 5 eras): genEnemy C/B/A/S ' + genCanon + '/' + genTotal + ' (' + genPct + '%), D-bandits ' + dBandits + '/25, subsystems ' + canonHits + '/' + totalChecks + ' (' + sysPct + '%), non-canon/life avg ' + avgNonCanon + ' (max ' + maxNonCanonPerLife + '): OK');
}

// 3. Empty-pool resilience: pickCanon returns null -> zero crashes everywhere
{
  // Empty D.chars so the real IIFE pickCanon returns null / [] everywhere
  const savedChars = D.chars.slice();
  D.chars.length = 0;
  try {
    G.newLife({ name: 'NullTest', clan: 'clan_uchiha', village: 'village_konoha', sex: 'm', by: 55 });
    const S = G.state(); S.age = 22; S.rank = 'jonin'; S.level = 35; S.alive = true;
    ok(RB.genEnemy('C').name, 'genEnemy C null fallback');
    ok(RB.genEnemy('B').name, 'genEnemy B null fallback');
    ok(RB.genEnemy('A').name, 'genEnemy A null fallback');
    ok(RB.genEnemy('S').name, 'genEnemy S null fallback');
    ok(ctx.canonEnemy('A', { village: 'village_suna' }, 'Fallback Foe').name === 'Fallback Foe', 'canonEnemy fallbackName');
    ok(RB.genCandidate().name, 'genCandidate null fallback');
    ok(RB.eaClassmate().name, 'eaClassmate null fallback');
    ok(RB.cvMkMember('elder', 'village_konoha').n, 'cvMkMember null fallback');
    delete S.ch; ok(RB.khTm().name, 'khTm null fallback');
    ok(RB.a2Foe('A'), 'a2Foe null fallback');
    ok(RB.a3GenAgent().name, 'a3GenAgent null fallback');
    ok(RB.fmGen({}, 'el'), 'fmGen null fallback');
    ok(RB.wName(), 'wName null fallback');
    RB.wyCmdPick();
    ok(RB.p4npc(S), 'p4npc null fallback');
  } finally {
    savedChars.forEach(c => D.chars.push(c));
  }
  console.log('3 null-safety / empty-pool resilience (15 entrypoints): OK');
}

console.log('SMOKE-RELEASE-B OK');
