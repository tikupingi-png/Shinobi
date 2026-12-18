/* ---------- Menus (menus.js, v0.5.33): Tiku: "Redesign the menus" ----------
   Layout only. No game logic changes. Installed after every other module has wrapped render()/menu(),
   so it sees the final screens:
   - Ninja tab: a sticky sub-menu (🎯 Missions · 🌀 Training · 🎒 Kit & health · 🏯 Village & clan) shows one group at a time
     instead of one very long page. The "Next rank" card is hidden: it is already under the XP bar, which now opens in full on a tap.
   - Header: 🗺️ map button next to ☰ (replaces the floating Map button that covered the page); name/rank lines no longer wrap.
   - ☰ menu: grouped into Game, Story and Collections sections. */
var MN={ng:'mis',GROUPS:[['mis','🎯','Missions'],['train','🌀','Training'],['kit','🎒','Kit & health'],['vil','🏯','Village']]};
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
    if(id==='ch-card'||id==='mb-card'||(e.getAttribute&&e.getAttribute('data-kp')==='open')){e.remove();return;}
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
  var sk=$('m-srk');if(sk)sk.remove();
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
function mnModal(){var bx=$('mbox');if(!bx||!bx.querySelector)return;bx.classList.toggle('mn-bingo',!!bx.querySelector('#bb-x'));if(!bx.querySelector('.wn-hero'))bx.classList.remove('mn-wn');
  Array.prototype.forEach.call(bx.querySelectorAll('button.btn'),function(b){if(/^\s*(✕\s*)?(Close|Back|Done)\s*$/i.test(b.textContent||''))b.classList.add('mn-close');});
  bx.classList.toggle('mn-world',!!bx.querySelector('[data-wdt]'));
  if(bx.querySelector('.wd-map')&&!bx.querySelector('.mn-names'))try{mnNames(bx);}catch(e){}
  if(bx.querySelector('.m-ft,.mn-done'))return;
  var ks=Array.prototype.slice.call(bx.children),tr=[];for(var i=ks.length-1;i>=0;i--){if(ks[i].tagName==='BUTTON'&&ks[i].classList.contains('btn'))tr.unshift(ks[i]);else break;}
  var h3=bx.querySelector('h3'),sides=bx.querySelectorAll('.cb-side');
  if(h3&&sides.length>1){var en=(sides[1].querySelector('b')||{}).textContent||'',tt=(h3.textContent||'').replace(/^⚔️\s*/,'').trim();
    if(en&&tt.toLowerCase().indexOf(en.toLowerCase())<0&&en.toLowerCase().indexOf(tt.toLowerCase().replace(/^\S+\s/,''))<0)h3.insertAdjacentHTML('beforeend',' <small class="mn-vs">vs '+esc(en)+'</small>');
    var lg=bx.querySelector('.cb-log');if(lg&&lg.firstChild&&(lg.firstChild.textContent||'').trim()===(h3.firstChild&&h3.firstChild.textContent||'').trim())lg.firstChild.style.display='none';}
  var mk=document.createElement('i');mk.className='mn-done';mk.style.display='none';bx.appendChild(mk);
  if(!tr.length||tr.length>5)return;var ft=document.createElement('div');ft.className='m-ft';tr.forEach(function(b){ft.appendChild(b);});bx.insertBefore(ft,mk);}
