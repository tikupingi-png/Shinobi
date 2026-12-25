/* ---------- bingo.js (v0.5.56): the 📕 Bingo book ----------
   Tiku: "everything you do can correlate with your bingo book. There you can see everything. The people in it should be the people
   that fight in a war: if I see commanders at the front and can't find them in the bingo book, that is a bug. It should correlate to
   your bounty." Every entry shows its full info from the start (no slow reveal).
   - 👤 Your entry: your grade (D to S, Kage-level), your bounty in every village and what they think of you, and every deed that
     raised it (kills, key shinobi, regions taken, broken fronts, prisoners, crimes, war crimes, defection).
   - ⚔️ Wars: every enemy front of every war you fight (all 8 key shinobi of every front, the front commander, the enemy Kage who leads
     that army, your war-story nemesis), and the people of past wars.
   - 💀 S-rank & rogues: every canon S/A-rank shinobi of other villages, rogues and missing-nin, your rivals.
   - 🤝 Your side: your commander and comrade as the enemy's book lists them.
   - ☠️ Fallen & captured: the dead crossed out, with who killed them and when; prisoners.
   Grades D-S, Kage-level entries marked "flee on sight". No black market or bounty office yet (later, Tiku).
   State (lazy, old saves fine): S.bb={v:1,b:{village:ryō},d:[{y,t,v,r}],e:{entryId:{k:'kill'|'cap',y,paid}},paid,home,cr} */
var BB_G=['D','C','B','A','S','K'],BB_BASE={D:2000,C:6000,B:18000,A:50000,S:150000,K:600000},BB_DIE={D:0.02,C:0.03,B:0.05,A:0.07,S:0.1,K:0.15};
var BB_NAT={village_konoha:'Fire',village_iwa:'Earth',village_kumo:'Lightning',village_kiri:'Water',village_suna:'Wind',village_ame:'Water',village_oto:'Sound',village_taki:'Water',village_kusa:'Earth',village_uzushio:'Sealing',village_yuki_country:'Ice'};
var BB_SPEC=['ninjutsu','taijutsu','genjutsu','kenjutsu (sword)','sealing jutsu','poison','sensing and tracking','medical ninjutsu','traps and explosive tags','chakra threads','summoning','assassination'];
var bbSpy=null;function bbQ(m){if(bbSpy)bbSpy(m);queueModal(m);}
function bbS(){if(!S)return null;var b=S.bb;if(!b||typeof b!=='object'||Array.isArray(b))b=S.bb={};b.v=1;
  if(!b.b||typeof b.b!=='object'||Array.isArray(b.b))b.b={};if(!Array.isArray(b.d))b.d=[];if(!b.e||typeof b.e!=='object'||Array.isArray(b.e))b.e={};
  b.paid=Number(b.paid)||0;if(!b.home&&S.village&&S.village!=='village_none')b.home=S.village;return b;}
function bbHash(s){s=String(s);var h=7;for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))%100003;return h;}
function bbGi(g){var i=BB_G.indexOf(g);return i<0?2:i;}
/* ----- your bounty ----- */
function bbDeed(t,v,r){var b=bbS();if(!b||!S.alive&&!r)return;r=Math.round(r||0);if(v&&r>0)b.b[v]=(b.b[v]||0)+r;
  b.d.push({y:curYear(),t:String(t),v:v||'',r:r});if(b.d.length>200)b.d.splice(0,b.d.length-200);}
function bbTotal(){var b=bbS(),n=0;if(!b)return 0;Object.keys(b.b).forEach(function(v){n+=b.b[v];});return n;}
function bbMyPL(){try{return typeof tmMyPL==='function'?tmMyPL():S.level*3;}catch(e){return 20;}}
function bbGradeOfPL(p){return p>=300?'K':p>=200?'S':p>=105?'A':p>=52?'B':p>=26?'C':'D';}
function bbMyGrade(){if(S.rank==='kage')return 'K';return bbGradeOfPL(bbMyPL());}
function bbGN(g){return g==='K'?'Kage-level':g+'-rank';}
function bbStand(v){var b=bbS(),n=b.b[v]||0;if(v===S.village)return n>0?'🚨 Wanted at home':S.rep>=80?'🌟 Hero':S.rep>=30?'👍 Respected':'Known';
  return n>=1000000?'☠️ Kill on sight':n>=250000?'🚨 Most wanted':n>=60000?'🎯 Wanted':n>0?'👀 Watched':'Unknown';}
function bbRel(v){try{if(wtWars().some(function(w){return w.fronts.indexOf(v)>=0;}))return 'at war';if(typeof wtAllied==='function'&&wtAllied(v))return 'ally';var r=S.world&&S.world.rel&&S.world.rel[v];if(typeof r==='number')return r>=40?'friendly':r<=-40?'hostile':'';}catch(e){}return '';}
/* how a dead or captured enemy raises your bounty in their own village */
function bbVal(g){return Math.round((BB_BASE[g]||BB_BASE.B)*0.25);}
/* ----- deeds: wrappers ----- */
var _bbKD=wtKeyDown;wtKeyDown=function(key){var p=String(key).split('|'),war=wtWar(p[0]),q=war&&wtKeys(war).filter(function(x){return x.id===p[1];})[0],was=q&&q.dead;
  var r=_bbKD.apply(this,arguments);try{if(r&&q&&!was&&q.dead){var b=bbS(),id='k:'+q.id;if(!b.e[id])b.e[id]={k:'kill',y:curYear()};
    bbDeed('🎯 Killed '+wtKeyName(q)+', '+bbGN(q.t)+' key shinobi of the '+wtFrontName(war,q.v),q.v,bbVal(q.t));}}catch(e){if(window.SL_DEBUG)throw e;}return r;};
