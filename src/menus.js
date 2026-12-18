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
  var isW=!!bx.querySelector('[data-wdt]');bx.classList.toggle('mn-world',isW);
  if(isW)try{mnWorldChrome(bx);}catch(e){if(window.SL_DEBUG)throw e;}
  if(bx.querySelector('.wd-map')&&!bx.querySelector('.mn-names'))try{mnNames(bx);}catch(e){}
  try{mnInkMap(bx.querySelector('svg.wd-map'));}catch(e){if(window.SL_DEBUG)throw e;}
  if(bx.querySelector('.m-ft,.mn-done'))return;
  var ks=Array.prototype.slice.call(bx.children),tr=[];for(var i=ks.length-1;i>=0;i--){if(ks[i].tagName==='BUTTON'&&ks[i].classList.contains('btn'))tr.unshift(ks[i]);else break;}
  var h3=bx.querySelector('h3'),sides=bx.querySelectorAll('.cb-side');
  if(h3&&sides.length>1){var en=(sides[1].querySelector('b')||{}).textContent||'',tt=(h3.textContent||'').replace(/^⚔️\s*/,'').trim();
    if(en&&tt.toLowerCase().indexOf(en.toLowerCase())<0&&en.toLowerCase().indexOf(tt.toLowerCase().replace(/^\S+\s/,''))<0)h3.insertAdjacentHTML('beforeend',' <small class="mn-vs">vs '+esc(en)+'</small>');
    var lg=bx.querySelector('.cb-log');if(lg&&lg.firstChild&&(lg.firstChild.textContent||'').trim()===(h3.firstChild&&h3.firstChild.textContent||'').trim())lg.firstChild.style.display='none';}
  var mk=document.createElement('i');mk.className='mn-done';mk.style.display='none';bx.appendChild(mk);
  if(!tr.length||tr.length>5)return;var ft=document.createElement('div');ft.className='m-ft';tr.forEach(function(b){ft.appendChild(b);});bx.insertBefore(ft,mk);}
/* World map modal chrome: scroll banner with hanko seal, custom SVG tab icons, grouped legend, tap hint, ink-brush Close */
function mnTabSvg(k){
  if(k==='map')return '<svg class="mn-ti" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 5.2L7.5 3.5L12.5 5.2L17.5 3.5V14.8L12.5 16.5L7.5 14.8L2.5 16.5Z"/><path d="M7.5 3.5V14.8M12.5 5.2V16.5"/></svg>';
  if(k==='rel')return '<svg class="mn-ti" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 5.5Q10 3.5 17.5 5.5M4 8.5H16M6 6.2V17M14 6.2V17M8.5 8.5V11M11.5 8.5V11"/></svg>';
  if(k==='war')return '<svg class="mn-ti" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 16L15.5 4.5M12.5 4.5H15.5V7.5M16 16L4.5 4.5M7.5 4.5H4.5V7.5M5.5 12.5L7.5 14.5M14.5 12.5L12.5 14.5"/></svg>';
  return '<svg class="mn-ti" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2.5L16 5V10.2C16 13.8 13.4 16.3 10 17.5C6.6 16.3 4 13.8 4 10.2V5Z"/><path d="M10 6.5V13.5M7.2 9.5H12.8"/></svg>';}
