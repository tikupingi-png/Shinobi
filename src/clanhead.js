/* ---------- v0.3.9 Clan head (Tiku: "anyone strong enough can become clan head if they overthrow him", plus every clan-head power).
   Overthrow is now a real duel against the sitting head (the canon head when one lives, e.g. Fugaku, Hiashi, Shikaku; otherwise a named
   elder of the clan). Branch members can do it too: strength matters, standing only decides how well the clan accepts you.
   As head you get 3 clan actions a year and 10 powers: clan secrets, arranged marriages, the council seat (back or oppose the Kage),
   the clan army, exile or pardon, the treasury (training grounds, clan library), naming an heir, rival clans (feud, peace, absorb),
   a coup against the Kage, and bloodline rules (eye transplants, the branch-family seal). Others may challenge you in turn.
   Builds on politics.js (S.posts 'clan_head', S.clanStanding, S.pol.ovNext). State: S.ch={ap,apY,treasury,grounds,library,heir,
   power,army,sealed,transplant,secrets,absorbed:[],coupY,chalY}. Old saves fine. ---------- */
function khEnsure(){var c=S.ch;if(!c||typeof c!=='object')c=S.ch={treasury:0,grounds:0,library:0,power:40,army:0,absorbed:[]};
  if(c.apY!==curYear()){c.apY=curYear();c.ap=3;}if(!Array.isArray(c.absorbed))c.absorbed=[];return c;}
function khIsHead(){return !!(S&&p4has(S,'clan_head'));}
function khHeadChar(){var y=curYear();var explicit=D.chars.filter(function(c){return c.clan===S.clan&&/head|leader|patriarch|matriarch/i.test(c.role||'')&&canonAlive(c.id,y)&&charAgeIn(c,y)>=25&&!(S.killed&&S.killed[c.id]!=null);})[0]||null;
  if(explicit)return explicit;
  if(S.clan&&S.clan!=='clanless'&&typeof pickCanon==='function'){
    return pickCanon({clan:S.clan,minAge:22,minTier:'A',allowKage:false,year:y})||pickCanon({clan:S.clan,minAge:18,allowKage:false,year:y});
  }
  return null;}
function khHeadEnemy(){var c=khHeadChar(),en=genEnemy('A',{generic:1}),lv=52; // a clan head fights as a strong A-rank Jōnin scaled fairly to the challenger
  if(c){var tech=(c.techs||[]).filter(function(t){return D.techs[t];});return {name:c.name,lv:lv,base:en.base,dmgBonus:-0.22,techs:tech,kg:c.kg||[],cid:c.id,canon:1,tier:'A'};}
  en.name=cbLocal();en.lv=lv;en.dmgBonus=-0.22;en.tier='A';
  try{var ids=[];(CLAN[S.clan].nodes||[]).forEach(function(n){(n.technique_ids||[]).forEach(function(t){var T=D.techs[t];if(T&&T.g==='off'&&'BA'.indexOf(T.r)>=0)ids.push(t);});});if(ids.length)en.techs=ids.slice(0,6);}catch(e){}
  return en;}
/* the overthrow: replaces politics.js' dice roll with a duel */
p4canOverthrow=function(s){s=p4in(s);return p4chk([{t:'In a clan',ok:s.clan!=='clanless'},{t:'Not clan head',ok:!p4has(s,'clan_head')},{t:'Age 16+',ok:s.age>=16},{t:'Lv '+Math.min(s.level,15)+'/15',ok:s.level>=15},{t:'Not tried in the last 3 years',ok:curYear(s)>=(s.pol.ovNext||0)}]);};
p4overthrow=function(){p4ensure(S);if(!p4canOverthrow(S).ok||!useAction())return false;S.pol.ovNext=curYear()+3;var hc=khHeadChar(),hn=hc?hc.name:cbLocal();
  queueModal({title:'⚔️ Challenge the clan head',tag:'Clan',text:'You call out '+hn+' in front of the elders. By old law, whoever is strong enough to win leads the '+cname(S.clan)+'.',choices:[
    {text:'⚔️ Fight for the clan',fn:function(){fight({kind:'duel',rank:'A',title:'👑 Duel for the '+cname(S.clan),enemy:khHeadEnemy(),lethal:false,
      onEnd:function(r){if(r==='win'){khTakeHead(hc);}else{S.clanStanding=clamp(S.clanStanding-15,0,100);log('⚔️ You challenged '+hn+' and lost. The elders will not forget it.','bad');}if(typeof p4refresh==='function')p4refresh();}});}},
    {text:'Back down',fn:function(){S.clanStanding=clamp(S.clanStanding-5,0,100);}}]});return true;};
function khTakeHead(hc){p4givePost('clan_head');var c=khEnsure();c.power=Math.max(c.power,40);
  var acc=S.clanStanding>=60?'The elders bow at once.':S.clanStanding>=30?'The elders accept you, some of them grudgingly.':'Many in the clan refuse to accept you.';
  if(S.clanStanding<30){c.power=Math.max(10,c.power-15);S.clanStanding=clamp(S.clanStanding+10,0,100);}else S.clanStanding=clamp(S.clanStanding+8,0,100);
  if(hc){var n=npc(hc.id);if(!n.mt){n.met=1;n.mt={how:'the duel for the clan',y:curYear()};}n.rel=clamp((n.rel||0)-25,-100,100);}
  log('👑 You defeated '+(hc?hc.name:cbLocal())+' and now lead the '+cname(S.clan)+'. '+acc,'good');}
/* ---------- v0.5.28 clan decision screen (Tiku: "make the clan decision layout better and more detailed").
   The clan-head screen now shows the clan's state (power, standing, treasury and yearly income, members, village trust, buildings,
   laws, heir), four clan factions with moods (Elders, Main family, Branch family, Young shinobi), every rival clan with its relation
   and its own buttons, and the powers in sections. Every action card shows its cost, effects and what it still needs. Many
   decisions now have a second step with options (how big a force, whom to teach, which clan to marry into, how to judge,
   which heir), plus new powers: clan festival, consult the elders, take in clanless shinobi, clan tax, building upgrades
   (Lv 1-3), lifting a law, and moving ryō in and out of the treasury. Factions react every year. State adds
   S.ch.{fac:{el,main,br,yt},mem,tax,tm,pend}. ---------- */
var KH_FAC=[['el','👴 Elders'],['main','🏠 Main family'],['br','🌿 Branch family'],['yt','🔥 Young shinobi']];
function khFac(){var c=khEnsure();if(!c.fac||typeof c.fac!=='object'){var b=Math.round(clamp(S.clanStanding||50,20,80));c.fac={el:b,main:b,br:b-(c.sealed?20:0),yt:b};}
  if(c.mem==null)c.mem=Math.round(30+c.power*1.2+c.absorbed.length*20);if(c.tax==null)c.tax=1;return c.fac;}
function khF(k,d){var f=khFac();f[k]=clamp((f[k]||50)+d,0,100);}
function khBlv(x){return x===true?1:(+x||0);}
function khIncome(){var c=khEnsure();khFac();return Math.round((1500+c.power*120+c.absorbed.length*2000+c.mem*25)*[0.6,1,1.5][c.tax]);}
function khTm(){var c=khEnsure();if(!c.tm||c.tm.y!==curYear()){
  var ex=(S.family||[]).map(function(f){return f.charId;}).filter(Boolean);if(S.partner&&S.partner.charId)ex.push(S.partner.charId);
  var tc=typeof pickCanon==='function'?(pickCanon({clan:S.clan,minAge:14,maxAge:60,allowKage:false,excludeIds:ex})||pickCanon({village:S.village,minAge:14,maxAge:60,allowKage:false,excludeIds:ex})):null;
  var sx=R()<0.5?'m':'f';c.tm={y:curYear(),cid:tc?tc.id:null,name:tc?tc.name:((typeof nameFor==='function'?nameFor(sx):'A member')+' '+cname(S.clan)),
  crime:pickA(['picked a fight with a Hyūga patrol','sold a clan scroll to a merchant','insulted the elders at the new-year rite','deserted a clan mission','dueled a cousin and crippled him','was caught stealing from the clan treasury'])};}return c.tm;}
function khHeirs(){return (S.kids||[]).concat(S.family||[]).filter(function(f){return f.alive&&(f.kid||f.sib||/Son|Daughter|Brother|Sister/.test(f.role||''));});}
function khMarryOpts(){return khRivals().concat(['clan_hyuga','clan_nara','clan_akimichi','clan_yamanaka','clan_aburame']).filter(function(x,i,a){return CLAN[x]&&x!==S.clan&&a.indexOf(x)===i;});}
function khRelTag(v){return v>=60?['Ally','ok']:v>=25?['Friendly','ok']:v>-25?['Neutral','']:v>-60?['Cold','no']:['Feud','no'];}
/* every power: [id, label, what it does]; KH_INFO adds cost, effects, requirements and the options of the second step */
var KH_ACTS=[
 ['secret','📜 Teach a clan secret','Pass a hidden jutsu on. Whom you teach decides who loves you for it.'],
 ['seal_secrets','🔒 Lock the clan secrets','Only you and the elders may learn the hidden jutsu: more control, less love.'],
 ['unlock_secrets','🔓 Open the clan secrets','Every member may learn the hidden jutsu again.'],
 ['festival','🏮 Hold a clan festival','A feast for the whole clan. Everyone remembers who paid for it.'],
 ['elders','🍵 Consult the elders','Sit with the elders for a night. They feel heard and tell you who is plotting.'],
 ['recruit','🤝 Take in clanless shinobi','Orphans and wanderers swear to your clan: more members, the elders mutter about pure blood.'],
 ['tax','💰 Set the clan tax','How much each family gives the treasury every year.'],
 ['marry','💍 Arrange a marriage','Marry yourself, a sibling or a child into another clan for an alliance.'],
 ['heir','👶 Name your heir','Your heir inherits the headship when you die. With no heir named, your eldest son inherits by birthright.'],
 ['army','🛡️ Send the clan army on missions','Clan members take paid missions: ryō for the treasury, a risk of losses.'],
 ['front','⚔️ Send the clan to the front','Your clan fights on your village’s front lines.'],
 ['judge','⚖️ Judge a troublemaker','A member broke clan law this year. The whole clan watches how you judge.'],
 ['grounds','🏯 Clan training ground','Every year your mastery grows faster (more per level).'],
 ['library','📚 Clan library','Every year a clan member brings you a scroll (XP, more per level).'],
 ['peace','🕊️ Make peace with a rival clan','End a feud.'],
 ['feud','🔥 Start a feud with a rival clan','Fight them for honour and land.'],
 ['absorb','🧲 Absorb a weaker clan','A small clan that likes you joins yours: much more clan power.'],
 ['sealbranch','🧿 Seal the branch family','Brand the branch with a seal that protects your bloodline: control and power, deep resentment.'],
 ['unseal','🕊️ Lift the branch seal','Free the branch family. They will never forget it; the elders will never forgive it.'],
 ['transplant','👁️ Allow eye transplants','Fallen members’ eyes are kept and given to the strong: more bloodline power, uneasy elders.'],
 ['notransplant','🚫 Ban eye transplants','The dead keep their eyes again.'],
 ['coup','👑 Overthrow the Kage (coup)','With a strong clan you can take the Kage’s seat. Fail and you are a traitor.']];
var KH_SEC=[['🏯 Clan affairs',['secret','seal_secrets','unlock_secrets','festival','elders','recruit','tax']],['👪 Family & succession',['marry','heir']],
  ['🛡️ Clan forces',['army','front']],['⚖️ Justice',['judge']],['🏗️ Buildings',['grounds','library']],
  ['🧿 Bloodline law',['sealbranch','unseal','transplant','notransplant']],['👑 Seize power',['coup']]];
