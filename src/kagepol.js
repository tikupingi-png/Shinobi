/* ---------- Kage clan politics panel (kagepol): which clans back you, which don't, and how to win them over ----------
   Inlined into game.js at the KAGEPOL placeholder (after EARLY), so it shares S, log, queueModal, clamp, R/ri/pickA, power, injure, CLAN, D, VILLAGES, P4.
   State: S.kp = {v:village, clans:{id:{sup:0-100, def:year|0, warn:year|null, r:[{t,d,p}]}}, ap, apY, cd:{"id:act":untilYear}, seats:{id:1}, posts:{id:clanId}, coup, req}
   Labels: Backing 60+, Neutral 35-59, Opposed <35. Coup/defection risk below 15 (after a warning event). It never edits politics.js beyond one voteMod term and
   hooks by re-binding politicsYear / politicsCard / warsYear / p4resolve / p4givePost in this shared scope. No ANBU, combat, jutsu, tree or People code is touched. */
var KP_LEAD=['jonin_cmdr','med_head','intel_head','anbu_cmdr'];
var KP_COST={gift:5000,marry:15000};
var KP_CD={gift:1,seat:3,post:3,marry:5,favour:1,punish:2};
var KP_AP=3,KP_MAXSEAT=3,KP_BACK=60,KP_OPP=35,KP_COUP=15;
var kpErr=null;
function kpNum(v,d){v=Number(v);return isFinite(v)?v:d;}
function kpList(s){s=s||S;if(!s||!s.village||s.village==='village_none')return [];
  var L=D.clans.filter(function(c){return c.id!=='clanless'&&(c.villages||[]).some(function(v){return v.id===s.village;});}).map(function(c){return c.id;});
  if(s.clan&&s.clan!=='clanless'&&L.indexOf(s.clan)<0&&CLAN[s.clan])L.push(s.clan);return L;}
function kpLabel(v){return v>=KP_BACK?'Backing':v>=KP_OPP?'Neutral':'Opposed';}
function kpSeed(s,id){var sup=42,r=[];function add(t,d){if(d){sup+=d;r.push({t:t,d:d,p:0});}}
  if(id===s.clan){add('Your own clan',20);add('Clan standing '+Math.round(kpNum(s.clanStanding,50)),Math.round((kpNum(s.clanStanding,50)-50)/5));}
  var own=CLAN[s.clan],rv=own&&own.rival&&own.rival.clan,me=CLAN[id];
  if(id===rv)add('Rival of your clan',-18);else if(me&&me.rival&&me.rival.clan===s.clan&&id!==s.clan)add('Feuds with your clan',-12);
  if(s.rel&&typeof s.rel[id]==='number')add('How their people see you',Math.round(clamp(s.rel[id],-100,100)/6));
  add('Village standing',Math.round((kpNum(s.villageStanding,50)-50)/6));
  if(id===s.clan&&(s.posts||[]).indexOf('clan_head')>=0)add('You lead the clan',8);
  if(s.partner&&s.partner.alive&&s.partner.clan===id)add('Married into the clan',8);
  sup+=ri(-4,4);return {sup:clamp(Math.round(sup),0,100),def:0,warn:null,r:r};}
function kpEnsure(s){s=s||S;if(!s||!s.village||s.village==='village_none')return null;
  var k=s.kp;if(!k||typeof k!=='object'||k.v!==s.village||!k.clans||typeof k.clans!=='object'||Array.isArray(k.clans))k=s.kp={v:s.village,clans:{},ap:KP_AP,apY:-1,cd:{},seats:{},posts:{},coup:-99,req:-99};
  ['cd','seats','posts'].forEach(function(f){if(!k[f]||typeof k[f]!=='object'||Array.isArray(k[f]))k[f]={};});
  k.ap=clamp(Math.round(kpNum(k.ap,KP_AP)),0,KP_AP);k.apY=kpNum(k.apY,-1);k.coup=kpNum(k.coup,-99);k.req=kpNum(k.req,-99);
  kpList(s).forEach(function(id){var c=k.clans[id];if(!c||typeof c!=='object'){k.clans[id]=kpSeed(s,id);return;}
    c.sup=clamp(Math.round(kpNum(c.sup,45)),0,100);c.def=kpNum(c.def,0);if(c.warn!=null)c.warn=kpNum(c.warn,null);if(!Array.isArray(c.r))c.r=[];
    c.r=c.r.filter(function(x){return x&&typeof x.t==='string'&&isFinite(x.d);}).slice(0,12);});
  return k;}
