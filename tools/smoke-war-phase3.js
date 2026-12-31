// War Rework Phase 3 smoke test: Roles That Change By Rank
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const APP = path.join(__dirname, '..');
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
  console, Math, JSON, Date, setTimeout, clearTimeout,
  confirm: () => true,
  document: { getElementById: id => els[id] || (els[id] = mkEl()), querySelectorAll: () => [], addEventListener() {}, removeEventListener() {}, createElement: () => mkEl() },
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
const WR = ctx.WAR_ROLES;
const P4 = ctx.P4;
let passed = 0;

function assert(cond, msg) {
  if (!cond) {
    console.error('SMOKE-WAR-PHASE3 FAIL: ' + msg);
    process.exit(1);
  }
  passed++;
}

assert(WR && typeof WR.performDuty === 'function', 'window.WAR_ROLES exposed');
assert(G.warRoles === WR, 'ShinobiLife.warRoles attached');

function startWarLife(opts) {
  // Default: year 46 (Second Shinobi World War active: 44-50)
  const targetYear = opts.year || 46;
  const age = opts.age || 18;
  G.newLife({
    name: opts.name || 'Tester',
    clan: opts.clan || 'clanless',
    village: opts.village || 'village_konoha',
    sex: 'm',
    by: targetYear - age
  });
  const S = G.state();
  S.age = age;
  S.rank = opts.rank || 'genin';
  S.level = opts.level || 15;
  S.health = 100;
  S.ryo = 50000;
  S.learned = opts.learned ? Object.assign({}, opts.learned) : {};
  S.kg = opts.kg ? Object.assign({}, opts.kg) : {};
  S.posts = opts.posts ? opts.posts.slice() : [];
  S.anbu = opts.anbu || null;
  S.squad = opts.squad || null;
  if (P4 && P4.ensure) P4.ensure(S);
  return S;
}

// 1. GENIN: messages, carrying wounded, guarding supply lines
{
  const S = startWarLife({ name: 'GeninRun', rank: 'genin', age: 13, year: 46 });
  const wars = WR.activeWars(S);
  assert(wars.length > 0 && wars[0].k === 'c:ww2', 'WW2 active at year 46');
  const wk = wars[0].k, fv = wars[0].fronts[0];
  const ids = WR.availableDuties(S).map(d => d.id);
  assert(ids.includes('genin_messages') && ids.includes('genin_wounded') && ids.includes('genin_supply'), 'Genin has all 3 duties');
  assert(!ids.includes('chunin_ambush') && !ids.includes('jonin_tactics') && !ids.includes('anbu_infiltration'), 'Genin blocked from higher/ANBU duties');

  WR.setFront(wk, fv, { intel: 50, supply: 50, morale: 50, strength: 50 }, S);
  const r1 = WR.performDuty('genin_messages', wk, fv, {}, S);
  assert(r1.ok && r1.metrics.intel > 50, 'Genin messages raised front intel');
  const r2 = WR.performDuty('genin_wounded', wk, fv, {}, S);
  assert(r2.ok && r2.metrics.morale > 50, 'Genin carrying wounded raised front morale');
  const r3 = WR.performDuty('genin_supply', wk, fv, {}, S);
  assert(r3.ok && r3.metrics.supply > 50, 'Genin guarding supply lines raised front supply');

  const badChunin = WR.performDuty('chunin_lead_team', wk, fv, { ignoreAP: true }, S);
  assert(!badChunin.ok, 'Genin cannot perform Chūnin duty');
  const badClan = WR.commitClan(wk, fv, 'vanguard', {}, S);
  assert(!badClan.ok, 'Genin cannot commit clan');
  const badKage = WR.runCouncil(wk, fv, 'offensive_push', { ignoreAP: true }, S);
  assert(!badKage.ok, 'Genin cannot convene Kage War Council');
  console.log('1. Genin duties (messages, wounded, supply): OK');
}