function khBCost(k){return 20000*(khBlv(khEnsure()[k])+1);}
var KH_INFO={
 secret:{fx:'Power +4 · Standing +6',req:function(){return [];},ch:function(){var c=khEnsure();return [
   ['🔥 A promising young member','Young +8 · Elders −2','yt'],['🌿 A gifted branch member','Branch +12 · Elders −5 · Main −2','br'],['👶 Your heir'+(c.heirName?' ('+c.heirName+')':''),'Main +8 · Elders +3 (needs an heir)','heir',!c.heirName]];}},
 seal_secrets:{fx:'Power +6 · Standing −3 · Elders +8 · Young −6 · Branch −4',req:function(c){return [['Secrets are open',!c.locked]];}},
 unlock_secrets:{fx:'Standing +4 · Young +8 · Branch +6 · Elders −8 · Power −3',req:function(c){return [['Secrets are locked',!!c.locked]];}},
 festival:{cost:10000,fx:'Every faction +6 · Standing +4',req:function(c){return [['10,000 ryō',c.treasury+S.ryo>=10000]];}},
 elders:{fx:'Elders +10 · Power +1 · Young −2 · reveals plotters',req:function(){return [];}},
 recruit:{cost:5000,fx:'Members +6-10 · Power +3 · Young +4 · Elders −6',req:function(c){return [['5,000 ryō',c.treasury+S.ryo>=5000]];}},
 tax:{free:1,fx:'Changes yearly income and how families feel each year',req:function(){return [];},ch:function(){return [
   ['🍃 Light (×0.6 income)','Main +2, Branch +2 every year','0'],['⚖️ Normal (×1 income)','No yearly mood change','1'],['💰 Heavy (×1.5 income)','Main −3, Branch −4 every year','2']];}},
 marry:{fx:'Relation with that clan +25 · Power +5 · you or a relative marries',req:function(){return [['Adult match',!!(cdpKidFor()||r154Alliance(S.partner&&S.partner.clan))]];},ch:function(){return khMarryOpts().map(function(x){var v=Math.round(S.rel[x]||0);return ['💍 The '+cname(x),'Relation now '+v+' ('+khRelTag(v)[0]+')',x];});}},
 heir:{fx:'Standing +2 · Main +4 · the heir inherits when you die',req:function(){return [['A living child or sibling',khHeirs().length>0]];},ch:function(){return khHeirs().slice(0,6).map(function(h,i){return ['👶 '+h.name,(h.role||(h.kid?'Child':'Sibling'))+' · age '+(h.age||'?'),String(i)];});}},
 army:{fx:'Ryō for the treasury · risk of losing members',req:function(){return [];},ch:function(){return [
   ['🗡️ A small squad','4,000-8,000 ryō · 5% risk: Members −1','s'],['🛡️ The full clan army','8,000-18,000 ryō · 20% risk: Power −4, Members −3','f'],['🏯 Hire out to the daimyō','20,000-35,000 ryō · 35% risk: Power −6, Members −5 · Young +4','d']];}},
 front:{fx:'Your clan fights on your village’s war front',req:function(){return [['Needs your village at war',!!(S.world&&S.world.wars&&S.world.wars.length)]];},ch:function(){return [
   ['🗡️ A detachment','Front +4 · Power −1 · Young +3','s'],['⚔️ The whole clan','Front +10 · Power −5 · Members −3 · Young +6 · Main −3','f']];}},
 judge:{fx:'Each verdict pleases some factions and angers others',req:function(c){return [['A case this year',!c.judged||c.judged!==curYear()]];},ch:function(){return [
   ['🚪 Exile them','Power +3 · Elders +5 · Young −4 · Members −1','exile'],['🤲 Pardon them','Standing +5 · Young +5 · Branch +3 · Elders −5','pardon'],
   ['⛏️ Hard labour for the clan','Treasury +3,000 · Main −2','labour'],['🩸 Make an example of them','Power +5 · Elders +3 · every other faction −4','example']];}},
 grounds:{fx:'Mastery +25 a year per level · Power +5',req:function(c){var n=khBCost('grounds');return [['Below Lv 3',khBlv(c.grounds)<3],[fmt(n)+' ryō',c.treasury+S.ryo>=n]];}},
 library:{fx:'+80 XP a year per level · Power +3',req:function(c){var n=khBCost('library');return [['Below Lv 3',khBlv(c.library)<3],[fmt(n)+' ryō',c.treasury+S.ryo>=n]];}},
 sealbranch:{fx:'Power +10 · Standing −8 · Branch −25 · Elders +8',req:function(c){return [['Branch not sealed',!c.sealed]];}},
 unseal:{fx:'Branch +30 · Standing +6 · Elders −12 · Power −6',req:function(c){return [['Branch is sealed',!!c.sealed]];}},
 transplant:{fx:'Power +8 · Standing −3 · Elders −5 · your bloodline mastery +5',req:function(c){return [['Not allowed yet',!c.transplant]];}},
 notransplant:{fx:'Elders +6 · Power −4',req:function(c){return [['Transplants allowed',!!c.transplant]];}},
 coup:{fx:'3-stage leadership coup (Guard → Council → Sitting Kage). Win: seize the hat. Lose: stripped of title or exiled.',req:function(c){return [['Not Kage',S.rank!=='kage'],['Power 70+ (now '+c.power+')',c.power>=70],['Standing 60+ (now '+Math.round(S.clanStanding)+')',S.clanStanding>=60],['In a village',S.village!=='village_none'],['Not tried in 5 years',curYear()>=(c.coupY||0)]];}}
};
['peace','feud','absorb'].forEach(function(a){KH_INFO[a]={fx:'',rival:1,req:function(){return [['A rival clan in your village',khRivals().length>0]];}};});
KH_INFO.absorb.req=function(){return [['A rival clan at relation 40+',khRivals().some(function(x){return (S.rel[x]||0)>=40;})]];};
KH_INFO.marry.cost=0;
function khReqs(a){var c=khEnsure();khFac();var i=KH_INFO[a];var r=i&&i.req?i.req(c):[];return i&&i.free?r:r.concat([['A clan action left',c.ap>0]]);}
function khOk(a){var c=khEnsure();if(!KH_INFO[a])return false;return khReqs(a).every(function(x){return x[1];});}
function khRivals(){var mine=CLAN[S.clan],vs=mine&&mine.villages?mine.villages.map(function(v){return v.id;}):[S.village];
  return D.clans.filter(function(c){return c.id!==S.clan&&c.id!=='clanless'&&c.villages&&c.villages.some(function(v){return vs.indexOf(v.id)>=0;});}).map(function(c){return c.id;}).filter(function(id){return (khEnsure().absorbed||[]).indexOf(id)<0;});}
function khPay(n){var c=khEnsure();var t=Math.min(c.treasury,n);c.treasury-=t;S.ryo-=n-t;}
function khAct(a,arg){var c=khEnsure();khFac();if(!khIsHead()||!khOk(a))return;var cs=function(d){S.clanStanding=clamp(S.clanStanding+d,0,100);},vs=function(d){S.villageStanding=clamp((S.villageStanding||50)+d,0,100);},pw=function(d){c.power=clamp(c.power+d,0,100);},mb=function(d){c.mem=Math.max(5,c.mem+d);},F=khF;
  var opts=KH_INFO[a].ch?KH_INFO[a].ch().filter(function(o){return !o[3];}):null;if(opts&&!opts.length)return;
  if(opts&&(arg==null||!opts.some(function(o){return o[2]===String(arg);})))arg=opts[0][2];
  var line='';c.ap--;
  if(a==='secret'){cs(6);pw(4);c.secrets=(c.secrets||0)+1;
    if(arg==='yt'){F('yt',8);F('el',-2);line='You teach a hidden '+cname(S.clan)+' technique to a promising young member.';}
    if(arg==='br'){F('br',12);F('el',-5);F('main',-2);line='You teach a hidden '+cname(S.clan)+' technique to a gifted member of the branch family. The branch will remember.';}
    if(arg==='heir'){F('main',8);F('el',3);line='You teach your heir '+c.heirName+' a hidden technique of the '+cname(S.clan)+'.';}}
  if(a==='seal_secrets'){cs(-3);pw(6);c.locked=1;F('el',8);F('yt',-6);F('br',-4);line='From now on the clan secrets pass only through you and the elders.';}
  if(a==='unlock_secrets'){c.locked=0;cs(4);pw(-3);F('yt',8);F('br',6);F('el',-8);line='The clan secrets are open to every member again.';}
  if(a==='festival'){khPay(10000);cs(4);KH_FAC.forEach(function(f){F(f[0],6);});line='The '+cname(S.clan)+' feast lasts three days. Even the elders dance.';}
  if(a==='elders'){F('el',10);F('yt',-2);pw(1);var low=KH_FAC.filter(function(f){return c.fac[f[0]]<35;}).map(function(f){return f[1];});
    line='The elders thank you for listening. '+(low.length?'They warn you: '+low.join(', ')+' '+(low.length>1?'are':'is')+' unhappy and may cause trouble.':'They say the clan is calm.');}
  if(a==='recruit'){khPay(5000);var n=ri(6,10);mb(n);pw(3);F('yt',4);F('el',-6);line=n+' clanless shinobi swear an oath to the '+cname(S.clan)+'.';}
  if(a==='tax'){c.tax=+arg;c.ap++;line='The clan tax is now '+['light','normal','heavy'][c.tax]+' (about '+fmt(khIncome())+' ryō a year).';}
  if(a==='marry'){var rv=CLAN[arg]?arg:pickA(khMarryOpts());if(rv&&typeof socAllianceSpouse==='function'){var who=socAllianceSpouse(rv);S.rel[rv]=clamp((S.rel[rv]||0)+25,-100,100);pw(5);F('main',3);line='A marriage seals an alliance with the '+cname(rv)+(typeof who==='string'?' ('+who+').':'.');}}
  if(a==='army'){var t={s:[4000,8000,0.05,0,1],f:[8000,18000,0.2,4,3],d:[20000,35000,0.35,6,5]}[arg];var g=ri(t[0],t[1]);c.treasury+=g;var loss=R()<t[2];if(arg==='d')F('yt',4);
    if(loss){pw(-t[3]);mb(-t[4]);cs(-2);F('main',-3);}line='The clan army returns with '+fmt(g)+' ryō for the treasury'+(loss?', but '+t[4]+' member'+(t[4]>1?'s':'')+' did not come back.':'.');}
  if(a==='front'){var w=S.world;var x=w.wars[0];var v=x&&Object.keys(x.fronts).filter(function(k){return !x.fronts[k].done;})[0];if(v){var fr=x.fronts[v];if(fr.clans.indexOf(S.clan)<0)fr.clans.push(S.clan);var big=arg==='f';fr.s=clamp(fr.s+(big?10:4),0,100);pw(big?-5:-1);cs(2);F('yt',big?6:3);if(big){mb(-3);F('main',-3);}line=(big?'The whole ':'A detachment of the ')+cname(S.clan)+' marches to the '+vname(v)+' front (front +'+(big?10:4)+').';}else{c.ap++;line='There is no open front to send them to.';}}
  if(a==='judge'){var tm=khTm();c.judged=curYear();
    if(arg==='exile'){pw(3);cs(-4);mb(-1);F('el',5);F('yt',-4);line='You exile '+tm.name+'. Order returns, and nobody laughs at your orders anymore.';}
    if(arg==='pardon'){cs(5);pw(-1);F('yt',5);F('br',3);F('el',-5);line='You pardon '+tm.name+'. The clan whispers that you are just.';}
    if(arg==='labour'){c.treasury+=3000;F('main',-2);line=tm.name+' works off the crime for the clan (+3,000 ryō).';}
    if(arg==='example'){pw(5);F('el',3);F('main',-4);F('br',-4);F('yt',-4);cs(-3);line='You make an example of '+tm.name+' in front of the whole clan. Nobody will dare again.';}}
  if(a==='grounds'||a==='library'){var cost=khBCost(a);khPay(cost);c[a]=khBlv(c[a])+1;pw(a==='grounds'?5:3);line=(a==='grounds'?'The clan training ground':'The clan library')+' is now level '+c[a]+'.';}
  if(a==='heir'){var hs=khHeirs();var h=hs[+arg]||hs[0];if(h){c.heir=h.id||h.name;c.heirName=h.name;cs(2);F('main',4);line='You name '+h.name+' heir to the '+cname(S.clan)+'.';}}
  if(a==='peace'||a==='feud'||a==='absorb'){var rs=khRivals();var t2=arg&&rs.indexOf(arg)>=0?arg:(a==='peace'?rs.sort(function(x,y){return (S.rel[x]||0)-(S.rel[y]||0);})[0]:a==='absorb'?rs.filter(function(x){return (S.rel[x]||0)>=40;})[0]:pickA(rs));if(!t2){c.ap++;return;}
    if(a==='absorb'&&(S.rel[t2]||0)<40){c.ap++;return;}
    if(a==='peace'){S.rel[t2]=clamp((S.rel[t2]||0)+30,-100,100);cs(2);F('el',3);line='You make peace with the '+cname(t2)+'.';}
    if(a==='feud'){S.rel[t2]=clamp((S.rel[t2]||0)-35,-100,100);cs(4);pw(2);F('yt',5);F('el',-3);line='You declare a feud against the '+cname(t2)+'.';if(typeof feudFight==='function'&&CLAN[t2]){try{feudFight(t2);}catch(e){}}}
    if(a==='absorb'){var ok=R()<0.55+(S.rel[t2]-40)/100;if(ok){c.absorbed.push(t2);pw(18);cs(6);mb(ri(15,25));F('el',-4);line='The '+cname(t2)+' joins your clan. Its members now answer to you.';}else{S.rel[t2]=clamp(S.rel[t2]-10,-100,100);line='The '+cname(t2)+' refuses to give up its name.';}}}
  if(a==='coup'){c.coupY=curYear()+5;khCoup();save();return khModal();}
  if(a==='sealbranch'){c.sealed=1;pw(10);cs(-8);F('br',-25);F('el',8);line='The branch family is branded with the seal. The bloodline is safe; the branch will never forgive you.';}
  if(a==='unseal'){c.sealed=0;pw(-6);cs(6);F('br',30);F('el',-12);line='You lift the seal from the branch family. Grown shinobi weep in the courtyard.';}
  if(a==='transplant'){c.transplant=1;pw(8);cs(-3);F('el',-5);line='Eyes of the fallen are now kept and given to the strongest.';if(S.kg){Object.keys(S.kg).forEach(function(k){if(S.kg[k]&&typeof S.kg[k].mastery==='number')S.kg[k].mastery=Math.min(100,S.kg[k].mastery+5);});}}
  if(a==='notransplant'){c.transplant=0;pw(-4);F('el',6);line='The dead of the '+cname(S.clan)+' keep their eyes again.';}
  if(line)log('👑 '+line,'info');save();khModal(line);}
