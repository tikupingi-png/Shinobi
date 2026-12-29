/* ---------- warstory.js (v0.5.41): every war is a story ----------
   Tiku: "Give wars a whole story". Every war your village fights (the canon Shinobi World Wars and the world-map wars) gets an arc.
   - Opening: the war gets its own name (the Rice War, the War of Wells...), you learn why it started and who declared it, and you
     see how your village hears the news: the Kage's speech in the square, or your own speech if you are the Kage. Genin and up make a vow.
   - Chronicle: what happened, year by year: the fronts, your attacks, the regions you took, the key shinobi you killed, the all-out battles.
   - Ending: victory, defeat, peace or armistice, decided by how the fronts ended. What it cost (the names on the memorial stone),
     what you did, whether you kept your vow, and a medal or title for those who earned one (S.titles, life timeline).
   - War tab: a 📖 War story card for each war, and 📚 Past wars to reread every war you lived through.
   State (lazy, old saves fine): S.wy={v:1,a:{warKey:arc},past:[arc]};
   arc={k,n,war,kind,why,by,s,sa,vil,fr:[v],vow,ch:[{y,t}],snap:{v:strength},fw:{v:1|0|'p'},me:{kill,atk,cap,ao,aoW},e,out} */
var WY_NAMES=[[/rice|fertile|granar|famine|hunger/i,'Rice War'],[/well|water/i,'War of Wells'],[/sea|route/i,'Sea-Lane War'],[/bloodline/i,'Bloodline War'],
  [/iron|stone|ore/i,'Iron Mountain War'],[/revenge|grudge|dead of the last/i,'War of Old Graves'],[/envoy|patrol|incident/i,'Border Incident War'],
  [/insult|summit/i,'Summit War'],[/border|land/i,'Border War']];
function wyS(){if(!S)return null;var w=S.wy;if(!w||typeof w!=='object'||Array.isArray(w))w=S.wy={};w.v=1;
  if(!w.a||typeof w.a!=='object'||Array.isArray(w.a))w.a={};if(!Array.isArray(w.past))w.past=[];return w;}
function wyWhy(war){if(war.why)return war.why;if(war.kind==='c'){var id=war.w.id;try{if(S.wp&&S.wp[id]&&S.wp[id].why)return S.wp[id].why;}catch(e){}return (typeof WP_CANON!=='undefined'&&WP_CANON[id])||'';}return '';}
function wyBy(war){return war.kind==='c'?'canon':(war.x&&war.x.by)||'ai';}
function wyFoeS(v){return (VILLAGES[v]||{}).s||vname(v);}
function wyThe(a,low){var n=a.kind==='c'?'The '+a.n:a.n;return low?n.replace(/^The /,'the '):n;}
function wyName(war,why){if(war.kind==='c')return war.n;var n='War';for(var i=0;i<WY_NAMES.length;i++)if(WY_NAMES[i][0].test(why||'')){n=WY_NAMES[i][1];break;}
  var t=wyS(),base='The '+n+(war.fronts.length?' against '+wyList(war.fronts.map(vname)):''),nm=base,used={};t.past.concat(Object.keys(t.a).map(function(k){return t.a[k];})).forEach(function(a){used[a.n]=1;});
  if(used[nm]){var ord=['Second','Third','Fourth','Fifth','Sixth'];for(var j=0;j<ord.length&&used[nm];j++)nm='The '+ord[j]+' '+n+(war.fronts.length?' against '+wyList(war.fronts.map(vname)):'');}return nm;}
function wyList(L){return L.length<2?L.join(''):L.slice(0,-1).join(', ')+' and '+L[L.length-1];}
function wyArc(k){var t=wyS();return t&&t.a[k]||null;}
function wyAdd(k,t){var a=typeof k==='string'?wyArc(k):k;if(!a)return;a.ch.push({y:curYear(),t:String(t)});if(a.ch.length>80)a.ch.splice(1,a.ch.length-80);}
function wyMe(k,f,n){var a=wyArc(k);if(!a)return;a.me[f]=(a.me[f]||0)+(n||1);}
function wyKage(){if(!S)return null;if(S.rank==='kage')return {me:1,t:(VILLAGES[S.village]||{}).kage||'Kage'};var k=null;try{k=kageOf(S.village,curYear());}catch(e){}
  var t=(VILLAGES[S.village]||{}).kage||'Kage',n=k&&(k.c&&k.c.name||k.n||k.name)||'';if(k&&k.c&&S.killed&&S.killed[k.c.id]!=null)n='';return {t:t,n:n};}
function wyRk(){return RANK_IDX[S.rank]||0;}
/* ----- opening ----- */
function wyOpen(war){var t=wyS(),why=wyWhy(war),by=wyBy(war),y=curYear(),V=VILLAGES[S.village]||{},foes=wyList(war.fronts.map(vname));
  var a={k:war.k,n:wyName(war,why),war:war.n,kind:war.kind,why:why,by:by,s:y,sa:S.age,vil:S.village,fr:war.fronts.slice(),vow:'',ch:[],snap:{},fw:{},me:{}};t.a[war.k]=a;
  var open=by==='canon'?wyThe(a)+' breaks out. '+vname(S.village)+' is at war with '+foes+'.':by==='player'?'You declared war on '+foes+'.':by==='council'?'The council of '+vname(S.village)+' declared war on '+foes+'.':
    by==='ally'?vname(S.village)+' marches to war beside an ally, against '+foes+'.':foes+' declared war on '+vname(S.village)+'.';
  wyAdd(a,'📜 '+open+(why?' Why: '+why:''));wySnap(war,a);
  var K=wyKage(),rk=wyRk(),txt='',ch=[{text:'Continue'}];
  if(rk<2)txt='The lessons stop halfway through the morning. From the Academy window you watch the Jōnin march out of the gate in long lines, and the adults talk in low voices about '+foes+'.\n\nYou are too young to fight. This war will still shape your life.';
  else if(K.me){txt='The council chamber goes quiet and every eye turns to you. Tomorrow the shinobi of '+vname(S.village)+' march. Tonight they gather in the square to hear their '+K.t+'.\n\nWhat do you tell them?';
    ch=[{text:'🔥 Rally the village: every front fights harder this year (+3)',fn:function(){a.vow='rally';war.fronts.forEach(function(v){wtNudge(war,v,3,'the '+K.t+'’s speech');});wyAdd(a,'🔥 Your speech in the square sends the army out singing.');}},
      {text:'🕊️ Promise them a short war and peace as soon as it can be had',fn:function(){a.vow='peace';wyAdd(a,'🕊️ You promise the village a short war.');}},
      {text:'⚔️ Swear no mercy: hit them hardest at the start (+5, reputation −2)',fn:function(){a.vow='mercy';S.rep=Math.max(0,(S.rep||0)-2);war.fronts.forEach(function(v){wtNudge(war,v,5,'no mercy');});wyAdd(a,'⚔️ You swear no mercy. The first strikes are brutal.');}}];}
  else{txt=(K.n?'The '+K.t+', '+K.n+',':'The '+K.t)+' calls every shinobi of '+vname(S.village)+' to the square. '+(by==='ai'?'“They chose this war. We will finish it.”':by==='canon'?'“The world is on fire. We stand together.”':'“We go to war so that our children don’t have to.”')+'\n\nThe lists of squads go up on the wall. Before you march, you make a vow.';
    ch=[{text:'🔥 Volunteer for the front line',fn:function(){a.vow='front';S.rep=(S.rep||0)+1;wyAdd(a,'🔥 You volunteer for the front line.');}},
      {text:'🛡️ Swear to bring your comrades home',fn:function(){a.vow='guard';wyAdd(a,'🛡️ You swear to bring your comrades home.');}},
      {text:'🗡️ Swear revenge on '+(war.fronts.length===1?vname(war.fronts[0]):'the enemy'),fn:function(){a.vow='revenge';wyAdd(a,'🗡️ You swear revenge on the enemy.');}},
      {text:'🕊️ Pray it ends quickly',fn:function(){a.vow='peace';wyAdd(a,'🕊️ You pray the war ends quickly.');}}];}
  if(typeof tlAdd==='function')tlAdd('📜 '+wyThe(a)+' begins.','bad');log('📜 '+wyThe(a)+' begins. '+(why?'Why: '+why:''),'bad');
  var intro='';try{if(typeof wyCast==='function'){wyCast(war,a);intro=wyCastIntro(a);if(intro)a.ch[0].t+=' '+intro.replace(/\n+/g,' ').trim();}}catch(e){if(window.SL_DEBUG)throw e;}
  wyQ({title:'📜 '+a.n,tag:'War begins · '+y,text:open+(why?'\n\nWhy: '+why:'')+intro+'\n\n'+txt,choices:ch},true);return a;}
/* Passive war notices (the yearly chapter, the war's end, news a child cannot act on) carry no Continue button.
   They are handed to the modal queue with no choices, where Phase 1 (war-year.js) folds every passive war notice into the
   War tab's 📖 War story card. Outside a village war, where nothing folds them, the note is written into that card here. */
function wyNote(a,m){var before=modalQ.length,later=wyLater.length;wyQ(m);
  var queued=modalQ.slice(before).indexOf(m)>=0||wyLater.slice(later).indexOf(m)>=0;if(!queued)return;
  modalQ=modalQ.filter(function(x){return x!==m;});wyLater=wyLater.filter(function(x){return x!==m;});
  a=typeof a==='string'?wyArc(a):a;if(!a)return;var txt=String(m.text||'').replace(/\s*\n+\s*/g,' ').trim(),ti=String(m.title||'').trim();
  var line=ti+(txt?' — '+txt:'');a.ch=Array.isArray(a.ch)?a.ch:[];
  if(!a.ch.some(function(x){return x.y===curYear()&&x.t===line;}))a.ch.push({y:curYear(),t:line,p1:1});if(a.ch.length>120)a.ch.splice(1,a.ch.length-120);
  try{var t=wyS();t.p1=t.p1&&typeof t.p1==='object'?t.p1:{};t.p1.unread=curYear();}catch(e){}}
