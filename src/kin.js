/* ---------- Family life (kin.js, v0.5.117): BitLife-style ❤ Make Love, Name Your Child, twins, prodigies, kid personalities, family dinner ----------
   Tiku's master spec §4 + approved ideas 15-17.
   - ❤ Make Love: a button in your partner's 💬 Interact panel (dating, engaged or married, both 18+, bond 40+, uses 1 talk). Chance of a child depends on bond and age;
     at most one pregnancy a year. Natural births from famYear still happen too.
   - 👶 Name Your Child: every birth opens a pop-up where you type the first name (🎲 gives a random Japanese name) and see the child's
     50/50 bloodline, dormant/active bloodlines, hidden potential, traits, personality and any inherited clan art (own clan, kin hooks).
   - Twins (3%) and rare prodigies (2%, potential 1.8 like Kakashi) are rolled at birth.
   - Kids have a personality (KN_PERS). From age 12 it drives events: rebels run off or defect, ambitious kids surpass you, kind kids
     care for you. A defected child (k.defected) leaves your village but stays alive.
   - 🍲 Family dinner each year (spouse or a child at home): your choice raises or lowers bonds depending on each kid's personality.
   State: S.kin={ml:yearOfLastTry,preg:year,din:year}. Kid fields: k.pers, k.twin (other id), k.prodigy, k.defected, k.surp.
   Prefix kn*, api window.KN (KN.hooks: functions(kid) run on each newborn before the name pop-up; used by ownclan.js). */
function knS(){if(!S)return null;if(!S.kin||typeof S.kin!=='object')S.kin={};return S.kin;}
var KN_PERS=[['bold','🔥 Bold','eager to fight'],['studious','📚 Studious','always reading scrolls'],['kind','😇 Kind','cares for everyone'],['rebel','😈 Rebellious','hates being told what to do'],
 ['ambitious','👑 Ambitious','wants to be the strongest'],['quiet','🌙 Quiet','says little, sees everything'],['cheerful','😄 Cheerful','makes the house laugh'],['cold','🧊 Cold','keeps everyone at a distance'],
 ['loyal','🛡️ Loyal','would die for the family'],['lazy','😴 Lazy','talented but lazy, like a Nara']];
