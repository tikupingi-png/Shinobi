/* ---------- Clan life for members who don't lead (clanlife.js, v0.5.72) ----------
   Tiku (Dec 18): things to do with your clan when you are not the head. mb* prefix, state S.mb = {rk, ap, apY, ms, fest, meet, kid, plot, plotY, caught, forb, duelY}.
   🏯 Your clan card on the Ninja tab (members of a clan, not the head) opens the clan screen. 3 clan actions a year.
   - Ranks: Member → Trusted (standing 50 + 2 clan missions) → Elder (standing 75, age 35+ or level 40+) → Heir (the head names you: standing 85, level 30).
   - 📚 Clan library: shelves by rank (Member D/C, Trusted B/A, Elder S). Study a clan jutsu straight off the shelf (no earlier nodes needed,
     mastery still applies) or read for mastery. 📕 Forbidden shelf: the elders vote on letting you in.
   - 📋 Missions from the head, 🧓 training with an elder, 🗳️ clan meetings with faction votes, ⚔️ duels with the rival clan,
     🎎 festivals and ceremonies (once a year), 🧒 mentoring clan kids, 🗡️ quietly plotting against the head (a later challenge is easier). */
var MB_RK=['Member','Trusted','Elder','Heir'],MB_RK_I=['🏠','🤝','🧓','👑'],MB_SHELF=['DC','BA','S','S'];
var MB_FORB={clan_uzumaki:['tq_uzumaki_reaper_death_seal'],clan_sarutobi:['tq_sarutobi_reaper_pact'],clan_shimura:['tq_shimura_cursed_seal_of_sealing'],clan_senju:['tq_senju_multi_shadow_clone'],clan_chinoike:['tq_chinoike_blood_oath']};
function mbOn(){return !!(S&&S.alive&&S.clan&&S.clan!=='clanless'&&CLAN[S.clan]&&!khIsHead()&&(S.age>=12||(RANK_IDX[S.rank]||0)>=2));}
function mbS(){if(!S)return null;var m=S.mb;if(!m||typeof m!=='object')m=S.mb={rk:0,ms:0,plot:0};var y=curYear();if(m.apY!==y){m.apY=y;m.ap=3;}return m;}
function mbStand(){return typeof S.clanStanding==='number'?S.clanStanding:50;}
function mbCs(d){S.clanStanding=clamp(mbStand()+d,0,100);}
function mbUse(){var m=mbS();if(m.ap<=0){toast('No clan actions left this year. Age up!');return false;}m.ap--;return true;}
function mbHeadName(){var h=khHeadChar();return h?h.name:'the clan head';}
function mbRankUp(){var m=mbS(),st=mbStand(),old=m.rk;
  if(m.rk<1&&st>=50&&(m.ms||0)>=2)m.rk=1;
  if(m.rk===1&&st>=75&&(S.age>=35||S.level>=40))m.rk=2;
  if(m.rk>old)log(MB_RK_I[m.rk]+' The clan now counts you as '+(m.rk===1?'a Trusted member':'an Elder')+' of the '+cname(S.clan)+'.','good');
  if(m.rk>0&&st<30){m.rk=Math.max(0,m.rk-1);log('🏠 Your standing fell. The clan no longer counts you as '+MB_RK[m.rk+1]+'.','bad');}}
/* 📚 library */
function mbShelf(){var m=mbS(),s='';for(var i=0;i<=Math.min(m.rk,2);i++)s+=MB_SHELF[i];return s;}
function mbLibList(){var sh=mbShelf();return CLAN[S.clan].nodes.filter(function(n){if(n.type!=='technique'||n.pf||S.learned[n.id]||(n.branch||'').indexOf('mangekyo')===0||sh.indexOf(n.rank)<0)return false;
  if(typeof NZ_FTG_NODES!=='undefined'&&NZ_FTG_NODES[n.id])return false;var t=(n.technique_ids||[])[0];if(!t||!D.techs[t]||(typeof TC_FORBID!=='undefined'&&TC_FORBID[t]))return false;
  var r=n.requirements||{},kgs=(r.kekkei_genkai||[]).concat(r.kg?[r.kg]:[]);if(!kgs.every(function(k){return hasKG(k);}))return false;if(n.nzAff&&typeof nzAff==='function'&&!nzAff())return false;return true;});}
