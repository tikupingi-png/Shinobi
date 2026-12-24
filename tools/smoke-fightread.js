// fightread.js: everything you know is in the fight, sorted by what it is for; jutsu work against each other, for both sides by one table
const T=require('./engine-play.js');const c=T.load(process.argv[2]||'index.html'),ev=c.__ev,G=c.ShinobiLife,FR=c.FR,I=c.INTENT;c.SL_DEBUG=true;
let n=0;const ok=(b,m)=>{n++;if(!b){console.error('SMOKE-FIGHTREAD FAIL: '+m);process.exit(1);}};
ok(FR&&I,'no api');
// 1. every technique has a use
const moves=ev("Object.keys(D.techs).map(mkMove).filter(Boolean)"),cnt={};moves.forEach(m=>{const u=FR.use(m);ok(FR.KINDS[u],m.name+' has no use: '+u);cnt[u]=(cnt[u]||0)+1;const t=ev('D.techs')[m.tid];if(t.use)ok(t.use===u,m.name+' says '+t.use+' and gets '+u);});
FR.ORDER.filter(u=>u!=='eye').forEach(u=>ok(cnt[u]>20,'hardly any '+u));
const use=name=>FR.use(moves.find(m=>m.name===name));
[['Earth Release: Mud Wall','wall'],['Shadow Imitation Technique','bind'],['Water Prison Technique','bind'],['Demonic Illusion: Hell Viewing','illusion'],['Flying Thunder Step','move'],['Clone Technique','move'],['Byakugan Sight','sense'],['Mystical Palm','heal'],['Fire Release: Flame Bullet','attack'],['Eight Gates: Gate of Opening','boost']].forEach(x=>ok(use(x[0])===x[1],x[0]+' is '+use(x[0])));
// a life that knows a lot
function life(clan,lv,rk,count){G.newLife({name:'Fr',clan,village:'village_konoha',sex:'m',by:40});const S=G.state();S.age=24;S.rank=rk;S.level=lv;Object.keys(S.stats).forEach(k=>S.stats[k]=20+lv*.7);
 ev(`(function(){var n=0;clanNodes(S.clan).concat(OPEN_NODES).forEach(function(x){if(x.type==='technique'&&(x.branch||'').indexOf('mangekyo')<0&&!((x.requirements||{}).kekkei_genkai||[]).length&&n<${count}){S.learned[x.id]=1;n++;}})})()`);return S;}
