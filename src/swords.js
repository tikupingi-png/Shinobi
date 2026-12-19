/* ---------- Seven Swordsmen of the Mist (swords.js, v0.5.2) ----------
   Inlined after libplus.js (SWORDS placeholder). Kirigakure Chūnin+ can win one of the seven swords:
   - Mizukage's trial for an empty sword, a duel with the current holder (spare or kill), inheriting it when a holder dies,
     or as a reward for war merit. Anyone strong enough can also kill a holder on the road and take the sword.
   - Holding a sword gives the title "Swordsman of the Mist", a ⚔️ branch in the skill tree (3 shared + 3 per sword),
     +15% Taijutsu damage, sparring rivals among the other six, and challengers who try to take it from you.
   - Defectors keep their sword. Lose a challenge and the sword is taken.
   State: S.sw={have,ever,how,y,gone:{name:1},own:{sword:{n,y}},taught:{sword:n},merit}. */
var SW_LIST={
 kubi:{n:'Kubikiribōchō',e:'🗡️',d:'the Executioner’s Blade, which reforges itself from the blood of those it cuts',hold:[['Zabuza Momochi',64,74,null],['Suigetsu Hōzuki',77,999,'char_suigetsu_hozuki']]},
 same:{n:'Samehada',e:'🦈',d:'the living shark-skin blade that shaves and eats chakra',hold:[['Fuguki Suikazan',44,66,null],['Kisame Hoshigaki',66,77,'char_kisame_hoshigaki']]},
 kiba:{n:'Kiba',e:'⚡',d:'the twin lightning fangs, the sharpest swords ever forged',hold:[['Ameyuri Ringo',50,66,null],['Raiga Kurosuki',66,75,null]]},
 nui:{n:'Nuibari',e:'🪡',d:'the long sewing needle that stitches enemies together with wire',hold:[['Kushimaru Kuriarare',50,74,null]]},
 shibuki:{n:'Shibuki',e:'💥',d:'the blasting blade lined with explosive scrolls',hold:[['Jinpachi Munashi',50,74,null]]},
 kabu:{n:'Kabutowari',e:'🔨',d:'the helmet splitter, an axe and hammer joined by a chain',hold:[['Jinin Akebino',50,74,null]]},
 hira:{n:'Hiramekarei',e:'🐟',d:'the twin swords that store chakra and release it in any shape',hold:[['Mangetsu Hōzuki',57,64,'char_mangetsu_hozuki'],['Chōjūrō',74,999,null]]}};
