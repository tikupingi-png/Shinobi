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
   const resolved=S.gazette?.events?.['war_'+id];if(resolved?.warResult)return resolved.title;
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
 d.events[key]={title,id,clan,y:curYear(),a,b,v:S.village};print(title);
}
function recordWars(){
 for(const a of S.wy?.past||[]){
   if(a.kind!=='c'||a.vil!==S.village||!wyScore(a)||!['victory','defeat','peace','armistice'].includes(a.out))continue;
   const key='war_'+a.k.slice(2),front=(a.fr||[]).filter(v=>VILLAGES[v]&&v!==S.village).sort((v,b)=>(a.snap?.[v]??50)-(a.snap?.[b]??50))[0];
   const winner=a.out==='victory'?a.vil:a.out==='defeat'?front:null;
   const headline=winner?vname(winner)+' wins '+a.war+'.':a.war+' ends in '+a.out+'.';
   turn(key,headline,null,S.clan,'Arrange an exchange of prisoners','Refortify the border');
   const e=state().events[key];
   if(e.warResult)continue;
   e.warResult=a.out;e.winner=winner;e.front=front;e.title=headline;e.v=a.vil;
   WLEDGER.setFlag('world.'+key+'.result',a.out);
   if(winner)WLEDGER.setFlag('world.'+key+'.winner',winner);
 }
}
function legacy(d,y){
 for(const [key,e] of Object.entries(d.events)){
   if(e.established==null||e.v!==S.village||y<=e.established||(y-e.established)%3)continue;
   const open=e.choice==='a',w=wdEnsure();let line='';
   if(key==='ford'||key==='valley'||key==='council'){
     if(open){S.tp=(S.tp||0)+1;line='The joint school invites you back. One more 🏋 this year.';}
     else{w.forces.jonin++;line='A graduate joins the guard. +1 jōnin.';}
   }else if(key==='fourth'){
     if(open){S.tp=(S.tp||0)+1;line='An instructor offers a sealing lesson. One more 🏋 this year.';}
     else{mtGift(S,1);line='A sealing manuscript is released. Your best kind of jutsu gets better.';}
   }else if(key==='lamps'){
     if(open){kpList(S).forEach(c=>kpAdd(c,1,'Joint district watch'));line='The shared watch earns every clan’s backing. +1 support.';}
     else{w.forces.anbu++;line='An officer joins ANBU from the district watch.';}
   }else if(e.front&&w.rel[e.front]!=null&&!w.conq?.[e.front]&&!wdAtWar(e.front)){
     if(open){w.rel[e.front]=Math.min(100,w.rel[e.front]+5);line='Former prisoners host a reunion. Relations with '+vname(e.front)+' +5.';}
     else{w.forces.chunin+=2;line='The frontier fort receives two more chūnin.';}
   }
   if(line)print(line);
 }
}

