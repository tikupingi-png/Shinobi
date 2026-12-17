/* ---------- Village council (council.js, v0.5.15): real votes ----------
   Replaces the old one-off council pop-ups (P4_COUNCIL) and the clan head's "back / oppose the Kage" buttons.
   - The council has real members (elders, post holders, clan heads, Jōnin, Special Jōnin, and the Kage when it is not you).
     Each belongs to a faction: Hawks, Doves, Clan bloc, Old guard. Votes are weighted by seat.
   - Each proposal has 2-3 options. Every member leans by faction; you see the expected tally before the vote.
   - You take a side, then can sway (max 3 moves per vote): speech, deal with a faction, bribe, blackmail, call in a favour, threaten.
     Clan heads of clans that back you (kagepol) or that you married into lean your way.
   - Power by rank: council members (Kage, clan head, post holder, elder) vote; Jōnin/Special Jōnin can petition once a year
     and vote with their small seat. The Kage proposes, votes with weight 6 and can overrule by decree (costs standing).
   - Factions remember how you voted. A hostile clan bloc turns clans against you (feeds the existing coup system).
   State: S.cv={v,m:[members],fac:{hawk,dove,clan,trad},log:[],owe,peY}. Other parts add proposals with cvAdd(). */
var CV_FAC={hawk:['🦅','Hawks','strength, war and secrecy'],dove:['🕊️','Doves','peace, people and trade'],clan:['🏮','Clan bloc','clan rights and bloodlines'],trad:['📜','Old guard','tradition, law and order']};
var CV_ROLE={elder:['Elder',4],post:['Post holder',3],clan_head:['Clan head',3],jonin:['Jōnin',2],spjonin:['Special Jōnin',1],kage:['Kage',6]};
var CV_KFAC={village_konoha:'dove',village_kiri:'hawk',village_iwa:'hawk',village_kumo:'hawk',village_suna:'trad'};
var CV_POOL=[];
function cvAdd(p){CV_POOL.push(p);}
/* the old council topics, now real votes. l: faction lean per option (-3..3), fx: effects of the winning option */
[
 {id:'refugees',t:'Refugees at the gate',x:'Families fleeing a border war ask to settle inside the village.',o:[['Take them in',{dove:3,trad:-1,hawk:-1},{v:4,ryo:-2000}],['Send aid but keep the gates shut',{trad:2,clan:1},{v:1,ryo:-800}],['Turn them away',{hawk:2,dove:-3},{v:-4,rep:-2}]]},
 {id:'budget',t:'The mission budget',x:'The daimyō cut funding. Someone has to lose money: the ANBU, the hospital, or the clans.',o:[['Cut the ANBU',{dove:2,hawk:-3},{v:2}],['Cut the hospital',{hawk:2,dove:-3},{v:-3}],['Make the clans pay',{trad:1,dove:1,clan:-3},{v:3,c:-5}]]},
 {id:'chunin_host',t:'Hosting the Chūnin Exam',x:'Your village is offered the next Chūnin Exam. It brings prestige and danger.',o:[['Host it',{hawk:1,dove:2,trad:1},{v:3,rep:2}],['Decline politely',{trad:-1,hawk:1},{v:-1}]]},
 {id:'clan_dispute',t:'Two clans feud over land',x:'Two clans are close to blows over training grounds.',o:[['Split the land evenly',{dove:2,trad:1},{v:2,c:-1}],['Favour your own clan',{clan:2,trad:-2},{v:-3,c:6}],['Take the land for the village',{hawk:2,clan:-3},{v:1,c:-3}]]},
 {id:'spy',t:'A captured spy',x:'An enemy spy was caught. The council must decide what to do with him.',o:[['Trade him for prisoners',{dove:2,trad:1},{v:3}],['Interrogate him',{hawk:3,dove:-1},{v:1,rep:1}],['Release him as a goodwill gesture',{dove:2,hawk:-3},{v:-2,rep:2}]]},
 {id:'alliance',t:'A defence pact offer',x:'A neighbouring village proposes a joint defence pact.',o:[['Sign it',{dove:3,hawk:-1},{v:3}],['Ask for better terms',{trad:2,hawk:1},{v:1,ryo:1500}],['Refuse',{hawk:2,dove:-2},{v:-2}]]},
 {id:'orphans',t:'War orphans',x:'The orphanage is overflowing after the last conflict.',o:[['Fund a new orphanage',{dove:3,hawk:-1},{v:4,ryo:-3000}],['Ask the clans to adopt',{trad:1,clan:-1},{v:1,c:2}],['Do nothing',{hawk:1,dove:-3},{v:-3}]]},
 {id:'forbidden',t:'The forbidden scroll',x:'An elder wants to study a forbidden jutsu "for defence".',o:[['Allow it under watch',{hawk:3,trad:-2},{v:-1,rep:1}],['Seal it away forever',{trad:3,dove:1,hawk:-2},{v:2}]]},
 {id:'heirs',t:'A clan heir misbehaves',x:'A clan heir humiliated a foreign envoy. The envoy wants punishment.',o:[['Punish the heir',{trad:2,dove:1,clan:-3},{v:3,c:-3}],['Apologise and pay',{dove:2},{v:1,ryo:-1500}],['Defend the heir',{clan:3,dove:-2},{v:-2,c:4}]]},
 {id:'festival',t:'The founding festival',x:'Should the village spend big on the founding festival this year?',o:[['Spend big',{dove:2,trad:1,hawk:-1},{v:3,ryo:-1000}],['Keep it modest',{hawk:1,trad:-1},{v:0}]]}
].forEach(cvAdd);

