/* ---------- Learn jutsu from people (teach.js, v0.5.52+) ----------
   Tiku (Dec 18): you can learn real jutsu, even S-rank and even from outside your clan (an Uchiha can learn Flying Thunder God
   from Tobirama), but only from someone who actually knows it, who likes you enough, and who agrees to teach you.
   tc* prefix, state S.tc = {y:{cid:year asked}, p:{key:{c,n,need,ok}}, ap:{key:'ok'|'secret'|'no'}, sec:{key:{y,c}}, owe:{cid:{y,k}}, paid:{key:1}}
   - 📜 Ask to learn in a canon character's 💬 Interact menu lists only the jutsu that person really knows at their current age.
   - Bond gates: D-B 30, A 50, S 70, forbidden 85. Clan secrets of another clan: marry into that clan or bond 85.
   - The teacher decides (personality, village, clan, reputation, rivalry); one ask or lesson a year per teacher; a refusal costs bond.
   - Forbidden jutsu also need the Kage or council (a Kage approves their own); learning one anyway is a secret that can come out.
   - Lessons: D-B 1, A 1, S 2, forbidden S 3. Partial progress is kept. Mastery still gates the jutsu (your level and nature mastery).
   - Some teachers ask a price first: ryō, a mission for them, or a promise they call in later.
   A jutsu from another clan's tree arrives as a copy node in the "📜 Taught jutsu" branch (open node, src 'taught', hidden from the Library). */
var TC_GATE={D:30,C:30,B:30,A:50,S:70},TC_FORB_GATE=85,TC_SECRET_GATE=85,TC_LESSONS={D:1,C:1,B:1,A:1,S:2},TC_FORB_LESSONS=3;
var TC_FORBID={tq_uzumaki_reaper_death_seal:1,tq_sarutobi_reaper_pact:1,tq_senju_multi_shadow_clone:1,tq_shimura_cursed_seal_of_sealing:1,tq_chinoike_blood_oath:1};
/* canon jutsu people know that the data did not list (existing tech ids, or new ones below) */
var TC_T={
 tq_tc_toad_summon:{n:'Summoning: Gamabunta',r:'A',t:'ninjutsu',na:null,c:150,cd:4,e:[{k:'d',p:820,s:'ninjutsu'},{k:'t',s:'stagger',c:0.6,t:1}],p:820,d:'The chief toad lands on the battlefield with a blade the size of a tree. 820 power.',cl:'canon',g:'off'},
 tq_tc_toad_oil_flame:{n:'Toad Oil Flame Bullet',r:'B',t:'ninjutsu',na:'fire',c:80,cd:2,e:[{k:'d',p:330,s:'ninjutsu'},{k:'t',s:'burning',c:0.7,t:3}],p:330,d:'Toad oil set alight by Fire Release: a burning flood. 330 power.',cl:'canon',g:'off'},
 tq_tc_needle_jizo:{n:'Wild Lion’s Mane',r:'B',t:'ninjutsu',na:null,c:60,cd:2,e:[{k:'s',v:300,t:2},{k:'d',p:220,s:'ninjutsu'}],p:220,d:'Chakra-stiffened hair wraps you like a mane of needles: shield 300 and a counter-lash.',cl:'canon',g:'def'},
 tq_tc_snake_hands:{n:'Hidden Shadow Snake Hands',r:'B',t:'ninjutsu',na:null,c:70,cd:2,e:[{k:'d',p:300,s:'ninjutsu'},{k:'t',s:'poisoned',c:0.6,t:3}],p:300,d:'Snakes burst from your sleeves and bite. 300 power, may poison.',cl:'canon',g:'off'},
 tq_tc_manda:{n:'Summoning: Manda',r:'A',t:'ninjutsu',na:null,c:160,cd:4,e:[{k:'d',p:860,s:'ninjutsu'},{k:'t',s:'bound',c:0.5,t:1}],p:860,d:'The great serpent Manda, who demands a hundred sacrifices for each summoning. 860 power, may bind.',cl:'canon',g:'off'},
 tq_tc_paper_shuriken:{n:'Paper Shuriken',r:'B',t:'ninjutsu',na:null,c:60,cd:2,e:[{k:'d',p:300,s:'ninjutsu'},{k:'t',s:'bleeding',c:0.6,t:3}],p:300,d:'Sheets of chakra paper folded into razor shuriken. 300 power.',cl:'canon',g:'off'},
 tq_tc_shikigami_dance:{n:'Dance of the Shikigami',r:'A',t:'ninjutsu',na:null,c:150,cd:4,e:[{k:'d',p:780,s:'ninjutsu'},{k:'s',v:300,t:2}],p:780,d:'A storm of paper wings that cuts, binds and shields its maker. 780 power, shield 300.',cl:'canon',g:'off'},
 tq_tc_ibuse:{n:'Summoning: Ibuse',r:'A',t:'ninjutsu',na:null,c:150,cd:4,e:[{k:'d',p:640,s:'ninjutsu'},{k:'t',s:'poisoned',c:0.9,t:4}],p:640,d:'The poison salamander Ibuse breathes a toxic fog. 640 power, strong poison.',cl:'canon',g:'off'},
 tq_tc_hell_stab:{n:'Hell Stab: Four Fingers',r:'A',t:'ninjutsu',na:'lightning',c:140,cd:3,e:[{k:'d',p:880,s:'ninjutsu'},{k:'t',s:'bleeding',c:0.6,t:3}],p:880,d:'Four fingers wrapped in black-tipped lightning pierce like a spear. 880 power.',cl:'canon',g:'off'},
 tq_tc_weighted_boulder:{n:'Earth Release: Weighted Boulder',r:'A',t:'ninjutsu',na:'earth',c:130,cd:3,e:[{k:'d',p:520,s:'ninjutsu'},{k:'t',s:'slowed',c:0.9,t:3}],p:520,d:'One touch makes the target many times heavier. 520 power, slows hard.',cl:'canon',g:'deb'},
 tq_tc_rock_fist:{n:'Earth Release: Iron Rock Fist',r:'B',t:'taijutsu',na:'earth',c:60,cd:2,e:[{k:'d',p:310,s:'taijutsu'}],p:310,d:'A fist hardened into stone. 310 power.',cl:'canon',g:'off'}};
var TC_KNOW={
 char_izuna_uchiha:['tq_uchiha_great_fireball','tq_uchiha_dragon_fire','tq_uchiha_flame_armament'],
 char_tobirama_senju:['tq_senju_shadow_clone','tq_tr_senju_water_release_water_formation_wall'],
 char_minato_namikaze:['tq_namikaze_flying_thunder_step','tq_tr_namikaze_guiding_thunder','tq_uzumaki_reaper_death_seal','tq_uzumaki_eight_trigrams_seal','tq_senju_shadow_clone'],
 char_kushina_uzumaki:['tq_uzumaki_uzumaki_sealing_method','tq_tr_uzumaki_barrier_canopy_method_formation'],
 char_hiruzen_sarutobi:['tq_tr_sarutobi_summoning_monkey_king_enma','tq_sarutobi_shadow_clone','tq_tr_sarutobi_professor_s_five_element_combo','tq_tr_sarutobi_fire_release_flame_dragon'],
 char_kakashi_hatake:['tq_tr_hatake_lightning_blade','tq_tr_hatake_summoning_ninken_pack','tq_senju_shadow_clone','tq_uchiha_great_fireball'],
 char_jiraiya:['tq_tc_toad_summon','tq_tc_toad_oil_flame','tq_tc_needle_jizo','tq_senju_shadow_clone','tq_uzumaki_four_symbols_seal'],
 char_orochimaru:['tq_tc_snake_hands','tq_tc_manda'],
 char_konan:['tq_tc_paper_shuriken','tq_tc_shikigami_dance'],
 char_hanzo_ame:['tq_tc_ibuse'],
 char_third_raikage:['tq_tc_hell_stab','tq_yotsuki_lightning_armor'],
 char_onoki_tsuchikage:['tq_tc_weighted_boulder','tq_dust_ray','tq_dust_primitive'],
 char_mu_tsuchikage:['tq_dust_cone','tq_dust_twin'],
 char_kitsuchi:['tq_tc_rock_fist'],
 char_kurotsuchi:['tq_terumi_lava_spit'],
 char_obito_uchiha:['tq_uchiha_great_fireball'],
 char_mikoto_uchiha:['tq_uchiha_great_fireball'],
 char_rin_nohara:['tq_senju_mystical_palm','tq_senju_adv_mystical_palm'],
 char_tsunade_senju:['tq_senju_mystical_palm'],
 char_shisui_uchiha:['tq_uchiha_great_fireball'],
 char_itachi_uchiha:['tq_uchiha_great_fireball','tq_senju_shadow_clone']};
var TC_KIND=/\b(gentle|kind|warm|warm-hearted|generous|caring|cheerful|wise|patient|selfless|fair|honest|optimistic|earnest|playful|relaxed|devoted|merciful|teasing)\b/;
var TC_HARD=/\b(proud|stern|cold|suspicious|secretive|severe|uncompromising|aloof|bitter|resentful|traditional|ruthless|tight-lipped|remote|demanding|calculating|cunning)\b/;
var TC_PRICE=/\b(cold|curious|ruthless|calculating|cunning|brilliant|proud|demanding|lecherous|hungry|thirsty)\b/;
var TC_NODE={},TC_TECH={}; // copy node id -> node; tech id -> origin {n (node), cl (clan id or null)}
(function(){
  Object.keys(TC_T).forEach(function(k){TC_T[k].x=1;if(!D.techs[k])D.techs[k]=TC_T[k];});
  OPEN_BR.taught='📜 Taught jutsu';
  D.clans.forEach(function(c){(c.nodes||[]).forEach(function(n){if(n.type!=='technique')return;(n.technique_ids||[]).forEach(function(t){if(!TC_TECH[t])TC_TECH[t]={n:n,cl:c.id};});});});
  var all={};D.chars.forEach(function(c){var r=(typeof CA_RAW!=='undefined'&&CA_RAW[c.id])||c;((r.techs)||[]).forEach(function(t){all[t]=1;});});
  Object.keys(TC_KNOW).forEach(function(k){TC_KNOW[k].forEach(function(t){all[t]=1;});});
  Object.keys(all).forEach(function(t){tcMakeCopy(t);});
})();
function tcCopyId(t){var o=TC_TECH[t];return o?'tc_'+o.n.id:'tc_x_'+t;}
function tcMakeCopy(t){
  var T=D.techs[t];if(!T||T.t==='mangekyo')return null;var id=tcCopyId(t);if(OPEN_BY_ID[id])return OPEN_BY_ID[id];
  var o=TC_TECH[t],r=(o&&o.n.requirements)||{},kgs=(r.kekkei_genkai||[]).concat(r.kg?[r.kg]:[]);
  if(o&&(o.n.branch||'').indexOf('mangekyo')===0)return null;
  var n={id:id,type:'technique',name:T.n,rank:(o&&o.n.rank)||T.r,branch:'taught',technique_ids:[t],requires:[],requirements:{min_level:1,min_stats:{},kekkei_genkai:kgs},sp_cost:0,open:1,src:'taught',tc:1,tcFrom:o?o.cl:null,effects:o?o.n.effects:null};
  OPEN_NODES.push(n);OPEN_BY_ID[id]=n;TC_NODE[id]=n;return n;}
/* not in the Library; Taught nodes keep their own order (no name-matched jutsu families) */
var _tcLib=libList;libList=function(){return _tcLib.apply(this,arguments).filter(function(n){return !n.tc;});};
try{var _tcJI=jfIndex;jfIndex=function(clan){if(JF_IDX[clan])return JF_IDX[clan];var ix=_tcJI.apply(this,arguments);Object.keys(ix).forEach(function(k){ix[k]=ix[k].filter(function(n){return !n.tc;});if(!ix[k].length)delete ix[k];});return ix;};
  var _tcJG=jfGroups;jfGroups=function(n){return n&&n.tc?[]:_tcJG.apply(this,arguments);};}catch(e){}
