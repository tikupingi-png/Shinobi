// One calendar stop even for a saved life loaded on the eve of the crossing.
function valleyPeace(){
 const f=S?.ledger?.flags||{};
 return !!(f['family.madara.return']||f['world.madara_elected']||S?.gazette?.events?.council||
   f['valley.outcome']==='peace'||S?.wh?.vil?.village_konoha?.seat?.id==='char_madara_uchiha'||
   (S?.saved?.char_madara_uchiha!=null&&S.saved.char_madara_uchiha<=1));
}
function fordDispatch(){
  return ({peace:'Izuna wants Senju and Uchiha patrols to train together.',
    alliance:'Izuna backs his brother. He wants the patrol under Uchiha command.',
    independent:'Izuna asks for a river guard that answers to neither clan.'})[S.ford?.stance]||'Izuna survived the crossing.';
}
function fordVote(madara){
  const id='char_izuna_uchiha',f=S.ford;
  if(!f?.saved||!WLEDGER.actorStatus(id).available)return null;
  if(f.stance==='alliance')return madara?'m':null;
  if(f.stance==='peace')return 'h';
  return tcBond(id)>=60?'me':null;
}
(function(){
 const I='char_izuna_uchiha',T='char_tobirama_senju';
 const age=ageUp;
 ageUp=function(){
   const key=S?.alive&&({'-3':'ford','1':'valley'})[curYear()];
   if(key&&!modalOn&&!CRISIS.active()&&CRISIS.plan()?.def.id===key){
     CRISIS.start(key);if(!HEADLESS)render();return;
   }
   if(['ford','valley'].includes(S?.crisis?.active?.id))return;
   return age.apply(this,arguments);
 };
 window.ShinobiLife.ageUp=ageUp;
 const news=erNewsYear;
 erNewsYear=function(y){
   if(!S)return news(y);
   if(y===1){
     const record=S.crisis?.past?.valley;
     if(record)return record.title;
     if(WLEDGER.isDead('char_madara_uchiha',1)||WLEDGER.isDead('char_hashirama_senju',1))return null;
     if(valleyPeace())return 'The two patrols meet at the ford. Both return home before dark.';
     if(S.crisis?.active?.id==='valley'||CRISIS.plan()?.def.id==='valley')return 'At the falls, the last ferry breaks loose.';
   }
   if(y===-3&&(S.crisis?.past?.ford||S.crisis?.active?.id==='ford'||CRISIS.plan()?.def.id==='ford'))return null;
   if(y===-2){
     if(S.ford?.resolved)return S.ford.saved&&canonAlive(I,y)?fordDispatch():null;
     if(S.saved?.[I]!=null||WLEDGER.isDead(I,y)||WLEDGER.isDead(T,y))return null;
   }
   if(S.ford?.tobiramaDead){
     if(y===11)return 'The clans lend their training yards to the first Academy classes.';
     if(y===26)return 'The council meets to settle the succession without Tobirama.';
     if(y===28)return 'The founding clans debate who will police the village.';
     if(y===32)return null;
   }
   return news(y);
 };
 // Personal objectives exist only in the matching life. A saved crisis keeps progress by route ID.
 function family(event,pair,title,opening,lines,choices,can){
   const def=CRISIS.defs[event],intro=def.intro,resolve=def.resolve;
   const belongs=X=>S.cc?.pair===pair&&(!can||can(X));
   def.intro=function(X){return (belongs(X)?[opening,uchihaDoor(event)].filter(Boolean).join(' ')+'\n\n':'')+intro.call(this,X);};
   def.routes.unshift({id:'home_'+pair,i:'🏮',t:title,at:'*',place:'Family story',from:0,to:Math.min(5,def.len),family:belongs,
     stages:[{x:lines,ch:choices.map(([id,t,stat,delta,text,after,needs])=>({
       id,t,why:needs?()=>CCHILD.is(needs)?'':'Requires an earlier family choice':undefined,
       ok(X){X.add(stat,delta);X.pts(3);X.f.homeChoice={id,after,pair};return text;}
     }))}]});
   def.resolve=function(X){
     const result=resolve.call(this,X),pick=X.f.homeChoice;
     if(pick?.pair===pair){
       WLEDGER.setFlag('family.'+pair+'.'+event,pick.id);
       result.text.push(pick.after);
     }
     return result;
   };
 }
 family('ford','madara','Find the red gate','The alarm reaches your house first. It is your uncle on the river, and your father’s men are waiting for an order.',
   'Someone has left the old measuring stick across the latch. A wet banner hangs from each end.',[
     ['pair','Hoist both banners, the way you and Yura used to','signal',60,'Every lookout sees two children tall. The warning races upriver.','The measuring stick has a new notch, level with the flood.','pair'],
     ['gate','Open the yard to the stretcher teams','chance',15,'The bearers cut through your home and reach the bank before the next volley.','There are muddy footprints all the way to the hearth.']
   ],X=>!X.f.safe&&!X.f.fell&&!X.f.left);
 family('decoy','tobirama','Count your father in','The roster is in Dad’s precise hand. He has numbered every place except his own.',
   'Someone has crossed out the last place in the boat. Even under the ink you know his handwriting.',[
     ['map','Float the waxed map down to the scouts','lead',24,'The map unfolds on the water. Three lanterns turn downstream.','A waterline runs through the map. The last place in the boat has a number now.','map'],
     ['rope','Pass the towrope from hand to hand','squad',14,'You make every person answer to their own name.','When you untie the rope, you count the knots again.']
   ],X=>X.up(T));
 family('decoy','hashirama_mito','Use the old family house','Your uncle has taken the delegation out. A key from the first street is still on the hook.',
   'The shutter sticks. Your father built the frame before the road had a name.',[
     ['key','Open the old riverside passage with your first key','lead',22,'The red string comes away in your hand. The door swings open.','Someone has tied a fresh string through the key.','key'],
     ['window','Light a lamp in every upstairs window','squad',12,'One by one the returning scouts find the road.','The last window burns until dawn.']
   ],X=>X.up(T));
 family('massacre','fugaku_mikoto','Go in through the kitchen','The last house on the patrol map is yours. You know which floorboard to step over.',
   'Two dinner bowls sit on the counter. Through the wall you hear the children next door holding their breath.',[
     ['alley','Lead the children along your practice route','safe',23,'They move in pairs. Nobody needs to ask where the turn is.','A little hand has drawn the escape route in flour on the counter.','alleys'],
     ['bowls','Set a place for each elder still willing to listen','wait',14,'One man takes off his sandals. The others have to wait.','There are more bowls to wash than there were at supper.']
   ],X=>X.up('char_fugaku_uchiha')||X.up('char_mikoto_uchiha'));
 family('cliff','fugaku_mikoto','Trace your brother’s route','Itachi’s sandals are gone. The back gate is resting on its latch.',
   'A boy in a borrowed mask asks which way your brother went.',[
     ['cover','Point him toward the empty training field','net',-14,'You wait until the mask is over the wall before following the wet prints.','The borrowed mask turns up in the training field.'],
     ['call','Whistle the tune you use to call Itachi home','held',14,'A whistle comes back through the trees. The last note trembles.','By dawn you know exactly how far a whistle carries.']
   ],X=>X.up('char_itachi_uchiha'));
 family('pain','minato_kushina','Open the Fourth’s shelter','The first alarm is the same note you heard the night the fox broke free.',
   'The old shelter has two doors. Someone has painted over the spiral, but you can feel it under your thumb.',[
     ['west','Pull the west door open for the hospital carts','safe',16,'The smallest cart gets through with an inch to spare.','A strip of bandage still flutters from the west door.'],
     ['east','Lead the search party away from the shelter','knows',-12,'You leave a trail to the empty eastern exit.','There are six sets of tracks at the east exit. None lead inside.']
   ]);
})();

