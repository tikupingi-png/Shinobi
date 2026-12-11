/* ---------- P4: ranks & politics (Special Jōnin, ANBU, leadership posts, Kage election, clan head, council, standing) ----------
   Inlined into game.js by the bundler (POLITICS placeholder), so it shares S, log, queueModal, promote, power, etc.
   State it owns (all optional; ensure() fills defaults and migrates old saves):
     S.villageStanding, S.clanStanding  0-100
     S.anbu   null | {rank:0-3, codename, mask, missions, story}
     S.posts  [] of 'jonin_cmdr' | 'med_head' | 'intel_head' | 'anbu_cmdr' | 'clan_head'
     S.pol    {v, mf, nextElect, anbuNext, sjNext, ovNext, postNext, amYear, am, lastRep, seen:{}, kage:'npc name'} */
var P4_ANBU_RANKS=['New ANBU','ANBU','ANBU Team Leader','ANBU Commander'];
var P4_MASKS=[{id:'fox',e:'🦊',n:'Kitsune'},{id:'wolf',e:'🐺',n:'Ōkami'},{id:'cat',e:'🐱',n:'Neko'},{id:'bear',e:'🐻',n:'Kuma'},{id:'hawk',e:'🦅',n:'Taka'},{id:'snake',e:'🐍',n:'Hebi'},{id:'tiger',e:'🐯',n:'Tora'},{id:'monkey',e:'🐵',n:'Saru'}];
var P4_POSTS={jonin_cmdr:{n:'Jōnin Commander',st:['intelligence','willpower'],req:function(s){return s.level>=30&&s.stats.intelligence>=45;}},
  med_head:{n:'Head of Medicine',st:['chakra_control','stamina'],req:function(s){return s.level>=25&&s.stats.chakra_control>=50&&s.stats.intelligence>=45;}},
  intel_head:{n:'Head of Intelligence',st:['intelligence','perception'],req:function(s){return s.level>=25&&s.stats.intelligence>=50&&s.stats.perception>=45;}},
  anbu_cmdr:{n:'ANBU Commander',st:['speed','perception'],req:function(){return false;}},
  clan_head:{n:'Clan Head',st:['willpower'],req:function(){return false;}}};
var P4_LEAD=['jonin_cmdr','med_head','intel_head','anbu_cmdr']; // one leadership post at a time; all are Jōnin posts
var P4_ANBU_STORY=[
  {t:'First night in the mask',x:'Your squad leader hands you a sealed order: shadow a merchant suspected of selling village maps.',a:['Tail him across the rooftops','Plant a listening seal in his shop'],d:22},
  {t:'The border cache',x:'A missing-nin cell hid weapons near the border. Your four-man squad must destroy it before dawn.',a:['Strike fast and burn it','Wait and capture the couriers'],d:28},
  {t:'Silent escort',x:'A defector from a rival village must reach the Kage alive. Nobody may know the ANBU were involved.',a:['Travel by night through the forest','Disguise the squad as a caravan'],d:32},
  {t:'Mole in the archive',x:'Someone inside the village is copying jutsu scrolls. The trail leads to a respected chūnin.',a:['Confront him with proof','Feed him a fake scroll and follow it'],d:36},
  {t:'Hostage at the dam',x:'Rogue shinobi hold engineers hostage at a river dam. Your team gets one chance.',a:['Genjutsu the guards first','Go in hard from both banks'],d:42},
  {t:'Cursed seal lab',x:'A hidden lab is experimenting on orphans. The squad is ordered to shut it down and bring the records.',a:['Free the children first','Secure the records first'],d:48},
  {t:'Assassin in the festival',x:'Intel says a killer will strike a council elder during the festival. Your squad works the crowd unseen.',a:['Guard the elder closely','Hunt the assassin before he moves'],d:54},
  {t:'The traitor squad',x:'Another ANBU squad has gone dark. Your team is sent to find out whether they defected.',a:['Try to talk them down','Ambush them at the rendezvous'],d:60}];
