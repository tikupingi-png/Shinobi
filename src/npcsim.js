/* ---------- npcsim.js: NPC simulation (roadmap stage 6) ----------
   One record of the lives of the named people around the player. Most of it is computed, not stored:
     canon people    birth, death and career come from TL, the CAREER table and CA (canonage.js)
     the cast        every village has its own invisible register: sim:<village>:<birth year>:<slot>. Name, clan, talent, promotions,
                     retirement and death follow from the id and the seed of this world, so nobody has to be saved to exist
     team, ANBU, classmates and rivals without a canon id are read from the system that owns them (S.team, S.anbuCmd, S.early.school, S.rivals)
   Stored is only what cannot be computed:
     S.sim = {v, seed, y:last simulated year, p:{id:{dl:level gained by training, mr:merit, rk:[rank,year] promoted by you, h:[[year,code,arg]]}},
              post:{village:{post:{i:id,f:since}}}, r:{'a|b':[kind,year]}}
   Injury, captivity, death and every feeling towards you live in the World Engine (WLEDGER), never here.
   The simulation has its own dice (a hash of seed, person and year): a reload gives the same year, and nobody else's luck changes.
   It never kills, replaces or demotes canon people. */
var NPCSIM=(function(){
  'use strict';
  var FIVE=['village_konoha','village_suna','village_kiri','village_kumo','village_iwa'],SLOTS=4,HIST=6,MAXP=140,MAXR=60;
  var IDX={child:0,student:1,genin:2,chunin:3,spjonin:4,jonin:5,kage:6},RNAME={child:'Child',student:'Academy student',genin:'Genin',chunin:'Chūnin',spjonin:'Special Jōnin',jonin:'Jōnin',kage:'Kage'};
  var POSTS={jonin_cmdr:'Jōnin Commander',anbu_cmdr:'ANBU Commander',intel_head:'Head of Intelligence',med_head:'Head of Medicine',elder1:'village elder',elder2:'village elder'};
  var KINDS={friend:'Close friend',rival:'Rival',ally:'Ally'};

  /* ---- canon facts ---- */
  /* years: g genin, c chūnin, s special jōnin, j jōnin; cap: highest rank ever held; an: ANBU years; nin: missing-nin years; free: serves no village, so no rank is shown. Whoever is not here follows age and talent. */
  var CAREER={
    kakashi_hatake:{g:53,c:54,j:60,an:[61,71]},itachi_uchiha:{g:64,c:67,cap:'chunin',an:[68,70],nin:[70,999]},shisui_uchiha:{g:58,c:61,j:65},obito_uchiha:{g:57,c:59,cap:'chunin'},rin_nohara:{g:57,c:59,cap:'chunin'},
    minato_namikaze:{g:47,c:50,j:55},kushina_uzumaki:{g:48,c:52,j:57},might_guy:{g:55,c:59,j:66},asuma_sarutobi:{g:56,c:59,j:71},kurenai_yuhi:{g:56,c:60,j:73},iruka_umino:{g:62,c:67,cap:'chunin'},
    anko_mitarashi:{g:60,c:62,s:70,cap:'spjonin'},ibiki_morino:{g:58,c:62,s:68,cap:'spjonin'},yamato:{g:58,c:58,j:71,an:[64,94]},izumi_uchiha:{g:68,cap:'genin'},hana_inuzuka:{g:66,c:69,cap:'chunin'},
    naruto_uzumaki:{g:74,cap:'genin'},sasuke_uchiha:{g:74,cap:'genin',nin:[76,79]},sakura_haruno:{g:74,c:77,j:82},shikamaru_nara:{g:74,c:75,j:82},ino_yamanaka:{g:74,c:77,j:84},choji_akimichi:{g:74,c:77,j:84},
    hinata_hyuga:{g:74,c:77,j:85},kiba_inuzuka:{g:74,c:77,j:85},shino_aburame:{g:74,c:77,j:84},neji_hyuga:{g:73,c:77,j:78},rock_lee:{g:73,c:77,j:84},konohamaru_sarutobi:{g:77,c:82,j:87},yakumo_kurama:{g:73,c:79,cap:'chunin'},
    tsunade_senju:{g:30,c:35,j:41},jiraiya:{g:31,c:36,j:42},orochimaru:{g:31,c:35,j:40,nin:[63,999]},hiruzen_sarutobi:{g:15,c:19,j:25},danzo_shimura:{g:17,c:21,j:27},homura_mitokado:{g:16,c:21,j:28},koharu_utatane:{g:16,c:21,j:28},
    kagami_uchiha:{g:17,c:21,j:26},dan_kato:{g:33,c:37,j:41},nawaki_senju:{g:45,cap:'genin'},sakumo_hatake:{g:29,c:33,j:38},kabuto_yakushi:{g:66,cap:'genin',nin:[75,999],free:'Orochimaru’s right hand'},
    gaara_kazekage:{g:74,c:77,cap:'chunin'},temari_kazekage:{g:71,c:77,j:78},kankuro_kazekage:{g:71,c:77,j:78},yashamaru:{g:53,c:57,j:63,an:[60,68]},baki:{g:55,c:59,j:65},sasori:{g:49,c:50,j:55,nin:[58,999]},pakura:{g:25,c:29,j:34},
    kisame_hoshigaki:{g:57,c:61,j:67,nin:[71,999]},zabuza_momochi:{g:57,c:61,j:66,nin:[70,999]},juzo_biwa:{g:45,c:49,j:54,nin:[64,999]},ao:{g:43,c:47,j:53,an:[58,78]},utakata:{g:63,c:67,j:72,nin:[75,999]},suigetsu_hozuki:{g:71,nin:[73,999],cap:'genin'},
    chojuro:{g:72,c:76,j:79},haku_yuki:{nin:[60,999],cap:'student',free:'Zabuza’s companion'},kimimaro_kaguya:{nin:[68,999],cap:'student',free:'Orochimaru’s spear'},karin_uzumaki:{nin:[72,999],cap:'genin',g:72,free:'Warden for Orochimaru'},
    mabui:{g:61,c:65,j:71},kiyoi_yotsuki:{g:61,c:66,cap:'chunin'},darui:{g:64,c:68,j:73},c_kumo:{g:63,c:67,j:74},samui:{g:61,c:65,j:71},omoi:{g:73,c:77,j:84},karui:{g:73,c:77,cap:'chunin'},killer_b:{g:53,c:56,j:61},
    deidara:{g:67,c:70,nin:[72,999]},kurotsuchi:{g:73,c:77,j:82},akatsuchi:{g:70,c:75,j:80},kakuzu:{nin:[15,999]},hidan:{nin:[72,999]},
    nagato_uzumaki:{nin:[58,999],cap:'student',free:'Leader of the Akatsuki'},konan:{nin:[58,999],cap:'student',free:'Akatsuki'},yahiko:{nin:[58,999],cap:'student',free:'Founder of the Akatsuki'}};
  /* posts canon gives to somebody: [village, post, from, to, person] */
  var CPOST=[['village_konoha','jonin_cmdr',68,79,'shikaku_nara'],['village_konoha','intel_head',74,94,'ibiki_morino'],['village_konoha','elder1',51,90,'homura_mitokado'],['village_konoha','elder2',51,90,'koharu_utatane'],
    ['village_suna','jonin_cmdr',70,94,'baki'],['village_suna','elder1',57,78,'chiyo'],['village_suna','elder2',57,90,'ebizo'],['village_kiri','anbu_cmdr',66,79,'ao'],['village_kumo','elder1',71,95,'dodai'],['village_iwa','jonin_cmdr',62,90,'kitsuchi']];
  /* titles outside the common posts */
  var CTITLE=[['homura_mitokado',33,50,'Adviser to the Hokage'],['koharu_utatane',33,50,'Adviser to the Hokage'],['fugaku_uchiha',55,70,'Chief of the Konoha Police'],['danzo_shimura',49,79,'Head of the Root'],['inoichi_yamanaka',62,79,'Yamanaka clan head and interrogator'],['kakashi_hatake',74,80,'jōnin instructor'],['asuma_sarutobi',74,78,'jōnin instructor'],
    ['kurenai_yuhi',74,79,'jōnin instructor'],['might_guy',73,79,'jōnin instructor'],['iruka_umino',71,94,'Academy instructor'],['mabui',66,79,'secretary to the Raikage'],['yashamaru',60,68,'ANBU medic']];
  /* canon people whose record leaves room for a post (never against it): they compete with the cast */
  var OPEN={sakumo_hatake:['jonin_cmdr',40,54],toka_senju:['anbu_cmdr',2,28],naori_uchiha:['intel_head',2,33],kagami_uchiha:['anbu_cmdr',30,35],dan_kato:['jonin_cmdr',46,47],shibi_aburame:['intel_head',60,73],choza_akimichi:['jonin_cmdr',80,95],
    yamato:['anbu_cmdr',80,94],shikamaru_nara:['jonin_cmdr',84,95],sakura_haruno:['med_head',84,95],pakura:['jonin_cmdr',40,55],yashamaru:['med_head',62,67],maki_suna:['intel_head',76,95],kankuro_kazekage:['anbu_cmdr',80,95],temari_kazekage:['jonin_cmdr',95,999],
    mei_terumi:['jonin_cmdr',64,76],jinin_akebino:['anbu_cmdr',50,65],darui:['jonin_cmdr',78,94],c_kumo:['med_head',76,95],samui:['intel_head',78,95],toroi:['jonin_cmdr',45,60],gari:['anbu_cmdr',55,67],akatsuchi:['anbu_cmdr',82,95]};
  /* ties between canon people: [a, b, kind, since, until] */
  var TIES=[['kakashi_hatake','might_guy','rival',56],['kakashi_hatake','obito_uchiha','friend',61,61],['naruto_uzumaki','sasuke_uchiha','rival',74],['naruto_uzumaki','iruka_umino','friend',74],['sakura_haruno','ino_yamanaka','rival',72,78],['sakura_haruno','ino_yamanaka','friend',79],
    ['shikamaru_nara','choji_akimichi','friend',69],['shikaku_nara','choza_akimichi','ally',52],['shikaku_nara','inoichi_yamanaka','ally',52],['choza_akimichi','inoichi_yamanaka','ally',52],['shikamaru_nara','ino_yamanaka','ally',74],
    ['hiruzen_sarutobi','danzo_shimura','rival',28],['homura_mitokado','koharu_utatane','ally',34],['danzo_shimura','homura_mitokado','ally',62],['jiraiya','tsunade_senju','friend',36],['jiraiya','orochimaru','rival',36],['minato_namikaze','jiraiya','friend',50],
    ['kushina_uzumaki','mikoto_uchiha','friend',56],['itachi_uchiha','shisui_uchiha','friend',62],['asuma_sarutobi','kurenai_yuhi','friend',70],['anko_mitarashi','kurenai_yuhi','friend',68],['rock_lee','neji_hyuga','rival',73],['naruto_uzumaki','gaara_kazekage','friend',75],
    ['temari_kazekage','shikamaru_nara','rival',74,78],['temari_kazekage','shikamaru_nara','friend',79],['gaara_kazekage','kankuro_kazekage','friend',75],['chiyo','ebizo','ally',10],['chiyo','sasori','rival',58],['pakura','maki_suna','friend',55,56],
    ['zabuza_momochi','haku_yuki','friend',66],['mei_terumi','ao','ally',68],['mei_terumi','chojuro','ally',77],['a_yotsuki','killer_b','friend',46],['a_yotsuki','darui','ally',70],['omoi','karui','rival',68],['samui','c_kumo','ally',72],
    ['a_yotsuki','minato_namikaze','rival',56],['kinkaku','ginkaku','ally',14],['onoki_tsuchikage','kitsuchi','ally',50],['kurotsuchi','akatsuchi','friend',78],['deidara','onoki_tsuchikage','rival',70],['nagato_uzumaki','konan','friend',50],['hashirama_senju','madara_uchiha','friend',-20,-15],['hashirama_senju','madara_uchiha','rival',-14],
    ['tobirama_senju','izuna_uchiha','rival',-14],['kagami_uchiha','tobirama_senju','friend',22],['roshi','han_iwa','ally',56],['hiashi_hyuga','fugaku_uchiha','ally',58,69]];
  /* years in which canon needs its people on their feet: nobody canon is hurt by the simulation then */
  var KEY={1:1,26:1,32:1,55:1,56:1,59:1,60:1,61:1,62:1,68:1,69:1,70:1,74:1,75:1,76:1,77:1,78:1,79:1};

  /* ---- the cast: names, homes ---- */
  var MN=['Akio','Eiji','Fumio','Genjiro','Goro','Hayato','Hideo','Hiroto','Ichiro','Iori','Isamu','Juro','Katsuo','Kazuo','Kenta','Kohei','Makoto','Manabu','Masaru','Minoru','Naoki','Noboru','Nobu','Osamu','Reizo','Ryota','Ryuji','Saburo','Satoru','Seiji','Shiro','Shoji','Sosuke','Susumu','Tadashi','Taichi','Takumi','Tetsuo','Tomoya','Toru','Tsutomu','Wataru','Yasushi','Yoshiro','Yutaka','Kansuke','Heita','Denji'];
  var FN=['Asami','Chihiro','Chiyoko','Eiko','Etsuko','Fumiko','Haruka','Hisako','Kanako','Kazumi','Keiko','Kikue','Kiyomi','Kotone','Kumiko','Machiko','Madoka','Mariko','Masako','Megumi','Michiru','Miho','Minako','Misaki','Mizue','Momoe','Natsue','Noriko','Reiko','Ritsuko','Sachiko','Saki','Sayaka','Setsuko','Shiori','Suzue','Tamaki','Tomiko','Tomoe','Umeko','Wakana','Yaeko','Yoriko','Yoshie','Yukari','Yumeko','Natsuko','Ran'];
  var SN={village_konoha:['Aizawa','Asakura','Fujita','Hayakawa','Kamiya','Kitamura','Maeda','Minami','Miyake','Mizuno','Nomura','Sawada','Tachibana','Wada'],village_suna:['Akaboshi','Hibara','Isago','Kanda','Karasawa','Okabe','Sakyu','Sunada','Tatsumi','Yokota'],
    village_kiri:['Amagai','Irie','Isobe','Kaido','Mizushima','Nagisa','Nagai','Seto','Shiota','Ushio'],village_kumo:['Amamiya','Ikazuchi','Kumode','Minegishi','Mineta','Raikawa','Takamine','Tomari','Todoroki','Unno'],
    village_iwa:['Ganda','Iwasaki','Ishida','Ishikura','Kuwata','Onishi','Sawamura','Sugimoto','Tsuchiya','Yamaoka'],x:['Amano','Hirano','Igarashi','Kawabe','Kudo','Matsuo','Murata','Nishio','Ogata','Sakai','Takeda','Tamura','Ueno','Yasuda']};
  /* clans that live in a village: [clan, share, last birth year, last year alive] */
  var HOMES={village_konoha:[['clan_nara',5],['clan_akimichi',4],['clan_yamanaka',4],['clan_aburame',4],['clan_inuzuka',5],['clan_hyuga',6],['clan_sarutobi',5],['clan_uchiha',7,69,69],['clan_senju',4,30]],
    village_kiri:[['clan_hozuki',5],['clan_terumi',5],['clan_kaguya',4,48,61],['clan_yuki',4,50,62]]};

  /* ---- words ---- */
  var TXT={
    t:['trained alone in the hills all winter and came back a little frightening','finally fixed the habit an old teacher kept shouting about','rebuilt a favourite jutsu from the first seal up','was first on the training ground and last off it, all year','lost to better people on purpose, and it worked','learned to win without showing everything'],
    m:['brought a whole squad home from a mission already written off','held a mountain pass for two days with four people and bad weather','found a leak in the supply line by reading laundry lists','talked a border post into surrendering, and nobody believed the report at first','carried a wounded client through a river and still delivered the scroll','took over when the squad leader fell, because nobody else did','tracked a thief for three weeks and came back with the thief, the goods and a cold'],
    x:['lost a prisoner on the road home and wrote an honest report about it','led a squad into the wrong valley, and the village still brings it up','argued with a client and won, and the client did not pay','called a retreat that the council thought came too early','slept through a watch, once, and will hear about it forever'],
    i:['came home on a stretcher and spent the year learning to sit still','broke an arm in three places, which impressed the medics','took poison on a border patrol and was off duty until winter','burned out on chakra and slept for nine days'],
    z:['did not come back from patrol','walked into the fog on the border and was not seen again that year'],
    Z:['walked back through the gate, thinner, with no wish to discuss it','came home with a beard, a limp and one very short report'],
    f:['became close friends with {o}','started eating lunch with {o} every day without ever planning it','found out that {o} laughs at the same bad jokes'],
    v:['started a rivalry with {o}, and neither can say who began it','now keeps a running score against {o}','lost a sparring match to {o} and has not let it go'],
    a:['made common cause with {o}, and the clerks noticed first','stands with {o} whenever the council argues'],
    w:['made peace with {o} after years of keeping score','shared a watch with {o} and came back on speaking terms'],
    r:['hung up the headband and took up growing radishes','retired from duty, and still wakes before dawn','retired, and now has opinions about everybody else’s missions'],
    p:['was named {p}'],q:['stepped down as {p}'],Q:['lost the post of {p} to {o}'],
    R:['was promoted to {p}, on your word'],A:['joined the ANBU'],B:['left the ANBU'],
    d:['fell on a mission, and the name went on the stone'],D:['died at home, of nothing more dramatic than age'],
    Tf:['grew close to {o}'],Tv:['found a rival in {o}']};
  var WHY={died:'{o} is remembered at the stone.',old:'{o} steps down to grow old in peace.',canon:'{o} hands over the keys without a fight.',gone:'Nobody can say when {o} will be back.',merit:'{o} is thanked for everything and shown the door.',kage:'{o} has a bigger chair now.',me:''};

  /* ---- dice and memory ---- */
  function hash(s){var h=2166136261,i;s=String(s);for(i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}h^=h>>>16;h=Math.imul(h,2246822507);h^=h>>>13;h=Math.imul(h,3266489909);h^=h>>>16;return h>>>0;}
  function mem(){
    if(!S)return null;var m=S.sim;
    if(!m||typeof m!=='object'||Array.isArray(m))m=S.sim={};
    m.v=1;if(typeof m.seed!=='number')m.seed=hash([S.name,S.sex,S.village,S.clan,S.by,JSON.stringify((S.family||[]).map(function(f){return [f.name,f.id];}))].join('|'));   // from the life itself: an old save loaded twice gets the same world
    ['p','post','r'].forEach(function(k){if(!m[k]||typeof m[k]!=='object'||Array.isArray(m[k]))m[k]={};});
    return m;}
  function dice(){var m=S&&S.sim,sd=(m&&typeof m.seed==='number')?m.seed:mem().seed;return hash(sd+'|'+Array.prototype.join.call(arguments,'|'))/4294967296;}
  function ws(){return !!(window.WS&&WS.active&&WS.active());}
  function pick(a,x){return a[Math.floor(x*a.length)%a.length];}
  function fill(t,o){return t.replace('{o}',o.o||'').replace('{p}',o.p||'');}
  function Id(s){return s&&CHAR['char_'+s]?'char_'+s:s;}

  /* ---- who is who ---- */
  var CAN={},CREG={seed:null,m:{}};
  Object.keys(CAREER).concat(Object.keys(OPEN)).forEach(function(k){/* the tables are written with short ids */if(!CHAR['char_'+k]&&window.SL_DEBUG)console.warn('npcsim: unknown person '+k);});
  function canonP(c){
    var P=CAN[c.id];if(P)return P;var t=TL[c.id],raw=(window.CA&&CA.raw(c.id))||c,ti=raw.tier||'C';
    return CAN[c.id]={id:c.id,name:c.name,sex:/^f/i.test(String(c.sex||c.gender||''))?'f':'m',village:c.village||'village_none',clan:c.clan||'clanless',born:t[0],dies:t[1],tier:ti,tal:{S:0.98,A:0.88,B:0.7,C:0.4,D:0.15}[ti]||0.4,canon:1};}
  function massacre(){return !(S&&S.arc&&S.arc.prev&&S.arc.prev[70]);}
  function castP(id){
    var m=mem();if(CREG.seed!==m.seed)CREG={seed:m.seed,m:{}};var P=CREG.m[id];
    if(!P){
      var q=/^sim:([a-z_]+):(-?\d+):(\d+)$/.exec(id);if(!q)return null;var v='village_'+q[1],b=+q[2];if(!VILLAGES[v])return null;
      var sex=dice(id,'x')<0.47?'f':'m',cl=null,u=dice(id,'c')*100;(HOMES[v]||[]).forEach(function(h){if(cl)return;if(u<h[1]){if(h[2]==null||b<=h[2])cl=h;else u=100;}else u-=h[1];});
      var tal=dice(id,'t'),war=dice(id,'w'),ret=Math.round(47+dice(id,'r')*13+tal*5),dies=b+Math.round(63+dice(id,'d')*25),fell=0;
      if(war<0.2){fell=1;dies=b+17+Math.floor(dice(id,'f')*32);}
      P=CREG.m[id]={id:id,name:pick(sex==='f'?FN:MN,dice(id,'n'))+' '+(cl?cname(cl[0]):pick(SN[v]||SN.x,dice(id,'s'))),sex:sex,village:v,clan:cl?cl[0]:'clanless',born:b,dies0:dies,fell0:fell,end:cl&&cl[3],tal:tal,ret:b+ret,
        tier:tal>0.93?'A':tal>0.66?'B':tal>0.25?'C':'D'};}
    var end=P.end!=null&&(P.clan!=='clan_uchiha'||massacre()&&!(S.ledger&&S.ledger.flags&&S.ledger.flags['massacre.refuge']&&dice(id,'river')<0.7))?P.end:9999;P.dies=Math.min(P.dies0,end);P.fell=P.fell0||end<P.dies0?1:0;
    return P;}
  function gen(id,name,sex,village,clan,born,tal,x){
    var P={id:id,name:name,sex:sex,village:village,clan:clan||'clanless',born:born,tal:tal,dies:9999,last:born+66+Math.floor(dice(id,name,'d')*20),ret:born+50+Math.floor(dice(id,name,'r')*12),tier:tal>0.9?'A':tal>0.62?'B':tal>0.3?'C':'D'};
    Object.keys(x||{}).forEach(function(k){P[k]=x[k];});return P;}
  function slug(n){return String(n||'').toLowerCase().replace(/[^a-zà-ž0-9]+/gi,'_');}
  function agents(){var c=S&&S.anbuCmd;return c&&(Array.isArray(c.corps)?c.corps:Array.isArray(c.roster)?c.roster:null)||[];}
  function agentOf(id){var L=agents();for(var i=0;i<L.length;i++)if(L[i]&&(L[i].cid===id||L[i].pid===id||'anb:'+L[i].id===id))return L[i];return null;}
  function who(id){
    if(id&&typeof id==='object')id=id.cid||id.charId||id.pid||id.id;if(!S||!id||typeof id!=='string')return null;
    if(CHAR[id])return TL[id]?canonP(CHAR[id]):null;
    var k=id.slice(0,4),P,o;
    if(k==='sim:')return castP(id);
    if(k==='anb:'){o=agentOf(id);return o?gen(id,o.name,o.sex==='f'?'f':'m',S.village,o.clan,curYear()-(o.age||25),0.5+0.45*dice(id,o.name),{last:null,ret:9999}):null;}
    if(k==='riv:'){o=(S.rivals||[]).filter(function(r){return r&&!r.id&&'riv:'+slug(r.name)===id;})[0];return o?gen(id,o.name,/daughter/.test(o.title||'')?'f':'m',o.v||'village_none',null,S.by-2+Math.floor(dice(id,'b')*5),0.6+0.35*dice(id,'t'),{rival:1}):null;}
    var t=S.team;if(t){
      if(t.sensei&&t.sensei.id===id)return gen(id,t.sensei.name,'m',S.village,null,(t.y!=null?t.y:S.by+10)-26-Math.floor(dice(id,t.sensei.name)*9),0.86,{sensei:1});
      o=(t.mates||[]).filter(function(x){return x&&x.id===id;})[0];
      if(o){P=gen(id,o.name,FIRST_F.indexOf(o.name)>=0?'f':'m',S.village,o.clan,S.by-1+Math.floor(dice(id,o.name,'b')*3),0.45+0.5*dice(id,o.name),{mate:1,from:t.y});if(dice(id,o.name,'w')<0.06){P.last=P.born+18+Math.floor(dice(id,o.name,'f')*24);P.fell=1;}return P;}}
    var sc=S.early&&S.early.school;if(sc&&Array.isArray(sc.rows)){o=sc.rows.filter(function(x){return x&&x.id===id;})[0];if(o)return gen(id,o.name,'m',S.village,null,o.bornYear!=null?o.bornYear:S.by,0.35+0.18*(o.talent||0),{peer:o});}
    return null;}

  /* ---- careers ---- */
  function career(P){
    if(P.k)return P.k;var k={g:9999,c:9999,s:9999,j:9999},b=P.born,o=P.canon?CAREER[P.id.slice(5)]||{}:{},u=P.canon?hash(P.id)%100/100:dice(P.id,P.name,'k'),t=P.tal;
    k.g=o.g!=null?o.g:b+12-(t>0.9?2:t>0.7?1:0);
    k.c=o.c!=null?o.c:t<0.12?9999:Math.max(k.g+1,b+Math.round(13+(1-t)*7+u*2));
    k.j=o.j!=null?o.j:t>0.66?Math.max(k.c+2,b+Math.round(18+(1-t)*24+u*3)):9999;
    k.s=o.s!=null?o.s:(t>0.5&&t<=0.66)?Math.max(k.c+3,b+25+Math.round(u*6)):9999;
    if(o.cap){var ci=IDX[o.cap];if(ci<2)k.g=9999;if(ci<3)k.c=9999;if(ci<4)k.s=9999;if(ci<5)k.j=9999;}
    k.an=o.an;k.nin=o.nin;k.free=o.free;if(P.canon||P.id.slice(0,4)==='sim:')P.k=k;return k;}
  function delta(id){return S&&S.sim&&S.sim.p&&S.sim.p[id]||null;}
  function nin(P,y){var home=uchihaHome(P.id,y);if(home!=null)return !home;var n=P.canon&&career(P).nin;if(!n||y<n[0]||y>n[1])return false;if((P.id==='char_itachi_uchiha'||P.id==='char_sasuke_uchiha')&&!massacre())return false;if(P.id==='char_deidara'&&S&&S.ledger&&S.ledger.flags&&S.ledger.flags['clay.home'])return false;return true;}
  function rankOf(P,y){
    var a=y-P.born,r,k,d;if(a<6)return 'child';
    if(P.peer)r=P.peer.rank||'student';
    else{k=career(P);r=y>=k.j?'jonin':y>=k.s?'spjonin':y>=k.c?'chunin':y>=k.g?'genin':'student';}
    if(P.sensei&&a>=22)r='jonin';if(P.mate&&IDX[r]<2&&P.from!=null&&y>=P.from)r='genin';
    d=delta(P.id);if(d&&d.rk&&y>=d.rk[1]&&IDX[d.rk[0]]>IDX[r])r=d.rk[0];
    if(typeof Growth!=='undefined'&&Growth?.rank){
      var earned=Growth.rank(P.id,y);if(IDX[earned]>IDX[r])r=earned;
    }
    return r;}
  function agent(P){return P.canon||/^(sim|anb):/.test(P.id)?agentOf(P.id):null;}
  function lvOf(P,y,ag){
    var a=y-P.born,t=P.tier;if(a<0)return 1;
    var i=Math.min('DCBAS'.indexOf(t),CA_CAP[caStageAt(a,t)]),d=delta(P.id);
    var base=Math.max(1,Math.round((TIER_LV['DCBAS'.charAt(Math.max(0,i))]||20)*clamp(caCurve(a),0.3,1))+(d&&d.dl||0));
    if(P.sensei)base=Math.max(32,base);
    if(P.mate)base=Math.max(4,base);
    var earned=typeof Growth!=='undefined'&&Growth?.read?Growth.read(P.id)?.levels||0:0;
    var lv=(P.canon?base:Math.min(36,base))+earned;
    if(ag&&typeof ag.lv==='number')lv=Math.max(lv,ag.lv); // ANBU levels already include the recruit's starting strength
    return P.canon?lv:Math.min(44,lv);}
  function alive(P,y){y=y==null?curYear():y;if(P.canon)return canonAlive(P.id,y);return y>=P.born&&y<=P.dies&&!WLEDGER.isDead(P.id,y);}
  function retired(P,y){return !P.canon&&y>=P.ret;}
  function seatId(v,y){ // who sits in the Kage's chair of this village
    var k;if(S&&S.village===v&&S.pol&&S.pol.seat)return S.pol.seat.player?'me':S.pol.seat.id;
    try{k=kageOf(v,y);}catch(e){}if(k&&k.c)return k.c.id;k=S&&S.sim&&S.sim.post&&S.sim.post[v];return k&&k.kage?k.kage.i:null;}
  /* can this person work this year? the one question every list of people asks before it offers somebody */
  function can(id,y){
    var P=who(id);y=y==null?curYear():y;if(!P)return {ok:false,why:'Nobody knows this name.'};
    if(S.canonId&&S.canonId===P.id)return {ok:false,why:'That is you.'};
    var st=WLEDGER.actorStatus(P.id,S,y);if(!st.available)return {ok:false,st:st.state,why:st.reason||'Not available'};
    if(retired(P,y))return {ok:false,st:'retired',why:'Retired'};
    if(nin(P,y))return {ok:false,st:'nin',why:'Left the village'};
    if(typeof spExiled==='function'&&spExiled(P.id))return {ok:false,st:'exiled',why:'Exiled'};
    return {ok:true,st:'available',why:''};}
  function away(P,y){return P.canon&&typeof hxAway==='function'&&hxAway(P.id,y);}

  /* ---- posts ---- */
  function cell(v,post){var m=S&&S.sim;return m&&m.post&&m.post[v]&&m.post[v][post]||null;}
  function postName(k,v){return k==='kage'?((VILLAGES[v]||{}).kage||'Kage'):POSTS[k]||'';}
  function mine(v,post){return !!(S&&S.village===v&&Array.isArray(S.posts)&&S.posts.indexOf(post)>=0);}
  function holder(v,post){if(mine(v,post))return {me:1,id:'me',name:S.name};var c=cell(v,post),P=c&&c.i!=='me'?who(c.i):null;return P&&fit(P,curYear())?get(P.id):null;}   // dead, captive or missing: the chair is empty until the new year
  function postOf(P,y){
    var v=P.village,m=S.sim&&S.sim.post&&S.sim.post[v],k;if(seatId(v,y)===P.id)return 'kage';
    if(m)for(k in m)if(m[k]&&m[k].i===P.id&&POSTS[k])return alive(P,y)?k:null;return null;}
  function titleOf(P,y){var t=null;if(P.canon)CTITLE.forEach(function(x){if('char_'+x[0]===P.id&&y>=x[1]&&y<=x[2])t=x[3];});return t;}
  function canonPost(v,post,y){
    for(var i=0;i<CPOST.length;i++){var c=CPOST[i];if(c[0]===v&&c[1]===post&&y>=c[2]&&y<=c[3]){var P=who('char_'+c[4]);if(P&&P.id!==S.canonId&&fit(P,y))return P;}}return null;}
  function fit(P,y){return alive(P,y)&&!nin(P,y)&&seatId(P.village,y)!==P.id&&/available|injured/.test(WLEDGER.actorStatus(P.id,S,y).state);}
  function cast(v,y,lo,hi,tmin){var L=[],n=v.slice(8),b,i,P;if(!VILLAGES[v]||v==='village_none')return L;for(b=y-hi;b<=y-lo;b++)for(i=0;i<(FIVE.includes(v)?SLOTS:1);i++){P=castP('sim:'+n+':'+b+':'+i);if(P&&P.tal>=tmin&&y<=P.dies)L.push(P);}return L;}
  function merit(P,y,post){
    var d=delta(P.id)||{},a=y-P.born,s=lvOf(P,y)*0.7+P.tal*18+(d.mr||0)*2.5+dice(P.id,post,'fit')*14,m=S.sim.post[P.village]||{};
    // Earned command experience counts against seniority like a scheduled OPEN appointment.
    if(P.id==='char_itachi_uchiha'&&post==='anbu_cmdr'&&eligible(P,post,y))s+=40;
    if(/elder/.test(post))return s*0.4+Math.min(a,78)*0.5;
    s-=Math.max(0,a-50)*0.8+Math.max(0,30-a)*0.8;if(P.canon)s+=6;
    ties(P.id,y).forEach(function(t){if(t.kind!=='rival')for(var k in m)if(m[k]&&m[k].i===t.id)s+=3;});                   // friends in office open doors
    return s;}
  /* Canon people come before people without a canon life: first the ones listed for the post (OPEN), then any free jōnin. Not the ones whose own
     story says otherwise: Kage of any year, later missing-nin, travellers, jinchūriki, elders, clan heads, and anybody listed for another post soon. */
  var NOPOST=/jinch|sword|brother of|elder|council|head of|clan head|clan leader|bodyguard|champion|veterinar|traitor|rogue|missing|root/i;
  function canonFree(P,post,y){
    var k=career(P),id=P.id.slice(5),a=y-P.born;
    if(a<26||a>60||k.free||k.nin||away(P,y)||away(P,y+3)||P.dies<=y+1)return false;
    if(NOPOST.test(CHAR[P.id].role||'')||(OPEN[id]&&OPEN[id][0]!==post&&OPEN[id][2]>=y&&OPEN[id][1]<=y+12))return false;
    if((KAGE_TERMS[P.village]||[]).some(function(t){return t[3]?t[3]===P.id:String(CHAR[P.id].role).indexOf(t[0])>=0;}))return false;
    return !CPOST.some(function(c){return c[4]===id&&c[3]>=y&&c[2]<=y+12;});}
  var FITROLE={jonin_cmdr:/command|captain|general|jōnin|jonin/i,anbu_cmdr:/anbu|root|hunter|captain|command/i,med_head:/medic|heal|poison/i,intel_head:/intel|sensor|interrog|track|mind/i};
  function eligible(P,post,y){return P.id!=='char_itachi_uchiha'||(typeof Growth!=='undefined'&&Growth?.eligible?.(P.id,post,y));}
  function contenders(v,post,y){
    var el=/elder/.test(post),L=cast(v,y,el?57:26,el?80:56,el?0.55:/med|intel/.test(post)?0.55:0.72).filter(function(P){return IDX[rankOf(P,y)]>=(el||/med|intel/.test(post)?4:5)&&(el||y<P.ret-2)&&!agent(P);});
    Object.keys(OPEN).forEach(function(k){var o=OPEN[k];if(o[0]===post&&y>=o[1]&&y<=o[2]){var P=who('char_'+k);if(P&&P.village===v&&P.id!==S.canonId&&!agent(P))L.push(P);}});
    D.chars.forEach(function(c){if(c.village===v&&S.saved&&S.saved[c.id]!=null&&TL[c.id]&&y>TL[c.id][1]){var P=canonP(c),a=y-P.born;if(el?a>=60:a>=26&&a<=60&&P.tal>=0.7)L.push(P);}});              // people you saved go on living, and working
    if(!el)D.chars.forEach(function(c){if(c.village!==v||!TL[c.id]||c.id===S.canonId)return;var P=canonP(c);if(L.indexOf(P)<0&&IDX[rankOf(P,y)]>=(/med|intel/.test(post)?4:5)&&(post!=='med_head'||FITROLE.med_head.test(c.role||''))&&!agent(P)&&canonFree(P,post,y))L.push(P);});
    if(post==='anbu_cmdr'&&typeof Growth!=='undefined'){
      D.chars.forEach(function(c){
        if(c.village!==v||!Growth.commandReady(c.id,y))return;
        var p=who(c.id);
        if(p&&!agent(p)&&!L.some(x=>x.id===p.id))L.push(p);
      });
    }
    return L.filter(function(P){return !postOf(P,y)&&fit(P,y)&&eligible(P,post,y);}).map(function(P){var m=merit(P,y,post);if(P.canon&&!el)m+=30+(OPEN[P.id.slice(5)]&&OPEN[P.id.slice(5)][0]===post?40:0)+(FITROLE[post].test(CHAR[P.id].role||'')?12:0)-(P.tier==='S'?10:0);return [m,P];}).sort(function(a,b){return b[0]-a[0]||(a[1].id<b[1].id?-1:1);}).map(function(x){return x[1];});}
  /* people the council could really choose. kind 'kage': the strongest living jōnin of the village, best first */
  function candidates(v,kind,o){
    o=o||{};var y=o.year!=null?o.year:curYear(),ex={},L=[];mem();(o.exclude||[]).forEach(function(x){if(x)ex[x]=1;});
    if(kind!=='kage')L=contenders(v,kind,y);
    else{
      D.chars.forEach(function(c){if(c.village!==v||!TL[c.id]||y<TL[c.id][0]+20)return;var P=canonP(c),a=y-P.born;if(a<=68&&(P.tal>=0.85||Growth.veteran(P.id,y)))L.push(P);});
      L=L.concat(cast(v,y,27,60,0.84)).filter(function(P){return P.id!==S.canonId&&IDX[rankOf(P,y)]>=5&&!retired(P,y+3)&&!away(P,y)&&fit(P,y)&&eligible(P,kind,y);})
        .map(function(P){var p=postOf(P,y);return [lvOf(P,y)*0.6+(delta(P.id)&&delta(P.id).mr||0)*2+(p?9:0)+(P.canon?10:0)-Math.max(0,y-P.born-52)*0.8+dice(P.id,y,'seat')*16,P];}).sort(function(a,b){return b[0]-a[0]||(a[1].id<b[1].id?-1:1);}).map(function(x){return x[1];});}
    L=L.filter(function(P){return !ex[P.id]&&!ex[P.name];});if(o.count)L=L.slice(0,o.count);
    return L.map(function(P){return get(P.id,y);});}
  /* chūnin and jōnin of the cast who could still be asked to join a unit (the ANBU, a squad) */
  function trainRoster(y,visit){
    var villages=Object.keys(VILLAGES).filter(v=>v.startsWith('village_')&&v!=='village_none');
    if(S.village&&S.village!=='village_none'&&!villages.includes(S.village))villages.push(S.village);
    villages.forEach(function(v){cast(v,y,7,68,0).forEach(visit);});
  }
  function pool(v,o){
    o=o||{};var y=curYear(),ex=o.exclude||{};mem();
    return cast(v,y,o.min||18,o.max||38,o.talent!=null?o.talent:0.45).filter(function(P){return !ex[P.id]&&!ex[P.name]&&IDX[rankOf(P,y)]>=3&&P.dies>y+1&&P.ret>y+3&&!postOf(P,y)&&!agent(P)&&can(P.id,y).ok;}).map(function(P){return get(P.id,y);});}

  /* ---- the record other systems read ---- */
  function get(id,year){
    var P=who(id);if(!P)return null;mem();var y=year==null?curYear():year,ag=agent(P),r=rankOf(P,y),po=postOf(P,y),d=delta(P.id)||{},al=alive(P,y),ni=nin(P,y),re=retired(P,y),k=career(P),t=null;
    if(po==='kage')r='kage';
    const an=window.Letters?Letters.service(id,y,k.an):k.an;
    if(po)t=postName(po,P.village);else if(ag&&S.anbuCmd)t='ANBU '+(ag.rank||'Agent');else if(an&&y>=an[0]&&y<=an[1]&&!ni)t='ANBU';else t=titleOf(P,y);
    return {id:P.id,name:P.name,rank:r,rankName:k.free&&y>=k.g+4||(k.free&&ni)?k.free:ni?'Missing-nin':ws()?rankLabel(IDX[r]):(re?'Retired ':'')+(po==='kage'?postName('kage',P.village):RNAME[r]),lv:lvOf(P,y,ag),village:P.village,clan:P.clan,post:po,title:t,age:y-P.born,sex:P.sex,tier:P.tier,
      merit:d.mr||0,alive:al,retired:re,nin:ni,canon:!!P.canon};}
  function isNear(id){var n=S.npc&&S.npc[id],t=S.team;return !!((n&&(n.mt||n.bf||n.mem))||(S.ledger&&S.ledger.folk&&S.ledger.folk[id])||(t&&((t.sensei&&t.sensei.id===id)||(t.mates||[]).some(function(m){return m.id===id;})))||/^riv:/.test(id));}
  function nearIds(){
    var L=[],seen={};function add(i){if(i&&i!==S.canonId&&!seen[i]){seen[i]=1;L.push(i);}}
    Object.keys(S.npc||{}).forEach(function(i){if(isNear(i))add(i);});if(S.team){if(S.team.sensei)add(S.team.sensei.id);(S.team.mates||[]).forEach(function(m){add(m.id);});}
    (S.rivals||[]).forEach(function(r){if(r&&!r.done&&!r.dead)add(r.id||'riv:'+slug(r.name));});agents().forEach(function(g){add(g.cid||g.pid||'anb:'+g.id);});
    ((S.early&&S.early.school&&S.early.school.rows)||[]).forEach(function(p){if(!p.canon&&(p.rel||0)>=20)add(p.id);});
    var m=S.sim&&S.sim.post&&S.sim.post[S.village]||{};Object.keys(m).forEach(function(k){if(m[k]&&m[k].i!=='me')add(m[k].i);});return L;}
  /* filter: {village, near (people around you), post, minRank, alive (default true), available, canon, year} */
  function list(f){
    if(!S)return [];f=f||{};mem();var y=f.year!=null?f.year:curYear(),ids=[];
    if(f.near)ids=nearIds();else{D.chars.forEach(function(c){if(TL[c.id]&&c.id!==S.canonId)ids.push(c.id);});nearIds().forEach(function(i){if(!CHAR[i])ids.push(i);});FIVE.forEach(function(v){var m=S.sim.post[v]||{};Object.keys(m).forEach(function(k){if(m[k]&&m[k].i&&!CHAR[m[k].i]&&ids.indexOf(m[k].i)<0&&m[k].i!=='me')ids.push(m[k].i);});});}
    return ids.map(function(i){var P=who(i);if(!P||(f.village&&P.village!==f.village)||(f.alive!==false&&!alive(P,y)))return null;return get(i,y);}).filter(function(g){
      return g&&(f.canon==null||g.canon===!!f.canon)&&(!f.post||(f.post===true?g.post:g.post===f.post))&&(!f.minRank||IDX[g.rank]>=IDX[f.minRank])&&(!f.available||can(g.id,y).ok);});}

  /* ---- ties between people ---- */
  function ties(id,y){
    y=y==null?curYear():y;var out=[],r=S&&S.sim&&S.sim.r||{};
    TIES.forEach(function(t){var a='char_'+t[0],b='char_'+t[1];if((a===id||b===id)&&y>=t[3]&&(t[4]==null||y<=t[4])){var o=who(a===id?b:a);if(o)out.push({id:o.id,name:o.name,kind:t[2],since:t[3]});}});
    Object.keys(r).forEach(function(k){var x=k.split('|');if(x[0]!==id&&x[1]!==id)return;var o=who(x[0]===id?x[1]:x[0]);if(o)out.push({id:o.id,name:o.name,kind:r[k][0],since:r[k][1]});});
    return out;}

  /* ---- history ---- */
  function note(id,y,code,arg){var m=mem(),p=m.p[id]||(m.p[id]={});p.h=p.h||[];p.h.push(arg==null?[y,code]:[y,code,arg]);if(p.h.length>HIST)p.h.shift();return p;}
  function say(id,h){ // one stored entry as a sentence without its subject
    var L=TXT[h[1]];if(!L)return '';var o=h[2]&&/[fvawQ]/.test(h[1])?who(h[2].split('+')[0]):null,p=/[pq]/.test(h[1])?h[2]:h[1]==='Q'?h[2].split('+')[1]:null;
    if(o==null&&/[fvaw]/.test(h[1]))return '';
    return fill(pick(L,hash(id+h[0]+h[1])/4294967296),{o:h[1]==='Q'&&!o?'somebody younger':o&&o.name,p:h[1]==='R'?RNAME[h[2]]:p?POSTS[p]||p:''});}
  function history(id,o){
    var P=who(id);if(!P)return [];mem();o=o||{};var y=o.year!=null?o.year:curYear(),gone=WLEDGER.getDeath(P.id),end=Math.min(y,S.saved?.[P.id]!=null?P.born+85:P.dies,gone&&gone.year!=null?gone.year:9999),k=career(P),L=[],d=delta(P.id)||{};
    function add(yy,t){if(yy!=null&&yy<=end&&t)L.push({y:yy,t:t.charAt(0).toUpperCase()+t.slice(1)+'.'});}
    if(P.peer)(P.peer.promotions||[]).forEach(function(x){add(x.year,'made '+RNAME[x.rank].toLowerCase()+' at '+(x.year-P.born));});
    else if(!P.sensei){
      var last=9999;[['j','jonin'],['s','spjonin'],['c','chunin'],['g','genin']].forEach(function(x){var yy=k[x[0]];if(yy<last&&!(k.free&&x[0]!=='g')){last=yy;if(P.mate&&x[0]==='g')yy=Math.min(yy,P.from);if(!(ws()&&yy<0))add(yy,(x[0]==='g'?'became a genin':'made '+RNAME[x[1]].toLowerCase())+' at '+(yy-P.born));}});}
    if(typeof Growth!=='undefined')add(Growth?.read?.(id)?.chuninYear,'earned the rank of Chūnin');
    if(typeof Growth!=='undefined')add(Growth?.read?.(id)?.joninYear,'earned the rank of Jōnin');
    const an=window.Letters?Letters.service(id,y,k.an):k.an;
    if(an){add(an[0],TXT.A[0]);if(an[1]<end)add(an[1],TXT.B[0]);}
    if(k.nin&&!k.free&&nin(P,k.nin[0])&&k.nin[0]>0)add(k.nin[0],'left the village and became a missing-nin');
    if(P.canon){CPOST.forEach(function(c){if('char_'+c[4]===P.id&&!(d.h||[]).some(function(h){return h[1]==='p';}))add(c[2],'became '+POSTS[c[1]]);});(kageTerms(P.village)||[]).forEach(function(t){if((t[3]?t[3]===P.id:String(CHAR[P.id].role).indexOf(t[0])>=0)&&!(window.P4&&P4.wh.diverged(P.village)&&S.wh.vil[P.village].since<=t[1]))add(t[1],'became '+t[0]);});
      TIES.forEach(function(t){if(t[2]!=='ally'&&('char_'+t[0]===P.id||'char_'+t[1]===P.id)&&t[3]>=P.born+5){var q=who('char_'+(('char_'+t[0]===P.id)?t[1]:t[0]));if(q&&alive(q,t[3]))add(t[3],fill(TXT[t[2]==='rival'?'Tv':'Tf'][0],{o:q.name}));}});}
    (d.h||[]).forEach(function(h){add(h[0],say(P.id,h));});
    if(!P.canon&&P.ret<=end&&/^sim:/.test(P.id)&&!(d.h||[]).some(function(h){return h[1]==='r';}))add(P.ret,pick(TXT.r,dice(P.id,'rt')));
    if(!P.canon&&y>P.dies&&!P.last)L.push({y:P.dies,t:P.fell?'Fell on a mission.':'Died at home.'});
    L.sort(function(a,b){return a.y-b.y;});return o.last?L.slice(-o.last):L;}

  /* ---- one year ---- */
  function war(y){try{return typeof wWarAt==='function'&&!!wWarAt(y);}catch(e){return false;}}
  function people(y){
    var L=[],seen={};function add(P){if(P&&!seen[P.id]&&P.id!==S.canonId&&y-P.born>=12){seen[P.id]=1;L.push(P);}}
    D.chars.forEach(function(c){if(TL[c.id]&&(c.village===S.village||isNear(c.id))&&y>=TL[c.id][0]+12&&canonAlive(c.id,y)){var P=canonP(c);if(!nin(P,y)&&!career(P).free&&!agent(P))add(P);}});
    nearIds().forEach(function(i){if(CHAR[i]||/^anb:/.test(i))return;var P=who(i);if(P&&!agent(P)&&(alive(P,y)||P.dies===y-1))add(P);});return L;}
  function fire(ev,score,id,text,own){ev.push({s:score,id:id,t:text,own:own});}
  function knows(id){ // how much this person matters to the player
    var n=S.npc&&S.npc[id],t=S.team,s=0;if(t&&((t.sensei&&t.sensei.id===id)||(t.mates||[]).some(function(m){return m.id===id;})))s=4;else if(/^riv:/.test(id)||(S.rivals||[]).some(function(r){return r&&r.id===id&&!r.done;}))s=3;
    if(n&&n.mt)s=Math.max(s,2+Math.min(3,Math.floor(Math.abs(n.rel||0)/25)));if(S.partner&&S.partner.charId===id)s+=2;return s;}
  function postYear(v,y,ev,first){
    var m=S.sim.post[v]||(S.sim.post[v]={}),own=v===S.village;
    Object.keys(POSTS).forEach(function(post){
      var c=m[post],old=c&&c.i!=='me'?who(c.i):null,cp,next=null,why=null,L;
      if(mine(v,post)){if(!c||c.i!=='me')takeOver(post);return;}
      cp=canonPost(v,post,y);if(cp&&c&&c.pl)cp=null;                                       // the Kage's own choice stands above canon
      if(cp){if(!old||old.id!==cp.id){next=cp;why=old?(alive(old,y)?'canon':'died'):null;}else return;}
      else if(old){
        if(!alive(old,y))why='died';else if(seatId(v,y)===old.id)why='kage';else if(!fit(old,y)||away(old,y))why='gone';
        else if(old.canon&&CPOST.some(function(x){return x[0]===v&&x[1]!==post&&'char_'+x[4]===old.id&&y>=x[2]&&y<=x[3];}))why='canon';   // canon gives them another post now
        else if(/elder/.test(post)?y-old.born>84:retired(old,y)||y-old.born>62||(old.canon&&CPOST.some(function(x){return 'char_'+x[4]===old.id&&x[1]===post&&y>x[3];})))why='old';
        else if(OPEN[old.id.slice(5)]&&old.canon&&!(S.saved&&S.saved[old.id]!=null)&&(y<OPEN[old.id.slice(5)][1]||y>OPEN[old.id.slice(5)][2]))why='old';
        else if(!/elder/.test(post)&&y-c.f>=5&&dice(v,post,y,'chal')<0.16){L=contenders(v,post,y);if(L[0]&&merit(L[0],y,post)>merit(old,y,post)+3){next=L[0];why='merit';}}
        if(!why)return;}
      if(!next)next=(L||contenders(v,post,y))[0]||null;
      if(!next){delete m[post];return;}
      m[post]={i:next.id,f:first&&next.id!=='char_itachi_uchiha'?y-Math.floor(dice(v,post,'since')*6):y};
      if(first)return;
      note(next.id,y,'p',post);if(old&&why!=='died')note(old.id,y,why==='merit'?'Q':'q',why==='merit'?next.id+'+'+post:post);
      if(why==='merit'&&old){var kk=[old.id,next.id].sort().join('|');if(!(old.canon&&next.canon))S.sim.r[kk]=['rival',y];}
      if(own||knows(next.id))fire(ev,(own?/elder/.test(post)?4:7:1)+Math.max(knows(next.id),old?knows(old.id):0),next.id,(dice(v,post,y)<0.5?next.name+' is the new '+POSTS[post]+' of '+vname(v)+'.':'The council of '+vname(v)+' names '+next.name+' '+POSTS[post]+'.')+(old&&WHY[why]?' '+fill(WHY[why],{o:old.name}):''),own);
    });
    // a village whose Kage was taken out of history does not sit without a leader until canon sends the next one
    if(v!==S.village){var k=null;try{k=kageOf(v,y);}catch(e){}var a=m.kage&&who(m.kage.i);
      if(k||(window.P4&&P4.playerKage&&P4.playerKage(v)))delete m.kage;
      else if(KAGE_TERMS[v]&&(!a||!alive(a,y)||!/available|injured/.test(WLEDGER.actorStatus(a.id,S,y).state))){delete m.kage;var cd=candidates(v,'kage',{year:y,count:1})[0];
        if(cd){m.kage={i:cd.id,f:y};note(cd.id,y,'p','acting '+VILLAGES[v].kage);if(!first)fire(ev,6,cd.id,cd.name+' takes the chair of '+vname(v)+' as acting '+VILLAGES[v].kage+'. Somebody has to.',0);}}}}
  function feel(id,d,memory){try{if(id&&alive(who(id)))return WLEDGER.relate(id,d,memory);}catch(e){if(window.SL_DEBUG)throw e;}return null;}
  function personYear(P,y,all,ev){
    var id=P.id,kn=knows(id),u,w=war(y),c=!!P.canon,name=P.name,r0=rankOf(P,y-1),r1=rankOf(P,y),p,m=S.sim,cl;
    if(!c&&(!alive(P,y)||P.last===y)){ // only people without a canon life can fall here
      if(P.last===y&&alive(P,y))WLEDGER.recordDeath(id,{name:name,year:y,cause:P.fell?'Fell on a mission':'Old age',source:'npcsim',killer:P.fell?'mission':'natural',village:P.village,age:y-P.born,silent:true});
      else if(P.dies!==y-1||WLEDGER.isDead(id))return;
      fire(ev,7+kn,id,name+' '+(P.fell?TXT.d[0]:TXT.D[0])+' ('+((P.last===y?y:P.dies)-P.born)+').',1);return;}
    if(IDX[r1]>IDX[r0]&&!P.peer&&kn&&IDX[r1]>=3)fire(ev,{chunin:3,spjonin:4,jonin:5}[r1]+kn,id,name+' makes '+RNAME[r1].toLowerCase()+' at '+(y-P.born)+'.',1);
    if(!c&&P.ret===y&&IDX[r1]>=2){note(id,y,'r');fire(ev,3+kn,id,name+' '+say(id,[y,'r'])+'.',1);return;}
    if(retired(P,y)||IDX[r1]<2)return;
    if(!c){var st=WLEDGER.actorStatus(id,S,y);if(st.state==='available'&&(m.p[id]&&(m.p[id].h||[]).some(function(h){return h[1]==='z'&&h[0]>=y-2;}))&&!(m.p[id].h||[]).some(function(h){return h[1]==='Z'&&h[0]>=y-2;})){note(id,y,'Z');fire(ev,5+kn,id,name+' '+say(id,[y,'Z'])+'.',1);return;}
      if(!st.available)return;}
    else if(!WLEDGER.actorStatus(id,S,y).available)return;
    u=dice(id,y,'ev');
    var pi=c?(KEY[y]||KEY[y+1]||postOf(P,y)==='kage'||P.dies<=y+1||(S.crisis&&S.crisis.active)?0:0.008):(w?0.07:0.04),pt=c?0.05:0.08,pm=0.05,px=c?0.012:0.02,pz=c||P.mate||postOf(P,y)?0:0.006;
    if(u<pi){if(WLEDGER.setStatus(id,'injured',{until:y,why:'Recovering from injuries'})){note(id,y,'i');fire(ev,3+kn,id,name+' '+say(id,[y,'i'])+'.',1);}}
    else if((u-=pi)<pt){p=note(id,y,'t');p.dl=Math.min(c?6:9,(p.dl||0)+1+(u<pt*0.3?1:0));fire(ev,1+kn,id,name+' '+say(id,[y,'t'])+'.',1);}
    else if((u-=pt)<pm&&y-P.born>=14){p=note(id,y,'m');p.mr=Math.min(8,(p.mr||0)+1);fire(ev,3+kn,id,name+' '+say(id,[y,'m'])+'.',1);}
    else if((u-=pm)<px&&u>=0&&y-P.born>=14){p=note(id,y,'x');p.mr=Math.max(-4,(p.mr||0)-1);fire(ev,3+kn,id,name+' '+say(id,[y,'x'])+'.',1);}
    else if((u-=px)<pz&&u>=0){if(WLEDGER.setStatus(id,'missing',{until:y,why:'Missing after a patrol'})){note(id,y,'z');fire(ev,5+kn,id,name+' '+say(id,[y,'z'])+'.',1);}}
    // friendships, rivalries, alliances: never invented between two canon people
    if(dice(id,y,'bond')<(c?0.03:0.09)&&postOf(P,y)!=='kage'){
      var L=all.filter(function(q){return q.id!==id&&q.village===P.village&&!(c&&q.canon)&&Math.abs(q.born-P.born)<=9&&postOf(q,y)!=='kage'&&alive(q,y)&&!retired(q,y);});if(!L.length)return;
      var q=pick(L,dice(id,y,'who')),key=[id,q.id].sort().join('|'),old=m.r[key],kd=dice(id,y,'kind'),kind=old?(old[0]==='rival'&&kd<0.6?'friend':old[0]):kd<0.48?'friend':kd<0.78?'rival':(IDX[r1]>=4?'ally':'friend');
      if(old&&old[0]===kind)return;m.r[key]=[kind,y];cl=old?'w':kind==='friend'?'f':kind==='rival'?'v':'a';note(id,y,cl,q.id);note(q.id,y,cl,id);fire(ev,3+Math.max(kn,knows(q.id)),id,name+' '+say(id,[y,cl,q.id])+'.',1);}}
  function prune(y){
    var m=S.sim,near={},k=Object.keys(m.p);nearIds().forEach(function(i){near[i]=1;});FIVE.concat(S.village).forEach(function(v){var c=m.post[v]||{};Object.keys(c).forEach(function(x){near[c[x].i]=1;});});
    function last(i){var h=m.p[i].h;return h&&h.length?h[h.length-1][0]:0;}
    k.forEach(function(i){if(near[i])return;var P=who(i);if(!P||(!P.canon&&last(i)<y-12)||(!alive(P,y)&&last(i)<y-8))delete m.p[i];});
    k=Object.keys(m.p);if(k.length>MAXP)k.filter(function(i){return !near[i];}).sort(function(a,b){return last(a)-last(b);}).slice(0,k.length-MAXP).forEach(function(i){delete m.p[i];});
    k=Object.keys(m.r);k.forEach(function(x){var a=x.split('|');if(!a.every(function(i){var P=who(i);return P&&alive(P,y);}))delete m.r[x];});
    k=Object.keys(m.r);if(k.length>MAXR)k.sort(function(a,b){return m.r[a][1]-m.r[b][1];}).slice(0,k.length-MAXR).forEach(function(x){delete m.r[x];});
    var f=S.ledger&&S.ledger.folk;if(f){k=Object.keys(f);k.forEach(function(i){var P=who(i);if(!P||(!alive(P,y)&&P.dies<y-10))delete f[i];});}}
  function tell(ev,y){ // at most three lines a year, and only when they mean something to this player
    var seen={},said=S.log.filter(function(e){return e.a===S.age;}).map(function(e){return e.t;}),L=ev.filter(function(e){return e.s>=6;}).sort(function(a,b){return b.s-a.s||(a.id<b.id?-1:1);}).filter(function(e){if(seen[e.id])return false;seen[e.id]=1;var nm=(who(e.id)||{}).name;return !said.some(function(t){return nm&&t.indexOf(nm)>=0&&/j[ōo]nin|ch[ūu]nin|ANBU|Commander|killed|died/i.test(t);});});
    L=L.filter(function(e,i){return i<(S.age<6?1:2)||(i===2&&e.s>=8);});L.forEach(function(e){log('🗞️ '+e.t,'info');});return L;}
  function year(o){
    if(!S||!S.alive||(window.CRISIS&&CRISIS.active&&CRISIS.active()))return null;o=o||{};
    var m=mem(),y=curYear(),ev=[],yy,from;if(m.y!=null&&m.y>y){m.y=null;m.post={};}if(m.y!=null&&m.y>=y)return null;
    if(ws()||y<1){m.y=y;return null;}
    from=m.y==null?y:Math.max(m.y+1,y-60);
    for(yy=from;yy<=y;yy++){
      var first=m.y==null;ev=[];FIVE.concat(FIVE.indexOf(S.village)<0&&VILLAGES[S.village]&&S.village!=='village_none'?[S.village]:[]).forEach(function(v){postYear(v,yy,ev,first||!m.post[v]);});
      var all=people(yy);all.forEach(function(P){personYear(P,yy,all,ev);});m.y=yy;}
    prune(y);return {year:y,events:ev.length,news:o.quiet?[]:tell(ev,y)};}

  /* ---- what you do to them ---- */
  function promote(id,rank){
    var P=who(id);if(!P||IDX[rank]==null||rank==='kage'||!alive(P)||IDX[rankOf(P,curYear())]>=IDX[rank])return false;
    note(P.id,curYear(),'R',rank).rk=[rank,curYear()];feel(P.id,{respect:6,loyalty:8,trust:4},'You promoted them to '+RNAME[rank].toLowerCase()+'.');return true;}
  function appoint(v,post,id){
    var P=who(id),m=mem(),c,old,y=curYear();if(!P||!POSTS[post]||!fit(P,y)||mine(v,post)||!eligible(P,post,y))return false;m.post[v]=m.post[v]||{};c=m.post[v][post];if(c&&c.i===P.id)return false;
    old=c&&c.i!=='me'?who(c.i):null;var was=postOf(P,y);if(was&&POSTS[was])delete m.post[v][was];
    m.post[v][post]={i:P.id,f:y,pl:1};note(P.id,y,'p',post);feel(P.id,{respect:5,loyalty:12,trust:8},'You named them '+POSTS[post]+'.');
    if(old){note(old.id,y,'Q',P.id+'+'+post);feel(old.id,{resentment:16,trust:-10},'You gave the post of '+POSTS[post]+' to '+P.name+'.');if(!(old.canon&&P.canon))m.r[[old.id,P.id].sort().join('|')]=['rival',y];}
    return true;}

  function setLevel(id,lv){ // after years in a unit with its own record: keep what was learned there
    var P=who(id),d;if(!P||agent(P))return;var y=curYear(),m=mem(),cur=lvOf(P,y,null);d=m.p[P.id]||(m.p[P.id]={});d.dl=clamp((d.dl||0)+Math.round(lv)-cur,P.canon?0:-4,9);if(!d.dl)delete d.dl;}
  function takeOver(post){ // you take the chair of whoever sat there
    var m=mem(),y=curYear(),v=S.village,c,old;if(!POSTS[post])return;m.post[v]=m.post[v]||{};c=m.post[v][post];old=c&&c.i!=='me'?who(c.i):null;
    if(old&&alive(old,y)){note(old.id,y,'q',post);feel(old.id,{respect:5},'They handed you the post of '+POSTS[post]+'.');}m.post[v][post]={i:'me',f:y};}
  function acting(v){var c=cell(v,'kage'),P=c&&who(c.i);return P&&alive(P)?{id:P.id,name:P.name,since:c.f}:null;}

  /* ---- on the card ---- */
  var FACE={trust:['Trust','good'],respect:['Respect','good'],loyalty:['Loyalty','good'],fear:['Fear','bad'],rivalry:['Rivalry','gold'],resentment:['Resentment','bad']};
  function standing(id){var r=WLEDGER.relation(id);return Object.keys(FACE).filter(function(k){return Math.round(r[k])>0;}).map(function(k){return {k:k,n:FACE[k][0],c:FACE[k][1],v:Math.round(r[k])};});}
  function line(id){var g=get(id);if(!g)return '';return g.rankName+(g.title&&g.title!==g.rankName?' · '+g.title.charAt(0).toUpperCase()+g.title.slice(1)+(g.post&&g.post!=='kage'?' of '+vname(g.village):''):'');}
  function cardHTML(id,o){
    var g=get(id);if(!g)return '';o=o||{};var st=standing(id),H=history(id,{last:o.last||4}),T=g.alive?ties(id).slice(0,4):[],M=WLEDGER.memories(id).slice(-3).reverse(),a=can(id),h='<div class="ns-box">';
    if(o.head!==false)h+='<div class="ns-top"><b>'+esc(line(id))+'</b>'+(g.alive&&!a.ok&&/captive|missing|injured/.test(a.st||'')?' <span class="ns-f bad">'+esc(a.why)+'</span>':'')+'</div>';
    if(window.Growth)h+=Growth.details(id);
    if(st.length)h+='<div class="ns-h">How they stand with you</div><div class="ns-row">'+st.map(function(x){return '<span class="ns-f '+x.c+'">'+x.n+' '+x.v+'</span>';}).join('')+'</div>';
    if(M.length)h+='<div class="ns-h">What they remember</div><ul class="ns-l">'+M.map(function(x){return '<li><i>'+esc(x.y)+'</i><span>'+esc(x.t)+'</span></li>';}).join('')+'</ul>';
    if(H.length)h+='<div class="ns-h">What they did</div><ul class="ns-l">'+H.reverse().map(function(x){return '<li><i>'+esc(x.y)+'</i><span>'+esc(x.t)+'</span></li>';}).join('')+'</ul>';
    if(T.length)h+='<div class="ns-h">People</div><div class="ns-row">'+T.map(function(t){return '<span class="ns-f'+(t.kind==='rival'?' gold':'')+'">'+KINDS[t.kind]+': '+esc(t.name)+'</span>';}).join('')+'</div>';
    return h+'</div>';}

  /* ---- hooks ---- */
  function install(){
    if(install.on)return;install.on=1;
    var py=politicsYear;politicsYear=function(){try{year();}catch(e){if(window.SL_DEBUG)throw e;}return py.apply(this,arguments);};window.politicsYear=politicsYear;   // before the council meets, so it knows who is there
    var au=ageUp;ageUp=function(){var a=S&&S.age,r=au.apply(this,arguments);if(S&&S.alive&&S.age!==a){try{year();}catch(e){if(window.SL_DEBUG)throw e;}}return r;};
    var ca=continueAs;continueAs=function(){var o=S,keep=o&&o.sim?JSON.parse(JSON.stringify(o.sim)):null,r=ca.apply(this,arguments);if(r!==false&&S&&S!==o&&keep){S.sim=keep;try{save();}catch(e){}}return r;};try{famAPI.continueAs=continueAs;}catch(e){}}

  return {get:get,list:list,year:year,history:history,who:who,can:can,ties:ties,candidates:candidates,pool:pool,holder:holder,post:holder,postName:postName,promote:promote,appoint:appoint,takeOver:takeOver,setLevel:setLevel,acting:acting,standing:standing,line:line,cardHTML:cardHTML,near:nearIds,trainRoster:trainRoster,
    rank:function(id,y){var P=who(id);return P?rankOf(P,y==null?curYear():y):null;},rankName:function(r){return RNAME[r]||'';},alive:function(id,y){var P=who(id);return !!P&&alive(P,y);},note:function(id,code,arg){if(who(id)&&TXT[code])note(who(id).id,curYear(),code,arg);},ensure:mem,install:install,POSTS:POSTS,CAREER:CAREER,CPOST:CPOST};
})();
window.NPCSIM=NPCSIM;if(window.ShinobiLife)window.ShinobiLife.npcsim=NPCSIM;
NPCSIM.install();
