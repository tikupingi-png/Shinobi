/* ---------- Menus (menus.js, v0.5.33): Tiku: "Redesign the menus" ----------
   Layout only. No game logic changes. Installed after every other module has wrapped render()/menu(),
   so it sees the final screens:
   - Ninja tab: a sticky sub-menu (🎯 Missions · 🌀 Training · 🎒 Kit & health · 🏯 Village & clan) shows one group at a time
     instead of one very long page. The "Next rank" card is hidden: it is already under the XP bar, which now opens in full on a tap.
   - Header: 🗺️ map button next to ☰ (replaces the floating Map button that covered the page); name/rank lines no longer wrap.
   - ☰ menu: grouped into Game, Story and Collections sections. */
var MN={ng:'mis',GROUPS:[['mis','🎯','Missions'],['train','🌀','Training'],['kit','🎒','Kit & health'],['vil','🏯','Village & clan']]};
function mnSecOf(t){t=(t||'').toLowerCase();
  if(/mission|chūnin exam|chunin exam/.test(t))return 'mis';
  if(/training|mastery/.test(t))return 'train';
  if(/satchel|health|stats|injur/.test(t))return 'kit';
  if(/village|clan|anbu|politic|kage/.test(t))return 'vil';
  return null;}
function mnNinja(){var m=$('main');if(!m||!m.querySelector||tab!=='ninja'||!S)return;if(m.querySelector('.mn-sub'))return;
  var kids=Array.prototype.slice.call(m.children);if(!kids.length||kids[0].tagName!=='H2')return;
  var G={},top=[],cur='mis';MN.GROUPS.forEach(function(g){G[g[0]]=[];});
  kids.forEach(function(e,i){var id=e.id||'',tx=(e.textContent||'').replace(/\s+/g,' ').trim(),k=null;
    if(i===0){top.push(e);return;}
    if(e.tagName==='H3'){k=mnSecOf(tx)||cur;cur=k;G[k].push(e);return;}
    if(/^Next rank:/.test(tx)&&e.classList.contains('card')){e.style.display='none';top.push(e);return;}
    if(/^Jutsu mastery:/.test(tx)){top.push(e);return;}
    if(id==='ch-card'||id==='mb-card'||id==='wd-kage'||id==='anbu-panel'||e.classList.contains('anbu-panel'))k='vil';
    else if(e.classList.contains('nat-chip'))k='train';
    else if(/Ranks & politics|Clan politics|ANBU roster/.test(tx))k='vil';
    G[k||cur].push(e);});
  var has=MN.GROUPS.filter(function(g){return G[g[0]].some(function(e){return e.style.display!=='none';});});
  if(!has.length)return;if(!G[MN.ng]||!G[MN.ng].length)MN.ng=has[0][0];
  var nav=document.createElement('div');nav.className='mn-sub';
  nav.innerHTML=has.map(function(g){return '<button data-ng="'+g[0]+'" class="'+(g[0]===MN.ng?'on':'')+'"><span>'+g[1]+'</span>'+g[2]+'</button>';}).join('');
  var frag=document.createDocumentFragment();top.forEach(function(e){frag.appendChild(e);});frag.appendChild(nav);
  MN.GROUPS.forEach(function(g){var w=document.createElement('div');w.className='mn-grp';w.setAttribute('data-ng',g[0]);if(g[0]!==MN.ng)w.style.display='none';
    G[g[0]].forEach(function(e){w.appendChild(e);});
    var h=w.querySelector('h3');if(h&&w.firstChild===h&&mnSecOf(h.textContent)===g[0]&&g[0]!=='kit')h.classList.add('mn-h3x');
    frag.appendChild(w);});
  m.innerHTML='';m.appendChild(frag);
  Array.prototype.forEach.call(nav.querySelectorAll('button'),function(b){b.onclick=function(){MN.ng=b.getAttribute('data-ng');
    Array.prototype.forEach.call(nav.querySelectorAll('button'),function(x){x.classList.toggle('on',x===b);});
    Array.prototype.forEach.call(m.querySelectorAll('.mn-grp'),function(w){w.style.display=w.getAttribute('data-ng')===MN.ng?'':'none';});
    m.scrollTop=0;};});}
