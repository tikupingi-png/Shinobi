/* ---------- Rasengan family (rasengan.js, v0.4.6) ----------
   Inlined after mkboost.js (RASENGAN placeholder). Four jutsu in their own "Rasengan" branch, not in the Library:
   Rasengan (A, 750, no nature), Big Ball Rasengan (A, 950), Wind Release: Rasenshuriken (S, 2300, Wind; hurts your own arm
   for 10% HP outside Sage Mode), Sage Art: Rasenshuriken (S, 2800, Sage Mode only).
   You get the Rasengan scroll when Jiraiya, Minato or Kakashi is your sensei (or you are close to one of them as a Genin/Chūnin),
   or on your own once any nature mastery reaches 3. S.lib marks the scrolls you own. */
var RG_T={
 tq_rasengan:{n:'Rasengan',r:'A',t:'ninjutsu',na:null,c:130,cd:3,e:[{k:'d',p:750,s:'ninjutsu'}],p:750,d:'A spinning sphere of pure chakra held in the palm, made without hand seals. 750 power.',cl:'canon',o:1,g:'off'},
 tq_big_ball_rasengan:{n:'Big Ball Rasengan',r:'A',t:'ninjutsu',na:null,c:160,cd:3,e:[{k:'d',p:950,s:'ninjutsu'},{k:'t',s:'knocked_back',c:0.6,t:1}],p:950,d:'A Rasengan grown to the size of a boulder. 950 power, knocks the target back.',cl:'canon',o:1,g:'off'},
 tq_wind_rasenshuriken:{n:'Wind Release: Rasenshuriken',r:'S',t:'ninjutsu',na:'wind',c:300,cd:5,e:[{k:'d',p:2300,s:'ninjutsu'},{k:'t',s:'bleeding',c:0.8,t:4}],p:2300,d:'Wind chakra spun into the Rasengan: a shuriken of millions of needle blades. 2300 power. Outside Sage Mode the blades also cut your own arm (10% of your HP).',cl:'canon',o:1,g:'off'},
 tq_sage_rasenshuriken:{n:'Sage Art: Rasenshuriken',r:'S',t:'ninjutsu',na:'wind',c:300,cd:5,e:[{k:'d',p:2800,s:'ninjutsu'},{k:'t',s:'bleeding',c:0.9,t:4}],p:2800,d:'Thrown with nature energy in Sage Mode: 2800 power and no harm to you. Sage Mode only.',cl:'canon',o:1,g:'off'}};
var RG_N=[['st_rasengan','tq_rasengan','A',[]],['st_big_ball_rasengan','tq_big_ball_rasengan','A',['st_rasengan']],
  ['st_wind_rasenshuriken','tq_wind_rasenshuriken','S',['st_rasengan']],['st_sage_rasenshuriken','tq_sage_rasenshuriken','S',['st_wind_rasenshuriken']]];
var RG_SENSEI=['char_jiraiya','char_minato_namikaze','char_kakashi_hatake'];
(function(){Object.keys(RG_T).forEach(function(k){RG_T[k].x=1;if(!D.techs[k])D.techs[k]=RG_T[k];});OPEN_BR.rasengan='🌀 Rasengan';
  RG_N.forEach(function(x){if(OPEN_BY_ID[x[0]])return;var n={id:x[0],type:'technique',name:RG_T[x[1]].n,rank:x[2],branch:'rasengan',technique_ids:[x[1]],requires:x[3],requirements:{min_level:1,min_stats:{}},sp_cost:0,open:1,src:'rasengan',rg:1};OPEN_NODES.push(n);OPEN_BY_ID[n.id]=n;});})();
function rgSageOn(f){return !!(f&&(f.sageOn||f.sage>0));}
function rgHasSage(){return !!(S&&S.modes&&S.modes.sage);}
/* not in the Library: only the people who know it can pass it on */
var _rgLib=libList;libList=function(){return _rgLib.apply(this,arguments).filter(function(n){return !n.rg;});};
/* rank does not gate it (Naruto learned it as a Genin); mastery still does. Sage Art needs Sage Mode */
var _rgBlock=nodeBlock;nodeBlock=function(n){if(n&&n.rg){if(S.learned[n.id])return 'learned';if(!libOwned(n))return 'Learn it from Jiraiya, Minato or Kakashi';if(n.id==='st_sage_rasenshuriken'&&!rgHasSage())return 'Needs Sage Mode';
  for(var i=0;i<(n.requires||[]).length;i++)if(!S.learned[n.requires[i]])return 'Requires '+(OPEN_BY_ID[n.requires[i]]||{}).name;return mtBlock(n);}return _rgBlock.apply(this,arguments);};