WT.keyDown=wtKeyDown;
var _bbKS=ksKill;ksKill=function(c,o){var r=_bbKS.apply(this,arguments);try{var en=o&&o.en||{};if(en.wtKey||en.bbSkip)return r;
    var cid=o.cid,ch=cid&&CHAR[cid],v=en.v||(ch&&ch.village)||'',g=o.rk||en.tier||'B',kg=false;
    try{if(ch){var kv=kageOf(ch.village,curYear());kg=!!(kv&&kv.c&&kv.c.id===cid);}}catch(e){}if(kg)g='K';
    if(cid)bbS().e['c:'+cid]={k:'kill',y:curYear()};
    if(window.WLEDGER&&(cid||en.name))window.WLEDGER.recordDeath(cid||en.name,{name:en.name||(ch&&ch.name)||cid,year:curYear(),cause:o.vic==='civ'?'Murdered civilian':o.vic==='ally'?'Murdered ally':'Slain in combat',source:'combat',killer:'player',village:v,tier:g});
    if(o.vic!=='foe'){bbS().cr=(bbS().cr||0)+1;bbDeed('🩸 Murdered '+(en.name||'someone')+(o.vic==='civ'?', a civilian':', an ally'),S.village,o.vic==='civ'?40000:60000);return r;}
    if(v&&v!=='village_none'&&v!==S.village)bbDeed('🗡️ Killed '+(en.name||'a shinobi')+' of '+vname(v)+(kg?' — their Kage':''),v,kg?1500000:bbVal(g));
    else bbDeed('🗡️ Killed '+(en.name||'a shinobi')+(ch&&ch.village==='village_none'?' (a rogue)':''),'',0);}catch(e){if(window.SL_DEBUG)throw e;}return r;};
var _bbCap=wtCapture;wtCapture=function(war,v,r){var x=_bbCap.apply(this,arguments);try{bbDeed('🚩 Took '+r[1]+' from '+vname(v),v,20000);}catch(e){if(window.SL_DEBUG)throw e;}return x;};
var _bbFF=wtFrontFall;wtFrontFall=function(war,v){var t=wtS(),k=war.k+'#'+v,was=t.won[k];var x=_bbFF.apply(this,arguments);try{if(!was&&t.won[k])bbDeed('🏆 Broke the '+wtFrontName(war,v)+': all 8 key shinobi dead',v,150000);}catch(e){if(window.SL_DEBUG)throw e;}return x;};
WT.frontFall=wtFrontFall;
if(typeof srkCapture==='function'){var _bbSC=srkCapture;srkCapture=function(cid){var x=_bbSC.apply(this,arguments);try{var c=CHAR[cid];if(c){bbS().e['c:'+cid]={k:'cap',y:curYear()};bbDeed('⛓️ Took '+c.name+' prisoner',c.village!=='village_none'?c.village:'',bbVal('S'));}}catch(e){if(window.SL_DEBUG)throw e;}return x;};}
/* yearly: war crimes, defection, old bounties fade a little in peace */
function bbYear(){var b=bbS();if(!b||!S.alive)return;var y=curYear();if(b.y===y)return;b.y=y;
  try{var wc=0,foes={};(S.wy?S.wy.past.concat(Object.keys(S.wy.a).map(function(k){return S.wy.a[k];})):[]).forEach(function(a){wc+=a.crime||0;(a.fr||[]).forEach(function(v){foes[v]=1;});});
    if(wc>(b.wc||0)){var n=wc-(b.wc||0);b.wc=wc;Object.keys(foes).forEach(function(v){b.b[v]=(b.b[v]||0)+50000*n;});bbDeed('⚠️ War crime'+(n>1?'s ('+n+')':'')+' in '+Object.keys(foes).map(vname).join(', '),'',0);}}catch(e){if(window.SL_DEBUG)throw e;}
  if(b.home&&S.village==='village_none'&&!b.def){b.def=y;bbDeed('🏃 Deserted '+vname(b.home)+' and became a missing-nin',b.home,120000);}
  if(S.village!=='village_none'&&S.village!==b.home&&!b.def)b.home=S.village;
  var war={};try{wtWars().forEach(function(w){w.fronts.forEach(function(v){war[v]=1;});});}catch(e){}
  Object.keys(b.b).forEach(function(v){if(!war[v]&&v!==b.home)b.b[v]=Math.round(b.b[v]*0.93);if(b.b[v]<500)delete b.b[v];});}
var _bbAge=ageUp;ageUp=function(){var a=S&&S.age;var r=_bbAge.apply(this,arguments);if(S&&S.alive&&S.age!==a){try{bbYear();}catch(e){if(window.SL_DEBUG)throw e;}}return r;};
/* ----- entries ----- */
function bbCanonGrade(c){var g=c.tier||'B';try{if(window.CA&&CA.tier)g=CA.tier(c,curYear())||g;}catch(e){}try{var kv=kageOf(c.village,curYear());if(kv&&kv.c&&kv.c.id===c.id)g='K';}catch(e){}return BB_G.indexOf(g)<0?'B':g;}
function bbBounty(e){var m=0.8+(bbHash(e.id)%41)/100;if(e.tags&&e.tags.indexOf('Nemesis')>=0)m+=0.3;if(e.tags&&e.tags.indexOf('Front commander')>=0)m+=0.25;return Math.round((BB_BASE[e.g]||BB_BASE.B)*m/500)*500;}
function bbWarName(k){try{var a=S.wy&&(S.wy.a[k]||S.wy.past.filter(function(x){return x.k===k;})[0]);if(a)return a.n.replace(/^The /,'the ');}catch(e){}if(k.indexOf('c:')===0){var w=(typeof WARS!=='undefined'?WARS:[]).filter(function(x){return 'c:'+x.id===k;})[0];if(w)return 'the '+w.n;}return 'a past war';}
function bbKeyEntry(q,war,v,i,k,past){var b=bbS(),e={id:'k:'+q.id,n:q.n,ep:q.ep||'',v:q.v,g:q.t,cid:q.cid||'',kind:'key',war:war?(wyArc&&wyArc(war.k)?wyArc(war.k).n:war.n):bbWarName(k),front:war?wtFrontName(war,v):'',past:!!past,tags:[]};
  if(i===0)e.tags.push('Front commander');else e.tags.push('Key shinobi');
  try{var a=wyArc(k);if(a&&a.cast&&a.cast.foe&&a.cast.foe.kid===q.id)e.tags.unshift('Nemesis');(S.wy.past||[]).forEach(function(x){if(x.k===k&&x.cast&&x.cast.foe&&x.cast.foe.kid===q.id&&e.tags.indexOf('Nemesis')<0)e.tags.unshift('Nemesis');});}catch(x){}
  var rec=b.e[e.id];if(q.cap||rec&&rec.k==='cap')e.cap=q.cap||rec.y;else if(q.dead)e.dead={y:q.dead,by:'you'};return e;}
