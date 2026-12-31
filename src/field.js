// One roster per encounter. Fighter state stays on the combat engine's fighter objects.
var Field=window.Field=(function(){
 const lanes=['Front','Flank','Rear'],live=u=>u.f.hp>0&&u.active;
 const standing=(b,side)=>b.units.filter(u=>live(u)&&u.side===side);
 const foes=(b,u)=>standing(b,1-u.side);
 const hp=u=>u.f.hp/u.f.maxhp;
 const say=(b,line)=>b.c.log.push(line);
 const tier=m=>m.tier||({genin:'D',chunin:'C',spjonin:'B',jonin:'A',anbu:'A',kage:'S'})[m.rank]||
  CHAR[m.cid]?.tier||(/genin/i.test(m.n)?'D':/ch.nin/i.test(m.n)?'C':(m.pl||50)>75?'A':'B');
 function actor(m){
   const rk=tier(m),e=sqMakeEnemyFighter(m,'DCBAS'.includes(rk)?rk:'B');
   if(!m.gen&&m.id&&!e.cid)e.id=m.id;
   const f=enemyFighter(e);
   const eye=m.eyeBonus||(!m.gen&&sqGetEye(m)?.bonus)||0;
   if(eye)f.dodge+=Math.min(12,eye/3);
   if(m.reinforced)f.shield+=Math.round(f.maxhp*.35),f.shT=3;
   if(m.cid==='char_itachi_uchiha'&&!f.moves.some(x=>x.el==='fire')){
     const flame=mkMove('tq_uchiha_great_fireball');
     if(flame)f.moves.push(flame);
   }
   return f;
 }
 function create(o){
   const p=playerFighter(),units=[],c={p,turn:0,log:[],notes:[],fieldBattle:true,spar:false,lethal:o.lethal!==false,
     spec:{kind:'mission',title:o.title,fieldBattle:true,rank:o.rank||'B',lethal:o.lethal!==false,noKS:true}};
   const b={o,c,units,round:1,target:null,dest:0,orders:{},seen:[],zones:lanes.map((_,i)=>({cover:i===2?'trees':'',ground:'',trap:null})),wave:[0,0],fx:[]};
   const ids=new Set([S.canonId].filter(Boolean));
   function add(m,side,hero){
     const key=m.cid||(!m.gen&&m.id);
     if(!hero&&(m.dead||m.raw?.alive===false))return;
     if(!hero&&key&&(ids.has(key)||S.ledger?.status?.[key]?.lost||
        (CHAR[key]||NPCSIM.who(key))&&!WLEDGER.actorStatus(key).available))return;
     if(key)ids.add(key);
     const f=hero?p:(m===o.foe&&o.enemy?enemyFighter(o.enemy):actor(m));
     const u={i:units.length,m,side,f,hero,key,active:false,pos:0};
     units.push(u);
     if(!hero)Scars.start({p:{...p,st:{...p.st}},e:f,spec:{enemy:m}});
   }
   add({n:S.name},0,true);
   for(const a of o.us||[])add(a,0,false);
   if(o.foe&&o.them?.includes(o.foe))add(o.foe,1,false);
   for(const a of o.them||[])if(a!==o.foe)add(a,1,false);
   const lead=units.find(u=>u.side&&u.m===o.foe)||units.find(u=>u.side);
   c.e=lead?.f;b.target=lead?.i;
   c.spec.enemy=lead&&lead.m===o.foe&&o.enemy?o.enemy:{...lead?.m,name:lead?.m.n,lv:c.e?.lv};
   c.spec.noKS=!(o.enemy?.wtKey&&lead?.m===o.foe&&!o.noKS);
   Scars.start({p,spec:{enemy:{}}});
   Object.defineProperty(c,'mates',{value:f=>{const me=units.find(u=>u.f===f);return me?units.filter(u=>u!==me&&u.active&&u.side===me.side&&live(u)).map(u=>u.f):[];}});
   fill(b);if(c.e)dbvStart(c);
   plan(b);return b;
 }
 function fill(b){
   for(const side of [0,1]){
     let n=standing(b,side).length;
     const waiting=b.units.filter(u=>!u.active&&u.side===side&&u.f.hp>0);
     if(n>=6||!waiting.length)continue;
     const entrants=waiting.slice(0,6-n);
     for(const u of entrants){u.active=true;u.pos=n++%3;}
     if(++b.wave[side]>1)say(b,(side?'Enemy':'Allied')+' reserves arrive · '+entrants.length);
   }
   if(!b.units[b.target]||!live(b.units[b.target]))b.target=standing(b,1)[0]?.i;
 }
 const list=(b,u)=>legal(b.c,u.f).filter(a=>a.id!=='flee');
 const label=a=>a.label||a.move?.name||a.id;
 function art(a){
   const m=a?.move||{},n=m.name||a?.label||'',el=m.el;
   if(/ice release|frozen prison|ice spears|crystal mirrors/i.test(n))return 'ice';
   if(/explosion|blast palm|mine chain|detonation|explosive|beast bomb/i.test(n))return 'blast';
   if(/wall|rampart|earth dome/i.test(n)&&el==='earth')return 'wall';
   return el;
 }
 const sweep=a=>/beast bomb|great flood|deep forest|massive|volcanic eruption|eye of the storm|forest of bones|detonation field|meteor|tsunami|tidal wave|sand avalanche|great fire annihilation|heavenfall|lightning cataract|scalding dome/i.test(label(a));
 const long=a=>sweep(a)||a?.move?.rank==='S'||a?.id==='eye:sus';
 const impact=a=>a.move?.fx?.find(x=>x.k==='d')?.p||0;
 function choose(b,u,target){
   const moves=list(b,u),attack=moves.filter(a=>impact(a)).sort((a,d)=>impact(d)-impact(a));
   const guard=moves.find(a=>a.id==='guard');
   if(hp(u)<.38){const heal=moves.find(a=>a.cat==='hea');if(heal)return heal;}
   if(u.key==='char_itachi_uchiha'&&u.f.mku?.length&&b.round%3===1){
     const id=MKU.aiPick(u.f);if(id)return {id,label:id.split(':').pop(),cat:'off'};
   }
   if(u.side&&b.round===1&&u.f.lv+20<target.f.lv&&u.pos===2)return {id:'trap',label:'Set snare'};
   if(u.f.ch<u.f.maxch*.12&&b.round%2===0)return moves.find(a=>a.id==='charge')||guard;
   return attack.find(a=>art(a)==='lightning'&&b.zones[target.pos].ground==='water')||attack[0]||moves.find(a=>a.id==='basic');
 }
 function plan(b){
   for(const u of b.units.filter(live)){
     u.stopped=false;u.covered=null;u.acted=false;
     const pool=foes(b,u);
     if(!pool.length)continue;
     const t=pool[(u.i+b.round-1)%pool.length];
     u.intent={target:t.i,a:choose(b,u,t),dest:u.pos};
   }
   b.dest=b.units[0].pos;b.orders={};b.pick=null;b.partner=null;
 }
 function combo(x,y){
   return ({'fire+wind':'Firestorm','lightning+water':'Thunder pool','earth+water':'Mudslide','ice+water':'Glacier','earth+fire':'Molten breach'})[[art(x),art(y)].sort().join('+')];
 }
 function pairs(b,a){
   if(!impact(a))return [];
   return standing(b,0).filter(u=>!u.hero&&!u.rest&&!b.orders[u.i]).flatMap(u=>{
     const cast=list(b,u).find(y=>impact(y)&&combo(a,y));
     return cast?[{u,a:cast,name:combo(a,cast)}]:[];
   });
 }
 function terrain(b,t,kind){
   const z=b.zones[t.pos],prev=z.ground;
   let change='';
   if(kind==='blast'){z.cover='';z.trap=null;change='Cover shattered';}
   if(kind==='wall'){z.cover='wall';change='Earth wall raised';}
   if(kind==='water'){z.ground=prev==='earth'||prev==='mud'?'mud':'water';change=z.ground==='mud'?'Mud slows movement':'Ground flooded';}
   if(kind==='earth'){z.ground=prev==='water'?'mud':'earth';change=z.ground==='mud'?'Mud slows movement':'';}
   if(kind==='ice'&&prev==='water'){z.ground='ice';change='Water freezes';}
   if(kind==='fire'&&(z.cover==='trees'||prev==='ice')){z.ground=prev==='ice'?'water':'fire';z.cover='';change=prev==='ice'?'Ice melts':'Trees catch fire';}
   if(kind==='wind'&&prev==='fire'){const n=b.zones[(t.pos+1)%3];if(n.ground!=='water'){n.ground='fire';n.cover='';change='Fire spreads';}}
   if(change){say(b,lanes[t.pos]+' · '+change);b.fx.push(kind);}
 }
 function travel(b,u,d){
   if(!Number.isInteger(d)||d===u.pos)return true;
   const ground=b.zones[u.pos].ground,dist=Math.abs(u.pos-d);
   if(dist>1&&(ground==='ice'||ground==='mud'))d=u.pos+Math.sign(d-u.pos);
   u.pos=d;
   const z=b.zones[d];
   if(z.trap===1-u.side){z.trap=null;say(b,u.m.n+' caught in a snare');return false;}
   return dist<2&&ground!=='ice';
 }
 function pace(b,u){
   const x=u.intent,a=x.a;
   // A large level advantage shortens preparation without buffing a weak opponent.
   const edge=long(a)?clamp(u.f.lv-(b.units[x.target]?.f.lv||u.f.lv),0,36):0;
   return u.f.speed+edge+(a.id==='basic'||a.id==='guard'?20:long(a)?-28:0)
     -(u.pos===x.dest?0:b.zones[u.pos].ground==='mud'?35:10)
     +(b.round===1&&(u.side?b.o.warned:b.o.opening)?25:0);
 }
 function disrupt(b,t,old){
   if(t.f.hp<old&&!t.acted&&(long(t.intent.a)||t.intent.joint!=null)&&!t.stopped){
     t.stopped=true;say(b,t.m.n+' interrupted · '+label(t.intent.a));
   }
 }
 function hit(b,u,t,p,el){
   if(!live(t))return;
   const before=t.f.hp,prior=u.f.curEl;u.f.curEl=el;
   const r=dealDamage(b.c,u.f,t.f,p*(b.zones[t.pos].cover==='wall'?.5:1),'ninjutsu',u.f.lv>=t.f.lv+22);
   u.f.curEl=prior;
   say(b,t.m.n+' · '+(r.dodged?'evaded':'−'+r.dmg+' HP'));
   disrupt(b,t,before);
 }
 function strike(b,u,t,a,joint){
   const c=b.c,f=u.f,kind=art(a),z=b.zones[t.pos],old=t.f.hp;
   if(u.hero&&a.move)b.seen.push({id:a.id,name:label(a),witnesses:standing(b,1).filter(w=>!hasSts(w.f,'blind')).map(w=>w.m)});
   const predicted=u.hero&&!hasSts(t.f,'blind')&&FieldIntel.knows(b.o,t.m,a.id);
   const guard=t.f.guard;
   if(predicted){t.f.guard=Math.max(.35,guard||0);say(b,t.m.n+' recognizes '+label(a)+' and braces.');}
   if(z.cover&&kind!=='blast')t.f.guard=Math.max(z.cover==='wall'?.55:.18,t.f.guard||0);
   if(u.hero&&!b.auto&&joint!=='Firestorm')c.manualCast=a.id;
   if(u.hero||t.hero)c.e=u.hero?t.f:f;
   const start=c.log.length;
   try{doAction(c,f,t.f,a.id);}finally{delete c.manualCast;t.f.guard=guard;}
   if(!u.hero&&!t.hero)c.log.splice(start,c.log.length-start,u.m.n+' · '+label(a)+' → '+t.m.n+' (−'+Math.max(0,old-t.f.hp)+')');
   disrupt(b,t,old);
   const power=impact(a);
   if(power){
     const wet=kind==='lightning'&&z.ground==='water';
     const spread=sweep(a)||joint==='Firestorm'||kind==='blast'||kind==='fire'&&z.wind===b.round;
     const force=power*(u.f.lv>=t.f.lv+22&&spread?2.6:.8);
     if(spread&&u.f.lv>=t.f.lv+22&&live(t))hit(b,u,t,force,kind);
     for(const w of b.units.filter(live)){
       if(w===t)continue;
       if(wet&&w.pos===t.pos)hit(b,u,w,power*.65,'lightning');
       else if(w.side!==u.side&&spread&&(sweep(a)||w.pos===t.pos))hit(b,u,w,force,kind);
     }
     if(wet){say(b,'Lightning arcs through the water.');b.fx.push('lightning');}
   }
   if(kind==='wind')z.wind=b.round;
   terrain(b,kind==='wall'?u:t,kind);
   if(kind==='blast')for(const w of standing(b,t.side).filter(w=>w.pos===t.pos))w.pos=Math.min(2,w.pos+1);
 }
 function order(b,u,type){
   const t=b.units[b.target],p=b.units[0];
   const x={...u.intent,order:type,target:t.i};
   if(type==='cover')Object.assign(x,{dest:b.dest,a:{id:'guard',label:'Protect you'}});
   if(type==='clear')x.dest=[2,1,0].find(i=>i!==t.pos&&b.zones[i].ground!=='fire')??2;
   if(type==='flank')x.dest=1;
   if(type==='pursue')x.dest=t.pos;
   if(type==='retreat')Object.assign(x,{dest:2,a:{id:'guard',label:'Fall back'}});
   if(type==='attack'||type==='pursue'||type==='flank')x.a=choose(b,u,t);
   if(type==='hold')x.a={id:'guard',label:'Defend'};
   if(type==='free')delete b.orders[u.i];else b.orders[u.i]=x;
   b.partner=null;
 }
 function execute(b,u){
   const x=u.intent,a=x.a;
   if(!live(u)||u.stopped||cannotAct(b.c,u.f))return false;
   if(!travel(b,u,x.dest)){say(b,u.m.n+' spends the turn moving.');return false;}
   if(a.id==='trap'){b.zones[1].trap=u.side;say(b,u.m.n+' traps the flank.');return false;}
   if(x.order==='cover'&&u.pos===b.units[0].pos)b.units[0].covered=u;
   if(a.id.startsWith('mku:')?!mkuNpcReady(u.f,a.id.slice(4)):!list(b,u).some(m=>m.id===a.id)){
     say(b,u.m.n+' cannot complete '+label(a));return false;
   }
   return true;
 }
 function targetOf(b,u){
   const t=b.units[u.intent.target],pool=foes(b,u);
   let v=t&&live(t)?t:pool[0];
   if(v?.covered&&live(v.covered))v=v.covered;
   if(v&&u.intent.a.id==='basic'&&v.pos===2&&u.pos!==1)v=pool.find(w=>w.pos===0)||v;
   return v;
 }
 function rescue(b){
   const choices=standing(b,0).sort((a,d)=>affinity(d)-affinity(a));
   const u=choices[0];if(!u)return 'defeat';
   const loyalty=affinity(u),order=u.intent?.order;
   if(order==='retreat'||hp(u)<.23){say(b,u.m.n+' pulls the squad back under cover.');return 'retreat';}
   if(loyalty>=55||order==='cover'){
     if(u.f.ch<10){say(b,u.m.n+' carries you to safety.');return 'retreat';}
     u.f.ch-=10;u.rest=true;
     b.c.p.hp=Math.ceil(b.c.p.maxhp*.15);
     Cinematic.squad(b,'Rescue');
     say(b,u.m.n+' gets you back on your feet and spends the next turn protecting you.');return;
   }
   say(b,u.m.n+' presses the attack to finish the objective.');
 }
 function affinity(u){return u.m.bond??u.m.raw?.rel??sqMemberBond(u.m);}
 function round(b,action){
   if(b.end)return;
   const p=b.units[0],c=b.c;
   if(action?.id==='flee'){b.end='retreat';return;}
   b.fx=[];c.turn=b.round;
   if(live(p))p.intent={a:action,target:b.target,dest:b.dest};
   for(const u of standing(b,0)){
     if(b.orders[u.i])u.intent=b.orders[u.i];
     if(u.rest){u.rest=false;b.orders[u.i]=u.intent={target:b.target,dest:u.pos,a:{id:'guard',label:'Recover'}};}
   }
   const mate=b.partner&&live(p)&&pairs(b,action).find(v=>v.u.i===b.partner);
   if(mate){
     p.intent.joint=mate.u.i;
     mate.u.intent={a:mate.a,dest:mate.u.pos,joint:0,target:b.target};
   }
   const actors=b.units.filter(live);
   for(const u of actors){u.f.guard=0;u.initiative=pace(b,u);}
   actors.sort((x,y)=>y.initiative-x.initiative||x.i-y.i);
   for(const u of actors){
     if(!live(u)||u.acted||!foes(b,u).length)continue;
     if(mate&&(u===p||u===mate.u)){
       const other=u===p?mate.u:p;
       if(!other.acted&&live(other)&&actors.indexOf(other)>actors.indexOf(u))continue;
       u.acted=other.acted=true;
       const first=execute(b,p),second=execute(b,mate.u),t=targetOf(b,p);
       if(first&&second&&t){
         say(b,'Joint attack · '+mate.name+' with '+mate.u.m.n);b.fx.push('joint');
         const casts=[p,mate.u].sort((a,d)=>Number(art(d.intent.a)==='water')-Number(art(a.intent.a)==='water'));
         for(const v of casts){
           const mark=live(t)?t:targetOf(b,v);
           if(mark)strike(b,v,mark,v.intent.a,mate.name);
           else {v.f.ch=Math.max(0,v.f.ch-v.intent.a.cost);v.f.cds[v.intent.a.id]=v.intent.a.move.cd;}
         }
         if(live(t))hit(b,p,t,(impact(action)+impact(mate.a))*(.2+clamp(affinity(mate.u),0,100)/400),art(action));
         if(mate.name==='Firestorm')Cinematic.squad(b,'Firestorm');
       }else say(b,'Joint attack interrupted. Both casts break off.');
       continue;
     }
     u.acted=true;
     if(!execute(b,u))continue;
     const t=targetOf(b,u);
     if(t)strike(b,u,t,u.intent.a);
   }
   for(const u of actors.filter(live)){
     const z=b.zones[u.pos];
     if(z.ground==='fire'){u.f.hp=Math.max(0,u.f.hp-Math.ceil(u.f.maxhp*.045));say(b,u.m.n+' is caught in the fire.');}
     if(u.f.hp>0)endTurn(c,u.f,foes(b,u)[0]?.f||c.e);
     u.f.fore=false;
   }
   fill(b);
   if(!standing(b,1).length)b.end=standing(b,0).length?'victory':'defeat';
   else if(!standing(b,0).length||b.round>=60)b.end='defeat';
   else if(!live(p)&&!b.rescued){b.rescued=true;b.end=rescue(b);}
   if(!b.end){
     if(live(p))Shock.afterTurn(c);
     b.round++;plan(b);
   }
   if(c.log.length>60)c.log.splice(0,c.log.length-60);
 }
 function settle(b){
   if(!b.end||b.result)return b.result;
   const {c,o}=b,win=b.end==='victory',retreated=b.end==='retreat',p=c.p;
   const left=standing(b,1).map(u=>u.m),friends=standing(b,0).filter(u=>!u.hero).map(u=>u.m);
   const down=b.units.filter(u=>u.active&&!u.hero&&!u.side&&!live(u)).map(u=>u.m);
   const beaten=b.units.filter(u=>u.active&&u.side&&!live(u)).map(u=>u.m);
   const duel=retreated?'flee':p.hp<=0?'lose':win?'win':'lose';
   const r=b.result={us:o.us,them:o.them,win,scoreWin:win,duel,retreated,fallen:[],left,hurt:down,downedAllies:down,wonAllies:friends,survivingEnemies:left,
     our:beaten.length,their:down.length+Number(p.hp<=0),lines:c.log.slice(-9),matchups:[]};
   if(c.lethal){
     const stub={lines:r.lines,matchups:[...down.map(ally=>({ally,enemy:{},allyWon:false})),...beaten.map(enemy=>({enemy,ally:{},allyWon:true}))]};
     Scars.squad(stub);
   }
   FieldIntel.report(o,r,b.seen);
   if(o.isWar)Growth.mission(o.us||[],o.rank||'B',win);
   if(win){
     if(!o.isWar)sqS().wins++;
     for(const m of o.us||[])sqAddBond(m,5);
   }else if(retreated)sqS().retreats++;
   // Settle once through the same rewards, mastery and war-target hooks as solo fights.
   c.e=(b.units.find(u=>u.side&&u.m===o.foe)||b.units.find(u=>u.side))?.f;
   if(c.e){
     finish(c,win?'win':retreated?'flee':'lose');
     r.lines.push(c.summary);
     for(const x of c.rewards||[])if(x.t)r.lines.push(x.t);
   }
   r.lines.unshift((win?'Position taken':retreated?'Withdrew':'Position lost')+' in '+b.round+' rounds. '+beaten.length+' opponents down, '+down.length+' allies down.');
   log(o.title+' · '+r.lines[0],win?'good':'bad');
   const choices=[{text:'Return to the unit'}],shield=Scars.shield(r,()=>{});
   if(shield){shield.text=shield.text.replace('and keep fighting','during extraction');choices.push(shield);}
   if(!HEADLESS&&!o.noReport&&win&&!shield&&!down.length){
     if(r.lines.length>1)log(r.lines.slice(1).join(' · '),'info','progress');
   }else if(!HEADLESS&&!o.noReport)queueModal({title:win?'Position taken':retreated?'Squad withdrawn':'Position lost',text:r.lines.join('\n'),choices});
   o.onDone?.(r);save();return r;
 }
 function auto(b){
   b.auto=true;
   while(!b.end)round(b,b.units[0].intent?.a);
   return settle(b);
 }
 function start(o){
   o.protected=!!(o.protected||/capital assault/i.test(o.title));
   FieldIntel.before(o,opts=>queueModal({fieldSpec:opts}));
 }
 function run(o){
   const b=create(o);
   if(o.isWar&&wtSpy)wtSpy({combatSpec:b.c.spec});
   if(!standing(b,1).length)b.end='retreat';
   if(HEADLESS||window.SL_AUTO||S.autoCombat||o.auto||b.end){auto(b);return nextModal();}
   show(b);
 }
 function selfCast(x){
   return ['guard','charge','fore'].includes(x.id)||
     (['hea','buf','def'].includes(x.cat)&&!x.move?.fx?.some(e=>['d','x','t'].includes(e.k)));
 }
 function recipient(x,t){
   if(selfCast(x))return 'You';
   if(sweep(x))return 'All foes';
   if(art(x)==='blast')return lanes[t.pos]+' enemies';
   return t.m.n;
 }
 // Read-only normal hit estimate. Never call doAction or consume combat RNG.
 function previewHit(b,t,x,e){
   const f=b.c.p,d=t.f,m=x.move||{},z=b.zones[t.pos];
   const stat=f.st[e.s]??f.st.ninjutsu;
   const scale=ampScale154(f,ampPaidRate154(b.c,f,m))*ampSage154(f)*ampPassive154(f,e.s);
   const attack=e.p*scale*(.6+stat*.008)*clamp(1+modSum(f,'atk')/100,.4,1.8)*(1+f.kgAtk);
   const match=clamp(natMult(m.el,d).m*archMult(e.s,d)*expoOf(d),.6,2.2);
   const defense=clamp(1-Math.min(.45,d.st.stamina/250)-clamp(modSum(d,'def')/100,-.4,.3),.3,1.3);
   let guard=d.guard||0;
   if(z.cover&&art(x)!=='blast')guard=Math.max(guard,z.cover==='wall'?.55:.18);
   const hit=r=>Math.max(0,Math.max(1,Math.round(attack*r*match*defense*(1-(guard>1 ? .6 : guard))))-(d.shield||0));
   return '≈ '+hit(.9)+'–'+hit(1.1)+' damage';
 }
 function previewDescription(b,t,x){
   const f=b.c.p,m=x.move;
   if(!m){
     if(x.eye&&x.sg)return ((MKU_AB[x.eye.abId]||{}).d||'Eye technique')+' · Strain '+x.sg.vs;
     if(x.id==='basic'){
       const s=f.st.taijutsu>=f.st.ninjutsu?'taijutsu':'ninjutsu';
       return previewHit(b,t,x,{s,p:basePow(f.lv)})+' · Recover 3% chakra';
     }
     return {guard:'Block 60% · Recover 6% chakra',charge:'Recover '+(hasSts(f,'drain')?15:30)+'% chakra',fore:'Read the next strike · Strain 2'}[x.id]||'Special technique';
   }
   const effects=m.fx||[],hits=effects.filter(e=>e.k==='d');
   // The solo description also carries special rules such as fight-ending seals.
   let desc=ampDescription154(b.c,m);
   if(hits.length===1)desc=desc.replace(/power [0-9]+/,()=>previewHit(b,t,x,hits[0]));
   desc=desc.replace(/heal ([0-9.]+)%/g,(_,v)=>'Heal '+Math.max(0,Math.min(f.maxhp-f.hp,Math.round(f.maxhp*v/100)))+' HP ('+v+'%)');
   for(const e of effects){
     const turns=category=>m.cat===category?Math.max(e.t||3,3):e.t||2;
     if(e.k==='b')desc+=' · '+(TENS_IDS[m.tid]?tensEff(e):buffEff(e))+' for '+turns('buf')+' turns';
     if(e.k==='x'){
       if(/chakra_reserve|chakra_control/.test(e.st))desc+=' · Drain '+Math.round(t.f.maxch*Math.min(35,e.v)/100)+' chakra';
       else desc+=' · −'+Math.min(40,e.v)+'% for '+turns('deb')+' turns';
     }
     if(e.k==='t'){
       const dur=clamp(e.t||2,1,5);
       const n=STS[stsId(e.s)]?.k==='ctl'?(dur>=4?2:1):dur;
       desc+=' · Chance of '+e.s+' for '+n+(n===1?' turn':' turns');
     }
     if(e.k==='s'){
       const cap=TENS_IDS[m.tid] ? .8 : .9;
       desc=desc.replace('shield '+Math.round(e.v),'Shield '+Math.round(Math.min(e.v,f.maxhp*cap))+' for '+(e.t||2)+' turns');
     }
   }
   if(m.cat==='hea'&&effects.some(e=>e.k==='h'))desc+=' · Recover 8% chakra';
   if(m.pa)desc+=' · '+PATHS.row(m);
   return desc||m.desc||'Special technique';
 }
 function techniquePanel(b,moves,a,t){
   const stars=frS().s;
   const rows=Object.values(catItems(b.c)).flat();
   for(const x of moves)if(!rows.some(r=>r.x.id===x.id))rows.push({x});
   const names={all:'All',fav:'★',off:'Attack',hea:'Heal',def:'Defense',buf:'Buff',deb:'Debuff',eye:'Eyes'};
   const kind=x=>x.eye||x.id==='fore'?'eye':x.cat||'off';
   const group=b.uiGroup==='fav'||rows.some(r=>kind(r.x)===b.uiGroup)?b.uiGroup:'all';
   let h='<div class="tech-tabs">'+Object.entries(names).filter(([k])=>['all','fav'].includes(k)||rows.some(r=>kind(r.x)===k)).map(([k,v])=>'<button data-group="'+k+'" aria-label="'+(k==='fav'?'Favorites':v)+'" aria-pressed="'+(group===k)+'">'+v+'</button>').join('')+'</div>';
   const cards=rows.map(({x,why})=>{
     if(group!=='all'&&(group==='fav'?!stars[x.id]:kind(x)!==group))return '';
     const m=x.move,index=moves.findIndex(y=>y.id===x.id);
     const desc=previewDescription(b,t,x);
     const meta=[m?.rank,x.cost?x.cost+' chakra':'Free',recipient(x,t),long(x)?'Slow':'',m?.duo?'Once per fight':m?.cd?'Every '+(m.cd+1)+' rounds':''].filter(Boolean).join(' · ');
     return '<div><button data-tech="'+index+'" aria-pressed="'+(x.id===a.id)+'" '+(index<0?'disabled':'')+'><strong>'+esc(label(x))+'</strong><span>'+esc(desc)+'</span><small>'+esc(meta)+'</small>'+(index<0?'<b>'+esc(why||'Unavailable')+'</b>':'')+'</button><button data-star="'+esc(x.id)+'" aria-label="Favorite '+esc(label(x))+'" aria-pressed="'+!!stars[x.id]+'">'+(stars[x.id]?'★':'☆')+'</button></div>';
   }).join('');
   return h+'<div class="tech-list">'+(cards||'Tap ☆ beside a technique to keep it here.')+'</div>';
 }
 function show(b){
   if(b.end){settle(b);nextModal();return;}
   const box=$('mbox'),p=b.units[0],t=b.units[b.target],moves=list(b,p);
   const a=b.pick=moves.find(m=>m.id===b.pick?.id)||moves[0];
   const crossing=Math.abs(p.pos-b.dest)>1||p.pos!==b.dest&&b.zones[p.pos].ground==='ice';
   const two=crossing?[]:pairs(b,a),pair=two.find(x=>x.u.i===b.partner);
   const shock=!crossing&&(pair?.name==='Thunder pool'||art(a)==='lightning'&&b.zones[t.pos].ground==='water');
   const danger=u=>shock&&(u.pos===t.pos||(u.hero?b.dest:b.orders[u.i]?.dest)===t.pos);
   function button(k,v,text,sel=false){
     return '<button data-'+k+'="'+v+'" aria-pressed="'+sel+'">'+text+'</button>';
   }
   function card(u){
     const x=b.orders[u.i]||u.intent,portrait=u.key&&window._portraitFor?.(u.key,curYear());
     const act=u.hero?(crossing?'Move':label(a)):pair?.u===u?pair.name:x.order||label(x.a);
     const target=u.hero||pair?.u===u?t:b.units[x.target];
     return button('unit',u.i,(portrait?'<img alt="" src="'+esc(portrait)+'">':u.hero?AVATAR.me({cls:'fd-av'}):AVATAR.of({name:u.m.n,cid:u.key,village:u.m.v,ninja:1},{cls:'fd-av',alt:''}))+
       '<strong>'+esc(u.hero?'You':u.m.n)+'</strong><small>'+Math.ceil(u.f.hp)+' ♥ · '+Math.floor(u.f.ch)+' ◆</small>'+
       '<i style="width:'+Math.floor(100*hp(u))+'%"></i>'+
       '<span>'+esc(act)+(target&&!selfCast(u.hero?a:x.a)&&!/guard|charge|trap/.test(u.hero?a.id:x.a.id)&&!(u.hero&&crossing)?' → '+esc(target.m.n):'')+'</span>'+
       (danger(u)?'<b>⚡ At risk</b>':''),u.i===t.i||u.i===b.selected);
   }
   let h='<section class="sf"><header><b>'+esc(b.o.title)+'</b> · Round '+b.round+' · Wave '+b.wave[1]+'</header>'+Letters.notice();
   h+='<div class="sf-board">'+lanes.map((l,i)=>{
     const z=b.zones[i],row=side=>standing(b,side).filter(u=>u.pos===i).map(card).join('');
     return '<div><div class="sf-foes">'+row(1)+'</div><center>'+l+'<small>'+[z.cover,z.ground,z.trap!=null?'snare':''].filter(Boolean).join(' · ')+'</small></center>'+row(0)+'</div>';
   }).join('')+'</div>';
   if(b.fx.length&&window.EYEFX?.on?.())h+='<button class="sf-flash" data-skip>'+esc([...new Set(b.fx)].join(' · '))+' ✧</button>';
   b.fx=[];
   const effects=b.units.filter(live).map(u=>{
     const tags=effChips(u.f)+(u.f.shield>0?'<span class="chip">Shield '+Math.round(u.f.shield)+'</span>':'');
     return tags?'<div><strong>'+esc(u.hero?'You':u.m.n)+'</strong>'+tags+'</div>':'';
   }).join('');
   if(effects)h+='<details class="sf-effects"><summary>Active effects</summary>'+effects+'</details>';
   const ally=b.units[b.selected];
   h+='<details><summary>Turn order · fastest first</summary>'+b.units.filter(live).map(u=>{
     let intent=u.hero?{a,dest:b.dest,target:t.i}:b.orders[u.i]||u.intent;
     if(pair?.u===u)intent={...intent,a:pair.a,target:t.i};
     return {speed:pace(b,{...u,intent}),text:esc(u.m.n)+' · '+esc(label(intent.a))+' → '+esc(selfCast(intent.a)?u.m.n:b.units[intent.target]?.m.n||'—')};
   }).sort((a,d)=>d.speed-a.speed).map(x=>x.text).join('<br>')+'</details>';
   if(ally)h+='<b>'+esc(ally.m.n)+'</b><div class="sf-row">'+Object.entries({attack:'Focus',cover:'Protect me',clear:'Clear lane',flank:'Flank',pursue:'Pursue',hold:'Hold',retreat:'Fall back',free:'Act freely'}).map(([k,v])=>button('order',k,v,b.orders[ally.i]?.order===k)).join('')+'</div>';
   h+='<div class="sf-row">'+lanes.map((l,i)=>button('lane',i,(p.pos===i?'Stay · ':'')+l,b.dest===i)).join('')+'</div>';
   if(!crossing){
     h+=techniquePanel(b,moves,a,t);
     for(const v of two)h+=button('joint',v.u.i,esc(v.name+' with '+v.u.m.n+' · '+a.cost+' + '+v.a.cost+' chakra'),v===pair);
   }else h+='<small>Moving costs this turn. Mud limits travel to one position.</small>';
   if(shock)h+='<p>⚡ Conductive water · '+standing(b,0).filter(danger).map(u=>esc(u.m.n)).join(', ')+' · Tap an ally to order them clear. Speed decides who moves first.</p>';
   h+='<div class="sf-row">'+button('go',1,crossing?'Move':pair?esc(pair.name+' → '+t.m.n):esc(label(a))+' → '+esc(recipient(a,t)))+button('auto',1,'Auto')+button('exit',1,'Retreat')+'</div>';
   h+='<details><summary>'+esc(b.c.log.at(-1)||'Tap a foe to aim or an ally to give orders')+'</summary>'+b.c.log.slice(0,-1).reverse().map(esc).join('<br>')+
      '<p>Damage estimates show a normal hit on the selected foe before reactions, critical hits and area effects.</p><p>One step allows an attack. Two use your turn. Strike early to break a slow cast. Flank to bypass the front guard.</p></details></section>';
   box.innerHTML=h;$('modal').classList.add('on');
   box.querySelectorAll('.sf button').forEach(el=>el.onclick=()=>{
     const d=el.dataset;
     if(d.tech!=null||d.star||d.group){
       const scroll=box.scrollTop,y=box.querySelector('.tech-list').scrollTop;
       if(d.tech!=null){b.pick=moves[+d.tech];b.partner=null;}
       if(d.star)frStar(d.star);
       if(d.group)b.uiGroup=d.group;
       show(b);box.scrollTop=scroll;
       if(!d.group&&d.tech==null)box.querySelector('.tech-list').scrollTop=y;
       return;
     }
     if('skip' in d)return el.remove();
     if(d.letters!=null)return;
     if(d.unit!=null){const u=b.units[+d.unit];if(u.side)b.target=u.i;else b.selected=u.hero||b.selected===u.i?null:u.i;}
     if(d.order){order(b,ally,d.order);b.selected=null;}
     if(d.lane!=null){b.dest=+d.lane;b.partner=null;}
     if(d.joint)b.partner=b.partner===+d.joint?null:+d.joint;
     if(d.auto){auto(b);return nextModal();}
     if(d.exit)b.end='retreat';
     if(d.go){b.selected=null;b.uiGroup='all';round(b,a);while(!b.end&&!live(p))round(b);}
     show(b);
   });

 }
 return {start,run,create,show,round,order,pairs,settle,auto,standing,list,terrain,pace};
})();
