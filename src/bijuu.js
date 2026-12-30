/* ---------- Tailed beasts & jinchūriki (bijuu.js, v0.5.117+) ----------
   Section 6 of Tiku's master spec (Dec 19) + approved ideas 18-20.
   Part 1 (this file's world layer): 9 canon bijū with home regions, canon holders by year, yearly wandering of wild beasts
   (region/tile data only; markers get drawn once the 500-tile map lands), 📰 sightings a year before a beast reaches you,
   calamity events (evacuate / fortify / drive off / speak), beasts remember you (S.bj.mem), 🐾 Tailed Beasts screen in ☰.
   Warring States: every beast is wild and nobody can be a jinchūriki (bjWS()).
   State: S.bj={loc:{k:region},nx:{k:region},st:{k:override},mem:{k:-100..100},seen:{k:1},cal:{year:k}}. Prefix bj*, api window.BJ. */
var BJ_K=['shukaku','matatabi','isobu','songoku','kokuo','saiken','chomei','gyuki','kurama'];
var BJ={};
var BJ_D={
 shukaku:{n:'One-Tail',tn:'Shukaku',t:1,e:'🦝',form:'a giant sand tanuki',reg:['wind','rivers'],vil:'village_suna',pw:'Sand & Magnet',
  mind:'A desert under a black sky. The sand shifts under your feet and a giant tanuki grins down at you.',
  pers:'loud, vicious, hates being sealed and calls everyone weaklings',sw:'a sandstorm that buries a caravan whole'},
 matatabi:{n:'Two-Tails',tn:'Matatabi',t:2,e:'🐈',form:'a burning blue cat',reg:['lightning','hot'],vil:'village_kumo',pw:'Blue Fire',
  mind:'A dark shrine lit by blue flames. A huge cat made of fire watches you with calm eyes.',
  pers:'polite and calm, the gentlest of the nine',sw:'blue flames that burn without smoke on the mountain passes'},
 isobu:{n:'Three-Tails',tn:'Isobu',t:3,e:'🐢',form:'a giant three-tailed turtle',reg:['water','waves'],vil:'village_kiri',pw:'Coral & Water',
  mind:'A quiet lake bed. Coral grows everywhere, and a shy turtle hides one eye behind its shell.',
  pers:'shy and quiet, hates fighting but hits hard when cornered',sw:'whirlpools and coral reefs that grow overnight'},
 songoku:{n:'Four-Tails',tn:'Son Gokū',t:4,e:'🦍',form:'a red-furred ape with lava in its mouth',reg:['earth','stone','grass'],vil:'village_iwa',pw:'Lava',
  mind:'A volcano crater. A proud red ape sits on a throne of cooled lava and demands its full title.',
  pers:'proud and hot-headed, insists on being called the Great Sage of the Water Curtain Cave',sw:'rivers of lava where no volcano stood'},
 kokuo:{n:'Five-Tails',tn:'Kokuō',t:5,e:'🐴',form:'a white horse-dolphin wreathed in steam',reg:['earth','falls'],vil:'village_iwa',pw:'Boil & Steam',
  mind:'A field of hot springs and white mist. A dignified horse with a dolphin face waits in silence.',
  pers:'formal and dignified, speaks little and judges carefully',sw:'boiling mist that cooks the fields'},
 saiken:{n:'Six-Tails',tn:'Saiken',t:6,e:'🐌',form:'a white slug spitting acid',reg:['water','rain'],vil:'village_kiri',pw:'Acid & Bubbles',
  mind:'A pale cave full of floating bubbles. A friendly slug waves its feelers at you.',
  pers:'cheerful and friendly, ends its sentences with a happy slurp',sw:'acid slime eating through village walls'},
 chomei:{n:'Seven-Tails',tn:'Chōmei',t:7,e:'🪲',form:'a giant rhinoceros beetle with six wings',reg:['falls','grass'],vil:'village_taki',pw:'Flight & Scale Powder',
  mind:'An endless summer sky over a waterfall. A huge beetle laughs and flies circles around you.',
  pers:'carefree and optimistic, the luckiest of the nine',sw:'a cloud of glittering scale powder that blinds whole patrols'},
 gyuki:{n:'Eight-Tails',tn:'Gyūki',t:8,e:'🐙',form:'an ox-headed giant with eight octopus tails',reg:['lightning','snow'],vil:'village_kumo',pw:'Ink',
  mind:'A storm-wrapped island in the sea. A huge ox-headed octopus sits cross-legged, like a monk.',
  pers:'stern but loyal, a true partner once it trusts you',sw:'the sea turning black with ink near Turtle Island'},
 kurama:{n:'Nine-Tails',tn:'Kurama',t:9,e:'🦊',form:'a giant nine-tailed fox',reg:['fire','rivers'],vil:'village_konoha',pw:'Negative-Emotion Sensing & Regeneration',
  mind:'A flooded sewer with a giant cage. Red eyes open in the dark behind the bars.',
  pers:'proud, bitter and full of hatred for humans, but the strongest of the nine',sw:'whole forests flattened by a storm of red chakra'}};
/* regions (nation-level keys the new world map can map tiles into) and neighbours for wandering */
var BJ_REG={fire:'the Land of Fire',wind:'the Land of Wind',earth:'the Land of Earth',lightning:'the Land of Lightning',water:'the Land of Water',
 uzu:'the Land of Whirlpools',rain:'the Land of Rain',grass:'the Land of Grass',falls:'the Land of Waterfalls',sound:'the Land of Rice Fields',
 snow:'the Land of Frost',hot:'the Land of Hot Water',rivers:'the Land of Rivers',waves:'the Land of Waves',stone:'the Land of Stone'};
var BJ_ADJ={fire:['rivers','grass','rain','waves','hot','sound','uzu','falls'],wind:['rivers','stone','rain'],earth:['stone','grass','falls','rain'],
 lightning:['hot','snow','water'],water:['waves','uzu','lightning'],uzu:['fire','water','waves'],rain:['fire','wind','earth','grass','rivers'],
 grass:['fire','earth','rain','falls'],falls:['fire','earth','grass'],sound:['fire','hot'],snow:['lightning'],hot:['fire','lightning','sound'],
 rivers:['fire','wind','rain'],waves:['fire','water','uzu'],stone:['earth','wind']};
var BJ_VREG={village_konoha:'fire',village_suna:'wind',village_iwa:'earth',village_kumo:'lightning',village_kiri:'water',village_uzushio:'uzu',
 village_ame:'rain',village_kusa:'grass',village_taki:'falls',village_oto:'sound'};
/* landmarks shown when a beast is near (tile names on the new map can reuse these) */
var BJ_LM={fire:['the Naka River','the Valley of the End','Tanzaku Quarters','the Forest of Death'],wind:['the Great Dunes','the Sunagakure cliffs'],
 earth:['the Kannabi Bridge','the Iwagakure quarries'],lightning:['Turtle Island','the Raikage cliffs','the Falls of Truth'],water:['the Mist lakes','the Bloody Mist harbour'],
 uzu:['the Whirlpool Straits'],rain:['the Amegakure towers'],grass:['the Grass plains'],falls:['the Hero’s Water falls'],sound:['the rice terraces'],
 snow:['the frozen coast'],hot:['the hot spring towns'],rivers:['the river delta'],waves:['the Great Naruto Bridge'],stone:['the stone gorges']};
/* canon holders: [fromYear, host name, char id or '', village]. Before the first entry the beast is wild.
   Kurama is sealed into Mito after the Valley of the End; the others are handed out at the first Kage Summit (year 7). */
var BJ_HOST={
 kurama:[[1,'Mito Uzumaki','char_mito_uzumaki','village_konoha'],[48,'Kushina Uzumaki','char_kushina_uzumaki','village_konoha'],[62,'Naruto Uzumaki','char_naruto_uzumaki','village_konoha']],
 shukaku:[[7,'Bunpuku','','village_suna'],[62,'Gaara','char_gaara_kazekage','village_suna']],
 matatabi:[[7,'','','village_kumo'],[50,'Yugito Nii','char_yugito_nii','village_kumo']],
 isobu:[[7,'','','village_kiri'],[48,'Yagura Karatachi','char_yagura_karatachi','village_kiri']],
 songoku:[[7,'','','village_iwa'],[30,'Rōshi','char_roshi','village_iwa']],
 kokuo:[[7,'','','village_iwa'],[40,'Han','char_han_iwa','village_iwa']],
 saiken:[[7,'','','village_kiri'],[60,'Utakata','char_utakata','village_kiri']],
 chomei:[[7,'','','village_taki'],[64,'Fū','','village_taki']],
 gyuki:[[7,'','','village_kumo'],[20,'Blue B','','village_kumo'],[55,'Killer B','char_killer_b','village_kumo']]};