/* the leader of an enemy village this year: canon Kage, or the war-foe table (Mizukage, Raikage... the data lacks) */
function bbKageOf(v,y){var kv=null;try{kv=kageOf(v,y);}catch(e){}if(kv&&kv.c)return {id:'c:'+kv.c.id,cid:kv.c.id,n:kv.c.name,t:kv.title||(VILLAGES[v]||{}).kage};
  if(typeof WF_KAGE!=='undefined'&&WF_KAGE[v]){var r=WF_KAGE[v].filter(function(k){return y>=k[1]&&y<=k[2];})[0];if(r){var id=r[3],c=CHAR[id],f=typeof WF_BY!=='undefined'&&WF_BY[id];
    if(S.killed&&S.killed[id]!=null)return null;if(c&&!canonAlive(id,y))return null;return {id:c?'c:'+id:'w:'+id,cid:c?id:'',n:c?c.name:f?f.n:r[0],t:r[0]};}}return null;}
function bbEntries(){var L=[],seen={},y=curYear(),b=bbS();var byC={};function add(e){if(!e)return;if(seen[e.id]||e.cid&&seen['c:'+e.cid]&&e.kind!=='key'){if(e.kind==='canon'||e.kind==='rogue'){var o=byC[e.cid]||L.filter(function(x){return x.id===e.id;})[0];if(o)o.alsoS=1;}return;}if(e.cid)byC[e.cid]=e;var rec=b.e[e.id];if(rec&&!e.cid&&e.kind!=='key'&&!e.dead&&!e.cap){if(rec.k==='kill')e.dead={y:rec.y,by:'you'};else if(rec.k==='cap')e.cap=rec.y;}seen[e.id]=1;if(e.cid&&e.kind==='key')seen['c:'+e.cid]=1;
    if(!e.b)e.b=bbBounty(e);L.push(e);}
  var live={};
  try{wtWars().forEach(function(war){war.fronts.forEach(function(v){var ks=wtFrontKeys(war,v);ks.forEach(function(q,i){var e=bbKeyEntry(q,war,v,i,war.k);live[war.k+'#'+v]=1;add(e);});
      try{var kq=bbKageOf(v,y);if(kq)add({id:kq.id,n:kq.n,ep:'',v:v,g:'K',cid:kq.cid,kind:'kage',war:wyArc(war.k)?wyArc(war.k).n:war.n,front:wtFrontName(war,v),tags:['Leads the '+(VILLAGES[v]||{}).s+' army',kq.t]});}catch(x){if(window.SL_DEBUG)throw x;}});});}catch(e){if(window.SL_DEBUG)throw e;}
  try{var fk=S.wt&&S.wt.fk||{};Object.keys(fk).forEach(function(k){if(live[k])return;var p=k.split('#');(fk[k]||[]).forEach(function(q,i){add(bbKeyEntry(q,null,p[1],i,p[0],true));});});}catch(e){if(window.SL_DEBUG)throw e;}
  /* canon shinobi of other villages, rogues */
  D.chars.forEach(function(c){if(c.village===S.village&&!(typeof srkRogue==='function'&&srkRogue(c)))return;var a=charAgeIn(c,y);if(a==null||a<16)return;if('ABS'.indexOf(c.tier)<0&&!(typeof srkRogue==='function'&&srkRogue(c)))return;
    var rogue=typeof srkRogue==='function'&&srkRogue(c),e={id:'c:'+c.id,n:c.name,ep:'',v:c.village,g:bbCanonGrade(c),cid:c.id,kind:rogue?'rogue':'canon',tags:[rogue?'Rogue / missing-nin':bbJob(c)]};
    if(e.g==='K')e.tags.push('Kage');var rec=b.e[e.id];
    var _wlD=window.WLEDGER?window.WLEDGER.getDeath(c.id):null;
    if(_wlD)e.dead={y:_wlD.year,by:_wlD.killer==='player'?'you':(_wlD.killer||'unknown')};
    else if(S.killed&&S.killed[c.id]!=null)e.dead={y:S.killed[c.id],by:'you'};
    else if(!canonAlive(c.id,y)){var t=TL[c.id];if(t&&(t[0]+16>y||(t[1]<999&&t[1]<(S.by||0))))return;e.dead={y:t&&t[1]<999?Math.min(t[1],y):y,by:'canon'};}
    if(typeof srkCaptive==='function'&&srkCaptive(c.id))e.cap=(srkCaptive(c.id).y||y);else if(rec&&rec.k==='cap'&&!e.dead)e.capWas=rec.y;
    add(e);});
  /* rivals (warmode) and S-rank enemies of past fights */
  (Array.isArray(S.rivals)?S.rivals:[]).forEach(function(r){if(!r||!r.name)return;add({id:'r:'+(r.id||r.name),n:r.name,ep:r.title||'',v:r.v||'',g:'A',kind:'rival',tags:['Your rival'],dead:r.dead?{y:r.dead,by:r.by||'you'}:null});});
  /* war prisoners without a canon id */
  (Array.isArray(S.captives)?S.captives:[]).forEach(function(p){if(!p||p.cid||!p.name||p.bb)return;add({id:'p:'+(p.id||p.name),n:p.name,ep:p.title||'',v:p.v||'',g:'B',kind:'captive',tags:['Prisoner of war'],cap:p.gone?null:(p.y||y),gone:p.gone});});
  return L;}
