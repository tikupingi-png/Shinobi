/* What the clans of a village have with each other: three affairs, favours, grudges, counted hands, the council, heirs (src/affairs.js).
   node -r ./tools/smoke-shim.js tools/smoke-affairs.js index.html */
'use strict';
const path=require('path'),T=require('./engine-play.js'),c=T.load(path.join(__dirname,'..','index.html'));
const ev=c.__ev,E=c.ENGINE,G=c.ShinobiLife,A=c.AFFAIR,S=()=>G.state();let n=0;c.SL_EN_MANUAL=true;
function ok(x,m){n++;if(!x)throw Error('FAIL: '+m);}
ok(!E.problems().length,'left out: '+E.problems().map(p=>E.say(p)).join('; '));
let N=0;const IDS=['well','chair','loan','betrothed','page','stones','police','basket'];
function life(o={}){G.newLife({name:'Rin'+(++N),sex:N%2?'m':'f',clan:o.clan||'clan_nara',by:(o.y||60)-26,village:o.v||'village_konoha'});
  ev(`(function(){S.age=26;S.rank=${JSON.stringify(o.rank||'jonin')};S.level=60;S.ryo=${o.ryo==null?90000:o.ryo};Object.keys(S.stats).forEach(function(k){S.stats[k]=80;});stS();modalQ=[];modalOn=false;S.crisis=null;S.jin=null;S.partner=null;S.kids=[];p4ensure(S);})()`);
  E.state();if(o.only)IDS.forEach(i=>{if(i!==o.only)A.state().done[i]='x';});return S();}
const next=(k=1)=>{for(let i=0;i<k;i++){ev('S.age++;S.health=100;S.en.last=null');A.year();}};
const seen=new Set(),picked=new Set(),scripts={};
function scene(pick,res,rnd){let g=0,v,out=[];while((v=E.scene())&&g++<60){
    const t=v.x.join(' ')+' '+v.r+' '+v.ch.map(x=>x.t).join(' ');ok(v.ch.length,'no choice in '+v.k+' #'+v.n);ok(v.x.join('').trim(),'no words in '+v.k+' #'+v.n);ok(!/undefined|null|NaN|[{}\[\]]|\bAA\b|\bBB\b|\bCC\b/.test(t),'broken text in '+v.k+' #'+v.n+': '+t);
    seen.add(v.k+'#'+v.n);out.push(t);const sc=scripts[v.k]=c.EPISODE.script(E.moments().by[v.k].d),q=sc.s[v.n].c;
    const L=(pick&&v.ch.find(x=>[].concat(pick).some(p=>x.t.indexOf(p)>=0)))||rnd&&v.ch.find(x=>!picked.has(v.k+'#'+v.n+'#'+x.i))||v.ch[Math.floor((rnd?rnd():0)*v.ch.length)],k=q[L.i];picked.add(v.k+'#'+v.n+'#'+L.i);
    const vote=k.lose&&k.fx.find(f=>/^vote:/.test(f));let want=null;if(vote){const y=A.count(vote.slice(5));ok(L.t.indexOf(y.yes+' hands for it, '+y.no+' against')>0,'the button shows the hands: '+L.t);want=y.win?k.to:k.lose;}
    const r=E.choose(L.i,k.lose&&!vote?(typeof res==='function'?res():res||'win'):undefined);ok(r.ok,'the choice does nothing in '+v.k+' #'+v.n);if(r.r)ok(!/undefined|null|NaN|[{}\[\]]/.test(r.r),'broken answer in '+v.k+': '+r.r);if(want&&!r.end)ok(E.scene().n===want,'the count decides, nothing else');if(r.end)break;}
  ok(!S().en.cur&&!A.cur(),'the scene ends');return out.join(' ');}
