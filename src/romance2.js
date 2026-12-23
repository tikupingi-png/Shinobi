/* ---------- Relationships fix (romance2.js, v0.5.27): Tiku couldn't marry Tsunade ----------
   Inlined last (ROMANCE2 placeholder). Why it failed before:
   - the age gap limit was 12 years (Tsunade is 16 years older than most players), and the Interact menu simply hid the
     romance buttons without saying why;
   - you could only meet canon characters by chance (missions/events), so many were never "met";
   - a spouse had no Interact button, and a canon spouse did not age or die with their canon timeline.
   Now:
   - 🔍 Seek someone out (People tab): spend 1 talk to find a shinobi you haven't met (75% chance).
   - Every opposite-sex canon character's Interact menu has a 💞 Romance section with the path and a ✓/✗ checklist:
     met → bond 30 → 💞 dates → bond 60 → 💍 Propose (both 18+, age gap up to 20 years, not family, you are single).
     Same sex: platonic only, and the menu says so.
   - The spouse is real: shown under People → Partner with "lives with you", 💬 Interact (talk, meals, gifts, 💑 date night...),
     in the family tree, and a canon spouse keeps their canon age and dies when their canon life ends. */
var RX_GAP=20,RX_DATE=30,RX_PROP=60,RX_DATE_COST=300,RX_SEEK=0.75;
function rxAge(x){return charAgeIn(x,curYear());}
function rxSpouseOf(id){return !!(S&&S.partner&&S.partner.alive&&S.partner.charId===id);}
/* who can be romanced: opposite sex, both 16+, gap <= RX_GAP, not family, single, alive, not Ōtsutsuki */
courtable=function(x){if(!x||!S)return false;var a=rxAge(x);return a!=null&&sexOf(x)!==S.sex&&S.age>=16&&!hasPartner()&&x.clan!=='clan_otsutsuki'&&charMeetable(x)&&a>=16&&Math.abs(a-S.age)<=RX_GAP&&!rmIsFamily(x.id)&&!(S.killed&&S.killed[x.id]!=null);};
try{famAPI.courtable=courtable;}catch(e){}
/* the checklist shown in the menu: [ok, text] */
function rxSteps(x){var a=rxAge(x),n=npc(x.id),nm=x.name.split(' ')[0],gap=Math.abs(a-S.age),r=[];
  r.push([isMet(x),'You have met '+nm]);
  r.push([!rmIsFamily(x.id),nm+' is not your family']);
  r.push([!hasPartner(),hasPartner()?'You are married to '+S.partner.name:'You are single']);
  r.push([gap<=RX_GAP,'Age gap '+gap+' years (max '+RX_GAP+')']);
  r.push([S.age>=16&&a>=16,'Both 16+ to date (you '+S.age+', '+nm+' '+a+')']);
  r.push([(n.rel||0)>=RX_DATE,'Bond '+RX_DATE+'+ for dates (now '+(n.rel||0)+')']);
  r.push([(n.rel||0)>=RX_PROP,'Bond '+RX_PROP+'+ to propose (now '+(n.rel||0)+')']);
  r.push([S.age>=18&&a>=18,'Both 18+ to marry']);
  return r;}
function rxBlock(x){var s=rxSteps(x);for(var i=0;i<s.length;i++){if(!s[i][0]&&i<5)return s[i][1];}return '';}
function rxPropChance(n){return clamp(0.4+(n.rel||0)/150+(n.dates||0)*0.04,0.3,0.97);}
function rxRomanceHTML(x){var n=npc(x.id),nm=x.name.split(' ')[0];
  if(sexOf(x)===S.sex)return '<div class="card muted" style="margin-top:8px">🤝 With '+esc(nm)+' it can only be friendship (romance is only with the opposite sex here).</div>';
  var st=rxSteps(x),blk=rxBlock(x),datingMe=rxSpouseOf(x.id)&&S.partner&&S.partner.status==='dating',canDate=(datingMe?r154Eligible(S.partner):!blk&&(n.rel||0)>=RX_DATE)&&relLeft()>0&&S.ryo>=RX_DATE_COST,canProp=datingMe&&r154Ready(S.partner)&&relLeft()>0,canFlirt=(datingMe||!blk)&&relLeft()>0;
  var h='<h3 style="margin:10px 0 4px">💞 Romance</h3><div class="muted" style="font-size:12.5px">Path: meet → bond '+RX_DATE+' → 💞 dates → bond '+RX_PROP+' → 💍 propose → engaged → 💒 wedding.'+(n.dates?' Dates so far: '+n.dates+'.':'')+'</div><div style="font-size:13px;margin:4px 0">'+
    st.map(function(q){return '<div>'+(q[0]?'✅':'❌')+' '+esc(q[1])+'</div>';}).join('')+'</div><div class="soc-g">'+
    '<button class="btn soc-b" data-rx="flirt"'+(canFlirt?'':' disabled')+'>💘 Flirt<small>1 talk</small></button>'+
    '<button class="btn soc-b" data-rx="date"'+(canDate?'':' disabled')+'>💞 Go on a date<small>1 talk · '+RX_DATE_COST+' ryō</small></button>'+
    '<button class="btn soc-b" data-rx="propose"'+(canProp?'':' disabled')+'>💍 Propose after dating<small>'+(canProp?Math.round(rxPropChance(n)*100)+'% yes':'bond '+RX_PROP+'+')+'</small></button></div>';
  return h;}