var _tcBlock=nodeBlock;nodeBlock=function(n){if(n&&n.tc){if(S.learned[n.id])return 'learned';return 'Learn it from someone who knows it (📜 Ask to learn)';}return _tcBlock.apply(this,arguments);};
function tcS(){if(!S)return null;var t=S.tc;if(!t||typeof t!=='object')t=S.tc={};['y','p','ap','sec','owe','paid'].forEach(function(k){if(!t[k]||typeof t[k]!=='object')t[k]={};});return t;}
/* the node you would actually learn: your own clan's node or a Library node if you can reach it, else the Taught copy */
function tcTarget(t){var own=null;try{own=nodeForTech(t);}catch(e){}if(own&&!own.tc&&(!own.open||own.src!==S.clan))return own;return OPEN_BY_ID[tcCopyId(t)]||tcMakeCopy(t);}
function tcKnown(t){var n=tcTarget(t);if(n&&S.learned[n.id])return true;var c=OPEN_BY_ID[tcCopyId(t)];if(c&&S.learned[c.id])return true;var o=TC_TECH[t];return !!(o&&S.learned[o.n.id]);}
function tcStageMax(cid){var st=typeof caStage==='function'?caStage(cid):'peak';return {child:-1,student:-1,genin:1,chunin:2,jonin:3,peak:4,elder:4}[st];}
function tcKnows(cid){ // the jutsu this person really knows right now (age-aware)
  var c=CHAR[cid];if(!c)return [];var out=[],seen={},mx=tcStageMax(cid);if(mx==null)mx=4;
  function add(t){if(seen[t]||!D.techs[t]||D.techs[t].t==='mangekyo')return;var T=D.techs[t];if('DCBAS'.indexOf(T.r)>mx)return;seen[t]=1;out.push(t);}
  (c.techs||[]).forEach(add);(TC_KNOW[cid]||[]).forEach(add);
  return out.filter(function(t){return !!tcTarget(t);});}
function tcRank(t){var n=tcTarget(t);return (n&&n.rank)||D.techs[t].r;}
function tcForbidden(t){return !!TC_FORBID[t];}
function tcSecret(t,cid){var o=TC_TECH[t];if(!o||!o.cl||o.cl===S.clan||o.cl==='clanless')return null;var T=D.techs[t];if(T.o||T.na||'AS'.indexOf(tcRank(t))<0)return null;return o.cl;}
function tcSecretOK(cl,cid){if(!cl)return true;if(S.partner&&S.partner.alive&&S.partner.clan===cl)return true;return tcBond(cid)>=TC_SECRET_GATE;}
function tcGate(t){return tcForbidden(t)?TC_FORB_GATE:TC_GATE[tcRank(t)]||30;}
function tcLessons(t){var n=tcForbidden(t)&&tcRank(t)==='S'?TC_FORB_LESSONS:TC_LESSONS[tcRank(t)]||1;return n;}
function tcBond(cid){var n=S.npc&&S.npc[cid],b=n?n.rel||0:0;(S.family||[]).forEach(function(f){if(f.charId===cid&&f.alive!==false)b=Math.max(b,f.rel||0);});if(S.partner&&S.partner.alive&&S.partner.charId===cid)b=Math.max(b,S.partner.rel||0);return b;}
function tcAddBond(cid,d){var n=npc(cid);n.rel=clamp((n.rel||0)+d,-100,100);(S.family||[]).forEach(function(f){if(f.charId===cid)f.rel=clamp((f.rel||0)+d,0,100);});}
function tcDead(cid){return !canonAlive(cid)||(S.killed&&S.killed[cid]!=null)||!!(S.npc&&S.npc[cid]&&S.npc[cid].dead);}
function tcCanTeach(cid){if(tcDead(cid))return 'has died';if(!isMet(CHAR[cid]))return 'you have not met them';var st=typeof caStage==='function'?caStage(cid):'peak';if(st==='child'||st==='student')return 'is too young to teach';return null;}
function tcHostile(cid){var v=CHAR[cid].village;if(!v||v===S.village||v==='village_none')return false;try{if(wdAtWar(v))return true;if(wdRel(v)<=-40)return true;}catch(e){}return false;}
function tcIsSensei(cid){return !!(S.team&&S.team.sensei&&S.team.sensei.id===cid);}
function tcFamily(cid){return (S.family||[]).some(function(f){return f.charId===cid&&f.alive!==false;})||!!(S.partner&&S.partner.alive&&S.partner.charId===cid);}
function tcChance(cid,t){ // 0.05-0.95: will they agree to teach this?
  var c=CHAR[cid],tr=(c.traits||[]).join(' '),p=0.5+(tcBond(cid)-tcGate(t))/60,why=[];
  if(TC_KIND.test(tr)){p+=0.1;}if(TC_HARD.test(tr)){p-=0.1;}
  if(c.village===S.village)p+=0.1;else if(c.village&&c.village!=='village_none')p-=0.1;
  if(c.clan&&c.clan===S.clan)p+=0.1;
  var mc=CLAN[S.clan];if(c.clan&&mc&&mc.rival&&mc.rival.clan===c.clan)p-=0.15; // old clan rivalries (Tobirama and an Uchiha)
  if(tcSecret(t,cid))p-=0.1;if(tcForbidden(t))p-=0.1;
  p+=Math.max(-0.15,Math.min(0.15,(S.rep||0)/400));
  if(tcIsSensei(cid))p+=0.15;if(tcFamily(cid))p+=0.2;
  if(S.tc&&S.tc.owe&&S.tc.owe[cid]&&S.tc.owe[cid].broke)p-=0.3;
  return Math.max(0.05,Math.min(0.95,p));}
function tcOdds(p){return p>=0.75?'likely':p>=0.5?'maybe':p>=0.25?'unlikely':'very unlikely';}
function tcPriceOf(cid,t){ // some teachers want something first (fixed per teacher and jutsu)
  var r=tcRank(t);if('AS'.indexOf(r)<0||tcFamily(cid))return null;var c=CHAR[cid],h=0,k=cid+t;for(var i=0;i<k.length;i++)h=(h*31+k.charCodeAt(i))>>>0;
  if(!TC_PRICE.test((c.traits||[]).join(' '))&&h%10>=3)return null;
  return ['ryo','mission','promise'][h%3];}
function tcPriceRyo(t){return tcRank(t)==='S'?25000:8000;}
/* the leadership must approve forbidden jutsu (a Kage approves their own) */
function tcLeaderOK(t,k){var tc=tcS();if(!tcForbidden(t))return true;if(S.rank==='kage')return true;return tc.ap[k]==='ok'||tc.ap[k]==='secret';}
function tcAskLeaders(t,k,cid,then){var tc=tcS(),law=false;try{law=!!(window.CV&&CV.law&&CV.law('forbidden'));}catch(e){}
  var kg=null;try{kg=kageOf(S.village,curYear());}catch(e){}var kb=kg&&kg.c?tcBond(kg.c.id):0;
  var p=0.25+(RANK_IDX[S.rank]>=5?0.2:0)+Math.max(0,Math.min(0.25,(S.rep||0)/300))+kb/250-(law?0.3:0);p=Math.max(0.05,Math.min(0.9,p));
  var who=kg&&kg.c?kg.c.name:'The council';
  if(R()<p){tc.ap[k]='ok';log('📕 '+who+' allows you to study '+D.techs[t].n+' (a forbidden jutsu).','good');save();if(then)then();return;}
  tc.ap[k]='no';log('📕 '+who+' refuses: '+D.techs[t].n+' stays forbidden to you'+(law?' (the forbidden-jutsu law).':'.'),'bad');save();render();
  queueModal({title:'📕 Refused',text:who+' will not allow you to learn '+D.techs[t].n+'. You could still learn it in secret, if '+CHAR[cid].name+' agrees. If it comes out, it will cost you.',choices:[
    {text:'🤫 Learn it in secret',fn:function(){tc.ap[k]='secret';save();if(then)then();}},{text:'Give up',fn:function(){}}]});}
/* blockers shown in the list (null = you may ask) */
function tcBlockOf(cid,t){var n=tcTarget(t);if(!n)return 'cannot be taught';if(tcKnown(t))return 'known';
  var r=n.requirements||{},kgs=(r.kekkei_genkai||[]).concat(r.kg?[r.kg]:[]);for(var j=0;j<kgs.length;j++)if(!hasKG(kgs[j]))return 'needs '+(D.kgs[kgs[j]]?D.kgs[kgs[j]].name:kgs[j]);
  var mb=mtBlock(n);if(mb)return mb;
  var g=tcGate(t),b=tcBond(cid);if(b<g)return 'bond '+g+' (now '+b+')';
  var sc=tcSecret(t,cid);if(sc&&!tcSecretOK(sc,cid))return cname(sc)+' clan secret: marry into the clan or bond '+TC_SECRET_GATE;
  if(tcForbidden(t)&&tcS().ap[cid+'|'+t]==='no')return 'forbidden: leadership refused';
  return null;}
function tcKey(cid,t){return cid+'|'+t;}
function tcAskedThisYear(cid){var tc=tcS();return tc.y[cid]===curYear();}
function tcAsk(cid,t){
  if(!S||!S.alive)return false;var tc=tcS(),k=tcKey(cid,t),c=CHAR[cid],T=D.techs[t];if(!c||!T)return false;
  var why=tcCanTeach(cid);if(why){toast(c.name+' '+why+'.');return false;}
  if(tcAskedThisYear(cid)){toast(c.name+' already gave you their time this year.');return false;}
  var bl=tcBlockOf(cid,t);if(bl){toast('Locked: '+bl);return false;}
  if(!tcLeaderOK(t,k)){tcAskLeaders(t,k,cid,function(){tcAsk(cid,t);});return false;}
  var pr=tc.p[k];
  if(!pr){ // first time: the teacher decides
    if(tcHostile(cid)){tc.y[cid]=curYear();tcAddBond(cid,-3);log('📜 '+c.name+' will not teach a shinobi of a village at odds with '+vname(c.village)+'.','bad');save();render();if(!LW.refuse(cid,t,'foe'))tcSay(c,'“Teach my enemy? No.”');return false;}
    if(trainLeft()<=0){toast('No training left this year. Age up!');return false;}
    var p=tcChance(cid,t);tc.y[cid]=curYear();
    if(R()>=p){var d=ri(3,6);tcAddBond(cid,-d);S.tp=trainLeft()-1;log('📜 '+c.name+' refused to teach you '+T.n+' (bond −'+d+').','bad');save();render();if(!LW.refuse(cid,t,'dice'))tcSay(c,tcLine(c,'no')+' ('+T.n+': refused. Bond −'+d+'. Ask again next year.)');return false;}
    var price=tcPriceOf(cid,t);
    if(price&&!tc.paid[k]){tc.y[cid]=null;tcPrice(cid,t,price,function(){tc.paid[k]=1;tc.y[cid]=null;tcStart(cid,t);});return true;}
    return tcStart(cid,t);}
  return tcLesson(cid,t);}
function tcStart(cid,t){var tc=tcS(),k=tcKey(cid,t);tc.p[k]=tc.p[k]||{c:cid,t:t,n:0,need:tcLessons(t),y0:curYear()};
  if(tcForbidden(t)&&tc.ap[k]==='secret')tc.p[k].sec=1;return tcLesson(cid,t);}
function tcLesson(cid,t){var tc=tcS(),k=tcKey(cid,t),pr=tc.p[k],c=CHAR[cid],T=D.techs[t];if(!pr)return false;
  if(!useTrain())return false;tc.y[cid]=curYear();pr.n++;gainXP(20+S.level*2,'lesson');
  if(pr.n<pr.need){log('📜 Lesson '+pr.n+'/'+pr.need+' of '+T.n+' with '+c.name+'.','info');save();render();if(!LW.middle(cid,t))tcSay(c,tcLine(c,'yes')+' (Lesson '+pr.n+' of '+pr.need+'. Come back next year.)');return true;}
  delete tc.p[k];if('BAS'.indexOf(tcRank(t))>=0&&LW.last(cid,t,pr.sec))return true;tcDone(cid,t,pr.sec);return true;}
