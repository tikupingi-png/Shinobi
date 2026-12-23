/* ---------- frontline.js: who stands where ----------
   Inlined after intent.js (FRONTLINE placeholder).
   - Every front of a war has a fixed line-up on both sides: 👑 one commander, ⭐ up to three powerhouses, 🥷 the shinobi stationed there.
   - Nobody serves at two fronts. Whoever dies is replaced; whoever is hurt or away this year is shown as such and does not fight.
   - The enemy's line-up is that front's eight key shinobi (warfront.js), so the people you see are the people you can hunt.
   - The same people stand in the battles: team battles (teamwar.js), the all-out battle, the battle of the year (crisis-front.js).
   State: S.wt.line = {war key: {front: {c: id of the commander, L: [{i,cid|n,t,dead}]}}}. window.FRONTLINE = API. */
var FL_N=8,FL_CANON=6;
function flStore(k){var t=wtS();if(!t)return null;if(!t.line||typeof t.line!=='object'||Array.isArray(t.line))t.line={};return t.line[k]=t.line[k]||{};}
function flLeads(){return !!S&&(S.rank==='kage'||(S.posts||[]).indexOf('jonin_cmdr')>=0);}
function flAlive(e){return !e.dead&&(!e.cid||(canonAlive(e.cid,curYear())&&!(S.killed&&S.killed[e.cid]!=null)));}
function flHere(e){return !e.cid||WLEDGER.actorStatus(e.cid).available;}
function flFit(c,y,kage){if(c.village!==S.village||c.id===S.canonId||'ABCS'.indexOf(c.tier)<0||c.id===kage)return false;var a=charAgeIn(c,y);
  return a!=null&&a>=15&&a<=65&&canonAlive(c.id,y)&&!(S.killed&&S.killed[c.id]!=null)&&WLEDGER.actorStatus(c.id).available;}
function flPL(e){return e.cid?tmPL({cid:e.cid}):tmPL({tier:e.t});}
function flKage(v){try{var k=kageOf(v,curYear());return k&&k.c||null;}catch(e){return null;}}
/* your side: fill the gaps at every front of this war, the strongest first, everybody at one front only */
function flFill(war){var st=flStore(war.k);if(!st||!war.fronts.length)return st;var y=curYear(),used={},names={},need=false;
  wtWars().forEach(function(w){var o=w.k===war.k?st:flStore(w.k);Object.keys(o).forEach(function(v){if(w.fronts.indexOf(v)<0)return;o[v].L.forEach(function(e){if(e.cid)used[e.cid]=1;else names[e.n]=1;});});});
  war.fronts.forEach(function(v){var f=st[v]=st[v]||{c:null,L:[]};if(f.L.filter(flAlive).length<FL_N)need=true;});if(!need)return st;
  var k=flKage(S.village),pool=D.chars.filter(function(c){return !used[c.id]&&flFit(c,y,k&&k.id);}).map(function(c){return {cid:c.id,p:tmPL({cid:c.id})};}).sort(function(a,b){return b.p-a.p;});
  for(var r=0;r<FL_CANON&&pool.length;r++)war.fronts.forEach(function(v){var f=st[v];if(!pool.length||f.L.filter(function(e){return e.cid&&flAlive(e);}).length>r||f.L.filter(flAlive).length>=FL_N)return;var c=pool.shift();f.L.push({i:c.cid,cid:c.cid,t:CHAR[c.cid].tier});});
  war.fronts.forEach(function(v){var f=st[v],g=0;while(f.L.filter(flAlive).length<FL_N&&g++<60){var sx=R()<0.5?'f':'m',sn=wtSurname(S.village),n=nameFor(sx)+(sn?' '+sn:'');if(names[n]||wtBadName(n)||(sn&&n.split(' ')[0]===sn))continue;names[n]=1;
    var i=f.L.filter(flAlive).length;f.L.push({i:'fl_'+y+'_'+v.replace('village_','')+'_'+f.L.length+'_'+Math.floor(R()*1e6),n:n,sx:sx,t:i<2?'A':i<6?'B':'C'});}});
  return st;}
function flEntry(e){return e.cid?{n:CHAR[e.cid].name,cid:e.cid,tier:CHAR[e.cid].tier,pl:flPL(e),canon:1}:{n:e.n,sex:e.sx,tier:e.t,pl:flPL(e)};}
function flSplit(L,cmd){ // L sorted by strength
  var rest=L.filter(function(o){return o!==cmd;}),pw=rest.filter(function(o){return o.me?o.pow:'AS'.indexOf(o.tier)>=0;}).slice(0,3);return {cmd:cmd||null,power:pw,men:rest.filter(function(o){return pw.indexOf(o)<0;})};}
