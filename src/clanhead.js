/* ---------- v0.3.9 Clan head (Tiku: "anyone strong enough can become clan head if they overthrow him", plus every clan-head power).
   Overthrow is now a real duel against the sitting head (the canon head when one lives, e.g. Fugaku, Hiashi, Shikaku; otherwise a named
   elder of the clan). Branch members can do it too: strength matters, standing only decides how well the clan accepts you.
   As head you get 3 clan actions a year and 10 powers: clan secrets, arranged marriages, the council seat (back or oppose the Kage),
   the clan army, exile or pardon, the treasury (training grounds, clan library), naming an heir, rival clans (feud, peace, absorb),
   a coup against the Kage, and bloodline rules (eye transplants, the branch-family seal). Others may challenge you in turn.
   Builds on politics.js (S.posts 'clan_head', S.clanStanding, S.pol.ovNext). State: S.ch={ap,apY,treasury,grounds,library,heir,
   power,army,sealed,transplant,secrets,absorbed:[],coupY,chalY}. Old saves fine. ---------- */
function khEnsure(){var c=S.ch;if(!c||typeof c!=='object')c=S.ch={treasury:0,grounds:0,library:0,power:40,army:0,absorbed:[]};
  if(c.apY!==curYear()){c.apY=curYear();c.ap=3;}if(!Array.isArray(c.absorbed))c.absorbed=[];return c;}
function khIsHead(){return !!(S&&p4has(S,'clan_head'));}
function khHeadChar(){var y=curYear();return D.chars.filter(function(c){return c.clan===S.clan&&/head|leader|patriarch|matriarch/i.test(c.role||'')&&canonAlive(c.id,y)&&charAgeIn(c,y)>=25&&!(S.killed&&S.killed[c.id]!=null);})[0]||null;}
function khHeadEnemy(){var c=khHeadChar(),lv=Math.max(S.level,40); // a clan head fights as a strong A-rank Jōnin, not a Kage
  if(c){var tech=(c.techs||[]).filter(function(t){return D.techs[t];});return {name:c.name,lv:lv,base:TIER_STAT.A,techs:tech,kg:c.kg||[],cid:c.id,canon:1,tier:'A'};}
  var en=genEnemy('A');en.name='Head of the '+cname(S.clan);en.lv=lv;en.tier='A';
  try{var ids=[];(CLAN[S.clan].nodes||[]).forEach(function(n){(n.technique_ids||[]).forEach(function(t){var T=D.techs[t];if(T&&T.g==='off'&&'BA'.indexOf(T.r)>=0)ids.push(t);});});if(ids.length)en.techs=ids.slice(0,6);}catch(e){}
  return en;}
/* the overthrow: replaces politics.js' dice roll with a duel */
p4canOverthrow=function(s){s=p4in(s);return p4chk([{t:'In a clan',ok:s.clan!=='clanless'},{t:'Not clan head',ok:!p4has(s,'clan_head')},{t:'Age 16+',ok:s.age>=16},{t:'Lv '+Math.min(s.level,15)+'/15',ok:s.level>=15},{t:'Not tried in the last 3 years',ok:curYear(s)>=(s.pol.ovNext||0)}]);};
p4overthrow=function(){p4ensure(S);if(!p4canOverthrow(S).ok||!useAction())return false;S.pol.ovNext=curYear()+3;var hc=khHeadChar(),hn=hc?hc.name:'the clan head';
  queueModal({title:'⚔️ Challenge the clan head',tag:'Clan',text:'You call out '+hn+' in front of the elders. By old law, whoever is strong enough to win leads the '+cname(S.clan)+'.',choices:[
    {text:'⚔️ Fight for the clan',fn:function(){fight({kind:'duel',rank:'A',title:'👑 Duel for the '+cname(S.clan),enemy:khHeadEnemy(),lethal:false,
      onEnd:function(r){if(r==='win'){khTakeHead(hc);}else{S.clanStanding=clamp(S.clanStanding-15,0,100);log('⚔️ You challenged '+hn+' and lost. The elders will not forget it.','bad');}if(typeof p4refresh==='function')p4refresh();}});}},
    {text:'Back down',fn:function(){S.clanStanding=clamp(S.clanStanding-5,0,100);}}]});return true;};
