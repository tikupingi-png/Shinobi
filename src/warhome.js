/* ---------- warhome.js: the war at home ----------
   While your village is at war, one evening every second year in the street where you live (every year in a short war), texts in warhome-scenes.js (kind `hearth`). When it's over, the evening when the tables are put out.
   The same six people through the whole war: R has the rice shop, P brings the letters, U lives next door, B is their boy, F was born in the enemy's village, K came with a cart.
   No numbers on the screen: how much there is to eat and how the street gets on are words. Both go to your front with the carts: a little supply and morale every year.
   S.wh = {v: village, w: war key, n: name of the war, y: first year, f: the enemy, town, p:{role:{n,x,by}}, br 0-4, sp 0-4, l: last evening, pl:[evenings of this war], over: year it ended, done:[every evening so far], mk:[{y,t}], ends:{war: end}, gen}. */
var HEARTH=(function(){
  var E=ENGINE,EP=EPISODE,
    ROLE={r:[44,62],p:[24,40],u:[38,48],b:[11,12],f:[52,64],k:[7,9]},PERS={r:'serious',p:'cheerful',u:'proud',b:'fierce',f:'serious',k:'cheerful'},
    M_=['Gorō','Denji','Heiji','Tokuzō','Yasuo','Mitsuru','Ginpei','Kōji','Rokuta','Shinta','Masao','Eikichi'],F_=['Ume','Shizu','Taki','Nobue','Itsuko','Haru','Kinu','Masae','Chie','Fusa','Mitsu','Yae'],
    BREAD=['The shelves are empty','Thin soup, every evening','It’ll do, if nobody’s greedy','There’s enough','There’s even something over'],
    MOOD=['nobody looks at anybody','they shut their doors early','they greet each other','they know who needs what','they’re one big kitchen'],
    CARD={rice:'Twelve people are standing outside the shop, and there are nine bags.',cart:'A cart’s standing in your street. There’s a door on it.',leave:'Somebody next door has come home for three days.',string:'The one who brings the letters is sitting on your step.',brick:'The boy from next door has grown since yesterday.',lamp:'There’s a light in a window, every night at eleven.',bell:'They’re coming for the bell.',whistle:'Somebody’s mending the school roof, with a number on his back.',home:'Somebody’s carrying a table out into the street.'};
  function wh(){var h=S.wh;if(!h||typeof h!=='object'||h.v!==S.village)h=S.wh={v:S.village};h.p=h.p&&typeof h.p==='object'?h.p:{};h.pl=h.pl||[];h.done=h.done||[];h.mk=h.mk||[];h.ends=h.ends||{};return h;}
  function home(){return !!(S&&S.alive&&S.village&&S.village!=='village_none'&&!bjWS()&&!(S.rogue&&S.rogue.active));}
  function wars(){try{return wtWars();}catch(x){return [];}}
  function war(){return wars()[0]||null;}
  function pick(L,q){return L[Math.floor(E.roll(q)*L.length)];}
  /* six people. Whoever has the right age stays for the next war, the children are new ones */
  function people(h){
    var y=curYear(),used=[String(S.name).split(' ')[0]];
    Object.keys(ROLE).forEach(function(k){var a=ROLE[k],o=h.p[k];if(o&&y-o.by>=a[0]&&y-o.by<=a[1]+16&&k!=='b'&&k!=='k')used.push(o.n);else delete h.p[k];});
    Object.keys(ROLE).forEach(function(k){if(h.p[k])return;var a=ROLE[k],q='wh'+k+h.w+(h.gen||0),x=E.roll(q+'x')<.5?'m':'f',P=x==='m'?M_:F_,j=Math.floor(E.roll(q+'n')*P.length),i=0;while(used.indexOf(P[j])>=0&&i++<P.length)j=(j+1)%P.length;used.push(P[j]);
      h.p[k]={n:P[j],x:x,by:y-a[0]-Math.floor(E.roll(q+'a')*(a[1]-a[0]+1))};});}
  function begin(w){
    var h=wh(),f=w.fronts.slice().sort(function(a,b){return wtStr(w,a)-wtStr(w,b);})[0],L=wdRegionsOf(S.village).filter(function(r){return r[0]!==WT_CAPR[S.village];});
    h.w=w.k;h.n=w.n;h.y=curYear();h.f=f;h.town=L.length?pick(L,'wht'+w.k)[1]:'the border';h.br=2;h.sp=2;h.l=null;h.pl=[];h.over=null;people(h);return h;}
  function entry(){return E.list('hearth')[0];}
  function scenes(){var en=entry();return en?en.data.scenes:[];}
  /* what comes next in this war: the shop first, a letter only after somebody had a face, the tables at the end */
  function next(h){
    if(h.over)return h.pl.length&&!h.ends[h.w]?'home':null;
    var L=scenes().map(function(s){return s.id;}).filter(function(i){return i!=='home'&&h.done.indexOf(i)<0;});
    if(!L.length)return null;if(L.indexOf('rice')>=0)return 'rice';L=L.filter(function(i){var s=scenes().filter(function(q){return q.id===i;})[0];return E.test(s.if,E.plain(entry().id));});
    return L.length?L[Math.floor(E.roll('whn'+h.w+h.done.length)*L.length)]:null;}
  function cur(){return S&&S.en&&S.en.wh||null;}
  function busy(){var e=S.en;return !!(cur()||e&&(e.cur||e.ls||e.iv||e.ap||e.ck||e.hs||e.ln||e.af||e.trs||e.par));}
  function wait(h){if(TRAIN.away())return 'You’re on the road';if(S.crisis&&S.crisis.active)return 'Something bigger is going on';if(h&&!h.over&&h.l!=null&&curYear()-h.l<(String(h.w).indexOf('c:')===0?2:1))return 'It’s quiet in your street this year';return '';}
  function plan(raw){if(!home()||!E.manual()||S.age<7||!S.wh||S.wh.v!==S.village||!S.wh.w)return null;var h=wh(),id=next(h);return id&&(raw||!wait(h))?id:null;}

  /* ---- the engine ---- */
  E.kind('hearth',{title:'The war at home',icon:'🏠',order:59.9,fields:{title:'str!',icon:'str',scenes:'scenes!'},scene:{'if':'cond'},
    scenes:function(en){return en.data.scenes;},skip:function(){return true;},block:function(){return 'comes when you go out into the street';},label:function(m){return m.en.data.title;},
    check:function(en,bad){en.data.scenes.forEach(function(s){if(!CARD[s.id])bad('scenes','the evening '+s.id+' has no line for its card');});},
    played:function(m,e){var c=e.wh,h=wh();if(!c)return;back(e,c);h.l=curYear();if(c.id==='home'){if(!h.ends[h.w])h.ends[h.w]='tired';}else{h.pl.push(c.id);h.done.push(c.id);}}});
  function back(e,c){e.last=c.b.last;e.kind=c.b.kind;e.mood=c.b.mood;e.wh=null;if(c.b.cur)e.cur=c.b.cur;if(c.b.off)e.off=c.b.off;}
  Object.keys(ROLE).forEach(function(k){E.role('street_'+k,function(){return S.wh&&S.wh.p&&S.wh.p[k]?['whface:'+k]:[];});});
  var _ext=EP.EXT.person;EP.EXT.person=function(k,id,mk){
    if(k!=='whface')return _ext?_ext.apply(this,arguments):null;var p=S.wh&&S.wh.p&&S.wh.p[id];if(!p)return null;
    return mk('whface:'+id,{id:'wh_'+id+'_'+p.n,name:p.n,age:Math.max(6,curYear()-p.by),sex:p.x,pers:PERS[id],alive:true},'mate',{bond:50});};
  function num(n,key,say){E.condition(n,{args:'num',say:function(a){return say+' '+a[0];},check:function(a){return /^[0-4]$/.test(a[0])?'':'must be 0 to 4';},fn:function(a){return !!S.wh&&(S.wh[key]==null?2:S.wh[key])>=+a[0];}});}
  num('street','sp','the street gets on, from');num('larder','br','there’s enough to eat, from');
  E.condition('thiswar',{args:'word',say:function(a){return 'the evening '+a[0]+' was in this war';},check:function(a){return CARD[a[0]]?'':'no such evening';},fn:function(a){return !!S.wh&&(S.wh.pl||[]).indexOf(a[0])>=0;}});
  E.condition('lampreal',{args:'',say:function(){return 'the light in the window is a signal';},fn:function(){return !!S.wh&&E.roll('whl'+S.wh.w)<.35;}});
  E.condition('returns',{args:'',say:function(){return 'the boy comes back';},fn:function(){return !!S.wh&&E.roll('whb'+S.wh.w)<.65;}});
  E.condition('anotherwar',{args:'',say:function(){return 'the street has seen a war before';},fn:function(){return !!S.wh&&Object.keys(S.wh.ends||{}).length>0;}});
  /* what became of somebody in this war. The evenings never come twice, so a flag belongs to the war in which its evening was */
  var FACT={cellar_kept:['rice','cellar'],cart_stayed:['cart','tookin','guests','roomfound'],cart_gone:['cart','school'],bell_saved:['bell','bellsaved'],string_done:['string'],leave_only:['leave'],brick_home:['brick','boystays'],brick_gone:['brick','boygone'],brick_back:['brick','boygone'],brick_lost:['brick','boygone'],
    lamp_friend:['lamp','lights','cleared','doubled'],lamp_away:['lamp','handed','fled'],lamp_mob:['lamp','mobbed'],whistle_kind:['whistle','fed','cooked','crossed']};
  function fact(k){var h=S.wh,x=FACT[k];if(!h||(h.pl||[]).indexOf(x[0])<0)return false;if(k==='leave_only')return h.pl.indexOf('string')<0;var f=E.state().f||{};if(x.length>1&&!x.slice(1).some(function(q){return f['athome.'+q]!=null;}))return false;
    return k==='brick_back'?E.test('returns'):k==='brick_lost'?!E.test('returns'):true;}
  Object.keys(FACT).forEach(function(k){E.condition(k,{args:'',say:function(){return 'what became of it: '+k.replace('_',', ');},fn:function(){return fact(k);}});});
  E.word('umbrella',{fn:function(){return S.village==='village_suna'?'parasol':'umbrella';}});
  E.word('enemyv',{fn:function(){return S.wh&&S.wh.f?vname(S.wh.f):'the other side';}});E.word('town',{fn:function(){return S.wh&&S.wh.town||'the border';}});E.word('warname',{fn:function(){return S.wh&&S.wh.n?'the '+String(S.wh.n).replace(/^the /i,'').replace(/^War with/,'war with'):'the war';}});
  function step(n,key,up,down){E.effect(n,{check:function(a){return /^[+-][12]$/.test(String(a||''))?'':'must look like '+n+':+1';},fn:function(a){var h=wh(),b=h[key]==null?2:h[key];h[key]=clamp(b+ +a,0,4);return h[key]>b?up:h[key]<b?down:'';}});}
  step('street','sp','🏘️ The street moves closer together','🏘️ Somebody’s shutting a door');step('larder','br','🍚 There’s a bit more on the table','🍚 There’s less on the table');
  E.effect('streetmark',{check:function(a){return /^(?:.|\n){10,160}$/.test(String(a||''))?'':'must be a sentence of 10 to 160 letters';},fn:function(a,C){wh().mk.push({y:curYear(),t:EP.text(String(a),C)});return '';}});
  var END={together:['🏘️ The street’s still a street',6,'good'],tired:['🏘️ The street goes to bed early',2,'info'],bitter:['🏘️ The street’s only houses now',-4,'bad']};
  E.effect('streetend',{check:function(a){return END[a]?'':'must be one of '+Object.keys(END).join(', ');},fn:function(a){var h=wh(),x=END[a];if(h.ends[h.w])return '';h.ends[h.w]=a;S.villageStanding=clamp((S.villageStanding==null?50:S.villageStanding)+x[1],0,100);if(S.warAftermath)S.warAftermath.morale=clamp((S.warAftermath.morale==null?50:S.warAftermath.morale)+x[1]*2,0,100);return x[0];}});
  /* somebody of theirs was treated as a person: it's remembered over there */
  E.effect('lessgrudge',{check:function(){return '';},fn:function(){var h=wh();(S.warGrudges||[]).forEach(function(g){if(g.holder===h.f&&g.against===S.village){g.heat=Math.max(0,(g.heat||0)-20);if(!g.heat)g.active=false;}});h.kind=1;return '🕊️ Somebody in '+vname(h.f)+' will tell it differently';}});

  /* ---- the years ---- */
  function front(h){ // the carts go from here to there
    var w=wars().filter(function(x){return x.k===h.w;})[0],F=window.WarFronts;if(!w||!F||!F.ensureAll||!h.pl.length)return 0;var a=(h.br-2)*3,b=(h.sp-2)*3,n=0;if(!a&&!b)return 0;
    try{F.ensureAll();}catch(x){}var L=S.warFronts&&S.warFronts.fronts||{};Object.keys(L).forEach(function(k){if(k.split('|')[0]!==w.k&&k.indexOf(w.k)<0&&!(w.w&&k.indexOf(w.w.id)>=0))return;var f=L[k];if(f.allySupply==null||f.allyMorale==null)return;f.allySupply=clamp(f.allySupply+a,0,100);f.allyMorale=clamp(f.allyMorale+b,0,100);n++;});return n;}
  function year(){
    if(!home()){if(S.wh&&S.wh.w&&S.village&&S.wh.v!==S.village)S.wh=null;return;}
    var c=cur(),e=S.en;if(c){e.cur=null;back(e,c);}var w=war(),h=S.wh;
    if(h&&h.w&&h.v===S.village&&!h.over&&!wars().some(function(x){return x.k===h.w;}))h.over=curYear();
    if(h&&h.over&&(h.ends&&h.ends[h.w]||!(h.pl||[]).length||curYear()-h.over>=4)){if(!h.ends)h.ends={};if((h.pl||[]).length&&!h.ends[h.w]){h.ends[h.w]='alone';log('🏘️ They put the tables out in your street, and they laid a place for you. It was still there the next morning.','info');}if(w&&w.k!==h.w&&!h.ends[w.k])begin(w);return;}
    if(!w)return;if(!h||h.v!==S.village||!h.w)begin(w);else if(w.k===h.w&&!h.over)front(h);}
  var _ag=ageUp;ageUp=function(){var a=S&&S.age,r=_ag.apply(this,arguments);if(S&&S.alive&&S.age!==a)try{year();}catch(x){if(window.SL_DEBUG)throw x;}return r;};
  /* an heir grows up in the same street */
  function carry(o,n){if(!o||!o.wh||o.wh.v!==n.village)return;var h=n.wh=JSON.parse(JSON.stringify(o.wh));h.gen=(h.gen||0)+1;}
  var _co=continueAs;continueAs=function(){var o=S,r=_co.apply(this,arguments);if(r!==false&&S&&S!==o&&o)try{carry(o,S);save();}catch(x){if(window.SL_DEBUG)throw x;}return r;};try{famAPI.continueAs=continueAs;}catch(x){}

  /* ---- playing ---- */
  function go(){
    if(busy()){toast('You’re in the middle of something.');return false;}var id=plan();if(!id)return false;var h=wh(),e=E.state(),m=E.moments().filter(function(x){return x.kind==='hearth'&&x.d.id===id;})[0],c={id:id};if(!m)return false;delete e.d[m.k];
    c.b={last:e.last==null?null:e.last,kind:e.kind||null,mood:e.mood||null,cur:e.cur||null,off:e.off||null};e.wh=c;e.cur=null;if(!E.start(m.k)){back(e,c);return false;}if(!HEADLESS)E.show();save();return true;}
  function words(h){return BREAD[h.br==null?2:h.br]+'. Out in the street '+MOOD[h.sp==null?2:h.sp]+'.';}
  function html(){
    if(!home()||!S.wh||S.wh.v!==S.village||!E.manual()||S.age<7)return '';var h=wh(),p=plan(),r=plan(1),live=h.w&&!h.over;if(!r&&!h.mk.length&&!(live&&h.pl.length))return '';
    return '<div class="card" id="wh-card"><b>🏠 Your street</b>'+(h.pl.length&&(live||r)?'<div class="muted">'+esc(words(h))+(live&&h.pl.length&&(h.br!==2||h.sp!==2)?' The carts for the front leave from here, and '+(h.br+h.sp>4?'they notice it out there.':h.br+h.sp<4?'it shows out there.':'that evens out, out there.'):'')+'</div>':'')+
      (h.mk.length?'<div class="af-mk">'+h.mk.slice(-4).map(function(m){return '<small class="muted">Year '+m.y+': '+esc(m.t)+'</small>';}).join('')+'</div>':'')+
      (cur()?'<button class="btn" data-wh="on">Go on</button>':r?'<button class="btn" data-wh="go"'+(p?'':' disabled')+'>Go out into the street</button><div class="muted">'+esc(p?CARD[r]:wait(h)+'.')+'</div>':'')+'</div>';}
  var _h=wtHTML;wtHTML=function(){var t=_h.apply(this,arguments);try{var c=html();if(c){var i=t.indexOf('</h2>');t=i<0?c+t:war()&&!plan()?t+c:t.slice(0,i+5)+c+t.slice(i+5);}}catch(x){if(window.SL_DEBUG)throw x;}return t;};
  function click(g){if(g==='go')go();else if(g==='on')E.show();if(!modalOn)render();}
  if(!HEADLESS&&document.addEventListener)document.addEventListener('click',function(e){var b=e.target&&e.target.closest&&e.target.closest('[data-wh]');if(!b||b.disabled||modalOn)return;click(b.getAttribute('data-wh'));});
  E.source('hearth',{title:'The war at home',cards:function(){
      if(!home()||!E.manual()||S.crisis&&S.crisis.active)return [];if(cur())return [{i:'🏠',t:'Your street',d:'You are in the middle of it.',b:'Continue',p:92,g:'wh|on'}];var p=plan();return p?[{i:'🏠',t:p==='home'?'It’s over':'Your street',d:CARD[p],b:'Go out',p:p==='home'?86:76,g:'wh|go'}]:[];},
    rows:function(){if(!home()||!S.wh)return [];var p=plan(1);return [{k:'hearth',id:p||'none',t:'The war at home',s:p&&!wait(S.wh)?'now':'wait',r:p?wait(S.wh)||p:'nothing open'}];}});
  return {state:wh,plan:plan,go:go,cur:cur,year:year,begin:begin,next:next,carry:carry,html:html,click:click,front:front,fact:fact,FACT:FACT,words:words,war:war,CARD:CARD,END:END};
})();
window.HEARTH=HEARTH;
