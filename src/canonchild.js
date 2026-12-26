/* ---------- Child of ... (canonchild.js): you are born to people of the series, and that is a story ----------
   A couple is data: CCHILD.couple(id, {title, icon, blurb, village, clan, blood, by:[first,last], chance, tl:{charId:[born,died]}, night,
     father:{id,rel}, mother:{id,rel}, sibs:[{id,by}], cast:{SLOT:charId}, thread:{i, eps:[...]}}). canonchild-minato.js is the first complete one.
   The parents are the real people: entries in S.family tied to their char ids. Their life, status and memories live in the ledger like everybody's,
   and CCHILD.sync keeps the two numbers for "how close you are" (family card and ledger) one number.
   Chapters use the scene script of episode.js. They wait on the "This year" board, never pop up, and come in order. A chapter whose years are over
   is gone, and later chapters know that you weren't there. Scenes may start in different places: ep.open(C) names the first one.
   State S.cc = {pair, y, last, n:{what happened in the night}}; what you did in chapters lies where episodes keep it: S.ep.f['cc_<pair>.<flag>'].
   A couple may be older in such a life than history says (tl): the shift holds as long as this life does, and only in it. */
var CCHILD=(function(){
  'use strict';
  var PAIRS={},ORDER=[],TL0={},pend=null;
  function couple(id,o){PAIRS[id]=Object.assign({id:id},o);ORDER.push(id);
    Object.keys(Object.assign({},o.tl,o.alternate?.tl)).forEach(function(c){if(TL[c]&&!TL0[c])TL0[c]=TL[c].slice();});
    var w={};Object.keys(o.cast).forEach(function(k){w[k]='~cast';});
    EPISODE.T['cc_'+id]={id:'cc_'+id,kind:'cc',i:o.thread.i,w:w,eps:o.thread.eps,label:function(i){return 'Child of '+o.title+' · chapter '+(i+1)+' of '+o.thread.eps.length;}};}
  function on(){return !!(S&&S.cc&&PAIRS[S.cc.pair]);}
  function pair(){return on()?PAIRS[S.cc.pair]:null;}
  function tid(){return 'cc_'+S.cc.pair;}
  function manual(){return !HEADLESS||!!window.SL_EP_MANUAL;}
  function flags(){return EPISODE.state().f;}
  function is(k){return on()&&flags()[tid()+'.'+k]!=null;}
  function mark(k){if(on())flags()[tid()+'.'+k]=curYear();}
  function fam(id){return on()?(S.family||[]).filter(function(f){return f.charId===id;})[0]||null:null;}
  function here(id){return on()&&WLEDGER.actorStatus(id,S).available&&canonAlive(id);}

  /* the years of the parents belong to the life that is loaded */
  function older(p,y){return !!p?.alternate&&y>=p.alternate.by[0]&&y<=p.alternate.by[1];}
  function shift(s){
    var p=PAIRS[s?.cc?.pair||s?.ccT],alt=s?.cc?older(p,s.cc.y??s.by):s?.ccAlt;
    var dates=alt?p?.alternate?.tl:p?.tl;
    Object.keys(TL0).forEach(function(c){
      var t=dates?.[c]||TL0[c];
      if(TL[c][0]===t[0])return;
      TL[c][0]=t[0];
      var w=window.NPCSIM?.who?.(c);if(w&&w.born!=null)w.born=t[0];
    });
  }

  /* one relationship, kept in two places: whatever changed one of them changes the other */
  function sync(){
    if(!on()||!S.npc)return;
    S.family.forEach(function(f){
      if(!f.charId||!f.cc)return;var n=S.npc[f.charId];if(!n)n=S.npc[f.charId]={rel:f.rel,st:'family',met:1,mt:{how:'family',y:S.by}};
      if(n.st!=='family')n.st='family';if(!n.mt||n.mt.how!=='family')n.mt={how:'family',y:Math.max(S.by,TL[f.charId]?TL[f.charId][0]:S.by)};n.met=n.met||1;delete n.crush;
      if(f.sy==null)f.sy=f.rel;
      var p=(f.rel||0)-f.sy,q=(n.rel||0)-f.sy,v=clamp(Math.round(f.sy+(p*q>0?(Math.abs(p)>Math.abs(q)?p:q):p+q)),0,100); // one scene that changed both is one change
      f.rel=n.rel=f.sy=v;
      if(f.alive&&TL[f.charId])f.age=curYear()-TL[f.charId][0];if(f.node&&S.tree[f.node]){S.tree[f.node].age=f.age;S.tree[f.node].alive=f.alive;}});}

  /* ---- being born ---- */
  function parent(id,role,rel){var c=CHAR[id],f={id:role==='Father'?'f_father':'f_mother',sex:role==='Father'?'m':'f',name:c.name,role:role,age:S.by-TL[id][0],alive:true,rel:rel,charId:id,canon:1,cc:1,sy:rel};
    var n=npc(id);n.rel=rel;n.met=1;n.st='family';n.mt={how:'family',y:S.by};S.family.push(f);}
  function sibling(){ // the brother or sister who is born later: their own entry, from the first day
    if(!on())return;pair().sibs.forEach(function(b){
      if(curYear()<b.by||fam(b.id)||!canonAlive(b.id))return;
      var c=CHAR[b.id],sx=sexOf(c),rel=b.rel||60,f={id:'f_cc_'+b.id.split('_')[1],sex:sx,name:c.name,role:(b.by<S.by?'Older ':b.by===S.by?'Twin ':'Younger ')+PN({sex:sx}).bro,age:curYear()-TL[b.id][0],alive:true,rel:rel,sib:true,charId:b.id,canon:1,cc:1,sy:rel};
      S.family.push(f);var n=npc(b.id);n.rel=rel;n.met=1;n.st='family';n.mt={how:'family',y:TL[b.id][0]};
      var me=S.tree&&S.tree[S.myNode];if(me){var nid='n_'+uid();f.node=nid;S.tree[nid]={id:nid,name:c.name,clan:S.clan,gen:S.gen,parents:(me.parents||[]).slice(),spouse:null,kids:[],alive:true,age:f.age};
        (me.parents||[]).forEach(function(p){if(S.tree[p]&&S.tree[p].kids.indexOf(nid)<0)S.tree[p].kids.push(nid);});}
      log(b.by<=S.by?'🏡 '+c.name+' is your '+f.role.toLowerCase()+'.':'👶 '+b.born,'good');});}
  function fits(o){ // a normal life in the right place and year: now and then the parents turn out to be them
    if(!o||o.cc===null)return null;if(o.cc)return PAIRS[o.cc]||null;
    var L=ORDER.map(function(k){return PAIRS[k];}).filter(function(p){return o.village===p.village&&(o.clan===p.clan||(p.clans||[]).indexOf(o.clan)>=0)&&o.by>=p.by[0]&&o.by<=p.by[1]&&R()<p.chance;});
    return L[0]||null;}
  var _nl=newLife;newLife=function(o){
    var p=fits(o);pend=p;if(!p){shift(null);return _nl.apply(this,arguments);}
    o=Object.assign({},o,{clan:!o.cc&&(p.clans||[]).indexOf(o.clan)>=0?o.clan:p.clan,village:p.village,by:older(p,o.by)?o.by:clamp(o.by==null?p.by[0]:o.by,p.by[0],p.by[1])});delete o.generation;
    try{var r=_nl.call(this,o);if(p.sibs.some(function(b){return b.by<=S.by;})){sibling();sync();save();if(!HEADLESS)render();}return r;}finally{pend=null;}};
  var _mf=makeFamily;makeFamily=function(){
    if(!pend)return _mf.apply(this,arguments);
    var p=pend;S.cc={pair:p.id,y:S.by,n:{}};S.flags.canonFam=2;shift(S);
    S.blood=Object.assign({},p.blood);S.purity=60;S.eligible=S.eligible||{};Object.keys(p.blood).forEach(function(k){S.eligible[k]=true;});
    parent(p.father.id,'Father',p.father.rel);
    if(p.mother.id)parent(p.mother.id,'Mother',p.mother.rel);
    else S.family.push({id:'f_mother',name:nameFor('f')+' '+surname(),role:'Mother',age:ri(21,30),alive:true,rel:p.mother.rel,sex:'f'});
    Object.keys(p.gifts||{}).forEach(function(k){if(S.stats[k]!=null)S.stats[k]=clamp(S.stats[k]+p.gifts[k],5,70);});
    S.cc.look=R()<0.5?'mother':'father';
    log(p.birth(S.cc.look),'good');if(window.WLEDGER)WLEDGER.setFlag('cc.'+p.id,true);};
  var _ft=fixTimeline;fixTimeline=function(s){shift(s);var r=_ft.apply(this,arguments);if(r&&r.cc){var k=S;S=r;try{sync();}finally{S=k;}}return r;};
  var _ca=continueAs;continueAs=function(){var t=S&&(S.cc&&S.cc.pair||S.ccT),old=S,r=_ca.apply(this,arguments);if(t&&S&&S!==old){S.ccT=t;S.ccAlt=old.cc?older(PAIRS[t],old.cc.y??old.by):old.ccAlt;shift(S);save();}return r;};try{famAPI.continueAs=continueAs;}catch(e){}

  /* ---- the chapters ---- */
  function T(){return EPISODE.T[tid()];}
  function prog(){var e=EPISODE.state(),t=e.t[tid()]||(e.t[tid()]={st:0,y:curYear()});return t;}
  function free(){
    if(!S||!S.alive||wsOn()&&!pair().preVillage||S.crisis&&S.crisis.active||S.rogue&&S.rogue.active||S.village!==pair().village)return false;
    if(window.AO&&AO.pending()||typeof wtPost==='function'&&wtPost())return false;return true;}
  function due(){ // the chapter that waits now; chapters whose time is over are passed on the way
    if(!on())return null;var t=prog(),E=T().eps,y=curYear(),ep;
    while((ep=E[t.st])){
      if(ep.gone?ep.gone():y>ep.y[1]){mark('miss'+(t.st+1));if(ep.miss)ep.miss();t.st++;t.y=y;continue;}
      if(y<ep.y[0]||S.age<ep.a[0]||ep.after&&!ep.after()||S.cc.last===y&&!ep.same)return null;
      if(ep.need&&!ep.need()){if(ep.wait)return null;mark('miss'+(t.st+1));t.st++;continue;}
      return {i:t.st,ep:ep};}
    return null;}
  function cast(){var W={},L=pair().cast;Object.keys(L).forEach(function(k){var id=L[k],f=fam(id),ref=f?'fam:'+f.id:'npc:'+id,p;if(!f&&HX_AWAY[id]&&curYear()>=HX_AWAY[id][0]&&curYear()<=HX_AWAY[id][1])return;p=EPISODE.person(ref);if(p&&p.ok)W[k]=ref;});return W;}
  function running(){var c=S&&S.ep&&S.ep.cur;return !!(on()&&c&&c.id===tid());}
  function busy(){return !!(S.ep&&S.ep.cur&&!running());}
  function start(){
    if(!on())return false;EPISODE.offer();if(running())return true;if(busy()||!free())return false;var d=due();if(!d)return false;
    var e=EPISODE.state(),s=EPISODE.script(d.ep);e.off=null;
    e.cur={id:tid(),st:d.i,y:curYear(),w:cast(),n:d.ep.open?d.ep.open():s.start,r:'',c:[],lg:''};S.cc.last=curYear();save();return true;}
  function open(){
    if(modalOn)return false;if(night()&&!due()&&!running())return begin();
    if(!start())return false;EPISODE.show();return true;}

  /* ---- the night: in such a life it waits until the last evening has been lived ---- */
  function night(){var p=pair();if(!p||!p.night||!manual()||curYear()!==p.night.year||!window.CRISIS||S.crisis&&S.crisis.active)return false;var q=CRISIS.plan();return !!(q&&q.def.id===p.night.id);}
  function begin(){return night()?CRISIS.start(pair().night.id):false;}

  function card(){
    if(!on()||!S.alive||!manual())return null;sync();if(!running())EPISODE.offer();
    var o=pair(),c=running()?S.ep.cur:null,d=c?{i:c.st,ep:T().eps[c.st]}:busy()||!free()?null:due();
    if(d)return {i:d.ep.i||T().i,t:d.ep.t,d:c?'You are in the middle of it.':typeof d.ep.d==='function'?d.ep.d():d.ep.d,b:c?'Continue':'Play',p:c?97:96,g:'cc'};
    if(!busy()&&night())return {i:o.night.i,t:o.night.t,d:o.night.d,b:o.night.b,p:96,g:'cc'};
    return null;}
  var _fd=famDeath;famDeath=function(f){if(f&&f.cc&&night())return;return _fd.apply(this,arguments);};
  var _au=ageUp;ageUp=function(){
    if(on()&&S.alive&&!modalOn&&night()){begin();if(!HEADLESS){render();nextModal();}return;}
    var a=S&&S.age,r=_au.apply(this,arguments);
    if(on()&&S.age!==a){if(!night()&&!(S.crisis&&S.crisis.active))sibling();sync();}
    return r;};

  /* the form for a new life */
  function options(){return ORDER.map(function(k){var p=PAIRS[k];return '<option value="'+k+'">'+esc(p.title)+'</option>';}).join('');}
  function years(id){
    var p=PAIRS[id];
    function range(by){
      var h='';for(var y=by[0];y<=by[1];y++)h+='<option value="'+y+'">'+esc(p.year(y))+'</option>';
      return h;
    }
    return p.alternate?'<optgroup label="Original · camp">'+range(p.by)+'</optgroup><optgroup label="Alternate · battlefield">'+range(p.alternate.by)+'</optgroup>':range(p.by);
  }
  function preview(p,y){
    var alt=older(p,y),t=alt?p.alternate.tl:p.tl;
    var ages=[p.father,p.mother].filter(x=>x.id).map(x=>CHAR[x.id].name+' ('+(y-(t?.[x.id]||TL0[x.id]||TL[x.id])[0])+')');
    return [alt?p.alternate.blurb:p.blurb,'At birth · '+ages.join(' and '),p.year(y)].join('\n');
  }
  var _oc=openCreate;openCreate=function(){
    var r=_oc.apply(this,arguments);if(HEADLESS)return r;var c=$('c-clan');if(!c||!c.insertAdjacentHTML)return r;
    var lab=c.previousElementSibling;if(!lab)return r;
    lab.insertAdjacentHTML('beforebegin','<label class="lbl" for="c-cc">Your parents</label><select id="c-cc"><option value="">Nobody you have heard of</option>'+ORDER.map(function(k){return '<option value="'+k+'">Child of '+esc(PAIRS[k].title)+'</option>';}).join('')+'</select><div id="c-cc-box" style="display:none"><div id="c-cc-info" class="card muted" style="margin-top:8px"></div><label class="lbl" for="c-cc-by">When you are born</label><select id="c-cc-by"></select></div>');
    var rest=[],n=lab,go=$('c-go');while(n&&n!==go){rest.push(n);n=n.nextElementSibling;}rest=rest.filter(function(x){return x.id!=='c-info';}).concat($('c-info')||[]);
    var old=rest.map(function(x){return x.style.display;}),was=go.onclick;
    $('c-cc').onchange=function(){var v=$('c-cc').value,p=PAIRS[v];rest.forEach(function(x,i){x.style.display=p?'none':old[i];});$('c-cc-box').style.display=p?'block':'none';
      if(p){
        var field=$('c-cc-by');field.innerHTML=years(v);
        field.onchange=function(){
          $('c-cc-info').innerHTML='<b style="color:var(--text)">'+p.icon+' '+esc(p.title)+'</b><br>'+esc(preview(p,+field.value)).replace(/\n/g,'<br>');
        };field.onchange();
      }};
    go.onclick=function(){var v=$('c-cc').value,p=PAIRS[v];if(!p)return was.apply(this,arguments);
      var nm=($('c-name').value||'').trim()||'Nameless';$('create').style.display='none';tab='life';setTab();
      newLife({name:nm,sex:$('c-sex').value,cc:v,clan:p.clan,village:p.village,by:+$('c-cc-by').value});};
    return r;};

  return {preview:preview,years:years,couple:couple,cast:cast,PAIRS:PAIRS,ORDER:ORDER,on:on,pair:pair,is:is,mark:mark,fam:fam,here:here,sync:sync,shift:shift,sibling:sibling,due:due,start:start,open:open,card:card,night:night,begin:begin,running:running,tid:function(){return on()?tid():null;},prog:prog,manual:manual};
})();
window.CCHILD=CCHILD;
