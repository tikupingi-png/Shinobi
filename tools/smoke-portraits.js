#!/usr/bin/env node
'use strict';
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const PORT_DIR = path.join(ROOT, 'portraits');

// 1. Load src/portraits.js in an isolated VM context
const ctx = { window: {}, curYear: () => 68, S: { age: 12 }, esc: s => String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;') };
ctx.globalThis = ctx;
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'src/portraits.js'), 'utf8'), ctx);

const portraitFor = ctx.window._portraitFor;
const portraitHTML = ctx.window._portraitHTML;
const slugs = ctx.window._PORTRAIT_SLUGS;

assert.strictEqual(typeof portraitFor, 'function', 'portraitFor exported');
assert.strictEqual(typeof portraitHTML, 'function', 'portraitHTML exported');
assert.strictEqual(slugs.length, 100, 'Expected 100 portrait slugs, got ' + slugs.length);

// 2. Verify every referenced .webp exists on disk and no extra stray files exist
const diskFiles = fs.readdirSync(PORT_DIR).filter(f => f.endsWith('.webp')).sort();
assert.strictEqual(diskFiles.length, 100, 'Expected 100 .webp files in portraits/, got ' + diskFiles.length);

for (const slug of slugs) {
  const f = path.join(PORT_DIR, slug + '.webp');
  assert(fs.existsSync(f), 'Missing portrait file: ' + f);
  const st = fs.statSync(f);
  assert(st.size > 500, 'Portrait file unexpectedly tiny: ' + f + ' (' + st.size + ' bytes)');
}
for (const df of diskFiles) {
  const slug = df.replace(/\.webp$/, '');
  assert(slugs.includes(slug), 'Unmapped file in portraits/: ' + df);
}

// 3. Verify all 14 multi-variant characters switch properly by KY year
const eraCases = [
  ['char_hashirama_senju', -10, 'portraits/hashirama-ws.webp'],
  ['char_hashirama_senju', 0, 'portraits/hashirama-kage.webp'],
  ['char_tobirama_senju', -5, 'portraits/tobirama-ws.webp'],
  ['char_tobirama_senju', 12, 'portraits/tobirama-kage.webp'],
  ['char_madara_uchiha', -12, 'portraits/madara-ws.webp'],
  ['char_madara_uchiha', 1, 'portraits/madara-valley.webp'],
  ['char_hiruzen_sarutobi', 22, 'portraits/hiruzen-young.webp'],
  ['char_hiruzen_sarutobi', 45, 'portraits/hiruzen-prime.webp'],
  ['char_hiruzen_sarutobi', 68, 'portraits/hiruzen-kage.webp'],
  ['char_danzo_shimura', 28, 'portraits/danzo-young.webp'],
  ['char_danzo_shimura', 68, 'portraits/danzo-root.webp'],
  ['char_jiraiya', 44, 'portraits/jiraiya-war.webp'],
  ['char_jiraiya', 72, 'portraits/jiraiya-sage.webp'],
  ['char_tsunade_senju', 45, 'portraits/tsunade-war.webp'],
  ['char_tsunade_senju', 75, 'portraits/tsunade-kage.webp'],
  ['char_orochimaru', 45, 'portraits/orochimaru-konoha.webp'],
  ['char_orochimaru', 70, 'portraits/orochimaru-rogue.webp'],
  ['char_kakashi_hatake', 58, 'portraits/kakashi-kid.webp'],
  ['char_kakashi_hatake', 66, 'portraits/kakashi-anbu.webp'],
  ['char_kakashi_hatake', 75, 'portraits/kakashi-jonin.webp'],
  ['char_obito_uchiha', 60, 'portraits/obito-genin.webp'],
  ['char_obito_uchiha', 62, 'portraits/obito-masked.webp'],
  ['char_shisui_uchiha', 62, 'portraits/shisui-young.webp'],
  ['char_shisui_uchiha', 68, 'portraits/shisui-anbu.webp'],
  ['char_itachi_uchiha', 65, 'portraits/itachi-kid.webp'],
  ['char_itachi_uchiha', 70, 'portraits/itachi-anbu.webp'],
  ['char_itachi_uchiha', 75, 'portraits/itachi-akatsuki.webp'],
  ['char_naruto_uzumaki', 74, 'portraits/naruto-genin.webp'],
  ['char_naruto_uzumaki', 78, 'portraits/naruto-sage.webp'],
  ['char_sasuke_uchiha', 74, 'portraits/sasuke-genin.webp'],
  ['char_sasuke_uchiha', 77, 'portraits/sasuke-rogue.webp'],
];
for (const [id, yr, expected] of eraCases) {
  assert.strictEqual(portraitFor(id, yr), expected, `Mismatch for ${id} at year ${yr}`);
}

