// Targeted verification for Release C (Bug & Regression Sweep) — all 7 items.
const fs = require('fs'), path = require('path'), vm = require('vm');
const APP = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(APP, 'index.html'), 'utf8');
const sc = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
function mkEl() {
  return {
    innerHTML: '', textContent: '', value: '', style: {},
    classList: { add() {}, remove() {}, toggle() {} },
    querySelectorAll() { return []; }, querySelector() { return null; },
    getAttribute() { return null; }, insertAdjacentHTML() {}
  };
}
const els = {}, store = {};
const ctx = {
  console, Math, JSON, Date, setTimeout, clearTimeout, confirm: () => true,
  document: { getElementById: id => els[id] || (els[id] = mkEl()), querySelectorAll: () => [], addEventListener() {} },
  localStorage: { getItem: k => k in store ? store[k] : null, setItem: (k, v) => { store[k] = String(v); } }
};
ctx.window = ctx; ctx.SL_HEADLESS = true; ctx.SL_AUTO = true; ctx.SL_NO_NEWLIFE = true;
vm.createContext(ctx);
vm.runInContext(sc[0], ctx);
vm.runInContext(sc[1], ctx);
ctx.SL_DEBUG = true;

const G = ctx.ShinobiLife, D = ctx.SHINOBI_DATA, P4 = ctx.P4, W = ctx.SLWars;
const fail = m => { console.error('SMOKE-RELEASE-C FAIL: ' + m); process.exit(1); };
const ok = (c, m) => { if (!c) fail(m); };

// --- 1. src/anbumiss.js: KP.clanRefusesAnbu hard refusal + legacy ANBU mission log ---
{
  G.newLife({ name: 'A3', clan: 'clan_senju', village: 'village_konoha', sex: 'm', by: 50 });
  const S = G.state(); S.age = 24; S.rank = 'jonin'; S.level = 45;
  P4.ensure(S); S.anbu = { rank: 3, codename: 'Hawk', mask: 'hawk', missions: 15, story: 0 };
  S.posts = ['anbu_cmdr'];
  ctx.ANBU3.sync();
  const cands = ctx.ANBU3.candidates().filter(c => c.clan && c.clan !== 'clanless');
  ok(cands.length > 0, '1a: no clan candidates for ANBU3 test');
  const target = cands[0];
  let refCalls = 0;
  ctx.KP = {
    clanRefusesAnbu: id => { refCalls++; return id === target.clan; },
    onAnbuRecruit: () => true,
    onDecision: () => true
  };
  for (let i = 0; i < 50; i++) {
    const r = ctx.ANBU3.recruit(target.id);
    ok(r && r.refused === true, '1a: KP.clanRefusesAnbu was bypassed on attempt ' + (i + 1));
  }
  ok(refCalls >= 50, '1a: KP.clanRefusesAnbu not called on every attempt');
  const forced = ctx.ANBU3.recruit(target.id, 'accept');
  ok(forced && forced.ok === true, '1a: force=accept should still work');
  delete ctx.KP;

  // 1b: legacy ANBU mission acceptance logs consistently
  S.pol.am = 0; S.pol.amYear = G.curYear(); S.anbu.story = 0;
  const off = ctx.ANBU2.offer({ legacy: 1 });
  ok(off && off.legacy === 1, '1b: legacy offer not returned');
  const lg0 = S.log.length;
  ctx.ANBU2.accept(off);
  const added = S.log.slice(lg0).map(l => l.t).join(' | ');
  ok(/accepted the ANBU squad mission/i.test(added), '1b: legacy accept did not log acceptance: ' + added);
  console.log('1 anbumiss.js (50/50 KP.clanRefusesAnbu hard refusal + legacy accept log): OK');
}

// --- 2. src/game.js & src/eras.js: ww2 birth year = 24, all 4 w2_* chapters reachable ---
{
  ok(Array.isArray(ctx.ERA_PICK), '2: window.ERA_PICK not exposed');
  const ww2 = ctx.ERA_PICK.find(e => e.id === 'ww2');
  ok(ww2 && ww2.by === 24, '2: ww2 birth year should be 24, got ' + (ww2 && ww2.by));
  const E = G.eras;
  const w2Ids = ['w2_front', 'w2_sannin', 'w2_chiyo', 'w2_uzu_ref'];
  for (const cid of w2Ids) {
    const ch = E.ch.find(x => x.id === cid);
    ok(ch, '2: missing chapter ' + cid);
    const v = ch.v ? ch.v[0] : 'village_konoha';
    const cl = D.clans.find(x => x.villages.some(q => q.id === v)) || D.clans[0];
    G.newLife({ name: 'W2', clan: cl.id, village: v, sex: 'm', by: ww2.by });
    const S = G.state(); S.village = v; S.wars = {}; S.uz = null; S.rank = 'chunin'; S.level = 30;
    let reachable = false;
    for (let y = ch.y[0]; y <= ch.y[1]; y++) {
      S.age = y - S.by;
      if (E.ok(ch, y)) { reachable = true; break; }
    }
    ok(reachable, '2: chapter ' + cid + ' not reachable from ww2 by=' + ww2.by);
  }
  console.log('2 eras.js / ERA_PICK (ww2 by=24, all 4 w2_* chapters reachable): OK');
}