function kpAdd(id,d,why,persist,sv){var k=kpEnsure(S);if(!k||!k.clans[id])return false;var c=k.clans[id];if(c.def)return false;
  c.sup=clamp(Math.round(c.sup+d),0,100);if(why){var f=c.r.filter(function(x){return x.t===why;})[0];if(f){f.d+=d;if(persist)f.p=1;}else c.r.push({t:why,d:d,p:persist?1:0});
    c.r.sort(function(a,b){return Math.abs(b.d)-Math.abs(a.d);});c.r=c.r.slice(0,8);}return true;}
function kpTop(c){return c.r.slice().sort(function(a,b){return Math.abs(b.d)-Math.abs(a.d);}).slice(0,3);}
function kpCounts(s){var k=kpEnsure(s),n={b:0,n:0,o:0,all:0,avg:50};if(!k)return n;var t=0;
  Object.keys(k.clans).forEach(function(id){var c=k.clans[id];n.all++;t+=c.sup;if(c.sup>=KP_BACK)n.b++;else if(c.sup>=KP_OPP)n.n++;else n.o++;});n.avg=n.all?t/n.all:50;return n;}
/* ---- exported decision hooks (also for Tum: ANBU, Kill or Spare) ---- */
function kpDecide(id,d,why){if(!S||!S.alive||!id)return false;return kpAdd(id,d,why,0);}
function kpRefuses(id){if(!S)return false;var k=kpEnsure(S);id=id||S.clan;if(!k||!k.clans[id])return false;return k.clans[id].def?true:k.clans[id].sup<KP_OPP;}
function kpAnbuRecruit(id){if(kpRefuses(id)){if(S)log('🎭 The '+cname(id)+' clan refuses to send recruits to the ANBU.','bad');return false;}kpDecide(id,2,'Their shinobi serve in the ANBU');return true;}
function kpVoteMod(s){s=s||S;var n=kpCounts(s);if(!n.all)return 0;return clamp((n.avg-50)/100*0.5,-0.2,0.2);}
/* ---- yearly ---- */
var KP_REQ=[
  {x:'The {c} clan asks for tax relief after a hard year.',yes:'Ease their taxes (-3,000 ryō)',no:'Refuse',ry:-3000,d:7,w:'You eased their taxes',dn:-4,wn:'You refused them tax relief'},
  {x:'A {c} shinobi broke the law. The clan asks you to be lenient.',yes:'Show leniency',no:'Uphold the law',vs:-1,d:8,w:'You were lenient with their kin',dn:-5,wn:'You punished their kin by the book'},
  {x:'The {c} elders ask for the old training grounds for their youth.',yes:'Grant them (-2,000 ryō)',no:'Refuse',ry:-2000,d:6,w:'You gave them training grounds',dn:-3,wn:'You refused their training grounds request'},
  {x:'The {c} clan asks to be heard before the next big decision.',yes:'Hear them out',no:'Decline',d:5,w:'You heard their elders out',dn:-4,wn:'You ignored their elders'}];
function kpRequest(k,id){var q=pickA(KP_REQ);queueModal({title:'The '+cname(id)+' clan petitions you',tag:'Clan request',text:q.x.replace('{c}',cname(id)),choices:[
  {text:q.yes,fn:function(){if(q.ry)S.ryo=Math.max(0,S.ryo+q.ry);if(q.vs)S.villageStanding=clamp(S.villageStanding+q.vs,0,100);kpAdd(id,q.d,q.w);log('🏯 You granted the '+cname(id)+' clan’s request ('+q.w.toLowerCase()+').','info');}},
  {text:q.no,fn:function(){kpAdd(id,q.dn,q.wn);log('🏯 You turned down the '+cname(id)+' clan’s request.','info');}}]});}
function kpDefect(k,id,y){var c=k.clans[id];c.def=y;c.sup=0;c.warn=null;delete k.seats[id];Object.keys(k.posts).forEach(function(p){if(k.posts[p]===id)delete k.posts[p];});c.r=[{t:'They broke with you',d:-30,p:0}];
  S.villageStanding=clamp(S.villageStanding-3,0,100);log('🏯 The '+cname(id)+' clan has broken with you. They withdraw their support and their council voice.','bad');}
