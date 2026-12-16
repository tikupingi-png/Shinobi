/* ---------- New kekkei genkai (newkg.js, v0.4.9): Explosion, Dust, Storm, Scorch, Swift, Crystal Release + Rinne Sharingan ----------
   Inlined after cleanup.js (NEWKG placeholder). Each has 10 jutsu (D to S) in its own branch, shown in any clan's tree once you
   have awakened it. Who can awaken it (rolled at birth as a hidden destiny, awakened later like other bloodlines):
   Explosion (Iwa 6%), Dust (Iwa 1.5%, the Tsuchikage's line), Storm (Kumo 6%), Swift (Kumo 4%, Yotsuki 8%), Scorch (Suna 5%),
   Crystal (anyone 2%, Yuki 5%). Rinne Sharingan: only someone who already has both the Rinnegan and the Sharingan (5% a year). */
var NK_STG=function(a){return a.map(function(n,i){return {name:n,th:[0,20,40,65,85][i],fx:['Unlocks all '+'DCBAS'.charAt(i)+'-rank techniques of this kekkei genkai.']};});};
var NK_KG={
 kg_explosion_release:{name:'Explosion Release (Bakuton)',jp:'爆遁',desc:'Chakra kneaded into clay or the body itself and detonated. Iwa’s Explosion Corps live by it. Art is an explosion.',st:['Spark','Fuse','Blast','Detonation','Ultimate Art'],br:'explosion',lab:'💥 Explosion Release'},
 kg_dust_release:{name:'Dust Release (Jinton)',jp:'塵遁',desc:'Fire, Earth and Wind combined at once: whatever the cube touches is broken down to molecules. The Tsuchikage’s secret art.',st:['Mote','Particle','Cube','Detachment','Primitive World'],br:'dust',lab:'🔳 Dust Release'},
 kg_storm_release:{name:'Storm Release (Ranton)',jp:'嵐遁',desc:'Water and Lightning fused into beams of light that bend in mid-air. A Kumo bloodline.',st:['Drizzle','Squall','Laser','Tempest','Typhoon'],br:'storm',lab:'⛈️ Storm Release'},
 kg_scorch_release:{name:'Scorch Release (Shakuton)',jp:'灼遁',desc:'Fire and Wind made into floating orbs of heat that dry a body to a husk. A rare Suna bloodline.',st:['Warmth','Heat','Scorch','Searing','Sun'],br:'scorch',lab:'☀️ Scorch Release'},
 kg_swift_release:{name:'Swift Release (Jinsoku)',jp:'迅遁',desc:'A bloodline of pure speed: the user moves faster than the eye can follow. Seen in Kumo.',st:['Quick','Blur','Flash','Sonic','Godspeed'],br:'swift',lab:'💨 Swift Release'},
 kg_crystal_release:{name:'Crystal Release (Shōton)',jp:'晶遁',desc:'Chakra that hardens the moisture in the air into crystal, even sealing living people inside it.',st:['Shard','Prism','Pillar','Formation','Great Crystal'],br:'crystal',lab:'💎 Crystal Release'},
 kg_rinne_sharingan:{name:'Rinne Sharingan',jp:'輪廻写輪眼',desc:'The third eye of the Sage and of Kaguya: rings and tomoe together. Its gaze can trap the whole world in a dream.',st:['Opening','Ripple','Tomoe','Ten-Tails','Infinite'],br:'rinne_sharingan',lab:'🔴 Rinne Sharingan'}};
