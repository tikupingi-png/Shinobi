/* ---------- QoL update (v0.3.0): save slots + export/import, life timeline, age to next event, battle log replay, family tree view, People search ---------- */
var QOL={skip:false,pq:'',slots:5}, QOL_VER='0.5.228';
/* ----- save slots: slot 1 keeps the old key so existing saves load unchanged ----- */
var SLOT_KEY='shindaiSlot';
function slotKey(n){return n<=1?'shinobiLifeSave_v2':'shinobiLifeSave_v2_s'+n;}
function curSlot(){var n=1;try{n=+localStorage.getItem(SLOT_KEY)||1;}catch(e){}return Math.max(1,Math.min(QOL.slots,n));}
SAVE_KEY=slotKey(curSlot());
function slotInfo(n){var s=null;try{s=JSON.parse(localStorage.getItem(slotKey(n))||'null');}catch(e){}
  if(!s||s.v!==2)return null;var _wsS=!!(s.ws&&s.ws.on&&((s.by||0)+(s.age||0))<0);var _rk=(_wsS&&window.WS&&WS.rankLabel)?WS.rankLabel(s.rank):(RANKS[RANK_IDX[s.rank]||0]||s.rank);return {name:s.name+(s.clan&&CLAN[s.clan]&&s.clan!=='clanless'?' '+CLAN[s.clan].name:''),age:s.age,alive:s.alive,rank:_rk,gen:s.gen||1,village:vname(s.village)};}
function slotUse(n,nosave){if(S&&!nosave)save();try{localStorage.setItem(SLOT_KEY,String(n));}catch(e){}if(typeof location!=='undefined'&&location.reload)location.reload();}
function slotsModal(){
  var cur=curSlot(),h='<div class="muted" style="margin-bottom:8px">Each slot is a separate life. The game saves to the active slot automatically.</div>';
  for(var n=1;n<=QOL.slots;n++){var i=slotInfo(n);
    h+='<div class="card slot'+(n===cur?' on':'')+'"><div class="row" style="display:flex;align-items:center;gap:8px"><div class="grow" style="flex:1"><b>Slot '+n+'</b>'+(n===cur?' <span class="chip ok">active</span>':'')+'<div class="muted">'+(i?esc(i.name)+' · '+esc(i.rank)+' · '+(i.alive?'age '+i.age:'† '+i.age)+' · gen '+i.gen+' · '+esc(i.village):'Empty')+'</div></div>'+
      (n!==cur?'<button class="chip actchip" data-slot="use|'+n+'">'+(i?'Load':'New life')+'</button>':'')+(i&&n!==cur?'<button class="chip actchip" data-slot="del|'+n+'">Delete</button>':'')+'</div></div>';}
  h+='<h3 style="margin-top:12px">Export / import</h3><div class="muted">Export saves your active life to a file (or text you can copy). Import replaces the active slot.</div>'+
    '<button class="btn" data-slot="exp|0">📤 Export this life</button><button class="btn" data-slot="imp|0">📥 Import a save</button><div id="slot-io"></div>';
  h+=backupHTML();
  queueModal({title:'💾 Save slots',html:h,choices:[{text:'Close'}],bind:slotsBind});
}
function slotsBind(){
  Array.prototype.forEach.call($('mbox').querySelectorAll('[data-slot]'),function(b){b.onclick=function(){
    var p=b.getAttribute('data-slot').split('|'),n=+p[1];
    if(p[0]==='use'){slotUse(n);}
    if(p[0]==='back'){var r0=backupLoad(b.getAttribute('data-slot').slice(5));if(r0===true){S=null;slotUse(curSlot(),true);}else if(r0)$('slot-io').innerHTML='<div style="color:var(--bad)">'+esc(r0)+'</div>';}
    if(p[0]==='del'){if(confirm('Delete the life in slot '+n+'? This cannot be undone.')){try{localStorage.removeItem(slotKey(n));}catch(e){}modalOn=false;$('modal').classList.remove('on');slotsModal();}}
    if(p[0]==='exp'){if(!S)return;save();var txt=JSON.stringify({shindai:1,ver:QOL_VER,save:S});
      try{var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'application/json'}));a.download='shindai-'+String(S.name).replace(/\W+/g,'_')+'-age'+S.age+'.json';document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},500);}catch(e){}
      $('slot-io').innerHTML='<div class="muted">Saved as a file. You can also copy this text:</div><textarea id="slot-txt" readonly style="width:100%;height:90px;font-size:11px">'+esc(txt)+'</textarea>';}
    if(p[0]==='imp'){$('slot-io').innerHTML='<input type="file" id="slot-file" accept=".json,application/json" style="margin:6px 0"><div class="muted">or paste a save:</div><textarea id="slot-txt" style="width:100%;height:90px;font-size:11px"></textarea><button class="btn pri" id="slot-go">Import into slot '+curSlot()+'</button><div id="slot-err" class="muted" style="color:var(--bad)"></div>';
      $('slot-file').onchange=function(e){var f=e.target.files&&e.target.files[0];if(!f)return;var r=new FileReader();r.onload=function(){$('slot-txt').value=r.result;};r.readAsText(f);};
      $('slot-go').onclick=function(){var r=importSave($('slot-txt').value);if(r!==true){$('slot-err').textContent=r;return;}S=null;slotUse(curSlot(),true);};}
  };});
}
/* ----- automatic backups: the last three states of a slot, at most one an hour while you play, and one before a save is replaced.
   They are the first thing to go when the browser's storage is full, so they never stand in the way of the real save. ----- */
