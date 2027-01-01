/* ---------- house.js: who decides in your clan ----------
   clanhead.js owns the moods of the four groups, clanlife.js your rank. This gives each group a voice with a name, a wish, friends and a grudge, and lets them vote.
   One evening a year, because the player goes there. A vote is never a dice roll: tally() counts, and the button shows the hands beforehand.
   S.hs = {clan, y, v:{el|main|br|yt:{n,x,by,a,t}}, g:[{a,b,w,y,old}] (grudges; b 'you' or a voice, old: it was your parent), p:['br+yt'] (friends), f:{br:1} (promises), law:'open'|'shut',
     wed:[{c,y,n}], ic (the clan asking for a marriage), nx:{k,n,y} (who follows), hn:{n,k,after} (a head the clan chose), war:{r,y}, split:{r,n,who,y}, k (evenings used), gen, par, won}. Texts: house-scenes.js. */
var HOUSE=(function(){
  var E=ENGINE,EP=EPISODE,KEY=['el','main','br','yt'],GR={el:'the elders',main:'the main family',br:'the branch family',yt:'the young ones'},AGE={el:[61,70],main:[37,46],br:[31,42],yt:[19,23]},PAST={el:84,main:66,br:62,yt:32},
    WISH={el:['keep the scrolls behind one door','see the old rites kept','have the last word on every marriage'],main:['keep the head in the family','marry the clan into better houses','be asked first'],br:['read what the main family reads','have a hand that counts','hear the names of the branch’s dead read out'],yt:['learn it now and not at forty','choose for themselves whom to marry','see the world past the gate']},
    PERS={el:'proud',main:'serious',br:'fierce',yt:'cheerful'},
    M_=['Shōgo','Teppei','Iori','Masaru','Yasuo','Genzō','Kōhei','Sadao','Eiji','Nobuo'],F_=['Tomoe','Kazuha','Shizue','Mitsuki','Orie','Chihiro','Natsuko','Fumiko','Sayo','Yoriko'],
    NOT=/^clan_(otsutsuki|hatake|namikaze|kaguya|yuki|oc)$/,
    SAY={seat:'Four cushions have been laid out, and one’s free.',scroll:'Somebody has read something they shouldn’t have.',match:'There’s a go-between in the hall, with cakes.',field:'There’s a stone with too few names on it.',chair:'Who comes after?',cradle:'They’re talking about your heir, and you aren’t in the room.',crack:'Half of the cushions are empty.',night:'There’s light in the courtyard, and it isn’t lanterns.',river:'Smoke is rising on the other bank.',feast:'They need a longer table.',
      blame:'Somebody’s at the door who knew your parent.',owed:'A promise is standing at the gate. It’s older than you.',roof:'Two roofs, one name.'};
  function hs(){var h=S.hs;if(!h||typeof h!=='object'||h.clan!==S.clan)h=S.hs={clan:S.clan,g:[],p:[],f:{},wed:[]};if(!h.v)h.v={};KEY.forEach(function(k,i){if(!h.v[k])h.v[k]=make(h,k,i);});return h;}
  function make(h,k,i,old){
    var q='hs'+S.name+S.clan+k+(old?old.n+curYear():''),x=E.roll(q+'x')<.5?'m':'f',P=x==='m'?M_:F_,used=KEY.map(function(z){return h.v[z]&&h.v[z].n;}).concat(old?old.n:[],S.name.split(' ')[0],(S.family||[]).concat(S.kids||[],S.partner||[]).map(function(f){return String(f&&f.name||'').split(' ')[0];})),n,j=Math.floor(E.roll(q+'n')*P.length);
    for(n=P[j];used.indexOf(n)>=0;)n=P[j=(j+1)%P.length];var a=AGE[k];return {n:n,x:x,by:curYear()-a[0]-Math.floor(E.roll(q+'a')*(a[1]-a[0]+1)),a:Math.floor(E.roll(q+'w')*3),t:old?Math.round(50+(old.t-50)/2):k==='main'&&!(S.pol&&S.pol.mf)?42:50};}
  function gone(){var f=S.ledger&&S.ledger.flags||{},y=curYear();return S.clan==='clan_uchiha'&&y>=70&&!(f['massacre.occurred']===false||f['massacre.refuge']||S.arc&&(S.arc.prev&&S.arc.prev[70]||S.arc.f&&S.arc.f.uchihaSafe)||f['world.uchiha_accord'])||f['massacre.occurred']===true&&S.clan==='clan_uchiha';}
  function on(){return !!(S&&S.alive&&S.clan&&S.clan!=='clanless'&&CLAN[S.clan]&&!NOT.test(S.clan)&&!bjWS()&&S.village!=='village_none'&&!(S.rogue&&S.rogue.active)&&!gone());}
  function cur(){return S&&S.en&&S.en.hs||null;}
  function busy(){var e=S.en;return !!(cur()||e&&(e.ls||e.iv||e.ap||e.ck||e.ln||e.wh||e.par||e.trs));}
  function v(k){return hs().v[k];}
  function away(k){var s=hs().split;return !!s&&s.r===k;}
  function wrong(a,b){return hs().g.some(function(x){return x.a===a&&(!b||x.b===b);});}
  function rebel(){var h=hs();if(h.war)return h.war.r;if(h.split)return h.split.r;var n={br:.5,main:.2,el:0};h.g.forEach(function(x){if(n[x.a]!=null)n[x.a]+=x.old?.5:1;});if(h.nx&&h.nx.k==='br')n.br-=2;if(h.nx&&h.nx.k==='main')n.main-=2;return Object.keys(n).sort(function(a,b){return n[b]-n[a];})[0];}
  function stays(){return rebel()==='main'?'br':'main';}
  function old(k){return curYear()-v(k).by;}
  function headName(){return khIsHead()?S.name:cbLeader();}
  function inlaws(){ // every house you married into has a cushion. Two at the most
    var h=hs(),L=h.wed.map(function(w){return w.c;}),p=S.partner;if(p&&p.alive&&p.clan&&p.clan!==S.clan&&p.clan!=='clanless'&&CLAN[p.clan]&&p.status==='married')L.unshift(p.clan);
    Object.keys(S.cdp&&S.cdp.r||{}).forEach(function(c){if(S.cdp.r[c].mb&&CLAN[c])L.push(c);});return L.filter(function(c,i){return L.indexOf(c)===i;}).slice(0,2);}

  /* ---- the vote ---- */
  var BASE={open:{el:-2,main:-1.5,br:3,yt:2},match:{el:-1,main:3,br:-1.5,yt:-.5},me:{el:-.5,main:-2,br:0,yt:1},eldest:{el:.5,main:3.5,br:-4,yt:-1},cousin:{el:-.5,main:-3.5,br:4,yt:2},blood:{el:-.5,main:2.5,br:-3,yt:-1},terms:{el:-1.5,main:-1,br:2,yt:2},home:{el:-1.5,main:-1,br:3,yt:1.5}},
    MAT={open:'everybody may read the scrolls',match:'the marriage',me:'you as the next head',eldest:'the main family’s candidate',cousin:'the branch’s candidate',blood:'your own child as the next head',terms:'the settlement',home:'bringing them home'};
  function tally(m){
    var h=hs(),B=BASE[m],lean={},out=[],yes=0,no=0,mf=!!(S.pol&&S.pol.mf),W={el:2,main:2,br:h.hand?2:1,yt:1};if(!B)throw Error('nobody votes about '+m);
    KEY.forEach(function(k){var x=v(k),l=B[k]+(x.t-50)/12;if(h.f[k])l+=2;h.g.forEach(function(g){if(g.a===k&&g.b==='you')l-=g.old?1:2.5;});
      if(h.law==='open')l+=k==='br'||k==='yt'?1:k==='el'?-1:0;if(h.law==='shut')l+=k==='br'||k==='yt'?-1:k==='el'?1:0; // who may read decides who follows
      if(m==='me')l+=((S.clanStanding==null?50:S.clanStanding)-50)/20+(mf?(k==='main'?1.5:k==='br'?-1:0):(k==='main'?-.5:k==='br'?1:0));if(m==='cousin'&&wrong(k,'br')||m==='eldest'&&wrong(k,'main'))l-=2;lean[k]=l;});
    var own=Object.assign({},lean);h.p.forEach(function(p){p=p.split('+');lean[p[0]]+=own[p[1]]/2;lean[p[1]]+=own[p[0]]/2;}); // friends pull each other along
    function add(n,w,l){out.push({k:n,w:w,yes:l>0});if(l>0)yes+=w;else no+=w;}
    KEY.forEach(function(k){if(!away(k))add(k,W[k],lean[k]);});inlaws().forEach(function(c){add(c,1,(S.rel[c]||0)/25+(m==='match'?2:.5));});
    var me=khIsHead()?3:(S.mb&&S.mb.rk>=2?2:1);out.push({k:'you',w:me,yes:true});yes+=me;if(!khIsHead())add('head',1,(lean.main+lean.el)/2);
    return {yes:yes,no:no,win:yes>no||yes===no&&khIsHead(),L:out,lean:lean};}
  E.vote=function(m){return tally(m);};E.vote.known=function(m){return !!BASE[m];};

  /* ---- who comes after ---- */
  function chosen(){var n=S&&S.hs&&S.hs.clan===S.clan&&S.hs.hn;return n&&!(n.after&&cbLiving(n.after))&&!wsOn()?n:null;}
  var _hc=khHeadChar;khHeadChar=function(){return chosen()?null:_hc.apply(this,arguments);};
  var _lo=cbLocal;cbLocal=function(){var n=chosen();return n?n.n+' '+cname(S.clan):_lo.apply(this,arguments);};
  function canonHead(){var c=!khIsHead()&&khHeadChar();return c&&/head|leader|patriarch|matriarch/i.test(c.role||'')?c:null;}
  function follow(k){
    var h=hs(),c=canonHead();if(k==='you'){h.nx={k:'you',y:curYear()+(c?3:0)};if(!c)seat();else if(S.mb||mbOn())mbS().rk=3;return;}
    h.nx={k:k,n:v(k).n,y:curYear()};if(!khIsHead())h.hn={n:v(k).n,k:k,after:c?c.id:null};}
  function seat(){if(khIsHead())return;p4ensure(S);khTakeHead0();var h=hs();h.nx=null;h.hn=null;log('👑 The clan has voted. You lead the '+cname(S.clan)+'.','good');}
  function khTakeHead0(){p4givePost('clan_head');var c=khEnsure();c.power=Math.max(c.power,45);S.clanStanding=clamp((S.clanStanding||50)+6,0,100);if(S.mb){S.mb.plot=0;S.mb.rk=0;}}

  /* ---- what comes next ---- */
  function entry(id){return E.list('house').filter(function(x){return x.id===id;})[0];}
  function first(id){var en=entry(id);return en&&en.data.scenes.filter(function(s){return E.test(s.if,E.plain(id));})[0]||null;}
  function wait(s){var h=hs(),n=s&&s.hot?1:2;if(TRAIN.away())return 'You’re on the road';if(S.crisis&&S.crisis.active)return 'Something bigger is going on';if(h.y!=null&&curYear()-h.y<n)return 'The clan is quiet this year';return '';}
  function plan(raw){if(!on()||!E.manual()||S.age<16||(RANK_IDX[S.rank]||0)<RANK_IDX.genin)return null;E.state();var id='later',s=first(id);if(!s)s=first(id='table');return s&&(raw||!wait(s))?{id:id,s:s}:null;}

  /* ---- the engine ---- */
  E.kind('house',{title:'Your clan decides',icon:'🏯',order:59.9,fields:{title:'str!',icon:'str',scenes:'scenes!'},scene:{'if':'cond!',hot:'bool'},
    scenes:function(en){return en.data.scenes;},skip:function(){return true;},block:function(){return 'comes when you go there';},label:function(m){return m.en.data.title;},
    check:function(en,bad){(Array.isArray(en.data.scenes)?en.data.scenes:[]).forEach(function(s){if(!SAY[s.id])bad('scenes','the scene '+s.id+' has no line for its card');});},
    played:function(m,e){var c=e.hs;if(!c)return;back(e,c);hs().y=curYear();}});
  function back(e,c){e.last=c.b.last;e.kind=c.b.kind;e.mood=c.b.mood;e.hs=null;if(c.b.cur)e.cur=c.b.cur;if(c.b.off)e.off=c.b.off;}
  KEY.forEach(function(k){E.role('seat_'+k,function(){return on()?['seat:'+k]:[];});});
  E.role('seat_rebel',function(){return on()?['seat:'+rebel()]:[];});E.role('seat_stays',function(){return on()?['seat:'+stays()]:[];});
  var _ext=EP.EXT.person;EP.EXT.person=function(k,id,mk){
    if(k!=='seat')return _ext?_ext.apply(this,arguments):null;var x=v(id);return x?mk('seat:'+id,{id:'seat_'+id+'_'+x.n,name:x.n+' '+cname(S.clan),age:old(id),sex:x.x,pers:PERS[id],alive:true},'seat',{bond:x.t}):null;};
  function cond(n,args,say,f,chk){E.condition(n,{args:args,say:function(a){return say.replace('%',a&&a[0]||'');},fn:function(a){return on()&&!!f(a);},check:chk});}
  function is(L){return function(a){return L.indexOf(a[0])>=0?'':'must be one of '+L.join(', ');};}
  cond('law','word','the scrolls are %',function(a){return hs().law===a[0];},is(['open','shut']));
  cond('sore','word','% holds something against you',function(a){return wrong(a[0],'you');},is(KEY));
  cond('rebel','word','it is % who would go',function(a){return rebel()===a[0];},is(KEY));
  cond('likes','word','% is on your side',function(a){return v(a[0]).t>=60;},is(KEY));
  cond('parted','int','the clan has been divided for % years',function(a){return hs().split&&curYear()-hs().split.y>=+a[0];});
  cond('carries','word','your parent left % behind',function(a){var h=hs();return h.par&&(a[0]==='blame'?h.g.some(function(g){return g.old;}):a[0]==='promise'?Object.keys(h.f).some(function(k){return h.f[k]==='old';}):h.split);},is(['blame','promise','split']));
  function word(n,say,f){E.condition(n,{args:'',say:function(){return say;},fn:function(){return on()&&!!f();}});}
  word('evening','there is time for another visit',function(){return (hs().k||0)<2;});
  word('bitter','two grudges or more in the clan',function(){return hs().g.filter(function(g){return !g.old;}).length>=2;});
  word('clanwar','the clan is at war with itself',function(){return hs().war;});
  word('oldhead','a famous head who stays for now',function(){return canonHead();});
  word('mayrun','they would let you stand',function(){return S.age>=20&&(S.clanStanding==null?50:S.clanStanding)>=40;});
  word('wedin','another house has a cushion here',function(){return inlaws().length;});
  word('heirless','you have no child of your own',function(){return !(S.kids||[]).some(function(k){return k.alive;});});
  E.word('headname',{fn:function(){return headName().split(' ')[0];}});E.word('house',{fn:function(){return cname(hs().ic||S.clan);}});E.word('split',{fn:function(){return hs().split?hs().split.n:'the ones across the river';}});
  E.word('wish',{check:function(a){return KEY.indexOf(a)<0?'must be one of '+KEY.join(', '):'';},fn:function(a){return WISH[a][v(a).a];}});
  E.word('childname',{fn:function(){var c=khEnsure(),b=khBirthHeir();return String(c.heirName||b&&b.name||'your cousin').split(' ')[0];}});
  E.word('oldwrong',{fn:function(){var g=hs().g.filter(function(x){return x.old;})[0];return g?g.w:'something nobody says out loud';}});
  E.word('parentname',{fn:function(){return String(hs().par||'your parent').split(' ')[0];}});
  function fx(n,re,help,f){E.effect(n,{check:function(a){return re.test(String(a||''))?'':'must look like '+n+help;},fn:function(a){return f(String(a||''),hs())||'';}});}
  function mood(k,d){khF(k,d);}
  fx('voice',/^(el|main|br|yt|rebel|stays|all)[+-]\d+$/,':br+6',function(a){var m=/^(\w+?)([+-]\d+)$/.exec(a),d=+m[2],L=m[1]==='all'?KEY:[m[1]==='rebel'?rebel():m[1]==='stays'?stays():m[1]];L.forEach(function(k){v(k).t=clamp(v(k).t+d,0,100);mood(k,Math.round(d/2));});return L.length>1?'🏯 Everybody '+(d>0?'+':'−')+Math.abs(d):v(L[0]).n+' '+(d>0?'+':'−')+Math.abs(d);});
  fx('wrong',/^(el|main|br|yt|rebel|stays)-(el|main|br|yt|you)\|.{3,60}$/,':br-main|the scroll',function(a,h){var m=/^(\w+)-(\w+)\|(.+)$/.exec(a),k=m[1]==='rebel'?rebel():m[1]==='stays'?stays():m[1];if(h.g.some(function(g){return g.a===k&&g.b===m[2]&&g.w===m[3];}))return '';h.g.push({a:k,b:m[2],w:m[3],y:curYear()});h.p=h.p.filter(function(p){p=p.split('+');return !(p.indexOf(k)>=0&&p.indexOf(m[2])>=0);});return '🪨 '+v(k).n+' won’t forget it';});
  fx('amends',/^(el|main|br|yt|rebel|all|old)$/,':br',function(a,h){var k=a==='rebel'?rebel():a,n=h.g.length;h.g=h.g.filter(function(g){return !(a==='all'||a==='old'&&g.old||g.a===k);});return n>h.g.length?'🕊️ A grudge less':'';});
  fx('friends',/^(el|main|br|yt)\+(el|main|br|yt)$/,':br+yt',function(a,h){if(h.p.indexOf(a)<0)h.p.push(a);a=a.split('+');return '🤝 '+v(a[0]).n+' and '+v(a[1]).n;});
  fx('vow',/^(el|main|br|yt|rebel)$/,':br',function(a,h){a=a==='rebel'?rebel():a;h.f[a]=1;v(a).t=clamp(v(a).t+4,0,100);return '🎗️ You gave '+v(a).n+' your word';});
  fx('vowkept',/^(el|main|br|yt|old)$/,':br',function(a,h){Object.keys(h.f).forEach(function(k){if(k===a||a==='old'&&h.f[k]==='old')delete h.f[k];});});
  fx('vowbroken',/^(el|main|br|yt|old)$/,':br',function(a,h){var n=0;Object.keys(h.f).forEach(function(k){if(k===a||a==='old'&&h.f[k]==='old'){delete h.f[k];h.g.push({a:k,b:'you',w:'a broken promise',y:curYear()});v(k).t=clamp(v(k).t-15,0,100);n=k;}});return n?'🪨 '+v(n).n+' won’t forget it':'';});
  fx('calls',/^$/,'',function(a,h){h.k=(h.k||0)+1;});
  fx('scrolls',/^(open|shut)$/,':open',function(a,h){var c=khEnsure();h.law=a;c.locked=a==='shut'?1:0;mood('br',a==='open'?10:-10);mood('yt',a==='open'?8:-6);mood('el',a==='open'?-8:8);return a==='open'?'📜 Everybody may read now':'🔒 The scrolls stay shut';});
  fx('hand',/^$/,'',function(a,h){h.hand=1;mood('br',8);return '✋ The branch has a second hand';});
  fx('married',/^$/,'',function(a,h){var c=h.ic;if(!c||h.wed.some(function(w){return w.c===c;}))return '';h.wed.push({c:c,y:curYear(),n:v('main').n});S.rel[c]=clamp((S.rel[c]||0)+30,-100,100);khEnsure().power=clamp(khEnsure().power+4,0,100);return '💍 The '+cname(c)+' have a cushion here now';});
  fx('jilted',/^$/,'',function(a,h){if(h.ic){S.rel[h.ic]=clamp((S.rel[h.ic]||0)-20,-100,100);return '🍰 The '+cname(h.ic)+' take their cakes home';}});
  fx('follows',/^(you|main|br)$/,':main',function(a){follow(a);return a==='you'?'👑 The clan wants you':'👑 '+v(a).n+' comes next';});
  fx('heirsit',/^$/,'',function(a,h){var c=khEnsure(),b=khBirthHeir();h.nx=null;if(!c.heir&&b){c.heir=b.id;c.heirName=b.name;}return b?'👑 '+String(c.heirName).split(' ')[0]+' comes after you':'';});
  fx('uprising',/^$/,'',function(a,h){h.war={r:rebel(),y:curYear()};khEnsure().power=clamp(khEnsure().power-5,0,100);return '🔥 Your clan is at war with itself';});
  fx('truce',/^$/,'',function(a,h){if(!h.war)return '';var r=h.war.r,y=curYear();h.war=null;h.g=h.g.filter(function(g){return g.b==='you'&&(g.a!==r||g.y===y);});log('🕊️ The '+cname(S.clan)+' put their swords down in the courtyard.','good');return '🕊️ It’s over, and there’s still one clan';});
  function part(){var h=hs(),r=rebel(),c=khEnsure();if(h.split)return '';khFac();h.war=null;h.split={r:r,who:v(r).n,y:curYear(),n:'the River '+cname(S.clan)};c.mem=Math.max(5,Math.round(c.mem*.7));c.power=clamp(c.power-12,0,100);h.p=[];log('🏯 The clan has split. '+v(r).n+' leads '+h.split.n+' now.','bad');return '🏯 There are two clans now';}
  fx('divide',/^$/,'',part);
  fx('reunite',/^$/,'',function(a,h){var r=h.split&&h.split.r;if(!r)return '';h.split=null;h.g=h.g.filter(function(g){return g.a!==r&&g.b!==r;});v(r).t=clamp(v(r).t+12,0,100);var c=khEnsure();khFac();c.mem=Math.round(c.mem/.7);c.power=clamp(c.power+12,0,100);log('🏯 The '+cname(S.clan)+' are one clan again.','good');return '🏯 One clan again';});
  fx('falls',/^(rebel|stays)$/,':rebel',function(a,h){var k=a==='rebel'?rebel():stays(),o=v(k);h.v[k]=make(h,k,0,o);h.v[k].t=20;h.g.push({a:k,b:'you',w:'the death of '+o.n,y:curYear()});log('🕯️ '+o.n+' '+cname(S.clan)+' died in the courtyard. '+h.v[k].n+' speaks for '+GR[k]+' now.','bad');return '🕯️ '+o.n;});

  /* ---- the years ---- */
  function year(){
    if(!on()||!S.hs)return;var h=hs(),c=cur(),e=S.en;if(c){e.cur=null;back(e,c);}h.k=0;
    if(h.war&&curYear()-h.war.y>=2)part(); // nobody came to the courtyard: it was decided without you
    KEY.forEach(function(k){var x=h.v[k];if(old(k)<PAST[k])return;var n=h.v[k]=make(h,k,0,x);n.a=x.a;log('🏯 '+n.n+' speaks for '+GR[k]+' of the '+cname(S.clan)+' now. '+x.n+(k==='yt'?' isn’t young any more.':' has given up the cushion.'),'info');});
    if(h.nx&&h.nx.k==='you'&&curYear()>=h.nx.y&&!khIsHead())seat();
    if(h.split&&khIsHead())khEnsure().power=clamp(khEnsure().power-1,0,100);}
  var _ag=ageUp;ageUp=function(){var a=S&&S.age,r=_ag.apply(this,arguments);if(S&&S.alive&&S.age!==a)try{year();}catch(x){if(window.SL_DEBUG)throw x;}return r;};
  var _ka=khAct;khAct=function(a){var before=S.ch&&S.ch.heir,r=_ka.apply(this,arguments),h=S.hs;if(a==='heir'&&h&&h.clan===S.clan&&h.nx&&S.ch.heir!==before){ // the clan had voted for somebody else
      h.g.push({a:h.nx.k,b:'you',w:'the vote you threw out',y:curYear()});log('🪨 The clan had voted for '+h.nx.n+'. You named somebody else.','bad');h.nx=null;save();}return r;};
  var _ms=mbShelf;mbShelf=function(){var s=_ms.apply(this,arguments),l=S&&S.hs&&S.hs.clan===S.clan&&S.hs.law;if(l==='open')s+=MB_SHELF[Math.min(mbS().rk+1,2)];else if(l==='shut'&&!(S.pol&&S.pol.mf)&&mbS().rk<2)s=MB_SHELF[0];return s;};
  /* heirs: the cushions, the friends and the grudges stay. What was your parent's counts half */
  function carry(o,n){
    if(!o||!o.hs||o.hs.clan!==n.clan)return;var h=n.hs=JSON.parse(JSON.stringify(o.hs)),was=(o.posts||[]).indexOf('clan_head')>=0;h.y=curYear();h.k=0;h.par=o.name;h.gen=(h.gen||1)+1;
    KEY.forEach(function(k){if(h.v[k])h.v[k].t=Math.round(50+(h.v[k].t-50)/2);});h.g.forEach(function(g){if(g.b==='you')g.old=1;});Object.keys(h.f).forEach(function(k){h.f[k]='old';});
    var f=E.state().f,q=o.en&&o.en.f||{};Object.keys(q).forEach(function(k){if(/^table\./.test(k)&&!/^table\.(saidchair|saidcradle|saidfeast)$/.test(k))f[k]=q[k];});
    if(was&&h.nx&&h.nx.k!=='you'){n.posts=(n.posts||[]).filter(function(p){return p!=='clan_head';});h.hn={n:h.nx.n,k:h.nx.k,after:null};log('👑 The clan had voted. '+h.nx.n+' leads the '+cname(n.clan)+' after '+o.name.split(' ')[0]+'.','info');}
    else if((n.posts||[]).indexOf('clan_head')>=0)h.hn=null;h.nx=null;}
  var _co=continueAs;continueAs=function(){var o=S,r=_co.apply(this,arguments);if(r!==false&&S&&S!==o&&o)try{carry(o,S);save();}catch(x){if(window.SL_DEBUG)throw x;}return r;};try{famAPI.continueAs=continueAs;}catch(x){}

  /* ---- playing ---- */
  function suitor(){var h=hs();if(h.ic&&CLAN[h.ic])return;var L=khMarryOpts().filter(function(c){return c!==S.clan&&!NOT.test(c)&&c!=='clan_uchiha'&&CLAN[c].villages.some(function(x){return x.id===S.village;});});if(!L.length)L=Object.keys(CLAN).filter(function(c){return c!==S.clan&&c!=='clanless'&&!NOT.test(c)&&c!=='clan_uchiha';});h.ic=L[Math.floor(E.roll('hsic'+S.name)*L.length)];}
  function play(id,s){
    var e=E.state(),m=E.moments().filter(function(x){return x.kind==='house'&&x.en.id===id&&x.d.id===s.id;})[0],c={id:id,s:s.id};if(!m)return false;suitor();hs().k=0;delete e.d[m.k];
    c.b={last:e.last==null?null:e.last,kind:e.kind||null,mood:e.mood||null,cur:e.cur||null,off:e.off||null};e.hs=c;e.cur=null;if(!E.start(m.k)){back(e,c);return false;}if(!HEADLESS)E.show();return true;}
  function go(){if(busy()){toast('You’re in the middle of something.');return false;}var p=plan(),r=p&&play(p.id,p.s);save();return !!r;}
  function whoBar(k){
    var h=hs(),x=v(k),g=h.g.filter(function(y){return y.a===k;}),p=h.p.filter(function(y){return y.split('+').indexOf(k)>=0;}).map(function(y){return v(y.split('+').filter(function(z){return z!==k;})[0]).n;});
    if(away(k))return '<div class="muted" style="margin-top:10px">'+esc(x.n)+', '+old(k)+' · leads '+esc(h.split.n)+'</div>';
    return '<div style="margin-top:10px"><div><b>'+esc(x.n)+'</b>, '+old(k)+' · '+GR[k]+' · <b style="color:'+khCol(x.t)+'">'+(x.t>=70?'on your side':x.t>=55?'friendly':x.t>=40?'watching you':'against you')+'</b></div><small class="muted">Wants to '+esc(WISH[k][x.a])+'.'+(p.length?' 🤝 '+esc(p.join(', '))+'.':'')+(h.f[k]?' 🎗️ '+(h.f[k]==='old'?'Your parent gave':'You gave')+' '+(x.x==='f'?'her':'him')+' a promise.':'')+(g.length?' 🪨 '+esc(g.map(function(y){return y.w+' ('+(y.b==='you'?(y.old?'your parent':'you'):v(y.b).n)+', year '+y.y+')';}).join('; '))+'.':'')+'</small></div>';}
  function html(){
    if(!on()||!E.manual()||S.age<16)return '';var h=hs(),p=plan(),r=plan(1),L=inlaws();
    return '<div class="card" id="hs-card"><b>🏯 Who decides in the '+esc(cname(S.clan))+'</b><div class="muted">Head: '+esc(headName())+(h.nx?' · next: '+esc(h.nx.k==='you'?'you, year '+h.nx.y:h.nx.n):'')+(h.law?' · scrolls '+(h.law==='open'?'open to everybody':'only for a few'):'')+(L.length?' · in-laws: '+esc(L.map(cname).join(', ')):'')+'</div>'+KEY.map(whoBar).join('')+
      (cur()?'<button class="btn" data-hs="on">Go on</button>':'<button class="btn" data-hs="go"'+(p?'':' disabled')+'>Go to the clan hall</button><div class="muted">'+esc(p?SAY[p.s.id]:r?wait(r.s)+'.':'Nobody has called a meeting.')+'</div>')+'</div>';}
  var _mc=mnClanHTML;mnClanHTML=function(){var h=_mc.apply(this,arguments);return html()+h;};
  function click(g){if(g==='go')go();else if(g==='on')E.show();if(!modalOn)render();}
  if(!HEADLESS&&document.addEventListener)document.addEventListener('click',function(e){var b=e.target&&e.target.closest&&e.target.closest('[data-hs]');if(!b||b.disabled||modalOn)return;click(b.getAttribute('data-hs'));});
  E.source('house',{title:'Your clan decides',cards:function(){
      if(!on()||!E.manual()||S.crisis&&S.crisis.active)return [];if(cur())return [{i:'🏯',t:'The clan hall',d:'You are in the middle of it.',b:'Continue',p:93,g:'hs|on'}];var p=plan();return p?[{i:entry(p.id).data.icon,t:'The '+cname(S.clan)+': '+p.s.t,d:SAY[p.s.id],b:'Go there',p:p.s.id==='night'?91:p.s.hot?82:72,g:'hs|go'}]:[];},
    rows:function(){if(!on())return [];var p=plan(1);return [{k:'house',id:'table',t:'Your clan decides',s:p&&!wait(p.s)?'now':'wait',r:p?wait(p.s)||p.s.id:'nothing open'}];}});
  return {state:hs,on:on,plan:plan,go:go,play:play,cur:cur,entry:entry,tally:tally,year:year,rebel:rebel,inlaws:inlaws,seat:seat,part:part,html:html,click:click,carry:carry,headName:headName,suitor:suitor,KEYS:KEY,MATTERS:MAT};
})();
window.HOUSE=HOUSE;
