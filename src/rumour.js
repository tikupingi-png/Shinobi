/* ---------- Rumours in the yearly news + rivals' children (rumour.js, v0.5.148+): coordinator ideas 15 + 18, Tiku said "Build" ----------
   - 🗣️ Rumours: after the 📰 news, sometimes a rumour goes round (canon deaths, Kage stepping down, your own rise, silly gossip).
     1-3 years later it is checked against YOUR world and resolves ✅ true or ❌ false (save someone and the rumour of their death is
     false). Open rumours + the last resolved ones are on ☰ → 🗣️ Rumours.
   - 🩸 Rivals' children: a rival whose feud ended by death (killed or died) may leave a child who, years later, swears to finish it.
     The child joins S.rivals (warmode.js handles the duels, id stays null so canonAlive never ends it). Playing on as your heir keeps
     ONE unfinished rival ("your parent's rival") and the list of dead rivals whose children may still come. Kept rare (Tiku finds rivals
     annoying): 12%/year, one inherited feud at a time, at most 2 per life.
   State S.ru={l:[{k,id,t,y,due,v,res}],old:[{n,v,y,sur}],kids:n,ky}. Prefix ru*, api window.RU. */
function ruS(){if(!S)return null;if(!S.ru||typeof S.ru!=='object')S.ru={};var r=S.ru;r.l=r.l||[];r.old=r.old||[];r.kids=r.kids||0;return r;}
function ruCharName(id){return CHAR&&CHAR[id]?CHAR[id].name:id;}
function ruKName(k){return k?(k.c&&k.c.name)||k.name||'':'';}
var RU_SILLY=[
  'the Daimyō keeps a fox spirit as his tea master','a giant toad has been seen sleeping in the hot springs of Yugakure','a merchant sells pills that let you breathe fire without chakra',
  'the old ramen cook is secretly a retired ANBU captain','someone found a scroll that turns rice into gold','the Land of Iron will hire shinobi as samurai next year',
  'a ghost haunts the Academy library at night','a fisherman pulled a sword of the Sage of Six Paths out of a lake'];
var RU_SILLY_END=['It was a story told over too much sake.','Nobody ever found any proof.','It turned out to be a merchant’s trick.','The truth was much more boring.'];
function ruPick(y){var out=[],v=S.village,rx=RANK_IDX[S.rank]||0;
  // canon deaths (true or false, decided by your world on the due year)
  var ch=(D.chars||[]).filter(function(c){var t=TL[c.id];return t&&(c.tier==='S'||c.tier==='A')&&canonAlive(c.id,y)&&c.id!==S.canonId&&!(S.killed&&S.killed[c.id]!=null);});
  var soon=ch.filter(function(c){var e=TL[c.id][1];return e>y&&e<=y+3&&!(S.saved&&S.saved[c.id]!=null);}),far=ch.filter(function(c){return TL[c.id][1]>y+8;});
  if(soon.length){var fs=function(){var c=pickA(soon);return {k:'death',id:c.id,due:TL[c.id][1]+1,t:'people whisper that '+c.name+' has enemies closing in and will not see many more winters.'};};out.push(fs,fs);}
  if(far.length)out.push(function(){var c=pickA(far);return {k:'death',id:c.id,due:y+ri(1,3),t:'travellers swear that '+c.name+' is gravely ill and close to the end.'};});
  var k=v&&v!=='village_none'&&!(window.WS&&WS.active())?kageOf(v,y):null;
  var kch=false;try{kch=!!k&&ruKName(kageOf(v,y+3))!==ruKName(k);}catch(e){}
  if(k&&ruKName(k)&&S.rank!=='kage'&&(kch||R()<0.3))out.push(function(){return {k:'kage',v:v,id:ruKName(k),due:y+3,t:'the '+k.title+', '+ruKName(k)+', is tired and will step down soon.'};});
  if(rx>=2&&rx<4&&S.age>=12)out.push(function(){var to=rx+1;return {k:'rank',id:to,due:y+2,t:'people in '+vname(v)+' say you will make '+RANKS[to]+' within two years.'};});
  if(rx>=4&&S.rank!=='kage'&&S.level>=45&&!(window.WS&&WS.active()))out.push(function(){return {k:'kage_me',due:y+3,t:'the elders are quietly asking whether you could be the next '+(VILLAGES[v]?VILLAGES[v].kage:'Kage')+'.'};});
  if(!out.length||R()<0.5)out.push(function(){return {k:'silly',due:y+ri(1,2),t:pickA(RU_SILLY)+'.'};});
  return out.length?pickA(out)():null;}
function ruTruth(r){var y=curYear();
  if(r.k==='death')return !canonAlive(r.id,y);
  if(r.k==='kage'){var k=kageOf(r.v,y);return !k||ruKName(k)!==r.id||S.rank==='kage';}
  if(r.k==='rank')return (RANK_IDX[S.rank]||0)>=r.id;
  if(r.k==='kage_me')return S.rank==='kage';
  return false;}
function ruResolveLine(r,ok){
  if(r.k==='death'){var n=ruCharName(r.id);return ok?n+' is gone, just as people said.':(S.saved&&S.saved[r.id]!=null?n+' still lives, because you changed what was meant to happen.':n+' is alive and well.');}
  if(r.k==='kage')return ok?r.id+' has handed over the Kage’s hat.':r.id+' still wears the Kage’s hat.';
  if(r.k==='rank')return ok?'You did it. The gossips take the credit.':'You did not, and the gossips have moved on to someone else.';
  if(r.k==='kage_me')return ok?'You wear the Kage’s hat now.':'The elders chose to wait. For now.';
  return pickA(RU_SILLY_END);}
