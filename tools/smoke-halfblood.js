// Smoke test for half-blood / multi-clan bloodline math & dual clan skill trees
const fs = require('fs'), path = require('path'), vm = require('vm');
const APP = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(APP, 'index.html'), 'utf8');
const sc = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
function makeCtx(headless) {
  function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},clientWidth:390,clientHeight:640,scrollHeight:1200,scrollTop:0,scrollLeft:0,classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
  const els = {}, store = {};
  const ctx = {
    console, Math, JSON, Date, setTimeout, clearTimeout, confirm: () => true,
    innerWidth: 390,
    document: { getElementById: id => els[id] || (els[id] = mkEl()), querySelectorAll: () => [], querySelector: () => null },
    localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } }
  };
  ctx.window = ctx; ctx.SL_HEADLESS = headless; ctx.SL_AUTO = true; ctx.SL_NO_NEWLIFE = true;
  vm.createContext(ctx); vm.runInContext(sc[0], ctx); vm.runInContext(sc[1], ctx);
  return { ctx, G: ctx.ShinobiLife, D: ctx.SHINOBI_DATA, els, store };
}
const { G, D } = makeCtx(true);
const fail = m => { console.error('SMOKE-HALFBLOOD FAIL: ' + m); process.exit(1); };
const sumBlood = b => Object.values(b || {}).reduce((a, v) => a + (Number(v) || 0), 0);

// 1. Blood math invariant across 600+ births & multi-generation mixes
{
  const pairs = [
    [{ clan_uchiha: 100 }, { clan_senju: 100 }, { clan_uchiha: 50, clan_senju: 50 }],
    [{ clan_uchiha: 100 }, { clan_uchiha: 100 }, { clan_uchiha: 100 }],
    [{ clan_uchiha: 100 }, {}, { clan_uchiha: 50 }],
    [{ clan_uchiha: 50, clan_senju: 50 }, { clan_uchiha: 100 }, { clan_uchiha: 75, clan_senju: 25 }],
    [{ clan_uchiha: 50, clan_senju: 50 }, { clan_hyuga: 100 }, { clan_hyuga: 50, clan_uchiha: 25, clan_senju: 25 }],
    [{ clan_uchiha: 50, clan_senju: 50 }, { clan_uchiha: 50, clan_senju: 50 }, { clan_uchiha: 50, clan_senju: 50 }],
    [{ clan_uchiha: 35, clan_senju: 33, clan_hyuga: 32 }, { clan_uchiha: 34, clan_senju: 34, clan_hyuga: 32 }, null],
    [{ clan_uchiha: 60, clan_senju: 60 }, { clan_hyuga: 100 }, { clan_hyuga: 50, clan_uchiha: 25, clan_senju: 25 }]
  ];
  for (const [a, b, exp] of pairs) {
    const r = G.fam.computeBlood(a, b).blood;
    const tot = sumBlood(r);
    if (tot > 100) fail('computeBlood exceeded 100%: ' + JSON.stringify(r) + ' (sum=' + tot + ')');
    if (exp) {
      for (const k of Object.keys(exp)) {
        if (r[k] !== exp[k]) fail('computeBlood mismatch for ' + k + ': got ' + r[k] + ', expected ' + exp[k] + ' in ' + JSON.stringify(r));
      }
      if (Object.keys(r).length !== Object.keys(exp).length) fail('computeBlood extra keys: ' + JSON.stringify(r));
    }
  }

  const clans = ['clan_uchiha', 'clan_senju', 'clan_hyuga', 'clan_uzumaki', 'clan_nara', 'clan_sabaku', 'clanless'];
  let births = 0;
  for (let i = 0; i < 60; i++) {
    const c1 = clans[i % (clans.length - 1)];
    const c2 = clans[(i + 1) % clans.length];
    const clObj = D.clans.find(x => x.id === c1);
    G.newLife({ name: 'Parent' + i, clan: c1, village: clObj.villages[0].id, sex: 'm', by: 40 });
    const S = G.state();
    S.age = 24;
    if (i % 3 === 0) S.blood = { [c1]: 50, [clans[(i + 2) % (clans.length - 1)]]: 50 };
    G.fam.forceMarry(0);
    S.partner.clan = c2;
    S.partner.blood = c2 === 'clanless' ? {} : (i % 4 === 0 ? { [c2]: 50, [clans[(i + 3) % (clans.length - 1)]]: 50 } : { [c2]: 100 });
    for (let j = 0; j < 10; j++) {
      const k = G.fam.birth();
      births++;
      const tot = sumBlood(k.blood);
      if (tot > 100) fail('birth() blood exceeded 100%: ' + JSON.stringify(k.blood) + ' (sum=' + tot + ')');
      const lastLog = S.log[S.log.length - 1].t;
      const pcts = [...lastLog.matchAll(/(\d+)%/g)].map(m => Number(m[1]));
      const logSum = pcts.reduce((a, v) => a + v, 0);
      if (logSum > 100) fail('birth() log printed >100%: ' + lastLog);
    }
  }
  console.log('1. Blood math invariant across ' + births + ' births + edge cases (max sum <= 100%, pure+pure = 50/50): OK');
}

