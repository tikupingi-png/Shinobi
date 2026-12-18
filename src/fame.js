/* ---------- fame.js (v0.5.54): your name, what people call you, and how they react ----------
   Tiku: "more of a story vibe with other character reactions. If I'm a real genius and Jōnin at 12, people think it's crazy;
   oh, he's a war hero..." Ideas 17-26 from the Dec 18 list, all approved.
   - Part 1 (v0.5.54): reputation titles (Prodigy, War Hero, Monster, Merciful, Clan Pride...) worked out from what you did, a
     respect and a fear meter, a 🏷️ "Your name" card on the People tab, and NPC dialogue that mentions your titles.
   State (lazy, old saves fine): S.fm={v,who,ra:{rank:age},sn:{snapshot},ms:{key:year},sp:{canonId:year},gos:[{y,t}],hl:[{y,t}],rx:[{y,t,k}],fans}
   Prefix fm*, api window.FM. */
var FM_RAGE={genin:6,chunin:10,jonin:13,anbu:13,kage:25}; // reaching a rank at or below this age = prodigy
var FM_NORM={genin:8,chunin:13,jonin:18,anbu:18,kage:35};
var FM_RLAB={genin:'Genin',chunin:'Chūnin',spjonin:'Special Jōnin',jonin:'Jōnin',anbu:'ANBU',kage:'Kage'};
var FM_NUM=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen','twenty'];
function fmAgeW(a){return FM_NUM[a]||String(a);}
function fmS(){if(!S)return null;var f=S.fm;if(!f||typeof f!=='object'||Array.isArray(f))f=S.fm={};f.v=1;
  ['ra','ms','sp'].forEach(function(k){if(!f[k]||typeof f[k]!=='object'||Array.isArray(f[k]))f[k]={};});
  ['gos','hl','rx'].forEach(function(k){if(!Array.isArray(f[k]))f[k]=[];});f.fans=f.fans||0;
  var who=String(S.name)+'|'+S.by;if(f.who!==who||!f.sn){f.who=who;fmRaFromLog(f);f.sn=fmSnap();}return f;}
/* old saves: rebuild the age you reached each rank from the life log */
function fmRaFromLog(f){try{(S.log||[]).forEach(function(e){var m=/You are now (Genin|Chūnin|Special Jōnin|Jōnin)!/.exec(e.t||'');if(!m)return;var r={'Genin':'genin','Chūnin':'chunin','Special Jōnin':'spjonin','Jōnin':'jonin'}[m[1]];if(f.ra[r]==null)f.ra[r]=e.a;});
  if(S.rank==='kage'&&f.ra.kage==null&&(S.log||[]).some(function(e){return /You are now/.test(e.t||'')&&e.a===S.age;}))f.ra.kage=S.age;}catch(e){}}
function fmSnap(){var k=S.ks||{};return {rank:S.rank,anbu:!!S.anbu,lv:S.level||1,kills:(k.kills||0),mercy:k.mercy||0,crimes:k.crimes||0,mk:!!S.mk,
  titles:(S.titles||[]).slice(),past:(S.wy&&S.wy.past||[]).length,head:fmHead(),sw:!!(S.sw&&S.sw.have),grief:S.griefY||0,wars:S.wy?Object.keys(S.wy.a||{}).length:0,jin:!!S.jin};}
function fmHead(){try{return typeof khIsHead==='function'&&khIsHead();}catch(e){return false;}}
function fmHas(re){return (S.titles||[]).some(function(t){return re.test(t);});}
function fmPast(){return S.wy&&Array.isArray(S.wy.past)?S.wy.past:[];}
function fmProdigy(){var f=fmS(),best=null;Object.keys(FM_RAGE).forEach(function(r){var a=f.ra[r];if(a!=null&&a<=FM_RAGE[r]&&(!best||FM_NORM[r]-a>best.gap))best={r:r,a:a,gap:FM_NORM[r]-a};});return best;}
function fmParents(){return (S.family||[]).filter(function(x){return /Mother|Father/.test(x.role)&&!x.sib;});}
/* ----- respect and fear (0-100) ----- */
function fmFear(){var k=S.ks||{},v=(k.kills||0)*2+(k.crimes||0)*12-(k.mercy||0)+(S.mk?10:0)+(S.jin?10:0);
  if(fmHas(/^Kage-slayer/))v+=20;if(fmHas(/cruelty/))v+=20;if(S.rank==='anbu'||S.anbu)v+=5;return clamp(Math.round(v),0,100);}