function rgGive(why){if(!S)return;S.lib=S.lib||{};var nw=0;RG_N.forEach(function(x){if(!S.lib[x[0]]){S.lib[x[0]]=1;nw++;}});if(nw){log('🌀 '+why+' The Rasengan branch is now in your skill tree.','good');save();}}
function rgYear(){if(!S||!S.alive||(S.lib&&S.lib.st_rasengan))return;
  var t=S.team,sen=t&&t.sensei&&RG_SENSEI.indexOf(t.sensei.id)>=0&&(S.rank==='genin'||S.rank==='chunin');
  var close=RG_SENSEI.filter(function(id){return S.npc&&S.npc[id]&&S.npc[id].rel>=60&&canonAlive(id);})[0];
  if(sen&&R()<0.6){rgGive((CHAR[t.sensei.id]||{name:'Your sensei'}).name+' shows you a water balloon, a rubber ball and a spinning sphere of chakra: the Rasengan.');return;}
  if(close&&R()<0.3){rgGive(CHAR[close].name+' decides you are ready and teaches you the Rasengan.');return;}
  try{var best=0;['fire','water','wind','earth','lightning'].forEach(function(k){var m=S.mast&&S.mast[k];if(m&&m.lv>best)best=m.lv;});if(best>=3&&S.age>=12&&R()<0.15)rgGive('Studying chakra shape on your own, you work out how to hold a spinning sphere of chakra in your palm.');}catch(e){}}
var _rgAge=ageUp;ageUp=function(){var a=S&&S.age;var r=_rgAge.apply(this,arguments);if(S&&S.alive&&S.age!==a){try{rgYear();}catch(e){if(window.SL_DEBUG)throw e;}}return r;};
/* the Rasenshuriken cuts your own arm outside Sage Mode */
var _rgDo=doAction;doAction=function(c,f,o,act){var me=act==='t:tq_wind_rasenshuriken',cd0=me?(f.cds[act]||0):0;var r=_rgDo.apply(this,arguments);
  if(me&&(f.cds[act]||0)>cd0&&!rgSageOn(f)&&f.hp>1){var d=Math.round(f.maxhp*0.1);f.hp=Math.max(1,f.hp-d);c.log.push('🩸 The wind blades tear into '+(f.isP?'your':f.name+'’s')+' own arm (-'+d+' HP).');}return r;};
/* the canon users fight with it */
try{[['char_minato_namikaze',['tq_rasengan']],['char_jiraiya',['tq_rasengan','tq_big_ball_rasengan']]].forEach(function(x){var r=CA_RAW[x[0]];if(r)r.techs=(r.techs||[]).filter(function(t){return x[1].indexOf(t)<0;}).concat(x[1]);});}catch(e){}
/* the Rasengan branch has its own order (requires), so it stays out of the name-matched jutsu families (Spiralling Sphere etc.) */
try{var _rgJI=jfIndex;jfIndex=function(clan){if(JF_IDX[clan])return JF_IDX[clan];var ix=_rgJI.apply(this,arguments);Object.keys(ix).forEach(function(k){ix[k]=ix[k].filter(function(n){return !n.rg;});if(!ix[k].length)delete ix[k];});return ix;};
  var _rgJG=jfGroups;jfGroups=function(n){return n&&n.rg?[]:_rgJG.apply(this,arguments);};}catch(e){}
/* ---------- v0.5.93 (Tiku): "Great Spiralling Sphere is just Rasengan" + the other canon Rasengan ----------
   The Namikaze clan tree had Spiralling Sphere (B) and Great Spiralling Sphere (A): the same jutsu as Rasengan / Big Ball Rasengan under another
   name. They leave the clan tree; old saves that learned them get Rasengan / Big Ball Rasengan instead (and the Rasengan branch).
   Namikaze who learned Chakra Sphere can work the Rasengan out themselves (it is Minato's jutsu). Chakra Master now needs Chakra Sphere.
   New canon variants (no Boruto-era ones): Rasengan Barrage, Ultra-Big Ball Rasengan, Mini Rasenshuriken, Tailed Beast Rasengan,
   Planetary Rasengan, Ultra-Big Ball Spiralling Serial Spheres, Sage Art: Lava Release Rasenshuriken.
   sg = needs Sage Mode (learned; in a fight only while Sage Mode is on), jn = jinchūriki (in a fight only in Tailed Beast Mode). */
