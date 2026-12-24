// Quarrels between villages: they climb, calm down, end and are remembered; proof ends them; the old warning still works; every Kage scene can be played.
const T=require('./engine-play.js'),path=require('path'),c=T.load(process.argv[2]||path.join(__dirname,'..','index.html')),G=c.ShinobiLife,ev=c.__ev;
const fail=m=>{console.error('SMOKE-QUARREL FAIL: '+m);process.exit(1);},ok=(x,m)=>{if(!x)fail(m);};
function life(by=82,rank){G.newLife({name:'Aoi',clan:'clanless',village:'village_konoha',sex:'f',by});const S=G.state();S.age=30;if(rank)S.rank=rank;ev('QUARREL.on()');S.world&&(S.world.qu={},S.world.qo=[],S.world.wars=[],S.world.warn={});ev('wdEnsure()');return S;}
const Q=()=>G.state().world.qu;
let S=life();ev("QUARREL.start('village_kumo','child')");ok(Q().village_kumo.s===1,'no quarrel');ok(/Kumo/.test(ev("QUARREL.say(QUARREL.top())"))&&!/[{}]/.test(ev("QUARREL.say(QUARREL.top())")),'cause text: '+ev("QUARREL.say(QUARREL.top())"));
// it climbs one step a year at most, and warns before a war
S.world.sms=[{y:ev('curYear()')+20}];/* no summit steps in here: that's smoke-summit */S.world.qu.village_kumo.y-=1;let last=1,seen={};for(let i=0;i<9&&Q().village_kumo;i++){Q().village_kumo.h=100;S.by--;ev('QUARREL.year(wdEnsure(),curYear(),null)');const q=Q().village_kumo;if(!q)break;ok(q.s-last<=1,'jumped from '+last+' to '+q.s);last=q.s;seen[q.s]=1;if(q.s===4)ok(S.world.warn.village_kumo,'ultimatum without a warning');}
ok(last===4&&ev("!!wdAtWar('village_kumo')"),'no war after the ultimatum, last step '+last);ok(/didn’t come home/.test(ev("wdAtWar('village_kumo').why")),'the war forgot its reason');const mem=S.world.qo.filter(o=>o.v==='village_kumo');ok(mem.length===1&&mem[0].how==='war','not remembered: '+JSON.stringify(S.world.qo));
// calming down, and the warning taken away by somebody else
S=life();ev("QUARREL.start('village_iwa','well')");S.world.warn.village_iwa=1;ev('QUARREL.sync()');ok(Q().village_iwa.s===4,'a warning from elsewhere isn’t step 4');delete S.world.warn.village_iwa;ev('QUARREL.sync()');ok(Q().village_iwa.s===2,'a pact doesn’t take it down');
const r0=S.world.rel.village_iwa;Q().village_iwa.pr=2;ev("QUARREL.heat('village_iwa',-90)");ok(!Q().village_iwa&&S.world.qo[0].how==='truth'&&S.world.rel.village_iwa>r0,'the truth doesn’t end it');ok(/They remember/.test(ev("QUARREL.bar('village_iwa')")),'the page doesn’t remember');
// every kind of quarrel can show what doesn't fit, whoever did it
for(const k of ev('Object.keys(QUARREL.CAUSE)'))ev(`QUARREL.CAUSE['${k}'].t`).forEach((w,i)=>{if(!w)return;c.__q={c:k,t:['us','them','third'][i],n:'Tamaki Doi',p:'the ford'};const x=ev("QUARREL.shows(__q,'village_iwa')");ok(x.length>25&&!/[{}]|Something about it/.test(x),'no proof for '+k+' '+i+': '+x);});
// how we got here: start, step, proof, somebody stepping in and the end are all written down, and the page can show them
S=life();ev("QUARREL.start('village_iwa','rice')");let q=Q().village_iwa;q.y-=2;q.h=70;q.t='third';S.age++;ev('QUARREL.year(wdEnsure(),curYear(),null)');q=Q().village_iwa;ok(q.s===2&&q.hi.length===2,'the step isn’t in the history');
const chip=x=>ev(`EPISODE.apply(['${x}'],ENGINE.plain('between'),{lg:''})`);chip('proof:+1');ok(q.pr===1&&/🔎/.test(q.hi[2][1])&&/sold before/.test(q.hi[2][2]),'the proof isn’t in the history: '+JSON.stringify(q.hi));
chip('quarrel:-9');ok(q.me>=19&&q.mn==='Aoi','nobody knows that you helped');let pg=ev("QUARREL.bar('village_iwa')");ok(/How we got here/.test(pg)&&(pg.match(/<li>/g)||[]).length===q.hi.length,'the history isn’t on the page');
chip('quarrel:-90');let o=S.world.qo[S.world.qo.length-1];ok(!Q().village_iwa&&o.how==='peace'&&o.mx===2&&o.hi.length>=5,'the end isn’t written down: '+JSON.stringify(o));Object.keys(Q()).forEach(v=>delete Q()[v]); // another village may have begun one in the same years
ok(ev("EPISODE.has('settled.2',ENGINE.plain('between'))")&&!ev("EPISODE.has('settled.3',ENGINE.plain('between'))"),'the reward belongs to step 2');
ok(/<details/.test(ev("QUARREL.bar('village_iwa')")),'an old quarrel can’t be opened');
// a quiet time between the same two villages, also when an older system wants to start something
ok(ev("QUARREL.quiet('village_iwa')")&&!ev("QUARREL.quiet('village_kumo')"),'no quiet time');S.world.warn.village_iwa=1;ev('QUARREL.sync()');ok(!Q().village_iwa&&!S.world.warn.village_iwa,'a new quarrel in the quiet time');
for(let i=0;i<5;i++){S.world.rel.village_iwa=-90;S.age++;ev('QUARREL.year(wdEnsure(),curYear(),null)');ok(!Q().village_iwa,'a new quarrel after '+(i+1)+' years');}
S.age+=2;ok(!ev("QUARREL.quiet('village_iwa')"),'the quiet time never ends');
// the clerk writes, and the favour can be called in once
Object.keys(Q()).forEach(v=>delete Q()[v]);S.world.qo=S.world.qo.filter(x=>x.v==='village_iwa');chip('contact');ok(S.world.qn.village_iwa===o.b,'no contact');chip('favour');ok(/owes you a favour/.test(ev("QUARREL.bar('village_iwa')")),'the favour isn’t on the page');
Object.keys(Q()).forEach(v=>delete Q()[v]);ev("QUARREL.start('village_iwa','courier')");q=Q().village_iwa;q.y--;ev('QUARREL.year(wdEnsure(),curYear(),null)');if(Q().village_iwa)ok(q.pr===1,'the contact doesn’t write');else{ev("QUARREL.start('village_iwa','courier')");q=Q().village_iwa;}
q.s=4;q.h=95;S.world.warn.village_iwa=ev('curYear()');ok(/Call in the favour/.test(ev("QUARREL.bar('village_iwa')")),'no button for the favour');ok(ev("QUARREL.favour('village_iwa')")&&q.s===2&&!S.world.warn.village_iwa,'the favour doesn’t stop the war');ok(!ev("QUARREL.favour('village_iwa')"),'the favour works twice');
// nothing for missing-nin, before the villages, or in a great war
S=life();S.village='village_none';ok(!ev('QUARREL.on()'),'a missing-nin has no village');S=life(-40);ok(!ev('QUARREL.on()'),'no villages yet in year '+ev('curYear()'));
S=life();ev("QUARREL.year(wdEnsure(),curYear(),{n:'war'})");ok(!Object.keys(Q()).length,'quarrels start in a great war');
// the page of the villages
S=life(82,'kage');ev("QUARREL.start('village_suna','rice')");const h=ev('wdRelHTML()');ok(h.split('class="qu"').length===2,'the ladder isn’t on the page once');ok(h.indexOf('class="qu"')>h.indexOf('Suna')&&/Incident/.test(h),'the ladder stands at the wrong village');
// every scene, every choice, for a Kage and for the others, in every kind of quarrel
let plays=0;const ids=ev("ENGINE.get('event','between').data.scenes.map(s=>s.id+'|'+(s.when||''))"),CA=ev('Object.keys(QUARREL.CAUSE)');
for(const row of ids){const id=row.split('|')[0],w=row.slice(id.length+1),K=/(^|&)kage/.test(w);const st=+(/quarrel\.(\d)/.exec(w)||[0,1])[1];
 for(let n=0;n<48;n++){S=life(82,K?'kage':n%2?'jonin':'genin');if(/yard|salt|bags/.test(id))S.age=10;ev(`QUARREL.start('village_iwa','${CA[n%CA.length]}')`);const q=Q().village_iwa;q.s=st;q.t=['us','them','third'][n%3];q.pr=(n>>2)%3;q.h=50;
  const txt=ev(`(function(){var d=ENGINE.get('event','between').data.scenes.find(function(s){return s.id==='${id}'}),C=Object.assign({},ENGINE.plain('between'));var W={M:{name:'Ren',n:'Ren',d:'your friend Ren',sex:'m',age:10,voice:'sunny',ok:1,alive:1,ref:'x',bond:50},P:{name:'Mai',n:'Mai',d:'your mother',sex:'f',age:35,voice:'dry',ok:1,alive:1,ref:'y',bond:50}};Object.defineProperty(C,'P',{value:W});return d.b.split('\\n').filter(function(l){return l&&!/^(#|\\/\\/)/.test(l)}).map(function(l){l=l.replace(/^\\? ?[^|]*\\| /,'').replace(/^> ?(\\?[^|]*\\| )?/,'').replace(/ -> .*$/,'');return EPISODE.text(l,C)}).join('\\n')})()`);
  if(/[{}\[\]]|undefined|NaN/.test(txt))fail(id+': '+/.{0,60}([{}\[\]]|undefined|NaN).{0,40}/.exec(txt)[0]);plays++;}}
console.log('SMOKE-QUARREL OK: '+plays+' texts, '+ids.length+' scenes');
