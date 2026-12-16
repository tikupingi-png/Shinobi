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
