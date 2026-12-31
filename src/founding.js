/* ---------- Village founding + Hokage election (founding.js, v0.5.125): Tiku's master spec §4 + approved idea 11 ----------
   STRICTLY at the end of the Warring States: locked while WS.active() / year < 0, open from year 0 (WS.ended()) until year
   VF_END (12), the years when the hidden villages are being founded. Needs a clan head (clan head, own-clan founder, WS clan head),
   age 18+, and the Daimyō's charter (pay 30,000 ryō, reputation 30+, or swear your clan to the daimyō's army).
   One choice per life (S.vf.done):
   - 🍃 Co-found Konoha with Hashirama and Madara (Konoha players, years 0-3, while Hashirama lives) → 🗳️ Hokage election: every clan
     of the village votes; your relation / ally / vassal / fused / marriage bond with a clan wins its vote, the rest go to Hashirama
     (Uchiha to Madara while he is in the village). Win = you become the First Hokage (promote('kage')). Lose = founding elder.
   - 🏯 Found your own hidden village: name, symbol; invite clans. Each answers by history: accepts (ally/vassal/fused or relation
     40+), demands a council seat (15-39), demands a marriage (5-14), stays out (-14..4), refuses (below -15, feud, war; refusers may raid). You lead it with your own Kage title.
     Yearly: income from member clans, seats push their demands, refused clans may raid. Map hook: GW_API.found(id,{n,g,c},tiles)
     is called with S.vf.tiles (empty until a capital tile can be picked on the 500-tile map).
   - 🤝 Join an existing village, or 🗡️ stay an independent clan (yearly freedom bonus, no village protection).
   State S.vf={done,k:'konoha'|'own'|'join'|'free',n,g,c,y,cl:[],seats:[],refused:[],ttl,ch,el:{me,h,m},tile,tiles}. Prefix vf*, api window.VF. */
var VF_END=12,VF_COST=30000,VF_REP=30;
var VF_SYM=['🍃','🌀','🌙','⛰️','🌊','🔥','⚡','❄️','🌸','☀️','🐉','🦅'];
function vfS(){if(!S)return null;if(!S.vf||typeof S.vf!=='object')S.vf={};return S.vf;}
function vfWS(){try{if(window.WS&&typeof WS.active==='function'&&WS.active())return true;}catch(e){}return curYear()<0;}
function vfWindow(){var y=curYear();if(vfWS())return 'ws';if(y>VF_END)return 'late';return 'open';}
function vfHead(){try{return typeof cdpCan==='function'?cdpCan():(typeof khIsHead==='function'&&khIsHead());}catch(e){return false;}}
function vfLived(){return !!(S&&S.ws&&S.ws.on);} // lived through the Warring States: you choose for yourself and your clan, head or not
function vfBlock(){var v=vfS();if(v.done)return 'You already made your founding choice.';var w=vfWindow();if(w==='ws')return 'Hidden villages can only be founded when the Warring States end.';if(w==='late')return 'The age of founding villages is over.';
  if(vfLived())return '';if(!vfHead())return 'Only a clan head can found or join a village.';if(S.age<18)return 'You must be 18+.';return '';}
function vfCharterOpts(){return [['pay','💰 Pay the daimyō '+fmt(VF_COST)+' ryō',S.ryo>=VF_COST],['deeds','🏅 Win him over with your deeds (reputation '+VF_REP+'+)',(S.rep||0)>=VF_REP],['oath','⚔️ Swear your clan to the daimyō’s army (clan power −10)',true]];}
function vfCharter(k){var v=vfS();if(v.ch)return true;var o=vfCharterOpts().filter(function(x){return x[0]===k;})[0];if(!o||!o[2])return false;
  if(k==='pay')S.ryo-=VF_COST;if(k==='oath'){try{if(typeof cdpPw==='function')cdpPw(-10);}catch(e){}}v.ch=k;log('📜 The daimyō grants your clan a charter to found a hidden village.','good');save();return true;}