var RG_T2={
 tq_rasengan_barrage:{n:'Rasengan Barrage',r:'A',t:'ninjutsu',na:null,c:170,cd:3,e:[{k:'d',p:1000,s:'ninjutsu'},{k:'t',s:'staggered',c:0.6,t:1}],p:1000,d:'Shadow clones rush in one after another, each driving a Rasengan into the target. 1000 power.',cl:'canon',o:1,g:'off'},
 tq_ultra_big_ball_rasengan:{n:'Ultra-Big Ball Rasengan',r:'S',t:'ninjutsu',na:null,c:240,cd:4,e:[{k:'d',p:1500,s:'ninjutsu'},{k:'t',s:'knocked_back',c:0.8,t:1}],p:1500,d:'A Rasengan bigger than a house, slammed down with both hands. 1500 power, knocks the target back.',cl:'canon',o:1,g:'off'},
 tq_mini_rasenshuriken:{n:'Mini Rasenshuriken',r:'S',t:'ninjutsu',na:'wind',c:200,cd:4,e:[{k:'d',p:2000,s:'ninjutsu'},{k:'t',s:'bleeding',c:0.8,t:3}],p:2000,d:'A small Rasenshuriken made with the tailed beast’s chakra and thrown like a dart; it swells on impact. 2000 power, no harm to you. Jinchūriki only, in Tailed Beast Mode.',cl:'canon',o:1,g:'off'},
 tq_bijuu_rasengan:{n:'Tailed Beast Rasengan',r:'S',t:'ninjutsu',na:null,c:280,cd:5,e:[{k:'d',p:2400,s:'ninjutsu'}],p:2400,d:'A Rasengan wrapped around a compressed Tailed Beast Bomb. 2400 power. Jinchūriki only, in Tailed Beast Mode.',cl:'canon',o:1,g:'off'},
 tq_planetary_rasengan:{n:'Planetary Rasengan',r:'S',t:'ninjutsu',na:null,c:300,cd:5,e:[{k:'d',p:2600,s:'ninjutsu'},{k:'t',s:'staggered',c:0.8,t:2}],p:2600,d:'A great Rasengan with three smaller ones orbiting it like moons. 2600 power. Sage Mode only.',cl:'canon',o:1,g:'off'},
 tq_rasen_tarengan:{n:'Ultra-Big Ball Spiralling Serial Spheres',r:'S',t:'ninjutsu',na:null,c:320,cd:6,e:[{k:'d',p:3000,s:'ninjutsu'},{k:'t',s:'knocked_back',c:0.9,t:1}],p:3000,d:'Every clone holds an Ultra-Big Ball Rasengan, and they all land at once. 3000 power. Sage Mode only.',cl:'canon',o:1,g:'off'},
 tq_lava_rasenshuriken:{n:'Sage Art: Lava Release Rasenshuriken',r:'S',t:'ninjutsu',na:null,c:340,cd:6,e:[{k:'d',p:3200,s:'ninjutsu'},{k:'t',s:'burning',c:0.9,t:4}],p:3200,d:'A Rasenshuriken of molten lava, made with a tailed beast’s chakra and nature energy. 3200 power. Jinchūriki in Sage Mode only.',cl:'canon',o:1,g:'off'}};
var RG_N2=[['st_rasengan_barrage','tq_rasengan_barrage','A',['st_rasengan'],''],['st_ultra_big_ball_rasengan','tq_ultra_big_ball_rasengan','S',['st_big_ball_rasengan'],''],
 ['st_mini_rasenshuriken','tq_mini_rasenshuriken','S',['st_wind_rasenshuriken'],'jn'],['st_bijuu_rasengan','tq_bijuu_rasengan','S',['st_rasengan'],'jn'],
 ['st_planetary_rasengan','tq_planetary_rasengan','S',['st_ultra_big_ball_rasengan'],'sg'],['st_rasen_tarengan','tq_rasen_tarengan','S',['st_ultra_big_ball_rasengan'],'sg'],
 ['st_lava_rasenshuriken','tq_lava_rasenshuriken','S',['st_sage_rasenshuriken'],'sgjn']];
