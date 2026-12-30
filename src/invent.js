/* ---------- Your own jutsu (invent.js) ----------
   Nobody buys an invention. You choose what it's made of, what it looks like, what it's for and how far it should go; then it takes years.
   Every year you may work on it once, and that is a small scene (engine kind `invention`, stages idea, trial, flaw, proof): it moves on (work:2), or it goes wrong (slip:1).
   In the end it gets a name, becomes a jutsu like any other (levels like the steps of a path, a place in the tree, a use in a fight), and can be taught (stage teach).
   A family's jutsu can change: `vary` starts a version of one that you can do (one thing about it is different, it takes less time, it doesn't use one of the three places). q.of is what it came from, q.to who learned it from whom.
   S.iv = {now: the thing you're working on, made: everything your family has invented, ty: last year you taught it}. Heirs inherit both. */
var INVENT=(function(){
  var E=ENGINE,EP=EPISODE,RK='DCBAS',PRE='st_iv_',TPRE='tq_iv_',BR='iv_own';
  var NEEDW=[4,6,8,10,13],AGE=[8,10,13,16,20],LV=[1,5,10,20,40],TEACH=[8,8,12,15,18],HARD=[-20,-10,0,12,26],MAX=3;
  var NATURE={
    fire:{n:'fire',i:'🔥',hot:{is:'burning',t:'It goes on burning',x:'What it touches keeps smoking for a while.'}},
    water:{n:'water',i:'💧',hot:{is:'slowed',t:'Wet to the bone',x:'Whoever it hits is twice as heavy afterwards.'}},
    wind:{n:'wind',i:'🍃',hot:{is:'bleeding',t:'Too fine to feel',x:'They only notice the cut when they look down.'}},
    earth:{n:'earth',i:'🪨',hot:{is:'staggered',t:'The ground joins in',x:'It shakes under them, and only under them.'}},
    lightning:{n:'lightning',i:'⚡',hot:{is:'paralysed',t:'It stays in the fingers',x:'For a moment their hands don’t belong to them.'}},
    chakra:{n:'chakra',i:'🔵',hot:{is:'chakra_blocked',t:'Down to the last thread',x:'It gets into their chakra and ties a knot in it.'}},
    body:{n:'your own body',i:'👊',tai:1,hot:{is:'staggered',t:'No wind-up',x:'There’s nothing to see before it. Afterwards there is.'}},
    mind:{n:'illusion',i:'🌀',gen:1,hot:{is:'confused',t:'They finish it themselves',x:'You only begin the picture. Their own head does the rest.'}}};
  /* what a shape does from the second level on: with a blow, and with a jutsu that doesn't hit anybody */
  var SHAPE={
    blade:{n:'a blade',i:'🗡️',k:.95,does:'through',calm:'mark',t:'It finds the gap',x:'A shield is only a wall with an edge, and you know where the edge is.'},
    ball:{n:'a ball',i:'⚪',k:.85,does:'sure',calm:'cleanse',t:'Round from every side',x:'You’ve stopped aiming. It rolls where they’re going to be.'},
    wave:{n:'a wave',i:'🌊',k:1.08,cost:1.12,does:'snuff',calm:'cleanse',t:'All the way across',x:'It takes everything with it that wasn’t nailed down.'},
    thread:{n:'a thread',i:'🧵',k:.9,does:'mark',calm:'read:2',t:'Tied on',x:'A thin end stays on them. The next blow only has to follow it.'},
    animal:{n:'an animal',i:'🐾',k:.95,does:'end',calm:'endure',t:'It smells it',x:'When somebody gets weak, it notices before you do.'},
    rain:{n:'a rain',i:'🌧️',k:.95,hits:3,does:'bare',calm:'calm:10',t:'Every drop counts',x:'Whoever’s standing still gets all of it.'},
    flash:{n:'a flash',i:'✨',k:.85,cost:.8,does:'fast',calm:'calm:10',t:'Before the blink',x:'It’s over before they’ve finished their seals.'}};
  var AIM={
    hit:{n:'to hit with',s:'Hit',i:'⚔️',g:'off',use:'attack',t:'Just as on the last day',x:'It works the way it worked on the day of the last test. It hurts, and it’s yours.'},
    hold:{n:'to hold somebody with',s:'Hold',i:'⛓️',g:'deb',use:'bind',t:'Stay there',x:'It holds. Not for long, but long enough to walk round them once.'},
    guard:{n:'to stand behind',s:'Guard',i:'🧱',g:'def',use:'wall',t:'Something in between',x:'Between you and the others there’s something now. You made it.'},
    mend:{n:'to heal with',s:'Heal',i:'💚',g:'hea',use:'heal',t:'It closes',x:'It stops the bleeding, and it tickles. Nobody knows why it tickles.'},
    spur:{n:'to make you faster',s:'Get faster',i:'💪',g:'buf',use:'boost',t:'A step ahead',x:'For a few breaths your feet know it before you do.'}};
  /* as strong as a jutsu of the same rank that somebody taught you (measured against the paths) */
  var HIT={D:[15,28,40],C:[74,98,124],B:[235,310,355],A:[540,620,700],S:[1080,1200,1300]},WALL={D:[28,36,45],C:[75,95,115],B:[230,260,290],A:[470,540,610],S:[900,980,1040]},
    MEND={D:[5,6,7],C:[13,14,15],B:[21,23,24],A:[26,28,30],S:[38,40,42]},SPUR={D:[14,16,18],C:[18,20,22],B:[26,29,32],A:[36,40,44],S:[48,54,60]},HOLD={D:.5,C:.6,B:.65,A:.7,S:.75},COST={D:6,C:24,B:60,A:130,S:260},WAIT={D:0,C:1,B:2,A:3,S:5};

  function iv(s){s=s||S;if(!s.iv||typeof s.iv!=='object'||!Array.isArray(s.iv.made))s.iv={now:null,made:[]};return s.iv;}
  function now(){return S&&S.iv&&S.iv.now||null;}
  function made(){return S&&S.iv&&S.iv.made||[];}
  function mine(){return made().filter(function(q){return q.me===(S.gen||1);});}
  function idea(p){ // “a blade of wind”
    var N=NATURE[p.na],F=SHAPE[p.sh];return N.gen?'an illusion like '+F.n:N.tai?'a move like '+F.n:F.n+' of '+N.n;}
  function whole(p){return idea(p)+' '+AIM[p.aim].n;}
  function cap(s){return s.charAt(0).toUpperCase()+s.slice(1);}
  function track(na){return NATURE[na].tai?'tai':NATURE[na].gen?'gen':na==='chakra'?'clan':na;}
  function natures(){return natList(S).filter(function(k){return NATURE[k];}).concat(['chakra','body','mind']);}

  /* ---- the jutsu itself ---- */
  function levels(p){
    var N=NATURE[p.na],F=SHAPE[p.sh],A=AIM[p.aim],r=p.r,sc=N.tai?'taijutsu':N.gen?'genjutsu':'ninjutsu',hot=N.hot,hits=p.aim==='hit'||p.aim==='hold',tag=hits?F.does:F.calm;
    function lv(j){
      var v={t:j===0?A.t:j===1?F.t:hot.t,x:j===0?A.x:j===1?F.x:hits||p.aim==='guard'?hot.x:p.aim==='mend'?'You don’t even look any more. Your hands do it while you talk.':'It’s quiet now. You only notice it because everybody else has got slow.',use:N.gen&&(p.aim==='hold'||p.aim==='hit')?'illusion':A.use,scale:sc,cost:Math.round(COST[r]*(F.cost||1)),wait:WAIT[r]};
      if(p.aim==='hit'||p.aim==='hold'){var d=HIT[r][j]*F.k*(p.aim==='hold'?.72:1);v.power=F.hits?[1,2,3].map(function(){return Math.round(d/3);}):Math.round(d);}
      if(p.aim==='hold')v.status=[{is:N.gen?'trance':'bound',chance:HOLD[r]+(j===2?.05:0),turns:r==='D'?2:3}];
      if(p.aim==='hit'&&j===2)v.status=[{is:hot.is,chance:.4,turns:2}];
      if(p.aim==='guard'){v.shield=WALL[r][j];if(j===2)v.weak=[{stat:'strength',pct:12,turns:2}];}
      if(p.aim==='mend')v.heal=MEND[r][j];
      if(p.aim==='spur')v.buff=[{stat:'speed',pct:SPUR[r][j],turns:4}].concat(j?[{stat:N.tai?'strength':N.gen?'perception':'ninjutsu',pct:Math.round(SPUR[r][j]*.7),turns:4}]:[]);
      if(j)v.does=[tag];return v;}
    var b={fx:[],does:[]},T={t:sc};return [0,1,2].map(function(j){var v=lv(j);b=PATHS.merge(b,v,T);return {t:v.t,x:v.x,use:b.use,cost:b.cost,wait:b.wait,fx:b.fx,does:b.does};});}
  function tech(q){
    var N=NATURE[q.na],L=levels(q);
    return {n:q.name,r:q.r,t:N.tai?'taijutsu':N.gen?'genjutsu':'ninjutsu',na:N.tai||N.gen||q.na==='chakra'?null:q.na,c:L[0].cost,cd:L[0].wait,e:L[0].fx,p:L[0].fx.reduce(function(a,e){return a+(e.k==='d'?e.p:0);},0),
      d:cap(whole(q))+'. '+(q.of&&item(q.of)?(q.me===(S.gen||1)?'You made it':q.by+' made it')+' out of '+item(q.of).by+'’s '+item(q.of).name:q.ap?(q.me===(S.gen||1)?'You made it':q.by+' made it')+' out of what '+q.ap+' taught':q.me===(S.gen||1)?'You invented it':q.by+' invented it')+' in year '+q.y+', after '+years(q.n)+(q.f?' and '+(q.f>1?q.f+' accidents':'one accident'):'')+'.',cl:'your own',g:AIM[q.aim].g,use:L[0].use};}
  function years(n){return n>1?n+' years':'a year';}
  /* they belong to one family: known as long as this life is open, and never part of anybody else's list */
  var ON=null,IDS=[],NODES={},LIST=[];
  function reg(){
    var m=made(),k=S?m:null;if(ON===k&&LIST.length===m.length&&LIST.gen===(S&&S.gen))return;
    IDS.forEach(function(t){delete D.techs[t];delete PATHS.BY[t];});IDS=[];NODES={};LIST=[];ON=k;LIST.gen=S&&S.gen;
    m.forEach(function(q){
      var t=TPRE+q.id,id=PRE+q.id;Object.defineProperty(D.techs,t,{value:tech(q),enumerable:false,configurable:true,writable:true});IDS.push(t);
      Object.defineProperty(PATHS.BY,t,{value:{path:{id:'iv',clan:'',title:'Your own jutsu',rule:null,steps:[]},iv:1,i:0,t:t,node:id,name:q.name,rank:q.r,x:'',levels:levels(q),folds:[]},enumerable:false,configurable:true,writable:true});
      LIST.push(NODES[id]={id:id,type:'technique',name:q.name,rank:q.r,branch:BR,technique_ids:[t],requires:[],requirements:{min_level:1,min_stats:{},kekkei_genkai:[]},sp_cost:1,iv:q});});}
  OPEN_BR[BR]='Your own jutsu';
  function has(q){return !!(S.learned&&S.learned[PRE+q.id]);}
  function item(id){return made().filter(function(q){return PRE+q.id===id||q.id===id;})[0]||null;}
  var _fn=findNode;findNode=function(id){if(typeof id==='string'&&id.indexOf(PRE)===0){reg();return NODES[id]||null;}return _fn.apply(this,arguments);};
  var _nt=nodeForTech;nodeForTech=function(t){return typeof t==='string'&&t.indexOf(TPRE)===0?findNode(PRE+t.slice(TPRE.length)):_nt.apply(this,arguments);};
  var _cn=clanNodes;clanNodes=function(cid){var r=_cn.apply(this,arguments);if(S&&cid===S.clan&&made().length){reg();r=r.concat(LIST);}return r;};
  var _tn=trNodes;trNodes=function(){var r=_tn.apply(this,arguments);if(S&&made().length){reg();LIST.forEach(function(n){if(!r.some(function(x){return x.id===n.id;}))r.push(n);});}return r;};
  var _tb=trBranches;trBranches=function(){var r=_tb.apply(this,arguments),i=r.indexOf(BR);if(i>0){r.splice(i,1);var j=0;while(j<r.length&&r[j].indexOf(PATHS.PRE)===0)j++;r.splice(j,0,BR);}return r;};
  var _tl=trLabel;trLabel=function(b){return b===BR&&made().some(function(q){return q.me!==(S.gen||1);})?'Your family’s own jutsu':_tl.apply(this,arguments);};

  var _ph=PATHS.html;PATHS.html=function(n){var h=_ph.apply(this,arguments);return h&&n.iv?'<p class="pa-x">'+esc(D.techs[TPRE+n.iv.id].d)+'</p>'+h:h;}; // the sheet says who invented it, and how long it took

  /* ---- what you may try ---- */
  function lock(r,na){
    var i=RK.indexOf(r),k=na&&track(na);if(S.age<AGE[i])return 'From age '+AGE[i];if(S.level<LV[i])return 'From level '+LV[i]+' (you’re at '+S.level+')';
    if(k&&mtGet(k).lv<MT_NEED[r])return cap(mtName(k).replace(/^\S+ /,''))+' mastery '+MT_NEED[r]+' first (now '+mtGet(k).lv+')';
    if(r==='S'&&mine().some(function(q){return q.r==='S';}))return 'One like that is enough for a life';return '';}
  function free(){return mine().filter(function(q){return !q.ap&&!q.of;});} // what you made out of a master’s art or a jutsu of your family doesn’t take one of the three places
  function full(){return free().length>=MAX?'Three inventions are a lot for one life. Now teach them.':'';}
  function begin(p){
    if(!S||!S.alive||now()||full()||!NATURE[p.na]||!SHAPE[p.sh]||!AIM[p.aim]||RK.indexOf(p.r)<0||natures().indexOf(p.na)<0||lock(p.r,p.na))return false;
    iv().now={na:p.na,sh:p.sh,aim:p.aim,r:p.r,w:0,t:0,f:0,y0:curYear(),y:null};return true;}
  function taken(p){return made().filter(function(q){return q.na===p.na&&q.sh===p.sh&&q.aim===p.aim;})[0]||null;} // the same thing twice isn't a version
  function versions(q){ // what you could change about it: one thing at a time
    var L=[];function add(k,v){var p={na:q.na,sh:q.sh,aim:q.aim,r:q.r};p[k]=v;if(q[k]!==v&&!taken(p)&&!lock(p.r,p.na))L.push([k,v,k==='na'?NATURE[v].i+' '+cap(NATURE[v].n):k==='sh'?SHAPE[v].i+' '+cap(SHAPE[v].n.replace(/^an? /,'')):AIM[v].i+' '+AIM[v].s]);}
    natures().forEach(function(v){add('na',v);});Object.keys(SHAPE).forEach(function(v){add('sh',v);});Object.keys(AIM).forEach(function(v){add('aim',v);});return L;}
  function mayVary(q){return !!q&&has(q)&&q.me!==(S.gen||1)&&!now()&&!mine().some(function(x){return x.of===q.id;});}
  function vary(id,k,v){
    var q=item(id);if(!S||!S.alive||!mayVary(q)||!versions(q).some(function(x){return x[0]===k&&x[1]===v;}))return false;
    var p={na:q.na,sh:q.sh,aim:q.aim,r:q.r,w:0,t:0,f:0,y0:curYear(),y:null,of:q.id};p[k]=v;iv().now=p;return true;}
  function past(q){var L=[q],g=0;while(q.of&&(q=item(q.of))&&g++<12)L.unshift(q);return L;}
  function trace(q){ // who had it from whom
    var L=past(q),T=(q.to||[]).filter(function(t){return t.from||t.me;});return (L.length>1?L.map(function(x){return x.name+' ('+x.by.split(' ')[0]+', year '+x.y+')';}).join(' → '):'')+(T.length?(L.length>1?'. ':'')+T.map(function(t){return (t.from?t.from.split(' ')[0]+' taught ':'')+t.n.split(' ')[0]+(t.from?'':' learned it from the notes')+' (year '+t.y+')';}).join(', '):'');}
  function sync(){made().forEach(function(q){if(q.me===(S.gen||1)||!has(q)||(q.to||[]).some(function(t){return t.n===S.name;}))return;(q.to=q.to||[]).push({ref:'me',me:1,cid:null,n:S.name,y:curYear()});});}
  /* a child of yours who works on what the family has (lineage.js) */
  function childMakes(k,key){
    var y=curYear(),B=made().filter(function(q){return !made().some(function(x){return x.of===q.id&&x.me==='k:'+key;});}).reverse(),r=HR_RORD||{},max=r[HR_RANK_MAX[k.rank]||'B']||2,out=null;
    B.some(function(q){if((r[q.r]||9)>max+1)return false;var K=[['sh',Object.keys(SHAPE)],['aim',Object.keys(AIM)],['na',['chakra','body',k.nature||'chakra']]],i=Math.floor(E.roll('lnv'+key+y)*3);
      [0,1,2].some(function(j){var c=K[(i+j)%3],o=Math.floor(E.roll('lnw'+key+y+j)*c[1].length);return c[1].some(function(_,n){var v=c[1][(o+n)%c[1].length],p={na:q.na,sh:q.sh,aim:q.aim,r:q.r,y0:y-3};p[c[0]]=v;if(!NATURE[p.na]||taken(p))return false;out={p:p,q:q};return true;});});return !!out;});
    if(!out)return null;var p=out.p,s=ideas(p)[0];if(!s)return null;
    var q={id:String(S.lineage||'L').replace(/\W/g,'')+'_'+(S.gen||1)+'_'+made().length,name:s,na:p.na,sh:p.sh,aim:p.aim,r:p.r,y:y,n:3,f:1,by:k.name,me:'k:'+key,to:[],of:out.q.id};
    var v=iv();v.made=v.made.concat(q);reg();if(k.jutsu)k.jutsu.push(PRE+q.id);return q;}
  function gift(q){if(!q||has(q))return false;reg();S.learned[PRE+q.id]=1;(q.to=q.to||[]).push({ref:'me',me:1,cid:null,n:S.name,y:curYear(),from:q.by});return true;}
  function need(p){var n=NEEDW[RK.indexOf(p.r)];return p.of?Math.ceil(n*.6):n;}
  function stage(p){return !p.t?'idea':p.w>=need(p)?'proof':p.bad||p.t>1&&!p.fl&&p.w>=need(p)/2?'flaw':'trial';}
  function wait(p){return p.y===curYear()?'You’ve worked on it this year. It has to rest, and so do you':lock(p.r,p.na)||(S.actions<=0?'No time left this year':'');}
  function drop(){var p=now();if(!p)return false;log('📓 You put '+idea(p)+' away. The notes stay in the drawer.','info');S.iv.now=null;return true;}

  /* ---- a year of work ---- */
  function cur(){return S&&S.en&&S.en.iv||null;}
  E.kind('invention',{title:'Inventing',icon:'💡',order:59.5,fields:{title:'str!',icon:'str',scenes:'scenes!'},scene:{stage:'enum:idea|trial|flaw|proof|teach!'},
    check:function(en,bad){(Array.isArray(en.data.scenes)?en.data.scenes:[]).forEach(function(s){if(s&&typeof s.b==='string'&&!/\b(work|slip):\d/.test(s.b))bad('scenes','nothing comes of it: a choice needs work: or slip:');});},
    scenes:function(en){return en.data.scenes;},skip:function(){return true;},block:function(){return 'comes when you work on a jutsu of your own';},label:function(m){return m.d.stage==='teach'?'Your own jutsu':'Your own jutsu · '+({idea:'the idea',trial:'a try',flaw:'something’s missing',proof:'the last test'})[m.d.stage];},
    played:function(m,e,y,half){var c=e.iv;if(!c)return;back(e,c);if(!c.did)step(half?0:1);after(c);}});
  function back(e,c){e.last=c.b.last;e.kind=c.b.kind;e.mood=c.b.mood;e.iv=null;if(c.b.cur)e.cur=c.b.cur;if(c.b.off)e.off=c.b.off;}
  function step(n){ // n>0: it moves on, n<0: it goes wrong
    var p=now();if(!p)return;p.bad=0;if(p.st==='flaw')p.fl=1;
    if(n<0){p.f++;p.bad=1;p.fl=0;p.w=Math.max(1,Math.min(p.w,need(p))+n);}
    else if(p.st==='proof'){if(n)p.ok=1;}else p.w=Math.min(need(p),p.w+n);}
  function after(c){if(c.st==='teach')return;var p=now();if(p&&p.ok&&E.manual()&&!HEADLESS)naming();}
  E.effect('work',{args:'int',fn:function(a){var c=cur();if(!c||c.did)return '';c.did=1;if(c.st==='teach'){hand(c.it,c.ref);return '';}step(+a);var p=now();return !p?'':p.ok?'💡 It works':'💡 '+(p.w>=need(p)?'Ready for the last test':'A step further');}});
  E.effect('slip',{args:'int',fn:function(a){var c=cur();if(!c||c.did)return '';c.did=1;if(c.st==='teach')return '';step(-a);return '💥 Back a step';}});
  E.condition('idea',{args:'word',say:function(a){return 'working on a jutsu with “'+a[0]+'”';},fn:function(a){var p=about(),k=a[0];return !!p&&(p.na===k||p.sh===k||p.aim===k||p.r===k||k==='left'&&!!p.from||k==='hurt'&&!!p.bad);}});
  E.condition('tries',{args:'int',say:function(a){return 'at least '+a[0]+' years of work on it';},fn:function(a){var p=now();return !!p&&p.t>=+a[0];}});
  function about(){var c=cur();return c&&c.it?item(c.it):now();}
  E.word('idea',{fn:function(){var p=about();return p?idea(p):'the thing';}});
  E.word('aim',{fn:function(){var p=about();return p?AIM[p.aim].n:'to try out';}});
  E.word('nth',{fn:function(){var p=now();return ['first','first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth'][p?p.t:1]||'umpteenth';}});
  E.word('whose',{fn:function(){var p=now();var l=S&&S.en&&S.en.ls,n=l&&findNode(l.n);return n&&n.iv?n.iv.by:p&&p.from||'somebody';}});
  E.role('pupil',function(){var c=cur();return c&&c.ref?[c.ref]:EP.cands('kid').concat(EP.cands('mate'),EP.cands('friend'),EP.cands('sib')).slice(0,1);});
  var AGAIN=12;
  function choice(st,c){ // what you haven't seen yet, and first what was written for exactly this
    var e=E.state(),old=e.iv,y=curYear(),L=[];e.iv=c;
    try{E.moments().forEach(function(m){
      var s=m.d,at,w;if(m.kind!=='invention'||s.stage!==st||s.a&&(S.age<s.a[0]||S.age>s.a[1])||s.yr&&(y<s.yr[0]||y>s.yr[1]))return;at=e.d[m.k];if(at!=null&&y-at<AGAIN)return;
      w=E.cast(s);if(!w||s.when&&!E.test(s.when,E.plain(m.en.id,w)))return;L.push([(at==null?0:1000+at)-(s.when?12:0)-(s.w?8:0)-(s.pr||0)+E.roll('iv'+y+m.k)*40,m.k]);});}
    finally{e.iv=old||null;}
    return L.length?L.sort(function(a,b){return a[0]-b[0]||(a[1]<b[1]?-1:1);})[0][1]:null;}
  function play(c){
    if(!E.manual())return false;var e=E.state(),k;settle();if(e.ls)return false;k=choice(c.st,c);if(!k)return false;
    c.b={last:e.last==null?null:e.last,kind:e.kind||null,mood:e.mood||null,cur:e.cur||null,off:e.off||null};e.iv=c;e.cur=null;if(!E.start(k)){back(e,c);return false;}if(!HEADLESS)E.show();return true;}
  function settle(){ // the year is over and the scene is still open
    var e=S&&S.en,c=e&&e.iv;if(!c)return;e.cur=null;back(e,c);if(!c.did){c.did=1;if(c.st==='teach')hand(c.it,c.ref);else step(1);}}
  function work(){ // one year of it
    var p=now();if(!p||p.ok)return false;var w=wait(p);if(w){toast(w+'.');return false;}if(cur()||S.en&&S.en.ls){toast('You’re in the middle of something.');return false;}
    if(!useAction())return false;p.st=stage(p);p.t++;p.y=curYear();if(!play({st:p.st}))quietStep(p);save();return true;}
  E.hard=function(){var c=cur(),p=c&&c.st!=='teach'&&now();return p?HARD[RK.indexOf(p.r)]:0;}; // the bolder the idea, the harder the tries

  /* your own version of a master’s art (apprentice.js): finished at once, because the years are already behind you */
  function grow(o){
    var v=iv(),n=o.name,i=2;while(made().some(function(q){return q.name===n;}))n=o.name+' '+(i++);
    var q={id:String(S.lineage||'L').replace(/\W/g,'')+'_'+(S.gen||1)+'_'+made().length,name:n,na:o.na,sh:o.sh,aim:o.aim,r:o.r,y:curYear(),n:o.n,f:0,by:S.name,me:S.gen||1,to:[],ap:o.ap};
    v.made=v.made.concat(q);reg();S.learned[PRE+q.id]=1;mtAdd(track(q.na),o.r==='A'?80:50);return q;}

  /* ---- the name ---- */
  function okName(s){
    s=String(s||'').trim().replace(/\s+/g,' ');if(!s||s.length>32||/[<>&"\x00-\x1f]/.test(s))return '';var l=s.toLowerCase();
    return made().some(function(q){return q.name.toLowerCase()===l;})||Object.keys(D.techs).some(function(t){return String(D.techs[t].n).toLowerCase()===l;})?'':s;}
  var FIRST={fire:['Ember','Lantern','Kiln'],water:['River','Well','Low Tide'],wind:['Paper','Open Window','Reed'],earth:['Gravel','Cellar','Old Road'],lightning:['Copper','Far Thunder','Socks'],chakra:['Blue','Quiet','Knot'],body:['Elbow','Doorstep','Left Foot'],mind:['Afternoon','Mirror','Half a Dream']},
    LAST={blade:['Edge','Cut'],ball:['Marble','Moon'],wave:['Sweep','Tide'],thread:['Stitch','String'],animal:['Fox','Heron'],rain:['Shower','Needles'],flash:['Wink','Spark']};
  function ideas(p){var a=FIRST[p.na],b=LAST[p.sh],o=[],i=Math.floor(E.roll('nm'+p.y0+p.na)*3);[0,1,2,3,4].forEach(function(j){var s=okName(a[(i+j)%3]+' '+b[j%2]);if(s&&o.length<3&&o.indexOf(s)<0)o.push(s);});
    if(o.length<3)[S.name.split(' ')[0]+'’s '+b[0],S.name.split(' ')[0]+'’s '+b[1],'The '+cap(RK)+' '+(made().length+1)].forEach(function(s){s=okName(s);if(s&&o.length<3)o.push(s);});return o;}
  function name(s){ // and now it's a jutsu
    var p=now();s=okName(s);if(!p||!p.ok||!s)return false;var v=iv(),q={id:String(S.lineage||'L').replace(/\W/g,'')+'_'+(S.gen||1)+'_'+made().length,name:s,na:p.na,sh:p.sh,aim:p.aim,r:p.r,y:curYear(),n:Math.max(1,curYear()-p.y0),f:p.f,by:S.name,me:S.gen||1,to:[]},i=RK.indexOf(q.r);
    if(p.from)q.from=p.from;if(p.of&&item(p.of))q.of=p.of;v.made=v.made.concat(q);v.now=null;reg();S.learned[PRE+q.id]=1;mtAdd(track(q.na),[20,30,50,80,120][i]);S.rep+=[1,2,5,10,20][i];gainXP([20,40,80,150,260][i],'your own jutsu');
    log('💡 You invented '+s+' ('+q.r+'-rank): '+whole(q)+'. It took '+years(q.n)+'.','good');E.run(['line:invent=“'+s+'” is by '+S.name+'. It took '+years(q.n)+', and it was worth it.']);save();return true;}
  function naming(){
    var p=now();if(!p||!p.ok)return;var L=ideas(p);
    queueModal({title:'💡 It needs a name',tag:p.r+'-rank · '+cap(idea(p)),html:'<p>'+(p.from?esc(p.from)+' began it, and you finished it.':'After '+years(Math.max(1,curYear()-p.y0))+' it does what you want.')+' From now on it’s called what you call it.</p><input id="iv-name" class="iv-in" maxlength="32" autocomplete="off" aria-label="Name of your jutsu" placeholder="Your name for it"><div class="iv-r">'+L.map(function(s){return '<button type="button" class="lw-j" data-n="'+esc(s)+'">'+esc(s)+'</button>';}).join('')+'</div>',
      choices:[{text:'That’s its name',fn:function(){var s=$('iv-name').value;if(!name(s)){toast(String(s).trim()?'There’s already a jutsu called that, or it has signs in it that nobody can shout.':'It needs a name.');naming();}else toast('🌀 New: '+made()[made().length-1].name);}},{text:'Sleep on it'}],
      bind:function(){Array.prototype.forEach.call($('mbox').querySelectorAll('[data-n]'),function(b){b.onclick=function(){$('iv-name').value=b.getAttribute('data-n');};});}});}

  /* ---- handing it on ---- */
  function knows(q,P){if(q.by===P.name)return true;if(P.ref.indexOf('kid:')===0){var k=S.kids.filter(function(x){return 'kid:'+x.id===P.ref;})[0];return !!k&&(k.jutsu||[]).indexOf(PRE+q.id)>=0;}return (q.to||[]).some(function(t){return t.ref===P.ref||P.cid&&t.cid===P.cid;});}
  function pupils(q){
    var seen={},L=[];if(!has(q))return L;['kid','partner','sib','mate','friend'].forEach(function(k){EP.cands(k).forEach(function(P){if(seen[P.ref]||seen[P.name]||P.age<TEACH[RK.indexOf(q.r)]||knows(q,P)||!P.alive)return;if((P.bond||0)<40&&k!=='kid')return;seen[P.ref]=seen[P.name]=1;L.push(P);});});return L.slice(0,8);}
  function hand(id,ref){
    var q=item(id),P=ref?EP.person(ref):null;if(!q||!P||knows(q,P))return false;
    if(ref.indexOf('kid:')===0){var k=S.kids.filter(function(x){return 'kid:'+x.id===ref;})[0];if(!k)return false;k.jutsu=k.jutsu||[];k.jutsu.push(PRE+q.id);k.rel=clamp((k.rel||0)+4,0,100);}
    (q.to=q.to||[]).push({ref:ref,cid:P.cid||null,n:P.name,y:curYear(),from:S.name});log('🥋 You taught '+P.name+' your '+q.name+'.','good');return true;}
  function teach(id,ref){
    var q=item(id),v=iv();if(!q||!has(q)||!pupils(q).some(function(P){return P.ref===ref;}))return false;if(v.ty===curYear()){toast('You’ve given your lesson this year.');return false;}if(cur()||S.en&&S.en.ls){toast('You’re in the middle of something.');return false;}
    if(!useTrain())return false;v.ty=curYear();if(!play({st:'teach',it:id,ref:ref})&&hand(id,ref))toast('You taught '+q.to[q.to.length-1].n+' '+q.name+'.');save();return true;}
  /* where an heir can get it */
  function ways(n,used){
    var q=n.iv,a=TEACH[RK.indexOf(q.r)],L=[];
    (q.to||[]).forEach(function(t){if(!t.cid||L.length>2)return;var P=EP.person('npc:'+t.cid);if(!P||!P.ok)return;L.push({k:'pupil',x:'Ask '+P.name+', who learned it from '+(t.from||q.by),why:S.age<a?'Not before you’re '+a:used('pupil')?'You’ve been there this year':'',ref:P.ref});});
    EP.cands('kid').concat(EP.cands('sib'),EP.cands('parent')).some(function(P){if(L.length||!P.ok||!(P.name===q.by||(q.to||[]).some(function(t){return t.n===P.name;})))return false;return L.push({k:'pupil',x:'Ask '+P.name+(P.name===q.by?', who made it':''),why:S.age<a?'Not before you’re '+a:used('pupil')?'You’ve been there this year':'',ref:P.ref});});
    L.push({k:'notes',x:'Read what '+q.by+' wrote down',why:S.age<a?'Not before you’re '+a:used('notes')?'You’ve sat over it this year':'',ref:null});L.forEach(function(w){w.ok=!w.why;});return L;}
  /* what the next generation finds: the jutsu, who can do it, and what nobody finished */
  function carry(o,n){
    if(!o.iv)return;var a=o.iv,p=a.now?JSON.parse(JSON.stringify(a.now)):null;n.iv={now:null,made:JSON.parse(JSON.stringify(a.made||[]))};
    var kid=(o.kids||[]).filter(function(k){return k.name===n.name;})[0],key=kid&&Growth.key(kid); // the people stay the same, only what you call them changes
    n.iv.made.forEach(function(q){if(key&&q.me==='k:'+key)q.me=n.gen;(q.to||[]).forEach(function(t){if(kid&&t.ref==='kid:'+kid.id){t.ref='me';t.me=1;}else if(/^kid:/.test(t.ref))t.ref='fam:f_'+t.ref.slice(4);});});
    if(p&&p.of&&!(a.made||[]).some(function(q){return q.id===p.of;}))delete p.of;
    if(p&&p.t&&!p.ok){p.w=Math.max(1,Math.floor(p.w/2));p.from=p.from||o.name;p.y0=curYear(n);p.y=null;p.f=0;p.bad=0;p.fl=0;n.iv.now=p;}}

  /* ---- lives nobody plays: now and then somebody has an idea ---- */
  function quietStep(p){
    var x=E.roll('ivs'+curYear()+S.name);if(x<.78)step(x<.3?3:2);else{step(-1);if(x>.93){injure(NATURE[p.na].tai?'a pulled shoulder':'singed fingers',1,6);}}}
  function auto(){
    var p=now(),y=curYear(),i,r,L;if(!p){
      if(S.age<13||S.age>55||free().length>1||E.roll('iv'+y+S.name)>=.006)return;
      for(i=4;i>=0&&lock(RK[i]);i--);if(i<0)return;if(i&&E.roll('ivr'+y)<.45)i--;r=RK[i];L=natures().filter(function(k){return !lock(r,k);});if(!L.length)return;
      begin({na:L[Math.floor(E.roll('ivn'+y)*L.length)],sh:Object.keys(SHAPE)[Math.floor(E.roll('ivf'+y)*7)],aim:['hit','hit','hold','guard','mend','spur'][Math.floor(E.roll('iva'+y)*6)],r:r});p=now();if(p)log('💡 You can’t get '+idea(p)+' out of your head.','info');}
    if(!p||p.y===y||lock(p.r,p.na))return;p.st=stage(p);p.t++;p.y=y;quietStep(p);if(p.ok)name(ideas(p)[0]);
    }
  function quietTeach(){if(iv().ty===curYear())return;mine().some(function(q){var P=pupils(q)[0];if(!P||E.roll('ivt'+curYear()+q.id)>.25)return false;S.iv.ty=curYear();return hand(q.id,P.ref);});}
  var _ag=ageUp;ageUp=function(){
    try{settle();}catch(x){if(window.SL_DEBUG)throw x;}var a=S&&S.age,r=_ag.apply(this,arguments);
    if(S&&S.alive&&S.age!==a){sync();var p=now();if(p&&p.ok&&p.y<curYear()-1){var s=ideas(p)[0];if(name(s))log('📓 You never got round to a name, so people call it '+s+'.','info');}if(!E.manual()){auto();if(made().length)quietTeach();}}return r;};

  /* ==== the screen ==== */
  var UI={};
  function chips(k,L,v){return '<div class="iv-r" data-k="'+k+'">'+L.map(function(q){return '<button type="button" class="lw-j'+(v===q[0]?' on':'')+(q[2]?' off':'')+'" data-v="'+q[0]+'">'+esc(q[1])+'</button>';}).join('')+'</div>';}
  function pick(){ // what is chosen right now, always something that exists
    var N=natures(),r;if(N.indexOf(UI.na)<0)UI.na=N[0];if(!SHAPE[UI.sh])UI.sh='blade';if(!AIM[UI.aim])UI.aim='hit';if(!UI.r){for(r=4;r>0&&lock(RK[r],UI.na);r--);UI.r=RK[r];}return UI;}
  function lvHTML(p){return '<div class="pa-l">'+levels(p).map(function(l,i){var m={fx:l.fx,cat:AIM[p.aim].g,use:l.use};return '<div class="on"><b><i>'+(i+1)+'</i>'+esc(l.t)+'</b><small>'+catDesc(m)+' · '+l.cost+' chakra'+(l.does.length?' · '+esc(l.does.map(PATHS.chip).join(' · ')):'')+'</small></div>';}).join('')+'</div>';}
  function madeHTML(){
    return !made().length?'':'<div class="sh-sub">'+(made().some(function(q){return q.me!==(S.gen||1);})?'What your family has invented':'What you’ve invented')+'</div>'+made().slice().reverse().map(function(q){
      var k=has(q),P=k?pupils(q):[];return '<div class="pa-card"><b>'+esc(q.name)+'</b><small>'+q.r+'-rank · '+esc(whole(q))+' · '+esc(q.me===(S.gen||1)?'yours':'by '+q.by)+', year '+q.y+'</small>'+
        (k?'<small>Level '+Math.min(3,PATHS.level(PATHS.step(findNode(PRE+q.id))))+' of 3</small>':'<small>You can’t do it yet. You’ll find it in the tree.</small>')+
        (trace(q)?'<small>🧵 '+esc(trace(q))+'</small>':'')+(k&&mayVary(q)&&versions(q).length?'<button type="button" class="lw-j" data-vq="'+esc(q.id)+'">🧬 Make your own version</button>':'')+
        (UI.vq===q.id&&mayVary(q)?'<small>What’s different in yours? One thing. It takes about half as long as something new.</small><div class="iv-r">'+versions(q).map(function(x){return '<button type="button" class="lw-j" data-vv="'+esc(q.id+'|'+x[0]+'|'+x[1])+'">'+esc(x[2])+'</button>';}).join('')+'</div>':'')+
        ((q.to||[]).some(function(t){return !t.me;})?'<small>Can do it, too: '+esc(q.to.filter(function(t){return !t.me;}).map(function(t){return t.n;}).join(', '))+'</small>':'')+
        (P.length?iv().ty===curYear()?'<small>You’ve given your lesson this year.</small>':'<div class="iv-r">'+P.map(function(x){return '<button type="button" class="lw-j" data-t="'+esc(q.id+'|'+x.ref)+'">🥋 Teach '+esc(x.n||x.name)+'</button>';}).join('')+'</div>':'')+'</div>';}).join('');}
  function draw(){
    var p=now(),h='',f=full(),w,c,old=madeHTML();if(!p)h+=old;
    if(p&&p.ok)h+='<div class="pa-card mine"><b>'+esc(cap(whole(p)))+'</b><p>It works. It only needs a name.</p><button type="button" class="stbtn pri" data-i="name">Give it a name</button></div>';
    else if(p){w=wait(p);c=cur();var st=stage(p);h+='<div class="pa-card mine"><b>'+esc(cap(whole(p)))+'</b><small>'+p.r+'-rank'+(p.from?' · begun by '+esc(p.from):'')+(p.t?' · '+(p.t===1?'one year':p.t+' years')+' of work'+(p.f?', '+(p.f===1?'one accident':p.f+' accidents'):''):'')+'</small>'+
      '<div class="tbar"><i style="width:'+Math.round(Math.min(1,p.w/need(p))*100)+'%"></i></div><p>'+({idea:'So far it’s only in your head.',trial:'It does something. Not always what you want.',flaw:p.bad?'It went wrong, and you don’t know why yet.':'It nearly works. Something’s missing.',proof:'Everything fits. Now it has to work once when it counts.'})[st]+'</p>'+
      (c?'<button type="button" class="stbtn pri" data-i="on">Go on</button>':'<button type="button" class="stbtn pri" data-i="work"'+(w?' disabled':'')+'>'+({idea:'Begin',trial:'Try it',flaw:'Find out what’s missing',proof:'The last test'})[st]+' · 1 ⚡</button>'+(w?'<small>'+esc(w)+'.</small>':''))+
      '<button type="button" class="stbtn sm" data-i="drop">Put it away for good</button></div>';}
    else if(f)h+='<p class="muted">'+esc(f)+'</p>';
    else{p=pick();w=lock(p.r,p.na);h+=(old?'<div class="sh-sub">Something new</div>':'')+'<p class="muted">A jutsu nobody has done before. It takes a few years, and it doesn’t always go well.</p>'+
      '<div class="sh-sub">Out of what?</div>'+chips('na',natures().map(function(k){return [k,NATURE[k].i+' '+cap(NATURE[k].n)];}),p.na)+'<div class="sh-sub">What does it look like?</div>'+chips('sh',Object.keys(SHAPE).map(function(k){return [k,SHAPE[k].i+' '+cap(SHAPE[k].n.replace(/^an? /,''))];}),p.sh)+
      '<div class="sh-sub">What’s it for?</div>'+chips('aim',Object.keys(AIM).map(function(k){return [k,AIM[k].i+' '+AIM[k].s];}),p.aim)+'<div class="sh-sub">How far do you want to go?</div>'+chips('r',RK.split('').map(function(k){return [k,k,!!lock(k,p.na)];}),p.r)+
      '<div class="pa-card"><b>'+esc(cap(whole(p)))+'</b><small>'+p.r+'-rank · takes about '+['two or three','three or four','four or five','five or six','six to eight'][RK.indexOf(p.r)]+' years</small>'+lvHTML(p)+'<button type="button" class="stbtn pri" data-i="begin"'+(w||S.actions<=0?' disabled':'')+'>Begin · 1 ⚡</button>'+(w?'<small>'+esc(w)+'.</small>':S.actions<=0?'<small>No time left this year.</small>':'')+'</div>';}
    if(now())h+=old;
    return h;}
  function open(){if(!S||!S.alive||modalOn)return;queueModal({title:'💡 Your own jutsu',html:'<div id="iv-box">'+draw()+'</div>',choices:[{text:'Close'}],bind:bind});}
  function leave(f){modalOn=false;$('modal').classList.remove('on');f();save();if(!modalOn){nextModal();render();}}
  function bind(){
    var b=$('iv-box');if(!b)return;function all(q,f){Array.prototype.forEach.call(b.querySelectorAll(q),function(x){x.onclick=function(){f(x);};});}
    function again(){b.innerHTML=draw();bind();}
    all('[data-k] [data-v]',function(x){UI[x.parentNode.getAttribute('data-k')]=x.getAttribute('data-v');again();});
    all('[data-i]',function(x){var a=x.getAttribute('data-i');
      if(a==='begin'){if(begin(pick()))leave(work);else again();}else if(a==='work')leave(work);else if(a==='on')leave(function(){E.show();});else if(a==='name')leave(naming);
      else if(a==='drop'){if(x.getAttribute('data-s')){drop();save();again();}else{x.setAttribute('data-s','1');x.textContent='Really? Everything you’ve worked out so far is gone';}}});
    all('[data-vq]',function(x){var i=x.getAttribute('data-vq');UI.vq=UI.vq===i?null:i;again();});
    all('[data-vv]',function(x){var a=x.getAttribute('data-vv').split('|');UI.vq=null;if(vary(a[0],a[1],a[2]))leave(work);else again();});
    all('[data-t]',function(x){var t=x.getAttribute('data-t'),i=t.indexOf('|');leave(function(){teach(t.slice(0,i),t.slice(i+1));});});}
  function button(){var p=now(),w=p&&(p.ok||!wait(p));return '<button id="invent" type="button">'+(p?(w?'● ':'')+'💡 '+esc(cap(idea(p))):'Invent a jutsu')+'</button>';}
  if(!HEADLESS&&document.addEventListener)document.addEventListener('click',function(e){if(!modalOn&&e.target&&e.target.id==='invent')open();});
  E.source('invent',{title:'Your own jutsu',cards:function(){
      var p=now();if(!E.manual()||!S.alive||!p||S.crisis&&S.crisis.active)return [];if(p.ok)return [{i:'💡',t:'It needs a name',d:cap(whole(p))+'.',b:'Name it',p:78,g:'iv'}];if(cur()||wait(p))return [];
      return [{i:'💡',t:cap(idea(p)),d:({idea:'So far it’s only in your head.',trial:'You haven’t tried it this year yet.',flaw:'Something’s missing.',proof:'Ready for the last test.'})[stage(p)],b:'Work on it',p:58,g:'iv'}];},
    rows:function(){var p=now();return (p?[{k:'invent',id:'now',t:whole(p),s:wait(p)?'wait':'now',r:wait(p)||stage(p)}]:[]).concat(made().map(function(q){return {k:'invent',id:q.id,t:q.name,s:'done',r:q.by+', year '+q.y};}));}});
  /* for the checks: a project as a scene wants to have it */
  function sample(st,L,t){
    function of(o,i){var K=Object.keys(o),h=L.filter(function(x){return o[x];})[0];return h||K[(t+i)%K.length];}var r=L.filter(function(x){return RK.indexOf(x)>=0;})[0]||RK[1+t%3],p={na:of(NATURE,0),sh:of(SHAPE,t>>1),aim:of(AIM,t>>2),r:r,w:3,t:3,f:1,y0:curYear()-3,y:curYear(),st:st};
    if(L.indexOf('left')>=0)p.from='Riku Tanuma';iv().now=p;E.state().iv={st:st,b:{}};return p;}
  return {vary:vary,versions:versions,mayVary:mayVary,past:past,trace:trace,sync:sync,childMakes:childMakes,gift:gift,grow:grow,NATURE:NATURE,SHAPE:SHAPE,AIM:AIM,NEEDW:NEEDW,levels:levels,tech:tech,idea:idea,whole:whole,natures:natures,lock:lock,begin:begin,work:work,stage:stage,need:need,wait:wait,drop:drop,name:name,okName:okName,ideas:ideas,naming:naming,now:now,made:made,mine:mine,has:has,item:item,cur:cur,choice:choice,settle:settle,pupils:pupils,teach:teach,hand:hand,ways:ways,carry:carry,auto:auto,sample:sample,open:open,draw:draw,button:button,PRE:PRE,TPRE:TPRE,BR:BR,reg:reg,need:need,state:iv};
})();
window.INVENT=INVENT;
