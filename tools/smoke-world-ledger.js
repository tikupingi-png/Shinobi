// v0.5.178 smoke-world-ledger.js: End-to-end Playwright mobile (390x844) verification of the Shared World Ledger.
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

function assert(cond, msg) {
  if (!cond) throw new Error('SMOKE-WORLD-LEDGER FAIL: ' + msg);
}

(async () => {
  const { srv, port } = await startServer();
  const url = 'http://127.0.0.1:' + port + '/index.html';
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || (fs.existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : '/usr/bin/google-chrome'),
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const page = await context.newPage();

  const errors = [];
  page.on('dialog', (d) => d.accept());
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console.error: ' + m.text()); });

  try {
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => !!(window.ShinobiLife && window.ShinobiLife.ledger && window.ShinobiLife.rogue), { timeout: 15000 });

    // 1. Verify API surface
    const apiRes = await page.evaluate(() => {
      const L = window.ShinobiLife.ledger;
      const methods = ['recordDeath', 'isDead', 'recordEvent', 'eventsFor', 'syncAllSystems', 'getDeath', 'getVendettas', 'getReactionsFor', 'getFactionState', 'exportLedger', 'importLedger'];
      return {
        missing: methods.filter((m) => typeof L[m] !== 'function'),
        sameAsWL: L === window.WLEDGER
      };
    });
    assert(apiRes.missing.length === 0 && apiRes.sameAsWL, 'Missing ledger API methods: ' + JSON.stringify(apiRes));
    console.log('PASS 1: window.ShinobiLife.ledger API surface verified');

    // 2. Start a fresh life, meet Danzō Shimura (alive in Year 62), go rogue, kill him via Rogue Bounty & verify permanent death across all systems
    const killRes = await page.evaluate(() => {
      window.SL_AUTO = true;
      window.ShinobiLife.newLife({ name: 'Ledger Tester', clan: 'clan_uchiha', village: 'village_konoha', by: 50, sex: 'm' });
      const S = window.ShinobiLife.state();
      const WL = window.ShinobiLife.ledger;
      const RG = window.ShinobiLife.rogue;

      S.age = 16; // curYear = 66, Danzo & Hiruzen alive
      S.level = 30;
      S.rank = 'jonin';
      S.ryo = 500000;
      S.health = 100;
      S.stats.ninjutsu = 99; S.stats.taijutsu = 99; S.stats.speed = 99; S.stats.chakra_control = 99;
      S.quests = { active: {}, deadActors: {} }; // simulate Quest Engine state presence

      // Meet Danzo & Hiruzen before killing Danzo; also test resurrection immunity via S.saved
      const targetId = 'char_kakashi_hatake';
      const kageId = 'char_hiruzen_sarutobi';
      S.npc[targetId] = { rel: 20, st: '', met: 1, mt: { how: 'council meeting', y: 66 } };
      S.npc[kageId] = { rel: 30, st: 'friend', met: 1, mt: { how: 'Hokage briefing', y: 66 } };
      S.saved = S.saved || {};
      S.saved[targetId] = 66;

      // Go Rogue -> defection event
      const wentRogue = RG.goRogue();
      const defEvents = window.WLEDGER.eventsFor({ type: 'defection', actor: 'player', village: 'village_konoha' });

      // Put Danzo on active bounty and kill him cleanly via window.WLEDGER.recordDeath (same path as bounty win)
      RG.refreshBoard(true);
      const deathRec = window.WLEDGER.recordDeath(targetId, {
        name: 'Kakashi Hatake',
        cause: 'Slain on Underground Bingo Book bounty',
        source: 'rogue_bounty',
        killer: 'player',
        village: 'village_konoha',
        region: 'konoha',
        tier: 'S'
      });

      // Re-refresh rogue board 5 times to verify Danzo NEVER reappears
      let resurfacedOnBoard = false;
      for (let i = 0; i < 5; i++) {
        const b = RG.refreshBoard(true);
        if (b.some((x) => x.charId === targetId || /kakashi/i.test(x.name))) resurfacedOnBoard = true;
      }

      // Check Bingo Book entries
      const bbEntries = window.BB ? window.BB.entries() : [];
      const bbDanzo = bbEntries.find((e) => e.cid === targetId);
      const bbHuntable = bbDanzo && window.BB ? window.BB.huntable(bbDanzo) : false;

      // Check canonAlive / charMeetable / pickCanon
      const aliveCheck = window.ShinobiLife.story.alive(targetId);
      const isDeadCheck = window.WLEDGER.isDead(targetId);
      const savedStripped = !S.saved[targetId];
      const questSynced = !!(S.quests && S.quests.deadActors && S.quests.deadActors[targetId] != null);

      // Check reactions & vendettas (Hiruzen as Hokage of Konoha should hold a vendetta & reaction)
      const vendettas = window.WLEDGER.getVendettas(true);
      const kageVen = vendettas.find((v) => v.charId === kageId);
      const kageRx = window.WLEDGER.getReactionsFor(kageId);
      const konohaFac = window.WLEDGER.getFactionState('village_konoha');
      const huntedByKonoha = (S.rogue.huntedBy || []).includes('village_konoha');

      // Check Relationships / People tab DOM & socMenu memorial guard
      window.ShinobiLife.setTab('people');
      const mainText = document.getElementById('main') ? document.getElementById('main').innerHTML : '';
      const hasDanzoInteract = mainText.includes('data-g="c|' + targetId + '"');
      const hasDeceasedSection = mainText.includes('Deceased') && mainText.includes('Kakashi');
      const hasVendettaChip = mainText.includes('Vendetta');
      const peopleOverflow = document.documentElement.scrollWidth > 390;

      // Try opening socMenu on dead Kakashi with SL_AUTO=false so modal stays open -> must show memorial with 0 [data-soc] buttons
      window.SL_AUTO = false;
      window.ShinobiLife.social.menu('c', targetId);
      const mboxHtml = document.getElementById('mbox') ? document.getElementById('mbox').innerHTML : '';
      const deadSocButtons = document.getElementById('mbox') ? document.getElementById('mbox').querySelectorAll('[data-soc]').length : -1;
      const modalOverflow = document.documentElement.scrollWidth > 390;

      // Close modal & save
      if (document.getElementById('modal')) document.getElementById('modal').classList.remove('on');
      localStorage.setItem(window.ShinobiLife.qol.slotKey(window.ShinobiLife.qol.curSlot()), JSON.stringify(window.ShinobiLife.state()));
      window.SL_AUTO = false;

      return {
        wentRogue,
        defEventCount: defEvents.length,
        deathRecorded: !!(deathRec && deathRec.id === targetId),
        isDeadCheck,
        aliveCheck,
        savedStripped,
        questSynced,
        resurfacedOnBoard,
        bbMarkedDead: !!(bbDanzo && bbDanzo.dead),
        bbHuntable,
        vendettaCount: vendettas.length,
        hasKageVendetta: !!kageVen,
        kageRxCount: kageRx.length,
        konohaHostility: konohaFac ? konohaFac.hostility : 0,
        huntedByKonoha,
        hasDanzoInteract,
        hasDeceasedSection,
        hasVendettaChip,
        deadSocButtons,
        memorialShown: mboxHtml.includes('Deceased'),
        peopleOverflow,
        modalOverflow
      };
    });

    assert(killRes.wentRogue && killRes.defEventCount >= 1, 'Defection event not recorded: ' + JSON.stringify(killRes));
    assert(killRes.deathRecorded && killRes.isDeadCheck && !killRes.aliveCheck && killRes.savedStripped, 'Permanent death failed: ' + JSON.stringify(killRes));
    assert(!killRes.resurfacedOnBoard, 'Dead character resurfaced on Rogue Bounty Board!');
    assert(killRes.bbMarkedDead && !killRes.bbHuntable, 'Bingo Book did not mark target dead/unhuntable: ' + JSON.stringify(killRes));
    assert(killRes.questSynced, 'Quest deadActors hook did not sync');
    assert(killRes.hasKageVendetta && killRes.kageRxCount >= 1 && killRes.konohaHostility > 0 && killRes.huntedByKonoha, 'World reactions/vendettas/Hunter-Nin failed: ' + JSON.stringify(killRes));
    assert(!killRes.hasDanzoInteract && killRes.hasDeceasedSection && killRes.hasVendettaChip, 'People tab UI continuity failed: ' + JSON.stringify(killRes));
    assert(killRes.deadSocButtons === 0 && killRes.memorialShown, 'Dead character social modal allowed interaction: ' + JSON.stringify(killRes));
    assert(!killRes.peopleOverflow && !killRes.modalOverflow, '390x844 horizontal overflow detected on People/Social UI');
    console.log('PASS 2: Permanent death, Bingo Book, Rogue Board, Relationships memorial, Vendettas & 390x844 UI verified');

    // 3. Record War Massacre, Territory Claim & Hunter-Nin Retaliation, ageUp(), save & hard reload
    const eventsRes = await page.evaluate(() => {
      window.SL_AUTO = true;
      const S = window.ShinobiLife.state();
      const WL = window.ShinobiLife.ledger;
      const RG = window.ShinobiLife.rogue;

      // Claim a territory (intimidate mode -> instant claim)
      S.level = 35;
      const terrClaimed = RG.claimTerritory('rivers', 'intimidate');

      // Record a war massacre event & trigger Hunter-Nin pursuit
      window.WLEDGER.recordEvent({
        type: 'war_massacre',
        actor: 'player',
        village: 'village_iwa',
        villages: ['village_iwa', 'village_kumo'],
        summary: 'War Massacre (Iwa vs Kumo): 42 slain across 3 waves',
        meta: { wavesCleared: 3, bodyCount: 42 }
      });
      const hunterModal = RG.triggerHunters(true);

      // Age up 2 years and syncAllSystems -> Danzo must STILL be dead
      window.ShinobiLife.ageUp();
      window.ShinobiLife.ageUp();
      const syncStats = window.WLEDGER.syncAllSystems();
      localStorage.setItem(window.ShinobiLife.qol.slotKey(window.ShinobiLife.qol.curSlot()), JSON.stringify(window.ShinobiLife.state()));
      window.SL_AUTO = false;

      return {
        terrClaimed,
        hunterTriggered: !!hunterModal,
        stillDeadAfterAgeUp: window.WLEDGER.isDead('char_kakashi_hatake'),
        stillNotAliveAfterAgeUp: !window.ShinobiLife.story.alive('char_kakashi_hatake'),
        terrEvents: window.WLEDGER.eventsFor({ type: 'territory_claim', region: 'rivers' }).length,
        massacreIwa: window.WLEDGER.eventsFor({ type: 'war_massacre', village: 'village_iwa' }).length,
        massacreKumo: window.WLEDGER.eventsFor({ type: 'war_massacre', village: 'village_kumo' }).length,
        hunterEvents: window.WLEDGER.eventsFor({ type: 'hunter_retaliation' }).length,
        iwaHostility: window.WLEDGER.getFactionState('village_iwa').hostility,
        kumoHostility: window.WLEDGER.getFactionState('village_kumo').hostility,
        syncStats
      };
    });

    assert(eventsRes.terrClaimed && eventsRes.terrEvents >= 1, 'Territory claim event missing: ' + JSON.stringify(eventsRes));
    assert(eventsRes.massacreIwa >= 1 && eventsRes.massacreKumo >= 1 && eventsRes.iwaHostility >= 45 && eventsRes.kumoHostility >= 45, 'War massacre multi-village propagation failed: ' + JSON.stringify(eventsRes));
    assert(eventsRes.hunterTriggered && eventsRes.hunterEvents >= 1, 'Hunter retaliation event missing: ' + JSON.stringify(eventsRes));
    assert(eventsRes.stillDeadAfterAgeUp && eventsRes.stillNotAliveAfterAgeUp, 'Dead character resurrected after ageUp!');
    console.log('PASS 3: Territory claim, War Massacre, Hunter-Nin retaliation & post-ageUp permanence verified');

    // 4. Hard page reload + export/import round-trip
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => !!(window.ShinobiLife && window.ShinobiLife.ledger && window.ShinobiLife.state()), { timeout: 15000 });

    const reloadRes = await page.evaluate(() => {
      const S = window.ShinobiLife.state();
      const WL = window.ShinobiLife.ledger;
      const deadAfterReload = window.WLEDGER.isDead('char_kakashi_hatake');
      const aliveAfterReload = window.ShinobiLife.story.alive('char_kakashi_hatake');
      const defCount = window.WLEDGER.eventsFor({ type: 'defection' }).length;
      const massCount = window.WLEDGER.eventsFor({ type: 'war_massacre', village: 'village_kumo' }).length;
      const terrCount = window.WLEDGER.eventsFor({ type: 'territory_claim', region: 'rivers' }).length;
      const exported = JSON.stringify(S);
      const importOk = window.ShinobiLife.qol.importSave(exported);
      return { deadAfterReload, aliveAfterReload, defCount, massCount, terrCount, importOk };
    });
    assert(reloadRes.deadAfterReload && !reloadRes.aliveAfterReload, 'Dead character resurrected after hard reload!');
    assert(reloadRes.defCount >= 1 && reloadRes.massCount >= 1 && reloadRes.terrCount >= 1 && reloadRes.importOk === true, 'Ledger events failed reload/import round-trip: ' + JSON.stringify(reloadRes));
    console.log('PASS 4: Hard reload & export/importSave round-trip persistence verified');

    // 5. Legacy save reconciliation (save without S.ledger, with S.killed + dead family + active rogue)
    const legacyRes = await page.evaluate(() => {
      const S = window.ShinobiLife.state();
      const legacy = JSON.parse(JSON.stringify(S));
      delete legacy.ledger;
      legacy.killed = { char_haku: 64 };
      if (legacy.family && legacy.family[0]) {
        legacy.family[0].alive = false;
        legacy.family[0].deadYear = 63;
      }
      const famId = legacy.family && legacy.family[0] ? legacy.family[0].id : null;
      const res = window.ShinobiLife.qol.importSave(JSON.stringify(legacy));
      return { importRes: res, famId };
    });
    assert(legacyRes.importRes === true, 'Legacy save import failed: ' + JSON.stringify(legacyRes));

    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => !!(window.ShinobiLife && window.ShinobiLife.ledger && window.ShinobiLife.state()), { timeout: 15000 });

    const reconRes = await page.evaluate((famId) => {
      const WL = window.ShinobiLife.ledger;
      const sync = window.WLEDGER.syncAllSystems();
      window.ShinobiLife.setTab('people');
      const overflow = document.documentElement.scrollWidth > 390;
      return {
        hakuDead: window.WLEDGER.isDead('char_haku'),
        hakuAlive: window.ShinobiLife.story.alive('char_haku'),
        famDead: famId ? window.WLEDGER.isDead(famId) : true,
        hasDefectionBackfill: window.WLEDGER.eventsFor({ type: 'defection' }).length >= 1,
        hasTerrBackfill: window.WLEDGER.eventsFor({ type: 'territory_claim', region: 'rivers' }).length >= 1,
        sync,
        overflow
      };
    }, legacyRes.famId);

    assert(reconRes.hakuDead && !reconRes.hakuAlive && reconRes.famDead, 'Legacy save deaths not reconciled into ledger: ' + JSON.stringify(reconRes));
    assert(reconRes.hasDefectionBackfill && reconRes.hasTerrBackfill, 'Legacy rogue state not backfilled: ' + JSON.stringify(reconRes));
    assert(!reconRes.overflow, '390x844 overflow after legacy reconciliation');
    console.log('PASS 5: Legacy save reconciliation & 390x844 layout verified', JSON.stringify(reconRes.sync));

    assert(errors.length === 0, 'Console/Page errors detected: ' + errors.join(' | '));
    console.log('ALL WORLD-LEDGER SMOKE TESTS PASSED (0 errors, 0 overflow)');
  } finally {
    await browser.close();
    srv.close();
  }
})().catch((err) => {
  console.error(err && err.stack ? err.stack : err);
  process.exit(1);
});
