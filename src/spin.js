/* What you're born with (the player, 2 January: "the same spin system as Blood Domain", "same code").
   A new life deals you a clan. Three spins, and up to three more that the last life has earned, change the clan,
   look for parents from the history books, or for what sleeps in you. What's left over waits for the chakra paper at
   three: your nature, and what's asleep in your blood. The chances are on the page. The code "god" lets you choose.
   Kept outside a life (KEY): {god, earned, draw:{clan,kin,inner,left,base}}. The draw survives a reload, so that a
   reload is no free spin. Inside a life: S.spun={left,god,inner,paper}. Lives from before have no S.spun, heirs neither. */
var SPIN=(function(){
  'use strict';
  var KEY='shindaiSpin_v1',FREE=3,MAX=3,
    /* the weights. A clan that isn't listed gets 5 */
    CLANS={clanless:20,clan_nara:7,clan_akimichi:7,clan_yamanaka:7,clan_aburame:7,clan_inuzuka:7,clan_sarutobi:7,clan_hozuki:6,clan_yuki:6,clan_terumi:5,clan_hyuga:5,clan_uzumaki:5,clan_sabaku:5,clan_namikaze:4,clan_kaguya:4,clan_uchiha:4,clan_senju:4,clan_otsutsuki:1},
    KIN={nobody:50,fugaku_mikoto:10,tobirama:9,minato_kushina:8,hashirama_mito:8,izuna:8,madara:7},
    INNER={
      none:{w:48,k:'無',n:'Nothing unusual',d:'You sleep well. Most people would give a lot for that.'},
      deep:{w:10,k:'泉',n:'A deep well',d:'There’s too much chakra in there for somebody so small. Cups crack when you’re cross.',st:'chakra_reserve'},
      quick:{w:10,k:'迅',n:'Quick hands',d:'Something falls off the table, and you’re already holding it.',st:'speed'},
      keen:{w:10,k:'耳',n:'Sharp ears',d:'You always know who’s coming up the stairs, and in what mood.',st:'perception'},
      stub:{w:10,k:'石',n:'A hard head',d:'You fall over, you get up, you fall over, you get up. It was like that with walking, and it’ll stay like that.',st:'willpower'},
      beast:{w:12,k:'尾',n:'A tailed beast',d:'There’s somebody else in there. He’s enormous, and he’s got an opinion of you.'}},
    PAPER={fire:['火','It goes up in flames. Somebody’s very quick with a wet cloth.'],wind:['風','It’s in two halves. Nobody’s seen it happen.'],lightning:['雷','It crumples up, all by itself, like a fist.'],earth:['土','It falls apart. You’ve got crumbs in your hand, and mud.'],water:['水','It’s soaking wet. So’s your sleeve.']};
  function read(){var m=null;try{m=JSON.parse(localStorage.getItem(KEY));}catch(e){}return m&&typeof m==='object'&&!Array.isArray(m)?m:{};}
  function write(m){try{localStorage.setItem(KEY,JSON.stringify(m));}catch(e){}}
  /* For one day this was called S.sp, which older code still adds skill points to. */
  function tidy(s){if(s&&s.sp&&typeof s.sp==='object'){s.spun=s.spun||s.sp;s.sp=0;}else if(s&&typeof s.sp==='string')s.sp=0;}
  function num(v){return typeof v==='number'&&v>0?Math.min(99,Math.floor(v)):0;}

  /* ---- chances: always without what you've just got, so that a spin always changes something ---- */
  function share(L){var s=L.reduce(function(a,x){return a+x.w;},0);return L.map(function(x){return {id:x.id,p:x.w/s};}).sort(function(a,b){return b.p-a.p;});}
  function odds(kind,now){
    var L=kind==='clan'?D.clans.map(function(c){return {id:c.id,w:CLANS[c.id]||5};}):
      kind==='kin'?Object.keys(KIN).filter(function(k){return k==='nobody'||CCHILD.PAIRS[k];}).map(function(k){return {id:k,w:KIN[k]};}):
      Object.keys(INNER).map(function(k){return {id:k,w:INNER[k].w};});
    return share(L.filter(function(x){return x.id!==now||kind==='kin'&&x.id==='nobody'||kind==='inner'&&x.id==='none';}));}
  function draw(o){var r=R(),i=0;for(;i<o.length-1;i++){r-=o[i].p;if(r<0)break;}return o[i].id;}

  /* ---- a hand ---- */
  function worth(s){if(!s||s.spun&&s.spun.god)return 0;var v=0,k=S;S=s;try{v=LG.score();}catch(e){v=0;}finally{S=k;}return v>=1300?3:v>=700?2:v>=300?1:0;}
  function pay(s){var m=read(),w=worth(s);if(w>num(m.earned)){m.earned=w;write(m);}return w;}
  function hand(){
    var m=read(),d=m.draw,e=Math.min(MAX,num(m.earned));
    if(!d||!CLAN[d.clan]||d.kin&&d.kin!=='nobody'&&!CCHILD.PAIRS[d.kin]||d.inner&&!INNER[d.inner])d=m.draw={clan:draw(odds('clan')),kin:'',inner:'',left:FREE+e,base:e};
    else if(e>num(d.base)){d.left=num(d.left)+e-num(d.base);d.base=e;}
    d.left=Math.min(FREE+MAX,num(d.left));write(m);return d;}
  function pair(d){return d.kin&&d.kin!=='nobody'?CCHILD.PAIRS[d.kin]:null;}
  function spin(kind){
    var d=hand(),m;if(!d.left||['clan','kin','inner'].indexOf(kind)<0||kind==='inner'&&pair(d))return null;d.left--;
    d[kind]=draw(odds(kind,d[kind]));
    if(kind==='kin'&&pair(d)){d.clan=pair(d).clan;d.inner='';}         // parents bring their clan, and their own story
    if(kind==='clan'&&pair(d)&&pair(d).clan!==d.clan)d.kin='';         // and another clan means other parents
    m=read();m.draw=d;write(m);return d;}
  function god(on){var m=read();m.god=on?1:0;write(m);return !!on;}
  function begin(s,d,g){ // the life has begun with this hand
    var m=read();delete m.draw;m.earned=0;write(m);s.spun={left:g?0:num(d.left)};if(g){s.spun.god=1;return;}
    var x=INNER[d.inner];if(!x||d.inner==='none'||s.cc)return;s.spun.inner=d.inner;
    if(x.st){s.stats[x.st]=Math.min(70,(s.stats[x.st]||20)+14);log('🎲 What sleeps in you: '+x.n.toLowerCase()+'. '+x.d,'good');}}

  /* ---- the chakra paper ---- */
  function asleep(s){return Object.keys(s.destiny||{}).filter(function(k){return D.kgs[k]&&!s.kg[k]&&!/mangekyo/.test(k);});}
  function fixed(s){return !!s.cc||Object.keys(s.destiny||{}).some(function(k){return s.destiny[k].per===0;});} // given by the parents, not by chance
  function due(s){return !!(s&&s.alive&&s.spun&&!s.spun.paper&&s.age>=3&&s.age<=12);}
  function nature(s){return s.nat&&s.nat.hy?'':s.nature;}
  function canNature(s){return !Object.keys(s.learned||{}).length;}
  function again(kind){ // another spin at the paper
    var s=S,p=s.spun;if(!due(s)||!p.left&&!p.god)return false;
    if(kind==='nature'){if(!canNature(s))return false;
      var now=nature(s),c=CLAN[s.clan].natures||{},L=NAT_EL.map(function(e){return {id:e,w:0.14+(c[e]||0)};});if(s.clan==='clan_hyuga')L.push({id:'',w:1});
      var e=draw(share(L.filter(function(x){return x.id!==now;})));s.nature=e||s.nature;s.nat={v:1,list:e?[e]:[],slots:1,old:0};if(!e)s.nat.hy=1;natKGAdd(s);natSync(s);}
    else if(kind==='blood'){if(fixed(s))return false;var old=s.destiny;s.destiny=rollDestinyFor(s.blood,s.eligible);nkRoll();Object.keys(old).forEach(function(k){if(s.kg[k])s.destiny[k]=old[k];});}
    else return false;
    if(!p.god)p.left--;save();return true;}
  function bloodName(k){return D.kgs[k].name.replace(/ \(.*/,'');}
  function paperHTML(){
    var s=S,p=s.spun,e=nature(s),B=asleep(s),had=Object.keys(s.kg||{}).filter(function(k){return D.kgs[k];}),can=p.god||p.left,
      btn=function(k,t){return '<button type="button" class="btn" data-spp="'+k+'"'+(can?'':' disabled')+'>🎲 '+t+'</button>';};
    return '<p>It’s only a small piece of paper. Everybody else in the family has held one, and now it’s your turn. '+(s.age<5?'You’re '+(s.age===3?'three':'four')+'. Your first idea is to eat it.':'You’re a bit old for it, and you’ve been pretending for weeks that you don’t mind.')+'</p>'+
      '<div class="spn-c'+(FLIP==='nature'?' flip':'')+'"><span class="spn-k" lang="ja">'+(e?PAPER[e][0]:'無')+'</span><div><b>'+(e?NAT_NAME[e]:'Nothing happens')+'</b><p>'+(e?PAPER[e][1]:'It’s a piece of paper. It goes on being one. “That happens,” they say, and they say it a bit too quickly.')+'</p></div></div>'+(canNature(s)?btn('nature','Spin the nature again'):'')+
      '<div class="spn-c'+(FLIP==='blood'?' flip':'')+'"><span class="spn-k" lang="ja">'+(B.length||had.length?'血':'無')+'</span><div><b>'+esc(B.length?B.map(bloodName).join(', '):had.length?had.map(bloodName).join(', '):'Nothing in the blood')+'</b><p>'+(B.length?'It’s asleep. When it’s going to wake up, and whether, nobody can tell you.':had.length?'It’s awake already.':'No bloodline’s asleep in you. You’ll have to do it all yourself, like most people.')+'</p></div></div>'+(fixed(s)?'':btn('blood','Spin the bloodline again'))+
      '<p class="muted" role="status">'+(p.god?'“God” is on: spin as often as you like.':p.left?(p.left===1?'One spin':p.left+' spins')+' left from your birth. They’re gone after this.':'No spins left.')+'</p>';}
  var FLIP='';
  function paper(){
    if(!due(S))return false;FLIP='';
    queueModal({title:'📄 The chakra paper',tag:'Childhood',stillValid:function(){return due(S);},html:'<div id="spn-p">'+paperHTML()+'</div>',bind:bindPaper,choices:[{text:'This is me',fn:accept}]});return true;}
  function bindPaper(){var b=$('spn-p');if(!b)return;
    Array.prototype.forEach.call(b.querySelectorAll('[data-spp]'),function(x){x.onclick=function(){var k=x.getAttribute('data-spp');if(!again(k))return;FLIP=k;b.innerHTML=paperHTML();bindPaper();var n=b.querySelector('[data-spp="'+k+'"]');if(n&&!n.disabled)n.focus({preventScroll:true});};});}
  function accept(){if(!due(S))return;S.spun.paper=S.age;S.spun.left=0;var e=nature(S);log('📄 The chakra paper: '+(e?NAT_NAME[e].toLowerCase():'nothing')+'.','good');save();render();}
  var _mi=migrateProg;migrateProg=function(o){tidy(o);return _mi.apply(this,arguments);};
  var _ag=ageUp;ageUp=function(){var a=S&&S.age,r=_ag.apply(this,arguments);if(S&&S.age!==a&&due(S))paper();return r;};
  var _di=die;die=function(){var was=S&&S.alive,r=_di.apply(this,arguments);if(was&&S&&!S.alive)pay(S);return r;};
  var _co=continueAs;continueAs=function(){var o=S,r=_co.apply(this,arguments);if(r!==false&&S!==o)pay(o);return r;};try{famAPI.continueAs=continueAs;}catch(e){}

  /* ==== the page for a new life ==== */
  function pc(p){var v=p*100;return (v<1?v.toFixed(1):Math.round(v))+'%';}
  function stack(t){return t.length<2||!/^[\u3040-\u9fff]+$/.test(t)?t:t.split('').map(function(x){return '<i>'+x+'</i>';}).join('');}
  function tier(w){return w>=7?['','Common']:w>=5?['u','Uncommon']:w>1?['r','Rare']:['l','One in a hundred'];}
  function kanji(c){return c.id==='clanless'?'無':(c.jp||'').replace(/[^\u3040-\u9fff]/g,'').slice(0,3)||c.name.charAt(0);}
  function name(kind,id){return kind==='clan'?(id==='clanless'?'No clan':CLAN[id].name):kind==='kin'?(id==='nobody'?'Nobody you’ve heard of':CCHILD.PAIRS[id].title):INNER[id].n;}
  function list(kind,now){return '<div class="spn-o">'+odds(kind,now).map(function(x){return '<span>'+esc(name(kind,x.id))+'</span><b>'+pc(x.p)+'</b>';}).join('')+'</div>';}
  function card(kind,k,t,sub,d,cls){return '<div class="spn-c '+(cls||'')+'" data-spc="'+kind+'"><span class="spn-k k'+Math.max(1,k.length)+'" lang="ja">'+stack(k)+'</span><div><b>'+esc(t)+'</b>'+(sub?' <small>'+esc(sub)+'</small>':'')+'<p>'+d+'</p></div></div>';}
  function beastNote(){var w=$('c-hostw');return w&&w.style.display!=='none'?'You can see below which one it is.':'But no beast lives in this village at this time. Choose another village or timeline below, or it’ll stay quiet.';}
  function html(d){
    var c=CLAN[d.clan],P=pair(d),x=INNER[d.inner],T=tier(CLANS[d.clan]||5),off=d.left?'':' disabled',kg=(c.kg||[]).filter(function(k){return D.kgs[k]&&!/mangekyo/.test(k);}).map(bloodName);
    return '<div class="lbl">What you’re born with</div>'+
      card('clan',kanji(c),name('clan',d.clan),P?'from your parents':T[1],esc(d.clan==='clanless'?'No crest on your back, and no elders who know better. You can be born in any village.':c.summary||c.history||'')+(kg.length?'<br><em>In the blood: '+esc(kg.join(', '))+'</em>':''),T[0])+
      '<button type="button" class="btn" data-sp="clan"'+off+'>🎲 Spin the clan'+(P?'<small>You’d lose your parents</small>':'')+'</button>'+
      (d.kin?card('kin',P?P.icon:'家',name('kin',d.kin),'',P?'They’re your father and mother now. Your story begins with them, in their village.':'Two people who love you, and who aren’t in any history book.',P?'r':''):'')+
      '<button type="button" class="btn" data-sp="kin"'+off+'>🎲 Spin '+(d.kin?'the parents again':'for famous parents')+'<small>About half the spins bring nobody. Famous parents bring their clan along.</small></button>'+
      (P?'':(x?card('inner',x.k,x.n,'',x.d+(x.st?' <em>'+STAT_LABEL[x.st]+' +14</em>':d.inner==='beast'?' <em data-spb>'+beastNote()+'</em>':''),d.inner==='beast'?'r':x.st?'u':''):'')+
      '<button type="button" class="btn" data-sp="inner"'+off+'>🎲 Spin '+(x?'again for what sleeps in you':'for what sleeps in you')+'</button>')+
      '<p class="spn-l" role="status"><b>'+(d.left?d.left===1?'One spin left.':d.left+' spins left.':'No spins left.')+'</b> '+(d.base?(d.base===1?'One of them was':d.base+' of them were')+' earned by your last life. ':'')+(d.left?'The ones you don’t use are kept for your chakra paper.':'')+'</p>'+
      '<details class="spn-d"><summary>The chances</summary><h4>Clan</h4>'+list('clan',d.clan)+'<h4>Parents</h4>'+list('kin',d.kin)+'<h4>What sleeps in you</h4>'+list('inner',d.inner)+'<p class="muted">You never get the same thing twice in a row. A good life earns up to three more spins for the next one.</p></details>';}
  function codeHTML(g){return '<details class="spn-d"><summary>Enter a code'+(g?' · “God” is on':'')+'</summary><form class="spn-f"><input aria-label="Code" id="spn-i" autocomplete="off" autocapitalize="off" maxlength="20"><button class="btn">Use it</button></form><p class="muted" id="spn-m" role="status">'+(g?'You choose everything yourself. Enter it again to switch it off.':'')+'</p></details>';}
  function fire(el,v){if(!el)return;el.value=v;el.dispatchEvent(new Event('change'));}
  function page(){
    var sel=$('c-clan'),cc=$('c-cc'),hw=$('c-hostw'),go=$('c-go'),first=$('create').querySelector('.lbl');if(!sel||!go||!first)return;
    var box=document.createElement('div'),busy=false,was=go.onclick,intro=$('create').querySelector('p.muted'),old=intro&&intro.textContent,still=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
    box.className='spn';box.id='c-spin';first.parentNode.insertBefore(box,first);
    function isGod(){return !!read().god;}
    function label(el){var p=el&&el.previousElementSibling;return p&&p.classList.contains('lbl')?p:null;}
    function hide(el,on){if(el)el.classList.toggle('spn-h',on);}
    function put(d){ // the form underneath still does the work
      var P=pair(d);if(!P)fire(cc,'');if(sel.value!==d.clan){fire(sel,d.clan);if(d.clan==='clanless')fire($('c-vil'),'village_konoha');}if(P&&cc&&cc.value!==d.kin)fire(cc,d.kin);beast(d);}
    function beast(d){var c=$('c-host');if(!c||isGod())return;c.checked=d.inner==='beast'&&!pair(d)&&hw.style.display!=='none';hide(hw,!c.checked);var n=box.querySelector('[data-spb]');if(n)n.textContent=beastNote();}
    function show(flip){
      var g=isGod(),d=g?null:hand();[sel,label(sel),cc,label(cc),$('c-info')].forEach(function(e){hide(e,!g);});hide(hw,!g);if($('c-host'))$('c-host').classList.toggle('spn-h',!g);
      if(intro)intro.textContent=g?old:'You don’t choose your family, you’re born into it. Your name, your face, the time and the village are up to you.';
      box.innerHTML=(g?'':html(d))+codeHTML(g);if(!g)put(d);bind();
      if(flip){var c=box.querySelector('[data-spc="'+flip+'"]');if(c)c.classList.add('flip');}}
    function bind(){
      Array.prototype.forEach.call(box.querySelectorAll('[data-sp]'),function(b){b.onclick=function(){turn(b.getAttribute('data-sp'));};});
      var f=box.querySelector('form');f.onsubmit=function(e){e.preventDefault();var v=$('spn-i').value.trim().toLowerCase();if(v!=='god'){$('spn-m').textContent='That isn’t a code. Check the spelling.';return;}god(!isGod());show();};}
    function turn(kind){
      if(busy)return;var d=spin(kind);if(!d)return; // the result is saved before anything moves
      var to=function(){busy=false;go.disabled=false;show(kind);var b=box.querySelector('[data-sp="'+kind+'"]');if(b&&!b.disabled)b.focus({preventScroll:true});};
      if(still)return to();busy=true;go.disabled=true;Array.prototype.forEach.call(box.querySelectorAll('button'),function(b){b.disabled=true;});
      var c=box.querySelector('[data-spc="'+kind+'"]'),L=odds(kind),i=0;
      if(!c){var b=box.querySelector('[data-sp="'+kind+'"]');b.insertAdjacentHTML('beforebegin',card(kind,'…','…','','&nbsp;',''));c=box.querySelector('[data-spc="'+kind+'"]');}
      /* An animation from somebody else (window.SPINFX) gets everything ready: the result is decided and saved, it only shows it.
         It calls done() exactly once. If it throws or returns false, the plain reel runs. */
      var ids=L.map(function(q){return q.id;}),item=function(q){var w=kind==='clan'?CLANS[q]||5:kind==='kin'?(q==='nobody'?9:4):q==='none'?9:q==='beast'?4:5;return {id:q,name:name(kind,q),kanji:kind==='clan'?kanji(CLAN[q]):kind==='kin'?(q==='nobody'?'家':CCHILD.PAIRS[q].icon):INNER[q].k,tier:{'':'common',u:'uncommon',r:'rare',l:'legendary'}[tier(w)[0]]};},once=0;
      if(window.SPINFX&&typeof SPINFX.play==='function')try{if(SPINFX.play({kind:kind,host:c,items:ids.map(item),result:item(d[kind]),done:function(){if(!once++&&box.isConnected)to();else busy=false;}})!==false)return;}catch(e){if(window.SL_DEBUG)throw e;}
      c.className='spn-c go';var k=c.querySelector('.spn-k'),n=c.querySelector('b'),s=c.querySelector('small'),p=c.querySelector('p');if(s)s.textContent='';p.style.visibility='hidden';c.setAttribute('aria-hidden','true');
      (function tick(){if(!box.isConnected){busy=false;return;}if(i>=15)return to();var q=L[(i*5+3)%L.length].id,t=kind==='clan'?kanji(CLAN[q]):kind==='kin'?(q==='nobody'?'家':CCHILD.PAIRS[q].icon):INNER[q].k;k.innerHTML=stack(t);k.className='spn-k k'+Math.max(1,t.length);n.textContent=name(kind,q);i++;setTimeout(tick,35+i*i*.9);})();}
    ['c-vil','c-era','c-generation'].forEach(function(id){var e=$(id);if(e)e.addEventListener('change',function(){if(!isGod())beast(hand());});});
    go.onclick=function(){if(busy)return;var g=isGod(),d=g?{}:hand(),o=S;if(!g)put(d);was.apply(this,arguments);if(S&&S!==o){begin(S,d,g);save();render();}};
    show();}
  var _oc=openCreate;openCreate=function(){if(S)pay(S);var r=_oc.apply(this,arguments);if(HEADLESS)return r;try{page();}catch(e){if(window.SL_DEBUG)throw e;if(typeof SLERR==='function')SLERR(e,'spin');}return r;};
  return {odds:odds,hand:hand,spin:spin,god:god,begin:begin,worth:worth,pay:pay,due:due,paper:paper,again:again,accept:accept,nature:nature,asleep:asleep,CLANS:CLANS,KIN:KIN,INNER:INNER,read:read,write:write,KEY:KEY};
})();
window.SPIN=SPIN;
