// Dedicated smoke test for v0.5.172 Academy & Early Graduation Fix + Expansion
// Tests Shizumi Uzumaki (Year 52, early grad at 6, age 8, Lv 14, Genin), duplicate-grad protection,
// age-6 reset protection, independent classmate early graduation & promotions, alumni system, and save auto-repair.
const fs = require('fs'), path = require('path'), vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);

function mkEl() {
  return {
    innerHTML: '', textContent: '', value: '', style: {}, scrollTop: 0, scrollHeight: 0,
    classList: { add() {}, remove() {}, toggle() {} },
    querySelectorAll() { return []; },
    querySelector() { return null; },
    getAttribute() { return null; },
    set onclick(f) {}, set onchange(f) {}
  };
}
const els = {}, store = {};
const ctx = {
  console, Math, JSON, Date, setTimeout, clearTimeout,
  confirm: () => true,
  document: {
    getElementById: id => els[id] || (els[id] = mkEl()),
    querySelectorAll: () => [],
    querySelector: () => null,
    addEventListener() {}
  },
  localStorage: {
    getItem: k => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); }
  }
};
ctx.window = ctx;
ctx.SL_HEADLESS = true;
ctx.SL_AUTO = true;
ctx.SL_NO_NEWLIFE = true;
vm.createContext(ctx);
vm.runInContext(scripts[0], ctx);
vm.runInContext(scripts[1], ctx);

const G = ctx.ShinobiLife;
const A = ctx.Academy;
const E = ctx.EarlyLife;
const assert = (cond, msg) => { if (!cond) throw new Error('ACAD-GRAD FAIL: ' + msg); };

assert(A && typeof A.graduate === 'function', 'Academy API loaded');
assert(typeof A.repair === 'function', 'Academy.repair loaded');
assert(typeof A.isGraduated === 'function', 'Academy.isGraduated loaded');
assert(typeof A.chuninMinAge === 'function', 'Academy.chuninMinAge loaded');

// ---------------------------------------------------------------------------
// 1. Shizumi Uzumaki scenario: Year 52, early graduation at age 6 -> age 8, Lv 14, Genin
// ---------------------------------------------------------------------------
G.newLife({ name: 'Shizumi', clan: 'clan_uzumaki', village: 'village_konoha', by: 52, sex: 'f' });
let S = G.state();
assert(S.by === 52, 'Shizumi born Year 52');

while (S.age < 6) { S.health = 100; S.alive = true; G.ageUp(); }
assert(S.age === 6, 'Shizumi reached age 6');
// In Year 58 (Third Shinobi World War), SL_AUTO may auto-accept the wartime early graduation offer at age 6!
if (S.rank === 'student') {
  const gradOk = A.graduate({ reason: 'war', warEarly: true, why: 'With the Third Shinobi World War raging, the Academy graduates you early at age 6.' });
  assert(gradOk === true, 'Early graduation at age 6 succeeded');
} else {
  assert(S.rank === 'genin' && S.early && S.early.gradAge === 6 && S.early.earlyGrad === true, 'Auto wartime early graduation at age 6 recorded cleanly');
}
assert(S.rank === 'genin', 'Rank is genin after early graduation');
assert(A.isGraduated(S) === true, 'isGraduated is true');
assert(A.isEarlyGrad(S) === true, 'isEarlyGrad is true');
assert(S.early.gradAge === 6, 'gradAge recorded as 6');
assert(S.early.gradYear === 58, 'gradYear recorded as 58');
assert(!!S.team && !!S.team.sensei, 'Genin team created on early graduation');

// Duplicate graduation must be blocked
assert(A.graduate({ reason: 'exam', why: 'Duplicate' }) === false, 'Duplicate Academy.graduate blocked');
assert(E.acadExam(false) === false, 'Duplicate earlyAcademyExam blocked');
if (ctx.SLWars && ctx.SLWars.graduate) {
  assert(ctx.SLWars.graduate({ n: 'Third Shinobi World War' }) === false, 'Duplicate SLWars.graduate blocked');
}
assert(S.early.gradAge === 6, 'gradAge unchanged after duplicate attempts');

// Age Shizumi to age 8 and set Level 14 (matching Tiku's exact test character)
while (S.age < 8) { S.health = 100; S.alive = true; G.ageUp(); }
S.alive = true; S.health = 100;
S.level = Math.max(S.level, 14);
assert(S.age === 8 && S.level >= 14 && S.rank === 'genin', 'Shizumi is age 8, Lv 14+, Genin');

// Verify NO student treatment & all Genin systems unlocked
const cardHtml = A.card();
assert(cardHtml.includes('data-academy-card="alumni"'), 'Academy card is in alumni mode, not active student mode');
assert(cardHtml.includes('Academy Alumni'), 'Shows Academy Alumni title');
assert(cardHtml.includes('Graduated age 6'), 'Shows Graduated age 6');
assert(cardHtml.includes('Early graduate'), 'Shows Early graduate badge');
assert(!cardHtml.includes('Academy · Year'), 'Does NOT show active Academy Year header');
assert(!cardHtml.includes('data-ac-kind="study"'), 'Does NOT show student Study button');