function mbStudy(id){var n=findNode(id);if(!n||LEGEND.stop(n)||!mbUse())return;var b=PATHS.why(n)||mtBlock(n);if(b){mbS().ap++;toast('Not yet: '+b);return;}
  mbCs(1);if(LW.strong(n)&&LW.manual()){LW.earn(n,{k:'box'});return;}log('📚 In the clan library you study '+n.name+' straight from the old scrolls.','good');mtLearn(n.id,{hint:'the '+cname(S.clan)+' library',free:true});}
function mbRead(){if(!mbUse())return;var g=ri(20,35);mtAdd('clan',g);gainXP(10+S.level,'study');log('📚 You read in the clan library (🩸 Clan & Bloodline mastery +'+g+').','info');save();render();}
function mbForb(){var m=mbS(),L=(MB_FORB[S.clan]||[]).filter(function(t){return D.techs[t]&&!(typeof tcKnown==='function'&&tcKnown(t));});if(!L.length){toast('Your clan keeps no forbidden scroll you could learn.');return;}
  if(m.forb===curYear()){toast('The elders already voted this year.');return;}if(!mbUse())return;m.forb=curYear();
  var f=khFac(),p=0.1+m.rk*0.15+(mbStand()-50)/200+((f.el||50)-50)/200;if(S.rank==='kage')p+=0.2;p=clamp(p,0.05,0.85);
  if(R()<p){var t=L[0],n=tcTarget(t);log('📕 The elders vote to open the forbidden shelf for you: '+D.techs[t].n+'.','good');var big=LEGEND.counts(n)&&!LEGEND.has(n);if(mtBlock(n)||big){var tc=tcS();tc.inh=tc.inh||[];tc.inh.push({t:t,c:null});log('📕 You copy the scroll. '+(big?'An S-rank jutsu has to be chosen; until then it waits in your drawer.':'You’ll need it when you’re older.'),'info');save();render();}else{S.lib=S.lib||{};if(n.open)S.lib[n.id]=1;mtLearn(n.id,{hint:'the forbidden shelf',free:true});}}
  else{mbCs(-2);log('📕 The elders vote no. The forbidden shelf stays closed to you.','bad');save();render();}}
/* 📋 missions, 🧓 elders, ⚔️ rival duels */
function mbMission(){if(!mbUse())return;var m=mbS(),rk=['C','B','A','A'][m.rk],hn=mbHeadName(),job=pickA(['escort a clan elder to a meeting','recover a stolen clan scroll','guard the clan compound at night','track a deserter who knows clan secrets','settle a land dispute at the border farms']);
  fight({kind:'duel',rank:rk,title:'📋 Clan mission: '+job,enemy:genEnemy(rk),lethal:false,onEnd:function(r){try{if(r==='win'){m.ms=(m.ms||0)+1;mbCs(4);var ry={C:800,B:2000,A:5000}[rk];S.ryo+=ry;log('📋 '+hn+' sent you to '+job+'. Done (+4 clan standing, +'+fmt(ry)+' ryō).','good');mbRankUp();}else{mbCs(-2);log('📋 You failed the clan mission ('+job+').','bad');}save();render();}catch(e){if(window.SL_DEBUG)throw e;}}});}
function mbElder(){if(!useTrain())return;if(!mbUse()){S.tp=trainLeft()+1;return;}var g=ri(25,40);mtAdd('clan',g);var L=mbLibList().filter(function(n){return !mtBlock(n)&&n.rank!=='S';});
  if(L.length&&R()<0.25){var n=pickA(L);log('🧓 A clan elder trains you hard and, pleased, shows you '+n.name+'.','good');if(LW.strong(n)&&LW.manual())LW.earn(n,{k:'elder',ref:'eld:'+S.clan,cl:S.clan});else mtLearn(n.id,{hint:'a clan elder',free:true});}
  else{log('🧓 You train with a clan elder (🩸 Clan & Bloodline mastery +'+g+').','info');save();render();}}