var KN_PM={};KN_PERS.forEach(function(p){KN_PM[p[0]]=p;});
var KN_M=['Haru','Ren','Kaito','Kenji','Daichi','Takeshi','Shin','Riku','Jiro','Tora','Nao','Hiro','Isamu','Ryota','Sora','Yuto','Kazuki','Haruto','Souta','Tsubasa','Raiden','Akira','Kenta','Masaru','Shiro','Tatsuya','Yamato','Kaname','Genji','Noboru'];
var KN_F=['Aoi','Hina','Yuki','Rin','Mei','Akane','Emi','Kaede','Sora','Nanami','Sakura','Hikari','Yume','Ayame','Chiyo','Haruka','Kiyomi','Misaki','Natsu','Reina','Sayuri','Tomoe','Umeko','Yoshiko','Asuka','Kasumi','Momiji','Shizuka','Fuyuko','Tsukiko'];
var KN_LOVE_AGE=48,KN_TWIN=0.03,KN_PROD=0.02;
var KN_HOOKS=[];
function knRandName(sex){return pickA(sex==='f'?KN_F:KN_M);}
function knPers(k){if(!k.pers||!KN_PM[k.pers])k.pers=pickA(KN_PERS)[0];return KN_PM[k.pers];}
function knKid(id){return (S.kids||[]).filter(function(x){return x.id===id;})[0];}
function knSur(k){var p=String(k.name||'').split(' ');return p.length>1?p.slice(1).join(' '):'';}
function knRename(k,first){first=String(first||'').replace(/[<>"&]/g,'').trim().slice(0,20);if(!first)return;var sn=knSur(k);k.name=first+(sn?' '+sn:'');if(k.node&&S.tree&&S.tree[k.node])S.tree[k.node].name=k.name;}
/* ---- births: personality, twins, prodigy, then the name pop-up ---- */
var KN_IN=0,KN_NEW=[];
var _knBirth=birth;birth=function(){var top=!KN_IN;KN_IN++;var k;try{k=_knBirth.apply(this,arguments);}finally{KN_IN--;}
  try{if(k){knPers(k);KN_HOOKS.forEach(function(f){try{f(k);}catch(e){if(window.SL_DEBUG)throw e;}});
    if(R()<KN_PROD||knS().forceProd){k.prodigy=1;k.pot=Math.max(k.pot||0,1.8);delete knS().forceProd;}
    KN_NEW.push(k);
    if(top&&(R()<KN_TWIN||knS().forceTwin)){delete knS().forceTwin;KN_IN++;var t;try{t=birth();}finally{KN_IN--;}if(t){t.twin=k.id;k.twin=t.id;t.age=k.age;log('👶👶 Twins! '+k.name.split(' ')[0]+' and '+t.name.split(' ')[0]+' were born on the same night.','good');}}
    if(top){var L=KN_NEW;KN_NEW=[];knNameModal(L);}}}catch(e){if(window.SL_DEBUG)throw e;}
  return k;};
try{famAPI.birth=birth;}catch(e){}
function knKidInfo(k){var bl=Object.keys(k.blood||{}).map(function(X){return cname(X)+' '+k.blood[X]+'%'+(k.eligible&&k.eligible[X]===false?' (dormant)':'');}).join(' + ')||'no bloodline',p=knPers(k);
  var pot=Object.keys(k.destiny||{}).map(function(x){return D.kgs[x]?D.kgs[x].name:x;});
  return '<div class="card" style="margin:6px 0"><div class="muted">'+(k.sex==='f'?'👧 Daughter':'👦 Son')+(k.twin?' · 👶👶 twin':'')+(k.prodigy?' · 🌟 <b>prodigy</b>':'')+'</div>'+
    '<div class="muted">🩸 Blood: '+esc(bl)+'</div>'+(pot.length?'<div class="muted">✨ Bloodline potential: <b>'+esc(pot.join(', '))+'</b></div>':'')+
    (k.hiden?'<div class="muted">📜 Clan art: <b>'+esc(k.hiden)+'</b></div>':'')+
    '<div class="muted">🎭 Personality: <b>'+p[1]+'</b> ('+esc(p[2])+')</div>'+(k.traits&&k.traits.length?'<div class="muted">🧬 Traits: '+esc(k.traits.map(traitName).join(', '))+'</div>':'')+'</div>';}
function knNameModal(L){if(HEADLESS||window.SL_AUTO||!L.length)return;
  var h='<div class="muted" style="margin-bottom:6px">'+(L.length>1?'Your twins are here.':'Your baby is here.')+' Give '+(L.length>1?'them names':'them a name')+'.</div>'+L.map(function(k,i){var sn=knSur(k);
    return '<div style="margin:8px 0"><div style="display:flex;gap:6px;align-items:center"><input id="kn-n'+i+'" maxlength="20" value="'+esc(k.name.split(' ')[0])+'" style="flex:1;min-width:0;padding:9px;border-radius:9px;border:1px solid var(--line,#444);background:var(--card,#1b1b1b);color:inherit;font-size:16px">'+
      (sn?'<span class="muted">'+esc(sn)+'</span>':'')+'<button class="chip actchip" data-knr="'+i+'" title="Random Japanese name">🎲</button></div>'+knKidInfo(k)+'</div>';}).join('');
  queueModal({title:'👶 Name your child',html:h,choices:[{text:'✅ That’s the name',fn:function(){}}],bind:function(){
    Array.prototype.forEach.call($('mbox').querySelectorAll('[data-knr]'),function(b){b.onclick=function(){var i=+b.getAttribute('data-knr');$('kn-n'+i).value=knRandName(L[i].sex);};});
    var ok=$('mbox').querySelector('button[data-i="0"]');if(ok){var o=ok.onclick;ok.onclick=function(ev){L.forEach(function(k,i){var el=$('kn-n'+i),old=k.name;if(el&&el.value&&el.value.trim()!==old.split(' ')[0]){knRename(k,el.value);log('👶 You named your '+(k.sex==='f'?'daughter':'son')+' '+k.name+'.','good');}});save();if(o)return o.call(this,ev);};}}});}
/* ---- ❤ Make Love ---- */
function knLoveBlock(){var p=S&&S.partner;if(!p||!p.alive)return 'You need a partner.';if(S.age<18||(p.age||0)<18)return 'You both need to be 18+.';if((p.rel||0)<40)return 'Get closer first (bond 40+).';
  var fa=S.sex==='f'?S.age:p.age;if(fa>KN_LOVE_AGE)return 'Too old to have children now.';var k=knS();if(k.preg===curYear())return 'You already had a baby this year.';if(relLeft()<=0)return 'No talks left this year.';return '';}
function knChance(){var p=S.partner,fa=S.sex==='f'?S.age:p.age,c=0.35+(p.rel||0)/250;if(fa>35)c-=(fa-35)*0.03;return clamp(c,0.08,0.75);}
function knLove(){var b=knLoveBlock();if(b){toast(b);return false;}useRel();var p=S.partner,k=knS();k.ml=curYear();p.rel=clamp((p.rel||0)+ri(2,5),0,100);S.happiness=clamp(S.happiness+4,0,100);try{socSet(p,'happy');}catch(e){}
  var ok=R()<knChance()||k.forceLove;delete k.forceLove;
  if(ok){k.preg=curYear();r154Node(p);if(p.target!=null)p.target=Math.max(p.target,(S.kids||[]).length+1);log('❤ You and '+p.name+' spent the night together. Months later, a baby is coming.','good');var kid=birth();save();render();return kid||true;}
  log('❤ You and '+p.name+' spent the night together.','good');save();render();if(!HEADLESS)queueModal({title:'❤ '+p.name,html:'<div class="mt">A warm night together (bond +). No baby this time. Chance next time: about '+Math.round(knChance()*100)+'%.</div>',choices:[{text:'OK'}]});return false;}
var _knMenu=socMenu;socMenu=function(kind,id){if(!(kind==='f'&&id==='partner'&&S.partner&&S.partner.alive&&S.age>=18&&S.partner.age>=18))return _knMenu.apply(this,arguments);
  var q=queueModal;queueModal=function(m){queueModal=q;if(m&&m.html){var bl=knLoveBlock();
      m.html+='<div class="soc-g" style="margin-top:6px"><button class="btn soc-b" data-kn="love"'+(bl?' disabled':'')+'>❤ Spend the night<small>'+(bl?esc(bl):'1 talk · try for a child ('+Math.round(knChance()*100)+'%)')+'</small></button></div>';
      var b=m.bind;m.bind=function(){if(b)b.apply(this,arguments);var el=$('mbox').querySelector('[data-kn="love"]');if(el)el.onclick=function(){modalOn=false;$('modal').classList.remove('on');modalQ=[];knLove();};};}
    return q.apply(this,arguments);};
  try{return _knMenu.apply(this,arguments);}finally{queueModal=q;}};
/* natural births count as this year's pregnancy */
var _knFY=famYear;famYear=function(){var n=(S.kids||[]).length;var r=_knFY.apply(this,arguments);try{if((S.kids||[]).length>n)knS().preg=curYear();knYear();}catch(e){if(window.SL_DEBUG)throw e;}return r;};
/* ---- personalities over the years ---- */
function knYear(){if(!S||!S.alive)return;var y=curYear();
  (S.kids||[]).forEach(function(k){if(!k.alive||k.defected)return;var p=knPers(k)[0],nm=k.name.split(' ')[0];
    if(p==='cheerful'||p==='kind'||p==='loyal')k.rel=clamp(k.rel+1,0,100);if(p==='cold'||p==='rebel')k.rel=clamp(k.rel-1,0,100);
    if(k.age>=12&&(p==='rebel'||p==='ambitious'||p==='cold')&&k.rel<30&&R()<(p==='rebel'?0.12:0.06)){
      if(k.age>=15&&R()<0.4){k.defected=1;k.defY=y;S.happiness=clamp(S.happiness-15,0,100);log('🏃 '+nm+' defected from the village. Your '+PN(k).son+' is out there somewhere, alive.','bad');}
      else{k.rel=clamp(k.rel-5,0,100);log('😈 '+nm+' ran away from home for a week and came back angry.','bad');}}
    if(k.age>=14&&!k.surp&&(k.lv||0)>(S.level||1)){k.surp=1;S.happiness=clamp(S.happiness+5,0,100);log('🌟 '+nm+' has surpassed you. '+(p==='ambitious'?'“I told you I would.”':'Every parent hopes for this day.'),'good');}
    if(k.age>=16&&p==='kind'&&S.age>=60&&R()<0.3){S.happiness=clamp(S.happiness+4,0,100);log('😇 '+nm+' looks after you in your old age.','good');}});
  if(S.age>=6&&knS().din!==y&&knDinnerOK()&&R()<0.85)knDinner();}
function knHome(){return (S.kids||[]).filter(function(k){return k.alive&&!k.defected&&k.age>=3&&k.age<=25;});}
function knDinnerOK(){return S.alive&&((S.partner&&S.partner.alive&&S.partner.status==='married')||knHome().length>0);}
var KN_DIN=[['talk','💬 Listen to everyone’s day',{kind:3,cheerful:3,quiet:2,loyal:2,_:2}],['praise','🙌 Praise the kids',{bold:3,ambitious:4,cheerful:3,cold:1,_:2}],
 ['duty','📜 Lecture them about clan duty',{studious:3,loyal:4,rebel:-6,lazy:-3,cold:-1,_:0}],['train','🏋 Skip dinner to train',{_:-3,cold:0,ambitious:-1}],['story','🏮 Tell old war stories',{bold:4,ambitious:2,quiet:2,kind:-1,_:1}]];
function knDinnerDo(id){var d=KN_DIN.filter(function(x){return x[0]===id;})[0]||KN_DIN[0],fx=d[2],out=[],y=curYear();knS().din=y;
  knHome().forEach(function(k){var p=knPers(k)[0],v=fx[p]!=null?fx[p]:fx._;v+=ri(-1,1);k.rel=clamp(k.rel+v,0,100);if(v)out.push(k.name.split(' ')[0]+' '+(v>0?'+':'')+v);});
  var p=S.partner;if(p&&p.alive&&p.status==='married'){var v=id==='train'?-4:id==='duty'?0:ri(1,4);p.rel=clamp(p.rel+v,0,100);if(v)out.push(p.name.split(' ')[0]+' '+(v>0?'+':'')+v);}
  if(id==='train')gainXP(30+S.level*2,'training instead of dinner');else S.happiness=clamp(S.happiness+2,0,100);
  log('🍲 Family dinner: '+d[1].replace(/^\S+ /,'')+'. '+(out.length?'Bonds: '+out.join(', ')+'.':''),id==='train'?'info':'good');save();}
function knDinner(){var who=knHome().map(function(k){return k.name.split(' ')[0]+' ('+knPers(k)[1]+')';});if(S.partner&&S.partner.alive)who.unshift(S.partner.name.split(' ')[0]);
  queueModal({title:'🍲 Family dinner',html:'<div class="mt">The family sits down together: '+esc(who.join(', '))+'. How do you spend the evening? Each child reacts in their own way.</div>',
    choices:KN_DIN.map(function(d){return {text:d[1],fn:function(){knDinnerDo(d[0]);}};})});}
/* ---- People tab: personality, twin, prodigy, defected on each child card ---- */
var _knFam=famPeopleHTML;famPeopleHTML=function(){var h=_knFam.apply(this,arguments);try{(S.kids||[]).forEach(function(k){var p=knPers(k),re=new RegExp('(<b>'+esc(k.name).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'</b>)');
    var tag=' <span class="chip">'+p[1]+'</span>'+(k.twin?' <span class="chip">👶👶 twin</span>':'')+(k.prodigy?' <span class="chip ok">🌟 prodigy</span>':'')+(k.defected?' <span class="chip no">🏃 defected</span>':'');h=h.replace(re,'$1'+tag);});}catch(e){if(window.SL_DEBUG)throw e;}return h;};
var KN={love:knLove,block:knLoveBlock,chance:knChance,rename:knRename,pers:knPers,year:knYear,dinner:knDinnerDo,randName:knRandName,hooks:KN_HOOKS,PERS:KN_PERS,famHTML:function(){return famPeopleHTML();},s:knS};window.KN=KN;
/* v0.5.137 half-bloods (Tiku: "make halfbloods get both trees"): a new life born to only one parent of the clan (purity 60) usually has
   the other parent from another clan of the village. That parent carries the clan name, your blood is 60/40, and playerClans gives you
   both clans' skill trees (needs 25%+). */
function knHalfBlood(){if(!S||S.clan==='clanless'||!CLAN[S.clan]||(S.purity||0)>=100||S.cc)return;var vs=S.village;
  var L=D.clans.filter(function(c){return c.id!==S.clan&&c.id!=='clanless'&&c.id!=='clan_otsutsuki'&&c.villages&&c.villages.some(function(v){return v.id===vs;});});if(!L.length){S.purity=100;S.blood[S.clan]=100;return;}
  var last=[];try{last=JSON.parse(localStorage.getItem('shindaiHalf')||'[]');}catch(e){}var F=L.filter(function(c){return last.indexOf(c.id)<0;}); // not the same clan again and again: the last six lives count
  var both=['f_mother','f_father'].map(function(id){return socFam(id);}).filter(function(f){return f&&f.canon;}),own=both.map(function(f){return (CHAR[f.charId]||{}).clan;}).filter(function(c){return c&&c!==S.clan&&CLAN[c];})[0];
  if(both.length===2&&!own){S.purity=100;S.blood[S.clan]=100;return;} // two real parents of one clan: no half blood
  var o=own||pickA(F.length?F:L).id;if(!own)try{localStorage.setItem('shindaiHalf',JSON.stringify([o].concat(last).slice(0,Math.min(6,L.length-1))));}catch(e){}
  var par=['f_mother','f_father'].map(function(id){return socFam(id);}).filter(function(f){return f&&(own?(CHAR[f.charId]||{}).clan===own:!f.canon);});if(!par.length)return;var f=pickA(par);
  if(!own)f.name=f.name.split(' ')[0]+' '+CLAN[o].name;f.clan=o;if(f.node&&S.tree[f.node]){S.tree[f.node].name=f.name;S.tree[f.node].clan=o;}
  S.blood[o]=Math.max(25,100-(S.blood[S.clan]||60));try{S.blood=normalizeBlood(S.blood);}catch(e){}var fm=CLAN[o].fam,el=fm&&fm.elig?R()<fm.elig.one:true;S.eligible=S.eligible||{};S.eligible[o]=el;
  try{var d=rollDestinyFor((function(b){var x={};x[o]=b[o];return x;})(S.blood),S.eligible);Object.keys(d).forEach(function(k){if(!S.destiny[k])S.destiny[k]=d[k];});}catch(e){}
  log('🩸 Your '+(f.id==='f_mother'?'mother':'father')+' is from the '+CLAN[o].name+' clan. You are a half-blood: you can learn both the '+cname(S.clan)+' and the '+CLAN[o].name+' skill trees.','kg');}
var _knNL=newLife;newLife=function(o){var r=_knNL.apply(this,arguments);try{knHalfBlood();nzBirth();save();render();}catch(e){if(window.SL_DEBUG)throw e;}return r;};
