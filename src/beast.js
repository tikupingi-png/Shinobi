/* ---------- Hosts (beast.js): the engine for a tailed beast that has a story of its own ----------
   A beast becomes a "story beast" as soon as somebody writes one for it (beast-kurama.js is the first):
     BEAST.define('kurama', {order:[chapter ids], heir:[chapter ids], talk, inner, pow, ...})
     BEAST.add('kurama', kind, id, {t title, i icon, p place, d card text, a [min,max age], yr [from,to], need cond, pw step, b script})
   kinds: ch (chapter), clue and find (a child host is not told; clues lead to one of the finds), world (a year as a host), hunt, after, pass.
   Scripts are the ones of episode.js, with more words for hosts:
     conditions  b40 bond, f2 force, pw3 power, y77 year, how_birth/night/path/heir, did_x scene x played, up_gaara_kazekage that person can be met,
                 host_gyuki somebody carries that beast, old / before / meant (whose place you took), oldmito, oldkushina, oldnaruto, known, named
     words       {B} the beast, {old} whose place you took, {h1} {h2} the two hunters, {HEIR}
     effects     tr+5 bond, ch+1 force, pw:3 power step, know:how, name, end:partner|free|war|heir|dead|taken, do:hook
   Beasts without a story keep the old rules in bijuu.js.
   State S.jin.bk = {v,k,how,y,a,know,old,ch,list,pw,fw,name,f,q,n,done,last,cur,off,end,lost,debt,log}; S.jin.k, bond, tn, path stay what they were.
   When the beast leaves, bk moves to S.bj.old. Simulated lives (HEADLESS) never see a scene: autoYear() rolls it in one go. */
