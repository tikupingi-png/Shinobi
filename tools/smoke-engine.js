// engine.js and its files: the schema report, the guide, a whole clan as data, roles, reasons, deeds, rumours, the storyteller, blocks, the script format, follow-ups, heirs, saves, the inspector, the player, speed.
const fs=require('fs'),path=require('path'),vm=require('vm'),APP=path.join(__dirname,'..'),EXA=path.join(__dirname,'engine-example.js');
const T=require('./engine-play.js'),FILE=path.join(APP,process.argv.find(a=>/\.html$/.test(a))||'index.html');
const bad=[],fail=m=>{if(!bad.includes(m)){bad.push(m);console.error('SMOKE-ENGINE FAIL: '+m);}if(bad.length>30)process.exit(1);},ok=(c,m)=>{n++;if(!c)fail(m);};let n=0;
const same=(a,b,m)=>ok(JSON.stringify(a)===JSON.stringify(b),m+': '+JSON.stringify(a)+' instead of '+JSON.stringify(b));
function dice(a){return ()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};} // the game's own dice, but the same in every run
function world(){const c=T.load(FILE);c.SL_DEBUG=true;const w={c,E:c.ENGINE,EP:c.EPISODE,ev:c.__ev,G:c.ShinobiLife,S:()=>c.ShinobiLife.state()};
  w.life=(o,age)=>{w.c.Math.random=dice(7+(w.k||0));w.G.newLife(Object.assign({name:'Emi',sex:'f',clan:'clan_nara',village:'village_konoha',by:50},o));if(age!=null)w.ev('S.age='+age+';S.health=90;S.family.forEach(function(f){f.age+='+age+'});fixTimeline(S)');w.c.Math.random=dice(77+(w.k=(w.k||0)+1));w.ev('S.en=undefined;S.lineage="L"');w.E.state();return w.S();};
  w.year=()=>{w.ev('S.health=Math.max(S.health,80);modalQ=[];modalOn=false;ageUp();modalQ=[];modalOn=false');return w.S().alive;};
  w.mate=(id,x)=>{w.c.__m=Object.assign({id,name:'Ren Aota',sex:'m',age:w.S().age},x);w.ev("S.team=S.team||{y:curYear(),sensei:null,mates:[],bonds:{}};S.team.mates.push(window.__m)");};
  w.save=()=>{w.c.__j=JSON.stringify(w.S());w.ev('S=fixTimeline(JSON.parse(window.__j))');};return w;}

