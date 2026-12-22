/* ---------- dialog.js (v0.5.31): smarter built-in NPC dialogue (no AI) ----------
   Inlined after allout.js (DIALOG placeholder). Every character has a personality (canon ones by who they are, others stable by id).
   What they say depends on personality, how they feel about you (relationship + today's emotion), what you just did, and what is going
   on: your rank and level, a war, a recent death in your family, your clan and village, your reputation, injuries, marriage, kills,
   their own rank, and how long since you last talked. Replaces dlgLine for canon characters and adds a spoken reply to every
   Interact action with family and canon characters. No state besides S.npc[id].dg (last line / last year talked). */
var DG_P={warm:1,stern:1,cold:1,cocky:1,shy:1,fiery:1,lazy:1,gruff:1};
var DG_CANON=[[/naruto|kushina/,'fiery'],[/sasuke|itachi|madara|obito|nagato|pain|sasori/,'cold'],[/kakashi|shikamaru|shikaku|nara/,'lazy'],[/guy|lee|kushina|kiba|killer|a_yotsuki|raikage/,'fiery'],
  [/hinata|haku|rin_nohara/,'shy'],[/jiraiya|orochimaru|kisame|deidara|hidan|kakuzu|suigetsu|zabuza/,'cocky'],[/tsunade|onoki|mu_|chiyo|hanzo|danzo/,'gruff'],[/hiruzen|hashirama|minato|iruka|mito|asuma|kurenai/,'warm'],[/tobirama|gaara|neji|shino|hyuga|aburame|sakumo/,'stern']];
function dgHash(s){var h=0;s=String(s||'');for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return Math.abs(h);}
function dgPers(id){id=String(id||'');for(var i=0;i<DG_CANON.length;i++)if(DG_CANON[i][0].test(id))return DG_CANON[i][1];var k=Object.keys(DG_P);return k[dgHash(id)%k.length];}
/* core lines: personality x mood (bad / neutral / good) */
var DG_CORE={
 warm:{bad:['I am disappointed in you, but my door is not closed.','We have had our troubles. I still hope you will choose better.','I do not like what I hear about you. Tell me it isn’t true.'],
   neutral:['Come, sit. How are you really?','It is good to see the young ones growing.','You look tired. Are you eating properly?','Every day you’re a little more of a shinobi.'],
   good:['There you are! I was just thinking about you.','You always brighten my day.','I’m proud of you. Don’t forget that.','My door is always open to you, you know that.']},
 stern:{bad:['State your business.','I have no time for excuses.','You have not earned my attention.'],
   neutral:['Speak plainly.','Discipline first, then talent.','Results matter. Feelings do not.','Hm. You are here. Good.'],
   good:['You have done well. Do not let it go to your head.','I trust you. That is not something I say lightly.','Report. I want to hear how you did it.']},
 cold:{bad:['…Leave.','You are not worth my time.','Do not stand so close.'],
   neutral:['…What.','Hn.','If you have something to say, say it.','I was busy.'],
   good:['…You again. It’s fine. Stay.','You are one of the few I don’t mind.','Don’t tell anyone I said this, but… I’m glad you’re here.']},
 cocky:{bad:['Oh, it’s you. Still alive? Impressive.','Run along before I embarrass you.','You couldn’t touch me on your best day.'],
   neutral:['Admiring the greatest shinobi of your generation? Understandable.','Ha! Look who came crawling.','Want an autograph?','Bet you can’t keep up with me.'],
   good:['Well, if it isn’t my favourite almost-as-good-as-me shinobi!','You and me, we’d be unstoppable. Mostly me.','Fine, fine, you’re pretty good. Second best.']},
 shy:{bad:['Oh… um… I should go.','P-please don’t be angry…','I… I don’t think we should talk.'],
   neutral:['Oh! H-hello…','I wasn’t expecting you… sorry.','Um… nice day, isn’t it?','I’ve been practising. A little.'],
   good:['I’m really happy you came…','You… you always make me feel braver.','I made something for you. It’s nothing, really…']},
 fiery:{bad:['You’ve got some nerve showing your face!','Fight me! Right now!','I haven’t forgotten what you did!'],
   neutral:['Yo! Let’s do something fun!','My blood is boiling today! Spar?','Believe it, I’m getting stronger every day!','Five hundred laps! Join me!'],
   good:['Best friend! Let’s go eat ramen!','Nobody’s going to beat us, believe it!','Your youth burns so brightly!']},
 lazy:{bad:['What a drag. What do you want?','Too troublesome. Go away.','I’d rather watch clouds than talk to you.'],
   neutral:['Mm. Yo.','Ah… is it already time for something?','Everything’s a hassle today.','Let’s keep this short, yeah?'],
   good:['Huh, it’s you. Sit, the clouds are nice today.','You’re one of the few people worth the effort.','Fine, I’ll get up. For you.']},
 gruff:{bad:['Out of my sight.','Hmph. Brat.','You have a lot of nerve.'],
   neutral:['Hmph. What is it?','You young ones and your questions.','Don’t waste my time, I’m old.','Back in my day we didn’t whine.'],
   good:['Hmph. You’re alright, kid.','Don’t tell the others, but you’re my favourite.','Come here. Let me look at you. You’ve grown.']}};
