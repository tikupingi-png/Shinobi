// Alternate book, attached to Itachi's existing journal entry. Personal pages
// stay in quests. The decision, testimony and the single Root night are world history.
var Crow=window.Crow=(function(){
  const I='char_itachi_uchiha',DAN='char_danzo_shimura',SH='char_shisui_uchiha',V='village_konoha',NIGHT='crow_root';
  const flag=k=>S.ledger?.flags?.['crow.'+k],set=(k,v)=>WLEDGER.setFlag('crow.'+k,v);
  const pages=()=>window._QUESTS_API.ensure(S).crow||=[];
  const up=id=>WLEDGER.actorStatus(id).available;
  const titles=['Two Children, One Roof','The Mask','Orders Without Signatures','The Fourth Name','Someone Is Listening','Your Brother’s Command','The Witnesses','A Door Left Open','The Night Root Moved','The Hat'];
  const command=()=>S.sim?.post?.[V]?.anbu_cmdr?.i===I;
  function lock(n){
    if(n===10)return 'Complete';
    if(CRISIS.active())return 'Finish the current crisis first.';
    if(n<=8&&(CRISIS.past(NIGHT)||flag('outcome')))return 'This night is already in the village chronicle.';
    if(!S.alive||S.canonId===I||S.village!==V||S.rogue?.active)return 'For Leaf shinobi serving alongside Itachi.';
    const status=WLEDGER.actorStatus(I);
    if(!status.available)return 'Itachi is '+status.state+'.';
    if(S.age<6||curYear()<67)return 'From age six and Year 67.';
    if(spExiled(I)||S.ledger?.flags?.['massacre.in_hiding']||(curYear()>=70&&uchihaHome(I,curYear())!==true))return 'Requires Itachi to remain in Leaf service or clear his name.';
    const year=n>=9?77:n>=5?74:n>=2?71:n===1?68:67;
    if(curYear()<year)return 'Returns in Year '+year+(n===2?' if Itachi stays loyal.':'.');
    return '';
  }
  function panel(journal=false){
    if(!S||!window._QUESTS_API||(!journal&&(!uchihaKin()&&!S.npc?.[I]?.met||S.village!==V)))return '';
    const p=pages(),n=p.length,why=lock(n);
    return '<div class="card"><b>The Loyal Crow · '+n+'/10</b><div class="small">Itachi Uchiha · '+(flag('evidence')||0)+' pieces of evidence</div>'+
      (n?'<details><summary>Read earlier choices</summary>'+p.map((a,i)=>'<p><b>'+esc(titles[i])+' · '+a.year+'</b><br>'+esc(a.summary)+'</p>').join('')+'</details>':'')+
      (why?'<div class="small">'+esc(why)+'</div>':'<button class="btn" data-crow>'+esc(titles[n])+'</button>')+'</div>';
  }
  function write(id,summary){
    pages().push({id,summary,year:curYear()});
    if(pages().length!==9)log('The Loyal Crow · '+summary,'info');
  }
  function scene(n){
    const p=pages(),kin=uchihaKin(),friend=(S.npc?.[I]?.rel||0)>=40;
    const voice=uchihaLine({
      oldest:'“You used to check all our knots before we climbed up here. Who checked yours?”',
      itachiTwin:'“They still mark our heights on the same board.” He puts his thumb on the lower cut. “That one’s yours.” It isn’t.',
      older:'“You always got the window. I could see the street in the back of your spoon.”',
      sasukeTwin:'“Which of you two taught the other to climb the downpipe?” He waits. “Right. Same answer Sasuke used to give.”',
      younger:'He hooks his heel behind yours so you can lean over the eaves. “I’ve got you.”'
    })||(friend?'He slides half his lunch across the ridge tile. By now he knows which half you like.':'Two children run across the tiles below. Itachi lifts a loose nail out of their way. “Ever pulled one of those out of a foot?”');
    const accepted=flag('anbu')==='accept'||Growth.read(I).commandYear!=null,proof=flag('evidence')||0;
    switch(n){
      case 0:return [voice+'\n\nFrom the roof you can see both gates. A team has just come home. Three are walking. The fourth hangs between two of them. “When I lead one,” Itachi says, “what do you want me to bring back?”',
        ['home','Everyone you took out','He counts the four heads again. “Even if we come back empty-handed.”'],
        ['truth','The truth about what happened','Itachi waits for the stretcher to pass. “Then ask me twice. Especially when I say it went well.”']];
      case 1:return [accepted?'Itachi wraps the ANBU mask in an old sleeve. The nose sticks out. “I said yes. The first man who saw me in it knew me by my walk.”':'The cord is still knotted the way it came. “I sent it back,” Itachi says. “There’s a watch outside the walls that takes its orders in daylight.”',
        ['sign','Agree on a distress signal','Two taps on wood mean someone is listening. Three mean you can talk.'],
        ['trail','Walk his way home together','You find the missing rung on the back of the bathhouse before either of you puts weight on it.']];
      case 2:return [(S.ledger?.flags?.['uchiha.itachi']==='cleared'?'“They got my name wrong once already.” Itachi lays the order flat. ':'Itachi lays two orders flat. ')+(p[0].id==='truth'?'You ask him twice. The second time he admits he knows the hand. ':'One patrol has been sent to two places. ')+'Both slips still smell of clove oil. Only Root treats its paper against the damp below the canal.',
        ['wax','Lift the impression from the sheet underneath','The blunt end of a brush brings up a dispatch number.',1],
        ['runner','Get the runner off the road','The runner sleeps behind the kiln. He leaves you the key to its yard.']];
      case 3:return ['Three masks hang over the changing bench. A fourth peg is clean in the middle of a row of dusty ones. “Reed,” says Itachi. “She cuts the strings short. Look under the bench.”',
        ['match','Compare the cut strings with the duty roll','A fourth pay packet went out on the day the squad supposedly stayed home.',1],
        ['double','Hang a spare mask and take her place','The watchers follow you all the way to the fish market. Reed gets a clean hour.']];
      case 4:return [(p[1].id==='sign'?'Two taps. You stop just short of saying her name.':'You feel for the missing rung and hear breathing below it.')+' Reed holds a wet finger to the wall. A draught bends the flame of her lamp. There’s a man in the next room with his ear to the pipe.',
        ['quiet','Run the bath and slip Reed out','The pipes knock until dawn. Reed shows you the dry way under the canal.'],
        ['listen','Let him hear a false rendezvous','The men who come to the empty room wear Root’s short blades. You take a rubbing of the orders they leave behind.',1]];
      case 5:{
        const r=Growth.read(I),jobs=(r.missions||0)+(r.solo||0);
        return [(command()?'Itachi sets the commander’s mask on its chin.':accepted?'Itachi is still working his way through the ranks.':'Itachi comes in wearing his ordinary patrol jacket.')+' “I’ve been out on '+jobs+' assignments. The worst part is telling somebody to stay behind.” '+(kin?'Your brother':'He')+' draws a line across the wet floor. “Which side do you want?”',
          ['guard','Stay with Reed','He puts you on the canal steps with a dry cloak and a second pair of sandals.'],
          ['gate','Watch the messengers','You catch a relay at the sluice. A seal under the flap ties it to the old dispatch room.',1]];
      }
      case 6:return [(up(SH)?'Shisui checks the street before the two ANBU lift their masks.':'Itachi checks the street twice before the two ANBU lift their masks.')+' Reed’s partner has a groove across his cheek from the cord. “If we give you our names, where do our children sleep tonight?”',
        ['beds','Move both households before dusk','The children go first, one on each end of a laundry cart.'],
        ['swear','Take sworn testimony before the court shuts','Both witnesses press their thumbs into the wax. Anyone with a key to the court can now find them.',1]];
      case 7:return [(up(DAN)?'Danzō still has men inside the court.':'The men who served under Danzō still have keys to the court.')+' Reed props the service door open with her shoe. Outside, a printer waits with his hands in his coat. You have '+proof+' pieces of evidence. Three will support a public case.\n\n“Give him the names,” she says, “and somebody had better walk us home.”',
        ['public','Publish the names · witnesses may die','The first sheets are up before the ink dries. Root moves on the canal.'],
        ['protect','Keep the names sealed · leave Root’s patrons untouched','You turn the printer away. A boat waits under the canal stairs.']];
      case 9:return [(flag('suspended')?'Itachi brings his suspension notice. '+(proof>=3?'You have enough evidence to challenge it.':'The court needs three pieces of proof to lift it.'):command()?'Itachi takes off the commander’s mask and rubs the dent it leaves on his nose.':'Itachi comes straight from the watch.')+' “One day they’ll ask who should wear the hat. I’d like to hear your answer before they do.”\n\nThe council votes only when a seat opens. Service and command still have to be earned.',
        ['back','Back him when he qualifies','You promise to speak for him. “Tell them about the canal too,” he says.'],
        ['compete','Tell him you intend to run too','“Good.” He draws two circles on the floorboards. “I’m taking the east gate.”'],
        ['free','Keep your vote open','He nods. “Then I’ll have to come back and ask again.”']];
    }
  }
  function choose(n,id){
    if(n!==pages().length||lock(n))return false;
    if(n===8){
      tab='life';if(!HEADLESS)setTab();
      const started=CRISIS.start(NIGHT,true);
      if(!HEADLESS)render();
      return started;
    }
    if(n===1&&!Letters.decision()){
      if(Growth.read(I).commandYear==null)return false;
    }
    const option=scene(n).slice(1).find(o=>o[0]===id);
    if(!option)return false;
    if(n===1&&!Letters.decision())set('anbu','accept');
    let summary=option[2];
    if(option[3])set('evidence',(flag('evidence')||0)+option[3]);
    if(n===5&&flag('anbu')==='accept'&&!S.sim?.post?.[V]?.anbu_cmdr&&Growth.eligible(I,'anbu_cmdr',curYear())&&NPCSIM.appoint(V,'anbu_cmdr',I)){
      Growth.read(I).commandYear=curYear();
      summary+=' Itachi earns the vacant ANBU command.';
    }
    if(n===9){
      set('support',id);
      if(flag('suspended')&&flag('evidence')>=3){set('suspended',false);summary+=' The court lifts his suspension. His old post is not guaranteed.';}
    }
    WLEDGER.relate(I,{friendship:id==='back'?5:id==='compete'?-1:1,trust:2},summary);
    write(id,summary);save();return true;
  }
  function open(){
    const n=pages().length;
    if(lock(n))return;
    if(n===1&&!Letters.decision()&&Growth.read(I).commandYear==null){Letters.offer();Letters.open();return;}
    if(n===8){choose(n,'night');return;}
    const [text,...options]=scene(n);
    queueModal({title:titles[n],tag:'The Loyal Crow · '+(n+1)+'/10',text,choices:options.map(([id,text])=>({text,fn(){
      if(choose(n,id))queueModal({title:titles[n],text:pages()[n].summary,choices:[...(!lock(n+1)?[{text:titles[n+1],fn:open}]:[]),{text:'Return'}]});
    }})).concat({text:'Leave for now'})});
  }
  if(!HEADLESS)document.addEventListener('click',e=>{
    if(!e.target.closest?.('[data-crow]'))return;
    if(modalOn)$('q-close')?.click();
    open();
  });
  function fight(id,t,x,name,lv,win,why){
    return {id,i:'⚔️',at:'*',t,place:t,from:0,to:5,why,stages:[{x,ch:[{
      id:'fight',t:'Engage · '+name,fight:{name,lv,tier:lv>=40?'A':'B',title:t},
      ok(X){X.pts(4);return win(X);},
      bad(X){X.f.end='failed';return 'A blade catches your sleeve and pins it to the wall. You cut yourself free and fall back.';}
    }]}]};
  }
  const afterGate=X=>X.f.gate?'':'Get past the sluice guard first.';
  CRISIS.register({
    id:NIGHT,dyn:true,village:V,title:titles[8],logStart:'A chain rattles under the canal bridge. Root is closing the sluice.',len:5,check:()=>null,
    intro:()=> 'Break through the sluice and stop the captain before the water rises. A third squad has found Reed. You can turn aside to help her or trust the rear guard. Get her escort to 100% before confronting the captain to guarantee safe passage.',
    phases:[{from:0,n:'Low water',x:'Break the cordon at the sluice.'},{from:1,n:'The towpath',x:'Cover Reed or press on to the captain.'},{from:3,n:'High water',x:'Get out before the arch fills.'}],
    clock:t=>'02:'+String(t*5).padStart(2,'0'),meters:{safe:{n:'Witness escort',v:0,good:1}},
    actors:[{id:I,n:'Itachi',doing:X=>X.f.gate?'Holding the stairs':'Cutting the chain'},{id:SH,n:'Shisui',doing:()=>'Watching the far bank'}],
    begin(X){
      const ids=pages().map(a=>a.id);
      X.f.public=ids.includes('public');
      X.add('safe',(X.f.public?0:60)+['beds','quiet','guard','runner','double'].filter(k=>ids.includes(k)).length*15);
      X.say(X.f.public?'A man on the roof calls Reed by her real name.':'Under the bridge the boatman has wrapped his oars in cloth.');
    },
    tick(t,X){
      if(X.f.end)return;
      if(t===0&&X.up(I)){
        const covers=command()||pages()[5]?.id==='guard'||X.bond(I)>=40;
        X.add('safe',covers?35:15);
        X.say(covers?'Itachi splits the pursuit. Half the squad follows a crow clone into the yard.':'Itachi cuts a chain. A boat slips under the grating.');
      }
      if(t===1&&X.up(SH)){X.add('safe',30);X.say('Shisui takes the archer on the far bank before he can loose a second shot.');}
      if(t===2&&!X.f.escort&&X.up(I)){X.hurtActor(I,'Itachi catches a blade across the forearm covering the stairs.');X.add('safe',10);}
    },
    over:X=>!!X.f.end,
    routes:[
      fight('sluice','Break the cordon','A guard winds the chain round his wrist. The gap below the grate is down to a handspan.','Root chain guard',31,X=>{X.f.gate=1;return 'You jam his blade into the winch. The grate holds.';}),
      fight('escort','Turn back for Reed','A tracker runs along the brickwork above the boat. Reed has nowhere to duck.','Root tracker',38,X=>{X.f.escort=1;X.add('safe',100);return 'The tracker goes into the canal. You walk both witnesses past the last lamp.';},afterGate),
      fight('captain','Stop the captain','Taking the captain ends the night. Anyone still on the towpath will have to make it out alone.','Root canal captain',44,X=>{X.f.end='won';return 'The captain drops the torch. You stamp it out before the floor catches.';},afterGate),
      {id:'withdraw',i:'↩',at:'*',t:'Retreat',place:'Back steps',from:0,to:5,stages:[{x:'Abandon the case. Witnesses named in public are still at risk.',ch:[{id:'leave',t:'Order a withdrawal',ok(X){X.f.end='retreat';return 'Three short whistles. The rear guard breaks away.';}}]}]}
    ],
    resolve(X){
      const won=X.f.end==='won',safe=X.m.safe>=100||!X.f.public;
      let id=won?'protected':X.f.end||'retreat';
      if(won&&X.f.public){
        if(['dead','captive'].includes(WLEDGER.actorStatus(DAN).state))id='removed';
        else if(!up(DAN))id='failed';
        else if(flag('evidence')>=3){
          id='exposed';
          WLEDGER.setStatus(DAN,'captive',{why:'Held for trial on the canal testimony'});
          if(S.arc?.f)delete S.arc.f.root;
        }else id='failed';
      }
      const lost=id==='failed'&&flag('anbu')==='accept';
      if(lost&&command())delete S.sim.post[V].anbu_cmdr;
      set('suspended',lost);set('outcome',id);set('reed',safe?'escaped':'dead');
      if(!safe)WLEDGER.recordDeath('crow_reed',{name:'Reed',year:X.year,cause:'Caught on the towpath by Root',source:'crisis'});
      const result={
        exposed:'The court takes Danzō into custody. The masks come off at the door.',
        removed:'The court opens Root’s archives. Danzō is beyond its reach.',
        protected:'The names stay sealed. The court has nobody to call.',
        failed:won?'The court rejects the incomplete case.':'Root burns the dispatch room before dawn.',
        retreat:'The last boat leaves without the dispatches. The case stalls.'
      }[id];
      const summary=result+(safe?' Both witnesses escape.':' Reed dies on the towpath. Her partner escapes.')+(lost?' Itachi is suspended from ANBU.':'');
      write(id,summary);
      return {id,title:titles[8],text:[summary]};
    }
  });
  return {panel,open,choose};
})();
