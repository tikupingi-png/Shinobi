/* ---------- warfoes.js: named enemies per war and front, young versions, player front choice, Met records + memory ----------
   Inlined into game.js by the bundler (WFOE placeholder, after CANONAGE). Shares S, log, queueModal, fight, genEnemy, missionSuccess, injure, addMerit, curYear,
   TL, CHAR, D, CLAN, vname, RANK_IDX, canonAlive, npc, KS (Kill or Spare), CA (canon-age), and from wars.js: wQ, wFight, wEvent, wHurt, wBase, wEff.
   Wraps (no edits to wars.js / combat.js / killspare.js bodies): wEvent (the yearly war event becomes ONE front-choice modal), ksKill / ksSpare (record the outcome),
   newCombat (adds the "you again" line to the fight log), peopleTab (War foes card).
   State (all optional, old saves load as-is): S.wf = {v:1, met:{foeId:{n,v,w,y,out,rel,fights,front,t}}, last:{y,f}}.
   Foes: canon characters (cid, real birth/death from TL, CA age curve) plus a small table of canon fighters the data lacks (own birth/death, approximate).
   Kage appear only inside their term, as rare "commander" encounters, and are spare-only. Killed foes never return (S.killed). */
var WF_FV=['village_konoha','village_iwa','village_kumo','village_kiri','village_suna','village_ame'];
var WF_FR={village_konoha:['Konoha front','the forests of Fire Country'],village_iwa:['Iwa front','the mountain passes and Kannabi Bridge'],village_kumo:['Kumo front','the lightning-lit highlands'],
  village_kiri:['Kiri front','the fog-bound coast'],village_suna:['Suna front','the dunes of the Wind Country'],village_ame:['Ame front','the rain-soaked marshes']};
var WF_RISK={ww1:{village_kumo:2,village_konoha:2},ww2:{village_iwa:2,village_konoha:2},ww3:{village_iwa:2,village_konoha:2}};
var WF_WARS={ww1:['village_iwa','village_kumo','village_kiri','village_suna','village_ame'],ww2:['village_iwa','village_kumo','village_kiri','village_suna','village_ame'],ww3:['village_iwa','village_kumo','village_kiri','village_suna','village_ame']};
/* Kage / leader terms on the year scale: [title, from, to, id] */
var WF_KAGE={village_konoha:[['First Hokage',0,26,'char_hashirama_senju'],['Second Hokage',27,32,'char_tobirama_senju'],['Third Hokage',33,60,'char_hiruzen_sarutobi'],['Fourth Hokage',61,62,'char_minato_namikaze']],
  village_iwa:[['First Tsuchikage',0,16,'char_ishikawa_tsuchikage'],['Second Tsuchikage',17,32,'char_mu_tsuchikage'],['Third Tsuchikage',33,98,'char_onoki_tsuchikage']],
  village_kumo:[['First Raikage',0,15,'char_first_raikage'],['Second Raikage',16,32,'char_second_raikage'],['Third Raikage',33,59,'char_third_raikage'],['Fourth Raikage',60,999,'char_a_yotsuki']],
  village_suna:[['First Kazekage',0,12,'char_reto_kazekage'],['Second Kazekage',13,24,'char_shamon_kazekage'],['Third Kazekage',25,57,'char_third_kazekage'],['Fourth Kazekage',58,75,'char_rasa_kazekage']],
  village_kiri:[['First Mizukage',0,15,'char_byakuren_mizukage'],['Second Mizukage',16,32,'char_gengetsu_hozuki'],['Third Mizukage',33,60,'char_third_mizukage'],['Fourth Mizukage',61,76,'char_yagura_karatachi']],
  village_ame:[['Leader of Amegakure',35,63,'char_hanzo_ame']]};
var WF_CLANS={village_konoha:['Hyūga','Uchiha','Nara','Akimichi','Yamanaka','Aburame'],village_iwa:['Kamizuru','Akatsuchi'],village_kumo:['Yotsuki','Nii'],
  village_kiri:['Yuki','Kaguya','Hōzuki','Hoshigaki'],village_suna:['Sabaku','Akasuna'],village_ame:['Fūma','Kurosuki']};
var WF_ALL=[],WF_BY={};
/* row: id, name, village, tier, born, died, opts {w:'123' wars, nat, x: flavour, fam: famous, prot, rum} — id starting char_ takes name/born/died/tier from the data */
function wfRow(id,n,v,t,b,d,o){var f={id:id,n:n,v:v,t:t,b:b,d:d,o:o||{}};if(id.indexOf('char_')===0){if(CHAR[id]){f.cid=id;f.n=CHAR[id].name;f.v=v||CHAR[id].village;f.t=CHAR[id].tier;}else if(f.o.lazy){f.cid=id;}else return;}
  if(id.indexOf('char_')===0&&!f.o.lazy&&(!CHAR[id]||!TL[id]))return;WF_ALL.push(f);WF_BY[id]=f;}