/* Akatsuki takes most beasts in 76-78; after the Fourth War (80+) the freed beasts roam wild again */
var BJ_AKA={shukaku:78,matatabi:78,isobu:78,songoku:78,kokuo:78,saiken:78,chomei:78};

function bjS(){if(!S)return null;var b=S.bj;if(!b||typeof b!=='object'||Array.isArray(b))b=S.bj={};
  ['loc','nx','st','mem','seen','cal'].forEach(function(k){if(!b[k]||typeof b[k]!=='object')b[k]={};});return b;}
function bjY(){try{return curYear();}catch(e){return 0;}}
function bjWS(){try{if(window.WS&&typeof WS.active==='function'&&WS.active())return true;}catch(e){}return bjY()<0;}
function bjMyReg(){var v=S&&S.village;if(BJ_VREG[v])return BJ_VREG[v];try{var c=CLAN[S.clan];var cv=c&&c.villages&&c.villages[0]&&(c.villages[0].id||c.villages[0]);if(BJ_VREG[cv])return BJ_VREG[cv];}catch(e){}return 'fire';}
function bjLM(r){var l=BJ_LM[r]||[BJ_REG[r]];return l[Math.floor(R()*l.length)];}
function bjName(k){var d=BJ_D[k];return d.n+' ('+d.tn+')';}
/* who holds beast k in year y: {wild:1} | {host,cid,vil,you} | {aka:1} | {jar:1} */
function bjCanon(k,y){if(y<0||wsDiverged())return {wild:1};var L=BJ_HOST[k],h=null;for(var i=0;i<L.length;i++)if(y>=L[i][0])h=L[i];
  var tk=BJ_AKA[k]&&y>=BJ_AKA[k]?(window.AKA?AKA.taken(y):y<80):null;if(tk!=null)return tk?{aka:1}:{wild:1};
  if(!h)return {wild:1};var o={host:h[1],cid:h[2],vil:h[3]};
  if(o.cid&&S&&S.killed&&S.killed[o.cid]!=null)return {wild:1,freed:1};return o;}
function bjWho(k,y){var b=bjS();y=y==null?bjY():y;if(S&&S.jin&&S.jin.k===k)return {host:S.name,vil:S.village,you:1};
  if(S&&S.jin&&(S.jin.ex||[]).indexOf(k)>=0)return {host:S.name,vil:S.village,you:1,extra:1};
  var o=b&&b.st[k];if(o&&!(o.until!=null&&y>o.until)&&!(o.aka&&window.AKA&&!AKA.taken(y)))return o;return bjCanon(k,y);}
function bjWild(k,y){return !!bjWho(k,y).wild;}
function bjMem(k,d){var b=bjS();if(d)b.mem[k]=clamp((b.mem[k]||0)+d,-100,100);return b.mem[k]||0;}
function bjRemembers(k){var m=bjMem(k);return m>=30?'friend':m<=-30?'foe':'';}

/* yearly wandering: a wild beast stays put or moves to a neighbouring region inside its canon range (rarely beyond it) */
function bjWander(){var b=bjS(),y=bjY();BJ_K.forEach(function(k){if(!bjWild(k,y)){delete b.loc[k];delete b.nx[k];return;}var d=BJ_D[k];
  if(!b.loc[k])b.loc[k]=b.nx[k]||d.reg[Math.floor(R()*d.reg.length)];else if(b.nx[k])b.loc[k]=b.nx[k];
  var cur=b.loc[k],opts=(BJ_ADJ[cur]||[]).filter(function(r){return d.reg.indexOf(r)>=0||R()<0.15;});
  b.nx[k]=R()<0.45&&opts.length?opts[Math.floor(R()*opts.length)]:cur;});}

/* 📰 sightings (idea 18) and calamities */
function bjNews(){var b=bjS(),y=bjY(),me=bjMyReg(),lines=[];
  BJ_K.forEach(function(k){if(!b.loc[k])return;var d=BJ_D[k];
    if(b.nx[k]===me&&b.loc[k]!==me){lines.push('Travellers report '+d.form+' moving toward '+BJ_REG[me]+' from '+BJ_REG[b.loc[k]]+'. Elders say it is the '+d.n+'.');b.seen[k]=1;}
    else if(b.loc[k]!==me&&(BJ_ADJ[me]||[]).indexOf(b.loc[k])>=0&&R()<0.35){lines.push('Sighting near '+bjLM(b.loc[k])+': '+d.sw+'. People blame the '+d.n+'.');b.seen[k]=1;}});
  lines.slice(0,2).forEach(function(t){log('📰 Beast sighting: '+t,'info');});}
function bjCalamity(){var b=bjS(),y=bjY(),me=bjMyReg();if(b.cal[y])return;
  var here=BJ_K.filter(function(k){return b.loc[k]===me;});if(!here.length||S.age<5)return;
  var k=here[Math.floor(R()*here.length)],d=BJ_D[k],p=bjWS()?0.55:0.35;if(R()>p)return;b.cal[y]=k;b.seen[k]=1;
  var where=bjWS()?(cname(S.clan)+' lands'):vname(S.village),rem=bjRemembers(k);
  var ch=[
   {text:'🏃 Evacuate everyone',fn:function(){S.rep=Math.max(0,(S.rep||0)+2);log('🏃 You lead the evacuation. The '+d.n+' passes through '+where+'; homes are lost, but almost nobody dies.','info');bjNote(k,'evac');}},
   {text:'🧱 Fortify and hold',fn:function(){if(R()<0.5+(S.level||1)/200){S.rep=(S.rep||0)+6;log('🧱 Walls and seals hold. The '+d.n+' batters '+where+' for a night and moves on.','good');}else{S.health=clamp(S.health-15,1,100);log('🧱 The walls break. The '+d.n+' tears through '+where+' and you are hurt pulling people out of the rubble.','bad');}bjNote(k,'fort');}},
   {text:'⚔️ Drive it off',fn:function(){bjFightBeast(k,'drive',function(){S.rep=(S.rep||0)+15;gainXP(800,'tailed beast');bjMem(k,-15);log('⚔️ You drive the '+d.n+' out of '+where+'. People will tell this story for years. The beast will remember your face.','good');bjNote(k,'drive');},
     function(){S.health=clamp(S.health-30,1,100);log('⚔️ The '+d.n+' swats you aside like a fly and you wake up in the ruins.','bad');bjNote(k,'lost');});}}];
  if(rem==='friend'||(S.bj.legend&&S.bj.legend.names))ch.push({text:'🙏 Speak to '+d.tn+' by name',fn:function(){bjMem(k,5);S.rep=(S.rep||0)+10;log('🙏 You call '+d.tn+' by name. '+(rem==='friend'?'It remembers you. ':'')+'The '+d.n+' snorts, turns around and leaves '+where+' in peace.','good');bjNote(k,'spoke');}});
  try{if(hasKG('kg_mokuton'))ch.push({text:'🌳 Bind it with Wood Release',fn:function(){bjMem(k,-5);S.rep=(S.rep||0)+20;gainXP(1000,'tailed beast');log('🌳 Wooden pillars rise out of the ground and pin the '+d.n+'. You hold it until it calms down and slinks away.','good');bjNote(k,'wood');}});}catch(e){}
  stModal(d.e+' The '+d.n+' is here!',d.form.charAt(0).toUpperCase()+d.form.slice(1)+' walks out of '+bjLM(me)+' straight into '+where+'.'+(rem==='foe'?' It remembers you and roars with hate.':rem==='friend'?' It sniffs the air as if it knows you.':'')+' What do you do?',ch);}
