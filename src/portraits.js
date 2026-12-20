/* ---------- Canon Character Portraits (v0.5.174) ----------
   Maps canon character IDs, portrait slugs, and normalized full canon names to
   portraits/<slug>.webp with era/year-aware variant selection.
   Exposed via window.ShinobiLife.portraitFor(charOrId, year) for Relationships & Quests. */
(function(){
  var P_SINGLE = {
    char_a_yotsuki: 'a-fourth',
    char_anko_mitarashi: 'anko',
    char_ashina_uzumaki: 'ashina',
    char_asuma_sarutobi: 'asuma',
    char_butsuma_senju: 'butsuma',
    char_byakuren_mizukage: 'byakuren',
    char_chiyo: 'chiyo',
    char_dan_kato: 'dan-kato',
    char_deidara: 'deidara',
    char_ebizo: 'ebizo',
    char_first_raikage: 'first-raikage',
    char_fugaku_uchiha: 'fugaku',
    char_gaara_kazekage: 'gaara',
    char_gengetsu_hozuki: 'gengetsu',
    char_haku_yuki: 'haku',
    char_hanzo_ame: 'hanzo',
    char_hiashi_hyuga: 'hiashi',
    char_hikaku_uchiha: 'hikaku',
    char_hinata_hyuga: 'hinata',
    char_homura_mitokado: 'homura',
    char_ibiki_morino: 'ibiki',
    char_iruka_umino: 'iruka',
    char_ishikawa_tsuchikage: 'ishikawa',
    char_izumi_uchiha: 'izumi',
    char_izuna_uchiha: 'izuna',
    char_kabuto_yakushi: 'kabuto',
    char_kagami_uchiha: 'kagami',
    char_kakuzu: 'kakuzu',
    char_killer_b: 'killer-b',
    char_kimimaro_kaguya: 'kimimaro',
    char_kinkaku: 'kinkaku',
    char_kisame_hoshigaki: 'kisame',
    char_koharu_utatane: 'koharu',
    char_konan: 'konan',
    char_kurenai_yuhi: 'kurenai',
    char_kushina_uzumaki: 'kushina',
    char_mei_terumi: 'mei',
    char_might_guy: 'might-guy',
    char_mikoto_uchiha: 'mikoto',
    char_minato_namikaze: 'minato',
    char_mito_uzumaki: 'mito',
    char_mu_tsuchikage: 'mu',
    char_nagato_uzumaki: 'nagato',
    char_naka_uchiha: 'naka',
    char_naori_uchiha: 'naori',
    char_nawaki_senju: 'nawaki',
    char_neji_hyuga: 'neji',
    char_onoki_tsuchikage: 'onoki',
    char_pakura: 'pakura',
    char_rasa_kazekage: 'rasa',
    char_reto_kazekage: 'reto',
    char_rin_nohara: 'rin',
    char_rock_lee: 'rock-lee',
    char_sakumo_hatake: 'sakumo',
    char_sakura_haruno: 'sakura',
    char_sasori: 'sasori',
    char_second_raikage: 'second-raikage',
    char_shamon_kazekage: 'shamon',
    char_shikaku_nara: 'shikaku',
    char_shikamaru_nara: 'shikamaru',
    char_tajima_uchiha: 'tajima',
    char_temari_kazekage: 'temari',
    char_third_kazekage: 'third-kazekage',
    char_third_raikage: 'third-raikage',
    char_torifu_akimichi: 'torifu',
    char_yagura_karatachi: 'yagura',
    char_yahiko: 'yahiko',
    char_yamato: 'yamato',
    char_zabuza_momochi: 'zabuza'
  };

  /* Era/year-aware variants (year is KY, where Year 0 = Founding of Konoha).
     Each entry is an ordered array of [maxYearExclusive, slug], with final [Infinity, slug]. */
  var P_ERA = {
    char_hashirama_senju: [[0, 'hashirama-ws'], [Infinity, 'hashirama-kage']],
    char_tobirama_senju: [[0, 'tobirama-ws'], [Infinity, 'tobirama-kage']],
    char_madara_uchiha: [[0, 'madara-ws'], [Infinity, 'madara-valley']],
    char_hiruzen_sarutobi: [[32, 'hiruzen-young'], [60, 'hiruzen-prime'], [Infinity, 'hiruzen-kage']],
    char_danzo_shimura: [[35, 'danzo-young'], [Infinity, 'danzo-root']],
    char_jiraiya: [[65, 'jiraiya-war'], [Infinity, 'jiraiya-sage']],
    char_tsunade_senju: [[74, 'tsunade-war'], [Infinity, 'tsunade-kage']],
    char_orochimaru: [[60, 'orochimaru-konoha'], [Infinity, 'orochimaru-rogue']],
    char_kakashi_hatake: [[61, 'kakashi-kid'], [71, 'kakashi-anbu'], [Infinity, 'kakashi-jonin']],
    char_obito_uchiha: [[61, 'obito-genin'], [Infinity, 'obito-masked']],
    char_shisui_uchiha: [[65, 'shisui-young'], [Infinity, 'shisui-anbu']],
    char_itachi_uchiha: [[68, 'itachi-kid'], [71, 'itachi-anbu'], [Infinity, 'itachi-akatsuki']],
    char_naruto_uzumaki: [[77, 'naruto-genin'], [Infinity, 'naruto-sage']],
    char_sasuke_uchiha: [[76, 'sasuke-genin'], [Infinity, 'sasuke-rogue']]
  };

  /* All 100 valid portrait slugs for direct slug lookups (e.g. from Quests) */
  var P_SLUGS = {};
  Object.keys(P_SINGLE).forEach(function(k){ P_SLUGS[P_SINGLE[k]] = 1; });
  Object.keys(P_ERA).forEach(function(k){
    P_ERA[k].forEach(function(e){ P_SLUGS[e[1]] = 1; });
  });

  function pNormName(s){
    if(!s) return '';
    return String(s).toLowerCase()
      .replace(/[āáàâ]/g, 'a').replace(/[ēéèê]/g, 'e').replace(/[īíìî]/g, 'i')
      .replace(/[ōóòô]/g, 'o').replace(/[ūúùû]/g, 'u')
      .replace(/[^a-z0-9]+/g, ' ').trim();
  }

  /* Exact normalized full canon name -> char_* ID (never loose first-name matching so procedural NPCs stay clean) */
  var P_NAME = {
    'a fourth raikage': 'char_a_yotsuki',
    'fourth raikage': 'char_a_yotsuki',
    'anko mitarashi': 'char_anko_mitarashi',
    'ashina uzumaki': 'char_ashina_uzumaki',
    'asuma sarutobi': 'char_asuma_sarutobi',
    'butsuma senju': 'char_butsuma_senju',
    'byakuren': 'char_byakuren_mizukage',
    'first mizukage': 'char_byakuren_mizukage',
    'chiyo': 'char_chiyo',
    'dan kato': 'char_dan_kato',
    'danzo shimura': 'char_danzo_shimura',
    'deidara': 'char_deidara',
    'ebizo': 'char_ebizo',
    'a first raikage': 'char_first_raikage',
    'first raikage': 'char_first_raikage',
    'fugaku uchiha': 'char_fugaku_uchiha',
    'gaara': 'char_gaara_kazekage',
    'gengetsu hozuki': 'char_gengetsu_hozuki',
    'second mizukage': 'char_gengetsu_hozuki',
    'haku': 'char_haku_yuki',
    'haku yuki': 'char_haku_yuki',
    'hanzo': 'char_hanzo_ame',
    'hanzo of the salamander': 'char_hanzo_ame',
    'hashirama senju': 'char_hashirama_senju',
    'hiashi hyuga': 'char_hiashi_hyuga',
    'hikaku uchiha': 'char_hikaku_uchiha',
    'hinata hyuga': 'char_hinata_hyuga',
    'hiruzen sarutobi': 'char_hiruzen_sarutobi',
    'homura mitokado': 'char_homura_mitokado',
    'ibiki morino': 'char_ibiki_morino',
    'iruka umino': 'char_iruka_umino',
    'ishikawa': 'char_ishikawa_tsuchikage',
    'first tsuchikage': 'char_ishikawa_tsuchikage',
    'itachi uchiha': 'char_itachi_uchiha',
    'izumi uchiha': 'char_izumi_uchiha',
    'izuna uchiha': 'char_izuna_uchiha',
    'jiraiya': 'char_jiraiya',
    'kabuto yakushi': 'char_kabuto_yakushi',
    'kagami uchiha': 'char_kagami_uchiha',
    'kakashi hatake': 'char_kakashi_hatake',
    'kakuzu': 'char_kakuzu',
    'killer b': 'char_killer_b',
    'killer bee': 'char_killer_b',
    'kimimaro': 'char_kimimaro_kaguya',
    'kimimaro kaguya': 'char_kimimaro_kaguya',
    'kinkaku': 'char_kinkaku',
    'kisame hoshigaki': 'char_kisame_hoshigaki',
    'koharu utatane': 'char_koharu_utatane',
    'konan': 'char_konan',
    'kurenai yuhi': 'char_kurenai_yuhi',
    'kushina uzumaki': 'char_kushina_uzumaki',
    'madara uchiha': 'char_madara_uchiha',
    'mei terumi': 'char_mei_terumi',
    'might guy': 'char_might_guy',
    'mikoto uchiha': 'char_mikoto_uchiha',
    'minato namikaze': 'char_minato_namikaze',
    'mito uzumaki': 'char_mito_uzumaki',
    'mu': 'char_mu_tsuchikage',
    'second tsuchikage': 'char_mu_tsuchikage',
    'nagato': 'char_nagato_uzumaki',
    'nagato uzumaki': 'char_nagato_uzumaki',
    'naka uchiha': 'char_naka_uchiha',
    'naori uchiha': 'char_naori_uchiha',
    'naruto uzumaki': 'char_naruto_uzumaki',
    'nawaki': 'char_nawaki_senju',
    'nawaki senju': 'char_nawaki_senju',
    'neji hyuga': 'char_neji_hyuga',
    'obito uchiha': 'char_obito_uchiha',
    'onoki': 'char_onoki_tsuchikage',
    'third tsuchikage': 'char_onoki_tsuchikage',
    'orochimaru': 'char_orochimaru',
    'pakura': 'char_pakura',
    'rasa': 'char_rasa_kazekage',
    'fourth kazekage': 'char_rasa_kazekage',
    'reto': 'char_reto_kazekage',
    'first kazekage': 'char_reto_kazekage',
    'rin nohara': 'char_rin_nohara',
    'rock lee': 'char_rock_lee',
    'sakumo hatake': 'char_sakumo_hatake',
    'sakura haruno': 'char_sakura_haruno',
    'sasori': 'char_sasori',
    'sasuke uchiha': 'char_sasuke_uchiha',
    'a second raikage': 'char_second_raikage',
    'second raikage': 'char_second_raikage',
    'shamon': 'char_shamon_kazekage',
    'second kazekage': 'char_shamon_kazekage',
    'shikaku nara': 'char_shikaku_nara',
    'shikamaru nara': 'char_shikamaru_nara',
    'shisui uchiha': 'char_shisui_uchiha',
    'tajima uchiha': 'char_tajima_uchiha',
    'temari': 'char_temari_kazekage',
    'the third kazekage': 'char_third_kazekage',
    'third kazekage': 'char_third_kazekage',
    'the third raikage': 'char_third_raikage',
    'third raikage': 'char_third_raikage',
    'a third raikage': 'char_third_raikage',
    'tobirama senju': 'char_tobirama_senju',
    'torifu akimichi': 'char_torifu_akimichi',
    'tsunade': 'char_tsunade_senju',
    'tsunade senju': 'char_tsunade_senju',
    'yagura': 'char_yagura_karatachi',
    'yagura karatachi': 'char_yagura_karatachi',
    'yahiko': 'char_yahiko',
    'yamato': 'char_yamato',
    'zabuza': 'char_zabuza_momochi',
    'zabuza momochi': 'char_zabuza_momochi'
  };

  function pCurrentYear(yearOpt){
    if(typeof yearOpt === 'number' && !isNaN(yearOpt)) return yearOpt;
    try{ if(typeof curYear === 'function' && typeof S !== 'undefined' && S) return curYear(); }catch(e){}
    return 65;
  }

  function pSlugForId(id, year){
    if(!id || typeof id !== 'string') return null;
    if(P_ERA[id]){
      var arr = P_ERA[id];
      for(var i = 0; i < arr.length; i++){
        if(year < arr[i][0]) return arr[i][1];
      }
      return arr[arr.length - 1][1];
    }
    if(P_SINGLE[id]) return P_SINGLE[id];
    if(P_SLUGS[id]) return id;
    return null;
  }

  function portraitFor(charOrId, yearOpt){
    if(!charOrId) return null;
    var y = pCurrentYear(yearOpt);
    if(typeof charOrId === 'string'){
      var s = charOrId.trim();
      var slug = pSlugForId(s, y);
      if(!slug){
        var nmId = P_NAME[pNormName(s)];
        if(nmId) slug = pSlugForId(nmId, y);
      }
      return slug ? ('portraits/' + slug + '.webp') : null;
    }
    if(typeof charOrId === 'object'){
      var cands = [charOrId.cid, charOrId.charId, charOrId.canonId, charOrId.id];
      for(var i = 0; i < cands.length; i++){
        if(typeof cands[i] === 'string' && cands[i]){
          var sl = pSlugForId(cands[i], y);
          if(sl) return 'portraits/' + sl + '.webp';
        }
      }
      if(charOrId.name){
        var idByName = P_NAME[pNormName(charOrId.name)];
        if(idByName){
          var sl2 = pSlugForId(idByName, y);
          if(sl2) return 'portraits/' + sl2 + '.webp';
        }
      }
    }
    return null;
  }

  function portraitHTML(charOrId, opts){
    opts = opts || {};
    var src = portraitFor(charOrId, opts.year);
    if(!src) return '';
    var dead = !!opts.dead;
    if(!dead && charOrId && typeof charOrId === 'object' && charOrId.alive === false) dead = true;
    var sz = opts.size === 'lg' ? ' cport-lg' : opts.size === 'md' ? ' cport-md' : '';
    var alt = opts.alt || (charOrId && typeof charOrId === 'object' && charOrId.name) || '';
    var eAlt = typeof esc === 'function' ? esc(alt) : String(alt).replace(/[&<>"]/g, '');
    return '<img class="cport' + sz + (dead ? ' dead' : '') + '" src="' + src + '" alt="' + eAlt + '" loading="lazy" decoding="async" onerror="this.style.display=\'none\'">';
  }

  window._portraitFor = portraitFor;
  window._portraitHTML = portraitHTML;
  window._PORTRAIT_SLUGS = Object.keys(P_SLUGS).sort();
  if(typeof window.portraitFor !== 'function') window.portraitFor = portraitFor;
  if(typeof window.portraitHTML !== 'function') window.portraitHTML = portraitHTML;
})();
