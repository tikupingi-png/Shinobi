/* ---------- crisis-civilwar.js (Wave 2 Event #3): Uchiha Civil War — Izanagi vs. Izanami (Year -10) ----------
   Frozen battlefield event matching src/crisis.js & src/crisis-ford.js API 1:1.
   Aligned with Codex's Naori ten-chapter ferry story (commit 631bca1, docs/naori.md):
   Writes WLEDGER flags naori.alive, naka.alive, izanagi.banned (+ ws.* mirrors) and S.civilwar.
   Warring States through Shippuden canon only. */
(function(){
  'use strict';

  var NAORI='char_naori_uchiha';
  var NAKA='char_naka_uchiha';
  var BARU='char_baru_uchiha';
  var RAI='char_rai_uchiha';
  var MADARA='char_madara_uchiha';
  var IZUNA='char_izuna_uchiha';

  /* ---- Character metadata for Baru Uchiha & Rai Uchiha (matches data.js / TL_EXTRA_CHARS 1:1) ---- */
  var CIVILWAR_EXTRA_CHARS=[
    {
      id:BARU,
      name:'Baru Uchiha',
      clan:'clan_uchiha',
      village:'village_konoha',
      gen:'founder-era elder',
      role:'Ruthless Uchiha warlord who seized command through Izanagi',
      tier:'A',
      cls:'canon',
      traits:['ambitious','ruthless','calculating'],
      kg:['kg_sharingan','kg_mangekyo_sharingan'],
      hooks:{
        greeting:'Count how many eyes your enemy has left before you count their blades.',
        ask_favour:'Hold the courtyard gate for me and you will not answer to cautious elders again.',
        conflict:'Rai thought one rewritten duel made him chief. He forgot someone else could blink second.',
        praise:'Clean work. No speeches, no hesitation.',
        warning:'Stand with the shrine elders and your name goes on the same board as Rai’s.'
      },
      rels:[
        {t:RAI,type:'rival'},
        {t:NAORI,type:'rival'},
        {t:NAKA,type:'ally'},
        {t:'clan_uchiha',type:'ally'}
      ],
      bio:'A Warring States Uchiha commander who turned Izanagi against Rai Uchiha to seize clan leadership, dragging the compound into an internal war over reality-rewriting ocular power.',
      techs:['tq_uchiha_great_fireball','tq_uchiha_phoenix_sage_fire']
    },
    {
      id:RAI,
      name:'Rai Uchiha',
      clan:'clan_uchiha',
      village:'village_konoha',
      gen:'founder-era elder',
      role:'Proud Uchiha conqueror whose Izanagi hubris sparked the civil war',
      tier:'A',
      cls:'canon',
      traits:['proud','fierce','reckless'],
      kg:['kg_sharingan','kg_mangekyo_sharingan'],
      hooks:{
        greeting:'Keep your eyes open. Anyone who tells you a defeat is final never wore our crest.',
        ask_favour:'Watch my flank while I settle accounts with Baru and you will share the spoils.',
        conflict:'I won those borders with my own sight. No soft-handed elder is taking the blade back.',
        praise:'You kept your footing when the smoke turned. Good.',
        warning:'Tell me to lay down Izanagi again and I will test your stance where you stand.'
      },
      rels:[
        {t:BARU,type:'rival'},
        {t:NAKA,type:'rival'},
        {t:NAORI,type:'rival'},
        {t:'clan_uchiha',type:'ally'}
      ],
      bio:'A Warring States Uchiha conqueror who used Izanagi to erase a battlefield loss and claim supremacy, triggering Baru Uchiha’s counter-coup and the clan’s civil war.',
      techs:['tq_uchiha_great_fireball','tq_uchiha_susanoo_skeletal']
    }
  ];

  var CIVILWAR_TL={
    char_baru_uchiha:[-26,-10],
    char_rai_uchiha:[-27,-10]
  };

  function registerChars(){
    var data=(typeof D!=='undefined'&&D)||(typeof window!=='undefined'&&window.SHINOBI_DATA);
    var charMap=(typeof CHAR!=='undefined'&&CHAR)||(typeof window!=='undefined'&&window.CHAR);
    var tlMap=(typeof TL!=='undefined'&&TL)||(typeof window!=='undefined'&&window.TL);
    CIVILWAR_EXTRA_CHARS.forEach(function(c){
      if(data&&Array.isArray(data.chars)&&!data.chars.some(function(x){return x&&x.id===c.id;})){
        data.chars.push(c);
      }
      if(charMap&&!charMap[c.id])charMap[c.id]=c;
      if(tlMap&&!tlMap[c.id]&&CIVILWAR_TL[c.id])tlMap[c.id]=CIVILWAR_TL[c.id].slice();
    });
  }
  registerChars();

  /* ---- Eligibility: Uchiha players OR close allies with a real tie to the clan ---- */
  var UCHIHA_TIES=[NAORI,NAKA,BARU,RAI,MADARA,IZUNA];

  function hasUchihaFamilyTie(s){
    if(!s)return false;
    if(s.cc&&(s.cc.pair==='izuna'||s.cc.pair==='madara'))return true;
    var kin=[].concat(s.family||[],s.kids||[],s.partner?[s.partner]:[]);
    return kin.some(function(f){
      if(!f)return false;
      if(f.clan==='clan_uchiha')return true;
      if(f.charId&&UCHIHA_TIES.indexOf(f.charId)>=0)return true;
      var ch=(typeof CHAR!=='undefined'&&CHAR&&f.charId)?CHAR[f.charId]:null;
      return !!(ch&&ch.clan==='clan_uchiha');
    });
  }

  function hasUchihaAllyTie(s){
    if(!s)return false;
    if(s.civilwar&&s.civilwar.invited)return true;
    var flags=(s.ledger&&s.ledger.flags)||{};
    if(flags['uchiha.pact']||flags['story.canon-naori_uchiha.witness']||flags['story.canon-naori_uchiha.mark'])return true;
    var qres=(s.quests&&s.quests.resolved)||{};
    if(qres['canon-naori_uchiha-4']&&qres['canon-naori_uchiha-4'].status==='completed')return true;
    var npcs=s.npc||{};
    for(var i=0;i<UCHIHA_TIES.length;i++){
      var n=npcs[UCHIHA_TIES[i]];
      if(n&&Number(n.rel)>=30)return true;
    }
    return false;
  }

  function eligible(s){
    s=s||(typeof S!=='undefined'?S:null);
    if(!s||!s.alive)return false;
    if(Number(s.age)<5)return false;
    if(s.civilwar&&s.civilwar.resolved)return false;
    if(s.clan==='clan_uchiha')return true;
    if(hasUchihaFamilyTie(s))return true;
    if(hasUchihaAllyTie(s))return true;
    return false;
  }

  function actorAvail(id){
    if(typeof WLEDGER==='undefined'||!WLEDGER||!WLEDGER.actorStatus)return true;
    return !!WLEDGER.actorStatus(id).available;
  }

  /* ---- Carryover HP / Chakra / Wounds across multi-wave battlefield combat ---- */
  function ensureCarry(f){
    if(!f.carry||typeof f.carry!=='object'){
      f.carry={hpPct:1,chPct:1,wounds:0,wave:0,lastHp:null,lastMaxHp:null,lastCh:null,lastMaxCh:null,movesSeen:[]};
    }
    return f.carry;
  }

  function applyWaveCarry(X,hpDrop,chDrop,woundAdd){
    var c=ensureCarry(X.f);
    c.wave=(c.wave||0)+1;
    c.hpPct=Math.max(0.12,Math.min(1,Number((c.hpPct-hpDrop).toFixed(3))));
    c.chPct=Math.max(0.10,Math.min(1,Number((c.chPct-chDrop).toFixed(3))));
    c.wounds=(c.wounds||0)+woundAdd;
    if(woundAdd>0)X.wound(woundAdd*4);
    return c;
  }

  /* Real combat already recorded this wave in the finish hook; do not apply the fixed drop twice. */
  function waveCarry(X,hpDrop,chDrop,woundAdd){
    var c=ensureCarry(X.f);
    if(c.fromCombat){c.fromCombat=false;return c;}
    return applyWaveCarry(X,hpDrop,chDrop,woundAdd);
  }

  function installCombatCarryHooks(){
    if(typeof window==='undefined'||window.__CIVILWAR_COMBAT_HOOKED)return;
    if(typeof newCombat!=='function'||typeof finish!=='function')return;
    window.__CIVILWAR_COMBAT_HOOKED=true;
    var origNew=newCombat;
    var origFinish=finish;
    newCombat=function(spec){
      var c=origNew.apply(this,arguments);
      var a=(typeof CRISIS!=='undefined'&&CRISIS.active)?CRISIS.active():null;
      if(!a||a.id!=='civilwar'||!c||!c.p)return c;
      var carry=ensureCarry(a.f);
      c._civilwar=true;
      if(carry.wave>0){
        c.p.hp=Math.max(1,Math.round(c.p.maxhp*carry.hpPct));
        c.p.start=c.p.hp;
        c.p.ch=Math.max(0,Math.round(c.p.maxch*carry.chPct));
        if(carry.wounds>0&&typeof addMod==='function'){
          addMod(c.p,'atk',-Math.min(18,carry.wounds*3),99,'Compound wounds');
        }
        c.log.push('🩸 Carryover from wave '+carry.wave+': HP '+c.p.hp+'/'+c.p.maxhp+' · Chakra '+c.p.ch+'/'+c.p.maxch+(carry.wounds?' · Wounds '+carry.wounds:'')+'.');
      }
      carry.movesSeen=(c.p.moves||[]).map(function(m){return m.id||m.tid||m.name;});
      return c;
    };
    finish=function(c,res){
      var out=origFinish.apply(this,arguments);
      var a=(typeof CRISIS!=='undefined'&&CRISIS.active)?CRISIS.active():null;
      var pend=a&&a.pend;
      var waveFight=!!(pend&&pend.r&&pend.c);
      if(c&&c._civilwar&&a&&a.id==='civilwar'&&c.p){
        var carry=ensureCarry(a.f);
        carry.hpPct=Math.max(0.12,Math.min(1,c.p.hp/Math.max(1,c.p.maxhp)));
        carry.chPct=Math.max(0.10,Math.min(1,c.p.ch/Math.max(1,c.p.maxch)));
        carry.lastHp=Math.round(c.p.hp);
        carry.lastMaxHp=c.p.maxhp;
        carry.lastCh=Math.round(c.p.ch);
        carry.lastMaxCh=c.p.maxch;
        carry.wounds=(carry.wounds||0)+(res==='win'?Math.max(1,Math.round((1-carry.hpPct)*3)):2);
        carry.wave=(carry.wave||0)+1;
        if(waveFight)carry.fromCombat=true;
        carry.movesSeen=(c.p.moves||[]).map(function(m){return m.id||m.tid||m.name;});
        if(typeof save==='function')save();
      }
      return out;
    };
  }
  installCombatCarryHooks();

  /* ---- Eye-Cost Stakes (integrates with src/eyes.js S.ey / S.blind) ---- */
  function payEyeCost(X,why){
    var usedEngine=null;
    try{
      var eyesApi=(typeof window!=='undefined'&&window.ShinobiLife&&window.ShinobiLife.eyes)||null;
      if(eyesApi&&typeof eyesApi.izUses==='function'&&eyesApi.izUses()>0&&typeof eyesApi.izPay==='function'){
        usedEngine=eyesApi.izPay(why);
      }
    }catch(e){}
    S.ey=S.ey||{};
    var side='R';
    if(!usedEngine){
      S.ey.dark=(S.ey.dark||0)+1;
      if(S.ey.sock&&typeof S.ey.sock==='object'){
        if(S.ey.sock.R){S.ey.sock.R=null;side='R';}
        else if(S.ey.sock.L){S.ey.sock.L=null;side='L';}
        if(!S.ey.sock.L&&!S.ey.sock.R)S.blind=true;
      }else{
        side=S.ey.civilwarBlind==='R'?'L':'R';
        if(S.ey.dark>=2)S.blind=true;
      }
      S.ey.civilwarBlind=side;
    }else{
      side=usedEngine==='arm'?'arm':'R';
    }
    S.ey.civilwarCost={paid:true,how:usedEngine||'ocular_burn',side:side,why:why,year:X.year};
    X.f.eyeCost={paid:true,how:usedEngine||'ocular_burn',side:side,why:why};
    X.wound(10);
    return usedEngine||'ocular_burn';
  }

  /* ---- Helpers ---- */
  var done=function(X){return !!(X.f.settled||X.f.left||X.f.sacrifice==='life');};
  var isChild=function(){return Number(S.age)<12;};
  var isUchiha=function(){return S.clan==='clan_uchiha';};
  var kinWord=function(){return isUchiha()?'cousin':'child';};
  var PHASES=null;
  function snapStart(X){
    if(X.f.aliveAtStart)return;
    X.f.aliveAtStart={};
    [NAORI,NAKA,BARU,RAI,MADARA,IZUNA].forEach(function(id){X.f.aliveAtStart[id]=X.alive(id);});
  }
  function wasHere(X,id){
    return !X.f.aliveAtStart||X.f.aliveAtStart[id]!==false;
  }
  function refreshPhases(X){
    if(!PHASES)return;
    var na=X.alive(NAORI), nk=X.alive(NAKA);
    if(na&&nk)PHASES[2].x='Naori is laying three marks in the ash. Naka is pushing through the inner hall.';
    else if(na)PHASES[2].x='Naori is laying three marks in the ash. The Izanagi column is pushing through the inner hall.';
    else if(nk)PHASES[2].x='The shrine elders are barricading the inner hall. Naka is pushing through toward the tablet.';
    else PHASES[2].x='The shrine elders are barricading the inner hall against the Izanagi column.';
  }
  function introLeaders(){
    function live(id){var st=WLEDGER.actorStatus(id).state;return st!=='dead'&&st!=='unborn';}
    var rai=live(RAI), baru=live(BARU), naka=live(NAKA), naori=live(NAORI);
    var a=rai?'Rai’s men hold the cedar gate. ':(baru||naka)?'The Izanagi column holds the cedar gate. ':'The cedar gate stands open. ';
    var b=baru?'Baru’s men are driving the elders back through the smoke. ':naka?'Naka’s men are driving the elders back through the smoke. ':'The elders are holding the shrine steps through the smoke. ';
    var c;
    if(naka&&naori)c='Naka is wiping blood from his cheek with a dry sleeve, and Naori is standing barefoot beside the stones, counting each step they repeat.';
    else if(naka)c='Naka is wiping blood from his cheek with a dry sleeve, and the shrine elders are counting each step the zealots repeat.';
    else if(naori)c='The Izanagi column is pressing the shrine steps, and Naori is standing barefoot beside the stones, counting each step they repeat.';
    else c='The shrine elders are standing beside the stones, counting each step the zealots repeat.';
    return a+b+c;
  }
  var fight=function(name,tier,lv,title,cid,adj){return {name:name,tier:tier,lv:lv,title:title,cid:cid||null,adj:adj||0};};

  function bookFlag(k){
    return !!(S&&S.ledger&&S.ledger.flags&&S.ledger.flags['story.canon-naori_uchiha.'+k]);
  }

  function recordOutcome(X,summary){
    S.civilwar=Object.assign({},S.civilwar||{},summary,{resolved:true,year:X.year});
    if(typeof WLEDGER!=='undefined'&&WLEDGER&&WLEDGER.setFlag){
      /* Exact docs/naori.md & src/quests.js contract */
      WLEDGER.setFlag('naori.alive',!!summary.naoriAlive);
      WLEDGER.setFlag('ws.naori_alive',!!summary.naoriAlive);
      WLEDGER.setFlag('naka.alive',!!summary.nakaAlive);
      WLEDGER.setFlag('ws.naka_alive',!!summary.nakaAlive);
      WLEDGER.setFlag('izanagi.banned',!!summary.izanagiBanned);
      WLEDGER.setFlag('ws.izanagi_banned',!!summary.izanagiBanned);
      /* Extended continuity flags */
      WLEDGER.setFlag('baru.alive',!!summary.baruAlive);
      WLEDGER.setFlag('rai.alive',!!summary.raiAlive);
      WLEDGER.setFlag('civilwar.resolved',true);
      WLEDGER.setFlag('civilwar.outcome',summary.outcome);
      WLEDGER.setFlag('civilwar.route',summary.route);
      WLEDGER.setFlag('civilwar.eyeCost',!!summary.eyeCost);
      WLEDGER.setFlag('civilwar.sacrifice',summary.sacrifice||false);
      WLEDGER.setFlag('civilwar.retreated',!!summary.retreated);
      if(summary.rescuers&&typeof summary.rescuers==='object'){
        var rKeys=[['naori',NAORI],['naka',NAKA],['baru',BARU],['rai',RAI]];
        for(var ri=0;ri<rKeys.length;ri++){
          var rk=rKeys[ri][0],rid=rKeys[ri][1],rec=summary.rescuers[rid]||null;
          WLEDGER.setFlag(rk+'.rescuerId',rec?rec.id:null);
          WLEDGER.setFlag(rk+'.rescuerName',rec?rec.name:null);
          WLEDGER.setFlag(rk+'.rescuerClan',rec?rec.clan:null);
        }
      }
    }
    if(S.history&&typeof S.history==='object'){
      S.history.civilwar=Object.assign({},summary);
    }
  }

  function check(){
    registerChars();
    if(!eligible())return null;
    var anyWarlord=actorAvail(NAKA)||actorAvail(BARU)||actorAvail(RAI);
    if(!anyWarlord){
      return {
        title:'The cold shrine',
        prevented:'The men who meant to wager the clan on Izanagi are already in the ground. Naori lays the broken spearhead on the Naka Shrine steps and the elders seal the scroll without a drop of blood.',
        apply:function(X){
          var naoriUp=X.alive(NAORI);
          if(naoriUp)X.spare(NAORI,'No civil war at the Uchiha compound.');
          recordOutcome(X,{
            outcome:'prevented',
            route:'prevented',
            izanagiBanned:true,
            naoriAlive:naoriUp,
            nakaAlive:false,
            baruAlive:false,
            raiAlive:false,
            naoriBlinded:false,
            eyeCost:null,
            sacrifice:null,
            retreated:false,
            spared:{},
            killed:{}
          });
        }
      };
    }
    return {run:1};
  }

  /* ---- Register Frozen Crisis with src/crisis.js ---- */
  if(typeof CRISIS!=='undefined'&&CRISIS&&typeof CRISIS.register==='function'){
    CRISIS.register({
      id:'civilwar',
      year:-10,
      village:'village_konoha',
      visiting:function(){return eligible();},
      check:check,
      len:10,
      fates:[NAORI,NAKA,BARU,RAI],
      title:'The Blinded Compound',
      honor:'Witness of the Naka Shrine',
      met:'during the Uchiha civil war',
      clock:function(t){return '21:'+String(10+5*t).padStart(2,'0');},
      words:{
        open:'Step into the smoke',
        aid:'Pull the wounded off the lane',
        aidLog:'You drag a blinded clansman behind the water barrel and bind his wrist.',
        log:'Reports from the compound'
      },
      intro:function(){
        var hook=bookFlag('mark')?'The pierced board from the fish shed is already burning in the courtyard.':
          bookFlag('witness')?'The drying racks where Rai watched the spearhead have been kicked flat.':
          'A broken spearhead lies in the mud outside the fish shed.';
        return hook+
          ' Two Uchiha patrols met at the Naka Shrine before supper, and neither side accepted the first death.\n\n'+
          introLeaders()+
          (isChild()?'\n\nYou are too small for the courtyard blades. The shrine cellar and the narrow alleys are still open.':
            '\n\nOnce you step into the courtyard, your wounds and chakra carry from one wave to the next.');
      },
      logStart:'The fish shed roof goes up in sparks. Two Uchiha banners face each other across the Naka Shrine.',
      phases:PHASES=[
        {from:0,n:'First blink',x:'Rai and Baru’s men have locked the compound gates. Nobody is calling it a coup yet.'},
        {from:2,n:'The cedar courtyard',x:'Izanagi has been spent twice since dusk. The elders are barricading the shrine.'},
        {from:5,n:'The broken spearhead',x:'Naori is laying three marks in the ash. Naka is pushing through the inner hall.'},
        {from:8,n:'Last light',x:'Whoever holds the shrine stones at dawn writes the clan law.'}
      ],
      meters:{
        order:{n:'Clan restraint',good:1,v:45,hide:done},
        hubris:{n:'Izanagi grip',good:0,v:55,hide:done}
      },
      actors:[
        {id:NAORI,n:'Naori Uchiha',doing:function(X){return X.f.naoriDecided==='killed'?'Fallen in the shrine':X.f.naoriDecided==='spared'?'Blinded and driven out':X.f.loopAnchored?'Holding the Izanami loop':'Marking the ash beside the stones';}},
        {id:NAKA,n:'Naka Uchiha',doing:function(X){return X.f.nakaDecided==='killed'?'Cut down in the hall':X.f.nakaDecided==='spared'?'Locked inside Izanami':X.f.nakaBeaten?'On his knees, bleeding':'Pushing for the Naka Shrine';}},
        {id:BARU,n:'Baru Uchiha',doing:function(X){return X.f.baruDecided==='killed'?'Dead on the council steps':X.f.baruDecided==='spared'?'Disarmed and cast out':X.f.baruBeaten?'Cornered by the well':'Driving the elders from the hall';}},
        {id:RAI,n:'Rai Uchiha',doing:function(X){return X.f.raiDecided==='killed'?'Fallen at the cedar gate':X.f.raiDecided==='spared'?'Bound with soaked cloth':X.f.raiBeaten?'Disarmed at the gate':'Holding the outer courtyard';}}
      ],
      begin:function(X){
        registerChars();
        snapStart(X);
        refreshPhases(X);
        X.f.sparedActors={};
        X.f.killedActors={};
        X.f.child=isChild();
        ensureCarry(X.f);
        if(bookFlag('mark')||bookFlag('witness')){
          X.f.naoriHook=true;
          X.add('order',10);
          if(X.alive(NAORI))X.say('You remember the spearhead Naori shifted a finger’s width at the fish shed. She is using the same mark tonight.','good');
          else X.say('You remember the spearhead that shifted a finger’s width at the fish shed. The same mark is cut into the ash tonight.','good');
        }
        if(!X.alive(RAI)){X.f.raiDecided='predead';X.say('Rai Uchiha is already in the ground. Baru commands his men without opposition.');}
        if(!X.alive(BARU)){X.f.baruDecided='predead';X.say(X.alive(NAKA)?'Baru Uchiha is already gone. Naka leads the Izanagi column alone.':'Baru Uchiha is already gone. The Izanagi column marches without him.');}
      },
      tick:function(t,X){
        refreshPhases(X);
        if(done(X))return;
        if(t===2)X.say('A shout from the cedar gate. Somebody dies, and a heartbeat later stands up with one eye milky white.','bad');
        if(t===4){X.add('hubris',8);X.say('The roof of the fish shed caves in. Elders drag the sealing chests toward the cellar.');}
        if(t===6)X.say(X.alive(NAORI)?'Naori’s voice cuts across the stones: “Look where the point lies. You stepped there already.”':'A shrine elder’s voice cuts across the stones: “Look where the point lies. You stepped there already.”');
        if(t===8&&!X.f.settled){X.add('hubris',10);X.say('One moment left before the shrine doors give way.','bad');}
      },
      over:function(X){return !!(X.f.left||X.f.closed||X.f.sacrifice==='life');},
      routes:[
        /* ---- CHILD ROUTE 1: Shrine Cellar Shelter (Ages 5-11) ---- */
        {
          id:'shrine_shelter',at:'compound',t:'Hold the shrine cellar',place:'Under the Naka Shrine',i:'🕯️',from:0,to:8,
          why:function(X){return !isChild()?'Leave the cellar work to the children.':done(X)?'The cellar is quiet now.':'';},
          stages:[
            {
              x:'Seven younger Uchiha sit with their backs to the damp stone. Boots scrape overhead. A blade probes the crack in the trapdoor.',
              ch:[
                {id:'bar_door',t:'Wedge the broken spear-shaft through the iron rings',stat:'willpower',dc:22,
                  ok:function(X){X.f.kinSheltered=true;X.add('order',14);X.pts(3);return 'The iron groans once and holds. Whoever is above moves on to the next door.';},
                  bad:function(X){X.f.kinSheltered=true;X.wound(5);X.pts(2);return 'Splinters tear your palm, but the shaft jams tight before the latch lifts.';}},
                {id:'ash_chute',t:'Lead the children through the ash-chute behind the hearth',stat:'speed',dc:20,
                  ok:function(X){X.f.kinSheltered=true;X.add('order',16);X.pts(3);return 'Black soot from knee to chin, not a single cough. Every child reaches the cedar ditch.';},
                  bad:function(X){X.f.kinSheltered=true;X.wound(6);X.pts(2);return 'Your elbow scrapes raw on the flue brick, but you pull the last '+kinWord()+' clear.';}}
              ]
            },
            {
              x:'An elder with a burnt sleeve pushes two cedar boxes into your arms. One holds the clan’s sealing scrolls. The other holds the names of everyone who saw Izanagi used.',
              ch:[
                {id:'save_scrolls',t:'Bury the sealing scrolls under the cold hearthstones',
                  ok:function(X){X.f.scrollsSaved=true;X.add('order',15);X.pts(3);return 'You pack ash over the seam until it looks untouched. The scrolls will outlast the fire.';}},
                {id:'burn_names',t:'Drop the witness list into the brazier before the zealots find it',
                  ok:function(X){X.f.witnessesProtected=true;X.add('order',18);X.pts(3);return 'The cedar curls black. Nobody will be hunted for what they saw tonight.';}}
              ]
            },
            {
              who:function(X){return X.alive(NAORI)?NAORI:null;},
              x:function(X){
                if(X.alive(NAORI))return 'Through a split in the cellar boards you see Naori step barefoot into the ash. A spearhead drops beside '+(X.alive(NAKA)?'Naka’s sandal':'a zealot’s sandal')+' — and drops again in the exact same notch. Her left eye turns grey as river fog.';
                return 'Through a split in the cellar boards you see a shrine elder step into the ash. A spearhead drops beside '+(X.alive(NAKA)?'Naka’s sandal':'a zealot’s sandal')+' — and drops again in the exact same notch. The marks in the ash repeat.';
              },
              ch:[
                {id:'memorise_loop',t:function(X){return X.alive(NAORI)?'Memorise the three beats she set in the ash':'Memorise the three beats set in the ash';},
                  ok:function(X){X.f.witnessedIzanami=true;X.f.outcome='izanagi_banned';X.f.settled=true;X.add('order',25);X.pts(4);X.relate(NAORI,12,'You watched her set Izanami from the cellar.');return 'Spearhead, mud on the heel, breath in the smoke. Naka swings a fourth time at the same empty air.';}},
                {id:'armsout',t:'Climb out and stand underneath him with your arms out',hide:function(X){return !bookFlag('armsout')||!X.alive(NAORI)||!X.alive(NAKA);},
                  ok:function(X){X.f.witnessedIzanami=true;X.f.nakaDecided='spared';X.f.sparedActors[NAKA]='izanami_reformed';X.spare(NAKA,'Survived the civil war after waking from Izanami.');X.f.outcome='izanagi_banned';X.f.settled=true;X.add('order',32);X.pts(6);X.relate(NAORI,20,'You stood underneath him with your arms out.');X.relate(NAKA,16,'You stood underneath him with your arms out.');return 'You couldn’t hold him at all. You’re far too small. But he’s stopped swinging. He’s looked at your arms for a long time. “I used to do that,” says Naka. And then he says the other thing, the one with three words, and he’s down.';}},
                {id:'ring_bell',t:'Strike the cellar bell twice to summon the neutral elders',
                  ok:function(X){X.f.eldersRallied=true;X.f.outcome='izanagi_banned';X.f.settled=true;X.add('order',28);X.pts(4);X.relate(NAORI,10,'Your bell brought the elders before Naka’s men could break the circle.');return 'Two flat strokes carry under the smoke. Six elders step into the doorway with drawn blades, and the zealots halt.';}}
              ]
            }
          ]
        },

        /* ---- CHILD ROUTE 2: Alley Runner & Messages (Ages 5-11) ---- */
        {
          id:'alley_runner',at:'compound',t:'Run the blood-sealed message',place:'The fish-shed lane',i:'🏃',from:0,to:8,
          why:function(X){return !isChild()?'The narrow eaves will not take a grown frame.':done(X)?'The lanes are already silent.':'';},
          stages:[
            {
              x:'Naori’s aunt presses a knotted brake-cord into your fist behind the smoking fish shed. “Two knots for the elders’ hall. Three for the shrine. Do not stop if someone calls your name.”',
              ch:[
                {id:'run_elders',t:'Cut under the drying racks to warn the elders for Naori',stat:'speed',dc:22,
                  ok:function(X){X.f.childMessage='naori';X.add('order',18);X.pts(3);return 'You duck under the charred racks. The watch elder feels the two knots and bars the side gate.';},
                  bad:function(X){X.f.childMessage='naori';X.wound(6);X.add('order',10);X.pts(2);return 'A falling shingle clips your shoulder, but the cord reaches the elder’s hand.';}},
                {id:'run_warlords',t:'Slip along the drainage ditch to warn Naka’s column of the flank',stat:'perception',dc:22,
                  ok:function(X){X.f.childMessage='naka';X.add('hubris',22);X.pts(3);return 'Naka catches the cord without looking down. His vanguard turns before the elders can close the lane.';},
                  bad:function(X){X.f.childMessage='naka';X.wound(5);X.add('hubris',12);X.pts(2);return 'You trip over a dropped scabbard, bruised but heard. Naka’s men shift east.';}}
              ]
            },
            {
              x:function(){return (isUchiha()?'A cousin':'An Uchiha child')+' lies half-conscious beside a split board from the shed. Two men with bleeding Sharingan step out of the smoke twenty paces off.';},
              ch:[
                {id:'pull_culvert',t:function(){return isUchiha()?'Drag your cousin into the drainage culvert and stay still':'Drag the wounded child into the drainage culvert and stay still';},
                  ok:function(X){X.f.kinSaved=true;X.wound(4);X.pts(3);return 'Cold water up to your ribs. The boots stop above the grate, then move toward the shrine.';}},
                {id:'kick_bowl',t:'Kick a tin rice-bowl down the cobbles to draw their eyes away',stat:'speed',dc:24,
                  ok:function(X){X.f.kinSaved=true;X.pts(3);return 'The tin rings twice against the wall. Both men wheel toward the noise while you pull '+(isUchiha()?'your cousin':'the wounded child')+' clear.';},
                  bad:function(X){X.f.kinSaved=true;X.wound(7);X.pts(2);return 'A kunai chips the stone beside your ear, but the smoke hides you both.';}}
              ]
            },
            {
              x:'At the river gate, an elder and a bloodied captain both reach for your sleeve. “Whose word did you carry through the fire?”',
              ch:[
                {id:'back_ban',t:'Give the elders Naori’s knotted cord and name the Izanagi zealots',
                  ok:function(X){X.f.outcome='izanagi_banned';X.f.settled=true;X.add('order',30);X.pts(4);return 'The elder unties the second knot. “Then the law is written before sunrise.”';}},
                {id:'back_faction',t:'Point the warlord captain to the unguarded cellar stairs',
                  ok:function(X){X.f.outcome='izanagi_victory';X.f.settled=true;X.add('hubris',35);X.pts(4);return 'He grins with red teeth and whistles his men into the hall. Nobody stops them.';}}
              ]
            }
          ]
        },

        /* ---- ADULT ROUTE 1: Side with Naori — Forge Izanami (Multi-Wave Combat, Ages 12+) ---- */
        {
          id:'reform_front',at:'shrine',t:'Stand with Naori · Forge Izanami',place:'Cedar courtyard to Naka Shrine',i:'🌑',from:0,to:9,
          why:function(X){return isChild()?'You are too young for the compound front.':done(X)?'The courtyard is settled.':X.f.side==='izanagi'?'You already marched with the Izanagi faction.':'';},
          stages:[
            /* Wave 1: Rai Uchiha */
            {
              when:function(X){return !X.f.raiBeaten&&X.f.raiDecided!=='predead';},
              who:RAI,
              x:'Rai Uchiha stands across the cedar gate, a snapped spear beside his boot. One Sharingan already carries a faint grey rim. “Step aside. I paid for this command in my own blood.”',
              ch:[
                {id:'wave1_rai',t:'Fight Rai Uchiha for the gate',fight:fight('Rai Uchiha','A',52,'Wave 1 · The Conqueror at the Gate',RAI),
                  ok:function(X){X.f.side='reform';X.f.raiBeaten=true;waveCarry(X,0.22,0.25,1);X.add('order',18);X.pts(5);return 'You take his sword at the guard and drive him to one knee in the ash. He blinks — nothing rewrites.';},
                  bad:function(X){X.f.side='reform';X.f.raiBeaten=true;waveCarry(X,0.38,0.32,2);X.add('order',8);X.pts(2);return 'His fire catches your shoulder before Naori’s kunai pins his sleeve to the post. You are bleeding, and the courtyard is still ahead.';}},
                {id:'wave1_trap',t:'Force him onto the same bloodied flagstone twice to break his rhythm',stat:'perception',dc:42,
                  ok:function(X){X.f.side='reform';X.f.raiBeaten=true;waveCarry(X,0.14,0.20,1);X.add('order',20);X.pts(4);return 'He lunges where he expects an opening and meets the flat of your steel. His blade skids across the stones.';},
                  bad:function(X){X.f.side='reform';X.f.raiBeaten=true;waveCarry(X,0.32,0.28,2);X.add('order',8);X.pts(2);return 'His knee takes you in the ribs before you wrench his wrist down. You hold the gate, short of breath.';}}
              ]
            },
            /* Kill-or-Spare: Rai Uchiha */
            {
              when:function(X){return X.f.raiBeaten&&!X.f.raiDecided&&X.alive(RAI);},
              who:RAI,
              x:'Rai kneels with his good hand over his ribs, glaring up through soot. “Finish it, or leave me my other eye so I can take yours tomorrow.”',
              ch:[
                {id:'kill_rai',t:'Kill Rai Uchiha on the flagstones',excl:'fate_rai',
                  ok:function(X){X.f.raiDecided='killed';X.f.killedActors[RAI]=true;X.die(RAI,'Killed at the cedar gate during the Uchiha civil war.','player',S.name);X.pts(3);return 'One clean stroke. The shouting behind the gate dies down for three heartbeats.';}},
                {id:'spare_rai',t:'Break his sword-arm and bind his eyes with soaked cloth',excl:'fate_rai',
                  ok:function(X){X.f.raiDecided='spared';X.f.sparedActors[RAI]='bound_disarmed';X.spare(RAI,'Disarmed and bound at the cedar gate.');X.relate(NAORI,8,'You spared Rai when a blade would have been easier.');X.pts(3);return 'He spits blood at your boot, blindfolded and helpless, while the elders drag him behind the wall.';}}
              ]
            },
            /* Wave 2: Baru Uchiha */
            {
              when:function(X){return !X.f.baruBeaten&&X.f.baruDecided!=='predead';},
              who:BARU,
              x:function(X){var c=ensureCarry(X.f);return 'Wave 2 · Carryover HP '+Math.round(c.hpPct*100)+'% · Chakra '+Math.round(c.chPct*100)+'%'+(c.wounds?' · Wounds '+c.wounds:'')+'.\n\nBaru Uchiha waits by the council well with four blades at his back. “Rai was loud. I am patient. Let us see how many times you can kill me before your chakra runs dry.”';},
              ch:[
                {id:'wave2_baru',t:'Fight Baru Uchiha by the well',fight:fight('Baru Uchiha','A',60,'Wave 2 · Baru’s Usurper Guard',BARU),
                  ok:function(X){X.f.side='reform';X.f.baruBeaten=true;waveCarry(X,0.24,0.26,1);X.add('order',20);X.pts(6);return 'Baru spends an Izanagi on your first thrust and reappears behind the well — right where you already set your foot. His knee gives out.';},
                  bad:function(X){X.f.side='reform';X.f.baruBeaten=true;waveCarry(X,0.36,0.30,2);X.add('order',10);X.pts(3);return 'His fire singes your ribs before your counter-strike opens his forearm. Baru staggers back, one eye already grey.';}},
                {id:'wave2_anchor',t:'Hold the doorway while Naori marks Beat A and Beat B in the ash',stat:'genjutsu',dc:46,
                  ok:function(X){X.f.side='reform';X.f.baruBeaten=true;X.f.loopAnchored=true;waveCarry(X,0.16,0.24,1);X.add('order',24);X.pts(5);return 'Spearhead on stone, blood on the well-lip. Baru’s guard falters inside the repeat and you strip his sword.';},
                  bad:function(X){X.f.side='reform';X.f.baruBeaten=true;waveCarry(X,0.30,0.28,2);X.add('order',10);X.pts(2);return 'A blade catches your cheek, but the second mark lands and Baru’s men break.';}}
              ]
            },
            /* Kill-or-Spare: Baru Uchiha */
            {
              when:function(X){return X.f.baruBeaten&&!X.f.baruDecided&&X.alive(BARU);},
              who:BARU,
              x:'Baru leans against the stone well, one Sharingan milky white, the other darting for a dropped kunai. “You think an old woman’s trick will hold a clan together?”',
              ch:[
                {id:'kill_baru',t:'Kill Baru Uchiha beside the well',excl:'fate_baru',
                  ok:function(X){X.f.baruDecided='killed';X.f.killedActors[BARU]=true;X.die(BARU,'Killed by the council well during the Uchiha civil war.','player',S.name);X.pts(3);return 'He reaches for the kunai and never closes his fingers. The usurper’s banner drops into the ash.';}},
                {id:'spare_baru',t:'Snap his blade and drive him out of the compound',excl:'fate_baru',
                  ok:function(X){X.f.baruDecided='spared';X.f.sparedActors[BARU]='exiled_halfblind';X.spare(BARU,'Driven from the compound after the civil war.');X.relate(BARU,-25,'You broke his coup and cast him out.');X.pts(3);return 'He crawls upright with one dead eye and limps toward the river road, swearing nothing.';}}
              ]
            },
            /* Wave 3: Naka Uchiha */
            {
              when:function(X){return !X.f.nakaBeaten;},
              who:function(X){return X.up(NAKA)?NAKA:null;},
              x:function(X){var c=ensureCarry(X.f);return 'Wave 3 · Carryover HP '+Math.round(c.hpPct*100)+'% · Chakra '+Math.round(c.chPct*100)+'%'+(c.wounds?' · Wounds '+c.wounds:'')+'.\n\n'+(X.up(NAKA)?'Naka Uchiha stands on the Naka Shrine steps, laughing through blood. '+(X.alive(NAORI)?'Naori’s left eye is already bleeding. ':'')+'“One more blink'+(X.alive(NAORI)?', Naori':'')+'. I don’t lose.”':'An Izanagi captain stands on the Naka Shrine steps, laughing through blood.'+(X.alive(NAORI)?' Naori’s left eye is already bleeding.':''));},
              ch:[
                {id:'wave3_naka',t:'Fight Naka Uchiha on the shrine steps',hide:function(X){return !X.up(NAKA);},fight:fight('Naka Uchiha','S',68,'Wave 3 · Naka’s Endless Wager',NAKA),
                  ok:function(X){X.f.nakaBeaten=true;X.f.loopAnchored=true;waveCarry(X,0.22,0.24,1);X.add('order',28);X.pts(8);return 'You force Naka onto the third mark — the broken spearhead, the mud on his sandal, the drop of sweat from his brow. Naori closes her left eye, and the loop locks shut.';},
                  bad:function(X){X.f.nakaBeaten=true;X.f.loopAnchored=true;waveCarry(X,0.34,0.30,2);X.add('order',16);X.pts(4);return 'Naka’s fireball throws you against the tablet, ribs cracking — yet your stance buys Naori the half-second she needs to seal the third beat.';}},
                {id:'wave3_captain',t:'Fight the Izanagi captain on the shrine steps',hide:function(X){return X.up(NAKA);},fight:fight('Izanagi captain','A',58,'Wave 3 · The Shrine Steps'),
                  ok:function(X){X.f.nakaBeaten=true;X.f.loopAnchored=true;waveCarry(X,0.22,0.24,1);X.add('order',28);X.pts(8);return 'You force the captain onto the third mark — the broken spearhead, the mud on his sandal, the drop of sweat from his brow. The loop locks shut.';},
                  bad:function(X){X.f.nakaBeaten=true;X.f.loopAnchored=true;waveCarry(X,0.34,0.30,2);X.add('order',16);X.pts(4);return 'The captain’s fireball throws you against the tablet, ribs cracking — yet your stance buys the half-second needed to seal the third beat.';}},
                {id:'wave3_cup',t:'Tap the piece of blue cup in the hem of her sleeve',hide:function(X){return !bookFlag('sixthpiece')||!X.up(NAKA)||!X.up(NAORI);},
                  ok:function(X){X.f.nakaBeaten=true;X.f.loopAnchored=true;X.add('order',30);X.pts(7);X.relate(NAORI,14,'You reminded her what it sounds like when somebody lands.');return 'It’s a very small sound. It’s blue. Naori’s lifted her head. That’s the third beat, that’s the one that she was missing: the spearhead, the mud, and a cup that nobody catches. Naka turns round to see what’s broken. The loop closes.';}},
                {id:'wave3_eye_sac',t:'Burn your own eye to anchor Beat C of Izanami yourself',excl:'eye_choice',
                  ok:function(X){payEyeCost(X,'Anchored Izanami against Naka Uchiha');X.f.nakaBeaten=true;X.f.loopAnchored=true;X.f.sacrifice='eye';X.add('order',35);X.pts(9);X.relate(NAORI,22,'You paid the ocular price beside her at the Naka Shrine.');return 'Heat floods the socket, then cold darkness. One world vanishes from that side of your face — and Naka freezes mid-stride, caught inside the loop.';}}
              ]
            },
            /* Kill-or-Spare: Naka Uchiha */
            {
              when:function(X){return X.f.nakaBeaten&&!X.f.nakaDecided&&X.alive(NAKA);},
              who:NAKA,
              x:'Naka’s eyes are wide and vacant, swinging at a spearhead that is no longer there. Naori wipes the blood from her blind cheek. “If he accepts what he did, he wakes. If you cut him down, the clan learns fear instead of truth.”',
              ch:[
                {id:'spare_naka',t:'Leave Naka in Izanami until he accepts reality',excl:'fate_naka',final:true,
                  ok:function(X){X.f.nakaDecided='spared';X.f.sparedActors[NAKA]='izanami_reformed';X.spare(NAKA,'Survived the civil war after waking from Izanami.');X.relate(NAKA,10,'You let him wake from the loop.');X.relate(NAORI,16,'You held to the purpose of Izanami.');X.f.outcome='izanagi_banned';X.f.settled=true;return 'Hours later his sword drops from open fingers. He sits on the cold stone and does not reach for it again.';}},
                {id:'threewords',t:'“It’s only the ground, Naka. Say it. It’s three words.”',excl:'fate_naka',final:true,hide:function(X){return !(bookFlag('onlyground')||bookFlag('onlymehasit')||bookFlag('highwall'));},
                  ok:function(X){X.f.nakaDecided='spared';X.f.sparedActors[NAKA]='izanami_reformed';X.spare(NAKA,'Survived the civil war after waking from Izanami.');X.pts(3);X.relate(NAKA,18,'You told him that it’s only the ground.');X.relate(NAORI,20,'You told him what she’d have told him.');X.f.outcome='izanagi_banned';X.f.settled=true;return 'He swings eleven more times. Then he lets go of the air. “That was me,” says Naka, in front of everybody. That’s number nine. One does it standing up. Naori’s caught him by the sleeve, and somebody a long way back in the smoke has called: “Seven!”';}},
                {id:'kill_naka',t:'Kill Naka Uchiha before he can wake',excl:'fate_naka',final:true,
                  ok:function(X){X.f.nakaDecided='killed';X.f.killedActors[NAKA]=true;X.die(NAKA,'Killed on the Naka Shrine steps during the Uchiha civil war.','player',S.name);X.relate(NAORI,-18,'You killed Naka while he was helpless in her loop.');X.f.outcome='izanagi_banned';X.f.settled=true;return 'He falls without seeing the blade. Naori does not look at you again that night.';}}
              ]
            }
          ]
        },

        /* ---- ADULT ROUTE 2: Side with Naka & Baru — Izanagi Faction Victory (Ages 12+) ---- */
        {
          id:'izanagi_front',at:'shrine',t:'March with Naka · Defend Izanagi',place:'Elders’ hall to Naka Shrine',i:'🌀',from:0,to:9,
          why:function(X){return isChild()?'You are too young for the compound front.':done(X)?'The shrine is already taken.':X.f.side==='reform'?'You already stood with Naori’s reformers.':'';},
          stages:[
            /* Wave 1 */
            {
              when:function(X){return !X.f.eldersBroken;},
              who:function(X){return X.up(NAKA)?NAKA:null;},
              x:function(X){return X.up(NAKA)?'Naka’s sleeve is soaked to the elbow. “The elders want to lock our strongest weapon in a stone box while the Senju sharpen their spears. Break their barricade — or take Rai’s gate first.”':'An Izanagi captain’s sleeve is soaked to the elbow. “The elders want to lock our strongest weapon in a stone box while the Senju sharpen their spears. Break their barricade — or take the gate first.”';},
              ch:[
                {id:'iz_wave1_elders',t:'Smash the elders’ shrine barricade',fight:fight('Uchiha Elder Captain','A',50,'Wave 1 · The Shrine Barricade'),
                  ok:function(X){X.f.side='izanagi';X.f.eldersBroken=true;waveCarry(X,0.20,0.24,1);X.add('hubris',22);X.pts(5);return 'The cedar doors splinter inward. Three elders drop their staves and back into the smoke.';},
                  bad:function(X){X.f.side='izanagi';X.f.eldersBroken=true;waveCarry(X,0.34,0.30,2);X.add('hubris',12);X.pts(2);return 'An elder’s sealing tag burns across your arm before Naka’s fire blows the hinges off.';}},
                {id:'iz_wave1_rai',t:'Cut down Rai Uchiha’s rival claim at the gate',hide:function(X){return !X.up(RAI);},fight:fight('Rai Uchiha','A',52,'Wave 1 · Rai’s Claim',RAI),
                  ok:function(X){X.f.side='izanagi';X.f.eldersBroken=true;X.f.raiBeaten=true;waveCarry(X,0.22,0.25,1);X.add('hubris',24);X.pts(5);return 'Rai’s blade snaps near the hilt. His men drop their banners and fall in behind Naka.';},
                  bad:function(X){X.f.side='izanagi';X.f.eldersBroken=true;X.f.raiBeaten=true;waveCarry(X,0.36,0.30,2);X.add('hubris',14);X.pts(2);return 'Rai leaves a deep cut across your ribs before Baru’s men drag him down.';}}
              ]
            },
            /* Wave 2: Naori Uchiha */
            {
              when:function(X){return !X.f.naoriBeaten;},
              who:function(X){return X.up(NAORI)?NAORI:null;},
              x:function(X){var c=ensureCarry(X.f);return 'Wave 2 · Carryover HP '+Math.round(c.hpPct*100)+'% · Chakra '+Math.round(c.chPct*100)+'%'+(c.wounds?' · Wounds '+c.wounds:'')+'.\n\n'+(X.up(NAORI)?'Naori Uchiha blocks the inner tablet alone.':'A shrine elder blocks the inner tablet alone.')+' A broken spearhead lies between your boots. “If you take one more step, you will take it forever.”';},
              ch:[
                {id:'iz_wave2_naori',t:'Fight Naori Uchiha before her loop closes',hide:function(X){return !X.up(NAORI);},fight:fight('Naori Uchiha','S',66,'Wave 2 · The Maker of Izanami',NAORI),
                  ok:function(X){X.f.naoriBeaten=true;waveCarry(X,0.24,0.26,1);X.add('hubris',28);X.pts(7);return 'You shatter the spearhead and kick the ash away before she can tie the third beat. Naori drops to one knee, clutching her eye.';},
                  bad:function(X){X.f.naoriBeaten=true;waveCarry(X,0.38,0.32,2);X.add('hubris',16);X.pts(3);return 'Her blade opens your collarbone, and for a dizzy second the smoke repeats — then Naka’s kunai breaks her concentration.';}},
                {id:'iz_wave2_elder',t:'Fight the shrine elder before the loop closes',hide:function(X){return X.up(NAORI);},fight:fight('Uchiha shrine elder','A',56,'Wave 2 · The Inner Tablet'),
                  ok:function(X){X.f.naoriBeaten=true;waveCarry(X,0.24,0.26,1);X.add('hubris',28);X.pts(7);return 'You shatter the spearhead and kick the ash away before the elder can tie the third beat. The elder drops to one knee.';},
                  bad:function(X){X.f.naoriBeaten=true;waveCarry(X,0.38,0.32,2);X.add('hubris',16);X.pts(3);return 'The elder’s blade opens your collarbone, and for a dizzy second the smoke repeats — then the loop breaks.';}},
                {id:'iz_wave2_eye_iz',t:'Spend an eye on Izanagi to walk straight through her trap',excl:'eye_choice',
                  ok:function(X){payEyeCost(X,'Rewrote Naori Uchiha’s Izanami trap');X.f.naoriBeaten=true;X.f.sacrifice='eye';X.add('hubris',35);X.pts(8);return 'Her kunai goes through your chest — and then it did not. One side of your vision goes black forever as you seize her wrist from behind.';}}
              ]
            },
            /* Kill-or-Spare: Naori Uchiha */
            {
              when:function(X){return X.f.naoriBeaten&&!X.f.naoriDecided&&X.alive(NAORI);},
              who:NAORI,
              x:function(X){return 'Naori sits in the soot with blood drying under her eye. '+(X.alive(NAKA)?'Naka holds out a bare blade. ':'An Izanagi captain holds out a bare blade. ')+'“If she lives with her sight, she will finish that jutsu in secret.”';},
              ch:[
                {id:'kill_naori',t:'Kill Naori Uchiha on the shrine floor',excl:'fate_naori',final:true,
                  ok:function(X){X.f.naoriDecided='killed';X.f.killedActors[NAORI]=true;X.die(NAORI,'Killed in the Naka Shrine defending the Izanagi ban.','player',S.name);X.relate(NAKA,18,'You removed the only counter to Izanagi.');X.f.outcome='izanagi_victory';X.f.settled=true;return 'Her fingers loosen on the leather brake strap. Izanami dies on the stone beside her.';}},
                {id:'spare_naori',t:'Leave her blind and exile her to the river ferry',excl:'fate_naori',final:true,
                  ok:function(X){X.f.naoriDecided='spared';X.f.sparedActors[NAORI]='exiled_blind';X.spare(NAORI,'Spared but blinded and exiled to the river ferry.');X.relate(NAORI,-35,'You broke her stand and left Izanagi unchecked.');X.f.outcome='izanagi_victory';X.f.settled=true;return 'She feels for the doorframe with her bare knuckles and walks into the night without looking back. Naka’s men claim the shrine.';}}
              ]
            }
          ]
        },

        /* ---- ADULT ROUTE 3: Third Path — Purge Both Cliques (Ages 12+) ---- */
        {
          id:'purge_front',at:'shrine',t:'Break both warlord cliques',place:'The burning courtyard',i:'🔥',from:0,to:9,
          why:function(X){return isChild()?'You are too young for the compound front.':done(X)?'The fighting has stopped.':'';},
          stages:[
            {
              x:'Both factions are bleeding the clan white while the Senju watch from across the Naka River. You can cut straight for the warlords’ necks.',
              ch:[
                {id:'purge_baru',t:'Cut through Baru Uchiha’s flank',hide:function(X){return !X.up(BARU);},fight:fight('Baru Uchiha','A',60,'Purge Wave 1 · Baru Uchiha',BARU),
                  ok:function(X){X.f.side='purge';X.f.baruBeaten=true;waveCarry(X,0.24,0.25,1);X.add('order',15);X.pts(5);return 'You scatter Baru’s guard and pin him to the well-stone.';},
                  bad:function(X){X.f.side='purge';X.f.baruBeaten=true;waveCarry(X,0.36,0.30,2);X.pts(2);return 'You take two cuts breaking his line, but his men retreat into the alleys.';}},
                {id:'purge_naka',t:'Strike straight at Naka Uchiha’s command post',hide:function(X){return !X.up(NAKA);},fight:fight('Naka Uchiha','S',68,'Purge Wave 1 · Naka Uchiha',NAKA),
                  ok:function(X){X.f.side='purge';X.f.nakaBeaten=true;waveCarry(X,0.26,0.28,1);X.add('order',18);X.pts(6);return 'You drive Naka off the shrine steps before he can rally the courtyard.';},
                  bad:function(X){X.f.side='purge';X.f.nakaBeaten=true;waveCarry(X,0.38,0.32,2);X.pts(2);return 'His fire tears your sleeve, yet both columns pull back from the smoke.';}},
                {id:'purge_captain',t:'Strike straight at the Izanagi command post',hide:function(X){return X.up(BARU)||X.up(NAKA);},fight:fight('Izanagi captain','A',56,'Purge Wave 1 · The Command Post'),
                  ok:function(X){X.f.side='purge';X.f.nakaBeaten=true;X.f.baruBeaten=true;waveCarry(X,0.26,0.28,1);X.add('order',18);X.pts(6);return 'You drive the captain off the shrine steps before the courtyard can rally.';},
                  bad:function(X){X.f.side='purge';X.f.nakaBeaten=true;X.f.baruBeaten=true;waveCarry(X,0.38,0.32,2);X.pts(2);return 'His fire tears your sleeve, yet both columns pull back from the smoke.';}}
              ]
            },
            {
              x:'The courtyard goes quiet except for collapsing timber. Survivors from both sides wait to see what law you put on the stone.',
              ch:[
                {id:'purge_ban',t:'Carve the ban on Izanagi into the Naka Shrine tablet',final:true,
                  ok:function(X){X.f.outcome='izanagi_banned';X.f.settled=true;X.add('order',30);X.pts(5);return 'Nobody argues with a bloodied blade. The elders seal the scroll and outlaw Izanagi by morning.';}},
                {id:'purge_truce',t:'Force an armed armistice — let neither side rule the other',final:true,
                  ok:function(X){X.f.outcome='fractured_armistice';X.f.settled=true;X.pts(4);return 'Both cliques keep their weapons and their silence. Izanagi is never spoken of aloud, and never truly put away.';}}
              ]
            }
          ]
        },

        /* ---- DELIBERATE SACRIFICE ROUTE (Ages 12+) ---- */
        {
          id:'sacrifice_gate',at:'*',t:'Hold the south gate · Pay the price',place:'The footbridge',i:'🩸',from:0,to:9,
          why:function(X){return isChild()?'Stay under cover.':done(X)?'The gate is already quiet.':'';},
          stages:[
            {
              x:'Children and blinded elders are still crossing the footbridge while zealots surge down the lane with drawn steel. There is no clean way to stop them.',
              ch:[
                {id:'sac_eye',t:'Burn your own eye to seal the bridge in a blinding loop',excl:'eye_choice',final:true,
                  ok:function(X){payEyeCost(X,'Sealed the Uchiha footbridge during the civil war');X.f.sacrifice='eye';X.f.outcome='izanagi_banned';X.f.settled=true;X.add('order',35);X.pts(8);return 'One eye turns permanently dark as the genjutsu locks the lane. The evacuees reach the far bank, and Naori’s decree holds at dawn.';}},
                {id:'sac_life',t:'Bar the gate from the burning side and give your life',excl:'eye_choice',final:true,
                  ok:function(X){X.f.sacrifice='life';X.f.outcome='izanagi_banned';X.f.settled=true;X.add('order',45);X.pts(10);X.kill('Held the Uchiha compound gate during the Year -10 civil war');return 'You drop the iron bar on your side of the timbers. The last child clears the bridge before the roof comes down on you.';}}
              ]
            }
          ]
        },

        /* ---- RETREAT ROUTE (Between Waves, All Ages) ---- */
        {
          id:'retreat',at:'*',t:'Withdraw from the compound',place:'The river wall',i:'🛶',from:0,to:9,
          why:function(X){return done(X)?'The civil war is already decided.':'';},
          stages:[
            {
              x:'Sparks rain onto the river reeds. If you pull back now, you keep your life and your eyes — and whoever is winning inside writes the clan’s law without you.',
              ch:[
                {id:'retreat_fast',t:'Vault the river wall and leave the compound behind',final:true,
                  ok:function(X){X.f.retreated=true;X.f.left=true;return 'You hit the cold gravel outside the wall and do not look back until the screaming fades.';}},
                {id:'retreat_wounded',t:'Haul two wounded clansmen out the drainage gate as you withdraw',final:true,
                  ok:function(X){X.f.retreated=true;X.f.evacuated=true;X.f.left=true;X.wound(5);X.pts(2);return 'You drag them into the reeds and bind their burns. Inside the walls, the fire settles the argument without you.';}}
              ]
            }
          ]
        },

        /* ---- CLOSE ROUTE (2 Choices — ZERO 1-Button Click-Throughs) ---- */
        {
          id:'close_war',at:'*',t:'Meet the dawn',place:'The Naka Shrine steps',i:'🌅',from:0,to:10,secret:true,
          why:function(X){return done(X)?'':'The compound is still burning.';},
          stages:[
            {
              x:'The fire has burned down to white ash over the fish shed. The elders are counting the dead and the blind.',
              ch:[
                {id:'sign_tally',t:'Put your name beside the elders’ tally',
                  ok:function(X){X.f.closed=true;X.pts(1);return 'The ink dries black on the cedar board. Your part in the night is recorded.';}},
                {id:'walk_away',t:'Wipe the soot from your sleeves and say nothing',
                  ok:function(X){X.f.closed=true;return 'You leave the shrine steps before the guard starts asking for names.';}}
              ]
            }
          ]
        }
      ],

      resolve:function(X){
        var f=X.f;
        var outcome=f.outcome;
        if(!outcome){
          if(f.retreated){
            outcome=X.m.order>=X.m.hubris?'izanagi_banned':'izanagi_victory';
          }else{
            outcome=X.m.order>=X.m.hubris?'izanagi_banned':'izanagi_victory';
          }
        }
        var izanagiBanned=(outcome==='izanagi_banned');

        /* Apply any unresolved canon deaths/spares cleanly without contradicting explicit player Kill/Spare choices */
        if(!f.baruDecided&&X.alive(BARU)&&izanagiBanned){
          X.die(BARU,'Fell during the Year -10 Uchiha civil war.',NAORI,'Naori Uchiha');
          f.killedActors[BARU]=true;
        }
        if(!f.raiDecided&&X.alive(RAI)&&outcome==='izanagi_victory'){
          X.die(RAI,'Killed by Baru’s faction during the Year -10 Uchiha civil war.',BARU,'Baru Uchiha');
          f.killedActors[RAI]=true;
        }
        if(!f.naoriDecided&&X.alive(NAORI)){
          X.spare(NAORI,izanagiBanned?'Survived the civil war, blind in one eye after casting Izanami.':'Survived the civil war and withdrew to the river ferry.');
        }
        if(!f.nakaDecided&&X.alive(NAKA)){
          X.spare(NAKA,izanagiBanned?'Survived after waking from Naori’s Izanami.':'Survived the civil war at the head of the Izanagi faction.');
        }

        var naoriAlive=X.alive(NAORI);
        var nakaAlive=X.alive(NAKA);
        var baruAlive=X.alive(BARU);
        var raiAlive=X.alive(RAI);
        var naoriBlinded=naoriAlive&&(izanagiBanned||f.sparedActors[NAORI]==='exiled_blind');

        var rescuers={};
        var pRec={id:'player',name:S.name||null,clan:S.clan||null};
        if(naoriAlive&&(f.naoriDecided==='spared'||f.side==='naori'||f.shieldedNaori||f.loopAnchored))rescuers[NAORI]=Object.assign({},pRec);
        if(nakaAlive&&(f.nakaDecided==='spared'||f.side==='naka'))rescuers[NAKA]=Object.assign({},pRec);
        if(baruAlive&&f.baruDecided==='spared')rescuers[BARU]=Object.assign({},pRec);
        if(raiAlive&&f.raiDecided==='spared')rescuers[RAI]=Object.assign({},pRec);

        var summary={
          outcome:outcome,
          route:f.child?'child':(f.retreated?'retreat':(f.sacrifice==='life'?'sacrifice':(f.side||'compound'))),
          izanagiBanned:izanagiBanned,
          naoriAlive:naoriAlive,
          nakaAlive:nakaAlive,
          baruAlive:baruAlive,
          raiAlive:raiAlive,
          naoriBlinded:naoriBlinded,
          eyeCost:f.eyeCost||null,
          sacrifice:f.sacrifice||null,
          retreated:!!f.retreated,
          spared:Object.assign({},f.sparedActors),
          killed:Object.assign({},f.killedActors),
          rescuers:rescuers,
          carry:Object.assign({},ensureCarry(f))
        };
        recordOutcome(X,summary);

        var text=[];
        if(f.sacrifice==='life'){
          text.push('They find your body behind the charred south-gate bar at first light. Every child from the cellar reached the river.');
        }else if(f.retreated){
          text.push(f.evacuated?'You carried two wounded clansmen clear of the wall, while the compound settled its own bloodline behind you.':'You withdrew over the river wall before the shrine doors fell.');
        }else if(f.child){
          text.push(f.witnessedIzanami?'You remember the spearhead hitting the flagstones twice in the same notch. By morning the adults are speaking in whispers.':'Smoke still clings to your hair when the elders open the cellar door.');
        }

        if(izanagiBanned){
          text.push('The Uchiha elders outlaw Izanagi as kinjutsu and seal Izanami in the Naka Shrine as its counter.');
          if(naoriAlive)text.push('Naori returns to the river ferry with one eye gone dark, working the brake by feel.');
          else text.push(wasHere(X,NAORI)?'Naori fell in the shrine; her decree outlives her.':'Naori was already gone; her decree outlives her.');
          if(nakaAlive)text.push('Naka lives — quiet, emptied of his old wager.');
          else text.push(wasHere(X,NAKA)?'Naka Uchiha did not leave the shrine steps alive.':'Naka Uchiha was already gone before this night.');
        }else if(outcome==='izanagi_victory'){
          text.push('The Izanagi faction breaks the shrine elders. Reality-rewriting ocular power remains permitted, and the compound fractures into jealous warlords.');
          if(!naoriAlive)text.push(wasHere(X,NAORI)?'Naori Uchiha died on the shrine floor; Izanami is lost before it can be written down.':'Naori was already gone; Izanami is lost before it can be written down.');
          else text.push('Naori is driven out to the river, blind and watched by guards offering barley for the names of witnesses.');
        }else{
          text.push('An armed, joyless armistice settles over the ash. Neither faction rules the shrine, and Izanagi lingers in secret.');
        }

        if(f.eyeCost&&f.eyeCost.paid){
          text.push('The night took your sight on one side. The dark does not lift at sunrise.');
        }

        var title=f.sacrifice==='life'?'The barred gate':
          izanagiBanned?'Izanagi outlawed':
          outcome==='izanagi_victory'?'The blinded tyranny':
          'Ash over the Naka Shrine';

        return {id:outcome,title:title,text:text};
      }
    });
  }

  var api={
    ID:'civilwar',
    YEAR:-10,
    EXTRA_CHARS:CIVILWAR_EXTRA_CHARS,
    TL:CIVILWAR_TL,
    registerChars:registerChars,
    eligible:eligible,
    payEyeCost:payEyeCost,
    ensureCarry:ensureCarry,
    installCombatCarryHooks:installCombatCarryHooks
  };

  if(typeof window!=='undefined'){
    window.CIVILWAR_EXTRA_CHARS=CIVILWAR_EXTRA_CHARS;
    window.CIVILWAR_TL=CIVILWAR_TL;
    window.CivilWarCrisis=api;
  }
  if(typeof module!=='undefined'&&module.exports){
    module.exports=api;
  }
})();
