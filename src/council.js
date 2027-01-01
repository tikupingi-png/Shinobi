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
function cvMkMember(role,v,clan,usedIds){var sx=R()<0.5?'m':'f',cl=clan||pickA(kpList(S).concat(['clanless']))||'clanless';
  var f=role==='clan_head'?'clan':role==='elder'?pickA(['trad','trad','hawk','dove']):role==='kage'?(CV_KFAC[v]||'trad'):pickA(['hawk','dove','clan','trad']);
  if(role==='clan_head'&&R()<0.25)f=pickA(['trad','hawk','dove']);
  var ex=usedIds||[];
  if(role!=='kage'&&typeof pickCanon==='function'){
    var cc=null;
    if(role==='clan_head'&&cl&&cl!=='clanless'){
      cc=pickCanon({village:v,clan:cl,role:/head|leader|patriarch|matriarch/i,minAge:20,allowKage:false,excludeIds:ex})
        ||pickCanon({village:v,clan:cl,minAge:18,allowKage:false,excludeIds:ex})
        ||pickCanon({clan:cl,minAge:18,allowKage:false,excludeIds:ex});
    }else if(role==='elder'){
      cc=pickCanon({village:v,minAge:35,minTier:'A',allowKage:false,excludeIds:ex})
        ||pickCanon({village:v,minAge:30,allowKage:false,excludeIds:ex});
    }else if(role==='post'){
      cc=pickCanon({village:v,minAge:20,minTier:'A',allowKage:false,excludeIds:ex})
        ||pickCanon({village:v,minAge:18,minTier:'B',allowKage:false,excludeIds:ex});
    }else{
      cc=pickCanon({village:v,minAge:16,minTier:'B',allowKage:false,excludeIds:ex})
        ||pickCanon({village:v,minAge:14,allowKage:false,excludeIds:ex});
    }
    if(cc){
      if(Array.isArray(usedIds))usedIds.push(cc.id);
      return {n:cc.name,cid:cc.id,canon:1,role:role,w:CV_ROLE[role][1],f:f,op:clamp(40+ri(-10,15),0,100),cl:(cc.clan&&CLAN[cc.clan])?cc.clan:role==='clan_head'?cl:'clanless',y:curYear()};
    }
  }
  var nm=role==='kage'?((S.pol&&S.pol.kage)||((VILLAGES[v]||{}).kage||'Kage')):(nameFor(sx)+(cl&&cl!=='clanless'?' '+cname(cl):''));
  return {n:nm,role:role,w:CV_ROLE[role][1],f:f,op:clamp(40+ri(-10,15),0,100),cl:cl,y:curYear()};}
function cvEnsure(){if(!S||!S.village||S.village==='village_none')return null;var c=S.cv;
  if(!c||typeof c!=='object'||c.v!==S.village||!Array.isArray(c.m)){c=S.cv={v:S.village,m:[],fac:{hawk:50,dove:50,clan:50,trad:50},log:[],owe:null,peY:-1,act:{}};}
  if(!c.fac||typeof c.fac!=='object')c.fac={hawk:50,dove:50,clan:50,trad:50};Object.keys(CV_FAC).forEach(function(f){c.fac[f]=clamp(Math.round(cvNum(c.fac[f],50)),0,100);});
  if(!Array.isArray(c.log))c.log=[];if(!c.act||typeof c.act!=='object')c.act={};c.peY=cvNum(c.peY,-1);
  c.m.forEach(function(m){var k=m&&m.cid&&m.role!=='clan_head'&&CHAR[m.cid];if(k)m.cl=k.clan&&CLAN[k.clan]?k.clan:'clanless';}); // nobody we know sits there for a clan that isn't theirs
  c.m=c.m.filter(function(m){return m&&CV_ROLE[m.role]&&CV_FAC[m.f]&&!(m.cid&&window.VLEAD&&VLEAD.isDisplacedCanonKage(m.cid,S.village));});
  var _cvSeenCid={},_cvSeenNR={};
  c.m=c.m.filter(function(m){
    if(m.cid){if(_cvSeenCid[m.cid])return false;_cvSeenCid[m.cid]=1;}
    var _k=String(m.n||'').trim().toLowerCase()+'|'+String(m.role||'');
    if(_cvSeenNR[_k])return false;_cvSeenNR[_k]=1;return true;
  });
  if(!c.m.length){var cls=kpList(S).filter(function(id){return id!==S.clan||!p4has(S,'clan_head');}).slice(0,3),usedIds=[];
    ['elder','elder','post','post'].forEach(function(r){c.m.push(cvMkMember(r,S.village,null,usedIds));});
    cls.forEach(function(id){c.m.push(cvMkMember('clan_head',S.village,id,usedIds));});
    ['jonin','jonin','jonin','jonin','spjonin','spjonin'].forEach(function(r){c.m.push(cvMkMember(r,S.village,null,usedIds));});}
  var hasK=c.m.some(function(m){return m.role==='kage';});
  if(S.rank==='kage'&&hasK)c.m=c.m.filter(function(m){return m.role!=='kage';});
  if(S.rank!=='kage'&&!hasK)c.m.push(cvMkMember('kage',S.village));
  if(p4has(S,'clan_head'))c.m=c.m.filter(function(m){return !(m.role==='clan_head'&&m.cl===S.clan);});
  cvTr();return c;}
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
function cvFxText(fx){try{fx=fx||{};var r=fx.ryo;if(r&&S&&S.cv&&S.cv.tr){var f=Object.assign({},fx);f.ryo=0;var t=p4fxText(f),add='treasury '+(r>0?'+':'−')+fmt(Math.abs(r))+' ryō';return t?t.replace(/\)$/,', '+add+')'):' ('+add+')';}return p4fxText(fx);}catch(e){return '';}}
function cvHTML(V){var T=cvTally(V),h='<div class="cv-box"><div class="muted">'+esc(V.p.x)+'</div>';
  if(V.back!=null)h+='<div class="cv-you">You back: <b>'+esc(V.p.o[V.back][0])+'</b>'+(V.myW?' · your vote '+V.myW:'')+' · moves left '+(3-V.used.n)+'</div>';
  h+='<div class="cv-tally">'+V.p.o.map(function(o,j){var tot=T.t.reduce(function(a,b){return a+b;},0)||1;return '<div class="cv-row'+(j===V.back?' me':'')+'"><span>'+esc(o[0])+'</span><b>'+T.t[j]+'</b><i style="width:'+Math.round(T.t[j]/tot*100)+'%"></i></div>';}).join('')+'</div>';
  h+='<div class="cv-mem">'+V.m.map(function(m,i){var j=T.who[i];return '<div class="cv-m"><span>'+CV_FAC[m.f][0]+' '+esc(cvName(m))+' <small>'+esc(cvRoleName(m))+' · '+m.w+'</small></span><b class="'+(V.back==null?'':j===V.back?'cv-y':'cv-n')+'">'+esc(cvShort(V.p.o[j][0]))+'</b></div>';}).join('')+'</div></div>';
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
  if(S.rank==='kage'&&!V.p.noDecree)ch.push({text:'📜 Overrule the council by decree',fn:function(){cvResolve(V,true);}});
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
  if(o[2]){var fx=Object.assign({},o[2]),tr=typeof cvTr==='function'?cvTr():null;if(tr&&fx.ryo){tr.g+=fx.ryo;fx.ryo=0;}p4fx(fx);}
  if(o[3])try{if(typeof cvTS==='function')cvTS(o[3],null,[V]);else o[3](V);}catch(e){}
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
  var bt=all.filter(function(p){return p.id==='t_budget'||p.id==='t_tax';});if(bt.length&&R()<0.3){cvVote(cvReal(pickA(bt)),false);return;}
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
  var _cvst=document.createElement('style');_cvst.textContent='.cv-box{font-size:.9em}.cv-you{margin:6px 0}.cv-tally{margin:6px 0}.cv-row{position:relative;display:flex;justify-content:space-between;padding:4px 6px;border-radius:6px;overflow:hidden;margin:2px 0;background:rgba(127,127,127,.12)}.cv-row i{position:absolute;left:0;top:0;bottom:0;background:rgba(127,127,127,.25);z-index:0}.cv-row span,.cv-row b{position:relative;z-index:1}.cv-row.me i{background:rgba(80,160,90,.35)}.cv-mem{max-height:30vh;overflow-y:auto;margin-top:6px}.cv-m{display:flex;justify-content:space-between;gap:8px;padding:2px 0;border-bottom:1px solid rgba(127,127,127,.15)}.cv-m small{opacity:.7}.cv-y{color:#4a9d5b}.cv-n{color:#c0504d}.cv-fac{margin:6px 0}.cv-int{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 0;border-bottom:1px solid rgba(127,127,127,.15)}.cv-in{flex:1;min-width:0}.cv-in small{display:block}.cv-ic{display:flex;align-items:center;gap:6px;white-space:nowrap;flex:none}.cv-ic .chip{min-width:34px;min-height:34px;margin:0}.cv-dots{letter-spacing:1px}';if(document.head)document.head.appendChild(_cvst);}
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
/* ---------- Part 3 (v0.5.20): village treasury, budget and taxes (C4, C5) ----------
   - The village has its own treasury (S.cv.tr). Income each year: the daimyō's grant (bigger for big, rich lands; the Land of Fire
     is the most fertile, so Konoha gets the most) and clan taxes. Spending: four budget lines (Academy, Hospital, ANBU, Defence,
     level 0-3, 3,000 ryō a level a year) and 4,000 ryō a year for each open war front.
   - Council decisions that cost or bring ryō now use the treasury, not your wallet. As Kage, the world map (envoys, pacts,
     peace terms, reparations, lost fronts) also uses the treasury.
   - Budget effects: Academy → more Genin each year; Hospital → your health each year and cheaper hospital visits; ANBU → more ANBU;
     Defence → your war fronts hold better. Tax: low/normal/high moves income and how the clans feel.
   - An empty treasury means debt: budgets are cut and village standing drops. */