function bjNote(k,what){var b=bjS();b.hist=b.hist||[];b.hist.push({y:bjY(),k:k,w:what});if(b.hist.length>40)b.hist.shift();}
/* a wild beast as an enemy: S-tier, a lot of HP, its own power */
function bjBeastFoe(k,lvAdj,mind){var d=BJ_D[k],e=stEnemy(d.n+' '+d.tn,null,'S',(lvAdj||0)+(mind?0:d.t*2));e.name=d.e+' '+d.tn+' the '+d.n;e.beast=k;e.hpX=mind?1+d.t*0.04:1.5+d.t*0.15;return e;}
function bjFightBeast(k,why,win,lose){var d=BJ_D[k];fight({kind:'duel',rank:'S',title:d.e+' '+d.tn+' the '+d.n,enemy:bjBeastFoe(k,why==='drive'?-6:0),lethal:false,bj:k,
  onEnd:function(r){try{if(r==='win')win();else if(lose)lose();}catch(e){if(window.SL_DEBUG)throw e;}save();}});}
var _bjEF=enemyFighter;enemyFighter=function(en){var f=_bjEF.apply(this,arguments);if(en&&en.beast&&en.hpX){f.maxhp=Math.round(f.maxhp*en.hpX);f.hp=f.maxhp;}return f;};

function bjYear(){if(!S||!S.alive)return;bjS();bjWander();bjNews();bjCalamity();}
var _bjAge=ageUp;ageUp=function(){var a=S&&S.age;var r=_bjAge.apply(this,arguments);if(S&&S.alive&&S.age!==a){try{bjYear();}catch(e){if(window.SL_DEBUG)throw e;}}return r;};

/* 🐾 Tailed Beasts screen */
function bjWhere(k){var w=bjWho(k),b=bjS();
  if(w.you)return bjHid()?'People change the subject when you ask about this one':'Sealed inside you';if(w.aka)return 'Sealed in Akatsuki’s Gedō Statue';if(w.jar)return 'Sealed in a jar you keep';
  if(w.wild)return b.loc[k]?'Wild, roaming '+BJ_REG[b.loc[k]]:'Wild, whereabouts unknown';
  return 'Sealed in '+(w.host||'a host')+' ('+vname(w.vil)+')';}
function bjScreen(){var b0=bjS();BJ_K.forEach(function(k){if(!b0.loc[k]&&bjWild(k))b0.loc[k]=BJ_D[k].reg[Math.floor(R()*BJ_D[k].reg.length)];});var y=bjY(),h='<div class="muted">Year '+y+(bjWS()?' · Warring States: all nine roam free, nobody can hold one.':'')+'</div>';
  if(bjHid())h+='<div class="card"><b>❔ ???</b><br><span class="muted">You’ve asked about the tailed beasts. People change the subject. All of them, at the same time.</span></div>'; // a list with one gap would give it away
  else BJ_K.forEach(function(k){var d=BJ_D[k],m=bjMem(k),rem=m>=30?' · 💚 remembers you kindly':m<=-30?' · 💢 remembers you with hate':'';
    h+='<div class="card"><b>'+d.e+' '+esc(d.n)+'</b> · '+esc(S.bj.legend&&S.bj.legend.names||S.jin&&S.jin.k===k&&(S.jin.tn||S.jin.bk&&S.jin.bk.name)?d.tn:(S.bj.seen[k]?d.tn:'???'))+'<br><span class="muted">'+esc(bjWhere(k))+' · '+esc(d.pw)+rem+'</span></div>';});
  var ch=(typeof bjActs==='function'?bjActs():[]).concat([{text:'Close'}]);
  queueModal({title:'🐾 The nine tailed beasts',html:h,choices:ch});}
var _bjMenu=menu;menu=function(){_bjMenu();var cl=$('m-close');if(!cl||!S)return;
  cl.insertAdjacentHTML('beforebegin','<button class="btn" id="m-bj">🐾 Tailed beasts</button>');$('m-bj').onclick=function(){$('menu').classList.remove('on');bjScreen();};};

/* ---------- Part 2: becoming a jinchūriki (Founding era+ only) ----------
   Chosen at birth (village holds a beast that year), chosen by the Kage (Chūnin+, rep 60), or capture at Apex power:
   track a wild beast or defeat an enemy host, then seal it into yourself, your child, a clanmate, your village, a jar, or let it go.
   Jarred beasts can be shared out at the first Five Kage Summit (years 7-12). */
var BJ_TAIL2K={1:'shukaku',2:'matatabi',3:'isobu',4:'songoku',5:'kokuo',6:'saiken',7:'chomei',8:'gyuki',9:'kurama'};
/* a host who has not been told yet (beast.js): nothing on any screen may name the beast */
function bjHid(){return !!(window.BEAST&&BEAST.hidden());}
function bjTale(){return S&&S.jin&&S.jin.bk||null;} // this beast has a story of its own
function bjFixJin(){if(S&&S.jin&&!S.jin.k){S.jin.k=BJ_TAIL2K[S.jin.n]||'kurama';if(S.learned&&S.learned.st_bijuu_bomb){S.jin.tn=1;S.jin.path='bond';['st_jin_v2','st_jin_part','st_jin_full'].forEach(function(id){S.learned[id]=1;});}}if(S&&S.jin){var j=S.jin;j.path=j.path||'hostile';j.ex=j.ex||[];j.resp=j.resp||0;j.fw=j.fw||0;j.b=BJ_D[j.k].n;j.n=BJ_D[j.k].t;if(window.BEAST)BEAST.fix();}}
function bjVilBeasts(v,y){return BJ_K.filter(function(k){var w=bjWho(k,y);return !w.you&&!w.wild&&!w.aka&&!w.jar&&w.vil===v;});}
function bjMakeHost(k,how,bond,o){var d=BJ_D[k],y=bjY(),b=bjS(),prior=bjWS()?null:bjWho(k,y);if(bjWS())return false;
  if(bjRemembers(k)==='friend')bond=(bond||0)+30;
  S.jin={b:d.n,n:d.t,k:k,bond:clamp(bond==null?5:bond,0,100),y:y,path:'hostile',tn:0,fw:0,resp:0,ex:[],how:how};
  var w=bjCanon(k,y);if(w.vil)b.st[k]={host:S.name,vil:S.village,you:1};delete b.loc[k];delete b.nx[k];
  if(window.BEAST&&BEAST.has(k)){BEAST.attach(how,prior,o);if(!bjHid())b.seen[k]=1;if(how==='birth')S.rep=Math.max(0,(S.rep||0)-5);bjNote(k,'host');return true;} // it has a story: no label, no powers yet
  b.seen[k]=1;
  var why={birth:d.e+' As a baby you were made a jinchūriki: the '+d.n+' is sealed inside you. People in the village stare at you.',
    chosen:d.e+' The old jinchūriki is gone. The Kage chooses you to carry the '+d.n+'.',
    capture:d.e+' You seal the '+d.n+' into your own body. Its chakra floods every vein.'}[how]||d.e+' The '+d.n+' is sealed inside you.';
  mdUnlock(['st_mode_bijuu'],why);if(how==='birth')S.rep=Math.max(0,(S.rep||0)-5);bjNote(k,'host');return true;}
function bjHostRoll(){if(!S||!S.alive||bjWS())return;bjFixJin();if(S.jin)return;if(window.BEAST)BEAST.bornRoll();} // no yearly dice any more: chosen as a child, sealed in a crisis, or your own hunt
function bjKnows(t){var ok=false;Object.keys(S.learned||{}).forEach(function(id){if(ok)return;var n=findNode(id);if(n&&(n.technique_ids||[]).indexOf(t)>=0)ok=true;});return ok;}
/* Apex power: Wood Release, Eternal Mangekyō, Rinnegan / Rinne Sharingan, or grandmaster sealing */
function bjApex(){if(!S)return false;try{if(hasKG('kg_mokuton')||hasKG('kg_eternal_mangekyo_sharingan')||hasKG('kg_rinnegan')||hasKG('kg_rinne_sharingan'))return true;}catch(e){}
  return bjKnows('tq_uzumaki_eight_trigrams_seal')||bjKnows('tq_uzumaki_reaper_death_seal')||(bjKnows('tq_uzumaki_sealing_mastery')&&bjKnows('tq_uzumaki_four_symbols_seal'));}