function kpCoup(k,id,y){var c=k.clans[id];k.coup=y;c.warn=null;
  queueModal({title:'⚔️ The '+cname(id)+' clan rises against you',tag:'Coup',text:'Armed '+cname(id)+' shinobi hold the council hall and demand your hat. How do you answer?',choices:[
    {text:'Crush the rebellion',fn:function(){var p=clamp(0.4+(power()-60)/150+kpNum(S.rep,0)/400,0.25,0.85);
      if(R()<p){c.sup=22;c.r=[{t:'Their rebellion was crushed',d:-20,p:0}];Object.keys(k.clans).forEach(function(o){if(o!==id)kpAdd(o,2,'You restored order');});S.rep+=2;S.villageStanding=clamp(S.villageStanding-1,0,100);log('🏯 You crushed the '+cname(id)+' rebellion.','good');}
      else{injure('coup wounds',1,ri(15,30));S.trauma=clamp(kpNum(S.trauma,0)+15,0,100);S.rep=Math.max(0,S.rep-3);S.villageStanding=clamp(S.villageStanding-6,0,100);c.sup=10;log('🏯 The rebellion nearly toppled you. You were badly hurt.','bad');
        if(R()<0.2&&window.P4&&S.rank==='kage'){log('🏯 The council forces you out.','bad');P4.stepDown();}}}},
    {text:'Negotiate (up to 8,000 ryō and a council seat)',fn:function(){var pay=Math.min(S.ryo,8000);S.ryo-=pay;c.sup=pay>=8000?45:35;c.r=[{t:'You bought peace with concessions',d:10,p:0}];
      if(Object.keys(k.seats).length<KP_MAXSEAT){k.seats[id]=1;c.r.push({t:'Holds a council seat',d:12,p:1});}log('🏯 You negotiated with the '+cname(id)+' clan and calmed the hall.','info');}},
    {text:'Step down',fn:function(){log('🏯 You yield the hat rather than spill village blood.','info');if(window.P4)P4.stepDown();}}]});}
function kpYear(){
  if(!S||!S.alive)return;var k=kpEnsure(S);if(!k||(S.age<12&&(RANK_IDX[S.rank]||0)<2))return;var y=curYear();k.ap=KP_AP;k.apY=y;
  Object.keys(k.clans).forEach(function(id){var c=k.clans[id];
    if(c.def){if(y-c.def>=4){c.def=0;c.sup=25;c.r=[{t:'Returned after years apart',d:5,p:0}];}else c.sup=0;return;}
    var t=50+(k.seats[id]?8:0);if(c.sup>t+2)c.sup-=2;else if(c.sup<t-2)c.sup+=2;else c.sup=t;if(k.seats[id])c.sup=clamp(c.sup+1,0,100);
    c.r.forEach(function(x){if(!x.p)x.d=Math.trunc(x.d*0.7);});c.r=c.r.filter(function(x){return x.p||x.d!==0;});c.sup=clamp(Math.round(c.sup),0,100);if(c.sup>=30)c.warn=null;});
  if(S.rank!=='kage')return;
  var n=kpCounts(S),tribute=Math.min(5,n.b)*500;if(tribute>0){S.ryo+=tribute;log('💰 Backing clans send tribute: +'+fmt(tribute)+' ryō.','good');}
  if(n.all&&n.b>=Math.ceil(n.all/2))S.villageStanding=clamp(S.villageStanding+1,0,100);
  var ids=Object.keys(k.clans).filter(function(id){return !k.clans[id].def;});
  var low=ids.filter(function(id){return k.clans[id].sup<KP_COUP;});
  for(var i=0;i<low.length;i++){var id=low[i],c=k.clans[id];
    if(c.warn==null||y-c.warn>6){c.warn=y;queueModal({title:'Whispers of revolt',tag:'Warning',text:'Envoys report that the '+cname(id)+' clan meets in secret. Their support for you is almost gone.',choices:[
      {text:'Send an envoy with gifts (-4,000 ryō)',fn:function(){S.ryo=Math.max(0,S.ryo-4000);kpAdd(id,12,'You sent an envoy to calm them');}},
      {text:'Ignore it',fn:function(){log('🏯 You ignore the rumours about the '+cname(id)+' clan.','info');}}]});return;}
    if(c.warn<y&&R()<0.14){if(R()<0.6||y-k.coup<8)kpDefect(k,id,y);else kpCoup(k,id,y);return;}}
  if(R()<0.5&&ids.length)kpRequest(k,pickA(ids));
}
/* ---- actions (Kage only): each costs 1 court action, some ryō, and has a per-clan cooldown ---- */
function kpCan(id,act){var k=kpEnsure(S);if(!k||!k.clans[id]||!S.alive)return 'No such clan';var c=k.clans[id],y=curYear();
  if(S.rank!=='kage')return 'Only the Kage can do this';if(c.def)return 'They have broken with you';if(k.ap<=0)return 'No court actions left this year';
  if((k.cd[id+':'+act]||-1)>y)return 'Wait until year '+k.cd[id+':'+act];
  if(KP_COST[act]&&S.ryo<KP_COST[act])return 'Needs '+fmt(KP_COST[act])+' ryō';
  if(act==='seat'&&(k.seats[id]||Object.keys(k.seats).length>=KP_MAXSEAT))return k.seats[id]?'They already hold a seat':'All '+KP_MAXSEAT+' council seats are taken';
  if(act==='post'&&(Object.keys(k.posts).some(function(p){return k.posts[p]===id;})||!kpFreePost()))return 'No post to give';
  if(act==='marry'&&!r154Alliance(id)&&!cdpKidFor())return 'Needs an adult partner from that clan with bond 60+, or an unmarried adult child.';if(act==='marry'&&id===S.clan)return 'Your own clan';return '';}