(function(){var I='village_iwa',K='village_kumo',M='village_kiri',U='village_suna',A='village_ame',H='village_konoha';
 wfRow('char_ishikawa_tsuchikage',0,I);wfRow('char_mu_tsuchikage',0,I,0,0,0,{x:'Mū the Dust-style master vanishes pieces of the line with a single gesture.'});
 wfRow('char_onoki_tsuchikage',0,I,0,0,0,{nat:['earth','wind'],fam:1,rum:1,x:'Ōnoki floats over the border and turns outposts to dust.'});
 wfRow('char_kitsuchi',0,I,0,0,0,{nat:['earth']});wfRow('char_kurobachi_kamizuru',0,I,0,0,0,{x:'A cloud of Kamizuru wasps rolls over the ridge.'});wfRow('char_suzumebachi_kamizuru',0,I);wfRow('char_kurotsuchi',0,I);
 wfRow('char_second_raikage',0,K,0,0,0,{nat:['lightning'],x:'The Second Raikage storms the line in a cloak of lightning.'});
 wfRow('char_third_raikage',0,K,0,0,0,{nat:['lightning'],fam:1});wfRow('char_a_yotsuki',0,K,0,0,0,{nat:['lightning']});
 wfRow('char_kinkaku',0,K,0,0,0,{nat:['lightning'],fam:1,x:'Kinkaku of Kumo’s Gold and Silver Brothers carries a treasure-tool and a grin.'});
 wfRow('char_ginkaku',0,K,0,0,0,{nat:['lightning'],x:'Ginkaku, the Silver Brother, covers his brother with sealing tools.'});
 wfRow('char_killer_b',0,K,0,0,0,{nat:['lightning','water'],x:'Killer B raps his way through the line, eight swords swinging.'});
 wfRow('char_gengetsu_hozuki',0,M,0,0,0,{nat:['water'],x:'The Second Mizukage’s mist rolls in and the ground goes quiet.'});
 wfRow('char_third_mizukage',0,M,0,0,0,{nat:['water']});wfRow('char_yagura_karatachi',0,M,0,0,0,{nat:['water'],x:'Yagura, still a boy, wears the Three-Tails like a second skin.'});
 wfRow('char_mangetsu_hozuki',0,M,0,0,0,{nat:['water']});wfRow('char_mei_terumi',0,M,0,0,0,{nat:['fire','water']});wfRow('char_kisame_hoshigaki',0,M,0,0,0,{nat:['water']});
 wfRow('char_jinin_akebino',0,M,0,0,0,{nat:['wind']});wfRow('char_fuguki_suikazan',0,M,0,0,0,{nat:['water']});
 wfRow('char_kushimaru_kuriarare',0,M,0,0,0,{nat:['lightning']});wfRow('char_jinpachi_munashi',0,M,0,0,0,{nat:['lightning']});
 wfRow('char_ameyuri_ringo',0,M,0,0,0,{nat:['lightning']});
 wfRow('char_shamon_kazekage',0,U,0,0,0,{nat:['wind','earth'],x:'The Second Kazekage’s iron sand rakes the field.'});
 wfRow('char_third_kazekage',0,U,0,0,0,{nat:['earth','lightning'],fam:1});wfRow('char_rasa_kazekage',0,U,0,0,0,{nat:['earth']});wfRow('char_ebizo',0,U);
 wfRow('char_pakura',0,U,0,0,0,{nat:['fire','wind'],fam:1,x:'Pakura of the Sand lets her Scorch Release roll across the dunes.'});
 wfRow('char_chiyo',0,U,0,0,0,{nat:['wind'],fam:1,x:'Chiyo of the Red Sand works her puppets from behind the dunes.'});
 wfRow('char_sasori',0,U,0,0,0,{nat:['earth'],x:'Sasori, a young puppeteer, steps out with a cloak of hidden blades.'});
 wfRow('char_hanzo_ame',0,A,0,0,0,{nat:['water'],fam:1});wfRow('char_nagato_uzumaki',0,A);
 wfRow('char_konan',0,A,0,0,0,{x:'Konan, a rain orphan, scatters a storm of paper.'});wfRow('char_yahiko',0,A,0,0,0,{});
 wfRow('char_hashirama_senju',0,H,0,0,0,{nat:['water','earth'],x:'The First Hokage’s wood lifts the forest itself.'});wfRow('char_tobirama_senju',0,H,0,0,0,{nat:['water'],x:'Tobirama Senju strikes with water and speed.'});
 wfRow('char_hiruzen_sarutobi',0,H,0,0,0,{nat:['fire','earth'],fam:1});wfRow('char_sakumo_hatake',0,H,0,0,0,{fam:1});wfRow('char_danzo_shimura',0,H);
 wfRow('char_jiraiya',0,H);wfRow('char_tsunade_senju',0,H);wfRow('char_orochimaru',0,H);
 wfRow('char_dan_kato',0,H,0,0,0,{nat:['fire'],x:'Dan Katō, calm and steady, holds a position no one thought defensible.'});
 wfRow('char_minato_namikaze',0,H,0,0,0,{fam:1});wfRow('char_kakashi_hatake',0,H);wfRow('char_fugaku_uchiha',0,H);wfRow('char_kushina_uzumaki',0,H);wfRow('char_obito_uchiha',0,H);wfRow('char_rin_nohara',0,H);wfRow('char_shikaku_nara',0,H);
 var _wfAl={wf_second_raikage:'char_second_raikage',wf_kinkaku:'char_kinkaku',wf_ginkaku:'char_ginkaku',wf_killer_b:'char_killer_b',wf_second_mizukage:'char_gengetsu_hozuki',wf_third_mizukage:'char_third_mizukage',wf_yagura:'char_yagura_karatachi',wf_jinin:'char_jinin_akebino',wf_fuguki:'char_fuguki_suikazan',wf_kushimaru:'char_kushimaru_kuriarare',wf_jinpachi:'char_jinpachi_munashi',wf_ameyuri:'char_ameyuri_ringo',wf_second_kazekage:'char_shamon_kazekage',wf_pakura:'char_pakura',wf_chiyo:'char_chiyo',wf_sasori:'char_sasori',wf_konan:'char_konan',wf_yahiko:'char_yahiko',wf_dan:'char_dan_kato',wf_ebizo:'char_ebizo'};Object.keys(_wfAl).forEach(function(k){if(WF_BY[_wfAl[k]])WF_BY[k]=WF_BY[_wfAl[k]];});
})();
/* ---- age profile (same stages and curve as canonage.js; cid foes read the CA helper) ---- */
var WF_CAP={child:0,student:0,genin:1,chunin:2,jonin:3,peak:4,elder:4},WF_PRES={D:0.85,C:0.92,B:0.97,A:1.03,S:1.08},WF_PTS=[[0,0.03],[6,0.1],[12,0.3],[15,0.45],[20,0.7],[27,1],[60,1],[75,0.85],[95,0.65]];
function wfCurve(a){if(a<=0)return 0.03;for(var i=1;i<WF_PTS.length;i++){var p=WF_PTS[i-1],q=WF_PTS[i];if(a<=q[0])return p[1]+(q[1]-p[1])*(a-p[0])/(q[0]-p[0]);}return 0.65;}
function wfBorn(f){return f.cid&&TL[f.cid]?TL[f.cid][0]:f.b;}function wfDied(f){return f.cid&&TL[f.cid]?TL[f.cid][1]:f.d;}
function wfRaw(f){if(f.cid&&CHAR[f.cid]){var r=window.CA&&CA.raw?CA.raw(f.cid):null;return r?r.tier:CHAR[f.cid].tier;}return f.t;}
function wfPeak(t){return {S:30,A:27,B:25}[t]||22;}
function wfStageOf(a,t){return a<6?'child':a<12?'student':a<15?'genin':a<20?'chunin':a<wfPeak(t)?'jonin':a<=60?'peak':'elder';}
function wfKageAt(v,y){var hit=null;try{if(v===S.village&&window.P4&&P4.playerKage&&P4.playerKage(v))return null;}catch(e){}
  (WF_KAGE[v]||[]).forEach(function(k){if(y>=k[1]&&y<=k[2]&&WF_BY[k[3]])hit={title:k[0],from:k[1],to:k[2],id:k[3]};});
  if(hit&&typeof whDiv==='function'&&whDiv(v)){var g=kageOf(v,y);if(!g||!g.c||g.c.id!==hit.id)return null;}
  /* v0.5.31: in your own village the Kage is whoever holds the seat in your save */
  try{if(hit&&v===S.village&&y===curYear()&&S.pol&&S.pol.seat&&!S.pol.seat.player&&S.pol.seat.id!==hit.id)return null;}catch(e){}return hit;}