function vfKonohaOK(){return S.village==='village_konoha'&&curYear()<=3&&canonAlive('char_hashirama_senju');}
function vfVilClans(){var vs=S.village==='village_none'&&S.vf&&S.vf.home?S.vf.home:S.village;return D.clans.filter(function(c){return c.id!==S.clan&&c.id!=='clanless'&&c.id!=='clan_otsutsuki'&&c.villages&&c.villages.some(function(x){return x.id===vs;});}).map(function(c){return c.id;})
  .filter(function(c){return !(typeof cdpFused==='function'&&cdpFused(c));});}
function vfLean(c){var st=typeof cdpState==='function'?cdpState(c):'neutral',r=S.cdp&&S.cdp.r&&S.cdp.r[c]||{},v=S.rel[c]||0;
  if(st==='vassal'||st==='ally'||r.mb)return 100;if(st==='feud'||st==='war')return -100;return v;}
/* 🗳️ Hokage election */
function vfElection(){var v=vfS(),cl=vfVilClans(),me=1,h=0,m=0,madara=canonAlive('char_madara_uchiha')&&curYear()<1,L=[];
  (S.cdp&&S.cdp.fus||[]).forEach(function(){me++;});
  var hb=S.npc&&S.npc.char_hashirama_senju?S.npc.char_hashirama_senju.rel||0:0;
  cl.forEach(function(c){var l=vfLean(c)+(hb>=60?-10:0),who;if(c==='clan_uchiha'&&madara&&S.clan!=='clan_uchiha'&&l<60)who='m';else if(c==='clan_senju'&&S.clan!=='clan_senju'&&l<80)who='h';else who=l>=30?'me':'h';
    if(who==='me')me++;else if(who==='m')m++;else h++;L.push([c,who]);});
  if(S.clan==='clan_senju'&&hb<60)h++;
  // A surviving Izuna can bring his river patrol to the founding vote.
  var backing=fordVote(madara);
  if(backing){if(backing==='me')me++;else if(backing==='m')m++;else h++;
    log('Izuna brings the river patrol to the council. Its vote goes to '+({me:'you',m:'Madara',h:'Hashirama'})[backing]+'.','info');}
  v.el={me:me,h:h,m:m,v:L,ford:backing};var win=me>h&&me>m;
  if(win){v.k='konoha';v.done=1;v.dy=curYear();S.titles=S.titles||[];if(S.titles.indexOf('First Hokage')<0)S.titles.push('First Hokage');promote('kage','The founding clans of Konoha elected you First Hokage ('+me+' votes to Hashirama’s '+h+(m?', Madara '+m:'')+').');
    try{S.npc.char_hashirama_senju=S.npc.char_hashirama_senju||{rel:0};S.npc.char_hashirama_senju.rel=clamp((S.npc.char_hashirama_senju.rel||0)+10,-100,100);}catch(e){}}
  else{if(m>h)GAZETTE.electMadara();v.k='konoha';v.done=1;v.dy=curYear();S.titles=S.titles||[];if(S.titles.indexOf('Founder of Konoha')<0)S.titles.push('Founder of Konoha');S.rep=(S.rep||0)+10;log('🗳️ Konoha’s clans chose '+(m>h?'Madara Uchiha':'Hashirama Senju')+' as First Hokage ('+(m>h?m:h)+' votes, you '+me+'). You sit on the founding council.','info');}
  save();return win;}
/* 🏯 your own hidden village */
function vfInvite(){var cl=vfVilClans().concat((typeof cdpClans==='function'?cdpClans():[])).filter(function(c,i,a){return a.indexOf(c)===i&&CLAN[c];});
  return cl.map(function(c){var l=vfLean(c),a=l>=40?'yes':l>=15?'seat':l>=5?'marry':l>-15?'out':'no';return [c,a];});}
