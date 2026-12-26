// Summoning paths. A clan introduction is a recommendation, not an eligibility check.
// school, animal, home, summon attack, damage power, auxiliary effect, first test, correct action, trap, insight
var Paths154={
 slug:['Slug','slugs','Shikkotsu Forest','Healing Rain',120,{k:'h',v:14},'A hundred injured slugs lie beneath a cedar. Your hand can reach only one. Their bodies are parts of one elder.','Send chakra through the smallest fragment','Lift the largest fragment alone','Each part of the elder shares what you give it.'],
 cat:['Cat','cats','Lantern Alley','Moonlit Pounce',215,{k:'b',st:'speed',v:18,t:2},'Three cats stand on a moonlit roof. Two shadows fall uphill, toward the moon. Your teacher warned that mirages forget the light.','Follow the shadow pointing away from the moon','Follow the two matching shadows','The real cat flicks its tail and leads you across the tiles.'],
 toad:['Toad','toads','Mount Myōboku','Oil Cascade',195,{k:'t',s:'staggered',c:0.65,t:1},'Oil creeps up your arm. Every movement draws in more nature energy. Your fingertips begin to harden.','Hold still and release the surplus','Shake the oil off','The stone flakes away and a toad hands you a reed flute.'],
 snake:['Snake','snakes','Ryūchi Cave','Fang Coil',205,{k:'t',s:'bound',c:0.6,t:1},'Two tunnels breathe warm air. Only one has a pulse. A sleeping serpent guards the true passage.','Count the pauses between breaths','Take the tunnel with a steady draft','You slip past the sleeping guardian between breaths.'],
 hound:['Hound','hounds','Cedar Pass','Pack Pursuit',220,{k:'t',s:'bleeding',c:0.7,t:2},'A missing pup left tracks on both banks before the flood. A faint whimper comes from upwind.','Let the pack work into the wind','Follow the larger paw prints downstream','The pack finds the pup inside a hollow log.'],
 ape:['Ape','apes','Ironwood Ridge','Stone Staff',210,{k:'s',v:110,t:2},'An iron staff spans a ravine. The elder steps onto one end. The other end rises.','Balance the far end with your weight','Climb onto the elder’s end','For the first time, both ends hang perfectly still.'],
 hawk:['Hawk','hawks','Sky Needle','Diving Talons',270,null,'A hawk drops a feather over a cliff. Loose leaves spiral upward on your left. You must return the feather without spending chakra.','Ride the rising air on the left','Dive straight down after it','The updraft brings the feather back to your hand.'],
 deer:['Deer','deer','Stillwater Grove','Antler Ward',145,{k:'s',v:210,t:3},'Every hoofprint circles a clearing. A fawn waits there and the herd refuses to enter. A silver thread glints between the trees.','Trace the thread to its anchor','Drive the herd into the clearing','The snare falls loose. The fawn runs home.'],
 beetle:['Beetle','beetles','Amber Hollow','Swarm Veil',175,{k:'b',st:'stamina',v:18,t:3},'A colony shivers around its queen. Beetles near your hands glow brightly while the outer ring goes dark.','Spread the same chakra across the hive','Feed the queen more chakra','The entire chamber lights up at once.'],
 shark:['Shark','sharks','Moon Tide Reef','Reef Breaker',235,{k:'t',s:'knocked_back',c:0.55,t:1},'A reef shark circles in water too dark to see. A ripple touches your right wrist before your left.','Turn toward the first ripple','Turn toward the last ripple','The shark brushes your palm before it passes.']
};
var Homes154={};
Object.entries({
 slug:'senju terumi hanamori suzumori',cat:'uchiha yuhi kurama kurobane kisaragi',
 toad:'namikaze uzumaki clanless hoshikawa',snake:'kaguya shimura amakiri asagiri',
 hound:'hatake inuzuka fuma rindo',ape:'sarutobi akimichi yotsuki kurogane ishikawa shirogane',
 hawk:'hyuga otsutsuki hagoromo sabaku tsukishiro kazahana takamine misora kaminari',
 deer:'nara yamanaka yuki tsuchimori',beetle:'aburame kamizuru chikamatsu akaiwa arahama',
 shark:'hoshigaki hozuki sazanami aokawa yunagi'
}).forEach(function(pair){pair[1].split(' ').forEach(function(id){Homes154[id==='clanless'?id:'clan_'+id.toLowerCase()]=pair[0];});});
function sgActive154(f){return !!(f&&f.mode&&f.mode.k==='sage'&&f.mode.t>0&&!f.mode.gather);}
function pathHome154(){return Homes154[S.clan]||'toad';}
function pathState154(){
  var m=mdS(),tr=m.train;
  if(!m.path154){
    var old=tr&&tr.where||'',known=S.learned.st_mode_sage||S.learned.st_senju_sage_mode||m.sage;
    var k=/slug|shikkotsu/i.test(old)?'slug':/snake|ryūchi/i.test(old)?'snake':/toad|myōboku/i.test(old)?'toad':pathHome154();
    m.path154={key:tr?k:'',stage:known?3:tr?clamp(+tr.n||0,0,2):0};
  }
  if(tr)delete m.train;
  if(m.path154.stage===3){
    m.sage=1;S.learned.st_mode_sage=1;
    if(S.learned.st_senju_sage_mode||playerClans(S).indexOf('clan_senju')>=0)S.learned.st_senju_sage_mode=1;
  }
  return m.path154;
}
function pathLock154(){
  var a=pathState154();
  if(!S.alive)return 'This life is over.';
  if(!a.key)return S.age<6?'Sign a contract from age 6.':'';
  if(a.stage===3)return 'Mastered';
  if(S.age<12||S.level<20)return 'Trials open at age 12 and level 20.';
  if(a.year===curYear())return 'Return next year for the next trial.';
  if(!(S.actions>0))return 'You need one activity action.';
  return '';
}
function pathSign154(k){
  var a=pathState154(),p=Paths154[k];
  if(a.key||pathLock154()||!Object.prototype.hasOwnProperty.call(Paths154,k))return false;
  a.key=k;
  log('You signed the '+p[0]+' contract at '+p[2]+'. Summoning · '+p[3]+' unlocked.','good');save();return true;
}
function pathTrial154(a){
  var p=Paths154[a.key];
  if(!p||a.stage>=3)return null;
  if(a.stage===0)return [p[6],p[7],p[8],p[9]];
  if(a.stage===1)return ['The '+p[1]+' teach you to balance body, spirit and nature in equal shares. Your body and spirit each supply 12 units. A gust brings in 18 units of nature energy.','Release six units of nature energy','Absorb six more units of nature energy','Three equal streams meet. You can feel a heartbeat beneath the soil.'];
  return ['On your final night at '+p[2]+', the elder falls silent. You sense two pulses. One matches your breath exactly. The other quickens when the elder moves. Find your partner with your eyes shut.','Follow the changing pulse','Follow the pulse that matches your breath','You reach out. Your partner is already there.'];
}
function pathResolve154(key,stage,pass){
  var a=pathState154(),p=Paths154[key],t=pathTrial154(a);
  if(!t||a.key!==key||a.stage!==stage||pathLock154()||!useAction())return false;
  a.attempts=(a.attempts||0)+1;
  if(pass){
    a.stage++;a.year=curYear();a.result=t[3];
    log(p[0]+' trial '+a.stage+'/3 · '+a.result,'good');
    if(a.stage===3){mdUnlock(['st_mode_sage'],'You mastered '+p[0]+' Sage Mode. Gather for one turn, then deal 50% more damage for five turns.');pathState154();}
  }else{
    a.result='The elder stops the test. “Next time, try this.” '+t[1]+'.';
    log(p[0]+' trial · '+a.result,'info');
  }
  save();return true;
}
function pathOpen154(){
  var a=pathState154(),p=Paths154[a.key],h=pathHome154(),lock=pathLock154(),choices=[];
  var body='<p>One contract for this life. Summoning costs 55 chakra with a three-turn cooldown. Pass three trials to master Sage Mode.</p>';
  if(!p){
    body+='<p>Your introduction takes you to '+Paths154[h][2]+'. All schools welcome outsiders.</p>';
    [h].concat(Object.keys(Paths154).filter(function(k){return k!==h;})).forEach(function(k){
      var x=Paths154[k],fx=x[5],extra=!fx?'':fx.k==='h'?'heal '+fx.v+'%':fx.k==='s'?fx.v+' shield':fx.k==='b'?fx.st:fx.s.replace(/_/g,' ');
      var desc=x[3]+' · '+x[4]+' power'+(extra?' · '+extra:'');
      choices.push({text:(k===h?'★ ':'')+x[0]+' · '+x[2],fn:function(){
        var opts=[];if(!pathLock154())opts.push({text:'Sign the '+x[0]+' contract',fn:function(){if(pathSign154(k))pathOpen154();}});
        opts.push({text:'Back',fn:pathOpen154});
        queueModal({title:x[2],text:desc+'. This contract stays with you for life.'+(lock?' '+lock:''),choices:opts});
      }});
    });
  }else{
    body='<p>'+esc(p[2])+' · '+esc(p[3])+' · 55 chakra</p><p>'+['First encounter','Balancing nature','The blind vigil','Mastered'][a.stage]+' · '+a.stage+'/3 trials passed</p>'+(a.result?'<p>'+esc(a.result)+'</p>':'');
    if(!lock){
      var t=pathTrial154(a),stage=a.stage;
      body+='<p>'+esc(t[0])+'</p><p class="muted">Each attempt costs 1 action. Pass one trial per year.</p>';
      [true,false].forEach(function(pass){choices.push({text:t[pass?1:2],fn:function(){if(pathResolve154(a.key,stage,pass))pathOpen154();}});});
      if((stage+Object.keys(Paths154).indexOf(a.key)+(a.attempts||0))%2)choices.reverse();
    }
  }
  body+='<p>'+(lock&&lock!=='Mastered'?esc(lock)+' ':'')+'Sage Mode · Spend one turn gathering, then +50% damage on every attack for five turns. Activate once per fight under Buff.</p>';
  choices.push({text:'Close'});
  queueModal({title:p?p[0]+' Sage path':'Summoning contracts',html:body,choices:choices});
}
var pathPF154=playerFighter;
playerFighter=function(){
  var a=pathState154(),p=Paths154[a.key],f=pathPF154.apply(this,arguments);
  if(p){
    var fx=[{k:'d',p:p[4],s:'ninjutsu'}];if(p[5])fx.push(Object.assign({},p[5]));
    var id='tq_summon154_'+a.key;
    f.moves.push({tid:id,id:'t:'+id,name:'Summon · '+p[3],rank:'B',cat:'off',cost:55,cd:3,fx:fx,desc:'Contract with the '+p[1]+' of '+p[2]+'.',el:null});
    f.moves.forEach(function(m){if(m.tid==='tq_mode_sage')m.name=p[0]+' Sage Mode';});
  }
  return f;
};
combatAPI.playerFighter=playerFighter;
var pathBlock154=nodeBlock;
nodeBlock=function(n){
  if(S&&n&&n.id==='st_senju_sage_mode'&&!S.learned[n.id])return 'Pass the three Sage trials under Skills → Sage paths';
  return pathBlock154.apply(this,arguments);
};
var pathSkills154=skillsTab;
skillsTab=function(){return pathSkills154.apply(this,arguments).replace('<div class="st-top-r">','<div class="st-top-r"><button class="lib-open" data-sage154>Sage paths</button>');};
var pathClan154=mnClanHTML;
mnClanHTML=function(){
  var a=pathState154(),p=Paths154[a.key];
  return '<button class="btn" data-sage154>Summons · '+(p?p[0]+' contract · '+a.stage+'/3 trials':'Choose a Sage path')+'</button>'+pathClan154.apply(this,arguments);
};
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('click',function(e){
  if(!modalOn&&S&&e.target.closest&&e.target.closest('[data-sage154]'))pathOpen154();
});