function discover(){
 if(!S||!S.alive||S.crisis?.active)return;
 const y=curYear();
 if(S.village===K&&rescued(I,y))turn('ford',fordDispatch(),I,'clan_uchiha','Sponsor a shared patrol school','Keep the river guard independent');
 if(S.village===K&&rescued(N,y))turn('fourth','The Fourth survived the attack.',N,'clan_namikaze','Open a public sealing class','Place the formula in the village archive');
 if(S.village===K&&accord())turn('lamps','The Uchiha accord holds.',null,'clan_uchiha','Fund a mixed police watch','Defend district autonomy');
 if(S.village===K&&S.ledger?.flags?.['family.madara.return'])turn('valley','The road back from the valley is open.',M,'clan_uchiha','Invite the rival clans to train','Strengthen the Uchiha guard');
 recordWars();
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
 return S.village===K&&curYear()===0&&S.age>=10&&S.rank!=='kage'&&(!S.vf?.done||S.vf.k==='join'&&!S.vf.el)&&!whDiv(K)&&!elected()&&alive(M)&&
 (S.clan==='clan_uchiha'||(S.npc?.[M]?.rel||0)>=50||vfHead());
}
function stand(){
 if(!canStand()||S.crisis?.active)return false;
 return electMadara();
}
function electMadara(){
 if(S.village!==K||curYear()>0||elected()||whDiv(K)||!alive(M))return false;
 P4.ensure(S);stSave(M);
 const seat={id:M,n:CHAR[M].name,t:'First Hokage',num:1,since:0,until:null,c:1};
 S.wh=S.wh||{v:1,vil:{}};S.wh.vil=S.wh.vil||{};
 S.wh.vil[K]={div:1,since:0,seat:{...seat},line:[{id:M,n:seat.n,t:seat.t,num:1,from:0,to:null}]};
 S.pol.seat=seat;S.pol.kage=seat.n;Object.assign(vfS(),{k:'konoha',done:1,dy:0});
 WLEDGER.setFlag('world.madara_elected',true);
 turn('council','The founding council elects Madara First Hokage.',M,'clan_uchiha','Share command with the Senju','Give command to the clan guard');
 WLEDGER.relate(M,{trust:12,friendship:5},'You put my name before the founding council.');
 log('📰 '+state().events.council.title,'good');save();render();return true;
}
function decide(key,side){
 const d=state(),e=d.events[key];if(!e||e.choice||e.v&&e.v!==S.village||!S.alive||S.age<6||S.crisis?.active||!['a','b'].includes(side))return false;
 const joint=side==='a',w=wdEnsure();e.choice=side;e.when=curYear();
 d.influence[e.clan]=clamp((d.influence[e.clan]||0)+(joint?3:9),-100,100);
 if(joint){
   S.villageStanding=clamp((S.villageStanding||0)+5,0,100);
   for(const v of Object.keys(w.rel))if(v!==S.village&&!wdAtWar(v)&&!w.conq?.[v])w.rel[v]=clamp(w.rel[v]+3,-100,100);
 }else{
   if(e.clan===S.clan)S.clanStanding=clamp((S.clanStanding||0)+6,0,100);
   if(w.forces)w.forces.chunin+=4;
 }
 if(key==='ford'&&S.ford?.saved&&alive(I)){
   const stance=S.ford.stance,agree=joint?stance==='peace':stance==='independent';
   const effect=agree?10:-3;
   twBond(I,effect);
   if(alive(M))twBond(M,joint?(agree?6:-4):6);
   if(alive('char_hashirama_senju'))twBond('char_hashirama_senju',joint?8:-4);
   print(agree?'Izuna signs his name below yours.':'Izuna folds up his own proposal and asks for a second vote.');
 }
 if(e.id&&alive(e.id))WLEDGER.relate(e.id,{trust:joint?5:2,friendship:3},e[side]);
 d.echo.push({key,y:curYear()+2});print(e[side]+'.');save();render();return true;
}
const projects={
 school:['opening an academy annex','The new academy graduates six genin.',6],
 watch:['organizing a night watch','Three chūnin take up posts on the night watch.',3],
 council:['mediating between clan delegates','Clan delegates agree to share a council chamber.'],
 relief:['running a field hospital','The hospital opens its doors to injured villagers.'],
 envoy:['reopening a trade route','A closed border crossing reopens to merchants.']
};
function present(id){
 return alive(id)&&NPCSIM.can(id).ok&&!(S.powerLegacy?.rival?.rogue&&S.powerLegacy.rival.id===id);
}
function partner(){
 const w=wdEnsure();return FIVE.filter(v=>v!==S.village&&!w.conq?.[v]&&!wdAtWar(v)&&w.rel[v]!=null&&wdRegionsOf(v).length)
   .sort((a,b)=>w.rel[a]-w.rel[b])[0];
}
function influence(d,c,n,reason){
 if(!c||!CLAN[c])return;
 d.influence[c]=clamp((d.influence[c]||0)+n,0,100);
 if(n&&kpList(S).includes(c))kpAdd(c,n>0?Math.ceil(n/2):n,reason,1);
}
function preview(d,y){
 delete d.voice;
 if(S.rogue?.active||!FIVE.includes(S.village))return;
 const list=D.chars.filter(c=>c.village===S.village&&TL[c.id]&&y-TL[c.id][0]>=16&&y-TL[c.id][0]<=75&&present(c.id));
 const c=list[Math.abs(y)%list.length];if(!c)return;
 const kind=S.health<55?'relief':S.world?.wars?.length?'watch':'school';
 d.agenda={[c.id]:{kind,clan:c.clan,y,v:S.village,progress:0}};
 d.voice={id:c.id,ambition:projects[kind][0],y};
 print(c.name+' proposes '+d.voice.ambition+'.');
}
function work(d,y){
 d.agenda=d.agenda||{};const w=wdEnsure(),war=w.wars.length||wdCanonWar();
 for(const [id,p] of Object.entries(d.agenda)){
   if(p.done||p.y>=y)continue;
   if(!present(id)||p.v!==S.village){
     if(!canonAlive(id)||p.v!==S.village||y-p.y>=4){
       p.done=y;print('The council shelves the proposal for '+projects[p.kind][0]+'.');
     }continue;
   }
   const n=S.npc?.[id],trust=(n?.bf?.trust||0)-(n?.bf?.resentment||0);
   if(p.blocked&&trust<15){
     print(CHAR[id].name+' withdraws the proposal after your objection.');p.done=y;continue;
   }
   p.progress+=p.support?2:1;
   if(p.progress<2)continue;
   p.done=y;
   const a=projects[p.kind],power=p.support?2:1;
   let line=a[1];
   if(p.kind==='school')w.forces.genin+=a[2];
   if(p.kind==='watch')w.forces.chunin+=a[2];
   if(p.kind==='relief'){S.health=Math.min(100,S.health+4*power);line+=' Health +'+4*power+'.';}
   if(p.kind==='council')kpList(S).forEach(c=>kpAdd(c,power,'Joint council'));
   if(p.kind==='envoy'){
     const v=p.target;
     if(!v||wdAtWar(v)||w.conq?.[v]||v===S.village)line='Fighting blocked the route. The delegation returns home.';
     else{w.rel[v]=clamp(w.rel[v]+6*power,-100,100);line+=' '+vname(v)+' relations +'+6*power+'.';}
   }
   if(p.support)S.rep=clamp((S.rep||0)+2,0,100);
   influence(d,p.clan,p.support?4:2,a[0]);
   print(CHAR[id].name+' • '+line);
   if(p.support||p.blocked)WLEDGER.relate(id,{trust:p.support?4:-2},line);
 }
 const cast=D.chars.filter(c=>c.village===S.village&&TL[c.id]&&y-TL[c.id][0]>=16&&y-TL[c.id][0]<=75&&present(c.id)&&(!d.agenda[c.id]||d.agenda[c.id].done<y-2));
 delete d.voice;
 if(!cast.length||S.rogue?.active||!FIVE.includes(S.village))return;
 function priority(c){
   const n=S.npc?.[c.id],skill=c.tier==='S'?3:c.tier==='A'?2:1;
   return (n?.bf?.trust||0)*.25+(n?.rel||0)*.1+(war?skill:0)+((CHAR[c.id].name.charCodeAt(0)+y*7)%11);
 }
 const c=cast.sort((a,b)=>priority(b)-priority(a))[0],profile=NPCSIM.get(c.id),target=partner();
 const kind=profile?.post==='med_head'||/medic|healer/i.test(c.role||'')||S.health<55?'relief':
   war||profile?.post==='anbu_cmdr'?'watch':profile?.rank==='kage'||kpCounts(S).avg<40?'council':
   target&&w.rel[target]<-25?'envoy':'school';
 const p=d.agenda[c.id]={kind,clan:c.clan||profile?.clan,y,v:S.village,progress:0,target};
 d.voice={id:c.id,ambition:projects[kind][0],y};
 print(c.name+' proposes '+d.voice.ambition+(kind==='envoy'?' to '+vname(target):'')+'.');
}
function oppose(){
 const d=state(),v=d.voice,p=d.agenda?.[v?.id];
 if(!p||p.done||v.y!==curYear()||v.support||!present(v.id)||S.age<6||!S.alive||S.actions<1||S.crisis?.active)return false;
 d.engaged=true;v.support='against';p.blocked=true;S.actions--;
 WLEDGER.relate(v.id,{friendship:-4,resentment:6},'You spoke against my plans for '+v.ambition+'.');
 influence(d,p.clan,-2,'Opposed a proposal');print('You challenge '+CHAR[v.id].name+' in council. Only a trusted ally will keep the proposal alive.');save();render();return true;
}
function outcome(key,e,joint){
 const w=wdEnsure(),f=w.forces;e.established=curYear();e.v=S.village;
 if(e.front&&joint&&w.rel[e.front]!=null&&!w.conq?.[e.front]&&!wdAtWar(e.front)){
   w.rel[e.front]=clamp(w.rel[e.front]+15,-100,100);
   return 'Families meet the returning prisoners at the gate. Relations with '+vname(e.front)+' +15.';
 }
 function boost(stat){S.stats[stat]=Math.min(100,(S.stats[stat]||0)+3);}
 if(key==='ford'){
   if(joint){boost('speed');return 'At the ford, two teams now practise crossing under cover. Speed +3.';}
   f.jonin+=2;return 'The river guard promotes two patrol leaders. +2 jōnin.';
 }
 if(key==='fourth'){
   if(joint){boost('chakra_control');return 'Children practise the Fourth’s first seal on scraps of paper. Chakra control +3.';}
   mtGift(S,2);return 'The archivists return a copy of the sealing diagrams. Your best kind of jutsu gets better.';
 }
 if(key==='lamps'){
   if(joint){kpList(S).forEach(c=>kpAdd(c,4,'The mixed watch',1));return 'Every district sends an officer. Clan backing rises by 4.';}
   f.anbu+=2;return 'Two district officers qualify for ANBU duty.';
 }
 if(key==='council'||key==='valley'){
   if(joint){for(const c of ['clan_senju','clan_uchiha'])influence(state(),c,8,'Founding pact');return 'The Senju and Uchiha sign a command pact. Both gain influence.';}
   f.jonin+=3;return 'The clan guard fields three new jōnin.';
 }
 if(key.startsWith('land_')){
   const v=Object.keys(w.conq||{}).find(v=>key==='land_'+v+'_'+w.conq[v].y&&w.conq[v].by===S.village);
   if(!v)return 'Control changed hands before the agreement took effect.';
   if(joint){S.rep=clamp(S.rep+6,0,100);return 'The first local delegate takes office. Reputation +6.';}
   f.genin+=14;return 'Fourteen recruits join the garrison.';
 }
 if(joint){const v=partner();if(v){w.rel[v]=Math.min(100,w.rel[v]+15);return 'Reconstruction restores trade with '+vname(v)+'. Relations +15.';}}
 f.chunin+=6;return 'Six chūnin return to duty on the frontier.';
}
function mediate(){
 const d=state(),f=d.front,w=wdEnsure();
 if(!f||f.offer||!S.alive||S.crisis?.active||!wpCanAct()||S.actions<1||[f.a,f.b].some(v=>w.conq?.[v]||wdAtWar(v)))return false;
 S.actions--;f.offer=true;f.accepted=(w.rel[f.a]||0)+(w.rel[f.b]||0)+(S.rep||0)>=50;
 print(f.accepted?'Both envoys accept your invitation. A ceasefire will replace the offensive.':'The envoys reject your offer. They doubt your neutrality.');
 save();render();return true;
}

