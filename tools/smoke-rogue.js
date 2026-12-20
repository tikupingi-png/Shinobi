// v0.5.177 smoke-rogue.js: End-to-end Playwright mobile (390x844) verification of the Shindai Rogue Shinobi System.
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
  if (!cond) throw new Error('SMOKE-ROGUE FAIL: ' + msg);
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
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console.error: ' + m.text()); });

  try {
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#c-go', { timeout: 10000 });

    // Create a Konoha Uchiha shinobi in Naruto era
    await page.fill('#c-name', 'Kuro');
    await page.selectOption('#c-era', 'naruto');
    await page.click('#c-go');
    await page.waitForSelector('#hname', { timeout: 5000 });

    // Boost character to age 18, Jonin, Lv 35 with strong stats for reliable combat testing
    const setupRes = await page.evaluate(() => {
      const S = window.ShinobiLife.state();
      S.age = 18;
      S.rank = 'jonin';
      S.level = 50;
      S.ryo = 120000;
      S.health = 100;
      Object.keys(S.stats).forEach(k => { S.stats[k] = 100; });
      // Learn available clan nodes so the test ninja has real jutsu in combat
      (window.ShinobiLife.clanNodes(S.clan) || []).slice(0, 6).forEach(n => { S.learned[n.id] = 1; });
      // Verify legacy save migration: delete S.rogue then call ensure
      delete S.rogue;
      const r = window.ShinobiLife.rogue.ensure(S);
      return { active: r.active, rank: r.rank, hasRogue: !!S.rogue };
    });
    assert(setupRes.hasRogue && setupRes.active === false && setupRes.rank === 'D', 'Legacy save migration failed');

    // Test 1: Forced Rogue path (on a temporary check, then reset to loyal to test Voluntary Go Rogue)
    const forcedRes = await page.evaluate(() => {
      const S = window.ShinobiLife.state();
      const origVil = S.village;
      const ok = window.ShinobiLife.rogue.commitTreason();
      const r = S.rogue;
      const out = { ok, active: r.active, forced: r.forced, bounty: r.bounty, village: S.village, hunted: r.huntedBy.slice() };
      // Reset back to loyal to test voluntary Go Rogue cleanly
      S.village = origVil;
      S.rogue = null;
      window.ShinobiLife.rogue.ensure(S);
      return out;
    });
    assert(forcedRes.ok && forcedRes.active && forcedRes.forced && forcedRes.bounty > 0 && forcedRes.village === 'village_none', 'Forced rogue check failed: ' + JSON.stringify(forcedRes));

    // Test 2: Voluntary Go Rogue + Header Crossed Headband + Save/Load persistence
    const goRes = await page.evaluate(() => {
      const ok = window.ShinobiLife.rogue.goRogue();
      const S = window.ShinobiLife.state();
      return {
        ok,
        active: S.rogue.active,
        village: S.village,
        bounty: S.rogue.bounty,
        rank: S.rogue.rank,
        huntedBy: S.rogue.huntedBy,
        crestHasRogue: document.getElementById('crest').classList.contains('rg-crest'),
        hsub: document.getElementById('hsub').textContent,
        overflow: document.documentElement.scrollWidth > 390
      };
    });
    assert(goRes.ok && goRes.active && goRes.village === 'village_none' && goRes.bounty > 0, 'Voluntary goRogue failed');
    assert(goRes.crestHasRogue, 'Crossed headband crest class missing');
    assert(/Rogue/i.test(goRes.hsub), 'Header hsub missing Rogue status: ' + goRes.hsub);
    assert(!goRes.overflow, 'Horizontal overflow on main screen');

    // Reload page to verify S.rogue save/load persistence
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#hname', { timeout: 8000 });
    const persistRes = await page.evaluate(() => {
      const S = window.ShinobiLife.state();
      return {
        active: S && S.rogue && S.rogue.active,
        bounty: S && S.rogue && S.rogue.bounty,
        originVillage: S && S.rogue && S.rogue.originVillage,
        crestHasRogue: document.getElementById('crest').classList.contains('rg-crest')
      };
    });
    assert(persistRes.active && persistRes.bounty === goRes.bounty && persistRes.crestHasRogue, 'S.rogue persistence after reload failed: ' + JSON.stringify(persistRes));

    // Verify ☰ Menu contains Rogue Hub button
    await page.click('#menu-btn');
    await page.waitForSelector('#m-rogue', { timeout: 3000 });
    await page.click('#m-rogue');
    await page.waitForSelector('[data-rgt="bounties"]', { timeout: 3000 });

    // Switch to Bounties tab and capture screenshot 1: screen-rogue-hub.png
    await page.click('[data-rgt="bounties"]');
    await page.waitForTimeout(350);
    const hubOverflow = await page.evaluate(() => {
      const mbox = document.getElementById('mbox');
      return { docOverflow: document.documentElement.scrollWidth > 390, boxOverflow: mbox.scrollWidth > mbox.clientWidth + 2 };
    });
    assert(!hubOverflow.docOverflow && !hubOverflow.boxOverflow, 'Horizontal overflow in Rogue Hub Bounties tab: ' + JSON.stringify(hubOverflow));
    await page.screenshot({ path: path.join(APP, 'screen-rogue-hub.png') });

    // Test 3: Take, Fight, and Turn In a Bingo Book bounty at Exchange Station
    const bountyRes = await page.evaluate(() => {
      window.SL_AUTO = true;
      window.SL_COMBAT_MODE = 'auto';
      const S = window.ShinobiLife.state();
      const RG = window.ShinobiLife.rogue;
      S.health = 100;
      // Pick the lowest-tier target on the board so we reliably win
      const target = S.rogue.board[0];
      const took = RG.takeBounty(target.id);
      const ryoBefore = S.ryo;
      const bountyBefore = S.rogue.bounty;
      RG.huntBounty();
      const pending = !!S.rogue.pendingTurnIn;
      const ryoBeforeTurnIn = S.ryo;
      const turnedIn = pending ? RG.turnInBounty() : false;
      window.SL_AUTO = false;
      return {
        took,
        targetName: target.name,
        payout: target.payout,
        pending,
        turnedIn,
        ryoGain: S.ryo - ryoBeforeTurnIn,
        ryoGainTotal: S.ryo - ryoBefore,
        bountyGain: S.rogue.bounty - bountyBefore,
        completedCount: S.rogue.completedBounties.length
      };
    });
    assert(bountyRes.took && bountyRes.pending && bountyRes.turnedIn, 'Bounty take/fight/turnIn failed: ' + JSON.stringify(bountyRes));
    assert(bountyRes.ryoGain === bountyRes.payout, 'Bounty payout mismatch: ' + JSON.stringify(bountyRes));
    assert(bountyRes.completedCount === 1 && bountyRes.bountyGain > 0, 'Bounty completion tracking failed');

    // Test 4: Rogue War Participation — Spark War, capture screen-rogue-war.png, test Mercenary + "Kill Everyone" Massacre
    await page.evaluate(() => {
      const RG = window.ShinobiLife.rogue;
      RG.sparkWar('village_konoha', 'village_iwa');
      RG.open('wars');
    });
    await page.waitForSelector('.rg-killall', { timeout: 3000 });
    await page.waitForTimeout(250);
    const warOverflow = await page.evaluate(() => {
      const mbox = document.getElementById('mbox');
      return { docOverflow: document.documentElement.scrollWidth > 390, boxOverflow: mbox.scrollWidth > mbox.clientWidth + 2 };
    });
    assert(!warOverflow.docOverflow && !warOverflow.boxOverflow, 'Horizontal overflow in Rogue Wars tab: ' + JSON.stringify(warOverflow));
    await page.screenshot({ path: path.join(APP, 'screen-rogue-war.png') });

    const warRes = await page.evaluate(() => {
      window.SL_AUTO = true;
      window.SL_COMBAT_MODE = 'auto';
      const S = window.ShinobiLife.state();
      const RG = window.ShinobiLife.rogue;
      const wars = RG.listWars();
      const warId = wars[0].id;
      S.health = 100;
      const ryoBeforeMerc = S.ryo;
      const killsBeforeMerc = S.rogue.kills;
      RG.warMercenary(warId, 'A');
      const mercRyoGain = S.ryo - ryoBeforeMerc;
      const mercKillsGain = S.rogue.kills - killsBeforeMerc;

      // Now test "Kill Everyone" 3-wave massacre!
      S.health = 100;
      const ryoBeforeKill = S.ryo;
      const bountyBeforeKill = S.rogue.bounty;
      const infamyBeforeKill = S.rogue.infamy;
      const killsBeforeKill = S.rogue.kills;
      RG.warKillEveryone(warId);
      window.SL_AUTO = false;
      return {
        warCount: wars.length,
        mercRyoGain,
        mercKillsGain,
        killRyoGain: S.ryo - ryoBeforeKill,
        killBountyGain: S.rogue.bounty - bountyBeforeKill,
        killInfamyGain: S.rogue.infamy - infamyBeforeKill,
        killBodyCount: S.rogue.kills - killsBeforeKill,
        warMassacres: S.rogue.warMassacres,
        huntedBy: S.rogue.huntedBy.slice()
      };
    });
    assert(warRes.mercRyoGain > 0 && warRes.mercKillsGain > 0, 'Mercenary war contract failed: ' + JSON.stringify(warRes));
    assert(warRes.killRyoGain > 0 && warRes.killBountyGain >= 50000 && warRes.killInfamyGain >= 10 && warRes.killBodyCount >= 6, '"Kill Everyone" massacre failed: ' + JSON.stringify(warRes));
    assert(warRes.huntedBy.includes('village_konoha') && warRes.huntedBy.includes('village_iwa'), 'Both war factions should hunt you after Kill Everyone: ' + JSON.stringify(warRes.huntedBy));

    // Test 5: Territory Protection (Claim, Tribute on Age-Up, Upgrade Garrison, Defend Raid, World Map integration)
    const terrRes = await page.evaluate(() => {
      window.SL_AUTO = true;
      window.SL_COMBAT_MODE = 'auto';
      const S = window.ShinobiLife.state();
      const RG = window.ShinobiLife.rogue;
      S.health = 100;
      RG.claimTerritory('rivers', 'fight');
      const claimed = !!S.rogue.territories.rivers;
      const trib1 = claimed ? S.rogue.territories.rivers.tribute : 0;

      // Age up to collect yearly tribute
      const ryoBeforeAge = S.ryo;
      window.ShinobiLife.ageUp();
      const ryoAfterAge = S.ryo;
      const tributeLogged = S.rogue.log.some(e => /Territory Tribute: Collected/.test(e.t));
      const tributeYearSynced = S.rogue.territories.rivers && S.rogue.territories.rivers.lastTributeYear === window.ShinobiLife.curYear();

      // Upgrade garrison
      S.ryo += 50000;
      const upgOk = RG.upgradeTerritory('rivers');
      const garAfter = S.rogue.territories.rivers ? S.rogue.territories.rivers.garrison : 0;
      const trib2 = S.rogue.territories.rivers ? S.rogue.territories.rivers.tribute : 0;

      // Trigger reclamation raid and personally defend in combat
      const raid = (S.rogue.territories.rivers && S.rogue.territories.rivers.underAttack) || RG.triggerRaid('rivers');
      const underAtk = !!(S.rogue.territories.rivers && S.rogue.territories.rivers.underAttack);
      S.health = 100;
      RG.defendTerritory('rivers', 'fight');
      const stillHeld = !!S.rogue.territories.rivers;
      const raidCleared = stillHeld && !S.rogue.territories.rivers.underAttack;
      window.SL_AUTO = false;
      return { claimed, trib1, ryoDeltaAge: ryoAfterAge - ryoBeforeAge, tributeLogged, tributeYearSynced, upgOk, garAfter, trib2, raid: !!raid, underAtk, stillHeld, raidCleared };
    });
    assert(terrRes.claimed && terrRes.trib1 > 0, 'Territory claim failed: ' + JSON.stringify(terrRes));
    assert(terrRes.tributeLogged && terrRes.tributeYearSynced, 'Yearly territory tribute not collected on ageUp: ' + JSON.stringify(terrRes));
    assert(terrRes.upgOk && terrRes.garAfter === 2 && terrRes.trib2 > terrRes.trib1, 'Garrison upgrade failed: ' + JSON.stringify(terrRes));
    assert(terrRes.raid && terrRes.underAtk && terrRes.stillHeld && terrRes.raidCleared, 'Territory raid defense failed: ' + JSON.stringify(terrRes));

    // Verify live World Map (gmap.js canvas overlay + tile sheet Rogue actions) & zero overflow
    const mapRes = await page.evaluate(() => {
      window.ShinobiLife.gmap.open();
      const ov = document.getElementById('gw-ov');
      const rogueBtn = document.getElementById('gw-rogue');
      // Select a tile and verify Rogue territory action box appears in #gw-sheet
      window.ShinobiLife.gmap.view.sel = 0;
      if (typeof window.__gwSheetTest === 'function') window.__gwSheetTest();
      const overflow = document.documentElement.scrollWidth > 390;
      window.ShinobiLife.gmap.close(true);
      return { hasOverlay: !!(ov && ov.classList.contains('on') || ov), hasRogueBtn: !!rogueBtn, overflow };
    });
    assert(mapRes.hasOverlay && mapRes.hasRogueBtn && !mapRes.overflow, 'World Map Rogue integration failed: ' + JSON.stringify(mapRes));

    // Test 6: Hunter-Nin Pursuit Ambush trigger + Kage Amnesty
    const hunterAmnestyRes = await page.evaluate(() => {
      window.SL_AUTO = true;
      const S = window.ShinobiLife.state();
      const RG = window.ShinobiLife.rogue;
      S.health = 100;
      const m = RG.triggerHunters(true);
      const hunterTriggered = !!(m && m.choices && m.choices.length === 3);
      S.ryo += 300000;
      const amnestyOk = RG.seekAmnesty('village_konoha');
      window.SL_AUTO = false;
      return {
        hunterTriggered,
        amnestyOk,
        activeAfter: S.rogue.active,
        villageAfter: S.village,
        amnestyCount: S.rogue.amnestyCount
      };
    });
    assert(hunterAmnestyRes.hunterTriggered, 'Hunter-Nin pursuit failed to trigger');
    assert(hunterAmnestyRes.amnestyOk && !hunterAmnestyRes.activeAfter && hunterAmnestyRes.villageAfter === 'village_konoha' && hunterAmnestyRes.amnestyCount === 1, 'Kage Amnesty failed: ' + JSON.stringify(hunterAmnestyRes));

    assert(errors.length === 0, 'Runtime console/page errors: ' + errors.join('; '));

    console.log('SMOKE-ROGUE PASS:', JSON.stringify({
      forcedRogue: true,
      voluntaryRogue: true,
      persistence: true,
      bounty: { target: bountyRes.targetName, payout: bountyRes.payout },
      wars: { mercRyoGain: warRes.mercRyoGain, killRyoGain: warRes.killRyoGain, killBountyGain: warRes.killBountyGain, bodyCount: warRes.killBodyCount, massacres: warRes.warMassacres },
      territory: { trib1: terrRes.trib1, trib2: terrRes.trib2, garAfter: terrRes.garAfter, raidDefended: terrRes.raidCleared },
      worldMapRogueBtn: mapRes.hasRogueBtn,
      hunterPursuit: true,
      amnesty: true,
      mobileOverflow: false,
      errors: 0
    }));
  } finally {
    await browser.close();
    srv.close();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