function wfKilled(f,y){var yr=(y==null?curYear():y),d=S&&S.killed?S.killed[f.id]:null;if(d!=null&&yr>=d)return true;if(f.cid&&f.cid!==f.id&&S&&S.killed&&S.killed[f.cid]!=null&&yr>=S.killed[f.cid])return true;return false;}
function wfAlive(f,y){var b=wfBorn(f),d=wfDied(f);if(y<b||y>d)return false;if(wfKilled(f,y))return false;if(f.cid&&TL[f.cid])return canonAlive(f.cid,y);return true;}
/* profile of foe f in year y: age, stage, rank title, tier, power 0-1, strength multiplier, whether they can fight */
function wfProf(f,y){y=y==null?curYear():y;var a=y-wfBorn(f),rt=wfRaw(f),st=wfStageOf(a,rt),idx=Math.min(Math.max(0,'DCBAS'.indexOf(rt)),WF_CAP[st]),tier='DCBAS'.charAt(idx),
  pw=f.cid&&window.CA&&CA.power?CA.power(f.cid,y):wfCurve(a),kg=null;
  for(var v in WF_KAGE){(WF_KAGE[v]||[]).forEach(function(k){if(k[3]===f.id){if(y>=k[1]&&y<=k[2]&&wfKageAt(v,y))kg=k[0];}});}
  var ex=null;for(var v2 in WF_KAGE){(WF_KAGE[v2]||[]).forEach(function(k){if(k[3]===f.id&&y>k[2]&&!kg){if(S&&S.pol&&S.pol.seat&&S.pol.seat.id===f.id&&v2===S.village&&y===curYear())kg=k[0];else ex=k[0];}});}
  var title=kg||(ex&&a>=20?'Former '+ex:(st==='child'?'Child':st==='student'?'Academy student':st==='genin'?'Genin':st==='chunin'?'Chūnin':'Jōnin'));
  var m=Math.max(0.4,Math.min(1.35,WF_PRES[tier]*(0.6+0.4*pw)*(kg?1.05:1)));
  return {age:a,stage:st,tier:tier,power:pw,title:title,kage:kg,m:m,fight:a>=12&&y>=wfBorn(f)&&y<=wfDied(f)};}
function wfWarOK(f,w){return !f.o.w||f.o.w.indexOf(w.id.charAt(2))>=0;}
function wfFoeList(w,fv,y,incKage){var L=[];WF_ALL.forEach(function(f){if(f.v!==fv||!wfWarOK(f,w)||!wfAlive(f,y))return;var p=wfProf(f,y);if(!p.fight)return;if(p.kage&&!incKage)return;L.push({f:f,p:p});});return L;}
function wfKageFoe(w,fv,y){var k=wfKageAt(fv,y);if(!k)return null;var f=WF_BY[k.id];if(!f||!wfAlive(f,y))return null;var p=wfProf(f,y);return p.fight?{f:f,p:p}:null;}
function wfClanHead(w,fv,y){var cl=(WF_CLANS[fv]||[]).slice();while(cl.length){var c=cl.splice(Math.floor(R()*cl.length),1)[0],id='wf_ch_'+w.id+'_'+c;
  if(S.killed&&S.killed[id]!=null)continue;var f=WF_BY[id];if(!f){f={id:id,n:'Clan head of the '+c+' clan',v:fv,t:'A',b:w.s-34,d:w.e+20,o:{ch:1}};WF_BY[id]=f;}return {f:f,p:wfProf(f,y)};}return null;}
function wfGeneric(fv){var rk='Frontline shinobi';return {f:{id:'',n:rk+' of '+vname(fv),v:fv,generic:1,o:{}},p:null,generic:1};}
/* ---- state, memory ---- */
function wfEnsure(s){s=s||S;if(!s)return s;if(!s.wf||typeof s.wf!=='object'||Array.isArray(s.wf))s.wf={};var w=s.wf;w.v=1;if(!w.met||typeof w.met!=='object'||Array.isArray(w.met))w.met={};
  Object.keys(w.met).forEach(function(k){var r=w.met[k];if(!r||typeof r!=='object'){delete w.met[k];return;}r.fights=Math.max(0,Number(r.fights)||0);r.y=Number(r.y)||0;if(typeof r.n!=='string')r.n=k;if(s.killed&&s.killed[k]!=null&&r.out!=='killed'){r.out='killed';r.rel='';}});return s;}
function wfRec(id){wfEnsure();return S.wf.met[id]||null;}
function wfNote(F,w,y,fv,out,rel){var f=F.f;if(!f.id||F.generic)return null;wfEnsure();var m=S.wf.met,r=m[f.id];
  if(!r){r=m[f.id]={n:f.n,v:f.v,w:w.id,y:y,out:out,rel:rel||'',fights:0,front:fv,t:F.p?F.p.title:''};var ks=Object.keys(m);if(ks.length>60){ks.sort(function(a,b){return m[a].y-m[b].y;});delete m[ks[0]];}}
  r.fights++;r.w=w.id;r.y=y;r.out=out;if(rel)r.rel=rel;r.t=F.p?F.p.title:r.t;r.front=fv;S.wf.last={y:y,f:f.id};
  if(f.cid&&CHAR[f.cid]&&typeof charMeetable==='function'&&charMeetable(CHAR[f.cid],y)){var n=npc(f.cid);if(!n.mt){n.met=1;n.mt={how:'fought in the '+WARBY[w.id],y:y};if(!(n.rel>0))n.rel=0;}}
  return r;}
