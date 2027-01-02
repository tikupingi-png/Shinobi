/* Shinobi Life v0.2 — single-file BitLife-style shinobi simulator. Data: window.SHINOBI_DATA (from data.js / tools/bundle.py). */
(function(){
'use strict';
var D = window.SHINOBI_DATA;
/* Errors that a catch block swallows. tools/bundle.py calls this at the start of every catch block of the game; the hidden page (?debug=1) shows the list.
   Kept in the browser, so that it survives a reload; the same mistake is counted, not repeated. */
var ERR_KEY='shindaiErrors',ERR_LIST=null;
function errList(){if(!ERR_LIST){ERR_LIST=[];try{var x=JSON.parse(localStorage.getItem(ERR_KEY)||'[]');if(Array.isArray(x))ERR_LIST=x;}catch(_){}}return ERR_LIST;}
function errKeep(){if(window.SL_HEADLESS)return;try{localStorage.setItem(ERR_KEY,JSON.stringify(errList()));}catch(_){}}
window.SLERR=function(e,where){
  if(!e||e.__sl||e.name==='QuotaExceededError'||e.name==='SecurityError')return;try{Object.defineProperty(e,'__sl',{value:1});}catch(_){}
  var L=errList(),m=String(e.message||e).slice(0,300),x=L.filter(function(q){return q.w===where&&q.m===m;})[0];if(x){x.n++;return;}
  L.push({w:where,m:m,n:1,s:String(e.stack||'').split('\n').slice(1,4).map(function(l){return l.trim();}).join(' < ').slice(0,400),y:S&&S.by!=null?S.by+S.age:null,a:S?S.age:null,t:Date.now()});if(L.length>50)L.shift();errKeep();};
if(!window.SL_HEADLESS&&window.addEventListener){window.addEventListener('error',function(ev){window.SLERR(ev.error||{message:ev.message},'page');});window.addEventListener('unhandledrejection',function(ev){window.SLERR(ev.reason||{message:'promise'},'promise');});}
/* v0.3.6: Boruto is not canon for Shindai. Remove the Boruto-only clans (Chinoike, Funato, Iburi), their kekkei genkai (Ketsuryūgan,
   Smoke Transformation), their characters and every event that mentions them, before anything else reads the data. */
var NOBORUTO_CLANS=['clan_chinoike','clan_funato','clan_iburi'],NOBORUTO_KG=['kg_ketsuryugan','kg_smoke'],NOBORUTO_RX=/clan_(chinoike|funato|iburi)\b|kg_(ketsuryugan|smoke)\b|char_[a-z_]*(chinoike|funato|iburi)\b/;
(function(){if(!D||D._noBoruto)return;D._noBoruto=1;
  function bad(x){try{return NOBORUTO_RX.test(typeof x==='string'?x:JSON.stringify(x));}catch(e){return false;}}
  function clean(o,depth){if(!o||typeof o!=='object'||depth>10)return false;if(Array.isArray(o)){for(var i=o.length-1;i>=0;i--){if(bad(o[i]))o.splice(i,1);else clean(o[i],depth+1);}return false;}
    var gone=false;Object.keys(o).forEach(function(k){var v=o[k];if(NOBORUTO_RX.test(k)){delete o[k];return;}if(typeof v==='string'&&NOBORUTO_RX.test(v)){gone=true;return;}if(v&&typeof v==='object'&&clean(v,depth+1))delete o[k];});return gone&&depth>0;}
  D.clans=D.clans.filter(function(c){return NOBORUTO_CLANS.indexOf(c.id)<0;});
  D.chars=D.chars.filter(function(c){return NOBORUTO_CLANS.indexOf(c.clan)<0&&!NOBORUTO_RX.test(c.id);});
  NOBORUTO_KG.forEach(function(k){if(D.kgs)delete D.kgs[k];});
  D.clans.forEach(function(c){clean(c,0);});D.chars.forEach(function(c){clean(c,0);});Object.keys(D.kgs||{}).forEach(function(k){clean(D.kgs[k],0);});if(D.meta)Object.keys(D.meta).forEach(function(k){if(D.meta[k]&&typeof D.meta[k]==='object'&&!Array.isArray(D.meta[k]))clean(D.meta[k],0);});})();
/*__CLANEXPANSION__*/
var SAVE_KEY = 'shinobiLifeSave_v2', OLD_SAVE_KEY = 'shinobiLifeSave_v1', GRAVE_KEY = 'shinobiLifeGrave_v1';
var STATS = D.meta.stats; // 11 ninja stats (v0.3.4: hidden, grow by themselves each level)
var SHOWN_STATS=['stamina','chakra_reserve']; // the only trainable, visible ones: Health and Chakra
var STAT_LABEL = {chakra_reserve:'Chakra',chakra_control:'Chakra control',strength:'Strength',speed:'Speed',stamina:'Health',intelligence:'Intelligence',perception:'Perception',willpower:'Willpower',ninjutsu:'Ninjutsu',genjutsu:'Genjutsu',taijutsu:'Taijutsu'};
var VILLAGES = {
  village_konoha:{n:'Konohagakure',s:'Leaf',kage:'Hokage',e:'🍃'}, village_suna:{n:'Sunagakure',s:'Sand',kage:'Kazekage',e:'🏜️'},
  village_kiri:{n:'Kirigakure',s:'Mist',kage:'Mizukage',e:'🌫️'}, village_iwa:{n:'Iwagakure',s:'Stone',kage:'Tsuchikage',e:'🪨'},
  village_kumo:{n:'Kumogakure',s:'Cloud',kage:'Raikage',e:'⚡'}, village_ame:{n:'Amegakure',s:'Rain',kage:'Village Leader',e:'🌧️'},
  village_oto:{n:'Otogakure',s:'Sound',kage:'Village Leader',e:'🎵'}, village_taki:{n:'Takigakure',s:'Waterfall',kage:'Village Leader',e:'💧'},
  village_kusa:{n:'Kusagakure',s:'Grass',kage:'Village Leader',e:'🌿'}, village_yuki_country:{n:'Land of Snow',s:'Snow',kage:'Village Leader',e:'❄️'},
  village_uzushio:{n:'Uzushiogakure',s:'Uzushio',kage:'Village Leader',e:'🌀'}, village_none:{n:'No village (wanderer)',s:'Wanderer',kage:'Legendary Wanderer',e:'🧭'}
};
var RANKS = ['Child','Academy Student','Genin','Chūnin','Special Jōnin','Jōnin','Kage'];
var RANK_IDX = {child:0,student:1,genin:2,chunin:3,spjonin:4,jonin:5,anbu:5,kage:6};
/* v0.2.4 piece 2: level gates per jutsu rank (every jutsu) + open library (non-clan, non-KG jutsu learnable by anyone) */
var JUTSU_GATE = {D:1,C:8,B:15,A:25,S:35};          // player level needed per jutsu rank
var JUTSU_GATE_OLD = {D:1,C:15,B:30,A:50,S:80};     // the old per-rank defaults in data.js; special nodes (e.g. min_level 85) are scaled by the same ratio
var MPAY=0;
var OPEN_BR = {open_ninjutsu:'Library · Ninjutsu',open_taijutsu:'Library · Taijutsu',open_genjutsu:'Library · Genjutsu',open_support:'Library · Support & Seals'}; // p2b: only scrolls taken from the Village Library show here
var TECH_RANK_MIN = {D:1,C:2,B:3,A:4,S:4}; // min ninja rank index to learn
function techRankMin(r){var m={D:'student',C:'genin',B:'chunin',A:(RANK_IDX.spjonin!=null?'spjonin':'jonin'),S:'jonin'};return RANK_IDX[m[r]||'student']||1;} // by rank NAME so it survives P4's spjonin: A-rank from Special Jōnin, S-rank Jōnin+ (never ANBU)
var MISSIONS = {D:{minR:2,diff:15,ryo:[300,800],xp:80,rep:1,risk:0.02},C:{minR:2,diff:30,ryo:[1000,3000],xp:170,rep:2,risk:0.06},
  B:{minR:3,diff:48,ryo:[4000,12000],xp:390,rep:4,risk:0.12},A:{minR:3,minLv:22,diff:66,ryo:[15000,40000],xp:800,rep:7,risk:0.2},S:{minR:5,minLv:35,diff:82,ryo:[50000,150000],xp:1400,rep:12,risk:0.3}};
var TIER_POW = {D:20,C:35,B:52,A:72,S:92};
var FIRST = ['Haru','Ren','Sora','Kaito','Aoi','Hina','Yuki','Kenji','Rin','Daichi','Mei','Takeshi','Akane','Shin','Nao','Riku','Emi','Jiro','Kaede','Tora'];
var FIRST_M=['Haru','Ren','Kaito','Kenji','Daichi','Takeshi','Shin','Riku','Jiro','Tora','Nao'];
var FIRST_F=['Aoi','Hina','Yuki','Rin','Mei','Akane','Emi','Kaede','Sora','Nanami'];
function nameFor(sex){return pickA(sex==='f'?FIRST_F:FIRST_M);}
function sexOf(o){return o&&o.sex==='f'?'f':'m';}
function PN(o){var f=sexOf(o)==='f';return {he:f?'she':'he',him:f?'her':'him',his:f?'her':'his',son:f?'daughter':'son',bro:f?'sister':'brother',boy:f?'girl':'boy',sym:f?'♀':'♂'};}
function fixSex(s){if(!s)return s;function h(o,k){if(o&&o.sex!=='m'&&o.sex!=='f'){var t=0,q=String(o.id||o.name||k||'');for(var i=0;i<q.length;i++)t+=q.charCodeAt(i);o.sex=t%2?'f':'m';}}
  if(s.sex!=='m'&&s.sex!=='f')s.sex='m'; if(s.lc==null)s.lc=s.log?s.log.length:0; if(s.rp==null)s.rp=REL_PTS;
  (s.kids||[]).forEach(function(k){h(k);});(s.cands||[]).forEach(function(k){h(k);});h(s.partner);
  (s.family||[]).forEach(function(f){if(f.sex!=='m'&&f.sex!=='f')f.sex=f.role==='Mother'||/sister$/.test(f.role)?'f':f.role==='Father'||/brother$/.test(f.role)?'m':(h(f),f.sex);});
  return s;}
var CLAN = {}; D.clans.forEach(function(c){CLAN[c.id]=c;});
var OPEN_NODES = []; // copies of every open (o:1) technique node, listed in every clan's tree except its own
(function(){var ok={};D.clans.forEach(function(c){(c.nodes||[]).forEach(function(n){if(n.type!=='technique'||!(n.technique_ids||[]).length)return;var T=D.techs[n.technique_ids[0]];if(T&&T.o)ok[n.id]=1;});});
  D.clans.forEach(function(c){(c.nodes||[]).forEach(function(n){if(!ok[n.id])return;var T=D.techs[n.technique_ids[0]],t=T.t;
    var br=t==='ninjutsu'?'open_ninjutsu':t==='taijutsu'?'open_taijutsu':t==='genjutsu'?'open_genjutsu':'open_support';
    var cp={};for(var k in n)cp[k]=n[k];cp.branch=br;cp.requires=(n.requires||[]).filter(function(r){return ok[r];});cp.open=1;cp.src=c.id;OPEN_NODES.push(cp);});});})();
var OPEN_BY_ID = {}; OPEN_NODES.forEach(function(n){OPEN_BY_ID[n.id]=n;});
function playerClans(s){
  s=s||S;if(!s)return [];
  var out=[];
  if(s.clan&&CLAN[s.clan])out.push(s.clan);
  var b=s.blood;
  if(b&&typeof b==='object'){
    Object.keys(b).filter(function(k){return k!=='clanless'&&CLAN[k]&&(Number(b[k])||0)>=25&&out.indexOf(k)<0;})
      .sort(function(x,y){return (Number(b[y])||0)-(Number(b[x])||0);})
      .forEach(function(k){out.push(k);});
  }
  return out;
}
function clanNodes(cid){
  var c=CLAN[cid],own={},out=[];
  if(!c)return out;
  var cids=(S&&cid===S.clan)?playerClans(S):[cid];
  cids.forEach(function(id){var cl=CLAN[id];if(!cl)return;cl.nodes.forEach(function(n){if(!own[n.id]){own[n.id]=1;out.push(n);}});});
  return out.concat(OPEN_NODES.filter(function(n){return !own[n.id]&&cids.indexOf(n.src)<0;}));
}
function nodeLv(n){var r=n.requirements||{},old=r.min_level||1,g=JUTSU_GATE[n.rank],o=JUTSU_GATE_OLD[n.rank];if(!g||!o||g===o)return old;return Math.max(1,Math.ceil(old*g/o));}
/* tl3: canon fighters of the three Shinobi World Wars that the data lacks (lifespans in TL below) */
var TL_EXTRA_CHARS=[{"id":"char_jiraiya","name":"Jiraiya","clan":null,"village":"village_konoha","gen":"parent generation","role":"Legendary Sannin and toad sage","tier":"S","cls":"canon","traits":["lecherous","warm","wise"],"kg":[],"hooks":{"greeting":"Ha! Sit down, kid. Every legend starts somewhere.","ask_favour":"Teaching is half watching and half getting hit. Ready?","conflict":"Do not mistake my laughing for losing."},"rels":[],"bio":"","techs":[]},{"id":"char_orochimaru","name":"Orochimaru","clan":null,"village":"village_konoha","gen":"parent generation","role":"Legendary Sannin of Konoha","tier":"S","cls":"canon","traits":["brilliant","cold","curious"],"kg":[],"hooks":{"greeting":"You have an interesting pulse. Stay a moment.","ask_favour":"Knowledge has a price. Name what you can pay.","conflict":"You are in the way of something far larger than you."},"rels":[],"bio":"","techs":[]},{"id":"char_hanzo_ame","name":"Hanzō of the Salamander","clan":null,"village":"village_ame","gen":"elder generation","role":"Leader of Amegakure, Hanzō of the Salamander","tier":"S","cls":"canon","traits":["proud","ruthless","patient"],"kg":[],"hooks":{"greeting":"Rain keeps no secrets from me. Speak.","ask_favour":"Strength is lent, never given.","conflict":"Rain falls on everyone alike."},"rels":[],"bio":"","techs":[]},{"id":"char_kitsuchi","name":"Kitsuchi","clan":null,"village":"village_iwa","gen":"peer generation","role":"Iwagakure jōnin, Ōnoki's son","tier":"A","cls":"canon","traits":["steady","loyal","dutiful"],"kg":[],"hooks":{"greeting":"Iwagakure's walls are old and so is my patience. State your business.","ask_favour":"Earth teaches slowly. Stand still and learn.","conflict":"Do not make me raise a wall between us."},"rels":[],"bio":"","techs":[]},{"id":"char_third_raikage","name":"Third Raikage","clan":null,"village":"village_kumo","gen":"elder generation","role":"Third Raikage of Kumogakure","tier":"S","cls":"canon","traits":["fierce","proud","unyielding"],"kg":[],"hooks":{"greeting":"Kumo does not bow. Say what you came for.","ask_favour":"Lightning rewards the quick. Keep up.","conflict":"Cross Kumo and the sky itself comes down."},"rels":[],"bio":"","techs":[]},{"id":"char_obito_uchiha","name":"Obito Uchiha","clan":"clan_uchiha","village":"village_konoha","gen":"peer generation","role":"Konoha shinobi of Team Minato","tier":"A","cls":"canon","traits":["cheerful","loud","kind"],"kg":[],"hooks":{"greeting":"Hey! Ignore the goggles. I will be Hokage one day!","ask_favour":"Friends first. Let me help you with that.","conflict":"I will never leave a comrade behind."},"rels":[],"bio":"","techs":[]},{"id":"char_rin_nohara","name":"Rin Nohara","clan":null,"village":"village_konoha","gen":"peer generation","role":"Konoha medical ninja of Team Minato","tier":"B","cls":"canon","traits":["gentle","brave","caring"],"kg":[],"hooks":{"greeting":"Oh, are you hurt? Let me look at it.","ask_favour":"Medicine is just patience with chakra.","conflict":"Please do not make me use these on you."},"rels":[],"bio":"","techs":[]}];
TL_EXTRA_CHARS.forEach(function(c){if(!D.chars.some(function(x){return x.id===c.id;}))D.chars.push(c);});
var CHAR = {}; D.chars.forEach(function(c){CHAR[c.id]=c;});
/* ---------- canon timeline (v0.2.8): one calendar, year 0 = founding of Konoha ("KY") ---------- */
var BIRTH_DEFAULT=62; // Naruto era: born the year of the Nine-Tails attack
var ERAS=[[0,'Founding era'],[16,'First Shinobi World War'],[22,'Interwar peace'],[44,'Second Shinobi World War'],[51,'Interwar peace'],[52,'Third Shinobi World War'],[62,'Post-war era'],[70,'Uchiha Massacre era'],[74,'Naruto era']];
var ERA_PICK=[{id:'found',n:'Founding of Konoha',by:0},{id:'ww1',n:'First Shinobi World War',by:16},{id:'ww2',n:'Second Shinobi World War',by:24},{id:'war3',n:'Third Shinobi World War',by:52},{id:'mass',n:'Uchiha Massacre',by:58},{id:'naruto',n:'Naruto era (default)',by:62}];window.ERA_PICK=ERA_PICK;
/* id:[birth year, death year (999 = alive to the end of the calendar)] — approximate, canon-consistent */
var TL={char_madara_uchiha:[-30,1],char_izuna_uchiha:[-27,-3],char_naori_uchiha:[-29,35],char_naka_uchiha:[-30,30],char_hashirama_senju:[-30,26],char_tobirama_senju:[-26,32],char_hagoromo_otsutsuki:[-1000,-900],char_kaguya_otsutsuki:[-1100,-900],
 char_third_kazekage:[10,58],char_rasa_kazekage:[35,75],char_gaara_kazekage:[63,999],char_temari_kazekage:[59,999],char_kankuro_kazekage:[59,999],
 char_hiruzen_sarutobi:[6,75],char_asuma_sarutobi:[47,78],char_konohamaru_sarutobi:[66,999],char_sakumo_hatake:[20,55],char_kakashi_hatake:[48,999],
 char_minato_namikaze:[38,62],char_kushina_uzumaki:[38,62],char_nagato_uzumaki:[43,79],char_karin_uzumaki:[61,999],char_tsunade_senju:[24,999],char_nawaki_senju:[34,46],char_mito_uzumaki:[-29,48],char_danzo_shimura:[6,79],
 char_fugaku_uchiha:[30,70],char_itachi_uchiha:[57,78],char_shisui_uchiha:[52,69],char_sasuke_uchiha:[62,999],
 char_jiraiya:[24,78],char_orochimaru:[24,999],char_hanzo_ame:[5,63],char_kitsuchi:[35,999],char_third_raikage:[-5,59],char_obito_uchiha:[48,61],char_rin_nohara:[48,61], // tl3: World War cast
 char_ishikawa_tsuchikage:[-48,20],char_mu_tsuchikage:[-16,32],char_onoki_tsuchikage:[0,105],char_kurotsuchi:[61,999], // p2d: Iwa Tsuchikage
 char_kisame_hoshigaki:[46,79],char_neji_hyuga:[61,79],char_hinata_hyuga:[62,999],char_hiashi_hyuga:[33,999],
 char_a_yotsuki:[32,999],char_yukimi_iburi:[64,999],char_shikamaru_nara:[62,999],char_shikaku_nara:[37,79],char_choji_akimichi:[62,999],char_choza_akimichi:[37,999],
 char_ino_yamanaka:[62,999],char_inoichi_yamanaka:[37,79],char_shino_aburame:[62,999],char_shibi_aburame:[37,999],char_kiba_inuzuka:[62,999],char_tsume_inuzuka:[39,999],char_hana_inuzuka:[57,999],
 char_yakumo_kurama:[60,999],char_kimimaro_kaguya:[60,76],char_suigetsu_hozuki:[61,999],char_mangetsu_hozuki:[41,64],char_haku_yuki:[60,75],
 char_mei_terumi:[48,999],char_kurenai_yuhi:[47,999],
 char_araumi_funato:[62,999],char_kiyoi_yotsuki:[49,999],char_suzumebachi_kamizuru:[40,999],char_chino_chinoike:[70,999],
 char_ebizo:[6,90],char_kurobachi_kamizuru:[20,90],char_arashi_fuma:[15,85],char_en_oyashiro:[40,95],char_isari_funato:[40,95],char_first_raikage:[-46,17],char_second_raikage:[-26,32],char_darui:[53,999],char_kinkaku:[-2,32],char_ginkaku:[-2,32],char_killer_b:[43,999],char_dodai:[25,999],char_yugito_nii:[49,78],char_mabui:[50,79],char_c_kumo:[51,999],char_samui:[50,999],char_omoi:[62,999],char_karui:[62,999],char_toroi:[24,62],char_byakuren_mizukage:[-48,20],char_gengetsu_hozuki:[-26,32],char_third_mizukage:[2,62],char_yagura_karatachi:[42,77],char_chojuro:[59,999],char_jinin_akebino:[30,72],char_fuguki_suikazan:[28,70],char_kushimaru_kuriarare:[38,76],char_jinpachi_munashi:[28,64],char_ameyuri_ringo:[41,78],char_ao:[32,79],char_zabuza_momochi:[48,75],char_juzo_biwa:[34,68],char_utakata:[52,78],char_reto_kazekage:[-46,14],char_shamon_kazekage:[-28,28],char_chiyo:[4,78],char_sasori:[42,78],char_pakura:[14,56],char_baki:[45,999],char_maki_suna:[52,999],char_yashamaru:[42,68],char_deidara:[59,78],char_roshi:[26,78],char_han_iwa:[32,78],char_akatsuchi:[59,999],char_gari:[30,68],char_naruto_uzumaki:[62,999],char_butsuma_senju:[-56,6],char_tajima_uchiha:[-56,6],char_kagami_uchiha:[6,36],char_homura_mitokado:[6,98],char_koharu_utatane:[6,98],char_might_guy:[48,999],char_sakura_haruno:[62,999],char_rock_lee:[61,999],char_yamato:[52,999],char_anko_mitarashi:[50,999],char_ibiki_morino:[47,999],char_iruka_umino:[51,999],char_izumi_uchiha:[57,70],char_dan_kato:[21,48],char_yahiko:[44,61],char_konan:[44,79],char_kabuto_yakushi:[55,999],char_kakuzu:[-13,78],char_hidan:[56,78],char_ashina_uzumaki:[-54,42]};
var CANON_EV=[{y:62,t:'The Nine-Tails attacks Konoha. The Fourth Hokage seals the beast at the cost of his life.',v:'village_konoha',tr:30},
 {y:70,t:'The Uchiha Massacre: the Uchiha clan is struck down in a single night. Konoha is shaken.',v:'village_konoha',cl:'clan_uchiha',tr:90},
 {y:75,t:'The Chūnin Exams end in Orochimaru’s invasion; the Third Hokage falls defending Konoha.',v:'village_konoha',tr:20},
 {y:79,k:'pain',t:'Pain’s assault levels Konoha.',v:'village_konoha',tr:40},{y:79,k:'ww4',t:'The Fourth Great Ninja War begins. Every nation sends its shinobi to the front.',tr:25},
 {y:44,t:'The Second Shinobi World War breaks out between the great villages.',tr:15},{y:52,t:'The Third Shinobi World War begins. Soldiers are young and the villages are desperate.',tr:15}];
function curYear(s){s=s||S;return (s.by!=null?s.by:BIRTH_DEFAULT)+s.age;}
function eraName(y){if(y>=0&&wsDiverged())return 'Warring States · Unbroken clans';var n=ERAS[0][1];ERAS.forEach(function(e){if(y>=e[0])n=e[1];});return n;}
function charAliveIn(c,y){return canonAlive(c,y);}
function charAgeIn(c,y){var t=TL[c.id||c];return t?y-t[0]:null;}
/* meetable: alive that year and old enough to be a person you can talk, fight or befriend (7+) */
function charMeetable(c,y){y=y==null?curYear():y;var id=c&&c.id?c.id:c,t=TL[id];if(!t)return false;if(window.WLEDGER&&window.WLEDGER.isDead(id,y))return false;return y>=t[0]+7&&canonAlive(id,y);}
function whCanonEvOK(e){ // canon events naming a Kage hold only while the saved history agrees (e.g. Minato as Fourth, Hiruzen as Third)
  if(!e.v||!whDiv(e.v))return true;var m=String(e.t).match(/(First|Second|Third|Fourth|Fifth|Sixth|Seventh) (Hokage|Kazekage|Mizukage|Raikage|Tsuchikage)/);if(!m)return true;
  var L=(P4.wh.line(e.v)||[]).filter(function(x){return x.t&&x.t.indexOf(m[1]+' '+m[2])===0;});
  if(!L.length)return false;var want={62:'char_minato_namikaze',75:'char_hiruzen_sarutobi'}[e.y];
  return L.some(function(x){return want?x.id===want:(x.canon&&e.y>=x.from&&(x.to==null||e.y<=x.to));});}
function yearEvents(){
  if(!S)return;var y=curYear();
  CANON_EV.forEach(function(e){if(e.y!==y)return;if(e.v&&S.village!==e.v&&!(e.cl&&S.clan===e.cl))return;
    if(!whCanonEvOK(e))return;   // v0.2.26: canon Kage events only if that Kage really held the seat
    log('📅 Year '+y+': '+e.t,'bad');S.trauma=Math.max(S.trauma,(e.cl&&S.clan===e.cl)?e.tr:Math.min(e.tr,45));});
}

var S = null, modalQ = [], modalOn = false, tab = 'life';
var HEADLESS = (typeof window.SL_HEADLESS !== 'undefined') && window.SL_HEADLESS;

function $(id){return document.getElementById(id);}
function R(){return Math.random();}
function ri(a,b){return a+Math.floor(R()*(b-a+1));}
function pickA(a){return a[Math.floor(R()*a.length)];}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function logHTML(t){return esc(t).replace(/&lt;(\/?b)&gt;/g,'<$1>');}
function fmt(n){return Math.round(n).toLocaleString('en-US');}
function vname(v){return (VILLAGES[v]||{n:v}).n;}
function cname(id){if(!id)return 'No clan';return id==='clanless'?'Clanless':(CLAN[id]?CLAN[id].name:id);}
function short(id){return String(id||'').replace(/^clan_/,'').replace(/^village_/,'');}
function aliasClan(id){return id==='clan_kazekage_family'?'clan_sabaku':id;}
function remapLife(s){
  if(!s)return s;
  libRegister(s); // p2b: recreate adapted library nodes before unknown ids are dropped
  if(typeof s.merit!=='number')s.merit=0; // p2d
  function blood(b){if(!b||!b.clan_kazekage_family)return b;b.clan_sabaku=(b.clan_sabaku||0)+b.clan_kazekage_family;delete b.clan_kazekage_family;return b;}
  function elig(e){if(!e||e.clan_kazekage_family===undefined)return e;if(e.clan_sabaku===undefined)e.clan_sabaku=e.clan_kazekage_family;delete e.clan_kazekage_family;return e;}
  if(s.clan==='clan_kazekage_family')s.clan='clan_sabaku';
  if(NOBORUTO_CLANS.indexOf(s.clan)>=0)s.clan='clanless'; // v0.3.6: Boruto-only clans removed
  if(s.kg)NOBORUTO_KG.forEach(function(k){delete s.kg[k];if(s.eyeTaken)delete s.eyeTaken[k];if(s.mast)delete s.mast['eye:'+k];});
  ['family','kids'].forEach(function(f){(s[f]||[]).forEach(function(x){if(x&&NOBORUTO_CLANS.indexOf(x.clan)>=0)x.clan='clanless';});});if(s.partner&&NOBORUTO_CLANS.indexOf(s.partner.clan)>=0)s.partner.clan='clanless';
  if(s.tree)Object.keys(s.tree).forEach(function(id){if(NOBORUTO_CLANS.indexOf(s.tree[id].clan)>=0)s.tree[id].clan='clanless';});
  if(s.rel)NOBORUTO_CLANS.forEach(function(c){delete s.rel[c];});if(s.npc)Object.keys(s.npc).forEach(function(id){if(NOBORUTO_RX.test(id))delete s.npc[id];});
  blood(s.blood); elig(s.eligible);
  if(s.rel&&s.rel.clan_kazekage_family){s.rel.clan_sabaku=(s.rel.clan_sabaku||0)+s.rel.clan_kazekage_family;delete s.rel.clan_kazekage_family;}
  function one(f){if(!f)return;if(f.clan==='clan_kazekage_family')f.clan='clan_sabaku';blood(f.blood);elig(f.eligible);}
  (s.family||[]).forEach(one);(s.kids||[]).forEach(one);one(s.partner);
  if(s.tree)Object.keys(s.tree).forEach(function(id){if(s.tree[id].clan==='clan_kazekage_family')s.tree[id].clan='clan_sabaku';});
  // Learned ids this clan cannot resolve (old Kazekage Family nodes): refund the cost, then drop them.
  if(s.learned){
    Object.keys(s.learned).forEach(function(id){
      if(!s.learned[id]){delete s.learned[id];return;}
      if(nodeForClan(s.clan,id))return;
      s.sp=(s.sp||0)+orphanCost(id);
      delete s.learned[id];
      if(s.prac)delete s.prac[id];
    });
  }
  jfMigrate(s);
  return s;
}
function nodeForClan(clan,id){
  var c=CLAN[clan];
  if(c){for(var i=0;i<c.nodes.length;i++)if(c.nodes[i].id===id)return c.nodes[i];}
  var o=OPEN_BY_ID[id];
  return o&&o.src!==clan?o:null;
}
function orphanCost(id){
  for(var i=0;i<D.clans.length;i++){var ns=D.clans[i].nodes||[];for(var j=0;j<ns.length;j++)if(ns[j].id===id)return ns[j].sp_cost||1;}
  if(OPEN_BY_ID[id])return OPEN_BY_ID[id].sp_cost||1;
  return 1;
}
function save(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(S));save.bad=0;return true;}catch(e){saveFailed(e);return false;}}
/* a failed save is never silent: say it once, then keep a short reminder until saving works again */
function saveFailed(e){
  var first=!save.bad;save.bad=1;if(HEADLESS)return;
  if(first)queueModal({title:'⚠️ Your game could not be saved',text:'Your browser refused to store this life'+(e&&/quota/i.test(e.name||'')?' because its storage is full':'')+'. Free some space or delete an old save, then play on. Until it works, closing the page loses your latest progress.',choices:[{text:'OK'}]});
  else toast('⚠️ Not saved');
}
function toast(t){if(HEADLESS)return;var el=$('toast');el.textContent=t;el.style.display='block';clearTimeout(toast._t);toast._t=setTimeout(function(){el.style.display='none';},2200);}
function log(text,cls,group){S.lc=(S.lc||0)+1;S.log.push({a:S.age,t:text,c:cls||''});if(group)S.log[S.log.length-1].group=group;if(S.log.length>400)S.log.splice(0,S.log.length-400);}