/* World map: "Your name in every village" (from your fame and the bounties each village has on you) */
function mnNames(bx){if(!S)return;var fame=typeof fmFame==='function'?fmFame():0,bb=null;try{bb=typeof bbS==='function'?bbS():null;}catch(e){}
  var w=typeof wdEnsure==='function'?wdEnsure():{ally:{}},vs=[S.village].concat(typeof wdVillages==='function'?wdVillages():[]);
  var h='<div class="mn-names"><div class="mn-nt">📜 Your name in every village</div><div class="mn-ng">'+vs.map(function(v){var V=VILLAGES[v]||{},home=v===S.village,bo=bb&&bb.b&&bb.b[v]||0,lab,cls='';
    if(home){lab=fame>=65?'Legend':fame>=45?'Known':fame>=25?'Known a little':'Unknown';cls='home';}
    else if(bo>0){lab='Wanted · '+fmt(bo)+' ryō';cls='want';}
    else if(w.ally&&w.ally[v]){lab='Ally';cls='ally';}
    else lab=fame>=65?'Known':fame>=45?'Rumoured':'Unknown';
    return '<div class="mn-nc '+cls+'"><b>'+(V.e||'')+' '+esc(V.s||V.n||v)+(home?' (home)':'')+'</b><span>'+esc(lab)+'</span></div>';}).join('')+'</div></div>';
  var ft=bx.querySelector('.m-ft');var tr=Array.prototype.slice.call(bx.children).filter(function(e){return e.tagName==='BUTTON';});var at=ft||tr[0];
  if(at)at.insertAdjacentHTML('beforebegin',h);else bx.insertAdjacentHTML('beforeend',h);}
function mnModalWatch(){var bx=$('mbox');if(!bx||typeof MutationObserver==='undefined'||bx._mnObs)return;bx._mnObs=new MutationObserver(function(){try{mnModal();}catch(e){}});bx._mnObs.observe(bx,{childList:true});}
/* v0.5.88 (Tiku): the Bloodline tab becomes the 🏯 Clan tab (internal tab key stays 'blood'). Everything about your clan lives here:
   clan head powers or clan life (library, clan missions…), clan standing, clan treasure weapon, clan relations, Clan politics (Kage),
   and the old Bloodline screen as its own sub-tab. S-rank storylines & prisoners move from ☰ to the People tab. */
MN.cg='clan';
function mnClanTabBtn(){var b=document.querySelector&&document.querySelector('.tab[data-t="blood"]');if(b&&!b._mn){b._mn=1;b.innerHTML='<span class="ic">🏯</span>Clan';}}
function mnRelHTML(){var c=CLAN[S.clan],h='',keys=[S.clan,S.village];if(c.rival&&c.rival.clan)keys.push(c.rival.clan);Object.keys(S.rel||{}).forEach(function(k){if(keys.indexOf(k)<0)keys.push(k);});
  keys.forEach(function(k){if(!k||k==='clanless')return;h+='<div style="margin-bottom:6px"><span class="muted">'+(k.indexOf('village_')===0?vname(k):cname(k))+(c.rival&&k===c.rival.clan?' <span class="chip no">rival clan</span>':'')+' · '+(S.rel[k]||0)+'</span>'+relBar(S.rel[k])+'</div>';});return h;}
function mnClanHTML(){var c=CLAN[S.clan]||{},cl=S.clan==='clanless'||!CLAN[S.clan],h='';
  if(cl)h+='<div class="card muted">You have no clan. Marry into a clan, or found one later in life. Your bloodline is in the 👁️ Bloodline tab above.</div>';
  else if(typeof khIsHead==='function'&&khIsHead()){var k=khEnsure();h+='<div class="card mn-lead"><b>👑 Head of the '+esc(cname(S.clan))+'</b><div class="muted">Clan power '+k.power+' · treasury '+fmt(k.treasury)+' · '+k.ap+'/3 clan actions</div><button class="btn pri" data-mnc="head">👑 Open clan powers</button></div>';}
  else if(typeof mbOn==='function'&&mbOn()){var m=mbS();h+='<div class="card mn-lead"><b>🏯 Your place in the clan</b><div class="muted">'+MB_RK_I[m.rk]+' '+MB_RK[m.rk]+' · '+m.ap+'/3 clan actions this year</div><button class="btn pri" data-mnc="life">🏯 Open clan life</button><div class="muted" style="margin-top:6px">📚 Clan library, missions from the head, elder training, clan meetings, duels, festivals and more.</div></div>';}
  else if(S.alive)h+='<div class="card muted">Clan life opens at age 12: the clan library, clan missions and meetings.</div>';
  if(!cl){h+='<div class="card">'+(typeof S.clanStanding==='number'?'<div class="muted">🏮 Clan standing <b style="color:var(--text)">'+Math.round(S.clanStanding)+'</b></div>'+relBarPos(S.clanStanding):'')+
      (c.rival&&c.rival.clan?'<div class="muted" style="margin-top:6px">Rival clan: <b style="color:var(--bad)">'+esc(cname(c.rival.clan))+'</b></div>':'')+
      (c.kg&&c.kg.length?'<div class="muted" style="margin-top:4px">Kekkei Genkai: '+c.kg.map(function(x){return D.kgs[x]?esc(D.kgs[x].name):x;}).join(', ')+'</div>':'')+'</div>';
    try{var tk=typeof wnClanTr==='function'&&wnClanTr(S.clan);if(tk){var U=WN_U[tk],mine=wnHasU(tk);h+='<div class="card"><b>🗡️ Clan treasure: '+esc(U.n)+'</b><div class="muted">'+(U.g>=4?'Mythical':'Legendary')+' · '+(mine?'✅ in your hands':'kept by the clan')+'</div><div class="muted" style="margin-top:4px">'+esc(U.d)+'</div></div>';}}catch(e){}}
  try{var kp=typeof kpEntry==='function'?kpGuard(kpEntry)():'';if(kp)h+='<h3>Clans of your village</h3>'+kp;}catch(e){}
  h+='<h3>Clan relations</h3><div class="card">'+mnRelHTML()+'</div>';
  return h;}
