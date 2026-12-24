#!/usr/bin/env node
/* The first batch of character stories (src/charquests1.js, src/charquests2.js): Naruto, Gaara, Haku and Zabuza, Madara, Jiraiya.
   node -r ./tools/smoke-shim.js tools/smoke-charquests1.js index.html      100 lives, 20 for each story */
const T=require('./engine-play.js'),c=T.load(process.argv[2]||'index.html'),E=c.ENGINE,EP=c.EPISODE,G=c.ShinobiLife,ev=c.__ev,S=()=>G.state();
let bad=0;const fail=m=>{bad++;console.log('FAIL '+m);},ok=(x,m)=>{if(!x)fail(m);};
let seed=5;const R=()=>{seed=seed*16807%2147483647;return seed/2147483647;};c.Math.random=R;const pick=a=>a[Math.floor(R()*a.length)];
const IDS={naruto_lanterns:4,gaara_steps:4,haku_needle:4,madara_falcon:4,jiraiya_book:5};
ok(!E.problems().length,'left out: '+E.problems().map(E.say).join('; '));

/* 1. five stories, each with its chapters, long enough to be one, and no two that begin alike */
const texts={};Object.keys(IDS).forEach(id=>{const en=E.get('story',id);if(!en)return fail(id+' isn’t there');const L=en.data.chapters;ok(L.length===IDS[id],id+' has '+L.length+' chapters');
  L.forEach(d=>{const n=d.b.split(/\s+/).length;ok(n>=600,id+'.'+d.id+' is thin: '+n+' words');ok(EP.script(d).order.length>=4,id+'.'+d.id+' has too few scenes');ok(!/Boruto|ENGINE|undefined/.test(d.b),id+'.'+d.id+': a word that doesn’t belong');});
  texts[id]=L.map(d=>d.b).join('\n');ok(/end:\w+/.test(texts[id]),id+' has no ending');ok(/line:\w+=/.test(texts[id]),id+' leaves nothing to the family');ok(/tell:\w+=/.test(texts[id]),id+': nobody remembers anything');
  console.log(id+': '+L.length+' chapters, '+texts[id].split(/\s+/).length+' words');});