function mbRival(){var r=CLAN[S.clan].rival;return r&&CLAN[r.clan]?r.clan:null;}
function mbDuel(){var rc=mbRival(),m=mbS();if(!rc){toast('Your clan has no sworn rival.');return;}if(m.duelY===curYear()){toast('One rival duel a year.');return;}if(!mbUse())return;m.duelY=curYear();
  var rk=pickA(['B','B','A']),cc=typeof pickCanon==='function'?(pickCanon({clan:rc,minAge:14,maxAge:65,allowKage:false})||pickCanon({excludeVillage:S.village,minTier:rk,minAge:14,maxAge:65,allowKage:false})):null;
  var en=cc&&typeof stEnemy==='function'?stEnemy(cc.name,cc.id,rk):genEnemy(rk,{generic:1});if(!cc)en.name=nameFor(R()<0.5?'f':'m')+' '+cname(rc);fight({kind:'duel',rank:en.tier||'B',title:'⚔️ '+cname(S.clan)+' vs '+cname(rc),enemy:en,lethal:false,onEnd:function(r){try{
    if(r==='win'){mbCs(5);S.rel=S.rel||{};S.rel[rc]=clamp((S.rel[rc]||0)-3,-100,100);S.rep=(S.rep||0)+2;log('⚔️ You beat '+en.name+' in front of both clans (+5 clan standing).','good');}else{mbCs(-2);log('⚔️ '+en.name+' beat you. The '+cname(rc)+' will talk about it for a year.','bad');}save();render();}catch(e){if(window.SL_DEBUG)throw e;}}});}
/* 🗳️ meetings */
var MB_MEET=[
 {t:'An alliance marriage',x:'The head wants to marry a young heir into another clan for an alliance.',o:[['Back the match',{el:3,main:3,yt:-3}],['Speak against it',{yt:4,br:2,el:-3}]]},
 {t:'The Kage’s request',x:'The Kage asks the clan for more shinobi at the border.',o:[['Send them',{main:3,el:2,br:-2}],['Keep them home',{br:3,yt:2,main:-3}]]},
 {t:'The training grounds',x:'Should clan money go to new training grounds or to the families?',o:[['Training grounds',{yt:4,main:2,br:-2}],['The families',{br:4,el:1,yt:-2}]]},
 {t:'Old traditions',x:'Elders want the old coming-of-age trials back; the young call them cruel.',o:[['Bring them back',{el:4,main:1,yt:-4}],['Leave them in the past',{yt:4,br:2,el:-4}]]},
 {t:'The branch families',x:'Branch families ask for a voice in clan decisions.',o:[['Give them a voice',{br:5,yt:2,el:-3,main:-2}],['Keep the old order',{el:3,main:3,br:-5}]]},
 {t:'A missing-nin cousin',x:'A clan member who deserted wants to come home.',o:[['Let them return',{yt:3,br:2,el:-2}],['Turn them away',{el:3,main:2,yt:-2}]]}];
function mbMeet(){var m=mbS();if(m.meet===curYear()){toast('The clan meets once a year.');return;}if(!mbUse())return;m.meet=curYear();var q=pickA(MB_MEET),f=khFac();
  queueModal({title:'🗳️ Clan meeting: '+q.t,text:q.x+' Your voice counts more as '+MB_RK[m.rk]+'.',choices:q.o.map(function(o){return {text:o[0],fn:function(){
    var sc=0;Object.keys(o[1]).forEach(function(k){sc+=o[1][k]*((f[k]||50)/50);});sc+=m.rk*2+(mbStand()-50)/10+ri(-4,4);
    Object.keys(o[1]).forEach(function(k){khF(k,Math.round(o[1][k]/2));});
    if(sc>0){mbCs(3);log('🗳️ Clan meeting ('+q.t+'): your side won ('+o[0]+'). +3 clan standing.','good');}else{mbCs(-1);log('🗳️ Clan meeting ('+q.t+'): the vote went against you.','info');}mbRankUp();save();render();}};})});}
/* 🎎 festivals, 🧒 mentoring */
function mbFest(){var m=mbS();if(m.fest===curYear()){toast('The clan festival is once a year.');return;}if(!mbUse())return;m.fest=curYear();var cost=Math.min(S.ryo,500);S.ryo-=cost;
  var ev=pickA(['the clan’s founding festival','a coming-of-age ceremony','the memorial for the clan’s fallen','a wedding in the main house','the summer lantern night']);S.happiness=clamp(S.happiness+ri(5,10),0,100);mbCs(2);
  var mates=D.chars.filter(function(c){return c.clan===S.clan&&canonAlive(c.id)&&charMeetable(c);});var x=mates.length?pickA(mates):null,extra='';
  if(x){if(!isMet(x))meetChar(x.id,'the clan festival');tcAddBond(x.id,ri(4,8));extra=' You spent the evening with '+x.name+'.';}
  log('🎎 You went to '+ev+'.'+extra,'good');save();render();}
