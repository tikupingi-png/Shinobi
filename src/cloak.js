/* ---------- cloak.js: years in Akatsuki, on whichever side it stands ----------
   akatsuki.js owns the direction (AKA.path). This owns the membership, the partner and the four hosts whose hunt can be played from both sides.
   One visit a year, always because the player goes there: the first scene of the entry whose `if` holds is the next one. A capture is settled in the same year.
   S.ck = {side:'red'|'peace', y0, y, mate, t:0-100 (what the leader thinks of you), q:{c,k,y,by} (a captured host), h:{host:{y,out}}, crew:{n,t}, lead, head, sec, out:{y,how}, blue}.
   out of a hunt: drained (dead, the beast is in the statue) | free (alive for good) | slip (got away this time). It is written once. Texts: cloak-scenes.js. */
var CLOAK=(function(){
  var E=ENGINE,EP=EPISODE,HOST={char_yugito_nii:'matatabi',char_roshi:'songoku',char_han_iwa:'kokuo',char_utakata:'saiken'},
    SAY={ring:'They’re waiting for your answer.',bill:'The first job.',statue:'Somebody’s lying under the statue.',doubt:'An inn, one room, rain.',mask:'A crane is leading you up a staircase.',throne:'There’s one last door.',newmate:'You’re walking alone.',ashes:'Nobody has called you.',price:'There’s a cloak hanging on your fence.',
      pot:'It’s got two handles.',hire:'Three people are standing at the door.',convoy:'Somebody has to get across the pass alive.',salt:'A lake, two maps.',spy:'Three carts, always the right road.',chair:'Four hundred people in the rain, and an empty barrel.',lastpot:'Something’s missing on the map.'};
  function ck(s){s=s||S;if(!s.ck||typeof s.ck!=='object')s.ck={};var k=s.ck;if(!k.h)k.h={};return k;}
  function has(){return !!(S&&S.ck);}
  function up(id){try{return WLEDGER.actorStatus(id,S).available&&S.canonId!==id;}catch(x){if(window.SL_DEBUG)throw x;return false;}}
  var IDS={};function cid(x){x=String(x).replace(/^char_/,'');if(IDS[x])return IDS[x];var c='char_'+x;if(!CHAR[c])c=Object.keys(CHAR).filter(function(k){return k.indexOf('char_'+x+'_')===0;})[0]||c;return IDS[x]=c;}
  function nm(id){return CHAR[id]?CHAR[id].name.split(' ')[0]:'somebody';}
  function cur(){return S&&S.en&&S.en.ck||null;}
  function busy(){var e=S.en;return !!(cur()||e&&(e.ls||e.iv||e.ap||e.wh||e.par||e.trs));}
  function side(){var k=ck();return k.out||!k.side?null:k.side;}
  function clean(){Object.keys(S.en&&S.en.f||{}).forEach(function(x){if(/^(red|peace)\./.test(x))delete S.en.f[x];});}
  /* three older scenes hand out the cloak; here it becomes a membership */
  function sync(){
    if(!S||!S.arc||!S.arc.f)return;E.state();var m=!!S.arc.f.akatsuki,k=S.ck;
    if(m&&(!k||!k.side||k.out&&k.out.y<curYear())){k=ck();clean();k.side=AKA.peace()?'peace':'red';k.y0=curYear();k.t=30;delete k.out;delete k.mate;delete k.lead;}
    else if(!m&&k&&k.side&&!k.out)k.out={y:curYear(),how:'left'};
    if(k&&k.side==='red'&&!k.out&&AKA.peace())k.side='peace';}
  /* ---- the hosts ---- */
  function hostOk(c){var k=HOST[c],w;if(!k||!up(c)||bjWS())return false;var h=ck().h[c];if(h&&h.out!=='slip')return false;w=bjWho(k);return !w.you&&w.cid===c&&!(S.family||[]).some(function(f){return f.charId===c;})&&!(S.partner&&S.partner.charId===c);}
  function grab(c,by){var y=curYear();ck().q={c:c,k:HOST[c],y:y,by:by};WLEDGER.setStatus(c,'captive',{until:y+1,why:'In Akatsuki’s hands'});}
  function keepHost(c,why){ // free for good, whatever the calendar wanted
    var q=CHAR[c],k=HOST[c],L=WLEDGER.ensure(S);WLEDGER.setStatus(c,'available');stSave(c);L.savedCanon=L.savedCanon||{};
    L.savedCanon['canon_death_'+c.replace(/^char_/,'')]={saved:true,worldLedgerState:'alive_saved',year:curYear(),questId:'cloak',npcIds:[c],keepAliveNpcIds:[c],rippleEffect:'',chronicleLog:why};
    bjS().st[k]={host:q.name,cid:c,vil:q.village};ck().h[c]={y:curYear(),out:'free'};if(ck().q&&ck().q.c===c)ck().q=null;log('🐾 '+why,'good');}
  function drain(){
    var q=ck().q;if(!q)return '';var y=curYear(),n=CHAR[q.c].name;ck().q=null;ck().h[q.c]={y:y,out:'drained',by:q.by};WLEDGER.setStatus(q.c,'available');
    WLEDGER.recordDeath(q.c,{year:y,cause:'Akatsuki took the '+BJ_D[q.k].n+' out of '+(sexOf(CHAR[q.c])==='f'?'her':'him'),source:'cloak',killer:'akatsuki',killerName:'Akatsuki'});
    bjS().st[q.k]={aka:1,until:79};log('🕯️ '+n+' is dead. The '+BJ_D[q.k].n+' is in the statue.','bad');return '🕯️ '+n;}
  function quarry(){var c=cur();return c&&c.h||has()&&S.ck.q&&S.ck.q.c||null;}

  /* ---- what comes next ---- */
  function entry(id){return E.list('cloak').filter(function(x){return x.id===id;})[0];}
  function fits(id,s){return E.test(s.if,E.plain(id));}
  function next(id){
    var en=entry(id),k=ck(),y=curYear();if(!en)return null;var L=en.data.scenes.filter(function(s){return !s.host;}),H=en.data.scenes.filter(function(s){return s.host;}).sort(function(a,b){return near(b,id)-near(a,id)||E.roll('ck'+S.name+a.host)-E.roll('ck'+S.name+b.host);}),r=null;
    if(k.out&&id!=='blue')return (id==='red'&&L.filter(function(s){return s.id==='price'&&fits(id,s);})[0])||null;
    en.data.scenes.some(function(s){if(s.host)return false;if(/^(ring|bill|statue|mask|throne|pot|lair)$/.test(s.id)&&fits(id,s)){r=s;return true;}return false;});if(r)return r;
    r=H.filter(function(s){return hostOk(cid(s.host))&&(id!=='blue'||near(s,id))&&fits(id,s);})[0];if(r)return r;
    return L.filter(function(s){return s.id!=='price'&&fits(id,s);})[0]||null;}
  function near(s,id){ // who would be asked to stand beside this host
    var c=cid(s.host),v=CHAR[c].village;if(id!=='blue')return 0;if(v===S.village)return 4;if(isMet(CHAR[c])&&tcBond(c)>=20)return 3;return (RANK_IDX[S.rank]||0)>=RANK_IDX.jonin&&!tcHostile(c)&&E.roll('ckb'+S.name+s.host)<.4?1:0;}
  function wait(){var k=ck();if(TRAIN.away())return 'You’re on the road';if(k.y===curYear()&&!k.q)return 'That was this year';if(!S.alive||bjWS())return 'Not now';if(S.crisis&&S.crisis.active)return 'Something bigger is going on';return '';}
  function plan(){ // {id: entry, s: scene}
    if(!S||!S.alive||!E.manual())return null;sync();var a=side(),k=S.ck,s;if(wait())return null;
    if(k&&k.q&&k.q.by==='red'&&a==='red'){s=next('red');return s?{id:'red',s:s}:null;}
    if(k&&k.q&&k.q.by==='blue'){s=next('blue');return s?{id:'blue',s:s}:null;}
    if(a){s=next(a);return s?{id:a,s:s}:null;}
    if(k&&k.out&&(s=next('red')))return {id:'red',s:s};
    if(AKA.hunts()&&S.age>=16&&(RANK_IDX[S.rank]||0)>=RANK_IDX.chunin&&S.village!=='village_none'&&!(S.rogue&&S.rogue.active)&&!(k&&k.blue>=2)&&(s=next('blue')))return {id:'blue',s:s};return null;}

  /* ---- the engine: kind, people, conditions, effects ---- */
  E.kind('cloak',{title:'Akatsuki',icon:'☁️',order:59.8,fields:{title:'str!',icon:'str',scenes:'scenes!'},scene:{'if':'cond!',host:'str'},
    scenes:function(en){return en.data.scenes;},skip:function(){return true;},block:function(){return 'comes when you go there';},label:function(m){return m.en.data.title;},
    check:function(en,bad){(Array.isArray(en.data.scenes)?en.data.scenes:[]).forEach(function(s){if(s.host&&!HOST[cid(s.host)])bad('scenes','nobody hunts '+s.host);if(!s.host&&!SAY[s.id]&&s.id!=='lair'&&en.id!=='statue')bad('scenes','the scene '+s.id+' has no line for its card');});},
    played:function(m,e,y,half){var c=e.ck;if(!c)return;back(e,c);after(c,half);}});
  function back(e,c){e.last=c.b.last;e.kind=c.b.kind;e.mood=c.b.mood;e.ck=null;if(c.b.cur)e.cur=c.b.cur;if(c.b.off)e.off=c.b.off;}
  function ref(id){var f=(S.family||[]).filter(function(x){return x.charId===id;})[0];return f?'fam:'+f.id:'npc:'+id;}
  E.role('cellmate',function(){var m=has()&&S.ck.mate;return m&&up(m)?[ref(m)]:[];});
  E.role('quarry',function(){var q=quarry();return q?[S.ck&&S.ck.q&&S.ck.q.c===q?'held:'+q:ref(q)]:[];});
  var _ext=EP.EXT.person;EP.EXT.person=function(k,id,mk){ // captured, and still there to talk to
    if(k!=='held')return _ext?_ext.apply(this,arguments):null;var o=CHAR[id],p=o&&mk('held:'+id,{id:id,name:o.name,age:charAgeIn(o,curYear()),sex:sexOf(o)},'friend',{bond:S.npc&&S.npc[id]?S.npc[id].rel||0:0});if(p)p.ok=p.alive;return p;};
  function cond(n,args,say,f){E.condition(n,{args:args,say:function(a){return say.replace('%',a&&a[0]||'');},fn:f});}
  cond('open','word','% is there',function(a){var c=cid(a[0]),L=S.ledger&&S.ledger.flags||{};if(!CHAR[c]||!up(c))return false;if(c==='char_itachi_uchiha'||c==='char_kisame_hoshigaki')return uchihaEnemy('char_itachi_uchiha',curYear())||c==='char_kisame_hoshigaki';return !cloakOff(c)&&!(c==='char_deidara'&&curYear()<73);});
  cond('mate','word','you walk with %',function(a){return has()&&S.ck.mate===cid(a[0]);});
  cond('gone','int','out of Akatsuki for % years',function(a){return has()&&!!S.ck.out&&/left|thrown/.test(S.ck.out.how)&&S.ck.side==='red'&&curYear()-S.ck.out.y>=+a[0];});
  function word(n,say,f){E.condition(n,{args:'',say:function(){return say;},fn:function(){return !!f();}});}
  word('matehere','your partner is there',function(){return has()&&S.ck.mate&&up(S.ck.mate);});
  word('mateback','your partner is still there',function(){return has()&&S.ck.mate&&up(S.ck.mate);});
  word('nomate','you walk alone',function(){return has()&&!(S.ck.mate&&up(S.ck.mate))&&!E.test('solo',E.plain('red'));});
  word('caught','a host has been captured',function(){return has()&&S.ck.q&&S.ck.q.by==='red';});
  word('nabbedone','a host has been taken',function(){return has()&&S.ck.q&&S.ck.q.by==='blue';});
  word('hunting','the hunt is on',function(){var y=curYear();return AKA.hunts()&&side()==='red'&&!ck().q&&y>=76&&y<=77;}); // in 78 the calendar takes whoever is left
  word('guarding','they are coming for the hosts',function(){var y=curYear();return AKA.hunts()&&!side()&&!ck().q&&y>=76&&y<=77;}); // in 78 the calendar takes whoever is left
  word('crewed','the one you took in is still there',function(){return has()&&S.ck.crew;});
  word('never','only when something calls it',function(){return false;});
  E.word('crew',{fn:function(){return has()&&S.ck.crew&&S.ck.crew.n||'the smith';}});
  function fx(n,args,f){E.effect(n,{args:args,fn:function(a){return f(String(a||'').trim(),ck())||'';},check:args==='num'?function(a){return /^[+-]?\d+$/.test(a)?'':'needs a number';}:null});}
  fx('mate','word',function(a,k){k.mate=cid(a);tcAddBond(k.mate,6);if(S.en&&S.en.f)delete S.en.f['red.solo'];return '☁️ You walk with '+nm(k.mate)+' now';});
  fx('mates','num',function(a,k){if(!k.mate||!up(k.mate))return '';tcAddBond(k.mate,+a);return nm(k.mate)+' '+(+a>0?'+':'−')+Math.abs(+a);});
  fx('esteem','num',function(a,k){k.t=clamp((k.t||0)+ +a,0,100);return '☁️ '+(+a>0?'+':'−')+Math.abs(+a);});
  fx('crew','word',function(a,k){k.crew={n:a,t:50};return '🍲 '+a+' is with you now';});
  fx('crewtie','num',function(a,k){if(k.crew)k.crew.t=clamp(k.crew.t+ +a,0,100);});
  fx('crewgone','',function(a,k){k.crew=null;});
  fx('catch','',function(a,k){var c=quarry();if(c)grab(c,'red');return '☁️ Captured';});
  fx('nabbed','',function(a,k){var c=quarry();if(c)grab(c,'blue');return '☁️ Akatsuki has got '+nm(c);});
  fx('missed','',function(a,k){var c=quarry();if(c)k.h[c]={y:curYear(),out:'slip'};});
  fx('warned','',function(a,k){var c=quarry();if(!c)return '';keepHost(c,CHAR[c].name+' got away from Akatsuki for good. Somebody had given a warning.');if((k.t||0)<=5){out('thrown');return '☁️ They don’t believe you any more';}return '✨ '+nm(c)+' lives';});
  fx('shield','',function(a,k){var c=quarry();if(!c)return '';keepHost(c,CHAR[c].name+' lives. You were there when Akatsuki came.');gainXP(900,'the hunt');return '✨ '+nm(c)+' lives';});
  fx('loose','',function(a,k){var c=quarry();if(!c)return '';keepHost(c,CHAR[c].name+' got out of Akatsuki’s cave alive.');k.sec=1;return '✨ '+nm(c)+' lives';});
  fx('drain','',function(){return drain();});
  fx('lead','',function(a,k){k.lead=curYear();S.arc.f.akaLead=1;bjTitle('Leader of Akatsuki');return '☁️ You lead Akatsuki';});
  fx('heads','word',function(a,k){k.head=a;});
  fx('reform','',function(a,k){
    var y=curYear();WLEDGER.setFlag('cloak.reformed',y);if(k.q)keepHost(k.q.c,CHAR[k.q.c].name+' was carried out of the cave the day the hunt ended.');
    if(y<=77)WLEDGER.setFlag('cloak.early',true);else WLEDGER.setFlag('rain.peace',true);stS().prev.pain=1; // nobody walks to Konoha
    k.side='peace';log('🍲 Akatsuki has stopped hunting. In Ame the soup kitchen’s open again.','good');return '🕊️ Nobody hunts the beasts any more';});
  function out(how){var k=ck();if(k.out)return;k.out={y:curYear(),how:how};S.arc.f.akatsuki=0;S.arc.f.akaLead=0;if(how==='thrown'||how==='left')log('☁️ You’re not with Akatsuki any more.','info');}
  fx('out','word',function(a){out(a);});
  fx('kept','',function(){if(S.jin)S.jin.bond=clamp((S.jin.bond||0)+10,0,100);S.rep=(S.rep||0)+6;return S.jin?'🐾 It’s still there':'';});
  fx('torn','',function(){if(!S.jin)return '';var d=BJ_D[S.jin.k];bjLoseBeast(S.jin.k,{aka:1,until:79});return '🌧️ The '+d.n+' is gone';});

  /* ---- playing ---- */
  function after(c,half){var k=ck();if(half||c.id==='statue')return;k.y=curYear();if(c.id==='blue'&&c.h&&c.s!=='lair')k.blue=(k.blue||0)+1;if(c.id==='red'&&!k.out&&c.s!=='ring'&&k.side==='red')S.ryo=(S.ryo||0)+1000+(k.t||0)*40;}
  function play(id,s){
    var e=E.state(),m=E.moments().filter(function(x){return x.kind==='cloak'&&x.en.id===id&&x.d.id===s.id;})[0],c={id:id,s:s.id,h:s.host?cid(s.host):null};if(!m)return false;delete e.d[m.k];
    c.b={last:e.last==null?null:e.last,kind:e.kind||null,mood:e.mood||null,cur:e.cur||null,off:e.off||null};e.ck=c;e.cur=null;if(!E.start(m.k)){back(e,c);return false;}if(!HEADLESS)E.show();return true;}
  function go(){if(busy()){toast('You’re in the middle of something.');return false;}var p=plan(),r=p&&play(p.id,p.s);save();return !!r;}
  function statue(){ // bijuu.js: the hunters have beaten a host
    if(!E.manual()||!S||!S.jin||busy())return false;return play('statue',entry('statue').data.scenes[0]);}
  function settle(){ // New Year. Nobody waits for an open scene, and nobody survives a statue that is left alone
    var e=S&&S.en,c=e&&e.ck,k=S&&S.ck;if(c){e.cur=null;back(e,c);if(c.id==='statue'&&S.jin)bjLoseBeast(S.jin.k,{aka:1,until:79});}
    if(k&&k.q){if(AKA.hunts())drain();else keepHost(k.q.c,CHAR[k.q.c].name+' was set free when the hunt ended.');}}
  var _ag=ageUp;ageUp=function(){try{settle();}catch(x){if(window.SL_DEBUG)throw x;}var r=_ag.apply(this,arguments);try{if(S&&S.alive)sync();}catch(x){if(window.SL_DEBUG)throw x;}return r;};

  /* ---- the screens ---- */
  function html(){
    if(!S||!S.alive||!S.arc||!S.arc.f)return '';sync();var a=side(),k=S.ck,h='';if(!a){if(!k||!k.side)return '';return '<div class="card"><b>☁️ Akatsuki</b><div class="muted">'+(k.out.how==='end'?'It ended in year '+k.out.y+'. You were there.':'You left in year '+k.out.y+'.')+'</div></div>';}
    var p=plan(),m=k.mate&&CHAR[k.mate];
    h='<div class="card" id="ck-card"><b>'+(a==='red'?'☁️ Akatsuki':'🍲 Yahiko’s Akatsuki')+'</b><div class="muted">since year '+k.y0+(k.lead?' · you lead it':k.head==='konan'?' · Konan leads it':k.head==='all'?' · whoever holds the pot decides':'')+'</div><div class="iv-r">'+(m?'<span class="chip">🤝 '+esc(m.name)+(up(k.mate)?'':' · not here')+'</span>':'')+(k.crew?'<span class="chip">🍲 '+esc(k.crew.n)+'</span>':'')+(a==='red'?'<span class="chip">'+(k.t>=60?'They trust you':k.t>=20?'They’re watching you':'They don’t trust you')+'</span>':'')+'</div>';
    h+=cur()?'<button class="btn" data-ck="on">Go on</button>':'<button class="btn" data-ck="go"'+(p?'':' disabled')+'>'+(a==='red'?'Go to the meeting':'Go to the kitchen')+'</button><div class="muted">'+esc(p?line(p):(wait()||'Nothing needs you this year')+'.')+'</div>';
    return h+(a==='red'&&!cur()&&!k.q?'<button class="chip actchip" data-ck="quit">Leave Akatsuki</button>':'')+'</div>';}
  function line(p){return p.s.id==='lair'?nm(S.ck.q.c)+' is still alive. There isn’t much time.':p.s.host?(p.id==='red'?'The next one on the list: '+CHAR[cid(p.s.host)].name+'.':CHAR[cid(p.s.host)].name+' is carrying a beast, and two black cloaks are asking for '+(sexOf(CHAR[cid(p.s.host)])==='f'?'her':'him')+'.'):SAY[p.s.id]||'';}
  var _pt=peopleTab;peopleTab=function(){var h=_pt.apply(this,arguments),m=html();return (m?'<h3>☁️ Akatsuki</h3>'+m:'')+h;};
  function click(g){
    if(g==='go')go();else if(g==='on')E.show();else if(g==='quit')return queueModal({title:'☁️ Leave Akatsuki?',text:'Nobody leaves just like that. Somebody will come.',choices:[{text:'Leave the ring on the table',fn:function(){out('left');save();render();}},{text:'Stay'}]});
    if(!modalOn)render();}
  if(!HEADLESS&&document.addEventListener)document.addEventListener('click',function(e){var b=e.target&&e.target.closest&&e.target.closest('[data-ck]');if(!b||b.disabled||modalOn)return;click(b.getAttribute('data-ck'));});
  E.source('cloak',{title:'Akatsuki',cards:function(){
      if(!E.manual()||!S||!S.alive||!S.arc||S.crisis&&S.crisis.active)return [];if(cur())return [{i:'☁️',t:entry(cur().id).data.title,d:'You are in the middle of it.',b:'Continue',p:94,g:'ck|on'}];
      var p=plan();if(!p)return [];return [{i:entry(p.id).data.icon,t:p.s.id==='price'?'Somebody’s sitting on your step':entry(p.id).data.title,d:line(p),b:'Go there',p:p.s.id==='lair'||p.s.id==='statue'?92:p.id==='blue'?84:79,g:'ck|go'}];},
    rows:function(){var a=has()&&side();return a?[{k:'cloak',id:a,t:entry(a).data.title,s:plan()?'now':'wait',r:plan()?plan().s.id:wait()||'nothing this year'}]:[];}});
  return {state:ck,sync:sync,side:side,plan:plan,go:go,play:play,cur:cur,entry:entry,statue:statue,settle:settle,hostOk:hostOk,drain:drain,out:out,html:html,click:click,HOST:HOST};
})();
window.CLOAK=CLOAK;
