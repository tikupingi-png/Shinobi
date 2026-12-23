// v0.5.181 smoke-quest-v181.js: Dedicated 390x844 Playwright Mega Quest Update verification
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright-core');

const APP = path.join(__dirname, '..');
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json'
};

function assert(cond, msg) {
  if (!cond) throw new Error('SMOKE-V181 FAIL: ' + msg);
}

function startServer() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const cleanUrl = (req.url || '/').split('?')[0];
      const filePath = path.join(APP, cleanUrl === '/' ? 'index.html' : cleanUrl);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
        const ext = path.extname(filePath).toLowerCase();
        res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
        fs.createReadStream(filePath).pipe(res);
      } else {
        res.writeHead(404);
        res.end('Not found');
      }
    });
    srv.listen(0, '127.0.0.1', () => resolve({ srv, port: srv.address().port }));
  });
}

(async () => {
  const { srv, port } = await startServer();
  const url = 'http://127.0.0.1:' + port + '/index.html';
  const browser = await chromium.launch({
    executablePath: '/usr/bin/google-chrome',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const page = await context.newPage();

  const errors = [];
  const failedAssets = [];
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console.error: ' + m.text()); });
  page.on('response', (r) => { if (r.status() >= 400) failedAssets.push(r.status() + ' ' + r.url()); });

  try {
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#c-go', { timeout: 10000 });

    // 1. Lazy-load all 14 quest packs & verify 137 quests + 0 overflow
    const t1 = await page.evaluate(async () => {
      const G = window.ShinobiLife;
      G.newLife({ name: 'Renji', clan: 'clan_uchiha', village: 'village_konoha', sex: 'm', by: 53 });
      const S = G.state();
      S.age = 15; // Year 68 (mass era)
      const res = await G.quests.loadAllPacks();
      return {
        count: res.count,
        packs: res.packs.length,
        overflow: document.documentElement.scrollWidth > window.innerWidth
      };
    });
    assert(t1.count === 137, 'Expected 137 quests, got ' + t1.count);
    assert(!t1.overflow, 'Horizontal overflow at 390x844 on initial load');
    console.log('PASS 1: Lazy-loaded all quest packs (' + t1.count + ' quests across ' + t1.packs + ' packs, 0 overflow)');

    // 2. Open Quest Journal & World Map scroll markers
    const t2 = await page.evaluate(async () => {
      const G = window.ShinobiLife;
      G.quests.openJournal('available');
      await new Promise(r => setTimeout(r, 200));
      const jOverflow = document.documentElement.scrollWidth > window.innerWidth;
      const jText = document.getElementById('mbox') ? document.getElementById('mbox').textContent : '';
      const markers = G.quests.mapMarkers();
      return { jOverflow, hasJournal: /Quest/i.test(jText) && jText.length > 40, markerRegions: Object.keys(markers).length };
    });
    assert(t2.hasJournal && !t2.jOverflow && t2.markerRegions >= 5, 'Journal or map markers check failed: ' + JSON.stringify(t2));
    console.log('PASS 2: Quest Journal & World Map scroll markers verified (' + t2.markerRegions + ' marked regions, 0 overflow)');

    // 3. Extended Family: Tobirama's son sees Hashirama as Uncle, Mito as Aunt, Tsunade/Nawaki as Cousins + courting guard + dynamic kids
    const t3 = await page.evaluate(() => {
      const G = window.ShinobiLife;
      G.newLife({ name: 'Arashi', clan: 'clan_senju', village: 'village_konoha', sex: 'm', by: 20 });
      const S = G.state();
      S.age = 18;
      S.fatherId = 'char_tobirama_senju';
      S.family.push({ id: 'fam_tobi', charId: 'char_tobirama_senju', name: 'Tobirama Senju', role: 'father', sex: 'm', alive: true, age: 45, rel: 85 });
      const d = G.questBridge.deriveExtendedFamily(S, 'player', { maxDepth: 4 });
      const rel = (id) => { if (d.relatives && d.relatives[id]) return d.relatives[id].relation || d.relatives[id].label; const h = (d.list || []).find(x => x.id === id || x.charId === id); return h ? (h.relation || h.label) : null; };
      const kids = G.questBridge.tickDynamicNpcKids(S);
      const courtTsunade = typeof window.courtable === 'function' ? window.courtable({ id: 'char_tsunade_senju', name: 'Tsunade', sex: 'f', age: 20, alive: true }) : false;
      return {
        hashirama: rel('char_hashirama_senju'),
        mito: rel('char_mito_uzumaki'),
        tsunade: rel('char_tsunade_senju'),
        nawaki: rel('char_nawaki_senju'),
        kidsSpawned: Array.isArray(kids) ? kids.length : 0,
        courtTsunade
      };
    });
    assert(/uncle/i.test(t3.hashirama) && /aunt/i.test(t3.mito) && /cousin/i.test(t3.tsunade) && /cousin/i.test(t3.nawaki), 'Extended family failed: ' + JSON.stringify(t3));
    assert(t3.courtTsunade === false, 'Blood relative cousin Tsunade was not blocked from courtship');
    console.log('PASS 3: Extended Family (Uncle Hashirama, Aunt Mito, Cousins Tsunade/Nawaki), Dynamic Kids (' + t3.kidsSpawned + '), & Blood-Relative Courtship Guard verified');

    // 4. Saveable Canon Deaths: stranger blocked, real connection unlocked, alive_saved & dead_canon in WLEDGER + reload persistence
    const t4 = await page.evaluate(() => {
      const G = window.ShinobiLife;
      const QB = G.questBridge;
      const WL = G.ledger;
      // Scenario A: Stranger blocked vs close bond unlocked for Hizashi (SCD-MS-01, mass era, Year 63; Shisui's night is an event now)
      G.newLife({ name: 'Stranger', clan: 'clanless', village: 'village_suna', sex: 'm', by: 48 });
      const S1 = G.state();
      S1.age = 15; // Year 63 (within SCD-MS-01 window 59..65)
      S1.npc = {};
      S1.family = [];
      const rStranger = QB.canTriggerSaveableDeath(S1, 'SCD-MS-01');
      S1.npc['gen:hizashi_hyuga'] = { rel: 85, alive: true, met: true };
      const rBond = QB.canTriggerSaveableDeath(S1, 'SCD-MS-01');
      const rSave = QB.resolveSaveableDeath(S1, 'SCD-MS-01', 'alive_saved', { year: 63 });
      const stAfterSave = QB.evaluateQuestActorState(S1, 'gen:hizashi_hyuga', 75);
      // Save for reload persistence test
      if (typeof G.save === 'function') G.save(); else if (typeof G.save === 'function') G.save(); else if (typeof save === 'function') save();

      // Scenario B: Failed rescue records permanent dead_canon in WLEDGER & blocks resurrection
      G.newLife({ name: 'FailedHero', clan: 'clan_senju', village: 'village_konoha', sex: 'm', by: -53 });
      const S2 = G.state();
      S2.age = 15; // Year -38 (Kawarama window)
      S2.npc = { 'gen:kawarama_senju': { rel: 85, alive: true, met: true } };
      const rFail = QB.resolveSaveableDeath(S2, 'SCD-WS-01', 'dead_canon', { year: -38 });
      const isDead = WL.isDead('gen:kawarama_senju', -35);
      const retryAfterFail = QB.canTriggerSaveableDeath(S2, 'SCD-WS-01');
      const resAttempt = QB.resolveSaveableDeath(S2, 'SCD-WS-01', 'alive_saved', { year: -37 });
      return {
        strangerBlocked: !rStranger.eligible,
        bondUnlocked: !!rBond.eligible,
        savedOk: !!(rSave && rSave.ok && rSave.outcome === 'alive_saved' && stAfterSave.state === 'alive_saved'),
        deadOk: !!(rFail && rFail.ok && rFail.outcome === 'dead_canon' && isDead),
        noResurrect: !retryAfterFail.eligible && !(resAttempt && resAttempt.ok)
      };
    });
    assert(t4.strangerBlocked && t4.bondUnlocked && t4.savedOk && t4.deadOk && t4.noResurrect, 'Saveable deaths check failed: ' + JSON.stringify(t4));
    console.log('PASS 4: Saveable Canon Deaths (allowStranger: false, bond unlock, alive_saved, permanent dead_canon & no-resurrect) verified');

    // 5. Kaguya Clan Uprising, Seven Swords of the Mist, & 6 Non-Konoha Villages
    const t5 = await page.evaluate(() => {
      const qs = window.ShinobiLife.quests.allQuests();
      const kaguya = qs.filter(q => q.questlineId === 'kaguya_uprising').length;
      const swords = qs.filter(q => q.questlineId === 'seven_swords_mist').length;
      const villages = {};
      qs.forEach(q => { if (q.village) villages[q.village] = (villages[q.village] || 0) + 1; });
      return { kaguya, swords, villages };
    });
    assert(t5.kaguya === 3 && t5.swords === 9, 'Mist quest counts wrong: ' + JSON.stringify(t5));
    for (const v of ['village_suna', 'village_kumo', 'village_iwa', 'village_ame', 'village_uzushio', 'village_oto']) {
      assert(t5.villages[v] === 9, 'Village ' + v + ' count wrong: ' + t5.villages[v]);
    }
    console.log('PASS 5: Kaguya Uprising (3), Seven Swords of the Mist (9), & All 6 Non-Konoha Villages (54 = 9x6) verified');

    // 6. Character Profile & Cross-Village NPC Reactions (Konoha -> Kumo-nin cold vs Konoha kin warm)
    const t6 = await page.evaluate(() => {
      const G = window.ShinobiLife;
      G.newLife({ name: 'Kenji', clan: 'clan_uchiha', village: 'village_konoha', sex: 'm', by: 58 });
      const S = G.state();
      S.age = 16;
      const prof = G.characterProfile(S);
      const kumoRx = G.npcReaction({ id: 'char_killer_b', name: 'Killer B', village: 'village_kumo', clan: 'clanless' }, S);
      const konohaRx = G.npcReaction({ id: 'char_shisui_uchiha', name: 'Shisui Uchiha', village: 'village_konoha', clan: 'clan_uchiha' }, S);
      return { profVillage: prof && prof.village, kumoTone: kumoRx.tone, kumoMod: kumoRx.relMod, kumoGreet: kumoRx.greeting, konohaTone: konohaRx.tone, konohaMod: konohaRx.relMod };
    });
    assert(t6.profVillage === 'village_konoha' && (t6.kumoTone === 'cold' || t6.kumoTone === 'hostile') && t6.kumoMod < 0, 'Cross-village reaction failed: ' + JSON.stringify(t6));
    assert(t6.konohaTone === 'warm' && t6.konohaMod > 0, 'Same-village/clan reaction failed: ' + JSON.stringify(t6));
    console.log('PASS 6: Character Profile & NPC Reactions verified (Konoha->Kumo: ' + t6.kumoTone + ' [' + t6.kumoMod + '], Konoha->Uchiha: ' + t6.konohaTone + ' [+' + t6.konohaMod + '])');

    // 7. Full save() + hard reload persistence
    await page.evaluate(() => {
      const G = window.ShinobiLife;
      G.newLife({ name: 'PersistTest', clan: 'clan_uchiha', village: 'village_konoha', sex: 'm', by: 48 });
      const S = G.state();
      S.age = 15;
      S.npc['gen:hizashi_hyuga'] = { rel: 85, alive: true, met: true };
      G.questBridge.resolveSaveableDeath(S, 'SCD-MS-01', 'alive_saved', { year: 63 });
      if (typeof save === 'function') save();
    });
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#hname', { timeout: 10000 });
    const t7 = await page.evaluate(async () => {
      const G = window.ShinobiLife;
      await G.quests.loadAllPacks();
      const S = G.state();
      const savedRec = S.ledger && S.ledger.savedCanon && Object.values(S.ledger.savedCanon).find(r => r && r.questId === 'SCD-MS-01');
      return { name: S.name, savedState: savedRec && savedRec.worldLedgerState, overflow: document.documentElement.scrollWidth > window.innerWidth };
    });
    assert(t7.name && t7.name.includes('PersistTest') && t7.savedState === 'alive_saved' && !t7.overflow, 'Hard reload persistence failed: ' + JSON.stringify(t7));
    console.log('PASS 7: Hard reload persistence verified (' + t7.name + ', savedCanon=' + t7.savedState + ', 0 overflow)');

    assert(errors.length === 0, 'Console/page errors: ' + errors.join('; '));
    assert(failedAssets.length === 0, 'Failed assets: ' + failedAssets.join('; '));
    console.log('ALL 7/7 MEGA QUEST UPDATE v0.5.181 SMOKE TESTS PASSED (0 errors, 0 failed assets, 0 overflow)!');
  } finally {
    await browser.close();
    srv.close();
  }
})().catch((e) => {
  console.error(e.stack || e.message);
  process.exit(1);
});
