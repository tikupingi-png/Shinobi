/* ---------- v0.3.0 progression: Jōnin needs merit (A/S-rank missions or war victories); every mission shows its briefing before you accept ---------- */
function jonMerit(){var J=RANK_RULES.jonin,m=S.missions||{},as=(m.A||0)+(m.S||0),war=S.warMerit||0;return {as:as,war:war,ok:as>=J.meritAS||war>=J.meritWar};}
// war victories count as merit
var _prFin=finish; finish=function(c,res){var r=_prFin.apply(this,arguments);try{if(res==='win'&&S&&!c.spar&&/war|front|👑/i.test((c.spec&&c.spec.title)||'')){S.warMerit=(S.warMerit||0)+1;}}catch(e){}return r;};
combatAPI.finish=finish;
var MB={ // mission briefings: name, client, objective, place
  D:[['Lost Cat Tora','the Daimyō’s wife','Find and return a runaway cat before nightfall.','the village outskirts'],['Weeding Duty','an elderly farmer','Clear three fields of weeds and stones.','the farmland east of the village'],['Grocery Run','a busy family','Deliver supplies across the village.','the market district'],['Babysitting','a merchant couple','Watch two unruly children for a day.','the merchant quarter'],['Dog Walking','the Inuzuka kennels','Exercise ten ninken without losing one.','the forest trails']],
  C:[['Bridge Builder Escort','a bridge builder','Escort him home and protect the construction site.','the Land of Waves'],['Bandit Sweep','a farming village','Drive off the bandits who raid the granary.','the border hills'],['Courier Run','the village council','Carry sealed letters to an allied outpost.','the main highway'],['Caravan Guard','a silk merchant','Guard a caravan through bandit country.','the trade road'],['Missing Patrol','the Jōnin Commander','Find a patrol that stopped reporting.','the river valley']],
  B:[['Smuggler Ring','the border garrison','Break a smuggling ring moving forbidden scrolls.','a port town'],['Rogue Ninja Hunt','the Hunter-nin corps','Track a rogue ninja and bring them back.','the mountain passes'],['Noble Bodyguard','a feudal lord','Protect a noble through a dangerous festival.','the capital'],['Spy Extraction','the Intelligence Division','Get an exposed spy out alive.','enemy borderlands']],
  A:[['Missing-nin Cell','the Kage','Eliminate a cell of missing-nin attacking villages.','the no-man’s land'],['Daimyō Protection','the Daimyō','Guard the Daimyō from assassins during talks.','the Daimyō’s palace'],['Recover the Scroll','the village elders','Recover a stolen forbidden scroll.','an abandoned fortress'],['Assassin Interception','the ANBU','Intercept an assassin squad before it strikes.','the forest canopy']],
  S:[['Legendary Renegade','the Kage','Stop an S-rank criminal the bingo book fears.','a ruined temple'],['War Prevention','the Daimyō','Stop a coup that would start a war.','the capital'],['Tailed Beast Escort','the Kage','Escort a jinchūriki through hostile land.','the borderlands'],['Akatsuki Trail','the Intelligence Division','Follow a lead on a deadly organisation.','the Land of Rain']]};
function missionBrief(rk){
  if(!S||!S.alive)return;if(S.rogue&&S.rogue.active){toast('Missing-Nin cannot take village missions — use the Rogue Hub');return;}var M=MISSIONS[rk];if(RANK_IDX[S.rank]<M.minR){toast('Rank too low');return;}if(M.minLv&&S.level<M.minLv){toast('Needs level '+M.minLv);return;}
  if(S.actions<=0){toast('No energy left this year');return;}
  var b=pickA(MB[rk]),cc={D:0.2,C:0.45,B:0.65,A:0.85,S:1}[rk],fightN=R()<cc,en=fightN?genEnemy(rk):null,pre={fight:fightN,en:en,name:b[0]};
  if(HEADLESS||window.SL_AUTO){mission(rk,pre);return;}
  var p=power(),chance=clamp(0.5+(p-M.diff)/40,0.08,0.97),death={A:'some',S:'high'}[rk];
  var h='<div class="mb-card"><div class="mb-r"><span class="rk '+rk+'">'+rk+'</span><b>'+esc(b[0])+'</b></div>'+
    '<div class="mb-l"><span>Client</span><b>'+esc(b[1])+'</b></div><div class="mb-l"><span>Objective</span><b>'+esc(b[2])+'</b></div><div class="mb-l"><span>Location</span><b>'+esc(b[3])+'</b></div>'+
    '<div class="mb-l"><span>Reward</span><b>'+fmt(M.ryo[0])+'–'+fmt(M.ryo[1])+' ryō · +'+M.xp+' XP · +'+M.rep+' rep</b></div>'+
    '<div class="mb-l"><span>Opposition</span><b>'+(en?esc(en.name)+' (Lv '+en.lv+')'+(en.tough?' · tough':''):'No fighting expected · success about '+Math.round(chance*100)+'%')+'</b></div>'+
    '<div class="mb-l"><span>Danger</span><b>'+(rk==='S'?'☠️ Deadly':rk==='A'?'⚠️ Dangerous':rk==='B'?'Some risk of injury':'Low')+(death?' · death risk '+death:'')+'</b></div>'+
    '<div class="mb-l"><span>Cost</span><b>1 energy (📜 '+S.actions+' left)</b></div></div>';
  queueModal({title:'📜 '+rk+'-rank mission briefing',html:h,choices:[{text:'✅ Accept the mission',fn:function(){mission(rk,pre);}},{text:'Decline'}]});
}
