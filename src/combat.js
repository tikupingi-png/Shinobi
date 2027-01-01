/* ---------- turn-based combat (v0.2) ---------- */
var TIER_LV={D:6,C:20,B:35,A:55,S:78}, TIER_STAT={D:22,C:35,B:50,A:68,S:85};
var CD_DEF={D:0,C:1,B:2,A:3,S:5}, CC_DEF={D:10,C:28,B:65,A:135,S:290};
var KGB={kg_byakugan:{crit:0.12},kg_tenseigan:{atk:0.12,crit:0.1},kg_rinnegan:{atk:0.15},kg_mokuton:{atk:0.1,regen:0.02},kg_tsunami_release:{atk:0.08},kg_vitality_release:{regen:0.03,hp:0.1},
  kg_sand_release:{sand:0.12},kg_gold_dust:{atk:0.1},kg_smoke:{dodge:8},kg_kurama_vision:{dodge:10},kg_shikotsumyaku:{atk:0.12},kg_hydrification:{dodge:10},kg_ice_release:{atk:0.08},
  kg_ketsuryugan:{crit:0.1},kg_lava_release:{atk:0.12},kg_boil_release:{atk:0.08},kg_magnet_release:{crit:0.08}};
var ENEMY_NAMES={D:['Bandit thug','Stray dog-handler','Rogue apprentice'],C:['Rogue genin','Mercenary','Missing-nin runt'],B:['Missing-nin chūnin','Veteran mercenary','Cult enforcer'],A:['Elite missing-nin','Assassin','Rebel jōnin'],S:['S-rank criminal','Legendary renegade','Hunted war veteran']};
var POOL={};
function techPool(rk){
  if(POOL[rk])return POOL[rk]; var out=[];
  Object.keys(D.techs).forEach(function(id){var t=D.techs[id];if(t.r===rk&&t.t!=='mangekyo'&&t.t!=='dojutsu'&&(t.e||[]).some(function(e){return e.k==='d';}))out.push(id);});
  POOL[rk]=out; return out;
}
function rankOfLevel(l){return l>=75?'S':l>=50?'A':l>=30?'B':l>=15?'C':'D';}
function hpFor(l,sta){return Math.round((55+0.9*l*l)*(0.7+sta/100*0.6));}
function chFor(l,res){return Math.round((30+2*l+0.32*l*l)*(0.6+res/100*0.8));}
function basePow(l){return 8+0.075*l*l;}
/* v0.2.4 piece 3: every technique has one category (t.g): off=Offensive, buf=Buff, def=Defensive, deb=Debuff, hea=Heal */
var CATS=['off','buf','def','deb','hea'], CAT_LABEL={off:'Offensive',buf:'Buff',def:'Defensive',deb:'Debuff',hea:'Heal',eye:'Eyes'}, CAT_ICON={off:'⚔️',buf:'💪',def:'🛡️',deb:'🌀',hea:'💚',eye:'👁️'};
var FB={off:{D:8,C:30,B:90,A:230,S:600},def:{D:10,C:40,B:110,A:300,S:700},buf:{D:7,C:13,B:18,A:24,S:33},deb:{D:11,C:14,B:21,A:25,S:29},hea:{D:4,C:12,B:20,A:23,S:40}};
var GUARD_BY_RANK={D:0.5,C:0.6,B:0.7,A:0.8,S:0.85};
function funcFx(fx){return (fx||[]).some(function(e){return 'dhsbxt'.indexOf(e.k)>=0;});}
function fallbackFx(t){ // techniques whose data has no usable combat effect (Mangekyō/sensory/utility): give them one from their category and rank
  var g=t.g||'off',v=FB[g][t.r]||FB[g].D,sc=t.t==='taijutsu'?'taijutsu':t.t==='genjutsu'?'genjutsu':'ninjutsu';
  if(g==='off')return [{k:'d',p:v,s:sc}];
  if(g==='def')return [{k:'s',v:v,t:3}];
  if(g==='buf')return [{k:'b',st:t.t==='taijutsu'?'strength':'ninjutsu',v:v,t:3}];
  if(g==='deb')return [{k:'x',st:t.t==='genjutsu'?'perception':'strength',v:v,t:3}];
  return [{k:'h',v:v}];
}
function mkMove(id){
  var t=D.techs[id]; if(!t||t.g==='passive')return null;
  var fx=funcFx(t.e)?t.e:(t.e||[]).filter(function(e){return e.k!=='v';}).concat(fallbackFx(t)); if(!(t.e||[]).length&&!fx.length)return null;
  if(!funcFx(t.e)&&(t.e||[]).some(function(e){return e.k==='v';}))fx=fx.concat((t.e||[]).filter(function(e){return e.k==='v';}));
  return {id:'t:'+id,tid:id,name:t.n,rank:t.r,cat:t.g||'off',cost:t.c!=null?t.c:CC_DEF[t.r],cd:t.cd!=null?t.cd:CD_DEF[t.r],fx:fx,desc:t.d,el:techEl(t)};
}
function supPool(rk){ // non-offensive jutsu enemies may use (buffs, guards, debuffs, heals), non-bloodline
  var key='sup'+rk; if(POOL[key])return POOL[key]; var out=[],ord='DCBAS';
  Object.keys(D.techs).forEach(function(id){var t=D.techs[id];if(ord.indexOf(t.r)<=ord.indexOf(rk)&&t.g&&t.g!=='off'&&t.t!=='mangekyo'&&t.t!=='dojutsu'&&t.t!=='kekkei_genkai'&&funcFx(t.e))out.push(id);});
  POOL[key]=out; return out;
}
function kgBonus(ids,into){
  ids.forEach(function(id){var b=KGB[id]||(id==='kg_sharingan'||id==='kg_mangekyo_sharingan'||id==='kg_eternal_mangekyo_sharingan'?null:{atk:0.04});if(!b)return;
    ['atk','dodge','crit','regen','hp','sand'].forEach(function(k){if(b[k])into[k]=(into[k]||0)+b[k];});});
  return into;
}
function newFighter(o){
  var f={name:o.name,lv:o.lv,st:o.st,isP:!!o.isP,moves:o.moves||[],cds:{},shield:0,shT:0,mods:[],dots:[],sts:[],ctlImm:0,nat:[],arch:null,rev:false,skip:0,guard:0,fore:false,
    kgAtk:(o.b.atk||0)+(o.dmgBonus||0),dodge:(o.b.dodge||0)+(o.sh||0),crit:o.b.crit||0,regen:o.b.regen||0,sand:o.b.sand||0,strain:o.strain||0,eyes:o.eyes||[],sharingan:o.sharingan||0,kgs:o.kgs||[]};
  var hpm=(1+(o.b.hp||0))*(o.hpMult||1);
  f.maxhp=Math.round(hpFor(o.lv,o.st.stamina)*hpm); f.hp=Math.round(f.maxhp*(o.hpFrac==null?1:o.hpFrac));
  f.maxch=chFor(o.lv,o.st.chakra_reserve); f.ch=f.maxch; f.speed=o.st.speed+(o.st.perception||0)*0.3; f.start=f.hp;
  return f;
}
function playerFighter(){
  var ids=Object.keys(S.kg), b=kgBonus(ids,{}); if(hasKG('kg_mangekyo_sharingan'))b.atk=(b.atk||0)+0.08; if(hasKG('kg_eternal_mangekyo_sharingan'))b.atk=(b.atk||0)+0.07;
  var seen={},moves=[];
  Object.keys(S.learned).forEach(function(nid){var n=findNode(nid);if(!n||n.msAb)return;

    (n.technique_ids||[]).forEach(function(t){if(seen[t])return;seen[t]=1;var mv=mkMove(t);if(mv)moves.push(mv);});});
  for(const key of ['kg_volcano_release','kg_typhoon_release']){
    if(hasKG(key))moves.push(Growth.senjuMove(key,kgStage(key)));
  }
  var eyes=[]; if(S.mk&&!S.blind){[].concat(MKU.eyes()||[]).forEach(function(x){eyes.push(x);});}
  var sh=hasKG('kg_sharingan')&&!S.blind?(2+2*Math.min(3,kgStage('kg_sharingan'))):0;
  var f=newFighter({name:S.name,lv:S.level,st:S.stats,isP:true,moves:moves,b:b,strain:S.strain,eyes:eyes,sharingan:hasKG('kg_sharingan')&&!S.blind?1+Math.min(3,kgStage('kg_sharingan')):0,sh:sh,kgs:ids});
  var life=cbVitality();
  f.hp=f.start=life.hp;f.maxhp=life.max;f.rankDamageScale=life.attack/Math.max(1,hpFor(f.lv,f.st.stamina));
  f.impact154=!!(seen.tq_sg_strength||S.learned.sg_heal_str);if(f.sand){f.shield=Math.round(f.maxhp*f.sand);f.shT=3;}
  var iv=inv(),gw=iv.gear||{};
  if(gw.weapon)f.kgAtk+=gw.weapon.v/100; if(gw.charm)f.dodge+=gw.charm.v;
  (iv.buffs||[]).forEach(function(b){if(b.f>0)f.mods.push({k:b.k,v:b.v,t:99,n:b.n,fight:1});});
  f.nat=playerNat();
  return f;
}
function avgStat(){var t=0;STATS.forEach(function(k){t+=S.stats[k];});return t/STATS.length;}
function genEnemy(rk,opts){
  // Encounter tier sets the starting level and stats, even for a Kage player.
  var lv=Math.max(1,TIER_LV[rk]+ri(-2,2)),base=TIER_STAT[rk]-6+ri(-3,3);
  var tough=R()<0.1; if(tough){lv+=ri(3,6);base+=4;}
  var dmgB={D:-0.3,C:-0.3,B:-0.35,A:-0.10,S:-0.43}[rk];
  opts=opts||{};
  if(rk!=='D'&&!opts.generic&&typeof pickCanon==='function'){
    var baseO={
      minAge:opts.minAge!=null?opts.minAge:14,
      maxAge:opts.maxAge!=null?opts.maxAge:72,
      allowKage:opts.allowKage!=null?opts.allowKage:false,
      excludeIds:opts.excludeIds||[]
    };
    if(opts.village)baseO.village=opts.village;
    else if(opts.excludeVillage)baseO.excludeVillage=opts.excludeVillage;
    else if(S&&S.village&&S.village!=='village_none')baseO.excludeVillage=S.village;
    if(opts.clan)baseO.clan=opts.clan;
    if(opts.role)baseO.role=opts.role;
    if(opts.sex)baseO.sex=opts.sex;
    var c=null;
    if(opts.tier||opts.minTier||opts.maxTier){
      var o1=Object.assign({},baseO);
      if(opts.tier)o1.tier=opts.tier;
      if(opts.minTier)o1.minTier=opts.minTier;
      if(opts.maxTier)o1.maxTier=opts.maxTier;
      c=pickCanon(o1);
    }else{
      var tMap={C:['C','B'],B:['B','C','A'],A:['A','B','S'],S:['S','A']};
      c=pickCanon(Object.assign({},baseO,{tier:rk}))||pickCanon(Object.assign({},baseO,{tier:tMap[rk]||rk}));
    }
    if(!c&&opts.role){var oNoRole=Object.assign({},baseO);delete oNoRole.role;c=pickCanon(oNoRole);}
    if(!c)c=pickCanon(baseO);
    if(!c&&!opts.strict&&(baseO.village||baseO.clan)){ // strict: at a front only that village's own people
      var oWide={minAge:14,maxAge:75,allowKage:false,excludeIds:baseO.excludeIds};
      if(S&&S.village&&S.village!=='village_none')oWide.excludeVillage=S.village;
      c=pickCanon(oWide);
    }
    if(c){
      return {name:c.name,cid:c.id,canon:1,tough:tough,lv:lv,tier:rk,stats:null,base:base,
        techs:(c.techs||[]).filter(function(t){return D.techs[t];}),kg:c.kg||[],
        mku:(window.MKU&&MKU.canon)?MKU.canon(c.id):[],dmgBonus:dmgB};
    }
  }
  return {name:(tough?'Tough ':'')+pickA(ENEMY_NAMES[rk]),clan:opts.clan,age:opts.age,tough:tough,lv:rk==='S'?Math.min(64,lv-19):lv,tier:rk,stats:null,base:base,techs:null,dmgBonus:dmgB};
}
function canonEnemy(rk,opts,fallbackName){
  var e=genEnemy(rk,opts||{});
  if(!e.canon&&fallbackName)e.name=fallbackName;
  if(opts&&opts.lvAdj)e.lv=Math.max(1,e.lv+opts.lvAdj);
  return e;
}
window.canonEnemy=canonEnemy;
// A title or a generated name alone does not grant legendary status.
function worldOpponent(en,rank){
  if(!en||en.beast)return en;
  var person=CHAR[en.cid||en.id],tier=en.tier||rank||rankOfLevel(en.lv);
  var leader=person&&cbIsKage(en);
  if(leader||person&&person.tier==='S'&&tier==='S'){
    if(leader&&!en.boss&&!en.__ca)en.lv=Math.max(en.lv||1,80);
    return en;
  }
  var limit=({D:14,C:29,B:48,A:60,S:64})[tier]||60;
  en.lv=clamp(en.lv||TIER_LV[tier]||20,1,limit);
  if(!person){
    en.base=Math.min(en.base||40,70);
    en.dmgBonus=Math.min(en.dmgBonus||0,.15);
  }
  return en;
}
function enemyFighter(en){
  var pupil=en.cid||en.id||en.pid;
  if(pupil&&window.Growth)en=Growth.prepare(pupil,en);
  worldOpponent(en);
  var st={}; STATS.forEach(function(k){st[k]=clamp(Math.round((en.base||40)+ri(-5,5)+(en.statBias&&en.statBias[k]||0)),5,100);});
  if(en.stats)STATS.forEach(function(k){if(en.stats[k]!=null)st[k]=en.stats[k];});
  if(!en.beast&&!CHAR[en.cid||en.id])STATS.forEach(function(k){st[k]=Math.min(st[k],78);});
  var rk=rankOfLevel(en.lv); if(en.tier&&'DCBAS'.indexOf(en.tier)<'DCBAS'.indexOf(rk))rk=en.tier; var ids=(en.techs||[]).filter(function(t){return D.techs[t]&&(en.beast||CHAR[en.cid||en.id]||D.techs[t].r!=='S');});
  if(!ids.length){var lo=techPool('DCBAS'.charAt(Math.max(0,'DCBAS'.indexOf(rk)-1))),hi=techPool(rk);if(hi.length)ids.push(pickA(hi));for(var i=0;i<2&&lo.length;i++)ids.push(pickA(lo));}
  if(!(en.techs||[]).length){var sp=supPool(rk);if(sp.length&&R()<0.7)ids.push(pickA(sp));}
  var moves=[],seen={};ids.forEach(function(t){if(seen[t])return;seen[t]=1;var m=mkMove(t);if(m)moves.push(m);});
  var f=newFighter({name:en.name,lv:en.lv,st:st,b:kgBonus(en.kg||[],{}),moves:moves,kgs:en.kg||[],dmgBonus:en.dmgBonus||0});
  f.impact154=!!seen.tq_sg_strength||en.cid==='char_tsunade_senju';dbvEnemy(f,en,rk);
  if(pupil&&window.Growth)Growth.equip(pupil,f);
  if(en.mku&&en.mku.length)f.mku=en.mku.slice(); // p2e: canon Mangekyō owners fight with their canon powers
  return f;
}
function newCombat(spec){
  var p=playerFighter(), e=enemyFighter(worldOpponent(spec.enemy,spec.rank));
  var c={p:p,e:e,turn:0,over:false,res:null,log:['⚔️ '+spec.title],spec:spec,lethal:!!spec.lethal,spar:!!spec.spar,maxTurns:60,notes:[]};
  Scars.start(c);dbvStart(c);
  return c;
}
/* v0.2.x dbv: debuffs stack by source (same source refreshes) and the total of all debuffs of one kind is floored */
var MOD_FLOOR={atk:-50,def:-40,dodge:-40};
function modSum(f,kind){var p=0,n=0;f.mods.forEach(function(m){if(m.k!==kind)return;if(m.v<0)n+=m.v;else p+=m.v;});var fl=MOD_FLOOR[kind];return p+(fl!=null?Math.max(n,fl):n);}
function dealDamage(c,att,def,power,scale,noDodge){
  if(def.refl&&def!==att&&!def.reflBusy){def.reflBusy=1;var rb=dealDamage(c,att,def,power,scale,noDodge);def.reflBusy=0;if(!rb.dodged){var back=Math.round(rb.dmg*def.refl);if(back>0){att.hp=Math.max(0,att.hp-back);c.log.push('🪞 '+def.name+'\'s Mirror Break throws '+back+' damage back at '+att.name+'.');}}return rb;}
  if(def.phase>0){def.phase=0;def.phasedHit=true;return {dmg:0,dodged:true,phased:true};} // p2e: Kamui / Void Slip: the hit passes through
  if(!noDodge&&hasSts(att,'blind')&&R()<0.35){(c.dbvN||c.log).push('🕶️ '+(att.isP?'You swing':att.name+' swings')+' blindly and miss'+(att.isP?'':'es')+'.');return {dmg:0,dodged:true,blind:true};}
  var stat=att.st[scale]!=null?att.st[scale]:att.st.ninjutsu;
  var dmg=power*ampSage154(att)*ampPassive154(att,scale)*(att.amp154||1)*(0.6+stat/100*0.8)*clamp(1+modSum(att,'atk')/100,0.4,1.8)*(1+att.kgAtk)*(0.9+R()*0.2);
  var ex=expoOf(def); // dbv: a stunned / paralysed / trapped target cannot dodge and takes bonus damage
  var dp=def.dodge+modSum(def,'dodge')+(def.speed-att.speed)*0.4+5; if(def.fore){dp=85;} dp=clamp(dp,2,def.fore?85:50);
  if(ex>1&&!def.fore)dp=def.isP?dp*0.5:2;
  if(!noDodge&&R()*100<dp){def.fore=false;return {dmg:0,dodged:true};}
  def.fore=false;
  var crit=R()<att.crit; if(crit)dmg*=1.5;
  var el=att.curEl||null, nm=natMult(el,def), am=archMult(scale,def), tm=nm.m*am*ex; // dbv: nature / archetype / state vulnerabilities, capped
  tm=def.isP?clamp(tm,0.7,1.6):clamp(tm,0.6,2.2); dmg*=tm;
  var mit=1-Math.min(0.45,def.st.stamina/250)-clamp(modSum(def,'def')/100,-0.4,0.3); dmg*=clamp(mit,0.3,1.3);
  if(def.guard)dmg*=(1-(def.guard>1?0.6:def.guard));
  if(c.spar&&!att.isP)dmg*=0.5;
  dmg=Math.max(1,Math.round(dmg));
  var abs=0; if(def.shield>0){abs=Math.min(def.shield,dmg);def.shield-=abs;dmg-=abs;}
  def.hp=Math.max(0,def.hp-dmg);
  var res={dmg:dmg,abs:abs,crit:crit};
  dbvNotes(c,att,def,res,el,nm,ex,tm);
  return res;
}
function addMod(f,k,v,t,n){f.mods.push({k:k,v:v,t:t,n:n||''});}
function applyStatus(c,att,def,fx){return dbvStatus(c,att,def,fx);}
function estPower(f,m){var s=0;(m.fx||[]).forEach(function(e){if(e.k==='d')s+=e.p*(0.6+(f.st[e.s]||f.st.ninjutsu)/100*0.8);else if(e.k==='h')s+=f.maxhp*e.v/100*0.7;else if(e.k==='s')s+=Math.min(e.v,f.maxhp)*0.4;else s+=basePow(f.lv)*0.3;});return s;}
function moveReady(f,m){return f.ch>=m.cost&&!(f.cds[m.id]>0);}
function legal(c,f){
  var o=[{id:'basic',label:'Basic Attack',cost:0,cat:'off'},{id:'guard',label:'Guard',cost:0,cat:'def'},{id:'charge',label:'Chakra Charge',cost:0,cat:'buf'},{id:'flee',label:'Flee',cost:0,cat:'flee'}];
  if(!hasSts(f,'seal'))f.moves.forEach(function(m){if(moveReady(f,m))o.push({id:m.id,label:m.name,cost:m.cost,move:m,cat:m.cat});}); // dbv: a sealed fighter has no jutsu
  if(f.isP){
    if(f.sharingan&&!f.fore&&f.ch>=Math.round(f.maxch*0.04)&&!S.blind)o.push({id:'fore',label:'Sharingan Foresight',cost:Math.round(f.maxch*0.04),cat:'buf'});
    if(S.mk)f.eyes.forEach(function(ey){var st=eyeStage(ey),sg=ey.eye.stages[st];if(!sg||S.blind||(f.strain>=100&&!hasKG('kg_eternal_mangekyo_sharingan')))return;if(f.ch>=sg.cc&&!(f.cds[ey.id]>0))o.push({id:ey.id,label:ey.name+' ('+sg.name+')',cost:sg.cc,eye:ey,sg:sg,cat:'eye'});});
  }
  return o;
}
function eyeStage(ey){return Math.min(ey.eye.stages.length-1,Math.floor(ey.m()/25));}
function doAction(c,f,o,act){
  o.phaseHold=o.phase>0&&act!=='flee'; // p2e: this action is aimed at a phased target; damage or a status-only hit uses the phase up
  doActionBody(c,f,o,act);
  if(o.phaseHold){if(o.phase>0&&o.heldStatus){o.phase=0;c.log.push('🌀 The attack passes straight through '+(o.isP?'you':o.name)+'.');}o.phaseHold=false;o.heldStatus=false;}
  o.phasedHit=false;
}
function doActionBody(c,f,o,act){
  var A=f.isP?'You':f.name, tgt=f.isP?o.name:'you';
  if(act==='basic'){var sc=f.st.taijutsu>=f.st.ninjutsu?'taijutsu':'ninjutsu',r=dealDamage(c,f,o,basePow(f.lv),sc);
    if(!r.blind)c.log.push(r.phased?(A+' strike'+(f.isP?'':'s')+' but it passes straight through '+(f.isP?o.name:'you')+'.'):r.dodged?(A+' strike'+(f.isP?'':'s')+' but '+(f.isP?o.name:'you')+' dodge'+(f.isP?'s':'')+'.'):'👊 '+A+' hit'+(f.isP?'':'s')+' '+tgt+' for '+r.dmg+(r.crit?' (crit!)':'')+'.');
    f.ch=Math.min(f.maxch,f.ch+Math.round(f.maxch*0.03));return;}
  if(act==='guard'){f.guard=0.6;f.ch=Math.min(f.maxch,f.ch+Math.round(f.maxch*0.06));c.log.push('🛡️ '+A+' guard'+(f.isP?'':'s')+'.');return;}
  if(act==='charge'){var g=Math.round(f.maxch*0.3*(hasSts(f,'drain')?0.5:1));f.ch=Math.min(f.maxch,f.ch+g);c.log.push('🔵 '+A+' gather'+(f.isP?'':'s')+' chakra (+'+g+').');return;}
  if(act==='fore'){f.ch-=Math.round(f.maxch*0.04);f.fore=true;f.strain=Math.min(120,f.strain+2);c.log.push('👁️ '+A+' read'+(f.isP?'':'s')+' the next strike with the Sharingan.');return;}
  if(act==='eye:u'){MKU.usePlayer(c,f,o);return;}
  if(act.indexOf('mku:')===0){MKU.useNpc(c,f,o,act.slice(4));return;}
  if(act.indexOf('t:')===0){var m=f.moves.filter(function(x){return x.id===act;})[0]; f.ch-=m.cost; f.cds[m.id]=m.cd;
    if(f.isP&&m.pathKey)Paths.used(c,f,o,act);
    else if(f.isP&&c.manualCast===act&&typeof signatureCast==='function')Cinematic.cast(c,act.slice(2),m.rank);
    var txt=[]; 
    m.fx.forEach(function(e){
      if(e.k==='d'){var blast=act==='t:tq_bijuu_bomb'||act==='t:tq_jin_ten';
        var r=dealDamage(c,f,o,e.p,e.s,blast);txt.push(r.dodged?(r.phased?'phased through':'dodged'):r.dmg+(r.crit?' crit':''));}
      else if(e.k==='h'){var h=Math.round(f.maxhp*e.v/100);f.hp=Math.min(f.maxhp,f.hp+h);txt.push('heals '+h);}
      else if(e.k==='s'){var sv=Math.round(Math.min(e.v,f.maxhp*0.8));f.shield+=sv;f.shT=Math.max(f.shT,e.t||2);txt.push('+'+sv+' shield');}
      else if(e.k==='b'){var kind=/speed|perception/.test(e.st)?'dodge':/stamina|willpower/.test(e.st)?'def':'atk',bt=m.cat==='buf'?Math.max(e.t||3,3):(e.t||2);if(kind==='dodge'){f.dodge+=Math.min(15,e.v/3);f.mods.push({k:'dodgeTmp',v:Math.min(15,e.v/3),t:bt,n:m.name});}else addMod(f,kind,Math.min(50,e.v),bt,m.name);txt.push('buff '+e.st+' ('+bt+'t)');}
      else if(e.k==='x'){dbvDebuff(c,f,o,m,e,txt);}
      else if(e.k==='t'){applyStatus(c,f,o,e);}
      else if(e.k==='v'&&!hasKG('kg_eternal_mangekyo_sharingan')){f.strain=Math.min(120,f.strain+e.v);}
    });
    if(m.cat==='def'){f.guard=Math.max(f.guard>1?0.6:f.guard,GUARD_BY_RANK[m.rank]||0.5);txt.push('blocks '+Math.round(f.guard*100)+'% of the next hit');}
    if(m.cat==='hea'){var cg=Math.round(f.maxch*0.08);f.ch=Math.min(f.maxch,f.ch+cg);txt.push('+'+cg+' chakra');}
    c.log.push((CAT_ICON[m.cat]||'💥')+' '+A+' use'+(f.isP?'':'s')+' '+m.name+(txt.length?' — '+txt.join(', '):'')+'.');
    if(f.isP&&hasKG('kg_sharingan'))addMastery('kg_sharingan',1);
    return;}
}
function fleeTry(c,f,o){
  var p=clamp(0.4+(f.speed-o.speed)/150,0.12,0.85); if(c.lethal)p*=0.75;
  if(R()<p){c.log.push('🏃 '+(f.isP?'You get away.':f.name+' flees.'));return true;}
  c.log.push('🏃 '+(f.isP?'You fail to escape!':f.name+' fails to flee.'));return false;
}
function hasBuff(f){return f.mods.some(function(m){return m.v>0&&(m.k==='atk'||m.k==='def');});}
function hasDebuff(f){return f.mods.some(function(m){return m.v<0;})||f.skip>0||f.dots.length>0||(f.sts||[]).length>0;}
function offCands(f,skills){return skills.filter(function(x){return x.eye||x.move.cat==='off';}).map(function(x){return {id:x.id,v:x.move?estPower(f,x.move):basePow(f.lv)*(2.5+1.5*eyeStage(x.eye))*1.2,cost:x.cost};}).sort(function(a,b){return b.v-a.v;});}
function aiPick(c,f,o,allowFlee){
  var L=legal(c,f), hpf=f.hp/f.maxhp;
  if(!f.isP&&f.mku&&f.mku.length){var mu=MKU.aiPick(f);if(mu)return mu;}
  var skills=L.filter(function(x){return x.move||x.eye;});
  var by=function(cat){return skills.filter(function(x){return x.move&&x.move.cat===cat;});};
  var heal=by('hea')[0];
  if(heal&&hpf<0.4&&R()<0.6)return heal.id;
  if(allowFlee&&f.isP&&hpf<(c.lethal?0.2:0.12)&&o.hp/o.maxhp>0.25)return 'flee';
  if(f.isP&&f.sharingan&&!f.fore&&hpf<0.7&&R()<0.25&&L.some(function(x){return x.id==='fore';}))return 'fore';
  if(hpf<0.3&&R()<0.2){var dg=by('def')[0];return dg?dg.id:'guard';}
  if(expoOf(o)>1){var xc=offCands(f,skills);if(xc.length&&R()<0.9)return xc[0].id;} // dbv: a stunned / trapped foe is the moment to hit hard
  var bf=by('buf')[0]; if(bf&&!hasBuff(f)&&R()<0.25)return bf.id;
  var db=dbvPickDeb(by('deb'),o); if(db&&!hasDebuff(o)&&R()<0.3)return db.id;
  var df=by('def')[0]; if(df&&hpf<0.55&&!f.guard&&R()<0.3)return df.id;
  var cand=offCands(f,skills);
  if(cand.length&&R()<0.75){return (R()<0.7?cand[0]:pickA(cand)).id;}
  if(f.ch<f.maxch*0.3&&R()<0.6)return 'charge';
  return 'basic';
}
function endTurn(c,f,o){
  if(f.phase>0)f.phase--;
  if(f.reflT>0){f.reflT--;if(f.reflT<=0)f.refl=0;}
  f.dots=f.dots.filter(function(d){var dm=Math.max(1,Math.round(f.maxhp*d.pct));f.hp=Math.max(0,f.hp-dm);c.log.push((d.ic||'🔥')+' '+(f.isP?'You take ':f.name+' takes ')+dm+' damage from '+(d.lab||'burning')+'.');d.t--;if(d.t<=0&&d.lab)c.log.push('✨ '+(f.isP?'You are':f.name+' is')+' no longer '+d.lab+'.');return d.t>0;});
  dbvTick(c,f);
  if(f.regen&&f.hp>0){f.hp=Math.min(f.maxhp,f.hp+Math.round(f.maxhp*f.regen));}
  if(!hasSts(f,'drain'))f.ch=Math.min(f.maxch,f.ch+Math.round(f.maxch*0.04));
  Object.keys(f.cds).forEach(function(k){if(f.cds[k]>0)f.cds[k]--;});
  f.mods=f.mods.filter(function(m){m.t--;if(m.t<=0){if(m.k==='dodgeTmp')f.dodge-=m.v;return false;}return true;});
  if(f.shT>0){f.shT--;if(f.shT<=0)f.shield=0;}
}
function step(c,act){
  if(c.over)return c;
  var p=c.p,e=c.e; c.turn++; p.guard=0; var fled=false;
  e.flash=0;
  if(cannotAct(c,p)){}
  else if(act==='flee'){fled=fleeTry(c,p,e);if(fled){return finish(c,'flee');}}
  else doAction(c,p,e,act);
  if(e.hp<=0)return finish(c,'win');
  if(cannotAct(c,e)){}
  else{e.guard=0;var ea=aiPick(c,e,p,false);doAction(c,e,p,ea);}
  p.fore=false;
  if(p.hp<=0)return finish(c,'lose');
  endTurn(c,p,e);endTurn(c,e,p);
  if(e.hp<=0)return finish(c,'win'); if(p.hp<=0)return finish(c,'lose');
  if(c.turn>=c.maxTurns)return finish(c,'draw');
  if(c.log.length>80)c.log.splice(0,c.log.length-80);
  return c;
}
function autoResolve(c){var g=0;while(!c.over&&g++<80)step(c,aiPick(c,c.p,c.e,true));if(!c.over)finish(c,'draw');return c;}
function finish(c,res){
  if(c.over)return c;
  c.over=true;c.res=res; var p=c.p,e=c.e,sp=c.spec;
  S.strain=Math.min(100,Math.round(p.strain)); if(S.strain>=100&&hasKG('kg_sharingan')&&!hasKG('kg_eternal_mangekyo_sharingan')&&!S.blind&&!c._msBlindRolled){S.blind=true;log('🌑 Your eyes give out mid-fight. You are blind.','bad');}
  var lost=Math.max(0,p.start-p.hp)/p.maxhp, hl=Math.round(lost*40);
  var out=[],xp=0;
  if(res==='win'){S.combats.w++;xp=Math.round((20+e.lv*3)*(c.spar?0.6:1));gainXP(xp);S.rep+=c.spar?1:2;out.push('Victory! +'+xp+' XP.');if(c.lethal&&!c.spar&&(!c.fieldBattle||!sp.noKS)){S.kills++;}}
  else if(res==='flee'){S.combats.f++;S.rep=Math.max(0,S.rep-1);out.push('You escaped.');}
  else if(res==='draw'){out.push('The fight ends in a stalemate.');}
  else{S.combats.l++;out.push('You were defeated.');hl=Math.max(hl,10);}
  S.health=clamp(S.health-hl,res==='lose'?1:1,100);
  if(hl>=22||res==='lose'){injure(pickA(['deep cut','bruised ribs','broken arm','chakra burns','concussion','torn knee ligament']),ri(1,2),0);out.push('You were injured.');}
  if(hl>0)out.push('Health -'+hl+'.');
  tickBuffs(); c.rewards=[]; if(res==='win'){c.rewards.push({i:'⭐',t:'+'+xp+' XP'});try{rollRewards(c);}catch(err){}}
  c.summary=out.join(' ');
  log('⚔️ '+sp.title+': '+out.join(' '),res==='win'?'good':res==='lose'?'bad':'info');
  if(res==='lose'&&c.lethal&&!c.spar&&R()<(sp.deathChance||0)){c.died=true;die(sp.deathCause||('Killed in battle: '+sp.title));}
  MPAY=0;try{if(sp.onEnd)sp.onEnd(res,c);}catch(err){}
  Scars.after(c);
  if(res==='win'&&window.KS){try{KS.after(c);}catch(err){}}
  if(res==='win'&&MPAY>0)c.rewards.splice(1,0,{i:'💰',t:'Mission pay +'+fmt(MPAY)+' ryō'});
  if(!c.died&&S.health<=0&&S.alive)die('Died of wounds after '+sp.title);
  return c;
}
function runCombat(spec){
  var c=newCombat(spec);
  if(HEADLESS||window.SL_AUTO){ // headless: alternate between AI auto-resolve and scripted random manual turns
    if(window.SL_COMBAT_MODE==='auto'||(window.SL_COMBAT_MODE!=='manual'&&R()<0.5))autoResolve(c);
    else{var g=0;while(!c.over&&g++<80){var L=legal(c,c.p);step(c,pickA(L).id);}if(!c.over)finish(c,'draw');}
    window.SL_LAST_COMBAT=c; return nextModal();
  }
  if(S.autoCombat||spec.auto){autoResolve(c);return showCombat(c);}
  showCombat(c);
}
function bar2(label,v,m,col){return '<div class="cb-b"><span>'+label+' '+Math.max(0,Math.round(v))+'/'+m+'</span><div class="tr"><div class="fi" style="width:'+clamp(v/m*100,0,100)+'%;background:'+col+'"></div></div></div>';}
function effChips(f){
  var h='',g={};
  f.mods.forEach(function(m){if(m.k==='dodge'&&m.v>0)return;var key=m.k+(m.v<0?'-':'+');if(m.lab){h+='<span class="chip no" title="'+esc(m.n||'')+'">'+m.lab+' · '+Math.min(m.t,9)+'t</span>';return;}var lab=({atk:'ATK',def:'DEF',dodge:'EVADE',dodgeTmp:'EVADE'})[m.k]||m.k;var v=m.k==='dodgeTmp'?'+'+Math.round(m.v):(m.v>0?'+':'')+Math.round(m.v)+'%';
    h+='<span class="chip '+(m.v<0?'no':'ok')+'" title="'+esc(m.n||'')+'">'+lab+' '+v+' · '+Math.min(m.t,9)+'t'+(m.fight?' ⏳':'')+'</span>';});
  if(f.guard)h+='<span class="chip ok">🛡 blocks '+Math.round((f.guard>1?0.6:f.guard)*100)+'%</span>';
  f.dots.forEach(function(d){h+='<span class="chip no">'+(d.ic||'🔥')+' '+(d.lab?d.lab.replace(/ing$/,'').replace(/^poisoned$/,'poison').replace(/^bleed$/,'bleed'):'burn')+' '+d.t+'t</span>';});
  (f.sts||[]).forEach(function(s){h+='<span class="chip no">'+s.ic+' '+s.lab+(s.expo>1&&!f.isP?' ×'+s.expo:'')+' · '+s.t+'t</span>';});
  return h?'<div class="cb-fx">'+h+'</div>':'';
}
function sideHTML(f,en){return '<div class="cb-side'+(f.flash?' flash':'')+'">'+(f.isP?AVATAR.me({cls:'cb-av'}):foeFace(en))+'<b>'+esc(f.name)+'</b> <span class="muted">Lv '+f.lv+'</span>'+bar2('❤️',f.hp,f.maxhp,'var(--bad)')+bar2('🔵',f.ch,f.maxch,'var(--accent2)')+
  (f.shield>0?'<span class="chip ok">🛡 '+Math.round(f.shield)+'</span>':'')+(f.skip>0&&!(f.sts||[]).some(function(s){return s.k==='ctl';})?'<span class="chip no">stunned</span>':'')+(f.isP&&f.strain>0&&!hasKG('kg_eternal_mangekyo_sharingan')?'<span class="chip d">👁 strain '+Math.round(f.strain)+'</span>':'')+effChips(f)+(f.impact154?'<span class="chip ok">Passive · +30% taijutsu</span>':'')+(f.isP?'':foeChips(f))+'</div>';}