/* v0.5.26 (Tiku): the budget became 8 village interests the Kage funds (level 0-5, 2,000 ryō a level a year).
   Neglect (level 0) brings trouble; every village has a power level; the daimyō's grant follows wins, losses and missions;
   the Kage can secretly embezzle (exposure risk grows with the amount, a well-funded ANBU finds it faster). */
var CV_BUD={
 military:['⚔️','Military','more Chūnin and Jōnin each year, higher village power'],
 academy:['🏫','Academy','more Genin each year'],
 hospital:['🏥','Hospital','your health each year, cheaper hospital, fewer war deaths'],
 anbu:['🎭','ANBU & intel','calms enemy war plans, more ANBU'],
 economy:['📦','Economy & trade','more mission clients: more income next year'],
 defence:['🛡️','Defence','walls and barriers: your fronts hold better'],
 research:['📚','Research','new jutsu scrolls, sometimes forbidden ones'],
 clans:['🏮','Clans','the clans stay happy (lower coup risk)']};
var CV_NEG={military:'Unpaid soldiers desert: the village loses shinobi.',academy:'Empty classrooms: fewer Genin, angry parents.',hospital:'Without healers a sickness spreads.',
 anbu:'Enemy spies move freely in the village.',economy:'Clients go elsewhere: the daimyō sends less.',defence:'Raiders cross the open border.',research:'The village falls behind in jutsu.',clans:'The clans riot in the streets.'};
var CV_TAX={low:['Low',3000],normal:['Normal',6000],high:['High',11000]};
var CV_BMAX=5,CV_LVC=2000;
function cvTr(){var c=S&&S.cv;if(!c)return null;var t=c.tr;if(!t||typeof t!=='object'){var vs=(typeof VSTR!=='undefined'&&VSTR[S.village])||40;t=c.tr={g:15000+vs*250,tax:'normal',bud:{},last:null};}
  t.g=Math.round(cvNum(t.g,0));if(!CV_TAX[t.tax])t.tax='normal';if(!t.bud||typeof t.bud!=='object')t.bud={};
  Object.keys(CV_BUD).forEach(function(k){t.bud[k]=clamp(Math.round(cvNum(t.bud[k],t.g0?1:2)),0,CV_BMAX);});t.g0=1;
  t.dm=clamp(cvNum(t.dm,1),0.5,1.8);t.emb=Math.max(0,cvNum(t.emb,0));if(!t.neg||typeof t.neg!=='object')t.neg={};if(!t.vp||typeof t.vp!=='object')t.vp={};return t;}
function cvFronts(){var w=cvW();if(!w)return 0;var n=0;w.wars.forEach(function(x){Object.keys(x.fronts).forEach(function(v){if(!x.fronts[v].done)n++;});});return n;}
function cvIncome(){var t=cvTr(),vs=(typeof VSTR!=='undefined'&&VSTR[S.village])||40,reg=4;try{reg=wdRegionsOf(S.village).length;}catch(e){}
  var dai=Math.round(vs*200*clamp(reg/4,0.5,2)*(S.village==='village_konoha'?1.25:1)*t.dm*(1+0.06*t.bud.economy-(t.bud.economy===0?0.1:0))*(t.g>150000?0.5:1)/100)*100,
      nc=Math.max(1,kpList(S).length),tax=Math.round(CV_TAX[t.tax][1]*clamp(nc/4,0.5,1.5)/100)*100;return {dai:dai,tax:tax,all:dai+tax};}
function cvSpend(){var t=cvTr(),b=0;Object.keys(CV_BUD).forEach(function(k){b+=t.bud[k]*CV_LVC;});var f=cvFronts()*4000;return {bud:b,war:f,all:b+f};}
/* village power: your village from its funding and forces, others from strength, land and their own (hidden) funding */
function cvPower(v){var t=cvTr(),vs=(typeof VSTR!=='undefined'&&VSTR[v])||30,reg=4;try{reg=wdRegionsOf(v).length;}catch(e){}
  if(v===S.village){var w=cvW(),f=w&&w.forces?w.forces:{genin:0,chunin:0,jonin:0,anbu:0},b=t.bud;
    return Math.round(vs*clamp(reg/4,0.6,1.8)*(0.7+0.06*b.military+0.03*b.defence+0.02*b.academy+0.02*b.anbu+0.01*b.research)+(f.genin+f.chunin*2.5+f.jonin*6+f.anbu*8)/20);}
  var fu=t.vp[v];if(fu==null)fu=t.vp[v]=ri(-10,10);return Math.max(5,Math.round(vs*clamp(reg/4,0.6,1.8)*(1+fu/100)));}
/* run fn with the treasury standing in for S.ryo (Kage world-map moves, council decisions) */
var CV_SW=0;function cvTS(fn,self,args){var t=S&&S.alive&&cvEnsure()&&cvTr();if(CV_SW||!t)return fn.apply(self,args||[]);var mine=S.ryo;S.ryo=t.g;CV_SW=1;
  try{return fn.apply(self,args||[]);}finally{t.g=S.ryo;S.ryo=mine;CV_SW=0;}}
