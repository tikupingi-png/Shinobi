/* A single contest. The ledger records the result, the elected head takes the real clan seat. */
(function(){
  'use strict';
  const clan='clan_uchiha',I='char_itachi_uchiha',B='char_sasuke_uchiha',F='char_fugaku_uchiha';
  const flag=k=>S.ledger?.flags?.['uchiha.'+k];
  const peace=()=>S.ledger?.flags?.['massacre.occurred']===false||
    (S.ledger?.flags?.['massacre.occurred']==null&&(S.arc?.f?.uchihaSafe||S.arc?.prev?.[70]||S.ledger?.flags?.['world.uchiha_accord']));
  const home=X=>X.up(I)&&(flag('itachi')?['loyal','cleared'].includes(flag('itachi')):!!peace());
  // An heir gets a new clan book, but living winners retain the seat.
  const incumbent=khHeadChar;
  khHeadChar=function(){
    if(S?.clan===clan&&!khIsHead()){
      const id=flag('head'),book=cbBook();
      if(id&&!book.cupSeen){
        book.cupSeen=true;
        if(id==='local'||CHAR[id]&&cbLiving(id))book.head=id;
      }
    }
    return incumbent.apply(this,arguments);
  };
  const family=()=>typeof uchihaLine==='function'?uchihaLine({
    itachiTwin:'Your twin’s name is still beside yours on the old height chart by the door.',
    sasukeTwin:'Your two first footprints are still pressed into the clay beside the ring.',
    oldest:'You used to knot the smaller belts before you tied your own. Today somebody has left yours tied for you.',
    older:'You recognise the little notch you cut in the post to mark your younger brother’s first reach.',
    younger:'They have finally taken the crate away. You can see over the rail on your own now.'
  }):'';
  const ready=()=>S.clan!==clan?'Only an Uchiha may enter.':S.age<16||S.level<15?'Entrants must be sixteen and level fifteen.':S.rogue?.active?'Return from exile first.':'';
  function check(){
    if(!peace()||flag('head')||S.clan===clan&&khIsHead())return null;
    return {run:1};
  }
  // Previous wounds already affect cbVitality. Keep absolute remaining HP and chakra
  // as ceilings during subsequent rounds, even after reopening a pending duel.
  const playing=()=>S?.crisis?.active?.id==='succession'&&S.crisis.active.pend?.r==='ring'?S.crisis.active.f:null;
  const start=newCombat,end=finish;
  newCombat=function(spec){
    const c=start.apply(this,arguments),f=playing();
    if(f&&f.hp!=null){
      c.p.hp=c.p.start=Math.max(1,Math.min(f.hp,c.p.hp));
      c.p.ch=Math.min(f.ch,c.p.ch);
    }
    return c;
  };
  finish=function(c,result){
    const f=playing();
    if(f&&c&&!c.over&&c.p){f.hp=c.p.hp;f.ch=c.p.ch;}
    return end.apply(this,arguments);
  };
  combatAPI.newCombat=newCombat;combatAPI.finish=finish;
  const bouts=[
    {id:'captain',name:'Uchiha patrol captain',tier:'A',lv:42,title:'First bell · The chalk line'},
    {id:'sasuke',name:'Sasuke Uchiha',tier:'S',lv:72,title:'Second bell · The blind side',cid:B},
    {id:'itachi',name:'Itachi Uchiha',tier:'S',lv:79,title:'Last bell · The returning blade',cid:I},
    {id:'elder',name:'Uchiha guard instructor',tier:'A',lv:51,title:'Last bell · The returning blade'}
  ];
  const withdraw={id:'bow',t:'Bow out and watch the final',final:true,ok:X=>{X.f.done=true;return 'You unfasten the red cord. The referee takes it in both hands.';}};
  function duel(i){
    const fight=bouts[i];
    return {id:fight.id,t:'Duel '+fight.name,fight,
      hide:X=>i===2?!home(X):i===3&&(home(X)||X.f.beatSasuke),
      ok:X=>{
        X.pts(4);
        if(i===1)X.f.beatSasuke=true;
        if(!i){if(X.f.read&&X.f.ch!=null)X.f.ch+=Math.round(playerFighter().maxch*.25);X.f.entered=true;return 'The captain’s heel crosses the chalk. Behind you, the judge sweeps the print away. You have one breath.';}
        if(i===1&&home(X))return 'Sasuke hits the sand, looks up and points past you. His brother is already at the line.';
        X.f.won=X.f.done=true;
        return 'The third judge raises your colour. Someone in the front row drops a cup.';
      },
      bad:X=>{X.f.done=true;X.f.lost=fight.cid||'local';return 'Your knee hits the sand. '+fight.name+' stays inside the line. The judge unties your cord.';}
    };
  }
  CRISIS.register({
    id:'succession',year:80,title:'The red cord',tag:'Uchiha succession · Time is frozen',village:'village_konoha',
    tells:'clan_uchiha',visiting:()=>S.clan===clan||flag('support')>0,check,len:6,
    met:'at the Uchiha succession tournament',clock:t=>'09:'+String(t*8).padStart(2,'0'),
    words:{open:'Step into the courtyard',aid:'Stay by the rail',aidLog:'The judge knots another red cord.',log:'At the ring'},
    intro:X=>[family(),X.up(F)?'Fugaku removes the key to the district hall from his belt. “I leave the chair today. Who takes the key?”':'The elders hang the key to the district hall above the chalk circle.',
      'The last fighter standing leads the clan. Two or three bouts, no fresh reserves between bells. You may help a contender or take the cord yourself.'].filter(Boolean).join('\n\n'),
    logStart:'The Uchiha open the district hall for the succession bouts.',
    phases:[{from:0,n:'Before the bell',x:'Study a rival’s footwork or enter the ring.'},{from:3,n:'The last names',x:'Finish your bouts before the final bell.'}],
    actors:[{id:B,n:'Sasuke',doing:X=>X.f.beatSasuke?'Watching from the rail':'Working the weak side of his stance'},
      {id:I,n:'Itachi',doing:X=>home(X)?'Winding white tape round his fingers':'Absent from the ring'},
      {id:F,n:'Fugaku',doing:()=>'Overseeing his last tournament as head'}],
    meters:{form:{n:'Sasuke’s preparation',good:1,v:0,hide:X=>!X.up(B)}},
    begin(X){X.m.form=clamp(20+7*(Number(flag('support'))||0),0,100);},
    tick(t,X){if(t===3)X.say('The judge bars the gate to new entrants.');},
    over:X=>X.f.done,
    routes:[
      {id:'corner',at:'ring',from:0,to:3,i:'🥋',place:'The practice post',t:'Train with Sasuke',
       why:X=>!X.up(B)?'Sasuke is unavailable.':X.f.entered?'You are already in the bracket.':'',
       stages:[
         {who:B,x:'His left foot leaves a groove in the dirt every time he turns. “You saw it too?”',ch:[
           {id:'heel',t:'Tie a bell to his heel. Make him turn silently.',ok:X=>{X.add('form',23);X.pts(2);return 'On the sixth turn the bell falls silent. You feel two fingers on your shoulder.';}},
           {id:'warm',t:'Trade feints and study his blind side',ok:X=>{X.f.read=true;X.add('form',8);X.pts(2);return 'You learn his timing. After the first bout you can conserve a quarter of your chakra reserve.';}}]},
         {who:B,x:'One last practice throw. He looks at the empty space beside him.',ch:[
           {id:'back',t:'Tie his cord and stand in his corner',final:true,ok:X=>{X.add('form',26);X.pts(3);X.f.done=true;return 'You take the corner stool. Sasuke gestures to the judges. “That’s my second.”';}},
           {id:'enter',t:'Leave the corner free and go to the line',ok:()=> 'The judge holds out the next cord.'}]}
       ]},
      {id:'ring',at:'ring',from:0,to:6,i:'⚔️',place:'Chalk circle',t:'Fight for leadership',
       why:X=>ready()||(!X.f.entered&&X.t>=3?'The bracket has closed.':''),
       stages:[
         {x:'The patrol captain takes the high ground. Cross the chalk once and you are out.',ch:[duel(0),withdraw]},
         {when:X=>X.up(B),who:B,x:'Sasuke steps between you and the morning sun. “Watch my feet.”',ch:[duel(1),withdraw]},
         {x:X=>(X.f.hp!=null?'Remaining · '+X.f.hp+' HP · '+X.f.ch+' chakra. ':'')+'The judge lowers the last white handkerchief.',ch:[duel(2),duel(3),withdraw]}
       ]},
      {id:'stand',at:'ring',from:0,to:6,i:'🎐',place:'North rail',t:'Watch the deciding bout',
       stages:[{x:'From the benches you can see both sides of the line.',ch:[withdraw]}]}
    ],
    resolve(X){
      const f=X.f,brother=home(X),sasuke=X.up(B)&&!f.beatSasuke;
      const head=f.won&&!X.A.absent?'player':sasuke&&(X.m.form+(f.lost===B?18:0)>=(brother?77:48))?B:brother?I:'local';
      const name=head==='player'?S.name:head==='local'?(S.clan===clan?cbLocal():'The Uchiha guard instructor'):CHAR[head].name;
      WLEDGER.setFlag('uchiha.head',head);
      if(S.clan===clan){
        cbBook().cupSeen=true;
        if(head==='player'){p4ensure(S);p4givePost('clan_head');khEnsure();}
        else cbBook().head=head;
      }
      gwEnsure().hd.uchiha={id:CHAR[head]?head:null,n:name,y:curYear(),tr:CHAR[head]?.tier||'A'};
      const text=[name+' takes the key and becomes head of the Uchiha.'];
      if(head===B)text.push('The other fighter lunges for the groove in the sand. Sasuke turns silently. This time there is no footprint there.');
      else if(sasuke&&head!=='player')text.push('Sasuke looks down. One heel has scuffed the white line. He stays to sweep the courtyard.');
      return {id:head,title:'The key to the district hall',text};
    }
  });
})();