/* what they do this year: the post they hold, else their rank (npcsim.js) */
function bbJob(c){var g=window.NPCSIM&&!(window.WS&&WS.active())?NPCSIM.get(c.id):null;if(!g)return (c.role||'').split(',')[0];return g.title?g.title.charAt(0).toUpperCase()+g.title.slice(1):g.rankName;}
/* your side, as the enemy's book lists them */
function bbSide(){var L=[];try{var arcs=S.wy?Object.keys(S.wy.a).map(function(k){return S.wy.a[k];}).concat(S.wy.past):[];arcs.forEach(function(a){var c=a.cast;if(!c)return;
    [['cmd','Your commander','A'],['cm','Your comrade','B']].forEach(function(r){var x=c[r[0]];if(!x||!x.n)return;var g=x.cid&&CHAR[x.cid]?bbCanonGrade(CHAR[x.cid]):r[2],e={id:'s:'+a.k+':'+r[0],n:x.n,ep:'',v:a.vil||S.village,g:g,cid:x.cid||'',kind:'side',war:a.n,tags:[r[1]],st:x.st};
      if(x.st==='dead')e.dead={y:x.y||a.e||curYear(),by:'war',war:a.n};if(x.st==='captured')e.capE=x.y||curYear();e.b=bbBounty(e);L.push(e);});});}catch(e){if(window.SL_DEBUG)throw e;}return L;}
function bbFind(id){return bbEntries().concat(bbSide()).filter(function(e){return e.id===id;})[0]||null;}
function bbFlee(e){if(e.dead||e.cap)return false;if(e.g==='K')return true;if(e.g==='S'){var p=e.cid?tmPL({cid:e.cid}):tmPL({tier:'S'});return bbMyPL()<p*0.6;}return false;}
/* ----- full info for every entry ----- */
function bbInfo(e){var c=e.cid&&CHAR[e.cid],L=[],pl=e.cid?tmPL({cid:e.cid}):tmPL({tier:e.g==='K'?'S':e.g});
  if(c){var a=charAgeIn(c,e.dead?e.dead.y:curYear());if(a!=null)L.push('Age '+a+(e.dead?' at death':''));if(c.clan&&c.clan!=='clanless'&&typeof cname==='function')L.push(cname(c.clan));if(c.role)L.push(c.role);}
  else{var h=bbHash(e.id),nat=BB_NAT[e.v]||'no known nature';L.push('Age '+(24+h%26));L.push(nat+' nature · '+BB_SPEC[h%BB_SPEC.length]);}
  var t=[];if(c){(c.techs||[]).forEach(function(x){var q=D.techs[x];if(q&&t.length<4)t.push(q.n);});(c.kg||[]).forEach(function(k){if(D.kgs&&D.kgs[k])t.push('👁️ '+D.kgs[k].name);});}
  return {pl:pl,line:L.join(' · '),tech:t.join(', '),bio:c?(c.bio||''):(e.ep?'Known on the battlefield as “'+e.ep.replace(/^(the|of) /,function(m){return m;})+'”.':''),tr:c?(c.traits||[]).join(', '):''};}
function bbDeadLine(e){var d=e.dead;if(!d)return '';return d.by==='you'?'☠️ Killed by you in '+d.y:d.by==='war'?'☠️ Fell in '+(d.war||'the war')+' in '+d.y:'☠️ Died in '+d.y;}
function bbCard(e,opt){var I=bbInfo(e),V=VILLAGES[e.v]||{},gone=e.dead||e.cap,nm=esc(e.n)+(e.ep?' <i>'+esc(e.ep)+'</i>':'');
  var h='<div class="card bb-e'+(gone?' bb-gone':'')+'"><div><span class="rk '+(e.g==='K'?'K':e.g)+'">'+(e.g==='K'?'K':e.g)+'</span><b>'+(e.dead?'<s>'+nm+'</s>':nm)+'</b> '+(V.e||'🧭')+' <span class="muted">'+esc(e.v?vname(e.v):'no village')+'</span></div>';
  h+='<div class="bb-tags">'+e.tags.filter(Boolean).map(function(t){return '<span class="chip'+(t==='Nemesis'?' no':t==='Front commander'?' d':'')+'">'+esc(t)+'</span>';}).join('')+(bbFlee(e)?'<span class="chip no">🏃 Flee on sight</span>':'')+(typeof tmChip==='function'?tmChip(I.pl):'')+'</div>';
  h+='<div class="muted">'+(e.dead?'<s>':'')+'💰 '+fmt(e.b)+' ryō'+(e.dead?'</s>':'')+' · '+bbGN(e.g)+(e.kind==='side'?' · bounty set by the enemy':' · dead or alive')+'</div>';
  if(e.war)h+='<div class="muted">⚔️ '+esc(e.war)+(e.front?' · '+esc(e.front):'')+(e.past?' (past war)':'')+'</div>';
  if(I.line)h+='<div class="muted">'+esc(I.line)+'</div>';if(I.tech)h+='<div class="muted">📜 '+esc(I.tech)+'</div>';if(I.tr)h+='<div class="muted">Traits: '+esc(I.tr)+'</div>';
  if(I.bio)h+='<div class="muted bb-bio">'+esc(I.bio)+'</div>';
  if(e.dead)h+='<div class="bb-st bad">'+esc(bbDeadLine(e))+'</div>';else if(e.cap)h+='<div class="bb-st">⛓️ Your prisoner since '+e.cap+'</div>';else if(e.capE)h+='<div class="bb-st">⛓️ Held by the enemy since '+e.capE+'</div>';
  else if(e.gone)h+='<div class="bb-st">'+esc(e.gone==='escaped'?'💨 Escaped from your cells':e.gone==='died'?'🕯️ Died in captivity':'Released ('+e.gone+')')+'</div>';
  if(opt&&opt.act)h+=opt.act(e);return h+'</div>';}