/* the last lesson is over: now you have it (learnways.js calls this at the end of its scene) */
function tcDone(cid,t,sec){var tc=tcS(),c=CHAR[cid],T=D.techs[t],n=tcTarget(t);S.lib=S.lib||{};if(n.open)S.lib[n.id]=1;
  if(sec){tc.sec[tcKey(cid,t)]={y:curYear(),c:cid,t:t};}
  tcAddBond(cid,ri(3,6));
  log('📜 '+c.name+' taught you '+T.n+' ('+n.rank+'-rank)'+(sec?', in secret':'')+'.','good');
  mtLearn(n.id,{hint:c.name,free:true});return true;}
function tcPrice(cid,t,kind,done){var c=CHAR[cid],T=D.techs[t],cost=tcPriceRyo(t),rk=tcRank(t),nm=c.name.split(' ')[0];
  var ch=[];
  if(kind==='ryo')ch.push({text:'💰 Pay '+fmt(cost)+' ryō',fn:function(){if(S.ryo<cost){toast('Not enough ryō');return;}S.ryo-=cost;log('💰 You paid '+c.name+' '+fmt(cost)+' ryō for lessons.','info');done();}});
  if(kind==='mission')ch.push({text:'⚔️ Do the job ('+rk+'-rank fight)',fn:function(){fight({kind:'duel',rank:rk,title:'📜 '+nm+'’s errand',enemy:genEnemy(rk),lethal:false,onEnd:function(r){try{if(r==='win'){log('📜 You did '+c.name+'’s job.','good');done();}else{log('📜 You failed '+c.name+'’s job. Ask again next year.','bad');tcS().y[cid]=curYear();save();render();}}catch(e){if(window.SL_DEBUG)throw e;}}});}});
  if(kind==='promise')ch.push({text:'🤝 Promise a favour',fn:function(){tcS().owe[cid]={y:curYear(),t:t};log('🤝 You promised '+c.name+' a favour in return for '+T.n+'.','info');done();}});
  ch.push({text:'Not now',fn:function(){}});
  var txt={ryo:nm+' will teach you '+T.n+' for '+fmt(cost)+' ryō.',mission:nm+' wants a job done first: a '+rk+'-rank fight. Win it and the lessons start.',promise:nm+' will teach you '+T.n+' if you promise a favour, to be called in some day.'}[kind];
  queueModal({title:'📜 '+c.name+'’s price',text:'“'+(c.hooks&&c.hooks.ask_favour||'Nothing is free.')+'” '+txt,choices:ch});}
function tcLine(c,kind){var h=c.hooks||{};if(kind==='no')return '“'+(h.conflict||'No. Not you, not this.')+'”';return '“'+(h.ask_favour||'Watch closely.')+'”';}
function tcSay(c,t){queueModal({title:'📜 '+c.name,text:t,choices:[{text:'OK'}]});}
/* the list of jutsu a person can teach */
function tcListHTML(cid){
  var c=CHAR[cid],tc=tcS(),ts=tcKnows(cid),why=tcCanTeach(cid),asked=tcAskedThisYear(cid);
  var h='<div class="muted" style="margin-bottom:6px">'+esc(c.name)+' can teach what they really know. Bond '+tcBond(cid)+' · one ask or lesson a year'+(asked?' (used this year)':'')+' · 🏋 '+trainLeft()+' training left.'+(tcHostile(cid)?' ⚠️ Their village is at odds with yours.':'')+'</div>';
  if(why)return h+'<div class="card muted">'+esc(c.name)+' '+esc(why)+'.</div>';
  if(!ts.length)return h+'<div class="card muted">'+esc(c.name)+' knows no jutsu they could teach you yet.</div>';
  ts.sort(function(a,b){return 'DCBAS'.indexOf(tcRank(a))-'DCBAS'.indexOf(tcRank(b));}).forEach(function(t){var T=D.techs[t],k=tcKey(cid,t),pr=tc.p[k],bl=tcBlockOf(cid,t),rk=tcRank(t);
    var sgn=typeof SG_BY_TECH!=='undefined'&&SG_BY_TECH[t],tags=(sgn?' · '+SG_BY_NODE[sgn.id].l+' tree':'')+(tcForbidden(t)?' 📕 forbidden':'')+(tcSecret(t,cid)?' 🔒 '+cname(tcSecret(t,cid))+' secret':'')+(tcPriceOf(cid,t)&&!tc.paid[k]?' 💰 has a price':'');
    var st,btn='';
    if(bl==='known')st='✅ known';
    else if(pr){st='📜 lesson '+pr.n+'/'+pr.need;btn='<button class="chip actchip" data-tc="'+esc(t)+'"'+(asked||trainLeft()<=0?' disabled':'')+'>Next lesson</button>';}
    else if(bl)st='🔒 '+bl;
    else{var p=tcChance(cid,t);st=tcLessons(t)+' lesson'+(tcLessons(t)>1?'s (one a year)':'')+' · '+tcOdds(p);btn='<button class="chip actchip" data-tc="'+esc(t)+'"'+(asked||trainLeft()<=0?' disabled':'')+'>📜 Ask</button>';}
    h+='<div class="card" style="display:flex;align-items:center;gap:8px"><div class="grow"><b>'+esc(T.n)+'</b> <span class="muted">'+rk+'-rank'+tags+'</span><div class="muted">'+esc(st)+'</div></div>'+btn+'</div>';});
  return h;}
function tcMenu(cid){var c=CHAR[cid];if(!c)return;
  queueModal({title:'📜 Learn from '+c.name,html:tcListHTML(cid),choices:[{text:'Close'}],bind:function(){Array.prototype.forEach.call($('mbox').querySelectorAll('[data-tc]'),function(el){el.onclick=function(){var t=el.getAttribute('data-tc');modalOn=false;$('modal').classList.remove('on');modalQ=[];tcAsk(cid,t);};});}});}
/* 📜 Ask to learn in the Interact menu (canon characters, and canon family by their character) */
function tcCidOf(kind,id){if(kind==='c')return CHAR[id]?id:null;var f=null;try{f=socFam(id);}catch(e){}return f&&f.charId&&CHAR[f.charId]?f.charId:null;}
var _tcMenu=socMenu;socMenu=function(kind,id){var cid=tcCidOf(kind,id);if(!cid)return _tcMenu.apply(this,arguments);
  var q=queueModal;queueModal=function(m){queueModal=q;if(m&&m.html){var n=tcKnows(cid).length;
      m.html+='<div class="soc-g" style="margin-top:6px"><button class="btn soc-b" data-tcm="1">📜 Ask to learn<small>'+(n?n+' jutsu':'nothing to teach')+'</small></button></div>';
      var b=m.bind;m.bind=function(){if(b)b.apply(this,arguments);var el=$('mbox').querySelector('[data-tcm]');if(el)el.onclick=function(){modalOn=false;$('modal').classList.remove('on');modalQ=[];tcMenu(cid);};};}
    return q.apply(this,arguments);};
  try{return _tcMenu.apply(this,arguments);}finally{queueModal=q;}};
/* yearly: secrets can come out, promised favours get called in, teachers who died leave lessons unfinished */
function tcYear(){if(!S||!S.alive)return;var tc=tcS(),y=curYear();
  Object.keys(tc.p).forEach(function(k){var p=tc.p[k];if(p&&tcDead(p.c)){log('🕯️ '+(CHAR[p.c]||{name:'Your teacher'}).name+' died before finishing your lessons in '+(D.techs[p.t]||{n:'a jutsu'}).n+'.','bad');delete tc.p[k];}});
  Object.keys(tc.sec).forEach(function(k){var s=tc.sec[k];if(!s||s.out||y-s.y<1||R()>=0.06)return;s.out=y;S.rep=(S.rep||0)-15;if(typeof S.clanStanding==='number')S.clanStanding=Math.max(0,S.clanStanding-10);
    var kg=null;try{kg=kageOf(S.village,y);}catch(e){}if(kg&&kg.c)tcAddBond(kg.c.id,-20);tcAddBond(s.c,-10);var fine=Math.min(S.ryo,10000);S.ryo-=fine;
    log('📕 It came out that you secretly learned '+(D.techs[s.t]||{n:'a forbidden jutsu'}).n+' from '+(CHAR[s.c]||{name:'someone'}).name+'. Reputation −15, fined '+fmt(fine)+' ryō.','bad');});
  Object.keys(tc.owe).forEach(function(cid){var o=tc.owe[cid];if(!o||o.done||o.broke||y-o.y<1||R()>=0.3)return;if(tcDead(cid)){o.done=1;return;}var c=CHAR[cid];
    queueModal({title:'🤝 '+c.name+' calls in your promise',text:c.name+' taught you '+(D.techs[o.t]||{n:'a jutsu'}).n+'. Now they need a favour: a dangerous job.',choices:[
      {text:'⚔️ Keep your word (fight)',fn:function(){fight({kind:'duel',rank:'A',title:'🤝 '+c.name.split(' ')[0]+'’s favour',enemy:genEnemy('A'),lethal:false,onEnd:function(r){o.done=1;tcAddBond(cid,r==='win'?10:4);log(r==='win'?'🤝 You kept your promise to '+c.name+'.':'🤝 You tried to keep your promise to '+c.name+'. They saw you try.','good');save();}});}},
      {text:'💔 Break your promise',fn:function(){o.broke=1;tcAddBond(cid,-30);S.rep=(S.rep||0)-5;log('💔 You broke your promise to '+c.name+' (bond −30). Teachers will hear of it.','bad');save();render();}}]});});}
var _tcAge=ageUp;ageUp=function(){var a=S&&S.age;var r=_tcAge.apply(this,arguments);if(S&&S.alive&&S.age!==a){try{tcYear();}catch(e){if(window.SL_DEBUG)throw e;}}return r;};
/* ---------- part 2: signature jutsu get their own skill tree (v0.5.61) ----------
   Tiku: "give things like Flying Thunder God a skill tree, but still the same unlock rules". Each tree is taught only by people who
   know its signature jutsu, one node per lesson, with the same bond gates and yearly limit. The first lesson of a tree needs the
   teacher's trial (a duel with the teacher holding back, or a test of chakra control). Learning any node shows the whole tree. */