var WARBY={ww1:'First Shinobi World War',ww2:'Second Shinobi World War',ww3:'Third Shinobi World War'};
function wfLine(r){if(!r||r.out==='killed')return '';var wn=WARBY[r.w]||'the war',y=r.y;
  if(r.out==='ally')return 'You fought beside '+r.n+' in the '+wn+' (year '+y+').';
  if(r.rel==='grudge')return 'You again — the one from year '+y+' of the '+wn+'. I have not forgotten.';
  if(r.rel==='respect')return 'You again. You spared me in year '+y+' of the '+wn+'. I will not hold back, but I will not hate you.';
  return 'You again — the one from year '+y+' of the '+wn+'. Let us finish what we started.';}
function wfTweak(en,r){if(!r||r.out==='killed'||r.out==='ally')return;
  if(r.rel==='grudge'){en.lv=Math.max(1,Math.ceil(en.lv*1.06));en.dmgBonus=(en.dmgBonus||0)+0.04;en.statBias={ninjutsu:4,taijutsu:4,speed:3};en.wfMood='grudge';}
  else if(r.rel==='rival'){en.lv=Math.max(1,Math.ceil(en.lv*1.03));en.statBias={taijutsu:2,speed:2};en.wfMood='rival';}
  else if(r.rel==='respect'){en.dmgBonus=(en.dmgBonus||0)-0.03;en.wfMood='respect';}}
/* ---- building the enemy ---- */
function wfEnemy(F,w,fv,y,risk){var rk=(F.p&&F.p.tier)||(risk>1?'A':'B'),g=genEnemy(rk,F.generic?{village:fv,strict:1}:{generic:1}),f=F.f;
  if(F.generic){if(!g.canon)g.name=(g.tough?'Veteran ':'')+f.n;return g;}
  var p=F.p,m=p.m*(risk>1?1.05:1),en=g;en.name=f.n+' ('+vname(f.v).replace(/gakure/,'')+', '+p.title+')';en.tough=false;
  en.lv=Math.max(1,Math.round(g.lv*m));en.base=Math.max(8,Math.round(g.base*(0.75+0.25*m)));en.tier=p.tier;en.wf=f.id;en.wfm=Math.round(m*100)/100;en.__ca=1; // __ca: strength is already age-scaled here, skip canonage's second pass
  /* no canon tech lists: they out-damage the game's own enemy tiers (a canon Hiruzen won 0/100), so moves come from the tier pool; strength = tier baseline × age/tier factor */
  if(f.cid&&CHAR[f.cid]){en.cid=f.cid;en.kg=(CHAR[f.cid].kg||[]).slice();
    if(p.age>=17&&window.MKU&&MKU.canon){try{var mk=MKU.canon(f.cid);if(mk&&mk.length)en.mku=mk;}catch(e){}}}
  if(f.o.nat)en.nat=f.o.nat.slice(0,2);
  return en;}
function wfRisk(w,fv){return (WF_RISK[w.id]&&WF_RISK[w.id][fv])||1;}
function wfMission(w,F,fv,y,risk,why,tf){
  var en=wfEnemy(F,w,fv,y,risk),rk=en.tier,f=F.f,rec=f.id?wfRec(f.id):null,line=rec?wfLine(rec):'';
  if(rec)wfTweak(en,rec);
  if(tf){en.lv=Math.max(1,Math.ceil(en.lv*1.15));en.dmgBonus=(en.dmgBonus||0)+0.05;}
  log('🗺️ '+WF_FR[fv][0]+': '+(F.generic?'a skirmish with '+f.n+'.':(f.o.x||(typeof wFoeText==='function'&&f.cid?wFoeText(CHAR[f.cid],y):f.n+' leads the attack.'))),'info');
  if(line)log('💬 '+f.n+': “'+line+'”','info');
  var spec={kind:'mission',title:'⚔️ War mission — '+en.name,enemy:en,lethal:true,deathChance:tf?0:0.03+0.02*(risk-1)+(F.kage?0.02:0),wfLine:line?f.n+': “'+line+'”':'',spareOnly:!!(F.p&&F.p.kage),
    onEnd:function(res){if(!S.alive)return;
      if(f.id&&!F.generic)wfNote(F,w,y,fv,res==='win'?'won':res==='lose'?'lost':res==='flee'?'fled':'draw',res==='win'?'grudge':'rival');
      wmNudge(fv,tf?(res==='win'?15:res==='lose'?-10:-5):res==='win'?7+(risk>1?2:0):res==='lose'?-6:-3,tf?(res==='win'?'you took the field and won':res==='lose'?'you took the field and lost':'you took the field and had to pull back'):res==='win'?'you won there'+(f.id&&!F.generic?' against '+f.n:''):res==='lose'?'you were beaten there':'you could not hold there');
      if(res==='win'){missionSuccess(rk);S.rep+=2+(risk>1?1:0)+(F.p&&F.p.kage?3:0);if(F.p&&F.p.kage)addMerit(2);log('⚔️ War mission won for your village ('+w.n+').','good');}
      else{injure(pickA(['deep cut','broken arm','cracked ribs','chakra exhaustion']),1,ri(8,20));wHurt(15+(risk>1?5:0));log('⚔️ The war mission went badly. You barely made it back.','bad');}
      if(tf&&S.alive)wmAway(w,y,fv,res);}};
  var frontWar=wtWar('c:'+w.id);
 if(frontWar)wdBattleLine(frontWar,fv,function(field){spec.title=field[0]+' · '+field[7]+' — '+en.name;wFight(spec);});
 else wFight(spec);
 return spec;}
