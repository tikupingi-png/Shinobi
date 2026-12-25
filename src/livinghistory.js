/* The village gazette reads resolved history. No additional offstage conquests
   run until an actual historical intervention is recorded. */
var GAZETTE=(function(){
'use strict';
const M='char_madara_uchiha',I='char_izuna_uchiha',N='char_minato_namikaze',K='village_konoha';
const oldNews=erNewsYear,oldField=fieldAvailable,oldAge=ageUp,oldContinue=continueAs,oldCast=doAction;
function state(){
 return S.gazette||(S.gazette={events:{},issues:[],influence:{},treaties:{},echo:[],year:null});
}
function alive(id){return !!CHAR[id]&&id!==S.canonId&&canonAlive(id,curYear())&&fieldAvailable(id)&&WLEDGER.actorStatus(id).available;}
fieldAvailable=function(id){
 if(CHAR[id]&&(!canonAlive(id,curYear())||WLEDGER.isDead(id,curYear())))return false;
 return oldField.apply(this,arguments);
};
function elected(){return !!S?.gazette?.events?.council;}
function accord(){return !!(S?.ledger?.flags?.['world.uchiha_accord']||S?.arc?.f?.uchihaSafe);}
function rescued(id,y){return S?.saved?.[id]!=null&&S.saved[id]<=y;}
erNewsYear=function(y){
 if(!S)return oldNews(y);
 if(elected()&&y===1)return 'The founding council sends patrols to the road through the valley.';
 if(elected()&&[7,18,26].includes(y))return null;
 if(y===69&&rescued('char_shisui_uchiha',y))return 'The report from the Naka River is corrected. Shisui survived.';
 if(y===63&&rescued(N,y)&&S.ledger?.flags?.['kyuubi.truth'])return 'The Fourth’s testimony reopens the inquiry into the attack.';
 if(y===76&&accord())return null;
 if([22,51,61,79].includes(y)){
   const id=({22:'ww1',51:'ww2',61:'ww3',79:'ww4'})[y],r=S.wars?.[id];
   if(r?.out==='prevented')return null;
   if(r?.out==='defeat'||r?.out==='victory')return 'The war archive records '+r.out+' for '+vname(S.village)+'.';
 }
 return oldNews(y);
};
function print(t){
 const d=state(),y=curYear();let q=d.issues[0];
 if(!q||q.y!==y){q={y,lines:[]};d.issues.unshift(q);d.issues.length=Math.min(30,d.issues.length);}
 if(t&&!q.lines.includes(t))q.lines.push(t);
 return q;
}
function turn(key,title,id,clan,a,b){
 const d=state();if(d.events[key])return;
 d.events[key]={title,id,clan,y:curYear(),a,b};print(title);
}
function discover(){
 if(!S||!S.alive||S.crisis?.active)return;
 const y=curYear();
 if(rescued(I,y))turn('ford','Izuna survived the crossing.',I,'clan_uchiha','Sponsor a shared patrol school','Keep the river guard independent');
 if(rescued(N,y))turn('fourth','The Fourth survived the attack.',N,'clan_namikaze','Open a public sealing class','Place the formula in the village archive');
 if(accord())turn('lamps','The Uchiha accord holds.',null,'clan_uchiha','Fund a mixed police watch','Defend district autonomy');
 if(S.ledger?.flags?.['family.madara.return'])turn('valley','The road back from the valley is open.',M,'clan_uchiha','Invite the rival clans to train','Strengthen the Uchiha guard');
 for(const [id,r] of Object.entries(S.wars||{})){
   if(!['victory','defeat','prevented','peace'].includes(r.out)||!wBase(id)||r.e>y)continue;
   if(!S.wp?.[id]?.p&&!S.wt?.won?.['c:'+id]&&!(S.wmap?.war===id&&Object.keys(S.wmap.fd||{}).length)&&!r.kt)continue;
   turn('war_'+id,wBase(id).n+' · '+r.out,null,S.clan,'Send reconstruction crews','Rebuild the border guard');
 }
 for(const [v,c] of Object.entries(S.world?.conq||{})){
   if(c.by===S.village&&c.how==='annex')turn('land_'+v+'_'+c.y,vname(v)+' joins '+vname(c.by)+'.',null,S.clan,'Seat a local delegate','Train a joint garrison');
 }
}
function canStand(){
 return S.village===K&&curYear()===0&&S.age>=10&&S.rank!=='kage'&&!S.vf?.done&&!whDiv(K)&&!elected()&&alive(M)&&
 (S.clan==='clan_uchiha'||(S.npc?.[M]?.rel||0)>=50||vfHead());
}
function stand(){
 if(!canStand()||S.crisis?.active)return false;
 P4.ensure(S);stSave(M);
 const seat={id:M,n:CHAR[M].name,t:'First Hokage',num:1,since:0,until:25,c:1};
 S.wh=S.wh||{v:1,vil:{}};S.wh.vil=S.wh.vil||{};
 S.wh.vil[K]={div:1,since:0,seat:{...seat},line:[{id:M,n:seat.n,t:seat.t,num:1,from:0,to:null}]};
 S.pol.seat=seat;S.pol.kage=seat.n;Object.assign(vfS(),{k:'konoha',done:1,dy:0});
 WLEDGER.setFlag('world.madara_elected',true);
 turn('council','The founding council elects Madara First Hokage.',M,'clan_uchiha','Share command with the Senju','Give command to the clan guard');
 WLEDGER.relate(M,{trust:12,friendship:5},'You put my name before the founding council.');
 log('📰 '+state().events.council.title,'good');save();render();return true;
}
function decide(key,side){
 const d=state(),e=d.events[key];if(!e||e.choice||!S.alive||S.age<6||S.crisis?.active||!['a','b'].includes(side))return false;
 const joint=side==='a',w=wdEnsure();e.choice=side;e.when=curYear();
 d.influence[e.clan]=clamp((d.influence[e.clan]||0)+(joint?3:9),-100,100);
 if(joint){
   S.villageStanding=clamp((S.villageStanding||0)+5,0,100);
   for(const v of Object.keys(w.rel))if(v!==S.village&&!wdAtWar(v)&&!w.conq?.[v])w.rel[v]=clamp(w.rel[v]+3,-100,100);
 }else{
   if(e.clan===S.clan)S.clanStanding=clamp((S.clanStanding||0)+6,0,100);
   if(w.forces)w.forces.chunin+=4;
 }
 if(e.id&&alive(e.id))WLEDGER.relate(e.id,{trust:joint?5:2,friendship:3},e[side]);
 d.echo.push({key,y:curYear()+2});print(e[side]+'.');save();render();return true;
}
function reaction(d,y){
 for(const r of d.echo.filter(r=>r.y<=y)){
   const e=d.events[r.key],joint=e.choice==='a',person=e.id&&alive(e.id)?CHAR[e.id].name:'The council';
   const t=joint?person+' opens the doors to students from other districts. You receive a training point.':person+' commissions the first patrol. Two more chūnin join the ranks.';
   if(joint)S.tp=(S.tp||0)+1;else wdEnsure().forces.chunin+=2;
   print(e.title+' '+t);if(e.id&&alive(e.id))WLEDGER.relate(e.id,{trust:3},t);
 }
 d.echo=d.echo.filter(r=>r.y>y);
}
function politics(d,y){
 if(y<6||!Object.keys(d.events).length||S.village==='village_none'||wdCanonWar())return;
 const w=wdEnsure(),eligible=v=>v!==S.village&&!w.conq?.[v]&&!wdAtWar(v)&&wdRegionsOf(v).length>0;
 if(d.front){
   const {a,b,year}=d.front;if(year>=y)return;
   delete d.front;w.ai=(w.ai||[]).filter(f=>!f.gazette);
   if(!eligible(a)||!eligible(b))return;
   const power=v=>wdTheirPow(null,v),winner=power(a)>power(b)?a:b,loser=winner===a?b:a;
   const r=wdNb(winner,loser);
   if(r&&wdRegionsOf(loser).length>1&&power(winner)>power(loser)*1.12){
     w.own[r[0]]=winner;GWV.dirty=2;GWV.recolor=true;
     print(vname(loser)+' cedes '+r[1]+' to '+vname(winner)+' in exchange for a six-year armistice.');
   }else print(vname(a)+' and '+vname(b)+' exchange prisoners. The border holds.');
   d.treaties[[a,b].sort().join('/')]=y+6;return;
 }
 if(y%4)return;
 const free=FIVE.filter(v=>eligible(v)&&!(w.ai||[]).some(x=>x.a===v||x.b===v));
 if(free.length<2)return;
 const a=free.sort((x,z)=>wdStr(z)-wdStr(x))[0],b=free.slice(1).reverse().find(v=>(d.treaties[[a,v].sort().join('/')]||0)<=y);
 if(!b)return;
 d.front={a,b,year:y};(w.ai||(w.ai=[])).push({a,b,y,gazette:true});
 print(vname(a)+' declares war on '+vname(b)+' over control of the border roads.');
}
function tick(){
 if(!S?.alive||S.crisis?.active)return;
 const d=state(),y=curYear();discover();if(d.year===y)return;
 delete d.deferred;d.year=y;print(erNewsYear(y));
 reaction(d,y);politics(d,y);
 for(const [c,n] of Object.entries(d.influence)){
   const change=(S.world?.wars?.length?1:-1);d.influence[c]=clamp(n+change,0,100);
 }
 const w=S.world;
 for(const x of (w?.log||[]).filter(x=>x.y===y).slice(-3))print(x.t);
 const cast=D.chars.filter(c=>c.village===S.village&&c.id!==S.canonId&&TL[c.id]&&y-TL[c.id][0]>=16&&y-TL[c.id][0]<=75&&alive(c.id));
 if(cast.length){
   const c=cast[Math.abs(y)%cast.length],ally=(S.npc?.[c.id]?.bf?.trust||0)>=10;
   const ambition=c.tier==='S'?'building a succession council':c.tier==='A'?'training the next field captains':'opening the academy to outlying districts';
   print(c.name+' is '+ambition+(ally?' and asks for your advice.':'.'));
   d.voice={id:c.id,ambition,y};
 }else delete d.voice;
 if(!d.issues[0].lines.length)print('No new dispatches reached the village this year.');
}
function advise(){
 const v=state().voice;if(!v||v.y!==curYear()||v.support||!alive(v.id)||S.age<6||!S.alive||S.actions<1||S.crisis?.active)return false;
 S.actions--;v.support=true;WLEDGER.relate(v.id,{friendship:5,trust:6},'You helped me with '+v.ambition+'.');
 const c=CHAR[v.id].clan||S.clan,d=state();d.influence[c]=clamp((d.influence[c]||0)+4,0,100);
 print(CHAR[v.id].name+' receives your support.');save();render();return true;
}
function show(){
 if(state().deferred===curYear())tick();discover();const d=state(),v=d.voice,ch=[];
 if(canStand())ch.push({text:'Nominate Madara for First Hokage',fn:()=>queueModal({title:'A different First Hokage?',text:'Your coalition can secure the vote. This replaces the founding election and changes Konoha’s history.',choices:[{text:'Back Madara',fn:stand},{text:'Keep the original election'}]})});
 for(const [key,e] of Object.entries(d.events))if(!e.choice&&S.age>=6)ch.push({text:e.title,fn:()=>queueModal({title:e.title,text:'Choose a policy. The village will report back in two years.',choices:[{text:e.a+' · +5 village standing, improved relations',fn:()=>decide(key,'a')},{text:e.b+' · +4 chūnin, stronger clan influence',fn:()=>decide(key,'b')},{text:'Later'}]})});
 if(v&&v.y===curYear()&&!v.support&&alive(v.id)&&S.age>=6&&S.actions>0)ch.push({text:'Support '+CHAR[v.id].name+' · 1 energy',fn:advise});
 const power=Object.entries(d.influence).filter(a=>a[1]>0).map(([k,n])=>(CLAN[k]?cname(k):'Independent')+' '+n).join(' · ');
 ch.push({text:'Archive · '+d.issues.length+' years',fn:()=>queueModal({title:'Gazette archive',html:d.issues.map(q=>'<h3>Year '+q.y+'</h3>'+q.lines.map(l=>'<p>'+esc(l)+'</p>').join('')).join('')||'The first issue appears next year.',choices:[{text:'Close'}]})},{text:'Close'});
 const q=d.issues[0],lines=q?.y===curYear()?q.lines:[erNewsYear(curYear())||'The next dispatch arrives on your birthday.'];
 queueModal({title:'Village Gazette · Year '+curYear(),text:lines.join('\n\n')+(power?'\n\nClan influence · '+power:''),choices:ch});
}
ageUp=function(){const old=S,y=S&&curYear();if(S?.gazette?.deferred===y&&!S.crisis?.active)tick();const r=oldAge.apply(this,arguments);if(S&&S===old&&S.alive&&curYear()!==y&&S.crisis?.active){state().deferred=curYear();save();}if(S&&S===old&&S.alive&&curYear()!==y&&!S.crisis?.active){tick();save();if(!HEADLESS)render();}return r;};
continueAs=function(){const old=S,r=oldContinue.apply(this,arguments);if(r&&S!==old&&old.gazette){S.gazette=JSON.parse(JSON.stringify(old.gazette));save();if(!HEADLESS)render();}return r;};
famAPI.continueAs=continueAs;
doAction=function(c,f,o,a){
 const m=frMove(f,a),ch=f.ch,r=oldCast.apply(this,arguments);
 if(m?.rank==='S'&&ch>f.ch&&f.ch<f.maxch*.1&&f.hp>0&&!c.spar&&!c.lesson&&f.exhaustedAt!==c.turn){
   f.exhaustedAt=c.turn;addMod(f,'def',-8,2,'Chakra exhaustion');c.log.push(f.name+' falls below 10% chakra. Defence drops for one round.');
 }
 return r;
};
combatAPI.doAction=doAction;
if(!HEADLESS){
 const apply=mnApply;mnApply=function(){apply.apply(this,arguments);
 const m=$('main');if(!S?.alive||tab!=='life'||S.crisis?.active||!m||m.querySelector('[data-gazette]'))return;
 const label=canStand()?' · Founding vote':Object.values(S.gazette?.events||{}).some(e=>!e.choice)&&S.age>=6?' · Decision waiting':'';
 m.insertAdjacentHTML('afterbegin','<button class="btn" data-gazette>📰 Village Gazette · Year '+curYear()+label+'</button>');};
 document.addEventListener('click',e=>{if(e.target.closest?.('[data-gazette]')&&!modalOn&&S?.alive)show();});
}
return {tick,show,stand,discover,decide,advise,canStand};
})();
