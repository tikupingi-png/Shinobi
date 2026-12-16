/* ---------- Modes (modes.js, v0.4.7): Tailed Beast Mode, Sage Mode, Lightning Chakra Mode ----------
   Inlined after rasengan.js (MODES placeholder). Each mode is a jutsu in a "⚡ Modes" branch of the skill tree, unlocked by story:
   - Lightning Chakra Mode: Lightning mastery 4. 25% of max chakra, 4 turns: +40% Taijutsu damage, -15% damage taken, +speed.
   - Sage Mode: Jōnin+ with Lv 40+ train 3 years with the toads, snakes or slugs (small risk of turning to stone each year).
     In a fight: one turn gathering nature energy, then +50% damage and better dodging for 5 turns. Once per fight.
   - Tailed Beast Mode: jinchūriki only (S.jin). Bond 0-39 Version 1 (+30%, 20% loss of control), 40-79 Version 2 (+45%, 10%),
     80+ full mode (+60%, chakra shield, Tailed Beast Bomb 3000). 4 turns, once per fight.
   State: S.modes={sage,lightning,train:{y,n,where}}; S.jin={b:beast,bond,y}. */
var MD_T={
 tq_mode_lightning:{n:'Lightning Chakra Mode',r:'A',t:'ninjutsu',na:'lightning',c:0,cd:99,e:[{k:'b',st:'speed',v:30,t:4}],p:0,g:'buf',cl:'canon',o:1,x:1,d:'Lightning chakra coats your body: +40% Taijutsu damage, 15% less damage taken and more speed for 4 turns. Costs a quarter of your chakra.'},
 tq_mode_sage:{n:'Sage Mode',r:'S',t:'ninjutsu',na:null,c:0,cd:99,e:[{k:'b',st:'perception',v:25,t:6}],p:0,g:'buf',cl:'canon',o:1,x:1,d:'One turn to gather nature energy, then +50% to all damage and much better dodging for 5 turns. Once per fight.'},
 tq_mode_bijuu:{n:'Tailed Beast Mode',r:'S',t:'ninjutsu',na:null,c:0,cd:99,e:[{k:'b',st:'strength',v:30,t:4}],p:0,g:'buf',cl:'canon',o:1,x:1,d:'Your tailed beast’s chakra cloaks you for 4 turns. Version 1: +30%, Version 2: +45%, full mode: +60% and a chakra shield. With a weak bond you may lose control.'},
 tq_bijuu_bomb:{n:'Tailed Beast Bomb',r:'S',t:'ninjutsu',na:null,c:300,cd:4,e:[{k:'d',p:3000,s:'ninjutsu'}],p:3000,g:'off',cl:'canon',o:1,x:1,d:'A compressed ball of black and white chakra: 3000 power. Only in full Tailed Beast Mode.'}};
var MD_N=[['st_mode_lightning','tq_mode_lightning','A'],['st_mode_sage','tq_mode_sage','S'],['st_mode_bijuu','tq_mode_bijuu','S'],['st_bijuu_bomb','tq_bijuu_bomb','S']];
var MD_BEAST={village_suna:['One-Tail',1],village_kumo:['Two-Tails',2],village_kiri:['Three-Tails',3],village_iwa:['Four-Tails',4],village_taki:['Seven-Tails',7],village_konoha:['Nine-Tails',9]};
(function(){Object.keys(MD_T).forEach(function(k){if(!D.techs[k])D.techs[k]=MD_T[k];});OPEN_BR.modes='⚡ Modes';
  MD_N.forEach(function(x){if(OPEN_BY_ID[x[0]])return;var n={id:x[0],type:'technique',name:MD_T[x[1]].n,rank:x[2],branch:'modes',technique_ids:[x[1]],requires:x[0]==='st_bijuu_bomb'?['st_mode_bijuu']:[],requirements:{min_level:1,min_stats:{}},sp_cost:0,open:1,src:'modes',md:1,rg:1};OPEN_NODES.push(n);OPEN_BY_ID[n.id]=n;});})();
