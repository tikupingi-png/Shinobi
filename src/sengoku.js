/* ---------- Warring States era core (sengoku.js, v0.5.117+) ----------
   Tiku's master spec, section 2 + approved ideas 6, 7, 9, 10.
   - New start era "Warring States era" (born year WS_BY = -30). Any year below 0 is the Warring States; it ends at year 0
     when Hashirama and Madara found Konoha. No villages, no Academy, no Genin/Chūnin/Jōnin/Kage while it lasts.
   - Rank ladder (same rank keys underneath so every system keeps working): child = Clan Child, student = Battlefield Initiate,
     genin = Clan Warrior, chunin = War Captain, jonin = Clan Heir, clan_head post (khIsHead) = Clan Head.
   - 4-tier clan head power (apex / kage / elite / normal), hand-crafted Warring States clan heads, real canon families
     (Senju, Uchiha, Uzumaki, Sarutobi) incl. the chance to save Kawarama and Itama.
   - Sibling grief (any era), clan elders council, hostage exchanges, shrine prayers (blessings in combat).
   State S.ws {on, rel:{clan:score}, bat, bl:{k,n}, vow, grief:[], host, prY, end, hd:{clan:head}}. Prefix ws*, api window.WS.
   Other threads read WS.active()/WS.ended() (founding, bijū, map). Feud/truce/vassal states belong to S.cdp (not here). */
function wsDiverged(s){s=s||S;return !!(s&&s.ws&&s.ws.on&&s.ws.endless);}
function wsEra(){return wsDiverged()||curYear()<0;}
function wsOn(){return !!(S&&S.ws&&S.ws.on&&wsEra());}
function wsS(){if(!S)return null;if(!S.ws||typeof S.ws!=='object')S.ws={on:0};var w=S.ws;if(!w.rel||typeof w.rel!=='object')w.rel={};if(!Array.isArray(w.grief))w.grief=[];w.bat=w.bat||0;return w;}

/* ----- people: canon additions + hand-crafted Warring States clan heads (real people of this world, never filler) ----- */
var WS_PEOPLE=[
 ['char_kawarama_senju','Kawarama Senju','clan_senju','m',-25,-18,'D','Youngest-but-one son of Butsuma Senju'],
 ['char_itama_senju','Itama Senju','clan_senju','m',-23,-15,'D','Youngest son of Butsuma Senju'],
 ['char_toka_senju','Tōka Senju','clan_senju','f',-29,30,'A','Senju cousin and genjutsu commander'],
 ['char_hikaku_uchiha','Hikaku Uchiha','clan_uchiha','m',-31,20,'A','Uchiha warrior, Madara\'s right hand'],
 ['char_sasuke_sarutobi','Sasuke Sarutobi','clan_sarutobi','m',-54,12,'S','Head of the Sarutobi clan, father of Hiruzen'],
 ['char_ws_kazehaya_namikaze','Kazehaya Namikaze','clan_namikaze','m',-60,8,'A','Head of the Namikaze, "The Pale Gale"'],
 ['char_ws_riku_namikaze','Riku Namikaze','clan_namikaze','m',-32,40,'B','Heir of the Namikaze'],
 ['char_ws_sogen_hyuga','Sōgen Hyūga','clan_hyuga','m',-62,6,'A','Main House patriarch of the Hyūga'],
 ['char_ws_hakuen_hyuga','Hakuen Hyūga','clan_hyuga','m',-31,35,'A','Branch House prodigy who hates the Caged Bird seal'],
 ['char_ws_kurogane_hagoromo','Kurogane Hagoromo','clan_hagoromo','m',-58,4,'A','Head of the Hagoromo, "Iron Banner", Uchiha ally'],
 ['char_ws_tadakatsu_shimura','Tadakatsu Shimura','clan_shimura','m',-58,10,'B','Head of the Shimura, cold Wind strategist'],
 ['char_ws_ginto_hatake','Gintō Hatake','clan_hatake','m',-55,12,'A','Head of the Hatake, "Silver Fang", White Chakra pioneer'],
 ['char_ws_shikazane_nara','Shikazane Nara','clan_nara','m',-57,10,'B','Head of the Nara, "Shadow of the Pines"'],
 ['char_ws_chomaru_akimichi','Chōmaru Akimichi','clan_akimichi','m',-56,9,'B','Head of the Akimichi, "the Mountain that Walks"'],
 ['char_ws_inoshige_yamanaka','Inoshige Yamanaka','clan_yamanaka','m',-55,10,'B','Head of the Yamanaka, mind-walker'],
 ['char_ws_mushiba_aburame','Mushiba Aburame','clan_aburame','m',-59,8,'B','Head of the Aburame, keeper of the hives'],
 ['char_ws_garo_inuzuka','Garō Inuzuka','clan_inuzuka','m',-54,9,'B','Head of the Inuzuka, "the Starving Wolf"'],
 ['char_ws_ryoga_kaguya','Ryōga Kaguya','clan_kaguya','m',-53,3,'A','Head of the Kaguya, "the Bone Tyrant"'],
 ['char_ws_fubuki_yuki','Fubuki Yuki','clan_yuki','f',-54,11,'A','Head of the Yuki, "the White Widow"'],
 ['char_ws_suigen_hozuki','Suigen Hōzuki','clan_hozuki','m',-56,7,'A','Head of the Hōzuki, "the Drowning Tide"'],
 ['char_ws_raiju_yotsuki','Raijū Yotsuki','clan_yotsuki','m',-55,10,'B','Head of the Yotsuki, storm-caller of the Lightning peaks'],
 ['char_ws_hachiro_kamizuru','Hachirō Kamizuru','clan_kamizuru','m',-55,9,'B','Head of the Kamizuru, master of the bee swarms'],
 ['char_ws_kaizame_hoshigaki','Kaizame Hoshigaki','clan_hoshigaki','m',-54,8,'B','Head of the Hoshigaki, shark of the outer isles'],
 ['char_ws_genya_kurama','Gen\'ya Kurama','clan_kurama','m',-57,10,'B','Head of the Kurama, "the Dream Painter"'],
 ['char_ws_hanzaki_fuma','Hanzaki Fūma','clan_fuma','m',-54,9,'B','Head of the Fūma, giant-shuriken raiders'],
 ['char_ws_yoen_terumi','Yōen Terumi','clan_terumi','f',-53,12,'B','Head of the Terumi, "the Lava Lady"'],
 ['char_ws_kurei_yuhi','Kurei Yūhi','clan_yuhi','m',-56,10,'B','Head of the Yūhi, illusion weavers']];
var WS_VIL={clan_senju:'village_konoha',clan_uchiha:'village_konoha',clan_sarutobi:'village_konoha',clan_namikaze:'village_konoha',clan_hyuga:'village_konoha',clan_hagoromo:'village_konoha',clan_shimura:'village_konoha',clan_hatake:'village_konoha',clan_nara:'village_konoha',clan_akimichi:'village_konoha',clan_yamanaka:'village_konoha',clan_aburame:'village_konoha',clan_inuzuka:'village_konoha',clan_kurama:'village_konoha',clan_yuhi:'village_konoha',
 clan_kaguya:'village_kiri',clan_yuki:'village_kiri',clan_hozuki:'village_kiri',clan_hoshigaki:'village_kiri',clan_terumi:'village_kiri',clan_yotsuki:'village_kumo',clan_kamizuru:'village_iwa',clan_fuma:'village_oto',clan_uzumaki:'village_uzushio',clan_sabaku:'village_suna'};
