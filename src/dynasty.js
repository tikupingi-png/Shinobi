/* ---------- Eyes, bloodlines and dynasty (dynasty.js, v0.5.142+). Tiku said "Build" to ideas 1-8 (Dec 19):
   1 eye inheritance log on each kid's card, 2 eye bonding + visions, 3 bloodline mixing chart, 4 mutation kids,
   5 dynasty screen, 6 ancestor spirits, 7 heirloom names, 8 grandkids you train in old age.
   Prefix dy*, state S.dy {eh:{kg:[{n,g,a,how,t,d}]}, eb:{kg:{b,d,y,v}}, line:[head records], shY, mut, forceMut}, api window.DY.
   S.dy is carried to the heir by continueAs (whole lineage). ---------- */
function dyS(s){s=s||S;if(!s)return {};if(!s.dy||typeof s.dy!=='object')s.dy={};var d=s.dy;d.eh=d.eh||{};d.eb=d.eb||{};d.line=d.line||[];return d;}
var DY_EYES={kg_sharingan:1,kg_mangekyo_sharingan:1,kg_eternal_mangekyo_sharingan:1,kg_byakugan:1,kg_tenseigan:1,kg_rinnegan:1,kg_rinne_sharingan:1};
function dyEye(kg){return !!DY_EYES[kg]||!!(D.kgs[kg]&&D.kgs[kg].t==='dojutsu');}
function dyKgN(kg){return (D.kgs[kg]&&D.kgs[kg].name)||String(kg).replace(/^kg_/,'').replace(/_/g,' ');}
function dyFirst(n){return String(n||'').split(' ')[0];}

/* ===== Idea 1: eye inheritance log. Every eye your line awakens or receives is written down with how it happened. ===== */
function dyEhAdd(kg,o){if(!S||!dyEye(kg))return;var L=dyS().eh[kg]=dyS().eh[kg]||[];
  for(var i=0;i<L.length;i++)if(L[i].n===S.name&&L[i].g===(S.gen||1)&&!!L[i].t===!!o.t)return;
  L.push({n:S.name,g:S.gen||1,a:S.age,y:curYear(),how:String(o.how||'').slice(0,160),t:o.t?1:0,d:o.d||null});if(L.length>12)L.splice(1,1);}
var _dyAw=awaken;awaken=function(id,why){var had=S&&hasKG(id);var r=_dyAw.apply(this,arguments);
  try{if(r&&!had&&S&&hasKG(id)&&!(S.eyeTaken&&S.eyeTaken[id]))dyEhAdd(id,{how:why||'awakened in battle'});}catch(e){if(window.SL_DEBUG)throw e;}return r;};
/* transplants: who the eye came from (eyes.js keeps the donor in S._eyD until its own wrapper reads it) */
var _dyTE=takeEyes;takeEyes=function(kg,from){var d=S&&S._eyD?{n:S._eyD.n,cid:S._eyD.cid}:null,had=S&&hasKG(kg);var r=_dyTE.apply(this,arguments);
  try{if(S&&!had&&hasKG(kg)){var dn=(d&&d.n)||(typeof from==='string'&&from)||'a fallen shinobi';dyEhAdd(kg,{how:'transplanted from '+dn,t:1,d:dn});dyBondStart(kg,dn,d&&d.cid);}}catch(e){if(window.SL_DEBUG)throw e;}return r;};
try{combatAPI.takeEyes=takeEyes;}catch(e){}
if(typeof eyTransplant==='function'){var _dyTP=eyTransplant;eyTransplant=function(kg,from){var had=S&&hasKG(kg);var r=_dyTP.apply(this,arguments);
  try{if(S&&!had&&hasKG(kg)){var dn=(typeof from==='string'&&from)||'a fallen shinobi';dyEhAdd(kg,{how:'transplanted from '+dn,t:1,d:dn});dyBondStart(kg,dn);}}catch(e){if(window.SL_DEBUG)throw e;}return r;};try{EY.transplant=eyTransplant;}catch(e){}}
function dyRel(g){var d=(S.gen||1)-g;return d<=0?'you':d===1?'your parent':d===2?'your grandparent':d===3?'your great-grandparent':'an ancestor ('+d+' generations back)';}
function dyEyeLine(kg){var L=(dyS().eh[kg]||[]).filter(function(x){return !x.t;});return L;}
/* what the People-tab card shows for one child */
function dyKidEyes(k){var out=[],seen={};
  Object.keys(k.destiny||{}).concat(Object.keys(S.kg||{})).forEach(function(kg){if(seen[kg]||!dyEye(kg))return;seen[kg]=1;
    var inBlood=!!(k.destiny&&k.destiny[kg]),L=dyEyeLine(kg),tr=S.eyeTaken&&S.eyeTaken[kg];
    if(!inBlood&&!L.length)return;
    if(!inBlood&&tr)return; // your transplant is not in their blood
    var t='<b>'+esc(dyKgN(kg))+'</b>'+(inBlood?' (in the blood)':' (dormant: your line carried it, '+esc(dyFirst(k.name))+' may not)');
    if(L.length)t+=': '+L.map(function(x){return esc(dyFirst(x.n))+' ('+dyRel(x.g)+', at '+x.a+(x.how?': '+esc(x.how.replace(/\.$/,'')):'')+')';}).join(' → ');
    else t+=': the first of your line, from '+esc(Object.keys(k.blood||{}).filter(function(c){return CLAN[c]&&(CLAN[c].kg||[]).indexOf(kg)>=0;}).map(cname).join(' / ')||'their blood')+'.';
    out.push(t);});
  try{var g=S.giftedEyes&&S.giftedEyes['k:'+k.id];if(g)out.push('<b>'+esc(g.label||'Gifted eyes')+'</b>: a gift from '+esc(g.fromName||'an ally')+(g.giftedYear!=null?' (year '+g.giftedYear+')':'')+'. They will be transplanted if '+esc(dyFirst(k.name))+' becomes the heir.');}catch(e){}
  return out;}
var _dyFam=famPeopleHTML;famPeopleHTML=function(){var h=_dyFam.apply(this,arguments);try{(S.kids||[]).forEach(function(k){var L=dyKidEyes(k);if(!L.length)return;
    var box='<div class="muted dy-eyes" style="font-size:12px;margin-top:4px">👁️ <b>Eye inheritance</b><br>'+L.join('<br>')+'</div>';
    var re=new RegExp('(<button class="chip actchip" style="margin-top:6px" data-a="kidtime" data-g="'+k.id+'">)');
    if(re.test(h))h=h.replace(re,box+'$1');else{var re2=new RegExp('(<b>'+esc(k.name).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'</b>)');h=h.replace(re2,'$1'+box);}});}catch(e){if(window.SL_DEBUG)throw e;}return h;};