/* ---------- v0.5.110 Coup Overhaul: 3-stage canon leadership confrontation (Guard -> Council -> Sitting Kage) ----------
   Zero generic ENEMY_NAMES: pulls live canon shinobi from D.chars + era-accurate canon leadership rosters per village,
   falling back ONLY to named canon clan heads of that village if every canon shinobi is dead. */
var KH_COUP_CLANS={
  village_konoha:[['clan_senju','Senju Clan Head',['water','earth']],['clan_sarutobi','Sarutobi Clan Head',['fire','earth']],['clan_hyuga','Hyūga Clan Head',['wind']],['clan_nara','Nara Clan Head',['earth','fire']],['clan_akimichi','Akimichi Clan Head',['earth','fire']],['clan_yamanaka','Yamanaka Clan Head',['wind','water']],['clan_aburame','Aburame Clan Head',['earth']],['clan_inuzuka','Inuzuka Clan Head',['wind','earth']],['clan_shimura','Shimura Clan Head',['wind']],['clan_hatake','Hatake Clan Head',['lightning','earth']],['clan_uchiha','Uchiha Clan Head',['fire']]],
  village_suna:[['clan_sabaku','Sabaku Clan Head',['wind','earth']],['clan_shirogane','Shirogane Clan Head',['wind']],['clan_akasuna','Akasuna Clan Head',['wind','earth']],['clan_suna_elder','Kazekage Clan Elder',['wind']]],
  village_kumo:[['clan_yotsuki','Yotsuki Clan Head',['lightning']],['clan_nii','Nii Clan Head',['lightning','fire']],['clan_kumo_storm','Kumo Lightning Clan Head',['lightning','water']],['clan_kumo_elder','Kumo Guard Clan Head',['lightning']]],
  village_kiri:[['clan_hozuki','Hōzuki Clan Head',['water']],['clan_yuki','Yuki Clan Head',['water','wind']],['clan_kaguya','Kaguya Clan Head',['earth']],['clan_hoshigaki','Hoshigaki Clan Head',['water']],['clan_terumi','Terumī Clan Head',['fire','water']],['clan_karatachi','Karatachi Clan Head',['water']]],
  village_iwa:[['clan_kamizuru','Kamizuru Clan Head',['earth']],['clan_iwa_stone','Iwa Stone Clan Head',['earth']],['clan_iwa_blast','Explosion Corps Clan Head',['earth','lightning']],['clan_iwa_elder','Tsuchikage Clan Elder',['earth']]],
  village_ame:[['clan_fuma','Amegakure Fūma Clan Head',['water','wind']],['clan_ame_guard','Salamander Guard Clan Head',['water']],['clan_ame_elder','Rain Council Clan Head',['water']]],
  village_oto:[['clan_kaguya','Kaguya Clan Head',['earth']],['clan_fuma','Fūma Clan Head',['wind']],['clan_oto_guard','Sound Guard Clan Head',['wind','earth']]],
  village_taki:[['clan_taki_hero','Takigakure Hero-Water Clan Head',['water']],['clan_taki_elder','Waterfall Elder Clan Head',['water','earth']]],
  village_kusa:[['clan_kusa_sense','Kusagakure Sensory Clan Head',['earth','fire']],['clan_kusa_elder','Grass Council Clan Head',['earth']]],
  village_yuki_country:[['clan_kazahana','Kazahana Clan Head',['water','wind']],['clan_snow_guard','Snow Guard Clan Head',['water']]],
  village_uzushio:[['clan_uzumaki','Uzumaki Sealing Clan Head',['water','wind']],['clan_uzu_elder','Whirlpool Elder Clan Head',['water']]]
};
var KH_COUP_KAGE={
  village_konoha:[
    ['First Hokage',0,26,'Hashirama Senju','char_hashirama_senju',['water','earth']],
    ['Second Hokage',27,32,'Tobirama Senju','char_tobirama_senju',['water']],
    ['Third Hokage',33,60,'Hiruzen Sarutobi','char_hiruzen_sarutobi',['fire','earth']],
    ['Fourth Hokage',61,62,'Minato Namikaze','char_minato_namikaze',['wind','lightning']],
    ['Third Hokage',63,75,'Hiruzen Sarutobi','char_hiruzen_sarutobi',['fire','earth']],
    ['Fifth Hokage',75,80,'Tsunade','char_tsunade_senju',['earth','lightning']],
    ['Sixth Hokage',81,95,'Kakashi Hatake','char_kakashi_hatake',['lightning','earth']]
  ],
  village_suna:[
    ['First Kazekage',-10,12,'Reto','kc_reto',['wind']],
    ['Second Kazekage',13,24,'Shamon','kc_shamon',['wind','earth']],
    ['Third Kazekage',25,57,'The Third Kazekage','char_third_kazekage',['earth','lightning']],
    ['Fourth Kazekage',58,75,'Rasa','char_rasa_kazekage',['earth']],
    ['Fifth Kazekage',76,999,'Gaara','char_gaara_kazekage',['wind','earth']]
  ],
  village_kumo:[
    ['First Raikage',-10,12,'A (First Raikage)','kc_raikage1',['lightning']],
    ['Second Raikage',13,32,'A (Second Raikage)','kc_raikage2',['lightning']],
    ['Third Raikage',32,59,'A (Third Raikage)','kc_raikage3',['lightning']],
    ['Fourth Raikage',60,999,'A (Fourth Raikage)','char_a_yotsuki',['lightning']]
  ],
  village_kiri:[
    ['First Mizukage',-10,15,'Byakuren','kc_byakuren',['water']],
    ['Second Mizukage',16,32,'Gengetsu Hōzuki','kc_gengetsu',['water']],
    ['Third Mizukage',33,60,'Third Mizukage','kc_mizu3',['water']],
    ['Fourth Mizukage',61,76,'Yagura Karatachi','kc_yagura',['water']],
    ['Fifth Mizukage',77,999,'Mei Terumī','char_mei_terumi',['fire','water']]
  ],
  village_iwa:[
    ['First Tsuchikage',-10,16,'Ishikawa','char_ishikawa_tsuchikage',['earth']],
    ['Second Tsuchikage',17,32,'Mū','char_mu_tsuchikage',['earth','wind']],
    ['Third Tsuchikage',33,98,'Ōnoki','char_onoki_tsuchikage',['earth','wind']],
    ['Fourth Tsuchikage',99,999,'Kurotsuchi','char_kurotsuchi',['earth','fire']]
  ],
  village_ame:[
    ['Leader of Amegakure',15,65,'Hanzō of the Salamander','kc_hanzo',['water','fire']],
    ['Leader of Amegakure',66,85,'Nagato','char_nagato_uzumaki',['wind','water']],
    ['Leader of Amegakure',86,999,'Konan','kc_konan',['wind','water']]
  ],
  village_oto:[
    ['Founder of Otogakure',24,115,'Orochimaru','kc_oto_oro',['wind','earth']]
  ],
  village_taki:[
    ['Leader of Takigakure',50,115,'Shibuki','kc_shibuki',['water']],
    ['Elder of Takigakure',-10,49,'Kakuzu','kc_kakuzu',['earth','lightning']]
  ],
  village_kusa:[
    ['Warden of Kusagakure',25,95,'Mui','kc_mui',['fire','earth']]
  ],
  village_yuki_country:[
    ['Lord of Snow',35,95,'Dotō Kazahana','kc_doto',['water','wind']]
  ],
  village_uzushio:[
    ['Leader of Uzushio',-25,45,'Ashina Uzumaki','kc_ashina',['water','wind']]
  ]
};
/* Era-accurate canon leadership roster: [id, name, village, born, died, tag('g' guard|'c' council|'b' both), role, tier, natures, clan, quote] */
var KH_COUP_ROSTER=[
  // Konoha
  ['char_danzo_shimura','Danzō Shimura','village_konoha',10,80,'b','Root Commander & Konoha Elder','S',['wind'],'clan_shimura','Root exists to cut down ambition before it rots the Leaf. You will not pass.'],
  ['kc_homura','Homura Mitokado','village_konoha',10,95,'c','Konoha Council Elder','A',['fire','earth'],'clan_mitokado','We built this village beside the Second Hokage. Your clan will not tear it down.'],
  ['kc_koharu','Koharu Utatane','village_konoha',10,95,'c','Konoha Council Elder','A',['water','earth'],'clan_utatane','A coup at dawn? The council has seen traitors before, and buried them all.'],
  ['char_sakumo_hatake','Sakumo Hatake','village_konoha',20,52,'g','The White Fang of Konoha','S',['lightning','wind'],'clan_hatake','Turn your blade around, or draw it against the White Fang.'],
  ['kc_kagami','Kagami Uchiha','village_konoha',12,48,'g','Hokage’s Escort Unit','A',['fire'],'clan_uchiha','The village comes before any single clan. I stand with the Hokage.'],
  ['kc_toka','Toka Senju','village_konoha',-29,38,'g','Senju Commander & Tower Guard','A',['water','earth'],'clan_senju','You dare march on the tower we raised from forest and stone?'],
  ['kc_butsuma','Butsuma Senju','village_konoha',-56,18,'c','Senju Patriarch & Elder','A',['water','earth'],'clan_senju','A clan head who forgets the peace we bled for is no leader at all.'],
  ['kc_sasuke_saru','Sasuke Sarutobi','village_konoha',-54,28,'b','Sarutobi Clan Patriarch','S',['fire','earth'],'clan_sarutobi','Five natures answer my call. Show me if your coup is more than noise.'],
  ['kc_torifu','Torifu Akimichi','village_konoha',10,65,'c','Hokage’s Escort & Akimichi Elder','A',['earth','fire'],'clan_akimichi','The Akimichi do not yield the council hall to armed rebellion.'],
  ['char_mito_uzumaki','Mito Uzumaki','village_konoha',-29,45,'c','First Jinchūriki & Senju Matriarch','S',['water','wind'],'clan_uzumaki','My chains have held the Nine-Tails. Do not test whether they can hold you.'],
  ['kc_jiraiya','Jiraiya','village_konoha',24,80,'g','Legendary Sannin','S',['fire','earth'],'clanless','I’ve seen enough wars to know where a coup ends. Step back, kid.'],
  ['kc_orochimaru','Orochimaru','village_konoha',24,63,'g','Legendary Sannin','S',['wind','earth'],'clanless','How fascinating — a clan head grasping for the hat. Let us see what you can do.'],
  ['char_tsunade_senju','Tsunade','village_konoha',24,110,'b','Legendary Sannin','S',['earth','lightning'],'clan_senju','You’re bringing blades into my grandfather’s tower? Bad mistake.'],
  ['kc_dan','Dan Katō','village_konoha',22,43,'g','Konoha Jōnin Commander','A',['fire','wind'],'clan_kato','I swore to protect the people of this village — even from its own clans.'],
  ['kc_duy','Might Duy','village_konoha',15,56,'g','Eight Gates Specialist','A',['fire'],'clanless','Youth means defending the village with everything you have!'],
  ['kc_guy','Might Guy','village_konoha',49,110,'g','Konoha’s Noble Green Beast','S',['fire','lightning'],'clanless','The gates of the tower do not open for traitors — open the Eight Gates!'],
  ['char_shikaku_nara','Shikaku Nara','village_konoha',38,85,'c','Jōnin Commander & Nara Head','S',['earth','fire'],'clan_nara','What a drag. You really thought the council wouldn’t see this move coming?'],
  ['char_inoichi_yamanaka','Inoichi Yamanaka','village_konoha',38,85,'c','Intel Head & Yamanaka Head','S',['water','wind'],'clan_yamanaka','Every whisper of your plot reached Intelligence before midnight.'],
  ['char_choza_akimichi','Chōza Akimichi','village_konoha',38,90,'c','Akimichi Clan Head','A',['earth','fire'],'clan_akimichi','Ino-Shika-Chō stands for the Hokage. You’ll have to go through me.'],
  ['char_hiashi_hyuga','Hiashi Hyūga','village_konoha',35,95,'c','Hyūga Clan Head','S',['wind'],'clan_hyuga','The Byakugan sees every opening in your stance. Leave the chamber.'],
  ['char_shibi_aburame','Shibi Aburame','village_konoha',36,92,'c','Aburame Clan Head','S',['earth'],'clan_aburame','My swarm already surrounds this hall. Reconsider.'],
  ['char_tsume_inuzuka','Tsume Inuzuka','village_konoha',37,92,'c','Inuzuka Clan Head','S',['wind','earth'],'clan_inuzuka','Heh — a coup? Kuromaru and I haven’t had a real scrap in years!'],
  ['char_fugaku_uchiha','Fugaku Uchiha','village_konoha',35,70,'c','Uchiha Head & Police Captain','A',['fire'],'clan_uchiha','As Captain of the Military Police, I will not let your clan seize the tower.'],
  ['char_asuma_sarutobi','Asuma Sarutobi','village_konoha',48,80,'g','Twelve Guardian Ninja','A',['wind','fire'],'clan_sarutobi','I’ve guarded the Daimyō and I’ll guard this tower just the same.'],
  ['char_kakashi_hatake','Kakashi Hatake','village_konoha',50,115,'g','ANBU Captain & Copy Ninja','S',['lightning','earth'],'clan_hatake','I’d rather not fight a fellow Leaf shinobi, but I have my orders.'],
  ['char_itachi_uchiha','Itachi Uchiha','village_konoha',61,81,'g','ANBU Captain','S',['fire','water'],'clan_uchiha','You are walking into a bloodbath that will invite war from every border.'],
  ['char_shisui_uchiha','Shisui Uchiha','village_konoha',57,70,'g','Shisui of the Body Flicker','S',['fire','wind'],'clan_uchiha','Stop this before the village tears itself apart.'],
  ['kc_yamato','Yamato','village_konoha',50,115,'g','ANBU Captain (Wood Release)','A',['water','earth'],'clanless','The Hokage’s tower is under ANBU lockdown. Stand down.'],
  ['char_kushina_uzumaki','Kushina Uzumaki','village_konoha',40,61,'c','Nine-Tails Jinchūriki','S',['water','wind'],'clan_uzumaki','You picked the wrong morning to storm this tower, ya know!'],
  ['char_fuma_elder','Fūma Genzō','village_konoha',20,85,'c','Fūma Clan Elder','A',['fire','wind'],'clan_fuma','The old clans remember what civil war costs. We will stop you here.'],
  // Suna
  ['kc_chiyo','Chiyo','village_suna',7,80,'c','Suna Elder & Puppet Master','S',['wind'],'clan_akasuna','Ten puppets are already strung above your head. Take one more step.'],
  ['kc_ebizo_suna','Ebizō','village_suna',10,88,'c','Suna Council Elder','A',['wind','earth'],'clan_akasuna','The Sand has survived drought and war. It will survive your ambition.'],
  ['kc_pakura','Pakura','village_suna',14,53,'g','Hero of the Sand (Scorch Release)','S',['fire','wind'],'clanless','My Scorch Release will dry your rebellion to ash.'],
  ['kc_baki','Baki','village_suna',42,100,'c','Suna Council Head','A',['wind'],'clanless','The council of Sunagakure does not bow to a blade at its throat.'],
  ['kc_yashamaru','Yashamaru','village_suna',44,68,'g','Kazekage’s Personal Attendant','A',['wind'],'clan_sabaku','No one reaches the Kazekage while I still breathe.'],
  ['kc_maki','Maki','village_suna',52,105,'g','Cloth Binding Specialist','A',['wind'],'clanless','Step into the courtyard and my cloth seals will end this coup cleanly.'],
  ['kc_sasori','Sasori','village_suna',42,60,'g','Puppet Brigade Captain','S',['earth','wind'],'clan_akasuna','How noisy. Let me turn your vanguard into new puppets.'],
  ['char_sabaku_elder','Sabaku Elder Rushi','village_suna',10,90,'c','Sabaku Clan Elder','A',['wind','earth'],'clan_sabaku','The Kazekage’s line was forged in blood. You have no claim here.'],
  ['char_temari_kazekage','Temari','village_suna',60,115,'g','Suna Wind Commander','A',['wind'],'clan_sabaku','My fan will sweep your whole clan back into the dunes!'],
  ['char_kankuro_kazekage','Kankurō','village_suna',61,115,'g','Puppet Brigade Commander','A',['wind','earth'],'clan_sabaku','Karasu, Kuroari, Sanshōuo — show these rebels out!'],
  // Kumo
  ['kc_kinkaku','Kinkaku','village_kumo',-2,32,'g','Gold Brother of Kumo','S',['lightning','fire'],'clanless','A coup without the Gold and Silver Brothers? Laughable!'],
  ['kc_ginkaku','Ginkaku','village_kumo',-2,32,'c','Silver Brother of Kumo','A',['lightning','water'],'clanless','Watch your tongue — one wrong word and the gourd takes you.'],
  ['kc_dodai','Dodai','village_kumo',22,92,'c','Kumo Elder & Raikage’s Advisor','A',['earth','fire'],'clanless','Lava Release walls have held off armies. They will hold off you.'],
  ['kc_blue_b','Blue B','village_kumo',18,52,'g','Eight-Tails Jinchūriki','S',['lightning','water'],'clanless','The Raikage’s tower is under my watch. Back off.'],
  ['kc_toroi','Toroi','village_kumo',25,68,'c','Magnet Release Master','A',['earth','lightning'],'clanless','Every blade your clan carries will turn back against you.'],
  ['kc_killer_b','Killer B','village_kumo',40,105,'g','Eight-Tails Jinchūriki','S',['lightning','water'],'clanless','Storming my brother’s tower, fool, ya fool? Eight blades say you lose!'],
  ['kc_yugito','Yugito Nii','village_kumo',46,80,'c','Two-Tails Jinchūriki','S',['fire','lightning'],'clan_nii','Matatabi’s blue flames will burn your treason out of Kumo.'],
  ['kc_darui','Darui','village_kumo',50,110,'g','Raikage’s Right Hand (Storm Release)','S',['water','lightning'],'clanless','Dull work, stopping a coup before breakfast. Black Lightning!'],
  ['kc_cee','Cee','village_kumo',50,110,'c','Raikage’s Guard & Sensory Captain','A',['lightning'],'clanless','I tracked every one of your shinobi up the mountain.'],
  ['kc_samui','Samui','village_kumo',48,105,'g','Kumo Jōnin Captain','A',['lightning','water'],'clanless','Keep your voice down and drop your weapons.'],
  ['kc_atsui','Atsui','village_kumo',50,105,'g','Kumo Jōnin','A',['fire','lightning'],'clanless','Hot-blooded rebellion? Let’s see whose flame burns hotter!'],
  // Kiri
  ['kc_ao','Ao','village_kiri',30,92,'c','Mizukage’s Guard & Hunter-Nin','A',['water'],'clanless','My Byakugan sees straight through your ambush.'],
  ['kc_fuguki','Fuguki Suikazan','village_kiri',28,70,'c','Seven Swordsmen Commander','A',['water'],'clanless','Samehada hungers for chakra. Feed it!'],
  ['kc_juzo','Jūzō Biwa','village_kiri',32,70,'g','Seven Swordsmen (Kubikiribōchō)','A',['water'],'clanless','The Executioner’s Blade drinks deep in a palace coup.'],
  ['kc_jinin','Jinin Akebino','village_kiri',30,72,'g','Seven Swordsmen (Kabutowari)','A',['earth','water'],'clanless','No guard holds against Kabutowari — not even a clan head’s!'],
  ['kc_ameyuri','Ameyuri Ringo','village_kiri',41,85,'g','Seven Swordsmen (Kiba)','A',['lightning','water'],'clanless','Let’s paint the Mist tower in lightning!'],
  ['char_mangetsu_hozuki','Mangetsu Hōzuki','village_kiri',46,74,'g','Master of the Seven Swords','S',['water'],'clan_hozuki','I mastered all seven blades to defend Kirigakure’s throne.'],
  ['kc_zabuza','Zabuza Momochi','village_kiri',48,75,'g','Demon of the Hidden Mist','S',['water'],'clanless','You want the Mizukage’s seat? Take it through the Silent Killing!'],
  ['char_kisame_hoshigaki','Kisame Hoshigaki','village_kiri',46,82,'g','Monster of the Hidden Mist','S',['water'],'clan_hoshigaki','A clan uprising in the Mist? How nostalgic.'],
  ['kc_chojuro','Chōjūrō','village_kiri',58,120,'g','Mizukage’s Guard (Hiramekarei)','S',['water'],'clanless','I won’t let anyone lay a hand on the Mizukage!'],
  ['char_suigetsu_hozuki','Suigetsu Hōzuki','village_kiri',61,115,'g','Hōzuki Swordsman','A',['water'],'clan_hozuki','A palace fight? Sure, I’ll test my blade on you.'],
  // Iwa
  ['kc_roshi','Rōshi','village_iwa',22,79,'c','Four-Tails Jinchūriki (Lava Release)','S',['earth','fire'],'clanless','Son Gokū’s lava will melt your clan’s ambition into slag.'],
  ['kc_han','Han','village_iwa',28,78,'g','Five-Tails Jinchūriki (Boil Release)','S',['water','fire'],'clanless','Steam-forged strength — try to break my armor.'],
  ['kc_gari','Gari','village_iwa',32,75,'g','Explosion Corps Captain','A',['earth','lightning'],'clanless','One punch from the Explosion Corps ends this coup right here.'],
  ['kc_kitsuchi','Kitsuchi','village_iwa',35,98,'c','Iwa Division Commander','S',['earth'],'clanless','The stone of Iwagakure does not crack for a rebel clan.'],
  ['kc_akatsuchi','Akatsuchi','village_iwa',56,115,'g','Tsuchikage’s Personal Guard','A',['earth'],'clanless','Nobody gets past my stone golem to reach the Old Man!'],
  ['kc_deidara','Deidara','village_iwa',57,75,'g','Explosion Corps Prodigy','A',['earth','lightning'],'clanless','A coup? Let me show you real art, un!'],
  ['char_kamizuru_hivemother','Kamizuru Queen-Keeper Ōba','village_iwa',-5,65,'c','Kamizuru Clan Matriarch','A',['earth'],'clan_kamizuru','The First Tsuchikage’s bloodline guards this hall.'],
  ['char_suzumebachi_kamizuru','Suzumebachi','village_iwa',55,110,'c','Kamizuru Clan Leader','A',['earth'],'clan_kamizuru','My bees will drive your clan out of the Stone!'],
  // Ame / Oto / Taki / Kusa / Snow / Uzushio
  ['kc_hanzo','Hanzō of the Salamander','village_ame',15,65,'b','Leader of Amegakure','S',['water','fire'],'clanless','In the Rain, my word is law. Draw your blade.'],
  ['kc_konan','Konan','village_ame',45,85,'g','Angel of Amegakure','S',['wind','water'],'clanless','The Rain will not fall to another warlord.'],
  ['kc_yahiko','Yahiko','village_ame',45,63,'c','Akatsuki Founder','A',['water','fire'],'clanless','We bled to bring peace to Amegakure. Stand down!'],
  ['kc_kabuto','Kabuto Yakushi','village_oto',54,115,'c','Orochimaru’s Right Hand','S',['earth','water'],'clanless','Lord Orochimaru anticipated your little uprising weeks ago.'],
  ['char_kimimaro_kaguya','Kimimaro Kaguya','village_oto',60,78,'g','Sound Five Commander','S',['earth'],'clan_kaguya','I will cut down anyone who threatens Lord Orochimaru.'],
  ['kc_sakon','Sakon & Ukon','village_oto',60,78,'g','Sound Four Captain','A',['earth','wind'],'clanless','Trying to take Sound by force? You’re out of your mind.'],
  ['kc_kidomaru','Kidōmaru','village_oto',60,78,'c','Sound Four Strategist','A',['earth'],'clanless','Walked right into my web!'],
  ['kc_kakuzu','Kakuzu','village_taki',-15,55,'g','Taki Elder Assassin','S',['earth','lightning'],'clanless','You think you can take Waterfall without paying in blood?'],
  ['kc_suien','Suien','village_taki',35,82,'c','Taki Guard Commander','A',['water'],'clanless','The Hero Water belongs to Takigakure’s true leadership.'],
  ['kc_fu','Fū','village_taki',58,80,'g','Seven-Tails Jinchūriki','A',['wind','water'],'clanless','Hey, I’m not letting you wreck the village!'],
  ['char_karin_uzumaki','Karin','village_kusa',61,115,'c','Uzumaki Sensory Specialist','A',['water','wind'],'clan_uzumaki','I sensed your chakra miles away!'],
  ['kc_muku','Muku','village_kusa',45,95,'g','Grass Guard Captain','A',['fire','earth'],'clanless','You won’t take Kusagakure’s seat today.'],
  ['kc_nadare','Nadare Rōga','village_yuki_country',35,90,'g','Snow Guard Commander','A',['water','wind'],'clanless','Our chakra armor laughs at your jutsu.'],
  ['kc_ashina','Ashina Uzumaki','village_uzushio',-25,45,'c','Uzushio Clan Leader','S',['water','wind'],'clan_uzumaki','No rebel breaks the seals of Uzushio.']
];