/* reactions to Interact actions: emotion happy / neutral / angry / sad */
var DG_REACT={
 meal:{happy:['This is the best ramen in the village. Thanks for bringing me.','Your treat? I’ll order seconds then.','We should do this more often.'],neutral:['The broth is a bit salty today.','Thanks for the meal.'],angry:['I only came for the food.'],sad:['…I haven’t felt like eating lately. Thank you.']},
 gift:{happy:['For me? You didn’t have to…','I’ll treasure this.','You remembered! How did you know?'],neutral:['Thank you. I suppose.','A gift? …Thanks.'],angry:['Trying to buy me off?'],sad:['Thank you. It helps a little.']},
 advice:{happy:['Listen well: a kunai you never throw is still a weapon.','Never let them see your last trick.','Rest is training too. Don’t forget that.'],neutral:['Watch the feet, not the hands.','Count your chakra before you count your enemies.','Plans fail. Have three.'],angry:['Here is advice: stop bothering me.'],sad:['Hold on to the people you love. That is all the advice I have.']},
 compliment:{happy:['Oh, stop it. …No, keep going.','You think so? Thank you.','Flattery works on me, apparently.'],neutral:['Hm. Thank you.'],angry:['Save your sweet words.'],sad:['That’s kind of you.']},
 favour:{happy:['For you? Of course.','Consider it done.'],neutral:['Just this once.','You owe me.'],angry:['Ask someone who likes you.','Not a chance.'],sad:['I can’t right now.']},
 prank:{happy:['Ha! Got me! Just wait until tomorrow.','You little… I’ll get you back!'],neutral:['Very funny.'],angry:['Do that again and you lose a hand.','Grow up.'],sad:['…Not today, please.']},
 apologize:{happy:['It’s forgotten. Come here.'],neutral:['Fine. I accept.','Words are cheap, but I accept them.'],angry:['We’ll see if you mean it.'],sad:['I’m too tired to stay angry.']},
 insult:{happy:['Ha, that all you got?'],neutral:['Excuse me?'],angry:['Say that again. I dare you.','You’ll regret that.','I won’t forget this.'],sad:['…Thanks. That’s just what I needed today.']},
 flirt:{happy:['W-what are you saying all of a sudden?','You’re bold. I like that.','Stop… people are looking.'],neutral:['Ha. Nice try.','Let’s keep this professional.'],angry:['Not interested.'],sad:['Now isn’t the time.']},
 talk:{happy:['I’ve missed talking with you.'],neutral:['Thanks for stopping by.'],angry:['Are we done?'],sad:['It’s been a hard year.']},
 train:{happy:['Again! You’re getting faster.','Good form. Again.'],neutral:['Keep your guard up.','Sloppy. Again.'],angry:['Pathetic. Again.'],sad:['Training helps me forget.']}};
/* what they notice about your life right now */
function dgContext(who,n,kind){var L=[],y=curYear(),nm=S.name,rk=S.rank;
  try{if(S.griefY===y||S.griefY===y-1)L.push('I heard about your family. I’m so sorry.','How are you holding up, after your loss?');}catch(e){}
  try{if(window.WT&&WT.wars().length){var w=WT.wars()[0];L.push('This war… '+(w.kind==='c'?'the '+w.n:'it')+' is taking everyone we love.','Stay alive out there. The front is no place for heroes.','Have you heard any news from the front?');
    var p=WT.post();if(p)L.push('So they sent you to the '+(typeof wtFrontName==='function'?wtFrontName(p.war,p.v):'front')+'. Be careful.');}}catch(e){}
  if(rk==='kage')L.push('Lord '+((VILLAGES[S.village]||{}).kage||'Kage')+'. Forgive me, I’m still not used to calling you that.','The whole village is watching you now. Don’t stumble.');
  else if(rk==='jonin'||rk==='anbu')L.push('A '+(rk==='anbu'?'masked ANBU':'Jōnin')+' already. You climb fast.');else if(rk==='chunin')L.push('Chūnin, huh? The vest suits you.');else if(rk==='genin')L.push('How are your missions going? Still catching cats?');
  if(S.level>=60)L.push('They say you’re among the strongest in the village now.');
  if((S.rep||0)>=80)L.push('Everybody talks about you. Even the merchants.');else if((S.rep||0)<10&&S.age>16)L.push('People don’t know your name yet. Give them a reason.');
  if(S.injuries&&S.injuries.length)L.push('You’re hurt. Did you see a medic about that '+String(S.injuries[0].n||'wound').toLowerCase()+'?');
  if(S.health<40)L.push('You look terrible. Go rest.');
  if(S.partner&&S.partner.alive)L.push('How is '+String(S.partner.name||'your partner').split(' ')[0]+'? Treat them well.');
  if(S.ks&&S.ks.kills>=10)L.push('There is blood on you that doesn’t wash off. I can see it in your eyes.');
  if(S.mk)L.push('Your eyes… they’ve changed. What did you see?');
  if(n&&n.dg&&n.dg.y!=null&&y-n.dg.y>=3)L.push('It’s been years! Where have you been?','I thought you’d forgotten about me.');
  try{var R0=who&&window.WLEDGER?WLEDGER.relation(who.id):null;if(R0){ // what the two of you have been through (world-ledger.js)
    if(R0.resentment>=40)L.push('I have not forgiven you. I am only being polite.');
    if(R0.fear>=40)L.push('Please… stand where I can see your hands.');
    if(R0.debt>=20)L.push('I still owe you. I keep count of such things.');
    if(R0.trust>=50)L.push('If it ever goes bad out there, I want you next to me.');
    if(R0.respect>=50)L.push('I tell the young ones about you. Only the good parts.');}}catch(e){if(window.SL_DEBUG)throw e;}
  if(kind==='c'&&who&&who.clan&&who.clan===S.clan)L.push('Our clan expects a lot from you. So do I.');
  if(kind==='c'&&who&&who.village&&who.village!==S.village)L.push('Strange, talking like this with someone from '+vname(S.village)+'.');
  if(kind==='f'&&who){if(/Mother|Father/.test(who.role))L.push('You’ll always be my child, no matter how strong you get.','Are you eating enough? You look thin.');if(who.sib)L.push('Remember when we were kids and you cried over a scraped knee? Look at you now.');}
  return L;}
