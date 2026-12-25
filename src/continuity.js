/* One world across generations. Keep combat and personal postings local to each life. */
var SUCCESSION=(function(){
  var previous=continueAs,card=childCard,can=chCan;
  chCan=function(id){
    var c=can(id);
    return c.ok&&(S.crisis?.active||S.ep?.cur||S.en?.cur||S.jin?.bk?.cur)?{ok:false,why:'Finish the current event before retiring.'}:c;
  };
  ChildSwitch.can=chCan;
  function lessons(){
    return Object.keys(D.techs).filter(LEGACY_NOTES.teachable).filter(function(t){
      return S.learned[TC_TECH[t]?.n?.id]||S.learned[tcCopyId(t)];
    }).sort(function(a,b){return 'SABCD'.indexOf(D.techs[a].r)-'SABCD'.indexOf(D.techs[b].r);}).slice(0,5);
  }
  continueAs=function(id){
    var p=S,k=chKid(id);if(!k||!k.alive)return false;
    var book=lessons(),state={},retiring=!!chLiving;
    ['world','wmap','gw','wt','wars','ws'].forEach(function(key){
      if(p[key]!=null)state[key]=JSON.parse(JSON.stringify(p[key]));
    });
    if(state.wt)delete state.wt.post;
    var r=previous.apply(this,arguments);
    if(!r||S===p)return r;
    Object.assign(S,state);
    S.legacyDrill={name:p.name,stats:['stamina','speed','chakra_control'].map(function(s){return [s,clamp(Math.round((p.stats[s]||0)/15),2,7)];})};
    if(book.length){
      var notes=S.legacyNotes||(S.legacyNotes={shelf:{},work:{}});
      notes.shelf['generation_'+p.gen]={t:p.name+'’s field manual',by:p.name,how:'family heirloom',pages:book,y:curYear()};
      log('📓 Study '+p.name+'’s field manual in Skills → Notes.','good');
    }
    var parent=S.family.find(function(f){return f.id==='f_p1';});
    if(parent){parent.alive=retiring;parent.rel=k.rel??parent.rel;parent.retired=retiring;}
    if(typeof GWV!=='undefined'){GWV.recolor=true;GWV.dirty=2;}
    save();if(!HEADLESS)render();return r;
  };
  famAPI.continueAs=continueAs;
  function drill(i){
    var d=S.legacyDrill,pair=d?.stats[i];if(!pair||d.choice||S.age<6||!S.alive||S.crisis?.active||S.stats[pair[0]]>=100||!useTrain())return false;
    d.choice=pair[0];S.stats[d.choice]=Math.min(100,S.stats[d.choice]+pair[1]);
    var f=S.family.find(function(f){return f.id==='f_p1'&&f.alive;});
    if(f)f.rel=Math.min(100,(f.rel||0)+6);
    log((f?'You train beside '+f.name:'You follow the drills in '+d.name+'’s handwriting')+'. Your '+d.choice.replace('_',' ')+' improves.','good');
    save();if(!HEADLESS)render();return true;
  }
  childCard=function(){
    var h=card().replace('Next generation','Retire &amp; choose an heir').replaceAll('Switch to ','Retire as '+esc(S.name)+' · Play as '),d=S.legacyDrill;
    if(!d||d.choice||!S.alive||S.age<6)return h;
    return '<h3>Family training</h3><div class="card">Choose one of '+esc(d.name)+'’s drills · 1 training point'+d.stats.map(function(pair,i){
      return '<button class="btn" data-heir-drill="'+i+'" '+(S.stats[pair[0]]>=100||trainLeft()<1?'disabled':'')+'>'+['Endurance run','Footwork','Leaf balancing'][i]+' · +'+Math.min(100-S.stats[pair[0]],pair[1])+' '+pair[0].replace('_',' ')+'</button>';
    }).join('')+'</div>'+h;
  };
  window.childCard=ChildSwitch.card=childCard;
  if(!HEADLESS)document.addEventListener('click',function(e){var b=e.target.closest('[data-heir-drill]');if(b)drill(+b.dataset.heirDrill);});
  return {drill:drill,lessons:lessons};
})();
(function(){
 var advance=ageUp,people=peopleTab;
 function family(){return S.family.filter(function(f){return f.alive&&f.age>=0;});}
 function aim(f){return ['stamina','speed','chakra_control'][Array.from(f.name).reduce(function(n,c){return n+c.charCodeAt(0);},0)%3];}
 function role(f){return {stamina:'front-line defender',speed:'scout',chakra_control:'medic'}[aim(f)];}
 ageUp=function(){
   var p=S,y=curYear(),rank=S.rank,kg=Object.keys(S.kg||{}),r=advance.apply(this,arguments);
   if(S!==p||!S.alive||curYear()===y)return r;
   var newGift=Object.keys(S.kg||{}).find(function(t){return !kg.includes(t);});
   family().forEach(function(f){
     if(f.sib&&f.age>=6)f.familyPractice=Math.min(10,(f.familyPractice||0)+1);
     if(!/^(father|mother)$/i.test(f.role))return;
     if(!newGift&&rank===S.rank)return;
     var words=newGift?'“You frightened yourself a little, didn’t you? Show me how you brought it under control.”':'“I kept your first pair of sandals. Now look at you, '+rankTitle()+'. ”';
     if(f.rel<40)words='“I heard the news from someone else. I wish you’d told me yourself.”';
     log(f.name+' • '+words,'info');f.rel=Math.min(100,f.rel+2);
   });save();return r;
 };
 peopleTab=function(){
   var h=people.apply(this,arguments),siblings=family().filter(function(f){return f.sib&&f.age>=6;});
   if(!siblings.length||S.age<6)return h;
   return h+'<h3>Sibling training</h3>'+siblings.map(function(f){
     return '<div class="card"><b>'+esc(f.name)+'</b> · Aspiring '+role(f)+' · Practice '+(f.familyPractice||0)+'/10<br>'+ (f.rel<45?'Rival':'Training partner')+' · '+aim(f).replace('_',' ')+'<button class="btn" data-sibling="'+esc(f.id)+'" '+(S.sibYear===curYear()||trainLeft()<1?'disabled':'')+'>Train together · 1 training point</button></div>';
   }).join('');
 };
 if(!HEADLESS)document.addEventListener('click',function(e){
   var b=e.target.closest('[data-sibling]');if(!b||S.sibYear===curYear()||S.crisis?.active)return;
   var f=family().find(function(f){return f.sib&&f.id===b.dataset.sibling;});if(!f||!useTrain())return;
   S.sibYear=curYear();f.familyPractice=Math.min(10,(f.familyPractice||0)+2);
   var a=aim(f),gain=f.familyPractice>=8?3:2;
   S.stats[a]=Math.min(100,S.stats[a]+gain);f.rel=Math.min(100,f.rel+5);
   log('You work on '+a.replace('_',' ')+' with '+f.name+'. Your bond grows.','good');save();render();
 });
})();
