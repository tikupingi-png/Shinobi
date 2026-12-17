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
  wyQ({title:'📜 '+a.n,tag:'War begins · '+y,text:open+(why?'\n\nWhy: '+why:'')+'\n\n'+txt,choices:ch},true);return a;}
var wySpy=null;function wyQ(m,first){if(wySpy)wySpy(m);if(first&&modalOn&&!HEADLESS){modalQ.unshift(m);return;}queueModal(m);}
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
function wyFallen(a){var L=[];(S.log||[]).forEach(function(l){if(l.a<a.sa||!/🕯️/.test(l.t))return;var m=/(?:squadmate|friend|brother|sister|father|mother|son|daughter|cousin|uncle|aunt|husband|wife|partner|comrade|sensei|teammate|grandfather|grandmother|relative) ([A-ZĀĒĪŌŪ][^ ,.]+(?: [A-ZĀĒĪŌŪ][^ ,.]+)?) (?:was killed|fell|died)/.exec(l.t);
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
  wyAdd(a,o[0]+' '+head);a.sum=txt;t.past.push(a);if(t.past.length>20)t.past.shift();
  if(typeof tlAdd==='function')tlAdd(o[0]+' '+N+' ends: '+o[1].toLowerCase()+'.'+(medal?' 🎖️ '+medal+'.':''),a.out==='victory'?'good':a.out==='defeat'?'bad':'info');
  log(o[0]+' '+head+(medal?' 🎖️ '+medal+'.':''),a.out==='victory'?'good':a.out==='defeat'?'bad':'info');
  wyQ({title:o[0]+' '+o[1]+': '+a.n,tag:'War ends · '+a.e,text:txt,choices:[{text:'Continue'}]});}
/* ----- the yearly check: new wars open, ended wars close, ongoing wars get a line ----- */
function wyCheck(yearly){if(!S||!S.alive||S.village==='village_none')return;var t=wyS(),wars=wtWars(),on={};
  wars.forEach(function(war){on[war.k]=1;var a=t.a[war.k];if(!a){if(t.done&&t.done[war.k])return;a=wyOpen(war);a.seen=curYear();return;}a.seen=curYear();wySnap(war,a);
    if(yearly&&a.s<curYear()&&a.ly!==curYear()){a.ly=curYear();wyAdd(a,'📅 '+wyFrontsLine(war)+'.');}});
  Object.keys(t.a).forEach(function(k){if(!on[k]){t.done=t.done||{};t.done[k]=1;wyEnd(t.a[k]);}});}
var _wyAge=ageUp;ageUp=function(){var a=S&&S.age;var r=_wyAge.apply(this,arguments);if(S&&S.alive&&S.age!==a){try{wyCheck(true);}catch(e){if(window.SL_DEBUG)throw e;}}return r;};
/* wars declared during the year open at once; a world war whose last front closes ends at once */
if(typeof wdStartWar==='function'){var _wyStart=wdStartWar;wdStartWar=function(){var x=_wyStart.apply(this,arguments);try{wyCheck(false);}catch(e){if(window.SL_DEBUG)throw e;}return x;};}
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
  h+=L.map(function(c){return '<div style="margin-top:4px"><span class="muted">'+c.y+'</span> '+esc(c.t)+'</div>';}).join('')+'</details>';return h;}
function wyPastHTML(){var t=wyS();if(!t||!t.past.length)return '';return '<h3>📚 Past wars</h3>'+t.past.slice().reverse().map(function(a){var o=WY_OUT[a.out]||['📜',''];
  return '<details class="card"><summary><b>'+o[0]+' '+esc(a.n)+'</b> <span class="muted">'+a.s+'–'+a.e+' · '+esc(o[1])+(a.medal?' · 🎖️':'')+'</span></summary><div class="mt" style="white-space:pre-wrap;margin:6px 0">'+esc(a.sum||'')+'</div>'+
    a.ch.map(function(c){return '<div style="margin-top:4px"><span class="muted">'+c.y+'</span> '+esc(c.t)+'</div>';}).join('')+'</details>';}).join('');}
var _wyHTML=wtHTML;wtHTML=function(){var h=_wyHTML.apply(this,arguments);try{var t=wyS(),ks=Object.keys(t.a);if(ks.length){var s='<h3>📖 War story</h3>'+ks.map(function(k,i){return wyChHTML(t.a[k],false);}).join('');
    var i=h.indexOf('</h2>');h=i>=0?h.slice(0,i+5)+s+h.slice(i+5):s+h;}
  var p=wyPastHTML();if(p){var j=h.lastIndexOf('<button class="btn" data-wt="map">');h=j>=0?h.slice(0,j)+p+h.slice(j):h+p;}}catch(e){if(window.SL_DEBUG)throw e;}return h;};
WT.html=wtHTML;
window.WY={ensure:wyS,check:wyCheck,open:wyOpen,end:wyEnd,arc:wyArc,add:wyAdd,outcome:wyOutcome,name:wyName,fallen:wyFallen,html:wtHTML,spy:function(f){wySpy=f;}};
