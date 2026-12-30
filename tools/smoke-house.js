/* Who decides in your clan: the four voices, counted votes, war, division, heirs (src/house.js).
   node -r ./tools/smoke-shim.js tools/smoke-house.js */
'use strict';
const path=require('path'),T=require('./engine-play.js'),c=T.load(path.join(__dirname,'..','index.html'));
const ev=c.__ev,E=c.ENGINE,G=c.ShinobiLife,H=c.HOUSE,S=()=>G.state();let n=0;c.SL_EN_MANUAL=true;
function ok(x,m){n++;if(!x)throw Error('FAIL: '+m);}
ok(!E.problems().length,'left out: '+E.problems().map(p=>E.say(p)).join('; '));
let N=0;
function life(o={}){G.newLife({name:'Rin'+(++N),sex:N%2?'m':'f',clan:o.clan||'clan_nara',by:(o.y||60)-26,village:o.v||'village_konoha'});
  ev(`(function(){S.age=26;S.rank='jonin';S.level=60;S.ryo=9000;S.clanStanding=60;Object.keys(S.stats).forEach(function(k){S.stats[k]=80;});stS();modalQ=[];modalOn=false;S.crisis=null;S.jin=null;S.partner=null;S.kids=[];p4ensure(S);if(${!!o.head}){p4givePost('clan_head');khEnsure();khFac();}})()`);
  E.state();(o.said||[]).forEach(f=>S().en.f['table.said'+f]=ev('curYear()')-3);return S();}
const next=(k=2)=>{for(let i=0;i<k;i++){ev('S.age++;S.health=100;S.en.last=null');H.year();}};
const seen=new Set(),scripts={};
function scene(pick,res,rnd){let g=0,v,out=[];while((v=E.scene())&&g++<60){
    const t=v.x.join(' ')+' '+v.r+' '+v.ch.map(x=>x.t).join(' ');ok(v.ch.length,'no choice in '+v.k+' #'+v.n);ok(v.x.join('').trim(),'no words in '+v.k+' #'+v.n);ok(!/undefined|null|NaN|[{}\[\]]/.test(t),'broken text in '+v.k+' #'+v.n+': '+t);
    seen.add(v.k+'#'+v.n);out.push(t);const sc=scripts[v.k]=c.EPISODE.script(E.moments().by[v.k].d),q=sc.s[v.n].c;
    const L=(pick&&v.ch.find(x=>[].concat(pick).some(p=>x.t.indexOf(p)>=0)))||v.ch[Math.floor((rnd?rnd():0)*v.ch.length)],k=q[L.i],vote=k.lose&&k.fx.find(f=>/^vote:/.test(f));let want=null;
    if(vote){const y=H.tally(vote.slice(5));ok(L.t.indexOf(y.yes+' hands for it, '+y.no+' against')>0,'the button shows the hands: '+L.t);want=y.win?k.to:k.lose;}
    const r=E.choose(L.i,k.lose&&!vote?(typeof res==='function'?res():res||'win'):undefined);ok(r.ok,'the choice does nothing in '+v.k+' #'+v.n);if(r.r)ok(!/undefined|null|NaN|[{}\[\]]/.test(r.r),'broken answer in '+v.k+': '+r.r);if(want&&!r.end)ok(E.scene().n===want,'the count decides, nothing else');if(r.end)break;}
  ok(!S().en.cur&&!H.cur(),'the scene ends');return out.join(' ');}
