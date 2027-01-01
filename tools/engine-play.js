#!/usr/bin/env node
/* Checks the content of the engine and plays it (docs/engine.md, section 12).
   node tools/engine-play.js [index.html] [--with file.js] [--plays 40] [--lives 60] [--clan uchiha] [--quiet]
   A file for --with either exports a function (ENGINE) => …, or is a plain src/ file that calls ENGINE.define and ENGINE.pack.
   Ends with 1 when an entry is broken, a scene throws, or something can never be seen. Weak spots are only reported. */
require('./smoke-shim.js');
const fs=require('fs'),path=require('path'),vm=require('vm'),APP=path.join(__dirname,'..');
function load(file){
  const html=fs.readFileSync(file,'utf8'),sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
  const mkEl=()=>({innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){}});
  const els={},store={},ctx={console,Math:Object.create(Math),JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},
    localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_EN_QUIET=true;vm.createContext(ctx);
  for(let s of sc){if(s.includes('boot();\n})();'))s=s.replace('boot();\n})();','window.__ev=function(x){return eval(x)};boot();\n})();');vm.runInContext(s,ctx);}
  return ctx;}
/* a small generator of its own, so that two runs report the same */
function dice(n){let a=n|0;return ()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};}
/* files registered together, so that they may point at each other */
function add(ctx,file){
  const src=fs.readFileSync(file,'utf8');if(/module\.exports/.test(src))return require(path.resolve(file))(ctx.ENGINE);
  const map={},E=ctx.ENGINE;ctx.__E=new Proxy(E,{get(t,k){if(k==='define')return (a,b,d)=>{(map[a]=map[a]||{})[b]=d;};if(k==='pack')return (n,m)=>{for(const a in m)for(const b in m[a])(map[a]=map[a]||{})[b]=m[a][b];};return t[k];}});
  ctx.__ev('(function(ENGINE){'+src+'\n})(window.__E)');return E.pack(path.basename(file),map);}