/* choose the opponent on a front this year: a remembered foe, a named fighter, a clan head, a generic; a Kage only rarely */
function wfPick(w,fv,y){var kg=wfKageFoe(w,fv,y);
  if(kg&&RANK_IDX[S.rank]>=3&&R()<0.1&&!wfKilled(kg.f,y))return {f:kg.f,p:kg.p,kage:1};
  var L=wfFoeList(w,fv,y,false),ch=wfClanHead(w,fv,y),pool=[];
  L.forEach(function(F){var r=wfRec(F.f.id),wt=F.f.o.fam?2.5:2;if(r&&r.out!=='killed'){wt+=r.rel==='grudge'?4:r.rel==='rival'?3:1;}pool.push([F,wt]);});
  if(ch)pool.push([ch,1.2]);pool.push([wfGeneric(fv),1]);
  var tot=0;pool.forEach(function(x){tot+=x[1];});var t=R()*tot,pick=pool[0][0];for(var i=0;i<pool.length;i++){t-=pool[i][1];if(t<=0){pick=pool[i][0];break;}}return pick;}
function wfFronts(w){var own=S.village;return (WF_WARS[w.id]||[]).concat(['village_konoha']).filter(function(v,i,a){return a.indexOf(v)===i&&v!==own;});}
function wfAllies(w,y){var L=[];WF_ALL.forEach(function(f){if(f.v!==S.village||!wfWarOK(f,w)||!wfAlive(f,y))return;var p=wfProf(f,y);if(p.fight)L.push({f:f,p:p});});
  L.sort(function(a,b){return ('DCBAS'.indexOf(b.p.tier)-'DCBAS'.indexOf(a.p.tier))||(b.p.kage?1:0)-(a.p.kage?1:0);});return L.slice(0,3);}
function wfRumours(w,y,fv){var out=[];WF_ALL.forEach(function(f){if(f.v!==fv||!f.o.rum||!wfAlive(f,y))return;var a=y-wfBorn(f);if(a>=2&&a<12)out.push(f.n+', age '+a+', is already whispered about in '+vname(fv)+'.');});return out;}
function wfIsLeader(){try{if(S.village&&window.P4&&P4.playerKage&&P4.playerKage(S.village))return 'Kage';}catch(e){}if(S.rank==='kage')return 'Kage';if(S.anbu&&(S.anbu.rank>=3||(S.posts&&S.posts.indexOf('anbu_cmdr')>=0)))return 'Commander';return '';}
function wfSeekList(w,y){var fr=wfFronts(w),out=[];wfEnsure();
  Object.keys(S.wf.met).forEach(function(id){var r=S.wf.met[id],f=WF_BY[id];if(!f||r.out==='killed'||r.out==='ally'||fr.indexOf(f.v)<0||!wfWarOK(f,w)||!wfAlive(f,y))return;var p=wfProf(f,y);if(!p.fight||p.kage)return;out.push({F:{f:f,p:p},r:r});});
  out.sort(function(a,b){var o={grudge:3,rival:2,respect:1};return (o[b.r.rel]||0)-(o[a.r.rel]||0)||b.r.y-a.r.y;});return out.slice(0,2);}
function wfHeard(w,y){var fr=wfFronts(w),best=null;wfEnsure();
  fr.forEach(function(v){wfFoeList(w,v,y,false).forEach(function(F){if(!F.f.o.fam||S.wf.met[F.f.id])return;if(!best||'DCBAS'.indexOf(F.p.tier)>'DCBAS'.indexOf(best.p.tier))best=F;});});return best;}
function wfAfterChoose(w,y,fv){var al=wfAllies(w,y);if(!al.length||R()>=0.6)return;var A=al[Math.floor(R()*al.length)];wfEnsure();
  var m=S.wf.met;if(!m[A.f.id]){m[A.f.id]={n:A.f.n,v:A.f.v,w:w.id,y:y,out:'ally',rel:'respect',fights:0,front:fv,t:A.p.title};
    if(A.f.cid&&typeof charMeetable==='function'&&charMeetable(CHAR[A.f.cid],y)){var n=npc(A.f.cid);if(!n.mt){n.met=1;n.mt={how:'fought beside them in the '+WARBY[w.id],y:y};n.rel=Math.max(n.rel||0,ri(8,18));}}
    log('🤝 You fought beside '+A.f.n+' ('+A.p.title+') on the '+WF_FR[fv][0]+'.','good');}}
function wfGo(w,y,fv,F,risk,tf){wfEnsure();S.wf.last={y:y,f:F?F.f.id:''};
  try{var kb=wfKageFoe(w,fv,y);if(kb&&window.WM&&WM.kageBoss)WM.kageBoss(fv,kb,{war:w.id,year:y});}catch(e){}
  if(risk>1)addMerit(1);var P=F||wfPick(w,fv,y);wfAfterChoose(w,y,fv);wfMission(w,P,fv,y,risk,F?'seek':'front',tf);}
/* ---- war map (S.wmap): front strength 0-100 per front (100 = your side winning); drifts yearly, moved by your actions ----
   State (old saves load as-is): S.wmap={v:1,war:id,s:{village:n},base:{..},prev:{..},why:{village:[text]},shown:{..},y:lastStepYear,done:0,last:{war,winner,avg,y}} */
function wmLabel(n){return n>=60?'Winning':n>=40?'Holding':n>=20?'Losing':'Collapsing';}
function wmCls(n){return n>=60?'wm-w':n>=40?'wm-h':n>=20?'wm-l':'wm-c';}
function wmCopy(o){var c={};for(var k in o)c[k]=o[k];return c;}
function wmShort(v){return (WF_FR[v]?WF_FR[v][0]:String(v)).replace(/ front$/,'');}
function wmEnsure(w){if(!S||!w)return null;var m=S.wmap,fr=wfFronts(w);
  if(!m||typeof m!=='object'||Array.isArray(m)||m.war!==w.id){var last=m&&typeof m==='object'?m.last:null;m=S.wmap={v:1,war:w.id,s:{},base:{},prev:{},why:{},shown:{},y:0,done:0,last:last||null};}
  m.v=1;['s','base','prev','why','shown'].forEach(function(k){if(!m[k]||typeof m[k]!=='object'||Array.isArray(m[k]))m[k]={};});
  fr.forEach(function(v){var n=Number(m.s[v]);if(!isFinite(n))n=clamp(50+ri(-8,8),0,100);m.s[v]=clamp(Math.round(n),0,100);if(!isFinite(Number(m.base[v])))m.base[v]=m.s[v];if(!isFinite(Number(m.prev[v])))m.prev[v]=m.s[v];if(!Array.isArray(m.why[v]))m.why[v]=[];if(!Array.isArray(m.shown[v]))m.shown[v]=[];});
  Object.keys(m.s).forEach(function(v){if(fr.indexOf(v)<0){delete m.s[v];delete m.base[v];delete m.prev[v];delete m.why[v];delete m.shown[v];}});return m;}