var SG_T={
 tq_sg_ftg_mark:{n:'Flying Thunder God Mark',r:'B',t:'fuinjutsu',na:null,c:60,cd:2,e:[{k:'b',st:'speed',v:30,t:3}],p:0,d:'A space-time formula written on a kunai, a wall or a foe. Everything else in the Flying Thunder God starts from a mark.',cl:'canon',g:'buf'},
 tq_sg_ftg_slash:{n:'Flying Thunder God Slash',r:'S',t:'ninjutsu',na:null,c:280,cd:5,e:[{k:'d',p:1600,s:'ninjutsu'},{k:'t',s:'bleeding',c:0.7,t:3}],p:1600,d:'Teleport to the mark and cut before the target can turn. 1600 power.',cl:'canon',g:'off'},
 tq_sg_ftg_barrier:{n:'Flying Thunder God: Space-Time Barrier',r:'S',t:'fuinjutsu',na:null,c:260,cd:5,e:[{k:'s',v:1500,t:2},{k:'b',st:'speed',v:45,t:3}],p:0,d:'The incoming jutsu is sent to a distant mark. Shield 1500 and a burst of speed.',cl:'canon',g:'def'},
 tq_sg_clone_explosion:{n:'Shadow Clone Explosion',r:'A',t:'ninjutsu',na:null,c:150,cd:4,e:[{k:'d',p:900,s:'ninjutsu'},{k:'t',s:'stagger',c:0.7,t:1}],p:900,d:'A clone walks up to the enemy and detonates. 900 power.',cl:'canon',g:'off'},
 tq_sg_shuriken_clone:{n:'Shuriken Shadow Clone',r:'B',t:'ninjutsu',na:null,c:70,cd:2,e:[{k:'d',p:330,s:'ninjutsu'}],p:330,d:'One thrown shuriken becomes a hundred. 330 power.',cl:'canon',g:'off'},
 tq_sg_clone_training:{n:'Shadow Clone Training',r:'A',t:'ninjutsu',na:null,c:120,cd:5,e:[{k:'b',st:'ninjutsu',v:35,t:4},{k:'b',st:'speed',v:20,t:4}],p:0,d:'Clones read your foe from every side and share what they learn. Attack and speed up for 4 turns.',cl:'canon',g:'buf'},
 tq_sg_edo:{n:'Summoning: Impure World Reincarnation',r:'S',t:'ninjutsu',na:null,c:350,cd:6,e:[{k:'d',p:1800,s:'ninjutsu'},{k:'s',v:800,t:3}],p:1800,d:'Forbidden. The dead rise in coffins and fight for you. 1800 power, shield 800 while they stand.',cl:'canon',g:'off'},
 tq_sg_edo_coffins:{n:'Coffin Barrage',r:'A',t:'ninjutsu',na:null,c:160,cd:4,e:[{k:'d',p:800,s:'ninjutsu'},{k:'t',s:'bound',c:0.5,t:1}],p:800,d:'Forbidden. Coffins rise from the ground and crash shut. 800 power.',cl:'canon',g:'off'},
 tq_sg_edo_talisman:{n:'Control Talisman',r:'A',t:'fuinjutsu',na:null,c:140,cd:4,e:[{k:'t',s:'stunned',c:0.8,t:2}],p:0,d:'Forbidden. A talisman that drives a reincarnated body. Stuns for 2 turns.',cl:'canon',g:'deb'},
 tq_sg_lightning_clone:{n:'Lightning Clone',r:'B',t:'ninjutsu',na:'lightning',c:80,cd:3,e:[{k:'d',p:300,s:'ninjutsu'},{k:'t',s:'paralysed',c:0.5,t:1}],p:300,d:'A clone of lightning that shocks whoever strikes it. 300 power.',cl:'canon',g:'off'},
 tq_sg_lightning_hound:{n:'Lightning Beast Running',r:'S',t:'ninjutsu',na:'lightning',c:280,cd:5,e:[{k:'d',p:1500,s:'ninjutsu'},{k:'t',s:'paralysed',c:0.6,t:1}],p:1500,d:'The Lightning Blade shaped into a hound that runs the target down. 1500 power.',cl:'canon',g:'off'},
 tq_sg_strength:{n:'Chakra-Enhanced Strength',r:'B',t:'taijutsu',na:null,c:70,cd:2,e:[{k:'d',p:360,s:'taijutsu'},{k:'t',s:'stagger',c:0.6,t:1}],p:360,d:'Chakra released at the moment of impact: one finger cracks the ground. 360 power.',cl:'canon',g:'off'}};
var SG=[ // key, label, teachers (who know it), nodes [id, tech, requires]
 {k:'ftg',l:'⚡ Flying Thunder God',who:['char_tobirama_senju','char_minato_namikaze'],n:[['sg_ftg_mark','tq_sg_ftg_mark',[]],['sg_ftg_step','tq_namikaze_flying_thunder_step',['sg_ftg_mark']],['sg_ftg_core','tq_senju_flying_thunder_god',['sg_ftg_mark']],
   ['sg_ftg_flash','tq_namikaze_flying_thunder_flash',['sg_ftg_step']],['sg_ftg_guide','tq_tr_namikaze_guiding_thunder',['sg_ftg_flash']],['sg_ftg_slash','tq_sg_ftg_slash',['sg_ftg_core']],
   ['sg_ftg_barrier','tq_sg_ftg_barrier',['sg_ftg_core']],['sg_ftg_yellow','tq_namikaze_yellow_flash',['sg_ftg_flash','sg_ftg_core']]]},
 {k:'clone',l:'👥 Shadow Clone',who:['char_tobirama_senju','char_hiruzen_sarutobi','char_jiraiya','char_kakashi_hatake','char_minato_namikaze','char_itachi_uchiha'],n:[['sg_clone_basic','tq_senju_shadow_clone',[]],['sg_clone_shuriken','tq_sg_shuriken_clone',['sg_clone_basic']],
   ['sg_clone_multi','tq_senju_multi_shadow_clone',['sg_clone_basic']],['sg_clone_boom','tq_sg_clone_explosion',['sg_clone_basic']],['sg_clone_train','tq_sg_clone_training',['sg_clone_multi']]]},
 {k:'edo',l:'⚰️ Impure World Reincarnation',who:['char_tobirama_senju','char_orochimaru'],n:[['sg_edo_tal','tq_sg_edo_talisman',[]],['sg_edo_cof','tq_sg_edo_coffins',['sg_edo_tal']],['sg_edo_main','tq_sg_edo',['sg_edo_cof']]]},
 {k:'raikiri',l:'⚡ Lightning Blade',who:['char_kakashi_hatake'],n:[['sg_lb_blade','tq_tr_hatake_lightning_blade',[]],['sg_lb_clone','tq_sg_lightning_clone',['sg_lb_blade']],['sg_lb_hound','tq_sg_lightning_hound',['sg_lb_blade']]]},
 {k:'heal',l:'💚 Hundred Healings',who:['char_tsunade_senju'],n:[['sg_heal_palm','tq_senju_mystical_palm',[]],['sg_heal_str','tq_sg_strength',['sg_heal_palm']],['sg_heal_reb','tq_senju_creation_rebirth',['sg_heal_palm']],['sg_heal_100','tq_senju_strength_of_hundred',['sg_heal_reb','sg_heal_str']]]}];
var SG_BY_TECH={},SG_BY_NODE={},SG_ROOT={};
(function(){Object.keys(SG_T).forEach(function(k){SG_T[k].x=1;if(!D.techs[k])D.techs[k]=SG_T[k];});
  ['tq_sg_edo','tq_sg_edo_coffins','tq_sg_edo_talisman'].forEach(function(t){TC_FORBID[t]=1;});
  SG.forEach(function(g){OPEN_BR['sig_'+g.k]=g.l;SG_ROOT[g.k]=g.n[0][0];g.n.forEach(function(x){var T=D.techs[x[1]];if(!T)return;var o=TC_TECH[x[1]],rk=(o&&o.n.rank)||T.r;
    var n={id:x[0],type:'technique',name:T.n,rank:rk,branch:'sig_'+g.k,technique_ids:[x[1]],requires:x[2],requirements:{min_level:1,min_stats:{}},sp_cost:0,open:1,src:'taught',tc:1,sg:g.k};
    if(!OPEN_BY_ID[n.id]){OPEN_NODES.push(n);OPEN_BY_ID[n.id]=n;}SG_BY_NODE[n.id]=g;if(!SG_BY_TECH[x[1]])SG_BY_TECH[x[1]]=n;});
    g.who.forEach(function(cid){var L=TC_KNOW[cid]=TC_KNOW[cid]||[];g.n.forEach(function(x){if(L.indexOf(x[1])<0)L.push(x[1]);});});});})();
var _tcTarget2=tcTarget;tcTarget=function(t){return SG_BY_TECH[t]||_tcTarget2.apply(this,arguments);};
var _tcKnown2=tcKnown;tcKnown=function(t){var n=SG_BY_TECH[t];if(n&&S.learned[n.id])return true;return _tcKnown2.apply(this,arguments);};
var _tcSecret2=tcSecret;tcSecret=function(t,cid){if(SG_BY_TECH[t])return null;return _tcSecret2.apply(this,arguments);};
/* a tree node needs its earlier nodes first (known by any route counts) */
function sgReqBlock(n){for(var i=0;i<(n.requires||[]).length;i++){var r=OPEN_BY_ID[n.requires[i]];if(r&&!S.learned[r.id]&&!tcKnown(r.technique_ids[0]))return 'learn '+r.name+' first';}return null;}
var _tcBlock2=tcBlockOf;tcBlockOf=function(cid,t){var r=_tcBlock2.apply(this,arguments);if(r)return r;var n=SG_BY_TECH[t];if(n){var q=sgReqBlock(n);if(q)return q;}return null;};
/* the whole tree shows once you know any of it; a jutsu you already know from your clan counts as learned in the tree */
function sgSync(){if(!S||!S.learned)return;S.lib=S.lib||{};SG.forEach(function(g){var any=false;g.n.forEach(function(x){var n=OPEN_BY_ID[x[0]];if(!n)return;if(!S.learned[n.id]&&_tcKnown2(x[1]))S.learned[n.id]=1;if(S.learned[n.id])any=true;});
  if(any)g.n.forEach(function(x){S.lib[x[0]]=1;});});}
/* v0.5.102 (Tiku: "if you learn one technique from someone the rest should unlock to learn normally"): once you know ANY node of a
   signature tree (Flying Thunder God, Shadow Clone, Lightning Blade, Hundred Healings...), its other nodes are learned normally in the
   Skill Tree: tree order (requires), rank, mastery and bloodline still gate them; no teacher needed. Forbidden nodes (Impure World
   Reincarnation, Multi Shadow Clone) still need a teacher and the leadership. */
function sgOpen(g){return !!(g&&S&&S.learned&&g.n.some(function(x){return S.learned[x[0]];}));}
function sgKgBlock(n){var o=TC_TECH[(n.technique_ids||[])[0]],r=(o&&o.n.requirements)||{},kgs=(r.kekkei_genkai||[]).concat(r.kg?[r.kg]:[]);
  for(var j=0;j<kgs.length;j++){if(!hasKG(kgs[j]))return 'Needs '+(D.kgs[kgs[j]]?D.kgs[kgs[j]].name:kgs[j]);}return null;}
var _sgBlock=nodeBlock;nodeBlock=function(n){var g=n&&n.sg&&SG_BY_NODE[n.id];
  if(g&&S&&!S.learned[n.id]&&sgOpen(g)&&!tcForbidden((n.technique_ids||[])[0])){if(!libOwned(n))try{sgSync();}catch(e){}
    var kb=sgKgBlock(n);if(kb)return kb;return _tcBlock(n);}
  return _sgBlock.apply(this,arguments);};
var _tcS2=tcS;tcS=function(){var t=_tcS2.apply(this,arguments);if(t&&!t.tr)t.tr={};return t;};
/* the trial: the first lesson of a tree */
function sgTrialDone(cid,g){var tc=tcS();return !!tc.tr[cid+'|'+g.k]||g.n.some(function(x){return S.learned[x[0]];});}
function sgTrial(cid,g,then){var c=CHAR[cid],nm=c.name.split(' ')[0],tc=tcS();
  var ctl=Math.max((S.stats&&S.stats.chakra_control)||0,0),bestM=0;try{Object.keys(S.mast).forEach(function(k){if(S.mast[k].lv>bestM)bestM=S.mast[k].lv;});}catch(e){}
  var tier='DCBAS'.charAt(Math.max(0,'DCBAS'.indexOf(CHAR[cid].tier||'A')-1));
  queueModal({title:'🎯 '+c.name+'’s trial',text:'“Before I teach you '+g.l.replace(/^\S+ /,'')+', show me you can carry it.” '+nm+' sets you a trial. Pass it and the lessons begin. Fail and you may try again next year.',choices:[
    {text:'⚔️ Duel '+nm+' (holding back, '+tier+'-rank)',fn:function(){tc.y[cid]=curYear();fight({kind:'duel',rank:tier,title:'🎯 '+nm+'’s trial',enemy:stEnemy(c.name,cid,tier),lethal:false,onEnd:function(r){try{if(r==='win'){tc.tr[cid+'|'+g.k]=1;tc.y[cid]=null;log('🎯 You passed '+c.name+'’s trial for '+g.l+'.','good');if(then)then();}else{log('🎯 You failed '+c.name+'’s trial. Try again next year.','bad');}save();render();}catch(e){if(window.SL_DEBUG)throw e;}}});}},
    {text:'🌀 Show your chakra control (needs control 60 or a mastery 5)',fn:function(){tc.y[cid]=curYear();if(ctl>=60||bestM>=5){tc.tr[cid+'|'+g.k]=1;tc.y[cid]=null;log('🎯 '+c.name+' watches your chakra and nods. Trial passed.','good');if(then)then();}else{log('🎯 '+c.name+' shakes their head: your control is not there yet. Try again next year.','bad');}save();render();}},
    {text:'Not now',fn:function(){}}]});}