function play(ctx,o){
  o=Object.assign({plays:40,lives:60},o);const E=ctx.ENGINE,EP=ctx.EPISODE,ev=ctx.__ev,G=ctx.ShinobiLife,bad=[],weak=[],R=dice(o.seed||7),pick=a=>a[Math.floor(R()*a.length)];ctx.Math.random=dice(o.seed||7);
  const M=E.moments().filter(m=>m.kind!=='beast'),S=()=>G.state(),clans=[...new Set(E.list('clan').map(x=>'clan_'+x.id).concat(JSON.stringify(M.map(m=>m.en.data)).match(/clan[._][a-z]+/g)||[]).map(c=>c.replace('clan.','clan_')))].filter(c=>ev('!!CLAN['+JSON.stringify(c)+']'));
  E.problems().forEach(p=>bad.push('left out: '+E.say(p)));E.inspect.notes().forEach(n=>weak.push(n));
  const fams=E.list('family').map(f=>f.pair);
  function birth(i){const cl=o.clan?'clan_'+o.clan.replace(/^clan_/,''):i%4===3||!clans.length?pick(['clanless','clan_uchiha','clan_nara','clan_hyuga','clan_senju','clan_uzumaki']):clans[i%clans.length],vs=cl==='clanless'?['village_konoha','village_suna']:ev('CLAN['+JSON.stringify(cl)+'].villages.map(function(v){return v.id})');
    if(fams.length&&i%5===4)G.newLife({name:'Kin'+i,sex:i%2?'f':'m',cc:fams[i%fams.length]});else G.newLife({name:'Kin'+i,sex:i%2?'f':'m',clan:cl,village:vs[0],by:30+Math.floor(R()*32)});return S();}
  /* half of the lives have company, made with the game's own functions: a friend and a foe, later a partner and a child, and somebody they lost */
  function company(i){if(i%2)return;ev(`(function(){
    if(S.age>=8)[['friend',60],['foe',-30]].forEach(function(q){if(EPISODE.cands(q[0]).length)return;D.chars.some(function(c){var a=charAgeIn(c,curYear());if(c.village!==S.village||a==null||a<5||Math.abs(a-S.age)>12||S.npc&&S.npc[c.id])return false;var n=npc(c.id);n.met=1;n.rel=q[1];n.mt=n.mt||{how:'your village',y:curYear()};if(EPISODE.cands(q[0]).length)return true;delete S.npc[c.id];return false;});});
    if(S.age>=12&&!EPISODE.cands('lost').length){var f=S.family.filter(function(x){return x.alive&&!x.charId&&x.age>=30;})[0];if(f)famDeath(f);}
    if(S.age>=22&&!hasPartner()&&!S.kids.length){var p=genCandidate([]);if(p&&p.age>=18){p.rel=80;p.status='engaged';S.partner=p;if(marry(true))birth();else S.partner=null;}}
    modalQ=[];})()`);}
  /* a scene about a quarrel between villages gets one, at the step it asks for, with more or less proof, and somebody who sits in the office */
  function quarrel(m,t){const w=(m.d.when||'')+' '+m.d.b;if(!/\b(quarrel|proof|culprit|cause|victim)[.:]/.test(w))return;const st=/quarrel\.(\d)/.exec(m.d.when||'');if(!st)return;
    ev(`(function(){if(!QUARREL.on())return;var v=S.village==='village_iwa'?'village_kumo':'village_iwa',q=S.world.qu;Object.keys(q).forEach(function(k){delete q[k];});QUARREL.start(v);q=q[v];q.s=${st[1]};q.h=60;q.pr=${t%3};q.t=['us','them','third'][${(t/3|0)%3}];if(${/kage/.test(w)&&(!/!kage/.test(m.d.when||'')&&t%2===0||/&kage/.test(m.d.when||''))}&&S.age>=16)S.rank='kage';})()`);}
  /* every fourth time you've been in the other scenes of this entry already: the flags they leave, one at a time */
  /* a lesson needs a jutsu that is being learned: one of the kind and rank the scene asks for */
  function lesson(m,t){if(m.kind!=='lesson')return;const w=m.d.when||'',kinds=(w.match(/art\.\w+/g)||[]).map(x=>x.slice(4)),nay=(w.match(/nay\.(\w+)/)||[])[1],from=(w.match(/from\.(\w+)/)||[])[1];
    ctx.__l=[kinds,/jrank\.S/.test(w)?'S':/jrank\.A/.test(w)||t%2?'A':'B',nay,from,t,(m.en.data.by||[])[0],m.en.data.way[0]];ev(`(function(q){var L=OPEN_NODES.concat(clanNodes(S.clan)).filter(function(n){return LW.strong(n)&&n.rank===q[1]&&(!q[0].length||LW.arts(n).some(function(a){return q[0].indexOf(a)>=0;}));}),n=L[q[4]*7%L.length];
      ENGINE.state().ls={n:n.id,t:n.technique_ids[0],k:q[6]==='person'&&!q[5]||/half|no|first/.test(q[6])?'family':q[6],cid:q[5]?'char_'+q[5].replace(/^char_/,''):undefined,no:q[2],v:q[3]&&VILLAGES['village_'+q[3]]?'village_'+q[3]:'village_kiri',cl:q[3]&&CLAN['clan_'+q[3]]?'clan_'+q[3]:S.clan,ref:q[5]?'npc:char_'+q[5].replace(/^char_/,''):undefined,b:{}};})(window.__l)`);}
  /* an invention needs something that is being invented: as the scene asks for it, and one jutsu that is finished for the scenes in which it's taught */
  function invention(m,t){if(m.kind!=='invention')return;ctx.__i=[m.d.stage,(String(m.d.when||'').match(/(?:^|[^!])idea\.\w+/g)||[]).map(x=>x.split('.')[1]).filter((x,i,a)=>i===t%a.length),t];
    ev(`(function(q){INVENT.sample(q[0],q[1],q[2]);if(q[0]!=='teach')return;var p=INVENT.now();p.ok=1;INVENT.name(INVENT.ideas(p)[0]);ENGINE.state().iv={st:'teach',it:INVENT.made().slice(-1)[0].id,ref:null,b:{}};})(window.__i)`);}
  /* a year with a master: this master, at this stage, with a student or two of your own for the other scenes */
  function master(m,t){if(m.kind==='mentor'||m.kind==='apart'){ctx.__a=[m.kind==='apart'?E.list('mentor')[t%8].id:m.en.id,m.d.stage||'apart',t];
      ev(`(function(q){var a=APPR.state(),st={one:0,two:1,trial:2,own:3,alone:q[2]%4,apart:1}[q[1]],y=curYear();a.now=st==null?null:{m:q[0],st:st,y0:y-3,y:y-1,a:q[2]%2,b:1-q[2]%2,f:q[2]%3,sig:q[1]==='own'||q[2]%2?1:0};if(q[1]==='peer')a.done[q[0]]={y:y-5,y0:y-10,end:'own'};ENGINE.state().ap={m:q[0],st:q[1],b:{}};})(window.__a)`);}
    if(/students|parents_student/.test(m.en.id)){ctx.__a=[m.d.w.P,t];ev(`(function(q){var y=curYear(),g={name:'Riku Mori',sex:q[1]%2?'f':'m',age:q[0]==='changed'||q[0]==='restless'?17:33,clan:'clanless',lv:20,bond:50,js:['x'],y:y-6,tal:2};tcS().st=[];tcS().grad=[];APPR.state().old=[];S.gen=2;
      if(q[0]==='oldstudent'){APPR.state().old=[Object.assign(g,{by:'Somebody'})];S.iv={now:null,made:q[1]%2?[]:[{id:'zz_1_0',name:'Old Tune',na:'body',sh:'flash',aim:'hit',r:'B',y:y-20,n:4,f:0,by:'Somebody',me:1,to:[{n:g.name,y:y-9}]}]};}else (q[0]==='changed'||q[0]==='restless'?tcS().st:tcS().grad).push(g);})(window.__a)`);}}
  /* Akatsuki: a partner, somebody they took in, a host in their hands */
  function cloak(m,t){if(m.kind!=='cloak')return;ctx.__a=[m.en.id,m.d.id,m.d.host||'',t];
      ev(`(function(q){var k=CLOAK.state(),H=Object.keys(CLOAK.HOST),c=q[2]?'char_'+q[2]:H[q[3]%4];k.side=q[0]==='peace'?'peace':'red';k.y0=curYear()-3;k.t=30;delete k.out;k.mate=['char_kisame_hoshigaki','char_konan','char_kakuzu'][q[3]%3];k.crew={n:['Sen','Kaji','Doroku'][q[3]%3],t:50};k.q=q[1]==='statue'&&q[0]==='red'||q[1]==='lair'?{c:c,k:CLOAK.HOST[c],y:curYear(),by:q[0]}:null;ENGINE.state().ck={id:q[0],s:q[1],h:q[2]?c:null,b:{}};if(q[0]==='statue'&&!S.jin)S.jin={k:'matatabi',n:2,bond:20,ex:[]};})(window.__a)`);}
  /* the clan hall: somebody with a clan, a grudge, and a clan in the state the scene needs */
  function house(m,t){if(m.kind!=='house')return;ctx.__a=[m.en.id,m.d.id,t];
      ev(`(function(q){if(!CLAN[S.clan]||S.clan==='clanless'||/otsutsuki|hatake|namikaze|kaguya|yuki|_oc/.test(S.clan)||S.clan==='clan_uchiha')S.clan='clan_nara';if(S.village==='village_none')S.village='village_konoha';if(S.rogue)S.rogue.active=false;p4ensure(S);var h=HOUSE.state();HOUSE.suitor();h.k=0;h.war=q[1]==='night'?{r:['br','main'][q[2]%2],y:curYear()}:null;h.split=/river|roof/.test(q[1])?{r:['br','main','el'][q[2]%3],n:'the River clan',who:'x',y:curYear()-5}:null;h.par=q[0]==='later'?'Shin Nara':undefined;h.g=q[0]==='later'?[{a:'br',b:'you',w:'the scrolls you kept',y:50,old:1}]:[];h.f=q[1]==='owed'?{br:'old'}:{};ENGINE.state().hs={id:q[0],s:q[1],b:{}};})(window.__a)`);}
  /* a family: a child with a wish, or an heir with a parent who left something behind */
  function lineage(m,t){if(m.kind!=='lineage')return;ctx.__a=[m.en.id,m.d.id,t];
      ev(`(function(q){var l=LINEAGE.state(),y=curYear(),own=/^(wish|turn|work|door)$/.test(q[0]),st=['wish','turn','work','door'].indexOf(q[0]),k;S.gen=Math.max(S.gen||1,q[0]==='third'?3:2);
        if(!S.kids.length){k={id:uid('k'),name:'Aki Mori',clan:S.clan,blood:{},eligible:{},alive:true,stats:{},traits:[],talents:[],destiny:{},nature:'fire',rel:60,born:0,from:[S.name,'x'],sex:q[2]%2?'f':'m',pers:'kind',lv:12,pot:1,jutsu:[],xp:0,rank:'genin'};STATS.forEach(function(s){k.stats[s]=50;});S.kids.push(k);}
        if(own){k=S.kids[0];k.age=[9,14,20,30][st];k.alive=true;k.defected=0;k.rel=[30,60,95][q[2]%3];var w=LINEAGE.CALL[q[1]]?q[1]:'maker',r=l.k[Growth.key(k)]={w:w,st:st,how:q[1]==='cold'?'against':q[1]==='visit'||q[1]==='later'?'with':['with','alone','against'][q[2]%3],f:{},y:y,n:k.name};if(st===3){r.c=w;if(q[1]==='later')r.f.door=1;}
          if(q[1]==='new'){S.iv={now:null,made:[{id:'zz_1_0',name:'Old Tune',na:'body',sh:'flash',aim:'hit',r:'B',y:y-20,n:4,f:0,by:S.name,me:1,to:[]},{id:'zz_1_1',name:'New Tune',na:'body',sh:'wave',aim:'hit',r:'B',y:y-1,n:4,f:0,by:k.name,me:'k:'+Growth.key(k),to:[],of:'zz_1_0'}]};}}
        else{var M=['peace','blood','open'],B=['gilded','honest','lanterns','blank','burned','truth'],live=q[1]==='elder'||q[2]%2,A={g:S.gen-1,n:'Shin Mori',x:'m',y0:y-70,y1:y-9,dead:!live,kage:1,head:1,pr:[],fr:null,tr:'village_suna',say:'came back for the donkey'};if(q[1]==='book')live=0,A.dead=true;
          var C=Object.keys(CHAR).filter(function(c){return canonAlive(c)&&WLEDGER.actorStatus(c,S).available&&S.canonId!==c&&charAgeIn(CHAR[c],y)>15;});A.fr=C[q[2]%C.length];A.pr=[{to:C[(q[2]*7+3)%C.length],text:'Bring back the bottle.'}];l.an=[{g:1,n:'Old Mori'},A];l.foe={n:'Mio',x:'f',by:y-25,of:'Tetsuji',t:0};l.me={w:LINEAGE.KEYS[q[2]%7],f:{}};
          l.m={};l.m[M[q[2]%3]]={n:'Shin Mori',g:S.gen-1,y:y-20};l.m[B[q[2]%6]]={n:'Shin Mori',g:S.gen-1,y:y-20};if(q[1]==='feud')l.m={};
          S.family=(S.family||[]).filter(function(f){return f.id!=='f_p1';});if(live)S.family.push({id:'f_p1',name:'Shin Mori',sex:'m',role:'Father',age:70,alive:true,rel:60});}
        ENGINE.state().ln={id:q[0],s:q[1],kid:own?S.kids[0].id:null,b:{}};})(window.__a)`);}
  /* a summit: one practice table after the other instead of any of them, so that the rare ones come, too */
  function summit(m,t){if(m.kind!=='summit')return;ctx.__s=[m.en.data.role,t];ev('SUMMIT.practice(window.__s[0],window.__s[1])');}
  /* training: the focus, the master or the fight a scene was written for */
  function training(m,t){if(m.kind!=='training')return;ctx.__t=[m.d.stage,m.d.when||'',t];ev('TRAIN.sample(window.__t[0],window.__t[1],window.__t[2])');}
  /* an S-rank jutsu with a story: it has been chosen, and it stands at this chapter */
  function legend(m,t){if(m.kind!=='legend')return;ctx.__i=[m.en.id,m.d.stage,t];ev(`(function(q){LEGEND.sample(ENGINE.get('legend',q[0]),q[1],q[2]);})(window.__i)`);}
  let nf=0;function before(m,s){const id=m.en.id,all=JSON.stringify(m.en.data),L=[];s.order.forEach(n=>s.s[n].c.forEach(c=>(String(c.if||'').match(/[a-z_]+/g)||[]).forEach(f=>{if(new RegExp('keep:[\\w ]*\\b'+f+'\\b').test(all)&&L.indexOf(f)<0)L.push(f);})));
    if(L.length){const e=E.state();e.f=e.f||{};e.f[id+'.'+L[nf++%L.length]]=S().by+S().age-1;}}
  function older(){ctx.__h=1;ev('S.health=Math.max(S.health,70);ageUp();if(modalQ.length)modalQ=[]');}

  /* 1. every scene on its own, in many lives, by every way through it: does it hold, is everything seen, do the tries work? */
  const seen={},tries={},words={};ctx.SL_EN_MANUAL=false;
  const bases=[];for(let i=0;i<Math.min(16,Math.max(4,o.plays/3|0));i++){birth(i);const n=6+Math.floor(R()*40);for(let a=0;a<n&&S().alive;a++){older();if(S().alive)company(i);}if(S().alive)bases.push(JSON.stringify(S()));}
  M.forEach(m=>{const s=EP.script(m.d);seen[m.k]={};s.order.forEach(n=>s.s[n].c.forEach((c,i)=>seen[m.k][n+'.'+i]=0));
    const N=o.plays*(m.kind==='summit'?4:1); // the longest scripts, with the most ways through them
    const open=()=>Object.keys(seen[m.k]).some(c=>!seen[m.k][c]);let P=0; // a rare choice gets more plays before it counts as impossible
    for(let t=0;t<N||t<N*4&&open();t++){P=t+1;try{
      ctx.__b=bases[t%bases.length];ev('S=fixTimeline(JSON.parse(window.__b))');S().lineage='p'+t; // other dice each time
      quarrel(m,t);lesson(m,t);invention(m,t);summit(m,t);master(m,t);cloak(m,t);house(m,t);lineage(m,t);training(m,t);legend(m,t);
      if(t%4===1)before(m,s);
      if(!E.preview.start(m.k)){bad.push(m.k+': can’t be opened');break;}
      for(let g=0;g<60;g++){const v=E.preview.scene();if(!v)break;if(!v.ch.length){bad.push(m.k+' #'+v.n+': stuck, no choice left');break;}
        v.x.concat(v.r).forEach(x=>{if(x&&/undefined|null|NaN|\[object/.test(x))bad.push(m.k+' #'+v.n+': broken text: '+x.slice(0,80));});
        v.ch.forEach(c=>{if(c.p==null)return;const k=m.k+' #'+v.n+' “'+s.s[v.n].c[c.i].t+'”',q=tries[k]=tries[k]||[0,0];q[0]++;q[1]+=c.p;}); // the real chance in this life, the one on the button
        const few=Math.min(...v.ch.map(c=>seen[m.k][v.n+'.'+c.i])),L=v.ch.filter(c=>seen[m.k][v.n+'.'+c.i]===few),c=R()<.75?pick(L):pick(v.ch);seen[m.k][v.n+'.'+c.i]++;
        const real=c.fight?(R()<.5?'win':'lose'):undefined;let r=E.preview.choose(c.i,real);if(!r.ok){bad.push(m.k+' #'+v.n+': the choice “'+c.t+'” does nothing');break;}
        if(r.end)break;if(g===59)bad.push(m.k+': goes on for ever');}
    }catch(x){bad.push(m.k+': '+x.message);break;}}E.preview.stop();
    Object.keys(seen[m.k]).forEach(c=>{if(!seen[m.k][c]){const [a,b]=c.split('.'),q=s.s[a].c[b];weak.push(m.k+': choice '+a+' '+b+' “'+q.t+'” was never offered in '+P+' plays ('+(q.if?'its condition '+q.if+' is rare or impossible':'nobody got there')+')');};});});
  Object.keys(tries).forEach(k=>{const [n,w]=tries[k];if(w/n<.1||w/n>.94)weak.push('try works '+Math.round(w/n*100)+' times in 100: '+k);});

  /* 2. whole lives, everything played: what comes, what never comes and why, what crowds out the rest, what repeats */
  const came={},why={},again={};let scenes=0,years=0,quiet=0,lessons=0,works=0,own=0,away=0,big=0,bigs=0;const TR_BUSY=()=>ctx.TRAIN.busy();ctx.SL_EN_MANUAL=true;
  for(let i=0;i<o.lives;i++){birth(i);const mine={};let last='';
    for(let a=0;a<75&&S().alive;a++){older();if(!S().alive)break;company(i);if(S().crisis&&S().crisis.active)continue;years++;
      try{const c=E.card();if(!c)quiet++;else if(E.start()){const k=S().en.cur.k;came[k]=(came[k]||0)+1;mine[k]=(mine[k]||0)+1;scenes++;let g=0,v;
        while((v=E.scene())&&g++<60){const t=v.x.join(' ');if(g===1&&t&&t===last)again[k+' #'+v.n]=(again[k+' #'+v.n]||0)+1;if(g===1)last=t;const c=pick(v.ch);E.choose(c.i,c.fight?(R()<.5?'win':'lose'):undefined);if(!S().alive)break;}}
        if(a%6===5&&S().alive)M.forEach(m=>{if(!came[m.k]){const w=E.why(m,undefined,true)||'was ready, but something else came first';(why[m.k]=why[m.k]||{})[w]=(why[m.k][w]||0)+1;}});
        /* and every fifth year they go and learn something, if anybody lets them */
        if(ctx.LW&&a%5===2&&S().alive&&!S().en.cur){const L=ctx.LW.open(),q=L.length&&L[Math.floor(R()*L.length)];ctx.__q=q&&q[0];if(q&&ev('learn(window.__q.id)')&&S().en.cur&&S().en.ls){const k=S().en.cur.k;came[k]=(came[k]||0)+1;lessons++;let g=0,v;while((v=E.scene())&&g++<60){const c=pick(v.ch);E.choose(c.i,c.fight?(R()<.5?'win':'lose'):undefined);if(!S().alive)break;}if(S().alive&&S().en.ls)bad.push(k+': the lesson never ends');}}
        /* every third life has ideas of its own, works on them every year, and shows somebody how it goes */
        if(ctx.INVENT&&i%3===1&&S().alive&&!S().en.cur){const IV=ctx.INVENT;let k='';
          if(!IV.now()&&S().age>=10){const N=IV.natures(),na=pick(N),r=['S','A','B','C','D'].find(x=>!IV.lock(x,na));if(r)IV.begin({na,sh:pick(Object.keys(IV.SHAPE)),aim:pick(Object.keys(IV.AIM)),r});}
          const q=IV.made().find(x=>IV.pupils(x).length);S().actions=Math.max(1,S().actions);S().tp=Math.max(1,S().tp||0);
          if(a%4===3&&q)IV.teach(q.id,pick(IV.pupils(q)).ref);else if(IV.now()&&!IV.wait(IV.now()))IV.work();
          if(S().en.cur&&S().en.iv){k=S().en.cur.k;came[k]=(came[k]||0)+1;works++;let g=0,v;while((v=E.scene())&&g++<60){const c=pick(v.ch);E.choose(c.i,c.fight?(R()<.5?'win':'lose'):undefined);if(!S().alive)break;}if(S().alive&&S().en.iv)bad.push(k+': the year of work never ends');}
          if(IV.now()&&IV.now().ok&&IV.name(IV.ideas(IV.now())[0]))own++;}
        /* every second life goes away to train, travels with a master if anybody takes it along, and tries out what clicks */
        if(ctx.TRAIN&&i%2&&S().alive&&!S().en.cur&&!TR_BUSY()){const TR=ctx.TRAIN,t=TR.state();S().actions=Math.max(2,S().actions);
          if(t.j)TR.road();else if(t.sp)TR.spark();else{const M=TR.roadBlock()?[]:TR.masters().filter(x=>!x.why);if(M.length&&R()<.3)TR.go(M[0].cid,1+Math.floor(R()*3));else if(a%3===0&&!TR.tripBlock())TR.trip(pick(TR.plan()));}
          if(S().en.cur&&S().en.trs){const k=S().en.cur.k;came[k]=(came[k]||0)+1;away++;let g=0,v;while((v=E.scene())&&g++<60){const c=pick(v.ch);E.choose(c.i,c.fight?(R()<.5?'win':'lose'):undefined);if(!S().alive)break;}if(S().alive&&S().en.trs)bad.push(k+': the training never ends');}}
        /* every second life chooses an S-rank jutsu when it may, and goes through with it */
        if(ctx.LEGEND&&i%2===0&&S().alive&&S().age>=20&&!S().en.cur){const LG=ctx.LEGEND;let k='';if(!LG.now()&&i%4===0&&S().age>=24)ev("S.level=Math.max(S.level,55);if(S.rank!=='kage')S.rank='jonin';mtEnsure();MT_KEYS.forEach(function(q){mtGet(q).lv=5;});");
          if(!LG.now()&&LG.free()>0){const L=LG.options().filter(n=>LG.story(n));if(L.length)LG.begin(pick(L));}
          const p=LG.now();if(p&&p.en){S().actions=Math.max(1,S().actions);if(!LG.wait()){LG.go();if(S().en.cur&&S().en.lg){k=S().en.cur.k;came[k]=(came[k]||0)+1;big++;let g=0,v;while((v=E.scene())&&g++<60){const c=pick(v.ch);E.choose(c.i,c.fight?(R()<.5?'win':'lose'):undefined);if(!S().alive)break;}if(S().alive&&S().en.lg)bad.push(k+': the chapter never ends');}}}
          if(S().alive)bigs=Math.max(bigs,LG.filled().length);}
      }catch(x){bad.push('in a life ('+(S().en&&S().en.cur&&S().en.cur.k||'planner')+'): '+x.message);const k=S().en&&S().en.cur&&S().en.cur.k;if(!k)break;S().en.d[k]=S().by+S().age;S().en.cur=null;}}
    Object.keys(mine).forEach(k=>{if(mine[k]>4)again[k]=Math.max(again[k]||0,mine[k]);});}
  M.forEach(m=>{if(!came[m.k]&&m.kind!=='lesson'&&m.kind!=='invention'&&m.kind!=='mentor'&&m.kind!=='apart'&&m.kind!=='cloak'&&m.kind!=='house'&&m.kind!=='lineage'&&m.kind!=='training'&&m.kind!=='legend'){const w=Object.entries(why[m.k]||{}).sort((a,b)=>b[1]-a[1]).slice(0,2).map(x=>x[0]);weak.push('never came in '+o.lives+' lives: '+m.k+(w.length?' ('+w.join('; ')+')':''));}});
  if(M.length>7)Object.keys(came).forEach(k=>{if(!/^(lesson|invention|training|legend)/.test(k)&&came[k]/scenes>.25)weak.push('crowds out the rest, '+Math.round(came[k]/scenes*100)+' of 100 scenes: '+k);});
  Object.keys(again).forEach(k=>weak.push('the same again, '+again[k]+' times: '+k));ctx.SL_EN_MANUAL=false;
  return {bad:[...new Set(bad)],weak:[...new Set(weak)],came,tries,n:M.length,scenes,lessons,works,own,away,big,bigs,years,quiet,lives:o.lives};}
module.exports={load,play,add};

if(require.main===module){
  const a=process.argv.slice(2),opt=k=>{const i=a.indexOf('--'+k);return i<0?undefined:a[i+1];},ctx=load(path.resolve(a.find(x=>/\.html$/.test(x))||path.join(APP,'index.html')));
  a.forEach((x,i)=>{if(x==='--with')add(ctx,a[i+1]);});const r=play(ctx,{plays:+opt('plays')||40,lives:+opt('lives')||60,clan:opt('clan'),seed:+opt('seed')||7});
  console.log(`${r.n} scenes. ${r.lives} lives, ${r.years} years: ${r.scenes} scenes came, ${r.years?Math.round(r.scenes/r.years*100):0} in 100 years. ${r.lessons} lessons, ${r.works} years of inventing, ${r.own} inventions, ${r.away} scenes of training, ${r.big} chapters about S-rank jutsu.`);
  if(!a.includes('--quiet')){Object.entries(r.came).sort((x,y)=>y[1]-x[1]).forEach(([k,n])=>console.log(String(n).padStart(5)+'  '+k));Object.entries(r.tries).forEach(([k,t])=>console.log('  try '+Math.round(t[1]/t[0]*100)+'%  '+k));}
  r.weak.forEach(x=>console.log('worth a look: '+x));r.bad.forEach(x=>console.error('BROKEN: '+x));console.log(r.bad.length?'ENGINE-PLAY: '+r.bad.length+' broken':'ENGINE-PLAY OK');process.exit(r.bad.length?1:0);}
