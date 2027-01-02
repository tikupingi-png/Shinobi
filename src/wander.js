/* ---------- WANDER: the Ōtsutsuki outside the Earth. ----------
   The player's priority ("The Otsutsuki outside of the earth? Is priority", "he could be going from planet to planet", world invasions). Design: docs/otsutsuki-plan.md,
   "Two ways to be born", "Always in twos", "Many worlds", "The chakra fruit". The words are in wander-scenes.js.
   Out there a year has nothing to do with the year on the Earth: year() runs INSTEAD of ageUp, so no mission, war or visit from down there reaches you, while the calendar goes on.
   One deed a year on the page of your world. A tree grows for three years, and every year somebody comes for it. In the fourth it wants one of your own blood.
   State: S.ot.w = {out:1|0, at:world, y:year you came, k:1 born out there, act:year of the last deed, hi:1 you're the higher one, r:rank 1-3, left:year you left the Earth,
     pt:{id,b:bond,by,k:1 you grew up together,g:1 had a fruit}|null, gone:[partners], p:{world:people}, n:{world:scenes seen}, a:{world:steps with the animal}, el:{world:'respect'|'strength'},
     d:{world:'empty'|'spared'}, t:{w,y,h:health}|null, th:thieves beaten, ps:scenes with the partner, kin:[family waiting out there]}
   S.ot.fr = [{w,y,of}] the fruits you've eaten. An heir has neither. One fruit makes you stronger than any Kage (the player). */
