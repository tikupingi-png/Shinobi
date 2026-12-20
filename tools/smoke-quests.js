#!/usr/bin/env node
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const assert = require('assert');

let pw;
try {
  pw = require('playwright-core');
} catch (e) {
  pw = require('/usr/local/lib/pnpm/5/.pnpm/playwright-core@1.59.1/node_modules/playwright-core');
}

const ROOT = path.resolve(__dirname, '..');
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json'
};

function startServer() {
  return new Promise((resolve) => {
    const reqLog = [];
    const srv = http.createServer((req, res) => {
      const cleanPath = decodeURIComponent((req.url || '/').split('?')[0]);
      reqLog.push(cleanPath);
      const filePath = path.join(ROOT, cleanPath === '/' ? 'index.html' : cleanPath);
      if (!filePath.startsWith(ROOT) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        res.writeHead(404); res.end('Not found'); return;
      }
      const ext = path.extname(filePath);
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    srv.listen(0, '127.0.0.1', () => {
      const addr = srv.address();
      resolve({ srv, url: 'http://127.0.0.1:' + addr.port, reqLog });
    });
  });
}

(async () => {
  const { srv, url, reqLog } = await startServer();
  const browser = await pw.chromium.launch({
    executablePath: '/usr/bin/google-chrome',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const errors = [];
  try {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
    const page = await context.newPage();
    page.on('pageerror', (e) => errors.push('PAGEERROR: ' + e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push('CONSOLE: ' + m.text()); });

    await page.goto(url + '/index.html', { waitUntil: 'networkidle' });

    // Suite 1: Init, legacy save migration & lazy HTTP pack loading across timelines
    const s1 = await page.evaluate(async () => {
      const G = window.ShinobiLife;
      const Q = G.quests;
      if (!Q) throw new Error('window.ShinobiLife.quests missing');

      // Legacy save migration
      G.newLife({ name: 'Ren', clan: 'clan_uchiha', village: 'village_konoha', sex: 'm', by: 58 });
      const S = G.state();
      delete S.quests;
      delete S.qCredits;
      G.fixTimeline(S);
      if (!S.quests || S.quests.v !== 1 || typeof S.qCredits !== 'number') {
        throw new Error('Legacy save migration failed');
      }
      // JSON serialization check
      JSON.parse(JSON.stringify(S.quests));

      // Load current era (mass) + all 7 timeline packs over real HTTP
      S.age = 12;
      S.level = 30;
      S.stats.speed = 50; S.stats.intelligence = 50; S.stats.taijutsu = 50;
      S.stats.ninjutsu = 50; S.stats.genjutsu = 55; S.stats.chakra = 50;
      delete S.kg.kg_sharingan;

      await Q.loadAllForCurrentEra(S);
      const tlPacks = await Promise.all(['ws','found','ww1','ww2','war3','mass','naruto'].map(k => Q.loadPack(k)));
      const missingFallback = tlPacks.filter(p => !p || p._fallback).length;
      return { totalQuests: Q.allQuests().length, missingFallback, qVer: S.quests.v };
    });
    assert.strictEqual(s1.missingFallback, 0, 'All 7 timeline packs must load cleanly over HTTP');
    assert.ok(s1.totalQuests >= 20, 'Expected >= 20 loaded quests, got ' + s1.totalQuests);
    assert.ok(reqLog.some(p => p.includes('/quests/arcs-shisui.json')), 'Expected HTTP fetch of quests/arcs-shisui.json');
    assert.ok(reqLog.some(p => p.includes('/quests/pinnacles.json')), 'Expected HTTP fetch of quests/pinnacles.json');
    assert.ok(reqLog.some(p => p.includes('/quests/board.json')), 'Expected HTTP fetch of quests/board.json');
    console.log('Suite 1 (Init, Legacy Migration & HTTP Lazy Packs): OK (' + s1.totalQuests + ' quests loaded)');

    // Suite 2: Full playable Shisui 10-step Arc + AWK-01 Sharingan Awakening
    const s2 = await page.evaluate(() => {
      const G = window.ShinobiLife;
      const Q = G.quests;
      const S = G.state();
      S.age = 13; // Year 71 (mass era)
      delete S.kg.kg_sharingan;

      const steps = [
        ['ARC-SHS-01', ['chalk_hit']],
        ['ARC-SHS-02', ['flank_with_itachi']],
        ['ARC-SHS-03', ['first_kill_awk', '1C_crimson_flicker']],
        ['ARC-SHS-04', ['swear_peace']],
        ['ARC-SHS-05', ['flip_moderates']],
        ['ARC-SHS-06', ['back_shisui_and_expose']],
        ['ARC-SHS-07', ['intercept_danzo']],
        ['ARC-SHS-08', ['hide_shisui_alive']],
        ['ARC-SHS-09', ['rally_for_dawn']],
        ['ARC-SHS-10', ['crimson_dawn_peace']]
      ];

      let awkProse = '';
      let sharinganAfterAwk = 0;
      for (const [qid, choices] of steps) {
        const acc = Q.accept(qid, S);
        if (!acc.ok) throw new Error('Failed to accept ' + qid + ': ' + acc.reason);
        for (const cid of choices) {
          const res = Q.choose(qid, cid, S);
          if (!res.ok) throw new Error('Failed choice ' + qid + ':' + cid + ': ' + res.reason);
          if (cid === 'first_kill_awk') {
            awkProse = res.awakening ? res.awakening.prose : '';
            sharinganAfterAwk = S.kg.kg_sharingan ? S.kg.kg_sharingan.stage : 0;
          }
        }
      }
      return {
        awkProse,
        sharinganAfterAwk,
        completed: !!S.quests.flags['arc.shisui.completed'],
        techUnlocked: !!S.learned.shisui_crow_legacy,
        qc: S.qCredits,
        shisuiBond: S.npc.char_shisui_uchiha ? S.npc.char_shisui_uchiha.rel : 0,
        resolvedCount: Object.keys(S.quests.resolved).length
      };
    });
    assert.ok(s2.awkProse.includes('thousands of small animals crawling behind your eyes'), 'AWK-01 sensory prose must include Tiku exact hook');
    assert.strictEqual(s2.sharinganAfterAwk, 1, 'AWK-01 must awaken 1-Tomoe Sharingan on unawakened Uchiha');
    assert.strictEqual(s2.completed, true, 'Shisui 10-step arc must complete');
    assert.strictEqual(s2.techUnlocked, true, 'Shisui arc completion must unlock shisui_crow_legacy');
    assert.ok(s2.qc >= 50, 'Expected >= 50 QC from full Shisui arc, got ' + s2.qc);
    assert.ok(s2.shisuiBond >= 80, 'Expected high Shisui bond, got ' + s2.shisuiBond);
    console.log('Suite 2 (Shisui 10-step Arc + AWK-01 Sharingan Awakening): OK (QC=' + s2.qc + ', Shisui bond=' + s2.shisuiBond + ')');

    // Suite 3: Pinnacle Technique Trials (PTQ-01 Flying Thunder God + PTQ-07 Totsuka Blade)
    const s3 = await page.evaluate(() => {
      const G = window.ShinobiLife;
      const Q = G.quests;
      const S = G.state();
      const qcBefore = S.qCredits;

      let r = Q.accept('PTQ-01', S);
      if (!r.ok) throw new Error('PTQ-01 accept failed: ' + r.reason);
      Q.choose('PTQ-01', 'calibrate_ink', S);
      Q.choose('PTQ-01', 'blink_gorge', S);
      const fin = Q.choose('PTQ-01', 'chain_flash', S);
      if (!fin.completed) throw new Error('PTQ-01 did not complete');

      // Also verify PTQ-07 Totsuka Blade
      let r7 = Q.accept('PTQ-07', S);
      if (!r7.ok) throw new Error('PTQ-07 accept failed: ' + r7.reason);
      Q.choose('PTQ-07', 'attune_gourd', S);
      const fin7 = Q.choose('PTQ-07', 'reflect_five', S);
      if (!fin7.completed) throw new Error('PTQ-07 did not complete');

      return {
        hiraishin: !!S.learned.ptq_hiraishin,
        totsuka: !!S.learned.ptq_totsuka_blade,
        title: S.flags.title_PTQ_01 || S.flags['title_PTQ-01'],
        qcGain: S.qCredits - qcBefore
      };
    });
    assert.strictEqual(s3.hiraishin, true, 'PTQ-01 must unlock ptq_hiraishin');
    assert.strictEqual(s3.totsuka, true, 'PTQ-07 must unlock ptq_totsuka_blade');
    assert.strictEqual(s3.title, 'Heir of the Yellow Flash', 'PTQ-01 title mismatch');
    assert.strictEqual(s3.qcGain, 75, 'Expected 35+40=75 QC from PTQ-01 & PTQ-07');
    console.log('Suite 3 (Pinnacle Trials PTQ-01 & PTQ-07 + Skill Unlocks): OK (+' + s3.qcGain + ' QC)');

    // Suite 4: Repeatable Quest Board Jobs + Quest Credit Shop
    const s4 = await page.evaluate(() => {
      const G = window.ShinobiLife;
      const Q = G.quests;
      const S = G.state();
      const ryo0 = S.ryo, xp0 = S.xp, sp0 = S.sp;
      const a1 = Q.accept('job_acad_01', S);
      if (!a1.ok) throw new Error('Board job accept failed: ' + a1.reason);
      const c1 = Q.choose('job_acad_01', 'rooftops', S);
      if (!c1.completed) throw new Error('Board job did not complete');
      const buy = Q.buyShopItem('qc_sp_manual', S);
      if (!buy.ok) throw new Error('Shop purchase failed: ' + buy.reason);
      return { ryoGain: S.ryo - ryo0, xpGain: S.xp - xp0, spGain: S.sp - sp0, boardDone: S.quests.boardDoneThisYear['job_acad_01'] };
    });
    assert.ok(s4.ryoGain > 0 && s4.boardDone === 1, 'Repeatable board job must grant rewards');
    assert.strictEqual(s4.spGain, 2, 'QC Shop manual must grant +2 SP');
    console.log('Suite 4 (Repeatable Board Job & QC Shop): OK (+' + s4.ryoGain + ' ryo, +2 SP)');

    // Suite 5: Anti-Softlock Guard (NPC death, aftermath routing, era shift, rogue) + Pacing Caps
    const s5 = await page.evaluate(() => {
      const G = window.ShinobiLife;
      const Q = G.quests;
      G.newLife({ name: 'TestGuard', clan: 'clan_uchiha', village: 'village_konoha', sex: 'm', by: 58 });
      const S = G.state();
      S.age = 12;

      // 5a: NPC death archives active quest cleanly
      Q.accept('ARC-SHS-01', S);
      S.npc.char_shisui_uchiha = { rel: 20, alive: false, met: true };
      const resDead = Q.checkSoftlocks(S);
      const activeAfterDead = Object.keys(S.quests.active).length;

      // 5b: Era shift archives active quest cleanly
      S.npc.char_shisui_uchiha.alive = true;
      delete S.quests.resolved['ARC-SHS-01'];
      Q.accept('ARC-SHS-01', S);
      S.age = 30; // Year 88 > yearMax 74 + 5
      const resEra = Q.checkSoftlocks(S);
      const activeAfterEra = Object.keys(S.quests.active).length;

      // 5c: Rogue defection closes requiresLoyal quest cleanly
      S.age = 12;
      delete S.quests.resolved['ARC-SHS-01'];
      Q.accept('ARC-SHS-01', S);
      S.rogue = true;
      const resRogue = Q.checkSoftlocks(S);
      const activeAfterRogue = Object.keys(S.quests.active).length;

      // 5d: Pacing — max 1 automatic story beat modal per year
      S.rogue = false;
      S.quests.lastModalYear = null;
      S.quests.pendingBeats = [];
      const b1 = Q.queueStoryBeat('MASS-001', S);
      const b2 = Q.queueStoryBeat('ARC-SHS-01', S);

      // 5e: Active slot cap enforcement (board cap = 3)
      Q.accept('job_acad_01', S);
      Q.accept('job_mass_patrol', S);
      Q.accept('job_suna_oasis', S);
      const capTest = Q.accept('job_kiri_cove', S);

      return {
        deadAction: resDead[0] && resDead[0].action,
        activeAfterDead,
        eraAction: resEra[0] && resEra[0].action,
        activeAfterEra,
        rogueAction: resRogue[0] && resRogue[0].action,
        activeAfterRogue,
        beat1Shown: b1.shown,
        beat2Queued: b2.queued,
        capBlocked: !capTest.ok && capTest.status === 'capped'
      };
    });
    assert.strictEqual(s5.deadAction, 'archived_deceased');
    assert.strictEqual(s5.activeAfterDead, 0);
    assert.strictEqual(s5.eraAction, 'archived_era');
    assert.strictEqual(s5.activeAfterEra, 0);
    assert.strictEqual(s5.rogueAction, 'archived_rogue');
    assert.strictEqual(s5.activeAfterRogue, 0);
    assert.strictEqual(s5.beat2Queued, true, 'Second story beat on same year must queue instead of spamming modal');
    assert.strictEqual(s5.capBlocked, true, 'Board active slot cap (3/3) must block 4th active job');
    console.log('Suite 5 (Anti-Softlock Guard & Pacing Caps): OK');

    // Suite 6: Mobile 390x844 UI — Quest Journal with Canon Portraits + World Map Scroll Markers + Screenshots
    await page.evaluate(async () => {
      const G = window.ShinobiLife;
      const Q = G.quests;
      G.newLife({ name: 'Kaito', clan: 'clan_uchiha', village: 'village_konoha', sex: 'm', by: 58 });
      const S = G.state();
      S.age = 12; S.level = 26;
      S.stats.speed = 45; S.stats.intelligence = 45; S.stats.genjutsu = 48; S.stats.chakra = 45;
      await Q.loadAllForCurrentEra(S);
      Q.accept('ARC-SHS-01', S);
      // Close any open modal before testing header tap
      const m = document.getElementById('modal');
      if (m) m.classList.remove('on');
      Q.openJournal('available');
    });
    await page.waitForSelector('.q-card', { timeout: 5000 });
    await page.waitForTimeout(350);

    const journalMetrics = await page.evaluate(() => {
      const imgs = Array.from(document.querySelectorAll('#mbox img.q-port'));
      const loaded = imgs.filter(img => img.complete && img.naturalWidth > 0).length;
      const overflow = document.documentElement.scrollWidth > 390;
      const mboxOverflow = document.getElementById('mbox').scrollWidth > document.getElementById('mbox').clientWidth + 2;
      return { imgCount: imgs.length, loaded, overflow, mboxOverflow };
    });
    assert.ok(journalMetrics.imgCount >= 1 && journalMetrics.loaded >= 1, 'Canon portrait <img> must load in Quest Journal: ' + JSON.stringify(journalMetrics));
    assert.strictEqual(journalMetrics.overflow, false, 'Page horizontal overflow at 390px');
    assert.strictEqual(journalMetrics.mboxOverflow, false, 'Quest Journal modal horizontal overflow at 390px');
    await page.screenshot({ path: path.join(ROOT, 'screen-journal.png') });
    console.log('Suite 6a (Quest Journal 390x844 + Canon Portraits + screen-journal.png): OK (' + journalMetrics.loaded + '/' + journalMetrics.imgCount + ' portraits loaded)');

    // Open World Map & tap Gold Scroll marker
    await page.evaluate(() => {
      document.getElementById('q-close').click();
      window.ShinobiLife.world.modal('map');
    });
    await page.waitForSelector('.q-map-marker', { timeout: 5000 });
    await page.click('.q-map-marker[data-qreg="konoha"]');
    await page.waitForSelector('.q-reg-box', { timeout: 5000 });
    await page.waitForTimeout(300);

    const mapMetrics = await page.evaluate(() => {
      const gold = document.querySelectorAll('.q-marker-gold').length;
      const gray = document.querySelectorAll('.q-marker-gray').length;
      const regItems = document.querySelectorAll('.q-reg-item').length;
      const overflow = document.documentElement.scrollWidth > 390;
      return { gold, gray, regItems, overflow };
    });
    assert.ok(mapMetrics.gold >= 1, 'Expected >= 1 gold scroll marker on World Map');
    assert.ok(mapMetrics.gray >= 1, 'Expected >= 1 gray/silver scroll marker on World Map');
    assert.ok(mapMetrics.regItems >= 1, 'Tapping konoha scroll marker must display Quests in this Region');
    assert.strictEqual(mapMetrics.overflow, false, 'World Map horizontal overflow at 390px');
    await page.screenshot({ path: path.join(ROOT, 'screen-map.png') });
    console.log('Suite 6b (World Map Scroll Markers 390x844 + screen-map.png): OK (gold=' + mapMetrics.gold + ', gray=' + mapMetrics.gray + ', konoha quests=' + mapMetrics.regItems + ')');

    assert.strictEqual(errors.length, 0, 'Console/page errors detected: ' + errors.join(' | '));
    console.log('ALL SMOKE-QUESTS SUITES PASSED (0 console/page errors)!');
  } finally {
    await browser.close();
    srv.close();
  }
})().catch((err) => {
  console.error('SMOKE-QUESTS FAILED:', err);
  process.exit(1);
});
