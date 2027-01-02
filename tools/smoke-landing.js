/* The land of the Ōtsutsuki in the Warring States: src/landing.js. node -r ./tools/smoke-shim.js tools/smoke-landing.js */
const {load}=require('./engine-play.js');const c=load(process.argv[2]||'index.html');const ev=s=>c.__ev(s);let n=0;
const ok=(a,t)=>{n++;if(!a)throw new Error(t||'check '+n);},eq=(a,b,t)=>ok(a===b,(t||'')+' '+a+' is not '+b);
const dice=s=>()=>{s=(s*16807)%2147483647;return (s-1)/2147483646;};
const S=()=>ev('S'),L=c.LANDING||ev('LANDING');
function life(o={}){c.Math.random=dice(o.seed||5);ev(`newLife({name:'Aki',clan:'${o.clan||'clan_otsutsuki'}',village:'${o.v||'village_none'}',sex:'${o.sex||'m'}',by:${o.by==null?-45:o.by}})`);seen=[];const s=S();if(s.ot&&o.b)s.ot.b=o.b;if(o.age)s.age=o.age;ev('modalQ.length=0;modalOn=false');return s;}
// pop-ups: __tap sees the ones that open at once, modalQ holds what comes after them
ev('queueModal=(function(q){return function(m){if(window.__tap)return window.__tap(m);return q(m);};})(queueModal)');
let seen=[];const mods=()=>{const q=seen.concat(ev('modalQ.slice()'));seen=[];ev('modalQ.length=0;modalOn=false');return q;};c.__tap=m=>{seen.push(m);};
const texts=m=>[m.title,m.text||'',(m.html||'').replace(/<[^>]+>/g,' ')].join(' ');
// every place, both branches: six tiles in one piece, in the right land, nobody's seat and no landmark
for(const k of Object.keys(L.PLACES))for(const b of ['moon','sky']){
  const s=life({b,age:20}),seats=Object.values(ev('gwBuild().seat'));const sp=L.spot(k),g=ev('gwBuild()');
  eq(sp.length,6,k);eq(new Set(sp).size,6);ok(sp.every(i=>g.byId[i].nat===L.PLACES[k].nat&&!g.byId[i].lm&&!seats.includes(i)),k+' takes somebody’s seat');
  ok(sp.slice(1).every(i=>g.byId[i].nb.some(j=>sp.includes(j))),k+' is in pieces');
  const was=sp.map(i=>ev(`gwOwner('${i}')`)),left={};was.forEach(o=>left[o]=ev(`gwTiles('${o}')`)-was.filter(x=>x===o).length);
  ok(Object.values(left).every(x=>x>=1),'somebody’s left without any land '+JSON.stringify(left));
  const ninj=s.stats.ninjutsu;ok(L.land(k));const m=mods();eq(m.length,1);ok(!/undefined|NaN|\{/.test(texts(m[0])),texts(m[0]));ok(b==='moon'?/tower/.test(m[0].title):/seed/.test(m[0].title));
  eq(ev("gwTiles('_me')"),6);eq(ev('twHome()'),sp[0]);ok(ev(`twIsSeat('${sp[0]}')`),'the seat');ok(/siege/.test(ev(`GW_API.canRaid('${sp[0]}')`))||/Your clan holds/.test(ev(`GW_API.canRaid('${sp[0]}')`)));
  ok([...new Set(was)].every(o=>ev(`gwRel('${o}')`)==='Feud'),'they want it back');eq(ev("gwClan('_me').n"),'Ōtsutsuki');
  eq(ev('twWall()'),(b==='moon'?2:0)+(k==='peaks'?1:0),'the walls');if(k==='dune')eq(s.stats.ninjutsu,ninj+5);
  ok(ev('wsHead()')&&ev('wsHead().name')===s.family.find(f=>f.id==='f_father').name,'father leads');ok(ev('wsLandClans().length')>0,'neighbours');ok(ev('wsRival()'));
  ok(/^Land of/.test(ev("vname('village_none')")),ev("vname('village_none')"));eq(s.vf.home,L.PLACES[k].v);
  const r=JSON.parse(JSON.stringify(s));ev(`S=JSON.parse(${JSON.stringify(JSON.stringify(r))})`);eq(ev("gwTiles('_me')"),6,'after a reload');eq(ev('twHome()'),sp[0]);}
ok(!/clan|\(/.test(L.nm('reto')+L.nm('chikamatsu')));
// nobody else has anything of it
{const s=life({clan:'clan_hyuga',v:'village_konoha',age:20});eq(ev("gwTiles('_me')"),0);ok(!s.ot);ev('ageUp()');ok(!S().ot);eq(ev('twWall()'),0);ok(/Hyūga/.test(ev("gwClan(gwMine()).n")));}
{life({by:50,age:20});ev('ageUp()');ok(!S().ot.ld,'not after the villages are there');eq(ev("gwTiles('_me')"),0);}
// asked once, and older lives of that time as well
{const s=life({b:'sky',age:30});ok(!s.ot.ld);ev('ageUp()');ok(S().ot.ld,'asked on the next birthday');const k=S().ot.ld.p+S().ot.ld.s;if(S().alive){ev('ageUp()');eq(S().ot.ld.p+S().ot.ld.s,k,'only once');}
 const h=L.chart();ok((h.match(/<circle/g)||[]).length===4&&h.length<90000,'the map '+h.length);}
// the tree: riches, thirst, and the three answers
{const s=life({b:'sky',age:20});L.land('peaks',true);mods();c.Math.random=()=>.9;let r=s.ryo;L.year();ok(s.ryo>r&&s.ot.ld.dry===1,'riches');for(let i=0;i<2;i++)L.year();ok(!mods().length);
 L.year();let q=mods();eq(q.length,1,'the wells');ok(/bucket/.test(q[0].text)&&!/\{|undefined/.test(q[0].text));s.ryo=9000;s.ot.ld.d={};s.ot.ld.sy=null;L.scene();q=mods();eq(q[0].choices.length,3);const A=L.next()[0];
 const copy=JSON.stringify(s),back=()=>ev(`S=JSON.parse(${JSON.stringify(copy)})`);
 q[0].choices[1].fn();ok(S().ryo<9000&&S().ot.ld.dry===0,'the canal');mods();back();
 L.scene();S().ot.ld.d={};S().ot.ld.sy=null;L.scene();q=mods();q[q.length-1].choices.slice(-1)[0].fn();ok(ev('twS().wars.length')===1&&ev('twS().wars[0].foe')===A,'war');ok(!/undefined/.test(texts(mods()[0])));back();
 S().ot.ld.d={};S().ot.ld.sy=null;L.scene();q=mods();q[0].choices[0].fn();ok(S().ot.ld.burnt!=null,'burnt');eq(ev(`gwRel('${A}')`),'Truce','they remember');mods();r=S().ryo;L.year();eq(S().ryo,r,'no more riches');
 for(const z of L.SCENES.tree){ev(`S=JSON.parse(${JSON.stringify(copy)})`);const d={};L.SCENES.tree.forEach(x=>{if(x!==z)d[x.id]=1;});S().ot.ld.d=d;S().ot.ld.sy=null;ok(L.scene(),z.id);ok(!/\{|undefined/.test(texts(mods()[0])));}}
{const s=life({b:'sky',age:20});L.land('river',true);mods();c.Math.random=()=>.1;const before=ev("gwTiles('_me')");s.ot.ld.sy=curY();L.year();ok(ev("gwTiles('_me')")===before+1,'the roots take a tile');for(let i=0;i<30;i++)L.year();ok(ev("gwTiles('_me')")<=16,'and stop');const seats=Object.values(ev('gwBuild().seat'));ok(L.tiles().every(t=>!t.lm&&!seats.includes(t.id)),'never a seat');mods();}
function curY(){return ev('curYear()');}
// the tower: no riches, three scenes, both answers
for(const z of L.SCENES.tower)for(const a of [0,1]){const s=life({b:'moon',age:20});L.land('island',true);mods();s.ryo=5000;c.Math.random=()=>.9;const d={};L.SCENES.tower.forEach(x=>{if(x!==z)d[x.id]=1;});s.ot.ld.d=d;ok(L.scene(),z.id);const q=mods(),A=L.next()[0];ev(`twGwSet('${A}','Truce')`);ok(!/\{|undefined/.test(texts(q[0])));q[0].choices[a].fn();eq(ev(`gwRel('${A}')`),a?'Feud':'Ally');ok(!/\{|undefined/.test(texts(mods()[0])));}
{const s=life({b:'moon',age:13});L.land('island',true);mods();c.Math.random=()=>.9;ok(!L.scene(),'not for children');const f=L.next()[0];ok(!ev(`twStart('${f}','feud',{mom:47})`),'the sea');s.ot.ld.y-=7;ok(ev(`twStart('${f}','feud',{mom:47})`),'not for ever');}
// lose a tile, win a tile, lose everything
{const s=life({b:'moon',age:25});L.land('dune',true);mods();const t=L.tiles().find(x=>x.id!==s.ot.ld.s),f=L.next()[0];ev(`gwFlip('${t.id}','${f}','war')`);eq(ev("gwTiles('_me')"),5);ok(L.held());ev(`gwFlip('${t.id}','_me','war')`);eq(ev("gwTiles('_me')"),6);
 const w=ev(`twStart('${f}','feud',{mom:10})`);ok(w);c.__w=w;ev('twS().wars[0].lsDone=1;twMyFall(twS().wars[0])');eq(ev("gwTiles('_me')"),0);L.year();ok(S().ot.ld.lost!=null,'lost');ok(!L.held());eq(ev('twWall()'),0);ok(ev('wsHead()'));L.year();mods();}
// father dies: the eldest leads, like in every clan
{const s=life({b:'moon',age:22});L.land('peaks',true);mods();s.family=s.family.filter(f=>!f.sib);ev("famDeath(S.family.find(f=>f.id==='f_father'))");ok(ev('khIsHead()'),'you lead');eq(ev('wsHead().me'),true);}
// the heir keeps the land, and Year 1 comes
{const s=life({b:'sky',age:40,by:-45});L.land('river',true);mods();s.by=curY()-40;s.kids.push({id:'k1',name:'Mio',sex:'f',age:18,alive:true,stats:JSON.parse(JSON.stringify(s.stats)),blood:{clan_otsutsuki:60},eligible:{clan_otsutsuki:true},destiny:{},traits:[],talents:[],nature:'water',node:'n_k1',rel:80});s.tree.n_k1={id:'n_k1',name:'Mio',clan:'clan_otsutsuki',gen:2,parents:[s.myNode],spouse:null,kids:[],alive:true,age:18};
 const seat=s.ot.ld.s;if(ev("continueAs('k1')")){eq(S().name.split(' ')[0],'Mio');ok(S().ot.ld&&S().ot.ld.s===seat,'the heir’s land');eq(ev('twHome()'),seat);eq(S().vf.home,'village_konoha');}else ok(0,'no heir');mods();}
let crossed=0;for(let i=0;i<14&&crossed<5;i++){const k=Object.keys(L.PLACES)[i%4];life({b:i%2?'moon':'sky',by:-20,seed:70+i*13,sex:i%3?'f':'m'});L.land(k,true);for(let y=0;y<24&&S().alive;y++){S().hp=100;S().health=100;ev('ageUp()');mods();}
  if(!S().alive||curY()<1)continue;crossed++;ok(S().ot.ld.end!=null,'the end of the era');ok(S().vf.done,'the choice');ok(S().village===L.PLACES[k].v||S().village==='village_none',S().village);ok(ev('wsHead')&&typeof ev(`gwVil('${S().ot.ld.s}')`)==='string');if(!S().ot.ld.lost)ok(/tower|stump/.test(ev(`twHistHTML('${S().ot.ld.s}')`)),'still on the map');}
ok(crossed>=3,'only '+crossed+' lives crossed Year 1');
console.log('landing: '+n+' checks passed, '+crossed+' lives across Year 1');
