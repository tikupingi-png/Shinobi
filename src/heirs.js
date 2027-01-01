/* ---------- Stronger children (heirs.js, v0.5.31): Tiku: "children should become stronger" ----------
   Inlined last (HEIRS placeholder). Before: children only gained +1 to a random stat most years (cap 70), no level, rank or jutsu.
   Now every child grows into a real shinobi:
   - Potential (k.pot, 0.8-2.0): from the parents' strength (your level, your partner's tier/level), bloodline, talents and hidden destiny.
   - Levels every year from age 6 (about 2 x potential), stats grow with each level (cap 100).
   - Ranks: Academy at 6, Genin from 8, Chūnin from 12 (exam, level 10+), Jōnin from 17 (level 22+).
   - Jutsu: they learn techniques from their clan and the open trees as they level, up to their rank (Genin C, Chūnin B, Jōnin A, level 40+ S).
   - 🥋 Train (1 training point, age 5+): +1 level and stats, and you may teach them one of your own jutsu.
   - Each child's card shows rank, level, ⚡ power level and jutsu. Playing on as a child keeps their level, rank and jutsu. */
var HR_RANKS=['student','genin','chunin','jonin'],HR_RANK_MAX={student:'D',genin:'C',chunin:'B',jonin:'A'},HR_RORD={D:1,C:2,B:3,A:4,S:5};
function hrTierPow(t){return {D:0,C:0.05,B:0.12,A:0.22,S:0.35}[t]||0.08;}
function hrPot(k){if(k.pot)return k.pot;var p=1;
  p+=Math.min(0.3,(S.level||1)/150);var P=S.partner;if(P){var c=P.charId&&CHAR[P.charId];p+=c?hrTierPow(c.tier):Math.min(0.15,((P.stats&&(P.stats.ninjutsu+P.stats.taijutsu)/2)||30)/400);}
  p+=Object.keys(k.eligible||{}).filter(function(x){return k.eligible[x];}).length*0.1+(k.talents||[]).length*0.08+Object.keys(k.destiny||{}).length*0.12+ri(-15,15)/100;
  k.pot=Math.round(clamp(p,0.8,2)*100)/100;return k.pot;}
function hrEnsure(k){if(k.lv==null){k.lv=k.age>=6?Math.max(1,Math.round((k.age-5)*1.5*hrPot(k))):1;k.rank=k.age>=12?'genin':k.age>=6?'student':'child';k.jutsu=k.jutsu||[];k.xp=0;hrPot(k);}if(!k.jutsu)k.jutsu=[];return k;}
function hrRankName(r){if(window.WS&&WS.active())return {child:'Clan Child',student:'Battlefield Initiate',genin:'Clan Warrior',chunin:'War Captain',jonin:'Clan Heir'}[r]||r;return {child:'Child',student:'Academy Student',genin:'Genin',chunin:'Chūnin',jonin:'Jōnin'}[r]||r;}
function hrPL(k){hrEnsure(k);if(k.rank==='child')return 1;var b=TM_RANK[k.rank]||12;return Math.round(b*(0.6+k.lv/90)+(k.jutsu.length*1.5)+(k.pot-1)*20);}
function hrMaxRank(k){var m=HR_RANK_MAX[k.rank]||'D';if(k.lv>=40)m='S';return HR_RORD[m]||1;}
var HR_KGB=null;function hrKgNode(n){if(!HR_KGB){HR_KGB={};Object.keys(D.kgs||{}).forEach(function(x){HR_KGB[x.replace(/^kg_/,'')]=1;});}var b=String(n.branch||'');return !!HR_KGB[b]||/sharingan|byakugan|rinnegan|mangeky|tenseigan/i.test(b+' '+n.name);}
function hrPool(k){var cl=CLAN[k.clan]?k.clan:'clanless',nodes=[];try{nodes=clanNodes(cl);}catch(e){nodes=OPEN_NODES.slice();}
  var nat=({fire:'Fire',water:'Water',wind:'Wind',earth:'Earth',lightning:'Lightning'})[k.nature]||'';
  return nodes.filter(function(n){if(!n||n.type!=='technique'||k.jutsu.indexOf(n.id)>=0)return false;var r=n.requirements||{};if(r.kekkei_genkai&&r.kekkei_genkai.length)return false;if(hrKgNode(n))return false;
    if((HR_RORD[n.rank]||9)>hrMaxRank(k)||LEGEND.counts(n))return false;if(nodeLv(n)>k.lv+2)return false;if(/Release/.test(n.name)&&nat&&n.name.indexOf(nat+' Release')<0)return false;return true;});}
