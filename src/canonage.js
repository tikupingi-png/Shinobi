/* ---------- canonage.js: canon characters act their REAL age in the current year ----------
   Inlined into game.js by the bundler (CANONAGE placeholder), so it shares D, TL, CHAR, S, curYear, kageOf, KAGE_TERMS, fight, ...
   Born year = TL[id][0]; age = year - born. Stages: child <6, student 6-11, genin 12-14, chunin 15-19, jonin 20..peak-1, peak (to 60), elder 61+.
   What changes (no combat.js / politics.js edits):
   - D.chars[i].tier/.techs/.kg become age-aware getters (raw values kept in CA_RAW): strength, spy levels, protection checks, wars and training gain all read them.
   - displayed role: People-tab text is rewritten with CA.title (role is NOT changed: kageOf/politics/early match on the raw role string).
   - fight(spec) is wrapped once: a canon enemy's level/base stats get the fine age curve, Mangekyō uniques are stripped for the young.
   - charAct/dlgLine are wrapped once: kids and teens get their own short dialogue lines.
   Safe on old saves: nothing is stored in S. */
var CA_RAW={},CA_ON=true,CA_CUR=null,CA_TIERS='DCBAS',CA_KRX=/(Hokage|Kazekage|Mizukage|Raikage|Tsuchikage)/;
function caId(c){return c&&c.id?c.id:c;}
function caBorn(id){var t=TL[caId(id)];return t?t[0]:null;}
function caYr(y){if(y!=null)return y;try{return S?curYear():null;}catch(e){return null;}}
function caAge(id,y){var b=caBorn(id),yy=caYr(y);return b==null||yy==null?null:yy-b;}
function caPeakAge(tier){return {S:30,A:27,B:25}[tier]||22;}
function caStageAt(a,tier){if(a==null)return 'peak';var pk=caPeakAge(tier);return a<6?'child':a<12?'student':a<15?'genin':a<20?'chunin':a<pk?'jonin':a<=60?'peak':'elder';}
function caStage(id,y){var r=CA_RAW[caId(id)];return caStageAt(caAge(id,y),r?r.tier:'C');}
var CA_PTS=[[0,0.03],[6,0.1],[12,0.3],[15,0.45],[20,0.7],[27,1],[60,1],[75,0.85],[95,0.65]];
function caCurve(a){if(a<=0)return 0.03;for(var i=1;i<CA_PTS.length;i++){var p=CA_PTS[i-1],q=CA_PTS[i];if(a<=q[0])return p[1]+(q[1]-p[1])*(a-p[0])/(q[0]-p[0]);}return 0.65;}
function caPower(id,y){var a=caAge(id,y);return a==null?1:caCurve(a);}   // 0-1 strength multiplier by real age
var CA_END={child:5,student:11,genin:14,chunin:19,jonin:99,peak:60,elder:60};
function caFine(id,y){var a=caAge(id,y);if(a==null)return 1;var r=CA_RAW[caId(id)],st=caStageAt(a,r?r.tier:'C'),end=st==='jonin'?caPeakAge(r?r.tier:'C')-1:CA_END[st];return Math.max(0.3,Math.min(1,caCurve(a)/Math.max(0.05,caCurve(end))));}
var CA_CAP={child:0,student:0,genin:1,chunin:2,jonin:3,peak:4,elder:4},CA_FR={child:0.1,student:0.2,genin:0.4,chunin:0.6,jonin:0.85,peak:1,elder:1};
function caTier(c,y){var r=CA_RAW[c.id];if(!r||!CA_ON)return c.tier;var a=caAge(c.id,y);if(a==null)return r.tier;var st=caStageAt(a,r.tier);return CA_TIERS.charAt(Math.min(Math.max(0,CA_TIERS.indexOf(r.tier)),CA_CAP[st]));}
function caTechs(c){var r=CA_RAW[c.id],t=r.techs;if(!t||!t.length||!CA_ON||!S)return t;var fr=CA_FR[caStage(c.id)];return fr>=1?t:t.slice(0,Math.max(0,Math.ceil(t.length*fr-0.0001)));}
function caKg(c){var r=CA_RAW[c.id],k=r.kg;if(!k||!k.length||!CA_ON||!S)return k;var a=caAge(c.id);if(a==null||a>=18)return k;if(a<10)return [];return k.filter(function(x){return !/mangekyo|rinnegan|tenseigan|eternal/.test(x);});}
function caAdopt(){D.chars.forEach(function(c){if(!c||!TL[c.id]||CA_RAW[c.id])return;CA_RAW[c.id]={tier:c.tier,techs:c.techs,kg:c.kg};
  Object.defineProperty(c,'tier',{configurable:true,enumerable:true,get:function(){return caTier(c);},set:function(v){CA_RAW[c.id].tier=v;}});
  Object.defineProperty(c,'techs',{configurable:true,enumerable:true,get:function(){return caTechs(c);},set:function(v){CA_RAW[c.id].techs=v;}});
  Object.defineProperty(c,'kg',{configurable:true,enumerable:true,get:function(){return caKg(c);},set:function(v){CA_RAW[c.id].kg=v;}});});}
