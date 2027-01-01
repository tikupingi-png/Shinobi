/* The peace talks: three days in a ferry house, three envoys, what the sheet weighs, both ways of getting there, the letter years later (src/parley.js).
   node -r ./tools/smoke-shim.js tools/smoke-parley.js */
'use strict';
const path=require('path'),T=require('./engine-play.js'),c=T.load(path.join(__dirname,'..','index.html'));
const ev=c.__ev,E=c.ENGINE,G=c.ShinobiLife,P=c.PARLEY,W=c.WAR_PEACE,S=()=>G.state();let n=0;c.SL_EN_MANUAL=true;c.SL_DEBUG=true;
function ok(x,m){n++;if(!x)throw Error('FAIL: '+m);}
ok(!E.problems().length,'left out: '+E.problems().map(p=>E.say(p)).join('; '));
let N=0;const V=['village_konoha','village_suna','village_kiri','village_iwa','village_kumo'];
function life(o={}){const y=o.y||55,age=o.age||30;G.newLife({name:'Rin'+(++N)+(o.seed||''),sex:N%2?'m':'f',clan:o.clan||'clanless',by:y-age,village:o.v||'village_konoha'});
  ev(`(function(){S.age=${age};S.rank=${JSON.stringify(o.rank||(o.kage?'kage':'jonin'))};S.level=40;S.ryo=90000;S.rep=${o.rep==null?200:o.rep};Object.keys(S.stats).forEach(function(k){S.stats[k]=${o.stat||60};});stS();modalQ=[];modalOn=false;S.crisis=null;S.jin=null;S.partner=null;S.kids=[];S.wh=null;S.wars={};p4ensure(S);wtWars();})()`);E.state();
  if(o.kage)c.P4.playerKage=()=>true;else c.P4.playerKage=pk;return S();}
const pk=c.P4.playerKage,pt=()=>P.state();
const seen=new Set(),picked=new Set(),scripts={};
const BAD=/undefined|null|NaN|[{}\[\]|]/;
function scene(pick,res,rnd){let g=0,v,out=[];while((v=E.scene())&&g++<40){
    const t=v.x.join(' ')+' '+v.r+' '+v.ch.map(x=>x.t).join(' ');ok(v.ch.length,'no choice in '+v.k+' #'+v.n);ok(v.x.join('').trim(),'no words in '+v.k+' #'+v.n);ok(!BAD.test(t),'broken text in '+v.k+' #'+v.n+': '+t);ok(!/\bthe the\b|\.\.(?!\.)| ,/i.test(t),'clumsy text in #'+v.n+': '+t);
    seen.add(v.k+'#'+v.n);out.push(t);const sc=scripts[v.k]=c.EPISODE.script(E.moments().by[v.k].d),q=sc.s[v.n].c;
    const L=(pick&&v.ch.find(x=>pick.some(p=>x.t.indexOf(p)>=0)))||rnd&&v.ch.find(x=>!picked.has(v.k+'#'+v.n+'#'+x.i))||v.ch[Math.floor((rnd?rnd():0)*v.ch.length)],k=q[L.i];picked.add(v.k+'#'+v.n+'#'+L.i);
    const r=E.choose(L.i,k.lose?(typeof res==='function'?res():res||'win'):undefined);ok(r.ok,'the choice does nothing in '+v.k+' #'+v.n);if(r.r)ok(!BAD.test(r.r),'broken answer in '+v.k+': '+r.r);out.push(r.r||'');if(r.end)break;}
  ok(!S().en.cur&&!P.cur(),'the scene ends');return out.join('\n');}
