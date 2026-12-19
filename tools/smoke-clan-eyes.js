// Smoke test for Clan Head Stored Eyes Vault & Post-Victory Dōjutsu Eye Harvesting (v0.5.108)
// Usage: node tools/smoke-clan-eyes.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const APP = path.join(__dirname, '..');
let sc = [...fs.readFileSync(path.join(APP, 'index.html'), 'utf8').matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
sc[1] = sc[1].replace(/boot\(\);\n\}\)\(\);\s*$/, 'window.__ev=function(x){return eval(x)};boot();\n})();');
function mkEl() { return { innerHTML: '', textContent: '', value: '', style: {}, classList: { add() {}, remove() {}, toggle() {} }, querySelectorAll() { return []; }, querySelector() { return null; }, getAttribute() { return null; }, insertAdjacentHTML() {} }; }
const els = {}, store = {};
const ctx = { console, Math, JSON, Date, setTimeout, clearTimeout, confirm: () => true, document: { getElementById: id => els[id] || (els[id] = mkEl()), querySelectorAll: () => [] }, localStorage: { getItem: k => k in store ? store[k] : null, setItem: (k, v) => { store[k] = String(v); } } };
ctx.window = ctx; ctx.SL_HEADLESS = true; ctx.SL_AUTO = true; ctx.SL_NO_NEWLIFE = true; ctx.SL_DEBUG = true;
vm.createContext(ctx); vm.runInContext(sc[0], ctx); vm.runInContext(sc[1], ctx);
const G = ctx.ShinobiLife, CB = G.combat, E = ctx.__ev;
function fail(m) { console.error('SMOKE-CLAN-EYES FAIL:', m); process.exit(1); }
function life(clan, village) {
  G.newLife({ name: 'Test', clan, village: village || 'village_konoha', sex: 'm', by: 58 });
  const S = G.state(); S.age = 22; S.level = 45; S.ryo = 50000; S.health = 100; S.clanStanding = 80;
  return S;
}
function makeHead(S) {
  E("p4ensure(S); S.posts = S.posts || []; if (S.posts.indexOf('clan_head') < 0) S.posts.push('clan_head'); khEnsure(); khFac();");
}

// 1. Vault eligibility across dōjutsu clans, non-heads, and non-dōjutsu clan heads
{
  const dojClans = [
    ['clan_uchiha', 'village_konoha', 3, 'kg_sharingan'],
    ['clan_hyuga', 'village_konoha', 2, 'kg_byakugan'],
    ['clan_otsutsuki', 'village_konoha', 3, 'kg_rinnegan']
  ];
  for (const [cid, vil, minEyes, expectedKg] of dojClans) {
    const S = life(cid, vil);
    if (G.eyes.canVault()) fail(cid + ' non-head should NOT have vault access');
    makeHead(S);
    if (!G.eyes.canVault()) fail(cid + ' Clan Head should have vault access');
    const v = G.eyes.vault();
    if (!v || !v.eyes || v.eyes.length < minEyes) fail(cid + ' vault eyes count ' + (v && v.eyes && v.eyes.length));
    if (!v.eyes.some(x => x.kg === expectedKg)) fail(cid + ' vault missing ' + expectedKg);
  }
  // Non-dōjutsu Clan Heads must NOT have vault access
  for (const cid of ['clan_senju', 'clan_nara']) {
    const S = life(cid, 'village_konoha');
    makeHead(S);
    if (G.eyes.canVault()) fail(cid + ' non-dojutsu Clan Head should NOT have vault access');
  }
  // Uchiha vault must contain kin MS with valid 8-set mkSet
  const Su = life('clan_uchiha', 'village_konoha');
  makeHead(Su);
  const vu = G.eyes.vault();
  const msEyes = vu.eyes.filter(x => (x.kgs || []).indexOf('kg_mangekyo_sharingan') >= 0);
  if (msEyes.length < 1) fail('Uchiha vault missing kin MS');
  if (!msEyes.every(x => x.kin && x.mkSet && E("!!MKU_SETS['" + x.mkSet + "']"))) fail('Uchiha vault MS missing valid kin/mkSet');
  console.log('1. Vault eligibility (all live dōjutsu clans: Uchiha, Hyūga, Ōtsutsuki + non-head/non-dōjutsu guards): OK');
}