function mbKids(){var m=mbS();if(m.kid===curYear()){toast('You already mentored the clan kids this year.');return;}if(S.age<18){toast('You are a kid yourself.');return;}if(!mbUse())return;m.kid=curYear();m.kids=(m.kids||0)+ri(2,4);
  mbCs(3);S.rep=(S.rep||0)+1;S.happiness=clamp(S.happiness+3,0,100);khF('yt',3);log('🧒 You spent a day teaching the clan’s children ('+m.kids+' kids mentored so far). +3 clan standing.','good');save();render();}
/* 🗡️ plotting */
function mbPlot(){var m=mbS();if(m.plotY===curYear()){toast('Plotting takes time: once a year.');return;}if(!mbUse())return;m.plotY=curYear();
  var risk=0.15+(m.plot>=50?0.1:0);if(R()<risk){m.plot=Math.max(0,m.plot-20);m.caught=(m.caught||0)+1;mbCs(-20);if(m.rk>0)m.rk--;log('🗡️ '+mbHeadName()+' found out you were gathering support against them. Clan standing −20.','bad');save();render();return;}
  var g=ri(10,20);m.plot=Math.min(100,m.plot+g);khF(pickA(['yt','br']),2);log('🗡️ You quietly win more of the clan to your side (support '+m.plot+'/100). '+(m.plot>=60?'You could move against the head now.':''),'info');save();render();}
/* the plot makes the overthrow easier: support 60+ lowers the head's strength and the clan accepts you */
var _mbHE=khHeadEnemy;khHeadEnemy=function(){var e=_mbHE.apply(this,arguments);try{var m=S.mb;if(m&&m.plot>=60){e.lv=Math.max(1,Math.round(e.lv*0.85));e.base=Math.round((e.base||60)*0.9);}}catch(x){}return e;};
var _mbTake=khTakeHead;khTakeHead=function(hc){var m=S.mb;if(m&&m.plot>=60)S.clanStanding=Math.max(S.clanStanding||0,60);var r=_mbTake.apply(this,arguments);if(m){m.plot=0;m.rk=0;}return r;};
/* yearly: rank checks, and an Elder may be named heir; an heir may inherit */
function mbYear(){if(!mbOn())return;var m=mbS();mbRankUp();
  if(m.rk===2&&mbStand()>=85&&S.level>=30&&R()<0.2){m.rk=3;log('👑 '+mbHeadName()+' names you heir to the '+cname(S.clan)+'.','good');}
  if(m.rk===3&&R()<0.08){var hc=khHeadChar();queueModal({title:'👑 The head steps down',text:mbHeadName()+' is stepping down and wants you, the heir, to lead the '+cname(S.clan)+'.',choices:[
    {text:'👑 Accept',fn:function(){khTakeHead(null);save();render();}},{text:'Not yet',fn:function(){log('👑 You asked the head to wait.','info');}}]});}}