function khCoupDead(id,y){
  if(!id)return false;
  if(S&&S.killed&&S.killed[id]!=null)return true;
  if(id.indexOf('char_')===0){
    if(typeof canonAlive==='function'&&!canonAlive(id,y))return true;
    var ch=CHAR[id];
    if(ch&&typeof charAgeIn==='function'&&charAgeIn(ch,y)<14)return true;
  }
  return false;
}
function khCoupRosterEntry(r){
  var cid=r[0].indexOf('char_')===0&&CHAR[r[0]]?r[0]:null;
  return {id:r[0],cid:cid,name:cid?CHAR[cid].name:r[1],v:r[2],b:r[3],d:r[4],tag:r[5],role:r[6],tier:cid?CHAR[cid].tier:r[7],nat:r[8]||[],clan:cid?CHAR[cid].clan:r[9],quote:r[10]||'',canon:1};
}
function khCoupMatchCharByName(name,v,y){
  if(!name)return null;
  var norm=String(name).toLowerCase().replace(/\s*\([^)]*\)/g,'').trim();
  for(var i=0;i<D.chars.length;i++){
    var c=D.chars[i];
    if(v&&c.village&&c.village!==v)continue;
    var cn=String(c.name||'').toLowerCase().replace(/\s*\([^)]*\)/g,'').trim();
    if(cn===norm&&!khCoupDead(c.id,y))return c;
  }
  return null;
}
function khCoupClanHeadFallback(v,usedNames,roleSuffix){
  var list=KH_COUP_CLANS[v]||[['clan_senju','Senju Clan Head',['water','earth']],['clan_sarutobi','Sarutobi Clan Head',['fire','earth']]];
  var pref=list.filter(function(x){return x[0]!==S.clan&&!usedNames[x[1]];});
  if(!pref.length)pref=list.filter(function(x){return !usedNames[x[1]];});
  var pick=pref[0]||list[0];
  usedNames[pick[1]]=1;
  return {id:'chf_'+pick[0],cid:null,name:pick[1],v:v,role:roleSuffix||'Village Clan Head',tier:'A',nat:pick[2]||['earth'],clan:pick[0],quote:'The old clans of '+vname(v)+' will not hand the tower over to a usurper.',canon:0,clanHeadFallback:1};
}
function khCoupSittingKage(v,y){
  var K=(VILLAGES[v]&&VILLAGES[v].kage)||'Kage';
  if(S&&S.village===v&&(S.rank==='kage'||(S.pol&&S.pol.seat&&S.pol.seat.player))){
    var stP=S.pol&&S.pol.seat,akP=window.VLEAD&&VLEAD.getActiveKage?VLEAD.getActiveKage(v,y):null;
    var tP=(stP&&stP.t&&stP.t!=='x')?stP.t:(akP?akP.title:K);
    return {id:'player',cid:null,name:S.name||'You',title:tP,label:p4tn(tP,S.name||'You'),v:v,role:tP,tier:'S',nat:[],clan:S.clan||'',canon:0,player:1};
  }
  var seat=S&&S.pol&&S.pol.seat&&!S.pol.seat.player?S.pol.seat:null;
  var seatReal=!!(seat&&seat.n&&(seat.c||seat.w||seat.d||seat.wh));
  // 1. Live save seat if canon or council-elected/diverged (e.g. "Hina Uzumaki"); skip un-elected gap-year fillers when a canon Kage exists
  if(seatReal){
    var sid=seat.id&&String(seat.id).indexOf('char_')===0?seat.id:null;
    if(sid&&CHAR[sid]&&!khCoupDead(sid,y)){
      return {id:sid,cid:sid,name:CHAR[sid].name,title:seat.t||K,label:p4tn(seat.t||K,CHAR[sid].name),v:v,role:seat.t||K,tier:'S',nat:[],clan:CHAR[sid].clan||'',canon:1};
    }
    var mc=khCoupMatchCharByName(seat.n,v,y);
    if(mc){
      return {id:mc.id,cid:mc.id,name:mc.name,title:seat.t||K,label:p4tn(seat.t||K,mc.name),v:v,role:seat.t||K,tier:'S',nat:[],clan:mc.clan||'',canon:1};
    }
    if(!(S.killed&&sid&&S.killed[sid]!=null)){
      var infClan='',infNat=['fire','earth'];
      var parts=String(seat.n).split(/\s+/),sur=parts[parts.length-1]||'';
      if(sur&&D.clans){D.clans.forEach(function(cl){if(cl.name&&cl.name.toLowerCase()===sur.toLowerCase()){infClan=cl.id;if(cl.natures){var ns=Object.keys(cl.natures).filter(function(k){return cl.natures[k]>0;});if(ns.length)infNat=ns.slice(0,2);}}});}
      return {id:seat.id||'seat_kage',cid:null,name:seat.n,title:seat.t||K,label:p4tn(seat.t||K,seat.n),v:v,role:seat.t||K,tier:'S',nat:infNat,clan:infClan,canon:0,generatedSeat:1};
    }
  }
  // 2. P4.kageNow(v, y)
  try{
    if(window.P4&&P4.kageNow){
      var pk=P4.kageNow(v,y);
      if(pk&&pk.n){
        var pmc=khCoupMatchCharByName(pk.n,v,y);
        if(pmc)return {id:pmc.id,cid:pmc.id,name:pmc.name,title:pk.t||K,label:p4tn(pk.t||K,pmc.name),v:v,role:pk.t||K,tier:'S',nat:[],clan:pmc.clan||'',canon:1};
        var krow=(KH_COUP_KAGE[v]||[]).filter(function(x){return x[3]===pk.n;})[0];
        if(!krow||!khCoupDead(krow[4],y)){
          return {id:krow?krow[4]:'p4_kage',cid:null,name:pk.n,title:pk.t||K,label:p4tn(pk.t||K,pk.n),v:v,role:pk.t||K,tier:'S',nat:krow?krow[5]:['earth','wind'],clan:'',canon:1};
        }
      }
    }
  }catch(e){}
  // 3. kageOf(v, y)
  try{
    if(typeof kageOf==='function'){
      var ko=kageOf(v,y);
      if(ko&&ko.c&&!khCoupDead(ko.c.id,y)){
        return {id:ko.c.id,cid:ko.c.id,name:ko.c.name,title:ko.title||K,label:p4tn(ko.title||K,ko.c.name),v:v,role:ko.title||K,tier:'S',nat:[],clan:ko.c.clan||'',canon:1};
      }
    }
  }catch(e){}
  // 4. Era-accurate canon Kage list
  var kl=KH_COUP_KAGE[v]||[];
  for(var i=0;i<kl.length;i++){
    var r=kl[i];
    if(y>=r[1]&&y<=r[2]&&!khCoupDead(r[4],y)){
      var cid=r[4]&&r[4].indexOf('char_')===0&&CHAR[r[4]]?r[4]:null;
      return {id:r[4],cid:cid,name:cid?CHAR[cid].name:r[3],title:r[0]||K,label:p4tn(r[0]||K,cid?CHAR[cid].name:r[3]),v:v,role:r[0]||K,tier:'S',nat:r[5]||[],clan:cid?CHAR[cid].clan:'',canon:1};
    }
  }
  // 4b. Live save seat if present and no canon Kage matched
  if(seat&&seat.n&&!seatReal){
    return {id:seat.id||'seat_kage',cid:null,name:seat.n,title:seat.t||K,label:p4tn(seat.t||K,seat.n),v:v,role:seat.t||K,tier:'S',nat:['fire','earth'],clan:'',canon:0,generatedSeat:1};
  }
  // 5. Highest-tier living canon shinobi in this village as Acting Kage
  var live=khCoupLivePool(v,y,{},{});
  if(live.length){
    var top=live[0];
    return {id:top.id,cid:top.cid,name:top.name,title:'Acting '+K,label:'Acting '+K+' '+top.name,v:v,role:'Acting '+K+' ('+top.role+')',tier:'S',nat:top.nat||[],clan:top.clan||'',canon:1};
  }
  // 6. Named canon clan head fallback ONLY if every canon character in this village is dead
  var fb=khCoupClanHeadFallback(v,{},'Interim '+K);
  fb.title='Interim '+K;fb.label='Interim '+K+' — '+fb.name;fb.tier='S';
  return fb;
}
function khCoupLivePool(v,y,usedIds,usedNames){
  var out=[],seen={};
  KH_COUP_ROSTER.forEach(function(r){
    if(r[2]!==v)return;
    var e=khCoupRosterEntry(r);
    if(usedIds[e.id]||usedNames[e.name])return;
    if(e.cid){if(khCoupDead(e.cid,y))return;}
    else{if(S&&S.killed&&S.killed[e.id]!=null)return;if(y<e.b+14||y>e.d)return;}
    if(seen[e.id]||seen[e.name])return;
    seen[e.id]=1;seen[e.name]=1;out.push(e);
  });
  D.chars.forEach(function(c){
    if(c.village!==v)return;
    if(usedIds[c.id]||usedNames[c.name]||seen[c.id]||seen[c.name])return;
    if(khCoupDead(c.id,y))return;
    var isEld=/head|elder|leader|patriarch|matriarch|council|kage/i.test(c.role||'');
    seen[c.id]=1;seen[c.name]=1;
    out.push({id:c.id,cid:c.id,name:c.name,v:v,tag:isEld?'c':'g',role:c.role||'Village Jōnin',tier:c.tier||'A',nat:[],clan:c.clan||'',quote:'',canon:1});
  });
  var ord={S:4,A:3,B:2,C:1,D:0};
  out.sort(function(a,b){
    var ap=(a.clan&&a.clan===S.clan)?1:0,bp=(b.clan&&b.clan===S.clan)?1:0;
    if(ap!==bp)return ap-bp;
    return (ord[b.tier]||2)-(ord[a.tier]||2);
  });
  return out;
}
function khCoupPickStage(v,y,tag,usedIds,usedNames,roleSuffix){
  var pool=khCoupLivePool(v,y,usedIds,usedNames);
  var match=pool.filter(function(x){return x.tag===tag||x.tag==='b';});
  var pick=(match.length?match:pool)[0]||null;
  if(pick){
    usedIds[pick.id]=1;usedNames[pick.name]=1;
    pick.label=pick.name+' ('+pick.role+')';
    return pick;
  }
  var fb=khCoupClanHeadFallback(v,usedNames,roleSuffix);
  usedIds[fb.id]=1;
  fb.label=fb.name+' ('+fb.role+')';
  return fb;
}
function khCoupResolveRoster(v,y){
  v=v||S.village;y=y!=null?y:curYear();
  var K=(VILLAGES[v]&&VILLAGES[v].kage)||'Kage';
  var usedIds={},usedNames={};
  var kage=khCoupSittingKage(v,y);
  usedIds[kage.id]=1;usedNames[kage.name]=1;
  var guard=khCoupPickStage(v,y,'g',usedIds,usedNames,K+'’s Guard');
  var council=khCoupPickStage(v,y,'c',usedIds,usedNames,'Village Council');
  var extraPool=khCoupLivePool(v,y,usedIds,usedNames).filter(function(x){return x.tag==='c'||x.tag==='b';});
  var coElder=extraPool[0]||null;
  return {K:K,v:v,y:y,guard:guard,council:council,coElder:coElder,kage:kage};
}
function khCoupTechsFor(foe,rk){
  if(foe.cid&&CHAR[foe.cid]){
    var ct=(CHAR[foe.cid].techs||[]).filter(function(t){return D.techs[t];});
    if(ct.length)return ct.slice(0,6);
  }
  var nats=foe.nat&&foe.nat.length?foe.nat:[];
  var ord='DCBAS',maxI=ord.indexOf(rk);if(maxI<0)maxI=3;
  var off=[],sup=[];
  Object.keys(D.techs).forEach(function(id){
    var t=D.techs[id];
    if(!t||t.t==='mangekyo'||t.t==='dojutsu'||t.t==='kekkei_genkai')return;
    var ri2=ord.indexOf(t.r);if(ri2<Math.max(0,maxI-1)||ri2>maxI)return;
    var el=typeof techEl==='function'?techEl(t):t.na;
    var natOk=!nats.length||(el&&nats.indexOf(el)>=0);
    if(t.g==='off'&&natOk&&(t.e||[]).some(function(e){return e.k==='d';}))off.push(id);
    else if(t.g&&t.g!=='off'&&funcFx(t.e))sup.push(id);
  });
  if(off.length<3)off=techPool(rk).concat(techPool(ord.charAt(Math.max(0,maxI-1))));
  var out=[];
  for(var i=0;i<3&&off.length;i++)out.push(off[(i*7+foe.name.length)%off.length]);
  if(sup.length)out.push(sup[foe.name.length%sup.length]);
  return out;
}
function khCoupBuildEnemy(foe,stage,lvMod){
  lvMod=lvMod||0;
  var rk=stage===3?'S':(foe.tier==='S'?'S':'A');
  var baseLv=stage===1?clamp(S.level-14,45,62):stage===2?clamp(S.level-6,52,78):clamp(S.level-4,62,80); // they are strong, but they don't grow with you for ever
  var lv=Math.max(20,baseLv+lvMod);
  var baseStat=stage===1?TIER_STAT.A:stage===2?TIER_STAT.A+5:TIER_STAT.S;
  var c=foe.cid&&CHAR[foe.cid]?CHAR[foe.cid]:null;
  var en={
    name:stage===3?foe.label:foe.name,
    lv:lv,
    base:baseStat,
    techs:khCoupTechsFor(foe,rk),
    kg:c&&c.kg?c.kg.slice():[],
    cid:foe.cid||null,
    canon:foe.canon?1:0,
    tier:rk,
    dmgBonus:stage===3?0.06:stage===2?0.03:0,
    coupStage:stage
  };
  if(foe.cid&&window.MKU&&MKU.forChar){try{var m=MKU.forChar(foe.cid);if(m&&m.length)en.mku=m;}catch(e){}}
  return en;
}
function khCoupFail(ctx,stage,foe){
  var c=khEnsure(),K=ctx.K;
  c.power=Math.max(0,c.power-40);
  S.clanStanding=clamp(S.clanStanding-25,0,100);
  S.villageStanding=5;
  if(p4has(S,'clan_head'))S.posts=S.posts.filter(function(p){return p!=='clan_head';});
  try{if(typeof injure==='function'&&S.alive)injure('coup wounds',1,ri(15,30));}catch(e){}
  var stageName=stage===1?'at the tower gates':stage===2?'in the Council Chamber':'before '+ctx.kage.label;
  log('⛓️ The coup fails '+stageName+' — '+foe.name+' broke your assault. You lose the clan headship and are branded a traitor.','bad');
  save();
  if(!S.alive||HEADLESS||window.SL_AUTO)return;
  queueModal({
    title:'⛓️ Coup Crushed',
    tag:'Coup aftermath',
    text:foe.name+' cut your rebellion short '+stageName+'. Loyalist ANBU surround the '+cname(S.clan)+' compound. You are stripped of the headship and your clan power collapses.\n\nWill you submit to village prison or flee into exile as a missing-nin?',
    choices:[
      {text:'⛓️ Submit to imprisonment & disgrace',fn:function(){
        S.rep=Math.max(0,S.rep-15);S.happiness=clamp(S.happiness-20,0,100);
        log('⛓️ You are hauled before the '+K+' in chains. Your clan survives, humbled under watch.','bad');
        save();if(typeof p4refresh==='function')p4refresh();
      }},
      {text:'🏃 Break out and flee into exile (missing-nin)',fn:function(){
        S.village='village_none';S.rogue=1;S.posts=[];S.anbu=null;S.villageStanding=0;S.rep=Math.max(S.rep,40);
        log('🏃 You cut through the encirclement and vanish beyond the gates — a hunted missing-nin.','bad');
        save();if(typeof render==='function')render();
      }}
    ]
  });
}
function khCoupCrown(ctx,fate){
  var c=khEnsure(),K=ctx.K,kage=ctx.kage,y=curYear();
  if(fate==='arrest'){ctx.legit+=1;}
  else if(fate==='exile'){ctx.ruthless+=1;}
  else if(fate==='kill'){
    ctx.ruthless+=3;ctx.legit-=2;
    S.trauma=clamp((S.trauma||0)+10,0,100);
    if(kage.cid){S.killed=S.killed||{};S.killed[kage.cid]=y;}
  }
  if(S.posts)S.posts=S.posts.filter(function(x){return (typeof P4_LEAD==='undefined'||P4_LEAD.indexOf(x)<0);});
  if(S.anbu){log('🎭 You leave the ANBU to seize the village.','info');S.anbu=null;}
  if(typeof promote==='function')promote('kage','The coup succeeds. You seize the seat of '+K+' from '+kage.name+'.');
  if(typeof p4ensure==='function')p4ensure(S);
  if(S.pol){
    S.pol.seat={id:'player',n:S.name,t:K,until:null,c:0,player:1,since:y};
    S.pol.kage=S.name;S.pol.kageFrom=y;S.pol.override=1;
  }
  if(!p4has(S,'kage')){S.posts=S.posts||[];S.posts.push('kage');}
  var standing=clamp(18+ctx.legit*6-ctx.ruthless*3,8,55);
  S.villageStanding=standing;
  S.rep=Math.max(S.rep+15,65);
  c.power=clamp(c.power+10,0,100);
  try{
    if(window.KP&&KP.onDecision){
      KP.onDecision(S.clan,12,'backed your coup for the '+K+' hat');
      if(KP.list){
        var cls=KP.list(S)||[];
        cls.forEach(function(cl){
          var cid=cl.id||cl;
          if(cid&&cid!==S.clan){
            var d=ctx.legit>ctx.ruthless?(ctx.swayed?4:-3):(-8-Math.min(6,ctx.ruthless));
            KP.onDecision(cid,d,ctx.legit>ctx.ruthless?'uneasy after your coup':'resents your bloody seizure of power');
          }
        });
      }
    }
  }catch(e){}
  var fateLine=fate==='arrest'?kage.name+' is placed under guarded house arrest.':fate==='exile'?kage.name+' is escorted beyond the gates in permanent exile.':kage.name+' is executed on the tower steps to seal your rule.';
  var moodLine=ctx.legit>ctx.ruthless?'Several clans grudgingly respect your strength, though loyalists whisper in the dark.':'Fear grips the village. Loyalist houses shutter their compounds and swear quiet vengeance.';
  log('👑 The coup succeeds! You defeated '+ctx.guard.name+(ctx.swayed?', split the council,':' and '+ctx.council.name+',')+' and toppled '+kage.label+'. '+fateLine+' Standing: '+standing+'.','good');
  log('🏛️ Political fallout: '+moodLine,'info');
  save();
  try{if(typeof p4refresh==='function')p4refresh();}catch(e){}
  if(HEADLESS||window.SL_AUTO)return;
  queueModal({
    title:'👑 The New '+K,
    tag:'Coup aftermath',
    text:'The '+K+'’s hat rests on your brow.\n\n• Gate Guard: '+ctx.guard.name+' defeated\n• Council Chamber: '+(ctx.swayed?'Council split & swayed without bloodshed':ctx.council.name+' defeated')+'\n• Sitting '+K+': '+kage.label+' toppled — '+fateLine+'\n\n'+moodLine+'\nVillage standing: '+standing+'/100 · Reputation: '+Math.round(S.rep)+'.',
    choices:[{text:'🏯 Take your seat'}]
  });
}
function khCoupStage3(ctx){
  var K=ctx.K,kage=ctx.kage;
  var react=ctx.swayed?'You turned the council against me and walked into my office without a scratch.':'You cut through '+ctx.guard.name+' and broke the council chamber to reach this door.';
  var prot=false;
  try{if(kage.cid&&window.KS&&KS.protectedId)prot=!!KS.protectedId(kage.cid);}catch(e){}
  queueModal({
    title:'👑 Stage 3/3 · '+kage.label,
    tag:'Coup',
    text:'The doors of the '+K+'’s office slam open. '+kage.label+' stands before the window overlooking '+vname(S.village)+'.\n\n“'+react+' If you want this hat, '+S.name+' of the '+cname(S.clan)+', take it from my hands!”',
    choices:[
      {text:'⚔️ Fight '+kage.label+' for the hat',fn:function(){
        var en=khCoupBuildEnemy(kage,3,0);
        fight({kind:'duel',rank:'S',title:'👑 Coup (3/3): '+kage.label,enemy:en,lethal:true,deathChance:0.2,deathCause:'Killed by '+kage.name+' in a failed coup',noKS:true,
          onEnd:function(r){
            if(r!=='win'){khCoupFail(ctx,3,kage);return;}
            var fateChoices=[
              {text:'🏛️ Place '+kage.name+' under house arrest',fn:function(){khCoupCrown(ctx,'arrest');}},
              {text:'🚪 Force '+kage.name+' into exile',fn:function(){khCoupCrown(ctx,'exile');}}
            ];
            if(!prot)fateChoices.push({text:'🗡️ Execute '+kage.name+' to seal the coup',fn:function(){khCoupCrown(ctx,'kill');}});
            queueModal({
              title:'👑 '+kage.name+' Falls',
              tag:'Coup',
              text:kage.label+' drops to one knee, the '+K+'’s hat rolling across the floor. Your shinobi wait for your first command as ruler of '+vname(S.village)+'.'+(prot?'\n\n🔒 '+kage.name+' is bound to history — house arrest or exile only.':''),
              choices:fateChoices
            });
          }});
      }}
    ]
  });
}
function khCoupStage2(ctx){
  var c=khEnsure(),K=ctx.K,cn=ctx.council,co=ctx.coElder;
  var swayP=clamp(0.25+c.power/220+S.clanStanding/250+Math.min(S.rep,150)/300,0.18,0.85);
  var withCo=co?' beside '+co.name+' ('+co.role+')':'';
  var quote=cn.quote||('The council of '+vname(S.village)+' will not yield this hall to your clan.');
  function runCouncilFight(lvMod,onWinExtra){
    var en=khCoupBuildEnemy(cn,2,lvMod);
    fight({kind:'duel',rank:'S',title:'👑 Coup (2/3): '+cn.name,enemy:en,lethal:true,deathChance:0.15,deathCause:'Killed by '+cn.name+' in the Council Chamber',noKS:true,
      onEnd:function(r){
        if(r==='win'){if(onWinExtra)onWinExtra();log('🏛️ You overcame '+cn.name+' in the Council Chamber. Only '+ctx.kage.label+' remains.','good');khCoupStage3(ctx);}
        else khCoupFail(ctx,2,cn);
      }});
  }
  queueModal({
    title:'🏛️ Stage 2/3 · The Village Council',
    tag:'Coup',
    text:'You breach the Council Chamber. '+cn.name+' ('+cn.role+') stands at the head of the loyalist elders'+withCo+'.\n\n“'+quote+'”',
    choices:[
      {text:'⚔️ Duel '+cn.name+' for the clans’ respect',fn:function(){runCouncilFight(0,function(){ctx.legit+=2;});}},
      {text:'🗣️ Sway the Council & call in clan backing ('+Math.round(swayP*100)+'%)',fn:function(){
        if(R()<swayP){
          ctx.swayed=1;ctx.legit+=3;
          log('🗣️ Your clan’s backing splits the Council Chamber! '+cn.name+' yields the floor as half the elders step aside.','good');
          khCoupStage3(ctx);
        }else{
          log('🗣️ '+cn.name+' shouts down your envoy and rallies the loyalist elders — battle erupts!','bad');
          runCouncilFight(2);
        }
      }},
      {text:'🔥 Crush the elders’ loyalists by force (power −5)',fn:function(){
        c.power=Math.max(0,c.power-5);ctx.ruthless+=3;ctx.legit-=2;
        runCouncilFight(-3);
      }}
    ]
  });
}
function khCoupStage1(ctx){
  var c=khEnsure(),K=ctx.K,g=ctx.guard;
  var stealthOk=(S.stats&&((S.stats.speed||0)>=55||(S.stats.perception||0)>=55))||!!S.anbu;
  var quote=g.quote||('Nobody reaches the '+K+'’s tower without going through me.');
  function runGuardFight(lvMod){
    var en=khCoupBuildEnemy(g,1,lvMod);
    fight({kind:'duel',rank:'S',title:'👑 Coup (1/3): '+g.name,enemy:en,lethal:true,deathChance:0.15,deathCause:'Killed by '+g.name+' at the '+K+'’s gates',noKS:true,
      onEnd:function(r){
        if(r==='win'){log('⚔️ You broke past '+g.name+' at the '+K+'’s gates!','good');khCoupStage2(ctx);}
        else khCoupFail(ctx,1,g);
      }});
  }
  var ch=[
    {text:'⚔️ Challenge '+g.name+' openly at the gates',fn:function(){ctx.legit+=1;runGuardFight(0);}},
    {text:'🔥 Storm the gates with '+cname(S.clan)+' forces (power −6)',fn:function(){c.power=Math.max(0,c.power-6);ctx.ruthless+=2;ctx.legit-=1;runGuardFight(c.power>=59?-4:-2);}}
  ];
  if(stealthOk){
    ch.push({text:'🌫️ Slip past the perimeter & ambush '+g.name,fn:function(){ctx.ruthless+=1;runGuardFight(-3);}});
  }
  queueModal({
    title:'🛡️ Stage 1/3 · The '+K+'’s Guard',
    tag:'Coup',
    text:'At the gates of the '+K+'’s tower, '+g.name+' ('+g.role+') steps out ahead of the loyalist guard.\n\n“'+quote+'”',
    choices:ch
  });
}
function khCoup(){
  var c=khEnsure(),r=khCoupResolveRoster(S.village,curYear()),K=r.K;
  var ctx={K:K,v:r.v,y:r.y,guard:r.guard,council:r.council,coElder:r.coElder,kage:r.kage,legit:0,ruthless:0,swayed:0};
  queueModal({
    title:'👑 The Coup — Dawn at the '+K+'’s Tower',
    tag:'Coup',
    text:'Your '+cname(S.clan)+' forces surround the '+K+'’s tower at dawn (Clan power '+c.power+'/100).\n\nStanding between you and the hat:\n• Gate Guard: '+r.guard.name+' ('+r.guard.role+')\n• Council Chamber: '+r.council.name+' ('+r.council.role+')\n• Sitting '+K+': '+r.kage.label+'\n\nThere is no turning back.',
    choices:[
      {text:'⚔️ March on the '+K+'’s tower',fn:function(){khCoupStage1(ctx);}},
      {text:'🏳️ Call it off',fn:function(){c.power=Math.max(0,c.power-5);log('👑 You call the coup off at the last moment.','info');}}
    ]
  });
}
window.KH_COUP={resolve:khCoupResolveRoster,sittingKage:khCoupSittingKage,buildEnemy:khCoupBuildEnemy,start:khCoup,ROSTER:KH_COUP_ROSTER,CLANS:KH_COUP_CLANS};
function khMove(d){var c=khEnsure();if(d>0){d=Math.min(d,S.ryo);S.ryo-=d;c.treasury+=d;}else{d=Math.min(-d,c.treasury);c.treasury-=d;S.ryo+=d;if(d>0)khF('el',-2);}save();khModal(d?'You move '+fmt(Math.abs(d))+' ryō.':'');}
function khBar(lb,v,col,sub){return '<div class="kh-b"><span>'+lb+'</span><b>'+Math.round(v)+'</b><div class="tbar"><i style="width:'+clamp(v,0,100)+'%;background:'+col+'"></i></div>'+(sub?'<small>'+sub+'</small>':'')+'</div>';}
function khMood(v){return v>=70?'loyal':v>=45?'content':v>=25?'restless':'angry';}
function khCol(v){return v>=60?'var(--good)':v>=35?'var(--gold)':'var(--bad)';}
function khCard(a){var x=KH_ACTS.filter(function(z){return z[0]===a;})[0],i=KH_INFO[a];if(!x||!i)return '';var c=khEnsure(),ok=khOk(a),rq=khReqs(a);
  var cost=i.free?'free':(i.cost?fmt(i.cost)+' ryō · ':'')+'1 action';if(a==='grounds'||a==='library'){var lv=khBlv(c[a]);cost=(lv>=3?'max level':fmt(khBCost(a))+' ryō · 1 action');}
  var name=x[1];if(a==='grounds'||a==='library')name+=' <span class="chip d">Lv '+khBlv(c[a])+'/3</span>';if(a==='tax')name+=' <span class="chip d">'+['Light','Normal','Heavy'][c.tax]+'</span>';
  var miss=rq.filter(function(r){return !r[1];});
  return '<button class="kh-a'+(ok?'':' off')+'" data-ch="'+a+'"'+(ok?'':' disabled')+'><div class="kh-t"><b>'+name+'</b><span>'+cost+'</span></div><small>'+esc(x[2])+'</small>'+
    (i.fx?'<div class="kh-fx">'+esc(i.fx)+(i.ch?' · <i>choose how ›</i>':'')+'</div>':'')+
    (miss.length?'<div>'+miss.map(function(r){return '<span class="chip no">✗ '+esc(r[0])+'</span>';}).join('')+'</div>':(!ok?'<div><span class="chip no">✗ Not allowed by village law</span></div>':''))+'</button>';}
