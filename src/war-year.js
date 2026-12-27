/* ---------- war-year.js: war rework Phase 1 — one clear war year ----------
   Every village-era war year follows one rhythm: Chapter -> Orders -> Actions -> Battle -> Aftermath.
   - Passive, "Continue"-only war story pop-ups (a child's war opening, yearly chapters, passive cast beats,
     the war ending) are no longer pop-ups. Their text goes into the War tab's War story card, which shows a
     "This year's chapter" highlight until the player opens the War tab.
   - Interactive war beats (the vow, turning points, cast dilemmas, front choice, Kage decision, battle of the year)
     stay real choices. In live play the war pop-ups of a new year are held until the year is fully computed and
     then shown in the rhythm order: story choices, then orders, then the battle of the year. Duplicated orders
     ("Choose your front" and "The war needs you" in the same year) show only once.
   - The War tab shows a small phase line: Chapter · Orders · Actions (N left) · Battle · Aftermath.
   - At the end of each war year a short aftermath (fronts, losses, merit, vow) is written into the chronicle.
   State (optional, old saves fine): S.wy.p1={y, orders, seen, snap:{k:{v:strength}}, merit, dead:[names], after:year}
   Does not touch the Warring States era, WLEDGER or Codex character books. */
(function(){
  function villageWar(){try{return !!(S&&S.alive&&S.village!=='village_none'&&!(typeof wsOn==='function'&&wsOn()));}catch(e){return false;}}
  function livePlay(){return !(HEADLESS||window.SL_AUTO);}
  function p1(){var t=wyS();if(!t.p1||typeof t.p1!=='object'||Array.isArray(t.p1))t.p1={};return t.p1;}
  function arcs(){var t=S&&S.wy;if(!t)return [];var L=[];Object.keys(t.a||{}).forEach(function(k){L.push(t.a[k]);});return L;}
  function arcFor(m){var t=S&&S.wy;if(!t)return null;var s=String(m&&m.tag||'')+' '+String(m&&m.title||''),L=arcs(),i;
    for(i=0;i<L.length;i++)if(L[i]&&L[i].n&&s.indexOf(L[i].n)>=0)return L[i];
    var P=Array.isArray(t.past)?t.past:[];for(i=P.length-1;i>=0;i--)if(P[i]&&P[i].n&&s.indexOf(P[i].n)>=0)return P[i];
    return L[0]||null;}
  function choicesOf(m){return m&&Array.isArray(m.choices)?m.choices:[];}
  function passive(m){if(!m||m.combatSpec||m.build||m.html&&!m.text)return false;var c=choicesOf(m);
    if(c.length>1)return false;if(c.length===1&&!/^\s*(continue|ok|close)\s*$/i.test(String(c[0].text||'')))return false;
    return warish(m);}
  function warish(m){if(!m)return false;var tag=String(m.tag||''),ti=String(m.title||'');
    if(/War begins|War ends|turning point|Act I/.test(tag))return true;
    if(/Choose your front|The war needs you|battle of the year|all-out battle|War mission|The war is won/i.test(ti))return true;
    var t=S&&S.wy;if(!t)return false;var L=arcs().concat(Array.isArray(t.past)?t.past:[]);
    for(var i=0;i<L.length;i++){var n=L[i]&&L[i].n;if(n&&(tag.indexOf(n)>=0||ti.indexOf(n)>=0))return true;}
    return false;}
  function orders(m){var ti=String(m&&m.title||'');return /Choose your front|The war needs you/.test(ti)||/decision$/.test(ti)&&/🏛/.test(ti);}
  function battle(m){if(!m)return false;if(m.fbAsk)return true;var ti=String(m.title||'');return /battle of the year|all-out battle|War mission/i.test(ti);}
  function fold(m){var a=arcFor(m),c=choicesOf(m)[0];
    try{if(c&&typeof c.fn==='function')c.fn();}catch(e){if(window.SL_DEBUG)throw e;}
    if(!a)return;var txt=String(m.text||'').replace(/\s*\n+\s*/g,' ').trim(),ti=String(m.title||'').trim();
    var line=(ti?ti+(/War ends/.test(String(m.tag||''))?'':' — '):'')+(/War ends/.test(String(m.tag||''))?'':txt);
    if(/War ends/.test(String(m.tag||'')))line=ti+(txt?' — '+txt:'');
    a.ch=Array.isArray(a.ch)?a.ch:[];
    if(!a.ch.some(function(x){return x.p1&&x.t===line;}))a.ch.push({y:curYear(),t:line,p1:1});
    if(a.ch.length>120)a.ch.splice(1,a.ch.length-120);
    var p=p1();p.unread=curYear();FOLDED.push({title:m.title,tag:m.tag,year:curYear()});}
  var FOLDED=[];
  /* ----- holding and ordering the war pop-ups of a new year (live play) ----- */
  var depth=0,held=[],shownOrders=null;
  function flush(){if(!held.length)return;var H=held;held=[];var y=curYear(),keep=[],ordersSeen=false,p=p1();
    H.forEach(function(m){if(orders(m)){if(ordersSeen)return;ordersSeen=true;p.orders=y;}keep.push(m);});
    var rank=function(m){return battle(m)?2:orders(m)?1:0;};
    keep=keep.map(function(m,i){return [m,i];}).sort(function(a,b){return rank(a[0])-rank(b[0])||a[1]-b[1];}).map(function(x){return x[0];});
    if(modalOn){modalQ=keep.concat(modalQ);}
    else if(keep.length){var rest=modalQ;modalQ=[];baseQ(keep[0]);for(var q=1;q<keep.length;q++)modalQ.push(keep[q]);modalQ=modalQ.concat(rest);}}
  var baseQ=queueModal;
  queueModal=function(m){
    try{if(villageWar()&&passive(m)){fold(m);return;}
      if(villageWar()&&orders(m)&&!m.wy2){var p=p1();if(p.orders===curYear()&&livePlay())return;p.orders=curYear();
        choicesOf(m).forEach(function(c){var f=c.fn;c.fn=function(){try{p1().ordersDone=curYear();}catch(e){}if(f)return f.apply(this,arguments);};});}
      if(depth&&livePlay()&&villageWar()&&(warish(m)||battle(m))&&!m.combatSpec){held.push(m);return;}
    }catch(e){if(window.SL_DEBUG)throw e;}
    return baseQ.apply(this,arguments);};
  var baseAge=ageUp,ageWrapped=function(){
    var top=depth===0,before=S&&S.age;
    depth++;var r;
    try{r=baseAge.apply(this,arguments);}finally{depth--;}
    if(depth===0){try{if(S&&S.alive&&S.age!==before){aftermath();snapshot();}flush();sweep();}catch(e){if(window.SL_DEBUG)throw e;held=[];}}
    return r;};
  ageUp=ageWrapped;if(window.ShinobiLife&&typeof ShinobiLife.ageUp==='function'&&ShinobiLife.ageUp!==ageWrapped){var slAge=ShinobiLife.ageUp;ShinobiLife.ageUp=function(){var d0=depth;depth=0;var b=S&&S.age;depth=1;var r;try{r=slAge.apply(this,arguments);}finally{depth=d0;}try{if(S&&S.alive&&S.age!==b){aftermath();snapshot();}flush();sweep();}catch(e){if(window.SL_DEBUG)throw e;held=[];}return r;};}
  /* ----- aftermath of the war year that just ended ----- */
  function deadNames(){var L=[];(S.family||[]).forEach(function(f){if(!f.alive)L.push(f.name);});(S.war&&S.war.squad||[]).forEach(function(m){if(!m.alive)L.push(m.n);});return L;}
  function snapshot(){if(!villageWar()||typeof wtWars!=='function')return;var W=wtWars();if(!W.length)return;var p=p1();p.y=curYear();p.snap={};
    W.forEach(function(w){p.snap[w.k]={};w.fronts.forEach(function(v){p.snap[w.k][v]=Math.round(wtStr(w,v));});});
    p.merit=S.merit||0;p.dead=deadNames();p.n=W[0].n;}
  function aftermath(){if(!villageWar()||typeof wtWars!=='function')return;var p=p1(),y=curYear();if(p.y==null||p.y!==y-1&&p.y!==y||p.after===y)return;
    var W=wtWars(),t=wyS();p.after=y;if(!W.length&&!Object.keys(p.snap||{}).length)return;
    var parts=[];W.forEach(function(w){var s0=p.snap&&p.snap[w.k];if(!s0)return;w.fronts.forEach(function(v){if(s0[v]==null)return;var s=Math.round(wtStr(w,v)),d=s-s0[v];
      parts.push(wtFrontName(w,v).replace(/^the /,'')+' '+s0[v]+' → '+s+(d>0?' (gained)':d<0?' (lost ground)':' (held)'));});});
    var lost=deadNames().filter(function(n){return (p.dead||[]).indexOf(n)<0;}),dm=(S.merit||0)-(p.merit||0);
    var a=null;W.forEach(function(w){if(!a&&t.a[w.k])a=t.a[w.k];});if(!a)a=arcs()[0];
    if(!a&&t.past&&t.past.length&&t.past[t.past.length-1].e>=y)a=t.past[t.past.length-1];
    if(!a)return;
    var vow=a.vow?{front:'the front line',guard:'bring them home',revenge:'revenge',peace:'peace',rally:'rally the village',mercy:'no mercy'}[a.vow]||a.vow:'';
    var line='🕯️ Aftermath of year '+y+': '+(parts.length?'fronts: '+parts.join(', '):'the fronts are quiet')+'. '+(lost.length?'Lost this year: '+lost.slice(0,4).join(', ')+'.':'No one close to you fell this year.')+
      (dm>0?' Merit earned: +'+dm+'.':'')+(vow?' Your vow: '+vow+'.':'');
    if(!Array.isArray(a.ch))a.ch=[];
    a.ch.push({y:y,t:line,p1:1});p.unread=y;}
  function sweep(){if(!villageWar())return;var src=[modalQ];try{if(typeof wyLater!=='undefined'&&Array.isArray(wyLater))src.push(wyLater);}catch(e){}
    src.forEach(function(Q){for(var i=Q.length-1;i>=0;i--){var m=Q[i];if(m&&passive(m)){Q.splice(i,1);fold(m);}}});
    if(!livePlay())return;var idx=[],war=[];modalQ.forEach(function(m,i){if(m&&!m.combatSpec&&(warish(m)||battle(m))){idx.push(i);war.push(m);}});
    var seen=false;war=war.filter(function(m){if(!orders(m))return true;if(seen)return false;seen=true;return true;});
    var rank=function(m){return battle(m)?2:orders(m)?1:0;};
    war=war.map(function(m,i){return [m,i];}).sort(function(a,b){return rank(a[0])-rank(b[0])||a[1]-b[1];}).map(function(x){return x[0];});
    idx.forEach(function(i,j){if(j<war.length)modalQ[i]=war[j];});
    for(var k=idx.length-1;k>=war.length;k--)modalQ.splice(idx[k],1);}
  /* ----- War tab: phase line and this year's chapter ----- */
  function fought(){try{var h=S.fb&&S.fb.h;if(h&&h.length&&h[h.length-1].y===curYear())return true;}catch(e){}try{var t=S.wt;if(t&&t.ao){var y=curYear();return Object.keys(t.ao).some(function(k){return t.ao[k]===y;});}}catch(e){}return false;}
  function phase(){if(!villageWar()||typeof wtWars!=='function'||!wtWars().length)return null;var y=curYear(),t=wtS(),p=wtPost(),st=p1();
    var chDone=st.unread!==y;
    var needOrders=wtCanAct(),ordDone=!needOrders||!!p||st.ordersDone===y;
    
    var ap=t.ap||0,bDone=fought(),bPend=false;try{bPend=!!(S.wt&&S.wt.aoP&&S.wt.aoP.y===y);}catch(e){}
    var cur=!chDone?'chapter':!ordDone?'orders':ap>0&&!bDone?'actions':!bDone?'battle':'aftermath';
    return {cur:cur,chDone:chDone,ordDone:ordDone,ap:ap,bDone:bDone,bPend:bPend,needOrders:needOrders};}
  function phaseHTML(){var s=phase();if(!s)return '';
    var steps=[['chapter','Chapter'],['orders','Orders'],['actions','Actions'+(s.cur==='actions'||s.ap>0?' ('+s.ap+' left)':'')],['battle','Battle'],['aftermath','Aftermath']];
    var idx={chapter:0,orders:1,actions:2,battle:3,aftermath:4}[s.cur];
    return '<div class="card" id="wy-phase"><div class="muted" style="font-size:12px">This war year</div><div>'+steps.map(function(x,i){
      return '<span class="chip'+(i===idx?' d':i<idx?' ok':'')+'">'+(i<idx?'✓ ':'')+esc(x[1])+'</span>';}).join('<span class="muted"> · </span>')+'</div></div>';}
  var baseHTML=wtHTML;
  wtHTML=function(){var h=baseHTML.apply(this,arguments);try{if(!villageWar())return h;
    var ph=phaseHTML();if(ph){var i=h.indexOf('</h2>');h=i>=0?h.slice(0,i+5)+ph+h.slice(i+5):ph+h;}
    var p=S.wy&&S.wy.p1;
    if(p&&p.unread!=null&&h.indexOf('📖 War story')>=0){h=h.replace('<h3>📖 War story</h3>','<h3>📖 War story <span class="chip d">This year\'s chapter</span></h3>');
      h=h.replace('<details class="card"><summary><b>📖 ','<details open class="card"><summary><b>📖 ');}
    if(p&&tab==='war'&&!HEADLESS)p.unread=null;
  }catch(e){if(window.SL_DEBUG)throw e;}return h;};
  WT.html=wtHTML;
  window.WARYEAR={held:function(){return held.map(function(m){return m.title;});},phase:phase,folded:function(){return FOLDED.slice();},p1:p1,passive:passive,warish:warish};
})();
