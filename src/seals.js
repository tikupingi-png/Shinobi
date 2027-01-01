/* ---------- v0.5.5 fight-ending jutsu, cripples and seals (Tiku approved Dec 17).
   - More jutsu end the fight (FIGHT_END in combat2.js; extremely powerful targets still resist).
   - Reaper Death Seal / Reaper's Pact kill the user too. Reverse Four Symbols costs the user heavy HP.
   - Cripples: lasting effects until the fight ends (f.crip), checked once when the jutsu lands.
   - Seal Breaking removes one cripple from yourself. Flying Thunder marks let you always flee from that foe. ---------- */
var SL_FE={tq_uzumaki_chakra_chains:0.75,tq_tr_shimura_reverse_four_symbols_sealing:0.85,tq_tr_shimura_back_four_symbol_seal:0.75,
  tq_shimura_secret_hand:0.8,tq_tr_uzumaki_five_elements_seal:0.5,tq_tr_uchiha_susanoo_totsuka_blade:0.9,tq_rinne_sharingan_chibaku:0.85,tq_otsutsuki_soul_removal:0.85,
  tq_rinne_sharingan_infinite:0.95,tq_tr_uchiha_eternal_tsukuyomi:0.7,tq_kurama_endless_dream:0.7,tq_lib_gen_infinite_corridor:0.5,
  tq_swift_instant:0.6,tq_kamizuru_death_sting:0.5,tq_chinoike_heart_strike:0.5,tq_crystal_prison:0.75,tq_nara_shadow_sovereign:0.6,tq_otsutsuki_planetary_devastation:0.8};
var SL_KIND={tq_swift_instant:'kill',tq_kamizuru_death_sting:'kill',tq_chinoike_heart_strike:'kill',tq_otsutsuki_soul_removal:'kill',
  tq_rinne_sharingan_infinite:'mind',tq_tr_uchiha_eternal_tsukuyomi:'mind',tq_kurama_endless_dream:'mind',tq_lib_gen_infinite_corridor:'mind',
  tq_crystal_prison:'hold',tq_nara_shadow_sovereign:'hold',tq_otsutsuki_planetary_devastation:'hold',tq_rinne_sharingan_chibaku:'hold'};
