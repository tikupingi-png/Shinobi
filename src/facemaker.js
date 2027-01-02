/* ---------- Make your own face (facemaker.js) ----------
   On the page for a new life, and at any time in the game (☰ Menu, or a tap on your own face at the top). It costs nothing and changes nothing but the picture.
   S.av = {style, hair, dye, hair2, skin | tone, eye, beard, marks, glasses, scar, mask, band, shirt}: only what's been chosen; AVATAR.chosen() checks it, AVATAR.look() draws it.
   Eye powers, wounds, grey hair and the clothes of a rank come from the life itself and always win. An heir keeps the face they had as a child. */
var FACEMAKER=(function(){
  var STYLE={spiky:'Spiky',messy:'Messy',crop:'Short',buzz:'Shaved',slick:'Combed back',undercut:'Shaved sides',mohawk:'Crest',duck:'Swept back',wild:'Mane',side:'Over one eye',bowl:'Bowl cut',curls:'Curls',afro:'Afro',locs:'Locs',tail:'Tied up',knot:'Top knot',half:'Half up',long:'Long',waves:'Waves',hime:'Straight fringe',bob:'Bob',buns:'Buns',twin:'Two tails',braid:'One plait',braids:'Two plaits'},STYLES=Object.keys(STYLE),
    HAIR=[['#1f1d2b','Black'],['#2b3040','Blue-black'],['#3a2a26','Dark brown'],['#5a3b2c','Brown'],['#8a5a34','Chestnut'],['#b5653f','Copper'],['#a5432f','Rust red'],['#d8394a','Red'],['#7d1424','Dark red'],['#e08aa8','Pink'],['#d76fd0','Magenta'],['#7b5cb8','Violet'],['#3b4f8f','Blue'],['#4aa0d8','Light blue'],['#3aa0a8','Teal'],['#3f7a5a','Green'],['#9ac05a','Light green'],['#c9a25a','Sand'],['#f0d98c','Blond'],['#e8dcc0','Pale blond'],['#a9aeba','Silver'],['#efecf2','White']],
    DYE=[['none','None'],['streak','A streak'],['tips','The tips']],
    EYE=[['brown','Brown'],['black','Black'],['blue','Blue'],['green','Green'],['teal','Teal'],['violet','Violet'],['gold','Gold'],['grey','Grey'],['#b3323c','Red']],
    SKINS=['Very light','Light','Tanned','Brown','Dark'],
    SHIRT=[['#2f3c60','Navy'],['#4a5a44','Moss'],['#6e3a3a','Wine'],['#a8433a','Red'],['#c9782f','Orange'],['#5a4a3c','Earth'],['#4a4458','Plum'],['#3f5a68','Slate'],['#2a2730','Black'],['#e4ddd0','White']],
    AGE=[[7,'Child'],[16,'Teenager'],[27,'Grown up'],[70,'Old']],TAB=[['hair','Hair'],['face','Face'],['more','Details'],['cloth','Clothes']];
  var BEARD=[['none','Clean-shaven'],['stubble','Stubble'],['full','Full beard']],MARKS=[['none','None'],['whisk','Whiskers'],['fangs','Red fangs'],['swirl','Swirls'],['dots','Two dots'],['gills','Gills']],SCAR=[['none','None'],['cheek','On the cheek'],['nose','Across the nose'],['eye','Over one eye']];
  function pick(L){return L[Math.floor(Math.random()*L.length)];}                    // only for the picture: never the dice of the game
  function has(k,o){return Object.prototype.hasOwnProperty.call(o,k);}

  /* one editor: who() gives the person, get/set the choices */
  function editor(box,E){
    var tab='hair',age=E.age,shut=!!E.shut;
    function person(){return E.who();}
    function face(av,cls,a){return AVATAR.html(AVATAR.look(person(),{av:av,age:a==null?age:a,mood:'calm'}),{cls:cls,view:a==null?AVATAR.CARD:AVATAR.HEAD,alt:''});}
    function chip(k,v,t,on){return '<button type="button" class="lw-j'+(on?' on':'')+'" data-fm="'+k+'|'+v+'" aria-pressed="'+!!on+'">'+t+'</button>';}
    function dots(k,L,v){return '<div class="fm-c" role="group">'+L.map(function(q){var on=String(v).toLowerCase()===String(q[0]).toLowerCase();return '<button type="button" class="'+(on?'on':'')+'" data-fm="'+k+'|'+q[0]+'" aria-pressed="'+on+'" aria-label="'+q[1]+'" title="'+q[1]+'" style="--c:'+(q[2]||q[0])+'"></button>';}).join('')+
      (k==='skin'?'':'<label class="fm-own" title="Any colour"><span>＋</span><input type="color" data-own="'+k+'" aria-label="Any colour" value="'+(/^#/.test(v)?v:'#7a5a8a')+'"></label>')+'</div>';}
    function h(t){return '<div class="fm-h">'+t+'</div>';}
    function draw(){
      var av=E.get()||{},p=person(),o=AVATAR.look(p,{av:av,age:27}),out,n;
      out='<div class="fm-top"><div class="fm-f">'+face(av,'fm-big')+'</div><div class="fm-r"><div class="fm-a" role="group" aria-label="Age in the picture">'+AGE.map(function(a){return '<button type="button" class="'+(age===a[0]?'on':'')+'" data-fm="age|'+a[0]+'" aria-pressed="'+(age===a[0])+'">'+a[1]+'</button>';}).join('')+'</div>'+
        '<button type="button" class="btn" data-fm="dice|1">🎲 Surprise me</button><button type="button" class="btn" data-fm="born|1"'+(Object.keys(av).length?'':' disabled')+'>↺ As you were born</button>'+(shut?'<button type="button" class="btn pri" data-fm="open|1">✏️ Make your own</button>':'')+'</div></div>';
      if(shut){box.innerHTML=out;bind();return;}
      out+='<div class="fm-t" role="tablist">'+TAB.map(function(q){return '<button type="button" role="tab" class="'+(tab===q[0]?'on':'')+'" aria-selected="'+(tab===q[0])+'" data-fm="tab|'+q[0]+'">'+q[1]+'</button>';}).join('')+'</div><div class="fm-b">';
      if(tab==='hair')out+='<div class="fm-s">'+STYLES.map(function(k){var a=Object.assign({},av,{style:k}),on=o.style===k;return '<button type="button" class="'+(on?'on':'')+'" data-fm="style|'+k+'" aria-pressed="'+on+'">'+face(a,'fm-th',Math.max(16,age))+'<span>'+(STYLE[k]||k)+'</span></button>';}).join('')+'</div>'+h('Colour')+dots('hair',HAIR,o.hair)+(o.style==='buzz'?'':h('A second colour')+'<div class="iv-r">'+DYE.map(function(q){return chip('dye',q[0],q[1],(av.dye||'none')===q[0]);}).join('')+'</div>'+(o.dye?'<div style="margin-top:8px">'+dots('hair2',HAIR,o.hair2)+'</div>':''))+(o.sex==='m'?h('Beard')+'<div class="iv-r">'+BEARD.map(function(q){return chip('beard',q[0],q[1],av.beard===q[0]);}).join('')+'</div><p class="muted">It grows from 17 on, a full one from 18.</p>':'');
      else if(tab==='face'){
        out+=h('Skin')+dots('skin',AVATAR.SKIN.map(function(s,i){return [i,SKINS[i],s[0]];}),o.skinTone?'tone':o.skin)+h('Eyes');
        out+=E.power()?'<p class="muted">'+E.power()+'</p>':dots('eye',EYE.map(function(q){return [q[0],q[1],AVATAR.EYES[q[0]]||q[0]];}),o.eye);
        out+=h('Marks')+'<div class="iv-r">'+MARKS.map(function(q){return chip('marks',q[0],q[1],(o.marks||'none')===q[0]);}).join('')+'</div>';}
      else if(tab==='more'){
        out+=h('Scar')+'<div class="iv-r">'+SCAR.map(function(q){return chip('scar',q[0],q[1],(av.scar||'none')===q[0]);}).join('')+'</div><p class="muted">A real wound shows by itself.</p>'+h('What you wear on it')+'<div class="iv-r">'+
          chip('glasses',av.glasses===1||av.glasses==null&&o.glasses?0:1,'🕶️ Dark glasses',!!o.glasses)+chip('mask',av.mask?0:1,'🥷 Mask',!!av.mask)+chip('band',av.band===0?1:0,'🍃 Headband',av.band!==0)+'</div><p class="muted">You only get the headband when you’re a genin.</p>';}
      else out+=h('Colour')+dots('shirt',SHIRT,o.shirt)+'<p class="muted">What you wear over it comes from your clan and your rank.</p>';
      box.innerHTML=out+'</div>';bind();}
    function put(k,v){var av=Object.assign({},E.get()||{});
      if(k==='skin'){delete av.tone;av.skin=+v;}else av[k]=/^(glasses|mask|band)$/.test(k)?+v:v;E.set(av);}
    function dice(){var p=person(),L=STYLES.filter(function(k){return p.sex==='f'?k!=='buzz'&&k!=='mohawk':!/^(buns|twin|braids)$/.test(k);}),av={style:pick(L),hair:pick(HAIR)[0],skin:Math.floor(Math.random()*5),eye:pick(EYE)[0],shirt:pick(SHIRT)[0]};
      if(p.sex==='m')av.beard=pick(['none','none','stubble','full']);if(Math.random()<.2){av.dye=pick(['streak','tips']);av.hair2=pick(HAIR)[0];}if(Math.random()<.2)av.scar=pick(SCAR)[0];if(Math.random()<.12)av.marks=pick(MARKS)[0];if(Math.random()<.08)av.mask=1;E.set(av);}
    function bind(){
      Array.prototype.forEach.call(box.querySelectorAll('[data-fm]'),function(b){b.onclick=function(ev){ev.preventDefault();var a=b.getAttribute('data-fm'),i=a.indexOf('|'),k=a.slice(0,i),v=a.slice(i+1);
        if(k==='age')age=+v;else if(k==='tab')tab=v;else if(k==='open'){shut=false;k='tab';v=tab;}else if(k==='dice')dice();else if(k==='born')E.set(null);else put(k,v);
        draw();var again=box.querySelector('[data-fm="'+k+'|'+v+'"]')||box.querySelector('[data-fm^="'+k+'|"]');if(again&&again.focus)again.focus({preventScroll:true});};});
      Array.prototype.forEach.call(box.querySelectorAll('[data-own]'),function(b){b.onchange=function(){put(b.getAttribute('data-own'),b.value);draw();};});}
    draw();return draw;}

  /* ---- a new life ---- */
  var PICK=null,ON=false;
  function born(clan){return {clan_hyuga:'The Hyūga are born with theirs. You can’t change them, only lose them.',clan_otsutsuki:'The Ōtsutsuki are born with theirs.',clan_chinoike:'The Chinoike are born with theirs.'}[clan]||'';}
  var _oc=openCreate;openCreate=function(){
    var r=_oc.apply(this,arguments);PICK=null;ON=false;if(HEADLESS)return r;var n=$('c-name');if(!n||!n.insertAdjacentHTML)return r;
    var lab=n.previousElementSibling;(lab||n).insertAdjacentHTML('beforebegin','<div class="lbl">Your face</div><div class="fm" id="c-face"></div>');ON=true;
    function who(){return {name:(n.value||'').trim()||'Nameless',clan:$('c-clan').value,sex:$('c-sex').value,village:$('c-vil').value,ninja:1,rank:'genin',hv:1};}
    var redraw=editor($('c-face'),{who:who,age:16,shut:true,get:function(){return PICK;},set:function(v){PICK=v;},power:function(){return born($('c-clan').value);}});
    n.addEventListener('change',redraw);['c-sex','c-clan','c-vil'].forEach(function(id){var e=$(id);if(e)e.addEventListener('change',function(){setTimeout(redraw,0);});});return r;};
  var _nl=newLife;newLife=function(o){
    var on=ON,mine=o&&o.av||PICK,r=_nl.apply(this,arguments);ON=false;PICK=null;if(!S)return r;S.hv=1;                                         // everybody in this life may have the newer hair
    if(on)S.av=AVATAR.keep({name:o.name,clan:o.clan,sex:o.sex,village:o.village,ninja:1,hv:1,av:mine});   // exactly the face from the page
    else if(mine)S.av=AVATAR.chosen(mine);if(S.av){save();if(!HEADLESS)render();}return r;};
  /* the heir keeps the face they grew up with, and remembers yours */
  var _co=continueAs;continueAs=function(id){
    var old=S,k=(old.kids||[]).filter(function(x){return x.id===id;})[0],kid=null,par=null;try{kid=k&&AVATAR.keep(k);par=AVATAR.keep(old);}catch(e){if(window.SL_DEBUG)throw e;}
    var r=_co.apply(this,arguments);if(r===false||S===old||!S)return r;if(old.hv)S.hv=1;else delete S.hv;
    if(kid)S.av=kid;var p=(S.family||[]).filter(function(x){return x.id==='f_p1';})[0];if(p&&par)p.av=par;save();if(!HEADLESS)render();return r;};
  try{famAPI.continueAs=continueAs;}catch(e){}

  /* ---- during the game ---- */
  function open(){
    if(!S||!S.alive||modalOn||HEADLESS)return false;var m=$('menu');if(m)m.classList.remove('on');
    var a=S.age<12?7:S.age<20?16:S.age<60?27:70;
    queueModal({title:'✏️ Your face',html:'<div class="fm" id="fm-box"></div>',choices:[{text:'Done'}],bind:function(){editor($('fm-box'),{who:function(){return S;},age:a,get:function(){return S.av;},set:function(v){if(v&&Object.keys(v).length)S.av=AVATAR.chosen(v);else delete S.av;save();render();},
      power:function(){var o=AVATAR.look(S);return o.eyeL&&o.eyeR?'Your eyes show your power. Their own colour comes back when it’s gone.':born(S.clan);}});}});return true;}
  if(typeof mnMenu==='function'){var _mm=mnMenu;mnMenu=function(){var r=_mm.apply(this,arguments),w=!HEADLESS&&S&&S.alive&&document.querySelector('#menu-pn .mn-who');
    if(w&&!w.querySelector('.fm-go')){w.insertAdjacentHTML('beforeend','<button type="button" class="btn fm-go">✏️ Change your face</button>');w.querySelector('.fm-go').onclick=open;}return r;};}
  var _rd=render;render=function(){var r=_rd.apply(this,arguments),c=!HEADLESS&&S&&$('crest');if(c&&c.setAttribute&&!c.fmOn){c.fmOn=1;c.setAttribute('role','button');c.setAttribute('tabindex','0');c.title='Change your face';c.style.cursor='pointer';
    c.addEventListener('click',open);c.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();open();}});}return r;};
  return {open:open,editor:editor};
})();
window.FACEMAKER=FACEMAKER;