// [key, name, rank, effects, category]
function nkD(p,s){return {k:'d',p:p,s:s||'ninjutsu'};}function nkT(s,c,t){return {k:'t',s:s,c:c,t:t};}function nkB(st,v,t){return {k:'b',st:st,v:v,t:t};}function nkS(v,t){return {k:'s',v:v,t:t};}function nkX(st,v,t){return {k:'x',st:st,v:v,t:t};}
var NK_TECH={
 kg_explosion_release:[['tag_palm','Explosive Palm','D',[nkD(45)]],['clay_spider','Clay Spider','C',[nkD(110),nkT('staggered',0.4,1)]],['clay_bird','Clay Bird','C',[nkD(120)]],['landmine','Landmine Clay','B',[nkD(300),nkT('knocked_back',0.6,1)]],['centipede','Exploding Clay Centipede','B',[nkD(320),nkT('bound',0.5,2)]],
  ['c2','C2 Dragon','A',[nkD(800)]],['c3','C3 Megaton Bomb','A',[nkD(950)]],['corps','Explosion Corps Strike','A',[nkD(700),nkT('burning',0.6,3)]],['c4','C4 Karura','S',[nkD(1700),nkT('poisoned',0.9,4)]],['c0','C0: Ultimate Art','S',[nkD(2100)]]],
 kg_dust_release:[['mote','Dust Mote','D',[nkD(50)]],['needle','Particle Needle','C',[nkD(130)]],['shell','Cube Shell','C',[nkS(200,3)],'def'],['ray','Detachment Ray','B',[nkD(340)]],['cone','Particle Cone','B',[nkD(320),nkX('stamina',20,3)]],
  ['barrier','Particle Barrier','A',[nkS(900,4)],'def'],['dismantle','Atomic Dismantling','A',[nkD(1000)]],['twin','Twin Detachment','A',[nkD(500),nkD(500)]],['primitive','Detachment of the Primitive World','S',[nkD(2000)]],['great_cube','Great Detachment Cube','S',[nkD(1800),nkT('crushed',0.8,3)]]],
 kg_storm_release:[['spark','Storm Spark','D',[nkD(45),nkT('shocked',0.3,1)]],['laser','Laser Bolt','C',[nkD(120)]],['bind','Storm Bind','C',[nkD(60),nkT('paralysed',0.6,2)]],['circus','Laser Circus','B',[nkD(330)]],['cloud','Storm Cloud Ensemble','B',[nkD(300),nkT('shocked',0.6,2)]],
  ['dark_cloud','Dark Cloud Storm','A',[nkD(850),nkT('paralysed',0.5,2)]],['laser_wall','Laser Wall','A',[nkS(800,3)],'def'],['beam','Thunder Beam','A',[nkD(900)]],['tempest','Laser Tempest','S',[nkD(1700),nkT('shocked',0.8,3)]],['typhoon','Storm Release: Typhoon Beam','S',[nkD(1900)]]],
 kg_scorch_release:[['ember','Ember Orb','D',[nkD(45),nkT('burning',0.3,2)]],['stream','Scorching Stream','C',[nkD(120),nkT('burning',0.5,2)]],['mirage','Heat Mirage','C',[nkB('speed',20,3)],'buf'],['twin','Twin Scorch Orbs','B',[nkD(330),nkT('burning',0.6,3)]],['migraine','Searing Migraine','B',[nkD(280),nkX('stamina',20,3)]],
  ['cloak','Scorch Cloak','A',[nkS(700,4),nkB('ninjutsu',25,4)],'buf'],['wheel','Flying Scorch Wheel','A',[nkD(850),nkT('burning',0.7,3)]],['desiccate','Desiccation','A',[nkD(950)]],['murder','Extremely Steaming Murder','S',[nkD(1800),nkT('burning',0.9,4)]],['sun','Scorch Release: Sun Disk','S',[nkD(1900)]]],
 kg_swift_release:[['step','Swift Step','D',[nkB('speed',15,3)],'buf'],['blur','Blur Strike','C',[nkD(120,'taijutsu')]],['after','Afterimage','C',[nkB('speed',25,3)],'buf'],['kick','Lightning-Speed Kick','B',[nkD(330,'taijutsu')]],['barrage','Swift Barrage','B',[nkD(160,'taijutsu'),nkD(160,'taijutsu')]],
  ['sonic','Sonic Rush','A',[nkD(850,'taijutsu')]],['hundred','Hundred-Step Flash','A',[nkD(450,'taijutsu'),nkD(450,'taijutsu')]],['charge','Wind-Splitting Charge','A',[nkD(800,'taijutsu'),nkT('knocked_back',0.7,1)]],['instant','Instant Kill','S',[nkD(1800,'taijutsu')]],['godspeed','Godspeed Rush','S',[nkD(1500,'taijutsu'),nkB('speed',50,4)]]],
 kg_crystal_release:[['shard','Crystal Shard','D',[nkD(45)]],['needle','Crystal Needles','C',[nkD(120),nkT('bleeding',0.4,2)]],['mirror','Crystal Mirror','C',[nkS(180,3)],'def'],['pillar','Crystal Pillar','B',[nkD(320),nkT('bound',0.5,2)]],['shuriken','Crystal Shuriken','B',[nkD(330)]],
  ['armour','Crystal Armour','A',[nkS(900,5)],'def'],['six_red','Six Red Crystal Formation','A',[nkD(600),nkT('sealed',0.6,3)]],['dragon','Crystal Dragon','A',[nkD(900)]],['prison','Crystal Prison','S',[nkD(1300),nkT('bound',0.95,4)]],['great','Great Crystal Formation','S',[nkD(1900)]]],
 kg_rinne_sharingan:[['sight','Rinne Sight','B',[nkB('perception',40,5)],'buf'],['bansho','Banshō Ten’in','B',[nkD(350),nkT('staggered',0.7,1)]],['shinra','Shinra Tensei','A',[nkD(950),nkT('knocked_back',0.9,1)]],['limbo','Limbo: Border Jail','A',[nkD(700),nkD(400)]],['orb','Truth-Seeking Sphere','A',[nkD(900),nkS(600,3)]],
  ['rebirth','Rinne Rebirth','S',[{k:'h',v:100}],'hea'],['amenominaka','Amenominaka','S',[nkD(2000),nkT('confused',0.8,3)]],['ash','All-Killing Ash Bones','S',[nkD(2200),nkT('sealed',0.7,4)]],['chibaku','Chibaku Tensei','S',[nkD(2600),nkT('crushed',0.9,3)]],['infinite','Infinite Tsukuyomi','S',[nkD(1500,'genjutsu'),nkT('genjutsu',0.95,6)]]]};