WS_PEOPLE.forEach(function(p){var id=p[0];if(!TL[id])TL[id]=[p[4],p[5]];if(CHAR[id])return;
  var c={id:id,name:p[1],clan:p[2]==='clan_hagoromo'?null:p[2],village:WS_VIL[p[2]]||'village_konoha',sex:p[3],gen:'Warring States',role:p[7],tier:p[6],cls:'canon',ws:1,traits:['proud','battle-hardened'],kg:[],hooks:{greeting:'In these years every stranger is an enemy until proven otherwise.',ask_favour:'Blood pays for blood. What do you offer?',conflict:'My clan has buried better than you.'},rels:[],bio:p[7],techs:[]};
  D.chars.push(c);CHAR[id]=c;});
/* canon: Butsuma and Tajima die in the Warring States (before the founding) */
TL.char_butsuma_senju=[-56,-6];TL.char_tajima_uchiha=[-56,-6];

/* ----- Warring States clans: land, emblem, heads over time, power tier ----- */
var WS_TIERS={apex:{n:'Apex · God of Shinobi',b:'🌟',t:'S',lv:30},kage:{n:'Kage-tier Great Head',b:'🔥',t:'S',lv:12},elite:{n:'Elite Head',b:'⚔️',t:'A',lv:5},normal:{n:'Clan Head',b:'🛡️',t:'B',lv:0}};
var WS_APEX={char_hashirama_senju:1,char_madara_uchiha:1,char_ashina_uzumaki:1};
var WS_KAGE={char_butsuma_senju:1,char_tajima_uchiha:1,char_tobirama_senju:1,char_izuna_uchiha:1,char_sasuke_sarutobi:1,char_reto_kazekage:1,char_ishikawa_tsuchikage:1,char_byakuren_mizukage:1,char_first_raikage:1};
var WS_CL={ // id: [name, land village, emblem, tier, [[headId, fromYear]...], roster]
 clan_senju:['Senju','village_konoha','🌳','kage',[['char_butsuma_senju',-99],['char_hashirama_senju',-6]],['char_hashirama_senju','char_tobirama_senju','char_toka_senju','char_butsuma_senju']],
 clan_uchiha:['Uchiha','village_konoha','🪭','kage',[['char_tajima_uchiha',-99],['char_madara_uchiha',-6]],['char_madara_uchiha','char_izuna_uchiha','char_hikaku_uchiha','char_naka_uchiha','char_naori_uchiha','char_tajima_uchiha']],
 clan_uzumaki:['Uzumaki','village_uzushio','🌀','apex',[['char_ashina_uzumaki',-99]],['char_ashina_uzumaki','char_mito_uzumaki']],
 clan_sarutobi:['Sarutobi','village_konoha','🐒','kage',[['char_sasuke_sarutobi',-99]],['char_sasuke_sarutobi']],
 clan_sabaku:['Wind lords','village_suna','🏜️','kage',[['char_reto_kazekage',-99]],['char_reto_kazekage','char_shamon_kazekage']],
 ws_earth:['Stone lords','village_iwa','🪨','kage',[['char_ishikawa_tsuchikage',-99]],['char_ishikawa_tsuchikage','char_mu_tsuchikage']],
 ws_water:['Mist lords','village_kiri','🌫️','kage',[['char_byakuren_mizukage',-99]],['char_byakuren_mizukage','char_gengetsu_hozuki']],
 ws_lightning:['Cloud lords','village_kumo','⚡','kage',[['char_first_raikage',-99]],['char_first_raikage','char_second_raikage']],
 ws_taki:['Waterfall clans','village_taki','💧','elite',[['char_kakuzu',-99]],['char_kakuzu']],
 clan_hyuga:['Hyūga','village_konoha','👁️','elite',[['char_ws_sogen_hyuga',-99]],['char_ws_sogen_hyuga','char_ws_hakuen_hyuga']],
 clan_hagoromo:['Hagoromo','village_konoha','🏯','elite',[['char_ws_kurogane_hagoromo',-99]],['char_ws_kurogane_hagoromo']],
 clan_kaguya:['Kaguya','village_kiri','🦴','elite',[['char_ws_ryoga_kaguya',-99]],['char_ws_ryoga_kaguya']],
 clan_yuki:['Yuki','village_kiri','❄️','elite',[['char_ws_fubuki_yuki',-99]],['char_ws_fubuki_yuki']],
 clan_hozuki:['Hōzuki','village_kiri','💧','elite',[['char_ws_suigen_hozuki',-99]],['char_ws_suigen_hozuki','char_gengetsu_hozuki']],
 clan_namikaze:['Namikaze','village_konoha','🌬️','elite',[['char_ws_kazehaya_namikaze',-99]],['char_ws_kazehaya_namikaze','char_ws_riku_namikaze']],
 clan_hatake:['Hatake','village_konoha','🐺','elite',[['char_ws_ginto_hatake',-99]],['char_ws_ginto_hatake']],
 clan_nara:['Nara','village_konoha','🦌','normal',[['char_ws_shikazane_nara',-99]],['char_ws_shikazane_nara']],
 clan_akimichi:['Akimichi','village_konoha','🦋','normal',[['char_ws_chomaru_akimichi',-99]],['char_ws_chomaru_akimichi']],
 clan_yamanaka:['Yamanaka','village_konoha','🌸','normal',[['char_ws_inoshige_yamanaka',-99]],['char_ws_inoshige_yamanaka']],
 clan_shimura:['Shimura','village_konoha','🌀','normal',[['char_ws_tadakatsu_shimura',-99]],['char_ws_tadakatsu_shimura']],
 clan_aburame:['Aburame','village_konoha','🪲','normal',[['char_ws_mushiba_aburame',-99]],['char_ws_mushiba_aburame']],
 clan_inuzuka:['Inuzuka','village_konoha','🐕','normal',[['char_ws_garo_inuzuka',-99]],['char_ws_garo_inuzuka']],
 clan_kamizuru:['Kamizuru','village_iwa','🐝','normal',[['char_ws_hachiro_kamizuru',-99]],['char_ws_hachiro_kamizuru']],
 clan_yotsuki:['Yotsuki','village_kumo','🌩️','normal',[['char_ws_raiju_yotsuki',-99]],['char_ws_raiju_yotsuki']],
 clan_hoshigaki:['Hoshigaki','village_kiri','🦈','normal',[['char_ws_kaizame_hoshigaki',-99]],['char_ws_kaizame_hoshigaki']],
 clan_kurama:['Kurama','village_konoha','🎨','normal',[['char_ws_genya_kurama',-99]],['char_ws_genya_kurama']],
 clan_fuma:['Fūma','village_oto','🌪️','normal',[['char_ws_hanzaki_fuma',-99]],['char_ws_hanzaki_fuma']],
 clan_terumi:['Terumi','village_kiri','🌋','normal',[['char_ws_yoen_terumi',-99]],['char_ws_yoen_terumi']],
 clan_yuhi:['Yūhi','village_konoha','🌅','normal',[['char_ws_kurei_yuhi',-99]],['char_ws_kurei_yuhi']]};
/* starting relations from canon (player clan's view; symmetric) */
var WS_REL0=[['clan_senju','clan_uchiha',-70],['clan_uchiha','clan_hagoromo',40],['clan_senju','clan_hagoromo',-50],['clan_senju','clan_sarutobi',30],['clan_senju','clan_uzumaki',40],
 ['clan_nara','clan_akimichi',45],['clan_nara','clan_yamanaka',45],['clan_akimichi','clan_yamanaka',45],['clan_sarutobi','clan_shimura',25],['clan_hyuga','clan_uchiha',-20],
 ['clan_kaguya','clan_yuki',-40],['clan_kaguya','clan_hozuki',-40],['clan_yuki','clan_hozuki',-15],['clan_senju','clan_namikaze',10],['clan_uchiha','clan_namikaze',-15],['clan_hatake','clan_senju',15]];