var WANDER=(function(){
  var CL='clan_otsutsuki',W=WSC.W,RANK=['','The bud 芽','The branch 枝','The trunk 幹'],GV={0:1,1:2.2,2:2.8,3:3.5,5:4.5,10:6.5,25:10};
  function w(){return S&&S.clan===CL&&S.ot&&S.ot.w||null;}
  function out(s){s=s||S;return !!(s&&s.clan===CL&&s.ot&&s.ot.w&&s.ot.w.out);}
  function fruits(s){s=s||S;return s&&s.ot&&Array.isArray(s.ot.fr)?s.ot.fr.length:0;}
  function gv(n){var k=Object.keys(GV).map(Number).sort(function(a,b){return a-b;}),v=1;for(var i=0;i<k.length;i++)if(n>=k[i]){var b=k[i+1];v=GV[k[i]]+(b!=null?(GV[b]-GV[k[i]])*(Math.min(n,b)-k[i])/(b-k[i]):0);}return v;}
  function pt(){var o=w();return o&&o.pt?WSC.PT[o.pt.id]:null;}
  function ptAge(){return curYear()-w().pt.by;}
  function fill(t){var p=pt(),f=p&&p.g==='f',o=w();return String(t).replace(/\{meet\}/g,p?p.meet:'').replace(/\{high\}/g,o.hi?'“This one,” she says, and she means you. All the grown-ups bow. {P} looks at the floor.':'“That one,” she says, and she means {P}. All the grown-ups bow. Nobody says anything to you. Your mother’s suddenly got something in her eye.')
    .replace(/\{P\}/g,p?p.n:'nobody').replace(/\{(he|him|his|He|His)\}/g,function(_,k){var r={he:f?'she':'he',him:f?'her':'him',his:f?'her':'his'}[k.toLowerCase()];return /[A-Z]/.test(k)?r.charAt(0).toUpperCase()+r.slice(1):r;});}
  function bond(n){var o=w();if(o&&o.pt)o.pt.b=clamp(o.pt.b+n,0,100);}
  function stat(k,n){S.stats[k]=clamp((S.stats[k]||0)+n,0,100);}
  function face(id){return id?'<img class="wd-f" src="portraits/otsu-'+id+'.webp" alt="" width="96" height="96" decoding="async">':'';}
  function m(t,x,ch,o){o=o||{};return {title:t,tag:o.tag||W[w().at].n,html:face(o.pic)+'<div class="mt">'+esc(fill(x))+'</div>',choices:ch||[{text:'Continue'}]};}
  function say(t,x,o){modalQ.unshift(m(t,x,o&&o.ch,o));}
  function put(q){if(modalOn)modalQ.unshift(q);else queueModal(q);}
  function note(t,c){log(fill(t),c||'info');}
  /* a scene with answers */
  function scene(q,icon,then){put(m((icon||'🌌')+' '+q.t,q.x,q.a.filter(function(a){var e=a[2]||{};return !e.need||(S.stats[e.need]||0)>=40;}).map(function(a){var e=a[2]||{};
    return {text:fill(a[0])+(e.need?' ('+({willpower:'willpower',strength:'strength'}[e.need])+' 40)':''),fn:function(){
      if(e.b)bond(e.b);if(e.st)stat(e.st,3);if(e.h)S.happiness=clamp((S.happiness||50)+e.h,0,100);if(then)then(e);
      note((icon||'🌌')+' '+q.t+'. '+a[1],e.h<0?'bad':'info');say((icon||'🌌')+' '+q.t,a[1]);}};}),{pic:q.pic}));}

  /* ---- who goes with you ---- */
  function deal(k){var o=w(),L=Object.keys(WSC.PT).filter(function(i){return (o.gone||[]).indexOf(i)<0;});if(!L.length){o.pt=null;return false;}
    o.pt={id:pickA(L),b:k?50:30,by:S.by-(k?0:ri(-2,3))};if(k)o.pt.k=1;else if(S.age<18)o.pt.by=S.by;return true;}
  function lose(){var o=w();if(o.pt){(o.gone=o.gone||[]).push(o.pt.id);o.pt=null;}}
  function fresh(at,k){S.ot.w={out:1,at:at,y:curYear(),hi:R()<.5?1:0,r:1,pt:null,gone:[],p:{},n:{},a:{},el:{},d:{},t:null,th:0,ps:0};if(k)S.ot.w.k=1;deal(!!k);return S.ot.w;}

  /* ---- a year out there ---- */
  function year(){if(!S||!S.alive||modalOn)return;var o=w();
    YS=ysSnap();S.age++;S.actions=4;S.rp=REL_PTS;S.tp=PROG.trainPts;fixTimeline(S);
    S.family.forEach(function(f){if(f.alive)f.age++;});(o.kin||[]).forEach(function(f){if(f.alive)f.age++;});(S.kids||[]).forEach(function(k){if(k.alive)k.age++;});if(S.partner&&S.partner.age!=null)S.partner.age++;
    S.health=clamp(S.health-(S.age>60?ri(1,5):0)+(S.age<60?ri(5,11):0),0,100);
    S.injuries=S.injuries.filter(function(j){j.y--;if(j.y<=0){log('🩹 Your '+j.n+' healed.','good');return false;}return true;});
    if(S.age<14){var g=0;while(S.level<Math.round(S.age*1.4)&&g++<4)gainXP(needXP(),'growing up among the worlds');}else gainXP(180+S.level*12,'a year among the worlds');
    if(S.age>=4)TRAIN.year();
    GODEYES.yearly();story();
    S.happiness=clamp(S.happiness+ri(-3,3),0,100);deathCheck();if(S.alive){save();render();}}
  function story(){var o=w(),q;
    if(o.k&&S.age<14){if(S.age===3)o.at='green';if(S.age===10)o.at='grey';q=WSC.kid[S.age];if(q)scene(q);return;}
    if(o.k&&!o.sent){o.sent=1;S.rank='genin';try{eaS().graduated=true;eaS().acad=1;}catch(e){}o.kin=S.family;S.family=[];put(m('🎒 '+WSC.bag.t,WSC.bag.x,go()));return;}
    if(!o.pt&&o.at!=='moon'&&!o.t&&(o.gone||[]).length<4&&(!o.al||curYear()-o.al>=2)){o.al=curYear();if(deal(false)){if(o.r>=3)o.hi=1;put(m('👁️ '+WSC.kasa.alone.t,WSC.kasa.alone.x+'\n\n'+pt().d,null,{pic:'kasa',tag:'Lady Kasa'}));return;}}
    if(o.t){tree();return;}
    if(o.pt&&curYear()>o.y&&o.ps<2&&R()<.5){var s=pt().s[o.ps++];scene(s,'👥');}}

  /* ---- the tree ---- */
  function foe(n,plus,tier,o){o=o||{};var at=w().at,re=at==='desert'?/^(Sand|Wind (Style|Release)|Desert)/:at==='heavy'?/^(Earth|Rock|Mud)/:null,T=re&&!o.ot?Object.keys(D.techs).filter(function(k){var t=D.techs[k];return re.test(t.n||'')&&/[CBA]/.test(t.r)&&(t.e||[]).some(function(e){return e.k==='d';});}).sort():[];
    return Object.assign({name:n,lv:clamp(S.level+plus,8,100),tier:tier,base:clamp(Math.round(avgStat())+plus,28,78),kg:[],techs:T.length?[T[Math.floor(R()*T.length)],T[Math.floor(R()*T.length)],T[Math.floor(R()*T.length)]]:[]},o.ot?{clan:CL,sex:o.s||'m'}:{});}
  function battle(title,en,done,help){var o=w();put({combatSpec:{kind:'mission',title:title,rank:en.tier,noKS:true,wd:o.at,wdHelp:help&&o.pt&&o.pt.b>=40?pt().n:'',enemy:en,done:function(r){done(r==='win');}}});}
  function tree(){var o=w(),t=o.t,n=curYear()-t.y,at=t.w;if(n<1)return;if(n>=4){ripe();return;}
    var v=WSC.wave[n-1],ch=[],hold=function(win){if(win){note('⚔️ '+v.n+': you held the tree.','good');if(n===3)stat('willpower',2);}else{t.h-=50;note('⚔️ '+v.n+': they got to the tree. Half of it’s gone.','bad');if(t.h<=0)fallen('They’ve won. You’re lying in the dust and you’re watching them put the torches to it. ');}};
    ch.push({text:'⚔️ Meet them in front of the tree',fn:function(){battle(v.n,n===3?foe(W[at].hero,5,'S'):n===2?foe(at==='desert'?'The sage of the scorpion':'The sage of the tortoise',1,'A'):foe(at==='desert'?'The leader of the scouts':'The strongest of the scouts',-3,'B'),hold,true);}});
    if(o.pt)ch.push({text:fill('👥 {P} takes the front, you stay with the tree'),fn:function(){var win=o.pt.g||R()<.3+o.pt.b/250;bond(win?4:-4);hold(win);say('👥 '+v.n,win?'You stand with your back against the trunk, and you can only hear it. Then it’s quiet, and {P} comes back out of the dust, limping and grinning.':'{P}’s lying at your feet, and {he}’s breathing. Behind {him} half the crown’s on fire.');}});
    if((o.p[at]||0)>=3)ch.push({text:'🤝 Put down your weapon and talk',fn:function(){say('🤝 '+v.n,WSC.talk[at],{ch:[{text:'🌱 Pull the tree out, here and now',fn:function(){spare();}},{text:'“I can’t”',fn:function(){battle(v.n,foe(W[at].hero,n===3?5:3,'S'),hold,true);}}]});}});
    ch.push({text:'🔥 Burn it yourself',fn:function(){spare();}});
    put(m('🌳 '+v.n+' · year '+n+' of 3',v[at],ch));}
  function fallen(why){var o=w(),at=o.t.w;o.t=null;finished(at,'spared');note('🔥 The tree on '+low(at)+' has burnt down.','info');say('🔥 The tree’s burning',(why||'')+WSC.burn[at].split('\n\n')[0]);}
  function spare(){var o=w(),at=o.t.w;o.t=null;o.p[at]=Math.max(4,o.p[at]||0);S.happiness=clamp((S.happiness||50)+10,0,100);note('🌱 You burnt your own tree. '+W[at].n+' is going to live.','good');tlAdd('🌱 You spared '+low(at)+'.','kg');say('🔥 The fire',WSC.burn[at]);finished(at,'spared',1);}
  function low(at){return W[at].n.replace(/^The/,'the');}
  function finished(at,how,own){var o=w(),had=o.d[at];o.d[at]=how;
    if(how==='empty'){delete o.el[at];if(o.r<3){o.r=3;stat('ninjutsu',6);stat('perception',4);later(WSC.kasa[3]);}}
    else if(!had&&o.r<2){o.r=2;stat('chakra_control',6);later(own?WSC.kasa.report:WSC.kasa[2]);}}
  function later(k){modalQ.push(m('👁️ '+k.t,k.x,null,{pic:'kasa',tag:'Lady Kasa'}));}
  function ripe(){var o=w(),p=pt(),th=WSC.thief[o.th],ch=[];
    if(S.age<18||p&&ptAge()<18){note('🌳 The bud’s still closed.');return;}
    var rock={text:'🪨 There’s somebody behind that rock',fn:function(){put(m('🪨 '+th.n,th.x,[{text:'⚔️ Fight him for it',fn:function(){battle(th.n,Object.assign(foe(th.n,4,'S',{ot:1,s:th.s}),{god:0}),function(win){
        if(win){o.th++;say('🍎 Somebody of your own blood',th.win,{ch:[{text:'Take the fruit',fn:function(){fruit(th.n);}}]});}
        else{var at=o.t.w;o.t=null;finished(at,'empty');note('🍎 '+th.n+' has taken the fruit, and the world’s dead all the same.','bad');say('🍎 Gone',WSC.thiefLost);}},true);}},{text:'🔥 Burn the tree instead. Nobody gets it.',fn:spare}]));}},
      fire={text:'🔥 Nobody. Burn it.',fn:spare};
    if(p&&!o.hi&&o.r<3){ // you're the one who's meant for it
      if(o.pt.b>=60){put(m('🌳 It’s you',WSC.ripe+'\n\nIt’s you. You only understand it now, because nobody’s looking at you.\n\n'+p.run,[{text:fill('🏃 Run away with {P}'),fn:function(){var at=o.t.w;o.t=null;bond(30);o.ex=1;finished(at,'spared',1);tlAdd('🏃 You ran away with '+p.n+'.','kg');note('🏃 You were meant to be given to the tree. You ran away with {P} instead. The bud has dried up.','good');say('🏃 Away','You don’t look round. You run hand in hand, as you did back then from the dog on the beach. Behind you there’s a sound as if somebody had bitten into something dry.',{ch:go()});}}].concat(th?[rock]:[])));return;}
      put(m('🌳 It’s you',WSC.ripe+'\n\n'+p.turn,[{text:'⚔️ Defend yourself',fn:function(){battle(p.n,foe(p.n,2,'S',{ot:1,s:p.g}),function(win){
        if(!win){var at=o.t.w;lose();o.t=null;finished(at,'spared');note('🌳 You were lying under the tree, and nothing happened. '+p.n+' has gone.','info');say('🌳 Nothing happens','You’re lying at the foot of the tree with your eyes shut. You wait. It takes a very long time.\n\nWhen you open them, there’s nobody there. The bud’s been cut off, and trampled, over and over, by somebody who must have been very angry. Or something else.');return;}
        say('🌳 '+p.n,'{P}’s on {his} knees. {He} isn’t afraid. {He} only looks tired, and very young. “Go on, then,” {he} says.',{ch:[{text:fill('🤝 Give {him} your hand'),fn:function(){bond(50);o.hi=1;note('🤝 You gave {P} your hand. Nobody was given to the tree.','good');spare();}},{text:fill('🌳 Give {him} to the tree'),fn:function(){give(p);}}]});},false);}},{text:fill('“I know. You’ve been crying for a week.”'),fn:function(){bond(40);say('🌳 '+p.n,'{P} lets go of everything {he}’s holding. You stand there for a while and don’t know where to put your hands.\n\n“And now?” {he} says.',{ch:[{text:'🔥 “Now we’ll make a fire”',fn:spare}].concat(th?[rock]:[])});}}]));return;}
    if(p){put(m('🌳 The bud',WSC.ripe+'\n\n'+p.ask,[{text:fill('“Yes. It’s you.”'),fn:function(){give(p);}}].concat(th?[rock]:[],[fire])));return;}
    put(m('🌳 The bud',WSC.ripe+'\n\nYou’re alone. There’s nobody here it could mean except you.',(th?[rock]:[]).concat([fire])));}
  function give(p){S.happiness=clamp((S.happiness||50)-25,0,100);S.trauma=Math.max(S.trauma||0,70);var n=p.n;say('🌳 '+n,p.give,{ch:[{text:'Take the fruit',fn:function(){fruit(n);}}]});lose();tlAdd('🌳 '+n+' was given to the tree.','kg');}
  function fruit(of){var o=w(),at=o.t.w,p=pt();o.t=null;finished(at,'empty');
    say('🍎 The fruit','It’s lying in your hand. It’s quite light.\n\n'+WSC.empty[at],{ch:[{text:'🍎 Eat it',fn:function(){eat(at,of);}}].concat(p?[{text:fill('🤲 Give it to {P}'),fn:function(){o.pt.g=1;bond(50);note('🍎 You gave the fruit to {P}.','good');tlAdd('🍎 You gave the fruit to '+p.n+'.','kg');say('🤲 '+p.n,'{He} looks at it, and then at you, and {he} doesn’t take it. You’ve got to close {his} fingers round it yourself.\n\nAfterwards the ground trembles when {he} laughs. {He} still walks on your left, as {he} always has. Whoever wants to get at you has to get past {him} now, and nobody gets past {him}.');}}]:[])});}
  function eat(at,of){(S.ot.fr=S.ot.fr||[]).push({w:at,y:curYear(),of:of});var n=fruits(),x=GODEYES.EYES[S.ot.e];tlAdd('🍎 You ate a chakra fruit ('+n+')','kg');
    log(n===1?'🍎 You’ve eaten a chakra fruit. No Kage on the Earth can stand up to you alone any more.':'🍎 Your '+(n===2?'second':n===3?'third':n+'th')+' chakra fruit. It was '+low(at)+', and it was '+of+'.','kg');
    if(n===1){
      modalQ.unshift({title:'👁️ '+x.n+' · level 5',tag:'1st chakra fruit',html:'<div class="ge-m">'+GODEYES.pic(S.ot.e)+'</div><div class="mt">'+esc(GODEYES.GREAT[S.ot.e].s)+'</div><p class="ge-n"><b>'+esc(GODEYES.GREAT[S.ot.e].b[0])+'</b> '+esc(GODEYES.GREAT[S.ot.e].b[1])+'. A new button in every fight.</p>',choices:[{text:'Continue'}]});
      if(S.ot.l<4){S.ot.l=4;S.ot.p=S.ot.p===1?1:0;modalQ.unshift({title:'👁️ Your eye has to decide',text:'It opens much too fast. You’ve got to choose which way it goes.',choices:x.p.map(function(q,i){return {text:q[0]+': '+q[1],fn:function(){S.ot.p=i;}};})});}S.ot.l=5;}
    say('🍎 '+(n===1?'The first fruit':'Fruit number '+n),n===1?WSC.eat:'You know the taste by now. That’s the worst thing about it.\n\n'+(n===2?'You notice in the evening that you aren’t tired. You won’t be tired any more. You lie down all the same, because everybody else does.':n===3?'You’re standing in the snow without shoes, and you only notice because somebody else is staring at your feet.':'You try to remember what the first one was called. It was on the tip of your tongue a moment ago.'));}

  /* ---- deeds: one a year ---- */
  function done(){return w().act===curYear();}
  function mark(){w().act=curYear();}
  function deeds(){var o=w(),at=o.at,L=[],P=WSC.ppl[at],A=WSC.ani[at],n=o.n[at]||0,a=o.a[at]||0;
    if(o.k&&!o.sent)return L;
    if(o.d[at]==='empty'){L.push(['door','🚪 Open a door','There’s nobody left here']);return L;}
    if(o.t){L.push(['guard','🛡️ Sleep at the foot of the tree','It recovers a little'],['spar','🥢 Train with '+(pt()?pt().n:'nobody'),'You get to know each other better'],['burn','🔥 Burn the tree','And let this world live']);return L.filter(function(q){return q[0]!=='spar'||pt();});}
    if(P&&n<P.length)L.push(['ppl',at==='moon'?'🍲 Go to the table':'🏘️ Go to the people',at==='moon'?'Somebody’s laying it every evening':n?'They know you by now':'You aren’t supposed to']);
    if(A&&!o.el[at]&&S.age>=14)L.push(['ani','🐾 Go to '+W[at].ani,a?'Step '+(a+1)+' of 3':'It was here long before you']);
    if(A&&!o.el[at]&&a>0&&S.age>=16)L.push(['force','👁️ Force it to obey','A very hard fight. It won’t forget it']);
    if(pt()&&at!=='moon')L.push(['spar','🥢 Train with '+pt().n,'You get to know each other better']);
    if(WSC.plant[at]&&!o.d[at])L.push(['plant','🌳 Plant the tree',S.age<16?'From sixteen on':'It takes three years, and they’ll all come',S.age<16]);
    if(o.at==='moon'&&!L.length)L.push(['sit','🥄 Stay for supper','Number seven’s your place now']);
    L.push(['door','🚪 Open a door',at!=='moon'&&!o.d[at]&&(o.p[at]||0)>=3?'You won’t plant anything here. You leave as a friend':'Another world, or the Earth']);return L;}
  function act(k){if(modalOn||!out()||!S.alive)return;var o=w(),at=o.at,q;if(!deeds().some(function(d){return d[0]===k&&!d[3];}))return;
    if(k==='door'){queueModal(m('🚪 Where to?','You reach into the air as if there were a curtain.',go().concat([{text:'Stay here'}])));return;}
    if(done()){toast('You’ve done enough for this year.');return;}mark();
    if(k==='ppl'){var i=o.n[at]||0;q=WSC.ppl[at][i];o.n[at]=i+1;scene(q,at==='moon'?'🌙':'🏘️',function(e){o.p[at]=(o.p[at]||0)+(e.p||0);if(at==='moon'&&i===2)tlAdd('🌙 A place at Tsukihime’s table','kg');});}
    else if(k==='ani'){var s=o.a[at]||0;q=WSC.ani[at][s];scene(q,'🐾',function(e){if(e.r)o.a[at]=s+1;if(e.pay){o.el[at]='respect';note('🐾 '+W[at].ani.replace(/^t/,'T')+' comes when you call, on every world.','good');tlAdd('🐾 '+W[at].ani.replace(/^t/,'T')+' comes when you call','kg');}});}
    else if(k==='force')battle('The elder of '+low(at),foe(W[at].ani.replace(/^t/,'T'),9,'S'),function(win){if(win){o.el[at]='strength';note('👁️ '+W[at].ani.replace(/^t/,'T')+' obeys you, for as long as you’re stronger.','kg');}else note('🐾 It shook you off like a fly.','bad');},false);
    else if(k==='spar'){bond(7);stat(pickA(['taijutsu','speed','ninjutsu']),2);gainXP(60+S.level*4,'training with '+pt().n);say('🥢 '+pt().n,pickA(['You win. {P} wants to go again. {He} wins. You want to go again. It gets dark.','{P} throws you into a bush, and then helps you to get the thorns out. It takes longer than the fight.','Neither of you gives in, so in the end you’re both lying on your backs, and arguing about which star is the one with the dog.']));nextIf();}
    else if(k==='guard'){o.t.h=Math.min(100,o.t.h+25);say('🛡️ At the foot of the tree','You lean against the trunk. It’s warm. If you put your ear to it, you can hear it drinking.');nextIf();}
    else if(k==='burn'){spare();nextIf();}
    else if(k==='sit'){S.happiness=clamp((S.happiness||50)+5,0,100);say('🥄 Supper',pickA(['Tsukihime’s laid the spoons the wrong way round on purpose, to see whether you’d notice.','Tama asks how many people fit on a horse. “Two,” you say. She writes down: “small horses”.','Forty plates, three people, and a hundred puppets who are clapping because somebody’s asked for more.']));nextIf();}
    else if(k==='plant'){o.t={w:at,y:curYear(),h:100};note('🌳 You planted the tree on '+low(at)+'.','kg');tlAdd('🌳 You planted a God Tree on '+low(at)+'.','kg');say('🌳 The seed',WSC.plant[at]);nextIf();}
    save();render();}
  function nextIf(){if(!modalOn&&modalQ.length)nextModal();}

  /* ---- doors ---- */
  function go(){var o=w(),L=[];['desert','heavy','moon'].forEach(function(k){if(k===o.at&&o.out)return;
      L.push({text:W[k].e+' '+W[k].n+(o.d[k]==='empty'?' (empty)':o.d[k]==='spared'?' (they know you)':''),fn:function(){move(k);}});});
    if(o.out&&(!o.k||o.sent))L.push({text:'🌍 The Earth, and stay there',fn:earth});return L;}
  function move(k){var o=w(),from=o.at;if(o.t){o.t=null;note('🌳 You left your tree behind. Somebody burnt it down on the same evening.');finished(from,'spared');}
    else if(o.out&&WSC.plant[from]&&!o.d[from]&&(o.p[from]||0)>=3){finished(from,'spared',1);tlAdd('🌱 You spared '+low(from)+'.','kg');}
    var was=o.seen&&o.seen[k];(o.seen=o.seen||{})[k]=1;o.at=k;o.y=curYear();o.out=1;
    note('🚪 You’ve gone through a door. '+W[k].n+': '+W[k].look);say(W[k].e+' '+W[k].n,o.d[k]==='empty'?WSC.empty[k]:was?(k==='moon'?'“Number seven,” says Tsukihime, without turning round. The soup’s already on the table.':'They see you from far away. Somebody puts another cup on the table.'):WSC.land[k],{pic:k==='moon'?'tsukihime':''});tab='life';if(!HEADLESS)setTab();save();}
  var VIL=['village_konoha','village_suna','village_kiri','village_kumo','village_iwa'];
  function earth(){var o=w(),y=curYear(),home=S.village&&S.village!=='village_none'?S.village:'';if(o.t){o.t=null;finished(o.at,'spared');}
    var land=function(){o.out=0;o.y=y;save();};
    var bye=o.pt?'\n\n{P} stays on the other side. “Somebody’s got to hold the door open,” {he} says. “You know where I am.”':'';
    if(home){var n=Math.max(0,y-(o.left==null?y:o.left));land();S.villageStanding=clamp((S.villageStanding==null?50:S.villageStanding)-Math.min(30,2*n),0,100);log('🌍 You’re back on the Earth, after '+n+' year'+(n===1?'':'s')+'.','kg');
      say('🌍 '+vname(home),n>1?'The guard at the gate holds your pass up to the light. “That ran out '+n+' years ago,” he says. He looks at you, and then at your hair. “Are you the one whose bed’s been let?”\n\nEverybody’s older. Somebody’s dog barks at you, and it’s the grandson of the dog you knew.':'You’ve only been gone for a moment. Nobody’s noticed, except for the neighbour who’s been feeding your cat.',{tag:'The Earth'});return;}
    if(y<1&&S.ws&&!wsDiverged()||y<1){land();log('🌍 You came down to the Earth.','kg');say('🌠 The Earth','One white moon. You know this place. You once left your sandals here.\n\nFar away there are fires, and somebody’s beating a drum. They’ve seen the light.'+bye,{tag:'Year '+y,ch:[{text:'Look round for a place to stay',fn:function(){LANDING.ask(1);}}]});return;}
    say('🌍 The Earth','One white moon. You know this place. You once left your sandals here.\n\nThere are five big villages down there. You could knock on one of the gates. You’d have to put on a hat.'+bye,{tag:'Year '+y,ch:VIL.map(function(v){return {text:(VILLAGES[v].e||'')+' '+vname(v),fn:function(){land();S.village=v;S.ot.a=1;S.rel=S.rel||{};S.rel[v]=Math.max(S.rel[v]||0,15);S.villageStanding=35;if(S.level>=30&&S.age>=14)promote('chunin','They tested you for three days, and then they stopped asking questions.');log('🌍 You live in '+vname(v)+' now. You’ve told them that you’re from very far away.','kg');tlAdd('🌍 You came down to the Earth, to '+vname(v)+'.','kg');
      say('🌍 '+vname(v),'“From where?” says the man at the gate. “From far away,” you say. He writes down “far away”. “And the hat?” “I get cold easily.”\n\nThey give you a room with a window. At night there’s one white moon in it, and if you look long enough, a light’s moving from window to window up there. Somebody’s laying a table.',{tag:vname(v)});}};}).concat([{text:'🧭 Far away from all of them',fn:function(){land();log('🌍 You live on the Earth now, far away from every village.','kg');}}])});}
  /* from the Earth out there: whoever knows where they're from, and has got the eye for it */
  function why(){if(!GODEYES.has(S)||!S.alive)return 'no';if(out())return 'no';if(GODEYES.secret())return 'You don’t even know yet where you’re from.';if(S.age<16)return 'From sixteen on.';if(S.ot.l<3)return 'Your eye isn’t ready (level 3).';
    if(S.rank==='kage')return 'A Kage can’t just walk out of the world.';if((S.kids||[]).some(function(k){return k.alive&&k.age<16;}))return 'You’ve got a child who wants supper at six.';if(S.crisis&&S.crisis.active)return 'Not in the middle of this.';if(typeof wtWars==='function'&&S.village!=='village_none'&&wtWars().length)return 'Your village is at war. You’d be a deserter.';return '';}
  function leave(){if(why()||modalOn)return;var o=w(),first=!o;if(first){o=fresh(S.ot.b==='moon'?'moon':'desert');o.pt=null;}o.out=0;o.left=curYear();
    queueModal({title:'🚪 The door',tag:'Yomotsu Hirasaka',text:(first?(S.ot.b==='moon'?'There’s an old door, and it’s in the sea. You only see it at full moon: a white frame, and behind it stairs.':'You reach into the air as if there were a curtain. You don’t know who taught you that. There is a curtain.')+' Behind it it’s dark, and it smells of snow and iron.':'The curtain’s where it always was.')+'\n\nDown here the years are going to go on without you. Whoever you leave behind gets older, and the wars happen without you.',
      choices:go().concat([{text:'Stay on the Earth',fn:function(){if(first)delete S.ot.w;}}])});}

  /* ---- the page ---- */
  function treeSVG(n){if(n==null)return '';var h=[16,34,58,80,92][Math.min(4,n)],x=250,y=104;return '<g stroke="#1b1216" fill="none" stroke-linecap="round"><path stroke-width="'+(2+n*2)+'" d="M'+x+' '+y+'q-3 -'+h/2+' 2 -'+h+'"/><path stroke-width="'+(1+n*.8)+'" d="M'+x+' '+(y-h*.5)+'q-'+h*.3+' -'+h*.1+' -'+h*.45+' -'+h*.4+'M'+x+' '+(y-h*.6)+'q'+h*.3+' -'+h*.1+' '+h*.42+' -'+h*.34+'M'+(x-h*.24)+' '+(y-h*.68)+'q-2 -'+h*.15+' 4 -'+h*.26+'M'+(x+h*.24)+' '+(y-h*.75)+'q6 -'+h*.06+' 4 -'+h*.2+'"/></g>'+(n>=4?'<circle cx="'+(x+2)+'" cy="'+(y-h-3)+'" r="7" fill="#e2445c"/>':'');}
  function sky(at){var o=w(),t=o.t&&o.t.w===at?curYear()-o.t.y:null,dead=o.d[at]==='empty',S0='';for(var i=0;i<26;i++)S0+='<circle cx="'+(i*53%360)+'" cy="'+(i*29%70)+'" r="'+(i%3?.7:1.2)+'" fill="#fff" opacity=".75"/>';
    var C={green:['#123a33','#5f9a6a'],grey:['#26282c','#6b6a68'],desert:['#3b1522','#c96a3a'],heavy:['#1d1a33','#77618c'],moon:['#05060d','#161a2c']}[at];if(dead)C=['#232326','#5f5c5c'];
    var B={green:'<path fill="#1d4a37" d="M0 95q90-40 190-8t170-14v60H0z"/><path fill="none" stroke="#a9d8d8" stroke-width="5" d="M40 130q60-22 120-18t110-22"/>',
      grey:'<path fill="#45444a" d="M0 100q120-16 360-4v34H0z"/><path fill="#2f2c31" d="M196 102l8-22h84l10 22z"/><ellipse cx="246" cy="80" rx="42" ry="6" fill="#57525a"/>',
      desert:'<circle cx="82" cy="62" r="20" fill="#ffd9a0" opacity="'+(dead?.2:.95)+'"/><path fill="#8d3b2a" d="M0 92q70-34 150-6t210-16v60H0z"/><path fill="#5d2420" d="M0 112q110-26 200-6t160-8v32H0z"/>'+(dead?'':'<g fill="#2c1214"><path d="M118 106h22v14h-22z"/><path d="M114 106l15-10 15 10z"/></g>'),
      heavy:'<circle cx="92" cy="22" r="62" fill="#a48bb6" opacity=".35"/><path fill="#3d3350" d="M0 104q180-22 360-2v28H0z"/>'+[40,92,150].map(function(x){return '<path fill="#201a2c" d="M'+x+' 112a19 11 0 0 1 38 0z"/>'+(dead?'':'<rect x="'+(x+15)+'" y="105" width="8" height="5" fill="#ffcf7a"/>');}).join(''),
      moon:S0+'<circle cx="72" cy="44" r="25" fill="#3f78c8"/><path fill="#7fc08a" d="M58 34q12-10 20 2t-8 14-14-2zM82 50q10 0 8 10t-12 4z" opacity=".85"/><path fill="#d9dce8" d="M0 110q180-18 360 0v20H0z"/><g fill="#f3f4fb"><path d="M196 110V66h20v44zM226 110V42h28v68zM264 110V60h18v50z"/><path d="M192 66l14-16 14 16zM222 42l18-24 18 24zM260 60l13-15 13 15z"/></g><g fill="#ffcf7a"><path d="M236 62h6v8h-6zM236 82h6v8h-6zM203 80h5v7h-5zM270 74h5v7h-5z"/></g>'}[at];
    return '<svg class="wd-sky'+(dead?' dead':'')+'" viewBox="0 0 360 130" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="wdg" x2="0" y2="1"><stop stop-color="'+C[0]+'"/><stop offset="1" stop-color="'+C[1]+'"/></linearGradient></defs><path fill="url(#wdg)" d="M0 0h360v130H0z"/>'+B+treeSVG(t)+'</svg>';}
  function page(){var o=w(),at=o.at,q=W[at],p=pt(),n=fruits(),h='<div class="wd">'+sky(at)+'<h2>'+esc(q.n)+'</h2><p>'+esc(o.d[at]==='empty'?WSC.empty[at].split('\n\n')[0]:q.look)+'</p>'+(q.rule?'<p class="muted">'+esc(q.rule)+'</p>':'');
    if(o.t)h+='<p class="wd-t"><b>The God Tree</b> '+(curYear()-o.t.y>=3?'The bud opens next year.':'Year '+(curYear()-o.t.y+1)+' of 3. Next year: '+WSC.wave[curYear()-o.t.y].n.toLowerCase()+'.')+(o.t.h<100?' It’s damaged ('+o.t.h+'%).':'')+'</p>';
    if(p){var f='';try{f=window._portraitHTML({name:p.n,sex:p.g,clan:CL,village:'village_none',age:ptAge()})||'';}catch(e){}
      if(!o.k||S.age>=5)h+='<div class="card pcard">'+f+'<div class="grow"><b>'+esc(p.n)+'</b><small>'+esc(p.d)+'</small><div class="bar"><div class="tr"><div class="fi" style="width:'+o.pt.b+'%;background:var(--gold)"></div></div></div></div></div>';}
    var L=deeds(),used=done();if(L.length){h+='<h3>'+(used?'You’ve done enough for this year':'What you do this year')+'</h3>';L.forEach(function(d){var off=d[3]||used&&d[0]!=='door';h+='<button class="btn" data-wd="'+d[0]+'"'+(off?' disabled':'')+'><div class="grow">'+esc(d[1])+'<small>'+esc(d[2])+'</small></div></button>';});}
    h+='<p class="muted">'+(o.k&&!o.sent?'You’re growing up with the clan. Every year brings something.':esc(RANK[o.r])+(n?' · 🍎 '+n+' chakra fruit'+(n===1?'':'s'):'')+(Object.keys(o.el).length?' · 🐾 '+Object.keys(o.el).map(function(k){return W[k].ani.replace(/^the /,'');}).join(', '):''))+'</p>';
    if(S.age>=5)h+='<button class="chip actchip" data-wd="train">🏋 '+esc(TRAIN.names())+'</button>';
    var E=S.log.filter(function(e){return e.a===S.age;}).slice(-12).reverse();if(E.length)h+='<h3>This year</h3>'+E.map(function(e){return '<div class="ev '+e.c+'"><p>'+logHTML(e.t)+'</p></div>';}).join('');
    return h+'<details class="card"><summary>My whole life</summary>'+S.log.slice(-120).reverse().map(function(e){return '<div class="ev '+e.c+'"><div class="ag">AGE '+e.a+'</div><p>'+logHTML(e.t)+'</p></div>';}).join('')+'</details></div>';}

  /* ---- hooks ---- */
  var _ag=ageUp;ageUp=function(){if(out())return year();return _ag.apply(this,arguments);};
  var _ws=wsOn;wsOn=function(){return out()?false:_ws.apply(this,arguments);};
  var _rd=render;render=function(){var o=out()&&S.alive;if(!HEADLESS&&document.body.classList)document.body.classList.toggle('far',!!o);if(!o)return _rd.apply(this,arguments);if(tab!=='life'&&tab!=='skills'){tab='life';if(!HEADLESS)setTab();}
    var r=_rd.apply(this,arguments);if(HEADLESS)return r;var yb=document.querySelector('#yearbar .yb-y')||$('yearbar');if(yb)yb.textContent='📅 Year '+curYear()+' on the Earth';$('hsub').textContent=RANK[w().r].replace(/ .$/,'')+' · Lv '+S.level+' · '+W[w().at].n;
    if(tab==='life'){var mn=$('main');mn.innerHTML=page();mn.scrollTop=0;Array.prototype.forEach.call(mn.querySelectorAll('[data-wd]'),function(b){b.onclick=function(){var k=b.getAttribute('data-wd');if(k==='train'){BOARD.go('tr|open');if(!modalOn)nextModal();}else act(k);};});}return r;};
  var _bf=bdFree;bdFree=function(){var L=_bf.apply(this,arguments);if(GODEYES.has(S)&&!why())L.push(['🚪 The door','wd|leave']);return L;};
  var _bg=bdGo;bdGo=function(g){if(g==='wd|leave'){leave();return;}return _bg.apply(this,arguments);};BOARD.go=bdGo;BOARD.free=bdFree;
  var _nl=newLife;newLife=function(o){if(!o||o.village!=='otsu_out')return _nl.apply(this,arguments);
    var r=_nl.call(this,Object.assign({},o,{village:'village_none'}));if(!S||S.clan!==CL||!S.ot)return r;
    S.ot.b='sky';delete S.ot.f;delete S.ot.a;delete S.ot.h;S.family=S.family.filter(function(f){return /^f_(father|mother)$/.test(f.id);});fresh('desert',1);if(S.destiny&&!(S.kg&&S.kg.kg_tenseigan))delete S.destiny.kg_tenseigan;
    S.log=(S.log||[]).filter(function(l){return /^You were born into|talent/.test(l&&l.t||'');});   // no news from a place nobody here has heard of
    (S.log||[]).forEach(function(l){if(l&&typeof l.t==='string')l.t=l.t.replace(/^You were born into the Ōtsutsuki clan in .*? Your name is /,'You were born in a tent under a red sky, a long way from the Earth. Your name is ');});
    save();return r;};
  var _oc=openCreate;openCreate=function(){var r=_oc.apply(this,arguments);if(HEADLESS)return r;var c=$('c-clan'),v=$('c-vil'),n=$('c-vnote');if(!c||!v)return r;
    var more=function(){if(c.value===CL&&!v.querySelector('option[value="otsu_out"]'))v.insertAdjacentHTML('afterbegin','<option value="otsu_out">🌌 Out there, among the worlds</option>');},nt=function(){if(c.value===CL&&v.value==='otsu_out'&&n)n.textContent='You’re born a long way from the Earth and move from world to world with the clan. No village, no missions. You can come down to the Earth later.';};
    c.addEventListener('change',function(){more();nt();});v.addEventListener('change',nt);more();return r;};
  /* the fruit, the rules of a world, and somebody at your side */
  var _nc=newCombat;newCombat=function(spec){var c=_nc.apply(this,arguments);try{var n=fruits(),en=spec&&spec.enemy||{},g=en.god||0,p=c.p,e=c.e;
      if(spec&&spec.wd==='heavy'){p.dodge=e.dodge=0;p.dmgK=(p.dmgK||1)*1.15;e.dmgK=(e.dmgK||1)*1.15;}
      if(spec&&spec.wdHelp){e.hp=Math.round(e.hp*.85);e.start=e.hp;c.log.push('👥 '+spec.wdHelp+' keeps the others off your back.');}
      if(!c.spar&&(n||g)){var b=p.maxhp;if(g){up(e,Math.max(e.maxhp,b*gv(g)*1.1)/e.maxhp,1+(gv(g)-1)*.6,gv(g));}
        if(n){up(p,Math.max(b*gv(n),n>g?e.maxhp*1.4:0)/b,1+(gv(n)-1)*.6,gv(n));c.log.push('🍎 The fruit’s in your blood. You can hear '+(n>g?'how small everybody else is.':'somebody who’s eaten as well.'));}
        c.ratio=e.maxhp/p.maxhp;if(c.outmatched&&n>g){c.outmatched=false;c.hard=cbIsKage(en)?2:1;c.log=c.log.filter(function(l){return !/is far beyond you/.test(l);});}
        if(n>g){c.wdFresh=1;var hp=function(f){return basePow(f.lv)*(f.dmgK||1);};p.dmgK*=Math.max(1,e.maxhp*.28/hp(p));e.dmgK*=Math.min(1,p.maxhp*.028/hp(e));}}   // about six rounds for a Kage, and you're still standing afterwards
    }catch(x){if(window.SL_DEBUG)throw x;}return c;};
  function up(f,hp,dm,ch){var q=f.hp/f.maxhp;f.maxhp=Math.round(f.maxhp*hp);f.hp=Math.round(f.maxhp*q);f.start=f.hp;f.dmgK=(f.dmgK||1)*dm;f.maxch=Math.round(f.maxch*ch);f.ch=Math.round(f.ch*ch);}
  var _st=step;step=function(c){var was=c&&c.over,r=_st.apply(this,arguments);if(c&&!was&&c.spec&&c.spec.wd==='desert')[c.p,c.e].forEach(function(f){f.ch=Math.max(0,f.ch-Math.round(f.maxch*.03));});if(c&&c.wdFresh&&!was&&!c.over&&c.p.hp>0){c.p.hp=Math.min(c.p.maxhp,c.p.hp+Math.round(c.p.maxhp*.035));c.p.ch=Math.min(c.p.maxch,c.p.ch+Math.round(c.p.maxch*.08));}return r;};   // whoever has eaten doesn't get tired
  /* the elders in a fight: each of them once */
  function summon(st){var o=S.ot&&S.ot.w;if(!o||!o.el)return null;var k=Object.keys(o.el).filter(function(q){return !(st.zu||{})[q];})[0];return k||null;}
  function call(c,st,hit,K){var k=summon(st);if(!k)return;(st.zu=st.zu||{})[k]=1;var how=w().el[k];
    if(how==='strength'&&c.p.hp<c.p.maxhp*.35){var d=Math.round(c.p.hp*.3);c.p.hp=Math.max(1,c.p.hp-d);delete w().el[k];K.say(c,'🐾',W[k].ani.replace(/^t/,'T')+' looks at you, and sees that you’re losing. It’s been waiting for this. '+d+'. Then it’s gone, for good.');return;}
    if(k==='desert'){var x=hit(c,3.4,'',true);st.dust=3;K.say(c,'🦂','A dune gets up behind {n}. The sting goes through every shield: '+x+'. And the whole place is a sandstorm. Only you can see.');}
    else{var z=hit(c,2.2);st.hill=3;K.say(c,'🐢','A hill’s standing there that wasn’t there before. It sits down. '+z+'. It’ll take whatever’s coming, for three rounds.');}}
  return {W:W,w:w,out:out,fruits:fruits,gv:gv,fresh:fresh,year:year,story:story,tree:tree,ripe:ripe,act:act,deeds:deeds,go:go,move:move,earth:earth,why:why,leave:leave,page:page,eat:eat,summon:summon,call:call,fill:fill,pt:pt,deal:deal,sky:sky};
})();
window.WANDER=WANDER;