// 2A. Uchiha Clan Head EMS via DIRECT transplant from Vault
{
  const S = life('clan_uchiha', 'village_konoha');
  makeHead(S);
  S.kg.kg_sharingan = { stage: 3, mastery: 85 };
  ctx.SL_FORCE_MKU = 'itachi';
  E("awaken('kg_mangekyo_sharingan', 'test')");
  ctx.SL_FORCE_MKU = null;
  S.strain = 92; S.blind = true;
  const v = G.eyes.vault();
  const msIdx = v.eyes.findIndex(x => (x.kgs || []).indexOf('kg_mangekyo_sharingan') >= 0);
  if (msIdx < 0) fail('no MS eye in Uchiha vault');
  if (!G.eyes.vaultClaim(msIdx, 'transplant')) fail('vaultClaim direct transplant failed');
  if (!E("hasKG('kg_eternal_mangekyo_sharingan')")) fail('direct vault transplant did not grant EMS');
  if (S.blind || S.strain !== 0) fail('EMS did not clear blindness/strain: blind=' + S.blind + ' strain=' + S.strain);
  if (!S.mk || S.mk.set !== 'itachi' || S.mk.L.ab !== 'tsukuyomi' || S.mk.R.ab !== 'amaterasu') fail('8-set MS state corrupted after EMS');
  if (!S.mk.u2) fail('EMS did not inherit secondary ability u2 from kin MS');
  console.log('2A. Uchiha Clan Head EMS via direct vault transplant (inherited ' + S.mk.u2 + '): OK');
}

// 2B. Uchiha Clan Head EMS via Vault -> Eye Jar -> Transplant + elder disapproval on 2nd claim
{
  const S = life('clan_uchiha', 'village_konoha');
  makeHead(S);
  S.kg.kg_sharingan = { stage: 3, mastery: 85 };
  ctx.SL_FORCE_MKU = 'sasuke';
  E("awaken('kg_mangekyo_sharingan', 'test')");
  ctx.SL_FORCE_MKU = null;
  S.strain = 88; S.blind = true;
  const v = G.eyes.vault();
  const msIdx = v.eyes.findIndex(x => (x.kgs || []).indexOf('kg_mangekyo_sharingan') >= 0);
  if (!G.eyes.vaultClaim(msIdx, 'jar')) fail('vaultClaim jar failed');
  if (S.ey.jar.length !== 1 || !S.ey.jar[0].kin || !S.ey.jar[0].mkSet) fail('vaulted MS eye not preserved in jar: ' + JSON.stringify(S.ey.jar));
  // Claim a 2nd eye to verify elder disapproval
  const elBefore = S.ch.fac.el, stBefore = S.clanStanding;
  if (!G.eyes.vaultClaim(0, 'jar')) fail('2nd vaultClaim failed');
  if (!(S.ch.fac.el < elBefore && S.clanStanding < stBefore)) fail('2nd vault claim did not trigger elder disapproval');
  // Now transplant the jarred kin MS eye
  ctx.EY_DIRECT = true;
  try { E('eyJarAct(0, "t")'); } finally { ctx.EY_DIRECT = false; }
  if (!E("hasKG('kg_eternal_mangekyo_sharingan')")) fail('jar -> transplant did not grant EMS');
  if (S.blind || S.strain !== 0) fail('jar EMS did not clear blindness/strain');
  if (!S.mk || S.mk.set !== 'sasuke' || S.mk.L.ab !== 'amaterasu' || S.mk.R.ab !== 'kagutsuchi') fail('8-set MS state corrupted after jar EMS');
  console.log('2B. Uchiha Clan Head EMS via Vault -> Jar -> Transplant + elder disapproval: OK');
}