function mnClan(){var m=$('main');if(!m||!m.querySelector||tab!=='blood'||!S||m.querySelector('.mn-sub'))return;
  var blood=Array.prototype.slice.call(m.children);if(blood[0]&&blood[0].tagName==='H2')blood.shift();
  var frag=document.createDocumentFragment(),h2=document.createElement('h2');h2.textContent='🏯 '+(S.clan==='clanless'||!CLAN[S.clan]?'Clan':cname(S.clan)+' clan');frag.appendChild(h2);
  var nav=document.createElement('div');nav.className='mn-sub';nav.style.gridTemplateColumns='repeat(2,1fr)';
  nav.innerHTML=[['clan','🏯','Clan'],['blood','👁️','Bloodline']].map(function(g){return '<button data-cg="'+g[0]+'" class="'+(g[0]===MN.cg?'on':'')+'"><span>'+g[1]+'</span>'+g[2]+'</button>';}).join('');frag.appendChild(nav);
  var gc=document.createElement('div');gc.className='mn-grp';gc.setAttribute('data-cg','clan');gc.innerHTML=mnClanHTML();
  var gb=document.createElement('div');gb.className='mn-grp';gb.setAttribute('data-cg','blood');blood.forEach(function(e){gb.appendChild(e);});
  (MN.cg==='clan'?gb:gc).style.display='none';frag.appendChild(gc);frag.appendChild(gb);m.innerHTML='';m.appendChild(frag);
  Array.prototype.forEach.call(gc.querySelectorAll('[data-mnc]'),function(b){b.onclick=function(){var a=b.getAttribute('data-mnc');if(modalOn)return;if(a==='head')khModal();if(a==='life')mbModal();};});
  Array.prototype.forEach.call(nav.querySelectorAll('button'),function(b){b.onclick=function(){MN.cg=b.getAttribute('data-cg');
    Array.prototype.forEach.call(nav.querySelectorAll('button'),function(x){x.classList.toggle('on',x===b);});gc.style.display=MN.cg==='clan'?'':'none';gb.style.display=MN.cg==='blood'?'':'none';m.scrollTop=0;};});}
/* People tab: S-rank storylines & prisoners at the top; Clan relations moved to the Clan tab */
function mnPeople(){var m=$('main');if(!m||!m.querySelector||tab!=='people'||!S)return;
  Array.prototype.forEach.call(m.querySelectorAll('h3'),function(h){if(/^Clan relations$/i.test((h.textContent||'').trim())){var n=h.nextElementSibling;if(n&&n.classList.contains('card'))n.remove();h.remove();}});
  if(!$('mn-srk')&&typeof srkList==='function'){var h2=m.querySelector('h2');if(h2){h2.insertAdjacentHTML('afterend','<button class="btn" id="mn-srk"><div class="grow">📜 S-rank storylines & prisoners<small>Your enemies’ stories, captives and bargains</small></div></button>');$('mn-srk').onclick=function(){if(!modalOn)srkList();};}}}