function khTakeHead(hc){p4givePost('clan_head');var c=khEnsure();c.power=Math.max(c.power,40);
  var acc=S.clanStanding>=60?'The elders bow at once.':S.clanStanding>=30?'The elders accept you, some of them grudgingly.':'Many in the clan refuse to accept you.';
  if(S.clanStanding<30){c.power=Math.max(10,c.power-15);S.clanStanding=clamp(S.clanStanding+10,0,100);}else S.clanStanding=clamp(S.clanStanding+8,0,100);
  if(hc){var n=npc(hc.id);n.rel=clamp((n.rel||0)-25,-100,100);if(!isMet(hc))meetChar(hc.id,'the duel for the clan');}
  log('👑 You defeated '+(hc?hc.name:'the clan head')+' and now lead the '+cname(S.clan)+'. '+acc,'good');}
/* the 10 powers */
var KH_ACTS=[
 ['secret','📜 Teach a clan secret','Pass a hidden jutsu to a promising member: the clan grows stronger and loves you for it.'],
 ['seal_secrets','🔒 Lock the clan secrets','Only you and the elders may learn the hidden jutsu: more control, less love.'],
 ['marry','💍 Arrange a marriage','Marry yourself, a sibling or a child into another clan for an alliance.'],
 ['back','🏛️ Back the Kage in council','Your vote supports the Kage: the village trusts your clan more.'],
 ['oppose','🏛️ Oppose the Kage in council','Your vote blocks the Kage: the clan respects your spine, the village less so.'],
 ['army','🛡️ Send the clan army on missions','Clan members take paid missions: ryō for the treasury, a risk of losses.'],
 ['front','⚔️ Send the clan to the front','Your clan fights on your village’s front lines (world map).'],
 ['exile','🚪 Exile a troublemaker','Order returns, but some fear you.'],
 ['pardon','🤲 Pardon a troublemaker','Mercy wins hearts, but the elders grumble.'],
 ['grounds','🏯 Build a clan training ground (20,000)','Every year your mastery grows a little faster.'],
 ['library','📚 Build a clan library (20,000)','Every year a clan member brings you a scroll (XP and mastery).'],
 ['heir','👶 Name your heir','Your heir inherits the headship when you die.'],
 ['peace','🕊️ Make peace with a rival clan','End a feud.'],
 ['feud','🔥 Start a feud with a rival clan','Fight them for honour and land.'],
 ['absorb','🧲 Absorb a weaker clan','A small clan that likes you joins yours: much more clan power.'],
 ['coup','👑 Overthrow the Kage (coup)','With a strong clan you can take the Kage’s seat. Fail and you are a traitor.'],
 ['sealbranch','🧿 Seal the branch family','Brand the branch with a seal that protects your bloodline: control and power, deep resentment.'],
 ['transplant','👁️ Allow eye transplants','Fallen members’ eyes are kept and given to the strong: more bloodline power, uneasy elders.']];
function khOk(a){var c=khEnsure();if(c.ap<=0)return false;
  if(a==='grounds')return !c.grounds&&c.treasury+S.ryo>=20000;if(a==='library')return !c.library&&c.treasury+S.ryo>=20000;
  if(a==='marry')return S.age>=16;if(a==='heir')return (S.kids||[]).concat(S.family||[]).some(function(f){return f.alive&&(f.kid||f.sib||/Son|Daughter|Brother|Sister/.test(f.role||''));});
  if(a==='coup')return S.rank!=='kage'&&c.power>=70&&S.clanStanding>=60&&S.village!=='village_none'&&curYear()>=(c.coupY||0);
  if(a==='absorb')return khRivals().some(function(x){return (S.rel[x]||0)>=40;});
  if(a==='sealbranch')return !c.sealed;if(a==='transplant')return !c.transplant;if(a==='front')return !!(S.world&&S.world.wars&&S.world.wars.length);
  return true;}