// 2. CHŪNIN: leading a small team, setting ambushes
{
  const S = startWarLife({ name: 'ChuninLead', rank: 'chunin', age: 17, year: 46 });
  const wk = 'c:ww2', fv = WR.activeWars(S)[0].fronts[0];
  const ids = WR.availableDuties(S).map(d => d.id);
  assert(ids.includes('chunin_lead_team') && ids.includes('chunin_ambush'), 'Chūnin has team lead & ambush');
  WR.setFront(wk, fv, { intel: 60, supply: 50, morale: 50, strength: 50 }, S);
  const r1 = WR.performDuty('chunin_lead_team', wk, fv, { option: 'recon_sweep' }, S);
  assert(r1.ok && r1.metrics.intel === 68, 'Chūnin cell recon sweep boosted intel');
  const r2 = WR.performDuty('chunin_ambush', wk, fv, { option: 'wait_for_officers' }, S);
  assert(r2.ok && r2.delta.strength === 7, 'Chūnin officer ambush succeeded with high intel');
  const r3 = WR.performDuty('chunin_ambush', wk, fv, { option: 'cut_supply_train' }, S);
  assert(r3.ok && r3.metrics.supply === 57, 'Chūnin supply ambush boosted supply');
  console.log('2. Chūnin duties (lead small team, terrain ambush): OK');
}

// 3. JŌNIN / SQUAD CAPTAINS: squad orders & battlefield tactics
{
  const S = startWarLife({ name: 'JoninCapt', rank: 'jonin', age: 24, year: 56 }); // WW3
  const wk = 'c:ww3', fv = WR.activeWars(S)[0].fronts[0];
  const ids = WR.availableDuties(S).map(d => d.id);
  assert(ids.includes('jonin_squad_orders') && ids.includes('jonin_tactics'), 'Jōnin has squad orders & tactics');

  WR.setFront(wk, fv, { intel: 55, supply: 55, morale: 60, strength: 50 }, S);
  const rOrd = WR.performDuty('jonin_squad_orders', wk, fv, { option: 'vanguard_spear' }, S);
  assert(rOrd.ok && rOrd.formation === 'vanguard_spear', 'Jōnin set squad formation');

  const rEnc = WR.performDuty('jonin_tactics', wk, fv, { option: 'encirclement' }, S);
  assert(rEnc.ok && rEnc.delta.strength === 10 && rEnc.delta.supply === -6, 'Encirclement traded supply for big strength push');

  // Verify feint tradeoff with low intel vs high intel
  WR.setFront(wk, fv, { intel: 25, supply: 50, morale: 50, strength: 50 }, S);
  const rFeintLow = WR.performDuty('jonin_tactics', wk, fv, { option: 'feint', ignoreAP: true }, S);
  WR.setFront(wk, fv, { intel: 70, supply: 50, morale: 50, strength: 50 }, S);
  const rFeintHigh = WR.performDuty('jonin_tactics', wk, fv, { option: 'feint', ignoreAP: true }, S);
  assert(rFeintHigh.delta.strength > rFeintLow.delta.strength, 'Feint tactic scales with front intel');

  // Squad captain flag also grants Jōnin captain duties to a Chūnin squad captain
  const S2 = startWarLife({ name: 'SquadCap', rank: 'chunin', age: 19, year: 56, squad: { lead: true } });
  assert(WR.isSquadCaptain(S2) && WR.availableDuties(S2).some(d => d.id === 'jonin_squad_orders'), 'Squad captain unlocks squad orders');
  console.log('3. Jōnin / squad captain duties (orders, tactics): OK');
}