function bjApexWhy(){return 'Needs Apex power: Wood Release, Eternal Mangekyō, Rinnegan, or grandmaster sealing (Eight Trigrams or Reaper Death Seal)';}
function bjMulti(){return !!(S.jin&&S.jin.tn&&bjApex()&&(S.level||1)>=70);}
function bjKids(){return (S.kids||[]).filter(function(c){return c&&c.alive!==false&&(c.age||0)<=14;});}
function bjSealChoice(k,src){var d=BJ_D[k],b=bjS(),y=bjY(),ch=[];b.st[k]={wild:1,loose:1};
  if(!S.jin)ch.push({text:'🫀 Seal it into yourself',fn:function(){delete b.st[k];bjMakeHost(k,'capture',src==='wild'?10:0);}});
  else if(bjMulti())ch.push({text:'🫀 Seal it into yourself as a second beast',fn:function(){S.jin.ex.push(k);b.st[k]={host:S.name,vil:S.village,you:1};log(d.e+' You seal the '+d.n+' next to the '+BJ_D[S.jin.k].n+'. Two voices argue inside your head now.','good');bjTen();}});
  bjKids().slice(0,2).forEach(function(c){ch.push({text:'👶 Seal it into your child '+c.name,fn:function(){b.st[k]={host:c.name,vil:S.village,kid:1};c.jin=k;log(d.e+' You seal the '+d.n+' into '+c.name+'. Your child will grow up with a beast inside.','info');}});});
  if(S.clan&&S.clan!=='clanless')ch.push({text:'🧑 Seal it into a '+cname(S.clan)+' volunteer',fn:function(){b.st[k]={host:'a '+cname(S.clan)+' volunteer',vil:S.village,clan:S.clan};S.rep=(S.rep||0)+5;log(d.e+' A '+cname(S.clan)+' volunteer becomes the '+d.n+' jinchūriki. The clan’s power grows.','good');}});
  if(S.village&&S.village!=='village_none')ch.push({text:'🏯 Hand it to '+vname(S.village),fn:function(){b.st[k]={host:'',vil:S.village};S.rep=(S.rep||0)+12;log(d.e+' You bring the '+d.n+' home. '+vname(S.village)+' now holds it.','good');}});
  ch.push({text:'🏺 Keep it in a sealing jar',fn:function(){b.st[k]={jar:1};log(d.e+' You seal the '+d.n+' into a jar and hide it.','info');}});
  ch.push({text:'🕊️ Let it go free',fn:function(){b.st[k]={wild:1};b.loc[k]=bjMyReg();bjMem(k,35);S.rep=(S.rep||0)+2;log(d.e+' You break the seal and step back. '+d.tn+' looks at you for a long time, then leaves. It will remember this.','good');}});
  stModal(d.e+' The '+d.n+' is beaten','It lies exhausted in front of you. What do you do with it?',ch);}
function bjTrack(k){var d=BJ_D[k],b=bjS();b.trY=S.age;bjFightBeast(k,'track',function(){gainXP(1500,'tailed beast');S.rep=(S.rep||0)+10;bjMem(k,-10);bjSealChoice(k,'wild');},
  function(){S.health=clamp(S.health-35,1,100);bjMem(k,-10);log(d.e+' '+d.tn+' throws you through a hillside. You crawl away alive.','bad');});}
function bjHuntHost(k){var w=bjWho(k),d=BJ_D[k],b=bjS(),y=bjY();b.hhY=S.age;var nm=w.host||('the '+vname(w.vil)+' jinchūriki');
  var en=stEnemy(nm,w.cid||null,'S',4);if(!w.cid)en.name=nm.charAt(0).toUpperCase()+nm.slice(1);
  stFight(d.e+' Hunt the '+d.n+' host',en,'S',function(){if(w.cid){S.killed=S.killed||{};S.killed[w.cid]=y;}S.rep=(S.rep||0)+8;gainXP(1800,'jinchūriki hunt');
    b.hate=b.hate||{};b.hate[w.vil]=(b.hate[w.vil]||0)+1;log('⚔️ You defeat '+nm+' and tear the '+d.n+' out of the seal. '+vname(w.vil)+' will never forgive this.','good');bjSealChoice(k,'host');},
    function(){S.health=clamp(S.health-40,1,100);log('⚔️ '+nm+' takes the '+d.n+'’s cloak and beats you back.','bad');});}
/* actions on the Tailed Beasts screen */
function bjActs(){var b=bjS(),y=bjY(),A=[];if(bjWS())return A;var apex=bjApex();
  BJ_K.forEach(function(k){var w=bjWho(k),d=BJ_D[k];
    if(w.wild&&b.loc[k]&&b.trY!==S.age)A.push({text:'🧭 Track the '+d.n+' ('+BJ_REG[b.loc[k]]+')',fn:function(){if(!bjApex()){toast(bjApexWhy());log('🧭 You find its tracks, but you are not strong enough to face the '+d.n+'. '+bjApexWhy()+'.','info');return;}bjTrack(k);}});
    else if(apex&&w.host&&!w.you&&w.vil!==S.village&&!w.kid&&b.hhY!==S.age)A.push({text:'⚔️ Hunt the '+d.n+' host ('+(w.host||'unnamed')+', '+vname(w.vil)+')',fn:function(){bjHuntHost(k);}});
    else if(w.jar&&S.village&&S.village!=='village_none')A.push({text:'🏺 Hand the jarred '+d.n+' to '+vname(S.village),fn:function(){b.st[k]={host:'',vil:S.village};S.rep=(S.rep||0)+10;log(d.e+' You give the jarred '+d.n+' to '+vname(S.village)+'.','good');}});});
  return A.slice(0,8);}
/* first Five Kage Summit: share out jarred beasts */
function bjSummit(){var b=bjS(),y=bjY();if(b.summit||y<7||y>12)return;var jar=BJ_K.filter(function(k){return bjWho(k).jar;});if(!jar.length)return;b.summit=y;
  stModal('🏯 The first Five Kage Summit','The new Kage meet. Everyone knows you hold '+jar.length+' tailed beast'+(jar.length>1?'s':'')+' in sealing jars. What do you do with them?',[
   {text:'🤝 Share them out to keep the balance',fn:function(){jar.forEach(function(k){b.st[k]={host:'',vil:BJ_D[k].vil};});S.rep=(S.rep||0)+30;b.peace=y;log('🤝 You hand the beasts to the villages. The Kage bow to you. The balance holds, for now.','good');}},
   {text:'🏯 Keep them for '+vname(S.village&&S.village!=='village_none'?S.village:'village_konoha'),fn:function(){var v=S.village&&S.village!=='village_none'?S.village:'village_konoha';jar.forEach(function(k){b.st[k]={host:'',vil:v};});S.rep=(S.rep||0)+10;b.fear=(b.fear||0)+jar.length;log('🏯 You keep the beasts for '+vname(v)+'. The other Kage leave the summit angry and afraid.','info');}},
   {text:'💰 Sell them to the highest bidders',fn:function(){jar.forEach(function(k){b.st[k]={host:'',vil:pickA(['village_suna','village_kumo','village_kiri','village_iwa','village_taki'])};});S.ryo=(S.ryo||0)+jar.length*50000;log('💰 You sell the beasts for '+fmt(jar.length*50000)+' ryō. Kage whisper that you put a price on living weapons.','info');}}]);}
function bjTen(){}
/* ---------- Part 3: mindscapes, hostile / force / bond paths, jinchūriki skill tree ----------
   Hostile phase (default): big passive chakra + regen, village fear, berserk cloak when HP drops low in a fight.
   Force path: beat your beast in a mindscape boss duel (once a year) to rip its chakra out: Version 2, then Partial Transformation.
   Bond path: talk every year; bond 40 Version 2, 60 Partial, then it tells you its true name: Full Bijū Mode, Bijūdama,
   and it breaks you out of any genjutsu. Tree (branch 'jin'): Tailed Beast Mode (V1) → V2 → Partial → Full → Bijūdama + the beast's own jutsu. */