if(typeof wdAct==='function'){var _cvTA=wdAct;wdAct=function(){var a=arguments,me=this;return wdIsKage()?cvTS(_cvTA,me,a):_cvTA.apply(me,a);};}
if(typeof wdPeace==='function'){var _cvTP=wdPeace;wdPeace=function(){var a=arguments,me=this;return wdIsKage()?cvTS(_cvTP,me,a):_cvTP.apply(me,a);};}
if(typeof wdDraw==='function'){var _cvTD=wdDraw;wdDraw=function(){var a=arguments,me=this;return wdIsKage()?cvTS(_cvTD,me,a):_cvTD.apply(me,a);};}
if(typeof wdPeaceModal==='function'){var _cvTM=wdPeaceModal;wdPeaceModal=function(){var a=arguments,me=this;return wdIsKage()?cvTS(_cvTM,me,a):_cvTM.apply(me,a);};}
if(typeof wdYear==='function'){var _cvTY=wdYear;wdYear=function(){var a=arguments,me=this;return wdIsKage()?cvTS(_cvTY,me,a):_cvTY.apply(me,a);};}
/* daimyō trust: wins and missions raise the grant, losses cut it */
function cvDm(d,why){var t=S&&S.cv&&cvTr();if(!t)return;t.dm=clamp(t.dm+d,0.5,1.8);if(why&&Math.abs(d)>=0.05)log('🏯 '+why+' The daimyō '+(d>0?'raises':'cuts')+' the village grant.',d>0?'good':'bad');}
if(typeof wdPeace==='function'){var _cvDP=wdPeace;wdPeace=function(x,v,k){var r=_cvDP.apply(this,arguments);try{if(k==='rep'||k==='land')cvDm(0.08,'A war front was won.');else if(k==='pay')cvDm(-0.05,'We paid to end a war.');}catch(e){}return r;};}
if(typeof wdYear==='function'){var _cvDY=wdYear;wdYear=function(){var w=cvW(),pre={};try{w.wars.forEach(function(x){Object.keys(x.fronts).forEach(function(v){pre[x.id+v]=x.fronts[v].done;});});}catch(e){}
  var r=_cvDY.apply(this,arguments);try{w=cvW();w.wars.forEach(function(x){Object.keys(x.fronts).forEach(function(v){if(x.fronts[v].done==='lost'&&pre[x.id+v]!=='lost')cvDm(-0.1,'A war front collapsed.');});});}catch(e){}return r;};}
if(typeof missionSuccess==='function'){var _cvMS=missionSuccess;missionSuccess=function(){var r=_cvMS.apply(this,arguments);try{if(S&&S.cv&&S.cv.tr)cvDm(0.004);}catch(e){}return r;};}
/* yearly books */
function cvTrYear(){var t=cvTr();if(!t)return;var inc=cvIncome(),sp=cvSpend(),w=cvW(),b=t.bud,y=curYear();t.g+=inc.all-sp.all;t.last={y:y,inc:inc.all,sp:sp.all};
  t.dm=clamp(t.dm+(t.dm<1?0.02:t.dm>1?-0.02:0),0.5,1.8);
  var f=w&&w.forces;
  if(f){f.chunin+=b.military*2;f.jonin+=Math.floor(b.military/2)+(b.military%2&&R()<0.5?1:0);f.genin+=b.academy*3;f.anbu+=Math.floor(b.anbu/2);
    w.wars.forEach(function(x){Object.keys(x.fronts).forEach(function(v){var fr=x.fronts[v];if(!fr.done)fr.s=clamp(fr.s+b.defence*1.5,0,99);});});
    if(b.anbu>=2)Object.keys(w.warn||{}).forEach(function(v){if(R()<b.anbu*0.08){w.rel[v]=clamp((w.rel[v]||0)+10,-100,100);if(w.rel[v]>-40){delete w.warn[v];log('🎭 Our agents in '+vname(v)+' sabotage their war plans.','good');}}});}
  if(b.hospital&&S.health<100)S.health=clamp(S.health+b.hospital,0,100);
  if(b.research&&R()<b.research*0.08){try{var sc=rwPickScroll(b.research>=4&&R()<0.3?'S':b.research>=2?'A':'B');if(sc){if(b.research>=4&&cvLaw('forbidden')&&R()<0.3){log('📚 Village research finds a forbidden technique; it is sealed in the vault.','info');}else{inv().scrolls.push(sc);log('📚 Village researchers hand you a new scroll: '+scrollName(sc)+'.','good');}}}catch(e){}}
  if(b.clans)kpList(S).forEach(function(id){if(typeof kpAdd==='function'&&R()<0.5)kpAdd(id,Math.ceil(b.clans/2),'Funded by the village');});
  if(t.tax==='high'){kpList(S).forEach(function(id){if(typeof kpAdd==='function')kpAdd(id,-2,'High village taxes');});cvFac('clan',-2);}
  else if(t.tax==='low'){kpList(S).forEach(function(id){if(typeof kpAdd==='function')kpAdd(id,1,'Low village taxes');});cvFac('clan',1);}
  /* an NPC Kage keeps the books roughly balanced */
  if(S.rank!=='kage'){var nt=cvIncome().all-cvSpend().all;if(nt<0&&t.g<nt*-3)cvBudDown(cvTop());else if(t.g>40000||nt>=CV_LVC*2){var lo=Object.keys(CV_BUD).sort(function(a,c){return b[a]-b[c];})[0];cvBudUp(lo);}}
  /* neglect */
  var ng=[];Object.keys(CV_BUD).forEach(function(k){t.neg[k]=b[k]===0?(t.neg[k]||0)+1:0;if(t.neg[k]&&R()<Math.min(0.6,0.15+0.1*t.neg[k]))ng.push(k);});if(ng.length)cvNeglect(pickA(ng),w);
  /* other villages' funding drifts; weak villages tempt the strong */
  cvVs().forEach(function(v){t.vp[v]=clamp(cvNum(t.vp[v],0)+ri(-4,4),-25,25);});
  if(w){var me=cvPower(S.village);cvVs().forEach(function(v){if(wdAtWar(v)||w.ally[v]||w.warn[v])return;var pv=cvPower(v),r=w.rel[v]||0;
    if(pv>me*1.25&&r<=-30&&R()<0.25){w.warn[v]=y;wdLog('⚠️ '+vname(v)+' sees that '+vname(S.village)+' is weak (power '+me+' vs '+pv+') and prepares for war.','bad');}});}
  /* embezzling can come out */
  if(t.emb>0){var ch=clamp(t.emb/150000+b.anbu*0.02+(p4has(S,'intel_head')?0:0.03),0.03,0.6);if(S.rank==='kage'&&R()<ch)cvExposed();else t.emb=Math.round(t.emb*0.8);}
  if(t.g<0){Object.keys(b).forEach(function(k){if(b[k]>0)b[k]--;});S.villageStanding=clamp(S.villageStanding-3,0,100);
    log('💸 The village treasury is in debt ('+fmt(t.g)+' ryō). Every interest is cut by one level.','bad');}}
function cvNeglect(k,w){var f=w&&w.forces,t=cvTr(),line=CV_NEG[k];
  if(k==='military'&&f){var n=Math.round(f.chunin*0.06)+Math.round(f.jonin*0.05);f.chunin=Math.max(0,f.chunin-Math.round(f.chunin*0.06));f.jonin=Math.max(0,f.jonin-Math.round(f.jonin*0.05));line+=' ('+n+' deserters)';}
  if(k==='academy'){if(f)f.genin=Math.max(0,f.genin-5);S.villageStanding=clamp(S.villageStanding-1,0,100);}
  if(k==='hospital'){S.health=clamp(S.health-ri(8,15),0,100);S.villageStanding=clamp(S.villageStanding-2,0,100);}
  if(k==='anbu'){var loss=Math.min(Math.max(0,t.g),ri(3000,8000));t.g-=loss;line+=' They steal '+fmt(loss)+' ryō of secrets and supplies.';if(w)w.wars.forEach(function(x){Object.keys(x.fronts).forEach(function(v){if(!x.fronts[v].done)x.fronts[v].s=clamp(x.fronts[v].s-5,0,100);});});}
  if(k==='economy')cvDm(-0.05);
  if(k==='defence'){S.villageStanding=clamp(S.villageStanding-2,0,100);if(f)f.genin=Math.max(0,f.genin-3);}
  if(k==='research')cvFac('trad',-1);
  if(k==='clans'){kpList(S).forEach(function(id){if(typeof kpAdd==='function')kpAdd(id,-4,'The village neglects the clans');});cvFac('clan',-4);}
  if(S.rank==='kage'||(typeof cvSeat==='function'&&cvSeat(S)))log('⚠️ Neglected '+CV_BUD[k][1]+': '+line,'bad');
  else if(S.age>=16&&R()<0.35)log('📰 Village news: the '+CV_BUD[k][1]+' is underfunded. '+line,'info');}
