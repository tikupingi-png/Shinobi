/* Smoke test: Warring States era bug fixes (v0.5.130) */
const path = require('path');
const { chromium } = require('playwright');

function assert(cond, msg) {
  if (!cond) { console.error('FAIL:', msg); process.exit(1); }
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errs = [];
  page.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));

  await page.goto('file://' + path.resolve(__dirname, '../index.html'));
  await page.waitForTimeout(250);

  // 1. Start Warring States Hyūga life (year -19)
  const birth = await page.evaluate(() => {
    window.ShinobiLife.newLife({ name: 'Hizashi', sex: 'm', clan: 'clan_hyuga', by: -19, village: 'village_konoha' });
    const m = document.querySelector('#modal');
    if (m) m.classList.remove('on');
    const S = window.ShinobiLife.state();
    return {
      by: S.by,
      wsOn: !!(window.WS && window.WS.active()),
      logs: S.log.map(l => l.t).join(' | '),
    };
  });
  assert(birth.wsOn, 'WS.active() should be true in year -19');
  assert(!/Kumogakure|Kumo|the sim ties/i.test(birth.logs), 'Birth log leaked Kumo/sim text: ' + birth.logs);

  // 2. Age 8, Clan Warrior (genin key), Level 11 -> Missions tab checks
  const misCheck = await page.evaluate(() => {
    const S = window.ShinobiLife.state();
    S.age = 8;
    S.rank = 'genin';
    S.level = 11;
    window.ShinobiLife.setTab('ninja');
    const subBtns = Array.from(document.querySelectorAll('.mn-sub button')).map(b => ({ ng: b.getAttribute('data-ng'), text: b.textContent.trim() }));
    const misTxt = document.querySelector('.mn-grp[data-ng="mis"]').textContent.replace(/\s+/g, ' ').trim();
    const kitTxt = document.querySelector('.mn-grp[data-ng="kit"]').textContent.replace(/\s+/g, ' ').trim();
    const vilTxt = document.querySelector('.mn-grp[data-ng="vil"]').textContent.replace(/\s+/g, ' ').trim();
    const hasAnbu = !!document.querySelector('#anbu-panel');
    return { subBtns, misTxt, kitTxt, vilTxt, hasAnbu };
  });
  assert(!/Chūnin Exam|Chunin Exam/i.test(misCheck.misTxt), 'Chūnin Exam leaked into Warring States Missions: ' + misCheck.misTxt);
  assert(!/Needs Chūnin|Needs Jōnin|Needs Chunin|Needs Jonin/i.test(misCheck.misTxt), 'Village rank lock leaked into Warring States Missions: ' + misCheck.misTxt);
  assert(/Needs War Captain/.test(misCheck.misTxt), 'Expected "Needs War Captain" in Missions: ' + misCheck.misTxt);
  assert(/Needs Clan Heir/.test(misCheck.misTxt), 'Expected "Needs Clan Heir" in Missions: ' + misCheck.misTxt);
  assert(misCheck.subBtns.every(b => !/Village/i.test(b.text)), 'Ninja sub-tab still labeled Village: ' + JSON.stringify(misCheck.subBtns));
  assert(misCheck.subBtns.some(b => b.ng === 'vil' && /Standing/.test(b.text)), 'Expected Standing sub-tab: ' + JSON.stringify(misCheck.subBtns));
  assert(!misCheck.hasAnbu, 'ANBU panel should be hidden in Warring States');
  assert(!/ANBU|Black Ops|Village standing|Kage succession/i.test(misCheck.vilTxt), 'Village/ANBU/Kage leaked into Standing sub-tab: ' + misCheck.vilTxt);
  assert(!/Academy kunai/i.test(misCheck.kitTxt), 'Academy kunai leaked into Kit sub-tab: ' + misCheck.kitTxt);

  // 3. Check Warring States rank progression unlocks B/A/S missions
  const unlockCheck = await page.evaluate(() => {
    const S = window.ShinobiLife.state();
    S.rank = 'chunin'; // War Captain
    S.level = 22;
    window.ShinobiLife.setTab('ninja');
    const bBtn = document.querySelector('[data-a="mission"][data-g="B"]');
    const aBtn = document.querySelector('[data-a="mission"][data-g="A"]');
    const sBtn1 = document.querySelector('[data-a="mission"][data-g="S"]');
    const warCap = { bDis: bBtn.disabled, aDis: aBtn.disabled, sDis: sBtn1.disabled, sTxt: sBtn1.textContent.trim() };
    S.rank = 'jonin'; // Clan Heir
    S.level = 35;
    window.ShinobiLife.setTab('ninja');
    const sBtn2 = document.querySelector('[data-a="mission"][data-g="S"]');
    return { warCap, heirSDis: sBtn2.disabled };
  });
  assert(!unlockCheck.warCap.bDis && !unlockCheck.warCap.aDis, 'War Captain should unlock B and A missions');
  assert(unlockCheck.warCap.sDis && /Needs Clan Heir/.test(unlockCheck.warCap.sTxt), 'S-rank should require Clan Heir for War Captain: ' + unlockCheck.warCap.sTxt);
  assert(!unlockCheck.heirSDis, 'Clan Heir should unlock S-rank mission');

  // 4. Check Clan rank & headship screen (#p4scr) has zero Hokage/Kage/ANBU leaks
  const p4Txt = await page.evaluate(() => {
    window.ShinobiLife.setTab('ninja');
    const btn = document.querySelector('[data-p4="open"]');
    if (btn) btn.click();
    const el = document.querySelector('#p4scr');
    const t = el ? el.textContent.replace(/\s+/g, ' ').trim() : '';
    const closeBtn = document.querySelector('[data-p4="close"]');
    if (closeBtn) closeBtn.click();
    return t;
  });
  assert(p4Txt.length > 20, 'Clan rank & headship screen should open');
  assert(!/Hokage|Kazekage|Mizukage|Raikage|Tsuchikage|Current Kage|ANBU|Village standing|Jōnin council/i.test(p4Txt), 'Village politics leaked into #p4scr: ' + p4Txt);

  // 5. Check Hyūga early stories & all clan events in Warring States
  const evAudit = await page.evaluate(() => {
    const S = window.ShinobiLife.state();
    const D = window.SHINOBI_DATA;
    const hy = D.clans.find(c => c.id === 'clan_hyuga');
    const ev3 = window.ShinobiLife.evVariant(hy.events.find(e => e.id === 'ev_hyuga_03_kumo_envoy'));
    const ev6 = window.ShinobiLife.evVariant(hy.events.find(e => e.id === 'ev_hyuga_06_kumo_treaty'));
    const leaks = [];
    const BAN = window.WS.BAN;
    for (const c of D.clans) {
      S.clan = c.id;
      S.done = {};
      for (const age of [6, 8, 10, 12, 16, 18]) {
        S.age = age;
        for (let i = 0; i < 6; i++) {
          const ev = window.ShinobiLife.pickClanEvent();
          if (ev && BAN.test(JSON.stringify(ev))) {
            leaks.push(c.id + ':' + ev.id);
          }
        }
      }
    }
    S.clan = 'clan_hyuga';
    S.age = 8;
    S.done = {};
    return { ev3, ev6, leaks };
  });
  assert(!/Kumo|Konoha|village/i.test(evAudit.ev3.name + ' ' + evAudit.ev3.desc), 'Hyūga ev3 leaked Kumo: ' + JSON.stringify(evAudit.ev3));
  assert(!/Kumo|Konoha|village/i.test(evAudit.ev6.name + ' ' + evAudit.ev6.desc), 'Hyūga ev6 leaked Kumo: ' + JSON.stringify(evAudit.ev6));
  assert(evAudit.leaks.length === 0, 'Clan events leaked in Warring States: ' + evAudit.leaks.join(', '));

  // 6. Check Skill Tree hub pill vs tier-1 node label overlap on 390x844
  const treeCheck = await page.evaluate(() => {
    window.ShinobiLife.setTab('skills');
    const hubs = Array.from(document.querySelectorAll('.th')).map(el => ({ t: el.textContent.trim(), r: el.getBoundingClientRect() }));
    const nodes = Array.from(document.querySelectorAll('.tn')).map(el => {
      const lbl = el.querySelector('.tn-l');
      return { t: el.textContent.trim(), r: el.getBoundingClientRect(), lr: lbl ? lbl.getBoundingClientRect() : null };
    });
    const hits = [];
    for (const h of hubs) {
      for (const n of nodes) {
        const rects = n.lr ? [n.r, n.lr] : [n.r];
        for (const nr of rects) {
          const ox = Math.min(h.r.right, nr.right) - Math.max(h.r.left, nr.left);
          const oy = Math.min(h.r.bottom, nr.bottom) - Math.max(h.r.top, nr.top);
          if (ox > 0 && oy > 0) { hits.push({ hub: h.t, node: n.t, ox: Math.round(ox), oy: Math.round(oy) }); break; }
        }
      }
    }
    return { hubCount: hubs.length, nodeCount: nodes.length, hits };
  });
  assert(treeCheck.hubCount > 0 && treeCheck.nodeCount > 0, 'Skill tree should render hubs and nodes');
  assert(treeCheck.hits.length === 0, 'Skill tree hub/node overlap detected: ' + JSON.stringify(treeCheck.hits));

  // 7. Check all tabs at 390x844 for overflow & People tab Kage chip
  for (const t of ['life', 'ninja', 'war', 'skills', 'people']) {
    await page.evaluate(tab => window.ShinobiLife.setTab(tab), t);
    await page.waitForTimeout(80);
    const ov = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    assert(!ov, 'Horizontal overflow on tab: ' + t);
    if (t === 'people') {
      const chips = await page.$$eval('[data-pq]', bs => bs.map(b => b.getAttribute('data-pq')));
      assert(!chips.includes('Kage'), 'Kage filter chip leaked into Warring States People tab: ' + JSON.stringify(chips));
    }
  }

  // 8. Non-Warring-States regression check (Naruto era, year 62)
  const narutoCheck = await page.evaluate(() => {
    window.ShinobiLife.newLife({ name: 'Neji', sex: 'm', clan: 'clan_hyuga', by: 62, village: 'village_konoha' });
    const m = document.querySelector('#modal');
    if (m) m.classList.remove('on');
    const S = window.ShinobiLife.state();
    S.age = 12;
    S.rank = 'genin';
    S.level = 11;
    window.ShinobiLife.setTab('ninja');
    const misTxt = document.querySelector('.mn-grp[data-ng="mis"]').textContent.replace(/\s+/g, ' ').trim();
    const subBtns = Array.from(document.querySelectorAll('.mn-sub button')).map(b => b.textContent.trim());
    const hasAnbu = !!document.querySelector('#anbu-panel');
    return { wsOn: !!(window.WS && window.WS.active()), misTxt, subBtns, hasAnbu };
  });
  assert(!narutoCheck.wsOn, 'WS.active() should be false in year 62');
  assert(/Chūnin Exam/.test(narutoCheck.misTxt), 'Chūnin Exam should appear in Naruto era');
  assert(/Needs Chūnin/.test(narutoCheck.misTxt), 'Needs Chūnin should appear in Naruto era');
  assert(narutoCheck.subBtns.some(t => /Village/.test(t)), 'Village sub-tab should appear in Naruto era');
  assert(narutoCheck.hasAnbu, 'ANBU panel should appear in Naruto era');

  assert(errs.length === 0, 'Runtime errors: ' + errs.join(' | '));
  console.log('PASS: smoke-warring-states (all 8 checks passed, 0 console/page errors, 0 overflow, 0 tree hub overlaps)');
  await browser.close();
})();
