/* ---------- Quiet years (episode.js): one playable episode of your own life in a year without a big event ----------
   The episode waits as a card on the "This year" board (board.js); it never pops up. Not played = it passes.
   Contents live in episode-arcs.js (the thread that runs through your life), episode-people.js (your own people) and episode-trips.js.
   They register with EPISODE.add(id, {kind, w:{slot:spec}, gap, need}, [{t title, i icon, a [min,max age], d card text, p place, w, need, b body}, ...]).

   The body is a small script:
     # name                     a scene; the first one opens the episode
     ?cond| text                a paragraph only when cond holds
     > label => reaction -> scene ; effect ; effect          a choice ( >?cond| label ... )
     ... -> scene1 / scene2 ; fight:Name|spar                a fight: won / not won
     ... -> scene1 / scene2 ; test:speed|40                  a try: it works / it doesn’t (engine.js)
     -> end                     closes the episode
     [cond:text|cond:text|else] inside a line (may be nested); cond: & and, / or, ! not
     {x} the person in slot x, {^x} with a capital, {x.n} first name, {x.he} {x.him} {x.his}, {x.call} how you call them, {x~greet} a line in their own voice, {ago:flag} "six years ago", {q:key} something you said
   Slots: PAR SIB MATE SEN LOVE KID are there in every episode if you have such a person (write [PAR:...] around them).
   Effects: bond:x+4  happy+3  trauma+5  hp-6  xp+30 (% of a year)  ryo+500  rep+1  stat:speed+1  keep:flag flag  q:key=text  mem:x=sentence  item:Name=text  drop:Name  log:line  end:name  do:hook

   State S.ep = {v, off:{y,id,w}, cur:{id,st,y,w,n,r,c,lg}, last, t:{thread:{st,y,w,n,x}}, f:{'thread.flag':year}, q, n:{invented person: bond}, log, items, arc, end}.
   Everything is computed when the board asks for it, with a hash instead of dice: simulated lives (HEADLESS) cost nothing and a reload gives the same episode. */