function khChoose(a){var x=KH_ACTS.filter(function(z){return z[0]===a;})[0],i=KH_INFO[a];var o=i.ch();
  var intro=a==='judge'?(function(t){return '<div class="card"><b>'+esc(t.name)+'</b> '+esc(t.crime)+'. The clan gathers to hear your verdict.</div>';})(khTm()):'';
  $('mbox').innerHTML='<h3>'+x[1]+'</h3><div class="muted" style="margin-bottom:8px">'+esc(x[2])+'</div>'+intro+o.map(function(z){return '<button class="kh-a'+(z[3]?' off':'')+'" data-op="'+esc(z[2])+'"'+(z[3]?' disabled':'')+'><div class="kh-t"><b>'+esc(z[0])+'</b></div><div class="kh-fx">'+esc(z[1])+'</div></button>';}).join('')+
    '<button class="btn" id="ch-back" style="margin-top:8px">‹ Back</button>';
  Array.prototype.forEach.call($('mbox').querySelectorAll('[data-op]'),function(b){b.onclick=function(){khAct(a,b.getAttribute('data-op'));};});$('ch-back').onclick=function(){khModal();};}
function khModal(msg){if(HEADLESS||!khIsHead())return;modalOn=true;var c=khEnsure(),f=khFac(),pips='';for(var k=0;k<3;k++)pips+=k<c.ap?'●':'○';
  var laws=[c.locked?'🔒 Secrets locked':'',c.sealed?'🧿 Branch sealed':'',c.transplant?'👁️ Eye transplants':''].filter(Boolean),bld=[c.grounds?'🏯 Training ground Lv '+khBlv(c.grounds):'',c.library?'📚 Library Lv '+khBlv(c.library):''].filter(Boolean);
  var h='<h3>👑 Head of the '+esc(cname(S.clan))+'</h3><div class="muted" style="margin:-4px 0 8px">Year '+curYear()+' · clan actions <b class="kh-pip">'+pips+'</b> '+c.ap+'/3 left this year</div>'+(msg?'<div class="card kh-msg">'+esc(msg)+'</div>':'')+
  '<div class="card"><div class="kh-h">📊 Clan state</div><div class="kh-g">'+khBar('💪 Clan power',c.power,khCol(c.power),c.power>=70?'strong enough for a coup':'70 needed for a coup')+khBar('⭐ Your standing',S.clanStanding,khCol(S.clanStanding),S.clanStanding<40?'challengers smell weakness':'the clan follows you')+
    khBar('🏘️ Village trust',S.villageStanding||50,khCol(S.villageStanding||50),'how the village sees your clan')+'<div class="kh-b"><span>👥 Active members</span><b>'+c.mem+'</b><small>'+(c.absorbed.length?'incl. the '+c.absorbed.map(cname).join(', '):'shinobi who answer to you')+'</small></div></div>'+
    '<div class="kh-l"><span>💰 Treasury</span><b>'+fmt(c.treasury)+' ryō <small class="muted">(+'+fmt(khIncome())+' a year, '+['light','normal','heavy'][c.tax]+' tax)</small></b></div>'+
    '<div class="kh-l"><span>👛 Your purse</span><b>'+fmt(S.ryo)+' ryō</b></div><div class="wd-b"><button class="chip actchip kh-mini" id="kh-dep"'+(S.ryo>=10000?'':' disabled')+'>Put 10,000 in the treasury</button><button class="chip actchip kh-mini" id="kh-wd"'+(c.treasury>=10000?'':' disabled')+'>Take 10,000 out (elders −2)</button></div>'+
    '<div class="kh-l"><span>👶 Heir</span><b>'+(c.heirName?esc(c.heirName):(khBirthHeir()?esc(khBirthHeir().name)+' <span class="muted">(eldest, by birthright)</span>':'<span class="muted">none yet</span>'))+'</b></div><div class="kh-l"><span>🏗️ Buildings</span><b>'+(bld.join(' · ')||'<span class="muted">none</span>')+'</b></div><div class="kh-l"><span>📜 Laws</span><b>'+(laws.join(' · ')||'<span class="muted">old customs</span>')+'</b></div></div>'+
  (typeof eyCanVault==='function'&&eyCanVault()?(function(){var v=eyClanVault(),n=v&&v.eyes?v.eyes.length:0;return '<div class="card" id="kh-vault-card"><div class="kh-h">👁️ Clan Stored Eyes Vault</div><div class="muted">Preserved bloodline eyes kept in the '+esc(cname(S.clan))+' shrine ('+n+' preserved). As Clan Head you may inspect, jar, or transplant them'+(S.clan==='clan_uchiha'?' — including kin Mangekyō compatible for Eternal Mangekyō':'')+'.</div><button class="btn" id="kh-vault-open" style="margin-top:6px">👁️ Open Stored Eyes Vault ('+n+')</button></div>';})():'')+
  '<div class="card"><div class="kh-h">🎭 Factions</div><div class="kh-g">'+KH_FAC.map(function(x){var v=f[x[0]];return khBar(x[1],v,khCol(v),khMood(v));}).join('')+'</div><small class="muted">Factions below 25 cause trouble every year (challengers, deserters, members leaving). All above 70: the clan grows stronger.</small></div>';
  KH_SEC.forEach(function(s){var ids=s[1].filter(function(a){if(a==='seal_secrets'&&c.locked||a==='unlock_secrets'&&!c.locked)return false;if(a==='sealbranch'&&c.sealed||a==='unseal'&&!c.sealed)return false;if(a==='transplant'&&c.transplant||a==='notransplant'&&!c.transplant)return false;return true;});
    h+='<div class="kh-s">'+s[0]+'</div>'+ids.map(khCard).join('');});
  var rs=khRivals().sort(function(x,y){return Math.abs(S.rel[y]||0)-Math.abs(S.rel[x]||0);}),all=rs.length;if(!khModal.all)rs=rs.slice(0,5);
  h+='<div class="kh-s">🏯 Other clans of your village</div><div class="card"><small class="muted">Each costs 1 action. Absorb needs relation 40+ (the % is the chance they agree).</small>'+(rs.length?rs.map(function(r){var v=Math.round(S.rel[r]||0),t=khRelTag(v),can=c.ap>0;
    return '<div class="kh-r"><div class="kh-rn"><b>'+esc(cname(r))+'</b> <span class="chip '+t[1]+'">'+t[0]+' '+(v>0?'+':'')+v+'</span></div><div class="wd-b">'+
      '<button class="chip actchip" data-rv="peace" data-id="'+r+'"'+(can&&v<60?'':' disabled')+' title="Relation +30, Elders +3">🕊️ Peace</button><button class="chip actchip" data-rv="feud" data-id="'+r+'"'+(can?'':' disabled')+' title="Relation −35, a clan fight, Young +5">🔥 Feud</button>'+
      '<button class="chip actchip" data-rv="absorb" data-id="'+r+'"'+(can&&v>=40?'':' disabled')+' title="Needs relation 40+. Power +18, Members +15-25">🧲 Absorb'+(v>=40?' ('+Math.round(clamp(55+(v-40),0,100))+'%)':'')+'</button><button class="chip actchip" data-rv="marry" data-id="'+r+'"'+(can&&(r154Alliance(r)||cdpKidFor())?'':' disabled')+' title="Relation +25, Power +5">💍 Marry</button></div></div>';}).join(''):'<div class="muted">No other clans live in your village.</div>')+(all>5?'<button class="chip actchip kh-mini" id="kh-all">'+(khModal.all?'Show fewer':'Show all '+all+' clans')+'</button>':'')+'</div>';
  h+='<button class="btn" id="ch-x" style="margin-top:8px">Close</button>';
  $('mbox').innerHTML=h;$('modal').classList.add('on');
  Array.prototype.forEach.call($('mbox').querySelectorAll('[data-ch]'),function(b){b.onclick=function(){var a=b.getAttribute('data-ch');if(KH_INFO[a]&&KH_INFO[a].ch)khChoose(a);else khAct(a);};});
  Array.prototype.forEach.call($('mbox').querySelectorAll('[data-rv]'),function(b){b.onclick=function(){khAct(b.getAttribute('data-rv'),b.getAttribute('data-id'));};});
  if($('kh-vault-open'))$('kh-vault-open').onclick=function(){eyVaultModal(true);};
  if($('kh-all'))$('kh-all').onclick=function(){khModal.all=!khModal.all;khModal();};$('kh-dep').onclick=function(){khMove(10000);};$('kh-wd').onclick=function(){khMove(-10000);};
  $('ch-x').onclick=function(){modalOn=false;nextModal();render();};}
