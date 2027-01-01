/* ---------- parley.js: the peace talks ----------
   Three days and two nights in a ferry house in the middle of a river, texts in parley-scenes.js (kind `parley`). Nobody clicks terms in a menu: what you say becomes what's on the sheet, and the envoy of the other side remembers how you said it.
   Who sits there: a Kage who chose “Negotiate peace” in a world war (signing ends it), or in its last year a jōnin with a reason to be sent (the war ends as it's told, the sheet is yours).
   Three envoys, one per war, and each needs something else: `list` a name on your list of prisoners, `hill` the hill where their people lie, `tired` to come home with something for once.
   war-peace.js still owns the terms, what they weigh and the treaty. Here it's only: how the war stands minus what you demand, plus trust, plus what the envoy needs. Never a dice roll, never a number on the screen.
   S.pt = {v, w: war id, n: its name, f: the enemy, as: kage|sent, y, kind, t: trust 0-5, e/g/o: {n,x,by} envoy, your guard, ferry house, l: day 0-4 or null, terms, tries, had:[kinds], mk:[{y,t}], old:{how the last one ended}, hill, gen}. */
var PARLEY=(function(){
  var E=ENGINE,EP=EPISODE,P=function(){return window.WAR_PEACE&&WAR_PEACE.peace;},
    DAYS=['ferry','kitchen','names','barrel','paper'],AGE={list:[60,68],hill:[27,33],tired:[43,52],g:[19,22],o:[55,66]},PERS={list:'serious',hill:'fierce',tired:'witty',g:'loyal',o:'serious'},
    M_=['Genzō','Hisashi','Morio','Sadao','Tamotsu','Yoshirō','Kansuke','Teppei'],F_=['Sumie','Chiyoko','Tomoe','Natsuko','Kazue','Setsu','Mineko','Ayako'],
    CARD={ferry:'There’s a house in the middle of the river, and a barrel for the weapons.',kitchen:'It’s the first night. There’s a light on in the kitchen.',names:'The second day. Two lists are lying on the table.',barrel:'Somebody’s standing next to your bed with a lantern.',paper:'The third day. The sheet’s nearly full.',after:'There’s a letter. Brown paper, a bit damp.'},
    WANT={list:['prisoners',['all_for_all'],['hold','selective']],hill:['borders',['buffer_zone','cede_borderlands'],['return_occupied']],tired:['hostages',['nonaggression_seal'],['kage_surety']]},
    SHEET={status_quo:'The border runs where it ran before the war',return_occupied:'The fields that were taken are given back',cede_borderlands:'The hill and the fields behind it change hands',buffer_zone:'No soldiers on the hill and in the fields, from neither side',
      all_for_all:'All prisoners go home',selective:'Prisoners with a rank go home, the others later',ransom:'Prisoners go home when they’re paid for',hold:'The prisoners stay where they are for now',
      none:'',modest:'Rice and timber for one year',heavy:'Payment for everything that’s broken',trade:'The roads are open for carts',
      ward_exchange:'One guest from each side lives with the other',nonaggression_seal:'Neither village attacks the other',kage_surety:'{K} vouches for all of it in person'},
    SORE={borders:'the line about the border',prisoners:'the line about the prisoners',reparations:'the line about the money',hostages:'the line about who vouches for it'};
  function raw(){var p=S&&S.pt;return p&&typeof p==='object'&&!Array.isArray(p)&&p.v===S.village?p:null;}
  function pt(){var p=raw();if(!p)p=S.pt={v:S.village};p.had=Array.isArray(p.had)?p.had:[];p.mk=Array.isArray(p.mk)?p.mk:[];p.terms=p.terms&&typeof p.terms==='object'?p.terms:{};return p;}
  function home(){return !!(S&&S.alive&&S.village&&S.village!=='village_none'&&!bjWS()&&!(S.rogue&&S.rogue.active));}
  function war(){var w=null;try{w=wtWars().filter(function(q){return q.kind==='c'&&q.fronts.length;})[0];}catch(x){}return w||null;}
  function done(w){var r=S.wars&&S.wars[w.w.id];return !!(r&&(r.out==='prevented'||r.treaty||(r.out==='peace'||r.out==='victory')&&r.e<curYear()));}
  function pick(L,q){return L[Math.floor(E.roll(q)*L.length)];}
  function title(v){return (VILLAGES[v]&&VILLAGES[v].kage)||'Kage';}
  function on(){var p=raw();return !!(p&&p.l!=null&&p.e);}

  /* why it's you they send */
  function why(f){
    var h=S.wh;if(h&&h.v===S.village&&h.f===f&&h.kind)return 'street';
    var n=S.npc||{};if(Object.keys(n).some(function(i){return CHAR[i]&&CHAR[i].village===f&&n[i].rel>=40&&canonAlive(i);}))return 'friend';
    if((S.stats&&S.stats.intelligence||0)>=70)return 'head';
    if((S.rep||0)>=150)return 'name';return '';}
  function foe(w){var h=S.wh;if(h&&h.v===S.village&&w.fronts.indexOf(h.f)>=0)return h.f;return w.fronts.slice().sort(function(a,b){return wtStr(w,a)-wtStr(w,b);})[0];}
  function sent(){ // the last year of the war, a jōnin with a reason, and not with a Kage's hat on
    if(!home()||S.age<18||!(RANK_IDX[S.rank]>=5)||wIsHokage())return null;var w=war();if(!w||curYear()!==w.w.e||w.w.e<=w.w.s||done(w))return null;
    var p=raw();if(p&&p.sw===w.w.id)return null;var f=foe(w);return why(f)?{w:w,f:f}:null;}
  function person(k,q,used){var a=AGE[k],x=E.roll(q+'x')<.5?'m':'f',L=x==='m'?M_:F_,j=Math.floor(E.roll(q+'n')*L.length),i=0;while(used.indexOf(L[j])>=0&&i++<L.length)j=(j+1)%L.length;used.push(L[j]);return {n:L[j],x:x,by:curYear()-a[0]-Math.floor(E.roll(q+'a')*(a[1]-a[0]+1))};}
  function begin(as){ // true when there's something to sit down for
    if(on())return true;var w=war();if(!home()||!w||!P())return false;var p=pt(),s=as==='kage'?null:sent();if(as!=='kage'&&!s)return false;
    var f=s?s.f:foe(w);if(!P().open({foe:f}))return false;
    var same=p.w===w.w.id&&p.f===f&&p.e,q='pt'+w.w.id+(p.gen||0),used=[String(S.name).split(' ')[0]];
    Object.keys(S.wh&&S.wh.p||{}).forEach(function(k){used.push(S.wh.p[k].n);});
    if(same)p.tries=(p.tries||1)+1;else{var K=['list','hill','tired'].filter(function(k){return p.had.indexOf(k)<0;});if(!K.length)K=['list','hill','tired'];
      p.kind=pick(K,q+'k');p.had.push(p.kind);p.tries=1;p.e=person(p.kind,q+'e',used);p.g=person('g',q+'g',used);p.o=p.o&&curYear()-p.o.by<80?p.o:person('o',q+'o',used);p.old=null;
      var h=S.wh,L=wdRegionsOf(S.village).filter(function(r){return r[0]!==WT_CAPR[S.village];});p.hill=h&&h.v===S.village&&h.f===f&&h.town||(L.length?pick(L,q+'h')[1]:'the border');}
    p.w=w.w.id;p.n=w.w.n;p.f=f;p.as=as==='kage'?'kage':'sent';p.y=curYear();p.t=same?clamp(p.t||1,0,3):1;p.l=0;p.terms={};p.ok=0;p.by=s?why(f):'';
    var F=E.state().f||{};Object.keys(F).forEach(function(k){if(k.indexOf('table.')===0)delete F[k];}); // the three days start from the beginning
    return true;}

  /* ---- what the sheet weighs ---- */
  function terms(){var p=pt(),o={};P()&&WAR_PEACE.CATS.forEach(function(c){o[c]=p.terms[c]||{borders:'status_quo',reparations:'none',prisoners:'all_for_all',hostages:'none'}[c];});return o;}
  function wish(t){var p=pt(),w=WANT[p.kind];if(!w)return 0;return w[1].indexOf(t[w[0]])>=0?1:w[2].indexOf(t[w[0]])>=0?-1:0;}
  function score(t){var p=pt();t=t||terms();if(!P())return 0;var w=wish(t);return lev()-45-P().evaluate(t).demand+((p.t==null?1:p.t)-1)*6+(w>0?14:w<0?-14:0);}
  function level(){var s=score();return s>=0?'sign':s>=-16||pt().ok?'almost':'far';}
  function sore(){var t=terms(),p=pt(),w=WANT[p.kind],T=WAR_PEACE.TERMS,b=null,d=0;if(w&&wish(t)<0)return w[0];WAR_PEACE.CATS.forEach(function(c){if(T[c][t[c]].d>d){d=T[c][t[c]].d;b=c;}});return b;}
  function soften(){var c=sore();if(!c)return false;var t=terms(),S_={return_occupied:'buffer_zone',buffer_zone:'status_quo',heavy:'modest',modest:'trade',trade:'none',hold:'all_for_all',selective:'all_for_all',ransom:'all_for_all',kage_surety:'nonaggression_seal',ward_exchange:'none'}[t[c]];if(!S_)return false;pt().terms[c]=S_;return true;}
  function lev(){if(!P())return 50;var l=P().leverage();return l.total-l.parts.diplomacy*.75+(l.parts.exhaustion-5)*1.6;} // rank and name count for little here, what you say does. Nobody’s tired of a war in its first year

  /* ---- the engine ---- */
  function cur(){return S&&S.en&&S.en.par||null;}
  function busy(){var e=S.en;return !!(cur()||e&&(e.cur||e.ls||e.iv||e.ap||e.ck||e.hs||e.ln||e.af||e.trs||e.wh));}
  function wait(){if(TRAIN.away())return 'You’re on the road';if(S.crisis&&S.crisis.active)return 'Something bigger is going on';return '';}
  function next(){ // which scene stands open, whatever else is going on
    if(!home()||!E.manual())return null;var p=raw();if(on())return DAYS[p.l];if(sent())return 'ferry';
    var o=p&&p.old;return o&&!o.seen&&curYear()-o.y>=4&&S.age>=12&&!fighting(o.f)?'after':null;}
  function fighting(f){try{return wtWars().some(function(w){return w.fronts.indexOf(f)>=0;});}catch(x){return false;}}
  function plan(){return wait()?null:next();}
  E.kind('parley',{title:'The peace talks',icon:'🕊️',order:59.95,fields:{title:'str!',icon:'str',scenes:'scenes!'},scene:{'if':'cond'},
    scenes:function(en){return en.data.scenes;},skip:function(){return true;},block:function(){return 'comes when there’s somebody to talk to';},label:function(m){return m.en.data.title;},
    check:function(en,bad){en.data.scenes.forEach(function(s){if(!CARD[s.id])bad('scenes','the day '+s.id+' has no line for its card');});},
    played:function(m,e){var c=e.par,p=pt();if(!c)return;back(e,c);if(c.id==='after'){if(p.old)p.old.seen=1;return;}if(p.l==null)return;p.l++;if(p.l>=DAYS.length)off();}}); // the last day always ends in a seal or on the ferry
  function back(e,c){e.last=c.b.last;e.kind=c.b.kind;e.mood=c.b.mood;e.par=null;if(c.b.cur)e.cur=c.b.cur;if(c.b.off)e.off=c.b.off;}
  [['envoy','e'],['guard','g'],['ferry','o']].forEach(function(r){E.role('parley_'+r[0],function(){var p=raw();return p&&p[r[1]]?['parface:'+r[1]]:[];});});
  var _ext=EP.EXT.person;EP.EXT.person=function(k,id,mk){
    if(k!=='parface')return _ext?_ext.apply(this,arguments):null;var p=raw(),o=p&&p[id];if(!o)return null;
    return mk('parface:'+id,{id:'pt_'+id+'_'+o.n,name:o.n,age:Math.max(16,curYear()-o.by),sex:o.x,pers:PERS[id==='e'?p.kind:id],alive:true,village:id==='e'?p.f:id==='o'?'village_none':S.village},'mate',{bond:50});};
  function word(n,say,f){E.condition(n,{args:'',say:function(){return say;},fn:function(){var p=raw();return !!(p&&f(p));}});}
  word('forlist','the envoy is looking for a name',function(p){return p.kind==='list';});word('forhill','the envoy’s people lie on the hill',function(p){return p.kind==='hill';});word('fortired','the envoy was sent to fail',function(p){return p.kind==='tired';});
  word('sentthere','you were sent',function(p){return p.as==='sent';});word('satbefore','you’ve sat here before',function(p){return p.tries>1;});
  word('theysign','they would sign this',function(){return level()==='sign';});word('almostthere','one line is too much',function(){return level()==='almost';});word('farapart','far too much',function(){return level()==='far';});
  word('softline','there’s a line that could go',function(){return !!sore();});word('ahead','the war’s going well',function(){return lev()>=58;});word('behind','the war’s going badly',function(){return lev()<42;});
  word('unsigned','nobody signed',function(p){return !!(p.old&&!p.old.s);});word('wassigned','it was signed',function(p){return !!(p.old&&p.old.s);});word('theirletter','the letter is for somebody who’s gone',function(p){return !!(p.old&&p.old.heir);});
  ['street','friend','head','name'].forEach(function(k){word('sentby_'+k,'why they sent you: '+k,function(p){return p.by===k;});});
  E.condition('believed',{args:'num',say:function(a){return 'the envoy believes you, from '+a[0];},check:function(a){return /^[0-5]$/.test(a[0])?'':'must be 0 to 5';},fn:function(a){var p=raw();return !!p&&(p.t==null?1:p.t)>=+a[0];}});
  var KEYS=Object.keys(SHEET).filter(function(k){return k!=='none';});
  E.condition('agreed',{args:'word',say:function(a){return 'on the sheet: '+a[0];},check:function(a){return KEYS.indexOf(a[0])>=0?'':'nothing like that can be on the sheet';},fn:function(a){var p=raw();if(!p)return false;var t=p.l==null&&p.old&&p.old.terms||p.terms||{};return Object.keys(t).some(function(c){return t[c]===a[0];});}});
  E.word('foev',{fn:function(){var p=raw();return p&&p.f?vname(p.f):'the other side';}});E.word('theirkage',{fn:function(){var p=raw();return 'the '+title(p&&p.f);}});E.word('homekage',{fn:function(){return 'the '+title(S.village);}});
  E.word('thehill',{fn:function(){var p=raw();return p&&p.hill||'the border';}});E.word('thatwar',{fn:function(){var p=raw();return 'the '+String(p&&p.n||'war').replace(/^the /i,'');}});
  E.word('lostone',{fn:function(){var p=raw(),L=['Jun','Sōta','Riku','Kei'].filter(function(n){return n!==String(S.name).split(' ')[0];});return L[EP.hash('lost'+(p&&p.w||'')+(p&&p.e&&p.e.n||''))%L.length];}});
  E.word('sheet',{check:function(a){return SORE[a]?'':'must be borders, prisoners, reparations or hostages';},fn:function(a){var x=SHEET[terms()[a]];return x?x.replace('{K}',up('the '+title(pt().f)))+'.':'';}});
  E.word('soreline',{fn:function(){var c=sore();return c?SORE[c]:'the whole of it';}});
  function up(s){return s.charAt(0).toUpperCase()+s.slice(1);}
  E.effect('believe',{check:function(a){return /^[+-][12]$/.test(String(a||''))?'':'must look like believe:+1';},fn:function(a,C){var p=pt(),b=p.t==null?1:p.t;p.t=clamp(b+ +a,0,5);var n=p.e&&p.e.n||'The envoy';return p.t>b?'🤝 '+n+' believes you a bit more':p.t<b?'🧊 '+n+' believes you a bit less':'';}});
  E.effect('onsheet',{check:function(a){return KEYS.indexOf(a)>=0||a==='nomoney'||a==='noward'?'':'nothing like that can be on the sheet';},fn:function(a){var p=pt();if(a==='nomoney')p.terms.reparations='none';else if(a==='noward')p.terms.hostages='none';else WAR_PEACE.CATS.forEach(function(c){if(WAR_PEACE.TERMS[c][a])p.terms[c]=a;});return a==='nomoney'||a==='noward'?'':'📜 '+SHEET[a].replace('{K}',up('the '+title(p.f)));}});
  E.effect('crossout',{check:none,fn:function(){return soften()?'📜 One line’s gone':'';}});
  E.effect('giveway',{check:none,fn:function(){var n=0;while(score()<0&&soften())n++;return n?'📜 '+(n>1?'Some lines are':'One line’s')+' gone':'';}});
  E.effect('sitdown',{check:none,fn:function(){pt().ok=1;return '';}});
  E.effect('sealit',{check:none,fn:seal});E.effect('breakoff',{check:none,fn:function(){off();return '';}});
  E.effect('tablemark',{check:function(a){return /^(?:.|\n){10,160}$/.test(String(a||''))?'':'must be a sentence of 10 to 160 letters';},fn:function(a,C){pt().mk.push({y:curYear(),t:EP.text(String(a),C)});return '';}});
  E.effect('coolgrudge',{check:function(a){return !a||/^\d+$/.test(a)?'':'must be a number';},fn:function(a){var p=pt();cool(p.old?p.old.f:p.f,+(a||20));return '🕊️ Somebody in '+vname(p.old?p.old.f:p.f)+' will tell it differently';}});
  function none(){return '';}
  function cool(f,n){(S.warGrudges||[]).forEach(function(g){if(g.holder===f&&g.against===S.village){g.heat=Math.max(0,(g.heat||0)-n);if(!g.heat)g.active=false;}});}

  /* ---- how it ends ---- */
  function seal(){
    var p=pt(),s=S,t=s.warPeace&&s.warPeace.talks;if(!t||t.status!=='open'||t.foe!==p.f)t=P().open({foe:p.f});if(!t){off();return '';}
    var T=terms(),rec=s.wars&&s.wars[p.w],was=rec?{e:rec.e,out:rec.out}:null,money=s.ryo;t.terms=T;t.agreedCounter=true;var r=P().sign();
    if(!r||r.result!=='signed'){off();return '';}
    rec=s.wars&&s.wars[p.w];if(rec){rec.kt=title(s.village);rec.vn=rec.vn||vname(s.village);rec.treaty=1;if(p.as==='sent'){rec.out=was&&was.out||'canon';}}
    if(p.as==='sent'&&s.ryo>money)s.ryo=money+Math.round((s.ryo-money)/10); // it's the village that's paid, not you
    if(p.t>=3)cool(p.f,15);close(1,T);return '🕊️ It’s signed';}
  function off(){var p=pt();if(p.l==null)return;var t=S.warPeace&&S.warPeace.talks;if(t&&t.status==='open')P().walkAway();close(0,terms());}
  function close(s,T){var p=pt();p.old={y:curYear(),f:p.f,s:s,t:p.t,terms:T,seen:0};if(p.as==='sent'||s)p.sw=p.w;p.l=null;}

  /* ---- the years ---- */
  function year(){var p=S.pt;if(!p||typeof p!=='object')return;if(p.v!==S.village){if(!cur())S.pt=null;return;}
    if(p.l==null||p.y===curYear())return;var c=cur(),e=S.en;if(c){e.cur=null;back(e,c);}off();log('🛶 You never went back to the ferry house. The other side waited one more day, and then somebody folded up the map.','bad');}
  var _ag=ageUp;ageUp=function(){var a=S&&S.age,r=_ag.apply(this,arguments);if(S&&S.alive&&S.age!==a)try{year();}catch(x){if(window.SL_DEBUG)throw x;}return r;};
  /* the letter from the ferry house finds the next one in the family */
  function carry(o,n){if(!o||!o.pt||o.pt.v!==n.village)return;var p=n.pt=JSON.parse(JSON.stringify(o.pt));p.gen=(p.gen||0)+1;p.l=null;if(p.old)p.old.heir=1;}
  var _co=continueAs;continueAs=function(){var o=S,r=_co.apply(this,arguments);if(r!==false&&S&&S!==o&&o)try{carry(o,S);save();}catch(x){if(window.SL_DEBUG)throw x;}return r;};try{famAPI.continueAs=continueAs;}catch(x){}

  /* ---- playing ---- */
  function go(){
    if(busy()){toast('You’re in the middle of something.');return false;}var id=plan();if(!id)return false;if(id==='ferry'&&!on()&&!begin('sent'))return false;
    var e=E.state(),m=E.moments().filter(function(x){return x.kind==='parley'&&x.d.id===id;})[0],c={id:id};if(!m)return false;delete e.d[m.k];
    c.b={last:e.last==null?null:e.last,kind:e.kind||null,mood:e.mood||null,cur:e.cur||null,off:e.off||null};e.par=c;e.cur=null;if(!E.start(m.k)){back(e,c);return false;}if(!HEADLESS)E.show();save();return true;}
  /* the Kage's choice in the war council */
  function kage(){if(!begin('kage'))return false;if(!go())toast('They’re waiting at the ferry house. You’ll find it on the War tab.');return true;}
  function html(){
    if(!home()||!E.manual())return '';var p=raw(),n=next();if(!n&&!(p&&p.mk.length))return '';
    return '<div class="card" id="pt-card"><b>🕊️ The ferry house</b>'+(p&&p.mk&&p.mk.length?'<div class="af-mk">'+p.mk.slice(-3).map(function(m){return '<small class="muted">Year '+m.y+': '+esc(m.t)+'</small>';}).join('')+'</div>':'')+
      (cur()?'<button class="btn" data-pt="on">Go on</button>':n?'<button class="btn" data-pt="go"'+(plan()?'':' disabled')+'>'+label(n)+'</button><div class="muted">'+esc(plan()?CARD[n]:wait()+'.')+'</div>':'')+'</div>';}
  function label(n){return n==='after'?'Open the letter':n==='ferry'?'Cross to the ferry house':'Go on with the talks';}
  var _h=wtHTML;wtHTML=function(){var t=_h.apply(this,arguments);try{var c=html();if(c){var i=t.indexOf('</h2>');t=i<0||!next()?t+c:t.slice(0,i+5)+c+t.slice(i+5);}}catch(x){if(window.SL_DEBUG)throw x;}return t;};
  function click(g){if(g==='go')go();else if(g==='on')E.show();if(!modalOn)render();}
  if(!HEADLESS&&document.addEventListener)document.addEventListener('click',function(e){var b=e.target&&e.target.closest&&e.target.closest('[data-pt]');if(!b||b.disabled||modalOn)return;click(b.getAttribute('data-pt'));});
  E.source('parley',{title:'The peace talks',cards:function(){
      if(!home()||!E.manual()||S.crisis&&S.crisis.active)return [];if(cur())return [{i:'🕊️',t:'The ferry house',d:'You are in the middle of it.',b:'Continue',p:96,g:'pt|on'}];var n=plan();
      return n?[{i:'🕊️',t:n==='after'?'A letter from the ferry house':'The peace talks',d:CARD[n],b:n==='after'?'Open':'Go',p:n==='after'?78:on()?95:90,g:'pt|go'}]:[];},
    rows:function(){if(!home())return [];var n=next();return [{k:'parley',id:n||'none',t:'The peace talks',s:n&&!wait()?'now':'wait',r:n?wait()||n:'no war that could end, or nobody who’d send you'}];}});
  return {state:pt,raw:raw,plan:plan,next:next,go:go,kage:kage,begin:begin,cur:cur,year:year,carry:carry,html:html,click:click,why:why,sent:sent,score:score,level:level,terms:terms,sore:sore,DAYS:DAYS,CARD:CARD,WANT:WANT,SHEET:SHEET};
})();
window.PARLEY=PARLEY;