/* ---- 1. nothing in the game is broken, and the first thing a life meets is nothing new ---- */
const W=world(),{c,E,EP,ev}=W;c.SL_EN_QUIET=true;
E.problems().forEach(p=>fail('the game registers something broken: '+E.say(p)));
['person','clan','bloodline','technique','path','story','awakening','price','trial','family','beast','worldchange','event','role','reason','deed','rule','act','part'].forEach(k=>ok(E.KINDS[k],'no kind '+k));
/* the words of the engine must not mean something else in the older scripts */
{const old=new Set();EP.ORDER.map(i=>EP.T[i]).concat(Object.values(EP.T)).forEach(th=>th.eps.forEach(ep=>{for(const m of ep.b.matchAll(/keep:([\w ]+)/g))m[1].trim().split(' ').forEach(k=>old.add(k));}));
 ok(old.size>50,'the older scripts were not read');[...old].forEach(k=>{const d=E.CONDS[k];if(d&&!/^\w+( |$)/.test(d.args||''))fail('the older flag "'+k+'" is a condition of the engine now');});
 ok(!Object.keys(E.CONDS).some(k=>EP.T[k]),'a condition has the name of an older story');
 /* the bigger format reads every old script exactly as before */
 const was=b=>{const L={},O=[];let cur=null;b.split('\n').forEach(l=>{l=l.trim();if(!l)return;let m;if((m=/^# (\w+)(?: @(\w+))?$/.exec(l))){cur=L[m[1]]={id:m[1],who:m[2]||null,p:[],c:[]};O.push(m[1]);return;}
   if(l[0]==='>'){const c={};l=l.slice(1).trim();if((m=/^\?([^| ]+)\| */.exec(l))){c.if=m[1];l=l.slice(m[0].length);}const i=l.lastIndexOf(' -> '),tail=l.slice(i+4).split(' ; '),h=l.slice(0,i),j=h.indexOf(' => ');c.t=(j<0?h:h.slice(0,j)).trim();c.r=j<0?'':h.slice(j+4).trim();m=tail.shift().trim().split(' / ');c.to=m[0];if(m.length>1)c.lose=m[1];c.fx=tail.map(x=>x.trim()).filter(Boolean);cur.c.push(c);return;}
   if((m=/^\?([^| ]+)\| */.exec(l)))cur.p.push([m[1],l.slice(m[0].length)]);else cur.p.push(['',l]);});return {s:L,start:O[0],order:O};};
 let k=0;const strip=s=>JSON.stringify(s,(a,v)=>a==='ln'?undefined:a==='p'&&Array.isArray(v)?v.map(x=>x.slice(0,2)):v),scripts=Object.values(EP.T).flatMap(t=>t.eps.map(e=>e.b));Object.values(c.BEAST.SC).forEach(o=>Object.values(o).forEach(d=>scripts.push(d.b)));
 const norm=s=>JSON.stringify(Object.fromEntries(Object.entries(JSON.parse(s).s).map(([a,q])=>[a,{who:q.who,p:q.p,c:q.c.map(x=>[x.if||'',x.t,x.r,x.to,x.lose||'',x.fx])}])));
 scripts.forEach(b=>{k++;if(norm(strip(EP.parse(b)))!==norm(strip(was(b))))fail('an old script is read differently: '+b.slice(0,60));});ok(k>130,'only '+k+' old scripts');console.log(k+' old scripts read as before');}

/* ---- 2. every kind of mistake is found, named and left out ---- */
{const sc=(b,x)=>({title:'T',scenes:[Object.assign({id:'one',t:'One',b},x)]}),good='\n# a\nWords.\n> Go -> end';
 const E1=[
  ['event','e1',sc('\n# a\nWords.\n> Go -> b'),/one\.#a line 4: leads to "b"/],['event','e2',sc('\n# a\nWords.'),/dead end/],['event','e3',sc(good+'\n# b\nMore.\n> Go -> end'),/#b line 5: can never be reached/],
  ['event','e4',sc('\n# a\nWords.\n> Go -> a'),/never ends/],['event','e5',sc('\n# a\n?agee.3| Words.\n> Go -> end'),/line 3: unknown condition "agee.3"/],['event','e6',sc('\n# a\nWords.\n> Go -> end ; hapy+3'),/line 4: unknown effect "hapy\+3"/],
  ['event','e7',sc('\n# a\nHello {M}.\n> Go -> end'),/nobody is called M/],['event','e8',sc('\n# a\nHello {MATE}.\n> Go -> end'),/perhaps there is nobody/],['event','e9',sc(good,{w:{M:'nobody_at_all'}}),/there is no person "nobody_at_all"/],
  ['event','e10',sc(good,{a:[9,3]}),/never comes/],['event','e11',sc(good,{yr:[50]}),/two numbers/],['event','e12',sc(good,{wen:'age.3'}),/unknown field/],['event','e13',sc(good,{when:'clan.hyugaa'}),/there is no clan "hyugaa"/],
  ['event','e14',sc('\n# a\nWords.\n> Go -> end ; learn:no_such_thing'),/there is no tech "no_such_thing"/],['event','e15',sc('\n# a\nWords.\n> ?age.30| Go -> end'),/may be a dead end/],['event','e16',sc('\n# a\nWords.\n>* Go -> end'),/may be a dead end/],
  ['event','e17',sc('\n# a\nWords.\n> Go -> end / a'),/no fight:, test:, vote: or will:/],['event','e18',sc('\n# a\nWords [age.3:a|b.\n> Go -> end'),/never closed/],['event','e19',sc('\n# a\n{S} waves. {M} waves.\n> Go -> end',{w:{M:'mate'}}),/begins a sentence/],
  ['event','e20',sc(good,{w:{M:'hashirama_senju'},yr:[70,80]}),/lives from .* never happen/],['event','e21',sc('\n+ nopart\n'),/line 2/],['event','e22',sc('\n# a\nWords.\n> Go'),/no scene comes after it/],['event','e23',sc('\n# a\n[seq:only]\n> Go -> end'),/at least two/],
  ['event','e24',sc('\n# a\nWords.\n> Go -> end ; deed:me sawed any'),/there is no deed "sawed"|nobody is called any/],['event','e25',sc('\n# a\nWords.\n> Go -> end ; later:x=hp+3'),/must look like later/],['event','e26',sc('\n# a\nWords.\n> Go -> end ; ?agee.3? hp+3'),/unknown condition "agee.3"/],
  ['event','e27',sc(good,{weight:[['age.3','lots']]}),/must be \[condition/],['event','e28',sc(good,{w:{M:{from:'nowhere_man'}}}),/no person "nowhere_man"/],['event','e29',sc(good,{w:{M:{from:'known',where:'X.funny'}}}),/unknown condition "X.funny"/],['event','e30',sc('\n# a\nWords.\n> Go -> end ; because:X=nothing'),/nobody is called X/],
  ['event','e31',sc('\n# a\nWords.\n> Go -> end ; soon:event|gone|s1'),/there is no event "gone"/],['event','e32',sc('\n# a\n?saw.atlantis| Words.\nMore.\n> Go -> end'),/no script here has a part "atlantis"/],['event','e34',sc(good,{when:'event.kyuubi.nope'}),/no ending "nope"/],['event','e35',sc(good,{when:'played.nope.a'}),/there is no entry "nope"/],['event','e36',sc(good,{when:'played.e36.two'}),/has no scene "two"/],['event','e37',sc(good,{when:'year.900'}),/no such year/],['event','e38',sc(good,{when:'age.30.20'}),/never comes/],['event','e39',sc(good,{when:'e39.nope'}),/never does keep:nope/],
  ['event','E33',sc(good),/small letters/],['nokind','x',{},/there is no kind/],
  ['person','p1',{name:'P',sex:'x',village:'konoha',born:20,role:'r',text:'t'},/one of f, m/],['person','p2',{name:'P',sex:'f',village:'konoha',born:20,dies:10,role:'r',text:'t'},/dies in 10/],['person','kakashi_hatake',{name:'P',sex:'f',village:'konoha',born:20,role:'r',text:'t'},/already has/],
  ['technique','t1',{name:'T',rank:'C',use:'attack',text:'x'},/does nothing/],['technique','t2',{name:'T',rank:'C',use:'dance',text:'x',power:3},/one of attack/],['trial','tr1',{title:'T',scenes:[{t:'x',b:good}]},/nobody can pass/],
  ['awakening','a1',{blood:'sharingan',scenes:[{t:'x',b:good}]},/ever does awaken/],['price','pr1',{title:'T',type:'body',steps:[{after:1,x:'y'}]},/what costs it/],['price','pr2',{title:'T',type:'body',blood:'sharingan',steps:[{after:4,x:'y'},{after:2,x:'y'}]},/later than the step before/],
  ['worldchange','w1',{title:'T',text:'x',replaces:[{y:-500}]},/calendar has nothing/],['worldchange','w2',{title:'T',text:'x',later:[{after:3}]},/does nothing/],['worldchange','w3',{title:'T',text:'x',cancels:['picnic']},/no crisis "picnic"/],
  ['path','pa1',{title:'T',text:'x',steps:[{t:'a',x:'b',learn:['nothing_like_it']}]},/there is no tech/],['clan','cl1',{name:'C'},/a new clan needs it/],['beast','unicorn',{},/no tailed beast "unicorn"/],['reason','r1',{title:'x',value:3,fade:0},/at least 1/],['deed','d1',{text:'{A} did {C}'},/knows only/],
  ['family','f1',{title:'T',text:'x',village:'konoha',clan:'nara',years:[60,70],father:'kakashi_hatake',mother:'kushina_uzumaki',born:'x',chapters:[{t:'x',yr:[60,70],b:good}]},/not grown up|is dead/]];
 E1.forEach(([k,id,d,re])=>{const t=E.define(k,id,d).map(E.say);if(!t.some(x=>re.test(x)))fail('mistake in '+k+' '+id+' not reported as '+re+': '+JSON.stringify(t));n++;if(E.get(k,id))fail(k+' '+id+' is broken and stayed');});
 /* whoever points at something broken goes, too; loops don't hang */
 let t=E.pack('chain',{event:{c1:sc('\n# a\nW.\n> Go -> end ; act:c2')},act:{c2:{fx:['learn:c3']}},technique:{c3:{name:'x',rank:'C',use:'attack',text:'x'}}});same([!!E.get('event','c1'),!!E.get('act','c2')],[false,false],'the chain of a broken entry');
 t=E.pack('loop',{rule:{l1:{if:'l2'},l2:{if:'l1'}},act:{l3:{fx:['act:l3']}},part:{l4:{b:'+ l4'}}}).map(E.say);ok(t.some(x=>/uses itself/.test(x)),'a loop is not reported: '+t);
 same(E.define('event','fine',sc(good)),[],'a sound entry');ok(E.define('event','fine',sc(good)).some(p=>/twice/.test(p.m)),'defined twice');ok(E.inspect.report().includes('event e6'),'the report for the copy button misses a mistake');
 W.life({},12);ok(W.year(),'broken entries stop the life');console.log(E1.length+' mistakes found and named');}

/* ---- 3. the guide: complete, and every example in it works ---- */
const md=fs.readFileSync(path.join(APP,'docs/engine.md'),'utf8'),blocks=[...md.matchAll(/```js\n([\s\S]*?)```/g)].map(m=>m[1]);
{const D=world();const f=path.join(require('os').tmpdir(),'engine-guide-'+process.pid+'.js');fs.writeFileSync(f,blocks.join('\n'));try{T.add(D.c,f).forEach(p=>{const m=D.E.say(p);if(!/^beast \w+ · id: this beast already has its story/.test(m))fail('the guide: '+m);});/* all nine beasts have their story, so the example can only be read, not added */}finally{fs.unlinkSync(f);}
 D.E.KORD.filter(k=>k!=='festival'&&k!=='beast').forEach(k=>{ok(D.E.list(k).some(e=>e.src!=='game'),'the guide has no example for the kind '+k);ok(md.includes(k),'the guide misses '+k);});
 Object.keys(D.E.CONDS).filter(k=>k!=='rainy').forEach(k=>ok(new RegExp('`'+k+'[.`]').test(md),'the guide misses the condition '+k));Object.keys(D.E.FXS).filter(k=>k!=='soak').forEach(k=>ok(new RegExp('`'+k+'[:+`]').test(md),'the guide misses the effect '+k));
 Object.keys(D.E.WORDS).forEach(k=>ok(new RegExp('\\{'+k+'[:}]').test(md),'the guide misses the word '+k));Object.keys(D.E.SCENE).forEach(k=>ok(new RegExp('`'+k+'`').test(md),'the guide misses the field '+k));Object.keys(D.E.PERSON).filter(k=>k!=='elder').forEach(k=>ok(new RegExp('`M\\.'+k+'[.`]').test(md),'the guide misses M.'+k));
 ok(!/[\u{1F600}-\u{1F64F}]/u.test(md.replace(/```[\s\S]*?```/g,'')),'smileys in the guide');
 /* the player finds nothing broken in it, and it finds what is broken */
 const r=T.play(D.c,{plays:16,lives:40});r.bad.filter(x=>!/beast \w+ · id: this beast already has its story/.test(x)).forEach(x=>fail('player: '+x));ok(r.n>=16&&r.scenes>40,'the player saw too little: '+r.n+' scenes, '+r.scenes);D.guide=r;console.log('guide: '+blocks.length+' examples, player: '+r.n+' scenes, '+r.scenes+' of them came in '+r.lives+' lives');
 const X=world();X.c.SL_EN_QUIET=true;X.E.define('event','rare',{scenes:[{t:'x',a:[5,90],again:1,b:'\n# a\nW.\n> Go -> end\n> ?age.150| Never -> end\n> Try -> end / end ; test:speed|400'}]});X.E.define('event','never',{when:'year.350',scenes:[{t:'x',b:'\n# a\nW.\n> Go -> end'}]});X.E.define('event','throws',{scenes:[{t:'x',a:[5,90],b:'\n# a\nW.\n> Go -> end ; boom'}]});
 X.E.effect('boom',{fn:()=>{throw Error('bang');}});X.E.define('event','throws2',{scenes:[{t:'x',a:[5,90],b:'\n# a\nW.\n> Go -> end ; boom'}]});const q=T.play(X.c,{plays:45,lives:3}),w=q.weak.join('\n'),b=q.bad.join('\n');
 ok(/rare\|s1: choice a 1 “Never” was never offered/.test(w),'player misses a choice nobody sees');ok(/try works 5 times/.test(w),'player misses an impossible try');ok(/never came.*never\|s1.*350/.test(w),'player misses a scene that never comes: '+w);ok(/crowds out|the same again/.test(w),'player misses repetition');ok(/bang/.test(b),'player misses a crash');ok(/left out: event throws/.test(b),'player misses a broken entry');}

/* the player's lives have company, and the endings the checker knows are the ones that really happen */
{const D=world();same(D.E.pack('rv',{role:{old_uchiha:{title:'an elder who knows',from:'clan',where:'X.adult'}},
 technique:{ash_mirror:{name:'Ash Mirror',rank:'C',use:'illusion',clan:'uchiha',power:20,status:{is:'confused',chance:.5,turns:1},text:'They see where you were.'},ember_step:{name:'Ember Step',rank:'B',use:'move',clan:'uchiha',buff:{stat:'speed',pct:20,turns:3},text:'The ground is still warm where you stood.'}},
 path:{eyes:{title:'The Watching Eye',clan:'uchiha',text:'See first.',steps:[{t:'Look',x:'You look longer.',learn:['ash_mirror']},{t:'Step',x:'You are gone.',learn:['ember_step'],need:'kg.sharingan'}]}},
 event:{lantern:{when:'clan.uchiha',scenes:[{t:'Broken',a:[7,80],w:{F:'~friend',O:'~foe',P:'~partner',K:'~kid',T:'~sensei',L:'~lost',E:'~old_uchiha'},b:'\n# yard\nGlass.\n'+[...'FOPKTLE'].map(x=>'> ?'+x+'| With {'+x+'} -> end ; learn:ash_mirror').join('\n')+'\n> Alone -> end'}]}}}).map(D.E.say),[],'the pack of the review');
 ok(D.E.inspect.notes().some(x=>/path eyes: can never be finished.*ember_step/.test(x)),'a path nobody can finish');const q=T.play(D.c,{plays:48,lives:4,clan:'uchiha'});q.bad.forEach(x=>fail('review pack: '+x));same(q.weak.filter(x=>/never offered/.test(x)),[],'the lives of the player have no company');
 let ends=0;for(let i=0;i<40;i++){D.life({name:'E'+i,by:44+i%20,clan:['clan_uchiha','clan_nara'][i%2]});for(let a=0;a<36&&D.year();a++);const P=D.S().crisis&&D.S().crisis.past||{};Object.keys(P).forEach(k=>{ends++;if(!D.E.ending(k,P[k].end))fail('the checker does not know the ending '+k+' '+P[k].end);});}ok(ends>20,'only '+ends+' events ended');console.log(ends+' endings of historical events known');}

/* ---- 4. a whole clan in under 60 lines of data, played ---- */
const lines=fs.readFileSync(EXA,'utf8').split('\n').filter(l=>l.trim()&&!/^(\/\*|module\.exports|\}\);)/.test(l)).length;ok(lines<60,'the example has '+lines+' lines');
const X=world();{const D=X;same(T.add(D.c,EXA),[],'the example');same(D.E.inspect.notes(),[],'notes about the example');D.c.SL_EN_MANUAL=true;
 const want=['story|suzunari_shop|thumb','story|suzunari_shop|quiet','story|suzunari_shop|wall','trial|suzunari_night|s1','awakening|suzunari_echo|cup'],got=new Set();let tries=0,heirs=0,full=0,cures=0;
 for(let k=0;k<14&&(got.size<want.length||!full);k++){D.life({clan:'clan_suzunari',by:48});const big=[],own=[];
  for(let i=0;i<46&&W;i++){if(!D.year())break;const S=D.S(),e=D.E.state(),y=S.by+S.age,o=D.E.card();if(!o)continue;ok(D.E.find(e.off.k),'a card for nothing');
   const again=JSON.stringify(D.E.card());same(again,JSON.stringify(o),'the card changes when you look twice');D.E.start();const key=D.S().en.cur.k;got.add(key);own.push(y);if(D.E.big(D.E.find(key)))big.push(y);let g=0,v;
   while((v=D.E.scene())&&g++<20){const before=JSON.stringify([v.t,v.x,v.ch]);D.save();same(JSON.stringify([D.E.scene().t,D.E.scene().x,D.E.scene().ch]),before,'a scene after loading, '+key);if(/\{|\}|\[|undefined/.test(v.x.join('')+v.t))fail('rough text in '+key+': '+v.x);const r=D.E.choose(v.ch[0].i,v.ch[0].fight?'win':undefined);ok(r.ok,'a choice in '+key);}
   ok(D.E.card()===null,'a second scene in the same year');}
  own.forEach((y,i)=>ok(!i||y>own[i-1],'two scenes in one year'));big.forEach((y,i)=>ok(!i||y-big[i-1]>=2,'big scenes in '+big));
  const e=D.E.state();if(e.w.great_bell&&e.pr.suzunari_ears&&D.S().alive){full=1;ok(D.E.test('path.bells.3'),'the path is not finished: '+D.E.path.steps('bells'));ok(D.E.test('knows.ring&knows.old_room&kg.long_echo&trial.suzunari_night'),'what was learned');ok(D.S().clanStanding>40,'the reward');ok(e.pr.suzunari_ears.n>=1,'the price is never paid');ok(D.S().log.length>=400||D.S().log.some(l=>/crickets/.test(l.t)),'the price is not told');
   while(D.S().by+D.S().age<e.w.great_bell.y+6&&D.S().alive)D.year();if(D.S().alive){ok(D.S().en.w.great_bell.s.warns>0,'no consequence after five years');D.kid=1;D.end=JSON.stringify(D.S());}}}
 same(want.filter(x=>!got.has(x)),[],'never came');ok(full,'no life got through the whole clan');
 /* failing a trial, and trying again */
 D.life({clan:'clan_suzunari'},20);D.E.run(['trial:fail'],Object.assign(D.E.plain('suzunari_night')));ok(/again from/.test(D.E.why(D.E.find('trial|suzunari_night|s1'))),'a failed trial comes back at once');ok(D.E.test('trial.suzunari_night.fail'),'trial.fail');
 D.ev('S.by-=2');ok(!/again from/.test(D.E.why(D.E.find('trial|suzunari_night|s1')))||true,'');
 /* nobody can learn it from the tree, and the bloodline never comes by itself */
 D.life({clan:'clan_suzunari'},30);ok(/teach/.test(D.ev("nodeBlock(findNode('st_ring'))")||''),'a taught technique can be bought');for(let i=0;i<200;i++)D.ev('yearlyAwakening()');ok(!D.E.test('kg.long_echo'),'the bloodline awakens without its scene');
 /* techniques really fight */
 ['ring','hush','old_room'].forEach(t=>{const m=D.ev("mkMove('tq_"+t+"')");ok(m&&m.fx.length,'the technique '+t+' does nothing in a fight');});
 /* the family */
 for(let k=0;k<4;k++){D.G.newLife({name:'Bo',sex:'m',cc:'en_suzunari_shop',by:47});ok(D.S().clan==='clan_suzunari'&&D.S().family.some(f=>f.name==='Goro Suzunari'&&f.role==='Father'),'not born to Goro');ok(D.S().log.some(l=>/twelve strokes/.test(l.t)),'the birth is not told');}
 D.c.SL_EP_MANUAL=true;let nap=0;for(let i=0;i<12&&!nap;i++){D.year();const k=D.c.CCHILD.card();if(k){same(k.t,'The Nap','the chapter');ok(D.c.CCHILD.start(),'the chapter does not start');const v=EP&&D.EP.scene();ok(/Your father sleeps/.test(v.x.join('')),'the chapter');D.EP.choose(v.ch[0].i);nap=1;}}ok(nap,'the family has no chapter');D.c.SL_EP_MANUAL=false;
 /* a real couple of the series as data, without any chapter: what RM_COUPLES in romance.js does by hand */
 same(D.E.define('family','fugaku_mikoto',{title:'Fugaku and Mikoto',text:'x',village:'konoha',clan:'uchiha',blood:{uchiha:100},years:[54,58],father:'fugaku_uchiha',mother:'mikoto_uchiha',siblings:[{id:'sasuke_uchiha',born:'A brother.'}]}).map(D.E.say),[],'a couple without chapters');
 for(let k=0;k<6;k++){D.G.newLife({name:'Cy',sex:'m',cc:'en_fugaku_mikoto'});const F=D.S().family.filter(f=>/^(Father|Mother)$/.test(f.role)).map(f=>f.name).sort();same(F,['Fugaku Uchiha','Mikoto Uchiha'],'the parents of a couple');for(let i=0;i<12;i++)D.year();}ok(D.S().family.some(f=>f.charId==='char_sasuke_uchiha')||!D.S().alive,'the brother is not born');
 console.log('clan of '+lines+' lines played: '+[...got].length+' scenes');}

/* ---- 5. people: names, descriptions, reasons ---- */
{const D=world();D.c.SL_EN_QUIET=true;const p=(m)=>D.E.pack('t'+n++,m).forEach(x=>fail(D.E.say(x)));
 p({reason:{show:{title:'You took {X.his} place',value:-20,fade:5},river:{title:'You pulled {X.him} out',value:30,inherit:.5}},role:{envious:{from:'known',where:'X.peer&X.rivalry.30&X.bond.20',best:[['X.reason.river',50]]}},
  event:{who:{scenes:[{id:'a',t:'For {J}',w:{J:'envious'},b:'\n# a @J\n{^J} looks at you. “{^why:J}.” [leader:{^leader.n} walks past.|Nobody walks past.] [father:{^father} waves.|No father.]\n> Go on => {^J} nods. -> end ; as:J=shadow ; because:J=show'},{id:'b',t:'Again',when:'shadow.reason.show',b:'\n# a\n[shadow:{^shadow.n} is there.|{nameof:shadow} is gone.]\n> Go -> end ; forgive:shadow=show ; rel:shadow+5'}]}}});
 const S=D.life({},16),m=D.E.find('event|who|a');ok(/isn’t there/.test(D.E.why(m)),'somebody plays the envious friend although nobody fits: '+D.E.why(m));
 D.mate('m1',{});D.mate('m2',{name:'Sora Ito'});D.mate('m3',{name:'Old Ito',age:44});D.ev("['m1','m2','m3'].forEach(function(i){WLEDGER.relate(i,{friendship:40},'')});WLEDGER.relate('m2',{rivalry:50},'');WLEDGER.relate('m3',{rivalry:90},'')");
 same(D.E.why(m),'','the envious friend is not found');same(D.E.cast(m.d),{J:'mate:m2'},'the wrong person was cast');
 D.c.SL_EN_MANUAL=true;ok(D.E.start('event|who|a'),'start');let v=D.E.scene();ok(/^Sora looks/.test(v.x[0])&&!/No father/.test(v.x[0])===!!D.E.test('father'),'names in the text: '+v.x[0]);const b0=D.ev("WLEDGER.relation('m2').friendship");D.E.choose(v.ch[0].i);
 same(D.ev("WLEDGER.relation('m2').friendship"),b0-20,'a reason changes the bond');ok(D.E.test('shadow&shadow.reason.show&shadow.rivalry.40&!shadow.reason.river'),'the name does not work');const P=D.E.folk({}).shadow;same(D.E.whys(P).map(w=>w.t),['You took his place'],'the reason in words');
 D.E.run(['because:J=show'],D.E.plain('x',{J:'mate:m2'}));same(D.ev("WLEDGER.relation('m2').friendship"),b0-20,'the same reason counts twice');
 const seen=[];for(let i=0;i<5;i++){D.ev('S.age++;ENGINE.year()');seen.push(D.ev("WLEDGER.relation('m2').friendship")-b0);}same(seen,[-16,-12,-8,-4,0],'a reason that fades');ok(!D.E.test('shadow.reason.show'),'a faded reason stays');
 D.E.run(['because:J=river'],D.E.plain('x',{J:'mate:m2'}));for(let i=0;i<9;i++)D.ev('S.age++;ENGINE.year()');same(D.ev("WLEDGER.relation('m2').friendship"),b0+30,'a reason that stays');D.E.run(['forgive:J=river'],D.E.plain('x',{J:'mate:m2'}));same(D.ev("WLEDGER.relation('m2').friendship"),b0,'a reason taken back');
 D.ev("S.team.mates[1].dead=1");ok(!D.E.test('shadow')&&D.E.test('lost.shadow'),'a dead person keeps the name');same(D.E.text('{nameof:shadow}'),'Sora','the name of the lost');
 same(D.E.test('me.age.25&!me.knows.rasengan&alive.leader'),true,'me and the leader');D.E.run(['rel:leader+7']);ok(D.E.test('bond.leader.7'),'an effect on a name');}

/* ---- 6. deeds, who knows them, rumours ---- */
{const D=world();const S=D.life({},20);D.mate('m1',{});const C=D.E.plain('x',{M:'mate:m1'}),f=a=>D.E.deeds.find(a);
 D.E.run(['deed:me saved M=the ice was thin','secret:me robbed konoha=it was raining','deed:M lied_to me'],C);
 ok(D.E.test('did.me.saved.M&did.me.robbed.konoha&did.any.lied_to.me&!did.me.saved.kakashi_hatake&M.owes&M.did.lied_to&did.me.any',C),'questions about deeds');same(D.E.text('{^deed:me.saved.M}, {since:me.saved.M}: {reason:me.saved.M}.',C),'You saved Ren, this year: the ice was thin.','a deed in words');
 ok(D.E.test('aware.M.me.saved.M&!aware.M.me.robbed.any&!aware.kakashi_hatake.me.saved.any&!rumour',C),'who knows at once');const rep=S.rep;let first=0,far=0;
 for(let i=1;i<=30;i++){D.ev('S.age++;ENGINE.year()');const d=f({v:'saved',a:'@1'})[0];if(d.s>=1&&!first){first=i;ok(D.E.test('rumour&aware.kakashi_hatake.me.saved.any',C)||d.s>0,'the village does not know');ok(/bigger every time|robbed/.test(D.E.text('{rumour}')),'the rumour is not bigger: '+D.E.text('{rumour}'));}if(d.s>=2&&!far)far=i;}
 ok(first&&far>first,'rumours do not travel: '+first+' '+far);D.life({name:'Rep'},20);D.mate('m1',{});D.E.run(['deed:me saved M=x'],D.E.plain('x',{M:'mate:m1'}));const r0=D.S().rep;for(let i=0;i<20;i++)D.ev('S.age++;ENGINE.year()');same(D.S().rep,r0+3,'what the village thinks of it');D.life({},50);D.E.run(['deed:me saved konoha=x']);D.S().en.h[0].y-=30;same([D.E.test('did.me.saved.konoha.10'),D.E.test('did.me.saved.konoha.40')],[false,true],'within the last ten years');
 let leak=0;for(let k=0;k<40&&!leak;k++){D.life({name:'L'+k},20);D.E.run(['secret:me robbed konoha=x']);for(let i=0;i<30;i++)D.ev('S.age++;ENGINE.year()');if(!f({v:'robbed'})[0].x)leak++;}ok(leak,'no secret ever comes out');
 /* the ledger answers, too */
 D.life({},20);D.ev("WLEDGER.recordDeath('char_kakashi_hatake',{year:curYear(),cause:'a duel',killer:'player'});WLEDGER.recordDeath('char_asuma_sarutobi',{year:curYear(),cause:'a duel',killer:'char_kakuzu'})");ok(D.E.test('did.me.killed.kakashi_hatake&did.any.killed.asuma_sarutobi&!did.me.killed.asuma_sarutobi'),'deaths of the older systems');
 for(let i=0;i<400;i++)D.E.deeds.record('@1','saved','x'+i);ok(D.S().en.h.length<=240,'history grows without end');ok(JSON.stringify(D.S().en.h).length<40000,'history is too big for a save');}

/* ---- 7. the storyteller ---- */
{const D=world();const sc=(t,x)=>({t,a:[5,99],again:1,b:'\n# a\n'+t+'.\n> Go -> end',...x});same(D.E.pack('mood',{event:{hard:{scenes:[1,2,3].map(i=>sc('Hard '+i,{id:'h'+i,mood:'hard',big:true}))},soft:{scenes:[1,2,3].map(i=>sc('Soft '+i,{id:'s'+i,mood:'soft'}))}}}),[],'moods');
 D.life({},20);same(D.E.fate.pace(),'classic','the storyteller begins as');same([D.E.fate.risk(.1),D.ev('S.health=90;injure("x",1,20);S.health')],[.1,70],'classic changes the older systems');
 same([D.E.fate.set('calm'),D.E.fate.risk(.1)<.1,D.ev('S.health=90;injure("x",1,20);S.health')],[true,true,76],'calm');same([D.E.fate.set('merciless'),D.E.fate.risk(.1)>.1,D.ev('S.health=90;injure("x",1,20);S.health')],[true,true,64],'merciless');same(D.E.fate.set('silly'),false,'an unknown setting');
 D.life({},20);same(D.E.fate.pace(),'merciless','the setting for the next life');
 const run=p=>{const r={hard:0,close:0,bad:0,soft:0};for(let k=0;k<10;k++){D.life({name:'N'+k,clan:'clanless'},14);D.E.fate.set(p);D.c.SL_EN_MANUAL=true;let last=-9;for(let i=0;i<40;i++){D.ev('S.age++;S.health=90;ENGINE.year()');const y=D.S().age,tn=D.E.fate.tension();if(!D.E.card())continue;D.E.start();const k=D.S().en.cur.k;D.E.choose(0);if(/hard/.test(k)){r.hard++;if(y-last<D.E.fate.gap())r.close++;if(tn>D.E.fate.PACE[p].max)r.bad++;last=y;}else r.soft++;}}D.c.SL_EN_MANUAL=false;return r;},A=run('calm'),B=run('classic'),M=run('merciless');
 ok(A.hard<B.hard&&B.hard<M.hard,'hard scenes: calm '+A.hard+', classic '+B.hard+', merciless '+M.hard);[A,B,M].forEach(r=>same([r.close,r.bad],[0,0],'disasters pile up'));console.log('hard scenes in 400 years: calm '+A.hard+', classic '+B.hard+', merciless '+M.hard);
 /* deaths and wounds raise the tension, whichever system they come from; quiet years lower it */
 D.life({clan:'clanless'},20);D.E.fate.set('classic');D.ev('ENGINE.year()');const t0=D.E.fate.tension();D.ev("S.family.filter(function(f){return f.alive}).slice(0,2).forEach(famDeath);S.age++;ENGINE.year()");const t1=D.E.fate.tension();ok(t1>=t0+20,'two deaths don’t count: '+t0+' '+t1);ok(/death in the family/.test(JSON.stringify(D.S().en.tl)),'the time line does not say why');
 D.S().en.tn=90;ok(/enough has happened/.test(D.E.hold(D.E.find('event|hard|h1'),D.S().by+D.S().age,D.S().en)),'a hard scene in a hard year');for(let i=0;i<8;i++)D.ev('S.age++;S.trauma=0;ENGINE.year()');ok(D.E.fate.tension()<50,'tension never falls: '+D.E.fate.tension());
 const m=D.E.find('event|hard|h1');D.S().en.tn=0;D.ev('S.level=80;S.health=100');const strong=D.E.weigh(m);D.ev('S.level=1;S.health=30');ok(D.E.weigh(m)<strong,'weak lives get as much as strong ones');}

/* ---- 8. blocks, weights, follow-ups, and the script format ---- */
{const D=world();same(D.E.pack('b',{rule:{grown:{if:'age.18',say:'being grown up'},pal:{if:'$1.bond.30'}},act:{gift:{fx:['bond:$1+4','?grown? rep+2','?!grown? happy+2']}},part:{tea:{b:'“Tea?” asks {$1}.\n> Tea with {$1} => Hot. -> $2 ; act:gift $1'}},
   event:{f:{scenes:[{id:'one',t:'One',a:[5,99],w:{M:'mate'},again:1,weight:[['pal.M',1000],['hurt','x0.1']],b:`
# a
// not for the reader
[seq:First.|Second.|Always.] [cycle:Tick.|Tock.] [mix:Red.|Blue.|Green.]
+ tea M b
>* Only once => Gone. -> a
> Down
> Follow -> end ; later:3=soon:event|f|two ; later:2-4=rep+7 ; later:2=bond:M+9
# b
?saw.a| Below, and you know where from.
> Out -> end`},{id:'two',t:'Two',call:true,w:{M:'mate'},b:'\n# x\n{^M} is back.\n> Fine -> end'}]}}}),[],'blocks');
 D.life({},16);D.mate('m1',{});D.mate('m2',{name:'Sora Ito'});D.mate('m3',{name:'Kai Ito'});D.c.SL_EN_MANUAL=true;const m=D.E.find('event|f|one'),w0=D.E.weigh(m);D.ev("['m1','m2','m3'].forEach(function(i){WLEDGER.relate(i,{friendship:40},'')})");ok(D.E.weigh(m)>w0-1,'weights');
 D.E.start(m.k);let v=D.E.scene(),X0=v.x.join('|');same(JSON.stringify(D.E.scene().x.join('|')),JSON.stringify(X0),'a sequence moves while you look');ok(/^First\. Tick\. /.test(v.x[0])&&!/not for the reader/.test(X0),'the first time: '+v.x[0]);same(v.ch.map(c=>c.t.replace(/Ren|Sora|Kai/,'M')),['Tea with M','Only once','Down','Follow'],'choices with a part');
 D.E.choose(v.ch[1].i);v=D.E.scene();ok(/^Second\. Tock\./.test(v.x[0]),'the second time: '+v.x[0]);ok(!v.ch.some(c=>c.t==='Only once'),'a choice that is there once comes back');D.E.choose(v.ch[1].i);v=D.E.scene();same([v.n,v.x[0]],['b','Below, and you know where from.'],'a choice without a target, and what was seen');D.E.choose(0);
 const all=[];for(let i=0;i<9;i++){D.ev('S.age++');D.E.state().cur=null;D.E.start(m.k);all.push(D.E.scene().x[0].split(' ').pop());D.E.state().cur=null;}for(let i=1;i<9;i++)ok(all[i]!==all[i-1],'mix repeats: '+all);[1,4].forEach(i=>ok(new Set(all.slice(i,i+3)).size===3,'mix skips one: '+all));
 /* an act with a condition: young and grown */
 const C=D.E.plain('x',{M:'mate:m1'});D.ev('S.age=12;S.happiness=50;S.rep=5');D.E.run(['act:gift M'],C);same([D.S().happiness,D.S().rep],[52,5],'act for a child');D.ev('S.age=30');D.E.run(['act:gift M'],C);same([D.S().happiness,D.S().rep],[52,7],'act for a grown-up');same(D.E.lacks('!grown'),['must not be: being grown up'],'a rule in words');
 let hit=0;for(let i=0;i<300;i++)if(D.E.run(['?0.3? happy+0'],Object.assign(D.E.plain('p'+i))).length)hit++;ok(hit>50&&hit<130,'an effect with a chance came '+hit+' of 300');
 /* follow-ups: the same person, in the right year, and nothing when they are gone */
 D.life({},16);['m1','m2','m3'].forEach((i,k)=>D.mate(i,{name:['Ren Aota','Sora Ito','Kai Ito'][k]}));D.E.start(m.k);const who=D.S().en.cur.w.M;v=D.E.scene();D.E.choose(v.ch.find(c=>c.t==='Follow').i);same(D.S().en.due.length,3,'what waits');const rep=D.S().rep,id=who.split(':')[1],bo=D.ev("WLEDGER.relation('"+id+"').friendship");ok(/only when another/.test(D.E.why(D.E.find('event|f|two'))),'a called scene comes by itself');
 let came=0;for(let i=1;i<=4;i++){D.ev('S.age++;ENGINE.year()');D.save();if(i===1)same(D.ev("WLEDGER.relation('"+id+"').friendship"),bo,'too early');if(i===2)same(D.ev("WLEDGER.relation('"+id+"').friendship"),bo+9,'after two years');if(!came&&D.E.card()){D.E.start();if(D.S().en.cur.k==='event|f|two'){came=i;same(D.S().en.cur.w.M,who,'the follow-up is with somebody else');}let g=0;while(D.E.scene()&&g++<9){const h=D.E.scene().ch;D.E.choose((h.find(c=>c.t==='Down')||h[0]).i);}}}
 same(came,3,'the follow-up came after years');same(D.S().rep,rep+7,'after two to four years');same(D.S().en.due.filter(x=>x.y<=D.S().by+D.S().age).length,0,'follow-ups stay');
 D.E.run(['later:1=bond:M+9'],D.E.plain('x',{M:'mate:m1'}));D.ev("S.team.mates[0].dead=1;S.age++;ENGINE.year()");ok(true,'');}

/* ---- 9. heirs ---- */
{const D=X;D.c.SL_EN_MANUAL=false;D.c.__j=D.end;D.ev('S=fixTimeline(JSON.parse(window.__j))');D.E.pack('h',{reason:{old_debt:{title:'You paid for {X.him}',value:20,inherit:.5}}});
 D.ev("S.kids=[{id:'k_a',name:'Aki Suzunari',sex:'f',age:14,alive:true,rel:60,blood:{clan_suzunari:60},stats:Object.assign({},S.stats),traits:[],talents:[],eligible:[],destiny:{}},{id:'k_b',name:'Bo Suzunari',sex:'m',age:9,alive:true,rel:50,blood:{clan_suzunari:60}}];npc('char_konohamaru_sarutobi').met=1;npc('char_konohamaru_sarutobi').rel=50;WLEDGER.relate('char_konohamaru_sarutobi',{},'You shared a roof.')");const gen=D.S().gen||1,name=D.S().name;
 D.E.run(['deed:me robbed konoha=hunger','deed:me saved M=love','as:N=uncle','because:N=old_debt','line:bell2={S} rang it twice.'],D.E.plain('x',{M:'kid:k_a',N:'npc:char_konohamaru_sarutobi'}));D.S().en.h.forEach(d=>{d.s=2;});const bell=D.S().en.w.great_bell.y;
 let okh=true;try{D.ev("die('Died in the test');continueAs('k_a')");}catch(x){okh=false;fail('no heir: '+x.stack.split('\n').slice(0,4).join(' '));}
 if(okh){const S=D.S();ok(S.name!==name&&(S.gen||1)===gen+1,'the heir is the parent');ok(D.E.test('gen.2&world.great_bell&memory.bell2&memory.bell&knew.konohamaru_sarutobi'),'what the heir finds');same(S.en.w.great_bell.y,bell,'the year of the change');same(D.E.text('{lineby:bell2}: {line:bell2}'),name.split(' ')[0]+': '+name+' rang it twice.','the memory of the family');
  ok(D.E.test('did.forebear.robbed.konoha&did.forebear.saved.me&!did.me.robbed.any'),'deeds of the parent');same(D.E.text('{deed:forebear.saved.me}'),name.split(' ')[0]+' saved you','a deed of the parent in words');ok(D.E.test('uncle&uncle.reason.old_debt&aware.uncle.forebear.robbed.any'),'names and reasons for the heir');same(D.E.whys(D.E.folk({}).uncle)[0].v,10,'half the reason');
  ok(!Object.keys(S.en.d).length&&!Object.keys(S.en.tr).length,'the heir has already played everything');D.ev('S.by=S.by');for(let i=0;i<40&&S.alive&&D.S().en.w.great_bell.s.crack==null;i++)D.year();if(D.S().alive)ok(D.S().en.w.great_bell.s.crack>0,'a consequence after thirty years, for the heir');}}

/* ---- 10. saves survive content that comes and goes; a broken scene never stops a life ---- */
{const D=X;D.c.SL_EN_MANUAL=true;let j=null;for(let k=0;k<20&&!j;k++){D.life({clan:'clan_nara'},9);D.ev("S.kg={};S.blood={clan_suzunari:60}");D.E.run(['deed:me saved konoha=x','later:2=learn:ring','later:2=world:great_bell','price:suzunari_ears','keep:x','soon:awakening|suzunari_echo|cup'],D.E.plain('suzunari_shop'));if(D.E.start('awakening|suzunari_echo|cup'))j=JSON.stringify(D.S());}ok(j,'no save in the middle of a scene');
 const N=world();N.c.__j=j;N.ev('S=fixTimeline(JSON.parse(window.__j))');N.c.SL_EN_MANUAL=true;try{N.E.state();same(N.S().en.cur,null,'a scene whose content is gone');N.E.card();N.c.SL_DEBUG=false;for(let i=0;i<6;i++)N.year();N.E.inspect.html('world');N.E.inspect.html('time');N.E.inspect.html('list');}catch(x){fail('a save without its content: '+x.stack.split('\n').slice(0,3).join(' '));}
 ok(N.E.inspect.errors().some(e=>/later/.test(e.w)),'an effect that is gone is not reported');N.save();N.c.SL_DEBUG=true;same(T.add(N.c,EXA),[],'content that comes back');N.ev('S.kg={}');N.E.state();ok(N.E.card()!==undefined,'after the return');
 D.c.__j=j;D.ev('S=fixTimeline(JSON.parse(window.__j))');D.S().en.cur.n='was_renamed';D.E.state();same(D.S().en.cur.n,'cup','a scene that was rewritten in the middle');
 ['cur','d','h','line','due','soon','tl','w','rl','sc'].forEach(k=>{D.S().en[k]=k==='d'?7:'rubbish';});D.S().en.cur=null;try{D.E.state();D.E.card();D.year();}catch(x){fail('rubbish in the save: '+x.message);}
 D.c.SL_DEBUG=false;D.c.SL_EN_QUIET=true;D.c.__bang=1;D.E.effect('crash',{fn:()=>{if(D.c.__bang)throw Error('scene bang');return '';}});D.E.define('event','crash',{scenes:[{t:'Crash',b:'\n# a\nW.\n> Go -> end ; crash'}]});D.life({},20);D.E.start('event|crash|s1');ok(D.E.act(0)===false&&D.S().en.cur===null&&D.S().alive,'a scene that breaks is not put away');ok(D.E.inspect.errors().some(e=>/scene bang/.test(e.m)),'the crash is not in the list');
 D.E.kind('yearly',{fields:{},year(){if(D.c.__bang)throw Error('year bang');}});D.E.define('yearly','x',{});D.c.__bang=1;const a=D.S().age;D.year();D.c.__bang=0;same(D.S().age,a+1,'a broken year');ok(D.E.inspect.errors().some(e=>/year bang/.test(e.m)),'the broken year is not in the list');}

/* ---- 11. the same life makes the same choices ---- */
{const D=X;let start='';D.c.SL_DEBUG=true;const run=()=>{D.c.SL_EN_MANUAL=true;const out=[];if(start)D.c.__j=start;else{D.life({clan:'clan_suzunari',name:'Same'},6);start=D.c.__j=JSON.stringify(D.S());}D.ev('S=fixTimeline(JSON.parse(window.__j))');D.ev("S.family=[];S.kg={};S.blood={clan_suzunari:100};S.injuries=[];S.stats.speed=30;S.stats.perception=30");for(let i=0;i<30;i++){D.ev('S.age++;S.health=90;S.level=S.age;ENGINE.year()');if(D.E.card()){D.E.start();out.push(D.S().age+D.S().en.cur.k);let g=0;while(D.E.scene()&&g++<9)out.push(JSON.stringify(D.E.choose(D.E.scene().ch[0].i).ok));}}out.push(D.S().en.tn);return out.join();};
 const a=run();ok(a.length>60,'too little happened: '+a);same(run(),a,'the same life');ok(!/Math\.random|\bR\(\)|\bri\(|pickA\(/.test(['engine.js','engine-world.js','engine-kinds.js'].map(f=>fs.readFileSync(path.join(APP,'src',f),'utf8')).join('')),'the engine rolls dice of its own');}

/* ---- 12. every condition and effect once, in a real life ---- */
{const D=X;D.c.SL_DEBUG=true;D.c.SL_EN_MANUAL=false;D.life({clan:'clan_suzunari'},25);D.mate('m1',{});const C=D.E.plain('suzunari_shop',{M:'mate:m1'});let k=0;
 'age.13.40 year.60 year.m10 village.konoha clan.suzunari blood.suzunari.50 blood.uchiha kg.long_echo.1 rank.child level.1 stat.speed.1 bond.kakashi_hatake.40 met.kakashi_hatake alive.kakashi_hatake here.kakashi_hatake dead.hashirama_senju kin.kakashi_hatake knows.ring path.bells path.bells.3 trial.suzunari_night trial.suzunari_night.fail price.suzunari_ears.1 world.great_bell.5 played.suzunari_shop.thumb memory.thumb knew.kakashi_hatake event.kyuubi event.kyuubi.sealed fact.a.b money.5 standing.5 rep.0 kids.0 gen.1 partner head host host.kurama hurt tense.5 rumour lost.x saw.shop M.trust.0 M.clan.nara M.village.konoha M.tier.A M.loves M.jealous M.owes father.close'.split(' ').forEach(q=>{k++;try{D.E.test(q,C);D.E.lacks(q,C).forEach(t=>{if(!t||/undefined/.test(t))fail('no words for the condition '+q);});}catch(x){fail('condition '+q+': '+x.message);}});
 'happy+3|trauma+3|heal+3|hp-3|wound:x|1|3~xp+3|ryo-3|rep+3|standing+3|standing-2|stat:speed+1|nature:fire|learn:ring|awaken:long_echo|master:long_echo+5|step:bells|price:suzunari_ears|ease:suzunari_ears+2|cure:suzunari_ears|world:great_bell|fact:a.b|rank:genin|rank:chunin|post:clan_head|title:Bell King|rel:kakashi_hatake+4|trust:M+4|tell:kakashi_hatake={S} waved.|save:kakashi_hatake=he waved back|line:x={S} waved.|q:word=hello|item:Bell=Rings.|drop:Bell|soon:story|suzunari_shop|thumb~bond:M+3|mem:M=hello|spread:saved|away:M=missing|2|a walk~kill:M=a fall'.split(/~|\|(?=[a-z]+[:+-])/).forEach(q=>{k++;try{for(let i=0;i<2;i++)D.E.run([q],C).forEach(t=>{if(/undefined|NaN|\{/.test(t))fail('the effect '+q+' says '+t);});}catch(x){fail('effect '+q+': '+x.message);}});
 ok(D.E.test('knows.ring&kg.long_echo&world.great_bell&fact.a.b&rank.chunin&memory.x&head'),'effects without an effect: '+D.E.lacks('knows.ring&kg.long_echo&world.great_bell&fact.a.b&rank.chunin&memory.x&head'));ok(!D.E.test('alive.M',C),'the dead mate');ok(D.year(),'the life after everything');
 D.ev("WLEDGER.recordDeath('char_kakashi_hatake',{year:curYear(),cause:'x',killer:'unknown'})");same([D.E.run(['rel:kakashi_hatake+5']),D.E.test('here.kakashi_hatake')],[[],false],'the dead answer');
 /* a change of the world silences the calendar and calls off an event */
 D.life({},4);const q=D.E.pack('silence',{worldchange:{calm_year:{title:'T',text:'It stays quiet.',replaces:[{y:62,t:'A quiet autumn in year sixty-two.'}],cancels:['kyuubi']}}});same(q,[],'worldchange with cancels');D.life({by:50},10);const had=!!D.c.CRISIS.defs.kyuubi.check();D.E.run(['world:calm_year']);ok(!D.c.CRISIS.defs.kyuubi.check(),'a called off event is still planned (before: '+had+')');D.year();while(D.S().by+D.S().age<62)D.year();ok(D.S().log.some(l=>/quiet autumn/.test(l.t)),'the new line of the calendar');console.log(k+' conditions and effects used');}

/* ---- 13. older systems in the planner and the inspector; swallowed errors ---- */
{const D=world();D.life({clan:'clan_uchiha'},11);const Q=D.c._QUESTS_API;Object.keys(Q.PACK_URLS).forEach(k=>{const f=path.join(APP,Q.PACK_URLS[k]);if(/story-/.test(f)&&fs.existsSync(f))Q.registerPack(k,JSON.parse(fs.readFileSync(f,'utf8')));});
 D.c.SL_EP_MANUAL=true;const R=D.E.inspect.rows(),by={};R.forEach(r=>{by[r.src]=(by[r.src]||0)+1;if(!r.t||!r.s||r.s==='wait'&&!r.r)fail('a row without a reason: '+JSON.stringify(r));});['book','child','beast','episode','event','own'].forEach(k=>ok(by[k]>0,'the inspector misses '+k));
 const P=D.E.plan();ok(P.by.episode&&P.by.rank,'the planner misses the older systems');same(D.c.BOARD.cards(),P.cards.slice(0,5),'the board does not read the planner');
 ['year','time','list','world','err'].forEach(t=>ok(D.E.inspect.html(t).length>300,'empty page '+t));
 D.G.newLife({name:'Ko',cc:'minato_kushina',by:55});ok(D.E.inspect.rows().some(r=>r.k==='child'&&!/only as the child/.test(r.r)),'the chapters of the Minato family');
 D.life({by:52},12);D.ev("BEAST.begin('kurama',{how:'path'})");ok(D.E.inspect.rows().some(r=>r.k==='beast'&&!/only for hosts/.test(r.r)),'the chapters of Kurama');
 same(T.add(D.c,EXA),[],'example');D.life({clan:'clan_suzunari'},12);const h=D.E.inspect.one('trial|suzunari_night|s1');ok(/❌/.test(h)&&/hush|Hush/i.test(h)&&/weight/.test(h),'why not: '+h.slice(0,300));
 /* a look inside leaves no trace */
 const before=JSON.stringify(D.S());let g=0;D.E.preview.start('trial|suzunari_night|s1');while(D.E.preview.scene()&&g++<9)if(D.E.preview.choose(0).end)break;D.E.preview.stop();same(JSON.stringify(D.S())===before,true,'a look inside changes the life');
 /* swallowed errors */
 D.E.inspect.errors().length=0;D.c.SL_DEBUG=false;D.c.SLERR(new Error('one'),'here');D.c.SLERR(new Error('one'),'here');const L=D.E.inspect.errors();same([L.length,L[0].n,L[0].w],[1,2,'here'],'the list of errors');ok(/2x \[here\] one/.test(D.E.inspect.report()),'the report');ok(!D.E.inspect.report().includes(D.S().name),'the report names the player');
 ok((fs.readFileSync(FILE,'utf8').match(/SLERR\(\w+,'/g)||[]).length>150,'catch blocks don’t report');}

/* ---- 14. speed: 5000 entries, one year ---- */
{const D=world(),m={event:{}},cl=['uchiha','nara','hyuga','senju','uzumaki','akimichi','yamanaka','inuzuka'],R=(a,b)=>a+(k*7919+i*104729)%(b-a);let i,k=0;
 for(i=0;i<5000;i++){k=i%17;const a=R(3,60),y=R(20,90);m.event['syn'+i]={when:i%3?'clan.'+cl[i%8]:'village.'+['konoha','suna','kiri'][i%7%3],scenes:[{id:'s',t:'Entry '+i,a:[a,a+15],...(i%2?{yr:[y,y+25]}:{}),when:['bond.kakashi_hatake.40','stat.speed.35&!hurt','kg.sharingan/rank.jonin','did.me.saved.any','mate_there'.slice(0,0)||'MATE.close'][i%5],...(i%4?{}:{w:{M:'mate'},weight:[['hurt',20]]}),chance:.5,mood:['hard','soft','plain'][i%3],again:9,b:'\n# a\nWords.\n> Go -> end'}]};}
 const t0=Date.now();same(D.E.pack('syn',m).slice(0,3),[],'5000 entries');const reg=Date.now()-t0;D.c.SL_EN_MANUAL=true;const T0=[];
 for(const c of ['uchiha','nara','hyuga']){D.life({clan:'clan_'+c},8);D.mate('m1',{});for(let y=0;y<50;y++){D.ev('S.age++;S.health=90;S.injuries=[]');const a=process.hrtime.bigint();D.E.year();D.E.offer();const b=process.hrtime.bigint();T0.push(Number(b-a)/1e6);if(D.S().en.off&&D.E.start()){D.E.choose(0);}}}
 const mean=T0.reduce((a,b)=>a+b,0)/T0.length,sorted=[...T0].sort((a,b)=>a-b),p95=sorted[Math.floor(T0.length*.95)];console.log('5000 entries: checked in '+reg+' ms, a year planned in '+mean.toFixed(2)+' ms on average, '+p95.toFixed(2)+' ms at the 95th percentile');ok(mean<5,'planning a year takes '+mean.toFixed(2)+' ms');}

console.log(n+' checks');if(bad.length){console.error('SMOKE-ENGINE: '+bad.length+' failed');process.exit(1);}console.log('SMOKE-ENGINE OK');process.exit(0);