var BK_MAX=3,BK_MS=3600000;
function backupKey(n,t){return 'shindaiBackup_'+n+'_'+t;}
function backupList(n){var L=[];try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i),m=/^shindaiBackup_(\d+)_(\d+)$/.exec(k||'');if(m&&(n==null||+m[1]===n))L.push({k:k,n:+m[1],t:+m[2]});}}catch(e){}return L.sort(function(a,b){return b.t-a.t;});}
function backupDrop(list){var c=0;list.forEach(function(b){try{localStorage.removeItem(b.k);c++;}catch(e){}});return c;}
function backupNow(force){var n=curSlot(),L=backupList(n),t=Date.now(),raw=null;if(!force&&L.length&&t-L[0].t<BK_MS&&t>=L[0].t)return false;
  try{raw=localStorage.getItem(SAVE_KEY);var s=JSON.parse(raw||'null');if(!s||s.v!==2)return false;if(L.length&&localStorage.getItem(L[0].k)===raw)return false;
    if(L.length&&L[0].t>=t)t=L[0].t+1;localStorage.setItem(backupKey(n,t),raw);backupDrop(backupList(n).slice(BK_MAX));return true;}
  catch(e){backupDrop(backupList(n).slice(1));return false;}}
function backupLoad(k){var raw=null,s=null;if(!backupList(curSlot()).some(function(b){return b.k===k;}))return 'This backup is no longer there.';
  try{raw=localStorage.getItem(k);s=JSON.parse(raw);}catch(e){}if(!s||s.v!==2||!CLAN[s.clan]||typeof s.age!=='number')return 'This backup is damaged and can’t be loaded.';
  if(!confirm('Go back to '+s.name+', age '+s.age+'? Your present state is kept as a backup.'))return '';
  if(S)save();backupNow(true);try{localStorage.setItem(SAVE_KEY,raw);}catch(e){return 'Could not load it: '+e.message;}return true;}
function backupAgo(t){var m=Math.max(0,Math.round((Date.now()-t)/60000));return m<60?m+' min ago':m<2880?Math.round(m/60)+' h ago':Math.round(m/1440)+' days ago';}
function backupHTML(){var L=backupList(curSlot()),h='<h3 style="margin-top:12px">Automatic backups</h3>';if(!L.length)return h+'<div class="muted">The game keeps the last three states of this slot, about one an hour. There is none yet.</div>';
  h+='<div class="muted">The last states of this slot. Loading one keeps your present state as a backup.</div>';
  L.forEach(function(b){var s=null;try{s=JSON.parse(localStorage.getItem(b.k));}catch(e){}h+='<button class="btn" data-slot="back|'+b.k+'"'+(s?'':' disabled')+'>↩️ '+(s?esc(s.name)+', age '+s.age:'Damaged')+'<small>'+backupAgo(b.t)+'</small></button>';});return h;}
