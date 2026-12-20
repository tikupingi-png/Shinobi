/* ============================================================================
 * Shindai — Quest Continuity Bridge (quest-continuity-bridge.js)
 * Zero-dependency UMD/IIFE drop-in module bridging:
 *   1. src/quests.js (Quest Engine: S.quests, _QUESTS_API / ShinobiLife.quests)
 *   2. src/world-ledger.js (Shared World Ledger: window.WLEDGER / S.ledger)
 *   3. extended-family.json (Extended Family Graph: deriveExtendedFamily, hasFamilyTie)
 *   4. saveable-deaths.json (Saveable Canon Deaths: allowStranger: false, alive_saved / dead_canon)
 *
 * STRICTLY ZERO BORUTO: hard NO_BORUTO filter enforced across all ingested packs
 * and runtime queries.
 * ============================================================================ */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(root);
  }
  if (root && typeof root === 'object') {
    var api = factory(root);
    root.QBRIDGE = api;
    root.ShinobiLife = root.ShinobiLife || {};
    root.ShinobiLife.questBridge = api;
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function (root) {
  'use strict';

  var VERSION = '1.0.0';

  /* --------------------------------------------------------------------------
   * 1. STRICT ZERO-BORUTO FILTER
   * -------------------------------------------------------------------------- */
  var BORUTO_PATTERN = /(?:^|[^a-z0-9])(boruto|kara|kawaki|jigen|isshiki|momoshiki|kinshiki|urashiki|amado|eida|daemon|code_kara|baryon|karma_seal|shin[_s-]*uchiha|bb_shin_uchiha|bb_kara_agent|sarada|mitsuki|himawari|shikadai|inojin|chocho|metal[_s-]*lee|sumire|kashin[_s-]*koji|delta_kara|boro_kara|shibai|otsutsuki[_s-]*(?:isshiki|momoshiki|kinshiki|urashiki|shibai))(?:$|[^a-z0-9])/i;

  function isBorutoContent(val) {
    if (val == null) return false;
    var text = typeof val === 'string' ? val : '';
    if (!text) {
      try {
        text = JSON.stringify(val);
      } catch (_e) {
        text = String(val);
      }
    }
    return BORUTO_PATTERN.test(text);
  }

  function filterNoBoruto(list) {
    if (!Array.isArray(list)) return { kept: [], stripped: [] };
    var kept = [];
    var stripped = [];
    for (var i = 0; i < list.length; i++) {
      var item = list[i];
      if (isBorutoContent(item)) stripped.push(item);
      else kept.push(item);
    }
    return { kept: kept, stripped: stripped };
  }

  var NO_BORUTO = {
    pattern: BORUTO_PATTERN,
    test: isBorutoContent,
    filterList: filterNoBoruto
  };

  /* --------------------------------------------------------------------------
   * 2. INTERNAL REGISTRY & HELPERS
   * -------------------------------------------------------------------------- */
  var _state = {
    initialized: false,
    familyPack: null,
    baseFamilyGraph: null,
    saveablePack: null,
    saveableList: [],
    saveableById: Object.create(null),
    saveableByLedgerKey: Object.create(null),
    saveableByNpcId: Object.create(null),
    ledger: null,
    questEngine: null,
    borutoStripped: { family: 0, saveableDeaths: 0 }
  };

  // Explicit cross-pack ID bridges where saveable-deaths uses gen:* and
  // extended-family uses char_* or bridge_*.
  var EXPLICIT_ID_ALIASES = {
    'gen:hizashi_hyuga': 'bridge_hyuga_hizashi',
    'bridge_hyuga_hizashi': 'gen:hizashi_hyuga',
    'char_hizashi_hyuga': 'bridge_hyuga_hizashi'
  };

  function normStr(s) {
    return String(s || '').trim().toLowerCase();
  }

  function normSex(s) {
    var v = normStr(s);
    if (v === 'm' || v === 'male' || v === 'boy' || v === 'man') return 'M';
    if (v === 'f' || v === 'female' || v === 'girl' || v === 'woman') return 'F';
    return 'U';
  }

  function normalizeTimeline(tl) {
    var v = normStr(tl);
    if (v === 'ws' || v === 'warring' || v === 'warring_states') return 'warring';
    if (v === 'found' || v === 'founding') return 'found';
    if (v === 'ww1' || v === 'war1') return 'ww1';
    if (v === 'ww2' || v === 'war2') return 'ww2';
    if (v === 'war3' || v === 'ww3') return 'war3';
    if (v === 'mass' || v === 'massacre') return 'mass';
    if (v === 'naruto' || v === 'shippuden') return 'naruto';
    return v;
  }

  function normalizeClanId(c) {
    var v = normStr(c).replace(/[s-]+/g, '_');
    if (!v) return '';
    if (v.indexOf('clan_') === 0) return v;
    return 'clan_' + v;
  }

  function getCurYear(s) {
    if (typeof root.curYear === 'function') {
      try {
        var y = root.curYear(s);
        if (typeof y === 'number' && !isNaN(y)) return y;
      } catch (_e) {}
    }
    if (!s) return 0;
    if (typeof s.year === 'number' && !isNaN(s.year)) return s.year;
    var by = s.by != null ? Number(s.by) : 62;
    var age = s.age != null ? Number(s.age) : 0;
    return by + age;
  }

  function getTimelineForState(s) {
    if (_state.questEngine && typeof _state.questEngine.timelineId === 'function') {
      try {
        return normalizeTimeline(_state.questEngine.timelineId(s));
      } catch (_e) {}
    }
    if (s && s.tl) return normalizeTimeline(s.tl);
    if (s && s.timeline) return normalizeTimeline(s.timeline);
    var y = getCurYear(s);
    if (y < 0 || (s && s.ws && s.ws.on && s.ws.endless)) return 'warring';
    if (y <= 15) return 'found';
    if (y <= 23) return 'ww1';
    if (y <= 51) return 'ww2';
    if (y <= 57) return 'war3';
    if (y <= 74) return 'mass';
    return 'naruto';
  }

  function getLedger() {
    if (_state.ledger) return _state.ledger;
    if (root && root.WLEDGER) return root.WLEDGER;
    if (root && root.ShinobiLife && root.ShinobiLife.ledger) return root.ShinobiLife.ledger;
    return null;
  }

  function getQuestEngine() {
    if (_state.questEngine) return _state.questEngine;
    if (root && root._QUESTS_API) return root._QUESTS_API;
    if (root && root.ShinobiLife && root.ShinobiLife.quests) return root.ShinobiLife.quests;
    return null;
  }

  function resolveCanonicalIds(id) {
    var raw = String(id || '').trim();
    if (!raw) return { raw: '', familyId: '', charId: '', genId: '', aliases: [] };

    var aliasSet = Object.create(null);
    var aliases = [];
    function addAlias(x) {
      if (!x || aliasSet[x]) return;
      aliasSet[x] = true;
      aliases.push(x);
    }

    addAlias(raw);
    if (EXPLICIT_ID_ALIASES[raw]) addAlias(EXPLICIT_ID_ALIASES[raw]);

    var charId = '';
    var genId = '';
    if (raw.indexOf('gen:') === 0) {
      genId = raw;
      charId = 'char_' + raw.slice(4);
      addAlias(charId);
      if (EXPLICIT_ID_ALIASES[charId]) addAlias(EXPLICIT_ID_ALIASES[charId]);
    } else if (raw.indexOf('char_') === 0) {
      charId = raw;
      genId = 'gen:' + raw.slice(5);
      addAlias(genId);
    } else if (raw.indexOf('bridge_') === 0) {
      if (EXPLICIT_ID_ALIASES[raw]) {
        var mapped = EXPLICIT_ID_ALIASES[raw];
        if (mapped.indexOf('gen:') === 0) {
          genId = mapped;
          charId = 'char_' + mapped.slice(4);
          addAlias(charId);
        }
      }
    }

    // Determine best family-graph node ID if base graph is loaded
    var familyId = raw;
    var baseNodes = _state.baseFamilyGraph ? _state.baseFamilyGraph.nodes : null;
    if (baseNodes) {
      if (baseNodes.has(raw)) {
        familyId = raw;
      } else {
        for (var i = 0; i < aliases.length; i++) {
          if (baseNodes.has(aliases[i])) {
            familyId = aliases[i];
            break;
          }
        }
      }
    }

    return {
      raw: raw,
      familyId: familyId,
      charId: charId || raw,
      genId: genId || '',
      aliases: aliases
    };
  }

  function ensureQuestBridgeState(s) {
    if (!s || typeof s !== 'object') return null;
    var qe = getQuestEngine();
    if (qe && typeof qe.ensure === 'function') {
      qe.ensure(s);
    }
    if (!s.quests || typeof s.quests !== 'object') {
      s.quests = {
        v: 1,
        active: {},
        resolved: {},
        flags: {},
        claimedRewards: {},
        awakenings: {},
        boardYear: null,
        boardDoneThisYear: {},
        pendingBeats: [],
        lastModalYear: null,
        consequences: []
      };
    }
    var q = s.quests;
    if (!q.active || typeof q.active !== 'object') q.active = {};
    if (!q.resolved || typeof q.resolved !== 'object') q.resolved = {};
    if (!q.flags || typeof q.flags !== 'object') q.flags = {};
    if (!q.claimedRewards || typeof q.claimedRewards !== 'object') q.claimedRewards = {};
    if (!q.awakenings || typeof q.awakenings !== 'object') q.awakenings = {};
    if (!Array.isArray(q.consequences)) q.consequences = [];
    if (!q.savedDeaths || typeof q.savedDeaths !== 'object') q.savedDeaths = {};
    if (!q.deadActors || typeof q.deadActors !== 'object') q.deadActors = {};
    if (!q.aftermathRoutes || typeof q.aftermathRoutes !== 'object') q.aftermathRoutes = {};
    if (typeof s.qCredits !== 'number' || isNaN(s.qCredits)) s.qCredits = 0;

    var L = ensureLedgerState(s);
    if (L && (!L.savedCanon || typeof L.savedCanon !== 'object')) L.savedCanon = {};
    if (!s.saved || typeof s.saved !== 'object') s.saved = {};
    if (!s.npc || typeof s.npc !== 'object') s.npc = {};
    return q;
  }

  function ensureLedgerState(s) {
    if (!s || typeof s !== 'object') return null;
    var ledger = getLedger();
    if (ledger && typeof ledger.ensure === 'function') {
      var ensured = ledger.ensure(s);
      if (ensured && (!ensured.savedCanon || typeof ensured.savedCanon !== 'object')) {
        ensured.savedCanon = {};
      }
      return ensured;
    }
    if (!s.ledger || typeof s.ledger !== 'object') {
      s.ledger = {
        v: 1,
        deaths: {},
        deadNames: {},
        events: [],
        vendettas: {},
        reactions: {},
        factions: {},
        savedCanon: {},
        seq: 0
      };
    }
    if (!s.ledger.savedCanon || typeof s.ledger.savedCanon !== 'object') {
      s.ledger.savedCanon = {};
    }
    return s.ledger;
  }

  function isDeadInLedgerOrState(state, id, year) {
    if (!state || !id) return false;
    var info = resolveCanonicalIds(id);
    var ledger = getLedger();
    var yr = year != null ? year : getCurYear(state);

    for (var i = 0; i < info.aliases.length; i++) {
      var aid = info.aliases[i];
      if (ledger && typeof ledger.isDead === 'function') {
        if (ledger.isDead(aid, yr, state)) return true;
      }
      if (state.ledger && state.ledger.deaths && state.ledger.deaths[aid]) return true;
      if (state.killed && state.killed[aid] != null) return true;
      if (state.npc && state.npc[aid] && (state.npc[aid].dead || state.npc[aid].alive === false)) return true;
      if (state.quests && state.quests.flags && state.quests.flags['dead.' + aid]) return true;
      if (state.quests && state.quests.deadActors && state.quests.deadActors[aid]) return true;
    }
    return false;
  }

  function isSavedInState(state, id) {
    if (!state || !id) return null;
    if (isDeadInLedgerOrState(state, id)) return null; // Dead ALWAYS wins; zero resurrections
    var info = resolveCanonicalIds(id);

    for (var i = 0; i < info.aliases.length; i++) {
      var aid = info.aliases[i];
      if (state.saved && state.saved[aid]) {
        return { via: 'S.saved', key: aid, record: state.saved[aid] };
      }
      if (state.quests && state.quests.flags && state.quests.flags['saved.' + aid]) {
        return { via: 'S.quests.flags', key: aid, record: true };
      }
    }

    if (state.ledger && state.ledger.savedCanon) {
      var keys = Object.keys(state.ledger.savedCanon);
      for (var k = 0; k < keys.length; k++) {
        var rec = state.ledger.savedCanon[keys[k]];
        if (!rec || rec.saved !== true || rec.worldLedgerState === 'dead_canon') continue;
        var npcIds = Array.isArray(rec.npcIds) ? rec.npcIds : [];
        for (var j = 0; j < npcIds.length; j++) {
          if (info.aliases.indexOf(npcIds[j]) >= 0) {
            return { via: 'S.ledger.savedCanon', key: keys[k], record: rec };
          }
        }
      }
    }
    return null;
  }

  /* --------------------------------------------------------------------------
   * 3. EXTENDED FAMILY GRAPH ENGINE
   * -------------------------------------------------------------------------- */
  var DEFAULT_RELATION_TYPES = {
    parent: { id: 'parent', category: 'immediate', labels: { M: 'Father', F: 'Mother', U: 'Parent' }, saveTieWeight: 100, bondTier: 'core', degree: 1 },
    child: { id: 'child', category: 'immediate', labels: { M: 'Son', F: 'Daughter', U: 'Child' }, saveTieWeight: 100, bondTier: 'core', degree: 1 },
    spouse: { id: 'spouse', category: 'immediate', labels: { M: 'Husband', F: 'Wife', U: 'Spouse' }, saveTieWeight: 100, bondTier: 'core', degree: 1 },
    sibling: { id: 'sibling', category: 'immediate', labels: { M: 'Brother', F: 'Sister', U: 'Sibling' }, saveTieWeight: 95, bondTier: 'core', degree: 1 },
    grandparent: { id: 'grandparent', category: 'extended', labels: { M: 'Grandfather', F: 'Grandmother', U: 'Grandparent' }, saveTieWeight: 80, bondTier: 'close_kin', degree: 2 },
    grandchild: { id: 'grandchild', category: 'extended', labels: { M: 'Grandson', F: 'Granddaughter', U: 'Grandchild' }, saveTieWeight: 80, bondTier: 'close_kin', degree: 2 },
    uncle: { id: 'uncle', category: 'extended', labels: { M: 'Uncle', F: 'Uncle', U: 'Uncle' }, saveTieWeight: 75, bondTier: 'close_kin', degree: 2 },
    aunt: { id: 'aunt', category: 'extended', labels: { M: 'Aunt', F: 'Aunt', U: 'Aunt' }, saveTieWeight: 75, bondTier: 'close_kin', degree: 2 },
    nephew: { id: 'nephew', category: 'extended', labels: { M: 'Nephew', F: 'Nephew', U: 'Nephew' }, saveTieWeight: 75, bondTier: 'close_kin', degree: 2 },
    niece: { id: 'niece', category: 'extended', labels: { M: 'Niece', F: 'Niece', U: 'Niece' }, saveTieWeight: 75, bondTier: 'close_kin', degree: 2 },
    cousin: { id: 'cousin', category: 'extended', labels: { M: 'Cousin', F: 'Cousin', U: 'Cousin' }, saveTieWeight: 60, bondTier: 'extended_kin', degree: 3 },
    parent_in_law: { id: 'parent_in_law', category: 'in_law', labels: { M: 'Father-in-Law', F: 'Mother-in-Law', U: 'Parent-in-Law' }, saveTieWeight: 55, bondTier: 'in_law', degree: 2 },
    child_in_law: { id: 'child_in_law', category: 'in_law', labels: { M: 'Son-in-Law', F: 'Daughter-in-Law', U: 'Child-in-Law' }, saveTieWeight: 55, bondTier: 'in_law', degree: 2 },
    sibling_in_law: { id: 'sibling_in_law', category: 'in_law', labels: { M: 'Brother-in-Law', F: 'Sister-in-Law', U: 'Sibling-in-Law' }, saveTieWeight: 55, bondTier: 'in_law', degree: 2 }
  };

  function createEmptyGraph(relationTypes) {
    var rts = Object.assign({}, DEFAULT_RELATION_TYPES);
    if (relationTypes && typeof relationTypes === 'object') {
      Object.keys(relationTypes).forEach(function (k) {
        rts[k] = Object.assign({}, DEFAULT_RELATION_TYPES[k] || {}, relationTypes[k]);
      });
    }
    var g = {
      nodes: new Map(),
      parents: new Map(),
      children: new Map(),
      siblings: new Map(),
      spouses: new Map(),
      relationTypes: rts,
      ensure: function (id, meta) {
        if (!id) return null;
        if (!g.nodes.has(id)) {
          g.nodes.set(id, Object.assign({
            id: id,
            name: (meta && meta.name) || id,
            sex: normSex(meta && meta.sex),
            virtualBridge: !!(meta && meta.virtualBridge),
            dynamic: !!(meta && meta.dynamic)
          }, meta || {}));
        } else if (meta && typeof meta === 'object') {
          var cur = g.nodes.get(id);
          if (meta.name && (cur.name === cur.id || !cur.name)) cur.name = meta.name;
          if (meta.sex && (!cur.sex || cur.sex === 'U')) cur.sex = normSex(meta.sex);
          if (meta.dynamic) cur.dynamic = true;
          if (meta.clan && !cur.clan) cur.clan = meta.clan;
          if (meta.virtualBridge != null && cur.virtualBridge == null) cur.virtualBridge = !!meta.virtualBridge;
        }
        if (!g.parents.has(id)) g.parents.set(id, new Set());
        if (!g.children.has(id)) g.children.set(id, new Set());
        if (!g.siblings.has(id)) g.siblings.set(id, new Set());
        if (!g.spouses.has(id)) g.spouses.set(id, new Set());
        return g.nodes.get(id);
      },
      addNodeAndEdges: function (n) {
        if (!n || !n.id) return;
        g.ensure(n.id, n);
        var i;
        var pArr = Array.isArray(n.parents) ? n.parents : [];
        for (i = 0; i < pArr.length; i++) {
          var p = pArr[i];
          if (!p || p === n.id) continue;
          g.ensure(p);
          g.parents.get(n.id).add(p);
          g.children.get(p).add(n.id);
        }
        var cArr = Array.isArray(n.children) ? n.children : [];
        for (i = 0; i < cArr.length; i++) {
          var c = cArr[i];
          if (!c || c === n.id) continue;
          g.ensure(c);
          g.children.get(n.id).add(c);
          g.parents.get(c).add(n.id);
        }
        var sArr = Array.isArray(n.siblings) ? n.siblings : [];
        for (i = 0; i < sArr.length; i++) {
          var s = sArr[i];
          if (!s || s === n.id) continue;
          g.ensure(s);
          g.siblings.get(n.id).add(s);
          g.siblings.get(s).add(n.id);
        }
        var spArr = Array.isArray(n.spouses) ? n.spouses : [];
        for (i = 0; i < spArr.length; i++) {
          var sp = spArr[i];
          if (!sp || sp === n.id) continue;
          g.ensure(sp);
          g.spouses.get(n.id).add(sp);
          g.spouses.get(sp).add(n.id);
        }
      },
      finalizeSiblings: function () {
        g.children.forEach(function (kids) {
          var arr = Array.from(kids);
          for (var i = 0; i < arr.length; i++) {
            for (var j = i + 1; j < arr.length; j++) {
              g.siblings.get(arr[i]).add(arr[j]);
              g.siblings.get(arr[j]).add(arr[i]);
            }
          }
        });
      },
      clone: function () {
        var copy = createEmptyGraph(g.relationTypes);
        g.nodes.forEach(function (val, key) {
          copy.nodes.set(key, Object.assign({}, val));
        });
        g.parents.forEach(function (val, key) { copy.parents.set(key, new Set(val)); });
        g.children.forEach(function (val, key) { copy.children.set(key, new Set(val)); });
        g.siblings.forEach(function (val, key) { copy.siblings.set(key, new Set(val)); });
        g.spouses.forEach(function (val, key) { copy.spouses.set(key, new Set(val)); });
        return copy;
      }
    };
    return g;
  }

  function buildBaseFamilyGraph(pack) {
    var g = createEmptyGraph(pack && pack.relationTypes);
    var stripped = 0;
    if (pack && pack.canonTrees && typeof pack.canonTrees === 'object') {
      Object.keys(pack.canonTrees).forEach(function (treeKey) {
        var tree = pack.canonTrees[treeKey];
        if (!tree || !Array.isArray(tree.nodes)) return;
        for (var i = 0; i < tree.nodes.length; i++) {
          var node = tree.nodes[i];
          if (isBorutoContent(node)) {
            stripped++;
            continue;
          }
          g.addNodeAndEdges(Object.assign({ tree: treeKey }, node));
        }
      });
    }
    g.finalizeSiblings();
    return { graph: g, stripped: stripped };
  }

  function buildRuntimeFamilyGraph(state) {
    var g = _state.baseFamilyGraph ? _state.baseFamilyGraph.clone() : createEmptyGraph();
    if (!state || typeof state !== 'object') return g;

    var meId = state.myNode || 'player';
    g.ensure(meId, {
      name: state.name || 'Player',
      sex: normSex(state.sex || state.g),
      clan: state.clan || state.cl || '',
      dynamic: true
    });

    // 0. S.fatherId / S.motherId explicit hooks
    if (state.fatherId && !isBorutoContent(state.fatherId)) {
      var fCanon = resolveCanonicalIds(state.fatherId).familyId;
      g.ensure(fCanon, { sex: 'M' });
      g.addNodeAndEdges({ id: meId, parents: [fCanon] });
    }
    if (state.motherId && !isBorutoContent(state.motherId)) {
      var mCanon = resolveCanonicalIds(state.motherId).familyId;
      g.ensure(mCanon, { sex: 'F' });
      g.addNodeAndEdges({ id: meId, parents: [mCanon] });
    }
    // 1. S.parents (array of IDs or objects)
    if (Array.isArray(state.parents)) {
      state.parents.forEach(function (p) {
        var pid = typeof p === 'string' ? p : (p && (p.charId || p.id));
        if (!pid || isBorutoContent(pid)) return;
        var canon = resolveCanonicalIds(pid).familyId;
        g.addNodeAndEdges({
          id: meId,
          parents: [canon]
        });
        if (typeof p === 'object' && p) {
          g.ensure(canon, { name: p.name, sex: normSex(p.sex) });
        }
      });
    }

    // 2. S.family (array of { id, charId, name, rel/role/type, sex })
    if (Array.isArray(state.family)) {
      state.family.forEach(function (f) {
        if (!f || isBorutoContent(f)) return;
        var fid = f.charId || f.id;
        if (!fid) return;
        var canon = resolveCanonicalIds(fid).familyId;
        g.ensure(canon, { name: f.name, sex: normSex(f.sex), dynamic: !g.nodes.has(canon) });
        var role = normStr(f.role || f.relType || f.type || f.kin || f.r);
        if (role === 'father' || role === 'mother' || role === 'parent') {
          g.addNodeAndEdges({ id: meId, parents: [canon] });
        } else if (role === 'brother' || role === 'sister' || role === 'sibling') {
          g.addNodeAndEdges({ id: meId, siblings: [canon] });
        } else if (role === 'son' || role === 'daughter' || role === 'child') {
          g.addNodeAndEdges({ id: canon, parents: [meId], dynamic: true });
        } else if (role === 'spouse' || role === 'husband' || role === 'wife') {
          g.addNodeAndEdges({ id: meId, spouses: [canon] });
        }
      });
    }

    // 3. S.partner / S.spouses
    var mySpouses = [];
    if (state.partner) {
      var pId = typeof state.partner === 'string'
        ? state.partner
        : (state.partner.charId || state.partner.id);
      if (pId && !isBorutoContent(pId)) {
        var pCanon = resolveCanonicalIds(pId).familyId;
        g.ensure(pCanon, typeof state.partner === 'object' ? { name: state.partner.name, sex: normSex(state.partner.sex) } : {});
        g.addNodeAndEdges({ id: meId, spouses: [pCanon] });
        mySpouses.push(pCanon);
      }
    }
    if (Array.isArray(state.spouses)) {
      state.spouses.forEach(function (sp) {
        var spId = typeof sp === 'string' ? sp : (sp && (sp.charId || sp.id));
        if (!spId || isBorutoContent(spId)) return;
        var spCanon = resolveCanonicalIds(spId).familyId;
        g.ensure(spCanon, typeof sp === 'object' ? { name: sp.name, sex: normSex(sp.sex) } : {});
        g.addNodeAndEdges({ id: meId, spouses: [spCanon] });
        if (mySpouses.indexOf(spCanon) < 0) mySpouses.push(spCanon);
      });
    }

    // 4. S.kids (player's dynamic children)
    if (Array.isArray(state.kids)) {
      state.kids.forEach(function (k, idx) {
        if (!k || isBorutoContent(k)) return;
        var kidId = k.charId || k.id || ('kid_' + idx);
        var kidParents = [meId];
        if (k.otherParentId) {
          kidParents.push(resolveCanonicalIds(k.otherParentId).familyId);
        } else if (k.motherId || k.fatherId) {
          if (k.motherId) kidParents.push(resolveCanonicalIds(k.motherId).familyId);
          if (k.fatherId) kidParents.push(resolveCanonicalIds(k.fatherId).familyId);
        } else {
          for (var i = 0; i < mySpouses.length; i++) kidParents.push(mySpouses[i]);
        }
        g.addNodeAndEdges({
          id: kidId,
          name: k.name || kidId,
          sex: normSex(k.sex || k.g),
          parents: kidParents,
          dynamic: true
        });
      });
    }

    // 5. S.tree (dynamic dynasty / NPC family tree nodes — including dynamic NPC kids!)
    if (state.tree && typeof state.tree === 'object') {
      var treeEntries = Array.isArray(state.tree)
        ? state.tree
        : Object.keys(state.tree).map(function (k) {
            var v = state.tree[k];
            return v && typeof v === 'object' ? Object.assign({ id: v.id || k }, v) : null;
          }).filter(Boolean);

      treeEntries.forEach(function (tn) {
        if (!tn || !tn.id || isBorutoContent(tn)) return;
        var tid = resolveCanonicalIds(tn.charId || tn.id).familyId;
        var parents = [];
        if (Array.isArray(tn.parents)) {
          tn.parents.forEach(function (p) { if (p) parents.push(resolveCanonicalIds(p).familyId); });
        }
        if (tn.parentId) parents.push(resolveCanonicalIds(tn.parentId).familyId);
        if (tn.fatherId) parents.push(resolveCanonicalIds(tn.fatherId).familyId);
        if (tn.motherId) parents.push(resolveCanonicalIds(tn.motherId).familyId);

        var spouses = [];
        if (Array.isArray(tn.spouses)) {
          tn.spouses.forEach(function (sp) { if (sp) spouses.push(resolveCanonicalIds(sp).familyId); });
        }
        if (tn.spouseId) spouses.push(resolveCanonicalIds(tn.spouseId).familyId);
        if (tn.partnerId) spouses.push(resolveCanonicalIds(tn.partnerId).familyId);

        var siblings = [];
        if (Array.isArray(tn.siblings)) {
          tn.siblings.forEach(function (sb) { if (sb) siblings.push(resolveCanonicalIds(sb).familyId); });
        }

        var children = [];
        if (Array.isArray(tn.children)) {
          tn.children.forEach(function (ch) { if (ch) children.push(resolveCanonicalIds(ch).familyId); });
        }
        if (Array.isArray(tn.kids)) {
          tn.kids.forEach(function (ch) {
            var cid = typeof ch === 'string' ? ch : (ch && (ch.charId || ch.id));
            if (cid) children.push(resolveCanonicalIds(cid).familyId);
          });
        }

        g.addNodeAndEdges({
          id: tid,
          name: tn.name || tid,
          sex: normSex(tn.sex || tn.g),
          parents: parents,
          spouses: spouses,
          siblings: siblings,
          children: children,
          dynamic: !(_state.baseFamilyGraph && _state.baseFamilyGraph.nodes.has(tid))
        });
      });
    }

    // 6. S.npc (dynamic NPC kids / parent pointers attached directly to NPC records)
    if (state.npc && typeof state.npc === 'object') {
      Object.keys(state.npc).forEach(function (nid) {
        var rec = state.npc[nid];
        if (!rec || typeof rec !== 'object' || isBorutoContent(rec) || isBorutoContent(nid)) return;
        var canonId = resolveCanonicalIds(nid).familyId;
        var parents = [];
        if (Array.isArray(rec.parents)) {
          rec.parents.forEach(function (p) { if (p) parents.push(resolveCanonicalIds(p).familyId); });
        }
        if (rec.parentId) parents.push(resolveCanonicalIds(rec.parentId).familyId);
        if (rec.fatherId) parents.push(resolveCanonicalIds(rec.fatherId).familyId);
        if (rec.motherId) parents.push(resolveCanonicalIds(rec.motherId).familyId);

        var children = [];
        if (Array.isArray(rec.kids)) {
          rec.kids.forEach(function (k) {
            var kidId = typeof k === 'string' ? k : (k && (k.charId || k.id));
            if (!kidId) return;
            var kCanon = resolveCanonicalIds(kidId).familyId;
            children.push(kCanon);
            if (typeof k === 'object' && k) {
              g.ensure(kCanon, { name: k.name || kCanon, sex: normSex(k.sex), dynamic: true });
            }
          });
        }
        if (Array.isArray(rec.children)) {
          rec.children.forEach(function (k) {
            var kidId = typeof k === 'string' ? k : (k && (k.charId || k.id));
            if (kidId) children.push(resolveCanonicalIds(kidId).familyId);
          });
        }

        var spouses = [];
        if (rec.spouseId) spouses.push(resolveCanonicalIds(rec.spouseId).familyId);
        if (rec.partnerId) spouses.push(resolveCanonicalIds(rec.partnerId).familyId);

        if (parents.length || children.length || spouses.length) {
          g.addNodeAndEdges({
            id: canonId,
            name: rec.name || canonId,
            sex: normSex(rec.sex),
            parents: parents,
            children: children,
            spouses: spouses,
            dynamic: !(_state.baseFamilyGraph && _state.baseFamilyGraph.nodes.has(canonId))
          });
        }
      });
    }

    g.finalizeSiblings();
    return g;
  }

  function deriveExtendedFamily(state, rootCharId, opts) {
    opts = opts || {};
    var includeBridges = !!opts.includeBridges;
    var includeInLaws = opts.includeInLaws !== false;
    var g = opts._graph || buildRuntimeFamilyGraph(state);

    var rawRoot = (!rootCharId || rootCharId === 'player') ? ((state && state.myNode) || 'player') : rootCharId;
    var rootId = resolveCanonicalIds(rawRoot).familyId;
    var relatives = new Map();
    var byRelation = Object.create(null);

    if (!g.nodes.has(rootId)) {
      return { rootId: rootId, relatives: relatives, list: [], byRelation: byRelation };
    }

    function setRel(targetId, relation, extra) {
      if (!targetId || targetId === rootId || relatives.has(targetId)) return;
      var node = g.nodes.get(targetId);
      if (!node) return;
      if (node.virtualBridge && !includeBridges) return;

      var rt = g.relationTypes[relation] || DEFAULT_RELATION_TYPES[relation];
      var sex = node.sex || 'U';
      var path = (extra && extra.path) ? extra.path : [rootId, targetId];
      var viaDynamic = false;
      for (var i = 0; i < path.length; i++) {
        var pn = g.nodes.get(path[i]);
        if (pn && pn.dynamic) { viaDynamic = true; break; }
      }
      var dead = state ? isDeadInLedgerOrState(state, targetId) : false;

      var entry = Object.assign({
        id: targetId,
        name: node.name || targetId,
        sex: sex,
        relation: relation,
        label: rt && rt.labels ? (rt.labels[sex] || rt.labels.U || relation) : relation,
        degree: rt && rt.degree != null ? rt.degree : 2,
        saveTieWeight: rt && rt.saveTieWeight != null ? rt.saveTieWeight : 0,
        bondTier: rt ? rt.bondTier : null,
        via: (extra && extra.via) || 'blood',
        path: path,
        viaDynamicKid: viaDynamic,
        alive: !dead,
        dead: dead,
        virtualBridge: !!node.virtualBridge
      }, extra || {});
      entry.path = path;
      entry.viaDynamicKid = viaDynamic;

      relatives.set(targetId, entry);
      if (!byRelation[relation]) byRelation[relation] = [];
      byRelation[relation].push(entry);
    }

    var myParents = g.parents.get(rootId) || new Set();
    var myChildren = g.children.get(rootId) || new Set();
    var mySpouses = g.spouses.get(rootId) || new Set();
    var mySiblings = g.siblings.get(rootId) || new Set();

    // 1. Immediate family
    myParents.forEach(function (p) { setRel(p, 'parent', { via: 'blood', path: [rootId, p] }); });
    myChildren.forEach(function (c) { setRel(c, 'child', { via: 'blood', path: [rootId, c] }); });
    mySpouses.forEach(function (sp) { setRel(sp, 'spouse', { via: 'marriage', path: [rootId, sp] }); });
    mySiblings.forEach(function (s) { setRel(s, 'sibling', { via: 'blood', path: [rootId, s] }); });

    // 2. Grandparents & Grandchildren
    var myGrandparents = new Set();
    var gpViaParent = new Map();
    myParents.forEach(function (p) {
      (g.parents.get(p) || new Set()).forEach(function (gp) {
        myGrandparents.add(gp);
        if (!gpViaParent.has(gp)) gpViaParent.set(gp, p);
        setRel(gp, 'grandparent', { via: 'blood', path: [rootId, p, gp] });
      });
    });
    myChildren.forEach(function (c) {
      (g.children.get(c) || new Set()).forEach(function (gc) {
        setRel(gc, 'grandchild', { via: 'blood', path: [rootId, c, gc] });
      });
    });

    // 3. Uncles & Aunts (parent's siblings + their spouses)
    var parentSibs = new Map(); // sibId -> viaParentId
    myParents.forEach(function (p) {
      (g.siblings.get(p) || new Set()).forEach(function (ps) {
        if (ps === rootId || myParents.has(ps)) return;
        if (!parentSibs.has(ps)) parentSibs.set(ps, p);
        var n = g.nodes.get(ps);
        setRel(ps, n && n.sex === 'F' ? 'aunt' : 'uncle', { via: 'blood', path: [rootId, p, ps] });
      });
    });
    parentSibs.forEach(function (p, ps) {
      (g.spouses.get(ps) || new Set()).forEach(function (sp) {
        if (sp === rootId || myParents.has(sp)) return;
        var n = g.nodes.get(sp);
        setRel(sp, n && n.sex === 'F' ? 'aunt' : 'uncle', { via: 'marriage', path: [rootId, p, ps, sp] });
      });
    });

    // 4. Nephews & Nieces (sibling's children + spouse's sibling's children)
    mySiblings.forEach(function (s) {
      (g.children.get(s) || new Set()).forEach(function (k) {
        var n = g.nodes.get(k);
        setRel(k, n && n.sex === 'F' ? 'niece' : 'nephew', { via: 'blood', path: [rootId, s, k] });
      });
    });
    mySpouses.forEach(function (sp) {
      (g.siblings.get(sp) || new Set()).forEach(function (s) {
        (g.children.get(s) || new Set()).forEach(function (k) {
          var n = g.nodes.get(k);
          setRel(k, n && n.sex === 'F' ? 'niece' : 'nephew', { via: 'marriage', path: [rootId, sp, s, k] });
        });
      });
    });

    // 5. Cousins (first + first once removed downward & upward for symmetry)
    var firstCousins = new Map(); // cousinId -> path
    parentSibs.forEach(function (p, u) {
      (g.children.get(u) || new Set()).forEach(function (c) {
        var pth = [rootId, p, u, c];
        if (!firstCousins.has(c)) firstCousins.set(c, pth);
        setRel(c, 'cousin', { cousinDegree: 'first', via: 'blood', path: pth });
      });
    });
    firstCousins.forEach(function (pth, fc) {
      (g.children.get(fc) || new Set()).forEach(function (c2) {
        setRel(c2, 'cousin', { cousinDegree: 'first_once_removed', via: 'blood', path: pth.concat([c2]) });
      });
    });
    myGrandparents.forEach(function (gp) {
      var p = gpViaParent.get(gp);
      (g.siblings.get(gp) || new Set()).forEach(function (gpSib) {
        (g.children.get(gpSib) || new Set()).forEach(function (cUp) {
          setRel(cUp, 'cousin', { cousinDegree: 'first_once_removed', via: 'blood', path: [rootId, p, gp, gpSib, cUp] });
        });
      });
    });

    // 6. In-laws (parent-in-law, child-in-law, sibling-in-law)
    if (includeInLaws) {
      mySpouses.forEach(function (sp) {
        (g.parents.get(sp) || new Set()).forEach(function (pil) {
          setRel(pil, 'parent_in_law', { via: 'marriage', path: [rootId, sp, pil] });
        });
        (g.siblings.get(sp) || new Set()).forEach(function (sil) {
          setRel(sil, 'sibling_in_law', { via: 'marriage', path: [rootId, sp, sil] });
        });
      });
      myChildren.forEach(function (c) {
        (g.spouses.get(c) || new Set()).forEach(function (cil) {
          setRel(cil, 'child_in_law', { via: 'marriage', path: [rootId, c, cil] });
        });
      });
      mySiblings.forEach(function (s) {
        (g.spouses.get(s) || new Set()).forEach(function (sil) {
          setRel(sil, 'sibling_in_law', { via: 'marriage', path: [rootId, s, sil] });
        });
      });
    }

    return {
      rootId: rootId,
      relatives: relatives,
      list: Array.from(relatives.values()),
      byRelation: byRelation
    };
  }

  function rescueHookForWeight(weight) {
    if (weight >= 95) return 'blood_oath_intervention';
    if (weight >= 75) return 'kin_vanguard_intervention';
    if (weight >= 60) return 'cousin_rescue_sortie';
    if (weight >= 50) return 'in_law_intervention';
    return null;
  }

  function hasFamilyTie(state, charA, charB, opts) {
    opts = opts || {};
    var aId = (!charA || charA === 'player') ? ((state && state.myNode) || 'player') : charA;
    var bId = charB;
    if (!bId || isBorutoContent(aId) || isBorutoContent(bId)) {
      return {
        linked: false,
        tied: false,
        relation: null,
        label: null,
        degree: null,
        saveTieWeight: 0,
        bondTier: null,
        path: [],
        via: null,
        viaDynamicKid: false,
        rescueHook: null
      };
    }

    var minWeight = opts.minWeight != null ? Number(opts.minWeight) : 0;
    var allowed = Array.isArray(opts.allowedRelations) ? opts.allowedRelations : null;

    var derived = deriveExtendedFamily(state, aId, {
      includeBridges: true,
      includeInLaws: opts.includeInLaws !== false
    });

    var bInfo = resolveCanonicalIds(bId);
    var match = null;
    for (var i = 0; i < bInfo.aliases.length; i++) {
      if (derived.relatives.has(bInfo.aliases[i])) {
        match = derived.relatives.get(bInfo.aliases[i]);
        break;
      }
    }

    if (!match) {
      return {
        linked: false,
        tied: false,
        relation: null,
        label: null,
        degree: null,
        saveTieWeight: 0,
        bondTier: null,
        path: [],
        via: null,
        viaDynamicKid: false,
        rescueHook: null
      };
    }

    var weightOk = match.saveTieWeight >= minWeight;
    var relOk = !allowed || allowed.indexOf(match.relation) >= 0;
    var ok = weightOk && relOk;

    return {
      linked: ok,
      tied: ok,
      relation: ok ? match.relation : null,
      label: ok ? match.label : null,
      degree: ok ? match.degree : null,
      saveTieWeight: ok ? match.saveTieWeight : 0,
      bondTier: ok ? match.bondTier : null,
      cousinDegree: ok ? (match.cousinDegree || null) : null,
      path: ok ? match.path : [],
      via: ok ? match.via : null,
      viaDynamicKid: ok ? !!match.viaDynamicKid : false,
      rescueHook: ok ? rescueHookForWeight(match.saveTieWeight) : null
    };
  }

  /* --------------------------------------------------------------------------
   * 4. SAVEABLE CANON DEATHS GATE & RESOLUTION ENGINE
   * -------------------------------------------------------------------------- */
  function getSaveableDeath(deathIdOrCharId) {
    if (!deathIdOrCharId) return null;
    var key = String(deathIdOrCharId).trim();
    if (_state.saveableById[key]) return _state.saveableById[key];
    if (_state.saveableByLedgerKey[key]) return _state.saveableByLedgerKey[key];
    if (_state.saveableByNpcId[key]) return _state.saveableByNpcId[key];

    var info = resolveCanonicalIds(key);
    for (var i = 0; i < info.aliases.length; i++) {
      var a = info.aliases[i];
      if (_state.saveableByNpcId[a]) return _state.saveableByNpcId[a];
    }
    return null;
  }

  function getNpcRelationship(state, targetNpcId) {
    if (!state || !targetNpcId) return null;
    var info = resolveCanonicalIds(targetNpcId);

    // Check S.npc across all canonical aliases
    if (state.npc && typeof state.npc === 'object') {
      for (var i = 0; i < info.aliases.length; i++) {
        var aid = info.aliases[i];
        var rec = state.npc[aid];
        if (rec && typeof rec === 'object') {
          var met = !!(rec.met || rec.mt || rec.bond > 0 || rec.rel > 0 || rec.st || rec.role);
          if (!met) continue;
          return {
            id: aid,
            met: true,
            bond: Number(rec.bond != null ? rec.bond : (rec.rel != null ? rec.rel : 0)) || 0,
            role: normStr(rec.role || rec.st || 'friend')
          };
        }
      }
    }

    // Check S.partner
    if (state.partner) {
      var pid = typeof state.partner === 'string' ? state.partner : (state.partner.charId || state.partner.id);
      if (pid && info.aliases.indexOf(pid) >= 0) {
        return { id: pid, met: true, bond: 100, role: 'lover' };
      }
    }

    // Check S.sensei
    if (state.sensei) {
      var sid = typeof state.sensei === 'string' ? state.sensei : (state.sensei.charId || state.sensei.id);
      if (sid && info.aliases.indexOf(sid) >= 0) {
        return { id: sid, met: true, bond: 80, role: 'sensei' };
      }
    }

    // Check S.squad / S.students
    var squadLists = [
      { arr: state.squad, role: 'teammate' },
      { arr: state.students, role: 'student' }
    ];
    for (var g = 0; g < squadLists.length; g++) {
      var arr = squadLists[g].arr;
      if (!Array.isArray(arr)) continue;
      for (var j = 0; j < arr.length; j++) {
        var item = arr[j];
        var iid = typeof item === 'string' ? item : (item && (item.charId || item.id));
        if (iid && info.aliases.indexOf(iid) >= 0) {
          return { id: iid, met: true, bond: 75, role: squadLists[g].role };
        }
      }
    }

    return null;
  }

  function evaluateConnectionRule(state, rule) {
    if (!state || !rule || !rule.type) return { matched: false };

    if (rule.type === 'family') {
      var playerId = state.myNode || 'player';
      var tie = hasFamilyTie(state, playerId, rule.targetNpcId, {
        allowedRelations: rule.relations,
        minWeight: 60,
        includeInLaws: false
      });
      if (tie.linked) {
        return {
          matched: true,
          type: 'family',
          relation: tie.relation,
          label: tie.label,
          saveTieWeight: tie.saveTieWeight,
          viaDynamicKid: tie.viaDynamicKid,
          rescueHook: tie.rescueHook
        };
      }
      return { matched: false };
    }

    if (rule.type === 'sameClan') {
      var playerClan = normalizeClanId(state.clanId || state.clan || state.cl);
      if (!playerClan || playerClan === 'clan_none' || playerClan === 'clan_civilian') {
        return { matched: false };
      }
      var allowedClans = (rule.clanIds || []).map(normalizeClanId);
      if (allowedClans.indexOf(playerClan) >= 0) {
        return { matched: true, type: 'sameClan', clanId: playerClan };
      }
      return { matched: false };
    }

    if (rule.type === 'closeBond') {
      var rel = getNpcRelationship(state, rule.targetNpcId);
      if (!rel || !rel.met) return { matched: false };
      var autoRoles = ['sensei', 'student', 'teammate', 'lover', 'spouse'];
      if (autoRoles.indexOf(rel.role) >= 0) {
        return { matched: true, type: 'closeBond', role: rel.role, bond: rel.bond };
      }
      var allowedRoles = Array.isArray(rule.roles) ? rule.roles.map(normStr) : ['friend', 'rival'];
      var minBond = Number(rule.minBond != null ? rule.minBond : 60);
      var roleMatches = allowedRoles.indexOf(rel.role) >= 0 || rel.role === 'bestfriend' || rel.role === 'ally' || rel.role === 'family';
      if (roleMatches && rel.bond >= minBond) {
        return { matched: true, type: 'closeBond', role: rel.role, bond: rel.bond };
      }
      return { matched: false };
    }

    return { matched: false };
  }

  function canTriggerSaveableDeath(state, deathIdOrCharId, opts) {
    opts = opts || {};
    var def = getSaveableDeath(deathIdOrCharId);
    if (!def) {
      return { eligible: false, reason: 'unknown_saveable_death', allowStranger: false, matchedRules: [] };
    }
    if (isBorutoContent(def)) {
      return { eligible: false, reason: 'boruto_blocked', allowStranger: false, matchedRules: [] };
    }
    if (!state || typeof state !== 'object') {
      return { eligible: false, reason: 'no_state', questId: def.id, allowStranger: false, matchedRules: [] };
    }

    // Hard allowStranger: false invariant
    if (def.allowStranger !== false) {
      return { eligible: false, reason: 'stranger_policy_violation', questId: def.id, allowStranger: false, matchedRules: [] };
    }

    var targets = Array.isArray(def.targetNpcIds) && def.targetNpcIds.length
      ? def.targetNpcIds
      : ((def.successOutcome && def.successOutcome.keepAliveNpcIds) || []);

    // Already resolved?
    var savedCanon = state.ledger && state.ledger.savedCanon && state.ledger.savedCanon[def.worldLedgerKey];
    if (savedCanon && savedCanon.worldLedgerState) {
      return {
        eligible: false,
        reason: 'already_resolved:' + savedCanon.worldLedgerState,
        questId: def.id,
        worldLedgerKey: def.worldLedgerKey,
        targetNpcIds: targets,
        allowStranger: false,
        matchedRules: []
      };
    }

    // Permanently dead in Shared World Ledger? Cannot save the dead!
    for (var t = 0; t < targets.length; t++) {
      if (isDeadInLedgerOrState(state, targets[t], opts.year)) {
        return {
          eligible: false,
          reason: 'already_dead_in_ledger',
          deadNpcId: targets[t],
          questId: def.id,
          worldLedgerKey: def.worldLedgerKey,
          targetNpcIds: targets,
          allowStranger: false,
          matchedRules: []
        };
      }
    }

    // Timeline check (with ws <-> warring normalization)
    if (!opts.ignoreTimeline && Array.isArray(def.timelines) && def.timelines.length) {
      var curTl = getTimelineForState(state);
      var defTls = def.timelines.map(normalizeTimeline);
      if (defTls.indexOf(curTl) < 0) {
        return {
          eligible: false,
          reason: 'wrong_timeline',
          currentTimeline: curTl,
          requiredTimelines: defTls,
          questId: def.id,
          worldLedgerKey: def.worldLedgerKey,
          targetNpcIds: targets,
          allowStranger: false,
          matchedRules: []
        };
      }
    }

    // Year window check
    var yr = opts.year != null ? Number(opts.year) : getCurYear(state);
    if (!opts.ignoreWindow) {
      if (def.yearMin != null && yr < def.yearMin) {
        return { eligible: false, reason: 'before_window', year: yr, yearMin: def.yearMin, questId: def.id, allowStranger: false, matchedRules: [] };
      }
      if (def.yearMax != null && yr > def.yearMax) {
        return { eligible: false, reason: 'after_window', year: yr, yearMax: def.yearMax, questId: def.id, allowStranger: false, matchedRules: [] };
      }
    }

    // Minimum age check
    if (!opts.ignoreAge && def.minAge != null && state.age != null && Number(state.age) < Number(def.minAge)) {
      return { eligible: false, reason: 'below_min_age', age: state.age, minAge: def.minAge, questId: def.id, allowStranger: false, matchedRules: [] };
    }

    // Connection gate (strictly requires at least one real connection; strangers NEVER pass)
    var rules = Array.isArray(def.requiresConnection) ? def.requiresConnection : [];
    var matchedRules = [];
    for (var r = 0; r < rules.length; r++) {
      var res = evaluateConnectionRule(state, rules[r]);
      if (res.matched) matchedRules.push(res);
    }

    if (!matchedRules.length) {
      return {
        eligible: false,
        reason: 'no_connection_stranger_blocked',
        questId: def.id,
        worldLedgerKey: def.worldLedgerKey,
        targetNpcIds: targets,
        allowStranger: false,
        matchedRules: []
      };
    }

    return {
      eligible: true,
      reason: 'ok',
      questId: def.id,
      title: def.title,
      worldLedgerKey: def.worldLedgerKey,
      canonDeathYear: def.canonDeathYear,
      targetNpcIds: targets,
      allowStranger: false,
      matchedRules: matchedRules
    };
  }

  function getEligibleSaveableDeaths(state, year, opts) {
    var out = [];
    var baseOpts = Object.assign({}, opts || {});
    if (year != null) baseOpts.year = year;
    for (var i = 0; i < _state.saveableList.length; i++) {
      var def = _state.saveableList[i];
      var check = canTriggerSaveableDeath(state, def.id, baseOpts);
      if (check.eligible) {
        out.push({ quest: def, check: check });
      }
    }
    return out;
  }

  function propagateExtendedFamilyReactions(state, deadCharId, eventMeta) {
    var L = ensureLedgerState(state);
    if (!L) return 0;
    var derived = deriveExtendedFamily(state, deadCharId, { includeBridges: false, includeInLaws: true });
    var count = 0;
    var yr = (eventMeta && eventMeta.year != null) ? eventMeta.year : getCurYear(state);
    var killer = (eventMeta && eventMeta.killer) || 'canon_fate';
    var eventId = (eventMeta && eventMeta.eventId) || ('scd_death_' + deadCharId + '_' + yr);

    derived.list.forEach(function (rel) {
      if (rel.dead || rel.id === (state.myNode || 'player')) return;
      if (!Array.isArray(L.reactions[rel.id])) L.reactions[rel.id] = [];
      var exists = L.reactions[rel.id].some(function (x) {
        return x.eventId === eventId && x.targetId === deadCharId;
      });
      if (exists) return;

      var isVendetta = killer === 'player' && rel.saveTieWeight >= 60;
      L.reactions[rel.id].push({
        type: isVendetta ? 'kin_vendetta' : 'kin_grief',
        eventId: eventId,
        targetId: deadCharId,
        kinRelation: rel.relation,
        kinLabel: rel.label,
        saveTieWeight: rel.saveTieWeight,
        year: yr,
        source: (eventMeta && eventMeta.source) || 'quest_continuity_bridge',
        text: rel.name + ' (' + rel.label + ') mourns the loss of ' + (eventMeta && eventMeta.name || deadCharId) + '.'
      });
      if (isVendetta) {
        L.vendettas[rel.id] = {
          active: true,
          reason: 'Slain kin (' + rel.label + '): ' + (eventMeta && eventMeta.name || deadCharId),
          year: yr,
          targetId: deadCharId
        };
      }
      count++;
    });
    return count;
  }

  function routeActiveQuestsForDeadActor(state, deadCharId, year) {
    var q = ensureQuestBridgeState(state);
    if (!q) return 0;
    var info = resolveCanonicalIds(deadCharId);
    var qe = getQuestEngine();
    var routed = 0;

    Object.keys(q.active).forEach(function (qid) {
      var act = q.active[qid];
      var def = (qe && typeof qe.getQuest === 'function') ? qe.getQuest(qid) : null;
      var actorIds = [];
      if (act && Array.isArray(act.actors)) actorIds = actorIds.concat(act.actors);
      if (act && act.targetNpcId) actorIds.push(act.targetNpcId);
      if (def && Array.isArray(def.actors)) actorIds = actorIds.concat(def.actors);
      if (def && Array.isArray(def.targetNpcIds)) actorIds = actorIds.concat(def.targetNpcIds);
      if (def && def.giver && def.giver.charId) actorIds.push(def.giver.charId);

      var hits = actorIds.some(function (aid) {
        return info.aliases.indexOf(aid) >= 0;
      });
      if (hits && !q.aftermathRoutes[qid]) {
        q.aftermathRoutes[qid] = {
          questId: qid,
          deadActorId: deadCharId,
          routedAtYear: year != null ? year : getCurYear(state),
          mode: 'aftermath_memorial'
        };
        if (act && typeof act === 'object') {
          act.aftermathRouted = true;
          act.deadActorId = deadCharId;
        }
        routed++;
      }
    });
    return routed;
  }

  function resolveSaveableDeath(state, deathIdOrCharId, outcome, meta) {
    meta = meta || {};
    var def = getSaveableDeath(deathIdOrCharId);
    if (!def) return { ok: false, reason: 'unknown_saveable_death' };
    if (isBorutoContent(def)) return { ok: false, reason: 'boruto_blocked' };
    if (!state || typeof state !== 'object') return { ok: false, reason: 'no_state' };

    var q = ensureQuestBridgeState(state);
    var L = ensureLedgerState(state);
    var ledger = getLedger();
    var yr = meta.year != null ? Number(meta.year) : getCurYear(state);

    var rawOut = outcome;
    if (outcome && typeof outcome === 'object') {
      if (outcome.outcome != null) rawOut = outcome.outcome;
      else if (outcome.saved === true) rawOut = 'alive_saved';
      else if (outcome.saved === false) rawOut = 'dead_canon';
      meta = Object.assign({}, outcome, meta);
    }
    var normalizedOutcome = (rawOut === 'alive_saved' || rawOut === 'saved' || rawOut === true)
      ? 'alive_saved'
      : ((rawOut === 'dead_canon' || rawOut === 'failed' || rawOut === false) ? 'dead_canon' : '');
    if (!normalizedOutcome) {
      return { ok: false, reason: 'invalid_outcome', expected: ['alive_saved', 'dead_canon'] };
    }

    var existing = L.savedCanon[def.worldLedgerKey];
    if (existing && existing.worldLedgerState === normalizedOutcome) {
      return {
        ok: true,
        alreadyResolved: true,
        outcome: normalizedOutcome,
        questId: def.id,
        worldLedgerKey: def.worldLedgerKey
      };
    }

    if (normalizedOutcome === 'alive_saved') {
      // Zero-resurrection guard
      if (existing && existing.worldLedgerState === 'dead_canon') {
        return { ok: false, reason: 'cannot_resurrect_dead_actor', questId: def.id, worldLedgerKey: def.worldLedgerKey };
      }
      var keepIds = (def.successOutcome && Array.isArray(def.successOutcome.keepAliveNpcIds) && def.successOutcome.keepAliveNpcIds.length)
        ? def.successOutcome.keepAliveNpcIds
        : (def.targetNpcIds || []);

      for (var k = 0; k < keepIds.length; k++) {
        if (isDeadInLedgerOrState(state, keepIds[k], yr)) {
          return {
            ok: false,
            reason: 'cannot_resurrect_dead_actor',
            deadNpcId: keepIds[k],
            questId: def.id,
            worldLedgerKey: def.worldLedgerKey
          };
        }
      }

      // Enforce connection policy on save unless explicitly bypassed by migration/import
      if (!meta.skipConnectionCheck) {
        var gate = canTriggerSaveableDeath(state, def.id, {
          year: yr,
          ignoreWindow: !!meta.ignoreWindow,
          ignoreTimeline: !!meta.ignoreTimeline,
          ignoreAge: !!meta.ignoreAge
        });
        if (!gate.eligible) {
          return {
            ok: false,
            reason: gate.reason,
            questId: def.id,
            worldLedgerKey: def.worldLedgerKey
          };
        }
      }

      // Apply alive_saved across S.saved, S.ledger.savedCanon, S.quests, and WLEDGER
      for (var i = 0; i < keepIds.length; i++) {
        var cid = keepIds[i];
        var info = resolveCanonicalIds(cid);
        var saveRec = {
          saved: true,
          worldLedgerState: 'alive_saved',
          year: yr,
          questId: def.id,
          worldLedgerKey: def.worldLedgerKey
        };
        for (var a = 0; a < info.aliases.length; a++) {
          var alias = info.aliases[a];
          state.saved[alias] = saveRec;
          q.flags['saved.' + alias] = true;
          delete q.flags['dead.' + alias];
        }
        // Apply followUpBondBonus
        var bonus = (def.successOutcome && Number(def.successOutcome.followUpBondBonus)) || 0;
        if (bonus > 0) {
          var npcKey = state.npc[cid] ? cid : (state.npc[info.charId] ? info.charId : cid);
          if (!state.npc[npcKey]) state.npc[npcKey] = { rel: 0, st: 'ally', met: 1, alive: true };
          state.npc[npcKey].rel = Math.min(100, (Number(state.npc[npcKey].rel) || 0) + bonus);
          state.npc[npcKey].alive = true;
          delete state.npc[npcKey].dead;
        }
      }

      L.savedCanon[def.worldLedgerKey] = {
        saved: true,
        worldLedgerState: 'alive_saved',
        year: yr,
        questId: def.id,
        npcIds: keepIds.slice(),
        rippleEffect: (def.successOutcome && def.successOutcome.rippleEffect) || '',
        chronicleLog: (def.successOutcome && def.successOutcome.chronicleLog) || ''
      };
      q.savedDeaths[def.id] = {
        outcome: 'alive_saved',
        year: yr,
        worldLedgerKey: def.worldLedgerKey,
        npcIds: keepIds.slice()
      };
      q.resolved[def.id] = {
        outcome: 'alive_saved',
        year: yr,
        worldLedgerKey: def.worldLedgerKey
      };

      // Strict once-only rewards guard
      var rewardKey = 'scd:' + def.id;
      var rewardsApplied = false;
      if (!q.claimedRewards[rewardKey] && def.successOutcome && def.successOutcome.rewards) {
        var rw = def.successOutcome.rewards;
        if (rw.qc) state.qCredits = (Number(state.qCredits) || 0) + Number(rw.qc);
        if (rw.ryo) state.ryo = (Number(state.ryo) || 0) + Number(rw.ryo);
        if (rw.xp) state.xp = (Number(state.xp) || 0) + Number(rw.xp);
        if (rw.rep) state.rep = (Number(state.rep) || 0) + Number(rw.rep);
        q.claimedRewards[rewardKey] = { year: yr, rewards: Object.assign({}, rw) };
        rewardsApplied = true;
      }

      var evPayload = {
        type: 'canon_death_averted',
        worldLedgerKey: def.worldLedgerKey,
        questId: def.id,
        year: yr,
        region: def.region || '',
        actors: keepIds.slice(),
        targetId: keepIds[0] || '',
        summary: (def.successOutcome && def.successOutcome.chronicleLog) || ('Saved ' + def.targetName + ' from canon death.'),
        source: 'saveable_canon_death',
        state: state
      };
      var recordedEv = (ledger && typeof ledger.recordEvent === 'function')
        ? ledger.recordEvent(evPayload, state)
        : (L.events.push(Object.assign({ id: 'ev_' + (++L.seq) }, evPayload)), evPayload);

      if (typeof save === 'function') { try { save(); } catch (e) {} }
      return {
        ok: true,
        outcome: 'alive_saved',
        questId: def.id,
        worldLedgerKey: def.worldLedgerKey,
        keepAliveNpcIds: keepIds.slice(),
        rewardsApplied: rewardsApplied,
        event: recordedEv
      };
    }

    // ---- outcome === 'dead_canon' ----
    var deadIds = (def.failureOutcome && Array.isArray(def.failureOutcome.permanentDeathNpcIds) && def.failureOutcome.permanentDeathNpcIds.length)
      ? def.failureOutcome.permanentDeathNpcIds
      : (def.targetNpcIds || []);

    var familyReactionsCount = 0;
    var aftermathRoutedCount = 0;

    for (var d = 0; d < deadIds.length; d++) {
      var did = deadIds[d];
      var dInfo = resolveCanonicalIds(did);

      // Strip S.saved across all aliases
      for (var da = 0; da < dInfo.aliases.length; da++) {
        delete state.saved[dInfo.aliases[da]];
        delete q.flags['saved.' + dInfo.aliases[da]];
        q.flags['dead.' + dInfo.aliases[da]] = true;
      }

      var deathOpts = {
        year: yr,
        region: def.region || '',
        cause: meta.cause || (def.failureOutcome && def.failureOutcome.chronicleLog) || def.title,
        source: 'saveable_canon_death',
        killer: meta.killer || 'canon_fate',
        worldLedgerKey: def.worldLedgerKey,
        name: def.targetName || did,
        state: state
      };

      var deathRec = null;
      if (ledger && typeof ledger.recordDeath === 'function') {
        deathRec = ledger.recordDeath(did, deathOpts);
        // Also record canonical char_* / familyId alias if different so every lookup hits
        if (dInfo.charId && dInfo.charId !== did) {
          ledger.recordDeath(dInfo.charId, Object.assign({}, deathOpts, { silent: true }));
        }
      } else {
        deathRec = { id: did, name: deathOpts.name, year: yr, cause: deathOpts.cause, source: deathOpts.source, killer: deathOpts.killer };
        L.deaths[did] = deathRec;
        if (dInfo.charId) L.deaths[dInfo.charId] = deathRec;
      }

      // Sync both world-ledger (.dead = 1) and quests.js (.alive = false)
      for (var db = 0; db < dInfo.aliases.length; db++) {
        var al = dInfo.aliases[db];
        if (state.npc[al] || al === did || al === dInfo.charId) {
          if (!state.npc[al]) state.npc[al] = { rel: 0, st: '', met: 0 };
          state.npc[al].dead = 1;
          state.npc[al].alive = false;
          state.npc[al].deadYear = yr;
          state.npc[al].deadCause = deathOpts.cause;
        }
        q.deadActors[al] = {
          id: al,
          year: yr,
          cause: deathOpts.cause,
          worldLedgerKey: def.worldLedgerKey,
          questId: def.id
        };
      }

      familyReactionsCount += propagateExtendedFamilyReactions(state, did, {
        year: yr,
        killer: deathOpts.killer,
        name: def.targetName || did,
        source: 'saveable_canon_death',
        eventId: 'scd_dead_' + def.id
      });
      aftermathRoutedCount += routeActiveQuestsForDeadActor(state, did, yr);
    }

    L.savedCanon[def.worldLedgerKey] = {
      saved: false,
      worldLedgerState: 'dead_canon',
      year: yr,
      questId: def.id,
      npcIds: deadIds.slice(),
      aftermath: (def.failureOutcome && def.failureOutcome.aftermath) || ''
    };
    q.savedDeaths[def.id] = {
      outcome: 'dead_canon',
      year: yr,
      worldLedgerKey: def.worldLedgerKey,
      npcIds: deadIds.slice()
    };
    q.resolved[def.id] = {
      outcome: 'dead_canon',
      year: yr,
      worldLedgerKey: def.worldLedgerKey
    };

    if (ledger && typeof ledger.syncAllSystems === 'function') {
      ledger.syncAllSystems(state);
    }

    if (typeof save === 'function') { try { save(); } catch (e) {} }
    return {
      ok: true,
      outcome: 'dead_canon',
      questId: def.id,
      worldLedgerKey: def.worldLedgerKey,
      permanentDeathNpcIds: deadIds.slice(),
      familyReactionsCount: familyReactionsCount,
      aftermathRoutedCount: aftermathRoutedCount
    };
  }

  /* --------------------------------------------------------------------------
   * 5. QUEST ENGINE <-> LEDGER <-> FAMILY CONTINUITY HOOKS
   * -------------------------------------------------------------------------- */
  function evaluateQuestActorState(state, charId, year) {
    var info = resolveCanonicalIds(charId);
    var yr = year != null ? Number(year) : getCurYear(state);

    // 1. Permanent death always takes top precedence
    if (isDeadInLedgerOrState(state, charId, yr)) {
      var isCanonDeath = false;
      var detail = null;
      var ledger = getLedger();
      for (var i = 0; i < info.aliases.length; i++) {
        if (ledger && typeof ledger.getDeath === 'function') {
          var d = ledger.getDeath(info.aliases[i], state);
          if (d) {
            detail = d;
            if (d.source === 'saveable_canon_death' || d.source === 'canon_death') isCanonDeath = true;
            break;
          }
        }
      }
      return {
        charId: charId,
        canonicalId: info.familyId,
        state: isCanonDeath ? 'dead_canon' : 'dead_ledger',
        dead: true,
        saved: false,
        detail: detail
      };
    }

    // 2. Saved from canon death
    var savedHit = isSavedInState(state, charId);
    if (savedHit) {
      return {
        charId: charId,
        canonicalId: info.familyId,
        state: 'alive_saved',
        dead: false,
        saved: true,
        detail: savedHit.record
      };
    }

    // 3. Captive / missing status flags
    var qFlags = (state && state.quests && state.quests.flags) || {};
    for (var j = 0; j < info.aliases.length; j++) {
      var a = info.aliases[j];
      if (qFlags['captive.' + a] || (state && state.npc && state.npc[a] && state.npc[a].captive)) {
        return { charId: charId, canonicalId: info.familyId, state: 'captive', dead: false, saved: false, detail: null };
      }
      if (qFlags['missing.' + a] || (state && state.npc && state.npc[a] && state.npc[a].missing)) {
        return { charId: charId, canonicalId: info.familyId, state: 'missing', dead: false, saved: false, detail: null };
      }
    }

    return {
      charId: charId,
      canonicalId: info.familyId,
      state: 'alive',
      dead: false,
      saved: false,
      detail: null
    };
  }

  function onQuestEvent(state, evt) {
    if (!state || !evt || typeof evt !== 'object') return { ok: false, reason: 'invalid_event' };
    if (isBorutoContent(evt)) return { ok: false, reason: 'boruto_blocked' };

    var q = ensureQuestBridgeState(state);
    var L = ensureLedgerState(state);
    var ledger = getLedger();
    var yr = evt.year != null ? Number(evt.year) : getCurYear(state);
    var type = normStr(evt.type || 'quest_event');
    var recorded = { ok: true, type: type, deaths: [], events: [], witnessesNotified: 0, aftermathRouted: 0 };

    // Handle quest kills -> permanent WLEDGER.recordDeath + extended family reactions + aftermath routing
    if (type === 'quest_kill' || type === 'kill' || evt.killedNpcId || (Array.isArray(evt.killedNpcIds) && evt.killedNpcIds.length)) {
      var killList = [];
      if (evt.killedNpcId) killList.push(evt.killedNpcId);
      if (Array.isArray(evt.killedNpcIds)) killList = killList.concat(evt.killedNpcIds);
      if (!killList.length && evt.targetId) killList.push(evt.targetId);

      for (var i = 0; i < killList.length; i++) {
        var kid = killList[i];
        var kInfo = resolveCanonicalIds(kid);
        var dOpts = {
          year: yr,
          region: evt.region || '',
          cause: evt.cause || evt.summary || ('Slain in quest ' + (evt.questId || '')),
          source: 'quest',
          killer: evt.killer || 'player',
          questId: evt.questId || '',
          name: evt.targetName || kid,
          state: state
        };
        var dRec = (ledger && typeof ledger.recordDeath === 'function')
          ? ledger.recordDeath(kid, dOpts)
          : (L.deaths[kid] = Object.assign({ id: kid }, dOpts));
        recorded.deaths.push(dRec);

        for (var a = 0; a < kInfo.aliases.length; a++) {
          var al = kInfo.aliases[a];
          delete state.saved[al];
          delete q.flags['saved.' + al];
          q.flags['dead.' + al] = true;
          q.deadActors[al] = { id: al, year: yr, cause: dOpts.cause, questId: evt.questId || '' };
          if (state.npc[al]) {
            state.npc[al].dead = 1;
            state.npc[al].alive = false;
            state.npc[al].deadYear = yr;
          }
        }

        recorded.witnessesNotified += propagateExtendedFamilyReactions(state, kid, {
          year: yr,
          killer: dOpts.killer,
          name: dOpts.name,
          source: 'quest',
          eventId: 'qkill_' + (evt.questId || 'q') + '_' + kid + '_' + yr
        });
        recorded.aftermathRouted += routeActiveQuestsForDeadActor(state, kid, yr);
      }
    }

    // Record world event into WLEDGER
    var evObj = {
      type: type,
      questId: evt.questId || '',
      year: yr,
      region: evt.region || '',
      actors: Array.isArray(evt.actors) ? evt.actors.slice() : (evt.targetId ? [evt.targetId] : []),
      witnesses: Array.isArray(evt.witnesses) ? evt.witnesses.slice() : [],
      summary: evt.summary || evt.text || (type + (evt.questId ? ': ' + evt.questId : '')),
      source: 'quest_engine',
      state: state
    };
    var ledgerEv = (ledger && typeof ledger.recordEvent === 'function')
      ? ledger.recordEvent(evObj, state)
      : (L.events.push(Object.assign({ id: 'ev_' + (++L.seq) }, evObj)), evObj);
    recorded.events.push(ledgerEv);

    // Propagate witness reactions to explicitly present witnesses + present family members
    var witnessIds = new Set(evObj.witnesses);
    if (evt.notifyPresentFamily !== false && (type === 'quest_awakening' || type === 'quest_betrayal' || type === 'quest_completed')) {
      var playerFam = deriveExtendedFamily(state, state.myNode || 'player', { includeBridges: false, includeInLaws: false });
      playerFam.list.forEach(function (rel) {
        if (!rel.dead && evObj.actors.indexOf(rel.id) >= 0) witnessIds.add(rel.id);
      });
    }
    witnessIds.forEach(function (wid) {
      if (!wid || isDeadInLedgerOrState(state, wid, yr)) return;
      if (!Array.isArray(L.reactions[wid])) L.reactions[wid] = [];
      var evId = (ledgerEv && ledgerEv.id) || ('qev_' + type + '_' + yr);
      if (!L.reactions[wid].some(function (x) { return x.eventId === evId && x.type === ('witnessed_' + type); })) {
        L.reactions[wid].push({
          type: 'witnessed_' + type,
          eventId: evId,
          questId: evt.questId || '',
          year: yr,
          summary: evObj.summary
        });
        recorded.witnessesNotified++;
      }
    });

    q.consequences.push({
      type: type,
      questId: evt.questId || '',
      year: yr,
      summary: evObj.summary
    });

    return recorded;
  }

  function syncQuestContinuity(state) {
    if (!state || typeof state !== 'object') {
      return { deathsReconciled: 0, savedReconciled: 0, questDeathsBackfilled: 0, aftermathRouted: 0 };
    }
    var q = ensureQuestBridgeState(state);
    var L = ensureLedgerState(state);
    var ledger = getLedger();

    var deathsReconciled = 0;
    var savedReconciled = 0;
    var questDeathsBackfilled = 0;
    var aftermathRouted = 0;

    // 1. Backfill any quest-only death flags (S.quests.flags['dead.<id>']) into WLEDGER
    Object.keys(q.flags).forEach(function (fk) {
      if (fk.indexOf('dead.') !== 0 || !q.flags[fk]) return;
      var cid = fk.slice(5);
      if (!cid || isBorutoContent(cid)) return;
      var cInfo = resolveCanonicalIds(cid);
      var alreadyInLedger = cInfo.aliases.some(function (al) {
        return (ledger && typeof ledger.isDead === 'function')
          ? ledger.isDead(al, getCurYear(state), state)
          : !!(L.deaths && L.deaths[al]);
      });
      if (!alreadyInLedger) {
        if (ledger && typeof ledger.recordDeath === 'function') {
          ledger.recordDeath(cid, {
            year: getCurYear(state),
            cause: 'Deceased (quest flag backfill)',
            source: 'quest_sync',
            killer: 'unknown',
            silent: true,
            state: state
          });
        } else {
          L.deaths[cid] = { id: cid, year: getCurYear(state), cause: 'Deceased (quest flag backfill)', source: 'quest_sync' };
        }
        questDeathsBackfilled++;
      }
    });

    // 2. Run WLEDGER.syncAllSystems first so legacy S.killed / S.family deaths are in L.deaths
    if (ledger && typeof ledger.syncAllSystems === 'function') {
      ledger.syncAllSystems(state);
    }

    // 3. Reconcile ALL ledger deaths -> S.npc (.dead=1 AND .alive=false), S.quests.flags, S.quests.deadActors, strip S.saved
    Object.keys(L.deaths || {}).forEach(function (did) {
      var rec = L.deaths[did];
      if (!rec) return;
      var info = resolveCanonicalIds(did);
      for (var i = 0; i < info.aliases.length; i++) {
        var al = info.aliases[i];
        delete state.saved[al];
        delete q.flags['saved.' + al];
        q.flags['dead.' + al] = true;
        if (!q.deadActors[al]) {
          q.deadActors[al] = {
            id: al,
            year: rec.year != null ? rec.year : getCurYear(state),
            cause: rec.cause || 'Deceased',
            source: rec.source || 'ledger'
          };
        }
        if (state.npc[al]) {
          state.npc[al].dead = 1;
          state.npc[al].alive = false;
        }
      }
      aftermathRouted += routeActiveQuestsForDeadActor(state, did, rec.year);
      deathsReconciled++;
    });

    // 4. Reconcile S.ledger.savedCanon -> S.saved & S.quests.savedDeaths (only if NOT dead in ledger)
    Object.keys(L.savedCanon || {}).forEach(function (wlKey) {
      var rec = L.savedCanon[wlKey];
      if (!rec) return;
      var def = _state.saveableByLedgerKey[wlKey] || null;
      var npcIds = Array.isArray(rec.npcIds) ? rec.npcIds : [];

      if (rec.saved === true && rec.worldLedgerState === 'alive_saved') {
        var anyDead = npcIds.some(function (nid) { return isDeadInLedgerOrState(state, nid); });
        if (anyDead) {
          // Permanent death overrides savedCanon; zero resurrections!
          rec.saved = false;
          rec.worldLedgerState = 'dead_canon';
          npcIds.forEach(function (nid) {
            var info = resolveCanonicalIds(nid);
            info.aliases.forEach(function (al) {
              delete state.saved[al];
              delete q.flags['saved.' + al];
            });
          });
        } else {
          npcIds.forEach(function (nid) {
            var info = resolveCanonicalIds(nid);
            info.aliases.forEach(function (al) {
              if (!state.saved[al]) {
                state.saved[al] = {
                  saved: true,
                  worldLedgerState: 'alive_saved',
                  year: rec.year,
                  questId: rec.questId || (def && def.id) || '',
                  worldLedgerKey: wlKey
                };
              }
              q.flags['saved.' + al] = true;
            });
          });
          if (rec.questId && !q.savedDeaths[rec.questId]) {
            q.savedDeaths[rec.questId] = {
              outcome: 'alive_saved',
              year: rec.year,
              worldLedgerKey: wlKey,
              npcIds: npcIds.slice()
            };
          }
          savedReconciled++;
        }
      }
    });

    return {
      deathsReconciled: deathsReconciled,
      savedReconciled: savedReconciled,
      questDeathsBackfilled: questDeathsBackfilled,
      aftermathRouted: aftermathRouted
    };
  }

  /* --------------------------------------------------------------------------
   * 6. INITIALIZATION & WIRING
   * -------------------------------------------------------------------------- */
  var _canonAliveWrapped = false;

  function installCanonAliveHook() {
    if (_canonAliveWrapped || typeof root.canonAlive !== 'function') return false;
    var origCanonAlive = root.canonAlive;
    root.canonAlive = function (id, y) {
      var s = root.S;
      var yr = y == null ? getCurYear(s) : y;
      // Permanent death ALWAYS wins
      if (s && isDeadInLedgerOrState(s, id, yr)) return false;
      // Saved from canon death keeps character alive past canonDeathYear
      if (s && isSavedInState(s, id)) return true;
      return origCanonAlive(id, y);
    };
    _canonAliveWrapped = true;
    return true;
  }

  function init(opts) {
    opts = opts || {};
    _state.ledger = opts.ledger || getLedger();
    _state.questEngine = opts.questEngine || getQuestEngine();

    // 1. Index Extended Family Graph (with NO_BORUTO filter)
    var famNodesCount = 0;
    var famTreesCount = 0;
    var famStripped = 0;
    if (opts.familyGraph && typeof opts.familyGraph === 'object') {
      _state.familyPack = opts.familyGraph;
      var built = buildBaseFamilyGraph(opts.familyGraph);
      _state.baseFamilyGraph = built.graph;
      famNodesCount = built.graph.nodes.size;
      famTreesCount = opts.familyGraph.canonTrees ? Object.keys(opts.familyGraph.canonTrees).length : 0;
      famStripped = built.stripped;
    } else if (!_state.baseFamilyGraph) {
      _state.baseFamilyGraph = createEmptyGraph();
    }

    // 2. Index Saveable Canon Deaths (with NO_BORUTO filter + strict allowStranger: false)
    _state.saveableList = [];
    _state.saveableById = Object.create(null);
    _state.saveableByLedgerKey = Object.create(null);
    _state.saveableByNpcId = Object.create(null);
    var sdStripped = 0;

    if (opts.saveableDeaths && typeof opts.saveableDeaths === 'object') {
      _state.saveablePack = opts.saveableDeaths;
      var rawQuests = Array.isArray(opts.saveableDeaths.quests) ? opts.saveableDeaths.quests : [];
      var filtered = filterNoBoruto(rawQuests);
      sdStripped = filtered.stripped.length;

      for (var i = 0; i < filtered.kept.length; i++) {
        var q = Object.assign({}, filtered.kept[i], { allowStranger: false });
        _state.saveableList.push(q);
        if (q.id) _state.saveableById[q.id] = q;
        if (q.worldLedgerKey) _state.saveableByLedgerKey[q.worldLedgerKey] = q;

        var npcIds = []
          .concat(Array.isArray(q.targetNpcIds) ? q.targetNpcIds : [])
          .concat((q.successOutcome && Array.isArray(q.successOutcome.keepAliveNpcIds)) ? q.successOutcome.keepAliveNpcIds : [])
          .concat((q.failureOutcome && Array.isArray(q.failureOutcome.permanentDeathNpcIds)) ? q.failureOutcome.permanentDeathNpcIds : []);

        for (var j = 0; j < npcIds.length; j++) {
          var info = resolveCanonicalIds(npcIds[j]);
          for (var a = 0; a < info.aliases.length; a++) {
            if (!_state.saveableByNpcId[info.aliases[a]]) {
              _state.saveableByNpcId[info.aliases[a]] = q;
            }
          }
        }
      }

      // Register filtered pack into src/quests.js if available
      if (opts.registerIntoQuests !== false && _state.questEngine && typeof _state.questEngine.registerPack === 'function') {
        _state.questEngine.registerPack('saveable_deaths', Object.assign({}, opts.saveableDeaths, {
          quests: _state.saveableList
        }));
      }
    }

    _state.borutoStripped = { family: famStripped, saveableDeaths: sdStripped };
    _state.initialized = true;

    var canonHooked = installCanonAliveHook();

    return {
      ok: true,
      version: VERSION,
      familyNodes: famNodesCount,
      familyTrees: famTreesCount,
      saveableDeaths: _state.saveableList.length,
      borutoStripped: Object.assign({}, _state.borutoStripped),
      wiredLedger: !!_state.ledger,
      wiredQuestEngine: !!_state.questEngine,
      canonAliveHooked: canonHooked
    };
  }

    function listSaveableDeaths() {
    return _state.saveableList.slice();
  }

  function tickDynamicNpcKids(state) {
    if (!state || typeof state !== 'object') return [];
    if (!Array.isArray(state.dynamicNpcKids)) state.dynamicNpcKids = [];
    if (!state.tree || typeof state.tree !== 'object') state.tree = {};
    var yr = getCurYear(state);
    for (var i = 0; i < state.dynamicNpcKids.length; i++) {
      var k = state.dynamicNpcKids[i];
      if (!k || !k.alive) continue;
      k.age = (typeof k.age === 'number' && !isNaN(k.age)) ? (k.age + 1) : 1;
      if (k.nodeId && state.tree[k.nodeId]) state.tree[k.nodeId].age = k.age;
    }
    if (state.dynamicNpcKids.length >= 12) return state.dynamicNpcKids;
    var g = buildRuntimeFamilyGraph(state);
    var spawned = 0;
    g.nodes.forEach(function (node) {
      if (spawned >= 1 || state.dynamicNpcKids.length >= 12) return;
      if (!node || !node.id || node.dynamic || node.isBridge || isBorutoContent(node.id)) return;
      if (!node.spouses || !node.spouses.size) return;
      var spId = Array.from(node.spouses)[0];
      if (!spId || spId === node.id || isBorutoContent(spId)) return;
      if (isDeadInLedgerOrState(state, node.id, yr) || isDeadInLedgerOrState(state, spId, yr)) return;
      var pairKey = node.id < spId ? (node.id + '|' + spId) : (spId + '|' + node.id);
      var existingCount = state.dynamicNpcKids.filter(function (x) { return x && x.pairKey === pairKey; }).length;
      if (existingCount >= 2) return;
      var kidId = 'dyn_kid_' + pairKey.replace(/[^a-z0-9]/gi, '_').slice(0, 32) + '_' + (existingCount + 1);
      if (state.tree[kidId]) return;
      var clan = node.clan || (state.clan || 'clanless');
      var surname = (node.name || '').split(' ').slice(-1)[0] || '';
      var givenPool = ['Ren', 'Hana', 'Sora', 'Kaito', 'Mei', 'Haru', 'Yui', 'Daiki'];
      var given = givenPool[(state.dynamicNpcKids.length + Math.abs(yr)) % givenPool.length];
      var kidName = surname ? (given + ' ' + surname) : given;
      var kid = {
        id: kidId, nodeId: kidId, name: kidName, sex: (state.dynamicNpcKids.length % 2 === 0 ? 'm' : 'f'),
        clan: clan, age: 0, birthYear: yr, alive: true, dynamicKid: true,
        fatherId: node.sex === 'M' ? node.id : spId, motherId: node.sex === 'M' ? spId : node.id, pairKey: pairKey
      };
      state.dynamicNpcKids.push(kid);
      state.tree[kidId] = { id: kidId, name: kidName, clan: clan, parents: [kid.fatherId, kid.motherId], kids: [], alive: true, age: 0, dynamicKid: true };
      spawned++;
    });
    return state.dynamicNpcKids;
  }
return {
    VERSION: VERSION,
    NO_BORUTO: NO_BORUTO,
    init: init,
    normalizeTimeline: normalizeTimeline,
    resolveCanonicalIds: resolveCanonicalIds,
    buildRuntimeFamilyGraph: buildRuntimeFamilyGraph,
    deriveExtendedFamily: deriveExtendedFamily,
    hasFamilyTie: hasFamilyTie,
    getSaveableDeath: getSaveableDeath,
    listSaveableDeaths: listSaveableDeaths,
    tickDynamicNpcKids: tickDynamicNpcKids,
    canTriggerSaveableDeath: canTriggerSaveableDeath,
    getEligibleSaveableDeaths: getEligibleSaveableDeaths,
    resolveSaveableDeath: resolveSaveableDeath,
    evaluateQuestActorState: evaluateQuestActorState,
    onQuestEvent: onQuestEvent,
    syncQuestContinuity: syncQuestContinuity,
    _internal: function () { return _state; }
  };
});