/* ===== Idea 2: eye bonding. A transplanted eye grows stronger every year you carry it; the old owner's memories come as visions. ===== */
var DY_BT=[25,50,75,100];
var DY_VIS={
  kg_sharingan:['a boy crying over a grave while rain fills the tomoe in his eyes','a kunai copied mid-air, then thrown back','a mother humming a lullaby in a house that burned down later'],
  kg_mangekyo_sharingan:['a friend’s face in the last second before the light left it','black flames that would not stop, and a voice begging them to','a moon so close it filled the sky'],
  kg_byakugan:['the whole village seen through walls at dawn, every chakra point lit like lanterns','a branch-family seal burning on a forehead','sixty-four palms, counted one by one'],
  kg_rinnegan:['six bodies moving as one','a rain that never ends over a grey city','the voice of a sage under a dead tree'],
  kg_tenseigan:['a pale moon rising inside a cave','white light pouring out of an old man’s hands'],
  _:['a battlefield from someone else’s height','a promise made to someone you have never met','the last thing these eyes saw before they were taken']};
function dyBondStart(kg,dn,cid){var e=dyS().eb;if(e[kg])return;e[kg]={b:0,d:dn||'its first owner',cid:cid||null,y:curYear(),v:0};}
function dyBondEnsure(){if(!S||!S.eyeTaken)return;Object.keys(S.eyeTaken).forEach(function(kg){if(S.eyeTaken[kg]&&hasKG(kg))dyBondStart(kg,'its first owner');});}
function dyVision(kg,o){var P=DY_VIS[kg]||(/mangekyo/.test(kg)?DY_VIS.kg_mangekyo_sharingan:/sharingan/.test(kg)?DY_VIS.kg_sharingan:DY_VIS._),i=o.v%P.length;o.v++;return P[i];}
function dyBondUp(kg,o,tier){var nm=dyKgN(kg),vis=dyVision(kg,o),rw='';
  if(tier===25){try{addMastery(kg,8);}catch(e){}rw='The eye answers faster now (+8 '+nm+' mastery).';}
  if(tier===50){try{var m=mtGet('eye:'+kg);if(m.lv<mtCap()){m.lv++;m.xp=0;}}catch(e){}rw='Your body stops fighting the eye (+1 '+nm+' mastery level, up to your cap).';}
  if(tier===75){rw='It no longer feels borrowed. Transplant strain from this eye is halved from now on.';}
  if(tier===100){try{addMastery(kg,15);}catch(e){}rw='The eye is fully yours. '+dyFirst(o.d)+'’s last memory settles, and the visions stop (+15 '+nm+' mastery).';}
  log('👁️ Eye bond '+tier+'/100 with '+o.d+'’s '+nm+'. A vision: '+vis+'.','kg');try{tlAdd('👁️ Eye bond '+tier+' with '+o.d+'’s '+nm,'kg');}catch(e){}
  if(!HEADLESS)queueModal({title:'👁️ A vision through '+o.d+'’s eyes',text:'Bond '+tier+'/100 with the '+nm+' you carry.\n\nFor a moment you see '+vis+'. It is not your memory. It is '+o.d+'’s.\n\n'+rw,choices:[{text:'Continue'}]});}
function dyBondYear(){dyBondEnsure();var e=dyS().eb,wins=(S.combats&&S.combats.w)||0,dw=Math.max(0,wins-(dyS().w0||wins));dyS().w0=wins;
  Object.keys(e).forEach(function(kg){var o=e[kg];if(!hasKG(kg)||o.b>=100)return;var old=o.b;o.b=Math.min(100,o.b+ri(6,10)+Math.min(6,dw));
    DY_BT.forEach(function(t){if(old<t&&o.b>=t)dyBondUp(kg,o,t);});});
  // bond 75+: the borrowed Mangekyō strains half as much (eyes.js adds +12 a year)
  try{var bm=e.kg_mangekyo_sharingan||e.kg_sharingan;if(bm&&bm.b>=75&&typeof eyBorrowed==='function'&&eyBorrowed())S.strain=Math.max(0,(S.strain||0)-6);}catch(x){}}
function dyBondHTML(){var e=dyS().eb,ks=Object.keys(e).filter(function(kg){return hasKG(kg);});if(!ks.length)return '';
  return '<div class="card"><b>👁️ Eye bond</b><div class="muted" style="font-size:12px">A transplanted eye grows into you. Visions at 25, 50, 75 and 100.</div>'+ks.map(function(kg){var o=e[kg];
    return '<div class="muted">'+esc(dyKgN(kg))+' of '+esc(o.d)+': <b>'+o.b+'/100</b>'+(o.b>=100?' · fully yours':o.b>=75?' · half strain':'')+'</div><div class="bar"><i style="width:'+o.b+'%"></i></div>';}).join('')+'</div>';}

/* yearly hooks */
var _dyAge=ageUp;ageUp=function(){var a=S&&S.age,r=_dyAge.apply(this,arguments);try{if(S&&S.alive&&S.age!==a)dyYear();}catch(e){if(window.SL_DEBUG)throw e;}return r;};
var DY_YEAR=[function(){dyBondYear();}];
function dyYear(){DY_YEAR.forEach(function(f){try{f();}catch(e){if(window.SL_DEBUG)throw e;}});}

/* the whole lineage record goes to the heir */
var _dyCont=continueAs;continueAs=function(kidId,clanId){var old=S,keep=old?JSON.parse(JSON.stringify(dyS(old))):null,pre=null;
  try{if(old)pre=DY_PRE.map(function(f){return f(old,kidId);});}catch(e){if(window.SL_DEBUG)throw e;}
  var r=_dyCont.apply(this,arguments);
  try{if(r!==false&&S&&S!==old&&keep){var d={eh:keep.eh||{},line:keep.line||[],eb:{}};S.dy=d;
    // a gifted / inherited transplant keeps its bond history only if it is the same eye going into the same body: not the case for an heir
    DY_POST.forEach(function(f,i){f(old,S,pre&&pre[i],kidId);});save();}}catch(e){if(window.SL_DEBUG)throw e;}return r;};
var DY_PRE=[],DY_POST=[];
try{famAPI.continueAs=continueAs;}catch(e){}

var DY={s:dyS,kidEyes:dyKidEyes,ehAdd:dyEhAdd,bondYear:dyBondYear,bondHTML:dyBondHTML,year:dyYear,famHTML:function(){return famPeopleHTML();}};window.DY=DY;
var _dyBT=bloodTab;bloodTab=function(){var h=_dyBT.apply(this,arguments);try{h+=dyBondHTML();}catch(e){if(window.SL_DEBUG)throw e;}return h;};