/* ---------- character creation ---------- */
function baseState(name,clan,village){
  return {v:2,name:name,clan:clan,village:village,age:0,alive:true,health:100,happiness:70,rep:5,ryo:200,
    stats:{},level:1,xp:0,sp:0,pv:3,tp:PROG.trainPts,rank:'child',learned:{},kg:{},destiny:{},mk:null,rel:{},npc:{},family:[],flags:{},done:{},
    log:[],injuries:[],missions:{D:0,C:0,B:0,A:0,S:0},actions:4,talents:[],purity:0,blood:{},eligible:{},traits:[],cause:'',
    by:BIRTH_DEFAULT,kills:0,strain:0,blind:false,trauma:0,examTried:0,born:Date.now(),
    gen:1,lineage:'L'+Math.floor(R()*1e9).toString(36),partner:null,kids:[],cands:[],tree:{},myNode:null,autoCombat:false,combats:{w:0,l:0,f:0}};
}
function newLife(o){
  var c = CLAN[o.clan], fam=c.fam||{};
  S = baseState(o.name,o.clan,o.village); fixName(); if(o.by!=null)S.by=Math.max(-56,o.by);
  if(o.generation)S.generation=o.generation;
  if(S.by<0)S.ws={on:1}; S.sex=o.sex==='f'?'f':o.sex==='m'?'m':(R()<0.5?'f':'m');
  var both = o.clan!=='clanless' && R()<(fam.p_both!=null?fam.p_both:0.6);
  S.purity = o.clan==='clanless'?0:(both?100:60);
  if(o.clan!=='clanless')S.blood[o.clan]=S.purity;
  STATS.forEach(function(k){S.stats[k]=clamp(ri(20,40)+((c.mods||{})[k]||0),5,60);});
  (c.talents||[]).forEach(function(t){if(R()<(t.chance||0)){S.talents.push(t);}});
  S.rel[S.clan]=40; S.rel[S.village]=20;
  if(c.rival&&c.rival.clan){S.rel[c.rival.clan]=-Math.round((c.rival.intensity||50)/2);}
  makeFamily();
  rollBirthTraits(S.clan,S.traits,S.purity>=100?2:1,S.stats);
  S.destiny=rollDestinyFor(S.blood,S.eligible);
  var natTop=Object.keys(c.natures||{}).sort(function(a,b){return c.natures[b]-c.natures[a];})[0];
  S.nature = natTop && R()<(c.natures[natTop]||0)?natTop:pickA(['fire','water','wind','earth','lightning']);
  famInit();
  log('📅 You were born a '+PN(S).boy+' in year '+S.by+' ('+eraName(S.by)+').','info');
  log('You were born '+(o.clan==='clanless'?'without a clan':'into the '+c.name+' clan')+' in '+vname(o.village)+'. Your name is '+o.name+'.','info');
  if(S.talents.length)log('Natural talents: '+S.talents.map(function(t){return t.name;}).join(', ')+'.','good');
  if(S.traits.length)log('Birth traits: '+S.traits.map(traitName).join(', ')+'.','info');
  log('Chakra nature leaning: '+S.nature+'.','info');
  if(c.rival&&c.rival.clan){var _ro=(S.by<0||/simulator-original|the sim ties/i.test(c.rival.origin||''))?'':(' '+c.rival.origin);log('Your clan has a bitter feud with the '+cname(c.rival.clan)+'.'+_ro,'bad');}
  if(window.earlyBirth)earlyBirth();
  if(window.WLEDGER)window.WLEDGER.ensure(S);
  save(); render();
}
function fixName(){var n=surname(),e=' '+n;if(n&&S.name.length>e.length&&S.name.slice(-e.length).toLowerCase()===e.toLowerCase())S.name=S.name.slice(0,-e.length);} // “Kaede Namikaze” of the Namikaze is Kaede
function surname(){return S.clan==='clanless'?'':CLAN[S.clan].name;}
function makeFamily(){
  var sn = surname();
  S.family.push({id:'f_father',sex:'m',name:nameFor('m')+(sn?' '+sn:''),role:'Father',age:ri(24,38),alive:true,rel:ri(50,90)});
  S.family.push({id:'f_mother',sex:'f',name:nameFor('f')+(sn?' '+sn:''),role:'Mother',age:ri(22,36),alive:true,rel:ri(55,95)});
  var n=ri(0,2);
  for(var i=0;i<n;i++){var older=R()<0.6,sx=R()<0.5?'f':'m';S.family.push({id:'f_sib'+i,sex:sx,name:nameFor(sx)+(sn?' '+sn:''),role:(older?'Older ':'Younger ')+PN({sex:sx}).bro,age:older?ri(2,8):0,alive:true,rel:ri(40,90),sib:true,born:older?0:ri(1,6)});}
  S.family.forEach(function(f){if(f.born){f.age=-f.born;}});
}
function mult(a,pur){var m=1;(a.modifiers||[]).forEach(function(md){var f=String(md.factor||''),x=/purity\s*>=\s*(\d+)/.exec(f);if(x&&pur>=+x[1])m*=md.multiplier||1;});return m;}
/* v0.2.4: higher lifetime odds for clan members (before purity/parent modifiers). Old values are the data.js chance_lifetime. Rarest (Rinnegan, Tenseigan, Mokuton, Eternal MK) stay very rare. */
var KG_LIFE={kg_sharingan:0.9,kg_sand_release:0.95,kg_gold_dust:0.012,kg_magnet_release:0.40,kg_byakugan:0.99,kg_tenseigan:0.40,kg_rinnegan:0.40,kg_smoke:0.95,kg_kurama_vision:0.85,kg_shikotsumyaku:0.95,kg_hydrification:0.95,kg_ice_release:0.95,kg_ketsuryugan:0.45,kg_lava_release:0.45,kg_boil_release:0.45,kg_mokuton:0.17,kg_tsunami_release:0.17,kg_vitality_release:0.17};
/* v0.2.27: rare Kekkei Genkai less rare (Tiku: "make Mangekyō and Kekkei Genkai less rare"). Old KG_LIFE: magnet 0.12, rinnegan 0.0006, mokuton 0.002, tsunami 0.005, vitality 0.006.
   Rare awakened-later bloodlines used to need their stat conditions and then rolled max(per*8, 0.15) a year, so Senju bloodlines almost never showed.
   Now a destined carrier awakens one from age 10 at KG_RARE_YEAR a year, without the stat conditions. Canon gates stay: Tenseigan still needs a matured
   Byakugan, Gold Dust still needs Sand or Magnet Release, Mangekyō still needs a 3-tomoe Sharingan. Old saves keep the destiny they rolled at birth. */
var KG_RARE_YEAR=0.35;
var KG_EVENT={kg_magnet_release:0.12,kg_rinnegan:0.0006,kg_mokuton:0.002,kg_tsunami_release:0.005,kg_vitality_release:0.006,kg_tenseigan:0.0006}; // v0.2.27: pre-v0.2.27 KG_LIFE values
var KG_RARE={kg_mokuton:1,kg_tsunami_release:1,kg_vitality_release:1,kg_magnet_release:1,kg_gold_dust:1,kg_rinnegan:1,kg_tenseigan:1};
var MK_TRIGGER=0.55; // the chance when somebody close to a 3-tomoe Uchiha dies
/* Only losing somebody close opens the Mangekyō (or a scene that is about it), never a lost mission or a dead beast.
   S.mkC: the people close to you who were alive last time. */
function mkClose(){var o={},fam=(S.family||[]).concat(S.kids||[],S.partner?[S.partner]:[]);
  fam.forEach(function(f){if(f&&f.id&&f.alive!==false&&(f.rel||0)>=50)o['f:'+f.id]=f.name;});
  Object.keys(S.npc||{}).forEach(function(id){var n=S.npc[id],c=CHAR[id];if(n&&c&&(n.rel||0)>=60&&!mkGone('c:'+id))o['c:'+id]=c.name;});return o;}
function mkGone(k){var id=k.slice(2);
  if(k[0]==='f'){var f=(S.family||[]).concat(S.kids||[],S.partner?[S.partner]:[]).filter(function(x){return x&&x.id===id;})[0];return !!f&&f.alive===false;}
  return typeof TL!=='undefined'&&!!TL[id]&&curYear()>=TL[id][0]&&!canonAlive(id,curYear());}
function mkGrief(){var was=S.mkC||{},lost=null;Object.keys(was).forEach(function(k){if(mkGone(k))lost=was[k];});S.mkC=mkClose();return lost;}
/* roll which Kekkei Genkai this person may awaken, from every bloodline they carry (purity >= 20) */
function rollDestinyFor(blood,eligible){
  var out={};
  Object.keys(blood).forEach(function(cid){
    var pur=blood[cid]; if(pur<20||!CLAN[cid])return;
    if(eligible&&eligible[cid]===false)return;
    if(cid==='clan_senju'){
      var sjPool=SJ_KGS.filter(function(k){return !!D.kgs[k];});
      if(sjPool.length){
        var sjPick=sjPool[Math.floor(R()*sjPool.length)];
        var sjAw=(CLAN[cid].awakening||[]).filter(function(a){return a.kg_id===sjPick;})[0]||{};
        out[sjPick]={per:Math.max(sjAw.chance_per_trigger||0.25,0.25),cond:sjAw.conditions||[],guaranteed:1};
      }
      return;
    }
    var aw=(CLAN[cid].awakening||[]).filter(function(a){return a.kg_id&&D.kgs[a.kg_id];});
    aw.forEach(function(a){
      if(a.kg_id==='kg_mangekyo_sharingan'||a.kg_id==='kg_eternal_mangekyo_sharingan')return; // rolled later from triggers
      var p=Math.min(0.99,(KG_LIFE[a.kg_id]!=null?KG_LIFE[a.kg_id]:(a.chance_lifetime||0))*mult(a,pur));
      if(cid==='clan_otsutsuki'&&(a.kg_id==='kg_rinnegan'||a.kg_id==='kg_tenseigan'))p*=0.6; // v0.2.27: Ōtsutsuki can get either, so each is lower and 'one of them' lands near the others
      if(R()<p){
        out[a.kg_id]={per:a.chance_per_trigger||0.3,cond:a.conditions||[]};
      }
    });
  });
  return out;
}