var P4_COUNCIL=[
  {id:'refugees',t:'Refugees at the gate',x:'Families fleeing a border war ask to settle inside the village.',c:[['Take them in',{v:4,ryo:-2000}],['Send aid but keep the gates shut',{v:1,ryo:-800}],['Turn them away',{v:-4,rep:-2}]]},
  {id:'budget',t:'The mission budget',x:'The daimyō cut funding. Someone has to lose money: the Academy, the hospital, or the ANBU.',c:[['Cut the ANBU',{v:2}],['Cut the hospital',{v:-3}],['Pay from the clans',{v:3,c:-5}]]},
  {id:'chunin_host',t:'Hosting the Chūnin Exam',x:'Your village is offered the next Chūnin Exam. It brings prestige and danger.',c:[['Host it',{v:3,rep:2}],['Decline politely',{v:-1}]]},
  {id:'clan_dispute',t:'Two clans feud over land',x:'Two clans are close to blows over training grounds.',c:[['Split the land evenly',{v:2,c:-1}],['Favour your own clan',{v:-3,c:6}],['Take the land for the village',{v:1,c:-3}]]},
  {id:'spy',t:'A captured spy',x:'An enemy spy was caught. The council must decide what to do with him.',c:[['Trade him for prisoners',{v:3}],['Interrogate him',{v:1,rep:1}],['Release him as a goodwill gesture',{v:-2,rep:2}]]},
  {id:'alliance',t:'An alliance offer',x:'A neighbouring village proposes a joint defence pact.',c:[['Sign it',{v:3}],['Ask for better terms',{v:1,ryo:1500}],['Refuse',{v:-2}]]},
  {id:'orphans',t:'War orphans',x:'The orphanage is overflowing after the last conflict.',c:[['Fund a new orphanage',{v:4,ryo:-3000}],['Ask the clans to adopt',{v:1,c:2}],['Do nothing',{v:-3}]]},
  {id:'forbidden',t:'The forbidden scroll',x:'An elder wants to study a forbidden jutsu "for defence".',c:[['Allow it under watch',{v:-1,rep:1}],['Seal it away forever',{v:2}]]},
  {id:'heirs',t:'A clan heir misbehaves',x:'A clan heir humiliated a foreign envoy. The envoy wants punishment.',c:[['Punish the heir',{v:3,c:-3}],['Apologise and pay',{v:1,ryo:-1500}],['Defend the heir',{v:-2,c:4}]]},
  {id:'festival',t:'The founding festival',x:'Should the village spend big on the founding festival this year?',c:[['Spend big',{v:3,ryo:-1000}],['Keep it modest',{v:0}]]}];