(function(){
  var reg=[
    ['tq_tr_uchiha_susanoo_totsuka_blade',['ems','Susanoo: Totsuka Blade','S','t','sealed'],'kg_eternal_mangekyo_sharingan'],
    ['tq_tr_uchiha_eternal_tsukuyomi',['ems','Eternal Tsukuyomi','A','g'],'kg_eternal_mangekyo_sharingan'],
    ['tq_tr_uchiha_unfading_amaterasu',['ems','Unfading Amaterasu','A','t','burning'],'kg_eternal_mangekyo_sharingan']
  ];
  reg.forEach(function(x){
    if(D&&D.techs&&!D.techs[x[0]]){
      D.techs[x[0]]=typeof trTech==='function'?trTech(x[1],x[2]):{n:x[1][1],r:x[1][2],t:'mangekyo',na:null,c:x[1][2]==='S'?36:24,cd:x[1][2]==='S'?4:3,e:[{k:'d',p:x[1][2]==='S'?1190:850,s:x[1][3]==='g'?'genjutsu':'ninjutsu'}],p:x[1][2]==='S'?1190:850,g:'off',cl:'canon-style',o:0,x:1,d:x[1][1]+'.'};
    }
  });
})();
Object.keys(SL_FE).forEach(function(k){FIGHT_END[k]=SL_FE[k];});
var SL_REVERSE={tq_tr_shimura_reverse_four_symbols_sealing:0.4}; // share of the user's max HP the seal costs
/* cripples: p = chance when it lands; effects last until the fight ends */
var SL_CRIP={
  tq_hyuga_tenketsu_seal:{p:0.6,lab:'chakra points closed',cost:1.3},
  tq_hyuga_trigrams_64:{p:0.55,lab:'chakra points closed',cost:1.5,dmg:0.85},
  tq_hyuga_palms_128:{p:0.5,lab:'chakra network sealed',taiOnly:1},tq_hyuga_sealed_palm:{p:0.5,lab:'chakra network sealed',taiOnly:1},tq_hyuga_thousand_palm:{p:0.5,lab:'chakra network sealed',taiOnly:1},
  tq_uzumaki_suppression_seal:{p:0.6,lab:'chakra suppressed',noHigh:1},
  tq_shimura_sealing_cage:{p:0.55,lab:'sealing cage',noHigh:1,slow:30},
  tq_aburame_chakra_drain:{p:0.6,lab:'chakra-eating bugs',chDrain:0.05},
  tq_kamizuru_paralysing_venom:{p:0.6,lab:'venom',slow:40},
  tq_yuki_thousand_needles:{p:0.5,lab:'needle wounds',slow:20},tq_tr_yuki_thousand_needles_of_death:{p:0.5,lab:'needle wounds',slow:20},
  tq_tr_uchiha_unfading_amaterasu:{p:0.8,lab:'black flames',burn:0.05},
  tq_terumi_skilled_mist:{p:0.6,lab:'armour melted',def:-30},
  tq_uchiha_mind_rend:{p:0.5,lab:'mind rent',genDmg:0.75,lose:0.25},
  tq_tr_uzumaki_uzumaki_sealing_spiral:{p:0.6,lab:'chakra spiral seal',cost:1.3},
  tq_tr_uzumaki_contract_seal:{p:0.6,lab:'contract sealed',noMode:1},
  tq_shimura_silence_seal:{p:0.55,lab:'silenced',noSeals:1},tq_tr_shimura_tongue_tie_seal:{p:0.55,lab:'tongue-tied',noSeals:1},
  tq_hyuga_seal_authority:{p:0.7,lab:'Caged Bird Seal',cage:1,hyuga:1},tq_tr_hyuga_main_house_seal:{p:0.7,lab:'Caged Bird Seal',cage:1,hyuga:1}};
var SL_FALLBACK={tq_kamizuru_death_sting:{lab:'deadly wound',burn:0.04,dmg:0.8},tq_chinoike_heart_strike:{lab:'deadly wound',burn:0.04,dmg:0.8},tq_tr_uzumaki_five_elements_seal:{lab:'chakra suppressed',noHigh:1}};
var SL_ARM={p:0.12,lab:'arm severed',arm:1};
var SL_FTG=['tq_senju_flying_thunder_god','tq_namikaze_flying_thunder_step','tq_namikaze_flying_thunder_flash','tq_namikaze_yellow_flash','tq_namikaze_marked_kunai','tq_tr_namikaze_marked_kunai_throw'];
var SL_REAPER={tq_uzumaki_reaper_death_seal:1,tq_sarutobi_reaper_pact:1};
function slTech(m){return m&&D.techs[m.tid]||{};}
function slCrips(f){return (f&&f.crip)||[];}
function slHas(f,k){return slCrips(f).some(function(x){return x[k];});}
function slMul(f,k){var v=1;slCrips(f).forEach(function(x){if(x[k])v*=x[k];});return v;}
function slSum(f,k){var v=0;slCrips(f).forEach(function(x){if(x[k])v+=x[k];});return v;}
function slHyuga(f){return (f.kgs||[]).indexOf('kg_byakugan')>=0||/Hy[uū]ga/i.test(f.name||'');}
function slCripple(c,f,o,def,src){ // put a lasting cripple on o (from f)
  if(!o||o.hp<=0)return false;o.crip=o.crip||[];if(o.crip.some(function(x){return x.src===src;}))return false;
  var x={};for(var k in def)if(k!=='p')x[k]=def[k];x.src=src;
  if(x.cost){o.moves=o.moves.map(function(m){var n={};for(var q in m)n[q]=m[q];n.cost=Math.round(m.cost*x.cost);return n;});}
  if(x.slow){x.spd0=o.speed;o.speed=o.speed*(1-x.slow/100);setMod(o,'dodge',-x.slow,999,src);}
  if(x.def)setMod(o,'def',x.def,999,src);
  if(x.all){setMod(o,'atk',x.all,999,src);setMod(o,'def',x.all,999,src);setMod(o,'dodge',x.all,999,src);}
  if(x.noMode&&o.mode&&o.mode.t>0){o.mode=null;o.sageOn=0;}
  o.crip.push(x);
  var W=o.isP?'You are':o.name+' is',what=x.cost?'jutsu cost '+Math.round((x.cost-1)*100)+'% more chakra':x.taiOnly?'only taijutsu and basic attacks are left':x.noHigh?'no B-rank or higher jutsu':x.chDrain?'loses '+Math.round(x.chDrain*100)+'% chakra every turn':
    x.burn?'loses '+Math.round(x.burn*100)+'% HP every turn':x.slow?'speed and evasion −'+x.slow+'%':x.def?'defence '+x.def+'%':x.genDmg?'genjutsu −25%, may lose turns':x.noKG?'no bloodline jutsu, cannot flee':x.all?'all stats −25%':
    x.noMode?'no summons or modes':x.noSeals?'no hand-seal jutsu':x.cage?'loses every other turn':x.arm?'taijutsu halved, seal jutsu weaker':'';
  c.log.push('🩸 Crippled: '+W+' '+(x.lab||'crippled')+' for the rest of the fight ('+what+').');
  return true;}
