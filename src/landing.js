/* ---------- LANDING: the land of the Ōtsutsuki in the Warring States. ----------
   Asked for by the player ("in the warring states, if you're an Otsutsuki, you should be able to descend somewhere and basically have territory").
   Design: docs/otsutsuki-plan.md, "Coming down: territory in the Warring States".
   A life that begins before Year 0 chooses where the family came down: a seat and five more tiles on the 500-tile map. From then on it's a clan
   like any other (key '_me' in S.gw.own), so wars, sieges, raids, envoys and the map work by themselves. What's added here:
   the moon's white tower, the sky's God Tree, the neighbours who saw the light, the head of the clan and who comes after them.
   State S.ot.ld = {p:place, s:seat tile, y:year, w:the clan that saw it, dry, d:{scene ids}, sy:year of the last scene, burnt, end, lost}. An heir keeps it. */
var LANDING=(function(){
  var CL='clan_otsutsuki';
  var PLACES={
    river:{n:'Between two fires',l:'Land of Fire, near the Naka River',nat:'fire',v:'village_konoha',at:[211,149],
      good:'The best fields on the map: +900 ryō a year.',bad:'Senju on one side, Uchiha on the other.',
      t:'by the river, where the good fields are. The Senju were on one side and the Uchiha on the other. “We thought it was empty,” she says. “It was only empty because they kept killing each other there.”'},
    peaks:{n:'The mountain nobody climbs',l:'Land of Lightning, in the peaks',nat:'lightning',v:'village_kumo',at:[252,40],
      good:'One path up: your home’s harder to storm.',bad:'The Yotsuki think that the mountain’s theirs.',
      t:'on a mountain, far up, where even the goats turn round. There’s one path. “Your grandfather wanted the view,” she says. “I wanted one path.”'},
    island:{n:'The island in the mist',l:'Land of Water, in the east',nat:'water',v:'village_kiri',at:[355,118],
      good:'No feud crosses the sea for six years.',bad:'The Kaguya live on the next beach, and they love a fight.',
      t:'on an island. You couldn’t see it for the mist, and they only noticed the sea when they were standing in it. On the next beach there were people with bones in their hands. They waved. “We waved back,” she says. “That was a mistake.”'},
    dune:{n:'The buried steps',l:'Land of Wind, in the south',nat:'wind',v:'village_suna',at:[60,210],
      good:'Something old under the sand: +5 ninjutsu and chakra control.',bad:'Water’s a day away.',
      t:'in the sand. There was nothing there, and then somebody’s foot hit a step. It went down, and there were more of them. They were very, very old, and the signs on the wall were ours. “So we weren’t the first,” she says. She never says anything after that.'}};
  var PK=Object.keys(PLACES);
  function mine(s){return !!(s&&s.clan===CL&&s.ot);}
  function ld(){return mine(S)?S.ot.ld:null;}
  function here(){return !!(ld()&&wsOn()&&!(S.oc&&S.oc.n));}
  function moon(){return S.ot.b==='moon';}
  function held(l){l=l||ld();return !!(l&&!l.lost&&gwOwner(l.s)==='_me');}
  function tiles(){return gwBuild().tiles.filter(function(t){return gwOwner(t.id)==='_me';});}
  function free(t){return !t.lm&&!Object.keys(GW.seat||{}).some(function(k){return GW.seat[k]===t.id;});}
  /* the six tiles of a place: the free one nearest to it, and the ones round that */
  function spot(k){var p=PLACES[k],g=gwBuild(),x=p.at[0]*GW_K,y=p.at[1]*GW_K;
    function d(t,a,b){return (t.cx-a)*(t.cx-a)+(t.cy-b)*(t.cy-b);}function ok(t){return t.nat===p.nat&&free(t)&&gwOwner(t.id)!=='_me';}
    var s=g.tiles.filter(ok).sort(function(a,b){return d(a,x,y)-d(b,x,y);})[0];if(!s)return [];var L=[s.id];
    while(L.length<6){var n=[];L.forEach(function(i){g.byId[i].nb.forEach(function(j){if(L.indexOf(j)<0&&n.indexOf(j)<0&&ok(g.byId[j]))n.push(j);});});if(!n.length)break;
      n.sort(function(a,b){return d(g.byId[a],s.cx,s.cy)-d(g.byId[b],s.cx,s.cy);});L.push(n[0]);}
    return L;}
  function owners(L){var n={};L.forEach(function(i){var o=gwOwner(i);if(GW_CL[o])n[o]=(n[o]||0)+1;});return Object.keys(n).sort(function(a,b){return n[b]-n[a];});}
  function nm(k){return twCN(k).replace(/ ?\(.*\)|[’']s clan$/g,'');}   // "the Reto", "the Chikamatsu"
  function both(L){return L.map(nm).join(' and the ');}
  function worse(k){if(!GW_CL[k]||/^(War|Ally|Vassal)$/.test(gwRel(k)))return;twGwSet(k,'Feud');var c=twCid(k);if(c)wsRel(c,-25);}
  function better(k){var i=GW_REL.indexOf(gwRel(k));if(!GW_CL[k]||i<0||i>2||twAt(k))return;twGwSet(k,GW_REL[i+1]);var c=twCid(k);if(c)wsRel(c,30);}
  /* who lives next to you: the clans whose tiles touch yours, the longest border first */
  function next(){var g=gwBuild(),n={};tiles().forEach(function(t){t.nb.forEach(function(j){var o=gwOwner(j);if(o!=='_me'&&GW_CL[o])n[o]=(n[o]||0)+1;});});return Object.keys(n).sort(function(a,b){return n[b]-n[a];});}
  function land(k,quiet){
    var p=PLACES[k],L=spot(k),w=owners(L);if(!L.length)return false;
    S.ot.ld={p:k,s:L[0],y:curYear(),w:w[0]||null,dry:0,d:{},born:S.age<1?1:0};
    L.forEach(function(i){gwFlip(i,'_me','light');});w.forEach(worse);
    vfS().home=p.v;
    if(k==='dune'){S.stats.ninjutsu=clamp((S.stats.ninjutsu||0)+5,0,100);S.stats.chakra_control=clamp((S.stats.chakra_control||0)+5,0,100);}
    log('🌠 Your family came down in the '+p.l+'. You hold '+L.length+' tiles of land. The '+both(w)+' want them back.','kg');tlAdd('🌠 The Ōtsutsuki came down in the '+p.l.split(',')[0]+'.','kg');
    if(!quiet&&S.ot.w)modalQ.unshift({title:'🌠 '+p.n,tag:p.l.split(',')[0],text:'You step out of the air, and the light goes out behind you. '+(moon()?'You build the tower in one night. It’s too big for you alone.':'You’ve still got one seed in your bag. You plant it, because you don’t know how else to begin.')+'\n\nIn the morning the '+nm(w[0])+' are standing at the edge of the field. One of them counts how many you are. It doesn’t take him long.',choices:[{text:'🗺️ Show me the land',fn:function(){setTimeout(function(){gwOpen(L[0]);},30);}},{text:'Continue'}]});
    else if(!quiet)modalQ.unshift({title:(moon()?'🗼 The white tower':'🌳 The seed'),tag:p.l.split(',')[0],text:(moon()?
      'They built it in one night, out of white stone. It hasn’t got a door at the bottom. “If somebody wants to visit, they’ll say so,” your grandmother says.\n\nThere are puppets on the stairs, a hundred and eight of them. They never sleep. One of them always holds your hand on the steep bit.':
      'They’d only brought one seed. They put it into the ground before they’d even put up a roof.\n\nIt’s as tall as a house now. Nobody’s ever watered it. The fields round it are so green that it hurts your eyes, and you’re not allowed to climb it. You’ve seen your father bow to it, early in the morning, when he thought that nobody was looking.')+
      '\n\nThe first ones who came were the '+nm(w[0])+'. They’d seen the light. They looked at the land, and then at your family, and one of them counted how many you were.',choices:[{text:'🗺️ Show me the land',fn:function(){setTimeout(function(){gwOpen(L[0]);},30);}},{text:'Continue'}]});
    save();return true;}
  /* a small picture of the map, with the four places on it */
  function chart(){var g=gwBuild(),x0=1e9,y0=1e9,x1=0,y1=0,P='',dots='';
    g.tiles.forEach(function(t){P+='M'+t.v.map(function(q){x0=Math.min(x0,q[0]);y0=Math.min(y0,q[1]);x1=Math.max(x1,q[0]);y1=Math.max(y1,q[1]);return Math.round(q[0])+' '+Math.round(q[1]);}).join('L')+'Z';});
    PK.forEach(function(k,i){var t=g.byId[spot(k)[0]];if(t)dots+='<circle cx="'+Math.round(t.cx)+'" cy="'+Math.round(t.cy)+'" r="30"/><text x="'+Math.round(t.cx)+'" y="'+Math.round(t.cy+13)+'">'+(i+1)+'</text>';});
    return '<svg class="ld-map" viewBox="'+[x0-8,y0-8,x1-x0+16,y1-y0+16].map(Math.round).join(' ')+'" aria-hidden="true"><path d="'+P+'"/>'+dots+'</svg>';}
  function ask(self){   // self: you've come down yourself (wander.js), and the clan down here is you
    var head=function(){if(self&&!khIsHead()){p4ensure(S);S.posts=S.posts||[];p4givePost('clan_head');khEnsure();}};
    if(HEADLESS||window.SL_AUTO){land(pickA(PK),true);head();return;}
    queueModal({title:self?'🌠 Where do you come down?':'🌠 Where did you come down?',tag:'Ōtsutsuki',html:'<div class="mt">'+esc(self?'From up here you can see all of it: the rivers, the smoke, and the places where there’s nobody. You can pick one.':'Your grandmother tells it every winter. There was a light in the sky, and the cocks crowed at midnight. “And where was that?” you ask, though you know.')+'</div>'+chart(),bind:function(){PK.forEach(function(k,i){var b=document.querySelector('#mbox button[data-i="'+i+'"]'),p=PLACES[k];if(b){b.classList.add('ld-b');b.innerHTML='<b>'+(i+1)+' · '+esc(p.n)+'</b><small>'+esc(p.good)+' '+esc(p.bad)+'</small>';}});},
      choices:PK.map(function(k,i){return {text:(i+1)+' · '+PLACES[k].n,fn:function(){if(self){land(k);head();return;}modalQ.unshift({title:'🌠 '+PLACES[k].n,tag:PLACES[k].l,text:'It was '+PLACES[k].t,choices:[{text:'Continue',fn:function(){land(k);}}]});}};})});}

  /* ---- what the neighbours think of it: each scene once in a life ---- */
  var SCENES={
    tree:[
      {id:'bucket',t:'The bucket',x:'Eleven people are standing at the gate, {A} and {B}. They’ve never stood next to each other before without somebody bleeding.\n\nAn old woman puts down a bucket and turns it over. A bit of dust comes out.\n\n“That’s our well,” she says. “It was our well. What does it drink, your tree?”'},
      {id:'fish',t:'The river’s a path now',x:'It’s the old woman again, and there are more of them this time. She’s brought a basket. There are fish in it, and they’ve been dead for a while.\n\n“We used to have a river,” she says. “Now we’ve got a path. The children like it.”\n\nShe isn’t shouting. You wish that she would.'},
      {id:'chair',t:'Nobody’s brought a bucket',x:'The {A} and the {B} are standing at the edge of your land, in two long lines. Nobody’s brought a bucket.\n\nThe old woman’s sitting in front of them on a kitchen chair. Somebody’s carried it here for her. “I thought I’d ask once more,” she says, “because I’m old, and I’ve got the time.”'}],
    tower:[
      {id:'light',t:'The cocks',x:'The tower shines. It can’t help it, it’s the stone. From the land of the {A} it looks as if the moon had sat down.\n\n“It’s the cocks,” says the man from the {A}. He’s got rings under his eyes. “They crow all night. Nobody’s slept since spring. My wife’s talking to the cocks.”',
        a:[['Hang cloths over the windows','Four hundred ells of black cloth. Your grandmother sews and swears in a language you don’t know. That night it’s dark, and far away you can hear a whole village snoring.','better',600],
           ['“Then eat the cocks”','He looks at you for a long time. The next morning there’s a cock tied to the foot of the tower. It’s got a good voice.','worse',0]]},
      {id:'stairs',t:'A child on the stairs',x:'There’s a boy of about six on the ninth floor. He’s one of the {A}. He climbed up for a bet, on the outside, and then he looked down.\n\nA puppet’s sitting next to him. It’s holding on to his shirt with two fingers, and it’s been doing that for three hours.',
        a:[['Take him home','He talks all the way, about the puppet. At the gate of the {A} there are forty people with torches and axes, and then it’s suddenly very quiet. Somebody gives you a pear.','better',0],
           ['Send the puppet with him','It carries him home and puts him down in front of his mother. She screams for quite a while. It bows. The boy says it’s the best day of his life, and the {A} dig a ditch along the border.','worse',0]]},
      {id:'lost',t:'A hundred and seven',x:'One of the puppets is missing. You find it in a field of the {A}. It’s wearing a straw hat and standing quite still, with its arms out, and there isn’t a bird for miles.\n\nThe farmer’s taken off his own hat. “I thought you’d thrown it away,” he says. “It’s very good at it.”',
        a:[['Let him keep it','It stays. In autumn there are six sacks of millet at the foot of the tower. On the top one sits the hat, mended.','better',0],
           ['Take it back','It comes at once. At the edge of the field it turns round and looks at the birds, and then it comes with you.','worse',0]]}]};
  function fill(t,A,B){return t.replace(/\{A\}/g,nm(A)).replace(/\{B\}/g,nm(B));}
  function say(t,x){modalQ.unshift({title:t,text:x,choices:[{text:'Continue'}]});}
  function burn(){var l=ld();l.burnt=curYear();next().forEach(better);S.happiness=clamp((S.happiness||50)-8,0,100);
    log('🔥 You burnt the God Tree. It took three days. The wells came back in spring, and the neighbours know who did it.','good');tlAdd('🔥 You burnt the God Tree of your family.','kg');}
  function wells(q){var l=ld(),N=next(),A=N[0],B=N[1]||N[0],cost=1200+300*tiles().length,ch=[];
    var head=khIsHead();
    ch.push({text:'🔥 Burn the tree',fn:function(){burn();say('🔥 Three days',(head?'':'You don’t ask anybody. Your father sees the smoke and comes running, and then he stops next to you and doesn’t say a word.\n\n')+'It burns for three days, and it doesn’t smell of wood. Your grandmother’s gone inside and shut the door.\n\nIn spring there’s water in the wells again. Somebody’s left a bucket outside your gate. It’s full.');}});
    if((S.ryo||0)>=cost)ch.push({text:'💧 Dig them a canal ('+fmt(cost)+' ryō)',fn:function(){S.ryo-=cost;l.dry=0;better(A);log('💧 You had a canal dug for the '+nm(A)+(B!==A?' and the '+nm(B):'')+'. It holds, for now.','good');
      say('💧 The canal','Your people dig, and after a while theirs dig as well, because yours are doing it wrong. It’s a good canal.\n\n“It’ll do for some years,” says the old woman. She’s looking at the tree while she says it.');}});
    ch.push({text:'“Then move”',fn:function(){l.dry=1;worse(A);worse(B);var w=twStart(A,'feud',{mom:45});if(w&&B!==A&&w.fal.indexOf(B)<0){w.fal.push(B);twGwSet(B,'War');twContested(w);}
      say('⚔️ Two old enemies','She nods. She picks up her things, and the '+nm(A)+(B!==A?' and the '+nm(B):'')+' go home together along the same path.\n\n'+(w?'They come back in the same way, eight days later, and this time there are four hundred of them.':'You’ve got enough wars already. This one’s going to wait for you.'));}});
    queueModal({title:'🌳 '+q.t,tag:'The God Tree',text:fill(q.x,A,B),choices:ch});}
  function tower(q){var A=next()[0];queueModal({title:'🗼 '+q.t,tag:'The white tower',text:fill(q.x,A,A),choices:q.a.filter(function(a){return !a[3]||(S.ryo||0)>=a[3];}).map(function(a){return {text:a[0]+(a[3]?' ('+fmt(a[3])+' ryō)':''),fn:function(){
      S.ryo-=a[3];if(a[2]==='better')better(A);else worse(A);var t=fill(a[1],A,A);log('🗼 '+q.t+'. '+t,a[2]==='better'?'good':'info');say('🗼 '+q.t,t);}};})});}
  function scene(){var l=ld(),y=curYear(),L=SCENES[moon()?'tower':'tree'];if(S.age<14||modalQ.length>2||l.sy!=null&&y-l.sy<4||!next().length)return false;if(!moon()&&(l.burnt||l.dry<4))return false;
    var q=L.filter(function(z){return !l.d[z.id];})[0];if(!q||moon()&&R()<.55)return false;l.d[q.id]=1;l.sy=y;(moon()?tower:wells)(q);return true;}

  /* ---- a year ---- */
  function year(){var l=ld();if(!l)return;
    if(!wsEra()){if(!l.end){l.end=curYear();var g=gwEnsure();g.scar=g.scar||{};
        if(!l.lost)g.scar[l.s]={n:moon()?'The white tower':l.burnt?'The black stump of the God Tree':'The stump of the God Tree',y:l.y};
        if(!moon()&&!l.burnt&&!l.lost)log('🪓 The clans who are building the new villages have one thing in common: they all come with axes. The God Tree takes them eleven days. Only the stump’s left.','info');}
      return;}
    if(!held()){if(!l.lost){l.lost=curYear();log((moon()?'🗼 The light in the white tower’s gone out.':'🌳 Strangers are cutting branches from the God Tree.')+' Your family’s home belongs to somebody else.','bad');}return;}
    if(l.p==='river'){S.ryo+=900;log('🌾 The fields by the river brought your family 900 ryō.','info');}
    if(!moon()&&!l.burnt){var T=tiles(),inc=Math.min(2500,400+80*T.length);S.ryo+=inc;l.dry=Math.min(9,(l.dry||0)+1);log('🌳 Everything grows round the God Tree: +'+fmt(inc)+' ryō.'+(l.dry>=3?' Further away, nothing does.':''),'info');
      if(T.length<16&&R()<.15){var c=[];T.forEach(function(t){t.nb.forEach(function(j){var q=gwBuild().byId[j],o=gwOwner(j);if(GW_CL[o]&&c.indexOf(j)<0&&free(q)&&!/^(Ally|Vassal)$/.test(gwRel(o)))c.push(j);});});
        if(c.length){var id=pickA(c),o=gwOwner(id);gwFlip(id,'_me','roots');worse(o);log('🌳 The roots have reached '+twTN(id)+'. The '+nm(o)+' have left it, because nothing of theirs grows there any more.','kg');}}}
    scene();}

  /* ---- the clan is a clan now ---- */
  var _gc=gwClan;gwClan=function(k){if(k==='_me'&&ld()&&!(S.oc&&S.oc.n))return {n:'Ōtsutsuki',g:moon()?'月':'樹',c:moon()?'#dfe5f2':'#9a86c8',tr:'kage',id:CL,nat:null};return _gc.apply(this,arguments);};
  function elder(){return S.family.filter(function(f){return f.alive&&/^f_(father|mother)$/.test(f.id);}).sort(function(a){return a.id==='f_father'?-1:1;})[0]||S.family.filter(function(f){return f.alive&&f.sib&&f.age>=16;}).sort(function(a,b){return b.age-a.age;})[0]||null;}
  var _wh=wsHead;wsHead=function(cl){cl=cl||(S&&S.clan);if(cl===CL&&here()&&!khIsHead()){var e=elder();return e?{name:e.name,tier:'kage',charId:null}:null;}return _wh.apply(this,arguments);};WS.head=wsHead;
  var _gh=gwHead;gwHead=function(k){if(k==='_me'&&here()&&!khIsHead()){var e=elder();return e?{n:e.name,tr:'kage'}:{n:'the clan elders',tr:'kage'};}return _gh.apply(this,arguments);};
  /* your father leads the family, and after him the eldest living child: the same rule as for every clan of the era */
  var _wi=wsInherit;wsInherit=function(f){if(!f||f.id!=='f_father'||!here()||khIsHead())return _wi.apply(this,arguments);
    var e=wsEldest(S.family.filter(function(x){return x.sib&&x.alive&&x.age>=0;}).concat([{id:'me',sex:S.sex,age:S.age,alive:true,name:S.name}]));
    if(e&&e.id==='me'){p4ensure(S);S.posts=S.posts||[];p4givePost('clan_head');khEnsure();S.clanStanding=clamp((S.clanStanding||40)+10,0,100);log('👑 '+f.name+' led the family. Now it’s you.','good');}
    else if(e)log('👑 Your '+(e.role||'sibling').toLowerCase()+' '+e.name+' leads the family now.','info');};
  var _wl=wsLandClans;wsLandClans=function(){if(!here()||S.clan!==CL)return _wl.apply(this,arguments);return next().map(twCid).filter(function(c){return c&&WS_CL[c]&&wsHeadId(c);});};
  var _vn=vname;vname=function(v){if(v==='village_none'&&here())return WS_LAND[PLACES[ld().p].v]||_vn.apply(this,arguments);return _vn.apply(this,arguments);};
  var _th=twHome;twHome=function(){if(here()&&held())return ld().s;return _th.apply(this,arguments);};
  var _gH=gwHome;gwHome=function(){if(here()&&held())return ld().s;return _gH.apply(this,arguments);};
  var _tw=twWall;twWall=function(){var n=_tw.apply(this,arguments);if(here()&&held())n+=(moon()?2:0)+(ld().p==='peaks'?1:0);return n;};
  var _ts=twStart;twStart=function(foe,why){if(why==='feud'&&here()&&ld().p==='island'&&curYear()-ld().y<6&&!(arguments[2]&&arguments[2].mom===45))return null;return _ts.apply(this,arguments);};
  TW_WHY.light='the night of the light';TW_WHY.roots='the God Tree';
  var _sx=twSheetExtra;twSheetExtra=function(id){var h=_sx.apply(this,arguments),l=ld();if(l&&l.s===id&&!l.end)h='<div class="gw-row"><span>'+(moon()?'🗼 The white tower':'🌳 The God Tree')+'</span><span>'+(l.lost?'built by your family, and lost':moon()?'puppets on the stairs: harder to storm':l.burnt?'burnt in year '+l.burnt:'riches for you, dry wells for the others')+'</span></div>'+h;return h;};
  /* ---- when ---- */
  var _ag=ageUp;ageUp=function(){var a=S&&S.age,r=_ag.apply(this,arguments);if(!S||!S.alive||S.age===a||!mine(S)||S.ot.a)return r;
    try{if(wsOn()&&!ld()&&!(S.oc&&S.oc.n))ask();else year();}catch(e){if(window.SL_DEBUG)throw e;}return r;};
  var _co=continueAs;continueAs=function(){var o=S,r=_co.apply(this,arguments);if(r&&S&&S!==o&&mine(S)&&o.ot&&o.ot.ld){S.ot.ld=JSON.parse(JSON.stringify(o.ot.ld));if(!(S.vf&&S.vf.done))vfS().home=PLACES[S.ot.ld.p].v;save();}return r;};
  try{famAPI.continueAs=continueAs;}catch(e){}
  return {PLACES:PLACES,nm:nm,spot:spot,land:land,ask:ask,year:year,next:next,tiles:tiles,held:held,SCENES:SCENES,scene:scene,chart:chart,elder:elder};
})();
window.LANDING=LANDING;