function go(id,pick,res,rnd){const p=H.plan();ok(p&&p.id+'.'+p.s.id===id,'expected '+id+', got '+(p?p.id+'.'+p.s.id:'nothing'));ok(H.go(),'it starts');return scene(pick,res,rnd);}
const hs=()=>H.state(),grudge=(a,b)=>hs().g.some(x=>x.a===a&&x.b===b);
/* 1. four people */
life();ok(H.KEYS.every(k=>hs().v[k].n)&&new Set(H.KEYS.map(k=>hs().v[k].n)).size===4,'four different names');go('table.seat',['Sit down next to '+hs().v.br.n,'Change places','Lift the floor']);ok(hs().v.br.t>60&&hs().v.main.t<50,'the plum tree has two sides');ok(!H.plan(),'not every year');next(1);ok(!H.plan(),'one quiet year');next(1);ok(H.plan().s.id==='scroll','then the scroll room');ok(/Who decides/.test(H.html())&&!/undefined|null/.test(H.html()),'the card');
/* 2. the count: every input moves it, and it is the same twice */
life({said:['seat']});const sum=m=>{const t=H.tally(m);ok(t.yes+t.no===t.L.reduce((a,x)=>a+x.w,0),'every hand is counted once');return t;};Object.keys(H.MATTERS).forEach(m=>{const a=JSON.stringify(sum(m));ok(a===JSON.stringify(H.tally(m)),'no dice in '+m);});
{const l=(m,k)=>H.tally(m).lean[k];let a=l('me','br');hs().g.push({a:'br',b:'you',w:'x',y:60});ok(l('me','br')<a,'a grudge costs');hs().g[0].old=1;const half=l('me','br');ok(half<a,'an inherited grudge costs less');hs().g=[];hs().f.br=1;ok(l('me','br')>a,'a promise counts');hs().f={};hs().law='shut';ok(l('me','br')<a&&l('me','el')>H.tally('me').lean.el-1,'shut scrolls cost the branch’s hand');hs().law='open';ok(l('me','br')>a,'open scrolls win it');hs().law=null;
 const w=H.tally('match').L.length;S().rel.clan_akimichi=60;hs().wed.push({c:'clan_akimichi',y:60});ok(H.tally('match').L.length===w+1&&H.tally('match').L.some(x=>x.k==='clan_akimichi'&&x.yes),'a marriage brings a hand');hs().wed=[];hs().split={r:'br',n:'x',who:'y',y:60};ok(!H.tally('me').L.some(x=>x.k==='br'),'who has left has no vote');hs().split=null;hs().p=['br+main'];ok(l('eldest','br')>-6,'friends pull');}
