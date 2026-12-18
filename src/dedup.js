/* ---------- No doubled jutsu (dedup.js, v0.5.92, dd* prefix) ----------
   Tiku (Dec 18): "check for doubling jutsus". Many modules add jutsu (data.js, libplus.js, trees.js, newkg.js, teach.js, modes.js...)
   and some ended up twice: the same jutsu in a clan tree and in the Village Library, or twice in one clan tree under two spellings.
   1. DD_DROP: the extra copy (node + its technique) is removed everywhere; the canon one stays. Old saves are moved over (ddFixSave).
   2. DD_LIBHIDE: scrolls that stay in their own clan's tree but no longer show in everyone's Library (another scroll is the same jutsu).
      The Library also hides any scroll that is the same jutsu as one in your own clan tree.
   3. Sage Mode: the Senju tree node now gives the real Sage Mode (modes.js); learning either one counts as both.
   4. Safety net: a fight never lists two moves with the same name (keeps the stronger one).
   Rasengan family / Great Spiralling Sphere are handled in rasengan.js, not here. */
var DD_DROP=[ // [removed node, kept node]
 ['st_tr_sarutobi_earth_release_mud_wall','st_lib_earth_mud_wall'],
 ['st_tr_sarutobi_fire_release_burning_ash','st_lib_fire_burning_ash'],
 ['st_tr_sarutobi_chakra_blades','st_sarutobi_chakra_blade'],
 ['st_tr_hozuki_water_release_great_waterfall','st_lib_water_great_waterfall'],
 ['st_tr_hozuki_water_release_water_shark_bomb','st_hoshigaki_shark_bomb'],
 ['st_tr_shimura_wind_release_pressure_damage','st_lib_wind_pressure_damage'],
 ['st_tr_shimura_wind_release_vacuum_bullet','st_shimura_wind_bullet'],
 ['st_tr_uchiha_fire_release_great_dragon_fire','st_lib_fire_great_dragon_fire'],
 ['st_tr_uchiha_fire_release_majestic_destroyer_flame','st_lib_fire_majestic_destroyer_flame'],
 ['st_tr_clanless_earth_release_headhunter','st_lib_earth_headhunter'],
 ['st_tr_terumi_lava_release_melting_apparition','st_terumi_melting_apparition'],
 ['st_tr_terumi_boil_release_skilled_mist','st_terumi_skilled_mist'],
 ['st_tr_inuzuka_twin_headed_wolf','st_inuzuka_two_headed_wolf'],
 ['st_tr_yotsuki_lightning_release_laser_circus','st_storm_circus'],
 ['st_lib_fire_great_flame','st_lib_fire_great_flame_flower'],
 ['st_lib_earth_flow_river','st_lib_earth_earth_flow_river'],
 ['st_lib_lightning_beast','sg_lb_hound']];
var DD_LIBHIDE={st_clanless_clone:1,st_clanless_substitution:1,st_yotsuki_static_spark:1,st_sarutobi_fire_ball:1,st_sarutobi_shadow_clone:1,st_shimura_wind_sweep:1};
var DD_NODE={},DD_TECH={}; // removed id -> kept id (nodes, techniques); old saves are remapped through these
function ddStem(s){return String(s||'').toLowerCase().replace(/[\u0100-\u017f]/g,function(c){return c.normalize?c.normalize('NFD').charAt(0):c;}).replace(/^[a-z ]+ release:\s*/,'')
  .replace(/\b(technique|jutsu|the|of|no|style|art|practice|drill|sweep)\b/g,'').replace(/[^a-z0-9]/g,'');}