caAdopt(); // again for people who are added later (engine-kinds.js)
/* displayed rank/title: the canon role only once they reach it; Kage titles only while held (or "Former" after the term) */
function caTitle(c,y){
  c=typeof c==='string'?CHAR[c]:c;if(!c)return '';var yy=caYr(y),role=String(c.role||''),r=CA_RAW[c.id];if(!r||yy==null)return role;
  var st=caStageAt(yy-caBorn(c.id),r.tier);
  // rank up to jōnin: the career record knows better than age alone (npcsim.js)
  var sm=S&&window.NPCSIM&&!(window.WS&&WS.active())&&st!=='child'&&st!=='elder'?NPCSIM.get(c.id,yy):null;
  if(sm){if(sm.nin||/^(Leader|Founder|Akatsuki|Zabuza|Orochimaru|Warden)/.test(sm.rankName))return sm.rankName;
    if(sm.rank!=='student'||yy-caBorn(c.id)<12)st={student:'student',genin:'genin',chunin:'chunin',spjonin:'spjonin'}[sm.rank]||(st==='peak'?'peak':'jonin');if(st==='spjonin')return 'Special Jōnin';}
  if(st==='child')return 'Child';if(st==='student')return 'Academy student';if(st==='genin')return 'Genin';if(st==='chunin')return 'Chūnin';
  var held=null,former=null;
  try{var k=kageOf(c.village,yy);if(k&&k.c&&k.c.id===c.id)held=k.title;}catch(e){}
  try{(kageTerms(c.village)||[]).forEach(function(t){if(role.indexOf(t[0])>=0&&yy>t[2]&&!held)former=t[0];});}catch(e){}
  if(held)return held;
  if(st==='jonin')return /J[ōo]nin|ANBU/.test(role)&&!CA_KRX.test(role)?role:'Jōnin';
  var parts=role.split(/,\s*/).filter(function(p){return !CA_KRX.test(p)&&!/^later\b/.test(p);}),base=parts.join(', ');
  if(former)return 'Former '+former+(base?' · '+base:'');
  return base||(st==='elder'?'Retired Jōnin':'Jōnin');
}
/* wrapped once: the fine age curve for canon enemies (level/base), no Mangekyō uniques for the young */
function caScale(en){
  if(!en||en.__ca||!CA_ON||!S)return en;var c=null;if(en.cid&&CHAR[en.cid])c=CHAR[en.cid];else{var nm=String(en.name||'').replace(/^Tough /,'');c=D.chars.filter(function(x){return x.name===nm&&TL[x.id];})[0]||null;}
  if(!c||!CA_RAW[c.id])return en;en.__ca=1;var a=caAge(c.id),f=caFine(c.id);
  if(f<1){en.lv=Math.max(1,Math.round(en.lv*f));if(en.base!=null)en.base=Math.max(5,Math.round(en.base*(0.5+0.5*f)));}
  if(a!=null&&a<17)en.mku=null;return en;}