/* the Kage's hand in the treasury */
function cvEmbezzle(n){var t=cvTr();if(!t||S.rank!=='kage')return false;n=Math.min(n,Math.max(0,t.g));if(n<=0)return false;t.g-=n;S.ryo+=n;t.emb+=n;log('🤫 You quietly move '+fmt(n)+' ryō from the village treasury into your own pocket.','info');return true;}
function cvExposed(){var t=cvTr(),n=t.emb;t.emb=0;S.villageStanding=clamp(S.villageStanding-15,0,100);S.rep=Math.max(0,S.rep-10);Object.keys(CV_FAC).forEach(function(f){cvFac(f,-10);});
  var back=Math.min(S.ryo,Math.round(n/2));S.ryo-=back;t.g+=back;
  log('💥 Your theft from the treasury is exposed (about '+fmt(n)+' ryō). You are forced to pay back '+fmt(back)+'. The council is furious.','bad');
  queueModal({title:'💥 Caught with your hand in the treasury',tag:'Scandal',text:'Clerks traced about '+fmt(n)+' ryō from the village treasury to you. You are forced to pay back '+fmt(back)+' ryō. Village standing −15, and every council faction turns colder. They will call a vote of no confidence.',choices:[{text:'Face them'}]});
  try{S.cv.ncY=-99;cvNCYear(true);}catch(e){}}
if(typeof hospital==='function'){var _cvHo=hospital;hospital=function(){var b=S&&S.cv&&S.cv.tr?S.cv.tr.bud.hospital:0,r0=S?S.ryo:0;var r=_cvHo.apply(this,arguments);
  try{var spent=r0-S.ryo;if(spent>0&&b>0){var back=Math.round(spent*0.1*b);S.ryo+=back;log('🏥 The village hospital is well funded: '+fmt(back)+' ryō back.','good');}}catch(e){}return r;};}
var _cvYr2=cvYear;cvYear=function(){_cvYr2.apply(this,arguments);try{cvTrYear();}catch(e){}};
function cvBudUp(k){var t=cvTr();t.bud[k]=Math.min(CV_BMAX,t.bud[k]+1);}
function cvBudDown(k){var t=cvTr();t.bud[k]=Math.max(0,t.bud[k]-1);}
function cvTop(){var t=cvTr();return Object.keys(CV_BUD).sort(function(a,b){return t.bud[b]-t.bud[a];})[0];}
var CV_BLEAN={military:{hawk:3,clan:1,dove:-2},academy:{dove:2,trad:2,hawk:1},hospital:{dove:3,clan:1},anbu:{hawk:3,trad:1,dove:-1},economy:{dove:2,trad:1,clan:1},defence:{hawk:2,clan:1,trad:1},research:{trad:1,hawk:2,dove:-1},clans:{clan:3,trad:-1}};
cvAdd({id:'t_budget',ok:function(){return !!cvW()&&!!cvTr();},build:function(){var t=cvTr(),inc=cvIncome(),sp=cvSpend();
  var L=Object.keys(CV_BUD).filter(function(k){return t.bud[k]<CV_BMAX;}).sort(function(){return R()-0.5;}).slice(0,3);
  var o=L.map(function(k){return ['Fund '+CV_BUD[k][1]+' (level '+(t.bud[k]+1)+')',CV_BLEAN[k],null,function(){cvBudUp(k);}];});
  o.push(['Cut spending',{trad:2,clan:1,dove:-1},null,function(){cvBudDown(cvTop());}]);
  return {t:'The yearly budget',x:'Treasury '+fmt(t.g)+' ryō. Income about '+fmt(inc.all)+' a year (daimyō '+fmt(inc.dai)+', taxes '+fmt(inc.tax)+'), spending '+fmt(sp.all)+' ('+cvFronts()+' war fronts). Which village interest gets more money?',o:o};}});
cvAdd({id:'t_tax',ok:function(){return !!cvTr();},build:function(){var t=cvTr(),low=t.g<10000;
  return {t:'Village taxes',x:'Taxes on the clans are '+CV_TAX[t.tax][0].toLowerCase()+'. The treasury holds '+fmt(t.g)+' ryō.'+(low?' Money is running short.':''),o:[
   ['Raise taxes',{hawk:1,trad:low?2:0,clan:-3,dove:-1},null,function(){t.tax=t.tax==='low'?'normal':'high';}],
   ['Keep them as they are',{trad:2}],
   ['Lower taxes',{clan:3,dove:1,trad:low?-2:0,hawk:-1},null,function(){t.tax=t.tax==='high'?'normal':'low';}]]};}});
/* the old daimyō budget-cut topic now really cuts a budget line or raises taxes */
CV_POOL.forEach(function(p){if(p.id!=='budget')return;p.o[0][3]=function(){if(cvTr())cvBudDown('anbu');};p.o[1][3]=function(){if(cvTr())cvBudDown('hospital');};p.o[2][3]=function(){var t=cvTr();if(t)t.tax=t.tax==='low'?'normal':'high';};
  p.o.forEach(function(o){if(o[2])o[2].ryo=0;});p.ok=function(){var t=cvTr();return !t||t.g<20000;};});
function cvTrHTML(){var t=cvTr();if(!t)return '';var inc=cvIncome(),sp=cvSpend(),K=S.rank==='kage',net=inc.all-sp.all;
  var h='<div class="card"><b>💰 Village treasury: '+fmt(t.g)+' ryō</b><div class="muted">Income about '+fmt(inc.all)+'/year (daimyō '+fmt(inc.dai)+(t.g>150000?', halved: the daimyō sees a full treasury':'')+', taxes '+fmt(inc.tax)+', '+CV_TAX[t.tax][0].toLowerCase()+' tax) · spending '+fmt(sp.all)+'/year'+(sp.war?' ('+fmt(sp.war)+' on war fronts)':'')+' · <b>'+(net>=0?'+':'')+fmt(net)+'/year</b></div>'+
    '<div class="muted">Daimyō trust '+Math.round(t.dm*100)+'% (wins and missions raise it, lost fronts cut it)</div><div class="sh-sub" style="margin-top:6px">Village interests · '+fmt(CV_LVC)+' ryō a level a year</div>';
  h+=Object.keys(CV_BUD).map(function(k){var L=t.bud[k];return '<div class="cv-int"><div class="cv-in"><b>'+CV_BUD[k][0]+' '+CV_BUD[k][1]+'</b>'+(L===0?' <small class="cv-n">neglected</small>':'')+'<small class="muted">'+CV_BUD[k][2]+'</small></div><div class="cv-ic">'+
    (K?'<button class="chip actchip" data-cv="bud|'+k+'|-1"'+(L>0?'':' disabled')+'>−</button>':'')+'<span class="cv-dots">'+'●'.repeat(L)+'○'.repeat(CV_BMAX-L)+'</span>'+(K?'<button class="chip actchip" data-cv="bud|'+k+'|1"'+(L<CV_BMAX?'':' disabled')+'>+</button>':'')+'</div></div>';}).join('');
  var vs=[S.village].concat(cvVs()).map(function(v){return [v,cvPower(v)];}).sort(function(a,b){return b[1]-a[1];});
  h+='<details><summary>Village power</summary>'+vs.map(function(x){return '<div class="stat"><span>'+esc(((VILLAGES[x[0]]||{}).e||'')+' '+vname(x[0]))+(x[0]===S.village?' (you)':'')+'</span><b>'+x[1]+'</b></div>';}).join('')+'<div class="muted">Strong villages are tempted to attack weaker ones.</div></details>';
  h+='<div class="muted">'+(K?'As Kage you decide how much each interest gets. The council can also vote on the budget and taxes.':'The Kage funds the interests; the council votes on the budget and taxes.')+' Council decisions'+(K?' and your world-map moves':'')+' are paid from the treasury.</div>';
  if(K)h+='<button class="btn" data-cv="emb"'+(t.g>0?'':' disabled')+'><span>🤫 Secretly take from the treasury<small>The more you take, the likelier you are caught</small></span></button>';
  return h+'</div>';}