// --- 3. src/warfoes.js: Ebizō in Suna, Konan deduped to char_konan ---
{
  const WF = ctx.WF;
  const ebizo = WF.by['wf_ebizo'];
  ok(ebizo && ebizo.v === 'village_suna', '3: wf_ebizo should be in village_suna, got ' + (ebizo && ebizo.v));
  ok(!WF.by['wf_konan'] || WF.by['wf_konan'] === WF.by['char_konan'], '3: wf_konan must be absent or only Release A alias of char_konan (no duplicate entry)');
  const konan = WF.by['char_konan'];
  ok(konan && konan.cid === 'char_konan' && konan.v === 'village_ame', '3: char_konan missing or wrong village');
  G.newLife({ name: 'WF', clan: 'clan_senju', village: 'village_konoha', sex: 'm', by: 40 });
  const S = G.state(); S.age = 20;
  ok(WF.alive(konan, 60) === true, '3: char_konan should be alive in year 60 before kill');
  S.killed = S.killed || {}; S.killed['char_konan'] = 58;
  ok(WF.alive(konan, 60) === false, '3: killed char_konan still considered alive in warfoes');
  console.log('3 warfoes.js (Ebizō -> Suna, Konan deduped to char_konan + kill sync): OK');
}

// --- 4. Dead-spouse guards (family.js, fame.js, cleanup.js) ---
{
  G.newLife({ name: 'DS', clan: 'clan_nara', village: 'village_konoha', sex: 'm', by: 50 });
  const S = G.state(); S.age = 24;
  S.partner = { id: 'p1', name: 'Dead Spouse', clan: 'clan_nara', village: 'village_konoha', age: 24, alive: false, status: 'married', blood: { clan_nara: 100 }, rel: 80, kg: [], traits: [] };
  S.kids = [];
  const h = G.peopleTab ? G.peopleTab() : (G.setTab && G.setTab('people'), (els.view && els.view.innerHTML) || (els.main && els.main.innerHTML) || '');
  ok(!/You are married; children may come/.test(h), '4a: family.js treated dead married partner as alive');
  S.partner = { id: 'p2', name: 'Dead Date', clan: 'clan_nara', village: 'village_konoha', age: 24, alive: false, status: 'dating', blood: { clan_nara: 100 }, rel: 80, kg: [], traits: [] };
  G.fam.marry(true);
  ok(S.partner.status === 'dating', '4b: marry() married a dead partner');
  if (G.peopleTab) G.peopleTab(); else if (G.setTab) G.setTab('people');
  ok(S.partner.status === 'dating', '4b: cleanup famPeopleHTML() auto-married a dead dating partner');
  G.ageUp();
  ok(!S.partner || S.partner.id !== 'p2' || S.partner.status !== 'married', '4b: cleanup ageUp() auto-married a dead dating partner');
  S.partner = { id: 'p3', name: 'GhostName Last', clan: 'clan_nara', village: 'village_konoha', age: 25, alive: false, status: 'married', blood: {}, rel: 80, kg: [], traits: [] };
  const lg0 = S.log.length;
  for (let i = 0; i < 20; i++) { if (ctx.Fame && ctx.Fame.gossip) ctx.Fame.gossip(); }
  const gossipText = S.log.slice(lg0).map(l => l.t).join(' ');
  ok(!/GhostName/.test(gossipText), '4c: fame.js leaked dead partner name in gossip');
  console.log('4 dead-spouse guards (family.js, fame.js, cleanup.js): OK');
}

// --- 5. src/early.js: fallen indicator in earlyCard() ---
{
  G.newLife({ name: 'EL', clan: 'clan_nara', village: 'village_konoha', sex: 'm', by: 50 });
  const S = G.state(); S.age = 13; S.rank = 'genin';
  S.team = {
    y: 62, result: 'pass',
    sensei: { id: 'g_sensei', name: 'Jōnin Taro', canon: 0, dead: true },
    mates: [
      { id: 'g_mate0', name: 'Alive Mate', canon: 0, rel: 50 },
      { id: 'g_mate1', name: 'Fallen Mate', canon: 0, rel: 50, dead: true }
    ]
  };
  const card = ctx.EarlyLife.card();
  ok(card.includes('✝') && card.includes('class="fallen"'), '5: earlyCard() missing fallen indicator');
  ok(/class="fallen"[^>]*>Jōnin Taro<\/span>\s*<span title="Fallen">✝<\/span>/.test(card), '5: dead sensei not marked fallen');
  ok(/class="fallen"[^>]*>Fallen Mate<\/span>\s*<span title="Fallen">✝<\/span>/.test(card), '5: dead teammate not marked fallen');
  ok(!/class="fallen"[^>]*>Alive Mate/.test(card), '5: living teammate falsely marked fallen');
  console.log('5 early.js (fallen indicator ✝ for dead sensei & teammates, alive unmarked): OK');
}

