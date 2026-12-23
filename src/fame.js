/* ---------- fame.js (v0.5.54): your name, what people call you, and how they react ----------
   Tiku: "more of a story vibe with other character reactions. If I'm a real genius and Jōnin at 12, people think it's crazy;
   oh, he's a war hero..." Ideas 17-26 from the Dec 18 list, all approved.
   - Part 4 (v0.5.65): canon characters notice when you surpass them, 📰 headlines about you.
   - Part 3 (v0.5.62): village gossip, Academy kids, family/clan through the year, enemies who know your name.
   - Part 2 (v0.5.59): milestone reactions, family/clan pride or shame, inner thoughts (see below).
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
  var who=String(S.name)+'|'+S.by;if(f.who!==who||!f.sn){f.who=who;fmRaFromLog(f);f.sn=fmSnap();f.cy=f.sn.crimes;}return f;}
/* old saves: rebuild the age you reached each rank from the life log */
function fmRaFromLog(f){try{(S.log||[]).forEach(function(e){var m=/You are now (Genin|Chūnin|Special Jōnin|Jōnin)!/.exec(e.t||'');if(!m)return;var r={'Genin':'genin','Chūnin':'chunin','Special Jōnin':'spjonin','Jōnin':'jonin'}[m[1]];if(f.ra[r]==null)f.ra[r]=e.a;});
  if(S.rank==='kage'&&f.ra.kage==null&&(S.log||[]).some(function(e){return /You are now/.test(e.t||'')&&e.a===S.age;}))f.ra.kage=S.age;}catch(e){}}
function fmSnap(){var k=S.ks||{};return {rank:S.rank,anbu:!!S.anbu,lv:S.level||1,kills:(k.kills||0),mercy:k.mercy||0,crimes:k.crimes||0,mk:!!S.mk,
  titles:(S.titles||[]).slice(),past:(S.wy&&S.wy.past||[]).length,head:fmHead(),sw:!!(S.sw&&S.sw.have),grief:S.griefY||0,wars:S.wy?Object.keys(S.wy.a||{}).length:0,jin:fmJin()};}
function fmJin(){return !!(S.jin&&!(window.BEAST&&BEAST.hidden()));}
function fmHead(){try{return typeof khIsHead==='function'&&khIsHead();}catch(e){return false;}}
function fmHas(re){return (S.titles||[]).some(function(t){return re.test(t);});}
function fmPast(){return S.wy&&Array.isArray(S.wy.past)?S.wy.past:[];}
function fmProdigy(){var f=fmS(),best=null;Object.keys(FM_RAGE).forEach(function(r){var a=f.ra[r];if(a!=null&&a<=FM_RAGE[r]&&(!best||FM_NORM[r]-a>best.gap))best={r:r,a:a,gap:FM_NORM[r]-a};});return best;}
function fmParents(){return (S.family||[]).filter(function(x){return /Mother|Father/.test(x.role)&&!x.sib;});}
/* ----- respect and fear (0-100) ----- */
function fmFear(){var k=S.ks||{},v=(k.kills||0)*2+(k.crimes||0)*12-(k.mercy||0)+(S.mk?10:0)+(fmJin()?10:0);
  if(fmHas(/^Kage-slayer/))v+=20;if(fmHas(/cruelty/))v+=20;if(S.rank==='anbu'||S.anbu)v+=5;return clamp(Math.round(v),0,100);}