function cvEmbModal(){var t=cvTr();if(!t||S.rank!=='kage')return;queueModal({title:'🤫 The treasury',tag:'Kage',text:'Nobody checks the books but your own clerks. How much do you take? (Already taken and not yet forgotten: '+fmt(t.emb)+' ryō.)',
  choices:[5000,20000,50000].filter(function(n){return t.g>=n;}).map(function(n){return {text:'Take '+fmt(n)+' ryō',fn:function(){cvEmbezzle(n);try{p4refresh();}catch(e){}}};}).concat([{text:'Leave it'}])});}
if(!HEADLESS&&typeof document!=='undefined'&&document.addEventListener){document.addEventListener('click',function(e){var el=e.target&&e.target.closest?e.target.closest('[data-cv]'):null;if(!el||!S)return;var a=(el.getAttribute('data-cv')||'').split('|');
  if(a[0]==='bud'&&S.rank==='kage'){if(+a[2]>0)cvBudUp(a[1]);else cvBudDown(a[1]);save();try{p4refresh();}catch(x){}}
  else if(a[0]==='emb'){cvEmbModal();}});}
var _cvPanel1=cvPanel;cvPanel=function(){var h=_cvPanel1.apply(this,arguments);if(!h)return h;try{if(S&&S.cv)h=h.replace('<h3>Council</h3>','<h3>Council</h3>'+cvTrHTML());}catch(e){}return h;};
/* ---------- Part 4 (v0.5.22): laws and clan policy (C6, C7) ----------
   Laws (S.cv.law): forbidden jutsu ban (war-spoil forbidden scrolls go to the village vault), eye transplants (banned: taking
   eyes is a crime), wartime early graduation (Academy students 6+ graduate during a war, more Genin), conscription (bigger
   forces at war, clans grumble). Clan policy (S.cv.cp): the Uchiha (Konoha, before the massacre: watch / move to the edge /
   give them a real voice, which can stop the massacre), the Hyūga caged-bird seal, the Bloody Mist purge (Kiri), clan autonomy. */
var CV_LAW={forbidden:['📕','Forbidden jutsu banned','forbidden scrolls taken in war go to the village vault'],eyes:['👁️','Eye transplants banned','taking eyes is a crime'],early:['🎓','Wartime early graduation','in war, Academy students graduate from age 6'],conscript:['📯','Wartime conscription','bigger forces at war, the clans grumble']};
function cvLaws(){var c=S&&S.cv;if(!c)return {};if(!c.law||typeof c.law!=='object')c.law={forbidden:0,eyes:0,early:0,conscript:0};return c.law;}
function cvCP(){var c=S&&S.cv;if(!c)return {};if(!c.cp||typeof c.cp!=='object')c.cp={};return c.cp;}
function cvLaw(k){return !!(S&&S.cv&&cvLaws()[k]);}
function cvAtWar(){return cvFronts()>0;}
function cvSetLaw(k,on){var L=cvLaws();L[k]=on?1:0;}
function cvLawP(id,k,t,x,on,off,leanOn,leanOff,ok){cvAdd({id:id,ok:function(){return !!cvW()&&(!ok||ok());},build:function(){var L=cvLaws(),cur=!!L[k];
  return {t:t,x:x+' Right now: '+(cur?'in force':'not in force')+'.',o:[[on,leanOn,null,function(){cvSetLaw(k,1);}],[off,leanOff,null,function(){cvSetLaw(k,0);}]]};}});}
cvLawP('l_forbidden','forbidden','The forbidden jutsu law','Some want every forbidden technique sealed in the village vault, even scrolls taken from enemies in war.','Ban forbidden jutsu','Let strong shinobi keep them',{trad:3,dove:2,hawk:-2},{hawk:3,trad:-2});
cvLawP('l_eyes','eyes','Eye transplants','Eyes taken from the dead are being traded and transplanted. Should the village forbid it?','Ban eye transplants','Allow them',{trad:2,dove:2,clan:2,hawk:-2},{hawk:3,clan:-2,trad:-1});
cvLawP('l_early','early','Wartime graduation','The front needs bodies. The Hawks want the Academy to graduate children early while the war lasts.','Graduate them early','Let children be children',{hawk:3,dove:-3,trad:-1},{dove:3,trad:1,hawk:-2},cvAtWar);
cvLawP('l_conscript','conscript','Conscription','Should every able shinobi be ordered to the front while the war lasts?','Order conscription','Keep service voluntary',{hawk:3,trad:1,clan:-2,dove:-1},{dove:2,clan:2,hawk:-2},cvAtWar);
/* the old forbidden-scroll topic sets the law now */
CV_POOL.forEach(function(p){if(p.id==='forbidden')p.ok=function(){return !cvW();};});
/* clan policy */
function cvHasClan(id){return kpList(S).indexOf(id)>=0;}
function cvClanSup(id,d,why){if(typeof kpAdd==='function')kpAdd(id,d,why,1);if(S.clan===id)S.clanStanding=clamp(S.clanStanding+Math.round(d/2),0,100);}
cvAdd({id:'cp_uchiha',urgent:1,ok:function(){var y=curYear(),cp=cvCP();return S.village==='village_konoha'&&cvHasClan('clan_uchiha')&&y>=48&&y<68&&!(S.arc&&S.arc.prev&&S.arc.prev[70])&&(cp.uY||-99)<y-4;},
 build:function(){var cp=cvCP();return {t:'The Uchiha question',x:(curYear()>62?'Since the Nine-Tails attack, many blame the Uchiha.':'The Uchiha police are powerful, proud and not much loved.')+' The council must decide how the village treats them.'+(cp.uchiha?' Current policy: '+({watch:'watched closely',move:'moved to the edge of the village',voice:'a real voice in the council'})[cp.uchiha]+'.':''),o:[
  ['Watch them closely',{hawk:3,trad:1,clan:-1,dove:-1},null,function(){cp.uchiha='watch';cp.uY=curYear();cvClanSup('clan_uchiha',-8,'Watched by the village');}],
  ['Move them to the edge of the village',{trad:2,hawk:1,clan:-2},null,function(){cp.uchiha='move';cp.uY=curYear();cvClanSup('clan_uchiha',-12,'Moved to the edge of the village');}],
  ['Give them a real voice in the council',{dove:3,clan:2,hawk:-3},null,function(){cp.uchiha='voice';cp.uY=curYear();cp.uSince=cp.uSince||curYear();cvClanSup('clan_uchiha',12,'Given a voice in the council');}]]};}});
