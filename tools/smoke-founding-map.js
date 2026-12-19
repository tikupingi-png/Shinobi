// v0.5.133 Founding era map smoke: fresh Founding start, WS -> Founding Year 0 transition, founded own village on map, and cross-era checks at 390x844.
const path = require('path');
const { chromium } = require('playwright');

const APP = process.env.APPDIR || path.join(__dirname, '..');
const fail = m => { console.error('SMOKE-FOUNDING-MAP FAIL: ' + m); process.exit(1); };

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const page = await context.newPage();
  const errs = [];
  page.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE: ' + m.text()); });
  page.on('pageerror', e => errs.push('PAGEERR: ' + e.message));

  await page.goto('file://' + path.join(APP, 'index.html'));
  await page.waitForTimeout(250);

  // Flow A: Fresh Founding of Konoha start (Year 0)
  const flowA = await page.evaluate(() => {
    window.ShinobiLife.newLife({ name: 'Hashi', clan: 'clan_senju', village: 'village_konoha', sex: 'm', by: 0 });
    const cr = document.getElementById('create');
    if (cr) { cr.classList.remove('on'); cr.style.display = 'none'; }
    window.GW_API.open();
    const V = window.GW_API.view;
    const g = window.GW_API.build();
    const soundTile = g.tiles.find(t => t.nat === 'sound');
    const nonVilBlocs = V.geo.blocs.filter(b => /^n_/.test(b.own));
    const snowLab = V.geo.natL.find(l => l.n === 'snow');
    return {
      ovOn: document.getElementById('gw-ov').classList.contains('on'),
      ttl: document.getElementById('gw-ttl').textContent,
      gwWS: window.GW_API.ws(),
      soundDisp: soundTile ? window.GW_API.disp(soundTile.id) : null,
      nonVilBlocs: nonVilBlocs.length,
      hasMinePath: !!V.geo.mine,
      snowX: snowLab ? Math.round(snowLab.x) : 0,
      overflowX: document.documentElement.scrollWidth > window.innerWidth,
    };
  });
  if (!flowA.ovOn) fail('Flow A: map overlay did not open');
  if (flowA.gwWS) fail('Flow A: Year 0 counted as Warring States');
  if (!/Founding era · Year 0/.test(flowA.ttl)) fail('Flow A: unexpected title ' + flowA.ttl);
  if (flowA.soundDisp !== 'n_sound') fail('Flow A: Sound tile should be n_sound at Year 0, got ' + flowA.soundDisp);
  if (flowA.nonVilBlocs !== 0) fail('Flow A: non-village nations got circular blocs: ' + flowA.nonVilBlocs);
  if (!flowA.hasMinePath) fail('Flow A: missing outer perimeter geo.mine');
  if (flowA.snowX < 880) fail('Flow A: Snow label centroid drifted into ocean (x=' + flowA.snowX + ')');
  if (flowA.overflowX) fail('Flow A: horizontal overflow');

  // Tap center of canvas -> verify Konoha sheet opens
  await page.mouse.click(195, 422);
  await page.waitForTimeout(250);
  const sheetA = await page.evaluate(() => ({
    on: document.getElementById('gw-sheet').classList.contains('on'),
    text: document.getElementById('gw-sheet').innerText
  }));
  if (!sheetA.on || !/Konohagakure/.test(sheetA.text) || !/Hashirama Senju/.test(sheetA.text)) {
    fail('Flow A: Konoha sheet missing expected text: ' + sheetA.text.slice(0, 140));
  }
  console.log('Flow A (Fresh Founding Year 0 map + tap sheet + clean labels): OK');

  // Flow B: Warring States (-30) -> open map in WS -> age across Year -1 -> Year 0 -> open map in Founding era
  const flowB = await page.evaluate(() => {
    window.SL_AUTO = true;
    window.ShinobiLife.newLife({ name: 'Madara', clan: 'clan_uchiha', village: 'village_konoha', sex: 'm', by: -30 });
    const S = window.ShinobiLife.state();
    // Open map in WS first (Year -30)
    window.GW_API.open();
    const wsTtl = document.getElementById('gw-ttl').textContent;
    const wsMode = window.GW_API.ws();
    window.GW_API.close();
    // Age across Year -1 -> Year 0
    let guard = 0;
    while ((S.by + S.age) < 0 && guard++ < 40) {
      if (!S.alive) S.alive = true;
      window.ShinobiLife.ageUp();
    }
    S.alive = true;
    window.GW_API.open();
    const fndTtl = document.getElementById('gw-ttl').textContent;
    const fndMode = window.GW_API.ws();
    const konohaCap = window.GW_API.build().cap.village_konoha;
    return {
      wsTtl, wsMode, fndTtl, fndMode,
      konohaDisp: window.GW_API.disp(konohaCap),
      nonVilBlocs: window.GW_API.view.geo.blocs.filter(b => /^n_/.test(b.own)).length,
      overflowX: document.documentElement.scrollWidth > window.innerWidth,
    };
  });
  if (!flowB.wsMode || !/Warring States/.test(flowB.wsTtl)) fail('Flow B: WS mode failed before transition');
  if (flowB.fndMode || !/Founding era · Year \d+/.test(flowB.fndTtl)) fail('Flow B: Founding mode failed after transition: ' + flowB.fndTtl);
  if (flowB.konohaDisp !== 'v_village_konoha') fail('Flow B: Konoha cap disp ' + flowB.konohaDisp);
  if (flowB.nonVilBlocs !== 0) fail('Flow B: non-village blocs after transition: ' + flowB.nonVilBlocs);
  if (flowB.overflowX) fail('Flow B: horizontal overflow');
  console.log('Flow B (Warring States -> Founding Year 0 transition): OK');

  // Flow C: Found own village in Founding era -> paints tiles + sheet shows custom Kage title
  const flowC = await page.evaluate(() => {
    window.SL_AUTO = true;
    window.ShinobiLife.newLife({ name: 'Kaze', clan: 'clan_hyuga', village: 'village_konoha', sex: 'f', by: -20 });
    const S = window.ShinobiLife.state();
    S.age = 22; S.level = 20; S.ryo = 100000; S.rep = 50;
    window.OC.found({ n: 'Kazehana', c: '#3aa8d8' });
    window.VF.charter('pay');
    const ok = window.VF.foundOwn({ n: 'Kaze', g: '🌀', ttl: 'Fūkage' });
    window.GW_API.open(S.vf.tile);
    const sh = document.getElementById('gw-sheet').innerText;
    const hasBloc = window.GW_API.view.geo.blocs.some(b => b.own === 'v_vf_own');
    return { ok, tiles: S.vf.tiles.length, disp: S.vf.tile ? window.GW_API.disp(S.vf.tile) : null, hasBloc, sh };
  });
  if (!flowC.ok || flowC.tiles < 1) fail('Flow C: own village has no tiles (' + flowC.tiles + ')');
  if (flowC.disp !== 'v_vf_own' || !flowC.hasBloc) fail('Flow C: own village not painted/blocs missing');
  if (!/Kazegakure/.test(flowC.sh) || !/Fūkage/.test(flowC.sh) || !/Your village/.test(flowC.sh)) {
    fail('Flow C: own village sheet wrong: ' + flowC.sh.slice(0, 140));
  }
  console.log('Flow C (Founded own village painted on Founding era map + sheet): OK');

  // Flow D: Naruto era (Year 62) -> Oto exists, title says Villages & nations
  const flowD = await page.evaluate(() => {
    window.ShinobiLife.newLife({ name: 'Naru', clan: 'clan_uzumaki', village: 'village_konoha', sex: 'm', by: 62 });
    window.GW_API.open();
    const g = window.GW_API.build();
    const soundTile = g.tiles.find(t => t.nat === 'sound');
    return {
      ttl: document.getElementById('gw-ttl').textContent,
      soundDisp: soundTile ? window.GW_API.disp(soundTile.id) : null,
      overflowX: document.documentElement.scrollWidth > window.innerWidth,
    };
  });
  if (!/Villages & nations · Year 62/.test(flowD.ttl)) fail('Flow D: Naruto era title ' + flowD.ttl);
  if (flowD.soundDisp !== 'v_village_oto') fail('Flow D: Sound should be v_village_oto at Year 62, got ' + flowD.soundDisp);
  if (flowD.overflowX) fail('Flow D: horizontal overflow');
  console.log('Flow D (Naruto era Year 62 map): OK');

  if (errs.length) fail('Console/page errors: ' + errs.join(' | '));
  await browser.close();
  console.log('SMOKE-FOUNDING-MAP OK');
})().catch(e => fail(e.stack || e.message));