var wySpy=null,wyDefer=false,wyLater=[];function wyQ(m,first){if(wySpy)wySpy(m);if(wyDefer&&!HEADLESS){wyLater.push(m);return;}if(first&&modalOn&&!HEADLESS){modalQ.unshift(m);return;}queueModal(m);}
/* ----- what the fronts look like now ----- */
function wySnap(war,a){a=a||wyArc(war.k);if(!a)return;war.fronts.forEach(function(v){if(a.fr.indexOf(v)<0)a.fr.push(v);a.snap[v]=Math.round(wtStr(war,v));});
  if(war.kind==='c'){var m=wmEnsure(war.w);if(m&&m.fd)Object.keys(m.fd).forEach(function(v){if(a.fw[v]!=null)return;a.fw[v]=m.fw&&m.fw[v]?1:0;wyAdd(a,(a.fw[v]?'🏆 The '+wtFrontName(war,v)+' is won.':'💀 The '+wtFrontName(war,v)+' collapsed.'));});}
  else Object.keys(war.x.fronts).forEach(function(v){var fr=war.x.fronts[v];if(a.fr.indexOf(v)<0)a.fr.push(v);if(fr.done&&a.fw[v]==null)wyDone(a,v,fr.done);});}
function wyDone(a,v,k){if(a.fw[v]!=null)return;var conq=false;try{var c=S.world&&S.world.conq&&S.world.conq[v];conq=!!(c&&(c.by===S.village||wtAllied(c.by)));}catch(e){}
  a.fw[v]=k==='land'||k==='rep'||(k==='conquered'&&conq)?1:k==='lost'||k==='pay'?0:'p';
  wyAdd(a,a.fw[v]===1?'🏆 '+vname(v)+' is beaten on its front'+(k==='land'?' and gives up land.':k==='rep'?' and pays reparations.':k==='conquered'?' and is conquered.':'.'):a.fw[v]===0?'💀 The '+vname(v)+' front is lost.':'🏳️ Peace with '+vname(v)+' on its front.');}
function wyFrontsLine(war){return war.fronts.map(function(v){var s=Math.round(wtStr(war,v));return wtFrontName(war,v).replace(/^the /,'')+' '+s+' ('+(s>=65?'winning':s>=40?'holding':s>=20?'losing':'collapsing')+')';}).join(', ');}
/* ----- ending ----- */
function wyOutcome(a){var rec=null;if(a.kind==='c'){try{rec=S.wars&&S.wars[a.k.slice(2)];}catch(e){}}var t=S.wt&&S.wt.won||{};
  if(a.vil!==S.village)return 'left';if(t[a.k]||(rec&&rec.out==='victory'))return 'victory';if(rec&&rec.out==='peace')return 'peace';
  var sc=0,pe=0,n=0;a.fr.forEach(function(v){n++;var f=a.fw[v];if(f===1)sc++;else if(f===0)sc--;else if(f==='p')pe++;else{var s=a.snap[v];if(s>=65)sc+=0.5;else if(s<=35)sc-=0.5;}});
  if(n&&pe===n)return 'peace';return sc>0?'victory':sc<0?'defeat':a.kind==='c'?'armistice':pe?'peace':'armistice';}
var WY_OUT={victory:['🏆','Victory'],defeat:['💀','Defeat'],peace:['🕊️','Peace'],armistice:['🏳️','Armistice'],left:['🧭','You left']};
function wyFallen(a){var L=[];(S.log||[]).forEach(function(l){if(l.a<a.sa||!/🕯️/.test(l.t))return;var m=/(?:squadmate|friend|brother|sister|father|mother|son|daughter|cousin|uncle|aunt|husband|wife|partner|comrade|sensei|teammate|Commander|grandfather|grandmother|relative) ([A-ZĀĒĪŌŪ][^ ,.]+(?: [A-ZĀĒĪŌŪ][^ ,.]+)?) (?:was killed|fell|died)/.exec(l.t);
  if(m&&L.indexOf(m[1])<0)L.push(m[1]);else if(!m)L.push('');});return L;}
function wyScore(a){var m=a.me||{};return (m.kill||0)*3+(m.cap||0)*2+(m.atk||0)+(m.aoW||0)*3+(m.ao||0);}
function wyEnd(a){if(!S||!S.alive)return;var t=wyS();if(!t.a[a.k])return;delete t.a[a.k];a.e=a.seen||curYear();a.out=wyOutcome(a);var o=WY_OUT[a.out],m=a.me||{},yrs=a.e-a.s;
  var N=wyThe(a),nl=wyThe(a,1),head={victory:N+' is over. '+vname(a.vil)+' won.',defeat:N+' is over. '+vname(a.vil)+' lost.',peace:N+' ends at the peace table.',armistice:N+' ends in an armistice. Nobody truly won; everybody is exhausted.',left:'You left '+vname(a.vil)+' while '+nl+' went on.'}[a.out];
  var did=[];if(m.kill)did.push('killed '+m.kill+' of the enemy’s key shinobi');if(m.cap)did.push('took '+m.cap+' region'+(m.cap>1?'s':''));if(m.atk)did.push('won '+m.atk+' attack'+(m.atk>1?'s':''));
  if(m.ao)did.push('fought in '+m.ao+' all-out battle'+(m.ao>1?'s':'')+(m.aoW?' ('+m.aoW+' won)':''));
  var fallen=wyFallen(a),names=fallen.filter(Boolean),txt=head+' It lasted '+(yrs<1?'less than a year':yrs+' year'+(yrs>1?'s':''))+'.';
  txt+='\n\n'+(did.length?'You '+did.join(', ')+'.':wyRk()<2?'You were too young to fight. You grew up in its shadow.':'You served without making a name for yourself.');
  if(fallen.length)txt+='\n\n🪦 '+(names.length?'Names carved on the memorial stone: '+names.slice(0,5).join(', ')+(fallen.length>names.slice(0,5).length?' and '+(fallen.length-names.slice(0,5).length)+' more':'')+'.':fallen.length+' people close to you did not come home.');
  else if(wyRk()>=2)txt+='\n\n🪦 The memorial stone gets new names, but none of them are yours to mourn.';
  var vw={front:'You asked for the front line, and you got it.',guard:fallen.length?'You swore to bring your comrades home. '+fallen.length+' did not come back.':'You kept your vow: everyone you swore to protect came home.',
    revenge:m.kill?'You swore revenge, and '+m.kill+' of their best paid for it.':'You swore revenge. It never came.',peace:a.out==='peace'||a.out==='armistice'?'You hoped for peace, and in the end it came.':'You hoped for peace. It came only after one side broke.',
    rally:'You rallied the village in the square on the first night.',mercy:'You swore no mercy. The other villages will remember that.'}[a.vow];if(vw)txt+='\n\n'+vw;
  var sc=wyScore(a),medal='';if(a.out!=='left'&&wyRk()>=2){if(S.rank==='kage')medal=(a.out==='victory'?'Victorious ':a.out==='defeat'?'Defeated ':'Wartime ')+((VILLAGES[S.village]||{}).kage||'Kage')+' of '+nl;
    else if(sc>=10&&a.out==='victory')medal='Hero of '+nl;else if(sc>=6&&a.out==='defeat')medal='Last to leave the field in '+nl;else if(sc>=3)medal='Medal of Valour, '+nl;}
  if(medal){S.titles=Array.isArray(S.titles)?S.titles:[];if(S.titles.indexOf(medal)<0)S.titles.push(medal);S.rep=(S.rep||0)+(sc>=10?10:4);txt+='\n\n🎖️ '+medal+'.';a.medal=medal;}
  if(a.out==='victory'&&wyRk()>=2)S.rep=(S.rep||0)+3;
  try{if(typeof wyFates==='function')txt+=wyFates(a);}catch(e){if(window.SL_DEBUG)throw e;}
  wyAdd(a,o[0]+' '+head);a.sum=txt;t.past.push(a);if(t.past.length>20)t.past.shift();
  if(typeof tlAdd==='function')tlAdd(o[0]+' '+N+' ends: '+o[1].toLowerCase()+'.'+(medal?' 🎖️ '+medal+'.':''),a.out==='victory'?'good':a.out==='defeat'?'bad':'info');
  log(o[0]+' '+head+(medal?' 🎖️ '+medal+'.':''),a.out==='victory'?'good':a.out==='defeat'?'bad':'info');
  wyNote(a,{title:o[0]+' '+o[1]+': '+a.n,tag:'War ends · '+a.e,text:txt});}
/* ----- the yearly check: new wars open, ended wars close, ongoing wars get a line ----- */
function wyCheck(yearly){if(!S||!S.alive||S.village==='village_none')return;var t=wyS(),wars=wtWars(),on={};
  wars.forEach(function(war){on[war.k]=1;var a=t.a[war.k];if(!a){if(t.done&&t.done[war.k])return;a=wyOpen(war);a.seen=curYear();return;}a.seen=curYear();wySnap(war,a);
    if(yearly&&a.s<curYear()&&a.ly!==curYear()){a.ly=curYear();wyAdd(a,'📅 '+wyFrontsLine(war)+'.');}});
  Object.keys(t.a).forEach(function(k){if(!on[k]){t.done=t.done||{};t.done[k]=1;wyEnd(t.a[k]);}});}
var _wyAge=ageUp;ageUp=function(){var a=S&&S.age;var r=_wyAge.apply(this,arguments);if(S&&S.alive&&S.age!==a){try{wyCheck(true);}catch(e){if(window.SL_DEBUG)throw e;}}return r;};
/* wars declared during the year open at once (the opening pop-up waits in the queue, so the world map stays on its Forces tab); a world war whose last front closes ends at once */
if(typeof wdStartWar==='function'){var _wyStart=wdStartWar;wdStartWar=function(){var x=_wyStart.apply(this,arguments);wyDefer=true;try{wyCheck(false);}catch(e){if(window.SL_DEBUG)throw e;}finally{wyDefer=false;}return x;};}
if(typeof wdEndCheck==='function'){var _wyEC=wdEndCheck;wdEndCheck=function(x){try{var a=x&&wyArc(x.id);if(a)Object.keys(x.fronts).forEach(function(v){if(a.fr.indexOf(v)<0)a.fr.push(v);if(x.fronts[v].done)wyDone(a,v,x.fronts[v].done);else a.snap[v]=Math.round(x.fronts[v].s);});}catch(e){if(window.SL_DEBUG)throw e;}
  var r=_wyEC.apply(this,arguments);try{if(x&&wyArc(x.id)&&!(S.world.wars||[]).some(function(q){return q===x;})){var t=wyS();t.done=t.done||{};t.done[x.id]=1;wyEnd(t.a[x.id]);}}catch(e){if(window.SL_DEBUG)throw e;}return r;};}
