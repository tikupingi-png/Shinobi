/* ---------- world-ledger.js (v0.5.178): Unified World Continuity (Shared World Ledger) ----------
   Nothing in Shindai happens in isolation. Every death, defection, war massacre, territory claim,
   bounty kill, duel, or quest outcome is recorded permanently in S.ledger and synchronized across
   Relationships (S.npc/S.family/S.partner/S.rel), Bingo Book (S.bb), Rogue System (S.rogue),
   World Map (gmap/worldmap), Quests (S.quests when present), and Canon rosters (canonAlive/charMeetable).

   Public API: window.ShinobiLife.ledger (alias window.WLEDGER)
     - ensure(s)
     - recordDeath(target, meta)
     - isDead(target, year)
     - getDeath(target)
     - recordEvent(evt)
     - eventsFor(filter)
     - syncAllSystems(s)
     - getVendettas(activeOnly)
     - getReactionsFor(charId)
     - getFactionState(villageId)
     - exportLedger(s)
     - importLedger(data, s)
*/
(function(){
  'use strict';

  var WL_MAX_EVENTS = 2000;
  var WL_MAX_REACTIONS_PER_CHAR = 25;

  function wlNormName(name){
    return String(name || '').trim().toLowerCase().replace(/\s+/g, ' ');
  }

  function wlSlug(name){
    return wlNormName(name).replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'unknown';
  }

  /* People made up by the world itself (npcsim.js cast, old ANBU agents, rivals without a canon id). They are
     known by id only: a dead "Kenji Nara" must never take another Kenji Nara with him. */
  var WL_GEN = /^(sim|anb|riv):/, WL_NONAME = /^((sim|anb|riv):|g_|ac_peer)/;
  function wlGenName(id){ var p = window.NPCSIM && NPCSIM.who ? NPCSIM.who(id) : null; return p ? p.name : id; }

  function wlCurYear(s){
    try {
      if (s && s !== S) return (s.by != null ? s.by : (typeof BIRTH_DEFAULT === 'number' ? BIRTH_DEFAULT : 50)) + (s.age || 0);
      if (typeof curYear === 'function') return curYear();
    } catch(e){}
    return (s && s.by != null ? s.by : 50) + ((s && s.age) || 0);
  }

  function wlEnsure(s){
    s = s || S;
    if (!s || typeof s !== 'object') return null;
    if (!s.ledger || typeof s.ledger !== 'object' || Array.isArray(s.ledger)) s.ledger = {};
    var L = s.ledger;
    L.v = 1;
    if (!L.deaths || typeof L.deaths !== 'object' || Array.isArray(L.deaths)) L.deaths = {};
    if (!L.deadNames || typeof L.deadNames !== 'object' || Array.isArray(L.deadNames)) L.deadNames = {};
    if (!Array.isArray(L.events)) L.events = [];
    if (!L.vendettas || typeof L.vendettas !== 'object' || Array.isArray(L.vendettas)) L.vendettas = {};
    if (!L.reactions || typeof L.reactions !== 'object' || Array.isArray(L.reactions)) L.reactions = {};
    if (!L.factions || typeof L.factions !== 'object' || Array.isArray(L.factions)) L.factions = {};
    ['flags', 'status', 'promises','wounds'].forEach(function(k){
      if (!L[k] || typeof L[k] !== 'object' || Array.isArray(L[k])) L[k] = {};
    });
    L.seq = Math.max(Number(L.seq) || 0, L.events.length);
    return L;
  }

  function wlFaction(L, villageId){
    if (!L || !villageId || villageId === 'village_none' || villageId === 'none') return null;
    if (!L.factions[villageId] || typeof L.factions[villageId] !== 'object'){
      L.factions[villageId] = { hostility: 0, hunterLevel: 0, grievances: [], territoriesLost: [] };
    }
    var f = L.factions[villageId];
    if (!Array.isArray(f.grievances)) f.grievances = [];
    if (!Array.isArray(f.territoriesLost)) f.territoriesLost = [];
    f.hostility = Number(f.hostility) || 0;
    f.hunterLevel = Number(f.hunterLevel) || 0;
    return f;
  }

  function wlPushReaction(L, charId, rx){
    if (!L || !charId || !rx) return;
    if (!Array.isArray(L.reactions[charId])) L.reactions[charId] = [];
    var arr = L.reactions[charId];
    // Avoid exact duplicate reaction for the same eventId + type
    if (rx.eventId && arr.some(function(x){ return x.eventId === rx.eventId && x.type === rx.type; })) return;
    arr.push(rx);
    if (arr.length > WL_MAX_REACTIONS_PER_CHAR) arr.splice(0, arr.length - WL_MAX_REACTIONS_PER_CHAR);
  }

  function wlResolveTarget(target, s){
    s = s || S;
    if (!target) return null;
    var id = '', altId = '', name = '', ch = null, fam = null;

    if (typeof target === 'string'){
      var raw = target.trim();
      if (!raw) return null;
      if (WL_GEN.test(raw)) return { id: raw, altId: '', name: wlGenName(raw), ch: null, fam: null, gen: true };
      if (typeof CHAR !== 'undefined' && CHAR && CHAR[raw]){
        ch = CHAR[raw];
        id = ch.id;
        name = ch.name;
      } else {
        // Check family / partner / kids by id or charId
        var famList = (s && Array.isArray(s.family) ? s.family : [])
          .concat(s && Array.isArray(s.kids) ? s.kids : [])
          .concat(s && s.partner ? [s.partner] : []);
        for (var i = 0; i < famList.length; i++){
          var fm = famList[i];
          if (!fm) continue;
          if (fm.id === raw || fm.charId === raw || fm.growthId === raw || wlNormName(fm.name) === wlNormName(raw)){
            fam = fm;
            id = fm.charId || fm.growthId || fm.id || ('gen:' + wlSlug(fm.name));
            if (fm.charId && fm.id && fm.charId !== fm.id) altId = fm.id;
            name = fm.name || raw;
            if (fm.charId && typeof CHAR !== 'undefined' && CHAR && CHAR[fm.charId]) ch = CHAR[fm.charId];
            break;
          }
        }
        if (!id && typeof D !== 'undefined' && D && Array.isArray(D.chars)){
          var norm = wlNormName(raw);
          for (var j = 0; j < D.chars.length; j++){
            if (wlNormName(D.chars[j].name) === norm){
              ch = D.chars[j];
              id = ch.id;
              name = ch.name;
              break;
            }
          }
        }
        if (!id){
          if (/^(char_|f_|k:|c:|r:|w:|gen:)/.test(raw)){
            id = raw;
            name = raw;
          } else {
            id = 'gen:' + wlSlug(raw);
            name = raw;
          }
        }
      }
    } else if (typeof target === 'object'){
      var cid = target.charId || target.cid || target.growthId || '';
      var oid = target.id || '';
      if (cid && typeof CHAR !== 'undefined' && CHAR && CHAR[cid]) ch = CHAR[cid];
      else if (oid && typeof CHAR !== 'undefined' && CHAR && CHAR[oid]) ch = CHAR[oid];
      id = (ch && ch.id) || cid || oid || (target.name ? ('gen:' + wlSlug(target.name)) : '');
      if (cid && oid && cid !== oid) altId = oid;
      name = target.name || (ch && ch.name) || id;
      if (target.role && (target.id || '').indexOf('f_') === 0) fam = target;
    }

    if (!id) return null;
    if (!fam && s){
      var allF = (Array.isArray(s.family) ? s.family : [])
        .concat(Array.isArray(s.kids) ? s.kids : [])
        .concat(s.partner ? [s.partner] : []);
      for (var k = 0; k < allF.length; k++){
        if (allF[k] && ((allF[k].charId || allF[k].growthId || allF[k].id) === id)){
          fam = allF[k];
          if (fam.id && fam.id !== id) altId = fam.id;
          break;
        }
      }
    }
    if (!ch && typeof CHAR !== 'undefined' && CHAR && CHAR[id]) ch = CHAR[id];
    return {
      id: id,
      altId: /^f_/.test(altId) ? '' : altId || '',
      name: name || (ch && ch.name) || (fam && fam.name) || id,
      ch: ch,
      fam: fam
    };
  }

  function wlIsDead(target, year, s){
    s = s || S;
    if (!s || !target) return false;
    var L = s.ledger;
    if (typeof target === 'string' && WL_GEN.test(target)){
      var gd = L && L.deaths && L.deaths[target];
      return !!gd && (year == null || gd.year == null || gd.year <= year);
    }
    var info = wlResolveTarget(target, s);
    var id = info ? info.id : (typeof target === 'string' ? target : (target.charId || target.cid || target.id || ''));
    var altId = info ? info.altId : '';
    var nm = wlNormName(info ? info.name : (typeof target === 'string' ? target : (target.name || '')));

    function checkRec(rec){
      if (!rec) return false;
      if (year == null) return true;
      return rec.year == null || rec.year <= year;
    }

    if (L && L.deaths){
      if (id && checkRec(L.deaths[id])) return true;
      if (altId && checkRec(L.deaths[altId])) return true;
      if (!info?.fam && !info?.ch && /^gen:/.test(id) && nm && L.deadNames && L.deadNames[nm]){
        var mapped = L.deadNames[nm];
        if (checkRec(L.deaths[mapped])) return true;
      }
    }
    if (s.killed){
      if (id && s.killed[id] != null && (year == null || s.killed[id] <= year)) return true;
      if (altId && s.killed[altId] != null && (year == null || s.killed[altId] <= year)) return true;
    }
    if (s.npc){
      if (id && s.npc[id] && s.npc[id].dead){
        var dy = s.npc[id].deadYear;
        if (year == null || dy == null || dy <= year) return true;
      }
    }
    if (info && info.fam && info.fam.alive === false){
      var fdy = info.fam.deadYear;
      if (year == null || fdy == null || fdy <= year) return true;
    }
    return false;
  }

  function wlGetDeath(target, s){
    s = s || S;
    if (!s || !target) return null;
    var L = wlEnsure(s);
    if (!L) return null;
    var info = wlResolveTarget(target, s);
    if (!info) return null;
    if (L.deaths[info.id]) return L.deaths[info.id];
    if (info.altId && L.deaths[info.altId]) return L.deaths[info.altId];
    var nm = wlNormName(info.name);
    if (!info.fam && !info.ch && /^gen:/.test(info.id) && nm && L.deadNames[nm] && L.deaths[L.deadNames[nm]]) return L.deaths[L.deadNames[nm]];
    return null;
  }

  /* Push a single death record out to every game subsystem */
  function wlApplyDeathToSubsystems(rec, s){
    s = s || S;
    if (!s || !rec || !rec.id) return { boardPruned: 0 };
    var id = rec.id;
    var altId = /^f_/.test(rec.altId) ? '' : rec.altId || '';
    var nm = wlNormName(rec.name);
    var y = rec.year != null ? rec.year : wlCurYear(s);
    var boardPruned = 0;
    if (WL_GEN.test(id)) return { boardPruned: 0 }; // everybody who shows them asks actorStatus()

    // 1. S.killed + strip S.saved (cannot resurrect via story.js saved map)
    if (!s.killed || typeof s.killed !== 'object') s.killed = {};
    if (id.indexOf('f_') !== 0){
      if (s.killed[id] == null || s.killed[id] > y) s.killed[id] = y;
    }
    if (altId && altId.indexOf('f_') !== 0){
      if (s.killed[altId] == null || s.killed[altId] > y) s.killed[altId] = y;
    }
    if (s.saved && typeof s.saved === 'object'){
      delete s.saved[id];
      if (altId) delete s.saved[altId];
    }

    // 2. S.npc + S.passed (Relationships & Memorial)
    if (!s.npc || typeof s.npc !== 'object') s.npc = {};
    if (s.npc[id] || (typeof CHAR !== 'undefined' && CHAR && CHAR[id])){
      if (!s.npc[id]) s.npc[id] = { rel: 0, st: '', met: 0 };
      s.npc[id].dead = 1;
      s.npc[id].deadYear = y;
      s.npc[id].deadCause = rec.cause || 'Deceased';
      delete s.npc[id].crush;
      if (s.npc[id].mt){
        if (!s.passed || typeof s.passed !== 'object') s.passed = {};
        if (!s.passed[id]){
          s.passed[id] = {
            name: rec.name,
            how: s.npc[id].mt.how || 'known',
            y: y,
            cause: rec.cause || 'Deceased',
            killer: rec.killer || 'unknown'
          };
        }
      }
    }

    // 3. Family, Partner, Kids, Family Tree
    var famLists = [s.family, s.kids];
    for (var li = 0; li < famLists.length; li++){
      var arr = famLists[li];
      if (!Array.isArray(arr)) continue;
      for (var i = 0; i < arr.length; i++){
        var f = arr[i];
        if (!f) continue;
        // Parent and sibling slot IDs may be reused by an heir.
        if ((f.charId || f.growthId || f.id) === id){
          f.alive = false;
          if (f.deadYear == null) f.deadYear = y;
          if (!f.deadCause && rec.cause) f.deadCause = rec.cause;
          if (f.node && s.tree && s.tree[f.node]) s.tree[f.node].alive = false;
        }
      }
    }
    if (s.partner && (s.partner.id === id || s.partner.charId === id || (altId && (s.partner.id === altId || s.partner.charId === altId)))){
      s.partner.alive = false;
      if (s.partner.deadYear == null) s.partner.deadYear = y;
      if (s.partner.node && s.tree && s.tree[s.partner.node]) s.tree[s.partner.node].alive = false;
    }

    // 4. Team (sensei / teammates)
    if (s.team){
      if (s.team.sensei && (s.team.sensei.id === id || s.team.sensei.charId === id)) s.team.sensei.dead = 1;
      if (Array.isArray(s.team.mates)){
        s.team.mates.forEach(function(m){
          if (m && (m.id === id || m.charId === id)) m.dead = 1;
        });
      }
    }

    // 5. Captives (dead characters cannot remain living prisoners)
    if (Array.isArray(s.captives) && s.captives.length){
      s.captives = s.captives.filter(function(c){
        if (!c) return false;
        if (c.cid === id || c.id === id || c.id === ('c:' + id)) return false;
        return true;
      });
    }

    // 6. Bingo Book (S.bb.e)
    if (s.bb && typeof s.bb === 'object'){
      if (!s.bb.e || typeof s.bb.e !== 'object') s.bb.e = {};
      if (id.indexOf('char_') === 0){
        if (!s.bb.e['c:' + id] || s.bb.e['c:' + id].k !== 'kill'){
          s.bb.e['c:' + id] = { k: 'kill', y: y, by: rec.killer || 'unknown', cause: rec.cause || '' };
        }
      }
      // Also mark warfront key shinobi if matching cid
      if (s.wt && s.wt.fk && typeof s.wt.fk === 'object'){
        Object.keys(s.wt.fk).forEach(function(fkKey){
          (s.wt.fk[fkKey] || []).forEach(function(q){
            if (q && (q.cid === id || ('k:' + q.id) === id)){
              if (!q.dead) q.dead = y;
              if (!s.bb.e['k:' + q.id]) s.bb.e['k:' + q.id] = { k: 'kill', y: y, by: rec.killer || 'unknown' };
            }
          });
        });
      }
    }

    // 7. Rogue System (S.rogue.board & activeBounty)
    if (s.rogue && typeof s.rogue === 'object'){
      if (Array.isArray(s.rogue.board)){
        var before = s.rogue.board.length;
        s.rogue.board = s.rogue.board.filter(function(b){
          if (!b) return false;
          if (b.charId && (b.charId === id || b.charId === altId)) return false;
          if (!b.charId && nm && wlNormName(b.name) === nm) return false;
          return true;
        });
        boardPruned += (before - s.rogue.board.length);
      }
      if (s.rogue.activeBounty){
        var ab = s.rogue.activeBounty;
        if ((ab.charId && (ab.charId === id || ab.charId === altId)) || (!ab.charId && nm && wlNormName(ab.name) === nm)){
          s.rogue.activeBounty = null;
        }
      }
    }

    // 8. Deactivate any vendetta held by this now-dead character
    var L = wlEnsure(s);
    if (L && L.vendettas){
      if (L.vendettas[id]) L.vendettas[id].active = false;
      if (altId && L.vendettas[altId]) L.vendettas[altId].active = false;
    }

    // 9. Quests (graceful hook for v0.5.176+ Quest Engine when present)
    if (s.quests && typeof s.quests === 'object'){
      if (!s.quests.deadActors || typeof s.quests.deadActors !== 'object') s.quests.deadActors = {};
      s.quests.deadActors[id] = y;
    }

    return { boardPruned: boardPruned };
  }

  /* Propagate grief, standing drops, vendettas, and Hunter-Nin retaliation when someone is killed */
  function wlPropagateDeathReactions(rec, evt, s){
    s = s || S;
    var L = wlEnsure(s);
    if (!L || !rec) return;
    var y = rec.year != null ? rec.year : wlCurYear(s);
    var byPlayer = (rec.killer === 'player' || rec.killer === (s && s.name));
    var ch = (typeof CHAR !== 'undefined' && CHAR && CHAR[rec.id]) ? CHAR[rec.id] : null;
    var vil = rec.village || (ch && ch.village) || '';
    var clan = rec.clan || (ch && ch.clan) || '';
    var reacted = {};

    function addVendetta(survivorId, survivorName, relation, severity, line, relDrop){
      if (!survivorId || survivorId === rec.id || reacted[survivorId]) return;
      if (wlIsDead(survivorId, y, s)) return;
      if (s.canonId && survivorId === s.canonId) return;
      reacted[survivorId] = 1;

      if (byPlayer){
        // Apply relationship penalty
        if (s.npc && (s.npc[survivorId] || (typeof CHAR !== 'undefined' && CHAR && CHAR[survivorId]))){
          if (!s.npc[survivorId]) s.npc[survivorId] = { rel: 0, st: '', met: 0 };
          var n = s.npc[survivorId];
          n.rel = Math.max(-100, Math.min(100, (n.rel || 0) - Math.abs(relDrop || 35)));
          if (severity >= 2) n.st = 'enemy';
          else if (!n.st || n.st === 'friend') n.st = 'rival';
          if (typeof socSet === 'function') try { socSet(n, 'angry'); } catch(e){}
        }
        L.vendettas[survivorId] = {
          charId: survivorId,
          name: survivorName || (typeof CHAR !== 'undefined' && CHAR && CHAR[survivorId] ? CHAR[survivorId].name : survivorId),
          reason: 'Slain ' + rec.name,
          victimId: rec.id,
          victimName: rec.name,
          relation: relation || 'ally',
          severity: severity || 2,
          year: y,
          eventId: evt ? evt.id : '',
          active: true
        };
        wlPushReaction(L, survivorId, {
          eventId: evt ? evt.id : '',
          type: severity >= 2 ? 'vendetta' : 'hostility',
          line: line || ('You killed ' + rec.name + '. I will make you pay.'),
          relDelta: -Math.abs(relDrop || 35),
          year: y,
          victimId: rec.id
        });
      } else {
        wlPushReaction(L, survivorId, {
          eventId: evt ? evt.id : '',
          type: 'grief',
          line: line || ('Still mourning the loss of ' + rec.name + '.'),
          relDelta: 0,
          year: y,
          victimId: rec.id
        });
      }
    }

    // A. Canon direct relationships (outgoing + reverse)
    if (ch && Array.isArray(ch.rels)){
      ch.rels.forEach(function(r){
        if (!r || !r.t) return;
        var rt = String(r.type || '').toLowerCase();
        var isRival = /enemy|rival|nemesis|foe|hatred/.test(rt);
        var targetCh = typeof CHAR !== 'undefined' && CHAR && CHAR[r.t];
        if (!targetCh || wlIsDead(r.t, y, s)) return;
        if (isRival && byPlayer){
          wlPushReaction(L, r.t, {
            eventId: evt ? evt.id : '',
            type: 'respect',
            line: 'Heard you put down ' + rec.name + '. You have my attention.',
            relDelta: 10,
            year: y,
            victimId: rec.id
          });
          if (s.npc && s.npc[r.t]) s.npc[r.t].rel = Math.min(100, (s.npc[r.t].rel || 0) + 10);
          reacted[r.t] = 1;
          return;
        }
        var sev = /family|parent|sibling|child|spouse|lover|partner|brother|sister|father|mother|son|daughter/.test(rt) ? 3 : 2;
        addVendetta(r.t, targetCh.name, rt || 'ally', sev,
          byPlayer ? ('You murdered ' + rec.name + ' (' + (rt || 'close ally') + '). I swear vengeance.') : ('Grieving the death of ' + rec.name + '.'),
          sev === 3 ? 60 : 40);
      });
    }
    if (typeof D !== 'undefined' && D && Array.isArray(D.chars)){
      D.chars.forEach(function(other){
        if (!other || other.id === rec.id || reacted[other.id] || !Array.isArray(other.rels)) return;
        for (var i = 0; i < other.rels.length; i++){
          if (other.rels[i] && other.rels[i].t === rec.id){
            var rt = String(other.rels[i].type || '').toLowerCase();
            if (/enemy|rival|nemesis|foe/.test(rt)){
              if (byPlayer){
                wlPushReaction(L, other.id, {
                  eventId: evt ? evt.id : '',
                  type: 'respect',
                  line: 'So ' + rec.name + ' is finally gone by your hand.',
                  relDelta: 8,
                  year: y,
                  victimId: rec.id
                });
                reacted[other.id] = 1;
              }
              break;
            }
            var sev = /family|parent|sibling|child|spouse|lover|partner|brother|sister|father|mother/.test(rt) ? 3 : 2;
            addVendetta(other.id, other.name, rt || 'ally', sev,
              byPlayer ? ('You took ' + rec.name + ' from us. My blade remembers your name.') : ('Mourning ' + rec.name + '.'),
              sev === 3 ? 55 : 35);
            break;
          }
        }
      });
    }

    // B. Village Kage reaction & Faction hostility / Hunter-Nin retaliation
    if (byPlayer && vil && vil !== 'village_none' && vil !== 'none'){
      var fac = wlFaction(L, vil);
      if (fac){
        var weight = rec.tier === 'S' || rec.tier === 'K' ? 35 : rec.tier === 'A' ? 22 : 12;
        fac.hostility = Math.min(100, fac.hostility + weight);
        fac.hunterLevel = Math.min(5, fac.hunterLevel + (weight >= 22 ? 2 : 1));
        if (evt && evt.id && fac.grievances.indexOf(evt.id) < 0) fac.grievances.push(evt.id);
      }
      if (s.rel && typeof s.rel === 'object'){
        s.rel[vil] = Math.max(-100, (s.rel[vil] || 0) - 20);
      }
      if (s.world && s.world.rel && typeof s.world.rel === 'object'){
        s.world.rel[vil] = Math.max(-100, (s.world.rel[vil] || 0) - 15);
      }
      // Register Hunter-Nin pursuit if rogue system is present
      if (s.rogue && typeof s.rogue === 'object'){
        if (!Array.isArray(s.rogue.huntedBy)) s.rogue.huntedBy = [];
        if (s.rogue.huntedBy.indexOf(vil) < 0) s.rogue.huntedBy.push(vil);
      }
      // Living Kage of that village reacts
      try {
        if (typeof kageOf === 'function'){
          var kv = kageOf(vil, y);
          if (kv && kv.c && kv.c.id && kv.c.id !== rec.id && !wlIsDead(kv.c.id, y, s)){
            addVendetta(kv.c.id, kv.c.name, 'kage', 2,
              'As ' + (kv.title || 'Kage') + ', I have marked you for Hunter-Nin execution over the killing of ' + rec.name + '.',
              35);
          }
        }
      } catch(e){}
    }

    // C. Clan standing & met clan/family survivors
    if (byPlayer && clan && clan !== 'clanless'){
      if (s.rel && typeof s.rel === 'object'){
        s.rel[clan] = Math.max(-100, (s.rel[clan] || 0) - 25);
      }
      // Met NPCs of the same clan react with vendetta/grief
      if (s.npc && typeof s.npc === 'object'){
        Object.keys(s.npc).forEach(function(nid){
          if (reacted[nid] || nid === rec.id || wlIsDead(nid, y, s)) return;
          var nch = typeof CHAR !== 'undefined' && CHAR && CHAR[nid];
          if (nch && nch.clan === clan){
            addVendetta(nid, nch.name, 'clan', 2,
              'You spilled ' + rec.name + '\’s blood — our clan will not forget.',
              30);
          }
        });
      }
    }

    // D. Player's surviving family/partner grieve if a family member or spouse died
    if (rec.source === 'family' || (s.family && s.family.some(function(f){ return f && (f.id === rec.id || f.charId === rec.id); }))){
      (s.family || []).forEach(function(f){
        if (f && f.alive && f.id !== rec.id){
          wlPushReaction(L, f.id, {
            eventId: evt ? evt.id : '',
            type: 'grief',
            line: 'Grieving the passing of ' + rec.name + '.',
            relDelta: 0,
            year: y,
            victimId: rec.id
          });
          if (typeof socSet === 'function') try { socSet(f, 'sad'); } catch(e){}
        }
      });
    }
  }

  /* Propagate world reactions for non-death major events (defection, war_massacre, territory_claim, amnesty) */
  function wlPropagateEventReactions(evt, s){
    s = s || S;
    var L = wlEnsure(s);
    if (!L || !evt) return;
    var y = evt.year != null ? evt.year : wlCurYear(s);

    if (evt.type === 'defection'){
      var dv = evt.village;
      if (dv && dv !== 'village_none'){
        var df = wlFaction(L, dv);
        if (df){
          df.hostility = Math.min(100, df.hostility + 30);
          df.hunterLevel = Math.min(5, Math.max(df.hunterLevel, 2));
          if (df.grievances.indexOf(evt.id) < 0) df.grievances.push(evt.id);
        }
        if (s.rel && typeof s.rel === 'object') s.rel[dv] = Math.max(-100, (s.rel[dv] || 0) - 35);
        // Met NPCs from origin village + Kage react to defection
        try {
          if (typeof kageOf === 'function'){
            var dk = kageOf(dv, y);
            if (dk && dk.c && !wlIsDead(dk.c.id, y, s)){
              wlPushReaction(L, dk.c.id, {
                eventId: evt.id,
                type: 'betrayal',
                line: 'You deserted ' + (typeof vname === 'function' ? vname(dv) : dv) + '. Hunter-Nin have your name.',
                relDelta: -40,
                year: y
              });
              if (s.npc){
                if (!s.npc[dk.c.id]) s.npc[dk.c.id] = { rel: 0, st: '', met: 0 };
                s.npc[dk.c.id].rel = Math.max(-100, (s.npc[dk.c.id].rel || 0) - 40);
                s.npc[dk.c.id].st = 'enemy';
              }
            }
          }
        } catch(e){}
        if (s.npc){
          Object.keys(s.npc).forEach(function(nid){
            if (wlIsDead(nid, y, s)) return;
            var nch = typeof CHAR !== 'undefined' && CHAR && CHAR[nid];
            if (nch && nch.village === dv && s.npc[nid].mt){
              s.npc[nid].rel = Math.max(-100, (s.npc[nid].rel || 0) - 18);
              wlPushReaction(L, nid, {
                eventId: evt.id,
                type: 'betrayal',
                line: 'I still cannot believe you slashed your headband and abandoned the village.',
                relDelta: -18,
                year: y
              });
            }
          });
        }
      }
    } else if (evt.type === 'war_massacre'){
      var vils = Array.isArray(evt.villages) && evt.villages.length ? evt.villages : (evt.village ? [evt.village] : []);
      vils.forEach(function(v){
        if (!v || v === 'village_none') return;
        var mf = wlFaction(L, v);
        if (mf){
          mf.hostility = Math.min(100, mf.hostility + 45);
          mf.hunterLevel = Math.min(5, mf.hunterLevel + 2);
          if (mf.grievances.indexOf(evt.id) < 0) mf.grievances.push(evt.id);
        }
        if (s.rel && typeof s.rel === 'object') s.rel[v] = Math.max(-100, (s.rel[v] || 0) - 35);
        if (s.world && s.world.rel && typeof s.world.rel === 'object') s.world.rel[v] = Math.max(-100, (s.world.rel[v] || 0) - 25);
        if (s.rogue && Array.isArray(s.rogue.huntedBy) && s.rogue.huntedBy.indexOf(v) < 0) s.rogue.huntedBy.push(v);
        try {
          if (typeof kageOf === 'function'){
            var mk = kageOf(v, y);
            if (mk && mk.c && !wlIsDead(mk.c.id, y, s)){
              L.vendettas[mk.c.id] = {
                charId: mk.c.id,
                name: mk.c.name,
                reason: 'Warfront Massacre against ' + (typeof vname === 'function' ? vname(v) : v),
                victimId: '',
                victimName: (typeof vname === 'function' ? vname(v) : v) + ' forces',
                relation: 'kage',
                severity: 3,
                year: y,
                eventId: evt.id,
                active: true
              };
              wlPushReaction(L, mk.c.id, {
                eventId: evt.id,
                type: 'vendetta',
                line: 'You butchered our shinobi on the warfront. Every ANBU kill-squad answers to your bounty now.',
                relDelta: -50,
                year: y
              });
              if (s.npc){
                if (!s.npc[mk.c.id]) s.npc[mk.c.id] = { rel: 0, st: '', met: 0 };
                s.npc[mk.c.id].rel = Math.max(-100, (s.npc[mk.c.id].rel || 0) - 50);
                s.npc[mk.c.id].st = 'enemy';
              }
            }
          }
        } catch(e){}
      });
    } else if (evt.type === 'territory_claim'){
      var tv = evt.village || (evt.meta && evt.meta.prevOwner);
      if (tv && tv !== 'none' && tv !== 'village_none'){
        var tf = wlFaction(L, tv);
        if (tf){
          tf.hostility = Math.min(100, tf.hostility + 25);
          tf.hunterLevel = Math.min(5, tf.hunterLevel + 1);
          if (evt.region && tf.territoriesLost.indexOf(evt.region) < 0) tf.territoriesLost.push(evt.region);
          if (tf.grievances.indexOf(evt.id) < 0) tf.grievances.push(evt.id);
        }
        if (s.rel && typeof s.rel === 'object') s.rel[tv] = Math.max(-100, (s.rel[tv] || 0) - 20);
        try {
          if (typeof kageOf === 'function'){
            var tk = kageOf(tv, y);
            if (tk && tk.c && !wlIsDead(tk.c.id, y, s)){
              wlPushReaction(L, tk.c.id, {
                eventId: evt.id,
                type: 'hostility',
                line: 'You seized ' + ((evt.meta && evt.meta.regionName) || evt.region || 'our territory') + ' under rogue rule. We will reclaim it.',
                relDelta: -25,
                year: y
              });
            }
          }
        } catch(e){}
      }
    } else if (evt.type === 'amnesty'){
      var av = evt.village;
      if (av && av !== 'village_none'){
        var af = wlFaction(L, av);
        if (af){
          af.hostility = Math.max(0, af.hostility - 40);
          af.hunterLevel = 0;
        }
      }
    }
  }

  function wlRecordEvent(evt, opts){
    opts = opts || {};
    var s = opts.state || S;
    var L = wlEnsure(s);
    if (!L || !evt || typeof evt !== 'object') return null;

    if (evt.dedupKey){
      var existing = L.events.filter(function(x){ return x.dedupKey === evt.dedupKey; })[0];
      if (existing) return existing;
    }

    var y = evt.year != null ? evt.year : wlCurYear(s);
    var vils = Array.isArray(evt.villages) ? evt.villages.filter(Boolean) : [];
    if (evt.village && vils.indexOf(evt.village) < 0) vils.unshift(evt.village);

    L.seq = (Number(L.seq) || 0) + 1;
    var rec = {
      id: 'ev_' + L.seq,
      seq: L.seq,
      type: String(evt.type || 'world'),
      year: y,
      age: evt.age != null ? evt.age : (s && s.age != null ? s.age : 0),
      actor: evt.actor || 'player',
      target: evt.target || '',
      targetName: evt.targetName || '',
      village: evt.village || (vils[0] || ''),
      villages: vils,
      clan: evt.clan || '',
      region: evt.region || '',
      summary: String(evt.summary || ''),
      meta: evt.meta && typeof evt.meta === 'object' ? Object.assign({}, evt.meta) : {}
    };
    if (evt.dedupKey) rec.dedupKey = evt.dedupKey;

    L.events.push(rec);
    if (L.events.length > WL_MAX_EVENTS){
      L.events.splice(0, L.events.length - WL_MAX_EVENTS);
    }

    if (!opts.silent){
      try { wlPropagateEventReactions(rec, s); } catch(e){ if (window.SL_DEBUG) throw e; }
    }
    return rec;
  }

  function wlRecordDeath(target, meta){
    meta = meta || {};
    var s = meta.state || S;
    var L = wlEnsure(s);
    if (!L || !target) return null;

    var info = wlResolveTarget(target, s);
    if (!info || !info.id) return null;
    var id = info.id;
    var altId = info.altId || '';
    var y = meta.year != null ? meta.year : wlCurYear(s);
    var name = meta.name || info.name || id;
    var ch = info.ch;
    var vil = meta.village || (ch && ch.village) || (info.fam && info.fam.village) || '';
    var clan = meta.clan || (ch && ch.clan) || (info.fam && info.fam.clan) || '';

    var existing = L.deaths[id] || (altId && L.deaths[altId]);
    if (existing){
      // Idempotent merge: fill any missing metadata, re-enforce subsystems, do NOT double-fire penalties
      if (!existing.cause && meta.cause) existing.cause = meta.cause;
      if (!existing.source && meta.source) existing.source = meta.source;
      if (!existing.village && vil) existing.village = vil;
      if (!existing.clan && clan) existing.clan = clan;
      if (altId && !L.deaths[altId]) L.deaths[altId] = existing;
      if (name && !WL_NONAME.test(id)) L.deadNames[wlNormName(name)] = existing.id;
      wlApplyDeathToSubsystems(existing, s);
      return existing;
    }

    var rec = {
      id: id,
      altId: altId,
      name: name,
      year: y,
      age: meta.age != null ? meta.age : (s && s.age != null ? s.age : 0),
      cause: meta.cause || 'Slain',
      source: meta.source || 'combat',
      killer: meta.killer || 'player',
      killerName: meta.killerName || (meta.killer === 'player' || !meta.killer ? (s && s.name || 'Player') : String(meta.killer)),
      village: vil,
      clan: clan,
      region: meta.region || '',
      tier: meta.tier || (ch && ch.tier) || '',
      witnesses: Array.isArray(meta.witnesses) ? meta.witnesses.slice() : [],
      tags: Array.isArray(meta.tags) ? meta.tags.slice() : []
    };

    L.deaths[id] = rec;
    if (altId) L.deaths[altId] = rec;
    if (name && !WL_NONAME.test(id)) L.deadNames[wlNormName(name)] = id;

    wlApplyDeathToSubsystems(rec, s);

    var evt = wlRecordEvent({
      type: 'death',
      year: y,
      age: rec.age,
      actor: rec.killer,
      target: id,
      targetName: name,
      village: vil,
      clan: clan,
      region: rec.region,
      summary: name + ' died (' + rec.cause + ')',
      meta: {
        source: rec.source,
        cause: rec.cause,
        killer: rec.killer,
        tier: rec.tier
      }
    }, { state: s, silent: true });

    if (!meta.silent){
      try { wlPropagateDeathReactions(rec, evt, s); } catch(e){ if (window.SL_DEBUG) throw e; }
    }
    return rec;
  }

  function wlEventsFor(filter, s){
    s = s || S;
    var L = wlEnsure(s);
    if (!L) return [];
    if (!filter || typeof filter !== 'object') return L.events.slice();

    var types = filter.type ? (Array.isArray(filter.type) ? filter.type : [filter.type]) : null;
    var targetNorm = filter.target ? wlNormName(filter.target) : '';
    var charId = filter.charId || '';

    var out = L.events.filter(function(ev){
      if (!ev) return false;
      if (types && types.indexOf(ev.type) < 0) return false;
      if (filter.actor && ev.actor !== filter.actor) return false;
      if (filter.target){
        if (ev.target !== filter.target && wlNormName(ev.targetName) !== targetNorm) return false;
      }
      if (charId){
        var hit = (ev.actor === charId || ev.target === charId || (ev.meta && ev.meta.charId === charId));
        if (!hit && ev.meta && Array.isArray(ev.meta.victims) && ev.meta.victims.indexOf(charId) >= 0) hit = true;
        if (!hit) return false;
      }
      if (filter.village){
        var vMatch = (ev.village === filter.village) || (Array.isArray(ev.villages) && ev.villages.indexOf(filter.village) >= 0);
        if (!vMatch) return false;
      }
      if (filter.clan && ev.clan !== filter.clan) return false;
      if (filter.region && ev.region !== filter.region) return false;
      if (filter.sinceYear != null && ev.year < filter.sinceYear) return false;
      if (filter.untilYear != null && ev.year > filter.untilYear) return false;
      return true;
    });

    if (filter.limit != null && filter.limit > 0 && out.length > filter.limit){
      return out.slice(out.length - filter.limit);
    }
    return out;
  }

  /* Full bidirectional reconciliation between S.ledger and every Shindai subsystem */
  function wlSyncAllSystems(s){
    s = s || S;
    var L = wlEnsure(s);
    if (!L) return { deathsSynced: 0, eventsCount: 0, vendettasActive: 0, boardPruned: 0 };

    // 1. Backfill legacy S.killed -> S.ledger.deaths
    if (s.killed && typeof s.killed === 'object'){
      Object.keys(s.killed).forEach(function(kid){
        var ky = s.killed[kid];
        if (ky == null || L.deaths[kid]) return;
        wlRecordDeath(kid, {
          year: Number.isFinite(Number(ky)) ? Number(ky) : wlCurYear(s),
          cause: 'Slain (legacy save)',
          source: 'legacy',
          killer: 'player',
          silent: true,
          state: s
        });
      });
    }

    // 2. Backfill dead S.family / S.kids / S.partner -> S.ledger.deaths
    var famGroups = [s.family, s.kids];
    famGroups.forEach(function(arr){
      if (!Array.isArray(arr)) return;
      arr.forEach(function(f){
        if (f && f.alive === false){
          var fid = f.charId || f.growthId || f.id;
          if (fid && !L.deaths[fid]){
            wlRecordDeath(f, {
              year: f.deadYear != null ? f.deadYear : wlCurYear(s),
              cause: f.deadCause || 'Deceased',
              source: 'family',
              killer: 'natural',
              silent: true,
              state: s
            });
          }
        }
      });
    });
    if (s.partner && s.partner.alive === false){
      var pid = s.partner.charId || s.partner.id || ('gen:' + wlSlug(s.partner.name));
      if (pid && !L.deaths[pid]){
        wlRecordDeath(s.partner, {
          year: s.partner.deadYear != null ? s.partner.deadYear : wlCurYear(s),
          cause: s.partner.deadCause || 'Deceased',
          source: 'family',
          killer: 'natural',
          silent: true,
          state: s
        });
      }
    }

    // 3. Backfill S.npc[id].dead -> S.ledger.deaths
    if (s.npc && typeof s.npc === 'object'){
      Object.keys(s.npc).forEach(function(nid){
        if (s.npc[nid] && s.npc[nid].dead && !L.deaths[nid]){
          wlRecordDeath(nid, {
            year: s.npc[nid].deadYear != null ? s.npc[nid].deadYear : wlCurYear(s),
            cause: s.npc[nid].deadCause || 'Deceased',
            source: 'legacy',
            killer: 'unknown',
            silent: true,
            state: s
          });
        }
      });
    }

    // 4. Backfill S.bb.e kills -> S.ledger.deaths
    if (s.bb && s.bb.e && typeof s.bb.e === 'object'){
      Object.keys(s.bb.e).forEach(function(bk){
        var be = s.bb.e[bk];
        if (be && be.k === 'kill' && bk.indexOf('c:') === 0){
          var cid = bk.slice(2);
          if (cid && !L.deaths[cid]){
            wlRecordDeath(cid, {
              year: be.y != null ? be.y : wlCurYear(s),
              cause: 'Eliminated (Bingo Book)',
              source: 'bingo',
              killer: be.by || 'player',
              silent: true,
              state: s
            });
          }
        }
      });
    }

    // 5. Backfill Rogue defection & claimed territories into S.ledger.events if missing
    if (s.rogue && typeof s.rogue === 'object'){
      if (s.rogue.active && !wlEventsFor({ type: 'defection' }, s).length){
        wlRecordEvent({
          type: 'defection',
          year: s.rogue.sinceYear || wlCurYear(s),
          actor: 'player',
          village: s.rogue.originVillage || '',
          summary: 'Defected from ' + (typeof vname === 'function' && s.rogue.originVillage ? vname(s.rogue.originVillage) : (s.rogue.originVillage || 'village')),
          dedupKey: 'backfill_defection_' + (s.rogue.sinceYear || 0),
          meta: { forced: !!s.rogue.forced, backfilled: true }
        }, { state: s, silent: true });
      }
      if (s.rogue.territories && typeof s.rogue.territories === 'object'){
        Object.keys(s.rogue.territories).forEach(function(rid){
          var t = s.rogue.territories[rid];
          if (!t) return;
          if (!wlEventsFor({ type: 'territory_claim', region: rid }, s).length){
            wlRecordEvent({
              type: 'territory_claim',
              year: t.claimedYear || wlCurYear(s),
              actor: 'player',
              village: t.prevOwner && t.prevOwner !== 'none' ? t.prevOwner : '',
              region: rid,
              summary: 'Claimed ' + (t.name || rid) + ' under rogue protection',
              dedupKey: 'backfill_terr_' + rid,
              meta: { regionName: t.name || rid, prevOwner: t.prevOwner || 'none', backfilled: true }
            }, { state: s, silent: true });
          }
        });
      }
    }

    // 6. Enforce every death in S.ledger.deaths across all subsystems
    var seenDeathIds = {};
    var deathsSynced = 0;
    var boardPruned = 0;
    Object.keys(L.deaths).forEach(function(did){
      var rec = L.deaths[did];
      if (!rec || seenDeathIds[rec.id] || rec.year > wlCurYear(s)) return;
      seenDeathIds[rec.id] = 1;
      if (rec.name && !WL_NONAME.test(rec.id)) L.deadNames[wlNormName(rec.name)] = rec.id;
      var res = wlApplyDeathToSubsystems(rec, s);
      boardPruned += res.boardPruned || 0;
      deathsSynced++;
    });

    // 7. Reconcile active vendettas & Hunter-Nin factions
    var vendettasActive = 0;
    Object.keys(L.vendettas).forEach(function(vid){
      var v = L.vendettas[vid];
      if (!v) return;
      if (wlIsDead(vid, null, s)) v.active = false;
      if (v.active) vendettasActive++;
    });
    if (s.rogue && s.rogue.active){
      if (!Array.isArray(s.rogue.huntedBy)) s.rogue.huntedBy = [];
      Object.keys(L.factions).forEach(function(fv){
        var fac = L.factions[fv];
        if (!fac || fac.hunterLevel < 2) return;
        var hasPact = s.rogue.pacts && s.rogue.pacts[fv] && s.rogue.pacts[fv].expiresYear >= wlCurYear(s);
        if (!hasPact && s.rogue.huntedBy.indexOf(fv) < 0) s.rogue.huntedBy.push(fv);
      });
    }

    return {
      deathsSynced: deathsSynced,
      eventsCount: L.events.length,
      vendettasActive: vendettasActive,
      boardPruned: boardPruned
    };
  }

  function wlGetVendettas(activeOnly, s){
    s = s || S;
    var L = wlEnsure(s);
    if (!L) return [];
    var onlyActive = activeOnly !== false;
    return Object.keys(L.vendettas).map(function(k){ return L.vendettas[k]; }).filter(function(v){
      if (!v) return false;
      if (onlyActive && (!v.active || wlIsDead(v.charId, null, s))) return false;
      return true;
    });
  }

  function wlGetReactionsFor(charId, s){
    s = s || S;
    var L = wlEnsure(s);
    if (!L || !charId) return [];
    return Array.isArray(L.reactions[charId]) ? L.reactions[charId].slice() : [];
  }

  function wlGetFactionState(villageId, s){
    s = s || S;
    var L = wlEnsure(s);
    if (!L || !villageId) return null;
    return L.factions[villageId] ? Object.assign({}, L.factions[villageId]) : { hostility: 0, hunterLevel: 0, grievances: [], territoriesLost: [] };
  }

  function wlExportLedger(s){
    s = s || S;
    var L = wlEnsure(s);
    return L ? JSON.parse(JSON.stringify(L)) : null;
  }

  function wlImportLedger(data, s){
    s = s || S;
    if (!s || !data || typeof data !== 'object') return false;
    s.ledger = JSON.parse(JSON.stringify(data));
    wlEnsure(s);
    wlSyncAllSystems(s);
    return true;
  }

  /* ---------- World Engine (v0.5.186): one answer for "who is this person, and where do we stand?" ----------
     L.flags     world facts quests can read with {flag:'world.x'}
     L.status    {actorId:{st:'captive'|'missing'|'injured',until,why,lost}}; lost = believed dead; an expired entry no longer applies
     L.promises  {key:{to,text,year,state:'open'|'kept'|'broken'}}
     S.npc[id].bf  relationship facets beside the existing rel (friendship); S.npc[id].mem  shared memories
     L.folk[id]  {rel,bf,mem} the same record for people without a canon id (the world's own cast, ANBU agents, rivals);
     a non-canon team member keeps his friendship in S.team.bonds, where the team screens and quests read it */
  var WL_FACETS = ['trust', 'respect', 'loyalty', 'fear', 'rivalry', 'resentment'];
  var WL_AWAY = { captive: 'Held captive', missing: 'Missing', injured: 'Recovering from injuries' };

  function wlSetFlag(key, val, s){
    var L = wlEnsure(s || S);
    if (!L || !key) return false;
    L.flags[key] = val === undefined ? true : val;
    return true;
  }

  function wlSetStatus(id, st, opts, s){
    s = s || S; opts = opts || {};
    var L = wlEnsure(s);
    if (!L || !id) return false;
    if (!st || st === 'available'){ delete L.status[id]; return true; }
    if (!WL_AWAY[st] || wlIsDead(id, null, s)) return false;
    if(st==='injured'&&!['available','injured'].includes(wlActorStatus(id,s).state))return false;
    L.status[id] = { st: st, until: opts.until != null ? opts.until : null, why: opts.why || '', year: wlCurYear(s) };
    if (opts.lost) L.status[id].lost = 1;
    if(st==='injured'&&window.Scars)Scars.record(id,s,L.status[id]);
    return true;
  }

  /* believed dead: to everybody the person is gone, but the world still counts them as missing until the recorded year */
  function wlLost(id, y, s){
    var r = s && s.ledger && s.ledger.status && s.ledger.status[id];
    return r && r.lost && (r.year == null || r.year <= y) && (r.until == null || r.until >= y) ? r : null;
  }

  function wlActorStatus(id, s, year){
    s = s || S;
    var y = year != null ? year : wlCurYear(s), n = s && s.npc && s.npc[id], L = s && s.ledger;
    var life = typeof TL !== 'undefined' && TL ? TL[id] : null, canon = !!life;
    if (!life && s === S && window.NPCSIM && NPCSIM.who){ var gp = NPCSIM.who(id); if (gp) life = [gp.born, gp.dies]; }
    var out = { id: id, exists: !!life, age: life ? y - life[0] : null, state: 'available', reason: '' };
    function is(st, reason){ out.state = st; out.reason = reason; }
    if (life && y < life[0]) is('unborn', 'Not born yet');
    else if (!wlIsDead(id, y, s) && wlLost(id, y, s)) is('missing', wlLost(id, y, s).why || WL_AWAY.missing);
    else if (wlIsDead(id, y, s) || (canon && typeof canonAlive === 'function' && s === S && !canonAlive(id, y)) || (life && !canon && y > life[1])) is('dead', 'Deceased');
    else {
      var rec = L && L.status && L.status[id];
      if (rec && rec.until != null && rec.until < y) rec = null;
      if ((s.captives || []).some(function(p){ return p && !p.gone && (p.id === id || p.cid === id); }) || (n && n.captive)) is('captive', WL_AWAY.captive);
      else if (n && n.missing) is('missing', WL_AWAY.missing);
      else if (rec) is(rec.st, rec.why || WL_AWAY[rec.st]);
    }
    out.available = out.state === 'available';
    return out;
  }

  /* The one place where feelings live. make: create the record when it is missing. */
  function wlBond(id, s, make){
    var L, n = null, team = s && s.team, bonds = null, mate = null;
    if (!s || !id) return null;
    if (typeof CHAR !== 'undefined' && CHAR && CHAR[id]){
      s.npc = s.npc || {};
      n = s.npc[id] || (make ? (s.npc[id] = { rel: 0, st: '', met: 0 }) : null);
    } else {
      L = make ? wlEnsure(s) : s.ledger;
      if (L && make && (!L.folk || typeof L.folk !== 'object' || Array.isArray(L.folk))) L.folk = {};
      n = L && L.folk ? (L.folk[id] || (make ? (L.folk[id] = {}) : null)) : null;
      if (team) mate = [team.sensei].concat(team.mates || []).filter(function(m){ return m && m.id === id; })[0] || null;
      if (mate){
        if (!team.bonds && make) team.bonds = {};
        bonds = team.bonds || {};
      }
    }
    return {
      rec: n,
      get: function(){ return Number(bonds ? (bonds[id] != null ? bonds[id] : mate.rel) : n && n.rel) || 0; },
      set: function(v){ if (bonds) bonds[id] = Math.max(0, v); else if (n) n.rel = v; }
    };
  }

  /* everybody who is captive, missing or injured this year */
  function wlAway(s){
    s = s || S;
    var L = s && s.ledger, y = wlCurYear(s), o = {};
    if (L && L.status) Object.keys(L.status).forEach(function(k){ var r = L.status[k]; if (r && (r.until == null || r.until >= y)) o[k] = 1; });
    ((s && s.captives) || []).forEach(function(p){ if (p && !p.gone) o[p.cid || p.id] = 1; });
    Object.keys((s && s.npc) || {}).forEach(function(k){ if (s.npc[k] && (s.npc[k].missing || s.npc[k].captive)) o[k] = 1; });
    return Object.keys(o);
  }

  function wlRelation(id, s){
    s = s || S;
    var b = wlBond(id, s), n = (b && b.rec) || {}, out = { friendship: b ? b.get() : 0 };
    WL_FACETS.forEach(function(k){ out[k] = Number(n.bf && n.bf[k]) || 0; });
    return out;
  }

  function wlMemories(id, s){
    var b = wlBond(id, s || S);
    return b && b.rec && Array.isArray(b.rec.mem) ? b.rec.mem.slice() : [];
  }

  /* sealed memories: this person no longer knows what you two went through */
  function wlForget(id, s){
    var b = wlBond(id, s || S);
    if (!b || !b.rec) return false;
    delete b.rec.bf; delete b.rec.mem; b.set(0);
    return true;
  }

  /* set one facet to an exact value (0-100) */
  function wlSetFacet(id, k, v, s){
    s = s || S;
    if (WL_FACETS.indexOf(k) < 0) return false;
    var b = wlBond(id, s, true);
    if (!b || !b.rec) return false;
    b.rec.bf = b.rec.bf || {};
    b.rec.bf[k] = Math.max(0, Math.min(100, Math.round((Number(v) || 0) * 10) / 10));
    return true;
  }

  /* d: {friendship, trust, respect, ...}; memory: a sentence both of you remember */
  function wlRelate(id, d, memory, s){
    s = s || S;
    if (!s || !id || wlIsDead(id, null, s)) return null;
    var b = wlBond(id, s, true), n = b && b.rec;
    if (!n) return null;
    if (d && d.friendship) b.set(Math.max(-100, Math.min(100, b.get() + d.friendship)));
    WL_FACETS.forEach(function(k){ if (d && d[k]){ n.bf = n.bf || {}; n.bf[k] = Math.max(0, Math.min(100, (Number(n.bf[k]) || 0) + d[k])); } });
    if (memory){
      n.mem = Array.isArray(n.mem) ? n.mem : [];
      n.mem.push({ y: wlCurYear(s), t: memory });
      if (n.mem.length > 12) n.mem.shift();
    }
    return wlRelation(id, s);
  }

  function wlPromise(key, to, text, s){
    s = s || S;
    var L = wlEnsure(s);
    if (!L || !key || L.promises[key]) return false;
    L.promises[key] = { to: to, text: text, year: wlCurYear(s), state: 'open' };
    return true;
  }

  function wlSettlePromise(key, kept, s){
    s = s || S;
    var L = wlEnsure(s), p = L && L.promises[key];
    if (!p || p.state !== 'open') return false;
    p.state = kept ? 'kept' : 'broken';
    p.settled = wlCurYear(s);
    wlRelate(p.to, kept ? { friendship: 12, trust: 20 } : { friendship: -8, trust: -15, resentment: 12 }, (kept ? 'You kept your word: ' : 'You broke your word: ') + p.text, s);
    return true;
  }

  /* fixTimeline clears people you have not met. What the world made them feel about you stays. */
  if (typeof fixTimeline === 'function'){
    var _wlFixTimeline = fixTimeline;
    fixTimeline = function(s){
      var keep = {}, o = s && s.npc;
      if (o) Object.keys(o).forEach(function(id){ var n = o[id]; if (n && (n.bf || n.mem) && !n.mt && !n.dead && typeof CHAR !== 'undefined' && CHAR[id]) keep[id] = n; });
      var r = _wlFixTimeline.apply(this, arguments);
      if (s && s.npc) Object.keys(keep).forEach(function(id){ if (!s.npc[id] && !wlIsDead(id, wlCurYear(s), s)) s.npc[id] = keep[id]; });
      return r;
    };
  }

  /* Enforce Shared World Ledger on canonAlive & charMeetable even after story.js wraps canonAlive */
  if (typeof canonAlive === 'function'){
    var _wlCanonAlive = canonAlive;
    canonAlive = function(id, y){
      var yr = y == null ? wlCurYear(S) : y;
      if (wlIsDead(id, yr, S) || wlLost(id && id.id ? id.id : id, yr, S)) return false;
      return _wlCanonAlive(id, y);
    };
  }
  if (typeof charMeetable === 'function'){
    var _wlCharMeetable = charMeetable;
    charMeetable = function(c, y){
      var yr = y == null ? wlCurYear(S) : y;
      var cid = c && c.id ? c.id : c;
      if (wlIsDead(cid, yr, S) || wlLost(cid, yr, S)) return false;
      return _wlCharMeetable(c, y);
    };
  }

  var WL_API = {
    ensure: wlEnsure,
    resolveTarget: wlResolveTarget,
    recordDeath: wlRecordDeath,
    isDead: wlIsDead,
    getDeath: wlGetDeath,
    recordEvent: wlRecordEvent,
    eventsFor: wlEventsFor,
    syncAllSystems: wlSyncAllSystems,
    getVendettas: wlGetVendettas,
    getReactionsFor: wlGetReactionsFor,
    getFactionState: wlGetFactionState,
    exportLedger: wlExportLedger,
    importLedger: wlImportLedger,
    setFlag: wlSetFlag,
    setStatus: wlSetStatus,
    actorStatus: wlActorStatus,
    relation: wlRelation,
    relate: wlRelate,
    memories: wlMemories,
    away: wlAway,
    setFacet: wlSetFacet,
    forget: wlForget,
    promise: wlPromise,
    settlePromise: wlSettlePromise
  };

  window.WLEDGER = WL_API;
  if (window.ShinobiLife) window.ShinobiLife.ledger = WL_API;
})();