function ddAllNodes(){var out=[];D.clans.forEach(function(c){(c.nodes||[]).forEach(function(n){out.push(n);});});OPEN_NODES.forEach(function(n){out.push(n);});return out;}
(function(){
  var all=ddAllNodes(),byId={};all.forEach(function(n){byId[n.id]=byId[n.id]||n;});
  DD_DROP.forEach(function(p){var dn=byId[p[0]],kn=byId[p[1]];if(!dn||!kn)return;
    var dt=(dn.technique_ids||[])[0],kt=(kn.technique_ids||[])[0];DD_NODE[dn.id]=kn.id;if(dt&&kt&&dt!==kt)DD_TECH[dt]=kt;
    if(typeof TR_DUP!=='undefined'&&dn.tr)TR_DUP[dn.id]=kn.id;}); // trees.js bookkeeping (smoke-trees counts these)
  var gone=function(n){return !!DD_NODE[n.id]||(n.tc&&DD_TECH[(n.technique_ids||[])[0]]);};
  // taught copies of a removed jutsu point at the kept jutsu's copy (or the kept node)
  all.forEach(function(n){if(n.tc&&!DD_NODE[n.id]){var t=(n.technique_ids||[])[0];if(DD_TECH[t]){var kc=typeof tcCopyId==='function'?tcCopyId(DD_TECH[t]):null;DD_NODE[n.id]=(kc&&byId[kc])?kc:DD_NODE[TC_TECH&&TC_TECH[t]?TC_TECH[t].n.id:'']||null;if(!DD_NODE[n.id])delete DD_NODE[n.id];}}});
  var req={};all.forEach(function(n){if(gone(n))req[n.id]=(n.requires||[]).slice();});
  function fixReq(list){var out=[];(list||[]).forEach(function(r){if(req[r])fixReq(req[r]).forEach(function(x){if(out.indexOf(x)<0)out.push(x);});else if(out.indexOf(r)<0)out.push(r);});return out;}
  D.clans.forEach(function(c){c.nodes=(c.nodes||[]).filter(function(n){return !gone(n);});c.nodes.forEach(function(n){if(n.requires)n.requires=fixReq(n.requires);});});
  for(var i=OPEN_NODES.length-1;i>=0;i--){var n=OPEN_NODES[i];if(gone(n)){delete OPEN_BY_ID[n.id];if(typeof TC_NODE!=='undefined')delete TC_NODE[n.id];OPEN_NODES.splice(i,1);}else if(n.requires)n.requires=fixReq(n.requires);}
  [typeof TR_N!=='undefined'?TR_N:null,typeof LP_N!=='undefined'?LP_N:null].forEach(function(arr){if(!arr)return;for(var j=arr.length-1;j>=0;j--)if(DD_NODE[arr[j].id])arr.splice(j,1);});
  // the removed techniques: gone from the game, canon characters use the kept one
  var used={};ddAllNodes().forEach(function(n){(n.technique_ids||[]).forEach(function(t){used[t]=1;});});
  Object.keys(DD_TECH).forEach(function(t){if(!used[t]){delete D.techs[t];if(typeof TC_TECH!=='undefined')delete TC_TECH[t];if(typeof CLAN_TECH!=='undefined')delete CLAN_TECH[t];[typeof FIGHT_END!=='undefined'?FIGHT_END:null,typeof SL_FE!=='undefined'?SL_FE:null,typeof SL_CRIP!=='undefined'?SL_CRIP:null,typeof SL_KIND!=='undefined'?SL_KIND:null].forEach(function(m){if(m&&t in m){if(!(DD_TECH[t] in m))m[DD_TECH[t]]=m[t];delete m[t];}});}});
  function mapList(a){if(!a)return a;var o=[];a.forEach(function(t){t=DD_TECH[t]||t;if(o.indexOf(t)<0)o.push(t);});return o;}
  D.chars.forEach(function(c){try{var ds=Object.getOwnPropertyDescriptor(c,'techs');if(ds&&!ds.get&&c.techs)c.techs=mapList(c.techs);}catch(e){}});
  if(typeof CA_RAW!=='undefined')Object.keys(CA_RAW).forEach(function(k){if(CA_RAW[k]&&CA_RAW[k].techs)CA_RAW[k].techs=mapList(CA_RAW[k].techs);});
  if(typeof TC_KNOW!=='undefined')Object.keys(TC_KNOW).forEach(function(k){TC_KNOW[k]=mapList(TC_KNOW[k]);});
  // Sage Mode: the Senju tree's Sage Mode is the real mode (one turn gathering, then +50% damage)
  var ss=byId.st_senju_sage_mode;if(ss&&D.techs.tq_mode_sage)ss.technique_ids=['tq_mode_sage'];
  for(var k in POOL)delete POOL[k];JF_IDX={};if(typeof JG!=='undefined'){JG.idx=null;JG.map=null;}
})();
/* old saves: every removed node/technique id becomes the kept one (before remapLife drops unknown ids) */
function ddMapId(x){if(typeof x!=='string')return x;if(DD_NODE[x])return DD_NODE[x];if(DD_TECH[x])return DD_TECH[x];
  var m=/^(.*)@(fire|water|wind|earth|lightning)$/.exec(x);if(m&&(DD_NODE[m[1]]||DD_TECH[m[1]]))return (DD_NODE[m[1]]||DD_TECH[m[1]])+'@'+m[2];return x;}