cvAdd({id:'cp_hyuga',ok:function(){return S.village==='village_konoha'&&cvHasClan('clan_hyuga');},build:function(){var cp=cvCP();return {t:'The caged bird seal',x:'The Hyūga main family brands the branch family with a seal that can kill them. '+(cp.hyuga==='ban'?'The council banned the seal before. The Hyūga elders want the ban lifted.':cp.hyuga==='keep'?'The council left it to the clan before. Some want a ban now.':'Some say a village law should forbid it.'),o:[
  ['Ban the seal',{dove:3,trad:-1,clan:-2},null,function(){cp.hyuga='ban';if(S.clan==='clan_hyuga'){if(S.pol&&S.pol.mf)S.clanStanding=clamp(S.clanStanding-5,0,100);else S.happiness=clamp(S.happiness+10,0,100);}cvClanSup('clan_hyuga',-6,'The village banned the caged bird seal');}],
  ['It is a clan matter',{clan:3,trad:2,dove:-2},null,function(){cp.hyuga='keep';cvClanSup('clan_hyuga',5,'The village respects Hyūga law');}]]};}});
cvAdd({id:'cp_mist',urgent:1,ok:function(){var y=curYear(),cp=cvCP();return S.village==='village_kiri'&&y>=55&&y<70&&!cp.mist;},build:function(){var cp=cvCP();return {t:'The Bloody Mist',x:'The Mizukage’s men hunt bloodline users. Families with kekkei genkai are dying or fleeing. The council can end the purge, or bless it.',o:[
  ['End the purge',{dove:3,clan:3,hawk:-2},null,function(){cp.mist='end';S.villageStanding=clamp(S.villageStanding+3,0,100);log('🌫️ The council ends the bloodline purge. Families come out of hiding.','good');}],
  ['Let it continue',{hawk:3,trad:1,clan:-3},null,function(){cp.mist='go';}]]};}});
cvAdd({id:'cp_auto',ok:function(){return kpList(S).length>=2;},build:function(){var cp=cvCP();return {t:'Clan law or village law?',x:'The clans want to judge their own members by clan law. The Old guard says village law must stand above every clan.'+(cp.auto?' Right now: '+(cp.auto==='clan'?'clan law':'village law')+'.':''),o:[
  ['Clans judge their own',{clan:3,trad:-2},null,function(){cp.auto='clan';kpList(S).forEach(function(id){cvClanSup(id,6,'The council let the clans judge their own');});cvTr().tax=cvTr().tax==='high'?'normal':cvTr().tax;}],
  ['Village law above all',{trad:3,hawk:1,clan:-3},null,function(){cp.auto='village';kpList(S).forEach(function(id){cvClanSup(id,-4,'Village law over clan law');});S.villageStanding=clamp(S.villageStanding+2,0,100);}]]};}});
/* law effects */
function cvLawYear(){if(!S||!S.cv)return;var L=cvLaws(),cp=cvCP(),w=cvW(),war=cvAtWar(),y=curYear();
  if(war&&L.early&&w&&w.forces)w.forces.genin+=10;
  if(war&&L.early&&S.rank==='student'&&!(typeof isGraduated==='function'&&isGraduated(S))&&S.age>=6){if(typeof graduatePlayer==='function')graduatePlayer({reason:'law',warEarly:true,why:'Wartime law: the Academy graduates you early and sends you to the war.'});else if(typeof promote==='function')promote('genin','Wartime law: the Academy graduates you early and sends you to the war.');}
  if(war&&L.conscript&&w&&w.forces){w.forces.chunin+=Math.round(w.forces.chunin*0.05);w.forces.jonin+=Math.round(w.forces.jonin*0.05);kpList(S).forEach(function(id){if(typeof kpAdd==='function')kpAdd(id,-1,'Conscription');});}
  // the Uchiha get a real voice for 3+ years before the coup: the coup never takes shape
  if(cp.uchiha==='voice'&&y<68&&y>=(cp.uSince||y)+3&&S.arc&&S.arc.prev&&!S.arc.prev[70]&&S.village==='village_konoha'){var k=S.kp&&S.kp.clans&&S.kp.clans.clan_uchiha;
    if(!k||k.sup>=45){S.arc.prev[70]=1;S.arc.f=S.arc.f||{};S.arc.f.uchihaSafe=1;try{['char_fugaku_uchiha','char_shisui_uchiha'].forEach(stSave);}catch(e){}log('🏮 With a real voice in the council, the Uchiha stop talking of a coup. The night of the Uchiha will never come.','good');}}
  if(cp.uchiha&&cp.uchiha!=='voice')cp.uSince=0;}
var _cvYr3=cvYear;cvYear=function(){_cvYr3.apply(this,arguments);try{cvLawYear();}catch(e){}};
/* eye transplants banned: taking eyes is a crime */
if(typeof takeEyes==='function'){var _cvTE=takeEyes;takeEyes=function(kg,from){var r=_cvTE.apply(this,arguments);try{if(r&&cvLaw('eyes')&&S&&S.alive){S.villageStanding=clamp(S.villageStanding-6,0,100);S.rep=Math.max(0,S.rep-4);cvFac('trad',-4);log('⚖️ Eye transplants are banned in '+vname(S.village)+'. Word of what you did spreads (village standing −6).','bad');}}catch(e){}return r;};}
/* Bloody Mist ended by the council: the purge event no longer happens */
try{ST_EV.forEach(function(e){if(e.id!=='kiri_purge')return;var p0=e.pre;e.pre=function(){if(S&&S.cv&&S.cv.cp&&S.cv.cp.mist==='end')return false;return p0.apply(this,arguments);};});}catch(e){}
/* Hyūga clan head cannot brand the branch while the village bans it */
if(typeof khOk==='function'){var _cvKO=khOk;khOk=function(a){if(a==='sealbranch'&&S&&S.cv&&S.cv.cp&&S.cv.cp.hyuga==='ban')return false;return _cvKO.apply(this,arguments);};}
function cvLawHTML(){if(!S||!S.cv)return '';var L=cvLaws(),cp=cvCP(),on=Object.keys(CV_LAW).filter(function(k){return L[k];}),pol=[];
  if(cp.uchiha)pol.push('Uchiha: '+({watch:'watched closely',move:'moved to the edge',voice:'a voice in the council'})[cp.uchiha]);if(cp.hyuga)pol.push('Caged bird seal: '+(cp.hyuga==='ban'?'banned':'clan matter'));
  if(cp.mist)pol.push('Bloodline purge: '+(cp.mist==='end'?'ended':'goes on'));if(cp.auto)pol.push(cp.auto==='clan'?'Clans judge their own':'Village law above clan law');
  return '<div class="card"><b>⚖️ Laws</b>'+(on.length?on.map(function(k){return '<div class="stat"><span>'+CV_LAW[k][0]+' '+CV_LAW[k][1]+'</span><small class="muted">'+CV_LAW[k][2]+'</small></div>';}).join(''):'<div class="muted">No special laws.</div>')+
    (pol.length?'<div class="sh-sub" style="margin-top:6px">Clan policy</div>'+pol.map(function(t){return '<div class="muted">'+esc(t)+'</div>';}).join(''):'')+'</div>';}