function hrLearn(k){var P=hrPool(k);if(!P.length)return null;P.sort(function(a,b){return (HR_RORD[b.rank]||0)-(HR_RORD[a.rank]||0);});var n=pickA(P.slice(0,Math.min(6,P.length)));k.jutsu.push(n.id);return n;}
function hrLevel(k,n){var st=Object.keys(k.stats);for(var i=0;i<n;i++){k.lv++;var s=pickA(st);k.stats[s]=clamp(k.stats[s]+ri(1,2),0,100);}}
/* promotion ages by potential (Tiku: prodigies can match Kakashi: Genin 5, Chūnin 6, Jōnin 12) */
var HR_GATES={prodigy:{start:4,genin:[5,2],chunin:[6,6],jonin:[12,18]},strong:{start:5,genin:[7,3],chunin:[10,9],jonin:[15,22]},normal:{start:6,genin:[8,3],chunin:[12,10],jonin:[17,25]}};
function hrGate(k){return HR_GATES[k.pot>=1.5?'prodigy':k.pot>=1.2?'strong':'normal'];}
function hrRankUp(k){var nm=k.name.split(' ')[0],G=hrGate(k);
  if(k.rank==='child'&&k.age>=G.start){k.rank='student';return;}
  var _wsH=!!(window.WS&&WS.active());
  if(k.rank==='student'&&k.age>=G.genin[0]&&k.lv>=G.genin[1]&&R()<(k.age>=11?1:0.35+k.pot*0.25)){k.rank='genin';log(_wsH?('⚔️ Your '+PN(k).son+' '+nm+' survived their first battle at '+k.age+' (Clan Warrior).'):('🎓 Your '+PN(k).son+' '+nm+' graduated from the Academy at '+k.age+' (Genin).'),'good');return;}
  if(k.rank==='genin'&&k.age>=G.chunin[0]&&k.lv>=G.chunin[1]&&R()<0.25+k.pot*0.2){k.rank='chunin';k.rel=clamp(k.rel+3,0,100);log(_wsH?('🎖️ '+nm+' became a War Captain at '+k.age+'!'):('🎖️ '+nm+' passed the Chūnin Exam at '+k.age+'!'),'good');return;}
  if(k.rank==='chunin'&&k.age>=G.jonin[0]&&k.lv>=G.jonin[1]&&R()<(k.pot>=1.5?0.2+k.pot*0.15:0.08+k.pot*0.1)){k.rank='jonin';log(_wsH?('🎖️ '+nm+' was named Clan Heir at '+k.age+'!'):('🎖️ '+nm+' was promoted to Jōnin at '+k.age+'!'+(k.age<=13?' A prodigy, like Kakashi.':'')),'good');return;}}
function hrYear(k){hrEnsure(k);if(!k.alive)return;if(k.age<hrGate(k).start){if(k.age>=4&&R()<0.5){var s0=pickA(Object.keys(k.stats));k.stats[s0]=clamp(k.stats[s0]+1,0,100);}return;}
  var g=Math.max(1,Math.round((0.9+R())*k.pot));hrLevel(k,g);hrRankUp(k);
  if(k.rank!=='student'&&k.rank!=='child'&&R()<0.35+k.pot*0.15){var n=hrLearn(k);if(n&&R()<0.5)log('🌀 '+k.name.split(' ')[0]+' learned '+n.name+' ('+n.rank+'-rank).','info');}}