/* the face of the one opposite: a picture if there is one, a drawn face for people, nothing for beasts, puppets and groups */
function foeFace(en){
  if(!en||HEADLESS)return '';var id=en.cid||en.id,n=String(en.name||''),u=null;
  try{u=id&&window._portraitFor?window._portraitFor(id,curYear()):null;}catch(e){}
  if(u)return '<img class="cb-av" src="'+esc(u)+'" alt="" decoding="async">';
  var g=AVATAR.guest(n);if(id&&CHAR[id]||g)return AVATAR.char(id&&CHAR[id]?id:g,{cls:'cb-av',alt:''});
  var p=n.split(' ')[0],f=FOE_F.indexOf(p)>=0,m=FOE_M.indexOf(p)>=0;
  if(/tails|beast|puppet|golem|clone|wolf|bear|boar|snake|toad|hound|spider|squad|party|team|patrol|guards|bandits| and |,/i.test(n)||!(f||m||en.sex||en.npc||en.clan||foeNameless(n)||/\b(bandit|chief|guard|man|woman|girl|boy|brother|sister|monk|samurai|pirate|smuggler|thief|soldier|sentry|scout|raider|elder|leader|boss|nin|ninja|rival|student|sensei|warrior|fighter|bodyguard|sailor|robber|killer)\b/i.test(n)))return '';
  var lv=[['konoha|leaf','konoha'],['suna|sand','suna'],['kiri|mist','kiri'],['kumo|cloud','kumo'],['iwa|stone','iwa'],['ame|rain','ame']].filter(function(x){return new RegExp('\\b('+x[0]+')','i').test(n);})[0];
  return AVATAR.of({name:n.replace(/ \(.*/,''),sex:en.sex||(f?'f':m?'m':undefined),clan:en.clan,village:en.village||en.v||(lv?'village_'+lv[1]:'village_none'),age:en.age,ninja:1,rogue:/missing|rogue|defector|traitor/i.test(n)?1:0,kgs:en.kg,mku:en.mku&&en.mku.set,rel:-20},{cls:'cb-av',alt:''});}
function combatLockReason(f,m){
  if(hasSts(f,'seal'))return 'sealed';
  var mode=MD_ACT[m.id],gate=RG_TGATE[m.tid]||'';
  if(mode&&f.modeUsed&&f.modeUsed[mode])return 'already used this fight';
  if(mode&&f.mode)return 'another mode is active';
  if(f.cds[m.id]>0)return 'cooldown '+f.cds[m.id];
  if(f.ch<m.cost)return 'need '+Math.ceil(m.cost-f.ch)+' more chakra';
  if(gate.includes('sg')&&!rgSageOn(f))return 'activate Sage Mode';
  if(gate.includes('jn')&&!rgJin()||m.tid==='tq_bijuu_bomb'&&!S.jin)return 'requires a tailed beast';
  if(SW_T[m.tid])return 'equip the required sword';
  if(m.tid&&m.tid.startsWith('tq_wntl_'))return 'out of tools';
  if(m.tid==='tq_nz_ancestor_gate')return 'ancestor gate unavailable';
  return 'unavailable this turn';
}
function catItems(c){ // everything the player has, grouped by category (empty categories are hidden)
  var L=legal(c,c.p),ready={};L.forEach(function(x){ready[x.id]=x;});
  var g={off:[],buf:[],def:[],deb:[],hea:[],eye:[]};
  [{id:'basic',cat:'off'},{id:'guard',cat:'def'},{id:'charge',cat:'buf'}].forEach(function(b){var x=ready[b.id];if(x)g[b.cat].push({x:x,ok:true,base:true});});
  c.p.moves.forEach(function(m){var x=ready[m.id];g[m.cat||'off'].push({x:x||{id:m.id,label:m.name,cost:m.cost,move:m,cat:m.cat},ok:!!x,why:x?'':combatLockReason(c.p,m)});});
  if(ready.fore)g.buf.push({x:ready.fore,ok:true});
  c.p.eyes.forEach(function(ey){var x=ready[ey.id];if(x)g.eye.push({x:x,ok:true});else{var st=eyeStage(ey),sg=ey.eye&&ey.eye.stages[st];if(sg)g.eye.push({x:{id:ey.id,label:ey.name+' ('+sg.name+')',cost:sg.cc,eye:ey,sg:sg,cat:'eye'},ok:false,why:S.blind?'blind':c.p.cds[ey.id]>0?'cooldown '+c.p.cds[ey.id]:(c.p.strain>=100&&!hasKG('kg_eternal_mangekyo_sharingan'))?'max strain':'no chakra'});}});
  return g;
}
function catDesc(m){var d=[];(m.fx||[]).forEach(function(e){if(e.k==='d')d.push('dmg '+Math.round(e.p));else if(e.k==='h')d.push('heal '+e.v+'%');else if(e.k==='s')d.push('shield '+Math.round(e.v));else if(e.k==='b')d.push('+'+e.st.replace('_',' '));else if(e.k==='x')d.push('-'+e.st.replace('_',' '));else if(e.k==='t')d.push(e.s);});
  if(m.cat==='def')d.push('block '+Math.round((GUARD_BY_RANK[m.rank]||0.5)*100)+'%');return d.slice(0,3).join(' · ');}
function showCombat(c){
  var h='<h3>⚔️ '+esc(c.spec.title)+'</h3>'+(c.spar?'<span class="chip">Spar — enemy pulls punches</span>':c.lethal?'<span class="chip no">Deadly</span>':'')+
    '<div class="cb-bars">'+sideHTML(c.p)+sideHTML(c.e,c.spec.enemy)+'</div><div class="cb-log">'+c.log.slice(c.over?-8:-6).map(function(l){return '<div'+(/^(🎯|💥)/.test(l)?' class="hl"':'')+'>'+esc(l)+'</div>';}).join('')+'</div>'+((!c.over&&(c.p.skip>0))?'<div class="cb-warn">💫 You are '+esc(stsLabel(c.p)||'stunned')+' — your next action is lost. Pick anything to pass the turn.</div>':'');
  if(c.over){h+='<div class="card"><b>'+(c.res==='win'?'🏆 Victory':c.res==='lose'?'💀 Defeat':c.res==='flee'?'🏃 Escaped':'🤝 Stalemate')+'</b><div class="muted">'+esc(c.summary||'')+'</div></div>'+rewardsHTML(c)+'<button class="btn pri" id="cb-done">Continue</button>';}
  else{
    h+=window.Letters?.notice()||"";
    h+=frBody(c); // fightread.js: everything you know, sorted by what it is for
  }
  $('mbox').innerHTML=h;$('modal').classList.add('on');
  Array.prototype.forEach.call($('mbox').querySelectorAll('[data-cb]'),function(b){b.onclick=function(){var action=b.getAttribute('data-cb');c.manualCast=action;
    try{step(c,action);}finally{delete c.manualCast;}showCombat(c);};});
  Array.prototype.forEach.call($('mbox').querySelectorAll('[data-ct]'),function(b){b.onclick=function(){c.ui.fr=b.getAttribute('data-ct');showCombat(c);};});
  Array.prototype.forEach.call($('mbox').querySelectorAll('[data-spend154]'),function(b){b.onclick=function(){c.channel154=Number(b.getAttribute('data-spend154'));showCombat(c);};});
  frBind(c);var au=$('cb-auto');if(au)au.onclick=function(){c.channel154=1;autoResolve(c);showCombat(c);};
  var dn=$('cb-done');if(dn)dn.onclick=function(){save();nextModal();};
}
/* fight entry points */
/* nobody fights "Rebel jōnin Lv 99": a nameless shinobi gets a name of their own, with the old words behind it */
var FOE_M=['Daichi','Gorō','Hayato','Isamu','Jin','Katsuo','Kenta','Makoto','Masaru','Noboru','Osamu','Ryōta','Satoru','Shigeru','Shōta','Tadashi','Takumi','Toshi','Yasuo','Yūji'],
 FOE_F=['Asuka','Chiyoko','Fumiko','Harumi','Hitomi','Junko','Kaori','Keiko','Machi','Mariko','Megumi','Michiko','Naomi','Reiko','Sachiko','Setsuko','Tamaki','Tomoe','Yoshiko','Yumi'],
 FOE_L=['Amano','Doi','Endō','Fujita','Hayashi','Honda','Ikeda','Ishida','Kojima','Kubo','Maeda','Matsuda','Miura','Mori','Nakajima','Nishida','Ogawa','Okada','Ōno','Sakai','Shibata','Tachibana','Ueda','Wada','Yoshida'];
var FOE_ROLE=/(genin|ch[uū]nin|j[oō]nin|missing-nin|hunter-nin|mercenary|assassin|enforcer|criminal|renegade|veteran|thug|dog-handler|apprentice|runt|deserter|defector|captain|commander|informant|spy|swordsman|shinobi|clan guard)$/i;
function foeNameless(n){n=String(n||'');return !/[(,“"]| and |squad|party|team/i.test(n)&&(FOE_ROLE.test(n)||/^(Tough |Veteran )?(Genin|Ch[uū]nin|J[oō]nin) of /.test(n));}
function foeName(en,spec){if(!en||en.canon||en.cid||en.npc||!foeNameless(en.name))return;var old=en.name,f=R()<0.5,n='',i=0;
  do n=pickA(f?FOE_F:FOE_M)+' '+pickA(FOE_L);while(++i<9&&D.chars.some(function(c){return c.name===n;}));
  var role=old.replace(/^Tough /,'').replace(/^(An?|The) /i,'');role=/^(Genin|Ch[uū]nin|J[oō]nin|Missing|Hunter-nin|Mercenary|Assassin|Rogue|Rebel|Elite|Veteran|Cult|Bandit|Stray|Legendary|Hunted|Traitor|Defector)/.test(role)?role.charAt(0).toLowerCase()+role.slice(1):role;
  en.name=n+' ('+role+')';en.role0=old;if(spec&&spec.title)spec.title=String(spec.title).split(old).join(n);}
function fight(spec){if(spec)foeName(worldOpponent(spec.enemy,spec.rank),spec);queueModal({combatSpec:spec});}
function feudFight(rid){
  var rv=cname(rid),sn=rv.replace(/^The /i,'').replace(/ (clan|family)$/i,''),nm,i=0; // always the clan's own name, never what a caller passes along
  do nm=pickA(R()<0.5?FOE_F:FOE_M)+' '+sn;while(++i<9&&D.chars.some(function(c){return c.name===nm;}));
  var rc=CLAN[rid], rk=S.age<16?'D':pickA(['C','B','B','A']), ids=[];
  var order='DCBAS';(rc.nodes||[]).forEach(function(n){if(n.type==='passive'||(n.branch||'').indexOf('mangekyo')===0)return;if(order.indexOf(n.rank)<=order.indexOf(rk))(n.technique_ids||[]).forEach(function(t){var T=D.techs[t];if(T&&(T.e||[]).some(function(e){return e.k==='d';}))ids.push(t);});});
  var techs=[];for(var i=0;i<3&&ids.length;i++)techs.push(pickA(ids));
  var avg=S.age<16?avgStat():TIER_STAT[rk];
  var kid=S.age<16;
  var en={name:nm+' ('+sn+' shinobi)',tier:rk,lv:Math.max(1,(kid?S.level:TIER_LV[rk])+ri(-3,4)),base:avg+ri(-6,6),techs:techs,kg:[],dmgBonus:-0.1};
  fight({kind:'feud',rank:rankOfLevel(en.lv),title:'Clan feud: '+nm,enemy:en,lethal:!kid,spar:kid,deathChance:0.03,deathCause:'Killed in the '+rv+' feud',
    onEnd:function(res){
      S.rel[S.clan]=clamp((S.rel[S.clan]||0)+(res==='win'?10:res==='flee'?-6:4),-100,100);
      S.rel[rid]=clamp((S.rel[rid]||0)+(res==='win'?-12:res==='flee'?3:-6),-100,100);
      if(res==='win')log('You beat '+nm+' in the feud with the '+rv+'. Your clan cheers.','good');
      else if(res==='lose')log(nm+' put you down in the feud with the '+rv+'.','bad');
    }});
}
function charFight(c,n){
  var lv=Math.max(1,TIER_LV[c.tier||'C']), tech=(c.techs||[]).filter(function(t){return D.techs[t];});
  var en={name:c.name,tier:c.tier||'C',lv:lv,base:TIER_STAT[c.tier||'C'],techs:tech,kg:c.kg||[],mku:MKU.canon(c.id),cid:c.id};
  var h=c.hooks||{};
  fight({kind:'duel',rank:c.tier||'C',title:'Spar with '+c.name,enemy:en,spar:true,
    onEnd:function(res){
      if(res==='win'){n.rel=clamp(n.rel+(n.st==='rival'?5:-4),-100,100);S.rep+=2;}
      else if(res==='lose'){n.rel=clamp(n.rel+(n.st==='rival'?2:-2),-100,100);}
      else n.rel=clamp(n.rel-1,-100,100);
      queueModal({title:c.name,text:'“'+(res==='win'?dlgLine(n,'warn',h.warning):dlgLine(n,'praise',h.praise))+'”',choices:[{text:'OK'}]});
    }});
}
var combatAPI={newCombat:newCombat,step:step,legal:legal,aiPick:aiPick,autoResolve:autoResolve,genEnemy:genEnemy,playerFighter:playerFighter,enemyFighter:enemyFighter,finish:finish,fightSpec:function(s){return newCombat(s);}};

/* ---------- v0.2.4 piece 3: rewards (jutsu from rivals, scrolls, gear, temporary buffs, ryō, rep, skill points) ---------- */
var RW={ryo:{D:[80,200],C:[250,600],B:[800,2000],A:[3000,7000],S:[9000,22000]},rep:{D:0,C:1,B:1,A:2,S:3},sp:{D:0.04,C:0.07,B:0.12,A:0.18,S:0.28},scroll:{D:0.03,C:0.06,B:0.10,A:0.14,S:0.20},
  jutsu:{mission:{D:0.04,C:0.07,B:0.10,A:0.14,S:0.18},feud:0.35,duel:0.30},gear:{D:0.03,C:0.05,B:0.08,A:0.12,S:0.18},buff:{D:0.06,C:0.08,B:0.10,A:0.12,S:0.15},
  gearV:{weapon:{D:2,C:4,B:7,A:10,S:15},armor:{D:3,C:6,B:10,A:15,S:22},charm:{D:1,C:2,B:4,A:6,S:9}},buffV:{D:10,C:14,B:18,A:24,S:30}};
var GEAR_NAMES={weapon:{D:['Worn kunai set'],C:['Steel kunai set','Weighted shuriken'],B:['Chakra-steel tantō','Wire-and-blade rig'],A:['Black-iron war blade','Storm-forged kunai'],S:['Legendary blade','Demon-cutting tools']},
  armor:{D:['Padded vest'],C:['Mesh undershirt','Leather vest'],B:['Flak jacket','Reinforced vest'],A:['Elite flak jacket','Plated guard'],S:['Shrine-forged armour','Veteran’s war plate']},
  charm:{D:['Lucky coin'],C:['Fox charm','Bell charm'],B:['Wind-chime amulet','Swift sandals'],A:['Silent-step talisman','Cloud-silk sash'],S:['Flicker talisman','Ghost-step anklets']}};
var BUFF_ITEMS=[{n:'Soldier pill',k:'atk',lab:'attack'},{n:'Iron tea',k:'def',lab:'defence'}];
function inv(){if(!S.inv)S.inv={scrolls:[],gear:{weapon:null,armor:null,charm:null},buffs:[]};var i=S.inv;if(!i.scrolls)i.scrolls=[];if(!i.gear)i.gear={weapon:null,armor:null,charm:null};if(!i.buffs)i.buffs=[];return i;}
function tickBuffs(){var iv=inv();iv.buffs.forEach(function(b){b.f--;});iv.buffs=iv.buffs.filter(function(b){return b.f>0;});}
/* ---------- jutsu families (p2a): a BASE jutsu must be learned before ANY of its variants ----------
   Most chains already sit in node.requires; this adds the missing ones (open copies lose clan-only prerequisites, and a few variants had none).
   JF_PAIRS = hand-checked [variant name, [base names, any one is enough]]; JF_RX = whole families by name, so future library jutsu (Hiraishin Giri, Rasenshuriken, Raikiri...) are covered. */
var JF_PAIRS=[
  ['Great Fireball Practice',['Fireball Practice']],['Fire Release: Great Fireball Technique',['Great Fireball Practice']],
  ['Clone Ambush',['Clone Technique']],['Shadow Clone Technique',['Clone Technique']],['Shadow Clone Drill',['Clone Technique']],['Water Clone',['Clone Technique']],
  ['Multi Shadow Clone Technique',['Shadow Clone Technique','Shadow Clone Drill']],
  ['Water Release: Water Dragon Bullet',['Water Release: Water Bullet']],
  ['Great Spiralling Sphere',['Spiralling Sphere']],['Flying Thunder Flash',['Flying Thunder Step']],['Yellow Flash',['Flying Thunder Step']],
  ['Lightning Tempest',['Lightning Edge']],['Mystical Palm: Deep Mending',['Mystical Palm']]
];
var JF_RX=[
  {fam:'Hiraishin',bases:['Flying Thunder God Technique','Hiraishin','Flying Thunder Step'],rx:/hiraishin|flying thunder/i},
  {fam:'Rasengan',bases:['Rasengan','Spiralling Sphere'],rx:/rasen|spiralling sphere/i},
  {fam:'Chidori',bases:['Chidori','Lightning Edge'],rx:/chidori|raikiri/i}
];
var JF_IDX={};
function jfIndex(clan){if(JF_IDX[clan])return JF_IDX[clan];var ix={};clanNodes(clan).forEach(function(n){if(n.type!=='technique'||(n.branch||'').indexOf('mangekyo')===0)return;var nm=n.aname||n.name;(ix[nm]=ix[nm]||[]).push(n);});return JF_IDX[clan]=ix;}
function jfGroups(n){var g=[],nm=n.aname||n.name;JF_PAIRS.forEach(function(p){if(p[0]===nm)g.push(p[1]);});JF_RX.forEach(function(f){if(f.bases.indexOf(nm)<0&&f.rx.test(nm))g.push(f.bases);});return g;}
function jfMissing(n,learned,clan){ // unmet base groups for this clan: [{name,node}]. A base nobody in this tree can learn is not required.
  var out=[],ix=jfIndex(clan);if(!n||n.type!=='technique')return out;
  jfGroups(n).forEach(function(names){var cands=[];names.forEach(function(nm){(ix[nm]||[]).forEach(function(c){if(c.id!==n.id)cands.push(c);});});
    if(!cands.length)return; if(cands.some(function(c){return learned[c.id];}))return; out.push({name:cands[0].name,node:cands[0]});});
  return out;
}
function famMissing(n){return jfMissing(n,S.learned,S.clan);}
function famBlock(n){var m=famMissing(n);return m.length?'Requires '+m[0].name:null;}
function jfReward(n,d){ // a reward variant whose base is unknown turns into that base (or null if the base can't be given either)
  d=d||0;var m=n?famMissing(n):[];if(!m.length||d>6)return n;return jfReward(m[0].node,d+1);}
function jfMigrate(s){ // old saves: a learned variant without its base gets the base added quietly (nothing is removed, no SP, no log)
  if(!s||!s.learned||!CLAN[s.clan])return s;var guard=0,ch=true;
  while(ch&&guard++<12){ch=false;Object.keys(s.learned).forEach(function(id){if(!s.learned[id])return;var n=nodeForClan(s.clan,id);if(!n)return;
    jfMissing(n,s.learned,s.clan).forEach(function(m){if(!s.learned[m.node.id]){s.learned[m.node.id]=1;ch=true;}});});}
  return s;}
function nodeForTech(tid){var ns=clanNodes(S.clan);for(var i=0;i<ns.length;i++){var n=ns[i];if(n.type==='technique'&&(n.technique_ids||[]).indexOf(tid)>=0)return n;}return null;}
function tqBlock(n,strict){ // null = learnable. Steals from enemies only respect the level gate; scrolls also respect the ninja-rank gate.
  if(S.learned[n.id])return 'known'; var mb=mtBlock(n); if(mb)return mb;
  if(strict&&n.open){var ri_=techRankMin(n.rank);if(RANK_IDX[S.rank]<ri_)return rankLabel(ri_)+' rank';} // p2d: clan jutsu scrolls need no rank
  if(strict){var csb=clanStandBlock(n);if(csb)return csb;}
  for(var i=0;i<(n.requires||[]).length;i++)if(!S.learned[n.requires[i]])return 'Learn a prerequisite first';
  var fb=famBlock(n);if(fb)return fb;
  var r=n.requirements||{},kgs=(r.kekkei_genkai||[]).concat(r.kg?[r.kg]:[]);for(var j=0;j<kgs.length;j++)if(!hasKG(kgs[j]))return 'Needs '+(D.kgs[kgs[j]]?D.kgs[kgs[j]].name:kgs[j]);
  return null;
}
function grantNode(n){famMissing(n).forEach(function(m){S.learned[m.node.id]=1;}); S.learned[n.id]=1;(n.effects||[]).forEach(function(e){if(e.kind==='stat'&&S.stats[e.stat]!=null)S.stats[e.stat]=clamp(S.stats[e.stat]+(+e.value||0),0,100);});log('🌀 Learned '+n.name+' ('+n.rank+'-rank).','good');if(hasKG('kg_sharingan')&&n.branch==='sharingan')addMastery('kg_sharingan',4);}
function scrollName(tid){var T=D.techs[tid];return T?T.n:tid;}
function rwPickScroll(rk){
  var have={};inv().scrolls.forEach(function(x){have[x]=1;});var ord='DCBAS',ix=ord.indexOf(rk),want=[rk];if(ix>0)want.push(ord.charAt(ix-1));if(ix<4&&R()<0.25)want=[ord.charAt(ix+1)];
  var pool=clanNodes(S.clan).filter(function(n){if(n.type!=='technique'||S.learned[n.id]||!nodeVisible(n)||(n.branch||'').indexOf('mangekyo')===0)return false;var t=n.technique_ids&&n.technique_ids[0];if(!t||have[t]||!D.techs[t])return false;if(want.indexOf(n.rank)<0)return false;
    var r=n.requirements||{},kgs=(r.kekkei_genkai||[]).concat(r.kg?[r.kg]:[]);return kgs.every(function(k){return hasKG(k);});});
  if(!pool.length)return null;var pk=jfReward(pickA(pool)),pt=pk&&pk.technique_ids&&pk.technique_ids[0];return (pt&&!have[pt]&&!S.learned[pk.id]&&D.techs[pt])?pt:null;
}
function dropRewards(o){ // o: {kind:'mission'|'feud'|'duel', rank, tough, lvdiff, spar, techs:[ids]} -> array of {i,t,learn?}
  var rk=RW.ryo[o.rank]?o.rank:'C',out=[],iv=inv();
  var m=(o.tough?1.5:1)*(1+Math.min(0.5,Math.max(0,o.lvdiff||0)*0.06)), cm=o.spar?0.6:1;
  var rr=RW.ryo[rk];if(o.kind!=='mission'||o.combat){var ry=Math.round(ri(rr[0],rr[1])*m*(o.spar?0.3:1));if(ry>0){S.ryo+=ry;out.push({i:'💰',t:'+'+fmt(ry)+' ryō'});}}
  var rp=Math.round(RW.rep[rk]*m);if(rp>0&&!o.spar){S.rep+=rp;out.push({i:'⭐',t:'+'+rp+' reputation'});}
  if(R()<RW.sp[rk]*m*cm){var mk=mtUsed(),mx=rk==='S'?40:20;mtAdd(mk,mx);out.push({i:'🌀',t:'+'+mx+' '+mtName(mk).replace(/^\S+ /,'')+' mastery (insight from the fight)'});}
  // jutsu from the rival
  var jc=(o.kind==='mission'?RW.jutsu.mission[rk]:RW.jutsu[o.kind]||0.2)*m*cm;
  if((o.techs||[]).length&&R()<Math.min(0.85,jc)){
    var cand=[],seen={};(o.techs||[]).forEach(function(t){if(seen[t])return;seen[t]=1;var n=nodeForTech(t);n=n&&jfReward(n);if(n&&!tqBlock(n,false)&&cand.indexOf(n)<0)cand.push(n);});
    if(cand.length){var pn=pickA(cand),pt=pn.technique_ids[0];if(LW.strong(pn)&&(LW.manual()||pn.rank==='S')){if(iv.scrolls.indexOf(pt)<0)iv.scrolls.push(pt);out.push({i:'📜',t:pn.name+': your opponent’s notes, wrapped in a sock. Read them in the Ninja tab ('+pn.rank+'-rank)'});}else{grantNode(pn);}if(S.learned[pn.id])out.push({i:'📜',t:'You learned '+pn.name+'! ('+pn.rank+'-rank, taken from your opponent)',learn:pn.name});}
  }
  if(R()<RW.scroll[rk]*m*cm){var st=rwPickScroll(rk);if(st){iv.scrolls.push(st);out.push({i:'📜',t:'Rare scroll: '+scrollName(st)+' (use it in the Ninja tab)'});}}
  if(R()<RW.gear[rk]*m*cm){var slot=pickA(['weapon','armor','charm']),v=Math.max(1,Math.round(RW.gearV[slot][rk]*(0.85+R()*0.3)*10)/10),nm=pickA(GEAR_NAMES[slot][rk]),old=iv.gear[slot];
    if(!old||v>old.v){iv.gear[slot]={n:nm,v:v,r:rk};out.push({i:'🎒',t:'Gear: '+nm+' ('+({weapon:'+'+v+'% attack',armor:'+'+v+'% max HP',charm:'+'+v+' evasion'})[slot]+')'+(old?' — replaces '+old.n:'')});}
    else out.push({i:'🎒',t:'Found '+nm+' (weaker than your '+old.n+', sold for '+fmt(Math.round(v*40))+' ryō)'}),S.ryo+=Math.round(v*40);}
  if(R()<RW.buff[rk]*m*cm){var bi=pickA(BUFF_ITEMS),bv=RW.buffV[rk];iv.buffs.push({n:bi.n,k:bi.k,v:bv,f:3});if(iv.buffs.length>3)iv.buffs.shift();out.push({i:'💊',t:bi.n+': +'+bv+'% '+bi.lab+' for your next 3 fights'});}
  return out;
}
function rollRewards(c){
  var sp=c.spec,en=sp.enemy||{},rk=sp.rank||en.tier||rankOfLevel(c.e.lv),tough=!!en.tough||c.e.lv>=S.level+3;
  var techs=c.e.moves.map(function(mv){return mv.tid;});
  var list=dropRewards({kind:sp.kind==='feud'?'feud':sp.kind==='duel'?'duel':'mission',combat:true,rank:rk,tough:tough,lvdiff:c.e.lv-S.level,spar:!!c.spar,techs:techs});
  list.forEach(function(x){c.rewards.push(x);});
  c.rewards.forEach(function(x){if(x.learn)toast('You learned '+x.learn+'!');});
}
function rewardsHTML(c){
  var r=c.rewards||[];if(c.res!=='win'||!r.length)return '';
  var h='';r.forEach(function(x){if(x.learn)h+='<div class="rw-banner">📜 You learned '+esc(x.learn)+'!</div>';});
  return h+'<div class="card rw"><b>🎁 Rewards</b>'+r.map(function(x){return '<div>'+x.i+' '+esc(x.t)+'</div>';}).join('')+'</div>';
}
function useScroll(tid){
  var iv=inv(),ix=iv.scrolls.indexOf(tid);if(ix<0)return false;var n=nodeForTech(tid);if(!n){toast('This scroll is useless to you');return false;}
  var b=tqBlock(n,true);if(b==='known'){iv.scrolls.splice(ix,1);toast('You already knew it');return true;}if(b){toast('Not yet: '+b);return false;}if(LEGEND.stop(n))return true;
  iv.scrolls.splice(ix,1);if(LW.strong(n)&&LW.manual())return LW.earn(n,{k:'scroll'});grantNode(n);save();toast('You learned '+n.name+'!');return true;
}
function satchelHTML(){
  var iv=inv(),h='<h3>🎒 Satchel</h3><div class="card">';
  var g=iv.gear,slots=[['weapon','🗡️ Weapon',function(x){return '+'+x.v+'% attack';}],['armor','🦺 Armour',function(x){return '+'+x.v+'% max HP';}],['charm','🧿 Charm',function(x){return '+'+x.v+' evasion';}]];
  slots.forEach(function(sl){var x=g[sl[0]];h+='<div class="stat"><span>'+sl[1]+'</span><b style="font-size:12px">'+(x?esc(x.n)+' · '+sl[2](x):'—')+'</b></div>';});
  if(iv.buffs.length)h+='<div class="stat"><span>💊 Active</span><b style="font-size:12px;text-align:right">'+iv.buffs.map(function(b){return esc(b.n)+' ('+b.f+' fights)';}).join(', ')+'</b></div>';
  h+='</div>';
  if(iv.scrolls.length){h+='<div class="muted" style="margin:4px 0">Rare scrolls — use one to learn that jutsu (level gates apply; Library jutsu also need the rank):</div>';
    iv.scrolls.forEach(function(t){var T=D.techs[t],n=nodeForTech(t),b=n?tqBlock(n,true):'Not for your clan';h+=act('scroll',t,'📜 '+esc(scrollName(t)),(T?T.r+'-rank · ':'')+(b&&b!=='known'?(/^Requires /.test(b)?'':'Needs: ')+esc(b):'Ready to use'),!!(b&&b!=='known'));});}
  else h+='<div class="muted">No scrolls yet. Win fights and missions — rivals can teach you their jutsu, and tougher foes drop better loot.</div>';
  return h;
}

/* ---------- p2f: Tenseigan offensive abilities and stronger buffs (Tiku: "Tenseigan needs offensive abilities and make buffs more powerful") ----------
   Registered at load time into the Hyūga Tenseigan branch and D.techs, so data.js is untouched and other patches stack.
   Existing nodes keep their ids, so old saves that learned them keep them; the new nodes are learned normally. */
var TENS_OLD={ // existing buffs: about 1.75x the value, +2 turns
  tq_hyuga_tenseigan_stirring:{e:[{k:'b',st:'perception',v:40,t:9}],d:'The first sign of the Tenseigan: the Byakugan\'s sight deepens and the user feels a second, stranger chakra beneath their own. Combat: +13.3% dodge for 9 turns (was +6.7% for 6).'},
  tq_hyuga_hamura_echo:{e:[{k:'b',st:'ninjutsu',v:60,t:9},{k:'b',st:'taijutsu',v:60,t:9}],d:'The Ōtsutsuki line\'s memory in Hyūga blood: the user fights with a stranger\'s calm and a stranger\'s strength. Combat: +60% attack twice for 9 turns (was +25% twice for 6); Tenseigan buffs can raise attack up to 2.3x (others stop at 1.8x).'},
  tq_hyuga_moonlit_gaze:{e:[{k:'b',st:'chakra_reserve',v:70,t:11},{k:'tn',r:0.25}],d:'The Tenseigan at its quietest: the user sees the ebb of chakra like tides and borrows from it. Combat: +70% attack for 11 turns (was +30% for 8) and restores 25% of max chakra.'}
};
var TENS_MODE={c:330,cd:5,g:'buf',e:[{k:'d',p:800,s:'ninjutsu'},{k:'b',st:'ninjutsu',v:60,t:9},{k:'b',st:'taijutsu',v:60,t:9},{k:'b',st:'speed',v:45,t:9},{k:'s',v:1600,t:4}],
  d:'Transformation: a glowing teal chakra cloak, nine Truth-Seeking Orbs and flight. Strikes for 800 power, then +60% attack twice and +15% dodge for 9 turns, plus a 1600 shield for 4 turns (was +40% attack twice for 6). While active, Tenseigan attacks hit 20% harder.'};
var TENS_NEW=[
  {node:{id:'st_hyuga_tenseigan_gravity_pull',type:'technique',name:'Tenseigan: Gravity Pull',rank:'A',branch:'tenseigan',technique_ids:['tq_hyuga_tenseigan_gravity_pull'],requires:['st_hyuga_hamura_echo'],requirements:{min_level:65,min_stats:{perception:80,chakra_control:70},kekkei_genkai:['kg_tenseigan']},sp_cost:8},
   tech:{n:'Tenseigan: Gravity Pull',r:'A',t:'dojutsu',na:null,c:170,cd:3,p:0,g:'off',cl:'canon-style',e:[{k:'d',p:900,s:'ninjutsu'},{k:'tn',pull:0.7}],
     d:'An attractive force like the Rinnegan\'s Banshō Ten\'in: the foe is dragged in and slammed down for 900 power, with a 70% chance to be stunned and lose a turn.'}},
  {node:{id:'st_hyuga_tenseigan_orbs',type:'technique',name:'Truth-Seeking Orbs',rank:'S',branch:'tenseigan',technique_ids:['tq_hyuga_tenseigan_orbs'],requires:['st_hyuga_tenseigan_mode'],requirements:{min_level:88,min_stats:{perception:92,chakra_reserve:90},kekkei_genkai:['kg_tenseigan']},sp_cost:12},
   tech:{n:'Truth-Seeking Orbs',r:'S',t:'dojutsu',na:null,c:340,cd:4,p:0,g:'off',cl:'canon-style',e:[{k:'d',p:1500,s:'ninjutsu'},{k:'s',v:1500,t:3}],
     d:'Gudōdama: black orbs of all natures that strike for 1500 power, then circle back as a 1500 shield for 3 turns.'}},
  {node:{id:'st_hyuga_golden_wheel',type:'technique',name:'Golden Wheel Rebirth Explosion',rank:'S',branch:'tenseigan',technique_ids:['tq_hyuga_golden_wheel'],requires:['st_hyuga_tenseigan_orbs','st_hyuga_moonlit_gaze'],requirements:{min_level:92,min_stats:{perception:95,chakra_reserve:92},kekkei_genkai:['kg_tenseigan']},sp_cost:15},
   tech:{n:'Golden Wheel Rebirth Explosion',r:'S',t:'dojutsu',na:null,c:420,cd:6,p:0,g:'off',cl:'canon (film)',e:[{k:'d',p:2600,s:'ninjutsu'},{k:'d',p:2400,s:'ninjutsu'},{k:'tn',pull:0.6}],
     d:'The Tenseigan\'s ultimate art: a colossal golden chakra sphere bursts over the battlefield. Two blasts of 2600 and 2400 power (5000 total), and a 60% chance the blast stuns. End ability of the Tenseigan.'}}
];
var TENS_IDS={tq_hyuga_tenseigan_stirring:1,tq_hyuga_hamura_echo:1,tq_hyuga_moonlit_gaze:1,tq_hyuga_tenseigan_mode:1,tq_hyuga_tenseigan_gravity_pull:1,tq_hyuga_tenseigan_orbs:1,tq_hyuga_golden_wheel:1};
(function(){
  Object.keys(TENS_OLD).forEach(function(id){var t=D.techs[id];if(!t)return;t.e=TENS_OLD[id].e;t.d=TENS_OLD[id].d;});
  var md=D.techs.tq_hyuga_tenseigan_mode; if(md){for(var k in TENS_MODE)md[k]=TENS_MODE[k];}
  var hy=CLAN.clan_hyuga;
  TENS_NEW.forEach(function(x){D.techs[x.tech&&x.node.technique_ids[0]]=x.tech;if(hy&&!hy.nodes.some(function(n){return n.id===x.node.id;}))hy.nodes.push(x.node);});
})();
function tensModeOn(f){return f.mods.some(function(m){return m.tn&&m.v>0&&m.n==='Tenseigan Chakra Mode';});}
function tensBuffOn(f){return f.mods.some(function(m){return m.tn&&m.v>0;});}
function tensFx(c,f,o,m,e,txt){ // p2f custom effects: chakra restore and the attraction stun
  if(e.r){var g=Math.round(f.maxch*e.r);f.ch=Math.min(f.maxch,f.ch+g);txt.push('+'+g+' chakra');}
  if(e.pull&&o.hp>0){if(R()<e.pull){o.skip=Math.max(o.skip,1);txt.push(o.name+' is pulled in and stunned');}else txt.push('pull resisted');}
}
function tensBuff(f,m,e,txt){ // p2f: Tenseigan buffs use higher caps (atk 1.8 -> 2.3, dodge +15 -> +25, per-buff 50 -> 70)
  var kind=/speed|perception/.test(e.st)?'dodge':/stamina|willpower/.test(e.st)?'def':'atk',bt=m.cat==='buf'?Math.max(e.t||3,3):(e.t||2);
  if(kind==='dodge'){var dv=Math.min(25,e.v/3);f.dodge+=dv;f.mods.push({k:'dodgeTmp',v:dv,t:bt,n:m.name});}
  else f.mods.push({k:kind,v:Math.min(TENS_CAP,e.v),t:bt,n:m.name,tn:1});
  txt.push('buff '+e.st+' ('+bt+'t)');
}
/* p2f wrappers: each adds one branch and leaves every other move exactly as before */
var _p2fDeal=dealDamage;
dealDamage=function(c,att,def,power,scale,noDodge){
  if(!tensBuffOn(att))return _p2fDeal(c,att,def,power,scale,noDodge);
  var mb=tensModeOn(att)?1.2:1; // the +20% is for Chakra Mode only
  var s0=modSum(att,'atk'),base=clamp(1+s0/100,0.4,1.8),want=clamp(1+s0/100,0.4,2.3); // Tenseigan buffs: atk ceiling 1.8 -> 2.3
  return _p2fDeal(c,att,def,power*mb*want/base,scale,noDodge); // +20% while Chakra Mode is on; goes through the current dealDamage (stacks with p2e phase)
};

var _p2fDo=doAction;
doAction=function(c,f,o,act){
  if(act.indexOf('t:')===0){var m=f.moves.filter(function(x){return x.id===act;})[0];
    if(m&&TENS_IDS[m.tid]){var A=f.isP?'You':f.name; f.ch-=m.cost; f.cds[m.id]=m.cd;
    if(f.isP&&c.manualCast===act&&typeof signatureCast==='function')Cinematic.cast(c,act.slice(2),m.rank); var txt=[];
      m.fx.forEach(function(e){
        if(e.k==='d'){var r=dealDamage(c,f,o,e.p,e.s);txt.push(r.dodged?'dodged':r.dmg+(r.crit?' crit':''));}
        else if(e.k==='s'){var sv=Math.round(Math.min(e.v,f.maxhp*0.8));f.shield+=sv;f.shT=Math.max(f.shT,e.t||2);txt.push('+'+sv+' shield');}
        else if(e.k==='b')tensBuff(f,m,e,txt);
        else if(e.k==='tn')tensFx(c,f,o,m,e,txt);
      });
      c.log.push((CAT_ICON[m.cat]||'💥')+' '+A+' use'+(f.isP?'':'s')+' '+m.name+(txt.length?' — '+txt.join(', '):'')+'.');
      return;}
  }
  return _p2fDo(c,f,o,act);
};
var _p2fAI=aiPick;
aiPick=function(c,f,o,allowFlee){ // p2f: a Tenseigan user opens with Chakra Mode when it is ready
  var L=legal(c,f),mode=L.filter(function(x){return x.move&&x.move.tid==='tq_hyuga_tenseigan_mode';})[0];
  if(mode&&!tensModeOn(f)&&f.hp>0&&R()<0.8)return mode.id;
  return _p2fAI(c,f,o,allowFlee);
};
combatAPI.aiPick=aiPick;combatAPI.playerFighter=playerFighter;combatAPI.tens={ids:TENS_IDS,modeOn:tensModeOn,newNodes:TENS_NEW.map(function(x){return x.node.id;})};

/* ---------- p2f: overall stronger buffs (Tiku: "Overall stronger buffs") ----------
   One central scaling, BUFF_MULT, applied once at load to the in-memory data (data.js itself is untouched):
   - every combat self-buff effect (k:'b') on every technique: value x1.5, duration +2 turns (covers Sage Mode, eye buffs, chakra modes, Susano'o-type buffs);
   - every shield effect (k:'s'): value x1.5 (Susano'o and other defensive buffs);
   - every passive tree stat effect: value x1.5 (rounded); old saves get the difference once (S.p2fBuff);
   - reward buff items (Soldier pill, Iron tea): x1.5.
   Caps: a single atk/def buff counts up to 75 (was 50), dodge buffs up to +22% (was +15%), total attack multiplier up to 2.1x (was 1.8x), shields up to 90% of max HP (was 80%).
   Tenseigan keeps its own bigger boost on top (higher caps, 2.3x ceiling in Chakra Mode). Debuffs on foes are not changed. */
var BUFF_MULT=1.5, BUFF_TURNS=2;
var TENS_BASE={tq_hyuga_tenseigan_stirring:'The first sign of the Tenseigan: the Byakugan\'s sight deepens and the user feels a second, stranger chakra beneath their own. (Was perception +20 for 6 turns.)',
  tq_hyuga_hamura_echo:'The Ōtsutsuki line\'s memory in Hyūga blood: the user fights with a stranger\'s calm and a stranger\'s strength. (Was ninjutsu and taijutsu +25 for 6 turns.)',
  tq_hyuga_moonlit_gaze:'The Tenseigan at its quietest: the user sees the ebb of chakra like tides and borrows from it. (Was chakra reserve +30 for 8 turns.)',
  tq_hyuga_tenseigan_mode:'Transformation: a glowing teal chakra cloak, nine Truth-Seeking Orbs and flight. Strikes for 800 power, and while it lasts Tenseigan attacks hit 20% harder and attack can rise to 2.3x (others stop at 2.1x). (Was ninjutsu and taijutsu +40 for 6 turns.)'};
function tensEff(e){if(/speed|perception/.test(e.st))return '+'+Math.round(Math.min(25,e.v/3)*10)/10+'% dodge';return '+'+Math.min(TENS_CAP,e.v)+'% attack';}
function tensText(t){var p=[];if(t.e.some(function(e){return e.k==='d';}))p.push('damage '+t.e.filter(function(e){return e.k==='d';}).map(function(e){return e.p;}).join('+'));
  (t.e||[]).forEach(function(e){if(e.k==='b')p.push((BUFF_STAT[e.st]||e.st)+' +'+e.v+' ('+tensEff(e)+' for '+Math.max(e.t||3,3)+' turns)');else if(e.k==='s')p.push('shield '+e.v);else if(e.k==='tn'&&e.r)p.push('restores '+Math.round(e.r*100)+'% chakra');});return p.join(', ');}
var TENS_CAP=100;
function buffScaleV(v){return Math.round(v*BUFF_MULT*10)/10;}
var BUFF_STAT={ninjutsu:'ninjutsu',taijutsu:'taijutsu',genjutsu:'genjutsu',strength:'strength',speed:'speed',perception:'perception',stamina:'stamina',intelligence:'intelligence',willpower:'willpower',chakra_control:'chakra control',chakra_reserve:'chakra reserve',all_stats:'all stats'};
function buffEff(e){ // what one buff effect does in combat, in plain numbers
  if(/speed|perception/.test(e.st))return '+'+Math.round(Math.min(22,e.v/3)*10)/10+'% dodge';
  if(/stamina|willpower/.test(e.st))return '+'+Math.min(75,e.v)+'% defence';
  return '+'+Math.min(75,e.v)+'% attack';}
function buffText(t){var p=[];(t.e||[]).forEach(function(e){
  if(e.k==='b')p.push((BUFF_STAT[e.st]||String(e.st).replace('_',' '))+' +'+e.v+' ('+buffEff(e)+' for '+(t.g==='buf'?Math.max(e.t||3,3):(e.t||2))+' turns)');
  else if(e.k==='s')p.push('shield '+e.v);});return p.join(', ');}
(function(){
  Object.keys(D.techs).forEach(function(id){var t=D.techs[id],ch=false;
    (t.e||[]).forEach(function(e){
      if(e.k==='b'&&typeof e.v==='number'){e.v0=e.v;e.t0=e.t;e.v=buffScaleV(e.v);e.t=(e.t||3)+BUFF_TURNS;ch=true;}
      else if(e.k==='s'&&typeof e.v==='number'){e.v0=e.v;e.v=Math.round(e.v*BUFF_MULT);ch=true;}
    });
    if(ch)t.d=TENS_BASE[id]!=null?TENS_BASE[id]+' Combat: '+tensText(t)+'.':(t.d||'')+' Combat: '+buffText(t)+'.';
  });
  D.clans.forEach(function(c){(c.nodes||[]).forEach(function(n){(n.effects||[]).forEach(function(e){
    if(e.kind==='stat'&&typeof e.value==='number'){e.v0=e.value;e.value=Math.max(e.value,Math.round(e.value*BUFF_MULT));}});});});
  ['D','C','B','A','S'].forEach(function(r){if(RW.buffV[r]!=null)RW.buffV[r]=Math.round(RW.buffV[r]*BUFF_MULT);});
})();
function buffPassiveNode(id){var n=null;D.clans.some(function(c){return (c.nodes||[]).some(function(x){if(x.id===id){n=x;return true;}return false;});});return n;}
function buffTopUp(s){ // old saves: passive stat nodes already learned gave the old value; add the difference once
  if(!s||s.p2fBuff||!s.learned)return false; var add=0;
  Object.keys(s.learned).forEach(function(id){if(!s.learned[id])return;var n=buffPassiveNode(id);if(!n)return;
    (n.effects||[]).forEach(function(e){if(e.kind==='stat'&&e.v0!=null&&s.stats&&s.stats[e.stat]!=null){var d=e.value-e.v0;s.stats[e.stat]=clamp(s.stats[e.stat]+d,0,100);add+=d;}});});
  s.p2fBuff=1; return add>0;
}
var _p2fRender=render;
render=function(){if(S)buffTopUp(S);return _p2fRender.apply(this,arguments);};
var _p2fPF=playerFighter;
playerFighter=function(){if(S)buffTopUp(S);return _p2fPF.apply(this,arguments);};
/* generic combat buffs/shields: higher caps (Tenseigan moves use their own handler above) */
var _p2fDo2=doAction;
doAction=function(c,f,o,act){
  if(act.indexOf('t:')===0){var m=f.moves.filter(function(x){return x.id===act;})[0];
    if(m&&!TENS_IDS[m.tid]&&(m.fx||[]).some(function(e){return e.k==='b'||e.k==='s';})){
      f.ch-=m.cost; f.cds[m.id]=m.cd;
    if(f.isP&&c.manualCast===act&&typeof signatureCast==='function')Cinematic.cast(c,act.slice(2),m.rank); var A=f.isP?'You':f.name, txt=[];
      m.fx.forEach(function(e){
        if(e.k==='d'){var r=dealDamage(c,f,o,e.p,e.s);txt.push(r.dodged?'dodged':r.dmg+(r.crit?' crit':''));}
        else if(e.k==='h'){var h=Math.round(f.maxhp*e.v/100);f.hp=Math.min(f.maxhp,f.hp+h);txt.push('heals '+h);}
        else if(e.k==='s'){var sv=Math.round(Math.min(e.v,f.maxhp*0.9));f.shield+=sv;f.shT=Math.max(f.shT,e.t||2);txt.push('+'+sv+' shield');}
        else if(e.k==='b'){var kind=/speed|perception/.test(e.st)?'dodge':/stamina|willpower/.test(e.st)?'def':'atk',bt=m.cat==='buf'?Math.max(e.t||3,3):(e.t||2);
          if(kind==='dodge'){var dv=Math.min(22,e.v/3);f.dodge+=dv;f.mods.push({k:'dodgeTmp',v:dv,t:bt,n:m.name});}else addMod(f,kind,Math.min(75,e.v),bt,m.name);txt.push('buff '+e.st+' ('+bt+'t)');}
        else if(e.k==='x'){dbvDebuff(c,f,o,m,e,txt);}
        else if(e.k==='t'){applyStatus(c,f,o,e);}
        else if(e.k==='v'&&!hasKG('kg_eternal_mangekyo_sharingan')){f.strain=Math.min(120,f.strain+e.v);}
      });
      if(m.cat==='def'){f.guard=Math.max(f.guard>1?0.6:f.guard,GUARD_BY_RANK[m.rank]||0.5);txt.push('blocks '+Math.round(f.guard*100)+'% of the next hit');}
      if(m.cat==='hea'){var cg=Math.round(f.maxch*0.08);f.ch=Math.min(f.maxch,f.ch+cg);txt.push('+'+cg+' chakra');}
      c.log.push((CAT_ICON[m.cat]||'💥')+' '+A+' use'+(f.isP?'':'s')+' '+m.name+(txt.length?' — '+txt.join(', '):'')+'.');
      if(f.isP&&hasKG('kg_sharingan'))addMastery('kg_sharingan',1);
      return;}
  }
  return _p2fDo2(c,f,o,act);
};
/* total attack ceiling 1.8x -> 2.1x for scaled buffs (Tenseigan buffs: 2.3x, handled above) */
var _p2fDeal2=dealDamage;
dealDamage=function(c,att,def,power,scale,noDodge){
  if(tensBuffOn(att))return _p2fDeal2(c,att,def,power,scale,noDodge);
  var s0=modSum(att,'atk'); if(s0<=80)return _p2fDeal2(c,att,def,power,scale,noDodge);
  var base=clamp(1+s0/100,0.4,1.8),want=clamp(1+s0/100,0.4,2.1);
  return _p2fDeal2(c,att,def,power*want/base,scale,noDodge);
};
combatAPI.buffs={mult:BUFF_MULT,turns:BUFF_TURNS,topUp:buffTopUp};

/* ---------- v0.2.27: stronger clan abilities (Tiku: "Buff clan abilities more") ----------
   Applied after the p2f buff scaling. Technique data is not changed: enemies pick clan jutsu from the shared technique pool, so the boost
   goes only on the player's own copies of clan jutsu in combat (playerFighter), and the combat buttons show the boosted numbers.
   - every clan-exclusive technique (not open to the Library, not clanless, not a Mangekyō technique): damage x1.4, healing x1.4,
     shields x1.4, self-buffs x1.25 (the p2f caps still apply: buff 75, dodge +22%, attack ceiling 2.1x, shield 90% of max HP),
     status effects (bind, burn, poison, chakra block...) chance x1.25, capped at 95%;
   - bloodline combat bonuses (KGB: Byakugan crit, Shikotsumyaku attack, Ice, Lava, Sand shield, dodge bloodlines...) x1.4, and the Mangekyō /
     Eternal Mangekyō attack bonuses 0.08 / 0.07 -> 0.11 / 0.10;
   - clan passive stat nodes x1.4 (clanless passives unchanged); old saves get the difference once (S.v227Clan).
   Clan birth stat bonuses are unchanged. */
var CLAN_DMG=1.4, CLAN_BUFF=1.25, CLAN_STATUS=1.25, CLAN_KG=1.4, CLAN_PASSIVE=1.4;
var CLAN_TECH={};
(function(){
  D.clans.forEach(function(c){if(c.id==='clanless')return;(c.nodes||[]).forEach(function(n){if(n.type==='passive'||(n.branch||'').indexOf('mangekyo')===0)return;
    (n.technique_ids||[]).forEach(function(t){var T=D.techs[t];if(T&&!T.o&&T.t!=='mangekyo')CLAN_TECH[t]=c.id;});});});
  var r1=function(v){return Math.round(v*10)/10;};
  Object.keys(KGB).forEach(function(k){var b=KGB[k];['atk','dodge','crit','regen','hp','sand'].forEach(function(x){if(b[x])b[x]=r1(b[x]*CLAN_KG*1000)/1000;});});
  D.clans.forEach(function(c){if(c.id==='clanless')return;(c.nodes||[]).forEach(function(n){if(n.type!=='passive')return;
    (n.effects||[]).forEach(function(e){if(e.kind==='stat'&&typeof e.value==='number'){e.cv0=e.value;e.value=Math.max(e.value,Math.round(e.value*CLAN_PASSIVE));}});});});
})();
var _v227PF=playerFighter;
function clanScaleFx(fx){var r1=function(v){return Math.round(v*10)/10;};return (fx||[]).map(function(e){var c={},k;for(k in e)c[k]=e[k];
  if(c.k==='d'&&typeof c.p==='number')c.p=Math.round(c.p*CLAN_DMG);
  else if((c.k==='h'||c.k==='s')&&typeof c.v==='number')c.v=Math.round(c.v*CLAN_DMG);
  else if(c.k==='b'&&typeof c.v==='number')c.v=r1(c.v*CLAN_BUFF);
  else if(c.k==='t'&&typeof c.c==='number')c.c=Math.min(0.95,r1(c.c*CLAN_STATUS*100)/100);
  return c;});}
playerFighter=function(){var f=_v227PF.apply(this,arguments);
  (f.moves||[]).forEach(function(m){if(m&&m.tid&&CLAN_TECH[m.tid]&&!m.clanBuff){m.fx=clanScaleFx(m.fx);m.clanBuff=1;}});
  if(S&&hasKG('kg_mangekyo_sharingan'))f.kgAtk+=0.03; if(S&&hasKG('kg_eternal_mangekyo_sharingan'))f.kgAtk+=0.03; // 0.08 -> 0.11, 0.07 -> 0.10
  return f;};
function clanPassiveTopUp(s){ // old saves: clan passive stat nodes already learned gave the v0.2.26 value; add the difference once
  if(!s||s.v227Clan||!s.learned)return false; var add=0;
  Object.keys(s.learned).forEach(function(id){if(!s.learned[id])return;var n=buffPassiveNode(id);if(!n||n.type!=='passive')return;
    (n.effects||[]).forEach(function(e){if(e.kind==='stat'&&e.cv0!=null&&s.stats&&s.stats[e.stat]!=null){var d=e.value-e.cv0;s.stats[e.stat]=clamp(s.stats[e.stat]+d,0,100);add+=d;}});});
  s.v227Clan=1; return add>0;
}
var _v227Render=render;
render=function(){if(S)clanPassiveTopUp(S);return _v227Render.apply(this,arguments);};
var _v227PF2=playerFighter;
playerFighter=function(){if(S)clanPassiveTopUp(S);return _v227PF2.apply(this,arguments);};
combatAPI.clanBuff={dmg:CLAN_DMG,buff:CLAN_BUFF,status:CLAN_STATUS,kg:CLAN_KG,passive:CLAN_PASSIVE,techs:CLAN_TECH,topUp:clanPassiveTopUp};
combatAPI.playerFighter=playerFighter; // v0.2.27: expose the wrapped player fighter

/* ---------- dbv: working debuffs + enemy vulnerabilities ----------
   Debuffs (t effects, x effects): every status now has a real effect that ticks, shows as a chip, expires and cannot stack:
   burn/poison/bleed = damage over time (one of each, refresh); stun/paralysis/freeze/bind/trance = lose 1-2 turns (also on YOU);
   confused = 40% to fumble the turn; blind = 35% of attacks miss; sealed = no jutsu; chakra-blocked = drains chakra and stops regen;
   slow / off-balance = less evasion; chakra_reserve/chakra_control debuffs drain chakra. A control effect is followed by a short immunity.
   Vulnerabilities: nature cycle Fire>Wind>Lightning>Earth>Water>Fire (x1.4 weak, x0.7 resisted, x0.85 same), some kekkei genkai,
   a small archetype triangle (ninjutsu>taijutsu>genjutsu>ninjutsu), and x1.25-1.9 on a stunned / paralysed / trapped target (cannot dodge).
   The product is capped at x2.2 (x1.6 against you). Natures are discovered after the first hit or at once with Byakugan / Sharingan / Rinnegan / sensory jutsu. */
var EL_LIST=['fire','water','wind','earth','lightning'],EL_BEATS={fire:'wind',wind:'lightning',lightning:'earth',earth:'water',water:'fire'};
var EL_NAME={fire:'Fire',water:'Water',wind:'Wind',earth:'Earth',lightning:'Lightning'},EL_ICON={fire:'🔥',water:'💧',wind:'🌪️',earth:'🪨',lightning:'⚡'};
var EL_RE=[['fire',/\b(fire|flame|blaze|ember|inferno|phoenix|scorch)/i],['water',/\b(water|wave|torrent|tide|drown)/i],['wind',/\b(wind|gale|vacuum|cyclone|tornado|tempest)/i],['earth',/\b(earth|mud|boulder|quake|stone|rock)/i],['lightning',/\b(lightning|chidori|raikiri|thunder|raiton|electric|bolt)/i]];
var KG_VULN={kg_ice_release:{w:['fire'],r:['water'],why:'Ice Release'},kg_sand_release:{w:['water'],why:'Sand Release'},kg_hydrification:{w:['lightning'],r:['water'],why:'Hydrification'},kg_lava_release:{r:['fire'],why:'Lava Release'},kg_boil_release:{w:['wind'],why:'Boil Release'}};
var ARCH_BEATS={ninjutsu:'taijutsu',taijutsu:'genjutsu',genjutsu:'ninjutsu'};
function beatenBy(el){var r=null;Object.keys(EL_BEATS).forEach(function(k){if(EL_BEATS[k]===el)r=k;});return r;}
function techEl(T){
  if(!T||T.t==='mangekyo'||T.t==='dojutsu')return null;
  if(EL_LIST.indexOf(T.na)>=0)return T.na;
  var n=T.n||'',m=/(fire|water|wind|earth|lightning) release/i.exec(n); if(m)return m[1].toLowerCase();
  for(var i=0;i<EL_RE.length;i++)if(EL_RE[i][1].test(n))return EL_RE[i][0];
  return null;
}
function playerNat(){
  var L=[]; try{if(window.P2G_NAT&&S&&S.nat)L=window.P2G_NAT.list(S);}catch(err){}
  L=(L||[]).filter(function(e){return EL_LIST.indexOf(e)>=0;});
  if(S&&EL_LIST.indexOf(S.nature)>=0){L=L.filter(function(e){return e!==S.nature;});L.unshift(S.nature);}
  return L;
}
function archOf(st){var b='ninjutsu';['taijutsu','genjutsu'].forEach(function(k){if((st[k]||0)>(st[b]||0))b=k;});return b;}
function dbvEnemy(f,en,rk){
  var nat=[];
  if(Array.isArray(en.nat))nat=en.nat.filter(function(e){return EL_LIST.indexOf(e)>=0;}).slice(0,2);
  else{
    f.moves.forEach(function(m){if(m.el&&nat.indexOf(m.el)<0)nat.push(m.el);}); nat=nat.slice(0,2);
    if(!nat.length){if(R()<0.5)nat=[pickA(EL_LIST)];}
    else if(nat.length===1&&(rk==='A'||rk==='S')&&R()<0.3){nat.push(pickA(EL_LIST.filter(function(x){return x!==nat[0];})));}
  }
  f.nat=nat; f.arch=archOf(f.st);
}
function kgVuln(def){var w=[],r=[],why='';if(def.isP)return null;(def.kgs||[]).forEach(function(k){var v=KG_VULN[k];if(!v)return;(v.w||[]).forEach(function(e){w.push(e);});(v.r||[]).forEach(function(e){r.push(e);});why=why||v.why;});return w.length||r.length?{w:w,r:r,why:why}:null;}
function natMult(el,def){
  var r={m:1}; if(!el)return r;
  var nat=def.nat||[];
  if(nat.length){
    var pn=nat[0];
    if(EL_BEATS[el]===pn)r={m:def.isP?1.25:1.4,weak:1,why:EL_NAME[pn]+' nature'};
    else for(var i=0;i<nat.length;i++){var n=nat[i];if(n===el){r={m:0.85,res:1,why:EL_NAME[n]+' nature'};break;}if(EL_BEATS[n]===el){r={m:0.7,res:1,why:EL_NAME[n]+' nature'};break;}}
  }
  var kv=kgVuln(def);
  if(kv){if(kv.w.indexOf(el)>=0&&!r.weak)r={m:1.3,weak:1,why:kv.why};else if(kv.r.indexOf(el)>=0&&!r.weak&&!r.res)r={m:0.75,res:1,why:kv.why};}
  return r;
}
function archMult(scale,def){if(def.isP||!def.arch)return 1;if(ARCH_BEATS[scale]===def.arch)return 1.12;if(ARCH_BEATS[def.arch]===scale)return 0.92;return 1;}
function weakList(f){var w=[];if(f.nat&&f.nat.length){var b=beatenBy(f.nat[0]);if(b)w.push(b);}var kv=kgVuln(f);if(kv)kv.w.forEach(function(e){if(w.indexOf(e)<0)w.push(e);});return w;}
function natLine(f){
  var p=[]; if(f.nat&&f.nat.length)p.push(f.nat.map(function(e){return EL_NAME[e];}).join('/')+' nature');else p.push('no clear nature');
  var w=weakList(f); p.push(w.length?'weak to '+w.map(function(e){return EL_NAME[e];}).join(', '):'no elemental weakness');
  if(f.arch){var wk=null;Object.keys(ARCH_BEATS).forEach(function(k){if(ARCH_BEATS[k]===f.arch)wk=k;});p.push(f.arch+' fighter (weak to '+wk+')');}
  return p.join(' · ');
}
function eyeSight(p){
  var k=p.kgs||[];
  if(k.indexOf('kg_byakugan')>=0||k.indexOf('kg_tenseigan')>=0)return 'Your Byakugan';
  if(k.indexOf('kg_rinnegan')>=0)return 'Your Rinnegan';
  if(p.sharingan)return 'Your Sharingan';
  if((p.moves||[]).some(function(m){var T=D.techs[m.tid];return T&&T.t==='sensory';}))return 'Your sensory jutsu';
  return null;
}
function dbvStart(c){var w=eyeSight(c.p); if(w&&!c.e.rev){c.e.rev=true;c.log.push('👁️ '+w+' reads '+c.e.name+': '+natLine(c.e)+'.');}}
function foeChips(f){
  if(!f.rev)return '<span class="chip">❔ nature unknown</span>';
  var w=weakList(f),h='<span class="chip d">'+(f.nat&&f.nat.length?f.nat.map(function(e){return EL_ICON[e]+' '+EL_NAME[e];}).join(' / '):'no nature')+'</span>';
  if(w.length)h+='<span class="chip ok">🎯 Weak to '+w.map(function(e){return EL_NAME[e];}).join(', ')+'</span>';
  return h;
}
function dbvNotes(c,att,def,res,el,nm,ex,tm){
  res.mult=Math.round(tm*100)/100; if(nm.weak)res.weak=nm.why; if(nm.res)res.res=nm.why; if(ex>1)res.expo=Math.round(ex*100)/100;
  if(!def.isP&&(nm.weak||nm.res||ex>1))def.flash=1;
  var out=c.dbvN||c.log,add=function(m){if(out.indexOf(m)<0)out.push(m);};
  if(nm.weak)add(def.isP?'🎯 You are weak to '+EL_NAME[el]+'! (×'+nm.m+')':'🎯 Weak to '+EL_NAME[el]+'! '+def.name+' ('+nm.why+') takes ×'+nm.m+' damage.');
  else if(nm.res)add('🛡 '+(def.isP?'You resist':def.name+' resists')+' '+EL_NAME[el]+' (×'+nm.m+').');
  if(ex>1)add('💥 Exploit! '+(def.isP?'You are':def.name+' is')+' '+(stsLabel(def)||'helpless')+' — ×'+Math.round(ex*100)/100+' damage.');
  if(att.isP&&!def.isP&&!def.rev){def.rev=true;if(!nm.weak)add('👁️ You read '+def.name+': '+natLine(def)+'.');}
}
/* statuses */
var STS={
  burn:{ic:'🔥',lab:'burning',k:'dot',dot:0.04},poison:{ic:'☠️',lab:'poisoned',k:'dot',dot:0.035,atk:-10},bleed:{ic:'🩸',lab:'bleeding',k:'dot',dot:0.04},
  stun:{ic:'💫',lab:'stunned',k:'ctl',expo:1.7},para:{ic:'⚡',lab:'paralysed',k:'ctl',expo:1.9},frozen:{ic:'🧊',lab:'frozen',k:'ctl',expo:1.7},bound:{ic:'⛓️',lab:'bound',k:'ctl',expo:1.5},
  trance:{ic:'🌀',lab:'in a genjutsu trance',k:'ctl',expo:1.6,gen:1},confuse:{ic:'😵',lab:'confused',k:'fum',expo:1.25,gen:1},blind:{ic:'🕶️',lab:'blinded',k:'blind',expo:1.15},
  seal:{ic:'🔒',lab:'jutsu-sealed',k:'seal'},drain:{ic:'🔋',lab:'chakra-blocked',k:'drain'},slow:{ic:'🐌',lab:'slowed',k:'slow'},stagger:{ic:'💢',lab:'off-balance',k:'stag'}};
var STS_ALIAS={burning:'burn',poisoned:'poison',bleeding:'bleed',stunned:'stun',paralysed:'para',frozen:'frozen',bound:'bound',sunk:'bound',buried:'bound',
  hypnotised:'trance',charmed:'trance',possessed:'trance',confused:'confuse',blinded:'blind',sealed:'seal',chakra_blocked:'drain',slowed:'slow',
  staggered:'stagger',knocked_back:'stagger',swept:'stagger',surprised:'stagger',shocked:'stagger',crushed:'stagger'};
function stsId(name){
  var n=String(name||'weakened').toLowerCase(); if(STS_ALIAS[n])return STS_ALIAS[n];
  if(/stun|paraly|frozen|sleep|restrain|petrif|trap|bind|bound/.test(n))return 'stun';
  if(/hypno|charm|possess|genjutsu/.test(n))return 'trance'; if(/confus/.test(n))return 'confuse'; if(/blind/.test(n))return 'blind'; if(/seal/.test(n))return 'seal';
  if(/burn|scald|melt|decay|corrod/.test(n))return 'burn'; if(/poison/.test(n))return 'poison'; if(/bleed|bruis|drown/.test(n))return 'bleed'; if(/slow/.test(n))return 'slow';
  return 'stagger';
}
function hasSts(f,k){return (f.sts||[]).some(function(s){return s.k===k;});}
function stsLabel(f){var l='';(f.sts||[]).forEach(function(s){if(!l&&s.expo>1)l=s.lab;});return l||(f.skip>0?'stunned':'');}
function expoOf(f){var m=1;(f.sts||[]).forEach(function(s){if(s.expo>m)m=s.expo;});if(m===1&&f.skip>0)m=1.5;if(m>1&&f.isP)m=1+(m-1)*0.5;return m;}
function addSts(f,s){f.sts=f.sts||[];for(var i=0;i<f.sts.length;i++)if(f.sts[i].id===s.id){f.sts[i].t=Math.max(f.sts[i].t,s.t);return;}f.sts.push(s);if(f.sts.length>4)f.sts.shift();}
function setMod(f,k,v,t,n,lab){ // one debuff per source and kind: recasting refreshes instead of stacking
  for(var i=0;i<f.mods.length;i++){var m=f.mods[i];if(m.k===k&&m.n===n&&((m.v<0)===(v<0))){if(Math.abs(v)>Math.abs(m.v))m.v=v;m.t=Math.max(m.t,t);return m;}}
  var nm={k:k,v:v,t:t,n:n||''};if(lab)nm.lab=lab;f.mods.push(nm);return nm;
}
function who(f){return f.isP?'You':f.name;} function isAre(f){return f.isP?'are':'is';}
function dbvStatus(c,att,def,fx){
  if(def.phasedHit||def.phaseHold){def.heldStatus=true;return;} // p2e: a phased hit (Void Slip / Kamui) passes through with its status too
  var id=stsId(fx.s),info=STS[id],dur=clamp(fx.t||2,1,5),isCtl=info.k==='ctl'||info.k==='fum';
  var p=(fx.c||0.3)*(0.8+att.st.genjutsu/250)*(1-clamp(def.st.willpower,0,100)/320);
  if(info.gen&&(def.sharingan||(def.kgs||[]).indexOf('kg_sharingan')>=0))p*=0.5; // Sharingan users see through genjutsu
  if(def.isP&&!att.isP)p*=0.85; // enemies are a little less likely to land control on you than the reverse
  p=Math.min(p,0.85);
  if(R()>=p){if(isCtl||def.isP)c.log.push('🛡 '+(def.isP?'You resist':def.name+' resists')+' being '+info.lab+'.');return;}
  if(isCtl&&(def.skip>0||(def.ctlImm||0)>0||(info.k==='ctl'&&hasSts(def,'ctl')))){c.log.push('🛡 '+(def.isP?'You shake':def.name+' shakes')+' off the '+info.lab.replace(/^in a /,'')+' effect.');return;}
  var A=who(def),V=isAre(def);
  if(info.k==='dot'){
    var pct=clamp(info.dot*(1+0.15*(dur-2)),0.03,0.07)*ampSage154(att),d=null;
    def.dots.forEach(function(x){if(x.id===id)d=x;});
    if(d){d.t=Math.max(d.t,dur);d.pct=Math.max(d.pct,pct);}
    else{if(def.dots.length>=3)def.dots.shift();def.dots.push({id:id,pct:pct,t:dur,ic:info.ic,lab:info.lab});}
    if(info.atk)setMod(def,'atk',info.atk,dur+1,'Poison','☠️ weakened');
    c.log.push(info.ic+' '+A+' '+V+' '+info.lab+' ('+dur+' turns).');
  }
  else if(info.k==='ctl'){
    var sk=dur>=4?2:1; def.skip=Math.max(def.skip,sk);
    addSts(def,{id:id,k:'ctl',ic:info.ic,lab:info.lab,t:sk+1,expo:info.expo}); def.ctlImm=sk+3;
    c.log.push(info.ic+' '+A+' '+V+' '+info.lab+' and lose'+(def.isP?'':'s')+' '+(sk>1?sk+' turns':'a turn')+'!'+(def.isP?'':' Exposed: ×'+info.expo+' damage.'));
  }
  else if(info.k==='fum'){addSts(def,{id:id,k:'fum',ic:info.ic,lab:info.lab,t:dur+1,expo:info.expo});def.ctlImm=dur+2;c.log.push(info.ic+' '+A+' '+V+' '+info.lab+' ('+dur+' turns): 40% to lose each turn.');}
  else if(info.k==='blind'){addSts(def,{id:id,k:'blind',ic:info.ic,lab:info.lab,t:dur+1,expo:info.expo});c.log.push(info.ic+' '+A+' '+V+' '+info.lab+': attacks miss 35% of the time.');}
  else if(info.k==='seal'){addSts(def,{id:id,k:'seal',ic:info.ic,lab:info.lab,t:dur+1});c.log.push(info.ic+' '+(def.isP?'Your jutsu are':def.name+'\'s jutsu are')+' sealed for '+dur+' turns.');}
  else if(info.k==='drain'){var dr=Math.round(def.maxch*0.25);def.ch=Math.max(0,def.ch-dr);addSts(def,{id:id,k:'drain',ic:info.ic,lab:info.lab,t:dur+1});c.log.push(info.ic+' '+A+' lose'+(def.isP?'':'s')+' '+dr+' chakra and cannot recover it for '+dur+' turns.');}
  else if(info.k==='slow'){setMod(def,'dodge',-25,dur+1,'Slowed','🐌 slowed −25% evade');c.log.push(info.ic+' '+A+' '+V+' slowed (−25% evade, '+dur+' turns).');}
  else{setMod(def,'dodge',-25,dur+1,'Off-balance','💢 off-balance −25% evade');setMod(def,'atk',-10,dur+1,'Off-balance','💢 −10% attack');c.log.push(info.ic+' '+A+' '+V+' knocked off balance ('+dur+' turns).');}
}
function dbvDebuff(c,f,o,m,e,txt){ // x effects: stat debuffs, one per source, floored in total
  var xt=m.cat==='deb'?Math.max(e.t||3,3):(e.t||2),v=Math.min(40,e.v);
  if(/chakra_reserve|chakra_control/.test(e.st)){var dr=Math.round(o.maxch*Math.min(35,e.v)/100);o.ch=Math.max(0,o.ch-dr);txt.push('drains '+dr+' chakra');return;}
  var kind=/stamina|willpower/.test(e.st)?'def':/speed|perception/.test(e.st)?'dodge':'atk';
  setMod(o,kind,-v,xt,m.name);txt.push('debuff '+e.st+' ('+xt+'t)');
}
function dbvPickDeb(list,o){
  if(!list.length)return null; var ctl=list.filter(function(x){return x.move.fx.some(function(e){return e.k==='t'&&/ctl|fum/.test(STS[stsId(e.s)].k);});});
  if(ctl.length&&!hasSts(o,'ctl')&&!(o.ctlImm>0)&&o.skip<=0)return ctl[0]; return list[0];
}
function cannotAct(c,f){
  if(f.skip>0){f.skip--;c.log.push('💤 '+who(f)+' '+isAre(f)+' '+(stsLabel(f)||'stunned')+' and cannot act.');return true;}
  if(hasSts(f,'fum')&&R()<0.4){c.log.push('😵 '+who(f)+' stumble'+(f.isP?'':'s')+' through the illusion and lose'+(f.isP?'':'s')+' the turn.');return true;}
  return false;
}
function dbvTick(c,f){
  f.sts=(f.sts||[]).filter(function(s){s.t--;if(s.t<=0){c.log.push('✨ '+who(f)+' '+isAre(f)+' no longer '+s.lab+'.');return false;}return true;});
  if(f.ctlImm>0)f.ctlImm--;
}
/* outermost action wrapper: element of the jutsu, vulnerability notes after the action line, sealed fighters fall back to a basic attack */
var _dbvDo=doAction;
doAction=function(c,f,o,act){
  if(hasSts(f,'seal')&&act.indexOf('t:')===0)act='basic';
  var mv=act.indexOf('t:')===0?f.moves.filter(function(x){return x.id===act;})[0]:null;
  f.curEl=mv?mv.el||null:null; c.dbvN=[];
  var r=_dbvDo(c,f,o,act);
  f.curEl=null; (c.dbvN||[]).forEach(function(l){c.log.push(l);}); c.dbvN=null;
  return r;
};
combatAPI.dbv={techEl:techEl,natMult:natMult,expoOf:expoOf,beatenBy:beatenBy,STS:STS,stsId:stsId,applyStatus:applyStatus,endTurn:endTurn,dealDamage:function(){return dealDamage.apply(null,arguments);},weakList:weakList,natLine:natLine,sideHTML:sideHTML,cannotAct:cannotAct,setMod:setMod,modSum:modSum};