var _tcAsk2=tcAsk;tcAsk=function(cid,t){var n=SG_BY_TECH[t],g=n&&SG_BY_NODE[n.id];
  if(g&&S&&!sgTrialDone(cid,g)&&!tcAskedThisYear(cid)&&!tcCanTeach(cid)&&!tcBlockOf(cid,t)&&!(tcS().p[tcKey(cid,t)])){sgTrial(cid,g,function(){tcAsk(cid,t);});return false;}
  var r=_tcAsk2.apply(this,arguments);try{sgSync();}catch(e){}return r;};
var _tcList2=tcListHTML;tcListHTML=function(cid){var h=_tcList2.apply(this,arguments);var gs=SG.filter(function(g){return g.who.indexOf(cid)>=0;});
  if(gs.length)h=h.replace('</div>','</div><div class="muted" style="margin-bottom:6px">⭐ Signature tree'+(gs.length>1?'s':'')+': '+gs.map(function(g){return esc(g.l)+(sgTrialDone(cid,g)?'':' (first lesson needs a trial)');}).join(' · ')+'</div>');return h;};
var _tcAge2=ageUp;ageUp=function(){var r=_tcAge2.apply(this,arguments);try{sgSync();}catch(e){}return r;};
/* ---------- part 3: the Namikaze clan (v0.5.67, Tiku Dec 18) ----------
   Flying Thunder God is Tobirama's jutsu, not a clan jutsu: the Namikaze marking nodes (Flying Thunder Step/Flash, Guiding Thunder,
   Yellow Flash) leave the clan tree (old saves keep them; they live in the ⚡ Flying Thunder God tree now). The clan is about speed,
   plus 🌌 space-time affinity: like a nature you are born with (most Namikaze, few others). Affinity makes space-time jutsu easier
   to learn (one lesson fewer, teachers more willing) and opens the clan's Space-Time and Ancestral Arts branches.
   12 jutsu Tiku approved: speed Gale Step C, Afterimage Dance B, Yellow Wind Strike A, Thousand-Step Assault S; space-time Space Pocket C,
   Short Blink B, Space Swap A, Return Mark A; ancestral S Severing Rift (ignores shields), Gate of the Ancestors (always hits and ends
   the fight, once every 5 fights), Hundred Gates Barrier (reflects jutsu), Frozen Instant (two actions in one turn). nz* prefix, S.nz {aff, fc, gate}. */
var NZ_T={
 tq_nz_gale_step:{n:'Gale Step',r:'C',t:'taijutsu',na:null,c:30,cd:1,e:[{k:'d',p:120,s:'taijutsu'},{k:'b',st:'speed',v:20,t:2}],p:120,d:'A burst of footwork faster than the eye. 120 power and a little speed.',cl:'simulator-original',g:'off'},
 tq_nz_afterimage:{n:'Afterimage Dance',r:'B',t:'taijutsu',na:null,c:70,cd:2,e:[{k:'d',p:340,s:'taijutsu'},{k:'b',st:'speed',v:30,t:2}],p:340,d:'You strike from inside your own afterimages. 340 power, harder to hit for 2 turns.',cl:'simulator-original',g:'off'},
 tq_nz_yellow_wind:{n:'Yellow Wind Strike',r:'A',t:'taijutsu',na:null,c:140,cd:3,e:[{k:'d',p:850,s:'taijutsu'},{k:'t',s:'stagger',c:0.6,t:1}],p:850,d:'A straight line of yellow wind and a strike at the end of it. 850 power.',cl:'simulator-original',g:'off'},
 tq_nz_thousand_step:{n:'Thousand-Step Assault',r:'S',t:'taijutsu',na:null,c:260,cd:5,e:[{k:'d',p:1700,s:'taijutsu'},{k:'t',s:'bleeding',c:0.6,t:3}],p:1700,d:'A thousand steps and a strike on every one. 1700 power.',cl:'simulator-original',g:'off'},
 tq_nz_space_pocket:{n:'Space Pocket',r:'C',t:'fuinjutsu',na:null,c:40,cd:2,e:[{k:'s',v:250,t:2}],p:0,d:'Space-time. A fold in space swallows the next blow. Shield 250.',cl:'simulator-original',g:'def'},
 tq_nz_short_blink:{n:'Short Blink',r:'B',t:'fuinjutsu',na:null,c:70,cd:2,e:[{k:'b',st:'speed',v:40,t:2},{k:'d',p:260,s:'ninjutsu'}],p:260,d:'Space-time. You vanish and reappear a step behind them. 260 power, much harder to hit.',cl:'simulator-original',g:'off'},
 tq_nz_space_swap:{n:'Space Swap',r:'A',t:'fuinjutsu',na:null,c:130,cd:3,e:[{k:'d',p:700,s:'ninjutsu'},{k:'t',s:'confused',c:0.7,t:2}],p:700,d:'Space-time. You and your foe trade places mid-attack, and their own jutsu hits them. 700 power, confuses.',cl:'simulator-original',g:'off'},
 tq_nz_return_mark:{n:'Return Mark',r:'A',t:'fuinjutsu',na:null,c:130,cd:4,e:[{k:'h',v:25}],p:0,d:'Space-time. You return to a mark you left before the wounds: heal 25% HP.',cl:'simulator-original',g:'hea'},
 tq_nz_severing_rift:{n:'Severing Rift',r:'S',t:'fuinjutsu',na:null,c:280,cd:5,e:[{k:'d',p:1700,s:'ninjutsu'}],p:1700,d:'Ancestral space-time art. Space itself is cut: 1700 power that ignores shields and Susanoo.',cl:'simulator-original',g:'off'},
 tq_nz_ancestor_gate:{n:'Gate of the Ancestors',r:'S',t:'fuinjutsu',na:null,c:350,cd:9,e:[],p:0,d:'Ancestral space-time art. The gate opens and takes the foe somewhere else forever. Always hits and ends the fight. Once every 5 fights.',cl:'simulator-original',g:'deb'},
 tq_nz_hundred_gates:{n:'Hundred Gates Barrier',r:'S',t:'fuinjutsu',na:null,c:260,cd:5,e:[{k:'s',v:600,t:2}],p:0,d:'Ancestral space-time art. A hundred small gates send the next 2 jutsu back at whoever threw them. Shield 600.',cl:'simulator-original',g:'def'},
 tq_nz_frozen_instant:{n:'Frozen Instant',r:'S',t:'fuinjutsu',na:null,c:240,cd:6,e:[{k:'b',st:'speed',v:40,t:2}],p:0,d:'Ancestral space-time art. One instant stretches: you act twice before your foe can move.',cl:'simulator-original',g:'buf'}};
var NZ_N=[['st_nz_gale_step','tq_nz_gale_step','C','speed',['st_namikaze_flash_step'],0],['st_nz_afterimage','tq_nz_afterimage','B','speed',['st_nz_gale_step'],0],
 ['st_nz_yellow_wind','tq_nz_yellow_wind','A','speed',['st_nz_afterimage'],0],['st_nz_thousand_step','tq_nz_thousand_step','S','speed',['st_nz_yellow_wind'],0],
 ['st_nz_space_pocket','tq_nz_space_pocket','C','spacetime',[],1],['st_nz_short_blink','tq_nz_short_blink','B','spacetime',['st_nz_space_pocket'],1],
 ['st_nz_space_swap','tq_nz_space_swap','A','spacetime',['st_nz_short_blink'],1],['st_nz_return_mark','tq_nz_return_mark','A','spacetime',['st_nz_short_blink'],1],
 ['st_nz_severing_rift','tq_nz_severing_rift','S','ancestral',['st_nz_space_swap'],1],['st_nz_ancestor_gate','tq_nz_ancestor_gate','S','ancestral',['st_nz_severing_rift','st_nz_return_mark'],1],
 ['st_nz_hundred_gates','tq_nz_hundred_gates','S','ancestral',['st_nz_return_mark'],1],['st_nz_frozen_instant','tq_nz_frozen_instant','S','ancestral',['st_nz_space_swap'],1]];
var NZ_FTG_NODES={st_namikaze_flying_thunder_step:1,st_namikaze_flying_thunder_flash:1,st_namikaze_yellow_flash:1,st_tr_namikaze_guiding_thunder:1};
var NZ_SPACE={tq_nz_space_pocket:1,tq_nz_short_blink:1,tq_nz_space_swap:1,tq_nz_return_mark:1,tq_nz_severing_rift:1,tq_nz_ancestor_gate:1,tq_nz_hundred_gates:1,tq_nz_frozen_instant:1};
var NZ_GATE_EVERY=5;
(function(){Object.keys(NZ_T).forEach(function(k){NZ_T[k].x=1;if(!D.techs[k])D.techs[k]=NZ_T[k];});
  SG.filter(function(g){return g.k==='ftg';})[0].n.forEach(function(x){NZ_SPACE[x[1]]=1;});
  var c=CLAN.clan_namikaze;if(!c)return;c.branches=c.branches||{};c.branches.spacetime='🌌 Space-Time';c.branches.ancestral='🏯 Ancestral Arts';c.branches.speed='Speed Craft';
  NZ_N.forEach(function(x){if(c.nodes.some(function(n){return n.id===x[0];}))return;c.nodes.push({id:x[0],type:'technique',name:NZ_T[x[1]].n,rank:x[2],branch:x[3],technique_ids:[x[1]],requires:x[4],requirements:{min_level:1,min_stats:{}},sp_cost:0,nzAff:x[5]});});
  c.nodes.forEach(function(n){if(n.id==='st_tr_namikaze_yellow_flash_feint')n.requires=['st_namikaze_flash_step'];});
  try{SL_FTG.push('tq_sg_ftg_mark','tq_sg_ftg_slash','tq_sg_ftg_barrier','tq_tr_namikaze_guiding_thunder','tq_nz_short_blink','tq_nz_space_swap','tq_nz_return_mark');}catch(e){}
  try{FIGHT_END.tq_nz_ancestor_gate=1;}catch(e){}})();
function nzS(){if(!S)return null;if(!S.nz||typeof S.nz!=='object'){S.nz={fc:0,gate:null,v2:1,v3:1};S.nz.aff=nzRoll(S.clan,S);}var z=S.nz;
  if(!z.v3){z.v3=1;try{if(!z.ih&&!z.aff&&(S.gen||1)>1&&((S.blood||{}).clan_namikaze||0)>=30){z.aff=1;log('🌌 Your Namikaze blood’s space-time affinity is back (it was lost when you became the heir).','good');}}catch(e){}z.v2=1;}
  return z;}
function nzRoll(clan,s){var b=(s&&s.blood)||{},nm=clan==='clan_namikaze'||(b.clan_namikaze||0)>=30,uz=clan==='clan_uzumaki'||(b.clan_uzumaki||0)>=30;return R()<(nm?0.75:uz?0.08:0.03)?1:0;}
/* v0.5.140 (Tiku): affinity is part of the child, not of the clan they pick or the eyes they get. Kids roll it once (k.nzAff) from their
   blood and the parent's affinity; Continue as keeps it; a transplanted eye adds on top and never removes it. */
function nzKidRoll(k,mig){var b=k.blood||{},nmb=b.clan_namikaze||0,par=nzAff();if(mig&&par&&nmb>0)return 1;
  var p=nmb>=30?0.75:nmb>0?0.3:(b.clan_uzumaki||0)>=30?0.08:0.03;if(par)p=Math.max(p,nmb>=30?0.95:0.5);return R()<p?1:0;}
function nzKid(k){if(!k||!S)return 0;if(k.nzAff==null){var z=nzS();k.nzAff=nzKidRoll(k,!z.kv);}return k.nzAff?1:0;}
function nzKidsSync(){var z=nzS();if(!z)return;(S.kids||[]).forEach(function(k){if(k.nzAff==null)k.nzAff=nzKidRoll(k,!z.kv);});z.kv=1;}
function nzAff(){var z=nzS();return !!(z&&z.aff);}
var _nzCont=continueAs;continueAs=function(kidId,clanId){var k=S&&(S.kids||[]).filter(function(x){return x.id===kidId;})[0],a=k?nzKid(k):null;var r=_nzCont.apply(this,arguments);
  try{if(r&&a!=null&&S&&k&&S.name===k.name){S.nz={fc:0,gate:null,v2:1,v3:1,kv:1,ih:1,aff:a};if(a)log('🌌 You keep your space-time affinity'+(S.clan==='clan_namikaze'?'':', whatever name you carry')+'.','good');}}catch(e){if(window.SL_DEBUG)throw e;}return r;};
