/* ---------- history.js (v0.5.27): the game remembers what happened ----------
   Tiku: "make it so the game remembers what happened so mistakes like this don't happen anymore".
   One record of the world (S.hx) plus one set of checks that every canon/story/era/news event goes through:
   - Kage seats: if you are (or were) the Kage of a village, or its history changed (whDiv), canon lines like
     "Tsunade is the new Hokage" or "Minato is named the Fourth Hokage" no longer fire for that village.
   - The dead stay dead: news and story pop-ups that name a canon character who is dead in THIS world are skipped.
   - Rank and age: child/Genin events don't reach adults or the Kage; "you are sent to the front" chapters don't reach the Kage.
   - Clans belong to villages: a clan from another village can't block your promotion.
   - Enemies come from the enemy village, with varied family names; no Uzumaki enemies while Uzushio stands
     if you are Uzumaki or your village is Uzushio's ally.
   - Swordsman of the Mist is a Kiri title; others who take a sword just carry it.
   - Kage money (war spoils, tribute, annex taxes, plunder, claiming land, pacts) goes through the village treasury.
   State: S.hx={v:1,kage:{village:firstYear},titles:[...],dead:{charId:year}} (lazy; old saves fine). */
function hxS(){if(!S)return null;var h=S.hx;if(!h||typeof h!=='object'||Array.isArray(h))h=S.hx={};h.v=1;
  if(!h.kage||typeof h.kage!=='object')h.kage={};if(!h.dead||typeof h.dead!=='object')h.dead={};return h;}
function hxNote(){if(!S||!S.alive)return;var h=hxS(),y=curYear();try{Object.keys(S.npc||{}).forEach(function(id){var n=S.npc[id];if(n&&!n.mt&&canonAlive(id,y)&&isMet(id))n.mt={how:'your village',y:y};});}catch(e){}if(S.rank==='kage'&&S.village&&h.kage[S.village]==null)h.kage[S.village]=y;
  try{if(S.killed)Object.keys(S.killed).forEach(function(id){if(h.dead[id]==null)h.dead[id]=S.killed[id]||y;});}catch(e){}}
/* has this village's Kage line left canon? (you hold or held the seat, or the saved history diverged) */
function hxDiv(v){if(!S||!v)return false;if(S.rank==='kage'&&S.village===v)return true;var h=hxS();if(h&&h.kage[v]!=null)return true;try{return !!whDiv(v);}catch(e){return false;}}
var HX_KT={};(function(){Object.keys(VILLAGES).forEach(function(v){var k=VILLAGES[v]&&VILLAGES[v].kage;if(k)HX_KT[k]=v;});})();
var HX_KRX=/\b(?:(First|Second|Third|Fourth|Fifth|Sixth|Seventh) (Hokage|Kazekage|Mizukage|Raikage|Tsuchikage)|new (Hokage|Kazekage|Mizukage|Raikage|Tsuchikage)|becomes (?:the )?(Hokage|Kazekage|Mizukage|Raikage|Tsuchikage)|named (?:the )?(?:\w+ )?(Hokage|Kazekage|Mizukage|Raikage|Tsuchikage))/g;
function hxKageOK(txt){txt=String(txt||'');var m,ok=true;HX_KRX.lastIndex=0;
  while((m=HX_KRX.exec(txt))){var t=m[2]||m[3]||m[4]||m[5],v=HX_KT[t];if(v&&hxDiv(v)){ok=false;break;}}return ok;}