/* ----- the chronicle: what you did ----- */
var _wyAE=wtAttackEnd;wtAttackEnd=function(war,v,r,res){var o=_wyAE.apply(this,arguments);try{if(war&&wyArc(war.k)){if(res==='win')wyMe(war.k,'atk');
  if(o==='capital')wyAdd(war.k,'🏯 You stormed '+r[1]+', the capital of '+vname(v)+'.');else if(o==='taken')wyAdd(war.k,'🚩 You took '+r[1]+'.');else if(o==='pushed')wyAdd(war.k,'⚔️ You pushed into '+r[1]+'.');else if(o==='lost')wyAdd(war.k,'⚔️ Your attack on '+r[1]+' was thrown back.');}}catch(e){if(window.SL_DEBUG)throw e;}return o;};
var _wyCap=wtCapture;wtCapture=function(war){var r=_wyCap.apply(this,arguments);try{if(war&&wyArc(war.k))wyMe(war.k,'cap');}catch(e){}return r;};
var _wyKD=wtKeyDown;wtKeyDown=function(key){var p=String(key).split('|'),war=wtWar(p[0]),q=war&&wtKeys(war).filter(function(x){return x.id===p[1];})[0],was=q&&q.dead;var r=_wyKD.apply(this,arguments);
  try{if(r&&q&&!was&&wyArc(p[0])){wyMe(p[0],'kill');wyAdd(p[0],'🎯 You killed '+wtKeyName(q)+' of '+vname(q.v)+'.');}}catch(e){if(window.SL_DEBUG)throw e;}return r;};
WT.keyDown=wtKeyDown;WT.attackEnd=wtAttackEnd;
if(typeof aoAfter==='function'){var _wyAO=aoAfter;aoAfter=function(war,v,r,duel){var o=_wyAO.apply(this,arguments);try{if(war&&wyArc(war.k)&&S&&S.alive){wyMe(war.k,'ao');if(r&&r.win)wyMe(war.k,'aoW');
  wyAdd(war.k,'🔥 The all-out battle at the '+wtFrontName(war,v)+(r&&r.win?' is won.':' is lost.')+(duel?'':' You held the line at the rear.'));}}catch(e){if(window.SL_DEBUG)throw e;}return o;};}
/* ----- the War tab: 📖 War story and 📚 Past wars ----- */
function wyChHTML(a,open){var L=a.ch.slice(),h='<details'+(open?' open':'')+' class="card"><summary><b>📖 '+esc(a.n)+'</b> <span class="muted">since '+a.s+(a.vow?' · your vow: '+esc({front:'the front line',guard:'bring them home',revenge:'revenge',peace:'peace',rally:'rally the village',mercy:'no mercy'}[a.vow]||a.vow):'')+'</span>'+
  (L.length?'<div class="muted" style="font-size:12px">Latest: '+esc(L[L.length-1].t)+'</div>':'')+'</summary>';
  h+=L.map(function(c){return '<div style="margin-top:4px;font-size:13px"><span class="muted">'+c.y+'</span> '+esc(c.t)+'</div>';}).join('')+'</details>';return h;}
function wyPastHTML(){var t=wyS();if(!t||!t.past.length)return '';return '<h3>📚 Past wars</h3>'+t.past.slice().reverse().map(function(a){var o=WY_OUT[a.out]||['📜',''];
  return '<details class="card"><summary><b>'+o[0]+' '+esc(a.n)+'</b> <span class="muted">'+a.s+'–'+a.e+' · '+esc(o[1])+(a.medal?' · 🎖️':'')+'</span></summary><div class="mt" style="white-space:pre-wrap;margin:6px 0">'+esc(a.sum||'')+'</div>'+
    a.ch.map(function(c){return '<div style="margin-top:4px;font-size:13px"><span class="muted">'+c.y+'</span> '+esc(c.t)+'</div>';}).join('')+'</details>';}).join('');}
var _wyHTML=wtHTML;wtHTML=function(){var h=_wyHTML.apply(this,arguments);try{var t=wyS(),ks=Object.keys(t.a);if(ks.length){var s='<h3>📖 War story</h3>'+ks.map(function(k,i){return wyChHTML(t.a[k],false);}).join('');
    var i=h.indexOf('</h2>');h=i>=0?h.slice(0,i+5)+s+h.slice(i+5):s+h;}
  var p=wyPastHTML();if(p){var j=h.lastIndexOf('<button class="btn" data-wt="map">');h=j>=0?h.slice(0,j)+p+h.slice(j):h+p;}}catch(e){if(window.SL_DEBUG)throw e;}return h;};
WT.html=wtHTML;
window.WY={ensure:wyS,check:wyCheck,open:wyOpen,end:wyEnd,arc:wyArc,add:wyAdd,outcome:wyOutcome,name:wyName,fallen:wyFallen,html:wtHTML,spy:function(f){wySpy=f;}};

/* v0.5.42 (Tiku: wars need a whole story) — the cast. Every war has three people with their own arcs:
   - your nemesis: one of the enemy's key shinobi (the strongest on your front). They raid your camp, kill people you know, and at the
     climax wait for you in a final duel. Kill them (or they die another way), or they live to see the war's end.
   - your commander: a Jōnin of your own village (a canon one when the timeline allows). Heroic stands, wounds, capture, death
     (a canon commander dies in the year canon says).
   - your comrade: someone from your squad (for the Kage: your aide; for a child: an older neighbour at the front). They can save
     your life, be captured (rescue them, trade a prisoner, or leave them), lose their nerve (talk them round, let them go, report
     them), or fall.
   One cast moment per war year; the important ones are pop-ups with choices. The ending tells each person's fate.
   State: arc.cast={foe:{n,v,cid,kid,t,st,y},cmd:{n,cid,st,y},cm:{n,sx,st,y,bond}}; st: ok|hurt|hero|captured|home|dead|fled|spared */
function wySur(v){var L=(typeof HX_SUR!=='undefined'&&HX_SUR[v])||[];return L.length?pickA(L):'';}
function wyPerson(v,sx){for(var i=0;i<12;i++){var sn=wySur(v),n=nameFor(sx)+(sn?' '+sn:'');if(!(typeof wtBadName==='function'&&wtBadName(n))&&n.split(' ')[0]!==S.name)return n;}return nameFor(sx);}
function wyCmdPick(){var y=curYear(),L=D.chars.filter(function(c){if(c.village!==S.village||'AS'.indexOf(c.tier)<0)return false;var a=charAgeIn(c,y);if(a==null||a<24||a>62||!canonAlive(c.id,y))return false;
  if(S.killed&&S.killed[c.id]!=null)return false;var k=null;try{k=kageOf(S.village,y);}catch(e){}if(k&&k.c&&k.c.id===c.id)return false;if(S.partner&&S.partner.charId===c.id)return false;return !(typeof wtBadName==='function'&&wtBadName(c.name));});
  if(L.length)return pickA(L);
  return typeof pickCanon==='function'?(pickCanon({village:S.village,minTier:'B',minAge:20,maxAge:68,allowKage:false,excludeIds:S.partner&&S.partner.charId?[S.partner.charId]:[]})||pickCanon({village:S.village,minAge:18,allowKage:false})):null;}
function wyCast(war,a){if(a.cast)return a.cast;var p=wtPost(),v=p&&p.war.k===war.k?p.v:war.fronts[0],foe=null;
  try{var ks=wtFrontKeys(war,v).filter(function(q){return !q.dead;});ks.sort(function(x,y){return (y.cid?1:0)-(x.cid?1:0)||'SABCD'.indexOf(x.t)-'SABCD'.indexOf(y.t);});var q=ks[0];
    if(q)foe={n:wtKeyName(q),v:q.v,cid:q.cid||'',kid:q.id,t:q.t,st:'ok'};}catch(e){if(window.SL_DEBUG)throw e;}
  if(!foe){var fc=typeof pickCanon==='function'?(pickCanon({village:v,minTier:'B',minAge:16,allowKage:false})||pickCanon({village:v,minAge:14,allowKage:false})):null;
    foe=fc?{n:fc.name,v:v,cid:fc.id,kid:'',t:fc.tier||'A',st:'ok'}:{n:wyPerson(v,R()<0.5?'f':'m')+' '+pickA(WT_EP2),v:v,cid:'',kid:'',t:'A',st:'ok'};}
  var c=wyCmdPick(),cmd=c?{n:c.name,cid:c.id,st:'ok'}:{n:wyPerson(S.village,R()<0.6?'m':'f'),cid:'',st:'ok'};
  var cmEx=[cmd.cid].filter(Boolean);
  var cmc=typeof pickCanon==='function'?(pickCanon({village:S.village,minAge:Math.max(13,S.age-8),maxAge:S.age+12,allowKage:false,excludeIds:cmEx})||pickCanon({village:S.village,minAge:13,allowKage:false,excludeIds:cmEx})):null;
  var sx=cmc?(typeof sexOf==='function'?sexOf(cmc):'m'):(R()<0.5?'f':'m');
  a.cast={foe:foe,cmd:cmd,cm:{n:cmc?cmc.name:wyPerson(S.village,sx),cid:cmc?cmc.id:'',sx:sx,st:'ok',bond:40}};return a.cast;}
function wyHe(c){return c.sx==='f'?'she':'he';}function wyHim(c){return c.sx==='f'?'her':'him';}function wyHis(c){return c.sx==='f'?'her':'his';}
function wyCastIntro(a){var c=a.cast,rk=wyRk();if(!c)return '';return '\n\n👥 '+(S.rank==='kage'?'Your field commander: '+c.cmd.n+'. Your aide at your side: '+c.cm.n+'.':
  rk<2?'Your older neighbour '+c.cm.n+' marches out with the first squads, under Commander '+c.cmd.n+'.':'Your commander: '+c.cmd.n+'. In your squad: '+c.cm.n+', who '+pickA(['shares your tent','trained beside you for years','never stops joking, even now','writes letters home every night'])+'.')+
  '\n🎯 The enemy’s name on every tongue: '+c.foe.n+' of '+vname(c.foe.v)+'.';}
/* the nemesis' key shinobi died (by you or anyone) */
function wyFoeDead(a){var f=a.cast&&a.cast.foe;if(!f||f.st==='dead'||!f.kid)return f&&f.st==='dead';var t=S.wt&&S.wt.fk||{},d=false;Object.keys(t).forEach(function(k){(t[k]||[]).forEach(function(q){if(q.id===f.kid&&q.dead)d=true;});});
  if(d){f.st='dead';f.y=f.y||curYear();}return d;}