/* ===== Idea 4: mutation kids. A rare child wakes a brand-new mix of two bloodlines (both sources must be in the family). ===== */
var DY_MUT={
 verdant:{a:'kg_mokuton',b:'kg_sharingan',n:'Verdant Sharingan',e:'🌿👁️',d:'Wood chakra flows through Sharingan eyes: illusions take root like trees.',
  t:[['tq_dym_verdant_a','Thousand-Petal Illusion','A','genjutsu',140,[{k:'d',p:800,s:'genjutsu'},{k:'t',s:'bound',c:0.6,t:2}],'Petals fall in the Sharingan’s gaze and become roots that bind. 800 power, may bind.'],
     ['tq_dym_verdant_s','Wooden Susanoo','S','kekkei_genkai',300,[{k:'s',v:1600,t:3},{k:'d',p:1700,s:'ninjutsu'}],'A Susanoo of living wood rises around you. Shield 1600 and a 1700-power strike.']]},
 frost:{a:'kg_byakugan',b:'kg_ice_release',n:'Frost Byakugan',e:'❄️👁️',d:'The Byakugan sees chakra points; the ice freezes them shut.',
  t:[['tq_dym_frost_a','Frozen Trigram Palms','A','taijutsu',120,[{k:'d',p:780,s:'taijutsu'},{k:'t',s:'frozen',c:0.5,t:2}],'Every palm leaves ice inside a chakra point. 780 power, may freeze.'],
     ['tq_dym_frost_s','Absolute Zero Rotation','S','kekkei_genkai',280,[{k:'s',v:900,t:2},{k:'d',p:1600,s:'ninjutsu'},{k:'t',s:'frozen',c:0.6,t:2}],'A spinning dome of frost: shield 900, then 1600 power that may freeze.']]},
 ember:{a:'kg_sharingan',b:'kg_lava_release',n:'Ember Sharingan',e:'🌋👁️',d:'Eyes that burn red-hot: the Sharingan reads a jutsu, the lava answers it.',
  t:[['tq_dym_ember_a','Molten Gaze','A','dojutsu',130,[{k:'d',p:820,s:'ninjutsu'},{k:'t',s:'burning',c:0.6,t:3}],'Your stare sets the ground under them to magma. 820 power, burns.'],
     ['tq_dym_ember_s','Caldera Illusion','S','genjutsu',290,[{k:'d',p:1700,s:'genjutsu'},{k:'t',s:'paralysed',c:0.5,t:2}],'They believe they are standing in a volcano. Then they are. 1700 power, may paralyse.']]},
 ironwood:{a:'kg_shikotsumyaku',b:'kg_mokuton',n:'Ironwood Bones',e:'🦴🌿',d:'Bones that grow like trees and harden like iron.',
  t:[['tq_dym_ironwood_a','Ironwood Spine Lance','A','kekkei_genkai',120,[{k:'d',p:800,s:'taijutsu'},{k:'t',s:'bleeding',c:0.6,t:3}],'A spear of bone and root bursts from your back. 800 power, bleeding.'],
     ['tq_dym_ironwood_s','Forest of Bone and Root','S','kekkei_genkai',300,[{k:'d',p:1750,s:'ninjutsu'},{k:'t',s:'bound',c:0.5,t:2}],'The whole field becomes a forest of bone trees. 1750 power, may bind.']]},
 desert:{a:'kg_byakugan',b:'kg_sand_release',n:'Desert Byakugan',e:'🏜️👁️',d:'The Byakugan follows every grain of sand for miles.',
  t:[['tq_dym_desert_a','Hundred-Mile Sand Sight','A','sensory',100,[{k:'b',st:'accuracy',v:35,t:3},{k:'s',v:500,t:2}],'Sand and sight become one: +35 accuracy and a 500 sand shield.'],
     ['tq_dym_desert_s','Eight Trigrams Sand Coffin','S','kekkei_genkai',280,[{k:'d',p:1650,s:'ninjutsu'},{k:'t',s:'crushed',c:0.5,t:2}],'Sand closes on all 64 chakra points at once. 1650 power, may crush.']]},
 glacier:{a:'kg_tsunami_release',b:'kg_ice_release',n:'Glacier Tide',e:'🌊❄️',d:'A wave that freezes as it falls.',
  t:[['tq_dym_glacier_a','Frozen Wave','A','kekkei_genkai',130,[{k:'d',p:800,s:'ninjutsu'},{k:'t',s:'slowed',c:0.7,t:3}],'A tidal wave freezes mid-crash on top of them. 800 power, slows.'],
     ['tq_dym_glacier_s','Ice Age Deluge','S','kekkei_genkai',300,[{k:'d',p:1750,s:'ninjutsu'},{k:'t',s:'frozen',c:0.6,t:2}],'An ocean falls and becomes a glacier. 1750 power, may freeze.']]},
 twin:{a:'kg_sharingan',b:'kg_byakugan',n:'Twin Sight',e:'👁️👁️',d:'One Sharingan eye and one Byakugan eye: you see the move and the chakra behind it.',
  t:[['tq_dym_twin_a','Foresight Palm','A','taijutsu',110,[{k:'b',st:'speed',v:30,t:2},{k:'d',p:760,s:'taijutsu'}],'You see the blow before it comes and the point to strike. +30 speed, 760 power.'],
     ['tq_dym_twin_s','All-Seeing Rotation','S','dojutsu',280,[{k:'s',v:1200,t:2},{k:'d',p:1600,s:'taijutsu'},{k:'t',s:'chakra_blocked',c:0.6,t:2}],'A rotation guided by both eyes. Shield 1200, 1600 power, may block chakra.']]}};
var DY_MN={};
(function(){Object.keys(DY_MUT).forEach(function(id){var m=DY_MUT[id];if(!D.kgs[m.a]||!D.kgs[m.b]){delete DY_MUT[id];return;}
  m.t.forEach(function(t,i){if(!D.techs[t[0]])D.techs[t[0]]={n:t[1],r:t[2],t:t[3],na:null,c:t[4],cd:i?5:2,e:t[5],p:(t[5].filter(function(x){return x.k==='d';})[0]||{}).p||0,d:'Mutation ('+m.n+'). '+t[6],cl:'simulator-original',g:t[5].some(function(x){return x.k==='d';})?'off':'buf',x:1};
    var nid='dy_mut_'+id+'_'+i;DY_MN[nid]={id:nid,type:'technique',name:t[1],rank:t[2],branch:'dy_mut',technique_ids:[t[0]],requires:i?['dy_mut_'+id+'_0']:[],requirements:{min_level:i?40:1},sp_cost:0,dyMut:id};});});
  try{OPEN_BR.dy_mut='🧬 Mutation';}catch(e){}})();
var _dyFN=findNode;findNode=function(id){return DY_MN[id]||_dyFN.apply(this,arguments);};
var _dyCN=clanNodes;clanNodes=function(cid){var r=_dyCN.apply(this,arguments);try{var m=S&&S.dy&&S.dy.mut;if(m&&m.aw&&cid===S.clan){var L=Object.keys(DY_MN).filter(function(k){return DY_MN[k].dyMut===m.id;}).map(function(k){return DY_MN[k];});
    if(L.length){OPEN_BR.dy_mut='🧬 '+DY_MUT[m.id].n;r=r.concat(L);}}}catch(e){}return r;};