/* canon names that appear in a text, and whether they are alive in this world this year */
var HX_NAMES=null;function hxNames(){if(HX_NAMES)return HX_NAMES;HX_NAMES=[];var seen={};
  D.chars.forEach(function(c){var n=String(c.name||'');if(n.length<7||n.indexOf(' ')<0||seen[n]||/\(/.test(n))return;seen[n]=1;HX_NAMES.push([n,c.id]);});return HX_NAMES;}
var HX_DEADOK=/reanimat|Edo Tensei|grave|memorial|funeral|\bdies\b|\bdied\b|death|\bdead\b|killed|ghost|tomb|ashes|mourn|spirit|in memory|legend of/i;
function hxDeadIn(txt,y){txt=String(txt||'');if(HX_DEADOK.test(txt))return null;y=y==null?curYear():y;var L=hxNames();for(var i=0;i<L.length;i++){if(txt.indexOf(L[i][0])<0)continue;var id=L[i][1];
    if(!canonAlive(id,y)&&!canonAlive(id,y-1))return L[i][0];var h=hxS();if(h&&h.dead[id]!=null&&h.dead[id]<y)return L[i][0];}return null;}
/* while you are the Kage, canon text that talks about "the Hokage" as someone else does not fit your world */
function hxMeKageOK(all){if(!S||S.rank!=='kage')return true;var K=(VILLAGES[S.village]||{}).kage;if(!K)return true;return !new RegExp('\\b[Tt]he '+K+'\\b|\\b'+K+' Hiruzen|Third '+K+'|Fourth '+K+'|Fifth '+K).test(all);}
function hxTextOK(title,txt,ch){var all=String(title||'')+' '+String(txt||'');try{(ch||[]).forEach(function(c){if(c&&c.text)all+=' '+c.text;});}catch(e){}return hxKageOK(all)&&hxMeKageOK(all)&&!hxDeadIn(all);}
/* ----- news and story pop-ups check the record ----- */
if(typeof erNewsYear==='function'){var _hxNews=erNewsYear;erNewsYear=function(y){var n=_hxNews.apply(this,arguments);if(n&&!hxTextOK('',n))return null;return n;};}
if(typeof stModal==='function'){var _hxStM=stModal;stModal=function(title,text,ch){if(S&&!hxTextOK(title,text,ch)){if(window.SL_DEBUG)console.log('history: skipped '+title);return;}return _hxStM.apply(this,arguments);};}
/* era chapters: rank caps (no Genin/front chapters for the Kage) */
var HX_ER_MAX={f_ww1:5,w2_front:5,w3_front:5,w3_sakumo:5,w2_sannin:3,p_root:5,p_oro_lab:5,n_alliance:5,f_academy:1};
if(typeof erOK==='function'){var _hxErOK=erOK;erOK=function(c,y){if(!_hxErOK.apply(this,arguments))return false;var mx=HX_ER_MAX[c.id];if(mx!=null&&erRank()>mx)return false;return hxTextOK(c.t,c.x);};}
/* story events: village events with child/Genin themes get an age and rank cap; the Jōnin sensei event is for Jōnin, not the Kage */
var HX_ST_MAX={k_rock:[17,3],k_forest:[40,5],k_fire:[13,1],s_puppet:[20,2],s_water:[99,5],m_grad:[15,1],i_stone:[15,2],i_onoki:[25,3],u_storm:[99,99],a_orphans:[99,99],
  u_blood:[99,5],u_iron:[99,5],m_hunter:[99,5],o_curse:[30,5],o_four:[30,3],o_kabuto:[40,5],o_vessel:[99,5],t_gate:[99,5],sensei:[55,5],s_gaara:[20,5],root:[99,5],akatsuki:[99,5],orochimaru:[99,5]};
(function(){if(typeof ST_EV==='undefined')return;ST_EV.forEach(function(e){var cap=HX_ST_MAX[e.id];if(!cap)return;var p=e.pre;e.pre=function(){return S.age<=cap[0]&&(RANK_IDX[S.rank]||0)<=cap[1]&&p.apply(this,arguments);};});})();
/* one bloodline purge story per life: the story event and the era chapter are the same purge; an ended purge (council) stops both */
(function(){if(typeof ST_EV==='undefined')return;ST_EV.forEach(function(e){if(e.id!=='kiri_purge')return;var p0=e.pre;e.pre=function(){try{if(erS().done.m_yagura!=null)return false;}catch(x){}return p0.apply(this,arguments);};});})();
if(typeof erOK==='function'){var _hxErOK2=erOK;erOK=function(c,y){if(c&&c.id==='m_yagura'){try{if(stS().done.kiri_purge!=null)return false;if(S.cv&&S.cv.cp&&S.cv.cp.mist==='end')return false;}catch(x){}}return _hxErOK2.apply(this,arguments);};}
/* story and era fights fit the scene: a generic foe far above your rank is capped near your level (a Genin meets a dangerous
   Zabuza at about level +12, not level 46); canon characters keep their own strength */
var HX_RT={child:'D',student:'D',genin:'C',chunin:'B',spjonin:'A',jonin:'A',anbu:'A',kage:'S'};
if(typeof stEnemy==='function'){var _hxSE2=stEnemy;stEnemy=function(name,cid,tier,lvAdj){var e=_hxSE2.apply(this,arguments);try{if(!cid&&e&&S&&S.age<13){var me='DCBAS'.indexOf(HX_RT[S.rank]||'C'),it='DCBAS'.indexOf(tier||e.tier||'A'),d=it-me;
    var cap=S.level+(d>0?Math.min(10,Math.max(4,d*4)):2)+(lvAdj||0);if(e.lv>cap)e.lv=Math.max(1,cap);}}catch(x){}return e;};}
/* ----- clans belong to villages ----- */
function hxClanIn(cl,v){var c=(D.clans||[]).filter(function(x){return x.id===cl;})[0];return !!c&&(c.villages||[]).some(function(x){return x.id===v;});}
(function(){if(typeof SPY_COND==='undefined')return;SPY_COND.forEach(function(e){if(e.id!=='clanblock')return;var ok=e.ok;e.ok=function(y){var a=S.story&&S.story.angry;if(a)Object.keys(a).forEach(function(c){if(!hxClanIn(c,S.village)&&!(S.partner&&S.partner.alive&&S.partner.clan===c))delete a[c];});
  if(S.rank==='kage'&&!(S.partner&&S.partner.alive&&a&&a[S.partner.clan]!=null))return false;return ok.apply(this,arguments);};});})();
/* ----- enemies: the enemy village's own people, varied names, the Uzumaki rule ----- */
var HX_SUR={village_konoha:['Shiranui','Mitarashi','Umino','Gekkō','Namiashi','Morino','Tenma','Kagari','Hagane','Kamizuki'],
  village_suna:['Kazama','Sunagawa','Tsuchiya','Ishikawa','Midori','Arai','Kawabe','Hoheto','Sakuya','Kazeno'],
  village_kiri:['Momochi','Hōzuki','Hoshigaki','Kurosuki','Terumī','Yuki','Kamikaze','Mizuno','Kirino','Shiokaze'],
  village_kumo:['Yotsuki','Kumoi','Raiden','Ikazuchi','Kaminari','Shiraki','Takane','Inazuma','Arashiro','Kumode'],
  village_iwa:['Kamizuru','Ishida','Iwabe','Iwasaki','Tsuchida','Ōkawa','Kakō','Iwamura','Ganseki','Tsuchiyama'],
  village_ame:['Ameyuri','Kawaguchi','Shigure','Amano','Kirisame','Murasame','Kumori','Mizutani','Hanzaki','Amagasa'],
  village_kusa:['Kusanagi','Midorikawa','Hanabusa','Kusaka','Hayashi','Nogusa'],village_taki:['Takimura','Mizuo','Kōzu','Sawada','Ōtaki','Fuchi'],
  village_oto:['Otomura','Kinuta','Shizuka','Narukami','Hibiki','Kotodama'],village_uzushio:['Uzumaki','Uzuki','Shiose','Kaigan','Uzuhara','Namito'],
  village_yuki_country:['Yukimura','Fubuki','Shimo','Kōri','Yukishiro','Hyōga']};
function hxUzuFoeOK(){try{if(typeof uzFallen==='function'&&uzFallen())return true;}catch(e){return true;}
  if(S&&S.clan==='clan_uzumaki')return false;if(S&&S.village==='village_uzushio')return false;try{if(typeof wtAllied==='function'&&wtAllied('village_uzushio'))return false;}catch(e){}return true;}
if(typeof wtSurname==='function'){wtSurname=function(v){var L=(HX_SUR[v]||[]).filter(function(s){return hxUzuFoeOK()||!/uzumaki/i.test(s);});
  var cl=D.clans.filter(function(c){return c.id!=='clanless'&&c.villages&&c.villages[0]&&c.villages[0].id===v&&c.id!=='clan_uzumaki';}).map(function(c){return cname(c.id).replace(/ clan$/,'');});
  if(v==='village_uzushio'||(v!=='village_konoha'&&hxUzuFoeOK()&&R()<0.1&&(v==='village_ame'||v==='village_kusa')))cl.push('Uzumaki');
  if(!hxUzuFoeOK())cl=cl.filter(function(s){return !/uzumaki/i.test(s);});
  var pool=R()<0.2&&cl.length?cl:L.length?L:cl;return pool.length?pickA(pool):'';};}
if(typeof wtUzuOK==='function'){wtUzuOK=hxUzuFoeOK;}
/* ----- Swordsman of the Mist is a Kiri title ----- */
if(typeof rankTitle==='function'&&typeof SW_LIST!=='undefined'){var _hxRT=rankTitle;rankTitle=function(){var t=_hxRT.apply(this,arguments);if(S&&S.sw&&S.sw.have&&S.village!=='village_kiri'&&/ · Swordsman of the Mist$/.test(t)){
    var sw=SW_LIST[S.sw.have];t=t.replace(/ · Swordsman of the Mist$/,'')+(sw?' · '+sw.n.replace(/^The /,'')+' bearer':'');}return t;};}
/* ----- S-rank storylines: not against allies, and not against the five villages during the alliance after the Fourth War ----- */
if(typeof srkIsEnemy==='function'){var _hxSE=srkIsEnemy;srkIsEnemy=function(c){if(!_hxSE.apply(this,arguments))return false;if(!c||c.village===S.village||c.village==='village_none')return true;
  try{var w=S.world;if(w&&w.ally&&w.ally[c.village])return false;if(typeof wtAllied==='function'&&wtAllied(c.village))return false;}catch(e){}
  var five=['village_konoha','village_suna','village_kiri','village_kumo','village_iwa'];if(curYear()>=79&&five.indexOf(c.village)>=0&&five.indexOf(S.village)>=0&&!(typeof wdAtWar==='function'&&wdAtWar(c.village))){var k=null;try{k=kageOf(c.village,curYear());}catch(e){}if(k&&k.c&&k.c.id===c.id)return false;}
  if(c.clan==='clan_uzumaki'&&!hxUzuFoeOK())return false;return true;};}
/* canon roles name titles people only get later (e.g. "Fifth Mizukage" while they are 17): describe them as they are this year */
function hxRole(c,y){var r=String((c&&(c.bio||c.role))||'');y=y==null?curYear():y;var m=r.match(/(First|Second|Third|Fourth|Fifth|Sixth|Seventh) (Hokage|Kazekage|Mizukage|Raikage|Tsuchikage)( of \w+)?/);if(!m)return r;
  if(c&&c.id&&window.VLEAD&&VLEAD.isDisplacedCanonKage(c.id,c.village,y))return r.replace(m[0],'senior shinobi'+(m[3]||''));
  var k=null;try{k=kageOf(c.village,y);}catch(e){}if(k&&k.c&&k.c.id===c.id)return k.title?r.replace(m[0],k.title+(m[3]||'')):r;var T=kageTerms(c.village)||[],past=T.some(function(t){return t[0]===m[1]+' '+m[2]&&y>t[2];});
  return r.replace(m[0],past?'former '+m[0]:'shinobi'+(m[3]||''));}
if(typeof srkVars==='function'){var _hxSV=srkVars;srkVars=function(c){var V=_hxSV.apply(this,arguments);try{V.bio=hxRole(c);}catch(e){}return V;};}
/* arranged matches come from your own village's clans */
if(typeof genCandidate==='function'){var _hxGC=genCandidate;genCandidate=function(){var p=null;for(var i=0;i<12;i++){p=_hxGC.apply(this,arguments);if(!p||!p.clan||p.clan==='clanless'||!S||hxClanIn(p.clan,S.village))return p;}if(p&&S){p.clan=S.clan!=='clanless'&&R()<0.3?S.clan:'clanless';}return p;};}
/* ----- powerhouses: alive in this world, in the village this year, not away ----- */
var HX_AWAY={char_tsunade_senju:[52,75],char_jiraiya:[63,74],char_naruto_uzumaki:[76,77],char_orochimaru:[63,999],char_itachi_uchiha:[70,999],char_sasuke_uchiha:[76,79],char_kabuto_yakushi:[75,999]};
function hxAway(id,y){var a=HX_AWAY[id];y=y==null?curYear():y;
  if(id==='char_tsunade_senju'&&S?.ledger?.flags?.['world.tsunade_stays'])return false;
  if((id==='char_itachi_uchiha'||id==='char_sasuke_uchiha')&&S&&S.arc&&S.arc.prev&&S.arc.prev[70])return false; // no massacre: neither brother has a reason to leave
  return !!a&&y>=a[0]&&y<=a[1];}
// The world map's field roster also checks historical availability.
/* ----- the map: no war lines to beaten or conquered fronts; the Villages tab knows about the World War ----- */
if(typeof wdStatus==='function'){var _hxSt=wdStatus;wdStatus=function(v){var r=_hxSt.apply(this,arguments);if(r[0]!=='At war'){try{var cw=wtCanon();if(cw){var m=wmEnsure(cw);if(m&&m.s&&m.s[v]!=null&&!(m.fd&&m.fd[v]))return ['At war ('+(cw.n||'World War')+')','no'];}}catch(e){}}return r;};}
if(typeof wdMapSVG==='function'){var _hxSVG=wdMapSVG;wdMapSVG=function(){var w=wdEnsure(),keep=[];try{w.wars.forEach(function(x){Object.keys(x.fronts).forEach(function(v){var f=x.fronts[v];if(!f.done&&typeof wtIsConq==='function'&&wtIsConq(v)){keep.push(f);f.done='conquered';}});});}catch(e){}
  var h;try{h=_hxSVG.apply(this,arguments);}finally{keep.forEach(function(f){if(f.done==='conquered')f.done='conquered';});}return h;};}
if(typeof wdCanonWar==='function'){var _hxCW=wdCanonWar;wdCanonWar=function(){var x=_hxCW.apply(this,arguments);if(!x)return x;try{var cw=wtCanon(),m=cw?wmEnsure(cw):null;
  x.foes=x.foes.filter(function(v){if(typeof wtIsConq==='function'&&wtIsConq(v))return false;if(m&&m.fd&&m.fd[v])return false;if(m&&m.s&&m.s[v]==null)return false;return true;});}catch(e){}return x;};}
/* a canon front that is decided (won or lost) is over: no more hunts there */
if(typeof wtKeysHTML==='function'){var _hxKH=wtKeysHTML;wtKeysHTML=function(war){try{if(war&&war.kind==='c'){var t=wtS(),m=wmEnsure(war.w);if(m&&m.fd)Object.keys(m.fd).forEach(function(v){var k=war.k+'#'+v;if(!t.won[k])t.won[k]=m.fd[v];});}}catch(e){}return _hxKH.apply(this,arguments);};}
/* ----- Kage money goes through the village treasury ----- */
function hxK(fn){return function(){var a=arguments,me=this;if(S&&S.rank==='kage'&&typeof cvTS==='function'&&S.cv)return cvTS(fn,me,a);return fn.apply(me,a);};}
if(typeof wtSpoils==='function')wtSpoils=hxK(wtSpoils);
if(typeof wtConqFate==='function'){wtConqFate=hxK(wtConqFate);try{WT.conqFate=wtConqFate;}catch(e){}}
if(typeof wtConqYear==='function'){wtConqYear=hxK(wtConqYear);try{WT.conqYear=wtConqYear;}catch(e){}}
if(typeof wtClaim==='function')wtClaim=hxK(wtClaim);
if(typeof wtHTML==='function')wtHTML=hxK(wtHTML);
if(typeof wpModal==='function')wpModal=(function(f){return function(){var a=arguments;var r;var _q=queueModal;try{queueModal=function(m){if(m&&m.choices&&S&&S.rank==='kage')m.choices.forEach(function(c){if(c&&c.fn){var g=c.fn;c.fn=hxK(g);}});return _q.apply(this,arguments);};r=f.apply(this,a);}finally{queueModal=_q;}return r;};})(wpModal);
/* ----- the record is kept every year ----- */
var _hxAge=ageUp;ageUp=function(){try{hxNote();}catch(e){}var r=_hxAge.apply(this,arguments);try{hxNote();}catch(e){}return r;};
window.ShinobiLife=window.ShinobiLife||{};window.ShinobiLife.hx={ensure:hxS,div:hxDiv,kageOK:hxKageOK,deadIn:hxDeadIn,textOK:hxTextOK,clanIn:hxClanIn,uzuFoeOK:hxUzuFoeOK,away:hxAway,surname:function(v){return wtSurname(v);}};
/* lore: Kurotsuchi only becomes Tsuchikage in the Boruto era, which is not canon here */
(function(){(D.chars||[]).forEach(function(c){if(c.id==='char_kurotsuchi'&&/Fourth Tsuchikage/.test(c.role||''))c.role='Iwa kunoichi, Ōnoki’s granddaughter (Lava Release)';});})();
/* ----- v0.5.38 (Tiku): the game remembers every kill. Anyone you killed (canon or not, rivals included) never comes back:
   no rematches, no "returns", no rival meetings, no pop-ups that bring them back. S.hx.kn {base name: year}. ----- */
function hxBase(n){return String(n||'').replace(/^[^A-Za-zÀ-ž]+/,'').replace(/\s*\((?:your rival|[^)]*)\)\s*$/,'').replace(/\s+(?:again|returns)$/,'').trim();}
function hxKilledName(n){var h=hxS(),b=hxBase(n);return !!(h&&h.kn&&b&&h.kn[b]!=null);}
var HX_ROLE=/\b(genin|ch[uū]nin|j[oō]nin|anbu|ninja|shinobi|nin|rival|captain|guards?|hunters?|raiders?|agents?|squad|bandit|mercenary|assassin|criminal|veteran|renegade|commander|soldiers?|samurai|pirates?|thug|subject|fighter|four|corps|patrol|scouts?|spy|envoy|traitor|defector|informant|beast|centipede|rogue|cult|test|enforcer|apprentice|runt|handler|tough|clone|puppet|bodyguard|vanguard|battle|army|reanimated|of|from)\b/i;
function hxPerson(b){var w=b.split(/\s+/);return w.length>=2&&/^[A-ZÀ-Ž]/.test(w[0])&&/^[A-ZÀ-Ž]/.test(w[1])&&!HX_ROLE.test(b);}
function hxForget(n,y){var h=hxS(),b=hxBase(n);if(!b)return;if(!h.kn||typeof h.kn!=='object')h.kn={};if(hxPerson(b))h.kn[b]=y;
  try{(S.ks&&S.ks.sp||[]).forEach(function(s){if(hxBase(s.n)===b){s.dead=1;s.ret=s.ret||y;s.sv=1;}});}catch(e){}
  try{var r=S.arc&&S.arc.f&&S.arc.f.rival;if(r&&hxBase(r.n)===b){r.dead=y;r.end=1;}}catch(e){}
  try{(S.rivals||[]).forEach(function(r){if(hxBase(r.name)===b&&!r.done)r.done='killed';});}catch(e){}
  try{if(S.sw&&S.sw.own)Object.keys(S.sw.own).forEach(function(k){var o=S.sw.own[k];if(o&&hxBase(o.n)===b)delete S.sw.own[k];});}catch(e){}}