// 3. Post-victory dōjutsu eye harvesting (MS, Byakugan, Rinnegan, Ketsuryūgan) + Leave + non-dōjutsu + no duplicate modal
{
  const cases = [
    { cid: 'char_itachi_uchiha', name: 'Itachi Uchiha', expectKg: 'kg_sharingan', expectMS: true, expectSet: 'itachi' },
    { cid: 'char_neji_hyuga', name: 'Neji Hyūga', expectKg: 'kg_byakugan', expectMS: false },
    { cid: 'char_nagato_uzumaki', name: 'Nagato', expectKg: 'kg_rinnegan', expectMS: false },
    { cid: null, name: 'Chinoike Rogue', kg: ['kg_ketsuryugan'], expectKg: 'kg_ketsuryugan', expectMS: false }
  ];
  for (const tc of cases) {
    const S = life('clan_nara', 'village_konoha');
    let harvestModals = 0;
    ctx.__hmCount = 0;
    ctx.SL_KS = 'kill'; ctx.SL_EY_HARVEST = 'take';
    E('window.__origQM = queueModal; queueModal = function(m){ if(m&&(m.tag==="Dōjutsu Harvest"||m.title==="👁️ Their eyes")) window.__hmCount++; return window.__origQM.call(this,m); };');
    try {
      const ch = tc.cid ? E("CHAR['" + tc.cid + "']") : null;
      const en = ch ? { name: ch.name, cid: ch.id, clan: ch.clan, lv: 50, tier: 'A', kg: (ch.kg || []).slice() } : { name: tc.name, lv: 50, tier: 'A', kg: tc.kg.slice() };
      const c = CB.newCombat({ kind: 'mission', rank: 'A', title: 'Test fight vs ' + en.name, enemy: en, lethal: true, spar: false });
      CB.finish(c, 'win');
      if (!c._eyHarvestOffered) fail(tc.name + ': harvest not offered');
      if (ctx.__hmCount !== 1) fail(tc.name + ': expected 1 harvest modal, got ' + ctx.__hmCount);
      if (!S.ey || !S.ey.jar || S.ey.jar.length !== 1) fail(tc.name + ': eye not jarred, jar=' + JSON.stringify(S.ey && S.ey.jar));
      const j = S.ey.jar[0];
      if (j.kg !== tc.expectKg) fail(tc.name + ': expected kg ' + tc.expectKg + ', got ' + j.kg);
      if (j.from !== tc.name) fail(tc.name + ': expected donor ' + tc.name + ', got ' + j.from);
      if (tc.expectMS && ((j.kgs || []).indexOf('kg_mangekyo_sharingan') < 0 || j.mkSet !== tc.expectSet)) {
        fail(tc.name + ': MS metadata not preserved: ' + JSON.stringify(j));
      }
    } finally {
      E('queueModal = window.__origQM;'); ctx.SL_KS = null; ctx.SL_EY_HARVEST = null;
    }
  }
  // Test "Leave them" choice harvests nothing
  {
    const S = life('clan_nara', 'village_konoha');
    ctx.SL_KS = 'spare'; ctx.SL_EY_HARVEST = 'leave';
    try {
      const ch = E("CHAR['char_neji_hyuga']");
      const en = { name: ch.name, cid: ch.id, clan: ch.clan, lv: 45, tier: 'A', kg: (ch.kg || []).slice() };
      const c = CB.newCombat({ kind: 'mission', rank: 'A', title: 'Leave test', enemy: en, lethal: false, spar: false });
      CB.finish(c, 'win');
      if (!c._eyHarvestOffered) fail('Leave test: harvest not offered');
      if (S.ey && S.ey.jar && S.ey.jar.length !== 0) fail('Leave test: jar should be empty');
    } finally {
      ctx.SL_KS = null; ctx.SL_EY_HARVEST = null;
    }
  }
  // Test non-dōjutsu enemy offers NO harvest
  {
    const S = life('clan_nara', 'village_konoha');
    ctx.SL_KS = 'spare'; ctx.SL_EY_HARVEST = 'take';
    try {
      const en = { name: 'Rogue Bandit', lv: 30, tier: 'C', kg: [] };
      const c = CB.newCombat({ kind: 'mission', rank: 'C', title: 'Bandit test', enemy: en, lethal: true, spar: false });
      CB.finish(c, 'win');
      if (c._eyHarvestOffered) fail('Non-dojutsu enemy should NOT offer harvest');
      if (S.ey && S.ey.jar && S.ey.jar.length !== 0) fail('Non-dojutsu enemy should not add jar');
    } finally {
      ctx.SL_KS = null; ctx.SL_EY_HARVEST = null;
    }
  }
  console.log('3. Post-victory harvest (MS, Byakugan, Rinnegan, Ketsuryūgan, Leave, non-dōjutsu, no duplicates): OK');
}

// 4. Friendly spar guard (c.spar = true NEVER offers eye harvesting)
{
  const S = life('clan_uchiha', 'village_konoha');
  ctx.SL_EY_HARVEST = 'take';
  try {
    for (const cid of ['char_itachi_uchiha', 'char_neji_hyuga', 'char_nagato_uzumaki']) {
      const ch = E("CHAR['" + cid + "']");
      const en = { name: ch.name, cid: ch.id, clan: ch.clan, lv: 40, tier: 'A', kg: (ch.kg || []).slice() };
      const c = CB.newCombat({ kind: 'spar', rank: 'A', title: 'Friendly spar with ' + ch.name, enemy: en, lethal: false, spar: true });
      CB.finish(c, 'win');
      if (c._eyHarvestOffered) fail('Spar with ' + ch.name + ' should NEVER offer eye harvest');
      if (S.ey && S.ey.jar && S.ey.jar.length !== 0) fail('Spar harvested eyes');
    }
  } finally {
    ctx.SL_EY_HARVEST = null;
  }
  console.log('4. Friendly spar guard (0 harvest prompts on spars): OK');
}

console.log('SMOKE-CLAN-EYES OK');