// 4. ANBU: infiltration, sabotage, assassination, prisoner interrogation
{
  const S = startWarLife({
    name: 'AnbuOp', rank: 'jonin', age: 22, year: 56,
    anbu: { rank: 1, mask: 'fox', codename: 'Kitsune', missions: 2, story: 0 }
  });
  const wk = 'c:ww3', fv = WR.activeWars(S)[0].fronts[0];
  const ids = WR.availableDuties(S).map(d => d.id);
  assert(
    ids.includes('anbu_infiltration') && ids.includes('anbu_sabotage') &&
    ids.includes('anbu_assassination') && ids.includes('anbu_interrogation'),
    'ANBU has all 4 black-ops duties'
  );
  WR.setFront(wk, fv, { intel: 40, supply: 40, morale: 50, strength: 50 }, S);
  const rInf = WR.performDuty('anbu_infiltration', wk, fv, { ignoreAP: true }, S);
  assert(rInf.ok && rInf.metrics.intel >= 52, 'ANBU infiltration boosted intel');
  const rSab = WR.performDuty('anbu_sabotage', wk, fv, { ignoreAP: true }, S);
  assert(rSab.ok && rSab.metrics.supply === 46, 'ANBU sabotage boosted supply & strength');
  const rAss = WR.performDuty('anbu_assassination', wk, fv, { ignoreAP: true }, S);
  assert(rAss.ok && rAss.delta.strength === 10, 'ANBU assassination hit enemy commander');
  const m0 = WR.getFront(wk, fv, S).morale;
  const rInt = WR.performDuty('anbu_interrogation', wk, fv, { option: 'harsh_extraction', ignoreAP: true }, S);
  assert(rInt.ok && rInt.delta.intel === 20 && rInt.metrics.morale === m0 - 3, 'ANBU harsh interrogation traded morale for major intel');
  console.log('4. ANBU duties (infiltration, sabotage, assassination, interrogation): OK');
}

// 5. MEDICS, SENSORS, SEALERS: open to ANYONE with those skills, blocked without them
{
  const Splain = startWarLife({ name: 'PlainGenin', rank: 'genin', age: 13, year: 46, learned: {}, kg: {} });
  assert(!WR.hasSpecialty(Splain, 'medic'), 'Plain genin is not a medic');
  assert(!WR.hasSpecialty(Splain, 'sensor'), 'Plain genin is not a sensor');
  assert(!WR.hasSpecialty(Splain, 'sealer'), 'Plain genin is not a sealer');
  assert(!WR.performDuty('medic_triage', 'c:ww2', 'village_iwa', { ignoreAP: true }, Splain).ok, 'Plain genin blocked from medic duty');
  assert(!WR.performDuty('sensor_sweep', 'c:ww2', 'village_iwa', { ignoreAP: true }, Splain).ok, 'Plain genin blocked from sensor duty');
  assert(!WR.performDuty('sealer_wards', 'c:ww2', 'village_iwa', { ignoreAP: true }, Splain).ok, 'Plain genin blocked from sealer duty');

  // Genin with medical skill
  const Smed = startWarLife({ name: 'GeninMed', rank: 'genin', age: 14, year: 46, clan: 'clan_senju', learned: { tq_senju_mystical_palm: 1 } });
  assert(WR.hasSpecialty(Smed, 'medic'), 'Genin with Mystical Palm detected as medic');
  const rMed = WR.performDuty('medic_triage', 'c:ww2', 'village_iwa', {}, Smed);
  const rHosp = WR.performDuty('medic_hospital', 'c:ww2', 'village_iwa', {}, Smed);
  assert(rMed.ok && rHosp.ok, 'Medic Genin performed triage & field hospital duties');

  // Genin with sensory skill
  const Ssens = startWarLife({ name: 'GeninSens', rank: 'genin', age: 14, year: 46, clan: 'clan_sabaku', learned: { st_sabaku_sand_sense_pulse: 1 } });
  assert(WR.hasSpecialty(Ssens, 'sensor'), 'Genin with sensory node detected as sensor');
  const rS1 = WR.performDuty('sensor_sweep', 'c:ww2', 'village_iwa', {}, Ssens);
  const rS2 = WR.performDuty('sensor_counter_ambush', 'c:ww2', 'village_iwa', {}, Ssens);
  assert(rS1.ok && rS2.ok && rS1.delta.intel >= 12, 'Sensor Genin performed sweep & ambush detection');

  // Chūnin with sealing skill
  const Sseal = startWarLife({ name: 'ChuninSeal', rank: 'chunin', age: 17, year: 46, clan: 'clan_uzumaki', learned: { st_uzumaki_barrier_seal: 1 } });
  assert(WR.hasSpecialty(Sseal, 'sealer'), 'Chūnin with barrier seal detected as sealer');
  const rF1 = WR.performDuty('sealer_wards', 'c:ww2', 'village_iwa', {}, Sseal);
  const rF2 = WR.performDuty('sealer_traps', 'c:ww2', 'village_iwa', {}, Sseal);
  assert(rF1.ok && rF2.ok && rF1.delta.supply === 8 && rF2.delta.strength === 8, 'Sealer Chūnin performed wards & seal traps');
  console.log('5. Specialties (Medic, Sensor, Sealer — skill-gated, rank-agnostic): OK');
}

