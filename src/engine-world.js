/* ---------- People, history and fate (engine-world.js): what the scenes of the engine stand on ----------
   people     names that work everywhere (me, father, leader, whoever content has named with as:), and casting by description (kind role)
   reasons    why somebody likes or hates you: each with a value that stays or fades. The value goes through WLEDGER, so the whole game feels it
   deeds      who did what to whom, when, why, and who knows about it. Rumours travel. What the ledger knows (deaths, historical events) can be asked, too
   fate       the storyteller: watches tension and recovery over the years. Calm, classic, merciless; classic changes nothing in the older systems
   building   rule (a condition of your own), act (an effect of your own), part (a reusable piece of script), event (a scene on its own), later: (follow-ups)
   State: see the head of engine.js. */
(function(){
'use strict';
var E=ENGINE,EP=EPISODE,PERSON=E.PERSON={},num=E.num,full=E.full;
function gen(){return S.gen||1;}
function pid(p){return p.kind==='me'?'@'+gen():p.cid||p.id;}
function rel(p){return WLEDGER.relation(p.cid||p.id);}
function bond(p){return p.raw&&/parent|sib|kid|partner/.test(p.kind)?p.raw.rel||0:rel(p).friendship;}
function person(id){return EP.person(E.ref(id));}

/* ==== people: names and roles ==== */
E.name('me',function(){return {ref:'me',id:'me',cid:null,kind:'me',name:S.name,n:S.name,d:'you',call:S.name,sex:S.sex==='f'?'f':'m',age:S.age,alive:!!S.alive,ok:!!S.alive,voice:'dry',bond:100,raw:{}};});
['father','mother','partner','sensei'].forEach(function(k){E.name(k,function(){return EP.cands(k)[0];});});
E.name('friend',function(){return EP.cands('friend').concat(EP.cands('mate')).sort(function(a,b){return bond(b)-bond(a)||(a.id<b.id?-1:1);})[0];});
E.name('rival',function(){var id=Object.keys(S.npc||{}).filter(function(i){return CHAR[i]&&(S.npc[i].st==='rival'||S.npc[i].st==='enemy');}).sort(function(a,b){return (S.npc[a].rel||0)-(S.npc[b].rel||0)||(a<b?-1:1);})[0];return id?person(id):null;});
E.name('eldest',function(){return EP.cands('kid').sort(function(a,b){return b.age-a.age;})[0];});
E.name('leader',function(){var k=kageOf(S.village,curYear());return k&&k.c&&k.c.id!==S.canonId?person(k.c.id):null;});
/* a name that content gave with as:M=saver. It stays with this person; for heirs only if the person is one of the series */
E.named=function(n){var g=Object.getOwnPropertyDescriptor(E.SCOPE,n),x;if(!S||!S.en||!S.en.sc)return null;x=S.en.sc[n];if(x){var p=EP.person(x.r);return p&&p.name&&(p.cid||p.id)===x.id?p:x.cid?person(x.cid):null;}
  if(E.get('role',n))return pick(E.get('role',n).data)[0]||null;return arguments[1]&&g?E.SCOPE[n]||null:null;};
E.isScope=function(n){return !!E.NAMES[n];};
E.effect('as',{check:function(a,env){var m=/^(\w+)=([a-z]\w*)$/.exec(a);return !m?'must look like as:M=saver':!slot(m[1],env)?'nobody is called '+m[1]+' here':E.CONDS[m[2]]||EP.BASE[m[2]]||/^(me|father|mother|friend|rival|eldest|leader)$/.test(m[2])?'the name "'+m[2]+'" is taken':'';},
  fn:function(a,C){var p=a.split('='),q=C.P[p[0]];E.name(p[1]);if(q&&q.kind!=='me')E.state().sc[p[1]]={r:q.ref,id:q.cid||q.id,cid:q.cid||null,n:q.name};return '';}});
E.condition('lost',{args:'word',say:function(a){return 'having lost '+a[0];},fn:function(a){var x=S.en&&S.en.sc&&S.en.sc[a[0]],p=x&&E.named(a[0]);return !!x&&(!p||!p.alive);}});
E.word('nameof',{args:'word',fn:function(k){var x=S.en&&S.en.sc&&S.en.sc[k];return x?x.n.split(' ')[0]:'somebody';}});
function slot(n,env){return !!(env.slots[n]||env.open&&/^[A-Z$]/.test(n));}

/* what can be asked about anybody: M.trust.40, father.reason.broken_promise. ENGINE.PERSON takes more of them */
Object.assign(PERSON,{
  bond:{args:'int',fn:function(p,a){return bond(p)>=num(a[0]);}},
  age:{args:'int int?',fn:function(p,a){return p.age>=+a[0]&&(a[1]==null||p.age<=+a[1]);}},
  peer:{args:'',fn:function(p){return Math.abs(p.age-S.age)<=3&&(p.age<18)===(S.age<18);}},
  clan:{args:'clan',fn:function(p,a){return (p.cid?CHAR[p.cid].clan:p.kind==='parent'||p.kind==='sib'||p.kind==='me'||p.kind==='kid'?S.clan:p.raw.clan)===full('clan',a[0]);}},
  village:{args:'village',fn:function(p,a){return (p.cid?CHAR[p.cid].village:S.village)===full('village',a[0]);}},
  tier:{args:'word',fn:function(p,a){return !!p.cid&&'DCBAS'.indexOf(CHAR[p.cid].tier)>='DCBAS'.indexOf(a[0]);}},
  knows:{args:'tech',fn:function(p,a){var t=E.tech(a[0]);return p.kind==='me'?E.knows(a[0]):!!p.cid&&(CHAR[p.cid].techs||[]).indexOf(t)>=0;}},
  loves:{args:'',fn:function(p){return p.kind==='partner'||!!(p.cid&&S.npc&&S.npc[p.cid]&&S.npc[p.cid].crush);}},
  jealous:{args:'',fn:function(p){return rel(p).rivalry>=40;}},
  reason:{args:'reason',fn:function(p,a){return (E.state().rl[pid(p)]||[]).some(function(r){return r.k===a[0];});}},
  did:{args:'deed',fn:function(p,a){return !!deeds({a:pid(p),v:a[0],b:'@'+gen()}).length;}},
  owes:{args:'',fn:function(p){return deeds({a:'@'+gen(),b:pid(p)}).some(function(d){return d.v==='saved'||d.v==='helped';});}}});
['trust','respect','loyalty','fear','rivalry','resentment'].forEach(function(k){PERSON[k]={args:'int',fn:function(p,a){return rel(p)[k]>=num(a[0]);}};});

/* {from, where, best, ages, maybe}: the best real person for a role, or nobody. X is the one who is looked at */
var FROM=['family','known','village','clan','anybody'].concat(E.SPEC),ROLEF={from:'from!',where:'cond',best:'weights',ages:'ages',maybe:'bool',title:'str'};
E.type('from',function(v,c){(Array.isArray(v)?v:[v]).forEach(function(x){if(FROM.indexOf(x)>=0)return;if(typeof x!=='string')return c.bad('must be a text or a list');c.en.deps.push({t:'person',id:x,f:c.at});});});
function home(id){return S.canonId!==id&&canonAlive(id)&&WLEDGER.actorStatus(id).available&&!(window.NPCSIM&&!NPCSIM.can(id).ok);}
function crowd(f){
  var L=[];(Array.isArray(f)?f:[f]).forEach(function(x){
    if(x==='family')['parent','sib','kid','partner'].forEach(function(s){L=L.concat(EP.cands(s));});
    else if(x==='known'||x==='anybody'){L=L.concat(crowd('family'));['sensei','mate'].forEach(function(s){L=L.concat(EP.cands(s));});Object.keys(S.npc||{}).forEach(function(id){if(CHAR[id]&&(S.npc[id].met||S.npc[id].mt)&&home(id))L.push(person(id));});}
    if(x==='village'||x==='anybody'||x==='clan')D.chars.forEach(function(c){if((x==='clan'?c.clan===S.clan&&S.clan!=='clanless':c.village===S.village)&&home(c.id))L.push(person(c.id));});
    if(E.SPEC.indexOf(x)>=0)L=L.concat(EP.cands(x));else if(FROM.indexOf(x)<0&&CHAR[full('person',x)])L.push(person(full('person',x)));});
  var seen={};return L.filter(function(p){if(!p||!p.name||!p.ok&&!(f==='lost'))return false;var k=p.cid||p.id;if(seen[k])return false;return seen[k]=1;});}
function pick(r,ok){
  var C=E.plain('role');return crowd(r.from).filter(function(p){if(ok&&!ok(p)||r.ages&&(p.age<r.ages[0]||p.age>r.ages[1]))return false;C.P.X=p;return !r.where||EP.has(r.where,C);})
    .map(function(p){C.P.X=p;var w=bond(p)/10+EP.hash(E.seed()+p.id)%10/10;(r.best||[]).forEach(function(b){if(EP.has(b[0],C))w=typeof b[1]==='number'?w+b[1]:w*+b[1].slice(1);});return [w,p];}).sort(function(a,b){return b[0]-a[0];}).map(function(x){return x[1];});}
E.pick=pick;
function xenv(env){env.slots.X=1;env.sure.X=1;return env;}
E.checkRole=function(s,c,env){E.fields(c.en,s,ROLEF,c.at+'.',xenv(env));};
E.kind('role',{order:1,title:'A role',icon:'🎭',fields:ROLEF,env:function(en,env){xenv(env);}});

/* ==== reasons ==== */
function adjust(p,n){var o=bond(p);if(!n)return 0;if(p.raw&&/parent|sib|kid|partner/.test(p.kind))p.raw.rel=clamp((p.raw.rel||0)+n,0,100);if(!(p.raw&&/parent|sib|kid|partner/.test(p.kind))||p.cid&&S.npc&&S.npc[p.cid])WLEDGER.relate(p.cid||p.id,{friendship:n},'');return bond(p)-o;}
E.kind('reason',{order:2,title:'A reason',icon:'💢',fields:{title:'text!',value:'int!',fade:'int',inherit:'share'},env:function(en,env){xenv(env);},check:function(en,bad){var d=en.data;if(d.fade!=null&&d.fade<1)bad('fade','years, at least 1; leave it out if it stays for ever');}});
function because(p,k,share){
  var d=E.get('reason',k),L=E.state().rl,id,o;if(!d||!p||!p.alive||p.kind==='me')return '';id=pid(p);L[id]=L[id]||[];o=L[id].filter(function(r){return r.k===k;})[0];
  if(o){o.y=curYear();o.a+=adjust(p,Math.round(d.data.value*(share||1))-o.a);return '';}                     // the same reason twice doesn't count twice, it is fresh again
  L[id].push({k:k,y:curYear(),v:Math.round(d.data.value*(share||1)),a:adjust(p,Math.round(d.data.value*(share||1))),r:p.ref,h:share?1:undefined});return cap(p.d)+' '+(d.data.value>0?'+':'')+Math.round(d.data.value*(share||1));}
function cap(s){return s.charAt(0).toUpperCase()+s.slice(1);}
function fade(e){Object.keys(e.rl).forEach(function(id){e.rl[id]=e.rl[id].filter(function(r){
  var d=E.get('reason',r.k),p=EP.person(r.r)||(CHAR[id]?person(id):null);if(!d)return false;if(!d.data.fade||!p)return true;                     // a reason whose entry is gone goes quietly
  var w=Math.round(r.v*Math.max(0,1-(curYear()-r.y)/d.data.fade));if(w!==r.a)r.a+=adjust(p,w-r.a);return curYear()-r.y<d.data.fade;});if(!e.rl[id].length)delete e.rl[id];});}
function whys(p){return (E.state().rl[pid(p)]||[]).map(function(r){var d=E.get('reason',r.k),C=E.plain('reason');C.P.X=p;return d?{k:r.k,v:r.a,t:EP.text(d.data.title,C),y:r.y,h:r.h}:null;}).filter(Boolean).sort(function(a,b){return Math.abs(b.v)-Math.abs(a.v);});}
function pair(a,env){var m=/^(\w+)=(\w+)$/.exec(a);if(!m)return 'must look like :M=reason';if(!slot(m[1],env))return 'nobody is called '+m[1]+' here';env.en.deps.push({t:'reason',id:m[2],f:'effect'});return '';}
E.effect('because',{check:pair,fn:function(a,C){var p=a.split('=');return because(C.P[p[0]],p[1]);}});
E.effect('forgive',{check:pair,fn:function(a,C){var p=a.split('='),q=C.P[p[0]],L=q&&E.state().rl[pid(q)];if(!L)return '';E.state().rl[pid(q)]=L.filter(function(r){if(r.k!==p[1])return true;adjust(q,-r.a);return false;});return '';}});
E.word('why',{check:function(a,env){return slot(a,env)?'':'nobody is called '+a+' here';},fn:function(a,C){var L=C.P[a]?whys(C.P[a]):[];return L.length?L[0].t:'no particular reason';}});
E.whys=whys;

/* ==== deeds ==== */
E.kind('deed',{order:3,title:'A deed',icon:'📯',fields:{text:'str!',rumour:'str',fame:{t:'share',d:.3},rep:'int',reason:'reason',alone:'bool'},check:function(en,bad){if(/\{(?!A\}|B\})/.test(en.data.text+(en.data.rumour||'')))bad('text','knows only {A} (who did it) and {B} (to whom)');if(E.CONDS[en.id])bad('id','is a condition already');}});
[['saved','{A} saved {B}','{A} pulled {B} out of the fire, and it gets bigger every time it’s told',.5,3],['helped','{A} helped {B}',null,.2,1],['taught','{A} taught {B}',null,.3,1],['beat','{A} beat {B}','{A} beat {B} with one hand, they say. The other one was holding soup',.5,2],['killed','{A} killed {B}','{A} killed {B}, and nobody tells it the same way twice',.6,0],
 ['betrayed','{A} betrayed {B}','{A} sold {B}, and people disagree only about the price',.5,-5],['robbed','{A} robbed {B}',null,.4,-3],['lied_to','{A} lied to {B}',null,.2,-1],['forgave','{A} forgave {B}',null,.2,1],['insulted','{A} insulted {B}',null,.4,0]
].forEach(function(d){E.define('deed',d[0],{text:d[1],rumour:d[2]||undefined,fame:d[3],rep:d[4]});});
E.define('deed','died',{text:'{A} died',fame:.6,alone:true});E.define('deed','lived_through',{text:'{A} lived through it',fame:.5,alone:true});
function rid(n,C){ // a name in a deed: me, forebear, a slot, a name for somebody, a person, a village
  if(n==='any'||n==='forebear')return n;var p=C.P[n];if(p)return pid(p);if(n==='me')return '@'+gen();if(E.NAMES[n]||/^[A-Z]/.test(n))return null;if(CHAR[full('person',n)])return full('person',n);return VILLAGES[full('village',n)]?full('village',n):null;}
function ridOK(n,env){return n==='any'||n==='forebear'||n==='me'||slot(n,env)||E.EXISTS.person(n)||E.EXISTS.village(n)||!!E.BATCH('person',n);}
function is(q,id){return q==null||q==='any'||(q==='forebear'?/^@/.test(id)&&+id.slice(1)<gen():q===id);}
function dname(id){if(!id)return 'somebody';if(id==='@'+gen())return 'you';if(CHAR[id])return CHAR[id].name.split(' ')[0];if(VILLAGES[id])return vname(id).replace(/gakure$/,'');return (S.en.nm&&S.en.nm[id]||'somebody').split(' ')[0];}
function tellDeed(d,rum){var k=E.get('deed',d.v),t=k?rum&&k.data.rumour||k.data.text:'{A} did something to {B}';return cap(t.replace(/\{A\}/g,dname(d.a)).replace(/\{B\}/g,dname(d.b)));}
/* the ledger keeps deaths and historical events for the whole game; here they answer the same questions */
function ledger(){
  var L=S.ledger||{},out=[],seen={};function me(y){return '@'+(y<S.by+(gen()>1?6:0)?gen()-1:gen());}
  Object.keys(L.deaths||{}).forEach(function(k){var r=L.deaths[k],c;if(!r||seen[r.id])return;seen[r.id]=1;c=r.killer==='player'||CHAR[r.killer];if(!CHAR[r.id]&&r.name){S.en.nm=S.en.nm||{};S.en.nm[r.id]=S.en.nm[r.id]||r.name;}
    out.push(c?{i:'l'+r.id,y:r.year,a:r.killer==='player'?me(r.year):r.killer,v:'killed',b:r.id,w:r.cause,p:r.village,s:2,k:[]}:{i:'l'+r.id,y:r.year,a:r.id,v:'died',b:'',w:r.cause,p:r.village,s:2,k:[]});});
  (L.events||[]).forEach(function(v){if(v.type==='crisis')out.push({i:v.id,y:v.year,a:'@'+gen(),v:'lived_through',b:'',w:v.summary,p:v.village,s:3,k:[]});});return out;}
function knows(id,d){
  if(d.a===id||d.b===id||d.k.indexOf(id)>=0)return true;if(d.x||!d.s)return false;if(d.s>2)return true;var v=CHAR[id]?CHAR[id].village:S.village;return v===d.p||d.s>1&&EP.hash(v+d.i)%2===0;}
/* q: {a, v, b, since, until, p village, known id, limit}; newest first */
function deeds(q){
  q=q||{};return E.state().h.concat(ledger()).filter(function(d){return is(q.a,d.a)&&(!q.v||q.v==='any'||q.v===d.v)&&is(q.b,d.b)&&(q.since==null||d.y>=q.since)&&(q.until==null||d.y<=q.until)&&(!q.p||d.p===q.p)&&(!q.known||knows(q.known,d));})
    .sort(function(a,b){return b.y-a.y||String(b.i).localeCompare(String(a.i));}).slice(0,q.limit||1e9);}
function record(a,v,b,o){ // o: {why, secret, here:[ids of those who saw it]}
  var e=E.state(),k=E.get('deed',v);o=o||{};if(!k||!a)return null;e.hn=(e.hn||0)+1;var d={i:e.hn,y:curYear(),a:a,v:v,b:b||'',w:o.why||'',p:S.village,s:0,k:(o.here||[]).filter(function(i){return i!==a&&i!==b;})};if(o.secret){d.x=1;d.k=[];}
  e.h.push(d);if(e.h.length>240){var j=0;e.h.forEach(function(h,i){if(i<200&&h.s<e.h[j].s)j=i;});e.h.splice(j,1);}return d;}
function dfx(secret){return {check:function(a,env){
    var m=/^(\w+) (\w+)(?: (\w+))?(?:=(.+))?$/.exec(a),k;if(!m)return 'must look like deed:me saved M=why';if(!ridOK(m[1],env)||m[1]==='any')return 'nobody is called '+m[1]+' here';env.en.deps.push({t:'deed',id:m[2],f:'effect'});k=E.get('deed',m[2])||E.BATCH('deed',m[2]);
    if(!m[3]&&k&&!k.data.alone)return 'to whom?';return m[3]&&(!ridOK(m[3],env)||m[3]==='any')?'nobody is called '+m[3]+' here':'';},
  fn:function(a,C){var m=/^(\w+) (\w+)(?: (\w+))?(?:=(.+))?$/.exec(a),x=rid(m[1],C),y=m[3]?rid(m[3],C):'',e=E.state(),k=E.get('deed',m[2]);if(!x||y===null)return '';
    [m[1],m[3]].forEach(function(n){var p=n&&C.P[n];if(p&&p.kind!=='me'&&!p.cid){e.nm=e.nm||{};e.nm[p.id]=p.name;}});
    record(x,m[2],y,{why:m[4]?EP.text(m[4],C):'',secret:secret,here:Object.keys(C.P).filter(function(s){return /^[A-Z]$|^[A-Z][A-Z0-9]?$/.test(s);}).map(function(s){return pid(C.P[s]);})});
    return m[1]==='me'&&k&&k.data.reason&&C.P[m[3]]?because(C.P[m[3]],k.data.reason):'';}};}
E.effect('deed',dfx(0));E.effect('secret',dfx(1));
E.effect('spread',{args:'deed',fn:function(a){var d=E.state().h.filter(function(h){return h.v===a&&h.a==='@'+gen();}).pop();if(d){d.x=0;travel(d);}return '';}});
function qcheck(L,env,from){var i=from||0;if(L.length<i+2)return 'needs who and what: did.me.saved.any';if(!ridOK(L[i],env))return 'nobody is called '+L[i]+' here';if(L[i+1]!=='any')env.en.deps.push({t:'deed',id:L[i+1],f:'condition'});if(L[i+2]&&!ridOK(L[i+2],env))return 'nobody is called '+L[i+2]+' here';if(L[i+3]&&!/^\d+$/.test(L[i+3]))return '"'+L[i+3]+'" is not a number of years';return L.length>i+4?'too much after the dots':'';}
function ask(L,C,known){var a=rid(L[0],C),b=L[2]?rid(L[2],C):null;if(a===null||L[2]&&b===null)return [];return deeds({a:a,v:L[1],b:b,since:L[3]?curYear()- +L[3]:null,known:known});}
E.condition('did',{check:function(a,env){return qcheck(a,env);},say:function(a){return 'the deed: '+a.join(' ').replace(/_/g,' ');},fn:function(a,C){return !!ask(a,C).length;}});
E.condition('aware',{check:function(a,env){return a.length&&ridOK(a[0],env)?qcheck(a,env,1):'who has heard it?';},say:function(a){return a[0]+' having heard of: '+a.slice(1).join(' ');},fn:function(a,C){var w=rid(a[0],C);return !!w&&!!ask(a.slice(1),C,w).length;}});
E.condition('rumour',{args:'',say:function(){return 'a rumour about you';},fn:function(){return !!talk();}});
function talk(){return deeds({a:'@'+gen()}).filter(function(d){return d.s&&d.p&&(d.p===S.village||d.s>1)&&d.v!=='lived_through';})[0]||null;}
function wq(a,env){return a?qcheck(a.split('.'),env):'needs who and what';}
E.word('deed',{check:wq,fn:function(a,C){var d=ask(a.split('.'),C)[0];return d?tellDeed(d):'nothing happened';}});
E.word('since',{check:wq,fn:function(a,C){var d=ask(a.split('.'),C)[0],n=d?curYear()-d.y:0;return !d?'never':n===0?'this year':n===1?'a year ago':n+' years ago';}});
E.word('reason',{check:wq,fn:function(a,C){var d=ask(a.split('.'),C)[0];return d&&d.w||'nobody knows why';}});
E.word('rumour',{fn:function(){var d=talk();return d?tellDeed(d,1):'nobody talks about you';}});
function travel(d){d.s++;var k=E.get('deed',d.v),mine=d.a==='@'+gen();if(d.s===1&&mine&&k&&k.data.rep)S.rep=Math.max(0,(S.rep||0)+k.data.rep);}
function rumours(e){e.h.forEach(function(d){
  var k=E.get('deed',d.v);if(!k||d.s>2||d.y===curYear())return;
  if(d.x){if(E.roll('leak'+curYear()+'|'+d.i)<.04){d.x=0;travel(d);if(d.a==='@'+gen())log('👂 It has come out: '+tellDeed(d)+'.','bad');}return;}
  if(curYear()-d.y<12&&E.roll('rumour'+curYear()+'|'+d.i)<k.data.fame*(d.s?.6:1))travel(d);});}
E.deeds={find:deeds,record:record,tell:tellDeed,knows:knows,talk:talk,name:dname,year:function(e){fade(e);rumours(e);}};

/* ==== fate: the storyteller ==== */
var PACE={calm:{t:'Calm',x:'Longer pauses, milder injuries, fewer sudden deaths in the family.',gap:3,max:45,hard:-25,soft:15,risk:.5,hurt:.7},
  classic:{t:'Classic',x:'The game as you know it.',gap:2,max:75,hard:0,soft:0,risk:1,hurt:1},
  merciless:{t:'Merciless',x:'Short pauses and worse injuries. Only when you are really on the floor does it let you get up.',gap:1,max:92,hard:25,soft:-10,risk:1.5,hurt:1.3}},PKEY='shindaiPace';
function pace0(){var p=null;try{p=localStorage.getItem(PKEY);}catch(_){}return PACE[p]?p:'classic';}
function pace(){if(!S)return pace0();var e=E.state();return PACE[e.pace]?e.pace:(e.pace=pace0());}
function tension(){return S&&S.en&&S.en.tn||0;}
function strength(){var x=Math.max(4,(S.age-5)*1.6);return clamp((S.level-x)/x*.7+(S.health-65)/100-S.injuries.length*.1,-1,1);} // how well this life is doing for its age
function snap(){return {f:S.family.filter(function(f){return f.alive;}).length,h:S.health,t:S.trauma||0,i:S.injuries.length,p:S.partner&&S.partner.alive!==false?1:0,k:(S.kids||[]).filter(function(k){return k.alive;}).length,r:RANK_IDX[S.rank]||0};}
function fateYear(e){ // compares this year with the last one; everything that hurts counts, whichever system it came from
  var a=e.sn,b=snap(),y=curYear(),t=(e.tn||0)*.72-3,w=[];function add(n,x){t+=n;w.push(x);}
  if(a){if(b.f<a.f)add(20*(a.f-b.f),'a death in the family');if(a.p&&!b.p)add(20,'the partner gone');if(b.k<a.k)add(30,'a child dead');if(b.i>a.i)add(7*(b.i-a.i),'injured');if(b.h<40&&b.h<a.h)add(10,'in bad health');if(b.t>a.t+5)add((b.t-a.t)*.25,'something to get over');
    if(b.k>a.k)add(-6,'a child');if(b.p&&!a.p)add(-6,'in love');if(b.r>a.r)add(-4,'promoted');}
  if(S.crisis&&S.crisis.past&&Object.keys(S.crisis.past).some(function(k){return S.crisis.past[k].y===y;}))add(25,'a historical event');
  if((RANK_IDX[S.rank]||0)>=2&&WARS.some(function(x){return y>=x.s&&y<=x.e;}))add(6,'war');if(e.mood){add(e.mood==='hard'?22:-12,e.mood==='hard'?'a hard scene':'a good scene');e.mood=null;}
  e.tn=Math.round(clamp(t,0,100));e.sn=b;e.tl.push([y,e.tn,w.join(', ')]);if(e.tl.length>100)e.tl.shift();}
E.fate={PACE:PACE,pace:pace,tension:tension,strength:strength,gap:function(){return PACE[pace()].gap;},full:function(){return tension()>PACE[pace()].max;},
  lean:function(m){var p=PACE[pace()],t=tension(),s=strength();return m==='hard'?p.hard+(30-t)*.5+s*20:m==='soft'?p.soft+(t-30)*.5-s*15:0;},
  set:function(k){if(!PACE[k])return false;try{localStorage.setItem(PKEY,k);}catch(_){}if(S)E.state().pace=k;return true;},year:fateYear,
  risk:function(p){var k=pace();return k==='calm'?p*(tension()>40?.3:.6):k==='merciless'?p*(tension()<40?PACE.merciless.risk:1):p;}};       // chances of bad luck in the older systems ask here
var _in=injure;injure=function(n,y,d){var h=S?PACE[pace()].hurt:1;return _in.call(this,n,y,h===1||!d?d:Math.round(d*h));};
var _mn=menu;menu=function(){_mn.apply(this,arguments);var c=$('m-close');if(!c||!c.parentNode||!c.parentNode.insertBefore)return;
  var b=document.createElement('button');b.className='btn';b.id='m-fate';function say(){var p=PACE[pace()];b.innerHTML='<span>🎚️ Storyteller: '+p.t+'<small class="en-fate">'+p.x+'</small></span>';}
  say();c.parentNode.insertBefore(b,c);b.onclick=function(){var K=Object.keys(PACE);E.fate.set(K[(K.indexOf(pace())+1)%K.length]);if(S)save();say();};};

E.condition('tense',{args:'int',say:function(a){return 'tension '+a[0]+' or more (now '+tension()+')';},fn:function(a){return tension()>=+a[0];}});
E.condition('saw',{check:function(a,env){return !a.length||a.length>2?'needs the name of a part of a script':JSON.stringify(env.en.data).indexOf('# '+a[a.length-1])<0&&!env.open?'no script here has a part "'+a[a.length-1]+'"':'';},say:function(a){return 'having been in the scene '+a.join(' ');},
  fn:function(a,C){var w=S.en&&S.en.sw||{},id=C.th.id+'.';return a.length>1?w[id+a.join('.')]!=null:Object.keys(w).some(function(k){return k.indexOf(id)===0&&k.split('.')[2]===a[0];});}});

/* ==== building blocks ==== */
function open(en,env){env.open=1;}
E.fill=function(t,A){return t.replace(/\$(\d)/g,function(_,i){return A[i-1]||'';});};
E.rule=function(n){var r=E.get('rule',n)||E.BATCH('rule',n);return r&&typeof r.data.if==='string'?r.data:null;};
E.kind('rule',{order:4,title:'A rule',icon:'⚖️',fields:{if:'cond!',say:'str'},env:open,check:function(en,bad){if(E.CONDS[en.id]||EP.BASE[en.id])bad('id','this condition exists already');}});
E.kind('act',{order:5,title:'An act',icon:'🎬',fields:{fx:'fx!'},env:open});
E.kind('part',{order:6,title:'A part',icon:'🧩',fields:{b:'str!'},env:open,check:function(en,bad){var er=[];if(typeof en.data.b==='string')EP.parse('# part\n'+en.data.b,er);er.forEach(function(x){if(!/no scene comes after it/.test(x.m))bad('b line '+(x.ln-1),x.m);});}});
var deep=0;
E.effect('act',{check:function(a,env,bad){var p=a.split(' '),d=E.get('act',p[0])||E.BATCH('act',p[0]);env.en.deps.push({t:'act',id:p[0],f:'effect'});if(!d||!Array.isArray(d.data.fx))return '';if((env.deep||0)>8)return 'the act uses itself';
    d.data.fx.forEach(function(x){if(typeof x==='string')E.checkEffect(E.fill(x,p.slice(1)),Object.assign({},env,{deep:(env.deep||0)+1}),bad);});return '';},
  fn:function(a,C,c){var p=a.split(' '),d=E.get('act',p[0]);if(!d||deep>9)return '';deep++;try{return EP.apply(d.data.fx.map(function(x){return E.fill(x,p.slice(1));}),C,c||{}).join(' · ');}finally{deep--;}}});
E.kind('event',{order:58,title:'An event',icon:'🎴',fields:{title:'str',icon:'str',when:'cond',scenes:'scenes!'},scenes:function(en){return en.data.scenes;},label:function(m){return m.en.data.title||'Out of nowhere';},
  block:function(en){return en.data.when?E.lacks(en.data.when,E.plain(en.id)).join(', '):'';}});
/* later:3=effect, later:2-5=effect. The people of the scene come along; if one of those it needs is gone by then, nothing happens */
E.effect('later',{check:function(a,env,bad){var m=/^(\d+)(?:-(\d+))?=([\s\S]+)$/.exec(a);if(!m||m[2]&&+m[2]<+m[1])return 'must look like later:3=effect or later:2-5=effect';if(/^(fight|test|log):/.test(m[3]))return 'can’t wait for years: '+m[3];E.checkEffect(m[3],env,bad);return '';},
  fn:function(a,C){var m=/^(\d+)(?:-(\d+))?=([\s\S]+)$/.exec(a),e=E.state(),w={},n=+m[1];if(m[2])n+=Math.floor(E.roll('later'+curYear()+C.th.id+a)*(+m[2]-n+1));
    Object.keys(C.P).forEach(function(k){if(/^[A-Z][A-Z0-9]?$/.test(k)&&C.P[k].ref)w[k]=C.P[k].ref;});e.due.push({y:curYear()+n,x:m[3],w:w,id:C.th.id});if(e.due.length>60)e.due.shift();return '';}});
E.followups=function(e){
  var y=curYear(),L=e.due.filter(function(d){return d.y<=y;});e.due=e.due.filter(function(d){return d.y>y;});e.soon=e.soon.filter(function(s){return y-s.y<=5&&E.find(s.k);});
  L.forEach(function(d){var C=E.plain(d.id,d.w);if(Object.keys(d.w).some(function(k){return new RegExp('\\b'+k+'\\b').test(d.x)&&!(C.P[k]&&C.P[k].ok);}))return;
    var no=E.sound(d.x,d.w);if(no)return E.err(Error(no),'later '+d.id);
    try{EP.apply([d.x],C,{}).forEach(function(t){log('⏳ '+t,'info');});}catch(x){E.err(x,'later '+d.id);if(window.SL_DEBUG)throw x;}});};          // an effect whose content has gone is reported and dropped

/* ==== the next generation ==== */
E.inherit=function(o,a,b,kid){
  if(!a)return;var g=o.gen||1,n=S.gen||g+1;b.pace=a.pace;b.nm=Object.assign({},a.nm);b.nm['@'+g]=o.name;b.tn=Math.min(30,a.tn||0);
  function id(x){if(!x||/^(@|char_|village_|g\d+:)/.test(x))return x;if(x===kid)return '@'+n;var k='g'+g+':'+x;b.nm[k]=b.nm[x]||(o.family||[]).concat(o.kids||[]).filter(function(f){return f.id===x;}).map(function(f){return f.name;})[0]||'somebody';return k;}
  b.hn=a.hn;b.h=(a.h||[]).map(function(d){var q=JSON.parse(JSON.stringify(d));q.a=id(q.a);q.b=id(q.b);q.k=q.k.map(id);return q;});
  Object.keys(a.sc||{}).forEach(function(k){var x=a.sc[k];if(x.cid)b.sc[k]={r:'npc:'+x.cid,id:x.cid,cid:x.cid,n:x.n};});
  Object.keys(a.rl||{}).forEach(function(k){a.rl[k].forEach(function(r){var d=E.get('reason',r.k);if(d&&d.data.inherit&&CHAR[k]&&k!==S.canonId){var p=person(k);if(p&&p.ok)because(p,r.k,d.data.inherit);}});});};
})();