function khRivals(){var mine=CLAN[S.clan],vs=mine&&mine.villages?mine.villages.map(function(v){return v.id;}):[S.village];
  return D.clans.filter(function(c){return c.id!==S.clan&&c.id!=='clanless'&&c.villages&&c.villages.some(function(v){return vs.indexOf(v.id)>=0;});}).map(function(c){return c.id;}).filter(function(id){return (khEnsure().absorbed||[]).indexOf(id)<0;});}
function khPay(n){var c=khEnsure();var t=Math.min(c.treasury,n);c.treasury-=t;S.ryo-=n-t;}
function khAct(a,arg){var c=khEnsure();if(!khIsHead()||!khOk(a))return;var cs=function(d){S.clanStanding=clamp(S.clanStanding+d,0,100);},vs=function(d){S.villageStanding=clamp((S.villageStanding||50)+d,0,100);},pw=function(d){c.power=clamp(c.power+d,0,100);};
  var line='';c.ap--;
  if(a==='secret'){cs(6);pw(4);c.secrets=(c.secrets||0)+1;line='You teach a hidden '+cname(S.clan)+' technique to a promising young member.';}
  if(a==='seal_secrets'){cs(-3);pw(6);c.locked=1;line='From now on the clan secrets pass only through you and the elders.';}
  if(a==='marry'){var rv=pickA(khRivals().concat(['clan_hyuga','clan_nara','clan_akimichi']).filter(function(x){return CLAN[x]&&x!==S.clan;}));if(rv&&typeof socAllianceSpouse==='function'){socAllianceSpouse(rv);S.rel[rv]=clamp((S.rel[rv]||0)+25,-100,100);pw(5);line='A marriage seals an alliance with the '+cname(rv)+'.';}}
  if(a==='back'){vs(6);cs(-1);line='You back the Kage in council. The village trusts the '+cname(S.clan)+' more.';}
  if(a==='oppose'){vs(-6);cs(5);pw(2);line='You block the Kage in council. Your clan cheers; the Kage remembers.';}
  if(a==='army'){var g=ri(6000,18000);c.treasury+=g;var loss=R()<0.2;if(loss){pw(-4);cs(-4);}line='The clan army returns with '+fmt(g)+' ryō for the treasury'+(loss?', but two members did not come back.':'.');}
  if(a==='front'){var w=S.world;var x=w.wars[0];var v=x&&Object.keys(x.fronts).filter(function(k){return !x.fronts[k].done;})[0];if(v){var fr=x.fronts[v];if(fr.clans.indexOf(S.clan)<0)fr.clans.push(S.clan);fr.s=clamp(fr.s+6,0,100);pw(-2);cs(2);line='The '+cname(S.clan)+' marches to the '+vname(v)+' front (front +6).';}}
  if(a==='exile'){pw(3);cs(-4);line='You exile a troublemaker. Order returns, and nobody laughs at your orders anymore.';}
  if(a==='pardon'){cs(5);pw(-1);line='You pardon a troublemaker. The clan whispers that you are just.';}
  if(a==='grounds'){khPay(20000);c.grounds=1;pw(5);line='The clan training ground is built.';}
  if(a==='library'){khPay(20000);c.library=1;pw(3);line='The clan library opens its doors.';}
  if(a==='heir'){var hs=(S.kids||[]).concat(S.family||[]).filter(function(f){return f.alive&&(f.kid||f.sib||/Son|Daughter|Brother|Sister/.test(f.role||''));});var h=hs.sort(function(x,y){return (y.age||0)-(x.age||0);})[0];if(h){c.heir=h.id||h.name;c.heirName=h.name;cs(2);line='You name '+h.name+' heir to the '+cname(S.clan)+'.';}}
  if(a==='peace'||a==='feud'||a==='absorb'){var rs=khRivals();var t=arg&&rs.indexOf(arg)>=0?arg:(a==='peace'?rs.sort(function(x,y){return (S.rel[x]||0)-(S.rel[y]||0);})[0]:a==='absorb'?rs.filter(function(x){return (S.rel[x]||0)>=40;})[0]:pickA(rs));if(!t){c.ap++;return;}
    if(a==='peace'){S.rel[t]=clamp((S.rel[t]||0)+30,-100,100);cs(2);line='You make peace with the '+cname(t)+'.';}
    if(a==='feud'){S.rel[t]=clamp((S.rel[t]||0)-35,-100,100);cs(4);pw(2);line='You declare a feud against the '+cname(t)+'.';if(typeof feudFight==='function'&&CLAN[t]){try{feudFight(t,S.rel[t]);}catch(e){}}}
    if(a==='absorb'){var ok=R()<0.55+(S.rel[t]-40)/100;if(ok){c.absorbed.push(t);pw(18);cs(6);line='The '+cname(t)+' joins your clan. Its members now answer to you.';}else{S.rel[t]=clamp(S.rel[t]-10,-100,100);line='The '+cname(t)+' refuses to give up its name.';}}}
  if(a==='coup'){c.coupY=curYear()+5;khCoup();save();return khModal();}
  if(a==='sealbranch'){c.sealed=1;pw(10);cs(-8);line='The branch family is branded with the seal. The bloodline is safe; the branch will never forgive you.';}
  if(a==='transplant'){c.transplant=1;pw(8);cs(-3);line='Eyes of the fallen are now kept and given to the strongest.';if(S.kg){Object.keys(S.kg).forEach(function(k){if(S.kg[k]&&typeof S.kg[k].mastery==='number')S.kg[k].mastery=Math.min(100,S.kg[k].mastery+5);});}}
  if(line)log('👑 '+line,'info');save();khModal(line);}
