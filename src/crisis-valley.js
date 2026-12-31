// One year, one valley. An absent founder cannot take a side.
(function(){
  const M='char_madara_uchiha',H='char_hashirama_senju',I='char_izuna_uchiha';
  const available=id=>WLEDGER.actorStatus(id).available;
  const pair=()=>S.cc?.pair;
  const bridge=()=>['madara','izuna'].some(k=>S.ledger?.flags?.['story.canon-'+k+'_uchiha.bridge']);
  const told=(...k)=>k.some(x=>S.ledger?.flags?.['story.canon-madara_uchiha.'+x]); // what he remembers from his book
  const falcon=()=>S.en?.f?.['madara_falcon.guarded']!=null||S.en?.f?.['madara_falcon.shared']!=null;
  const knots=()=>!!(S.ep?.f?.['cc_izuna.three']||S.ep?.f?.['cc_izuna.taught']);
  function accord(X){
    if(!X.up(M))return;
    X.spare(M,'Madara came down from the valley.');
    WLEDGER.setFlag('family.madara.return',true);
  }
  function check(){
    if(!available(M)||!available(H)){
      const who=!available(M)?'Madara':'Hashirama';
      return {title:'The empty bank',prevented:who+' is absent. There is no duel at the falls.',apply(X){
        if(X.up(M))X.spare(M,'The duel at the falls never took place.');
        WLEDGER.setFlag('valley.outcome','absent');
      }};
    }
    if(valleyPeace())return {title:'Two dry coats',prevented:'The promise holds. The patrol finds two coats hanging up to dry in the same guardhouse.',apply(X){
      accord(X);WLEDGER.setFlag('valley.outcome','peace');
    }};
    if(S.age<5)return null;
    return {run:1};
  }
  // Upper bounds for subsequent duels. Pending rematches use the last completed bout.
  const playing=()=>S?.crisis?.active?.id==='valley'&&S.crisis.active.pend?.r==='falls'?S.crisis.active.f:null;
  const beginCombat=newCombat,endCombat=finish;
  newCombat=function(){
    const c=beginCombat.apply(this,arguments),f=playing();
    if(f?.hp!=null){
      c.p.hp=c.p.start=Math.max(1,Math.min(f.hp,c.p.hp));
      c.p.ch=Math.min(f.ch,c.p.ch);
    }
    return c;
  };
  finish=function(c){
    const f=playing();
    if(f&&c?.p&&!c.over){f.hp=c.p.hp;f.ch=c.p.ch;}
    return endCombat.apply(this,arguments);
  };
  combatAPI.newCombat=newCombat;combatAPI.finish=finish;
  function failed(X){
    X.f.routed=true;X.wound(10);
    return 'A hand closes on your collar. The ferry crew drags you into the boat. You can still call across the water.';
  }
  const time=()=>S.age<12?'Age 12 required. Use the ferry or send a message instead.':S.level<15?'Needs level 15.':null;
  const family={
    madara:['Take the wooden fan','Your father used to cover his face with this fan when he wanted you to think he was asleep.',
      'Hold it in front of your own face','“You’re peeking,” he calls, before he can help himself.'],
    izuna:['Fly the crow kite','You can tell the line is wet by the weight of it. One pull takes the kite over the falls.',
      'Draw three knots through your hand','Your uncle turns towards you. Even through the spray you can see his lips counting.'],
    hashirama_mito:['Ask Dad for his coat','Hashirama keeps his eyes on the water. His hand finds yours in the empty sleeve.',
      '“You’ll have to come back for it.”','He hooks a little finger round yours. “I’d better.”'],
    tobirama:['Strike the watch bell','You grew up hearing the Senju watch change. The last note means all weapons down.',
      'Ring the last note twice','Hashirama looks up. “Who let my family near that bell?” His hands come apart.']
  };
  CRISIS.register({
    id:'valley',village:'village_konoha',year:1,check,len:7,fates:[M,H],
    visiting:()=>S.quests?.resolved?.['canon-madara_uchiha-9']?.status==='completed'||!!family[pair()]||['clan_uchiha','clan_senju'].includes(S.clan)||bridge()||falcon(),
    title:'The last ferry',tag:'Valley of the End · Time is frozen',honor:'Keeper of the crossing',met:'at the falls',
    logStart:'The last ferry has slipped its rope.',clock:t=>'05:'+String(10+6*t).padStart(2,'0'),
    words:{open:'Catch the rope',aid:'Bail out the ferry',aidLog:'Another bucket of river goes over the side.',log:'At the falls'},
    intro:X=>['A ferry turns sideways in the current. A boy in the bow is trying to untie a horse. Above him, Hashirama and Madara are calling each other’s names, louder and louder.',
      X.up(I)?'Izuna is on the quay, looking for a way across.':'The Uchiha landing is empty.',
      'Earn 60 trust and call both men down before the gorge gives way. You can also fight through to the ridge or withdraw.'].join('\n\n'),
    phases:[{from:0,n:'Loose rope',x:'The boat is drifting toward the first drop.'},{from:3,n:'High water',x:'Spray hides both banks.'},{from:5,n:'The cut',x:'Two moments before the ridge breaks.'}],
    actors:[{id:H,n:'Hashirama',doing:()=> 'Bracing the bank with roots'},{id:M,n:'Madara',doing:()=> 'At the lip of the falls'},
      {id:I,n:'Izuna',doing:X=>X.f.sent?'Crossing with the crew':'Waiting beside the skiff'}],
    meters:{trust:{n:'Trust across the river',good:1,v:0}},
    begin(X){X.m.trust=Math.min(20,Math.floor(Math.max(0,X.bond(M)+X.bond(H))/8));},
    tick(t,X){if(t===3&&!X.f.boat)X.say('The horse kicks the rail loose. One more pull could free the boat.');},
    over:X=>!!X.f.end,
    routes:[
      {id:'boat',t:'Reach the stranded ferry',place:'Lower landing',at:'quay',from:0,to:5,i:'🛶',stages:[
        {x:'The painter is too short. You have a belt and the bell rope.',ch:[
          {id:'splice',t:'Splice them together and throw',ok:X=>{X.add('trust',15);X.pts(2);return 'The boy catches the knot with his teeth. Both his hands are full of horse.';}},
          {id:'wall',t:'Raise a stone breakwater',why:X=>X.skill('earth')?'':'Needs Earth Release.',final:true,ok:X=>{X.f.boat=true;X.add('trust',45);X.pts(4);return 'Mud boils up into a shelf. A hoof comes down on it, then another.';}}]},
        {x:'The rope jerks tight. Neither crew alone can pull the hull free.',ch:[
          {id:'haul',t:'Call both crews to the same rope',ok:X=>{X.f.boat=true;X.add('trust',25);X.pts(3);return 'Ten hands on each side. The ferry swings clear. The horse walks straight into the tea shop.';}}]}
      ]},
      {id:'kin',t:'Send the family signal',family:()=>!!family[pair()],place:'The old jetty',i:'🪁',at:'quay',from:0,to:6,
        stages:[{x:()=>family[pair()][1],ch:[{id:'home',t:()=>family[pair()][2],ok:X=>{
          X.add('trust',pair()==='izuna'&&knots()?55:35);X.pts(4);return family[pair()][3];
        }}]}]},
      {id:'call',t:'Send a message across',place:'Guardhouse',i:'🪶',at:'quay',from:0,to:7,stages:[
        {x:'A skiff lies upside down on the planks. Someone has used it for a dinner table.',ch:[
          {id:'izuna',who:I,t:'Put Izuna at the oars',ok:X=>{X.f.sent=true;X.add('trust',S.ford?.stance==='peace'?65:45);X.pts(4);return 'Izuna shoves off. “Last time someone came for me. My turn.”';}},
          {id:'timber',t:'Take a plank marked by both clans',hide:()=>!bridge(),ok:X=>{X.add('trust',60);X.pts(4);return 'Two family crests and a child’s height scratched between them. The patrol lets it through.';}},
          {id:'behind',who:M,t:'Row across and stand behind him, as you used to',hide:()=>!told('behind'),ok:X=>{X.add('trust',60);X.pts(4);return 'He doesn’t turn round. His shoulders come down. “You’ll get wet there,” says Madara. Across the gap Hashirama has stopped shouting. He’s known him since they were twelve. He’s never seen anybody allowed to stand there.';}},
          {id:'stone',who:M,t:'Skip a flat stone across, right between the two of them',hide:()=>!told('flatone','please'),ok:X=>{X.add('trust',45);X.pts(3);return 'It goes down in the middle. “THAT ONE DOESN’T COUNT,” they both shout, at exactly the same moment. Then neither of them knows where to look.';}},
          {id:'waves',who:M,t:'Send Tarō across: he has a number to report',hide:()=>!told('dismissed','likethesea'),ok:X=>{X.add('trust',50);X.pts(3);return '“Three million and TWELVE,” a voice calls from the bow, breaking in the middle. “I’ve just seen another one, and it’s a big one, so please come DOWN from there!” Madara has turned his head.';}},
          {id:'nest',t:'Use the old falcon call',hide:()=>!falcon(),ok:X=>{X.add('trust',S.en?.f?.['madara_falcon.guarded']!=null?60:45);X.pts(4);return 'Madara whistles the other half. It takes him two tries.';}},
          {id:'row',t:'Ask each guard to take one oar',ok:X=>{X.add('trust',20);X.pts(2);return 'They argue all the way across. The boat goes straight.';}}]},
        {x:'You have one chance to be heard before the water takes the ridge.',ch:[
          {id:'together',t:'“Come down. Both of you.”',why:X=>X.m.trust>=60?'':'Needs 60 trust. Help the boat or bring a family signal first.',ok:X=>{X.f.end='peace';X.pts(6);return 'Hashirama comes first. Madara waits until the very last instant, then jumps into the stern.';}}]}
      ]},
      {id:'falls',t:'Fight through to the ridge',place:'Stone steps',at:'ridge',from:0,to:7,i:'⚔️',why:X=>X.f.routed?'Wounded. Call from the landing instead.':time()||'',
       stages:[
        {x:'A patrol has mistaken the ferry lantern for an attack signal. A steel wire snaps taut across the stair.',ch:[
          {id:'guard',t:'Disarm the advance patrol',fight:{name:'Senju wire specialist',lv:32,tier:'B',title:'A wire in the rain'},bad:failed,ok:X=>{X.add('trust',20);X.pts(3);return 'The wire falls. The patrol lowers its lights.';}}]},
        {x:X=>'A second Hashirama pulls himself free of a tree. He will not let you go past. '+(X.f.hp!=null?X.f.hp+' HP · '+X.f.ch+' chakra remain.':''),ch:[
          {id:'clone',t:'Break the wood clone',fight:{name:'Hashirama’s wood clone',lv:55,tier:'A',title:'The living stair'},bad:failed,ok:X=>{X.add('trust',30);X.pts(4);return 'The last branch snaps. Between you and Madara there is a single wet stone.';}}]},
        {who:M,x:'“Go back,” he says. The stone has begun to tilt.',ch:[
          {id:'fan',t:'Force Madara back from the edge',fight:{name:'Madara Uchiha',cid:M,lv:88,tier:'S',title:'One stone left'},bad:failed,ok:X=>{X.f.end='peace';X.pts(7);return 'His fan goes over the edge. For a terrible moment you think he will follow it. Then he takes your hand.';}},
          {id:'offer',t:'Offer him the patrol’s lantern',why:X=>X.m.trust>=60?'':'Needs 60 trust.',ok:X=>{X.f.end='peace';X.pts(5);return 'He shields the flame with his palm. You walk down together.';}}]}
       ]},
      {id:'leave',t:'Withdraw',i:'🌫️',at:'*',place:'Upper trail',from:0,to:7,stages:[{x:'The path uphill is still clear.',ch:[
        {id:'back',t:'Take the trail and leave the duel to them',ok:X=>{X.f.end='withdraw';return 'The trees close behind you.';}}]}]}
    ],
    resolve(X){
      const id=X.f.end||'canon',peace=id==='peace';
      if(peace)accord(X);
      WLEDGER.setFlag('valley.outcome',id);WLEDGER.setFlag('valley.ferry',!!X.f.boat);
      return {id,title:peace?'Two fares paid':'The Valley of the End',text:[
        peace?'At the gate the ferryman holds out his hand. Hashirama has no money. Madara pays for two.':'The ridge splits. Hashirama returns alone. The village believes Madara fell at the river.',
        X.f.boat?'The boy brings the horse back to the landing next spring.':'The ferry breaks on the rocks. The crew reaches shore on a loose plank.'
      ]};
    }
  });
})();