/* yearly: treasury, grounds/library, challengers, resentment, heir */
function khYear(){if(!S||!S.alive||!khIsHead())return;var c=khEnsure();
  c.treasury+=khIncome();var f=khFac();
  if(c.grounds&&typeof mtAdd==='function'){try{mtAdd(mtUsed(),25*khBlv(c.grounds));}catch(e){}}
  if(c.library){gainXP(80*khBlv(c.library),'the clan library');}
  if(c.tax===0){khF('main',2);khF('br',2);}if(c.tax===2){khF('main',-3);khF('br',-4);}
  if(c.sealed)khF('br',-2);
  if(f.br<25&&R()<0.4){var d=ri(2,5);c.mem=Math.max(5,c.mem-d);c.power=clamp(c.power-4,0,100);log('🌿 '+d+' branch members desert the '+cname(S.clan)+' in the night.','bad');}
  if(f.yt<25&&R()<0.35){var d2=ri(2,4);c.mem=Math.max(5,c.mem-d2);log('🔥 '+d2+' young shinobi leave the clan to seek glory elsewhere.','bad');}
  if(f.main<25&&R()<0.4){S.clanStanding=clamp(S.clanStanding-5,0,100);log('🏠 The main family whispers that you are unfit to lead.','bad');}
  if(f.el>=70&&f.main>=70&&f.br>=70&&f.yt>=70){c.power=clamp(c.power+3,0,100);log('🏯 The '+cname(S.clan)+' stands united behind you (power +3).','good');}
  KH_FAC.forEach(function(x){f[x[0]]+=f[x[0]]<50?1:f[x[0]]>50?-1:0;});
  if(R()<0.3)c.mem+=ri(1,3);
  if(c.sealed&&R()<0.12){S.clanStanding=clamp(S.clanStanding-6,0,100);log('🧿 Branch members gather in secret to curse the seal.','bad');}
  // someone strong enough may challenge you
  if(S.age>=30&&R()<(S.clanStanding<40?0.18:0.06)+(f.el<25?0.08:0)){
    var cc=typeof pickCanon==='function'?(pickCanon({clan:S.clan,minTier:'B',minAge:18,maxAge:65,allowKage:false})||pickCanon({clan:S.clan,minAge:16,maxAge:68,allowKage:false})):null;
    var en=cc&&typeof stEnemy==='function'?stEnemy(cc.name,cc.id,'A'):genEnemy('A',{clan:S.clan});if(!cc)en.name='Challenger from the '+cname(S.clan);en.lv=TIER_LV.A+ri(-4,6);
    queueModal({title:'⚔️ A challenger',text:en.name+' says you are no longer strong enough to lead and demands a duel by old law.',choices:[{text:'⚔️ Accept',fn:function(){fight({kind:'duel',rank:'A',title:'👑 Defend the headship',enemy:en,lethal:false,onEnd:function(r){if(r==='win'){S.clanStanding=clamp(S.clanStanding+5,0,100);c.power=clamp(c.power+3,0,100);log('👑 You beat the challenger. Your rule stands.','good');}else{S.posts=S.posts.filter(function(p){return p!=='clan_head';});log('👑 You lost the duel and with it the headship.','bad');}}});}},
      {text:'🏳️ Step down',fn:function(){S.posts=S.posts.filter(function(p){return p!=='clan_head';});log('👑 You step down as clan head.','info');}}]});}}