// 6. CLAN HEADS: committing clan to canon World War fronts (WW1, WW2, WW3, WW4)
{
  const canonYears = [
    { y: 18, id: 'ww1', posture: 'full_mobilization' },
    { y: 46, id: 'ww2', posture: 'vanguard' },
    { y: 56, id: 'ww3', posture: 'logistics' },
    { y: 79, id: 'ww4', posture: 'hold_home' }
  ];
  for (const cw of canonYears) {
    const S = startWarLife({ name: 'Head_' + cw.id, clan: 'clan_hyuga', rank: 'jonin', age: 30, level: 40, year: cw.y });
    P4.givePost('clan_head');
    assert(WR.isClanHead(S), 'Player is Clan Head for ' + cw.id);
    const fronts = WR.canonFronts(S);
    if (cw.id === 'ww4') {
      // Fourth War is the Allied Shinobi Forces: no enemy village fronts, but allied divisions may be offered
      assert(!fronts.some(f => f.warId === 'ww4' && /^village_/.test(f.front)), 'ww4 must not emit inter-village canon fronts');
      assert(!WR.activeWars(S).some(w => (w.id === 'ww4' || w.k === 'c:ww4') && (w.fronts || []).some(v => /^village_/.test(v))), 'ww4 active war must not carry village fronts');
      assert(fronts.some(f => f.warId === 'ww4'), 'ww4 allied division front available');
    }
    assert(fronts.some(f => f.warId === cw.id), 'Canon World War front available for ' + cw.id);
    const cf = fronts.find(f => f.warId === cw.id);
    WR.setFront(cf.warKey, cf.front, { intel: 50, supply: 50, morale: 50, strength: 50 }, S);
    const res = WR.commitClan(cf.warKey, cf.front, cw.posture, {}, S);
    assert(res.ok && res.commitment.canon && res.commitment.posture === cw.posture, 'Clan Head committed to canon front ' + cw.id);
    const dup = WR.commitClan(cf.warKey, cf.front, 'vanguard', {}, S);
    assert(!dup.ok, 'Duplicate clan commitment in same year blocked');
  }
  for (const y80 of [80]) {
    const S = startWarLife({ name: 'Head_ww4_' + y80, clan: 'clan_hyuga', rank: 'jonin', age: 31, level: 40, year: y80 });
    P4.givePost('clan_head');
    assert(!WR.canonFronts(S).some(f => f.warId === 'ww4'), 'ww4 fronts must not appear in year ' + y80);
    assert(!WR.activeWars(S).some(w => w.id === 'ww4' || w.k === 'c:ww4'), 'ww4 must not be active after year 79 (year ' + y80 + ')');
  }
  console.log('6. Clan Head canon World War front commitments (WW1-WW3; WW4 has no inter-village fronts, ends year 79): OK');
}