var BJ_T={
 tq_jin_shukaku:['Shukaku: Drilling Air Bullet','wind',1700,'staggered',0.6,'Shukaku puffs up and spits a huge ball of compressed air.'],
 tq_jin_matatabi:['Matatabi: Blue Fire Claws',null,1600,'burning',0.8,'Claws of blue cat-fire that keep burning.'],
 tq_jin_isobu:['Isobu: Coral Palm','water',1500,'bound',0.7,'Coral grows over the target and locks it in place.'],
 tq_jin_songoku:['Son Gokū: Scorching Stream Rock',null,1800,'burning',0.8,'Spits a rain of molten lava rocks.'],
 tq_jin_kokuo:['Kokuō: Steam-Powered Charge',null,1800,'staggered',0.7,'A steam-boosted ramming charge with the strength of a horse.'],
 tq_jin_saiken:['Saiken: Corrosive Acid Slime',null,1600,'poisoned',0.8,'Bubbles of acid that eat through armour and skin.'],
 tq_jin_chomei:['Chōmei: Blinding Scale Powder','wind',1200,'blinded',0.8,'Six wings beat a cloud of glittering scale powder into the enemy’s eyes.'],
 tq_jin_gyuki:['Gyūki: Octopus Ink Spray','water',1300,'blinded',0.75,'A wall of black ink, then eight tails strike from inside it.'],
 tq_jin_kurama:['Kurama: Chakra Arms',null,1900,'bound',0.6,'Red chakra arms grab the enemy from far away and slam them down.']};
(function(){Object.keys(BJ_T).forEach(function(id){var x=BJ_T[id];x[2]=Math.round(x[2]*1.5);if(!D.techs[id])D.techs[id]={n:x[0],r:'S',t:'ninjutsu',na:x[1],c:180,cd:4,e:[{k:'d',p:x[2],s:'ninjutsu'},{k:'t',s:x[3],c:x[4],t:2}],p:x[2],g:'off',cl:'canon',o:1,x:1,d:x[5]+' Jinchūriki of this beast only.'};});
  OPEN_BR.jin='🦊 Jinchūriki';
  var mk=function(id,name,req,tech,txt,ord){var n=OPEN_BY_ID[id];if(n){n.branch='jin';n.bj=1;n.requires=req;n.bjo=ord;return;}n={id:id,type:'technique',name:name,rank:'S',branch:'jin',technique_ids:tech?[tech]:[],requires:req,requirements:{min_level:1,min_stats:{}},sp_cost:0,open:1,src:'bijuu',bj:1,bjo:ord,effects:txt?[{text:txt}]:[]};OPEN_NODES.push(n);OPEN_BY_ID[id]=n;};
  mk('st_mode_bijuu','Tailed Beast Mode (Version 1 Cloak)',[],'tq_mode_bijuu',null,1);
  mk('st_jin_v2','Version 2 Cloak',['st_mode_bijuu'],null,'Tailed Beast Mode becomes Version 2: +45% damage.',2);
  mk('st_jin_part','Partial Transformation',['st_jin_v2'],null,'Version 2 grows into a partial beast body: +52% damage and a chakra shield.',3);
  mk('st_jin_full','Full Bijū Mode',['st_jin_part'],null,'Full Bijū Mode: +60% damage, a big chakra shield and no loss of control.',4);
  mk('st_bijuu_bomb','Tailed Beast Bomb (Bijūdama)',['st_jin_full'],'tq_bijuu_bomb',null,5);
  BJ_K.forEach(function(k){mk('st_jin_'+k,BJ_T['tq_jin_'+k][0],['st_mode_bijuu'],'tq_jin_'+k,null,6);});})();
function bjMine(n){return !n.id.indexOf('st_jin_')&&BJ_K.indexOf(n.id.slice(7))>=0;}
var _bjVis=nodeVisible;nodeVisible=function(n){if(n&&n.bj){if(!S||!S.jin||bjHid())return !!(S&&S.learned[n.id]);if(bjMine(n))return n.id.slice(7)===S.jin.k||S.jin.ex.indexOf(n.id.slice(7))>=0||!!S.learned[n.id];return true;}return _bjVis.apply(this,arguments);};
var _bjBlock=nodeBlock;nodeBlock=function(n){if(n&&n.bj){if(S.learned[n.id])return 'learned';if(!S.jin||bjHid())return 'Jinchūriki only';if(bjTale())return 'Part of your story with '+BEAST.name();
  return {st_jin_v2:'Bond 40, or beat your beast in the mindscape',st_jin_part:'Bond 60, or beat your beast twice',st_jin_full:'Learn your beast’s true name (bond path)',st_bijuu_bomb:'Learn your beast’s true name (bond path)'}[n.id]||'Bond 25 with your beast, or beat it once';}
  return _bjBlock.apply(this,arguments);};
var _bjPool=techPool;techPool=function(rk){return _bjPool.apply(this,arguments).filter(function(id){return id.indexOf('tq_jin_')!==0;});};
function bjGive(ids,why){var nw=ids.filter(function(id){return !S.learned[id];});if(!nw.length)return;mdUnlock(nw,why);}
/* path unlocks, checked every year and after mindscape visits */
function bjPath(){var j=S&&S.jin;if(!j)return;if(bjTale())return BEAST.sync();var d=BJ_D[j.k];
  if(j.bond>=25||j.fw>=1)bjGive(['st_jin_'+j.k],d.e+' '+d.tn+' lends you its own power: '+BJ_T['tq_jin_'+j.k][0]+'.');
  (j.ex||[]).forEach(function(k){bjGive(['st_jin_'+k],BJ_D[k].e+' Your second beast lends you '+BJ_T['tq_jin_'+k][0]+'.');});
  if(j.bond>=40||j.fw>=1)bjGive(['st_jin_v2'],d.e+' The '+d.n+'’s chakra boils over your skin: Version 2 Cloak.');
  if(j.bond>=60||j.fw>=2)bjGive(['st_jin_part'],d.e+' Bones and tails of chakra grow out of your cloak: Partial Transformation.');
  if(j.tn)bjGive(['st_jin_full','st_bijuu_bomb'],d.e+' You and '+d.tn+' become one: Full Bijū Mode and the Tailed Beast Bomb.');
  if(j.tn||j.bond>=40)j.path=j.tn?'bond':(j.path==='force'?'force':'hostile');}
function bjVer(){if(!S||!S.jin)return 1;var L=S.learned;if(L.st_jin_full||(L.st_bijuu_bomb&&S.jin.tn))return 3;if(L.st_jin_v2||L.st_jin_part)return 2;return 1;}
mdVer=function(){return bjVer();};
/* chance per turn the cloak burns you (modes.js asks this) */
function bjLoseCh(v){var j=S&&S.jin;if(!j)return v===1?0.2:0.1;if(j.bk)return 0; /* beast.js: the fight inside */if(j.tn)return 0;var p=v===1?0.2:0.1;return j.path==='force'?p*0.5:p;}
/* talk lines: [hostile, warming, partner] */
var BJ_LINES={
 shukaku:['“Let me out and I’ll crush you first! Hyahaha!”','“You don’t sleep much, huh? Good. Neither do I.”','“Fine, fine. You’re not the worst brat I’ve been stuck in.”'],
 matatabi:['“Please leave me be. I have had enough of humans for a while.”','“You are kinder than the last one. Thank you.”','“Let us burn together, partner.”'],
 isobu:['“…Go away.”','“You… didn’t try to hurt me today. Okay.”','“I’ll hide you inside my shell. Always.”'],
 songoku:['“I am the Great Sage of the Water Curtain Cave! Not your pet monkey!”','“Hmph. You remembered my title. Keep it up.”','“A brother-in-arms worthy of the Monkey King!”'],
 kokuo:['“I have nothing to say to a jailer.”','“Your path is honest. I will watch it.”','“Run, and I will run beside you.”'],
 saiken:['“Slurp… you’re not going to hurt me, are you?”','“You talked to me again! I like you, slurp!”','“Friends forever, slurp slurp!”'],
 chomei:['“Boo! Ha, you jumped! Being sealed is so boring.”','“Lucky you, you’ve got the luckiest beast!”','“Let’s fly! Nothing can catch us!”'],
 gyuki:['“A host who can’t control me is just a cage with legs.”','“Your training is getting better. Not bad.”','“We are a team. Fist bump.”'],
 kurama:['“Hand yourself over to your hatred, brat. I will be waiting.”','“…Hmph. You keep coming back. Annoying.”','“Fine. Let’s show them what we can do… partner.”']};