function slUncripple(c,f){var L=slCrips(f);if(!L.length)return false;var x=L.pop();
  if(x.cost)f.moves=f.moves.map(function(m){var n={};for(var q in m)n[q]=m[q];n.cost=Math.round(m.cost/x.cost);return n;});
  if(x.slow&&x.spd0!=null)f.speed=x.spd0;
  f.mods=f.mods.filter(function(m){return m.n!==x.src;});
  c.log.push('🔓 '+(f.isP?'You break':f.name+' breaks')+' the '+(x.lab||'seal')+'.');return true;}
/* actions */
var _slDo=doAction; doAction=function(c,f,o,act){
  var tid=typeof act==='string'&&act.indexOf('t:')===0?act.slice(2):null;
  var s0={hp:o.hp,skip:o.skip,sts:(o.sts||[]).length,mods:o.mods.length,ch:o.ch,dots:o.dots.length},ch0=f.ch,cd0=tid?(f.cds[act]||0):0,L0=c.log.length;
  var r=_slDo.apply(this,arguments);
  if(!tid)return r;
  var used=f.ch<ch0||(f.cds[act]||0)>cd0;if(!used)return r;
  if(FIGHT_END[tid]&&!f.feUsed){f.feUsed=1;if(f.isP)c.log.push('🔒 That was your one fight-ending jutsu for this fight.');} // v0.5.x: one fight-ender per fight per side
  var T=D.techs[tid]||{},onlyV=(T.e||[]).every(function(e){return e.k==='v';});
  var landed=onlyV||o.hp<s0.hp||o.skip>s0.skip||(o.sts||[]).length!==s0.sts||o.mods.length!==s0.mods||o.ch<s0.ch||o.dots.length!==s0.dots;
  // wording for fight-enders that are not seals
  var kd=SL_KIND[tid];if(kd)for(var i=L0;i<c.log.length;i++){c.log[i]=c.log[i].replace(/(You are|.+? is) sealed away\. The fight is over\./,function(_,w){return w+(kd==='kill'?' struck down':kd==='mind'?' lost inside the jutsu':' held helpless')+'. The fight is over.';});}
  // Reaper: the user dies too
  if(SL_REAPER[tid]){if(c.spar){f.hp=Math.max(1,Math.min(f.hp,1));}else{f.hp=0;if(f.isP)c.reaperP=1;}c.log.push('💀 The Reaper takes its price: '+(f.isP?'you give':f.name+' gives')+' up '+(f.isP?'your':'their')+' life.');}
  if(SL_REVERSE[tid]&&f.hp>0){var cost=Math.round(f.maxhp*SL_REVERSE[tid]);f.hp=Math.max(1,f.hp-cost);c.log.push('🩸 The reverse seal tears '+cost+' HP from '+(f.isP?'you':f.name)+'.');}
  // Seal Breaking: remove one cripple from yourself
  if(tid==='tq_uzumaki_seal_breaking')slUncripple(c,f);
  // Flying Thunder mark
  if(SL_FTG.indexOf(tid)>=0&&f.isP&&!c.ftg){c.ftg=1;c.log.push('⚡ '+o.name+' carries your Flying Thunder mark. You can escape them at any time.');}
  if(o.hp<=0||!landed)return r;
  var huge=o.maxhp>=f.maxhp*2.2,k=huge?0.5:1;
  var cd=SL_CRIP[tid];
  if(cd&&!(cd.hyuga&&!slHyuga(o))&&R()<cd.p*k)slCripple(c,f,o,cd,T.n||tid);
  if(SL_FALLBACK[tid]&&FIGHT_END[tid])slCripple(c,f,o,SL_FALLBACK[tid],(T.n||tid)+' ');
  if(T.r==='S'&&(T.na==='wind'||tid.indexOf('tq_sw_')===0)&&R()<SL_ARM.p*k)slCripple(c,f,o,SL_ARM,'Severed arm');
  return r;};