function mnHeader(){var wk=$('wd-kage');if(wk&&wk.querySelectorAll)Array.prototype.forEach.call(wk.querySelectorAll('button'),function(b){if(/Map\s*$/.test(b.textContent||''))b.style.display='none';});
var mb=$('menu-btn');if(!mb||!mb.insertAdjacentHTML||!S)return;
  if(!$('hd-map')){mb.insertAdjacentHTML('beforebegin','<button id="hd-map" aria-label="World map" title="World map">🗺️</button>');}
  var hr=$('hryo');if(hr&&!hr.querySelector('.hr-r')){var t=(hr.textContent||'').split(' · ');if(t.length>1)hr.innerHTML='<span class="hr-r">'+esc(t[0])+'</span><span class="hr-c">'+esc(t.slice(1).join(' '))+'</span>';}
  var xn=document.querySelector('#bars .xpnext');if(xn){xn.classList.toggle('mn-open',!!MN.xo);xn.onclick=function(){MN.xo=!MN.xo;xn.classList.toggle('mn-open',MN.xo);};}
  var b=$('hd-map');if(b)b.onclick=function(){if(!modalOn&&typeof worldModal==='function')worldModal('map');};}
function mnMenu(){var pn=$('menu-pn');if(!pn||!pn.querySelector)return;var cl=$('m-close');if(!cl)return;
  var SEC=[['game','⚙️ Game',['m-new','m-slots','m-auto']],['story','📖 Story',['m-bb','m-srk','m-sw','m-jin']],['coll','🖼️ Collections',['m-jgal','m-gal']]];
  var used={},out=document.createDocumentFragment(),hd=document.createElement('div');hd.className='mn-top';
  hd.innerHTML='<b>☰ Menu</b><button class="p4-x" id="mn-x" aria-label="Close">✕</button>';out.appendChild(hd);
  if(S){var pc=document.createElement('div');pc.className='mn-who';pc.innerHTML='<b>'+esc(S.name)+'</b><span>'+esc(rankTitle())+' · '+esc(cname(S.clan))+' · '+esc(vname(S.village))+' · Age '+S.age+'</span>';out.appendChild(pc);}
  function sec(t,btns){if(!btns.length)return;var s=document.createElement('div');s.className='mn-sec';s.innerHTML='<div class="mn-st">'+t+'</div>';
    btns.forEach(function(b){b.classList.add('mn-it');s.appendChild(b);});out.appendChild(s);}
  SEC.forEach(function(x){var bs=[];x[2].forEach(function(id){var b=$(id);if(b){bs.push(b);used[id]=1;}});sec(x[1],bs);});
  var more=Array.prototype.filter.call(pn.querySelectorAll('button'),function(b){return !used[b.id]&&b.id!=='m-close';});sec('➕ More',more);
  var ver=Array.prototype.filter.call(pn.children,function(e){return e.classList&&e.classList.contains('muted')&&/Shindai v/.test(e.textContent||'');})[0];
  cl.style.display='none';out.appendChild(cl);if(ver){ver.classList.add('mn-ver');out.appendChild(ver);}
  pn.innerHTML='';pn.appendChild(out);pn.classList.add('mn-pn');
  $('mn-x').onclick=function(){$('menu').classList.remove('on');};}
/* Ranks & politics screen: 🎖️ Rank · 📜 Kage · 💰 Treasury · 🏛️ Council */
MN.pg='rank';MN.PG=[['rank','🎖️','My rank'],['kage','📜','Kages'],['tr','💰','Treasury'],['cv','🏛️','Council']];
function mnPol(){var el=$('p4scr');if(!el||!el.querySelector)return;var t=el.querySelector('.p4-top b'),bd=el.querySelector('.p4-body');
  if(!t||!bd||!/Ranks & politics/.test(t.textContent||'')||bd.querySelector('.mn-sub'))return;
  var G={rank:[],kage:[],tr:[],cv:[]},top=[],cur='rank';
  Array.prototype.slice.call(bd.children).forEach(function(e,i){var tx=(e.textContent||'').replace(/\s+/g,' ').trim();
    if(i===0&&e.classList.contains('card')&&/standing/.test(tx)){top.push(e);return;}
    if(e.tagName==='H3'){cur=/current kage|kage history/i.test(tx)?'kage':/council/i.test(tx)?'cv':'rank';if(cur==='cv')return;G[cur].push(e);return;}
    if(cur==='cv'){G[/^💰 Village treasury/.test(tx)?'tr':'cv'].push(e);return;}
    G[cur].push(e);});
  var has=MN.PG.filter(function(g){return G[g[0]].length;});if(has.length<2)return;if(!G[MN.pg].length)MN.pg=has[0][0];
  var nav=document.createElement('div');nav.className='mn-sub mn-sub-p';nav.style.gridTemplateColumns='repeat('+has.length+',1fr)';
  nav.innerHTML=has.map(function(g){return '<button data-pg="'+g[0]+'" class="'+(g[0]===MN.pg?'on':'')+'"><span>'+g[1]+'</span>'+g[2]+'</button>';}).join('');
  var frag=document.createDocumentFragment();top.forEach(function(e){frag.appendChild(e);});frag.appendChild(nav);
  has.forEach(function(g){var w=document.createElement('div');w.className='mn-grp';w.setAttribute('data-pg',g[0]);if(g[0]!==MN.pg)w.style.display='none';G[g[0]].forEach(function(e){w.appendChild(e);});frag.appendChild(w);});
  bd.innerHTML='';bd.appendChild(frag);
  Array.prototype.forEach.call(nav.querySelectorAll('button'),function(b){b.onclick=function(ev){ev.stopPropagation();MN.pg=b.getAttribute('data-pg');
    Array.prototype.forEach.call(nav.querySelectorAll('button'),function(x){x.classList.toggle('on',x===b);});
    Array.prototype.forEach.call(bd.querySelectorAll('.mn-grp'),function(w){w.style.display=w.getAttribute('data-pg')===MN.pg?'':'none';});bd.scrollTop=0;};});}