var SW_KEYS=Object.keys(SW_LIST);
function swT(n,r,p,ex,d,sw,more){var e=p?[{k:'d',p:p,s:'taijutsu'}]:[];if(ex)e=e.concat(ex);var t={n:n,r:r,t:'taijutsu',na:null,c:{C:20,B:35,A:60,S:110}[r],cd:{C:1,B:2,A:3,S:5}[r],e:e,p:p,g:p?'off':'buf',cl:'canon',o:1,x:1,sw:sw,d:d};if(more)for(var k in more)t[k]=more[k];return t;}
var SW_T={
 tq_sw_mist_veil:swT('Swordsman’s Mist Veil','C',0,[{k:'b',st:'perception',v:30,t:3}],'A thick mist rolls in. You strike from where they cannot see: better dodging for 3 turns.','*'),
 tq_sw_silent_step:swT('Seven Blades Silent Step','C',300,[{k:'t',s:'bleeding',c:0.3,t:2}],'The Silent Killing art: you are behind them before they hear you. 300 power, may cause bleeding.','*'),
 tq_sw_blade_dance:swT('Mist Swordsman Blade Dance','B',480,null,'The Kirigakure sword style, flowing like water. 480 power.','*'),
 tq_sw_kubi_swing:swT('Executioner’s Swing','B',520,[{k:'t',s:'bleeding',c:0.35,t:2}],'Kubikiribōchō comes down like a guillotine. 520 power.','kubi'),
 tq_sw_kubi_blood:swT('Blood Reforging','A',750,[{k:'h',v:20}],'The blade drinks the blood it spills and mends itself, and you with it: 750 power, heals 20% HP.','kubi'),
 tq_sw_kubi_behead:swT('Silent Decapitation','S',1450,[{k:'t',s:'bleeding',c:0.5,t:3}],'A beheading stroke from the mist. 1450 power.','kubi'),
 tq_sw_same_shred:swT('Shark Skin Shred','B',450,null,'Samehada’s scales shave the flesh and swallow chakra: 450 power, steals chakra.','same',{drain:0.12}),
 tq_sw_same_feast:swT('Samehada Chakra Feast','A',650,[{k:'h',v:20}],'Samehada bites and feeds you the stolen chakra: 650 power, heals 20%, steals a lot of chakra.','same',{drain:0.25}),
 tq_sw_same_fusion:swT('Shark Fusion','S',0,[{k:'b',st:'strength',v:40,t:4},{k:'s',v:1300,t:4}],'You merge with Samehada into a shark-man: big strength boost and a 1300 shield.','same'),
 tq_sw_kiba_fang:swT('Twin Fang Strike','B',520,[{k:'t',s:'shocked',c:0.35,t:1}],'Both Kiba blades crackle with lightning. 520 power.','kiba'),
 tq_sw_kiba_rain:swT('Kiba Lightning Rain','A',880,[{k:'t',s:'paralysed',c:0.3,t:1}],'Lightning falls from the swords like rain. 880 power.','kiba'),
 tq_sw_kiba_descent:swT('Raijin Fang Descent','S',1500,[{k:'t',s:'shocked',c:0.5,t:2}],'You call down a thunderbolt through both fangs. 1500 power.','kiba'),
 tq_sw_nui_thrust:swT('Needle Stitch Thrust','B',460,[{k:'t',s:'bleeding',c:0.35,t:2}],'Nuibari pierces and drags its wire through. 460 power.','nui'),
 tq_sw_nui_bind:swT('Wire Thread Bind','A',650,[{k:'t',s:'bound',c:0.55,t:2}],'Nuibari’s wire sews the enemy in place. 650 power, may bind for 2 turns.','nui'),
 tq_sw_nui_stitch:swT('Long Sword Stitching','S',1350,[{k:'t',s:'bound',c:0.5,t:2}],'One thrust threads every enemy in a line together. 1350 power.','nui'),
 tq_sw_shibuki_blast:swT('Blasting Slash','B',560,[{k:'t',s:'burning',c:0.35,t:2}],'Shibuki’s scrolls explode as it hits. 560 power.','shibuki'),
 tq_sw_shibuki_chain:swT('Scroll Chain Detonation','A',950,null,'Every scroll on the blade goes off at once. 950 power.','shibuki'),
 tq_sw_shibuki_cleave:swT('Great Explosive Cleave','S',1500,[{k:'t',s:'burning',c:0.5,t:3}],'A swing that turns the battlefield into a crater. 1500 power.','shibuki'),
 tq_sw_kabu_split:swT('Helmet Splitter','B',520,[{k:'t',s:'swept',c:0.35,t:1}],'The axe cracks any guard. 520 power.','kabu'),
 tq_sw_kabu_hammer:swT('Chain Hammer Crash','A',820,[{k:'t',s:'paralysed',c:0.3,t:1}],'The hammer drives the axe deep. 820 power.','kabu'),
 tq_sw_kabu_quake:swT('Earthsplitting Kabutowari','S',1400,[{k:'t',s:'swept',c:0.5,t:2}],'Axe and hammer split the ground under the enemy. 1400 power.','kabu'),
 tq_sw_hira_edge:swT('Stored Chakra Edge','B',500,null,'Hiramekarei releases a long blade of stored chakra. 500 power.','hira'),
 tq_sw_hira_hammer:swT('Hiramekarei Hammer Form','A',900,null,'The stored chakra takes the shape of a giant hammer. 900 power.','hira'),
 tq_sw_hira_release:swT('Twin Sword Full Release','S',1500,[{k:'s',v:600,t:2}],'Hiramekarei releases everything it stored: 1500 power and a chakra guard.','hira')};
