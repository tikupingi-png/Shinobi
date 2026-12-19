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
    log('Inheritance · The crest in '+lineage[1]+'’s notes answers your chakra. You awaken '+D.kgs[kg].name+'.','kg');
  }
  return lineage[1]+' · '+D.kgs[kg].name+(hasKG(kg)?' awakened':' by age 6');
}
function legendState154(a){
  var all=S.trials154||(S.trials154={}),key=S.myNode+'/'+a.key;
  return all[key]||(all[key]={step:0});
}
function legendBlock154(a){
  var n=OPEN_BY_ID[SG_ROOT[a.key]],state=legendState154(a);
  if(!S.alive)return 'This life has ended';
  if(S.learned[n.id])return 'Learned';
  if(state.failed===curYear())return 'Retry next year';
  if(S.age<a.age)return 'Age '+a.age+'+';
  if((S.stats[a.stat]||0)<a.need)return STAT_LABEL[a.stat]+' '+a.need+' (now '+S.stats[a.stat]+')';
  if(!state.step&&!S.actions)return 'Needs 1 action';
  return mtBlock(n);
}
function legendAnswer154(a,i,choice){
  if(legendBlock154(a)||i!==legendState154(a).step||!a.stages[i]||(choice!==0&&choice!==1))return false;
  var s=legendState154(a),q=a.stages[i];
  if(!i&&!useAction())return false;
  if(choice!==q[3]){
    s.failed=curYear();s.step=0;
    log(a.name+' · '+q[4]+' Try again next year.','bad');save();return false;
  }
  s.step++;
  if(s.step===a.stages.length){
    var id=SG_ROOT[a.key];
    S.learned[id]=1;sgSync();s.year=curYear();
    log('Story trial · '+a.name+'. Learned '+OPEN_BY_ID[id].name+'. The rest of the tree is now visible in Skills.','good');
  }
  save();return true;
}
function legendTrial154(a){
  var id=SG_ROOT[a.key],n=OPEN_BY_ID[id],s=legendState154(a),i=s.step,block=legendBlock154(a);
  if(S.learned[id]){
    var g=SG_BY_NODE[id];
    queueModal({title:a.name,text:g.n.map(function(x){var z=OPEN_BY_ID[x[0]];return z.name+' · '+(nodeBlock(z)||'Available');}).join('\n'),choices:[
      {text:'View skill tree',fn:function(){TR.lib=false;TR.clan='all';TR.branch=n.branch;TR.sel=id;render();}},
      {text:'Back',fn:legendMenu154}]});return;
  }
  var p=heritage154(),intro=a.intro;
  if(a.key==='ftg')intro=(p.startsWith('Tobirama')?'A page from your father’s notes reads, “First, plan the return.” ':'An old space-time scroll sets a test. ')+intro;
  if(block){queueModal({title:a.name,text:intro+'\n\n'+block,choices:[{text:'Back',fn:legendMenu154}]});return;}
  var q=a.stages[i];
  queueModal({title:a.name+' · '+(i+1)+'/2',text:intro+'\n\n'+q[0]+(i?'':'\n\nThe first answer costs 1 action. A mistake means waiting a year.'),choices:[0,1].map(function(c){
    return {text:q[c+1],fn:function(){
      if(legendAnswer154(a,i,c)){
        if(s.step<a.stages.length)legendTrial154(a);
        else {TR.lib=false;TR.clan='all';TR.branch=n.branch;TR.sel=id;render();queueModal({title:n.name+' learned',text:q[4]+' '+(a.key==='ftg'?'The Mark is your first lesson. Train Clan mastery to 5 and reach Jōnin to learn the core technique.':'Your new skill tree is open.'),choices:[{text:'Continue'}]});}
      }else queueModal({title:'Try again next year',text:q[4],choices:[{text:'Continue'}]});
    }};
  }).concat([{text:'Leave for now'}])});
}
function legendMenu154(){
  sgSync();
  queueModal({title:'Story trials',text:[heritage154(),'Two decisions unlock the first technique. Learn the rest through mastery and rank.'].filter(Boolean).join('\n'),choices:legends154.map(function(a){
    return {text:a.name+' · '+(legendBlock154(a)||(legendState154(a).step?'Resume':'1 action')),fn:function(){legendTrial154(a);}};
  }).concat([{text:'Close'}])});
}
var legendSkills154=skillsTab;
skillsTab=function(){sgSync();return (TR.lib?'':'<button type="button" class="btn" id="story154" style="margin:2px 10px 5px;padding:7px;width:auto">📜 Story trials · Flying Thunder God &amp; more</button>')+legendSkills154.apply(this,arguments);};
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('click',function(e){
  if(S&&e.target.id==='story154'&&!modalOn)legendMenu154();
});
var legendBirth154=newLife;
newLife=function(){var r=legendBirth154.apply(this,arguments);if(S&&heritage154())save();return r;};
var legendAge154=ageUp;
ageUp=function(){var r=legendAge154.apply(this,arguments);if(S&&heritage154())save();return r;};
var legendRender154=render;
render=function(){if(S&&S.myNode&&S.alive&&S.learned){heritage154();}return legendRender154.apply(this,arguments);};