function mnWatch(){if(typeof MutationObserver==='undefined'||MN.obs)return;var hook=function(){var el=$('p4scr');if(el&&!el._mnObs){el._mnObs=new MutationObserver(function(){try{mnPol();}catch(e){}});el._mnObs.observe(el,{childList:true});try{mnPol();}catch(e){}}};
  MN.obs=new MutationObserver(hook);MN.obs.observe(document.body,{childList:true});hook();}
/* Pop-ups: action buttons stay in view (sticky footer), fight titles name the enemy, no doubled title line in the fight log */
function mnModal(){var bx=$('mbox');if(!bx||!bx.querySelector||bx.querySelector('.m-ft,.mn-done'))return;
  var ks=Array.prototype.slice.call(bx.children),tr=[];for(var i=ks.length-1;i>=0;i--){if(ks[i].tagName==='BUTTON'&&ks[i].classList.contains('btn'))tr.unshift(ks[i]);else break;}
  var h3=bx.querySelector('h3'),sides=bx.querySelectorAll('.cb-side');
  if(h3&&sides.length>1){var en=(sides[1].querySelector('b')||{}).textContent||'',tt=(h3.textContent||'').replace(/^⚔️\s*/,'').trim();
    if(en&&tt.toLowerCase().indexOf(en.toLowerCase())<0&&en.toLowerCase().indexOf(tt.toLowerCase().replace(/^\S+\s/,''))<0)h3.insertAdjacentHTML('beforeend',' <small class="mn-vs">vs '+esc(en)+'</small>');
    var lg=bx.querySelector('.cb-log');if(lg&&lg.firstChild&&(lg.firstChild.textContent||'').trim()===(h3.firstChild&&h3.firstChild.textContent||'').trim())lg.firstChild.style.display='none';}
  var mk=document.createElement('i');mk.className='mn-done';mk.style.display='none';bx.appendChild(mk);
  if(!tr.length||tr.length>5)return;var ft=document.createElement('div');ft.className='m-ft';tr.forEach(function(b){ft.appendChild(b);});bx.insertBefore(ft,mk);}
function mnModalWatch(){var bx=$('mbox');if(!bx||typeof MutationObserver==='undefined'||bx._mnObs)return;bx._mnObs=new MutationObserver(function(){try{mnModal();}catch(e){}});bx._mnObs.observe(bx,{childList:true});}
function mnApply(){if(HEADLESS)return;try{var m=$('main');if(m&&MN.lt!==tab&&tab!=='life'&&tab!=='skills')m.scrollTop=0;MN.lt=tab;mnHeader();mnNinja();}catch(e){if(window.SL_DEBUG)throw e;}}
setTimeout(function(){if(HEADLESS)return;
  var _mnRender=render;render=function(){var r=_mnRender.apply(this,arguments);mnApply();return r;};
  var _mnMenu=menu;menu=function(){var r=_mnMenu.apply(this,arguments);try{mnMenu();}catch(e){if(window.SL_DEBUG)throw e;}return r;};
  try{if($('menu-btn'))$('menu-btn').onclick=menu;}catch(e){}
  try{mnWatch();mnModalWatch();mnModal();}catch(e){}
  mnApply();},0);