function dgMood(n){var st=typeof standing==='function'?standing(n):'neutral';return st;}
function dgSpeak(kind,id,n,act,emo){var who=kind==='c'?CHAR[id]:(typeof socFam==='function'?socFam(id):null);if(!who||!n)return '';var p=dgPers(kind==='c'?id:(who.cid||who.charId||who.id+(who.name||''))),st=dgMood(n);
  var parts=[],core=DG_CORE[p][st];
  if(act&&DG_REACT[act]){var e=emo||(st==='good'?'happy':st==='bad'?'angry':'neutral'),r=DG_REACT[act][e]||DG_REACT[act].neutral;parts.push(pickA(r));}
  else parts.push(pickA(core));
  var cx=dgContext(who,n,kind);if(cx.length&&R()<(act?0.35:0.6))parts.push(pickA(cx));
  var line=parts.join(' ');if(n.dg&&n.dg.l===line&&core.length>1)line=pickA(core);n.dg={l:line,y:curYear()};return line;}
/* canon characters: dlgLine becomes context aware (the old pools stay as a fallback for hooks) */
if(typeof dlgLine==='function'){var _dgLine=dlgLine;dlgLine=function(n,pool,hook){try{var id=null;Object.keys(S.npc||{}).some(function(k){if(S.npc[k]===n){id=k;return true;}return false;});
  if(id&&CHAR[id]){if(hook&&R()<0.25)return hook;var p=dgPers(id),st=dgMood(n),base=pool==='talk'||pool==='praise'||pool==='warn'?pickA(DG_CORE[p][st]):_dgLine.apply(this,arguments);
    var cx=dgContext(CHAR[id],n,'c');if(cx.length&&R()<0.55&&(pool==='talk'||pool==='praise'||pool==='warn'))base+=' '+pickA(cx);n.ll=base;n.dg={l:base,y:curYear()};return base;}}catch(e){if(window.SL_DEBUG)throw e;}return _dgLine.apply(this,arguments);};}
/* every Interact action with family / canon gets a spoken reply in the result card */
var DG_CUR=null;
if(typeof socAct==='function'){var _dgAct=socAct;socAct=function(kind,id,a){DG_CUR={kind:kind,id:id,a:a};try{return _dgAct.apply(this,arguments);}finally{DG_CUR=null;}};}
var _dgQ=queueModal;queueModal=function(m){try{var c=DG_CUR;if(c&&m&&m.html&&!m.combatSpec&&(c.kind==='f'||['talk','train','fight','kill','befriend','rival','court'].indexOf(c.a)<0)){
    var who=c.kind==='c'?CHAR[c.id]:socFam(c.id),n=c.kind==='c'?npc(c.id):who;if(who&&m.title===who.name){var e=n&&n.emo&&n.emo.y===curYear()?n.emo.e:null,say=dgSpeak(c.kind,c.id,n,c.a,e);
      if(say)m.html=m.html+'<div class="mt" style="margin:8px 0 0;font-style:italic">“'+esc(say)+'”</div>';}}}catch(e){if(window.SL_DEBUG)throw e;}return _dgQ.apply(this,arguments);};
window.DG={pers:dgPers,speak:dgSpeak,context:dgContext,core:DG_CORE,react:DG_REACT};