/* ---------- KG helpers ---------- */
function hasKG(id){return !!S.kg[id];}
/* A Sharingan always opens with its first tomoe. The data's stage 0 (red, but empty) only survives in older lives, which catch up here. */
function firstTomoe(s){var k=s&&s.kg&&s.kg.kg_sharingan,t=D.kgs.kg_sharingan.stages[1].th;if(k&&!(k.stage>=1)){k.stage=1;k.mastery=Math.max(k.mastery||0,t);}}
function kgStage(id){return S.kg[id]?S.kg[id].stage:-1;}
// Procedural versions of the awakening previews. No media downloads or game RNG.
var kgAwakenHTML = (function () {
  'use strict';
  const colors = {
    ice_release:'5ad5ff', mokuton:'62e289', lava_release:'ff5e19', storm_release:'a772ff',
    adamantine_chains:'ff7836', heal_bite:'49ffa6', tsunami_release:'50baff', vitality_release:'a7ff54',
    sand_release:'ecaa65', gold_dust:'ffcf38', magnet_release:'ff496a', smoke:'adb4cd',
    kurama_vision:'fb559b', shikotsumyaku:'ffdebc', hydrification:'24eaff', boil_release:'afffea',
    explosion_release:'ff5525', dust_release:'ffdfdf', swift_release:'8cfcff', scorch_release:'ff9c22',
    crystal_release:'ef50e0', exp_shirogane:'adfbff', exp_hoshikawa:'b499ff', exp_amakiri:'97cfef',
    exp_asagiri:'5afdc6', exp_tsukishiro:'ffe9ac', exp_aokawa:'37bbff', exp_tsuchimori:'c88966',
    exp_kisaragi:'e385ff', exp_kurogane:'ff7240', exp_misora:'46ffbf'
  };
  const tag = 'shindai-awakening';
  if (typeof window==='undefined' || !window.customElements) return function(){return '';};
  const {sin,cos,abs,min,max,PI} = Math, tau=2*PI;
  const polar = (r,a)=>[r*cos(a),r*sin(a)];
  const clamp = x=>max(0,min(1,x));
  const points = (n,f)=>Array.from({length:n},(_,i)=>f(i));
  const path = (f,n=60)=>points(n+1,i=>f(i/n));
  const has = key=>Object.prototype.hasOwnProperty.call(colors,key);

  function draw(ctx,key,rgb,t) {
    const u=min(t/1.1,1), g=min(1,u*1.6), angle=(1-u)**2*4+t*.16;
    const flash=Math.exp(-(((t-.64)/.2)**2));
    let seed=45;
    function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
    function tint(k){return 'rgb('+rgb.map(c=>min(255,Math.round(c*k+max(0,k-1)*180))).join(',')+')';}
    function trace(list) {
      ctx.beginPath();ctx.moveTo(...list[0]);
      for(let i=1;i<list.length;i++) ctx.lineTo(...list[i]);
    }
    function line(list,k=1,w=2){trace(list);ctx.lineWidth=w;ctx.strokeStyle=tint(k);ctx.stroke();}
    function poly(list,k){trace(list);ctx.fillStyle=tint(k);ctx.fill();}
    function circle(x,y,r,k,w=2) {
      ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.strokeStyle=tint(k);ctx.lineWidth=w;ctx.stroke();
    }
    function ring(r,k,w=1){circle(0,0,r,k,w);}
    ctx.clearRect(-180,-150,360,300);
    ctx.lineJoin='round';
    ring(107,.54);ring(102,.28);
    if(u<1)ring(76+70*u,1-u);
    for(let n=0;n<48;n++){
      const b=n*PI/24+angle;
      line([polar(103,b),polar(n%6===0?111:106,b)],1.2,1);
    }
    ctx.save();
    if(key!=='adamantine_chains' && key!=='mokuton')ctx.scale(g,g);
    switch(key){
      case 'ice_release':
        for(let n=0;n<6;n++){
          const b=n*PI/3-angle;
          const ice=(x,y)=>polar(Math.hypot(x,y),b+Math.atan2(y,x));
          for(const s of [-1,1]){
            poly([[0,0],ice(39,14*s),ice(94,0)],s===1?1.16:.43);
            for(const x of [36,56])line([ice(x,0),ice(x+16,20*s)],1.5,3);
          }
          line([[0,0],ice(94,0)],1.7);
        }
        ring(20,1.7,3);break;
      case 'mokuton':{
        function branch(x,y,b,l,n,start){
          const [dx,dy]=polar(l*clamp((t-start)*6),b);
          line([[x,y],[x+dx,y+dy]],1.3-n*.13,1+Math.floor(n*n/3));
          if(n){
            for(const s of [-1,1])branch(x+dx,y+dy,b+s*(.32+.53*random()),l*.74,n-1,start+.12);
          }else{
            const a=b+.14*sin(t*4+x), len=15*clamp((t-.61)*4);
            const leaf=(k,h)=>[x+len*k*cos(a+h),y+len*k*sin(a+h)];
            for(const s of [-1,1])poly([[x,y],leaf(.55,.53*s),leaf(1,0)],s===1?1.35:.76);
          }
        }
        branch(0,54,-PI/2,43,5,0);
        for(const s of [-1,1])for(let k=0;k<3;k++)line([[0,38],[s*(9+k*4),56],[s*(42-k*14)*g,67+k*10]],1,3);
        break;
      }
      case 'lava_release':
        for(let n=0;n<17;n++){
          const b=n*tau/17+angle*.22;
          line([polar(24,b),polar(65+random()*34,b+.19)],.8,3);
        }
        for(let k=0;k<9;k++){
          const flame=(r,h)=>polar(r,k*tau/9+angle+h+.09*sin(t*5+k+r*.05));
          poly([flame(15,0),flame(63,.02),flame(93,.78),flame(62,.4),flame(32,.65)],.94);
          poly([flame(18,0),flame(55,.15),flame(80,.56),flame(44,.43)],1.5);
        }
        for(let n=38;n;n--)ring(n,.77+(38-n)/35,2);
        break;
      case 'storm_release':
        seed=Math.floor(t*10);
        for(let n=0;n<5;n++){
          const b=angle+n*PI*.4, arc=points(12,k=>polar(k*9,b+.05*k+random()*.34-.17));
          line(arc,.85,5);line(arc,1.85,2);
          line([arc[5],polar(61,b-.1),polar(79,b-.08)],1.55,1);
        }
        ring(24,1.5,3);
        poly([[-4,-18],[13,-18],[3,-3],[12,-3],[-10,20],[-3,4],[-13,4]],1.85);
        break;
      case 'adamantine_chains':
        for(const s of [-1,1])for(let h=-21;h<=21;h++){
          const X=21*h+s*((1-g)*185+12*sin(5*t));
          if(abs(X)>390)continue;
          const link=path(v=>{
            const x=X+14*cos(v*tau), y=(h%2?4:10)*sin(tau*v)+11*sin(X*.04+t*3)*(1-.8*g);
            return [.707*(x-y),s*.707*(x+y)];
          },28);
          line(link,.75,6);line(link,1.65,2);
        }
        break;
      case 'heal_bite':
        for(const b of [angle,angle+PI/2])poly([-.29,.29,PI-.29,PI+.29].map(v=>polar(52,b+v)),1.3);
        for(const s of [-1,1])for(let h=0;h<6;h++)circle(s*62*cos(h*.33-.82),74*sin(h*.33-.82),3+h%2,1.35,4);
        break;
      case 'vitality_release':
        for(let h=0;h<7;h++)line(path(v=>polar(84*sin(PI*v),angle+h*tau/7+.45*sin(v*tau))),1.25,3);
        ring(22,1.6,4);break;
      case 'tsunami_release':
      case 'smoke':{
        const arms=key==='smoke'?3:5;
        for(let h=0;h<arms;h++)for(let l=0;l<5;l++)
          line(path(v=>polar(9+v*80,angle+h*tau/arms+v*(arms===5?2:4)+l*.057+.1*sin(t*4+v*6))),1.45-l*.21,3);
        break;
      }
      case 'sand_release':
      case 'gold_dust':
        for(let h=0;h<490;h++){
          const b=random()*tau,r=Math.sqrt(random())*90;
          let [x,y]=polar(r,b+.4*t);
          if(key==='sand_release')y=y*.47+19*sin(x*.05+t*3+y*.015)+20;
          else [x,y]=polar(r*(.73+.27*cos(5*b)),b+angle);
          circle(x,y,.5+random()*1.9,.42+random()*1.13,2);
        }
        if(key==='sand_release'){
          for(let l=0;l<3;l++)line(path(v=>[v*166-83,l*8-36+14*sin(v*5+t*3)]),1.1,2);
        }else ring(32,1.25);
        break;
      case 'magnet_release':
        for(const s of [-1,1]){
          line(path(v=>polar(58,s*(v*PI/2)+angle)),1,10);
          line([polar(58,angle+s*PI/2),polar(83,angle+s*2.35)],1.5,10);
        }
        for(let l=0;l<3;l++)line(path(v=>polar(21+l*10,angle-2.6+5.2*v)),.85,2);
        break;
      case 'kurama_vision':
        for(let l=0;l<7;l++)line(path(v=>polar(33+55*abs(sin(v*PI*3))**4,angle+v*tau+l*.11)),1.3-l*.12);
        ring(20,1.6,4);break;
      case 'shikotsumyaku':
        for(let h=0;h<10;h++){
          const b=h*PI/5+angle;
          for(const s of [-1,1])poly([polar(12,b),polar(37,b+s*.24),polar(h%2?92:64,b)],s<0?.65:1.36);
        }
        ring(24,1.2,5);break;
      case 'hydrification':
      case 'exp_asagiri':{
        const single=key==='hydrification';
        for(let h=0;h<(single?1:5);h++)line(path(v=>{
          const x=sin(v*tau)*(1-cos(v*tau))*.53,y=-cos(v*tau);
          return single?[64*x,74*y]:polar(49+26*y,angle+h*PI*.4+x*.5);
        }),1.4,4);
        if(single)line(path(v=>polar(32,v*1.6+.5+angle+sin(t)*.5)),1.4,5);
        else ring(13,1.6,3);
        break;
      }
      case 'boil_release':
        for(let h=0;h<18;h++){
          const f=(random()+t*.53)%1;
          circle(random()*110-55+sin(t*3+h)*9,72-f*140,4+12*f,1.6-f);
        }
        for(let h=0;h<3;h++)line(path(v=>[(h-1)*34+sin(v*7+t*4)*10,60-134*v]),1.1,3);
        break;
      case 'explosion_release':
        for(let h=0;h<16;h++){
          const b=angle+tau*h/16;
          poly([polar(15,b-.5),polar(55+random()*39,b),polar(15,b+.5)],.65+random()*.65);
        }
        ring(28,1.4,3);break;
      case 'scorch_release':
        for(let h=0;h<3;h++){
          const [x,y]=polar(48,angle+tau*h/3);
          for(let r=26;r;r--)circle(x,y,r,1.65-r/27);
        }
        ring(83,1.4,3);break;
      case 'dust_release':
      case 'exp_amakiri':{
        const n=key==='dust_release'?6:3;
        for(let l=0;l<3;l++){
          const p=points(n,h=>polar(88-l*17,angle+h*tau/n));
          line([...p,p[0]],1.4-.3*l,3);
          if(n===6)for(let h=0;h<n;h+=2)line([[0,0],p[h]],1.2);
          else line([[-86,12],[0,0],[83,l*19-33]],1.5-l*.28,3);
        }
        break;
      }
      case 'swift_release':
        for(let h=0;h<5;h++){
          const x=56-abs(h-2)*16+13*sin(t*6-h),y=(h-2)*24;
          poly([[-68,y+6],[x,y-8],[x+18,y],[x,y+8]],1.4-h*.13);
        }
        break;
      case 'crystal_release':
      case 'exp_shirogane':{
        const crystal=key==='crystal_release';
        for(let h=0;h<(crystal?5:10);h++){
          const b=crystal?(h-2)*.49-PI/2:angle+h*PI/5,L=crystal?94-abs(h-2)*12:54+random()*40;
          for(const s of [-1,1])poly([polar(12,b),polar(L*.74,b+s*.21),polar(L,b)],s===1?1.24:.49);
          line([polar(12,b),polar(L,b)],1.5,1);
        }
        break;
      }
      case 'exp_hoshikawa':{
        const p=points(7,h=>polar(83,angle+h*6*PI/7));
        line([...p,p[0]],1.1);
        p.forEach(([x,y],h)=>circle(x,y,5+2*sin(h+t*6),1.6,8));
        break;
      }
      case 'exp_tsukishiro':
        circle(0,-11,67,1.25,12);
        ctx.globalCompositeOperation='destination-out';
        ctx.beginPath();ctx.arc(27.5,-32.5,57.5,0,tau);ctx.fill();
        ctx.globalCompositeOperation='source-over';
        for(let h=0;h<5;h++)line(path(v=>[(v-.5)*(125-16*h),47+h*8+3*sin(v*10+t*4)]),1.4-h*.17);
        break;
      case 'exp_aokawa':
        for(let h=0;h<6;h++){
          const f=(t*.35+h/6)%1;
          line(path(v=>[90*f*cos(v*tau),54*f*sin(v*tau)+15]),1.65*(1-f),3);
        }
        break;
      case 'exp_tsuchimori':
      case 'exp_kurogane':
        for(let h=0;h<7;h++){
          const [x,y]=h?polar(53,h*PI/3+angle):[0,0];
          const r=key==='exp_kurogane'?26:24*(.65+.35*sin(t*4+h));
          const p=points(6,b=>[x+r*cos(b*PI/3+angle),y+r*sin(b*PI/3+angle)]);
          if(key==='exp_tsuchimori')poly(p,.6+h*.09);
          line([...p,p[0]],1.25);
        }
        break;
      case 'exp_kisaragi':
        for(let h=-10;h<=10;h++){
          const y=8+56*(1-abs(h)/11)*abs(sin(h*.51+t*4));
          line([[8*h,-y],[8*h,y]],1.3,4);
        }
        break;
      case 'exp_misora':
        for(let h=0;h<44;h++){
          const x=3.6*h-77,y=24*sin(h*.15+t*3);
          line([[x,y-40-14*sin(h*.4+t)],[x,y+34]],.45+.56*cos(h*.16+t)**2);
        }
        line(path(v=>[155*v-77,34+24*sin(v*6.45+t*3)]),1.6,3);
        break;
    }
    ctx.restore();
    seed=35;
    for(let n=0;n<58;n++){
      const b=random()*tau+t*.18,f=(random()+t*.39)%1,r=112+f*72;
      line([polar(r,b),polar(r+2+flash*10,b)],(1-f)*(.52+flash),1+n%2);
    }
  }

  if(!window.customElements.get(tag))window.customElements.define(tag,class extends HTMLElement {
    connectedCallback(){
      const key=this.getAttribute('data-art');
      if(!has(key))return;
      const replay=!!this.closest('[data-stage]');
      const reduced=window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if(!replay&&(reduced||typeof EYEFX!=='undefined'&&EYEFX&&!EYEFX.on()))return;
      const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
      if(!ctx)return;
      const box=document.createElement('dialog'), title=document.createElement('div'),btn=document.createElement('button');
      this.overlay=box;
      box.style.cssText='position:fixed;inset:0;margin:0;padding:0;border:0;width:100vw;height:100dvh;max-height:none;max-width:none;overflow:hidden;background:#05050a;color:white';
      canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block';
      const label=(D.kgs['kg_'+key]||D.kgs[this.dataset.kg]||{}).name||key.replaceAll('_',' ');
      box.setAttribute('aria-label',label);
      title.style.cssText='position:absolute;left:4%;right:4%;bottom:10%;font:bold clamp(18px,5vw,36px) Georgia;letter-spacing:1px;color:#ffe7b3;text-align:center;text-shadow:0 2px 6px black;pointer-events:none';
      title.textContent=label;
      btn.textContent='Skip  ›';btn.style.cssText='position:absolute;right:12px;top:max(10px,env(safe-area-inset-top));padding:14px 18px;font:15px system-ui;color:#eee;background:#1119;border:1px solid #fff4;border-radius:26px';
      box.append(canvas,title,btn);document.body.appendChild(box);
      const stop=()=>{cancelAnimationFrame(this.raf);clearTimeout(this.timer);box.remove();};
      box.onclick=stop;box.oncancel=stop;box.showModal();
      const rgb=colors[key].match(/../g).map(s=>parseInt(s,16));
      const start=performance.now();let last=-100;
      const frame=now=>{
        const elapsed=max(0,now-start);
        if(elapsed-last>=32||!last){
          last=elapsed;
          const dpr=min(window.devicePixelRatio||1,2),w=Math.ceil(box.clientWidth*dpr),h=Math.ceil(box.clientHeight*dpr);
          if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
          const t=reduced?1.6:min(elapsed,3400)/1000,s=min(w/310,h/322);
          ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,w,h);
          ctx.setTransform(s,0,0,s,w/2,h*.46);ctx.save();
          draw(ctx,key,rgb,t);
          ctx.restore();
          ctx.globalCompositeOperation='lighter';
          const radius=Math.hypot(w,h)/s;
          for(let j=0;j<125;j++){
            const angle=j*2.39996+.06*t,f=(j*.618+t*.29)%1,r=105+f*radius*.54;
            ctx.beginPath();ctx.moveTo(r*cos(angle),r*sin(angle));ctx.lineTo((r+2+j%13)*cos(angle),(r+2+j%13)*sin(angle));
            ctx.lineWidth=.4+j%3*.45;ctx.strokeStyle='rgba('+rgb.join(',')+','+(.55*sin(f*PI))+')';ctx.stroke();
          }
          ctx.globalCompositeOperation='source-over';
          canvas.style.opacity=String(min(1,(3500-elapsed)/340));
        }
        if(!reduced&&elapsed<3450)this.raf=requestAnimationFrame(frame);
      };
      frame(start);this.timer=setTimeout(stop,reduced?1800:3500);
    }
    disconnectedCallback(){cancelAnimationFrame(this.raf);clearTimeout(this.timer);if(this.overlay)this.overlay.remove();}
  });
  return function(id){
    if(typeof id!=='string'||!id.startsWith('kg_'))return '';
    const key=id==='kg_wood_release'?'mokuton':id.slice(3);
    if(!has(key))return '';
    return '<shindai-awakening aria-hidden="true" data-art="'+key+'" data-kg="'+id+'" style="display:none"></shindai-awakening>';
  };
})();

function awaken(id,why){
  if(hasKG(id)||!D.kgs[id])return false;
  S.kg[id]={stage:0,mastery:0};firstTomoe(S);
  var k=D.kgs[id];
  log('✨ '+(why?why+' ':'')+'You awakened the '+k.name+(k.jp?' ('+k.jp+')':'')+'!','kg');
  S.rep+=3; S.happiness=clamp(S.happiness+8,0,100);
  if(typeof tlAdd==='function')tlAdd('✨ Awakened the '+k.name+(why?': '+why:'')+'','kg'); // v0.5.39: every awakening says how it happened
  if(id==='kg_mangekyo_sharingan'){assignMangekyo(why);window.Shock?.committed();return true;}
  window.Shock?.committed();
  if(window.Shock?.fighting())return true; // the existing skippable cast overlay plays on the battlefield
  var _awHtml=(id==='kg_eternal_mangekyo_sharingan')&&typeof mkuAwakenHTML==='function'?mkuAwakenHTML(S.mk&&S.mk.set,true):kgAwakenHTML(id);queueModal({title:'✨ '+k.name+' awakened',html:_awHtml,text:(why?'How it happened (age '+S.age+'): '+why+'\n\n':'')+k.desc+(usesClanMastery(id)?'\n\nUses shared Clan mastery.':'\n\nStages: '+k.stages.slice(id==='kg_sharingan'?1:0).map(function(s){return s.name;}).join(' → ')),choices:[{text:'Continue'}]});
  return true;
}
function addMastery(id,n){if(usesClanMastery(id))return;
  var k=S.kg[id]; if(!k)return; var st=D.kgs[id].stages;
  k.mastery=clamp(k.mastery+n,0,100);
  var maxStage = id==='kg_sharingan'?3:st.length-1; // Sharingan stages 4/5 are Mangekyō/EMS, separate KGs
  while(k.stage<maxStage && st[k.stage+1] && k.mastery>=st[k.stage+1].th){k.stage++;log('👁️ '+D.kgs[id].name+' advanced to '+st[k.stage].name+'.','kg');}
}
function condOK(cond){
  var ok=true;
  (cond||[]).forEach(function(t){var re=/([a-z_]+)\s*>=\s*(\d+)/g,m;while((m=re.exec(t))){if(S.stats[m[1]]!=null&&S.stats[m[1]]<+m[2])ok=false;}});
  return ok;
}
var KG_REQ = {kg_gold_dust:function(){return hasKG('kg_sand_release')||hasKG('kg_magnet_release');},kg_tenseigan:function(){return kgStage('kg_byakugan')>=3;},kg_lava_release:null};
function yearlyAwakening(){
  Object.keys(S.destiny).forEach(function(id){
    if(hasKG(id))return; var d=S.destiny[id];
    if(KG_REQ[id]&&!KG_REQ[id]())return;
    if(id==='kg_sharingan'){
      if(S.age<8)return; var p=d.per*(S.age>16?0.5:1);
      if(S.trauma>0||R()<0.5){ if(R()<p)awaken(id,S.trauma>0?'In a moment of grief and fear,':'In a life-or-death moment,'); }
      return;
    }
    if(d.guaranteed){if(S.age>=6&&(S.age>=12||R()<0.45))awaken(id,'The Senju bloodline awakens within you:');return;}
    var birth=d.per>=0.2; // birth-roll bloodlines manifest in childhood
    if(birth){ if(S.age>=ri(4,7))awaken(id,'Your bloodline stirs:'); return; }
    if(KG_RARE[id]){if(S.age>=10&&R()<KG_RARE_YEAR)awaken(id,'After years of training, your bloodline stirs:');return;} // v0.2.27
    if(S.age>=10&&condOK(d.cond)&&R()<Math.max(d.per*8,0.15))awaken(id,'After years of training,');
  });
  var lost=mkGrief(),sure=S.mkWhy&&S.mkWhy.sure&&S.age-S.mkWhy.age<=1;
  if(sure)S.mkWhy.sure=0;
  if(lost||sure)Shock.attempt(sure?'story':'loss',lost||msWhyText()||'someone close',{});
  S.trauma=Math.max(0,S.trauma-30);
}
function assignMangekyo(why){
  S.mk={};
  MKU.roll('awaken',why); // 8-set Mangekyō Sharingan (Left + Right abilities + Susanoo)
}
function emsOffer(donor){
  // donor: family member with a Mangekyō Sharingan
  if(!S.mk||hasKG('kg_eternal_mangekyo_sharingan'))return;
  MKU.famTag(donor);
  var dp=MKU_SETS[donor.mku];
  queueModal({title:'Eyes left to you',text:donor.name+' ('+donor.role.toLowerCase()+') carried a Mangekyō Sharingan'+(dp?' ('+dp.name+')':'')+' and wanted you to have their eyes. A transplant could grant the Eternal Mangekyō. It might fail.',choices:[
    {text:'Accept the transplant',fn:function(){
      if(R()<0.5){
        S.kg.kg_eternal_mangekyo_sharingan={stage:0,mastery:0};
        S.strain=0; S.blind=false;
        msInherit([],donor.mku);var inh=msDonorNames();
        if(typeof msSusSync==='function')msSusSync(true);
        log('♾️ Eternal Mangekyō Sharingan!'+(inh?' You inherit '+inh+'.':'')+' Eye strain and blindness are gone for good.','kg');
        queueModal({ems:true,html:(typeof mkuAwakenHTML==='function'?mkuAwakenHTML(S.mk&&S.mk.set,true):''),title:'♾️ Eternal Mangekyō Sharingan',text:'The transplant took.\n'+(inh?'Inherited: '+inh+'. ':'')+'Eye strain and blindness are gone for good.',choices:[{text:'Continue'}]});
      } else {S.health=clamp(S.health-15,0,100);log('The transplant failed. Your body rejected the eyes.','bad');}
    }},
    {text:'Refuse — let them rest',fn:function(){S.happiness=clamp(S.happiness+4,0,100);log('You refused '+esc(donor.name)+"'s eyes.",'info');}}
  ]});
}

/* ---------- skill tree ---------- */
function myBranches(){
  var br={};
  playerClans(S).forEach(function(cid){
    var c=CLAN[cid];if(!c||!c.branches)return;
    Object.keys(c.branches).forEach(function(b){
      if(b.indexOf('mangekyo_u_')===0){if(S.mk&&S.mk.u&&b==='mangekyo_u_'+S.mk.u.id)br[b]=c.branches[b];return;} // p2e: unique power branch, owner only
      if(!br[b])br[b]=c.branches[b];
    });
  });
  OPEN_NODES.length&&Object.keys(OPEN_BR).forEach(function(b){if(!br[b])br[b]=OPEN_BR[b];});
  return br;
}
function nodeVisible(n){
  if(n.open&&!libOwned(n))return false; // p2b: generic jutsu come from the Village Library
  var b=n.branch||'other';
  if(b.indexOf('mangekyo_u_')===0)return !!(S.mk&&S.mk.u&&b==='mangekyo_u_'+S.mk.u.id); // p2e
  return true;
}
var CLAN_S_STANDING=40; // p2d: low bar; S-rank clan jutsu (top tier) also need clan standing 40+ (start is ~45-50)
function clanStandBlock(n){if(!n||n.open||n.rank!=='S'||typeof S.clanStanding!=='number')return null;return S.clanStanding<CLAN_S_STANDING?'Clan standing '+CLAN_S_STANDING+' (now '+Math.round(S.clanStanding)+')':null;}
/* p2d: merit grows on its own: +1 every age-up, +1 every mission, +1 every event. It is only a small bonus for the Village Library. */
function addMerit(n){if(!S)return;S.merit=(typeof S.merit==='number'?S.merit:0)+(n||1);}
function nodeBlock(n){ // returns null if learnable, else reason
  if(S.learned[n.id])return 'learned';
  if(n.open&&!libOwned(n))return 'Get the scroll from the Village Library';
  var r=n.requirements||{};
  if(r.clan&&playerClans(S).indexOf(r.clan)<0)return 'Requires '+cname(r.clan)+' clan';
  var ri_=techRankMin(n.rank); if(n.open&&RANK_IDX[S.rank]<ri_)return rankLabel(ri_)+' rank'; // p2d: clan jutsu are gated by level, not rank
  var cs_=clanStandBlock(n); if(cs_)return cs_;
  for(var i=0;i<(n.requires||[]).length;i++){if(!S.learned[n.requires[i]]){var nn=findNode(n.requires[i]);return 'Requires '+(nn?nn.name:n.requires[i]);}}
  var fb=famBlock(n); if(fb)return fb;
  var kgs=(r.kekkei_genkai||[]).concat(r.kg?[r.kg]:[]);
  for(var j=0;j<kgs.length;j++){if(!hasKG(kgs[j]))return 'Needs '+(D.kgs[kgs[j]]?D.kgs[kgs[j]].name:kgs[j]);}
  for(var e=0;e<(r.events||[]).length;e++){if(!S.done[r.events[e]])return 'Clan event first';}
  var mb=mtBlock(n); if(mb)return mb; // v0.3.0: jutsu mastery replaces skill points, level gates and stat minimums
  return null;
}
function findNode(id){
  var cids=playerClans(S);
  for(var j=0;j<cids.length;j++){var c=CLAN[cids[j]];if(!c)continue;for(var i=0;i<c.nodes.length;i++)if(c.nodes[i].id===id)return c.nodes[i];}
  return OPEN_BY_ID[id]&&cids.indexOf(OPEN_BY_ID[id].src)<0?OPEN_BY_ID[id]:null;
}
function learn(id){
  var n=findNode(id); if(!n||nodeBlock(n))return false;
  if(!nodeVisible(n))return false; // p2e QA: a hidden node (another Mangekyō power, unowned scroll) cannot be learned by id
  S.learned[id]=1;
  (n.effects||[]).forEach(function(e){if(e.kind==='stat'&&S.stats[e.stat]!=null)S.stats[e.stat]=clamp(S.stats[e.stat]+(+e.value||0),0,100);});
  log('🌀 Learned '+n.name+' ('+n.rank+'-rank).','good');
  if(hasKG('kg_sharingan')&&n.branch==='sharingan')addMastery('kg_sharingan',4);
  save(); return true;
}
function techPower(){var p=0;Object.keys(S.learned).forEach(function(id){var n=findNode(id);if(!n)return;p+=((S.prac&&S.prac[id])||0)*0.15;(n.technique_ids||[]).forEach(function(t){var x=D.techs[t];if(x)p+=Math.min(x.p||5,60)/12;});if(n.type==='passive')p+=1;});return Math.min(p,40);}
function power(){var s=S.stats;var base=(s.ninjutsu+s.taijutsu+s.genjutsu+s.speed+s.strength+s.chakra_reserve)/6;var kgB=Object.keys(S.kg).length*4+(S.mk?8:0)+(hasKG('kg_eternal_mangekyo_sharingan')?10:0);var inj=S.injuries.length*5;return base*0.6+S.level*0.35+techPower()+kgB-inj-(S.blind?10:0)+(S.health<40?-8:0);}

