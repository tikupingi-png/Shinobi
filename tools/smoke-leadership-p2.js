// Real Village Leadership — Phase 2 smoke test: ANBU Recruitment & Noble Clan Prodigy Negotiations
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const APP = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(APP, 'index.html'), 'utf8');
const sc = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);

function mkEl() {
  return {
    innerHTML: '', textContent: '', value: '', style: {},
    classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
    querySelectorAll() { return []; }, querySelector() { return null; },
    getAttribute() { return null; }, insertAdjacentHTML() {}, appendChild() {}, removeChild() {}
  };
}
const els = {}, store = {};
const modals = [];
const ctx = {
  console, Math, JSON, Date, setTimeout, clearTimeout,
  confirm: () => true,
  document: {
    getElementById: id => els[id] || (els[id] = mkEl()),
    querySelectorAll: () => [],
    addEventListener() {},
    removeEventListener() {},
    createElement: () => mkEl(),
    head: mkEl(),
    body: mkEl()
  },
  localStorage: { getItem: k => k in store ? store[k] : null, setItem: (k, v) => { store[k] = String(v); } }
};
ctx.window = ctx;
ctx.SL_HEADLESS = true;
ctx.SL_AUTO = true;
ctx.SL_NO_NEWLIFE = true;
vm.createContext(ctx);
vm.runInContext(sc[0], ctx);
vm.runInContext(sc[1], ctx);

const G = ctx.ShinobiLife;
const VR = ctx.VLEAD_RECRUIT;
const P4 = ctx.P4;
let passed = 0;

function assert(cond, msg) {
  if (!cond) {
    console.error('SMOKE-LEADERSHIP-P2 FAIL: ' + msg);
    process.exit(1);
  }
  passed++;
}

function startLife(opts) {
  const targetYear = opts.year || 58;
  const age = opts.age || 28;
  G.newLife({
    name: opts.name || 'LeaderTest',
    clan: opts.clan || 'clanless',
    village: opts.village || 'village_konoha',
    sex: 'm',
    by: targetYear - age
  });
  const S = G.state();
  S.age = age;
  S.rank = opts.rank || 'kage';
  S.level = opts.level || 45;
  S.health = 100;
  S.ryo = opts.ryo != null ? opts.ryo : 50000;
  S.rep = opts.rep != null ? opts.rep : 60;
  S.villageStanding = opts.standing != null ? opts.standing : 70;
  S.posts = opts.posts ? opts.posts.slice() : (S.rank === 'kage' ? ['kage'] : []);
  S.anbu = opts.anbu || null;
  if (P4 && P4.ensure) P4.ensure(S);
  VR.renderHTML(S); // lazily initializes cvTr via getTreasury if present
  if (S.cv && S.cv.tr) {
    S.cv.tr.g = opts.treasury != null ? opts.treasury : 25000;
  }
  return S;
}

// 1. Exports
assert(VR && typeof VR.recruit === 'function' && typeof VR.resolveNegotiation === 'function', 'window.VLEAD_RECRUIT exposed');
assert(G.vleadRecruit === VR, 'ShinobiLife.vleadRecruit attached');

// 2. Role Gating
{
  const sGenin = startLife({ rank: 'genin', posts: [], anbu: null });
  assert(!VR.canRecruit(sGenin).ok, 'Genin blocked from ANBU recruitment');
  assert(VR.recruit('any', { state: sGenin }).why === 'not_authorized', 'Genin recruit call rejected');

  const sChunin = startLife({ rank: 'chunin', posts: [], anbu: null });
  assert(!VR.canRecruit(sChunin).ok, 'Chunin blocked from ANBU recruitment');

  const sJonin = startLife({ rank: 'jonin', posts: [], anbu: { rank: 2, codename: 'Taka', mask: 'hawk', missions: 9 } });
  assert(!VR.canRecruit(sJonin).ok, 'Non-commander ANBU Jonin blocked');

  const sRogue = startLife({ rank: 'kage', village: 'village_none', posts: ['kage'] });
  assert(!VR.canRecruit(sRogue).ok, 'Rogue (village_none) blocked');

  const sDead = startLife({ rank: 'kage', posts: ['kage'] });
  sDead.alive = false;
  assert(!VR.canRecruit(sDead).ok, 'Dead Kage blocked');

  const sCmdr = startLife({ rank: 'jonin', posts: ['anbu_cmdr'], anbu: { rank: 3, codename: 'Karasu', mask: 'crow', missions: 15 } });
  const gCmdr = VR.canRecruit(sCmdr);
  assert(gCmdr.ok && gCmdr.isAnbuCmdr && !gCmdr.isKage, 'ANBU Commander allowed (non-Kage)');

  const sKage = startLife({ rank: 'kage', posts: ['kage'] });
  const gKage = VR.canRecruit(sKage);
  assert(gKage.ok && gKage.isKage, 'Kage allowed');
}

