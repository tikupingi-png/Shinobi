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