/* a full storage: first throw out backups, then try the real save again */
var _bkSave=save;save=function(){if(!S)return false;var ok;// no life open: never write "nothing" over a save
  try{localStorage.setItem(SAVE_KEY,JSON.stringify(S));save.bad=0;ok=true;}catch(e){if(backupDrop(backupList()))ok=_bkSave.apply(this,arguments);else return _bkSave.apply(this,arguments);}
  if(ok&&S&&!HEADLESS)try{backupNow();}catch(e){}return ok;};
/* a save that can't be opened is never thrown away silently */
function backupRescue(raw){var L=backupList(curSlot()).filter(function(b){try{var s=JSON.parse(localStorage.getItem(b.k));return s&&s.v===2&&CLAN[s.clan];}catch(e){return false;}});
  function go(b){try{localStorage.setItem(SAVE_KEY,localStorage.getItem(b.k));}catch(e){toast('⚠️ Could not load it');return;}S=null;slotUse(curSlot(),true);}
  queueModal({title:'🛟 This life could not be opened',text:'The save in slot '+curSlot()+' is damaged. '+(L.length?'You can go back to an automatic backup.':'There is no backup of it.')+' You can also copy the damaged save, in case it can be repaired. It stays where it is until you start a new life.',
    html:'<textarea readonly aria-label="Damaged save" style="width:100%;height:70px;font-size:11px">'+esc(String(raw).slice(0,2000000))+'</textarea>',
    choices:L.map(function(b){var s=JSON.parse(localStorage.getItem(b.k));return {text:'↩️ '+s.name+', age '+s.age+' ('+backupAgo(b.t)+')',fn:function(){go(b);}};}).concat([{text:'Start a new life'}])});
  if(!modalOn&&typeof nextModal==='function')nextModal();}
