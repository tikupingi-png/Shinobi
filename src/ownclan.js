/* ---------- Found your own clan (ownclan.js, v0.5.120): Tiku's master spec §4 + approved ideas 12-14 ----------
   - 🏯 Found a clan (age 18+, LV 15+, 20,000 ryō): pick the name, crest, colour and signature weapon (a Masterwork heirloom).
     You may take the clan name as your surname. You become its true-blood founder and head.
   - Hereditary art: an awakened Kekkei Genkai you pick becomes the clan's bloodline: each child you have afterwards inherits it as a
     birth destiny (55%, 70% with the "pure blood" law). Without a KG your best mastery track becomes the clan's Hiden: children get
     the art on their card and, played on as heirs, start with +2 levels of that mastery.
   - 📜 Clan scroll: inscribe one of your learned jutsu a year (up to 6). Heirs who play on learn every scroll jutsu.
   - ⚖️ Clan laws: 6 laws with real effects (toggle) + up to 3 laws you write in your own words.
   - 🏳️ Banner recruits: wandering shinobi wear your banner (power, yearly ryō); true-bloods = your living blood descendants.
   - ⚔️ Generational rival: at founding a rival clan is named. Its grudge and strength grow each year and each generation; it raids,
     insults or challenges you (uses the existing feud fight).
   - Map hooks for later (500-tile map): S.oc.tile (capital tile id, null until the map supports it), OC.crest() {n,g,c}.
   Children born after founding carry the clan surname (k.oc=1), the crest chip and the art. Playing on as an oc child keeps S.oc,
   makes you head, learns the scroll and adds the Hiden mastery. State S.oc={n,g,c,wp,y,gen,art:{k:'kg'|'hiden',id,n},sc:[],law:{},cl:[],
   ban,rv:{clan,gr,pw},tile,scY}. Prefix oc*, api window.OC. */
var OC_COST=20000,OC_LV=15,OC_AGE=18,OC_SC_MAX=6;
var OC_CRESTS=['炎','水','風','雷','土','月','星','龍','狼','鷹','蓮','桜','影','刃','光','嵐'];
var OC_COLS=['#b3262a','#3e6fb0','#4f8a4a','#c49a52','#7a4fa0','#2f8f8a','#c0c0c0','#d07a2a'];
var OC_WP=['katana','tanto','nodachi','kunai','chakra','staff','scythe','kusa'];
var OC_LAWS=[['pure','🩸 No marrying outsiders','Children inherit the clan art more often (+15%). Other clans like you less.'],
 ['vault','👁️ Eyes go to the clan vault','The eyes of the fallen are kept: clan power +1 a year, true-bloods resent it.'],
 ['strong','💪 The strongest child inherits','Heirs fight for it: children train harder (+1 level a year from 10), bonds −1 a year.'],
 ['banner','🏳️ Open banner','Any wanderer may wear the banner: recruits ×2, clan power grows slower per recruit.'],
 ['kin','🕊️ No blood between kin','Clanmates never kill each other: true-bloods +1 bond a year.'],
 ['secret','📜 The scroll is for heads only','Scroll jutsu are safe from thieves (+2 power a year), but only your heir learns them.']];
function ocS(){return S&&S.oc&&S.oc.n?S.oc:null;}
/* v0.5.137 (Tiku: "fix founding a clan"): the founded clan is a REAL clan now. CLAN.clan_oc is registered from S.oc (cloned from the clan
   you were born into: same trees, library, natures), S.clan becomes 'clan_oc', your blood is half old clan / half new, so you keep the old
   clan's tree too, and you hold the clan_head post (clan-head screen, diplomacy). Kids are born into clan_oc and play on as clan_oc. */
function ocReg(o){if(!o||!o.n)return;var b=CLAN[o.base]&&o.base!=='clan_oc'?CLAN[o.base]:CLAN.clanless,c={};Object.keys(b).forEach(function(k){c[k]=b[k];});
  c.id='clan_oc';c.name=o.n;c.jp=o.g;c.cls='founded';c.summary='A clan founded by '+(o.founder||'you')+' in year '+o.y+'.';c.history='';c.events=[];
  c.rival=o.rv&&CLAN[o.rv.clan]?{clan:o.rv.clan,origin:'',intensity:o.rv.gr||20,events:[]}:null;c.kg=o.art&&o.art.k==='kg'?[o.art.id]:(b.kg||[]).slice();CLAN.clan_oc=c;}
