/* ---------- lineage.js: what the next generation wants, and what the last one left behind ----------
   heirs.js makes children strong, kin.js gives them a temper, family-life.js visits. This gives each child a wish of its own, a decision it makes with or without you,
   and a life's work that does something every year. Heirs find what a parent promised, decided and did to other people, as far as the third generation.
   Whether a child listens is never rolled: the try `will:50` compares its trust in you, and the button says so.
   S.ln = {k:{key:{w wish, st 1 wish told / 2 decided / 3 at work, how:'with|alone|against', c calling, f:{} notes, y}}, me (your own record, from when you were a child),
     an:[forebears {g,n,x,y0,y1,kage,head,pr:[{to,text}],fr,tr,say}], m:{mark:{n,g,y}}, foe:{n,x,by,of,w}, d:{scene:year}, y (last evening), kg}. Texts: lineage-scenes.js. */
var LINEAGE=(function(){
  var E=ENGINE,EP=EPISODE,W=window.WLEDGER;
  var CALL={
    healer:{i:'🌿',w:'wants to be the one people are carried to',c:'works at the hospital',s:'chakra_control'},
    maker:{i:'🖋️',w:'takes everything apart to see how it works',c:'invents jutsu',s:'ninjutsu'},
    quiet:{i:'🍞',w:'doesn’t want to be a shinobi',c:'runs a bakery',s:'willpower'},
    road:{i:'🧭',w:'wants to see what’s behind the next hill',c:'is on the road',s:'speed'},
    blade:{i:'⚔️',w:'wants to be the strongest',c:'fights in the front row',s:'taijutsu'},
    seat:{i:'📜',w:'wants to be asked when things are decided',c:'sits where things are decided',s:'perception'},
    mask:{i:'🎭',w:'wants to stop things before anybody hears of them',c:'does something nobody may talk about',s:'stealth'}},
    KEYS=Object.keys(CALL),
    TEMPER={bold:['blade','road','seat'],studious:['maker','healer','seat'],kind:['healer','quiet','road'],rebel:['road','quiet','maker'],ambitious:['seat','blade','maker'],quiet:['mask','maker','quiet'],cheerful:['road','quiet','healer'],cold:['mask','blade','seat'],loyal:['mask','healer','blade'],lazy:['quiet','maker','road']},
    STAGE={wish:[7,12],turn:[13,17],work:[18,24]},
    SAY={mine:'You wanted something once, and you still know what it was.',friend:'Somebody is standing outside who knew your parent well.',word:'There’s a promise in the family that nobody has kept.',feud:'Somebody has been asking for you by your parent’s name.',office:'They’ve found a drawer that only your parent had the key to.',treaty:'There’s a hand that only your parent ever shook.',elder:'Your parent has an opinion.',book:'The village is writing it all down.',
      again:'Two people are waiting at the bridge, and one of them is old.',stone:'Somebody has scratched something on the memorial stone.',kitchen:'Your child has asked a question you can’t answer.'},
    M_=['Jōji','Tatsuo','Ryōta','Haruki','Senzō','Kanta'],F_=['Hisae','Mio','Setsuko','Natsumi','Ranko','Tamaki'];

  function ln(s){s=s||S;var l=s.ln;if(!l||typeof l!=='object')l=s.ln={};['k','m','d'].forEach(function(k){if(!l[k]||typeof l[k]!=='object')l[k]={};});if(!Array.isArray(l.an))l.an=[];return l;}
  function on(){return !!(S&&S.alive);}
  function key(k){return Growth.key(k);}
  function own(k){return !!k&&k.alive&&!k.charId&&!k.cid&&!CHAR[k.id];} // children of the series have a story already
  function wish(k){var L=(TEMPER[k.pers]||KEYS).slice(),x=E.roll('lnw'+S.name+key(k)+k.name),w=L[x<.5?0:x<.8?1:2]||L[0];
    Object.keys(ln().k).forEach(function(q){if(ln().k[q].w===w&&L.length>1&&k.twin&&q===k.twin)w=L[(L.indexOf(w)+1)%L.length];});return w;}
  function rec(k){if(!own(k))return null;var id=key(k),l=ln();return l.k[id]||(k.age>=STAGE.wish[0]?l.k[id]={w:wish(k),st:0,f:{},y:curYear(),n:k.name}:null);}
  function cur(){return S&&S.en&&S.en.ln||null;}
  function busy(){var e=S.en;return !!(cur()||e&&(e.ls||e.iv||e.ap||e.ck||e.hs||e.wh||e.par||e.trs));}
  function kidOf(c){c=c||cur();return c&&c.kid?(S.kids||[]).filter(function(k){return k.id===c.kid;})[0]||null:null;}
  function here(k){return FamilyLife.available(k)&&!k.defected;}
  function fore(){var L=ln().an;return L[L.length-1]||null;}
  function name1(n){return String(n||'').split(' ')[0];}
  function pack(n,g){return {n:n||S.name,g:g||S.gen||1,y:curYear()};}

  /* ---- a child's own mind ---- */
  E.will=function(n){var k=kidOf(),t=k?Math.round(k.rel||0):0;return {win:t>=n,say:' ('+(k?name1(k.name):'your child')+' decides · trust '+t+', needs '+n+')'};};
  function calling(k,c,how){
    var r=rec(k);if(!r||!CALL[c])return '';r.c=c;r.how=how||r.how||'alone';r.st=3;r.y=curYear();var s=CALL[c].s;if(k.stats&&k.stats[s]!=null)k.stats[s]=clamp(k.stats[s]+6,0,100);
    log(CALL[c].i+' '+name1(k.name)+' '+CALL[c].c+' now.','good');return CALL[c].i+' '+name1(k.name)+' '+CALL[c].c;}
  function grown(f){ // everybody with a calling who is still in your house's story: children, brothers and sisters
    var L=[];(S.kids||[]).concat((S.family||[]).filter(function(x){return x.sib;})).forEach(function(k){var r=ln().k[key(k)];if(r&&r.c&&k.alive&&!k.defected&&FamilyLife.available(k))L.push([k,r]);});return L;}
  function far(k){var V=['village_suna','village_kumo','village_kiri','village_iwa','village_konoha'].filter(function(v){return VILLAGES[v]&&v!==S.village;});return V[Math.floor(E.roll('lnr'+key(k))*V.length)];}
  var YEAR={
    healer:function(){S.health=clamp(S.health+6,0,100);},
    maker:function(k,r){if(!INVENT.made().length||r.mk!=null&&curYear()-r.mk<7||E.roll('lnm'+key(k)+curYear())>.4)return;var q=INVENT.childMakes(k,key(k));if(q){r.mk=curYear();r.q=q.id;log('🖋️ '+name1(k.name)+' has changed something: '+q.name+', made out of '+INVENT.item(q.of).name+'.','good');}},
    quiet:function(){S.happiness=clamp(S.happiness+3,0,100);},
    road:function(k){var v=far(k);if((S.rel[v]||0)<40)S.rel[v]=Math.min(40,(S.rel[v]||0)+3);},
    blade:function(k){if(k.stats&&k.lv!=null&&(S.kids||[]).indexOf(k)>=0)hrLevel(k,1);else S.rep+=1;},
    seat:function(){if(S.clan!=='clanless'&&S.clanStanding!=null)S.clanStanding=clamp(S.clanStanding+1,0,100);else S.rep+=1;},
    mask:function(){S.ryo+=600;}};
  function cold(k,r){return r.how==='against'&&(k.rel||0)<45;} // went without your blessing and hasn't come back
  function year(){
    if(!on())return;var l=ln(),c=cur(),e=S.en;if(c){e.cur=null;back(e,c);}if(S.rank==='kage')l.kg=1;
    (S.kids||[]).forEach(function(k){var r=rec(k);if(!r||r.st>=3)return; // what you weren't there for happens without you
      if(r.st<1&&k.age>STAGE.wish[1])r.st=1;
      if(r.st<2&&k.age>STAGE.turn[1]&&here(k)){r.st=2;r.how=(k.rel||0)>=50?'alone':'against';if(E.manual())log('💭 '+name1(k.name)+' has decided something, and you weren’t asked. '+cap(CALL[r.w].w)+'.','info');}
      if(r.st===2&&k.age>STAGE.work[1]&&here(k))calling(k,r.w,r.how);});
    grown().forEach(function(x){if(!cold(x[0],x[1]))YEAR[x[1].c](x[0],x[1]);});}
  function cap(s){return s.charAt(0).toUpperCase()+s.slice(1);}

  /* ---- what comes next ---- */
  function entry(id){return E.list('lineage').filter(function(x){return x.id===id;})[0];}
  function as(c,f){var e=E.state(),o=e.ln;e.ln=c;try{return f();}finally{if(o)e.ln=o;else delete e.ln;}}
  function first(id,kid){var c={id:id,kid:kid?kid.id:null,b:{}};return as(c,function(){return entry(id).data.scenes.filter(function(s){if(!kid&&ln().d[id+'.'+s.id]!=null)return false;return E.test(s.if,E.plain(id))&&(!s.w||!!E.cast(s));}).sort(function(a,b){return (b.hot?1:0)-(a.hot?1:0);})[0]||null;});}
  function jobs(){ // [entry, scene, child, how urgent]
    var L=[],y=curYear(),l=ln();
    (S.kids||[]).forEach(function(k){var r=rec(k);if(!r||!here(k))return;var id=['wish','turn','work'][r.st],a=STAGE[id];
      if(id&&k.age>=a[0]&&k.age<=a[1]&&(r.last==null||y-r.last>=2)){var s=first(id,k);if(s)L.push([id,s,k,40+k.age-a[0]]);}
      else if(r.st>=3&&r.last!=null&&y-r.last>=3&&S.age>=36){s=first('door',k);if(s)L.push(['door',s,k,20]);}});
    if((S.gen||1)>1&&S.age>=14&&(l.h==null||y-l.h>=2))['kept','third'].some(function(id){var s=first(id);if(s)L.push([id,s,null,s.hot?60:30]);return !!s;});
    return L.sort(function(a,b){return b[3]-a[3];});}
  function wait(){if(TRAIN.away())return 'You’re on the road';if(S.crisis&&S.crisis.active)return 'Something bigger is going on';if(ln().y===curYear())return 'You’ve had an evening like that this year';return '';}
  function plan(raw){if(!on()||!E.manual())return null;E.state();var j=jobs()[0];return j&&(raw||!wait())?{id:j[0],s:j[1],kid:j[2]}:null;}

  /* ---- the engine ---- */
  E.kind('lineage',{title:'Your family',icon:'👨‍👧',order:59.95,fields:{title:'str!',icon:'str',scenes:'scenes!'},scene:{'if':'cond!',hot:'bool'},
    scenes:function(en){return en.data.scenes;},skip:function(){return true;},block:function(){return 'comes when you go there';},label:function(m){return m.en.data.title;},
    check:function(en,bad){if(/^(kept|third)$/.test(en.id))(Array.isArray(en.data.scenes)?en.data.scenes:[]).forEach(function(s){if(!SAY[s.id])bad('scenes','the scene '+s.id+' has no line for its card');});},
    played:function(m,e){var c=e.ln;if(!c)return;var k=kidOf(c),l=ln(),y=curYear(),r=k&&rec(k);l.y=y;
      if(r){r.last=y;if(c.id==='door')r.f.door=(r.f.door||0)+1;else r.st=Math.max(r.st,{wish:1,turn:2,work:3}[c.id]||0);if(c.id==='work'&&!r.c)calling(k,r.w,r.how||'with');}else{l.h=y;l.d[c.id+'.'+c.s]=y;}back(e,c);}});
  function back(e,c){e.last=c.b.last;e.kind=c.b.kind;e.mood=c.b.mood;e.ln=null;if(c.b.cur)e.cur=c.b.cur;if(c.b.off)e.off=c.b.off;}
  E.role('child',function(){var k=kidOf();return k?['kid:'+k.id]:[];});
  E.role('oldfriend',function(){var a=fore();return a&&a.fr&&CHAR[a.fr]&&canonAlive(a.fr)&&W.actorStatus(a.fr,S).available&&S.canonId!==a.fr?['npc:'+a.fr]:[];});
  function owed(){var a=fore();return a&&(a.pr||[]).filter(function(p){return CHAR[p.to]&&canonAlive(p.to)&&W.actorStatus(p.to,S).available&&S.canonId!==p.to;})[0]||null;}
  E.role('creditor',function(){var p=owed();return p?['npc:'+p.to]:[];});
  E.role('elderone',function(){var a=fore(),f=a&&(S.family||[]).filter(function(x){return x.name===a.n&&x.alive&&FamilyLife.available(x);})[0];return f?['fam:'+f.id]:[];});
  E.role('avenger',function(){return ln().foe?['foe:x']:[];});
  var _ext=EP.EXT.person;EP.EXT.person=function(k,id,mk){
    if(k!=='foe')return _ext?_ext.apply(this,arguments):null;var f=ln().foe;return f?mk('foe:x',{id:'foe_'+f.n,name:f.n,age:curYear()-f.by,sex:f.x,pers:'serious',alive:true},'foe',{bond:f.t||0}):null;};
  function cond(n,args,say,f,L){E.condition(n,{args:args,say:function(a){return say.replace('%',a&&a[0]||'');},fn:function(a){return on()&&!!f(a&&a[0]);},check:L&&function(a){return L.indexOf(a[0])>=0?'':'must be one of '+L.join(', ');}});}
  function r0(){var k=kidOf();return k&&rec(k);}
  cond('wants','word','the child wants to be: %',function(a){var r=r0();return r&&r.w===a;},KEYS);
  cond('calling','word','the child’s work is: %',function(a){var r=r0();return r&&r.c===a;},KEYS);
  cond('stood','word','it was decided %',function(a){var r=r0();return r&&(r.how||'with')===a;},['with','alone','against']);
  cond('noted','word','you noted % about the child',function(a){var r=r0();return r&&r.f[a];});
  cond('doors','int','% visits of the grown child',function(a){var r=r0();return r&&(r.f.door||0)>=+a;});
  cond('marked','word','the family carries the mark %',function(a){return ln().m[a];});
  cond('markedby','word','a parent left the mark %',function(a){var m=ln().m[a];return m&&m.g<(S.gen||1);});
  cond('markedlong','word','a grandparent left the mark %',function(a){var m=ln().m[a];return m&&m.g<(S.gen||1)-1;});
  cond('dreamt','word','as a child you wanted to be: %',function(a){var m=ln().me;return m&&(a==='any'||(m.c||m.w)===a);},KEYS.concat('any'));
  cond('forewas','word','your parent was: %',function(a){var f=fore();return f&&(a==='kage'?f.kage:a==='head'?f.head:a==='dead'?f.dead&&!livingFore():livingFore());},['kage','head','dead','living']);
  function livingFore(){var a=fore();return !!a&&(S.family||[]).some(function(x){return x.name===a.n&&x.alive;});}
  function word(n,say,f){E.condition(n,{args:'',say:function(){return say;},fn:function(){return on()&&!!f();}});}
  word('owes','your parent left a promise behind',owed);
  word('avenged','your parent killed somebody who was loved, and nobody has settled it',function(){var m=ln().m;return ln().foe&&!m.peace&&!m.blood&&!m.open;});
  word('handshake','another village only knew your parent',function(){var a=fore();return a&&a.tr&&a.tr!==S.village;});
  word('hasnew','the child has made something out of a family jutsu',function(){return newest();});
  function newest(){var k=kidOf();return k?INVENT.made().filter(function(q){return q.me==='k:'+key(k)&&!INVENT.has(q);}).pop():null;}
  function w(n,f){E.word(n,{fn:f});}
  w('ancestor',function(){var a=fore();return a?name1(a.n):'your parent';});
  w('grandancestor',function(){var L=ln().an,a=L[L.length-2];return a?name1(a.n):'your grandparent';});
  w('promise',function(){var p=owed();return p?String(p.text).replace(/[.!?]+$/,''):'something small';});
  w('treaty',function(){var a=fore();return a&&a.tr?vname(a.tr):'the neighbours';});
  w('fallen',function(){var f=ln().foe;return f?f.of:'somebody';});
  w('callname',function(){var r=r0();return r?CALL[r.c||r.w].c:'has something to do';});
  w('dream',function(){var m=ln().me;return m?CALL[m.c||m.w].w.replace(/^wants /,'').replace(/^doesn’t want/,'not').replace(/^takes everything/,'to take everything'):'to do something else';});
  w('newjutsu',function(){var q=newest();return q?q.name:'something new';});
  w('oldjutsu',function(){var q=newest();q=q&&INVENT.item(q.of);return q?q.name:'the old one';});
  w('saying',function(){var L=ln().an,i;for(i=L.length-1;i>=0;i--)if(L[i].say)return L[i].say;return 'nothing in particular';});
  E.word('marker',{check:function(a){return /^\w+$/.test(a||'')?'':'must name a mark';},fn:function(a){var m=ln().m[a];return m?name1(m.n):'somebody';}});
  function fx(n,re,help,f){E.effect(n,{check:function(a){return re.test(String(a||''))?'':'must look like '+n+help;},fn:function(a){return f(String(a||''),ln())||'';}});}
  var KRE='(?:healer|maker|quiet|road|blade|seat|mask)';
  fx('calling',new RegExp('^(?:wish|'+KRE+')$'),':wish',function(a){var k=kidOf(),r=k&&rec(k);return r?calling(k,a==='wish'?r.w:a,r.how):'';});
  fx('wishes',new RegExp('^'+KRE+'$'),':road',function(a){var r=r0();if(!r||r.w===a)return '';r.w=a;return '💭 '+cap(CALL[a].w);});
  fx('stands',/^(with|alone|against)$/,':with',function(a){var r=r0();if(r)r.how=a;});
  fx('notes',/^[a-z]+$/,':flag',function(a){var r=r0();if(r)r.f[a]=1;});
  fx('mark',/^[a-z]+$/,':name',function(a,l){l.m[a]=pack();});
  fx('unmark',/^[a-z]+$/,':name',function(a,l){delete l.m[a];});
  fx('wordkept',/^(yes|no)$/,':yes',function(a){var p=owed(),f=fore();if(!p)return '';f.pr=f.pr.filter(function(x){return x!==p;});W.relate(p.to,a==='yes'?{friendship:14,trust:18}:{friendship:-8,trust:-10,resentment:8},(a==='yes'?'You kept a promise that wasn’t yours: ':'You let your parent’s promise go: ')+p.text);return a==='yes'?'🎗️ '+name1(f.n)+'’s word is kept':'🎗️ The promise dies here';});
  fx('treaties',/^[+-]\d+$/,':+20',function(a){var t=fore()&&fore().tr;if(!t)return '';S.rel[t]=clamp((S.rel[t]||0)+ +a,-100,100);return '🤝 '+vname(t)+' '+(+a>0?'+':'−')+Math.abs(+a);});
  fx('says',/^.{3,90}$/,':text',function(a){var f=fore();if(f)f.say=a;return '📖 That’s how it’ll be told';});
  fx('foetrust',/^[+-]\d+$/,':+20',function(a,l){if(l.foe)l.foe.t=clamp((l.foe.t||0)+ +a,-100,100);});
  fx('learnnew',/^$/,'',function(){var q=newest();if(!q||!INVENT.gift(q))return '';return '🌀 New: '+q.name;});

  /* ---- the next generation ---- */
  function carry(o,n,living){
    var l=ln(o),m=n.ln=JSON.parse(JSON.stringify(l)),kid=(o.kids||[]).filter(function(k){return k.name===n.name;})[0],id=kid&&(n.growthId||kid.id),pr=[],y=curYear(n);
    m.d={};delete m.h;delete m.y;delete m.kg;m.me=id&&m.k[id]||null;if(id)delete m.k[id];
    var P=o.ledger&&o.ledger.promises||{};Object.keys(P).forEach(function(k){var p=P[k];if(p.state==='open'&&CHAR[p.to]&&pr.length<2&&p.text)pr.push({to:p.to,text:p.text});});
    var fr=Object.keys(o.npc||{}).filter(function(c){return CHAR[c]&&(o.npc[c].rel||0)>=60&&!(n.family||[]).some(function(f){return f.charId===c;})&&canonAlive(c,y);}).sort(function(a,b){return o.npc[b].rel-o.npc[a].rel;})[0]||null,
      tr=Object.keys(VILLAGES).filter(function(v){return v!==n.village&&v!=='village_none'&&(o.rel[v]||0)>=25;}).sort(function(a,b){return o.rel[b]-o.rel[a];})[0]||null;
    m.an.push({g:o.gen||1,n:o.name,x:sexOf(o),y0:o.by,y1:y,dead:!living,kage:!!(l.kg||o.rank==='kage'),head:(o.posts||[]).indexOf('clan_head')>=0,pr:pr,fr:fr,tr:tr,c:l.me&&l.me.c||null});if(m.an.length>12)m.an.shift();
    var kills=Object.keys(o.killed||{}).filter(function(c){return CHAR[c]&&o.killed[c]>=(o.by||0)&&CHAR[c].tier!=='S'&&VILLAGES[CHAR[c].village]&&CHAR[c].village!=='village_none';}),c=kills[kills.length-1];
    if(!m.foe&&(c||o.ks&&o.ks.kills>0)){var x=E.roll('lnf'+n.name)<.5?'f':'m',L=x==='f'?F_:M_;m.foe={n:L[Math.floor(E.roll('lng'+n.name)*L.length)],x:x,by:Math.min((n.by||y-n.age)+Math.floor(E.roll('lnh'+n.name)*7)-3,y-1),of:c?CHAR[c].name:['Tetsuji','Old Mayu','Kenzō','Isao'][Math.floor(E.roll('lnj'+n.name)*4)],t:0};}
    if(m.me){var s=CALL[m.me.c||m.me.w].s;if(n.stats[s]!=null)n.stats[s]=clamp(n.stats[s]+8,0,100);}}
  var _co=continueAs;continueAs=function(){var o=S,r=_co.apply(this,arguments);if(r!==false&&S&&S!==o&&o)try{carry(o,S,(S.family||[]).some(function(f){return f.id==='f_p1'&&f.alive;}));save();}catch(x){if(window.SL_DEBUG)throw x;}return r;};try{famAPI.continueAs=continueAs;}catch(x){}
  var _ag=ageUp;ageUp=function(){var a=S&&S.age,r=_ag.apply(this,arguments);if(S&&S.alive&&S.age!==a)try{year();}catch(x){if(window.SL_DEBUG)throw x;}return r;};

  /* ---- playing ---- */
  function play(id,s,kid){
    var e=E.state(),m=E.moments().filter(function(x){return x.kind==='lineage'&&x.en.id===id&&x.d.id===s.id;})[0],c={id:id,s:s.id,kid:kid?kid.id:null};if(!m)return false;delete e.d[m.k];
    Object.keys(e.f).forEach(function(f){if(f.indexOf(id+'.')===0)delete e.f[f];}); // another child, another evening
    c.b={last:e.last==null?null:e.last,kind:e.kind||null,mood:e.mood||null,cur:e.cur||null,off:e.off||null};e.ln=c;e.cur=null;if(!E.start(m.k)){back(e,c);return false;}if(!HEADLESS)E.show();return true;}
  function go(){if(busy()){toast('You’re in the middle of something.');return false;}var p=plan(),r=p&&play(p.id,p.s,p.kid);save();return !!r;}
  function line(k){ // on the card of a child or a brother or sister
    var r=ln().k[key(k)];if(!r)return '';if(!r.c&&r.st<1)return '<div class="muted" style="font-size:12.5px">💭 There’s something '+name1(k.name)+' isn’t telling you yet.</div>';
    var C=CALL[r.c||r.w];return '<div style="font-size:13px">'+C.i+' '+esc(cap(r.c?C.c:C.w))+(r.how==='against'?' <span class="muted">· against your will</span>':r.c&&r.how==='with'?' <span class="muted">· with your blessing</span>':'')+(r.c&&cold(k,r)?' <span class="muted">· doesn’t come home</span>':'')+'</div>';}
  var _ff=famPeopleHTML;famPeopleHTML=function(){var h=_ff.apply(this,arguments);try{(S.kids||[]).forEach(function(k){if(!own(k))return;rec(k);var x=line(k),a='<button class="chip actchip" style="margin-top:6px" data-a="kidtime" data-g="'+k.id+'">';if(x&&h.indexOf(a)>=0)h=h.replace(a,x+a);});}catch(e){if(window.SL_DEBUG)throw e;}return h;};
  DY_EXTRA.push(function(){
    var l=ln(),h='',V=INVENT.made().filter(function(q){return INVENT.trace(q);}),L=l.an.filter(function(a){return a.say;}),G=grown();
    if(L.length)h+='<h3>📖 What people say</h3>'+L.map(function(a){return '<div class="card"><b>'+esc(a.n)+'</b><div class="muted">'+esc(a.say)+'</div></div>';}).join('');
    if(V.length)h+='<h3>🧵 Jutsu of the family</h3>'+V.map(function(q){return '<div class="card"><b>'+esc(q.name)+'</b><div class="muted" style="font-size:12.5px">'+esc(INVENT.trace(q))+'</div></div>';}).join('');
    if(G.length)h+='<h3>👨‍👧 What became of them</h3>'+G.map(function(x){return '<div class="card"><b>'+esc(x[0].name)+'</b>'+line(x[0])+'</div>';}).join('');return h;});
  function click(g){if(g==='go')go();else if(g==='on')E.show();if(!modalOn)render();}
  function cardText(p){if(!p.kid)return SAY[p.s.id];var n=name1(p.kid.name);return p.id==='wish'?n+' has been hiding something under the bed.':p.id==='turn'?n+' has made up '+(p.kid.sex==='f'?'her':'his')+' mind, or is about to.':p.id==='work'?n+' would like you to see something.':n+' is at the door.';}
  E.source('lineage',{title:'Your family',cards:function(){
      if(!on()||!E.manual()||S.crisis&&S.crisis.active)return [];if(cur())return [{i:'👨‍👧',t:'Your family',d:'You are in the middle of it.',b:'Continue',p:93,g:'ln|on'}];var p=plan();return p?[{i:p.s.i||entry(p.id).data.icon,t:(p.kid?name1(p.kid.name)+': ':'')+p.s.t,d:cardText(p),b:'Go there',p:p.s.hot?84:73,g:'ln|go'}]:[];},
    rows:function(){if(!on())return [];var p=plan(1);return [{k:'lineage',id:'next',t:'Your family',s:p&&!wait()?'now':'wait',r:p?wait()||p.id+'.'+p.s.id:'nothing open'}];}});
  return {state:ln,rec:rec,wish:wish,plan:plan,jobs:jobs,go:go,play:play,cur:cur,entry:entry,year:year,calling:calling,grown:grown,carry:carry,line:line,click:click,fore:fore,newest:newest,CALL:CALL,KEYS:KEYS};
})();
window.LINEAGE=LINEAGE;