var _cvPanel2=cvPanel;cvPanel=function(){var h=_cvPanel2.apply(this,arguments);if(!h)return h;try{var i=h.indexOf('<div class="card">',h.indexOf('Village treasury'));if(i>0){var j=h.indexOf('<div class="card">',i+5);if(j>0)h=h.slice(0,j)+cvLawHTML()+h.slice(j);}}catch(e){}return h;};
/* ---------- Part 5 (v0.5.24): appointments, no-confidence, trials, crises (C9, C10, C11) ----------
   - Appointments: the council votes on who fills a leadership post (a Hawk, a Dove, or you if you qualify). The winner's faction
     takes the post seat, so the council's make-up changes.
   - No confidence: a council member can move to remove the NPC Kage (once every 5 years); a removed Kage opens a succession vote.
     If two or more factions are cold or hostile to you as Kage, the council moves against you (no decree on your own removal).
   - Trials: prisoners (execute, imprison, trade back for ryō) and traitors (execute, imprison, pardon, turn into a double agent).
   - Crises: Konoha can send help to Uzushio before its fall; famine (the Land of Fire is the most fertile land: Konoha sells
     or gives rice, others must buy, raid or ration); fever in the village (the hospital budget helps). */
function cvShort(l){l=String(l||'');if(l.length<=22)return l;var w=l.split(' '),o='';for(var i=0;i<w.length&&(o+' '+w[i]).trim().length<=20;i++)o=(o+' '+w[i]).trim();return (o||l.slice(0,20))+'…';}
function cvKageFac(){var k=(S.cv.m||[]).filter(function(m){return m.role==='kage';})[0];return k?k.f:(CV_KFAC[S.village]||'trad');}
cvAdd({id:'a_post',ok:function(){var c=S.cv;return !!c&&(c.apY||-99)<curYear()-3;},build:function(){var c=S.cv,ids=['jonin_cmdr','med_head','intel_head'].filter(function(id){return !p4has(S,id);});if(!ids.length)ids=['jonin_cmdr'];var id=pickA(ids),P=P4_POSTS[id];
  var a=cvMkMember('post',S.village),b=cvMkMember('post',S.village);a.f='hawk';b.f='dove';if(R()<0.4)b.f=pickA(['trad','clan']);
  var me=S.rank==='jonin'&&!p4lead(S)&&P.req(S);
  var fin=function(m){c.apY=curYear();var i=-1;c.m.forEach(function(x,j){if(x.role==='post'&&i<0)i=j;});if(i>=0)c.m[i]=m;else c.m.push(m);log('🎖️ '+m.n+' ('+CV_FAC[m.f][1]+') becomes '+P.n+'.','info');};
  var o=[['Name '+a.n+' ('+CV_FAC[a.f][1]+')',(function(){var l={};l[a.f]=3;l.dove=(l.dove||0)-1;return l;})(),null,function(){fin(a);}],
         ['Name '+b.n+' ('+CV_FAC[b.f][1]+')',(function(){var l={};l[b.f]=3;l.hawk=(l.hawk||0)-1;return l;})(),null,function(){fin(b);}]];
  if(me)o.push(['Name yourself',{},null,function(){c.apY=curYear();p4givePost(id);c.m=c.m.filter(function(x,j){return !(x.role==='post'&&j===c.m.findIndex(function(z){return z.role==='post';}));});log('🎖️ The council names you '+P.n+'.','good');}]);
  return {t:'Who will be '+P.n+'?',x:'The post of '+P.n+' is open. The council must choose who fills it.'+(me?' You qualify yourself.':''),o:o};}});
/* no confidence in the NPC Kage */
function cvOust(){var y=curYear(),old=S.pol&&S.pol.seat;if(!old||old.player)return false;try{whSucceed(y,old,'was voted out by the council');whSync(S);}catch(e){return false;}return true;}
function cvCanNC(){var c=S&&S.cv;return !!c&&S.alive&&cvSeat(S)&&S.rank!=='kage'&&(S.villageStanding||0)>=50&&(c.ncY||-99)<curYear()-5;}
function cvNoConfidence(){if(!cvCanNC())return;var c=S.cv,kf=cvKageFac(),K=(VILLAGES[S.village]||{}).kage||'Kage',l1={},l2={};c.ncY=curYear();
  Object.keys(CV_FAC).forEach(function(f){l1[f]=f===kf?-3:1;l2[f]=f===kf?3:0;});l2.trad=(l2.trad||0)+1;
  cvVote({id:'nc',t:'No confidence in the '+K,x:'You stand up and move that the council has lost confidence in '+((S.pol&&S.pol.kage)||'the '+K)+'. If the motion passes, the '+K+' must step down and the council votes for a successor.',kage:1,
    o:[['Remove the '+K,l1,null,function(){if(cvOust())log('🗳️ The council removes the '+K+'.','good');}],['Keep the '+K,l2,null,function(){S.villageStanding=clamp(S.villageStanding-5,0,100);cvFac(kf,-10);log('🗳️ Your motion fails. The '+K+' will remember it.','bad');}]]},true);}
/* the council moves against you as Kage */
function cvNCYear(force){var c=S.cv,y=curYear();if(S.rank!=='kage'||(c.ncY||-99)>=y-4)return;var cold=Object.keys(CV_FAC).filter(function(f){return c.fac[f]<25;});if(cold.length<2&&!force)return;c.ncY=y;
  var l1={},l2={};Object.keys(CV_FAC).forEach(function(f){l1[f]=c.fac[f]<35?3:c.fac[f]>=60?-2:0;l2[f]=c.fac[f]>=60?3:c.fac[f]<35?-2:0;});var K=(VILLAGES[S.village]||{}).kage||'Kage';
  cvVote({id:'nc_me',noDecree:1,t:'No confidence in you',x:(cold.length?'The '+cold.map(function(f){return CV_FAC[f][1];}).join(' and the '):'The whole council')+' move that the council has lost confidence in its '+K+'. If it passes, you must step down.',
    o:[['Remove the '+K,l1,null,function(){log('🗳️ The council votes you out. You step down as '+K+'.','bad');if(window.P4&&P4.stepDown)P4.stepDown();}],['Keep the '+K,l2,null,function(){S.villageStanding=clamp(S.villageStanding+2,0,100);}]]},false);}
/* trials */
function cvPrisoner(){if(!Array.isArray(S.captives))return null;return S.captives.filter(function(p){return p&&!p.gone&&!p.tried;})[0]||null;}
cvAdd({id:'t_prisoner',urgent:1,ok:function(){return !!cvPrisoner();},build:function(){var p=cvPrisoner(),w=cvW(),v=p.v||p.village,vn=v&&VILLAGES[v]?vname(v):'their village',g=ri(15000,30000);
  return {t:'The trial of '+p.name,x:p.name+(p.title?' ('+p.title+')':'')+' of '+vn+' sits in our prison. The council must decide their fate.',o:[
   ['Execute them',{hawk:3,dove:-2,trad:-1},null,function(){p.gone='executed';if(p.cid){S.killed=S.killed||{};S.killed[p.cid]=curYear();}if(w&&v&&v in w.rel)w.rel[v]=clamp(w.rel[v]-12,-100,100);S.rep+=2;}],
   ['Imprison them for life',{trad:3,dove:1},null,function(){p.tried=1;}],
   ['Trade them back to '+vn,{dove:3,clan:1,hawk:-2},{ryo:g},function(){p.gone='traded';if(w&&v&&v in w.rel)w.rel[v]=clamp(w.rel[v]+10,-100,100);}]]};}});