/* ----- your entry ----- */
function bbMeHTML(){var b=bbS(),g=bbMyGrade(),tot=bbTotal(),V=VILLAGES[S.village]||{},h='<div class="card bb-me"><div><span class="rk '+g+'">'+g+'</span><b>'+esc(S.name+(surname()?' '+surname():''))+'</b> '+(V.e||'')+' <span class="muted">'+esc(vname(S.village))+'</span></div>';
  h+='<div class="bb-tags"><span class="chip">'+esc(rankTitle())+'</span><span class="chip">'+bbGN(g)+'</span>'+(typeof tmChip==='function'?tmChip(bbMyPL()):'')+(b.def?'<span class="chip no">Missing-nin since '+b.def+'</span>':'')+'</div>';
  h+='<div><b>💰 Total bounty on your head: '+fmt(tot)+' ryō</b></div>';
  var ks=S.ks||{},wars=S.wy?S.wy.past.length+Object.keys(S.wy.a).length:0;
  h+='<div class="muted">Age '+S.age+' · kills '+(ks.kills||0)+' · spared '+(ks.mercy||0)+' · crimes '+(ks.crimes||0)+' · wars '+wars+' · prisoners taken '+(Array.isArray(S.captives)?S.captives.length:0)+' · bounties collected '+fmt(b.paid)+' ryō</div>';
  try{if(window.FM&&typeof fmTags==='function'){var tg=fmTags();h+='<div class="muted">Known as: '+(tg.length?fmChips(tg):'nobody special yet')+' · respect '+Math.round(fmRespect())+' · fear '+Math.round(fmFear())+'</div>';}}catch(e){if(window.SL_DEBUG)throw e;}
  if(Array.isArray(S.titles)&&S.titles.length)h+='<div class="muted">🎖️ '+esc(S.titles.join(' · '))+'</div>';h+='</div>';
  h+='<h3>🏯 Your name in every village</h3><div class="card">';
  Object.keys(VILLAGES).filter(function(v){return v!=='village_none';}).sort(function(a,c){return (b.b[c]||0)-(b.b[a]||0);}).forEach(function(v){var r=bbRel(v);
    h+='<div class="stat"><span>'+(VILLAGES[v].e||'')+' '+esc(VILLAGES[v].s)+(v===S.village?' (home)':'')+'</span><b>'+(b.b[v]?fmt(b.b[v])+' ryō · ':'')+esc(bbStand(v))+(r&&v!==S.village?' <span class="muted">· '+r+'</span>':'')+'</b></div>';});
  h+='</div><h3>📜 What you did</h3>';
  if(!b.d.length)h+='<div class="card muted">Nothing yet. Kills, key shinobi, regions taken, prisoners and crimes all land here and raise your bounty in the village you hurt.</div>';
  else h+='<div class="card bb-deeds">'+b.d.slice().reverse().slice(0,60).map(function(d){return '<div><span class="muted">'+d.y+'</span> '+esc(d.t)+(d.r?' <span class="muted">· +'+fmt(d.r)+' ryō'+(d.v?' in '+esc((VILLAGES[d.v]||{}).s||vname(d.v)):'')+'</span>':'')+'</div>';}).join('')+'</div>';
  return h;}
/* ----- screen ----- */
var BB_TABS=[['me','👤 You'],['war','⚔️ Wars'],['s','💀 S-rank & rogues'],['side','🤝 Your side'],['dead','☠️ Fallen']];
function bbSort(a,c){return bbGi(c.g)-bbGi(a.g)||c.b-a.b;}
function bbHTML(tab,opt){tab=tab||'me';var h='<div class="bb-tabs">'+BB_TABS.map(function(t){return '<button class="chip actchip'+(t[0]===tab?' ok':'')+'" data-bbt="'+t[0]+'">'+t[1]+'</button>';}).join('')+'</div>';
  if(tab==='me')return h+bbMeHTML();
  var E=bbEntries();
  if(tab==='war'){var cur=E.filter(function(e){return (e.kind==='key'||e.kind==='kage')&&!e.past;}),past=E.filter(function(e){return e.kind==='key'&&e.past;});
    if(!cur.length)h+='<div class="card muted">No war now. When your village goes to war, every enemy front’s key shinobi, its front commander and the Kage who leads that army are listed here.</div>';
    var grp={};cur.forEach(function(e){var k=e.war+' — '+(e.front||vname(e.v));(grp[k]=grp[k]||[]).push(e);});
    Object.keys(grp).forEach(function(k){var g=grp[k],dn=g.filter(function(e){return e.dead||e.cap;}).length;h+='<h3>⚔️ '+esc(k)+' <span class="muted">('+dn+'/'+g.length+' down)</span></h3>';g.sort(function(a,c){return (a.kind==='kage'?-1:0)-(c.kind==='kage'?-1:0)||(!!a.dead-!!c.dead)||bbSort(a,c);}).forEach(function(e){h+=bbCard(e,opt);});});
    if(past.length){var pg={};past.forEach(function(e){(pg[e.war]=pg[e.war]||[]).push(e);});h+='<h3>📚 Past wars</h3>';Object.keys(pg).forEach(function(k){h+='<div class="muted" style="margin:6px 0">'+esc(k)+'</div>';pg[k].sort(bbSort).forEach(function(e){h+=bbCard(e,opt);});});}
    return h;}
  if(tab==='s'){var L=E.filter(function(e){return (e.kind==='canon'||e.kind==='rogue'||e.kind==='rival'||e.alsoS)&&!e.dead;}).sort(bbSort);
    h+='<div class="muted" style="margin:6px 0">Every A and S-rank shinobi of the other villages, every rogue and your rivals. Kage-level entries: flee on sight.</div>';L.forEach(function(e){h+=bbCard(e,opt);});return h;}
  if(tab==='side'){var Sd=bbSide();if(!Sd.length)return h+'<div class="card muted">When you go to war, your commander and your comrade appear here, as the enemy’s bingo book lists them.</div>';
    Sd.sort(function(a,c){return (!!a.dead-!!c.dead)||bbSort(a,c);}).forEach(function(e){h+=bbCard(e);});return h;}
  if(tab==='dead'){var F=E.concat(bbSide()).filter(function(e){return e.dead||e.cap||e.gone;}).sort(function(a,c){return ((c.dead&&c.dead.y)||c.cap||0)-((a.dead&&a.dead.y)||a.cap||0);});
    var mine=F.filter(function(e){return e.dead&&e.dead.by==='you';}).length;h+='<div class="muted" style="margin:6px 0">'+F.length+' entries · '+mine+' killed by you.</div>';
    if(!F.length)h+='<div class="card muted">Nobody yet.</div>';F.forEach(function(e){h+=bbCard(e);});return h;}
  return h;}