var SW_NODES=[];
(function(){Object.keys(SW_T).forEach(function(k){if(!D.techs[k])D.techs[k]=SW_T[k];});OPEN_BR.swords='⚔️ Seven Swordsmen';
  var prev={};Object.keys(SW_T).forEach(function(k){var t=SW_T[k],nid='st'+k.slice(2);if(OPEN_BY_ID[nid])return;
    var n={id:nid,type:'technique',name:t.n,rank:t.r,branch:'swords',technique_ids:[k],requires:prev[t.sw]?[prev[t.sw]]:[],requirements:{min_level:1,min_stats:{}},sp_cost:0,open:1,src:'swords',sw:t.sw,rg:1};
    prev[t.sw]=nid;OPEN_NODES.push(n);OPEN_BY_ID[nid]=n;SW_NODES.push(n);});})();
function swS(){if(!S)return null;if(!S.sw||typeof S.sw!=='object')S.sw={};var s=S.sw;s.gone=s.gone||{};s.own=s.own||{};s.taught=s.taught||{};return s;}
function swNodesOf(k){return SW_NODES.filter(function(n){return n.sw===k;});}
/* who holds a sword in year y: you, someone who took it from you, a canon holder, or nobody (vacant) */
function swHolder(k,y){var s=swS(),L=SW_LIST[k];y=y==null?curYear():y;if(s.have===k)return {you:1,n:S.name};
  if(s.own[k])return s.own[k];
  for(var i=0;i<L.hold.length;i++){var h=L.hold[i];if(y>=h[1]&&y<=h[2]&&!s.gone[h[0]]&&!(h[3]&&S.killed&&S.killed[h[3]]!=null))return {n:h[0],cid:h[3],to:h[2]};}
  return null;}
function swVacant(){return SW_KEYS.filter(function(k){return !swHolder(k);});}
function swHeld(){return SW_KEYS.filter(function(k){var h=swHolder(k);return h&&!h.you;});}
function swKiri(){return S.village==='village_kiri';}
function swRankOk(){return (RANK_IDX[S.rank]||0)>=3&&S.age>=14;}
function swIsMe(){var s=swS();return !!(s&&s.have);}
function swName(k){return SW_LIST[k].e+' '+SW_LIST[k].n;}
function swEnemy(k,h,tier){var c=h&&h.cid&&CHAR[h.cid];var en=stEnemy(h?h.n:'Kiri swordsman',c?h.cid:null,tier||(h&&/Kisame|Mangetsu/.test(h.n)?'S':'A'));
  var ids=Object.keys(SW_T).filter(function(t){return SW_T[t].sw===k||SW_T[t].sw==='*';});en.techs=(en.techs||[]).concat(ids);return en;}
function swLearn(k,n){var s=swS(),list=swNodesOf(k),got=s.taught[k]||0,nw=[];
  for(var i=0;i<n&&got<list.length;i++,got++){var nd=list[got];if(!S.learned[nd.id]){S.learned[nd.id]=1;S.lib=S.lib||{};S.lib[nd.id]=1;nw.push(nd.name);}}
  s.taught[k]=got;return nw;}
function swGain(k,how,txt){var s=swS();if(s.have)return;s.have=k;s.ever=1;s.how=how;s.y=curYear();delete s.own[k];
  swLearn('*',3);var nw=swLearn(k,1);S.rep=(S.rep||0)+15;
  log(SW_LIST[k].e+' '+txt+' You now carry '+SW_LIST[k].n+', '+SW_LIST[k].d+'. You are one of the Seven Swordsmen of the Mist.'+(nw.length?' You learn '+nw.join(', ')+'.':''),'good');
  try{if(typeof addMastery==='function')addMastery('taijutsu',30);}catch(e){}save();}
function swLose(byName,why){var s=swS(),k=s.have;if(!k)return;s.own[k]={n:byName,y:curYear()};s.have=null;
  log(SW_LIST[k].e+' '+why+' '+byName+' now carries '+SW_LIST[k].n+'. Its techniques are useless to you without it.','bad');save();}