function rxClose(){modalOn=false;$('modal').classList.remove('on');modalQ=[];}
function rxSay(t,x){queueModal({title:t,text:x,choices:[{text:'OK'}]});}
function rxDate(id){var x=CHAR[id],n=npc(id);if(!x||rxBlock(x)){toast(rxBlock(x)||'Not available');return;}if((n.rel||0)<RX_DATE){toast('Bond '+RX_DATE+'+ first');return;}
  if(S.ryo<RX_DATE_COST){toast('Not enough ryō');return;}if(!useRel())return;S.ryo-=RX_DATE_COST;
  var g=ri(6,12)+(n.crush?2:0);n.rel=clamp((n.rel||0)+g,-100,100);n.crush=1;n.dates=(n.dates||0)+1;S.happiness=clamp(S.happiness+3,0,100);try{socSet(n,'happy');}catch(e){}
  var nm=x.name.split(' ')[0],line=pickA(['You and '+nm+' walked along the river until the lanterns came on.','Dinner at a quiet place. '+nm+' laughed more than you expected.','You watched the fireworks with '+nm+'.','A whole afternoon at the hot springs town with '+nm+'.']);
  log('💞 Date with '+x.name+' (bond +'+g+').','good');save();render();rxSay('💞 '+x.name,line+' Bond '+n.rel+'/'+RX_PROP+'.');}
function rxPropose(id){var x=CHAR[id],n=npc(id);if(!x||rxBlock(x)){toast(rxBlock(x)||'Not available');return;}
  if((n.rel||0)<RX_PROP){toast('Bond '+RX_PROP+'+ first');return;}if(S.age<18||rxAge(x)<18){toast('Both must be 18+');return;}if(relLeft()<=0){toast('No relationship actions left this year. Age up!');return;}
  if(R()<rxPropChance(n)){var keep=n.rel;n.rel=Math.max(n.rel,95);var _R=R;R=function(){return 0;}; // the roll was made here; let the old chain marry
    try{courtChar(id);}finally{R=_R;}
    if(rxSpouseOf(id)){var p=S.partner;p.rel=keep;n.st='spouse';n.rel=keep;p.sex=sexOf(x);p.role=p.sex==='f'?'Wife':'Husband';
      log('💍 '+x.name+' said yes! You are married. '+x.name.split(' ')[0]+' moves in with you.','good');save();render();
      rxSay('💍 '+x.name+' said yes!','You are married. '+x.name.split(' ')[0]+' moves in with you. Find your '+(p.sex==='f'?'wife':'husband')+' under People → Partner and in your family tree.');}
    else{n.rel=keep;save();render();}return;}
  useRel();n.rel=clamp((n.rel||0)-8,0,100);log('💔 '+x.name+' said not yet.','bad');save();render();
  rxSay('💔 Not yet',x.name+' said not yet. Bond −8 ('+n.rel+'). More dates make a yes more likely.');}