if(typeof fight==='function'&&!fight.ca){var caFight=fight;fight=function(spec){try{if(spec&&spec.enemy)caScale(spec.enemy);}catch(e){}return caFight.apply(this,arguments);};fight.ca=1;}
/* dialogue: short child and teen variants (n standing -> b/n/g) */
var CA_DLG={
 kid:{talk:['Go away, I am practising!|Hi! Do you want to play ninja?|Yay, you came! Let us train together!'],praise:['Hmph. Lucky.|Not bad, I guess.|Wow, you are so cool!'],warn:['I will tell the teacher!|Be careful, okay?|Do not get hurt, okay?'],
  friend_ok:['Okay... maybe.|Sure, friends!|Of course, best friends!'],friend_no:['No way!|Maybe later.|We are already friends, silly!'],rival:['Fine! I will beat you!|Okay, rivals!|Rivals! I will not lose!'],train_no:['No! Ask someone else.|Not now, I am busy.|Later, I promise!']},
 teen:{talk:['What do you want?|Hey. Training, or just wandering?|Good to see you. How are the missions?'],praise:['Do not get cocky.|Not bad. Keep going.|Impressive. I will have to work harder.'],warn:['Back off, I mean it.|Watch yourself out there.|Come back alive, got it?'],
  friend_ok:['Fine. Do not make me regret it.|Sure, why not.|Glad to have you on my side.'],friend_no:['Not a chance.|Let us see how it goes first.|We are close already, are we not?'],rival:['Good. I wanted a reason.|Alright, rivals.|I will push you hard.'],train_no:['Find another teacher.|Not yet. Earn it.|Not today, but soon.']}};
function caDlgLine(n,pool,id){var a=caAge(id);if(a==null||a>=18)return null;var set=CA_DLG[a<12?'kid':'teen'],s=(set[pool]||set.talk)[0].split('|'),i=standing(n)==='bad'?0:standing(n)==='good'?2:1,l=s[i];n.ll=l;return l;}
if(typeof charAct==='function'&&!charAct.ca){var caAct=charAct;charAct=function(id,act){CA_CUR=id;try{return caAct.apply(this,arguments);}finally{CA_CUR=null;}};charAct.ca=1;}
if(typeof dlgLine==='function'&&!dlgLine.ca){var caDlg=dlgLine;dlgLine=function(n,pool,hook){if(CA_CUR){try{var l=caDlgLine(n,pool,CA_CUR);if(l)return l;}catch(e){}}return caDlg.apply(this,arguments);};dlgLine.ca=1;}
if(typeof peopleTab==='function'&&!peopleTab.ca){var caPeople=peopleTab;peopleTab=function(){var h=caPeople.apply(this,arguments);try{D.chars.forEach(function(c){if(!CA_RAW[c.id])return;var t=caTitle(c),o='<div class="muted">'+esc(c.role)+' · ';if(t!==c.role&&h.indexOf(o)>=0)h=h.split(o).join('<div class="muted">'+esc(t)+' · ');var ag=caAge(c.id);if(ag!=null&&ag<17&&typeof MKU!=="undefined"&&MKU.charLine){var ml=MKU.charLine(c.id);if(ml&&h.indexOf(ml)>=0)h=h.split(ml).join('');}});}catch(e){}return h;};peopleTab.ca=1;}
window.CA={age:caAge,stage:caStage,title:caTitle,power:caPower,fine:caFine,tier:function(c,y){c=typeof c==='string'?CHAR[c]:c;return caTier(c,y);},raw:function(id){return CA_RAW[caId(id)];},scale:caScale,born:caBorn,dlg:caDlgLine,off:function(){CA_ON=false;},on:function(){CA_ON=true;}};