function fmRespect(){var v=(S.rep||0)*0.5+(RANK_IDX[S.rank]||0)*4+(S.level||1)/5;fmPast().forEach(function(a){if(a.medal)v+=8;});if(fmProdigy())v+=8;if(fmHas(/^Kage-slayer/))v+=10;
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
 {id:'jin',e:'🦊',n:'Jinchūriki',d:'A tailed beast lives inside you. People whisper.',t:fmJin},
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

/* ===== Part 2 (v0.5.59): milestone reactions (18), family and clan pride or shame (23), inner thoughts (25) =====
   When something big happens (a promotion, a prodigy rank, becoming Kage, a war ending, killing a Kage, a war crime, a Mangekyō,
   10/30/60 kills, level 80, clan head, a Swordsman's blade) 3 to 5 people react in their own voice: a friend, family, a rival, an elder,
   an enemy who heard the news, an Academy kid. Your character adds a 💭 thought. Family and clan pride or shame moves clan relations
   and happiness. Checked after each year and right after a promotion. */
var FM_GREAT=['village_konoha','village_suna','village_kiri','village_kumo','village_iwa'];
var FM_LINES={
 prodigy:{friend:['{Rank} at {age}?! You’re insane. I’m so proud of you.','We started the Academy together and now you’re a {rank}. I can’t keep up, and I don’t even care. Congratulations!'],
  rival:['{Rank} at {age}… Tch. Don’t think this means you’ve won.','Everyone keeps saying "genius". I’ll catch up. Watch me.','It should have been me.'],
  elder:['A {rank} at {age}. I have seen this before. Some of them burned brightest and shortest.','Too young. Talent like that draws enemies. Someone should watch over this one.'],
  parent:['My child. A {rank} at {age}. I… I need to sit down.','I told everyone at the market. Twice.'],sib:['Great. Now I’ll be "the other one" forever.','A {rank} at {age}. Mum won’t stop crying. Happy tears. Mostly.'],
  enemy:['A {vs} {rank} at {age}? Write the name down. This one will be trouble.','Our spies report a child {rank} in {v}. Find out everything about {me}.'],
  kid:['Is it true you became a {rank} at {age}?! I’m going to do it even younger!','Can you sign my headband? Please?']},
 rank:{friend:['A {rank}! We’re celebrating tonight, no excuses.','Finally! It suits you.'],rival:['Hmph. I’ll be a {rank} next year.','Congratulations. I mean it. Mostly.'],
  elder:['Responsibility comes with that rank. Remember it.','Good. Now the real work starts.'],parent:['We always knew you could do it.','Your grandparents would have cried.'],sib:['Show-off. …Congratulations.'],
  enemy:['Another {vs} {rank}: {me}. Note it.'],kid:['Wow, a real {rank}!']},
 kage:{friend:['Lord {kt}… I’m never calling you that. Okay, maybe once.','You did it. You really did it.'],rival:['{Kt}. Fine. Then I’ll be the one who keeps you honest.'],
  elder:['The hat is heavy. It will crush you if you let it.','The council will test you in your first year. Be ready.'],parent:['My child is the {kt}. Somebody pinch me.'],sib:['My sibling is the {kt}. I’m never paying for a drink again.'],
  enemy:['{v} has a new {kt}. Test their borders before they settle in.','The new {kt} of {v}… Dangerous or foolish? We will find out.'],kid:['The {kt} waved at me! THE {kt}!']},
 war_win:{friend:['We won. And you’re alive. That’s all I care about.','They’re calling you a hero in the bars, you know.'],rival:['You did well out there. I won’t say it twice.'],
  elder:['Victory. Now comes the hard part: keeping the peace you bled for.'],parent:['You came home. You came home.','I prayed every night of {war}.'],sib:['You’re back! I kept your room exactly how you left it. Messy.'],
  enemy:['{v} won {war}. We will remember the names of those who beat us. {Me} first.'],kid:['Did you really fight in {war}? What was it like?']},
 war_loss:{friend:['We lost. But you came back. That has to count for something.'],rival:['Don’t you dare blame yourself. Blame me if it helps.'],
  elder:['Defeat teaches what victory never could. Learn it.'],parent:['Come inside. You don’t have to talk about it.'],sib:['Everyone says it wasn’t your fault. I say it too.'],
  enemy:['{v} is beaten. Their fighters will want revenge. Watch {me}.'],kid:['Are they going to come here? The enemy?']},
 war_peace:{friend:['It’s over. It’s really over.'],elder:['Peace. Fragile as rice paper. Guard it.'],parent:['No more lists of the dead. Thank the gods.'],sib:['Can we go to the festival now? It’s finally allowed again.'],
  enemy:['A peace with {v}. For now.'],kid:['Does peace mean my dad comes home?']},
 slayer:{friend:['You killed a KAGE. I don’t even… are you okay?'],rival:['A Kage… I can’t catch you anymore, can I.'],
  elder:['You have killed a Kage. Every village in the world now knows your face. Never sleep in the same place twice.'],parent:['They say you killed a Kage. Are you hurt? Tell me you’re not hurt.'],sib:['My sibling killed a Kage. Nobody at the Academy believes me.'],
  enemy:['Whoever killed our Kage, {me} of {v}, is now worth more than a castle. Find them.','Our Kage is dead. {Me} of {v}. Say the name and spit.'],kid:['You beat a KAGE?! Like… a real one?']},
 crime:{friend:['I heard what happened. Tell me it’s not true.','I don’t know who you are anymore.'],rival:['Even I wouldn’t have done that.'],
  elder:['There are lines a shinobi does not cross. You crossed them.','The clan will carry this shame for a generation.'],parent:['I don’t care what they say. You’re still my child. …Aren’t you?'],sib:['People spit at our door now. Did you know that?'],
  enemy:['{Me} of {v}. A butcher. If we capture them, there will be no trial.'],kid:['My mum says I’m not allowed to talk to you anymore.']},
 mk:{friend:['Your eyes… what happened to you? Who did you lose?'],rival:['Those eyes. So that’s what it costs.'],
  elder:['The Mangekyō is born of grief. Do not let it become your whole self.'],parent:['Your eyes have changed. Come here. Let me hold you.'],sib:['Your eyes scare me a little. Sorry. They do.'],
  enemy:['Another Mangekyō in {v}. The world is getting darker.'],kid:['Whoa, your eyes look like a pinwheel!']},
 kills:{friend:['You’ve changed. You’re quieter. Do you want to talk?'],rival:['They say you’ve killed {k}. I stopped counting mine.'],
  elder:['{K} lives. Do you remember their faces? You should.'],parent:['You don’t sleep anymore, do you? I hear you at night.'],sib:['The kids at the Academy ask me how many you’ve killed. I tell them I don’t know.'],
  enemy:['{Me} of {v}: {k} of ours dead. Approach only in groups.'],kid:['R-run! It’s {me}!']},
 legend:{friend:['People say you’re one of the strongest alive. I still remember you falling off the training post.'],rival:['I’ve accepted it. You’re stronger than me. …For now.'],
  elder:['I have lived long enough to see a legend made. Don’t waste it.'],parent:['Strongest in the land, and you still forget to visit your parents.'],sib:['Everyone wants to meet you. Everyone. I’m charging a fee now.'],
  enemy:['Do not fight {me} of {v} alone. That is an order.'],kid:['When I grow up I’m going to be as strong as {me}!']},
 head:{friend:['The head of the {clan} clan! Will you still eat ramen with me?'],rival:['Clan head. Let’s see how long you last.'],
  elder:['The clan is yours now. So are its debts and its enemies.'],parent:['Our ancestors are watching. Make them proud.'],sib:['I’ll be your adviser. Unpaid. For now.'],
  enemy:['The {clan} have a new head. Test them.'],kid:['Are you the boss of the whole clan?']},
 sword:{friend:['A Swordsman of the Mist! Show me the sword! …From a distance.'],rival:['Don’t let that sword decide who you are.'],
  elder:['The blade has outlived every owner. Remember that.'],parent:['A sword like that… Promise me you’ll put it down sometimes.'],sib:['Can I hold it? No? Fine.'],
  enemy:['One of the Seven Swords has a new owner: {me}. Update the bingo book.'],kid:['Can I hold it? Please? Just once?']}};
var FM_THINK={prodigy:['Everyone is staring. I wish they’d stop. …No, I don’t.','{Rank} at {age}. Why does it feel so lonely up here?','Faster. I have to keep going faster.'],
 rank:['One step closer.','It’s heavier than I thought.'],kage:['Every life in this village is mine to protect now. Every single one.','I wanted this hat my whole life. Now I’m scared of it.'],
 war_win:['We won. Why does it feel like this?','I keep counting the names on the stone.'],war_loss:['I could have done more. I should have done more.'],war_peace:['Peace. I almost forgot what quiet sounds like.'],
 slayer:['Their Kage looked at me before the end. I won’t forget that face.'],crime:['It was an order. It was war. …It was me.','I washed my hands three times. It didn’t help.'],
 mk:['The world looks so clear now. And so empty.'],kills:['I don’t remember all their faces anymore. That scares me more than anything.'],
 legend:['Who is left who could stop me, if I ever went wrong?'],head:['The whole clan is watching me. So are my ancestors.'],sword:['The sword is quiet. It’s waiting for me to prove myself.'],
 firstkill:['My hands won’t stop shaking.','They probably had a family. I didn’t ask.','It was so fast. Why was it so fast?'],
 grief:['I keep setting one plate too many at dinner.','I never said what I should have said.','Everyone says it gets easier. When?'],
 warstart:['War. Everyone I love is in danger now.','Will I come home from this one?','I’m scared. I can’t let anyone see it.']};
var FM_TITLE={prodigy:'🌟 {Rank} at {age}',rank:'🎖️ {Rank}',kage:'🏛️ The new {kt}',war_win:'🏆 {War} is won',war_loss:'💀 {War} is lost',war_peace:'🕊️ {War} is over',
 slayer:'👑 Kage-slayer',crime:'🩸 What you did',mk:'👁️ Your eyes changed',kills:'🗡️ {K} kills',legend:'🐉 A legend',head:'🏯 Head of the {clan} clan',sword:'🗡️ Swordsman of the Mist'};
var FM_GOOD={prodigy:1,rank:1,kage:1,war_win:1,slayer:1,legend:1,head:1,sword:1},FM_BAD={crime:1,kills:1};
function fmFirst(){return String(S.name||'').split(' ')[0];}
function fmCap(x){x=String(x);return x.charAt(0).toUpperCase()+x.slice(1);}
function fmFill(t,d){return String(t).replace(/\{(\w+)\}/g,function(_,k){var lk=k.toLowerCase(),v=d[lk];if(v==null)return '';v=String(v);return k!==lk?fmCap(v):v;});}
function fmGen(f,key,sex){
  if(f[key]&&f[key].cid&&!fmAlive(f[key].cid))delete f[key];
  if(!f[key]){
    var usedIds=(S.family||[]).map(function(x){return x.charId;}).filter(Boolean);
    ['fr','rv','el','kd','kd2'].forEach(function(k){if(f[k]&&f[k].cid)usedIds.push(f[k].cid);});
    var cc=null;
    if(typeof pickCanon==='function'&&S.village&&S.village!=='village_none'){
      if(key==='el'){
        cc=(S.clan!=='clanless'?pickCanon({village:S.village,clan:S.clan,minAge:35,allowKage:false,excludeIds:usedIds}):null)
          ||pickCanon({village:S.village,minAge:35,allowKage:false,excludeIds:usedIds})
          ||pickCanon({village:S.village,minAge:25,allowKage:false,excludeIds:usedIds});
      }else if(key==='kd'||key==='kd2'){
        cc=pickCanon({village:S.village,minAge:5,maxAge:14,allowKage:false,excludeIds:usedIds})
          ||pickCanon({village:S.village,minAge:5,maxAge:20,allowKage:false,excludeIds:usedIds});
      }else{
        cc=pickCanon({village:S.village,minAge:12,maxAge:65,allowKage:false,excludeIds:usedIds});
      }
    }
    if(cc){f[key]={n:cc.name,s:typeof sexOf==='function'?sexOf(cc):'m',cid:cc.id};}
    else{
      var sx=sex||(R()<0.5?'m':'f'),used={},nm;(S.family||[]).forEach(function(x){used[String(x.name||'').split(' ')[0]]=1;});['fr','rv','el','kd','kd2'].forEach(function(k){if(f[k]&&f[k].n)used[f[k].n]=1;});used[fmFirst()]=1;
      for(var i=0;i<8;i++){nm=nameFor(sx);if(!used[nm])break;}f[key]={n:nm,s:sx};
    }
  }return f[key].n;}
function fmFoeV(){try{if(window.WT&&WT.wars().length){var w=WT.wars()[0];if(w.fronts&&w.fronts.length)return pickA(w.fronts);}}catch(e){}var L=FM_GREAT.filter(function(v){return v!==S.village;});return pickA(L);}
function fmAlive(id){if(!id||!CHAR[id])return false;if(typeof canonAlive==='function'&&!canonAlive(id,curYear()))return false;
  if(S.killed&&S.killed[id]!=null)return false;if(S.passed&&S.passed[id])return false;var n=S.npc&&S.npc[id];if(n&&(n.dead||n.died||n.alive===false))return false;
  if((S.family||[]).some(function(m){return m&&(m.id===id||m.cid===id)&&(m.dead||m.alive===false);}))return false;return true;}
/* resolve a village id from an id, display name or short name (e.g. 'Amegakure', 'Rain', 'village_ame') */
function fmVid(x){if(!x)return null;x=String(x);if(VILLAGES[x])return x;var lx=x.toLowerCase(),r=null;Object.keys(VILLAGES).forEach(function(k){var V=VILLAGES[k]||{};if(!r&&(String(V.n||'').toLowerCase()===lx||String(V.s||'').toLowerCase()===lx))r=k;});return r;}
/* the actual enemy village of a war milestone */
function fmWarFoe(m){if(!m)return null;var c=[].concat(m.foe||[],m.fr||[]);for(var i=0;i<c.length;i++){var v=fmVid(c[i]);if(v&&v!==S.village)return v;}
  var t=String(m.war||'')+' '+String(m.title||'');var hit=null;Object.keys(VILLAGES).forEach(function(k){var V=VILLAGES[k]||{};if(!hit&&k!==S.village&&V.n&&t.toLowerCase().indexOf(String(V.n).toLowerCase())>=0)hit=k;});return hit;}
function fmSpeakers(m){var f=fmS(),L={},cl=CLAN[S.clan]||{},kids=0;
  var fr=Object.keys(S.npc||{}).filter(function(id){var n=S.npc[id];return fmAlive(id)&&standing(n)==='good'&&!n.dead;}).sort(function(a,b){return S.npc[b].rel-S.npc[a].rel;})[0];
  if(fr)L.friend={n:CHAR[fr].name,w:'friend',cid:fr};
  else{var tm=S.team&&(S.team.mates||[]).filter(function(x){return !x.dead&&(!x.canon||fmAlive(x.id));})[0];L.friend=tm?{n:tm.name,w:'teammate',cid:tm.canon?tm.id:null}:{n:fmGen(f,'fr'),w:'friend from the Academy'};}
  var rv=(S.rivals||[]).filter(function(x){return !x.done&&!x.dead&&!(x.id&&CHAR[x.id]&&!fmAlive(x.id))&&!(S.killed&&x.id&&S.killed[x.id]!=null);})[0];
  if(rv)L.rival={n:rv.name,w:'your rival'+(rv.v&&rv.v!==S.village?' from '+vname(rv.v):'')};
  else{var en=Object.keys(S.npc||{}).filter(function(id){return fmAlive(id)&&standing(S.npc[id])==='bad';})[0];L.rival=en?{n:CHAR[en].name,w:'rival',cid:en}:{n:fmGen(f,'rv'),w:'your old Academy rival'};}
  var k=null;try{k=wyKage();}catch(e){}
  if(S.clan!=='clanless'&&!fmHead()){var elN=fmGen(f,'el');L.elder={n:(f.el&&f.el.cid)?elN:('Elder '+elN),w:'elder of the '+cl.name+' clan',cid:f.el&&f.el.cid};}else if(k&&!k.me&&k.n&&!(k.cid&&!fmAlive(k.cid))&&!(k.id&&CHAR[k.id]&&!fmAlive(k.id)))L.elder={n:k.n,w:'the '+k.t};else L.elder={n:fmGen(f,'el'),w:'village elder',cid:f.el&&f.el.cid};
  var par=(S.family||[]).filter(function(x){return x.alive&&!x.dead&&!x.sib&&/Mother|Father/.test(x.role);}),sib=(S.family||[]).filter(function(x){return x.alive&&!x.dead&&x.sib&&x.age>=5;});
  if(par.length){var p=pickA(par);L.family={n:p.name,w:'your '+p.role.toLowerCase(),r:'parent',fam:p};}else if(sib.length){var s2=pickA(sib);L.family={n:s2.name,w:'your '+s2.role.toLowerCase(),r:'sib',fam:s2};}
  var fv=fmWarFoe(m)||fmFoeV(),vs=(VILLAGES[fv]||{}).s||vname(fv);
  var ec=typeof pickCanon==='function'?(pickCanon({village:fv,minTier:'B',minAge:16,allowKage:false})||pickCanon({village:fv,minAge:14,allowKage:false})):null;
  L.enemy=ec?{n:ec.name,w:'in '+vname(fv),cid:ec.id}:{n:pickA(['A '+vs+' Jōnin','A '+vs+' spy report','A '+vs+' commander','A '+vs+' ANBU captain']),w:'in '+vname(fv)};
  L.kid={n:fmGen(f,'kd'),w:'Academy student, age '+ri(7,10)};return L;}
function fmData(m){var kt=(VILLAGES[S.village]||{}).kage||'Kage';return {age:fmAgeW(m.age!=null?m.age:S.age),rank:m.rank||'',kt:kt,v:vname(S.village),vs:(VILLAGES[S.village]||{}).s||vname(S.village),me:fmFirst(),war:m.war||'the war',k:m.k||0,clan:(CLAN[S.clan]||{}).name||''};}
function fmVoices(m){var sp=fmSpeakers(m),T=FM_LINES[m.t]||{},d=fmData(m),out=[],order=['friend','family','rival','elder','enemy','kid'],want=ri(3,5);
  var opt=order.slice(2).filter(function(r){return sp[r]&&T[r];});for(var i=opt.length-1;i>0;i--){var j=Math.floor(R()*(i+1)),x=opt[i];opt[i]=opt[j];opt[j]=x;}
  var roles=['friend','family'].filter(function(r){return sp[r]&&(r!=='family'||T[sp.family.r]);}).concat(opt).slice(0,want);
  if(m.t==='kills'&&fmFear()>=60&&roles.indexOf('kid')<0&&sp.kid)roles[roles.length-1]='kid';
  roles.forEach(function(r){var s=sp[r],pool=r==='family'?T[s.r]:T[r];if(!pool)return;var line=pickA(pool);
    if(s.cid&&typeof dgPers==='function'&&R()<0.4&&r!=='enemy'){var st=FM_GOOD[m.t]?'good':FM_BAD[m.t]?'bad':'neutral';try{line=line+' '+pickA(DG_CORE[dgPers(s.cid)][st]);}catch(e){}}
    out.push({n:s.n,w:s.w,r:r,l:fmFill(line,d),fam:s.fam,cid:s.cid});});return out;}
function fmThought(t,d){var p=FM_THINK[t];return p?'💭 '+fmFill(pickA(p),d||fmData({})):'';}
function fmReact(m){var f=fmS(),d=fmData(m),vs=fmVoices(m),th=fmThought(m.t,d),title=fmFill(FM_TITLE[m.t]||'💬 Word spreads',d);
  var h=(m.x?'<div class="muted" style="margin-bottom:6px">'+esc(m.x)+'</div>':'')+vs.map(function(v){return '<div class="card" style="margin:4px 0"><b>'+esc(v.n)+'</b> <span class="muted">· '+esc(v.w)+'</span><div>“'+esc(v.l)+'”</div></div>';}).join('')+(th?'<div style="margin-top:8px;font-style:italic">'+esc(th)+'</div>':'');
  var fx=fmFamily(m,vs);if(fx)h+='<div class="muted" style="margin-top:6px">'+esc(fx)+'</div>';
  f.rx.push({y:curYear(),k:m.t,t:title.replace(/^\S+\s/,'')+': '+(vs[0]?vs[0].n+': “'+vs[0].l+'”':'')});if(f.rx.length>60)f.rx.splice(0,f.rx.length-60);
  log('💬 '+title.replace(/^\S+\s/,'')+'. Word spreads, and people talk about you.'+(th?' '+th:''),FM_BAD[m.t]?'bad':'info');
  queueModal({title:'💬 Word spreads',tag:title,html:h,choices:[{text:'OK'}]});}
/* family and clan pride or shame */
function fmFamily(m,vs){var cl=S.clan!=='clanless',out='';if(!S.rel)S.rel={};
  if(FM_GOOD[m.t]){if(cl)S.rel[S.clan]=clamp((S.rel[S.clan]||0)+3,-100,100);S.happiness=clamp(S.happiness+3,0,100);vs.forEach(function(v){if(v.fam)v.fam.rel=clamp((v.fam.rel||0)+4,-100,100);});out=(cl?'🏯 Your clan is proud of you (+3). ':'')+'😊 +3 happiness.';}
  else if(FM_BAD[m.t]){if(cl)S.rel[S.clan]=clamp((S.rel[S.clan]||0)-(m.t==='crime'?8:3),-100,100);S.happiness=clamp(S.happiness-3,0,100);vs.forEach(function(v){if(v.fam)v.fam.rel=clamp((v.fam.rel||0)-4,-100,100);});out=(cl?'🥀 Your clan is ashamed ('+(m.t==='crime'?-8:-3)+'). ':'')+'😔 −3 happiness.';}
  return out;}
function fmCheck(){if(!S||!S.alive||S.age<6)return;var f=fmS(),o=f.sn||{},n=fmSnap(),M=[],T=[],y=curYear();
  function once(k){if(f.ms[k]!=null)return false;f.ms[k]=y;return true;}
  if(n.rank!==o.rank&&(RANK_IDX[n.rank]||0)>(RANK_IDX[o.rank]||0)){var r=n.rank;
    if(r==='kage'){if(once('kage'))M.push({t:'kage',rank:'Kage'});}
    else if(FM_RLAB[r]&&r!=='spjonin'){var a=f.ra[r]!=null?f.ra[r]:S.age;if(f.ra[r]==null)f.ra[r]=a;
      if(a<=FM_RAGE[r]){if(once('p:'+r))M.push({t:'prodigy',rank:FM_RLAB[r],age:a,x:'Most shinobi become '+FM_RLAB[r]+' at '+FM_NORM[r]+' or later.'});}
      else if(r!=='genin'&&once('r:'+r))M.push({t:'rank',rank:FM_RLAB[r],age:a});}}
  if(n.anbu&&!o.anbu){if(f.ra.anbu==null)f.ra.anbu=S.age;if(once('r:anbu'))M.push(S.age<=FM_RAGE.anbu?{t:'prodigy',rank:'ANBU',age:S.age,x:'Most ANBU are '+FM_NORM.anbu+' or older.'}:{t:'rank',rank:'ANBU'});}
  var nt=n.titles.filter(function(t){return (o.titles||[]).indexOf(t)<0;});
  nt.forEach(function(t){if(/^Kage-slayer/.test(t))M.push({t:'slayer',x:t});else if(/cruelty/.test(t))M.push({t:'crime',x:t});});
  if(n.crimes>(o.crimes||0)&&!M.some(function(x){return x.t==='crime';}))M.push({t:'crime'});
  if(n.past>(o.past||0)&&S.age>=12&&RANK_IDX[S.rank]>=2){var a2=fmPast()[fmPast().length-1]||{},tt={victory:'war_win',defeat:'war_loss',peace:'war_peace',armistice:'war_peace'}[a2.out];
    if(tt)M.push({t:tt,fr:(a2.fr||[]).slice(),foe:a2.cast&&a2.cast.foe&&a2.cast.foe.v||null,war:(typeof wyThe==='function'?wyThe(a2,1):a2.n)||'the war',x:a2.medal?'🎖️ '+a2.medal:''});}
  if(n.mk&&!o.mk&&once('mk'))M.push({t:'mk'});
  if(n.head&&!o.head&&once('head:'+y))M.push({t:'head'});
  if(n.sw&&!o.sw&&once('sword'))M.push({t:'sword'});
  if(n.lv>=80&&(o.lv||0)<80&&once('legend'))M.push({t:'legend'});
  [10,30,60].forEach(function(k){if(n.kills>=k&&(o.kills||0)<k&&once('k'+k))M.push({t:'kills',k:k});});
  if(n.kills>=1&&!(o.kills>=1)&&once('fk'))T.push('firstkill');
  if(n.grief&&n.grief!==o.grief)T.push('grief');
  if(n.wars>(o.wars||0)&&S.age>=10)T.push('warstart');
  f.sn=n;
  M.slice(0,2).forEach(fmReact);M.slice(2).forEach(function(m){var d=fmData(m);log('💬 '+fmFill(FM_TITLE[m.t]||'',d).replace(/^\S+\s/,'')+': people talk about you.','info');fmFamily(m,[]);});
  T.slice(0,1).forEach(function(t){log(fmThought(t),'info');});}
var _fmAge=ageUp;ageUp=function(){var a=S&&S.age;var r=_fmAge.apply(this,arguments);if(S&&S.alive&&S.age!==a){try{fmCheck();}catch(e){if(window.SL_DEBUG)throw e;}}return r;};
var _fmProm2=promote;promote=function(){var r=_fmProm2.apply(this,arguments);try{if(S&&S.alive&&!fmIn)fmCheck();}catch(e){if(window.SL_DEBUG)throw e;}return r;};
var fmIn=0;var _fmAge0=ageUp;ageUp=function(){fmIn=1;try{return _fmAge0.apply(this,arguments);}finally{fmIn=0;}};
FM.check=fmCheck;FM.react=fmReact;FM.voices=fmVoices;FM.alive=fmAlive;FM.warFoe=fmWarFoe;FM.lines=FM_LINES;FM.think=FM_THINK;

/* ===== Part 3 (v0.5.62): village gossip (19), Academy kids (20), family and clan through the year (23), enemies who know your name (22) =====
   Every year: a 🗣️ line of what the village says about you (from your titles, this year's news and your life), a chance an Academy kid
   looks you up (or runs away if you are feared), and a word from your family when the year made them proud or ashamed.
   In fights: an ordinary enemy may recognise you. Feared shinobi make weak enemies flee (a win without a fight); famous ones draw
   challengers who fight harder (+2 reputation if you win). */
function fmPro(){var m=S.sex==='f';return {he:m?'she':'he',him:m?'her':'him',his:m?'her':'his'};}
var FM_GOS={
 prodigy:['"Did you hear? {Me} made {rank} at {age}. My son is {age} and he can’t tie his own sandals."','"{Me} again. Some kids are just born different."'],
 hero:['"{Me} carried three wounded men back across the river. That’s what my cousin says, and he was there."','"Free drinks for {me} at the Red Lantern, forever. The owner’s son came home because of {him}."'],
 slayer:['"They say {me} killed a Kage. The tea house says with one hand. The tea house exaggerates."','"Every bounty hunter in the world knows {me}’s face now. I wouldn’t want to be {him}."'],
 monster:['"Don’t look {me} in the eye. I’m serious."','"Another body at the border. People say it was {me}. Nobody says it loudly."'],
 merciful:['"{Me} let an enemy go home to his kids. Soft, or wise? The tea house can’t agree."','"Even the enemy trusts {me}’s word. That’s rarer than a Kage-level jutsu."'],
 legend:['"My grandmother says there were giants in her day. Now there’s {me}."'],kage:['"The {kt} was seen buying vegetables at the market! Like a normal person!"','"Say what you want about the {kt}, the streets are safer."'],
 beloved:['"If {me} ran for daimyō tomorrow, {he}’d win."','"My daughter named her cat after {me}."'],shame:['"The {clan} don’t say {me}’s name anymore. Not at dinner, not anywhere."'],
 pride:['"The {clan} elders can’t stop bragging about {me}."'],orphan:['"Poor {me}. Both parents gone, and still {he} trains every morning."'],
 eyes:['"Have you seen {me}’s eyes lately? They’re different. Wrong, somehow."'],jin:['"Keep the kids away from {me}. You know what’s inside {him}."'],
 veteran:['"{Me} doesn’t talk about the wars. The ones who were really there never do."'],fans:['"Half the Academy wants to be {me} when they grow up."'],
 nobody:['"{Me}? Never heard of {him}."','"Who? Oh, that one. Nice enough, I suppose."'],head:['"The new {clan} head is changing things. Some like it. Some don’t."'],
 sword:['"{Me} sleeps with that sword. Literally. My neighbour saw."']};
var FM_GOS_GEN=[[function(){return S.partner&&S.partner.alive;},'"{Me} and {partner} were seen at the festival together. Cute."'],[function(){return S.ryo>200000;},'"{Me} paid for the whole bar last night. Must be nice."'],
 [function(){return S.happiness<30;},'"{Me} looks so tired lately. Somebody should check on {him}."'],[function(){return S.age<14;},'"That {me} kid is always at the training ground before sunrise."'],
 [function(){return S.injuries&&S.injuries.length;},'"{Me} limped through the market today. Tough one, that."'],[function(){return (S.kids||[]).some(function(k){return k.alive;});},'"{Me}’s kid has {his} eyes. Poor thing. Or lucky thing."'],
 [function(){return true;},'"{Me} helped old Mrs. Hoshino carry her rice home. Nobody asked {him} to."'],[function(){return true;},'"I saw {me} at the ramen stand. Three bowls. Three!"']];
function fmD2(){var d=fmData({}),p=fmPro();d.he=p.he;d.him=p.him;d.his=p.his;try{d.partner=S.partner&&S.partner.alive?String(S.partner.name||'').split(' ')[0]:'';}catch(e){}var pr=fmProdigy();if(pr){d.rank=FM_RLAB[pr.r];d.age=fmAgeW(pr.a);}return d;}
function fmGossip(){var f=fmS(),y=curYear(),d=fmD2(),pool=[];fmTags().forEach(function(t){(FM_GOS[t.id]||[]).forEach(function(l){pool.push(l);pool.push(l);});});
  FM_GOS_GEN.forEach(function(g){try{if(g[0]())pool.push(g[1]);}catch(e){}});if(!pool.length)return;var l=fmFill(pickA(pool),d);
  var last=f.gos[f.gos.length-1];if(last&&last.t===l)return;f.gos.push({y:y,t:l});if(f.gos.length>60)f.gos.splice(0,f.gos.length-60);log('🗣️ Village talk: '+l,'info');}
/* Academy kids */
var FM_KID_Q=['wants you to sign their forehead protector','asks if you can teach them one jutsu, just one','asks if it is true you can walk on water','wants to know how you got so strong','shows you their kunai throw, which misses the target by a mile'];
function fmKids(){var f=fmS(),fe=fmFear(),re=fmRespect(),d=fmD2();if(S.age<14)return;
  if(fe>=60){if(R()<0.3){log('🧒 Academy kids scatter when they see you coming. One of them drops a kunai and doesn’t come back for it.','bad');S.happiness=clamp(S.happiness-2,0,100);}return;}
  if(f.fans>=5&&R()<0.15){log(pickA(['🧒 Kids at the Academy copy your fighting stance. Badly, but with feeling.','🧒 Three Academy kids argue over who gets to "be you" in their pretend fight.','🧒 The Academy teacher complains that every essay this year is about you.']),'good');return;}
  if(re<45||R()>0.22)return;var nm=fmGen(f,'kd2'),age=ri(7,10),fid=f.fan1;f.kd2=null;
  queueModal({title:'🧒 A kid from the Academy',tag:nm+', age '+age,text:nm+' runs up to you, out of breath. The kid '+pickA(FM_KID_Q)+'. "You’re '+d.me+'! You’re '+(fmTags()[0]?'the '+fmTags()[0].n:'the best shinobi in the village')+'!"',choices:[
   {text:'✍️ Sign their headband',fn:function(){f.fans++;S.happiness=clamp(S.happiness+2,0,100);log('🧒 You sign '+nm+'’s headband. They will never wash it again.','good');}},
   {text:'🥋 Show them a trick',fn:function(){f.fans++;S.rep=(S.rep||0)+1;S.happiness=clamp(S.happiness+3,0,100);if(!f.fan1)f.fan1=nm;log('🧒 You show '+nm+' a simple trick. '+(f.fan1===nm?nm+' follows you around for weeks now: your little shadow.':'The kid practises it until dark.'),'good');}},
   {text:'🙄 Brush them off',fn:function(){S.rep=Math.max(0,(S.rep||0)-1);log('🧒 You brush '+nm+' off. The kid walks away very slowly.','info');}}]});}
/* family and clan through the year */
var FM_FAM_Y={pride:{parent:['"The neighbours stopped me again today to talk about you. I pretended to be annoyed."','"I keep your mission reports. Don’t laugh."','"Your father/mother would never say it, so I will: we are proud of you."'],
   sib:['"Everyone at the Academy knows I’m your sibling now. It’s kind of great."','"Okay. You’re cool. Don’t make it weird."'],clan:['🏯 The clan elders mention your name at the New Year gathering. The young ones cheer.']},
 shame:{parent:['"People whisper when I walk past. Is this what you wanted?"','"I don’t recognise you anymore. Come home for dinner. Please."'],
   sib:['"Kids at the Academy say things about you. I got in three fights this year."','"Why do you do this to us?"'],clan:['🥀 At the clan gathering, your seat is left empty. Nobody says why.']}};
function fmFamYear(){if(S.age<10||R()>0.3)return;var y=curYear(),f=fmS(),good=0,bad=0;
  try{if(YS&&YS.rep!=null){if(S.rep-YS.rep>=5)good++;if(YS.rep-S.rep>=5)bad++;}}catch(e){}
  Object.keys(f.ms).forEach(function(k){if(f.ms[k]===y&&!/^k\d|fk/.test(k))good++;});if(f.cy==null)f.cy=f.sn?f.sn.crimes:0;if(f.sn&&f.sn.crimes>f.cy){bad+=2;}f.cy=f.sn?f.sn.crimes:0;if(fmFear()>=70)bad++;
  if(!good&&!bad)return;var k=bad>good?'shame':'pride',P=FM_FAM_Y[k],par=(S.family||[]).filter(function(x){return x.alive&&!x.dead&&!x.sib&&/Mother|Father/.test(x.role);}),sib=(S.family||[]).filter(function(x){return x.alive&&!x.dead&&x.sib&&x.age>=6;});
  var who=par.length?{f:pickA(par),r:'parent'}:sib.length?{f:pickA(sib),r:'sib'}:null,d=fmD2();
  if(who){var l=pickA(P[who.r]).replace('Your father/mother',/Mother/.test(who.f.role)?'Your father':'Your mother');who.f.rel=clamp((who.f.rel||0)+(k==='pride'?2:-2),-100,100);
    S.happiness=clamp(S.happiness+(k==='pride'?2:-2),0,100);log((k==='pride'?'👪 ':'💔 ')+who.f.name+' ('+who.f.role.toLowerCase()+'): '+fmFill(l,d),k==='pride'?'good':'bad');}
  else if(S.clan!=='clanless'&&R()<0.5){log(pickA(P.clan),k==='pride'?'good':'bad');S.rel[S.clan]=clamp((S.rel[S.clan]||0)+(k==='pride'?1:-1),-100,100);}}
/* enemies who know your name */
function fmRecog(c){var sp=c&&c.spec;if(!sp||!S||c.over||sp.spar||!sp.enemy||sp.enemy.boss||(sp.enemy.cid&&sp.kind!=='mission')||sp.srk||sp.kind==='duel'||sp.fmNo||S.age<14)return;
  if(/hunt|nemesis|duel|👑|Kage|spy|feud|exam|spar|clan/i.test(sp.title||''))return;
  var fe=fmFear(),re=fmRespect(),fame=Math.max(fe,re),bb=0;try{if(window.BB)bb=BB.total()>=300000?10:BB.total()>=60000?5:0;}catch(e){}
  var ch=clamp((fame+bb-45)/110,0,0.3);if(R()>=ch)return;var tags=fmTags().filter(function(t){return /slayer|monster|hero|legend|prodigy|kage|eyes|sword|jin/.test(t.id);}),tg=tags[0]?tags[0].n:'';
  var who=fmFirst()+' of '+((VILLAGES[S.village]||{}).s||vname(S.village))+(tg?', the '+tg:''),weak=(c.e.lv||1)<=(S.level||1)-2;
  if(sp.kind==='mission'&&weak&&fe>=re*0.8&&fe>=40&&R()<0.6){c.log.push('😱 '+c.e.name+' sees your face and freezes. "That’s '+who+'!"','💨 '+c.e.name+' drops everything and runs. Nobody follows orders to fight you today.');c.lethal=false;c.fmFled=1;finish(c,'win');return;}
  var bt=R()<0.5;c.fmCh=1;c.log.push(bt?'🗣️ "'+who+'! Your head is worth a fortune. Today I collect!"':'🗣️ "So you’re '+who+'. I’ve waited a long time for this."','🔥 '+c.e.name+' fights like their life depends on it (+15% attack).');
  try{addMod(c.e,'atk',15,99,'Bounty hunter');}catch(e){}}
var _fmNC=newCombat;newCombat=function(spec){var c=_fmNC.apply(this,arguments);try{fmRecog(c);}catch(e){if(window.SL_DEBUG)throw e;}return c;};
var _fmFin=finish;finish=function(c,res){var was=c&&c.over,r=_fmFin.apply(this,arguments);try{if(!was&&c.fmCh&&res==='win'){S.rep=(S.rep||0)+2;log('🗣️ You beat a challenger who knew your name. Word spreads (+2 reputation).','good');}if(!was&&c.fmFled){var f=fmS();f.fled=(f.fled||0)+1;}}catch(e){if(window.SL_DEBUG)throw e;}return r;};
function fmYear(){if(!S||!S.alive||S.age<8)return;if(R()<0.75)fmGossip();fmKids();fmFamYear();}
var _fmAge3=ageUp;ageUp=function(){var a=S&&S.age;var r=_fmAge3.apply(this,arguments);if(S&&S.alive&&S.age!==a){try{fmYear();}catch(e){if(window.SL_DEBUG)throw e;}}return r;};
FM.gossip=fmGossip;FM.kids=fmKids;FM.famYear=fmFamYear;FM.recog=fmRecog;FM.year=fmYear;

/* ===== Part 4 (v0.5.65): canon characters notice when you surpass them (24) and 📰 headlines about you (26) =====
   Every year, if you have become stronger than a canon S/A-rank shinobi you know (or one of your village), they may say so in their
   own words (once per character, at most one a year). The yearly 📰 news now adds a headline about you when you made the news. */
var FM_CANON={char_kakashi_hatake:'Hm. You’ve passed me. I always thought the next one would be one of my students… Maybe you are, in a way.',
 char_itachi_uchiha:'You are stronger than me now. Then protect what I could not. That is all I ask.',char_minato_namikaze:'You’re faster than me now? Ha! Kushina is going to love this.',
 char_hiruzen_sarutobi:'The Will of Fire burns brighter in you than in this old man. Good. That is how it should be.',char_tsunade_senju:'Stronger than me? Don’t push it, brat. …But yes. You are.',
 char_jiraiya:'Ha! The young surpass the old! I’m putting you in my next book.',char_orochimaru:'Such power. You’ve surpassed me… for now. How fascinating. How very fascinating.',
 char_madara_uchiha:'You have reached a height I thought only Hashirama could. Interesting.',char_hashirama_senju:'Ha ha! You’re stronger than me! Wonderful! Let’s spar, I insist!',
 char_tobirama_senju:'You have surpassed me. Then the village’s future is in your hands. Do not waste it.',char_shisui_uchiha:'You’ve passed me. Then I can worry about the village a little less.',
 char_sasuke_uchiha:'…You’re stronger than me. For now.',char_neji_hyuga:'Fate is not fixed after all. You proved it.',char_gaara_kazekage:'You are strong because you protect someone. I understand that now.',
 char_danzo_shimura:'Power like yours belongs to the village. Remember who you serve.',char_sakumo_hatake:'You have surpassed the White Fang. Choose your missions with care: the village will judge every one.',
 char_obito_uchiha:'You passed me. Huh. Just… don’t become like me.',char_onoki_tsuchikage:'Hmph. In my day, nobody your age could stand in my presence. Times change.',
 char_a_yotsuki:'STRONGER THAN ME?! Prove it! Arm wrestle! NOW!',char_third_raikage:'Stronger than me? Then hit me. Go on. Hit me as hard as you can.',
 char_mei_terumi:'Stronger than me? How flattering. Most people who try that end up dissolved.',char_nagato_uzumaki:'Your pain made you strong. Mine did too.',
 char_hanzo_ame:'You have surpassed Hanzō of the Salamander. Few live long after that.',char_kisame_hoshigaki:'Ha! A shark knows a bigger fish when it sees one.',
 char_kushina_uzumaki:'You’re stronger than me?! …Fine, but I’m still scarier, dattebane!',char_shikaku_nara:'Stronger than me in a fight. Let’s see about shōgi.',
 char_hiashi_hyuga:'Your strength honours your family. Even the Hyūga acknowledge it.',char_mu_tsuchikage:'I cannot see you coming. I don’t like that.',
 char_rasa_kazekage:'Strong. Suna will remember the name.',char_fugaku_uchiha:'You have surpassed me. The Uchiha could use someone like you.',char_kimimaro_kaguya:'Strong. Stronger than me. You have a purpose. I envy that.'};
var FM_CANON_P={warm:'You’ve grown so strong. Stronger than me now, I think. I couldn’t be happier.',stern:'You have surpassed me. Do not stop here.',cold:'…You’ve become strong. Stronger than me. Hn.',
 cocky:'Okay, okay, maybe you’re a little stronger than me. A little!',shy:'Y-you’re so strong now… I always knew you would be.',fiery:'You’re stronger than me now?! Then I’ll train twice as hard!',
 lazy:'You passed me. Good. Now you can do the troublesome missions.',gruff:'Hmph. The brat finally passed me. Don’t get cocky.'};
var FM_CANON_T=['💭 {canon} said that. To me.','💭 I used to watch {canon} from the training ground fence.','💭 Stronger than {canon}. I don’t feel stronger.'];
function fmMyLv(){return (S.level||1)+(S.mk?8:0)+Object.keys(S.kg||{}).length*3+(S.rank==='kage'?10:0);}
function fmCanonLv(id){var c=CHAR[id],f=1;try{if(window.CA&&CA.power)f=clamp(+CA.power(id,curYear())||1,0.3,1);}catch(e){}return Math.round(({S:75,A:55,B:40}[c.tier]||40)*f);}
function fmCanonCands(){var f=fmS(),y=curYear(),me=fmMyLv();if((RANK_IDX[S.rank]||0)<3)return [];
  return Object.keys(CHAR).filter(function(id){var c=CHAR[id];if(f.sp[id]!=null||!fmAlive(id)||!/S|A/.test(c.tier||''))return false;var a=charAgeIn(c,y);if(a==null||a<16)return false;
    var n=S.npc&&S.npc[id];if(!((n&&(n.mt||n.met))||c.village===S.village))return false;return me>fmCanonLv(id);})
    .sort(function(a,b){return (FM_CANON[b]?100:0)+fmCanonLv(b)-((FM_CANON[a]?100:0)+fmCanonLv(a));});}
function fmCanonSay(id){var f=fmS(),c=CHAR[id],line=(S.cc&&(S.family||[]).some(function(x){return x.charId===id;})?{char_minato_namikaze:'You’re faster than me now? Ha! Your mother is going to love this.',char_kushina_uzumaki:'You’re stronger than me?! …Fine. I MADE you, ya know. It counts for me.',char_naruto_uzumaki:'Hey! You weren’t supposed to get THAT strong! Now I have to train all night!'}[id]:null)||FM_CANON[id]||FM_CANON_P[typeof dgPers==='function'?dgPers(id):'warm'],y=curYear();f.sp[id]=y;
  var n=npc(id);if(!n.mt){n.met=1;n.mt={how:'noticed your strength',y:y};}n.rel=clamp((n.rel||0)+(c.village===S.village?5:0),-100,100);S.rep=(S.rep||0)+2;
  var th=fmFill(pickA(FM_CANON_T),{canon:c.name.split(' ')[0]});f.rx.push({y:y,k:'canon',t:c.name+': “'+line+'”'});f.yn=f.yn||[];f.yn.push({y:y,t:'canon',canon:c.name});
  log('🗣️ '+c.name+' notices how strong you have become: “'+line+'” '+th,'good');
  queueModal({title:'🗣️ '+c.name+' notices you',tag:'You have surpassed '+c.name,html:'<div class="card"><b>'+esc(c.name)+'</b> <span class="muted">· '+esc(String(c.role||'').split(',')[0])+'</span><div>“'+esc(line)+'”</div></div><div style="margin-top:8px;font-style:italic">'+esc(th)+'</div><div class="muted" style="margin-top:6px">⭐ +2 reputation'+(c.village===S.village?' · 🤝 +5 relationship':'')+'</div>',choices:[{text:'OK'}]});}
function fmCanonYear(){if(S.age<12||R()>0.55)return;var L=fmCanonCands();if(L.length)fmCanonSay(L[0]);}
/* headlines */
var FM_HL={prodigy:'CHILD {RANK}: {full}, {age}, is {v}’s youngest {rank} in years',rank:'{full} promoted to {rank}',kage:'NEW {KT}: {full} takes the hat',
 war_win:'{War} is won! {full} among the heroes',war_loss:'Defeat in {war}. {full} among those who came home',war_peace:'Peace at last: {war} is over',
 slayer:'KAGE KILLED: {full} of {v} strikes down the enemy’s leader',crime:'Questions over {full}’s conduct in the war',kills:'"The Shadow of {v}": {full}’s count passes {k}',
 legend:'{full} named among the strongest shinobi alive',head:'{full} becomes head of the {clan} clan',sword:'{full} joins the Seven Swordsmen of the Mist',canon:'{canon} praises {full}: "stronger than me"'};
var FM_HL_FAME=['Interview: {full} on training, the war and ramen','Where does {full} eat? We followed {him} for a day','Ten things you didn’t know about {full}','Sightings of {full} at the border have merchants nervous'];
function fmHeadline(){var f=fmS(),y=curYear(),d=fmD2();d.full=S.name+(surname()?' '+surname():'');d.kt=d.kt;var L=(f.yn||[]).filter(function(x){return x.y===y&&FM_HL[x.t]&&(x.t!=='rank'||/Jōnin|ANBU/.test(x.rank||''))&&(x.t!=='kills'||x.k>=30);}),t=null;
  if(L.length){var m=L[0];Object.keys(m).forEach(function(k){if(k!=='t'&&k!=='y'&&m[k]!=null)d[k]=k==='age'?fmAgeW(m[k]):m[k];});t=fmFill(FM_HL[m.t].replace('{RANK}',String(d.rank||'').toUpperCase()).replace('{KT}',String(d.kt||'').toUpperCase()),d);}
  else if(fmFame()>=70&&R()<0.3)t=fmFill(pickA(FM_HL_FAME),d);
  f.yn=(f.yn||[]).filter(function(x){return x.y>=y-1;});if(!t)return;t=t.replace(/\{RANK\}/g,String(d.rank||'').toUpperCase());
  f.hl.push({y:y,t:t});if(f.hl.length>60)f.hl.splice(0,f.hl.length-60);log('📰 Headline: '+t,'good');}
var _fmReact4=fmReact;fmReact=function(m){var f=fmS();f.yn=f.yn||[];f.yn.push(Object.assign({y:curYear()},m));return _fmReact4.apply(this,arguments);};
var _fmYear4=fmYear;fmYear=function(){_fmYear4.apply(this,arguments);if(!S||!S.alive)return;fmCanonYear();fmHeadline();};
FM.canon=fmCanonCands;FM.canonSay=fmCanonSay;FM.headline=fmHeadline;FM.react=fmReact;FM.year=fmYear;