function reaction(d,y){
 for(const r of d.echo.filter(r=>r.y<=y)){
   if(!d.events[r.key])continue;
   if(d.events[r.key].v&&d.events[r.key].v!==S.village){print('A former village records the decision in its own archive.');continue;}
   const e=d.events[r.key],joint=e.choice==='a',person=e.id&&alive(e.id)?CHAR[e.id].name:'The council';
   const t=person+' reports • '+outcome(r.key,e,joint);
   print(e.title+' '+t);if(e.id&&alive(e.id))WLEDGER.relate(e.id,{trust:3},t);
 }
 d.echo=d.echo.filter(r=>r.y>y);
}
function politics(d,y){
 if(y<6||!Object.keys(d.events).length||S.village==='village_none'||wdCanonWar())return;
 const w=wdEnsure(),eligible=v=>v!==S.village&&!w.conq?.[v]&&!wdAtWar(v)&&wdRegionsOf(v).length>0;
 if(d.front){
   const {a,b,year,accepted}=d.front;if(year>=y)return;
   delete d.front;w.ai=(w.ai||[]).filter(f=>!f.gazette);
   if(!eligible(a)||!eligible(b))return;
   const power=v=>wdTheirPow(null,v),winner=power(a)>power(b)?a:b,loser=winner===a?b:a;
   const r=wdNb(winner,loser);
   if(!accepted&&r&&wdRegionsOf(loser).length>1&&power(winner)>power(loser)*1.12){
     w.own[r[0]]=winner;GWV.dirty=2;GWV.recolor=true;
     print(vname(loser)+' cedes '+r[1]+' to '+vname(winner)+' in exchange for a six-year armistice.');
   }else if(accepted){
     w.rel[a]=Math.min(100,w.rel[a]+8);w.rel[b]=Math.min(100,w.rel[b]+8);
     print('Your six-year armistice is signed by '+vname(a)+' and '+vname(b)+'. Both relations +8.');
   }else print(vname(a)+' and '+vname(b)+' exchange prisoners. The border holds.');
   d.treaties[[a,b].sort().join('/')]=y+6;return;
 }
 if(y%4)return;
 const free=FIVE.filter(v=>eligible(v)&&!(w.ai||[]).some(x=>x.a===v||x.b===v));
 if(free.length<2)return;
 const pairs=[];
 for(const a of free)for(const b of free){
   if(a===b||d.treaties[[a,b].sort().join('/')]>y)continue;
   const border=wdNb(a,b);
   const motive=wdStr(a)-wdStr(b)+(border?18:0)+(w.ally[a]&&w.ally[b]?-100:0);
   if(motive>0)pairs.push({a,b,motive});
 }
 const {a,b}=pairs.sort((x,z)=>z.motive-x.motive)[0]||{};
 if(!b)return;
 d.front={a,b,year:y};(w.ai||(w.ai=[])).push({a,b,y,gazette:true});
 print(vname(a)+' declares war on '+vname(b)+' over control of the border roads.');
}
function tick(){
 if(!S?.alive||S.crisis?.active)return;
 const d=state(),y=curYear();discover();if(d.year===y)return;
 delete d.deferred;d.year=y;print(erNewsYear(y));
 reaction(d,y);legacy(d,y);politics(d,y);
 for(const [c,n] of Object.entries(d.influence)){
   const change=(S.world?.wars?.length?1:-1);d.influence[c]=clamp(n+change,0,100);
 }
 const w=S.world;
 for(const x of (w?.log||[]).filter(x=>x.y===y).slice(-3))print(x.t);
 if(Object.keys(d.events).length||d.engaged)work(d,y);else preview(d,y);
 if(!d.issues[0].lines.length)print('No new dispatches reached the village this year.');
}
function advise(){
 const v=state().voice;if(!v||v.y!==curYear()||v.support||!present(v.id)||S.age<6||!S.alive||S.actions<1||S.crisis?.active)return false;
 S.actions--;state().engaged=true;v.support=true;if(state().agenda?.[v.id])state().agenda[v.id].support=true;WLEDGER.relate(v.id,{friendship:5,trust:6},'You helped me with '+v.ambition+'.');
 const c=CHAR[v.id].clan||S.clan,d=state();influence(d,c,4,'Backed a proposal');
 print(CHAR[v.id].name+' receives your support.');save();render();return true;
}
function show(){
 if(state().deferred===curYear())tick();discover();const d=state(),v=d.voice,ch=[];
 if(canStand())ch.push({text:'Nominate Madara for First Hokage',fn:()=>queueModal({title:'A different First Hokage?',text:'Your coalition can secure the vote. This replaces the founding election and changes Konoha’s history.',choices:[{text:'Back Madara',fn:stand},{text:'Keep the original election'}]})});
 for(const [key,e] of Object.entries(d.events))if(!e.choice&&(!e.v||e.v===S.village)&&S.age>=6)ch.push({text:e.title,fn:()=>queueModal({title:e.title,text:'Choose a policy. The village will report back in two years.',choices:[{text:e.a+' · +5 village standing, improved relations',fn:()=>decide(key,'a')},{text:e.b+' · +4 chūnin, stronger clan influence',fn:()=>decide(key,'b')},{text:'Later'}]})});
 if(d.front&&!d.front.offer&&wpCanAct()&&S.actions>0)ch.push({text:'Mediate · '+vname(d.front.a)+' and '+vname(d.front.b)+' · 1 energy',fn:mediate});
 if(v&&v.y===curYear()&&!v.support&&present(v.id)&&S.age>=6&&S.actions>0)ch.push({text:'Support '+CHAR[v.id].name+' · 1 energy',fn:advise},{text:'Object to the proposal · 1 energy',fn:oppose});
 const entries=Object.values(d.events).filter(e=>e.choice);
 if(entries.length)ch.push({text:'Your timeline · '+entries.length,fn:()=>queueModal({title:'Changes across generations',html:entries.map(e=>'<h3>'+esc(e.title)+'</h3><p>Year '+e.when+' · '+esc(e[e.choice])+'</p><p class="muted">'+(e.established!=null?'In effect since Year '+e.established:'Decision recorded')+'</p>').join(''),choices:[{text:'Close'}]})});
 const power=Object.entries(d.influence).filter(a=>a[1]>0).map(([k,n])=>(CLAN[k]?cname(k):'Independent')+' '+n).join(' · ');
 ch.push({text:'Archive · '+d.issues.length+' years',fn:()=>queueModal({title:'Gazette archive',html:d.issues.map(q=>'<h3>Year '+q.y+'</h3>'+q.lines.map(l=>'<p>'+esc(l)+'</p>').join('')).join('')||'The first issue appears next year.',choices:[{text:'Close'}]})},{text:'Close'});
 const q=d.issues[0],lines=q?.y===curYear()?q.lines:[erNewsYear(curYear())||'The next dispatch arrives on your birthday.'];
 queueModal({title:'Village Gazette · Year '+curYear(),text:lines.join('\n\n')+(power?'\n\nClan influence · '+power:''),choices:ch});
}
ageUp=function(){const old=S,y=S&&curYear();if(S?.gazette?.deferred===y&&!S.crisis?.active)tick();const r=oldAge.apply(this,arguments);if(S&&S===old&&S.alive&&curYear()!==y&&S.crisis?.active){state().deferred=curYear();save();}if(S&&S===old&&S.alive&&curYear()!==y&&!S.crisis?.active){tick();save();if(!HEADLESS)render();}return r;};
continueAs=function(){const old=S,r=oldContinue.apply(this,arguments);if(r&&S!==old&&old.gazette){S.gazette=JSON.parse(JSON.stringify(old.gazette));
 for(const id of Object.keys(old.npc||{})){
   const n=old.npc[id];if(!n?.mem?.length||!S.npc?.[id])continue;
   const z=S.npc[id];z.mem=n.mem.slice(-4).map(m=>({y:m.y,t:'Family record · '+String(m.t).replace(/^(Family record · )+/,'')}));
 }
 save();if(!HEADLESS)render();}return r;};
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
return {tick,show,stand,electMadara,discover,decide,advise,oppose,mediate,canStand};
})();