const mk=rk=>{const S=G.state();S.health=100;S.strain=0;S.injuries=[];S.alive=true;return ev('newCombat')({kind:'mission',title:'T',enemy:ev("genEnemy('"+(rk||'A')+"',{generic:1})")});},step=ev('step'),ai=ev('aiPick');
// 2. the screen: nothing is left out, one place for each, the star on top
{const S=life('clan_nara',48,'jonin',90),x=mk();I.plan(x);const L=FR.list(x);ok(x.p.moves.length>=60,'only '+x.p.moves.length+' jutsu');
 ok(x.p.moves.every(m=>L.filter(i=>i.x.id===m.id).length===1),'a jutsu is missing or there twice');
 let html='',seen=new Set();for(const u of ['fav'].concat(FR.ORDER)){x.ui={fr:u};const h=FR.body(x);ok(!/undefined|NaN|\[object/.test(h),'broken text in '+u);if(u!=='fav')(h.match(/data-fr="[^"]+"/g)||[]).forEach(q=>seen.add(q));html+=h;}
 ok(x.p.moves.every(m=>seen.has('data-fr="'+m.id+'"')),'not every jutsu can be reached');for(const b of ['basic','charge','flee','hold'])ok(html.includes('data-cb="'+b+'"'),'no '+b);
 const weak=L.filter(i=>i.use==='attack').pop().x.id;ok(FR.star(weak),'no star');const top=FR.list(x).filter(i=>i.use==='attack')[0].x.id;ok(top===weak,'the favourite is not at the top of its kind');
 x.ui={fr:'fav'};ok(FR.body(x).indexOf('data-fr="'+weak+'"')<FR.body(x).indexOf('aria-pressed="false"'),'the favourite is not at the top');ok(S.fr.s[weak]&&JSON.parse(JSON.stringify(S)).fr.s[weak],'the star is not kept');ok(!FR.star(weak),'the star stays');}
// 3. answers
const M=(o)=>Object.assign({id:'t:zz_'+o.name,tid:'zz_'+o.name,rank:'B',cat:'off',cost:1,cd:0,el:null,fx:[{k:'d',p:100,s:'ninjutsu'}]},o);
function meet(kind,mine,theirs,opt){let hits=0,dealt=0,taken=0,held=0,N=(opt||{}).n||250;for(let i=0;i<N;i++){const x=mk();x.p.sharingan=x.e.sharingan=0;x.p.kgs=x.e.kgs=[];x.p.dodge=x.e.dodge=-99;x.e.crit=x.p.crit=0;x.p.maxhp=x.p.hp=x.e.maxhp=x.e.hp=1e6;x.p.ch=x.e.ch=5000;x.e.nat=x.p.nat=[];x.e.shield=x.p.shield=0;
  x.p.moves=[mine].filter(Boolean);x.e.moves=[theirs].filter(Boolean);const act=theirs?theirs.id:kind==='strike'?'basic':kind==='guard'?'guard':'charge';x.plan={turn:x.turn,act,kind,show:kind,el:theirs?theirs.el:null};if(opt&&opt.pre)opt.pre(x);
  const h=x.p.hp;step(x,mine?mine.id:'basic');dealt+=1e6-x.e.hp;taken+=h-x.p.hp;if(x.p.hp===h)hits++;if(x.log.some(l=>/lose(s)? (a turn|2 turns)/.test(l)))held++;}
 return {miss:hits/N,dealt:dealt/N,taken:taken/N,held:held/N};}
const fireball=M({name:'Fireball',rank:'A',el:'fire',fx:[{k:'d',p:300,s:'ninjutsu'}]}),water=M({name:'Wave',rank:'A',el:'water'}),wind=M({name:'Gale',rank:'A',el:'wind'}),plain=M({name:'Beam',rank:'A'}),dart=M({name:'Dart',rank:'D'}),
 bind=M({name:'Bind',cat:'deb',fx:[{k:'t',s:'bound',c:.4,t:2}]}),dream=M({name:'Dream',cat:'deb',fr:'illusion',fx:[{k:'t',s:'confused',c:.4,t:2}]}),stepm=M({name:'Flicker Step',cat:'buf',fx:[{k:'b',st:'speed',v:1,t:3}]}),mud=M({name:'Mud Wall',cat:'def',el:'earth',fx:[{k:'s',v:1,t:1}]}),wwall=M({name:'Water Wall',cat:'def',el:'water',fx:[{k:'s',v:1,t:1}]}),heal=M({name:'Palm',cat:'hea',fx:[{k:'h',v:1}]}),eye=M({name:'Look',cat:'buf',fx:[{k:'b',st:'perception',v:1,t:3}]});
{const base=meet('heavy',plain,fireball).taken,w=meet('heavy',water,fireball).taken,wi=meet('heavy',wind,fireball);ok(w<base*.5,'water does not beat fire: '+w+' of '+base);ok(wi.taken>base,'wind against fire is no mistake');ok(wi.dealt<meet('heavy',plain,fireball).dealt*.85,'the weaker nature hits as hard');
 const d=meet('heavy',dart,fireball).miss;ok(d>.2&&d<.75,'a fast jutsu stops seals '+d);ok(meet('heavy',plain,fireball).miss<.05,'a slow one stops seals');
 const g=meet('heavy',mud,fireball).taken,gw=meet('heavy',wwall,fireball).taken;ok(g<base*.35&&gw<g*.4,'walls: '+[base,g,gw]);
 const s=meet('strike',stepm).miss;ok(s>.4&&s<.9,'a step aside: '+s);
 const b=meet('strike',bind).held,b0=meet('heavy',bind,plain).held;ok(b>b0+.1,'running into a bind: '+b+' / '+b0);
 const il=meet('guard',dream),il2=meet('strike',dream);ok(FR.edge('illusion',false,null,'guard').g&&FR.edge('illusion',false,null,'strike').b,'illusions');
 const healed=k=>{const x=mk();x.p.moves=[heal];x.p.hp=1;x.p.maxhp=100000;x.p.kgAtk=x.p.regen=0;x.p.paRules=[];x.p.shield=1e9;x.p.shT=9;x.p.ch=99;heal.fx=[{k:'h',v:10}];const a=k==='open'?'charge':'basic';x.plan={turn:x.turn,act:a,kind:k,show:k};step(x,heal.id);return x.p.hp;};ok(healed('open')>healed('strike')*2,'healing in a quiet moment');ok(heal.fx[0].v===10,'the jutsu itself was changed');
 // sensing: no feints and names for three rounds, and an opening afterwards
 let q;for(let i=0;i<60;i++){q=mk();q.p.moves=[eye,plain];q.p.ch=999;q.e.moves=[bind];q.plan={turn:q.turn,act:bind.id,kind:'trick',show:'trick'};step(q,eye.id);if(q.frOp===q.turn)break;}
 ok(q.frOp===q.turn&&q.log.some(l=>/really doing/.test(l)),'sensing never saw through a trick');I.plan(q);ok(q.plan.show===q.plan.kind,'still fooled');ok(FR.fits(q,plain)&&/opening/.test(FR.fits(q,plain).w),'the opening is not shown');
 const o1=meet('guard',plain,null,{pre:x=>{x.frOp=x.turn;}}).dealt,o0=meet('guard',plain).dealt;ok(o1>o0*1.25&&o1<o0*1.45,'the opening: '+o1/o0);}
// 4. the same table for them: their bind catches somebody who runs, and they learn your habits
{const a=(mine)=>{let h=0;for(let i=0;i<400;i++){const x=mk();x.p.moves=[plain,stepm];x.p.dodge=-99;x.e.dodge=-99;x.p.ch=x.e.ch=999;x.p.maxhp=x.p.hp=x.e.maxhp=x.e.hp=1e6;x.e.moves=[bind];x.plan={turn:x.turn,act:bind.id,kind:'trick',show:'trick'};step(x,mine);if(x.p.skip>0||(x.p.sts||[]).length)h++;}return h/400;};
 const run=a('basic'),far=a(plain.id);ok(run>far+.1,'you can run at them without danger: '+run+' / '+far);
 const life2=(hab)=>{let k=0;for(let i=0;i<400;i++){const x=mk();x.e.lv=60;x.e.ch=9999;x.e.moves=[mud,plain];x.frHab=hab;I.plan(x);if(x.plan.act===mud.id)k++;}return k/400;};
 const h1=life2(['attack','attack']),h0=life2(['attack','heal']);ok(h1>h0+.15&&h1<.7,'habits: '+h1+' / '+h0);}
// 5. auto-resolve does not use any of it
{const x=mk();I.plan(x);ev('autoResolve')(x);ok(x.over&&!x.frHab,'auto-resolve reads plans');}
// 6. abilities that last: three rounds of foresight with counter-blows, a debt of wounds, the enemy's own last jutsu
{const fore=M({name:'fore',cat:'buf',fx:[{k:'b',st:'perception',v:1,t:3}]}),debt=M({name:'debt',fx:[{k:'d',p:1,s:'ninjutsu'}]});let cnt=0;
 FR.power(fore.tid,{rounds:3,hurt:(x,f,o)=>{o.hp-=10;cnt++;return 0;}});FR.power(debt.tid,{use:(x,f,o)=>{o.hp=Math.max(0,o.hp-(x.took?x.took.p:0));return 0;}});
 const x=mk();x.p.moves=[fore,debt];x.e.moves=[];x.p.maxhp=x.p.hp=x.e.maxhp=x.e.hp=1e6;x.p.dodge=-99;x.p.ch=9999;const at=a=>{x.plan={turn:x.turn,act:'basic',kind:'strike',show:'strike'};x.e.skip=0;x.e.sts=[];step(x,a);};
 at(fore.id);const h=x.p.hp;at('basic');at('basic');ok(x.p.hp>=h&&cnt===3,'foresight: '+cnt);for(let q=0;q<6&&x.p.hp>=h;q++)at('basic');ok(x.p.hp<h&&cnt===3,'foresight never ends');ok(x.last.p===fore,'the last jutsu is not remembered');const e=x.e.hp,t=x.took.p;ok(t>0,'wounds are not counted');at(debt.id);ok(e-x.e.hp>=t,'the debt is not paid');}
// 7. who answers wins at least as often as who only attacks, at every rank
{const out=[];for(const [rk,lv,er] of [['genin',14,'C'],['chunin',28,'B'],['jonin',48,'A'],['jonin',62,'S']]){const S=life('clan_hyuga',lv,rk,Math.round(8+lv/2)),L0=JSON.stringify(S.learned);const run=p=>{let w=0;for(let i=0;i<100;i++){S.level=lv;S.rank=rk;S.learned=JSON.parse(L0);const x=mk(er);let g=0;while(!x.over&&g++<80)step(x,p(x));if(x.res==='win')w++;}return w;};
  const atk=x=>{I.plan(x);return ai(x,x.p,x.e,false);},ans=x=>{I.plan(x);const g=FR.list(x).filter(i=>i.ok&&i.x.move&&i.fit&&i.fit.g).sort((a,b)=>b.pw-a.pw);return g.length?g[0].x.id:atk(x);};
  const a=run(atk),b=run(ans);out.push(er+' '+a+'/'+b);ok(b>=a-12,'answering does not pay: '+out);}console.log('only attacking / answering, wins of 100: '+out.join(' · '));}
// 8. whole lives
{const N=+process.env.LIVES||40;let y=0;const cl=['clan_nara','clan_uchiha','clan_hyuga','clan_senju','clan_uzumaki','clan_aburame'];for(let i=0;i<N;i++){G.newLife({name:'L'+i,clan:cl[i%6],sex:i%2?'m':'f',by:30+i%50});let S=G.state(),g=0;while(S.alive&&g++<110){ev('ageUp()');S=G.state();y++;}JSON.stringify(S);}console.log(N+' lives, '+y+' years');ok(y>N*15,'short lives');}
console.log('uses: '+JSON.stringify(cnt));console.log('SMOKE-FIGHTREAD OK, '+n+' checks');process.exit(0);
