/* ---------- Canon Character Portraits (v0.5.174 + Rogue/WS Expansion) ----------
   Maps canon character IDs, portrait slugs, and normalized full canon names to
   portraits/<slug>.webp with era/year-aware variant selection.
   Strictly Warring States through Naruto/Shippuden (Warring States through Naruto/Shippuden only).
   Exposed via window.ShinobiLife.portraitFor(charOrId, year) for Relationships, Rogue & Quests. */
(function(){
  var P_SINGLE = {
    char_karui: 'karui',
    char_omoi: 'omoi',
    char_samui: 'samui',
    char_mabui: 'mabui',
    char_c_kumo: 'c-kumo',
    char_yura: 'yura',
    char_maki_suna: 'maki-suna',
    char_izumo_kamizuki: 'izumo',
    char_kotetsu_hagane: 'kotetsu',
    char_raido_namiashi: 'raido',
    char_aoba_yamashiro: 'aoba',
    char_ensui_nara: 'ensui',
    char_dosu_kinuta: 'dosu',
    char_zaku_abumi: 'zaku',
    char_kin_tsuchi: 'kin-tsuchi',
    char_a_yotsuki: 'a-fourth',
    char_akatsuchi: 'akatsuchi',
    char_baki: 'baki',
    char_dodai: 'dodai',
    char_fu_yamanaka: 'fu-yamanaka',
    char_genma_shiranui: 'genma',
    char_hayate_gekko: 'hayate',
    char_kitsuchi: 'kitsuchi',
    char_shizune: 'shizune',
    char_torune_aburame: 'torune',
    char_yugao_uzuki: 'yugao',
    char_ameyuri_ringo: 'ameyuri',
    char_anko_mitarashi: 'anko',
    char_ao: 'ao',
    char_aoi_rokusho: 'aoi',
    char_ashina_uzumaki: 'ashina',
    char_asuma_sarutobi: 'asuma',
    char_asura_otsutsuki: 'asura',
    char_butsuma_senju: 'butsuma',
    char_byakuren_mizukage: 'byakuren',
    char_chiyo: 'chiyo',
    char_choji_akimichi: 'choji',
    char_chojuro: 'chojuro',
    char_choza_akimichi: 'choza',
    char_dan_kato: 'dan-kato',
    char_darui: 'darui',
    char_deidara: 'deidara',
    char_ebizo: 'ebizo',
    char_first_raikage: 'first-raikage',
    char_fu: 'fu',
    char_fugaku_uchiha: 'fugaku',
    char_fuguki_suikazan: 'fuguki',
    char_furido: 'furido',
    char_gaara_kazekage: 'gaara',
    char_gari: 'gari',
    char_gengetsu_hozuki: 'gengetsu',
    char_ginkaku: 'ginkaku',
    char_gozu: 'gozu',
    char_hagoromo_otsutsuki: 'hagoromo',
    char_haku_yuki: 'haku',
    char_hamura_otsutsuki: 'hamura',
    char_han_iwa: 'han',
    char_hanzo_ame: 'hanzo',
    char_hiashi_hyuga: 'hiashi',
    char_hidan: 'hidan',
    char_hikaku_uchiha: 'hikaku',
    char_hinata_hyuga: 'hinata',
    char_hizashi_hyuga: 'hizashi',
    char_homura_mitokado: 'homura',
    char_ibiki_morino: 'ibiki',
    char_indra_otsutsuki: 'indra',
    char_ino_yamanaka: 'ino',
    char_inoichi_yamanaka: 'inoichi',
    char_iruka_umino: 'iruka',
    char_ishikawa_tsuchikage: 'ishikawa',
    char_itama_senju: 'itama',
    char_izumi_uchiha: 'izumi',
    char_izuna_uchiha: 'izuna',
    char_jinin_akebino: 'jinin',
    char_jinpachi_munashi: 'jinpachi',
    char_jirobo: 'jirobo',
    char_jugo: 'jugo',
    char_juzo_biwa: 'juzo',
    char_kabuto_yakushi: 'kabuto',
    char_kagami_uchiha: 'kagami',
    char_kaguya_otsutsuki: 'kaguya',
    char_kaguya_patriarch: 'kaguya-patriarch',
    char_kakuzu: 'kakuzu',
    char_kankuro_kazekage: 'kankuro',
    char_karin_uzumaki: 'karin',
    char_kawarama_senju: 'kawarama',
    char_kiba_inuzuka: 'kiba',
    char_kidomaru: 'kidomaru',
    char_killer_b: 'killer-b',
    char_kimimaro_kaguya: 'kimimaro',
    char_kinkaku: 'kinkaku',
    char_kisame_hoshigaki: 'kisame',
    char_koharu_utatane: 'koharu',
    char_konan: 'konan',
    char_kurenai_yuhi: 'kurenai',
    char_kurotsuchi: 'kurotsuchi',
    char_kushimaru_kuriarare: 'kushimaru',
    char_kushina_uzumaki: 'kushina',
    char_mangetsu_hozuki: 'mangetsu',
    char_mei_terumi: 'mei',
    char_meizu: 'meizu',
    char_mifune: 'mifune',
    char_might_guy: 'might-guy',
    char_mikoto_uchiha: 'mikoto',
    char_minato_namikaze: 'minato',
    char_mito_uzumaki: 'mito',
    char_mizuki: 'mizuki',
    char_mu_tsuchikage: 'mu',
    char_nagato_uzumaki: 'nagato',
    char_naka_uchiha: 'naka',
    char_naori_uchiha: 'naori',
    char_nawaki_senju: 'nawaki',
    char_neji_hyuga: 'neji',
    char_onoki_tsuchikage: 'onoki',
    char_pakura: 'pakura',
    char_raiga_kurosuki: 'raiga',
    char_rasa_kazekage: 'rasa',
    char_reto_kazekage: 'reto',
    char_rin_nohara: 'rin',
    char_rock_lee: 'rock-lee',
    char_roshi: 'roshi',
    char_sai: 'sai',
    char_sakon_ukon: 'sakon',
    char_sakumo_hatake: 'sakumo',
    char_sakura_haruno: 'sakura',
    char_sasori: 'sasori',
    char_second_raikage: 'second-raikage',
    char_shamon_kazekage: 'shamon',
    char_shibi_aburame: 'shibi',
    char_shikaku_nara: 'shikaku',
    char_shikamaru_nara: 'shikamaru',
    char_shino_aburame: 'shino',
    char_sora: 'sora',
    char_suigetsu_hozuki: 'suigetsu',
    char_tajima_uchiha: 'tajima',
    char_tayuya: 'tayuya',
    char_temari_kazekage: 'temari',
    char_third_kazekage: 'third-kazekage',
    char_third_mizukage: 'third-mizukage',
    char_third_raikage: 'third-raikage',
    char_toka_senju: 'touka',
    char_torifu_akimichi: 'torifu',
    char_toroi: 'toroi',
    char_tsume_inuzuka: 'tsume',
    char_utakata: 'utakata',
    char_ws_ryoga_kaguya: 'kaguya-patriarch',
    char_yagura_karatachi: 'yagura',
    char_yahiko: 'yahiko',
    char_yamato: 'yamato',
    char_yugito_nii: 'yugito',
    char_zabuza_momochi: 'zabuza',
    char_zetsu: 'zetsu'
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
    char_kakashi_hatake: [[62, 'kakashi-kid'], [71, 'kakashi-anbu'], [Infinity, 'kakashi-jonin']],
    char_obito_uchiha: [[62, 'obito-genin'], [Infinity, 'obito-masked']],
    char_shisui_uchiha: [[65, 'shisui-young'], [Infinity, 'shisui-anbu']],
    char_itachi_uchiha: [[68, 'itachi-kid'], [71, 'itachi-anbu'], [Infinity, 'itachi-akatsuki']],
    char_naruto_uzumaki: [[77, 'naruto-genin'], [Infinity, 'naruto-sage']],
    char_sasuke_uchiha: [[76, 'sasuke-genin'], [Infinity, 'sasuke-rogue']]
  };

  /* All 167 valid portrait slugs for direct slug lookups (e.g. from Quests & Bingo Book) */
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
    'karui': 'char_karui',
    'omoi': 'char_omoi',
    'samui': 'char_samui',
    'mabui': 'char_mabui',
    'c': 'char_c_kumo',
    'shee': 'char_c_kumo',
    'c kumo': 'char_c_kumo',
    'shee kumo': 'char_c_kumo',
    'yura': 'char_yura',
    'maki': 'char_maki_suna',
    'maki suna': 'char_maki_suna',
    'izumo': 'char_izumo_kamizuki',
    'izumo kamizuki': 'char_izumo_kamizuki',
    'kotetsu': 'char_kotetsu_hagane',
    'kotetsu hagane': 'char_kotetsu_hagane',
    'raido': 'char_raido_namiashi',
    'raido namiashi': 'char_raido_namiashi',
    'aoba': 'char_aoba_yamashiro',
    'aoba yamashiro': 'char_aoba_yamashiro',
    'ensui': 'char_ensui_nara',
    'ensui nara': 'char_ensui_nara',
    'dosu': 'char_dosu_kinuta',
    'dosu kinuta': 'char_dosu_kinuta',
    'zaku': 'char_zaku_abumi',
    'zaku abumi': 'char_zaku_abumi',
    'kin tsuchi': 'char_kin_tsuchi',
    'kin': 'char_kin_tsuchi',
    'a fourth raikage': 'char_a_yotsuki',
    'akatsuchi': 'char_akatsuchi',
    'baki': 'char_baki',
    'dodai': 'char_dodai',
    'fu yamanaka': 'char_fu_yamanaka',
    'genma': 'char_genma_shiranui',
    'genma shiranui': 'char_genma_shiranui',
    'hayate': 'char_hayate_gekko',
    'hayate gekko': 'char_hayate_gekko',
    'kitsuchi': 'char_kitsuchi',
    'shizune': 'char_shizune',
    'torune': 'char_torune_aburame',
    'torune aburame': 'char_torune_aburame',
    'yugao': 'char_yugao_uzuki',
    'yugao uzuki': 'char_yugao_uzuki',
    'fourth raikage': 'char_a_yotsuki',
    'ameyuri': 'char_ameyuri_ringo',
    'ameyuri ringo': 'char_ameyuri_ringo',
    'anko mitarashi': 'char_anko_mitarashi',
    'ao': 'char_ao',
    'aoi rokusho': 'char_aoi_rokusho',
    'ashina uzumaki': 'char_ashina_uzumaki',
    'ashura otsutsuki': 'char_asura_otsutsuki',
    'asuma sarutobi': 'char_asuma_sarutobi',
    'asura otsutsuki': 'char_asura_otsutsuki',
    'black zetsu': 'char_zetsu',
    'butsuma senju': 'char_butsuma_senju',
    'byakuren': 'char_byakuren_mizukage',
    'first mizukage': 'char_byakuren_mizukage',
    'chiyo': 'char_chiyo',
    'choji akimichi': 'char_choji_akimichi',
    'chojuro': 'char_chojuro',
    'choza akimichi': 'char_choza_akimichi',
    'dan kato': 'char_dan_kato',
    'danzo shimura': 'char_danzo_shimura',
    'darui': 'char_darui',
    'deidara': 'char_deidara',
    'ebizo': 'char_ebizo',
    'a first raikage': 'char_first_raikage',
    'first raikage': 'char_first_raikage',
    'fu': 'char_fu',
    'fugaku uchiha': 'char_fugaku_uchiha',
    'fuguki suikazan': 'char_fuguki_suikazan',
    'furido': 'char_furido',
    'gaara': 'char_gaara_kazekage',
    'gari': 'char_gari',
    'gengetsu hozuki': 'char_gengetsu_hozuki',
    'second mizukage': 'char_gengetsu_hozuki',
    'ginkaku': 'char_ginkaku',
    'gozu': 'char_gozu',
    'hagoromo otsutsuki': 'char_hagoromo_otsutsuki',
    'sage of six paths': 'char_hagoromo_otsutsuki',
    'haku': 'char_haku_yuki',
    'haku yuki': 'char_haku_yuki',
    'hamura otsutsuki': 'char_hamura_otsutsuki',
    'han': 'char_han_iwa',
    'hanzo': 'char_hanzo_ame',
    'hanzo of the salamander': 'char_hanzo_ame',
    'hashirama senju': 'char_hashirama_senju',
    'hiashi hyuga': 'char_hiashi_hyuga',
    'hidan': 'char_hidan',
    'hikaku uchiha': 'char_hikaku_uchiha',
    'hinata hyuga': 'char_hinata_hyuga',
    'hiruzen sarutobi': 'char_hiruzen_sarutobi',
    'hizashi hyuga': 'char_hizashi_hyuga',
    'homura mitokado': 'char_homura_mitokado',
    'ibiki morino': 'char_ibiki_morino',
    'indra otsutsuki': 'char_indra_otsutsuki',
    'ino yamanaka': 'char_ino_yamanaka',
    'inoichi yamanaka': 'char_inoichi_yamanaka',
    'iruka umino': 'char_iruka_umino',
    'ishikawa': 'char_ishikawa_tsuchikage',
    'first tsuchikage': 'char_ishikawa_tsuchikage',
    'itachi uchiha': 'char_itachi_uchiha',
    'itama senju': 'char_itama_senju',
    'izumi uchiha': 'char_izumi_uchiha',
    'izuna uchiha': 'char_izuna_uchiha',
    'jinin akebino': 'char_jinin_akebino',
    'jinpachi munashi': 'char_jinpachi_munashi',
    'jiraiya': 'char_jiraiya',
    'jirobo': 'char_jirobo',
    'jugo': 'char_jugo',
    'juzo biwa': 'char_juzo_biwa',
    'kabuto yakushi': 'char_kabuto_yakushi',
    'kagami uchiha': 'char_kagami_uchiha',
    'kaguya clan patriarch': 'char_kaguya_patriarch',
    'kaguya otsutsuki': 'char_kaguya_otsutsuki',
    'kakashi hatake': 'char_kakashi_hatake',
    'kakuzu': 'char_kakuzu',
    'kankuro': 'char_kankuro_kazekage',
    'karin': 'char_karin_uzumaki',
    'karin uzumaki': 'char_karin_uzumaki',
    'kawarama senju': 'char_kawarama_senju',
    'kiba inuzuka': 'char_kiba_inuzuka',
    'kidomaru': 'char_kidomaru',
    'killer b': 'char_killer_b',
    'killer bee': 'char_killer_b',
    'kimimaro': 'char_kimimaro_kaguya',
    'kimimaro kaguya': 'char_kimimaro_kaguya',
    'kinkaku': 'char_kinkaku',
    'kisame hoshigaki': 'char_kisame_hoshigaki',
    'koharu utatane': 'char_koharu_utatane',
    'konan': 'char_konan',
    'kurenai yuhi': 'char_kurenai_yuhi',
    'kurotsuchi': 'char_kurotsuchi',
    'kushimaru kuriarare': 'char_kushimaru_kuriarare',
    'kushina uzumaki': 'char_kushina_uzumaki',
    'madara uchiha': 'char_madara_uchiha',
    'mangetsu hozuki': 'char_mangetsu_hozuki',
    'mei terumi': 'char_mei_terumi',
    'meizu': 'char_meizu',
    'mifune': 'char_mifune',
    'might guy': 'char_might_guy',
    'mikoto uchiha': 'char_mikoto_uchiha',
    'minato namikaze': 'char_minato_namikaze',
    'mito uzumaki': 'char_mito_uzumaki',
    'mizuki': 'char_mizuki',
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
    'raiga kurosuki': 'char_raiga_kurosuki',
    'rasa': 'char_rasa_kazekage',
    'fourth kazekage': 'char_rasa_kazekage',
    'reto': 'char_reto_kazekage',
    'first kazekage': 'char_reto_kazekage',
    'rin nohara': 'char_rin_nohara',
    'rock lee': 'char_rock_lee',
    'roshi': 'char_roshi',
    'ryoga kaguya': 'char_ws_ryoga_kaguya',
    'sai': 'char_sai',
    'sakon': 'char_sakon_ukon',
    'sakon and ukon': 'char_sakon_ukon',
    'sakon ukon': 'char_sakon_ukon',
    'sakumo hatake': 'char_sakumo_hatake',
    'sakura haruno': 'char_sakura_haruno',
    'sasori': 'char_sasori',
    'sasuke uchiha': 'char_sasuke_uchiha',
    'a second raikage': 'char_second_raikage',
    'second raikage': 'char_second_raikage',
    'shamon': 'char_shamon_kazekage',
    'second kazekage': 'char_shamon_kazekage',
    'shibi aburame': 'char_shibi_aburame',
    'shikaku nara': 'char_shikaku_nara',
    'shikamaru nara': 'char_shikamaru_nara',
    'shino aburame': 'char_shino_aburame',
    'shisui uchiha': 'char_shisui_uchiha',
    'sora': 'char_sora',
    'suigetsu hozuki': 'char_suigetsu_hozuki',
    'tajima uchiha': 'char_tajima_uchiha',
    'tayuya': 'char_tayuya',
    'temari': 'char_temari_kazekage',
    'the third kazekage': 'char_third_kazekage',
    'third kazekage': 'char_third_kazekage',
    'the third mizukage': 'char_third_mizukage',
    'third mizukage': 'char_third_mizukage',
    'the third raikage': 'char_third_raikage',
    'third raikage': 'char_third_raikage',
    'a third raikage': 'char_third_raikage',
    'tobirama senju': 'char_tobirama_senju',
    'toka senju': 'char_toka_senju',
    'touka senju': 'char_toka_senju',
    'torifu akimichi': 'char_torifu_akimichi',
    'toroi': 'char_toroi',
    'tsume inuzuka': 'char_tsume_inuzuka',
    'tsunade': 'char_tsunade_senju',
    'tsunade senju': 'char_tsunade_senju',
    'utakata': 'char_utakata',
    'white zetsu': 'char_zetsu',
    'yagura': 'char_yagura_karatachi',
    'yagura karatachi': 'char_yagura_karatachi',
    'yahiko': 'char_yahiko',
    'yamato': 'char_yamato',
    'yugito nii': 'char_yugito_nii',
    'zabuza': 'char_zabuza_momochi',
    'zabuza momochi': 'char_zabuza_momochi',
    'zetsu': 'char_zetsu'
  };

  function pCurrentYear(yearOpt){
    if(typeof yearOpt === 'number' && !isNaN(yearOpt)) return yearOpt;
    try{ if(typeof curYear === 'function' && typeof S !== 'undefined' && S) return curYear(); }catch(e){}
    return 65;
  }

  function pSlugForId(id, year){
    if(!id || typeof id !== 'string') return null;
    if(typeof uchihaHome==='function'&&uchihaHome(id,year)){
      if(id==='char_itachi_uchiha')return 'itachi-anbu';
      if(id==='char_sasuke_uchiha')return 'sasuke-genin';
    }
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
    var y = pCurrentYear(yearOpt), who = typeof charOrId === 'string' ? charOrId : charOrId.cid || charOrId.charId || charOrId.canonId || charOrId.id;
    var st = window.ShinobiLife && window.ShinobiLife.state && window.ShinobiLife.state();
    if(who === 'char_obito_uchiha' && st && st.arc && st.arc.f && st.arc.f.obitoSaved) y = Math.min(y, 60); // he came home: no mask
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
    if(!src){ // nobody has drawn them yet: a face of their own (avatar.js)
      if(typeof AVATAR === 'undefined') return '';
      var ob = typeof charOrId === 'string' ? (typeof CHAR !== 'undefined' && CHAR[charOrId] ? Object.assign({cid: charOrId}, CHAR[charOrId]) : null) : charOrId;
      return ob && (ob.name || ob.n) ? AVATAR.of(ob, {size: opts.size, dead: !!opts.dead || ob.alive === false, alt: opts.alt}) : '';
    }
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
