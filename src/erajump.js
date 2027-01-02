/* ---------- Era jumps + canon moments (erajump.js, v0.5.184+): coordinator ideas 13 + 14, Tiku said "Build" ----------
   - ⏳ Era jump: when a life ends, the game jumps 50 years ahead and tells how your choices shaped the world: your line, your clan or
     village, the people you saved, your wars, feuds and heirlooms, and how you are remembered. Shown in the death story (log) and kept
     on the Hall of fame card (⏳ 50 years later). No Boruto content: years past the Fourth War are told without canon names.
   - 🎬 Canon moments: one place for the famous canon moments (Valley of the End, Izuna, the Nine-Tails night, the Uchiha massacre,
     Jiraiya, Asuma, Itachi...). Each shows whether it is still to come, happened as in canon, or CHANGED in your world, with the canon
     scene to watch. Changing them still happens through the existing story events, era chapters and quests (no second copy here).
   Prefix ej*, api window.EJ. Epilogue stored on the hall of fame record (r.ep). */
var EJ_CM=[
  [-3,'char_izuna_uchiha','🗡️ Izuna’s last battle','Tobirama’s blade strikes Izuna down. Dying, he gives his eyes to his brother Madara.'],
  [1,'char_madara_uchiha','🌊 The Valley of the End','Hashirama and Madara fight until the valley is carved in two. Madara falls, and the village believes he is dead.'],
  [26,'char_hashirama_senju','🌳 The First Hokage’s passing','Hashirama Senju dies, leaving his village, his wood and his dream of peace to those who come after.'],
  [32,'char_tobirama_senju','⚡ Tobirama stays behind','Ambushed by the Kinkaku Force, Tobirama names Hiruzen his heir and runs back alone as the decoy.'],
  [46,'char_nawaki_senju','🪨 Nawaki’s death','Tsunade’s little brother, who dreamt of being Hokage, is killed by a trap on the front.'],
  [48,'char_dan_kato','🩸 Dan’s death','Dan dies in the Second War in front of Tsunade, who can do nothing to save him.'],
  [55,'char_sakumo_hatake','🗡️ The White Fang','Sakumo Hatake saves his comrades instead of finishing a mission. Shamed by the village, he takes his own life.'],
  [61,'char_obito_uchiha','🪨 Kannabi Bridge','A cave falls on Obito while he saves his team. He gives his Sharingan to Kakashi and is believed dead.'],
  [61,'char_rin_nohara','💧 Rin','Rin throws herself onto Kakashi’s Chidori so the Three-Tails inside her cannot be unleashed on Konoha.'],
  [62,'char_minato_namikaze','🦊 The Nine-Tails night','Minato and Kushina give their lives to seal the Nine-Tails into their newborn son.'],
  [69,'char_shisui_uchiha','👁️ Shisui’s eye','Danzō takes Shisui’s right eye and has him hunted through the night. Itachi Uchiha loses his best friend at the Naka.'],
  [70,'char_fugaku_uchiha','🌑 The Uchiha massacre','In one night Itachi kills his clan, sparing only his little brother Sasuke.'],
  [75,'char_zabuza_momochi','🌉 The bridge in the Land of Waves','Haku dies shielding Zabuza; Zabuza dies avenging him.'],
  [75,'char_hiruzen_sarutobi','🐍 The Third Hokage’s last stand','During the invasion, Hiruzen seals Orochimaru’s arms with the Reaper Death Seal and dies.'],
  [78,'char_asuma_sarutobi','🚬 Asuma and Hidan','Asuma falls to Hidan’s curse; Shikamaru swears to finish his teacher’s fight.'],
  [78,'char_itachi_uchiha','🔥 Itachi and Sasuke','Brother fights brother. Itachi dies smiling, his last touch a tap on Sasuke’s forehead.'],
  [78,'char_jiraiya','🐸 Jiraiya and Pain','Jiraiya faces the six Paths of Pain alone in Amegakure and sends one last message home.'],
  [79,'char_neji_hyuga','🕊️ Neji in the Fourth War','Neji throws himself in front of the wood spikes meant for Naruto and Hinata.']
];
/* the night of the Uchiha, when most of them got across the river */
function ejRiver(){return !!(S.ledger&&S.ledger.flags&&S.ledger.flags['massacre.refuge']);}
function ejStatus(m){var y=curYear(),id=m[1],end=(TL[id]||[m[0],m[0]])[1];
  if(id==='char_izuna_uchiha'&&S.ford?.resolved)return S.ford.saved?'changed':'ford';
  if(id==='char_tobirama_senju'&&S.ford?.tobiramaDead)return 'ford';
  if(y<=end)return 'soon';
  if(id==='char_fugaku_uchiha'&&ejRiver())return 'changed';
  var alive=false;try{alive=canonAlive(id,end+1);}catch(e){}
  if(alive||(S.saved&&S.saved[id]!=null))return 'changed';
  if(S.killed&&S.killed[id]!=null){var d=window.WLEDGER&&WLEDGER.getDeath(id);if(!d||!d.killer||d.killer==='player')return 'you';}return 'canon';}