var _wyKD2=wtKeyDown;wtKeyDown=function(key){var r=_wyKD2.apply(this,arguments);try{var p=String(key).split('|'),a=wyArc(p[0]),f=a&&a.cast&&a.cast.foe;
  if(r&&f&&f.kid===p[1]&&f.st!=='dead'){f.st='dead';f.y=curYear();f.by='you';wyAdd(a,'☠️ You killed '+f.n+', your nemesis. The enemy line wavers.');if(S.flags)S.flags.wyNem=curYear();
    var war=wtWar(p[0]);if(war&&war.fronts.indexOf(f.v)>=0)wtNudge(war,f.v,8,'their champion '+f.n+' is dead');}}catch(e){if(window.SL_DEBUG)throw e;}return r;};WT.keyDown=wtKeyDown;
function wyCmDie(a,how){var c=a.cast.cm;if(c.st==='dead')return;c.st='dead';c.y=curYear();S.trauma=clamp((S.trauma||0)+8,0,100);S.happiness=clamp((S.happiness||50)-10,0,100);
  log('🕯️ Your comrade '+c.n+' fell in '+wyThe(a,1)+'. '+how,'bad');wyAdd(a,'🕯️ '+c.n+' fell. '+how);}
function wyCmdDie(a,how){var c=a.cast.cmd;if(c.st==='dead')return;c.st='dead';c.y=curYear();log('🕯️ Commander '+c.n+' fell in '+wyThe(a,1)+'. '+how,'bad');wyAdd(a,'🕯️ Commander '+c.n+' fell. '+how);}
/* a war fight in the story: the nemesis (their key shinobi entry, so a kill counts) or a generic foe */
function wyFight(war,a,title,foe,rk,onEnd){var en;if(foe&&foe.kid){var q=null;wtKeys(war).forEach(function(x){if(x.id===foe.kid)q=x;});if(q&&!q.dead){en=q.cid?stEnemy(q.n,q.cid,q.t):genEnemy(q.t);en.name=wtKeyName(q);en.tier=q.t;en.wtKey=war.k+'|'+q.id;en.tough=false;if(!q.cid)wtTitled(en,q.t);}}
  if(!en){var fv=(foe&&foe.v)||war.fronts[0];en=typeof canonEnemy==='function'?canonEnemy(rk||wtRank(),{strict:1,village:fv,minAge:16,allowKage:false}):genEnemy(rk||wtRank());if(!en.canon)en.name=(VILLAGES[fv]||{}).s+' '+en.name.replace(/^Tough /,'');}
  wtFight({kind:'mission',rank:en.tier||rk||wtRank(),title:title,enemy:en,lethal:true,deathChance:0.05,deathCause:'Killed in '+wyThe(a,1),onEnd:function(res){try{onEnd&&onEnd(res);}catch(e){if(window.SL_DEBUG)throw e;}save();}});}
var WY_BEATS=[
 {id:'first',w:function(a,war){var f=a.cast.foe;return !a.first&&wtCanAct()&&wyRk()>=2&&f.st!=='dead'&&f.st!=='spared'&&war.fronts.indexOf(f.v)>=0&&!wyKnown()[wyKey(f)]&&!wyKnows(f)?2:0;},go:function(war,a){wyFirst(war,a);}},
 {id:'raid',w:function(a,war){var f=a.cast.foe;return f.st!=='dead'&&f.st!=='spared'&&(f.rd||0)<2&&war.fronts.indexOf(f.v)>=0?2:0;},go:function(war,a){var f=a.cast.foe,c=a.cast.cm,n=ri(2,6);f.rd=(f.rd||0)+1;wtNudge(war,f.v,-3,f.n+'’s night raid');
   var txt=f.n+' hit '+(wyRk()<2?'the supply camp at the border':'your camp')+' at night. '+n+' shinobi of '+vname(S.village)+' died before the alarm was raised.';wyAdd(a,'🌙 '+f.n+' raided the camp at night. '+n+' dead.');
   if(wyRk()<2||!wtCanAct()){if(c.st==='ok'&&R()<0.3){c.st='hurt';txt+=' '+c.n+' was among the wounded.';}wyNote(a,{title:'🌙 Night raid',tag:a.n,text:txt});return;}
   wyQ({stillValid:()=>!!wtWar(war.k)&&wtCanAct()&&!wyFoeDead(a),title:'🌙 Night raid',tag:a.n,text:txt+'\n\nYou see '+f.n+' slipping back toward the enemy line.',choices:[
     {text:'⚔️ Chase '+f.n+' (a deadly fight)',fn:function(){wyFight(war,a,'🌙 Chase '+f.n,f,f.t,function(res){if(res==='win'){if(!wyFoeDead(a)){f.st='hurt';wyAdd(a,'⚔️ You caught '+f.n+' and left a scar they will remember.');}}else{wyAdd(a,'⚔️ '+f.n+' got away from you.');if(c.st==='ok'&&R()<0.25)wyCmDie(a,'Killed covering your retreat.');}});}},
     {text:'🛡️ Stay and protect the wounded',fn:function(){S.rep=(S.rep||0)+1;if(c.st==='ok'||c.st==='hurt'){c.bond=clamp((c.bond||40)+10,0,100);c.st='ok';wyAdd(a,'🛡️ You stayed with the wounded. '+c.n+' will not forget it.');}else wyAdd(a,'🛡️ You stayed with the wounded and got them all to the medics.');}}]});}},
 {id:'stand',w:function(a){return a.cast.cmd.st==='ok'||a.cast.cmd.st==='hero'?2:0;},go:function(war,a){var c=a.cast.cmd,v=pickA(war.fronts);wtNudge(war,v,5,'Commander '+c.n+'’s stand');
   if(R()<0.2){wyCmdDie(a,'Holding the '+wtFrontName(war,v)+' alone so the others could fall back.');wyQ({title:'🕯️ The commander’s last stand',tag:a.n,text:'Commander '+c.n+' held the '+wtFrontName(war,v)+' alone long enough for everyone else to get out. '+(wyRk()<2?'The village holds a funeral without a body.':'You were one of the ones who got out.'),choices:[
     {text:'🕯️ Stand at the funeral and remember '+wyHim(c),fn:function(){S.happiness=clamp((S.happiness||50)-3,0,100);wyAdd(a,'🕯️ You stood at the funeral for Commander '+c.n+'.');}},
     {text:'⚔️ Swear to hold the line '+wyHe(c)+' held',fn:function(){S.rep=(S.rep||0)+2;S.trauma=clamp((S.trauma||0)+3,0,100);wyAdd(a,'⚔️ You swore to hold the line Commander '+c.n+' held.');}}]});}
   else{c.st='hero';wyAdd(a,'🦅 Commander '+c.n+' broke the enemy at the '+wtFrontName(war,v)+'. The whole army knows the name now.');log('🦅 Commander '+c.n+' broke the enemy at the '+wtFrontName(war,v)+'.','good');}}},
 {id:'save',w:function(a){return a.cast.cm.st==='ok'&&wyRk()>=2&&!a.cast.cm.sv?2:0;},go:function(war,a){var c=a.cast.cm;c.sv=1;c.bond=clamp((c.bond||40)+15,0,100);
   if(R()<0.5){wyAdd(a,'🤝 '+c.n+' pulled you out of a collapsing trench. You owe '+wyHim(c)+' your life.');wyQ({title:'🤝 '+c.n,tag:a.n,text:'A wall of earth came down on your position. '+c.n+' dug you out with bare hands while kunai flew overhead.\n\n“You’d have done the same,” '+wyHe(c)+' says.',choices:[
     {text:'🤝 Swear to repay '+wyHim(c),fn:function(){c.bond=clamp((c.bond||40)+10,0,100);wyAdd(a,'🤝 You swore to repay '+c.n+'.');}},
     {text:'😶 Say nothing and go back to the line',fn:function(){S.happiness=clamp((S.happiness||50)-2,0,100);wyAdd(a,'😶 You said nothing to '+c.n+' and went back to the line.');}}]});}
   else{S.rep=(S.rep||0)+1;wyAdd(a,'🤝 You carried '+c.n+' back across the line under fire.');wyQ({title:'🤝 '+c.n,tag:a.n,text:c.n+' was hit and went down in the open. You went back for '+wyHim(c)+' and carried '+wyHim(c)+' across the line under fire.',choices:[
     {text:'🩹 Stay with '+wyHim(c)+' until the medic is done',fn:function(){c.bond=clamp((c.bond||40)+8,0,100);wyAdd(a,'🩹 You stayed with '+c.n+' until the medic was done.');}},
     {text:'⚔️ Leave '+wyHim(c)+' with the medics and go back to the line',fn:function(){S.rep=(S.rep||0)+1;c.bond=clamp((c.bond||40)-3,0,100);wyAdd(a,'⚔️ You left '+c.n+' with the medics and went back to the line.');}}]});}}},
 {id:'capt',w:function(a){return !a.cast.cm.cp&&(a.cast.cm.st==='ok'||a.cast.cm.st==='hurt')?1:0;},go:function(war,a){var c=a.cast.cm,f=a.cast.foe;c.st='captured';c.cp=1;c.y=curYear();wyAdd(a,'⛓️ '+c.n+' was captured by '+vname(f.v)+'.');
   var ch=[];if(wtCanAct()&&wyRk()>=2)ch.push({text:'🗡️ Go in and rescue '+wyHim(c)+' (a deadly fight)',fn:function(){wyFight(war,a,'⛓️ Rescue '+c.n,null,wtRank(),function(res){if(res==='win'){c.st='ok';c.bond=clamp((c.bond||40)+20,0,100);S.rep=(S.rep||0)+3;wyAdd(a,'🗡️ You broke '+c.n+' out of the enemy camp.');log('🗡️ You rescued '+c.n+'.','good');}
       else if(R()<0.5)wyCmDie(a,'Killed in the enemy camp when the rescue failed.');else wyAdd(a,'⛓️ The rescue failed. '+c.n+' is still a prisoner.');});}});
   if(Array.isArray(S.captives)&&S.captives.length)ch.push({text:'🔁 Trade one of your prisoners for '+wyHim(c),fn:function(){var p=S.captives.shift();c.st='ok';wyAdd(a,'🔁 You traded '+p.name+' for '+c.n+'.');log('🔁 '+c.n+' is back: you traded your prisoner '+p.name+'.','good');}});
   ch.push({text:'😶 Leave '+wyHim(c)+': the war comes first',fn:function(){c.bond=clamp((c.bond||40)-30,0,100);wyAdd(a,'😶 Nobody went for '+c.n+'.');}});
   wyQ({stillValid:()=>!!wtWar(war.k)&&c.st==='captured',title:'⛓️ '+c.n+' is taken',tag:a.n,text:c.n+' was taken alive in an ambush and dragged behind the '+vname(f.v)+' line. Prisoners there do not last long.',choices:wyRk()<2?[{text:'Continue'}]:ch});}},
 {id:'waver',w:function(a){return a.cast.cm.st==='ok'&&wyRk()>=2&&(a.cast.cm.bond||40)<70?1:0;},go:function(war,a){var c=a.cast.cm;
   wyQ({stillValid:()=>!!wtWar(war.k)&&c.st==='ok',title:'🌫️ '+c.n+' wants to go home',tag:a.n,text:'Late at night '+c.n+' tells you '+wyHe(c)+' is leaving before dawn. “I can’t do another year of this.” If '+wyHe(c)+' is caught, deserters are punished.',choices:[
     {text:'🗣️ Talk '+wyHim(c)+' round',fn:function(){if(R()<0.4+(c.bond||40)/200){c.bond=clamp((c.bond||40)+10,0,100);wyAdd(a,'🗣️ You talked '+c.n+' out of deserting.');}else{c.st='home';c.y=curYear();wyAdd(a,'🌫️ '+c.n+' left before dawn anyway.');}}},
     {text:'🚪 Let '+wyHim(c)+' go and say nothing',fn:function(){c.st='home';c.y=curYear();wyAdd(a,'🚪 You let '+c.n+' slip away and covered for '+wyHim(c)+'.');}},
     {text:'📜 Report '+wyHim(c),fn:function(){c.st='jail';c.y=curYear();S.rep=(S.rep||0)+1;S.happiness=clamp((S.happiness||50)-5,0,100);wyAdd(a,'📜 You reported '+c.n+'. '+(c.sx==='f'?'She':'He')+' sits out the war in a cell.');}}]});}},
 {id:'kill',w:function(a,war){return war.fronts.indexOf(a.cast.foe.v)>=0&&a.cast.foe.st!=='dead'&&a.cast.foe.st!=='spared'&&a.cast.cm.st==='ok'&&curYear()-a.s>=2?0.8:0;},go:function(war,a){var f=a.cast.foe,c=a.cast.cm;wyCmDie(a,'Killed by '+f.n+'.');
   wyQ({title:'🕯️ '+c.n,tag:a.n,text:f.n+' killed '+c.n+' on the '+wtFrontName(war,f.v)+'. '+(wyRk()<2?'The letters stop coming.':'You find '+wyHis(c)+' forehead protector in the mud.')+(wyRk()>=2?'\n\nThe next time you meet '+f.n+', it is personal.':''),choices:wyRk()<2?[
     {text:'🕯️ Ask what happened to '+c.n,fn:function(){S.trauma=clamp((S.trauma||0)+2,0,100);wyAdd(a,'🕯️ You asked what happened to '+c.n+'.');}},
     {text:'🚪 Say nothing and go to your room',fn:function(){S.happiness=clamp((S.happiness||50)-3,0,100);}}]:[
     {text:'🕯️ Keep '+wyHis(c)+' forehead protector',fn:function(){S.trauma=clamp((S.trauma||0)+3,0,100);wyAdd(a,'🕯️ You kept '+c.n+'’s forehead protector.');}},
     {text:'⚔️ Swear to make '+f.n+' pay for '+c.n,fn:function(){S.trauma=clamp((S.trauma||0)+2,0,100);S.rep=(S.rep||0)+1;wyAdd(a,'⚔️ You swore to make '+f.n+' pay for '+c.n+'.');}}]});}},
 {id:'cmdhurt',w:function(a){return a.cast.cmd.st==='ok'||a.cast.cmd.st==='hero'?1:0;},go:function(war,a){var c=a.cast.cmd;if(c.cid||R()<0.6){c.st='hurt';wyAdd(a,'🩹 Commander '+c.n+' was badly wounded and carried to the field hospital.');}else{c.st='captured';c.y=curYear();wyAdd(a,'⛓️ Commander '+c.n+' was captured. A younger Jōnin takes over.');}}},
 {id:'letter',w:function(a){return a.cast.cm.st==='ok'||a.cast.cm.st==='hurt'?1:0;},go:function(war,a){var c=a.cast.cm;if(c.st==='hurt')c.st='ok';wyAdd(a,'✉️ '+pickA([c.n+' got a letter from home and read it to the whole squad.',c.n+' carved a little wooden fox for you by the campfire.',c.n+' made you promise to drink together when it is over.',c.n+' is back on '+wyHis(c)+' feet.']));}}];
