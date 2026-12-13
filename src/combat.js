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
  var t=D.techs[id]; if(!t)return null;
  var fx=funcFx(t.e)?t.e:(t.e||[]).filter(function(e){return e.k!=='v';}).concat(fallbackFx(t)); if(!(t.e||[]).length&&!fx.length)return null;
  if(!funcFx(t.e)&&(t.e||[]).some(function(e){return e.k==='v';}))fx=fx.concat((t.e||[]).filter(function(e){return e.k==='v';}));
  return {id:'t:'+id,tid:id,name:t.n,rank:t.r,cat:t.g||'off',cost:t.c!=null?t.c:CC_DEF[t.r],cd:t.cd!=null?t.cd:CD_DEF[t.r],fx:fx,desc:t.d};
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
  var f={name:o.name,lv:o.lv,st:o.st,isP:!!o.isP,moves:o.moves||[],cds:{},shield:0,shT:0,mods:[],dots:[],skip:0,guard:0,fore:false,
    kgAtk:(o.b.atk||0)+(o.dmgBonus||0),dodge:(o.b.dodge||0)+(o.sh||0),crit:o.b.crit||0,regen:o.b.regen||0,sand:o.b.sand||0,strain:o.strain||0,eyes:o.eyes||[],sharingan:o.sharingan||0,kgs:o.kgs||[]};
  var hpm=(1+(o.b.hp||0))*(o.hpMult||1);
  f.maxhp=Math.round(hpFor(o.lv,o.st.stamina)*hpm); f.hp=Math.round(f.maxhp*(o.hpFrac==null?1:o.hpFrac));
  f.maxch=chFor(o.lv,o.st.chakra_reserve); f.ch=f.maxch; f.speed=o.st.speed+(o.st.perception||0)*0.3; f.start=f.hp;
  return f;
}
function playerFighter(){
  var ids=Object.keys(S.kg), b=kgBonus(ids,{}); if(hasKG('kg_mangekyo_sharingan'))b.atk=(b.atk||0)+0.08; if(hasKG('kg_eternal_mangekyo_sharingan'))b.atk=(b.atk||0)+0.07;
  var seen={},moves=[],hpMult=1;
  Object.keys(S.learned).forEach(function(nid){var n=findNode(nid);if(!n)return;
    (n.effects||[]).forEach(function(e){var m=/\+(\d+)% max HP/.exec(e.text||'');if(m)hpMult+=(+m[1])/100;});
    (n.technique_ids||[]).forEach(function(t){if(seen[t])return;seen[t]=1;var mv=mkMove(t);if(mv)moves.push(mv);});});
  var eyes=[]; if(S.mk&&!S.blind){var uq=MKU.eyes();if(uq)eyes.push(uq);var pr=PAIR[S.mk.pair];pr.eyes.forEach(function(e,i){eyes.push({id:'eye:'+i,name:e.ability,eye:e,m:function(){return S.mk.m[i];},side:i});});
    if(S.mk.inh){var ip=PAIR[S.mk.inh.pair],ie=ip.eyes.filter(function(e){return e.ability===S.mk.inh.ability;})[0];if(ie)eyes.push({id:'eye:inh',name:ie.ability,eye:ie,m:function(){return S.mk.inh.m;},side:0,inh:true});}}
  var sh=hasKG('kg_sharingan')&&!S.blind?(2+2*Math.min(3,kgStage('kg_sharingan'))):0;
  var f=newFighter({name:S.name,lv:S.level,st:S.stats,isP:true,moves:moves,b:b,hpMult:hpMult,hpFrac:0.3+0.7*S.health/100,strain:S.strain,eyes:eyes,sharingan:hasKG('kg_sharingan')&&!S.blind?1+Math.min(3,kgStage('kg_sharingan')):0,sh:sh,kgs:ids});
  if(f.sand){f.shield=Math.round(f.maxhp*f.sand);f.shT=3;}
  var iv=inv(),gw=iv.gear||{};
  if(gw.weapon)f.kgAtk+=gw.weapon.v/100; if(gw.armor){var ah=Math.round(f.maxhp*gw.armor.v/100);f.maxhp+=ah;f.hp+=ah;} if(gw.charm)f.dodge+=gw.charm.v;
  (iv.buffs||[]).forEach(function(b){if(b.f>0)f.mods.push({k:b.k,v:b.v,t:99,n:b.n,fight:1});});
  return f;
}
function avgStat(){var t=0;STATS.forEach(function(k){t+=S.stats[k];});return t/STATS.length;}
function genEnemy(rk){
  // v0.2.4: enemies scale from YOU so C/B stay winnable. v0.2.9: A/S are closer in level and hit harder.
  var off={D:-3,C:-2,B:-2,A:0,S:-2}[rk], lv=Math.max(1,S.level+off+ri(-2,2)), base=Math.min(TIER_STAT[rk]-6,Math.round(S.stats?avgStat()-4:TIER_STAT[rk]-6)+ri(-3,3));
  var tough=R()<0.1; if(tough){lv+=ri(3,6);base+=4;}
  return {name:(tough?'Tough ':'')+pickA(ENEMY_NAMES[rk]),tough:tough,lv:lv,tier:rk,stats:null,base:base,techs:null,dmgBonus:{D:-0.3,C:-0.3,B:-0.35,A:-0.10,S:-0.43}[rk]};
}
function enemyFighter(en){
  var st={}; STATS.forEach(function(k){st[k]=clamp(Math.round((en.base||40)+ri(-5,5)+(en.statBias&&en.statBias[k]||0)),5,100);});
  if(en.stats)STATS.forEach(function(k){if(en.stats[k]!=null)st[k]=en.stats[k];});
  var rk=rankOfLevel(en.lv); if(en.tier&&'DCBAS'.indexOf(en.tier)<'DCBAS'.indexOf(rk))rk=en.tier; var ids=(en.techs||[]).filter(function(t){return D.techs[t];});
  if(!ids.length){var lo=techPool('DCBAS'.charAt(Math.max(0,'DCBAS'.indexOf(rk)-1))),hi=techPool(rk);if(hi.length)ids.push(pickA(hi));for(var i=0;i<2&&lo.length;i++)ids.push(pickA(lo));}
  if(!(en.techs||[]).length){var sp=supPool(rk);if(sp.length&&R()<0.7)ids.push(pickA(sp));}
  var moves=[],seen={};ids.forEach(function(t){if(seen[t])return;seen[t]=1;var m=mkMove(t);if(m)moves.push(m);});
  var f=newFighter({name:en.name,lv:en.lv,st:st,b:kgBonus(en.kg||[],{}),moves:moves,kgs:en.kg||[],dmgBonus:en.dmgBonus||0});
  if(en.mku&&en.mku.length)f.mku=en.mku.slice(); // p2e: canon Mangekyō owners fight with their canon powers
  return f;
}
function newCombat(spec){
  var p=playerFighter(), e=enemyFighter(spec.enemy);
  var c={p:p,e:e,turn:0,over:false,res:null,log:['⚔️ '+spec.title],spec:spec,lethal:!!spec.lethal,spar:!!spec.spar,maxTurns:60,notes:[]};
  return c;
}
function modSum(f,kind){var v=0;f.mods.forEach(function(m){if(m.k===kind)v+=m.v;});return v;}
function dealDamage(c,att,def,power,scale,noDodge){
  if(def.refl&&def!==att&&!def.reflBusy){def.reflBusy=1;var rb=dealDamage(c,att,def,power,scale,noDodge);def.reflBusy=0;if(!rb.dodged){var back=Math.round(rb.dmg*def.refl);if(back>0){att.hp=Math.max(0,att.hp-back);c.log.push('🪞 '+def.name+'\'s Mirror Break throws '+back+' damage back at '+att.name+'.');}}return rb;}
  if(def.phase>0){def.phase=0;def.phasedHit=true;return {dmg:0,dodged:true,phased:true};} // p2e: Kamui / Void Slip: the hit passes through
  var stat=att.st[scale]!=null?att.st[scale]:att.st.ninjutsu;
  var dmg=power*(0.6+stat/100*0.8)*clamp(1+modSum(att,'atk')/100,0.4,1.8)*(1+att.kgAtk)*(0.9+R()*0.2);
  var dp=def.dodge+modSum(def,'dodge')+(def.speed-att.speed)*0.4+5; if(def.fore){dp=85;} dp=clamp(dp,2,def.fore?85:50);
  if(!noDodge&&R()*100<dp){def.fore=false;return {dmg:0,dodged:true};}
  def.fore=false;
  var crit=R()<att.crit; if(crit)dmg*=1.5;
  var mit=1-Math.min(0.45,def.st.stamina/250)-Math.min(0.3,modSum(def,'def')/100); dmg*=clamp(mit,0.3,1);
  if(def.guard)dmg*=(1-(def.guard>1?0.6:def.guard));
  if(c.spar&&!att.isP)dmg*=0.5;
  dmg=Math.max(1,Math.round(dmg));
  var abs=0; if(def.shield>0){abs=Math.min(def.shield,dmg);def.shield-=abs;dmg-=abs;}
  def.hp=Math.max(0,def.hp-dmg);
  return {dmg:dmg,abs:abs,crit:crit};
}
function addMod(f,k,v,t,n){f.mods.push({k:k,v:v,t:t,n:n||''});}
function applyStatus(c,att,def,fx){
  if(def.phasedHit||def.phaseHold){def.heldStatus=true;return;} // p2e: a phased hit (Void Slip / Kamui) passes through with its status too
  var p=(fx.c||0.3)*(0.8+att.st.genjutsu/250); if(R()>=p)return;
  var nm=String(fx.s||'weakened'), t=fx.t||2;
  if(/stun|paraly|hypno|bound|bind|frozen|sleep|restrain|petrif|trap|sealed|confus|blind/i.test(nm)){def.skip=Math.max(def.skip,1);c.log.push('🌀 '+def.name+' is '+nm+' and loses a turn!');}
  else if(/burn|bleed|poison|corrod|scald|melt|decay|drown|shock|bruis/i.test(nm)){def.dots.push({pct:0.04,t:t});c.log.push('🔥 '+def.name+' is '+nm+'.');}
  else{addMod(def,'atk',-15,t);c.log.push('💫 '+def.name+' is weakened ('+nm+').');}
}
function estPower(f,m){var s=0;(m.fx||[]).forEach(function(e){if(e.k==='d')s+=e.p*(0.6+(f.st[e.s]||f.st.ninjutsu)/100*0.8);else if(e.k==='h')s+=f.maxhp*e.v/100*0.7;else if(e.k==='s')s+=Math.min(e.v,f.maxhp)*0.4;else s+=basePow(f.lv)*0.3;});return s;}
function moveReady(f,m){return f.ch>=m.cost&&!(f.cds[m.id]>0);}
function legal(c,f){
  var o=[{id:'basic',label:'Basic Attack',cost:0,cat:'off'},{id:'guard',label:'Guard',cost:0,cat:'def'},{id:'charge',label:'Chakra Charge',cost:0,cat:'buf'},{id:'flee',label:'Flee',cost:0,cat:'flee'}];
  f.moves.forEach(function(m){if(moveReady(f,m))o.push({id:m.id,label:m.name,cost:m.cost,move:m,cat:m.cat});});
  if(f.isP){
    if(f.sharingan&&!f.fore&&f.ch>=Math.round(f.maxch*0.04)&&!S.blind)o.push({id:'fore',label:'Sharingan Foresight',cost:Math.round(f.maxch*0.04),cat:'buf'});
    f.eyes.forEach(function(ey){var st=eyeStage(ey),sg=ey.eye.stages[st];if(!sg||S.blind||(f.strain>=100&&!hasKG('kg_eternal_mangekyo_sharingan')))return;if(f.ch>=sg.cc&&!(f.cds[ey.id]>0))o.push({id:ey.id,label:ey.name+' ('+sg.name+')',cost:sg.cc,eye:ey,sg:sg,cat:'eye'});});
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
    c.log.push(r.phased?(A+' strike'+(f.isP?'':'s')+' but it passes straight through '+(f.isP?o.name:'you')+'.'):r.dodged?(A+' strike'+(f.isP?'':'s')+' but '+(f.isP?o.name:'you')+' dodge'+(f.isP?'s':'')+'.'):'👊 '+A+' hit'+(f.isP?'':'s')+' '+tgt+' for '+r.dmg+(r.crit?' (crit!)':'')+'.');
    f.ch=Math.min(f.maxch,f.ch+Math.round(f.maxch*0.03));return;}
  if(act==='guard'){f.guard=0.6;f.ch=Math.min(f.maxch,f.ch+Math.round(f.maxch*0.06));c.log.push('🛡️ '+A+' guard'+(f.isP?'':'s')+'.');return;}
  if(act==='charge'){var g=Math.round(f.maxch*0.3);f.ch=Math.min(f.maxch,f.ch+g);c.log.push('🔵 '+A+' gather'+(f.isP?'':'s')+' chakra (+'+g+').');return;}
  if(act==='fore'){f.ch-=Math.round(f.maxch*0.04);f.fore=true;f.strain=Math.min(120,f.strain+2);c.log.push('👁️ '+A+' read'+(f.isP?'':'s')+' the next strike with the Sharingan.');return;}
  if(act==='eye:u'){MKU.usePlayer(c,f,o);return;}
  if(act.indexOf('mku:')===0){MKU.useNpc(c,f,o,act.slice(4));return;}
  if(act.indexOf('eye:')===0){var ey=f.eyes.filter(function(x){return x.id===act;})[0],stg=eyeStage(ey),sg=ey.eye.stages[stg];
    f.ch-=sg.cc; f.cds[ey.id]=1+Math.floor(stg/2); if(!hasKG('kg_eternal_mangekyo_sharingan'))f.strain=Math.min(120,f.strain+sg.vs);
    var pw=basePow(f.lv)*(2.5+1.5*stg), r2=dealDamage(c,f,o,pw,'genjutsu',true);
    c.log.push('🌀 '+ey.name+': '+sg.name+' — '+r2.dmg+' damage.');
    if(ey.inh||ey.side===1){f.shield+=Math.round(r2.dmg*0.5);f.shT=Math.max(f.shT,2);c.log.push('✨ A ward of '+ey.name+' forms (+'+Math.round(r2.dmg*0.5)+' shield).');}
    else{addMod(o,'atk',-20,2);c.log.push('✨ '+o.name+' is thrown off balance (-20% attack, 2 turns).');}
    if(f.isP){if(ey.inh)S.mk.inh.m=clamp(S.mk.inh.m+2,0,100);else S.mk.m[ey.side]=clamp(S.mk.m[ey.side]+2,0,100);}
    return;}
  if(act.indexOf('t:')===0){var m=f.moves.filter(function(x){return x.id===act;})[0]; f.ch-=m.cost; f.cds[m.id]=m.cd;
    var txt=[]; 
    m.fx.forEach(function(e){
      if(e.k==='d'){var r=dealDamage(c,f,o,e.p,e.s);txt.push(r.dodged?(r.phased?'phased through':'dodged'):r.dmg+(r.crit?' crit':''));}
      else if(e.k==='h'){var h=Math.round(f.maxhp*e.v/100);f.hp=Math.min(f.maxhp,f.hp+h);txt.push('heals '+h);}
      else if(e.k==='s'){var sv=Math.round(Math.min(e.v,f.maxhp*0.8));f.shield+=sv;f.shT=Math.max(f.shT,e.t||2);txt.push('+'+sv+' shield');}
      else if(e.k==='b'){var kind=/speed|perception/.test(e.st)?'dodge':/stamina|willpower/.test(e.st)?'def':'atk',bt=m.cat==='buf'?Math.max(e.t||3,3):(e.t||2);if(kind==='dodge'){f.dodge+=Math.min(15,e.v/3);f.mods.push({k:'dodgeTmp',v:Math.min(15,e.v/3),t:bt,n:m.name});}else addMod(f,kind,Math.min(50,e.v),bt,m.name);txt.push('buff '+e.st+' ('+bt+'t)');}
      else if(e.k==='x'){var xt=m.cat==='deb'?Math.max(e.t||3,3):(e.t||2);addMod(o,/stamina|willpower/.test(e.st)?'def':/speed|perception/.test(e.st)?'dodge':'atk',-Math.min(40,e.v),xt,m.name);txt.push('debuff '+e.st+' ('+xt+'t)');}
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
function hasDebuff(f){return f.mods.some(function(m){return m.v<0;})||f.skip>0;}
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
  var bf=by('buf')[0]; if(bf&&!hasBuff(f)&&R()<0.25)return bf.id;
  var db=by('deb')[0]; if(db&&!hasDebuff(o)&&R()<0.2)return db.id;
  var df=by('def')[0]; if(df&&hpf<0.55&&!f.guard&&R()<0.3)return df.id;
  var cand=skills.filter(function(x){return x.eye||x.move.cat==='off';}).map(function(x){return {id:x.id,v:x.move?estPower(f,x.move):basePow(f.lv)*(2.5+1.5*eyeStage(x.eye))*1.2,cost:x.cost};}).sort(function(a,b){return b.v-a.v;});
  if(cand.length&&R()<0.75){return (R()<0.7?cand[0]:pickA(cand)).id;}
  if(f.ch<f.maxch*0.3&&R()<0.6)return 'charge';
  return 'basic';
}
function endTurn(c,f,o){
  if(f.phase>0)f.phase--;
  if(f.reflT>0){f.reflT--;if(f.reflT<=0)f.refl=0;}
  f.dots=f.dots.filter(function(d){var dm=Math.max(1,Math.round(f.maxhp*d.pct));f.hp=Math.max(0,f.hp-dm);c.log.push('🔥 '+f.name+' takes '+dm+' damage over time.');d.t--;return d.t>0;});
  if(f.regen&&f.hp>0){f.hp=Math.min(f.maxhp,f.hp+Math.round(f.maxhp*f.regen));}
  f.ch=Math.min(f.maxch,f.ch+Math.round(f.maxch*0.04));
  Object.keys(f.cds).forEach(function(k){if(f.cds[k]>0)f.cds[k]--;});
  f.mods=f.mods.filter(function(m){m.t--;if(m.t<=0){if(m.k==='dodgeTmp')f.dodge-=m.v;return false;}return true;});
  if(f.shT>0){f.shT--;if(f.shT<=0)f.shield=0;}
}
function step(c,act){
  if(c.over)return c;
  var p=c.p,e=c.e; c.turn++; p.guard=0; var fled=false;
  if(act==='flee'){fled=fleeTry(c,p,e);if(fled){return finish(c,'flee');}}
  else doAction(c,p,e,act);
  if(e.hp<=0)return finish(c,'win');
  if(e.skip>0){e.skip--;c.log.push('💤 '+e.name+' cannot act.');}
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
  S.strain=Math.min(100,Math.round(p.strain)); if(S.strain>=100&&hasKG('kg_sharingan')&&!hasKG('kg_eternal_mangekyo_sharingan')&&!S.blind){S.blind=true;log('🌑 Your eyes give out mid-fight. You are blind.','bad');}
  var lost=Math.max(0,p.start-p.hp)/p.maxhp, hl=Math.round(lost*40);
  var out=[],xp=0;
  if(res==='win'){S.combats.w++;xp=Math.round((20+e.lv*3)*(c.spar?0.6:1));gainXP(xp);S.rep+=c.spar?1:2;out.push('Victory! +'+xp+' XP.');if(c.lethal&&!c.spar){S.kills++;}}
  else if(res==='flee'){S.combats.f++;S.rep=Math.max(0,S.rep-1);out.push('You escaped.');}
  else if(res==='draw'){out.push('The fight ends in a stalemate.');}
  else{S.combats.l++;out.push('You were defeated.');hl=Math.max(hl,10);}
  S.health=clamp(S.health-hl,res==='lose'?1:1,100);
  if(hl>=22||res==='lose'){injure(pickA(['deep cut','bruised ribs','broken arm','chakra burns','concussion']),ri(1,2),0);out.push('You were injured.');}
  if(hl>0)out.push('Health -'+hl+'.');
  tickBuffs(); c.rewards=[]; if(res==='win'){c.rewards.push({i:'⭐',t:'+'+xp+' XP'});try{rollRewards(c);}catch(err){}}
  c.summary=out.join(' ');
  log('⚔️ '+sp.title+': '+out.join(' '),res==='win'?'good':res==='lose'?'bad':'info');
  MPAY=0;try{if(sp.onEnd)sp.onEnd(res,c);}catch(err){}
  if(res==='win'&&window.KS){try{KS.after(c);}catch(err){}}
  if(res==='win'&&MPAY>0)c.rewards.splice(1,0,{i:'💰',t:'Mission pay +'+fmt(MPAY)+' ryō'});
  if(res==='lose'&&c.lethal&&!c.spar&&R()<(sp.deathChance||0)){c.died=true;die(sp.deathCause||('Killed in battle: '+sp.title));}
  else if(S.health<=0&&S.alive)die('Died of wounds after '+sp.title);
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
  f.mods.forEach(function(m){if(m.k==='dodge'&&m.v>0)return;var key=m.k+(m.v<0?'-':'+');var lab=({atk:'ATK',def:'DEF',dodge:'EVADE',dodgeTmp:'EVADE'})[m.k]||m.k;var v=m.k==='dodgeTmp'?'+'+Math.round(m.v):(m.v>0?'+':'')+Math.round(m.v)+'%';
    h+='<span class="chip '+(m.v<0?'no':'ok')+'" title="'+esc(m.n||'')+'">'+lab+' '+v+' · '+Math.min(m.t,9)+'t'+(m.fight?' ⏳':'')+'</span>';});
  if(f.guard)h+='<span class="chip ok">🛡 blocks '+Math.round((f.guard>1?0.6:f.guard)*100)+'%</span>';
  f.dots.forEach(function(d){h+='<span class="chip no">🔥 burn '+d.t+'t</span>';});
  return h?'<div class="cb-fx">'+h+'</div>':'';
}
function sideHTML(f){return '<div class="cb-side"><b>'+esc(f.name)+'</b> <span class="muted">Lv '+f.lv+'</span>'+bar2('❤️',f.hp,f.maxhp,'var(--bad)')+bar2('🔵',f.ch,f.maxch,'var(--accent2)')+
  (f.shield>0?'<span class="chip ok">🛡 '+Math.round(f.shield)+'</span>':'')+(f.skip>0?'<span class="chip no">stunned</span>':'')+(f.isP&&f.strain>0&&!hasKG('kg_eternal_mangekyo_sharingan')?'<span class="chip d">👁 strain '+Math.round(f.strain)+'</span>':'')+effChips(f)+'</div>';}
function catItems(c){ // everything the player has, grouped by category (empty categories are hidden)
  var L=legal(c,c.p),ready={};L.forEach(function(x){ready[x.id]=x;});
  var g={off:[],buf:[],def:[],deb:[],hea:[],eye:[]};
  [{id:'basic',cat:'off'},{id:'guard',cat:'def'},{id:'charge',cat:'buf'}].forEach(function(b){var x=ready[b.id];if(x)g[b.cat].push({x:x,ok:true,base:true});});
  c.p.moves.forEach(function(m){var x=ready[m.id];g[m.cat||'off'].push({x:x||{id:m.id,label:m.name,cost:m.cost,move:m,cat:m.cat},ok:!!x,why:c.p.cds[m.id]>0?'cooldown '+c.p.cds[m.id]:'no chakra'});});
  if(ready.fore)g.buf.push({x:ready.fore,ok:true});
  c.p.eyes.forEach(function(ey){var x=ready[ey.id];if(x)g.eye.push({x:x,ok:true});});
  return g;
}
function catDesc(m){var d=[];(m.fx||[]).forEach(function(e){if(e.k==='d')d.push('dmg '+Math.round(e.p));else if(e.k==='h')d.push('heal '+e.v+'%');else if(e.k==='s')d.push('shield '+Math.round(e.v));else if(e.k==='b')d.push('+'+e.st.replace('_',' '));else if(e.k==='x')d.push('-'+e.st.replace('_',' '));else if(e.k==='t')d.push(e.s);});
  if(m.cat==='def')d.push('block '+Math.round((GUARD_BY_RANK[m.rank]||0.5)*100)+'%');return d.slice(0,3).join(' · ');}
function showCombat(c){
  var h='<h3>⚔️ '+esc(c.spec.title)+'</h3>'+(c.spar?'<span class="chip">Spar — enemy pulls punches</span>':c.lethal?'<span class="chip no">Deadly</span>':'')+
    '<div class="cb-bars">'+sideHTML(c.p)+sideHTML(c.e)+'</div><div class="cb-log">'+c.log.slice(-7).map(function(l){return '<div>'+esc(l)+'</div>';}).join('')+'</div>';
  if(c.over){h+='<div class="card"><b>'+(c.res==='win'?'🏆 Victory':c.res==='lose'?'💀 Defeat':c.res==='flee'?'🏃 Escaped':'🤝 Stalemate')+'</b><div class="muted">'+esc(c.summary||'')+'</div></div>'+rewardsHTML(c)+'<button class="btn pri" id="cb-done">Continue</button>';}
  else{
    var g=catItems(c),tabs=['off','buf','def','deb','hea','eye'].filter(function(k){return g[k].length;});
    c.ui=c.ui||{cat:'off'}; if(tabs.indexOf(c.ui.cat)<0)c.ui.cat=tabs[0];
    h+='<div class="cb-tabs">'+tabs.map(function(k){return '<button class="cb-tab'+(c.ui.cat===k?' on':'')+'" data-ct="'+k+'">'+CAT_ICON[k]+' '+CAT_LABEL[k]+'<i>'+g[k].length+'</i></button>';}).join('')+'</div>';
    h+='<div class="cb-tech">'+g[c.ui.cat].map(function(it){var x=it.x,m=x.move,base=it.base;
      return '<button class="btn cbtn" '+(it.ok?'data-cb="'+x.id+'"':'disabled')+'><div class="grow">'+({basic:'👊 ',guard:'🛡️ ',charge:'🔵 '}[x.id]||(x.eye?'🌀 ':x.id==='fore'?'👁️ ':''))+esc(x.label)+'<small>'+(m?m.rank+'-rank · ':'')+(x.cost?x.cost+' chakra':'free')+(m&&m.cd?' · cd '+m.cd:'')+(x.eye?' · strain '+x.sg.vs:'')+(m?' · '+esc(catDesc(m)):'')+(it.ok?'':' · <b>'+it.why+'</b>')+'</small></div></button>';}).join('')+'</div>';
    h+='<div class="cb-grid" style="margin-top:8px"><button class="btn cbtn" data-cb="flee">🏃 Flee</button><button class="btn cbtn" id="cb-auto">⏩ Auto-resolve</button></div>';
  }
  $('mbox').innerHTML=h;$('modal').classList.add('on');
  Array.prototype.forEach.call($('mbox').querySelectorAll('[data-cb]'),function(b){b.onclick=function(){step(c,b.getAttribute('data-cb'));showCombat(c);};});
  Array.prototype.forEach.call($('mbox').querySelectorAll('[data-ct]'),function(b){b.onclick=function(){c.ui.cat=b.getAttribute('data-ct');showCombat(c);};});
  var au=$('cb-auto');if(au)au.onclick=function(){autoResolve(c);showCombat(c);};
  var dn=$('cb-done');if(dn)dn.onclick=function(){save();nextModal();};
}
/* fight entry points */
function fight(spec){queueModal({combatSpec:spec});}
function feudFight(rid,rv){
  var rc=CLAN[rid], rk=rankOfLevel(S.level), ids=[];
  var order='DCBAS';rc.nodes.forEach(function(n){if(n.type==='passive'||(n.branch||'').indexOf('mangekyo')===0)return;if(order.indexOf(n.rank)<=order.indexOf(rk))(n.technique_ids||[]).forEach(function(t){var T=D.techs[t];if(T&&(T.e||[]).some(function(e){return e.k==='d';}))ids.push(t);});});
  var techs=[];for(var i=0;i<3&&ids.length;i++)techs.push(pickA(ids));
  var avg=0;STATS.forEach(function(k){avg+=S.stats[k];});avg/=STATS.length;
  var kid=S.age<16;
  var en={name:'Young '+rv+' fighter',lv:Math.max(1,S.level+ri(-4,6)),base:avg+ri(-6,6),techs:techs,kg:[],dmgBonus:-0.1};
  fight({kind:'feud',rank:rankOfLevel(en.lv),title:'Clan feud: '+en.name,enemy:en,lethal:!kid,spar:kid,deathChance:0.03,deathCause:'Killed in the '+rv+' feud',
    onEnd:function(res){
      S.rel[S.clan]=clamp((S.rel[S.clan]||0)+(res==='win'?10:res==='flee'?-6:4),-100,100);
      S.rel[rid]=clamp((S.rel[rid]||0)+(res==='win'?-12:res==='flee'?3:-6),-100,100);
      if(res==='win')log('You beat the '+rv+' challenger. Your clan cheers.','good');
      else if(res==='lose')log('The '+rv+' fighter put you down.','bad');
    }});
}
function charFight(c,n){
  var lv=Math.max(1,Math.round(TIER_LV[c.tier||'C']*0.8+S.level*0.2)), tech=(c.techs||[]).filter(function(t){return D.techs[t];});
  var en={name:c.name,lv:lv,base:TIER_STAT[c.tier||'C'],techs:tech,kg:c.kg||[],mku:MKU.canon(c.id)};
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
  if(S.learned[n.id])return 'known'; var lq=nodeLv(n); if(lq>1&&S.level<lq)return 'Level '+lq;
  if(strict&&n.open){var ri_=techRankMin(n.rank);if(RANK_IDX[S.rank]<ri_)return RANKS[ri_]+' rank';} // p2d: clan jutsu scrolls need no rank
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
  if(R()<RW.sp[rk]*m*cm){var n=rk==='S'?2:1;S.sp+=n;out.push({i:'✦',t:'+'+n+' bonus skill point'+(n>1?'s':'')});}
  // jutsu from the rival
  var jc=(o.kind==='mission'?RW.jutsu.mission[rk]:RW.jutsu[o.kind]||0.2)*m*cm;
  if((o.techs||[]).length&&R()<Math.min(0.85,jc)){
    var cand=[],seen={};(o.techs||[]).forEach(function(t){if(seen[t])return;seen[t]=1;var n=nodeForTech(t);n=n&&jfReward(n);if(n&&!tqBlock(n,false)&&cand.indexOf(n)<0)cand.push(n);});
    if(cand.length){var pn=pickA(cand);grantNode(pn);out.push({i:'📜',t:'You learned '+pn.name+'! ('+pn.rank+'-rank, taken from your opponent)',learn:pn.name});}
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
  var b=tqBlock(n,true);if(b==='known'){iv.scrolls.splice(ix,1);toast('You already knew it');return true;}if(b){toast('Not yet: '+b);return false;}
  iv.scrolls.splice(ix,1);grantNode(n);save();toast('You learned '+n.name+'!');return true;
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
    if(m&&TENS_IDS[m.tid]){var A=f.isP?'You':f.name; f.ch-=m.cost; f.cds[m.id]=m.cd; var txt=[];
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
      f.ch-=m.cost; f.cds[m.id]=m.cd; var A=f.isP?'You':f.name, txt=[];
      m.fx.forEach(function(e){
        if(e.k==='d'){var r=dealDamage(c,f,o,e.p,e.s);txt.push(r.dodged?'dodged':r.dmg+(r.crit?' crit':''));}
        else if(e.k==='h'){var h=Math.round(f.maxhp*e.v/100);f.hp=Math.min(f.maxhp,f.hp+h);txt.push('heals '+h);}
        else if(e.k==='s'){var sv=Math.round(Math.min(e.v,f.maxhp*0.9));f.shield+=sv;f.shT=Math.max(f.shT,e.t||2);txt.push('+'+sv+' shield');}
        else if(e.k==='b'){var kind=/speed|perception/.test(e.st)?'dodge':/stamina|willpower/.test(e.st)?'def':'atk',bt=m.cat==='buf'?Math.max(e.t||3,3):(e.t||2);
          if(kind==='dodge'){var dv=Math.min(22,e.v/3);f.dodge+=dv;f.mods.push({k:'dodgeTmp',v:dv,t:bt,n:m.name});}else addMod(f,kind,Math.min(75,e.v),bt,m.name);txt.push('buff '+e.st+' ('+bt+'t)');}
        else if(e.k==='x'){var xt=m.cat==='deb'?Math.max(e.t||3,3):(e.t||2);addMod(o,/stamina|willpower/.test(e.st)?'def':/speed|perception/.test(e.st)?'dodge':'atk',-Math.min(40,e.v),xt,m.name);txt.push('debuff '+e.st+' ('+xt+'t)');}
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