/* ---------- XP / ranks ---------- */
/* ---------- progression config (v0.2.2): one place for levels, skill points, training points and rank gates ---------- */
var PROG={
  startSP:2,                 // skill points at birth
  trainPts:3,                // extra sessions a year, for lessons, students and children (separate from the 4 energy); the training itself is a plan (training.js)
  spPerLevel:2,              // fixed: +2 skill points every level
  spBonusEvery:5, spBonus:1, // ...and +1 extra (so +3) on every 5th level
  maxLevel:100,
  xpToNext:function(lv){return 28+9*lv+Math.floor(Math.pow(lv,1.4));}, // v0.2.4 flatter curve (~62% of before): L1 38, L10 143, L20 274, L35 488, L50 717 XP
  academyXP:function(){return 40+Math.round(S.stats.intelligence/4)+Math.round(S.level);}, // yearly Academy lessons
  yearXP:function(){return 60+RANK_IDX[S.rank]*20+S.level*12;}                    // yearly experience of a working ninja
};
function spForLevel(lv){return PROG.spPerLevel+((lv%PROG.spBonusEvery===0)?PROG.spBonus:0);}
function spEarnedTo(lv){var t=0;for(var i=2;i<=lv;i++)t+=spForLevel(i);return t;} // total SP earned going from level 1 to lv
function needXP(){return PROG.xpToNext(S.level);}
// Rank gates, easy to read. The canon-events work can hook exams here (e.g. replace RANK_RULES.chunin.run) and call promote().
var RANK_RULES={
  genin:{from:'student',age:8,failAge:10,text:'Genin: graduate from the Academy (around age 8)'},
  chunin:{from:'genin',minLevel:10,minAge:9,exam:true,passScore:30,text:'Chūnin: reach level 10 and pass the Chūnin Exam (age 9+)'},
  spjonin:{from:'chunin',minLevel:12,stat:50,text:'Special Jōnin: level 12 and one stat at 50+, chosen by the Jōnin Commander'},
  jonin:{from:['chunin','spjonin'],minLevel:20,missions:6,meritAS:2,meritWar:3,text:'Jōnin: reach level 20, complete 6 missions and earn merit (2 A/S-rank missions or 3 war victories)'},
  kage:{from:'jonin',minLevel:50,rep:80,age:22,text:'Kage: when the seat opens'}
};
function missionTotal(){var m=S.missions||{};return (m.D||0)+(m.C||0)+(m.B||0)+(m.A||0)+(m.S||0);}
function nextRankInfo(){ // {text, parts:[{t,ok}]} for the main screen
  var r=S.rank, rr, pts=[];
  function lv(n){pts.push({t:'Lv '+Math.min(S.level,n)+'/'+n,ok:S.level>=n});}
  if(!S.alive)return null;
  if(r==='child')return {text:'The Academy opens at age 6.',parts:[]};
  if(r==='student'){rr=RANK_RULES.genin;pts.push({t:'Age '+Math.min(S.age,rr.age)+'/'+rr.age,ok:S.age>=rr.age});return {text:rr.text,parts:pts};}
  if(r==='genin'){rr=RANK_RULES.chunin;var _cma=typeof chuninMinAge==='function'?chuninMinAge(S):rr.minAge;lv(rr.minLevel);pts.push({t:'exam',ok:false});return {text:_cma<rr.minAge?'Chūnin: reach level '+rr.minLevel+' and pass the Chūnin Exam (early-graduate eligible)':rr.text,parts:pts};}
  if(r==='chunin'||r==='spjonin'){rr=RANK_RULES.jonin;lv(rr.minLevel);pts.push({t:'Missions '+Math.min(missionTotal(),rr.missions)+'/'+rr.missions,ok:missionTotal()>=rr.missions});var jm=jonMerit();pts.push({t:'Merit: A/S '+Math.min(jm.as,rr.meritAS)+'/'+rr.meritAS+' or war '+Math.min(jm.war,rr.meritWar)+'/'+rr.meritWar,ok:jm.ok});return {text:rr.text,parts:pts};}
  if(r==='jonin'){rr=RANK_RULES.kage;lv(rr.minLevel);pts.push({t:'Rep '+Math.min(Math.round(S.rep),rr.rep)+'/'+rr.rep,ok:S.rep>=rr.rep});return {text:rr.text,parts:pts};}
  return {text:'You lead '+vname(S.village)+'. Keep your people safe.',parts:[]};
}
var lastXpMsg='';
// gainXP(amount, reason): the single entry point for XP (missions, fights, exams, events, story missions, canon events call this).
function gainXP(n,reason){
  if(!S)return {ups:0,sp:0};
  n=Math.round(n*(S.talents.some(function(t){return /XP/.test(t.effect||'');})?1.1:1)); if(!(n>0))return {ups:0,sp:0};
  S.xp+=n; var ups=0,sp=0,stats=[],from=S.level;
  while(S.xp>=needXP()&&S.level<PROG.maxLevel){S.xp-=needXP();S.level++;ups++;STATS.forEach(function(k){S.stats[k]=clamp(S.stats[k]+1,0,100);});}
  if(S.level>=PROG.maxLevel)S.xp=Math.min(S.xp,needXP()-1);
  lastXpMsg='+'+n+' XP'+(reason?' · '+reason:'');
  if(ups){var msg='Level up! Level '+S.level+(ups>1?' (+'+ups+' levels)':'');
    log('⬆️ '+msg+'.','good'); levelBanner(msg+' · all skills +'+ups);}
  return {ups:ups,sp:sp,xp:n};
}
function levelBanner(t){
  if(HEADLESS)return; var el=$('lvlup'); if(!el)return;
  el.textContent='⬆️ '+t; el.className='on'; clearTimeout(levelBanner._t); levelBanner._t=setTimeout(function(){el.className='';},3600);
}
function promote(r,why){S.rank=r;S.rep+=5;log('🎖️ '+(why||'')+' You are now '+(r==='kage'?(VILLAGES[S.village].kage):RANKS[RANK_IDX[r]])+'!','good');levelBanner('Promoted: '+(r==='kage'?VILLAGES[S.village].kage:RANKS[RANK_IDX[r]]));
  if(r==='genin'&&window.earlyGenin)earlyGenin();}
// Rank checks that fire on their own (Jōnin when the gate is met; ANBU invitation; Kage council). Chūnin is by exam, Genin by graduation.
function checkPromotions(){
  if(!S||!S.alive)return;
  var J=RANK_RULES.jonin;
  if((S.rank==='chunin'||S.rank==='spjonin')&&S.level>=J.minLevel&&missionTotal()>=J.missions&&jonMerit().ok)promote('jonin','The Jōnin council approves your promotion for your merit'+(jonMerit().war>=J.meritWar?' in the war.':' on A/S-rank missions.'));
}
// pv missing/1: v0.1 curve (60+14*lv) → current, and back-pay skill points (+1/level → +2/level).
// pv 2: v0.2.2 curve (40+15*lv+floor(lv^1.6)) → current. Level and skill points stay; the bar is scaled so it does not hand out a free level.
// pv 3: already on PROG.xpToNext.
function xpCurve022(lv){return 40+15*lv+Math.floor(Math.pow(lv,1.6));}
function migrateProg(o){
  if(!o)return o;
  var pv=o.pv||0;
  if(pv>=3)return o;
  var L=Math.max(1,o.level||1), oldNeed=pv<2?(60+L*14):xpCurve022(L);
  var frac=Math.max(0,Math.min(0.99,(o.xp||0)/Math.max(1,oldNeed)));
  o.xp=Math.round(frac*PROG.xpToNext(L));
  if(pv<2){
    o.sp=(o.sp||0)+Math.max(0,spEarnedTo(L)-(L-1)); // old rule gave +1 per level
    if(o.tp==null)o.tp=PROG.trainPts;
  }
  o.pv=3;
  bumpRank(o);
  return o;
}
// Raise a stale rank to what this level qualifies for. Never demote. Kage still needs the council gates.
function bumpRank(o){
  if(!o.rank||RANK_IDX[o.rank]==null)return;
  var lv=o.level||1, cur=RANK_IDX[o.rank], best=cur;
  function raise(name){if(RANK_IDX[name]>best)best=RANK_IDX[name];}
  if(lv>=RANK_RULES.chunin.minLevel)raise('chunin');
  if(lv>=RANK_RULES.jonin.minLevel)raise('jonin');
  if(best>cur){var names=Object.keys(RANK_IDX);for(var i=0;i<names.length;i++)if(RANK_IDX[names[i]]===best){o.rank=names[i];break;}}
}
function rankLabel(x){if(window.WS&&WS.active()&&WS.rankLabel)return WS.rankLabel(x);if(typeof x==='number')return RANKS[x]||'';var i=RANK_IDX[x];return i!=null?(RANKS[i]||String(x)):String(x||'');}
function rankTitle(){if(S.rank==='kage')return VILLAGES[S.village].kage;return RANKS[RANK_IDX[S.rank]];}

/* ---------- yearly loop ---------- */
function ageUp(){
  if(!S||!S.alive||modalOn)return;
  if(S.vlead?.succ?.open&&S.vlead.succ.ballot){Vote.open();return;}
  YS=ysSnap(); S.age++; addMerit(1); S.actions=4; S.rp=REL_PTS; S.tp=PROG.trainPts; fixTimeline(S); metYear(); Growth.year(); Letters.year(); yearEvents();
  // family ageing
  S.family.forEach(function(f){if(!f.alive)return;f.age++;if(f.age===0)log('👶 Your '+f.role.toLowerCase().replace('younger ','')+' '+f.name+' was born.','info');
    if(f.age>0){var p=f.age>70?0.12:f.age>55?0.03:0.004; if(S.age>12&&!f.sib&&R()<0.008)p+=0.06; // shinobi parents die on missions
      if(f.charId&&TL[f.charId]){
        // A scheduled death this year may still be prevented in the frozen event.
        const st=WLEDGER.actorStatus(f.charId,S,curYear());
        p=st.state==='dead'?1:0;
      } // v0.3.0: canon family follow the canon timeline
      if(!(f.charId&&TL[f.charId])&&window.ENGINE)p=ENGINE.fate.risk(p);
      if(R()<p)famDeath(f);}
    if(f.alive&&f.sib&&S.clan==='clan_uchiha'&&S.mk&&!f.mk&&f.age>=14&&R()<0.03){f.mk=true;MKU.famTag(f);log('👁️ '+f.name+' has awakened a Mangekyō too.','kg');}
  });
  // health & ageing
  var hd=0; if(S.age>45)hd+=ri(0,2); if(S.age>60)hd+=ri(1,4); if(S.age>75)hd+=ri(2,6);
  S.health=clamp(S.health-hd+(S.age<45?ri(4,10):S.age<60?ri(1,4):0),0,100);
  S.injuries=S.injuries.filter(function(j){j.y--;if(j.y<=0){log('🩹 Your '+j.n+' healed.','good');return false;}return true;});
  if(!hasKG('kg_eternal_mangekyo_sharingan')){S.strain=Math.max(0,S.strain-8);}
  famYear();
  if(window.earlyFamily)earlyFamily();
  // phases
  if(S.age===6&&S.rank==='child'&&!(typeof isGraduated==='function'&&isGraduated(S))){S.rank='student';log(wsOn()?'⚔️ You are old enough to follow the clan to the battlefield. You are now a Battlefield Initiate.':'🏫 You entered the Ninja Academy.','info');}
  if(window.earlyAcademy)earlyAcademy();
  if(window.TRAIN)TRAIN.year();
  if(S.rank==='student')gainXP(PROG.academyXP(),wsOn()?'clan war training':'Academy lessons');
  else if(RANK_IDX[S.rank]>=2)gainXP(PROG.yearXP(),'a year of service');
  if(S.age>=RANK_RULES.genin.age&&S.rank==='student'&&!(typeof isGraduated==='function'&&isGraduated(S)))graduation();
  checkPromotions();
  yearlyAwakening();
  // events
  var ev=pickClanEvent(); if(ev&&R()<0.7)runClanEvent(ev); else randomLife();
  if(S.age>=8&&R()<0.06)feudEncounter(); // v0.5.38: rarer (Tiku)
  if(S.age===1)log('You took your first steps.');
  if(hasKG('kg_sharingan')&&S.strain>=100&&!S.blind&&!hasKG('kg_eternal_mangekyo_sharingan')){S.blind=true;log('🌑 Your vision has gone dark. Overuse of the Mangekyō has blinded you.','bad');}
  if(hasKG('kg_sharingan'))addMastery('kg_sharingan',ri(2,6));
  Object.keys(S.kg).forEach(function(id){if(id!=='kg_sharingan'&&id.indexOf('mangekyo')<0)addMastery(id,ri(3,8));});
  // happiness drift
  S.happiness=clamp(S.happiness+ri(-4,3)+(S.ryo>50000?1:0),0,100);
  if(window.politicsYear)politicsYear();
  if(window.warsYear)warsYear();
  if(window.ksYear){try{ksYear();}catch(e){}}
  // death check
  deathCheck();
  // Life shows the year's reports without a blocking recap.
  save(); render();
}
/* ---------- age-up summary (ph1): what happened this year ---------- */
var YS=null;
function ysCount(){var n=0;Object.keys(S.missions||{}).forEach(function(k){n+=S.missions[k]||0;});return n;}
function ysSnap(){var r={};Object.keys(S.npc||{}).forEach(function(k){r[k]=S.npc[k].rel;});return {age:S.age,lc:S.lc||0,lvl:S.level,rank:S.rank,ryo:S.ryo,rep:S.rep,hp:S.health,hap:S.happiness,ms:ysCount(),npc:r,kids:S.kids.length,fam:S.family.filter(function(f){return f.alive;}).length};}
function ageSummary(){
  if(!YS||!S)return null; var d=function(a,b){return b-a;},L=[],ev=S.log.slice(-Math.max(0,Math.min(S.log.length,(S.lc||0)-YS.lc)));
  var lines=[]; if(S.level>YS.lvl)lines.push('⭐ Level '+YS.lvl+' → '+S.level);
  if(S.rank!==YS.rank)lines.push('🎖️ Rank: '+rankLabel(RANK_IDX[YS.rank])+' → '+rankLabel(RANK_IDX[S.rank]));
  var ms=ysCount()-YS.ms; if(ms>0)lines.push('📜 Missions done: '+ms);
  var rc=0;Object.keys(S.npc||{}).forEach(function(k){if(YS.npc[k]!=null&&S.npc[k].rel!==YS.npc[k])rc++;else if(YS.npc[k]==null)rc++;}); if(rc)lines.push('🤝 Relationships changed: '+rc);
  if(S.kids.length>YS.kids)lines.push('👶 New child'+(S.kids.length-YS.kids>1?'ren':''));
  lines.push('💰 '+(S.ryo>=YS.ryo?'+':'')+fmt(S.ryo-YS.ryo)+' ryō · ❤️ '+(S.health-YS.hp>=0?'+':'')+(S.health-YS.hp)+' · 😊 '+(S.happiness-YS.hap>=0?'+':'')+(S.happiness-YS.hap)+(S.rep!==YS.rep?' · ⭐ '+(S.rep>YS.rep?'+':'')+(S.rep-YS.rep):''));
  return {year:curYear(),age:S.age,lines:lines,world:worldLines(curYear()).filter(function(w){return !ev.some(function(e){return e.t.indexOf(w.replace(/^\S+ /,''))>=0;});}),events:ev.map(function(e){return {t:e.t,c:e.c};})};
}
function graduation(){
  if(!S||!S.alive||S.rank!=='student'||(typeof isGraduated==='function'&&isGraduated(S)))return;
  if(window.earlyAcademyExam){earlyAcademyExam(false);return;}
  var score=(S.stats.ninjutsu+S.stats.taijutsu+S.stats.intelligence+S.stats.chakra_control)/4+ri(-10,15);
  if(score>=30||S.age>=RANK_RULES.genin.failAge){if(typeof graduatePlayer==='function')graduatePlayer({reason:'exam',why:'You passed the graduation exam and received your forehead protector.'});else{promote('genin','You passed the graduation exam and received your forehead protector.');S.examTried=0;}}
  else log('You failed the Academy graduation exam. Try again next year.','bad');
}
function famDeath(f){
  f.alive=false; f.deadYear=curYear(); f.deadCause=f.age>65?'old age':'killed on a mission'; S.happiness=clamp(S.happiness-ri(10,25),0,100); S.trauma=Math.max(S.trauma,f.rel);
  if(window.WLEDGER)window.WLEDGER.recordDeath(f,{year:curYear(),cause:f.deadCause,source:'family',killer:'natural'});
  log('🕯️ Your '+f.role.toLowerCase()+' '+f.name+' died'+(f.age>65?' of old age.':' on a mission.'),'bad');
  if(f.mk&&S.mk)emsOffer(f);
}
var EV_MIN_YEAR={ev_senju_05_founder_memorial:27}; // memorial for the founders only after Hashirama has died
/* v0.2.28: Uzushio falls at the end of the First Shinobi World War (tl3 WW1 end, or the Hokage-changed end saved in S.wars.ww1).
   Uzumaki events that assume the fall only fire after that year; before it, a pre-fall variant is shown instead (same id, choices and effects). */
// v0.3.8 (Tiku): Uzushiogakure stands until the Second Shinobi World War and falls 3 years into it, unless its leaders save it (uzu.js).
function uzFallYear(){var w=WARS[1]||{s:44},st=w.s;try{if(S&&S.wars&&S.wars.ww2&&isFinite(+S.wars.ww2.s))st=+S.wars.ww2.s;}catch(x){}return st+3;}
function uzFallen(y){if(S&&S.uz&&S.uz.saved)return false;return (y==null?curYear():y)>uzFallYear();}
var EV_POSTFALL={ev_uzumaki_02_whirlpool_oath:1,ev_uzumaki_03_fallen_homeland_envoy:1,ev_uzumaki_04_terumi_overture:1,ev_uzumaki_08_survivors_quarter:1};
var EV_PREFALL={ev_uzumaki_02_whirlpool_oath:{name:'The Whirlpool Oath',desc:'Once a year the clan gathers at the great whirlpool off Uzushio’s shore.\nThe elders speak of the village’s seals and of the allies who stand with it, and the youngest step forward one by one.\nYou are asked whether you will swear to protect Uzushio.'}};
function evVariant(e){if(!e||!EV_POSTFALL[e.id]||uzFallen())return e;var v=EV_PREFALL[e.id];if(!v)return null;var o={},k;for(k in e)o[k]=e[k];o.name=v.name;o.desc=v.desc;o.prefall=1;return o;}
function pickClanEvent(){
  var c=CLAN[S.clan], ok=c.events.filter(function(e){
    if(e.once&&S.done[e.id])return false; var t=e.trigger||{}; if(EV_MIN_YEAR[e.id]&&curYear()<EV_MIN_YEAR[e.id])return false;
    if(t.age_min!=null&&S.age<t.age_min)return false; if(t.age_max!=null&&S.age>t.age_max)return false;
    return (t.conditions||[]).every(evCond);
  });
  ok=ok.map(evVariant).filter(Boolean); // v0.2.28: Uzushio fall gate
  return ok.length?pickA(ok):null;
}
function evCond(c){
  var m;
  if((m=/^clan=(.+)$/.exec(c))){var want=m[1],got=short(S.clan);return got===want||S.clan===want||got.indexOf(want+'_')===0;}
  if((m=/^village=(.+)$/.exec(c)))return short(S.village)===m[1];
  if(c==='clanless')return S.clan==='clanless';
  if((m=/^(kg_[a-z_]+?)_not_awakened$/.exec(c)))return !hasKG(m[1]);
  if((m=/^kg_sharingan_stage(>=|=)(\d)$/.exec(c)))return m[1]==='='?kgStage('kg_sharingan')===+m[2]:kgStage('kg_sharingan')>=+m[2];
  if((m=/^(kg_[a-z_]+)$/.exec(c)))return hasKG(m[1]);
  if((m=/^([a-z_]+)>=(\d+)$/.exec(c))&&S.stats[m[1]]!=null)return S.stats[m[1]]>=+m[2];
  if(c==='trauma_event_occurred')return S.trauma>0||S.family.some(function(f){return !f.alive;});
  if(c==='near_death_occurred')return !!S.flags.nearDeath;
  if(c==='donor_with_mangekyo_exists')return S.family.some(function(f){return f.mk&&!f.alive;});
  if(c==='house=branch')return !!S.flags.branch||R()<0.5;
  if(c==='sealing_mastery')return S.stats.chakra_control>=50;
  return true; // narrative conditions (rival child present, envoys, era) default to true
}
function applyFx(fx,label){
  fx=fx||{};
  Object.keys(fx.stats||{}).forEach(function(k){if(S.stats[k]!=null)S.stats[k]=clamp(S.stats[k]+fx.stats[k],0,100);else if(k==='health')S.health=clamp(S.health+fx.stats[k],0,100);else if(k==='happiness')S.happiness=clamp(S.happiness+fx.stats[k],0,100);else if(k==='reputation')S.rep+=fx.stats[k];});
  Object.keys(fx.relations||{}).forEach(function(k){S.rel[k]=clamp((S.rel[k]||0)+(+fx.relations[k]||0),-100,100);});
  (fx.flags||[]).forEach(function(f){S.flags[f]=1;});
  if(fx.xp)gainXP(fx.xp,'event');
  Object.keys(fx.kg_roll||{}).forEach(function(id){
    var mode=fx.kg_roll[id];
    if(mode==='hint'){log('A strange warmth in your chakra… ('+(D.kgs[id]?D.kgs[id].name:id)+')','kg');return;}
    if(id==='kg_eternal_mangekyo_sharingan'){var d=S.family.filter(function(f){return f.mk&&!f.alive;})[0];if(d)emsOffer(d);return;}
    if(id==='kg_mangekyo_sharingan'){if(kgStage('kg_sharingan')>=3){S.trauma=Math.max(S.trauma,90);S.mkWhy={t:label||'what just happened',age:S.age,sure:1};S._trS=S.trauma;}return;}
    if(KG_REQ[id]&&!KG_REQ[id]())return;
    if(id==='kg_sharingan'&&S.age<8)return;
    if(S.destiny[id]||R()<kgTriggerChance(id))awaken(id);
  });
}
function kgTriggerChance(id){
  if(S.destiny[id]&&S.destiny[id].per!=null)return S.destiny[id].per;
  // No destiny: lifetime odds, not chance_per_trigger (that path put Rinnegan in about 1.5% of Ōtsutsuki lives).
  if(KG_EVENT[id]!=null)return KG_EVENT[id]; // v0.2.27: clan events keep the old odds, so the rarer bloodlines are not awakened twice over
  if(KG_LIFE[id]!=null)return KG_LIFE[id];
  var found=null;
  function scan(cid){
    ((CLAN[cid]&&CLAN[cid].awakening)||[]).forEach(function(a){
      if(a.kg_id===id)found=a.chance_lifetime||0;
    });
  }
  if(S.clan)scan(S.clan);
  Object.keys(S.blood||{}).forEach(scan);
  return found!=null?found:0;
}
function runClanEvent(e){
  e=evVariant(e);if(!e)return; // v0.2.28: Uzushio fall gate
  S.done[e.id]=1; addMerit(1);
  queueModal({title:e.name,text:e.desc,tag:CLAN[S.clan].name+' · '+(e.type||'event').replace('_',' '),choices:e.choices.map(function(ch){return {text:ch.text,fn:function(){applyFx(ch.fx,e.name+': '+(ch.out||ch.text));log('<b>'+esc(e.name)+'.</b> '+esc(ch.out||ch.text),'info');}};})});
}
function feudEncounter(){
  var c=CLAN[S.clan]; if(!c.rival||!c.rival.clan)return;
  var near=typeof hxClanIn!=='function'||hxClanIn(c.rival.clan,S.village); // v0.5.31: a rival clan from another village is met abroad, rarely
  if(!near&&(R()<0.85||RANK_IDX[S.rank]<2))return; addMerit(1); var rv=cname(c.rival.clan);
  queueModal({title:'Feud: '+rv,text:(near?'A young '+rv+' shinobi blocks your path and insults the '+c.name+'. People are watching.':'On a mission abroad you run into a young '+rv+' shinobi who knows your clan name. Insults fly; people are watching.'),tag:'Rival clan',choices:[
    {text:'Fight for your clan',fn:function(){feudFight(c.rival.clan);}},
    {text:'Walk away',fn:function(){S.rel[S.clan]=clamp((S.rel[S.clan]||0)-4,-100,100);S.rel[c.rival.clan]=clamp((S.rel[c.rival.clan]||0)+4,-100,100);log('You walked away from the '+rv+' provocation.','info');}},
    {text:'Offer a truce',fn:function(){if(R()<0.4){S.rel[c.rival.clan]=clamp((S.rel[c.rival.clan]||0)+15,-100,100);S.rel[S.clan]=clamp((S.rel[S.clan]||0)-8,-100,100);S.flags.reconciler=1;log('Against all odds, the '+rv+' youth accepts your hand.','good');}else{log('They laugh at your offer.','bad');S.happiness=clamp(S.happiness-3,0,100);}}}
  ]});
}
var LIFE_EV=[
  function(){if(S.age<4)return 0;var r=ri(50,600)*(S.age>16?5:1);S.ryo+=r;log('You found '+fmt(r)+' ryō in an old scroll case.','good');return 1;},
  function(){S.health=clamp(S.health-ri(5,15),0,100);log('You caught a bad fever this year.','bad');return 1;},
  function(){if(S.age<7)return 0;var k=pickA(STATS);S.stats[k]=clamp(S.stats[k]+2,0,100);log('A wandering ninja showed you a trick. '+STAT_LABEL[k]+' +2.','good');return 1;},
  function(){S.happiness=clamp(S.happiness+6,0,100);log('A festival in '+vname(S.village)+' lifted your spirits.','good');return 1;},
  function(){if(S.age<10)return 0;injure('sprained ankle',1,6);log('You sprained your ankle in training.','bad');return 1;},
  function(){if(S.age<16||S.flags.partner||(typeof hasPartner==='function'&&hasPartner()))return 0;
    var sx=S.sex==='f'?'m':'f',famIds=(S.family||[]).map(function(f){return f.charId;}).filter(Boolean);
    var pool=typeof pickCanon==='function'?pickCanon({village:S.village,sex:sx,minAge:Math.max(16,S.age-12),maxAge:S.age+12,allowKage:false,excludeIds:famIds,count:12}):[];
    var c=pool.filter(x=>isMet(x)).filter(function(x){return typeof courtable==='function'?courtable(x):true;})[0]||null;
    if(!c)return 0;
    queueModal({stillValid:()=>S.alive&&S.age>=16&&!S.flags.partner&&!hasPartner()&&WLEDGER.actorStatus(c.id,S).available&&courtable(c),title:'Someone special',text:c.name+' has been spending a lot of time with you.',choices:[{text:'Ask '+c.name+' out',fn:function(){if(R()<0.65){if(typeof courtChar==='function')courtChar(c.id);else{S.flags.partner=c.name;S.happiness=clamp(S.happiness+10,0,100);log('You started dating '+esc(c.name)+'.','good');}}else log(c.name+' gently turned you down.','bad');}},{text:'Focus on training',fn:function(){S.stats.willpower=clamp(S.stats.willpower+1,0,100);}}]});return 1;},
  function(){return 0;}
];
function randomLife(){for(var t=0;t<4;t++){if(pickA(LIFE_EV)()){addMerit(1);return;}}}
function injure(n,years,dmg){var wound={n:n,y:years};Scars.classify(wound);S.injuries.push(wound);S.health=clamp(S.health-dmg,0,100);if(S.health<15)S.flags.nearDeath=1;}
function deathCheck(){
  var p=0; if(S.age>60)p=(S.age-60)*0.006; if(S.age>80)p+=(S.age-80)*0.03; if(S.health<20)p+=0.08;
  if(S.health<=0){die(S.injuries.length?'Died from injuries':'Died of illness');return;}
  if(R()<p)die(S.age>70?'Died peacefully of old age':'Died of illness');
}
function die(cause){
  if(!S.alive)return; S.alive=false; S.cause=cause; S.health=0;
  log('⚰️ '+cause+' at age '+S.age+'.','bad');
  famOnDeath();
  try{var g=JSON.parse(localStorage.getItem(GRAVE_KEY)||'[]');g.unshift(summary());localStorage.setItem(GRAVE_KEY,JSON.stringify(g.slice(0,40)));}catch(e){}
  save(); showSummary();
}
function summary(){return {name:S.name,clan:cname(S.clan),village:vname(S.village),age:S.age,rank:rankTitle(),level:S.level,gen:S.gen,lineage:S.lineage,kg:Object.keys(S.kg).map(function(k){return D.kgs[k].name;}),mk:S.mk&&S.mk.u&&MKU.ab[S.mk.u.id]?MKU.ab[S.mk.u.id].n:null,ems:hasKG('kg_eternal_mangekyo_sharingan'),inh:S.mk&&S.mk.u2&&MKU.ab[S.mk.u2]?MKU.ab[S.mk.u2].n:null,tech:Object.keys(S.learned).length,missions:S.missions,rep:S.rep,ryo:S.ryo,cause:S.cause,kids:S.kids.length};}
function showSummary(){
  var s=summary(), m=s.missions;
  if(HEADLESS)return;
  var ch=[];
  S.kids.forEach(function(k){if(!k.alive)return;var cl=kidClans(k);cl.forEach(function(cid){ch.push({text:'👶 Continue as '+k.name+(cl.length>1?' ('+cname(cid)+')':'')+' · age '+k.age,fn:function(){continueAs(k.id,cid);}});});});
  ch.push({text:'📜 Read my story',fn:function(){queueModal({title:'The story of '+S.name,html:storyHTML(),choices:[{text:'Back',fn:function(){showSummary();}}]});}});
  ch.push({text:'🌳 Family tree',fn:function(){queueModal({title:'Family tree',html:treeHTML(),choices:[{text:'Back',fn:function(){showSummary();}}]});}});
  ch.push({text:'🔁 New Life (fresh family)',fn:function(){openCreate();}});
  queueModal({lifeSummary:true,title:'⚰️ '+s.name+' ('+s.age+')',text:s.cause+'.\n\nGeneration '+s.gen+' · '+s.clan+' · '+s.village+'\nFinal rank: '+s.rank+' · Level '+s.level+'\nKekkei Genkai: '+(s.kg.length?s.kg.join(', '):'none')+(s.mk?'\nMangekyō: '+s.mk+(s.ems?' (Eternal'+(s.inh?', inherited '+s.inh:'')+')':''):'')+'\nTechniques learned: '+s.tech+'\nMissions: D'+m.D+' C'+m.C+' B'+m.B+' A'+m.A+' S'+m.S+'\nReputation: '+s.rep+' · Ryō: '+fmt(s.ryo)+'\nChildren: '+s.kids+(ch.length>3?'\n\nYour line can go on. Choose who carries the family forward.':''),choices:ch});
}
function storyHTML(){
  if(!S||!S.log.length)return '<div class="muted">Nothing was written down.</div>';
  return S.log.map(function(e){return '<div class="ev '+e.c+'"><div class="ag">AGE '+e.a+'</div><p>'+logHTML(e.t)+'</p></div>';}).join('');
}