// --- 6. src/clanhead.js: overthrow duel scaling + 3-stage Coup preserved ---
{
  let wins = 0;
  for (let i = 0; i < 20; i++) {
    G.newLife({ name: 'CH' + i, clan: 'clan_hyuga', village: 'village_konoha', sex: 'm', by: 40 });
    const S = G.state(); S.age = 30; S.rank = 'jonin'; S.level = 65; S.clanStanding = 20; S.actions = 5;
    P4.ensure(S); S.pol.mf = 0; G.mt.ensure();
    Object.keys(S.mast).forEach(k => S.mast[k].lv = 5);
    for (let k = 0; k < 3; k++) G.clanNodes(S.clan).forEach(n => { if (G.nodeVisible(n) && !G.learnways.rule(n)) G.learnways.raw(n.id); }); // the whole tree at once: this is about the duel, not about the lessons
    P4.overthrow();
    if (G.clan.isHead()) wins++;
  }
  ok(wins >= 4, '6: Lv 65 overthrow winrate too low (' + wins + '/20)');
  ok(G.clan.acts.some(a => a[0] === 'coup'), '6: coup action missing');
  console.log('6 clanhead.js (Lv 65 overthrow wins ' + wins + '/20, Coup preserved): OK');
}

// --- 7a. src/wars.js: Non-Konoha Kage war decisions ---
{
  const villages = [
    ['village_suna', 'Kazekage', 'Sunagakure'],
    ['village_kiri', 'Mizukage', 'Kirigakure'],
    ['village_iwa', 'Tsuchikage', 'Iwagakure'],
    ['village_kumo', 'Raikage', 'Kumogakure'],
    ['village_konoha', 'Hokage', 'Konoha']
  ];
  for (const [vid, title] of villages) {
    const cl = D.clans.find(x => x.villages.some(q => q.id === vid)) || D.clans[0];
    G.newLife({ name: 'K_' + title, clan: cl.id, village: vid, sex: 'm', by: 10 });
    const S = G.state(); S.village = vid; S.age = 30; S.rank = 'kage'; S.rep = 200;
    P4.ensure(S);
    ok(W.isHokage() === true, '7a: isHokage() false for ' + title + ' (' + vid + ')');
    const origR = ctx.Math.random;
    ctx.Math.random = () => 0;
    const rec = W.decide('ww2', 'peace', 40);
    ctx.Math.random = origR;
    ok(rec && rec.out === 'peace' && rec.kt === title, '7a: wDecide peace did not record title ' + title);
    const lines = G.worldLines(40).join(' | ');
    ok(lines.includes('negotiated by the ' + title), '7a: warLines missing "negotiated by the ' + title + '": ' + lines);
    let modalTitle = '';
    W.spy(m => { modalTitle = m.title || ''; });
    W.offer(W.at(40) || { id: 'ww2', n: 'Second Shinobi World War', s: 36, e: 44 }, 40);
    W.spy(null);
    ok(modalTitle.includes(title + ' decision'), '7a: offer modal title missing "' + title + ' decision": ' + modalTitle);
  }
  G.newLife({ name: 'NK', clan: 'clan_nara', village: 'village_suna', sex: 'm', by: 10 });
  const SN = G.state(); SN.village = 'village_suna'; SN.age = 30; SN.rank = 'jonin'; P4.ensure(SN);
  ok(W.isHokage() === false, '7a: non-Kage got isHokage() === true');
  console.log('7a wars.js (all 5 Great Village Kages get village-specific war decisions & outcomes): OK');
}

// --- 7b. src/game.js: Someone special respects hasPartner() ---
{
  const srcGame = fs.readFileSync(path.join(APP, 'src', 'game.js'), 'utf8');
  ok(/if\(S\.age<16\|\|S\.flags\.partner\|\|\(typeof hasPartner==='function'&&hasPartner\(\)\)\)return 0;queueModal\(\{title:'Someone special'/.test(srcGame),
    '7b: Someone special missing hasPartner() guard');
  G.newLife({ name: 'SS', clan: 'clan_nara', village: 'village_konoha', sex: 'm', by: 50 });
  const S = G.state(); S.age = 22; S.flags.partner = null;
  S.partner = { id: 'p_alive', name: 'Living Spouse', clan: 'clan_nara', village: 'village_konoha', age: 22, alive: true, status: 'married', blood: {}, rel: 90, kg: [], traits: [] };
  let fired = false;
  for (let i = 0; i < 60; i++) {
    const lg = S.log.length;
    ctx.randomLife && ctx.randomLife();
    if (S.log.slice(lg).some(l => /started dating|turned you down/.test(l.t))) fired = true;
  }
  ok(!fired, '7b: Someone special fired while player has a living partner');
  console.log('7b game.js (Someone special respects hasPartner()): OK');
}

console.log('SMOKE-RELEASE-C ALL 7 ITEMS OK');