var WS_LAND={village_konoha:'Land of Fire',village_suna:'Land of Wind',village_kiri:'Land of Water',village_iwa:'Land of Earth',village_kumo:'Land of Lightning',village_ame:'Land of Rain',village_oto:'Land of Rice Fields',village_taki:'Land of Waterfalls',village_kusa:'Land of Grass',village_yuki_country:'Land of Snow',village_uzushio:'Land of Whirlpools',village_none:'the wild borderlands'};

function wsName(cl){var n=WS_CL[cl]?WS_CL[cl][0]:cname(cl);return /^clan_/.test(n)?n.slice(5,6).toUpperCase()+n.slice(6).replace(/_/g,' '):n;}
function wsAliveP(id,y){y=y==null?curYear():y;return canonAlive(id,y)&&!(S&&S.killed&&S.killed[id]!=null);}
function wsHeadId(cl,y){var e=WS_CL[cl];if(!e)return null;y=y==null?curYear():y;var id=null;e[4].forEach(function(h){if(y>=h[1]&&wsAliveP(h[0],y))id=h[0];});
  if(!id)e[5].forEach(function(r){if(!id&&wsAliveP(r,y)&&charAgeIn(r,y)>=16)id=r;});return id;}
function wsTierOf(id,cl){if(WS_APEX[id])return 'apex';if(WS_KAGE[id])return 'kage';var e=WS_CL[cl];if(e&&e[3]!=='apex'&&e[3]!=='kage')return e[3];var c=CHAR[id];return c&&c.tier==='S'?'kage':c&&c.tier==='A'?'elite':'normal';}
function wsHead(cl){cl=cl||(S&&S.clan);if(S&&cl===S.clan&&khIsHead())return {name:S.name+(surname()?' '+surname():''),tier:'elite',charId:null,me:true};
  var id=wsHeadId(cl);if(!id)return null;return {name:CHAR[id]?CHAR[id].name:id,tier:wsTierOf(id,cl),charId:id};}
function wsTier(cl){var h=wsHead(cl);return h?h.tier:null;}
function wsRel(cl,d){var w=wsS();if(!w)return 0;if(w.rel[cl]==null){var v=0;WS_REL0.forEach(function(r){if((r[0]===S.clan&&r[1]===cl)||(r[1]===S.clan&&r[0]===cl))v=r[2];});var cr=CLAN[S.clan]&&CLAN[S.clan].rival;if(cr&&cr.clan===cl)v=Math.min(v,-40);w.rel[cl]=v;}
  if(d)w.rel[cl]=clamp(w.rel[cl]+d,-100,100);return w.rel[cl];}
function wsRelTag(v){return v<=-60?'⚔️ War':v<=-25?'🩸 Feud':v<20?'🤝 Truce':v<50?'🕊️ Friendly':'🏳️ Ally';}
function wsCdp(cl){try{if(window.CDP&&CDP.state){var s=CDP.state(cl);if(s)return s;}}catch(e){}return null;}
function wsLandClans(){var v=WS_VIL[S.clan]||S.village,r=[];Object.keys(WS_CL).forEach(function(k){if(k!==S.clan&&WS_CL[k][1]===v&&wsHeadId(k))r.push(k);});return r;}
function wsRival(){var l=wsLandClans();if(!l.length)l=Object.keys(WS_CL).filter(function(k){return k!==S.clan&&wsHeadId(k);});
  l.sort(function(a,b){return wsRel(a)-wsRel(b);});return l[0]||null;}

/* a real warrior of that clan as an enemy (tier from head power) */
function wsFoe(cl,young){var e=WS_CL[cl],y=curYear(),pool=(e?e[5]:[]).filter(function(id){var a=charAgeIn(id,y);return wsAliveP(id,y)&&a!=null&&a>=(young?7:13)&&(!young||a<=18);});
  if(!pool.length&&!young)pool=(e?e[5]:[]).filter(function(id){return wsAliveP(id,y)&&charAgeIn(id,y)>=12;});
  var id=pool.length?pickA(pool):null;
  if(!id){var en0=stEnemy((e?e[0]:wsName(cl))+' raider',null,young?'C':'B');en0.wsClan=cl;return en0;}
  var tr=WS_TIERS[wsTierOf(id,cl)],t=young?'C':tr.t,adj=young?0:tr.lv,a=charAgeIn(id,y);if(a<16&&!young){t='B';adj=0;}
  var c=CHAR[id],en=(c.techs||[]).some(function(x){return D.techs[x];})?stEnemy(c.name,id,t,adj):stEnemy(c.name,null,t,adj);en.cid=id;en.canon=1;en.wsClan=cl;return en;}

/* ----- era picker, labels, Life-tab land names ----- */
var WS_BY=-30;
ERA_PICK.unshift({id:'warring',n:'Warring States era',by:WS_BY});
ERAS.unshift([-9999,'Warring States era']);
ER_INTRO.warring=['⚔️ The Warring States era','There are no hidden villages — thirty years of clan wars lie ahead before the first village is ever dreamed of. Clans sell their swords to daimyō and kill each other for pay and revenge. Children fight beside their fathers, and most do not live to twenty. In the Land of Fire the Senju and the Uchiha have hated each other for generations.'];
[[-29,'The Senju and the Uchiha clash again at the Naka River. Both clans bury children.'],[-26,'The Hagoromo swear their banners to the Uchiha.'],[-23,'A Fire daimyō hires the Senju; his rival hires the Uchiha. The price of a shinobi life drops again.'],
 [-21,'Two boys — one Senju, one Uchiha — are rumoured to skip stones across the Naka River in secret.'],[-19,'In the Land of Water, the Kaguya attack anyone who comes near their islands.'],[-18,'Children from both Senju and Uchiha die in the same week. Nobody counts them any more.'],
 [-16,'Word spreads of a Senju youth who can make trees grow from nothing.'],[-14,'The Uzumaki of the Land of Whirlpools seal their island behind whirlpools and barriers.'],[-12,'The Uchiha prodigy Madara is said to have awakened the Sharingan on the battlefield.'],
 [-10,'Stone, Wind, Water and Cloud lords gather clans under their banners.'],[-6,'Butsuma Senju and Tajima Uchiha fall. Hashirama and Madara lead their clans now.'],[-4,'Hashirama Senju offers peace to the Uchiha. Madara refuses.'],
 [-3,'The Senju and the Uchiha fight for days at the Naka River. Neither side wins.'],[-2,'Izuna Uchiha is badly wounded by Tobirama Senju.'],[-1,'Madara Uchiha finally lays down his weapons. A truce with the Senju is sworn.']].forEach(function(n){if(ER_NEWS[n[0]]==null)ER_NEWS[n[0]]=n[1];});
var _wsVname=vname;vname=function(v){if(wsOn()&&WS_LAND[v])return WS_LAND[v];return _wsVname.apply(this,arguments);};

/* ----- ranks ----- */
var WS_RANKS=['Clan Child','Battlefield Initiate','Clan Warrior','War Captain','War Captain','Clan Heir','Clan Heir'];
function wsRankLabel(x){if(typeof x==='number')return WS_RANKS[x]||RANKS[x]||'';if(x==='kage')return 'Clan Head';var i=RANK_IDX[x];return i!=null?(WS_RANKS[i]||RANKS[i]||String(x)):String(x||'');}
function wsRankName(){if(!S)return '';if(khIsHead())return 'Clan Head';return WS_RANKS[RANK_IDX[S.rank]||0];}
var _wsRT=rankTitle;rankTitle=function(){if(wsOn())return wsRankName();return _wsRT.apply(this,arguments);};
var _wsPro=promote;promote=function(r,why){if(!wsOn())return _wsPro.apply(this,arguments);
  if(r==='kage'||r==='anbu'||r==='spjonin')return; // no village ranks in the Warring States
  S.rank=r;S.rep+=5;var n=WS_RANKS[RANK_IDX[r]]||r;log('🎖️ '+(why||'')+' You are now a '+n+'!','good');levelBanner('Promoted: '+n);};