/* ---------- actions ---------- */
function useAction(){if(!S.alive)return false;if(S.actions<=0){toast('No mission/activity actions left this year. Age up!');return false;}S.actions--;return true;}
function trainLeft(){return S.tp==null?PROG.trainPts:S.tp;}
function useTrain(){if(!S.alive)return false;if(S.age<4){toast('Too young to train.');return false;}if(trainLeft()<=0){toast('No extra sessions left this year.');return false;}S.tp=trainLeft()-1;return true;}
function train(stat){
  if(!useTrain())return; var g=S.stats[stat]<50?ri(2,4):S.stats[stat]<80?ri(1,3):ri(0,2);
  S.stats[stat]=clamp(S.stats[stat]+g,0,100); gainXP(30+S.level*2,'training');
  if(R()<0.05){injure('pulled muscle',1,5);log('You trained too hard and pulled a muscle.','bad');}
  log('Trained '+STAT_LABEL[stat]+' (+'+g+').'); save(); render();
}
function trainKG(id){
  if(!useTrain())return;
  if(id==='mk'){if(!hasKG('kg_eternal_mangekyo_sharingan')){S.strain=clamp(S.strain+ri(8,16),0,100);}addMastery('kg_mangekyo_sharingan',ri(4,9));MKU.train();}
  else{addMastery(id,ri(6,12));log('Trained your '+D.kgs[id].name+'.','kg');}
  gainXP(35+S.level*2,'bloodline training'); save(); render();
}
function missionSuccess(rk){meetOnMission(rk);var M=MISSIONS[rk];var ry=ri(M.ryo[0],M.ryo[1]);S.ryo+=ry;MPAY=ry;S.rep+=M.rep;S.missions[rk]++;gainXP(M.xp,rk+'-rank mission');checkPromotions();log('✅ '+rk+'-rank mission complete. +'+fmt(ry)+' ryō.','good');
  if(rk==='D'&&S.rank==='genin'&&!(window.WS&&WS.active())&&S.missions.D+S.missions.C>=12&&!S.flags.chuEligible){S.flags.chuEligible=1;log('Your sensei says you are ready for the Chūnin Exam.','info');}
  if(hasKG('kg_sharingan'))addMastery('kg_sharingan',ri(1,4));}
function mission(rk,pre){
  if(Scars.blocked()){toast('Treat your deep wound before deploying.');return;} // pre: the briefing the player accepted (fight + enemy decided up front)
  if(S.rogue&&S.rogue.active){toast('Missing-Nin cannot take village missions — use the Rogue Hub');return;} var M=MISSIONS[rk]; if(RANK_IDX[S.rank]<M.minR){toast('Rank too low');return;} if(M.minLv&&S.level<M.minLv){toast('Needs level '+M.minLv);return;} if(!useAction())return; addMerit(1); // p2d
  var cc={D:0.2,C:0.45,B:0.65,A:0.85,S:1}[rk];
  if(pre?pre.fight:R()<cc){ // combat mission
    var en=pre&&pre.en?pre.en:genEnemy(rk);
    var deployed=duUnit(),settled=false;
    fight({kind:'mission',allies:deployed,title:rk+'-rank mission — '+(pre&&pre.name?pre.name+': ':'')+en.name,enemy:en,lethal:rk==='S'||rk==='A',deathChance:rk==='S'?0.12:rk==='A'?0.03:0,
      onEnd:function(res){
        if(settled)return;settled=true;
        if(S&&S.alive)Growth.mission(deployed,rk,res==='win');
        if(res==='win'){missionSuccess(rk);}
        else if(res==='flee'||res==='draw'){S.rep=Math.max(0,S.rep-1);log('❌ '+rk+'-rank mission abandoned.','bad');}
        else{S.rep=Math.max(0,S.rep-1);log('❌ '+rk+'-rank mission failed — you were beaten.','bad');}
      }});
    save();render();return;
  }
  var p=power(), chance=clamp(0.5+(p-M.diff)/40,0.08,0.97);
  if(R()<chance){
    missionSuccess(rk);
    const drops=dropRewards({kind:'mission',rank:rk,combat:false});
    if(drops.length)log(drops.map(x=>x.learn?'📜 You learned '+x.learn:x.i+' '+x.t).join(' · '),'good','progress');
  }
  else {
    S.rep=Math.max(0,S.rep-1);
    var bad=R()<M.risk;
    if(bad){var d=ri(15,35)*(rk==='S'?1.5:1);injure(pickA(['deep cut','broken arm','cracked ribs','chakra exhaustion','poisoned wound']),ri(1,2),d);S.trauma=Math.max(S.trauma,40);
      log('❌ '+rk+'-rank mission failed and you were badly hurt.','bad');
      if(S.health<=0||(rk==='S'&&R()<0.15&&S.health<30)){die('Killed in action on an '+rk+'-rank mission');}
    } else log('❌ '+rk+'-rank mission failed.','bad');
  }
  save(); render();
}
function chuninExam(){
  var _cma=typeof chuninMinAge==='function'?chuninMinAge(S):RANK_RULES.chunin.minAge;if(S.rank!=='genin'||S.age<_cma){toast('Genin only');return;} if(S.level<RANK_RULES.chunin.minLevel){toast('Reach level '+RANK_RULES.chunin.minLevel+' first');return;} if(S.examTried===S.age){toast('Once per year');return;} if(!useAction())return;
  S.examTried=S.age;
  for(var mi=0;mi<2;mi++){var mp=meetPool(function(x){return x.village===S.village||x.tier==='A'||x.tier==='B';});if(mp.length)meetChar(pickA(mp).id,'Chūnin Exam');}
  var sc=power()+ri(-12,12)+(S.flags.chuEligible?6:0);
  if(sc>=RANK_RULES.chunin.passScore){gainXP(250+S.level*8,'Chūnin Exam');promote('chunin','You survived the Chūnin Exam finals.');}
  else{gainXP(80+S.level*3,'Chūnin Exam attempt');if(R()<0.3)injure('exam injuries',1,12);log('You did not pass the Chūnin Exam this year.','bad');}
  save(); render();
}
function hospital(){var cost=500+S.injuries.length*800;if(S.ryo<cost){toast('Need '+fmt(cost)+' ryō');return;}if(!useAction())return;S.ryo-=cost;S.health=clamp(S.health+ri(15,30),0,100);S.injuries=S.injuries.filter(function(){return R()<0.4;});if(S.blind)log('🕶️ For your blindness, see Blindness on the Bloodline tab (eye treatment or a hospital stay).','info');log('🏥 Treated at the hospital ('+fmt(cost)+' ryō).','good');save();render();}
function rest(){if(!useAction())return;S.health=clamp(S.health+ri(4,9),0,100);S.happiness=clamp(S.happiness+ri(3,7),0,100);S.strain=Math.max(0,S.strain-10);log('You took time off to rest.');save();render();}
/* characters */
/* ---- ph1b: met flags, standing dialogue, relationship cap ---- */
var REL_PTS=6;
function relLeft(){return S.rp==null?REL_PTS:S.rp;}
function useRel(){if(!S.alive)return false;if(relLeft()<=0){toast('No relationship actions left this year. Age up!');return false;}S.rp=relLeft()-1;return true;}
/* ---- tl2: hard canon timeline. ONE helper decides whether a canon character exists in a year; every picker goes through it. ---- */
function canonAlive(id,y){y=y==null?curYear():y;var cid=id&&id.id?id.id:id,t=TL[cid];if(!t)return false;if(window.WLEDGER&&window.WLEDGER.isDead(cid,y))return false;if(S&&S.killed&&S.killed[cid]!=null&&S.killed[cid]<=y)return false;return y>=t[0]&&y<=t[1];}
/* ---- Release A: shared canon character picker (pickCanon) for all systems ---- */
var PC_TIER_ORD={D:0,C:1,B:2,A:3,S:4};
function pickCanon(opts){
  opts=opts||{};
  var y=opts.year!=null?opts.year:(S?curYear():BIRTH_DEFAULT);
  var preferAlive=opts.preferAlive!==false;
  var allowKage=opts.allowKage!==false;
  var ex={};
  if(Array.isArray(opts.excludeIds))opts.excludeIds.forEach(function(id){if(id)ex[id]=1;});
  if(S&&S.canonId)ex[S.canonId]=1;
  var kageIds={};
  if(!allowKage){Object.keys(KAGE_TERMS).forEach(function(v){try{var k=kageOf(v,y);if(k&&k.c&&k.c.id)kageIds[k.c.id]=1;}catch(e){}try{if(window.VLEAD&&VLEAD.getDisplacedCanonKage){VLEAD.getDisplacedCanonKage(v,y).ids.forEach(function(id){kageIds[id]=1;});}}catch(e){}});}
  var minT=opts.minTier!=null?PC_TIER_ORD[opts.minTier]:null;
  var maxT=opts.maxTier!=null?PC_TIER_ORD[opts.maxTier]:null;
  var roleRx=opts.role?(opts.role instanceof RegExp?opts.role:new RegExp(String(opts.role),'i')):null;
  var wantTiers=opts.tier?(Array.isArray(opts.tier)?opts.tier:[opts.tier]):null;
  var pool=(D.chars||[]).filter(function(c){
    if(!c||!c.id||ex[c.id])return false;
    if(!allowKage&&kageIds[c.id])return false;
    if(preferAlive){
      if(!canonAlive(c.id,y))return false;
      if(S&&S.killed&&S.killed[c.id]!=null&&S.killed[c.id]<=y)return false;
      if(S&&S.passed&&S.passed[c.id]!=null&&S.passed[c.id]<=y)return false;
    }
    var age=charAgeIn(c,y);
    if(opts.minAge!=null&&(age==null||age<opts.minAge))return false;
    if(opts.maxAge!=null&&(age==null||age>opts.maxAge))return false;
    if(opts.village){
      if(Array.isArray(opts.village)){if(opts.village.indexOf(c.village)<0)return false;}
      else if(c.village!==opts.village)return false;
    }
    if(opts.excludeVillage){
      if(Array.isArray(opts.excludeVillage)){if(opts.excludeVillage.indexOf(c.village)>=0)return false;}
      else if(c.village===opts.excludeVillage)return false;
    }
    if(opts.clan){
      if(Array.isArray(opts.clan)){if(opts.clan.indexOf(c.clan)<0)return false;}
      else if(c.clan!==opts.clan)return false;
    }
    if(opts.sex){
      var sx=typeof sexOf==='function'?sexOf(c):(c.sex||'m');
      if(sx!==opts.sex)return false;
    }
    if(roleRx&&!roleRx.test(String(c.role||'')))return false;
    var ct=(window.CA&&typeof CA.tier==='function'?CA.tier(c,y):null)||c.tier||'B';
    if(wantTiers&&wantTiers.indexOf(ct)<0)return false;
    if(minT!=null&&(PC_TIER_ORD[ct]||0)<minT)return false;
    if(maxT!=null&&(PC_TIER_ORD[ct]||0)>maxT)return false;
    return true;
  });
  var count=opts.count!=null?Math.max(1,Math.floor(opts.count)):1;
  if(!pool.length)return count>1?[]:null;
  var unmet=[],met=[];
  pool.forEach(function(c){if(S&&S.npc&&S.npc[c.id]&&S.npc[c.id].mt)met.push(c);else unmet.push(c);});
  function shuf(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(R()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}return a;}
  var ordered=shuf(unmet).concat(shuf(met));
  return count>1?ordered.slice(0,count):ordered[0];
}
window.pickCanon=pickCanon;
var KAGE_TERMS={
  village_konoha:[['First Hokage',0,26,'char_hashirama_senju'],['Second Hokage',27,32,'char_tobirama_senju'],['Third Hokage',33,60,'char_hiruzen_sarutobi'],['Fourth Hokage',61,62,'char_minato_namikaze'],['Third Hokage',63,75,'char_hiruzen_sarutobi'],['Fifth Hokage',76,79,'char_tsunade_senju'],['Sixth Hokage',80,94,'char_kakashi_hatake'],['Seventh Hokage',95,999,'char_naruto_uzumaki']],
  village_suna:[['First Kazekage',0,12,'char_reto_kazekage'],['Second Kazekage',13,24,'char_shamon_kazekage'],['Third Kazekage',25,57,'char_third_kazekage'],['Fourth Kazekage',58,75,'char_rasa_kazekage'],['Fifth Kazekage',76,999,'char_gaara_kazekage']],
  village_kiri:[['First Mizukage',0,15,'char_byakuren_mizukage'],['Second Mizukage',16,32,'char_gengetsu_hozuki'],['Third Mizukage',33,60,'char_third_mizukage'],['Fourth Mizukage',61,76,'char_yagura_karatachi'],['Fifth Mizukage',77,94,'char_mei_terumi'],['Sixth Mizukage',95,999,'char_chojuro']],
  village_kumo:[['First Raikage',0,15,'char_first_raikage'],['Second Raikage',16,32,'char_second_raikage'],['Third Raikage',33,59,'char_third_raikage'],['Fourth Raikage',60,94,'char_a_yotsuki'],['Fifth Raikage',95,999,'char_darui']],
  village_iwa:[['First Tsuchikage',0,16,'char_ishikawa_tsuchikage'],['Second Tsuchikage',17,32,'char_mu_tsuchikage'],['Third Tsuchikage',33,95,'char_onoki_tsuchikage'],['Fourth Tsuchikage',96,999,'char_kurotsuchi']]}; // gapless canon Kage terms
/* A Kage who outlives the death that ended his term keeps his chair until the year below, or until he dies. The next one follows him.
   Hashirama, Tobirama and Hiruzen are not in the list: they hand the hat on in the year history says, alive (crisis-decoy.js, crisis-crush.js).
   A term that falls away leaves its number to the next holder. Everybody who asks who rules a village comes through here. */
var KAGE_REIGN={char_second_raikage:40,char_minato_namikaze:94,char_rasa_kazekage:82},KAGE_ORD=['First','Second','Third','Fourth','Fifth','Sixth','Seventh','Eighth'];
function kageTerms(v){
  var T=KAGE_TERMS[v],k0=T&&S&&T.filter(function(k){return KAGE_REIGN[k[3]];})[0];if(!k0)return T;
  var id=k0[3],end=k0[2],d=S.ledger&&S.ledger.deaths&&S.ledger.deaths[id],dy=d?d.year:S.killed&&S.killed[id]!=null?S.killed[id]:null,saved=S.saved&&S.saved[id]!=null;
  if(saved)end=Math.max(end,dy!=null?Math.min(KAGE_REIGN[id],dy):KAGE_REIGN[id]);else if(dy!=null&&dy>end)end=Math.min(KAGE_REIGN[id],dy);
  if(end===k0[2])return T;
  var ids=[];
  return T.map(function(k){return k===k0?[k[0],k[1],end,k[3]]:k[1]>k0[1]&&k[1]<=end?(k[2]>end?[k[0],end+1,k[2],k[3]]:null):k;}).filter(Boolean).map(function(k){
    if(ids.indexOf(k[3])<0)ids.push(k[3]);var n=ids.indexOf(k[3]);return [KAGE_ORD[n]+' '+k[0].split(' ')[1],k[1],k[2],k[3]];});}
var WARS=[{n:'First Shinobi World War',s:16,e:21},{n:'Second Shinobi World War',s:44,e:50},{n:'Third Shinobi World War',s:52,e:61},{n:'Fourth Great Ninja War',s:79,e:79}]; // tl3: Konoha years 0 = founding; wars.js reads these
function whDiv(v){return !!(window.P4&&P4.wh&&S&&P4.wh.diverged(v,S));}
function whHolderAt(v,y){ // v0.2.26: holder of a diverged village's seat in year y, from the saved history; undefined = not diverged
  if(!whDiv(v))return undefined;var L=P4.wh.line(v)||[],hit=null;
  L.forEach(function(e){if(y>=e.from&&(e.to==null||y<=e.to))hit=e;});
  if(!hit)return null;var c=hit.id&&hit.id!=='player'?CHAR[hit.id]:null;
  return {title:hit.num?P4.wh.title(v,hit.num):hit.t,start:hit.from,c:c||{id:hit.player?'player':(hit.id||null),name:hit.n},player:!!hit.player,npc:!c};}
function kageOf(v,y){var wh=whHolderAt(v,y);if(wh!==undefined)return wh&&!wh.player?wh:null;if(window.P4&&P4.playerKage&&P4.playerKage(v))return null;var t=kageTerms(v);if(!t)return null;var hit=null;t.forEach(function(k){if(y>=k[1]&&y<=k[2]){var c=D.chars.filter(function(x){return x.village===v&&(k[3]?x.id===k[3]:String(x.role).indexOf(k[0])>=0)&&canonAlive(x,y);})[0];if(c)hit={title:k[0],start:k[1],c:c};}});return hit||kageHeir(v,y);}
/* a Kage who died in the last year of his term: the next one takes the hat that same year */
function kageHeir(v,y){var L=kageTerms(v)||[],i=L.findIndex(function(k){return k[1]===y+1;});if(i<1||L[i-1][2]!==y||!CHAR[L[i][3]]||!canonAlive(L[i][3],y))return null;return {title:L[i][0],start:y,c:CHAR[L[i][3]]};}
function isVillageKage(x){var k=kageOf(S.village,curYear());return !!(k&&k.c.id===(x.id||x));}
/* what happened in the world this year: Kage changes, notable deaths, wars, canon events (only people alive that year or dying in it) */
function warLines(y){var L=[],war=null;WARS.forEach(function(w){if(y>=w.s&&y<=w.e)war=w;});
  WARS.forEach(function(w){if(y===w.s)L.push('⚔️ '+w.n+' breaks out.');else if(y===w.e)L.push('🕊️ '+w.n+' ends.');});
  if(war&&y!==war.s&&y!==war.e)L.push('⚔️ '+war.n+': ongoing.'); if(!war)L.push('☮️ No great war is being fought.');return L;}