function p4in(s){s=s||S;return s;}
function p4num(v,d){return (typeof v==='number'&&isFinite(v))?clamp(v,0,100):d;}
function p4rollMF(s){
  if(!s.clan||s.clan==='clanless')return false;
  var me=s.tree&&s.myNode&&s.tree[s.myNode];
  if(me&&me.parents)for(var i=0;i<me.parents.length;i++){var p=s.tree[me.parents[i]];if(p&&p.clan===s.clan&&(p.p4h||p.p4mf))return p.p4h?true:R()<0.7;}
  return R()<(s.clan==='clan_hyuga'?0.3:0.18);
}
/* init / migrate: safe on any save (v1, v2.x, half-built). Returns s. */
function p4ensure(s){
  s=p4in(s); if(!s)return s;
  s.villageStanding=p4num(s.villageStanding,clamp(45+Math.round((s.rep||0)/4),0,90));
  s.clanStanding=p4num(s.clanStanding,s.clan==='clanless'?50:clamp(45+Math.round(((s.rel||{})[s.clan]||0)/4),0,90));
  if(!Array.isArray(s.posts))s.posts=[];
  if(s.anbu===undefined)s.anbu=null;
  if(s.rank==='anbu'){s.rank='jonin';if(!s.anbu){var m=pickA(P4_MASKS);s.anbu={rank:1,codename:m.n,mask:m.id,missions:3,story:0};}}
  if(s.anbu){var a=s.anbu;a.rank=[0,1,2,3].indexOf(+a.rank)>=0?+a.rank:0;if(a.rank===3&&!p4has(s,'anbu_cmdr'))a.rank=2;if(!a.mask||!P4_MASKS.some(function(x){return x.id===a.mask;}))a.mask='fox';a.codename=String(a.codename||'Kitsune').slice(0,16);a.missions=+a.missions||0;a.story=+a.story||0;}
  if(!s.pol||typeof s.pol!=='object'){var y=curYear(s);s.pol={v:1,mf:p4rollMF(s),nextElect:y+ri(3,9),anbuNext:0,sjNext:0,ovNext:0,postNext:0,amYear:-1,am:0,lastRep:s.rep||0,seen:{},kage:p4npc(s)};}
  var p=s.pol; if(!p.seen)p.seen={}; if(p.lastRep==null)p.lastRep=s.rep||0; if(!p.kage)p.kage=p4npc(s); if(!(p.nextElect>-1e5))p.nextElect=curYear(s)+5;
  return s;
}
function p4npc(s){s=s||S;var cl=D.clans.filter(function(c){return (c.villages||[]).some(function(v){return v.id===s.village;});});var c=cl.length?pickA(cl):null;return pickA(FIRST)+(c?' '+c.name:'');}
function p4has(s,id){return (s.posts||[]).indexOf(id)>=0;}
function p4lead(s){return P4_LEAD.filter(function(id){return p4has(s,id);})[0]||null;}
function p4council(s){s=p4in(s);return s.rank==='kage'||p4has(s,'clan_head')||!!p4lead(s);}
function p4top(s){return STATS.slice().sort(function(a,b){return s.stats[b]-s.stats[a];});}
/* eligibility: {ok, parts:[{t,ok}]} */
function p4chk(parts){return {ok:parts.every(function(p){return p.ok;}),parts:parts};}
function p4canSpJonin(s){s=p4in(s);var b=s.stats[p4top(s)[0]];return p4chk([{t:'Chūnin',ok:s.rank==='chunin'},{t:'Lv '+Math.min(s.level,12)+'/12',ok:s.level>=12},{t:'A stat at 50+ ('+b+')',ok:b>=50}]);}
function p4canAnbu(s){s=p4in(s);return p4chk([{t:'Chūnin or higher',ok:['chunin','spjonin','jonin'].indexOf(s.rank)>=0},{t:'Lv '+Math.min(s.level,14)+'/14',ok:s.level>=14},{t:'Village standing 60+',ok:s.villageStanding>=60},{t:'Has a village',ok:s.village!=='village_none'},{t:'Not already ANBU',ok:!s.anbu}]);}
function p4canKage(s){s=p4in(s);var K=RANK_RULES.kage;return p4chk([{t:'Jōnin',ok:s.rank==='jonin'},{t:'Lv '+Math.min(s.level,K.minLevel)+'/'+K.minLevel,ok:s.level>=K.minLevel},{t:'Rep '+Math.min(Math.round(s.rep),K.rep)+'/'+K.rep,ok:s.rep>=K.rep},{t:'Age '+K.age+'+',ok:s.age>=K.age},{t:'Village standing 70+',ok:s.villageStanding>=70},{t:'Has a village',ok:s.village!=='village_none'}]);}
function p4canVote(s){s=p4in(s);return s.alive&&s.village!=='village_none'&&(s.rank==='jonin'||p4has(s,'clan_head'));}
function p4canOverthrow(s){s=p4in(s);return p4chk([{t:'In a clan',ok:s.clan!=='clanless'},{t:'Not clan head',ok:!p4has(s,'clan_head')},{t:'Age 18+',ok:s.age>=18},{t:'Lv '+Math.min(s.level,20)+'/20',ok:s.level>=20},{t:'Clan standing 60+',ok:s.clanStanding>=60},{t:'Not tried in the last 3 years',ok:curYear(s)>=(s.pol.ovNext||0)}]);}
function p4fx(fx){fx=fx||{};S.villageStanding=clamp(S.villageStanding+(fx.v||0),0,100);S.clanStanding=clamp(S.clanStanding+(fx.c||0),0,100);if(fx.rep)S.rep+=fx.rep;if(fx.ryo)S.ryo=Math.max(0,S.ryo+fx.ryo);}
function p4fxText(fx){var o=[];if(fx.v)o.push('village '+(fx.v>0?'+':'')+fx.v);if(fx.c&&S.clan!=='clanless')o.push('clan '+(fx.c>0?'+':'')+fx.c);if(fx.rep)o.push('rep '+(fx.rep>0?'+':'')+fx.rep);if(fx.ryo)o.push((fx.ryo>0?'+':'')+fmt(fx.ryo)+' ryō');return o.length?' ('+o.join(', ')+')':'';}
function p4mark(){var me=S.tree&&S.myNode&&S.tree[S.myNode];if(!me)return;if(p4has(S,'clan_head'))me.p4h=1;if(S.pol.mf)me.p4mf=1;}
function p4toJonin(why){if(RANK_IDX[S.rank]<RANK_IDX.jonin)promote('jonin',why||'Leadership posts are held by Jōnin.');}
function p4givePost(id){
  if(p4has(S,id))return; var P=P4_POSTS[id];
  if(P4_LEAD.indexOf(id)>=0){var cur=p4lead(S);if(cur)S.posts=S.posts.filter(function(x){return x!==cur;});p4toJonin();}
  S.posts.push(id);P.st.forEach(function(k){if(S.stats[k]!=null)S.stats[k]=clamp(S.stats[k]+4,0,100);});
  S.rep+=4;log('🏛️ You are now the '+P.n+' of '+vname(S.village)+'. (+4 '+P.st.map(function(k){return STAT_LABEL[k];}).join(', +4 ')+')','good');p4mark();
}
function p4dropPost(id,why){if(!p4has(S,id))return;S.posts=S.posts.filter(function(x){return x!==id;});if(id==='anbu_cmdr'&&S.anbu)S.anbu.rank=2;log('🏛️ You stepped down as '+P4_POSTS[id].n+(why?' — '+why:'')+'.','info');}