var _wsCP=checkPromotions;checkPromotions=function(){if(!wsOn())return _wsCP.apply(this,arguments);if(!S||!S.alive)return;var w=wsS();
  if(S.rank==='genin'&&S.level>=10&&w.bat>=3)promote('chunin','The clan head names you a War Captain for your '+w.bat+' battle wins.');
  else if((S.rank==='chunin'||S.rank==='spjonin')&&S.level>=20&&w.bat>=6&&(S.clanStanding==null||S.clanStanding>=50))promote('jonin','The elders name you Clan Heir.');};
var _wsNRI=nextRankInfo;nextRankInfo=function(){if(!wsOn())return _wsNRI.apply(this,arguments);if(!S.alive)return null;var r=S.rank,w=wsS(),p=[];
  function lv(n){p.push({t:'Lv '+Math.min(S.level,n)+'/'+n,ok:S.level>=n});}function bt(n){p.push({t:'Battle wins '+Math.min(w.bat,n)+'/'+n,ok:w.bat>=n});}
  if(khIsHead())return {text:'You lead the '+cname(S.clan)+'. Keep your blood alive until the war ends.',parts:[]};
  if(r==='child')return {text:'At age 6 you follow the clan to the battlefield.',parts:[]};
  if(r==='student')return {text:'Clan Warrior: survive your first battle (around age 8)',parts:[{t:'Age '+Math.min(S.age,8)+'/8',ok:S.age>=8}]};
  if(r==='genin'){lv(10);bt(3);return {text:'War Captain: level 10 and 3 battle wins',parts:p};}
  if(r==='chunin'||r==='spjonin'){lv(20);bt(6);p.push({t:'Standing '+Math.round(S.clanStanding||0)+'/50',ok:(S.clanStanding||0)>=50});return {text:'Clan Heir: level 20, 6 battle wins, clan standing 50',parts:p};}
  return {text:'Clan Head: beat the head in a duel on the Clan tab, or wait for the seat',parts:[]};};
var _wsGrad=graduation;graduation=function(){if(!wsOn())return _wsGrad.apply(this,arguments);if(!S||!S.alive||S.rank!=='student')return;
  var cl=wsRival(),foe=cl?wsFoe(cl,true):null;
  if(HEADLESS||!foe){promote('genin','You survived your first real battle'+(cl?' against the '+wsName(cl):'')+'.');return;}
  queueModal({title:'🩸 Your first battle',text:'The '+wsName(cl)+' attack the camp at dawn. '+foe.name+' comes straight at you.',choices:[
   {text:'⚔️ Fight',fn:function(){stFight('First battle',foe,'C',function(){wsS().bat++;promote('genin','You won your first battle.');},function(){injure('battle wounds',1,15);promote('genin','You lost, but you lived. That makes you a warrior.');});}},
   {text:'🛡️ Guard the younger kids',fn:function(){promote('genin','You kept the little ones alive through your first battle.');S.clanStanding=clamp((S.clanStanding||40)+3,0,100);}}]});};
var _wsCE=chuninExam;chuninExam=function(){if(wsOn()){toast('There are no exams in the Warring States. Rise on the battlefield.');return;}return _wsCE.apply(this,arguments);};
var _wsEA=earlyAcademy;earlyAcademy=function(){if(wsOn())return;return _wsEA.apply(this,arguments);};
var _wsEAY=earlyAcademyYear;earlyAcademyYear=function(){if(wsOn())return;return _wsEAY.apply(this,arguments);};
var _wsEAE=earlyAcademyExam;earlyAcademyExam=function(){if(wsOn())return;return _wsEAE.apply(this,arguments);};
if(typeof earlyGenin==='function'){var _wsEG=earlyGenin;earlyGenin=function(){if(wsOn())return;return _wsEG.apply(this,arguments);};}
if(typeof isVillageKage==='function'){var _wsIVK=isVillageKage;isVillageKage=function(){if(wsOn())return false;return _wsIVK.apply(this,arguments);};}
var _wsKHC=khHeadChar;khHeadChar=function(){if(wsOn()){var id=wsHeadId(S.clan);if(id&&CHAR[id])return CHAR[id];}return _wsKHC.apply(this,arguments);};
/* systems that only exist once there are villages */
var WS_BAN=/Academy|Genin|Ch[uū]nin|Chunin|J[oō]nin|Jonin|Hokage|Kazekage|Mizukage|Raikage|Tsuchikage|\bKage\b|ANBU|Konohagakure|Sunagakure|Kirigakure|Iwagakure|Kumogakure|Amegakure|Otogakure|Takigakure|Kusagakure|\bKonoha\b|\bSuna\b|\bKiri\b|\bKumo\b|\bIwa\b|Hidden Leaf|Hidden Cloud|Hidden Sand|Hidden Mist|Hidden Stone Village|forehead protector|headband|hidden village|\bthe village\b|\bCh[uū]nin Exam\b/i;
var WS_EV_VAR={
 ev_hyuga_03_kumo_envoy:{name:'Envoy from the Lightning Peaks',desc:'A Lightning-land warband with a Yotsuki guide visits. A kidnapping attempt follows at night; the old mountain grudge flares.\nThe compound wakes to shouting and rushing feet.\nYou are the only one awake near the intruders.'},
 ev_hyuga_06_kumo_treaty:{name:'Truce with the Yotsuki',desc:'The Yotsuki elders of the Land of Lightning offer terms for lasting peace.\nThe terms are cautious and the old wound from the night raid is still raw.\nYour answer helps decide whether the feud finally ends.'}
};
function wsEvVariant(e){if(!e||!wsOn())return e;var v=WS_EV_VAR[e.id];if(!v)return e;var o={},k;for(k in e)o[k]=e[k];o.name=v.name;o.desc=v.desc;return o;}
if(typeof evVariant==='function'){var _wsEVV=evVariant;evVariant=function(e){return wsEvVariant(_wsEVV.apply(this,arguments));};}
var _wsPCE=pickClanEvent;pickClanEvent=function(){if(!wsOn())return _wsPCE.apply(this,arguments);
 var c=CLAN[S.clan];if(!c||!c.events)return null;
 var ok=c.events.filter(function(e){
  if(e.once&&S.done[e.id])return false;var t=e.trigger||{};if(EV_MIN_YEAR[e.id]&&curYear()<EV_MIN_YEAR[e.id])return false;
  if(t.age_min!=null&&S.age<t.age_min)return false;if(t.age_max!=null&&S.age>t.age_max)return false;
  return (t.conditions||[]).every(evCond);
 }).map(function(e){return wsEvVariant(evVariant(e));}).filter(function(e){if(!e)return false;var s='';try{s=JSON.stringify(e);}catch(x){}return !WS_BAN.test(s);});
 return ok.length?pickA(ok):null;};
