#!/usr/bin/env node
// Shindai Real Village Leadership: mobile visual QA & unified hub layout harness (390x844).
// Zero dependencies: serves the repo over HTTP, drives the installed Google Chrome / Chromium over the
// DevTools protocol with Node's built-in WebSocket, and audits the real DOM.
//
//   node tools/smoke-leadership-visual-qa.js                     baseline-friendly run (missing unified hub views and legacy Continue-only leadership pop-ups = BASELINE WARNING)
//   node tools/smoke-leadership-visual-qa.js --strict            fail on any baseline gap (missing hub / roster / negotiation / executive / succession view, or Continue-only leadership pop-up)
//   node tools/smoke-leadership-visual-qa.js --screenshots DIR   save 390x844 PNGs of every tested view (prefer a dir outside the repo)
//   node tools/smoke-leadership-visual-qa.js --shots-dir DIR     alias of --screenshots
//   options: --chrome PATH   --root DIR   --timeout MS   --verbose
//
// Exit code 0 = no failures, 1 = failures, 2 = harness/environment error.
const fs = require('fs');
const path = require('path');
const http = require('http');
const os = require('os');
const cp = require('child_process');

const argv = process.argv.slice(2);
function argVal(name) { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : null; }
const STRICT = argv.includes('--strict');
const VERBOSE = argv.includes('--verbose');
const SHOTS = argVal('--screenshots') || argVal('--shots-dir');
const ROOT = path.resolve(argVal('--root') || path.join(__dirname, '..'));
const TIMEOUT = +(argVal('--timeout') || 240000);
const VW = 390, VH = 844;