/* which bloodlines a person (blood + kg list) can pass on */
function dySrc(blood,kgs){var o={};(kgs||[]).forEach(function(k){o[k]=1;});Object.keys(blood||{}).forEach(function(c){if((blood[c]||0)>=15&&CLAN[c])(CLAN[c].kg||[]).forEach(function(k){o[k]=1;});});return o;}
function dyMutFor(srcA,srcB){var both={};Object.keys(srcA).forEach(function(k){both[k]=1;});Object.keys(srcB).forEach(function(k){both[k]=1;});
  return Object.keys(DY_MUT).filter(function(id){var m=DY_MUT[id];return both[m.a]&&both[m.b];});}
var DY_MUT_P=0.05;
KN_HOOKS.push(function(k){var P=S.partner;if(!P)return;var L=dyMutFor(dySrc(S.blood,Object.keys(S.kg||{})),dySrc(P.blood,P.kg||[]));var f=dyS().forceMut;
  if(!L.length&&!f)return;if(!f&&R()>=DY_MUT_P)return;delete dyS().forceMut;var id=(typeof f==='string'&&DY_MUT[f])?f:L.length?pickA(L):pickA(Object.keys(DY_MUT));
  var m=DY_MUT[id];k.mut=id;k.pot=Math.max(k.pot||1,1.3);k.destiny=k.destiny||{};[m.a,m.b].forEach(function(kg){if(!k.destiny[kg])k.destiny[kg]={per:0.3,cond:[],guaranteed:1};});
  log('🧬 Something is different about '+dyFirst(k.name)+': the healers say two bloodlines have fused in this child. A mutation: '+m.n+'.','kg');try{tlAdd('🧬 '+k.name+' was born with a mutation: '+m.n,'kg');}catch(e){}});
/* the mutation wakes between 8 and 16 (or later, once both bloodlines are there) */
function dyMutYear(){var m=dyS().mut;if(!m||!DY_MUT[m.id])return;var M=DY_MUT[m.id];
  if(!m.aw){if(S.age<8)return;if(!(S.age>=17||R()<0.3||(hasKG(M.a)&&hasKG(M.b))))return;
    [M.a,M.b].forEach(function(kg){if(!hasKG(kg))awaken(kg,'Your mutation woke: the '+M.n+' needs both bloodlines');});
    m.aw=1;S.learned=S.learned||{};S.learned['dy_mut_'+m.id+'_0']=1;
    log('🧬 '+M.e+' Your mutation awakened: '+M.n+'. '+M.d+' You learned '+M.t[0][1]+'.','kg');try{tlAdd('🧬 Mutation awakened: '+M.n,'kg');}catch(e){}
    if(!HEADLESS)queueModal({title:'🧬 '+M.n+' awakened',text:'How it happened (age '+S.age+'): the two bloodlines in you stopped fighting and became one.\n\n'+M.d+'\n\nNew jutsu: '+M.t[0][1]+' ('+M.t[0][2]+'). At level 40 you can learn '+M.t[1][1]+' ('+M.t[1][2]+') in the 🧬 Mutation branch of your clan tree.',choices:[{text:'Continue'}]});return;}
  if(S.level>=40&&!S.learned['dy_mut_'+m.id+'_1']&&R()<0.5){S.learned['dy_mut_'+m.id+'_1']=1;log('🧬 Your '+M.n+' grew stronger: you learned '+M.t[1][1]+' ('+M.t[1][2]+').','kg');}}
DY_YEAR.push(dyMutYear);
DY_PRE.push(function(old,kidId){var k=(old.kids||[]).filter(function(x){return x.id===kidId;})[0];return k&&k.mut?k.mut:null;});
DY_POST.push(function(old,N,mut){if(mut&&DY_MUT[mut])N.dy.mut={id:mut,aw:0};});
var _dyFam2=famPeopleHTML;famPeopleHTML=function(){var h=_dyFam2.apply(this,arguments);try{(S.kids||[]).forEach(function(k){if(!k.mut||!DY_MUT[k.mut])return;var M=DY_MUT[k.mut];
    var re=new RegExp('(<b>'+esc(k.name).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'</b>)');h=h.replace(re,'$1 <span class="chip d" title="'+esc(M.d)+'">🧬 '+esc(M.n)+'</span>');});}catch(e){if(window.SL_DEBUG)throw e;}return h;};

/* ===== Idea 3: bloodline mixing chart. Before you marry, see what powers your kids could get. ===== */
function dyMixCalc(bB,kgB){var cb=computeBlood(S.blood||{},bB||{}),blood=cb.blood,N=400,cnt={},any=0;
  for(var i=0;i<N;i++){var el={};Object.keys(blood).forEach(function(X){var f=CLAN[X]&&CLAN[X].fam;if(f&&f.elig){var n=cb.cnt[X]||0;el[X]=R()<(n>=2?f.elig.both:n===1?f.elig.one:f.elig.one*0.5);}});
    var d={};try{d=rollDestinyFor(blood,el);}catch(e){}var ks=Object.keys(d).filter(function(k){return k!=='kg_ketsuryugan';});if(ks.length)any++;ks.forEach(function(k){cnt[k]=(cnt[k]||0)+1;});}
  var kg=Object.keys(cnt).map(function(k){return {kg:k,p:Math.round(cnt[k]/N*100)};}).filter(function(x){return x.p>0;}).sort(function(a,b){return b.p-a.p;});
  var mut=dyMutFor(dySrc(S.blood,Object.keys(S.kg||{})),dySrc(bB,kgB||[]));
  return {blood:blood,kg:kg,any:Math.round(any/N*100),mut:mut};}
function dyMixHTML(name,bB,kgB){var r=dyMixCalc(bB,kgB);
  var bl=Object.keys(r.blood).sort(function(a,b){return r.blood[b]-r.blood[a];}).map(function(X){return '<span class="chip">'+esc(cname(X))+' '+r.blood[X]+'%</span>';}).join(' ')||'<span class="chip">no bloodline</span>';
  var h='<div class="muted">What a child of you and <b>'+esc(name)+'</b> could inherit. Bloodlines still need to awaken.</div><div style="margin:6px 0">🩸 '+bl+'</div>';
  h+='<div class="card"><b>✨ Bloodline potential</b> <span class="muted">(chance per child)</span>'+(r.kg.length?r.kg.map(function(x){return '<div class="muted">'+esc(dyKgN(x.kg))+(dyEye(x.kg)?' 👁️':'')+': <b>'+x.p+'%</b></div><div class="bar"><i style="width:'+x.p+'%"></i></div>';}).join(''):'<div class="muted">No kekkei genkai can pass to your children from this match.</div>')+
    '<div class="muted" style="margin-top:4px">At least one: <b>'+r.any+'%</b></div></div>';
  h+='<div class="card"><b>🧬 Possible mutations</b> <span class="muted">('+Math.round(DY_MUT_P*100)+'% per child)</span>'+(r.mut.length?r.mut.map(function(id){var M=DY_MUT[id];return '<div class="muted">'+M.e+' <b>'+esc(M.n)+'</b>: '+esc(dyKgN(M.a))+' + '+esc(dyKgN(M.b))+'</div>';}).join(''):'<div class="muted">None: you would need two bloodlines that can fuse (for example Wood Release + Sharingan).</div>')+'</div>';
  h+='<div class="muted" style="font-size:12px">Also possible: twins (3%) and prodigies (2%).</div>';return h;}