// Bring older campaign promises into the same battle without resolving it early.
(function(){
 const def=CRISIS.defs.ford,begin=def.begin,I='char_izuna_uchiha';
 def.begin=function(X){
   const f=S.en?.f||{},river=S.tw?.rv;
   if(S.ledger?.flags?.['story.canon-izuna_uchiha.bridge']||f['madara_falcon.warned']!=null||f['madara_falcon.nobody']!=null||river?.pact>0)
     (S.ford??={}).warning=true;
   begin.call(this,X);
 };
 function eligible(){
   return S?.alive&&S.ford?.saved&&S.age>=6&&!S.crisis?.active&&WLEDGER.actorStatus(I).available&&
     (S.cc?.pair==='izuna'||S.cc?.pair==='madara'||tcBond(I)>=40);
 }
 if(!HEADLESS){
   const apply=mnApply;
   mnApply=function(){
     apply.apply(this,arguments);
     if(tab!=='clan'||!eligible()||!$('main')||$('main').querySelector('[data-ford-lesson]'))return;
     $('main').insertAdjacentHTML('afterbegin','<button class="btn" data-ford-lesson>Train with Izuna · '+esc(duBlock(I)?'Jutsu':'Crossed Flames')+'</button>');
   };
   document.addEventListener('click',e=>{
     if(!e.target.closest?.('[data-ford-lesson]')||modalOn||!eligible())return;
     const opts=[{text:'Ask for a lesson',fn:()=>tcMenu(I)}];
     if(!duBlock(I))opts.unshift({text:'Practise Crossed Flames',fn:()=>duTrain(I)});
     queueModal({title:'The river school',text:fordDispatch()+' “Come on. Show me where you’d put your feet.”',choices:opts.concat([{text:'Leave'}])});
   });
 }
})();