function wyBeat(war,a){if(!a.cast)wyCast(war,a);var L=WY_BEATS.filter(function(b){return b.w(a,war)>0;});if(!L.length)return;var tot=0;L.forEach(function(b){tot+=b.w(a,war);});var x=R()*tot,b=L[L.length-1];
  for(var i=0;i<L.length;i++){x-=L[i].w(a,war);if(x<0){b=L[i];break;}}b.go(war,a);}
/* the final duel: once a front is close to being decided, or from the war's third year */
function wyDuelDue(war,a){var f=a.cast&&a.cast.foe;if(!f||f.st==='dead'||a.duel||!wtCanAct()||wyRk()<2||wyFoeDead(a))return false;if(war.fronts.indexOf(f.v)<0)return false;var s=wtStr(war,f.v);return s>=80||s<=20||(a.act===3||!a.act&&curYear()-a.s>=3)&&R()<0.6*wyBoost();}
/* v0.5.193: a famous enemy only calls your name when there is a reason to know it. Memory: S.wy.known[foe]={y,how} */
function wyKey(f){return f.cid||f.n;}
function wyKnown(){var t=wyS();return t.known=t.known||{};}
function wySee(f){var F=f.cid&&CHAR[f.cid]&&sexOf(CHAR[f.cid])==='f';return {he:F?'she':'he',He:F?'She':'He',him:F?'her':'him',his:F?'her':'his'};}
function wyMeetFoe(f,how){wyKnown()[wyKey(f)]={y:curYear(),how:how};
  if(f.cid&&CHAR[f.cid]){var n=npc(f.cid);n.met=1;if(!n.mt)n.mt={how:'met on the battlefield',y:curYear()};}}
function wyKnows(f){
  var y=curYear(),k=wyKnown()[wyKey(f)],w=null,m=S.wf&&S.wf.met||{};
  if(S.rank==='kage'||(S.posts||[]).indexOf('jonin_cmdr')>=0)return 'You lead this army. '+f.n+' has come for its head.';
  Object.keys(m).forEach(function(id){var q=m[id];if(q.out!=='ally'&&q.fights>0&&(q.n===f.n||WF_BY[id]&&WF_BY[id].cid&&WF_BY[id].cid===f.cid))w=q;});
  if(w&&w.y<y)return '“You again. I remember year '+w.y+'.”';
  if(k&&k.how!=='ran'&&y-k.y>=2&&wyRk()>=3)return {gap:'“The one from the gap in the line. You have grown.”',fell:'“You. I thought I had killed you.”',carry:'“You carried somebody past me once. I let you go. I will not do it twice.”'}[k.how];
  if(S.bb&&S.bb.b&&S.bb.b[f.v]>=60000)return 'Your face is in the bingo book of '+vname(f.v)+'.';
  if(wyRk()>=4&&(S.rep||0)>=60)return 'Your name has crossed the border before you.';
  return '';}
function wyDuelFight(war,a){var f=a.cast.foe;a.duel=curYear();wyMeetFoe(f,'duel');wyFight(war,a,'⚔️ Final duel — '+f.n,f,f.t,function(res){var w2=wtWar(war.k);
  if(res==='win'){if(w2&&w2.fronts.indexOf(f.v)>=0)wtNudge(w2,f.v,10,'you beat '+f.n+' in the duel');S.rep=(S.rep||0)+5;
    if(!wyFoeDead(a)){f.st='spared';f.y=curYear();wyAdd(a,'⚔️ You beat '+f.n+' in front of both armies and let '+wySee(f).him+' walk away.');}else wyAdd(a,'⚔️ You won the final duel with '+f.n+' in front of both armies.');}
  else{if(w2&&w2.fronts.indexOf(f.v)>=0)wtNudge(w2,f.v,-10,f.n+' won the duel');wyAdd(a,'⚔️ '+f.n+' beat you in front of both armies.');}});}
function wyGrudge(a){var c=a.cast.cm;return c.st==='dead'&&a.ch.some(function(x){return x.t.indexOf('Killed by '+a.cast.foe.n)>=0;});}
function wyDuel(war,a,why){var f=a.cast.foe,c=a.cast.cm;a.duel=curYear();why=why||wyKnows(f);
  wyQ({stillValid:()=>wtCanAct()&&!!wtWar(war.k)&&!wyFoeDead(a),title:'⚔️ '+f.n,tag:a.n+' · the final duel',text:'The armies stop to watch. '+f.n+' walks out alone between the lines and calls your name.\n\n'+why+(wyGrudge(a)?' This is for '+c.n+'.':'')+'\n\nWin, and the '+wtFrontName(war,f.v)+' breaks. Lose, and it is your side that breaks.',choices:[
    {text:'⚔️ Answer the challenge',fn:function(){wyDuelFight(war,a);}},
    {text:'🚶 Refuse: let the army deal with '+wySee(f).him,fn:function(){S.rep=Math.max(0,(S.rep||0)-2);wyAdd(a,'🚶 You refused '+f.n+'’s challenge.');}}]});}