function dyMix(who){var name,bB,kgB;
  if(/^x:/.test(who)){var x=CHAR[who.slice(2)];if(!x)return;name=x.name;bB={};if(x.clan&&CLAN[x.clan]&&x.clan!=='clanless')bB[x.clan]=100;kgB=x.kg||[];}
  else return;
  queueModal({title:'🧬 Bloodline mixing chart',html:dyMixHTML(name,bB,kgB),choices:[{text:'Close'}]});}
/* arranged marriage offers (cleanup.js) show the chart for the match your family found */
if(typeof clArranged==='function'){var _dyArr=clArranged;clArranged=function(){var q=queueModal,g=genCandidate,last=null;
  genCandidate=function(){last=g.apply(this,arguments);return last;};
  queueModal=function(m){try{if(m&&last&&/arranged marriage/i.test(m.title||'')){m.html='<div class="mt">'+esc(m.text||'')+'</div>'+dyMixHTML(last.name,last.blood,last.kg);delete m.text;}}catch(e){}return q.apply(this,arguments);};
  try{return _dyArr.apply(this,arguments);}finally{queueModal=q;genCandidate=g;}};}
if(typeof rxRomanceHTML==='function'){var _dyRx=rxRomanceHTML;rxRomanceHTML=function(x){var h=_dyRx.apply(this,arguments);try{if(x&&!rxSpouseOf(x.id))h+='<div style="margin-top:6px"><button class="chip actchip" data-dymix="x:'+esc(x.id)+'">🧬 What would our kids inherit?</button></div>';}catch(e){}return h;};}
/* one click handler for every dynasty button (modal or tab) */
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('click',function(ev){var t=ev.target;while(t&&t.getAttribute&&!t.getAttribute('data-dymix')&&!t.getAttribute('data-dy'))t=t.parentNode;
  if(!t||!t.getAttribute)return;var mx=t.getAttribute('data-dymix');if(mx){ev.preventDefault();ev.stopPropagation();dyCloseModal(t);dyMix(mx);return;}
  var a=t.getAttribute('data-dy');if(a&&DY_ACT[a]){ev.preventDefault();ev.stopPropagation();dyCloseModal(t);DY_ACT[a](t.getAttribute('data-g'));}},true);
function dyCloseModal(t){try{var b=$('mbox');if(b&&b.contains(t)){modalOn=false;$('modal').classList.remove('on');modalQ=[];}}catch(e){}}
var DY_ACT={};
DY.mix=dyMix;DY.mixCalc=dyMixCalc;DY.mixHTML=dyMixHTML;DY.MUT=DY_MUT;DY.mutYear=dyMutYear;DY.act=DY_ACT;

/* ===== Idea 5: dynasty screen. Every head of your family line (each generation you played), their deeds and how they died. ===== */
function dyDeeds(){var d=[];function add(x){if(x&&d.indexOf(x)<0)d.push(x);}
  try{if(S.rank==='kage')add('Became the '+rankTitle());}catch(e){}
  try{if(typeof khIsHead==='function'&&khIsHead())add('Led the '+cname(S.clan)+' clan');}catch(e){}
  try{var o=S.oc&&S.oc.n;if(o)add('Founded the '+o+' clan');}catch(e){}
  try{if(S.vf&&S.vf.done)add(S.vf.done==='konoha'||/konoha/i.test(String(S.vf.done))?'Helped found Konoha':'Founded a hidden village');}catch(e){}
  try{if(S.jin&&S.jin.k&&!(window.BEAST&&BEAST.hidden()&&S.alive)&&typeof BJ_D!=='undefined'&&BJ_D[S.jin.k])add('Jinchūriki of the '+BJ_D[S.jin.k].n);}catch(e){}
  try{if(S.dy&&S.dy.mut&&S.dy.mut.aw)add('Woke the '+DY_MUT[S.dy.mut.id].n+' mutation');}catch(e){}
  try{if(S.mk&&S.mk.u&&MKU.ab[S.mk.u.id])add('Mangekyō: '+MKU.ab[S.mk.u.id].n);}catch(e){}
  try{Object.keys(S.kg||{}).forEach(function(k){if(!/mangekyo/.test(k))add('Awakened the '+dyKgN(k));});}catch(e){}
  try{var w=S.wy&&S.wy.past;if(w&&w.length)add('Fought in '+w.length+' war'+(w.length>1?'s':''));}catch(e){}
  try{var k=S.ks&&S.ks.kills;if(k>=5)add(k+' kills in battle');}catch(e){}
  try{var m=S.missions||{};if(m.S)add(m.S+' S-rank mission'+(m.S>1?'s':''));}catch(e){}
  try{(Array.isArray(S.titles)?S.titles:[]).slice(0,3).forEach(function(t){add('Title: '+t);});}catch(e){}
  try{if(typeof fmTags==='function')fmTags().slice(0,3).forEach(function(t){add(t.e+' '+t.n);});}catch(e){}
  return d.slice(0,9);}
function dyRec(kidName){return {n:S.name,g:S.gen||1,cl:S.clan,v:S.village,rk:(function(){try{return rankTitle();}catch(e){return S.rank;}})(),lv:S.level||1,a:S.age,
  y0:S.by,y1:curYear(),dead:S.alive?0:1,c:S.alive?'Handed the family to '+kidName+' and stepped aside':(S.cause||'Died'),deeds:dyDeeds(),sex:S.sex,
  head:(function(){try{return typeof khIsHead==='function'&&khIsHead()?1:0;}catch(e){return 0;}})(),kage:S.rank==='kage'?1:0};}
DY_PRE.push(function(old,kidId){var k=(old.kids||[]).filter(function(x){return x.id===kidId;})[0];return dyRec(k?k.name:'their child');});
DY_POST.push(function(old,N,rec){if(rec){N.dy.line.push(rec);if(N.dy.line.length>40)N.dy.line.splice(0,1);}});
function dyHeadCard(r,live){var cr=r.kage?'👑':r.head?'🏯':'⚔️';
  return '<div class="card dy-head"><div><b>'+cr+' '+esc(r.n)+'</b> <span class="chip">gen '+r.g+'</span>'+(live?' <span class="chip ok">you</span>':'')+'</div>'+
    '<div class="muted">'+esc(cname(r.cl))+' · '+esc(vname(r.v)||'')+' · '+esc(r.rk||'')+' · LV '+r.lv+(r.y0!=null?' · year '+r.y0+'–'+(live?'':r.y1):'')+'</div>'+
    (r.deeds&&r.deeds.length?'<div class="muted" style="font-size:12.5px">📜 '+esc(r.deeds.join(' · '))+'</div>':'<div class="muted" style="font-size:12.5px">📜 A quiet life.</div>')+
    '<div class="muted" style="font-size:12.5px">'+(live?'❤️ Alive, age '+r.a:(r.dead?'⚰️ ':'🍵 ')+esc(r.c)+' at '+r.a)+'</div></div>';}