function vfFoundOwn(o){o=o||{};var b=vfBlock();if(b&&!o.force){toast(b);return false;}var v=vfS();if(!v.ch&&!o.force){toast('You need the daimyō’s charter first.');return false;}
  var nm=String(o.n||'').replace(/[<>"&]/g,'').trim().slice(0,18)||((window.OC&&OC.s()?OC.s().n:cname(S.clan))+'gakure');if(!/gakure$/i.test(nm))nm+='gakure';
  var g=VF_SYM.indexOf(o.g)>=0?o.g:VF_SYM[0],ans=vfInvite(),cl=[],seats=[],ref=[],out=[];
  ans.forEach(function(x){var c=x[0],a=x[1];if(o.only&&o.only.indexOf(c)<0)return;
    if(a==='yes')cl.push(c);else if(a==='seat'){if(o.seats!==false){cl.push(c);seats.push(c);S.rel[c]=clamp((S.rel[c]||0)+10,-100,100);}else ref.push(c);}
    else if(a==='marry'){if(o.marry!==false&&typeof cdpKidFor==='function'&&(cdpKidFor()||r154Alliance(c))){try{var s=cdpS();s.forceOk=1;if(s.ap<1)s.ap=1;try{if(typeof khIsHead==='function'&&khIsHead()&&khEnsure().ap<1)khEnsure().ap=1;}catch(e){}cdpAct('marry',c,true);delete s.forceOk;}catch(e){}cl.push(c);}else ref.push(c);}
    else if(a==='out')out.push(c);else ref.push(c);});
  var ttl=o.ttl||(nm.replace(/gakure$/i,'')+'kage');
  v.k='own';v.done=1;v.dy=curYear();v.n=nm;v.g=g;v.c=window.OC&&OC.s()?OC.s().c:'#c49a52';v.y=curYear();v.cl=cl;v.seats=seats;v.refused=ref;v.ttl=ttl;v.tile=null;v.tiles=[];
  try{if(window.GW_API&&GW_API.build){var g0=GW_API.build(),meK=GW_API.mine(),want={};want[meK]=1;
    cl.forEach(function(cid){Object.keys(GW_API.clans).forEach(function(k){if(GW_API.clans[k].id===cid)want[k]=1;});});
    var ts=g0.tiles.filter(function(t){return want[GW_API.owner(t.id)]&&!(t.lm&&t.lm.cap);}).map(function(t){return t.id;});
    if(!ts.length){var nat=Object.keys(GW_API.nat).filter(function(n){return GW_API.nat[n].v===S.village;})[0]||'fire';
      var pool=g0.tiles.filter(function(t){return t.nat===nat&&!(t.lm&&t.lm.cap);});
      if(pool.length){var seed=pool[Math.floor(pool.length/2)];ts=[seed.id].concat(seed.nb.filter(function(nid){var nt=g0.byId[nid];return nt&&nt.nat===nat&&!(nt.lm&&nt.lm.cap);}).slice(0,3));}}
    v.tiles=ts;v.tile=ts[0]||null;}}catch(e){}
  S.titles=S.titles||[];var t='First '+ttl;if(S.titles.indexOf(t)<0)S.titles.push(t);S.rep=(S.rep||0)+15;
  ref.forEach(function(c){S.rel[c]=clamp((S.rel[c]||0)-10,-100,100);});
  v.home=S.village;S.village='village_none';
  try{if(window.GW_API&&GW_API.found)GW_API.found('vf_own',{n:nm,g:g,c:v.c},v.tiles);}catch(e){}
  log('🏯 You founded '+g+' '+nm+' and became its First '+ttl+'. '+(cl.length?'Joined: '+cl.map(cname).join(', ')+'.':'No other clan joined.')+(seats.length?' Council seats promised to the '+seats.map(cname).join(', ')+'.':'')+(ref.length?' Refused: '+ref.map(cname).join(', ')+'.':''),'good');
  save();render();return true;}
function vfJoin(){var b=vfBlock();if(b){toast(b);return false;}var v=vfS();v.k='join';if(S.village==='village_none'&&v.home)S.village=v.home;v.done=1;v.dy=curYear();S.rel[S.village]=clamp((S.rel[S.village]||0)+20,-100,100);S.villageStanding=clamp((S.villageStanding||50)+10,0,100);log('🤝 Your clan joins '+vname(S.village)+' as one of its founding clans.','good');save();render();return true;}
function vfFree(){var b=vfBlock();if(b){toast(b);return false;}var v=vfS();v.k='free';v.done=1;v.dy=curYear();v.home=S.village;S.village='village_none';S.titles=S.titles||[];if(S.titles.indexOf('Free Clan')<0)S.titles.push('Free Clan');log('🗡️ Your clan stays free. No village, no Kage above you, and no wall around you.','info');save();render();return true;}
function vfYear(){var v=S&&S.vf;if(!v||!v.done||!S.alive)return;
  if(v.k==='own'){var inc=2000+v.cl.length*1500;S.ryo+=inc;
    if(v.seats.length&&R()<0.25){var c=pickA(v.seats);queueModal({title:'🏛️ '+v.n+' council',text:'The '+cname(c)+' use their council seat to demand more say in the village.',choices:[{text:'Give them a bigger voice',fn:function(){S.rel[c]=clamp((S.rel[c]||0)+10,-100,100);S.rep=(S.rep||0)-1;}},{text:'Remind them who leads',fn:function(){S.rel[c]=clamp((S.rel[c]||0)-12,-100,100);if((S.rel[c]||0)<0&&R()<0.4){v.cl=v.cl.filter(function(x){return x!==c;});v.seats=v.seats.filter(function(x){return x!==c;});log('🚪 The '+cname(c)+' left '+v.n+'.','bad');}}}]});}
    if(v.refused.length&&R()<0.12){var r=pickA(v.refused);log('⚔️ The '+cname(r)+', who refused to join '+v.n+', raid its border.','bad');try{if(typeof feudFight==='function')feudFight(r);}catch(e){if(window.SL_DEBUG)throw e;}}
    if(R()<0.15){var c2=vfInvite().filter(function(x){return v.cl.indexOf(x[0])<0&&x[1]==='yes';})[0];if(c2){v.cl.push(c2[0]);v.refused=v.refused.filter(function(x){return x!==c2[0];});log('🏯 The '+cname(c2[0])+' ask to join '+v.n+'.','good');}}}
  if(v.k==='free'){S.ryo+=1500;if(R()<0.08)log('🗡️ With no village to shelter it, your free clan fights off bandits alone.','info');}}
var _vfAge=ageUp;ageUp=function(){var a=S&&S.age;var r=_vfAge.apply(this,arguments);if(S&&S.alive&&S.age!==a){try{vfYear();vfWSEnd();vfNudge();}catch(e){if(window.SL_DEBUG)throw e;}}return r;};
/* v0.5.137 (Tiku): when the Warring States end, YOU choose before any village takes your clan in: join the land's new village
   (in the Land of Fire: co-found Konoha; clan heads run in the Hokage election), found your own hidden village, or stay free.
   Nobody is put into Konoha automatically: until you choose, your clan belongs to no village. */
function vfWSEnd(){var v=vfS();if(!vfLived()||v.done||v.wsAsk||wsEra())return;v.wsAsk=1;v.home=v.home||S.village;S.village='village_none';
  var land=v.home,isK=land==='village_konoha';
  var ch=[{text:isK?'🍃 Co-found Konoha with Hashirama and Madara':'🤝 Join '+vname(land)+' as a founding clan',fn:function(){S.village=land;if(isK&&vfHead()&&vfKonohaOK()){var w=vfElection();if(!HEADLESS)queueModal({title:'🗳️ Hokage election',html:vfElHTML(),choices:[{text:w?'🍃 I will protect this village':'OK'}]});}else{v.ch=v.ch||'join';vfJoin();}}},
    {text:'🏯 Found our own hidden village',fn:function(){if(!v.ch){var o=vfCharterOpts().filter(function(x){return x[2];})[0];vfCharter(o[0]);}if(HEADLESS)vfFoundOwn({});else setTimeout(vfOwnModal,0);}},
    {text:'🗡️ Stay a free clan, bound to no village',fn:function(){vfFree();}}];
  log('🌅 The Warring States are over. Your clan must choose: join '+vname(land)+', found its own village, or stay free.','kg');
  if(HEADLESS){ch[0].fn();return;}
  queueModal({title:'🏯 Your clan’s choice',text:(isK?'Hashirama and Madara invite every clan of the Land of Fire behind one wall.':'The clans of your land are founding '+vname(land)+'.')+' No village owns your clan yet. What will you do?'+(v.ch?'':' (Founding your own village needs the daimyō’s charter: you will pay '+fmt(VF_COST)+' ryō, use your reputation, or swear your clan to his army.)'),choices:ch});}
/* when the founding window opens, tell the player once */
function vfNudge(){var v=vfS();if(v.done||v.told||vfBlock())return;v.told=1;log('🏯 The Warring States are over. Clans everywhere are founding hidden villages. As clan head you can found one: Clan tab → 🏯 Found a village.','kg');}
var _vfCont=continueAs;continueAs=function(id,cid){var keep=S&&S.vf&&S.vf.done?JSON.parse(JSON.stringify(S.vf)):null;var r=_vfCont.apply(this,arguments);try{if(r&&keep&&S)S.vf=keep;}catch(e){}return r;};
try{famAPI.continueAs=continueAs;}catch(e){}
/* ---- UI ---- */
function vfCardHTML(){if(!S)return '';var v=vfS();
  if(v.done){if(v.k==='own')return '<div class="card mn-lead" style="border-left:4px solid '+v.c+'"><b>'+v.g+' '+esc(v.n)+'</b><div class="muted">Founded year '+v.y+' · '+esc(v.ttl)+' · '+v.cl.length+' clans'+(v.seats.length?' · council seats: '+v.seats.map(cname).join(', '):'')+'</div><div class="muted">Members: '+(v.cl.map(cname).join(', ')||'your clan alone')+'</div></div>';
    if(v.k==='konoha')return '<div class="card"><b>🍃 Founding clan of Konoha</b><div class="muted">'+(v.el?'Hokage election: you '+v.el.me+', Hashirama '+v.el.h+(v.el.m?', Madara '+v.el.m:''):'')+'</div></div>';
    return '';}
  var w=vfWindow();if(w==='late')return '';if(w==='ws')return vfHead()?'<div class="card muted">🏯 Hidden villages can only be founded when the Warring States end (year 0).</div>':'';
  if(!vfHead())return '';var b=vfBlock();
  return '<div class="card"><b>🏯 Found a village</b><div class="muted">The Warring States are over. Until year '+VF_END+' clan heads can found hidden villages, co-found Konoha, join one, or stay free.</div><button class="btn'+(b?'':' pri')+'" data-vf="open"'+(b?' disabled':'')+'>🏯 Found a village'+(b?' <small>'+esc(b)+'</small>':'')+'</button></div>';}
function vfModal(){if(HEADLESS)return;var b=vfBlock();if(b){toast(b);return;}var v=vfS();
  if(!v.ch){queueModal({title:'📜 The daimyō’s charter',text:'No hidden village can stand without the daimyō’s blessing. How do you win his charter?',choices:vfCharterOpts().filter(function(o){return o[2];}).map(function(o){return {text:o[1],fn:function(){vfCharter(o[0]);setTimeout(vfModal,0);}};}).concat([{text:'Not now'}])});return;}
  var ch=[];if(vfKonohaOK())ch.push({text:'🍃 Co-found Konoha with Hashirama and Madara (Hokage election)',fn:function(){var win=vfElection();queueModal({title:'🗳️ Hokage election',html:vfElHTML(),choices:[{text:win?'🍃 I will protect this village':'OK'}]});}});
  ch.push({text:'🏯 Found your own hidden village',fn:function(){setTimeout(vfOwnModal,0);}},{text:'🤝 Join '+vname(S.village)+' as a founding clan',fn:vfJoin},{text:'🗡️ Stay an independent clan',fn:vfFree},{text:'Decide later'});
  queueModal({title:'🏯 The founding of the villages',text:'The charter is yours. What will your clan become?',choices:ch});}
function vfElHTML(){var e=vfS().el;if(!e)return '';return '<div class="mt">You '+e.me+' · Hashirama '+e.h+(e.m?' · Madara '+e.m:'')+'</div>'+e.v.map(function(x){return '<div class="muted">'+esc(cname(x[0]))+': '+(x[1]==='me'?'✅ you':x[1]==='m'?'Madara':'Hashirama')+'</div>';}).join('');}
function vfOwnModal(){var ans=vfInvite(),sel={g:VF_SYM[0]},lab={yes:['✅ will join','ok'],seat:['🏛️ wants a council seat',''],marry:['💍 wants a marriage',''],out:['⚪ stays out',''],no:['❌ refuses (may raid you)','no']};
  var h='<div class="lbl">Village name</div><input id="vf-n" maxlength="18" placeholder="e.g. '+esc((window.OC&&OC.s()?OC.s().n:cname(S.clan)))+'gakure" style="width:100%;padding:9px;border-radius:9px;border:1px solid var(--line,#444);background:var(--card,#1b1b1b);color:inherit;font-size:16px">'+
    '<div class="lbl" style="margin-top:8px">Symbol</div><div class="wd-b">'+VF_SYM.map(function(s){return '<button class="chip actchip" data-vfs="'+s+'" style="width:auto">'+s+'</button>';}).join('')+'</div>'+
    '<div class="lbl" style="margin-top:8px">Kage title</div><input id="vf-t" maxlength="14" placeholder="e.g. Kazekage" style="width:100%;padding:9px;border-radius:9px;border:1px solid var(--line,#444);background:var(--card,#1b1b1b);color:inherit;font-size:16px">'+
    '<div class="lbl" style="margin-top:8px">Clans you invite (they answer by your history)</div>'+(ans.length?ans.map(function(x){var l=lab[x[1]];return '<div class="muted">'+esc(cname(x[0]))+' <span class="chip '+l[1]+'">'+l[0]+'</span></div>';}).join(''):'<div class="muted">No clans nearby.</div>')+
    '<label style="display:block;margin-top:6px"><input type="checkbox" id="vf-seat" checked> Grant council seats to clans that ask</label><label style="display:block"><input type="checkbox" id="vf-mar" checked> Agree to marriages (you or a grown child)</label>';
  queueModal({title:'🏯 Found your own hidden village',html:h,choices:[{text:'🏯 Found the village',fn:function(){}},{text:'Cancel'}],bind:function(){
    Array.prototype.forEach.call($('mbox').querySelectorAll('[data-vfs]'),function(b){b.style.outline=b.getAttribute('data-vfs')===sel.g?'2px solid gold':'';b.onclick=function(){sel.g=b.getAttribute('data-vfs');Array.prototype.forEach.call($('mbox').querySelectorAll('[data-vfs]'),function(x){x.style.outline=x===b?'2px solid gold':'';});};});
    var ok=$('mbox').querySelector('button[data-i="0"]');if(ok){var f=ok.onclick;ok.onclick=function(ev){var t=($('vf-t').value||'').replace(/[<>"&]/g,'').trim();vfFoundOwn({n:$('vf-n').value,g:sel.g,ttl:t||null,seats:$('vf-seat').checked,marry:$('vf-mar').checked});if(f)f.call(this,ev);};}}});}
var _vfClanHTML=mnClanHTML;mnClanHTML=function(){var h=_vfClanHTML.apply(this,arguments);try{h=vfCardHTML()+h;}catch(e){if(window.SL_DEBUG)throw e;}return h;};
var _vfClan=mnClan;mnClan=function(){var r=_vfClan.apply(this,arguments);try{var b=$('main').querySelector('[data-vf]');if(b)b.onclick=function(){if(!modalOn)vfModal();};}catch(e){}return r;};
var VF={s:vfS,block:vfBlock,window:vfWindow,charter:vfCharter,charterOpts:vfCharterOpts,konohaOK:vfKonohaOK,election:vfElection,invite:vfInvite,foundOwn:vfFoundOwn,join:vfJoin,free:vfFree,year:vfYear,card:function(){return vfCardHTML();},END:VF_END};window.VF=VF;