if (argv.includes('--help') || argv.includes('-h')) {
  console.log('Usage: node tools/smoke-leadership-visual-qa.js [--strict] [--screenshots DIR] [--chrome PATH] [--root DIR] [--verbose]');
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
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'shindai-lead-qa-'));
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
window.__lq = window.__lq || {};
(function (Q) {
  Q.sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  Q.hideCreate = () => { const cr = document.getElementById('create'); if (cr && window.ShinobiLife && ShinobiLife.state && ShinobiLife.state() && getComputedStyle(cr).display !== 'none') cr.style.display = 'none'; };
  Q.dismissOverlays = async () => {
    Q.hideCreate();
    for (let i = 0; i < 6; i++) {
      const skip = [...document.querySelectorAll('button')].find((b) => /^Skip\s*›?$/.test(b.textContent.trim()) && b.getBoundingClientRect().width > 0 && getComputedStyle(b).visibility !== 'hidden');
      if (!skip) break; skip.click(); await Q.sleep(250);
    }
  };
  Q.modalOpen = () => { const m = document.getElementById('modal'); return !!(m && m.classList.contains('on')); };
  Q.visible = (el) => {
    if (!el || !el.getBoundingClientRect) return false;
    const r = el.getBoundingClientRect(); if (r.width <= 0 || r.height <= 0) return false;
    for (let n = el; n && n.nodeType === 1; n = n.parentElement) { const s = getComputedStyle(n); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0) return false; }
    let scrollY = false, scrollX = false;
    for (let n = el.parentElement; n && n !== document.documentElement; n = n.parentElement) { const s = getComputedStyle(n);
      const c = n.getBoundingClientRect();
      if (!scrollY && /(hidden|clip)/.test(s.overflowY) && (r.bottom <= c.top + 0.5 || r.top >= c.bottom - 0.5)) return false;
      if (!scrollX && /(hidden|clip)/.test(s.overflowX) && (r.right <= c.left + 0.5 || r.left >= c.right - 0.5)) return false;
      if (/(auto|scroll)/.test(s.overflowY)) scrollY = true; if (/(auto|scroll)/.test(s.overflowX)) scrollX = true; }
    return true;
  };
  Q.label = (el) => (el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.classList.length ? '.' + [...el.classList].slice(0, 2).join('.') : '') + ' "' + (el.innerText || el.value || el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 60) + '"');
  Q.isBtn = (el) => { const tag = el.tagName.toLowerCase(); return tag === 'button' || tag === 'select' || (tag === 'input' && /^(button|submit|search|text)$/.test(el.type || 'text')) || el.getAttribute('role') === 'button' || (tag === 'a' && /\b(btn|chip)\b/.test(String(el.className))); };
  Q.clipX = (el) => {
    const r = el.getBoundingClientRect(); let L = r.left, R = r.right;
    for (let n = el.parentElement; n && n.nodeType === 1; n = n.parentElement) { const s = getComputedStyle(n);
      if (/(hidden|clip)/.test(s.overflowX)) { const c = n.getBoundingClientRect(); L = Math.max(L, c.left); R = Math.min(R, c.right); }
      if (/(auto|scroll)/.test(s.overflowX)) break; }
    return { left: L, right: R };
  };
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
  Q.hasText = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());

  Q.scopeEl = (scopeSel) => {
    if (scopeSel === 'modal') return document.getElementById('mbox') || document.getElementById('modal');
    if (scopeSel === 'p4') return document.getElementById('p4scr');
    if (scopeSel === 'kp') return document.getElementById('kpscr');
    if (scopeSel && scopeSel[0] === '#') return document.querySelector(scopeSel);
    return document.getElementById('main') || document.body;
  };
  Q.painted = (el, x, y) => { const top = document.elementFromPoint(x, y); return !!(top && (top === el || el.contains(top))); };
  // True when the point lies inside every scroll/clip ancestor of el (content scrolled out of a list is not painted).
  Q.inClip = (el, x, y) => {
    for (let n = el.parentElement; n && n !== document.documentElement; n = n.parentElement) {
      const s = getComputedStyle(n);
      if (/(auto|scroll|hidden|clip)/.test(s.overflowY) || /(auto|scroll|hidden|clip)/.test(s.overflowX)) {
        const c = n.getBoundingClientRect();
        if (x < c.left - 0.5 || x > c.right + 0.5 || y < c.top - 0.5 || y > c.bottom + 0.5) return false;
      }
    }
    return true;
  };

  Q.audit = (scopeSel, vw) => {
    const scope = Q.scopeEl(scopeSel);
    const out = { scope: scopeSel, issues: [], counts: { elements: 0, buttons: 0, text: 0 }, docScrollWidth: document.documentElement.scrollWidth, bodyScrollWidth: document.body.scrollWidth };
    const add = (kind, msg) => out.issues.push({ kind, msg });
    if (out.docScrollWidth > vw) add('overflow', 'document scrollWidth ' + out.docScrollWidth + ' > ' + vw);
    if (out.bodyScrollWidth > vw) add('overflow', 'body scrollWidth ' + out.bodyScrollWidth + ' > ' + vw);
    if (!scope) { add('missing', 'scope not found: ' + scopeSel); return out; }
    if (scope.scrollWidth > vw + 1 && scope !== document.body && /(auto|scroll)/.test(getComputedStyle(scope).overflowX)) add('overflow', 'scope scrollWidth ' + scope.scrollWidth + ' > ' + vw);
    const all = [scope, ...scope.querySelectorAll('*')];
    for (const el of all) {
      if (!(el instanceof Element) || (el.closest('svg') && el.tagName.toLowerCase() !== 'svg')) continue;
      const r = el.getBoundingClientRect();
      const isBtn = Q.isBtn(el);
      if (!Q.visible(el)) continue;
      out.counts.elements++;
      const c = Q.clipX(el);
      if (c.right - c.left > 0.5 && (c.right > vw + 1 || c.left < -1)) add('overflow', Q.label(el) + ' extends to x ' + Math.round(c.left) + '..' + Math.round(c.right));
      if (isBtn) {
        out.counts.buttons++;
        if (el.closest('[data-vlead-hub]') && (r.width < 44 || r.height < 44))
          add('tap-target', Q.label(el) + ' measures ' + Math.floor(r.width) + '×' + Math.floor(r.height) + ', expected at least 44×44');
        if (r.right > vw + 1 || r.left < -1) add('button-bounds', 'control outside viewport: ' + Q.label(el) + ' x ' + Math.round(r.left) + '..' + Math.round(r.right));
        const s = getComputedStyle(el);
        if (/(hidden|clip)/.test(s.overflowX) && el.scrollWidth > el.clientWidth + 2) add('button-clip', 'control text clipped (' + el.scrollWidth + '>' + el.clientWidth + '): ' + Q.label(el));
        // clipped by an ancestor with overflow hidden, horizontally, while still partly visible
        if (c.right - c.left > 0.5 && (c.right < r.right - 2 || c.left > r.left + 2) && (r.right > vw + 1 || r.left < -1 || c.right - c.left < r.width - 2)) {
          if (c.right < r.right - 2 || c.left > r.left + 2) add('button-clip', 'control clipped by ancestor: ' + Q.label(el));
        }
      }
      if (Q.hasText(el) && el.tagName.toLowerCase() !== 'script' && el.tagName.toLowerCase() !== 'style') {
        const s = getComputedStyle(el);
        if (s.webkitTextFillColor === 'rgba(0, 0, 0, 0)') continue;
        let fg = Q.parse(s.color); if (!fg) continue;
        out.counts.text++;
        const bg = Q.bg(el); const op = Q.opacityChain(el);
        if (fg.a < 1) fg = Q.over(fg, bg);
        if (op < 1) fg = Q.over({ r: fg.r, g: fg.g, b: fg.b, a: op }, bg);
        const cr = Q.ratio(fg, bg);
        const fsz = parseFloat(s.fontSize), bold = +s.fontWeight >= 700;
        const large = fsz >= 24 || (bold && fsz >= 18.66) || isBtn;
        const need = large ? 3.0 : 4.5;
        const disabled = el.matches(':disabled') || !!el.closest('[disabled],.off,.dis,.locked');
        const letters = /[\p{L}\p{N}]/u.test(el.textContent || '');
        if (letters && cr < need && !bg.image) add(disabled ? 'contrast-disabled' : 'contrast', 'contrast ' + cr.toFixed(2) + ':1 < ' + need + ' (' + Math.round(fsz) + 'px): ' + Q.label(el));
      }
    }
    const btns = [...scope.querySelectorAll('button,[role=button],select,input')].filter(Q.visible).filter((b) => Q.isBtn(b) || b.tagName === 'SELECT' || b.tagName === 'INPUT');
    for (let i = 0; i < btns.length; i++) for (let j = i + 1; j < btns.length; j++) {
      const a = btns[i], b = btns[j]; if (a.contains(b) || b.contains(a)) continue;
      const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
      const ix = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left), iy = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top);
      if (ix > 2 && iy > 2) {
        const cx = (Math.max(ra.left, rb.left) + Math.min(ra.right, rb.right)) / 2;
        const cy = (Math.max(ra.top, rb.top) + Math.min(ra.bottom, rb.bottom)) / 2;
        if (cx < 0 || cy < 0 || cx > innerWidth || cy > innerHeight) continue;
        // Only a real overlap if both controls are painted at the intersection (ignore content scrolled behind a sticky header/footer).
        const top = document.elementFromPoint(cx, cy);
        if (!top) continue;
        const hitsA = a === top || a.contains(top);
        const hitsB = b === top || b.contains(top);
        if ((hitsA || hitsB) && Q.inClip(a, cx, cy) && Q.inClip(b, cx, cy)) add('button-overlap', 'controls overlap: ' + Q.label(a) + ' / ' + Q.label(b));
      }
    }
    // bottom nav overlap on clickable controls that are not inside a full-screen overlay
    const ft = document.querySelector('footer');
    const overlay = scopeSel === 'modal' || scopeSel === 'p4' || scopeSel === 'kp' || (scope && getComputedStyle(scope).position === 'fixed');
    if (!overlay && ft && Q.visible(ft)) {
      const fr = ft.getBoundingClientRect();
      btns.forEach((b) => {
        if (b.closest('footer')) return;
        const r = b.getBoundingClientRect();
        const cy = (r.top + r.bottom) / 2, cx = (r.left + r.right) / 2;
        if (cy >= fr.top && cy <= fr.bottom && r.bottom > 0 && r.top < innerHeight) {
          const top = document.elementFromPoint(cx, cy);
          if (top && ft.contains(top)) add('bottom-nav', 'control under bottom nav: ' + Q.label(b) + ' y ' + Math.round(r.top) + '..' + Math.round(r.bottom));
        }
      });
    }
    return out;
  };

  Q.modalInfo = () => {
    if (!Q.modalOpen()) return null;
    const box = document.getElementById('mbox') || document.getElementById('modal');
    const h = box.querySelector('h3,h2,.m-title,[data-title]');
    const tag = box.querySelector('.chip');
    const btns = [...box.querySelectorAll('button,[role=button]')].filter(Q.visible);
    let choice = btns.filter((b) => b.hasAttribute('data-i') || b.hasAttribute('data-choice') || b.classList.contains('choice'));
    if (!choice.length) choice = btns.filter((b) => b.textContent.trim() !== '☆' && !b.classList.contains('fav'));
    const r = box.getBoundingClientRect();
    return { title: (h ? h.textContent : box.textContent.slice(0, 60)).trim().replace(/\s+/g, ' '), tag: tag ? tag.textContent.trim() : '',
      buttons: btns.map((b) => b.textContent.trim().replace(/\s+/g, ' ')), choices: choice.map((b) => b.textContent.trim().replace(/\s+/g, ' ')),
      rect: { top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right) },
      text: box.innerText.slice(0, 400) };
  };
  Q.closeModal = () => {
    const box = document.getElementById('mbox');
    if (!Q.modalOpen() || !box) return false;
    const bs = [...box.querySelectorAll('button')].filter(Q.visible).filter((b) => !b.disabled);
    const b = bs.find((x) => /^\W*(close|back|back to cabinet|back to the roster|leave it|done)\W*$/i.test(x.textContent.trim())) || bs[bs.length - 1];
    if (b) { b.click(); return true; }
    document.getElementById('modal').classList.remove('on'); return true;
  };
  Q.screenTitle = (id) => { const el = document.getElementById(id); if (!el || !el.classList.contains('on')) return ''; const t = el.querySelector('.p4-top b'); return t ? t.textContent.trim() : ''; };
  Q.hubInfo = () => {
    const p4 = document.getElementById('p4scr');
    const hub = document.querySelector('[data-vlead-hub], #vlead-hub, [data-leadership-hub]');
    const title = Q.screenTitle('p4scr');
    const tabs = [...document.querySelectorAll('[data-vlead-tab]')].filter(Q.visible).map((b) => ({ id: b.getAttribute('data-vlead-tab'), label: b.textContent.trim().replace(/\s+/g, ' ') }));
    const legacyTabs = [...document.querySelectorAll('#p4scr button[data-pg]')].filter(Q.visible).map((b) => b.textContent.trim().replace(/\s+/g, ' '));
    const open = !!(p4 && p4.classList.contains('on'));
    const unified = !!(hub && Q.visible(hub)) || (open && /leadership/i.test(title) && !/ranks\s*&\s*politics/i.test(title));
    return { open, title, unified, tabs, legacyTabs, hub: !!hub };
  };
})(window.__lq);
`;

// ---------------------------------------------------------------- static leadership pop-up scan
const LEAD_RE = /kage|hokage|kazekage|mizukage|raikage|tsuchikage|council|anbu|succession|cabinet|clan politics|appoint|commander|leadership|the hat/i;
function plain(s) { return String(s || '').replace(/[^\p{L}\p{N} ]/gu, '').trim(); }
function isContinueOnly(choices) { return !!choices && choices.length === 1 && /^continue$/i.test(plain(choices[0])); }
function scanCalls(txt) {
  const out = [];
  const callRe = /\b(queueModal)\s*\(/g;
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
  let d = 1, j = from, q = null;
  for (; j < body.length && d > 0; j++) { const ch = body[j]; if (q) { if (ch === '\\') j++; else if (ch === q) q = null; continue; } if (ch === '"' || ch === "'" || ch === '`') { q = ch; continue; } if (ch === '[') d++; else if (ch === ']') d--; }
  return body.slice(from, j - 1);
}
function sourceFiles() {
  const files = [];
  const idx = path.join(ROOT, 'index.html');
  if (fs.existsSync(idx)) files.push(idx);
  const src = path.join(ROOT, 'src');
  if (fs.existsSync(src)) for (const f of fs.readdirSync(src)) if (f.endsWith('.js')) files.push(path.join(src, f));
  return files;
}
function staticLeadershipPopups() {
  const found = [];
  for (const file of sourceFiles()) {
    const txt = fs.readFileSync(file, 'utf8');
    const lineOf = (idx) => txt.slice(0, idx).split('\n').length;
    for (const c of scanCalls(txt)) {
      const body = c.body;
      const titleM = body.match(/title\s*:\s*(['"])((?:\\.|(?!\1).)*)\1/);
      const tagM = body.match(/tag\s*:\s*(['"])((?:\\.|(?!\1).)*)\1/);
      let title = titleM ? titleM[2] : '';
      const tag = tagM ? tagM[2] : '';
      if (!title) { const te = body.match(/title\s*:\s*([^,]{1,140})/); if (te) title = te[1].replace(/\s+/g, ' ').trim(); }
      if (!LEAD_RE.test(title + ' ' + tag)) continue;
      let choices = null, dynamic = false;
      const ci = body.search(/choices\s*:/);
      if (ci >= 0) {
        const arr = body.slice(ci).match(/^choices\s*:\s*\[/);
        if (arr) choices = bracketArray(body, ci + arr[0].length); else dynamic = true;
      } else dynamic = true;
      let n = null, labels = [];
      if (choices != null) {
        labels = [...choices.matchAll(/text\s*:\s*(['"])((?:\\.|(?!\1).)*)\1/g)].map((x) => x[2]);
        n = topLevelEntries(choices);
      }
      found.push({ file: path.relative(ROOT, file), line: lineOf(c.index), title: title || '(dynamic title)', tag, choices: n, labels, dynamic });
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

  console.log('Shindai leadership visual QA · 390x844 mobile · ' + branch + '@' + commit + (STRICT ? ' · STRICT' : ' · baseline mode'));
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
    const boot = await ev(`({api: typeof window.ShinobiLife==='object' && typeof ShinobiLife.newLife==='function', w: innerWidth, h: innerHeight, dpr: devicePixelRatio, touch: navigator.maxTouchPoints, lib: !!window.__lq})`);
    if (boot.api && boot.w === VW && boot.h === VH && boot.lib) pass('boot', 'index.html loaded at ' + boot.w + 'x' + boot.h + ' (dpr ' + boot.dpr + ', touch points ' + boot.touch + '), ShinobiLife API present, ' + errors.length + ' errors at boot');
    else fail('boot', 'boot check failed: ' + JSON.stringify(boot));

    let shotN = 0;
    async function shot(name) { await ev('__lq.dismissOverlays()'); if (!shotDir) return; shotN++; const r = await cdp.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(shotDir, String(shotN).padStart(2, '0') + '-' + name + '.png'), Buffer.from(r.data, 'base64')); }

    // Layout issues on the pre-rework scattered UI are reported as WARN so the baseline run stays green.
    // Once the unified hub is present, the same issues are FAIL.
    let hubMode = false;
    function reportAudit(area, a, opts) {
      const hardKinds = new Set(['overflow', 'button-bounds', 'button-clip', 'button-overlap', 'bottom-nav', 'tap-target', 'missing']);
      const hard = a.issues.filter((i) => hardKinds.has(i.kind));
      const contrast = a.issues.filter((i) => i.kind === 'contrast');
      const soft = a.issues.filter((i) => i.kind === 'contrast-disabled');
      const summary = a.counts.elements + ' elements, ' + a.counts.buttons + ' controls, ' + a.counts.text + ' text nodes, scrollWidth ' + a.docScrollWidth;
      const strictLayout = hubMode || (opts && opts.hub);
      if (!hard.length) pass(area, 'layout clean (' + summary + ')' + (contrast.length ? '; ' + contrast.length + ' contrast note(s)' : '') + (soft.length ? '; ' + soft.length + ' low-contrast disabled control(s), not counted' : ''));
      else {
        (strictLayout ? fail : warn)(area, hard.length + ' layout issue(s) (' + summary + ')');
        const seen = new Set();
        hard.forEach((i) => { const k = i.kind + i.msg; if (seen.has(k) || seen.size > 20) return; seen.add(k); console.log('    - ' + i.kind + ': ' + i.msg); });
      }
      if (contrast.length) {
        (strictLayout ? fail : warn)(area + ' contrast', contrast.length + ' low-contrast text/control(s)');
        contrast.slice(0, 6).forEach((i) => console.log('    - ' + i.msg));
      }
      if (VERBOSE) soft.slice(0, 5).forEach((i) => console.log('    ~ ' + i.msg));
      return hard.length;
    }
    async function auditScope(area, scope, name, opts) { await ev('__lq.dismissOverlays()'); const a = await ev(`__lq.audit(${JSON.stringify(scope)},${VW})`); reportAudit(area, a, opts); await shot(name); return a; }

    const livePopups = [];
    async function drainModals(flow, max) {
      const seen = [];
      for (let i = 0; i < (max || 12); i++) {
        const m = await ev('__lq.modalOpen()?__lq.modalInfo():null');
        if (!m) break;
        m.flow = flow; seen.push(m); livePopups.push(m);
        await ev('__lq.closeModal()'); await sleep(180);
      }
      return seen;
    }
    async function recordOpenModal(flow) {
      const m = await ev('__lq.modalOpen()?__lq.modalInfo():null');
      if (m) { m.flow = flow; livePopups.push(m); }
      return m;
    }

    async function startKage(name) {
      await ev(`(()=>{const G=ShinobiLife;G.newLife({name:${JSON.stringify(name || 'Daichi')},clan:'clan_nara',village:'village_konoha',sex:'m',by:40});const S=G.state();S.age=40;S.rank='kage';S.level=60;S.ryo=100000;S.villageStanding=70;if(window.P4)P4.ensure(S);if(window.ANBU3&&ANBU3.sync)try{ANBU3.sync();}catch(e){}G.setTab('ninja');return true;})()`);
      await sleep(450);
      await ev('__lq.dismissOverlays()');
      await drainModals('kage setup', 10);
    }
    async function openLeadership() {
      await ev(`(()=>{ try { if (window.VLEAD && VLEAD.open) { VLEAD.open(); return 'vlead'; } } catch(e) {}
        try { if (window.P4 && P4.open) { P4.open(); return 'p4'; } } catch(e) {}
        const b=[...document.querySelectorAll('button')].find(b=>/Leadership|Ranks & politics/.test(b.innerText||'') && b.getBoundingClientRect().width>0);
        if (b) { b.click(); return 'button'; } return 'none'; })()`);
      await sleep(400);
      return ev('__lq.hubInfo()');
    }

    // ---------------- scattered Kage UI inventory (baseline) + hub discovery
    await startKage('Daichi');
    const entries = {};
    for (const t of ['ninja', 'blood', 'war', 'people', 'life']) {
      await ev(`ShinobiLife.setTab(${JSON.stringify(t)})`); await sleep(280);
      await ev('__lq.dismissOverlays()');
      if (t === 'ninja') await ev(`(()=>{const b=[...document.querySelectorAll('#main button')].find(b=>b.innerText.trim()==='Village'); if(b) b.click();})()`);
      await sleep(200);
      entries[t] = await ev(`[...document.querySelectorAll('#main button')].filter(__lq.visible).map(b=>b.innerText.trim().replace(/\\s+/g,' ').slice(0,80)).filter(s=>/leadership|ranks & politics|anbu roster|clan politics|kage cabinet|kage powers|villages|forces/i.test(s))`);
    }
    info('scattered entry points', Object.entries(entries).map(([k, v]) => k + ': ' + (v.length ? v.join(' | ') : 'none')).join(' · '));
    await ev(`ShinobiLife.setTab('ninja')`); await sleep(250);
    await ev(`(()=>{const b=[...document.querySelectorAll('#main button')].find(b=>b.innerText.trim()==='Village'); if(b) b.click();})()`); await sleep(250);
    await auditScope('ninja village (Kage) layout', 'main', 'ninja-village-kage');

    let hub = await openLeadership();
    hubMode = !!hub.unified;
    if (hub.unified) pass('unified leadership hub', 'hub open: "' + hub.title + '" tabs: ' + (hub.tabs.map((t) => t.label).join(', ') || '(no data-vlead-tab)'));
    else if (hub.open) baselineWarn('unified leadership hub', 'READY / SKIP (pre-rework): leadership screen is still "' + hub.title + '"' + (hub.legacyTabs.length ? ' with sub-tabs ' + hub.legacyTabs.join(', ') : '') + '; no unified Leadership hub yet');
    else fail('unified leadership hub', 'could not open the leadership / Ranks & politics screen: ' + JSON.stringify(hub));

    if (hub.open) {
      await auditScope((hub.unified ? 'unified leadership hub' : 'ranks & politics') + ' layout', 'p4', hub.unified ? 'leadership-hub' : 'ranks-politics', { hub: hub.unified });
      if (hub.unified) {
        const tabs = hub.tabs.length ? hub.tabs : [];
        if (tabs.length < 2) fail('unified leadership hub tabs', 'hub opened but fewer than 2 sub-tabs were found');
        else pass('unified leadership hub tabs', tabs.length + ' hub tabs: ' + tabs.map((t) => t.label).join(', '));
        for (const tb of tabs) {
          await ev(`(()=>{const b=document.querySelector('[data-vlead-tab="${tb.id}"]'); if(b) b.click();})()`); await sleep(250);
          await auditScope('hub tab "' + tb.label + '" layout', 'p4', 'hub-tab-' + tb.id, { hub: true });
        }
        const dup = await ev(`(()=>{const t=(document.querySelector('#p4scr .p4-top b')||{}).textContent||''; return /ranks\\s*&\\s*politics/i.test(t);})()`);
        if (dup) fail('duplicate scattered panels', 'unified hub still titled Ranks & politics');
      } else {
        const pages = await ev(`[...document.querySelectorAll('#p4scr button[data-pg]')].map(b=>b.getAttribute('data-pg'))`);
        for (const p of pages) {
          await ev(`(()=>{const b=document.querySelector('#p4scr button[data-pg="${p}"]'); if(b) b.click(); const bd=document.querySelector('#p4scr .p4-body'); if(bd) bd.scrollTop=0;})()`); await sleep(220);
          await auditScope('ranks & politics · ' + p + ' layout', 'p4', 'p4-' + p);
        }
        // cabinet from ranks & politics
        await ev(`(()=>{const b=document.querySelector('#p4scr button[data-pg="rank"]'); if(b) b.click();})()`); await sleep(150);
      }
    }

    // ---------------- Village roster filters
    let roster = { present: false };
    if (hub.unified) {
      await ev(`(()=>{const b=document.querySelector('[data-vlead-tab="roster"]') || [...document.querySelectorAll('[data-vlead-tab]')].find(b=>/roster/i.test(b.textContent)); if(b) b.click();})()`); await sleep(300);
      roster = await ev(`(()=>{
        const root=document.getElementById('p4scr')||document.body;
        const filters=root.querySelector('[data-vlead-filters], [data-roster-filters], .roster-filters');
        const controls=[...(filters || root).querySelectorAll('[data-vlead-filter], [data-vlead-search], [data-roster-filter], select, input[type=search], .chip, [data-filter]')].filter(__lq.visible);
        const rows=[...root.querySelectorAll('[data-vlead-person], [data-roster-row], .roster-row')].filter(__lq.visible);
        const text=root.innerText||'';
        const present=!!filters || /village roster/i.test(text) || rows.length>0;
        const boxes=controls.map(el=>{const r=el.getBoundingClientRect(); return {l:Math.round(r.left), r:Math.round(r.right), w:Math.round(r.width), label:__lq.label(el)};});
        const rowBoxes=rows.slice(0,40).map(el=>{const r=el.getBoundingClientRect(); return {l:Math.round(r.left), r:Math.round(r.right), w:Math.round(r.width)};});
        return {present, filters:!!filters, controls:boxes, rows:rows.length, rowBoxes, text:text.slice(0,240)};
      })()`);
      if (roster.present) {
        pass('village roster filters', 'roster present; ' + roster.controls.length + ' filter/search control(s), ' + roster.rows + ' visible row(s)');
        const wide = [...roster.controls, ...roster.rowBoxes].filter((b) => b.r > VW + 1 || b.l < -1);
        if (wide.length) fail('village roster filters', wide.length + ' filter control(s) or row(s) extend past 390px');
        else pass('village roster fit', 'filter controls and roster rows fit within 390px');
        await auditScope('village roster layout', 'p4', 'village-roster', { hub: true });
        const responsive = await ev(`(()=>{
          const filters=[...document.querySelectorAll('[data-vlead-filter]')];
          const input=document.querySelector('[data-vlead-search]');
          if(filters.length!==3 || new Set(filters.map(f=>Math.round(f.getBoundingClientRect().top))).size!==1) return 'clan, rank and division must fit a single row';
          if(!input) return 'search field missing';
          input.focus();
          for(const ch of 'Daichi'){
            input.value+=ch;
            input.dispatchEvent(new Event('input',{bubbles:true}));
            if(document.activeElement!==input) return 'search lost keyboard focus';
          }
          if(!document.querySelector('[data-vlead-person]')?.innerText.includes('Daichi')) return 'player missing after search';
          document.querySelector('[data-vlead-reset]')?.click();
          if(document.querySelector('[data-vlead-search]').value) return 'clear failed';
          return '';
        })()`);
        if(responsive) fail('roster controls', responsive);
        else pass('roster controls', 'single filter row, multi-character search and clear');
        // exercise a filter if a select exists
        const changed = await ev(`(()=>{const s=document.querySelector('[data-vlead-filter]'); if(!s) return false; if(s.tagName==='SELECT' && s.options.length>1){ s.selectedIndex=1; s.dispatchEvent(new Event('change',{bubbles:true})); return s.value; } s.click(); return true;})()`);
        if (changed) { await sleep(250); await auditScope('village roster (filtered) layout', 'p4', 'village-roster-filtered', { hub: true }); }
      } else baselineWarn('village roster filters', 'unified hub is present but no Village Roster filters were found');
    } else {
      baselineWarn('village roster filters', 'READY / SKIP (pre-rework): no Village Roster with filters on this build');
    }

    // ---------------- ANBU roster + clan negotiation
    await ev(`(()=>{const p=document.getElementById('p4scr'); if(p) p.classList.remove('on');})()`);
    await ev(`ShinobiLife.setTab('ninja')`); await sleep(250);
    await drainModals('before anbu', 6);
    const anbuOpened = await ev(`(()=>{
      const b=[...document.querySelectorAll('button')].find(b=>/ANBU roster/i.test(b.innerText||'') && b.getBoundingClientRect().width>0);
      if(b) b.click();
      const hubBtn=document.querySelector('#p4scr.on [data-vlead-act="anbu-roster"]');
      if(hubBtn){ hubBtn.click(); return 'hub'; }
      return 'none';
    })()`);
    await sleep(400);
    let modal = await recordOpenModal('anbu roster');
    if (modal && /anbu roster/i.test(modal.title)) {
      pass('ANBU roster modal', 'opened via ' + anbuOpened + ': "' + modal.title + '" [' + modal.choices.length + ' controls]');
      await auditScope('ANBU roster modal layout', 'modal', 'anbu-roster');
      await ev(`(()=>{const b=[...document.querySelectorAll('#mbox button')].find(b=>/Recruit to ANBU/i.test(b.textContent) && /^\\s*➕/.test(b.textContent)); if(b) b.click();})()`);
      await sleep(350);
    } else {
      info('ANBU roster modal', 'roster modal not opened via ' + anbuOpened + (modal ? ' (saw "' + modal.title + '")' : ''));
    }

    let negotiation = null;
    for (let k = 0; k < 22 && !negotiation; k++) {
      const m = await ev('__lq.modalOpen()?__lq.modalInfo():null');
      if (!m) break;
      m.flow = 'anbu recruit'; livePopups.push(m);
      if (/negotiate|clan negotiation/i.test(m.title + ' ' + m.tag)) { negotiation = m; break; }
      if (/recruit to anbu/i.test(m.title) && /recruit/i.test(m.title)) {
        const n = await ev(`(()=>{const bs=[...document.querySelectorAll('#mbox button[data-a3="recruit"], #mbox [data-vlead-act="recruit"]')].filter(__lq.visible); if(!bs.length) return 0; bs[0].click(); return bs.length;})()`);
        await sleep(280);
        if (!n) break;
        continue;
      }
      if (/recruited|refused/i.test(m.title)) {
        await ev(`(()=>{const bs=[...document.querySelectorAll('#mbox button')].filter(__lq.visible); const b=bs.find(b=>/roster|back/i.test(b.textContent))||bs[0]; if(b) b.click();})()`);
        await sleep(250);
        const mm = await ev('__lq.modalOpen()?__lq.modalInfo():null');
        if (mm && /roster/i.test(mm.title)) {
          await ev(`(()=>{const b=[...document.querySelectorAll('#mbox button')].find(b=>/Recruit to ANBU/i.test(b.textContent)); if(b) b.click();})()`);
          await sleep(250);
        }
        continue;
      }
      break;
    }
    // phase 2 pending negotiation button
    if (!negotiation) {
      const openedNeg = await ev(`(()=>{const b=document.querySelector('[data-vlead-act="open_neg"]'); if(!b) return false; b.click(); return true;})()`);
      await sleep(300);
      if (openedNeg) negotiation = await recordOpenModal('clan negotiation');
    }
    if (negotiation) {
      const nChoices = (negotiation.choices || []).filter((c) => !/^\W*(close)\W*$/i.test(plain(c)));
      pass('ANBU / clan negotiation modal', '"' + negotiation.title + '" with ' + negotiation.choices.length + ' button(s): ' + negotiation.choices.join(' | '));
      if (negotiation.rect && (negotiation.rect.left < -1 || negotiation.rect.right > VW + 1 || negotiation.rect.top < -1 || negotiation.rect.bottom > VH + 1)) fail('ANBU / clan negotiation modal', 'modal outside 390x844: ' + JSON.stringify(negotiation.rect));
      if (isContinueOnly(negotiation.choices)) baselineWarn('ANBU / clan negotiation modal', 'negotiation pop-up is a single Continue button');
      else if (nChoices.length < 2) warn('ANBU / clan negotiation modal', 'negotiation has fewer than 2 choices');
      await auditScope('ANBU / clan negotiation layout', 'modal', 'anbu-negotiation', { hub: hubMode });
    } else {
      baselineWarn('ANBU / clan negotiation modal', 'no ANBU negotiation or clan negotiation modal opened in the live run');
    }
    await drainModals('after negotiation', 8);

    // ---------------- Executive decisions (Kage cabinet and hub executive actions)
    await startKage('Daichi');
    hub = await openLeadership();
    hubMode = hubMode || !!hub.unified;
    let executive = null;
    if (hub.unified) { await ev(`(()=>{const b=document.querySelector('[data-vlead-tab="kage"]'); if(b) b.click();})()`); await sleep(250); }
    const cab = await ev(`(()=>{
      const b=document.getElementById('cab-open') || document.querySelector('[data-vlead-act="cabinet"]') || [...document.querySelectorAll('button')].find(b=>/Kage cabinet/i.test(b.innerText||'') && b.getBoundingClientRect().width>0);
      if(!b) return false; b.click(); return true;
    })()`);
    await sleep(350);
    executive = await recordOpenModal('kage cabinet');
    if (executive && /cabinet|executive/i.test(executive.title + ' ' + executive.tag)) {
      const choices = executive.choices.filter((c) => !/^\W*close\W*$/i.test(plain(c)));
      if (isContinueOnly(executive.choices)) baselineWarn('executive decisions', 'Kage cabinet is a single Continue-only pop-up');
      else if (choices.length >= 2) pass('executive decisions', '"' + executive.title + '" offers ' + choices.length + ' decisions: ' + choices.join(' | '));
      else warn('executive decisions', '"' + executive.title + '" has fewer than 2 decision buttons');
      await auditScope('executive decisions layout', 'modal', 'kage-cabinet', { hub: hubMode });
      // open council appointments (executive appointments)
      const sub = await ev(`(()=>{const b=[...document.querySelectorAll('#mbox button')].find(b=>/Council, ANBU and succession|appointment/i.test(b.textContent)); if(!b) return false; b.click(); return true;})()`);
      await sleep(300);
      if (sub) {
        const sm = await recordOpenModal('cabinet appointments');
        if (sm) {
          info('executive appointments', '"' + sm.title + '" [' + sm.choices.length + ']: ' + sm.choices.slice(0, 8).join(' | '));
          await auditScope('executive appointments layout', 'modal', 'cabinet-appointments', { hub: hubMode });
        }
      }
    } else if (hub.unified) {
      const execText = await ev(`(()=>{const s=document.getElementById('p4scr'); return s?s.innerText:'';})()`);
      if (/executive|appoint|policy|cabinet/i.test(execText)) {
        pass('executive decisions', 'executive actions are present inside the Leadership hub');
        await auditScope('executive decisions (hub) layout', 'p4', 'hub-executive', { hub: true });
      } else baselineWarn('executive decisions', 'no Kage cabinet or executive decision surface found in the Leadership hub');
    } else {
      baselineWarn('executive decisions', 'Kage cabinet did not open' + (cab ? '' : ' (no cabinet button)'));
    }
    await drainModals('after cabinet', 8);

    // clan politics screen (scattered executive/clan surface)
    await ev(`(()=>{const p=document.getElementById('p4scr'); if(p){p.classList.remove('on');}})()`);
    await ev(`ShinobiLife.setTab('blood')`); await sleep(300);
    const kp = await ev(`(()=>{try{ if(window.KP && KP.open){ KP.open(); return 'api'; } }catch(e){} const b=document.querySelector('[data-kp="open"], [data-vlead-act="clanpol"]'); if(b){ b.click(); return 'button'; } return 'none';})()`);
    await sleep(350);
    const kpOpen = await ev(`(()=>{const e=document.getElementById('kpscr'); return !!(e && e.classList.contains('on'));})()`);
    if (kpOpen) {
      pass('clan politics screen', 'opened via ' + kp);
      await auditScope('clan politics layout', 'kp', 'clan-politics');
      await ev(`(()=>{const e=document.getElementById('kpscr'); if(e) e.classList.remove('on');})()`);
    } else info('clan politics screen', 'Clan politics screen not opened (' + kp + ')');

    // ---------------- Jōnin Council succession
    let successionView = false;
    await startKage('Daichi');
    hub = await openLeadership();
    if (hub.unified) {
      // open the seat by stepping down through the API (the button uses window.confirm)
      await ev(`(()=>{try{ if(window.P4 && P4.stepDown) P4.stepDown(); }catch(e){} })()`);
      await sleep(400);
      // succession pop-ups may appear; record them but also look for a hub view
      for (let i = 0; i < 6; i++) {
        const m = await ev('__lq.modalOpen()?__lq.modalInfo():null');
        if (!m) break;
        m.flow = 'succession'; livePopups.push(m);
        await auditScope('succession pop-up "' + m.title.slice(0, 40) + '" layout', 'modal', 'succession-popup-' + i);
        const btns = m.choices || [];
        const pick = btns.findIndex((c) => /vote for|do not stand|continue|stand/i.test(c));
        await ev(`(()=>{const bs=[...document.querySelectorAll('#mbox button')].filter(__lq.visible); if(!bs.length) return; bs[${Math.max(0, 0)}].click();})()`);
        await sleep(250);
        void pick;
      }
      hub = await openLeadership();
      const succTab = await ev(`(()=>{const b=[...document.querySelectorAll('[data-vlead-tab]')].find(b=>/succession/i.test(b.textContent) || b.getAttribute('data-vlead-tab')==='succession'); if(b){ b.click(); return b.textContent.trim(); } const sec=document.querySelector('[data-vlead-sec="succession"]'); return sec?'section':'';})()`);
      await sleep(250);
      const succText = await ev(`(()=>{const s=document.getElementById('p4scr'); return s&&s.classList.contains('on')?s.innerText:'';})()`);
      if (succTab || /kage succession|jönin council|jonin council/i.test(succText)) {
        successionView = true;
        pass('jōnin council succession view', 'succession view rendered' + (succTab ? ' (' + succTab + ')' : ''));
        await auditScope('jōnin council succession layout', 'p4', 'succession-view', { hub: true });
      }
    }
    if (!successionView) {
      // baseline succession is a pop-up flow, not a view
      await ev(`(()=>{const G=ShinobiLife;G.newLife({name:'Shika',clan:'clan_nara',village:'village_konoha',sex:'m',by:40});const S=G.state();S.age=32;S.rank='jonin';S.level=55;S.villageStanding=85;S.rep=80;if(window.P4)P4.ensure(S);G.setTab('ninja');return true;})()`);
      await sleep(400); await ev('__lq.dismissOverlays()'); await drainModals('jonin setup', 8);
      const trig = await ev(`(()=>{try{ const S=ShinobiLife.state(); const y=ShinobiLife.curYear(); const seat=S.pol&&S.pol.seat; if(window.P4&&P4.succeed){ P4.succeed(y, null, seat||{id:null,n:(S.pol&&S.pol.kage)||'Hokage',t:'Hokage'}, 'died'); return 'succeed'; } return 'no succeed'; }catch(e){ return 'err '+e; }})()`);
      await sleep(400);
      const flow = [];
      for (let i = 0; i < 8; i++) {
        const m = await ev('__lq.modalOpen()?__lq.modalInfo():null');
        if (!m) break;
        m.flow = 'succession'; flow.push(m); livePopups.push(m);
        await auditScope('succession pop-up "' + m.title.slice(0, 42) + '" layout', 'modal', 'succession-popup-' + i);
        await ev(`(()=>{const bs=[...document.querySelectorAll('#mbox button')].filter(__lq.visible).filter(b=>!b.disabled); if(!bs.length) return; const b=bs.find(x=>/stand as candidate/i.test(x.textContent))||bs.find(x=>/vote for/i.test(x.textContent))||bs[0]; b.click();})()`);
        await sleep(280);
      }
      if (flow.length) info('succession pop-ups (live)', trig + ' → ' + flow.map((m) => '"' + m.title + '" [' + m.choices.join(' / ') + ']').join(' → '));
      const viewNow = await ev(`(()=>{const t=document.body.innerText||''; const tab=[...document.querySelectorAll('[data-vlead-tab]')].some(b=>/succession/i.test(b.textContent)); return tab || !!document.querySelector('[data-vlead-sec="succession"], [data-succession-view]');})()`);
      if (viewNow) { successionView = true; pass('jōnin council succession view', 'succession view present'); }
      else baselineWarn('jōnin council succession view', 'READY / SKIP (pre-rework): succession is a pop-up flow (' + (flow.map((m) => m.title).join(' → ') || 'no pop-up') + '), not a Jōnin Council Succession view');
    }

    // ---------------- Continue-only detector
    const liveLead = livePopups.filter((m) => LEAD_RE.test((m.title || '') + ' ' + (m.tag || '')));
    const liveCont = liveLead.filter((m) => isContinueOnly(m.choices));
    info('continue-only detector (live)', liveLead.length + ' leadership pop-ups inspected live, ' + liveCont.length + ' single-button Continue-only');

    const defs = staticLeadershipPopups();
    const isCont = (d) => d.choices === 1 && d.labels.length === 1 && /^continue$/i.test(plain(d.labels[0]));
    const statCont = defs.filter(isCont);
    // de-duplicate identical title+file+line across bundle and src by title+line? keep both but collapse same title+label if same source line content. Report unique by file:line.
    info('continue-only detector (static)', defs.length + ' leadership pop-up definitions scanned; ' + statCont.length + ' literal single-button Continue-only; ' + defs.filter((d) => d.dynamic).length + ' with dynamic choices');
    if (liveCont.length || statCont.length) {
      baselineWarn('continue-only leadership pop-ups', liveCont.length + ' live + ' + statCont.length + ' static single-button Continue-only leadership pop-up(s)');
      [...new Set(liveCont.map((m) => '"' + m.title + '" (live, ' + m.flow + ')'))].forEach((s) => console.log('    - ' + s));
      statCont.forEach((d) => console.log('    - "' + d.title + '"' + (d.tag ? ' [' + d.tag + ']' : '') + ' (' + d.file + ':' + d.line + ')'));
    } else pass('continue-only leadership pop-ups', 'no single-button Continue-only leadership pop-ups found (live or static)');


    // ---------------- runtime health
    await sleep(300);
    if (!errors.length) pass('runtime health', 'zero console.error and zero uncaught page errors across the run');
    else { fail('runtime health', errors.length + ' runtime error(s)'); [...new Set(errors)].slice(0, 10).forEach((e) => console.log('    - ' + e)); }

    const fails = results.filter((r) => r.status === 'FAIL').length;
    const warns = results.filter((r) => r.status === 'WARN').length;
    console.log('');
    console.log('Summary: ' + results.filter((r) => r.status === 'PASS').length + ' PASS, ' + warns + ' WARN, ' + baseline.length + ' baseline warning(s)' + (STRICT ? ' (counted as FAIL in --strict)' : '') + ', ' + fails + ' FAIL · ' + ((Date.now() - t0) / 1000).toFixed(1) + 's' + (shotDir ? ' · screenshots in ' + shotDir : ''));
    if (baseline.length && !STRICT) console.log('Baseline warnings do not fail this run; rerun with --strict (for leadership-rework validation) to treat them as failures.');
    console.log(fails ? 'RESULT FAIL' : 'RESULT PASS');
    cleanup(fails ? 1 : 0);
  } catch (e) {
    console.error('HARNESS ERROR: ' + (e && e.stack || e));
    cleanup(2);
  }
})();