var _chAge=ageUp; ageUp=function(){var a=S&&S.age;var r=_chAge.apply(this,arguments);if(S&&S.alive&&S.age!==a){try{khYear();}catch(e){if(window.SL_DEBUG)throw e;}}return r;};
var _chMenu=menu; menu=function(){_chMenu();var cl=$('m-close');if(!cl||!S||!khIsHead())return;cl.insertAdjacentHTML('beforebegin','<button class="btn" id="m-clan">👑 Clan head powers</button>');$('m-clan').onclick=function(){$('menu').classList.remove('on');khModal();};};
var _chRender=render; render=function(){_chRender();if(HEADLESS||!S||tab!=='ninja'||!khIsHead())return;var m=$('main'),h2=m&&m.querySelector?m.querySelector('h2'):null;if(h2&&!$('ch-card')){var c=khEnsure();h2.insertAdjacentHTML('afterend','<div class="card" id="ch-card"><b>👑 Head of the '+esc(cname(S.clan))+'</b><div class="muted">Clan power '+c.power+' · treasury '+fmt(c.treasury)+' · '+c.ap+'/3 clan actions</div><button class="btn" id="ch-open">Open clan powers</button></div>');$('ch-open').onclick=function(){khModal();};}};
/* the named heir (or, with none named, a child of the clan) inherits the headship when you continue as them */
/* v0.5.117 (Tiku: "it's a monarchy"): with no heir named, the eldest living son inherits (then the eldest daughter) */
function khBirthHeir(s){s=s||S;var al=(s&&s.kids||[]).filter(function(k){return k.alive;}),sons=al.filter(function(k){return sexOf(k)==='m';}),p=(sons.length?sons:al).slice().sort(function(a,b){return (b.age||0)-(a.age||0);});return p[0]||null;}
var _chCont=continueAs; continueAs=function(id,cid){var was=S&&khIsHead(),old=S&&S.ch,clan=S&&S.clan,bh=S&&khBirthHeir(S);var r=_chCont.apply(this,arguments);
  try{if(was&&S&&S.clan===clan&&!(old.heir||!bh||bh.id===id)&&S.name)log('👑 By birthright the headship of the '+cname(S.clan)+' passes to '+bh.name+', the eldest. You are a member of the clan.','info');
  if(was&&S&&S.clan===clan&&(old.heir?old.heir===id:(!bh||bh.id===id))){p4ensure(S);S.posts=S.posts||[];if(S.posts.indexOf('clan_head')<0)S.posts.push('clan_head');
    S.ch={treasury:old.treasury||0,grounds:old.grounds,library:old.library,power:old.power,army:0,absorbed:(old.absorbed||[]).slice(),sealed:old.sealed,transplant:old.transplant,locked:old.locked,fac:old.fac,mem:old.mem,tax:old.tax};
    log('👑 As heir you inherit the headship of the '+cname(S.clan)+'.','good');save();}}catch(e){if(window.SL_DEBUG)throw e;}return r;};
try{if(window.P4){P4.overthrow=p4overthrow;if('canOverthrow' in P4)P4.canOverthrow=p4canOverthrow;}}catch(e){}