function wmCur(){if(!S||!S.alive||typeof SLWars==='undefined')return null;var w=SLWars.at(curYear());return w&&w.id?w:null;}
function wmNudge(v,d,why){var w=wmCur();if(!w)return;var m=wmEnsure(w);if(!m||m.done||m.s[v]==null)return;m.s[v]=clamp(Math.round(m.s[v]+d),0,100);if(why&&m.why[v].length<3&&m.why[v].indexOf(why)<0)m.why[v].push(why);}
/* once per war year, before the yearly event: a small random drift, then the snapshot the modal compares against */
function wmStep(w,y){var m=wmEnsure(w);if(!m||m.y===y)return m;var fresh=!m.y;m.prev=wmCopy(fresh?m.s:m.base);
  if(!fresh)Object.keys(m.s).forEach(function(v){var d=ri(-3,3);m.s[v]=clamp(m.s[v]+d,0,100);if(d&&!m.why[v].length)m.why[v].push('the lines shifted');});
  m.shown=m.why;m.why={};Object.keys(m.s).forEach(function(v){m.why[v]=[];});m.base=wmCopy(m.s);m.y=y;m.done=0;return m;}
function wmSummary(m){var o=[];Object.keys(m.s).forEach(function(v){var d=m.s[v]-(m.prev[v]!=null?m.prev[v]:m.s[v]);if(d===0)return;var w=(m.shown[v]||[])[0];o.push(wmShort(v)+' '+(d>0?'▲':'▼')+Math.abs(d)+(w?' ('+w+')':''));});
  return o.length?'Since last year: '+o.join('; ')+'.':'Since last year: the lines have barely moved.';}
function wmHTML(w){var m=wmEnsure(w);if(!m)return '';var h='<div class="wmap"><div class="wm-t">War map</div>';
  wfFronts(w).forEach(function(v){var n=m.s[v],c=wmCls(n);h+='<div class="wm-row"><span class="wm-v">'+esc(wmShort(v))+'</span><span class="wm-bar" role="img" aria-label="'+esc(wmShort(v)+' '+n+' of 100')+'"><i class="'+c+'" style="width:'+Math.max(3,n)+'%"></i></span><span class="wm-lb '+c+'">'+wmLabel(n)+' '+n+'</span></div>';});
  return h+'<div class="wm-sh">'+esc(wmSummary(m))+'</div></div>';}
function wmFinish(){if(!S||!S.wmap||S.wmap.done||!S.wmap.war||!S.wmap.y)return;var m=S.wmap,ks=Object.keys(m.s);if(!ks.length)return;var tot=0;ks.forEach(function(k){tot+=m.s[k];});var avg=Math.round(tot/ks.length);
  var win=avg>=55?'win':avg<=45?'loss':'draw',nm=WARBY[m.war]||'war';m.done=1;m.last={war:m.war,winner:win,avg:avg,y:m.y};
  log('🗺️ The '+nm+' is decided on the map: '+(win==='win'?'your side comes out ahead':win==='loss'?'your side comes out behind':'neither side gains the upper hand')+' (front average '+avg+'/100).',win==='win'?'good':win==='loss'?'bad':'info');
  try{window.WM&&WM.onWarEnd&&WM.onWarEnd({war:m.war,winner:win,fronts:wmCopy(m.s),year:m.y});}catch(e){}}
/* ---- Kage "take the field" (S.ttf): a collapsing front lets the Kage fight it personally (+15 win / -10 loss), at the price of an open village ----
   State (optional, old saves load as-is): S.ttf={v:1,n:times,away:[{y,front,ev}],scroll:{y,rec:0|1|-1}} */
function ttfEnsure(){if(!S)return null;var t=S.ttf;if(!t||typeof t!=='object'||Array.isArray(t))t=S.ttf={};t.v=1;t.n=Math.max(0,Number(t.n)||0);if(!Array.isArray(t.away))t.away=[];t.away=t.away.slice(-12);
  if(t.scroll&&(typeof t.scroll!=='object'||Array.isArray(t.scroll)))t.scroll=null;if(t.scroll){t.scroll.y=Number(t.scroll.y)||0;t.scroll.rec=t.scroll.rec===1?1:t.scroll.rec===-1?-1:0;}return t;}
function ttfFlag(n){try{if(typeof spFlag==='function')spFlag(n);else{S.story=S.story||{};S.story.flags=S.story.flags||{};S.story.flags[n]=curYear();}}catch(e){}}
function ttfClan(){var ids=Object.keys(typeof CLAN==='object'?CLAN:{}).filter(function(c){return c!=='clanless';});return ids.length?pickA(ids):S.clan;}
/* the village is open while the Kage is away: ~50% one event; a badly lost fight can kill the Kage on the field */
function wmAway(w,y,fv,res){if(!S||!S.alive)return null;var t=ttfEnsure(),fr=WF_FR[fv][0],ev=null;
  if(res==='lose'&&R()<(S.health<40?0.3:0.12)){ev='death';t.away.push({y:y,front:fv,ev:ev});
    log('☠️ The '+WF_FR[fv][0]+' breaks over you. The Kage falls on the field in the '+w.n+'.','bad');
    var k=VILLAGES&&VILLAGES[S.village]?VILLAGES[S.village].kage:'Kage';die('Fell on the field as '+k+' ('+fr+', '+w.n+')');return ev;}
  if(R()>=0.5){log('🏯 While you took the field the village held. No one dared move against it.','good');return null;}
  ev=pickA(['sneak','council','defect','scroll']);t.away.push({y:y,front:fv,ev:ev});
  if(ev==='sneak'){var lost=null;S.family.forEach(function(f){if(!lost&&f.alive&&!f.cc&&f.age>=16&&f.age<=60&&R()<0.3){f.alive=false;lost=f;}});wStanding(-6);wHurt(8);
    log('🚨 Sneak attack! With you on the '+fr+', enemy shinobi slipped past the walls and struck the village. Standing falls.'+(lost?' Your '+String(lost.role||'relative').toLowerCase()+' '+lost.name+' was killed.':''),'bad');}
  else if(ev==='council'){S.rep=Math.max(0,S.rep-4);wStanding(-4);try{window.KP&&KP.onDecision&&KP.onDecision(S.clan,-6,'council power grab while the Kage was away');}catch(e){}
    log('🏛️ Power grab! The council seized the reins while you were away on the '+fr+'. Your influence drops.','bad');}
  else if(ev==='defect'){var c=ttfClan();try{window.KP&&KP.onDecision&&KP.onDecision(c,-12,'resented the Kage leaving the village open');}catch(e){}
    if(c===S.clan&&typeof S.clanStanding==='number')S.clanStanding=Math.max(0,S.clanStanding-5);
    log('🚪 The '+cname(c)+' clan is furious that the village was left open and its loyalty to you drops. Some of its shinobi talk of leaving.','bad');}
  else{t.scroll={y:y,rec:0};ttfFlag('scroll_stolen');log('📜 Theft! A thief slipped into the Kage’s tower while you were on the '+fr+' and took the forbidden scroll. It is out there somewhere.','bad');}
  return ev;}