function swBeat(h,kill){var s=swS();s.gone[h.n]=curYear();if(kill&&h.cid){S.killed=S.killed||{};S.killed[h.cid]=curYear();try{var sn=npc(h.cid);if(!sn.mt){sn.met=1;sn.mt={how:'slain in battle',y:curYear()};}sn.dead=1;}catch(e){}}}

/* ---- yearly events ---- */
function swYear(){if(!S||!S.alive)return;var s=swS(),y=curYear(),pending=false;
  // you hold a sword: learn its next technique, face rivals and challengers
  if(s.have){var k=s.have;if(R()<0.5){var nw=swLearn(k,1);if(nw.length)log(SW_LIST[k].e+' Years with '+SW_LIST[k].n+' teach you '+nw.join(', ')+'.','good');}
    var others=swHeld().filter(function(x){return x!==k;});
    if(others.length&&swKiri()&&R()<0.15){var ok=pickA(others),oh=swHolder(ok);pending=true;
      queueModal({title:'⚔️ A fellow swordsman',text:oh.n+', who carries '+swName(ok)+', finds you at the training grounds. "Seven swords, and only one can be the best. Shall we find out?"',choices:[
        {text:'⚔️ Spar with '+oh.n,fn:function(){stFight('⚔️ Spar: '+oh.n,swEnemy(ok,oh),null,function(){gainXP(300,'swordsman spar');S.rep+=5;stOk('⚔️ You beat '+oh.n+' in a spar. The other swordsmen talk about it for weeks.');},function(){stOk('⚔️ '+oh.n+' wins the spar and grins. "Again next year."','info');});}},
        {text:'🍶 Share a drink instead',fn:function(){stOk('🍶 You and '+oh.n+' trade stories of old swordsmen. Comrades, for now.','info');}}]});}
    else if(R()<0.07){var heldIds=others.map(function(x){var h=swHolder(x);return h&&h.cid;}).filter(Boolean);
      var cc=typeof pickCanon==='function'?(pickCanon({village:'village_kiri',minTier:'B',minAge:15,maxAge:60,allowKage:false,excludeIds:heldIds})||pickCanon({village:'village_kiri',minAge:14,allowKage:false,excludeIds:heldIds})):null;
      var chal=cc?cc.name:(pickA(['Kiri','Mist','Blood'])+' '+pickA(['Ryūgo','Kaname','Shiori','Tetsu','Nagare','Mizore','Hōzan','Sazanami']));pending=true;
      var hunted=!swKiri();
      queueModal({title:hunted?'🌫️ Kiri hunters':'⚔️ A challenger',text:hunted?(cc?cc.name+' and hunter-nin from Kirigakure have tracked you down. They want '+SW_LIST[k].n+' back.':'Hunter-nin from Kirigakure have tracked you down. They want '+SW_LIST[k].n+' back.'):'A Kiri shinobi, '+chal+', challenges you for '+SW_LIST[k].n+'. By swordsman custom you cannot refuse without shame.',choices:[
        {text:'⚔️ Fight',fn:function(){var en=stEnemy(cc?cc.name:(hunted?'Kiri hunter-nin':chal),cc?cc.id:null,'A');stFight(hunted?'🌫️ '+(cc?cc.name:'Kiri hunter-nin'):'⚔️ Challenger: '+chal,en,'A',function(){gainXP(250,'sword defended');S.rep+=6;stOk(SW_LIST[k].e+' You keep '+SW_LIST[k].n+'.');},function(){swLose(cc?cc.name:(hunted?'Kirigakure':chal),'You lose the fight.');});}},
        hunted?null:{text:'🏳️ Hand over the sword',fn:function(){S.rep=Math.max(0,S.rep-10);swLose(chal,'You give up the sword without a fight.');}}].filter(Boolean)});}
    return;}
  if(s.ask===S.age)return;
  // Kirigakure Chūnin+: the four ways in
  if(swKiri()&&swRankOk()){
    // inherit: a canon holder's time ends this year
    var ends=SW_KEYS.filter(function(k){var h=swHolder(k,y);return h&&!h.you&&!s.own[k]&&h.to===y;});
    if(ends.length&&R()<0.35&&(S.rep||0)>=25){var ek=ends[0],eh=swHolder(ek,y);s.ask=S.age;swBeat(eh,false);
      queueModal({title:'⚰️ A sword without a master',text:eh.n+' is gone, and '+swName(ek)+' needs a new holder. The Mizukage names you heir to the sword.',choices:[{text:'⚔️ Take up '+SW_LIST[ek].n,fn:function(){swGain(ek,'inherit','You inherit the sword of '+eh.n+'.');}},{text:'✋ Refuse it',fn:function(){stOk('You refuse the sword. Someone else will carry it.','info');}}]});return;}
    // war merit
    var vac=swVacant();
    if(vac.length&&(S.warMerit||0)>=3&&!s.merit&&R()<0.5){s.merit=1;s.ask=S.age;var mk=pickA(vac);
      queueModal({title:'🎖️ Reward for war merit',text:'For your deeds on the front, the Mizukage offers you '+swName(mk)+', which has no master.',choices:[{text:'⚔️ Accept the sword',fn:function(){swGain(mk,'war','The Mizukage hands you the sword for your war merit.');}},{text:'✋ Decline'}]});return;}
    // trial for an empty sword
    if(vac.length&&((S.rep||0)>=30||S.level>=20)&&R()<0.3){s.ask=S.age;
      queueModal({title:'🌫️ The Mizukage’s trial',text:'The Mizukage is looking for someone to carry '+(vac.length>1?'one of the empty swords':swName(vac[0]))+'. Pass the trial against a veteran swordsman and it is yours.',choices:vac.slice(0,3).map(function(k){return {text:'⚔️ Trial for '+swName(k),fn:function(){stFight('🌫️ Trial for '+SW_LIST[k].n,stEnemy('Veteran swordsman examiner',null,'B'),'B',function(){swGain(k,'trial','You pass the Mizukage’s trial.');},function(){S.health=clamp(S.health-10,1,100);stOk('🌫️ You fail the trial. The examiner tells you to come back stronger.','bad');});}};}).concat([{text:'✋ Not now'}])});return;}
    // duel with a holder
    var held=swHeld();
    if(held.length&&S.level>=25&&R()<0.2){s.ask=S.age;var dk=pickA(held),dh=swHolder(dk);
      queueModal({title:'⚔️ Challenge a swordsman',text:'By old Kiri custom, anyone who defeats a swordsman may claim the sword. '+dh.n+' carries '+swName(dk)+'.',choices:[
        {text:'⚔️ Challenge '+dh.n,fn:function(){stFight('⚔️ Duel: '+dh.n,swEnemy(dk,dh),null,function(){
            queueModal({title:'⚔️ '+dh.n+' is beaten',text:dh.n+' lies at your feet. '+SW_LIST[dk].n+' is yours to take.',choices:[
              {text:'🤝 Spare them and take the sword',fn:function(){swBeat(dh,false);swGain(dk,'duel','You defeat '+dh.n+' and claim the sword. They walk away in shame.');}},
              {text:'🗡️ Finish them, Bloody Mist style',fn:function(){swBeat(dh,true);S.rep+=5;swGain(dk,'kill','You kill '+dh.n+' and pull the sword from their hand.');}}]});},
          function(){S.health=clamp(S.health-25,1,100);stOk('⚔️ '+dh.n+' beats you badly. The sword stays where it is.','bad');});}},
        {text:'✋ Not yet'}]});return;}
  }
  // anyone strong enough can kill a holder on the road and take the sword
  if(!swKiri()&&S.level>=30&&S.age>=16&&R()<0.04){var hk=swHeld();if(!hk.length)return;s.ask=S.age;var rk=pickA(hk),rh=swHolder(rk);
    queueModal({title:'🌫️ A swordsman on the road',text:'On a mission you cross paths with '+rh.n+' of the Seven Swordsmen, carrying '+swName(rk)+'. Their eyes say it ends in blood.',choices:[
      {text:'⚔️ Fight to the death',fn:function(){stFight('⚔️ '+rh.n,swEnemy(rk,rh),null,function(){swBeat(rh,true);swGain(rk,'kill','You kill '+rh.n+' and take the sword. Kirigakure will want it back.');},function(){S.health=clamp(S.health-30,1,100);stOk('🌫️ '+rh.n+' cuts you down and leaves you for dead. You barely survive.','bad');});}},
      {text:'🏃 Avoid the fight',fn:function(){stOk('You slip away into the trees.','info');}}]});}
}
var _swAge=ageUp;ageUp=function(){var a=S&&S.age;var r=_swAge.apply(this,arguments);if(S&&S.alive&&S.age!==a){try{swYear();}catch(e){if(window.SL_DEBUG)throw e;}}return r;};