function kpFreePost(){var k=S.kp;return KP_LEAD.filter(function(p){return !k.posts[p]&&(S.posts||[]).indexOf(p)<0;})[0]||null;}
function kpAct(id,act,extra){var why=kpCan(id,act);if(why){if(!HEADLESS)toast(why);return false;}var k=S.kp,c=k.clans[id],y=curYear(),nm=cname(id);k.ap--;k.cd[id+':'+act]=y+(KP_CD[act]||1);
  if(KP_COST[act])S.ryo-=KP_COST[act];
  if(act==='gift'){kpAdd(id,8,'Your gift');log('🎁 You sent the '+nm+' clan a gift ('+fmt(KP_COST.gift)+' ryō).','info');}
  else if(act==='seat'){k.seats[id]=1;kpAdd(id,12,'Holds a council seat',1);log('🏛️ The '+nm+' clan now holds a seat on your council.','good');}
  else if(act==='post'){var p=kpFreePost();k.posts[p]=id;kpAdd(id,10,'Their kin lead '+(window.P4&&P4.POSTS[p]?P4.POSTS[p].n:p),1);log('🎖️ A '+nm+' shinobi is named '+(window.P4&&P4.POSTS[p]?P4.POSTS[p].n:p)+'.','good');}
  else if(act==='marry'){kpAdd(id,10,'Marriage alliance',1);log('💍 You arranged a marriage alliance with the '+nm+' clan ('+fmt(KP_COST.marry)+' ryō).','good');}
  else if(act==='favour'){var ok=R()<clamp(0.6+kpNum(S.rep,0)/300,0.5,0.9);kpAdd(id,ok?6:2,ok?'You did them a favour':'A favour that fell short');log(ok?'🤝 You did a favour for the '+nm+' clan.':'🤝 Your favour for the '+nm+' clan only half worked.',ok?'good':'info');}
  else if(act==='punish'){kpAdd(id,-12,'You punished them');var ids=Object.keys(k.clans).filter(function(o){return o!==id&&!k.clans[o].def;}),CL=CLAN[id],rv=ids.filter(function(o){return (CL&&CL.rival&&CL.rival.clan===o)||(CLAN[o]&&CLAN[o].rival&&CLAN[o].rival.clan===id);})[0]||(ids.length?pickA(ids):null);
    if(rv)kpAdd(rv,8,'You punished their rival');S.rep=Math.max(0,S.rep-1);log('⚖️ You punished the '+nm+' clan'+(rv?'; the '+cname(rv)+' clan approves':'')+'.','info');}
  return true;}