function ttfYear(){if(!S||!S.alive||!S.ttf)return;var t=ttfEnsure(),sc=t.scroll;if(!sc||sc.rec||curYear()<=sc.y)return;
  if(R()<0.3){sc.rec=1;ttfFlag('scroll_recovered');S.rep+=3;wStanding(3);log('📜 Your agents recovered the forbidden scroll. The theft is undone.','good');}
  else if(curYear()-sc.y>=6){sc.rec=-1;log('📜 The forbidden scroll was never recovered. Its secrets are out in the world.','bad');}}
function wmTaker(w,y){var out=[];if(wfIsLeader()!=='Kage')return out;var m=wmEnsure(w);if(!m)return out;wfFronts(w).forEach(function(v){if(m.s[v]<20)out.push(v);});return out;}
/* who commands there on both sides, as in the War tab */
function wfCmd(w,v,nm){var r=null;try{r=window.FRONTLINE&&FRONTLINE.roster('c:'+w.id,v);}catch(e){if(window.SL_DEBUG)throw e;}
  if(!r||!r.us.cmd||!r.them.cmd)return nm?'; led by '+nm:'';return '\n   👑 '+r.us.cmd.n+' against '+r.them.cmd.n+(nm&&nm!==r.them.cmd.n?', and '+nm+' is there too':'');}
function wfFrontBuild(w,y,ps){
  wfEnsure();wmStep(w,y);var fr=wfFronts(w),lead=wfIsLeader(),ch=[],lines=[];
  fr.forEach(function(v){var k=wfKageFoe(w,v,y),rk=wfRisk(w,v),nm=k?k.f.n.replace(/ Gengetsu Hōzuki/,'').replace(/, the boy with the Three-Tails/,''):'';
    lines.push('• '+WF_FR[v][0]+': '+WF_FR[v][1]+wfCmd(w,v,nm)+(rk>1?' (risky)':''));});
  var al=wfAllies(w,y),rum=[];fr.forEach(function(v){rum=rum.concat(wfRumours(w,y,v));});
  var txt='Year '+y+' of the '+w.n+'. '+(lead?'As '+(lead==='Kage'?'Kage':'ANBU Commander')+' you may deploy yourself or direct the war from the war room. ':'Command wants to know where you will serve. ')+'Riskier fronts pay more merit.\n'+lines.join('\n')+
    (al.length?'\nOn our side: '+al.map(function(a){return a.f.n+' ('+a.p.title+')';}).join(', ')+'.':'')+(rum.length?'\nRumour: '+rum[0]:'');
  var tk=wmTaker(w,y);tk.forEach(function(v){ch.push({text:'⚔️ TAKE THE FIELD — '+WF_FR[v][0]+' is collapsing',fn:function(){var t=ttfEnsure();t.n++;log('⚔️ The '+WF_FR[v][0]+' is collapsing. You, the Kage, take the field yourself. The village is left open.','info');wfGo(w,y,v,null,3,true);}});});
  fr.forEach(function(v){var rk=wfRisk(w,v);ch.push({text:'🗺️ '+(lead?'Deploy to the ':'')+WF_FR[v][0]+(rk>1?' — riskier, +merit':''),fn:function(){wfGo(w,y,v,null,rk);}});});
  wfSeekList(w,y).forEach(function(x){ch.push({text:'🎯 Seek out '+x.F.f.n+(x.r.rel==='grudge'?' (grudge)':x.r.rel==='respect'?' (respect)':' (rival)'),fn:function(){wfGo(w,y,x.F.f.v,x.F,wfRisk(w,x.F.f.v));}});});
  var hd=wfHeard(w,y);if(hd)ch.push({text:'🎯 Hunt '+hd.f.n+' (heard of) — riskier',fn:function(){wfGo(w,y,hd.f.v,hd,2);}});
  ch.push({text:lead?'🏛️ Direct from the war room':'🛡️ Stay at the rear',fn:function(){wmRear(w,!!lead);S.rep+=1;if(typeof S.villageStanding==='number')S.villageStanding=clamp(S.villageStanding+1,0,100);log('🛡️ '+w.n+': you '+(lead?'directed the war from headquarters':'did your part away from the fighting')+'.','info');}});
  return {stillValid:()=>wCurrentOrder(w,y)&&wtCanAct()&&!!wtWar('c:'+w.id),title:'🗺️ Choose your front',tag:w.n,html:wmHTML(w)+(tk.length?'<div class="wm-tf">⚠️ The '+esc(tk.map(function(v){return WF_FR[v][0];}).join(' and the '))+' is collapsing. As Kage you can take the field yourself: a harder fight, but a win turns the front (+15) and a loss costs you (−10). While you are away the village is open to attack, theft and intrigue, and a badly lost fight can kill you.</div>':''),text:txt,choices:ch};}
function wmRear(w,lead){var m=wmEnsure(w);if(!m)return;if(lead){var lo=null;Object.keys(m.s).forEach(function(v){if(lo===null||m.s[v]<m.s[lo])lo=v;});if(lo)wmNudge(lo,3,'you reinforced it from HQ');}
  else Object.keys(m.s).forEach(function(v){wmNudge(v,-2,'no reinforcements from you');});}