function cvNum(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function cvMyRole(s){s=s||S;if(!s||!s.alive)return null;if(s.rank==='kage')return 'kage';
  if((s.age||0)>=61&&(s.rank==='jonin'||s.rank==='spjonin')&&s.villageStanding>=60)return 'elder';
  if(p4has(s,'clan_head'))return 'clan_head';if(p4lead(s))return 'post';if(s.rank==='jonin')return 'jonin';if(s.rank==='spjonin')return 'spjonin';return null;}
function cvSeat(s){var r=cvMyRole(s);return r==='kage'||r==='elder'||r==='clan_head'||r==='post';}
function cvMkMember(role,v,clan){var sx=R()<0.5?'m':'f',cl=clan||pickA(kpList(S).concat(['clanless']))||'clanless';
  var f=role==='clan_head'?'clan':role==='elder'?pickA(['trad','trad','hawk','dove']):role==='kage'?(CV_KFAC[v]||'trad'):pickA(['hawk','dove','clan','trad']);
  if(role==='clan_head'&&R()<0.25)f=pickA(['trad','hawk','dove']);
  return {n:nameFor(sx)+(cl&&cl!=='clanless'?' '+cname(cl):''),role:role,w:CV_ROLE[role][1],f:f,op:clamp(40+ri(-10,15),0,100),cl:cl,y:curYear()};}
function cvEnsure(){if(!S||!S.village||S.village==='village_none')return null;var c=S.cv;
  if(!c||typeof c!=='object'||c.v!==S.village||!Array.isArray(c.m)){c=S.cv={v:S.village,m:[],fac:{hawk:50,dove:50,clan:50,trad:50},log:[],owe:null,peY:-1,act:{}};}
  if(!c.fac||typeof c.fac!=='object')c.fac={hawk:50,dove:50,clan:50,trad:50};Object.keys(CV_FAC).forEach(function(f){c.fac[f]=clamp(Math.round(cvNum(c.fac[f],50)),0,100);});
  if(!Array.isArray(c.log))c.log=[];if(!c.act||typeof c.act!=='object')c.act={};c.peY=cvNum(c.peY,-1);
  c.m=c.m.filter(function(m){return m&&CV_ROLE[m.role]&&CV_FAC[m.f];});
  if(!c.m.length){var cls=kpList(S).filter(function(id){return id!==S.clan||!p4has(S,'clan_head');}).slice(0,3);
    ['elder','elder','post','post'].forEach(function(r){c.m.push(cvMkMember(r,S.village));});
    cls.forEach(function(id){c.m.push(cvMkMember('clan_head',S.village,id));});
    ['jonin','jonin','jonin','jonin','spjonin','spjonin'].forEach(function(r){c.m.push(cvMkMember(r,S.village));});}
  var hasK=c.m.some(function(m){return m.role==='kage';});
  if(S.rank==='kage'&&hasK)c.m=c.m.filter(function(m){return m.role!=='kage';});
  if(S.rank!=='kage'&&!hasK)c.m.push(cvMkMember('kage',S.village));
  if(p4has(S,'clan_head'))c.m=c.m.filter(function(m){return !(m.role==='clan_head'&&m.cl===S.clan);});
  return c;}
function cvName(m){if(m.role==='kage')return (S.pol&&S.pol.kage)||((VILLAGES[S.village]||{}).kage||'Kage');return m.n;}
function cvRoleName(m){return m.role==='kage'?((VILLAGES[S.village]||{}).kage||'Kage'):m.role==='clan_head'?'Head of the '+cname(m.cl):CV_ROLE[m.role][0];}
/* how much a member leans toward you: opinion, faction standing, clan support, marriage */
function cvTie(m){var c=S.cv,b=(m.op-50)/4+(c.fac[m.f]-50)/6;
  if(m.role==='clan_head'&&m.cl){var k=S.kp&&S.kp.clans&&S.kp.clans[m.cl];if(k&&k.sup>=60)b+=8;else if(k&&k.sup<35)b-=8;if(S.partner&&S.partner.alive&&S.partner.clan===m.cl)b+=10;if(m.cl===S.clan)b+=8;}
  return b;}
/* score of member i for option j in vote V */
function cvScore(V,i,j){var m=V.m[i],o=V.p.o[j],s=(o[1][m.f]||0)*10+V.noise[i][j];if(V.back===j)s+=cvTie(m)+(V.sway[i]||0);return s;}
function cvPick(V,i){var best=0,bs=-1e9;V.p.o.forEach(function(o,j){var s=cvScore(V,i,j);if(s>bs){bs=s;best=j;}});return best;}
function cvTally(V){var t=V.p.o.map(function(){return 0;}),who=V.m.map(function(m,i){var j=cvPick(V,i);t[j]+=m.w;return j;});
  var mw=V.myW||0;if(mw&&V.back!=null)t[V.back]+=mw;return {t:t,who:who};}
function cvMargin(V,i){var j=cvPick(V,i);if(j===V.back)return 999;return cvScore(V,i,j)-cvScore(V,i,V.back);}
function cvFxText(fx){try{return p4fxText(fx||{});}catch(e){return '';}}
function cvHTML(V){var T=cvTally(V),h='<div class="cv-box"><div class="muted">'+esc(V.p.x)+'</div>';
  if(V.back!=null)h+='<div class="cv-you">You back: <b>'+esc(V.p.o[V.back][0])+'</b>'+(V.myW?' · your vote '+V.myW:'')+' · moves left '+(3-V.used.n)+'</div>';
  h+='<div class="cv-tally">'+V.p.o.map(function(o,j){var tot=T.t.reduce(function(a,b){return a+b;},0)||1;return '<div class="cv-row'+(j===V.back?' me':'')+'"><span>'+esc(o[0])+'</span><b>'+T.t[j]+'</b><i style="width:'+Math.round(T.t[j]/tot*100)+'%"></i></div>';}).join('')+'</div>';
  h+='<div class="cv-mem">'+V.m.map(function(m,i){var j=T.who[i];return '<div class="cv-m"><span>'+CV_FAC[m.f][0]+' '+esc(cvName(m))+' <small>'+esc(cvRoleName(m))+' · '+m.w+'</small></span><b class="'+(V.back==null?'':j===V.back?'cv-y':'cv-n')+'">'+esc(V.p.o[j][0].split(' ').slice(0,3).join(' '))+'</b></div>';}).join('')+'</div></div>';
  return h;}
/* start a vote on proposal p (petition: you raised it) */
function cvVote(p,petition){var c=cvEnsure();if(!c)return;var role=cvMyRole(S);
  var V={p:p,m:c.m.slice(),noise:c.m.map(function(){return p.o.map(function(){return ri(-9,9);});}),sway:{},back:null,used:{n:0},myW:role?CV_ROLE[role][1]:0,pet:!!petition};
  V.m.forEach(function(m,i){if(m.role==='kage'&&p.kage!=null){V.noise[i][p.kage]+=25;}});
  queueModal({title:'🏛️ Council: '+p.t,tag:petition?'Your petition':'Council vote',html:cvHTML(V),text:'Which side do you take?',
    choices:p.o.map(function(o,j){return {text:o[0]+(o[2]?cvFxTag(o[2]):''),fn:function(){V.back=j;cvLobby(V);}};})});}
function cvFxTag(fx){return cvFxText(fx);}
function cvLobby(V){var ch=[],c=S.cv;
  if(V.used.n<3){
    if(!V.used.speech)ch.push({text:'🗣️ Give a speech',fn:function(){cvMove(V,'speech');}});
    var df=cvDealFac(V);if(!V.used.deal&&df&&!c.owe)ch.push({text:'🤝 Make a deal with the '+CV_FAC[df][1]+' (you owe them one)',fn:function(){cvMove(V,'deal');}});
    var bt=cvTarget(V);if(bt!=null){var cost=1500*V.m[bt].w;
      if(!V.used.bribe&&S.ryo>=cost)ch.push({text:'💰 Bribe '+cvName(V.m[bt])+' ('+fmt(cost)+' ryō)',fn:function(){cvMove(V,'bribe');}});
      if(!V.used.black&&(S.anbu||p4has(S,'intel_head')||p4has(S,'anbu_cmdr')))ch.push({text:'🕵️ Blackmail '+cvName(V.m[bt]),fn:function(){cvMove(V,'black');}});
      if(!V.used.threat)ch.push({text:'😠 Threaten '+cvName(V.m[bt]),fn:function(){cvMove(V,'threat');}});}
    if(!V.used.favour&&cvFavourTargets(V).length)ch.push({text:'🎁 Call in a favour',fn:function(){cvMove(V,'favour');}});}
  ch.push({text:'🗳️ Call the vote',fn:function(){cvResolve(V,false);}});
  if(S.rank==='kage')ch.push({text:'📜 Overrule the council by decree',fn:function(){cvResolve(V,true);}});
  queueModal({title:'🏛️ Council: '+V.p.t,tag:'Council vote',html:cvHTML(V),text:V.msg||'Sway the council before the vote, or call it now.',choices:ch});V.msg='';}
function cvAgainst(V){var r=[];V.m.forEach(function(m,i){var mg=cvMargin(V,i);if(mg<999)r.push([i,mg]);});return r.sort(function(a,b){return a[1]-b[1];});}
function cvTarget(V){var a=cvAgainst(V);if(!a.length)return null;var best=a.filter(function(x){return x[1]<40;});best=(best.length?best:a).sort(function(x,y){return V.m[y[0]].w-V.m[x[0]].w||x[1]-y[1];});return best[0][0];}
function cvDealFac(V){var w={};cvAgainst(V).forEach(function(x){var f=V.m[x[0]].f;w[f]=(w[f]||0)+V.m[x[0]].w;});var k=Object.keys(w).sort(function(a,b){return w[b]-w[a];});return k[0]||null;}
function cvFavourTargets(V){return cvAgainst(V).filter(function(x){return V.m[x[0]].op>=70;}).map(function(x){return x[0];});}
function cvFac(f,d){var c=S.cv;c.fac[f]=clamp(c.fac[f]+d,0,100);}
function cvMove(V,a){var c=S.cv,msg='';V.used[a]=1;V.used.n++;
  if(a==='speech'){var p=clamp(0.35+Math.min(cvNum(S.rep,0),150)/300+(cvNum(S.villageStanding,50)-50)/200,0.15,0.85);
    if(R()<p){cvAgainst(V).slice(0,3).forEach(function(x){V.sway[x[0]]=(V.sway[x[0]]||0)+15;});msg='🗣️ Your speech lands. Some of the hall nods along.';}
    else{var a0=cvAgainst(V)[0];if(a0)V.m[a0[0]].op=clamp(V.m[a0[0]].op-5,0,100);msg='🗣️ The speech falls flat. Someone laughs.';}}
  if(a==='deal'){var f=cvDealFac(V);V.m.forEach(function(m,i){if(m.f===f)V.sway[i]=(V.sway[i]||0)+20;});c.owe=f;msg='🤝 The '+CV_FAC[f][1]+' will back you. Next time they ask, you are expected to vote their way.';}
  if(a==='bribe'){var i=cvTarget(V),m=V.m[i],cost=1500*m.w;S.ryo-=cost;V.sway[i]=(V.sway[i]||0)+40;msg='💰 '+cvName(m)+' takes the money.';
    if(R()<0.2){S.villageStanding=clamp(S.villageStanding-5,0,100);S.rep-=3;cvFac(m.f,-5);msg+=' But word gets out: a bribery scandal (village standing −5).';log('💰 A council bribe was exposed. People talk.','bad');}}
  if(a==='black'){var i2=cvTarget(V),m2=V.m[i2];if(R()<0.85){V.sway[i2]=(V.sway[i2]||0)+50;m2.op=clamp(m2.op-20,0,100);msg='🕵️ '+cvName(m2)+' reads your note and goes pale. They will vote with you.';}
    else{m2.op=clamp(m2.op-30,0,100);cvFac(m2.f,-8);S.villageStanding=clamp(S.villageStanding-4,0,100);msg='🕵️ '+cvName(m2)+' calls your bluff in front of everyone.';}}
  if(a==='favour'){cvFavourTargets(V).slice(0,2).forEach(function(i){V.sway[i]=(V.sway[i]||0)+30;V.m[i].op=clamp(V.m[i].op-10,0,100);});msg='🎁 Old friends remember what you did for them.';}
  if(a==='threat'){var i3=cvTarget(V),m3=V.m[i3];if(R()<clamp(0.3+cvNum(S.level,1)/100,0.3,0.85)){V.sway[i3]=(V.sway[i3]||0)+35;m3.op=clamp(m3.op-25,0,100);cvFac(m3.f,-4);msg='😠 '+cvName(m3)+' looks away. They will not stand against you today.';}
    else{m3.op=clamp(m3.op-15,0,100);cvFac(m3.f,-4);V.m.forEach(function(m,i){if(i!==i3&&m.f===m3.f)m.op=clamp(m.op-5,0,100);});msg='😠 '+cvName(m3)+' tells the whole hall you threatened them.';}}
  V.msg=msg;cvLobby(V);}
function cvPref(p,f){var best=0,bv=-99;p.o.forEach(function(o,j){var v=o[1][f]||0;if(v>bv){bv=v;best=j;}});return bv>0?best:null;}
function cvResolve(V,decree){var c=S.cv,T=cvTally(V),win=0;T.t.forEach(function(v,j){if(v>T.t[win]||(v===T.t[win]&&j===V.back))win=j;});
  var lost=win!==V.back,tally=V.p.o.map(function(o,j){return o[0]+' '+T.t[j];}).join(' · ');
  if(decree&&lost){win=V.back;S.villageStanding=clamp(S.villageStanding-6,0,100);Object.keys(CV_FAC).forEach(function(f){var pf=cvPref(V.p,f);if(pf!=null&&pf!==win)cvFac(f,-8);});}
  var o=V.p.o[win];
  if(o[2])p4fx(o[2]);
  if(o[3])try{o[3](V);}catch(e){}
  /* factions and members remember */
  Object.keys(CV_FAC).forEach(function(f){var pf=cvPref(V.p,f);if(pf==null)return;cvFac(f,pf===V.back?4:-2);
    if(c.owe===f){if(pf===V.back){c.owe=null;}else if(!V.used.deal){cvFac(f,-15);c.owe=null;log('🤝 You broke your word to the '+CV_FAC[f][1]+'. They will not forget.','bad');}}});
  V.m.forEach(function(m,i){m.op=clamp(m.op+(T.who[i]===V.back?3:-1),0,100);});
  var line=(decree&&lost?'You overrule the council by decree: ':lost?'The council outvotes you: ':'The council agrees: ')+o[0].toLowerCase()+'.';
  c.log.unshift({y:curYear(),t:V.p.t,r:o[0],me:!lost||decree?1:0,d:decree&&lost?1:0});c.log=c.log.slice(0,12);
  if(typeof addMerit==="function")addMerit(1);
  log('🏛️ Council — '+V.p.t+': '+line+' ('+tally+')'+(o[2]?cvFxText(o[2]):''),lost&&!decree?'info':'good');
  queueModal({title:'🏛️ '+V.p.t,tag:'Council decision',text:line+'\n\n'+tally+(o[2]&&cvFxText(o[2])?'\n'+cvFxText(o[2]):''),choices:[{text:'OK',fn:function(){if(V.p.after)try{V.p.after(win);}catch(e){}}}]});
  cvHostile();try{p4refresh();}catch(e){}}
/* C14: hostile factions act */
function cvHostile(){var c=S.cv,y=curYear();Object.keys(CV_FAC).forEach(function(f){if(c.fac[f]>=20||(c.act[f]||-99)>y-3)return;c.act[f]=y;
  c.m.forEach(function(m){if(m.f===f)m.op=clamp(m.op-10,0,100);});
  if(f==='clan'){c.m.forEach(function(m){if(m.role==='clan_head'&&m.cl&&typeof kpAdd==='function')kpAdd(m.cl,-6,'The clan bloc turned against you');});}
  S.villageStanding=clamp(S.villageStanding-3,0,100);
  log('⚠️ The '+CV_FAC[f][1]+' on the council now work against you. Their members will vote you down'+(f==='clan'?', and the clans are listening':'')+'.','bad');});}
/* yearly: members change, meeting */
function cvYear(){var c=cvEnsure();if(!c)return;var y=curYear();
  c.m.forEach(function(m,i){if(m.role!=='kage'&&R()<0.06){var nm=cvMkMember(m.role,S.village,m.role==='clan_head'?m.cl:null);c.m[i]=nm;}});
  Object.keys(c.fac).forEach(function(f){c.fac[f]+=c.fac[f]<50?2:c.fac[f]>50?-1:0;});}
function cvPool(){return CV_POOL.filter(function(p){try{return !p.ok||p.ok();}catch(e){return false;}});}
function cvReal(p){return p.build?p.build():p;}
function cvMeeting(){var c=cvEnsure();if(!c)return;var all=cvPool(),urg=all.filter(function(p){return p.urgent;});
  if(urg.length&&R()<0.6){var u=pickA(urg);cvVote(cvReal(u),false);return;}
  var seen=c.seen||(c.seen={}),pool=all.filter(function(p){return !p.urgent&&!seen[p.id];});
  if(!pool.length){c.seen={};seen=c.seen;pool=all.filter(function(p){return !p.urgent;});}if(!pool.length)return;var p=pickA(pool);seen[p.id]=1;cvVote(cvReal(p),false);}
function cvCanPetition(){var r=cvMyRole(S);return !!r&&S.alive&&cvEnsure()&&S.cv.peY!==curYear();}
function cvPetition(){if(!cvCanPetition())return;var c=S.cv;var opts=cvPool().slice().sort(function(){return R()-0.5;}).slice(0,3);if(!opts.length)return;
  if(typeof useAction==='function'&&!useAction())return;c.peY=curYear();
  queueModal({title:'🏛️ Petition the council',tag:'Council',text:'Which matter do you bring before the council?',choices:opts.map(function(p){var q=cvReal(p);return {text:q.t,fn:function(){cvVote(q,true);}};}).concat([{text:'Never mind'}])});}
/* the old pop-up meeting becomes a real vote */
p4meeting=function(){if(!S||!S.alive||!cvSeat(S))return;cvMeeting();};
if(window.P4)P4.meeting=p4meeting;
/* clan head: "back/oppose the Kage" are replaced by real votes */
if(typeof KH_ACTS!=='undefined')for(var _cvi=KH_ACTS.length-1;_cvi>=0;_cvi--){if(KH_ACTS[_cvi][0]==='back'||KH_ACTS[_cvi][0]==='oppose')KH_ACTS.splice(_cvi,1);}
if(typeof politicsYear==='function'){var _cvPY=politicsYear;politicsYear=function(){var r=_cvPY.apply(this,arguments);try{if(S&&S.alive)cvYear();}catch(e){}return r;};window.politicsYear=politicsYear;if(window.P4)P4.year=politicsYear;}
/* politics screen: council panel */
function cvPanel(){var c=cvEnsure();if(!c)return '';var role=cvMyRole(S),seat=cvSeat(S),h='<h3>Council</h3><div class="card">';
  h+='<div class="muted">'+(seat?'You hold a council seat ('+esc(CV_ROLE[role][0])+', vote '+CV_ROLE[role][1]+'). Meetings come as pop-ups during the year'+(role==='kage'?'; as Kage you can overrule a vote by decree, at a cost in standing':'')+'.':role?'As '+esc(CV_ROLE[role][0])+' you may petition the council once a year and vote with your seat ('+CV_ROLE[role][1]+').':'Only Jōnin and above deal with the council.')+'</div>';
  h+='<div class="cv-fac">'+Object.keys(CV_FAC).map(function(f){var v=c.fac[f];return '<div class="stat"><span>'+CV_FAC[f][0]+' '+CV_FAC[f][1]+' <small class="muted">'+CV_FAC[f][2]+'</small></span><b>'+(v>=65?'Friendly':v>=35?'Neutral':v>=20?'Cold':'Hostile')+' '+v+'</b></div>';}).join('')+'</div>';
  if(c.owe)h+='<div class="muted">🤝 You owe the '+CV_FAC[c.owe][1]+' a vote.</div>';
  h+='<details><summary>Members ('+c.m.length+')</summary>'+c.m.map(function(m){return '<div class="stat"><span>'+CV_FAC[m.f][0]+' '+esc(cvName(m))+' <small class="muted">'+esc(cvRoleName(m))+'</small></span><b>vote '+m.w+' · '+(m.op>=70?'friend':m.op>=40?'neutral':'cold')+'</b></div>';}).join('')+'</details>';
  if(c.log.length)h+='<details><summary>Recent decisions</summary>'+c.log.map(function(e){return '<div class="muted">'+e.y+' · '+esc(e.t)+': '+esc(e.r)+(e.d?' (your decree)':e.me?' ✓':' ✗')+'</div>';}).join('')+'</details>';
  if(role)h+='<button class="btn" data-cv="petition"'+(cvCanPetition()?'':' disabled')+'><span>📜 Petition the council<small>Bring a matter to a vote · 1 action · once a year</small></span></button>';
  return h+'</div>';}
if(typeof p4screenHTML==='function'){var _cvSH=p4screenHTML;p4screenHTML=function(){var h=_cvSH.apply(this,arguments);try{if(S&&S.alive){var i=h.lastIndexOf('<h3>Council</h3>');if(i>=0){var j=h.indexOf('</div>',i);h=h.slice(0,i)+cvPanel()+h.slice(j+6);}}}catch(e){}return h;};if(window.P4)P4.screenHTML=p4screenHTML;}
if(!HEADLESS&&typeof document!=='undefined'&&document.addEventListener){
  document.addEventListener('click',function(e){var t=e.target&&e.target.closest?e.target.closest('[data-cv]'):null;if(!t||!S)return;if(t.getAttribute('data-cv')==='petition'){cvPetition();try{p4refresh();}catch(x){}}});
  var _cvst=document.createElement('style');_cvst.textContent='.cv-box{font-size:.9em}.cv-you{margin:6px 0}.cv-tally{margin:6px 0}.cv-row{position:relative;display:flex;justify-content:space-between;padding:4px 6px;border-radius:6px;overflow:hidden;margin:2px 0;background:rgba(127,127,127,.12)}.cv-row i{position:absolute;left:0;top:0;bottom:0;background:rgba(127,127,127,.25);z-index:0}.cv-row span,.cv-row b{position:relative;z-index:1}.cv-row.me i{background:rgba(80,160,90,.35)}.cv-mem{max-height:30vh;overflow-y:auto;margin-top:6px}.cv-m{display:flex;justify-content:space-between;gap:8px;padding:2px 0;border-bottom:1px solid rgba(127,127,127,.15)}.cv-m small{opacity:.7}.cv-y{color:#4a9d5b}.cv-n{color:#c0504d}.cv-fac{margin:6px 0}';document.head.appendChild(_cvst);}
/* ---------- Part 2 (v0.5.17): war, peace and treaties go through the council (C2, C3) ----------
   - The Kage's world-map moves (declare war, betray an ally, seek an alliance, join an ally's war) need a council vote.
     If the council says no, the Kage can back down or overrule by decree (standing cost).
   - The council also raises world matters on its own: hawks pushing for war (with the reason), alliance offers, threatened
     villages (non-aggression pact or strike first), weak alliances, peace offers during a war, allies asking for help.
     These change the world even when you are not the Kage. */
var CV_BYPASS=0;
function cvW(){return (typeof wdEnsure==='function'&&S&&S.village&&S.village!=='village_none')?wdEnsure():null;}
function cvVs(){try{return wdVillages();}catch(e){return [];}}
function cvWhy(v){try{return wpWhy(S.village,v);}catch(e){return '';}}
function cvDo(a,v,arg){CV_BYPASS=1;try{_cvWdAct(a,v,arg);}catch(e){}CV_BYPASS=0;}
var CV_WACT={
 war:function(v){var r=wdRel(v);return {t:'War with '+vname(v)+'?',x:'The '+((VILLAGES[S.village]||{}).kage||'Kage')+' asks the council to declare war on '+vname(v)+' (relations '+Math.round(r)+'). '+cvWhy(v),o:[['Declare war',{hawk:3,dove:-3,trad:r<=-50?1:-1,clan:r<=-50?1:0}],['No war',{dove:3,hawk:-2,trad:r<=-50?-1:1}]]};},
 betray:function(v){return {t:'Betray '+vname(v)+'?',x:'The '+((VILLAGES[S.village]||{}).kage||'Kage')+' wants a surprise attack on our ally '+vname(v)+'. Every village will trust us less.',o:[['Attack our ally',{hawk:2,trad:-3,dove:-3,clan:-1}],['Keep our word',{trad:3,dove:3,hawk:-1}]]};},
 ally:function(v){return {t:'Alliance with '+vname(v)+'?',x:'The '+((VILLAGES[S.village]||{}).kage||'Kage')+' wants to seek an alliance with '+vname(v)+' (relations '+Math.round(wdRel(v))+').',o:[['Seek the alliance',{dove:3,trad:1,hawk:-1,clan:0}],['Stay free of it',{hawk:2,clan:1,dove:-2}]]};},
 help:function(v){return {t:'Join '+vname(v)+'’s war?',x:'Our ally '+vname(v)+' is at war. The '+((VILLAGES[S.village]||{}).kage||'Kage')+' wants to join them.',o:[['Join our ally',{hawk:2,trad:2,dove:-2}],['Stay out',{dove:3,hawk:-2,trad:-2}]]};}};
var _cvWdAct=typeof wdAct==='function'?wdAct:null;
if(_cvWdAct){wdAct=function(a,v,arg){if(CV_BYPASS||!CV_WACT[a]||!wdIsKage()||!cvEnsure())return _cvWdAct.apply(this,arguments);
  var w=wdEnsure();if(w.ap<=0){toast('No Kage actions left this year');return;}
  var p=CV_WACT[a](v);p.id='k_'+a;p.o[0][3]=function(){cvDo(a,v,arg);};p.after=function(j){if(j===0&&!HEADLESS&&typeof worldModal==='function')setTimeout(function(){worldModal(WDV.t);},0);};p.o[1][3]=function(){log('🏛️ The '+((VILLAGES[S.village]||{}).kage||'Kage')+'’s plan ('+p.t.replace('?','')+') is dropped.','info');};
  if(!HEADLESS){modalOn=false;$('modal').classList.remove('on');}cvVote(p,false,0);};}
/* the generic alliance topic is replaced by real world proposals */
CV_POOL.forEach(function(p){if(p.id==='alliance')p.ok=function(){return !cvW();};});
function cvPickV(f){var L=cvVs().filter(function(v){try{return f(v);}catch(e){return false;}});return L.length?pickA(L):null;}
function cvWP(id,find,mk){cvAdd({id:id,urgent:1,ok:function(){var w=cvW();if(!w)return false;this._v=cvPickV(function(v){return find(w,v);});return !!this._v;},
  build:function(){var w=cvW(),v=this._v;return mk(w,v);}});}
cvWP('w_hawks',function(w,v){return !wdAtWar(v)&&!w.ally[v]&&(w.rel[v]||0)<=-50;},function(w,v){return {t:'The Hawks want war with '+vname(v),x:'Relations with '+vname(v)+' are at '+Math.round(w.rel[v])+'. '+cvWhy(v)+' The Hawks say: strike before they do.',o:[
  ['Declare war',{hawk:3,dove:-3,clan:1},null,function(){var x=wdStartWar(v,'council');wdLog('⚔️ The council declared war on '+vname(v)+'.','bad');}],
  ['Send an envoy instead',{dove:3,trad:1,hawk:-2},{ryo:-2000},function(){w.rel[v]=clamp((w.rel[v]||0)+ri(10,18),-100,100);if(w.warn[v]&&w.rel[v]>-40)delete w.warn[v];}],
  ['Do nothing',{trad:1}]]};});
cvWP('w_ally',function(w,v){return !wdAtWar(v)&&!w.ally[v]&&(w.rel[v]||0)>=35;},function(w,v){return {t:vname(v)+' offers an alliance',x:'Envoys from '+vname(v)+' propose a defence alliance: their wars become ours, and ours theirs.',o:[
  ['Sign the alliance',{dove:3,trad:1,hawk:-1},{v:2},function(){w.ally[v]=1;w.rel[v]=clamp((w.rel[v]||0)+10,-100,100);wdLog('🤝 The council signed an alliance with '+vname(v)+'.','good');}],
  ['Only a trade deal',{trad:2,clan:1,dove:1},{ryo:3000},function(){w.rel[v]=clamp((w.rel[v]||0)+5,-100,100);wdLog('📦 A trade deal with '+vname(v)+' brings in 3,000 ryō.','good');}],
  ['Refuse',{hawk:2,clan:1,dove:-2},null,function(){w.rel[v]=clamp((w.rel[v]||0)-6,-100,100);}]]};});
cvWP('w_threat',function(w,v){return !!w.warn[v]&&!wdAtWar(v);},function(w,v){return {t:vname(v)+' is preparing for war',x:'Spies report that '+vname(v)+' is gathering forces on our border. '+cvWhy(v).replace(vname(S.village),'us'),o:[
  ['Offer a non-aggression pact',{dove:3,trad:1,hawk:-2},{ryo:-10000},function(){w.rel[v]=clamp((w.rel[v]||0)+25,-100,100);delete w.warn[v];wdLog('📜 A non-aggression pact with '+vname(v)+' ends the war scare.','good');}],
  ['Strike first',{hawk:3,dove:-3,trad:-1},null,function(){wdStartWar(v,'council',true);wdLog('⚔️ The council ordered a first strike on '+vname(v)+'.','bad');}],
  ['Strengthen the border and wait',{trad:2,clan:1},{v:1},function(){var f=w.forces;f.chunin+=5;}]]};});
cvWP('w_break',function(w,v){return !!w.ally[v]&&(w.rel[v]||0)<10;},function(w,v){return {t:'Is '+vname(v)+' still our ally?',x:'Relations with our ally '+vname(v)+' have fallen to '+Math.round(w.rel[v])+'. Some say the alliance only drags us into their quarrels.',o:[
  ['Break the alliance',{hawk:2,clan:1,trad:-2},null,function(){delete w.ally[v];w.rel[v]=clamp((w.rel[v]||0)-15,-100,100);wdLog('💔 The council ended the alliance with '+vname(v)+'.','bad');}],
  ['Renew it with gifts',{dove:3,trad:2},{ryo:-5000},function(){w.rel[v]=clamp((w.rel[v]||0)+20,-100,100);}],
  ['Leave it as it is',{trad:1}]]};});
cvWP('w_peace',function(w,v){var x=wdAtWar(v);return !!x&&curYear()>x.start&&x.fronts[v].s>=25&&x.fronts[v].s<=80;},function(w,v){var x=wdAtWar(v),s=x.fronts[v].s;return {t:vname(v)+' sues for peace',x:'An envoy from '+vname(v)+' asks for an end to the war. Our front stands at '+Math.round(s)+'/100.',o:[
  ['White peace',{dove:3,trad:1,hawk:-2},null,function(){wdPeace(x,v,'white');}],
  ['Demand reparations',{hawk:1,trad:1,clan:1,dove:-1},null,function(){if(R()<clamp((s-25)/60,0.15,0.9))wdPeace(x,v,'rep');else{w.rel[v]=clamp((w.rel[v]||0)-3,-100,100);wdLog('🏳️ '+vname(v)+' refused to pay. The war goes on.','bad');}}],
  ['Fight on',{hawk:3,dove:-3},null,function(){wdLog('⚔️ The council chose to fight on against '+vname(v)+'.','info');}]]};});
cvWP('w_help',function(w,v){return !!w.ally[v]&&(w.ai||[]).some(function(x){return x.a===v||x.b===v;});},function(w,v){var aw=w.ai.filter(function(x){return x.a===v||x.b===v;})[0],foe=aw.a===v?aw.b:aw.a;return {t:vname(v)+' asks for help',x:'Our ally '+vname(v)+' is at war with '+vname(foe)+' and asks us to join.',o:[
  ['Join the war',{hawk:2,trad:2,dove:-2},null,function(){w.ai=w.ai.filter(function(x){return x!==aw;});wdStartWar(foe,'ally');w.rel[v]=clamp((w.rel[v]||0)+15,-100,100);wdLog('🛡️ The council sent us to war beside '+vname(v)+' against '+vname(foe)+'.','info');}],
  ['Send supplies',{dove:2,trad:1},{ryo:-3000},function(){w.rel[v]=clamp((w.rel[v]||0)+6,-100,100);}],
  ['Stay out',{dove:2,hawk:-1,trad:-2},null,function(){w.rel[v]=clamp((w.rel[v]||0)-10,-100,100);}]]};});
window.CV={direct:function(fn){CV_BYPASS=1;try{fn();}finally{CV_BYPASS=0;}},WACT:CV_WACT,real:cvReal,ensure:cvEnsure,vote:cvVote,meeting:cvMeeting,petition:cvPetition,canPetition:cvCanPetition,role:cvMyRole,seat:cvSeat,add:cvAdd,pool:CV_POOL,FAC:CV_FAC,tally:cvTally,panel:cvPanel,year:cvYear};
