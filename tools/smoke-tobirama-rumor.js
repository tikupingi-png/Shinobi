// Hidden Konoha whisper: Tobirama's secret sons. Once per life, dead-Tobirama fallback, choices, no spam, 0 Boruto.
const fs = require('fs'), path = require('path'), vm = require('vm');
const APP = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(APP, 'index.html'), 'utf8');
const sc = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
const els = {}, store = {};
const ctx = {console, Math, JSON, Date, setTimeout, clearTimeout, confirm: () => true,
  document: {getElementById: id => els[id] || (els[id] = mkEl()), querySelectorAll: () => [], querySelector: () => null, addEventListener(){}, removeEventListener(){}, createElement: () => mkEl(), body: mkEl(), head: mkEl()},
  localStorage: {getItem: k => k in store ? store[k] : null, setItem: (k, v) => {store[k] = String(v);}, removeItem: k => {delete store[k];}}};
ctx.window = ctx; ctx.SL_HEADLESS = true; ctx.SL_AUTO = true; ctx.SL_NO_NEWLIFE = true;
vm.createContext(ctx);
vm.runInContext(sc[0], ctx);
vm.runInContext(sc[1].replace('boot();\ninstallShindaiOpening();', 'window.__ev=function(x){return eval(x)};boot();\ninstallShindaiOpening();'), ctx);
const G = ctx.ShinobiLife, API = ctx.TOBIRAMA_RUMOR, ev = ctx.__ev;
const fails = [];
function ok(cond, msg){ if (!cond) fails.push(msg); else console.log('PASS', msg); }
function failNow(){ if (fails.length){ console.error('SMOKE-TOBIRAMA-RUMOR FAIL'); fails.forEach(f => console.error(' - ' + f)); process.exit(1); } }

if (!API) { console.error('SMOKE-TOBIRAMA-RUMOR FAIL: no TOBIRAMA_RUMOR api'); process.exit(1); }

function place(year, village, age){
  G.newLife({name: 'Whisper', clan: 'clan_senju', village: village || 'village_konoha', sex: 'm', by: 0});
  const S = G.state();
  S.age = age == null ? 12 : age;
  S.by = year - S.age;
  S.village = village || 'village_konoha';
  S.alive = true;
  delete S.tobRumor;
  return S;
}

// Window note: years 26-32, when both boys are born and Tobirama can still be alive.
ok(API.from === 26 && API.to === 32, 'window is years 26-32 (both boys born; Tobirama still in his lifetime)');

// Does not trigger before the boys exist, outside Konoha, or too young.
{
  const S = place(12);
  ok(!API.eligible(), 'not eligible in year 12, before Sakumo and Jiraiya are born');
  ok(!API.open(false), 'does not open in year 12');
}
{
  place(28, 'village_suna');
  ok(!API.eligible(), 'not eligible outside Konoha');
}
{
  place(28, 'village_konoha', 4);
  ok(!API.eligible(), 'not eligible under age 6');
}

// Triggers in the early-Konoha window.
{
  const S = place(28);
  ok(API.eligible(), 'eligible in Konoha in year 28');
  const before = (S.log || []).length;
  const opened = API.open(false);
  ok(opened, 'opens in Konoha year 28');
  ok(S.tobRumor && S.tobRumor.seen === 1, 'marks the rumor seen');
  ok(S.tobRumor.dead === 0, 'living Tobirama is not marked dead');
  const text = API.intro(false);
  ok(/Sakumo Hatake/.test(text) && /Jiraiya/.test(text), 'names young Sakumo Hatake and young Jiraiya');
  ok(/rumor/i.test(text) && /whisper/i.test(text), 'framed as an unconfirmed whisper');
  ok(/silver-haired|pale hair/.test(text) && /crimson/.test(text), 'mentions silver-white hair and crimson face markings');
  const ch = API.choices(false);
  ok(ch.length >= 3, 'at least 3 choices (' + ch.length + ')');
  ok(ch.some(c => /registry/i.test(c.text)), 'registry choice exists');
  ok(ch.some(c => /Tobirama directly/i.test(c.text)), 'ask Tobirama choice exists while he lives');
  ok(ch.some(c => /tea house/i.test(c.text)) && ch.some(c => /yourself/i.test(c.text)), 'tea-house and keep-quiet choices exist');
  ok(!API.eligible(), 'not eligible again after it has been seen');
  ok(!API.open(false), 'does not open a second time');
  const saved = JSON.parse(store[Object.keys(store).find(k => /save/i.test(k)) || ''] || 'null');
  const blob = JSON.stringify(S.tobRumor);
  ok(/"seen":1/.test(blob), 'seen flag is on the life state');
  void before; void saved;
}