// 3. Standard Village Ninja Recruitment + S.npcs mirroring + Duplicate Guard
{
  const S = startLife({ rank: 'kage', posts: ['kage'], year: 58 });
  S.npcs = [
    { id: 'npc_std_1', name: 'Kenji Mori', age: 22, rank: 'chunin', clan: 'clanless', village: 'village_konoha', lv: 20, alive: true }
  ];
  const cands = VR.listCandidates(S);
  assert(cands.length >= 3, 'Candidate pool populated');
  const std = cands.find(c => c.id === 'npc_std_1') || cands.find(c => !c.prodigy);
  assert(!!std, 'Standard village candidate present');

  const res1 = VR.recruit(std.id, { silent: true });
  assert(res1.ok && res1.status === 'recruited', 'Standard candidate recruited directly');
  assert(S.vlead.recruit.roster.length === 1, 'Roster updated to 1');
  assert(S.vlead.recruit.readiness >= 3, 'ANBU readiness increased');
  if (std.id === 'npc_std_1') {
    assert(S.npcs[0].anbu === true, 'S.npcs entry mirrored with anbu=true');
  }

  // Duplicate recruit blocked
  const dup = VR.recruit(std.id, { silent: true, candidate: std });
  assert(!dup.ok && dup.why === 'already_recruited', 'Duplicate recruit prevented');
}

// 4. Noble Clan Prodigy Refusal + Living Clan Head (No Dead Resurrection!)
{
  const S = startLife({ rank: 'kage', posts: ['kage'], year: 58 });
  const cands = VR.listCandidates(S);
  const prog = cands.find(c => c.noble && c.prodigy);
  assert(!!prog, 'At least one noble clan young prodigy surfaced');
  assert(prog.age <= 17 && VR.isNobleClan(prog.clan), 'Prodigy metadata accurate');

  // Force low trust to ensure refusal
  VR.setClanTrust(prog.clan, 48, S);
  const ref = VR.recruit(prog.id, { silent: true });
  assert(!ref.ok && ref.status === 'refused', 'Noble prodigy draft triggers clan head refusal');
  assert(S.vlead.recruit.pending && S.vlead.recruit.pending.id === ref.negotiation.id, 'Pending negotiation stored');
  assert(ref.head && ref.head.name && ref.head.title, 'Refusal cites living clan head or elder');

  // Verify dead-leader guard: kill every canon character of that clan and ensure getClanHead falls back cleanly
  S.killed = S.killed || {};
  const D = ctx.SHINOBI_DATA || ctx.D;
  if (D && Array.isArray(D.chars)) {
    D.chars.filter(c => c.clan === prog.clan).forEach(c => { S.killed[c.id] = 50; });
  }
  const fallbackHead = VR.getClanHead(prog.clan, S);
  assert(fallbackHead && fallbackHead.name && !S.killed[fallbackHead.id], 'Dead canon clan head never resurrected; living elder fallback used');
}

