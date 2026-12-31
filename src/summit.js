/* ---------- summit.js: five Kage at one table ----------
   A summit is called because of a real quarrel (quarrel.js) that has come to a closed border or an ultimatum. While it's called, the ladder stands still.
   Every Kage has a face, an aim, something they'll never sign, two kinds of arguments that move them and two that shut them up (summit-kage.js), and remembers you.
   What moves them is what you say. There are no dice at the table: the same words to the same people always have the same effect.
   You're there as Kage, envoy, guard or spy: four scripts (summit-scenes.js), one table. In a life that nobody watches it's settled in one line.
   State: S.world.sm = the summit of this year {y,v,me,n,pl,K:{F,A,B,C,L:{v,id,n,lean,…}},deal,say,…}; S.world.sms = [past ones]; S.world.tr = [treaties {v,t:[terms],y,g:[guarantors],lie,…}];
   S.world.sk = {person: {m:[[year,what,who]]}} what a Kage remembers of you; S.world.sp = [promises {id,n,v,t,y}].
   window.SUMMIT = API. */
var SUMMIT=(function(){
'use strict';
var E=ENGINE,BIG=['village_konoha','village_suna','village_kiri','village_iwa','village_kumo'],OT=['F','A','B','C'],TAGS=['proof','truth','people','gold','steel','past','joke','quiet'],GAP=8,LIFE=14,
 MOOD=[[-3,'on the way out'],[-2,'closed'],[-1,'cold'],[0,'listening'],[1,'leaning in'],[2,'with you'],[3,'with you']],
 PLACE=['monastery','ship','fort'],NAT={courier:'road',envoy:'court',child:'watch',scroll:'arms',well:'ground',patrol:'watch',couple:'road',rice:'blood'};
E.kind('term',{order:12,title:'A line in a treaty',icon:'📜',fields:{title:'str!',icon:'str!',x:'str!',price:'str!',fx:'fx'}});
E.kind('seat',{order:13,title:'A Kage at the table',icon:'🪑',fields:{nm:'str',any:'int',x:'str!',likes:'list:str!',hates:'list:str!',aim:'str!',never:'str!',open:'str!',talk:'str!',aimx:'str!',hint:'str!',yes:'map!',no:'map!',shrug:'str!',nope:'str!',out:'str!',sign:'str!',dirt:'str!'},
 check:function(en,bad){var d=en.data;['likes','hates'].forEach(function(k){var m=k==='likes'?d.yes:d.no;(d[k]||[]).forEach(function(t){if(TAGS.indexOf(t)<0)bad(k,'must be one of '+TAGS.join(', '));if(!m||typeof m[t]!=='string')bad(k==='likes'?'yes':'no','needs a line for "'+t+'"');});});
  if((d.likes||[]).some(function(t){return (d.hates||[]).indexOf(t)>=0;}))bad('likes','can’t like and hate the same thing');['aim','never'].forEach(function(k){if(d[k]&&!E.get('term',d[k])&&!E.BATCH('term',d[k]))bad(k,'there is no term "'+d[k]+'"');});}});

function W(){return wdEnsure();}
function cur(){var w=W();return w&&w.sm||null;}
function short(v){return vname(v).replace(/gakure$/,'');}
function up(s){return s.charAt(0).toUpperCase()+s.slice(1);}
function who(v,y){ // who sits in the office of a village, also when history has gone its own way
  var k=null;try{k=kageOf(v,y);}catch(e){}if(k&&k.c&&k.c.name)return {id:CHAR[k.c.id]&&k.c.id!=='player'?k.c.id:null,n:k.c.name};
  var i=EPISODE.hash(v+Math.floor(y/12));return {id:null,n:FOE_L[i%FOE_L.length],sex:i%2?'f':'m'};}
function prof(k){var p=k.id&&E.get('seat',k.id);if(p&&!p.data.any)return p.data;if(k.id==='char_danzo_shimura')return p.data;var L=['hawk','dove','trader','elder'];return E.get('seat',L[EPISODE.hash(k.n)%4]).data;}
function sex(k){return k.id&&CHAR[k.id]?CHAR[k.id].sex:k.sex||'m';}
function nm(k){return prof(k).nm||k.n.replace(/ \(.*/,'').split(' ')[0];}
function say(k,s,sm){var f=sex(k)==='f',P={n:nm(k),he:f?'she':'he',him:f?'her':'him',his:f?'her':'his',himself:f?'herself':'himself',v:short(k.v),victim:sm&&sm.q?sm.q.n:'somebody',spot:sm&&sm.q?sm.q.p:'the ford'};
  return s.replace(/\{(\^?)(\w+)\}/g,function(_,c,w){var t=P[w];if(t==null)throw Error('seat: {'+w+'}');return c?up(t):t;});}
function mem(k){var w=W();w.sk=w.sk||{};var id=k.id||k.v+'|'+k.n;return w.sk[id]=w.sk[id]||{m:[]};}
function recall(k,what){var m=mem(k).m;m.push([curYear(),what,S.name]);if(m.length>6)m.shift();}
var FEEL={threat:-1,lie:-2,broke:-2,black:-2,bought:-1,kept:1,truth:1,burnt:2,saved:2,treaty:1};
var MEMO={
 threat:['{^n} hasn’t forgotten how loud {me} got the last time.','{^n} has put {his} chair where {he} can see {my} hands. It’s because of the last time.'],
 lie:['“Before {me} begins,” says {n}: “I still remember what turned out not to be true.”'],broke:['There’s an old paper in front of {n}. It’s got a promise on it, and {he}’s underlined it.'],
 black:['{^n} looks at you the way one looks at somebody who’s come at night with a folder. That’s because of a night with a folder.'],bought:['“How much is it today?” {n} asks {me} in passing.'],
 kept:['{^n} nods to you. {^me} kept a promise once. People at this table don’t have many memories of that kind.'],truth:['“I’ll listen to that chair,” says {n} and means yours. “It’s told the truth before.”'],
 burnt:['{^n} has kept a place free next to {him}. It’s because of a folder that was burnt. Nobody else knows about it.'],saved:['{^n} has got you to thank for the fact that {he}’s sitting here. {^he}’s told the guards to be polite.'],treaty:['{^n} knows {my} signature. It’s held so far.']};
function feel(k){var m=mem(k).m,s=0;m.forEach(function(x){if(curYear()-x[0]<=40)s+=FEEL[x[1]]||0;});return clamp(s,-2,2);}
function memo(k){var m=mem(k).m,x=m[m.length-1];if(!x)return '';var L=MEMO[x[1]],mine=x[2]===S.name,t=L[EPISODE.hash(k.n+x[0])%L.length];
  return say(k,t.replace(/\{me\}/g,mine?'you':x[2]).replace(/\{\^me\}/g,mine?'You':x[2]).replace(/\{my\}/g,mine?'your':x[2]+'’s'));}

/* ==== who is there ==== */
function seat(v,y){var k=who(v,y);k.v=v;k.lean=0;k.d=0;return k;}
function table(sm){return OT.map(function(s){return sm.K[s];}).filter(Boolean);}
/* the part you play: it depends on the life. Whoever found the proof or calmed things down is sent to talk; masks work in the walls; clan heads and clever people carry words; everybody else stands behind a chair */
function role(q){
  var r=RANK_IDX[S.rank]||0;if(S.rogue&&S.rogue.active||S.age<15)return '';if(S.rank==='kage')return 'kage';if(r<3)return '';
  var L=[],I=S.stats.intelligence||0;
  if(S.anbu||S.arc&&S.arc.f&&S.arc.f.root)L=E.roll('sumask'+curYear())<.7?['spy','guard']:['guard','spy'];
  if(S.age>=18&&(q&&q.mn===S.name&&(q.me||0)>=10||S.posts&&S.posts.indexOf('clan_head')>=0||I>=60&&I>(S.stats.ninjutsu||0)))L.push('envoy');
  if(r>=5||E.roll('sugd'+curYear())<.6)L.push('guard');
  return L.filter(function(x){return !had(x);})[0]||'';}
/* these three are told once in a life. The next time somebody else goes, and only the Kage has to sit there again */
function had(me){var d=E.state().d;return E.moments().some(function(m){return m.kind==='summit'&&m.en.data.role===me&&d[m.k]!=null;});}
function make(v,me){
  var w=W(),y=curYear(),q=QUARREL.all()[v],sm={y:y,v:v,me:me,n:S.name,pl:PLACE[EPISODE.hash(E.seed()+y)%3],K:{},deal:[],say:[],used:[],hand:[],vis:2,rd:0,q:q?{c:q.c,n:q.n,p:q.p,t:q.t,pr:q.pr,s:q.s}:{c:'courier',n:'the courier',p:'the ford',t:'them',pr:0,s:3}},o=BIG.filter(function(x){return x!==v&&x!==S.village;});
  sm.K.F=seat(v,y);sm.K.F.lean=(q&&q.s>=4?-2:-1);['A','B','C'].forEach(function(s,i){if(o[i])sm.K[s]=seat(o[i],y);});
  if(me!=='kage')sm.K.L=seat(S.village,y);
  table(sm).forEach(function(k){var r=w.rel[k.v]||0;k.lean=clamp(k.lean+(me==='kage'?feel(k):0)+(r>=35?1:r<=-60&&k!==sm.K.F?-1:0),-2,2);});
  sm.dirt=['A','B','C'].filter(function(s){return sm.K[s];})[EPISODE.hash(E.seed()+y+'dirt')%3]||'A';
  return sm;}
function start(v,me,by){
  var w=W(),q=QUARREL.all()[v];if(w.sm||!q)return null;var sm=w.sm=make(v,me);sm.by=by||'';q.sm=sm.y;
  if(q.hi)q.hi.push([sm.y,'🪑',(by==='me'?S.name+' called':'The other villages called')+' the five Kage together.']);
  wdLog('🪑 The five Kage are going to meet because of '+q.n+'. '+(by==='me'?'You’ve called them.':up(nm(sm.K.A))+' of '+short(sm.K.A.v)+' has called them.'),'info');return sm;}
/* a summit is worth something because it's rare */
function rested(){var w=W(),L=w.sms||[],l=L[L.length-1];return !w.sm&&(!l||curYear()-l.y>=GAP);}
function able(v){return QUARREL.on()&&BIG.indexOf(v)>=0&&BIG.indexOf(S.village)>=0&&curYear()>=9&&curYear()!==79&&rested();}
function call(v){ // the Kage calls it
  var q=QUARREL.all()[v],w=W();if(!q||q.s<2||S.rank!=='kage'||!able(v))return false;if(!wdUseAP())return false;start(v,'kage','me').y++;return true;}
/* a year later somebody else may be wearing a hat */
function again(sm){var n=make(sm.v,role(QUARREL.all()[sm.v])||'');n.by=sm.by;W().sm=n;return n;}

/* ==== what is said ==== */
function pr(sm){var q=QUARREL.all()[sm.v];if(q&&sm.q)sm.q.pr=q.pr;return sm.q?sm.q.pr:0;}
function has(sm,t){var k=sm.K.F;return sm.used.indexOf(t)<0&&(t==='proof'?pr(sm)>0:t==='favour'?!!(W().fav&&W().fav[sm.v]):true);}
/* what you have to hand in this round: not everything at once, and everything only once. It's different at every summit, but something the one opposite would listen to is always among it */
function hand(sm,t){
  if(!has(sm,t))return false;if(t==='proof'||t==='favour'||t==='quiet')return true;
  var L=['truth','people','gold','steel','past','joke'].filter(function(x){return has(sm,x);}).map(function(x){return [x,EPISODE.hash(x+sm.y+'/'+sm.rd+'/'+(sm.q?sm.q.n:''))%997];}).sort(function(a,b){return a[1]-b[1];}).map(function(x){return x[0];}),likes=prof(sm.K.F).likes,good=L.filter(function(x){return likes.indexOf(x)>=0;})[0],R=L.slice(0,3);
  if(good&&R.indexOf(good)<0)R[2]=good;return R.indexOf(t)>=0;}
function move(k,d){var a=k.lean;k.lean=clamp(k.lean+d,-3,3);k.d=k.lean-a;return k.d;}
function calm(sm){table(sm).forEach(function(k){k.d=0;});sm.say=[];}
function base(sm,k,t){ // what an argument is worth in itself
  var F=k===sm.K.F,c=sm.q?sm.q.t:'them';
  if(t==='proof')return pr(sm)>1?(c==='third'?1:c==='them'?(F?-1:1):0):(c==='them'&&F?0:1);
  if(t==='truth')return c==='us'?1:0;if(t==='steel')return F?-1:0;if(t==='favour')return F?3:0;return 0;}
function argue(sm,t){
  calm(sm);sm.used.push(t);sm.rd++;var L=[];
  table(sm).forEach(function(k){var p=prof(k),d=base(sm,k,t),F=k===sm.K.F,l='shrug';
    if(p.likes.indexOf(t)>=0){d=Math.max(d,0)+(F?2:1);l='yes';}else if(p.hates.indexOf(t)>=0){d=Math.min(d,0)-(F?2:1);l='no';}
    if(t==='steel'&&(sm.used.indexOf('truth')>=0||sm.used.indexOf('people')>=0)&&l!=='yes')d-=1;       // first the tears, then the sword
    if(t==='steel')recall1(sm,k,'threat',l==='no');if(t==='truth'&&l==='yes')recall1(sm,k,'truth',1);
    move(k,d);L.push({k:k,l:l,w:Math.abs(k.d)*2+(l!=='shrug'?1:0)+(F?9:0)});});
  if(t==='truth')sm.told=1;if(t==='favour'){delete W().fav[sm.v];sm.say.push('“I’ve come to get something back,” you say, and {F} knows at once what you mean. Nobody else at the table does. {^F} is silent for a moment. Then {he} nods.'.replace(/\{\^F\}/g,up(nm(sm.K.F))).replace(/\{F\}/g,nm(sm.K.F)).replace('{he}',sex(sm.K.F)==='f'?'she':'he'));L.shift();}
  L.sort(function(a,b){return b.w-a.w;});
  var quiet=L.slice(t==='favour'?1:0).filter(function(x,i){return x.l==='shrug'&&(i||t==='favour')&&x.k.d;});
  L.slice(0,t==='favour'?1:3).forEach(function(x,i){if(i&&x.l==='shrug')return;var p=prof(x.k);sm.say.push(say(x.k,x.l==='yes'?p.yes[t]:x.l==='no'?p.no[t]:p.shrug,sm));});
  [[1,' leans',' lean',' forward to see it better.'],[-1,' looks',' look',' at the table.']].forEach(function(m){var N=quiet.filter(function(x){return x.k.d*m[0]>0;}).map(function(x){return nm(x.k);});
    if(N.length&&sm.say.length<4)sm.say.push(up(N.length>1?N.slice(0,-1).join(', ')+' and '+N[N.length-1]+m[2]:N[0]+m[1])+m[3]);});}
function recall1(sm,k,w,on){if(on&&!sm.iron&&sm.me==='kage')recall(k,w);}
function term(t){return E.get('term',t).data;}
/* somebody gets a line in the paper: whoever wants it is glad, whoever will never sign it says so */
function put(sm,t,by){if(sm.deal.indexOf(t)>=0)return;calm(sm);sm.deal.push(t);table(sm).forEach(function(k){var p=prof(k);
    if(p.aim===t&&k!==by){move(k,k===sm.K.F?2:1);sm.say.push(say(k,'“That one,” says {n}. “Yes. Leave that one in.”'));}
    if(p.never===t){move(k,k===sm.K.F?-3:-2);sm.say.push(say(k,p.nope,sm));}});}
function strike(sm,t){var i=sm.deal.indexOf(t);if(i<0)return;sm.deal.splice(i,1);calm(sm);table(sm).forEach(function(k){var p=prof(k);if(p.never===t){move(k,k===sm.K.F?3:2);sm.say.push(say(k,'{^n} watches how the line is crossed out, and sits down again.'));}if(p.aim===t){move(k,k.pr===t?-3:-1);if(k.pr===t){recall(k,'broke');delete k.pr;sm.say.push(say(k,'“You promised me that,” says {n}. {^he} doesn’t say it loudly.'));}}});}
function offers(sm){var L=[NAT[sm.q?sm.q.c:'courier']].concat(table(sm).map(function(k){return prof(k).aim;}),['road','ground','court']);return L.filter(function(t,i){return t&&L.indexOf(t)===i&&sm.deal.indexOf(t)<0;}).slice(0,4);}

/* ==== the end of it ==== */
function count(sm){var n=0;table(sm).forEach(function(k){if(k!==sm.K.F&&k.lean>=0)n++;});return n;}
function settle(sm){
  if(sm.out)return sm.out;var F=sm.K.F,n=count(sm),o=table(sm).length-1;
  var r=F.lean>=1&&n>=Math.min(2,o)?'treaty':F.lean>=0||F.lean>=-1&&n>=o&&n>1?'thin':F.lean<=-3?'war':'broken';
  if(!sm.deal.length&&r==='treaty')sm.deal.push(NAT[sm.q.c]);
  sm.sig=table(sm).filter(function(k){return r==='treaty'&&(k===F||k.lean>=0)||r==='thin'&&k!==F&&k.lean>=1;}).map(function(k){return k.v;});
  sm.out=r;after(sm);return r;}
function treaties(v){var w=W();if(!Array.isArray(w.tr))w.tr=[];return v?w.tr.filter(function(t){return t.v===v;}):w.tr;}
function outText(sm){return {treaty:'signed a treaty about '+sm.q.n,thin:'agreed to go on talking about '+sm.q.n,broken:'went home without a signature',war:'went home, and somebody slammed the door'}[sm.out];}
function after(sm){
  var w=W(),q=QUARREL.all()[sm.v],y=curYear(),r=sm.out,s=short(sm.v),mine=sm.n===S.name&&sm.me;
  w.sms=w.sms||[];w.sms.push({y:y,v:sm.v,c:sm.q.c,n:sm.q.n,how:r,me:mine||'',nm:mine?S.name:'',t:sm.deal.slice(),g:sm.sig.slice(),k:table(sm).concat(sm.K.L?[sm.K.L]:[]).map(function(k){return k.n;})});if(w.sms.length>12)w.sms.shift();
  if(q){delete q.sm;q.hi=q.hi||[];q.hi.push([y,'🪑','The five Kage '+outText(sm)+'.']);if(mine)q.me=(q.me||0)+(r==='treaty'?16:4),q.mn=S.name;}
  if(r==='treaty'){
    treaties().push({v:sm.v,t:sm.deal.slice(),y:y,g:sm.sig.filter(function(v){return v!==sm.v;}),n:sm.q.n,me:mine||'',nm:S.name,us:sm.q.t==='us'?1:0,lie:sm.lie||sm.q.t==='us'&&sm.q.pr>1&&!sm.told&&mine==='kage'?1:0,k:sm.K.F.id||''});
    if(q)QUARREL.end(sm.v,'treaty',1);w.rel[sm.v]=clamp((w.rel[sm.v]||0)+14,-40,100);sm.sig.forEach(function(v){if(v!==sm.v)w.rel[v]=clamp((w.rel[v]||0)+6,-100,100);});if(mine==='kage')recall(sm.K.F,'treaty');}
  else if(q){if(r==='thin'){q.s=Math.max(1,q.s-(sm.me&&mine?2:1));q.h=q.s>1?(sm.me&&mine?52:68):32;delete w.warn[sm.v];w.rel[sm.v]=clamp((w.rel[sm.v]||0)+5,-60,100);}else{q.s=4;q.mx=4;q.h=r==='war'?104:84;w.warn[sm.v]=y;w.rel[sm.v]=Math.min(w.rel[sm.v]||0,r==='war'?-60:-45);}}
  table(sm).forEach(function(k){if(!k.pr)return;if(sm.deal.indexOf(k.pr)>=0&&r==='treaty')recall(k,'kept');else if(sm.deal.indexOf(k.pr)<0){recall(k,'broke');k.lean--;}else if(mine==='kage'){w.sp=w.sp||[];w.sp.push({id:k.id,v:k.v,n:k.n,t:k.pr,y:y});}});
  var L={treaty:'📜 The five Kage have signed. '+up(short(S.village))+' and '+s+' have got a treaty: '+sm.deal.map(function(t){return term(t).title.toLowerCase();}).join(', ')+'.',thin:'🪑 The five Kage went home with a half-empty page. '+s+' has stepped back from the border, by one step.',broken:'🪑 The five Kage went home without a signature. Nobody unpacked.',war:'🪑 '+up(nm(sm.K.F))+' of '+s+' left the table. The chair is still lying there.'}[r];
  wdLog(L,r==='treaty'||r==='thin'?'good':'bad');
  try{WLEDGER.recordEvent({type:'treaty',year:y,summary:'The five Kage met because of '+sm.q.n+' and '+outText(sm)+'.'+(mine==='kage'?' '+S.name+' spoke for '+short(S.village)+'.':'')});}catch(x){E.err(x,'summit chronicle');}
  if(mine){E.remember('summit',{kage:S.name+' sat at the table of the five Kage.',envoy:S.name+' carried the words from door to door when the five Kage met.',guard:S.name+' stood behind the chair when the five Kage met.',spy:S.name+' was at the summit of the five Kage. It isn’t in any list.'}[sm.me]||S.name+' was there when the five Kage met.');
    if(sm.K.L&&sm.K.L.id)stAddRel(sm.K.L.id,r==='treaty'?8:3);}
  QUARREL.sync();}
/* nobody plays it: the people at the table use the arguments they like themselves */
function auto(sm){
  var k=sm.K.L||{v:S.village,n:S.name,id:null},R=function(s){return E.roll('su'+s+sm.y+sm.v);},T=TAGS.filter(function(t){return has(sm,t);}),p=prof(k),f=prof(sm.K.F);
  if(!sm.K.L)k=null;
  for(var i=0;i<3&&T.length;i++){T.sort(function(a,b){return val(b)-val(a);});var t=T[R('t'+i)<.62?0:Math.floor(R('u'+i)*T.length)];argue(sm,t);T=T.filter(function(x){return x!==t;});}
  function val(t){return (f.likes.indexOf(t)>=0?2:f.hates.indexOf(t)>=0?-2:0)+(k&&p.likes.indexOf(t)>=0?1.5:0);}
  /* without somebody who really wants it, a table like this mostly fails: measured so that a life nobody clicks through stays as warlike as before */
  if(R('c')<.9)table(sm).forEach(function(x){move(x,x===sm.K.F?-2:-1);});
  paper(sm);settle(sm);sm.say=[];sm.done=1;W().sm=null;return sm.out;}
/* what a sensible paper looks like: what the other side wants, unless somebody at the table can't sign it */
function paper(sm){[prof(sm.K.F).aim,NAT[sm.q.c]].forEach(function(t){if(sm.deal.length<2&&!table(sm).some(function(k){return prof(k).never===t;}))put(sm,t);});}

/* ==== every year ==== */
function before(y){
  var w=W(),sm=w.sm;if(sm&&(sm.y<y||sm.n!==S.name)){if(sm.iron){if(!sm.out){stS();S.arc.f.alliance=1;log('🏔️ In the Land of Iron the five Kage put their hands on one table. You heard about it a week later.','info');}}else if(!sm.out){if(sm.n===S.name&&sm.me&&sm.me!=='kage')log('🪑 The five Kage met without you.','info');auto(sm);}w.sm=null;leave();}
  else if(sm&&sm.by==='me'&&QUARREL.all()[sm.v]){sm=again(sm);if(!sm.me||!E.manual())auto(sm);}
  var T=treaties();T.slice().forEach(function(t){
    if(y<=t.y)return;if(y-t.y>=LIFE||wdAtWar(t.v)||t.v===S.village){drop(t);if(y-t.y>=LIFE)wdLog('📜 The treaty with '+short(t.v)+' has run out. Both sides have got used to it.','info');return;}
    w.rel[t.v]=clamp((w.rel[t.v]||0)+3,-100,60);if(S.rank==='kage')t.t.forEach(function(x){var f=term(x).fx;if(f)E.run(f);});
    var p=.012+(t.lie?.05:0)-(t.g.length>1?.006:0)+(y-t.y<3?0:.006);if(E.roll('trb'+t.v+y)<p)break1(t,y);});}
/* a scene that was left lying about till New Year is over: they've gone home */
function leave(){var e=E.state(),c=e&&e.cur;if(c&&E.moments().some(function(m){return m.k===c.k&&m.kind==='summit';})){e.cur=null;e.off=null;e.d[c.k]=curYear();}}
function drop(t){var T=W().tr,i=T.indexOf(t);if(i>=0)T.splice(i,1);}
function break1(t,y){var w=W();drop(t);w.trb={v:t.v,y:y,lie:t.lie,n:t.n,t:t.t[0]};w.rel[t.v]=clamp((w.rel[t.v]||0)-(t.lie?35:20),-100,100);var q=QUARREL.start(t.v,Object.keys(NAT).filter(function(c){return NAT[c]===t.t[0];})[0]);q.s=q.mx=2;q.h=56;
  if(t.lie&&t.k&&CHAR[t.k]&&t.nm===S.name&&t.me==='kage')recall({id:t.k,n:CHAR[t.k].name,v:t.v},'lie');
  wdLog(t.lie?'📜 It’s come out '+(t.us?'who really did it back then':'what somebody kept quiet about at the table')+'. '+short(t.v)+' has sent the treaty back, in two halves.':'📜 Somebody has broken the treaty with '+short(t.v)+'. The paper isn’t worth much this morning.','bad');}
function after1(w,y,cw){
  if(!QUARREL.on())return;if(cw){if(w.sm){var q0=QUARREL.all()[w.sm.v];if(q0)delete q0.sm;w.sm=null;}return;}
  if(w.sm&&!QUARREL.all()[w.sm.v]&&!w.sm.iron){w.sm=null;return;}
  var q=QUARREL.top();if(!q||q.s<3||!able(q.v)||y===q.y||q.s===3&&q.ly===y)return; // a closed border gets a year to think, an ultimatum doesn't have one
  if(E.roll('sucall'+y+q.v)>=(q.s===4?SUMMIT.P[1]:SUMMIT.P[0]))return;
  var sm=start(q.v,role(q));if(!sm.me||!E.manual())auto(sm);}
var _qy=QUARREL.year;QUARREL.year=function(w,y){if(QUARREL.on())before(y);var r=_qy.apply(this,arguments);after1.apply(this,arguments);return r;};

/* ==== a table to practise on: for the inspector, and for tools/engine-play.js ==== */
function practice(me,n){ // n picks the year, the quarrel and the Kage's mood, so that everything can be seen once
  n=n||0;var w=W(),v=BIG.filter(function(x){return x!==S.village;})[n%4];if(me==='iron'){iron1();return;}w.sm=null;Object.keys(QUARREL.all()).forEach(function(x){delete QUARREL.all()[x];});
  var q=QUARREL.start(v,Object.keys(NAT)[n%8]);q.s=3+n%2;q.h=70;q.t=['them','third','us'][n%3];q.pr=(n>>1)%3;w.sm=make(v,me);w.sm.practice=1;
  if(n%5===4){w.fav=w.fav||{};w.fav[v]=1;}if(n%6===5)['burnt','threat','lie','broke','kept','bought','black','saved','truth','treaty'].forEach(function(m,i){if(i===(n/6|0)%10)recall(w.sm.K.F,m);});}

/* ==== the summit of the year 79: the same table, another question. Will five villages that can't stand each other fight side by side? ==== */
function iron1(){
  var w=W(),y=curYear(),o=BIG.filter(function(v){return v!==S.village;}),me=S.rank==='kage',sm=w.sm={y:y,v:'',me:'iron',n:S.name,pl:'fort',K:{},deal:[],say:[],used:[],hand:[],vis:0,rd:0,q:null,iron:1};
  o.sort(function(a,b){var R=['village_kumo','village_iwa','village_kiri','village_suna','village_konoha'];return R.indexOf(a)-R.indexOf(b);});
  OT.forEach(function(s,i){sm.K[s]=seat(o[i],79);});var D={id:'char_danzo_shimura',n:'Danzō Shimura',lean:0,d:0,v:'village_konoha'};
  if(canonAlive(D.id,79)&&WLEDGER.actorStatus(D.id,S,79).available){if(S.village==='village_konoha'){if(!me){sm.D='L';sm.K.L=D;}}else OT.forEach(function(s){if(sm.K[s].v==='village_konoha'){sm.K[s]=D;sm.D=s;}});}
  if(!me&&!sm.K.L)sm.K.L=seat(S.village,79);
  table(sm).forEach(function(k){k.lean=k.id==='char_gaara_kazekage'?1:k.id==='char_a_yotsuki'||k.id==='char_onoki_tsuchikage'?-1:0;});return sm;}
function iron(){if(!E.manual()||!S.village||BIG.indexOf(S.village)<0||W().sm&&!W().sm.iron&&W().sm.y===curYear())return false;iron1();return true;}

/* ==== the table on the screen: five faces, what they think now, and what your last sentence did ==== */
function pic(k){var u=null;try{u=k.id&&window._portraitFor?window._portraitFor(k.id,curYear()):null;}catch(x){}return u?'<img src="'+esc(u)+'" alt="">':(k.n||k.name)&&AVATAR.of({name:k.n||k.name,cid:k.id,sex:k.sex,village:k.v,rank:'kage',age:k.age||50},{cls:'su-av',alt:''})||'<i>'+esc(VILLAGES[k.v].e)+'</i>';}
function mood(k){return MOOD.filter(function(m){return m[0]===k.lean;})[0][1];}
function head(){var sm=cur();if(!sm)return '';return '<div class="su-t">'+table(sm).map(function(k){return '<div class="su-k m'+(k.lean+3)+(k.d>0?' up':k.d<0?' dn':'')+'"><span class="su-p">'+pic(k)+(k.d?'<u>'+(k.d>0?'▲':'▼')+'</u>':'')+'</span><b>'+esc(up(nm(k).replace(/^the /,'')))+'</b><small>'+esc(mood(k))+'</small></div>';}).join('')+'</div>'+
   (sm.deal.length?'<div class="su-d">'+sm.deal.map(function(t){return '<span>'+term(t).icon+' '+esc(term(t).title)+'</span>';}).join('')+'</div>':'');}
/* on the page of the villages: a treaty, a called summit, and the button of the Kage */
var _bar=QUARREL.bar;QUARREL.bar=function(v){
  var h=_bar.apply(this,arguments),w=W(),q=QUARREL.all()[v];
  treaties(v).forEach(function(t){h+='<div class="qu su-b"><b>📜 Treaty of the year '+t.y+'</b>'+t.t.map(function(x){return '<div>'+term(x).icon+' '+esc(E.text(term(x).x.replace('{spot}',spotOf(t)),E.plain()))+'</div>';}).join('')+'<small>'+(t.g.length?'Signed by '+esc(t.g.concat(v).map(short).join(', '))+'. ':'')+'Runs until '+(t.y+LIFE)+'.</small></div>';});
  if(q&&w.sm&&w.sm.v===v&&!w.sm.done)h+='<div class="muted qu-o">🪑 The five Kage are going to meet because of this.</div>';
  else if(q&&q.s>=2&&S.rank==='kage'&&able(v))h+='<div class="wd-b"><button type="button" class="chip actchip" data-wd="sumcall|'+v+'">🪑 Call the five Kage together</button></div>';
  var L=(w.sms||[]).filter(function(x){return x.v===v;}).slice(-1)[0];if(L)h+='<details class="qu-d"><summary>🪑 The summit of the year '+L.y+'</summary><div class="muted">'+esc(L.k.join(', '))+(L.me==='kage'?' and '+esc(L.nm):'')+' '+esc(outText({out:L.how,q:{n:L.n}}))+'.</div></details>';
  return h;};
function spotOf(t){var o=QUARREL.old().filter(function(x){return x.n===t.n;})[0];return o?o.p:'the place';}
var _wa=wdAct;wdAct=function(a,v){if(a==='sumcall'){if(call(v)){save();wdDraw();toast('The letters are on their way.');}return;}return _wa.apply(this,arguments);};
/* while the Kage are travelling, nobody moves, and a treaty makes the next quarrel rarer */
function holds(v){var w=S&&S.world;return !!(w&&w.sm&&w.sm.v===v&&!w.sm.out);}
function calmer(v){return treaties(v).length?.6:1;}

/* ==== the kind of scene ==== */
E.kind('summit',{order:62,title:'The five Kage',icon:'🪑',big:true,pr:4000,fields:{title:'str!',icon:'str',role:'enum:kage|envoy|guard|spy|iron!',scenes:'scenes!'},scenes:function(en){return en.data.scenes;},
 skip:function(m){var sm=S.world&&S.world.sm;return !sm||sm.me!==m.en.data.role;},
 block:function(en){var sm=S.world&&S.world.sm;return !sm?'no summit has been called':sm.done?'it’s over':sm.me!==en.data.role?'you’re there as '+(sm.me||'nobody'):sm.y!==curYear()?'it’s next year':'';},
 enter:function(m){if(!cur()||cur().me!==m.en.data.role)practice(m.en.data.role,Math.floor(E.roll('pr')*48));},head:head,
 played:function(m,e,y,half){var w=W(),sm=w.sm;if(!sm)return;if(sm.iron)w.sm=null;else{if(half&&!sm.out)auto(sm);else if(!sm.out)settle(sm);w.sm=null;}},
 label:function(m){return m.en.data.title;}});

/* ==== words, conditions and effects of the scripts ==== */
var SEATS=['F','A','B','C','L','X'];
/* the table; without a summit an imagined one, so that a word never falls over */
function now(){return cur()||make(BIG.filter(function(v){return v!==S.village;})[0],'kage');}
function K(s){var sm=now(),k=sm.K[s==='X'?sm.x||'A':s==='D'?sm.dirt:s];return k||sm.K.A||sm.K.F;}
function isSeat(a){return /^(F|A|B|C|L|X|D)$/.test(a)?'':'must be one of F A B C L X D';}
E.word('seat',{check:function(a){return /^(F|A|B|C|L|X|D)(\.(he|him|his|himself|v|title|addr))?$/.test(a)?'':'must look like {seat:F} or {seat:F.his}';},fn:function(a){var p=a.split('.'),k=K(p[0]);return p[1]==='addr'?(/^the /.test(nm(k))?VILLAGES[k.v].kage:nm(k)):p[1]==='title'?'the '+VILLAGES[k.v].kage:say(k,'{'+(p[1]||'n')+'}');}});
var LINES={look:'x',opens:'open',talks:'talk',wants:'aimx',hint:'hint',never:'nope',leaves:'out',signs:'sign',dirt:'dirt'};
Object.keys(LINES).forEach(function(w){E.word(w,{check:isSeat,fn:function(a){var k=K(a);return say(k,prof(k)[LINES[w]],now());}});});
E.word('memo',{check:isSeat,fn:function(a){return memo(K(a));}});
E.word('heard',{args:'int',fn:function(a){return now()&&now().say[a-1]||'';}});
E.word('proofline',{fn:function(){var sm=now(),q=QUARREL.all()[sm.v]||sm.q;return QUARREL.shows(q,sm.v);}});
E.word('term',{check:function(a){return !a||/^\d$/.test(a)?'':isSeat(a);},fn:function(a){var sm=now(),t=/^\d$/.test(a||'')?offers(sm)[a-1]:prof(K(a||'X')).aim;return t?term(t).title:'';}});
E.word('termx',{args:'int',fn:function(a,C){var t=offers(now())[a-1];return t?E.text(term(t).x,C):'';}});
E.word('price',{args:'int',fn:function(a){var t=offers(now())[a-1];return t?term(t).price:'';}});
E.word('deal',{fn:function(){var L=now().deal.map(function(t){return term(t).title.toLowerCase();});return L.length>1?L.slice(0,-1).join(', ')+' and '+L[L.length-1]:L[0]||'nothing yet';}});
var NOPE=['{^n} puts the pen back.','{^n} reads it to the end, turns it over, and finds nothing on the back, either.','“Not like that,” says {n}. It doesn’t sound angry. It sounds tired.','{^n} leaves the line empty and draws a small dot at the end of it. For later, perhaps.','{^n} hands the pen on.','“I’d have to explain that at home,” says {n}, “and I can’t.”'];
E.word('undersign',{args:'word',check:isSeat,fn:function(a){var sm=now(),k=K(a);if(!sm.K[a])return '';return say(k,sm.sig&&sm.sig.indexOf(k.v)>=0?prof(k).sign:sm.out==='war'&&a==='F'||k.lean<=-2?prof(k).out:NOPE[EPISODE.hash(nm(k)+sm.y)%NOPE.length],sm);}});
E.word('site',{fn:function(){return {monastery:'the monastery above the snow line',ship:'the ship between the islands',fort:'the old samurai fort'}[now().pl];}});
var cn=function(n,o){E.condition(n,o);};
cn('site',{args:'word',say:function(a){return 'the summit is at the '+a[0];},fn:function(a){return !!cur()&&cur().pl===a[0];}});
cn('nightwalk',{say:function(){return 'there’s time for another visit tonight';},fn:function(){return !!cur()&&cur().vis>0;}});
cn('unseen',{check:function(a){return isSeat(a[0]);},say:function(a){return 'you haven’t been to seat '+a[0];},fn:function(a){var sm=cur(),k=sm&&sm.K[a[0]];return !!k&&!k.seen;}});
cn('say',{args:'word',check:function(a){return TAGS.concat('favour').indexOf(a[0])>=0?'':'no such argument: '+a[0];},say:function(a){return 'you can still use: '+a[0];},fn:function(a){return !!cur()&&hand(cur(),a[0]);}});
cn('lean',{check:function(a){return isSeat(a[0])||(/^m?\d$/.test(a[1]||'')?'':'needs a number after the seat');},say:function(a){return 'seat '+a[0]+' is at '+a[1]+' or better';},fn:function(a){var k=cur()&&cur().K[a[0]];return !!k&&k.lean>=E.num(a[1]);}});
cn('offer',{args:'int',say:function(){return 'there’s another line to offer';},fn:function(a){var sm=cur();return !!sm&&sm.deal.length<3&&!!offers(sm)[+a[0]-1];}});
cn('dealt',{say:function(){return 'something is in the paper';},fn:function(){return !!cur()&&cur().deal.length>0;}});
cn('heard',{args:'int',say:function(){return 'somebody answered';},fn:function(a){return !!cur()&&!!cur().say[+a[0]-1];}});
cn('remembers',{check:function(a){return isSeat(a[0]);},say:function(){return 'this Kage remembers you';},fn:function(a){var k=cur()&&cur().K[a[0]];return !!k&&mem(k).m.length>0;}});
cn('came',{args:'word',check:function(a){return /^(treaty|thin|broken|war)$/.test(a[0])?'':'must be treaty, thin, broken or war';},say:function(a){return 'the summit ended: '+a[0];},fn:function(a){return !!cur()&&cur().out===a[0];}});
cn('trouble',{args:'word',check:function(a){return /^(coin|knife|walk|bridge)$/.test(a[0])?'':'must be coin, knife, walk or bridge';},say:function(a){return 'what goes wrong: '+a[0];},fn:function(a){return !!cur()&&trouble(cur())===a[0];}});
var FACT={danzo:function(m){return m.D&&!(S.ledger&&S.ledger.flags&&S.ledger.flags['cliff.played']&&!S.ledger.flags['cliff.danzo_eye']);},danzo_here:function(m){return m.D;},bought:function(m){return m.bought;},folder:function(m){return m.dirt;},lie:function(m){return m.lie;},talking:function(m){return m.out==='treaty'||m.out==='thin';}};
cn('facts',{args:'word',check:function(a){return FACT[a[0]]?'':'must be one of '+Object.keys(FACT).join(', ');},say:function(a){return 'at the summit: '+a[0];},fn:function(a){return !!cur()&&!!FACT[a[0]](cur());}});
cn('treaty',{args:'word?',say:function(a){return 'your village has got a treaty'+(a[0]?' about '+a[0]:'');},fn:function(a){return QUARREL.on()&&treaties().some(function(t){return curYear()>t.y&&(!a[0]||t.t.indexOf(a[0])>=0);});}});
cn('tornup',{say:function(){return 'a treaty was broken lately';},fn:function(){var b=QUARREL.on()&&W().trb;return !!b&&curYear()-b.y<=1;}});
cn('owing',{say:function(){return 'you promised a Kage something, and it never got into a paper';},fn:function(){var L=QUARREL.on()&&W().sp;return !!L&&L.some(function(p){return curYear()-p.y>=1&&curYear()-p.y<9;});}});
/* what goes wrong is something you did, or something that was in the quarrel all along */
function trouble(sm){if(sm.tr)return sm.tr;var q=sm.q||{};return sm.tr=sm.bought||sm.black?'coin':q.t==='third'?'knife':sm.K.F.lean<=0?'walk':'bridge';}
var fx=function(n,o){E.effect(n,o);};
fx('visit',{check:isSeat,fn:function(a){var sm=cur();if(a==='D')a=sm.dirt;sm.x=a;sm.K[a].seen=1;sm.vis--;calm(sm);return '';}});
fx('argue',{check:function(a){return TAGS.concat('favour','own').indexOf(a)>=0?'':'no such argument: '+a;},fn:function(a){var sm=cur();if(a==='own'){var p=prof(sm.K.L||sm.K.A);a=p.likes.filter(function(t){return has(sm,t);})[0]||'quiet';sm.lt=a;}argue(sm,a);return '';}});
fx('sway',{check:function(a){return /^(F|A|B|C|L|X|D|all)[+-]\d$/.test(a)?'':'must look like sway:F+1 or sway:all-1';},fn:function(a){var sm=cur(),s=a.slice(0,-2),n=+a.slice(-2);calm(sm);if(s==='all')table(sm).forEach(function(k){move(k,n);});else move(K(s),n);return '';}});
fx('grant',{check:isSeat,fn:function(a){var sm=cur(),k=K(a),t=prof(k).aim;put(sm,t,k);move(k,k===sm.K.F?2:2);k.pr=t;return '📜 '+term(t).title;}});
fx('offer',{args:'int',fn:function(a){var sm=cur(),t=offers(sm)[a-1];if(!t)return '';put(sm,t);return '📜 '+term(t).title;}});
fx('strike',{fn:function(){var sm=cur(),t=sm.deal.filter(function(t){return prof(sm.K.F).never===t;})[0]||sm.deal[sm.deal.length-1];strike(sm,t);return '✒️ Crossed out: '+term(t).title;}});
fx('bribe',{fn:function(){var sm=cur(),k=K('X'),p=prof(k),n=Math.min(S.ryo,sm.me==='kage'?6000:1500);S.ryo-=n;calm(sm);if(p.likes.indexOf('gold')>=0||p.hates.indexOf('gold')<0&&EPISODE.hash(k.n+'purse')%2){move(k,2);sm.bought=sm.x;k.bt=1;recall(k,'bought');sm.say=[say(k,'The purse stays on the table. When you look again, there’s a cloth over it. “I didn’t see that,” says {n}. “You didn’t, either.”')];}
  else{move(k,-2);recall(k,'bought');sm.say=[p.no.gold?say(k,p.no.gold,sm):say(k,'{^n} pushes the purse back with one finger, very slowly, all the way across the table.')];}return '💰 -'+fmt(n)+' ryō';}});
fx('folder',{check:function(a){return /^(use|burn)$/.test(a)?'':'must be folder:use or folder:burn';},fn:function(a){var sm=cur(),k=K('X');calm(sm);if(a==='burn'){move(k,2);recall(k,'burnt');}else{k.lean=1;k.d=1;sm.black=sm.x;recall(k,'black');}delete sm.dirt;return '';}});
fx('turn',{fn:function(){calm(cur());return '';}});
fx('paper',{fn:function(){paper(cur());return '';}});
fx('settle',{fn:function(){var sm=cur();settle(sm);return {treaty:'📜 A treaty',thin:'🪑 Half a page',broken:'🪑 No signature',war:'🪑 An empty chair'}[sm.out];}});
fx('hush',{fn:function(){cur().lie=1;return '';}});
fx('blame',{fn:function(){cur().told=1;return '';}});
fx('foil',{check:function(a){return /^(all|F|L)$/.test(a)?'':'must be all, F or L';},fn:function(a){var sm=cur();calm(sm);table(sm).forEach(function(k){if(a==='all'||sm.K[a]===k){move(k,1);if(!sm.iron)recall(k,'saved');}});return '';}});
fx('escapes',{fn:function(){var sm=cur();if(sm.D)delete sm.K[sm.D];return '';}});
fx('allied',{fn:function(){stS();var sm=cur(),T=table(sm),n=T.filter(function(k){return k.lean>=1;}).length;sm.won=n>=T.length-1?1:0;sm.out=sm.won?'treaty':'thin';if(sm.won){S.arc.f.alliance=1;S.rep+=15;log('🏔️ The Allied Shinobi Forces are born.','good');}else{S.rep+=4;log('🏔️ The five Kage go home without an answer. Madara gives it to them a few weeks later: he declares war on everybody at once. After that they sign.','info');S.arc.f.alliance=1;}return sm.won?'⭐ +15':'⭐ +4';}});
fx('honour',{fn:function(){var w=W(),p=(w.sp||[]).shift();if(p){recall({id:p.id,n:p.n,v:p.v},'kept');w.rel[p.v]=clamp((w.rel[p.v]||0)+12,-100,100);}return '🤝 A promise kept';}});
fx('renege',{fn:function(){var w=W(),p=(w.sp||[]).shift();if(p){recall({id:p.id,n:p.n,v:p.v},'broke');w.rel[p.v]=clamp((w.rel[p.v]||0)-15,-100,100);}return '';}});
E.word('debtor',{fn:function(){var p=(W().sp||[])[0];return p?p.n.replace(/ \(.*/,''):'Mei Terumī';}});
E.word('debt',{fn:function(){var p=(W().sp||[])[0];return p?term(p.t).title.toLowerCase():'the open road';}});
E.word('partnerv',{fn:function(){var T=treaties(),t=T[T.length-1],b=W().trb;return short(t?t.v:b?b.v:BIG.filter(function(v){return v!==S.village;})[0]);}});

return {P:[.22,.4],BIG:BIG,TAGS:TAGS,NAT:NAT,GAP:GAP,LIFE:LIFE,cur:cur,make:make,start:start,call:call,able:able,role:role,auto:auto,argue:argue,put:put,strike:strike,offers:offers,settle:settle,trouble:trouble,treaties:treaties,prof:prof,name:nm,line:say,who:who,seat:seat,table:table,recall:recall,memo:memo,feel:feel,holds:holds,calmer:calmer,practice:practice,iron:iron,head:head,before:before,hand:hand,breakup:break1};})();
window.SUMMIT=SUMMIT;