function flStrong(a,b){return b.pl-a.pl;}
/* your close friends serve where you serve (unless they command somewhere else) */
function flFriends(war,v,st){if(!window.DUO)return;var p=wtPost();if(!p||p.war.k!==war.k||p.v!==v)return;
  DUO.friends().forEach(function(w){if(!w.cid||w.bond<60||!CHAR[w.cid]||CHAR[w.cid].village!==S.village)return;
    war.fronts.forEach(function(o){if(o===v||st[o].c===w.cid)return;var i=st[o].L.findIndex(function(e){return e.cid===w.cid;});if(i<0)return;var e=st[o].L.splice(i,1)[0],me=st[v].L,j=me.findIndex(function(x){return x.cid&&x.cid!==st[v].c&&flAlive(x)&&!DUO.friends().some(function(q){return q.cid===x.cid&&q.bond>=60;});});
      if(j<0)j=me.findIndex(function(x){return !x.cid&&flAlive(x);});if(j>=0)st[o].L.push(me.splice(j,1)[0]);me.push(e);});});}
function flRoster(k,v){var war=wtWar(k);if(!S||!war||war.fronts.indexOf(v)<0||S.village==='village_none')return null;var st=flFill(war),f=st&&st[v];if(!f)return null;flFriends(war,v,st);
  var live=f.L.filter(flAlive),here=live.filter(flHere),p=wtPost(),mine=p&&p.war.k===k&&p.v===v,c=here.filter(function(e){return e.i===f.c;})[0];
  if(!c){var L0=here.slice().sort(function(a,b){return flPL(b)-flPL(a);});c=L0.filter(function(e){return !e.cid||charAgeIn(CHAR[e.cid],curYear())>=20;})[0]||L0[0];if(c&&!live.some(function(e){return e.i===f.c;}))f.c=c.i;}
  var L=here.map(function(e){var o=flEntry(e);o.fl=e;return o;}).sort(flStrong),cmd=L.filter(function(o){return o.fl===c;})[0];
  if(mine){var me={n:S.name,me:true,tier:RANK_IDX[S.rank]>=5||S.rank==='kage'?'A':'B',pl:tmMyPL()};me.pow=RANK_IDX[S.rank]>=5&&me.pl>=80;
    (S.team&&S.team.mates||[]).forEach(function(m){if(!m||m.dead||m.canon||(window.NPCSIM&&!NPCSIM.can(m.id).ok))return;L.push({n:m.name,id:m.id,tier:'B',pl:tmPL({rank:S.rank==='kage'?'jonin':S.rank}),mate:1});});
    L.push(me);L.sort(flStrong);if(flLeads())cmd=me;}
  var them=wtFrontKeys(war,v).filter(function(q){return !q.dead;}).map(function(q){return {n:q.n,ep:q.ep||'',cid:q.cid,tier:q.t,pl:q.cid?tmPL({cid:q.cid}):tmPL({tier:q.t}),canon:q.cid?1:0,key:q};}).filter(function(o){return !o.cid||(canonAlive(o.cid,curYear())&&!(S.killed&&S.killed[o.cid]!=null));});
  var up=them.filter(function(o){return !o.cid||WLEDGER.actorStatus(o.cid).available;}).sort(flStrong),ec=f.e&&up.filter(function(o){return o.key.id===f.e;})[0];
  if(!ec){ec=up.filter(function(o){return !o.cid||charAgeIn(CHAR[o.cid],curYear())>=20;})[0]||up[0];if(ec&&!them.some(function(o){return o.key.id===f.e;}))f.e=ec.key.id;}
  var us=flSplit(L,cmd),en=flSplit(up,ec);us.away=live.filter(function(e){return !flHere(e);}).map(flEntry);en.away=them.filter(function(o){return up.indexOf(o)<0;});
  us.dead=f.L.filter(function(e){return !flAlive(e);}).map(flEntry);en.dead=wtFrontKeys(war,v).filter(function(q){return q.dead;}).map(function(q){return {n:q.n,cid:q.cid};});
  return {us:us,them:en,mine:!!mine};}
function flAll(s){return (s.cmd?[s.cmd]:[]).concat(s.power,s.men);}
/* where somebody of your village serves this war (null: at no front) */
function flWhere(cid){var out=null;wtWars().forEach(function(w){var st=flFill(w);w.fronts.forEach(function(v){if(st[v].L.some(function(e){return e.cid===cid&&flAlive(e);}))out={war:w,v:v};});});return out;}
/* ---- the same people in the battles ---- */
function flWar(v){return wtWars().filter(function(w){return w.fronts.indexOf(v)>=0;})[0]||null;}
var _flOur=tmOurTeam;tmOurTeam=function(v,size){var L=_flOur.apply(this,arguments);try{var war=flWar(v),r=war&&flRoster(war.k,v);if(!r)return L;
  var P=flAll(r.us).filter(function(o){return !o.me&&!o.mate;}),here={};P.forEach(function(o){if(o.cid)here[o.cid]=1;});
  L=L.filter(function(o){if(!o.cid||here[o.cid]||!CHAR[o.cid]||CHAR[o.cid].village!==S.village)return true;return !!(S.team&&(S.team.mates||[]).some(function(m){return m.id===o.cid;}));}); // from another front, or at home
  var add=P.filter(function(o){return !L.some(function(x){return x.cid?x.cid===o.cid:x.n===o.n;});});
  if(r.us.cmd&&!r.us.cmd.me&&add.indexOf(r.us.cmd)>0){add.splice(add.indexOf(r.us.cmd),1);add.unshift(r.us.cmd);}
  for(var i=L.length-1;i>=0;i--)if(L[i].gen)L.splice(i,1);while(L.length<size&&add.length)L.push(add.shift());
  if(r.us.cmd&&!r.us.cmd.me&&L.length&&!L.some(function(o){return o===r.us.cmd||o.cid&&o.cid===r.us.cmd.cid;}))L[L.length-1]=r.us.cmd;
  while(L.length<size)L.push(tmGeneric(S.village,1));L.forEach(function(o){o.pl=o.pl||tmPL(o);});return L;}catch(e){if(window.SL_DEBUG)throw e;return L;}};TM.our=tmOurTeam;
