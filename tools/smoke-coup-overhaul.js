// Targeted verification for v0.5.110 Coup Overhaul
const fs = require('fs'), path = require('path'), vm = require('vm');
const APP = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(APP, 'index.html'), 'utf8');
const sc = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
function mkEl() {
  return { innerHTML: '', textContent: '', value: '', style: {}, classList: { add() {}, remove() {}, toggle() {} },
    querySelectorAll() { return []; }, querySelector() { return null; }, getAttribute() { return null; }, insertAdjacentHTML() {} };
}
const els = {}, store = {};
const ctx = {
  console, Math, JSON, Date, setTimeout, clearTimeout, confirm: () => true,
  document: { getElementById: id => els[id] || (els[id] = mkEl()), querySelectorAll: () => [] },
  localStorage: { getItem: k => k in store ? store[k] : null, setItem: (k, v) => { store[k] = String(v); } }
};
ctx.window = ctx; ctx.SL_HEADLESS = true; ctx.SL_AUTO = true; ctx.SL_NO_NEWLIFE = true;
vm.createContext(ctx);
vm.runInContext(sc[0], ctx);
vm.runInContext(sc[1], ctx);

const G = ctx.ShinobiLife, C = G.clan, P4 = ctx.P4, KC = ctx.KH_COUP;
const fail = m => { console.error('SMOKE-COUP-OVERHAUL FAIL: ' + m); process.exit(1); };
const ok = m => console.log('  OK: ' + m);

if (!KC || !KC.resolve || !KC.sittingKage || !KC.buildEnemy) fail('window.KH_COUP not exposed');

// Collect all forbidden generic ENEMY_NAMES
const FORBIDDEN = [
  'Bandit thug','Stray dog-handler','Rogue apprentice','Rogue genin','Mercenary','Missing-nin runt',
  'Missing-nin chūnin','Veteran mercenary','Cult enforcer','Elite missing-nin','Assassin','Rebel jōnin',
  'S-rank criminal','Legendary renegade','Hunted war veteran'
];
function assertNotGeneric(name, label) {
  if (!name || typeof name !== 'string' || !name.trim()) fail(label + ' has empty name');
  for (const bad of FORBIDDEN) {
    if (name.toLowerCase().includes(bad.toLowerCase())) fail(label + ' used generic name: ' + name);
  }
}

// 1. Multi-village & multi-era roster audit
console.log('1. Multi-village & multi-era canon roster check');
const cases = [
  ['village_konoha', 'clan_uchiha', 15, 'Konoha Founding Y15'],
  ['village_konoha', 'clan_uchiha', 45, 'Konoha WW2 Y45'],
  ['village_konoha', 'clan_hyuga', 72, 'Konoha Naruto Y72'],
  ['village_suna', 'clan_sabaku', 40, 'Suna Y40'],
  ['village_suna', 'clan_sabaku', 76, 'Suna Y76'],
  ['village_kumo', 'clan_yotsuki', 20, 'Kumo Y20'],
  ['village_kumo', 'clan_yotsuki', 65, 'Kumo Y65'],
  ['village_kiri', 'clan_hozuki', 55, 'Kiri Y55'],
  ['village_kiri', 'clan_hozuki', 78, 'Kiri Y78'],
  ['village_iwa', 'clan_kamizuru', 45, 'Iwa Y45'],
  ['village_iwa', 'clan_kamizuru', 72, 'Iwa Y72'],
  ['village_ame', 'clan_uzumaki', 50, 'Ame Y50'],
  ['village_oto', 'clan_kaguya', 70, 'Oto Y70'],
  ['village_taki', 'clan_uzumaki', 65, 'Taki Y65']
];
for (const [v, clan, yr, tag] of cases) {
  G.newLife({ name: 'Tester', clan, village: v, sex: 'm', by: yr - 25 });
  const S = G.state(); S.age = 25; S.rank = 'jonin'; S.level = 60;
  P4.ensure(S);
  const r = KC.resolve(v, yr);
  const names = [r.guard.name, r.council.name, r.kage.name];
  names.forEach((n, i) => assertNotGeneric(n, tag + ' stage ' + (i + 1)));
  if (new Set(names).size !== 3) fail(tag + ' duplicate opponents across stages: ' + names.join(' | '));
  // Build combat enemies for all 3 stages and verify techs + stats
  [r.guard, r.council, r.kage].forEach((foe, idx) => {
    const en = KC.buildEnemy(foe, idx + 1, 0);
    assertNotGeneric(en.name, tag + ' enemy ' + (idx + 1));
    if (!en.techs || en.techs.length < 1) fail(tag + ' stage ' + (idx + 1) + ' has no techs');
    if (!isFinite(en.lv) || en.lv < 20) fail(tag + ' stage ' + (idx + 1) + ' invalid lv: ' + en.lv);
  });
  ok(tag + ' -> G: ' + r.guard.name + ' | C: ' + r.council.name + ' | K: ' + r.kage.label);
}

// 2. All-canon-dead fallback -> must use named canon clan heads (excluding player's clan), NEVER generic names
console.log('2. All-canon-dead fallback check (Konoha)');
G.newLife({ name: 'Survivor', clan: 'clan_uchiha', village: 'village_konoha', sex: 'm', by: 20 });
let S = G.state(); S.age = 25; S.rank = 'jonin'; S.level = 60; P4.ensure(S);
S.pol.seat = null;
S.killed = {};
ctx.SHINOBI_DATA.chars.forEach(c => { S.killed[c.id] = 40; });
KC.ROSTER.forEach(r => { S.killed[r[0]] = 40; });
const fb = KC.resolve('village_konoha', 45);
[fb.guard, fb.council, fb.kage].forEach((f, i) => {
  assertNotGeneric(f.name, 'Fallback stage ' + (i + 1));
  if (!/Clan Head|Elder/i.test(f.name)) fail('Expected named canon clan head fallback, got: ' + f.name);
  if (f.clan === 'clan_uchiha') fail('Fallback picked player own clan: ' + f.name);
});
ok('All-canon-dead fallback -> G: ' + fb.guard.name + ' | C: ' + fb.council.name + ' | K: ' + fb.kage.label);