function go(id,pick,res,rnd){const p=A.plan();ok(p&&p.id+'.'+p.s.id===id,'expected '+id+', got '+(p?p.id+'.'+p.s.id:'nothing'));ok(A.go(),'it starts');return scene(pick,res,rnd);}
const af=()=>A.state();
/* 1. who is there: real clans of this village, no dead ones, each with one face, one wish, one secret */
life();ok(A.clans().length>=3&&!A.clans().includes('clan_nara'),'other clans, not your own');A.clans().forEach(k=>{const f=A.face(k);ok(f.n&&A.want(k)&&A.hide(k),'a face, a wish, a secret: '+k);ok(ev('curYear()')-f.by>=34,'old enough');});ok(new Set(A.clans().map(k=>A.face(k).n)).size===A.clans().length,'names are not used twice');ok(A.html().indexOf('🤫')<0,'a secret isn’t shown before you’ve heard it');
life({y:80});ok(!A.clans().includes('clan_uchiha')&&!A.clans().includes('clan_senju'),'nobody of a clan that’s gone sits in your kitchen');life({y:60});ok(A.clans().includes('clan_uchiha'),'the Uchiha are there in 60');
{const x=life();x.rank='student';ok(!A.plan(),'not for a student');x.rank='jonin';const v=x.village;x.village='village_none';ok(!A.plan(),'not without a village');x.village=v;}
/* 2. the well, shared: the same thing twice, a third clan, a trace, and then a pause */
life({only:'well'});const w0=JSON.stringify(A.cast('well'));ok(w0===JSON.stringify(A.cast('well')),'the cast isn’t rolled again');go('well.buckets',['Lie down','Make both','And if','One lock']);ok(af().cur&&!af().done.well,'it goes on next year');ok(!A.plan(),'once a year');next();
go('well.night',['Climb down','Come by day','Shall I tell','Put a third','Sit down']);ok(af().done.well==='shared'&&af().pal.length===1&&A.owed(af().cur.C).length===1&&af().c[af().cur.C].k===1&&/one stone.s too big/i.test(af().mk[0].t),'three marks, a pact, a favour, a secret, a trace');ok(/^The .+, the .+ and the .+ draw/.test(af().mk[0].t),'the trace names the clans: '+af().mk[0].t);ok(!A.plan(),'over is over');next();ok(!af().cur&&!A.plan(),'the clans rest');
/* 3. giving it to one side: one owes you, one doesn’t forget it */
life({only:'well'});go('well.buckets',['It belongs to the '+ev("cname('"+A.cast('well').A+"')")]);ok(A.owed(af().cur.A).length===1&&af().sore.some(x=>x.c===af().cur.B),'a favour and a grudge');
/* 4. the chair: hands, seen before, and a real seat in the council */
const chair=(pick,o)=>{life(Object.assign({only:'chair'},o));return go('chair.dent',pick);};
for(const m of Object.keys(A.FOR)){life({only:'chair'});A.go();const t=A.count(m),u=A.count(m);ok(JSON.stringify(t)===JSON.stringify(u)&&t.yes+t.no===t.L.reduce((a,x)=>a+x.w,0),'no dice in '+m);scene(['nobody']);}
chair(['The old ones','Then they','The soldiers','Who would','Go to the council','“For '+'']);
{const x=chair(['Osen, who','Who ought','The soldiers','Roll up','Go to the council','For Osen','Pour']);ok(af().seat&&(af().seat.c==='clanless'||af().seat.c===af().cur.A),'somebody sits there');ok(ev("cvEnsure().m.filter(function(m){return m.af;}).length<=1"),'one new seat at most');}
{let done=0;for(let i=0;i<14&&!done;i++){life({only:'chair'});A.go();const cu=af().cur;A.face(cu.C).t=80;const t=scene(['Osen, who','Who ought','The soldiers','Roll up','Go to the council','For Osen','Pour']);if(af().seat.c==='clanless'){done=1;ok(ev("cvEnsure().m.some(function(m){return m.n==='Osen'&&m.af;})"),'Osen is really in the council');}}ok(done,'Osen can win');}
/* 5. a promise comes back, and breaking it costs */
for(const [p,end] of [['Keep your word','kept'],['Break it','broken'],['Would you share','roof'],['Pay for a dry','paid']]){chair([ 'who hasn’t asked','My word','The old ones','Play a round','Go to the council','“For ']);ok(E.test('promisedc',E.plain('chair')),'promised');next();go('chair.word',[p]);ok(af().done.chair===end,'it ends with '+end+', not '+af().done.chair);const C=af().cur.C;ok(end==='broken'?af().sore.some(x=>x.c===C):A.owed(C).length===1,'the third clan remembers it');}
for(const [q,end] of [['Then my word','kept'],['I can’t do it','broken']]){chair(['who hasn’t asked','My word','The old ones','Play a round','Go to the council','“For ']);next();go('chair.word',['Would you share',q],'lose');ok(af().done.chair===end,'a drawing that drips: '+end);}
chair(['The old ones','Play','The soldiers','Roll up','Go to the council','nobody']);next();go('chair.first',['What do Gen','Leave the page','Read out','Watch']);ok(af().done.chair==='children'&&af().pal.length,'six names decide it');
/* 6. the loan */
life({only:'loan'});{const r=S().ryo;go('loan.window',['nice umbrellas','six thousand']);ok(S().ryo===r-6000,'it’s your money');next();go('loan.graves',['Walk over','Look at']);ok(af().done.loan==='paid','paid');}
life({only:'loan',ryo:0});go('loan.window',['nice umbrellas','only umbrellas','Only umbrellas']);next();go('loan.graves',['Read the names','Tell only','Tear it up']);ok(af().done.loan==='kiku'&&A.owed(af().cur.B).length===1,'Kiku');
life({only:'loan',ryo:0});go('loan.window',['nice umbrellas','talk to','What if they']);next();go('loan.graves',['Stop with','Then come','Pretend']);ok(af().done.loan==='soup'&&af().pal.length===1,'soup, and new shoes');
/* 7. nobody goes: it’s settled without you */
life();next();ok(!af().mk.length,'they wait for a while');next(4);ok(af().mk.length===1&&Object.values(af().done)[0]==='alone','settled without you');life({only:'well'});go('well.buckets',['Settle it']);next(4);ok(af().done.well==='alone','begun and left alone');
/* 8. favours: once, and each does something */
for(const h of ['vote','teach','gold','men']){life({only:'well'});if(h==='men')ev("p4givePost('clan_head');khEnsure();khFac();");const k=A.clans()[0];af().fav.push({c:k,w:'the well',y:60});const b=[S().ryo,S().tp||0,h==='men'?S().ch.power:0,S().xp+S().level*1e6];ok(A.call(0,h),'called in: '+h);ok(!af().fav.length&&!A.call(0,h),'only once');
  ok(h==='gold'?S().ryo>b[0]:h==='teach'?(S().tp||0)>=b[1]:h==='men'?S().ch.power>=b[2]:af().vt[k]===ev('curYear()'),'it does something: '+h);}