/* whole talks; kind: which envoy */
function talks(pick,o={},res){if(!P.begin(o.as||'kage'))throw Error('FAIL: nobody’s there');const p=pt();if(o.kind){p.kind=o.kind;}if(o.t!=null)p.t=o.t;const out=[];let g=0;while(P.raw().l!=null&&g++<6){const d=p.l;ok(P.go(),'day '+d);const t=scene(pick,res,o.rnd);ok(t.indexOf(p.e.n)>=0&&t.indexOf('{')<0,'the envoy has a name on day '+d);out.push(t);}ok(P.raw().l==null,'it ends');return out.join('\n');}
const KIND=['Put yours','Fold up','Nobody gets it','Try','Sit down and','Tell {V','Tell ','All of them','Go and look','Give it to me','Tomorrow you','We open','We don’t attack','Push','Put your seal','Cross it out','Pay your','Go home'];
const HARD=['Put yours','Lean on','You leave them','Try','What are','I could help','They stay where','Go and look','Give it to me','You go to bed','For all of it','Rice and timber','in person','Somebody from a good','Push','Put your seal','It stays in','Get up','Go home'];
const war=()=>S().wars.ww3;
/* 1. who may sit there */
life({y:55});ok(!P.next()&&P.html()==='','a jōnin in the middle of the war isn’t asked');life({y:61});ok(P.next()==='ferry'&&/ferry/i.test(P.html()),'in the last year somebody’s sent');
life({y:61,rep:0,stat:40});ok(!P.next(),'not without a reason');life({y:61,rank:'chunin'});ok(!P.next(),'not a chūnin');life({y:61,age:16});ok(!P.next(),'not at sixteen');life({y:61,rep:0,stat:75});ok(P.sent()&&P.why(P.sent().f)==='head','somebody who reads what they sign');
life({y:61,rep:0,stat:40});S().wh={v:S().village,f:ev('wtWars()[0].fronts[0]'),kind:1,p:{},w:'c:ww3'};ok(P.sent()&&P.why(P.sent().f)==='street'&&P.sent().f===S().wh.f,'the street at home');life({y:65});ok(!P.next(),'no war');life({y:61});S().village='village_none';ok(!P.next(),'no village');
life({y:61,kage:1});ok(!P.sent(),'a Kage sends somebody, or goes');
/* 2. a Kage ends the war early; the old menu is gone */
ok(!W.peace.modal,'no menu any more');ok(!/talksModal/.test(ev('String(queueModal)')),'the choice leads to the ferry house');
life({y:55,kage:1,seed:'a'});{const t=talks(KIND,{kind:'hill'});ok(pt().old.s===1&&war().out==='peace'&&war().e===55,'the war’s over in 55: '+JSON.stringify(war()).slice(0,160));ok(S().warPeace.treaties.length===1&&S().warPeace.treaties[0].terms.borders==='buffer_zone'&&S().warPeace.treaties[0].terms.hostages==='nonaggression_seal','what was said is what’s on the sheet');ok(/nobody’s coming/.test(t),'{V} goes up the hill first');ok(/wobble/.test(P.html()),'the table');ok(!ev('wtCanon&&SLWars.at(56)'),'no war next year');}
/* 3. somebody who was sent: the sheet’s yours, the war ends as it’s told, the money’s the village’s */
life({y:61,seed:'b'});{const b=S().ryo;talks(['Put yours','Fold','It goes back','Try','Sit down','Say nothing','All of them','Go and look','Stand in','Tomorrow','Rice and timber','We don’t','Push','Put your seal','Cross it out','Can we put','Go home'],{as:'sent',kind:'tired',t:5});ok(pt().old.s===1,'signed');ok(war().out!=='peace'&&war().e===61,'no Kage’s peace: '+war().out);const m=S().warPeace.treaties[0].terms.reparations,g=S().ryo-b;ok(m!=='modest'||g<=4000,'a tenth at most: '+g);ok(!P.next(),'once');}
/* 4. hard words and a hard sheet: it breaks, the war goes on, and a Kage can try again next year with somebody who remembers */
life({y:54,kage:1,seed:'c'});{const t=talks(HARD,{kind:'list'},'lose');ok(pt().old.s===0&&(!war()||war().out!=='peace'),'nobody signed');ok(!S().warPeace.talks,'nothing left open');ok(/nobody signed|nobody/.test(P.html()),'the sheet with the crossings');const v=pt().e.n;ev('S.age++;S.en.last=null');P.year();ok(P.begin('kage'),'again');ok(pt().e.n===v&&pt().tries===2,'the same envoy');ok(P.go()&&/You again/.test(scene(['Put yours'])),'{O} knows you');}
/* 5. every envoy needs something else, and it counts; the fronts count as well */
life({y:55,kage:1});P.begin('kage');for(const [k,good,bad] of [['list',{prisoners:'all_for_all'},{prisoners:'hold'}],['hill',{borders:'buffer_zone'},{borders:'return_occupied'}],['tired',{hostages:'nonaggression_seal'},{hostages:'kage_surety'}]]){pt().kind=k;const b={borders:'status_quo',prisoners:'ransom',reparations:'none',hostages:'none'};ok(P.score(Object.assign({},b,good))>P.score(b)+8&&P.score(Object.assign({},b,bad))<P.score(b)-8,'what '+k+' needs');}
{const p=pt();p.kind='tired';const T={borders:'return_occupied',prisoners:'all_for_all',reparations:'modest',hostages:'none'};p.t=0;const a=P.score(T);p.t=5;ok(P.score(T)>=a+28,'trust');const m=S().wmap.s;Object.keys(m).forEach(k=>m[k]=10);const lo=P.score(T);Object.keys(m).forEach(k=>m[k]=90);ok(P.score(T)>lo+30,'the fronts');}
/* 6. “cross it out” always leads to a seal, whatever’s on it */
for(let i=0;i<12;i++){life({y:55,kage:1,seed:'x'+i});const H=HARD.filter(x=>!/stays in|Get up/.test(x)).concat(['Cross it out','Sit down again','Pick up']);talks(H,{kind:['list','hill','tired'][i%3],t:i%5},'win');ok(pt().old.s===1,'signed in the end');}
/* 7. a year goes by: they don’t wait */
life({y:55,kage:1});P.begin('kage');P.go();ev('S.age++');P.year();ok(pt().l==null&&pt().old.s===0&&!S().en.cur&&!P.cur()&&!S().warPeace.talks,'folded up');
/* 8. in the middle of it: reload; nothing else starts */
life({y:55,kage:1});P.begin('kage');P.go();{const k=S().en.cur.k;c.__j=JSON.stringify(S());ev('S=JSON.parse(__j)');ok(E.scene()&&S().en.cur.k===k&&P.cur(),'back in the middle of it');ok(!c.HEARTH.go()&&!P.go(),'one thing at a time');scene();c.__j=JSON.stringify(S());ev('S=JSON.parse(__j)');ok(P.plan()==='kitchen','and the night comes next');}
/* 9. years later: the same people, or what they left */
for(const k of ['list','hill','tired'])for(const s of [1,0]){life({y:55,kage:1,seed:'z'+k+s});talks(s?KIND:HARD,{kind:k,t:s?5:0},s?'win':'lose');ok(pt().old.s===s,k+' '+s);S().age+=3;ev('S.wars.ww3={e:55,out:"peace",dy:55,d:[],lines:{}};S.wmap=null;');ok(P.next()!=='after','too early');S().age+=3;ok(P.next()==='after','the letter');ok(P.go(),'opens');const t=scene(s?['Go there','Get the']:['Go and fetch','Take it home']);ok(s?/radish/.test(t):/pencils|map|cushion/.test(t),'what’s left');ok(!P.next(),'once');}
/* 10. heirs read it */
{life({y:55,kage:1});talks(KIND,{t:5});const o=S(),q={name:'Heir',village:o.village};P.carry(o,q);ok(q.pt.old.heir===1&&q.pt.gen===1&&q.pt!==o.pt,'the letter finds them');const r={name:'Heir',village:'village_suna'};P.carry(o,r);ok(!r.pt,'not somewhere else');
 S().pt=q.pt;S().age+=7;ev('S.wars.ww3={e:55,out:"peace",dy:55,d:[],lines:{}};S.wmap=null;');P.go();ok(/doesn’t live here any more/.test(scene(['Go there'])),'addressed to somebody else');}