function bjTier(){var b=S.jin.bond;return S.jin.tn||b>=70?2:b>=35?1:0;}
function bjTalk(){if(bjTale()){var tb=BEAST.talk();if(tb)render();return;}var j=S.jin,d=BJ_D[j.k];if(j.ty===S.age){toast('You already spoke with '+(j.tn?d.tn:'the '+d.n)+' this year.');return;}j.ty=S.age;
  var g=ri(6,14)+(bjRemembers(j.k)==='friend'?4:0);if(j.path==='force')g=Math.round(g*0.6);j.bond=clamp(j.bond+g,0,100);bjMem(j.k,2);
  if(j.bond>=85&&!j.tn){j.resp++;}
  log(d.e+' Mindscape: '+BJ_LINES[j.k][bjTier()]+' (bond '+j.bond+'/100)','info');
  if(!j.tn&&j.resp>=3){j.tn=1;bjMem(j.k,20);log(d.e+' “You have earned it. My name is '+d.tn+'.” The '+d.n+' tells you its true name. It will never let a genjutsu hold you again.','good');}
  bjPath();save();render();}
function bjForce(){if(bjTale())return;var j=S.jin,d=BJ_D[j.k];if(j.fy===S.age){toast('You already fought your beast this year.');return;}j.fy=S.age;
  fight({kind:'duel',rank:'S',title:d.e+' Tug-of-war with the '+d.n,enemy:bjBeastFoe(j.k,-6,1),lethal:false,bj:j.k,onEnd:function(r){try{
    if(r==='win'){j.fw++;if(!j.tn)j.path='force';j.bond=clamp(j.bond-8,0,100);bjMem(j.k,-8);log(d.e+' You pin the '+d.n+' down in your mind and rip its chakra away. It snarls: “You’ll regret this.”','good');}
    else{S.health=clamp(S.health-25,1,100);j.bond=clamp(j.bond-5,0,100);j.rage=(j.rage||0)+1;log(d.e+' The '+d.n+' throws you out of your own mind. You wake up shaking.','bad');}
    bjPath();}catch(e){if(window.SL_DEBUG)throw e;}save();}});}
function bjMind(){if(!S||!S.jin)return;bjFixJin();if(bjTale())return BEAST.screen();var j=S.jin,d=BJ_D[j.k];
  var h='<div class="card"><i>'+esc(d.mind)+'</i></div><div class="card">'+bar('Bond',j.bond,'#e8892f')+'<div class="muted">Path: '+({hostile:'😠 Hostile',force:'⚔️ Force',bond:'🤝 Bond (perfect jinchūriki)'})[j.path||'hostile']+
    ' · '+(j.tn?'True name: <b>'+esc(d.tn)+'</b>':'True name unknown')+' · '+['','Version 1','Version 2','Full Bijū Mode'][bjVer()]+'<br>'+esc(d.n)+': '+esc(d.pers)+'.</div></div>';
  if((j.ex||[]).length)h+='<div class="card muted">Also sealed in you: '+j.ex.map(function(k){return BJ_D[k].e+' '+esc(BJ_D[k].n);}).join(', ')+'</div>';
  queueModal({title:d.e+' Your mindscape',html:h,choices:[{text:'💬 Talk with '+(j.tn?d.tn:'the '+d.n),fn:bjTalk},{text:'⚔️ Tug-of-war: fight it for its chakra',fn:bjForce},{text:'Close'}]});}
mdTalk=function(){if(HEADLESS)return bjTalk();bjMind();};
/* in fights: host passives, beast powers, berserk cloak, genjutsu immunity */
var BJ_PAS={kurama:{regen:0.02},shukaku:{sh:0.1},isobu:{sh:0.08},matatabi:{atk:0.06},songoku:{atk:0.07},kokuo:{atk:0.06},saiken:{atk:0.05},chomei:{dodge:8},gyuki:{hp:0.12}};
var _bjNC=newCombat;newCombat=function(spec){var c=_bjNC.apply(this,arguments);try{if(S&&S.jin&&c&&c.p){var p=c.p,j=S.jin;bjFixJin();var tb=j.bk;p.bjHost=1;
  [j.k].concat(j.ex||[]).forEach(function(k,i){if(tb&&!i&&tb.pw<1)return;var x=BJ_PAS[k]||{},w=i?0.5:1;p.maxch=Math.round(p.maxch*(1+0.25*w));p.ch=Math.round(p.ch*(1+0.25*w));
    if(x.hp){var a=Math.round(p.maxhp*x.hp*w);p.maxhp+=a;p.hp+=a;}if(x.atk)p.kgAtk+=x.atk*w;if(x.dodge)p.dodge+=x.dodge*w;if(x.sh){p.shield+=Math.round(p.maxhp*x.sh*w);p.shT=Math.max(p.shT||0,3);}if(x.regen)p.regen=(p.regen||0)+x.regen*w;});
  if(!tb||tb.pw>=1)p.regen=(p.regen||0)+0.015;}}catch(e){if(window.SL_DEBUG)throw e;}return c;};
var _bjET=endTurn;endTurn=function(c,f,o){_bjET.apply(this,arguments);try{var j=S&&S.jin;
  if(f&&f.isP&&f.bjHost&&j&&!j.bk&&!j.tn&&j.path!=='force'&&!f.bjBers&&f.hp>0&&f.hp<f.maxhp*0.25&&!(f.mode&&f.mode.k==='bijuu')&&R()<0.5){f.bjBers=1;
    var v=j.bond>=40?2:1,heal=Math.round(f.maxhp*0.15);f.hp=Math.min(f.maxhp,f.hp+heal);f.mode={k:'bijuu',t:3,v:v,all:v===2?1.45:1.3};f.modeUsed=f.modeUsed||{};f.modeUsed.bijuu=1;
    c.log.push(BJ_D[j.k].e+' The '+BJ_D[j.k].n+'’s chakra explodes out of you. You lose yourself in a berserk Version '+v+' cloak (+'+heal+' HP)!');S.bj.ramp=bjY();}}catch(e){if(window.SL_DEBUG)throw e;}};
var _bjSts=dbvStatus;dbvStatus=function(c,att,def,fx){try{if(def&&def.isP&&S&&S.jin&&S.jin.tn){var id=stsId(fx.s);if(STS[id]&&STS[id].gen){c.log.push(BJ_D[S.jin.k].e+' '+BJ_D[S.jin.k].tn+' roars inside you and breaks the genjutsu.');return;}}}catch(e){}return _bjSts.apply(this,arguments);};
var _bjDo=doAction;doAction=function(c,f,o,act){var r=_bjDo.apply(this,arguments);try{if(f&&f.isP&&act==='t:tq_mode_bijuu'&&f.mode&&f.mode.k==='bijuu'&&f.mode.v===2&&S.learned.st_jin_part&&!f.mode.part){f.mode.part=1;f.mode.all=1.52;f.shield+=Math.round(f.maxhp*0.15);f.shT=Math.max(f.shT,4);c.log.push('🦴 Chakra bones and tails form around you: Partial Transformation (+52%, shield).');}}catch(e){if(window.SL_DEBUG)throw e;}return r;};
try{combatAPI.newCombat=newCombat;combatAPI.legal=legal;}catch(e){}
/* yearly: hostile-phase fear and insomnia, rampage gossip, slow bond growth */
function bjHostYear(){var j=S&&S.jin;if(!j)return;bjFixJin();if(j.bk)return;var d=BJ_D[j.k],b=bjS();
  if(j.path==='hostile'){j.bond=clamp(j.bond+1,0,100);
    if(R()<0.3){S.happiness=clamp((S.happiness||50)-4,0,100);S.rep=Math.max(0,(S.rep||0)-2);log(d.e+' '+pickA(['Parents pull their kids away when you walk past.','Someone scratched “MONSTER” on your door.','Shopkeepers overcharge you and won’t meet your eyes.','The other kids won’t let you play with them.'])+' (being the '+d.n+' jinchūriki)','bad');}
    if(j.k==='shukaku'&&R()<0.5){S.health=clamp(S.health-2,1,100);log('🦝 You barely sleep. If you do, Shukaku will take over.','bad');}}
  else j.bond=clamp(j.bond+2,0,100);
  if(b.ramp&&b.ramp===bjY()-1){b.ramp=0;S.rep=Math.max(0,(S.rep||0)-5);log(d.e+' People still talk about your berserk rampage last year.','bad');}
  bjPath();}
var _bjY4=bjYear;bjYear=function(){_bjY4();if(S&&S.alive)bjHostYear();};

var _bjY2=bjYear;bjYear=function(){_bjY2();if(!S||!S.alive)return;bjFixJin();bjSummit();};