window.BACKUP={rescue:backupRescue,list:backupList,now:backupNow,load:backupLoad,html:backupHTML};
function importSave(txt){ // returns true or an error message
  var o;try{o=JSON.parse(String(txt||'').trim());}catch(e){return 'That is not a valid save file.';}
  var s=o&&o.save?o.save:o; if(!s||s.v!==2||!CLAN[s.clan]||typeof s.age!=='number')return 'That file is not a Shindai save.';
  if(S&&S.alive&&!confirm('Replace the life in this slot with '+s.name+'?'))return 'Cancelled.';
  try{if(typeof repairAcademyState==='function')repairAcademyState(s);if(typeof ensureRogue==='function')ensureRogue(s);if(window.WLEDGER&&!window.FamilyRepair?.needsReview(s))window.WLEDGER.syncAllSystems(s);backupNow(true);localStorage.setItem(SAVE_KEY,JSON.stringify(s));if(!S)S=s;}catch(e){return 'Could not save: '+e.message;}
  return true;
}
/* ----- life timeline: milestones kept forever (the log keeps only the last 400 lines) ----- */
var TL_RX=/^(📅|🏫|🎓|🎖️|💍|👶|🕯️|👁️|☠️|⚰️|🏆|👑|🩸|🌑|🔥 War|⚔️ War)|promot|graduat|married|awaken|became|elected|Kage|ANBU|exam|was born|died|killed|war (began|ended|broke)|Mangekyō|Sharingan|front|captured|title|jutsu mastery|Mastery level/i;
var TL_SKIP=/^(Practised|Learned|🌀 Learned|You practised)/;
function tlAdd(t,c){if(!S)return;tlEnsure();var last=S.tl[S.tl.length-1];if(last&&last.t===t&&last.a===S.age)return;S.tl.push({a:S.age,y:curYear(),t:String(t),c:c||''});if(S.tl.length>500)S.tl.splice(0,S.tl.length-500);}
function tlEnsure(){if(!S||S.tl)return;S.tl=[];(S.log||[]).forEach(function(e){if(TL_RX.test(e.t)&&!TL_SKIP.test(e.t))S.tl.push({a:e.a,y:(S.by||0)+e.a,t:e.t,c:e.c||''});});}
var _qolLog=log; log=function(text,cls){_qolLog(text,cls);try{if((cls==='kg'||TL_RX.test(text))&&!TL_SKIP.test(text))tlAdd(text,cls);}catch(e){}};
function timelineModal(){
  tlEnsure();var by={};(S.tl||[]).forEach(function(e){(by[e.a]=by[e.a]||[]).push(e);});
  var ages=Object.keys(by).map(Number).sort(function(a,b){return a-b;});
  var h='<div class="muted" style="margin-bottom:8px">The big moments of '+esc(S.name)+'’s life. Tap an age to fold it.</div><div class="tline">';
  ages.forEach(function(a){var es=by[a];h+='<div class="tl-a"><div class="tl-dot"></div><div class="tl-age">Age '+a+' <span class="muted">· Year '+es[0].y+'</span></div>'+es.map(function(e){return '<div class="tl-e '+e.c+'">'+logHTML(e.t)+'</div>';}).join('')+'</div>';});
  if(!ages.length)h+='<div class="muted">Nothing big has happened yet.</div>';
  queueModal({title:'🕰️ Life timeline',html:h+'</div>',choices:[{text:'Close'}],bind:function(){Array.prototype.forEach.call($('mbox').querySelectorAll('.tl-age'),function(x){x.onclick=function(){x.parentNode.classList.toggle('fold');};});}});
}
/* ----- age up to the next event: skip quiet years (max 15), stop at any choice, fight, rank change or death ----- */
var _qolQM=queueModal; queueModal=function(m){if(QOL.skip&&m&&m.build===buildAgeSummary)return;return _qolQM(m);};
function ageToNext(){
  if(!S||!S.alive||modalOn)return;
  var snap=ysSnap(),rk=S.rank,n=0;QOL.skip=true;
  try{while(n<15&&S.alive){ageUp();n++;if(modalOn||modalQ.length||S.rank!==rk||!S.alive||(S.age===6&&!(typeof isGraduated==='function'&&isGraduated(S)))||(S.age===RANK_RULES.genin.age&&S.rank==='student'))break;}}finally{QOL.skip=false;}
  if(!S.alive){render();return;}
  YS=snap; // the summary covers every skipped year
  var sum={build:function(){var m=buildAgeSummary();if(m){m.title=n>1?'⏩ '+n+' years passed (age '+(S.age-n)+' → '+S.age+')':m.title;}return m;}};
  if(modalOn){modalQ.push(sum);}else _qolQM(sum);
  save();render();
}
/* ----- battle log replay: every fight keeps its full log with HP per line; the last 8 are kept ----- */
var _qolNC=newCombat; newCombat=function(spec){var c=_qolNC(spec),full=[];c.full=full;var lg=c.log;
  lg.slice().forEach(function(t){full.push([t,c.p.hp,c.e.hp]);});
  lg.push=function(){for(var i=0;i<arguments.length;i++)if(full.length<400)full.push([String(arguments[i]),Math.max(0,Math.round(c.p.hp)),Math.max(0,Math.round(c.e.hp))]);return Array.prototype.push.apply(this,arguments);};
  return c;};
var _qolFin=finish; finish=function(c,res){var was=c.over,r=_qolFin(c,res);if(!was&&c.full&&S){try{S.battles=S.battles||[];
  S.battles.push({t:c.spec.title,a:S.age,y:curYear(),res:res,p:[c.p.name,c.p.maxhp],e:[c.e.name,c.e.maxhp,c.e.lv],L:c.full.slice(0,300)});if(S.battles.length>8)S.battles.splice(0,S.battles.length-8);}catch(e){}}return r;};