if(typeof ksKill==='function'){var _hxKK=ksKill;ksKill=function(c,o){var r=_hxKK.apply(this,arguments);try{var en=o&&o.en;if(en&&en.name)hxForget(en.name,curYear());if(o&&o.cid){var h=hxS();h.dead[o.cid]=curYear();}}catch(e){}return r;};}
/* any pop-up that would bring back someone you killed is dropped (graves, revenge by their kin and memorials still show) */
var HX_KEEP=/avenge|revenge|vendetta|grave|memorial|funeral|ghost|reanimat|Edo Tensei|Kill or Spare|killed|kin|family of|brother of|sister of/i;
function hxBringsBack(m){var h=hxS();if(!h||!h.kn||!m)return false;var t=String(m.title||'')+' '+String(m.text||'');if(HX_KEEP.test(t))return false;
  var L=Object.keys(h.kn);for(var i=0;i<L.length;i++){var n=L[i];if(n.length<3)continue;var rx=new RegExp('(^|[^A-Za-zÀ-ž])'+n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'($|[^A-Za-zÀ-ž])');if(rx.test(t))return true;}
  try{var en=m.combatSpec&&m.combatSpec.enemy;if(en&&hxKilledName(en.name))return true;}catch(e){}return false;}
if(typeof queueModal==='function'){var _hxQM=queueModal;queueModal=function(m){try{if(S&&S.alive&&hxBringsBack(m)){if(window.SL_DEBUG)console.log('history: dropped (killed) '+(m.title||''));return;}}catch(e){}return _hxQM.apply(this,arguments);};}
/* fights against someone you killed are not started either */
if(typeof fight==='function'){var _hxF=fight;fight=function(spec){try{var en=spec&&spec.enemy;if(S&&en&&en.name&&hxKilledName(en.name)&&!(spec.kind==='edo'||/reanimat/i.test(en.name+' '+(spec.title||'')))){if(spec.onEnd)try{spec.onEnd('flee');}catch(x){}return;}}catch(e){}return _hxF.apply(this,arguments);};}
try{window.ShinobiLife.hx.killed=hxKilledName;window.ShinobiLife.hx.forget=hxForget;}catch(e){}