/* v0.5.95 (Tiku): Weapons & tools laid out as a screen: weapon in hand big, arsenal as rarity cards, tool pouch as 2 slots, clear action buttons.
   Same choices as before (the weapons modules build them); each one is moved onto the card it belongs to. */
var MN_RC=['#9a9a9a','#3fbf6a','#3f8fe0','#a56be0','#e8b84a'];
function mnWnWrap(){if(typeof wnModal!=='function'||wnModal._mn)return;var _o=wnModal;
  wnModal=function(){var _q=queueModal;try{queueModal=function(m){try{mnWnBuild(m);}catch(e){if(window.SL_DEBUG)throw e;}return _q.apply(this,arguments);};return _o.apply(this,arguments);}finally{queueModal=_q;}};wnModal._mn=1;try{WN.modal=wnModal;}catch(e){}}
function mnWnBuild(m){var w=S.wn,e=wnEq(),ch=m.choices||[],used={},T=WN_T,TL=WN_TL;
  if(typeof wnShopModal==='function'&&S.alive)ch.splice(ch.length-1,0,{text:'⚒️ Visit the smith',fn:function(){wnShopModal();}});
  function idx(t){for(var i=0;i<ch.length;i++)if(!used[i]&&ch[i].text===t){used[i]=1;return i;}return -1;}
  function idxP(p){for(var i=0;i<ch.length;i++)if(!used[i]&&ch[i].text.indexOf(p)===0){used[i]=1;return i;}return -1;}
  function bt(i,lab,cls){return i<0?'':'<button class="wn-b '+(cls||'')+'" data-i="'+i+'">'+lab+'</button>';}
  function bar(d){return '<div class="wn-dur"><i style="width:'+d+'%;background:'+(d<=25?'var(--bad)':d<=60?'var(--gold)':'var(--good)')+'"></i></div>';}
  var h='';
  if(e){var d=wnDur(e);h+='<div class="wn-hero" style="--rc:'+MN_RC[e.g]+'"><div class="wn-big">'+(T[e.t].e||'🗡️')+'</div><div class="wn-hi"><div class="wn-lab">In hand</div><b class="wn-hn">'+esc(e.n)+'</b>'+
      '<span class="wn-rar">'+WN_G[e.g].n+'</span> <span class="wn-atk">+'+e.atk+'% attack</span>'+(e.g<4?bar(d):'')+'<div class="muted wn-inf">'+esc(wnInfo(e))+(e.from?' · from '+esc(e.from):'')+'</div>'+
      '<div class="wn-acts">'+bt(idx('Put away '+e.n),'✋ Put away')+bt(idx('🎁 Give '+e.n+' to someone'),'🎁 Give')+'</div></div></div>';}
  else h+='<div class="wn-hero empty"><div class="wn-big">✋</div><div class="wn-hi"><div class="wn-lab">In hand</div><b class="wn-hn">Nothing</b><div class="muted">Equip a weapon from your arsenal below.</div></div></div>';
  var rest=w.own.filter(function(it){return !e||it.id!==e.id;});
  h+='<div class="wn-sec">🗡️ Arsenal <small>'+w.own.length+'/'+WN_MAX+'</small></div>';
  h+=rest.length?'<div class="wn-grid">'+rest.map(function(it){var d=wnDur(it),sell=idxP('Sell '+it.n+' (');return '<div class="wn-card" style="--rc:'+MN_RC[it.g]+'"><div class="wn-ct"><span class="wn-ic">'+(T[it.t].e||'🗡️')+'</span><span class="wn-rar">'+WN_G[it.g].n+'</span></div><b>'+esc(it.n)+'</b><div class="wn-atk">+'+it.atk+'% attack'+(it.g<4&&d<=0?' · <span style="color:var(--bad)">BROKEN</span>':'')+'</div>'+(it.g<4?bar(d):'')+
      '<div class="muted wn-inf">'+esc(T[it.t].pt||'')+' · '+esc(T[it.t].mv||'')+'</div><div class="wn-acts">'+bt(idx('Equip '+it.n),'Equip','pri')+(sell>=0?bt(sell,'💰 '+fmt(wnSellVal(it))):'')+bt(idx('🎁 Give '+it.n+' to someone'),'🎁')+'</div></div>';}).join('')+'</div>':'<div class="muted" style="margin-bottom:8px">No other weapons. Win them in fights or buy them from the smith.</div>';
  h+='<div class="wn-sec">🎒 Tool pouch <small>carry 2</small></div><div class="wn-slots">'+[0,1].map(function(i){var k=w.ts[i];if(!k)return '<div class="wn-slot empty"><span>＋</span>Empty slot</div>';var t=TL[k];return '<div class="wn-slot"><span>'+t.e+'</span><b>'+esc(t.n)+'</b> ×'+(w.tl[k]||0)+bt(idx('Stop carrying '+t.n),'✕','x')+'</div>';}).join('')+'</div>';
  var others=Object.keys(TL).filter(function(k){return w.ts.indexOf(k)<0;});
  h+='<div class="wn-tools">'+others.map(function(k){var t=TL[k],c=idxP('Carry '+t.n);return '<div class="wn-tool'+((w.tl[k]||0)?'':' none')+'"><span>'+t.e+'</span><div><b>'+esc(t.n)+'</b> ×'+(w.tl[k]||0)+'<div class="muted">'+esc(t.d)+'</div></div>'+bt(c,'Carry')+'</div>';}).join('')+'</div>';
  var acts=[];ch.forEach(function(c,i){if(!used[i]&&!/^(Close|Back)$/.test(c.text)){used[i]=1;acts.push(i);}});
  if(acts.length)h+='<div class="wn-sec">⚒️ Smith, forge & more</div><div class="wn-ag">'+acts.map(function(i){return bt(i,esc(ch[i].text),/smith/i.test(ch[i].text)?'pri big':'big');}).join('')+'</div>';
  var tmp=document.createElement('div');tmp.innerHTML=m.html||'';var cards=Array.prototype.slice.call(tmp.children);cards.splice(0,3);
  if(cards.length)h+='<div class="wn-sec">📜 Mastery & stories</div>'+cards.map(function(c){return c.outerHTML;}).join('');
  h+='<div class="muted wn-note">'+esc(m.text||'')+'</div>';
  m.html=h;m.text='';m.mnWn=1;
  var ob=m.bind;m.bind=function(){if(ob)try{ob();}catch(x){}var bx=$('mbox');bx.classList.add('mn-wn');var kids=Array.prototype.slice.call(bx.children);
    kids.forEach(function(k){if(k.tagName==='BUTTON'&&k.getAttribute('data-i')!=null&&!/^(Close|Back)$/.test((k.textContent||'').trim()))k.remove();});};}
function mnApply(){if(HEADLESS)return;try{var m=$('main');if(m&&MN.lt!==tab&&tab!=='life'&&tab!=='skills')m.scrollTop=0;MN.lt=tab;mnClanTabBtn();mnHeader();mnNinja();mnClan();mnPeople();}catch(e){if(window.SL_DEBUG)throw e;}}
setTimeout(function(){if(HEADLESS)return;
  var _mnRender=render;render=function(){var r=_mnRender.apply(this,arguments);mnApply();return r;};
  var _mnMenu=menu;menu=function(){var r=_mnMenu.apply(this,arguments);try{mnMenu();}catch(e){if(window.SL_DEBUG)throw e;}return r;};
  try{if($('menu-btn'))$('menu-btn').onclick=menu;}catch(e){}
  try{mnWatch();mnModalWatch();mnModal();mnWnWrap();}catch(e){}
  mnApply();},0);