var _ocRemap=remapLife;remapLife=function(s){try{if(s&&s.oc&&s.oc.n){if(!s.oc.base)s.oc.base=s.clan==='clan_oc'?'clanless':s.clan;ocReg(s.oc);}}catch(e){}return _ocRemap.apply(this,arguments);};
function ocJoin(){var o=ocS();if(!o)return;ocReg(o);if(S.clan!=='clan_oc'){o.base=o.base||S.clan;var pb=S.blood&&S.blood[o.base]||0;S.clan='clan_oc';S.blood=S.blood||{};S.blood.clan_oc=Math.max(pb,50);if(o.base==='clanless')S.blood.clan_oc=100;
    try{S.blood=normalizeBlood(S.blood);}catch(e){}S.eligible=S.eligible||{};S.eligible.clan_oc=true;S.purity=S.blood.clan_oc;S.rel.clan_oc=Math.max(60,S.rel.clan_oc||0);if(S.myNode&&S.tree&&S.tree[S.myNode])S.tree[S.myNode].clan='clan_oc';}
  try{p4ensure(S);}catch(e){}S.posts=S.posts||[];if(S.posts.indexOf('clan_head')<0)S.posts.push('clan_head');
  try{var k=khEnsure();k.power=Math.max(k.power||0,30);k.mem=Math.max(5,(o.ban||0)+3);k.absorbed=[];}catch(e){}}
function ocIsHead(){return !!ocS();}
function ocLaw(k){var o=ocS();return !!(o&&o.law&&o.law[k]);}
function ocCrest(){var o=ocS();return o?{n:o.n,g:o.g,c:o.c}:null;}
function ocChip(o){o=o||ocS();return o?'<span class="chip" style="border-color:'+o.c+';color:'+o.c+'">'+esc(o.g)+' '+esc(o.n)+'</span>':'';}
function ocTB(){return (S.kids||[]).filter(function(k){return k.alive&&k.oc&&!k.defected;}).length+1;}
function ocPower(){var o=ocS();if(!o)return 0;return Math.round(clamp(10+(o.ban||0)*(ocLaw('banner')?0.6:1)+Math.min(30,ocTB()*5)+(S.level||1)/2+(o.pwB||0)+(o.sc||[]).length*2,0,100));}
function ocBlock(){if(ocS())return 'You already lead a clan.';if(!S.alive)return 'You are dead.';if(S.age<OC_AGE)return 'You must be '+OC_AGE+'+.';if((S.level||1)<OC_LV)return 'You need LV '+OC_LV+'+.';if(S.ryo<OC_COST)return 'You need '+fmt(OC_COST)+' ryō.';return '';}
function ocMyKG(){return Object.keys(S.kg||{}).filter(function(k){return D.kgs[k]&&!/mangekyo|eternal|rinne/.test(k);});}
function ocArtOpts(){var o=ocMyKG().map(function(k){return {k:'kg',id:k,n:D.kgs[k].name};});
  try{mtEnsure();var best=MT_KEYS.slice().sort(function(a,b){return (S.mast[b].lv*1000+S.mast[b].xp)-(S.mast[a].lv*1000+S.mast[a].xp);})[0];o.push({k:'hiden',id:best,n:'Hiden: '+mtName(best).replace(/^\S+ /,'')+' arts'});}catch(e){o.push({k:'hiden',id:'tai',n:'Hiden: Taijutsu arts'});}
  return o;}
function ocRivalPick(){var mine=CLAN[S.clan],vs=mine&&mine.villages?mine.villages.map(function(v){return v.id;}):[S.village];
  var ok=function(c){return c.id!==S.clan&&c.id!=='clanless'&&c.id!=='clan_otsutsuki';};
  var L=D.clans.filter(function(c){return ok(c)&&c.villages&&c.villages.some(function(v){return v.id===S.village;});}).map(function(c){return c.id;});if(L.length)return pickA(L);
  L=D.clans.filter(function(c){return ok(c)&&c.villages&&c.villages.some(function(v){return vs.indexOf(v.id)>=0;});}).map(function(c){return c.id;});
  if(!L.length)L=D.clans.filter(ok).map(function(c){return c.id;});return pickA(L);}