var RES_LAB={win:'🏆 Won',lose:'💀 Lost',flee:'🏃 Fled',draw:'🤝 Draw',hold:'🛡️ Held off'};
function battlesModal(){
  var b=(S.battles||[]).slice().reverse();
  var h=b.length?b.map(function(x,i){return '<button class="btn" data-bl="'+(b.length-1-i)+'"><div class="grow">'+esc(x.t)+'<small>Age '+x.a+' · Year '+x.y+' · vs '+esc(x.e[0])+' · '+(RES_LAB[x.res]||x.res)+' · '+x.L.length+' lines</small></div></button>';}).join(''):'<div class="muted">No fights recorded yet. Your next fights will show up here.</div>';
  queueModal({title:'📼 Battle log',html:h,choices:[{text:'Close'}],bind:function(){Array.prototype.forEach.call($('mbox').querySelectorAll('[data-bl]'),function(x){x.onclick=function(){replay(S.battles[+x.getAttribute('data-bl')]);};});}});
}
function replay(B){
  if(!B)return;var i=0,play=true,spd=1,tm=null;
  function bars(){var L=B.L[Math.max(0,i-1)]||[0,B.p[1],B.e[1]];return '<div class="cb-bars"><div class="cb-side"><b>'+esc(B.p[0])+'</b>'+bar2('❤️',L[1],B.p[1],'var(--bad)')+'</div><div class="cb-side"><b>'+esc(B.e[0])+'</b> <span class="muted">Lv '+(B.e[2]||'?')+'</span>'+bar2('❤️',L[2],B.e[1],'var(--bad)')+'</div></div>';}
  function draw(){var h='<h3>📼 '+esc(B.t)+'</h3><div class="muted">Age '+B.a+' · Year '+B.y+' · '+(RES_LAB[B.res]||B.res)+'</div>'+bars()+
    '<div class="cb-log rp-log">'+B.L.slice(0,i).slice(-12).map(function(l){return '<div'+(/^(🎯|💥)/.test(l[0])?' class="hl"':'')+'>'+esc(l[0])+'</div>';}).join('')+'</div>'+
    '<div class="muted">Line '+i+' / '+B.L.length+'</div><div class="cb-grid"><button class="btn cbtn" id="rp-pp">'+(play&&i<B.L.length?'⏸ Pause':'▶ Play')+'</button><button class="btn cbtn" id="rp-sp">⏩ Speed ×'+spd+'</button><button class="btn cbtn" id="rp-st">⏭ To end</button><button class="btn cbtn" id="rp-x">Close</button></div>';
    $('mbox').innerHTML=h;$('modal').classList.add('on');
    $('rp-pp').onclick=function(){if(i>=B.L.length)i=0;play=!play;tick();};$('rp-sp').onclick=function(){spd=spd>=4?1:spd*2;draw();};
    $('rp-st').onclick=function(){i=B.L.length;play=false;draw();};$('rp-x').onclick=function(){play=false;clearTimeout(tm);modalOn=false;battlesModal();};}
  function tick(){clearTimeout(tm);draw();if(play&&i<B.L.length){tm=setTimeout(function(){i++;tick();},700/spd);}else{play=false;}}
  modalOn=true;tick();
}
/* ----- family tree view: a drawn tree (generations, couples, children) with faces ----- */
function ftPerson(n){var me=n.self,cls='ft-p'+(me?' me':'')+(n.alive===false?' dead':'');
  return '<div class="'+cls+'">'+''+'<b>'+esc(String(n.name).split(' ')[0])+(me?' (you)':'')+'</b><small>'+(n.clan&&n.clan!=='clanless'?esc(cname(n.clan).replace(/ clan$/,''))+' · ':'')+(n.alive===false?'† ':'')+(n.age!=null?n.age:'')+(n.rank&&!me?' · '+esc(n.rank):'')+'</small></div>';}