function mdS(){if(!S)return null;if(!S.modes||typeof S.modes!=='object')S.modes={};return S.modes;}
function mdUnlock(ids,why){S.lib=S.lib||{};var nw=0;ids.forEach(function(id){if(!S.lib[id]){S.lib[id]=1;nw++;}if(!S.learned[id])S.learned[id]=1;});if(nw){log(why,'good');save();}}
function mdBond(){return S&&S.jin?clamp(S.jin.bond||0,0,100):0;}
function mdVer(){var b=mdBond();return b>=80?3:b>=40?2:1;}
/* the mode nodes are unlocked (and learned) by story, never by the Library or mastery */
var _mdBlock=nodeBlock;nodeBlock=function(n){if(n&&n.md){if(S.learned[n.id])return 'learned';return n.id==='st_mode_lightning'?'Lightning mastery 4':n.id==='st_mode_sage'?'Train Sage Mode on a sacred mountain':'Jinchūriki only';}return _mdBlock.apply(this,arguments);};
var _mdVis=nodeVisible;nodeVisible=function(n){if(n&&n.md)return !!(S&&S.learned[n.id]);return _mdVis.apply(this,arguments);};

function mdYear(){if(!S||!S.alive)return;var m=mdS(),y=curYear();
  // Lightning Chakra Mode: Lightning mastery 4
  if(!S.learned.st_mode_lightning&&S.mast&&S.mast.lightning&&S.mast.lightning.lv>=4)mdUnlock(['st_mode_lightning'],'⚡ Your lightning chakra runs over your skin like armour: you have mastered Lightning Chakra Mode.');
  // Sage Mode training: 3 years at a sacred place
  var tr=m.train;
  if(!S.learned.st_mode_sage&&!tr&&(RANK_IDX[S.rank]||0)>=5&&S.level>=40&&S.age>=16&&m.sageAsk!==S.age&&(S.age%3===0||R()<0.2)){m.sageAsk=S.age;
    var where=S.village==='village_konoha'?(R()<0.6?'Mount Myōboku with the toads':'Shikkotsu Forest with the slugs'):pickA(['Ryūchi Cave with the snakes','Mount Myōboku with the toads','Shikkotsu Forest with the slugs']);
    queueModal({title:'🐸 Sage training',text:'A summoning elder offers to teach you to gather nature energy at '+where+'. It takes three years, and those who fail turn to stone.',choices:[
      {text:'🐸 Begin the training',fn:function(){m.train={n:0,where:where};log('🐸 You begin Sage training at '+where+'.','info');}},{text:'✋ Not now'}]});}
  else if(tr&&!S.learned.st_mode_sage){tr.n++;
    if(R()<0.02){die('Turned to stone during Sage training at '+tr.where);return;}
    if(tr.n>=3){delete m.train;m.sage=1;mdUnlock(['st_mode_sage'],'🐸 Orange pigment rings your eyes. You have mastered Sage Mode at '+tr.where+'.');}
    else log('🐸 Sage training, year '+tr.n+' of 3. You sit still under the waterfall and feel the world breathe.','info');}
  // jinchūriki: rare at birth in a village with a beast, or chosen by the Kage
  var vb=MD_BEAST[S.village];
  if(!S.jin&&vb&&!m.jinRoll&&S.age<=1){m.jinRoll=1;if(R()<0.03){S.jin={b:vb[0],n:vb[1],bond:5,y:y};mdUnlock(['st_mode_bijuu'],'🦊 As a baby you were made a jinchūriki: the '+vb[0]+' is sealed inside you. People in the village stare at you.');S.rep=Math.max(0,S.rep-5);}}
  if(!S.jin&&vb&&(RANK_IDX[S.rank]||0)>=3&&S.rep>=60&&S.age>=16&&R()<0.02){S.jin={b:vb[0],n:vb[1],bond:15,y:y};mdUnlock(['st_mode_bijuu'],'🦊 The old jinchūriki has died. The Kage chooses you to carry the '+vb[0]+'.');}
  if(S.jin){S.jin.bond=clamp((S.jin.bond||0)+2,0,100);if(S.jin.bond>=80&&!S.learned.st_bijuu_bomb)mdUnlock(['st_bijuu_bomb'],'🦊 The '+S.jin.b+' finally trusts you. Together you can take full Tailed Beast Mode and fire a Tailed Beast Bomb.');}
}
var _mdAge=ageUp;ageUp=function(){var a=S&&S.age;var r=_mdAge.apply(this,arguments);if(S&&S.alive&&S.age!==a){try{mdYear();}catch(e){if(window.SL_DEBUG)throw e;}}return r;};
/* talk with your tailed beast (menu, once a year) */
function mdTalk(){if(!S||!S.jin)return;if(S.jin.ty===S.age){toast('You already spoke with the '+S.jin.b+' this year.');return;}S.jin.ty=S.age;var g=ri(6,14);S.jin.bond=clamp(S.jin.bond+g,0,100);
  log('🦊 You sit in the sewer of your mind and talk with the '+S.jin.b+'. Bond '+S.jin.bond+'/100 ('+['','Version 1','Version 2','full mode'][mdVer()]+').','info');save();render();}