// Each choice resolves cleanly.
['registry', 'ask', 'laugh', 'keep'].forEach((id, i) => {
  const S = place(27 + (i % 4));
  const dead = false;
  const ch = API.choices(dead);
  const pick = id === 'registry' ? ch.find(c => /registry/i.test(c.text))
    : id === 'ask' ? ch.find(c => /Tobirama directly/i.test(c.text))
    : id === 'laugh' ? ch.find(c => /tea house/i.test(c.text))
    : ch.find(c => /yourself/i.test(c.text));
  let err = null;
  try { pick.fn(); } catch (e) { err = e; }
  ok(!err, 'choice ' + id + ' resolves without error' + (err ? ': ' + err.message : ''));
  ok(S.tobRumor && S.tobRumor.choice === id, 'choice ' + id + ' is recorded');
  const logs = (S.log || []).map(e => e.t).join('\n');
  if (id === 'registry') ok(/redacted ink/.test(logs) && /personal seal/.test(logs), 'registry finds redacted ink and Tobirama\'s seal');
  if (id === 'ask') ok(/does not deny/.test(logs) && /Focus on your training, shinobi/.test(logs), 'Tobirama deflects without denying');
  if (id === 'keep') ok(/memory of Konoha/.test(logs), 'keeping the whisper writes a memory');
});

// Dead Tobirama fallback.
{
  const S = place(30);
  S.killed = S.killed || {};
  S.killed.char_tobirama_senju = 28;
  ok(API.dead(30), 'early death is detected');
  const text = API.intro(true);
  ok(/late Tobirama/.test(text) && /Old Senju whispers/.test(text), 'dead wording uses the late Tobirama and old Senju whispers');
  const ch = API.choices(true);
  ok(ch.length >= 3, 'dead Tobirama still has at least 3 choices');
  ok(!ch.some(c => /Bring it up to Tobirama directly/.test(c.text)), 'does not offer to confront a dead Tobirama');
  ok(ch.some(c => /late Tobirama/.test(c.text)), 'offers asking an old Senju about the late Tobirama');
  let err = null;
  try { ch.forEach(c => c.fn()); } catch (e) { err = e; }
  ok(!err, 'dead-Tobirama choices resolve without error' + (err ? ': ' + err.message : ''));
  const opened = API.open(true);
  ok(opened && S.tobRumor.dead === 1, 'dead-Tobirama rumor can open and records the fallback');
}

// Natural yearly trigger is rare but can happen, and never repeats.
{
  let hits = 0, repeats = 0;
  const real = Math.random;
  for (let i = 0; i < 40; i++) {
    const S = place(26 + (i % 7));
    Math.random = () => 0.01;
    ev('ageUp()');
    // ageUp advances the year; place again if the year left the window? age increases age, year increases by 1.
    if (S.tobRumor && S.tobRumor.seen) hits++;
    const seenYear = S.tobRumor && S.tobRumor.year;
    Math.random = () => 0.01;
    for (let k = 0; k < 4 && S.alive; k++) ev('ageUp()');
    if (S.tobRumor && S.tobRumor.seen && seenYear != null && S.tobRumor.year !== seenYear) repeats++;
    // count extra openings by choice changes? year stamp stays the first year
  }
  Math.random = real;
  ok(hits > 0, 'natural age-up can trigger the rumor (' + hits + '/40 forced-low rolls)');
  ok(repeats === 0, 'rumor year stamp does not change on later years (no repeat)');
}

// Rare: a high roll does not force it.
{
  const S = place(28);
  const real = Math.random;
  Math.random = () => 0.99;
  const fired = API.year();
  Math.random = real;
  ok(!fired && !(S.tobRumor && S.tobRumor.seen), 'high roll keeps the rumor hidden');
}

// Frozen crisis is not overwritten.
{
  const S = place(28);
  S.crisis = S.crisis || {};
  S.crisis.active = {id: 'valley'};
  ok(!API.eligible(), 'does not become eligible during an active frozen event');
  ok(!API.open(false), 'does not open over an active frozen event');
}

// Save blob keeps the once-per-life flag.
{
  const S = place(29);
  API.open(false);
  const raw = Object.keys(store).map(k => store[k]).join('\n');
  ok(/tobRumor/.test(raw) && /"seen":1/.test(raw), 'seen flag is written into the save');
  ok(S.tobRumor.seen === 1, 'life remembers the rumor');
}

// 0 Boruto in the new module and its bundled copy.
{
  const src = fs.readFileSync(path.join(APP, 'src/tobirama-rumor.js'), 'utf8');
  ok(!/boruto/i.test(src), 'rumor source has 0 Boruto');
  const i = html.indexOf('TOBIRAMA_RUMOR');
  const slice = html.slice(Math.max(0, i - 6000), i + 2500);
  ok(!/boruto/i.test(slice), 'bundled rumor has 0 Boruto');
}

// Untouched constraints: no css, portraits, crisis, or story books in this change are checked by git separately.
failNow();
console.log('SMOKE-TOBIRAMA-RUMOR OK');