function hrKeep(f){var b={};(S.kids||[]).forEach(function(k){b[k.id]=JSON.parse(JSON.stringify(k.stats||{}));});var r=f();(S.kids||[]).forEach(function(k){var o=b[k.id];if(o)Object.keys(o).forEach(function(s){if(k.stats[s]<o[s])k.stats[s]=o[s];});});return r;} // the old code clamps kid stats at 70
var _hrKA=kidAct;kidAct=function(){var a=arguments,t=this;return hrKeep(function(){return _hrKA.apply(t,a);});};
var _hrFY=famYear;famYear=function(){var a=arguments,t=this;var r=hrKeep(function(){return _hrFY.apply(t,a);});try{(S.kids||[]).forEach(function(k){if(k.alive)hrYear(k);});}catch(e){if(window.SL_DEBUG)throw e;}return r;};
function hrMine(k){return Object.keys(S.learned||{}).map(findNode).filter(function(n){if(!n||n.type!=='technique'||k.jutsu.indexOf(n.id)>=0||hrKgNode(n)||LEGEND.counts(n)&&!n.iv)return false;var r=n.requirements||{};if(r.kekkei_genkai&&r.kekkei_genkai.some(function(x){return !(k.blood&&Object.keys(k.blood).length&&k.destiny&&k.destiny[x]);}))return false;return (HR_RORD[n.rank]||9)<=hrMaxRank(k)+1;});}
function hrTrain(id){var k=(S.kids||[]).filter(function(x){return x.id===id;})[0];if(!k||!k.alive||!FamilyLife.available(k)||S.crisis?.active)return;hrEnsure(k);if(k.age<4){toast('Too young to train (4+).');return;}if(!useTrain())return;
  if(k.age>=6&&Growth.practice(k))FamilyLife.settle(k,"train");
  var nm=k.name.split(' ')[0],g=k.pot>=1.6?2:1;hrLevel(k,g);k.rel=clamp(k.rel+ri(2,5),0,100);var msg='You trained '+nm+' (+'+g+' level'+(g>1?'s':'')+', now LV '+k.lv+').';
  var mine=hrMine(k);if(mine.length&&R()<0.5){var n=pickA(mine);k.jutsu.push(n.id);msg+=' You taught '+nm+' '+n.name+'!';}
  else if(k.rank!=='student'&&k.rank!=='child'&&R()<0.25){var n2=hrLearn(k);if(n2)msg+=' '+nm+' worked out '+n2.name+'.';}
  hrRankUp(k);log('🥋 '+msg,'good');save();render();}
/* People tab: every child card shows rank, level, power and jutsu, with a train button */
var _hrFam=famPeopleHTML;famPeopleHTML=function(){var h=_hrFam.apply(this,arguments);try{(S.kids||[]).forEach(function(k){if(!k.alive)return;hrEnsure(k);
    var re=new RegExp('(<button class="chip actchip" style="margin-top:6px" data-a="kidtime" data-g="'+k.id+'">[^<]*</button>)');
    var js=k.jutsu.map(findNode).filter(Boolean),info='<div class="muted" style="font-size:12.5px">'+hrRankName(k.rank)+(k.rank!=='child'?' · LV '+Math.min(44,k.lv+Growth.read(k).levels):'')+' '+tmChip(hrPL(k))+' · potential '+(k.pot>=1.5?'🌟 exceptional':k.pot>=1.2?'strong':k.pot>=0.95?'normal':'modest')+'</div>'+
      (js.length?'<div class="muted" style="font-size:12px">🌀 '+esc(js.map(function(n){return n.name+' ('+n.rank+')';}).join(', '))+'</div>':'');
    var btn=k.age>=4&&S.alive?' <button class="chip actchip" style="margin-top:6px" data-a="kidtrain" data-g="'+k.id+'">🥋 train (1 🏋)</button>':'';
    if(re.test(h))h=h.replace(re,info+'$1'+btn);});}catch(e){if(window.SL_DEBUG)throw e;}return h;};
var _hrBind=famBind;famBind=function(a,g){if(a==='kidtrain')return hrTrain(g);return _hrBind.apply(this,arguments);};
/* playing on as a child keeps their level, rank and jutsu */
var _hrCont=continueAs;continueAs=function(kidId,clanId){var k=S&&(S.kids||[]).filter(function(x){return x.id===kidId;})[0];if(k)hrEnsure(k);var kk=k&&JSON.parse(JSON.stringify({lv:k.lv,rank:k.rank,jutsu:k.jutsu}));
  var r=_hrCont.apply(this,arguments);
  try{if(kk&&S&&S.name===k.name){if(kk.lv>S.level)S.level=kk.lv;if((RANK_IDX[kk.rank]||0)>(RANK_IDX[S.rank]||0))S.rank=kk.rank;var n=0;kk.jutsu.forEach(function(id){if(findNode(id)&&!S.learned[id]){S.learned[id]=1;n++;}});
    if(n||kk.lv>1)log('You carry your training: '+hrRankName(S.rank)+', LV '+S.level+(n?', '+n+' jutsu':'')+'.','info');save();}}catch(e){if(window.SL_DEBUG)throw e;}return r;};
try{famAPI.continueAs=continueAs;}catch(e){}
var HR={ensure:hrEnsure,year:hrYear,train:hrTrain,pl:hrPL,pot:hrPot,learn:hrLearn,famHTML:function(){return famPeopleHTML();}};window.HR=HR;
