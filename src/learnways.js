/* ---------- learnways.js: strong jutsu come from people and deeds ----------
   D and C are basics: you learn them in the tree. For a jutsu of rank B, A or S somebody has to show it to you, or you have to find it:
   a person who knows it, somebody in the family, the sensei, the elders of the clan, the clan library, the hiding place of a clan that is gone,
   a scroll (at home or in another village), a hunt for somebody who carries it, or years alone with what you already know.
   LW.ways(node) lists all of them, open or closed, with the reason in words. The tree, the library, "Ask to learn" and lives nobody watches use this one list.
   A lesson is a short scene (kind 'lesson', texts in learnways-scenes.js). S.en.ls is the lesson you are in, S.tc.lw counts the year. */
var LW=(function(){
  var E=ENGINE,EP=EPISODE,RAW=learn,NTH=['','first','second','third'];
  var LIMIT=4,FREE=6;                                          // lessons a year; without a clan nobody tells you whom you may ask
  var NEED={B:{age:12,st:30},A:{age:16,st:45},S:{age:20,st:65}}; // what the elders want to see
  /* who has a hand for what, beyond the jutsu the game already lists for them: [arts, best rank]. Spread over the open jutsu, a few each */
  var EXPERT={might_guy:['gates tai','S'],rock_lee:['gates tai','A'],asuma_sarutobi:['wind fire','A'],kurenai_yuhi:['gen','S'],kakashi_hatake:['lightning water earth clone','A'],hiruzen_sarutobi:['fire earth water','S'],
    jiraiya:['fire','A'],tsunade_senju:['tai heal','A'],sakura_haruno:['heal tai','A'],rin_nohara:['heal','B'],yamato:['earth water','A'],anko_mitarashi:['fire gen','A'],sakumo_hatake:['sword lightning','S'],danzo_shimura:['wind','S'],fugaku_uchiha:['fire','A'],
    mikoto_uchiha:['fire','B'],shisui_uchiha:['gen fire','S'],itachi_uchiha:['fire gen','S'],kagami_uchiha:['fire gen','A'],tobirama_senju:['water','S'],toka_senju:['gen sword','A'],hashirama_senju:['earth water','S'],minato_namikaze:['wind clone','A'],
    ibiki_morino:['gen','A'],shikaku_nara:['lead','S'],koharu_utatane:['fire tool','A'],homura_mitokado:['earth tool','A'],iruka_umino:['tool','B'],sasuke_uchiha:['fire lightning','S'],naruto_uzumaki:['wind clone','A'],
    temari_kazekage:['wind','S'],baki:['wind sword','A'],chiyo:['puppet tool heal','A'],ebizo:['puppet earth','A'],kankuro_kazekage:['puppet','A'],pakura:['fire wind','A'],yashamaru:['heal wind','B'],maki_suna:['wind','A'],shamon_kazekage:['puppet wind','A'],
    zabuza_momochi:['water sword','S'],kisame_hoshigaki:['water','S'],mei_terumi:['water fire','S'],ao:['water sense','A'],chojuro:['sword water','A'],juzo_biwa:['sword water','A'],utakata:['water','A'],mangetsu_hozuki:['sword','S'],third_mizukage:['water','S'],jinin_akebino:['water sword','A'],
    a_yotsuki:['lightning tai','A'],killer_b:['sword lightning','S'],darui:['lightning water','S'],third_raikage:['lightning tai','S'],c_kumo:['gen sense','A'],samui:['sword lightning','A'],omoi:['sword lightning','B'],dodai:['lightning earth','A'],toroi:['lightning','A'],mabui:['lightning','B'],yugito_nii:['fire','A'],
    onoki_tsuchikage:['earth','S'],kitsuchi:['earth','S'],kurotsuchi:['earth fire water','A'],akatsuchi:['earth','A'],roshi:['fire earth','A'],han_iwa:['tai earth','A'],gari:['earth','A'],mu_tsuchikage:['earth','S'],hanzo_ame:['fire tool','S'],konan:['water','A'],yahiko:['water','B']};
  /* rare natures without a clan: who had them */
  var RARE={kg_scorch_release:['pakura'],kg_explosion_release:['gari','deidara'],kg_dust_release:['mu_tsuchikage','onoki_tsuchikage'],kg_storm_release:['darui']};
  var FROM={wind:'village_suna',water:'village_kiri',lightning:'village_kumo',earth:'village_iwa',fire:'village_konoha'};
  var OLD_F=['Tae','Shizue','Nobuko','Kiku','Ume','Haruno','Sumire','Ine'],OLD_M=['Genpachi','Yasaburo','Tokuji','Kanbei','Isao','Seizo','Matabei','Shozo'];

  /* ---- the jutsu ---- */
  function tid(n){return (n.technique_ids||[])[0];}
  function tech(n){return D.techs[tid(n)]||{};}
  function arts(n){ // what kind of art it is, for the texts and for who can teach it
    if(n._la)return n._la;var T=tech(n),L=[],s=(n.name+' '+(T.n||'')+' '+(T.d||''));if(MT_KEYS.indexOf(T.na)>=0)L.push(T.na);
    if(/Eight Gates|Gate of |Lotus|Peacock|Daytime Tiger/.test(n.name))L.push('gates');
    if(/blade|slash|sword|sabre|kenjutsu|master.s arc/i.test(n.name))L.push('sword');if(/puppet/i.test(n.name))L.push('puppet');if(/clone|feint|ambush/i.test(n.name))L.push('clone');
    if(T.t==='taijutsu'&&L.indexOf('gates')<0&&L.indexOf('sword')<0)L.push('tai');if(T.t==='genjutsu')L.push('gen');if(T.t==='fuinjutsu'||/\bseal/i.test(n.name))L.push('seal');
    if(/palm|heal|mending|recovery|medic/i.test(n.name)&&(T.e||[]).some(function(e){return e.k==='h';}))L.push('heal');if(T.t==='sensory'||/sens(e|ing)/i.test(n.name))L.push('sense');if(/lead|squad|strategy|plan/i.test(n.name))L.push('lead');if(/storage|arsenal|scroll|tag/i.test(n.name))L.push('tool');
    if(T.t==='dojutsu'||n.branch==='sharingan'||n.branch==='byakugan')L.push('eye');if(/ninken|hound|wolf|fang|beast|dog/i.test(n.name))L.push('dogs');if(/insect|bug|swarm|hive|nest/i.test(n.name))L.push('insects');if(/shadow (?!clone|shuriken)|shadow$/i.test(n.name))L.push('shadow');if(/summon/i.test(n.name))L.push('summon');
    var g=T.g;if(g==='def')L.push('wall');if(g==='deb')L.push('bind');if(!L.length)L.push('other');
    Object.defineProperty(n,'_la',{value:L,enumerable:false,configurable:true});Object.defineProperty(n,'_ls',{value:s,enumerable:false,configurable:true});return L;}
  var OWN=null,KN=null;
  function clanOf(n){if(n.iv)return null;if(!OWN){OWN={};Object.keys(CLAN).forEach(function(c){CLAN[c].nodes.forEach(function(x){OWN[x.id]=c;});});}var c=OWN[n.id];if(c===undefined&&!n.open){OWN=null;return clanOf0(n);}return c==='clanless'||n.open?null:c;}
  function clanOf0(n){var r=null;Object.keys(CLAN).some(function(c){if(CLAN[c].nodes.indexOf(n)>=0){r=c;return true;}return false;});return r==='clanless'?null:r;}
  function seeing(n){var r=n.requirements||{};return (r.kekkei_genkai||[]).concat(r.kg||[]).some(function(k){return /mangekyo|rinne|tenseigan/.test(k);});}
  /* does this one have to come from somebody? Not: basics, what an eye, a beast, a blade or a mode gives by itself, and the rest of a signature tree once you have its first jutsu */
  function strong(n){
    if(!n||n.type!=='technique'||'BAS'.indexOf(n.rank)<0||n.sw||n.md||n.bj||n.rg||n.en||(n.branch||'').indexOf('mangekyo')===0||seeing(n))return false;
    if(n.sg&&sgOpen(SG_BY_NODE[n.id])&&!tcForbidden(tid(n))&&(n.rank!=='S'||LEGEND.has(n)))return false;return true;}
  /* the experts get their jutsu once, when everything is loaded; TC_KNOW is the list "Ask to learn" uses, too */
  function spread(){
    var L=OPEN_NODES.filter(function(n){return n.type==='technique'&&'BAS'.indexOf(n.rank)>=0&&!n.tc&&!n.adapt&&!n.sw&&!n.bj&&!n.md&&!n.rg&&!n.nk&&!n.en;});
    Object.keys(EXPERT).forEach(function(p){
      var id='char_'+p,x=EXPERT[p],A=x[0].split(' '),top='DCBAS'.indexOf(x[1]),K=TC_KNOW[id]=TC_KNOW[id]||[];if(!CHAR[id])return;
      A.forEach(function(a,i){L.filter(function(n){return arts(n).indexOf(a)>=0&&(a==='gates'||arts(n).indexOf('gates')<0)&&'DCBAS'.indexOf(n.rank)<=top;}).sort(function(m,n){return EP.hash(p+m.id)-EP.hash(p+n.id);})
        .slice(0,a==='gates'?9:i?3:5).forEach(function(n){if(K.indexOf(tid(n))<0)K.push(tid(n));});});});
    Object.keys(CLAN).length&&OPEN_NODES.forEach(function(n){if(n.nk&&RARE[n.nk]&&'BAS'.indexOf(n.rank)>=0)RARE[n.nk].forEach(function(p){var K=TC_KNOW['char_'+p]=TC_KNOW['char_'+p]||[];if(CHAR['char_'+p]&&K.indexOf(tid(n))<0)K.push(tid(n));});});}
  function knowers(t){
    if(!KN){KN={};D.chars.forEach(function(c){(c.techs||[]).concat(TC_KNOW[c.id]||[]).forEach(function(x){(KN[x]=KN[x]||[]).indexOf(c.id)<0&&KN[x].push(c.id);});});KN._n=D.chars.length;}
    if(KN._n!==D.chars.length){KN=null;return knowers(t);}return KN[t]||[];}

  function age(c){var m=tcStageMax(c);return m==null?4:m;} // the best rank somebody can show at this age

  /* ---- the year ---- */
  function yr(){var tc=tcS(),y=curYear();if(!tc.lw||tc.lw.y!==y)tc.lw={y:y,n:0,k:{}};return tc.lw;}
  function limit(){return S.clan==='clanless'?FREE:LIMIT;}
  function left(){return Math.max(0,limit()-yr().n);}
  function used(k){return !!yr().k[k];}
  function use(k,lesson){var q=yr();q.k[k]=1;if(lesson)q.n++;}

  /* ---- people who are not in the series ---- */
  function elderOf(cl){ // every clan has one who decides; a new one every quarter of a century
    var h=EP.hash(cl||'x'),y=curYear()+h%25,g=Math.floor(y/25),f=(h+g)%3!==0,N=f?OLD_F:OLD_M;
    return {id:'eld_'+cl+'_'+g,name:N[(h+g*3)%8]+(cl&&CLAN[cl]?' '+cname(cl):''),sex:f?'f':'m',age:62+y%25,role:'Clan elder'};}
  var _ext=EP.EXT.person;EP.EXT.person=function(k,id,mk){
    if(k!=='eld')return _ext?_ext(k,id,mk):null;var o=elderOf(id),p=mk('eld:'+id,o,'elder',{bond:0});p.d='old '+p.n;p.call=p.n;return p;};
  function gone(cl){ // nobody left whom you could ask
    var y=curYear();if(cl==='clan_uchiha')return y>=70&&!canonAlive('char_fugaku_uchiha')&&!canonAlive('char_mikoto_uchiha');
    if(cl==='clan_uzumaki')return S.village!=='village_uzushio'&&uzFallen();return cl==='clan_otsutsuki';}
  function kinOf(cl){ // the people of the family who could show you something of this clan (or, without one, anything)
    var L=[];(S.family||[]).forEach(function(f){
      if(f.alive===false||f.charId&&!canonAlive(f.charId))return;var par=/^(Father|Mother|Grandfather|Grandmother)$/.test(f.role||''),c=f.charId&&CHAR[f.charId]?CHAR[f.charId].clan:f.clan||(cl&&cl!==S.clan&&S.blood&&S.blood[cl]&&f.role==='Mother'?cl:S.clan);
      if(!par&&!(f.sib&&f.age>=18&&f.age>S.age+2))return;if(cl&&c!==cl)return;L.push({ref:'fam:'+f.id,o:f,top:f.charId?'DCBAS'.indexOf((CHAR[f.charId]||{}).tier||'B'):par?(E.roll('kin|'+f.id)<.45?3:E.roll('kin|'+f.id)<.9?2:1):E.roll('kin|'+f.id)<.6?2:1});});
    var p=S.partner;if(p&&hasPartner()&&(cl?p.clan===cl:true)&&p.age>=18&&S.age>=18)L.push({ref:'par:'+(p.id||p.charId||p.name),o:p,top:p.charId?'DCBAS'.indexOf((CHAR[p.charId]||{}).tier||'B'):2,love:1});
    return L;}
  function shortV(v){return vname(v).replace(/gakure$/,'');}
  function homeOf(n){var na=tech(n).na;return n.rank==='B'||!FROM[na]?S.village:FROM[na];} // the strong scrolls of a nature lie in the village of that nature

  var PK='',PT={};
  function practised(k){ // how often you've practised jutsu of this kind, all together
    var q=S.prac||{},I=Object.keys(q),key=S.name+S.by+'|'+I.length+'|'+I.reduce(function(a,id){return a+q[id];},0);
    if(key!==PK){PK=key;PT={};I.forEach(function(id){var n=findNode(id);if(n&&S.learned[id]&&n.type==='technique'){var t=mtTrack(n);PT[t]=(PT[t]||0)+q[id];}});}return PT[k]||0;}

  /* ---- all ways to one jutsu. ok: you can go there now. why: otherwise, in words ---- */
  function ways(n){
    var L=[],t=tid(n),r=n.rank,cl=clanOf(n),need=NEED[r],full=left()<=0?'You’ve had '+limit()+' lessons this year. Next year again':'',rk=RANK_IDX[S.rank]||0;
    function add(k,x,why,o){L.push(Object.assign({k:k,x:x,why:why||'',ok:!why&&!full},o));if(!why&&full)L[L.length-1].why=full;}
    if(!t||!need)return L;
    if(n.iv){INVENT.ways(n,used).forEach(function(w){add(w.k,w.x,w.why,{ref:w.ref||undefined});});return L;}
    /* somebody who knows it */
    var out=0,all=PATHS.techs(n),who=all.length>1?all.reduce(function(a,x){return a.concat(knowers(x).filter(function(c){return a.indexOf(c)<0;}));},[]):knowers(t);who.map(function(c){return [c,isMet(CHAR[c])?0:CHAR[c].village===S.village?1:2];}).sort(function(a,b){return a[1]-b[1]||tcBond(b[0])-tcBond(a[0]);}).forEach(function(q){
      var c=q[0],P=CHAR[c],st,why='',nm;if(tcDead(c)||S.canonId===c||'DCBAS'.indexOf((D.techs[t]||{}).r)>age(c))return;if(q[1]&&out>=2)return;if(q[1])out++;nm=EP.first?EP.first(P.name,c):P.name;
      st=WLEDGER.actorStatus(c,S);if(q[1])why='You haven’t met '+(P.sex==='f'?'her':'him')+' yet';else if(st&&!st.available&&st.exists)why={captive:'is being held captive',missing:'is missing',injured:'is hurt'}[st.state]||'is away';
      else if((st=tcCanTeach(c)))why=st==='is too young to teach'?'Too young to teach':st;else if(tcHostile(c))why='The two of you are on different sides';else if(tcAskedThisYear(c))why='You’ve had your hour this year. Next year again';
      else{var g=tcGate(t),b=tcBond(c),B;if(b<g)why='Bond '+g+' first (now '+b+')';else if((B=tcBlockOf(c,t)))why=B.charAt(0).toUpperCase()+B.slice(1);}
      add('person','Ask '+P.name,why,{cid:c,ref:'npc:'+c,met:!q[1],num:why&&!q[1]});});
    /* the family */
    if(!n.nk&&!n.tc)kinOf(cl).forEach(function(q){
      if(q.top<'DCBAS'.indexOf(r)||!cl&&(E.roll('art|'+q.ref+arts(n)[0])>.22||E.roll('fam|'+q.ref+n.id)>.4)||q.o.charId&&knowers(t).indexOf(q.o.charId)>=0)return;var a={B:10,A:14,S:18}[r],b=q.o.rel||0,nm=q.o.name.split(' ')[0],who=q.love?nm:(q.o.role==='Mother'?'your mother':q.o.role==='Father'?'your father':nm);
      add('family','Ask '+who,S.age<a?'Not before you’re '+a:b<40?'Bond 40 first (now '+Math.round(b)+')':used('family')?'One evening a year is for this at home':'',{ref:q.ref});});
    /* the sensei */
    var se=S.team&&S.team.sensei;if(se&&!n.nk&&!n.tc&&tbAlive({id:se.id,canon:se.canon,dead:se.dead,retired:se.retired},1).ok&&knowers(t).indexOf(se.id)<0&&(!cl||(CHAR[se.id]||{}).clan===cl)&&(r==='B'||r==='A'&&E.roll('sen|'+se.id)<.5)&&E.roll('sen|'+se.id+arts(n)[0])<.45){
      var sb=tbBond({id:se.id,canon:se.canon});add('sensei','Ask your sensei, '+se.name.replace(/^Jōnin /,''),sb<35?'Bond 35 first (now '+sb+')':used('sen')?'You’ve already had a lesson this year':'',{ref:'sen:'+se.id});}
    /* the clan */
    if(cl){var st0=typeof S.clanStanding==='number'?S.clanStanding:50,ns=need.st+(cl===S.clan?0:10),young=S.age<need.age;
      if(gone(cl))add('place',{clan_uchiha:'The cellar under the Naka Shrine',clan_uzumaki:'The Uzumaki mask temple outside Konoha',clan_otsutsuki:'The old stone'}[cl],young?'Not before you’re '+need.age:used('place')?'You were there this year':'',{cl:cl});
      else if(cl===S.clan&&khIsHead())add('head','Open the clan’s box. You’re the head',used('head')?'You’ve already sat over it this year':'',{});
      else{var e=elderOf(cl);add('elder','Ask the elders of the '+cname(cl),S.rogue&&S.rogue.active?'You left. They don’t open the door':young?'The elders say no before you’re '+need.age:st0<ns?'The elders want clan standing '+ns+' (now '+Math.round(st0)+')':used('elder')?'They’ve heard you this year. Next year again':'',{ref:'eld:'+cl,cl:cl,nay:young?'young':st0<ns?'standing':''});
        if(cl===S.clan&&mbOn()){var m=mbS(),has=mbLibList().indexOf(n)>=0;if(has||r==='B'||r==='A'&&m.rk>0)add('box','Read it in the clan library',!has?r==='S'?'Only for elders of the clan':'Only for trusted members: standing 50 and two clan missions':m.ap<=0?'No clan actions left this year':'',{});}}}
    /* scrolls */
    if((n.open||!cl)&&!n.tc&&!n.nk){var h=homeOf(n),base=n.adapt?null:n;
      if(S.lib&&S.lib[n.id])add('scroll','Read the scroll. You’ve got it at home',techRankMin(r)>rk?rankLabel(techRankMin(r))+' first':'',{});
      else if(base&&h===S.village)add('shelf','A scroll in the library of '+shortV(S.village),n.open?libScrollBlock(base)||'':rk<libRankIdx((LIB_TIER[r]||LIB_TIER.S).rank)?rankLabel(libRankIdx((LIB_TIER[r]||LIB_TIER.S).rank))+' first':'',{});
      else if(base&&S.village!=='village_none'){var need2=libRankIdx((LIB_TIER[r]||LIB_TIER.S).rank),pay=price(r),bad=wdAtWar(h)||wdRel(h)<=-30;
        add('abroad','A scroll in '+shortV(h),rk<need2?rankLabel(need2)+' first':bad?shortV(h)+' doesn’t let you in: you’re at odds':S.ryo<pay?fmt(pay)+' ryō for the copy (you have '+fmt(S.ryo)+')':used('abroad')?'You’ve made that trip this year':'',{v:h,pay:pay});}
      if(r!=='S'){var hr=r==='B'?3:RANK_IDX.jonin,ly=(S.tc.lwh||-9)+3-curYear();add('hunt','Hunt somebody who carries a stolen copy',rk<hr?rankLabel(hr)+' first':ly>0?'No trace at the moment. Perhaps in '+ly+' year'+(ly>1?'s':''):'',{});}}
    var sat=S.inv&&(S.inv.scrolls||[]).indexOf(t)>=0;if(sat&&!(S.lib&&S.lib[n.id]&&n.open))add('scroll','Read the scroll in your satchel',tqBlock(n,true)||'',{sat:1});
    /* alone, from what you already know */
    if(n.nk)add('alone','Nobody can show you: work it out yourself','',{});
    else if(r==='S'?n.sg&&sgOpen(SG_BY_NODE[n.id]):!n.tc){var k=mtTrack(n),have=practised(k),want=r==='B'?10:r==='A'?20:30;
      add('alone','Work it out yourself',have<want?'Practise '+mtName(k).replace(/^\S+ /,'').replace(/([^u])$/,'$1 jutsu')+' '+(want-have)+' more times':used('alone')?'One riddle a year':'',{});}
    try{if(hasKG('kg_sharingan')&&!S.blind&&tcCopyable(t))L.push({k:'copy',x:'Your Sharingan',why:'Can take it from an enemy who uses it on you',ok:false});}catch(_){}
    return L;}
  function price(r){return r==='S'?40000:r==='A'?6000:2500;}
  /* the best way that is open, or the closed one that is nearest */
  var ORDER={pupil:-2,notes:-1,scroll:0,head:1,person:2,sensei:3,family:4,box:5,elder:6,place:7,shelf:8,abroad:9,hunt:10,alone:11,copy:12};
  function best(L){return L.slice().sort(function(a,b){return (b.ok-a.ok)||ORDER[a.k]-ORDER[b.k];})[0]||null;}
  function told(w){return w.ok?w.x:w.k==='elder'?w.why:w.k==='person'||w.k==='family'||w.k==='sensei'?w.x+': '+w.why.charAt(0).toLowerCase()+w.why.slice(1):w.why;}
  var PASS=false,_nb=nodeBlock;nodeBlock=function(n){
    var b=_nb.apply(this,arguments);if(b||PASS||!S||!strong(n))return b;var L=ways(n);if(L.some(function(w){return w.ok;}))return null;var w=best(L);return w?told(w):'Nobody you know can show you this yet';};

  /* ---- learning ---- */
  function manual(){return E.manual();}
  function grant(n,hint){if(S.learned[n.id])return true;if(n.open){S.lib=S.lib||{};S.lib[n.id]=1;}mtLearn(n.id,{hint:hint,free:true});try{sgSync();}catch(_){}return !!S.learned[n.id];}
  function mark(n,w){ // what this way costs
    if(w.k==='family')use('family',1);else if(w.k==='sensei')use('sen',1);else if(w.k==='shelf'){use('shelf',1);if(n.open)libTake(n.id);}else if(w.k==='abroad'){use('abroad',1);S.ryo-=w.pay;}else if(w.k==='hunt'){use('hunt',1);S.tc.lwh=curYear();}
    else if(w.k==='scroll'){use('scroll');if(w.sat){var i=S.inv.scrolls.indexOf(tid(n));if(i>=0)S.inv.scrolls.splice(i,1);}}else if(w.k==='box'){use('box',1);mbUse();mbCs(1);}else if(w.k==='elder'||w.k==='head'||w.k==='place'||w.k==='alone'||w.k==='notes'||w.k==='pupil')use(w.k,1);else if(w.k==='person')use('p|'+w.cid,1);}
  var LINE={family:'{T} showed you {J}.',sensei:'{T} taught you {J}.',elder:'The elders let you learn {J}.',head:'You read {J} in the clan’s box.',box:'You learned {J} in the clan library.',place:'You found {J} where your clan had hidden it.',scroll:'You learned {J} from a scroll.',shelf:'You learned {J} from a scroll of your village.',
    abroad:'You brought {J} home from another village.',hunt:'You took {J} from somebody who had stolen it.',notes:'You learned {J} from the notes of your family.',pupil:'{T} showed you {J}, exactly the way it was shown to them.',alone:'Nobody showed you {J}. You found it yourself.',person:'{T} taught you {J}.'};
  function line(ls){var p=ls.ref&&EP.person(ls.ref),n=findNode(ls.n)||{};return LINE[ls.k].replace('{T}',p?p.name:'Somebody').replace('{J}',n.name||'it');}
  /* a life nobody watches: whoever is ready to teach, teaches */
  function quiet(n){
    var w=best(ways(n));if(!w||!w.ok)return false;mark(n,w);if(w.k==='person'){tcS().y[w.cid]=curYear();tcAddBond(w.cid,2);}
    log('📜 '+line({n:n.id,k:w.k,ref:w.ref}),'good');return grant(n,'');}
  learn=function(id){var n=S&&findNode(id);if(!n||!strong(n)||S.learned[id])return RAW.apply(this,arguments);if(!nodeVisible(n)||nodeBlock(n))return false;var w=best(ways(n));return manual()?go(n,w):quiet(n);};
  var _ml=mtLearn;mtLearn=function(id,o){var n=findNode(id);if(!(o&&o.free)&&n&&strong(n)&&manual()&&S&&!S.learned[id]){var b=nodeBlock(n);if(b){toast('Not yet: '+b);return false;}return go(n,best(ways(n)));}return _ml.apply(this,arguments);};
  /* without asking anybody: a fight or a school has shown it already. rule(n): what else is in the way */
  function raw(id){PASS=true;try{return RAW(id);}finally{PASS=false;}}
  function rule(n){PASS=true;try{return nodeBlock(n);}finally{PASS=false;}}

  /* ---- the scenes ---- */
  E.role('tutor',function(){var ls=S.en&&S.en.ls;if(ls&&ls.ref)return [ls.ref];var L=EP.cands('sensei').concat(EP.cands('parent'));return L.length?[L[0]]:['eld:'+S.clan];});
  function now(){return S&&S.en&&S.en.ls||null;}
  function node(){var ls=now(),n=ls&&findNode(ls.n);return n||null;}
  E.kind('lesson',{title:'A lesson',icon:'📜',order:59,
    fields:{title:'str!',icon:'str',way:'list:str!',by:'list:person',scenes:'scenes!'},
    check:function(en,bad){(en.data.way||[]).forEach(function(k){if(!LINE[k]&&k!=='half'&&k!=='no'&&k!=='first')bad('way','no such way: '+k);});},
    scenes:function(en){return en.data.scenes;},skip:function(){return true;},block:function(){return 'comes when you go and learn something';},label:function(m){return m.en.data.title;},
    played:function(m,e,y,half){var ls=e.ls;if(!ls)return;e.last=ls.b.last;e.kind=ls.b.kind;e.mood=ls.b.mood;e.ls=null;if(!ls.no&&!ls.half&&!ls.bad&&!ls.done)done(ls,0);if(ls.b.cur)e.cur=ls.b.cur;if(ls.b.off)e.off=ls.b.off;}});
  E.condition('art',{args:'word',fn:function(a){var n=node();return !!n&&arts(n).indexOf(a[0])>=0;},say:function(a){return 'a jutsu of the kind '+a[0];}});
  E.condition('jrank',{args:'word',fn:function(a){var n=node();return !!n&&n.rank===a[0];},say:function(a){return 'a jutsu of rank '+a[0];}});
  E.condition('nay',{args:'word',fn:function(a){var l=now();return !!l&&l.no===a[0];},say:function(a){return 'a no because of '+a[0];}});
  E.condition('from',{args:'word',fn:function(a){var l=now();return !!l&&(l.v||'').replace('village_','')===a[0]||!!l&&(l.cl||'').replace('clan_','')===a[0];},say:function(a){return 'a place in '+a[0];}});
  E.word('jutsu',{fn:function(){var n=node();var c=S&&S.en&&S.en.iv,q=!n&&c&&c.it&&INVENT.item(c.it);return n?nice(n):q?q.name:'it';}});
  E.word('want',{fn:function(){var l=now(),n=node();return l&&l.w||(n?NUM(NEED[n.rank].age):'sixteen');}});
  E.word('fromv',{fn:function(){var l=now();return l&&l.v?shortV(l.v):'the next village';}});
  E.word('fee',{fn:function(){var l=now();return fmt(l&&l.pay||6000);}});
  function NUM(i){return ['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen','twenty'][i]||String(i);}
  function nice(n){return n.name.replace(/^(Fire|Water|Wind|Earth|Lightning|Wood|Lava|Boil|Ice|Magnet) Release: /,'').replace(/ \([^)]*\)$/,'').replace(/ (Technique|Jutsu)$/,'').replace(/^(Summoning|Barrier|Sage Art): /,'');}
  E.effect('teach',{args:'int',fn:function(a){var ls=now();if(!ls||ls.no||ls.half||ls.done)return '';return done(ls,+a||0)||'';}});   // teach:3: you have it, and three times of practice with it
  E.effect('botch',{check:function(){return '';},fn:function(a){var ls=now();if(ls)ls.bad=1;return a||'';}});                                                        // it doesn't work this year; the way stays open
  function done(ls,p){
    var n=findNode(ls.n);ls.done=1;if(!n)return '';if(S.learned[n.id])return '';log('📜 '+line(ls),'good');
    if(ls.k==='person')tcDone(ls.cid,ls.t,ls.sec);else grant(n,'');if(p&&S.learned[n.id]){S.prac=S.prac||{};S.prac[n.id]=Math.min(10,(S.prac[n.id]||0)+p);}return '🌀 New: '+nice(n);}
  var AGAIN=12; // years before you see the same lesson again; if there is nothing else, you learn it without a scene
  function choice(ls){ // the scene for this lesson: written for this person first, then what you haven't seen yet
    var e=E.state(),old=e.ls,y=curYear(),L=[],k=ls.no?'no':ls.half?/^(person|family|sensei|elder)$/.test(ls.k)?'half':'first':ls.k,who=ls.cid||ls.ref&&(EP.person(ls.ref)||{}).cid;e.ls=ls;
    try{E.moments().forEach(function(m){
      if(m.kind!=='lesson')return;var d=m.en.data,by=(d.by||[]).map(function(p){return E.full('person',p);}),s=m.d,w,at;if(by.length?by.indexOf(who)<0:d.way.indexOf(k)<0)return;if(by.length&&(ls.no||ls.half)&&d.way.indexOf(k)<0)return;
      if(s.a&&(S.age<s.a[0]||S.age>s.a[1])||s.yr&&(y<s.yr[0]||y>s.yr[1]))return;at=e.d[m.k];if(at!=null&&y-at<AGAIN)return;w=E.cast(s);if(!w)return;var C=E.plain(m.en.id,w);if(s.when&&!E.test(s.when,C))return;
      L.push([(at==null?0:1000+at)+(by.length&&at==null?-500:0)+(s.when?-20:0)+(/jrank\.S/.test(s.when||'')?-300:0)+(s.pr?-s.pr:0)+E.roll('ls'+y+m.k+ls.n)*19,m.k]);});}
    finally{e.ls=old||null;}
    return L.length?L.sort(function(a,b){return a[0]-b[0];})[0][1]:null;}
  function play(ls){ // true: a scene is on the screen
    if(!manual())return false;var e=E.state(),k;if(e.ls&&!(e.cur&&/^lesson\|/.test(e.cur.k)))settle();if(e.ls||e.trs)return false;ls.y=curYear();k=choice(ls);if(!k)return false;
    ls.b={last:e.last==null?null:e.last,kind:e.kind||null,mood:e.mood||null,cur:e.cur||null,off:e.off||null};e.ls=ls;e.cur=null;if(!E.start(k)){e.ls=null;e.cur=ls.b.cur;return false;}if(!HEADLESS)E.show();return true;}
  function settle(){ // the year is over and a lesson is still open: you finished it without anybody watching
    var e=S&&S.en,ls=e&&e.ls;if(!ls)return;e.cur=ls.b.cur;e.off=ls.b.off;e.last=ls.b.last;e.ls=null;if(!ls.no&&!ls.half&&!ls.bad&&!ls.done)done(ls,0);}
  /* somebody gives you this for sure (a drill, a reward, a scroll): with a scene, or without */
  function earn(n,w){var ls=Object.assign({n:n.id,t:tid(n)},w);if(play(ls))return true;log('📜 '+line(ls),'good');return grant(n,'');}
  /* you go there */
  function go(n,w){
    if(!w||S.learned[n.id])return false;var big=LEGEND.gate(n);if(big==='ask')return LEGEND.ask(n,function(){go(n,ways(n).filter(function(x){return key(x)===key(w);})[0]);});if(big==='story'){LEGEND.open();return false;}if(big){toast(big+'.');return false;}
    var ls={n:n.id,t:tid(n),k:w.k,ref:w.ref,cid:w.cid,v:w.v,cl:w.cl,pay:w.pay},p,no='';
    if(now()||S.en&&S.en.trs){toast('You’re in the middle of something.');return false;}var b=_nb(n);if(w.k!=='person'&&b&&!(n.open&&!libOwned(n)&&w.k!=='alone')){toast('Not yet: '+b);return false;}
    if(w.k!=='person'){var mb=PATHS.why(n)||mtBlock(n)||(famMissing(n)[0]?'Learn '+famMissing(n)[0].name+' first':'')||natGate(n);if(mb){toast('Not yet: '+mb);return false;}}
    if(!w.ok){if(!canNag(w)){toast(w.why);return false;}no=w.k==='elder'?w.nay:/different sides/.test(w.why)?'foe':'bond';}
    if(w.k==='person'&&!no){tcAsk(w.cid,ls.t);return true;}
    if(w.k==='person'){if(tcAskedThisYear(w.cid))return false;tcS().y[w.cid]=curYear();}
    if(!no&&(w.k==='elder'||w.k==='sensei')){p=w.k==='sensei'?.85:clamp(.65+(S.clanStanding-NEED[n.rank].st)/60,.4,.95);if(E.roll('ask|'+curYear()+n.id+w.k)>=p)no=w.k==='elder'?'vote':'busy';}
    if(no){ls.no=no;if(w.k==='elder')use('elder');else if(w.k==='sensei')use('sen');else if(w.k==='family')use('family');if(!play(ls))toast(w.why||'Not this year.');render();return true;}
    mark(n,w);if(LEGEND.first(n,w)){ls.half=1;LEGEND.had(n);if(!play(ls))toast('That was the first lesson. Next year the second one.');save();render();return true;}
    if(!play(ls)){log('📜 '+line(ls),'good');grant(n,'');toast(line(ls));render();}return true;}
  function canNag(w){return !w.ok&&left()>0&&(w.k==='elder'&&!!w.nay&&!used('elder')||w.k==='family'&&/^Bond/.test(w.why)&&!used('family')||w.k==='sensei'&&/^Bond/.test(w.why)&&!used('sen')||w.k==='person'&&w.met&&!tcAskedThisYear(w.cid)&&(/^Bond/.test(w.why)||/different sides/.test(w.why)));}
  var _tca=tcAsk;tcAsk=function(cid,t){if(manual()&&'BAS'.indexOf(tcRank(t))>=0&&left()<=0){toast('You’ve had '+limit()+' lessons this year. Next year again');return false;}return _tca.apply(this,arguments);};
  /* teach.js calls these three */
  function person(cid,t,x){return Object.assign({n:tcTarget(t).id,t:t,k:'person',cid:cid,ref:'npc:'+cid},x);}
  function refuse(cid,t,why){return play(person(cid,t,{no:why}));}
  function middle(cid,t){return play(person(cid,t,{half:1}));}
  function last(cid,t,sec){use('p|'+cid,1);return play(person(cid,t,{sec:sec?1:0}));}

  /* ---- the screen ---- */
  var ICON={person:'🗣️',family:'🏠',sensei:'🥋',elder:'⛩️',head:'👑',box:'📚',place:'🏚️',scroll:'📜',shelf:'📚',abroad:'🧭',hunt:'⚔️',notes:'📓',pupil:'🗣️',alone:'🌙',copy:'👁️'};
  var VERB={person:'Ask',family:'Ask',sensei:'Ask',elder:'Ask',head:'Open',box:'Read',place:'Go',scroll:'Read',shelf:'Read',abroad:'Go',hunt:'Go',notes:'Read',pupil:'Ask',alone:'Try'};
  function rows(n){
    var L=ways(n).sort(function(a,b){return (b.ok-a.ok)||ORDER[a.k]-ORDER[b.k];}),base=PATHS.why(n)||mtBlock(n)||(famMissing(n)[0]?'Learn '+famMissing(n)[0].name+' first':'')||natGate(n)||'';
    if(n.requires)n.requires.some(function(id){var p=findNode(id);if(p&&!S.learned[id]&&!base&&!n.open){base='Learn '+p.name+' first';return true;}return false;});
    return L.slice(0,7).map(function(w){return {w:w,go:w.ok&&!base,nag:!base&&canNag(w),base:base};});}
  function key(w){return w.k+(w.cid||w.ref?'~'+(w.cid||w.ref):'');}
  function shows(n){return !!n&&!!S&&S.alive&&!S.learned[n.id]&&(strong(n)||!!n.tc)&&(!!tid(n));}
  function html(n){
    var L=rows(n);return '<div class="sh-sub">Where it can come from</div><div class="lw">'+(L.map(function(q){var w=q.w;
      return '<div class="lw-r'+(w.ok?' ok':'')+'"><span>'+ICON[w.k]+'</span><div><b>'+esc(w.x)+'</b><small>'+esc(w.ok?q.go?'':'Not yet: '+q.base:w.why)+'</small></div>'+(q.go||q.nag?'<button type="button" class="stbtn sm'+(q.go?' pri':'')+'" data-a="lw" data-g="'+esc(n.id+'|'+key(w))+'">'+(q.go?VERB[w.k]:'Ask anyway')+'</button>':'')+'</div>';}).join('')||'<div class="muted">Nobody you know can do this. Get around a bit: the more people you meet, the more ways there are.</div>')+
      '</div><div class="muted lw-n">'+left()+' of '+limit()+' lessons left this year</div>';}
  function click(g){var i=g.indexOf('|'),n=findNode(g.slice(0,i)),k=g.slice(i+1),w=n&&ways(n).filter(function(x){return key(x)===k;})[0];if(!w)return;go(n,w);save();render();}
  function shut(){modalOn=false;$('modal').classList.remove('on');}
  function sheet(id){var n=findNode(id)||OPEN_BY_ID[id];if(!n)return;queueModal({title:n.name,tag:n.rank+'-rank',html:(tech(n).d?'<p class="muted">'+esc(tech(n).d)+'</p>':'')+html(n),choices:[{text:'Close'}],bind:function(){bind($('mbox'));}});}
  function bind(box){Array.prototype.forEach.call(box.querySelectorAll('[data-a="lw"]'),function(b){b.onclick=function(){shut();click(b.getAttribute('data-g'));if(!modalOn)nextModal();};});Array.prototype.forEach.call(box.querySelectorAll('[data-lws]'),function(b){b.onclick=function(){shut();sheet(b.getAttribute('data-lws'));};});}
  /* everybody and everything that would show you something this year */
  var OP=null; // the same question in the same situation gets the same answer
  function open(){var k=JSON.stringify([S.lineage,S.name,S.age,S.rank,S.level,S.ryo,S.village,S.clanStanding,S.blood,S.kg,S.nat,S.learned,S.mast,S.tc,S.npc,S.family,S.team,S.pa,S.lib,S.world&&S.world.dead]);if(!OP||OP.k!==k)OP={k:k,L:look()};return OP.L.slice();}
  function look(){
    var seen={},L=[];clanNodes(S.clan).concat(OPEN_NODES.filter(function(n){return !n.tc&&!n.adapt;}),tcMet()).forEach(function(n){if(!tid(n)||seen[n.id]||seen[tid(n)]||tcKnown(tid(n))||S.learned[n.id]||!strong(n)&&!n.tc)return;seen[n.id]=seen[tid(n)]=1;if(PATHS.why(n)||mtBlock(n)||famMissing(n).length||natGate(n))return;
      if(!n.open&&_nb(n))return;var o=ways(n).filter(function(w){return w.ok;});if(o.length)L.push([n,best(o),o.length]);});
    return L.sort(function(a,b){return 'DCBAS'.indexOf(b[0].rank)-'DCBAS'.indexOf(a[0].rank)||ORDER[a[1].k]-ORDER[b[1].k]||(a[0].name<b[0].name?-1:1);});}
  function tcMet(){var o=[];Object.keys(S.npc||{}).forEach(function(c){if(CHAR[c]&&isMet(CHAR[c]))tcKnows(c).forEach(function(t){if('BAS'.indexOf(tcRank(t))>=0)o.push(tcTarget(t));});});return o;}
  function board(){
    var L=open(),by={},K=[];L.forEach(function(q){var w=q[1],k=w.x;if(!by[k]){by[k]={w:w,l:[]};K.push(k);}by[k].l.push(q[0]);});
    queueModal({title:'🗣️ Who would teach you',html:'<p class="muted">Strong jutsu come from people and deeds. '+left()+' of '+limit()+' lessons left this year.</p>'+(K.sort(function(a,b){return ORDER[by[a].w.k]-ORDER[by[b].w.k];}).slice(0,14).map(function(k){var q=by[k];
      return '<div class="lw-g"><b>'+ICON[q.w.k]+' '+esc(k)+'</b>'+q.l.slice(0,5).map(function(n){return '<button type="button" class="lw-j" data-lws="'+esc(n.id)+'"><i>'+n.rank+'</i> '+esc(nice(n))+'</button>';}).join('')+(q.l.length>5?'<small class="muted">and '+(q.l.length-5)+' more</small>':'')+'</div>';}).join('')||'<p>Nobody at the moment. Tap a locked jutsu in the tree: it tells you who could, and what is missing.</p>'),choices:[{text:'Close'}],bind:function(){bind($('mbox'));}});}
  function bar(){return S&&S.alive&&S.age>=6?'<button type="button" class="lib-open" data-a="lwb"><span>Teachers</span></button>':'';}
  var _ta=treeAction;treeAction=function(a,g){if(a==='lw')return click(g);if(a==='lwm')return sheet(g);if(a==='lwb')return board();return _ta.apply(this,arguments);};
  var _ag=ageUp;ageUp=function(){try{settle();}catch(x){if(window.SL_DEBUG)throw x;}return _ag.apply(this,arguments);};
  spread();
  return {ways:ways,strong:strong,arts:arts,best:best,told:told,go:go,earn:earn,raw:raw,rule:rule,play:play,refuse:refuse,middle:middle,last:last,shows:shows,html:html,sheet:sheet,board:board,bar:bar,open:open,left:left,limit:limit,elder:elderOf,gone:gone,kin:kinOf,choice:choice,now:now,settle:settle,knowers:knowers,nice:nice,NEED:NEED,EXPERT:EXPERT,LINE:LINE,manual:manual,homeOf:homeOf,shortV:shortV,canNag:canNag};
})();
window.LW=LW;