/* the Interact menu: a canon spouse opens as your partner; canon opposite-sex characters get the Romance section */
var _rxSocFam=socFam;socFam=function(id){if(id==='partner')return S.partner&&S.partner.alive?S.partner:null;return _rxSocFam(id);};
var _rxMenu=socMenu;socMenu=function(kind,id){
  if(kind==='c'&&rxSpouseOf(id))return socMenu('f','partner');
  var q=queueModal;queueModal=function(m){queueModal=q;if(m&&m.html){
      m.html=m.html.replace(/<button class="btn soc-b" data-soc="(flirt|court)"[^>]*>[^<]*(<small>[^<]*<\/small>)?<\/button>/g,'');
      if(kind==='c'&&CHAR[id])m.html+=rxRomanceHTML(CHAR[id]);
      if(kind==='f'&&id==='partner')m.html+='<div class="soc-g" style="margin-top:6px"><button class="btn soc-b" data-rx="night"'+(relLeft()>0&&S.ryo>=RX_DATE_COST?'':' disabled')+'>💑 Date night<small>1 talk · '+RX_DATE_COST+' ryō</small></button>'+
        (S.partner.status==='dating'?'<button class="btn soc-b" data-rx="ask"'+(r154Ready(S.partner)&&relLeft()>0?'':' disabled')+'>💍 Propose<small>'+(r154Ready(S.partner)?Math.round(r154Yes(S.partner)*100)+'% yes':'bond 60+, both 18+')+'</small></button>':'')+
        (S.partner.status==='engaged'?'<button class="btn soc-b" data-rx="wed"'+(r154Vow(S.partner)?'':' disabled')+'>💒 Wedding<small>small or big</small></button>':'')+'</div>';
      var b=m.bind;m.bind=function(){if(b)b.apply(this,arguments);Array.prototype.forEach.call($('mbox').querySelectorAll('[data-rx]'),function(el){el.onclick=function(){var a=el.getAttribute('data-rx');rxClose();
        if(a==='flirt')socAct('c',id,'flirt');if(a==='date')rxDate(id);if(a==='propose')rxPropose(id);if(a==='night')rxNight();if(a==='ask')propose();if(a==='wed')r154WedMenu();};});};}
    return q.apply(this,arguments);};
  try{return _rxMenu.apply(this,arguments);}finally{queueModal=q;}};
function rxNight(){var p=S.partner;if(!p||!p.alive||!r154Eligible(p))return;if(S.ryo<RX_DATE_COST){toast('Not enough ryō');return;}if(!useRel())return;S.ryo-=RX_DATE_COST;var g=ri(5,10);p.rel=clamp(p.rel+g,0,100);S.happiness=clamp(S.happiness+4,0,100);try{socSet(p,'happy');}catch(e){}
  p.dates=(p.dates||0)+1;rxSync();log('💑 Date night with '+p.name+' (bond +'+g+').','good');save();render();}
/* flirting with a canon character needs a meeting first */
var _rxAct=socAct;socAct=function(kind,id,a){if((a==='flirt'||a==='court')&&(kind!=='c'||!CHAR[id]||rxBlock(CHAR[id]))){toast('Not available');return;}var r=_rxAct.apply(this,arguments);if(kind==='f'&&id==='partner')rxSync();return r;};
/* a canon spouse: bond is shared, age follows canon, they die when their canon life ends; a death on duty ends their canon life too */
function rxSync(){var p=S&&S.partner;if(!p||!p.charId)return;var x=CHAR[p.charId];if(!x)return;var n=npc(p.charId);
  if(p.alive){n.rel=p.rel;n.st=p.status==='married'?'spouse':p.status;n.met=1;var a=rxAge(x);if(a!=null)p.age=a;p.sex=sexOf(x);p.role=r154Role(p);}}
var _rxFY=famYear;famYear=function(){var p=S&&S.partner,cid=p&&p.alive&&p.charId,was=cid&&p.alive;var r=_rxFY.apply(this,arguments);
  try{if(cid&&S.partner===p){var y=curYear();
    if(was&&!p.alive){S.killed=S.killed||{};if(S.killed[cid]==null)S.killed[cid]=y;npc(cid).dead=y;}
    else if(p.alive&&!canonAlive(cid)){p.alive=false;p.status='widowed';S.happiness=clamp(S.happiness-ri(15,30),0,100);S.trauma=Math.max(S.trauma||0,Math.max(50,p.rel));log('🕯️ '+p.name+' died.','bad');try{syncTree();}catch(e){}}
    rxSync();}}catch(e){if(window.SL_DEBUG)throw e;}return r;};