// 2. Dual Clan Skill Trees for Half-Bloods (via continueAs heir AND rendered Skill Tree tab)
{
  const UI = makeCtx(false);
  const G2 = UI.G, D2 = UI.D;
  G2.newLife({ name: 'Itachi', clan: 'clan_uchiha', village: 'village_konoha', sex: 'm', by: 40 });
  const S0 = G2.state();
  S0.age = 25; S0.blood = { clan_uchiha: 100 }; S0.purity = 100;
  G2.fam.forceMarry(0);
  S0.partner.clan = 'clan_senju';
  S0.partner.blood = { clan_senju: 100 };
  S0.partner.name = 'Aoi Senju';
  const kid = G2.fam.birth();
  if (kid.blood.clan_uchiha !== 50 || kid.blood.clan_senju !== 50) {
    fail('Expected Uchiha 50% + Senju 50%, got ' + JSON.stringify(kid.blood));
  }
  kid.age = 16;
  S0.alive = false;
  G2.continueAs(kid.id, 'clan_uchiha');
  const S = G2.state();
  const pcs = G2.playerClans(S);
  if (pcs.length !== 2 || pcs[0] !== 'clan_uchiha' || pcs[1] !== 'clan_senju') {
    fail('Expected playerClans [clan_uchiha, clan_senju], got ' + JSON.stringify(pcs));
  }
  S.level = 60; S.rank = 'jonin'; S.clanStanding = 80;
  S.nat = { list: ['fire', 'water', 'earth', 'wind', 'lightning'] };
  G2.mt.ensure(); Object.keys(S.mast).forEach(k => { S.mast[k].lv = 5; });

  const uchihaOwn = D2.clans.find(c => c.id === 'clan_uchiha').nodes.filter(n => n.type === 'technique' && !((n.requirements || {}).kekkei_genkai || []).length && !((n.requirements || {}).events || []).length && !(n.requires || []).length);
  const senjuOwn = D2.clans.find(c => c.id === 'clan_senju').nodes.filter(n => n.type === 'technique' && !((n.requirements || {}).kekkei_genkai || []).length && !((n.requirements || {}).events || []).length && !(n.requires || []).length);
  if (!uchihaOwn.length || !senjuOwn.length) fail('Could not find base Uchiha/Senju nodes');

  const combined = G2.clanNodes(S.clan);
  if (!combined.some(n => n.id === uchihaOwn[0].id)) fail('clanNodes missing Uchiha node ' + uchihaOwn[0].id);
  if (!combined.some(n => n.id === senjuOwn[0].id)) fail('clanNodes missing Senju node ' + senjuOwn[0].id);

  // Render Skill Tree tab and verify BOTH Uchiha and Senju nodes + clan switcher
  G2.setTab('skills');
  const treeHTML = UI.els.main ? UI.els.main.innerHTML : '';
  if (treeHTML.indexOf('Uchiha + Senju skill trees') < 0) fail('Skill Tree header missing dual-clan title');
  if (treeHTML.indexOf('data-tclan="clan_uchiha"') < 0 || treeHTML.indexOf('data-tclan="clan_senju"') < 0) fail('Skill Tree missing clan switcher buttons');
  if (treeHTML.indexOf(uchihaOwn[0].id) < 0) fail('Skill Tree HTML missing Uchiha node ' + uchihaOwn[0].id);
  if (treeHTML.indexOf(senjuOwn[0].id) < 0) fail('Skill Tree HTML missing Senju node ' + senjuOwn[0].id);

  // Learn nodes from BOTH Uchiha and Senju
  if (!G2.learn(uchihaOwn[0].id)) fail('Failed to learn Uchiha node: ' + uchihaOwn[0].id + ' (' + G2.nodeBlock(uchihaOwn[0]) + ')');
  if (!G2.learn(senjuOwn[0].id)) fail('Failed to learn Senju node: ' + senjuOwn[0].id + ' (' + G2.nodeBlock(senjuOwn[0]) + ')');
  if (!S.learned[uchihaOwn[0].id] || !S.learned[senjuOwn[0].id]) fail('Learned flags not set for both clans');

  // Verify combat sees techniques from BOTH clans
  const uTid = uchihaOwn[0].technique_ids[0], sTid = senjuOwn[0].technique_ids[0];
  const pf = G2.combat.playerFighter ? G2.combat.playerFighter() : null;
  if (pf && pf.techs) {
    if (pf.techs.indexOf(uTid) < 0) fail('Combat missing learned Uchiha tech ' + uTid);
    if (pf.techs.indexOf(sTid) < 0) fail('Combat missing learned Senju tech ' + sTid);
  }
  console.log('2. Half-blood heir dual skill trees (Uchiha + Senju rendered, learnable, combat-ready): OK');

  // 3. Pure single-clan player sees ONLY their 1 clan tree (zero regression)
  for (let t = 0; t < 50; t++) { G2.newLife({ name: 'PureUchiha', clan: 'clan_uchiha', village: 'village_konoha', sex: 'm', by: 40 }); if (G2.playerClans(G2.state()).length === 1) break; } // v0.5.137: purity-60 lives may be born half-blood
  const SP = G2.state();
  const pcsP = G2.playerClans(SP);
  if (pcsP.length !== 1 || pcsP[0] !== 'clan_uchiha') fail('Pure Uchiha playerClans unexpected: ' + JSON.stringify(pcsP));
  G2.setTab('skills');
  const pureHTML = UI.els.main ? UI.els.main.innerHTML : '';
  if (pureHTML.indexOf('Uchiha skill tree') < 0) fail('Pure Uchiha header broken');
  if (pureHTML.indexOf('data-tclan=') >= 0) fail('Pure Uchiha should not render dual-clan switcher');
  console.log('3. Pure single-clan skill tree regression check: OK');
}