/* the 500-tile map (gmap.js) draws the beasts: keep its tile markers inside the region this module says each beast roams */
/* ---------- Part 4: hunts, deterrence, beasts that remember you, Six Paths legend, many beasts / Ten-Tails ----------
   Akatsuki hunts a jinchūriki player in years 70-79 with its real pairs; rival villages send hunters (more if you stole a beast).
   A tamed beast (Full Bijū Mode) deters wars: enemy villages think twice. A beast that remembers you kindly may help when you
   are about to fall (idea 19). The Six Paths legend quest (idea 20) tells where the beasts came from and teaches all nine names.
   Holding all nine makes you the Ten-Tails jinchūriki. */
var BJ_AKA_P=[['Itachi Uchiha','char_itachi_uchiha','Kisame Hoshigaki','char_kisame_hoshigaki'],['Deidara','char_deidara','Sasori','char_sasori'],['Hidan','char_hidan','Kakuzu','char_kakuzu']];
function bjTitle(t){S.titles=Array.isArray(S.titles)?S.titles:[];if(S.titles.indexOf(t)<0)S.titles.push(t);}
function bjLoseBeast(k,to){var b=bjS(),d=BJ_D[k];if(S.jin&&S.jin.k===k){var ex=S.jin.ex||[];if(ex.length){var nk=ex.shift();S.jin.k=nk;S.jin.bond=Math.round(S.jin.bond/2);S.jin.tn=0;S.jin.ten=0;bjFixJin();}else S.jin=null;if(!S.jin&&window.BEAST)BEAST.strip();}
  else if(S.jin)S.jin.ex=(S.jin.ex||[]).filter(function(x){return x!==k;});b.st[k]=to;bjNote(k,'lost');}
function bjAkatsuki(){var b=bjS(),y=bjY();if(window.AKA&&!AKA.hunts())return;if(!S.jin||S.jin.bk||y<77||y>79||b.akaY===y)return;if(R()>(b.akaN?0.35:0.5))return;
  var pr=BJ_AKA_P.filter(function(p){return uchihaEnemy(p[1],y)&&!(p[1]==='char_deidara'&&S.ledger&&S.ledger.flags&&S.ledger.flags['clay.home'])&&canonAlive(p[1],y)&&canonAlive(p[3],y)&&!(S.killed&&(S.killed[p[1]]!=null||S.killed[p[3]]!=null));});if(!pr.length)return;
  var p=pickA(pr),k=S.jin.k,d=BJ_D[k];b.akaY=y;b.akaN=(b.akaN||0)+1;
  var lost=function(){if(window.CLOAK&&CLOAK.statue())return;var r=R();if(r<0.5){S.health=clamp(S.health-30,1,100);log('🌧️ Your friends crash into the Akatsuki lair just before the extraction starts. You are carried home, alive and still a jinchūriki.','info');}
    else if(r<0.8||S.jin.tn){bjLoseBeast(k,{aka:1,until:79});S.health=clamp(S.health-50,1,100);log('🌧️ Akatsuki rips the '+d.n+' out of you over three days. Somehow you survive, empty and cold.','bad');}
    else die('The '+d.n+' was extracted by Akatsuki');};
  stModal('🌧️ Akatsuki is hunting you',p[0]+' and '+p[2]+' in black cloaks with red clouds are asking about the '+d.n+' jinchūriki. They are after you.',[
   {text:'⚔️ Fight them',fn:function(){stFight('🌧️ '+p[0],stEnemy(p[0],p[1],'S'),'S',function(){stFight('🌧️ '+p[2],stEnemy(p[2],p[3],'S'),'S',function(){S.rep=(S.rep||0)+25;gainXP(2500,'Akatsuki');b.akaW=(b.akaW||0)+1;bjTitle('Akatsuki Breaker');log('🌧️ You beat both '+p[0]+' and '+p[2]+'. They retreat. Akatsuki will come back with more.','good');},lost);},lost);}},
   {text:'🛡️ Hide in the village',fn:function(){if(R()<(S.village==='village_none'?0.3:0.6)){S.rep=(S.rep||0)+3;log('🌧️ The village hides you in a sealed vault. Akatsuki searches in vain, this time.','info');}else{log('🌧️ They find your hideout anyway.','bad');stFight('🌧️ '+p[0],stEnemy(p[0],p[1],'S'),'S',function(){S.rep=(S.rep||0)+15;log('🌧️ Cornered, you still beat '+p[0]+'. Akatsuki pulls back.','good');},lost);}}}]);}
function bjRival(){var b=bjS(),y=bjY();if(!S.jin||S.age<12||bjHid())return;var hate=Object.keys(b.hate||{}),p=0.06+hate.length*0.06+(b.fear||0)*0.02;if(R()>p)return;
  var vs=['village_konoha','village_suna','village_kiri','village_iwa','village_kumo'].filter(function(v){return v!==S.village;}),v=hate.length&&R()<0.7?pickA(hate):pickA(vs);
  var c=null;try{c=pickCanon({village:v,minTier:'A',year:y});}catch(e){}var nm=c?c.name:vname(v)+' hunter-nin',d=BJ_D[S.jin.k];
  stModal('🎯 Hunters from '+vname(v),nm+' leads a squad from '+vname(v)+'. They want the '+d.n+' for their own village.',[
   {text:'⚔️ Fight',fn:function(){stFight('🎯 '+nm,stEnemy(nm,c&&c.id,'S'),'S',function(){S.rep=(S.rep||0)+12;gainXP(1500,'jinchūriki hunt');log('🎯 You send '+nm+' running back to '+vname(v)+'.','good');},
     function(){if(R()<0.6){S.health=clamp(S.health-30,1,100);log('🎯 Your village’s ANBU arrive in time. The hunters flee, and so does your pride.','bad');}else if(bjTale())BEAST.extract(vname(v));else{bjLoseBeast(S.jin.k,{host:'',vil:v});S.health=clamp(S.health-45,1,100);log('🎯 '+vname(v)+' seals the '+d.n+' out of you and takes it home.','bad');}});}},
   {text:'🏃 Run and hide',fn:function(){if(R()<0.55)log('🏃 You lose them in the forest.','info');else{S.health=clamp(S.health-15,1,100);log('🏃 They catch up and wound you before you get away.','bad');}}}]);}
/* tamed beast = deterrent */
function bjDeter(){var b=bjS(),y=bjY();var tamed=S.jin&&!bjHid()&&bjVer()===3;var vb=bjVilBeasts(S.village,y).length+(S.jin?1:0);
  if(tamed&&R()<0.25)log('📰 Rival Kage think twice before attacking '+vname(S.village)+': its jinchūriki has tamed the '+BJ_D[S.jin.k].n+'.','info');
  try{if(tamed&&S.world&&S.world.rel){Object.keys(S.world.rel).forEach(function(k){var r=S.world.rel[k];if(typeof r==='number'&&r<0)S.world.rel[k]=Math.min(0,r+2);});}}catch(e){}}
/* idea 19: a beast that remembers you kindly answers when you are about to fall (once a year) */
var _bjET2=endTurn;endTurn=function(c,f,o){_bjET2.apply(this,arguments);try{if(!f||!f.isP||!S||f.hp<=0||f.hp>f.maxhp*0.3||c.bjHelp)return;var b=bjS();if(b.helpY===S.age)return;
  var fr=BJ_K.filter(function(k){var w=bjWho(k);return (b.mem[k]||0)>=30&&(w.wild||w.you&&!bjTale());});if(!fr.length||R()>0.35)return;var k=pickA(fr),d=BJ_D[k];c.bjHelp=1;b.helpY=S.age;
  var dm=Math.min(2500,Math.round(o.maxhp*0.15));o.hp=Math.max(0,o.hp-dm);c.log.push(d.e+' '+d.tn+' remembers you. Its chakra tears into '+o.name+' (-'+dm+' HP).');}catch(e){if(window.SL_DEBUG)throw e;}};