// 4. Verify single-variant characters, objects, diacritics, and direct slugs
assert.strictEqual(portraitFor('char_minato_namikaze', 55), 'portraits/minato.webp');
assert.strictEqual(portraitFor('char_gaara_kazekage', 75), 'portraits/gaara.webp');
assert.strictEqual(portraitFor('char_fugaku_uchiha', 69), 'portraits/fugaku.webp');
assert.strictEqual(portraitFor('char_mikoto_uchiha', 69), 'portraits/mikoto.webp');
assert.strictEqual(portraitFor({ cid: 'char_tobirama_senju' }, 15), 'portraits/tobirama-kage.webp');
assert.strictEqual(portraitFor({ charId: 'char_shisui_uchiha', name: 'Shisui Uchiha' }, 68), 'portraits/shisui-anbu.webp');
assert.strictEqual(portraitFor({ name: 'Danzō Shimura' }, 69), 'portraits/danzo-root.webp');
assert.strictEqual(portraitFor({ name: 'Ōnoki' }, 70), 'portraits/onoki.webp');
assert.strictEqual(portraitFor({ name: 'Gengetsu Hōzuki' }, 20), 'portraits/gengetsu.webp');
assert.strictEqual(portraitFor('tobirama-ws'), 'portraits/tobirama-ws.webp');

// 5. Verify non-canon / procedural NPCs return null cleanly
const nonCanon = [
  null, undefined, '', 'char_ws_ginto_hatake', 'char_random_npc',
  { id: 'f_1', name: 'Kenji Sato' },
  { id: 'p_2', name: 'Naruto Sato' },
  { id: 'k_3', name: 'Itachi Hayashi' },
  { name: 'Random Konoha Genin' }
];
for (const nc of nonCanon) {
  assert.strictEqual(portraitFor(nc, 68), null, 'Non-canon should return null: ' + JSON.stringify(nc));
  assert.strictEqual(portraitHTML(nc), '', 'Non-canon portraitHTML should return empty string');
}

// 6. Verify portraitHTML output & deceased styling
const aliveHtml = portraitHTML({ cid: 'char_itachi_uchiha', name: 'Itachi Uchiha', alive: true }, { year: 70, size: 'lg' });
assert(aliveHtml.includes('src="portraits/itachi-anbu.webp"'), 'aliveHtml src');
assert(aliveHtml.includes('cport-lg'), 'aliveHtml size lg');
assert(!aliveHtml.includes(' dead"'), 'aliveHtml not dead');
assert(aliveHtml.includes('onerror='), 'aliveHtml onerror fallback');

const deadHtml = portraitHTML({ cid: 'char_minato_namikaze', name: 'Minato Namikaze', alive: false }, { year: 74 });
assert(deadHtml.includes('src="portraits/minato.webp"'), 'deadHtml src');
assert(deadHtml.includes(' dead"'), 'deadHtml dead class');

// 7. Verify bundled index.html contains portraits module + QOL_VER 0.5.174
const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
assert(/QOL_VER='0\.5\.(17[4-9]|1[89]\d|[2-9]\d\d)'/.test(indexHtml), 'index.html has QOL_VER >= 0.5.174');
assert(indexHtml.includes('window._portraitFor = portraitFor;'), 'index.html has bundled portraits.js');
assert(indexHtml.includes('portraitFor:function('), 'index.html exposes ShinobiLife.portraitFor');

console.log('PASS smoke-portraits: 100/100 portraits verified, 14 era-variant rules verified, non-canon clean, index.html OK');