/* ---- skill tree: the branch only shows once you are a swordsman; sword techniques come from holding the sword ---- */
var _swBlock=nodeBlock;nodeBlock=function(n){if(n&&n.sw){if(S.learned[n.id])return 'learned';return n.sw==='*'?'Become a Swordsman of the Mist':'Carry '+SW_LIST[n.sw].n;}return _swBlock.apply(this,arguments);};
var _swVis=nodeVisible;nodeVisible=function(n){if(n&&n.sw)return !!(S&&S.learned[n.id]);return _swVis.apply(this,arguments);};
/* title */
var _swTitle=rankTitle;rankTitle=function(){var t=_swTitle.apply(this,arguments);return S&&S.sw&&S.sw.have?t+' · Swordsman of the Mist':t;};

/* ---- combat: sword techniques need the sword in hand; Samehada drains chakra; +15% Taijutsu with a sword ---- */
var _swLegal=legal;legal=function(c,f){var L=_swLegal.apply(this,arguments);if(!f||!f.isP)return L;var s=S&&S.sw||{};
  return L.filter(function(x){var tid=x.id&&x.id.indexOf('t:')===0?x.id.slice(2):null,T=tid&&SW_T[tid];if(!T)return true;return T.sw==='*'?!!s.ever:s.have===T.sw;});};