/* ---------- yearly tick (called once from ageUp) ---------- */
function politicsYear(){
  if(!S||!S.alive)return; p4ensure(S); var p=S.pol,y=curYear();
  // standing drift
  var dr=clamp(Math.round((S.rep-p.lastRep)/2),-3,4);p.lastRep=S.rep;
  S.villageStanding=clamp(S.villageStanding+dr+(S.anbu?1:0)+(p4lead(S)||S.rank==='kage'?1:0)+(S.villageStanding>80&&R()<0.3?-1:0)+(S.villageStanding<30&&R()<0.3?1:0),0,100);
  if(S.clan!=='clanless')S.clanStanding=clamp(S.clanStanding+(p4has(S,'clan_head')?1:0)+(S.clanStanding>55&&R()<0.25?-1:S.clanStanding<45&&R()<0.25?1:0),0,100);
  if(p4lead(S)||S.rank==='kage'){var stip=S.rank==='kage'?8000:3000;S.ryo+=stip;}
  if(S.age<12)return;
  // Special Jōnin selection
  if(p4canSpJonin(S).ok&&y>=p.sjNext&&R()<0.5){p.sjNext=y+3;var t=p4top(S);
    queueModal({title:'Special Jōnin',tag:'Promotion',text:'The Jōnin Commander has watched your work. The village wants you as a Special Jōnin: a specialist trusted with jōnin-level missions in one field.',
      choices:[t[0],t[1]].map(function(k){return {text:'Accept: '+STAT_LABEL[k]+' specialist',fn:function(){p.spec=k;S.stats[k]=clamp(S.stats[k]+3,0,100);promote('spjonin','You are named a '+STAT_LABEL[k]+' specialist.');}};}).concat([{text:'Stay a Chūnin for now'}])});}
  // ANBU selection (not a rank)
  if(p4canAnbu(S).ok&&S.age<=40&&y>=p.anbuNext&&R()<0.1){p.anbuNext=y+5;
    queueModal({title:'A white mask on your table',tag:'ANBU',text:'No note, just a porcelain mask. The ANBU only choose loyal shinobi. Joining means secret, team-only missions in the Kage\'s shadow.',
      choices:[{text:'Put on the mask',fn:function(){p4pickMask();}},{text:'Leave it on the table',fn:function(){S.villageStanding=clamp(S.villageStanding-1,0,100);}}]});}
  // Leadership posts (council appointment when vacant)
  if(S.rank==='jonin'&&!p4lead(S)&&S.villageStanding>=65&&y>=(p.postNext||0)&&R()<0.12){
    var ids=['jonin_cmdr','med_head','intel_head'].filter(function(id){return P4_POSTS[id].req(S);});
    if(ids.length){var id=pickA(ids);p.postNext=y+4;queueModal({title:P4_POSTS[id].n+' wanted',tag:'Appointment',text:'The post of '+P4_POSTS[id].n+' is vacant and the council names you. Leadership heads sit on the council.',
      choices:[{text:'Accept the post',fn:function(){p4givePost(id);}},{text:'Decline',fn:function(){S.villageStanding=clamp(S.villageStanding-2,0,100);}}]});}}
  // Clan head by birth
  if(S.clan!=='clanless'&&p.mf&&!p4has(S,'clan_head')&&S.age>=18&&R()<0.07){
    queueModal({title:'Head of the '+cname(S.clan),tag:'Clan',text:'The clan head has stepped down. As the heir of the main family, the elders name you head of the clan.',
      choices:[{text:'Accept',fn:function(){p4givePost('clan_head');S.clanStanding=clamp(S.clanStanding+5,0,100);}},{text:'Refuse for now',fn:function(){S.clanStanding=clamp(S.clanStanding-5,0,100);}}]});}
  // Kage election
  if(y>=p.nextElect&&S.village!=='village_none'){
    if(S.rank==='kage'){p.nextElect=y+ri(4,8);}else p4election();}
  // Kage retirement
  if(S.rank==='kage'&&S.age>=62&&R()<0.25)queueModal({title:'Time to step down?',tag:'Kage',text:'The elders hint that it is time for a younger '+VILLAGES[S.village].kage+'.',choices:[{text:'Step down',fn:function(){p4stepDown();}},{text:'Stay on',fn:function(){S.villageStanding=clamp(S.villageStanding-3,0,100);}}]});
  // ANBU Commander vacancy
  if(S.anbu&&S.anbu.rank===2&&S.anbu.missions>=12&&S.level>=30&&!p4lead(S)&&R()<0.3)
    queueModal({title:'ANBU Commander',tag:'ANBU',text:'The ANBU Commander is retiring and names you as successor. The Commander is always a Jōnin.',choices:[{text:'Accept command',fn:function(){S.anbu.rank=3;p4givePost('anbu_cmdr');}},{text:'Stay a team leader',fn:function(){}}]});
  // Council meeting
  if(p4council(S)&&R()<0.6)p4meeting();
  p4mark();
}
function p4pickMask(){
  var sel=P4_MASKS[0].id;
  var h='<div class="p4-masks">'+P4_MASKS.map(function(m,i){return '<button type="button" class="p4-mask'+(i?'':' on')+'" data-p4mask="'+m.id+'" aria-label="'+m.n+' mask">'+m.e+'</button>';}).join('')+'</div>'+
    '<label class="p4-lbl" for="p4-cn">Codename</label><input id="p4-cn" class="p4-in" maxlength="16" value="'+esc(P4_MASKS[0].n)+'" autocomplete="off">';
  queueModal({title:'Choose your mask and codename',tag:'ANBU',html:h,text:'Inside the ANBU nobody uses your real name.',choices:[{text:'Confirm',fn:function(){
    var b=document.querySelector&&document.querySelector('.p4-mask.on'),inp=document.getElementById&&document.getElementById('p4-cn');
    var mid=(b&&b.getAttribute&&b.getAttribute('data-p4mask'))||(HEADLESS||window.SL_AUTO?pickA(P4_MASKS).id:sel),m=P4_MASKS.filter(function(x){return x.id===mid;})[0]||P4_MASKS[0];
    var cn=(inp&&typeof inp.value==='string'&&inp.value.trim())||m.n;cn=cn.replace(/[<>&"]/g,'').slice(0,16)||m.n;
    S.anbu={rank:0,codename:cn,mask:m.id,missions:0,story:0};log('🎭 You joined the ANBU as “'+cn+'”.','good');p4refresh();}}]});
}
function p4election(){
  var p=S.pol,y=curYear(),K=VILLAGES[S.village].kage,a=p4npc(),b=p4npc(),sa=40+ri(0,25),sb=40+ri(0,25),run=p4canKage(S).ok,vote=p4canVote(S);
  p.nextElect=y+ri(8,14);
  function myScore(){return S.level*0.5+S.villageStanding*0.5+Math.min(S.rep,150)*0.2+(p4has(S,'clan_head')?8:0)+(p4lead(S)?10:0)-38+ri(-10,10);}
  function result(choice){
    var A=sa+(choice==='a'?8:0),B=sb+(choice==='b'?8:0),win=A>=B?a:b;
    if(choice==='run'){var m=myScore();if(m>Math.max(A,B)){S.posts=S.posts.filter(function(x){return P4_LEAD.indexOf(x)<0;});if(S.anbu){log('🎭 You leave the ANBU to lead the village.','info');S.anbu=null;}promote('kage','The jōnin and clan heads vote you in.');S.villageStanding=clamp(S.villageStanding+5,0,100);p.kage=S.name;return;}
      S.villageStanding=clamp(S.villageStanding-3,0,100);log('🗳️ You ran for '+K+' but '+win+' won the vote.','bad');p.kage=win;return;}
    if(choice==='a'||choice==='b'){var mine=choice==='a'?a:b;S.villageStanding=clamp(S.villageStanding+(mine===win?3:-2),0,100);log('🗳️ You voted for '+mine+'. '+win+' became '+K+'.',mine===win?'good':'info');}
    else log('🗳️ '+win+' became the new '+K+'.','info');
    p.kage=win;
  }
  if(!vote&&!run){result(null);return;}
  var ch=[];if(run)ch.push({text:'Stand for '+K,fn:function(){result('run');}});
  if(vote){ch.push({text:'Vote for '+a,fn:function(){result('a');}});ch.push({text:'Vote for '+b,fn:function(){result('b');}});ch.push({text:'Abstain',fn:function(){result(null);}});}
  queueModal({title:'Election for '+K,tag:'Vote',text:'The '+K+' seat is open. Candidates: '+a+' and '+b+'.'+(run?' You are eligible to stand yourself.':''),choices:ch});
}
function p4stepDown(){if(S.rank!=='kage')return;S.rank='jonin';S.pol.kage=p4npc();S.pol.nextElect=curYear()+ri(8,14);log('🏯 You stepped down as '+VILLAGES[S.village].kage+'. '+S.pol.kage+' takes the hat.','info');p4refresh();}
function p4meeting(){
  var p=S.pol,pool=P4_COUNCIL.filter(function(c){return !p.seen[c.id];});if(!pool.length){p.seen={};pool=P4_COUNCIL.slice();}
  var c=pickA(pool);p.seen[c.id]=1;var role=S.rank==='kage'?'As '+VILLAGES[S.village].kage+', the final word is yours.':'You have a seat at the table.';
  queueModal({title:'Council: '+c.t,tag:'Council meeting',text:c.x+' '+role,choices:c.c.map(function(o){return {text:o[0],fn:function(){var fx=o[1];if(S.rank!=='kage'&&R()<0.35){log('🏛️ Council — '+c.t+': you argued to “'+o[0].toLowerCase()+'”, but the vote went the other way.','info');return;}p4fx(fx);log('🏛️ Council — '+c.t+': '+o[0]+'.'+p4fxText(fx),'info');}};})});
}
/* player actions from the screen */
function p4anbuMission(){
  p4ensure(S);var a=S.anbu,p=S.pol,y=curYear();if(!a||!S.alive)return false;
  if(p.amYear!==y){p.amYear=y;p.am=0;} if(p.am>=2){toast('ANBU missions this year: 2/2. Age up!');return false;}
  p.am++;var st=P4_ANBU_STORY[a.story%P4_ANBU_STORY.length],loop=a.story>=P4_ANBU_STORY.length,diff=st.d+a.rank*6+(loop?10:0);
  queueModal({title:(loop?'Operation: ':'')+st.t,tag:'ANBU squad mission · '+P4_ANBU_RANKS[a.rank],text:st.x+' Your squad waits for your call.',choices:st.a.map(function(txt,i){return {text:txt,fn:function(){
    var ch=clamp(0.55+(power()-diff)/50+(i===0?0.03:-0.03)*(R()<0.5?1:-1),0.1,0.95);
    if(R()<ch){a.missions++;a.story++;gainXP(120+a.rank*60,'ANBU mission');S.ryo+=ri(2000,5000)*(a.rank+1);S.villageStanding=clamp(S.villageStanding+2,0,100);log('🎭 ANBU mission “'+st.t+'” succeeded. The squad returns unseen.','good');p4anbuRank();}
    else{injure(pickA(['deep cut','cracked ribs','chakra burns']),1,ri(10,22));S.villageStanding=clamp(S.villageStanding-1,0,100);log('🎭 ANBU mission “'+st.t+'” went wrong. Your squad pulled you out.','bad');}
    p4refresh();}};})});
  return true;
}
function p4anbuRank(){var a=S.anbu;if(a.rank===0&&a.missions>=3){a.rank=1;log('🎭 You are now a full ANBU operative.','good');}else if(a.rank===1&&a.missions>=8&&S.level>=25){a.rank=2;log('🎭 You now lead your own ANBU squad.','good');}}
function p4leaveAnbu(){if(!S.anbu)return;if(p4has(S,'anbu_cmdr'))S.posts=S.posts.filter(function(x){return x!=='anbu_cmdr';});log('🎭 You hung up the mask and left the ANBU.','info');S.anbu=null;p4refresh();}
function p4overthrow(){
  p4ensure(S);if(!p4canOverthrow(S).ok||!useAction())return false;S.pol.ovNext=curYear()+3;
  queueModal({title:'Challenge the clan head',tag:'Clan',text:'You call out the head of the '+cname(S.clan)+' in front of the elders. There is no going back.',choices:[{text:'Fight for the clan',fn:function(){
    var me=power()+S.clanStanding*0.3+ri(-10,10),head=25+S.level*0.4+ri(0,30);
    if(me>head){p4givePost('clan_head');S.clanStanding=clamp(S.clanStanding+5,0,100);S.villageStanding=clamp(S.villageStanding-3,0,100);log('⚔️ You defeated the clan head and took the clan.','good');}
    else{S.clanStanding=clamp(S.clanStanding-20,0,100);injure('humiliating defeat',1,ri(10,20));log('⚔️ You challenged the clan head and lost.','bad');}p4refresh();}},
    {text:'Back down',fn:function(){S.clanStanding=clamp(S.clanStanding-5,0,100);p4refresh();}}]});
  return true;
}

/* ---------- UI ---------- */
function p4bar(lbl,v,col){return '<div class="bar p4-bar">'+lbl+' <b style="color:var(--text)">'+Math.round(v)+'</b><div class="tr"><div class="fi" style="width:'+clamp(v,0,100)+'%;background:'+col+'"></div></div></div>';}
function p4mask(id){var m=P4_MASKS.filter(function(x){return x.id===id;})[0]||P4_MASKS[0];return m.e;}
function p4rows(c){return '<div class="p4-req">'+c.parts.map(function(x){return '<span class="chip '+(x.ok?'ok':'no')+'">'+(x.ok?'✓ ':'')+esc(x.t)+'</span>';}).join('')+'</div>';}
function p4btn(a,label,sub,dis){return '<button class="btn" data-p4="'+a+'"'+(dis?' disabled':'')+'><span>'+label+(sub?'<small>'+sub+'</small>':'')+'</span></button>';}
/* Ninja-tab card (one line hook in ninjaTab) */
function politicsCard(){
  if(!S)return ''; p4ensure(S); var bits=[];
  if(S.anbu)bits.push(p4mask(S.anbu.mask)+' '+esc(S.anbu.codename)+' · '+P4_ANBU_RANKS[S.anbu.rank]);
  S.posts.forEach(function(id){bits.push('🏛️ '+P4_POSTS[id].n);});
  return '<h3>Village & clan</h3><div class="card">'+p4bar('🏯 Village standing',S.villageStanding,'var(--accent2)')+(S.clan!=='clanless'?p4bar('🏮 Clan standing',S.clanStanding,'var(--gold)'):'')+
    (bits.length?'<div class="muted" style="margin-top:6px">'+bits.join(' · ')+'</div>':'')+'</div>'+p4btn('open','🏛️ Ranks & politics','ANBU, posts, Kage election, clan head, council');
}
function p4screenHTML(){
  var y=curYear(),K=VILLAGES[S.village]?VILLAGES[S.village].kage:'Kage',h='<div class="p4-top"><b>🏛️ Ranks & politics</b><button class="p4-x" data-p4="close" aria-label="Close">✕</button></div><div class="p4-body">';
  h+='<div class="card">'+p4bar('🏯 Village standing',S.villageStanding,'var(--accent2)')+(S.clan!=='clanless'?p4bar('🏮 Clan standing',S.clanStanding,'var(--gold)'):'')+
    '<div class="muted" style="margin-top:6px">'+esc(rankTitle())+(S.pol.spec?' · '+STAT_LABEL[S.pol.spec]+' specialist':'')+' · '+esc(vname(S.village))+(S.rank!=='kage'?' · '+esc(K)+': '+esc(S.pol.kage):'')+'</div></div>';
  if(!S.alive)return h+'<div class="muted">This life is over.</div></div>';
  // rank path
  h+='<h3>Rank path</h3>';
  if(S.rank==='chunin')h+='<div class="card"><b>Special Jōnin</b><div class="muted">Chosen by the Jōnin Commander from strong specialists.</div>'+p4rows(p4canSpJonin(S))+'</div>';
  if(S.rank==='kage')h+='<div class="card"><b>You are the '+esc(K)+'</b><div class="muted">You decide council votes. Stipend 8,000 ryō a year.</div></div>'+p4btn('stepdown','🏯 Step down','Hand the hat to a successor');
  else h+='<div class="card"><b>'+esc(K)+'</b><div class="muted">Elected by jōnin and clan heads when the seat opens (next around year '+S.pol.nextElect+').</div>'+p4rows(p4canKage(S))+'<div class="muted">'+(p4canVote(S)?'🗳️ You can vote in leadership elections.':'🗳️ Voting opens at Jōnin or as clan head.')+'</div></div>';
  // ANBU
  h+='<h3>ANBU</h3>';
  if(S.anbu){var a=S.anbu,pp=S.pol,left=2-(pp.amYear===y?pp.am:0);
    h+='<div class="card p4-anbu"><span class="p4-face">'+p4mask(a.mask)+'</span><div><b>'+esc(a.codename)+'</b><div class="muted">'+P4_ANBU_RANKS[a.rank]+' · '+a.missions+' missions</div></div></div>'+
      p4btn('anbu','🎭 Squad mission','Team-only story mission · '+left+'/2 left this year',left<=0)+p4btn('leave','Leave the ANBU','',false);}
  else h+='<div class="card"><div class="muted">The ANBU select loyal shinobi from Chūnin up. You cannot apply; a mask appears on your table.</div>'+p4rows(p4canAnbu(S))+'</div>';
  // posts
  h+='<h3>Leadership posts</h3><div class="card">';
  ['jonin_cmdr','anbu_cmdr','med_head','intel_head'].forEach(function(id){h+='<div class="stat"><span>'+P4_POSTS[id].n+'</span><b>'+(p4has(S,id)?'You':'—')+'</b></div>';});
  h+='<div class="muted">Posts are Jōnin-only, offered by the council when vacant, and give a stat buff, a stipend and a council seat.</div></div>';
  var ld=p4lead(S);if(ld)h+=p4btn('resign','Resign as '+P4_POSTS[ld].n,'');
  // clan
  if(S.clan!=='clanless'){h+='<h3>'+esc(cname(S.clan))+' clan</h3><div class="card"><div class="muted">'+(p4has(S,'clan_head')?'👑 You are clan head.':S.pol.mf?'You are of the main family: you can inherit the headship.':'Branch family: the headship is won by overthrow.')+'</div>';
    if(!p4has(S,'clan_head'))h+=p4rows(p4canOverthrow(S));h+='</div>';
    if(!p4has(S,'clan_head'))h+=p4btn('overthrow','⚔️ Challenge the clan head','Uses 1 energy · win or lose standing',!p4canOverthrow(S).ok);}
  h+='<h3>Council</h3><div class="card muted">'+(p4council(S)?'You attend council meetings. They appear as pop-ups during the year.':'Clan heads, leadership heads and the Kage attend the council.')+'</div>';
  return h+'</div>';
}
function p4refresh(){if(HEADLESS)return;var el=$('p4scr');if(el&&el.classList.contains('on'))el.innerHTML=p4screenHTML();}
function p4open(){if(HEADLESS||!S)return;p4ensure(S);p4css();var el=$('p4scr');if(!el){el=document.createElement('div');el.id='p4scr';document.body.appendChild(el);}el.classList.add('on');el.innerHTML=p4screenHTML();}
function p4close(){var el=$('p4scr');if(el){el.classList.remove('on');el.innerHTML='';}save();render();}
function p4css(){if(document.getElementById('p4css'))return;var st=document.createElement('style');st.id='p4css';st.textContent=
  '#p4scr{display:none;position:fixed;inset:0;z-index:45;background:var(--bg);flex-direction:column;max-width:560px;margin:0 auto;padding-top:env(safe-area-inset-top,0px)}#p4scr.on{display:flex}'+
  '.p4-top{display:flex;align-items:center;justify-content:space-between;padding:8px 8px 8px 14px;border-bottom:1px solid var(--border);flex:none}.p4-top b{font-size:16px}'+
  '.p4-x{background:none;border:0;color:var(--muted);font-size:20px;min-width:44px;min-height:44px}'+
  '.p4-body{flex:1;overflow-y:auto;padding:12px 14px calc(20px + env(safe-area-inset-bottom,0px))}.p4-body .btn,#main .btn[data-p4]{min-height:44px}'+
  '.p4-bar{margin-bottom:6px}.p4-req{margin-top:6px}.p4-anbu{display:flex;gap:12px;align-items:center}.p4-face{width:48px;height:48px;border-radius:50%;background:#f3eff7;display:flex;align-items:center;justify-content:center;font-size:28px;flex:none}'+
  '.p4-masks{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:6px 0 10px}.p4-mask{min-height:52px;border-radius:12px;border:2px solid var(--border);background:#f3eff7;font-size:28px}.p4-mask.on{border-color:var(--accent);box-shadow:0 0 0 2px var(--accent)}'+
  '.p4-lbl{display:block;font-size:12px;color:var(--muted);font-weight:700;text-transform:uppercase;margin:4px 0}.p4-in{width:100%;font-size:16px;padding:11px 12px;border-radius:11px;border:1px solid var(--border);background:var(--card);color:var(--text);margin-bottom:10px;min-height:44px}';
  document.head.appendChild(st);}
if(!HEADLESS&&typeof document!=='undefined'&&document.addEventListener){
  p4css();
  document.addEventListener('click',function(e){
    var t=e.target&&e.target.closest?e.target.closest('[data-p4],[data-p4mask]'):null;if(!t)return;
    if(t.hasAttribute('data-p4mask')){Array.prototype.forEach.call(document.querySelectorAll('.p4-mask'),function(b){b.classList.toggle('on',b===t);});var m=P4_MASKS.filter(function(x){return x.id===t.getAttribute('data-p4mask');})[0],inp=$('p4-cn');if(m&&inp&&(!inp.value||P4_MASKS.some(function(x){return x.n===inp.value;})))inp.value=m.n;return;}
    var a=t.getAttribute('data-p4');if(!S)return;
    if(a==='open')p4open();else if(a==='close')p4close();
    else if(a==='anbu')p4anbuMission();else if(a==='leave'){if(confirm('Leave the ANBU?'))p4leaveAnbu();}
    else if(a==='overthrow')p4overthrow();else if(a==='stepdown'){if(confirm('Step down as Kage?'))p4stepDown();}
    else if(a==='resign'){var ld=p4lead(S);if(ld){p4dropPost(ld);p4refresh();}}
    save();p4refresh();
  });
}
window.politicsYear=politicsYear; window.politicsCard=politicsCard;
window.P4={ensure:p4ensure,year:politicsYear,card:politicsCard,open:p4open,close:p4close,screenHTML:p4screenHTML,canSpJonin:p4canSpJonin,canAnbu:p4canAnbu,canKage:p4canKage,canVote:p4canVote,canOverthrow:p4canOverthrow,
  council:p4council,meeting:p4meeting,election:p4election,anbuMission:p4anbuMission,leaveAnbu:p4leaveAnbu,overthrow:p4overthrow,stepDown:p4stepDown,givePost:p4givePost,pickMask:p4pickMask,ANBU_RANKS:P4_ANBU_RANKS,POSTS:P4_POSTS,MASKS:P4_MASKS};