/* 3. who may read */
const all=(d,k)=>(k||H.KEYS).forEach(x=>hs().v[x].t=clampT(50+d));function clampT(x){return Math.max(0,Math.min(100,x));}
life({said:['seat']});all(45);go('table.scroll',['Into the hall','Raise your hand','Go with her']);ok(hs().law==='open'&&!S().ch.locked&&grudge('main','br'),'open, and the main family minds');ok(ev("mbShelf()").length>ev("MB_SHELF[0]").length,'a new shelf in the library');
life({said:['seat']});all(-45);S().pol.mf=false;go('table.scroll',['Into the hall','Raise your hand','Teach her']);ok(hs().law==='shut'&&S().ch.locked&&grudge('br','main'),'shut, and the branch minds');ev("mbS().rk=1");ok(ev('mbShelf()')===ev('MB_SHELF[0]'),'one shelf less for the branch');
/* 4. the marriage */
life({said:['seat','scroll']});all(40);go('table.match',['Eat','Into the hall','Raise your hand','Dance']);const ic=hs().ic;ok(H.inlaws().includes(ic)&&S().rel[ic]>=25,'in-laws with a hand');next(9);
life({said:['seat','scroll']});go('table.match',['Akio','bees','What would you like','Into the hall','Trade','Eat honey']);ok(H.inlaws().length===1,'bees are a treaty too');
life({said:['seat','scroll']});all(-45);go('table.match',['Eat','Into the hall','Raise your hand','bad year']);ok(!H.inlaws().length&&S().rel[hs().ic]<=0,'no cushion for them');
/* 5. the stone */
life({said:['seat','scroll','match']});hs().g.push({a:'br',b:'main',w:'the white window',y:58});go('table.field',[hs().v.el.n+', whose',"Fill",'The day','Look at '+hs().v.el.n,'Carry on'],'win');ok(!grudge('br')&&hs().p.includes('el+br'),'the drum ends a grudge');
/* 6. who comes after: a clan without a famous head, and one with */
const said=['seat','scroll','match','field'];
life({said,clan:'clan_aburame',y:20});all(40);const famous=E.test('oldhead',E.plain('table'));go('table.chair',['To the vote','I do','Thank','Who isn']);ok(famous?hs().nx.k==='you':ev('khIsHead()'),'they voted for you');next(3);ok(ev('khIsHead()'),'you lead them');
life({said,y:60});ok(E.test('oldhead',E.plain('table')),'the Nara have a famous head');all(40);go('table.chair',['To the vote','I do']);ok(!ev('khIsHead()')&&hs().nx.k==='you','he stays for three years');next(2);ok(!ev('khIsHead()'),'not yet');next(1);ok(ev('khIsHead()')&&!hs().nx,'then you');
life({said,y:20,clan:'clan_aburame'});all(30,['br','yt','el']);hs().v.main.t=20;go('table.chair',['To the vote','for '+hs().v.br.n]);if(!E.test('oldhead',E.plain('table')))ok(H.headName().startsWith(hs().v.br.n),'the branch leads: '+H.headName());ok(hs().hn.k==='br','chosen');
life({said});S().clanStanding=20;ok(!/“I do/.test(go('table.chair',['To the vote','for '+hs().v.main.n])),'nobody lets a stranger stand');
/* 7. your own heir */
const kid=()=>ev("(function(){var k={id:uid('k'),name:'Aki Nara',clan:S.clan,blood:{},eligible:{},age:19,alive:true,stats:{},traits:[],talents:[],destiny:{},nature:'fire',rel:60,born:S.age-19,from:[S.name,'x'],sex:'f',lv:20,pot:1,jutsu:[],xp:0,rank:'chunin'};k.blood[S.clan]=100;STATS.forEach(function(s){k.stats[s]=50;});var node='n_'+uid();k.node=node;S.tree[node]={id:node,name:k.name,clan:S.clan,gen:(S.gen||1)+1,parents:[S.myNode],spouse:null,kids:[],alive:true,age:19};S.tree[S.myNode].kids.push(node);S.kids.push(k);return k.id;})()");
const heir=id=>{ev(`S.alive=false;modalQ=[];modalOn=false;continueAs('${id}')`);ev('S.alive=true;modalQ=[];modalOn=false');};
life({said,head:1});let id=kid();all(40);go('table.cradle',['Into the hall','Aki. Who','Beckon']);ok(S().ch.heir===id,'Aki is the heir');hs().g.push({a:'br',b:'you',w:'the white window',y:60});hs().v.yt.t=90;hs().f.main=1;hs().p=['br+yt'];hs().split={r:'br',who:'x',n:'the River Nara',y:58};const names=H.KEYS.map(k=>hs().v[k].n).join();heir(id);
ok(ev('khIsHead()'),'Aki leads');ok(H.KEYS.map(k=>hs().v[k].n).join()===names,'the same four people');ok(hs().g.find(g=>g.w==='the white window').old&&hs().f.main==='old'&&hs().p[0]==='br+yt'&&hs().split.n==='the River Nara','grudge, promise, friends and division are inherited');ok(hs().v.yt.t===70,'half of the trust');ok(!S().en.f['table.saidcradle']&&S().en.f['table.saidfield'],'the next question about an heir comes again');
ev('S.age=26;S.rank="jonin"');next(2);ok(/vote about blood/.test(go('later.blame',['Come in','What would you like','I’ll say it'])),'she says what it was about');ok(!hs().g.some(g=>g.old),'put right');next();go('later.owed',['Keep the promise','What was']);ok(!hs().f.main,'the word is kept');next();all(40);const m0=S().ch.mem;go('later.roof',['Throw it back','You tell me','Then they’ll come'],'win');ok(!hs().split&&S().ch.mem>m0,'one clan again');
life({said,head:1});id=kid();all(30,['br','yt','el']);go('table.cradle',['Into the hall','Let the clan choose','It’s '+hs().v.br.n]);ok(hs().nx.k==='br','they chose');const who=hs().v.br.n;heir(id);ok(!ev('khIsHead()')&&H.headName().startsWith(who),'the vote holds after you: '+H.headName());
life({said,head:1});id=kid();go('table.cradle',['Into the hall','Let the clan choose','It’s']);ev(`khEnsure().ap=3;khAct('heir','0')`);ok(!hs().nx&&hs().g.some(g=>/threw out/.test(g.w)),'overruling the vote has a price');
/* 8. it breaks */
const sore=()=>{hs().g.push({a:'br',b:'main',w:'the eleven at the ford',y:58},{a:'br',b:'you',w:'a broken promise',y:58});};
life({said});sore();all(40);go('table.crack',['Go over','Read it','Put it to']);ok(!hs().g.length&&hs().hand&&hs().law==='open','settled at the table');
life({said});sore();ev('khFac()');const mem=S().ch.mem;all(-45);go('table.crack',['Go over','Read it','Put it to','Run after','copied']);ok(hs().split&&S().ch.mem<mem,'divided in peace');ok(E.test('parted.0',E.plain('table')),'parted');next();go('table.river',['Take your shoes','Come home','Leave it at','Be the first']);ok(hs().split,'only a bridge');ok(!/leads undefined/.test(H.html())&&/River/.test(H.html()),'the card shows both');
life({said});sore();go('table.crack',['Go over','not going anywhere','stand in the middle']);ok(hs().war&&H.plan()==null,'war, and it comes next year');next(1);go('table.night',['edge of the well','very last','second hand','Take a broom'],'win');ok(!hs().war&&!hs().split,'one clan');
life({said});sore();go('table.crack',['Go over','not going anywhere','I know where']);next(1);const dead=hs().v.br.n;go('table.night',['and draw','Do it','broom'],'win');ok(hs().v.br.n!==dead&&grudge('br','you'),'a death is remembered');
life({said});sore();go('table.crack',['Go over','not going anywhere','I know where']);next(2);ok(hs().split&&!hs().war,'without you it ends in two clans');
/* 9. nobody there */
life({clan:'clanless'});ok(!H.on()&&!H.plan(),'no clan');life({clan:'clan_uchiha',y:72});S().ledger.flags&&delete S().ledger.flags['massacre.occurred'];ok(!H.on(),'no Uchiha after the massacre');S().ledger.flags['massacre.occurred']=false;ok(H.on(),'unless it never happened');
life();const e0=hs().v.el.n;next(30);ok(hs().v.el.n!==e0&&hs().v.yt.n,'cushions change hands');JSON.parse(JSON.stringify(S()));
/* 10. by dice: every part of every scene */
const R=T.dice?T.dice(5):(()=>{let a=5;return ()=>{a=a*16807%2147483647;return a/2147483647;};})(),clans=['clan_nara','clan_hyuga','clan_aburame','clan_akimichi','clan_inuzuka'];let plays=0;
for(let i=0;i<260;i++){const h=i%3===0;life({clan:clans[i%5],head:h,y:[20,60,66][i%3],said:i%2?said:[]});if(i%2)kid();H.KEYS.forEach(k=>hs().v[k].t=Math.floor(R()*100));S().clanStanding=30+R()*60;if(i%4===1)sore();if(i%8===3)hs().war={r:['br','main'][i%16>7?1:0],y:ev('curYear()')-1};if(i%8===5){hs().split={r:['br','main','el'][i%3],n:'the River clan',who:'x',y:50};hs().g=[];}
  if(i%16===7||i%16===5||i%16===13){hs().par='Shin Nara';hs().g=[{a:'br',b:'you',w:'the scrolls you kept',y:50,old:1}];hs().f.br='old';}
  for(let j=0;j<9&&S().alive;j++){if(!H.plan()){next(1);if(!H.plan())next(1);}if(!H.plan())break;H.go();scene(null,()=>R()<.5?'win':'lose',R);plays++;H.KEYS.forEach(k=>{const v=hs().v[k];ok(v.t>=0&&v.t<=100&&v.n,'voice '+k);});next(1);}}
const miss=[];E.moments().filter(m=>m.kind==='house').forEach(m=>{const s=c.EPISODE.script(m.d);s.order.forEach(x=>{if(!seen.has(m.k+'#'+x))miss.push(m.k+'#'+x);});});ok(!miss.length,'never seen: '+miss.join(', '));
console.log('smoke-house OK: '+n+' checks, '+plays+' scenes in 260 lives, '+seen.size+' parts seen');
