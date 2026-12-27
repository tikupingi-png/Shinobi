/* ---------- paths.js: a clan has three paths, a path has five big steps, a step has three levels ----------
   A path is data: ENGINE.define('path', …) with `levels` in its steps (docs/engine.md, "path"; the texts are in paths-data.js).
   A step is one jutsu. Its levels change what it does. Levels make a jutsu stronger and never lock the next step: for that you only have to know the one before.
   The first two steps of every path are for everybody. From the third on you walk a path: one, and later a second one. The third stays shut for this life.
   Older jutsu that belong to a step ("with") are not lost: you have them as soon as you reach that level, and in a fight the step is one button.
   A clan without such paths keeps its tree as it is.
   S.pa = {m: chosen paths, p: {technique: points}, own: the jutsu that somebody without a clan has made their own}. */
var PATHS=(function(){
  var E=ENGINE,L={},BY={},FOLD={},GIFT={},NEED=[0,6,18],SECOND=4,OLD_TARGET=null;   // L: paths, BY: technique -> step, FOLD: technique -> {step, level}
  function st(){if(!S.pa||typeof S.pa!=='object')S.pa={};var q=S.pa;q.m=q.m||[];q.p=q.p||{};return q;}
  function clanOf(p){return p.clan;}
  function mine(p){return !!S&&playerClans(S).indexOf(p.clan)>=0;}
  function list(){return Object.keys(L).map(function(k){return L[k];}).filter(mine);}
  var AUTO=null; // alllevels.js: the levels of every jutsu that isn't a step of a path
  function auto(t){return AUTO&&AUTO.step(t)||null;}
  function stepOf(n){var t=n&&(n.technique_ids||[])[0];if(!t||n.type==='passive')return null;if(!BY[t]&&FOLD[t]&&S&&mine(FOLD[t].s.path))return null;return BY[t]||!n.pf&&!n.md&&!n.bj&&!n.sw&&auto(t)||null;}
  function own(n){var s=stepOf(n);return s&&mine(s.path)&&n.id===s.node?s:null;}      // the node is a step of a path that is yours
  function node(s){return s.auto?nodeForTech(s.t):findNode(s.node);}
  function has(s){var n;return !!(S&&(s.auto?(n=node(s))&&S.learned[n.id]:S.learned[s.node]));}
  function short(s){var n=node(s)||{name:s.name};return n.name.replace(/^[A-Z][a-z]+ Release: /,'').replace(/ Technique$/,'').replace(/^(Eight Gates|Gate of Wonder|Sharingan): /,'');}

  /* ---- setting up ---- */
  /* The Uchiha skill tree stays the normal clan tree, like Senju, Hyūga and the others: its three paths are not laid out,
     none of its older jutsu or passives are folded away, and its prerequisites stay as they were. The two jutsu the paths
     brought (Sharingan: Already Seen, Uchiha Reflection) stay in the tree as ordinary nodes of their own branch. */
  function plainUchiha(){
    var C=CLAN.clan_uchiha;if(!C||C._uchihaPlain)return;C._uchihaPlain=1;
    var put={'st_already_seen':['sharingan','st_uchiha_sharingan_overdrive',{min_level:75,min_stats:{perception:80},kekkei_genkai:['kg_sharingan']}],
             'st_uchiha_return':['blade_and_fan','st_uchiha_gunbai_flourish',{min_level:75,min_stats:{taijutsu:80,strength:72}}]};
    C.nodes.forEach(function(n){var q=put[n.id];if(!q)return;n.branch=q[0];n.requires=C.nodes.some(function(m){return m.id===q[1];})?[q[1]]:[];n.requirements=q[2];n.sp_cost=12;delete n.en;});
    if(C.branches&&C.branches.en&&!C.nodes.some(function(n){return n.branch==='en';}))delete C.branches.en;}
  function add(en){
    var d=en.data,cl=E.full('clan',d.clan),C=CLAN[cl],p={id:en.id,clan:cl,title:d.title,icon:d.icon||'',text:d.text,rule:d.rule||null,steps:[]},prev=null,ren={};
    if(cl==='clan_uchiha'){plainUchiha();return;}
    d.steps.forEach(function(s,i){
      var t=E.tech(s.art);s.learn=[t];var nd=C.nodes.filter(function(n){return (n.technique_ids||[])[0]===t;})[0]||OPEN_NODES.filter(function(n){return (n.technique_ids||[])[0]===t&&!n.tc;})[0],q={path:p,i:i,t:t,node:nd.id,name:nd.name,rank:nd.rank,head:s.t,x:s.x,need:s.need||null,open:!!nd.open,levels:[],folds:[],gift:null};
      if(nd.en)delete nd.en;
      var T=D.techs[t],base={use:T.use||null,cost:T.c,wait:T.cd,fx:mkMove(t)?mkMove(t).fx:[],does:[]};
      s.levels.forEach(function(v,j){base=merge(base,v,T);q.levels.push({t:v.t,x:v.x,use:base.use,cost:base.cost,wait:base.wait,fx:base.fx,does:base.does});
        (v.with||[]).forEach(function(w){var wt=E.tech(w),wn=C.nodes.filter(function(n){return (n.technique_ids||[])[0]===wt;})[0],on=OPEN_NODES.filter(function(n){return (n.technique_ids||[])[0]===wt&&!n.tc;})[0];
          var id=(wn||on||{}).id;if(!id)return;if(wn){wn.pf=1;wn.requires=[nd.id];ren[wn.id]=nd.id;}else (on.pfo=on.pfo||[]).push(cl);FOLD[wt]={s:q,lv:j+1,id:id,cl:cl};q.folds.push({id:id,t:wt,lv:j+1});});});
      if(s.gift){var gi='st_'+String(s.gift).replace(/^st_/,'');C.nodes.forEach(function(n){if(n.id!==gi)return;n.pf=1;n.requires=[];q.gift=gi;ren[gi]=nd.id;});if(!q.gift)throw Error('path '+en.id+': no such gift: '+s.gift);}
      if(!nd.open)nd.requires=prev?[prev]:[];prev=nd.id;BY[t]=q;p.steps.push(q);});
    C.nodes.forEach(function(n){if((n.requires||[]).some(function(r){return ren[r];}))n.requires=n.requires.map(function(r){return ren[r]||r;}).filter(function(r,i,a){return a.indexOf(r)===i&&r!==n.id;});});
    JF_IDX={};L[en.id]=p;}
  function merge(b,v,T){ // what a level doesn't mention stays as it was
    var sc=v.scale||(b.fx.filter(function(e){return e.k==='d';})[0]||{}).s||(T.t==='taijutsu'?'taijutsu':T.t==='genjutsu'?'genjutsu':'ninjutsu'),fx=b.fx;
    function put(k,L){fx=fx.filter(function(e){return e.k!==k;}).concat(L);}
    function arr(x){return Array.isArray(x)?x:[x];}
    if(v.power!=null)put('d',v.power?arr(v.power).map(function(p){return {k:'d',p:p,s:sc};}):[]);if(v.shield!=null)put('s',v.shield?[{k:'s',v:v.shield,t:v.shieldTurns||3}]:[]);if(v.heal!=null)put('h',v.heal?[{k:'h',v:v.heal}]:[]);
    if(v.status)put('t',arr(v.status).map(function(s){return {k:'t',s:s.is,c:s.chance==null?.5:s.chance,t:s.turns||2};}));
    if(v.buff)put('b',arr(v.buff).map(function(s){return {k:'b',st:s.stat,v:s.pct||10,t:s.turns||3};}));if(v.weak)put('x',arr(v.weak).map(function(s){return {k:'x',st:s.stat,v:s.pct||15,t:s.turns||3};}));
    return {use:v.use||b.use,cost:v.cost!=null?v.cost:b.cost,wait:v.wait!=null?v.wait:b.wait,fx:fx,does:b.does.filter(function(x){return !(v.does||[]).some(function(y){return y.split(':')[0]===x.split(':')[0];});}).concat(v.does||[])};}

  /* ---- levels ---- */
  function pts(s){return (S.pa&&S.pa.p&&S.pa.p[s.t])||0;}
  function lvOf(p){return p>=NEED[2]?3:p>=NEED[1]?2:1;}
  function level(s){return !S?0:S.pa&&S.pa.own===s.t?4:lvOf(pts(s));}
  function known(s){return has(s)||tcKnown(s.t);}
  function grow(s,x){ // practice, fights and years
    var q=st(),a=level(s),b;if(a>=3)return;if(S.clan==='clanless')x*=1.5;q.p[s.t]=Math.min(NEED[2],Math.round((pts(s)+x)*10)/10);b=level(s);if(b>a)rise(s,b);}
  function rise(s,v){sync();var l=s.levels[v-1],n=node(s)||{name:s.name};if(!s.auto||s.rank!=='D')log('🌀 '+n.name+', level '+v+': '+l.t+'. '+l.x,'good');
    if(!s.auto&&E.manual()&&s.rank!=='D'&&!HEADLESS)queueModal({title:short(s)+': '+l.t,tag:'Level '+v+' of 3',html:'<p>'+esc(l.x)+'</p>'+chips(l),choices:[{text:'Go on'}]});}
  var busy=false;
  function sync(){ // what belongs to a step comes with it
    if(busy||!S||!S.learned)return;busy=true;try{list().forEach(function(p){p.steps.forEach(function(s){if(!has(s))return;var v=Math.min(3,level(s));
      if(s.gift&&!S.learned[s.gift]){var g=findNode(s.gift);if(g)grantNode(g);}
      s.folds.forEach(function(f){if(f.lv<=v&&!S.learned[f.id]){S.learned[f.id]=1;}});});});
      if(!E.manual()&&S.clan==='clanless'&&!st().own&&S.age>=30){var m=list().reduce(function(a,p){return a.concat(p.steps);},[]).filter(function(s){return has(s)&&canOwn(s);}).pop();if(m)S.pa.own=m.t;}
    }finally{busy=false;}}
  function canOwn(s){return S.clan==='clanless'&&(s.path.clan==='clanless'||s.iv)&&!st().own&&'BAS'.indexOf(s.rank)>=0&&has(s)&&pts(s)>=NEED[2];}

  /* ---- the choice ---- */
  function chosen(){var m=st().m.slice();list().forEach(function(p){if(m.length<2&&m.indexOf(p.id)<0&&p.steps.slice(2).some(has))m.push(p.id);});return m;}
  function done(p){return p.steps.filter(has).length;}
  function canChoose(p){var m=chosen();if(m.indexOf(p.id)>=0)return 'yours';if(!mine(p))return 'not yours';if(m.length>=2)return 'A life has room for two paths. Yours are '+m.map(function(i){return '“'+L[i].title+'”';}).join(' and ');
    if(m.length===1&&L[m[0]]&&done(L[m[0]])<SECOND)return 'A second path opens when you’ve taken four steps of “'+L[m[0]].title+'”';if(done(p)<2)return 'Take the first two steps first';return null;}
  function choose(id){var p=L[id];if(!p||canChoose(p))return false;st().m=chosen().concat(id);log('⛰️ You choose “'+p.title+'”.'+(p.rule?' '+p.rule.x:''),'good');return true;}
  /* why this step can't be taken yet; null when the rest is up to the people who teach it */
  function why(n){if(n&&(n.pf||n.pfo&&hidden(n))&&FOLD[(n.technique_ids||[])[0]])return partOf(n);var s=own(n);if(!s)return null;var q=s.i&&s.path.steps[s.i-1];
    if(q&&!has(q))return 'First: '+(node(q)||{}).name;
    if(s.i>=2){var m=chosen();if(m.indexOf(s.path.id)<0){var c=canChoose(s.path);if(c)return c;if(E.manual())return 'Choose “'+s.path.title+'” as your '+(m.length?'second ':'')+'path first';}}
    if(s.need&&!E.test(s.need))return 'You need: '+E.lacks(s.need).join(', ');return null;}
  function partOf(n){var f=FOLD[(n.technique_ids||[])[0]];return f?'Part of '+(node(f.s)||{}).name+', level '+f.lv:'Comes with a step of your path';}
  var _mn=mtNeed;mtNeed=function(n){return n&&S&&(!n.open||own(n))?1:_mn.apply(this,arguments);}; // the jutsu of a clan ask for the one before them, not for a mastery
  var _nb=nodeBlock;nodeBlock=function(n){
    if(!n||!S||S.learned[n.id])return _nb.apply(this,arguments);if(n.pf||n.pfo&&hidden(n))return partOf(n);
    var s=own(n),w;if(!s)return _nb.apply(this,arguments);w=why(n);if(w)return w;return s.open?mtBlock(n)||(RANK_IDX[S.rank]<techRankMin(n.rank)?rankLabel(techRankMin(n.rank))+' rank':null):_nb.apply(this,arguments);};
  var _tb=tqBlock;tqBlock=function(n){var w=n&&!S.learned[n.id]&&why(n);return w||_tb.apply(this,arguments);};
  var _bo=tcBlockOf;tcBlockOf=function(cid,t){var b=_bo.apply(this,arguments);if(b&&!/^bond/.test(b))return b;var n=tcTarget(t);return n&&why(n)||b;};
  function hidden(n){return !!n&&(n.pfo||[]).some(function(c){return playerClans(S).indexOf(c)>=0;});}
  var _nv=nodeVisible;nodeVisible=function(n){if(n&&(n.pf||n.pfo&&hidden(n)))return false;if(n&&n.open&&own(n))return true;return _nv.apply(this,arguments);};
  if(typeof libList==='function'){var _ll=libList;libList=function(){return _ll.apply(this,arguments).filter(function(n){return !hidden(n);});};}
  /* one list for everybody: the parts of a step are not learned one by one */
  var _cn=clanNodes;clanNodes=function(){return _cn.apply(this,arguments).filter(function(n){return !n.pf&&!(n.pfo&&S&&hidden(n));});};
  var _nt=nodeForTech;nodeForTech=function(t){var f=FOLD[t],n;if(f&&S&&playerClans(S).indexOf(f.cl)>=0&&(n=node(f.s)))return n;if(BY[t]&&mine(BY[t].path)&&(n=node(BY[t])))return n;return _nt.apply(this,arguments);};
  var _tk=tcKnows;tcKnows=function(cid){var seen={};return _tk.apply(this,arguments).map(function(t){var f=FOLD[t];return f&&S&&playerClans(S).indexOf(f.cl)>=0?f.s.t:t;}).filter(function(t){if(seen[t])return false;return seen[t]=1;});};
  var _gn=grantNode;grantNode=function(n){var f=n&&(n.pf||n.pfo&&hidden(n))&&FOLD[(n.technique_ids||[])[0]];
    if(f&&!busy){if(has(f.s)){grow(f.s,4);return;}n=node(f.s);}var r=_gn.call(this,n);if(own(n))sync();return r;};
  var _ln=learn;learn=function(){var r=_ln.apply(this,arguments);if(r)sync();return r;};
  function shut(id,i){var s=L[id]&&L[id].steps[i];return s&&mine(L[id])?why(node(s)):s?'this isn’t your clan’s path':null;}
  function techs(n){var s=own(n);return s?[s.t].concat(s.folds.map(function(f){return f.t;})):[(n.technique_ids||[])[0]];} // who knows any part of it can show it to you
  var _pr=practise;practise=function(id){var a=trainLeft(),n=findNode(id);_pr.apply(this,arguments);var s=n&&stepOf(n);if(s&&trainLeft()<a){grow(s,3);save();render();}};
  var _ag=ageUp;ageUp=function(){var a=S&&S.age,b=S&&S.born,r=_ag.apply(this,arguments);if(S&&S.alive&&S.age!==a){var c=chosen();Object.keys(S.learned).forEach(function(id){var n=findNode(id),s=n&&stepOf(n);if(s&&!(n.pf))grow(s,s.auto?.5:c.indexOf(s.path.id)>=0?2:1);});sync();}return r;};

  /* ==== in a fight ==== */
  /* what a level can do on top of damage, shields and states. x: for the player. hit: changes a blow, after: when it's done */
  var DOES={
    sure:{x:'can’t be dodged',hit:function(h){h.sure=1;}},
    through:{x:'goes through shields and guards',hit:function(h){h.through=1;}},
    bare:{x:'+35% against somebody who can’t move',hit:function(h){if(h.held)h.k*=1.35;}},
    burst:{x:'+35% against somebody who’s burning',hit:function(h){if(h.burns)h.k*=1.35;}},
    first:{x:'+30% as long as they haven’t touched you',hit:function(h){if(h.f.hp>=(h.f.start||h.f.maxhp))h.k*=1.3;}},
    end:{x:'+35% when they’re below half',hit:function(h){if(h.o.hp<h.o.maxhp/2)h.k*=1.35;}},
    fast:{x:'quick enough to stop seals',after:function(h){var c=h.c,o=h.o;if(!c.frIn&&h.dmg&&o.skip<=0&&!(o.ctlImm>0)&&R()<.12){o.skip=1;o.ctlImm=2;say(c,'⚡',o,'has to let go of the seals.','have to let go of the seals.');}}},
    turn:{x:'whoever it holds has to hit themselves',after:function(h){var o=h.o;if(h.held||!(o.skip>0))return;var r=dealDamage(h.c,h.f,o,basePow(o.lv)*1.6,'ninjutsu',true);say(h.c,'🕴️',o,'lifts a hand, and it isn’t their own idea. '+r.dmg+' damage.','lift a hand, and it isn’t your own idea. '+r.dmg+' damage.');}},
    mark:{x:'your next attack lands, 25% harder',after:function(h){h.f.paMark=2;say(h.c,'🎯',h.f,'knows where the next one goes.','know where the next one goes.');}},
    cleanse:{x:'frees you of what’s on you',after:function(h){var f=h.f,n=f.dots.length+(f.sts||[]).length+f.mods.filter(function(m){return m.v<0;}).length;f.dots=[];f.sts=[];f.mods=f.mods.filter(function(m){return m.v>=0;});if(n)say(h.c,'🍃',f,'shakes everything off.','shake everything off.');}},
    snuff:{x:'takes away what’s helping them',after:function(h){var o=h.o,n=0;o.shield=0;o.mods=o.mods.filter(function(m){if(m.v>0&&!m.fight){if(m.k==='dodgeTmp')o.dodge-=m.v;n++;return false;}return true;});if(n)say(h.c,'🌫️',o,'has nothing left to hold on to.','have nothing left to hold on to.');}},
    riposte:{a:3,x:'{n} rounds: whoever hits you gets one back',after:function(h,a){on(h.f,'riposte',a);}},
    read:{a:3,x:'{n} rounds: every fifth blow misses you',after:function(h,a){on(h.f,'read',a);if(h.f.isP)h.c.frSee=h.c.turn+a;}},
    endure:{x:'once a fight you stay on your feet',after:function(h){if(!h.f.paUsed){h.f.paEnd=1;}}},
    price:{a:5,x:'costs {n}% of your health',after:function(h,a){var f=h.f,d=Math.min(f.hp-1,Math.round(f.maxhp*a/100));if(d>0)f.hp-=d;}},
    steal:{a:6,x:'gives you {n}% health when it hits',after:function(h,a){if(h.dmg)h.f.hp=Math.min(h.f.maxhp,h.f.hp+Math.round(h.f.maxhp*a/100));}},
    calm:{a:15,x:'gives you {n}% chakra',after:function(h,a){h.f.ch=Math.min(h.f.maxch,h.f.ch+Math.round(h.f.maxch*a/100));}},
    reflect:{a:40,x:'two rounds: {n}% of every blow goes back',after:function(h,a){h.f.refl=Math.max(h.f.refl||0,a/100);h.f.reflT=2;}},
    echo:{a:60,x:'does what they did last, at {n}%',after:function(h,a){var c=h.c,m=c.last&&c.last[h.f.isP?'e':'p'],p=0;if(m)(m.fx||[]).forEach(function(e){if(e.k==='d')p+=e.p;});
      if(!m||!p||m.rank==='S'&&a<100){say(c,'👁️',h.f,'has nothing to copy yet.','have nothing to copy yet.');return;}var s=m.fx.filter(function(e){return e.k==='d';})[0].s,r=dealDamage(c,h.f,h.o,p*a/100,s);say(c,'👁️',h.f,'copies '+m.name+(r.dodged?'. It misses.':': '+r.dmg+' damage.'),'copy '+m.name+(r.dodged?'. It misses.':': '+r.dmg+' damage.'));}},
    own:{x:'once a fight it costs nothing and is ready again at once',hit:function(h){h.sure=1;},after:function(h){var f=h.f;if(f.paOwn)return;f.paOwn=1;f.cds[h.m.id]=0;f.ch=Math.min(f.maxch,f.ch+h.m.cost);say(h.c,'✨',f,'does it as if it were nothing.','do it as if it were nothing.');}}};
  /* what a path gives you from its third step on, in every round of every fight */
  var RULES={
    creep:{status:function(c,f,fx){fx.c*=1+.06*Math.min(5,c.turn);}},
    ahead:{blow:function(c,f){return c.turn%3===0?1.2:1;}},
    herbs:{turn:function(c,f){if(f.hp>0&&f.hp<f.maxhp/2)f.hp=Math.min(f.maxhp,f.hp+Math.round(f.maxhp*.025));}},
    seen:{hurt:function(c,f,o){return c.paAct&&c.paAct.n>1?.88:1;}},
    embers:{blow:function(c,f,o){return burning(o)?1.1:1;}},
    rebound:{blow:function(c,f){if(f.paReb){f.paReb=0;return 1.2;}return 1;}},
    sweat:{blow:function(c,f){return f.hp<f.maxhp/2?1.12:1;}},
    draw:{blow:function(c,f){if(f.paDraw)return 1;f.paDraw=1;return 1.5;}},
    clean:{turn:function(c,f){f.dots.forEach(function(d){d.t=Math.min(d.t,1);});}}};
  function burning(o){return o.dots.some(function(d){return d.id==='burn';});}
  function on(f,k,n){f.paOn=f.paOn||{};f.paOn[k]=n+1;}
  function say(c,i,f,they,you){c.log.push(i+' '+(f.isP?'You '+you:f.name.split(' (')[0]+' '+they));}
  function split(x){var q=x.split(':'),d=DOES[q[0]];return d?{d:d,a:q[1]!=null?+q[1]:d.a}:null;}
  function chip(x){var q=split(x);return q?q.d.x.replace('{n}',q.a):'';}
  function chips(l){return l.does.length?'<div class="pa-c">'+l.does.map(function(x){var t=chip(x);return '<span>'+esc(t.charAt(0).toUpperCase()+t.slice(1))+'</span>';}).join('')+'</div>':'';}
  var CAT={attack:'off',wall:'def',sense:'buf',boost:'buf',move:'buf',heal:'hea'};
  function own4(l){return {t:'Yours',x:'Nobody does it like you do.',use:l.use,cost:l.cost,wait:l.wait,fx:l.fx,does:l.does.concat('own')};}
  function move(m,s,v){ // the same jutsu at a level
    var l=v===4?own4(s.levels[2]):s.levels[v-1],q={};for(var k in m)q[k]=m[k];q.id='t:'+s.t;q.tid=s.t;q.name=s.name;q.rank=s.rank;q.el=techEl(D.techs[s.t]);q.fx=l.fx;q.cost=l.cost!=null?l.cost:q.cost;q.cd=l.wait!=null?l.wait:q.cd;q.pa={s:s,v:v,l:l};q.fr=undefined;
    if(s.auto){var z=AUTO.shape(m,v);q.id=m.id;q.name=m.name;q.el=m.el;q.fr=m.fr;q.fx=z.fx;q.cost=z.cost;q.cd=z.cd;}
    if(l.use){q.fr=l.use;q.cat=CAT[l.use]||(l.fx.some(function(e){return e.k==='d';})?'off':'deb');}q.sure=l.does.indexOf('sure')>=0;q.quick=l.does.indexOf('fast')>=0;return q;}
  function foeLevel(s,lv){var r='DCBAS'.indexOf(s.rank);return lv>=26+14*r?3:lv>=12+12*r?2:1;}
  function raise(f,lvl){ // the moves of a fighter: every step one button, at its level
    var out=[],at={};f.moves.forEach(function(m){var s=BY[m.tid],F=FOLD[m.tid];if(!s&&F&&(!f.isP||playerClans(S).indexOf(F.cl)>=0&&has(F.s)))s=F.s;if(!s)s=m.tid&&!m.wntl?auto(m.tid):null;if(!s){out.push(m);return;}
      var v=Math.max(lvl(s),!f.isP&&F?F.lv:0);if(at[s.t]!=null){if(out[at[s.t]].pa.v<v)out[at[s.t]]=move(m,s,v);return;}at[s.t]=out.length;out.push(move(m,s,v));});f.moves=out;}
  function setRule(f){var b=null;f.moves.forEach(function(m){var s=m.pa&&m.pa.s;if(!s||!s.path.rule||s.i<2)return;if(!b||s.i>b.i)b=s;});f.paRule=b?b.path.rule.is:null;return b;}
  var _pf=playerFighter;playerFighter=function(){sync();var f=_pf.apply(this,arguments);raise(f,level);f.paRules=chosen().filter(function(id){return L[id]&&L[id].rule&&done(L[id])>=3;}).map(function(id){return L[id].rule.is;});return f;};
  var _ef=enemyFighter;enemyFighter=function(en){var f=_ef.apply(this,arguments);var big=en&&(en.cid||en.boss||en.tier==='S');raise(f,function(s){return s.auto&&!big?1:foeLevel(s,f.lv);});setRule(f);f.paRules=f.paRule?[f.paRule]:[];return f;};
  var _ep=estPower;estPower=function(f,m){var v=_ep.apply(this,arguments);if(m&&m.pa&&m.fx.some(function(e){return e.k==='d';}))v*=1+.05*Math.min(4,m.pa.l.does.length);return v;};
  var NOW=null;
  function rules(f,k,fn){(f.paRules||[]).forEach(function(r){var q=RULES[r];if(q&&q[k])fn(q[k]);});}
  var _do=doAction;doAction=function(c,f,o,act){
    var t=typeof act==='string'&&act.indexOf('t:')===0,m=t?(f.moves||[]).filter(function(x){return x.id===act;})[0]:null,go=!(c.inStep&&!f.isP&&(c.itStop||c.itMiss));
    if(t&&go){var k=(f.isP?'p':'e')+act;c.paSeen=c.paSeen||{};c.paSeen[k]=(c.paSeen[k]||0)+1;c.paAct={n:c.paSeen[k]};}else c.paAct=null;
    if(!m||!m.pa||!go||hasSts(f,'seal')||!moveReady(f,m)){var r0=_do.apply(this,arguments);c.paAct=null;return r0;}
    var h={c:c,f:f,o:o,m:m,dmg:0,held:o.skip>0||hasSts(o,'ctl'),burns:burning(o),L:m.pa.l.does.map(split).filter(Boolean)},old=NOW,r;NOW=h;
    try{r=_do.apply(this,arguments);}finally{NOW=old;}
    h.L.forEach(function(q){if(q.d.after&&f.hp>0&&(o.hp>0||q.d===DOES.price))q.d.after(h,q.a);});c.paAct=null;
    if(f.isP&&!c.over){c.paN=c.paN||{};var n=c.paN[act]=(c.paN[act]||0)+1;if(n<=3)grow(m.pa.s,c.spar?.5:1);}
    return r;};
  var _dd=dealDamage;dealDamage=function(c,att,def,power,scale,noDodge){
    if(att===def||!att||!def||!def.mods)return _dd.apply(this,arguments);
    var h={f:att,o:def,k:1,sure:noDodge,through:0},A=att.paMark,q=NOW&&NOW.f===att&&NOW.o===def?NOW:null;
    if(q){h.held=q.held;h.burns=q.burns;q.L.forEach(function(x){if(x.d.hit)x.d.hit(h);});}
    if(A){h.k*=1.25;h.sure=1;att.paMark=0;}
    rules(att,'blow',function(fn){h.k*=fn(c,att,def);});rules(def,'hurt',function(fn){h.k*=fn(c,def,att);});
    if(def.paOn&&def.paOn.read&&!h.sure&&R()<.2){c.log.push('👁️ '+(def.isP?'You’re':def.name.split(' (')[0]+' is')+' already standing somewhere else.');return {dmg:0,dodged:true};}
    var sh=def.shield,gd=def.guard,sT=def.shT;if(h.through){def.shield=0;def.guard=0;}
    var r=_dd.call(this,c,att,def,power*h.k,scale,h.sure);if(h.through){def.shield=sh;def.guard=gd;def.shT=sT;}
    if(r.abs>0)def.paReb=1;if(q&&r.dmg)q.dmg+=r.dmg;
    if(def.hp<=0&&def.paEnd&&!def.paUsed){def.paUsed=1;def.paEnd=0;def.hp=Math.max(1,Math.round(def.maxhp*.08));say(c,'🔥',def,'should have gone down there. And doesn’t.','should have gone down there. You don’t.');}
    if(r.dmg&&def.hp>0&&def.paOn&&def.paOn.riposte&&!c.paBack){c.paBack=1;try{var b=dealDamage(c,def,att,basePow(def.lv)*.3,def.st.taijutsu>=def.st.ninjutsu?'taijutsu':'ninjutsu',true);say(c,'↩️',def,'gives one straight back: '+b.dmg+'.','give one straight back: '+b.dmg+'.');}finally{c.paBack=0;}}
    return r;};
  var _ds=dbvStatus;dbvStatus=function(c,att,def,fx){if(att!==def&&(att.paRules||[]).length){var y={};for(var k in fx)y[k]=fx[k];rules(att,'status',function(fn){fn(c,att,y);});return _ds.call(this,c,att,def,y);}return _ds.apply(this,arguments);};
  var _et=endTurn;endTurn=function(c,f,o){rules(f,'turn',function(fn){fn(c,f,o);});var r=_et.apply(this,arguments);if(f.paMark>0&&c.turn){f.paMark--;}if(f.paOn)Object.keys(f.paOn).forEach(function(k){if(--f.paOn[k]<=0)delete f.paOn[k];});return r;};
  var _ec=effChips;effChips=function(f){var h=_ec.apply(this,arguments),x='';if(f.paOn){if(f.paOn.riposte)x+='<span class="chip ok">↩️ hits back · '+f.paOn.riposte+'t</span>';if(f.paOn.read)x+='<span class="chip ok">👁️ reads you · '.replace('reads you',f.isP?'reads them':'reads you')+f.paOn.read+'t</span>';}if(f.paMark)x+='<span class="chip ok">🎯 next one lands</span>';if(f.paEnd)x+='<span class="chip ok">🔥 stays up once</span>';
    return x?h?h.replace(/<\/div>$/,x+'</div>'):'<div class="cb-fx">'+x+'</div>':h;};
  var _nc=newCombat;newCombat=function(){var c=_nc.apply(this,arguments);[c.p,c.e].forEach(function(f){(f.paRules||[]).slice(0,1).forEach(function(r){var P=Object.keys(L).map(function(k){return L[k];}).filter(function(p){return p.rule&&p.rule.is===r;})[0];if(P&&P.rule.say)c.log.push('⛰️ '+(f.isP?P.rule.x:f.name.split(' (')[0]+': '+P.rule.say));});});
    /* word gets round: a strong enemy has heard of somebody who walks a path */
    var w=c.p.paRules&&c.p.paRules.length&&chosen()[0];if(c.hard&&w&&!c.over){c.e.maxhp=Math.round(c.e.maxhp*(c.hard>1?1.14:1.1));c.e.hp=c.e.maxhp;c.e.start=c.e.hp;c.paHeard=1;c.log.push('👂 '+c.e.name.split(' (')[0]+' has heard about “'+L[w].title+'”, and has come prepared.');}
    return c;};
  try{combatAPI.doAction=doAction;combatAPI.newCombat=newCombat;combatAPI.playerFighter=playerFighter;combatAPI.enemyFighter=enemyFighter;}catch(e){}
  function row(m){return m.pa?'Level '+m.pa.v+': '+m.pa.l.t+(m.pa.l.does.length?' · '+m.pa.l.does.map(chip).join(' · '):''):'';}

  /* ==== the tree ==== */
  var PRE='pa_';
  function view(n){var s=own(n);if(!s)return n;var v=Object.create(n);v.branch=PRE+s.path.id;v.requires=s.i?[s.path.steps[s.i-1].node]:[];return v;}
  var _tn=trNodes;trNodes=function(){return _tn.apply(this,arguments).map(view);};
  var _tl=trLabel;trLabel=function(b){return b.indexOf(PRE)===0&&L[b.slice(3)]?L[b.slice(3)].title:_tl.apply(this,arguments);};
  function pips(n){var s=stepOf(n);if(!s||!S.learned[n.id])return '';var v=level(s);return '<s class="tn-p">'+[1,2,3].map(function(i){return '<i'+(i<=v?' class="on"':'')+'></i>';}).join('')+'</s>';}
  function mark(b){var p=L[b.slice(3)],m=p?chosen():[];return !p?'':m.indexOf(p.id)>=0?' mine':m.length>=2?' shut':'';}
  function nums(s,v){var m=move(mkMove(s.t),s,v),k=FR.KINDS[FR.use(m)]||{};return catDesc(m)+' · '+m.cost+' chakra'+(m.cd?' · '+m.cd+(m.cd>1?' rounds of rest':' round of rest'):'');}
  function html(n){ // the levels, in the sheet of a step
    var s=stepOf(n);if(!s)return '';var k=!!S.learned[n.id],v=k?level(s):0,p=pts(s);if(s.auto)return trDesc(n)+autoHTML(s,k,v,p);
    return '<div class="sh-sub">'+(own(n)?'Step '+(s.i+1)+' of 5 · '+esc(s.path.title):'Levels')+'</div>'+(own(n)?'<p class="pa-x">'+esc(s.x)+'</p>':'')+'<div class="pa-l">'+s.levels.map(function(l,i){var on=i<v,cur=i===v&&k;
      return '<div class="'+(on?'on':'')+(i+1===Math.min(v,3)?' at':'')+'"><b><i>'+(i+1)+'</i>'+esc(l.t)+'</b><span>'+esc(l.x)+'</span>'+chips(l)+'<small>'+nums(s,i+1)+'</small>'+(cur?'<div class="tbar"><i style="width:'+Math.round((p-NEED[i-1])/(NEED[i]-NEED[i-1])*100)+'%"></i></div><small>Use it in fights and practise it: '+Math.floor(p)+' of '+NEED[i]+'</small>':'')+'</div>';}).join('')+
      (v===4?'<div class="on at"><b><i>✦</i>Yours</b><span>Nobody does it like you do.</span>'+chips({does:['own']})+'</div>':canOwn(s)?'<button type="button" class="stbtn pri" data-a="paown" data-g="'+esc(n.id)+'">Make it yours</button><small>Without a clan you can master one single jutsu completely. Once '+chip('own')+'.</small>':'')+'</div>';}
  function autoHTML(s,k,v,p){ // a jutsu without a path: short, and folded away until you know it
    var h='<div class="pa-l">'+s.levels.map(function(l,i){return '<div class="'+(i<v?'on':'')+(i+1===v?' at':'')+'"><b><i>'+(i+1)+'</i>'+esc(l.t)+'</b>'+(l.x?'<span>'+esc(l.x)+'</span>':'')+chips(l)+'<small>'+nums(s,i+1)+'</small>'+
      (k&&i===v?'<div class="tbar"><i style="width:'+Math.round((p-NEED[i-1])/(NEED[i]-NEED[i-1])*100)+'%"></i></div><small>Use it in fights and practise it: '+Math.floor(p)+' of '+NEED[i]+'</small>':'')+'</div>';}).join('')+'</div>';
    return k?'<div class="sh-sub">Level '+v+' of 3</div>'+h:'<details class="pa-d"><summary>Three levels: what it can become</summary>'+h+'</details>';}
  function choice(p){var c=canChoose(p),m=chosen(),got=c==='yours';return got?'<small>'+(m.indexOf(p.id)?'Your second path':'Your path')+' · '+done(p)+' of 5 steps</small>':c?'<small>'+esc(c)+'.</small>':'<button type="button" class="stbtn pri" data-a="pago" data-g="'+esc(p.id)+'">Choose this path</button>';}
  function bar(){ // one line above the tree: where you are, and whether there's something to choose
    var p=TR.branch&&TR.branch.indexOf(PRE)===0&&L[TR.branch.slice(3)],b=function(a,g,t,k){return '<button type="button" class="stbtn sm'+(k||'')+'" data-a="'+a+'" data-g="'+esc(g)+'">'+esc(t)+'</button>';};
    if(p)return '<div class="pa-bar">'+b('pall','','‹ All')+'<b>'+esc(p.icon+' '+p.title)+' <i>'+done(p)+'/5</i></b>'+b('paopen',p.id,canChoose(p)?'About':'Choose',canChoose(p)?'':' pri')+'</div>';
    if(TR.branch!=='all'||!list().length)return '';var m=chosen(),free=list().some(function(q){return !canChoose(q);});return free?'<div class="pa-bar">'+b('paopen','',m.length?'⛰️ You can walk a second path':'⛰️ Time to choose your path',' pri')+'</div>':'';}
  function sheet(id){ // the paths, side by side in words
    var P=id&&L[id]?[L[id]]:list();return '<div id="st-sheet" class="st-sheet"><button class="st-x" data-x="1" aria-label="Close">✕</button><div class="sh-h"><div><b>'+(P.length>1?'Which way?':'The path')+'</b><div class="muted">You walk one path to the end. A second one opens after four steps, a third one never does.</div></div></div>'+
      P.map(function(p){return '<div class="pa-card'+mark(PRE+p.id)+'"><b>'+esc(p.icon+' '+p.title)+'</b><p>'+esc(p.text)+'</p>'+(p.rule?'<p class="pa-r"><b>From the third step:</b> '+esc(p.rule.x)+'</p>':'')+choice(p)+(P.length>1?'<button type="button" class="stbtn sm" data-a="pasee" data-g="'+esc(p.id)+'">Look at the steps</button>':'')+'</div>';}).join('')+'</div>';}
  var _ts=trSheet;trSheet=function(){var q=TR.sel;return typeof q==='string'&&q.indexOf('path:')===0?sheet(q.slice(5)):_ts.apply(this,arguments);};
  var _bs=trBranches;trBranches=function(){var r=_bs.apply(this,arguments),k=list().map(function(p){return PRE+p.id;}).filter(function(b){return r.indexOf(b)>=0;});return k.concat(r.filter(function(b){return k.indexOf(b)<0;}));};
  var _ta=treeAction;treeAction=function(a,g){
    if(a==='pall'||a==='pasee'){TR.branch=a==='pall'?'all':PRE+g;TR.sel=null;TR.fresh=true;render();return;}
    if(a==='paopen'){TR.sel='path:'+(g||'');render();return;}
    if(a==='pago'){if(choose(g)){TR.sel=null;TR.branch=PRE+g;TR.fresh=true;toast('Your path: '+L[g].title);save();render();}return;}
    if(a==='paown'){var n=findNode(g),s=n&&stepOf(n);if(s&&canOwn(s)){st().own=s.t;log('✦ '+n.name+' is yours now. Nobody does it like you do.','good');save();render();}return;}
    return _ta.apply(this,arguments);};
  return {auto:function(a){AUTO=a;},merge:merge,add:add,list:list,all:L,step:stepOf,own:own,has:has,level:level,points:pts,grow:grow,sync:sync,chosen:chosen,canChoose:canChoose,choose:choose,why:why,shut:shut,techs:techs,foeLevel:foeLevel,row:row,html:html,bar:bar,pips:pips,mark:mark,PRE:PRE,short:short,NEED:NEED,DOES:DOES,RULES:RULES,chip:chip,FOLD:FOLD,BY:BY,
    does:function(k,d){DOES[k]=d;},rule:function(k,d){RULES[k]=d;}};
})();
