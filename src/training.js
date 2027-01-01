/* ---------- Training (training.js, training-scenes.js) ----------
   A plan for the year instead of points: one focus as a child, two from genin on, three from jōnin on. It grows by itself all year, the result stands with the
   reports of the year on Life, and the plan stays until somebody changes it. Levels make things stronger and never lock anything (mastery.js: only the age counts).
   The three levels of a jutsu belong to paths.js; the plan feeds them through PATHS.grow.
   Faster: talent (one or two, chosen with the new life), real fights (the harder, the better), short trips, and at most two long journeys with a master.
   State S.tr={f:[focus], set:places filled by hand, pin:{jutsu:node, nature:element}, tal:[focus], p:{focus:points}, run:{focus:years in a row}, res:{y,L:[{k,x,a,b}]}, fy:{y,n:[ordinary,strong,boss]},
     ty: year of the last trip, sp:{k,y,by} a breakthrough that waits, sy: year of the last one, jn: journeys so far, j:{cid,n,d,k,on,end,p0}}. S.en.trs={st,k,cid,by,b}: the scene that is open.
   Prefix trp in the page, api window.TRAIN. */
var TRAIN=(function(){
  'use strict';
  var E=ENGINE,EP=EPISODE,JMAX=2,TOP=10,TRIP=2;
  var F={
    path:{i:'⛰️',n:'Path',d:'The jutsu of your clan and your bloodline',g:function(l){return '+'+l+'% with the jutsu of your clan';}},
    jutsu:{i:'🌀',n:'Jutsu',d:'What you already know, until you can do it asleep',g:function(l){return '+'+l+'% with every jutsu';}},
    body:{i:'🥋',n:'Body',d:'Strength, speed, health, taijutsu',g:function(l){return '+'+l*2+'% health, +'+l+'% taijutsu';}},
    chakra:{i:'🔵',n:'Chakra',d:'Reserves, control, genjutsu',g:function(l){return '+'+l*2+'% chakra';}},
    nature:{i:'🔥',n:'Nature',d:'Fire, wind, lightning, earth, water',g:function(l){return '+'+l+'% with jutsu of a nature';}}};
  var K=Object.keys(F),STAT={path:['ninjutsu','willpower'],jutsu:['ninjutsu','intelligence'],body:['taijutsu','speed','strength','stamina'],chakra:['chakra_reserve','chakra_control','genjutsu'],nature:['ninjutsu','chakra_control']};

  /* the arts of your own people: a step of a path (paths.js) or anything in the tree of your clan */
  function ours(n){return !!n&&(!!PATHS.own(n)||!n.open&&clanNodes(S.clan).indexOf(n)>=0);}
  /* ---- state ---- */
  function st(){if(!S)return null;var t=S.tr;if(!t||typeof t!=='object')t=S.tr={};['p','run','pin'].forEach(function(k){if(!t[k])t[k]={};});if(!t.f)t.f=[];if(!t.tal)t.tal=birth(null);if(!t.jn)t.jn=0;return t;}
  function slots(){var r=RANK_IDX[S.rank]||0;return r>=RANK_IDX.jonin?3:r>=2?2:1;}
  /* born with it: the clan leans one way, the rest is luck. An heir often has what the parent had */
  var LEAN={clan_uchiha:'nature',clan_sarutobi:'nature',clan_hyuga:'body',clan_akimichi:'body',clan_inuzuka:'body',clan_uzumaki:'chakra',clan_senju:'chakra',clan_yamanaka:'chakra',clan_kurama:'chakra',clan_nara:'path',clan_aburame:'path',clan_hatake:'jutsu'};
  function birth(parent){
    var h=EP.hash(S.name+'|'+S.by+'|'+S.clan+'|'+(S.gen||1)+'|talent'),a=parent&&parent.length&&h%10<6?parent[h%parent.length]:h%10<8&&LEAN[S.clan]||K[(h>>>4)%5];
    return (h>>>8)%3?[a]:[a,K.filter(function(k){return k!==a;})[(h>>>12)%4]];}
  function talent(k){var t=st().tal;return t.indexOf(k)<0?1:t.length>1?1.35:1.6;}
  function plan(){ // what is trained this year: what was chosen, and for free places what suits this life
    var L=st().f.filter(function(k){return F[k];}).slice(0,slots());if(L.length<slots())suits().some(function(k){if(L.indexOf(k)<0)L.push(k);return L.length>=slots();});return L;}
  function suits(){
    var own=clanNodes(S.clan).some(function(n){return S.learned[n.id]&&ours(n);}),w={path:own?3:1,jutsu:Object.keys(S.learned).length>3?2.4:.6,body:2,chakra:1.6,nature:1.8},v={};
    K.forEach(function(k){v[k]=w[k]*talent(k)*(1-lv(k)*.05)+E.roll('suit'+k);});return K.slice().sort(function(a,b){return v[b]-v[a];});}
  function set(L){var t=st();t.f=L.filter(function(k,i){return F[k]&&L.indexOf(k)===i;}).slice(-slots());t.set=slots();return t.f;}
  function toggle(k){var L=plan();if(L.indexOf(k)>=0)return L;if(L.length>=slots())L.shift();L.push(k);return set(L);} // the one you chose first makes room

  /* ---- levels: one to ten, each one takes a bit longer ---- */
  function need(l){return l*(l+1)*.45;}
  function lvAt(p){var l=0;while(l<TOP&&p>=need(l+1))l++;return l;}
  function lv(k){return lvAt(st().p[k]||0);}
  function pct(k){var l=lv(k),p=st().p[k]||0;return l>=TOP?100:Math.round((p-need(l))/(need(l+1)-need(l))*100);}

  /* ---- growing. x: 1 is a whole year of this focus. Gives back what came of it, in short words ---- */
  function up(k,x){var v=S.stats[k],n=(v<50?2.6:v<80?1.9:1.1)*x,g=Math.min(100-v,Math.floor(n)+(R()<n%1?1:0));if(g>0)S.stats[k]=v+g;return g>0?STAT_LABEL[k]+' +'+g:'';}
  function star(k,x){var m=mtGet(k),a=m.lv;mtAdd(k,x);return m.lv>a?mtName(k).replace(/^\S+ /,'')+' '+'★'.repeat(m.lv):'';}
  function known(){return Object.keys(S.learned).map(findNode).filter(function(n){return n&&n.type==='technique'&&(n.technique_ids||[])[0];});}
  function byRank(a,b){return 'DCBAS'.indexOf(b.rank)-'DCBAS'.indexOf(a.rank)||(a.id<b.id?-1:1);}
  function full(n){var s=PATHS.step(n);return s?PATHS.level(s)>=3:((S.prac||{})[n.id]||0)>=10;}
  function drill(n,x){ // a jutsu you know
    S.prac=S.prac||{};var s=PATHS.step(n),p=S.prac[n.id]||0,a,g=Math.floor(x)+(R()<x%1?1:0);S.prac[n.id]=Math.min(10,p+g);
    if(s){a=PATHS.level(s);PATHS.grow(s,x*2);return PATHS.level(s)>a?n.name+' level '+PATHS.level(s):'';}
    return Math.floor(S.prac[n.id]/2)>Math.floor(p/2)?n.name+' '+'★'.repeat(Math.floor(S.prac[n.id]/2)):'';}
  function easy(own){ // the next simple jutsu comes by itself; the strong ones want somebody who shows them
    var n=clanNodes(S.clan).filter(function(n){return n.type==='technique'&&!n.open&&'DC'.indexOf(n.rank)>=0&&(own?ours(n):!PATHS.own(n))&&!S.learned[n.id]&&nodeVisible(n)&&!nodeBlock(n)&&!natGate(n);}).sort(function(a,b){return -byRank(a,b);})[0];
    return n&&learn(n.id)?'New: '+n.name:'';}
  function gain(k,x){
    if(!F[k]||!(x>0)||!S.alive)return [];var t=st(),L=[],a=lv(k),ns;x*=talent(k);t.p[k]=Math.round(((t.p[k]||0)+x)*100)/100;
    STAT[k].forEach(function(s){L.push(up(s,x));});
    if(k==='path'){L.push(star('clan',42*x));known().filter(function(n){return ours(n)&&!full(n);}).sort(byRank).slice(0,3).forEach(function(n){L.push(drill(n,1.5*x));});
      Object.keys(S.kg).forEach(function(q){var o=S.kg[q].mastery;if(q.indexOf('mangekyo')>=0||usesClanMastery(q)||!(o<100))return;addMastery(q,Math.round(9*x));if(S.kg[q]&&S.kg[q].mastery>o)L.push(D.kgs[q].name+' +'+(S.kg[q].mastery-o));});if(x>=.8)L.push(easy(true));}
    else if(k==='jutsu'){var pin=t.pin.jutsu;known().filter(function(n){return !full(n);}).sort(function(p,q){return (q.id===pin)-(p.id===pin)||byRank(p,q);}).slice(0,4).forEach(function(n,i){L.push(drill(n,(n.id===pin?4:i<2?2:1)*x));L.push(star(mtTrack(n),14*x));});if(x>=.8)L.push(easy(false));}
    else if(k==='body')L.push(star('tai',60*x));
    else if(k==='chakra'){L.push(star('gen',45*x));L.push(star('clan',18*x));}
    else{ns=natList(S);var el=ns.indexOf(t.pin.nature)>=0?t.pin.nature:ns.sort(function(p,q){return mtGet(q).lv%5-mtGet(p).lv%5;})[0];if(el)L.push(star(el,85*x));}
    gainXP((34+S.level*3)*x,'training');if(lv(k)>a)L.unshift('Level '+lv(k));
    return L.filter(function(s,i){return s&&L.indexOf(s)===i;});}

  /* ---- the year ---- */
  function best(){return S&&S.tr?K.map(lv).sort(function(a,b){return b-a;}).slice(0,3).reduce(function(a,b){return a+b;},0):0;} // for the strong ones (hardfoe.js)
  function away(){var j=S&&S.tr&&S.tr.j;return !!(j&&!j.end);}
  function year(){ // ageUp calls it for the year that has just gone by
    if(!S||!S.alive||S.age<4)return;var t=st(),y=curYear(),gone=away(),old={},L;if(!E.manual()&&t.set!==slots())set(suits().slice(0,slots()));
    if(t.j&&t.j.end)home();L=plan();K.forEach(function(k){old[k]=lv(k);if(L.indexOf(k)<0)t.run[k]=0;});
    t.res={y:y,L:L.map(function(k){t.run[k]=(t.run[k]||0)+1;return {k:k,x:gain(k,gone?1.3:1)};})};
    if(gone)roadYear(t);t.res.L.forEach(function(r){r.a=old[r.k];r.b=lv(r.k);});
    if(t.sp&&t.sp.y<y-1)t.sp=null;
    if(!t.sp&&!away()&&S.age>=8&&y-(t.sy||-99)>=4){var c=L.filter(function(k){return t.run[k]>=2;}),q=E.roll('spark'+y);if(c.length&&q<.2)t.sp={k:c[Math.floor(q*50)%c.length],y:y,by:'year'};}
    if(!E.manual())quiet(t,y);else report();}
  function quiet(t,y){ // a life nobody plays: the same things, without the scenes
    if(t.sp){gain(t.sp.k,1);t.sy=y;t.sp=null;}if(t.j){if(t.j.end)home();return;}
    if(t.ty!==y&&E.roll('trip'+y)<.12&&!tripBlock()){t.ty=y;S.actions-=TRIP;gain(plan()[0],1);}
    if(S.age<50&&E.roll('road'+y)<.05&&!roadBlock()){var m=masters().filter(function(q){return !q.why;})[0];if(m)go(m.cid,Math.min(m.max,1+Math.floor(E.roll('roadn'+y)*3)));}}

  /* ---- real fights ---- */
  function strike(kind,m){ // what the levels do in a fight
    var s=1+(kind==='taijutsu'?.01*lv('body'):0),n=m&&m.tid&&nodeForTech(m.tid),T=m&&D.techs[m.tid];if(!T)return s;
    s*=1+.01*lv('jutsu');if(NAT_EL.indexOf(T.na)>=0)s*=1+.01*lv('nature');if(ours(n))s*=1+.01*lv('path');return n?s*(1+.03*(mtGet(mtTrack(n)).lv-1)):s;}
  var NOW=null,_do=doAction;doAction=function(c,f,o,act){
    if(!f||!f.isP)return _do.apply(this,arguments);var m=(f.moves||[]).filter(function(x){return x.id===act;})[0]||null,was=NOW;NOW={f:f,m:m};
    if(m&&m.tid){c.trU=c.trU||{};c.trU[m.tid]=(c.trU[m.tid]||0)+1;}else if(act==='basic')c.trB=(c.trB||0)+1;
    try{return _do.apply(this,arguments);}finally{NOW=was;}};
  var _dd=dealDamage;dealDamage=function(c,att,def,power,scale){
    if(!att||!att.isP||att===def||!S)return _dd.apply(this,arguments);var a=[].slice.call(arguments);a[3]=power*strike(scale,NOW&&NOW.f===att?NOW.m:null);return _dd.apply(this,a);};
  var _hp=cbPlayerHP;cbPlayerHP=function(){return _hp.apply(this,arguments)*(1+.02*lv('body'));};
  var _pf=playerFighter;playerFighter=function(){var f=_pf.apply(this,arguments),b=1+.02*lv('chakra');if(f&&f.maxch){f.maxch=Math.round(f.maxch*b);f.ch=Math.min(f.maxch,Math.round(f.ch*b));}return f;};
  function kindOf(n){var T=D.techs[(n.technique_ids||[])[0]]||{};return ours(n)?'path':T.t==='taijutsu'?'body':NAT_EL.indexOf(T.na)>=0?'nature':T.t==='genjutsu'?'chakra':'jutsu';}
  var PER=[5,3,2]; // so many fights a year teach something: ordinary, strong, boss
  function lesson(c,res){ // whoever survives a hard fight has learned more than in half a year at home
    var t=st(),y=curYear(),h=c.spar?0:c.hard||0;if(!t.fy||t.fy.y!==y)t.fy={y:y,n:[0,0,0]};if(t.fy.n[h]>=PER[h])return;t.fy.n[h]++;
    var u=c.trU||{},U=Object.keys(u).sort(function(a,b){return u[b]-u[a];}),n=U.length&&u[U[0]]>=(c.trB||0)?nodeForTech(U[0]):null;if(n&&!S.learned[n.id])n=null;
    var k=n?kindOf(n):'body',L=gain(k,(c.spar?.06:[.12,.5,1][h])*(res==='win'?1:res==='lose'?.7:.4));if(n&&h&&!full(n))L.push(drill(n,h*2));L=L.filter(Boolean);
    if(h){c.rewards=c.rewards||[];c.rewards.push({i:F[k].i,t:(h>1?'You’ll live off this fight for a year. ':'You learned something there. ')+F[k].n+(L.length?': '+L.slice(0,3).join(', '):' grows')});}
    if(h>1&&res!=='flee'&&!t.sp&&!away()&&y-(t.sy||-99)>=2)t.sp={k:k,y:y,by:'fight'};}
  var _fin=finish;finish=function(c,res){var was=c&&c.over,r=_fin.apply(this,arguments);try{if(!was&&S&&S.alive&&!c.died&&S.age>=6&&!(c.spec&&c.spec.lesson))lesson(c,res);}catch(x){if(window.SL_DEBUG)throw x;}return r;};
  try{combatAPI.finish=finish;combatAPI.playerFighter=playerFighter;}catch(x){}

  /* ---- short trips: a few months, two actions, once a year ---- */
  function blocked(){return S.crisis&&S.crisis.active?'Not now':S.rogue&&S.rogue.active?'You’re on the run. That’s journey enough':'';}
  function busy(){var e=S.en||{};return !!(e.wh||e.par||e.trs||e.ls||e.iv||e.ap||e.ck||e.hs||e.ln||S.ep&&S.ep.cur);}
  function tripBlock(){return S.age<8?'From age 8':away()?'You’re on the road already':busy()?'You’re in the middle of something':blocked()||(st().ty===curYear()?'You’ve been away this year':S.actions<TRIP?'Takes '+TRIP+' ⚡, you have '+S.actions:'');}
  function trip(k){var w=tripBlock();if(w||!F[k]){if(w)toast(w+'.');return false;}st().ty=curYear();S.actions-=TRIP;if(!play({st:'trip',k:k})){var L=gain(k,1);log('🎒 You were away for a few months, training. '+said(k,L),'good');toast('Back again. '+said(k,L));}save();return true;}
  function said(k,L){return F[k].n+(L.length?': '+L.join(', '):' grows')+'.';}

  /* ---- the long journeys ---- */
  var WHAT={jiraiya:'chakra',tsunade_senju:'chakra',kakashi_hatake:'jutsu',might_guy:'body',orochimaru:'jutsu',minato_namikaze:'jutsu',tobirama_senju:'jutsu',hashirama_senju:'chakra',sakumo_hatake:'body',killer_b:'body',chiyo:'chakra',asuma_sarutobi:'nature',pakura:'nature',hiruzen_sarutobi:'nature',madara_uchiha:'nature',yamato:'chakra',darui:'nature'};
  /* years in which the series needs them somewhere else */
  var ELSE={jiraiya:[[45,48,'He’s with three orphans in the rain'],[75,77,'He has Naruto with him']],kakashi_hatake:[[74,75,'He has three genin who can’t be left alone']],might_guy:[[73,75,'He has three genin of his own']],asuma_sarutobi:[[74,76,'He has three genin of his own']],kurenai_yuhi:[[74,76,'She has three genin of her own']],minato_namikaze:[[56,59,'He has three genin of his own']],naruto_uzumaki:[[62,80,'He’s still learning himself']],sasuke_uchiha:[[62,80,'He’s still learning himself']],sakura_haruno:[[62,80,'She’s still learning herself']],
    orochimaru:[[58,999,'Nobody talks about where he goes at night']],itachi_uchiha:[[70,999,'He has left the village']],kisame_hoshigaki:[[66,999,'He has left his village']],sasori:[[58,999,'He has left his village']],zabuza_momochi:[[68,999,'He has left his village']]};
  ['nagato','konan','kakuzu','hidan','deidara','obito_uchiha','kabuto_yakushi'].forEach(function(k){ELSE[k]=[[-99,999,'That’s a road you don’t want to walk']];});
  function bare(c){return c.replace(/^char_/,'');}
  function field(cid){var b=bare(cid),n={body:0,nature:0,chakra:1};if(WHAT[b])return WHAT[b];tcKnows(cid).forEach(function(t){var T=D.techs[t];n[T.t==='taijutsu'?'body':NAT_EL.indexOf(T.na)>=0?'nature':'chakra']++;});return Object.keys(n).sort(function(a,b){return n[b]-n[a];})[0];}
  function other(cid,y){var r=(ELSE[bare(cid)]||[]).filter(function(q){return y>=q[0]&&y<=q[1];})[0];return r?r[2]:'';}
  function roadBlock(){
    var t=st();return t.j?'You’re on the road already':t.jn>=JMAX?'Two long journeys are enough for one life':S.age<12?'From age 12':(RANK_IDX[S.rank]||0)<2?'First you have to be a genin':S.rank==='kage'?'A Kage can’t be away for a year':S.age>60?'Your knees say no':blocked()||(wtWars().length?'There’s a war on. Nobody lets you go now':'');}
  function masters(){ // everybody of the series you know who is strong enough to take you along. Whoever has left home to wander (Jiraiya, Tsunade) can take you, too
    var y=curYear(),se=S.team&&S.team.sensei,ids=Object.keys(S.npc||{});if(se&&CHAR[se.id]&&ids.indexOf(se.id)<0)ids.push(se.id);
    return ids.filter(function(c){var P=CHAR[c],mine=se&&se.id===c,a;if(!P||tcDead(c)||S.canonId===c||!mine&&(!isMet(P)||!HISTORY_GUARD.present(c,y,false)||/^(child|student)$/.test(caStage(c)))||S.partner&&S.partner.charId===c||'AS'.indexOf(P.tier)<0)return false;a=charAgeIn(P,y);return a!=null&&a>=20&&a>=S.age+6&&a<=75;}).map(function(c){
      var P=CHAR[c],b=tcBond(c),g=se&&se.id===c?20:35,q=WLEDGER.actorStatus(c,S),max=0,w='',he=P.sex==='f'?'She':'He';while(max<3&&!other(c,y+max)&&canonAlive(c,y+max+1))max++;
      if(tcHostile(c))w='The two of you are on different sides';else if(isVillageKage(P))w=he+' can’t leave the village';else if(q&&q.exists&&!q.available)w=he+' is away';else if(!max)w=other(c,y)||he+' has no time';else if(b<g)w='Bond '+g+' first (now '+Math.round(b)+')';
      return {cid:c,name:P.name,k:field(c),max:max,bond:b,why:w};}).sort(function(a,b){return (a.why?1:0)-(b.why?1:0)||b.bond-a.bond||(a.cid<b.cid?-1:1);});}
  function go(cid,n){
    var w=roadBlock(),m=w?null:masters().filter(function(q){return q.cid===cid;})[0],t=st();if(!m||m.why||busy()){if(w||m)toast((w||m.why||'You’re in the middle of something')+'.');return false;}
    n=clamp(n,1,m.max);t.j={cid:cid,n:n,d:0,k:m.k,on:null,p0:JSON.parse(JSON.stringify(t.p))};t.jn++;t.sp=null;S.actions=Math.min(S.actions,1);S.rp=Math.min(relLeft(),1);
    log('🎒 You leave with '+m.name+'. '+(n>1?n+' years':'A year')+' on the road.','info');play({st:'leave',k:m.k,cid:cid});save();return true;}
  function roadYear(t){ // a year with a master is worth nearly three
    var j=t.j,q=WLEDGER.actorStatus(j.cid,S),lost=!canonAlive(j.cid)||q&&q.exists&&!q.available,L,r=t.res.L.filter(function(x){return x.k===j.k;})[0];j.d++;S.actions=Math.min(S.actions,1);S.rp=1;L=gain(j.k,1.8);
    if(r)r.x=r.x.concat(L).filter(function(s,i,a){return a.indexOf(s)===i;});else t.res.L.push({k:j.k,x:L});if(canonAlive(j.cid))tcAddBond(j.cid,6);
    (S.partner?[S.partner]:[]).concat(S.kids||[]).forEach(function(p){if(p.alive!==false)p.rel=clamp((p.rel||0)-(j.wrote>=curYear()-1?1:4),0,100);});j.on=null;
    if(lost){log('🎒 '+CHAR[j.cid].name+' can’t go on with you. You walk home alone.','bad');j.lost=1;}
    if(lost||blocked())j.n=j.d;if(j.d>=j.n){j.end=1;S.actions=4;S.rp=REL_PTS;if(j.lost)home();}}
  function gifts(j){ // what the master leaves you: one jutsu for the first year, another one for the third
    var n=Math.ceil(j.d/2),L=[];if(n)tcKnows(j.cid).filter(function(t){return 'CBA'.indexOf(tcRank(t))>=0&&!tcKnown(t)&&!tcSecret(t,j.cid)&&!tcForbidden(t);}).map(tcTarget).filter(function(x){return !mtBlock(x)&&!natGate(x)&&!famMissing(x).length&&!PATHS.why(x)&&!tqBlock(x,false);}).sort(byRank).slice(0,n).forEach(function(x){
      if(x.open){S.lib=S.lib||{};S.lib[x.id]=1;}grantNode(x);if(S.learned[x.id])L.push(x.name);});return L;}
  function home(){ // the end of it, with the scene or without
    var t=st(),j=t.j;if(!j)return;var G=gifts(j),L=K.map(function(k){var a=lvAt(j.p0[k]||0),b=lv(k);return b>a?F[k].i+' '+F[k].n+' '+a+' → '+b:'';}).filter(Boolean),nm=CHAR[j.cid].name,long=j.d>1?j.d+' years':j.d?'a year':'a few days';t.j=null;
    log('🏡 You’re home after '+long+' with '+nm+'.'+(L.length?' '+L.join(', ')+'.':'')+(G.length?' New: '+G.join(', ')+'.':''),'good');
    if(E.manual()&&!HEADLESS)queueModal({title:'🏡 What you bring home',tag:cap(long)+' with '+nm,html:'<div class="trp">'+(L.map(function(x){return '<div class="pa-card"><b>'+esc(x)+'</b></div>';}).join('')||'<p>Sore feet, and a story.</p>')+G.map(function(x){return '<div class="pa-card mine"><b>🌀 '+esc(x)+'</b><small>'+esc(nm)+' showed you how</small></div>';}).join('')+'</div>',choices:[{text:'It’s good to be back'}]});}
  function hurry(){var j=S&&S.tr&&S.tr.j;if(!j||j.end||!S.alive||!(S.crisis&&S.crisis.active))return; // something big happens at home: nobody stays on the road
    j.n=j.d;j.end=1;S.actions=Math.max(S.actions,4);log('🎒 News from home reaches you on the road. You run the whole way back.','info');}
  function turnBack(){var j=st().j;if(!j||j.end)return false;j.n=j.d;j.end=1;log('🎒 You turn round and go home.','info');return true;}
  function road(){var j=st().j;if(!j||busy())return false;if(j.end){if(!play({st:'back',k:j.k,cid:j.cid}))home();save();return true;}if(j.on)return false;j.on=1;if(!play({st:'road',k:j.k,cid:j.cid}))toast(said(j.k,gain(j.k,.5)));save();return true;}

  /* ---- something clicks ---- */
  function spark(){var t=st(),p=t.sp;if(!p||busy())return false;t.sp=null;t.sy=curYear();if(!play({st:'spark',k:p.k,by:p.by})){var L=gain(p.k,1);log('✨ Something clicked. '+said(p.k,L),'good');toast('Something clicked. '+said(p.k,L));}save();return true;}

  /* ==== the scenes ==== */
  function cur(){return S&&S.en&&S.en.trs||null;}
  E.kind('training',{title:'Training',icon:'🏋',order:59.7,fields:{title:'str!',icon:'str',scenes:'scenes!'},scene:{stage:'enum:trip|leave|road|back|spark!'},
    check:function(en,bad){(Array.isArray(en.data.scenes)?en.data.scenes:[]).forEach(function(s){if(s&&typeof s.b==='string'&&s.stage!=='leave'&&s.stage!=='back'&&!/\bgrow:\d/.test(s.b))bad('scenes','nothing comes of it: a choice needs grow:');});},
    scenes:function(en){return en.data.scenes;},skip:function(){return true;},block:function(){return 'comes when you train away from home, or when something clicks';},label:function(m){return {trip:'A few months away',leave:'On the road',road:'On the road',back:'Home again',spark:'Something clicks'}[m.d.stage];},
    played:function(m,e){if(e.trs)after(e,e.trs);}});
  function back(e,c){e.last=c.b.last;e.kind=c.b.kind;e.mood=c.b.mood;e.trs=null;if(c.b.cur)e.cur=c.b.cur;if(c.b.off)e.off=c.b.off;}
  function after(e,c){back(e,c);if(!c.did&&c.st!=='leave'&&c.st!=='back'){c.did=1;gain(c.k,c.st==='trip'?1:.5);}if(c.st==='back')home();}
  E.effect('grow',{args:'int',fn:function(a){var c=cur();if(!c||c.did)return '';c.did=1;var L=gain(c.k,[0,.5,1,1.5][+a]||1);if(c.st!=='road')log((c.st==='trip'?'🎒 Back from a few months of training. ':'✨ Something clicked. ')+said(c.k,L),'good');return F[c.k].i+' '+F[c.k].n+(L.length?': '+L.slice(0,3).join(', '):' grows');}});
  E.effect('turnback',{check:function(){return '';},fn:function(){return turnBack()?'🏡 You’re going home':'';}});
  E.effect('letterhome',{check:function(){return '';},fn:function(){var j=st().j;if(!j)return '';j.wrote=curYear();return '✉️ They’ll hear from you';}});
  E.condition('focus',{args:'word',say:function(a){return 'training: '+a[0];},fn:function(a){var c=cur();return !!c&&c.k===a[0];}});
  E.condition('gifted',{args:'word',say:function(a){return 'a talent for '+a[0];},fn:function(a){return st().tal.indexOf(a[0])>=0;}});
  E.condition('guided',{args:'word',say:function(a){return 'on the road with '+a[0];},fn:function(a){var c=cur();return !!c&&!!c.cid&&bare(c.cid)===a[0];}});
  E.condition('clicked',{args:'word',say:function(a){return a[0]==='fight'?'after a hard fight':'after years of the same';},fn:function(a){var c=cur();return !!c&&c.by===a[0];}});
  E.condition('roadyear',{args:'int',say:function(a){return 'at least year '+a[0]+' on the road';},fn:function(a){var j=st().j;return !!j&&j.d+1>=+a[0];}});
  E.word('roadtime',{fn:function(){var j=st().j,n=j?j.end?j.d:j.n:1;return n>2?'three years':n>1?'two years':'a year';}});
  E.role('guide',function(){var c=cur();return c&&c.cid?['npc:'+c.cid]:[];});
  var AGAIN=12;
  function choice(c){ // what was written for exactly this comes first, then what you haven't seen yet
    var e=E.state(),old=e.trs,y=curYear(),L=[];e.trs=c;
    try{E.moments().forEach(function(m){
      var s=m.d,at,w;if(m.kind!=='training'||s.stage!==c.st||s.a&&(S.age<s.a[0]||S.age>s.a[1])||s.yr&&(y<s.yr[0]||y>s.yr[1]))return;at=e.d[m.k];if(at!=null&&y-at<AGAIN)return;
      w=E.cast(s);if(!w||s.when&&!E.test(s.when,E.plain(m.en.id,w)))return;L.push([(at==null?0:1000+at)-(/guided/.test(s.when||'')?60:s.when?14:0)-(s.pr||0)+E.roll('tn'+y+m.k)*40,m.k]);});}
    finally{e.trs=old||null;}
    return L.length?L.sort(function(a,b){return a[0]-b[0]||(a[1]<b[1]?-1:1);})[0][1]:null;}
  function play(c){
    if(!E.manual())return false;var e=E.state(),k;if(e.trs||e.ls||e.iv||e.ap||e.ck||e.hs||e.ln)return false;k=choice(c);if(!k)return false;
    c.b={last:e.last==null?null:e.last,kind:e.kind||null,mood:e.mood||null,cur:e.cur||null,off:e.off||null};e.trs=c;e.cur=null;if(!E.start(k)){back(e,c);return false;}if(!HEADLESS)E.show();return true;}
  function settle(){var e=S&&S.en,c=e&&e.trs;if(!c)return;e.cur=null;after(e,c);}

  /* ---- hooks ---- */
  var PICK=[],_ag=ageUp;ageUp=function(){if(!modalOn)try{settle();}catch(x){if(window.SL_DEBUG)throw x;}var r=_ag.apply(this,arguments);hurry();return r;};
  function talText(){var t=st().tal;return 'You have a talent: '+t.map(function(k){return F[k].n.toLowerCase();}).join(' and ')+(t.length>1?' come':' comes')+' easily to you';}
  var _nl=newLife;newLife=function(o){var r=_nl.apply(this,arguments),L=(o&&o.tal||PICK).filter(function(k){return F[k];}).slice(0,2);PICK=[];if(L.length)st().tal=L;log('✨ '+talText()+'.','good');return r;};
  var _co=continueAs;continueAs=function(){var o=S,r=_co.apply(this,arguments);if(r!==false&&S&&S!==o){S.tr={tal:birth(o.tr&&o.tr.tal)};log('✨ '+talText()+'.','good');save();}return r;};
  try{famAPI.continueAs=continueAs;}catch(x){}
  /* the page for a new life: one row more */
  var _oc=openCreate;openCreate=function(){
    var r=_oc.apply(this,arguments);PICK=[];if(HEADLESS)return r;var s=$('c-sex');if(!s||!s.insertAdjacentHTML)return r;
    s.insertAdjacentHTML('afterend','<div class="lbl">Talent <span class="trp-o">one or two</span></div><div class="iv-r" id="c-tal">'+K.map(function(k){return '<button type="button" class="lw-j" data-tal="'+k+'">'+F[k].i+' '+F[k].n+'</button>';}).join('')+'</div><div class="muted" id="c-tal-x"></div>');
    var B=Array.prototype.slice.call($('c-tal').querySelectorAll('[data-tal]'));
    function say(){B.forEach(function(b){var on=PICK.indexOf(b.getAttribute('data-tal'))>=0;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);});
      $('c-tal-x').textContent=!PICK.length?'Leave it open, and life decides.':PICK.map(function(k){return F[k].n+': '+F[k].d.charAt(0).toLowerCase()+F[k].d.slice(1);}).join('. ')+'. '+(PICK.length>1?'Both grow a third faster.':'It grows more than half as fast again.');}
    B.forEach(function(b){b.onclick=function(){var k=b.getAttribute('data-tal'),i=PICK.indexOf(k);if(i>=0)PICK.splice(i,1);else{if(PICK.length>1)PICK.shift();PICK.push(k);}say();};});say();return r;};

  /* ==== the screen ==== */
  function cap(s){return s.charAt(0).toUpperCase()+s.slice(1);}
  function resHTML(r){return r.L.map(function(q){return '<div class="trp-r"><span>'+F[q.k].i+'</span><div><b>'+F[q.k].n+(q.b>q.a?' '+q.a+' → '+q.b:' '+q.b)+'</b><small>'+esc(q.x.filter(function(s){return !/^Level \d+$/.test(s);}).join(' · ')||'Slow and steady')+'</small></div></div>';}).join('');}
  function report(){ // the year's result stands with the other reports on Life
    var r=st().res;if(!E.manual()||!r||!r.L.length)return;
    log('🏋 Your training. '+r.L.map(function(q){return F[q.k].n+(q.b>q.a?' '+q.a+' → '+q.b:' '+q.b)+': '+(q.x.filter(function(s){return !/^Level \d+$/.test(s);}).join(', ')||'slow and steady');}).join(' · '),'good','progress');}
  function names(){return plan().map(function(k){return F[k].n;}).join(', ');}
  function chips(a,L,v){return '<div class="iv-r">'+L.map(function(q){return '<button type="button" class="lw-j'+(v===q[0]?' on':'')+'" data-t="'+a+'|'+esc(q[0])+'">'+esc(q[1])+'</button>';}).join('')+'</div>';}
  var ALL=false;
  function draw(){
    var t=st(),L=plan(),n=slots(),h='<p class="muted">'+['','One thing','Two things','Three things'][n]+' at a time. It grows by itself all year, and goes on until you change it.</p>',J,p;
    h+=K.map(function(k){var on=L.indexOf(k)>=0,l=lv(k);return '<button type="button" class="trp-f'+(on?' on':'')+'" data-t="f|'+k+'" aria-pressed="'+on+'"><span class="trp-i">'+F[k].i+'</span><span class="trp-m"><b>'+F[k].n+' <em>'+l+'</em>'+(t.tal.indexOf(k)>=0?' <u>talent</u>':'')+'</b><small>'+esc(l?F[k].g(l):F[k].d)+'</small><span class="tbar"><i style="width:'+pct(k)+'%"></i></span></span></button>';}).join('');
    if(L.indexOf('jutsu')>=0){J=known().filter(function(q){return !full(q);}).sort(byRank).slice(0,6);p=t.pin.jutsu&&S.learned[t.pin.jutsu]&&findNode(t.pin.jutsu);if(p&&!full(p)&&!J.some(function(q){return q.id===p.id;}))J.unshift(p);if(J.length>1)h+='<div class="sh-sub">🌀 Which one most of all?</div>'+chips('j',J.map(function(q){return [q.id,q.name];}),t.pin.jutsu);}
    if(L.indexOf('nature')>=0&&natList(S).length>1)h+='<div class="sh-sub">🔥 Which nature?</div>'+chips('n',natList(S).map(function(q){return [q,cap(q)];}),t.pin.nature);
    if(t.res&&t.res.L.length)h+='<div class="sh-sub">Last year</div>'+resHTML(t.res);
    return h+'<div class="sh-sub">Away from home</div>'+awayHTML(t)+'<p class="muted">Real fights teach you, too, hard ones and bosses most of all. For lessons and children you have '+trainLeft()+' 🏋 left this year.</p>';}
  function awayHTML(t){
    var j=t.j,w,h,M;if(j)return '<div class="pa-card mine"><b>With '+esc(CHAR[j.cid].name)+'</b><small>'+(j.end?'Nearly home':'Year '+(j.d+1)+' of '+j.n)+' · '+F[j.k].i+' '+F[j.k].n+' grows about three times as fast</small>'+(j.end||!j.on?'<button type="button" class="stbtn pri" data-t="road|">'+(j.end?'Come home':'Go on')+'</button>':'')+(j.end?'':'<button type="button" class="stbtn sm" data-t="turn|">Go home now</button>')+'</div>';
    w=tripBlock();h='<div class="pa-card"><b>🎒 A few months away</b><small>'+(w?esc(w)+'.':'A whole year’s worth of one thing. Costs '+TRIP+' ⚡.')+'</small>'+(w?'':chips('trip',K.map(function(k){return [k,F[k].i+' '+F[k].n];})))+'</div>';
    w=roadBlock();M=w?[]:masters();return h+'<div class="pa-card"><b>🛤️ A long journey with a master</b><small>'+(w?esc(w)+'.':'One to three years on the road. '+(t.jn?'It would be the last one in this life.':'Twice in a life at most.')+(M.length?'':' Nobody you know could take you along yet. Get to know the strong ones.'))+'</small>'+
      M.slice(0,ALL?30:4).map(function(m){return '<div class="lw-r'+(m.why?'':' ok')+'"><span>'+F[m.k].i+'</span><div><b>'+esc(m.name)+'</b><small>'+esc(m.why||F[m.k].n)+'</small></div>'+(m.why?'':'<div class="trp-y">'+[1,2,3].slice(0,m.max).map(function(n){return '<button type="button" class="stbtn sm" data-t="go|'+m.cid+'|'+n+'" aria-label="'+n+(n>1?' years':' year')+' with '+esc(m.name)+'">'+n+' y</button>';}).join('')+'</div>')+'</div>';}).join('')+(M.length>4&&!ALL?'<button type="button" class="stbtn sm" data-t="all|">Show everybody</button>':'')+'</div>';}
  function open(){if(!S||!S.alive||modalOn)return;ALL=false;if(st().set!==slots())set(plan());queueModal({title:'🏋 Your training',html:'<div id="trp-box" class="trp">'+draw()+'</div>',choices:[{text:'Close'}],bind:function(){var b=$('trp-box'),q=b;while(q=q&&q.parentElement)q.scrollTop=0;bind(b);}});}
  function leave(f){modalOn=false;$('modal').classList.remove('on');f();save();if(!modalOn){nextModal();render();}}
  function bind(b){
    if(b)Array.prototype.forEach.call(b.querySelectorAll('[data-t]'),function(x){x.onclick=function(){
      var q=x.getAttribute('data-t').split('|'),a=q[0],t=st();
      if(a==='trip')return leave(function(){trip(q[1]);});if(a==='go')return leave(function(){go(q[1],+q[2]);});if(a==='road')return leave(road);if(a==='turn')return leave(function(){turnBack();road();});
      if(a==='f')toggle(q[1]);else if(a==='j')t.pin.jutsu=t.pin.jutsu===q[1]?null:q[1];else if(a==='n')t.pin.nature=t.pin.nature===q[1]?null:q[1];else if(a==='all')ALL=true;
      save();b.innerHTML=draw();bind(b);};});}
  function pinJutsu(id){var n=findNode(id),L=plan();if(!n||!S.learned[id])return false;st().pin.jutsu=id;if(L.indexOf('jutsu')<0){if(L.length>=slots())L.pop();L.push('jutsu');}set(L);toast(n.name+': every day, all year.');save();return true;}
  function pinned(id){return st().pin.jutsu===id&&plan().indexOf('jutsu')>=0;}
  function act(){var t=st();if(cur())E.show();else if(t.j)road();else if(t.sp)spark();else open();}
  E.source('training',{title:'Training',cards:function(){
      if(!E.manual()||!S.alive||S.age<5||S.crisis&&S.crisis.active)return [];var t=st(),j=t.j;
      if(cur())return [{i:'🏋',t:'Your training',d:'You’re in the middle of it.',b:'Continue',p:94,g:'tr|go'}];if(busy())return [];
      if(j&&j.end)return [{i:'🏡',t:'The last stretch home',d:'With '+CHAR[j.cid].name+', after '+(j.d>1?j.d+' years':j.d?'a year':'a few days')+'.',b:'Come home',p:93,g:'tr|go'}];
      if(j)return j.on?[]:[{i:'🛤️',t:'On the road with '+CHAR[j.cid].name,d:'Year '+(j.d+1)+' of '+j.n+'.',b:'Go on',p:93,g:'tr|go'}];
      if(t.sp)return [{i:'✨',t:'Something clicks',d:t.sp.by==='fight'?'That last fight won’t leave you alone.':F[t.sp.k].n+': you’ve been at it for years, and now this.',b:'Try it',p:72,g:'tr|go'}];
      if(t.set!==slots())return [{i:'🏋',t:t.set?'Room for one more':'What do you want to be good at?',d:t.set?'You can train '+(slots()>2?'three':'two')+' things at a time now.':'Pick once. It grows by itself from then on.',b:'Choose',p:t.set?57:95,g:'tr|open'}];return [];},
    rows:function(){var t=st();return plan().map(function(k){return {k:'training',id:k,t:F[k].n+' '+lv(k),s:'now',r:(t.run[k]||0)+' years in a row'};}).concat(t.j?[{k:'training',id:'road',t:'With '+CHAR[t.j.cid].name,s:t.j.end?'done':'now',r:'year '+(t.j.d+1)+' of '+t.j.n}]:[]);}});
  /* for the checks: the situation a scene wants to have */
  function sample(s,when,t){
    function of(w){var L=(String(when||'').match(new RegExp('(?:^|[^!])'+w+'\\.\\w+','g'))||[]).map(function(x){return x.split('.')[1];});return L[t%L.length];}
    var g=of('guided'),c={st:s,k:of('focus')||K[t%5],by:of('clicked')||'year',b:{}},y=of('gifted');if(y)st().tal=[y];
    if(s==='leave'||s==='road'||s==='back'){c.cid='char_'+(g||['might_guy','kakashi_hatake','chiyo','yamato'][t%4]);st().j={cid:c.cid,n:3,d:s==='back'?3:t%3,k:c.k,on:1,end:s==='back'?1:0,p0:{}};}E.state().tn=c;return c;}
  return {F:F,KEYS:K,PER:PER,JMAX:JMAX,TRIP:TRIP,state:st,slots:slots,plan:plan,set:set,toggle:toggle,talent:talent,birth:birth,lv:lv,lvAt:lvAt,need:need,gain:gain,ours:ours,best:best,year:year,away:away,busy:busy,trip:trip,tripBlock:tripBlock,masters:masters,roadBlock:roadBlock,field:field,go:go,road:road,home:home,hurry:hurry,turnBack:turnBack,spark:spark,cur:cur,choice:choice,settle:settle,lesson:lesson,strike:strike,draw:draw,open:open,act:act,bind:bind,names:names,pinJutsu:pinJutsu,pinned:pinned,sample:sample};
})();
window.TRAIN=TRAIN;