function dyEyeHist(){var eh=dyS().eh,ks=Object.keys(eh).filter(function(k){return eh[k]&&eh[k].length;});if(!ks.length)return '';
  return '<h3>👁️ Eyes of the line</h3>'+ks.map(function(kg){return '<div class="card"><b>'+esc(dyKgN(kg))+'</b>'+eh[kg].map(function(x){return '<div class="muted" style="font-size:12.5px">gen '+x.g+' · '+esc(x.n)+' at '+x.a+': '+esc(x.how||'awakened')+(x.t?' (transplant)':'')+'</div>';}).join('')+'</div>';}).join('');}
var DY_EXTRA=[]; // more dynasty sections (heirlooms, grandchildren)
function dySpiritOK(){var a=dyAncestors();return a.length?(dyS().shY===curYear()?'The spirits already spoke this year.':''):'No ancestor has passed on yet.';}
function dyHTML(){var L=dyS().line,sn=String(S.name).split(' ').slice(1).join(' ')||cname(S.clan);
  var h='<div class="muted">Every head of your family line, from the first generation to you. '+L.length+' generation'+(L.length===1?'':'s')+' before you.</div>';
  h+=dyHeadCard(dyRec(''),true);h+=L.slice().reverse().map(function(r){return dyHeadCard(r,false);}).join('');
  if(!L.length)h+='<div class="card muted">You are the first of your line. When you play on as your child, your story is written here.</div>';
  h+=dyEyeHist();DY_EXTRA.forEach(function(f){try{h+=f()||'';}catch(e){if(window.SL_DEBUG)throw e;}});
  var b=dySpiritOK();h+='<div class="card"><b>⛩️ The ancestors’ shrine</b><div class="muted">'+(b?esc(b):'Light incense once a year: an ancestor’s spirit gives advice and a blessing.')+'</div></div>';
  return {h:h,t:'🏯 The '+sn+' line'};}
function dyOpen(){if(!S)return;var o=dyHTML(),ch=[];if(S.alive&&!dySpiritOK())ch.push({text:'⛩️ Visit the ancestors’ shrine',fn:function(){dyShrine();}});ch.push({text:'Close'});
  queueModal({title:o.t,html:o.h,choices:ch});}
DY_ACT.dyn=function(){dyOpen();};
var _dyFam4=famPeopleHTML;famPeopleHTML=function(){var h=_dyFam4.apply(this,arguments);try{
    h=h.replace(/(<button class="btn" data-a="grave" style="margin:0">[^<]*<\/button>)/,'$1<button class="btn" data-dy="dyn" style="margin:0">🏯 Dynasty</button>');}catch(e){if(window.SL_DEBUG)throw e;}return h;};

/* ===== Idea 6: ancestor spirits. Once a year at the clan shrine, a dead head of your line gives advice that fits your life now. ===== */
function dyAncestors(){var L=dyS().line.filter(function(r){return r.dead;}).map(function(r){return {n:r.n,g:r.g,rk:r.rk,c:r.c,cl:r.cl,deeds:r.deeds||[],kg:(r.deeds||[]).join(' ')};});
  if(!L.length)(S.family||[]).forEach(function(f){if(!f.alive&&/Mother|Father|Grand/.test(f.role||''))L.push({n:f.name,g:(S.gen||1)-1,rk:f.role,c:'Died',cl:S.clan,deeds:[],kg:''});});
  return L;}
function dyAdvice(a){var A=[],nm=dyFirst(S.name);function k(c,t){if(c)A.push(t);}
  k(S.health<40,'Your body is failing you, '+nm+'. Rest. See the healers. I ignored my wounds once, and I am here now because of it.');
  k((S.strain||0)>=60,'Your eyes are going dark. Every time you use them, the dark comes closer. Rest them, or find eyes that will not fail.');
  k(S.blind,'Blind, and still alive. Good. The hospital can do more than you think. So can a medic who owes you a favour.');
  var cold=(S.kids||[]).filter(function(x){return x.alive&&!x.defected&&x.rel<35;})[0];k(cold,cold&&('Your child '+dyFirst(cold.name)+' is drifting from you. Spend time with them before it is too late. I learned that too late.'));
  var eyeKid=(S.kids||[]).filter(function(x){return x.alive&&Object.keys(x.destiny||{}).some(dyEye);})[0];k(eyeKid,eyeKid&&(dyFirst(eyeKid.name)+' carries the eyes of our line. Train them. Protect them. Others will want those eyes.'));
  k(!S.partner&&S.age>=20&&S.age<=40,'Our line needs heirs, '+nm+'. Do not let it end with you.');
  k(S.age>=50&&(S.kids||[]).some(function(x){return x.alive&&(x.gk||[]).length;}),'Your grandchildren are the future of our line. Teach them what you know while you still can.');
  k(S.rank==='genin'&&S.age>=14,'Still a Genin? Pass the Chūnin Exam. Our family has waited long enough.');
  k((S.happiness||50)<35,'You carry too much grief. Even shinobi must put some of it down.');
  k((S.ryo||0)<500&&S.age>=18,'A family without money is a family without choices. Take paid missions.');
  k(trainLeft()>0&&S.age>=8,'You still have training left this year. I never wasted a day of mine.');
  k(S.dy&&S.dy.mut&&!S.dy.mut.aw,'Two bloodlines fight inside you. Let them. One day they will become one.');
  if(/Killed|Fell|battle|wounds/i.test(a.c||''))A.push('I died in battle. Never walk into a fight you can flee from when your family still needs you.');
  if(/old age/i.test(a.c||''))A.push('I lived a long life. Patience is a weapon too.');
  if(!A.length)A.push('Our blood is strong. Do not waste it.','Honour your clan, but think for yourself.','Every jutsu you master protects those who come after you.');
  return A;}