function ddFixSave(s){if(!s||typeof s!=='object')return s;var seen=[];
  (function walk(o,d){if(!o||typeof o!=='object'||d>12||seen.indexOf(o)>=0)return;seen.push(o);
    if(Array.isArray(o)){for(var i=0;i<o.length;i++){if(typeof o[i]==='string')o[i]=ddMapId(o[i]);else walk(o[i],d+1);}return;}
    Object.keys(o).forEach(function(k){var v=o[k],nk=ddMapId(k);if(typeof v==='string')v=o[k]=ddMapId(v);else walk(v,d+1);
      if(nk!==k){if(o[nk]==null||o[nk]===0||o[nk]===false)o[nk]=v;delete o[k];}});})(s,0);
  ddSage(s);return s;}
function ddSage(s){s=s||S;if(!s||!s.learned)return;if(s.learned.st_senju_sage_mode||s.learned.st_mode_sage){
  if(s.learned.st_senju_sage_mode&&!s.learned.st_mode_sage)s.learned.st_mode_sage=1;if(s.modes)s.modes.sage=1;}}
var _ddRL=remapLife;remapLife=function(s){try{ddFixSave(s);}catch(e){if(window.SL_DEBUG)throw e;}return _ddRL.apply(this,arguments);};
var _ddLearn=learn;learn=function(){var r=_ddLearn.apply(this,arguments);try{ddSage();}catch(e){}return r;};
var _ddMdY=mdYear;mdYear=function(){try{ddSage();}catch(e){}return _ddMdY.apply(this,arguments);};
// a Senju who has the tree's Sage Mode never sees a second "Sage Mode" node
var _ddVis=nodeVisible;nodeVisible=function(n){if(n&&n.id==='st_mode_sage'&&S&&S.learned&&S.learned.st_senju_sage_mode)return false;return _ddVis.apply(this,arguments);};
/* Library: no scroll that is already in your own clan tree (by name), and none of the hidden twins */
function ddOwnStems(){var o={};if(!S||!CLAN[S.clan])return o;CLAN[S.clan].nodes.forEach(function(n){if(n.type!=='passive'&&!n.open)o[ddStem(n.name)]=1;});return o;}
var _ddLib=libList;libList=function(){var own=ddOwnStems();return _ddLib.apply(this,arguments).filter(function(n){return !DD_LIBHIDE[n.id]&&!own[ddStem(n.name)];});};
/* fights: two moves with the same name (e.g. a clan weapon's move and the same clan-tree jutsu) show once, the stronger one */
function ddMovePow(m){return (m.fx||[]).reduce(function(a,e){return a+(e.k==='d'?(e.p||0):0);},0);}
var _ddPF=playerFighter;playerFighter=function(){var f=_ddPF.apply(this,arguments);try{if(f&&f.moves){var best={},keep=[];
  f.moves.forEach(function(m){var k=ddStem(m.name);if(!k){keep.push(m);return;}var b=best[k];if(!b){best[k]=m;keep.push(m);}else if(ddMovePow(m)>ddMovePow(b)){keep[keep.indexOf(b)]=m;best[k]=m;}});
  f.moves=keep;}}catch(e){if(window.SL_DEBUG)throw e;}return f;};
try{combatAPI.playerFighter=playerFighter;}catch(e){}
var DD={drop:DD_DROP,node:DD_NODE,tech:DD_TECH,libHide:DD_LIBHIDE,fix:ddFixSave,stem:ddStem};