var BEAST=(function(){
  'use strict';
  var DEF={},SC={},HK={};
  var PW=['nothing yet','Healing','The cloak','Tails','Half a beast','The whole beast','Tailed Beast Bomb'],
    PWN=[null,[],['st_mode_bijuu'],['st_jin_v2'],['st_jin_part'],['st_jin_full'],['st_bijuu_bomb']];
  function manual(){return !HEADLESS||!!window.SL_BK_MANUAL;}
  function has(k){return !!DEF[k];}
  function bk(){return S&&S.jin&&S.jin.bk||null;}
  function past(){var L=S&&S.bj&&S.bj.old;return Array.isArray(L)&&L.length?L[L.length-1]:null;}
  function store(){return bk()||past();}
  function hidden(){var e=bk();return !!(e&&!e.know);}
  function known(){return !!(S&&S.jin&&!hidden());}
  function partner(){var e=bk();return !!(e&&e.end==='partner');}
  function atWar(){var e=bk();return !!(e&&(e.end==='war'||e.f[e.k+'.war']));}
  function up(cid){return !!(cid&&CHAR[cid]&&S.canonId!==cid&&canonAlive(cid)&&WLEDGER.actorStatus(cid).available);}
  function nm(k){k=k||S.jin.k;var e=store(),d=BJ_D[k];return e&&e.k===k&&!e.name?'the '+d.n:d.tn;}
  function cap(s){return s.charAt(0).toUpperCase()+s.slice(1);}
  function define(k,o){DEF[k]=o;SC[k]=SC[k]||{};}
  function add(k,kind,id,o){SC[k]=SC[k]||{};SC[k][id]=Object.assign({id:id,kind:kind,a:[0,200]},o);}
  function sc(e,id){return (SC[e.k]||{})[id]||(SC['*']||{})[id]||null;}
  function all(e,kind){var o=Object.assign({},SC['*'],SC[e.k]);return Object.keys(o).map(function(i){return o[i];}).filter(function(x){return x.kind===kind;});}

  /* ---- becoming a host ---- */
  function begin(k,o){
    o=o||{};if(!S||!S.alive||bjWS())return false;if(S.jin)return S.jin.k===k;
    var how={birth:'birth',night:'night',crisis:'crisis',path:'capture',heir:'heir'}[o.how]||'capture';
    return bjMakeHost(k,how,o.bond!=null?o.bond:how==='capture'?0:5,o);}
  /* bijuu.js calls this right after S.jin exists. prior: who held the beast until now */
  function attach(how,prior,o){
    var j=S.jin,y=curYear();o=o||{};how={capture:'path',chosen:'path',offer:'path',crisis:'night'}[how]||how;
    var e=j.bk={v:1,k:j.k,how:how,y:y,a:S.age,know:0,old:null,ch:0,list:DEF[j.k].order.slice(),pw:0,fw:0,name:0,f:{},q:{},n:{},done:{},log:[],end:null,lost:0,debt:0};
    e.know=o.know!=null?+!!o.know:how==='path'||how==='heir'||S.age>=6&&how!=='birth'?1:0;
    if(!prior?.cid&&how==='birth'&&j.k!=='kurama'){
      var future=BJ_HOST[j.k].find(function(h){return h[0]>y&&h[2];});
      if(future)e.old={n:future[1],cid:future[2],meant:1};
    }
    if(prior&&prior.cid&&!prior.you&&CHAR[prior.cid])e.old={n:prior.host,cid:prior.cid,meant:y===62&&prior.cid==='char_naruto_uzumaki'?1:0};
    if(how==='night'&&y===62)e.old=canonAlive('char_kushina_uzumaki')?{n:'Kushina Uzumaki',cid:'char_kushina_uzumaki',meant:0}:{n:'Naruto Uzumaki',cid:'char_naruto_uzumaki',meant:1};
    if(e.know){log(BJ_D[j.k].e+' '+(how==='heir'?'{B} is inside you now. It was inside {o} before. It hasn’t said a word yet.'.replace('{o}',o.from||'somebody else'):'{B} is sealed inside you. Somewhere behind your ribs, water has started to drip.').replace('{B}',cap(nm())),'info');}
    syncNames();return true;}
  /* old saves and old doors: a host of a story beast without a story */
  function fix(){
    var j=S&&S.jin;if(!j||!has(j.k)||j.bk&&j.bk.k===j.k)return;
    var L=S.learned||{},pw=L.st_bijuu_bomb?6:L.st_jin_full?5:L.st_jin_part?4:L.st_jin_v2?3:L.st_mode_bijuu?2:0,ty=j.ty,b=j.bond;
    attach(j.how==='birth'?'birth':'path',null,{know:1});var e=j.bk;e.mig=1;e.pw=pw;e.y=j.y||e.y;if(j.tn)e.name=1;
    if(j.k==='kurama'&&(ty!=null||b>=25)){e.ch=3;['c1','c2','c3'].forEach(function(i){e.done[i]=curYear();});}
    if(!e.pw&&e.ch)e.pw=2;
    e.fw=j.fw||0;if(j.path==='force')e.f[e.k+'.war']=curYear();}

  /* ---- power: only the story gives it ---- */
  function sync(why){
    var j=S&&S.jin,e=bk();if(!e||!e.know)return;var ids=[];for(var i=2;i<=e.pw;i++)ids=ids.concat(PWN[i]);if(e.pw>=3)ids.push('st_jin_'+j.k);
    ids=ids.filter(function(id){return !S.learned[id];});if(ids.length)mdUnlock(ids,why||BJ_D[j.k].e+' '+PW[e.pw]+': '+(DEF[j.k].pow||[])[e.pw]);}
  function power(n){var e=bk();if(!e||e.pw>=n)return '';e.pw=n;sync();if(n===1)log(BJ_D[e.k].e+' '+DEF[e.k].pow[1],'good');return '🔥 New power: '+PW[n];}
  function reveal(how){var e=bk();if(!e||e.know)return '';e.know=1;e.off=null;e.force=null;e.kh=how||'found';e.ky=curYear();S.bj.seen[e.k]=1;if(e.pw)sync();syncNames();if(typeof lgCheck==='function')try{lgCheck();}catch(x){}return '👁️ Now you know';}
  function bond(n){var j=S.jin;if(!j)return;j.bond=clamp((j.bond||0)+n,0,100);j.path=atWar()?'force':j.bond>=45?'bond':'hostile';}

  /* ---- words and conditions ---- */
  function heirOf(e){
    var h=e.hr;if(!h)return null;
    if(h.t==='kid'){var p=EPISODE.person('kid:'+h.id);return p&&p.alive?p:null;}
    var s=stu().filter(function(x){return (x.cid||x.name)===h.id;})[0];if(!s)return null;var n=s.name.split(' ')[0];
    return {ref:'stu',id:s.cid||'stu:'+s.name,cid:s.cid||null,kind:'student',name:s.name,n:n,d:n,call:n,sex:s.cid?sexOf(CHAR[s.cid]):s.sex||'m',age:s.age,alive:true,ok:true,bond:s.bond,voice:'gentle',raw:s};}
  function stu(){try{return typeof tcStS==='function'?tcStS():[];}catch(x){return [];}}
  function heirs(){
    var L=(S.kids||[]).filter(function(k){return k.alive&&!k.defected&&k.age>=7&&k.age<=40&&!k.jin;}).map(function(k){return {t:'kid',id:k.id,n:k.name,a:k.age,r:k.rel||0};});
    return L.sort(function(a,b){return b.r-a.r;}).concat(stu().filter(function(s){return s.age>=7;}).map(function(s){return {t:'stu',id:s.cid||s.name,n:s.name,a:s.age,r:s.bond||0};}));}
  function ctx(e,id,w,scene){
    var P=EPISODE.people(w||{}),d=sc(e,id),h=heirOf(e);if(h)P.HEIR=h;var op=e.old&&up(e.old.cid)&&EPISODE.person('npc:'+e.old.cid);if(op)P.OLD=op;
    return {th:{id:e.k},E:e,P:P,scene:id+'.'+scene,i:0,
      tag:function(k){var m;
        if((m=/^b(\d+)$/.exec(k)))return (S.jin?S.jin.bond:e.b0||0)>=+m[1];if((m=/^f(\d+)$/.exec(k)))return e.fw>=+m[1];if((m=/^pw(\d)$/.exec(k)))return e.pw>=+m[1];if((m=/^y(\d+)$/.exec(k)))return curYear()>=+m[1];
        if((m=/^how_(\w+)$/.exec(k)))return e.how===m[1];if((m=/^did_(\w+)$/.exec(k)))return e.done[m[1]]!=null;if((m=/^up_(\w+)$/.exec(k)))return up('char_'+m[1]);
        if((m=/^host_(\w+)$/.exec(k))){var ho=bjWho(m[1]);return !!(ho.cid&&!ho.you&&up(ho.cid));}
        if((m=/^old(mito|kushina|naruto)$/.exec(k)))return !!(e.old&&e.old.cid==='char_'+m[1]+'_uzumaki'&&up(e.old.cid));
        if((m=/^pair(\d)$/.exec(k)))return !!e.hunt&&e.hunt.p===+m[1];if((m=/^clues(\d)$/.exec(k)))return clues(e)>=+m[1];
        if(k==='old')return !!(e.old&&up(e.old.cid));if(k==='before')return !!(e.old&&!e.old.meant);if(k==='meant')return !!(e.old&&e.old.meant);
        if(k==='known')return !!e.know;if(k==='named')return !!e.name;if(k==='grown')return e.a>=13;if(k==='indebted')return e.debt>0;if(k==='lostit')return e.lost>0;if(k==='canheir')return heirs().length>0;if(k==='hiddenmark')return !e.know;
        return HK['?'+k]?!!HK['?'+k](e,this):null;},
      tok:function(k){
        if(k==='B')return e.know?nm(e.k):'it';if(k==='old')return e.old?e.old.n.split(' ')[0]:'somebody';if(k==='from')return e.from||'the one before you';
        if(k==='h1'||k==='h2')return e.hunt?BJ_AKA_P[e.hunt.p][k==='h1'?0:2].split(' ')[0]:'a man in a black cloak';if(k==='Kage')return (VILLAGES[S.village]||{kage:'leader'}).kage;
        if(k==='boss'){var kk=kageOf(S.village,curYear());return kk&&kk.c?kk.c.name.split(' ')[0]:'the '+((VILLAGES[S.village]||{}).kage||'leader');}return null;},
      fx:function(x,c){var m;
        if((m=/^tr([+-]\d+)$/.exec(x))){if(!S.jin)return '';bond(+m[1]);return e.know?BJ_D[e.k].e+' '+m[1]:'';}
        if((m=/^ch([+-]\d+)$/.exec(x))){e.fw=clamp(e.fw+ +m[1],0,20);if(S.jin)S.jin.fw=e.fw;return '⛓️ '+m[1];}
        if((m=/^pw:(\d)$/.exec(x)))return power(+m[1]);if((m=/^know:(\w+)$/.exec(x)))return reveal(m[1]);
        if(x==='name'){e.name=1;S.bj.seen[e.k]=1;return '';}if((m=/^debt([+-]\d+)$/.exec(x))){e.debt=Math.max(0,e.debt+ +m[1]);return '';}
        if((m=/^end:(\w+)$/.exec(x))){c.end=m[1];return '';}
        if((m=/^do:(\w+)$/.exec(x))&&HK[m[1]])return HK[m[1]](e,this,c)||'';return null;}};}
  function clues(e){return Object.keys(e.done).filter(function(i){var d=sc(e,i);return d&&d.kind==='clue';}).length+(e.f[e.k+'.slip']?1:0);}

  /* ---- which scene belongs to this year ---- */
  function quiet(){return !!(S&&S.alive&&!bjWS()&&!(S.crisis&&S.crisis.active)&&!(S.rogue&&S.rogue.active));}
  function cast(d,old){
    var W=d.w,out={};if(!W)return out;var used=[];
    return Object.keys(W).every(function(k){var o=W[k].charAt(0)==='~',sp=o?W[k].slice(1):W[k],r=d.ages&&d.ages[k],p=old&&old[k]?EPISODE.person(old[k]):null;if(p&&!p.ok)p=null;
      p=p||EPISODE.cands(sp,r).filter(function(x){return used.indexOf(x.ref)<0;})[0];if(p){out[k]=p.ref;used.push(p.ref);}return p||o;})?out:null;}
  function able(e,d){
    if(!d||S.age<d.a[0]||S.age>d.a[1])return null;var y=curYear();if(d.yr&&(y<d.yr[0]||y>d.yr[1]))return null;
    var w=cast(d);if(!w)return null;return EPISODE.has(d.need||'',ctx(e,d.id,w,'need'))?w:null;}
  function gap(e){return y0(e)==null?99:curYear()-y0(e);}
  function y0(e){return e.cy;}
  function next(e){if(e.end||!e.know)return null;var d=sc(e,e.list[e.ch]);while(d&&d.skip&&EPISODE.has(d.skip,ctx(e,d.id,{},'skip'))){e.ch++;d=sc(e,e.list[e.ch]);}return d;}
  function due(e){var d=next(e);return d&&gap(e)>=(S.age<16?2:1)&&able(e,d)?d:null;}
  function first(e,kind){
    var y=curYear();return all(e,kind).filter(function(d){return e.done[d.id]==null&&able(e,d);}).sort(function(a,b){return (b.pr||0)-(a.pr||0)||EPISODE.hash(S.name+S.by+a.id)-EPISODE.hash(S.name+S.by+b.id);})[0]||null;}
  function late(){return S.age>=13||curYear()>=77&&S.age>=5;}                          // by then somebody or something gives it away
  function pick(e){
    var y=curYear(),d;
    if(!bk())return y-(e.gone||y)>=2?first(e,'after'):null;
    if(e.force&&(d=sc(e,e.force))&&able(e,d))return d;
    if(!e.know){var n=clues(e);if(late()||S.age>=7&&n>=3&&(n>=5||EPISODE.hash(S.name+y)%2)){d=first(e,'find');if(d)return d;}return first(e,'clue');}
    if((d=hunt(e)))return d;
    var c=due(e);if(c)return c;
    if(e.end&&S.age>=45&&heirs().length&&!e.hr0&&e.done.pass==null&&able(e,sc(e,'pass')))return sc(e,'pass');
    return first(e,'world');}
  function hunt(e){
    var y=curYear();if(y<77||y>79||S.age<9)return null;var i=e.hunt?e.hunt.p:pairs()[0];if(i==null||!pairs().some(function(p){return p===i;}))return null;
    var d=first(e,'hunt');if(d&&!e.hunt)e.hunt={p:i,y:y};return d;}
  function pairs(){
    var y=curYear(),L=[];if(window.AKA&&!AKA.hunts())return L;BJ_AKA_P.forEach(function(p,i){if(p[1]==='char_deidara'&&S.ledger&&S.ledger.flags&&S.ledger.flags['clay.home'])return;if(up(p[1])&&up(p[3])&&!(S.killed&&(S.killed[p[1]]!=null||S.killed[p[3]]!=null)))L.push(i);});
    return L.sort(function(a,b){return EPISODE.hash(S.name+S.by+a)-EPISODE.hash(S.name+S.by+b);});}
  function offer(){
    var e=store(),y=curYear();if(!e||!quiet())return null;var c=e.cur;
    if(c){var d0=sc(e,c.id);if(!d0||!bk()&&d0.kind!=='after'){e.cur=null;}else if(c.y===y||/ch|pass|find|hunt/.test(d0.kind))return {id:c.id,go:1};else{e.done[c.id]=c.y;e.cur=null;}}
    if(e.last===y)return null;
    if(e.off&&e.off.y===y){var o=sc(e,e.off.id);if(o&&e.done[o.id]==null&&able(e,o)&&!(e.force&&e.force!==o.id))return e.off;}
    var d=pick(e);if(!d)return null;return e.off={y:y,id:d.id};}
  function card(){
    if(!manual()||!S||!S.alive)return null;var o=offer();if(!o)return null;var e=store(),d=sc(e,o.id),C=ctx(e,d.id,cast(d)||{},'card');
    return {i:d.i,t:EPISODE.text(d.t,C),d:o.go?'You are in the middle of it.':EPISODE.text(d.d,C),b:o.go?'Continue':'Play',p:o.go?93:d.kind==='hunt'?91:88,g:'bk'};}

  /* ---- playing ---- */
  function script(d){return d._s||(d._s=EPISODE.parse(d.b));}
  function start(id){
    var e=store();if(!e)return null;if(e.cur&&(!id||e.cur.id===id))return e.cur;
    var o=id?{id:id}:offer();if(!o)return null;var d=sc(e,o.id),w=cast(d)||{};
    if(d.kind==='pass'&&!heirOf(e)){var h=heirs()[0];if(!h)return null;e.hr={t:h.t,id:h.id};}
    if(HK['start_'+d.id])HK['start_'+d.id](e);
    e.cur={id:d.id,y:curYear(),n:script(d).start,w:w,r:'',c:[],lg:''};save();return e.cur;}
  function scene(){
    var e=store(),c=e&&e.cur;if(!c)return null;var d=sc(e,c.id),s=script(d).s[c.n],C=ctx(e,c.id,c.w,c.n);if(!s)throw Error('no scene '+c.n+' in '+c.id);
    return {id:c.id,n:c.n,kind:d.kind,t:EPISODE.text(d.t,C),i:d.i,p:EPISODE.text(d.p||'',C),r:c.r,c:c.c||[],
      x:s.p.filter(function(l){return EPISODE.has(l[0],C);}).map(function(l){return EPISODE.text(l[1],C);}).filter(Boolean),
      ch:s.c.map(function(k,i){return {i:i,k:k};}).filter(function(q){return EPISODE.has(q.k.if,C)&&!(q.k.once&&(c.o||[]).indexOf(c.n+'.'+q.i)>=0);}).map(function(q){return {i:q.i,t:EPISODE.text(q.k.t,C)+EPISODE.EXT.hint(q.k),fight:!!q.k.lose&&!EPISODE.EXT.hint(q.k)};})};}
  function choose(i,res){
    var e=store(),c=e&&e.cur;if(!c)return {ok:false};var d=sc(e,c.id),s=script(d).s[c.n],C=ctx(e,c.id,c.w,c.n),k=s&&s.c[i];
    if(!k||!EPISODE.has(k.if,C))return {ok:false};
    if(k.lose&&!res&&EPISODE.EXT.test)res=EPISODE.EXT.test(k,C)||res;
    if(k.lose&&!res)return {ok:true,fight:k.fx.filter(function(x){return /^fight:/.test(x);})[0].slice(6).split('|'),i:i};
    if(k.once)(c.o=c.o||[]).push(c.n+'.'+i);
    var r=EPISODE.text(k.r,C),chips=EPISODE.apply(k.fx,C,c),to=EPISODE.text(k.lose&&res!=='win'?k.lose:k.to,ctx(e,c.id,c.w,c.n));
    if(to==='end'){if(S.age>=6)chips=chips.concat(EPISODE.apply([d.kind==='ch'||d.kind==='pass'?'xp+45':'xp+20'],C,c));var t=EPISODE.text(d.t,C);close(e,c,d,t,chips);save();return {ok:true,end:true,x:r,c:chips,t:t,dead:!S.alive};}
    if(!script(d).s[to])throw Error('no scene '+to+' in '+c.id);c.n=to;c.r=r;c.c=chips;save();return {ok:true};}
  function close(e,c,d,t,chips){
    var y=curYear();e.done[d.id]=y;e.last=y;e.cur=null;e.off=null;if(e.force===d.id)e.force=null;
    if(d.kind==='ch'){e.cy=y;if(e.again)e.again=0;else if(e.list[e.ch]===d.id)e.ch++;if(d.pw){var p=power(d.pw);if(p)chips.push(p);}}
    if(d.kind==='find'){e.cy=y-1;all(e,'find').concat(all(e,'clue')).forEach(function(x){if(e.done[x.id]==null)e.done[x.id]=y;});}
    e.log.push({y:y,a:S.age,t:t,i:d.i,s:c.lg||'',k:d.kind});if(e.log.length>60)e.log.shift();
    log(d.i+' '+t+(c.lg?': '+c.lg:'.'),'info');if(c.end)finishStory(e,c.end);}

  /* ---- endings ---- */
  function strip(){Object.keys(S.learned||{}).forEach(function(id){var n=OPEN_BY_ID[id];if(n&&n.bj)delete S.learned[id];});}
  function leave(e,to){ // the beast is gone, you are still here
    var j=S.jin,b=bjS();e.b0=j.bond;e.gone=curYear();b.old=Array.isArray(b.old)?b.old:[];b.old.push(e);if(b.old.length>3)b.old.shift();bjLoseBeast(j.k,to);if(!S.jin)strip();syncNames();}
  function finishStory(e,w){
    var j=S.jin,k=e.k,b=bjS();if(!j&&w!=='dead')return;
    if(w==='partner'){e.end='partner';e.f[k+'.war']=null;delete e.f[k+'.war'];j.tn=1;j.path='bond';j.bond=Math.max(80,j.bond);bjMem(k,40);power(5);power(6);bjTitle('Partner of '+BJ_D[k].tn);log(BJ_D[k].e+' The door of the cage is open. '+cap(nm(k))+' has seen it, and stays.','good');}
    else if(w==='war'){e.end='war';e.f[k+'.war']=curYear();j.path='force';j.tn=0;j.bond=Math.min(8,j.bond);bjMem(k,-60);power(5);power(6);bjTitle('Jailer of the '+BJ_D[k].n);log(BJ_D[k].e+' The chains hold. You have all of its power now, and nobody to talk to at night.','bad');}
    else if(w==='free'){bjMem(k,70);e.end='free';leave(e,{wild:1});b.loc[k]=bjMyReg();bjTitle('Who Opened the Cage');log(BJ_D[k].e+' You let '+nm(k)+' go. It left you enough to go on living. It is very quiet in there now.','good');}
    else if(w==='heir'){handOver(e);}
    else if(w==='taken'){e.end='taken';leave(e,{aka:1,until:79});S.health=clamp(8,1,100);log('🌧️ They took '+nm(k)+'. Somebody brought you back anyway.','bad');}
    else if(w==='dead'){e.end='dead';die('The '+BJ_D[k].n+' was torn out of '+(sexOf(S)==='f'?'her':'him'));}}
  function handOver(e){
    var h=heirOf(e),k=e.k,j=S.jin;if(!h)return;var gift={from:S.name,end:e.end,b:j.bond,war:atWar()?1:0,name:e.name,y:curYear(),f:JSON.parse(JSON.stringify(e.f)),q:JSON.parse(JSON.stringify(e.q))};
    e.prev=e.end;e.end='heir';e.to=h.name;e.q[k+'.to']=h.n;e.hr0=1;leave(e,{host:h.name,vil:S.village,kid:1});h.raw.jin=k;h.raw.bk=gift;S.health=clamp(S.health-20,1,100);bjMem(k,20);
    bjTitle('Passed the Fire On');log(BJ_D[k].e+' '+cap(nm(k))+' lives in '+h.name+' now. The two of you still talk, in a way: '+h.n+' has to pass everything on.','good');}
  /* an heir who carries it goes on with the story */
  function inherit(kid,old){
    var k=kid&&kid.jin;if(!k||!BJ_D[k]||S.jin)return;var g=kid.bk,b=bjS();
    if(!has(k)){bjMakeHost(k,'heir',15);b.st[k]={host:S.name,vil:S.village,you:1};return;}
    if(!g){bjMakeHost(k,'birth',5,{know:S.age>=13});b.st[k]={host:S.name,vil:S.village,you:1};return;}
    bjMakeHost(k,'heir',g.war?3:Math.round(g.b/2),{know:1,from:g.from});b.st[k]={host:S.name,vil:S.village,you:1};
    var e=S.jin.bk;e.from=g.from;e.name=g.name;e.list=DEF[k].heir.slice();e.pw=1;e.f=Object.assign({},g.f);e.q=g.q||{};delete e.f[k+'.war'];if(g.war)e.f[k+'.fromwar']=g.y;e.old=null;e.cy=curYear()-2;}

  /* ---- extraction means death, unless ---- */
  function friends(){
    var L=[];['partner','mate','sensei','friend','sib','parent'].forEach(function(s){L=L.concat(EPISODE.cands(s,[13,75]));});
    var seen={};return L.filter(function(p){if(seen[p.n]||(p.bond||0)<50)return false;return seen[p.n]=1;}).sort(function(a,b){return (b.bond||0)-(a.bond||0);});}
  function rescue(e){
    var L=friends(),b=S.jin?S.jin.bond:0,w=e.f[e.k+'.watch']!=null,p=L[0]||null;
    if(p&&(w||R()<0.2+0.08*Math.min(4,L.length)))return {how:'friends',p:p};
    if(!atWar()&&(partner()||b>=50)&&R()<(partner()?0.95:0.75))return {how:'beast'};
    if(R()<0.07)return {how:'back',p:p};
    return {how:null};}
  function extract(by){ // outside of a scene: hunters of another village
    var e=bk();if(!e)return null;var r=rescue(e),n=cap(nm());
    if(r.how==='friends'){S.health=clamp(S.health-30,1,100);log('🎯 The seal is half open when '+r.p.name+' comes through the wall. Not the door. The wall.','good');WLEDGER.relate(r.p.id,{friendship:8,trust:8},'Came through a wall for you when '+by+' tried to take the beast.');}
    else if(r.how==='beast'){S.health=clamp(S.health-25,1,100);bond(3);log(BJ_D[e.k].e+' '+n+' digs its claws into the inside of you and doesn’t let go. After an hour the men from '+by+' give up and run.','good');}
    else if(r.how==='back'){finishStory(e,'taken');bjS().st[e.k]={wild:1};}
    else finishStory(e,'dead');return r.how;}

  /* ---- losing control: the fight inside, while the other one goes on ---- */
  function bystander(){
    var L=[];['mate','sensei','friend','partner','sib'].forEach(function(s){L=L.concat(EPISODE.cands(s,[10,80]));});L=L.filter(function(p){return p.kind!=='sib'||p.age>=13;});
    if(L.length&&R()<0.8)return pickA(L.slice(0,5)).ref;var e=bk();return e&&e.f[e.k+'.stay']!=null&&e.f[e.k+'.suzugone']==null?'@suzu':null;}
  function by(I){if(!I.w)return null;if(I.w.charAt(0)==='@'){var np=EPISODE.NP[I.w.slice(1)];return np?{n:np.n,np:I.w.slice(1),g:PN({sex:np.s||'f'}),age:S.age}:null;}var p=EPISODE.person(I.w);return p&&p.ok?{n:p.n,p:p,g:PN(p),age:p.age,bond:p.bond||0}:null;}
  function trigger(c,why){
    var e=bk();if(!e||c.over||c.bkI||S.age<5||partner()||c.spec.bj||!c.p.bjHost)return false;
    var will=(S.stats.willpower||30);
    var I=c.bkI={on:1,t:0,max:4,grip:clamp(Math.round(24+S.jin.bond/4+will/8+e.fw*2-e.debt*5),12,58),harm:0,used:{},log:[],w:c.spar?null:bystander(),why:why};
    e.debt=0;c.log.push(e.know?BJ_D[e.k].e+' Red creeps up your arms. You’re falling, inwards.':'🩸 Everything goes red at the edges. You’re falling, inwards.');
    if(!manual()||window.SL_AUTO&&!window.SL_BK_MANUAL||S.autoCombat||c.auto0||c.bkAuto){auto(c);return true;}
    return true;}
  function acts(c){
    var I=c.bkI,e=bk(),L=['argue','hold','deal','out'];if(!I.used.call)L.splice(3,0,'call');if(I.used.deal)L.splice(L.indexOf('deal'),1);return L;}
  function odds(c,a){
    var I=c.bkI,e=bk(),b=S.jin.bond,st=S.stats,u=I.used[a]||0,p=a==='argue'?0.28+b/140+(st.intelligence||30)/500+(e.name?0.08:0)-(atWar()?0.25:0):a==='hold'?0.4+(st.willpower||30)/280+e.fw*0.05:1;return clamp(p-u*0.15,0.05,0.95);}
  function turn(c,a){
    var I=c.bkI,e=bk(),p=c.p,o=c.e,T=DEF[e.k].inner,who=by(I),ok=R()<odds(c,a),v=e.know?atWar()?'war':S.jin.bond>=40?'warm':'cold':'dark',line='',out='';
    I.used[a]=(I.used[a]||0)+1;I.t++;
    function say(k){var s=T[k][v]||T[k].cold;return s[(I.t+EPISODE.hash(S.name+curYear()+k))%s.length];}
    if(a==='argue'){I.grip+=ok?20:-6;if(ok)bond(1);line=say(ok?'argueY':'argueN');}
    else if(a==='hold'){I.grip+=ok?26:-12;if(ok&&e.know)bond(-1);else if(!ok)p.hp=Math.max(1,p.hp-Math.round(p.maxhp*0.05));line=say(ok?'holdY':'holdN');}
    else if(a==='deal'){I.grip+=16;e.debt++;I.harm+=1;line=say('deal');}
    else if(a==='call'){var pp=EPISODE.people({}),q=pp.PAR||pp.LOVE||pp.SEN||pp.MATE;I.grip+=who?24:18;line=who?T.callP[I.t%T.callP.length]:q?T.callM[I.t%T.callM.length].replace(/\{P\}/g,q.d):T.callN[I.t%T.callN.length];if(who&&I.harm>=2){I.harm+=1;I.close=1;}}
    else{I.grip-=18;I.harm+=2;var dm=Math.round(o.maxhp*0.28);o.hp=Math.max(0,o.hp-dm);p.hp=Math.min(p.maxhp,p.hp+Math.round(p.maxhp*0.15));line=say('out');out='Outside, something with your face hits '+o.name.split(' (')[0]+' so hard that the ground opens (-'+dm+').';}
    if(!out){if(I.grip<42){I.harm+=1;var d2=Math.round(o.maxhp*0.09);o.hp=Math.max(0,o.hp-d2);out=T.outBad[I.t%T.outBad.length];}else out=T.outGood[I.t%T.outGood.length];}
    I.grip=clamp(I.grip,0,100);line=fill(line,who);out=fill(out,who||{n:'somebody',g:PN({sex:'m'})});I.last=[line,out];I.log.push(a);
    if(I.grip>=88||I.grip<=0||I.t>=I.max)settle(c);return I;}
  function fill(s,w){return s.replace(/\{S\}/g,S.name).replace(/\{n\}/g,w?w.n:'somebody').replace(/\{he\}/g,w?w.g.he:'they').replace(/\{his\}/g,w?w.g.his:'their').replace(/\{him\}/g,w?w.g.him:'them').replace(/\{He\}/g,w?cap(w.g.he):'They');}
  function settle(c){
    var I=c.bkI,e=bk(),p=c.p,o=c.e,who=by(I),T=DEF[e.k].inner,L=[],hit='';I.on=0;I.done=I.grip>=60?'back':I.grip>=34?'cost':'lost';
    if(I.done==='back'){L.push(T.back[v0(e)]);p.hp=Math.min(p.maxhp,p.hp+Math.round(p.maxhp*0.12));if(e.pw>=2){p.mode={k:'bijuu',t:3,v:e.pw>=3?2:1,all:e.pw>=3?1.45:1.3};p.modeUsed=p.modeUsed||{};p.modeUsed.bijuu=1;}}
    else if(I.done==='cost'){L.push(T.cost[v0(e)]);p.hp=Math.max(1,p.hp-Math.round(p.maxhp*0.08));}
    else{L.push(T.lost[v0(e)]);e.lost++;bond(-3);var dm=Math.round(o.maxhp*0.5);o.hp=Math.max(0,o.hp-dm);p.skip=Math.max(p.skip||0,1);S.trauma=Math.min(100,(S.trauma||0)+8);if(!c.spar)S.rep=Math.max(0,(S.rep||0)-3);if(S.bj)S.bj.rampY=curYear();I.harm+=1;}
    if(who&&I.harm>=3){
      var die1=I.done==='lost'&&I.harm>=6&&who.p&&who.age>=16&&who.p.kind!=='parent'&&R()<0.07;
      hit=who.n+(die1?' doesn’t get up again. '+cap(who.g.he)+' was trying to reach you.':I.harm>=5?' is on the ground, holding '+who.g.his+' side. There are four long burns across it. You know whose hand has that shape.':' has a burn on '+who.g.his+' arm, from wrist to elbow. “It’s fine,” says '+who.n+', too fast.');
      if(who.p){var pr=who.p;if(die1){e.f[e.k+'.killed']=curYear();S.trauma=100;S.happiness=clamp(S.happiness-30,0,100);WLEDGER.recordDeath(pr.cid?pr.cid:pr.raw,{year:curYear(),cause:'Killed when '+S.name+' lost control',source:'beast',killer:'player',killerName:S.name});if(pr.raw&&!pr.cid){pr.raw.alive=false;pr.raw.dead=true;}}
        else{WLEDGER.relate(pr.id,{friendship:I.harm>=5?-14:-6,trust:I.harm>=5?-18:-8,fear:0},'You burned '+pr.n+' when you lost control in '+curYear()+'. '+cap(who.g.he)+' still has the scar.');if(/parent|sib|partner/.test(pr.kind))pr.raw.rel=clamp((pr.raw.rel||0)-(I.harm>=5?14:6),0,100);}}
      else{e.n[who.np]=clamp((e.n[who.np]||0)-10,-100,100);e.f[e.k+'.suzuscar']=curYear();}
      e.hurt=(e.hurt||[]).concat({y:curYear(),n:who.n,d:die1?1:0}).slice(-12);L.push(hit);log((die1?'🕯️ ':'🩸 ')+(e.know?'You lost control of '+nm()+'. ':'You don’t remember all of that fight. ')+hit,'bad');}
    else if(I.done==='lost')log(e.know?'🩸 You lost control of '+nm()+'. Nobody you know was close enough to be hurt. That was luck.':'🩸 There’s a hole in your day. When you came back, everything around you was broken.','bad');
    if(!e.know&&!e.f[e.k+'.slip'])e.f[e.k+'.slip']=curYear();
    I.end=L;c.log=c.log.concat(L.map(function(x){return '🩸 '+x;}));
    if(o.hp<=0&&!c.over&&!c.bkInTurn)finish(c,'win');}
  function v0(e){return !e.know?'dark':atWar()?'war':S.jin.bond>=40?'warm':'cold';}
  function auto(c){var g=0;while(c.bkI.on&&g++<6){var L=acts(c),b=L.slice().sort(function(x,y){return odds(c,y)-odds(c,x);});turn(c,R()<0.7&&b[0]!=='out'?(R()<0.5?'hold':'argue'):pickA(L));}}
  var IA={argue:['🗣️','Argue with it'],hold:['⛓️','Hold the chains'],deal:['🤝','Bargain'],call:['💭','Think of somebody'],out:['🔥','Let it out']};
  function innerHTML(c){
    var I=c.bkI,e=bk(),T=DEF[e.k].inner,w=by(I),h='<h3>'+(e.know?BJ_D[e.k].e+' ':'🩸 ')+'Inside</h3><div class="ep bk-in"><div class="bk-g"><span>You</span><div class="tr"><div class="fi" style="width:'+I.grip+'%"></div></div><span>'+(e.know?esc(cap(nm())):'It')+'</span></div>';
    if(I.last)h+=EPISODE.paras([I.last[0]])+'<p class="bk-o">'+esc(I.last[1])+'</p>';else h+=EPISODE.paras(T.fall[v0(e)].map(function(s){return fill(s,w);}))+(w?'<p class="bk-o">'+esc(fill('Outside, {n} is shouting your name.',w))+'</p>':'<p class="bk-o">Outside, the fight goes on without you.</p>');
    if(I.end)return h+EPISODE.paras(I.end)+'</div><button class="btn pri" id="bk-back">Open your eyes</button>';
    h+='</div>'+acts(c).map(function(a){var p=odds(c,a),s=a==='argue'||a==='hold'?(p>0.7?'that should work':p>0.45?'it could work':'it probably won’t listen'):a==='deal'?'it always says yes. It never forgets, either':a==='call'?(w?w.n+' is out there':'only once'):'it wins faster than you would. Whoever is standing near won’t thank you';
      return '<button class="btn" data-bk="'+a+'"><div class="grow">'+IA[a][0]+' '+esc(a==='call'&&w?'Think of '+w.n:IA[a][1])+'<small>'+esc(s)+'</small></div></button>';}).join('');return h;}
  function inner(c){
    var b=$('mbox');b.innerHTML=innerHTML(c);$('modal').classList.add('on');if(b)b.scrollTop=0;
    Array.prototype.forEach.call(b.querySelectorAll('[data-bk]'),function(x){x.onclick=function(){turn(c,x.getAttribute('data-bk'));save();inner(c);};});
    var k=$('bk-back');if(k)k.onclick=function(){c.bkI.seen=1;showCombat(c);};}
  var _nc=newCombat;newCombat=function(){var c=_nc.apply(this,arguments),e=bk();if(e&&c&&c.p&&e.end==='partner'&&e.pw>=5)c.p.kgAtk+=0.05;return c;};
  var _et=endTurn;endTurn=function(c,f,o){_et.apply(this,arguments);var e=bk();if(!e||!f||!f.isP||!f.bjHost||f.hp<=0||c.over)return;
    var m=f.mode&&f.mode.k==='bijuu'?f.mode:null;
    if(atWar()&&m&&e.pw>=3){var d=Math.round(f.maxhp*0.035);f.hp=Math.max(1,f.hp-d);c.log.push('⛓️ The chains burn in your arms (-'+d+' HP).');}
    if(partner()){if(!c.bkI&&f.hp<f.maxhp*0.3){c.bkI={on:0,done:'partner',seen:1};var h=Math.round(f.maxhp*0.2);f.hp=Math.min(f.maxhp,f.hp+h);c.log.push(BJ_D[e.k].e+' “Move over,” says '+nm()+'. “I’ll take the next one.” (+'+h+' HP)');}return;}
    if(c.bkI||S.age<5)return;c.bkInTurn=1;
    try{if(f.hp<f.maxhp*0.25&&!(m&&m.v===3)){if(R()<(e.know?0.5:0.35))trigger(c,'hp');}else if(m&&m.v<3&&R()<(m.v===1?0.14:0.07))trigger(c,'cloak');}finally{c.bkInTurn=0;}};
  var _sc=showCombat;showCombat=function(c){if(!HEADLESS&&c.bkI&&!c.bkI.seen&&c.bkI.done!=='partner'&&(c.bkI.on||c.bkI.last)&&!(S.autoCombat||c.auto0)){if(c.over&&c.bkI.on){c.bkI.on=0;c.bkI.seen=1;}else if(bk())return inner(c);}return _sc.apply(this,arguments);};
  var _ar=autoResolve;autoResolve=function(c){c.bkAuto=1;return _ar.apply(this,arguments);};
  try{combatAPI.newCombat=newCombat;}catch(x){}

  /* ---- a year ---- */
  function year(){
    fix();var e=bk();if(!e){return;}
    sync();var y=curYear();
    if(e.know&&atWar()&&y%4===0){S.happiness=clamp(S.happiness-5,0,100);log(BJ_D[e.k].e+' '+DEF[e.k].warYear[(y/4|0)%DEF[e.k].warYear.length],'bad');}
    if(!manual())return autoYear(e,y);
    if(!e.know&&late()&&!e.cur){var d=first(e,'find');if(d){e.force=d.id;if(!modalOnly())open();}}
    else if(e.know&&!e.cur&&!HEADLESS&&quiet()){var h=hunt(e);if(h)open(h.id);}}
  function modalOnly(){return HEADLESS;}
  function autoYear(e,y){
    if(!e.know){if(S.age>=7&&(R()<0.22||late())){reveal('auto');e.cy=y;log(BJ_D[e.k].e+' You found out why the village looks at you like that: '+nm()+' is sealed inside you.','bad');}return;}
    if(y>=77&&y<=78&&S.age>=9&&pairs().length&&R()<0.4&&(e.hunt||(e.hunt={p:pairs()[0],y:y}))&&!e.hunt.done){
      e.hunt.done=1;var P=BJ_AKA_P[e.hunt.p];if(R()<0.35+(S.level||1)/200)log('🌧️ '+P[0]+' and '+P[2]+' looked for you for a month. They never found your tracks.','info');
      else{var r=rescue(e);if(r.how==='friends')log('🌧️ '+P[0]+' and '+P[2]+' caught you. '+r.p.name+' got you out before they were done.','good');else if(r.how==='beast')log('🌧️ '+P[0]+' and '+P[2]+' caught you. '+cap(nm())+' would not come out, and in the end it was they who ran.','good');else finishStory(e,r.how==='back'?'taken':'dead');return;}}
    var d=next(e);if(!e.end&&d&&S.age>=d.a[0]&&S.age<=d.a[1]&&y-(e.cy||0)>=(S.age<16?2:1)&&R()<0.6){
      e.done[d.id]=y;e.cy=y;e.ch++;bond(ri(-2,9));if(d.id===DEF[e.k].fork&&R()<(S.jin.bond<30?0.4:0.12))e.f[e.k+'.war']=y;if(d.pw)power(d.pw);if(d.id===DEF[e.k].naming)e.name=1;
      if(e.ch>=e.list.length)finishStory(e,atWar()?'war':S.jin.bond<35?'war':R()<0.12?'free':'partner');}
    else if(e.end&&S.age>=55&&heirs().length&&R()<0.05){var h=heirs()[0];e.hr={t:h.t,id:h.id};finishStory(e,'heir');}}
  var _ag=ageUp;ageUp=function(){var a=S&&S.age,r=_ag.apply(this,arguments);if(S&&S.alive&&S.age!==a)try{year();}catch(x){if(window.SL_DEBUG)throw x;}return r;};

  /* ---- the heir, a new life ---- */
  var _co=continueAs;continueAs=function(id){var o=S,k=o&&(o.kids||[]).filter(function(x){return x.id===id;})[0],kid=k?JSON.parse(JSON.stringify(k)):null,r=_co.apply(this,arguments);
    if(r!==false&&S&&S!==o&&o)try{
      var b=bjS();b.mem=Object.assign({},o.bj&&o.bj.mem,b.mem);
      if(o.jin&&o.jin.k)[o.jin.k].concat(o.jin.ex||[]).forEach(function(q){if(!kid||kid.jin!==q)b.st[q]=o.alive?{host:o.name,vil:o.village}:{wild:1};});
      if(kid&&kid.jin)inherit(kid,o);else syncNames();save();}catch(x){if(window.SL_DEBUG)throw x;}
    return r;};
  try{famAPI.continueAs=continueAs;}catch(x){}
  var _nl=newLife;newLife=function(o){
    var box=!HEADLESS&&$('c-host'),want=!(o&&o.cc)&&(o&&o.host||box&&box.checked&&o&&!o.noHost&&($('birth-beast')?.value||true)),r=_nl.apply(this,arguments);if(box)box.checked=false;
    if(want&&S&&!S.jin)try{var L=vb(S.village,curYear()),k=typeof want==='string'?want:L.indexOf('kurama')>=0?'kurama':L[0];if(k&&!bjWS()){mdS().jinRoll=1;begin(k,{how:'birth'});save();render();}}catch(x){if(window.SL_DEBUG)throw x;}
    syncNames();return r;};
  function vb(v,y){return y<0?[]:BJ_K.filter(function(k){var L=BJ_HOST[k],h=null;L.forEach(function(q){if(y>=q[0])h=q;});return h&&h[3]===v&&!(BJ_AKA[k]&&y>=BJ_AKA[k]&&!(window.AKA&&AKA.peace()));});}
  /* creating a life: born as a host */
  var _oc=openCreate;openCreate=function(){var r=_oc.apply(this,arguments);if(HEADLESS)return r;try{
    var n=$('c-vnote');if(!n||!n.insertAdjacentHTML)return r;n.insertAdjacentHTML('afterend','<label class="bk-born" id="c-hostw"><input type="checkbox" id="c-host"><span id="c-hostt"></span></label>');
    var up1=function(){var y=$('c-era').value==='rand'?null:+$('c-generation').value,L=y==null?[]:vb($('c-vil').value,y),k=L.indexOf('kurama')>=0?'kurama':L[0],w=$('c-hostw');w.style.display=k?'':'none';if(!k){$('c-host').checked=false;return;}
      $('c-hostt').innerHTML='<b>Born as a host</b><small>Your beast will be revealed during childhood.</small>'+(L.length>1?'<select id="birth-beast" aria-label="Choose a tailed beast">'+L.map(function(x){return '<option value="'+x+'">'+esc(BJ_D[x].n)+'</option>';}).join('')+'</select>':'<small>'+esc(BJ_D[k].n)+'</small>');};
    ['c-era','c-generation','c-vil','c-clan'].forEach(function(id){var el=$(id),f=el.onchange;el.onchange=function(){if(f)f.apply(this,arguments);up1();};});up1();}catch(x){if(window.SL_DEBUG)throw x;}return r;};
  /* a small chance for everybody else: the year, the village and the family have to fit */
  function bornRoll(){
    if(!S||S.jin||S.cc||S.age>1||bjWS())return;var m=mdS();if(m.jinRoll)return;m.jinRoll=1;var L=bjVilBeasts(S.village,curYear());if(!L.length)return;
    var p=0.03;if(S.clan==='clan_uzumaki')p+=0.05;if((S.family||[]).some(function(f){return f.charId;}))p+=0.02;if(!(S.family||[]).some(function(f){return f.alive&&/Mother|Father/.test(f.role);}))p+=0.02;if(R()<p)begin(pickA(L),{how:'birth'});}

  /* ---- the famous ones whose place you took are described the way they live now ---- */
  var ORIG=null,profiles={};
  function syncNames(){
    BJ_K.forEach(function(k){
      if(k==='kurama')return;
      BJ_HOST[k].forEach(function(h){
        var id=h[2],c=id&&CHAR[id];if(!c)return;
        var o=profiles[id]||(profiles[id]={role:c.role,bio:c.bio});c.role=o.role;c.bio=o.bio;
        var e=bk()||past();if(!S||!e||e.k!==k||e.old?.cid!==id||!e.know)return;
        c.role={shukaku:'Fifth Kazekage',isobu:'Fourth Mizukage',gyuki:'Seven-sword master',songoku:'Lava Release master',saiken:'Wandering shinobi',kokuo:'Armoured shinobi',matatabi:'Cloud kunoichi'}[k]||'Shinobi';
        c.bio=o.bio&&(e.old.meant?'The seal went to another child. ':'The seal has passed to another host. ')+c.name+' continues as '+c.role+'.';
      });
    });
    if(!ORIG){ORIG={};['char_naruto_uzumaki','char_kushina_uzumaki'].forEach(function(id){var c=CHAR[id];if(c)ORIG[id]={role:c.role,bio:c.bio};});}
    var w=S?bjWho('kurama'):{},y=S?curYear():0,mine=!!w.you||!!(past()&&past().k==='kurama');
    Object.keys(ORIG).forEach(function(id){var c=CHAR[id],o=ORIG[id];c.role=o.role;c.bio=o.bio;if(!S||w.cid===id||!mine)return;
      c.role=String(o.role||'').replace(/ and Nine-Tails Jinchūriki/,'');c.bio=String(o.bio||'').replace(/, Nine-Tails Jinchūriki,/,'').replace(/, jinchūriki of the Nine-Tails before Naruto,/,',');});}

  /* ---- the screen ---- */
  function talk(){
    var j=S.jin,e=bk(),T=DEF[e.k].talk;if(j.ty===S.age){toast('You already spoke with '+nm()+' this year.');return null;}j.ty=S.age;
    var v=e.end==='partner'?'partner':v0(e),L=T[v]||T.cold,s=L[(EPISODE.hash(S.name)+S.age)%L.length],top=e.mig?100:14+e.ch*8;
    if(v!=='war'&&j.bond<top)bond(ri(1,2));log(BJ_D[e.k].e+' '+fill(s,null),'info');save();return s;}
  function say(t){queueModal({title:BJ_D[S.jin.k].e+' '+cap(nm()),html:'<div class="ep">'+EPISODE.paras(t)+'</div>',choices:[{text:'Back',fn:screen},{text:'Close'}]});}
  function why(){
    var e=bk(),d=next(e);if(e.end||!d)return '';if(S.age<d.a[0])return 'The next chapter waits until you are '+d.a[0]+'.';var g=(S.age<16?2:1)-gap(e);if(e.last===curYear())return 'Enough for this year.';if(g>0)return 'The next chapter comes in '+(g===1?'a year':g+' years')+'.';return due(e)?'':'Something has to happen first.';}
  function screen(){
    if(!S)return;fix();var e=bk();if(!e||hidden())return bjScreen();var j=S.jin,k=e.k,d=BJ_D[k],D1=DEF[k],o=offer();
    var v=e.end==='partner'?'partner':v0(e),h='<div class="ep"><p>'+esc(D1.place[v])+'</p></div><div class="card">'+bar('How it stands between you',j.bond,'#e8892f')+'<div class="muted">'+esc(D1.mood[v])+(e.lost?' You lost control '+(e.lost===1?'once':e.lost+' times')+'.':'')+'</div></div>';
    h+='<h3>What it gives you</h3><div class="bk-p">'+PW.slice(1).map(function(n,i){var y=e.pw>i;return '<div class="'+(y?'on':'')+'"><b>'+(y?'🔥':'🔒')+' '+esc(n)+'</b><small>'+(y?esc(D1.pow[i+1]):'Comes with your story together')+'</small></div>';}).join('')+'</div>';
    var L=e.log.filter(function(x){return x.k!=='clue';}).slice().reverse();
    h+='<h3>Your story</h3>'+(why()?'<div class="muted">'+esc(why())+'</div>':'')+L.slice(0,20).map(function(x){return '<div class="card"><b>'+x.i+' '+esc(x.t)+'</b> <span class="muted">age '+x.a+'</span>'+(x.s?'<div class="muted">'+esc(x.s)+'</div>':'')+'</div>';}).join('');
    var ch=[];if(o&&manual())ch.push({text:'▶️ '+(card()||{}).t,fn:function(){open();}});
    ch.push({text:'💬 Sit down in front of it for a while',fn:function(){var s=talk();if(s)say([fill(s,null)]);}});
    if((e.end||e.ch>=8)&&S.age>=30&&heirs().length&&!e.cur)ch.push({text:'🫂 Pass it on to somebody',fn:passList});
    ch.push({text:'🐾 All nine tailed beasts',fn:bjScreen});ch.push({text:'Close'});
    queueModal({title:d.e+' '+cap(nm()),html:h,choices:ch,bind:null});}
  function passList(){
    queueModal({title:'🫂 Who should carry it after you?',text:'It is a lot to ask of somebody. You know that better than anybody else.',choices:heirs().slice(0,6).map(function(x){return {text:x.n+', '+x.a+(x.t==='stu'?' · your student':' · your child'),fn:function(){var e=bk();e.hr={t:x.t,id:x.id};e.done.pass=undefined;delete e.done.pass;open('pass');}};}).concat([{text:'Not yet'}])});}
  function label(d,e){return d.kind==='ch'?'You and '+nm(e.k)+' · chapter '+(e.ch+1)+' of '+e.list.length:!e.know?'A strange thing':d.kind==='hunt'?'Hunted':d.kind==='pass'?'Passed on':'A year as a host';}
  function show(){
    var v=scene();if(!v)return;var e=store(),d=sc(e,v.id),scn=script(d).s[v.n];
    var m={title:v.i+' '+v.t,tag:label(d,e),html:'<div class="ep"><div class="ep-p"><span>'+esc(v.p)+'</span><button type="button" class="ep-x" id="ep-x">Later</button></div>'+(v.r||v.c.length?'<div class="ep-r">'+EPISODE.paras(v.r?[v.r]:[])+EPISODE.chips(v.c)+'</div>':'')+EPISODE.paras(v.x)+'</div>',
      choices:v.ch.map(function(o){return {text:(o.fight?'⚔️ ':'')+o.t,fn:function(){act(o.i);}};}),
      bind:function(){$('mbox').scrollTop=0;var x=$('ep-x');if(x)x.onclick=function(){modalOn=false;$('modal').classList.remove('on');save();nextModal();render();};}};
    if(modalOn)modalQ.unshift(m);else queueModal(m);}
  function act(i,res){
    var r=choose(i,res);if(!r.ok)return;if(r.fight)return battle(r);if(!r.end)return show();if(r.dead)return;
    var m={title:'🎬 '+r.t,html:'<div class="ep">'+EPISODE.paras([r.x||'And that was that.'])+EPISODE.chips(r.c)+'</div>',choices:[{text:'Back to my year'}],bind:function(){$('mbox').scrollTop=0;}};
    if(modalOn)modalQ.unshift(m);else queueModal(m);}
  function battle(r){
    var f=r.fight,e=store(),at=e.cur.n,own=S,en,o={kind:'mission',title:f[0],lethal:false,noKS:true};
    if(f[0]==='@beast'){en=bjBeastFoe(e.k,-6,1);en.name=BJ_D[e.k].e+' '+cap(nm(e.k));o.title='⛓️ '+cap(nm(e.k));o.bj=e.k;o.rank='S';}
    else if(/^@h[12]$/.test(f[0])){var P=BJ_AKA_P[e.hunt.p],q=f[0]==='@h1'?0:2;en=stEnemy(P[q],P[q+1],'S');o.title='🌧️ '+P[q];o.rank='S';}
    else{o.rank=f[2]||(S.age<13?'D':'C');en=genEnemy(o.rank,{generic:1});en.name=f[0];if(S.age<13)en.lv=Math.max(1,Math.min(en.lv,S.level));if(f[1]==='spar'){o.spar=true;o.kind='spar';}}
    o.enemy=en;o.onEnd=function(res){if(S!==own||!S.alive||!store()||!store().cur||store().cur.n!==at)return;act(r.i,res==='win'?'win':'lose');};fight(o);}
  function open(id){if(!manual())return false;if(!start(id))return false;show();return true;}

  return {define:define,add:add,hook:function(k,f){HK[k]=f;},begin:begin,attach:attach,has:has,fix:fix,state:bk,past:past,store:store,hidden:hidden,known:known,partner:partner,atWar:atWar,power:power,sync:sync,reveal:reveal,bond:bond,year:year,offer:offer,card:card,start:start,scene:scene,choose:choose,open:open,screen:screen,talk:talk,
    bornRoll:bornRoll,vilBeasts:vb,extract:extract,rescue:rescue,friends:friends,pairs:pairs,heirs:heirs,end:finishStory,trigger:trigger,acts:acts,turn:turn,odds:odds,innerHTML:innerHTML,sc:sc,all:all,script:script,able:able,ctx:ctx,next:next,due:due,why:why,name:nm,DEF:DEF,SC:SC,HK:HK,PW:PW,strip:strip,syncNames:syncNames};
})();
window.BEAST=BEAST;