function fmRespect(){var v=(S.rep||0)*0.55+(RANK_IDX[S.rank]||0)*6+(S.level||1)/3;fmPast().forEach(function(a){if(a.medal)v+=8;});if(fmProdigy())v+=8;if(fmHas(/^Kage-slayer/))v+=10;
  if((S.ks&&S.ks.crimes)>=2)v-=15;return clamp(Math.round(v),0,100);}
function fmFame(){return Math.max(fmRespect(),fmFear());}
var FM_FEAR_LAB=[[80,'People cross the street when they see you. Children are told your name to make them behave.'],[60,'Children run when you walk by. Conversations stop when you enter a room.'],
  [40,'People are careful around you. Nobody wants to be on your bad side.'],[20,'Some people lower their eyes when you pass.'],[0,'Nobody is afraid of you.']];
var FM_RESP_LAB=[[85,'A living legend. Your name is spoken with awe in every village.'],[65,'The village looks up to you.'],[45,'People know your name and trust you.'],[25,'A few people know who you are.'],[0,'Nobody knows your name yet.']];
function fmLab(L,v){for(var i=0;i<L.length;i++)if(v>=L[i][0])return L[i][1];return '';}
/* ----- reputation titles (computed from what you did) ----- */
var FM_TAGS=[
 {id:'kage',e:'🏛️',n:function(){return (VILLAGES[S.village]||{}).kage||'Kage';},d:'You lead the village.',t:function(){return S.rank==='kage';}},
 {id:'prodigy',e:'🌟',n:'Prodigy',d:function(){var p=fmProdigy();return FM_RLAB[p.r]+' at '+p.a+'. Most shinobi get there at '+FM_NORM[p.r]+' or later.';},t:function(){return !!fmProdigy();}},
 {id:'hero',e:'🎖️',n:'War Hero',d:function(){var m=fmPast().filter(function(a){return a.medal;});return m.length?m.map(function(a){return a.medal;}).join(' · '):'You fought hard and won.';},
   t:function(){return fmPast().some(function(a){return a.medal||(a.out==='victory'&&a.me&&(a.me.kill||0)>=3);});}},
 {id:'slayer',e:'👑',n:'Kage-slayer',d:function(){return (S.titles||[]).filter(function(t){return /^Kage-slayer/.test(t);}).join(' · ');},t:function(){return fmHas(/^Kage-slayer/);}},
 {id:'legend',e:'🐉',n:'Legend',d:'Among the strongest shinobi alive.',t:function(){return (S.level||1)>=80;}},
 {id:'head',e:'🏯',n:'Clan Head',d:function(){return 'You lead the '+(CLAN[S.clan]||{}).name+' clan.';},t:fmHead},
 {id:'sword',e:'🗡️',n:'Swordsman of the Mist',d:'One of the Seven.',t:function(){return !!(S.sw&&S.sw.have);}},
 {id:'jin',e:'🦊',n:'Jinchūriki',d:'A tailed beast lives inside you. People whisper.',t:function(){return !!S.jin;}},
 {id:'eyes',e:'👁️',n:'Cursed Eyes',d:'Your Mangekyō makes people nervous.',t:function(){return !!S.mk;}},
 {id:'monster',e:'👹',n:'Monster',d:'Too much blood. People fear you more than they respect you.',t:function(){return fmFear()>=70||((S.ks&&S.ks.crimes)||0)>=2||fmHas(/cruelty/);}},
 {id:'merciful',e:'🕊️',n:'Merciful',d:'You spare those you beat. Even enemies know it.',t:function(){var k=S.ks||{};return (k.mercy||0)>=5&&(k.mercy||0)>(k.kills||0);}},
 {id:'veteran',e:'⚔️',n:'Veteran',d:function(){return 'You lived through '+fmPast().length+' wars.';},t:function(){return fmPast().length>=2&&S.age>=20;}},
 {id:'beloved',e:'💖',n:'Beloved',d:'The whole village loves you.',t:function(){return (S.rep||0)>=90&&fmFear()<60;}},
 {id:'pride',e:'🏯',n:'Clan Pride',d:function(){return 'The '+(CLAN[S.clan]||{}).name+' clan is proud of you.';},t:function(){return S.clan!=='clanless'&&(S.rel&&S.rel[S.clan]||0)>=60&&S.age>=12&&!fmHead();}},
 {id:'shame',e:'🥀',n:'Clan Disgrace',d:'Your clan is ashamed of you.',t:function(){return S.clan!=='clanless'&&(S.rel&&S.rel[S.clan]||0)<=-30;}},
 {id:'orphan',e:'🕯️',n:'Orphan',d:'Both your parents are gone.',t:function(){var p=fmParents();return p.length>=2&&p.every(function(x){return !x.alive;})&&S.age<=25;}},
 {id:'fans',e:'🧒',n:'Academy Idol',d:function(){return fmS().fans+' Academy kids look up to you.';},t:function(){return fmS().fans>=3&&fmFear()<60;}},
 {id:'nobody',e:'👤',n:'Nobody',d:'Nobody knows your name yet. Give them a reason.',t:function(){return (S.rep||0)<10&&S.age>16&&S.rank!=='kage';}}];
