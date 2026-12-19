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
var BJ_AKA={shukaku:77,matatabi:76,isobu:77,songoku:76,kokuo:76,saiken:77,chomei:77};

function bjS(){if(!S)return null;var b=S.bj;if(!b||typeof b!=='object'||Array.isArray(b))b=S.bj={};
  ['loc','nx','st','mem','seen','cal'].forEach(function(k){if(!b[k]||typeof b[k]!=='object')b[k]={};});return b;}
function bjY(){try{return curYear();}catch(e){return 0;}}
function bjWS(){try{if(window.WS&&typeof WS.active==='function'&&WS.active())return true;}catch(e){}return bjY()<0;}
function bjMyReg(){var v=S&&S.village;if(BJ_VREG[v])return BJ_VREG[v];try{var c=CLAN[S.clan];var cv=c&&c.villages&&c.villages[0]&&(c.villages[0].id||c.villages[0]);if(BJ_VREG[cv])return BJ_VREG[cv];}catch(e){}return 'fire';}
function bjLM(r){var l=BJ_LM[r]||[BJ_REG[r]];return l[Math.floor(R()*l.length)];}
function bjName(k){var d=BJ_D[k];return d.n+' ('+d.tn+')';}
/* who holds beast k in year y: {wild:1} | {host,cid,vil,you} | {aka:1} | {jar:1} */
function bjCanon(k,y){if(y<0)return {wild:1};var L=BJ_HOST[k],h=null;for(var i=0;i<L.length;i++)if(y>=L[i][0])h=L[i];
  if(BJ_AKA[k]&&y>=BJ_AKA[k]){if(y>=80)return {wild:1};return {aka:1};}
  if(!h)return {wild:1};var o={host:h[1],cid:h[2],vil:h[3]};
  if(o.cid&&S&&S.killed&&S.killed[o.cid]!=null)return {wild:1,freed:1};return o;}
function bjWho(k,y){var b=bjS();y=y==null?bjY():y;if(S&&S.jin&&S.jin.k===k)return {host:S.name,vil:S.village,you:1};
  if(S&&S.jin&&(S.jin.ex||[]).indexOf(k)>=0)return {host:S.name,vil:S.village,you:1,extra:1};
  var o=b&&b.st[k];if(o&&!(o.until!=null&&y>o.until))return o;return bjCanon(k,y);}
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
function bjBeastFoe(k,lvAdj){var d=BJ_D[k],e=stEnemy(d.n+' '+d.tn,null,'S',(lvAdj||0)+d.t*2);e.name=d.e+' '+d.tn+' the '+d.n;e.beast=k;e.hpX=1.5+d.t*0.15;return e;}
function bjFightBeast(k,why,win,lose){var d=BJ_D[k];fight({kind:'duel',rank:'S',title:d.e+' '+d.tn+' the '+d.n,enemy:bjBeastFoe(k,why==='drive'?-6:0),lethal:false,bj:k,
  onEnd:function(r){try{if(r==='win')win();else if(lose)lose();}catch(e){if(window.SL_DEBUG)throw e;}save();}});}
var _bjEF=enemyFighter;enemyFighter=function(en){var f=_bjEF.apply(this,arguments);if(en&&en.beast&&en.hpX){f.maxhp=Math.round(f.maxhp*en.hpX);f.hp=f.maxhp;}return f;};

function bjYear(){if(!S||!S.alive)return;bjS();bjWander();bjNews();bjCalamity();}
var _bjAge=ageUp;ageUp=function(){var a=S&&S.age;var r=_bjAge.apply(this,arguments);if(S&&S.alive&&S.age!==a){try{bjYear();}catch(e){if(window.SL_DEBUG)throw e;}}return r;};

/* 🐾 Tailed Beasts screen */
function bjWhere(k){var w=bjWho(k),b=bjS();
  if(w.you)return 'Sealed inside you';if(w.aka)return 'Sealed in Akatsuki’s Gedō Statue';if(w.jar)return 'Sealed in a jar you keep';
  if(w.wild)return b.loc[k]?'Wild, roaming '+BJ_REG[b.loc[k]]:'Wild, whereabouts unknown';
  return 'Sealed in '+(w.host||'a host')+' ('+vname(w.vil)+')';}
function bjScreen(){bjS();var y=bjY(),h='<div class="muted">Year '+y+(bjWS()?' · Warring States: all nine roam free, nobody can hold one.':'')+'</div>';
  BJ_K.forEach(function(k){var d=BJ_D[k],m=bjMem(k),rem=m>=30?' · 💚 remembers you kindly':m<=-30?' · 💢 remembers you with hate':'';
    h+='<div class="card"><b>'+d.e+' '+esc(d.n)+'</b> · '+esc(S.bj.legend&&S.bj.legend.names||S.jin&&S.jin.k===k&&S.jin.tn?d.tn:(S.bj.seen[k]?d.tn:'???'))+'<br><span class="muted">'+esc(bjWhere(k))+' · '+esc(d.pw)+rem+'</span></div>';});
  var ch=(typeof bjActs==='function'?bjActs():[]).concat([{text:'Close'}]);
  queueModal({title:'🐾 The nine tailed beasts',html:h,choices:ch});}