/* damage: crippled attackers hit softer */
var _slDD=dealDamage; dealDamage=function(c,att,def,power,scale,noDodge){
  if(att&&att.crip&&att.crip.length){power*=slMul(att,'dmg');if(scale==='genjutsu')power*=slMul(att,'genDmg');if(slHas(att,'arm'))power*=scale==='taijutsu'?0.5:0.75;}
  return _slDD.call(this,c,att,def,power,scale,noDodge);};
/* what a crippled fighter can still do */
function slBlocked(f,x){var m=x.move;if(f.feUsed&&m&&FIGHT_END[m.tid])return true;if(!f.crip||!f.crip.length)return false;var t=m?slTech(m).t:null;
  if(x.id==='flee')return slHas(f,'noFlee');
  if(x.eye||x.cat==='eye'||(typeof x.id==='string'&&x.id.indexOf('mku:')===0)){return slHas(f,'taiOnly')||slHas(f,'noKG');}
  if(!m)return false;
  if(slHas(f,'taiOnly')&&t!=='taijutsu')return true;
  if(slHas(f,'noHigh')&&'BAS'.indexOf(m.rank)>=0)return true;
  if(slHas(f,'noKG')&&/kekkei_genkai|dojutsu|mangekyo/.test(t||''))return true;
  if(slHas(f,'noSeals')&&/ninjutsu|genjutsu|fuinjutsu|kekkei_genkai/.test(t||''))return true;
  if(slHas(f,'noMode')&&((typeof MD_ACT!=='undefined'&&MD_ACT[x.id])||/^t:tq_mode_|summon/i.test(x.id+' '+(m.name||''))))return true;
  return false;}
var _slLegal=legal; legal=function(c,f){var L=_slLegal.apply(this,arguments);if(f&&!f.isP&&c.p&&c.p.hp>c.p.maxhp*FE_HURT)L=L.filter(function(x){return !(x.move&&FIGHT_END[x.move.tid]);}); // nobody seals you away while you're still standing straight
  if(!f.feUsed&&(!f.crip||!f.crip.length))return L;return L.filter(function(x){return !slBlocked(f,x);});};
var _slCat=catItems; catItems=function(c){var g=_slCat(c);Object.keys(g).forEach(function(k){g[k].forEach(function(it){if(!it.ok&&it.x&&slBlocked(c.p,it.x))it.why=c.p.feUsed&&it.x.move&&FIGHT_END[it.x.move.tid]?'fight-ender used':'crippled';});});return g;};
var _slAI=aiPick; aiPick=function(c,f,o,allowFlee){var a=_slAI.apply(this,arguments);
  if(typeof a==='string'&&a.indexOf('t:')===0&&SL_REAPER[a.slice(2)]&&(f.isP||f.hp/f.maxhp>0.25))a='basic'; // nobody pays the Reaper lightly; auto-resolve never does it for you
  if(a==='flee'&&slHas(f,'noFlee'))a='guard';return a;};