var EPISODE=(function(){
  'use strict';
  /* the script knows more since engine.js: // comments, + part, >* a choice that is there once, a choice without -> goes on with the next scene, [seq:a|b] [cycle:a|b] [mix:a|b] */
  var EXT={hint:function(){return '';}}; // engine.js adds its conditions, effects, words, people and stat tests here: {cond, fx, tok, person, test, hint}
  var T={},ORDER=[],HOOKS={},NP={},AUTO=['PAR','SIB','MATE','SEN','LOVE','KID'],VOICES=['gentle','fierce','sunny','dry','shy','proud'];
  var NUM=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'];

  /* ---- state ---- */
  function st(){
    if(!S)return null;var e=S.ep;if(!e||typeof e!=='object'||Array.isArray(e))e=S.ep={};e.v=1;
    ['t','f','q','n'].forEach(function(k){if(!e[k]||typeof e[k]!=='object'||Array.isArray(e[k]))e[k]={};});
    ['log','items'].forEach(function(k){if(!Array.isArray(e[k]))e[k]=[];});
    if(e.cur&&(!T[e.cur.id]||!T[e.cur.id].eps[e.cur.st]))e.cur=null;return e;}
  function hash(s){var h=2166136261,i;for(s=String(s),i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;return h>>>0;}
  function seed(){return S.name+'|'+S.by+'|'+S.clan+'|'+(S.lineage||'');}
  function manual(){return !HEADLESS||!!window.SL_EP_MANUAL;}

  /* ---- people ---- */
  function canonVoice(c){
    var M=[[/gentle|kind|warm|caring|selfless|devoted|merciful|generous|loyal$/,'gentle'],[/fierce|loud|fiery|brash|bold|reckless|brutal|direct|wild|blunt|volatile|impatient|passionate/,'fierce'],[/cheerful|teasing|playful|optimistic|eager|talkative|witty|charming|free-spirited|idealistic/,'sunny'],
      [/dry|lazy|sharp|pragmatic|cunning|calculating|calm|strategic|wise|relaxed|perceptive|shrewd|weary/,'dry'],[/shy|quiet|reserved|earnest|lonely|sensitive|humble|guarded/,'shy'],[/proud|stern|strict|disciplined|noble|ambitious|formal|stoic|aloof|arrogant|resolute/,'proud']],t=c.traits||[];
    for(var i=0;i<t.length;i++)for(var j=0;j<M.length;j++)if(M[j][0].test(t[i]))return M[j][1];return VOICES[hash(c.id)%6];}
  function first(name,cid){
    if(cid==='char_killer_b')return 'B';if(cid==='char_might_guy')return 'Guy';if(cid==='char_rock_lee')return 'Lee';
    var n=String(name||'').split(/ \(| “/)[0].replace(/^Jōnin /,'');if(/^(The )?(First|Second|Third|Fourth|Fifth|Sixth) /.test(n))return n.replace(/^The /,'the ');return n.split(' ')[0];}
  function mk(ref,o,kind,x){ // one shape for everybody, whichever system keeps them
    var cid=o.charId||(CHAR[o.id]?o.id:null)||o.cid||null,id=cid||o.id||ref,s=cid||id?WLEDGER.actorStatus(id,S):null,alive=o.alive!==false&&!o.dead&&o.age>=0;
    if(cid&&!canonAlive(cid))alive=false;if(s&&s.state==='dead')alive=false;if(cid&&S.canonId===cid)alive=false;
    var P={ref:ref,id:id,cid:cid,kind:kind,name:o.name||'',n:first(o.name,cid),sex:sexOf(o),age:cid&&charAgeIn(CHAR[cid],curYear())!=null?charAgeIn(CHAR[cid],curYear()):o.age,alive:alive,ok:alive&&(!s||s.available),raw:o};
    if(cid&&CHAR[cid]&&!o.sex)P.sex=sexOf(CHAR[cid]);
    P.voice=cid?canonVoice(CHAR[cid]):o.pers?({kind:'gentle',fierce:'fierce',cheerful:'sunny',serious:'proud',witty:'dry',shy:'shy',loyal:'gentle',proud:'proud'}[o.pers]||'gentle'):VOICES[hash(P.name+id+S.by)%6];
    Object.keys(x||{}).forEach(function(k){P[k]=x[k];});
    P.d=kind==='parent'?'your '+(P.sex==='f'?'mother':'father'):P.n;P.call=kind==='parent'?(P.sex==='f'?'Mum':'Dad'):P.n;return P;}
  function person(ref){
    var i=ref.indexOf(':'),k=ref.slice(0,i),id=ref.slice(i+1),o,tm=S.team;if(EXT.person&&(o=EXT.person(k,id,mk)))return o;
    if(k==='fam'){o=(S.family||[]).filter(function(f){return f.id===id;})[0];return o?mk(ref,o,/^(Father|Mother)$/.test(o.role)?'parent':'sib',{bond:o.rel,older:/^Older/.test(o.role)||o.age>S.age}):null;}
    if(k==='kid'){o=(S.kids||[]).filter(function(f){return f.id===id;})[0];return o?mk(ref,o,'kid',{bond:o.rel}):null;}
    if(k==='par'){o=S.partner;return o&&(o.id||o.charId||o.name)===id?mk(ref,o,'partner',{bond:o.rel,married:o.status==='married'}):null;}
    if(k==='sen'){o=tm&&tm.sensei;return o&&o.id===id?mk(ref,Object.assign({age:45+Math.max(0,curYear()-(tm.y||curYear()))},o,{alive:!o.dead}),'sensei',{bond:WLEDGER.relation(id).friendship}):null;}
    if(k==='mate'){o=tm&&(tm.mates||[]).filter(function(f){return f.id===id;})[0];if(!o)return null;var sx=o.sex||(!CHAR[id]?(FIRST_F.indexOf(o.name)>=0?'f':'m'):null);
      return mk(ref,Object.assign({age:S.age},o,{alive:!o.dead},sx?{sex:sx}:{}),'mate',{bond:WLEDGER.relation(id).friendship});}
    if(k==='npc'){o=CHAR[id];return o?mk(ref,{id:id,name:o.name,age:charAgeIn(o,curYear()),sex:sexOf(o)},'friend',{bond:S.npc&&S.npc[id]?S.npc[id].rel||0:0}):null;}
    if(k==='old'){var pa=S.passed&&S.passed[id];return pa&&CHAR[id]?mk(ref,{id:id,name:CHAR[id].name,age:60,sex:sexOf(CHAR[id])},'friend',{bond:pa.rel||0,alive:false,ok:false}):null;}
    return null;}
  function home(id){if(window.NPCSIM){var c=NPCSIM.can(id);if(!c.ok)return false;}return CHAR[id].village===S.village&&!isVillageKage(CHAR[id]);}
  /* everybody who could take a role; [lo,hi] is their age */
  function cands(spec,rng){
    var L=[],fam=S.family||[],tm=S.team,lo=rng?rng[0]:0,hi=rng?rng[1]:200;
    function add(r){if(r)L.push(r);}
    if(spec==='parent'||spec==='mother'||spec==='father')fam.forEach(function(f){if(f.role==='Mother'&&spec!=='father'||f.role==='Father'&&spec!=='mother')add('fam:'+f.id);});
    else if(spec==='sib')fam.forEach(function(f){if(f.sib)add('fam:'+f.id);});
    else if(spec==='partner'){if(S.partner)add('par:'+(S.partner.id||S.partner.charId||S.partner.name));}
    else if(spec==='kid')(S.kids||[]).forEach(function(k){add('kid:'+k.id);});
    else if(spec==='sensei'){if(tm&&tm.sensei)add('sen:'+tm.sensei.id);}
    else if(spec==='mate')(tm&&tm.mates||[]).forEach(function(m){add('mate:'+m.id);});
    else if(spec==='friend'||spec==='foe')Object.keys(S.npc||{}).forEach(function(id){var n=S.npc[id],r=n.rel||0;if(!CHAR[id]||!n.mt&&!n.met||kin(id))return;if(spec==='friend'?r<40:!(r<0||n.st==='rival'||n.st==='enemy'))return;if(Math.abs((charAgeIn(CHAR[id],curYear())||0)-S.age)<=12&&home(id))add('npc:'+id);});
    else if(spec==='lost'){fam.forEach(function(f){if(f.alive===false&&f.age>=8)add('fam:'+f.id);});if(S.partner&&S.partner.alive===false&&S.partner.status==='widowed')add('par:'+(S.partner.id||S.partner.charId||S.partner.name));Object.keys(S.passed||{}).forEach(function(id){if((S.passed[id].rel||0)>=40&&!kin(id))add('old:'+id);});}
    return L.map(person).filter(function(p){return p&&p.name&&(spec==='lost'?!p.alive:p.ok&&p.age>=lo&&p.age<=hi);});}
  function kin(id){return (S.family||[]).some(function(f){return f.charId===id;})||S.partner&&S.partner.charId===id||S.team&&(S.team.sensei&&S.team.sensei.id===id||(S.team.mates||[]).some(function(m){return m.id===id;}));}
  /* fill the roles of an episode: the same people as last time, or null when one of them cannot be there */
  function cast(th,i,old){
    var ep=th.eps[i],W=Object.assign({},th.w,ep.w),out={},P={},used=[S.name],refs=[],good=true;
    Object.keys(W).forEach(function(k){
      if(!good)return;var spec=W[k],opt=spec.charAt(0)==='~',sp=opt?spec.slice(1):spec,rng=ep.ages&&ep.ages[k],p=null;
      if(old&&old[k]){p=person(old[k]);if(p&&(sp==='lost'?p.alive:!p.ok||rng&&(p.age<rng[0]||p.age>rng[1])||sp==='partner'&&!hasPartner()))p=null;}
      else p=cands(sp,rng).filter(function(x){return refs.indexOf(x.ref)<0&&used.indexOf(x.n)<0&&(sp==='parent'||!x.cid||refs.every(function(r){return person(r).cid!==x.cid;}));}).sort(function(a,b){return hash(seed()+th.id+a.ref)-hash(seed()+th.id+b.ref);})[0];
      if(p){out[k]=p.ref;P[k]=p;refs.push(p.ref);used.push(p.n);}else if(!opt)good=false;});
    return good?out:null;}
  function people(w){
    var P={},used=[S.name],cid={};function put(k,p){P[k]=p;used.push(p.n);if(p.cid)cid[p.cid]=1;}
    Object.keys(w||{}).forEach(function(k){var p=person(w[k]);if(p)put(k,p);});
    [['PAR','parent'],['SIB','sib',[5,99]],['MATE','mate'],['SEN','sensei'],['LOVE','partner'],['KID','kid',[4,99]]].forEach(function(a){
      var p=cands(a[1],a[2]).filter(function(x){return used.indexOf(x.n)<0&&!(x.cid&&cid[x.cid])&&!Object.keys(P).some(function(k){return P[k].ref===x.ref;});}).sort(function(x,y){return hash(seed()+a[0]+x.ref)-hash(seed()+a[0]+y.ref);})[0];if(p)put(a[0],p);});
    return P;}

  /* ---- conditions ---- */
  var BASE={
    she:function(){return S.sex==='f';},kage:function(){return S.rank==='kage';},student:function(){return S.rank==='student';},genin:function(){return S.rank==='genin';},
    ninja:function(){return (RANK_IDX[S.rank]||0)>=2;},chunin:function(){return (RANK_IDX[S.rank]||0)>=3;},jonin:function(){return (RANK_IDX[S.rank]||0)>=5;},
    clan:function(){return S.clan!=='clanless';},home:function(){return S.village!=='village_none';},war:function(){return WARS.some(function(w){return curYear()>=w.s&&curYear()<=w.e;});},
    killer:function(){return (S.kills||0)>0;},rich:function(){return S.ryo>=20000;},blind:function(){return !!S.blind;},mourning:function(){return (S.trauma||0)>=60;},late:function(){return S.age>15;},
    peer:function(){var p=cands('partner')[0];return !!p&&(p.age<18)===(S.age<18);},
    orphan:function(C){return !cands('parent').length;},nokids:function(){return !(S.kids||[]).some(function(k){return k.alive;});},bothparents:function(){return cands('parent').length>1;},
    canonkin:function(){return !!S.canonId||(S.family||[]).some(function(f){return f.charId;});}};
  var PROP={
    f:function(p){return p.sex==='f';},kid:function(p){return p.age<13;},teen:function(p){return p.age>=13&&p.age<18;},adult:function(p){return p.age>=18;},old:function(p){return p.age>=60;},canon:function(p){return !!p.cid;},
    close:function(p){return (p.bond||0)>=60;},cold:function(p){return (p.bond||0)<30;},married:function(p){return !!p.married;},older:function(p){return !!p.older;},parent:function(p){return p.kind==='parent';},spouse:function(p){return p.kind==='partner';},sib:function(p){return p.kind==='sib';},
    hot:function(p){return p.voice==='fierce'||p.voice==='proud';},soft:function(p){return p.voice==='gentle'||p.voice==='shy';},light:function(p){return p.voice==='sunny'||p.voice==='dry';}};
  VOICES.forEach(function(v){PROP[v]=function(p){return p.voice===v;};});
  function tag(k,C){
    var m;if(C.tag&&(m=C.tag(k))!=null)return !!m;if((m=/^a(\d+)$/.exec(k)))return S.age>=+m[1];if((m=/^v_(\w+)$/.exec(k)))return S.village==='village_'+m[1];if((m=/^q\.(\w+)$/.exec(k)))return (C.E||st()).q[C.th.id+'.'+m[1]]!=null;
    if((m=/^o_(\w+)$/.exec(k)))return hooks().indexOf(m[1])>=0;if(BASE[k])return !!BASE[k](C);if(C.P[k])return true;if(EXT.cond&&(m=EXT.cond(k,C))!=null)return !!m;
    m=k.indexOf('.');if(m>0){var a=k.slice(0,m),b=k.slice(m+1);if(PROP[b]&&(C.P[a]||T[a]==null))return !!(C.P[a]&&PROP[b](C.P[a]));return st().f[k]!=null;}
    return (C.E||st()).f[C.th.id+'.'+k]!=null;}
  var HC={};function cut(x){return HC[x]||(HC[x]=x.split('/').map(function(g){return g.split('&');}));}
  function has(x,C){return !x||cut(x).some(function(g){return g.every(function(k){return k.charAt(0)==='!'?!tag(k.slice(1),C):tag(k,C);});});}

  /* ---- words ---- */
  var VOICE={
    greet:{gentle:'“There you are. Have you eaten?”',fierce:'“You’re late. I’m not angry. I’m just loud.”',sunny:'“{S}! I was just telling someone lies about you.”',dry:'“Oh good. A witness.”',shy:'“Hi. I was, um. Hi.”',proud:'“I wasn’t waiting. I happened to stand here for an hour.”'},
    thanks:{gentle:'“Thank you. I mean it. Let me mean it for a second.”',fierce:'“Thanks. If you tell anyone I said that, I’ll deny it with my fists.”',sunny:'“You’re my favourite person. Today. Don’t get comfortable.”',dry:'“That was almost kind. Careful, people will notice.”',shy:'“I practised a thank you. It was longer. Thank you.”',proud:'“I’d have managed.” A pause. “Not as well.”'},
    bye:{gentle:'“Go safely. Go slowly, too.”',fierce:'“Don’t die. That’s an order, and I’m not even in charge of you.”',sunny:'“Come back with a story! It doesn’t have to be true!”',dry:'“Try not to improve anything while you’re away.”',shy:'“See you.” Then, when you’re almost too far away: “Soon?”',proud:'“I expect you back.” It’s the warmest sentence they own.'},
    worry:{gentle:'“You’d tell me if it was bad. You would, wouldn’t you?”',fierce:'“Who did that? Give me a name. Give me TWO names.”',sunny:'“You’re doing the face. The face where you say you’re fine.”',dry:'“You look like a roof after a storm.”',shy:'“I don’t know what to say. So I brought soup.”',proud:'“Sit. You’re no use to anybody standing up like that.”'},
    laugh:{gentle:'laughs quietly, a hand in front of the mouth',fierce:'laughs so hard that a window opens across the street',sunny:'laughs until there are hiccups',dry:'breathes out through the nose, which is a standing ovation',shy:'laughs, and looks surprised at the sound',proud:'does not laugh. The shoulders do'}};
  function cap(s){return s.replace(/^([“‘(]*)(\S)/,function(_,a,b){return a+b.toUpperCase();});}
  function ago(y){var d=Math.max(0,curYear()-y);return d===0?'this year':d===1?'a year ago':(NUM[d]||d)+' years ago';}
  function vshort(){return S.village==='village_none'?'the camp':vname(S.village).replace(/gakure$/,'');}
  function token(k,C){
    var up=k.charAt(0)==='^',m,p,q;if(up)return cap(token(k.slice(1),C));if(C.tok&&(q=C.tok(k))!=null)return q;
    if(k==='S')return S.name;if(k==='V')return vshort();if(k==='v')return S.village==='village_none'?'the camp':'the village';if(k==='kagename')return (VILLAGES[S.village]||{kage:'leader'}).kage;
    if(k==='kid')return S.sex==='f'?'girl':'boy';if(k==='son')return S.sex==='f'?'daughter':'son';if(k==='bro')return S.sex==='f'?'sister':'brother';if(k==='nature')return S.nature||'wind';if(k==='clan')return cname(S.clan);if(k==='age')return NUM[S.age]||String(S.age);
    if((m=/^ago:([\w.]+)$/.exec(k))){q=(C.E||st()).f[m[1].indexOf('.')>0?m[1]:C.th.id+'.'+m[1]];return q==null?'long ago':ago(q);}
    if((m=/^q:(\w+)$/.exec(k))){q=(C.E||st()).q[C.th.id+'.'+m[1]];if(q==null)throw Error('nothing said: '+k+' in '+C.th.id);return q;}
    if((m=/^(\w+)~(\w+)$/.exec(k))){p=C.P[m[1]];if(!p||!VOICE[m[2]])throw Error('no voice '+k+' in '+C.th.id);return VOICE[m[2]][p.voice].replace(/\{S\}/g,S.name);}
    if(EXT.tok&&(q=EXT.tok(k,C))!=null)return q;
    m=k.split('.');p=C.P[m[0]];if(!p||!p.name)throw Error('nobody for {'+k+'} in '+C.th.id+'.'+(C.i+1)+' '+(C.scene||''));
    if(!m[1])return p.d;var g=PN(p),up1=/^[A-Z]/.test(m[1]),w=m[1].toLowerCase();
    q=w==='n'?p.n:w==='call'?p.call:w==='he'?g.he:w==='him'?g.him:w==='his'?g.his:w==='son'?g.son:w==='bro'?g.bro:w==='boy'?g.boy:w==='hers'?(p.sex==='f'?'hers':'his'):w==='himself'?(p.sex==='f'?'herself':'himself'):null;
    if(q==null)throw Error('unknown token {'+k+'}');return up1?cap(q):q;}
  function text(s,C){
    if(!s)return '';
    var inner=function(_,b){var a=b.split('|');for(var i=0;i<a.length;i++){var m=/^([!\w.&\/]+):(?!\/)/.exec(a[i]);if(!m)return a[i];if(!i&&EXT.seq&&/^(seq|cycle|mix)$/.test(m[1])){a[0]=a[0].slice(m[0].length);return EXT.seq(m[1],a,C);}if(has(m[1],C))return a[i].slice(m[0].length);}return '';};
    while(/\[[^\[\]]*\]/.test(s))s=s.replace(/\[([^\[\]]*)\]/g,inner);   // the innermost brackets first
    return s.replace(/\{([^}]+)\}/g,function(_,k){return token(k,C);}).replace(/ {2,}/g,' ').trim();}

  /* ---- the script ---- */
  /* errs: a list that collects {ln, m}; without it the first mistake is thrown. Line 1 is the line in which the script begins */
  function parse(b,errs){
    var L={},O=[],cur=null,open=[];
    function bad(n,m){if(errs)errs.push({ln:n,m:m});else throw Error(m+' (line '+n+')');}
    function read(b,from,deep){b.split('\n').forEach(function(l,n){
      l=l.trim();if(!l||/^\/\/ /.test(l))return;var m,ln=from||n+1;
      if((m=/^# (\w+)(?: @(\w+))?$/.exec(l))){if(L[m[1]])bad(ln,'two scenes are called '+m[1]);cur=L[m[1]]={id:m[1],who:m[2]||null,p:[],c:[],ln:ln};O.push(m[1]);return;}
      if(!cur)return bad(ln,'text before the first scene: '+l);
      if((m=/^\+ (\w+)((?: \S+)*)$/.exec(l))){                          // a reusable part (engine.js): its lines stand here
        var pt=EXT.part&&EXT.part(m[1]),ar=m[2].trim().split(' ');if(!pt)return bad(ln,'there is no part "'+m[1]+'"');if(deep>5)return bad(ln,'the part "'+m[1]+'" uses itself');
        return read(pt.replace(/\$(\d)/g,function(_,i){return ar[i-1]||'';}),ln,(deep||0)+1);}
      if(l.charAt(0)==='>'){
        var c={ln:ln};l=l.slice(1);if(l.charAt(0)==='*'){c.once=1;l=l.slice(1);}l=l.trim();if((m=/^\?([^| ]+)\| */.exec(l))){c.if=m[1];l=l.slice(m[0].length);}
        var i=l.lastIndexOf(' -> '),tail=i<0?[]:l.slice(i+4).split(' ; '),h=i<0?l:l.slice(0,i),j=h.indexOf(' => ');if(i<0)open.push([c,O.length,ln]); // without a target it goes on with the next scene
        c.t=(j<0?h:h.slice(0,j)).trim();c.r=j<0?'':h.slice(j+4).trim();m=i<0?['']:tail.shift().trim().split(' / ');c.to=m[0];if(m.length>1)c.lose=m[1];c.fx=tail.map(function(x){return x.trim();}).filter(Boolean);cur.c.push(c);return;}
      if((m=/^\?([^| ]+)\| */.exec(l)))cur.p.push([m[1],l.slice(m[0].length),ln]);else cur.p.push(['',l,ln]);});}
    read(b,0,0);
    open.forEach(function(o){if(O[o[1]])o[0].to=O[o[1]];else{o[0].to='end';bad(o[2],'choice without target, and no scene comes after it: '+o[0].t);}});
    return {s:L,start:O[0],order:O};}
  function script(ep){return ep._s||(ep._s=parse(ep.b));}
  function add(id,o,eps){T[id]=Object.assign({id:id,kind:'people',gap:2},o,{eps:eps});ORDER.push(id);}

  /* ---- which episode belongs to this year ---- */
  function quiet(){
    if(!S||!S.alive||S.age<5||wsOn())return false;if(S.crisis&&S.crisis.active)return false;if(S.rogue&&S.rogue.active)return false;
    if(window.AO&&AO.pending())return false;if(typeof wtPost==='function'&&wtPost())return false;return true;}
  function ctx(id,i,w,scene){return {th:T[id],i:i,P:people(w),scene:scene};}
  function able(id,i,old){ // the cast when this episode can be played now, else null
    var th=T[id],ep=th.eps[i];if(!ep||S.age<ep.a[0]||S.age>ep.a[1])return null;var w=cast(th,i,old);if(!w)return null;
    var C=ctx(id,i,w);return has(th.need&&!i?th.need:'',C)&&has(ep.need||'',C)&&(!th.when||th.when(i))?w:null;}
  function passed(e,y){ // a card nobody tapped, or an episode left in the middle
    var o=e.off,c=e.cur;
    if(c&&c.y<y){if(c.n!==script(T[c.id].eps[c.st]).start)close(e,c,true);else{e.cur=null;}}
    if(!o||o.y>=y)return;e.off=null;if(o.done)return;var th=T[o.id],t=e.t[o.id]||(e.t[o.id]={st:0,y:o.y});if(t.st!==o.st)return;
    t.n=(t.n||0)+1;t.last=o.y;
    if(th.kind==='arc'&&t.n<2)return;                                   // your own story asks twice
    if(th.kind==='start'){pickArc(e,null);t.st=1;t.y=o.y;return;}
    e.f[o.id+'.miss'+(o.st+1)]=o.y;t.w=t.w||o.w;t.st++;t.y=o.y;t.n=0;
    if(!th.eps[t.st]||th.kind!=='arc'&&!th.eps[t.st].ok)t.x=1;}           // without you there it went another way
  function offer(){
    var e=st(),y=curYear();if(!e)return null;passed(e,y);if(!quiet()||e.last===y)return null;
    if(e.cur&&e.cur.y===y)return {id:e.cur.id,st:e.cur.st,w:e.cur.w,go:1};
    var o=e.off;if(o&&o.y===y){if(able(o.id,o.st,o.w))return o;e.off=null;}
    var best=null;
    ORDER.forEach(function(id){
      var th=T[id],t=e.t[id],i=t?t.st:0,sc;if(t&&t.x||!th.eps[i])return;
      if(th.kind==='arc'){if(e.arc!==id)return;if(t&&t.last===y-1&&t.n)return;}if(th.kind==='start'&&e.arc)return;
      if(t&&i&&y-t.y<(th.eps[i].gap||th.gap))return;
      sc=(th.kind==='start'?500:th.kind==='arc'?400:i?60:th.kind==='trip'?22:30)+hash(seed()+y+id)%50-(e.kind===th.kind?18:0)+(th.pr||0);
      if(best&&best.sc>=sc)return;var w=able(id,i,t&&t.w);if(w)best={sc:sc,id:id,st:i,w:w};});
    if(!best)return null;return e.off={y:y,id:best.id,st:best.st,w:best.w};}
  function arcs(){return ORDER.filter(function(id){return T[id].kind==='arc'&&(!T[id].fit||T[id].fit());});}
  function pickArc(e,id){
    var L=arcs();if(id&&L.indexOf(id)<0)id=null;
    e.arc=id||L.slice().sort(function(a,b){return lean(b)-lean(a);})[0];}
  function lean(id){return (T[id].lean?T[id].lean():0)+hash(seed()+id)%30;}
  /* the three things a child notices on the first day: the ones that fit this life best */
  function hooks(){return arcs().sort(function(a,b){return lean(b)-lean(a);}).slice(0,3);}

  /* ---- playing ---- */
  function start(){
    var e=st(),o=offer(),y=curYear();if(!o)return null;
    if(!e.cur){e.cur={id:o.id,st:o.st,y:y,w:o.w,n:script(T[o.id].eps[o.st]).start,r:'',c:[],lg:''};save();}
    return e.cur;}
  function gone(c){ // somebody in it died, was caught or left you since the last scene
    var th=T[c.id],ep=th.eps[c.st],W=Object.assign({},th.w,ep.w);return Object.keys(c.w).some(function(k){var p=person(c.w[k]);return !p||W[k].replace('~','')!=='lost'&&!p.ok;});}
  function scene(){
    var e=st(),c=e&&e.cur;if(!c)return null;var ep=T[c.id].eps[c.st],s=script(ep).s[c.n],C=ctx(c.id,c.st,c.w,c.n);
    if(!s)throw Error('no scene '+c.n+' in '+c.id);
    return {id:c.id,st:c.st,n:c.n,t:text(ep.t,C),i:ep.i||T[c.id].i,p:text(ep.p||'',C),kind:T[c.id].kind,who:s.who&&C.P[s.who]||null,r:c.r,c:c.c||[],
      x:s.p.filter(function(l){return has(l[0],C);}).map(function(l){return text(l[1],C);}).filter(Boolean),
      ch:s.c.map(function(k,i){return {i:i,k:k};}).filter(function(o){return has(o.k.if,C)&&!(o.k.once&&(c.o||[]).indexOf(c.n+'.'+o.i)>=0);}).map(function(o){return {i:o.i,t:text(o.k.t,C)+EXT.hint(o.k),fight:!!o.k.lose&&!EXT.hint(o.k)};})};}
  function bondTo(k,v,C,chips){
    if(k.charAt(0)==='@'){var e=C.E||st(),np=NP[k.slice(1)];if(!np)throw Error('unknown person '+k);e.n[k.slice(1)]=clamp((e.n[k.slice(1)]||0)+v,-100,100);WLEDGER.relate('ep:'+k.slice(1),{friendship:v},'');chips.push(np.n+' '+(v>0?'+':'')+v);return;}
    var p=C.P[k];if(!p||!p.alive)return;
    if(p.raw&&(p.kind==='parent'||p.kind==='sib'||p.kind==='kid'||p.kind==='partner'))p.raw.rel=clamp((p.raw.rel||0)+v,0,100);
    if(p.cid&&S.npc&&(S.npc[p.cid]||p.kind==='friend'||p.kind==='mate'||p.kind==='sensei')||!p.cid&&(p.kind==='mate'||p.kind==='sensei'))WLEDGER.relate(p.id,{friendship:v,trust:v>0?Math.ceil(v/2):0},'');
    chips.push(cap(p.d)+' '+(v>0?'+':'')+v);}
  function apply(fx,C,c){
    var e=C.E||st(),chips=[],bag=st().items;                       // another module may bring its own store (C.E), conditions, words and effects
    fx.forEach(function(x){
      var m;if(C.fx&&(m=C.fx(x,c))!=null){if(m)chips.push(m);return;}
      if((m=/^bond:(@?\w+)([+-]\d+)$/.exec(x)))return bondTo(m[1],+m[2],C,chips);
      if((m=/^happy([+-]\d+)$/.exec(x))){S.happiness=clamp(S.happiness+ +m[1],0,100);chips.push('😊 '+m[1]);return;}
      if((m=/^trauma\+(\d+)$/.exec(x))){S.trauma=Math.min(100,(S.trauma||0)+ +m[1]);chips.push('💧 That one stays with you');return;}
      if((m=/^heal\+(\d+)$/.exec(x))){S.trauma=Math.max(0,(S.trauma||0)- +m[1]);chips.push('🕊️ Something gets lighter');return;}
      if((m=/^hp([+-]\d+)$/.exec(x))){S.health=Math.max(Math.min(S.health,15),Math.min(100,S.health+ +m[1]));chips.push('❤️ '+m[1]);return;}
      if((m=/^xp\+(\d+)$/.exec(x))){var g=Math.max(5,Math.round(PROG.yearXP()*m[1]/100));gainXP(g,'your own story');chips.push('+'+g+' XP');return;}
      if((m=/^ryo([+-]\d+)$/.exec(x))){var r=+m[1];if(r<0)r=-Math.min(S.ryo,-r);S.ryo+=r;if(r)chips.push('💰 '+(r>0?'+':'')+fmt(r)+' ryō');return;}
      if((m=/^rep([+-]\d+)$/.exec(x))){S.rep=Math.max(0,S.rep+ +m[1]);chips.push('⭐ '+m[1]);return;}
      if((m=/^stat:(\w+)\+(\d+)$/.exec(x))){if(S.stats[m[1]]==null)throw Error('unknown stat '+m[1]);S.stats[m[1]]=clamp(S.stats[m[1]]+ +m[2],0,100);chips.push(STAT_LABEL[m[1]]+' +'+m[2]);return;}
      if((m=/^keep:([\w ]+)$/.exec(x))){m[1].split(' ').forEach(function(k){e.f[C.th.id+'.'+k]=curYear();if(window.WLEDGER)WLEDGER.setFlag('ep.'+C.th.id+'.'+k,true);});return;}
      if((m=/^q:(\w+)=(.+)$/.exec(x))){e.q[C.th.id+'.'+m[1]]=text(m[2],C);return;}
      if((m=/^mem:(@?\w+)=(.+)$/.exec(x))){var id=m[1].charAt(0)==='@'?'ep:'+m[1].slice(1):C.P[m[1]]&&C.P[m[1]].alive?C.P[m[1]].id:null;if(id)WLEDGER.relate(id,{},text(m[2],C));return;}
      if((m=/^item:([^=]+)=(.+)$/.exec(x))){var nm=text(m[1],C);if(!bag.some(function(i){return i.n===nm;}))bag.push({n:nm,d:text(m[2],C),y:curYear()});chips.push('🎒 '+nm);return;}
      if((m=/^drop:(.+)$/.exec(x))){st().items=bag=bag.filter(function(i){return i.n!==m[1];});return;}
      if((m=/^log:(.+)$/.exec(x))){c.lg=text(m[1],C);return;}
      if((m=/^end:(\w+)$/.exec(x))){e.end=e.end||{};e.end[C.th.id]=m[1];e.f[C.th.id+'.end_'+m[1]]=curYear();WLEDGER.setFlag('ep.'+C.th.id+'.end',m[1]);return;}
      if((m=/^do:(\w+)$/.exec(x))){if(!HOOKS[m[1]])throw Error('unknown hook '+m[1]);var h=HOOKS[m[1]](C,e);if(h)chips.push(h);return;}
      if(/^(fight|test|vote|will):/.test(x))return;
      if(EXT.fx&&(m=EXT.fx(x,C,c))!=null){if(m)chips.push(m);return;}
      throw Error('unknown effect "'+x+'" in '+C.th.id);});
    return chips;}
  function close(e,c,half){
    var th=T[c.id],ep=th.eps[c.st],t=e.t[c.id]||(e.t[c.id]={}),C=ctx(c.id,c.st,c.w,'end');
    t.st=c.st+1;t.y=c.y;t.n=0;t.w=Object.assign({},t.w,c.w);if(half){e.f[c.id+'.half'+(c.st+1)]=c.y;if(th.kind!=='arc'&&!(th.eps[t.st]&&th.eps[t.st].ok))t.x=1;}
    if(th.kind==='start'&&!e.arc)pickArc(e,null);
    if(e.off&&e.off.y===c.y)e.off.done=1;e.last=c.y;e.kind=th.kind;e.cur=null;
    var tt=ep.t;try{tt=text(ep.t,C);}catch(x){tt=ep.t.replace(/\{[^}]*\}/g,'somebody');}
    var line=half?'You left before the end.':c.lg;e.log.push({y:c.y,a:c.y-(S.by||0),t:tt,i:ep.i||th.i,s:line||'',id:c.id});if(e.log.length>120)e.log.shift();
    if(!half)log('🎬 '+tt+(line?': '+line:'.'),'info');}
  /* choose reply i of the running scene. res: only for a fight that was decided ('win' or anything else) */
  function choose(i,res){
    var e=st(),c=e&&e.cur;if(!c)return {ok:false};
    if(gone(c)){close(e,c,true);save();return {ok:true,end:true,x:'It doesn’t come to that any more. Somebody who belonged in this story isn’t here.',c:[]};}
    var ep=T[c.id].eps[c.st],s=script(ep).s[c.n],k=s&&s.c[i],C=ctx(c.id,c.st,c.w,c.n);if(!k||!has(k.if,C))return {ok:false};
    if(k.lose&&!res&&EXT.test)res=EXT.test(k,C)||res;
    if(k.lose&&!res)return {ok:true,fight:k.fx.filter(function(x){return /^fight:/.test(x);})[0].slice(6).split('|'),i:i};
    if(k.once)(c.o=c.o||[]).push(c.n+'.'+i);
    var r=text(k.r,C),chips=apply(k.fx,C,c),to=k.lose&&res!=='win'?k.lose:k.to;
    if(to==='end'){
      if(S.age>=6)chips=chips.concat(apply(['xp+25'],C,c));var out={ok:true,end:true,x:r,c:chips,t:text(ep.t,C)};close(e,c,false);save();return out;}
    if(!script(ep).s[to])throw Error('no scene '+to+' in '+c.id+'.'+(c.st+1));
    c.n=to;c.r=r;c.c=chips;save();return {ok:true};}

  /* ---- the screen ---- */
  function chipsHTML(c){return c&&c.length?'<div class="ep-c">'+c.map(function(x){return '<span>'+esc(x)+'</span>';}).join('')+'</div>':'';}
  function paras(L){return L.map(function(l){return '<p'+(/^“/.test(l)?' class="say"':'')+'>'+esc(l)+'</p>';}).join('');}
  function face(p){var u=null;try{u=p&&p.cid&&window._portraitFor?window._portraitFor(p.cid,curYear()):null;}catch(x){}var h=u?'<img src="'+esc(u)+'" alt="">':p&&p.name?AVATAR.of(p,{cls:'ep-av',alt:''}):'';return h?'<div class="ep-w">'+h+'<b>'+esc(p.name)+'</b></div>':'';}
  function label(id,i){var th=T[id];return th.label?th.label(i):th.kind==='arc'?'Your story · part '+(i+1)+' of '+th.eps.length:th.kind==='trip'?'On the road':th.kind==='start'?'Your story begins':'Your people';}
  function show(){
    var v=scene();if(!v)return;
    var m={title:v.i+' '+v.t,tag:label(v.id,v.st),html:'<div class="ep">'+'<div class="ep-p"><span>'+esc(v.p)+'</span><button type="button" class="ep-x" id="ep-x">Later</button></div>'+(v.r||v.c.length?'<div class="ep-r">'+paras(v.r?[v.r]:[])+chipsHTML(v.c)+'</div>':'')+face(v.who)+paras(v.x)+'</div>',
      choices:v.ch.map(function(o){return {text:(o.fight?'⚔️ ':'')+o.t,fn:function(){act(o.i);}};}),
      bind:function(){var b=$('mbox');b.scrollTop=0;var x=$('ep-x');if(x)x.onclick=function(){modalOn=false;$('modal').classList.remove('on');save();nextModal();render();};}};
    if(modalOn)modalQ.unshift(m);else queueModal(m);}
  function act(i,res){
    var r=choose(i,res);if(!r.ok)return;if(r.fight)return battle(r);if(!r.end)return show();
    var m={title:'🎬 '+(r.t||'It ends here'),html:'<div class="ep">'+paras([r.x||'And that was that.'])+chipsHTML(r.c)+'</div>',choices:[{text:'Back to my year'}],bind:function(){$('mbox').scrollTop=0;}};
    if(modalOn)modalQ.unshift(m);else queueModal(m);}
  function battle(r){
    var nm=r.fight[0],spar=r.fight[1]==='spar',c=st().cur,at=c.n,own=S,rk=S.age<13?'D':r.fight[2]||'C',en=genEnemy(rk,{generic:1});
    en.name=nm;if(S.age<13)en.lv=Math.max(1,Math.min(en.lv,S.level));
    fight({kind:spar?'spar':'mission',title:nm,enemy:en,rank:rk,spar:spar,lethal:false,noKS:true,onEnd:function(res){
      if(S!==own||!S.alive||!st().cur||st().cur.n!==at)return;act(r.i,res==='win'?'win':'lose');}});}
  function open(){if(!manual()||modalOn)return false;if(!start())return false;show();return true;}

  /* ---- what the board and the album show ---- */
  function card(){
    if(!manual())return null;var o=offer();if(!o)return null;var th=T[o.id],ep=th.eps[o.st],C=ctx(o.id,o.st,o.w,'card');
    return {i:ep.i||th.i,t:text(ep.t,C),d:o.go?'You are in the middle of it.':text(ep.d,C),b:o.go?'Continue':th.kind==='trip'?'Set off':'Play',p:o.go?92:th.kind==='arc'||th.kind==='start'?82:78,g:'ep'};}
  function album(){
    var e=st(),h='';if(!e)return;
    if(window.ENGINE)h+=ENGINE.lineHTML();
    if(e.items.length)h+='<h3>Things you kept</h3>'+e.items.map(function(i){return '<div class="card"><b>'+esc(i.n)+'</b><div class="muted">'+esc(i.d)+'</div></div>';}).join('');
    var L=e.log.slice().reverse();h+=L.length?'<h3>Your episodes</h3>'+L.map(function(x){return '<div class="card"><b>'+x.i+' '+esc(x.t)+'</b> <span class="muted">age '+x.a+'</span>'+(x.s?'<div class="muted">'+esc(x.s)+'</div>':'')+'</div>';}).join(''):'<div class="muted">Nothing yet. In quiet years an episode of your own waits on the “This year” board.</div>';
    queueModal({title:'🎬 My story so far',html:h,choices:[{text:'Close'}]});}

  return {EXT:EXT,add:add,hook:function(k,f){HOOKS[k]=f;},folk:function(o){Object.assign(NP,o);},T:T,ORDER:ORDER,HOOKS:HOOKS,NP:NP,BASE:BASE,PROP:PROP,VOICE:VOICE,AUTO:AUTO,state:st,quiet:quiet,offer:offer,start:start,scene:scene,choose:choose,open:open,show:show,act:act,card:card,album:album,script:script,arcs:arcs,hooks:hooks,pickArc:pickArc,able:able,person:person,cands:cands,parse:parse,hash:hash,text:text,has:has,apply:apply,people:people,paras:paras,chips:chipsHTML,face:face};
})();
window.EPISODE=EPISODE;