/* the first time: you are nobody to them. Surviving is the win, and what you did is what they remember */
function wyFirst(war,a){var f=a.cast.foe,c=a.cast.cm,p=wySee(f),kid=S.age<18?', kid':'',with_=c.st==='ok'||c.st==='hurt';a.first=curYear();
  wyQ({stillValid:()=>wtCanAct()&&!!wtWar(war.k)&&!wyFoeDead(a),title:'🌫️ The line breaks',tag:a.n,text:'Shouting on your left, then nothing. '+f.n+' of '+vname(f.v)+' comes through the gap, and nobody near '+p.him+' stays standing.\n\n'+p.He+' does not know you. '+p.He+' does not even look at you. Behind you, the medics are still loading the wounded.',choices:[
    {text:'🛡️ Stand in the gap until the carts are gone',fn:function(){
      if(R()<clamp(0.35+(S.level||1)/120,0.35,0.85)){wyMeetFoe(f,'gap');S.rep=(S.rep||0)+3;addMerit(1);wyAdd(a,'🛡️ You held the gap against '+f.n+' until the wounded were out.');
        wyQ({title:'🌫️ '+f.n,tag:a.n,text:'You do not win. You last eleven breaths, and that is enough for the last cart.\n\n'+f.n+' lowers '+p.his+' hands and looks at you for the first time.\n\n“What is your name'+kid+'?”\n\nThen a horn sounds, and '+p.he+' is gone.',choices:[
     {text:'🌫️ Remember '+p.his+' face and tell the scouts',fn:function(){S.rep=(S.rep||0)+1;wyAdd(a,'🌫️ You told the scouts what you saw of '+f.n+'.');}},
     {text:'🩹 See to the wounded in the carts',fn:function(){S.happiness=clamp((S.happiness||50)+3,0,100);if(with_)c.bond=clamp((c.bond||40)+4,0,100);wyAdd(a,'🩹 You saw to the wounded from the carts.');}}]});}
      else{wyMeetFoe(f,'fell');injure('cracked ribs',1,ri(8,18));wyAdd(a,'🩹 '+f.n+' threw you aside like a door. The carts got away.');
        wyQ({title:'🩹 You wake up in a tent',tag:a.n,text:'You remember one blow. The medic says the last cart got out while '+f.n+' was busy with you. “'+p.He+' stepped over you,” the medic says. “'+p.He+' thought you were dead.”',choices:[
     {text:'🩹 Rest until the ribs set',fn:function(){S.health=clamp((S.health||50)+6,0,100);wyAdd(a,'🩹 You rested in the tent until your ribs set.');}},
     {text:'🏃 Get up and ask who got out',fn:function(){S.health=clamp((S.health||50)-3,0,100);S.rep=(S.rep||0)+1;if(with_)c.bond=clamp((c.bond||40)+4,0,100);wyAdd(a,'🏃 You got up from the tent and asked who got out.');}}]});}}},
    {text:'🤝 Get '+(with_?c.n:'a wounded shinobi')+' out of there',fn:function(){wyMeetFoe(f,'carry');if(with_)c.bond=clamp((c.bond||40)+12,0,100);wyAdd(a,'🤝 You carried '+(with_?c.n:'a wounded shinobi')+' out past '+f.n+'.');
      wyQ({title:'🤝 Don’t look back',tag:a.n,text:'You run with somebody else’s weight on your shoulders. You pass close enough to '+f.n+' to hear '+p.him+' breathe.\n\nThe blow never comes. When you turn around at the trees, '+p.he+' is still watching you.',choices:[
     {text:'🤝 Stay with the one you carried',fn:function(){if(with_)c.bond=clamp((c.bond||40)+6,0,100);S.happiness=clamp((S.happiness||50)+2,0,100);wyAdd(a,'🤝 You stayed with the one you carried.');}},
     {text:'👀 Look back at '+f.n+' one more time',fn:function(){S.trauma=clamp((S.trauma||0)+2,0,100);wyAdd(a,'👀 You looked back at '+f.n+' one more time.');}}]});}},
    {text:'🏃 Fall back with the others',fn:function(){wyMeetFoe(f,'ran');wyAdd(a,'🏃 '+f.n+' broke the line. You fell back with the others.');}}]});}
/* a stranger is never called by name: the challenge goes to the commander, or to anyone at all */
function wyOther(war,a){var f=a.cast.foe,d=a.cast.cmd,p=wySee(f),up=d.st==='ok'||d.st==='hero',c=a.cast.cm,can=wyRk()>=4||wyRk()>=3&&wyGrudge(a);a.cduel=curYear();
  function rest(){var w=wtWar(war.k),on=w&&w.fronts.indexOf(f.v)>=0;
    if(up&&R()<0.45){d.st='hero';if(on)wtNudge(w,f.v,5,d.n+' beat '+f.n);wyAdd(a,'⚔️ Commander '+d.n+' met '+f.n+' between the lines and drove '+p.him+' back.');}
    else if(up){d.st='hurt';if(on)wtNudge(w,f.v,-5,f.n+' beat '+d.n);wyAdd(a,'⚔️ Commander '+d.n+' lost to '+f.n+' between the lines and was carried off the field.');}
    else{if(on)wtNudge(w,f.v,-4,'nobody answered '+f.n);wyAdd(a,'⚔️ '+f.n+' called for a duel. Nobody answered.');}}
  var ch=[{text:up?'👀 Watch with the others':'👀 Stay in line with the others',fn:rest}];
  if(can)ch.push({text:'⚔️ Step out yourself',fn:function(){wyAdd(a,'⚔️ You stepped out in front of '+f.n+'. “And who are you?”');wyDuelFight(war,a);}});
  wyQ({stillValid:()=>wtCanAct()&&!!wtWar(war.k)&&!wyFoeDead(a),title:'⚔️ '+f.n,tag:a.n,text:'The armies stop. '+f.n+' walks out alone between the lines'+(up?' and calls for Commander '+d.n+'.':'. “Is there nobody left to send?”')+'\n\n'+(wyGrudge(a)?'This is the one who killed '+c.n+'. '+p.He+' does not know your name. ':'Nobody is looking at you. ')+(can?'You could change that.':'All you can do is watch.'),choices:ch});}
function wyStranger(war,a){if(!a.first){wyFirst(war,a);return true;}if(!a.cduel){wyOther(war,a);return true;}return false;}
/* each war year: one cast moment, a canon commander's death, maybe the final duel */
function wyCastYear(war,a){if(!a.cast)wyCast(war,a);var cmd=a.cast.cmd;wyFoeDead(a);
  if(cmd.cid&&cmd.st!=='dead'&&!canonAlive(cmd.cid,curYear()))wyCmdDie(a,'The war claimed '+cmd.n.split(' ')[0]+' this year.');
  if(wyDuelDue(war,a)){var why=wyKnows(a.cast.foe);if(why){wyDuel(war,a,why);return;}if(wyStranger(war,a))return;}wyBeat(war,a);}
var _wyCheck=wyCheck;wyCheck=function(yearly){var t=wyS(),before={};if(t)Object.keys(t.a).forEach(function(k){before[k]=t.a[k].ly;});_wyCheck.apply(this,arguments);
  try{if(!yearly||!S||!S.alive)return;Object.keys(wyS().a).forEach(function(k){var a=wyS().a[k];if(a.s>=curYear()||a.cy===curYear())return;var war=wtWar(k);if(!war)return;a.cy=curYear();wyCastYear(war,a);});}catch(e){if(window.SL_DEBUG)throw e;}};
/* the ending tells everyone's fate */
function wyFates(a){var c=a.cast;if(!c)return '';wyFoeDead(a);var f=c.foe,cm=c.cm,cd=c.cmd,L=[];
  L.push('🎯 '+f.n+': '+(f.st==='dead'?(f.by==='you'?'killed by you in '+f.y:'dead, killed in '+f.y):f.st==='spared'?'beaten by you in the final duel, and spared':'survived the war.'+(wyKnown()[wyKey(f)]&&wyKnown()[wyKey(f)].how!=='ran'||wyKnows(f)?' Somewhere, '+wySee(f).he+' still remembers you.':' You never learned whether '+wySee(f).he+' noticed you at all.')));
  L.push('🎖️ Commander '+cd.n+': '+(cd.st==='dead'?'fell in '+cd.y:cd.st==='captured'?'still a prisoner when the war ended; sent home in the exchange':cd.st==='hero'?'came home a hero':cd.st==='hurt'?'came home with scars':'came home'));
  L.push('👤 '+cm.n+': '+(cm.st==='dead'?'fell in '+cm.y:cm.st==='captured'?'came home in the prisoner exchange, thin and quiet':cm.st==='home'?'deserted in '+cm.y+' and was never seen in the village again':cm.st==='jail'?'released from the cells when the war ended. '+(cm.sx==='f'?'She':'He')+' does not speak to you':
    (cm.bond||40)>=70?'came home. You are friends for life':'came home'));
    return '\n\n'+L.join('\n');}
WY.cast=wyCast;WY.castYear=wyCastYear;WY.beat=wyBeat;WY.duel=wyDuel;WY.knows=wyKnows;WY.first=wyFirst;WY.other=wyOther;WY.known=wyKnown;WY.fates=wyFates;WY.open=wyOpen;WY.end=wyEnd;WY.check=wyCheck;

/* v0.5.43 (Tiku: wars need a whole story) — chapters in three acts. Every war year after the first opens with a chapter pop-up
   (📖 Chapter N: title) before the year's cast moment: what the last year brought, how the fronts stand, where your people are,
   and life back home. Act I is the first years (the storm breaks), Act II the long middle, Act III the reckoning: a front near
   victory or collapse, a decided front, the war's last canon year, or its fifth year. Children read it from home.
   State: arc.cn (chapter count), arc.act. */
var WY_ROM=['','I','II','III'];
var WY_T={1:['The storm breaks','First blood','The march to the border','No one comes home for the harvest'],2:['The long war','Mud and ash','The war of attrition','Hunger in the camps','Ghosts in the fog','The year of funerals'],
  3:{up:['The last push','The tide turns','At the gates of {cap}','The enemy breaks'],dn:['The line breaks','Backs to the wall','The darkest year','The enemy at the gates'],ev:['The reckoning','Everything on one battle','The year that decides it']}};
var WY_HOME={1:['Back home the Academy runs double classes, and the youngest students practise with real kunai now.','Shops close early. Everyone listens for the messenger hawks.','Mothers walk their children to the gate to wave at the columns going out.'],
  2:['Rice is rationed in the village. Every week there are new names on the memorial stone.','The hospital is full; medical-nin sleep in the corridors.','Children play “war” in the streets, and somebody always has to be the dead.','Taxes went up again. Nobody complains out loud.'],
  up:['The village can smell victory: flags are being sewn, and the old men bet on the date of the surrender.','Prisoners from the front march through the main street. People throw stones, then stop.'],
  dn:['Families are packing. The elders talk about evacuating the children to the hills.','Genin barely out of the Academy are sent to the front. Their parents stand at the gate until dark.']};
function wyMood(war){var L=war.fronts.map(function(v){return wtStr(war,v);}),av=L.reduce(function(x,y){return x+y;},0)/Math.max(1,L.length);return av>=58?'up':av<=42?'dn':'ev';}
function wyAct(war,a){var y=curYear(),n=y-a.s,L=war.fronts.map(function(v){return wtStr(war,v);}),mx=Math.max.apply(null,L.concat([0])),mn=Math.min.apply(null,L.concat([100]));
  var last=false;try{last=war.kind==='c'&&war.w&&isFinite(war.w.e)&&y>=war.w.e;}catch(e){}
  if(n<=1&&!last)return 1;if(a.act===3||mx>=85||mn<=15||n>=6||last||Object.keys(a.fw||{}).length)return 3;return 2;}