var _mdMenu=menu;menu=function(){_mdMenu();var cl=$('m-close');if(!cl||!S||!S.jin)return;cl.insertAdjacentHTML('beforebegin','<button class="btn" id="m-jin">🦊 Talk with the '+esc(S.jin.b)+' ('+S.jin.bond+'/100)</button>');$('m-jin').onclick=function(){$('menu').classList.remove('on');mdTalk();};};

/* ---- combat ---- */
var MD_ACT={'t:tq_mode_lightning':'lightning','t:tq_mode_sage':'sage','t:tq_mode_bijuu':'bijuu'};
var _mdLegal=legal;legal=function(c,f){var L=_mdLegal.apply(this,arguments);return L.filter(function(x){if(x.id==='t:tq_bijuu_bomb')return !!(f.mode&&f.mode.k==='bijuu'&&f.mode.v===3&&f.mode.t>0);if(MD_ACT[x.id])return !f.mode&&!(f.modeUsed&&f.modeUsed[MD_ACT[x.id]]);return true;});};
var _mdDo=doAction;doAction=function(c,f,o,act){var k=MD_ACT[act],had=f.mode;var r=_mdDo.apply(this,arguments);
  if(k&&!c.over){f.modeUsed=f.modeUsed||{};f.modeUsed[k]=1;
    if(k==='lightning'){var cc=Math.round(f.maxch*0.25);f.ch=Math.max(0,f.ch-cc);f.mode={k:k,t:4,tai:1.4,take:0.85};addMod(f,'dodge',15,4);c.log.push('⚡ Lightning crackles over '+(f.isP?'your':f.name+'’s')+' body: Lightning Chakra Mode (-'+cc+' chakra).');}
    else if(k==='sage'){f.mode={k:k,t:6,gather:1,all:1.5};c.log.push('🐸 '+(f.isP?'You stand':f.name+' stands')+' still, gathering nature energy...');}
    else if(k==='bijuu'){var v=f.isP?mdVer():3,mult=[1,1.3,1.45,1.6][v];f.mode={k:k,t:4,v:v,all:mult};if(v===3){var sv=Math.round(f.maxhp*0.3);f.shield+=sv;f.shT=Math.max(f.shT,4);}
      c.log.push('🦊 '+(f.isP?'You take':f.name+' takes')+' '+(v===3?'full Tailed Beast Mode':'Version '+v)+' (+'+Math.round((mult-1)*100)+'% damage'+(v===3?', chakra shield':'')+').');}}
  else if(f.mode&&had===f.mode&&!c.over){var m=f.mode;
    if(m.gather){m.gather=0;addMod(f,'dodge',25,5);f.sageOn=1;c.log.push('🐸 Sage Mode: '+(f.isP?'your':f.name+'’s')+' eyes ring with orange. +50% damage for 5 turns.');}
    else{m.t--;if(m.k==='bijuu'&&m.v<3&&R()<(m.v===1?0.2:0.1)){var d=Math.round(f.maxhp*0.06);f.hp=Math.max(1,f.hp-d);c.log.push('🦊 The beast’s chakra burns out of control (-'+d+' HP).');}}
    if(m.t<=0){f.mode=null;f.sageOn=0;c.log.push('💨 '+(f.isP?'Your':f.name+'’s')+' '+({lightning:'Lightning Chakra Mode',sage:'Sage Mode',bijuu:'Tailed Beast Mode'})[m.k]+' fades.');}}
  return r;};
var _mdDD=dealDamage;dealDamage=function(c,att,def,power,scale,noDodge){var m=att&&att.mode,p=power;
  if(m&&!m.gather){if(m.all)p*=m.all;if(m.tai&&scale==='taijutsu')p*=m.tai;}
  if(def&&def.mode&&def.mode.take)p*=def.mode.take;return _mdDD.call(this,c,att,def,p,scale,noDodge);};
try{combatAPI.legal=legal;}catch(e){}