/* marriages from any path get a role (Wife/Husband) so the Interact menu reads right */
var _rxMarry=marry;marry=function(){var r=_rxMarry.apply(this,arguments);try{var p=S.partner;if(p){if(!p.sex)p.sex=S.sex==='f'?'m':'f';p.role=r154Role(p);if(p.node&&S.tree[p.node]){S.tree[p.node].charId=p.charId;S.tree[p.node].sex=p.sex;}if(p.charId)rxSync();}}catch(e){}return r;};
/* People tab: partner card says they live with you and has Interact; the single text explains the path; 🔍 seek someone out */
var _rxFam=famPeopleHTML;famPeopleHTML=function(){try{rxSync();}catch(e){}var h=_rxFam.apply(this,arguments),p=S.partner;
  if(p&&p.alive&&p.status==='married'){if(!p.role)p.role=(p.sex==='f'?'Wife':'Husband');
    h=h.replace(/<span class="muted">Target family size: (\d+)<\/span>/,function(m,t){return '<span class="muted">🏠 Lives with you'+(p.charId?' · canon':'')+' · wants '+t+' '+(+t===1?'child':'children')+'</span>'+(S.age>=4?'<button class="chip actchip" data-a="soc" data-g="f|partner">💬 Interact</button>':'');});}
  h=h.replace(/Not married\. Propose to a canon character[^<]*/,'Not married. To marry a canon character: open 💬 Interact on their card below. The 💞 Romance section shows what is missing: meet them, bond '+RX_DATE+' → go on dates, bond '+RX_PROP+' → 💍 propose (opposite sex, both 18+, age gap up to '+RX_GAP+' years). Your family may also arrange a match, or you can marry for a clan alliance.');
  return h;};
function rxSeekList(){var PL=peopleLists();return PL.list.filter(function(x){return !isMet(x)&&canonAlive(x.id);});}
function rxSeek(id){var x=CHAR[id];if(!x||isMet(x))return;if(!useRel())return;
  if(R()<RX_SEEK){meetChar(id,'you sought them out');var n=npc(id);n.rel=Math.max(n.rel||0,5);save();render();rxSay('👋 '+x.name,'You found '+x.name+' and introduced yourself. You can now 💬 Interact with them on the People tab.');}
  else{save();render();rxSay('🔍 '+x.name,x.name+' was away. Try again another time.');}}
function rxSeekMenu(){var L=rxSeekList();if(!L.length){toast('You have met everyone around you.');return;}
  var h='<div class="muted" style="margin-bottom:6px">Each try uses 1 talk (💬 '+relLeft()+' left this year), '+Math.round(RX_SEEK*100)+'% chance to find them.</div>'+L.map(function(x){var _xp=(typeof window._portraitHTML==='function')?window._portraitHTML(x):'';return '<div class="card" style="display:flex;align-items:center;gap:8px">'+_xp+'<div class="grow"><b>'+esc(x.name)+'</b><div class="muted">'+esc(x.role||'')+' · age '+rxAge(x)+'</div></div><button class="chip actchip" data-seek="'+x.id+'"'+(relLeft()>0?'':' disabled')+'>🔍 Seek out</button></div>';}).join('');
  queueModal({title:'🔍 Seek someone out',html:h,choices:[{text:'Close'}],bind:function(){Array.prototype.forEach.call($('mbox').querySelectorAll('[data-seek]'),function(el){el.onclick=function(){var id=el.getAttribute('data-seek');rxClose();rxSeek(id);};});}});}
var _rxPT=peopleTab;peopleTab=function(){var h=_rxPT.apply(this,arguments);try{
    h=h.replace(/(<div class="card muted">🔒 \d+ shinobi you haven’t met yet\.[^<]*)<\/div>/,'$1 <button class="chip actchip" data-a="rxseek">🔍 Seek someone out</button></div>');
    if(S.partner&&S.partner.alive&&S.partner.status==='married'&&S.partner.charId)h=h.replace('<button class="chip actchip" data-a="soc" data-g="c|'+S.partner.charId+'"','<span class="chip ok">💍 '+(S.partner.sex==='f'?'Your wife':'Your husband')+'</span> <button class="chip actchip" data-a="soc" data-g="c|'+S.partner.charId+'"');}catch(e){}return h;};
var _rxBind=bindMain;bindMain=function(){var r=_rxBind.apply(this,arguments);try{Array.prototype.forEach.call($('main').querySelectorAll('[data-a="rxseek"]'),function(b){b.onclick=rxSeekMenu;});}catch(e){}return r;};
var RX={steps:rxSteps,block:rxBlock,date:rxDate,propose:rxPropose,seek:rxSeek,seekList:rxSeekList,night:rxNight,sync:rxSync,romanceHTML:rxRomanceHTML,GAP:RX_GAP,famHTML:function(){return famPeopleHTML();},peopleTab:function(){return peopleTab();},socAct:function(k,i,a){return socAct(k,i,a);},courtable:function(x){return courtable(x);},menu:function(k,i){return socMenu(k,i);}};window.RX=RX;