function mnWorldChrome(bx){
  var h3=bx.querySelector('h3');
  if(h3&&!h3.getAttribute('data-mn-scr')){h3.setAttribute('data-mn-scr','1');
    var raw=(h3.textContent||'').replace(/^[^A-Za-z0-9]+/,'').trim();
    h3.innerHTML='<span class="mn-scr-end l" aria-hidden="true"><i></i></span><span class="mn-scr-seal" aria-hidden="true">忍</span><span class="mn-scr-in"><span class="mn-scr-txt">'+esc(raw)+'</span></span><span class="mn-scr-end r" aria-hidden="true"><i></i></span>';}
  Array.prototype.forEach.call(bx.querySelectorAll('[data-wdt]'),function(b){if(b.getAttribute('data-mn-tab'))return;b.setAttribute('data-mn-tab','1');
    var k=b.getAttribute('data-wdt'),lbl=(b.textContent||'').replace(/^[^A-Za-z0-9]+/,'').trim();
    b.innerHTML=mnTabSvg(k)+'<span>'+esc(lbl)+'</span>';});
  var leg=bx.querySelector('.wd-leg');
  if(leg&&!leg.getAttribute('data-mn-leg')){leg.setAttribute('data-mn-leg','1');
    var rev={};if(typeof WR_COL!=='undefined')Object.keys(WR_COL).forEach(function(k){rev[WR_COL[k].toLowerCase()]=MN_INK[k];});
    var ter=[],war=[];
    Array.prototype.slice.call(leg.querySelectorAll('span')).forEach(function(sp){
      var dot=sp.querySelector('i');
      if(dot){var c=(dot.style.background||''),m=/rgb\((\d+), (\d+), (\d+)\)/.exec(c);
        if(m){var hx='#'+[m[1],m[2],m[3]].map(function(n){return ('0'+(+n).toString(16)).slice(-2);}).join('');if(rev[hx])dot.style.background=rev[hx];}
        else if(rev[c.toLowerCase()])dot.style.background=rev[c.toLowerCase()];}
      if(/hidden village|your wars|other wars|World War/i.test(sp.textContent||''))war.push(sp);else ter.push(sp);});
    leg.innerHTML='';
    var d1=document.createElement('div');d1.className='wd-leg-ter';ter.forEach(function(s){d1.appendChild(s);});
    var d2=document.createElement('div');d2.className='wd-leg-war';war.forEach(function(s){d2.appendChild(s);});
    leg.appendChild(d1);if(war.length)leg.appendChild(d2);
    var nx=leg.nextElementSibling;
    if(nx&&nx.classList.contains('muted')&&/Tap a region/i.test(nx.textContent||'')&&!nx.getAttribute('data-mn-tap')){
      nx.setAttribute('data-mn-tap','1');nx.classList.add('mn-tap-hint');
      nx.innerHTML='<svg class="mn-tap-ic" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11V4.8a1.2 1.2 0 1 1 2.4 0V9.5m0-.8a1.2 1.2 0 1 1 2.4 0V10m0-.6a1.1 1.1 0 1 1 2.2 0V13a4.8 4.8 0 0 1-4.8 4.8h-.7a4.5 4.5 0 0 1-3.9-2.3L5.2 12.6a1.15 1.15 0 0 1 1.8-1.4L9 13"/><path d="M6.4 3.4a4.5 4.5 0 0 1 7.2 0" opacity=".65"/></svg><span>'+esc(nx.textContent.trim())+'</span>';}}
  var cl=bx.querySelector('#wd-x')||bx.querySelector('.mn-close');
  if(cl&&!cl.getAttribute('data-mn-cl')){cl.setAttribute('data-mn-cl','1');cl.classList.add('mn-close');
    var fl='<svg class="mn-cl-fl" viewBox="0 0 44 20" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"><path d="M2 16Q12 15 19 9Q25 4 36 5" opacity=".75"/><path d="M6 18Q16 17 24 12Q31 8 42 9" opacity=".45"/><path d="M12 12Q18 8 24 10" opacity=".6"/></svg>';
    cl.innerHTML=fl+'<span class="mn-cl-lbl">CLOSE</span>'+fl.replace('mn-cl-fl','mn-cl-fl r');}}
/* World map: "Your name in every village" (from your fame and the bounties each village has on you) */
function mnCardSvg(v){var k=MN_SYMV[v]||'leaf';
  return '<svg class="mn-vic" viewBox="0 0 24 24" aria-hidden="true">'+mnSym(k,12,12,1.15)+'</svg>';}