// 3. Dynamically generated sitting Kage ("Hina Uzumaki") check
console.log('3. Dynamically generated sitting Kage check (Hina Uzumaki)');
G.newLife({ name: 'Rebel', clan: 'clan_uchiha', village: 'village_konoha', sex: 'm', by: 40 });
S = G.state(); S.age = 30; S.rank = 'jonin'; S.level = 70; P4.ensure(S);
S.pol.seat = { id: 'gen_hina', n: 'Hina Uzumaki', t: 'Fifth Hokage', since: 65, c: 0, player: 0, w: 1 };
const genR = KC.resolve('village_konoha', 70);
if (genR.kage.name !== 'Hina Uzumaki') fail('Expected Hina Uzumaki as sitting Kage, got: ' + genR.kage.name);
if (!genR.kage.label.includes('Fifth Hokage') || !genR.kage.label.includes('Hina Uzumaki')) fail('Bad generated Kage label: ' + genR.kage.label);
const genEn = KC.buildEnemy(genR.kage, 3, 0);
if (!genEn.name.includes('Hina Uzumaki')) fail('Stage 3 enemy name missing Hina Uzumaki: ' + genEn.name);
ok('Generated Kage resolved -> ' + genR.kage.label + ' (enemy: ' + genEn.name + ', lv ' + genEn.lv + ')');

// 4. End-to-end Coup Victory (strong Lv 99 player)
console.log('4. End-to-end Coup Victory check');
let crowned = false;
for (let attempt = 0; attempt < 60 && !crowned; attempt++) {
  G.newLife({ name: 'Usurper', clan: 'clan_uchiha', village: 'village_konoha', sex: 'm', by: 20 });
  S = G.state(); S.age = 30; S.rank = 'jonin'; S.level = 99;
  Object.keys(S.stats).forEach(k => { S.stats[k] = 99; });
  S.clanStanding = 90; S.villageStanding = 60; S.rep = 120;
  P4.ensure(S); P4.givePost('clan_head');
  G.mt.ensure(); Object.keys(S.mast).forEach(k => S.mast[k].lv = 5);
  for (let k = 0; k < 3; k++) G.clanNodes(S.clan).forEach(n => { if (G.nodeVisible(n) && !G.nodeBlock(n)) G.learn(n.id); });
  G.clanNodes(S.clan).forEach(n => { if ('DCBA'.includes(n.rank) && n.type === 'technique') S.learned[n.id] = 1; }); // level 99 and nothing but twelve jutsu isn't maxed
  const c = C.ensure(); c.power = 95; c.ap = 3; c.coupY = 0;
  C.act('coup');
  if (S.alive && S.rank === 'kage') crowned = true;
}
if (!crowned) fail('Lv 99 maxed player could not win 3-stage coup in 60 attempts');
if (!S.pol || !S.pol.seat || !S.pol.seat.player) fail('S.pol.seat.player not set after coup victory');
if (isNaN(S.villageStanding) || isNaN(S.rep)) fail('NaN in standing/rep after coup victory');
const winLog = (S.log || []).map(x => x.t || x).join('\n');
if (!winLog.includes('The coup succeeds!')) fail('Missing victory aftermath log');
if (!winLog.includes('Political fallout:')) fail('Missing political fallout log');
ok('Coup Victory crowned player as Kage (standing=' + S.villageStanding + ', rep=' + S.rep + ', seat=' + S.pol.seat.n + ')');

// 5. End-to-end Coup Defeat (weak Lv 18 player)
console.log('5. End-to-end Coup Defeat check');
let foughtDefeat = false, c2 = null;
for (let attempt = 0; attempt < 15 && !foughtDefeat; attempt++) {
  G.newLife({ name: 'Weakling', clan: 'clan_nara', village: 'village_konoha', sex: 'f', by: 20 });
  S = G.state(); S.age = 25; S.rank = 'chunin'; S.level = 18;
  Object.keys(S.stats).forEach(k => { S.stats[k] = 20; });
  S.clanStanding = 70; S.villageStanding = 50; S.rep = 30;
  P4.ensure(S); P4.givePost('clan_head');
  c2 = C.ensure(); c2.power = 75; c2.ap = 3; c2.coupY = 0;
  C.act('coup');
  const lg = (S.log || []).map(x => x.t || x).join('\n');
  if (lg.includes('The coup fails')) foughtDefeat = true;
}
if (!foughtDefeat) fail('Could not trigger coup defeat fight in 15 attempts');
if (S.rank === 'kage') fail('Lv 18 weakling should not win S-rank 3-stage coup');
if (C.isHead()) fail('Defeated player kept clan_head post');
if (S.villageStanding !== 5) fail('Expected villageStanding=5 on defeat, got ' + S.villageStanding);
if (isNaN(c2.power) || isNaN(S.clanStanding)) fail('NaN after coup defeat');
const loseLog = (S.log || []).map(x => x.t || x).join('\n');
if (!loseLog.includes('The coup fails')) fail('Missing coup failure log');
ok('Coup Defeat cleanly stripped headship, set standing=5, logged failure (alive=' + S.alive + ')');

console.log('\nSMOKE-COUP-OVERHAUL OK');