// 5. All 4 Negotiation Outcomes
// 5a. Concessions: Stipends (including insufficient funds check), Prestige, Council Influence
{
  // Stipend insufficient funds then success
  const S = startLife({ rank: 'kage', posts: ['kage'], year: 58, treasury: 500, ryo: 500 });
  const prog = VR.listCandidates(S).find(c => c.noble && c.prodigy);
  VR.setClanTrust(prog.clan, 45, S);
  const ref = VR.recruit(prog.id, { silent: true });
  assert(ref.status === 'refused', 'Refusal opened for stipend test');

  const poor = VR.resolveNegotiation(ref.negotiation.id, 'concession', { kind: 'stipend' });
  assert(!poor.ok && poor.why === 'insufficient_funds', 'Stipend blocked when funds < 4000');

  if (S.cv && S.cv.tr) S.cv.tr.g = 12000; else S.ryo = 12000;
  const stRes = VR.resolveNegotiation(ref.negotiation.id, 'concession', { kind: 'stipend' });
  assert(stRes.ok && stRes.outcome === 'concession_stipend', 'Stipend concession succeeded');
  assert((S.cv && S.cv.tr ? S.cv.tr.g : S.ryo) === 8000, '4,000 ryo deducted from village treasury');
  assert(VR.getClanTrust(prog.clan, S) === 53, 'Clan trust increased by +8 (45 -> 53)');
  assert(S.vlead.recruit.concessions.length === 1 && S.vlead.recruit.concessions[0].kind === 'stipend', 'Stipend concession recorded');
  assert(S.vlead.recruit.roster.some(a => a.id === prog.id), 'Prodigy inducted via stipend');

  // Prestige concession
  const prog2 = VR.listCandidates(S).find(c => c.noble && c.prodigy);
  assert(!!prog2, 'Second noble prodigy available for prestige test');
  VR.setClanTrust(prog2.clan, 50, S);
  const standingBefore = S.villageStanding;
  const ref2 = VR.recruit(prog2.id, { silent: true });
  assert(ref2.status === 'refused', 'Refusal opened for prestige test');
  const prRes = VR.resolveNegotiation(ref2.negotiation.id, 'concession', { kind: 'prestige' });
  assert(prRes.ok && prRes.outcome === 'concession_prestige', 'Prestige concession succeeded');
  assert(VR.getClanTrust(prog2.clan, S) === 60, 'Clan trust increased by +10 (50 -> 60)');
  assert(S.villageStanding === standingBefore - 3, 'Village standing reduced by 3 for prestige concession');

  // Council Influence concession
  const S3 = startLife({ rank: 'kage', posts: ['kage'], year: 59 });
  const prog3 = VR.listCandidates(S3).find(c => c.noble && c.prodigy);
  VR.setClanTrust(prog3.clan, 40, S3);
  const ref3 = VR.recruit(prog3.id, { silent: true });
  const coRes = VR.resolveNegotiation(ref3.negotiation.id, 'concession', { kind: 'council' });
  assert(coRes.ok && coRes.outcome === 'concession_council', 'Council influence concession succeeded');
  assert(VR.getClanTrust(prog3.clan, S3) === 54, 'Clan trust increased by +14 (40 -> 54)');
  assert(S3.vlead.recruit.concessions.some(x => x.kind === 'council'), 'Council concession recorded');
}

// 5b. Appeal to Clan Loyalty & Reputation (Success + Failure)
{
  // High rep/standing/trust -> success
  const S = startLife({ rank: 'kage', posts: ['kage'], year: 58, rep: 90, standing: 85 });
  const prog = VR.listCandidates(S).find(c => c.noble && c.prodigy);
  VR.setClanTrust(prog.clan, 60, S);
  const ref = VR.recruit(prog.id, { silent: true });
  assert(ref.status === 'refused', 'Refusal opened for appeal success test');
  const appOk = VR.resolveNegotiation(ref.negotiation.id, 'appeal');
  assert(appOk.ok && appOk.outcome === 'appeal_success', 'High-rep appeal succeeded');
  assert(VR.getClanTrust(prog.clan, S) === 65, 'Clan trust increased by +5 on successful appeal');
  assert(S.vlead.recruit.roster.some(a => a.id === prog.id), 'Prodigy inducted on appeal success');

  // Low rep/standing/trust -> failure
  const S2 = startLife({ rank: 'kage', posts: ['kage'], year: 58, rep: 5, standing: 25 });
  const prog2 = VR.listCandidates(S2).find(c => c.noble && c.prodigy);
  VR.setClanTrust(prog2.clan, 30, S2);
  const ref2 = VR.recruit(prog2.id, { silent: true });
  assert(ref2.status === 'refused', 'Refusal opened for appeal failure test');
  const appFail = VR.resolveNegotiation(ref2.negotiation.id, 'appeal');
  assert(appFail.ok && appFail.outcome === 'appeal_failed', 'Low-rep appeal failed cleanly');
  assert(VR.getClanTrust(prog2.clan, S2) === 26, 'Clan trust dipped by -4 on failed appeal (30 -> 26)');
  assert(!S2.vlead.recruit.roster.some(a => a.id === prog2.id), 'Prodigy NOT drafted on failed appeal');
  assert(S2.vlead.recruit.cooldowns[prog2.id] > 58, 'Cooldown recorded after failed appeal');
}

