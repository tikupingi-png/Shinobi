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
function mkMove(id){
  var t=D.techs[id]; if(!t||!(t.e||[]).length)return null;
  return {id:'t:'+id,tid:id,name:t.n,rank:t.r,cost:t.c!=null?t.c:CC_DEF[t.r],cd:t.cd!=null?t.cd:CD_DEF[t.r],fx:t.e,desc:t.d};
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
  var eyes=[]; if(S.mk&&!S.blind){var pr=PAIR[S.mk.pair];pr.eyes.forEach(function(e,i){eyes.push({id:'eye:'+i,name:e.ability,eye:e,m:function(){return S.mk.m[i];},side:i});});
    if(S.mk.inh){var ip=PAIR[S.mk.inh.pair],ie=ip.eyes.filter(function(e){return e.ability===S.mk.inh.ability;})[0];if(ie)eyes.push({id:'eye:inh',name:ie.ability,eye:ie,m:function(){return S.mk.inh.m;},side:0,inh:true});}}
  var sh=hasKG('kg_sharingan')&&!S.blind?(2+2*Math.min(3,kgStage('kg_sharingan'))):0;
  var f=newFighter({name:S.name,lv:S.level,st:S.stats,isP:true,moves:moves,b:b,hpMult:hpMult,hpFrac:0.3+0.7*S.health/100,strain:S.strain,eyes:eyes,sharingan:hasKG('kg_sharingan')&&!S.blind?1+Math.min(3,kgStage('kg_sharingan')):0,sh:sh,kgs:ids});
  if(f.sand){f.shield=Math.round(f.maxhp*f.sand);f.shT=3;}
  return f;
}
function avgStat(){var t=0;STATS.forEach(function(k){t+=S.stats[k];});return t/STATS.length;}
function genEnemy(rk){
  // v0.2.4: enemies scale mostly from YOU (not from a fixed tier level), so normal missions are winnable; a rare tougher rival is a survivable risk
  var off={D:-3,C:-2,B:-2,A:-3,S:-2}[rk], lv=Math.max(1,S.level+off+ri(-2,2)), base=Math.min(TIER_STAT[rk]-6,Math.round(S.stats?avgStat()-4:TIER_STAT[rk]-6)+ri(-3,3));
  var tough=R()<0.1; if(tough){lv+=ri(3,6);base+=4;}
  return {name:(tough?'Tough ':'')+pickA(ENEMY_NAMES[rk]),lv:lv,tier:rk,stats:null,base:base,techs:null,dmgBonus:{D:-0.3,C:-0.3,B:-0.35,A:-0.5,S:-0.55}[rk]};
}
function enemyFighter(en){
  var st={}; STATS.forEach(function(k){st[k]=clamp(Math.round((en.base||40)+ri(-5,5)+(en.statBias&&en.statBias[k]||0)),5,100);});
  if(en.stats)STATS.forEach(function(k){if(en.stats[k]!=null)st[k]=en.stats[k];});
  var rk=rankOfLevel(en.lv); if(en.tier&&'DCBAS'.indexOf(en.tier)<'DCBAS'.indexOf(rk))rk=en.tier; var ids=(en.techs||[]).filter(function(t){return D.techs[t];});
  if(!ids.length){var lo=techPool('DCBAS'.charAt(Math.max(0,'DCBAS'.indexOf(rk)-1))),hi=techPool(rk);if(hi.length)ids.push(pickA(hi));for(var i=0;i<2&&lo.length;i++)ids.push(pickA(lo));}
  var moves=[],seen={};ids.forEach(function(t){if(seen[t])return;seen[t]=1;var m=mkMove(t);if(m)moves.push(m);});
  var f=newFighter({name:en.name,lv:en.lv,st:st,b:kgBonus(en.kg||[],{}),moves:moves,kgs:en.kg||[],dmgBonus:en.dmgBonus||0});
  return f;
}
function newCombat(spec){
  var p=playerFighter(), e=enemyFighter(spec.enemy);
  var c={p:p,e:e,turn:0,over:false,res:null,log:['⚔️ '+spec.title],spec:spec,lethal:!!spec.lethal,spar:!!spec.spar,maxTurns:60,notes:[]};
  return c;
}
function modSum(f,kind){var v=0;f.mods.forEach(function(m){if(m.k===kind)v+=m.v;});return v;}
function dealDamage(c,att,def,power,scale,noDodge){
  var stat=att.st[scale]!=null?att.st[scale]:att.st.ninjutsu;
  var dmg=power*(0.6+stat/100*0.8)*clamp(1+modSum(att,'atk')/100,0.4,1.8)*(1+att.kgAtk)*(0.9+R()*0.2);
  var dp=def.dodge+(def.speed-att.speed)*0.4+5; if(def.fore){dp=85;} dp=clamp(dp,2,def.fore?85:50);
  if(!noDodge&&R()*100<dp){def.fore=false;return {dmg:0,dodged:true};}
  def.fore=false;
  var crit=R()<att.crit; if(crit)dmg*=1.5;
  var mit=1-Math.min(0.45,def.st.stamina/250)-Math.min(0.3,modSum(def,'def')/100); dmg*=clamp(mit,0.3,1);
  if(def.guard)dmg*=0.4;
  if(c.spar&&!att.isP)dmg*=0.5;
  dmg=Math.max(1,Math.round(dmg));
  var abs=0; if(def.shield>0){abs=Math.min(def.shield,dmg);def.shield-=abs;dmg-=abs;}
  def.hp=Math.max(0,def.hp-dmg);
  return {dmg:dmg,abs:abs,crit:crit};
}
function addMod(f,k,v,t){f.mods.push({k:k,v:v,t:t});}
function applyStatus(c,att,def,fx){
  var p=(fx.c||0.3)*(0.8+att.st.genjutsu/250); if(R()>=p)return;
  var nm=String(fx.s||'weakened'), t=fx.t||2;
  if(/stun|paraly|hypno|bound|bind|frozen|sleep|restrain|petrif|trap|sealed|confus|blind/i.test(nm)){def.skip=Math.max(def.skip,1);c.log.push('🌀 '+def.name+' is '+nm+' and loses a turn!');}
  else if(/burn|bleed|poison|corrod|scald|melt|decay|drown|shock|bruis/i.test(nm)){def.dots.push({pct:0.04,t:t});c.log.push('🔥 '+def.name+' is '+nm+'.');}
  else{addMod(def,'atk',-15,t);c.log.push('💫 '+def.name+' is weakened ('+nm+').');}
}
function estPower(f,m){var s=0;(m.fx||[]).forEach(function(e){if(e.k==='d')s+=e.p*(0.6+(f.st[e.s]||f.st.ninjutsu)/100*0.8);else if(e.k==='h')s+=f.maxhp*e.v/100*0.7;else if(e.k==='s')s+=Math.min(e.v,f.maxhp)*0.4;else s+=basePow(f.lv)*0.3;});return s;}
function moveReady(f,m){return f.ch>=m.cost&&!(f.cds[m.id]>0);}
function legal(c,f){
  var o=[{id:'basic',label:'Basic Attack',cost:0},{id:'guard',label:'Guard',cost:0},{id:'charge',label:'Chakra Charge',cost:0},{id:'flee',label:'Flee',cost:0}];
  f.moves.forEach(function(m){if(moveReady(f,m))o.push({id:m.id,label:m.name,cost:m.cost,move:m});});
  if(f.isP){
    if(f.sharingan&&!f.fore&&f.ch>=Math.round(f.maxch*0.04)&&!S.blind)o.push({id:'fore',label:'Sharingan Foresight',cost:Math.round(f.maxch*0.04)});
    f.eyes.forEach(function(ey){var st=eyeStage(ey),sg=ey.eye.stages[st];if(!sg||S.blind||(f.strain>=100&&!hasKG('kg_eternal_mangekyo_sharingan')))return;if(f.ch>=sg.cc&&!(f.cds[ey.id]>0))o.push({id:ey.id,label:ey.name+' ('+sg.name+')',cost:sg.cc,eye:ey,sg:sg});});
  }
  return o;
}
function eyeStage(ey){return Math.min(ey.eye.stages.length-1,Math.floor(ey.m()/25));}
function doAction(c,f,o,act){
  var A=f.isP?'You':f.name, tgt=f.isP?o.name:'you';
  if(act==='basic'){var sc=f.st.taijutsu>=f.st.ninjutsu?'taijutsu':'ninjutsu',r=dealDamage(c,f,o,basePow(f.lv),sc);
    c.log.push(r.dodged?(A+' strike'+(f.isP?'':'s')+' but '+(f.isP?o.name:'you')+' dodge'+(f.isP?'s':'')+'.'):'👊 '+A+' hit'+(f.isP?'':'s')+' '+tgt+' for '+r.dmg+(r.crit?' (crit!)':'')+'.');
    f.ch=Math.min(f.maxch,f.ch+Math.round(f.maxch*0.03));return;}
  if(act==='guard'){f.guard=1;f.ch=Math.min(f.maxch,f.ch+Math.round(f.maxch*0.06));c.log.push('🛡️ '+A+' guard'+(f.isP?'':'s')+'.');return;}
  if(act==='charge'){var g=Math.round(f.maxch*0.3);f.ch=Math.min(f.maxch,f.ch+g);c.log.push('🔵 '+A+' gather'+(f.isP?'':'s')+' chakra (+'+g+').');return;}
  if(act==='fore'){f.ch-=Math.round(f.maxch*0.04);f.fore=true;f.strain=Math.min(120,f.strain+2);c.log.push('👁️ '+A+' read'+(f.isP?'':'s')+' the next strike with the Sharingan.');return;}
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
      if(e.k==='d'){var r=dealDamage(c,f,o,e.p,e.s);txt.push(r.dodged?'dodged':r.dmg+(r.crit?' crit':''));}
      else if(e.k==='h'){var h=Math.round(f.maxhp*e.v/100);f.hp=Math.min(f.maxhp,f.hp+h);txt.push('heals '+h);}
      else if(e.k==='s'){var sv=Math.round(Math.min(e.v,f.maxhp*0.8));f.shield+=sv;f.shT=Math.max(f.shT,e.t||2);txt.push('+'+sv+' shield');}
      else if(e.k==='b'){var kind=/speed|perception/.test(e.st)?'dodge':/stamina|willpower/.test(e.st)?'def':'atk';if(kind==='dodge')f.dodge+=Math.min(15,e.v/3);else addMod(f,kind,Math.min(50,e.v),e.t||2);if(kind==='dodge')f.mods.push({k:'dodgeTmp',v:Math.min(15,e.v/3),t:e.t||2});txt.push('buff '+e.st);}
      else if(e.k==='x'){addMod(o,/stamina|willpower/.test(e.st)?'def':'atk',-Math.min(40,e.v),e.t||2);txt.push('debuff '+e.st);}
      else if(e.k==='t'){applyStatus(c,f,o,e);}
      else if(e.k==='v'&&!hasKG('kg_eternal_mangekyo_sharingan')){f.strain=Math.min(120,f.strain+e.v);}
    });
    c.log.push('💥 '+A+' use'+(f.isP?'':'s')+' '+m.name+(txt.length?' — '+txt.join(', '):'')+'.');
    if(f.isP&&hasKG('kg_sharingan'))addMastery('kg_sharingan',1);
    return;}
}
function fleeTry(c,f,o){
  var p=clamp(0.4+(f.speed-o.speed)/150,0.12,0.85); if(c.lethal)p*=0.75;
  if(R()<p){c.log.push('🏃 '+(f.isP?'You get away.':f.name+' flees.'));return true;}
  c.log.push('🏃 '+(f.isP?'You fail to escape!':f.name+' fails to flee.'));return false;
}
function aiPick(c,f,o,allowFlee){
  var L=legal(c,f), hpf=f.hp/f.maxhp;
  var skills=L.filter(function(x){return x.move||x.eye;});
  var heal=skills.filter(function(x){return x.move&&x.move.fx.some(function(e){return e.k==='h';});})[0];
  if(heal&&hpf<0.35&&R()<0.6)return heal.id;
  if(allowFlee&&f.isP&&hpf<(c.lethal?0.2:0.12)&&o.hp/o.maxhp>0.25)return 'flee';
  if(f.isP&&f.sharingan&&!f.fore&&hpf<0.7&&R()<0.25&&L.some(function(x){return x.id==='fore';}))return 'fore';
  if(hpf<0.3&&R()<0.2)return 'guard';
  var cand=skills.map(function(x){return {id:x.id,v:x.move?estPower(f,x.move):basePow(f.lv)*(2.5+1.5*eyeStage(x.eye))*1.2,cost:x.cost};}).sort(function(a,b){return b.v-a.v;});
  if(cand.length&&R()<0.75){return (R()<0.7?cand[0]:pickA(cand)).id;}
  if(f.ch<f.maxch*0.3&&R()<0.6)return 'charge';
  return 'basic';
}
function endTurn(c,f,o){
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
  c.over=true;c.res=res; var p=c.p,e=c.e,sp=c.spec;
  S.strain=Math.min(100,Math.round(p.strain)); if(S.strain>=100&&hasKG('kg_sharingan')&&!hasKG('kg_eternal_mangekyo_sharingan')&&!S.blind){S.blind=true;log('🌑 Your eyes give out mid-fight. You are blind.','bad');}
  var lost=Math.max(0,p.start-p.hp)/p.maxhp, hl=Math.round(lost*40);
  var out=[];
  if(res==='win'){S.combats.w++;var xp=Math.round((20+e.lv*3)*(c.spar?0.6:1));gainXP(xp);S.rep+=c.spar?1:2;out.push('Victory! +'+xp+' XP.');if(c.lethal&&!c.spar){S.kills++;}}
  else if(res==='flee'){S.combats.f++;S.rep=Math.max(0,S.rep-1);out.push('You escaped.');}
  else if(res==='draw'){out.push('The fight ends in a stalemate.');}
  else{S.combats.l++;out.push('You were defeated.');hl=Math.max(hl,10);}
  S.health=clamp(S.health-hl,res==='lose'?1:1,100);
  if(hl>=22||res==='lose'){injure(pickA(['deep cut','bruised ribs','broken arm','chakra burns','concussion']),ri(1,2),0);out.push('You were injured.');}
  if(hl>0)out.push('Health -'+hl+'.');
  c.summary=out.join(' ');
  log('⚔️ '+sp.title+': '+out.join(' '),res==='win'?'good':res==='lose'?'bad':'info');
  try{if(sp.onEnd)sp.onEnd(res,c);}catch(err){}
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
function sideHTML(f){return '<div class="cb-side"><b>'+esc(f.name)+'</b> <span class="muted">Lv '+f.lv+'</span>'+bar2('❤️',f.hp,f.maxhp,'var(--bad)')+bar2('🔵',f.ch,f.maxch,'var(--accent2)')+
  (f.shield>0?'<span class="chip ok">🛡 '+Math.round(f.shield)+'</span>':'')+(f.skip>0?'<span class="chip no">stunned</span>':'')+(f.dots.length?'<span class="chip no">🔥 dot</span>':'')+(f.isP&&f.strain>0&&!hasKG('kg_eternal_mangekyo_sharingan')?'<span class="chip d">👁 strain '+Math.round(f.strain)+'</span>':'')+'</div>';}
function showCombat(c){
  var h='<h3>⚔️ '+esc(c.spec.title)+'</h3>'+(c.spar?'<span class="chip">Spar — enemy pulls punches</span>':c.lethal?'<span class="chip no">Deadly</span>':'')+
    '<div class="cb-bars">'+sideHTML(c.p)+sideHTML(c.e)+'</div><div class="cb-log">'+c.log.slice(-7).map(function(l){return '<div>'+esc(l)+'</div>';}).join('')+'</div>';
  if(c.over){h+='<div class="card"><b>'+(c.res==='win'?'🏆 Victory':c.res==='lose'?'💀 Defeat':c.res==='flee'?'🏃 Escaped':'🤝 Stalemate')+'</b><div class="muted">'+esc(c.summary||'')+'</div></div><button class="btn pri" id="cb-done">Continue</button>';}
  else{
    var L=legal(c,c.p);
    h+='<div class="cb-grid">';
    h+=L.filter(function(x){return !x.move&&!x.eye&&x.id!=='fore';}).map(function(x){return '<button class="btn cbtn" data-cb="'+x.id+'">'+({basic:'👊',guard:'🛡️',charge:'🔵',flee:'🏃'}[x.id]||'')+' '+x.label+'</button>';}).join('');
    h+='</div>';
    var sk=L.filter(function(x){return x.move||x.eye||x.id==='fore';});
    if(sk.length){h+='<h3 style="margin:8px 0 6px">Techniques</h3><div class="cb-tech">';sk.forEach(function(x){h+='<button class="btn cbtn" data-cb="'+x.id+'"><div class="grow">'+(x.eye?'🌀 ':x.id==='fore'?'👁️ ':'')+esc(x.label)+'<small>'+(x.move?x.move.rank+'-rank · ':'')+x.cost+' chakra'+(x.move&&x.move.cd?' · cd '+x.move.cd:'')+(x.eye?' · strain '+x.sg.vs:'')+'</small></div></button>';});h+='</div>';}
    var cdw=c.p.moves.filter(function(m){return c.p.cds[m.id]>0||c.p.ch<m.cost;});
    if(cdw.length)h+='<div class="muted" style="margin-top:6px">Unavailable: '+cdw.map(function(m){return esc(m.name)+(c.p.cds[m.id]>0?' (cd '+c.p.cds[m.id]+')':' (chakra)');}).join(', ')+'</div>';
    h+='<button class="btn" id="cb-auto" style="margin-top:8px">⏩ Auto-resolve fight</button>';
  }
  $('mbox').innerHTML=h;$('modal').classList.add('on');
  Array.prototype.forEach.call($('mbox').querySelectorAll('[data-cb]'),function(b){b.onclick=function(){step(c,b.getAttribute('data-cb'));showCombat(c);};});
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
  fight({kind:'feud',title:'Clan feud: '+en.name,enemy:en,lethal:!kid,spar:kid,deathChance:0.03,deathCause:'Killed in the '+rv+' feud',
    onEnd:function(res){
      S.rel[S.clan]=clamp((S.rel[S.clan]||0)+(res==='win'?10:res==='flee'?-6:4),-100,100);
      S.rel[rid]=clamp((S.rel[rid]||0)+(res==='win'?-12:res==='flee'?3:-6),-100,100);
      if(res==='win')log('You beat the '+rv+' challenger. Your clan cheers.','good');
      else if(res==='lose')log('The '+rv+' fighter put you down.','bad');
    }});
}
function charFight(c,n){
  var lv=Math.max(1,Math.round(TIER_LV[c.tier||'C']*0.8+S.level*0.2)), tech=(c.techs||[]).filter(function(t){return D.techs[t];});
  var en={name:c.name,lv:lv,base:TIER_STAT[c.tier||'C'],techs:tech,kg:c.kg||[]};
  var h=c.hooks||{};
  fight({kind:'duel',title:'Spar with '+c.name,enemy:en,spar:true,
    onEnd:function(res){
      if(res==='win'){n.rel=clamp(n.rel+(n.st==='rival'?5:-4),-100,100);S.rep+=2;}
      else if(res==='lose'){n.rel=clamp(n.rel+(n.st==='rival'?2:-2),-100,100);}
      else n.rel=clamp(n.rel-1,-100,100);
      queueModal({title:c.name,text:'“'+(res==='win'?(h.warning||h.conflict||'Hm.'):(h.praise||h.greeting||'…'))+'”',choices:[{text:'OK'}]});
    }});
}
var combatAPI={newCombat:newCombat,step:step,legal:legal,aiPick:aiPick,autoResolve:autoResolve,genEnemy:genEnemy,playerFighter:playerFighter,enemyFighter:enemyFighter,finish:finish,fightSpec:function(s){return newCombat(s);}};