function ruYear(){if(!S||!S.alive||S.age<6)return;var s=ruS(),y=curYear();
  s.l.forEach(function(r){if(r.res!=null||y<r.due)return;var ok=false;try{ok=ruTruth(r);}catch(e){}r.res=ok?1:0;r.ry=y;log((ok?'✅ The rumour was true: ':'❌ The rumour was false: ')+ruResolveLine(r,ok),'info');});
  var open=s.l.filter(function(r){return r.res==null;});
  if(open.length<2&&R()<0.3){var r=null;try{r=ruPick(y);}catch(e){if(window.SL_DEBUG)throw e;}
    if(r&&!open.some(function(o){return o.k===r.k&&o.id===r.id;})){r.y=y;s.l.push(r);log('🗣️ Rumour: '+r.t,'info');}}
  var done=s.l.filter(function(r){return r.res!=null;});if(done.length>12)s.l=s.l.filter(function(r){return r.res==null;}).concat(done.slice(-12));}
function ruModal(){var s=ruS(),open=s.l.filter(function(r){return r.res==null;}),done=s.l.filter(function(r){return r.res!=null;}).slice().reverse();
  var h='<div class="muted" style="margin-bottom:6px">Rumours go round after the yearly news. Some are true, some are not; your world decides.</div><h3>Going round</h3>'+
    (open.length?open.map(function(r){return '<div class="card">🗣️ '+esc(r.t)+'<div class="muted">Heard in year '+r.y+'</div></div>';}).join(''):'<div class="muted">Nothing right now.</div>')+
    (done.length?'<h3>Settled</h3>'+done.map(function(r){return '<div class="card muted">'+(r.res?'✅':'❌')+' '+esc(r.t)+'<div>'+esc(ruResolveLine(r,!!r.res))+'</div></div>';}).join(''):'');
  queueModal({title:'🗣️ Rumours',html:h,choices:[{text:'Close'}]});}
/* ---------- rivals' children ---------- */
function ruSur(n){var p=String(n||'').replace(/\(.*?\)/g,'').trim().split(/\s+/);return p.length>1?p[p.length-1]:'';}
function ruRivalYear(){if(!S||!S.alive||S.age<16)return;var s=ruS(),y=curYear();if(!Array.isArray(S.rivals))S.rivals=[];
  S.rivals.forEach(function(r){if(!r||r.ruSeen)return;if(r.done==='killed'||r.done==='died'||r.dead){r.ruSeen=1;s.old.push({n:r.name,v:r.v,y:typeof r.dead==='number'?r.dead:y,sur:ruSur(r.name)});}});
  var active=S.rivals.some(function(r){return r&&r.ruHeir&&!r.done&&!r.dead;});
  if(active||s.kids>=2||s.ky===y)return;
  var c=s.old.filter(function(o){return !o.kid&&y-o.y>=6;});if(!c.length||R()>=0.12)return;
  var o=pickA(c),sex=R()<0.5?'son':'daughter',nm=pickA(FIRST)+(o.sur?' '+o.sur:'');o.kid=nm;s.kids++;s.ky=y;
  S.rivals.push({id:null,name:nm,title:sex+' of '+o.n,v:o.v,y:y,n:0,last:y-1,ruHeir:1,ruKid:1});
  log('🩸 '+nm+', the '+sex+' of your old rival '+o.n+', has sworn to finish the feud. Expect them.','bad');}
/* hooks */
var _ruAge=ageUp;ageUp=function(){var a=S&&S.age,r=_ruAge.apply(this,arguments);if(S&&S.alive&&S.age!==a){try{ruYear();ruRivalYear();}catch(e){if(window.SL_DEBUG)throw e;}}return r;};
var _ruCont=continueAs;continueAs=function(kidId,clanId){var keep=null,old=[],pn=S&&S.name;
  try{var s=ruS();old=JSON.parse(JSON.stringify(s.old.filter(function(o){return !o.kid;})));
    (S.rivals||[]).forEach(function(r){if(!r||r.done||r.dead)return;if(r.id&&typeof canonAlive==='function'&&!canonAlive(r.id,curYear()))return;if(!keep)keep=JSON.parse(JSON.stringify(r));});
    (S.rivals||[]).forEach(function(r){if(r&&(r.done==='killed'||r.done==='died'||r.dead)&&!r.ruKid&&!r.ruSeen)old.push({n:r.name,v:r.v,y:curYear(),sur:ruSur(r.name)});});}catch(e){}
  var res=_ruCont.apply(this,arguments);
  try{if(S&&S.name!==pn){var s2=ruS();s2.old=old;if(keep){if(!Array.isArray(S.rivals))S.rivals=[];keep.title=(keep.title||'rival')+', your parent’s rival';keep.ruHeir=1;keep.n=0;keep.last=curYear();S.rivals.push(keep);
      log('🩸 '+keep.name+' never forgave '+pn+'. Now the feud is yours.','bad');}}}catch(e){if(window.SL_DEBUG)throw e;}
  return res;};
var _ruMenu=menu;menu=function(){var r=_ruMenu.apply(this,arguments);var cl=$('m-close');
  if(S&&cl&&cl.insertAdjacentHTML&&!$('m-ru')){cl.insertAdjacentHTML('beforebegin','<button class="btn" id="m-ru">🗣️ Rumours</button>');var b=$('m-ru');if(b)b.onclick=function(){$('menu').classList.remove('on');ruModal();};}
  return r;};
window.RU={S:ruS,year:ruYear,pick:ruPick,truth:ruTruth,modal:ruModal,rivalYear:ruRivalYear,line:ruResolveLine};