var _slFlee=fleeTry; fleeTry=function(c,f,o){
  if(slHas(f,'noFlee')){c.log.push('⚖️ '+(f.isP?'You are':f.name+' is')+' judged and cannot flee.');return false;}
  if(f.isP&&c.ftg){c.log.push('⚡ You flash to a Flying Thunder mark and are gone.');return true;}
  return _slFlee.apply(this,arguments);};
var _slCant=cannotAct; cannotAct=function(c,f){
  if(_slCant.apply(this,arguments))return true;if(!f.crip||!f.crip.length)return false;
  if(slHas(f,'cage')){f.cageT=(f.cageT||0)+1;if(f.cageT%2===0){c.log.push('🐦 The Caged Bird Seal burns: '+(f.isP?'you lose':f.name+' loses')+' the turn.');return true;}}
  var lo=slSum(f,'lose');if(lo>0&&R()<lo){c.log.push('🌀 '+(f.isP?'Your':f.name+'\'s')+' rent mind falters: the turn is lost.');return true;}
  return false;};
var _slEnd=endTurn; endTurn=function(c,f,o){_slEnd.apply(this,arguments);if(!f.crip||!f.crip.length||f.hp<=0)return;
  var b=slSum(f,'burn');if(b>0){var d=Math.max(1,Math.round(f.maxhp*b));f.hp=Math.max(0,f.hp-d);c.log.push('🩸 '+(f.isP?'You lose ':f.name+' loses ')+d+' HP to lasting wounds.');}
  var cd=slSum(f,'chDrain');if(cd>0){var dc=Math.round(f.maxch*cd);f.ch=Math.max(0,f.ch-dc);}};
var _slFin=finish; finish=function(c,res){var was=c.over,r=_slFin.apply(this,arguments);
  if(!was&&c.reaperP&&S&&S.alive&&!c.spar){c.died=true;die('Paid the Reaper\'s price: '+(c.spec&&c.spec.title||'a sealing'));}return r;};
var _slSide=sideHTML; sideHTML=function(f,en){var h=_slSide(f,en);if(!f.crip||!f.crip.length)return h;
  var chips=f.crip.map(function(x){return '<span class="chip no">🩸 '+esc(x.lab||'crippled')+'</span>';}).join('');var i=h.lastIndexOf('</div>');return i>0?h.slice(0,i)+chips+h.slice(i):h+chips;};
var _slDesc=catDesc; catDesc=function(m){var d=_slDesc(m),cp=SL_CRIP[m.tid];return cp&&!FIGHT_END[m.tid]?'CRIPPLES · '+d:d;};
(function(){
  Object.keys(SL_FE).forEach(function(k){var t=D.techs[k];if(t&&t.d&&t.d.indexOf('Ends the fight')<0)t.d='Ends the fight if it lands, unless the target is extremely powerful. '+t.d;});
  Object.keys(SL_REAPER).forEach(function(k){var t=D.techs[k];if(t&&t.d&&t.d.indexOf('The user dies')<0)t.d=t.d+' The user dies too.';});
  Object.keys(SL_CRIP).forEach(function(k){var t=D.techs[k];if(t&&t.d&&t.d.indexOf('Cripples')<0)t.d='Cripples the target for the rest of the fight ('+SL_CRIP[k].lab+'). '+t.d;});
  var sb=D.techs.tq_uzumaki_seal_breaking;if(sb&&sb.d.indexOf('removes one cripple')<0)sb.d='In a fight it removes one cripple or seal from you. '+sb.d;
})();
combatAPI.step=step;combatAPI.legal=legal;combatAPI.aiPick=aiPick;combatAPI.finish=finish;
combatAPI.seals={FE:SL_FE,CRIP:SL_CRIP,cripple:slCripple,uncripple:slUncripple,blocked:slBlocked};
