// Permanent alternate-history, family objectives, council weights and heir fallout
// for the four Warring States frozen events (kawarama, itama, civilwar, pact).
// Modeled on src/ford-history.js.

(function (root) {
  'use strict';

  const ACTORS = {
    KAW: 'char_kawarama_senju',
    ITA: 'char_itama_senju',
    BUT: 'char_butsuma_senju',
    TAJ: 'char_tajima_uchiha',
    HAS: 'char_hashirama_senju',
    TOB: 'char_tobirama_senju',
    MAD: 'char_madara_uchiha',
    IZU: 'char_izuna_uchiha',
    NAK: 'char_naka_uchiha',
    NAO: 'char_naori_uchiha',
    MIT: 'char_mito_uzumaki',
    ASH: 'char_ashina_uzumaki',
    BARU: 'char_baru_uchiha',
    RAI: 'char_rai_uchiha',
  };

  const EVENT_YEARS = {
    '-18': 'kawarama',
    '-15': 'itama',
    '-10': 'civilwar',
    '-2': 'pact',
  };

  const EVENT_IDS = ['kawarama', 'itama', 'civilwar', 'pact'];

  const EARLY_DEATH_TARGETS = [
    ACTORS.BUT,
    ACTORS.TAJ,
    ACTORS.NAK,
    ACTORS.NAO,
  ];

  // Birth years for saved-adult age checks (mirrors src/sengoku.js & src/game.js TL)
  const BIRTH_YEARS = {
    [ACTORS.KAW]: -25,
    [ACTORS.ITA]: -23,
    [ACTORS.BUT]: -56,
    [ACTORS.TAJ]: -56,
    [ACTORS.HAS]: -30,
    [ACTORS.TOB]: -26,
    [ACTORS.MAD]: -30,
    [ACTORS.IZU]: -27,
    [ACTORS.NAK]: -23,
    [ACTORS.NAO]: -22,
    [ACTORS.MIT]: -29,
    [ACTORS.ASH]: -54,
    [ACTORS.BARU]: -26,
    [ACTORS.RAI]: -27,
  };

  // Civil war: crisis-civilwar.js writes izanagi_banned | izanagi_victory | fractured_armistice | prevented.
  // Fallout vocabulary: izanami_law | izanagi_wins | truce. Both sets normalise to the fallout form.
  const CIVILWAR_OUTCOMES = {
    izanami_law: 'izanami_law',
    izanagi_banned: 'izanami_law',
    prevented: 'izanami_law',
    izanagi_wins: 'izanagi_wins',
    izanagi_victory: 'izanagi_wins',
    truce: 'truce',
    fractured_armistice: 'truce',
  };
  // Pact: crisis-pact.js writes pact_succeeded | pact_weakened | pact_failed.
  // Fallout vocabulary: full | partial | failed.
  const PACT_OUTCOMES = {
    full: 'full',
    pact_succeeded: 'full',
    partial: 'partial',
    pact_weakened: 'partial',
    failed: 'failed',
    pact_failed: 'failed',
  };
  function normalizeCivilWarOutcome(v) {
    return v != null && Object.prototype.hasOwnProperty.call(CIVILWAR_OUTCOMES, v) ? CIVILWAR_OUTCOMES[v] : null;
  }
  function normalizePactOutcome(v) {
    return v != null && Object.prototype.hasOwnProperty.call(PACT_OUTCOMES, v) ? PACT_OUTCOMES[v] : null;
  }
  function cloneRec(x) {
    return x && typeof x === 'object' ? JSON.parse(JSON.stringify(x)) : null;
  }

  function getState(state) {
    return state || (typeof S !== 'undefined' ? S : root.S) || null;
  }

  function isPlayerWithMito(state) {
    const st = getState(state);
    if (!st) return false;
    if (st.partner && st.partner.alive !== false && st.partner.charId === ACTORS.MIT) {
      const sv = st.partner.status || 'married';
      if (sv === 'dating' || sv === 'engaged' || sv === 'married') return true;
    }
    const n = st.npc && st.npc[ACTORS.MIT];
    if (n && (n.st === 'partner' || n.st === 'spouse' || n.st === 'dating' || n.st === 'married')) return true;
    return getLedgerFlag(st, 'mito.playerPartner') === true;
  }

  function getYear(state, y) {
    if (y != null) return y;
    if (typeof curYear === 'function') return curYear();
    const st = getState(state);
    if (st && typeof st.year === 'number') return st.year;
    return 0;
  }

  function ensureWarring(state) {
    const st = getState(state);
    if (!st) return null;
    if (!st.warring) {
      st.warring = {
        kawarama: null,
        itama: null,
        civilwar: null,
        pact: null,
        earlyDeaths: {},
        seenNews: {},
        newsLog: {},
        heirMemories: [],
        generation: 1,
      };
    }
    const w = st.warring;
    w.earlyDeaths = w.earlyDeaths || {};
    w.seenNews = w.seenNews || {};
    w.newsLog = w.newsLog || {};
    w.heirMemories = w.heirMemories || [];
    if (typeof w.generation !== 'number') w.generation = 1;
    return w;
  }

  function setLedgerFlag(key, val, state) {
    const st = getState(state);
    if (!state && typeof WLEDGER !== 'undefined' && WLEDGER && typeof WLEDGER.setFlag === 'function') {
      WLEDGER.setFlag(key, val);
      return;
    }
    if (st) {
      st.ledger = st.ledger || {};
      st.ledger.flags = st.ledger.flags || {};
      st.ledger.flags[key] = val;
    }
    if (typeof WLEDGER !== 'undefined' && WLEDGER && typeof WLEDGER.setFlag === 'function') {
      WLEDGER.setFlag(key, val);
    }
  }

  function getLedgerFlag(state, key) {
    const st = getState(state);
    return st && st.ledger && st.ledger.flags ? st.ledger.flags[key] : undefined;
  }

  function beforeOrAt(date, y) {
    return date != null && date <= y;
  }

  // Strict dead-character guard across WLEDGER, S.killed, S.passed, S.hx.dead, S.npc and S.warring.earlyDeaths.
  function isActorDead(id, state, y) {
    const st = getState(state);
    const yr = getYear(st, y);
    if (!id || !st) return false;
    if (typeof WLEDGER !== 'undefined' && WLEDGER && typeof WLEDGER.isDead === 'function') {
      if (WLEDGER.isDead(id, yr)) return true;
    }
    if (beforeOrAt(st.killed && st.killed[id], yr)) return true;
    if (beforeOrAt(st.passed && st.passed[id], yr)) return true;
    if (beforeOrAt(st.hx && st.hx.dead && st.hx.dead[id], yr)) return true;
    if (beforeOrAt(st.warring && st.warring.earlyDeaths && st.warring.earlyDeaths[id], yr)) return true;
    const flagDeath = getLedgerFlag(st, 'warring.dead.' + id);
    if (flagDeath === true || beforeOrAt(flagDeath, yr)) return true;
    if (st.npc && st.npc[id] && st.npc[id].dead) return true;
    // Civil war writes baru.alive / rai.alive (false = fell in Year -10).
    const sideFlag = id === ACTORS.BARU ? 'baru.alive' : id === ACTORS.RAI ? 'rai.alive' : null;
    if (sideFlag && yr >= -10 && getLedgerFlag(st, sideFlag) === false) return true;
    return false;
  }

  function isActorAlive(id, state, y) {
    const st = getState(state);
    const yr = getYear(st, y);
    if (!id || !st) return false;
    if (isActorDead(id, st, yr)) return false;
    const born = BIRTH_YEARS[id];
    if (born != null && yr < born) return false;

    // Saved Kawarama or Itama stay alive into Founding & early Konoha unless killed later.
    if (id === ACTORS.KAW) {
      const kRec = getEventRecord(st, 'kawarama');
      if (kRec && kRec.resolved) {
        if (!kRec.saved && yr >= -18) return false;
        if (kRec.saved) return yr <= born + 85;
      }
      if (st.saved && beforeOrAt(st.saved[id], yr)) return yr <= born + 85;
      if (yr >= -18) return false;
    }
    if (id === ACTORS.BARU || id === ACTORS.RAI) {
      const sideFlag = id === ACTORS.BARU ? 'baru.alive' : 'rai.alive';
      const flag = getLedgerFlag(st, sideFlag);
      if (flag === false && yr >= -10) return false;
      if (flag === true || (st.saved && beforeOrAt(st.saved[id], yr))) return yr <= born + 85;
      // Canon: both fall in the Year -10 civil war unless spared.
      if (yr > -10) return false;
    }
    if (id === ACTORS.ITA) {
      const iRec = getEventRecord(st, 'itama');
      if (iRec && iRec.resolved) {
        if (!iRec.saved && yr >= -15) return false;
        if (iRec.saved) return yr <= born + 85;
      }
      if (st.saved && beforeOrAt(st.saved[id], yr)) return yr <= born + 85;
      if (yr >= -15) return false;
    }

    if (typeof WLEDGER !== 'undefined' && WLEDGER && typeof WLEDGER.actorStatus === 'function') {
      const status = WLEDGER.actorStatus(id, st, yr);
      if (status && status.available === false) return false;
    }
    if (typeof canonAlive === 'function') {
      return !!canonAlive(id, yr);
    }
    if (typeof TL !== 'undefined' && TL && TL[id]) {
      const span = TL[id];
      if (yr > span[1]) {
        return !!(st.saved && beforeOrAt(st.saved[id], yr) && yr <= span[0] + 85);
      }
      return yr >= span[0] && yr <= span[1];
    }
    return true;
  }

  function getEventRecord(state, eventId) {
    const st = getState(state);
    if (!st) return null;
    const fromW = st.warring && st.warring[eventId] && typeof st.warring[eventId] === 'object' ? st.warring[eventId] : null;
    const fromS = st[eventId] && typeof st[eventId] === 'object' && st[eventId].resolved ? st[eventId] : null;
    let merged = null;
    if (fromW || fromS) {
      // Crisis-owned fields (route, killed, spared, konohaFounding, ...) sit on top of the fallout record.
      merged = Object.assign({}, cloneRec(fromW) || {}, cloneRec(fromS) || {});
      merged.resolved = true;
    } else if (eventId === 'civilwar' || eventId === 'pact') {
      // Heir or legacy saves may keep only the ledger flags.
      const fOutcome = getLedgerFlag(st, eventId + '.outcome');
      const resolvedFlag = getLedgerFlag(st, eventId + '.resolved');
      if (fOutcome != null || resolvedFlag === true) {
        merged = { resolved: true, year: eventId === 'civilwar' ? -10 : -2, outcome: fOutcome };
      }
    }
    if (!merged) return null;
    if (eventId === 'civilwar') {
      let raw = merged.outcome;
      if (raw == null) raw = getLedgerFlag(st, 'civilwar.outcome');
      if (raw == null) raw = getLedgerFlag(st, 'warring.civilwar.outcome');
      let norm = normalizeCivilWarOutcome(raw);
      if (!norm && getLedgerFlag(st, 'izanagi.banned') === true) norm = 'izanami_law';
      if (norm) {
        merged.rawOutcome = raw;
        merged.outcome = norm;
      }
    } else if (eventId === 'pact') {
      let raw = merged.outcome;
      if (raw == null) raw = getLedgerFlag(st, 'pact.outcome');
      if (raw == null) raw = getLedgerFlag(st, 'warring.pact.outcome');
      const norm = normalizePactOutcome(raw);
      if (norm) {
        merged.rawOutcome = raw;
        merged.outcome = norm;
      }
    }
    return merged;
  }

  function actorAgeAt(id, y) {
    const born = BIRTH_YEARS[id];
    return born != null ? y - born : null;
  }

  // --- Event Resolution Recorders ---

  function recordEarlyDeath(id, year, cause, state) {
    const st = getState(state);
    const w = ensureWarring(st);
    if (!st || !w || !id) return null;
    const yr = year != null ? year : getYear(st);
    w.earlyDeaths[id] = yr;
    st.killed = st.killed || {};
    if (st.killed[id] == null || yr < st.killed[id]) st.killed[id] = yr;
    setLedgerFlag('warring.dead.' + id, yr, st);
    if (typeof WLEDGER !== 'undefined' && WLEDGER && typeof WLEDGER.kill === 'function') {
      WLEDGER.kill(id, yr, cause || 'Fell in Warring States battle.');
    }
    syncHeirMemories(st);
    return { id, year: yr, cause: cause || 'Fell in Warring States battle.' };
  }

  function recordKawarama(opts, state) {
    const st = getState(state);
    const w = ensureWarring(st);
    if (!st || !w) return null;
    const yr = opts && opts.year != null ? opts.year : -18;
    const saved = !!(opts && opts.saved);
    const prevK = st.kawarama && typeof st.kawarama === 'object' ? st.kawarama : {};
    const sparedByUchiha = opts && opts.sparedByUchiha != null ? !!opts.sparedByUchiha : !!prevK.sparedByUchiha;
    const rescuerId = saved ? ((opts && opts.rescuerId) || prevK.rescuerId || 'player') : null;
    const rescuerName = saved ? ((opts && opts.rescuerName) || prevK.rescuerName || st.name || null) : null;
    const rescuerClan = saved ? ((opts && opts.rescuerClan) || prevK.rescuerClan || st.clan || null) : null;
    const rec = {
      resolved: true,
      year: yr,
      saved,
      alive: saved,
      sparedByUchiha,
      rescuerId,
      rescuerName,
      rescuerClan,
      release: 'senju_volcano',
      role: (opts && opts.role) || (saved ? 'rescuer' : 'witness'),
      stance: (opts && opts.stance) || (saved ? 'shield' : 'canon'),
    };
    w.kawarama = rec;
    st.kawarama = Object.assign({}, st.kawarama && typeof st.kawarama === 'object' ? st.kawarama : {}, rec);
    setLedgerFlag('kawarama.alive', saved, st);
    setLedgerFlag('kawarama.sparedByUchiha', rec.sparedByUchiha, st);
    setLedgerFlag('kawarama.rescuerId', rec.rescuerId, st);
    setLedgerFlag('kawarama.rescuerName', rec.rescuerName, st);
    setLedgerFlag('kawarama.rescuerClan', rec.rescuerClan, st);
    if (saved) {
      st.saved = st.saved || {};
      st.saved[ACTORS.KAW] = yr;
      setLedgerFlag('warring.kawarama.saved', true, st);
    } else {
      st.killed = st.killed || {};
      st.killed[ACTORS.KAW] = yr;
      setLedgerFlag('warring.kawarama.saved', false, st);
    }
    if (opts && Array.isArray(opts.earlyDeaths)) {
      opts.earlyDeaths.forEach(function (d) {
        recordEarlyDeath(d.id || d, d.year != null ? d.year : yr, d.cause, st);
      });
    }
    syncHeirMemories(st);
    return rec;
  }

  function recordItama(opts, state) {
    const st = getState(state);
    const w = ensureWarring(st);
    if (!st || !w) return null;
    const yr = opts && opts.year != null ? opts.year : -15;
    const saved = !!(opts && opts.saved);
    const prevI = st.itama && typeof st.itama === 'object' ? st.itama : {};
    const sparedByUchiha = opts && opts.sparedByUchiha != null ? !!opts.sparedByUchiha : !!prevI.sparedByUchiha;
    const peacePath = saved && (opts && opts.peacePath != null ? !!opts.peacePath : !!(prevI.peacePath || sparedByUchiha));
    const rescuerId = saved ? ((opts && opts.rescuerId) || prevI.rescuerId || 'player') : null;
    const rescuerName = saved ? ((opts && opts.rescuerName) || prevI.rescuerName || st.name || null) : null;
    const rescuerClan = saved ? ((opts && opts.rescuerClan) || prevI.rescuerClan || st.clan || null) : null;
    const rec = {
      resolved: true,
      year: yr,
      saved,
      alive: saved,
      sparedByUchiha,
      peacePath,
      rescuerId,
      rescuerName,
      rescuerClan,
      release: 'senju_typhoon',
      role: (opts && opts.role) || (saved ? 'rescuer' : 'witness'),
      stance: (opts && opts.stance) || (saved ? 'medic' : 'canon'),
    };
    w.itama = rec;
    st.itama = Object.assign({}, st.itama && typeof st.itama === 'object' ? st.itama : {}, rec);
    setLedgerFlag('itama.alive', saved, st);
    setLedgerFlag('itama.sparedByUchiha', rec.sparedByUchiha, st);
    setLedgerFlag('itama.peacePath', rec.peacePath, st);
    setLedgerFlag('itama.rescuerId', rec.rescuerId, st);
    setLedgerFlag('itama.rescuerName', rec.rescuerName, st);
    setLedgerFlag('itama.rescuerClan', rec.rescuerClan, st);
    if (saved) {
      st.saved = st.saved || {};
      st.saved[ACTORS.ITA] = yr;
      setLedgerFlag('warring.itama.saved', true, st);
    } else {
      st.killed = st.killed || {};
      st.killed[ACTORS.ITA] = yr;
      setLedgerFlag('warring.itama.saved', false, st);
    }
    if (opts && Array.isArray(opts.earlyDeaths)) {
      opts.earlyDeaths.forEach(function (d) {
        recordEarlyDeath(d.id || d, d.year != null ? d.year : yr, d.cause, st);
      });
    }
    syncHeirMemories(st);
    return rec;
  }

  function recordCivilWar(opts, state) {
    const st = getState(state);
    const w = ensureWarring(st);
    if (!st || !w) return null;
    const yr = opts && opts.year != null ? opts.year : -10;
    const givenOutcome = (opts && opts.outcome) || 'izanami_law'; // both enum sets accepted
    const outcome = normalizeCivilWarOutcome(givenOutcome) || 'izanami_law'; // 'izanami_law' | 'izanagi_wins' | 'truce'
    const rec = {
      resolved: true,
      year: yr,
      outcome,
      izanagiBanned: outcome === 'izanami_law',
      izanamiLaw: outcome === 'izanami_law',
      izanagiWins: outcome === 'izanagi_wins',
      truce: outcome === 'truce',
    };
    w.civilwar = rec;
    // Merge: keep every crisis-owned field and the crisis outcome vocabulary already stored.
    const prevCw = st.civilwar && typeof st.civilwar === 'object' ? st.civilwar : null;
    const mergedCw = Object.assign({}, prevCw || {}, rec);
    if (prevCw && prevCw.outcome != null && normalizeCivilWarOutcome(prevCw.outcome)) mergedCw.outcome = prevCw.outcome;
    st.civilwar = mergedCw;
    setLedgerFlag('warring.civilwar.outcome', outcome, st);
    setLedgerFlag('warring.izanagi.banned', rec.izanagiBanned, st);
    setLedgerFlag('warring.izanami.law', rec.izanamiLaw, st);
    if (opts && Array.isArray(opts.earlyDeaths)) {
      opts.earlyDeaths.forEach(function (d) {
        recordEarlyDeath(d.id || d, d.year != null ? d.year : yr, d.cause, st);
      });
    }
    syncHeirMemories(st);
    return rec;
  }

  function recordPact(opts, state) {
    const st = getState(state);
    const w = ensureWarring(st);
    if (!st || !w) return null;
    const yr = opts && opts.year != null ? opts.year : -2;
    const givenOutcome = (opts && opts.outcome) || 'full'; // both enum sets accepted
    const outcome = normalizePactOutcome(givenOutcome) || 'full'; // 'full' | 'failed' | 'partial'
    const prevPact = st.pact && typeof st.pact === 'object' ? st.pact : null;
    const mitoPartner = opts && opts.mitoPlayerPartner != null ? !!opts.mitoPlayerPartner : (prevPact && prevPact.mitoPlayerPartner != null ? !!prevPact.mitoPlayerPartner : isPlayerWithMito(st));
    const givenType = (opts && opts.type) || (prevPact && prevPact.type) || getLedgerFlag(st, 'pact.type') || null;
    const pactType = outcome === 'failed'
      ? 'failed'
      : outcome === 'partial'
        ? 'partial'
        : (givenType === 'military_defense' || mitoPartner || !isActorAlive(ACTORS.HAS, st, yr) || !isActorAlive(ACTORS.MIT, st, yr) ? 'military_defense' : 'marriage');
    const uzushioDefenseGuaranteed = outcome === 'full';
    const hashiramaMitoMarriage = outcome === 'full' && pactType === 'marriage' && !mitoPartner;
    const rec = {
      resolved: true,
      year: yr,
      outcome,
      type: pactType,
      uzushioDefenseGuaranteed,
      hashiramaMitoMarriage,
      mitoPlayerPartner: mitoPartner,
      strength: outcome === 'full' ? 100 : outcome === 'partial' ? 50 : 0,
      succeeded: outcome === 'full',
      failed: outcome === 'failed',
    };
    w.pact = rec;
    // Merge: keep every crisis-owned field and the crisis outcome vocabulary already stored.
    const mergedPact = Object.assign({}, prevPact || {}, rec);
    if (prevPact && prevPact.outcome != null && normalizePactOutcome(prevPact.outcome)) mergedPact.outcome = prevPact.outcome;
    st.pact = mergedPact;
    setLedgerFlag('warring.pact.outcome', outcome, st);
    setLedgerFlag('warring.pact.strength', rec.strength, st);
    setLedgerFlag('pact.type', pactType, st);
    setLedgerFlag('pact.uzushioDefenseGuaranteed', uzushioDefenseGuaranteed, st);
    setLedgerFlag('pact.hashiramaMitoMarriage', hashiramaMitoMarriage, st);
    setLedgerFlag('mito.playerPartner', mitoPartner, st);
    if (opts && Array.isArray(opts.earlyDeaths)) {
      opts.earlyDeaths.forEach(function (d) {
        recordEarlyDeath(d.id || d, d.year != null ? d.year : yr, d.cause, st);
      });
    }
    syncHeirMemories(st);
    return rec;
  }

  // --- Permanent Later-Year News Headlines (stark, concrete, dead-actor guarded, deduplicated) ---

  function candidateNewsForYear(state, y) {
    const st = getState(state);
    if (!st) return null;
    const w = ensureWarring(st);
    const kaw = getEventRecord(st, 'kawarama');
    const ita = getEventRecord(st, 'itama');
    const cw = getEventRecord(st, 'civilwar');
    const pact = getEventRecord(st, 'pact');

    const kawAlive = isActorAlive(ACTORS.KAW, st, y);
    const itaAlive = isActorAlive(ACTORS.ITA, st, y);
    const butAlive = isActorAlive(ACTORS.BUT, st, y);
    const tajAlive = isActorAlive(ACTORS.TAJ, st, y);
    const hasAlive = isActorAlive(ACTORS.HAS, st, y);
    const tobAlive = isActorAlive(ACTORS.TOB, st, y);
    const madAlive = isActorAlive(ACTORS.MAD, st, y);
    const nakAlive = isActorAlive(ACTORS.NAK, st, y);
    const naoAlive = isActorAlive(ACTORS.NAO, st, y);
    const mitAlive = isActorAlive(ACTORS.MIT, st, y);
    const ashAlive = isActorAlive(ACTORS.ASH, st, y);

    // 1. Early battle deaths (immediate next-year vacuum headlines — strictly never showing dead actors alive)
    const earlyBut = w.earlyDeaths[ACTORS.BUT];
    if (earlyBut != null && y === earlyBut + 1) {
      return {
        id: 'early_death_butsuma_' + y,
        text: hasAlive
          ? 'Butsuma Senju’s iron helmet sits on the clan chest. Hashirama takes the war ledger before his voice has settled.'
          : 'Butsuma Senju’s iron helmet sits on the clan chest. The Senju elders split the patrol ledger three ways.',
      };
    }
    const earlyTaj = w.earlyDeaths[ACTORS.TAJ];
    if (earlyTaj != null && y === earlyTaj + 1) {
      return {
        id: 'early_death_tajima_' + y,
        text: madAlive
          ? 'Tajima Uchiha’s war fan hangs above the shrine door. Madara counts the dead without asking the elders.'
          : 'Tajima Uchiha’s war fan hangs above the shrine door. Two Uchiha houses argue over the seal.',
      };
    }
    const earlyNak = w.earlyDeaths[ACTORS.NAK];
    if (earlyNak != null && y === earlyNak + 1) {
      return {
        id: 'early_death_naka_' + y,
        text: 'Naka Uchiha’s banner is folded in the compound storehouse. The men who followed his eye-craft keep their doors shut.',
      };
    }
    const earlyNao = w.earlyDeaths[ACTORS.NAO];
    if (earlyNao != null && y === earlyNao + 1) {
      return {
        id: 'early_death_naori_' + y,
        text: 'Naori Uchiha’s headband is laid on the shrine steps. Nobody finishes the stone she began to carve.',
      };
    }

    // Suppress canon -6 headman death news if Butsuma or Tajima died early; emit vacuum line instead.
    if (y === -6) {
      if (earlyBut != null && earlyBut < -6) {
        return {
          id: 'butsuma_vacuum_-6',
          text: 'The Senju war council meets without an old headman. Younger captains draw the river lines in ash.',
        };
      }
      if (earlyTaj != null && earlyTaj < -6) {
        return {
          id: 'tajima_vacuum_-6',
          text: 'Uchiha scouts ride deeper into Fire Country under younger command. No elder rides at the front.',
        };
      }
    }

    // 2. Kawarama Senju (-18)
    if (kaw && kaw.resolved) {
      if (kaw.saved && kawAlive) {
        if (y === -17) {
          return {
            id: 'kaw_saved_-17',
            text: 'Kawarama Senju walks the compound wall with a cedar splint on his left wrist. His brothers carry his pack.',
          };
        }
        if (y === -10) {
          return {
            id: 'kaw_saved_-10',
            text: kaw.sparedByUchiha && kaw.rescuerName
              ? 'Kawarama Senju holds the river picket with Volcano Release · Fissure Vent. He still distrusts the Uchiha clan, yet he keeps one quiet exception for ' + kaw.rescuerName + '.'
              : 'Kawarama Senju leads a Senju river picket, cracking the gravel with Volcano Release · Fissure Vent. Men who watched him carried off the bank now take his orders.',
          };
        }
        if (y === 0 && !(ita && ita.saved && itaAlive)) {
          return {
            id: 'kaw_founding_0',
            text: 'Kawarama Senju, twenty-five and scarred across the ribs, sets the first boundary stone for the Senju quarter of Konoha.',
          };
        }
        if (y === 8) {
          return {
            id: 'kaw_konoha_8',
            text: 'Kawarama Senju inspects the north gate watch at Konoha. He still counts the younger boys before the bell.',
          };
        }
      } else if (!kaw.saved) {
        if (y === -17) {
          return {
            id: 'kaw_canon_-17',
            text: 'A small wooden sword hangs under the Senju eaves. Nobody moves it when the rain comes.',
          };
        }
        if (y === 0 && hasAlive && !(ita && ita.saved && itaAlive)) {
          return {
            id: 'kaw_canon_0',
            text: 'Hashirama lays a flat river stone beside the first Konoha wall. Only his kin know whose name is underneath.',
          };
        }
      }
    }

    // 3. Itama Senju (-15) & Combined Kawarama + Itama Founding branch
    if (ita && ita.resolved) {
      if (ita.saved && itaAlive) {
        if (y === -14) {
          return {
            id: 'ita_saved_-14',
            text: 'Itama Senju sits on the veranda cleaning a borrowed kunai. His hair is cropped where the blade grazed it.',
          };
        }
        if (y === -7) {
          return {
            id: 'ita_saved_-7',
            text: ita.peacePath
              ? 'Itama Senju turns back raiders with Typhoon Release · Turning Wall and opens quiet truces along the Naka, arguing that peace with the Uchiha can outlast the war.'
              : 'Itama Senju guards the Senju medic tents along the Naka with Typhoon Release · Turning Wall. Wounded boys are brought to his table first.',
          };
        }
        if (y === 0) {
          if (kaw && kaw.saved && kawAlive) {
            return {
              id: 'kaw_ita_founding_0',
              text: hasAlive
                ? 'Kawarama and Itama Senju drive the boundary stakes for Konoha together. Hashirama stands by the river and says nothing.'
                : 'Kawarama and Itama Senju drive the boundary stakes for Konoha together, twenty-five and twenty-three, mud to the knees.',
            };
          }
          return {
            id: 'ita_founding_0',
            text: hasAlive
              ? 'Itama Senju, twenty-three, signs the Konoha hospital charter beside Hashirama. The ink blotches on his scarred thumb.'
              : 'Itama Senju, twenty-three, signs the Konoha hospital charter. The ink blotches on his scarred thumb.',
          };
        }
        if (y === 1 && kaw && kaw.saved && kawAlive && hasAlive && tobAlive) {
          return {
            id: 'four_brothers_1',
            text: 'Four Senju brothers sit at the same cedar table in Konoha. The rice pot is emptied twice.',
          };
        }
        if (y === 10) {
          return {
            id: 'ita_konoha_10',
            text: 'Itama Senju drills the Konoha field medics in the rain. No child is sent to the riverbank alone.',
          };
        }
      } else if (!ita.saved) {
        if (y === -14) {
          return {
            id: 'ita_canon_-14',
            text: tobAlive
              ? 'Tobirama sharpens three kunai before dawn and leaves the fourth untouched on the mat.'
              : 'Four pairs of sandals sit inside the Senju porch. One pair stays dry through the monsoon.',
          };
        }
        if (y === 0 && !(kaw && kaw.saved && kawAlive)) {
          return {
            id: 'ita_canon_0',
            text: 'The Senju quarter opens without a fourth house on the river lane.',
          };
        }
      }
    }

    // 4. Uchiha Civil War (civilwar)
    if (cw && cw.resolved) {
      const afterYr = (cw.year != null ? cw.year : -10) + 1;
      if (cw.outcome === 'izanami_law') {
        if (y === afterYr) {
          return {
            id: 'cw_law_after',
            text: naoAlive
              ? 'Naori Uchiha ties a white cloth over her blind eye and reads the edict at the Naka Shrine. Izanagi is struck from clan practice.'
              : 'The Naka Shrine stone carries a fresh chisel line. Izanagi is struck from Uchiha practice by council seal.',
          };
        }
        if (y === -5) {
          return {
            id: 'cw_law_-5',
            text: nakAlive
              ? 'Naka Uchiha sits at the back of the shrine hall with both hands on his knees. Younger eyes listen to the law, not the old boasts.'
              : 'Uchiha captains swear the shrine oath before taking the field. No man trades an eye for a second chance.',
          };
        }
        if (y === 2) {
          return {
            id: 'cw_law_2',
            text: 'The Uchiha quarter in Konoha keeps the shrine edict by the gate. Izanami is named only in closed rooms.',
          };
        }
      } else if (cw.outcome === 'izanagi_wins') {
        if (y === afterYr) {
          return {
            id: 'cw_izanagi_after',
            text: nakAlive
              ? 'Naka Uchiha takes the shrine seat with a fresh bandage over one eye. Two captains leave the compound before sundown.'
              : 'The Izanagi captains take the shrine floor. Blinded veterans are moved to back rooms where visitors do not see them.',
          };
        }
        if (y === -5) {
          return {
            id: 'cw_izanagi_-5',
            text: 'Senju scouts report Uchiha fighters walking through fatal blows and staggering off the field half-blind. Truce talks stall.',
          };
        }
        if (y === 2) {
          return {
            id: 'cw_izanagi_2',
            text: 'Konoha’s first Uchiha ward posts double sentries at its own gates. The elders refuse to open the shrine ledger to the Hokage.',
          };
        }
      } else if (cw.outcome === 'truce') {
        if (y === afterYr) {
          return {
            id: 'cw_truce_after',
            text: 'Both Uchiha banners come down at dusk. The wounded share one well, and neither faction signs the shrine stone.',
          };
        }
        if (y === 2) {
          return {
            id: 'cw_truce_2',
            text: 'Uchiha elders split their council bench between two houses. Old bandages are still worn like rank marks.',
          };
        }
      }
    }

    // 5. Senju-Uzumaki Pact (-2, pact)
    if (pact && pact.resolved) {
      if (pact.outcome === 'full') {
        if (y === -1) {
          const isMilitary = pact.type === 'military_defense' || pact.hashiramaMitoMarriage === false || getLedgerFlag(st, 'pact.type') === 'military_defense';
          if (isMilitary) {
            if (ashAlive && mitAlive) {
              return {
                id: 'pact_full_-1',
                text: 'Ashina and Mito Uzumaki stamp the red spiral onto the Senju–Uzumaki Military & Defense Pact, guaranteeing Uzushio’s independence and mutual defense without a marriage match.',
              };
            }
            if (mitAlive) {
              return {
                id: 'pact_full_-1',
                text: 'Mito Uzumaki stamps the red spiral onto the Senju–Uzumaki Military & Defense Pact, guaranteeing Uzushio’s independence and mutual defense.',
              };
            }
            return {
              id: 'pact_full_-1',
              text: 'Uzushio’s envoys stamp the red spiral onto the Military & Defense Pact, guaranteeing Uzushio’s independence and mutual defense.',
            };
          }
          if (ashAlive && mitAlive) {
            return {
              id: 'pact_full_-1',
              text: 'Ashina Uzumaki stamps the red spiral onto the Senju treaty. Mito’s escort crosses the strait with twelve chests of sealing ink.',
            };
          }
          if (mitAlive) {
            return {
              id: 'pact_full_-1',
              text: 'Mito Uzumaki stamps the red spiral onto the Senju treaty. Twelve chests of sealing ink come off the ferry before dusk.',
            };
          }
          return {
            id: 'pact_full_-1',
            text: 'Uzushio’s envoys stamp the red spiral onto the Senju treaty. Twelve chests of sealing ink are stacked under the eaves.',
          };
        }
        if (y === 3) {
          return {
            id: 'pact_full_3',
            text: 'Uzumaki seal-masters chalk the perimeter of Konoha before the winter rains. The spiral crest hangs beside the leaf on every gate.',
          };
        }
        if (y === 6) {
          return {
            id: 'pact_full_6',
            text: 'Uzushio ships dock twice a season with sealing paper and wire. Konoha’s outer wards hold without a single breach.',
          };
        }
      } else if (pact.outcome === 'failed') {
        if (y === -1) {
          return {
            id: 'pact_failed_-1',
            text: 'The ferry from Uzushio turns back before the sandbar. Wet treaty paper dries unused on the Senju veranda.',
          };
        }
        if (y === 3) {
          return {
            id: 'pact_failed_3',
            text: tobAlive
              ? 'Konoha raises its outer timber wall without Uzumaki wards. Tobirama doubles the night watch along the river.'
              : 'Konoha raises its outer timber wall without Uzumaki wards. The garrison doubles its night watch along the river.',
          };
        }
        if (y === 6) {
          return {
            id: 'pact_failed_6',
            text: 'Uzushio answers Konoha’s couriers with closed harbors. The new village bars its storehouses with plain iron locks.',
          };
        }
      } else if (pact.outcome === 'partial') {
        if (y === -1) {
          return {
            id: 'pact_partial_-1',
            text: 'Uzushio agrees to trade ink and wire, not garrisons. The red spiral stays on the coast.',
          };
        }
        if (y === 3) {
          return {
            id: 'pact_partial_3',
            text: 'A handful of Uzumaki seal-wrights chalk Konoha’s inner gate, then board the autumn boat home.',
          };
        }
      }
    }

    // Also suppress any fallback year news if Butsuma/Tajima are dead and nothing matched
    void butAlive;
    void tajAlive;
    return null;
  }

  function warringNewsYear(y, opts, state) {
    const st = getState(state);
    if (!st) return null;
    const w = ensureWarring(st);
    const cand = candidateNewsForYear(st, y);
    if (!cand) return null;
    if (opts && opts.peek) return cand.text;
    if (w.seenNews[cand.id] != null) return null;
    w.seenNews[cand.id] = y;
    w.newsLog[y] = { id: cand.id, text: cand.text };
    return cand.text;
  }

  function getRecordedNews(y, state) {
    const st = getState(state);
    const w = st && st.warring;
    return (w && w.newsLog && w.newsLog[y]) || null;
  }

  // --- Succession & Council Weight Shifts ---

  function councilWeights(state, y) {
    const st = getState(state);
    const yr = getYear(st, y);
    const weights = {
      senju: 0,
      uchiha: 0,
      uzumaki: 0,
      konohaFounding: 0,
      peaceTalks: 0,
      reasons: [],
    };
    if (!st) return weights;

    const w = ensureWarring(st);
    const kaw = getEventRecord(st, 'kawarama');
    const ita = getEventRecord(st, 'itama');
    const cw = getEventRecord(st, 'civilwar');
    const pact = getEventRecord(st, 'pact');

    const kawAlive = isActorAlive(ACTORS.KAW, st, yr);
    const itaAlive = isActorAlive(ACTORS.ITA, st, yr);

    if (kaw && kaw.resolved) {
      if (kaw.saved && kawAlive) {
        weights.senju += 8;
        weights.peaceTalks += 6;
        weights.konohaFounding += 4;
        weights.reasons.push('Kawarama Senju survived the gravel bar');
      } else if (!kaw.saved) {
        weights.senju -= 3;
        weights.peaceTalks -= 4;
        weights.reasons.push('Kawarama Senju fell in the ambush');
      }
    }

    if (ita && ita.resolved) {
      if (ita.saved && itaAlive) {
        weights.senju += 8;
        weights.peaceTalks += 8;
        weights.konohaFounding += 5;
        weights.reasons.push('Itama Senju survived the encirclement');
        if (ita.peacePath || getLedgerFlag(st, 'itama.peacePath') === true) {
          weights.peaceTalks += 5;
          weights.reasons.push('Itama Senju pursued peace with the Uchiha');
        }
      } else if (!ita.saved) {
        weights.senju -= 3;
        weights.peaceTalks -= 6;
        weights.reasons.push('Itama Senju fell on the riverbank');
      }
    }

    if (kaw && kaw.saved && kawAlive && ita && ita.saved && itaAlive && yr >= 0) {
      weights.senju += 6;
      weights.peaceTalks += 6;
      weights.reasons.push('Both younger Senju brothers reached Konoha’s founding');
    }

    // Early battle deaths shift succession & council balance
    if (w.earlyDeaths[ACTORS.BUT] != null && w.earlyDeaths[ACTORS.BUT] <= yr) {
      weights.senju -= 6;
      weights.peaceTalks += 5;
      weights.reasons.push('Butsuma Senju fell early');
    }
    if (w.earlyDeaths[ACTORS.TAJ] != null && w.earlyDeaths[ACTORS.TAJ] <= yr) {
      weights.uchiha -= 6;
      weights.peaceTalks += 5;
      weights.reasons.push('Tajima Uchiha fell early');
    }
    if (w.earlyDeaths[ACTORS.NAK] != null && w.earlyDeaths[ACTORS.NAK] <= yr) {
      weights.uchiha -= 4;
      weights.peaceTalks += 2;
      weights.reasons.push('Naka Uchiha fell early');
    }
    if (w.earlyDeaths[ACTORS.NAO] != null && w.earlyDeaths[ACTORS.NAO] <= yr) {
      weights.uchiha -= 4;
      weights.peaceTalks -= 3;
      weights.reasons.push('Naori Uchiha fell early');
    }

    // Uchiha Civil War
    if (cw && cw.resolved) {
      if (cw.outcome === 'izanami_law') {
        weights.uchiha += 6;
        weights.peaceTalks += 8;
        weights.konohaFounding += 5;
        weights.reasons.push('Izanagi banned; Izanami entered Uchiha law');
      } else if (cw.outcome === 'izanagi_wins') {
        weights.uchiha -= 5;
        weights.peaceTalks -= 10;
        weights.konohaFounding -= 7;
        weights.reasons.push('Izanagi faction seized Uchiha council');
      } else if (cw.outcome === 'truce') {
        weights.uchiha += 1;
        weights.peaceTalks += 2;
        weights.reasons.push('Uchiha Civil War ended in an uneasy truce');
      }
    }

    // Senju-Uzumaki Pact
    if (pact && pact.resolved) {
      if (pact.outcome === 'full') {
        const isMil = pact.type === 'military_defense' || getLedgerFlag(st, 'pact.type') === 'military_defense';
        weights.uzumaki += 15;
        weights.senju += 6;
        weights.konohaFounding += 14;
        weights.peaceTalks += 4;
        weights.reasons.push(isMil
          ? 'Senju–Uzumaki Military & Defense Pact guaranteed Uzushio’s independence'
          : 'Senju–Uzumaki Pact sealed at full strength');
      } else if (pact.outcome === 'failed') {
        weights.uzumaki -= 15;
        weights.senju -= 5;
        weights.konohaFounding -= 12;
        weights.peaceTalks -= 4;
        weights.reasons.push('Senju–Uzumaki Pact collapsed');
      } else if (pact.outcome === 'partial') {
        weights.uzumaki += 4;
        weights.konohaFounding += 3;
        weights.reasons.push('Senju–Uzumaki trade compact only');
      }
    }

    return weights;
  }

  // Mirrors fordVote(madara) in src/ford-history.js for Founding election votes.
  // Dead actors never cast a vote.
  function warringVotes(madara, state, y) {
    const st = getState(state);
    const yr = getYear(st, y);
    const out = [];
    if (!st) return out;
    const bond = function (id) {
      if (typeof tcBond === 'function') return tcBond(id);
      return (st.npc && st.npc[id] && st.npc[id].rel) || 0;
    };

    const kaw = getEventRecord(st, 'kawarama');
    if (kaw && kaw.saved && isActorAlive(ACTORS.KAW, st, yr)) {
      out.push({ actor: ACTORS.KAW, vote: bond(ACTORS.KAW) >= 70 ? 'me' : 'h' });
    }
    const ita = getEventRecord(st, 'itama');
    if (ita && ita.saved && isActorAlive(ACTORS.ITA, st, yr)) {
      out.push({ actor: ACTORS.ITA, vote: bond(ACTORS.ITA) >= 70 ? 'me' : 'h' });
    }
    const cw = getEventRecord(st, 'civilwar');
    if (cw && cw.resolved) {
      if (cw.outcome === 'izanami_law' && isActorAlive(ACTORS.NAO, st, yr)) {
        out.push({ actor: ACTORS.NAO, vote: bond(ACTORS.NAO) >= 65 ? 'me' : 'h' });
      } else if (cw.outcome === 'izanagi_wins' && isActorAlive(ACTORS.NAK, st, yr)) {
        if (madara) out.push({ actor: ACTORS.NAK, vote: 'm' });
      }
    }
    const pact = getEventRecord(st, 'pact');
    if (pact && pact.outcome === 'full' && isActorAlive(ACTORS.MIT, st, yr)) {
      out.push({ actor: ACTORS.MIT, vote: bond(ACTORS.MIT) >= 75 ? 'me' : 'h' });
    }
    return out;
  }

  // --- Family-Only Objectives & Clan-Gated Reactions ---

  const FAMILY_OBJECTIVES = [
    {
      event: 'kawarama',
      pair: 'butsuma',
      clans: ['clan_senju'],
      title: 'Carry the wooden sword',
      opening: 'The runner drops his sandals at your gate. Your youngest brother is pinned in the wet alder.',
      openingFor: function (st) {
        const sibling = st && st.cc && st.cc.pair === 'butsuma';
        return 'The runner drops his sandals at your gate. ' + (sibling ? 'Your youngest brother' : 'Kawarama') + ' is pinned in the wet alder.';
      },
      lines: 'A practice blade lies half in the mud beside a torn Senju sleeve. Two Uchiha scouts are wading across the shallows.',
      choices: [
        ['haul', 'Wade into the current and drag Kawarama clear', 'safe', 24, 'Cold water fills your boots. You lock an arm under his ribs and pull him behind the boulders.', 'A cedar splint dries beside the Senju hearth.'],
        ['draw', 'Bang iron on the willow bank to pull the scouts wide', 'lead', 18, 'Both scouts turn toward the noise. The medic team reaches the gravel bar first.', 'Two notched blades hang on the willow post.'],
      ],
      can: function (X, st, y) {
        return !isActorDead(ACTORS.KAW, st, y);
      },
    },
    {
      event: 'itama',
      pair: 'butsuma',
      clans: ['clan_senju'],
      title: 'Reach the bend before dark',
      opening: 'Someone brings back a wet ribbon from the Naka reeds. Itama’s patrol never answered the horn.',
      lines: 'Five enemy cloaks form a loose ring around the gravel bend. Smoke drifts low over the water.',
      choices: [
        ['mud', 'Cut through the knee-deep river mud to break the ring', 'safe', 26, 'The mud slows you, not your blade. The outer scout drops his spear and gives ground.', 'Your sandals stay caked with Naka clay for a week.',
          ['Crawl through the reeds and call Itama toward the bank', 'You stay low in the reeds and wave him through. The outer scout turns toward the smoke instead.']],
        ['brush', 'Light wet brush upwind to blind the encirclement', 'lead', 20, 'Thick gray smoke rolls across the bank. Itama ducks under the reeds and reaches your shoulder.', 'The smell of wet cedar stays in your cloak all winter.'],
      ],
      can: function (X, st, y) {
        return !isActorDead(ACTORS.ITA, st, y);
      },
    },
    {
      event: 'civilwar',
      pair: 'madara',
      clans: ['clan_uchiha'],
      title: 'Lock the shrine cellar',
      opening: 'Shouting breaks out inside the Naka compound before dawn. Cousins are drawing steel over eye-craft.',
      lines: 'The shrine cellar holds three children and a lacquer box of old battle scrolls. Footsteps scrape on the gravel outside.',
      choices: [
        ['bar', 'Drop the iron bar across the cellar door and stand on the steps', 'safe', 22, 'The first captain sees your eyes and turns back toward the courtyard.', 'The iron bar keeps a dent from a kunai hilt.'],
        ['burn', 'Drop the duplicate eye-scrolls into the brazier', 'wait', 16, 'Ash rises through the shutter slats. Neither faction gets the names written inside.', 'A heap of black paper cools in the shrine pan.'],
      ],
      can: function (X, st, y) {
        return isActorAlive(ACTORS.NAO, st, y) || isActorAlive(ACTORS.NAK, st, y);
      },
    },
    {
      event: 'pact',
      pair: 'hashirama_mito',
      clans: ['clan_senju', 'clan_uzumaki', 'clan_uchiha'],
      title: 'Keep the ink dry',
      opening: 'Lanterns go dark along the ferry pier. Hired blades are cutting the moorings on the Uzushio barge.',
      lines: 'Twelve cedar chests of sealing ink slide toward the wet planks as the barge lists.',
      choices: [
        ['lash', 'Lash the treaty chests to the center piling', 'safe', 22, 'Hemp rope burns your palms, but every chest holds upright above the wash.', 'Red seal ink stains the pier planks until spring.'],
        ['planks', 'Meet the saboteurs on the narrow gangway', 'lead', 18, 'Two mercenaries lose their footing on the wet boards and drop into the tide.', 'A broken mercenary blade is nailed above the ferry shed.',
          ['Warn the barge crew from behind the piling', 'You shout from cover. The crew pulls the mooring line in before the saboteurs reach the gangway.']],
      ],
      can: function (X, st, y) {
        return isActorAlive(ACTORS.HAS, st, y) || isActorAlive(ACTORS.MIT, st, y);
      },
    },
  ];

  function matchesFamilyObjective(obj, state, y) {
    const st = getState(state);
    if (!st) return false;
    const pairMatch = st.cc && st.cc.pair === obj.pair;
    const clanMatch = obj.clans && obj.clans.indexOf(st.clan) >= 0;
    if (!pairMatch && !clanMatch) return false;
    return !obj.can || !!obj.can(null, st, y);
  }

  function getFamilyObjectives(state, y) {
    const st = getState(state);
    const yr = getYear(st, y);
    if (!st) return [];
    return FAMILY_OBJECTIVES.filter(function (obj) {
      return matchesFamilyObjective(obj, st, yr);
    }).map(function (obj) {
      return {
        id: 'home_' + obj.pair + '_' + obj.event,
        event: obj.event,
        pair: obj.pair,
        clans: obj.clans.slice(),
        title: obj.title,
        opening: obj.openingFor ? obj.openingFor(st) : obj.opening,
        lines: obj.lines,
        choices: obj.choices.map(function (c) {
          return { id: c[0], text: c[1], stat: c[2], shift: c[3], result: c[4], after: c[5] };
        }),
      };
    });
  }

  // Family-only reactions gated by clan/kinship and strict dead-actor suppression.
  function getFamilyReactions(state, y) {
    const st = getState(state);
    const yr = getYear(st, y);
    if (!st) return [];
    const reactions = [];
    const clan = st.clan;
    const pair = st.cc && st.cc.pair;
    const isSenjuKin = clan === 'clan_senju' || pair === 'butsuma' || pair === 'hashirama_mito' || pair === 'tobirama';
    const isUchihaKin = clan === 'clan_uchiha' || pair === 'madara' || pair === 'izuna';
    const isUzumakiKin = clan === 'clan_uzumaki' || pair === 'hashirama_mito';

    const kaw = getEventRecord(st, 'kawarama');
    const ita = getEventRecord(st, 'itama');
    const cw = getEventRecord(st, 'civilwar');
    const pact = getEventRecord(st, 'pact');
    const w = ensureWarring(st);

    function pushIfAlive(speaker, event, line) {
      if (!isActorAlive(speaker, st, yr)) return;
      reactions.push({ speaker, event, text: line });
    }

    if (isUchihaKin && kaw && kaw.resolved && kaw.saved && kaw.sparedByUchiha) {
      pushIfAlive(ACTORS.KAW, 'kawarama', 'Kawarama keeps his hand near his hilt around the Uchiha compound, then nods once to ' + (kaw.rescuerName || 'you') + '. “You are the only Uchiha I owe a breath to.”');
    }

    if (isSenjuKin && kaw && kaw.resolved) {
      if (kaw.saved) {
        pushIfAlive(ACTORS.HAS, 'kawarama', 'Hashirama sets a second bowl beside his brother. “He gets to grow old enough to argue with me.”');
        pushIfAlive(ACTORS.TOB, 'kawarama', 'Tobirama checks the splint on Kawarama’s wrist. “Next time we hold the high bank.”');
        if (yr >= 0) {
          pushIfAlive(ACTORS.KAW, 'kawarama', 'Kawarama taps the scar beneath his vest. “You pulled me off the gravel. I owe the gate to you.”');
        }
      } else {
        pushIfAlive(ACTORS.HAS, 'kawarama', 'Hashirama stares at the wooden sword under the eaves. “Seven years old is not a soldier.”');
        pushIfAlive(ACTORS.TOB, 'kawarama', 'Tobirama ties his wrist-guards tighter. “Grief does not hold a riverbank.”');
      }
    }

    if (isSenjuKin && ita && ita.resolved) {
      if (ita.saved) {
        pushIfAlive(ACTORS.HAS, 'itama', 'Hashirama rests a mud-stained hand on Itama’s shoulder and lets out a long breath.');
        pushIfAlive(ACTORS.TOB, 'itama', 'Tobirama hands Itama a dry cloak. “Stay behind the spear line until your hands stop shaking.”');
        if (yr >= 0) {
          pushIfAlive(ACTORS.ITA, 'itama', ita.peacePath
            ? 'Itama rolls clean linen beside an Uchiha medic in the Konoha tent. “We can keep the peace we chose on the shingle.”'
            : 'Itama rolls clean linen in the Konoha tent. “No boy goes down to the reeds without an escort.”');
        }
      } else {
        pushIfAlive(ACTORS.TOB, 'itama', 'Tobirama lays four kunai on the mat and leaves the smallest one unsharpened.');
      }
    }

    if (isUchihaKin && cw && cw.resolved) {
      if (cw.outcome === 'izanami_law') {
        pushIfAlive(ACTORS.NAO, 'civilwar', 'Naori adjusts the white bandage over her blind eye. “An eye that refuses the truth breaks the clan.”');
        pushIfAlive(ACTORS.NAK, 'civilwar', 'Naka folds his arms in the back row of the shrine. “The stone is cut. I will not draw against kin again.”');
        pushIfAlive(ACTORS.MAD, 'civilwar', 'Madara reads the shrine stone once and walks out into the rain without comment.');
      } else if (cw.outcome === 'izanagi_wins') {
        pushIfAlive(ACTORS.NAK, 'civilwar', 'Naka touches the fresh cloth over his eye. “Victory belongs to the clan that refuses to stay down.”');
        pushIfAlive(ACTORS.NAO, 'civilwar', 'Naori packs her sandals in silence. “Count how many eyes are left when winter ends.”');
      } else if (cw.outcome === 'truce') {
        pushIfAlive(ACTORS.NAO, 'civilwar', 'Naori wipes ink from her fingers. “A truce keeps the courtyard dry, not clean.”');
      }
    }

    if ((isSenjuKin || isUzumakiKin || isUchihaKin) && pact && pact.resolved) {
      if (pact.outcome === 'full') {
        pushIfAlive(ACTORS.MIT, 'pact', 'Mito sets the sealing brush down beside the treaty. “Our gates share the same ink now.”');
        pushIfAlive(ACTORS.ASH, 'pact', 'Ashina nods at the stacked chests. “Keep your word and the spiral holds.”');
        pushIfAlive(ACTORS.HAS, 'pact', isPlayerWithMito(st)
          ? 'Hashirama claps your shoulder with an easy laugh beside the treaty. “You and Mito belong together, my friend — and our defense pact with Uzushio stands just as strong.”'
          : 'Hashirama folds the treaty twice. “With Uzushio beside us, this wall will stand.”');
      } else if (pact.outcome === 'failed') {
        pushIfAlive(ACTORS.HAS, 'pact', 'Hashirama leaves the dried treaty on the veranda. “We build without their wards, then.”');
        pushIfAlive(ACTORS.TOB, 'pact', 'Tobirama marks two extra watch posts on the map. “Plain timber and sharper sentries.”');
      }
    }

    // Early death reactions (strictly from living kin, never from the dead actor)
    if (isSenjuKin && w.earlyDeaths[ACTORS.BUT] != null && w.earlyDeaths[ACTORS.BUT] <= yr) {
      pushIfAlive(ACTORS.HAS, 'early_death_butsuma', 'Hashirama sets Butsuma’s helmet on the chest. “The boys do not go to the front before they can carry iron.”');
    }
    if (isUchihaKin && w.earlyDeaths[ACTORS.TAJ] != null && w.earlyDeaths[ACTORS.TAJ] <= yr) {
      pushIfAlive(ACTORS.MAD, 'early_death_tajima', 'Madara ties his father’s war fan to the shrine beam. “I hold the line now.”');
    }

    return reactions;
  }

  // --- Heir-Inherited Memory Lines ---

  function buildHeirMemories(state) {
    const st = getState(state);
    if (!st) return [];
    const w = ensureWarring(st);
    const out = [];
    const seen = {};

    function add(id, event, year, clan, text) {
      if (seen[id]) return;
      seen[id] = true;
      out.push({ id, event, year, clan, text, generation: w.generation });
    }

    const kaw = getEventRecord(st, 'kawarama');
    if (kaw && kaw.resolved) {
      if (kaw.saved) {
        add('mem_kaw_saved', 'kawarama', kaw.year, kaw.sparedByUchiha ? 'clan_uchiha' : 'clan_senju',
          kaw.sparedByUchiha
            ? 'Kawarama Senju never stopped distrusting the Uchiha clan, yet he remembered ' + (kaw.rescuerName || 'your parent') + ' by name as the one Uchiha he owed a breath to.'
            : 'Your parent pulled Kawarama Senju off the gravel bar. You grew up seeing his Volcano Release scorch-marks along the north training ridge.');
      } else {
        add('mem_kaw_canon', 'kawarama', kaw.year, 'clan_senju',
          'Your parent kept a small wooden sword under the eaves for the Senju boy who never came back from the gravel bar.');
      }
    }

    const ita = getEventRecord(st, 'itama');
    if (ita && ita.resolved) {
      if (ita.saved) {
        add('mem_ita_saved', 'itama', ita.year, 'clan_senju',
          ita.peacePath
            ? 'Your parent spared the Naka shingle for Itama Senju. He carried Typhoon Release onto the defense wall and worked for peace with the Uchiha for the rest of his life.'
            : 'Your parent broke the reed-line encirclement for Itama Senju. The Konoha medic tents still use the bandage knot he taught them.');
      } else {
        add('mem_ita_canon', 'itama', ita.year, 'clan_senju',
          'Your parent never let a child walk the Naka riverbank alone after Itama Senju fell.');
      }
    }

    if (w.earlyDeaths[ACTORS.BUT] != null) {
      add('mem_dead_butsuma', 'early_death', w.earlyDeaths[ACTORS.BUT], 'clan_senju',
        'Your parent remembered the year Butsuma Senju’s iron helmet came home empty and younger hands took the war ledger.');
    }
    if (w.earlyDeaths[ACTORS.TAJ] != null) {
      add('mem_dead_tajima', 'early_death', w.earlyDeaths[ACTORS.TAJ], 'clan_uchiha',
        'Your parent spoke quietly of the winter Tajima Uchiha’s fan was hung above the shrine door.');
    }
    if (w.earlyDeaths[ACTORS.NAK] != null) {
      add('mem_dead_naka', 'early_death', w.earlyDeaths[ACTORS.NAK], 'clan_uchiha',
        'Your parent told you Naka Uchiha’s banner was folded before the shrine stone was cut.');
    }
    if (w.earlyDeaths[ACTORS.NAO] != null) {
      add('mem_dead_naori', 'early_death', w.earlyDeaths[ACTORS.NAO], 'clan_uchiha',
        'Your parent remembered Naori Uchiha’s headband left on the shrine steps beside an unfinished chisel line.');
    }

    const cw = getEventRecord(st, 'civilwar');
    if (cw && cw.resolved) {
      if (cw.outcome === 'izanami_law') {
        add('mem_cw_law', 'civilwar', cw.year, 'clan_uchiha',
          'Your parent stood at the Naka Shrine when Izanagi was struck from Uchiha law. You were taught to look once and live with what you see.');
      } else if (cw.outcome === 'izanagi_wins') {
        add('mem_cw_izanagi', 'civilwar', cw.year, 'clan_uchiha',
          'Your parent remembered the year the Izanagi captains took the shrine and blinded veterans moved to the back rooms.');
      } else if (cw.outcome === 'truce') {
        add('mem_cw_truce', 'civilwar', cw.year, 'clan_uchiha',
          'Your parent remembered both Uchiha banners coming down at dusk without a signature on the shrine stone.');
      }
    }

    const cwDone = cw && cw.resolved;
    if (cwDone || getLedgerFlag(st, 'baru.alive') != null) {
      const baruFlag = getLedgerFlag(st, 'baru.alive');
      if (baruFlag === true) {
        add('mem_baru_spared', 'civilwar', -10, 'clan_uchiha',
          'Your parent remembered Baru Uchiha walking out of the Naka Shrine alive, spear still in hand.');
      } else if (baruFlag === false) {
        add('mem_baru_dead', 'civilwar', -10, 'clan_uchiha',
          'Your parent remembered Baru Uchiha left on the shrine stones, his spear snapped under him.');
      }
    }
    if (cwDone || getLedgerFlag(st, 'rai.alive') != null) {
      const raiFlag = getLedgerFlag(st, 'rai.alive');
      if (raiFlag === true) {
        add('mem_rai_spared', 'civilwar', -10, 'clan_uchiha',
          'Your parent remembered Rai Uchiha spared at the shrine gate, blood drying on his sleeve.');
      } else if (raiFlag === false) {
        add('mem_rai_dead', 'civilwar', -10, 'clan_uchiha',
          'Your parent remembered Rai Uchiha carried out of the compound wrapped in a torn banner.');
      }
    }

    const pact = getEventRecord(st, 'pact');
    if (pact && pact.resolved) {
      if (pact.outcome === 'full') {
        const isMil = pact.type === 'military_defense' || getLedgerFlag(st, 'pact.type') === 'military_defense';
        add('mem_pact_full', 'pact', pact.year, 'clan_uzumaki',
          isMil
            ? 'Your parent helped seal the Senju–Uzumaki Military & Defense Pact, guaranteeing Uzushio’s independence and mutual defense by treaty of arms.'
            : 'Your parent watched the Uzumaki ink chests come off the ferry. The red spiral chalked on Konoha’s gate is older than you.');
      } else if (pact.outcome === 'failed') {
        add('mem_pact_failed', 'pact', pact.year, 'clan_senju',
          'Your parent remembered the wet treaty paper drying on the Senju veranda while the Uzushio ferry turned back.');
      } else if (pact.outcome === 'partial') {
        add('mem_pact_partial', 'pact', pact.year, 'clan_uzumaki',
          'Your parent remembered Uzumaki seal-wrights chalking one gate and boarding the autumn boat home.');
      }
    }

    return out;
  }

  function syncHeirMemories(state) {
    const st = getState(state);
    if (!st) return [];
    const w = ensureWarring(st);
    const fresh = buildHeirMemories(st);
    const byId = {};
    w.heirMemories.forEach(function (m) { byId[m.id] = m; });
    fresh.forEach(function (m) {
      if (!byId[m.id]) {
        byId[m.id] = m;
        w.heirMemories.push(m);
      }
    });
    return w.heirMemories;
  }

  // Carry permanent alternate history, early deaths, seen headlines, and inherited memory lines to the heir.
  function handoffToHeir(parentState, heirState) {
    const p = getState(parentState);
    const h = heirState || getState();
    if (!p || !h) return null;
    syncHeirMemories(p);
    const pw = ensureWarring(p);
    const hw = ensureWarring(h);

    EVENT_IDS.forEach(function (ev) {
      if (pw[ev]) hw[ev] = JSON.parse(JSON.stringify(pw[ev]));
      // The crisis record on the parent (S.kawarama / S.itama / S.civilwar / S.pact) is the rich one.
      const parentRec = p[ev] && typeof p[ev] === 'object' ? p[ev] : null;
      const heirRec = h[ev] && typeof h[ev] === 'object' ? h[ev] : null;
      if (parentRec) {
        // Existing heir fields win; parent fields fill gaps. Never replace a richer record with a thinner one.
        h[ev] = Object.assign({}, JSON.parse(JSON.stringify(parentRec)), heirRec ? JSON.parse(JSON.stringify(heirRec)) : {});
      } else if (!heirRec && pw[ev]) {
        h[ev] = Object.assign({}, pw[ev]);
      }
    });

    // Carry the parent's fallout ledger itself (dedupe maps, generation) when the heir has none yet.
    if (p.riverbank && typeof p.riverbank === 'object') {
      h.riverbank = Object.assign({}, JSON.parse(JSON.stringify(p.riverbank)), h.riverbank ? JSON.parse(JSON.stringify(h.riverbank)) : {});
    }

    if (p.warring && typeof p.warring === 'object') {
      const parentW = JSON.parse(JSON.stringify(p.warring));
      Object.keys(parentW).forEach(function (k) {
        if (hw[k] == null && parentW[k] != null) hw[k] = parentW[k];
      });
      hw.earlyDeaths = Object.assign({}, parentW.earlyDeaths || {}, hw.earlyDeaths || {});
    }

    Object.keys(pw.earlyDeaths).forEach(function (id) {
      hw.earlyDeaths[id] = pw.earlyDeaths[id];
      h.killed = h.killed || {};
      if (h.killed[id] == null || pw.earlyDeaths[id] < h.killed[id]) {
        h.killed[id] = pw.earlyDeaths[id];
      }
    });

    if (p.saved) {
      h.saved = h.saved || {};
      [ACTORS.KAW, ACTORS.ITA].forEach(function (id) {
        if (p.saved[id] != null) h.saved[id] = p.saved[id];
      });
    }

    Object.keys(pw.seenNews).forEach(function (k) {
      hw.seenNews[k] = pw.seenNews[k];
    });
    Object.keys(pw.newsLog).forEach(function (y) {
      hw.newsLog[y] = JSON.parse(JSON.stringify(pw.newsLog[y]));
    });

    hw.generation = (pw.generation || 1) + 1;
    const carried = {};
    hw.heirMemories = [];
    pw.heirMemories.forEach(function (m) {
      if (!carried[m.id]) {
        carried[m.id] = true;
        hw.heirMemories.push(JSON.parse(JSON.stringify(m)));
      }
    });

    if (p.ledger && p.ledger.flags) {
      h.ledger = h.ledger || {};
      h.ledger.flags = h.ledger.flags || {};
      Object.keys(p.ledger.flags).forEach(function (k) {
        if (k.indexOf('warring.') === 0 || k.indexOf('family.') === 0 || k.indexOf('riverbank.') === 0) {
          h.ledger.flags[k] = p.ledger.flags[k];
        }
      });
    }

    return hw;
  }

  // --- Runtime Hooks (mirroring src/ford-history.js) ---

  function attachCrisisFamilyRoutes() {
    if (typeof CRISIS === 'undefined' || !CRISIS || !CRISIS.defs) return;
    FAMILY_OBJECTIVES.forEach(function (obj) {
      const def = CRISIS.defs[obj.event];
      if (!def || !Array.isArray(def.routes)) return;
      const routeId = 'home_' + obj.pair;
      if (def.routes.some(function (r) { return r && r.id === routeId; })) return;
      const origIntro = def.intro;
      const origResolve = def.resolve;
      const belongs = function (X) {
        const st = getState();
        if (!st) return false;
        const pairMatch = st.cc && st.cc.pair === obj.pair;
        const clanMatch = obj.clans && obj.clans.indexOf(st.clan) >= 0;
        return (pairMatch || clanMatch) && (!obj.can || obj.can(X, st, getYear(st)));
      };
      def.intro = function (X) {
        const stNow = getState();
        const opening = obj.openingFor ? obj.openingFor(stNow) : obj.opening;
        const prefix = belongs(X) ? opening + '\n\n' : '';
        return prefix + (typeof origIntro === 'function' ? origIntro.call(this, X) : '');
      };
      def.routes.unshift({
        id: routeId,
        i: '🏮',
        t: obj.title,
        at: '*',
        place: 'Family story',
        from: 0,
        to: Math.min(5, def.len || 5),
        family: belongs,
        stages: [{
          x: obj.lines,
          ch: obj.choices.map(function (c) {
            const id = c[0], stat = c[2], shift = c[3], after = c[5];
            const childAlt = c[6] || null;
            const childNow = function () { const st = getState(); return !!st && Number(st.age) < 12; };
            return {
              id,
              t: childAlt ? function () { return childNow() ? childAlt[0] : c[1]; } : c[1],
              ok: function (X) {
                if (X && typeof X.add === 'function') X.add(stat, shift);
                if (X && typeof X.pts === 'function') X.pts(3);
                if (X && X.f) X.f.homeChoice = { id, after, pair: obj.pair };
                return childAlt && childNow() ? childAlt[1] : c[4];
              },
            };
          }),
        }],
      });
      def.resolve = function (X) {
        const result = typeof origResolve === 'function' ? origResolve.call(this, X) : { text: [] };
        const pick = X && X.f && X.f.homeChoice;
        if (pick && pick.pair === obj.pair) {
          setLedgerFlag('family.' + obj.pair + '.' + obj.event, pick.id);
          if (result && Array.isArray(result.text)) result.text.push(pick.after);
        }
        return result;
      };
    });
  }

  function watchCrisisRegistration() {
    if (typeof CRISIS === 'undefined' || !CRISIS) return;
    ['register', 'start', 'plan'].forEach(function (name) {
      const orig = CRISIS[name];
      if (typeof orig !== 'function' || orig._warringWrapped) return;
      const wrapped = function () {
        const r = orig.apply(this, arguments);
        try { attachCrisisFamilyRoutes(); } catch (e) { if (root.SL_DEBUG) throw e; }
        return r;
      };
      wrapped._warringWrapped = true;
      try { CRISIS[name] = wrapped; } catch (e) {}
    });
    attachCrisisFamilyRoutes();
  }

  function installHooks() {
    // 1. Calendar stop on ageUp (mirrors src/ford-history.js)
    if (typeof ageUp === 'function' && !ageUp._warringWrapped) {
      const origAge = ageUp;
      const wrappedAge = function () {
        attachCrisisFamilyRoutes();
        const st = getState();
        const key = st && st.alive && EVENT_YEARS[String(getYear(st))];
        if (key && (typeof modalOn === 'undefined' || !modalOn) &&
            typeof CRISIS !== 'undefined' && CRISIS && !CRISIS.active() &&
            CRISIS.plan && CRISIS.plan() && CRISIS.plan().def && CRISIS.plan().def.id === key) {
          CRISIS.start(key);
          if (typeof HEADLESS === 'undefined' || !HEADLESS) {
            if (typeof render === 'function') render();
          }
          return;
        }
        if (st && st.crisis && st.crisis.active && EVENT_IDS.indexOf(st.crisis.active.id) >= 0) return;
        const result = origAge.apply(this, arguments);
        // The year advances inside origAge. Start the Year -10 civil war on the age-up that lands on -10,
        // not one age-up later.
        const after = getState();
        if (after && after.alive && getYear(after) === -10 &&
            (typeof modalOn === 'undefined' || !modalOn) &&
            typeof CRISIS !== 'undefined' && CRISIS && !CRISIS.active() &&
            !(after.crisis && after.crisis.past && after.crisis.past.civilwar) &&
            CRISIS.plan && CRISIS.plan() && CRISIS.plan().def && CRISIS.plan().def.id === 'civilwar') {
          CRISIS.start('civilwar');
          if (typeof HEADLESS === 'undefined' || !HEADLESS) {
            if (typeof render === 'function') render();
          }
        }
        return result;
      };
      wrappedAge._warringWrapped = true;
      ageUp = wrappedAge;
      if (root.ShinobiLife) root.ShinobiLife.ageUp = wrappedAge;
    }

    // 2. News year wrapper (mirrors src/ford-history.js)
    if (typeof erNewsYear === 'function' && !erNewsYear._warringWrapped) {
      const origNews = erNewsYear;
      const wrappedNews = function (y) {
        const st = getState();
        if (!st) return origNews(y);
        const ev = EVENT_YEARS[String(y)];
        if (ev && !(ev === 'pact' && st.ford && st.ford.resolved) && ((st.crisis && st.crisis.past && st.crisis.past[ev]) ||
            (st.crisis && st.crisis.active && st.crisis.active.id === ev) ||
            (typeof CRISIS !== 'undefined' && CRISIS && CRISIS.plan && CRISIS.plan() && CRISIS.plan().def && CRISIS.plan().def.id === ev))) {
          return null;
        }
        const custom = warringNewsYear(y, null, st);
        if (custom != null) return custom;
        const base = origNews(y);
        if (!base) return base;
        // Strict dead-actor suppression on fallback base headlines for early deaths
        const w = ensureWarring(st);
        if (w.earlyDeaths[ACTORS.BUT] != null && w.earlyDeaths[ACTORS.BUT] < y && /Butsuma/i.test(base)) return null;
        if (w.earlyDeaths[ACTORS.TAJ] != null && w.earlyDeaths[ACTORS.TAJ] < y && /Tajima/i.test(base)) return null;
        if (w.earlyDeaths[ACTORS.NAK] != null && w.earlyDeaths[ACTORS.NAK] < y && /Naka Uchiha/i.test(base)) return null;
        if (w.earlyDeaths[ACTORS.NAO] != null && w.earlyDeaths[ACTORS.NAO] < y && /Naori/i.test(base)) return null;
        return base;
      };
      wrappedNews._warringWrapped = true;
      erNewsYear = wrappedNews;
    }

    // 3. Heir handoff wrapper on continueAs (mirrors src/allycard.js)
    if (typeof continueAs === 'function' && !continueAs._warringWrapped) {
      const origContinue = continueAs;
      const wrappedContinue = function () {
        const before = getState();
        const parentSnapshot = before ? JSON.parse(JSON.stringify({
          warring: ensureWarring(before),
          kawarama: before.kawarama || null,
          itama: before.itama || null,
          civilwar: before.civilwar || null,
          pact: before.pact || null,
          saved: before.saved || {},
          killed: before.killed || {},
          ledger: before.ledger || {},
        })) : null;
        const res = origContinue.apply(this, arguments);
        const after = getState();
        if (res !== false && parentSnapshot && after && after !== before) {
          handoffToHeir(parentSnapshot, after);
        }
        return res;
      };
      wrappedContinue._warringWrapped = true;
      continueAs = wrappedContinue;
      try { if (typeof famAPI !== 'undefined' && famAPI) famAPI.continueAs = wrappedContinue; } catch (e) {}
    }

    // 4. Attach family routes now, and again whenever a crisis registers or starts later
    watchCrisisRegistration();
  }

  const API = {
    ACTORS,
    EVENT_YEARS,
    EVENT_IDS,
    EARLY_DEATH_TARGETS,
    BIRTH_YEARS,
    FAMILY_OBJECTIVES,
    ensureWarring,
    isActorDead,
    isActorAlive,
    actorAgeAt,
    recordEarlyDeath,
    recordKawarama,
    recordItama,
    recordCivilWar,
    recordPact,
    warringNewsYear,
    getRecordedNews,
    councilWeights,
    warringVotes,
    getFamilyObjectives,
    getFamilyReactions,
    buildHeirMemories,
    syncHeirMemories,
    handoffToHeir,
    attachCrisisFamilyRoutes,
    watchCrisisRegistration,
    normalizeCivilWarOutcome,
    normalizePactOutcome,
    installHooks,
  };

  root.WARRING_HISTORY = API;
  root.warringVotes = warringVotes;
  root.warringNewsYear = warringNewsYear;
  root.warringCouncilWeights = councilWeights;

  installHooks();

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = API;
  }
})(typeof window !== 'undefined' ? window : globalThis);
