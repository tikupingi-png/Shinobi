/* Story trials. Unlocks use the same nodes as teaching, mastery and combat. */
var legends154=[
  {key:'ftg',name:'Flying Thunder God',age:10,stat:'chakra_control',need:55,
   intro:'A courier has left three marked tags at a bridge. A gull carries the middle tag away. The formula moves with the paper.',
   stages:[
    ['Where would that mark take you now?','The middle of the bridge','The gull’s new position',1,'A mark follows its carrier.'],
    ['A flood sweeps away the bridge. You can still place one mark before going for the courier.','Mark the high bank as an exit','Mark the drifting bridge',0,'Always leave yourself a stable return point.']]},
  {key:'glassbell',name:'The Glass Bell',age:8,stat:'perception',need:35,
   intro:'The sentry at the empty shrine swears someone rang the bell. You can hear it too, yet the rope never moves.',
   stages:[
    ['How do you test the sound?','Feel for vibration in the bronze','Follow the loudest echo',0,'An illusion can copy a sound without moving the bell.'],
    ['The sentry is trapped in the same loop. What breaks the rhythm?','Repeat the chime','Tap a different beat on his wrist',1,'Change the rhythm to break the spell.']],
   type:'genjutsu',moves:[
    ['Hollow Chime','C',18,'deb',[{k:'x',st:'perception',v:18,t:3}],'Lower perception for three turns.'],
    ['Echo Chamber','A',96,'off',[{k:'d',p:410,s:'genjutsu'},{k:'x',st:'strength',v:22,t:2}],'An echo weakens the next strike.'],
    ['Thousand Silent Bells','S',245,'off',[{k:'d',p:1220,s:'genjutsu'},{k:'t',s:'stunned',t:1,c:0.35}],'A wave of false sounds can stun.']]},
  {key:'reedstep',name:'The Reed Bridge',age:8,stat:'speed',need:35,
   intro:'The last ferryman can cross a floating bridge without tipping a single reed. He gives you a bowl filled to the rim.',
   stages:[
    ['The first bundle rolls underfoot.','Lock both knees','Lower your weight and move with it',1,'A rigid step sends the bowl sideways.'],
    ['The planks stop moving, but the water in your bowl surges ahead.','Match your next step to the water','Stop abruptly',0,'Carry momentum through the turn.']],
   type:'taijutsu',moves:[
    ['Reed Step','C',16,'buf',[{k:'b',st:'speed',v:20,t:3}],'Raise speed for three turns.'],
    ['Ferry Kick','A',90,'off',[{k:'d',p:500,s:'taijutsu'}],'Carry your momentum into a turning kick.'],
    ['River Wheel','S',230,'off',[{k:'d',p:1340,s:'taijutsu'},{k:'b',st:'speed',v:22,t:2}],'A fast spinning strike leaves you light on your feet.']]},
  {key:'foldgate',name:'The Folded Gate',age:10,stat:'intelligence',need:45,
   intro:'A village archivist brings you a torn barrier. The ink flows around its border, but the corners must touch for the seal to close.',
   stages:[
    ['Which repair comes first?','Join the broken outline','Darken the symbol at the centre',0,'The outline carries the chakra.'],
    ['The gate now holds, but its hinges glow dangerously bright.','Pour in more power','Spread the strain across the four corners',1,'A balanced seal can bear a greater load.']],
   type:'fuinjutsu',moves:[
    ['Paper Gate','B',52,'def',[{k:'s',v:240,t:2}],'A folded seal shields you for two turns.'],
    ['Four Corner Seal','A',110,'off',[{k:'d',p:410,s:'ninjutsu'},{k:'t',s:'bound',c:0.65,t:1}],'A four-point barrier can bind its target.'],
    ['Citadel Fold','S',275,'def',[{k:'s',v:1650,t:3}],'A fortress of seals shields you for three turns.']]}
];
(function(){
  var core=D.techs.tq_senju_flying_thunder_god;
  if(core&&!(core.e||[]).length){
    core.g='def';core.e=[{k:'s',v:1100,t:2},{k:'b',st:'speed',v:50,t:2}];
    core.d='Flash to a mark. Gain a 1,100 shield and +50 speed for two turns. The mark also enables escape.';
  }
  var tobi=CHAR.char_tobirama_senju;
  if(tobi&&!(tobi.kg||[]).includes('kg_tsunami_release'))tobi.kg=(tobi.kg||[]).concat('kg_tsunami_release');
  legends154.forEach(function(a){
    if(!a.moves)return;
    var g={k:a.key,l:a.name,who:[],n:[]};
    SG.push(g);OPEN_BR['sig_'+a.key]=a.name;
    a.moves.forEach(function(m,i){
      var id='sg_'+a.key+'_'+i,t='tq_'+id,req=i?[g.n[i-1][0]]:[];
      D.techs[t]={n:m[0],r:m[1],t:a.type,na:null,c:m[2],cd:i+1,e:m[4],p:m[4][0].p||0,d:m[5],cl:'story',g:m[3],x:1,story154:true};
      var n={id:id,name:m[0],rank:m[1],type:'technique',branch:'sig_'+a.key,technique_ids:[t],requires:req,requirements:{min_level:1,min_stats:{}},sp_cost:0,open:1,src:'taught',tc:1,sg:a.key};
      g.n.push([id,t,req]);if(!i)SG_ROOT[a.key]=id;
      OPEN_NODES.push(n);OPEN_BY_ID[id]=n;SG_BY_NODE[id]=g;SG_BY_TECH[t]=n;
    });
  });
})();
var legendCopy154=tcCopyable;
tcCopyable=function(t){return !(D.techs[t]&&D.techs[t].story154)&&legendCopy154.apply(this,arguments);};
var legendRaijin154=sjHasRaijin;
sjHasRaijin=function(s){s=s||S;return !!(s&&s.learned&&s.learned.sg_ftg_core)||legendRaijin154(s);};
function heritage154(){
  if(!S||!S.learned||!S.kg)return '';
  var me=S.tree&&S.tree[S.myNode],parents=(S.family||[]).filter(function(p){return !p.sib&&(/^(f_father|f_mother)$/.test(p.id)||/^(father|mother)$/i.test(p.role));});
  (me&&me.parents||[]).forEach(function(k){if(S.tree[k]&&!parents.some(function(p){return p.node===k;}))parents.push(S.tree[k]);});
  var senju=playerClans(S).indexOf('clan_senju')>=0;
  if(!senju)return '';
  var lineage=[['char_tobirama_senju','Tobirama Senju','kg_tsunami_release'],['char_hashirama_senju','Hashirama Senju','kg_mokuton']].find(function(r){
    return parents.some(function(p){var id=p.charId||(S.tree&&S.tree[p.node]||{}).charId;return id?id===r[0]:p.name===r[1];});
  });
  if(!lineage)return '';
  var kg=lineage[2],key=S.myNode+'/'+kg;
  if(!S.inherited154||S.inherited154.key!==key){
    S.inherited154={key:key,parent:lineage[1],kg:kg};
    if(!hasKG(kg)){
      S.destiny=S.destiny||{};
      SJ_KGS.forEach(function(k){if(k!==kg&&!hasKG(k)&&S.destiny[k]&&S.destiny[k].guaranteed)delete S.destiny[k];});
      S.destiny[kg]={per:0,cond:[],guaranteed:1};
    }
  }
  if(S.alive&&S.age>=6&&!hasKG(kg)&&!S.inherited154.claimed){
    S.inherited154.claimed=true;
    S.kg[kg]={stage:0,mastery:0};delete S.destiny[kg];
    var crestFX=kgAwakenHTML(kg);if(crestFX)queueModal({title:D.kgs[kg].name+' awakened',html:crestFX,choices:[{text:'Continue'}]});
    log('Inheritance · The crest in '+lineage[1]+'’s notes answers your chakra. You awaken '+D.kgs[kg].name+'.','kg');
  }
  return lineage[1]+' · '+D.kgs[kg].name+(hasKG(kg)?' awakened':' by age 6');
}
// Repair rewards earned before the journal used skill-tree IDs.
function restoreFormula(s){
  if(!s||!s.learned||!(s.learned.ptq_hiraishin||s.quests?.resolved?.['PTQ-01']?.status==='completed'))return;
  s.learned.sg_ftg_mark=1;s.learned.sg_ftg_core=1;
}
var priorFormulaSync=sgSync;
sgSync=function(){restoreFormula(S);return priorFormulaSync.apply(this,arguments);};
var legendSkills154=skillsTab;
skillsTab=function(){sgSync();return legendSkills154.apply(this,arguments);};
var legendBirth154=newLife;
newLife=function(){var r=legendBirth154.apply(this,arguments);if(S&&heritage154())save();return r;};
var legendAge154=ageUp;
ageUp=function(){var r=legendAge154.apply(this,arguments);if(S&&heritage154())save();return r;};
var legendRender154=render;
render=function(){restoreFormula(S);if(S&&S.myNode&&S.alive&&S.learned){heritage154();}return legendRender154.apply(this,arguments);};
