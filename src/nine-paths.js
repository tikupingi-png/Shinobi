var NINE=(function(){
  'use strict';
  var B=BEAST, tales=Object.assign({},WEST_TALES,EAST_TALES);
  // location, recurring sign, technique, drill, control interval, combat effect
  var arts={
    shukaku:['A watchtower over white dunes','sand inside a closed pillowcase','Sleep watch','Set a watch before sleep. Too little rest feeds the nightmare. Too much leaves the gate unguarded.',3,5,'A sand guard absorbs the first blows.'],
    matatabi:['A kiln under blue lanterns','a blue paw print on cold iron','Blue flame','Heat the wick without burning the paper lantern.',6,7,'Blue fire strengthens your opening attacks.'],
    isobu:['A pier under still water','wet footprints under a dry roof','Shell guard','Close the shell just as the wave reaches the pier.',7,9,'The shell stays up for four rounds.'],
    songoku:['A bridge over a hot quarry','a stone that stays warm overnight','Lava flow','Match the pulse of the vent. Leave room for the rock to cool.',4,6,'Lava chakra breaks through enemy guard.'],
    kokuo:['A station lost in steam','the whistle of a kettle without a fire','Steam pressure','Vent before the pressure breaks the cup.',5,7,'Steam powers a heavy opening strike.'],
    saiken:['A greenhouse after rain','a perfect circle eaten through a window','Acid dilution','Dissolve rust while leaving the steel intact.',2,4,'The corrosive mist thins enemy shields.'],
    chomei:['A roof high above the festival','a patch of glitter on the ceiling','Wing lift','Catch the updraft with a short burst. Leave enough chakra to land.',3,6,'Flight improves evasion.'],
    gyuki:['A ferry on a mountain lake','eight knocks, the last just late','Eight-beat rhythm','Answer just after the seventh beat.',8,9,'A second pulse restores chakra when you fall behind.'],
    kurama:['The flooded corridor','a ripple','Twin pulses','Hold the cloak steady between two heartbeats.',5,6,'A steady cloak improves regeneration.']
  };
  function modes(a,b,c,d){return {cold:a,warm:b||a,war:c||a,dark:d||a,partner:b||a};}
  function register(k){
    var a=arts[k],D=BJ_D[k],i=D.e;
    var lines=modes(['“Who gave you the right to open this door?”'],['“Stay a moment. Tell me what you saw outside.”'],['“Do you count the locks before you go to bed?”'],['A sound comes from the far side of the wall.']);
    lines.partner=['“I saved you a place.” You sit together in silence.','You take turns remembering '+a[1]+'.'];
    lines.cold.push('You find '+a[1]+'. “You noticed.”');
    lines.warm.push('“Again?” It means '+a[2].toLowerCase()+'. You practice until you both get it right.');
    var inner={fall:modes([a[0]+'. You feel the ground tip.'],null,null,['Your own voice calls from very far away.']),
      argueY:modes(['“A moment. I will listen.”']),argueN:modes(['You cannot hear yourself over the roar.']),
      holdY:modes(['Your hand finds the seal. The shaking eases.']),holdN:modes(['Your fingers slip off the seal.']),
      deal:modes(['“You owe me one.” The pressure eases.']),out:modes(['You step aside. Something rushes out.']),
      callP:['{n} calls you back.'],callM:['You remember {P} waiting for you.'],callN:['You remember the way home.'],
      outGood:['Outside, your hand stops shaking.'],outBad:['A shock wave cuts across the ground.'],
      back:modes('Your fingers answer you again.'),cost:modes('You come back gasping, your muscles aching.'),lost:modes('When you wake, you cannot remember the last minute.')};
    B.define(k,{order:tales[k].map((_,n)=>'c'+(n+1)),heir:['h1','c8','c9','c10'],fork:'c7',naming:'c5',
      pow:['',a[6],'A first cloak gathers around you.',BJ_T['tq_jin_'+k][0]+' and the second cloak.','Shape part of the beast.','Take the full form.','Focus a Tailed Beast Bomb.'],
      place:modes(a[0]+'. The latch is stiff.',a[0]+'. There is room for you now.',a[0]+'. The lock rattles.','You dream of '+a[1]+'.'),
      mood:modes('You still keep your distance.','It meets you halfway.','The seal is all that holds you together.'),talk:lines,inner:inner,warYear:['The seal rattles every night. You wake thinking of '+a[1]+'.']});
    function scene(kind,id,t,d,b,opt){B.add(k,kind,id,Object.assign({t:t,d:d,p:a[0],i:i,b:'# start\n'+b},opt));}
    ['A strange morning','The same dream','A visitor at night'].forEach(function(t,n){
      scene('clue','hint'+n,t,'Something is out of place.',[
        'On waking you find '+a[1]+'. You wipe it away. It comes back.',
        'You have sketched '+a[1]+' in your sleep. The ink is still wet.',
        'Someone has come to inspect the marks. They stop talking when you sit up.'
      ][n]+'\n> Keep a record => You hide the page in a book. -> end ; tr+2\n> Show someone => They recognize it. They won’t tell you how. -> end ; tr+1',{i:'❔',p:'Home',a:[3,14],pr:4-n});
    });
    scene('find','discovery','Behind the seal','The secret has a voice.','You press your palm against the mark. '+a[0]+'. Something enormous stirs. “So you finally came looking.” You recognize '+a[1]+'.\n> Ask who is there => “They call me the '+D.n+'. You and I share a heartbeat.” -> end ; know:found ; tr+5\n> Reach for the lock => The seal names the '+D.n+'. You pull back just in time. -> end ; know:found ; ch+1',{i:'🔑',p:'Behind your eyes',a:[5,200]});
    tales[k].forEach(function(row,n){
      var j=n+1,b=row[1],pw=[0,1,2,0,3,0,4,5,6,0][n];
      if(j===4)b+='\n?old| The last person to stand here was {old}. You recognize the marks their hands left.';
      if(j===8)b+='\n?accord| You remember the trust you offered last time. This time it is returned.\n?command| The command you gave still hangs between you.\n?detour| Last time you found a third way. It waits to see what you will do now.';
      if(j===10)b+='\n?!b40| You need 40 bond to choose partnership. You can leave this conversation and train together first.';
      for(var c=0;c<3;c++){
        var tag=j===10?['end:partner','end:war','end:free'][c]:['tr+9','ch+2 ; tr-4 ; debt+1','tr+4'][c];
        if(j===5)tag+=' ; name';
        if(j===7)tag+=' ; keep:'+['accord','command','detour'][c];
        if(c===1&&j!==10&&pw&&pw<5)tag+=' ; pw:'+(pw+1);
        var label=row[2+c*2]+(j===10?[' · Partnership',' · Domination',' · Release'][c]:c===1?' · Force (−4 bond, +1 debt)':'');
        b+='\n> '+(j===10&&c===0?'?b40| ':'')+label+' => '+row[3+c*2]+' -> end ; '+tag+' ; log:'+row[2+c*2];
      }
      scene('ch','c'+j,row[0],row[1].split(/[.!?] /)[0],b,{a:[[5,6,8,10,11,12,13,15,16,17][n],200],pw:pw});
    });
    scene('ch','h1','The last voice','A familiar voice left a message.','“You have different footsteps from {from}.” The seal is still warm.\n> Ask about them => You talk until dawn. -> end ; tr+12 ; name\n> Set new rules => You make a careful list. -> end ; ch+1 ; name',{pw:3});
    scene('pass','pass','An offered hand','Ask your chosen successor.','You explain the cost and wait for an answer. “Only if I may change the rules.”\n> Agree and pass on the seal => You feel a last pulse against your hand. -> end ; end:heir\n> Keep it for now => You fold the paper away. -> end',{need:'canheir',a:[30,200]});
    scene('after','silence','The quiet morning','Something has changed.','You search for '+a[1]+'. You find only a memory.\n> Keep the memory => You draw it carefully. -> end');
    scene('hunt','warning','A second set of tracks','A patrol has gone missing.','The tracks break off at a tree. A red cloud is stitched into a scrap of black cloth. “They are looking for us.”\n> Tell your friends the route => Somebody will know where to look. -> end ; keep:watch\n> Practice an escape together => A signal passes between you. -> end ; tr+6',{yr:[77,77]});
    scene('hunt','ambush','The extraction team','Two cloaks in the rain.','{h1} blocks the road. {h2} steps out behind you. You feel the seal pull tight. Defeat risks extraction.\n> Challenge {h1} => You rush the roadblock. -> safe / caught ; fight:@h1\n> Turn on {h2} => You turn before the trap closes. -> safe / caught ; fight:@h2\n> ?watch| Follow the patrol route => Your friends cut off pursuit. -> end ; tr+3\n# safe\nYou make the trees before the other hunter can react.\n> Run => You escape together. -> end ; tr+5\n# caught\nYou wake on cold stone. The seal is coming apart.\n> Call for help => You feel a tug on the other side. -> end ; do:nineRescue',{yr:[78,79]});
    scene('world','other','The life you took','A former host has come to talk.','{old} watches you practice. “They used to send me on every dangerous assignment. Now they ask if I want to go.”\n> Offer to train together => You exchange signals and agree to keep in touch. -> end ; do:nineAlly ; tr+4\n> Keep your distance => The invitation is withdrawn. -> end ; do:nineRival',{need:'old',pr:10});
  }
  B.hook('nineRescue',function(e,C,c){var r=B.rescue(e);if(r.how==='friends')return r.p.name+' pulls you clear.';if(r.how==='beast')return 'Your beast resists the extraction.';c.end=r.how==='back'?'taken':'dead';return 'The seal breaks.';});
  function former(e,n){if(!e.old||!e.old.cid)return;var m=n>0?'You practiced together after the seal changed hands.':'You turned away after the transfer.';WLEDGER.relate("npc:"+e.old.cid,{friendship:n,trust:n},m);e.formerBond=n;return m;}
  B.hook('nineAlly',e=>former(e,12));B.hook('nineRival',e=>former(e,-6));
  Object.keys(tales).forEach(register);
  return {arts:arts,tales:tales};
})();
(function(){
 var B=BEAST;
 function panel(){
   var e=B.state();
   if(!B.known()||!e)return '<div class="card"><h3>Tailed beasts</h3><div class="muted">Follow reports about the nine beasts and their hosts.</div><button class="btn" data-nine="world">Open the beast register</button></div>';
   var a=NINE.arts[e.k],c=B.card(),j=S.jin,stage=e.end==='partner'?'Partners':B.atWar()?'In conflict':e.ch+' / '+e.list.length+' chapters';
   return '<div class="card"><h3>'+BJ_D[e.k].e+' '+esc(B.name())+'</h3><b>'+stage+'</b>'+bar('Bond',j.bond,'#cf8036')+bar('Control',Math.round(e.pw/6*100),'#437ca5')+
    '<div class="muted">'+esc(e.pw?B.PW[e.pw]:'Your first power is still sealed')+' · '+e.fw+' force · '+e.debt+' debts</div>'+
    (c?'<button class="btn pri" data-nine="next">▶ '+esc(c.t)+'</button>':'<p>'+esc(B.why())+'</p>')+
    '<button class="btn" data-nine="story">Bond, forms &amp; story</button><button class="btn" data-nine="world">All nine beasts</button></div>'+
    '<div class="card"><h3>'+esc(a[2])+'</h3><p>'+esc(a[3])+'</p><div class="muted">'+esc(a[6])+' · '+(e.ready?'Ready for the next battle · ':'')+(e.practices||0)+' successful drills</div><button class="btn" data-nine="train" '+(e.practiceYear===curYear()?'disabled':'')+'>'+(e.practiceYear===curYear()?'Trained this year':'Practice together · 1 training')+'</button></div>';
 }
 function drill(k,seed){
   var n=seed%3+1;
   switch(k){
    case 'shukaku':return ['Your squad can cover '+n+' hours. Take enough watch shifts to cover six hours in total, but leave at least four of your ten hours for sleep.','Watch shifts',v=>v+n>=6&&v<=6,'Split the night between watch and rest.'];
    case 'matatabi':return ['The wick needs 7 units of heat. Wind steals '+n+' and the lantern catches fire above 8.','Flame intensity',v=>v-n>=7&&v-n<=8,'Add the heat lost to the wind.'];
    case 'isobu':return ['A swell breaks on beat '+(n+6)+'. It takes two beats to close your shell. Hold it closed for no more than one beat before impact.','Begin closing on beat',v=>v+2<=n+6&&v+3>=n+6,'Start closing two or three beats before impact.'];
    case 'songoku':return ['The channel has '+(n+1)+' cool stones. Heat each with two units of lava. A single extra unit will spill over the bank.','Lava units',v=>v===2*(n+1),'Use two units per stone.'];
    case 'kokuo':return ['The boiler reads '+(n+8)+'. Release enough steam to leave 5 to 7 units for the jump.','Pressure to vent',v=>n+8-v>=5&&n+8-v<=7,'Subtract the pressure you vent from the starting reading.'];
    case 'saiken':return ['You have '+n+' drops of acid. Add two to three drops of water per drop of acid to keep the blade intact.','Water drops',v=>v>=2*n&&v<=3*n,'Too little water eats the steel. Too much leaves rust.'];
    case 'chomei':return ['You have ten chakra. The rising air gives '+n+' units of lift. Reach six lift and save at least five chakra for the landing.','Chakra to spend',v=>v+n>=6&&v<=5,'Use the updraft to save chakra.'];
    case 'gyuki':return ['The drummer has played '+(n+2)+' beats of an eight-beat measure. Tap out the rest, including the late beat.','Beats to play',v=>v+n+2===8,'Count up to eight, including the last beat.'];
    default:return ['One claim is false. “The pulse is even. It is '+(2*n)+'. It is above nine.” Match the pulse.','Chakra pulse',v=>v===2*n,'The last claim was the lie.'];
   }
 }
 function practice(){
   var e=B.state();if(!e||!B.known()||e.practiceYear===curYear()||S.crisis?.active)return toast('Finish your current scene first.');
   var a=NINE.arts[e.k],task=drill(e.k,EPISODE.hash(S.name+e.k+curYear()));
   queueModal({title:a[2],text:a[3]+'\n\n'+task[0]+' You have one attempt this year.',html:'<label for="nine-input">'+task[1]+'</label> <output id="nine-value">5</output><input id="nine-input" type="range" min="0" max="10" value="5" style="width:100%" oninput="document.getElementById(\'nine-value\').textContent=this.value">',choices:[
    {text:'Practice · 1 training',fn:function(){
      if(B.state()!==e||e.practiceYear===curYear()||!useTrain())return;
      e.practiceYear=curYear();var total=Number($('nine-input').value),ok=task[2](total);
      var result='Result '+total+'. ';
      if(ok){e.practices=(e.practices||0)+1;B.bond(6);e.debt=Math.max(0,e.debt-1);
        result+='You move together. +6 bond. '+a[6];e.ready=1;
        var level=Math.min(5,1+Math.floor(e.ch/2),Math.floor(S.jin.bond/12));
        if(e.ch&&level>e.pw)result+=' '+B.power(level);
      }else{result+='The seal slips. '+task[3]+' +1 bond.';B.bond(1);}
      log(result,'info');queueModal({title:a[2],text:result,choices:[{text:'Back'}]});save();
    }},{text:'Later'}]});
 }
 var before=newCombat;
 newCombat=function(spec){
   var e=B.state();
   if(e&&spec.enemy?.cid&&(e.old?.cid===spec.enemy.cid||BJ_HOST[e.k].some(x=>x[2]===spec.enemy.cid))){
     spec=Object.assign({},spec,{enemy:Object.assign({},spec.enemy,{techs:(spec.enemy.techs||[]).filter(id=>!/^tq_(jin_|mode_bijuu|bijuu_)/.test(id))})});
   }
   var c=before.call(this,spec),p=c.p;
   if(e&&e.formerBond>0&&e.old&&spec.enemy?.cid===e.old.cid)c.log.push('You recognize the stance from your practice together.');
   if(e&&B.known()&&e.ready&&!spec.spar&&!spec.bj){
     e.ready=0;var k=e.k;
     if(k==='shukaku'||k==='isobu'){p.shield=(p.shield||0)+Math.round(p.maxhp*(k==='shukaku'?.14:.11));p.shT=4;}
     if(k==='matatabi')addMod(p,'atk',12,3,'Blue flame');
     if(k==='kokuo')addMod(p,'atk',24,1,'Steam pressure');
     if(k==='songoku'){c.e.guard=false;addMod(c.e,'def',-16,3,'Lava flow');}
     if(k==='saiken'){c.e.shield=0;addMod(c.e,'def',-8,5,'Acid mist');}
     if(k==='chomei')p.dodge=(p.dodge||0)+7;
     if(k==='gyuki')p.ninePulse=true;
     if(k==='kurama')p.regen=(p.regen||0)+.02;
     c.log.push(NINE.arts[k][2]+' · '+NINE.arts[k][6]);
   }
   return c;
 };
 combatAPI.newCombat=newCombat;
 var oldTurn=endTurn;endTurn=function(c,f,o){oldTurn.apply(this,arguments);if(f.ninePulse&&f.ch<f.maxch*.5){f.ninePulse=false;f.ch+=Math.floor(f.maxch*.18);c.log.push('The eighth beat restores chakra.');}};
 if(HEADLESS)return;
 var oldClan=mnClan;
 mnClan=function(){
   var active=MN.cg==='jin';if(active)MN.cg='clan';oldClan();
   if(active)MN.cg='jin';if(tab!=='blood')return;
   var m=$('main'),nav=m.querySelector('.mn-sub');if(!nav||nav.querySelector('[data-cg=jin]'))return;
   nav.style.gridTemplateColumns='repeat(3,minmax(0,1fr))';
   nav.insertAdjacentHTML('beforeend','<button data-cg="jin"><span>🐾</span>Jinchūriki</button>');
   var group=document.createElement('div');group.className='mn-grp';group.dataset.cg='jin';group.innerHTML=panel();m.appendChild(group);
   var btns=Array.from(nav.querySelectorAll('button[data-cg]'));
   function show(key){
     MN.cg=key;btns.forEach(b=>b.classList.toggle('on',b.dataset.cg===key));
     m.querySelectorAll('.mn-grp[data-cg]').forEach(g=>g.style.display=g.dataset.cg===key?'':'none');
   }
   btns.forEach(b=>{b.style.minWidth='0';b.style.paddingInline='2px';b.style.fontSize='clamp(11px,3.2vw,15px)';b.onclick=function(){show(b.dataset.cg);m.scrollTop=0;};});
   show(MN.cg||'clan');
 };
 var oldApply=mnApply;mnApply=function(){oldApply.apply(this,arguments);
   var m=$('main');if(!S||!S.alive||!m||tab!=='life'||!B.known()||S.crisis?.active||m.querySelector('[data-nine="shortcut"]'))return;
   m.insertAdjacentHTML('afterbegin','<button class="btn" data-nine="shortcut">🐾 Jinchūriki · '+esc(B.name())+' · Bond '+S.jin.bond+'/100</button>');
 };
 document.addEventListener('click',function(ev){var key=ev.target.closest?.('[data-nine]')?.dataset.nine;if(!key||modalOn||!S)return;
   if(key==='shortcut'){MN.cg='jin';tab='blood';setTab();render();$('main').scrollTop=0;}
   if(key==='world')bjScreen();if(key==='story')B.screen();if(key==='next')B.open();if(key==='train')practice();
 });
})();