function ejCmModal(){var y=curYear(),L={ford:'🌊 Fell at the crossing',soon:'⏳ Still to come',canon:'📜 Happened as in canon',changed:'✨ Changed in your world',you:'🩸 Your hand was in it'};
  var h='<div class="muted" style="margin-bottom:6px">The famous canon moments and what became of them in your world. You change them by being there: story events, era chapters and quests give you the chance.</div>';
  h+=EJ_CM.map(function(m,i){var st=ejStatus(m);
    if(m[0]===1&&S.crisis?.past?.valley){
      const valley=S.crisis.past.valley;
      return '<div class="card"><b>'+esc(valley.title)+'</b> · Year 1<p>'+esc(valley.text.join(' '))+'</p></div>';
    }
    if(st==='ford'||(m[0]===-3&&S.ford?.resolved)){
      var rec=S.crisis?.past?.ford;
      return '<div class="card"><b>'+esc(CHAR[m[1]].name)+' · The Last Crossing</b> <span class="chip">'+L[st]+'</span><p>'+esc((rec?.text||[]).join(' '))+'</p></div>';
    }
    var nm=CHAR&&CHAR[m[1]]?CHAR[m[1]].name:'';
    return '<div class="card"><b>'+m[2]+'</b> <span class="chip'+(st==='changed'?' ok':st==='you'?' no':'')+'">'+L[st]+'</span> <span class="muted">· Year '+m[0]+'</span>'+
      (st==='changed'?'<div class="muted">'+(m[1]==='char_fugaku_uchiha'&&ejRiver()?'The armed men under the shrine died that night. Most of the clan got across the river.':esc(nm)+' lived past that day in your world.')+'</div>':'')+(st==='soon'&&m[0]-y<=3?'<div class="muted">Coming within '+Math.max(0,m[0]-y)+' year'+(m[0]-y===1?'':'s')+'.</div>':'')+
      '<button class="chip actchip" data-cm="'+i+'">🎬 Watch the canon scene</button></div>';}).join('');
  queueModal({title:'🎬 Canon moments',html:h,choices:[{text:'Close'}],bind:function(){Array.prototype.forEach.call($('mbox').querySelectorAll('[data-cm]'),function(b){b.onclick=function(){var m=EJ_CM[+b.getAttribute('data-cm')];modalOn=false;
    queueModal({title:m[2]+' · Year '+m[0],text:m[3]+(ejStatus(m)==='changed'?'\n\nBut in your world, it did not end this way.':''),choices:[{text:'Back',fn:function(){ejCmModal();}}]});};});}});}
