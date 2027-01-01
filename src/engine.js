/* ---------- The content engine (engine.js): one registry for everything that can happen in a life ----------
   New content is data: ENGINE.define(kind, id, data), or ENGINE.pack(name, {kind:{id:data}}) for things that belong together.
   docs/engine.md is the guide for writers. This file holds the core:
     registry and schema check   what is broken is reported and left out; the life goes on without it
     conditions and effects      one language, on top of the scene script of episode.js; episodes, families and beasts can use it too
     moments                     one planner per year: which scene comes when, one at a time, no two big things in one year
     world and memory            lasting facts with consequences years later; what the family remembers, for the heirs
   engine-world.js adds people by role, reasons, deeds and rumours, the storyteller, rules, acts, parts and follow-ups; engine-kinds.js holds the kinds of content, engine-inspect.js the adapters to the older systems and the hidden page (?debug=1).
   State S.en = {v, cur, off, big, small, last, d:{moment:year}, n:{moment:times offered}, t:{story:{st,y,x}}, f:{'entry.flag':year}, q, w:{world:{y,s}},
     seq:{text:[n,when]}, sw:{'entry.scene.part':year}, soon:[{k,w,y}], due:[{y,x,w,id}], sc:{name:person}, rl:{person:[reason]}, h:[deed], tl:[[year,tension]], yr:[what was chosen and why],
     pr:{price:{y,n,d,c}}, tr:{trial:{r,y}}, path:{id:steps}, line:[family memories], kn:{person:what they remember of your parent}}.
   Everything random is a hash of the life and the year, so a reload never rolls again. Simulated lives (HEADLESS) see no scene unless SL_EN_MANUAL is set. */