try{famAPI.continueAs=continueAs;}catch(e){}
var _nzFam=famPeopleHTML;famPeopleHTML=function(){var h=_nzFam.apply(this,arguments);try{if(S){nzKidsSync();(S.kids||[]).forEach(function(k){if(!k.alive||!k.nzAff)return;
  var re=new RegExp('(data-a="kidtime" data-g="'+k.id+'")');var i=h.search(re);if(i<0)return;var j=h.lastIndexOf('<button',i);if(j<0)return;h=h.slice(0,j)+'<span class="chip">🌌 space-time affinity</span> '+h.slice(j);});}}catch(e){if(window.SL_DEBUG)throw e;}return h;};
function nzBirth(){if(S){S.nz=null;nzS().kv=1;if(S.nz.aff)log('🌌 You were born with a space-time affinity'+(S.clan==='clan_namikaze'?', like most Namikaze':', a rare gift outside the Namikaze')+'.','good');}}
/* the clan tree: Flying Thunder God nodes leave it (unless already learned); space-time nodes need the affinity */
var _nzVis=nodeVisible;nodeVisible=function(n){if(n&&NZ_FTG_NODES[n.id]&&S&&!S.learned[n.id])return false;return _nzVis.apply(this,arguments);};
var _nzBlock=nodeBlock;nodeBlock=function(n){if(n&&NZ_FTG_NODES[n.id]&&S&&!S.learned[n.id])return 'Flying Thunder God is taught by Tobirama or Minato (⚡ Flying Thunder God tree)';
  var r=_nzBlock.apply(this,arguments);if(!r&&n&&n.nzAff&&!nzAff())return 'Needs space-time affinity';return r;};
/* affinity: space-time jutsu take one lesson fewer and teachers are more willing */
var _nzLessons=tcLessons;tcLessons=function(t){var n=_nzLessons.apply(this,arguments);return NZ_SPACE[t]&&nzAff()?Math.max(1,n-1):n;};
var _nzChance=tcChance;tcChance=function(cid,t){var p=_nzChance.apply(this,arguments);return NZ_SPACE[t]&&nzAff()?Math.min(0.95,p+0.15):p;};
/* combat: fight count (Gate of the Ancestors), Severing Rift, Hundred Gates, Frozen Instant */
var _nzNew=newCombat;newCombat=function(spec){var c=_nzNew.apply(this,arguments);try{if(S&&!(spec&&spec.spar)){var z=nzS();z.fc=(z.fc||0)+1;}}catch(e){}return c;};
function nzGateReady(){var z=nzS();return !z||z.gate==null||(z.fc||0)-z.gate>=NZ_GATE_EVERY;}
var _nzLegal=legal;legal=function(c,f){var L=_nzLegal.apply(this,arguments);if(f&&f.isP&&!nzGateReady())L=L.filter(function(x){return x.id!=='t:tq_nz_ancestor_gate';});return L;};
var _nzDo=doAction;doAction=function(c,f,o,act){var tid=typeof act==='string'&&act.indexOf('t:')===0?act.slice(2):null;
  if(tid==='tq_nz_ancestor_gate'){var fe=FIGHT_END.tq_nz_ancestor_gate;delete FIGHT_END.tq_nz_ancestor_gate;var ch0=f.ch,cd0=f.cds[act]||0,r0;
    try{r0=_nzDo.apply(this,arguments);}finally{FIGHT_END.tq_nz_ancestor_gate=fe;}
    if((f.ch<ch0||(f.cds[act]||0)>cd0)&&o.hp>0){o.hp=0;c.sealed=o.isP?'p':'e';c.log.push('🏯 The Gate of the Ancestors opens. '+(o.isP?'You are':o.name+' is')+' taken somewhere no one returns from. The fight is over.');if(f.isP){var z=nzS();z.gate=z.fc||0;}}
    return r0;}
  if(tid==='tq_nz_severing_rift'){var sh=o.shield||0;o.shield=0;var r1;try{r1=_nzDo.apply(this,arguments);}finally{o.shield=sh;}if(sh>0)c.log.push('🌌 The rift cuts straight through '+(o.isP?'your':o.name+'’s')+' shield.');return r1;}
  var cd1=f.cds[act]||0,r=_nzDo.apply(this,arguments);
  if(tid==='tq_nz_hundred_gates'&&(f.cds[act]||0)>cd1){f.nzRef=2;c.log.push('🏯 A hundred small gates hang in the air around '+(f.isP?'you':f.name)+'.');}
  if(tid==='tq_nz_frozen_instant'&&(f.cds[act]||0)>cd1&&o.hp>0){o.skip=Math.max(o.skip||0,1);c.log.push('🌌 The instant freezes. '+(o.isP?'You cannot':o.name+' cannot')+' move while '+(f.isP?'you act':f.name+' acts')+' again.');}
  return r;};
var _nzDmg=dealDamage;dealDamage=function(c,att,def,power,scale,noDodge){
  if(def&&att&&def!==att&&def.nzRef>0&&!c.nzRefNow){def.nzRef--;c.nzRefNow=1;try{c.log.push('🏯 The gates send it back at '+(att.isP?'you':att.name)+'!');return _nzDmg.call(this,c,def,att,power,scale,true);}finally{c.nzRefNow=0;}}
  return _nzDmg.apply(this,arguments);};
try{combatAPI.newCombat=newCombat;combatAPI.legal=legal;combatAPI.fightSpec=function(s){return newCombat(s);};}catch(e){}
/* the Bloodline tab shows the affinity */
var _nzBlood=bloodTab;bloodTab=function(){var h=_nzBlood.apply(this,arguments);try{if(S&&nzAff())h='<div class="card"><b>🌌 Space-time affinity</b><div class="muted">Born with a feel for space-time'+(S.clan==='clan_namikaze'?' (the Namikaze gift)':'')+'. Space-time jutsu take one lesson fewer from teachers, teachers are more willing, and the Namikaze Space-Time and Ancestral Arts branches are open to you.</div></div>'+h;}catch(e){}return h;};
/* ---------- part 4: other ways to learn (v0.5.69) ----------
   10 Steal: a Sharingan can copy a jutsu an enemy uses on you (one per fight; mastery and bloodline still apply), or spy on a
      teacher's training (1 talk): progress toward one of their jutsu; caught = they turn hostile (bond −30).
   11 Trade: teach them a jutsu of yours of the same rank or higher; they skip the yes/no and the price (bond gate stays).
   12 Deathbed gift: a teacher with bond 70+ who dies passes on their best jutsu.
   13 Scroll inheritance: a teacher who taught you (bond 50+) leaves you their scrolls; each is learned once you’re old enough.
   14 Rivals teach too: win a duel of honour against someone from a hostile village and they will teach you anyway. */
function tcCopyBlock(t){var n=tcTarget(t);if(!n||tcKnown(t))return 'known';var r=n.requirements||{},kgs=(r.kekkei_genkai||[]).concat(r.kg?[r.kg]:[]);
  for(var j=0;j<kgs.length;j++)if(!hasKG(kgs[j]))return 'kg';var sg=SG_BY_TECH[t];if(sg&&sgReqBlock(sg))return 'req';return mtBlock(n)||PATHS.why(n);} // and two paths are enough for a life
function tcGrant(t,why,from){var n=tcTarget(t);if(!n)return false;S.lib=S.lib||{};if(n.open)S.lib[n.id]=1;log('📜 '+why,'good');mtLearn(n.id,{hint:from,free:true});try{sgSync();}catch(e){}return true;}
/* 10a: Sharingan copy (Tiku: like Kakashi with Water Dragon, no earlier tree nodes needed). Tomoe gate: 1 tomoe D/C, 2 tomoe up to A,
   3 tomoe S. Bloodline jutsu, other clans' secrets and the Flying Thunder God tree can't be copied. If you're too young or lack the nature it
   is kept as "seen" and learned once you can use it. S.tc.cp = [{t, from, y}] is the 👁 copy list; 5 copies earn the title "Copy Ninja". */
function tcTomoeMax(){var st=kgStage('kg_sharingan');if(st<0)return -1;return st>=3?4:st>=2?3:1;}
function tcCopyable(t,fromCid){var T=D.techs[t];if(!T||T.t==='mangekyo'||T.t==='dojutsu'||T.t==='kekkei_genkai')return false;var n=tcTarget(t);if(!n)return false;
  var r=n.requirements||{};if((r.kekkei_genkai||[]).length||r.kg)return false;if(SG_BY_TECH[t]&&SG_BY_NODE[SG_BY_TECH[t].id].k==='ftg')return false;if(NZ_SPACE[t])return false;
  if(tcSecret(t))return false;return 'DCBAS'.indexOf(tcRank(t))<=tcTomoeMax();}
function tcCopyRecord(t,from){var tc=tcS();tc.cp=tc.cp||[];if(!tc.cp.some(function(x){return x.t===t;}))tc.cp.push({t:t,from:from,y:curYear()});
  if(tc.cp.length>=5){S.titles=Array.isArray(S.titles)?S.titles:[];if(S.titles.indexOf('Copy Ninja')<0){S.titles.push('Copy Ninja');log('👁️ '+tc.cp.length+' jutsu copied. People start calling you the Copy Ninja.','good');}}}
var _tcCDo=doAction;doAction=function(c,f,o,act){var tid=typeof act==='string'&&act.indexOf('t:')===0?act.slice(2):null,cd0=tid?(f.cds[act]||0):0;var r=_tcCDo.apply(this,arguments);
  try{if(tid&&!f.isP&&o&&o.isP&&!c.spar&&!c.tcCopied&&S&&hasKG('kg_sharingan')&&!S.blind&&(f.cds[act]||0)>cd0&&!tcKnown(tid)&&tcCopyable(tid)){
    var ch=(S.learned.st_uchiha_sharingan_copy?0.35:0.2);if(R()<ch){c.tcCopied=tid;c.log.push('👁️ Your Sharingan records '+D.techs[tid].n+'.');}}}catch(e){}return r;};
var _tcFin=finish;finish=function(c,res){var was=c&&c.over,r=_tcFin.apply(this,arguments);try{if(!was&&c&&c.tcCopied&&S&&S.alive&&!tcKnown(c.tcCopied)){var t=c.tcCopied,from=(c.e&&c.e.name)||'an opponent';tcCopyRecord(t,from);
    if(!mtBlock(tcTarget(t)))tcGrant(t,'Your Sharingan copied '+D.techs[t].n+' from '+from+'.','Sharingan copy');
    else{var tc=tcS();tc.inh=tc.inh||[];tc.inh.push({t:t,c:null,cp:from});log('👁️ Your Sharingan saw '+D.techs[t].n+' ('+from+'), but you cannot use it yet ('+mtBlock(tcTarget(t))+'). You will.','info');save();}}}catch(e){if(window.SL_DEBUG)throw e;}return r;};
