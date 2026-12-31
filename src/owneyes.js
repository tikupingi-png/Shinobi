/* Eyes of your own (docs/mangekyo-awakening-plan.md): Hollow Echo, Floating World, Love's Last Wound, Ancestors' Gaze.
   The data is with the other sets (mkuniq.js, msys.js). Here: what the eight powers do in a fight, and the awakening as a scene in which a wish decides the eyes. */
var OWNEYES=(function(){
'use strict';
const SETS=['hollow','floating','lastlove','ancestors'],MS='kg_mangekyo_sharingan';
const plain=t=>String(t||'').replace(/<[^>]+>/g,'').replace(/&#39;|&rsquo;/g,'’').replace(/&quot;/g,'"').replace(/&amp;/g,'&');
const boss=o=>!!(o.beastK||o.lv>=80);
const is=f=>f.isP?'You':f.name,his=f=>f.isP?'your':f.name+'’s';

/* ==== how many of your blood are dead: the fire of Ancestors' Gaze ==== */
function fallen(f){
  if(!f.isP)return 6;
  let n=(S.family||[]).concat(S.kids||[]).filter(x=>x&&x.alive===false).length;
  if(S.clan==='clan_uchiha'||S.blood?.clan_uchiha>=20)try{if(S.ledger?.flags?.['massacre.occurred'])n+=6;}catch(e){}
  return Math.min(12,n);
}
/* somebody who dies old, in this world's book: Shikizuki finds no wound that is close */
function diesOld(o){return !!(o.who&&typeof TL!=='undefined'&&TL[o.who]&&TL[o.who][1]-curYear()>15);}
const oldFoe=enemyFighter;
enemyFighter=function(en){const f=oldFoe.apply(this,arguments);if(en&&en.cid)f.who=en.cid;return f;};
function blow(c,f,o,pw,type){const x=dealDamage(c,f,o,Math.max(1,Math.round(pw)),type,true);return x.dodged?'dodged':x.dmg+' damage';}
/* the two strongest jutsu, or all of them */
function forget(o,all){
  const list=(o.moves||[]).filter(m=>String(m.id).indexOf('t:')===0).sort((a,b)=>estPower(o,b)-estPower(o,a)),gone=all?list:list.slice(0,2);
  o.moves=(o.moves||[]).filter(m=>gone.indexOf(m)<0);return gone;
}
const once=(c,f,k)=>{const u=c.ownUsed||(c.ownUsed={}),id=(f.isP?'p':f.name)+':'+k;if(u[id])return false;u[id]=1;return true;};

const DO={
  // Hollow Echo L: the tear lands, and bursts a second time
  tear(c,f,o,b,hit){o.shield=0;o.guard=0;hit(1);o.tear={p:(b.emsPeak?.95:b.sig?.75:.55)*DO.pw,t:1,by:f.isP};
    return 'no shield holds, and the tear is still burning';},
  // Hollow Echo R: whoever strikes the copy gets the strike
  husk(c,f,o,b){f.husk=b.emsPeak?3:b.sig?2:1;f.huskM=b.emsPeak?1.3:b.sig?1.15:1;
    return 'what’s standing there is hollow ('+(f.husk>1?'the next '+f.husk+' blows':'the next blow')+' will come back)';},
  // Floating World L: a black tomoe that eats, and then opens
  endflame(c,f,o,b,hit){hit(.35);o.ember={t:2,p:DO.pw,m:b.emsPeak?1.25:b.sig?1.1:1,fed:0,by:f.isP};
    return 'a black tomoe burns itself into '+(o.isP?'your':o.name+'’s')+' skin, and starts to feed';},
  // Floating World R: a whole life without jutsu. Once a fight
  lifetime(c,f,o,b,hit){
    if(!once(c,f,'lifetime')){hit(.8);return 'nobody lives the same false life twice. It only hurts now';}
    hit(.35);const all=!boss(o)||b.emsPeak,gone=forget(o,all);if(b.sig)o.skip=Math.max(o.skip||0,1);
    return (o.isP?'you’ve lived':o.name+' has lived')+' sixty years in one second'+(gone.length?', and in none of them learned '+(all&&gone.length>2?'a single jutsu':gone.map(m=>m.name).join(' or ')):'')+(b.sig?', and forgets where the fight is':'');},
  // Love's Last Wound L: the wound of the last day, opened now. Once a fight
  deathday(c,f,o,b,hit){
    if(!once(c,f,'deathday')){hit(.6);return 'that wound is open already';}
    hit(.45);
    if(diesOld(o)){const v=b.emsPeak?-45:b.sig?-38:-30;addMod(o,'atk',v,4);addMod(o,'def',v,4);addMod(o,'dodge',-20,4);return (o.isP?'you are':o.name+' is')+' meant to die old and in bed. No wound, only the weight of all those years ('+v+'% attack and defence)';}
    o.lastday={t:b.emsPeak?6:5,p:(boss(o)?.045:.095)*(b.emsPeak?1.4:b.sig?1.2:1)};
    return 'the wound '+(o.isP?'you':o.name)+' will one day die of opens now. It bleeds slowly, and only healing closes it';},
  // Love's Last Wound R: love turns, and takes the nearest one for the killer
  lovehate(c,f,o,b,hit){hit(.5);o.hate=b.emsPeak?4:b.sig?3:2;if(boss(o)&&!b.emsPeak)o.hate--;
    return (o.isP?'you see':o.name+' sees')+' the one person '+(o.isP?'you love':'they love')+' most die by their own hand, again and again ('+o.hate+(o.hate>1?' turns':' turn')+')';},
  // Ancestors' Gaze L: nothing is hidden from this many eyes
  thousandeyes(c,f,o,b,hit){
    const fake=o.phase>0||o.mir>0||o.husk>0||o.fgs>0||o.refl>0;o.phase=0;o.mir=0;o.husk=0;o.fgs=0;o.refl=0;o.fateReflect=0;
    f.sts=(f.sts||[]).filter(s=>!MIND.test(s.id));f.anc=(b.emsPeak?6:b.sig?5:4)+1;
    addMod(o,'dodge',b.emsPeak?-40:-30,f.anc-1);addMod(f,'atk',b.emsPeak?40:b.sig?30:20,f.anc-1,'Senzogan');hit(fake?1:.55);
    return 'hundreds of dead eyes open behind '+(f.isP?'yours':his(f))+(fake?'. Every trick is seen through':'')+' (no genjutsu, no hiding, for '+(f.anc-1)+' rounds)';},
  // Ancestors' Gaze R: the dead of the family, burning
  memorial(c,f,o,b,hit){const n=fallen(f),m=(.36+.065*n)*(b.emsPeak?1.2:b.sig?1.08:1);hit(m);hit(m);hit(m);
    applyStatus(c,f,o,{s:'burn',c:.9,t:3});
    return n<2?'only a few shadows come. Your family is alive, and that’s worth more':(n>=8?'the whole clan rises out of the fire':'they rise out of the fire, one after another')+', and strike together';}
};
const MIND={test:id=>!!STS[id]?.gen};

const oldFire=mkuFire;
mkuFire=function(c,f,o,a,stg,mast,pl,side){
  const k=a&&DO[a.kind];if(!k||a.kind==='pw')return oldFire.apply(this,arguments);
  const b=pl&&typeof msTreeBonus==='function'?msTreeBonus(a.id):{tier:0,dmg:1,sig:false,emsPeak:false},txt=[];
  DO.pw=(a.pw||2400)*(1+.12*(stg||0))*(b.tier>0?b.dmg:mast?1.2:1);
  const said=k(c,f,o,b,m=>txt.push(blow(c,f,o,DO.pw*m,a.scale||'ninjutsu')));
  txt.push(said);c.log.push('🩸 '+(pl?'You use ':f.name+' uses ')+a.n+' — '+txt.join(', ')+'.');
};
MKU.fire=mkuFire;

/* the copy: the blow goes through and comes back */
const oldHit=dealDamage;
dealDamage=function(c,f,o,pw,type,sure){
  if(!o||o===f||!c||!(o.husk>0)||c._husk)return oldHit.apply(this,arguments);
  o.husk--;c._husk=1;
  try{const x=dealDamage(c,o,f,pw*(o.huskM||1),type,true);c.log.push('🐚 '+(f.isP?'You strike':f.name+' strikes')+' a hollow shell. '+(f.isP?'Your':'Their')+' own blow comes back: '+x.dmg+' damage.');}
  finally{c._husk=0;}
  return {dmg:0,dodged:true};
};
/* no illusion gets past the ancestors */
const oldStatus=applyStatus;
applyStatus=function(c,f,o,fx){if(o&&o.anc>0&&fx&&MIND.test(stsId(fx.s))){c.log.push('👁️ The dead see through it for '+(o.isP?'you':o.name)+'.');return;}return oldStatus.apply(this,arguments);};
/* healing closes the wound */
const oldDo=doAction;
doAction=function(c,f,o,act){
  const heals=f.lastday&&typeof act==='string'&&act.indexOf('t:')===0&&(f.moves||[]).some(m=>m.id===act&&(m.fx||[]).some(e=>e.k==='h'));
  if(f.hate>0&&!c.over){hateTurn(c,f,o);return;}
  const r=oldDo.apply(this,arguments);
  if(heals){f.lastday=null;c.log.push('✨ '+(f.isP?'You close':f.name+' closes')+' the wound in time.');}
  return r;
};
/* one lost turn: an ally if there is one, otherwise themselves */
function hateTurn(c,f,o){
  f.hate--;
  const mate=c.mates?pickA(c.mates(f)):null,to=mate||f,pw=basePow(f.lv)*1.9;
  let d;
  if(mate)d=oldHit(c,f,mate,pw,'taijutsu',true).dmg;
  else{d=Math.min(f.hp-1,Math.round(Math.min(f.maxhp*(boss(f)?.05:.11),pw)));d=Math.max(0,d);f.hp-=d;}
  c.log.push('💔 '+(mate?is(f)+(f.isP?' take ':' takes ')+to.name+' for the killer and '+(f.isP?'strike':'strikes')+': '+d+' damage.':is(f)+(f.isP?' see':' sees')+' the killer, and it’s '+(f.isP?'you':'their own face')+': '+d+' damage.'));
}
/* what goes on burning, bleeding and feeding */
const oldEnd=endTurn;
endTurn=function(c,f,o){
  const r=oldEnd.apply(this,arguments);
  const from=o&&o!==f?o:null;
  if(f.tear&&f.hp>0&&from){if(f.tear.t-->0){}else{const p=f.tear.p;f.tear=null;c.log.push('💧 The tear bursts a second time: '+blow(c,from,f,p,'ninjutsu')+'.');}}
  if(f.ember&&f.hp>0&&from){
    const e=f.ember,eat=Math.round(f.ch*.18);f.ch-=eat;e.fed+=eat/Math.max(1,f.maxch);
    if(--e.t<=0){f.ember=null;
      const m=(.75+1.1*e.fed+.75*(1-f.hp/f.maxhp)+.3*Math.min(1,f.lv/100))*e.m;
      c.log.push('🔥 The black tomoe has fed enough. Black-red fire breaks out of '+(f.isP?'you':f.name)+': '+blow(c,from,f,e.p*m,'ninjutsu')+'.');}
    else c.log.push('🔥 The black tomoe feeds on '+(f.isP?'your':f.name+'’s')+' chakra (−'+eat+').');
  }
  if(f.lastday&&f.hp>0){const w=f.lastday,d=Math.max(1,Math.round(f.maxhp*w.p));f.hp=Math.max(0,f.hp-d);
    c.log.push('🩸 The wound of '+(f.isP?'your':f.name+'’s')+' last day bleeds: '+d+' damage.');if(--w.t<=0)f.lastday=null;}
  if(f.anc>0)f.anc--;
  return r;
};
Object.assign(combatAPI,{doAction,dealDamage,enemyFighter});

/* ==== the scene ==== */
const kids=()=>S.kids||[];
function find(name){
  const t=plain(name),all=(S.family||[]).map(x=>({n:x.name,role:String(x.role||'').toLowerCase(),x})).concat(kids().map(x=>({n:x.name,role:'child',x})));
  if(S.partner)all.push({n:S.partner.name,role:'partner',x:S.partner});
  let p=all.find(a=>a.n===t);
  if(!p){const id=Object.keys(S.npc||{}).find(k=>CHAR[k]&&(CHAR[k].name===t||t.indexOf(CHAR[k].name.split(' ')[0])>=0&&/lost|died|death/i.test(t)));
    if(id)p={n:CHAR[id].name,id,role:S.team?.sensei?.id===id?'teacher':(S.team?.mates||[]).some(m=>m.id===id)?'teammate':'friend'};}
  if(!p&&S.team){if(S.team.sensei?.name===t)p={n:t,role:'teacher'};else if((S.team.mates||[]).some(m=>m.name===t))p={n:t,role:'teammate'};}
  if(!p&&/^[A-ZŌŪ][\wōūŌŪ’'-]+( [A-ZŌŪ][\wōūŌŪ’'-]+){0,2}$/.test(t))p={n:t,role:'comrade'};
  return p||{n:'',role:''};
}
const group=r=>/brother|sister|sibling|twin/.test(r)?'sibling':/^(step)?(father|mother|parent)/.test(r)?'parent':/grand/.test(r)?'elder':/^(child|son|daughter|adopted)/.test(r)?'child':
  /partner|wife|husband|spouse|dating|fianc|married/.test(r)?'partner':/teacher|sensei/.test(r)?'teacher':/teammate/.test(r)?'teammate':r==='friend'?'friend':r?'comrade':'none';
/* one real line of this life with that person in it, never the death itself */
function memory(n){
  if(!n)return null;
  const first=n.split(' ')[0],L=(S.tl||[]).filter(e=>e&&e.t&&plain(e.t).indexOf(first)>=0&&!/died|killed|death|lost|funeral|awaken|grave|passed away|fell /i.test(e.t));
  if(!L.length)return null;
  const e=L[Math.floor(L.length/2)];
  return {a:e.a,t:plain(e.t).replace(/^[^\p{L}“"(]+/u,'').replace(/\s+/g,' ').slice(0,170)};
}
const OPEN={
  sibling:n=>'Somebody says '+n+'’s name twice before you understand that they’re talking to you.\n\nYou think of the wall at home with the pencil marks on it. Two rows. You always stood on your toes, and '+n+' always noticed and never told.',
  parent:n=>'You’re standing very straight. You don’t know why. Perhaps because '+n+' always said it, stand up straight, and there’s nobody left now who’ll say it.\n\nThere are sandals by the door. Somebody will have to move them.',
  elder:n=>n+' used to save the last piece for you and say they weren’t hungry. You believed it for years.\n\nYou work it out now, in the middle of the road, with people walking round you.',
  child:n=>'The house is quiet. You used to beg for that.\n\nThere’s something of '+n+'’s in your pocket. You put it there this morning so that it wouldn’t get lost.',
  partner:n=>'Two cups are standing on the table. You made the tea before anybody knocked.\n\nYou sit down across from '+n+'’s cup and wait for it to go cold, because then you’ll know that it’s true.',
  teacher:n=>n+' once said you’d be finished learning on the day you had no more questions.\n\nYou’ve got one. You turn round to ask it, and get as far as the first word.',
  teammate:n=>'You count, the way you were taught to. One, two. You start again, because you’ve made a mistake.\n\nOne, two. The place where '+n+' always stands is just a place now.',
  friend:n=>'You had an argument with '+n+' that wasn’t finished. Nothing big. You’d saved up a really good answer.\n\nYou say it out loud. It wasn’t that good.',
  comrade:n=>'You look for '+n+' among the ones who are getting up. Then among the ones who are being carried.\n\nThen you stop looking, and stay where you are.',
  none:()=>'You don’t know how long you’ve been standing here. Somebody has put a blanket round you. It isn’t cold.'};
const WISH=[
  {s:'hollow',t:'“You’ll never touch me again.”',
    r:'It isn’t courage. You just don’t want to be there any more when the next blow lands. Something in you steps aside, and leaves the outside of you standing.\n\nA single tear runs down your face. Where it hits the ground, the stone cracks.'},
  {s:'floating',t:'“I wish you’d never existed.”',
    r:'Not dead. Dead would be too little. You want there to have been nothing: no name, no first word, no year in which anybody learned how to do this.\n\nThe world goes slack, like a sail without wind. You could pull a whole life out of somebody now, on one thread.'},
  {s:'lastlove',t:'“I should have died instead of you.”',
    r:'You do the sum over and over. One step to the left. One minute earlier. Every time it comes out the same way: it ought to have been you.\n\nAnd then you see it, on everybody, faint as a pencil line under the skin: the place where it will end.'},
  {s:'ancestors',t:'“Come back. All of you.”',
    r:'You say it the way you’d call people in for supper. '+'You don’t expect anybody to answer.\n\nBehind you somebody lights a lamp. Then another one. You don’t turn round, but you know how many eyes are open back there, and what colour they are.'}];

const live=()=>!HEADLESS&&!window.SL_AUTO&&typeof document!=='undefined'&&typeof HTMLDialogElement==='function';
let box=null,fight=null;
const oldAssign=assignMangekyo;
assignMangekyo=function(why){
  if(!live()||window.SL_FORCE_MKU||FordEyes?.awakening()||!S?.alive)return oldAssign.apply(this,arguments);
  /* The eyes are there at once, so nothing can be lost by closing the page. The wish may still change them. */
  let from=null;
  MSNEW.kin().some(k=>R()<k.p&&(from=k));
  const old=MKU_SET_IDS.filter(id=>SETS.indexOf(id)<0);
  S.mk={};mkuSetSockets(from?from.s:pickA(old),'both');
  const shock=S.lastShock&&S.lastShock.id===MS&&S.lastShock.year===curYear()?S.lastShock:null;
  S.mk.ask={who:shock?.who||why||'',why:plain(why),kin:from?{n:from.n,r:from.r}:null};
  fight=window.Shock?.fight?.()||null;save();
  setTimeout(open,0);
};
function settle(i){
  const ask=S.mk.ask,w=WISH[i],p=find(ask.who);
  if(w){
    [S.mk.L,S.mk.R].forEach(e=>{if(e&&S.learned)for(let t=1;t<5;t++)delete S.learned['st_ms_'+e.ab+'_'+t];});
    const u=S.mk.u;S.mk={ask};mkuSetSockets(w.s,'both');if(u&&S.mk.u)S.mk.u.gen=u.gen;
  }
  delete S.mk.ask;S.mk.wish=w?w.s:'none';S.strain=Math.min(60,(S.strain||0)+8);
  const st=MKU_SETS[S.mk.set],L=MKU_AB[st.L],Ri=MKU_AB[st.R];
  if(!w&&ask.kin)log('🩸 It’s the pattern of your '+ask.kin.r+' '+ask.kin.n+'. The same eyes, looking out of another face.','kg');
  log('🩸 Your Mangekyō Sharingan awakened'+(p.n?' for '+p.n:'')+': '+st.name+' ('+L.n+' & '+Ri.n+').','kg');
  msSyncRanks();
  if(fight&&!fight.over)fight.p.eyes=MKU.eyes()||[];
  fight=null;save();
  return {w,ask,st,L,R:Ri,p};
}
function page(html,buttons){
  box.innerHTML='<div class="oe-page">'+html+'<div class="oe-ch"></div></div>';
  const host=box.querySelector('.oe-ch');
  buttons.forEach(([t,fn,cls])=>{const b=document.createElement('button');b.className='btn '+(cls||'');b.textContent=t;b.onclick=()=>{b.disabled=true;fn();};host.appendChild(b);});
  box.scrollTop=0;
}
const para=t=>esc(t).split('\n\n').map(x=>'<p>'+x+'</p>').join('');
function open(){
  if(box||!live()||!S?.alive||!S.mk?.ask)return;
  if(typeof MOMENTS!=='undefined'&&MOMENTS?.busy?.()||EYEFX.busy()){setTimeout(open,300);return;}
  const me=S,p=find(S.mk.ask.who),m=memory(p.n),g=group(p.role);
  box=document.createElement('dialog');box.id='owneyes';box.setAttribute('aria-label','Mangekyō');
  box.addEventListener('cancel',e=>e.preventDefault());
  document.body.appendChild(box);box.showModal();
  const gone=()=>me!==S||!S.alive||!S.mk?.ask;
  const wish=()=>{if(gone())return close();
    page(para((m?'Age '+m.a+'. '+m.t+(/[.!?…”]$/.test(m.t)?'':'.')+'\n\nThat really happened. You were there. You’re the only one now who was.':'You try to hold on to one ordinary day'+(p.n?' with '+p.n:'')+'. It’s already going soft at the edges.')+
      '\n\nSomething hot runs down your face. You wipe it away, and your hand is red.\n\n'+(S.mk.ask.flash?'You know this. It was like this once before, when you were '+S.mk.ask.flash+', for one breath.':'There’s one thing you want. Nothing else fits in your head.')),
      S.mk.ask.flash?[['Look into the water',()=>reveal(-1)]]:WISH.map((w,i)=>[w.t,()=>reveal(i)]).concat([[S.mk.ask.kin?'Say nothing. Look into the water.':'Wish for nothing. Just look.',()=>reveal(-1),'oe-none']]));};
  page('<div class="oe-tag">Age '+S.age+' · Year '+curYear()+'</div>'+para(OPEN[g](p.n?p.n.split(' ')[0]:'')),[['Go on',wish]]);
}
function reveal(i){
  if(!S?.mk?.ask)return close();
  const x=settle(i),said=x.w?x.w.r:x.ask.flash?'There it is again. The same pattern, the one from back then. This time it doesn’t go away.\n\n'+(x.ask.told?x.ask.told.split(' ')[0]+' was the only one you ever told. You wonder whether they’d known all along what was coming.':'You never told anybody. You’ve waited for it all these years without saying so, and now you’d give it back at once.'):x.ask.kin?'You bend over the water. The face in it is yours. The eyes aren’t. You know that pattern: it used to look down at you, from '+x.ask.kin.n+'’s face.':'You wish for nothing. You only look, at everything, and don’t look away.\n\nAnd something that’s older than you looks back, and stays.';
  const last=()=>{if(!box)return;
    page('<div class="oe-eyes">'+mkuEyeIconHTML(x.st.id,'oe-eye',false,x.st.name)+mkuEyeIconHTML(x.st.id,'oe-eye',false,x.st.name)+'</div><h3>'+esc(x.st.name)+'</h3>'+para(said)+
      '<div class="oe-ab"><b>Left eye · '+esc(x.L.n)+'</b><span>'+esc(x.L.d)+'</span></div><div class="oe-ab"><b>Right eye · '+esc(x.R.n)+'</b><span>'+esc(x.R.d)+'</span></div>'+
      '<div class="oe-ab"><b>Both eyes · Susanoo</b><span>'+esc(MKU_AB.susanoo.d)+'</span></div>'+
      para('Later you pick up something to read. The edge of the page is blurred. You move it closer, then further away. It stays blurred.')+
      '<p class="muted">Every use costs sight. Above 65 strain you can go blind.</p>',[['Open your eyes',close]]);};
  // The eyes open on top of the page, and when they're done the page is already the next one.
  box.innerHTML='';EYEFX.show(MS);last();
}
function close(){if(!box)return;const b=box;box=null;try{b.close();}catch(e){}b.remove();save();render();}
/* a page that was closed in the middle of the scene picks it up again */
const oldRender=render;
render=function(){const r=oldRender.apply(this,arguments);if(S?.mk?.ask&&!box&&live())setTimeout(open,0);return r;};
return {sets:SETS,WISH,OPEN,DO,find,group,memory,fallen,settle,open,busy:()=>!!box};
})();
window.OWNEYES=OWNEYES;
