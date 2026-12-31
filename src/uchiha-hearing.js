// The same sealed dispatch and witness the player chose to protect in Year 70.
(function(){
  const IT='char_itachi_uchiha',SH='char_shisui_uchiha',FU='char_fugaku_uchiha';
  const flag=k=>S.ledger?.flags?.['uchiha.'+k];
  CRISIS.register({
    id:'hearing',year:71,village:'village_konoha',tells:'uchiha_hearing',visiting:()=>flag('itachi')==='framed',
    title:'The split in the seal',logStart:'The courier sends you a strip of burnt cloth. Today is Itachi’s hearing.',len:5,
    check(){return flag('itachi')==='framed'&&WLEDGER.actorStatus(IT).available?{run:1}:null;},
    intro(){return 'The accusation hangs outside the tribunal. Someone has pinned up the forged confession beside a drawing of Itachi. You have five moments to prove he refused the order. Find a witness, get independent evidence and bring both inside.\n\n'+uchihaLine({
      itachiTwin:'Your twin signed his name beside yours a thousand times. He never crossed that stroke.',
      sasukeTwin:!WLEDGER.actorStatus('char_sasuke_uchiha').available?'You trace the place your twin’s hand would rest beside yours.':'Your twin nudges your hand. “If they take our brother’s picture down, can we keep it?”',
      oldest:'When Itachi first learned to write, he copied your hand. Whoever wrote this copied neither of you.',
      older:!WLEDGER.actorStatus('char_sasuke_uchiha').available?'You fold the accusation down to a single name.':'Sasuke keeps trying to see over your shoulder. You fold the accusation so he can see his brother’s face.',
      younger:'You stand on tiptoe to reach the corner of your brother’s portrait.'
    });},
    words:{open:'Find the courier',aid:'Watch the door',aidLog:'Another witness is called. No one answers.',log:'Testimony'},
    phases:[{from:0,n:'Before the bell',x:'Two masked observers guard the public entrance.'},{from:3,n:'Final witnesses',x:'Present the proof before the fifth bell.'}],
    clock:t=>'10:'+String(t*10).padStart(2,'0'),meters:{proof:{n:'Case for the defence',v:0,good:1}},
    actors:[{id:IT,n:'Itachi',doing:()=> 'Waiting below the courthouse'}],
    begin(X){X.say(flag('seal')?'The split in the seal left a line in your wax.':'The courier remembers the drying yard. She has been looking for you.');},
    tick(t,X){if(t===3&&!X.f.end)X.say('One last moment to address the judges.');},over:X=>!!X.f.end,
    routes:[
      {id:'witness',i:'🧵',at:'*',t:'Protect the courier',place:'The back steps',from:0,to:4,stages:[{
        x:'The girl with the burn scar slips her hand into her sleeve. “I see those masks every time I go to market.”',ch:[
          {id:'cover',t:'Trade coats and lead the watchers away',ok(X){X.f.witness=1;X.add('proof',45);X.pts(3);return 'Two shadows follow you to the river. Under your coat she makes it safely inside.';}},
          {id:'shisui',who:SH,t:'Ask Shisui to escort her and testify',ok(X){X.f.witness=1;X.f.proof=1;X.add('proof',90);X.pts(5);return 'Shisui names all six men on the night watch. The girl names the seventh man, the one who called them off.';}}
        ]}]},
      {id:'proof',i:'🕯️',at:'*',t:'Prove the confession was forged',place:'The watch house',from:0,to:4,stages:[{
        x:'The confession bears a perfect seal. The captain sets a lamp beside a stack of night orders.',ch:[
          {id:'wax',t:'Fit the wax impression against the original',why:()=>flag('seal')?'':'You rescued the courier instead of taking the impression.',ok(X){X.f.proof=1;X.add('proof',45);X.pts(4);return 'A ridge of wax settles into the split. The confession was stamped before the seal broke, months before that night.';}},
          {id:'father',who:FU,t:'Ask Fugaku for his copy of the order',ok(X){X.f.proof=1;X.add('proof',45);X.pts(3);return 'Fugaku takes a watch slip out of his boot. “I have been walking on this thing for a year.”';}},
          {id:'archive',t:'Search the bundles by lamplight',ok(X){X.f.search=1;return 'You find a packet tied with a charred thread.';}}
        ]},{when:X=>X.f.search,x:'There are two slips under one knot.',ch:[{id:'match',t:'Match the torn edges',ok(X){X.f.proof=1;X.add('proof',45);X.pts(3);return 'The captain’s copy fits. The confession carries a seal that had already cracked.';}}]}]},
      {id:'bench',i:'⚖️',at:'*',t:'Address the judges',place:'The tribunal',from:0,to:5,stages:[{
        x:'The presiding judge offers to hear you behind the screen. The public benches are full.',ch:[
          {id:'present',t:'Call the witness and present the proof',why:X=>X.f.witness&&X.f.proof?'':'Secure the witness and independent evidence.',ok(X){X.f.end='cleared';X.add('proof',10);X.pts(6);return 'The court breaks the seal on the old orders. The crowd falls quiet as the courier speaks.';}},
          {id:'leave',t:'Withdraw and help Itachi escape · exile',ok(X){X.f.end='exiled';return 'You leave the back gate open. His sandals are gone by dusk.';}}
        ]}]}
    ],
    resolve(X){
      const cleared=X.f.end==='cleared'&&X.alive(IT),id=cleared?'cleared':'exiled';
      WLEDGER.setFlag('uchiha.itachi',id);
      if(cleared)WLEDGER.setFlag('massacre.in_hiding',false);
      return {id,title:cleared?'The charge is struck':'The warrant stands',text:[cleared?'The forged confession is torn from the wall. Itachi returns to Leaf duty. The courier brings him his first assignment. This time he opens it with her.':'The judges leave the forged confession on the wall. The Leaf still considers Itachi a missing-nin.']};
    }
  });
})();