function khCoup(){var c=khEnsure(),K=(VILLAGES[S.village]||{}).kage||'Kage';
  queueModal({title:'👑 The coup',text:'Your clan surrounds the '+K+'’s tower at dawn. Clan power '+c.power+'/100. There is no turning back.',choices:[
    {text:'⚔️ Storm the tower',fn:function(){var ok=R()<0.25+c.power/200+(S.clanStanding-60)/200;
      fight({kind:'duel',rank:'S',title:'👑 Coup: the '+K+'’s guard',enemy:genEnemy('S'),lethal:true,deathChance:0.2,deathCause:'Killed in a failed coup',
        onEnd:function(r){if(r==='win'&&ok){if(typeof promote==='function')promote('kage','The coup succeeds. You take the seat of '+K+'.');S.villageStanding=20;S.rep=Math.max(S.rep,60);log('👑 The coup succeeds. You are the '+K+' now, though many hate how you got there.','good');}
          else{c.power=Math.max(0,c.power-40);S.clanStanding=clamp(S.clanStanding-25,0,100);S.villageStanding=5;if(p4has(S,'clan_head'))S.posts=S.posts.filter(function(p){return p!=='clan_head';});log('⛓️ The coup fails. You lose the clan headship and are branded a traitor.','bad');}}});}},
    {text:'🏳️ Call it off',fn:function(){c.power=Math.max(0,c.power-5);log('👑 You call the coup off at the last moment.','info');}}]});}
function khModal(msg){if(HEADLESS||!khIsHead())return;modalOn=true;var c=khEnsure(),h='<h3>👑 Head of the '+esc(cname(S.clan))+'</h3>'+(msg?'<div class="card">'+esc(msg)+'</div>':'')+
  '<div class="card"><div class="muted">Clan power <b>'+c.power+'</b>/100 · standing '+Math.round(S.clanStanding)+' · treasury '+fmt(c.treasury)+' ryō · clan actions left <b>'+c.ap+'</b>/3'+(c.heirName?' · heir: '+esc(c.heirName):'')+(c.absorbed.length?' · absorbed: '+c.absorbed.map(cname).join(', '):'')+'</div></div>'+
  '<div class="wd-b">'+KH_ACTS.map(function(x){return '<button class="chip actchip" data-ch="'+x[0]+'" title="'+esc(x[2])+'"'+(khOk(x[0])?'':' disabled')+'>'+x[1]+'</button>';}).join('')+'</div><button class="btn" id="ch-x" style="margin-top:8px">Close</button>';
  $('mbox').innerHTML=h;$('modal').classList.add('on');
  Array.prototype.forEach.call($('mbox').querySelectorAll('[data-ch]'),function(b){b.onclick=function(){khAct(b.getAttribute('data-ch'));};});
  $('ch-x').onclick=function(){modalOn=false;nextModal();render();};}