var BB={tab:'me'};
function bbOpen(tab){if(!S)return;bbS();if(tab)BB.tab=tab;if(HEADLESS)return;modalOn=true;
  $('mbox').innerHTML='<h3>📕 Bingo book</h3><div class="muted">'+fmt(bbTotal())+' ryō on your head · your grade: '+bbGN(bbMyGrade())+'</div>'+bbHTML(BB.tab,{act:bbActBtn})+'<button class="btn" id="bb-x" style="margin-top:8px">Close</button>';
  $('modal').classList.add('on');var mb=$('mbox');mb.scrollTop=0;
  Array.prototype.forEach.call(mb.querySelectorAll('[data-bbt]'),function(b){b.onclick=function(){bbOpen(b.getAttribute('data-bbt'));};});
  Array.prototype.forEach.call(mb.querySelectorAll('[data-bbh]'),function(b){b.onclick=function(){bbAct(b.getAttribute('data-bbh'));};});
  $('bb-x').onclick=function(){modalOn=false;nextModal();render();};}
/* ----- part 2 (v0.5.60): hunt anyone in the book, collect the bounty dead or alive ----- */
function bbHuntable(e){if(!S||!S.alive||e.dead||e.cap||e.gone||e.capE||e.kind==='side'||e.kind==='captive')return false;if(e.v===S.village&&e.kind!=='rogue')return false;return true;}
function bbHuntBlock(e){if((RANK_IDX[S.rank]||0)<2)return 'Genin and up only';if(S.actions<=0)return 'No energy left this year';return '';}
function bbActBtn(e){if(!bbHuntable(e))return '';var bl=bbHuntBlock(e);return '<div class="wd-b"><button class="chip actchip" data-bbh="hunt|'+esc(e.id)+'"'+(bl?' disabled':'')+'>🎯 Hunt for the bounty · 1 energy'+(bl?' ('+bl+')':'')+'</button></div>';}
function bbAct(g){var p=String(g).split('|'),id=p.slice(1).join('|');if(p[0]!=='hunt')return;var e=bbFind(id);if(!e||!bbHuntable(e)||bbHuntBlock(e))return;if(!useAction())return;modalOn=false;$('modal').classList.remove('on');bbHunt(e);save();}
function bbKey(e){var id=e.id.slice(2),fk=S.wt&&S.wt.fk||{},hit=null;Object.keys(fk).forEach(function(k){(fk[k]||[]).forEach(function(q){if(q.id===id)hit={q:q,k:k.split('#')[0]};});});return hit;}
function bbEnemy(e){var en,g=e.g==='K'?'S':e.g,kq=e.kind==='key'?bbKey(e):null;
  if(kq){var q=kq.q;en=q.cid?stEnemy(q.n,q.cid,q.t):genEnemy(q.t);en.name=wtKeyName(q);en.tier=q.t;if(!q.cid&&typeof wtTitled==='function')wtTitled(en,q.t);if(wtWar(kq.k))en.wtKey=kq.k+'|'+q.id;en.lv=Math.max(en.lv||1,TIER_LV[q.t]+(q.t==='S'?4:1));}
  else if(e.cid&&CHAR[e.cid])en=stEnemy(e.n,e.cid,g,e.g==='K'?6:0);
  else{en=stEnemy(e.n,null,g,e.g==='K'?6:0);if(typeof wtTitled==='function')wtTitled(en,g);en.name=e.n+(e.ep?' '+e.ep:'');}
  en.tough=false;en.bbId=e.id;en.v=e.v;return en;}
function bbHunt(e){var en=bbEnemy(e),nm=e.n+(e.ep?' '+e.ep:'');
  fight({kind:'mission',rank:e.g==='K'?'S':e.g,title:'📕 Bounty hunt — '+nm+' ('+fmt(e.b)+' ryō)',enemy:en,lethal:true,deathChance:BB_DIE[e.g]||0.05,deathCause:'Killed hunting '+nm+' for the bounty',noKS:true,bb:e.id,
    onEnd:function(res){if(res==='win'){bbQ(bbWinModal(e,en));return;}log('📕 '+nm+(res==='hold'?' could not be beaten. You held them off and got away.':res==='flee'?' saw you coming. You ran.':' beat you. The bounty stays unclaimed.'),'bad');save();}});}