// Jiraiya's introduction uses the same lifelong contract and trials as the Clan panel.
function mountainVisit(){
  if(!S.alive||!S.quests?.stories?.['canon-jiraiya']?.pupil||S.crisis?.active)return;
  var owner=S,a=pathState154(),m=S.mountain||(S.mountain={});
  function page(title,text,choices){
    queueModal({title:title,tag:'Mount Myōboku',text:text,choices:choices.concat([{text:'Leave the mountain'}])});
  }
  function earn(){
    if(S!==owner||m.trusted)return;
    m.trusted=true;save();mountainVisit();
  }
  if(a.key&&a.key!=='toad')return page('An old promise','The elder reads the mark on your palm. “You already gave your word to the '+Paths154[a.key][1]+'. Keep it.” Your contract and training stay with you.',[{text:'Resume your path',fn:pathOpen154}]);
  if(!m.trusted&&!a.key)return page('The empty sling','A little toad limps up the stairs carrying an empty sling. Far below, an egg rocks on the lip of a waterfall. “Don’t tell the elder. I said I could carry them all.”',[
    {text:'Tie the sling to your belt and climb down together',fn:earn},
    {text:'Call for the elder',fn:function(){
      page('Two pairs of hands','The elder catches the egg in his tongue. The little toad won’t look up. “And who’ll walk him home?”',[
        {text:'Sit beside him until he’s ready',fn:earn},
        {text:'Go on alone',fn:function(){log('The mountain path loops back to the empty sling.','info');}}
      ]);
    }}
  ]);
  if(!a.key)return page('A print beside your name','The little toad presses a muddy foot beside your name. “If you call, I’ll come.” Signing the toad contract closes the other summoning schools for this life.',[
    {text:'Sign the toad contract',fn:function(){if(S===owner&&pathSign154('toad'))mountainVisit();}}
  ]);
  if(a.stage<3)return pathOpen154();
  if(m.won)return page('Two muddy prints','Your partner keeps the sling over the door. Beside your first print there’s a much larger one now. “Next time you fall, I’ll be there.”',[]);
  page('The bell under the water','Your old partner vanishes under the pool. A bell rings in the reeds behind you. Win the spar after activating Sage Mode under Buff. You can try again if you miss the bell.',[
    {text:'Step onto the pool',fn:function(){
      if(S!==owner||m.won||S.crisis?.active)return;
      fight({kind:'spar',spar:true,noKS:true,lethal:false,rank:'A',enemy:stEnemy('The keeper of the bell',null,'A'),title:'Mount Myōboku · The bell under the water',
        onEnd:function(result,c){
          if(S!==owner||m.won)return;
          if(result==='win'&&c.p.modeUsed?.sage){
            m.won=true;WLEDGER.setFlag('mountain.bell',true);gainXP(250,'Mount Myōboku');
            log('You catch the bell before it sounds. Your partner lifts you out of the pond. · +250 XP','good');
          }else log('“You’re listening for the bell. Feel the water move first.” Return to the mountain to try again.','info');
          save();
        }});
    }}
  ]);
}