function dyShrine(){var b=dySpiritOK();if(b){toast(b);return false;}var L=dyAncestors(),a=pickA(L),adv=pickA(dyAdvice(a)),d=dyS();d.shY=curYear();
  var share=Object.keys(S.kg||{}).filter(function(k){return a.kg.indexOf(dyKgN(k))>=0;})[0];
  var who=a.n+' ('+(a.g>0?'gen '+a.g+', ':'')+(a.rk||'ancestor')+')';
  var ch=[{text:'📜 Ask for wisdom',fn:function(){gainXP(80+(S.level||1)*3,'ancestor’s wisdom');try{mtAdd(mtUsed(),20);}catch(e){}log('⛩️ '+dyFirst(a.n)+'’s spirit shared what they learned. You feel sharper (XP, mastery).','good');save();}},
   {text:'🕯️ Honour their memory',fn:function(){S.happiness=clamp((S.happiness||50)+6,0,100);S.trauma=Math.max(0,(S.trauma||0)-10);if(S.rel&&S.clan)S.rel[S.clan]=clamp((S.rel[S.clan]||0)+3,-100,100);log('⛩️ You honoured '+a.n+'. The family remembers them with you (happiness +6, grief eases).','good');save();}}];
  if(share)ch.splice(1,0,{text:'🩸 Ask for the blood’s memory',fn:function(){try{addMastery(share,10);}catch(e){}log('⛩️ '+dyFirst(a.n)+' guides your '+dyKgN(share)+' (+10 mastery).','kg');save();}});
  log('⛩️ At the shrine, the spirit of '+who+' spoke: “'+adv+'”','info');try{tlAdd('⛩️ Spirit of '+a.n+' at the shrine','info');}catch(e){}
  if(HEADLESS){ch[0].fn();return true;}
  queueModal({title:'⛩️ The spirit of '+a.n,text:'You light incense at the ancestors’ shrine. The smoke takes the shape of '+who+'.\n\n“'+adv+'”\n\nThe spirit waits. What do you ask of them?',choices:ch});return true;}
DY.open=dyOpen;DY.html=dyHTML;DY.rec=dyRec;DY.shrine=dyShrine;DY.advice=dyAdvice;DY.ancestors=dyAncestors;DY.spiritOK=dySpiritOK;

/* ===== Idea 7: heirlooms get a new name each time a famous owner uses them. =====
   A weapon is renamed (it.n; it.base keeps the original, it.nms the list) when (a) it passes to the heir from a famous parent, or
   (b) a famous owner (fame 40+ or Jōnin and up) kills a strong foe (LV 50+ or a canon character) with it equipped. Once per owner per weapon. */
var DY_EPI=['Grey Wolf','Red Dawn','Silent Moon','Thunder Fang','Last Light','Widow’s Oath','Crimson Lotus','Iron Vow','Night Heron','Storm Crown','Ash Wind','First Snow'];
function dyFamous(){try{if(typeof fmFame==='function'&&fmFame()>=40)return true;}catch(e){}return (RANK_IDX[S.rank]||0)>=(RANK_IDX.jonin||4)||S.rank==='kage';}
function dyEpithet(why){var nm=dyFirst(S.name);
  if(why&&why.foe){var f=why.foe,sur=String(f).split(' ').slice(1).join(' ')||f;return pickA([sur+'-Bane',nm+'’s '+sur+'-Slayer','The Blade that Felled '+dyFirst(f)]);}
  if(S.rank==='kage')return nm+'’s Crown of '+String(vname(S.village)||'the Village').replace(/gakure$/,'');
  try{if(typeof khIsHead==='function'&&khIsHead())return 'Oath of '+nm+' '+(cname(S.clan)||'');}catch(e){}
  return nm+'’s '+pickA(DY_EPI);}
function dyRename(it,why,owner,fixed){if(!it||!it.n)return false;var key=(S.lineage||'')+':'+(S.gen||1);it.nmBy=it.nmBy||{};if(it.nmBy[key])return false;it.nmBy[key]=1;
  it.base=it.base||it.n;it.nms=it.nms||[];var nn=fixed||dyEpithet(why),old=it.n;it.n='“'+nn+'” ('+it.base+')';it.nms.push({n:nn,by:owner||S.name,y:curYear()});if(it.nms.length>6)it.nms.splice(0,1);
  try{wnHist(it,'Renamed “'+nn+'” after '+(why&&why.foe?(owner||S.name)+' killed '+why.foe:'its famous owner '+(owner||S.name)));}catch(e){}
  log('🗡️ '+old+' has a new name: “'+nn+'”'+(why&&why.foe?', after you killed '+why.foe+' with it.':', for its famous owner '+(owner||S.name)+'.'),'good');try{tlAdd('🗡️ Weapon renamed “'+nn+'”','good');}catch(e){}return true;}
if(typeof ksKill==='function'){var _dyKK=ksKill;ksKill=function(c,o){var r=_dyKK.apply(this,arguments);
  try{var en=(o&&o.en)||{},ch=o&&o.cid&&CHAR[o.cid];if(S&&S.alive&&(ch||(en.lv||0)>=50)&&dyFamous()&&typeof wnEq==='function'){var it=wnEq();if(it)dyRename(it,{foe:en.name||(ch&&ch.name)||'a great foe'});}}catch(e){if(window.SL_DEBUG)throw e;}return r;};}
DY_PRE.push(function(old){var f=false;try{f=dyFamous();}catch(e){}var ids=((old.wn&&old.wn.own)||[]).map(function(x){return x.n;});return {f:f,n:old.name,names:ids};});
DY_POST.push(function(old,N,p){if(!p||!p.f||!N.wn||!N.wn.own)return;var keyOld=(old.lineage||'')+':'+(old.gen||1);
  N.wn.own.forEach(function(it){var h=it.h&&it.h[it.h.length-1];if(!h||!/^Heirloom from/.test(h.t||''))return;if(it.nmBy&&it.nmBy[keyOld])return;
    var me=S,nn;S=old;try{nn=dyEpithet(null);}finally{S=me;}it.nmBy=it.nmBy||{};var kN=(N.lineage||'')+':'+(N.gen||1),was=it.nmBy[kN];dyRename(it,null,p.n,nn);it.nmBy[keyOld]=1;if(was)it.nmBy[kN]=was;else delete it.nmBy[kN];});});
DY_EXTRA.push(function(){var L=((S.wn&&S.wn.own)||[]).filter(function(it){return it.nms&&it.nms.length;});if(!L.length)return '';
  return '<h3>🗡️ Named heirlooms</h3>'+L.map(function(it){return '<div class="card"><b>'+esc(it.n)+'</b><div class="muted" style="font-size:12.5px">'+it.nms.map(function(x){return '“'+esc(x.n)+'” · '+esc(x.by)+' · year '+x.y;}).join('<br>')+'</div></div>';}).join('');});

/* ===== Idea 8: grandchildren. Married kids (20+) have children of their own; in old age (50+) you can train them yourself.
   k.gk=[{id,name,sex,age,lv,pot,jutsu:[nodeIds],rel,pers,tr}]. Play on as that kid and the grandchildren become your children, keeping what you taught. */