function fmV(x){return typeof x==='function'?x():x;}
function fmTags(){if(!S)return [];fmS();return FM_TAGS.filter(function(t){try{return t.t();}catch(e){return false;}}).map(function(t){return {id:t.id,e:t.e,n:fmV(t.n),d:fmV(t.d)};});}
function fmHasTag(id){return fmTags().some(function(t){return t.id===id;});}
/* ----- People tab card + modal ----- */
function fmMeter(lab,v,col){return '<div class="bar">'+lab+' <b style="color:var(--text)">'+v+'</b><div class="tr"><div class="fi" style="width:'+v+'%;background:'+col+'"></div></div></div>';}
function fmChips(tags){return tags.length?tags.map(function(t){return '<span class="chip" title="'+esc(t.d)+'">'+t.e+' '+esc(t.n)+'</span>';}).join(' '):'<span class="muted">No titles yet.</span>';}
function fmCard(){if(!S||S.age<6)return '';var f=fmS(),tags=fmTags(),r=fmRespect(),fe=fmFear(),last=f.gos.slice(-1)[0];
  return '<div class="card" id="fm-card"><b>🏷️ Your name</b> <span class="muted">· what people call you</span><div style="margin:6px 0">'+fmChips(tags)+'</div>'+
    fmMeter('🙇 Respect',r,'var(--gold)')+fmMeter('😨 Fear',fe,'var(--bad)')+'<div class="muted">'+esc(fmLab(FM_RESP_LAB,r))+(fe>=20?' '+esc(fmLab(FM_FEAR_LAB,fe)):'')+'</div>'+
    (last?'<div class="muted" style="margin-top:4px">💬 '+esc(last.t)+'</div>':'')+'<button class="btn" data-a="fm" data-g="">📖 What people say about you</button></div>';}
