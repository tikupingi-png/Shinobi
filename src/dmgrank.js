/* ---------- Jutsu damage ranking (dmgrank.js, v0.4.4): Tiku's approved power order ----------
   Inlined last (DMGRANK placeholder), after every module has added its techniques. Each entry sets a jutsu's total
   damage; jutsu with several hits keep their split. Reaper Death Seal now always ends the fight (unless the target is
   far too powerful) and kills the user. */
var DR_RANK=[ // name (exact), total damage
 ['Golden Wheel Rebirth Explosion',4000],['Rinnegan: Planetary Devastation',3600],['Truth-Seeking Orbs',2400],['Dual Fusion',2400],['Yellow Flash',2200],
 ['Reaper Death Seal',2000],['Lightning Release: Kirin',2000],['Magnet Sovereign',2000],['Reaper’s Pact',1800],["Reaper's Pact",1800],['Volcano Form',1900],['Bone Forest',1900],
 ['Ice Age',1800],['Flood Dominion',1700],['Tsunami Release: Dominion',1600],['Fathomless Dominion',1500],['Dance of the Willow',1600],
 ['Gold Dust Sovereign',1500],['Storm Sovereign',1500],['Gentle Fist: Thousand Palm Cascade',1500],['White Fang Unbound',1500],['Storm of a Thousand Blades',1500],
 ['Three-Headed Wolf',1400],['Titan Akimichi',1400],['Torrent Body',1400],['Hornet Sovereign',1300],['The Secret Hand',1300],['Chakra Master',1200],['Grand Professor',1200],
 ['Reality Bloom',1200],['Endless Twilight',1200]];
var DR_STUN={'Reality Bloom':1,'Endless Twilight':1}; // genjutsu: less damage, longer stun
function drSet(T,tot){var ds=(T.e||[]).filter(function(x){return x.k==='d';}),sum=ds.reduce(function(a,x){return a+(x.p||0);},0);if(!ds.length)return false;
  ds.forEach(function(x){x.p=Math.round(sum>0?x.p*tot/sum:tot/ds.length);});if(T.p>0)T.p=ds[0].p;
  if(T.d)T.d=String(T.d).replace(/\b\d{3,4} power\b/,tot+' power').replace(/\(\d{4} total\)/,'('+tot+' total)');return true;}
function drApply(){var by={};Object.keys(D.techs).forEach(function(id){var n=D.techs[id].n;(by[n]=by[n]||[]).push(id);});var done=[];
  DR_RANK.forEach(function(r){(by[r[0]]||[]).forEach(function(id){if(id.indexOf('@')>=0)return;var T=D.techs[id];if(drSet(T,r[1]))done.push(id);
    if(DR_STUN[r[0]])(T.e||[]).forEach(function(x){if(x.k==='t')x.t=(x.t||3)+2;});});});
  if(D.techs.tq_hyuga_tenseigan_orbs)(D.techs.tq_hyuga_tenseigan_orbs.e||[]).forEach(function(x){if(x.k==='s')x.v=2400;});
  return done;}
var DR_DONE=drApply();
/* Reaper Death Seal: the target's soul is sealed (fight over) and the user dies */
var DR_REAPER='tq_uzumaki_reaper_death_seal';
var _drDo=doAction;doAction=function(c,f,o,act){var used=act==='t:'+DR_REAPER,cd0=used?(f.cds[act]||0):0,ch0=f.ch,ohp=o.hp;var r=_drDo.apply(this,arguments);
  if(used&&!c.over&&((f.cds[act]||0)>cd0||f.ch<ch0)&&!c.reaper){var huge=o.maxhp>=f.maxhp*2.2||(o===c.e&&typeof cbIsKage==='function'&&cbIsKage(c.spec.enemy)&&c.ratio>=1.5);
    if(!huge){o.hp=0;c.sealed=o.isP?'p':'e';c.reaper=f.isP?'p':'e';f.hp=Math.max(1,f.hp);c.log.push('💀 The Shinigami tears out '+(o.isP?'your':o.name+'’s')+' soul and seals it in its belly. The price is '+(f.isP?'your':'the user’s')+' own soul.');}}
  return r;};
var _drFin=finish;finish=function(c,res){var was=c.over;var r=_drFin.apply(this,arguments);
  if(!was&&c.reaper&&S&&S.alive){if(c.reaper==='p')die('Gave their soul to the Reaper Death Seal');else if(c.lethal&&!c.spar)die('Soul sealed by the Reaper Death Seal');}return r;};
try{combatAPI.finish=finish;combatAPI.mkMove=mkMove;}catch(e){}
/* automatic fighting never throws your life away: the AI only uses a soul-costing seal as a last resort (under 15% HP) */
var _drAI=aiPick;aiPick=function(c,f,o,allowFlee){var a=_drAI.apply(this,arguments);if(a==='t:'+DR_REAPER&&f.hp>f.maxhp*0.15){var alt=(f.moves||[]).filter(function(m){return m.id!==a&&(f.cds[m.id]||0)<=0&&f.ch>=(m.cost||0)&&(D.techs[m.id.slice(2)]||{}).g==='off';})[0];return alt?alt.id:'basic';}return a;};
try{combatAPI.aiPick=aiPick;}catch(e){}