function bbPay(e,mult,how){var b=bbS(),r=b.e[e.id]||(b.e[e.id]={k:how,y:curYear()});if(r.paid)return 0;var amt=Math.round(e.b*(mult||1));r.paid=amt;S.ryo+=amt;b.paid+=amt;
  var by=S.village!=='village_none'?vname(S.village):'the villages that posted it';log('💰 Bounty collected on '+e.n+': '+fmt(amt)+' ryō, paid by '+by+(how==='cap'?' (alive: +25%)':'')+'.','good');return amt;}
function bbProt(e){try{return !!(e.cid&&typeof ksProt==='function'&&ksProt(e.cid));}catch(x){return false;}}
function bbWinModal(e,en){var nm=e.n+(e.ep?' '+e.ep:''),prot=bbProt(e),ch=[];
  if(!prot)ch.push({text:'🗡️ Kill: collect '+fmt(e.b)+' ryō',k:'kill',fn:function(){bbKill(e,en);}});
  ch.push({text:'⛓️ Take them alive: collect '+fmt(Math.round(e.b*1.25))+' ryō and keep a prisoner',k:'cap',fn:function(){bbCapture(e,en);}});
  ch.push({text:'🕊️ Let them go (no bounty)',k:'go',fn:function(){S.rep=(S.rep||0)+1;if(e.cid){var n=npc(e.cid);if(!n.mt){n.met=1;n.mt={how:'encountered on a bounty hunt',y:curYear()};}n.rel=clamp((n.rel||0)+10,-100,100);}log('🕊️ You let '+nm+' go. The bounty stays on their head.','info');}});
  if((HEADLESS||window.SL_AUTO)&&window.SL_BB){var f=ch.filter(function(x){return x.k===window.SL_BB;});if(f.length)ch=f;}
  return {title:'📕 '+nm+' is beaten',tag:'Bingo book · '+bbGN(e.g),text:nm+' lies at your feet. The bounty is '+fmt(e.b)+' ryō, dead or alive.'+(prot?'\n🔒 '+nm+' must survive for now. You can only take them alive or let them go.':''),choices:ch};}
function bbKill(e,en){ksEnsure();var c={spec:{enemy:en,title:'📕 Bounty hunt'},lethal:true,res:'win'},o={en:en,cid:en.cid||null,ko:null,ctx:en.wtKey?'war':'mission',vic:'foe',rk:e.g==='K'?'S':e.g,only:false};
  ksKill(c,o);var b=bbS(),kq=e.kind==='key'&&!en.wtKey?bbKey(e):null;if(kq&&!kq.q.dead)kq.q.dead=curYear();if(!b.e[e.id])b.e[e.id]={k:'kill',y:curYear()};if(e.kind==='rival'||!en.cid&&!en.wtKey){b.e[e.id].k='kill';b.e[e.id].y=curYear();try{(S.rivals||[]).forEach(function(r){if('r:'+(r.id||r.name)===e.id){r.dead=curYear();r.by='you';r.done=1;}});}catch(x){}}
  if(window.WLEDGER)window.WLEDGER.recordDeath(e.cid||e.n,{name:e.n,year:curYear(),cause:'Eliminated for Bingo Book bounty',source:'bingo',killer:'player',village:e.v||'',tier:e.g||''});
  bbPay(e,1,'kill');save();}
function bbCapture(e,en){var b=bbS(),y=curYear(),kq=e.kind==='key'?bbKey(e):null;
  if(e.cid&&CHAR[e.cid]&&typeof srkCapture==='function'&&!kq){srkCapture(e.cid);}
  else{if(!Array.isArray(S.captives))S.captives=[];S.captives.push({id:e.id,name:e.n+(e.ep?' '+e.ep:''),title:e.ep||'',v:e.v,y:y,bb:1});S.rep=(S.rep||0)+4;
    if(kq){var q=kq.q;q.dead=y;q.cap=y;var war=wtWar(kq.k);if(war&&war.fronts.indexOf(q.v)>=0){var n=wtKilled(war,q.v);log('⛓️ '+wtKeyName(q)+', one of the 8 key shinobi of the '+wtFrontName(war,q.v)+', is your prisoner ('+n+'/8 down).','good');if(n>=8)wtFrontFall(war,q.v);else wtNudge(war,q.v,6,'you captured '+q.n);}}
    else{b.e[e.id]={k:'cap',y:y};if(e.kind==='rival')try{(S.rivals||[]).forEach(function(r){if('r:'+(r.id||r.name)===e.id)r.done=1;});}catch(x){}}
    bbDeed('⛓️ Took '+e.n+' alive for the bounty',e.v!==S.village?e.v:'',bbVal(e.g==='K'?'K':e.g));log('⛓️ You took '+e.n+' alive.','good');}
  if(!b.e[e.id]||b.e[e.id].k!=='cap')b.e[e.id]={k:'cap',y:y};bbPay(e,1.25,'cap');save();}
/* kills and captures anywhere in the game also pay the bounty of a book entry (the War tab, S-rank storylines, duels) */
function bbCollect(id,how){try{var b=bbS(),r=b.e[id];if(r&&r.paid)return;var e=bbFind(id);if(!e||e.kind==='side'||(e.v===S.village&&e.kind!=='rogue'))return;bbPay(e,how==='cap'?1.25:1,how);}catch(x){if(window.SL_DEBUG)throw x;}}
var _bbKD2=wtKeyDown;wtKeyDown=function(key){var p=String(key).split('|'),war=wtWar(p[0]),q=war&&wtKeys(war).filter(function(x){return x.id===p[1];})[0],was=q&&q.dead;var r=_bbKD2.apply(this,arguments);
  if(r&&q&&!was&&q.dead&&!q.cap)bbCollect('k:'+q.id,'kill');return r;};WT.keyDown=wtKeyDown;