function life(o){c.SL_EN_MANUAL=false;c.SL_AUTO=true;G.newLife(Object.assign({name:'Tester',sex:'f',clan:'clanless',village:'village_konoha',by:60},o));E.state();return S();}
function older(){c.SL_EN_MANUAL=false;ev('S.health=100;ageUp();modalQ=[]');c.SL_EN_MANUAL=true;}
/* plays what is open; want: node → a piece of the choice (or a list), res: how tries end */
function play(want,res){const way=[];let g=0,v;while((v=E.scene())&&g++<60){way.push(v.n);v.x.concat(v.r,v.ch.map(x=>x.t)).forEach(x=>{if(x&&/undefined|null|NaN|\[object|\{|\}|\[|\]/.test(x))fail(v.k+' #'+v.n+': broken text: '+x.slice(0,90));});
    let L=v.ch;const w=want&&want[v.n];if(w){const q=v.ch.filter(x=>x.t.indexOf(w)>=0);if(!q.length)fail(v.k+' #'+v.n+': no choice “'+w+'” among '+v.ch.map(x=>x.t).join(' | '));else L=q;}
    const r=E.choose(pick(L).i,res||(R()<.6?'win':'lose'));if(!r.ok){fail(v.k+' #'+v.n+': a choice does nothing');break;}if(r.end){if(/doesn’t come to that/.test(r.x))fail(v.k+' #'+v.n+' broke off: somebody was gone');break;}if(!S().alive)break;}
  if(g>59)fail('goes on for ever');return way;}
/* puts somebody into a year and opens a chapter there */
function at(id,ch,year,want,res){const s=S();s.age=year-s.by;s.health=100;E.state();c.SL_EN_MANUAL=true;const k='story|'+id+'|'+ch;s.en.cur=null;s.en.off=null;s.en.last=null;const L=E.get('story',id).data.chapters,i=L.findIndex(d=>d.id===ch);if(i)s.en.t[id]={st:i,y:year-3};
  const m=E.find?E.find(k):E.moments().find(m=>m.k===k),w=E.why(m,year,true);ok(!w,k+' in year '+year+': '+w);if(!E.start(k)){fail(k+' doesn’t open');return [];}return play(want,res);}
const alive=id=>ev('canonAlive')('char_'+id),flag=(id,f)=>S().en.f[id+'.'+f]!=null,bond=id=>ev('WLEDGER').relation('char_'+id).friendship;

/* 2. what you do comes back, and changes the end */
{life({by:61,village:'village_konoha'});at('naruto_lanterns','river',68,{bridge:'Happy birthday',wish:'present',shop:'Build one',whom:'Nobody comes from nobody',home:'frog'});
 at('naruto_lanterns','paint',71,{plan:'Not the faces'});at('naruto_lanterns','chair',73,{form:'Write your name'});S().age=74-S().by;S().en.t.naruto_lanterns={st:3,y:71};S().en.last=null;E.start('story|naruto_lanterns|scroll');ok(/hammering at your door/.test(E.scene().x.join(' ')),'your name on the school paper means nothing');play();ok(flag('naruto_lanterns','end_friend'),'Naruto’s story has no ending');ok(bond('naruto_uzumaki')>50,'Naruto hardly knows you: '+bond('naruto_uzumaki'));ok(E.line('lanterns'),'the family forgets the lanterns');}
{life({by:50,village:'village_konoha'});at('naruto_lanterns','river',69,{bridge:'Those aren’t for you',truth:'Nobody knows',whom:'You knew their faces',law:'I don’t know what you mean'});at('naruto_lanterns','scroll',75,{mizuki:'And I lied to you'});ok(flag('naruto_lanterns','confessed'),'the lie on the bridge never comes up again');}
{life({by:58,village:'village_suna'});at('gaara_steps','ten',70,{stairs:'Nobody’s paying me',line:'behind the line',eye:'Offer to mend it'});at('gaara_steps','seven',73,{order:'Take the bottle',up:'Pour him tea',tea:'I’ve earned it'});ok(flag('gaara_steps','betrayed'),'poison without a consequence');
 at('gaara_steps','three',76,{door:'I’m sorry about the tea'});ok(flag('gaara_steps','forgiven'),'Gaara doesn’t forgive');at('gaara_steps','none',77,{night:'I once thought very badly'});ok(flag('gaara_steps','end_friend'),'Gaara’s story has no ending');}
/* on the bridge: both live, one lives, nobody does. Who lives, lives on; who dies, is dead */
[['both',{asks:'The needle',gato:'I’m coming with you'},'win',1,1],['haku',{asks:'The needle',gato:'Give him yours'},'win',1,0],['zabuza',{asks:'Run. Reach him',gato:'I’m coming with you'},'win',0,1],['none',{asks:'Run. Reach him',gato:'Give him yours'},'win',0,0]].forEach(([n,w,r,h,z])=>{
  life({by:58,village:'village_kiri'});at('haku_needle','barrels',69,{barrels:'Take off your coat',men:'Only me and the herrings'},'win');at('haku_needle','chain',71,{shutter:'Let him in',choose:'First the wound'},'win');at('haku_needle','mask',73,{talk:'You. When you were',trick:'melon',hit:'When will I ever'},'win');ok(flag('haku_needle','point'),'the place on the neck isn’t learned');
  S().en.f['haku_needle.zz']=1;const way=at('haku_needle','bridge',75,Object.assign({packet:'Leave at once',snow:h&&z?'holding your sleeve':h?'Tell him':z?'Sit down next to Zabuza':'Stick the needle'},w),r);ok(way.length>7,n+': the bridge is short: '+way.join(' '));
  S().age=80-S().by;ok(alive('haku_yuki')===!!h,n+': Haku '+(h?'should live':'should be dead')+' in year 80');ok(alive('zabuza_momochi')===!!z,n+': Zabuza '+(z?'should live':'should be dead')+' in year 80');});
{life({by:-22,clan:'clan_senju',village:'village_none'});at('madara_falcon','cliff',-12,{split:'Moss'});S().age=-9-S().by;S().en.t.madara_falcon={st:1,y:-12};S().en.last=null;E.start('story|madara_falcon|letter');ok(/Moss/.test(E.scene().x.join(' ')),'the falcon has lost its name');play({camp:'Read it',know:'Go down to the ford',ford:'Give the paper back',dawn:'Turn your back'});
 at('madara_falcon','room',-2,{sill:'Follow it',room:'back to back'});at('madara_falcon','leaf',1,{why:'That’s why you’ve got to stay',stay:'Turn your back to him',fly:'Hold out your arm'});ok(flag('madara_falcon','end_friend')&&E.line('falcon'),'Madara’s story has no ending');}
/* Jiraiya: with you, with the toads, or alone */
[['along',{choice:'I’m coming with you',lake:'you can come back again'},1],['toads',{choice:'three things',three:'An old toad',news:'Go to the gate'},1],['alone',{choice:'Say goodbye',news:'every evening'},0]].forEach(([n,w,a])=>{
  life({by:36});S().rank='jonin';at('jiraiya_book','first',48,{name:'Soup'},'win');at('jiraiya_book','burned',63,{talk:'And the boy',boy:'I’ll come with you',window:'Knock'});at('jiraiya_book','forger',72);at('jiraiya_book','rain',78,w,'win');
  S().age=80-S().by;ok(alive('jiraiya')===!!a,n+': Jiraiya '+(a?'should live':'should be dead')+' in year 80');at('jiraiya_book','last',81,{page:'there was soup'});ok(flag('jiraiya_book','end_printed')&&flag('jiraiya_book',a?'end_home':'end_gone'),n+': the endings don’t fit');ok(/Soup/.test(JSON.stringify(E.state().q)),'the name in the book is lost');});
console.log('the ends: OK');

/* 3. not for everybody: Minato’s own child, other villages, other times */
{const why=(id,ch)=>E.why(E.moments().find(m=>m.k==='story|'+id+'|'+ch),undefined,true);life({by:58,village:'village_suna'});S().age=10;ok(why('naruto_lanterns','river'),'Naruto’s lanterns in Suna');ok(why('haku_needle','barrels'),'Haku hides in Suna');ok(why('madara_falcon','cliff'),'Madara in year 68');
 life({by:62});S().age=8;S().family.push({id:'f_x',role:'Younger Brother',name:'Naruto Uzumaki',charId:'char_naruto_uzumaki',age:8,alive:true,rel:50});ok(/family/.test(why('naruto_lanterns','river')),'you meet your own brother for the first time');}

/* 4. a reload in the middle of a scene */
{life({by:58});S().age=10;c.SL_EN_MANUAL=true;ok(E.start('story|naruto_lanterns|river'),'doesn’t start');E.choose(0);const n=E.scene().n;ev('S=fixTimeline(JSON.parse(JSON.stringify(S)))');ok(E.scene()&&E.scene().n===n,'the scene is lost after a reload');play();}

/* 5. a hundred lives with the planner of the game: does it come, does it go to its end? */
const LIFE={naruto_lanterns:i=>({clan:pick(['clanless','clan_nara','clan_uchiha','clan_hyuga']),village:'village_konoha',by:48+i%16}),gaara_steps:i=>({clan:pick(['clanless','clan_sabaku']),village:'village_suna',by:46+i%16}),haku_needle:i=>({clan:pick(['clanless','clan_hozuki','clan_yuki','clan_hoshigaki']),village:'village_kiri',by:46+i%16}),
  madara_falcon:i=>({clan:pick(['clan_uchiha','clan_senju','clan_hyuga','clan_nara']),village:'village_none',by:-30+i%14}),jiraiya_book:i=>({clan:pick(['clanless','clan_sarutobi','clan_nara']),village:'village_konoha',by:30+i%18})},LAST={naruto_lanterns:76,gaara_steps:80,haku_needle:76,madara_falcon:2,jiraiya_book:91};
Object.keys(LIFE).forEach(id=>{let began=0,ended=0,ch=0,n=0,died=0;for(let i=0;i<20;i++){life(Object.assign({sex:i%2?'f':'m',name:'Life'+i},LIFE[id](i)));n++;
    try{while(S().alive&&S().by+S().age<LAST[id]){older();if(!S().alive)break;if(S().crisis&&S().crisis.active){S().crisis.active=null;}if(E.card()&&E.start())play();}}catch(x){fail(id+' in a life: '+x.message);}
    if(!S().alive)died++;const d=S().en.d,L=E.get('story',id).data.chapters.filter(x=>d['story|'+id+'|'+x.id]!=null);if(L.length)began++;ch+=L.length;if(d['story|'+id+'|'+E.get('story',id).data.chapters.slice(-1)[0].id]!=null)ended++;}
  console.log(id+': of '+n+' lives '+began+' began it, '+ended+' saw the last chapter, '+(ch/Math.max(1,began)).toFixed(1)+' chapters on average, '+died+' died before');
  ok(began>=12,id+' comes too rarely: '+began+' of '+n);ok(ended>=6,id+' hardly ever gets to its end: '+ended+' of '+n);});
console.log(bad?bad+' FAILED':'smoke-charquests1: all OK');process.exit(bad?1:0);