try{combatAPI.finish=finish;}catch(e){}
var _tcBlood4=bloodTab;bloodTab=function(){var h=_tcBlood4.apply(this,arguments);try{var cp=S&&S.tc&&S.tc.cp;if(cp&&cp.length)h+='<div class="card"><b>👁️ Copied jutsu ('+cp.length+')</b><div class="muted">'+cp.map(function(x){return esc((D.techs[x.t]||{n:x.t}).n)+' · from '+esc(x.from)+' ('+x.y+')'+(tcKnown(x.t)?'':' · seen, cannot use yet');}).join('<br>')+'</div></div>';}catch(e){}return h;};
/* 10b: spy on a training session */
function tcSpy(cid){var c=CHAR[cid],tc=tcS();if(!c||tcCanTeach(cid)){toast(c.name+' '+tcCanTeach(cid)+'.');return false;}if(!useRel())return false;
  var L=tcKnows(cid).filter(function(t){return !tcKnown(t)&&tcCopyBlock(t)!=='kg'&&!tcCopyBlock(t);});
  if(!L.length){log('🕵️ You watch '+c.name+' train, but there is nothing you could pick up yet.','info');save();render();return false;}
  var per=(S.stats&&S.stats.perception)||30,caught=Math.max(0.15,0.5-per/250+('AS'.indexOf(c.tier)>=0?0.1:0)),t=pickA(L);
  if(R()<caught){tcAddBond(cid,-30);var n=npc(cid);n.st='rival';log('🕵️ '+c.name+' caught you spying on their training (bond −30).','bad');save();render();tcSay(c,'“'+(c.hooks&&c.hooks.conflict||'Get out.')+'” You were caught spying.');return false;}
  var k=tcKey(cid,t),pr=tc.p[k]||(tc.p[k]={c:cid,t:t,n:0,need:tcLessons(t),y0:curYear(),spy:1});pr.n++;
  if(pr.n>=pr.need){delete tc.p[k];if(tcForbidden(t))tc.sec[k]={y:curYear(),c:cid,t:t};tcGrant(t,'Watching '+c.name+' from hiding, you worked out '+D.techs[t].n+'.',c.name);return true;}
  log('🕵️ You watched '+c.name+' practise '+D.techs[t].n+' (progress '+pr.n+'/'+pr.need+').','info');save();render();return true;}
/* 11: trade */
function tcTradeOffer(cid,t){var r='DCBAS'.indexOf(tcRank(t)),ks=tcKnows(cid).map(function(x){var o=TC_TECH[x];return o?o.n.id:x;}),best=null;
  Object.keys(S.learned).forEach(function(id){var n=findNode(id);if(!n||n.type!=='technique'||(n.branch||'').indexOf('mangekyo')===0)return;var tid=(n.technique_ids||[])[0];if(!tid||ks.indexOf(id)>=0||tcKnows(cid).indexOf(tid)>=0)return;
    var rr='DCBAS'.indexOf(n.rank);if(rr>=r&&(!best||rr<'DCBAS'.indexOf(best.rank)))best=n;});return best;}
function tcTrade(cid,t){var c=CHAR[cid],tc=tcS(),k=tcKey(cid,t),o=tcTradeOffer(cid,t);if(!o){toast('You know nothing of that rank they lack.');return false;}
  if(tcAskedThisYear(cid)){toast(c.name+' already gave you their time this year.');return false;}var bl=tcBlockOf(cid,t);if(bl){toast('Locked: '+bl);return false;}
  if(!tcLeaderOK(t,k)){tcAskLeaders(t,k,cid,function(){tcTrade(cid,t);});return false;}
  tc.gave=tc.gave||{};(tc.gave[cid]=tc.gave[cid]||[]).push(o.id);tc.paid[k]=1;log('🔁 You taught '+c.name+' '+o.name+' in trade for '+D.techs[t].n+'.','info');tcAddBond(cid,3);return tcStart(cid,t);}
/* 14: a duel of honour with someone from a hostile village */
function tcHonour(cid){var c=CHAR[cid],tc=tcS();if(tcAskedThisYear(cid)){toast(c.name+' already gave you their time this year.');return;}tc.y[cid]=curYear();var tier=c.tier||'A';
  fight({kind:'duel',rank:tier,title:'⚔️ A duel of honour with '+c.name,enemy:stEnemy(c.name,cid,tier),lethal:false,onEnd:function(r){try{tc.hon=tc.hon||{};if(r==='win'){tc.hon[cid]=curYear();tc.y[cid]=null;tcAddBond(cid,10);log('⚔️ You beat '+c.name+' in a duel of honour. Enemy or not, they respect you now and will teach you.','good');}else log('⚔️ '+c.name+' won the duel of honour.','bad');save();render();}catch(e){if(window.SL_DEBUG)throw e;}}});}
var _tcHost4=tcHostile;tcHostile=function(cid){var h=_tcHost4.apply(this,arguments);return h&&!(S.tc&&S.tc.hon&&S.tc.hon[cid]);};
/* menu additions */
var _tcList4=tcListHTML;tcListHTML=function(cid){var h=_tcList4.apply(this,arguments);if(tcCanTeach(cid))return h;var asked=tcAskedThisYear(cid),tc=tcS();
  h=h.replace(/<button class="chip actchip" data-tc="([^"]+)"([^>]*)>📜 Ask<\/button>/g,function(m,t,dis){var o=tcTradeOffer(cid,t);return m+(o?'<button class="chip actchip" data-tct="'+t+'"'+dis+' title="Teach them '+esc(o.name)+'">🔁 Trade</button>':'');});
  var ex='<div class="soc-g" style="margin:6px 0"><button class="btn soc-b" data-tcspy="1"'+(relLeft()>0?'':' disabled')+'>🕵️ Spy on their training<small>1 talk · risky</small></button>';
  if(_tcHost4(cid)&&!(tc.hon&&tc.hon[cid]))ex+='<button class="btn soc-b" data-tchon="1"'+(asked?' disabled':'')+'>⚔️ Duel of honour<small>win and they teach you</small></button>';
  return h+ex+'</div>';};
var _tcMenu4=tcMenu;tcMenu=function(cid){var q=queueModal;queueModal=function(m){queueModal=q;var b=m.bind;m.bind=function(){if(b)b.apply(this,arguments);var box=$('mbox');function cl(){modalOn=false;$('modal').classList.remove('on');modalQ=[];}
      Array.prototype.forEach.call(box.querySelectorAll('[data-tct]'),function(el){el.onclick=function(){var t=el.getAttribute('data-tct');cl();tcTrade(cid,t);};});
      var sp=box.querySelector('[data-tcspy]');if(sp)sp.onclick=function(){cl();tcSpy(cid);};var ho=box.querySelector('[data-tchon]');if(ho)ho.onclick=function(){cl();tcHonour(cid);};};return q.apply(this,arguments);};
  try{return _tcMenu4.apply(this,arguments);}finally{queueModal=q;}};
/* 12 + 13: when a teacher dies */
function tcBest(cid){var L=tcKnows(cid).concat((CA_RAW[cid]&&CA_RAW[cid].techs)||[]).filter(function(t,i,a){return a.indexOf(t)===i&&D.techs[t]&&!tcKnown(t)&&tcCopyBlock(t)!=='kg';});
  L.sort(function(a,b){return 'DCBAS'.indexOf(tcRank(b))-'DCBAS'.indexOf(tcRank(a));});return L;}
function tcDeaths(){var tc=tcS();tc.al=tc.al||{};tc.inh=tc.inh||[];
  Object.keys(S.npc||{}).forEach(function(cid){if(!CHAR[cid])return;var n=S.npc[cid];if(!(n.mt||n.met))return;var dead=tcDead(cid);
    if(!dead){tc.al[cid]=1;return;}if(!tc.al[cid])return;delete tc.al[cid];var c=CHAR[cid],b=tcBond(cid),taught=(S.log||[]).some(function(l){return /📜/.test(l.t)&&l.t.indexOf(c.name+' taught you')>=0;});
    var L=tcBest(cid);if(!L.length)return;
    if(b>=70){var g=L.shift();if(!tcCopyBlock(g)){tcGrant(g,'🕯️ With their last strength, '+c.name+' passed '+D.techs[g].n+' on to you.',c.name);}else tc.inh.push({t:g,c:cid});
      queueModal({title:'🕯️ '+c.name,text:'Before the end, '+c.name+' asked for you. “'+(c.hooks&&c.hooks.ask_favour||'Take this. Use it well.')+'” They passed on '+D.techs[g].n+'.',choices:[{text:'Continue'}]});}
    if(b>=50&&(taught||b>=70)){var sc=L.slice(0,3);sc.forEach(function(t){tc.inh.push({t:t,c:cid});});if(sc.length)log('📜 '+c.name+'’s scrolls come to you, their favourite student: '+sc.map(function(t){return D.techs[t].n;}).join(', ')+'. You learn each when you’re old enough.','good');}});
  tc.inh=tc.inh.filter(function(x){if(tcKnown(x.t))return false;if(x.cp&&tcTarget(x.t)&&!mtBlock(tcTarget(x.t))){tcGrant(x.t,'You can finally use '+D.techs[x.t].n+', the jutsu your Sharingan copied from '+x.cp+'.','Sharingan copy');return false;}if(!x.cp&&!tcCopyBlock(x.t)){tcGrant(x.t,'You finally master '+D.techs[x.t].n+' from '+(CHAR[x.c]||{name:'your teacher'}).name+'’s scrolls.',(CHAR[x.c]||{}).name);return false;}return tcCopyBlock(x.t)!=='kg';});}
var _tcAge4=ageUp;ageUp=function(){var a=S&&S.age;var r=_tcAge4.apply(this,arguments);if(S&&S.alive&&S.age!==a){try{tcDeaths();}catch(e){if(window.SL_DEBUG)throw e;}}return r;};
/* ---------- part 5: your own students (v0.5.71) ----------
   Once you are strong (Jōnin, ANBU or Kage, or level 30+), young shinobi ask to learn from you, now and then a canon kid of your
   village. You decide. Up to 3 students (S.tc.st). People tab 🎓 card: 🥋 train them (1 training), 📜 teach one of your jutsu
   (1 training; their level caps the rank), 🚪 let them go. They grow every year and graduate at level 40 or age 24; teaching
   deepens your own mastery a little, raises your reputation, and after 3 graduates you are known as a great sensei. */
var TC_ST_MAX=3;
function tcStS(){var tc=tcS();if(!Array.isArray(tc.st))tc.st=[];if(!Array.isArray(tc.grad))tc.grad=[];return tc.st;}
function tcStrong(){return RANK_IDX[S.rank]>=5||(S.level||0)>=30;}
function tcStMax(lv){return lv>=35?'S':lv>=25?'A':lv>=15?'B':'C';}
function tcStCanon(){var y=curYear(),have={};tcStS().forEach(function(x){if(x.cid)have[x.cid]=1;});
  var all=D.chars.filter(function(c){var a=charAgeIn(c,y);return a!=null&&a>=7&&a<=17&&c.village===S.village&&canonAlive(c.id)&&!have[c.id]&&!(S.killed&&S.killed[c.id]!=null)&&!(S.partner&&S.partner.charId===c.id);});
  var durable=all.filter(function(c){return !TL[c.id]||TL[c.id][1]>=y+8||(S.saved&&S.saved[c.id]!=null);});
  return durable.length?durable:all;}
function tcStOffer(){if(!S||!S.alive||!tcStrong()||tcStS().length>=TC_ST_MAX||S.age<18)return;var tc=tcS(),y=curYear();if(tc.sty===y||R()>=0.3)return;tc.sty=y;
  var haveIds=tcStS().map(function(x){return x.cid;}).filter(Boolean);if(S.partner&&S.partner.charId)haveIds.push(S.partner.charId);
  var pool=tcStCanon();
  var c=pool.length?pickA(pool):(typeof pickCanon==='function'?(pickCanon({village:S.village,minAge:7,maxAge:17,allowKage:false,excludeIds:haveIds})||pickCanon({village:S.village,minAge:6,maxAge:19,allowKage:false,excludeIds:haveIds})):null),sx=R()<0.5?'f':'m';
  var st=c?{cid:c.id,name:c.name,age:charAgeIn(c,y),clan:c.clan||'clanless',lv:Math.max(3,Math.round(8+(c.tier==='S'?6:c.tier==='A'?3:0))),bond:20,js:[],y:y,tal:c.tier==='S'?3:c.tier==='A'?2:1}
    :{name:nameFor(sx)+' '+pickA(['Hayashi','Mori','Kobayashi','Ishida','Nakamura','Fujita','Ogawa','Sakai','Endo','Kudo']),sex:sx,age:ri(10,15),clan:'clanless',lv:ri(4,12),bond:10,js:[],y:y,tal:ri(1,3)};
  var tag=st.tal>=3?'a rare talent':st.tal===2?'gifted':'hard-working';
  queueModal({title:'🎓 '+st.name+' wants to learn from you',text:((S.rep||0)>=50?'Everybody in the village knows what you can do. '+st.name+' (age '+st.age+', '+tag+') has finally found the courage to ask you for lessons.':st.name+' (age '+st.age+', '+tag+') has been watching you train for weeks, badly hidden behind a fence. Today they climb over it and ask you to teach them.'),choices:[
    {text:'🎓 Take them on',fn:function(){tcStS().push(st);if(st.cid){var n=npc(st.cid);n.rel=Math.max(n.rel||0,30);n.met=1;n.mt=n.mt||{how:'your student',y:y};}S.rep=(S.rep||0)+2;log('🎓 '+st.name+' is now your student.','good');save();render();}},
    {text:'Not now',fn:function(){log('🎓 You turned '+st.name+' away.','info');}}]});}