var _flTheir=tmTheirTeam;tmTheirTeam=function(v,size,lead){var L=_flTheir.apply(this,arguments);try{var war=flWar(v),r=war&&flRoster(war.k,v);if(!r)return L;
  var P=flAll(r.them).filter(function(o){return !lead||o.cid!==lead.cid||!o.cid;}).filter(function(o){return !L.some(function(x){return x.cid?x.cid===o.cid:x.n===o.n;});});
  for(var i=0;i<L.length;i++)if(L[i].gen&&P.length)L[i]=P.shift();return L;}catch(e){if(window.SL_DEBUG)throw e;return L;}};TM.their=tmTheirTeam;
var _flRes=tmResolve;tmResolve=function(){var r=_flRes.apply(this,arguments);try{r.fallen.forEach(function(o){if(o.fl&&!o.fl.cid)o.fl.dead=curYear();});}catch(e){if(window.SL_DEBUG)throw e;}return r;};TM.resolve=tmResolve;
/* ---- what you see ---- */
function flName(o){return o.me?'<b class="fl-me">You</b>':(o.canon?'<b>'+esc(o.n)+'</b>':esc(o.n));}
function flRow(i,o){return '<div class="fl-p'+(i==='🥷'?'':' fl-big')+'"><span>'+i+'</span><div>'+flName(o)+(o.ep?'<small>'+esc(o.ep)+'</small>':'')+'</div><em>⚡'+o.pl+'</em></div>';}
function flSide(t,s){return '<div class="fl-s"><h4>'+t+'</h4><div class="fl-l">Commander</div>'+(s.cmd?flRow('👑',s.cmd):'<div class="muted">Nobody left</div>')+(s.power.length?'<div class="fl-l">Powerhouses</div>'+s.power.map(function(o){return flRow('⭐',o);}).join(''):'')+
  (s.men.length?'<div class="fl-l">Stationed here</div>'+s.men.map(function(o){return flRow('🥷',o);}).join(''):'')+(s.away.length?'<div class="fl-x">🩹 Away this year: '+s.away.map(function(o){return esc(o.n);}).join(', ')+'</div>':'')+
  (s.dead.length?'<div class="fl-x">🕯️ Dead: '+s.dead.map(function(o){return esc(o.n);}).join(', ')+'</div>':'')+'</div>';}
function flHTML(war){var p=wtPost(),h='',fs=war.fronts.slice();if(p&&p.war.k===war.k)fs.sort(function(a,b){return (b===p.v)-(a===p.v);});
  fs.forEach(function(v,i){var r=flRoster(war.k,v);if(!r)return;var V=VILLAGES[v]||{};
    h+='<details class="card fl"'+(r.mine||(fs.length===1)?' open':'')+'><summary><b>'+(V.e||'')+' '+esc(wtFrontName(war,v))+'</b>'+(r.mine?' <span class="chip ok">your front</span>':'')+'<small>👑 '+(r.us.cmd?r.us.cmd.me?'You':esc(r.us.cmd.n):'nobody')+' against '+(r.them.cmd?esc(r.them.cmd.n):'nobody')+'</small></summary><div class="fl-g">'+
      flSide('Your side',r.us)+flSide(esc(V.s||vname(v)),r.them)+'</div></details>';});
  var k=flKage(S.village);return h?'<h3>👥 Who stands where</h3>'+(k&&S.rank!=='kage'?'<div class="muted" style="margin-bottom:6px">'+esc(k.name)+' leads the war from the village.</div>':'')+h:'';}
if(typeof wtKeysHTML==='function'){var _flKH=wtKeysHTML;wtKeysHTML=function(war){var h='';try{h=flHTML(war);}catch(e){if(window.SL_DEBUG)throw e;}return h+_flKH.apply(this,arguments);};}
function flIcon(k,v,o){var r=flRoster(k,v);if(!r||!o)return '';function is(x){return x&&(x.cid?x.cid===o.cid:o.key&&x.key===o.key);}return is(r.them.cmd)?'👑 ':r.them.power.some(is)?'⭐ ':'';}
window.FRONTLINE={roster:flRoster,where:flWhere,html:flHTML,icon:flIcon};