var DY_GK_AGE=50;
function dyGkYear(){(S.kids||[]).forEach(function(k){if(!k.alive||k.defected)return;k.gk=k.gk||[];
    k.gk.forEach(function(g){g.age++;if(g.age>=6&&R()<0.8)g.lv+=Math.max(1,Math.round((0.6+R())*g.pot));});
    if(k.spouse&&k.age>=20&&k.age<=45&&k.gk.length<4&&R()<0.22){var sx=R()<0.5?'f':'m',sn=String(k.name).split(' ').slice(1).join(' ');
      var g={id:uid('g'),name:(typeof knRandName==='function'?knRandName(sx):nameFor(sx))+(sn?' '+sn:''),sex:sx,age:0,lv:1,pot:Math.round(clamp((k.pot||1)*0.6+0.4+ri(-15,25)/100,0.8,2)*100)/100,jutsu:[],rel:ri(55,85),
        pers:(typeof KN_PERS!=='undefined'?pickA(KN_PERS)[0]:null),tr:0};k.gk.push(g);S.happiness=clamp((S.happiness||50)+6,0,100);
      log('👶 Your '+(k.sex==='f'?'daughter':'son')+' '+dyFirst(k.name)+' had a child: your grand'+(sx==='f'?'daughter':'son')+' '+g.name+'.','good');}});}
DY_YEAR.push(dyGkYear);
function dyGkFind(id){var ks=S.kids||[];for(var i=0;i<ks.length;i++){var L=ks[i].gk||[];for(var j=0;j<L.length;j++)if(L[j].id===id)return {k:ks[i],g:L[j]};}return null;}
function dyGkMax(g){return g.lv>=35?5:g.lv>=20?4:g.lv>=10?3:g.lv>=4?2:1;}
function dyGkTrain(id){var o=dyGkFind(id);if(!o||!S.alive)return false;var g=o.g,nm=dyFirst(g.name);if(S.age<DY_GK_AGE){toast('Grandparents train at '+DY_GK_AGE+'+.');return false;}if(g.age<4){toast(nm+' is too young (4+).');return false;}if(!useTrain())return false;
  var up=g.pot>=1.5?3:2;g.lv+=up;g.tr++;g.rel=clamp(g.rel+ri(3,6),0,100);var msg='You trained your grandchild '+nm+' (+'+up+' levels, now LV '+g.lv+').';
  var R_={D:1,C:2,B:3,A:4,S:5},mx=dyGkMax(g),mine=Object.keys(S.learned||{}).map(findNode).filter(function(n){if(!n||n.type!=='technique'||g.jutsu.indexOf(n.id)>=0)return false;if(typeof hrKgNode==='function'&&hrKgNode(n))return false;if(/^dy_mut_/.test(n.id))return false;var r=n.requirements||{};if(r.kekkei_genkai&&r.kekkei_genkai.length)return false;return (R_[n.rank]||9)<=mx;});
  if(mine.length&&R()<0.6){var n=pickA(mine);g.jutsu.push(n.id);msg+=' You taught '+nm+' '+n.name+'!';}
  S.happiness=clamp((S.happiness||50)+2,0,100);log('🥋 '+msg,'good');save();render();return true;}
DY_ACT.gktrain=function(id){dyGkTrain(id);};
var _dyFam5=famPeopleHTML;famPeopleHTML=function(){var h=_dyFam5.apply(this,arguments);try{(S.kids||[]).forEach(function(k){var L=(k.gk||[]);if(!L.length)return;
    var box='<div class="dy-gk" style="margin-top:6px;font-size:12.5px"><b>👶 Grandchildren</b>'+L.map(function(g){var js=g.jutsu.map(findNode).filter(Boolean).map(function(n){return n.name;});
      return '<div class="muted">'+(g.sex==='f'?'👧':'👦')+' '+esc(g.name)+' · age '+g.age+(g.age>=6?' · LV '+g.lv:'')+(g.pot>=1.5?' · 🌟':'')+(g.tr?' · trained by you ×'+g.tr:'')+(js.length?' · 🌀 '+esc(js.join(', ')):'')+
        (S.alive&&S.age>=DY_GK_AGE&&g.age>=4?' <button class="chip actchip" data-dy="gktrain" data-g="'+g.id+'">🥋 train (1 🏋)</button>':'')+'</div>';}).join('')+
      (S.age<DY_GK_AGE?'<div class="muted">You can train them yourself from age '+DY_GK_AGE+'.</div>':'')+'</div>';
    var re=new RegExp('(<button class="chip actchip" style="margin-top:6px" data-a="kidtime" data-g="'+k.id+'">)');
    if(re.test(h))h=h.replace(re,box+'$1');else{var re2=new RegExp('(<b>'+esc(k.name).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'</b>)');h=h.replace(re2,'$1'+box);}});}catch(e){if(window.SL_DEBUG)throw e;}return h;};
/* playing on as that child: their kids (your grandchildren) become your children */
DY_PRE.push(function(old,kidId){var k=(old.kids||[]).filter(function(x){return x.id===kidId;})[0];return k&&k.gk&&k.gk.length?{gk:JSON.parse(JSON.stringify(k.gk)),sp:k.spouse?JSON.parse(JSON.stringify(k.spouse)):null,gp:old.name}:null;});
DY_POST.push(function(old,N,p){if(!p)return;var sp=p.sp||{},spB={};if(sp.clan&&CLAN[sp.clan])spB[sp.clan]=100;var cb={blood:{}};try{cb=computeBlood(N.blood||{},spB);}catch(e){}
  N.kids=N.kids||[];p.gk.forEach(function(g){var blood=JSON.parse(JSON.stringify(cb.blood||{})),keys=Object.keys(blood).sort(function(a,b){return blood[b]-blood[a];}),cl=N.clan||keys[0]||'clanless';
    var el={};keys.forEach(function(X){el[X]=true;});var dest={};try{var me=S;S=N;try{dest=rollDestinyFor(blood,el);}finally{S=me;}}catch(e){}
    var st={};STATS.forEach(function(s){st[s]=clamp(30+ri(-6,8)+Math.round(g.lv/3),5,100);});
    var kid={id:uid('k'),name:g.name,clan:cl,blood:blood,eligible:el,age:g.age,alive:true,stats:st,traits:[],talents:[],destiny:dest,nature:N.nature,rel:clamp(g.rel,30,100),born:N.age-g.age,
      from:[N.name,sp.name||'your late spouse'],sex:g.sex,lv:g.lv,pot:g.pot,jutsu:g.jutsu.slice(),xp:0,rank:g.age>=12?'genin':g.age>=6?'student':'child',pers:g.pers||undefined,dyGp:p.gp};
    var node='n_'+uid();kid.node=node;try{N.tree[node]={id:node,name:kid.name,clan:cl,gen:(N.gen||1)+1,parents:[N.myNode],spouse:null,kids:[],alive:true,age:kid.age};if(N.tree[N.myNode])N.tree[N.myNode].kids.push(node);}catch(e){}
    N.kids.push(kid);});
  var me=S;S=N;try{log('👨‍👧 Your children '+p.gk.map(function(g){return dyFirst(g.name);}).join(', ')+' are with you'+(p.gk.some(function(g){return g.tr;})?'. What '+dyFirst(p.gp)+' taught them stays with them.':'.'),'info');}finally{S=me;}});
DY.rename=dyRename;DY.famous=dyFamous;DY.gkYear=dyGkYear;DY.gkTrain=dyGkTrain;