function worldLines(y){
  var L=[];
  Object.keys(KAGE_TERMS).forEach(function(v){var k=kageOf(v,y);if(k&&k.start===y&&k.c&&WLEDGER.actorStatus(k.c.id,S,y).state!=='dead'&&y>0&&!whDiv(v)&&!(kageHeir(v,y-1)&&(kageOf(v,y-1)||{c:{}}).c.id===k.c.id))L.push((v===S.village?'🏛️ ':'🌍 ')+k.c.name+' becomes the '+k.title+' of '+vname(v)+'.');});
  D.chars.forEach(function(x){var t=TL[x.id];if(!t||t[1]!==y||t[1]>=999||WLEDGER.actorStatus(x.id,S,y).state!=='dead')return;if(S.saved&&S.saved[x.id]!=null)return;if(S.killed&&S.killed[x.id]!=null&&S.killed[x.id]<y)return;if(x.village===S.village||x.clan===S.clan||x.tier==='S'||(S.npc[x.id]&&S.npc[x.id].mt))L.push('🕯️ '+x.name+' ('+x.role.split(',')[0]+') dies.');});
  warLines(y).forEach(function(t){L.push(t);}); // tl3: wars.js replaces warLines (Hokage-changed outcomes, canon cast)
  CANON_EV.forEach(function(e){if(e.y===y&&!/ War (begins|breaks)|War begins/.test(e.t)&&!/begins\./.test(e.t)&&whCanonEvOK(e))L.push('📰 '+e.t);});
  return L;
}
/* known = a meeting record {how,y}, or your family, or your village's Kage (alive this year) */
function isMet(x){var id=x.id||x;if(!canonAlive(id))return false;var n=S.npc[id];if(n&&n.mt)return true;return isVillageKage(CHAR[id]||{id:id});}
function meetChar(id,how){var c=CHAR[id];if(!c||!charMeetable(c))return false;if(isMet(c))return false;var n=npc(id);n.met=1;n.mt={how:how||'a chance meeting',y:curYear()};log('👋 You met '+c.name+' ('+n.mt.how+').','info');return true;}
function meetPool(pred){var y=curYear();return D.chars.filter(function(x){return charMeetable(x,y)&&!isMet(x)&&pred(x);});}
/* load migration + yearly upkeep: purge anyone not alive this year, wipe 'known' flags that have no meeting record; people who died become memories */
function fixTimeline(s){
  if(!s)return s; var keep=S; S=s; try{
    var y=curYear(); s.npc=s.npc||{}; s.passed=s.passed||{};
    if(window.WLEDGER)window.WLEDGER.syncAllSystems(s);
    var pre=s.tlv!==1; // save from before the hard timeline (ph1b 'met' flags, no meeting records)
    Object.keys(s.npc).forEach(function(id){var n=s.npc[id],c=CHAR[id];
      if(!c){delete s.npc[id];return;}
      var oldMet=pre&&!!n.met&&!n.mt; // people you had already met before tl2 count as met
      if(oldMet&&canonAlive(id,y))n.mt={how:'before the timeline update',y:y};
      if(!canonAlive(id,y)){var _drec=window.WLEDGER?window.WLEDGER.getDeath(id,s):null;if((n.mt||oldMet)&&((TL[id]&&y>TL[id][1])||_drec))s.passed[id]=s.passed[id]||{name:c.name,how:n.mt?n.mt.how:'before the timeline update',y:_drec?_drec.year:(n.mt?n.mt.y:y),rel:n.rel,cause:_drec?_drec.cause:''};delete s.npc[id];return;}
      if(!n.mt){delete s.npc[id];}});
    var p=s.partner; if(p&&p.charId&&WLEDGER.actorStatus(p.charId,s,y).state==='dead'&&p.alive){p.alive=false;p.status='widowed';}
    if(s.tlv!==1)s.tlv=1;
    if(typeof repairAcademyState==='function')repairAcademyState(s);
    if(window.WLEDGER)window.WLEDGER.syncAllSystems(s);
  }finally{S=keep;}
  return s;
}
/* yearly meeting chances: clan gatherings, village life; missions can introduce a shinobi of your village */
function metYear(){
  if(S.age<6)return; var c=CLAN[S.clan];
  if(R()<0.35){var p=meetPool(function(x){return x.clan===S.clan;});if(p.length)meetChar(pickA(p).id,'Clan gathering');}
  if(R()<0.2){var q=meetPool(function(x){return x.village===S.village&&x.clan!==S.clan;});if(q.length)meetChar(pickA(q).id,'Village life in '+vname(S.village));}
  if(c.rival&&c.rival.clan&&R()<0.15){var r=meetPool(function(x){return x.clan===c.rival.clan;});if(r.length)meetChar(pickA(r).id,'Clash with the '+cname(c.rival.clan));}
}
function meetOnMission(rk){if(rk==='D'?R()>0.25:R()>0.5)return;var p=meetPool(function(x){return x.village===S.village;});if(p.length)meetChar(pickA(p).id,rk+'-rank mission');}
var DLG={
 talk:{bad:['What do you want? Make it quick.','I have nothing to say to you.','Stay out of my way.','You again. Speak, then leave.'],
       neutral:['Hey. How is training going?','What brings you here?','Nice weather for a walk, isn’t it?','I heard you’ve been busy lately.'],
       good:['It’s always good to see you!','Tell me everything. How have you been?','You look stronger every time we meet.','Got time for tea? My treat.']},
 praise:{bad:['Don’t get smug.','That was luck, nothing more.','Next time won’t be so easy.'],neutral:['Not bad. Keep at it.','Decent work.','Hm. You’re improving.'],good:['Incredible! I’m proud of you.','That’s the spirit, my friend.','You never cease to amaze me.']},
 warn:{bad:['You’ll regret crossing me.','Stay away from me.','Don’t test my patience.'],neutral:['Watch yourself out there.','Be careful.','Don’t get careless.'],good:['Be careful out there, okay?','Come back in one piece.','I’ll be watching your back.']},
 friend_ok:{bad:['Fine. But don’t expect much from me.','Very well. Prove yourself.'],neutral:['Sure, let’s be friends.','I’d like that.'],good:['Of course! I thought we already were.','Friends? Always.']},
 friend_no:{bad:['Friends? With you? Never.','Don’t make me laugh.'],neutral:['Let’s get to know each other better first.','Maybe someday.'],good:['Give it a little more time.','We’re close already, aren’t we?']},
 rival:{bad:['Good. I was hoping for an excuse.','Finally. Let’s settle this.'],neutral:['A rival? Very well.','Fine. Show me what you’ve got.'],good:['You want to be my rival? Alright, I’ll push you.','If it makes you stronger, I’ll be your rival.']},
 train_no:{bad:['Train you? Not a chance.','Go bother someone else.'],neutral:['Not now. Earn my trust first.','Maybe when I know you better.'],good:['Not today, but soon, I promise.']}};
function standing(n){return n.rel<-20||n.st==='enemy'?'bad':n.rel>40||n.st==='friend'?'good':'neutral';}
function dlgLine(n,pool,hook){
  var st=standing(n),a=(DLG[pool]||DLG.talk)[st].slice(); if(hook)a.push(hook);
  var pick=a.filter(function(l){return l!==n.ll;}); if(!pick.length)pick=a;
  var l=pickA(pick); n.ll=l; return l;}
function npc(id){if(!S.npc[id])S.npc[id]={rel:0,st:'',met:0};return S.npc[id];}
function charAct(id,act){
  var c=CHAR[id], n=npc(id), h=c.hooks||{}, line='';
  if(!charMeetable(c)){toast(c.name+' is not around in this year.');return;}
  if(!isMet(c)){toast('You haven’t met '+c.name+' yet.');return;}
  if(!(act==='train'?useTrain():useRel()))return;
  n.met=1;
  if(act==='talk'){n.rel=clamp(n.rel+ri(3,8),-100,100);var st0=standing(n);line=dlgLine(n,st0==='bad'?'warn':st0==='good'?'praise':'talk',st0==='neutral'?h.greeting:st0==='good'?h.praise:h.warning);log('You talked with '+c.name+'.');}
  if(act==='train'){if(n.rel<10&&n.st!=='friend'){n.rel=clamp(n.rel-2,-100,100);line=dlgLine(n,'train_no',h.ask_favour);log(c.name+' would not train you yet.','bad');}else{var k=pickA(['ninjutsu','taijutsu','genjutsu','chakra_control','speed']);var g=ri(2,4)+(TIER_POW[c.tier]>70?1:0);S.stats[k]=clamp(S.stats[k]+g,0,100);gainXP(40+S.level*2);n.rel=clamp(n.rel+4,-100,100);line=dlgLine(n,'praise',h.praise);log('Trained with '+c.name+': '+STAT_LABEL[k]+' +'+g+'.','good');}}
  if(act==='fight'){charFight(c,n);save();render();return;}
  if(act==='kill'){KS.duel(c,n);save();render();return;}
  if(act==='befriend'){if(n.rel>=30||R()<0.15+n.rel/150){n.st='friend';n.rel=clamp(n.rel+12,-100,100);line=dlgLine(n,'friend_ok',h.praise);log('🤝 You and '+c.name+' are now friends.','good');}else{n.rel=clamp(n.rel-3,-100,100);line=dlgLine(n,'friend_no',h.warning);log(c.name+' is not ready to call you a friend.','bad');}}
  if(act==='rival'){n.st='rival';n.rel=clamp(n.rel-15,-100,100);line=dlgLine(n,'rival',h.conflict);S.stats.willpower=clamp(S.stats.willpower+2,0,100);log('🔥 You declared '+c.name+' your rival.','info');}
  save(); render();
  if(line)toast(c.name+' · “'+line+'”');
}

/* ---------- modal ---------- */
function queueModal(m){modalQ.push(m);if(!modalOn)nextModal();}
function nextModal(){
  var m;
  while(modalQ.length){
    m=modalQ.shift();
    if(!m||m.stillValid&&!m.stillValid()){m=null;continue;}
    if(m.build){
      m=m.build();
      if(!m||m.stillValid&&!m.stillValid()){m=null;continue;}
    }
    // Only opt-in, passive reports. A single button can still advance a story.
    if(m.reportGroup&&m.text&&!m.html&&!m.bind&&!m.combatSpec&&!m.fieldSpec&&
       m.choices?.length===1&&!m.choices[0].fn){
      const detail=m.details??m.text;
      if(detail)log((m.title?m.title+' · ':'')+detail,'info',m.reportGroup);
      m=null;continue;
    }
    break;
  }
  if(!m){modalOn=false;if(!HEADLESS){$('modal').classList.remove('on');render();}return;}
  modalOn=true;
  if(m.fieldSpec)return Field.run(m.fieldSpec);
  if(m.combatSpec)return runCombat(m.combatSpec);
  if(HEADLESS||window.SL_AUTO){var ch=pickA(m.choices||[{}]);if(ch&&ch.fn&&!(window.SL_NO_NEWLIFE&&/New Life/.test(ch.text)))ch.fn();afterModalChoice();return nextModal();}
  var h='';
  if(m.tag)h+='<div class="chip">'+esc(m.tag)+'</div>';
  h+=(m.lifeSummary?'<h3 class="life-summary">':'<h3>')+esc(m.title)+'</h3>';
  if(m.html)h+=m.html;
  if(m.text)h+='<div class="mt">'+esc(m.text)+'</div>';
  (m.choices||[]).forEach(function(c,i){h+='<button class="btn" data-i="'+i+'">'+esc(c.text)+'</button>';});
  $('mbox').innerHTML=h; $('modal').classList.add('on');
  Array.prototype.forEach.call($('mbox').querySelectorAll('button[data-i]'),function(b){b.onclick=function(){var c=m.choices[+b.getAttribute('data-i')];if(c.fn)c.fn();afterModalChoice();save();nextModal();};});
  if(typeof m.bind==='function')m.bind();
}
function afterModalChoice(){
  if(S&&S.alive&&S.health<=0)die(S.injuries.length?'Died from injuries':'Died of wounds');
}


/*__COMBAT__*/
/*__FAMILY__*/
/*__TREE__*/
/*__GALLERY__*/
/*__POLITICS__*/
/*__CHILD__*/
/*__WARS__*/
/*__MKU__*/
/*__KS__*/
/*__ANBU2__*/
/*__SPY__*/
/*__EARLY__*/
/*__TEAMBOND__*/
/*__KAGEPOL__*/
/*__CANONAGE__*/
/*__WFOE__*/
/*__WARMODE__*/
/*__FACES__*/
/*__QOL__*/
/*__MASTERY__*/
/*__COMBAT2__*/
/*__SOCIAL__*/
/*__PROGRESS__*/
/*__WORLDMAP__*/
/*__SRANK__*/
/*__UZU__*/
/*__CLANHEAD__*/
/*__STORY__*/
/*__WARPLAY__*/
/*__ROMANCE__*/
/*__DMGRANK__*/
/*__MKBOOST__*/
/*__RASENGAN__*/
/*__MODES__*/
/*__CLEANUP__*/
/*__NEWKG__*/
/*__TREES__*/
/*__LIBPLUS__*/
/*__SWORDS__*/
/*__ERAS__*/
/*__SEALS__*/
/*__WARFRONT__*/
/*__TEAMWAR__*/
/*__ALLOUT__*/
/*__DIALOG__*/
/*__COUNCIL__*/
/*__ROMANCE2__*/
/*__HISTORY__*/
/*__HEIRS__*/
/*__MENUS__*/
/*__MSYS__*/
/*__WARSTORY__*/
/*__WEAPONS__*/
/*__FAME__*/
/*__BINGO__*/
/*__TEACH__*/
/*__CLANLIFE__*/
/*__EYES__*/
/*__DEDUP__*/
/*__SENJU__*/
/*__ALLYCARD__*/
/*__SQUAD__*/
/*__SENGOKU__*/
/*__GMAP__*/
/*__KIN__*/
/*__BIJUU__*/
/*__OWNCLAN__*/
/*__CLANDIP__*/
/*__FOUNDING__*/
/*__TILEWAR__*/
/*__WSLIFE__*/
/*__LEGACY__*/
/*__RUMOUR__*/
/*__COMBO__*/
/*__DUO__*/
/*__BOARD__*/
/*__EPISODE__*/
/*__EPISODE-ARCS__*/
/*__EPISODE-PEOPLE__*/
/*__EPISODE-TRIPS__*/
/*__BEAST__*/
/*__BEAST-KURAMA__*/
/*__BEAST-WORLD__*/
/*__CANONCHILD__*/
/*__CANONCHILD-MINATO__*/
/*__CANONCHILD-MINATO2__*/
/*__INTENT__*/
/*__FRONTLINE__*/
/*__ERAJUMP__*/
/*__DYNASTY__*/
/*__CLANEXPANSION-MAP__*/
/*__VILLAGE-NEGOTIATION__*/
/*__TERRITORY__*/
/*__SHAREDBLOODLINE__*/
/*__VISTA__*/
/*__CLANMEMORY__*/
/*__CHRONICLE__*/
/*__ACADEMY154MOD__*/
/*__SAGE154MOD__*/
/*__COMBAT154MOD__*/
/*__STORY154154MOD__*/
/*__RELATIONSHIPS154MOD__*/
/*__COUNCILVOTE154MOD__*/
/*__BRUSH__*/
/*__NAVART__*/
/*__SKILLART__*/
/*__PORTRAITS__*/
/*__AVATAR__*/
/*__ROGUE__*/
/*__WORLD-LEDGER__*/
/*__FRICTION__*/
/*__DOORS__*/
/*__QUESTS__*/
/*__QUEST-BRIDGE__*/
/*__CRISIS__*/
/*__NINE-DEFENSE__*/
/*__CRISIS-KYUUBI__*/
/*__CRISIS-KANNABI__*/
/*__CRISIS-REASONS__*/
/*__CRISIS-MASSACRE__*/
/*__CRISIS-MASSACRE-WAYS__*/
/*__CRISIS-CRUSH__*/
/*__CRISIS-PAIN__*/
/*__CRISIS-RAIN__*/
/*__CRISIS-DECOY__*/
/*__CRISIS-CLAY__*/
/*__CRISIS-KINKAKU__*/
/*__CRISIS-SANNIN__*/
/*__CRISIS-CLIFF__*/
/*__CRISIS-HARBOUR__*/
/*__CRISIS-LEAVING__*/
/*__CRISIS-FARBANK__*/
/*__CRISIS-ENVOY__*/
/*__CRISIS-THREEDAYS__*/
/*__CRISIS-WHITEFANG__*/
/*__CRISIS-REDSAND__*/
/*__CRISIS-FOREST__*/
/*__CRISIS-BOUNTY__*/
/*__CRISIS-KEYHOLE__*/
/*__CRISIS-KETTLE__*/
/*__CRISIS-LOUD__*/
/*__CRISIS-FOURTH__*/
/*__CRISIS-QUIET__*/
/*__CRISIS-VIGIL__*/
/*__CRISIS-BLANK__*/
/*__CRISIS-TWODOORS__*/
/*__CRISIS-MILL__*/
/*__CRISIS-SHORTWAY__*/
/*__CRISIS-WETPAINT__*/
/*__CRISIS-PROCESSION__*/
/*__CRISIS-BLINDSIDE__*/
/*__CRISIS-WAYS__*/
/*__CRISIS-FRONT__*/
/*__ENGINE__*/
/*__ENGINE-WORLD__*/
/*__ENGINE-KINDS__*/
/*__ENGINE-INSPECT__*/
/*__QUARREL__*/
/*__QUARREL-SCENES__*/
/*__SUMMIT__*/
/*__SUMMIT-KAGE__*/
/*__SUMMIT-SCENES__*/
/*__CHARQUESTS1__*/
/*__CHARQUESTS2__*/
/*__MSNEW__*/
/*__MSNEW-SCENES__*/
/*__EYEFX__*/
/*__FIGHTREAD__*/
/*__HARDFOE__*/
/*__PATHS__*/
/*__LEARNWAYS__*/
/*__LEARNWAYS-SCENES__*/
/*__PATHS-DATA__*/
/*__ALLLEVELS__*/
/*__INVENT__*/
/*__INVENT-SCENES__*/
/*__TRAINING__*/
/*__TRAINING-SCENES__*/
/*__FACEMAKER__*/
/*__LEGEND__*/
/*__LEGEND-SCENES__*/
/*__WARROAD__*/
/*__CLANFIGHT__*/
/*__NPCSIM__*/
/*__CLANFOLK__*/
/*__UPGRADES__*/
/*__TRAVEL__*/
/*__SPIN__*/
/*__GODEYES__*/
/*__CINE-SPIN__*/
/* ---------- rendering ---------- */
function bar(label,v,color){return '<div class="bar">'+label+' <b style="color:var(--text)">'+Math.round(v)+'%</b><div class="tr"><div class="fi" style="width:'+clamp(v,0,100)+'%;background:'+color+'"></div></div></div>';}
function relBar(v){v=clamp(v||0,-100,100);var l=v<0?50+v/2:50,w=Math.abs(v)/2;return '<div class="relbar"><i style="left:'+l+'%;width:'+w+'%;background:'+(v<0?'var(--bad)':'var(--good)')+'"></i><i style="left:50%;width:1px;background:#666"></i></div>';}
function render(){
  if(HEADLESS||!S)return;
  var c=CLAN[S.clan], V=VILLAGES[S.village]||{};
  $('crest').textContent=c.jp?c.jp.charAt(0):(V.e||'忍');
  fixName();$('hname').textContent=S.name+(surname()?' '+surname():'');
  $('hsub').textContent=rankTitle()+' · Lv '+S.level+' · '+(V.e||'')+' '+(V.n||'');
  $('hage').textContent=(S.alive?'Age ':'† ')+S.age; if($('yearbar'))$('yearbar').textContent='📅 Year '+curYear()+' · '+eraName(curYear());
   $('hryo').textContent=fmt(S.ryo)+' ryō · 📜'+S.actions+' · 🏋'+trainLeft()+' · 💬'+relLeft();
  $('bars').innerHTML=bar('❤️ Health',S.health,'var(--good)')+bar('😊 Happiness',S.happiness,'var(--gold)')+bar('🔵 Chakra',S.stats.chakra_reserve,'var(--accent2)')+bar('⭐ Reputation',clamp(S.rep,0,100),'var(--accent)');
  $('bars').innerHTML+=xpBarHTML(); var _sp=$('xp-sp'); if(_sp)_sp.onclick=function(){mtModal();};
  $('age-btn').innerHTML=S.alive?'AGE<br>+1':(S.kids.some(function(k){return k.alive;})?'NEXT<br>GEN':'NEW<br>LIFE');
  var h=''; var mn=$('main'); if(mn.dataset)mn.dataset.view=tab; mn.className=(tab==='skills')?'tree':'';
  if(tab==='life'){S.log.slice(-120).forEach(function(e){h+='<div class="ev '+e.c+'"><div class="ag">AGE '+e.a+'</div><p>'+logHTML(e.t)+'</p></div>';});mn.innerHTML=h+Scars.self()+Letters.notice();mn.scrollTop=mn.scrollHeight;return;}
  if(tab==='ninja')h=ninjaTab(); if(tab==='skills')h=skillsTab(); if(tab==='blood')h=bloodTab(); if(tab==='people')h=peopleTab();
  mn.innerHTML=h; bindMain();
}
function xpBarHTML(){
  var need=needXP(), pct=clamp(S.xp/need*100,0,100), nr=nextRankInfo();
  var parts=nr?nr.parts.map(function(p){return '<span class="'+(p.ok?'ok':'')+'">'+(p.ok?'✓ ':'')+esc(p.t)+'</span>';}).join(' · '):'';
  return '<div id="xpbox"><div class="xprow"><span class="xplv">LV '+S.level+'</span><div class="xptr"><div class="xpfi" style="width:'+pct+'%"></div><span class="xptx">'+S.xp+' / '+need+' XP</span></div><button id="xp-sp" class="xpsp" title="Jutsu mastery">🌀 '+mtSum()+'</button></div>'+
    '<div class="xpnext" title="'+esc((nr?nr.text:'')+(nr&&nr.parts.length?' · '+nr.parts.map(function(p){return p.t;}).join(' · '):''))+'"><b>Next rank</b> · '+esc(nr?nr.text:'')+(parts?' <span class="xpparts">'+parts+'</span>':'')+(lastXpMsg?'<span class="xpgain">'+esc(lastXpMsg)+'</span>':'')+'</div></div>';
}
function rankCard(){var nr=nextRankInfo();if(!nr)return '';return '<div class="card"><div class="muted"><b>Next rank:</b> '+esc(nr.text)+'</div></div>';}
function act(a,arg,label,sub,dis){return '<button class="btn" data-a="'+a+'" data-g="'+esc(arg||'')+'"'+(dis?' disabled':'')+'><div class="grow">'+label+(sub?'<small>'+sub+'</small>':'')+'</div></button>';}
function ninjaTab(){
  var _isRg=!!(S.rogue&&S.rogue.active);
  var _rgTitle=_isRg?(typeof rgRankInfo==='function'?rgRankInfo(S.rogue.rank).label:'Missing-Nin'):rankTitle();
  var h='<h2>'+(_isRg?'🩸 ':'🥷 ')+esc(_rgTitle)+' · Level '+S.level+'</h2>'+(window.anbuPanel?anbuPanel():'')+'<div class="card"><div class="muted">Jutsu mastery: <b>'+mtSum()+'</b> · Energy this year: <b>'+S.actions+'</b>/4 · Power '+Math.round(power())+'</div></div>'+rankCard();
  if(!S.alive)return h+'<div class="muted">This life is over.</div>';
  h+=cbVitalityCard()+FieldIntel.panel();
  if(window.politicsCard)h+=politicsCard();
  if(window.childCard)h+=childCard();
  if(window.earlyCard)h+=earlyCard();
  if(_isRg){
    h+='<h3>🏴 Underworld Contracts</h3><div class="card muted" style="font-size:12px">Missing-Nin cannot take hidden village missions. Open the <b>Rogue Hub</b> above for Bingo Book Bounties, War Interventions, and Territory Protection.</div>';
  } else {
    h+='<h3>Missions</h3>';
    if(RANK_IDX[S.rank]<2)h+='<div class="muted">'+(window.WS&&WS.active()?'Survive your first battle (around age 8) to take missions.':'Graduate from the Academy to take missions.')+'</div>';
    else ['D','C','B','A','S'].forEach(function(r){var M=MISSIONS[r];var ok=RANK_IDX[S.rank]>=M.minR&&(!M.minLv||S.level>=M.minLv);h+=act('mission',r,'<span class="rk '+r+'">'+r+'</span>'+r+'-rank mission',ok?'Reward '+fmt(M.ryo[0])+'–'+fmt(M.ryo[1])+' ryō · '+({D:'rarely',C:'sometimes',B:'often',A:'usually',S:'always'}[r])+' a fight'+(r==='S'?' · DEADLY':r==='A'?' · dangerous':''):(RANK_IDX[S.rank]<M.minR?'Needs '+rankLabel(M.minR):'Needs level '+M.minLv),!ok);});
  }
  if(S.rank==='genin'&&S.village!=='village_none'&&!(window.WS&&WS.active()))h+=acExamButton();
  h+='<h3>Training</h3>'+act('trplan','','🏋 '+esc(TRAIN.names()),'Grows by itself all year. Extra sessions for lessons and children: '+trainLeft())+act('gotree','','🌀 Skill tree','Your jutsu, and what comes next');
  h+=satchelHTML();
  h+='<h3>Health</h3>'+act('rest','','😌 Rest','+health, +happiness')+act('hospital','','🏥 Hospital','Costs ryō; treats injuries');
  h+=Scars.self();
  h+='<h3>Stats</h3><div class="card">'+SHOWN_STATS.map(function(k){return '<div class="stat"><span>'+STAT_LABEL[k]+'</span><b>'+S.stats[k]+'</b></div>';}).join('')+'<div class="stat"><span>Fights W/L/fled</span><b>'+[S.combats.w,S.combats.l,S.combats.f].join('/')+'</b></div>'+(S.traits.length?'<div class="stat"><span>Traits</span><b style="font-size:11px;text-align:right">'+esc(S.traits.map(traitName).join(', '))+'</b></div>':'')+'<div class="stat"><span>Missions D/C/B/A/S</span><b>'+[S.missions.D,S.missions.C,S.missions.B,S.missions.A,S.missions.S].join('/')+'</b></div></div>';
  return h;
}
function bloodShowcase(id){
  if(EYEFX.mine(id))return '<button class="btn" data-eyefx="'+id+'">▶ Show your eyes</button>';
  return (kgAwakenHTML(id)||window.SL_SRANK_VFX?.awakenKey(id))?'<button class="btn" data-kg-show="'+esc(id)+'">▶ Showcase '+esc(D.kgs[id].name)+'</button>':'';
}
if(!HEADLESS)document.addEventListener('click',function(ev){
  var b=ev.target.closest&&ev.target.closest('[data-kg-show]');
  if(!b||!S)return;
  var id=b.getAttribute('data-kg-show'),html=kgAwakenHTML(id);
  if(!hasKG(id)||!D.kgs[id])return;
  if(window.SL_SRANK_VFX?.awakenKey(id)){SL_SRANK_VFX.playAwakening(id);return;}
  if(!html)return;
  var box=document.createElement('dialog');
  box.style.cssText='margin:auto;width:min(90vw,340px);box-sizing:border-box;padding:18px;border:1px solid #b79960;border-radius:18px;background:#090a11;color:#ffe5af;text-align:center';
  box.innerHTML='<h3 style="color:inherit;margin:4px">'+esc(D.kgs[id].name)+'</h3><div data-stage>'+html+'</div><button class="btn" data-replay>▶ Replay</button><button class="btn" data-close>Close</button>';
  box.setAttribute('aria-label',D.kgs[id].name+' showcase');
  box.querySelector('[data-replay]').onclick=function(){box.querySelector('[data-stage]').innerHTML=html;};
  box.querySelector('[data-close]').onclick=function(){box.close();};
  box.onclose=function(){box.remove();b.focus({preventScroll:true});};
  document.body.appendChild(box);box.showModal();
});
function bloodTab(){
  var c=CLAN[S.clan], h='<h2>👁️ Bloodline</h2>';
  var ids=Object.keys(S.kg);
  if(!ids.length)h+='<div class="card muted">No Kekkei Genkai awakened'+(c.kg.length?' yet. Your clan can carry: '+c.kg.map(function(k){return D.kgs[k]?D.kgs[k].name:k;}).join(', ')+'. Awakening odds come from the clan database; some are extremely rare.':'. Your path relies on hard work and the generic arts.')+'</div>';
  ids.forEach(function(id){var k=D.kgs[id],s=S.kg[id];if(id==='kg_mangekyo_sharingan'||id==='kg_eternal_mangekyo_sharingan')return;
    if(usesClanMastery(id)){h+='<div class="card"><b>'+esc(k.name)+'</b> · Awakened<div class="muted">Clan mastery '+mtGet('clan').lv+'/5</div></div>'+bloodShowcase(id);return;}
    var st=k.stages[s.stage]||{};h+='<div class="card"><b>'+esc(k.name)+'</b> <span class="muted">'+esc(k.jp)+'</span><div class="muted">Stage: <b>'+esc(st.name||'')+'</b> · Mastery '+s.mastery+'/100</div><div class="muted">'+esc((st.fx||[]).join(' · '))+'</div>'+relBarPos(s.mastery)+'</div>'+bloodShowcase(id)+(S.alive?act('gotree','','🌀 '+k.name+' in the skill tree','It grows when you train your path'):'');});
  if(S.mk){
    h+='<h3>Mangekyō'+(hasKG('kg_eternal_mangekyo_sharingan')?' (Eternal)':'')+'</h3><div class="card">'+MKU.eyeHTML()+
      '<div class="muted" style="margin-top:6px">Eye strain: '+(hasKG('kg_eternal_mangekyo_sharingan')?'0 (EMS)':S.strain+'/100')+(S.blind?' · BLIND':'')+'</div></div><button class="btn" data-eyefx="'+(hasKG('kg_eternal_mangekyo_sharingan')?'kg_eternal_mangekyo_sharingan':'kg_mangekyo_sharingan')+'">▶ Show your eyes</button>'+(S.alive?act('gotree','','🌀 Train Mangekyō in the skill tree','Bloodline training is in the Skills tab'):'');
  }
  return h;
}
function relBarPos(v){return '<div class="bar"><div class="tr"><div class="fi" style="width:'+clamp(v,0,100)+'%;background:var(--gold)"></div></div></div>';}
function peopleLists(){var yr=curYear(),alive=D.chars.filter(function(x){return charMeetable(x,yr);}).map(function(x){if(window.VLEAD&&VLEAD.isDisplacedCanonKage(x.id,x.village,yr)){var cp=Object.assign({},x);cp.role=VLEAD.neutralRole(x,x.village,yr);return cp;}return x;}),c=CLAN[S.clan];
  var list=alive.filter(function(x){return x.village===S.village||x.clan===S.clan||(c.rival&&x.clan===c.rival.clan);});
  if(list.length<6)list=list.concat(alive.filter(function(x){return list.indexOf(x)<0;}).slice(0,8-list.length));
  return {alive:alive,list:list,known:alive.filter(function(x){return isMet(x);}),unknown:alive.filter(function(x){return !isMet(x);})};}