var _bjMenu=menu;menu=function(){_bjMenu();var cl=$('m-close');if(!cl||!S)return;
  cl.insertAdjacentHTML('beforebegin','<button class="btn" id="m-bj">🐾 Tailed beasts</button>');$('m-bj').onclick=function(){$('menu').classList.remove('on');bjScreen();};};

/* ---------- Part 2: becoming a jinchūriki (Founding era+ only) ----------
   Chosen at birth (village holds a beast that year), chosen by the Kage (Chūnin+, rep 60), or capture at Apex power:
   track a wild beast or defeat an enemy host, then seal it into yourself, your child, a clanmate, your village, a jar, or let it go.
   Jarred beasts can be shared out at the first Five Kage Summit (years 7-12). */
var BJ_TAIL2K={1:'shukaku',2:'matatabi',3:'isobu',4:'songoku',5:'kokuo',6:'saiken',7:'chomei',8:'gyuki',9:'kurama'};
function bjFixJin(){if(S&&S.jin&&!S.jin.k){S.jin.k=BJ_TAIL2K[S.jin.n]||'kurama';}if(S&&S.jin){var j=S.jin;j.path=j.path||'hostile';j.ex=j.ex||[];j.resp=j.resp||0;j.fw=j.fw||0;j.b=BJ_D[j.k].n;j.n=BJ_D[j.k].t;}}
function bjVilBeasts(v,y){return BJ_K.filter(function(k){var w=bjWho(k,y);return !w.you&&!w.wild&&!w.aka&&!w.jar&&w.vil===v;});}
function bjMakeHost(k,how,bond){var d=BJ_D[k],y=bjY(),b=bjS();if(bjWS())return false;
  if(bjRemembers(k)==='friend')bond=(bond||0)+30;
  S.jin={b:d.n,n:d.t,k:k,bond:clamp(bond||5,0,100),y:y,path:'hostile',tn:0,fw:0,resp:0,ex:[],how:how};
  var w=bjCanon(k,y);if(w.vil)b.st[k]={host:S.name,vil:S.village,you:1};b.seen[k]=1;delete b.loc[k];delete b.nx[k];
  var why={birth:d.e+' As a baby you were made a jinchūriki: the '+d.n+' is sealed inside you. People in the village stare at you.',
    chosen:d.e+' The old jinchūriki is gone. The Kage chooses you to carry the '+d.n+'.',
    capture:d.e+' You seal the '+d.n+' into your own body. Its chakra floods every vein.'}[how]||d.e+' The '+d.n+' is sealed inside you.';
  mdUnlock(['st_mode_bijuu'],why);if(how==='birth')S.rep=Math.max(0,(S.rep||0)-5);bjNote(k,'host');return true;}
function bjHostRoll(){if(!S||!S.alive||bjWS())return;bjFixJin();if(S.jin)return;var m=mdS(),y=bjY(),vb=bjVilBeasts(S.village,y);
  if(!m.jinRoll&&S.age<=1){m.jinRoll=1;if(vb.length&&R()<0.04){bjMakeHost(pickA(vb),'birth',5);return;}}
  if(vb.length&&(RANK_IDX[S.rank]||0)>=3&&(S.rep||0)>=60&&S.age>=16&&R()<0.02)bjMakeHost(pickA(vb),'chosen',15);}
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
var _bjY2=bjYear;bjYear=function(){_bjY2();if(!S||!S.alive)return;bjFixJin();bjSummit();};

/* the 500-tile map (gmap.js) draws the beasts: keep its tile markers inside the region this module says each beast roams */
function bjSyncMap(){try{if(typeof GW==='undefined'||!GW.tiles||typeof gwEnsure!=='function')return;var g=gwEnsure(),b=bjS();if(!g)return;
  BJ_K.forEach(function(k){var r=b.loc[k];if(!r)return;var t=g.bj[k]&&GW.byId[g.bj[k]];if(t&&t.nat===r)return;var L=GW.tiles.filter(function(q){return q.nat===r;});if(L.length)g.bj[k]=L[Math.floor(R()*L.length)].id;});}catch(e){if(window.SL_DEBUG)throw e;}}
if(typeof gwYear==='function'){var _bjGW=gwYear;gwYear=function(){var r=_bjGW.apply(this,arguments);bjSyncMap();return r;};}
var _bjY3=bjYear;bjYear=function(){_bjY3();bjSyncMap();};
BJ={D:BJ_D,K:BJ_K,ensure:bjS,syncMap:bjSyncMap,ws:bjWS,who:bjWho,wild:bjWild,canon:bjCanon,reg:bjMyReg,wander:bjWander,news:bjNews,calamity:bjCalamity,year:bjYear,mem:bjMem,screen:bjScreen,foe:bjBeastFoe,host:bjMakeHost,hostRoll:bjHostRoll,apex:bjApex,seal:bjSealChoice,track:bjTrack,hunt:bjHuntHost,acts:bjActs,summit:bjSummit,vil:bjVilBeasts};
window.BJ=BJ;