life({only:'well'});af().fav.push({c:A.clans()[0],w:'the well',y:60});ok(!A.call(0,'men'),'soldiers only for a head');
{life({only:'well'});ev('cvEnsure()');const m=S().cv.m.find(x=>x.role==='clan_head'&&x.cl!==S().clan&&A.clans().includes(x.cl));c.__m=m;const t=()=>ev('cvTie')(m),a=t();af().sore.push({c:m.cl,w:'x',y:60});ok(t()<a,'a grudge counts in the council');af().sore=[];af().fav.push({c:m.cl,w:'x',y:60});ok(t()>a,'a favour leans');A.call(0,'vote');ok(t()>a+100,'a vote that was called in is a vote');next();ok(Math.abs(t()-a)<1,'for one year');}
/* 9. heirs */
{life({only:'well'});go('well.buckets',['It belongs to the '+ev("cname('"+A.cast('well').A+"')")]);const o=S(),k=af().cur.A,b=af().cur.B,q=JSON.parse(JSON.stringify(o));q.name='Heir Nara';q.af=undefined;q.en=undefined;A.carry(o,q);ok(q.af.fav[0].c===k&&q.af.fav[0].old&&q.af.sore[0].c===b&&q.af.sore[0].old===o.name.split(' ')[0]&&!q.af.cur,'favours and grudges are inherited, by name');ok(o.af.cur,'the parent’s own story isn’t touched');q.village='village_suna';delete q.af;A.carry(o,q);ok(!q.af,'not in another village');}
/* 10. save and reload in the middle, junk in an old save */
{life({only:'loan'});A.go();const k=S().en.cur.k;c.__j=JSON.stringify(S());ev('S=JSON.parse(__j)');ok(E.scene()&&A.cur()&&S().en.cur.k===k,'you come back into the middle of it');scene();ok(af().cur,'and it goes on');S().af={v:S().village,c:null,fav:'x'};S().af.fav=null;ok(A.html()!=null&&A.owed().length===0,'an old save is filled up');}
{life({only:'loan',v:'village_suna',clan:'clan_chikamatsu'});ok(!A.plan(),'no river in Suna');}
/* 11. every village with clans, and many lives through everything */
let r=7;const rnd=()=>(r=(r*16807)%2147483647)/2147483647;
for(const [v,k] of [['village_konoha','clanless'],['village_suna','clan_chikamatsu'],['village_kumo','clan_yotsuki'],['village_kiri','clan_hozuki'],['village_iwa','clan_kamizuru'],['village_konoha','clan_uchiha']]){life({v,clan:k});const p=A.plan();if(A.clans().length<3){ok(!p,'too few clans in '+v);continue;}ok(p,'something’s going on in '+v);}
/* the betrothed: what keeps the peace isn't a wedding */
life({only:'betrothed'});go('betrothed.chest',['front end','going to do','ever read']);next();go('betrothed.feast',['Fetch the frame','One of each']);ok(af().done.betrothed==='table'&&af().pal.length===1,'supper: '+af().done.betrothed);
life({only:'betrothed'});go('betrothed.chest',['front end','going to do','on the cart']);next();{const t=go('betrothed.feast',['Watch the two','Has anybody','Sit down']);ok(/Where is he/.test(t)&&/card from the coast/.test(t)&&!/shall we/.test(t)&&af().done.betrothed==='swapped','Tome and Gosuke');}
life({only:'betrothed'});go('betrothed.chest',['front end','going to do','Nineteen years']);next();{const t=go('betrothed.feast',['Let it take','second door']);ok(/shall we/.test(t)&&!/Where is he/.test(t)&&af().done.betrothed==='married','two front doors');}
/* the page: whoever found Heizō knows the answer */
life({only:'page'});go('page.yard',['see the scroll','Put your nose','second cup']);ok(af().c[af().cur.A].k===1,'you know what they hide');next();{const t=go('page.hearing',['best teacher','Then change','Thursdays']);ok(/stomach ache/.test(t)&&af().done.page==='taught'&&af().pal.length===1,'Thursdays');}
life({only:'page'});go('page.yard',['see the scroll','thief with']);next();{const t=go('page.hearing',['show it once','It’s Thursday','A rule']);ok(/You don’t know the answer/.test(t)&&!/best teacher/.test(t)&&af().done.page==='struck','he gives himself away');}
/* the police are the Uchiha, in Konoha, while they're there; the boy's gift is one you can see */
life({only:'police'});ok(A.plan()&&A.cast('police').A==='clan_uchiha','the police are the Uchiha');go('police.lamp',['What do you do','Swap the two']);next();{const t=go('police.third',['last page','Burn it','Lift your']);ok(/underlined the bowl/.test(t)&&af().done.police==='supper'&&A.owed().length===2,'supper in the street');}
life({only:'police',v:'village_kumo'});ok(!A.plan(),'no such police in Kumo');life({only:'police',clan:'clan_uchiha'});ok(!A.plan(),'your own clan isn’t one of the others');life({only:'police',y:80});ok(!A.plan(),'not when they’re gone');
life({only:'basket'});ok(A.SHOW[A.cast('basket').A.replace('clan_','')],'a gift that one can see');go('basket.street',['Pick up','Ask Botan','settled']);next();{const t=go('basket.night',['You know that','You were a child','to say','Forty-one']);ok(/BOTAN/.test(t)&&af().done.basket==='tuesdays','forty-one');}
/* a clan that's gone doesn't go on arguing */
life({only:'police',y:67});go('police.lamp',['What do you do','only a lamp']);next(1);ok(af().cur,'still there in 68');next(1);ok(!af().cur&&af().done.police==='gone'&&/nobody left/.test(af().mk[0].t)&&!A.plan(),'nobody of a dead clan speaks');
/* the two stones: the third one on the bridge */
life({only:'stones'});go('stones.word',['Look at the word','archive','Hold it']);next();go('stones.night',['Sit down','on the list','Tell them']);next();{const t=go('stones.day',['Nod to','Hold the chair','Go home with']);ok(/shopping|needles/i.test(t)&&af().done.stones==='spoken'&&A.owed(af().cur.C).length===1,'he says it');}
life({only:'stones'});go('stones.word',['Look at the word','Clean the stone']);next();ok(/note under your door/.test(go('stones.night',['Sit down','on the list','keep it to myself'])),'a note');next();go('stones.day',['Nobody ran','same day now']);ok(af().done.stones==='stayed'&&A.owed(af().cur.C).length===2,'no name');
let affairs=0;for(let i=0;i<1280;i++){const id=IDS[i%8];life({only:id,clan:i%5?'clan_nara':'clanless',rank:i%7===0?'genin':i%11===0?'kage':'jonin',v:i%9===3?'village_kumo':'village_konoha',ryo:i%3?90000:100});if(S().clan==='clan_nara'&&S().village==='village_kumo')S().clan='clan_yotsuki';
  if(i%2){A.clans().forEach(k=>{A.face(k).t=30+Math.floor(rnd()*60);});ok(new Set(A.clans().map(k=>A.face(k).n)).size===A.clans().length,'two clans speak with one name, and then no scene starts');}
  if(!A.plan()&&(id==='police'||id==='basket')&&S().village==='village_kumo')continue;
  for(let y=0;y<4&&!af().done[id];y++){if(A.plan()){ok(A.go(),'it starts');scene(null,()=>rnd()<.5?'win':'lose',rnd);}next();}ok(af().done[id]&&af().done[id]!=='alone'&&af().mk.length===1,'every way ends with a trace: '+id);affairs++;ok(!/undefined|NaN|\bAA\b/.test(A.html()),'the page is whole');}
{const miss=[],mc=[];Object.keys(scripts).forEach(k=>Object.keys(scripts[k].s).forEach(s=>{if(!seen.has(k+'#'+s))miss.push(k+'#'+s);scripts[k].s[s].c.forEach((x,i)=>{if(!picked.has(k+'#'+s+'#'+i))mc.push(k+'#'+s+'#'+i);});}));ok(!miss.length,'never seen: '+miss.join(', '));ok(!mc.length,'never taken: '+mc.join(', '));}
/* the vote for the Kage: a grudge, a favour, a word, and friends of friends */
{life({only:'well',rank:'jonin'});S().villageStanding=90;S().rep=90;c.SL_VOTE_MANUAL=true;const [k,o,p]=A.clans();ev('p4canKage=function(){return {ok:true};}');
  const t=ev(`(function(){var t={y:curYear(),K:'Hokage',verb:'died',old:{id:null,n:'Nobody',t:'Hokage'},cands:[{id:null,n:'Isao',t:'Hokage',v:0}]};Vote.begin(t);return t;})()`);
  const mem=(x,role)=>({name:x,role:role||'elder',w:1,clan:x,f:'dove',op:50,roll:[20],trust:10});t.members=[mem(k),mem(o),mem(p),mem('clanless')];
  const stand=()=>c.__ev('Vote.view()').html,line=x=>new RegExp(ev("cname('"+x+"')")+' · '+x+' → <b>([^<]+)</b> <small class="muted">([^<]+)').exec(stand()).slice(1).join('|');
  ev('Vote.view()').choices.find(x=>/Stand as/.test(x.text)).fn();ok(line(k)==='Isao|service record','nobody owes you anything: '+line(k));
  const a=af();a.fav.push({c:k,w:'the well',y:60});a.pal.push([k,o].sort().join('+'));const b=ev('Vote.view()').choices.find(x=>/Call in what/.test(x.text));ok(b,'the favour can be called in');b.fn();ok(!a.fav.length&&!ev('Vote.view()').choices.some(x=>/Call in what/.test(x.text)),'once');
  ok(line(k)==='you|their word'&&line(o)==='you|their friends stand with you'&&/^Isao/.test(line(p)),'their word, and their friends: '+[k,o,p].map(line).join(' / '));
  a.sore.push({c:p,w:'a word',y:60});ok(/an old grudge against you/.test(line(p))&&A.lean(p,1).n<0&&!A.lean(p)&&A.lean(k,2)===null,'a grudge counts against you, not against whom you back');
  ev('Vote.view()').choices.find(x=>/Vote for yourself|Let the council/.test(x.text)).fn();ok(/their word/.test(S().vlead.succ.rows.join()),'the result says why: '+S().vlead.succ.rows.join(' / '));c.SL_VOTE_MANUAL=false;}
life({y:57});ok(ev("cvEnsure().m.every(function(m){var k=m.cid&&m.role!=='clan_head'&&CHAR[m.cid];return !k||m.cl===(k.clan&&CLAN[k.clan]?k.clan:'clanless');})"),'nobody we know sits in the council for somebody else’s clan');
console.log('AFFAIRS_OK '+n+' checks, '+affairs+' whole affairs, '+picked.size+' choices taken');