/* idea 20: the Six Paths legend quest */
var BJ_LEG=[
 function(L){return {t:'📜 The legend of the Sage',x:'An old wandering monk shares your campfire. He tells of a woman who ate a forbidden fruit, of the Ten-Tails that ate the world, and of her son, the Sage of Six Paths, who split the beast into nine.',
   ch:[{text:'🙏 Ask him where to learn more',fn:function(){L.ch=1;L.y=S.age;log('📜 The monk says: “Read the stone that the Sage left behind, or ask the old toads and snakes. They remember.”','info');}}]};},
 function(L){return {t:'📜 The stone and the sages',x:'The monk’s words won’t leave you. Where do you look?',
   ch:[{text:'🪨 Read the Naka Shrine stone tablet',fn:function(){L.ch=2;L.y=S.age;gainXP(500,'legend');log('📜 Under the Naka Shrine you read the tablet: the Sage split the Ten-Tails into nine beasts and gave each a name. Part of the text only shows to stronger eyes.','info');}},
    {text:'🐸 Ask the elder toad of Mount Myōboku',fn:function(){L.ch=2;L.y=S.age;gainXP(500,'legend');log('📜 The Great Toad Sage mumbles about the Old Man of Six Paths and nine children he loved. “Ask them yourself,” he says, and falls asleep.','info');}},
    {text:'🐍 Ask the white snake of Ryūchi Cave',fn:function(){L.ch=2;L.y=S.age;gainXP(500,'legend');log('📜 The White Snake Sage hisses that the beasts were never weapons: they were a gift, and humans turned them into tools.','info');}}]};},
 function(L){var k=S.jin&&!bjHid()?S.jin.k:BJ_K.filter(function(x){return S.bj.seen[x];})[0]||'kurama',d=BJ_D[k];return {t:'📜 '+d.tn+' remembers',x:(S.jin&&!bjHid()?'In your mindscape':'Face to face with a wild beast')+', the '+d.n+' speaks of “Old Man Six Paths”, who sat with all nine of them and gave each a name: Shukaku, Matatabi, Isobu, Son Gokū, Kokuō, Saiken, Chōmei, Gyūki and Kurama.',
   ch:[{text:'📝 Remember all nine names',fn:function(){L.ch=3;L.y=S.age;L.names=1;BJ_K.forEach(function(x){S.bj.seen[x]=1;bjMem(x,5);});if(S.jin){S.jin.bond=clamp(S.jin.bond+15,0,100);bjPath();}log('📜 You know all nine true names now. Wild beasts listen when you call them by name.','good');}}]};},
 function(L){return {t:'📜 The Sage’s vision',x:'Meditating at the Valley of the End, you feel an old, warm chakra. An old man with horns and ringed eyes smiles at you: “You found your way to the truth about my children. Will you look after them?”',
   ch:[{text:'🤝 Promise to protect the nine',fn:function(){L.ch=4;L.bless=1;bjTitle('Heir to the Sage’s Legend');BJ_K.forEach(function(x){bjMem(x,15);});S.rep=(S.rep||0)+10;log('📜 The Sage of Six Paths blesses you. Your chakra feels lighter, and every beast in the world can feel your promise.','good');}},
    {text:'🔥 Ask for the power to rule them',fn:function(){L.ch=4;L.bless=2;bjTitle('Heir to the Sage’s Legend');S.level=(S.level||1);log('📜 The Sage frowns, then nods: “Power is yours to misuse.” Your sealing chakra grows, but the beasts sense your hunger.','info');BJ_K.forEach(function(x){bjMem(x,-10);});}}]};}];
function bjLegendYear(){var b=bjS(),L=b.legend=b.legend||{ch:0};if(L.ch>=4||S.age<10||L.y===S.age)return;var seenN=BJ_K.filter(function(k){return b.seen[k];}).length;
  var go=L.ch===0?R()<0.06+(seenN?0.06:0):L.ch===1?R()<0.4:L.ch===2?(S.jin&&!bjHid()||seenN>=3)&&R()<0.5:(S.level||1)>=50&&R()<0.35;if(!go)return;
  var e=BJ_LEG[L.ch](L);stModal(e.t,e.x,e.ch);}
/* idea 20 reward + Ten-Tails: fight bonuses */
var _bjNC2=newCombat;newCombat=function(spec){var c=_bjNC2.apply(this,arguments);try{var L=S&&S.bj&&S.bj.legend;if(c&&c.p){if(L&&L.bless)c.p.kgAtk+=L.bless===2?0.08:0.05;
  if(S.jin&&S.jin.ten){var a=Math.round(c.p.maxhp*0.5);c.p.maxhp+=a;c.p.hp+=a;c.p.kgAtk+=0.25;}}}catch(e){if(window.SL_DEBUG)throw e;}return c;};
try{combatAPI.newCombat=newCombat;}catch(e){}
(function(){if(!D.techs.tq_jin_ten)D.techs.tq_jin_ten={n:'Ten-Tails: Great Tailed Beast Bomb',r:'S',t:'ninjutsu',na:null,c:400,cd:5,e:[{k:'d',p:9000,s:'ninjutsu'}],p:9000,g:'off',cl:'canon',o:1,x:1,d:'The Ten-Tails’ own bomb, big enough to erase a mountain range. Ten-Tails jinchūriki only.'};
  if(!OPEN_BY_ID.st_jin_ten){var n={id:'st_jin_ten',type:'technique',name:'Ten-Tails Jinchūriki',rank:'S',branch:'jin',technique_ids:['tq_jin_ten'],requires:['st_bijuu_bomb'],requirements:{min_level:1,min_stats:{}},sp_cost:0,open:1,src:'bijuu',bj:1,bjo:7,effects:[{text:'All nine beasts in one body: +50% HP, +25% damage.'}]};OPEN_NODES.push(n);OPEN_BY_ID[n.id]=n;}})();
var _bjBlock2=nodeBlock;nodeBlock=function(n){if(n&&n.id==='st_jin_ten'&&!S.learned[n.id])return 'Seal all nine tailed beasts inside you';return _bjBlock2.apply(this,arguments);};
var _bjVis2=nodeVisible;nodeVisible=function(n){if(n&&n.id==='st_jin_ten')return !!(S&&(S.learned[n.id]||(S.jin&&!bjHid()&&(S.jin.ex||[]).length)));return _bjVis2.apply(this,arguments);};
bjTen=function(){if(!S.jin||S.jin.ten)return;var all=[S.jin.k].concat(S.jin.ex||[]);if(BJ_K.every(function(k){return all.indexOf(k)>=0;})){S.jin.ten=1;bjTitle('Ten-Tails Jinchūriki');mdUnlock(['st_jin_ten'],'🌑 All nine beasts flow together inside you. You are the Ten-Tails jinchūriki, like the Sage of Six Paths before you.');}};
var _bjY5=bjYear;bjYear=function(){_bjY5();if(!S||!S.alive)return;try{if(!bjWS()){bjAkatsuki();bjRival();bjDeter();}if(S.jin)bjTen();}catch(e){if(window.SL_DEBUG)throw e;}};

function bjSyncMap(){try{if(typeof GW==='undefined'||!GW.tiles||typeof gwEnsure!=='function')return;var g=gwEnsure(),b=bjS();if(!g)return;
  BJ_K.forEach(function(k){var r=b.loc[k];if(!r)return;var t=g.bj[k]&&GW.byId[g.bj[k]];if(t&&t.nat===r)return;var L=GW.tiles.filter(function(q){return q.nat===r;});if(L.length)g.bj[k]=L[Math.floor(R()*L.length)].id;});}catch(e){if(window.SL_DEBUG)throw e;}}
if(typeof gwYear==='function'){var _bjGW=gwYear;gwYear=function(){var r=_bjGW.apply(this,arguments);bjSyncMap();return r;};}
var _bjY3=bjYear;bjYear=function(){_bjY3();bjSyncMap();};
BJ={D:BJ_D,K:BJ_K,ensure:bjS,syncMap:bjSyncMap,ws:bjWS,who:bjWho,wild:bjWild,canon:bjCanon,reg:bjMyReg,wander:bjWander,news:bjNews,calamity:bjCalamity,year:bjYear,mem:bjMem,screen:bjScreen,foe:bjBeastFoe,host:bjMakeHost,hostRoll:bjHostRoll,apex:bjApex,seal:bjSealChoice,track:bjTrack,hunt:bjHuntHost,acts:bjActs,summit:bjSummit,mind:bjMind,aka:function(){return bjAkatsuki();},rival:function(){return bjRival();},legend:function(){return bjLegendYear();},ten:function(){return bjTen();},lose:bjLoseCh,loseBeast:bjLoseBeast,talk:bjTalk,force:bjForce,path:bjPath,ver:bjVer,lose:bjLoseCh,vil:bjVilBeasts};
window.BJ=BJ;