function treeHTML(){
  syncTree();var T=S.tree,seen={};
  function unit(id){var n=T[id];if(!n||seen[id])return '';seen[id]=1;var sp=n.spouse&&T[n.spouse];if(sp)seen[sp.id]=1;
    var kids=[];(n.kids||[]).concat(sp?sp.kids||[]:[]).forEach(function(k){if(kids.indexOf(k)<0&&T[k]&&!seen[k])kids.push(k);});
    var h='<li><div class="ft-c">'+ftPerson(n)+(sp?'<span class="ft-m">⚭</span>'+ftPerson(sp):'')+'</div>';
    var inner=kids.map(unit).join('');if(inner)h+='<ul>'+inner+'</ul>';return h+'</li>';}
  var roots=Object.keys(T).filter(function(id){var n=T[id];return !(n.parents||[]).some(function(p){return T[p];});});
  // a root that is only someone's spouse is drawn next to them, not as its own tree
  roots=roots.filter(function(id){var n=T[id];return !(n.spouse&&T[n.spouse]&&(T[n.spouse].parents||[]).some(function(p){return T[p];}));});
  roots.sort(function(a,b){return (T[a].gen||0)-(T[b].gen||0);});
  var body=roots.map(unit).join('');
  return '<div class="ftree"><ul>'+(body||'<li><span class="muted">No family recorded.</span></li>')+'</ul></div>';
}
function showTree(){queueModal({title:'🌳 Family tree · generation '+S.gen,html:'<div class="muted" style="margin-bottom:6px">Scroll sideways for big families. ⚭ marks a marriage; faded cards have passed away.</div>'+treeHTML(),choices:[{text:'Close'}]});}
/* ----- People search ----- */
function peopleSearchBar(){var chips=(window.WS&&WS.active())?['friend','rival','partner','family','Senju','Uchiha','Hyūga']:['friend','rival','partner','family','Kage','Uchiha','Hyūga'];return '<div class="srch"><input id="pp-q" type="search" placeholder="🔎 Search people (name, clan, friend, rival…)" value="'+esc(QOL.pq)+'"><div class="srch-c">'+chips.map(function(k){return '<button class="chip actchip" data-pq="'+k+'">'+k+'</button>';}).join('')+'<button class="chip actchip" data-pq="">clear</button></div></div>';}
function peopleFilter(){var q=QOL.pq.trim().toLowerCase(),mn=$('main');if(!mn||!mn.querySelectorAll)return;
  Array.prototype.forEach.call(mn.querySelectorAll('.card'),function(c){if(c.classList.contains('srch'))return;c.style.display=!q||(c.textContent||'').toLowerCase().indexOf(q)>=0?'':'none';});}
/* ----- render hooks: header face, year bar tools, People search ----- */
var _qolRender=render; render=function(){
  _qolRender();if(HEADLESS||!S)return;
  var yb=$('yearbar');if(yb&&yb.querySelector&&!yb.querySelector('.yb-t')){var t=yb.textContent;yb.innerHTML='<span class="yb-y">'+esc(t)+'</span><span class="yb-t"><button data-yb="tl" title="Life timeline">🕰️</button>'+(S.alive?'<button data-yb="next" title="Age up to the next event">⏩</button>':'')+'<button data-yb="bl" title="Battle log">📼</button></span>';
    Array.prototype.forEach.call(yb.querySelectorAll('[data-yb]'),function(b){b.onclick=function(){var k=b.getAttribute('data-yb');if(modalOn)return;if(k==='tl')timelineModal();if(k==='next')ageToNext();if(k==='bl')battlesModal();};});}
  if(tab==='people'){var mn=$('main');if(!mn.querySelector)return;var h2=mn.querySelector('h2');if(h2&&!$('pp-q')){h2.insertAdjacentHTML('afterend',peopleSearchBar());}
    var q=$('pp-q');if(q){q.oninput=function(){QOL.pq=q.value;peopleFilter();};Array.prototype.forEach.call(mn.querySelectorAll('[data-pq]'),function(b){b.onclick=function(){QOL.pq=b.getAttribute('data-pq');q.value=QOL.pq;peopleFilter();};});peopleFilter();}}
};
/* modal 'bind' hook: lets a modal wire its own buttons after it is drawn */
var _qolNext=nextModal; nextModal=function(){var m=modalQ[0];_qolNext();if(!HEADLESS&&!window.SL_AUTO&&m&&m.bind&&modalOn){try{m.bind();}catch(e){}}};
/* ----- menu: slots, timeline, battle log ----- */
var _qolMenu=menu; menu=function(){_qolMenu();var pn=$('menu-pn'),cl=$('m-close');if(!pn||!cl)return;
  cl.insertAdjacentHTML('beforebegin','<button class="btn" id="m-slots">💾 Save slots · export / import <small>Slot '+curSlot()+' active</small></button>'+(S?'<button class="btn" id="m-tl">🕰️ Life timeline</button><button class="btn" id="m-bl">📼 Battle log replay</button>':''));
  $('m-slots').onclick=function(){$('menu').classList.remove('on');slotsModal();};
  if(S){$('m-tl').onclick=function(){$('menu').classList.remove('on');timelineModal();};$('m-bl').onclick=function(){$('menu').classList.remove('on');battlesModal();};}
};
combatAPI.newCombat=newCombat;combatAPI.finish=finish;combatAPI.fightSpec=function(s){return newCombat(s);};