/* ---------- ⏳ 50 years later ---------- */
function ejDesc(){var out=[],walk=function(id,d){var n=S.tree&&S.tree[id];if(!n||d>3)return;(n.kids||[]).forEach(function(k){if(S.tree[k]){out.push(S.tree[k]);walk(k,d+1);}});};if(S.myNode)walk(S.myNode,0);return out;}
function ejEpilogue(){var y=curYear()+50,L=[],sur=typeof lgSurname==='function'?lgSurname():'',kids=(S.kids||[]).filter(function(k){return k.alive;}),sc=typeof lgScore==='function'?lgScore():0;
  L.push('⏳ Fifty years later, in year '+y+(y>80?', long after the Fourth War':'')+'…');
  if(kids.length){var h=kids.slice().sort(function(a,b){return (b.lv||0)-(a.lv||0);})[0];L.push('Your line goes on. '+kids.length+' of your children outlived you; '+h.name+' became the one people talk about'+(h.rank?', a '+rankLabel(h.rank):'')+'.');}
  else if((S.kids||[]).length)L.push('None of your children outlived you. Your name ends with you, though some still visit your grave.');
  else L.push('You left no children. Your story is all that is left of you.');
  if(S.oc&&S.oc.n)L.push(kids.length?'The '+S.oc.n+' clan you founded is still standing, its crest on new doors.':'The '+S.oc.n+' clan you founded faded with you; its crest hangs in a museum.');
  if(S.vf&&S.vf.k==='own'&&S.vf.n)L.push('The hidden village of '+S.vf.n+' still bears your mark. Its Academy children learn your name on the first day.');
  var sv=Object.keys(S.saved||{}).filter(function(id){return CHAR&&CHAR[id];});if(sv.length)L.push((sv.length>2?sv.length+' people':sv.map(function(id){return CHAR[id].name;}).join(' and '))+' lived on because of you, and history went another way.');
  var wy=(S.wy&&S.wy.past)||[];if(wy.length)L.push('Old soldiers still tell stories of the '+wy.length+' war'+(wy.length>1?'s':'')+' you fought in.');
  var kl=S.kills||0;if(kl>=30)L.push('Some families still curse your name: '+kl+' shinobi fell to you.');
  var ru=S.ru&&S.ru.old?S.ru.old.filter(function(o){return !o.kid;}):[];if(ru.length)L.push('The feud with '+ru[0].n+'’s family is not over. Their grandchildren still remember.');
  try{var w=S.wn&&S.wn.own&&S.wn.own.slice().sort(function(a,b){return (b.atk||0)-(a.atk||0);})[0];if(w)L.push('Your '+w.n+' hangs in '+(kids.length?'your descendants’ home':'a shrine')+', and no one has used it since.');}catch(e){}
  if(S.rank==='kage')L.push('Your face is carved into the stone above the village.');
  L.push(sc>=900?'You are a legend. Even enemy villages teach their children your name.':sc>=500?'Your village remembers you as one of its great shinobi.':sc>=250?(S.ot&&S.ot.a?'A few people still remember you. The rest of the world has mostly forgotten.':'Your clan remembers you. The rest of the world has mostly forgotten.'):'Only your family remembers you now.');
  return L;}
var _ejRec=typeof lgRecord==='function'?lgRecord:null;
if(_ejRec){lgRecord=function(){var g=lgS(),first=!g.hof,ep=null;if(S&&!S.alive&&first){try{ep=ejEpilogue();}catch(e){if(window.SL_DEBUG)throw e;}}
  var r=_ejRec.apply(this,arguments);
  if(r&&ep){r.r.ep=ep;try{var L2=lgHof();if(L2[0]&&L2[0].id===r.r.id){L2[0].ep=ep;localStorage.setItem(LG_HOF_KEY,JSON.stringify(L2));}}catch(e){}ep.forEach(function(t,i){log(t,'info');});}
  return r;};}
function ejEpModal(id){var r=lgHof().filter(function(x){return x.id===id;})[0];if(!r||!r.ep)return;modalOn=false;
  queueModal({title:'⏳ '+r.n+' · 50 years later',text:r.ep.join('\n\n'),choices:[{text:'Back',fn:function(){lgHofModal();}}]});}
var _ejMenu=menu;menu=function(){var r=_ejMenu.apply(this,arguments);var cl=$('m-close');
  if(S&&cl&&cl.insertAdjacentHTML&&!$('m-cm')){cl.insertAdjacentHTML('beforebegin','<button class="btn" id="m-cm">🎬 Canon moments</button>');var b=$('m-cm');if(b)b.onclick=function(){$('menu').classList.remove('on');ejCmModal();};}
  return r;};
window.EJ={CM:EJ_CM,status:ejStatus,modal:ejCmModal,epilogue:ejEpilogue,epModal:ejEpModal};