var WS_RLAB={'Special Jōnin':'War Captain','Genin':'Clan Warrior','Chūnin':'War Captain','Jōnin':'Clan Heir','ANBU':'Clan Heir','Kage':'Clan Head'};
var _wsFD0=fmData;fmData=function(){var d=_wsFD0.apply(this,arguments);if(wsOn()&&d){d.rank=String(d.rank||'').replace(/Special Jōnin|Genin|Chūnin|Jōnin|ANBU|Kage/g,function(x){return WS_RLAB[x];});d.kt='Clan Head';}return d;};
var _wsPY=politicsYear;politicsYear=function(){if(wsOn())return;return _wsPY.apply(this,arguments);};
var _wsSY=swYear;swYear=function(){if(wsOn())return;return _wsSY.apply(this,arguments);}; /* the Seven Swordsmen belong to Kirigakure, which does not exist yet */
var _wsWY=warsYear;warsYear=function(){if(wsOn())return;return _wsWY.apply(this,arguments);};

/* ----- real canon families ----- */
var WS_FAM={clan_senju:{fa:'char_butsuma_senju',sib:['char_hashirama_senju','char_tobirama_senju','char_kawarama_senju','char_itama_senju'],kin:['char_toka_senju']},
 clan_uchiha:{fa:'char_tajima_uchiha',sib:['char_madara_uchiha','char_izuna_uchiha'],kin:['char_hikaku_uchiha','char_naka_uchiha','char_naori_uchiha']},
 clan_uzumaki:{fa:'char_ashina_uzumaki',sib:['char_mito_uzumaki'],kin:[]},
 clan_sarutobi:{fa:'char_sasuke_sarutobi',sib:['char_hiruzen_sarutobi'],kin:[]},
 clan_namikaze:{fa:'char_ws_kazehaya_namikaze',sib:['char_ws_riku_namikaze'],kin:[]},
 clan_hyuga:{fa:'char_ws_sogen_hyuga',sib:[],kin:['char_ws_hakuen_hyuga']}};
function wsFamily(){if(S.cc)return;var cl=S.clan,F=WS_FAM[cl];if(!F){var e=WS_CL[cl];if(e&&e[4][0])F={fa:e[4][0][0],sib:[],kin:[]};}if(!F)return;var by=S.by,me=S.tree[S.myNode];
  if(TL[F.fa]&&by-TL[F.fa][0]<18)return;
  function meet(id,how,rel){var n=npc(id);n.met=1;n.st='family';n.rel=Math.max(n.rel||0,rel||55);n.mt={how:how,y:by};}
  var fa=socFam('f_father');if(fa&&CHAR[F.fa]&&canonAlive(F.fa,by)){var c=CHAR[F.fa];fa.charId=c.id;fa.name=c.name;fa.sex='m';fa.age=charAgeIn(c,by);fa.canon=1;if(fa.node&&S.tree[fa.node]){S.tree[fa.node].name=c.name;S.tree[fa.node].age=fa.age;}meet(c.id,'family',65);}
  // generated siblings make way for the canon ones
  if(F.sib.length){S.family.filter(function(f){return f.sib&&!f.canon;}).forEach(function(f){if(f.node&&S.tree[f.node]){delete S.tree[f.node];Object.keys(S.tree).forEach(function(k){var t=S.tree[k];if(t.kids)t.kids=t.kids.filter(function(x){return x!==f.node;});});}});
    S.family=S.family.filter(function(f){return !(f.sib&&!f.canon);});}
  var par=(me&&me.parents)||[];
  F.sib.forEach(function(id,i){var c=CHAR[id];if(!c||!TL[id])return;if(S.family.some(function(f){return f.charId===id;}))return;var a=charAgeIn(c,by);if(TL[id][1]<by)return;var sx=sexOf(c),older=a>0;
    var nf={id:'f_wsib'+i,sex:sx,name:c.name,role:(older?'Older ':'Younger ')+PN({sex:sx}).bro,age:a,alive:true,rel:ri(55,90),sib:true,charId:id,canon:1};if(a<=0){nf.born=-a;}
    var nid='n_'+uid();nf.node=nid;S.tree[nid]={id:nid,name:c.name,clan:S.clan,gen:S.gen,parents:par.slice(),spouse:null,kids:[],alive:true,age:a};par.forEach(function(p){if(S.tree[p])S.tree[p].kids.push(nid);});
    S.family.push(nf);if(a>=0)meet(id,'family',60);});
  F.kin.forEach(function(id){if(CHAR[id]&&canonAlive(id,by))meet(id,'clan kin',45);});
  S.flags.canonFam=S.family.filter(function(f){return f.canon;}).length;
  log('👪 Warring States family: '+S.family.filter(function(f){return f.canon;}).map(function(f){return f.role+' '+f.name+(f.age<0?' (not born yet)':'');}).join(', ')+'.','info');
  if(F.kin.length)log('Clan kin: '+F.kin.map(function(id){return CHAR[id]?CHAR[id].name:id;}).join(', ')+'.','info');}
var _wsNL=newLife;newLife=function(o){var r=_wsNL.apply(this,arguments);if(S&&S.by<0){var w=wsS();w.on=1;try{wsFamily();}catch(e){if(window.SL_DEBUG)throw e;}
  var h=wsHead(S.clan);log('⚔️ The Warring States era: no villages, no Academy. '+(h?h.name+' leads the '+cname(S.clan)+' ('+WS_TIERS[h.tier].b+' '+WS_TIERS[h.tier].n+').':'Your clan fights alone.'),'info');save();render();}return r;};

/* ----- hereditary headship (Tiku: "it's a monarchy"): the head's eldest living son inherits, then the eldest daughter ----- */
function wsEldest(list){var al=(list||[]).filter(function(k){return k&&k.alive!==false;});var sons=al.filter(function(k){return sexOf(k)==='m';});var pool=sons.length?sons:al;pool.sort(function(a,b){return (b.age||0)-(a.age||0);});return pool[0]||null;}
function wsInherit(f){if(!f||f.id!=='f_father'||!f.charId||S.clan==='clanless'||khIsHead())return;var y=curYear(),F=WS_FAM[S.clan],cl=WS_CL[S.clan];
  var wasHead=(F&&F.fa===f.charId)||(cl&&cl[4].some(function(h){return h[0]===f.charId;}));if(!wasHead)return;
  var kids=S.family.filter(function(x){return x.sib&&x.alive&&x.age>=0;}).concat([{id:'me',sex:S.sex,age:S.age,alive:true,name:S.name}]),e=wsEldest(kids);
  if(e&&e.id==='me'){p4ensure(S);S.posts=S.posts||[];p4givePost('clan_head');khEnsure();S.clanStanding=clamp((S.clanStanding||40)+10,0,100);log('👑 By birthright, as '+f.name+'\'s eldest '+(S.sex==='f'?'daughter':'son')+', you are now head of the '+cname(S.clan)+'.','good');}
  else if(e)log('👑 By birthright, your '+(e.role||'sibling').toLowerCase()+' '+e.name+' becomes head of the '+cname(S.clan)+'.','info');}