function metLine(x){var n=S.npc[x.id];return n&&n.mt?'Met: '+n.mt.how+', Year '+n.mt.y:(isVillageKage(x)?'Your village’s '+kageOf(S.village,curYear()).title:'');}
function peopleTab(){
  var c=CLAN[S.clan], h='<h2>👥 People</h2>'+Letters.panel()+Crow.panel()+Scars.roster(false)+generationHTML()+powerhouseHTML()+'<h3>Family</h3>';
  S.family.forEach(function(f){if(f.age<0)return;var fc=socCardFace('f',f);h+='<div class="card pcard">'+fc.face+'<div class="grow"><b>'+esc(f.name)+'</b> <span class="muted">'+f.role+' · '+(f.alive?'age '+f.age:'deceased')+(f.mk?' · Mangekyō'+MKU.famTag(f):'')+(f.canon?' · canon':'')+'</span>'+(f.spouse?'<div class="muted">⚭ married to '+esc(f.spouse.name)+' ('+esc(cname(f.spouse.clan))+')</div>':'')+'<div>'+fc.chip+'</div>'+relBar(f.rel)+FamilyLife.card(f)+(S.alive&&f.alive&&S.age>=4&&FamilyLife.available(f)?'<button class="chip actchip" data-a="soc" data-g="f|'+f.id+'">💬 Interact</button>':'')+'</div></div>';});
  h+=famPeopleHTML();
  var contacts=window._QUESTS_API?.contactCards?.(S);
  if(contacts)h+='<h3>Story contacts</h3>'+contacts;
  h+='<h3>Clan relations</h3><div class="card">';
  var keys=[S.clan,S.village]; if(c.rival&&c.rival.clan)keys.push(c.rival.clan); Object.keys(S.rel).forEach(function(k){if(keys.indexOf(k)<0)keys.push(k);});
  keys.forEach(function(k){if(k==='clanless')return;h+='<div style="margin-bottom:6px"><span class="muted">'+(k.indexOf('village_')===0?vname(k):cname(k))+(c.rival&&k===c.rival.clan?' <span class="chip no">rival clan</span>':'')+' · '+(S.rel[k]||0)+'</span>'+relBar(S.rel[k])+'</div>';});
  h+='</div><h3>Shinobi you can meet</h3><div class="muted" style="margin-bottom:6px">Characters from your '+(window.WS&&WS.active()?'land':'village')+', your clan and your rival clan. Talking uses 1 relationship action (💬 '+relLeft()+' left this year); training uses training points. You can only talk to people you have met.</div>';
  var yr=curYear(),PL=peopleLists();
  var known=PL.known,unknown=PL.list.filter(function(x){return !isMet(x);});
  if(!known.length)h+='<div class="muted">You haven’t met anyone yet. Missions, clan gatherings and events introduce you to shinobi.</div>';
  known.forEach(function(x){if(window.WLEDGER&&window.WLEDGER.isDead(x.id))return;var n=S.npc[x.id]||{rel:0,st:''};
    var _wlV=S.ledger&&S.ledger.vendettas&&S.ledger.vendettas[x.id]&&S.ledger.vendettas[x.id].active?S.ledger.vendettas[x.id]:null;
    var _wlRx=window.WLEDGER?window.WLEDGER.getReactionsFor(x.id):[];var _wlLast=_wlRx.length?_wlRx[_wlRx.length-1]:null;
    var xc=socCardFace('c',{cid:x.id,rel:n.rel,emo:n.emo});h+='<div class="card pcard">'+xc.face+'<div class="grow"><b>'+esc(x.name)+'</b> <span class="chip">'+x.tier+'</span>'+(isVillageKage(x)?'<span class="chip ok">'+esc(VILLAGES[S.village].kage)+'</span>':'')+(n.st?'<span class="chip '+(n.st==='friend'?'ok':'no')+'">'+n.st+'</span>':'')+(_wlV?'<span class="chip no">🩸 Vendetta</span>':'')+(x.cls!=='canon'?'<span class="chip">'+x.cls+'</span>':'')+'<div class="muted">'+esc(window.VLEAD?VLEAD.neutralRole(x,x.village,yr):x.role)+' · '+(x.clan?cname(x.clan):'No clan')+' · age '+charAgeIn(x,yr)+'</div>'+(metLine(x)?'<div class="muted" style="font-size:12px">🤝 '+esc(metLine(x))+'</div>':'')+(_wlLast?'<div class="muted" style="font-size:11.5px;color:var(--bad)">📜 '+esc(_wlLast.line)+'</div>':'')+MKU.charLine(x.id)+'<div>'+xc.chip+(n.crush?'<span class="chip">💘 crush</span>':'')+'</div>'+relBar(n.rel)+
      (S.alive&&S.age>=5?'<button class="chip actchip" data-a="soc" data-g="c|'+x.id+'">💬 Interact</button>':'')+'</div></div>';});
  var pa=Object.keys(S.passed||{});var wlDead=(S.ledger&&S.ledger.deaths)?Object.keys(S.ledger.deaths).filter(function(k){return k.indexOf('char_')===0&&!S.passed[k]&&S.npc&&S.npc[k]&&S.npc[k].mt;}):[];
  if(pa.length||wlDead.length)h+='<div class="card muted">🕯️ Deceased &amp; Remembered: '+pa.map(function(i){var q=S.passed[i];return esc(q.name)+' ('+(q.cause?esc(q.cause)+', ':'')+'Year '+q.y+')';}).concat(wlDead.map(function(i){var d=S.ledger.deaths[i];return esc(d.name)+' ('+esc(d.cause||'Deceased')+', Year '+d.year+')';})).join(' · ')+'</div>';
  if(unknown.length)h+='<div class="card muted">🔒 '+unknown.length+' shinobi you haven’t met yet. Meet them through missions, events or your clan.</div>';
  return h;
}
function bindMain(){
  Array.prototype.forEach.call($('main').querySelectorAll('[data-a]'),function(b){b.onclick=function(){
    var a=b.getAttribute('data-a'),g=b.getAttribute('data-g');
    if(a==='mission')missionBrief(g);if(a==='gotree'){tab='skills';setTab();render();}if(a==='exam')chuninExam();if(a==='rest')rest();if(a==='hospital')hospital();
    if(a==='learn'){mtLearn(g);}
    if(a==='trplan')TRAIN.open();if(a==='trpin'){TRAIN.pinJutsu(g);render();}
    if(a==='scroll'){if(useScroll(g))render();}
    treeAction(a,g);
    if(a==='char'){var p=g.split('|');socAct('c',p[0],p[1]);}
    if(a==='soc'){var q=g.split('|');socMenu(q[0],q[1]);}
    famBind(a,g);
  };});
  if(tab==='skills')treeBind();
}

/* ---------- creation UI ---------- */
var birthGroups = {
  warring: [[-30,'Hashirama, Madara & Mito'],[-56,'Butsuma & Tajima'],[-26,'Tobirama & Izuna']],
  found: [[0,'Founding children · Ōnoki'],[6,'Hiruzen & Danzō']],
  ww1: [[16,'War children'],[6,'Hiruzen & Danzō'],[20,'Sakumo'],[24,'Tsunade, Jiraiya & Orochimaru']],
  ww2: [[24,'Tsunade, Jiraiya & Orochimaru'],[30,'Fugaku'],[38,'Minato & Kushina']],
  war3: [[52,'Shisui'],[38,'Minato & Kushina'],[48,'Kakashi, Obito & Rin']],
  mass: [[57,'Itachi'],[61,'Neji'],[52,'Shisui'],[62,'Sasuke & Naruto']],
  naruto: [[62,'Naruto, Sasuke & Hinata'],[61,'Neji'],[60,'Haku'],[66,'Konohamaru']]
};
function configureBirthGroup(){
  var era=$('c-era'), group=$('c-generation'), note=$('c-generation-note');
  function preview(){
    var year=Number(group.value);
    note.textContent=era.value==='rand'?'Your timeline and generation will be drawn together.':
      year<0?'Born before the villages. Train with clan peers from age six.':
      'Born in year '+year+'. Classmates depend on your village and Academy intake. Names show your age group.';
  }
  era.onchange=function(){
    var rows=birthGroups[era.value]||[];
    group.disabled=!rows.length;
    group.innerHTML=rows.length?rows.map(function(row){
      return '<option value="'+row[0]+'">'+esc(row[1])+' · Year '+row[0]+'</option>';
    }).join(''):'<option>Random</option>';
    group.selectedIndex=0;
    preview();
  };
  group.onchange=preview;
  era.onchange();
}
function birthSelection(era,random){
  var rows=birthGroups[era.id]||[[era.by,era.n]];
  var row=random?pickA(rows):rows[$('c-generation').selectedIndex]||rows[0];
  return {timeline:era.id,year:row[0],name:row[1]};
}
function openCreate(){
  modalQ=[];modalOn=false; if(HEADLESS)return;
  $('modal').classList.remove('on');
  var opts=D.clans.slice().sort(function(a,b){return a.id==='clanless'?-1:b.id==='clanless'?1:a.name.localeCompare(b.name);});
  var h='<h1>忍 Shindai</h1><p class="muted">Choose your name and clan — or no clan. Your clan decides which villages you can start in.</p>'+
    '<div class="lbl">First name</div><input id="c-name" maxlength="16" value="'+pickA(FIRST)+'">'+
    '<div class="lbl">Gender</div><select id="c-sex"><option value="m">Male</option><option value="f">Female</option></select>'+
    '<div class="lbl">Clan</div><select id="c-clan">'+opts.map(function(c){return '<option value="'+c.id+'">'+(c.id==='clanless'?'— No clan (clanless) —':esc(c.name)+(c.jp?' '+c.jp:''))+(c.cls&&c.cls!=='canon'&&c.id!=='clanless'?' ['+c.cls+']':'')+'</option>';}).join('')+'</select>'+
    '<div class="lbl">Timeline</div><select id="c-era">'+ERA_PICK.map(function(e){return '<option value="'+e.id+'"'+(e.id==='naruto'?' selected':'')+'>'+e.n+'</option>';}).join('')+'<option value="rand">🎲 Random</option></select>'+
    '<label class="lbl" for="c-generation">Birth generation</label><select id="c-generation"></select><div class="muted" id="c-generation-note"></div>'+
    '<div id="c-info" class="card muted" style="margin-top:8px"></div><div class="lbl">Village</div><select id="c-vil"></select><div id="c-vnote" class="muted" style="margin-top:5px"></div>'+
    '<button class="btn pri" id="c-go" style="margin-top:18px">Begin Life</button>';
  try{var g=JSON.parse(localStorage.getItem(GRAVE_KEY)||'[]');if(g.length)h+='<h3>Past lives</h3>'+g.slice(0,8).map(function(s){return '<div class="card muted"><b style="color:var(--text)">'+esc(s.name)+'</b> · '+esc(s.clan)+' · '+esc(s.rank)+' · died at '+s.age+(s.mk?' · '+esc(s.mk):'')+'</div>';}).join('');}catch(e){}
  var cr=$('create'); cr.innerHTML=h; cr.style.display='block';
  var sel=$('c-clan'); sel.value=opts[1].id;
  function upd(){var c=CLAN[sel.value];
    $('c-info').innerHTML='<b style="color:var(--text)">'+esc(c.name)+'</b> · '+esc(c.cls)+'<br>'+esc(c.summary||c.history)+(c.kg.length?'<br>Kekkei Genkai: '+c.kg.map(function(k){return D.kgs[k]?D.kgs[k].name:k;}).join(', '):'')+(c.rival&&c.rival.clan?'<br>Rival clan: <b style="color:var(--bad)">'+esc(cname(c.rival.clan))+'</b>':'');
    $('c-vil').innerHTML=c.villages.map(function(v){return '<option value="'+v.id+'">'+(VILLAGES[v.id]?VILLAGES[v.id].e+' ':'')+esc(vname(v.id))+(v.primary?' (main)':'')+'</option>';}).join('');
    vupd();}
  function vupd(){var c=CLAN[sel.value],v=c.villages.filter(function(x){return x.id===$('c-vil').value;})[0];$('c-vnote').textContent=v?v.note:'';}
  configureBirthGroup();
  sel.onchange=upd; $('c-vil').onchange=vupd; upd();
  $('c-go').onclick=function(){var nm=($('c-name').value||'').trim()||'Nameless';cr.style.display='none';tab='life';setTab();var ev=$('c-era').value,ep=ev==='rand'?pickA(ERA_PICK):ERA_PICK.filter(function(e){return e.id===ev;})[0];var group=birthSelection(ep,ev==='rand');newLife({name:nm,sex:$('c-sex').value,clan:sel.value,village:$('c-vil').value,by:group.year,generation:group});};
}
function setTab(){Array.prototype.forEach.call(document.querySelectorAll('.tab'),function(t){t.classList.toggle('on',t.getAttribute('data-t')===tab);});}
function menu(){
  var h='<h2>☰ Menu</h2>';
  if(S)h+='<div class="card muted">'+esc(S.name)+' · '+esc(cname(S.clan))+' · '+esc(vname(S.village))+'</div>';
  h+='<button class="btn" id="m-new">🔁 New Life</button><button class="btn" id="m-tree">🌳 Family tree</button><button class="btn" id="m-grave">🪦 Graveyard</button><button class="btn" id="m-auto">'+(S&&S.autoCombat?'✅':'⬜')+' Auto-resolve all fights</button><button class="btn" id="m-jgal">📜 Jutsu gallery</button><button class="btn" id="m-close">Close</button>'+
    '<div class="muted" style="margin-top:14px">Shindai v'+QOL_VER+' · data '+D.meta.built+'<br>'+D.meta.counts.clans+' clans · '+D.meta.counts.techniques+' techniques · '+D.meta.counts.kg+' Kekkei Genkai · '+D.meta.counts.characters+' characters.<br>Fan-made simulator. Labels: canon / anime-only / simulator-original.</div>';
  $('menu-pn').innerHTML=h;$('menu').classList.add('on');
  $('m-close').onclick=function(){$('menu').classList.remove('on');};
  $('m-new').onclick=function(){$('menu').classList.remove('on');if(!S||!S.alive||confirm('Abandon this life and start a new one?'))openCreate();};
  $('m-jgal').onclick=function(){$('menu').classList.remove('on');jutsuGallery();};
  $('m-tree').onclick=function(){$('menu').classList.remove('on');if(S)showTree();};
  $('m-grave').onclick=function(){$('menu').classList.remove('on');showGrave();};
  $('m-auto').onclick=function(){if(S){S.autoCombat=!S.autoCombat;save();}menu();};
}
function boot(){
  if(HEADLESS)return;
  $('age-btn').onclick=function(){if(!S){openCreate();return;}if(!S.alive){showSummary();return;}ageUp();};
  Array.prototype.forEach.call(document.querySelectorAll('.tab'),function(t){t.onclick=function(){tab=t.getAttribute('data-t');setTab();render();};});
  $('menu-btn').onclick=menu; $('menu').onclick=function(e){if(e.target.id==='menu')$('menu').classList.remove('on');};
  var raw0=null,hurt=false;try{raw0=localStorage.getItem(SAVE_KEY);}catch(e){}try{S=JSON.parse(raw0||'null');}catch(e){S=null;hurt=true;}
  try{if(S){S=migrateProg(remapLife(S));if(typeof normalizeSaveBlood==='function')normalizeSaveBlood(S);if(window.P4)P4.ensure(S);if(S.by==null)S.by=BIRTH_DEFAULT;fixSex(S);fixTimeline(S);inv();}}catch(e){if(window.SL_DEBUG)throw e;S=null;hurt=true;}
  if(S&&(S.v!==2||!CLAN[S.clan]))hurt=true;
  if(!S){try{var old=JSON.parse(localStorage.getItem(OLD_SAVE_KEY)||'null');if(old&&old.v===1){old.clan=aliasClan(old.clan);if(CLAN[old.clan]){S=fixTimeline(fixSex(migrateProg(remapLife(migrateV1(old)))));save();}}}catch(e){S=null;}}
  if(S&&S.v===2&&CLAN[S.clan]){MKU.childClean(S);MKU.ensure(S);render();if(!S.alive)showSummary();}else{S=null;openCreate();if(hurt&&raw0&&typeof backupRescue==='function')backupRescue(raw0);}
}
window.ShinobiLife={learnways:LW,invent:INVENT,training:TRAIN,legend:LEGEND,paths:PATHS,quests:window._QUESTS_API,questBridge:window.QBRIDGE,characterProfile:function(st){return window._characterProfile?window._characterProfile(st):null;},npcReaction:function(t,st){return window._npcReaction?window._npcReaction(t,st):null;},portraitFor:function(c,y){return window._portraitFor?window._portraitFor(c,y):null;},portraitHTML:function(c,o){return window._portraitHTML?window._portraitHTML(c,o):'';},uzFallYear:uzFallYear,evVariant:evVariant,pickClanEvent:pickClanEvent,canonAlive:canonAlive,charMeetable:charMeetable,pickCanon:pickCanon,fixTimeline:fixTimeline,worldLines:worldLines,kageOf:kageOf,WARS:WARS,peopleLists:peopleLists,isMet:isMet,meetChar:meetChar,relLeft:relLeft,dlgLine:dlgLine,standing:standing,isVillageKage:isVillageKage,ageSummary:ageSummary,fixSex:fixSex,PN:PN,curYear:curYear,eraName:eraName,charMeetable:charMeetable,charAgeIn:charAgeIn,TL:TL,ERA_PICK:ERA_PICK,yearEvents:yearEvents,inv:inv,dropRewards:dropRewards,useScroll:useScroll,nodeForTech:nodeForTech,tqBlock:tqBlock,RW:RW,playerClans:playerClans,clanNodes:clanNodes,nodeLv:nodeLv,openNodes:OPEN_NODES,jutsuGate:JUTSU_GATE,setTab:function(t){tab=t;render();},combat:combatAPI,fam:famAPI,fight:fight,continueAs:continueAs,newLife:newLife,ageUp:ageUp,state:function(){return S;},learn:learn,mission:mission,train:train,trainKG:trainKG,gainXP:gainXP,promote:promote,checkPromotions:checkPromotions,PROG:PROG,RANK_RULES:RANK_RULES,nextRankInfo:nextRankInfo,migrateProg:migrateProg,treeLayout:treeLayout,treeTab:treeTab,TR:TR,levelBanner:levelBanner,needXP:needXP,spEarnedTo:spEarnedTo,trainLeft:trainLeft,chuninExam:chuninExam,charAct:charAct,hospital:hospital,rest:rest,findNode:findNode,nodeBlock:nodeBlock,nodeVisible:nodeVisible,awaken:awaken,jutsuGallery:jutsuGallery,jgAPI:jgAPI,remapLife:remapLife,aliasClan:aliasClan,myBranches:myBranches,summary:summary};
window.ShinobiLife.lib={section:libSection,sections:libSections,secOpen:libSecOpen,take:libTake,block:libScrollBlock,tier:libTierBlock,list:libList,adapt:libAdapt,owned:libOwned,natures:libNatures,merit:libMerit,meritBonus:libMeritBonus,tierLv:libTierLv,tab:libraryTab,bar:libBarHTML,register:libRegister,yearLeft:libYearLeft,TIER:LIB_TIER};
window.ShinobiLife.mku=MKU;window.ShinobiLife.dedup=DD;window.ShinobiLife.senju=SJ;window.ShinobiLife.teach=TC;window.ShinobiLife.clanlife=MBL;window.ShinobiLife.msys=MSYS;window.ShinobiLife.trDup=TR_DUP;window.ShinobiLife.eyes=EY;window.ShinobiLife.eras={ch:ER_CH,news:ER_NEWS,intro:ER_INTRO,year:erYear,ensure:erS,ok:erOK,play:erPlay,eraId:erEraId};window.ShinobiLife.swords={list:SW_LIST,holder:swHolder,year:swYear,gain:swGain,lose:swLose,ensure:swS,vacant:swVacant,nodes:SW_NODES};window.ShinobiLife.clan={ensure:khEnsure,isHead:khIsHead,act:khAct,ok:khOk,year:khYear,take:khTakeHead,rivals:khRivals,headChar:khHeadChar,acts:KH_ACTS,modal:khModal,info:KH_INFO,fac:khFac};window.ShinobiLife.story={ev:ST_EV,year:stYear,ensure:stS,alive:function(i,y){return canonAlive(i,y);}};window.ShinobiLife.libplus={nodes:LP_N};window.ShinobiLife.trees={nodes:TR_N,kg:TR_KG,clan:TR_CLAN};window.ShinobiLife.newkg={kg:NK_KG,nodes:NK_N,roll:nkRoll,year:nkYear};window.ShinobiLife.modes={year:mdYear,talk:mdTalk,ver:mdVer,ensure:mdS};window.ShinobiLife.rasengan={give:rgGive,year:rgYear,nodes:RG_N};window.ShinobiLife.dmg={rank:DR_RANK,done:DR_DONE};window.ShinobiLife.romance={why:rmWhy,female:RM_FEMALE};window.ShinobiLife.warplay={year:wpYear,why:wpWhy,prevented:wpPrevented,ensure:wpS};window.ShinobiLife.uzu={year:uzYear,leader:uzLeader,fall:uzFall,ensure:uzEnsure,fallen:uzFallen,siege:uzSiege,other:uzOther};window.ShinobiLife.srank={arcs:SRK_ARCS,pool:srkPool,next:srkNext,capture:srkCapture,act:srkPA,year:srkYear,captive:srkCaptive,list:srkList,prison:srkPrison};window.ShinobiLife.world={ensure:wdEnsure,act:function(a,v,g){return wdAct(a,v,g);},year:wdYear,modal:worldModal,startWar:wdStartWar,peace:wdPeace,atWar:wdAtWar,regions:wdRegionsOf,free:wdFree,regionsAll:WR};window.ShinobiLife.social={acts:SOC_ACTS,act:socAct,menu:socMenu,alliance:socAllianceSpouse,canonFamily:socCanonFamily,emo:socEmo};window.ShinobiLife.mt={ensure:mtEnsure,add:mtAdd,track:mtTrack,block:mtBlock,AGE:MT_AGE,learn:mtLearn,senseiPick:mtSenseiPick,art:jutsuArt,XP:MT_XP,NEED:MT_NEED};
window.ShinobiLife.qol={slotKey:slotKey,curSlot:curSlot,importSave:importSave,ageToNext:ageToNext,timeline:timelineModal,battles:battlesModal,treeHTML:treeHTML};
window.ShinobiLife.allycard=window.NPC_CARD;window.ShinobiLife.rogue=window.RG;window.ShinobiLife.gmap=window.GW_API;window.ShinobiLife.ledger=window.WLEDGER;
window.ShinobiLife.jf={missing:famMissing,block:famBlock,reward:jfReward,migrate:jfMigrate,pairs:JF_PAIRS,rx:JF_RX,groups:jfGroups};

