/* ---------- quarrel.js: how two villages get from a dead courier to a war ----------
   A quarrel has a cause with a name, a place and a year, and climbs a ladder: 1 incident, 2 accusation, 3 closed border, 4 ultimatum, then war.
   It climbs or falls once a year (heat), and everything you do in its scenes counts. Somebody really did it: us, them, or a third side that wants the war.
   Two pieces of proof can end it at the table. Settled or not, both villages remember for decades.
   State: S.world.qu={village:{s:step,y,ly,c:cause,n:name,p:place,t:'us'|'them'|'third',pr:proof,h:heat}}, S.world.qo=[{v,c,n,p,y,e,how}].
   Step 4 is the old "preparing for war" (S.world.warn), so the council, the envoys and the ANBU work on it as before. window.QUARREL = API.
   Scripts can ask: quarrel.2 (step), cause.child, victim.ours, culprit.third, proof.1, quarrelled (there was one). Words: {foe} {foekage} {victim} {spot} {cause}. Effects: quarrel:-12, proof:+1. */
var QUARREL=(function(){
'use strict';
var STEP=['','Incident','Accusation','Closed border','Ultimatum','War'],
 SPOT={village_konoha:['the Three Pines','the ferry at Tanzaku','the mill bridge'],village_suna:['the Well of Two Names','the red dunes','the last shade tree'],village_kiri:['the salt pier','Lantern Rock','the ferry steps'],village_iwa:['the rope bridge','the quarry road','Echo Gap'],village_kumo:['the thunder steps','the cloud gate','the high pasture']},
 ANY=['the old toll house','the inn at the crossroads','the ford'],
 /* side: whose the victim is; t: weights for us, them, third; w: extra weight for some villages */
 CAUSE={
  courier:{side:'us',t:[0,5,3],x:'{n}, a courier of {us}, was found at {p}. The letter was gone.'},
  envoy:{side:'them',t:[3,1,4],x:'{n}, an envoy of {them}, went to bed in the inn near {p} and was not there in the morning. The window was open.'},
  child:{side:'us',t:[0,6,2],w:{village_kumo:3},x:'{n}, eight years old, didn’t come home from {p}. The tracks lead towards {them}.'},
  scroll:{side:'them',t:[4,1,4],x:'A scroll is missing from a vault of {them}. {n}, who guarded it, has a lump on the head and one of our kunai.'},
  well:{side:'us',t:[2,5,0],w:{village_suna:4,village_iwa:2},x:'Somebody has moved the border stone at {p}. The well is on the other side now, and {n}, who has drawn water there for forty years, was sent home with stones.'},
  patrol:{side:'them',t:[3,1,4],x:'Four shinobi of {them} went into the fog at {p}. One came back. {n} doesn’t talk about it.'},
  couple:{side:'them',t:[4,1,0],x:'{n} of {them} has run away with a potter from {us}. {them} calls it a kidnapping.'},
  rice:{side:'us',t:[0,4,4],w:{village_kiri:2,village_suna:2},x:'Eleven carts of rice for {us} burned at {p}. {n} counted the sacks. There were too few ashes.'}},
 HOW={peace:'It was settled',truth:'It was settled when the truth came out',war:'It ended in a war',faded:'It went to sleep'};
function W(){return wdEnsure();}
function all(){var w=W();if(!w.qu||typeof w.qu!=='object'||Array.isArray(w.qu))w.qu={};return w.qu;}
function old(){var w=W();if(!Array.isArray(w.qo))w.qo=[];return w.qo;}
function home(){return S.village;}
function on(){return !!(S&&S.alive&&S.village&&S.village!=='village_none'&&VSTR[S.village]&&!wsEra());}
function top(){if(!on())return null;var Q=all(),b=null;Object.keys(Q).forEach(function(v){if(!b||Q[v].s>Q[b].s||Q[v].s===Q[b].s&&Q[v].h>Q[b].h)b=v;});return b?Object.assign({v:b},Q[b]):null;}
function short(v){return vname(v).replace(/gakure$/,'');}
function say(q){return CAUSE[q.c].x.replace(/\{n\}/g,q.n).replace(/\{p\}/g,q.p).replace(/\{us\}/g,short(home())).replace(/\{them\}/g,short(q.v));}
function wpick(L,f){var t=0,a=L.map(function(x){var n=f(x);t+=n;return n;}),r=R()*t;for(var i=0;i<L.length;i++){r-=a[i];if(r<0)return L[i];}return L[0];}
function name(){return pickA(R()<.5?FOE_F:FOE_M)+' '+pickA(FOE_L);}
function start(v,c){
  var Q=all(),was=old().filter(function(o){return o.v===v;}).map(function(o){return o.c;}).slice(-3);if(Q[v])return Q[v];
  c=c||wpick(Object.keys(CAUSE),function(k){return was.indexOf(k)>=0?.2:(CAUSE[k].w&&CAUSE[k].w[v]||1);});
  var i=0,n;do n=name();while(++i<9&&D.chars.some(function(x){return x.name===n;}));
  var T=CAUSE[c].t,q=Q[v]={s:1,y:curYear(),ly:curYear(),c:c,n:n,p:pickA((SPOT[v]||[]).concat(SPOT[home()]||[],ANY)),t:['us','them','third'][wpick([0,1,2],function(k){return T[k];})],pr:0,h:ri(30,46)};
  wdLog('⚖️ '+say(Object.assign({v:v},q)),'bad');return q;}
function end(v,how,quiet){var Q=all(),q=Q[v],w=W();if(!q)return;delete Q[v];delete w.warn[v];old().push({v:v,c:q.c,n:q.n,p:q.p,y:q.y,e:curYear(),how:how,t:q.pr>1?q.t:''});if(old().length>12)old().shift();
  if(how==='war')return;w.rel[v]=clamp((w.rel[v]||0)+(how==='truth'?30:how==='peace'?22:8),-60,100);
  if(!quiet)wdLog(how==='faded'?'🕊️ Nobody talks about '+q.n+' any more. The quarrel with '+short(v)+' has gone to sleep.':'🕊️ The quarrel with '+short(v)+' about '+q.n+' is over.'+(how==='truth'?' '+truth(q,v):''),'good');}
function truth(q,v){return q.t==='third'?'It was neither of you. Somebody was going to sell weapons to both.':q.t==='them'?'It was '+short(v)+', and they have said so aloud.':'It was one of your own, and '+short(home())+' has said so aloud.';}
function heat(v,n){var q=all()[v];if(!q)return;q.h=clamp(q.h+n,0,110);W().rel[v]=clamp((W().rel[v]||0)+(n<0?Math.ceil(-n/3):-Math.ceil(n/3)),-100,100);if(q.h<8)end(v,q.pr>1?'truth':'peace');}
/* what others changed: a pact or a double agent takes the warning away, a weak village draws one */
function sync(){var w=W(),Q=all();Object.keys(Q).forEach(function(v){if(!VSTR[v]||v===home()||v==='village_uzushio'&&uzFallen()){delete Q[v];return;}
    if(wdAtWar(v)){var x=wdAtWar(v);if(!x.why)x.why=say(Object.assign({v:v},Q[v]));end(v,'war');return;}if(w.ally[v]){end(v,'peace',1);return;}
    if(Q[v].s===4&&!w.warn[v]){Q[v].s=2;Q[v].h=Math.min(Q[v].h,48);}});
  Object.keys(w.warn).forEach(function(v){var q=Q[v]||start(v);if(q.s<4){q.s=4;q.h=Math.max(q.h,86);}});}
function year(w,y,cw){
  if(!on())return;sync();if(cw)return; // in a great war nobody asks who moved the stone
  var Q=all();
  wdVillages().forEach(function(v){
    if(wdAtWar(v)||w.ally[v])return;var r=w.rel[v]||0,q=Q[v],hawk=typeof CV_KFAC!=='undefined'&&CV_KFAC[v]==='hawk',rem=old().filter(function(o){return o.v===v&&o.how!=='peace'&&o.how!=='truth'&&y-o.e<40;}).length;
    if(!q){if(Object.keys(Q).length<2&&R()<(r<=-55?.2:r<=-15?.07:r<25?.03:.008)*(1+rem*.15)*(VSTR[v]>=80?1:.5))start(v);return;}
    if(q.y===y)return;
    if(q.s===4&&q.h>=74){var x=wdStartWar(v,'ai');x.why=say(Object.assign({v:v},q));w.why=w.why||{};delete w.why[v];end(v,'war');wdLog('⚔️ The time is up. '+vname(v)+' has declared war on '+vname(home())+'.','bad');return;}
    q.h=clamp(q.h+ri(-22,18)+(r<=-55?6:r<=-15?2:r>20?-9:0)+(hawk?3:-1),0,110);
    var to=q.h<20?0:q.h<44?1:q.h<62?2:q.h<82?3:4,o=q.s;q.s+=to>q.s?1:to<q.s?-1:0;
    if(q.s<1||y-q.y>12){end(v,'faded');return;}
    if(q.s===o)return;q.ly=y;var up=q.s>o;w.rel[v]=clamp(r+(up?-9:7),-100,100);
    if(q.s===4){w.warn[v]=y;w.why=w.why||{};w.why[v]=say(Object.assign({v:v},q));w.rel[v]=Math.min(w.rel[v],-45);}else delete w.warn[v];
    wdLog(up?{2:'📜 '+short(v)+' and '+short(home())+' accuse each other in public because of '+q.n+'.',3:'🚧 The border with '+short(v)+' is closed. Salt and letters get through, if you know somebody.',4:'⏳ '+vname(v)+' has sent an ultimatum: an answer about '+q.n+' within the year, or war.'}[q.s]
      :{1:'🕊️ '+short(v)+' and '+short(home())+' have stopped shouting. They have not stopped looking.',2:'🕊️ The border with '+short(v)+' is open again, one gate of three.',3:'🕊️ '+short(v)+' has taken the ultimatum back. The border stays closed.'}[q.s],up?'bad':'good');});}
/* on the page of the villages: where it stands, for everybody and not only for the Kage */
function bar(v){var q=all()[v],h='';if(q){q=Object.assign({v:v},q);h='<div class="qu"><div class="qu-l">'+STEP.slice(1).map(function(t,i){return '<span class="'+(i+1===q.s?'on':i+1<q.s?'was':'')+'">'+t+'</span>';}).join('')+'</div><div class="muted">'+esc(say(q))+' <small>(year '+q.y+')</small>'+(q.pr?'<br>🔎 '+(q.pr>1?esc(truth(q,v))+' You can prove it.':'You have found something that doesn’t fit.'):'')+'</div></div>';}
  var L=old().filter(function(o){return o.v===v;}).slice(-3).reverse();if(L.length)h+='<div class="muted qu-o">They remember: '+L.map(function(o){return esc(o.n)+', '+o.y+(o.how==='war'?' ⚔️':o.how==='faded'?'':' 🕊️');}).join(' · ')+'</div>';return h;}
var _rel=wdRelHTML;wdRelHTML=function(){var h=_rel.apply(this,arguments);if(!on())return h;var P=h.split('<div class="card">'),V=wdVillages();return P.map(function(p,i){var v=V[i-1];if(!i||!v)return p;var b=bar(v);return b?p.replace(/(<div class="wd-b">|<\/div>$)/,function(m){return b+m;}):p;}).join('<div class="card">');};
/* envoys and pacts cool it down, and a lost warning takes it down a step at once */
var _act=wdAct;wdAct=function(a,v){var w=W(),r0=w.rel[v]||0,out=_act.apply(this,arguments);if(on()&&(a==='envoy'||a==='ally')&&all()[v]){var g=(w.rel[v]||0)-r0;if(g>0)all()[v].h=clamp(all()[v].h-Math.round(g*1.4),0,110);sync();}return out;};

/* ==== words for the scripts ==== */
var E=ENGINE,STUB={v:'village_iwa',s:1,c:'courier',n:'Tamaki Doi',p:'the ford',t:'them',pr:0,h:40,y:0};
function cur(){return top()||(on()&&old().length?Object.assign({s:0,pr:0,h:0},old()[old().length-1]):Object.assign({},STUB,S&&S.village==='village_iwa'?{v:'village_konoha'}:{}));}
E.condition('quarrel',{args:'int int?',say:function(a){return 'a quarrel at step '+a[0]+(a[1]?' to '+a[1]:'')+' ('+STEP[a[0]]+')';},fn:function(a){var q=top();return !!q&&q.s>=+a[0]&&q.s<=+(a[1]||a[0]);}});
E.condition('cause',{args:'word',check:function(a){return CAUSE[a[0]]?'':'no such cause: '+a[0];},say:function(a){return 'a quarrel because of: '+a[0];},fn:function(a){return cur().c===a[0];}});
E.condition('victim',{args:'word',say:function(a){return 'the victim is '+a[0];},fn:function(a){return (CAUSE[cur().c].side==='us'?'ours':'theirs')===a[0];}});
E.condition('culprit',{args:'word',say:function(a){return 'it was '+a[0];},fn:function(a){return cur().t===a[0];}});
E.condition('proof',{args:'int',say:function(a){return a[0]+' piece(s) of proof';},fn:function(a){return cur().pr>=+a[0];}});
E.condition('quarrelled',{args:'word?',say:function(){return 'an old quarrel';},fn:function(a){if(!on())return false;var o=old()[old().length-1];return !!o&&!top()&&curYear()-o.e<=4&&(!a[0]||o.how===a[0]);}});
E.effect('quarrel',{check:function(a){return /^[+-]\d+$/.test(a)?'':'must look like quarrel:-12';},fn:function(a){var q=top();if(!q)return '';var s=short(q.v);heat(q.v,+a);return +a<0?'🕊️ '+(all()[q.v]?'It calms down with '+s:'The quarrel with '+s+' is over'):'🔥 It gets worse with '+s;}});
E.effect('proof',{check:function(a){return /^\+\d$/.test(a)?'':'must look like proof:+1';},fn:function(a){var q=top();if(!q)return '';var r=all()[q.v];if(r.pr>=2)return '';r.pr=Math.min(2,r.pr+ +a);return '🔎 '+(r.pr>1?truth(r,q.v):'Something doesn’t fit');}});
E.word('foe',{fn:function(){return short(cur().v);}});E.word('victim',{fn:function(){return cur().n;}});E.word('spot',{fn:function(){return cur().p;}});E.word('cause',{fn:function(){return say(cur());}});
E.word('foekage',{fn:function(){return 'the '+((VILLAGES[cur().v]||{}).kage||'leader');}});
return {all:all,old:old,top:top,start:start,end:end,heat:heat,sync:sync,year:year,bar:bar,say:say,truth:truth,on:on,CAUSE:CAUSE,STEP:STEP};})();
window.QUARREL=QUARREL;
