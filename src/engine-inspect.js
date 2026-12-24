/* ---------- The planner's sources and the hidden page (engine-inspect.js) ----------
   Sources: every system that wants something from this year answers three questions. cards(): what waits now; big(year): what big thing has this year
   already got (then the engine brings none of its own); rows(): everything it holds, each with a status and the reason why it doesn't come now.
   The older systems keep their own rules and their own state; nothing here changes them. A new system adds itself with ENGINE.source(id, {…}).
   The page opens with ?debug=1 in the address. It only looks: nothing on it changes the life. */
(function(){
'use strict';
var E=ENGINE,EP=EPISODE,y=function(){return curYear();};
function plain(t){return String(typeof t==='string'?t:'').replace(/\[(?:[^\[\]|]*:)?([^\[\]|]*)[^\[\]]*\]/g,'$1').replace(/\{[^}]*\}/g,'…').trim();}
/* row: {k:group, id, t:title, s:'now'|'wait'|'done'|'never', r:reason} */
function row(k,id,t,s,r){return {k:k,id:id,t:plain(t)||id,s:s,r:r||''};}
function span(a,b,w){return w+' '+a+(b!=null&&b<200?' to '+b:' on');}
function card(id){return BD_SRC.filter(function(x){return x[0]===id;})[0][1];}

E.source('book',{title:'Written stories',cards:card('book'),rows:function(){
  var A=window._QUESTS_API;if(!A)return [];return A.allQuests().map(function(d){var s=A.statusOf(d,S),r=A.eligibility(d,S);
    return row('book',d.id,d.title,s==='ready'||s==='active'?'now':s==='resolved'?'done':'wait',s==='ready'?'':r.reason||s);});}});
E.source('war',{title:'War',cards:card('war')});
E.source('child',{title:'Child of famous parents',cards:card('child'),
  big:function(Y){return S.cc&&(CCHILD.running()||S.cc.last===Y||CCHILD.on()&&CCHILD.due())?'a chapter with your parents':'';},
  rows:function(){var L=[];CCHILD.ORDER.forEach(function(id){var P=CCHILD.PAIRS[id],mine=CCHILD.on()&&CCHILD.pair()===P,p=mine?CCHILD.prog():null,e=EP.state();
    P.thread.eps.forEach(function(c,i){var s='wait',r='';
      if(!mine){s='never';r='only as the child of '+P.title;}else if(i<p.st){s='done';r=e.f['cc_'+id+'.miss'+(i+1)]?'its time went by':'played';}else if(i>p.st)r='chapter '+(p.st+1)+' comes first';
      else if(y()<c.y[0])r='not before year '+c.y[0];else if(S.age<c.a[0])r='from age '+c.a[0];else if(c.after&&!c.after())r='something has to happen first';else if(S.cc.last===y()&&!c.same)r='one chapter a year';else if(c.need&&!c.need())r='its own rule says no';else s='now';
      L.push(row('child',id+' '+(i+1),P.title+': '+c.t,s,r));});});return L;}});
E.source('beast',{title:'Tailed beasts',cards:card('beast'),
  big:function(Y){var e=S.jin&&S.jin.bk;if(!e)return '';var d=function(o){return o&&BEAST.SC[e.k]&&(BEAST.SC[e.k][o]||(BEAST.SC['*']||{})[o]);},big=function(o){var x=d(o);return x&&/ch|find|hunt|pass/.test(x.kind);};
    return e.cur&&big(e.cur.id)||e.last===Y&&(e.cy===Y||(e.log||[]).some(function(l){return l.y===Y&&/ch|find|hunt|pass/.test(l.k);}))||BEAST.card()&&e.off&&e.off.y===Y&&big(e.off.id)?'a chapter with your beast':'';},
  rows:function(){var L=[],e=BEAST.store();Object.keys(BEAST.SC).forEach(function(k){Object.keys(BEAST.SC[k]).forEach(function(id){var d=BEAST.SC[k][id],s='wait',r='';
    if(!e||k!=='*'&&e.k!==k){s='never';r=k==='*'?'only for hosts':'only for hosts of '+BJ_D[k].tn;}else if(e.done[id]!=null){s='done';r='year '+e.done[id];}
    else if(d.kind==='ch'&&e.list[e.ch]!==id)r=e.list.indexOf(id)<0?'not in this story':'chapter '+(e.ch+1)+' comes first';
    else if((d.kind==='clue'||d.kind==='find')&&e.know)r='you know already';else if(d.kind!=='clue'&&d.kind!=='find'&&!e.know)r='you don’t know yet that you carry it';
    else if(S.age<d.a[0]||S.age>d.a[1])r=span(d.a[0],d.a[1],'age');else if(d.yr&&(y()<d.yr[0]||y()>d.yr[1]))r=span(d.yr[0],d.yr[1],'year');
    else if(e.off&&e.off.y===y()&&e.off.id===id)s='now';else r=e.last===y()?'one scene a year':'waits for its people, its condition or its turn'+(d.need&&typeof d.need==='string'?' ('+d.need+')':'');
    L.push(row('beast',id,d.t,s,r));});});return L;}});
E.source('episode',{title:'Episodes',cards:card('episode'),rows:function(){var L=[],e=EP.state(),q=EP.quiet();EP.ORDER.forEach(function(id){var th=EP.T[id],t=e.t[id],st=t?t.st:0;
  th.eps.forEach(function(p,i){var s='wait',r='',w;
    if(th.kind==='arc'&&e.arc!==id){s='never';r=e.arc?'your own story is another one':'you haven’t chosen your story yet';}
    else if(i<st){s='done';r=e.f[id+'.miss'+(i+1)]?'passed without you in year '+e.f[id+'.miss'+(i+1)]:'played';}else if(t&&t.x){s='done';r='this story is over';}
    else if(i>st)r='part '+(st+1)+' comes first';else if(S.age<p.a[0]||S.age>p.a[1])r=span(p.a[0],p.a[1],'age');
    else if(!q)r='no quiet year (war, historical event, or too young)';else if(e.off&&e.off.y===y()&&e.off.id===id)s='now';
    else if(i&&y()-t.y<(p.gap||th.gap))r='from year '+(t.y+(p.gap||th.gap));else if(th.kind==='start'&&e.arc)r='your story has begun';
    else if(!(w=EP.able(id,i,t&&t.w)))r='somebody is missing, or its condition doesn’t hold'+(p.need||th.need&&!i?' ('+(p.need||th.need)+')':'');
    else r=e.last===y()?'one episode a year':'could come: another one was drawn this year';
    L.push(row('episode',id+' '+(i+1),(th.eps.length>1?p.t+' ('+(i+1)+' of '+th.eps.length+')':p.t),s,r));});});return L;}});
E.source('own',{title:'Engine',cards:function(){var c=E.card();return c?[c]:[];},rows:function(){
  var L=[],e=E.state(),Y=y(),fr=E.frozen();
  E.moments().forEach(function(m){var r=E.why(m,Y,true),d=e.d[m.k]!=null&&!m.d.again,h=!r&&(fr||E.hold(m,Y,e)),n=e.off&&e.off.y===Y&&e.off.k===m.k||e.cur&&e.cur.k===m.k;
    L.push(row(m.kind,m.en.id+' · '+m.d.id,(E.KINDS[m.kind].label&&E.KINDS[m.kind].label(m)!==m.d.t?E.KINDS[m.kind].label(m)+': ':'')+m.d.t,n?'now':d?'done':'wait',n?'':r||h||'could come this year'));L[L.length-1].m=m.k;});
  E.KORD.forEach(function(k){if(!E.KINDS[k].scenes)E.list(k).forEach(function(en){var s=STATE[k]?STATE[k](en):['wait',''];L.push(row(k,en.id,en.data.title||en.data.name||en.id,s[0],s[1]));});});
  ['price','trial','worldchange'].forEach(function(k){E.list(k).forEach(function(en){var s=STATE[k](en);L.push(row(k,en.id,en.data.title,s[0],s[1]));});});
  return L;}});
var STATE={
  seat:function(en){var y=curYear(),v=en.data.any?null:SUMMIT.BIG.filter(function(v){return SUMMIT.who(v,y).id==='char_'+en.id;})[0];return v?['now','sits there for '+VILLAGES[v].n]:['wait',en.data.any?'for Kage nobody has written about':'doesn’t wear a hat this year'];},
  term:function(en){var n=SUMMIT.treaties().filter(function(t){return t.t.indexOf(en.id)>=0;}).length;return n?['now','stands in '+n+(n===1?' treaty':' treaties')]:['wait','in no treaty at the moment'];},
  role:function(en){var p=E.pick(en.data)[0];return p?['now','now it would be '+p.name]:['wait','nobody fits at the moment'];},
  reason:function(en){var L=E.state().rl,n=Object.keys(L).filter(function(i){return L[i].some(function(r){return r.k===en.id;});}).length;return n?['now',n+(n===1?' person has it':' people have it')]:['wait','nobody has this reason'];},
  deed:function(en){var n=E.deeds.find({v:en.id}).length;return n?['done','happened '+n+(n===1?' time':' times')]:['wait','hasn’t happened'];},
  rule:function(en){return /\$/.test(JSON.stringify(en.data.if))?['wait','depends on who is asked about']:E.test(en.data.if)?['now','holds']:['wait',E.lacks(en.data.if).join(', ')||'doesn’t hold'];},
  act:function(){return ['wait','a building block: other entries use it'];},part:function(){return ['wait','a building block: other entries use it'];},
  person:function(en){var s=WLEDGER.actorStatus('char_'+en.id).state;return [s==='dead'?'done':s==='unborn'?'wait':'now',s+', lives from '+en.data.born+(en.data.dies?' to '+en.data.dies:'')];},
  bloodline:function(en){return hasKG('kg_'+en.id)?['done','awake, '+'stage '+(kgStage('kg_'+en.id)+1)]:['wait','not awake: only an awakening can do that'];},
  technique:function(en){return E.knows(en.id)?['done','you know it']:['wait',en.data.how==='tree'?'can be learned in the tree':'somebody has to teach you'];},
  path:function(en){var n=E.path.steps(en.id),w=E.path.why(en.id);return [w==null?'done':'wait',n+' of '+en.data.steps.length+' steps'+(w?', the next one '+w:'')];},
  price:function(en){var p=E.state().pr[en.id];return !p?['wait','not begun']:p.c?['done','over since year '+p.c]:['now','since year '+p.y+', step '+p.n+' of '+en.data.steps.length];},
  trial:function(en){var t=E.state().tr[en.id];return t?[t.r==='pass'?'done':'wait',(t.r==='pass'?'passed':'failed')+' in year '+t.y]:['wait',en.data.when&&!E.test(en.data.when)?E.lacks(en.data.when).join(', '):'not tried yet'];},
  worldchange:function(en){var w=E.state().w[en.id];return w?['done','since year '+w.y]:['wait',en.data.if&&typeof en.data.if==='string'?E.lacks(en.data.if).join(', '):'only a choice can do that'];}};
E.source('friend',{title:'Combos with friends',cards:card('friend')});
E.source('rank',{title:'Your next rank',cards:card('rank')});
E.source('event',{title:'Historical events',
  big:function(Y){var c=S.crisis&&S.crisis.past||{};return CRISIS.plan()||Object.keys(c).some(function(k){return c[k]&&c[k].y===Y;})?'a historical event':'';},
  rows:function(){return Object.keys(CRISIS.defs).map(function(k){var d=CRISIS.defs[k],p=(S.crisis&&S.crisis.past||{})[k],s='wait',r='';
    if(p){s='done';r='year '+p.y+(p.title?': '+p.title:'');}else if(S.crisis&&S.crisis.active&&S.crisis.active.id===k)s='now';
    else if(d.village&&d.village!==S.village)r='only in '+vname(d.village);else if(d.year==null||d.dyn)r='called by its own story';else if(y()<d.year)r='not before year '+d.year;else if(y()>d.year){s='never';r='year '+d.year+' is over';}else if(!d.check()){r='the world went another way';}else s='now';
    return row('event',k,d.title,s,r);});}});

/* ==== the hidden page ==== */
var on=false;try{on=!window.SL_HEADLESS&&/[?&]debug=1\b/.test(window.location&&location.search||'');}catch(_){}
function rows(){var L=[];if(!S)return L;E.SRC.forEach(function(s){if(s.rows)try{s.rows().forEach(function(r){r.src=s.id;L.push(r);});}catch(x){E.err(x,'inspector '+s.id);if(window.SL_DEBUG)throw x;}});return L;}
/* sound, but probably forgotten: techniques nobody teaches, flags of the world nobody sets */
function notes(){
  var all=E.KORD.map(function(k){return E.list(k).map(function(en){return JSON.stringify(en.data);}).join('\n');}).join('\n'),L=[];
  function said(x){return new RegExp('\\b'+x+'\\b').test(all);}
  function taught(id){var en=E.get('technique',id);return !en||en.data.how==='tree'||!!PATHS.BY[(E.tech(id)||'')]||!!PATHS.FOLD[(E.tech(id)||'')]||said('learn:(st_|tq_)?'+en.id)||E.list('path').some(function(p){return said('step:'+p.id)&&p.data.steps.some(function(s){return s.learn.indexOf(en.id)>=0;});});}
  E.list('technique').forEach(function(en){if(!taught(en.id))L.push('technique '+en.id+': nobody teaches it');});
  E.list('path').forEach(function(p){if(p.data.steps[0].levels)return;p.data.steps.some(function(s,i){var t=s.learn.filter(function(x){return !taught(E.bare(x).replace(/^(st|tq)_/,''));})[0];if(t)L.push('path '+p.id+': can never be finished, nobody teaches '+t+' (step '+(i+1)+', '+s.t+')');return t;});});
  E.list('bloodline').forEach(function(en){if(!said('awaken:(kg_)?'+en.id))L.push('bloodline '+en.id+': nothing ever awakens it');});
  E.list('worldchange').forEach(function(en){if(!en.data.if&&!said('world:'+en.id))L.push('worldchange '+en.id+': nothing ever causes it');});return L;}
function errs(){return typeof errList==='function'?errList():[];}
function report(){ // what the copy button copies: no names of the player, only what a programmer needs
  var L=['Shindai v'+QOL_VER+' · '+(S?'year '+y()+', age '+S.age+', '+S.clan+', '+S.village:'no life')];
  L.push('Left out by the engine: '+E.problems().length);E.problems().forEach(function(p){L.push('  '+E.say(p));});
  notes().forEach(function(n){L.push('Worth a look: '+n);});L.push('Swallowed errors: '+errs().length);errs().forEach(function(e){L.push('  '+e.n+'x ['+e.w+'] '+e.m+(e.y!=null?' (year '+e.y+', age '+e.a+')':'')+(e.s?'\n     '+e.s:''));});return L.join('\n');}
var UI={tab:'year',k:'',s:'',q:''},SIGN={now:'▶️',wait:'⏳',done:'✅',never:'➖'};
function line(r){return '<div class="en-r"'+(r.m?' data-m="'+esc(r.m)+'" role="button" tabindex="0"':'')+'><span>'+SIGN[r.s]+'</span><div><b>'+esc(r.t)+'</b><small>'+esc(r.k+' · '+r.id)+(r.r?'<br>'+esc(r.r):'')+'</small></div></div>';}
function yearHTML(){
  if(!S)return '<p class="muted">No life is running.</p>';var P=E.plan(),h='<p class="muted">Year '+y()+', age '+S.age+'. The five best cards are on the Life screen.'+(P.wait?' The engine waits: '+esc(P.wait)+'.':'')+'</p>';
  h+=P.cards.map(function(c,i){return '<div class="en-r'+(i<5?'':' off')+'"><span>'+c.i+'</span><div><b>'+esc(c.t)+'</b><small>'+esc(c.d)+'<br>weight '+Math.round(c.p)+' · '+esc(c.g)+'</small></div></div>';}).join('')||'<p>Nothing wants anything from this year.</p>';
  var B=E.SRC.filter(function(s){return s.big&&s.big(y());});h+='<h3>The big thing of this year</h3><p>'+(B.length?esc(B.map(function(s){return s.big(y());}).join(', ')):E.state().big===y()?'a scene of the engine':'none yet')+'</p>';
  return h+'<h3>Sources</h3>'+E.SRC.map(function(s){return '<div class="en-l"><span>'+esc(s.title||s.id)+'</span><b>'+(P.by[s.id]||[]).length+'</b></div>';}).join('');}
function listHTML(){
  var L=rows(),K={},q=UI.q.toLowerCase();L.forEach(function(r){K[r.k]=(K[r.k]||0)+1;});
  L=L.filter(function(r){return r.src==='own';}).concat(L.filter(function(r){return r.src!=='own';}));
  var F=L.filter(function(r){return (!UI.k||r.k===UI.k)&&(!UI.s||r.s===UI.s)&&(!q||(r.t+r.id+r.r).toLowerCase().indexOf(q)>=0);});
  return '<input id="en-q" type="search" placeholder="Search" value="'+esc(UI.q)+'"><div class="en-f">'+['','now','wait','done','never'].map(function(s){return '<button data-s="'+s+'"'+(UI.s===s?' class="on"':'')+'>'+(s?SIGN[s]+' '+s:'All')+'</button>';}).join('')+'</div>'+
    '<div class="en-f">'+[''].concat(Object.keys(K)).map(function(k){return '<button data-k="'+esc(k)+'"'+(UI.k===k?' class="on"':'')+'>'+(k?esc(k)+' '+K[k]:'All kinds '+L.length)+'</button>';}).join('')+'</div>'+
    F.slice(0,150).map(line).join('')+(F.length>150?'<p class="muted">and '+(F.length-150)+' more: search, or choose a kind</p>':'');}
function worldHTML(){
  if(!S)return '<p class="muted">No life is running.</p>';var e=E.state(),h='<h3>Changes of the world</h3>',L=S.ledger||{};
  h+=Object.keys(e.w).map(function(k){var en=E.get('worldchange',k),w=e.w[k];return '<div class="en-r"><span>🌍</span><div><b>'+esc(en?en.data.title:k)+'</b><small>since year '+w.y+(en?en.data.later.map(function(l){var s=w.s[l.id];return '<br>'+esc(l.id)+': '+(s>0?'came in year '+s:s===0?'never came':'from year '+(w.y+l.after)+(l.when&&typeof l.when==='string'?' if '+esc(l.when):''));}).join(''):'')+'</small></div></div>';}).join('')||'<p>The world is as it was written.</p>';
  h+='<h3>Facts</h3><p class="en-t">'+(Object.keys(L.flags||{}).filter(function(k){return L.flags[k];}).map(esc).join('<br>')||'none')+'</p>';
  h+='<h3>Reasons people have</h3>'+(Object.keys(e.rl).map(function(k){var p=EP.person(e.rl[k][0].r);return p?'<p><b>'+esc(p.name)+'</b> '+E.whys(p).map(function(w){return esc((w.v>0?'+':'')+w.v+' '+w.t);}).join('<br>')+'</p>':'';}).join('')||'<p>none yet</p>');
  h+='<h3>Deeds</h3>'+(E.deeds.find({limit:40}).map(function(d){return '<p>'+d.y+': '+esc(E.deeds.tell(d)+(d.w?', '+d.w:''))+' <span class="muted">'+(d.x?'secret':['only those who were there','your village','other villages, too','everybody'][d.s])+'</span></p>';}).join('')||'<p>none yet</p>');
  h+='<h3>What the family remembers</h3>'+(e.line.map(function(x){return '<p><b>'+esc(x.k)+'</b> '+esc(x.t)+'</p>';}).join('')||'<p>nothing yet</p>');
  return h+'<h3>Who knew your parent</h3><p>'+(Object.keys(e.kn).map(function(k){return esc(CHAR[k]?CHAR[k].name:k);}).join(', ')||'nobody')+'</p>';}
function errHTML(){
  var P=E.problems(),L=errs();return '<div class="en-b"><button class="btn" id="en-copy">Copy all</button><button class="btn" id="en-clear">Empty the list</button></div><textarea id="en-out" readonly hidden></textarea>'+
    '<h3>Left out by the engine</h3>'+(P.map(function(p){return '<div class="en-r"><span>⛔</span><div><b>'+esc(p.kind+' '+p.id)+'</b><small>'+esc((p.f?p.f+': ':'')+p.m)+'<br>'+esc(p.src)+'</small></div></div>';}).join('')||'<p>Everything is sound.</p>')+
    (notes().length?'<h3>Worth a look</h3>'+notes().map(function(n){return '<p>'+esc(n)+'</p>';}).join(''):'')+'<h3>Swallowed errors</h3>'+(L.slice().reverse().map(function(e){return '<div class="en-r"><span>'+e.n+'×</span><div><b>'+esc(e.m)+'</b><small>'+esc(e.w)+(e.y!=null?' · year '+e.y+', age '+e.a:'')+'<br>'+esc(e.s)+'</small></div></div>';}).join('')||'<p>None.</p>');}
/* one scene: why, why not, and a look inside */
function oneHTML(){
  var m=E.find(UI.m);if(!m)return '<p>That scene is gone.</p>';if(PV)return pvHTML();
  return '<button class="btn" data-one="">‹ Back to the list</button><h3>'+esc(plain(m.d.t))+'</h3><p class="muted">'+esc(m.k.replace(/\|/g,' · '))+' · from '+esc(m.en.src)+'</p>'+E.explain(m.k).map(function(l){return '<div class="en-r"><span>'+(l[0]?'✅':'❌')+'</span><div>'+esc(l[1])+'</div></div>';}).join('')+
    '<button class="btn" id="en-try">Look inside (nothing counts)</button>';}
/* a look inside plays the scene on a copy of the life: nothing of it is kept */
var PV=null,MUTE=false,_sv=save,_di=die;save=function(){return MUTE?true:_sv.apply(this,arguments);};die=function(c){if(MUTE){S.alive=false;return;}return _di.apply(this,arguments);};
function inside(f){var own=S,q=modalQ,on1=modalOn;S=PV.s;modalQ=[];modalOn=true;MUTE=true;try{return f();}finally{PV.s=S;S=own;modalQ=q;modalOn=on1;MUTE=false;}}
function preview(k){
  var m=E.find(k),d=m&&m.d;if(!m||!S)return false;PV={k:k,s:JSON.parse(JSON.stringify(S)),r:null};
  return inside(function(){
    if(d.a&&(S.age<d.a[0]||S.age>d.a[1])){var y0=curYear();S.age=d.a[0];S.by=y0-S.age;}if(d.yr&&(curYear()<d.yr[0]||curYear()>d.yr[1]))S.by=d.yr[0]-S.age;
    var e=E.state(),w=E.cast(d);if(!w){w={};var used={};Object.keys(d.w||{}).forEach(function(s){var q={w:{}},r;q.w[s]=d.w[s];r=E.cast(q);if(r&&r[s])w[s]=r[s];else{var p=E.pick({from:'anybody'},function(x){return !used[x.ref];})[0];if(p)w[s]=p.ref;}used[w[s]]=1;});}
    e.cur=null;e.off={y:curYear(),k:k,w:w,x:1};e.cur={k:k,y:curYear(),w:w,n:EP.script(d).start,r:'',c:[],lg:'',vn:0};if(E.KINDS[m.kind].enter)E.KINDS[m.kind].enter(m,e);return true;});}
function pvScene(){return inside(function(){var v=E.scene(),s=v&&EP.script(E.find(PV.k).d).s[v.n];if(v)v.ch.forEach(function(c){var x=s.c[c.i].fx.filter(function(f){return /^test:/.test(f);})[0];if(x)c.p=E.odds(x);});return v;});} // p: the chance the button tells
function pvChoose(i,res){return inside(function(){var r=E.choose(i,res);PV.r=r;return r;});}
function pvHTML(){
  var v=null,h='<button class="btn" data-stop="1">Stop looking</button>';try{v=PV.r&&PV.r.end?null:pvScene();}catch(x){PV.bad=x.message;}
  if(PV.bad)return h+'<p>❌ '+esc(PV.bad)+'</p>';if(!v)return h+EP.paras([PV.r.x||'It ends here.'])+'<p class="muted">'+esc((PV.r.c||[]).join(' · '))+'</p>';
  return h+'<h3>'+esc(v.i+' '+v.t)+'</h3>'+(E.KINDS[v.kind].head?inside(function(){return E.KINDS[v.kind].head(v);}):'')+(v.r?EP.paras([v.r]):'')+(v.c.length?'<p class="muted">'+esc(v.c.join(' · '))+'</p>':'')+EP.paras(v.x)+v.ch.map(function(c){return c.fight?['win','lose'].map(function(r){return '<button class="btn" data-c="'+c.i+'" data-r="'+r+'">⚔️ '+esc(c.t)+' ('+(r==='win'?'you win':'you lose')+')</button>';}).join(''):'<button class="btn" data-c="'+c.i+'">'+esc(c.t)+'</button>';}).join('');}
/* the life year by year: how tense it was, what came, what almost came */
function timeHTML(){
  if(!S)return '<p class="muted">No life is running.</p>';var e=E.state(),Y={},L=[];function at(y){return Y[y]||(Y[y]={y:y,t:null,w:'',c:[],n:[]});}
  e.tl.forEach(function(t){var q=at(t[0]);q.t=t[1];q.w=t[2];});e.yr.forEach(function(r){var q=at(r.y),m=E.find(r.k);q.n.push('drawn: '+(m?plain(m.d.t):r.k)+' (weight '+r.w+')'+(r.n.length?', before '+r.n.map(function(n){var o=E.find(n[0]);return (o?plain(o.d.t):n[0])+' ('+n[1]+')';}).join(', '):''));});
  EP.state().log.forEach(function(l){at(l.y).c.push('🎬 '+l.t);});e.h.forEach(function(d){at(d.y).c.push('📯 '+E.deeds.tell(d)+(d.x?' (nobody knows)':d.s?' (people talk about it)':''));});Object.keys(e.w).forEach(function(k){var w=E.get('worldchange',k);at(e.w[k].y).c.push('🌍 '+(w?w.data.title:k));});
  e.due.forEach(function(d){at(d.y).c.push('⏳ '+d.x);});Object.keys(Y).forEach(function(y){L.push(Y[y]);});L.sort(function(a,b){return b.y-a.y;});
  return '<p class="muted">Storyteller: '+esc(E.fate.PACE[E.fate.pace()].t)+'. Tension '+E.fate.tension()+' of 100, hard scenes wait above '+E.fate.PACE[E.fate.pace()].max+'.</p>'+L.map(function(q){return '<div class="en-y"><b>'+q.y+'</b><div>'+(q.t!=null?'<i style="width:'+q.t+'%"></i>':'')+'<small>'+[q.t!=null?'tension '+q.t+(q.w?': '+q.w:''):''].concat(q.c,q.n).filter(Boolean).map(esc).join('<br>')+'</small></div></div>';}).join('');}
var PAGES={one:oneHTML,time:timeHTML,year:yearHTML,list:listHTML,world:worldHTML,err:errHTML};
function html(){return '<div class="en-h"><b>🔧 Inspector</b><button id="en-x" aria-label="Close">✕</button></div><div class="en-n">'+[['year','This year'],['time','Time line'],['list','Content'],['world','World'],['err','Errors'+(errs().length+E.problems().length?' '+(errs().length+E.problems().length):'')]].map(function(t){return '<button data-t="'+t[0]+'"'+(UI.tab===t[0]?' class="on"':'')+'>'+t[1]+'</button>';}).join('')+'</div><div class="en-m">'+PAGES[UI.m&&UI.tab==='list'?'one':UI.tab]()+'</div>';}
var box=null;
function draw(){
  box.innerHTML=html();function all(sel,f){Array.prototype.forEach.call(box.querySelectorAll(sel),function(b){b.onclick=function(){f(b);};});}
  all('[data-t]',function(b){UI.tab=b.getAttribute('data-t');UI.m='';PV=null;draw();});all('[data-m]',function(b){UI.m=b.getAttribute('data-m');draw();box.scrollTop=0;});all('[data-one]',function(){UI.m='';draw();});all('[data-stop]',function(){PV=null;draw();});all('#en-try',function(){preview(UI.m);draw();box.scrollTop=0;});all('[data-c]',function(b){try{pvChoose(+b.getAttribute('data-c'),b.getAttribute('data-r')||undefined);}catch(x){PV.bad=x.message;}draw();box.scrollTop=0;});all('[data-s]',function(b){UI.s=b.getAttribute('data-s');draw();});all('[data-k]',function(b){UI.k=b.getAttribute('data-k');draw();});
  all('#en-x',function(){box.close();});all('#en-clear',function(){errs().length=0;errKeep();draw();});
  all('#en-copy',function(b){var t=report(),o=box.querySelector('#en-out');function hand(){o.hidden=false;o.value=t;o.focus();o.select();try{if(document.execCommand('copy'))b.textContent='Copied';}catch(_){}}
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(function(){b.textContent='Copied';},hand);else hand();});
  var q=box.querySelector('#en-q');if(q)q.onchange=function(){UI.q=q.value;draw();};}
function show(t){if(t)UI.tab=t;if(!box){box=document.createElement('dialog');box.id='en-insp';document.body.appendChild(box);}draw();if(!box.open)box.showModal();}
if(on){
  var _mn=menu;menu=function(){_mn.apply(this,arguments);var c=$('m-close'),b=document.createElement('button');b.className='btn';b.id='m-insp';b.textContent='🔧 Inspector';c.parentNode.insertBefore(b,c);b.onclick=function(){$('menu').classList.remove('on');show();};};
  setTimeout(function(){show();},400);}
ENGINE.preview={start:preview,scene:pvScene,choose:pvChoose,stop:function(){PV=null;}};
ENGINE.inspect={one:function(k){UI.tab='list';UI.m=k;var h=html();UI.m='';return h;},show:show,rows:rows,html:function(t){UI.tab=t||UI.tab;return html();},report:report,errors:errs,notes:notes};
})();