// 7. KAGE WAR COUNCIL: Intel, Supply, Morale, Strength materially shape outcomes
{
  const S = startWarLife({ name: 'Hokage', clan: 'clan_senju', rank: 'kage', age: 38, level: 55, year: 46 });
  const wk = 'c:ww2', fv = WR.activeWars(S)[0].fronts[0];

  // High strategic metrics -> decisive breakthrough
  WR.setFront(wk, fv, { intel: 82, supply: 80, morale: 78, strength: 75 }, S);
  const evHigh = WR.evaluateCouncil(wk, fv, 'offensive_push', S);
  assert(evHigh.tier === 'decisive' && evHigh.synergyBonus === 5 && evHigh.casualtyTier === 'low' && evHigh.expectedShift >= 20,
    'High Intel/Supply/Morale/Strength yields decisive Offensive Push');

  // Low strategic metrics -> overextended failure with bottlenecks
  WR.setFront(wk, fv, { intel: 20, supply: 18, morale: 22, strength: 25 }, S);
  const evLow = WR.evaluateCouncil(wk, fv, 'offensive_push', S);
  assert(evLow.tier === 'overextended' && evLow.strained && evLow.casualtyTier === 'severe' && evLow.expectedShift < 0 && evLow.bottlenecks.length === 4,
    'Low Intel/Supply/Morale/Strength yields overextended Offensive Push with 4 bottlenecks');
  assert(evHigh.readiness - evLow.readiness >= 50 && evHigh.expectedShift - evLow.expectedShift >= 25,
    'War Council outcome is driven by strategic metrics, not plain dice');

  // Run recovery directives to fix low metrics
  const rRecon = WR.runCouncil(wk, fv, 'deep_recon', { ignoreAP: true }, S);
  assert(rRecon.ok && rRecon.metrics.intel > 20, 'Deep Recon surged Intel');
  const rSup = WR.runCouncil(wk, fv, 'supply_surge', { ignoreAP: true }, S);
  assert(rSup.ok && rSup.metrics.supply > 18, 'Supply Surge restored Supply');
  const rMor = WR.runCouncil(wk, fv, 'morale_rally', { ignoreAP: true }, S);
  assert(rMor.ok && rMor.metrics.morale > 22, 'Morale Rally restored Morale');
  const rDef = WR.runCouncil(wk, fv, 'fortified_defense', { ignoreAP: true }, S);
  assert(rDef.ok && rDef.metrics.strength > 25, 'Fortified Defense stabilized Strength');
  const rRed = WR.runCouncil(wk, fv, 'front_redeploy', { ignoreAP: true }, S);
  assert(rRed.ok, 'Strategic Redeployment ran cleanly');

  // UI HTML check
  const htmlOut = WR.sectionHTML();
  assert(htmlOut.includes('Battlefield Role Duties') && htmlOut.includes('Kage War Council'), 'War tab UI section renders cleanly');
  console.log('7. Kage War Council (Intel/Supply/Morale/Strength strategic model): OK');
}

// 8. OLD-SAVE COMPATIBILITY
{
  const S = startWarLife({ name: 'LegacySave', rank: 'chunin', age: 18, year: 46 });
  const keepName = S.name, keepRyo = S.ryo, keepAge = S.age;
  delete S.warRoles;
  const w1 = WR.ensure(S);
  assert(w1 && w1.v === 1 && w1.ap === 3, 'Legacy save without S.warRoles migrated cleanly');
  S.warRoles = 'corrupt';
  const w2 = WR.ensure(S);
  assert(w2 && typeof w2 === 'object' && w2.v === 1, 'Corrupt S.warRoles recovered cleanly');
  assert(S.name === keepName && S.ryo === keepRyo && S.age === keepAge, 'Existing save fields untouched');
  const r = WR.performDuty('chunin_lead_team', 'c:ww2', 'village_iwa', {}, S);
  assert(r.ok, 'Duties work on migrated old save');
  G.ageUp();
  assert(S.alive !== undefined, 'ageUp runs cleanly after warRoles migration');
  console.log('8. Old-save compatibility: OK');
}

// 9. ZERO BORUTO & ZERO WLEDGER TOUCH
{
  const srcWarRoles = fs.readFileSync(path.join(APP, 'src', 'war-roles.js'), 'utf8');
  const forbidden = ['bor'+'uto', 'kaw'+'aki', 'sar'+'ada', 'mit'+'suki', 'iss'+'hiki', 'momo'+'shiki', 'chin'+'oike', 'fun'+'ato', 'ib'+'uri', 'ketsur'+'yugan'];
  for (const term of forbidden) {
    assert(!new RegExp(term, 'i').test(srcWarRoles), 'Zero Boruto term in src/war-roles.js: ' + term);
  }
  assert(!/WLEDGER/.test(srcWarRoles), 'src/war-roles.js never touches WLEDGER');
  console.log('9. Zero Boruto & zero WLEDGER touch: OK');
}

console.log('SMOKE-WAR-PHASE3 ALL PASS (' + passed + ' assertions)');