// Per-life records use birth years so a visit to a distant village never resets a peer's age.
function localShinobi(v){
  var all=S.localShinobi||(S.localShinobi={});
  if(!all[v]){
    var families=D.clans.filter(function(c){
      return c.id!=='clanless'&&c.villages.some(function(x){return x.id===v;});
    });
    var seed=Array.from(v+S.name+S.by).reduce(function(n,c){return (n*31+c.charCodeAt(0))>>>0;},7);
    var women='Sayuri Hinako Fumika Chisato Kiyomi Nanase Suzune Mariko Akane Ritsuka Koharu Ayame Shizuka Sumire Yuzuki Tomoe Hiyori Mizuki Rina Kaori'.split(' ');
    var men='Kensuke Ryohei Haruto Satoru Daigo Tetsuya Issei Naoki Shoma Hayato'.split(' ');
    var surname='Kawase Fujita Amamiya Morioka Sakurai Kirino Arakawa Mizuno Kondo Hoshino'.split(' ');
    all[v]=[0,-1,1,0,-1,1,-22,-12,-6].map(function(offset,i){
      var female=i<3||i===6||i===8;
      var names=female?women:men;
      var clan=families.length?families[(seed+i)%families.length].id:'clanless';
      var blood={},stats={};
      if(clan!=='clanless')blood[clan]=100;
      STATS.forEach(function(k,j){stats[k]=25+(seed+i*7+j*11)%25;});
      var last=clan==='clanless'?surname[(seed+i)%surname.length]:cname(clan);
      return {id:'local_'+v+'_'+i,name:names[(seed+i)%names.length]+' '+last,
        village:v,clan:clan,sex:female?'f':'m',born:S.by+offset,alive:true,
        blood:blood,purity:clan==='clanless'?0:100,stats:stats,traits:[],kg:[],
        pers:['kind','witty','serious','loyal'][i%4],rel:0,status:'none',tier:i===6?'S':'A'};
    });
  }
  return all[v].map(function(p){
    if(S.partner&&S.partner.id===p.id){
      p.alive=S.partner.alive;
      p.rel=S.partner.rel;
      return S.partner;
    }
    p.age=curYear()-p.born;
    return p;
  });
}
function fieldAvailable(id){
  if(!WLEDGER.actorStatus(id).available)return false;
  var history=hxS();
  return !(history&&history.dead[id]!=null)&&!hxAway(id,curYear())&&!(S.killed&&S.killed[id]!=null)&&!(S.passed&&S.passed[id]!=null&&S.passed[id]<=curYear())&&
    !(S.captives||[]).some(function(p){return !p.gone&&(p.id===id||p.cid===id);});
}
function fieldRoster(v){
  var rows=[],seen=new Set();
  function add(id,name,age,tier,role){
    if(!id||age==null||age<18||age>85||seen.has(id)||!fieldAvailable(id)||id===S.canonId)return;
    seen.add(id);
    rows.push({id:id,name:name,tier:tier,role:role,age:age});
  }
  if(v===S.village){
    (S.family||[]).concat(S.partner||[]).forEach(function(f){
      if(!f.alive||f.charId&&!fieldAvailable(f.charId)||f.village&&f.village!==v||f.charId&&!canonAlive(f.charId,curYear()))return;
      add(f.charId||f.id,f.name,f.age,(CHAR[f.charId]||{}).tier==='S'?'S':'A',f.role||'Family');
    });
    if(S.clan!=='clanless')cbRows().filter(function(p){
      return /^r\d+$/.test(p.id)&&['Mentor','Guard','Scout'].includes(p.role)&&p.age<=65;
    }).slice(0,4).forEach(function(p){add(p.id,p.name,p.age,'A',p.role);});
  }
  D.chars.forEach(function(c){
    if((wsOn()?c.clan===S.clan:c.village===v)&&['A','S'].includes(c.tier)&&charMeetable(c,curYear())&&
      !(S.family||[]).some(function(f){return f.charId===c.id&&!f.alive;}))
      add(c.id,c.name,charAgeIn(c,curYear()),c.tier,(window.VLEAD&&VLEAD.isDisplacedCanonKage(c.id,v,curYear()))?'Senior Jōnin':'Shinobi');
  });
  localShinobi(v).forEach(function(p){
    if(p.alive&&(!wsOn()||p.clan===S.clan))add(p.id,p.name,p.age,p.tier,'Local shinobi');
  });
  return rows;
}
function generationHTML(){
  var peers=localShinobi(S.village).slice(0,6).filter(function(p){
    return p.alive&&p.age>=0&&fieldAvailable(p.id)&&(!S.partner||p.id!==S.partner.id);
  });
  return '<details class="card"><summary>My generation · '+peers.length+'</summary>'+peers.map(function(p){
    var date=!hasPartner()&&p.sex!==S.sex&&r154Eligible(p)&&p.rel>=30;
    return '<div class="card"><b>'+esc(p.name)+'</b> · '+p.age+' · '+(p.sex==='f'?'Female':'Male')+
      '<div class="muted">'+esc(p.pers)+' · Bond '+p.rel+'</div>'+
      (S.age>=6&&S.alive?'<button class="chip actchip" data-peer165="'+p.id+'">Spend time</button>':'')+
      (date?'<button class="chip actchip" data-date165="'+p.id+'">Ask out</button>':'')+'</div>';
  }).join('')+'</details>';
}
function powerhouseHTML(){
  var views=wsOn()?[S.village]:[S.village].concat(wdVillages());
  return '<h3>Powerhouses</h3>'+views.map(function(v){
    var home=v===S.village;
    var list=fieldRoster(v);
    return '<details class="card"><summary>'+esc(wsOn()?cname(S.clan)+' clan':vname(v))+' · '+list.length+'</summary>'+
      (home?(wsOn()?'<p class="muted">Choose one ally for your next clan battle. A rank lowers enemy level by 2, S rank by 4.</p>':'<p class="muted">The Kage assigns fighters under World map → Forces.</p>'):'')+
      list.map(function(p){
        return '<p><b>'+esc(p.name)+'</b> · '+p.tier+' · '+esc(p.role)+' · '+p.age+
          (wsOn()&&home&&S.alive?'<button class="chip actchip" data-field165="'+esc(p.id)+'">'+(S.support165===p.id?'Recall':'Deploy')+'</button>':'')+'</p>';
      }).join('')+'</details>';
  }).join('');
}
function useClanSupport(foe){
  if(!S.support165)return;
  var ally=fieldRoster(S.village).find(function(p){return p.id===S.support165;});
  delete S.support165;
  if(!ally)return;
  foe.lv=Math.max(1,foe.lv-(ally.tier==='S'?4:2));
  log(ally.name+' joined your clan battle and weakened the opposition.','good');
}
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('click',function(e){
  if(!S||!S.alive||modalOn||!e.target.closest)return;
  var b=e.target.closest('[data-peer165],[data-date165],[data-field165]');
  if(!b)return;
  var id=b.getAttribute('data-field165');
  if(id&&wsOn()){
    if(!fieldRoster(S.village).some(function(p){return p.id===id;}))return;
    S.support165=S.support165===id?null:id;
  }else{
    var date=b.getAttribute('data-date165');
    var p=localShinobi(S.village).find(function(x){return x.id===(date||b.getAttribute('data-peer165'));});
    if(!p||!p.alive||!fieldAvailable(p.id)||S.age<6)return;
    if(date){
      if(p.rel>=30&&p.sex!==S.sex&&r154Eligible(p))r154Start(Object.assign({},p));
      return;
    }
    if(!useRel())return;
    p.rel=Math.min(100,p.rel+15);
    log('You spent time with '+p.name+'. Bond '+p.rel+'.','good');
  }
  save();render();
});

if(typeof a3Last==='function')a3Last();
/*__BEAST-EAST__*/
/*__BEAST-WEST__*/
/*__NINE-PATHS__*/
/*__LEGACY-NOTES__*/
/*__LEGENDFAMILIES__*/
/*__CONTINUITY__*/
/*__MADARA__*/
/*__BATTLECRAFT__*/
/*__CAMPAIGN__*/
/*__FRONTIERS__*/
/*__LIVINGHISTORY__*/
/*__POWERLEGACY__*/
/*__CABINET__*/
/*__OUTCASTS__*/
/*__HISTORYGUARD__*/
/*__MOMENTS__*/
/*__FORDEYES__*/
/*__CRISIS-FORD__*/
/*__FORD-HISTORY__*/
/*__CRISIS-KAWARAMA__*/
/*__CRISIS-ITAMA__*/
/*__CRISIS-RIVERBANK__*/
/*__CRISIS-CIVILWAR__*/
/*__CRISIS-PACT__*/
/*__WARRING-HISTORY__*/
/*__FATE-EVENTS__*/
/*__UCHIHA-LEGACY__*/
/*__UCHIHA-HEARING__*/
/*__UCHIHA-CUP__*/
/*__CRISIS-VALLEY__*/
/*__GROWTH__*/
/*__GROWTH-CAREER__*/
/*__NINE-COMBAT__*/
/*__SENJU-VFX__*/
/*__TOBIRAMA-RUMOR__*/
/*__KG-AWAKENINGS__*/
/*__FOUNDING-FX__*/
/*__FOUNDING-LINKS__*/
/*__WAR-YEAR__*/
/*__WAR-FRONTS__*/
/*__WAR-ROLES__*/
/*__WAR-FOURTH__*/
/*__FAMILY-SCENES__*/
/*__FAMILY-LIFE__*/
/*__FAMILY-REPAIR__*/
ENGINE.seal(); // all content is registered: check it together
/*__CINE-GODS__*/
// SHINDAI • opening sequence. Independent of game RNG and the event queue.
function installShindaiOpening(){
  if(HEADLESS||window.SL_AUTO)return;
  var stop=null,ctx,key='shindai.intro';
  function pref(k){try{return localStorage.getItem(key+k)!=='off';}catch(e){return true;}}
  function set(k,on){try{localStorage.setItem(key+k,on?'on':'off');}catch(e){}}
  function audio(){
    try{
      var AC=window.AudioContext||window.webkitAudioContext;
      if(!AC)return;
      if(!ctx)ctx=new AC();
      if(ctx.state==='suspended')ctx.resume().catch(function(){});
    }catch(e){}
  }
  function show(life){
    if(stop)stop();
    if(!pref('')||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    var box=document.createElement('dialog'),cv=document.createElement('canvas'),c=cv.getContext('2d');
    if(!c||!box.showModal)return;
    var w,h,start=0,frame,timer,closed=false,sources=[],last=-1;
    box.id='shindai-opening';
    box.setAttribute('aria-label','SHINDAI — Threads of Fate opening');
    box.style.cssText='position:fixed;inset:0;margin:0;padding:0;border:0;width:100vw;height:100%;height:100dvh;max-width:none;max-height:none;overflow:hidden;background:#030303;color:#fff4dc;touch-action:manipulation';
    cv.style.cssText='display:block;width:100%;height:100%';
    box.append(cv);
    function control(text,side,fn){
      var b=document.createElement('button');b.type='button';b.textContent=text;
      b.style.cssText='position:absolute;bottom:calc(16px + env(safe-area-inset-bottom));'+side+':5%;background:transparent;color:#baa47a;border:0;border-radius:22px;padding:12px 19px;font:600 12px sans-serif;letter-spacing:1px;cursor:pointer;min-height:44px';
      b.onclick=fn;box.append(b);return b;
    }
    function close(){
      if(closed)return;closed=true;cancelAnimationFrame(frame);clearTimeout(timer);
      sources.forEach(function(s){try{s.stop();}catch(e){}});
      if(ctx)ctx.onstatechange=null;
      box.close();box.remove();stop=null;
    }
    function ready(){return pref('.sound')&&ctx&&ctx.state==='running';}
    function label(){sound.textContent=ready()?'Sound on':'Sound off';}
    function hit(type){
      if(!ready())return;
      try{
        var now=ctx.currentTime,g=ctx.createGain(),s,len=type===0?.19:type===1?.82:1.15;
        if(!type){
          var buf=ctx.createBuffer(1,Math.floor(ctx.sampleRate*len),ctx.sampleRate),a=buf.getChannelData(0);
          for(var j=1;j<a.length;j++)a[j]=.66*a[j-1]+.34*(Math.random()*2-1);
          s=ctx.createBufferSource();s.buffer=buf;
        }else{
          s=ctx.createOscillator();s.frequency.value=type===1?960:154;
          s.frequency.exponentialRampToValueAtTime(type===1?930:48,now+(type===1?.38:.12));
        }
        g.gain.setValueAtTime(.0001,now);g.gain.linearRampToValueAtTime([.16,.025,.18][type],now+(type===0?.065:.008));
        g.gain.exponentialRampToValueAtTime(.0001,now+len);s.connect(g);g.connect(ctx.destination);s.start();s.stop(now+len);sources.push(s);
      }catch(e){}
    }
    var skip=control('Skip  ›','right',close),sound=control('Sound off','left',function(){
      if(ready()){set('.sound',false);sources.forEach(s=>{try{s.stop();}catch(e){}});}
      else{set('.sound',true);audio();if(ctx){ctx.onstatechange=label;ctx.resume().then(()=>{if(!closed)hit(2);}).catch(()=>{});}}
      label();
    });
    box.oncancel=close;cv.onclick=close;stop=close;document.body.append(box);box.showModal();skip.focus({preventScroll:true});
    if(pref('.sound'))audio();if(ctx)ctx.onstatechange=label;label();
    timer=setTimeout(close,5800);
    // Gold trails and letters share one brush. Width follows the pressure of each stroke.
    const strokes=[],cl=x=>Math.min(1,Math.max(0,x)),tau=2*Math.PI;
    function trace(path,at,duration,width,trail){
      const p=document.createElementNS('http://www.w3.org/2000/svg','path');
      p.setAttribute('d',path);
      const length=p.getTotalLength(),n=Math.ceil(length/2),pts=[];
      for(let j=0;j<=n;j++)pts.push(p.getPointAtLength(j*length/n));
      strokes.push({pts,at,duration,width,trail});
    }
    trace('M-850 135 C-290 400 654 -102 330 -152 C80 -202 -545 -55 -362 100 Q-292 152 -266 49',0,1.34,8,true);
    trace('M-287 51 C-175 168 515 90 354 -46 Q280 -114 172 -97',1.22,1.28,5,true);
    trace('M279 -50 C535 12 197 221 -247 128 Q-412 94 -403 16',2.45,.85,4,true);
    function glyph(i,x,parts){
      parts.forEach(([path,width],j)=>{
        trace(path,.76+i*.244+j*.073,.31,width,false);
        for(const pt of strokes[strokes.length-1].pts)pt.x+=x;
      });
    }
    glyph(0,-293,[['M31 -32 C25 -65 -35 -57 -28 -23 C-24 0 36 -1 29 30 C23 60 -27 55 -34 26',12]]);
    glyph(1,-190,[['M-32 -54 L-32 54',12],['M-33 2 L34 -3',5],['M32 -54 L32 54',12]]);
    glyph(2,-110,[['M0 -54 L0 54',12]]);
    glyph(3,-27,[['M-34 54 L-34 -51',5],['M-38 -52 L34 53',12],['M33 53 L33 -54',5]]);
    glyph(4,86,[['M-32 -52 L-32 53',12],['M-41 -48 C64 -66 63 65 -40 48',9]]);
    glyph(5,195,[['M-44 53 L0 -53',5],['M-2 -54 L42 53',12],['M-31 16 L28 14',5]]);
    glyph(6,283,[['M0 -54 L0 54',12]]);
    function draw(now){
      if(closed)return;
      if(!start)start=now;
      const t=(now-start)/1000;
      if(t>=4.15)return close();
      if(w!==box.clientWidth||h!==box.clientHeight){
        w=box.clientWidth;h=box.clientHeight;
        let d=Math.min(2,window.devicePixelRatio||1,1920/Math.max(w,h));
        cv.width=w*d;cv.height=h*d;c.setTransform(d,0,0,d,0,0);
      }
      const beat=t<.74?0:t<1.6?1:t<2.5?2:3;
      if(beat!==last){last=beat;hit([0,2,0,1][beat]);}
      const scale=Math.min(w/810,h/490);
      c.fillStyle='#030303';c.fillRect(0,0,w,h);
      c.save();c.translate(w/2,h/2);c.scale(scale,scale);
      let haze=c.createRadialGradient(0,0,0,0,0,490);
      haze.addColorStop(0,'#1a1209');haze.addColorStop(1,'#030303');
      c.fillStyle=haze;c.fillRect(-500,-500,1000,1000);
      for(let k=1;k<135;k++){
        let a=k*2.4+t*.085,r=106+365*(k*.618%1);
        c.globalAlpha=.12+.34*Math.sin(k+t)**2;c.fillStyle='#ffce78';
        c.beginPath();c.arc(Math.cos(a)*r,Math.sin(a)*r*.76-t*9,.55+k%4*.32,0,tau);c.fill();
      }
      const gold=c.createLinearGradient(-18,-57,8,56);
      ['#b77826','#fff4ba','#edbf62','#ac6823','#ffdf8a','#fff3bf'].forEach((col,i)=>gold.addColorStop(i/5,col));
      for(const s of strokes){
        const {pts,width,trail}=s,n=pts.length-1,u=(t-s.at)/s.duration;
        if(u<=0||trail&&u>=1.68)continue;
        let end=Math.floor(n*cl(u)),from=trail?Math.floor(n*cl(u-.68)):0;
        if(end<=from)continue;
        let edges=[[],[]];
        for(let j=from;j<=end;j++){
          let p=pts[j],q=pts[j===n?n-1:j+1],a=Math.atan2(q.y-p.y,q.x-p.x)+(j===n?Math.PI:0);
          let pressure=trail?Math.sin(Math.PI*(u-j/n)/.68)**2*(.63+.36*Math.cos(j*.031)):Math.pow(Math.sin(Math.PI*j/n),.29)*(.94+.065*Math.sin(j*1.76));
          let r=width*pressure*.55;
          for(let k=0;k<2;k++){
            let b=k?r:-r;edges[k].push([p.x+Math.sin(a)*b,p.y-Math.cos(a)*b]);
          }
        }
        c.globalAlpha=trail?.88:1;c.fillStyle=gold;c.beginPath();
        for(const pt of edges[0].concat(edges[1].reverse()))c.lineTo(...pt);
        c.closePath();c.fill();
        if(trail){
          for(let k=1;k<=5;k++){
            c.strokeStyle=k%2?'#f6c974':'#fff5b4';c.globalAlpha=.52*cl((1.68-u)*2);
            c.lineWidth=k===1?1.6:.65;c.beginPath();
            for(let j=from;j<=end;j+=3){
              let p=pts[j],b=(u-j/n)/.68;
              c.lineTo(p.x+Math.sin(j*.017+k)*b*18,p.y+Math.sin(j*.013+k)*Math.sin(b*Math.PI)*k*4);
            }
            c.stroke();
          }
        }
        if(u<1){
          let p=pts[end],r=trail?20:13,glow=c.createRadialGradient(p.x,p.y,0,p.x,p.y,r);
          glow.addColorStop(0,'#fffae0');glow.addColorStop(.24,'#ffbb41af');glow.addColorStop(1,'#ff911000');
          c.globalAlpha=1;c.fillStyle=glow;c.fillRect(p.x-r,p.y-r,2*r,2*r);
          for(let k=1;k<18;k++){
            let b=(t*2+k*.618)%1,pt=pts[Math.max(0,end-Math.floor(b*34))];
            c.globalAlpha=1-b;c.fillStyle='#ffd97d';
            c.fillRect(pt.x+Math.sin(k*7)*b*29,pt.y+Math.cos(k*7)*b*32,2,2);
          }
        }
      }
      if(t>2.05){
        const p=cl((t-2.05)/.96),reach=344*(1-(1-p)**3);
        c.globalAlpha=cl(p*4);c.lineWidth=1.45;
        for(let side of [-1,1])for(let i=0;i<3;i++){
          c.beginPath();c.strokeStyle=['#a76626','#fff0ad','#efb453'][i];
          for(let x=0;x<=reach;x+=2){
            const u=x/344;
            c.lineTo(side*(344-x),89+Math.sin(15*u+2.094*i-3*t)*Math.sin(Math.PI*u)*(6+15*(1-p)));
          }
          c.stroke();
        }
        c.globalAlpha=cl((t-2.41)/.66);c.fillStyle=gold;c.textAlign='center';
        c.font='27px Georgia, serif';c.letterSpacing='8px';
        c.fillText('THREADS OF FATE',4,139+10*(1-c.globalAlpha),610);
        c.translate(0,89);c.rotate(Math.PI/4);c.fillRect(-5,-5,10,10);
      }
      c.restore();box.style.opacity=cl((4.15-t)/.52);
      frame=requestAnimationFrame(draw);
    }
    frame=requestAnimationFrame(draw);
  }
  var createLife=newLife;
  newLife=function(){var old=S,r=createLife.apply(this,arguments);if(S&&old!==S)show(S);return r;};
  window.ShinobiLife.newLife=newLife;
  var oldMenu=menu;
  menu=function(){oldMenu.apply(this,arguments);var exit=$('m-close');if(!exit)return;
    var b=document.createElement('button');b.className='btn';b.id='opening-switch';
    function label(){b.textContent='Opening animation · '+(pref('')?'On':'Off');}
    label();b.onclick=function(){set('',!pref(''));label();};exit.before(b);
  };
  $('menu-btn').onclick=menu;
  show(null);
}

// The opening belongs to the start. Keep boot() as the last call: the tests find the game by it.
var startGame=boot;
boot=function(){startGame.apply(this,arguments);installShindaiOpening();};
boot();
})();