var ENGINE=(function(){
  'use strict';
  var KINDS={},KORD=[],REG={},PEND=[],PROB=[],CONDS={},FXS={},WORDS={},ROLES={},SRC=[],TYPES={},BATCH={},sealed=false,EP=EPISODE;
  var SLOT_AUTO=EP.AUTO,FIX_WORDS=['S','V','v','kagename','kid','son','bro','nature','clan','age'],P_WORDS=['n','call','he','him','his','son','bro','boy','hers','himself'];

  /* ---- names: people write "uchiha", the game says clan_uchiha ---- */
  var PRE={clan:'clan_',village:'village_',person:'char_',blood:'kg_',beast:''};
  function bare(s){return String(s).replace(/^(clan|char|kg|st|tq|village)_/,'');}
  function full(type,s){s=String(s);if(type==='clan'&&s==='clanless')return s;var p=PRE[type]||'';return s.indexOf(p)===0?s:p+s;}
  var NIDX=null;
  function nodes(){
    if(NIDX)return NIDX;NIDX={id:{},t:{}};
    function put(n){if(!NIDX.id[n.id])NIDX.id[n.id]=n;(n.technique_ids||[]).forEach(function(t){if(!NIDX.t[t]&&!n.tc)NIDX.t[t]=n;});}
    D.clans.forEach(function(c){(c.nodes||[]).forEach(put);});OPEN_NODES.forEach(put);return NIDX;}
  function tech(ref){ // a technique by any of its names: the id in D.techs, or null
    if(D.techs[ref])return ref;if(D.techs['tq_'+ref])return 'tq_'+ref;
    var n=nodes().id[ref]||nodes().id['st_'+ref];return n&&n.technique_ids&&n.technique_ids[0]||null;}
  var EXISTS={
    clan:function(s){return !!CLAN[full('clan',s)];},village:function(s){return !!VILLAGES[full('village',s)];},person:function(s){return !!CHAR[full('person',s)];},
    blood:function(s){return !!D.kgs[full('blood',s)];},tech:function(s){return !!tech(s);},stat:function(s){return STATS.indexOf(s)>=0;},rank:function(s){return RANK_IDX[s]!=null;},
    crisis:function(s){return !!(window.CRISIS&&CRISIS.defs[s]);},beast:function(s){return !!BJ_D[s];}};
  var AS={clan:'clan',person:'person',blood:'bloodline',tech:'technique',world:'worldchange',beast:'beast'};   // a name may also belong to an entry of the same pack

  /* ---- state ---- */
  function st(){
    if(!S)return null;var e=S.en;if(MEMO&&MEMO.st&&MEMO.st===e)return e;if(!e||typeof e!=='object'||Array.isArray(e))e=S.en={};e.v=1;
    ['d','n','t','f','q','w','pr','tr','path','kn','seq','sw','sc','rl'].forEach(function(k){if(!e[k]||typeof e[k]!=='object'||Array.isArray(e[k]))e[k]={};});
    ['line','soon','due','h','tl','yr'].forEach(function(k){if(!Array.isArray(e[k]))e[k]=[];});
    if(e.cur){var m=find(e.cur.k),s=m&&script0(m.d).s;if(!m)e.cur=null;else if(!s[e.cur.n])e.cur.n=script0(m.d).start;}  // the page may have been updated in the middle of a scene
    return e;}
  function script0(d){return EP.script(d);}
  function seed(){return S.name+'|'+S.by+'|'+S.clan+'|'+(S.lineage||'')+'|'+(S.gen||1);}
  function roll(s){return EP.hash(seed()+'|'+s)%1000/1000;}
  /* the dice of a scene in a year: the same life, year and scene always give the same number */
  function yearDice(y){return EP.hash(seed()+'|'+y);}
  function dice(Y,m,salt){var h=Math.imul((m.h||(m.h=EP.hash(m.k)|1))^Y^salt,2246822507);h^=h>>>13;h=Math.imul(h,3266489909);h^=h>>>16;return (h>>>0)%1000/1000;}
  function manual(){return !HEADLESS||!!window.SL_EN_MANUAL;}

  /* ---- errors that would otherwise vanish: tools/bundle.py puts SLERR into every catch block of the game ---- */
  function err(e,where){if(window.SLERR)window.SLERR(e,where||'engine');}

  /* ==== registry ==== */
  function kind(name,o){
    if(KINDS[name])throw Error('ENGINE.kind: "'+name+'" exists already');
    KINDS[name]=Object.assign({name:name,title:name,fields:{},order:50},o);KORD.push(name);KORD.sort(function(a,b){return KINDS[a].order-KINDS[b].order;});REG[name]=REG[name]||{};return KINDS[name];}
  function define(k,id,data){PEND.push({kind:k,id:id,data:data,src:'game'});return sealed?flush():[];}
  function pack(name,map){Object.keys(map).forEach(function(k){Object.keys(map[k]).forEach(function(id){PEND.push({kind:k,id:id,data:map[k][id],src:name});});});return sealed?flush():[];}
  function seal(){if(!sealed){sealed=true;NIDX=null;flush();}return PROB;}
  function get(k,id){return REG[k]&&(REG[k][id]||REG[k][bare(id)])||null;}
  function list(k){return Object.keys(REG[k]||{}).map(function(i){return REG[k][i];});}
  /* everything that was defined since the last time: checked together, so that the parts of a pack may point at each other */
  function flush(){
    var L=PEND,out=[],by={};PEND=[];BATCH=by;
    L.forEach(function(en){
      en.bad=[];en.deps=[];
      if(!KINDS[en.kind])return en.bad.push({f:'',m:'there is no kind "'+en.kind+'". Kinds: '+KORD.join(', ')});
      if(!/^[a-z][a-z0-9_]*$/.test(String(en.id)))en.bad.push({f:'id',m:'an id has only small letters, digits and _ : "'+en.id+'"'});
      if(/^(clan|char|kg|st|tq)_/.test(String(en.id)))en.id=bare(en.id);
      var u=en.kind+'|'+en.id;if(by[u]||get(en.kind,en.id))en.bad.push({f:'id',m:'is defined twice'});else if(KINDS[en.kind].scenes&&CONDS[en.id])en.bad.push({f:'id',m:'"'+en.id+'" is a condition already'});else by[u]=en;});
    L.forEach(function(en){if(en.kind==='role'&&/^[a-z]\w*$/.test(en.id))name(en.id);if(en.data&&typeof en.data==='object')JSON.stringify(en.data,function(_,v){if(typeof v==='string')v.replace(/(?:^|[;\s])as:\w+=([a-z]\w*)/g,function(_,n){name(n);});return v;});});
    L.forEach(function(en){if(KINDS[en.kind])try{check(en);}catch(x){en.bad.push({f:'',m:'could not be read: '+x.message});}});
    for(var more=true;more;){more=false;L.forEach(function(en){ // whoever points at something broken is left out as well
      if(en.bad.length)return;en.deps.forEach(function(d){
        var n=AS[d.t]||d.t,o=EXISTS[d.t]&&EXISTS[d.t](d.id)||REG[n]&&REG[n][bare(d.id)],b=by[n+'|'+bare(d.id)];
        if(!o&&!(b&&!b.bad.length)){en.bad.push({f:d.f,m:(b?'points at a broken '+n:'there is no '+d.t)+' "'+d.id+'"'});more=true;}});});}
    KORD.forEach(function(k){L.forEach(function(en){
      if(en.kind!==k||en.bad.length)return;
      try{var no=KINDS[k].setup&&KINDS[k].setup(en);if(typeof no==='string')en.bad.push({f:'',m:no});else REG[k][en.id]=en;}catch(x){en.bad.push({f:'',m:'could not be set up: '+x.message});if(window.SL_DEBUG)throw x;}});});
    L.forEach(function(en){en.bad.forEach(function(b){out.push({kind:en.kind,id:en.id,src:en.src,f:b.f,m:b.m});});});
    PROB=PROB.concat(out);MOM=null;NIDX=null;
    if(out.length&&typeof console!=='undefined'&&console.error&&!window.SL_EN_QUIET)console.error('ENGINE left out:\n'+out.map(say).join('\n'));
    return out;}
  function say(p){return p.kind+' '+p.id+(p.f?' · '+p.f:'')+': '+p.m;}

  /* ==== schema ====
     A field is 'type', 'type!' (needed) or {t:type, d:default}. Types: str text int num bool years ages cond fx script scene scenes map any list
     and the names of things: clan village person blood tech stat rank crisis beast world, or the name of any kind; 'list:tech' is a list of them. */
  function check(en){
    var K=KINDS[en.kind],d=en.data;if(!d||typeof d!=='object'||Array.isArray(d))return en.bad.push({f:'',m:'the data must be an object {…}'});
    en.data=d=Object.assign({},d);
    var env=en.env=envOf(en);
    fields(en,d,K.fields,'',env);if(K.check)K.check(en,function(f,m){en.bad.push({f:f,m:m});},env);}
  function fields(en,d,F,at,env){
    Object.keys(d).forEach(function(k){if(!F[k])en.bad.push({f:at+k,m:'unknown field. Known: '+Object.keys(F).join(', ')});});
    Object.keys(F).forEach(function(k){
      var f=F[k],t=typeof f==='string'?f:f.t,need=/!$/.test(t);t=t.replace(/!$/,'');
      if(d[k]==null){if(need)en.bad.push({f:at+k,m:'is missing'});else if(typeof f==='object'&&'d' in f)d[k]=f.d;return;}
      value(en,d,k,t,at+k,env);});}
  function value(en,o,k,t,at,env){
    var v=o[k],bad=function(m){en.bad.push({f:at,m:m});};
    if(t.indexOf('list:')===0){if(!Array.isArray(v))return bad('must be a list […]');o[k]=v=v.slice();v.forEach(function(_,i){value(en,v,i,t.slice(5),at+'['+(i+1)+']',env);});return;}
    if(t.indexOf('enum:')===0){if(t.slice(5).split('|').indexOf(v)<0)bad('must be one of '+t.slice(5).split('|').join(', '));return;}
    if(TYPES[t])return TYPES[t](v,{en:en,bad:bad,at:at,env:env,o:o,k:k});
    if(EXISTS[t]||AS[t]||KINDS[t]){if(typeof v!=='string')return bad('must be the name of a '+t);en.deps.push({t:t,id:v,f:at});if(PRE[t]!=null)o[k]=full(t,v);return;}
    throw Error('schema of '+en.kind+': unknown type '+t);}
  function pair(v,c,lo,hi){
    if(!Array.isArray(v)||v.length!==2||!v.every(function(x){return typeof x==='number'&&x===x;}))return c.bad('must be two numbers [from, to]');
    if(v[0]>v[1])c.bad('from '+v[0]+' to '+v[1]+' never comes');else if(v[0]<lo||v[1]>hi)c.bad('must lie between '+lo+' and '+hi);}
  Object.assign(TYPES,{
    any:function(){},
    str:function(v,c){if(typeof v!=='string'||!v.trim())c.bad('must be a text');},
    text:function(v,c){if(typeof v!=='string'||!v.trim())return c.bad('must be a text');words(v,c.env,{},c.bad);},
    int:function(v,c){if(!Number.isInteger(v))c.bad('must be a whole number');},
    num:function(v,c){if(typeof v!=='number'||v!==v)c.bad('must be a number');},
    share:function(v,c){if(typeof v!=='number'||!(v>=0&&v<=1))c.bad('must be a share between 0 and 1');},
    bool:function(v,c){if(typeof v!=='boolean'&&v!==1&&v!==0)c.bad('must be true or false');},
    map:function(v,c){if(!v||typeof v!=='object'||Array.isArray(v))c.bad('must be an object {…}');},
    list:function(v,c){if(!Array.isArray(v))c.bad('must be a list […]');},
    years:function(v,c){pair(v,c,-60,400);},ages:function(v,c){pair(v,c,0,200);},
    cond:function(v,c){if(typeof v==='function')return;if(typeof v!=='string')return c.bad('must be a condition');cond(v,c.env,c.bad);},
    fx:function(v,c){if(!Array.isArray(v))return c.bad('must be a list of effects');v.forEach(function(x){effect(x,c.env,c.bad);});},
    scene:function(v,c){c.o[c.k]=scene1(v,c,1);},
    scenes:function(v,c){if(!Array.isArray(v)||!v.length)return c.bad('must be a list of scenes');c.o[c.k]=v.map(function(x,i){return scene1(x,c,i+1);});
      var ids={};c.o[c.k].forEach(function(x){if(x&&x.id){if(ids[x.id])c.bad('two scenes are called '+x.id);ids[x.id]=1;}});}});
  TYPES.weights=function(v,c){ // [[condition, +n or 'x2'], …]
    if(!Array.isArray(v))return c.bad('must be a list [[condition, 20], [condition, "x2"]]');v.forEach(function(w,i){if(!Array.isArray(w)||w.length!==2||typeof w[0]!=='string'||!(typeof w[1]==='number'||/^x\d+(\.\d+)?$/.test(w[1])))return c.bad('entry '+(i+1)+' must be [condition, 20] or [condition, "x2"]');cond(w[0],c.env,c.bad);});};
  var SCENE={id:'str',t:'text!',i:'str',p:'text',d:'text',a:'ages',yr:'years',when:'cond',w:'map',ages:'map',b:'str!',chance:'share',gap:'int',again:'int',asks:'int',pr:'int',weight:'weights',mood:'enum:hard|soft|plain',call:'bool',big:'bool',now:'bool',auto:'fx',miss:'fx'};
  function scene1(v,c,n){
    if(!v||typeof v!=='object'){c.bad('scene '+n+' must be an object {…}');return v;}
    v=Object.assign({id:'s'+n},v);if(v._s)delete v._s;var env=Object.assign({},c.env,{slots:Object.assign({},c.env.slots),sure:Object.assign({},c.env.sure)}),at=c.at+(c.at.slice(-1)===']'?'':'.')+v.id+'.';
    if(!/^\w+$/.test(v.id))c.bad('a scene id has only letters, digits and _');
    if(typeof v.when==='string')env.sure=surely(v.when,env.sure);
    Object.keys(v.w||{}).forEach(function(k){if(/^[SV]$/.test(k))c.en.bad.push({f:at+'w.'+k,m:'{'+k+'} is '+(k==='S'?'the player':'the village')+' already, take another letter'});role(v.w[k],v,k,{bad:function(m){c.en.bad.push({f:at+'w.'+k,m:m});},en:c.en,at:at+'w.'+k});if(/^~/.test(v.w[k])||v.w[k]&&v.w[k].maybe)env.slots[k]=1;else env.sure[k]=env.slots[k]=1;});
    fields(c.en,v,Object.assign({},SCENE,KINDS[c.en.kind].scene),at,env);
    if(typeof v.b==='string')script(v,env,function(s,m){c.en.bad.push({f:at+(s||'b'),m:m});});
    return v;}
  /* who may stand in a slot: parent mother father sib partner kid sensei mate friend foe lost, a person of the series, or a role somebody registered */
  var SPEC=['parent','mother','father','sib','partner','kid','sensei','mate','friend','foe','lost'];
  function role(s,d,slot,c){
    if(s&&typeof s==='object')return ENGINE.checkRole(s,c,envOf(c.en));
    if(typeof s!=='string')return c.bad('must say who');var r=s.replace(/^~/,'');if(SPEC.indexOf(r)>=0||ROLES[r]||BATCH['role|'+r]||ENGINE.isScope(r))return;
    c.en.deps.push({t:'person',id:r,f:c.at});
    if(d.yr&&!/^~/.test(s)){var id=full('person',r),q=BATCH['person|'+bare(r)],t=TL[id]||(q&&[q.data.born,q.data.dies||999]);if(t&&(t[1]<d.yr[0]||t[0]>d.yr[1]))c.bad(r+' lives from '+t[0]+' to '+t[1]+', so this scene can never happen');}}

  /* names for people that work everywhere (engine-world.js): me, father, leader …, and whoever content has named with as: */
  var NAMES={},SCOPE={};
  function name(n,f){if(NAMES[n])return;NAMES[n]=1;Object.defineProperty(SCOPE,n,{get:function(){var p=once('s'+n,function(){return (f?f():ENGINE.named(n))||null;});return p&&p.ok?p:undefined;},enumerable:false});}
  /* while the planner looks at one year nothing changes, so nobody has to be looked up twice */
  var MEMO=null;
  function once(k,f){if(!MEMO)return f();var v=MEMO[k];return v===undefined?MEMO[k]=f():v;}
  function folk(w){return Object.assign(Object.create(SCOPE),once('w'+(w?JSON.stringify(w):'{}'),function(){return EP.people(w||{});}));}
  /* what a script of this entry may talk about */
  function envOf(en){
    var env={en:en,slots:{},sure:{},flags:{},q:{}};SLOT_AUTO.forEach(function(k){env.slots[k]=1;});Object.keys(NAMES).forEach(function(k){env.slots[k]=1;});env.sure.me=1;env.slots.me=1;
    (function dig(o,n){if(!o||typeof o!=='object'||n>6)return;Object.keys(o).forEach(function(k){var v=o[k];
      if(typeof v==='string'){String(v).replace(/(?:^|[;\s])keep:([\w ]+?)(?=\s*(?:;|$|\n))/g,function(_,a){a.split(' ').forEach(function(f){env.flags[f]=1;});});v.replace(/(?:^|[;\s])q:(\w+)=/g,function(_,a){env.q[a]=1;});v.replace(/(?:^|[;\s])end:(\w+)/g,function(_,a){env.flags['end_'+a]=1;});}
      else dig(v,n+1);});})(en.data,0);
    Object.keys(env.flags).forEach(function(f){if(CONDS[f]||EP.BASE[f]||SLOT_AUTO.indexOf(f)>=0)en.bad.push({f:'keep:'+f,m:'the word already means something else, take another one'});});
    if(KINDS[en.kind].env)KINDS[en.kind].env(en,env);return env;}
  function atoms(s){return s.split('/').map(function(g){return g.split('&');});}
  /* entries with this name, of any kind, and what they set and hold */
  function entries(id){id=bare(id);return KORD.map(function(k){return get(k,id)||BATCH&&BATCH[k+'|'+id];}).filter(function(o){return o&&o.data;});}
  function keeps(o,f){return /^(miss|half)\d+$/.test(f)||new RegExp('keep:[\\w ]*\\b'+f+'\\b'+(/^end_/.test(f)?'|end:'+f.slice(4)+'\\b':'')).test(JSON.stringify(o.data));}
  function sceneIn(o,id){var K=KINDS[o.kind],L;if(!K.scenes)return false;try{L=K.scenes(o)||[];}catch(_){return false;}return L.some(function(d,i){return d&&(d.id==null?'s'+(i+1):d.id)===id;});}
  function cond(s,env,bad){
    atoms(s).forEach(function(g){g.forEach(function(k){
      var a=k.replace(/^!/,'');if(a.indexOf('$')>=0&&env.open)return;if(!/^\w+(\.\w+)*$/.test(a))return bad('condition "'+s+'" can’t be read near "'+k+'"');
      if(EP.BASE[a])return;var p=a.split('.'),c=CONDS[p[0]],ru=ENGINE.rule(p[0]);
      if(env.slots[p[0]]&&p.length>1&&ENGINE.PERSON[p[1]]){var pw=args(ENGINE.PERSON[p[1]].args||'',p.slice(2),env);if(pw)bad('condition "'+a+'": '+pw);return;}
      if(env.open&&/^[A-Z]/.test(p[0]))return;
      if(ru&&!c){env.en.deps.push({t:'rule',id:p[0],f:'condition'});if(env.deep>8)return bad('the rule "'+p[0]+'" uses itself');cond(ENGINE.fill(ru.if,p.slice(1)),Object.assign({},env,{deep:(env.deep||0)+1}),bad);return;}
      if(c&&!(NAMES[p[0]]&&p.length>1)){var w=c.check?c.check(p.slice(1),env):args(c.args||'',p.slice(1),env);if(w)bad('condition "'+a+'": '+w);return;}
      if(/^a\d+$/.test(a)||env.flags[a]||env.slots[a]||/^(miss|half)\d+$/.test(a))return;
      if(/^v_\w+$/.test(a)){if(!VILLAGES['village_'+a.slice(2)])bad('there is no village "'+a.slice(2)+'"');return;}
      if(p.length===2&&env.slots[p[0]]&&EP.PROP[p[1]])return;if(p[0]==='q'&&env.q[p[1]])return;
      if(p.length===2&&EP.T[p[0]])return;                                                   // a flag of an episode
      if(p.length===2&&entries(p[0]).length){if(!entries(p[0]).some(function(o){return keeps(o,p[1]);}))bad('"'+p[0]+'" never does keep:'+p[1]);return;}
      if(env.tag&&env.tag(a))return;
      bad('unknown condition "'+a+'"');});});}
  /* args: 'person int?' says what comes after the dots */
  function args(spec,L,env){
    var A=spec.split(' ').filter(Boolean),i,t,opt;
    for(i=0;i<A.length;i++){t=A[i].replace('?','');opt=/\?$/.test(A[i]);if(t==='rest'){if(!L[i])return 'needs a name';return '';}
      if(L[i]==null||L[i]==='')return opt?'':'needs a '+t+' after the dot';
      if(t==='int'){if(!/^m?\d+$/.test(L[i]))return '"'+L[i]+'" is not a number';}
      else if(t==='word'){if(!/^\w+$/.test(L[i]))return '"'+L[i]+'" is not a word';}
      else if(t==='person'&&(env.slots[L[i]]||env.open&&/^[A-Z$]/.test(L[i])))continue;
      else if(EXISTS[t]||KINDS[AS[t]||t]){if(STATIC[t]){if(!EXISTS[t](L[i]))return 'there is no '+t+' "'+L[i]+'"';}else env.en.deps.push({t:t,id:L[i],f:'condition/effect'});}
      else throw Error('unknown argument type '+t);}
    return L.length>A.length?'too much after the dots':'';}
  var STATIC={village:1,stat:1,rank:1};
  function num(s){return s==null?null:s.charAt(0)==='m'?-+s.slice(1):+s;}
  function surely(c,base){ // which slots are filled for certain when this condition holds
    var out=Object.assign({},base),G=atoms(c).map(function(g){var o={};g.forEach(function(k){if(k.charAt(0)!=='!')o[k.split('.')[0]]=1;});return o;});
    Object.keys(G[0]).forEach(function(k){if(G.every(function(o){return o[k];}))out[k]=1;});return out;}
  function words(s,env,sure,bad,inner){
    if(env.open)s=s.replace(/\{\^?\$\d[^}]*\}/g,'');
    sure=Object.assign({},env.sure,sure);var i=0,j,n;
    while(i<s.length){var ch=s.charAt(i);
      if(ch===']'||ch==='}')return bad('a "'+ch+'" too many in “'+s.slice(0,50)+'…”');
      if(ch==='{'){j=s.indexOf('}',i);if(j<0)return bad('a "{" is never closed');var w=s.slice(i+1,j);word(w,env,sure,bad);
        if(/^\w+(\.(n|he|his|son|boy))?$/.test(w)&&FIX_WORDS.indexOf(w)<0&&env.slots[w.split('.')[0]]&&(i?/[.!?…]\s+$/.test(s.slice(0,i)):!inner))bad('{'+w+'} begins a sentence: write {^'+w+'}, because it may say “your father”');i=j+1;continue;}
      if(ch==='['){for(j=i+1,n=1;j<s.length&&n;j++){if(s.charAt(j)==='[')n++;else if(s.charAt(j)===']')n--;}if(n)return bad('a "[" is never closed in “'+s.slice(i,i+50)+'…”');
        alts(s.slice(i+1,j-1),env,sure,bad);i=j;continue;}
      i++;}}
  function alts(s,env,sure,bad){
    var L=[],d=0,a='',i;for(i=0;i<s.length;i++){var c=s.charAt(i);if(c==='[')d++;if(c===']')d--;if(c==='|'&&!d){L.push(a);a='';}else a+=c;}L.push(a);
    if(/^(seq|cycle|mix):/.test(L[0])){if(/\[/.test(s))bad('no brackets inside [seq:…], [cycle:…] or [mix:…]');if(L.length<2)bad('[seq:…] needs at least two texts');L[0]=L[0].replace(/^\w+:/,'');L.forEach(function(x){words(x,env,sure,bad,1);});return;}
    L.forEach(function(x){var m=/^([!\w.&\/$]+):(?!\/)/.exec(x);if(!m)return words(x,env,sure,bad,1);
      cond(m[1],env,bad);words(x.slice(m[0].length),env,surely(m[1],sure),bad,1);var no=/^!(\w+)$/.exec(m[1]);if(no)sure=Object.assign({},sure,surely(no[1],{}));});}
  function word(k,env,sure,bad){
    k=k.replace(/^\^/,'');if(FIX_WORDS.indexOf(k)>=0)return;var m;
    if((m=/^ago:([\w.]+)$/.exec(k))){if(m[1].indexOf('.')<0&&!env.flags[m[1]])bad('{'+k+'}: nothing keeps "'+m[1]+'"');return;}
    if((m=/^q:(\w+)$/.exec(k))){if(!env.q[m[1]])bad('{'+k+'}: nobody says "'+m[1]+'"');return;}
    m=/^(\w+):?(.*)$/.exec(k);if(m&&WORDS[m[1]]&&!(env.slots[m[1]]&&!m[2])){var w=WORDS[m[1]].check?WORDS[m[1]].check(m[2],env):args(WORDS[m[1]].args||'',m[2]?[m[2]]:[],env);if(w)bad('{'+k+'} '+w);return;}
    if((m=/^(\w+)~(\w+)$/.exec(k))&&!EP.VOICE[m[2]])return bad('{'+k+'}: no such line. Known: '+Object.keys(EP.VOICE).join(', '));
    m=/^(\w+)(?:\.(\w+)|~\w+)?$/.exec(k);if(!m)return bad('{'+k+'} can’t be read');if(env.open&&/^[A-Z]/.test(m[1]))return;
    if(env.word&&env.word(k))return;
    if(!env.slots[m[1]])return bad('{'+k+'}: nobody is called '+m[1]+' here');
    if(m[2]&&P_WORDS.indexOf(m[2].toLowerCase())<0)return bad('{'+k+'}: unknown ending. Known: '+P_WORDS.join(', '));
    if(!sure[m[1]])bad('{'+k+'}: perhaps there is nobody. Write ['+m[1]+':…] around it');}

  /* effects of the scene script (episode.js), and which words they need */
  var OLD=[[/^bond:(@?\w+)[+-]\d+$/,'who'],[/^happy[+-]\d+$/],[/^(trauma|heal)\+\d+$/],[/^hp[+-]\d+$/],[/^xp\+\d+$/],[/^ryo[+-]\d+$/],[/^rep[+-]\d+$/],[/^stat:(\w+)\+\d+$/,'stat'],[/^keep:([\w ]+)$/],
    [/^q:\w+=(.+)$/,'text'],[/^mem:(@?\w+)=(.+)$/,'who','text'],[/^item:([^=]+)=(.+)$/,'text','text'],[/^drop:.+$/],[/^log:(.+)$/,'text'],[/^end:\w+$/],[/^do:(\w+)$/,'hook'],[/^fight:([^|]+)(?:\|(?:spar)?)?(?:\|[DCBAS])?$/],[/^test:(\w+)\|\d+$/,'stat'],[/^vote:\w+$/],[/^will:\d+$/]];
  var OLDN=['bond','happy','trauma','heal','hp','xp','ryo','rep','stat','keep','q','mem','item','drop','log','end','do','fight','test','vote','will'];
  function fxp(x){var m=/^([a-z]+)(?::([\s\S]*)|([+-]\d+))?$/.exec(x);return m?{n:m[1],a:m[3]!=null?m[3]:m[2]!=null?m[2]:''}:null;}
  function effect(x,env,bad){
    if(typeof x!=='string')return bad('an effect must be a text');if(env.open&&x.indexOf('$')>=0)return;
    var q=/^\?([^ ?]+)\? ([\s\S]+)$/.exec(x);if(q){if(!/^0?\.\d+$/.test(q[1])){cond(q[1],env,bad);env=Object.assign({},env,{fxsure:Object.assign({},env.fxsure,surely(q[1],{}))});}if(/^(fight|test|vote|will):/.test(q[2]))return bad('effect "'+x+'": a try can’t have a condition, the choice can');return effect(q[2],env,bad);}var p=fxp(x),i,m;
    if(p&&FXS[p.n]){m=FXS[p.n].check?FXS[p.n].check(p.a,env,bad):args2(FXS[p.n].args||'',p.a,env,bad);if(m)bad('effect "'+x+'": '+m);return;}
    if(env.fx&&env.fx(x))return;
    for(i=0;i<OLD.length;i++)if((m=OLD[i][0].exec(x))){
      OLD[i].slice(1).forEach(function(t,j){var v=m[j+1];
        if(t==='who'&&!(v.charAt(0)==='@'?EP.NP[v.slice(1)]:env.slots[v]||env.open&&/^[A-Z]/.test(v)))bad('effect "'+x+'": nobody is called '+v+' here');
        if(t==='stat'&&STATS.indexOf(v)<0)bad('effect "'+x+'": there is no stat '+v);if(t==='hook'&&!EP.HOOKS[v])bad('effect "'+x+'": unknown hook');
        if(t==='text')words(v,env,env.fxsure||{},bad);});return;}
    bad(p&&OLDN.indexOf(p.n)>=0?'effect "'+x+'" can’t be read':'unknown effect "'+x+'"');}
  /* effect arguments: 'person=text', 'blood+int', 'tech' */
  function args2(spec,a,env,bad){
    var m=/^(\w+)?(?:([+=|])(\w+))?$/.exec(spec),L=[a,''];if(!spec)return a?'takes nothing':'';
    if(m[2]){var i=m[2]==='+'?a.search(/[+-]\d+$/):a.indexOf(m[2]);if(i<0)return 'must look like :'+spec;L=[a.slice(0,i),m[2]==='+'?a.slice(i):a.slice(i+1)];}
    if(m[1]){var w=args(m[1],[L[0]],env);if(w)return w;}
    if(m[3]==='text')words(L[1],env,{},bad);else if(m[3]==='int'&&!/^[+-]?\d+$/.test(L[1]))return '"'+L[1]+'" is not a number';return '';}

  /* a script is sound when everything it mentions exists, every scene can be reached, and nobody can get stuck */
  function script(d,env,bad){
    var er=[],s=EP.parse(d.b,er);if(er.length){er.forEach(function(x){bad('b line '+x.ln,x.m);});return;}
    if(!s.order.length)return bad('b','has no scene');Object.defineProperty(d,'_s',{value:s,configurable:true,writable:true});var out={},near={end:1};
    s.order.forEach(function(n){
      var c=s.s[n],ln=c.ln,say=function(m){bad('#'+n+' line '+ln,m);};if(c.who&&!env.slots[c.who])say('nobody is called '+c.who+' here');
      if(!c.p.length)say('has no words');
      c.p.forEach(function(l){ln=l[2];if(l[0])cond(l[0],env,say);words(l[1],env,l[0]?surely(l[0],{}):{},say);});
      ln=c.ln;if(!c.c.length)say('is a dead end: no choice');
      var free=c.c.filter(function(k){return !k.if&&!k.once;}).length||c.c.some(function(k){return c.c.some(function(o){return o.if==='!'+k.if;});});if(c.c.length&&!free)say('may be a dead end: every choice has a condition or is there only once');
      out[n]=[];c.c.forEach(function(k,i){
        var at=function(m){bad('#'+n+' line '+k.ln,m);},sure=k.if?surely(k.if,{}):{};if(k.if)cond(k.if,env,at);
        words(k.t,env,sure,at);if(k.r)words(k.r,env,sure,at);
        [k.to,k.lose].filter(Boolean).forEach(function(t){if(/[\[{]/.test(t)){t.replace(/\w+/g,function(w){if(s.s[w])out[n].push(w);return '';});return;}if(t!=='end'&&!s.s[t])at('leads to "'+t+'", and there is no such scene');else out[n].push(t);});
        var dice=k.fx.filter(function(x){return /^(fight|test|vote|will):/.test(x);}).length;if(k.lose&&dice!==1)at('has two ways on, but no fight:, test:, vote: or will: that decides');if(!k.lose&&dice)at('has a fight:, test:, vote: or will:, but only one way on');
        var e2=Object.assign({},env,{fxsure:sure});k.fx.forEach(function(x){effect(x,e2,at);});});});
    var seen={},q=[s.start];if(d.starts)q=q.concat(d.starts);while(q.length){var n=q.pop();if(seen[n]||n==='end')continue;seen[n]=1;q=q.concat(out[n]||[]);}
    s.order.forEach(function(n){if(!seen[n])bad('#'+n+' line '+s.s[n].ln,'can never be reached');});
    for(var more=true;more;){more=false;s.order.forEach(function(n){if(!near[n]&&out[n].some(function(t){return near[t];})){near[n]=1;more=true;}});}
    s.order.forEach(function(n){if(seen[n]&&!near[n])bad('#'+n+' line '+s.s[n].ln,'goes round in circles and never ends');});}

  /* ==== conditions and effects while the game runs ==== */
  function condition(name,o,fn){if(typeof o==='function')o={fn:o};else if(fn)o=Object.assign({fn:fn},o);if(CONDS[name])throw Error('condition '+name+' exists already');CONDS[name]=o;}
  function effectDef(name,o,fn){if(typeof o==='function')o={fn:o};else if(fn)o=Object.assign({fn:fn},o);if(FXS[name]||OLDN.indexOf(name)>=0)throw Error('effect '+name+' exists already');FXS[name]=o;}
  function wordDef(name,o,fn){if(typeof o==='function')o={fn:o};else if(fn)o=Object.assign({fn:fn},o);WORDS[name]=o;}
  EP.EXT.cond=function(k,C){var p=k.split('.'),c=CONDS[p[0]],q;if(p.length>1&&(NAMES[p[0]]||C.P[p[0]])){if((q=ENGINE.PERSON[p[1]]))return !!(C.P[p[0]]&&q.fn(C.P[p[0]],p.slice(2),C));if(NAMES[p[0]])return C.P[p[0]]?null:false;}
    if(!c&&(q=get('rule',p[0])))return EP.has(ENGINE.fill(q.data.if,p.slice(1)),C);if(!c||EP.T[p[0]]||p.length<2&&/^\w+( |$)/.test(c.args||''))return null;return !!c.fn(p.slice(1),C);}; // a condition that needs a name, without one, is a flag of the story
  EP.EXT.fx=function(x,C,c){var q=/^\?([^ ?]+)\? ([\s\S]+)$/.exec(x);if(q)return (/^0?\.\d+$/.test(q[1])?roll('maybe|'+curYear()+C.th.id+C.scene+x)<+q[1]:EP.has(q[1],C))?EP.apply([q[2]],C,c||{}).join(' · '):'';
    var p=fxp(x),f=p&&FXS[p.n];return f?f.fn(p.a,C,c)||'':null;};
  EP.EXT.tok=function(k,C){var m=/^(\w+):?(.*)$/.exec(k),w=m&&WORDS[m[1]];return w?w.fn(m[2],C):null;};
  function voted(k){var x=k.fx.filter(function(f){return /^vote:/.test(f);})[0];if(x)return ENGINE.vote(x.slice(5));x=k.fx.filter(function(f){return /^will:/.test(f);})[0];return x?ENGINE.will(+x.slice(5)):null;} // hands are counted, not rolled (house.js); a child decides by its trust in you (lineage.js)
  EP.EXT.test=function(k,C){var z=voted(k);if(z)return z.win?'win':'lose';var x=k.fx.filter(function(f){return /^test:/.test(f);})[0];if(!x)return null;var p=odds(x);return roll('test|'+curYear()+'|'+C.th.id+'|'+C.i+'|'+C.scene+'|'+k.t)<p?'win':'lose';};
  EP.EXT.hint=function(k){var z=voted(k);if(z)return z.say||' ('+z.yes+' hands for it, '+z.no+' against)';var x=k.fx.filter(function(f){return /^test:/.test(f);})[0];if(!x)return '';var p=odds(x);return ' ('+(p>=.8?'very likely':p>=.6?'likely':p>=.4?'even odds':p>=.2?'risky':'desperate')+')';};
  function odds(x){var m=/^test:(\w+)\|(\d+)$/.exec(x);return clamp(.5+((S.stats[m[1]]||0)*.75+(S.level||1)*.25-m[2]-(ENGINE.hard?ENGINE.hard():0))/60,.05,.95);}
  /* a context without a scene: for conditions and texts of the yearly machinery */
  function plain(id,w){var P=null,C={th:{id:id||'engine'},E:st(),i:0,scene:'',tag:tagOf};Object.defineProperty(C,'P',{get:function(){return P||(P=folk(w));},enumerable:true});return C;}
  function tagOf(k){var m=/^(\w+)\.(\w+)$/.exec(k);return m&&st().f[k]!=null&&!CONDS[m[1]]?true:null;}
  function test(c,C){if(!c)return true;if(typeof c==='function')return !!c();return EP.has(c,C||plain());}
  function run(fx,C,c){return EP.apply(fx,C||plain(),c||{});}
  function text(s,C){return EP.text(s,C||plain());}
  /* a sequence goes one step further each time its scene is opened anew, never while you look at it */
  EP.EXT.seq=function(how,L,C){
    var e=st(),k=C.th.id+'|'+EP.hash(L.join('|')).toString(36),r=e.seq[k],now=curYear()+'|'+C.scene+'|'+(e.cur&&e.cur.vn||0),n=r?r[0]:-1;
    if(C.scene==='card'){n=Math.max(0,n+(r&&r[1]===now?0:1));}else if(!r||r[1]!==now){n++;e.seq[k]=[n,now];}
    if(how==='seq')return L[Math.min(n,L.length-1)];if(how==='cycle')return L[n%L.length];
    for(var q=0,last=-1,D1;q<=Math.floor(n/L.length);q++){D1=L.map(function(_,i){return i;}).sort(function(a,b){return roll(k+q+'.'+a)-roll(k+q+'.'+b);});if(D1[0]===last&&D1.length>1)D1.push(D1.shift());last=D1[D1.length-1];}
    return L[D1[n%L.length]];};
  EP.EXT.part=function(n){var q=get('part',n)||BATCH['part|'+n];return q&&typeof q.data.b==='string'?q.data.b.replace(/^\n|\n$/g,''):null;};
  /* what is wrong with an effect today: content may have gone since it was planned */
  function sound(x,w){var L=[],env={en:{deps:[],data:{}},slots:Object.assign({me:1},w,NAMES),sure:Object.assign({me:1},w),flags:{},q:{},open:1};effect(x,env,function(m){L.push(m);});env.en.deps.forEach(function(d){var n=AS[d.t]||d.t;if(!(EXISTS[d.t]&&EXISTS[d.t](d.id)||REG[n]&&REG[n][bare(d.id)]))L.push('there is no '+d.t+' "'+d.id+'" any more');});return L[0]||'';}
  /* why a condition doesn't hold: the shortest list of what is missing */
  function lacks(c,C){
    if(!c||test(c,C))return [];if(typeof c==='function')return ['its own rule says no'];C=C||plain();
    return atoms(c).map(function(g){return g.filter(function(k){return !EP.has(k,C);}).map(tell);}).sort(function(a,b){return a.length-b.length;})[0];}
  function tell(k){var no=k.charAt(0)==='!',p=k.replace(/^!/,'').split('.'),c=CONDS[p[0]],ru=!c&&get('rule',p[0]),t=ru&&ru.data.say?ru.data.say:c&&c.say?c.say(p.slice(1)):p.join(' ').replace(/_/g,' ');return (no?'must not be: ':'needs: ')+t;}

  /* ==== moments: every scene of every entry, with everything that decides when it comes ==== */
  var MOM=null;
  function moments(){
    if(MOM)return MOM;MOM=[];MOM.by={};
    KORD.forEach(function(k){if(KINDS[k].scenes)list(k).forEach(function(en){(KINDS[k].scenes(en)||[]).forEach(function(d,i){var m={k:k+'|'+en.id+'|'+d.id,kind:k,en:en,d:d,i:i};m.big=d.big!=null?!!d.big:!!KINDS[k].big;m.g=guard(d.when).concat(k==='trial'||k==='event'||k==='story'&&!i?guard(en.data.when):[]);MOM.push(m);MOM.by[m.k]=m;});});});
    MOM.age=[];return MOM;}
  /* the parts of a condition that can be asked without looking at anybody: most of a big library drops out here */
  function guard(c){
    if(typeof c!=='string'||c.indexOf('/')>=0)return [];
    return c.split('&').map(function(a){var p=a.split('.');return p[0]==='clan'&&p[1]?['clan',full('clan',p[1])]:p[0]==='village'&&p[1]?['village',full('village',p[1])]:p[0]==='year'&&p[1]?['y',num(p[1]),p[2]==null?999:num(p[2])]:p[0]==='age'&&p[1]?['a',+p[1],p[2]==null?999:+p[2]]:null;}).filter(Boolean);}
  function near(age){var M=moments(),k=age+S.clan+S.village;return M.age[k]||(M.age[k]=M.filter(function(m){return (!m.d.a||age>=m.d.a[0]&&age<=m.d.a[1])&&m.g.every(function(g){return g[0]==='y'||(g[0]==='a'?age>=g[1]&&age<=g[2]:S[g[0]]===g[1]);});}));}
  function fits(m,y){return m.g.every(function(g){return g[0]==='y'?y>=g[1]&&y<=g[2]:g[0]==='a'?S.age>=g[1]&&S.age<=g[2]:S[g[0]]===g[1];});}
  function find(k){return moments().by[k]||null;}
  function ctx(m,w,sc){
    return {th:{id:m.en.id},E:st(),i:m.i,m:m,scene:sc||'card',P:folk(w),tag:tagOf};}
  function maybe(w){return typeof w==='string'?/^~/.test(w):!!w.maybe;}
  function who(w){return typeof w==='string'?w.replace(/^~/,''):w.name||'';}
  /* everything that decides about a scene, one line each: [holds, what] */
  function explain(k){
    var m=find(k),e=st(),y=curYear(),d,L=[],b,h,C,w;if(!m)return L;d=m.d;function add(ok,t){L.push([!!ok,t]);}
    b=frozen();add(!b,b||'the year is free for scenes');b=KINDS[m.kind].block?KINDS[m.kind].block(m.en,m,e):'';add(!b,b||KINDS[m.kind].title.toLowerCase()+' is ready for it');
    if(d.call)add(called(e,k),'called by another scene');b=e.d[k];add(b==null||d.again&&y-b>=d.again,b==null?'not played yet':'played in year '+b+(d.again?', again after '+d.again+' years':''));if(e.n[k])add(d.again||e.n[k]<(d.asks||3),'let go by '+e.n[k]+' of '+(d.asks||3)+' times');
    if(d.a)add(S.age>=d.a[0]&&S.age<=d.a[1],'age '+d.a.join(' to ')+' (you are '+S.age+')');if(d.yr)add(y>=d.yr[0]&&y<=d.yr[1],'year '+d.yr.join(' to ')+' (it is '+y+')');
    Object.keys(d.w||{}).forEach(function(s){var q={w:{}},r,p;q.w[s]=d.w[s];q.ages=d.ages;r=cast(q);p=r&&r[s]&&EP.person(r[s]);add(r,s+': '+(bare(who(d.w[s]))||'by description')+(p?' = '+p.name:maybe(d.w[s])?' = nobody, and that’s all right':' = nobody'));});
    w=cast(d)||{};if(typeof d.when==='string'){C=plain(m.en.id,w);C.m=m;d.when.split('/').forEach(function(g,i,G){g.split('&').forEach(function(a){var ok=EP.has(a,C);add(ok,(G.length>1?'way '+(i+1)+': ':'')+(ok?a:tell(a)));});});}
    var ch=d.chance!=null?d.chance:KINDS[m.kind].chance!=null?KINDS[m.kind].chance:1;if(ch<1)add(dice(yearDice(y),m,1)<ch,'chance '+Math.round(ch*100)+' in 100');h=hold(m,y,e);add(!h,h?'waits: '+h:'nothing bigger in the way');L.push([true,'weight '+Math.round(weigh(m,y,e,yearDice(y)))]);return L;}
  function cast(d,old){ // the people of a scene, or null when one of them can't be there
    var out={},P=[],W=d.w||{};if(!d.w)return out;
    return Object.keys(W).every(function(k){
      var opt=maybe(W[k]),s=who(W[k]),q=typeof W[k]==='object'?W[k]:null,ro=q?null:get('role',s),r=d.ages&&d.ages[k],p=null;if(ro)q=ro.data;
      function fits(x){return x&&x.name&&(s==='lost'?!x.alive:x.ok)&&(!r||x.age>=r[0]&&x.age<=r[1])&&!P.some(function(q){return q.ref===x.ref||q.n===x.n||x.cid&&q.cid===x.cid;})&&x.n!==S.name;}
      if(old&&old[k]){p=EP.person(old[k]);if(!fits(p))p=null;}
      if(!p&&(q||NAMES[s]&&SPEC.indexOf(s)<0)){p=(q?ENGINE.pick(q,fits):[ENGINE.named(s,1)].filter(fits))[0]||null;}
      else if(!p){var L=SPEC.indexOf(s)>=0?once('c'+s+(r||''),function(){return EP.cands(s,r);}):ROLES[s]?ROLES[s](d).map(function(x){return typeof x==='string'?EP.person(x):x;}):[EP.person(refOf(full('person',s)))];
        p=L.filter(fits).sort(function(a,b){return EP.hash(seed()+k+a.ref)-EP.hash(seed()+k+b.ref);})[0];}
      if(p){out[k]=p.ref;P.push(p);}return p||opt;})?out:null;}
  function refOf(id){var f=(S.family||[]).filter(function(x){return x.charId===id;})[0];if(f)return 'fam:'+f.id;if(S.partner&&S.partner.charId===id)return 'par:'+(S.partner.id||id);return 'npc:'+id;}
  /* '' when it can be played now, otherwise the reason */
  function why(m,y,look,quick,w0){
    var e=st(),d=m.d,K=KINDS[m.kind],r;y=y==null?curYear():y;if(d.call&&!called(e,m.k))return 'comes only when another scene calls it';
    if((r=K.block?K.block(m.en,m,e):''))return r;
    var dn=e.d[m.k];if(dn!=null&&!(d.again&&y-dn>=d.again))return d.again?'came in year '+dn+', again from '+(dn+d.again):'was played in year '+dn;
    if((e.n[m.k]||0)>=(d.asks||3)&&!d.again)return 'you let it pass '+e.n[m.k]+' times';
    if(d.a&&S.age<d.a[0])return 'from age '+d.a[0];if(d.a&&S.age>d.a[1])return 'only until age '+d.a[1];
    if(d.yr&&y<d.yr[0])return 'not before year '+d.yr[0];if(d.yr&&y>d.yr[1])return 'year '+d.yr[1]+' is over';
    if(!quick||!fits(m,y))quick=0;var w=d.w?cast(d,w0):{},C;if(d.when){C=plain(m.en.id,w);C.m=m;if(!test(d.when,C))return quick?'no':lacks(d.when,C).join(', ');}
    if(!w)return quick?'no':'somebody who belongs in it isn’t there: '+Object.keys(d.w).filter(function(k){var q={w:{}};q.w[k]=d.w[k];q.ages=d.ages;return !cast(q);}).map(function(k){return bare(who(d.w[k])||k);}).join(', ');
    var ch=d.chance!=null?d.chance:K.chance!=null?K.chance:1;if(!look&&ch<1&&!called(e,m.k)&&!(e.off&&e.off.y===y&&e.off.k===m.k)&&dice(yearDice(y),m,1)>=ch)return 'possible, but not this year (chance '+Math.round(ch*100)+' in 100)';
    return '';}
  function frozen(){
    if(!S||!S.alive)return 'no life is running';if(S.crisis&&S.crisis.active)return 'a historical event is running';if(S.rogue&&S.rogue.active)return 'you live as a missing-nin';
    if(window.AO&&AO.pending())return 'a battle is waiting';if(window.TRAIN&&TRAIN.away())return 'you are on the road with your master';return '';}
  function called(e,k){return e.soon.filter(function(s){return s.k===k;})[0]||null;}
  function big(m){return m.big;}
  /* something big from one of the other systems: played this year, or waiting now */
  function bigElse(y){var r='';SRC.forEach(function(s){if(r||!s.big)return;try{r=s.big(y)||'';}catch(x){err(x,'source '+s.id);if(window.SL_DEBUG)throw x;}});return r;}
  function hold(m,y,e){ // the rules of the year: one own scene, one big thing, and quiet after it
    if(e.last===y)return 'you have already lived a scene this year';
    if(m.d.mood==='hard'&&!called(e,m.k)&&ENGINE.fate.full())return 'enough has happened for now (tension '+ENGINE.fate.tension()+' of 100)';
    if(!big(m))return '';if(e.big!=null&&y-e.big<ENGINE.fate.gap()&&!m.d.now)return 'the last big thing is only '+(y-e.big)+' year'+(y-e.big===1?'':'s')+' ago';return m.d.now?'':bigElse(y);}
  function weigh(m,y,e,sd){ // how much this scene wants to come this year, and why: the same life and year always give the same answer
    var d=m.d,w=(d.pr||0)+(KINDS[m.kind].pr||0)+(m.big?40:0)+(m.i&&m.kind==='story'?15:0)-(e.kind===m.kind?18:0)+Math.floor(dice(sd,m,2)*50),C=null;
    if(d.weight)d.weight.forEach(function(x){C=C||plain(m.en.id);if(test(x[0],C))w=typeof x[1]==='number'?w+x[1]:w*+x[1].slice(1);});
    if(d.mood)w+=ENGINE.fate.lean(d.mood);return called(e,m.k)?w+5000:w;}
  function offer(){var e=st();MEMO={st:e};try{return offer1();}finally{MEMO=null;}}
  function offer1(){
    var e=st(),y=curYear();if(!e)return null;tidy(e,y);if(frozen())return null;
    if(e.cur){if(e.cur.y===y||big(find(e.cur.k)))return {k:e.cur.k,go:1};e.d[e.cur.k]=e.cur.y;e.cur=null;}
    if(e.off&&e.off.y===y&&!e.off.x){var o=find(e.off.k);if(o&&!why(o,y)&&!hold(o,y,e))return e.off;e.off=null;}
    if(e.last===y)return null;
    var L=[],sd=yearDice(y),noBig=e.big!=null&&y-e.big<ENGINE.fate.gap(),els=null,full=ENGINE.fate.full();
    near(S.age).forEach(function(m){ // cheap questions first, then the weight, and only the heaviest are looked at closely
      var d=m.d,dn;if(d.yr&&(y<d.yr[0]||y>d.yr[1])||!fits(m,y))return;dn=e.d[m.k];if(dn!=null&&!(d.again&&y-dn>=d.again))return;
      var c=e.soon.length?called(e,m.k):null;if(d.call&&!c||d.mood==='hard'&&full&&!c)return;if(KINDS[m.kind].skip&&KINDS[m.kind].skip(m,e))return;
      if(m.big&&!d.now){if(noBig)return;if(els==null)els=bigElse(y);if(els)return;}
      var ch=d.chance!=null?d.chance:KINDS[m.kind].chance!=null?KINDS[m.kind].chance:1;if(ch<1&&!c&&dice(sd,m,1)>=ch)return;
      L.push({m:m,w:weigh(m,y,e,sd)});});
    L.sort(function(a,b){return b.w-a.w||(a.m.k<b.m.k?-1:1);});
    for(var i=0;i<L.length;i++){var c=called(e,L[i].m.k);if(!why(L[i].m,y,false,true,c&&c.w)){note(e,y,L[i],L,i);return e.off={y:y,k:L[i].m.k,w:c&&c.w||undefined};}}
    return null;}
  function note(e,y,x,L,i){ // for the time line of the inspector
    if(e.yr.length&&e.yr[e.yr.length-1].y===y)e.yr.pop();e.yr.push({y:y,k:x.m.k,w:Math.round(x.w),n:L.slice(i+1,i+4).map(function(q){return [q.m.k,Math.round(q.w)];}),t:ENGINE.fate.tension()});if(e.yr.length>60)e.yr.shift();}
  function tidy(e,y){ // a card nobody tapped
    var o=e.off;if(!o||o.y>=y)return;e.off=null;if(o.x)return;var m=find(o.k);if(!m)return;
    e.n[o.k]=(e.n[o.k]||0)+1;if(e.n[o.k]>=(m.d.asks||3)&&!m.d.again){if(m.d.miss)run(m.d.miss,plain(m.en.id));if(KINDS[m.kind].missed)KINDS[m.kind].missed(m,e,o.y);}}

  /* ---- playing ---- */
  function start(k){
    var e=st(),o=k?{k:k}:offer(),y=curYear();if(!o)return null;if(e.cur&&(!k||e.cur.k===k))return e.cur;
    var m=find(o.k),ca=m&&called(e,m.k),w=m&&cast(m.d,o.w||ca&&ca.w);if(!m||!w)return null;
    Object.keys(m.d.w||{}).forEach(function(s){var id=full('person',who(m.d.w[s]));if(w[s]&&CHAR[id]){var n=npc(id);n.met=n.met||1;if(!n.mt||n.mt.how==='your village')n.mt={how:m.d.t.replace(/[\[{][^\]}]*[\]}]/g,'').trim(),y:y};}});
    if(KINDS[m.kind].enter)KINDS[m.kind].enter(m,e);
    e.cur={k:m.k,y:y,w:w,n:EP.script(m.d).start,r:'',c:[],lg:'',vn:(e.vn=(e.vn||0)+1)};saw(e,m);save();return e.cur;}
  function saw(e,m){var k=m.en.id+'.'+m.d.id+'.'+e.cur.n;if(e.sw[k]==null)e.sw[k]=curYear();}
  function scene(){
    var e=st(),c=e&&e.cur;if(!c)return null;var m=find(c.k),s=EP.script(m.d).s[c.n],C=ctx(m,c.w,c.n);
    return {k:c.k,n:c.n,kind:m.kind,id:m.en.id,t:EP.text(m.d.t,C),i:m.d.i||icon(m),p:EP.text(m.d.p||'',C),tag:label(m),who:s.who&&C.P[s.who]||null,r:c.r,c:c.c||[],
      x:s.p.filter(function(l){return EP.has(l[0],C);}).map(function(l){return EP.text(l[1],C);}).filter(Boolean),
      ch:s.c.map(function(q,i){return {i:i,k:q};}).filter(function(o){return EP.has(o.k.if,C)&&!(o.k.once&&(c.o||[]).indexOf(c.n+'.'+o.i)>=0);}).map(function(o){return {i:o.i,t:EP.text(o.k.t,C)+EP.EXT.hint(o.k),fight:o.k.fx.some(function(x){return /^fight:/.test(x);})};})};}
  function icon(m){return m.en.data.icon||KINDS[m.kind].icon||'✨';}
  function label(m){return KINDS[m.kind].label?KINDS[m.kind].label(m):m.en.data.title||m.en.data.name||KINDS[m.kind].title;}
  function gone(m,c){return Object.keys(c.w||{}).some(function(k){var p=EP.person(c.w[k]);return !p||who(m.d.w[k])!=='lost'&&!p.ok;});}
  function choose(i,res){
    var e=st(),c=e&&e.cur;if(!c)return {ok:false};var m=find(c.k);
    if(gone(m,c)){close(e,c,m,true);save();return {ok:true,end:true,t:m.d.t.replace(/[\[{][^\]}]*[\]}]/g,''),x:'It doesn’t come to that any more. Somebody who belonged in it isn’t here.',c:[]};}
    var s=EP.script(m.d).s,C=ctx(m,c.w,c.n),k=s[c.n].c[i],t;if(!k||!EP.has(k.if,C))return {ok:false};
    if(k.lose&&!res){if((t=EP.EXT.test(k,C)))res=t;else return {ok:true,fight:k.fx.filter(function(x){return /^fight:/.test(x);})[0].slice(6).split('|'),i:i};}
    if(k.once)(c.o=c.o||[]).push(c.n+'.'+i);
    var r=EP.text(k.r,C),chips=EP.apply(k.fx,C,c),to=S.alive?EP.text(k.lose&&res!=='win'?k.lose:k.to,C):'end';
    if(k.lose&&/^test:/.test(k.fx.join('|').match(/(fight|test|vote|will):/)[0]))chips.unshift(res==='win'?'It works':'It goes wrong');else if(k.lose&&/^will:/m.test(k.fx.join('\n')))chips.unshift(res==='win'?'💭 You’re believed':'💭 The answer’s no');else if(k.lose&&/^vote:/m.test(k.fx.join('\n')))chips.unshift(res==='win'?'✋ The hands are enough':'✋ Too few hands');
    if(to==='end'){
      if(S.alive&&S.age>=6)chips=chips.concat(EP.apply([big(m)?'xp+40':'xp+20'],C,c));var tt=EP.text(m.d.t,ctx(m,c.w,c.n));close(e,c,m,false,tt);save();return {ok:true,end:true,x:r,c:chips,t:tt,dead:!S.alive};}
    if(!s[to])throw Error('no scene '+to+' in '+c.k);c.n=to;c.r=r;c.c=chips;c.vn=e.vn=(e.vn||0)+1;saw(e,m);save();return {ok:true};}
  function close(e,c,m,half,t){
    var y=curYear();e.d[m.k]=y;e.last=y;if(big(m))e.big=y;if(m.d.mood&&m.d.mood!=='plain')e.mood=m.d.mood;e.kind=m.kind;e.cur=null;e.off=null;e.soon=e.soon.filter(function(s){return s.k!==m.k;});
    if(KINDS[m.kind].played)KINDS[m.kind].played(m,e,y,half);
    t=t||m.d.t.replace(/[\[{][^\]}]*[\]}]/g,'').trim();var L=EP.state().log;L.push({y:y,a:S.age,t:t,i:m.d.i||icon(m),s:half?'You left before the end.':c.lg||'',id:m.k});if(L.length>120)L.shift();
    if(!half)log('🎬 '+t+(c.lg?': '+c.lg:'.'),'info');}

  /* ---- the screen: a scene that breaks is put away, the life goes on ---- */
  function safe(f){return function(){try{return f.apply(this,arguments);}catch(x){if(window.SL_DEBUG)throw x;err(x,'scene '+(S&&S.en&&S.en.cur&&S.en.cur.k));var e=st(),c=e&&e.cur;if(c){e.d[c.k]=curYear();e.cur=null;e.off=null;e.last=curYear();save();}toast('That scene fell apart. It is put away, and your year goes on.');return false;}};}
  function put(m){if(modalOn)modalQ.unshift(m);else queueModal(m);}
  var show=safe(function(){
    var v=scene();if(!v)return false;
    put({title:v.i+' '+v.t,tag:v.tag,html:'<div class="ep"><div class="ep-p"><span>'+esc(v.p)+'</span><button type="button" class="ep-x" id="ep-x">Later</button></div>'+(KINDS[v.kind].head?KINDS[v.kind].head(v):'')+(v.r||v.c.length?'<div class="ep-r">'+EP.paras(v.r?[v.r]:[])+EP.chips(v.c)+'</div>':'')+EP.face(v.who)+EP.paras(v.x)+'</div>',
      choices:v.ch.map(function(o){return {text:(o.fight?'⚔️ ':'')+o.t,fn:function(){act(o.i);}};}),
      bind:function(){$('mbox').scrollTop=0;var x=$('ep-x');if(x)x.onclick=function(){modalOn=false;$('modal').classList.remove('on');save();nextModal();render();};}});return true;});
  var act=safe(function(i,res){
    var r=choose(i,res);if(!r.ok)return;if(r.fight)return battle(r);if(!r.end)return show();if(r.dead)return;
    put({title:'🎬 '+r.t,html:'<div class="ep">'+EP.paras([r.x||'And that was that.'])+EP.chips(r.c)+'</div>',choices:[{text:'Back to my year'}],bind:function(){$('mbox').scrollTop=0;}});});
  function battle(r){
    var f=r.fight.slice(),sl=st().cur.w[f[0]],sp=sl&&EP.person(sl);if(sp)f[0]=sp.cid?sp.cid.replace(/^char_/,''):sp.name;var spar=f[1]==='spar',at=st().cur.n,own=S,rk=f[2]||(S.age<13?'D':'C'),en=CHAR[full('person',f[0])]?stEnemy(CHAR[full('person',f[0])].name,full('person',f[0]),rk):genEnemy(rk,{generic:1});
    if(!en.cid)en.name=f[0];if(S.age<13)en.lv=Math.max(1,Math.min(en.lv,S.level));
    fight({kind:spar?'spar':'mission',title:en.name,enemy:en,rank:rk,spar:spar,lethal:false,noKS:true,onEnd:function(res){if(S!==own||!S.alive||!st().cur||st().cur.n!==at)return;act(r.i,res==='win'?'win':'lose');}});}
  function open(k){if(!manual()||modalOn)return false;if(!start(k))return false;return show();}
  function card(){
    if(!manual()||!S||!S.alive)return null;var o=offer();if(!o)return null;var m=find(o.k),C=ctx(m,o.go?st().cur.w:cast(m.d)||{},'card');
    return {i:m.d.i||icon(m),t:EP.text(m.d.t,C),d:o.go?'You are in the middle of it.':m.d.d?EP.text(m.d.d,C):label(m),b:o.go?'Continue':'Play',p:o.go?94:big(m)?89:79,g:'en'};}

  /* ==== the planner: everything that wants something from this year, from all systems ==== */
  function source(id,o){SRC.push(Object.assign({id:id},o));}
  function plan(){
    var P={y:S?curYear():0,wait:frozen(),cards:[],by:{}};if(!S)return P;
    SRC.forEach(function(s){if(!s.cards)return;var L=[];try{L=s.cards()||[];}catch(x){err(x,'source '+s.id);if(window.SL_DEBUG)throw x;}P.by[s.id]=L;P.cards=P.cards.concat(L);});
    P.cards=P.cards.map(function(c,i){return [c,i];}).sort(function(a,b){return b[0].p-a[0].p||a[1]-b[1];}).map(function(a){return a[0];});return P;}

  /* ==== every year: kinds with something to do, in every life, also in simulated ones ==== */
  function year(){
    var e=st();ENGINE.fate.year(e);ENGINE.deeds.year(e);ENGINE.followups(e);KORD.forEach(function(k){var K=KINDS[k];if(!K.year)return;list(k).forEach(function(en){
      if(!S||!S.alive)return;try{K.year(en,e,curYear());}catch(x){err(x,k+' '+en.id);if(window.SL_DEBUG)throw x;}});});
    if(!manual()&&S&&S.alive&&moments().length)autoYear(e);}
  function autoYear(e){ // nobody looks: what the scene would have done at best is done in one line
    var y=curYear(),L;if(e.last===y||frozen())return;L=near(S.age).filter(function(m){return m.d.auto&&fits(m,y)&&!why(m,y,false,true)&&!hold(m,y,e);});if(!L.length)return;
    var m=L[Math.floor(roll(y+'auto')*L.length)];run(m.d.auto,plain(m.en.id,cast(m.d)||{}));close(e,{lg:''},m,false);}
  var _ag=ageUp;ageUp=function(){
    var a=S&&S.age,r=_ag.apply(this,arguments);
    if(S&&S.alive&&S.age!==a)try{if(S.en&&S.en.off)tidy(st(),curYear());year();}catch(x){err(x,'year');if(window.SL_DEBUG)throw x;}return r;};

  /* ==== memory and heirs ==== */
  function remember(k,t){var L=st().line;for(var i=L.length-1;i>=0;i--)if(L[i].k===k)L.splice(i,1);L.push({k:k,t:t,y:curYear(),n:S.name,g:S.gen||1});if(L.length>80)L.shift();}
  function lineOf(k){return st().line.filter(function(x){return x.k===k;})[0]||null;}
  function pass(o,n,kid){ // the heir: the world stays as it is, the family remembers, and so do the people who knew you
    var a=o.en,b=st();if(!b)return;
    ENGINE.inherit(o,a,b,kid);
    if(a){b.w=JSON.parse(JSON.stringify(a.w||{}));b.line=JSON.parse(JSON.stringify(a.line||[]));b.own=a.own?JSON.parse(JSON.stringify(a.own)):undefined;b.kn=JSON.parse(JSON.stringify(a.kn||{}));}
    Object.keys(o.npc||{}).forEach(function(id){var r=o.npc[id];if(!r||!Array.isArray(r.mem)||!r.mem.length||r.dead)return;b.kn[id]={n:o.name,y:curYear(o),rel:r.rel||0,m:r.mem.slice(-3)};});
    KORD.forEach(function(k){if(KINDS[k].heir&&a)list(k).forEach(function(en){KINDS[k].heir(en,a,b,o);});});}
  var _co=continueAs;continueAs=function(){var o=S,r=_co.apply(this,arguments);
    if(r!==false&&S&&S!==o&&o)try{pass(o,S,arguments[0]);save();}catch(x){err(x,'heir');if(window.SL_DEBUG)throw x;}return r;};
  try{famAPI.continueAs=continueAs;}catch(x){}
  function lineHTML(){var L=S&&S.en&&S.en.line||[];return L.length?'<h3>What your family remembers</h3>'+L.slice().reverse().map(function(x){return '<div class="card">'+esc(x.t)+'<div class="muted">'+esc(x.n)+', year '+x.y+'</div></div>';}).join(''):'';}

  return {define:define,pack:pack,kind:kind,seal:seal,get:get,list:list,problems:function(){return PROB.slice();},KINDS:KINDS,KORD:KORD,CONDS:CONDS,FXS:FXS,WORDS:WORDS,ROLES:ROLES,SRC:SRC,TYPES:TYPES,EXISTS:EXISTS,SCENE:SCENE,
    condition:condition,effect:effectDef,word:wordDef,role:function(n,f){ROLES[n]=f;},source:source,type:function(n,f){TYPES[n]=f;},
    state:st,test:test,lacks:lacks,run:run,text:text,plain:plain,roll:roll,num:num,bare:bare,full:full,tech:tech,reindex:function(){NIDX=null;},nodes:nodes,ref:refOf,
    moments:moments,find:find,explain:explain,sound:sound,why:why,hold:hold,big:big,frozen:frozen,offer:offer,cast:cast,start:start,scene:scene,choose:choose,open:open,show:show,act:act,card:card,plan:plan,year:year,manual:manual,
    name:name,NAMES:NAMES,SCOPE:SCOPE,folk:folk,args:args,entries:entries,sceneIn:sceneIn,checkCond:cond,checkEffect:effect,BATCH:function(k,id){return BATCH[k+'|'+id]||null;},called:called,weigh:function(m){return weigh(m,curYear(),st(),yearDice(curYear()));},near:near,seed:seed,SPEC:SPEC,ctx:ctx,
    remember:remember,line:lineOf,lineHTML:lineHTML,pass:pass,err:err,odds:odds,fields:fields,surely:surely,say:say};
})();
window.ENGINE=ENGINE;