var WS_LOGFIX=[[/\bat the Academy\b/g,'in the training camp'],[/\bthe Academy\b/g,'the training camp'],[/\bthe Raikage cliffs\b/g,'the Cloud cliffs'],[/died on a mission\./,'fell on the battlefield.'],[/passed the Ch[uū]nin Exam\b/g,'rose to War Captain'],[/\bCh[uū]nin Exam\b/g,'battlefield trial'],[/\bSpecial J[oō]nin\b/g,'War Captain'],[/\bGenin\b/g,'Clan Warrior'],[/\bCh[uū]nin\b/g,'War Captain'],[/\bJ[oō]nin\b/g,'Clan Heir'],[/\bANBU\b/g,'clan shadows'],[/\bVillage talk\b/g,'Clan talk'],[/\bVillage life in\b/g,'Clan life in'],[/\bVillage researchers\b/g,'Clan scholars'],[/\bthe village's\b/g,"the clans'"],[/\bthe village\b/g,'the clan'],[/\bvillagers\b/g,'clansfolk']];
var _wsLog=log;log=function(t,c){if(typeof t==='string'&&wsOn())WS_LOGFIX.forEach(function(r){t=t.replace(r[0],r[1]);});return _wsLog.call(this,t,c,arguments[2]);};
/* ----- idea 6: sibling grief (any era) ----- */
var _wsFD=famDeath;famDeath=function(f){var was=f&&f.alive;var r=_wsFD.apply(this,arguments);if(was&&S&&S.alive)try{wsInherit(f);}catch(e){if(window.SL_DEBUG)throw e;}if(was&&f.sib&&S&&S.alive)try{wsGrief(f);}catch(e){if(window.SL_DEBUG)throw e;}return r;};
function wsGrief(f){var w=wsS(),cl=wsOn()?wsRival():null,nm=f.name;
  var opts=[
   {text:'🔥 Swear vengeance',fn:function(){w.vow=cl||'any';S.trauma=Math.min(100,(S.trauma||0)+15);S.happiness=clamp(S.happiness-5,0,100);if(cl)wsRel(cl,-15);w.grief.push({n:nm,y:curYear(),c:'vow'});
     log('🔥 At '+nm+'\'s grave you swear '+(cl?'the '+wsName(cl)+' will pay':'that whoever did this will pay')+'. Your strikes grow harder (+10% damage against them), and something in you goes cold.','bad');}},
   {text:'🕊️ Swear no more children will die',fn:function(){w.dream=(w.dream||0)+1;S.happiness=clamp(S.happiness-3,0,100);if(cl)wsRel(cl,10);w.grief.push({n:nm,y:curYear(),c:'dream'});
     log('🕊️ At '+nm+'\'s grave you swear that one day children will not have to fight. Elders say you are naive. Your voice for peace grows stronger.','info');}},
   {text:'🪨 Bury it and keep going',fn:function(){S.happiness=clamp(S.happiness-10,0,100);gainXP(80+S.level*5,'grief turned to training');w.grief.push({n:nm,y:curYear(),c:'numb'});
     log('🪨 You do not cry for '+nm+'. You train until your hands bleed instead.','info');}}];
  var t='🕯️ '+nm+' is gone.'+(wsOn()?' '+PN(f).he.charAt(0).toUpperCase()+PN(f).he.slice(1)+' was '+Math.max(0,f.age)+'. In these years children die on the battlefield, and the clan buries them without speeches.':'')+'\n\nHow does it change you?';
  if(HEADLESS){pickA(opts).fn();return;}queueModal({title:'🕯️ Grief',text:t,choices:opts});}

/* ----- Kawarama and Itama: real chances to save them (Senju siblings) ----- */
function wsSaveEv(){if(!wsOn()||S.age<7)return;var y=curYear();S.family.forEach(function(f){if(!f.alive||!f.charId||!TL[f.charId]||!f.sib)return;if(TL[f.charId][1]!==y+1)return;if(S.saved&&S.saved[f.charId]!=null)return;
  var w=wsS();if(w.svT&&w.svT[f.charId])return;w.svT=w.svT||{};w.svT[f.charId]=1;var cl=wsRival()||'clan_uchiha',foe=wsFoe(cl,true),nm=f.name;
  function saved(){if(typeof stSave==='function')stSave(f.charId);else{S.saved=S.saved||{};S.saved[f.charId]=y;}f.rel=clamp(f.rel+20,0,100);S.clanStanding=clamp((S.clanStanding||40)+6,0,100);S.rep+=6;gainXP(150,'saved '+nm);log('🛡️ You saved '+nm+'. History will remember a Senju child who should have died this year.','good');}
  var ch=[{text:'⚔️ Go with '+PN(f).him+' on the patrol',fn:function(){stFight('Protect '+nm,foe,'C',function(){w.bat++;saved();},function(){injure('deep cut',1,20);log('💔 You fought, but '+foe.name+' was faster. You could not protect '+nm+'.','bad');});}},
   {text:'🗣️ Beg your father to keep '+PN(f).him+' home',fn:function(){if(R()<0.35+(f.rel||0)/300)saved();else log('😞 Your father says a Senju child goes where the clan needs '+PN(f).him+'. '+nm+' leaves with the patrol.','bad');}},
   {text:'😶 Do nothing',fn:function(){log('You say nothing. '+nm+' leaves with the patrol at dawn.','info');}}];
  if(HEADLESS){pickA(ch).fn();return;}
  queueModal({title:'🩸 '+nm+' is sent to the front',text:nm+' is only '+f.age+', and the clan is sending '+PN(f).him+' with a patrol into '+wsName(cl)+' land. You know how these patrols end.',choices:ch});});}

/* ----- idea 7: clan elders council ----- */
var WS_VOICE=[0.2,0.3,0.45,0.6,0.6,0.8,0.8];
function wsElders(){if(!wsOn()||S.age<8||S.clan==='clanless')return;var x=wsRival();if(!x)return;var w=wsS(),head=khIsHead(),v=head?1:WS_VOICE[RANK_IDX[S.rank]||0]+(w.dream?0.05:0),d=head?25:15;
  function out(peace,mine){var ok=R()<v;var p=ok?peace:R()<0.5;
    if(p){wsRel(x,d);log('🕊️ The elders choose peace with the '+wsName(x)+(mine&&ok?' after your words.':'.'),'info');if(wsRel(x)>-25&&!w.host&&R()<0.6)wsHostage(x);}
    else{wsRel(x,-d);log('⚔️ The elders choose war with the '+wsName(x)+(mine&&ok?', as you urged.':'.'),'bad');if(S.age>=12&&RANK_IDX[S.rank]>=2&&!HEADLESS&&mine)wsBattle(x,true);}
    if(mine&&ok)S.clanStanding=clamp((S.clanStanding||40)+2,0,100);}
  var ch=[{text:'⚔️ Back the war elders',fn:function(){out(false,true);}},{text:'🕊️ Back the peace elders',fn:function(){out(true,true);}},{text:'🤐 Stay silent',fn:function(){out(R()<0.5,false);}}];
  var t=(head?'You are the head, and the elders wait for your decision. ':'The clan elders meet by the fire. ')+'The war elders want to strike the '+wsName(x)+' ('+wsRelTag(wsRel(x))+', '+wsRel(x)+') before they strike first. The peace elders say the clan cannot bury any more children.'+(head?'':'\n\nYour voice carries '+Math.round(v*100)+'% weight as '+wsRankName()+'.');
  if(HEADLESS){pickA(ch).fn();return;}queueModal({title:'🏮 The clan elders',text:t,choices:ch});}

/* ----- idea 9: hostage exchanges ----- */
function wsHostage(x){var w=wsS();if(w.host)return;var me=S.age>=6&&S.age<=14&&!khIsHead()&&R()<0.5;
  if(me){var ch=[{text:'🙇 Go with dignity',fn:function(){w.host={c:x,y:curYear(),n:ri(2,3)};log('🤝 To seal the truce you are sent to live with the '+wsName(x)+' as a hostage for a few years.','info');}},
    {text:'😠 Refuse',fn:function(){wsRel(x,-20);S.clanStanding=clamp((S.clanStanding||40)-5,0,100);log('😠 You refuse to be a hostage. The truce with the '+wsName(x)+' falls apart.','bad');}}];
    if(HEADLESS){pickA(ch).fn();return;}queueModal({title:'🤝 Hostage exchange',text:'The '+cname(S.clan)+' and the '+wsName(x)+' agree a truce. Each side sends a child to the other to keep it. The elders choose you.',choices:ch});return;}
  var y=curYear(),kid=(WS_CL[x]?WS_CL[x][5]:[]).filter(function(id){var a=charAgeIn(id,y);return wsAliveP(id,y)&&a>=6&&a<=14;})[0],kn=kid?CHAR[kid].name:'a child of the '+wsName(x)+' head\'s house';
  var ch2=[{text:'🍚 Treat '+(kid?kn:'the child')+' like family',fn:function(){wsRel(x,10);if(kid){var n=npc(kid);n.met=1;n.rel=clamp((n.rel||0)+20,-100,100);n.mt=n.mt||{how:'hostage in your clan',y:y};}log('🍚 '+kn+' lives with your clan as a hostage, and you treat them kindly. The '+wsName(x)+' notice.','good');}},
    {text:'🔒 Keep them under guard',fn:function(){log('🔒 '+kn+' is kept under guard as a hostage for the truce.','info');}},
    {text:'🗡️ Use them as leverage',fn:function(){wsRel(x,-10);S.clanStanding=clamp((S.clanStanding||40)+3,0,100);log('🗡️ You use '+kn+' to squeeze the '+wsName(x)+'. Your clan likes it. They will not forget.','bad');}}];
  if(HEADLESS){pickA(ch2).fn();return;}queueModal({title:'🤝 Hostage exchange',text:'To seal the truce, the '+wsName(x)+' send '+kn+' to live with your clan. One of your clan\'s children goes the other way.',choices:ch2});}
function wsHostYear(){var w=wsS(),h=w.host;if(!h)return;var x=h.c;
  if(wsRel(x)<-20){w.host=null;var foe=wsFoe(x);var ch=[{text:'🏃 Escape at night',fn:function(){stFight('Escape',foe,foe.tier||'B',function(){w.bat++;log('🏃 You fought your way out of the '+wsName(x)+' compound and ran home.','good');},function(){injure('beaten in the escape',2,25);log('You were caught, beaten, and thrown out at the border.','bad');});}},
      {text:'🙏 Trust your hosts',fn:function(){if(R()<0.5)log('🙏 Your hosts let you go home. Not everyone in the '+wsName(x)+' wants children dead.','good');else{injure('rough treatment',1,15);log('The '+wsName(x)+' keep you in a cell for months before trading you back.','bad');}}}];
    if(HEADLESS){pickA(ch).fn();return;}queueModal({title:'⚠️ The truce breaks',text:'Your clan and the '+wsName(x)+' are fighting again, and you are still a hostage in their compound.',choices:ch});return;}
  h.n--;wsRel(x,5);var y=curYear(),pals=(WS_CL[x]?WS_CL[x][5]:[]).filter(function(id){var a=charAgeIn(id,y);return wsAliveP(id,y)&&a>=5&&Math.abs(a-S.age)<=8;});
  if(pals.length){var p=pickA(pals),n=npc(p);n.met=1;n.rel=clamp((n.rel||0)+15,-100,100);n.mt=n.mt||{how:'while you were a hostage',y:y};log('🏯 As a hostage among the '+wsName(x)+', you grow close to '+CHAR[p].name+'.','info');}
  else log('🏯 Another year as a hostage among the '+wsName(x)+'. You learn how they fight, and that their children cry like yours.','info');
  gainXP(60,'life as a hostage');if(h.n<=0){w.host=null;w.hostDone=(w.hostDone||0)+1;wsRel(x,10);log('🏠 Your years as a hostage are over. You return home knowing the '+wsName(x)+' better than anyone in your clan.','good');}}

/* ----- idea 10: shrine prayers (blessings in combat) ----- */
var WS_BL={str:'⚔️ Strength: +12% damage for 3 fights',def:'🛡️ Protection: −12% damage taken for 3 fights'};
function wsPray(free){var w=wsS(),y=curYear();if(w.prY===y){toast('You already prayed this year.');return;}
  var ch=[{text:'⚔️ Pray for strength',fn:function(){w.prY=y;w.bl={k:'str',n:3};log('⛩️ You pray to your ancestors for strength. ('+WS_BL.str+')','good');}},
   {text:'🛡️ Pray for protection',fn:function(){w.prY=y;w.bl={k:'def',n:3};log('⛩️ You pray to your ancestors for protection. ('+WS_BL.def+')','good');}},
   {text:'🍀 Pray for fortune',fn:function(){w.prY=y;var r=ri(300,900);S.ryo+=r;gainXP(60,'ancestors\' blessing');log('⛩️ You pray for fortune. A daimyō\'s messenger pays your clan '+fmt(r)+' ryō that week.','good');}},
   {text:'Leave',fn:function(){}}];
  if(HEADLESS){pickA(ch.slice(0,3)).fn();return;}queueModal({title:'⛩️ The ancestors\' shrine',text:(free?'Before the battle season the clan gathers at the shrine of its ancestors. ':'')+'You light incense and ask the ancestors for one thing.',choices:ch});}
var WS_CUR=null;
var _wsDD=dealDamage;dealDamage=function(c,att,def,power,scale,noDodge){var p=power;try{if(S&&S.ws){var w=S.ws;
  if(w.bl&&w.bl.n>0){if(w.bl.k==='str'&&att&&att.isP)p*=1.12;if(w.bl.k==='def'&&def&&def.isP)p*=0.88;}
  if(w.vow&&att&&att.isP&&(w.vow==='any'||w.vow===WS_CUR))p*=1.1;}}catch(e){}return _wsDD.call(this,c,att,def,p,scale,noDodge);};
var _wsFight=fight;fight=function(spec){if(S&&S.ws&&S.ws.bl&&S.ws.bl.n>0&&spec&&!spec._ws){spec._ws=1;var oe=spec.onEnd;spec.onEnd=function(){var w=S&&S.ws;if(w&&w.bl){w.bl.n--;if(w.bl.n<=0){w.bl=null;log('⛩️ The ancestors\' blessing fades.','info');}}WS_CUR=null;return oe?oe.apply(this,arguments):undefined;};}
  return _wsFight.apply(this,arguments);};

/* ----- clan battles (Life-tab card) ----- */
function wsBattle(cl,free){if(!wsOn())return;cl=cl||wsRival();if(!cl)return;if(S.age<7||RANK_IDX[S.rank]<1){toast('Too young for the battlefield.');return;}if(!free&&!useAction())return;
  var foe=wsFoe(cl,S.age<13);useClanSupport(foe);WS_CUR=cl;var w=wsS();
  stFight('Clan battle vs the '+wsName(cl),foe,foe.tier||'B',function(){w.bat++;wsRel(cl,-5);S.clanStanding=clamp((S.clanStanding||40)+3,0,100);var r=ri(200,700);S.ryo+=r;gainXP(120+S.level*6,'clan battle');addMerit(2);log('⚔️ You beat '+foe.name+' of the '+wsName(cl)+' on the battlefield. (+'+fmt(r)+' ryō from the daimyō\'s contract)','good');checkPromotions();},
    function(){injure('battle wound',1,ri(10,25));log('🩸 '+foe.name+' of the '+wsName(cl)+' beat you. Your clanmates drag you back to camp.','bad');});}
function wsClansHTML(){var y=curYear(),h='<div class="muted">Year '+y+' · '+esc(vname(S.village))+'</div>';var by={};Object.keys(WS_CL).forEach(function(k){var e=WS_CL[k],hid=wsHeadId(k,y);if(!hid&&!(k===S.clan&&khIsHead()))return;(by[e[1]]=by[e[1]]||[]).push(k);});
  Object.keys(by).forEach(function(v){h+='<h3 style="margin:10px 0 4px">'+esc(WS_LAND[v]||v)+'</h3>';by[v].forEach(function(k){var e=WS_CL[k],hd=wsHead(k),t=hd?WS_TIERS[hd.tier]:null,me=k===S.clan,rel=me?null:wsRel(k),cd=me?null:wsCdp(k);
    h+='<div class="card" style="margin:4px 0;padding:7px 10px"><b>'+e[2]+' '+esc(e[0])+'</b>'+(me?' <span class="muted">(your clan)</span>':'')+'<div class="muted">'+(hd?'Head: '+esc(hd.name)+' · '+t.b+' '+t.n:'')+'</div>'+(me?'':'<div>'+(cd?esc(cd):wsRelTag(rel))+' <span class="muted">('+rel+')</span></div>')+'</div>';});});
  return h;}
function wsCardHTML(){var w=wsS(),hd=wsHead(S.clan),t=hd?WS_TIERS[hd.tier]:null,x=wsRival();
  return '<div class="card" id="ws-card"><b>⚔️ Warring States · year '+curYear()+'</b><div class="muted">'+esc(wsRankName())+' of the '+esc(cname(S.clan))+' · battle wins '+w.bat+(w.bl?' · ⛩️ '+(w.bl.k==='str'?'Strength':'Protection')+' ×'+w.bl.n:'')+(w.host?' · 🏯 hostage of the '+esc(wsName(w.host.c)):'')+'</div>'+
   (hd?'<div>Clan head: <b>'+esc(hd.name)+'</b> · '+t.b+' '+t.n+'</div>':'')+(x?'<div>Main enemy: '+WS_CL[x][2]+' '+esc(wsName(x))+' · '+wsRelTag(wsRel(x))+'</div>':'')+
   '<div style="margin-top:6px"><button class="chip actchip" data-ws="bat">⚔️ Clan battle</button> <button class="chip actchip" data-ws="pray">⛩️ Shrine</button> <button class="chip actchip" data-ws="clans">📜 Clans of the era</button></div></div>';}
function wsClick(a){if(a==='bat')wsBattle();else if(a==='pray')wsPray(false);else if(a==='clans')queueModal({title:'📜 Clans of the Warring States',html:wsClansHTML(),choices:[{text:'Close'}]});}
var _wsRender=render;render=function(){_wsRender.apply(this,arguments);if(!HEADLESS&&S&&wsOn()&&$('hsub'))$('hsub').textContent=rankTitle()+' · Lv '+S.level+' · '+(WS_LAND[S.village]||'');if(HEADLESS||!S||!S.alive||tab!=='life'||!wsOn())return;var mm=$('main');if(!mm||$('ws-card'))return;
  mm.insertAdjacentHTML('afterbegin',wsCardHTML());Array.prototype.forEach.call(mm.querySelectorAll('[data-ws]'),function(b){b.onclick=function(){wsClick(b.getAttribute('data-ws'));save();render();};});};

/* ----- yearly ----- */
function clanIntake(){
  if(S.age!==6||S.ws.trainingGroup)return;
  var ids=D.chars.filter(function(c){
    return c.clan===S.clan&&c.id!==S.canonId&&TL[c.id]&&Math.abs(TL[c.id][0]-S.by)<=2&&canonAlive(c.id,curYear())&&
      !(S.captives||[]).some(function(p){return p.cid===c.id||p.id===c.id;});
  }).map(function(c){return c.id;});
  ids.forEach(function(id){eaMeet(id,'Clan training partner');});
  S.ws.trainingGroup={year:curYear(),clan:S.clan,peers:ids};
  log('Clan training begins'+(ids.length?' with '+ids.map(function(id){return CHAR[id].name;}).join(', '):' at your compound')+'.','info');
}
function wsYear(){if(!S||!S.alive||!S.ws||!S.ws.on)return;var w=wsS(),y=curYear();
  if(wsEra())clanIntake();
  if(!wsEra()){if(w.end==null){w.end=y;if(S.rank==='student')S.rank='genin';w.bl=null;w.host=null;
    var fire=(WS_VIL[S.clan]||S.village)==='village_konoha';
    log('🌅 The Warring States era is over. '+(fire?'Hashirama Senju and Madara Uchiha made peace, and the clans of the Land of Fire are building a village together: Konohagakure.':'In the Land of Fire, the Senju and Uchiha made peace and are building a village. Other lands will soon follow.')+' Ninja ranks replace the old clan titles.','good');
    if(!HEADLESS)queueModal({title:'🌅 The end of the Warring States',text:(fire?'Hashirama and Madara shook hands. The clans of the Land of Fire will live behind one wall.':'Word comes from the Land of Fire: the Senju and the Uchiha have made peace and are founding a village.')+'\n\nYour titles become ninja ranks: you are now '+rankTitle()+'.',choices:[{text:'Continue'}]});}return;}
  // head changes (Butsuma → Hashirama, Tajima → Madara)
  w.hd=w.hd||{};Object.keys(WS_CL).forEach(function(k){var id=wsHeadId(k,y);if(w.hd[k]&&w.hd[k]!==id&&id&&(k===S.clan||wsLandClans().indexOf(k)>=0))log('👑 '+CHAR[id].name+' now leads the '+wsName(k)+'.','info');w.hd[k]=id;});
  // generated siblings can die on the battlefield
  S.family.forEach(function(f){if(f.alive&&f.sib&&!f.charId&&f.age>=7&&R()<0.04){f.alive=false;var _r=f.role;S.happiness=clamp(S.happiness-ri(10,25),0,100);S.trauma=Math.max(S.trauma||0,f.rel||40);log('🕯️ Your '+_r.toLowerCase()+' '+f.name+' was killed on the battlefield'+(wsRival()?' by the '+wsName(wsRival()):'')+'.','bad');try{wsGrief(f);}catch(e){}}});
  var F=WS_FAM[S.clan];if(F)F.kin.forEach(function(id){if(CHAR[id]&&wsAliveP(id,y)&&charAgeIn(id,y)>=3&&!(S.npc[id]&&S.npc[id].met)){var n=npc(id);n.met=1;n.st='family';n.rel=Math.max(n.rel||0,45);n.mt={how:'clan kin',y:y};log('👪 You grow up beside your clan kin '+CHAR[id].name+'.','info');}});
  wsSaveEv();wsHostYear();
  if(S.age>=6&&R()<0.35)wsPray(true);
  if(R()<0.45)wsElders();
  if(S.age>=8&&RANK_IDX[S.rank]>=2&&R()<0.3&&!w.host){var x=wsRival();if(x){if(HEADLESS){if(R()<0.5)w.bat++;}else wsBattle(x,true);}}
  checkPromotions();}
var _wsAU=ageUp;ageUp=function(){var r=_wsAU.apply(this,arguments);try{wsYear();}catch(e){if(window.SL_DEBUG)throw e;}return r;};

var WS={active:wsOn,ended:function(){return !wsOn();},rankName:wsRankName,rankLabel:wsRankLabel,BAN:WS_BAN,isHead:function(){return khIsHead();},head:wsHead,tier:wsTier,rel:wsRel,relTag:wsRelTag,
 clans:function(){return Object.keys(WS_CL).map(function(k){var e=WS_CL[k],h=wsHead(k);return {id:k,name:e[0],land:e[1],emblem:e[2],head:h,tier:h?h.tier:e[3]};});},
 ensure:wsS,year:wsYear,battle:wsBattle,pray:wsPray,elders:wsElders,hostage:wsHostage,grief:wsGrief,foe:wsFoe,CL:WS_CL,TIERS:WS_TIERS,BY:WS_BY};
if(window.ShinobiLife){ShinobiLife.pickClanEvent=pickClanEvent;ShinobiLife.evVariant=evVariant;ShinobiLife.isVillageKage=isVillageKage;}
window.WS=WS;