cvAdd({id:'t_traitor',ok:function(){return !!cvW();},build:function(){var vs=cvVs(),v=pickA(vs),w=cvW();
  var ex=(S.family||[]).map(function(f){return f.charId;}).filter(Boolean);if(S.partner&&S.partner.charId)ex.push(S.partner.charId);
  var tc=typeof pickCanon==='function'?(pickCanon({village:S.village,maxTier:'B',minAge:14,maxAge:55,allowKage:false,excludeIds:ex})||pickCanon({village:S.village,minAge:14,maxAge:60,allowKage:false,excludeIds:ex})):null;
  var n=tc?tc.name:nameFor(R()<0.5?'m':'f');
  return {t:'A traitor in the village',x:'The shinobi '+n+' was caught selling patrol maps to '+vname(v)+'.',o:[
   ['Execute the traitor',{hawk:2,trad:2,dove:-2},{v:1},function(){if(tc&&!(typeof ksProt==='function'&&ksProt(tc.id))){S.killed=S.killed||{};S.killed[tc.id]=curYear();if(S.wf&&S.wf.met&&S.wf.met[tc.id]){S.wf.met[tc.id].out='killed';S.wf.met[tc.id].rel='';}}w.rel[v]=clamp((w.rel[v]||0)-4,-100,100);}],
   ['Imprison them',{trad:3,dove:1}],
   ['Pardon them',{dove:3,trad:-3,hawk:-2},{v:-3}],
   ['Turn them into a double agent',{hawk:3,trad:-1},null,function(){if(R()<0.55){if(w.warn[v])delete w.warn[v];w.rel[v]=clamp((w.rel[v]||0)+5,-100,100);log('🕵️ The double agent feeds '+vname(v)+' false maps. Their plans fall apart.','good');}else{w.rel[v]=clamp((w.rel[v]||0)-10,-100,100);log('🕵️ The double agent runs back to '+vname(v)+'.','bad');}}]]};}});
/* crises */
cvAdd({id:'c_uzu',urgent:1,ok:function(){var y=curYear(),fy=uzFallYear(),u=S.uz||{};return S.village==='village_konoha'&&!u.saved&&!u.fell&&y>=fy-4&&y<=fy&&!(S.cv.cp&&S.cv.cp.uzAid===fy);},build:function(){var fy=uzFallYear(),w=cvW();
  return {t:'Uzushio asks for help',x:'Kiri, Kumo and Iwa are gathering against Uzushiogakure, home of our Uzumaki cousins. Their envoy begs the council for help.',o:[
   ['Send 20 Jōnin to the island',{dove:2,trad:2,clan:2,hawk:-1},null,function(){var u=uzEnsure();u.def=(u.def||0)+20;u.konoha=1;if(w&&w.forces)w.forces.jonin=Math.max(0,w.forces.jonin-20);cvCP().uzAid=fy;log('🌀 Twenty Konoha Jōnin sail to Uzushio (its defence +20).','good');}],
   ['Send money for seals',{dove:2,trad:1},{ryo:-10000},function(){var u=uzEnsure();u.def=(u.def||0)+12;cvCP().uzAid=fy;log('🌀 Konoha pays for new barrier seals on Uzushio (defence +12).','info');}],
   ['Stay out of it',{hawk:2,dove:-2,clan:-2},null,function(){cvCP().uzAid=fy;if(cvHasClan('clan_uzumaki'))cvClanSup('clan_uzumaki',-10,'The council abandoned Uzushio');}]]};}});
cvAdd({id:'c_famine',ok:function(){return !!cvW()&&cvVs().length>0;},build:function(){var w=cvW();
  if(S.village==='village_konoha'){var v=pickA(cvVs().filter(function(x){return x!=='village_uzushio';}).concat([]))||cvVs()[0];
    return {t:'Famine in '+vname(v),x:'The harvest failed in '+vname(v)+'. The Land of Fire is the most fertile land in the world, and they beg to buy our rice.',o:[
     ['Sell at a high price',{hawk:1,trad:2,dove:-1},{ryo:12000},function(){w.rel[v]=clamp((w.rel[v]||0)-3,-100,100);}],
     ['Give it as aid',{dove:3,hawk:-2},{v:2},function(){w.rel[v]=clamp((w.rel[v]||0)+15,-100,100);}],
     ['Let them starve',{hawk:3,dove:-3},{rep:-2},function(){w.rel[v]=clamp((w.rel[v]||0)-10,-100,100);}]]};}
  var kon='village_konoha',hk=kon in w.rel;
  return {t:'Our harvest failed',x:'The fields of '+vname(S.village)+' gave almost nothing this year. The Land of Fire has rice to spare, at a price.',o:[
   ['Buy rice from the Land of Fire',{dove:2,trad:2},{ryo:-10000},function(){if(hk)w.rel[kon]=clamp(w.rel[kon]+5,-100,100);}],
   ['Raid the Fire border for food',{hawk:3,dove:-3,trad:-1},null,function(){if(hk){w.rel[kon]=clamp(w.rel[kon]-20,-100,100);if(w.rel[kon]<=-55&&!w.warn[kon])w.warn[kon]=curYear();}S.villageStanding=clamp(S.villageStanding+1,0,100);}],
   ['Ration what we have',{trad:2,clan:-1},{v:-3},function(){S.happiness=clamp(S.happiness-5,0,100);}]]};}});
cvAdd({id:'c_fever',ok:function(){return !!cvTr();},build:function(){var hb=cvTr().bud.hospital,cost=Math.max(2000,8000-hb*2000);
  return {t:'Fever in the village',x:'A fever spreads through the lower districts.'+(hb>=2?' The well-funded hospital is ready.':' The hospital is short of hands.'),o:[
   ['Fund the healers',{dove:3,trad:1},{ryo:-cost,v:2}],
   ['Quarantine the districts',{trad:2,hawk:1,clan:-2},{v:-1},function(){kpList(S).slice(0,2).forEach(function(id){if(typeof kpAdd==='function')kpAdd(id,-2,'Quarantine');});}],
   ['Do nothing',{hawk:1,dove:-3},{v:hb>=2?-1:-5},function(){if(hb<2)S.health=clamp(S.health-10,0,100);}]]};}});
var _cvYr4=cvYear;cvYear=function(){_cvYr4.apply(this,arguments);try{cvNCYear();}catch(e){}};
var _cvPanel3=cvPanel;cvPanel=function(){var h=_cvPanel3.apply(this,arguments);if(!h)return h;try{if(cvSeat(S)&&S.rank!=='kage'){var b='<button class="btn" data-cv="nc"'+(cvCanNC()?'':' disabled')+'><span>🗳️ Move no confidence in the Kage<small>Needs village standing 50 · once every 5 years · if it passes, the Kage steps down</small></span></button>';var i=h.lastIndexOf('</div>');h=h.slice(0,i)+b+h.slice(i);}}catch(e){}return h;};
if(!HEADLESS&&typeof document!=='undefined'&&document.addEventListener){document.addEventListener('click',function(e){var t=e.target&&e.target.closest?e.target.closest('[data-cv="nc"]'):null;if(!t||!S)return;cvNoConfidence();try{p4refresh();}catch(x){}});}
window.CV={power:function(v){return cvEnsure()&&cvPower(v||S.village);},embezzle:function(n){return cvEnsure()&&cvEmbezzle(n);},exposed:function(){return cvExposed();},dm:function(d){cvEnsure();cvDm(d);},noConfidence:cvNoConfidence,canNC:cvCanNC,oust:cvOust,ncYear:function(){return cvNCYear();},law:cvLaw,laws:function(){return cvEnsure()&&cvLaws();},cp:function(){return cvEnsure()&&cvCP();},lawYear:function(){return cvLawYear();},tr:function(){return cvEnsure()&&cvTr();},income:function(){return cvIncome();},spend:function(){return cvSpend();},trYear:function(){return cvTrYear();},direct:function(fn){CV_BYPASS=1;try{fn();}finally{CV_BYPASS=0;}},WACT:CV_WACT,real:cvReal,ensure:cvEnsure,vote:cvVote,meeting:cvMeeting,petition:cvPetition,canPetition:cvCanPetition,role:cvMyRole,seat:cvSeat,add:cvAdd,pool:CV_POOL,FAC:CV_FAC,tally:cvTally,panel:cvPanel,year:cvYear};