function mnNames(bx){if(!S)return;var fame=typeof fmFame==='function'?fmFame():0,bb=null;try{bb=typeof bbS==='function'?bbS():null;}catch(e){}
  var w=typeof wdEnsure==='function'?wdEnsure():{ally:{}},vs=[S.village].concat(typeof wdVillages==='function'?wdVillages():[]);
  var scrIc='<svg class="mn-nt-ic" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4.5h10a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6.5a2 2 0 0 1-2-2V6.5a2 2 0 0 1 2-2Z"/><path d="M4.5 6.5H3a1.5 1.5 0 0 1 0-3h2M17 15.5h1.5a1.5 1.5 0 0 1 0 3H16"/><path d="M8 9h6M8 12.2h6M8 15.2h3.8" opacity=".8"/></svg>';
  var h='<div class="mn-names"><div class="mn-nt">'+scrIc+'<span>Your name in every village</span></div><div class="mn-ng">'+vs.map(function(v){var V=VILLAGES[v]||{},home=v===S.village,bo=bb&&bb.b&&bb.b[v]||0,lab,cls='';
    if(home){lab=fame>=65?'Legend':fame>=45?'Known':fame>=25?'Known a little':'Unknown';cls='home';}
    else if(bo>0){lab='Wanted · '+fmt(bo)+' ryō';cls='want';}
    else if(w.ally&&w.ally[v]){lab='Ally';cls='ally';}
    else lab=fame>=65?'Known':fame>=45?'Rumoured':'Unknown';
    var nm=esc(V.s||V.n||v)+(home?' <small>(home)</small>':'');
    var st=home?'<span class="mn-badge home">'+esc(lab.toUpperCase())+'</span>':(cls||lab!=='Unknown'?'<span class="mn-badge '+cls+'">'+esc(lab)+'</span>':'<span class="mn-unk">'+esc(lab)+'</span>');
    return '<div class="mn-nc '+cls+'">'+mnCardSvg(v)+'<div class="mn-nc-t"><b>'+nm+'</b><i class="mn-dash">—</i>'+st+'</div></div>';}).join('')+'</div></div>';
  var ft=bx.querySelector('.m-ft');var tr=Array.prototype.slice.call(bx.children).filter(function(e){return e.tagName==='BUTTON';});var at=ft||tr[0];
  if(at)at.insertAdjacentHTML('beforebegin',h);else bx.insertAdjacentHTML('beforeend',h);}
/* Painted dark-ink & gold-outlined world map matching Tiku's mockup */
var MN_INK={village_konoha:'#8f2224',village_suna:'#a88a55',village_kiri:'#2c3846',village_iwa:'#6b4c35',village_kumo:'#3a3e44',village_ame:'#384c63',village_oto:'#5f4852',
  village_taki:'#9c7944',village_kusa:'#4d6138',village_uzushio:'#80482e',village_yuki_country:'#d8dfe4',none:'#5c5347',
  Rivers:'#2e4556',Frost:'#9ba6b0','Hot Springs':'#755e4c',Whirlpool:'#4a433d'};
var MN_GRADS={
  village_konoha:['#a62b2e','#72191b'],village_suna:['#bc9d64','#8b7040'],village_kiri:['#364556','#212b36'],
  village_iwa:['#7e5b40','#563c29'],village_kumo:['#464b52','#2d3136'],village_ame:['#47607b','#2b3c4f'],
  village_oto:['#705662','#4c3942'],village_taki:['#b18b50','#7e6034'],village_kusa:['#5e7545','#3c4d2b'],
  village_uzushio:['#965739','#633722'],village_yuki_country:['#e7edf1','#c2ccd4'],none:['#6c6254','#4a4339'],
  Rivers:['#385368','#233544'],Frost:['#b4bec8','#7f8b96'],'Hot Springs':['#866c57','#5c4a3b'],Whirlpool:['#59514a','#3a342f']};
