/* A record belongs to one life. Only the family notebook and unfinished
   promises cross generations. INVENT.carry already handles actual techniques. */
window.POWERLEGACY=(function(){
 function state(){return S.powerLegacy||(S.powerLegacy={});}
 function raise(stat,n){S.stats[stat]=Math.min(100,(S.stats[stat]||0)+n);}
 function note(t){log(t,'info');save();if(!HEADLESS)render();}
 function choice(text,fn){return {text:text,fn:fn};}
 function ask(title,text,rows){stModal(title,text,rows.concat([choice('Back')]));}
 var pairs=[
 ['kg_sharingan','kg_mokuton','The moving grove','perception','Read the bend of a sapling before the tip moves.'],
 ['kg_byakugan','kg_adamantine_chains','Needle gate','chakra_control','Thread one link through a moving ring without brushing its edge.'],
 ['kg_ice_release','kg_shikotsumyaku','Winter marrow','stamina','Keep a sheath of ice intact as the bone inside it flexes.'],
 ['kg_magnet_release','kg_lava_release','Iron bloom','strength','Draw a single filament of iron out of a river of cooling stone.'],
 ['kg_mokuton','kg_adamantine_chains','Root and anchor','willpower','Hold the anchor still while the roots split the bank.'],
 ['kg_sharingan','kg_byakugan','Blind corner','speed','Switch fields of vision as the target crosses behind you.']
 ];
 function plans(){
   var keys=Object.keys(S.kg||{}).filter(function(k){return D.kgs[k]&&hasKG(k);});
   var a=pairs.filter(function(p){return hasKG(p[0])&&hasKG(p[1]);});
   var nature=natList(S)[0]||'chakra';
   keys.forEach(function(k){
     ['speed','chakra_control'].forEach(function(stat,i){
       a.push([k,null,D.kgs[k].name+' · '+nature+(i?' lattice':' step'),stat,i?'Hold a pulse steady through three changes of stance.':'Cross wet paper before your second footprint sinks.']);
     });
   });return a;
 }
 function experiment(p){
   var s=state(),x=s.study;
   if(!S.alive||S.age<6||!p||!plans().some(function(v){return v[2]===p[2];})||x&&x.year===curYear())return false;
   p=plans().find(function(v){return v[2]===p[2];});
   if(!x)x={plan:p.slice(),steps:s.book&&s.book[2]===p[2]?1:0};
   if(x.plan[2]!==p[2]||x.steps>=3||!useTrain())return false;
   s.study=x;x.year=curYear();x.steps++;raise(p[3],1);
   note(p[2]+' · '+['You mark the spot where control failed.','You can repeat it with your eyes shut.','Time to try it against a moving opponent.'][x.steps-1]);return true;
 }
 function trial(){
   var s=state(),x=s.study;
   if(!x||x.steps!==3||x.year===curYear()||!hasKG(x.plan[0])||x.plan[1]&&!hasKG(x.plan[1])||!useTrain())return false;
   x.year=curYear();save();
   var p=x.plan,t=p[1]?'B':'C';
   stFight(p[2]+' · mastery trial',stEnemy('Training ground examiner',null,t,0),t,function(){
     if(x.steps!==3||S.powerLegacy!==s)return;
     x.steps++;raise(p[3],p[1]?5:3);[p[0],p[1]].forEach(function(k){if(k&&hasKG(k))addMastery(k,5);});
     note('Mastered '+p[2]+'. Your family can inherit the drill.');
     MOMENTS.mastered(p[2]);
   },function(){note('The examiner found a gap in your form. Return next year.');});return true;
 }
 function laboratory(){
   var s=state(),x=s.study,rows=[],msg='Choose a lifelong discipline. Each session costs 1 training point, once a year from age 6.';
   if(s.ancestry?.length)msg+='\nFamily line · '+s.ancestry.map(function(a){return a.name+' ('+a.clan+(a.drill?' · '+a.drill:'')+')';}).join(' → ')+'.';
   if(s.book)msg+=' Family notes · '+s.book[2]+' grants +1 '+STAT_LABEL[s.book[3]]+' and one drill toward the same discipline.';
   if(s.physical)msg+=' Inherited build · +2 '+STAT_LABEL[s.physical]+'.';
   if(x&&x.steps===4)msg+=' Your new technique is available in combat while the required bloodlines are active.';
   if(!x){
     var list=plans();if(!list.length)msg+=' Awaken a bloodline to begin.';
     list.forEach(function(p){rows.push(choice((p[1]?'Rare · ':'')+p[2]+' · '+STAT_LABEL[p[3]],function(){experiment(p);}));});
   }else{
     var p=x.plan;msg+='\n'+p[2]+' · '+p[4]+' '+(x.steps===4?'Mastered.':x.steps+'/3 drills.');
     if(!hasKG(p[0])||p[1]&&!hasKG(p[1]))msg+=' Restore the required bloodlines to continue.';
     else if(x.year===curYear())msg+=' Return next year.';
     else if(x.steps<4)rows.push(x.steps===3?choice('Challenge the examiner',trial):choice('Practise · +1 '+STAT_LABEL[p[3]],function(){experiment(p);}));
   }ask('Bloodline evolution',msg,rows);
 }
 function peers(){
   return Object.keys(CHAR).filter(function(id){var c=CHAR[id];return c.village===S.village&&c.cls==='canon'&&TL[id]&&Math.abs(charAgeIn(c,curYear())-S.age)<=3&&charAgeIn(c,curYear())>=5&&canonAlive(id)&&!hxAway(id)&&charMeetable(c)&&WLEDGER.actorStatus(id).state==='available';});
 }
 function start(id){
   if(!S.alive||S.age<6||state().rival||id&&peers().indexOf(id)<0)return false;
   var n=id?CHAR[id].name:pickA(['Ren','Nao','Kei','Sora'])+' of the East Yard';
   if(id){meetChar(id,'a race across the practice yard');WLEDGER.relate(id,{rivalry:10},'We scratched two lines into the fence and agreed to race to five.');}
   state().rival={id:id||null,name:n,v:S.village,year:curYear(),level:Math.max(3,Math.min(30,S.age*2-8)),bond:0,wins:0,losses:0};
   note(n+' scratches two lines into the fence. “First to five?”');return true;
 }
 function alive(r){return !r.id||canonAlive(r.id);}
 function grow(r){
   var y=curYear(),d=y-r.year;if(d<=0||!alive(r))return;
   r.level=Math.min(r.id?TIER_LV[CHAR[r.id].tier]||35:35,r.level+d*2);r.year=y;
 }
 var desertion='Left the village after a disputed squad report';
 function reachable(r){
   if(!alive(r))return false;
   if(!r.id)return true;
   var a=WLEDGER.actorStatus(r.id);
   return !hxAway(r.id)&&(a.available||r.rogue&&a.state==='missing'&&a.reason===desertion);
 }
 function leave(r){
   if(!reachable(r)||r.rogue||r.returned||S.age<16)return;
   if(r.id){
     var seat=r.v===S.village&&S.pol?.seat||P4.wh.get(S,r.v)?.seat||P4.kageNow(r.v,curYear());
     if(charAgeIn(r.id,curYear())<16||seat?.n===r.name||seat?.id===r.id)return;
     // Leave a finite search window even if the player switches generations.
     var until=curYear()+2;
     if(!whDiverged(r.v))for(var y=curYear()+1;y<=until;y++){
       if(P4.kageNow(r.v,y)?.n===r.name||hxAway(r.id,y))until=y-1;
     }
     if(!WLEDGER.setStatus(r.id,'missing',{until:until,why:desertion}))return;
     WLEDGER.relate(r.id,{resentment:10},'I left the squad after the false report.');
   }
   r.rogue=true;r.awayUntil=r.id?until:curYear()+2;
 }
 function home(r){
   if(r.id&&WLEDGER.actorStatus(r.id).reason===desertion)WLEDGER.setStatus(r.id,'available');
   r.rogue=false;r.returned=true;
 }
 function bond(r,d,memory){
   r.bond=clamp(r.bond+d,-100,100);
   if(r.id)WLEDGER.relate(r.id,{friendship:d,trust:Math.round(d/2),resentment:-Math.round(d/2)},memory);
 }
 function resolve(kind){
   var f=state().promise;
   if(!f||f.done||!S.alive||S.age<6||f.last===curYear()||!reachable(f))return false;
   if(!(f.bond<0?['repair','contest']:['learn']).includes(kind)||!useTrain())return false;
   f.last=curYear();
   if(f.id)meetChar(f.id,'your family’s training log');
   if(kind==='repair'){
     if(f.rogue)home(f);
     if(!f.apology){
       f.apology=true;bond(f,8,'Their child brought me the original report with both names restored.');f.bond=Math.min(-1,f.bond);
       note(f.name+' folds the corrected report. “Bring it to the whole squad next year.”');return true;
     }
     bond(f,20,'The family publicly restored my part in the mission.');f.bond=0;f.done='Reconciled';raise('willpower',2);
     note('Both names go back on the roll. '+f.name+' saves you a place at the table.');return true;
   }
   if(kind==='learn'){
     bond(f,8,'I taught the family’s old drill to the next generation.');raise('stamina',2);f.done='Trained together';
     note('You finish the last entry in the family log.');return true;
   }
   save();
   var t=f.level>=45?'A':f.level>=28?'B':'C';
   stFight('The disputed report',stEnemy(f.name,f.id,t,0),t,function(){
     if(S.powerLegacy?.promise!==f||f.done)return;
     if(f.rogue)home(f);
     bond(f,12,'Their child won the challenge. Our debt is settled.');f.bond=0;f.done='Settled in a duel';raise('speed',2);
     note('The report stays sealed. By agreement, the feud ends here.');
   },function(){bond(f,-6,'Their child challenged my account and lost.');note('The dispute remains open. You can try again next year.');});
   return true;
 }
 function act(action){
   var r=state().rival;if(!r||!S.alive||!alive(r)||r.last===curYear()||['train','betray','duel','peace'].indexOf(action)<0)return false;
   if(!reachable(r))return false;
   if(r.rogue&&action!=='duel'||action==='peace'&&r.bond>=0||action==='betray'&&r.bond<0||action==='train'&&r.bond<0)return false;
   if(!useTrain())return false;
   grow(r);r.last=curYear();
   if(action==='betray'){
     bond(r,-Math.max(70,r.bond+10),'Only one name appeared on our report. Mine was missing.');r.returned=false;leave(r);
     note('You put your name alone on the joint report. '+r.name+' demands a reckoning.'+(r.rogue?' Their bunk is empty by morning.':''));return true;
   }
   if(action==='peace'){
     bond(r,35,'You corrected the record in front of our squad.');note('You correct the record in front of the squad. '+r.name+' listens in silence.');return true;
   }
   if(action==='train'){
     bond(r,12,'We ran the training course together after dark.');raise(r.bond>=35?'stamina':'speed',1);note(r.name+' stays after dark to run the course with you.');return true;
   }
   var t=r.level<14?'D':r.level<28?'C':r.level<45?'B':r.level<65?'A':'S',e=stEnemy(r.name,r.id,t,r.level-TIER_LV[t]);
   save();
   function settle(win){
     if(!S.powerLegacy||S.powerLegacy.rival!==r)return;
     r[win?'wins':'losses']++;bond(r,r.bond<0?10:4,win?'You beat me in our latest bout.':'I won our latest bout.');
     r.level=Math.min(r.id?TIER_LV[CHAR[r.id].tier]||35:35,r.level+(win?2:1));
     if(r.rogue&&win)home(r);
     if(win)gainXP(15,'rival bout');
     if(!r.series&&(r.wins===5||r.losses===5)){
       r.series=win?'Won':'Lost';raise(win?'speed':'stamina',2);
       if(r.id)WLEDGER.relate(r.id,{trust:4},win?'You beat me to five marks on the fence.':'I made the fifth mark before you did.');
       log(win?'You make the fifth mark. +2 speed.':'You stay to run the course again. +2 stamina.','info');
     }
     note(r.name+' cuts another mark in the fence. '+r.wins+' to '+r.losses+'.');
   }
   stFight(r.bond<0?'A debt collected':'Race to five',e,t,function(){settle(true);},function(){settle(false);});return true;
 }
 function rivals(){
   var s=state(),r=s.rival,rows=[],msg='Choose a rival from age 6. One encounter each year costs 1 training point.';
   if(s.promise){
     var f=s.promise;msg+='\n'+f.name+' · '+(f.done||(!alive(f)?'In memory':f.bond<0?'Family feud · '+(f.source||'disputed report'):'Inherited training log'));
     if(S.age>=6&&!f.done&&reachable(f)&&f.last!==curYear()){
       if(f.bond<0)rows.push(choice(f.apology?'Restore both names publicly':'Bring the corrected report',function(){resolve('repair');}),choice('Settle the feud in a duel',function(){resolve('contest');}));
       else rows.push(choice('Study the old drills',function(){resolve('learn');}));
     }
   }
   if(!r&&S.age>=6){
     peers().slice(0,6).forEach(function(id){rows.push(choice(CHAR[id].name,function(){start(id);}));});
     rows.push(choice('Challenge a local student',function(){start(null);}));
   }else if(r){
     var status=!alive(r)?'In memory':r.rogue?'Rogue':r.bond<0?'Revenge':r.bond>=35?'Friend':'Rival';
     msg+='\n'+r.name+' · '+status+' · Lv '+r.level+' · Bond '+r.bond+' · '+r.wins+' wins / '+r.losses+' losses';
     if(r.series)msg+=' · '+r.series+' the first series';
     if(reachable(r)&&r.last!==curYear()){
       rows.push(choice(r.rogue?'Bring them back in a duel':r.bond<0?'Answer their challenge':'Spar',function(){act('duel');}));
       if(!r.rogue&&r.bond<0)rows.push(choice('Apologize to the squad',function(){act('peace');}));
       if(r.bond>=0&&!r.rogue)rows.push(choice('Train together',function(){act('train');}),choice('Take sole credit · betray them',function(){act('betray');}));
     }else if(alive(r))msg+=' They are unavailable this year.';
   }ask('Legendary rivals',msg,rows);
 }
 var oldPick=whPick;
 whPick=function(v,y,num,exclude){
   var a=oldPick.apply(this,arguments),r=S&&S.powerLegacy&&S.powerLegacy.rival;
   // The council weights one historical nominee. A second canon flag would
   // exclude this challenger from the ordinary candidate vote.
   if(r?.id&&r.v===v&&(r.rogue||hxAway(r.id,y)||!WLEDGER.actorStatus(r.id,S,y).available)){
     if(a.some(c=>c.id===r.id))return oldPick(v,y,num,(exclude||[]).concat(r.name));
     return a;
   }
   if(r&&r.id&&r.v===v&&r.bond>=35&&!r.rogue&&r.level>=50&&charAgeIn(r.id,y)>=18&&canonAlive(r.id,y)&&WLEDGER.actorStatus(r.id).state==='available'&&!(exclude||[]).includes(r.name)&&!a.some(function(x){return x.id===r.id;}))
     a.push({id:r.id,n:r.name,t:whTitle(v,num),v:0,c:1});
   return a;
 };
 var age=ageUp;
 ageUp=function(){
   var o=S,a=o&&o.age,res=age.apply(this,arguments);
   if(S&&o===S&&S.alive&&S.age!==a&&S.powerLegacy){
     var r=S.powerLegacy.rival;
     [r,S.powerLegacy.promise].forEach(function(person){
       if(person?.rogue&&(person.awayUntil==null||person.awayUntil<curYear()))home(person);
     });
     if(r){grow(r);if(r.bond<0)leave(r);}
     save();
   }return res;
 };
 var inherit=INVENT.carry;
 INVENT.carry=function(o,n){
   inherit(o,n);
   var x=o.powerLegacy||{},s=n.powerLegacy={},p=['strength','stamina','speed'].sort(function(a,b){return o.stats[b]-o.stats[a];})[0];
   if(o.stats[p]>=50){s.physical=p;n.stats[p]=clamp((n.stats[p]||0)+2,0,100);}
   var mastered=x.study?.steps===4?x.study.plan:null;
   s.ancestry=(x.ancestry||[]).slice(-3).concat([{name:o.name,clan:CLAN[o.clan]?.name||'Clanless',drill:mastered?.[2]}]);
   if(mastered||x.book){s.book=(mastered||x.book).slice();var k=s.book[3];n.stats[k]=clamp((n.stats[k]||0)+1,0,100);}
   var f=x.rival;
   if(x.promise&&!x.promise.done&&x.promise.bond<0&&alive(x.promise)&&(!f||f.bond>=0))f=x.promise;
   if(f&&(f.bond<0||f.bond>=35))s.promise={id:f.id,name:f.name,bond:f.bond,source:f.source||o.name,level:f.level,rogue:f.rogue,awayUntil:f.awayUntil};
 };
 var fighter=playerFighter;
 playerFighter=function(){
   var f=fighter.apply(this,arguments),x=S.powerLegacy?.study,p=x?.plan;
   if(!p||x.steps!==4||!hasKG(p[0])||p[1]&&!hasKG(p[1]))return f;
   var rare=!!p[1],guard=['stamina','willpower','chakra_control'].includes(p[3]),id='t:legacy_'+p[0]+'_'+(p[1]||p[3]);
   if(!f.moves.some(m=>m.id===id))f.moves.push({id:id,tid:id.slice(2),name:p[2],rank:rare?'A':'B',cat:guard?'def':'off',
     cost:Math.ceil(f.maxch*(rare ? 0.19:.14)),cd:rare?4:3,desc:p[4],fx:guard?
       [{k:'s',v:Math.round(f.maxhp*(rare ? 0.16:.09)),t:2},{k:'b',st:p[3],v:rare?14:8,t:2}]:
       [{k:'d',p:rare?230:90,s:'ninjutsu'},{k:'b',st:p[3],v:rare?14:8,t:2}]});
   return f;
 };
 combatAPI.playerFighter=playerFighter;
 var draw=mnApply;
 mnApply=function(){
   var z=draw.apply(this,arguments);if(HEADLESS||!S||!S.alive||!(tab==='blood'||tab==='people'))return z;
   var m=$('main'),b=tab==='blood',target=b&&m?m.querySelector('.mn-grp[data-cg="blood"]'):m;
   if(target&&!$('legacy-open')){
     var btn=document.createElement('button');btn.id='legacy-open';btn.className='btn';btn.textContent=b?'🧬 Bloodline evolution':'⚔ Legendary rivals';btn.onclick=b?laboratory:rivals;
     target.insertBefore(btn,target.firstChild);
   }return z;
 };
 return {resolve:resolve,plans:plans,experiment:experiment,trial:trial,start:start,peers:peers,act:act,grow:grow,rivals:rivals,laboratory:laboratory};
})();