var _mbAge=ageUp;ageUp=function(){var a=S&&S.age;var r=_mbAge.apply(this,arguments);if(S&&S.alive&&S.age!==a){try{mbYear();}catch(e){if(window.SL_DEBUG)throw e;}}return r;};
/* the clan screen */
function mbBtn(a,label,sub,dis){return '<button class="btn soc-b" data-mb="'+a+'"'+(dis?' disabled':'')+'>'+label+(sub?'<small>'+sub+'</small>':'')+'</button>';}
function mbHTML(){var m=mbS(),y=curYear(),no=m.ap<=0,rc=mbRival(),L=mbLibList();
  var nx=m.rk===0?'Trusted: standing 50 and 2 clan missions ('+(m.ms||0)+'/2)':m.rk===1?'Elder: standing 75 and age 35 or level 40':m.rk===2?'Heir: the head names an Elder with standing 85 and level 30':'You are the heir';
  var h='<div class="muted" style="margin-bottom:6px">'+MB_RK_I[m.rk]+' <b>'+MB_RK[m.rk]+'</b> of the '+esc(cname(S.clan))+' · standing '+Math.round(mbStand())+' · head: '+esc(mbHeadName())+' · <b>'+m.ap+'</b>/3 clan actions left<br>Next: '+esc(nx)+'</div>';
  h+='<b>🏯 Clan life</b><div class="soc-g" style="margin:4px 0 10px">'+mbBtn('mission','📋 Mission from the head',['C','B','A','A'][m.rk]+'-rank fight',no)+mbBtn('elder','🧓 Train with an elder','1 training',no||trainLeft()<=0)+
    mbBtn('meet','🗳️ Clan meeting','once a year',no||m.meet===y)+mbBtn('duel','⚔️ Rival duel',rc?'vs '+cname(rc):'no rival',no||!rc||m.duelY===y)+mbBtn('fest','🎎 Festival','once a year',no||m.fest===y)+
    mbBtn('kids','🧒 Mentor clan kids','once a year',no||m.kid===y||S.age<18)+mbBtn('plot','🗡️ Plot against the head','support '+(m.plot||0)+'/100 · risky',no||m.plotY===y)+'</div>';
  h+='<b style="display:block;margin-top:4px">📚 Clan library</b> <span class="muted">shelves open to you: '+mbShelf().split('').filter(function(c,i,a){return a.indexOf(c)===i;}).join(', ')+'-rank</span><div class="soc-g" style="margin:4px 0 8px">'+mbBtn('read','📖 Read','Clan mastery',no)+mbBtn('forb','📕 Forbidden shelf','elders vote',false)+'</div>';
  if(L.length)h+=L.slice(0,12).map(function(n){var b=mtBlock(n);return '<div class="card" style="display:flex;align-items:center;gap:8px;margin:3px 0"><div class="grow"><b>'+esc(n.name)+'</b> <span class="muted">'+n.rank+'-rank'+(b?' · '+esc(b):'')+'</span></div><button class="chip actchip" data-mbs="'+n.id+'"'+(no||b?' disabled':'')+'>📚 Study</button></div>';}).join('');
  else h+='<div class="muted">Nothing new on your shelves. Rise in the clan for higher shelves.</div>';
  return h;}
function mbModal(){if(!mbOn())return;mbS();queueModal({title:'🏯 The '+cname(S.clan)+' clan',html:mbHTML(),choices:[{text:'Close'}],bind:function(){var box=$('mbox');function cl(){modalOn=false;$('modal').classList.remove('on');modalQ=[];}
  Array.prototype.forEach.call(box.querySelectorAll('[data-mb]'),function(b){b.onclick=function(){var a=b.getAttribute('data-mb');cl();mbDo(a);};});
  Array.prototype.forEach.call(box.querySelectorAll('[data-mbs]'),function(b){b.onclick=function(){var id=b.getAttribute('data-mbs');cl();mbStudy(id);};});}});}
function mbDo(a){if(!mbOn())return;({read:mbRead,forb:mbForb,mission:mbMission,elder:mbElder,meet:mbMeet,duel:mbDuel,fest:mbFest,kids:mbKids,plot:mbPlot}[a]||function(){})();}
var _mbRender=render;render=function(){_mbRender.apply(this,arguments);if(HEADLESS||!S||tab!=='ninja'||!mbOn())return;var mm=$('main'),h2=mm&&mm.querySelector?mm.querySelector('h2'):null;
  if(h2&&!$('mb-card')){var m=mbS();h2.insertAdjacentHTML('afterend','<div class="card" id="mb-card"><b>🏯 Your clan: '+esc(cname(S.clan))+'</b><div class="muted">'+MB_RK_I[m.rk]+' '+MB_RK[m.rk]+' · standing '+Math.round(mbStand())+' · '+m.ap+'/3 clan actions</div><button class="btn" id="mb-open">Open clan life</button></div>');$('mb-open').onclick=function(){mbModal();};}};
var MBL={ensure:mbS,on:mbOn,html:mbHTML,act:mbDo,study:mbStudy,lib:mbLibList,year:mbYear,rankUp:mbRankUp,MEET:MB_MEET};
