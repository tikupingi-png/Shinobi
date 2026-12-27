#!/usr/bin/env node
// Shindai war rework: mobile visual QA & smoke harness (390x844).
// Zero dependencies: serves the repo over HTTP, drives the installed Google Chrome / Chromium over the
// DevTools protocol with Node's built-in WebSocket, and audits the real DOM.
//
//   node tools/smoke-war-visual-qa.js                     baseline-friendly run (legacy Continue-only war pop-ups = BASELINE WARNING)
//   node tools/smoke-war-visual-qa.js --strict            fail on any Continue-only war pop-up or a missing War Chronicle card
//   node tools/smoke-war-visual-qa.js --screenshots DIR   save 390x844 PNGs of every tested view (prefer a dir outside the repo)
//   options: --chrome PATH   --root DIR   --timeout MS   --verbose
//
// Exit code 0 = no failures, 1 = failures, 2 = harness/environment error.
'use strict';
const fs = require('fs');
const path = require('path');
const http = require('http');
const os = require('os');
const cp = require('child_process');

const argv = process.argv.slice(2);
function argVal(name) { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : null; }
const STRICT = argv.includes('--strict');
const VERBOSE = argv.includes('--verbose');
const SHOTS = argVal('--screenshots');
const ROOT = path.resolve(argVal('--root') || path.join(__dirname, '..'));
const TIMEOUT = +(argVal('--timeout') || 240000);
const VW = 390, VH = 844;

if (argv.includes('--help') || argv.includes('-h')) {
  console.log('Usage: node tools/smoke-war-visual-qa.js [--strict] [--screenshots DIR] [--chrome PATH] [--root DIR] [--verbose]');
  process.exit(0);
}

const results = [];
const baseline = [];
function rec(status, area, msg) { results.push({ status, area, msg }); console.log('[' + status + '] ' + area + ': ' + msg); }
const pass = (a, m) => rec('PASS', a, m);
const warn = (a, m) => rec('WARN', a, m);
const fail = (a, m) => rec('FAIL', a, m);
const info = (a, m) => rec('INFO', a, m);
function baselineWarn(a, m) { baseline.push({ area: a, msg: m }); rec(STRICT ? 'FAIL' : 'BASELINE WARNING', a, m); }

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp',
  '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
function startServer() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      let p = decodeURIComponent((req.url || '/').split('?')[0]);
      if (p === '/') p = '/index.html';
      const f = path.normalize(path.join(ROOT, p));
      if (!f.startsWith(ROOT)) { res.writeHead(403); res.end(); return; }
      fs.readFile(f, (e, d) => {
        if (e) { res.writeHead(404); res.end('not found'); return; }
        res.writeHead(200, { 'content-type': MIME[path.extname(f).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-store' });
        res.end(d);
      });
    });
    srv.listen(0, '127.0.0.1', () => resolve(srv));
  });
}

function findChrome() {
  const cands = [argVal('--chrome'), process.env.CHROME, process.env.CHROME_PATH, 'google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser'].filter(Boolean);
  for (const c of cands) {
    if (c.includes('/')) { if (fs.existsSync(c)) return c; continue; }
    const w = cp.spawnSync('which', [c], { encoding: 'utf8' });
    if (w.status === 0 && w.stdout.trim()) return w.stdout.trim();
  }
  return null;
}

class CDP {
  constructor(ws) { this.ws = ws; this.id = 0; this.pend = new Map(); this.handlers = [];
    ws.onmessage = (e) => { const m = JSON.parse(typeof e.data === 'string' ? e.data : e.data.toString());
      if (m.id && this.pend.has(m.id)) { const p = this.pend.get(m.id); this.pend.delete(m.id); p(m); }
      else if (m.method) this.handlers.forEach((h) => h(m)); }; }
  send(method, params = {}) { return new Promise((resolve, reject) => { const id = ++this.id; this.pend.set(id, (m) => m.error ? reject(new Error(method + ': ' + m.error.message)) : resolve(m.result)); this.ws.send(JSON.stringify({ id, method, params })); }); }
  on(h) { this.handlers.push(h); }
  async eval(expr) {
    const r = await this.send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error('page eval failed: ' + ((r.exceptionDetails.exception && (r.exceptionDetails.exception.description || r.exceptionDetails.exception.value)) || r.exceptionDetails.text));
    return r.result.value;
  }
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function launchChrome(bin) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'shindai-war-qa-'));
  const proc = cp.spawn(bin, ['--headless=new', '--no-sandbox', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
    '--disable-extensions', '--mute-audio', '--hide-scrollbars', '--remote-debugging-port=0', '--user-data-dir=' + dir, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const port = await new Promise((resolve, reject) => {
    let buf = ''; const to = setTimeout(() => reject(new Error('Chrome did not expose DevTools in 20s')), 20000);
    proc.stderr.on('data', (d) => { buf += d; const m = buf.match(/DevTools listening on ws:\/\/127\.0\.0\.1:(\d+)/); if (m) { clearTimeout(to); resolve(+m[1]); } });
    proc.on('exit', (c) => { clearTimeout(to); reject(new Error('Chrome exited early (' + c + '): ' + buf.slice(-400))); });
  });
  const target = await (await fetch('http://127.0.0.1:' + port + '/json/new?about:blank', { method: 'PUT' })).json();
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error('CDP websocket failed')); });
  return { proc, dir, cdp: new CDP(ws) };
}