function fmModal(){var f=fmS(),tags=fmTags(),h='';
  h+='<div class="card">'+(tags.length?tags.map(function(t){return '<div><b>'+t.e+' '+esc(t.n)+'</b> <span class="muted">'+esc(t.d)+'</span></div>';}).join(''):'<span class="muted">No titles yet. Do something worth talking about.</span>')+'</div>';
  h+=fmMeter('🙇 Respect',fmRespect(),'var(--gold)')+fmMeter('😨 Fear',fmFear(),'var(--bad)');
  function sec(t,L){if(!L.length)return;h+='<h4>'+t+'</h4>'+L.slice(-12).reverse().map(function(x){return '<div class="muted" style="margin-bottom:4px"><b>'+x.y+'</b> · '+esc(x.t)+'</div>';}).join('');}
  sec('💬 Reactions',f.rx);sec('📰 Headlines about you',f.hl);sec('🗣️ Village gossip',f.gos);
  queueModal({title:'🏷️ Your name',tag:S.name+(surname()?' '+surname():''),html:h,choices:[{text:'Close'}]});}
if(typeof treeAction==='function'){var _fmTA=treeAction;treeAction=function(a,g){if(a==='fm'){fmModal();return;}return _fmTA.apply(this,arguments);};}
if(typeof peopleTab==='function'){var _fmPT=peopleTab;peopleTab=function(){var h=_fmPT.apply(this,arguments);try{var c=fmCard();if(c){var i=h.indexOf('<h3>');h=i>=0?h.slice(0,i)+c+h.slice(i):h+c;}}catch(e){if(window.SL_DEBUG)throw e;}return h;};}
/* ----- NPCs mention your titles when they talk ----- */
var FM_TALK={
 prodigy:function(){var p=fmProdigy();return [FM_RLAB[p.r]+' at '+fmAgeW(p.a)+'. People still don’t believe it.','At your age I was still learning to throw a kunai straight.','They call you a genius. Don’t let them burn you out.'];},
 hero:['They tell stories about you at the front.','The soldiers you saved still drink to your name.','A war hero, talking to me. Imagine that.'],
 slayer:['You killed a Kage. I don’t know whether to bow or run.','Half the world wants your head now, you know that?'],
 legend:['They say there are maybe five people alive who could stand against you.'],
 monster:['P-please… I didn’t mean to stare.','People say things about you. I don’t believe them. Mostly.','Is it true what they say? About the bodies?'],
 merciful:['I heard you let that one live. Not many would.','Your mercy is famous, you know. Even enemies trust your word.'],
 veteran:['You’ve seen more wars than most of us have seen birthdays.'],
 beloved:['Everyone loves you. It must be exhausting.','My mother keeps your picture from the newspaper.'],
 pride:['Your clan won’t stop talking about you.'],shame:['Your clan… they don’t say your name at dinner anymore.'],
 orphan:['Your parents would be proud of you. I mean that.'],fans:['My little cousin wants to be you when he grows up.'],
 eyes:['Your eyes… could you not look at me like that?'],jin:['Is it true? The beast inside you… can it hear us?'],nobody:['Sorry, have we met?']};
if(typeof dgContext==='function'){var _fmDG=dgContext;dgContext=function(who,n,kind){var L=_fmDG.apply(this,arguments);try{fmTags().forEach(function(t){var p=FM_TALK[t.id];if(!p)return;p=typeof p==='function'?p():p;L.push(pickA(p));});
  var fe=fmFear();if(fe>=60&&!(kind==='f'))L.push('…Sorry. You just scare me a little.');}catch(e){if(window.SL_DEBUG)throw e;}return L;};}
var _fmNew=newLife;newLife=function(){var r=_fmNew.apply(this,arguments);try{if(S){S.fm=null;fmS();}}catch(e){if(window.SL_DEBUG)throw e;}return r;};
var _fmProm=promote;promote=function(r){var a=S&&S.age;var x=_fmProm.apply(this,arguments);try{if(S&&S.rank===r){var f=fmS();if(f.ra[r]==null)f.ra[r]=a;}}catch(e){if(window.SL_DEBUG)throw e;}return x;};
window.FM={ensure:fmS,tags:fmTags,fear:fmFear,respect:fmRespect,card:fmCard,modal:fmModal,prodigy:fmProdigy};