var RG_GATE={st_sage_rasenshuriken:'sg'},RG_TGATE={tq_sage_rasenshuriken:'sg'};
var RG_OLD={st_namikaze_spiralling_sphere:'st_rasengan',st_namikaze_great_spiralling_sphere:'st_big_ball_rasengan'};
(function(){Object.keys(RG_T2).forEach(function(k){RG_T2[k].x=1;if(!D.techs[k])D.techs[k]=RG_T2[k];});
  RG_N2.forEach(function(x){RG_N.push([x[0],x[1],x[2],x[3]]);if(x[4]){RG_GATE[x[0]]=x[4];RG_TGATE[x[1]]=x[4];}if(OPEN_BY_ID[x[0]])return;
    var n={id:x[0],type:'technique',name:RG_T2[x[1]].n,rank:x[2],branch:'rasengan',technique_ids:[x[1]],requires:x[3],requirements:{min_level:1,min_stats:{}},sp_cost:0,open:1,src:'rasengan',rg:1};OPEN_NODES.push(n);OPEN_BY_ID[n.id]=n;});
  /* the old Namikaze copies fight as the real thing if anything still uses them (enemies, old logs) */
  [['tq_namikaze_spiralling_sphere','tq_rasengan'],['tq_namikaze_great_spiralling_sphere','tq_big_ball_rasengan']].forEach(function(p){if(D.techs[p[0]]){D.techs[p[0]]=Object.assign({},D.techs[p[1]]);delete D.techs[p[0]].x;}});
  var c=CLAN.clan_namikaze;if(c){c.nodes=c.nodes.filter(function(n){return !RG_OLD[n.id];});c.nodes.forEach(function(n){if(n.id==='st_namikaze_chakra_master')n.requires=['st_namikaze_chakra_sphere','st_namikaze_lightning_instinct'];
    n.requires=(n.requires||[]).map(function(r){return r==='st_namikaze_great_spiralling_sphere'||r==='st_namikaze_spiralling_sphere'?'st_namikaze_chakra_sphere':r;}).filter(function(r,i,L){return L.indexOf(r)===i;});});}})();
function rgJin(){return !!(S&&S.jin&&(!S.jin.bk||S.jin.bk.know&&S.jin.bk.pw>=2));}
function rgGateMsg(g){if(g.indexOf('sg')>=0&&!rgHasSage())return 'Needs Sage Mode';if(g.indexOf('jn')>=0&&!rgJin())return 'Jinchūriki only';return null;}
var _rgBlock2=nodeBlock;nodeBlock=function(n){if(n&&n.rg&&RG_GATE[n.id]&&!S.learned[n.id]&&libOwned(n)){var m=rgGateMsg(RG_GATE[n.id]);if(m)return m;}return _rgBlock2.apply(this,arguments);};
/* in a fight: Sage variants only while Sage Mode is on, jinchūriki variants only in Tailed Beast Mode (the player; enemies keep theirs) */
var _rgLegal=legal;legal=function(c,f){var L=_rgLegal.apply(this,arguments);if(!f||!f.isP)return L;return L.filter(function(x){var g=typeof x.id==='string'&&x.id.indexOf('t:')===0?RG_TGATE[x.id.slice(2)]:null;if(!g)return true;
  if(g.indexOf('sg')>=0&&!rgSageOn(f))return false;if(g.indexOf('jn')>=0&&!(f.mode&&f.mode.k==='bijuu')&&!(g.indexOf('sg')>=0&&rgSageOn(f)&&rgJin()))return false;return true;});};
try{combatAPI.legal=legal;}catch(e){}
/* old saves: the Namikaze spheres become Rasengan / Big Ball Rasengan */
function rgMigrate(s){if(!s||!s.learned)return;var any=0;Object.keys(RG_OLD).forEach(function(o){if(s.learned[o]){delete s.learned[o];s.learned[RG_OLD[o]]=1;any=1;if(s.prac&&s.prac[o]){s.prac[RG_OLD[o]]=(s.prac[RG_OLD[o]]||0)+s.prac[o];delete s.prac[o];}}});
  if(any){s.lib=s.lib||{};s.lib.st_rasengan=1;if(s.learned.st_big_ball_rasengan)s.learned.st_rasengan=1;}
  if(s.lib&&s.lib.st_rasengan)RG_N.forEach(function(x){s.lib[x[0]]=1;});} // the scroll holds the new variants too
try{var _rgEns=MKU.ensure;MKU.ensure=function(s){try{rgMigrate(s);}catch(e){}return _rgEns.apply(this,arguments);};}catch(e){}
/* Namikaze: Minato's own jutsu. After Chakra Sphere you can work it out (25% a year from 12) */
var _rgYear0=rgYear;rgYear=function(){rgMigrate(S);if(S&&S.alive&&!(S.lib&&S.lib.st_rasengan)&&S.clan==='clan_namikaze'&&S.learned&&S.learned.st_namikaze_chakra_sphere&&S.age>=12&&R()<0.25){rgGive('Your clan’s Chakra Sphere keeps spinning faster in your palm until it holds its shape: you have made a Rasengan, like Minato.');return;}return _rgYear0.apply(this,arguments);};