// ---------------------------------------------------------------- in-page helpers
const PAGE_LIB = String.raw`
window.__wq = window.__wq || {};
(function (Q) {
  Q.sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  // Dismiss presentation layers that sit on top of the game: the character-creation screen (API newLife
  // does not hide it) and full-screen event cinematics (their "Skip" button), so audits and screenshots see the real UI.
  Q.overlays = () => [...document.querySelectorAll('body *')].filter((e) => { const s = getComputedStyle(e); if (s.position !== 'fixed' || s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0) return false;
    const r = e.getBoundingClientRect(); return r.width >= innerWidth * 0.9 && r.height >= innerHeight * 0.6 && (e.id === 'create' || [...e.querySelectorAll('button')].some((b) => /^Skip/.test(b.textContent.trim())) || (e.parentElement === document.body && e.querySelector('canvas') && !e.id.match(/^(modal)$/))); }).map((e) => e.id || e.className || e.tagName);
  Q.dismissOverlays = async () => {
    const cr = document.getElementById('create');
    if (cr && window.ShinobiLife && ShinobiLife.state && ShinobiLife.state() && getComputedStyle(cr).display !== 'none') cr.style.display = 'none';
    for (let i = 0; i < 6; i++) {
      const skip = [...document.querySelectorAll('button')].find((b) => /^Skip\s*›?$/.test(b.textContent.trim()) && b.getBoundingClientRect().width > 0 && getComputedStyle(b).visibility !== 'hidden');
      if (!skip) break; skip.click(); await Q.sleep(250);
    }
    return Q.overlays();
  };
  Q.modalOpen = () => { const m = document.getElementById('modal'); return !!(m && m.classList.contains('on')); };
  Q.visible = (el) => {
    if (!el || !el.getBoundingClientRect) return false;
    const r = el.getBoundingClientRect(); if (r.width <= 0 || r.height <= 0) return false;
    for (let n = el; n && n.nodeType === 1; n = n.parentElement) { const s = getComputedStyle(n); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0) return false; }
    let scrollY = false, scrollX = false; // content reachable by scrolling an inner scroller is still rendered content
    for (let n = el.parentElement; n && n !== document.documentElement; n = n.parentElement) { const s = getComputedStyle(n);
      const c = n.getBoundingClientRect();
      if (!scrollY && /(hidden|clip)/.test(s.overflowY) && (r.bottom <= c.top + 0.5 || r.top >= c.bottom - 0.5)) return false;
      if (!scrollX && /(hidden|clip)/.test(s.overflowX) && (r.right <= c.left + 0.5 || r.left >= c.right - 0.5)) return false;
      if (/(auto|scroll)/.test(s.overflowY)) scrollY = true; if (/(auto|scroll)/.test(s.overflowX)) scrollX = true; }
    return true;
  };
  Q.modalInfo = () => {
    if (!Q.modalOpen()) return null;
    const box = document.getElementById('mbox') || document.getElementById('modal');
    const h = box.querySelector('h3,h2,.m-title,[data-title]');
    const tag = box.querySelector('.chip');
    const btns = [...box.querySelectorAll('button,[role=button]')].filter(Q.visible);
    let choice = btns.filter((b) => b.hasAttribute('data-i') || b.hasAttribute('data-choice') || b.hasAttribute('data-qch') || b.hasAttribute('data-war-choice') || b.classList.contains('choice'));
    if (!choice.length) choice = btns.filter((b) => b.textContent.trim() !== '☆' && !b.classList.contains('fav'));
    const combat = !!box.querySelector('.cb-bars,[class^="cb-"],[class*=" cb-"]');
    const txt = (b) => b.textContent.trim().replace(/\s+/g, ' ');
    return { title: (h ? h.textContent : box.textContent.slice(0, 60)).trim(), tag: tag ? tag.textContent.trim() : '',
      buttons: btns.map(txt), choices: choice.map(txt), combat, text: box.innerText.slice(0, 300) };
  };
  Q.crisisView = () => { const mn = document.getElementById('main'); return !!(mn && /time is frozen/i.test(mn.innerText) && mn.querySelectorAll('button').length); };
  Q.parse = (c) => { const m = String(c).match(/rgba?\(([^)]+)\)/); if (!m) { if (/^color\(srgb/.test(c)) { const p = c.match(/[\d.]+/g).map(Number); return { r: p[0] * 255, g: p[1] * 255, b: p[2] * 255, a: p.length > 3 ? p[3] : 1 }; } return null; }
    const p = m[1].split(/[\s,\/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  Q.lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  Q.over = (top, bot) => { const a = top.a + bot.a * (1 - top.a); if (a === 0) return { r: 0, g: 0, b: 0, a: 0 };
    return { r: (top.r * top.a + bot.r * bot.a * (1 - top.a)) / a, g: (top.g * top.a + bot.g * bot.a * (1 - top.a)) / a, b: (top.b * top.a + bot.b * bot.a * (1 - top.a)) / a, a }; };
  Q.bg = (el) => {
    const layers = []; let img = false;
    for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
      const s = getComputedStyle(n); const c = Q.parse(s.backgroundColor);
      let opaque = false;
      if (s.backgroundImage && s.backgroundImage !== 'none') {
        const stops = [...s.backgroundImage.matchAll(/rgba?\([^)]+\)|color\(srgb[^)]+\)/g)].map((m) => Q.parse(m[0])).filter(Boolean);
        if (stops.length) { const avg = stops.reduce((o, x) => ({ r: o.r + x.r / stops.length, g: o.g + x.g / stops.length, b: o.b + x.b / stops.length, a: o.a + x.a / stops.length }), { r: 0, g: 0, b: 0, a: 0 }); layers.push(avg); if (avg.a >= 0.99) opaque = true; }
        if (/url\(/.test(s.backgroundImage)) img = true;
      }
      if (!opaque && c && c.a > 0) { layers.push(c); if (c.a >= 0.99) opaque = true; }
      if (opaque) break;
    }
    let out = { r: 255, g: 255, b: 255, a: 1 };
    for (let i = layers.length - 1; i >= 0; i--) out = Q.over(layers[i], out);
    out.image = img; return out;
  };
  Q.ratio = (a, b) => { const l1 = Q.lum(a), l2 = Q.lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); };
  Q.opacityChain = (el) => { let o = 1; for (let n = el; n && n.nodeType === 1; n = n.parentElement) o *= +getComputedStyle(n).opacity; return o; };
  Q.clipX = (el) => {
    const r = el.getBoundingClientRect(); let L = r.left, R = r.right;
    for (let n = el.parentElement; n && n.nodeType === 1; n = n.parentElement) { const s = getComputedStyle(n);
      if (/(hidden|clip)/.test(s.overflowX)) { const c = n.getBoundingClientRect(); L = Math.max(L, c.left); R = Math.min(R, c.right); }
      if (/(auto|scroll)/.test(s.overflowX)) break; }
    return { left: L, right: R };
  };
  Q.label = (el) => (el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.classList.length ? '.' + [...el.classList].slice(0, 2).join('.') : '') + ' "' + (el.innerText || el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 50) + '"');
  Q.hasText = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
  Q.isBtn = (el) => { const tag = el.tagName.toLowerCase(); return tag === 'button' || el.getAttribute('role') === 'button' || (tag === 'a' && /\b(btn|chip)\b/.test(String(el.className))); };

  Q.audit = (scopeSel, vw) => {
    const modal = scopeSel === 'modal' && Q.modalOpen();
    const scope = modal ? (document.getElementById('mbox') || document.getElementById('modal')) : (document.getElementById('main') || document.body);
    const out = { scope: scopeSel, issues: [], counts: { elements: 0, buttons: 0, text: 0, images: 0 }, docScrollWidth: document.documentElement.scrollWidth };
    const add = (kind, msg) => out.issues.push({ kind, msg });
    if (out.docScrollWidth > vw) add('overflow', 'document scrollWidth ' + out.docScrollWidth + ' > ' + vw);
    const all = [scope, ...scope.querySelectorAll('*')];
    for (const el of all) {
      if (!(el instanceof Element) || (el.closest('svg') && el.tagName.toLowerCase() !== 'svg')) continue;
      const r = el.getBoundingClientRect();
      const tag = el.tagName.toLowerCase();
      const isBtn = Q.isBtn(el);
      if ((el.classList.contains('card') || isBtn) && getComputedStyle(el).display !== 'none' && (r.width < 1 || r.height < 1) && el.offsetParent !== null) add('zero-size', '0x0 ' + Q.label(el));
      if (!Q.visible(el)) continue;
      out.counts.elements++;
      const c = Q.clipX(el);
      if (c.right - c.left > 0.5 && (c.right > vw + 1 || c.left < -1)) add('overflow', Q.label(el) + ' extends to x ' + Math.round(c.left) + '..' + Math.round(c.right));
      if (tag === 'img') { out.counts.images++; if (el.complete && el.naturalWidth === 0) add('broken-image', 'broken image ' + (el.getAttribute('src') || '').slice(0, 80)); }
      if (isBtn) {
        out.counts.buttons++;
        if (c.right > vw + 1 || c.left < -1) add('button-bounds', 'button outside viewport: ' + Q.label(el) + ' x ' + Math.round(c.left) + '..' + Math.round(c.right));
        const tiny = el.classList.contains('fav') || el.textContent.trim() === '☆';
        if (!tiny && (r.width < 32 || r.height < 28)) add('button-size', 'tap target ' + Math.round(r.width) + 'x' + Math.round(r.height) + ' < 32x28: ' + Q.label(el));
        const s = getComputedStyle(el);
        if (/(hidden|clip)/.test(s.overflowX) && el.scrollWidth > el.clientWidth + 2) add('button-clip', 'button text clipped (' + el.scrollWidth + '>' + el.clientWidth + '): ' + Q.label(el));
      }
      if (Q.hasText(el) && tag !== 'script' && tag !== 'style') {
        const s = getComputedStyle(el);
        if (s.webkitTextFillColor === 'rgba(0, 0, 0, 0)') continue;
        let fg = Q.parse(s.color);
        if (!fg) continue;
        out.counts.text++;
        const bg = Q.bg(el); const op = Q.opacityChain(el);
        if (fg.a < 1) fg = Q.over(fg, bg);
        if (op < 1) fg = Q.over({ r: fg.r, g: fg.g, b: fg.b, a: op }, bg);
        const cr = Q.ratio(fg, bg);
        const fsz = parseFloat(s.fontSize), bold = +s.fontWeight >= 700;
        const large = fsz >= 24 || (bold && fsz >= 18.66) || isBtn;
        const need = large ? 3.0 : 4.5;
        const disabled = el.matches(':disabled') || !!el.closest('[disabled],.off,.dis,.locked');
        if (cr < need && !bg.image) add(disabled ? 'contrast-disabled' : 'contrast', 'contrast ' + cr.toFixed(2) + ':1 < ' + need + ' (' + Math.round(fsz) + 'px): ' + Q.label(el));
      }
    }
    const btns = [...scope.querySelectorAll('button,[role=button]')].filter(Q.visible);
    for (let i = 0; i < btns.length; i++) for (let j = i + 1; j < btns.length; j++) {
      const a = btns[i], b = btns[j]; if (a.contains(b) || b.contains(a)) continue;
      if (getComputedStyle(a).position === 'absolute' || getComputedStyle(b).position === 'absolute') continue;
      const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
      const ix = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left), iy = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top);
      if (ix > 2 && iy > 2) add('button-overlap', 'buttons overlap: ' + Q.label(a) + ' / ' + Q.label(b));
    }
    if (!modal) { const tabs = document.getElementById('tabs');
      if (tabs && Q.visible(tabs)) { if (tabs.scrollWidth > vw + 1) add('overflow', 'tab bar wider than viewport (' + tabs.scrollWidth + ')');
        [...tabs.querySelectorAll('.tab')].filter(Q.visible).forEach((t) => { const q = t.getBoundingClientRect(); if (q.right > vw + 1 || q.left < -1) add('button-bounds', 'tab outside viewport: ' + Q.label(t)); }); } }
    return out;
  };

  Q.step = () => {
    if (!Q.modalOpen()) return 'none';
    const box = document.getElementById('mbox') || document.getElementById('modal');
    const btns = [...box.querySelectorAll('button')].filter(Q.visible).filter((b) => !b.disabled);
    if (!btns.length) return 'stuck';
    const info = Q.modalInfo();
    let pick = null;
    if (info.combat) pick = btns.find((b) => /Auto/.test(b.textContent)) || btns.find((b) => /Flee/.test(b.textContent));
    if (!pick) { const di = btns.filter((b) => b.hasAttribute('data-i'));
      if (di.length) pick = di.find((b) => /^\W*(continue|ok|close|next|done)\W*$/i.test(b.textContent.trim())) || di[di.length - 1];
      else pick = btns.find((b) => /continue|close|\bok\b|done|leave|back/i.test(b.textContent)) || btns[btns.length - 1]; }
    pick.click(); return 'clicked';
  };
  Q.crisisStep = () => { const mn = document.getElementById('main'); const bs = [...mn.querySelectorAll('button')].filter(Q.visible).filter((b) => !b.disabled);
    if (bs.length) bs[bs.length - 1].click(); return bs.length; };
  Q.crisisInfo = () => { const mn = document.getElementById('main'); return { crisis: true, title: (mn.querySelector('h2,h3,b') || mn).textContent.trim().replace(/\s+/g, ' ').slice(0, 60),
    choices: [...mn.querySelectorAll('button')].filter(Q.visible).map((b) => b.textContent.trim().replace(/\s+/g, ' ').slice(0, 60)) }; };
  Q.drain = async (max) => {
    const seen = [];
    for (let i = 0; i < (max || 60); i++) {
      if (Q.modalOpen()) { seen.push(Q.modalInfo()); const s = Q.step(); await Q.sleep(60); if (s === 'stuck') { seen.push({ stuck: true }); break; } continue; }
      if (Q.crisisView()) { seen.push(Q.crisisInfo()); if (!Q.crisisStep()) break; await Q.sleep(80); continue; }
      break;
    }
    return seen;
  };
})(window.__wq);
`;