// Chūnin Exam must be unlocked at age 8, Lv 14 for early graduate
assert(A.chuninMinAge(S) <= 8, 'chuninMinAge allows age 8 early graduate (got ' + A.chuninMinAge(S) + ')');
// Verify Clan life, Missions, Library, and Squad are unlocked for age-8 Genin
const libD = G.lib.tier('D');
const libC = G.lib.tier('C');
assert(libD.ok === true, 'D-rank library unlocked for age-8 Genin');
assert(libC.ok === true, 'C-rank library unlocked for age-8 Genin');
if (ctx.Squad && ctx.Squad.getUnit) {
  const unit = ctx.Squad.getUnit();
  assert(unit && unit.members && unit.members.length >= 2, 'Squad unit available for age-8 Genin');
}

// Count graduation log lines before aging through 9..16
const gradLogsBefore = S.log.filter(l => /You are now Genin/.test(l.t)).length;
assert(gradLogsBefore === 1, 'Exactly 1 Genin graduation log at age 8, got ' + gradLogsBefore);

// Age through 12 -> 16 -> 22 and confirm: no rank reset, no duplicate graduation, classmates graduate early & get promoted
while (S.age < 22) { S.health = 100; S.alive = true; G.ageUp(); }
S.alive = true; S.health = 100;
assert(S.rank !== 'student' && S.rank !== 'child', 'Rank never reset to student/child while aging to 22 (rank=' + S.rank + ')');
const gradLogsAfter = S.log.filter(l => /You are now Genin/.test(l.t)).length;
assert(gradLogsAfter === 1, 'No duplicate Genin graduation occurred through age 22 (got ' + gradLogsAfter + ')');
assert(S.early.gradAge === 6, 'gradAge still 6 at age 22');

// Verify classmates: early graduates + promotions + alumni preserved
const school = A.school();
assert(school && school.rows.length === 12, '12 classmates preserved in alumni');
const earlyPeers = school.rows.filter(p => p.earlyGrad && p.gradAge != null && p.gradAge < 8);
const promotedPeers = school.rows.filter(p => p.promotions && p.promotions.length >= 2);
assert(earlyPeers.length >= 1, 'At least 1 talented classmate graduated early independently (got ' + earlyPeers.length + ')');
assert(promotedPeers.length >= 1, 'At least 1 classmate earned subsequent promotions after graduation (got ' + promotedPeers.length + ')');
assert(school.rows.every(p => p.gradAge != null || !ctx.canonAlive || p.rank !== 'student'), 'Classmates tracked with gradAge/rank');

// Promote Shizumi to Jōnin and verify Alumni card is STILL preserved!
G.promote('jonin', 'Test promotion');
const joninCard = A.card();
assert(joninCard.includes('Academy Alumni') && joninCard.includes('Graduated age 6'), 'Alumni card preserved even at Jōnin rank');

// ---------------------------------------------------------------------------
// 2. Save Auto-Repair Tests (no new life required)
// ---------------------------------------------------------------------------
// 2a: Existing Shizumi Uzumaki save (Year 52, age 8, Lv 14, Genin) missing new early-grad/school/team fields
G.newLife({ name: 'Shizumi', clan: 'clan_uzumaki', village: 'village_konoha', by: 52, sex: 'f' });
let S2 = G.state();
S2.age = 8;
S2.level = 14;
S2.rank = 'genin';
S2.war = { early: 1 };
S2.log.push({ a: 6, t: '🎖️ With the Third Shinobi World War raging, the Academy graduates you early at age 6. You are now Genin!', c: 'good' });
delete S2.early;
delete S2.team;

G.fixTimeline(S2);
assert(S2.rank === 'genin', 'Repair 2a keeps rank genin');
assert(S2.early && S2.early.graduated === true, 'Repair 2a sets early.graduated=true');
assert(S2.early.gradAge === 6, 'Repair 2a infers gradAge=6 from log (got ' + (S2.early && S2.early.gradAge) + ')');
assert(S2.early.earlyGrad === true, 'Repair 2a sets earlyGrad=true');
assert(S2.early.school && S2.early.school.alumni === true && S2.early.school.rows.length === 12, 'Repair 2a populates 12-classmate alumni school');
assert(!!S2.team && !!S2.team.sensei, 'Repair 2a restores missing Genin team silently');
assert(A.chuninMinAge(S2) === 6, 'Repair 2a unlocks Chūnin Exam for age-8 early graduate');

// 2b: Corrupted save whose rank was accidentally reset to 'student' at age 8 despite prior graduation
S2.rank = 'student';
A.repair(S2);
assert(S2.rank === 'genin', 'Repair 2b restores accidentally reset student rank back to genin');

// 2c: Age-6 reset protection (if rank is already genin at age 5, aging to 6 must NOT reset rank to student)
G.newLife({ name: 'Prodigy', clan: 'clan_uzumaki', village: 'village_konoha', by: 52, sex: 'f' });
let S3 = G.state();
while (S3.age < 5 && S3.alive) G.ageUp();
S3.rank = 'genin';
S3.early = S3.early || { cls: [] };
S3.early.graduated = true;
S3.early.gradAge = 5;
S3.early.earlyGrad = true;
G.ageUp();
assert(S3.age === 6 && S3.rank === 'genin', 'Age-6 ageUp does NOT reset already-graduated Genin to student (got ' + S3.rank + ')');

console.log('SMOKE-ACADEMY-GRAD PASS', JSON.stringify({
  shizumiGradAge: S.early.gradAge,
  earlyClassmates: earlyPeers.length,
  promotedClassmates: promotedPeers.length,
  repairedGradAge: S2.early.gradAge,
  repairedAlumniCount: S2.early.school.rows.length
}));