function wfFrontModal(w,y,ps){if(typeof addMerit==='function')addMerit(1);wQ(wfFrontBuild(w,y,ps));}
/* ---- wiring ---- */
if(typeof wEvent==='function'&&!wEvent.wf){var wfEv0=wEvent;wEvent=function(w,y,ps){if(!S||!S.alive||RANK_IDX[S.rank]<2||!w||!w.id)return wfEv0.apply(this,arguments);try{return wfFrontModal(w,y,ps);}catch(e){return wfEv0.apply(this,arguments);}};wEvent.wf=1;}
if(typeof ksKill==='function'&&!ksKill.wf){var wfK0=ksKill;ksKill=function(c,o){var r=wfK0.apply(this,arguments);try{var id=o&&((o.en&&(o.en.wf||o.en.cid))||o.cid);if(id&&S.alive!==undefined){S.killed[id]=curYear();wmNudge(WF_BY[id]?WF_BY[id].v:'',(WF_BY[id]&&wfProf(WF_BY[id]).kage)?10:4,'you killed '+(WF_BY[id]?WF_BY[id].n:'their commander'));wfEnsure();var m=S.wf.met[id];if(m){m.out='killed';m.rel='';}}}catch(e){}return r;};ksKill.wf=1;}
if(typeof ksSpare==='function'&&!ksSpare.wf){var wfS0=ksSpare;ksSpare=function(c,o){var r=wfS0.apply(this,arguments);try{var id=o&&o.en&&o.en.wf;if(id){wfEnsure();var m=S.wf.met[id],sp=S.ks&&S.ks.sp&&S.ks.sp[S.ks.sp.length-1];wmNudge(WF_BY[id]?WF_BY[id].v:'',(WF_BY[id]&&wfProf(WF_BY[id]).kage)?4:2,'you spared '+(WF_BY[id]?WF_BY[id].n:'a foe'));if(m){m.out='spared';m.rel=sp&&sp.f==='grudge'?'grudge':sp&&sp.f==='rival'?'rival':'respect';}}}catch(e){}return r;};ksSpare.wf=1;}
/* a spared canon foe who has since died must not "return" (Kill or Spare would put a dead person in S.npc): cancel the return before ksYear rolls it */
if(typeof ksYear==='function'&&!ksYear.wf){var wfKY=ksYear;ksYear=function(){try{if(S&&S.ks&&Array.isArray(S.ks.sp)){var y=curYear();S.ks.sp.forEach(function(sp){if(!sp||sp.dead)return;var sid=sp.id||(typeof ksNameId==='function'?ksNameId(sp.n):'');if(!sid)return;var f=WF_BY[sid];if((S.killed&&S.killed[sid]!=null)||(f?!wfAlive(f,y):(TL[sid]&&!canonAlive(sid,y)))){sp.dead=1;if(!sp.ret)sp.f='';}});}}catch(e){}return wfKY.apply(this,arguments);};ksYear.wf=1;window.ksYear=ksYear;}
if(typeof newCombat==='function'&&!newCombat.wf){var wfNC=newCombat;newCombat=function(spec){var c=wfNC.apply(this,arguments);try{if(spec&&spec.wfLine&&c.log)c.log.push('💬 '+spec.wfLine);}catch(e){}return c;};newCombat.wf=1;}
if(typeof warsYear==='function'&&!warsYear.wm){var wmWY=warsYear;warsYear=function(){try{ttfYear();}catch(e){}try{if(S&&S.alive){var y0=curYear(),w0=SLWars.at(y0);if(S.wmap&&S.wmap.war&&(!w0||w0.id!==S.wmap.war))wmFinish();else if(w0&&w0.id)wmStep(w0,y0);}}catch(e){}return wmWY.apply(this,arguments);};warsYear.wm=1;window.warsYear=warsYear;}
function wfPeopleHTML(){wfEnsure();var m=S.wf.met,ks=Object.keys(m);if(!ks.length)return '';ks.sort(function(a,b){return m[b].y-m[a].y;});
  var h='<h3>War foes and comrades</h3><div class="card">';ks.slice(0,12).forEach(function(id){var r=m[id],dead=r.out==='killed',rc=r.rel==='grudge'?'no':r.rel==='respect'||r.out==='ally'?'ok':'';
    h+='<div style="margin-bottom:8px"><b>'+esc(r.n)+'</b> <span class="chip">'+esc(r.out==='ally'?'fought beside':r.out)+'</span>'+(r.rel&&!dead?'<span class="chip '+rc+'">'+esc(r.rel)+'</span>':'')+'<div class="muted" style="font-size:12px">'+esc(WARBY[r.w]||'')+', year '+r.y+(r.t?' · '+esc(r.t):'')+(r.fights>1?' · fought '+r.fights+'×':'')+(wfLine(r)&&!dead?'<br>“'+esc(wfLine(r))+'”':'')+'</div></div>';});
  return h+'</div>';}
if(typeof peopleTab==='function'&&!peopleTab.wf){var wfPT=peopleTab;peopleTab=function(){var h=wfPT.apply(this,arguments);try{var b=wfPeopleHTML();if(b){var i=h.indexOf('<h3>Clan relations</h3>');h=i>=0?h.slice(0,i)+b+h.slice(i):h+b;}}catch(e){}return h;};peopleTab.wf=1;}
window.WF={ttf:{ensure:ttfEnsure,away:wmAway,year:ttfYear,takers:wmTaker},wm:{ensure:wmEnsure,step:wmStep,nudge:wmNudge,label:wmLabel,html:wmHTML,summary:wmSummary,finish:wmFinish,cur:wmCur},foes:wfFoeList,kageFoe:wfKageFoe,kageAt:wfKageAt,prof:wfProf,clanHead:wfClanHead,generic:wfGeneric,pick:wfPick,fronts:wfFronts,allies:wfAllies,rumours:wfRumours,seek:wfSeekList,heard:wfHeard,modal:wfFrontModal,build:wfFrontBuild,go:wfGo,mission:wfMission,
  enemy:wfEnemy,note:wfNote,rec:wfRec,ensure:wfEnsure,line:wfLine,tweak:wfTweak,people:wfPeopleHTML,by:WF_BY,all:WF_ALL,kage:WF_KAGE,clans:WF_CLANS,fr:WF_FR,risk:wfRisk,alive:wfAlive,isLeader:wfIsLeader};