/* ---- hooks into existing events (re-binding in this shared scope; guarded) ---- */
function kpGuard(f){return function(){try{return f.apply(this,arguments);}catch(e){kpErr=e&&e.message||String(e);}};}
if(typeof politicsYear==='function'&&!politicsYear.kp){var kpPY=politicsYear;politicsYear=function(){kpPY.apply(this,arguments);kpGuard(kpYear)();};politicsYear.kp=1;window.politicsYear=politicsYear;}
if(typeof warsYear==='function'&&!warsYear.kp){var kpWY=warsYear;warsYear=function(){var w0=S&&S.war?S.war.on:null,c0=S&&S.war?kpNum(S.war.cas,0):0;kpWY.apply(this,arguments);
  kpGuard(function(){if(!S||!S.alive||S.rank!=='kage'||!S.war||!kpEnsure(S))return;var ids=Object.keys(S.kp.clans);if(!ids.length)return;
    if(S.war.on&&!w0)ids.forEach(function(id){kpAdd(id,-2,'War weariness');});
    var d=Math.min(4,Math.max(0,kpNum(S.war.cas,0)-c0));for(var i=0;i<d;i++)kpAdd(pickA(ids),-2,'Lost shinobi in the war');})();};warsYear.kp=1;window.warsYear=warsYear;}
if(typeof p4givePost==='function'&&!p4givePost.kp){var kpGP=p4givePost;p4givePost=function(){var r=kpGP.apply(this,arguments);kpGuard(function(){if(S&&S.clan&&S.clan!=='clanless'&&kpEnsure(S)&&S.kp.clans[S.clan])kpAdd(S.clan,3,'Your kin hold a post');})();return r;};p4givePost.kp=1;try{if(window.P4)window.P4.givePost=p4givePost;}catch(e){}}
if(typeof p4resolve==='function'&&!p4resolve.kp){var kpPR=p4resolve;p4resolve=function(){var was=S.rank;var r=kpPR.apply(this,arguments);kpGuard(function(){if(S.rank==='kage'&&was!=='kage'&&kpEnsure(S)){if(S.kp.clans[S.clan])kpAdd(S.clan,10,'Your clan’s own Kage');}})();return r;};p4resolve.kp=1;}
/* ---- panel ---- */
function kpBtn(a,id,label,why){return '<button class="btn kp-b" data-kp="'+a+'" data-id="'+esc(id)+'"'+(why?' disabled title="'+esc(why)+'"':'')+'>'+label+'</button>';}
function kpCard(id,k,isK){var c=k.clans[id],lab=c.def?'Defected':kpLabel(c.sup),col=c.def||c.sup<KP_OPP?'var(--bad,#e5484d)':c.sup>=KP_BACK?'var(--good,#3fb950)':'var(--gold,#e3b341)';
  var tags=[];if(k.seats[id])tags.push('🏛️ council seat');Object.keys(k.posts).forEach(function(p){if(k.posts[p]===id)tags.push('🎖️ '+(window.P4&&P4.POSTS[p]?P4.POSTS[p].n:p));});if(id===S.clan)tags.push('your clan');
  var why=c.def?['Broke with you '+(curYear()-c.def)+' y ago; may return in '+Math.max(1,4-(curYear()-c.def))+' y']:kpTop(c).map(function(x){return x.t+' ('+(x.d>0?'+':'')+x.d+')';});
  var h='<div class="card kp-cl"><div class="kp-h"><b>'+esc(cname(id))+'</b><span class="chip kp-chip" style="border-color:'+col+';color:'+col+'">'+lab+' · '+c.sup+'</span></div>'+
    '<div class="bar p4-bar"><div class="tr"><div class="fi" style="width:'+c.sup+'%;background:'+col+'"></div></div></div>'+
    (tags.length?'<div class="muted kp-t">'+esc(tags.join(' · '))+'</div>':'')+'<div class="muted kp-w">'+(why.length?esc(why.join(' · ')):'No strong feelings yet')+'</div>';
  if(isK&&!c.def)h+='<div class="kp-g">'+[['gift','🎁 Gift'],['seat','🏛️ Seat'],['post','🎖️ Post'],['marry','💍 Marry'],['favour','🤝 Favour'],['punish','⚖️ Punish']].map(function(a){return kpBtn(a[0],id,a[1],kpCan(id,a[0]));}).join('')+'</div>';
  return h+'</div>';}
function kpScreenHTML(){var k=kpEnsure(S),isK=S.rank==='kage',n=kpCounts(S);
  var h='<div class="p4-top"><b>👑 Clan politics</b><button class="p4-x" data-kp="close" aria-label="Close">✕</button></div><div class="p4-body">';
  if(!k||!n.all)return h+'<div class="card muted">Your village has no clans to speak of.</div></div>';
  h+='<div class="card"><b>'+n.b+' backing · '+n.n+' neutral · '+n.o+' opposed</b><div class="muted">'+(isK?'Court actions this year: <b>'+k.ap+'/'+KP_AP+'</b> · '+fmt(S.ryo)+' ryō. Gift '+fmt(KP_COST.gift)+', Marry '+fmt(KP_COST.marry)+'; seats '+Object.keys(k.seats).length+'/'+KP_MAXSEAT+'.':'Read-only. Only the Kage can court the clans.')+
    ' Backing clans send tribute; opposed clans weigh against you in council votes and may revolt.</div></div>';
  Object.keys(k.clans).sort(function(a,b){return k.clans[b].sup-k.clans[a].sup;}).forEach(function(id){h+=kpCard(id,k,isK);});
  return h+'</div>';}