var _swDo=doAction;doAction=function(c,f,o,act){var tid=act&&act.indexOf('t:')===0?act.slice(2):null,T=tid&&SW_T[tid];var r=_swDo.apply(this,arguments);
  if(T&&T.drain&&o&&!c.over){var d=Math.round((o.maxch||0)*T.drain);d=Math.min(d,o.ch||0);if(d>0){o.ch-=d;f.ch=Math.min(f.maxch,f.ch+d);c.log.push('🦈 Samehada eats '+d+' chakra.');}}
  return r;};
var _swDD=dealDamage;dealDamage=function(c,att,def,power,scale,noDodge){var p=power;if(att&&att.isP&&S&&S.sw&&S.sw.have&&scale==='taijutsu')p*=1.15;return _swDD.call(this,c,att,def,p,scale,noDodge);};
try{combatAPI.legal=legal;}catch(e){}

/* ---- menu: the Seven Swordsmen roster ---- */
function swRoster(){var y=curYear(),rows=SW_KEYS.map(function(k){var h=swHolder(k,y);return '<div style="margin:4px 0"><b>'+swName(k)+'</b>: '+(h?(h.you?'<b style="color:var(--good)">you</b>':esc(h.n)):'<i>no master</i>')+'</div>';}).join('');
  queueModal({title:'⚔️ The Seven Swordsmen of the Mist',html:rows,text:'Kiri Chūnin and above can win a sword: the Mizukage’s trial, a duel, inheriting it, or war merit.',choices:[{text:'Close'}]});}
var _swMenu=menu;menu=function(){_swMenu();var cl=$('m-close');if(!cl||!S||!(swKiri()||(S.sw&&S.sw.ever)))return;cl.insertAdjacentHTML('beforebegin','<button class="btn" id="m-sw">⚔️ Seven Swordsmen</button>');$('m-sw').onclick=function(){$('menu').classList.remove('on');swRoster();};};