// ---------------------------------------------------------------- war pop-up classification
const WAR_RE = /\bwar\b|front|shinobi forces|allied|edo tensei|reanimated|battle|clan wars?|vow|truce|surrender|invasion|siege|ambush|shinobi world|great ninja|turning point|chapter \d|nemesis|commander|kage summit|peace talks|armistice|treaty/i;
const NOT_WAR_RE = /^📅 Age \d+|your year$/i;
function isWarPopup(m) { if (!m || m.stuck) return false; const t = (m.title || '').trim(); if (NOT_WAR_RE.test(t)) return false; return WAR_RE.test(t + ' ' + (m.tag || '')); }
function plain(s) { return String(s || '').replace(/[^\p{L}\p{N} ]/gu, '').trim(); }
function isContinueOnly(choices) { return !!choices && choices.length === 1 && /^continue$/i.test(plain(choices[0])); }

// ---------------------------------------------------------------- static audit of war pop-up definitions
function scanCalls(txt) {
  const out = [];
  const callRe = /\b(queueModal|wtQ|wyQ|twQ|stModal)\s*\(/g;
  let m;
  while ((m = callRe.exec(txt))) {
    let i = m.index + m[0].length, depth = 1, q = null; const start = i;
    for (; i < txt.length && depth > 0 && i - start < 30000; i++) { const ch = txt[i];
      if (q) { if (ch === '\\') i++; else if (ch === q) q = null; continue; }
      if (ch === '"' || ch === "'" || ch === '`') { q = ch; continue; }
      if (ch === '(' || ch === '{' || ch === '[') depth++; else if (ch === ')' || ch === '}' || ch === ']') depth--; }
    out.push({ via: m[1], index: m.index, body: txt.slice(start, i - 1) });
  }
  return out;
}
function topLevelEntries(s) {
  if (!s.trim()) return 0;
  let d = 0, cnt = 1, q = null;
  for (let j = 0; j < s.length; j++) { const ch = s[j];
    if (q) { if (ch === '\\') j++; else if (ch === q) q = null; continue; }
    if (ch === '"' || ch === "'" || ch === '`') { q = ch; continue; }
    if ('[{('.includes(ch)) d++; else if (']})'.includes(ch)) d--; else if (ch === ',' && d === 0) cnt++; }
  if (/,\s*$/.test(s)) cnt--;
  return cnt;
}
function bracketArray(body, from) {
  const s = from; let d = 1, j = s, q = null;
  for (; j < body.length && d > 0; j++) { const ch = body[j]; if (q) { if (ch === '\\') j++; else if (ch === q) q = null; continue; } if (ch === '"' || ch === "'" || ch === '`') { q = ch; continue; } if (ch === '[') d++; else if (ch === ']') d--; }
  return body.slice(s, j - 1);
}
function staticWarPopups() {
  const files = [path.join(ROOT, 'index.html')];
  const found = [];
  for (const file of files) {
    const txt = fs.readFileSync(file, 'utf8');
    const lineOf = (idx) => txt.slice(0, idx).split('\n').length;
    for (const c of scanCalls(txt)) {
      const body = c.body;
      const titleM = c.via === 'stModal' ? body.match(/^\s*(['"])((?:\\.|(?!\1).)*)\1/) : body.match(/title\s*:\s*(['"])((?:\\.|(?!\1).)*)\1/);
      const tagM = body.match(/tag\s*:\s*(['"])((?:\\.|(?!\1).)*)\1/);
      let title = titleM ? titleM[2] : ''; const tag = tagM ? tagM[2] : '';
      if (!title && c.via !== 'stModal') { const te = body.match(/title\s*:\s*([^,]{1,120})/); if (te) title = te[1].replace(/\s+/g, ' ').trim(); }
      let choices = null, dynamic = false;
      const ci = body.search(/choices\s*:/);
      if (c.via === 'stModal') {
        const k = body.search(/,\s*\[/);
        if (k >= 0) choices = bracketArray(body, body.indexOf('[', k) + 1); else dynamic = true;
      } else if (ci >= 0) {
        const arr = body.slice(ci).match(/^choices\s*:\s*\[/);
        if (arr) choices = bracketArray(body, ci + arr[0].length); else dynamic = true;
      } else dynamic = true;
      const warCtx = /^(wtQ|wyQ|twQ)$/.test(c.via) || WAR_RE.test(title + ' ' + tag);
      if (!warCtx || NOT_WAR_RE.test(title)) continue;
      let n = null, labels = [], conditional = false;
      if (choices != null) {
        labels = [...choices.matchAll(/text\s*:\s*(['"])((?:\\.|(?!\1).)*)\1/g)].map((x) => x[2]);
        n = topLevelEntries(choices);
        if (/\?\s*(\{|null)|:\s*null|\.\.\.|\.filter\(|\.concat\(/.test(choices)) conditional = true;
      }
      found.push({ file: path.relative(ROOT, file), line: lineOf(c.index), via: c.via, title: title || '(dynamic title)', tag, choices: n, labels, dynamic, conditional });
    }
  }
  return found;
}

// ---------------------------------------------------------------- main
(async () => {
  const t0 = Date.now();
  if (!fs.existsSync(path.join(ROOT, 'index.html'))) { console.error('No index.html in ' + ROOT); process.exit(2); }
  const chromeBin = findChrome();
  if (!chromeBin) { console.error('No Chrome/Chromium found (pass --chrome PATH)'); process.exit(2); }
  if (typeof WebSocket === 'undefined') { console.error('This harness needs Node 22+ (built-in WebSocket).'); process.exit(2); }
  let commit = 'unknown', branch = 'unknown';
  try { commit = cp.execSync('git rev-parse --short HEAD', { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); branch = cp.execSync('git rev-parse --abbrev-ref HEAD', { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch (e) {}
  let shotDir = null;
  if (SHOTS) { shotDir = path.resolve(SHOTS); fs.mkdirSync(shotDir, { recursive: true }); }

  console.log('Shindai war visual QA · 390x844 mobile · ' + branch + '@' + commit + (STRICT ? ' · STRICT' : ' · baseline mode'));
  const server = await startServer();
  const base = 'http://127.0.0.1:' + server.address().port + '/';
  let chrome = null;
  const errors = [];
  let cleaned = false;
  async function cleanup(code) { if (cleaned) return; cleaned = true;
    if (chrome) { try { chrome.proc.kill('SIGTERM'); } catch (e) {}
      await Promise.race([new Promise((r) => chrome.proc.once('exit', r)), sleep(3000)]);
      try { chrome.proc.kill('SIGKILL'); } catch (e) {}
      for (let i = 0; i < 5; i++) { try { fs.rmSync(chrome.dir, { recursive: true, force: true }); break; } catch (e) { await sleep(200); } } }
    try { server.close(); server.closeAllConnections && server.closeAllConnections(); } catch (e) {}
    clearTimeout(watchdog); setTimeout(() => process.exit(code), 50); }
  const watchdog = setTimeout(() => { console.error('Harness timed out after ' + TIMEOUT + 'ms'); cleanup(2); }, TIMEOUT);

  try {
    chrome = await launchChrome(chromeBin);
    const cdp = chrome.cdp;
    cdp.on((m) => {
      if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push('console.error: ' + m.params.args.map((a) => a.value !== undefined ? String(a.value) : (a.description || '')).join(' ').slice(0, 300));
      if (m.method === 'Runtime.exceptionThrown') { const d = m.params.exceptionDetails; errors.push('pageerror: ' + String((d.exception && (d.exception.description || d.exception.value)) || d.text || '').slice(0, 300)); }
      if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error' && !/fonts\.googleapis|fonts\.gstatic|favicon/.test(m.params.entry.url || '')) errors.push('log error: ' + m.params.entry.text.slice(0, 200) + ' ' + (m.params.entry.url || ''));
    });
    await cdp.send('Runtime.enable'); await cdp.send('Log.enable'); await cdp.send('Page.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: VW, height: VH, deviceScaleFactor: 2, mobile: true });
    await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    await cdp.send('Emulation.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Mobile Safari/537.36' });
    await cdp.send('Page.addScriptToEvaluateOnNewDocument', { source: "try{localStorage.setItem('shindai.intro','off')}catch(e){};" + PAGE_LIB });

    const loaded = new Promise((res) => cdp.on((m) => { if (m.method === 'Page.loadEventFired') res(); }));
    await cdp.send('Page.navigate', { url: base + 'index.html' });
    await Promise.race([loaded, sleep(20000)]);
    await sleep(1200);
    const ev = (x) => cdp.eval(x);
    const boot = await ev(`({api: typeof window.ShinobiLife==='object' && typeof ShinobiLife.newLife==='function', w: innerWidth, h: innerHeight, dpr: devicePixelRatio, touch: navigator.maxTouchPoints, lib: !!window.__wq})`);
    if (boot.api && boot.w === VW && boot.h === VH && boot.lib) pass('boot', 'index.html loaded at ' + boot.w + 'x' + boot.h + ' (dpr ' + boot.dpr + ', touch points ' + boot.touch + '), ShinobiLife API present, ' + errors.length + ' errors at boot');
    else fail('boot', 'boot check failed: ' + JSON.stringify(boot));

    let shotN = 0;
    async function shot(name) { await ev('__wq.dismissOverlays()'); if (!shotDir) return; shotN++; const r = await cdp.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(shotDir, String(shotN).padStart(2, '0') + '-' + name + '.png'), Buffer.from(r.data, 'base64')); }
    const drain = () => ev('__wq.drain(60)');
    const liveWarPopups = [];
    const auditedModals = new Set();

    function reportAudit(area, a) {
      const hard = a.issues.filter((i) => i.kind !== 'contrast-disabled');
      const soft = a.issues.filter((i) => i.kind === 'contrast-disabled');
      const summary = a.counts.elements + ' elements, ' + a.counts.buttons + ' buttons, ' + a.counts.text + ' text nodes, ' + a.counts.images + ' images, scrollWidth ' + a.docScrollWidth;
      if (!hard.length) pass(area, 'layout clean (' + summary + ')' + (soft.length ? '; ' + soft.length + ' low-contrast disabled control(s), not counted' : ''));
      else {
        fail(area, hard.length + ' layout issue(s) (' + summary + ')');
        const seen = new Set();
        hard.forEach((i) => { const k = i.kind + i.msg; if (seen.has(k) || seen.size > 25) return; seen.add(k); console.log('    - ' + i.kind + ': ' + i.msg); });
      }
      if (VERBOSE) soft.slice(0, 5).forEach((i) => console.log('    ~ ' + i.msg));
    }
    async function auditView(area, name) { await ev('__wq.dismissOverlays()'); reportAudit(area, await ev(`__wq.audit('main',${VW})`)); await shot(name); }
    async function auditModal(area, name) { await ev('__wq.dismissOverlays()'); reportAudit(area, await ev(`__wq.audit('modal',${VW})`)); await shot(name); }

    async function openWarTab() {
      await drain();
      const r = await ev(`(()=>{const b=document.getElementById('tab-war')||document.querySelector('[data-t="war"]');const shown=b?getComputedStyle(b).display!=='none':false;
        let via='none'; if(b&&shown){b.click();via='tap';} else {ShinobiLife.setTab('war');via='setTab';}
        const mn=document.getElementById('main'); return {exists:!!b, shown, via, on:b?b.classList.contains('on'):null, main:mn?mn.innerText:''};})()`);
      await sleep(200);
      r.main = await ev(`(document.getElementById('main')||{}).innerText||''`);
      return r;
    }

    // ---------------- 1. War tab, peacetime
    await ev(`(()=>{const G=ShinobiLife;G.newLife({name:'Pei',clan:'clan_nara',village:'village_konoha',sex:'f',by:25});const S=G.state();S.age=14;S.rank='chunin';S.level=30;return true;})()`);
    await sleep(200);
    let t = await openWarTab();
    const peaceWars = await ev('window.WT&&WT.wars?WT.wars().length:-1');
    if (!t.exists) fail('war tab (peace)', 'no War tab element (#tab-war / [data-t=war])');
    else if (/war|peace/i.test(t.main) && t.main.trim().length > 10) pass('war tab (peace)', 'opened via ' + t.via + ' (tab button ' + (t.shown ? 'visible' : 'hidden') + ', active wars: ' + peaceWars + '), view: "' + t.main.trim().split('\n').slice(0, 3).join(' / ').slice(0, 140) + '"');
    else fail('war tab (peace)', 'War view did not render: ' + JSON.stringify(t).slice(0, 200));
    if (t.exists && !t.shown) warn('war tab (peace)', 'War tab button is hidden in peacetime on this build (view reached via setTab)');
    await auditView('war tab (peace) layout', 'war-tab-peacetime');

    // ---------------- 2. War tab, active war
    await ev(`(()=>{const G=ShinobiLife;G.newLife({name:'Wren',clan:'clan_senju',village:'village_konoha',sex:'m',by:28});const S=G.state();S.age=15;S.rank='chunin';S.level=40;
      for(let i=0;i<8&&S.alive&&!(window.WT&&WT.wars&&WT.wars().length);i++){G.ageUp();S.alive=true;S.health=100;}return true;})()`);
    await sleep(300);
    let seen = await drain(); seen.forEach((m) => liveWarPopups.push({ ...m, flow: 'active war' }));
    const active = await ev(`({year:ShinobiLife.curYear(),wars:(window.WT&&WT.wars?WT.wars():[]).map(w=>w.n)})`);
    t = await openWarTab();
    if (active.wars.length && /war/i.test(t.main)) pass('war tab (active war)', 'year ' + active.year + ', active: ' + active.wars.join(', ') + '; opened via ' + t.via + ' (tab button ' + (t.shown ? 'visible' : 'hidden') + ')');
    else fail('war tab (active war)', 'could not reach an active war view: ' + JSON.stringify(active));
    await auditView('war tab (active war) layout', 'war-tab-active-war');

    // War Chronicle card
    const chron = await ev(`(()=>{const mn=document.getElementById('main');const txt=mn?mn.innerText:'';
      const sel=[...document.querySelectorAll('[data-war-chronicle],#war-chronicle,.war-chronicle,[data-chronicle="war"],.war-chronicle-card')].filter(__wq.visible);
      const heads=[...(mn?mn.querySelectorAll('h2,h3,h4,summary,b,.card'):[])].filter(__wq.visible);
      const re=/war chronicle/i, legacy=/war story|past wars|war history/i;
      const hit=heads.find(e=>re.test(e.textContent))||null; const leg=heads.find(e=>legacy.test(e.textContent))||null;
      return {explicit:sel.length>0||!!hit||re.test(txt), legacy:!!leg||legacy.test(txt), label:(hit||leg)?(hit||leg).textContent.trim().replace(/\\s+/g,' ').slice(0,80):''};})()`);
    if (chron.explicit) { pass('war chronicle card', 'War Chronicle card present and rendered' + (chron.label ? ': "' + chron.label + '"' : '')); await auditView('war chronicle card layout', 'war-chronicle-card'); }
    else if (chron.legacy) pass('war chronicle card', 'existing war history card rendered ("' + chron.label + '"); no separate "War Chronicle" card on this build');
    else baselineWarn('war chronicle card', 'READY / SKIP (pre-rework): no War Chronicle or war history card found in the War tab');

    const warSeen = seen.filter(isWarPopup);
    info('war pop-ups (active war)', seen.length + ' pop-ups opened, ' + warSeen.length + ' war-related: ' + warSeen.map((m) => '"' + m.title + '" [' + (m.choices || []).length + ']').join(', '));
    // play the war through to its end so chapter / cast / ending pop-ups are inspected live
    const through = [];
    for (let y = 0; y < 12; y++) {
      const st = await ev(`(()=>{const G=ShinobiLife,S=G.state();if(!S.alive)return {done:true};const before=(window.WT&&WT.wars)?WT.wars().length:0;G.ageUp();S.alive=true;S.health=100;return {year:G.curYear(),before,after:(window.WT&&WT.wars)?WT.wars().length:0};})()`);
      await sleep(200);
      for (let i = 0; i < 60; i++) {
        const m = await ev(`__wq.modalOpen()?__wq.modalInfo():null`);
        if (!m) { if (await ev('__wq.crisisView()')) { await ev('__wq.crisisStep()'); await sleep(80); continue; } break; }
        m.flow = 'war years'; through.push(m); liveWarPopups.push(m);
        if (isWarPopup(m) && !m.combat && !auditedModals.has(m.title.replace(/\d+/g, '#'))) { auditedModals.add(m.title.replace(/\d+/g, '#')); await auditModal('war pop-up "' + m.title.slice(0, 40) + '" layout', 'war-popup-' + auditedModals.size); }
        await ev('__wq.step()'); await sleep(70);
      }
      if (st.done || (st.before > 0 && st.after === 0) || y >= 9) break;
    }
    const tw = through.filter(isWarPopup);
    info('war pop-ups (through the war)', through.length + ' pop-ups opened while playing the war to its end, ' + tw.length + ' war-related: ' + [...new Set(tw.map((m) => '"' + m.title + '" [' + (m.choices || []).length + (m.combat ? ', combat' : '') + ']'))].join(', '));

    const opened = await ev(`(()=>{const d=[...document.querySelectorAll('#main details')].find(d=>/war story|chronicle|past wars/i.test(d.textContent));if(!d)return false;d.open=true;return true;})()`);
    if (opened) await auditView('war story card (expanded) layout', 'war-story-expanded');

    // ---------------- 3. Warring States war view
    const ws = await ev(`(()=>{const G=ShinobiLife;G.newLife({name:'Tora',clan:'clan_uchiha',village:'village_konoha',sex:'m',by:-30});const S=G.state();S.age=14;S.level=30;S.rank='genin';
      let w=null,err=null;try{w=window.TW&&TW.start?TW.start('senju','canon'):null;}catch(e){err=String(e);}return {year:G.curYear(),ws:!!(window.WS&&WS.active&&WS.active()),war:w?(w.n||true):null,err};})()`);
    await sleep(300);
    seen = await drain(); seen.forEach((m) => liveWarPopups.push({ ...m, flow: 'warring states' }));
    t = await openWarTab();
    if (ws.ws && /clan war|warring states|war/i.test(t.main)) pass('warring states war view', 'year ' + ws.year + ', clan war ' + (ws.war ? 'started (' + (typeof ws.war === 'string' ? ws.war : 'yes') + ')' : 'not started') + '; opened via ' + t.via + ' (tab button ' + (t.shown ? 'visible' : 'hidden') + '); view: "' + t.main.trim().split('\n').slice(0, 2).join(' / ').slice(0, 100) + '"');
    else fail('warring states war view', 'Warring States war view not rendered: ' + JSON.stringify({ ws, head: t.main.slice(0, 120) }));
    await auditView('warring states war view layout', 'warring-states-war-view');

    await ev(`(()=>{ShinobiLife.setTab('life');return true;})()`); await sleep(200);
    const wsCard = await ev(`(()=>{const c=document.getElementById('ws-card');return c&&__wq.visible(c)?c.innerText.slice(0,100):null;})()`);
    if (wsCard) { pass('warring states life card', 'Warring States card on Life tab: "' + wsCard.split('\n')[0] + '"'); await auditView('warring states life card layout', 'warring-states-life-card'); }
    else info('warring states life card', 'no #ws-card on the Life tab in this build');

    const op = await ev(`(()=>{try{ if(!window.TW||!TW.S) return 'no TW'; const s=TW.S(); const w=(s.wars||[])[0]; if(!w) return 'no war';
      const ops=Object.keys(TW.ops||{}); for(const k of ops){ if(!TW.canOp(w,k)){ TW.op(w.id,k); return 'op '+k; } } return 'no available op'; }catch(e){return 'err '+e;}})()`);
    await sleep(250);
    if (await ev('__wq.modalOpen()')) { const m = await ev('__wq.modalInfo()'); liveWarPopups.push({ ...m, flow: 'warring states op' }); await auditModal('warring states pop-up layout', 'warring-states-popup'); info('warring states pop-up', op + ' → "' + m.title + '" [' + m.choices.length + ' choices]'); }
    else info('warring states pop-up', 'clan war op (' + op + ') opened no pop-up');
    seen = await drain(); seen.forEach((m) => liveWarPopups.push({ ...m, flow: 'warring states op' }));

    // ---------------- 4. Great Shinobi War pop-ups (Fourth Great Ninja War, year 79)
    await ev(`(()=>{const G=ShinobiLife;G.newLife({name:'Nara',clan:'clan_nara',village:'village_suna',sex:'m',by:60});const S=G.state();S.age=18;S.rank='jonin';S.level=45;return true;})()`);
    await sleep(200); (await drain()).forEach((m) => liveWarPopups.push({ ...m, flow: 'pre-war' }));
    const gsw = [];
    for (let y = 0; y < 3; y++) {
      const yr = await ev(`(()=>{const G=ShinobiLife,S=G.state();if(G.curYear()>=80)return G.curYear();G.ageUp();S.alive=true;S.health=100;return G.curYear();})()`);
      await sleep(250);
      for (let i = 0; i < 80; i++) {
        const st = await ev(`({modal:__wq.modalOpen(),crisis:__wq.crisisView(),info:__wq.modalInfo()})`);
        if (st.modal) { const m = st.info; m.year = yr; gsw.push(m); liveWarPopups.push({ ...m, flow: 'great shinobi war' });
          if (isWarPopup(m) && !m.combat && !auditedModals.has(m.title)) { auditedModals.add(m.title); await auditModal('great shinobi war pop-up "' + m.title.slice(0, 40) + '" layout', 'gsw-popup-' + auditedModals.size); }
          await ev('__wq.step()'); await sleep(80); continue; }
        if (st.crisis) { const c = await ev('__wq.crisisInfo()'); c.year = yr; gsw.push(c); await auditView('frozen crisis "' + c.title.slice(0, 40) + '" layout', 'gsw-crisis');
          await ev('__wq.crisisStep()'); await sleep(100); continue; }
        break;
      }
      if (yr >= 80) break;
    }
    const gswWar = gsw.filter((m) => m.crisis || isWarPopup(m));
    if (gswWar.length) pass('great shinobi war pop-ups', gswWar.length + ' war pop-up(s)/crisis view(s) opened around year 79: ' + gswWar.map((m) => '"' + m.title + '" [' + (m.choices || []).length + (m.combat ? ', combat' : '') + ']').join(', '));
    else warn('great shinobi war pop-ups', 'no Great Shinobi War pop-up opened in the live run (' + gsw.length + ' pop-ups seen); static audit still covers definitions');
    await ev(`ShinobiLife.setTab('war')`); await sleep(200);
    await auditView('war tab (great shinobi war era) layout', 'war-tab-gsw-era');

    // ---------------- 5. Continue-only detector
    const liveWarAll = liveWarPopups.filter((m) => !m.combat && !m.crisis && !m.stuck && isWarPopup(m));
    const liveCont = liveWarAll.filter((m) => isContinueOnly(m.choices));
    const liveSingle = liveWarAll.filter((m) => (m.choices || []).length === 1 && !isContinueOnly(m.choices));
    info('continue-only detector (live)', liveWarAll.length + ' war pop-ups inspected live, ' + liveCont.length + ' single-button Continue-only');
    if (liveSingle.length) info('single-choice war pop-ups (live)', [...new Set(liveSingle.map((m) => '"' + m.title + '" → ' + m.choices[0]))].join(' | '));

    const defs = staticWarPopups();
    const isCont = (d) => d.choices === 1 && d.labels.length === 1 && /^continue$/i.test(plain(d.labels[0]));
    const statCont = defs.filter(isCont);
    const statSingle = defs.filter((d) => d.choices === 1 && !isCont(d));
    info('continue-only detector (static)', defs.length + ' war pop-up definitions scanned; ' + statCont.length + ' literal single-button Continue-only; ' + statSingle.length + ' other single-choice; ' + defs.filter((d) => d.dynamic).length + ' with dynamic choices');

    if (liveCont.length || statCont.length) {
      baselineWarn('continue-only war pop-ups', liveCont.length + ' live + ' + statCont.length + ' static single-button Continue-only war pop-up(s)');
      [...new Set(liveCont.map((m) => '"' + m.title + '" (live, ' + m.flow + ')'))].forEach((s) => console.log('    - ' + s));
      statCont.forEach((d) => console.log('    - "' + d.title + '"' + (d.tag ? ' [' + d.tag + ']' : '') + ' (' + d.file + ':' + d.line + ', via ' + d.via + ')'));
    } else pass('continue-only war pop-ups', 'no single-button Continue-only war pop-ups found (live or static)');
    if (statSingle.length) info('single-choice war pop-ups (static)', statSingle.map((d) => '"' + d.title + '" → ' + (d.labels[0] || '?') + ' (' + d.file + ':' + d.line + ')').join(' | '));

    // ---------------- runtime health
    await sleep(300);
    if (!errors.length) pass('runtime health', 'zero console.error and zero uncaught page errors across the run');
    else { fail('runtime health', errors.length + ' runtime error(s)'); [...new Set(errors)].slice(0, 10).forEach((e) => console.log('    - ' + e)); }

    const fails = results.filter((r) => r.status === 'FAIL').length;
    const warns = results.filter((r) => r.status === 'WARN').length;
    console.log('');
    console.log('Summary: ' + results.filter((r) => r.status === 'PASS').length + ' PASS, ' + warns + ' WARN, ' + baseline.length + ' baseline warning(s)' + (STRICT ? ' (counted as FAIL in --strict)' : '') + ', ' + fails + ' FAIL · ' + ((Date.now() - t0) / 1000).toFixed(1) + 's' + (shotDir ? ' · screenshots in ' + shotDir : ''));
    if (baseline.length && !STRICT) console.log('Baseline warnings do not fail this run; rerun with --strict (for war-rework validation) to treat them as failures.');
    console.log(fails ? 'RESULT FAIL' : 'RESULT PASS');
    cleanup(fails ? 1 : 0);
  } catch (e) {
    console.error('HARNESS ERROR: ' + (e && e.stack || e));
    cleanup(2);
  }
})();