// 5c. Back Down Cleanly
{
  const S = startLife({ rank: 'kage', posts: ['kage'], year: 58 });
  const prog = VR.listCandidates(S).find(c => c.noble && c.prodigy);
  VR.setClanTrust(prog.clan, 42, S);
  const ref = VR.recruit(prog.id, { silent: true });
  assert(ref.status === 'refused', 'Refusal opened for backdown test');
  const bd = VR.resolveNegotiation(ref.negotiation.id, 'backdown');
  assert(bd.ok && bd.outcome === 'backed_down', 'Back down succeeded');
  assert(VR.getClanTrust(prog.clan, S) === 46, 'Clan trust improved by +4 (42 -> 46)');
  assert(!S.vlead.recruit.roster.some(a => a.id === prog.id), 'Prodigy remained with clan');
  assert(S.vlead.recruit.cooldowns[prog.id] === 60, '2-year cooldown recorded');
  assert(S.vlead.recruit.pending === null, 'Pending negotiation cleared');
}

// 5d. Force Draft via Kage Authority (Blocked for ANBU Commander; Succeeds for Kage with steep trust penalty)
{
  // ANBU Commander (non-Kage) blocked from forcing
  const sCmdr = startLife({ rank: 'jonin', posts: ['anbu_cmdr'], anbu: { rank: 3, codename: 'Karasu', mask: 'crow', missions: 15 }, year: 58 });
  const progC = VR.listCandidates(sCmdr).find(c => c.noble && c.prodigy);
  VR.setClanTrust(progC.clan, 45, sCmdr);
  const refC = VR.recruit(progC.id, { silent: true });
  assert(refC.status === 'refused', 'ANBU Commander receives refusal on noble prodigy');
  const fBlocked = VR.resolveNegotiation(refC.negotiation.id, 'force');
  assert(!fBlocked.ok && fBlocked.why === 'kage_only', 'Non-Kage ANBU Commander blocked from force draft');
  assert(sCmdr.vlead.recruit.pending !== null, 'Pending negotiation stays open after blocked force');
  assert(VR.getClanTrust(progC.clan, sCmdr) === 45, 'Clan trust unchanged after blocked force');

  // Kage succeeds with steep trust penalty
  const sKage = startLife({ rank: 'kage', posts: ['kage'], year: 58, standing: 70 });
  const progK = VR.listCandidates(sKage).find(c => c.noble && c.prodigy);
  VR.setClanTrust(progK.clan, 55, sKage);
  const refK = VR.recruit(progK.id, { silent: true });
  const fOk = VR.resolveNegotiation(refK.negotiation.id, 'force');
  assert(fOk.ok && fOk.outcome === 'forced_draft', 'Kage forced draft succeeded');
  assert(VR.getClanTrust(progK.clan, sKage) === 30, 'Steep clan trust penalty -25 applied (55 -> 30)');
  assert(sKage.villageStanding === 65, 'Village standing penalty -5 applied (70 -> 65)');
  assert(sKage.vlead.recruit.roster.some(a => a.id === progK.id && a.method === 'forced_draft'), 'Prodigy inducted via forced_draft');

  // 6. Full JSON Save/Reload Round-Trip Persistence
  const serialized = JSON.stringify(sKage);
  const reloaded = JSON.parse(serialized);
  assert(VR.getClanTrust(progK.clan, reloaded) === 30, 'Clan trust persisted across JSON save/reload');
  assert(reloaded.vlead.recruit.roster.length === 1 && reloaded.vlead.recruit.roster[0].id === progK.id, 'Roster persisted across JSON save/reload');
  assert(reloaded.vlead.recruit.history.length >= 1, 'History persisted across JSON save/reload');
}