/* yearly: treasury, grounds/library, challengers, resentment, heir */
function khYear(){if(!S||!S.alive||!khIsHead())return;var c=khEnsure();
  c.treasury+=Math.round(1500+c.power*120+(c.absorbed.length*2000));
  if(c.grounds&&typeof mtAdd==='function'){try{mtAdd(pickA(Object.keys(S.mast||{clan:1})),25);}catch(e){}}
  if(c.library){gainXP(80,'the clan library');}
  if(c.sealed&&R()<0.12){S.clanStanding=clamp(S.clanStanding-6,0,100);log('🧿 Branch members gather in secret to curse the seal.','bad');}
  // someone strong enough may challenge you
  if(S.age>=30&&R()<(S.clanStanding<40?0.18:0.06)){var en=genEnemy('A');en.name='Challenger from the '+cname(S.clan);en.lv=Math.max(S.level+ri(-4,6),20);
    queueModal({title:'⚔️ A challenger',text:en.name+' says you are no longer strong enough to lead and demands a duel by old law.',choices:[{text:'⚔️ Accept',fn:function(){fight({kind:'duel',rank:'A',title:'👑 Defend the headship',enemy:en,lethal:false,onEnd:function(r){if(r==='win'){S.clanStanding=clamp(S.clanStanding+5,0,100);c.power=clamp(c.power+3,0,100);log('👑 You beat the challenger. Your rule stands.','good');}else{S.posts=S.posts.filter(function(p){return p!=='clan_head';});log('👑 You lost the duel and with it the headship.','bad');}}});}},
      {text:'🏳️ Step down',fn:function(){S.posts=S.posts.filter(function(p){return p!=='clan_head';});log('👑 You step down as clan head.','info');}}]});}}
var _chAge=ageUp; ageUp=function(){var a=S&&S.age;var r=_chAge.apply(this,arguments);if(S&&S.alive&&S.age!==a){try{khYear();}catch(e){if(window.SL_DEBUG)throw e;}}return r;};
var _chMenu=menu; menu=function(){_chMenu();var cl=$('m-close');if(!cl||!S||!khIsHead())return;cl.insertAdjacentHTML('beforebegin','<button class="btn" id="m-clan">👑 Clan head powers</button>');$('m-clan').onclick=function(){$('menu').classList.remove('on');khModal();};};
var _chRender=render; render=function(){_chRender();if(HEADLESS||!S||tab!=='ninja'||!khIsHead())return;var m=$('main'),h2=m&&m.querySelector?m.querySelector('h2'):null;if(h2&&!$('ch-card')){var c=khEnsure();h2.insertAdjacentHTML('afterend','<div class="card" id="ch-card"><b>👑 Head of the '+esc(cname(S.clan))+'</b><div class="muted">Clan power '+c.power+' · treasury '+fmt(c.treasury)+' · '+c.ap+'/3 clan actions</div><button class="btn" id="ch-open">Open clan powers</button></div>');$('ch-open').onclick=function(){khModal();};}};
/* the named heir (or, with none named, a child of the clan) inherits the headship when you continue as them */
var _chCont=continueAs; continueAs=function(id,cid){var was=S&&khIsHead(),old=S&&S.ch,clan=S&&S.clan;var r=_chCont.apply(this,arguments);
  try{if(was&&S&&S.clan===clan&&(!old.heir||old.heir===id)){p4ensure(S);S.posts=S.posts||[];if(S.posts.indexOf('clan_head')<0)S.posts.push('clan_head');
    S.ch={treasury:old.treasury||0,grounds:old.grounds,library:old.library,power:old.power,army:0,absorbed:(old.absorbed||[]).slice(),sealed:old.sealed,transplant:old.transplant,locked:old.locked};
    log('👑 As heir you inherit the headship of the '+cname(S.clan)+'.','good');save();}}catch(e){if(window.SL_DEBUG)throw e;}return r;};
try{if(window.P4){P4.overthrow=p4overthrow;if('canOverthrow' in P4)P4.canOverthrow=p4canOverthrow;}}catch(e){}