var MN_SYMV={village_konoha:'leaf',village_suna:'sand',village_kiri:'mist',village_iwa:'stone',village_kumo:'cloud',village_ame:'rain',village_oto:'sound',village_taki:'fall',village_kusa:'grass',village_uzushio:'spiral',village_yuki_country:'snow'};
function mnSym(k,x,y,s){s=s||1;var g='',P=function(d){g+='<path d="'+d+'"/>';},f=function(n){return Math.round(n*100)/100;};
  if(k==='leaf'||k==='spiral'){var d='',n=k==='leaf'?2.15:2.75;for(var t=0;t<=n*6.283;t+=0.34){var r=0.52*t*s;d+=(d?' L':'M')+f(x+r*Math.cos(t))+' '+f(y+r*Math.sin(t));}P(d);if(k==='leaf'){P('M'+f(x+3.4*s)+' '+f(y+2.6*s)+' l'+f(3.2*s)+' '+f(2.8*s));P('M'+f(x-5.2*s)+' '+f(y-0.5*s)+' q'+f(1.8*s)+' '+f(-4.5*s)+' '+f(5.2*s)+' '+f(-4.5*s));}}
  else if(k==='sand')P('M'+f(x-4.2*s)+' '+f(y-5*s)+' h'+f(8.4*s)+' L'+x+' '+y+' Z M'+f(x-4.2*s)+' '+f(y+5*s)+' h'+f(8.4*s)+' L'+x+' '+y+' Z');
  else if(k==='stone'){P('M'+f(x-5.4*s)+' '+f(y+3.2*s)+' q'+f(-0.4*s)+' '+f(-3.2*s)+' '+f(2.6*s)+' '+f(-3.2*s)+' q'+f(2.6*s)+' 0 '+f(2.4*s)+' '+f(3.2*s)+' Z');P('M'+f(x+0.2*s)+' '+f(y+3.2*s)+' q'+f(-0.2*s)+' '+f(-3.2*s)+' '+f(2.6*s)+' '+f(-3.2*s)+' q'+f(2.8*s)+' 0 '+f(2.6*s)+' '+f(3.2*s)+' Z');P('M'+f(x-2.6*s)+' '+f(y-0.2*s)+' q'+f(-0.2*s)+' '+f(-3.2*s)+' '+f(2.6*s)+' '+f(-3.2*s)+' q'+f(2.8*s)+' 0 '+f(2.6*s)+' '+f(3.2*s)+' Z');}
  else if(k==='cloud'){P('M'+f(x-5.8*s)+' '+f(y+1.6*s)+' a'+f(2.5*s)+' '+f(2.5*s)+' 0 0 1 '+f(2.2*s)+' '+f(-3.8*s)+' a'+f(3.2*s)+' '+f(3.2*s)+' 0 0 1 '+f(5.8*s)+' '+f(-0.5*s)+' a'+f(2.4*s)+' '+f(2.4*s)+' 0 0 1 '+f(1.6*s)+' '+f(4.3*s)+' Z');P('M'+f(x+0.6*s)+' '+f(y-1.6*s)+' L'+f(x-1.2*s)+' '+f(y+1.2*s)+' h'+f(2.1*s)+' L'+f(x-0.6*s)+' '+f(y+4.4*s));}
  else if(k==='mist'){for(var i=-1;i<=1;i++)P('M'+f(x-5.8*s)+' '+f(y+i*2.8*s)+' q'+f(1.5*s)+' '+f(-1.9*s)+' '+f(2.9*s)+' 0 t'+f(2.9*s)+' 0 t'+f(2.9*s)+' 0 t'+f(2.9*s)+' 0');}
  else if(k==='rain'){[[-3.8,-1.8],[0,1.4],[3.8,-1.8]].forEach(function(q){var a=x+q[0]*s,b=y+q[1]*s;P('M'+f(a)+' '+f(b-3*s)+' q'+f(1.7*s)+' '+f(2.5*s)+' 0 '+f(4*s)+' q'+f(-1.7*s)+' '+f(-1.5*s)+' 0 '+f(-4*s));});}
  else if(k==='sound'){g+='<ellipse cx="'+f(x-2*s)+'" cy="'+f(y+3.3*s)+'" rx="'+f(2*s)+'" ry="'+f(1.5*s)+'" fill="currentColor"/>';P('M'+f(x)+' '+f(y+3.3*s)+' V'+f(y-5*s)+' q'+f(3.2*s)+' '+f(1.4*s)+' '+f(3.6*s)+' '+f(4*s));}
  else if(k==='fall'){for(var j=-1;j<=1;j++)P('M'+f(x+j*2.8*s)+' '+f(y-4.8*s)+' q'+f(1.2*s)+' '+f(2.4*s)+' 0 '+f(4.8*s)+' t0 '+f(4.8*s));}
  else if(k==='grass'){P('M'+x+' '+f(y+4.8*s)+' q'+f(-1*s)+' '+f(-5.8*s)+' '+f(-3.8*s)+' '+f(-8.8*s));P('M'+x+' '+f(y+4.8*s)+' q'+f(0.4*s)+' '+f(-5.8*s)+' 0 '+f(-9.6*s));P('M'+x+' '+f(y+4.8*s)+' q'+f(1*s)+' '+f(-5.8*s)+' '+f(3.8*s)+' '+f(-8.8*s));}
  else if(k==='snow'){for(var a2=0;a2<3;a2++){var an=a2*Math.PI/3;P('M'+f(x-4.8*s*Math.cos(an))+' '+f(y-4.8*s*Math.sin(an))+' L'+f(x+4.8*s*Math.cos(an))+' '+f(y+4.8*s*Math.sin(an)));}g+='<circle cx="'+x+'" cy="'+y+'" r="'+f(1.4*s)+'" fill="currentColor"/>';}
  return '<g fill="none" stroke-linecap="round" stroke-linejoin="round">'+g.replace(/<(path|rect|ellipse|circle)/g,'<$1 stroke="#0c0908" stroke-opacity=".8" stroke-width="2.8"')+'</g><g fill="none" color="#e4bf6a" stroke="#e4bf6a" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round">'+g+'</g>';}