// 7. Legacy Save Compatibility (no S.vlead) + UI Render & Action Dispatch
{
  const S = startLife({ rank: 'kage', posts: ['kage'], year: 58 });
  delete S.vlead;
  const htmlOut = VR.renderHTML(S);
  assert(typeof htmlOut === 'string' && htmlOut.includes('ANBU Recruitment') && htmlOut.includes('data-vlead-act="recruit"'), 'renderHTML works cleanly on legacy save without S.vlead');
  assert(S.vlead && S.vlead.recruit && S.vlead.clanTrust, 'S.vlead lazily initialized on legacy save');

  // Unified Leadership hub embeds ANBU Recruitment on its ANBU tab for Kage
  if (S.vlead) { S.vlead.ui = S.vlead.ui || {}; S.vlead.ui.sec = 'anbu'; }
  const p4Html = P4.screenHTML();
  assert(typeof p4Html === 'string' && p4Html.includes('vlead-recruit-hub'), 'P4.screenHTML embeds VLEAD_RECRUIT hub for Kage');

  // handleAction dispatch
  const prog = VR.listCandidates(S).find(c => c.noble && c.prodigy);
  VR.setClanTrust(prog.clan, 40, S);
  const actRef = VR.handleAction('recruit', prog.id, { silent: true });
  assert(!actRef.ok && actRef.status === 'refused', 'handleAction("recruit") triggers refusal cleanly');
  const htmlPend = VR.renderHTML(S);
  assert(htmlPend.includes('Pending Clan Negotiation') && htmlPend.includes('data-vlead-act="open_neg"'), 'renderHTML displays pending negotiation card');
  const actBack = VR.handleAction('backdown', actRef.negotiation.id);
  assert(actBack.ok && actBack.outcome === 'backed_down', 'handleAction("backdown") resolves cleanly');
}


// 7b. All 5 Great Villages Noble-Clan Prodigy Negotiations (Konoha, Suna, Kiri, Kumo/Yotsuki, Iwa/Kamizuru)
{
  const villages = [
    { id: 'village_konoha', expectedNoble: null },
    { id: 'village_suna', expectedNoble: 'clan_sabaku' },
    { id: 'village_kiri', expectedNoble: null },
    { id: 'village_kumo', expectedNoble: 'clan_yotsuki' },
    { id: 'village_iwa', expectedNoble: 'clan_kamizuru' }
  ];
  for (const v of villages) {
    const sv = startLife({ rank: 'kage', posts: ['kage'], village: v.id, year: 58, treasury: 20000 });
    const cands = VR.listCandidates(sv);
    const prog = cands.find(c => c.noble && c.prodigy && (!v.expectedNoble || c.clan === v.expectedNoble));
    assert(!!prog, v.id + ': noble clan young prodigy surfaced' + (v.expectedNoble ? ' (' + v.expectedNoble + ')' : ''));
    VR.setClanTrust(prog.clan, 45, sv);
    const ref = VR.recruit(prog.id, { silent: true, state: sv });
    assert(!ref.ok && ref.status === 'refused', v.id + ': noble prodigy triggers clan head refusal');
    assert(ref.head && ref.head.name && ref.head.title, v.id + ': living clan head / elder named');
    const resolved = VR.resolveNegotiation(ref.negotiation.id, 'concession', { kind: 'stipend', state: sv });
    assert(resolved.ok && resolved.outcome === 'concession_stipend', v.id + ': clan negotiation resolved cleanly');
    assert(VR.getClanTrust(prog.clan, sv) === 53, v.id + ': clan trust persisted (+8)');
    assert(sv.vlead.recruit.roster.some(a => a.id === prog.id), v.id + ': prodigy inducted into ANBU');
  }
}

// 8. Canon Era Guard
{
  const modSrc = fs.readFileSync(path.join(APP, 'src', 'anbu-recruit.js'), 'utf8');
  const testSrc = fs.readFileSync(__filename, 'utf8');
  const forbidden = /\b(boruto|kawaki|sarada|mitsuki|kara|isshiki|jigen|baryon|eida|daemon|momoshiki|kinshiki|shibai|funato)\b/i;
  assert(!forbidden.test(modSrc), 'Canon era only in src/anbu-recruit.js');
  // Check testSrc excluding the regex line itself
  const testClean = testSrc.replace(/const forbidden = .*?;/, '');
  assert(!forbidden.test(testClean), 'Canon era only in tools/smoke-leadership-p2.js');
}

console.log('SMOKE-LEADERSHIP-P2 PASS: ' + passed + '/' + passed + ' checks green');