function wyCastLine(a){var c=a.cast;if(!c)return '';var L=[],f=c.foe,cd=c.cmd,cm=c.cm;
  if(f.st!=='dead'&&f.st!=='spared')L.push(f.n+' '+pickA(['still hunts your people','still leads the enemy on the '+(wtWar(a.k)?wtFrontName(wtWar(a.k),f.v).replace(/^the /,''):wyFoeS(f.v)+' front'),'is still the name the enemy cheers']));
  if(cd.st==='hurt')L.push('Commander '+cd.n+' is recovering in the field hospital');else if(cd.st==='captured')L.push('Commander '+cd.n+' is a prisoner of the enemy');else if(cd.st==='hero')L.push('Commander '+cd.n+' is the hero of the army');
  if(cm.st==='captured')L.push(cm.n+' is still a prisoner behind the enemy line');else if(cm.st==='hurt')L.push(cm.n+' is wounded but alive');else if(cm.st==='ok'&&(cm.bond||40)>=70)L.push(cm.n+' never leaves your side');
  return L.length?L.join('. ')+'.':'';}
function wyChapter(war,a){var y=curYear(),act=wyAct(war,a),mood=wyMood(war);a.cn=(a.cn||0)+1;a.act=act;var cap=vname(war.fronts[0]||'');
  var tp=act===3?WY_T[3][mood]:WY_T[act];a.tu=a.tu||[];var fresh=tp.filter(function(x){return a.tu.indexOf(x)<0;});if(!fresh.length)fresh=WY_T[2].concat(WY_T[3].ev).filter(function(x){return a.tu.indexOf(x)<0;});var t0=pickA(fresh.length?fresh:tp);a.tu.push(t0);var title=t0.replace('{cap}',cap);
  var fr=war.fronts.slice().sort(function(p,q){return wtStr(war,q)-wtStr(war,p);}),best=fr[0],worst=fr[fr.length-1],kid=wyRk()<2;
  var fl=(kid?'The adults say ':'')+(fr.length===1?'the '+wtFrontName(war,best).replace(/^the /,'')+' is '+(wtStr(war,best)>=65?'going your way':wtStr(war,best)>=40?'holding':'giving way')+' ('+Math.round(wtStr(war,best))+').':
    'your side is strongest on the '+wtFrontName(war,best).replace(/^the /,'')+' ('+Math.round(wtStr(war,best))+') and weakest on the '+wtFrontName(war,worst).replace(/^the /,'')+' ('+Math.round(wtStr(war,worst))+').');
  fl=fl.charAt(0).toUpperCase()+fl.slice(1);
  var past=a.ch.filter(function(c){return c.y===y-1&&!/^📅|^📖/.test(c.t);}).slice(-4).map(function(c){return '· '+c.t;});
  var home=pickA(act===3&&mood!=='ev'?WY_HOME[mood]:WY_HOME[act===3?2:act]);
  var txt='Year '+y+'. Act '+WY_ROM[act]+'.\n\n'+fl+(past.length?'\n\nLast year:\n'+past.join('\n'):'');var cl=wyCastLine(a);if(cl)txt+='\n\n'+cl;txt+='\n\n'+home;
  if(act===3&&!a.a3){a.a3=y;txt+='\n\nEveryone can feel it: this is the year that decides the war.';}
  wyAdd(a,'📖 Chapter '+a.cn+': '+title+' (Act '+WY_ROM[act]+')');
  wyNote(a,{title:'📖 Chapter '+a.cn+': '+title,tag:a.n+' · Act '+WY_ROM[act],text:txt});}
var _wyCY=wyCastYear;wyCastYear=function(war,a){try{wyChapter(war,a);}catch(e){if(window.SL_DEBUG)throw e;}return _wyCY.apply(this,arguments);};
/* the War tab shows the act */
var _wyChH=wyChHTML;wyChHTML=function(a,open){var h=_wyChH.apply(this,arguments);if(a.act)h=h.replace('</b> <span class="muted">since','</b> <span class="chip">Act '+WY_ROM[a.act]+'</span> <span class="muted">since');return h;};
WY.chapter=wyChapter;WY.act=wyAct;WY.castYear=wyCastYear;

/* v0.5.44 (Tiku: wars need a whole story) — turning points. Once in Act II and once in Act III a war reaches a turning point:
   a choice that changes how it goes. A defector with maps, the enemy's supply line, an order to burn a village, plague in the camps,
   a spy in your unit, a truce offer, an ally who wants out. Choices move the fronts (a lot), can end a war early (truce), cost
   ryō, reputation and sleep, and the cruel ones are remembered (other villages trust you less). The ending lists the turning
   points and what you chose. Genin and up; the Kage gets the Kage's version. State: arc.tp=[{y,id,t}], arc.crime. */
function wyTP(a,id,t,crime){a.tp=a.tp||[];a.tp.push({y:curYear(),id:id,t:t});wyAdd(a,'⚖️ '+t);if(crime){a.crime=(a.crime||0)+1;S.trauma=clamp((S.trauma||0)+8,0,100);
  try{if(S.world&&S.world.rel)Object.keys(S.world.rel).forEach(function(v){S.world.rel[v]=clamp((S.world.rel[v]||0)-6,-100,100);});}catch(e){}}}
function wyFrontV(war,a){var p=wtPost();if(p&&p.war.k===war.k)return p.v;var f=a.cast&&a.cast.foe;return f&&war.fronts.indexOf(f.v)>=0?f.v:pickA(war.fronts);}
function wyTerr(war,v){return war.kind==='c'&&WF_FR[v]?WF_FR[v][1]:'the borderlands of '+vname(v);}
function wyTruce(war,a,v){if(war.kind==='w'){var fr=war.x.fronts[v];if(fr&&!fr.done)wdPeace(war.x,v,'white');return;}
  try{var rec=wRec(war.w);rec.e=curYear();rec.out='peace';}catch(e){}log('🕊️ The truce holds. '+wyThe(a)+' ends this year.','good');}