// 4. Old-save normalization (60% + 60% = 120% -> 50% + 50% = 100%)
{
  const legacy = {
    clan: 'clan_uchiha',
    purity: 60,
    blood: { clan_uchiha: 60, clan_senju: 60 },
    partner: { blood: { clan_hyuga: 60, clan_uzumaki: 60 } },
    kids: [{ blood: { clan_uchiha: 60, clan_senju: 60 } }]
  };
  G.fam.normalizeSaveBlood(legacy);
  if (legacy.blood.clan_uchiha !== 50 || legacy.blood.clan_senju !== 50 || legacy.purity !== 50) {
    fail('Legacy player blood normalization failed: ' + JSON.stringify(legacy.blood) + ' purity=' + legacy.purity);
  }
  if (legacy.partner.blood.clan_hyuga !== 50 || legacy.partner.blood.clan_uzumaki !== 50) {
    fail('Legacy partner blood normalization failed: ' + JSON.stringify(legacy.partner.blood));
  }
  if (legacy.kids[0].blood.clan_uchiha !== 50 || legacy.kids[0].blood.clan_senju !== 50) {
    fail('Legacy kid blood normalization failed: ' + JSON.stringify(legacy.kids[0].blood));
  }
  console.log('4. Legacy 60%+60% save normalization: OK');
}

console.log('SMOKE-HALFBLOOD OK');