function ocFound(o){o=o||{};var b=ocBlock();if(b&&!o.force){toast(b);return false;}
  var nm=String(o.n||'').replace(/[<>"&]/g,'').trim().slice(0,16);if(!nm)nm=pickA(['Kazehana','Tsukiyomi','Akatsuchi','Shiranui','Hoshikage','Raijin','Mizuchi']);nm=nm.charAt(0).toUpperCase()+nm.slice(1);
  var arts=ocArtOpts(),art=arts.filter(function(a){return a.id===o.art;})[0]||arts[0];
  S.ryo-=OC_COST;S.oc={n:nm,g:OC_CRESTS.indexOf(o.g)>=0?o.g:OC_CRESTS[0],c:OC_COLS.indexOf(o.c)>=0?o.c:OC_COLS[0],wp:OC_WP.indexOf(o.wp)>=0?o.wp:'katana',y:curYear(),gen:1,founder:S.name,art:art,sc:[],law:{},cl:[],ban:0,rv:{clan:ocRivalPick(),gr:20,pw:20},tile:null,pwB:0,base:S.clan};
  if(o.sur!==false){var first=S.name.split(' ')[0];S.name=first+' '+nm;if(S.myNode&&S.tree&&S.tree[S.myNode])S.tree[S.myNode].name=S.name;}
  S.ch=null;ocJoin();(S.kids||[]).forEach(function(k){if(k.alive){k.oc=1;ocTagKid(k);}});
  try{if(window.WN){WN.ensure();var it=WN.make(S.oc.wp,2,{n:'Heirloom '+WN.T[S.oc.wp].n.toLowerCase()+' of the '+nm,from:'founding of the '+nm+' clan'});it.oc=1;WN.gain(it,true);}}catch(e){if(window.SL_DEBUG)throw e;}
  S.rel[S.oc.rv.clan]=clamp((S.rel[S.oc.rv.clan]||0)-25,-100,100);
  log('🏯 You founded the '+nm+' clan ('+S.oc.g+'). Its art: '+art.n+'. The '+cname(S.oc.rv.clan)+' already see you as a rival.','good');
  try{if(typeof fmS==='function'){S.titles=S.titles||[];if(S.titles.indexOf('Clan Founder')<0)S.titles.push('Clan Founder');}}catch(e){}
  save();render();return true;}
/* children born after founding */
function ocTagKid(k){var o=ocS();if(!o)return;k.oc=1;k.clan='clan_oc';k.blood=k.blood||{};if(!k.blood.clan_oc||k.blood.clan_oc<25){k.blood.clan_oc=50;try{k.blood=normalizeBlood(k.blood);}catch(e){}}k.eligible=k.eligible||{};k.eligible.clan_oc=true;if(k.node&&S.tree&&S.tree[k.node])S.tree[k.node].clan='clan_oc';var first=String(k.name).split(' ')[0];k.name=first+' '+o.n;if(k.node&&S.tree&&S.tree[k.node])S.tree[k.node].name=k.name;
  if(o.art.k==='kg'){if(!k.destiny)k.destiny={};if(!k.destiny[o.art.id]&&R()<(ocLaw('pure')?0.7:0.55))k.destiny[o.art.id]={per:0.25,cond:['inherited']};k.hiden=D.kgs[o.art.id]?D.kgs[o.art.id].name+' (bloodline)':o.art.n;}
  else k.hiden=o.art.n;}
try{KN_HOOKS.push(function(k){if(ocS())ocTagKid(k);});}catch(e){}
/* scroll, laws, recruits */
function ocScOpts(){var o=ocS();if(!o)return [];return Object.keys(S.learned||{}).map(findNode).filter(function(n){return n&&n.type==='technique'&&o.sc.indexOf(n.id)<0;});}
function ocInscribe(id){var o=ocS();if(!o)return false;if(o.scY===curYear()){toast('One inscription a year.');return false;}if(o.sc.length>=OC_SC_MAX){toast('The scroll is full.');return false;}
  var n=findNode(id);if(!n||!S.learned[id])return false;o.sc.push(id);o.scY=curYear();log('📜 You inscribed '+n.name+' into the '+o.n+' clan scroll.','good');save();return true;}
function ocToggleLaw(k){var o=ocS();if(!o||!OC_LAWS.some(function(l){return l[0]===k;}))return;if(o.law[k])delete o.law[k];else o.law[k]=1;
  if(k==='pure'&&o.law[k])Object.keys(S.rel||{}).forEach(function(c){if(CLAN[c]&&c!==S.clan)S.rel[c]=clamp(S.rel[c]-5,-100,100);});
  log('⚖️ Clan law '+(o.law[k]?'passed':'repealed')+': '+OC_LAWS.filter(function(l){return l[0]===k;})[0][1].replace(/^\S+ /,'')+'.','info');save();}
function ocWriteLaw(t){var o=ocS();t=String(t||'').replace(/[<>"&]/g,'').trim().slice(0,80);if(!o||!t||o.cl.length>=3)return false;o.cl.push({t:t,y:curYear()});log('⚖️ You wrote a new clan law: “'+t+'”','info');save();return true;}
function ocRecruit(){var o=ocS();if(!o)return false;var cost=3000;if(S.ryo<cost){toast('Needs '+fmt(cost)+' ryō');return false;}if(o.recY===curYear()){toast('You recruited this year already.');return false;}
  S.ryo-=cost;o.recY=curYear();var n=ri(2,5)*(ocLaw('banner')?2:1);o.ban+=n;log('🏳️ '+n+' wandering shinobi swore to wear the '+o.n+' banner.','good');save();return n;}
/* yearly: income, laws, rival */
function ocYear(){var o=ocS();if(!o||!S.alive)return;var inc=(o.ban||0)*150+ocTB()*200;S.ryo+=inc;
  if(ocLaw('vault'))o.pwB=(o.pwB||0)+1;if(ocLaw('secret'))o.pwB=(o.pwB||0)+2;
  (S.kids||[]).forEach(function(k){if(!k.alive||!k.oc)return;if(ocLaw('kin'))k.rel=clamp(k.rel+1,0,100);if(ocLaw('vault'))k.rel=clamp(k.rel-1,0,100);if(ocLaw('strong')&&k.age>=10){k.lv=(k.lv||1)+1;k.rel=clamp(k.rel-1,0,100);}});
  if(o.ban&&R()<0.1){var d=ri(1,3);o.ban=Math.max(0,o.ban-d);log('🏳️ '+d+' banner recruits deserted the '+o.n+'.','bad');}
  var rv=o.rv;if(rv&&CLAN[rv.clan]){rv.gr=clamp(rv.gr+ri(0,3),0,100);rv.pw=clamp(rv.pw+1,0,100);
    if(S.age>=16&&R()<0.08+rv.gr/600){var t=pickA(['raid','insult','duel']),rn=cname(rv.clan);
      if(t==='raid'){var lost=Math.min(o.ban,ri(1,3));o.ban-=lost;rv.gr=clamp(rv.gr+5,0,100);log('⚔️ The '+rn+' raided a '+o.n+' camp'+(lost?' and killed '+lost+' banner recruits':'')+'. The old grudge grows.','bad');}
      else if(t==='insult'){S.rel[rv.clan]=clamp((S.rel[rv.clan]||0)-8,-100,100);log('😤 The '+rn+' mocked the '+o.n+' as a clan of nobodies.','bad');}
      else{log('⚔️ A '+rn+' champion challenges the '+o.n+' founder line.','info');try{if(typeof feudFight==='function')feudFight(rv.clan,S.rel[rv.clan]||-40);}catch(e){if(window.SL_DEBUG)throw e;}}}}
  save();}
var _ocAge=ageUp;ageUp=function(){var a=S&&S.age;var r=_ocAge.apply(this,arguments);if(S&&S.alive&&S.age!==a){try{ocYear();}catch(e){if(window.SL_DEBUG)throw e;}}return r;};
/* playing on as a child of the clan */
var _ocCont=continueAs;continueAs=function(kidId,clanId){var o=ocS(),k=S&&(S.kids||[]).filter(function(x){return x.id===kidId;})[0],keep=o&&k&&k.oc?JSON.parse(JSON.stringify(o)):null;
  if(keep){ocReg(keep);if(!clanId)clanId='clan_oc';}var r=_ocCont.call(this,kidId,clanId);
  try{if(r&&keep&&S){keep.gen=(keep.gen||1)+1;if(keep.rv){keep.rv.pw=clamp(keep.rv.pw+10,0,100);keep.rv.gr=clamp(keep.rv.gr+5,0,100);}keep.scY=null;keep.recY=null;S.oc=keep;ocJoin();var n=0;
      keep.sc.forEach(function(id){if(findNode(id)&&!S.learned[id]){S.learned[id]=1;n++;}});
      if(keep.art&&keep.art.k==='hiden'){try{mtEnsure();var m=S.mast[keep.art.id];if(m){m.lv=Math.min(5,m.lv+2);}}catch(e){}}
      log('🏯 You are head of the '+keep.n+' clan, generation '+keep.gen+'.'+(n?' You learned '+n+' jutsu from the clan scroll.':'')+(keep.rv&&CLAN[keep.rv.clan]?' The '+cname(keep.rv.clan)+' grudge passes to you.':''),'good');save();}}catch(e){if(window.SL_DEBUG)throw e;}
  return r;};
try{famAPI.continueAs=continueAs;}catch(e){}
/* People tab: crest chip on clan children */
var _ocFam=famPeopleHTML;famPeopleHTML=function(){var h=_ocFam.apply(this,arguments);try{var o=ocS();if(o)(S.kids||[]).forEach(function(k){if(!k.oc)return;var re=new RegExp('(<b>'+esc(k.name).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'</b>)');h=h.replace(re,'$1 '+ocChip(o)+(k.hiden?' <span class="chip">📜 '+esc(k.hiden)+'</span>':''));});}catch(e){if(window.SL_DEBUG)throw e;}return h;};
/* ---- UI ---- */
function ocCardHTML(){var o=ocS();if(!S)return '';
  if(!o){var b=ocBlock();return '<div class="card"><b>🏯 Found your own clan</b><div class="muted">Become the true-blood founder of a new clan: name, crest, colour, an heirloom weapon, and your bloodline or best art passed down to your children. '+fmt(OC_COST)+' ryō, age '+OC_AGE+'+, LV '+OC_LV+'+.</div><button class="btn'+(b?'':' pri')+'" data-oc="found"'+(b?' disabled':'')+'>🏯 Found a clan'+(b?' <small>'+esc(b)+'</small>':'')+'</button></div>';}
  return '<div class="card mn-lead" style="border-left:4px solid '+o.c+'"><b><span style="color:'+o.c+';font-size:20px">'+esc(o.g)+'</span> The '+esc(o.n)+' clan</b><div class="muted">Founded year '+o.y+' by '+esc(o.founder||S.name)+' · generation '+o.gen+' · power '+ocPower()+'</div><div class="muted">📜 '+esc(o.art.n)+' · 🩸 '+ocTB()+' true-bloods · 🏳️ '+(o.ban||0)+' banner recruits</div><button class="btn pri" data-oc="open">🏯 Open your clan</button></div>';}
function ocModal(msg){if(HEADLESS||!ocS())return;var o=ocS(),rv=o.rv;
  var h='<div class="muted" style="margin:-4px 0 8px">'+ocChip(o)+' · generation '+o.gen+' · power <b>'+ocPower()+'</b> · '+fmt(S.ryo)+' ryō</div>'+(msg?'<div class="card kh-msg">'+esc(msg)+'</div>':'')+
   '<div class="card"><div class="kh-h">🩸 Bloodline & art</div><div class="muted">'+esc(o.art.n)+(o.art.k==='kg'?' passes to your children by blood (about '+(ocLaw('pure')?70:55)+'%).':': your children learn it as the clan secret art (+2 mastery levels when they lead).')+'</div><div class="muted">🩸 '+ocTB()+' true-bloods alive · 🏳️ '+(o.ban||0)+' banner recruits (+'+fmt((o.ban||0)*150+ocTB()*200)+' ryō a year)</div>'+
     '<button class="btn" data-oc="recruit"'+(o.recY===curYear()||S.ryo<3000?' disabled':'')+'>🏳️ Recruit wandering shinobi<small>3,000 ryō · once a year</small></button></div>'+
   '<div class="card"><div class="kh-h">📜 Clan scroll ('+o.sc.length+'/'+OC_SC_MAX+')</div>'+(o.sc.length?'<div class="muted">'+esc(o.sc.map(function(id){var n=findNode(id);return n?n.name+' ('+n.rank+')':id;}).join(', '))+'</div>':'<div class="muted">Empty. Inscribe your strongest jutsu so your heirs learn it.</div>')+
     (o.scY===curYear()||o.sc.length>=OC_SC_MAX?'<div class="muted">'+(o.sc.length>=OC_SC_MAX?'The scroll is full.':'You inscribed a jutsu this year.')+'</div>':'<div class="wd-b">'+ocScOpts().sort(function(a,b){return 'DCBAS'.indexOf(b.rank)-'DCBAS'.indexOf(a.rank);}).slice(0,8).map(function(n){return '<button class="chip actchip" data-ocs="'+n.id+'">📜 '+esc(n.name)+' ('+n.rank+')</button>';}).join('')+'</div>')+'</div>'+
   '<div class="card"><div class="kh-h">⚖️ Clan laws</div>'+OC_LAWS.map(function(l){var on=!!o.law[l[0]];return '<div class="kh-r"><div class="kh-rn"><b>'+l[1]+'</b> '+(on?'<span class="chip ok">in force</span>':'')+'<div class="muted" style="font-size:12px">'+l[2]+'</div></div><button class="chip actchip" data-ocl="'+l[0]+'">'+(on?'Repeal':'Pass')+'</button></div>';}).join('')+
     (o.cl.length?'<div class="muted" style="margin-top:6px">Your own laws:<br>'+o.cl.map(function(c){return '• “'+esc(c.t)+'” ('+c.y+')';}).join('<br>')+'</div>':'')+
     (o.cl.length<3?'<div style="display:flex;gap:6px;margin-top:6px"><input id="oc-law" maxlength="80" placeholder="Write your own law…" style="flex:1;min-width:0;padding:8px;border-radius:9px;border:1px solid var(--line,#444);background:var(--card,#1b1b1b);color:inherit;font-size:16px"><button class="chip actchip" data-oc="law">✍️ Write</button></div>':'')+'</div>'+
   (rv&&CLAN[rv.clan]?'<div class="card"><div class="kh-h">⚔️ Rival clan: '+esc(cname(rv.clan))+'</div><div class="muted">Grudge '+rv.gr+'/100 · their strength '+rv.pw+' · relation '+Math.round(S.rel[rv.clan]||0)+'. It grows every year and every generation.</div></div>':'')+
   '<button class="btn" id="oc-x" style="margin-top:8px">Close</button>';
  modalOn=true;$('mbox').innerHTML='<h3>'+esc(o.g)+' The '+esc(o.n)+' clan</h3>'+h;$('modal').classList.add('on');
  function q(s,f){Array.prototype.forEach.call($('mbox').querySelectorAll(s),function(b){b.onclick=function(){f(b);};});}
  q('[data-ocs]',function(b){ocInscribe(b.getAttribute('data-ocs'));ocModal();});q('[data-ocl]',function(b){ocToggleLaw(b.getAttribute('data-ocl'));ocModal();});
  q('[data-oc="recruit"]',function(){var n=ocRecruit();ocModal(n?n+' new banner recruits.':'');});q('[data-oc="law"]',function(){if(ocWriteLaw($('oc-law').value))ocModal('Your law is written into the clan records.');});
  $('oc-x').onclick=function(){modalOn=false;$('modal').classList.remove('on');nextModal();render();};}
function ocFoundModal(){if(HEADLESS)return;var b=ocBlock();if(b){toast(b);return;}var arts=ocArtOpts(),sel={g:OC_CRESTS[0],c:OC_COLS[0],wp:'katana',art:arts[0].id};
  function pick(name,list,lab){return '<div class="lbl" style="margin-top:8px">'+lab+'</div><div class="wd-b">'+list.map(function(x){var v=x.v||x;return '<button class="chip actchip" data-ocp="'+name+'" data-v="'+esc(v)+'"'+(name==='c'?' style="background:'+v+';min-width:34px"':'')+'>'+(name==='c'?'&nbsp;':esc(x.l||x))+'</button>';}).join('')+'</div>';}
  var h='<div class="muted">You become the founder and head of a new clan. Costs '+fmt(OC_COST)+' ryō.</div><div class="lbl" style="margin-top:8px">Clan name</div><input id="oc-n" maxlength="16" placeholder="e.g. Kazehana" style="width:100%;padding:9px;border-radius:9px;border:1px solid var(--line,#444);background:var(--card,#1b1b1b);color:inherit;font-size:16px">'+
    pick('g',OC_CRESTS,'Crest')+pick('c',OC_COLS,'Colour')+pick('wp',OC_WP.map(function(t){return {v:t,l:WN_T[t].e+' '+WN_T[t].n};}),'Signature weapon (heirloom)')+
    pick('art',arts.map(function(a){return {v:a.id,l:(a.k==='kg'?'🩸 ':'📜 ')+a.n};}),'Hereditary art')+
    '<label style="display:block;margin-top:8px"><input type="checkbox" id="oc-sur" checked> Take the clan name as my surname</label>';
  queueModal({title:'🏯 Found your own clan',html:h,choices:[{text:'🏯 Found the clan',fn:function(){}},{text:'Cancel'}],bind:function(){
    Array.prototype.forEach.call($('mbox').querySelectorAll('[data-ocp]'),function(b){b.style.outline=b.getAttribute('data-v')===sel[b.getAttribute('data-ocp')]?'2px solid gold':'';
      b.onclick=function(){var k=b.getAttribute('data-ocp');sel[k]=b.getAttribute('data-v');Array.prototype.forEach.call($('mbox').querySelectorAll('[data-ocp="'+k+'"]'),function(x){x.style.outline=x===b?'2px solid gold':'';});};});
    var ok=$('mbox').querySelector('button[data-i="0"]');if(ok){var f=ok.onclick;ok.onclick=function(ev){ocFound({n:$('oc-n').value,g:sel.g,c:sel.c,wp:sel.wp,art:sel.art,sur:$('oc-sur').checked});if(f)f.call(this,ev);};}}});}
/* Clan tab card */
var _ocClanHTML=mnClanHTML;mnClanHTML=function(){var h=_ocClanHTML.apply(this,arguments);try{h=ocCardHTML()+h;}catch(e){if(window.SL_DEBUG)throw e;}return h;};
var _ocClan=mnClan;mnClan=function(){var r=_ocClan.apply(this,arguments);try{var o=ocS(),h2=o&&$('main').querySelector('h2');if(h2&&!h2._oc){h2._oc=1;h2.textContent=o.g+' '+o.n+' clan';h2.style.color=o.c;}Array.prototype.forEach.call($('main').querySelectorAll('[data-oc]'),function(b){b.onclick=function(){if(modalOn)return;var a=b.getAttribute('data-oc');if(a==='found')ocFoundModal();if(a==='open')ocModal();};});}catch(e){}return r;};
var OC={s:ocS,found:ocFound,block:ocBlock,inscribe:ocInscribe,law:ocToggleLaw,writeLaw:ocWriteLaw,recruit:ocRecruit,year:ocYear,power:ocPower,isHead:ocIsHead,crest:ocCrest,arts:ocArtOpts,tagKid:ocTagKid,LAWS:OC_LAWS,card:function(){return ocCardHTML();},modal:ocModal,foundModal:ocFoundModal};window.OC=OC;