var WY_TP=[
 {id:'defector',ok:function(){return wyRk()>=2;},go:function(war,a){var v=wyFrontV(war,a),fn=wtFrontName(war,v);
   return {title:'🗺️ A defector',text:'A Jōnin of '+vname(v)+' crosses the line at night with his hands up. He says he has maps of every camp on the '+fn.replace(/^the /,'')+' and wants a new life in '+vname(S.village)+'.',choices:[
    {text:'🤝 Trust him and strike where the maps say',fn:function(){if(R()<0.6){wtNudge(war,v,14,'the defector’s maps');wyTP(a,'defector','You trusted a defector from '+vname(v)+'. His maps were real: the '+fn.replace(/^the /,'')+' moved 14.');}
      else{wtNudge(war,v,-10,'a trap');if(a.cast&&a.cast.cm.st==='ok')a.cast.cm.st='hurt';wyTP(a,'defector','You trusted a defector from '+vname(v)+'. It was a trap: the '+fn.replace(/^the /,'')+' lost 10.');}}},
    {text:'🔍 Test him first, then use what checks out',fn:function(){wtNudge(war,v,6,'checked intelligence');wyTP(a,'defector','You tested the defector before using his maps. Slow, but safe: the '+fn.replace(/^the /,'')+' moved 6.');}},
    {text:'⛔ Turn him away',fn:function(){wyTP(a,'defector','You sent the defector back across the line.');}}]};}},
 {id:'supply',ok:function(){return wyRk()>=2&&wtCanAct();},go:function(war,a){var v=wyFrontV(war,a),fn=wtFrontName(war,v);
   return {title:'🔥 The supply line',text:'Scouts found the road that feeds the whole '+vname(v)+' army, through '+wyTerr(war,v)+'. Cut it, and their front starves.',choices:[
    {text:'🔥 Lead the raid that burns it (a deadly fight)',fn:function(){wyFight(war,a,'🔥 Burn the supply line',null,wtRank(),function(res){var w2=wtWar(war.k);if(res==='win'){if(w2&&w2.fronts.indexOf(v)>=0)wtNudge(w2,v,15,'their supply line burned');S.rep=(S.rep||0)+2;wyTP(a,'supply','You burned the '+vname(v)+' supply line. Their front starved: +15.');}
      else{if(w2&&w2.fronts.indexOf(v)>=0)wtNudge(w2,v,-4,'a failed raid');wyTP(a,'supply','Your raid on the '+vname(v)+' supply line failed.');}});}},
    {text:'☠️ Poison the wells along the road (+20, a war crime)',fn:function(){wtNudge(war,v,20,'poisoned wells');S.rep=Math.max(0,(S.rep||0)-6);wyTP(a,'supply','You poisoned the wells along the '+vname(v)+' supply road. Their army sickened, and so did the villages there.',true);}},
    {text:'👁️ Leave it to the scouts and watch it',fn:function(){wtNudge(war,v,4,'watched supply line');wyTP(a,'supply','You left the '+vname(v)+' supply line to the scouts.');}}]};}},
 {id:'burn',ok:function(){return wyRk()>=2&&S.rank!=='kage';},go:function(war,a){var v=wyFrontV(war,a),cmd=a.cast&&a.cast.cmd&&a.cast.cmd.st!=='dead'?'Commander '+a.cast.cmd.n:'Your commander';
   return {title:'🏚️ The order',text:cmd+' gives the order: burn the farming village on the '+vname(v)+' side of the river, so their army finds nothing to eat. The villagers are not shinobi.',choices:[
    {text:'🔥 Obey the order (+10)',fn:function(){wtNudge(war,v,10,'scorched earth');S.rep=Math.max(0,(S.rep||0)-3);wyTP(a,'burn','You obeyed and burned a farming village on the '+vname(v)+' side. You still smell the smoke.',true);}},
    {text:'📢 Warn the villagers first, then burn it (+5)',fn:function(){wtNudge(war,v,5,'scorched earth');S.rep=(S.rep||0)+1;wyTP(a,'burn','You warned the villagers before you burned their homes. Nobody died.');}},
    {text:'✋ Refuse the order',fn:function(){S.rep=(S.rep||0)+2;if(typeof addMerit==='function'&&R()<0.5)S.merit=Math.max(0,(S.merit||0)-1);wyTP(a,'burn','You refused the order to burn a village. Some call you a coward; the villagers call you something else.');}}]};}},
 {id:'plague',ok:function(){return wyRk()>=2;},go:function(war,a){var v=wyFrontV(war,a);
   return {title:'🤒 Fever in the camps',text:'A fever is spreading through the camps on the '+wtFrontName(war,v).replace(/^the /,'')+'. Half the army is sick. The enemy has it too.',choices:[
    {text:'🏥 Send every medical-nin to the front (+5)',fn:function(){wtNudge(war,v,5,'the fever was beaten');wyTP(a,'plague','The medical-nin beat the fever in the camps.');}},
    {text:'🚧 Quarantine the sick camps (−4, your people are safe)',fn:function(){wtNudge(war,v,-4,'quarantine');if(a.cast&&a.cast.cm.st==='hurt')a.cast.cm.st='ok';wyTP(a,'plague','You quarantined the sick camps. The front gave ground, but the fever burned out.');}},
    {text:'☠️ Drive the sick toward the enemy lines (+14, a war crime)',fn:function(){wtNudge(war,v,14,'the fever spread to them');S.rep=Math.max(0,(S.rep||0)-6);wyTP(a,'plague','You drove the sick toward the enemy lines. The fever did what your army could not.',true);}}]};}},
 {id:'spy',ok:function(){return wyRk()>=2;},go:function(war,a){var v=wyFrontV(war,a);
   return {title:'🕵️ A spy among you',text:'Every attack on the '+wtFrontName(war,v).replace(/^the /,'')+' fails: the enemy knows your plans before you move. Someone in your unit is talking to '+vname(v)+'.',choices:[
    {text:'🔦 Hunt the spy down'+(wtCanAct()?' (a deadly fight)':''),fn:function(){if(!wtCanAct()){wtNudge(war,v,4,'spy caught');wyTP(a,'spy','The spy in your unit was caught.');return;}var en=typeof canonEnemy==='function'?canonEnemy(wtRank(),{strict:1,village:v,minAge:16,allowKage:false},'The spy in your unit'):genEnemy(wtRank());if(!en.canon)en.name='The spy in your unit';
      wtFight({kind:'mission',rank:wtRank(),title:'🔦 Catch the spy',enemy:en,lethal:true,deathChance:0.03,deathCause:'Killed by a spy in '+wyThe(a,1),onEnd:function(res){var w2=wtWar(war.k);if(res==='win'){if(w2&&w2.fronts.indexOf(v)>=0)wtNudge(w2,v,7,'the spy was caught');S.rep=(S.rep||0)+2;wyTP(a,'spy','You caught the spy in your unit yourself.');}else wyTP(a,'spy','The spy in your unit got away.');save();}});}},
    {text:'🎭 Leave the spy in place and feed them false plans',fn:function(){if(R()<0.6){wtNudge(war,v,12,'false plans');wyTP(a,'spy','You fed the spy false plans. The enemy walked into your trap: +12.');}else{wtNudge(war,v,-6,'the spy saw through it');wyTP(a,'spy','You tried to feed the spy false plans. They saw through it.');}}}]};}},
 {id:'truce',ok:function(war){return wyRk()>=5||S.rank==='kage';},go:function(war,a){var v=wyFrontV(war,a),K=S.rank==='kage',n=war.kind==='c'?wyThe(a,1):'the war';
   return {title:'🏳️ A truce offer',text:'An envoy of '+vname(v)+' comes under a white flag'+(K?' to your tent':', and the '+((VILLAGES[S.village]||{}).kage||'Kage')+' asks for your advice')+'. They offer a truce'+(war.kind==='c'?' to end '+n:' on their front')+'. Your side’s front there stands at '+Math.round(wtStr(war,v))+'.',choices:[
    {text:'🕊️ '+(K?'Accept the truce':'Advise peace'),fn:function(){if(K||R()<0.6){wyTP(a,'truce','You '+(K?'accepted':'argued for')+' the truce with '+vname(v)+'.');S.rep=(S.rep||0)+2;wyTruce(war,a,v);}else wyTP(a,'truce','You argued for the truce with '+vname(v)+', but the council voted to fight on.');}},
    {text:'⚔️ '+(K?'Send the envoy home: we fight on (+5)':'Advise fighting on (+5)'),fn:function(){wtNudge(war,v,5,'the truce was refused');wyTP(a,'truce','You '+(K?'refused':'argued against')+' the truce with '+vname(v)+'. The war goes on.');}}]};}},
 {id:'ally',ok:function(war){return S.rank==='kage'&&war.kind==='w'&&S.world&&S.world.ally&&Object.keys(S.world.ally).some(function(v){return S.world.ally[v];});},go:function(war,a){var al=Object.keys(S.world.ally).filter(function(v){return S.world.ally[v];}),v=pickA(al);
   return {title:'🤝 An ally wavers',text:vname(v)+' wants out. Their Kage writes that the war costs too much, and asks for help, or a reason to stay.',choices:[
    {text:'💰 Send 15,000 ryō to keep them in',fn:function(){var pay=Math.min(S.ryo,15000);S.ryo-=pay;S.world.rel[v]=clamp((S.world.rel[v]||0)+10,-100,100);war.fronts.forEach(function(f){wtNudge(war,f,3,'your ally holds');});wyTP(a,'ally','You paid '+vname(v)+' to stay in the war.');}},
    {text:'😠 Threaten them',fn:function(){S.world.rel[v]=clamp((S.world.rel[v]||0)-20,-100,100);if(R()<0.5){wyTP(a,'ally','You threatened '+vname(v)+' into staying.');}else{delete S.world.ally[v];war.fronts.forEach(function(f){wtNudge(war,f,-5,'your ally left');});wyTP(a,'ally','You threatened '+vname(v)+'. They left the alliance.');}}},
    {text:'🚪 Let them go',fn:function(){war.fronts.forEach(function(f){wtNudge(war,f,-4,'your ally left the war');});wyTP(a,'ally','You let '+vname(v)+' leave the war.');}}]};}}];
function wyTurnDue(war,a){if(wyRk()<2||!a.act||a.act<2)return false;var n=(a.tp||[]).length;if(a.tpy===curYear())return false;var B=wyBoost();if(a.act===2)return n<1&&R()<0.55*B;return n<2&&R()<(n<1?0.8:0.5)*B;}
function wyTurn(war,a){var used=(a.tp||[]).map(function(x){return x.id;}),L=WY_TP.filter(function(t){return used.indexOf(t.id)<0&&t.ok(war,a);});if(!L.length)return false;var t=pickA(L),m=t.go(war,a);if(!m)return false;a.tpy=curYear();
  m.stillValid=()=>wtCanAct()&&!!wtWar(war.k);m.tag=a.n+' · turning point';wyQ(m);return true;}
var _wyBeat=wyBeat;wyBeat=function(war,a){try{if(wyTurnDue(war,a)&&wyTurn(war,a))return;}catch(e){if(window.SL_DEBUG)throw e;}return _wyBeat.apply(this,arguments);};
/* the ending lists the turning points; cruelty is remembered */
var _wyFates=wyFates;wyFates=function(a){var s=_wyFates.apply(this,arguments);try{if(a.tp&&a.tp.length)s+='\n\n⚖️ Turning points:\n'+a.tp.map(function(x){return '· '+x.y+': '+x.t;}).join('\n');
  if(a.crime){s+='\n\nWhat you did in this war is whispered about in other villages. They trust '+vname(a.vil)+' less.';var tt='Remembered for the cruelty of '+wyThe(a,1);if(a.crime>=2){S.titles=Array.isArray(S.titles)?S.titles:[];if(S.titles.indexOf(tt)<0)S.titles.push(tt);s+='\n🩸 '+tt+'.';}}}catch(e){if(window.SL_DEBUG)throw e;}return s;};
WY.turn=wyTurn;WY.turns=WY_TP;WY.beat=wyBeat;WY.fates=wyFates;

/* v0.5.46 (Tiku: "in war events are boosted up to 50 percent"): while your village is at war, war events are more likely, by up to 50%
   as the war goes on: Act I +20%, Act II +35%, Act III +50%. Boosted: the yearly canon war event, era chapters, all-out battles (the extra
   one, awakenings, weapons and artifacts), turning points, the final duel, and a second cast moment in a war year. */
var WY_BOOST={1:1.2,2:1.35,3:1.5};
function wyBoost(){try{if(!S||!S.alive||S.village==='village_none'||!S.wy||!wtWars().length)return 1;var t=wyS(),b=1.2;Object.keys(t.a).forEach(function(k){var a=t.a[k];b=Math.max(b,WY_BOOST[a.act||1]||1.2);});return b;}catch(e){return 1;}}
var _wyBeatB=wyBeat;wyBeat=function(war,a){var r=_wyBeatB.apply(this,arguments);try{if(a.bb!==curYear()&&R()<wyBoost()-1){a.bb=curYear();_wyBeatB.apply(this,arguments);}}catch(e){if(window.SL_DEBUG)throw e;}return r;};
WY.boost=wyBoost;WY.beat=wyBeat;
/* v0.5.47 (Tiku: "Everything"): the war boost reaches everyday life too. While at war, the same chance (+20/35/50% by act) brings
   an extra everyday event in the year (a clan event or a life event), an extra awakening roll, and story events come sooner. */
function wyLifeBoost(){var B=wyBoost();if(B<=1||!S||!S.alive||modalOn&&HEADLESS)return;
  if(R()<B-1){try{var ev=typeof pickClanEvent==='function'?pickClanEvent():null;if(ev&&R()<0.5)runClanEvent(ev);else randomLife();}catch(e){if(window.SL_DEBUG)throw e;}}
  if(S.alive&&R()<B-1){try{yearlyAwakening();}catch(e){if(window.SL_DEBUG)throw e;}}}
var _wyAgeB=ageUp;ageUp=function(){var a=S&&S.age;var r=_wyAgeB.apply(this,arguments);if(S&&S.alive&&S.age!==a){try{wyLifeBoost();}catch(e){if(window.SL_DEBUG)throw e;}}return r;};
WY.lifeBoost=wyLifeBoost;
/* an opening held back while a Kage decision (council vote, world map) is on screen shows once that screen closes */
var _wyNM=nextModal;nextModal=function(){try{if(wyLater.length&&!modalOn&&!modalQ.length){Array.prototype.push.apply(modalQ,wyLater);wyLater=[];}}catch(e){}return _wyNM.apply(this,arguments);};
var _wyAgeL=ageUp;ageUp=function(){try{if(wyLater.length){Array.prototype.push.apply(modalQ,wyLater);wyLater=[];}}catch(e){}return _wyAgeL.apply(this,arguments);};