function mnInkMap(svg){if(!svg||svg.getAttribute('data-mn'))return;svg.setAttribute('data-mn','1');
  var revKey={};Object.keys(WR_COL).forEach(function(k){revKey[WR_COL[k].toLowerCase()]=k;});Object.keys(WR_FREE).forEach(function(k){revKey[WR_FREE[k].toLowerCase()]=k;});
  var defs='<radialGradient id="mnSea" cx="62%" cy="48%" r="65%"><stop offset="0%" stop-color="#1b2630"/><stop offset="65%" stop-color="#141c24"/><stop offset="100%" stop-color="#0f151b"/></radialGradient>'+
    '<linearGradient id="mnG_cloud_sw" x1="15%" y1="90%" x2="80%" y2="15%"><stop offset="0%" stop-color="#c6cfd6"/><stop offset="28%" stop-color="#5b626a"/><stop offset="58%" stop-color="#3c4046"/><stop offset="100%" stop-color="#2d3136"/></linearGradient>'+
    '<filter id="mnInk" x="-2%" y="-2%" width="104%" height="104%"><feTurbulence type="fractalNoise" baseFrequency=".11" numOctaves="3" seed="9" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 .12  0 0 0 0 .09  0 0 0 0 .06  0 0 0 .22 -.06" result="g"/><feComposite in="g" in2="SourceGraphic" operator="in" result="gc"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="gc"/></feMerge></filter>';
  Object.keys(MN_GRADS).forEach(function(k){var id='mnG_'+k.replace(/[^a-zA-Z0-9_]/g,'');var g=MN_GRADS[k];
    defs+='<radialGradient id="'+id+'" cx="42%" cy="36%" r="72%"><stop offset="0%" stop-color="'+g[0]+'"/><stop offset="100%" stop-color="'+g[1]+'"/></radialGradient>';});
  var df=svg.querySelector('defs');if(df)df.insertAdjacentHTML('beforeend',defs);
  var rc=svg.querySelector('rect');
  if(rc){rc.setAttribute('fill','url(#mnSea)');
    var waves='<g class="mn-waves" fill="none" stroke="#c9a659" stroke-width=".6" stroke-linecap="round" opacity=".24" pointer-events="none">'+
      '<path d="M242 82q14-7 28 0t28 0M284 96q16-6 32 0t28-2M256 122q12-5 24 0t22-1M356 88q14-6 28 0M234 176q15-6 30 0t30 0M226 202q16-7 32 0t32 0t28-2M250 228q18-6 36 0t34 0M358 176q12-5 24 0M366 226q14-5 28 0M212 238q15-5 30 0"/>'+
      '<path d="M262 108q10-4 20 0M298 112q11-4 22 0M272 162q10-4 20 0M304 188q10-4 20 0M238 216q12-4 24 0M326 238q14-5 28 0" opacity=".65"/></g>'+
      '<text x="376" y="180" font-size="22" font-weight="700" fill="#2b4054" fill-opacity=".46" text-anchor="middle" font-family="Hiragino Mincho ProN,Yu Mincho,Noto Serif CJK JP,Georgia,serif" pointer-events="none">水</text>';
    rc.insertAdjacentHTML('afterend',waves);}
  Array.prototype.forEach.call(svg.querySelectorAll('polygon'),function(p){var fl=(p.getAttribute('fill')||'').toLowerCase(),pv=p.hasAttribute('data-pv'),wr=p.getAttribute('data-wr')||'';
    if(pv){p.setAttribute('stroke','#14100d');p.setAttribute('stroke-opacity','.26');p.setAttribute('stroke-width','.38');p.setAttribute('fill-opacity',p.getAttribute('fill')==='#000'?'.05':'.04');return;}
    if(fl==='none'){if(p.getAttribute('stroke')==='#111'){p.setAttribute('stroke','#c9a659');p.setAttribute('stroke-width','1.2');}return;}
    if(fl==='#9fd0f0'){p.setAttribute('fill','url(#mnG_village_kiri)');p.setAttribute('stroke','#b89448');p.setAttribute('stroke-width','.75');p.setAttribute('filter','url(#mnInk)');return;}
    var key=revKey[fl];
    if(key){var gid=(key==='village_kumo'&&wr==='light_s')?'mnG_cloud_sw':'mnG_'+key.replace(/[^a-zA-Z0-9_]/g,'');
      p.setAttribute('fill','url(#'+gid+')');p.setAttribute('stroke','#c9a659');p.setAttribute('stroke-width','.95');p.setAttribute('filter','url(#mnInk)');}});
  Array.prototype.forEach.call(svg.querySelectorAll('text'),function(t){var fl=t.getAttribute('fill');
    if(fl==='#111'){t.setAttribute('display','none');}
    else if(fl==='#fff'&&t.getAttribute('stroke')==='#1d1510'){t.setAttribute('font-family','Georgia,"Times New Roman",serif');t.setAttribute('font-size','8.4');t.setAttribute('font-weight','700');t.setAttribute('fill','#f5ebd2');t.setAttribute('stroke','#100d0b');t.setAttribute('stroke-width','2.4');}});
  var add='';Object.keys(WR_CAP).forEach(function(v){var c=WR_CAP[v],k=MN_SYMV[v];if(!k)return;if(v==='village_uzushio'&&typeof uzFallen==='function'&&uzFallen())return;
    add+=(v===S.village?'<circle cx="'+c[0]+'" cy="'+(c[1]+5.5)+'" r="9" fill="#120b0a" fill-opacity=".42" stroke="#e4bf6a" stroke-width=".9"/>':'')+mnSym(k,c[0],c[1]+5.5,1.02);});
  Array.prototype.forEach.call(svg.querySelectorAll('circle'),function(ci){var fl=ci.getAttribute('fill');if(fl==='#ffd25a'||fl==='#ff8a1a')ci.setAttribute('display','none');});
  svg.insertAdjacentHTML('beforeend','<g pointer-events="none">'+add+'</g>');}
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