var _bbKS2=ksKill;ksKill=function(c,o){var r=_bbKS2.apply(this,arguments);try{var en=o&&o.en||{};if(o.cid&&!en.wtKey&&o.vic==='foe')bbCollect('c:'+o.cid,'kill');}catch(x){if(window.SL_DEBUG)throw x;}return r;};
if(typeof srkCapture==='function'){var _bbSC2=srkCapture;srkCapture=function(cid){var x=_bbSC2.apply(this,arguments);bbCollect('c:'+cid,'cap');return x;};}
/* a bounty hunt has its own dead-or-alive choice: keep the S-rank prisoner pop-up out of it */
var bbNoSrk=0;if(typeof srkIsEnemy==='function'){var _bbSIE=srkIsEnemy;srkIsEnemy=function(c){if(bbNoSrk)return false;return _bbSIE.apply(this,arguments);};}
var _bbFin=finish;finish=function(c,res){bbNoSrk=c&&c.spec&&c.spec.bb?1:0;try{return _bbFin.apply(this,arguments);}finally{bbNoSrk=0;}};combatAPI.finish=finish;
/* ----- bounty hunters come for you when your bounty is high ----- */
function bbHunters(){var b=bbS(),y=curYear();if(!S.alive||S.age<14||(RANK_IDX[S.rank]||0)<2)return null;if(y-(b.hy==null?-99:b.hy)<2)return null;
  var v=null,m=0;Object.keys(b.b).forEach(function(x){if(b.b[x]>m){m=b.b[x];v=x;}});if(m<40000)return null;if(R()>clamp(m/1500000,0.06,0.3))return null;b.hy=y;
  var g=m>=400000?'S':m>=100000?'A':'B',home=v===S.village,K=S.rank==='kage',n=home?'Hunter-nin of '+vname(v):(VILLAGES[v]||{}).s+' bounty hunters',pay=Math.round(m*0.1);
  var txt=(K?'Your guards find the window open. ':'')+(home?'Your own village’s hunter-nin have come for you.':'Your face is in the '+vname(v)+' bingo book with a price of '+fmt(m)+' ryō, and someone wants it.')+'\n\n'+(K?'An assassin squad waits in the dark of the residence.':'A squad of '+n.toLowerCase()+' blocks the road ahead.');
  var ch=[{text:'⚔️ Fight them',k:'fight',fn:function(){var en=stEnemy(n,null,g,1);if(typeof wtTitled==='function')wtTitled(en,g);en.name=n;en.tough=false;
      fight({kind:'mission',rank:g,title:'🧭 '+n,enemy:en,lethal:true,deathChance:BB_DIE[g],deathCause:'Killed by bounty hunters from '+vname(v),noKS:true,
        onEnd:function(res){if(res==='win'){var p=ri(2000,8000)*(g==='S'?4:g==='A'?2:1);S.ryo+=p;S.rep=(S.rep||0)+2;bbDeed('🧭 Beat the '+n.toLowerCase()+' who came for your bounty',v,Math.round(m*0.05));log('🧭 You beat the hunters and take their purse: '+fmt(p)+' ryō. Your legend, and your bounty, grow.','good');}
          else log('🧭 The hunters did not get your head, but they got close.','bad');save();}});}},
    {text:'💰 Pay them to forget you ('+fmt(pay)+' ryō)',k:'pay',fn:function(){if(S.ryo<pay){toast('Not enough ryō');log('🧭 You could not pay. You run for it.','bad');return;}S.ryo-=pay;log('🧭 You pay '+fmt(pay)+' ryō. They leave. For now.','info');}},
    {text:'🏃 Run',k:'run',fn:function(){if(R()<0.6)log('🧭 You lose the hunters in the forest.','info');else{S.health=clamp(S.health-ri(8,18),1,100);log('🧭 They caught you on the run. You escaped wounded.','bad');}}}];
  return {title:'🧭 '+(K?'Assassins in the residence':'Bounty hunters'),tag:'Bingo book · bounty '+fmt(m)+' ryō in '+(VILLAGES[v]||{}).s,text:txt,choices:ch};}
var _bbYr=bbYear;bbYear=function(){_bbYr.apply(this,arguments);try{var m=bbHunters();if(m)bbQ(m);}catch(e){if(window.SL_DEBUG)throw e;}};
/* entry points: ☰ menu (📖 Story group) and the War tab */
var _bbMenu=menu;menu=function(){_bbMenu();var cl=$('m-close');if(!cl||!S)return;cl.insertAdjacentHTML('beforebegin','<button class="btn" id="m-bb">📕 Bingo book</button>');$('m-bb').onclick=function(){$('menu').classList.remove('on');bbOpen();};};
/* v0.5.96: the War tab no longer has its own Bingo book button; it opens from ☰ Menu (one entry, always there) */
var _bbWA=wtAct;wtAct=function(g){if(g==='bb'){bbOpen('war');return;}return _bbWA.apply(this,arguments);};WT.act=wtAct;
window.BB=BB;BB.s=bbS;BB.entries=bbEntries;BB.side=bbSide;BB.html=bbHTML;BB.total=bbTotal;BB.grade=bbMyGrade;BB.deed=bbDeed;BB.find=bbFind;BB.year=bbYear;BB.flee=bbFlee;BB.hunt=bbHunt;BB.huntable=bbHuntable;BB.hunters=bbHunters;BB.win=bbWinModal;BB.enemy=bbEnemy;BB.spy=function(f){bbSpy=f;};BB.open=bbOpen;
