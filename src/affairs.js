/* ---------- affairs.js: what the clans of a village have with each other ----------
   Every three years two or three clans of your village get into one concrete thing, and you're the one both sides talk to. One evening a year, texts in affairs-scenes.js (kind `affair`).
   What's left of it is never a number: a favour that can be called in once (you, or your heir), somebody who holds something against you, a trace in the village.
   S.af = {v: village, c:{clan:{n,x,by,t,k}} (who speaks for it; t trust, k: you know what it hides), fav:[{c,w,y,old}], sore:[{c,w,y,old}], pal:['a+b'] (clans that vote together),
     cur:{id,A,B,C,y,l}, done:{id:end}, mk:[{y,t}], y (last one ended), seat:{c,y}, vt:{clan:year}, gen}. */
var AFFAIR=(function(){
  var E=ENGINE,EP=EPISODE,SL=['A','B','C'],PAUSE=3,
    NOT=/^clan_(clanless|otsutsuki|hatake|namikaze|kaguya|yuki|oc|uzumaki|hagoromo)$/,
    M_=['Teruo','Jinpachi','Kiyoshi','Norio','Tadashi','Wataru','Bunta','Hikaru','Susumu','Ryūji','Isamu','Kenta','Masaru','Yasuo','Takumi','Rokurō','Shigeru','Eiji','Hajime','Genta'],F_=['Hatsue','Miyako','Reiko','Setsuko','Tamaki','Akane','Natsumi','Yukie','Chiyoko','Sumire','Kaede','Nobuko','Michiko','Fumiko','Kazue','Masako','Tomoe','Chizuru','Natsuko','Asami'],
    PERS=['proud','serious','fierce','cheerful'],
    WANT={uchiha:'be greeted first in the street, for once',senju:'be more than a name on a statue',hyuga:'never have to explain themselves',nara:'be left in peace, and be proved right',akimichi:'have everybody at one table',yamanaka:'know what’s going on before it goes wrong',aburame:'be asked in, and not only when there are insects',inuzuka:'have a say without having to dress up for it',sarutobi:'hold the village together as they’ve always done',shimura:'have the last word where nobody’s listening',kurama:'be talked about in normal voices',yuhi:'be taken as seriously as the old names',
      sabaku:'keep the wind outside and the family inside',hozuki:'be feared a bit less and paid a bit more',terumi:'have a village one needn’t be ashamed of',hoshigaki:'come home to somebody who isn’t startled',yotsuki:'be the loudest, and be right as well',kamizuru:'be somebody in the village again'},
    HIDE={uchiha:'they keep a list of who greets them and who doesn’t',senju:'there are so few of them left that they set empty places at table',hyuga:'half of the family has never been asked what it thinks',nara:'they’ve got a plan against every clan in the village, in alphabetical order',akimichi:'the pills have killed more of them than any enemy',yamanaka:'they sometimes hear what they weren’t meant to hear, and have to go on smiling',aburame:'they practise small talk with each other, in the evenings',inuzuka:'the dogs lie in the family grave, and the family’s glad of it',sarutobi:'nobody’s ever read the whole of their library, and there’s something missing in it',shimura:'nobody at home asks what their son does at night',kurama:'their children are tested for something that nobody will name',yuhi:'they’ve always been told how pretty their genjutsu is, and they’ve had enough',
      sabaku:'they’re afraid of one of their own children',hozuki:'they can’t cross the desert, any of them, and they’d never say so',terumi:'they burned something down, long ago, and it wasn’t an accident',hoshigaki:'they’re proud of every child that learns to laugh with its mouth shut',yotsuki:'the quiet ones among them hide it',kamizuru:'they still set a place for the ones who didn’t come back from Konoha'},
    WANT_=['be on the list when the great names are read out','keep what their grandparents built','have a grave with a view, all of them, side by side','marry one of their own into a famous house'],
    HIDE_=['their great secret jutsu has been lost for two generations','the founder of the clan was a cook','they only came to the village because of a lost bet','half of the family can’t stand the other half'],
    CARD={well:'Somebody’s carrying two buckets to your door.',chair:'There’s a free chair in the council, and there’s a knock at your door.',loan:'There’s a helmet in the pawnbroker’s window, and you know it.',betrothed:'There are two wedding chests standing in the street, and one of them’s very heavy.',page:'A child’s done a step that belongs to another clan. Everybody saw it.',stones:'Somebody’s scratched a word into a gravestone.',police:'Somebody’s thrown a stone through the window of the new police post.',basket:'A child’s done something at the market that only another clan can do.'},
    ALONE={well:'AA and BB have argued about their well for so long that each side has dug one of its own. They don’t say good morning any more.',chair:'The free chair in the council has been drawn by lot. AA have got it. BB want to see the straw.',loan:'AA have sold their land by the river, to BB. Nobody knows why.',betrothed:'There’s been a wedding between AA and BB. The bride and the groom were very polite to each other.',page:'AA have put a lock on their scroll, and then one on the lock. A child of BB isn’t allowed on the training ground any more.',stones:'Somebody’s scratched a word into the gravestone of BB, and then somebody did the same to the one next to it, which belongs to AA.',police:'There’s a lamp burning all night opposite the gate of BB. It belongs to AA. BB have bought thicker curtains.',basket:'A boy of BB lives with AA now, because of something in his blood. He’s often seen standing at the corner.'},
    // what a child of another clan suddenly does. Clans without a line here have nothing that one could see in three seconds
    SHOW={uchiha:'his eyes are red, with one black comma in each of them',nara:'his shadow gets up without him',akimichi:'his hand’s as big as a door',yamanaka:'he says out loud what the baker’s thinking',aburame:'all the beetles in the street are sitting on his sleeve',inuzuka:'he knows who stood here yesterday, and what they’d had for supper',kurama:'the whole market’s up to its knees in flowers that aren’t there',sabaku:'the sand in the street stands up and looks at him',hozuki:'his arm’s made of water, with a sleeve on it',terumi:'the cobblestones under his feet have gone soft',hoshigaki:'the water in the rain barrel leans over to him',yotsuki:'there are sparks jumping between his fingers',kamizuru:'there are forty bees sitting on his hat'};
  function key(c){return String(c).replace('clan_','');}
  function pick(L,q){return L[Math.floor(E.roll(q)*L.length)];}
  function want(c){return WANT[key(c)]||pick(WANT_,'afw'+c);}
  function hide(c){return HIDE[key(c)]||pick(HIDE_,'afh'+c);}
  function village(){return S&&S.village;}
  function af(){var a=S.af;if(!a||typeof a!=='object'||a.v!==S.village)a=S.af={v:S.village};a.c=a.c||{};a.fav=a.fav||[];a.sore=a.sore||[];a.pal=a.pal||[];a.done=a.done||{};a.mk=a.mk||[];a.vt=a.vt||{};return a;}
  function on(){return !!(S&&S.alive&&S.village&&S.village!=='village_none'&&!bjWS()&&!(S.rogue&&S.rogue.active)&&clans().length>=3);}
  function gone(c){var f=S.ledger&&S.ledger.flags||{},y=curYear();return c==='clan_uchiha'&&(y>=69&&!(f['massacre.occurred']===false||f['massacre.refuge']||f['world.uchiha_accord'])||f['massacre.occurred']===true)||c==='clan_senju'&&y>=48;}
  function clans(){return kpList(S).filter(function(c){return c!==S.clan&&CLAN[c]&&!NOT.test(c)&&!gone(c);});}
  /* who speaks for a clan: somebody of ours. The famous heads stay who they are and don't come to your kitchen */
  function face(c){
    var a=af(),p=a.c[c],y=curYear();if(p&&y-p.by<78)return p;var q='af'+S.village+c+(p?p.n:''),x=E.roll(q+'x')<.5?'m':'f',P=x==='m'?M_:F_,used=Object.keys(a.c).map(function(k){return a.c[k].n;}).concat(String(S.name).split(' ')[0]),j=Math.floor(E.roll(q+'n')*P.length),i=0;
    while(used.indexOf(P[j])>=0&&i++<P.length)j=(j+1)%P.length;
    return a.c[c]={n:P[j],x:x,by:y-34-Math.floor(E.roll(q+'a')*18),t:p?Math.round(50+(p.t-50)/2):50,k:p?p.k:0};}
  function slot(l){var c=af().cur;return c&&c[l]||null;}
  function name(l){var c=slot(l);return c?cname(c):'';}
  function fill(t){return String(t).replace(/AA|BB|CC/g,function(m){return 'the '+name(m.charAt(0));}).replace(/^the /,'The ').replace(/([.!?] )the /g,'$1The ');}
  function trust(c,d){var p=face(c);p.t=clamp(p.t+d,0,100);S.rel[c]=clamp((S.rel[c]||0)+Math.round(d/2),-100,100);return p;}
  function owed(c){return af().fav.filter(function(f){return !c||f.c===c;});}

  /* ---- what comes next ---- */
  function entry(id){return E.list('affair').filter(function(x){return x.id===id;})[0];}
  function next(id){var en=entry(id);return en&&en.data.scenes.filter(function(s){return E.test(s.if,E.plain(id));})[0]||null;}
  function cast(id){ // clans that like you least and most don't matter: it's drawn, the same for the same life
    var a=af(),L=clans(),out=[],q='afc'+id+(a.gen||0);while(out.length<3){var F=!out.length&&ONLY[id]?L.filter(ONLY[id]):L,c=F[Math.floor(E.roll(q+out.length)*F.length)];L=L.filter(function(x){return x!==c;});out.push(c);}
    return {id:id,A:out[0],B:out[1],C:out[2]};}
  var ONLY={police:function(c){return c==='clan_uchiha'&&S.village==='village_konoha'&&curYear()>=32;},basket:function(c){return !!SHOW[key(c)];}}; // affairs in which the first clan can't be just any
  function due(){ // the affair that would begin now
    var a=af(),y=curYear();if(a.cur||a.y!=null&&y-a.y<PAUSE)return null;var L=E.list('affair').map(function(x){return x.id;}).filter(function(i){return !a.done[i]&&!(i==='loan'&&S.village==='village_suna')&&!((i==='stones'||i==='betrothed'||i==='basket')&&y<26)&&(!ONLY[i]||clans().some(ONLY[i]));}); // no field by the river in the desert, and nothing that happened here twenty years ago in a village that's younger
    return L.length?L[Math.floor(E.roll('afn'+(a.gen||0)+Object.keys(a.done).length)*L.length)]:null;}
  function cur(){return S&&S.en&&S.en.af||null;}
  function busy(){var e=S.en;return !!(cur()||e&&(e.ls||e.iv||e.ap||e.ck||e.hs||e.ln||e.wh||e.par||e.trs));}
  function wait(){var c=af().cur;if(TRAIN.away())return 'You’re on the road';if(S.crisis&&S.crisis.active)return 'Something bigger is going on';if(c&&c.l===curYear())return 'It needs time. Come back next year';return '';}
  function plan(raw){if(!on()||!E.manual()||S.age<16||(RANK_IDX[S.rank]||0)<RANK_IDX.genin)return null;E.state();if(af().end)return null;var c=af().cur,id=c?c.id:due(),s=id&&next(id);return s&&(raw||!wait())?{id:id,s:s}:null;}

  /* ---- the engine ---- */
  E.kind('affair',{title:'The clans of your village',icon:'🏘️',order:59.8,fields:{title:'str!',icon:'str',scenes:'scenes!'},scene:{'if':'cond!'},
    scenes:function(en){return en.data.scenes;},skip:function(){return true;},block:function(){return 'comes when you go there';},label:function(m){return m.en.data.title;},
    check:function(en,bad){if(!CARD[en.id]||!ALONE[en.id])bad('title','the affair '+en.id+' has no line for its card, or none for the case that nobody goes');},
    played:function(m,e){var c=e.af,a=af();if(!c)return;back(e,c);if(a.cur)a.cur.l=curYear();}});
  function back(e,c){e.last=c.b.last;e.kind=c.b.kind;e.mood=c.b.mood;e.af=null;if(c.b.cur)e.cur=c.b.cur;if(c.b.off)e.off=c.b.off;}
  SL.forEach(function(l){E.role('clan_'+l.toLowerCase(),function(){return on()&&slot(l)?['clanface:'+slot(l)]:[];});});
  var _ext=EP.EXT.person;EP.EXT.person=function(k,id,mk){
    if(k!=='clanface')return _ext?_ext.apply(this,arguments):null;if(!CLAN[id])return null;var p=face(id);return mk('clanface:'+id,{id:'aff_'+id+'_'+p.n,name:p.n+' '+cname(id),clan:id,age:curYear()-p.by,sex:p.x,pers:PERS[Math.floor(E.roll('afp'+id+p.n)*4)],alive:true},'seat',{bond:p.t});};
  E.condition('friendof',{args:'word',say:function(a){return 'clan '+a[0]+' trusts you';},check:function(a){return SL.indexOf(String(a[0]).toUpperCase())>=0?'':'must be a, b or c';},fn:function(a){var c=on()&&slot(a[0].toUpperCase());return !!c&&face(c).t>=60;}});
  SL.forEach(function(l){
    E.word('clan'+l,{fn:function(){return name(l);}});E.word('want'+l,{fn:function(){return want(slot(l));}});E.word('hide'+l,{fn:function(){return hide(slot(l));}});});
  E.word('showA',{fn:function(){return SHOW[key(slot('A'))]||'he does something that only they can do';}});
  function fx(n,re,help,f){E.effect(n,{check:function(a){return re.test(String(a||''))?'':'must look like '+n+help;},fn:function(a){var m=re.exec(String(a||'')),c=slot(String(m[1]).toUpperCase());return c||n==='villagemark'||n==='affairends'||n==='chairfor'?f(m,c)||'':'';}});}
  fx('clanbond',/^([abc])([+-]\d+)$/,':a+6',function(m,c){var p=trust(c,+m[2]);return p.n+' '+(+m[2]>0?'+':'−')+Math.abs(+m[2]);});
  fx('clanowes',/^([abc])\|(.{3,50})$/,':a|the well',function(m,c){var a=af();a.fav.push({c:c,w:m[2],y:curYear()});trust(c,10);return '🎗️ The '+cname(c)+' owe you a favour';});
  fx('clansore',/^([abc])\|(.{3,50})$/,':b|your broken word',function(m,c){var a=af();a.sore.push({c:c,w:m[2],y:curYear()});a.fav=a.fav.filter(function(f){return f.c!==c;});trust(c,-20);return '🪨 The '+cname(c)+' won’t forget it';});
  fx('clansecret',/^([abc])$/,':a',function(m,c){face(c).k=1;return '🤫 You know what the '+cname(c)+' hide';});
  fx('clanpact',/^([abc])\+([abc])$/,':a+b',function(m,c){var a=af(),d=slot(m[2].toUpperCase()),k=[c,d].sort().join('+');if(d&&a.pal.indexOf(k)<0)a.pal.push(k);return d?'🤝 The '+cname(c)+' and the '+cname(d)+' stand together':'';});
  fx('chairfor',/^([abc]|none)$/,':a',function(m,c){var a=af();a.seat={c:m[1]==='none'?'clanless':c,y:curYear()};return '🪑 '+(m[1]==='none'?'Somebody without a clan has a seat in the council':'The '+cname(c)+' have the chair');});
  fx('villagemark',/^((?:.|\n){10,160})$/,':what stays in the village',function(m){var t=fill(m[1]);af().mk.push({y:curYear(),t:t});return '🏘️ '+t;});
  fx('affairends',/^([a-z]+)$/,':shared',function(m){var a=af(),c=a.cur;if(!c)return '';a.done[c.id]=m[1];a.y=curYear();log('🏘️ '+entry(c.id).data.title+': it’s settled between the '+cname(c.A)+' and the '+cname(c.B)+'.','info');a.end=1;});

  /* two visits before a vote, and what they bring */
  E.condition('askround',{args:'',say:function(){return 'there is time for another visit before the vote';},fn:function(){return on()&&(af().n||0)<2;}});
  E.effect('visited',{check:function(){return '';},fn:function(){var a=af();a.n=(a.n||0)+1;return '';}});
  var WHO={a:1,b:1,c:1,old:'📜 The old ones have listened to you',sold:'🗡️ The soldiers have listened to you',kage:'🍵 Somebody puts in a word for you'};
  E.effect('handwon',{check:function(a){return WHO[a]?'':'must be one of '+Object.keys(WHO).join(', ');},fn:function(k){var c=af().cur;if(!c)return '';c.w=c.w||{};c.w[k]=1;return typeof WHO[k]==='string'?WHO[k]:'✋ '+face(c[k.toUpperCase()]).n+' has given you a hand';}});
  /* the chair: hands, no dice. Every hand can be seen on the button before you decide */
  var FOR={chaira:{a:9,b:-3,old:1,sold:-.5,kage:-.5},chairb:{b:9,a:-3,old:-.5,sold:1,kage:-.5},chairosen:{a:-2,b:-2,old:-2.5,sold:1.5,kage:1}};
  function count(m){
    var a=af(),c=a.cur||{},F=FOR[m],L=[],yes=0,no=0,w=c.w||{},me=S.rank==='kage'?3:cvSeat(S)?2:1;function add(k,n,y){L.push({k:k,w:n,yes:y});if(y)yes+=n;else no+=n;}
    ['a','b','c','old','sold','kage'].forEach(function(k){if(k==='kage'&&S.rank==='kage')return;var l=(F[k]||0)+(w[k]?3:0),q=c[k.toUpperCase()];if(q){l+=(face(q).t-50)/8;if(a.sore.some(function(s){return s.c===q;}))l-=2;if(owed(q).length)l+=1;}add(k,1,l>=.6);});
    add('you',me,true);return {yes:yes,no:no,win:yes>no,L:L};}
  var _vote=E.vote,_known=E.vote.known;E.vote=function(m){return FOR[m]?count(m):_vote.apply(this,arguments);};E.vote.known=function(m){return !!FOR[m]||_known(m);};
  E.word('chairname',{fn:function(){var s=af().seat;return !s||s.c==='clanless'?'Osen':face(s.c).n;}});

  /* ---- the years ---- */
  function year(){
    if(!on()||!S.af&&!plan(1))return;var a=af(),c=cur(),e=S.en;if(c){e.cur=null;back(e,c);}
    a.n=0;if(a.end||a.cur&&a.done[a.cur.id]){a.cur=null;delete a.end;}
    if(!a.cur&&plan(1)){a.w=a.w||curYear();if(curYear()-a.w>=3){a.cur=Object.assign(cast(due()),{y:curYear()});SL.forEach(function(l){face(a.cur[l]);});alone(a.cur.id);}}else a.w=null;
    if(a.cur){var g=SL.filter(function(l){return gone(a.cur[l]);})[0];if(g){lost(g);return;}}
    if(a.cur&&curYear()-(a.cur.l==null?a.cur.y:a.cur.l)>=3)alone(a.cur.id);}
  // one of the clans isn't there any more: nobody of them speaks, and the affair is over
  function lost(l){var a=af(),c=a.cur,o=l==='A'?'B':'A',t='There was something to be settled between the '+name(l)+' and the '+name(o)+'. There’s nobody left to settle it with.';a.mk.push({y:curYear(),t:t});a.done[c.id]='gone';a.y=curYear();a.cur=null;log('🏘️ '+t,'bad');}
  function alone(id){var a=af(),c=a.cur;if(!c)return;var t=fill(ALONE[id]);a.mk.push({y:curYear(),t:t});a.done[id]='alone';a.y=curYear();if(id==='chair')a.seat={c:c.A,y:curYear()};a.cur=null;log('🏘️ '+t,'info');}
  var _ag=ageUp;ageUp=function(){var a=S&&S.age,r=_ag.apply(this,arguments);if(S&&S.alive&&S.age!==a)try{year();}catch(x){if(window.SL_DEBUG)throw x;}return r;};
  /* heirs: favours, grudges and traces stay. What was your parent's is marked as such */
  function carry(o,n){
    if(!o||!o.af||o.af.v!==n.village)return;var a=n.af=JSON.parse(JSON.stringify(o.af));a.gen=(a.gen||0)+1;a.cur=null;a.w=null;a.n=0;delete a.end;a.vt={};
    a.fav.concat(a.sore).forEach(function(f){f.old=f.old||String(o.name).split(' ')[0];});a.fav=a.fav.filter(function(f){return f.c!==n.clan;});Object.keys(a.c).forEach(function(k){a.c[k].t=Math.round(50+(a.c[k].t-50)/2);});a.y=curYear()-1;}
  var _co=continueAs;continueAs=function(){var o=S,r=_co.apply(this,arguments);if(r!==false&&S&&S!==o&&o)try{carry(o,S);save();}catch(x){if(window.SL_DEBUG)throw x;}return r;};try{famAPI.continueAs=continueAs;}catch(x){}

  /* ---- the council: a favour is a vote, a friend is a lean, and the chair is a real one ---- */
  var _tie=cvTie;cvTie=function(m){var r=_tie.apply(this,arguments),a=S.af;if(!a||a.v!==S.village||m.role!=='clan_head'&&!m.af)return r;var c=m.cl;if(a.vt&&a.vt[c]===curYear())r+=200;if((a.sore||[]).some(function(f){return f.c===c;}))r-=8;if((a.fav||[]).some(function(f){return f.c===c;}))r+=6;
    (a.pal||[]).forEach(function(k){k=k.split('+');var o=k[0]===c?k[1]:k[1]===c?k[0]:null;if(o&&a.vt&&a.vt[o]===curYear())r+=30;});return r;};
  var _ens=cvEnsure;cvEnsure=function(){var c=_ens.apply(this,arguments),a=S&&S.af,s=a&&a.v===S.village&&a.seat;if(!c||!s||!Array.isArray(c.m)||c.m.some(function(m){return m.af||m.role==='clan_head'&&m.cl===s.c;}))return c;
    var free=s.c==='clanless',p=free?null:face(s.c);c.m.push({n:free?'Osen':p.n+' '+cname(s.c),role:free?'elder':'clan_head',w:3,f:free?'dove':'clan',op:free?60:p.t,cl:s.c,y:curYear(),af:1});return c;};

  /* ---- the vote for the Kage: clans that stand together, and clans that remember you (village-vote.js asks) ---- */
  function lean(c,me){ // {n, why}: how much a clan leans towards you (me: 1, or 2 when you run but vote for somebody else) or towards whoever you back
    var a=S&&S.af;if(!a||a.v!==S.village||!c||c==='clanless'||c===S.clan||!CLAN[c])return null;var y=curYear();
    if(me!==2&&a.vt[c]===y)return {n:35,why:'their word'};
    if(me!==2&&a.pal.some(function(k){k=k.split('+');var o=k[0]===c?k[1]:k[1]===c?k[0]:null;return o&&a.vt[o]===y;}))return {n:18,why:'their friends stand with you'};
    if(!me)return null;if(a.sore.some(function(s){return s.c===c;}))return {n:-14,why:'an old grudge'};
    if(owed(c).length)return {n:8,why:'they owe you something'};var t=a.c[c]?Math.round((a.c[c].t-50)/5):0;return t?{n:t,why:t>0?'they like you':'they don’t trust you'}:null;}
  function allies(c,d){return !!(S&&S.af&&S.af.v===S.village&&c&&d&&S.af.pal.indexOf([c,d].sort().join('+'))>=0);}

  /* ---- calling in a favour: once ---- */
  var USE={vote:['🗳️ “Your vote in the council, this year.”','They’ll vote as you do this year, whatever it’s about.',function(f){af().vt[f.c]=curYear();}],
    teach:['📜 “Teach me something of yours.”','You spend three weeks with them. They don’t show you everything. But what they do show you, they show you properly.',function(f){gainXP(400+(S.level||1)*12,'the '+cname(f.c));S.tp=(S.tp||0)+2;}],
    gold:['💰 “I need money.”','It’s lying on your doorstep in the morning, in a cloth, without a note.',function(f){S.ryo=(S.ryo||0)+4000+(S.level||1)*120;}],
    men:['🛡️ “Lend me a few of your people.”','A dozen of them are standing in the clan’s yard at dawn, with their own rice.',function(f){khEnsure().power=clamp(khEnsure().power+10,0,100);},function(){return khIsHead();}]};
  function call(i,how){var a=af(),f=a.fav[i],u=USE[how];if(!f||!u||u[3]&&!u[3]())return false;a.fav.splice(i,1);u[2](f);log('🎗️ You call in what the '+cname(f.c)+' owe '+(f.old?f.old:'you')+' for '+f.w+'. '+u[1],'good');save();return u[1];}
  function ask(i){var f=af().fav[i];if(!f)return;stModal('🎗️ The '+cname(f.c)+' owe '+(f.old?f.old:'you'),'For '+f.w+', in the year '+f.y+'. '+(f.old?'“A debt’s a debt,” says '+face(f.c).n+'. “It doesn’t die with people.”':'“Say what you need,” says '+face(f.c).n+'.')+' You can only ask once.',
    Object.keys(USE).filter(function(k){return !USE[k][3]||USE[k][3]();}).map(function(k){return {text:USE[k][0],fn:function(){var t=call(i,k);if(t)stModal('🎗️ The '+cname(f.c)+' keep their word',t,[{text:'Good',fn:function(){}}]);}};}).concat([{text:'Keep it for later',fn:function(){}}]));}

  /* ---- playing ---- */
  function go(){
    if(busy()){toast('You’re in the middle of something.');return false;}var p=plan();if(!p)return false;var a=af();if(!a.cur){a.cur=Object.assign(cast(p.id),{y:curYear()});a.w=null;}a.n=0;SL.forEach(function(l){face(a.cur[l]);});
    var e=E.state(),m=E.moments().filter(function(x){return x.kind==='affair'&&x.en.id===p.id&&x.d.id===p.s.id;})[0],c={id:p.id,s:p.s.id};if(!m)return false;delete e.d[m.k];
    c.b={last:e.last==null?null:e.last,kind:e.kind||null,mood:e.mood||null,cur:e.cur||null,off:e.off||null};e.af=c;e.cur=null;if(!E.start(m.k)){back(e,c);return false;}if(!HEADLESS)E.show();save();return true;}
  function head(c){var y=curYear(),h=D.chars.filter(function(x){return x.clan===c&&x.village===S.village&&/head|leader|patriarch|matriarch/i.test(x.role||'')&&canonAlive(x.id,y)&&charAgeIn(x,y)>=25&&!(S.killed&&S.killed[x.id]!=null);})[0];return h?h.name:'';}
  function row(c){var a=af(),p=a.c[c],f=owed(c),s=a.sore.filter(function(x){return x.c===c;}),h=head(c),pal=a.pal.filter(function(k){return k.split('+').indexOf(c)>=0;}).map(function(k){return cname(k.split('+').filter(function(x){return x!==c;})[0]);});
    return '<div class="af-row"><div><b>'+esc(cname(c))+'</b>'+(h?' <small class="muted">Head: '+esc(h)+'</small>':'')+'</div><small class="muted">'+esc(p.n)+' comes when there’s something to say. '+esc(p.t>=65?'You’re always welcome.':p.t>=55?'They like seeing you.':p.t>=42?'They’re polite.':'They close the shutters.')+' They’d like to '+esc(want(c))+'.'+(p.k?' 🤫 '+esc(hide(c).charAt(0).toUpperCase()+hide(c).slice(1))+'.':'')+(pal.length?' 🤝 Stands with the '+esc(pal.join(' and the '))+'.':'')+(a.vt[c]===curYear()?' 🗳️ They vote with you this year.':'')+(s.length?' 🪨 '+esc(s.map(function(x){return x.w+(x.old?' ('+x.old+')':'');}).join('; '))+'.':'')+'</small></div>'+
      f.map(function(x){return '<button class="btn sec" data-af="call|'+a.fav.indexOf(x)+'">🎗️ They owe '+esc(x.old||'you')+' for '+esc(x.w)+'</button>';}).join('');}
  function html(){
    if(!on()||!E.manual()||S.age<16)return '';var a=af(),p=plan(),r=plan(1),L=Object.keys(a.c).filter(function(c){return c!==S.clan&&CLAN[c]&&!gone(c);});if(!L.length&&!r)return '';
    return '<div class="card" id="af-card"><b>🏘️ The clans of '+esc(vname(S.village))+'</b>'+(a.seat?'<div class="muted">🪑 The free chair in the council belongs to '+(a.seat.c==='clanless'?'Osen, who hasn’t got a clan':'the '+esc(cname(a.seat.c)))+'.</div>':'')+L.map(row).join('')+
      (a.mk.length?'<div class="af-mk">'+a.mk.slice(-4).map(function(m){return '<small class="muted">Year '+m.y+': '+esc(m.t)+'</small>';}).join('')+'</div>':'')+
      (cur()?'<button class="btn" data-af="on">Go on</button>':r?'<button class="btn" data-af="go"'+(p?'':' disabled')+'>'+(a.cur?'See how it’s going':'See what’s going on')+'</button><div class="muted">'+esc(p?(a.cur?r.s.t+'.':CARD[r.id]):wait()+'.')+'</div>':'')+'</div>';}
  var _mc=mnClanHTML;mnClanHTML=function(){return _mc.apply(this,arguments)+html();};
  function click(g){var i=g.split('|');if(i[0]==='go')go();else if(i[0]==='on')E.show();else if(i[0]==='call')ask(+i[1]);if(!modalOn)render();}
  if(!HEADLESS&&document.addEventListener)document.addEventListener('click',function(e){var b=e.target&&e.target.closest&&e.target.closest('[data-af]');if(!b||b.disabled||modalOn)return;click(b.getAttribute('data-af'));});
  E.source('affair',{title:'The clans of your village',cards:function(){
      if(!on()||!E.manual()||S.crisis&&S.crisis.active)return [];if(cur())return [{i:'🏘️',t:entry(cur().id).data.title,d:'You are in the middle of it.',b:'Continue',p:92,g:'af|on'}];var p=plan(),a=S.af;return p?[{i:entry(p.id).data.icon,t:entry(p.id).data.title+(a&&a.cur?': '+p.s.t:''),d:a&&a.cur?'The '+cname(a.cur.A)+' and the '+cname(a.cur.B)+' are waiting for you.':CARD[p.id],b:'Go there',p:a&&a.cur?80:71,g:'af|go'}]:[];},
    rows:function(){if(!on())return [];var p=plan(1);return [{k:'affair',id:p?p.id:'none',t:'The clans of your village',s:p&&!wait()?'now':'wait',r:p?wait()||p.s.id:'nothing open'}];}});
  return {state:af,on:on,plan:plan,go:go,cur:cur,entry:entry,cast:cast,clans:clans,face:face,count:count,FOR:FOR,due:due,want:want,hide:hide,owed:owed,call:call,ask:ask,year:year,alone:alone,carry:carry,html:html,click:click,USE:USE,lean:lean,allies:allies,SHOW:SHOW};
})();
window.AFFAIR=AFFAIR;