function kpCss(){if(typeof p4css==='function')p4css();if(document.getElementById('kpcss'))return;var st=document.createElement('style');st.id='kpcss';st.textContent=
  '#kpscr{display:none;position:fixed;inset:0;z-index:46;background:var(--bg);flex-direction:column;max-width:560px;margin:0 auto;padding-top:env(safe-area-inset-top,0px)}#kpscr.on{display:flex}'+
  '.kp-h{display:flex;justify-content:space-between;align-items:center;gap:8px}.kp-chip{font-size:12px;border:1px solid;border-radius:10px;padding:2px 8px}.kp-t,.kp-w{font-size:12px;margin-top:4px}'+
  '.kp-g{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:8px}.kp-b{min-height:44px;font-size:13px;padding:6px 4px}.kp-b[disabled]{opacity:.45}';document.head.appendChild(st);}
function kpOpen(){if(HEADLESS||!S)return;kpCss();var el=$('kpscr');if(!el){el=document.createElement('div');el.id='kpscr';document.body.appendChild(el);}el.classList.add('on');el.innerHTML=kpScreenHTML();}
function kpClose(){var el=$('kpscr');if(el){el.classList.remove('on');el.innerHTML='';}save();render();}
function kpRefresh(){if(HEADLESS)return;var el=$('kpscr');if(el&&el.classList.contains('on'))el.innerHTML=kpScreenHTML();}
function kpEntry(){if(!S||!S.alive||!kpList(S).length)return '';var rk=S.rank;if(!(rk==='kage'||rk==='jonin'||rk==='spjonin'||(window.P4&&P4.council&&P4.council(S))))return '';
  var n=kpCounts(S);return '<button class="btn" data-kp="open"><span>👑 Clan politics<small>'+(rk==='kage'?'':'(read-only) ')+n.b+' backing · '+n.n+' neutral · '+n.o+' opposed</small></span></button>';}
if(typeof politicsCard==='function'&&!politicsCard.kp){var kpPC=politicsCard;politicsCard=function(){return kpPC.apply(this,arguments)+(kpGuard(kpEntry)()||'');};politicsCard.kp=1;window.politicsCard=politicsCard;}
if(!HEADLESS&&typeof document!=='undefined'&&document.addEventListener){
  document.addEventListener('click',function(e){var t=e.target&&e.target.closest?e.target.closest('[data-kp]'):null;if(!t||!S)return;var a=t.getAttribute('data-kp'),id=t.getAttribute('data-id');
    if(a==='open')kpOpen();else if(a==='close')kpClose();
    else if(a==='punish'){var w=kpCan(id,'punish');if(w){toast(w);return;}queueModal({title:'Punish the '+cname(id)+' clan?',tag:'Clan politics',text:'They lose standing and a rival clan is pleased.',choices:[{text:'Punish them',fn:function(){kpAct(id,'punish');kpRefresh();}},{text:'Cancel'}]});return;}
    else kpAct(id,a);
    save();kpRefresh();});
}
window.KP={ensure:kpEnsure,year:kpYear,list:kpList,label:kpLabel,counts:kpCounts,add:kpAdd,act:kpAct,can:kpCan,screenHTML:kpScreenHTML,entry:kpEntry,
  voteMod:kpVoteMod,clanRefusesAnbu:kpRefuses,onAnbuRecruit:kpAnbuRecruit,onSpare:function(id){return kpDecide(id,8,'You spared their kin');},onKill:function(id){return kpDecide(id,-10,'You killed their kin');},onDecision:kpDecide,
  request:kpRequest,coup:kpCoup,defect:kpDefect,err:function(){return kpErr;},CONST:{BACK:KP_BACK,OPP:KP_OPP,COUP:KP_COUP,COST:KP_COST,CD:KP_CD,AP:KP_AP,SEATS:KP_MAXSEAT}};