var NK_COST={D:[6,0],C:[24,1],B:[60,2],A:[130,3],S:[280,5]};
var NK_N=[];
(function(){Object.keys(NK_KG).forEach(function(kg){var K=NK_KG[kg];if(!D.kgs[kg])D.kgs[kg]={name:K.name,jp:K.jp,type:'kekkei_genkai',cls:'canon',clans:[],desc:K.desc,stages:NK_STG(K.st)};OPEN_BR[K.br]=K.lab;
  var prev={};NK_TECH[kg].forEach(function(x,i){var tid='tq_'+K.br+'_'+x[0],nid='st_'+K.br+'_'+x[0],r=x[2],dmg=x[3].filter(function(e){return e.k==='d';}).reduce(function(a,e){return a+e.p;},0);
    if(!D.techs[tid])D.techs[tid]={n:x[1],r:r,t:kg==='kg_rinne_sharingan'?'dojutsu':'kekkei_genkai',na:null,c:NK_COST[r][0],cd:NK_COST[r][1],e:x[3],p:dmg,g:x[4]||'off',cl:'canon-style',o:0,x:1,d:K.name+': '+x[1]+(dmg?' ('+dmg+' power)':'')+'.'};
    var req='DCBAS'.indexOf(r)>0&&prev['DCBAS'.charAt('DCBAS'.indexOf(r)-1)]?[prev['DCBAS'.charAt('DCBAS'.indexOf(r)-1)]]:[];
    var n={id:nid,type:'technique',name:x[1],rank:r,branch:K.br,technique_ids:[tid],requires:req,requirements:{min_level:1,min_stats:{},kekkei_genkai:[kg]},sp_cost:0,open:0,src:'kg',nk:kg};
    if(!prev[r])prev[r]=nid;if(!OPEN_BY_ID[nid]){OPEN_NODES.push(n);OPEN_BY_ID[nid]=n;NK_N.push(n);}});});})();
var _nkVis=nodeVisible;nodeVisible=function(n){if(n&&n.nk)return hasKG(n.nk);return _nkVis.apply(this,arguments);};
var _nkLib=libList;libList=function(){return _nkLib.apply(this,arguments).filter(function(n){return !n.nk;});};
/* KG rank gates: the stage of the bloodline unlocks its ranks, like the other kekkei genkai */
var _nkBlock=nodeBlock;nodeBlock=function(n){var b=_nkBlock.apply(this,arguments);if(b||!n||!n.nk)return b;var need='DCBAS'.indexOf(n.rank);return kgStage(n.nk)<need?D.kgs[n.nk].name.replace(/ \(.*/,'')+' stage '+D.kgs[n.nk].stages[need].name:null;};
/* who can awaken them */
function nkRoll(){if(!S)return;var v=S.village,c=S.clan,d=S.destiny=S.destiny||{};function add(kg,p,per){if(!d[kg]&&R()<p)d[kg]={per:per||0.1,cond:[]};}
  if(v==='village_iwa'){add('kg_explosion_release',0.06);add('kg_dust_release',0.015,0.05);}
  if(v==='village_kumo'){add('kg_storm_release',0.06);add('kg_swift_release',c==='clan_yotsuki'?0.08:0.04);}
  if(v==='village_suna')add('kg_scorch_release',0.05);
  add('kg_crystal_release',c==='clan_yuki'?0.05:0.02);}
var _nkNL=newLife;newLife=function(o){var r=_nkNL.apply(this,arguments);try{nkRoll();}catch(e){}return r;};
function nkYear(){if(!S||!S.alive)return;
  if(!hasKG('kg_rinne_sharingan')&&hasKG('kg_rinnegan')&&hasKG('kg_sharingan')&&R()<0.05)awaken('kg_rinne_sharingan','A third eye opens on your brow:');
  // using your new bloodline grows it (simple yearly mastery for the new ones)
  Object.keys(NK_KG).forEach(function(kg){if(hasKG(kg))addMastery(kg,ri(4,9));});}
var _nkAge=ageUp;ageUp=function(){var a=S&&S.age;var r=_nkAge.apply(this,arguments);if(S&&S.alive&&S.age!==a){try{nkYear();}catch(e){if(window.SL_DEBUG)throw e;}}return r;};
