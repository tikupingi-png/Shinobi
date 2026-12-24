// Quarrels between villages: they climb, calm down, end and are remembered; proof ends them; the old warning still works; every Kage scene can be played.
const T=require('./engine-play.js'),path=require('path'),c=T.load(process.argv[2]||path.join(__dirname,'..','index.html')),G=c.ShinobiLife,ev=c.__ev;
const fail=m=>{console.error('SMOKE-QUARREL FAIL: '+m);process.exit(1);},ok=(x,m)=>{if(!x)fail(m);};
function life(by=82,rank){G.newLife({name:'Aoi',clan:'clanless',village:'village_konoha',sex:'f',by});const S=G.state();S.age=30;if(rank)S.rank=rank;ev('QUARREL.on()');S.world&&(S.world.qu={},S.world.qo=[],S.world.wars=[],S.world.warn={});ev('wdEnsure()');return S;}
const Q=()=>G.state().world.qu;
let S=life();ev("QUARREL.start('village_kumo','child')");ok(Q().village_kumo.s===1,'no quarrel');ok(/Kumo/.test(ev("QUARREL.say(QUARREL.top())"))&&!/[{}]/.test(ev("QUARREL.say(QUARREL.top())")),'cause text: '+ev("QUARREL.say(QUARREL.top())"));
// it climbs one step a year at most, and warns before a war
S.world.qu.village_kumo.y-=1;let last=1,seen={};for(let i=0;i<9&&Q().village_kumo;i++){Q().village_kumo.h=100;S.by--;ev('QUARREL.year(wdEnsure(),curYear(),null)');const q=Q().village_kumo;if(!q)break;ok(q.s-last<=1,'jumped from '+last+' to '+q.s);last=q.s;seen[q.s]=1;if(q.s===4)ok(S.world.warn.village_kumo,'ultimatum without a warning');}
ok(last===4&&ev("!!wdAtWar('village_kumo')"),'no war after the ultimatum, last step '+last);ok(/didn’t come home/.test(ev("wdAtWar('village_kumo').why")),'the war forgot its reason');const mem=S.world.qo.filter(o=>o.v==='village_kumo');ok(mem.length===1&&mem[0].how==='war','not remembered: '+JSON.stringify(S.world.qo));
// calming down, and the warning taken away by somebody else
S=life();ev("QUARREL.start('village_iwa','well')");S.world.warn.village_iwa=1;ev('QUARREL.sync()');ok(Q().village_iwa.s===4,'a warning from elsewhere isn’t step 4');delete S.world.warn.village_iwa;ev('QUARREL.sync()');ok(Q().village_iwa.s===2,'a pact doesn’t take it down');
const r0=S.world.rel.village_iwa;Q().village_iwa.pr=2;ev("QUARREL.heat('village_iwa',-90)");ok(!Q().village_iwa&&S.world.qo[0].how==='truth'&&S.world.rel.village_iwa>r0,'the truth doesn’t end it');ok(/They remember/.test(ev("QUARREL.bar('village_iwa')")),'the page doesn’t remember');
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