function tcStGet(i){return tcStS()[i];}
function tcStTrain(i){var st=tcStGet(i);if(!st)return;if(!useTrain())return;var g=ri(2,3)+st.tal;st.lv+=g;st.bond=clamp(st.bond+ri(4,8),0,100);gainXP(15+S.level,'teaching');S.rep=(S.rep||0)+1;
  log('🥋 You trained '+st.name+' (level '+st.lv+', bond '+st.bond+').','good');save();render();}
function tcStTeachable(i){var st=tcStGet(i);if(!st)return [];var mx='DCBAS'.indexOf(tcStMax(st.lv));
  return Object.keys(S.learned).map(function(id){return findNode(id);}).filter(function(n){return n&&n.type==='technique'&&(n.branch||'').indexOf('mangekyo')!==0&&!(n.requirements&&(n.requirements.kekkei_genkai||[]).length)&&'DCBAS'.indexOf(n.rank)<=mx&&st.js.indexOf(n.id)<0&&!tcForbidden((n.technique_ids||[])[0]);});}
function tcStTeach(i,nid){var st=tcStGet(i),n=findNode(nid);if(!st||!n)return;if(!useTrain())return;st.js.push(nid);st.bond=clamp(st.bond+ri(5,10),0,100);st.lv+=1;
  try{mtAdd(mtTrack(n),12);}catch(e){}S.rep=(S.rep||0)+1;if(st.cid)tcAddBond(st.cid,5);log('📜 You taught '+st.name+' '+n.name+'. Explaining it sharpened your own grasp.','good');save();render();}
function tcStTeachMenu(i){var st=tcStGet(i),L=tcStTeachable(i);if(!st)return;if(!L.length){toast('Nothing you know fits '+st.name+'’s level yet.');return;}
  var h='<div class="muted" style="margin-bottom:6px">'+esc(st.name)+' can learn up to '+tcStMax(st.lv)+'-rank (level '+st.lv+'). 1 training each.</div>'+L.slice(0,30).map(function(n){return '<div class="card" style="display:flex;align-items:center;gap:8px"><div class="grow"><b>'+esc(n.name)+'</b> <span class="muted">'+n.rank+'-rank</span></div><button class="chip actchip" data-tcst="'+n.id+'"'+(trainLeft()>0?'':' disabled')+'>📜 Teach</button></div>';}).join('');
  queueModal({title:'📜 Teach '+st.name,html:h,choices:[{text:'Close'}],bind:function(){Array.prototype.forEach.call($('mbox').querySelectorAll('[data-tcst]'),function(el){el.onclick=function(){var id=el.getAttribute('data-tcst');modalOn=false;$('modal').classList.remove('on');modalQ=[];tcStTeach(i,id);};});}});}
function tcStDismiss(i){var st=tcStGet(i);if(!st)return;tcStS().splice(i,1);if(st.cid)tcAddBond(st.cid,-10);log('🚪 You let '+st.name+' go.','info');save();render();}
function tcStYear(){if(!S||!S.alive)return;var L=tcStS(),tc=tcS(),y=curYear();
  for(var i=L.length-1;i>=0;i--){var st=L[i];st.age++;st.lv+=ri(1,2)+(st.bond>=60?1:0);
    if(st.cid&&!canonAlive(st.cid)){L.splice(i,1);log('🕯️ Your student '+st.name+' died.','bad');S.happiness=clamp(S.happiness-8,0,100);continue;}
    if(!st.cid&&S.wy&&S.wy.a&&Object.keys(S.wy.a).length&&R()<0.03){L.splice(i,1);log('🕯️ Your student '+st.name+' was killed on duty.','bad');S.happiness=clamp(S.happiness-10,0,100);continue;}
    if(st.lv>=40||st.age>=24){L.splice(i,1);tc.grad.push({name:st.name,y:y,lv:st.lv,cid:st.cid||null,age:st.age,sex:st.sex,bond:st.bond,own:st.own,js:st.js.length});S.rep=(S.rep||0)+5;S.happiness=clamp(S.happiness+6,0,100);
      log('🎓 '+st.name+' graduated from your teaching (level '+st.lv+', '+st.js.length+' jutsu from you).','good');
      if(tc.grad.length>=3){S.titles=Array.isArray(S.titles)?S.titles:[];if(S.titles.indexOf('Great Sensei')<0){S.titles.push('Great Sensei');log('🎓 Three students have graduated under you. People call you a great sensei.','good');}}}}
  tcStOffer();}
var _tcAge5=ageUp;ageUp=function(){var a=S&&S.age;var r=_tcAge5.apply(this,arguments);if(S&&S.alive&&S.age!==a){try{tcStYear();}catch(e){if(window.SL_DEBUG)throw e;}}return r;};
function tcStHTML(){var L=tcStS(),tc=tcS();if(!L.length&&!tc.grad.length)return tcStrong()?'<div class="card muted">🎓 No students yet. Young shinobi will ask to learn from you now and then.</div>':'';
  var h='<div class="card"><b>🎓 Your students</b> <span class="muted">'+L.length+'/'+TC_ST_MAX+(tc.grad.length?' · '+tc.grad.length+' graduated':'')+' · 🏋 '+trainLeft()+' training left</span>';
  L.forEach(function(st,i){var _stp=(typeof window._portraitHTML==='function')?window._portraitHTML(st):'';h+='<div style="margin-top:8px;border-top:1px solid rgba(255,255,255,.08);padding-top:6px;display:flex;gap:10px;align-items:flex-start">'+_stp+'<div style="flex:1;min-width:0"><b>'+esc(st.name)+'</b> <span class="muted">age '+st.age+' · level '+st.lv+' · bond '+st.bond+' · '+st.js.length+' jutsu from you · up to '+tcStMax(st.lv)+'-rank</span><div>'+
    '<button class="chip actchip" data-tcs="train|'+i+'"'+(trainLeft()>0?'':' disabled')+'>🥋 Train</button> <button class="chip actchip" data-tcs="teach|'+i+'"'+(trainLeft()>0?'':' disabled')+'>📜 Teach a jutsu</button> <button class="chip actchip" data-tcs="go|'+i+'">🚪 Let go</button></div></div></div>';});
  return h+'</div>';}
var _tcPT=peopleTab;peopleTab=function(){var h=_tcPT.apply(this,arguments);try{if(S&&S.alive)h=tcStHTML()+h;}catch(e){}return h;};
var _tcBind=bindMain;bindMain=function(){var r=_tcBind.apply(this,arguments);try{Array.prototype.forEach.call($('main').querySelectorAll('[data-tcs]'),function(b){b.onclick=function(){var q=b.getAttribute('data-tcs').split('|'),i=+q[1];if(q[0]==='train')tcStTrain(i);if(q[0]==='teach')tcStTeachMenu(i);if(q[0]==='go')tcStDismiss(i);};});}catch(e){}return r;};
var TC={knows:tcKnows,ask:tcAsk,chance:tcChance,block:tcBlockOf,target:tcTarget,lessons:tcLessons,gate:tcGate,secret:tcSecret,forbidden:tcForbidden,price:tcPriceOf,year:tcYear,ensure:tcS,menu:tcMenu,listHTML:tcListHTML,bond:tcBond,known:tcKnown,T:TC_T,KNOW:TC_KNOW,st:{list:function(){return tcStS();},offer:function(){return tcStOffer();},train:function(i){return tcStTrain(i);},teach:function(i,n){return tcStTeach(i,n);},teachable:function(i){return tcStTeachable(i);},year:function(){return tcStYear();},html:function(){return tcStHTML();}},spy:function(c){return tcSpy(c);},trade:function(c,t){return tcTrade(c,t);},tradeOffer:function(c,t){return tcTradeOffer(c,t);},honour:function(c){return tcHonour(c);},deaths:function(){return tcDeaths();},copyBlock:function(t){return tcCopyBlock(t);},copyable:function(t){return tcCopyable(t);},tomoe:function(){return tcTomoeMax();},nz:{ensure:function(){return nzS();},aff:function(){return nzAff();},kid:function(k){return nzKid(k);},gateReady:function(){return nzGateReady();},T:NZ_T,N:NZ_N},SG:SG,sync:function(){return sgSync();},trialDone:function(c,k){return sgTrialDone(c,SG.filter(function(g){return g.k===k;})[0]);}};


/* Namikaze courier school. Drill titles are personal and reset on succession. */
(function(){
  var route=['reflex_drill','flash_step','battle_reflex','lightning_instinct'];
  var titles=['Runner','Scout','Courier','Pathfinder','Relay captain'];
  function lesson(){
    if(!S||S.clan!=='clan_namikaze')return null;
    var z=nzS(),tier=z.relay||0;
    var next=route.map(function(k){return 'st_namikaze_'+k;}).find(function(k){return !S.learned[k];});
    var node=next&&findNode(next);
    var wait=!S.alive?'Life ended':tier>=4?'All four routes complete':S.age<4?'Training opens at age 4':z.relayYear===curYear()?'Next drill in Year '+(curYear()+1):trainLeft()<1?'No extra sessions left':'';
    return {tier:tier,node:node,wait:wait};
  }
  function run(stat){
    var t=lesson();
    if(!t||t.wait||!['speed','intelligence'].includes(stat)||!useTrain())return false;
    var z=nzS();
    z.relay=t.tier+1;z.relayYear=curYear();
    S.stats[stat]=clamp(S.stats[stat]+2,0,100);
    S.clanStanding=clamp((S.clanStanding||0)+2,0,100);
    gainXP(30*z.relay,'Namikaze relay');
    log('Namikaze relay · '+titles[z.relay]+' · '+(stat==='speed'?'You outran the handoff bell.':'Your decoy drew the scouts away.')+' +2 clan standing.','good');
    save();return true;
  }
  function study(){
    var t=lesson();
    if(!t||!S.alive||!t.node||t.tier<=route.indexOf(t.node.id.slice("st_namikaze_".length))||!nodeVisible(t.node)||nodeBlock(t.node))return false;
    return LW.raw(t.node.id);
  }
  function panel(){
    var t=lesson();if(!t)return '';
    var h='<div class="card"><b>Namikaze relay school · '+titles[t.tier]+'</b><div class="muted">'+t.tier+'/4 routes · One drill per year · 1 🏋 · +2 clan standing</div>';
    if(t.wait)h+='<div>'+esc(t.wait)+'</div>';
    else h+='<button class="btn" data-nzrelay="speed">Race the signal · +2 speed</button><button class="btn" data-nzrelay="intelligence">Plan a diversion · +2 intelligence</button>';
    if(t.node){
      var why=t.tier<=route.indexOf(t.node.id.slice("st_namikaze_".length))?'Complete another route':!nodeVisible(t.node)?'Check your skill tree':nodeBlock(t.node);
      h+='<button class="btn" data-nzrelay="study"'+(why||!S.alive?' disabled':'')+'>Learn '+esc(t.node.name)+'</button>'+(why?'<div class="muted">'+esc(why)+'</div>':'');
    }
    return h+'</div>';
  }
  var previous=mnClanHTML;mnClanHTML=function(){return panel()+previous.apply(this,arguments);};
  if(typeof document!=='undefined')document.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('[data-nzrelay]');
    if(!b||modalOn||tab!=='blood')return;
    e.stopPropagation();
    var k=b.getAttribute('data-nzrelay');
    if(k==='study'?study():run(k))render();
  },true);
  if(window.SL_DEBUG)window.nzRelayTest={panel:panel,run:run,study:study};
})();