/* 11. a real heir, through the game’s own door, and junk in an old save */
life({y:55,kage:1});S().pt='x';ok(P.state().v&&P.html()!=null,'junk');S().pt={v:S().village,l:2,had:0,mk:0,terms:0};ok(!P.next()||P.DAYS.includes(P.next()),'half of it');
/* 12. every village, every war, every way through */
let r=11;const rnd=()=>(r=(r*16807)%2147483647)/2147483647;let all=0,signed=0;const lev={};
const miss=()=>{const m=[];E.list('parley')[0].data.scenes.forEach(d=>{const k='parley|table|'+d.id,x=scripts[k];if(!x){m.push(k);return;}Object.keys(x.s).forEach(s=>x.s[s].c.forEach((_,i)=>{if(!picked.has(k+'#'+s+'#'+i))m.push(k+'#'+s+'#'+i);}));});return m;};
for(let i=0;i<260||miss().length&&i<420;i++){const as=i%3?'kage':'sent',w=i%2?[17,55][i%4>>1]:61;life({v:V[i%5],y:as==='sent'?[21,50,61][i%9/3|0]:w,age:20+i%50,kage:as==='kage',seed:'r'+i,stat:60});
  const m=S().wmap&&S().wmap.s||{};Object.keys(m).forEach(k=>m[k]=[15,50,85][i%3===0?i%9/3|0:(i>>1)%3]);talks(null,{as,rnd,kind:['list','hill','tired'][(i>>2)%3],t:i%6},()=>rnd()<.5?'win':'lose');all++;signed+=pt().old.s;ok(!BAD.test(P.html()),'the card is whole');
  S().age+=6;ev('S.wmap=null;S.wars={ww1:{e:16,out:"peace",d:[],lines:{}},ww2:{e:44,out:"peace",d:[],lines:{}},ww3:{e:52,out:"peace",d:[],lines:{}}};');if(P.next()==='after'){P.go();scene(null,null,rnd);}}
ok(!miss().length,'never taken: '+miss().join(', '));ok(signed>all*.3&&signed<all*.95,'neither always nor never: '+signed+' of '+all);
c.P4.playerKage=pk;console.log('PARLEY_OK '+n+' checks, '+all+' talks, '+signed+' signed, '+picked.size+' choices taken');
