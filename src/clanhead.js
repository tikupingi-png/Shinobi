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
function khHeadChar(){var y=curYear();return D.chars.filter(function(c){return c.clan===S.clan&&/head|leader|patriarch|matriarch/i.test(c.role||'')&&canonAlive(c.id,y)&&charAgeIn(c,y)>=25&&!(S.killed&&S.killed[c.id]!=null);})[0]||null;}
function khHeadEnemy(){var c=khHeadChar(),lv=Math.max(S.level,40); // a clan head fights as a strong A-rank Jōnin, not a Kage
  if(c){var tech=(c.techs||[]).filter(function(t){return D.techs[t];});return {name:c.name,lv:lv,base:TIER_STAT.A,techs:tech,kg:c.kg||[],cid:c.id,canon:1,tier:'A'};}
  var en=genEnemy('A');en.name='Head of the '+cname(S.clan);en.lv=lv;en.tier='A';
  try{var ids=[];(CLAN[S.clan].nodes||[]).forEach(function(n){(n.technique_ids||[]).forEach(function(t){var T=D.techs[t];if(T&&T.g==='off'&&'BA'.indexOf(T.r)>=0)ids.push(t);});});if(ids.length)en.techs=ids.slice(0,6);}catch(e){}
  return en;}
/* the overthrow: replaces politics.js' dice roll with a duel */
p4canOverthrow=function(s){s=p4in(s);return p4chk([{t:'In a clan',ok:s.clan!=='clanless'},{t:'Not clan head',ok:!p4has(s,'clan_head')},{t:'Age 16+',ok:s.age>=16},{t:'Lv '+Math.min(s.level,15)+'/15',ok:s.level>=15},{t:'Not tried in the last 3 years',ok:curYear(s)>=(s.pol.ovNext||0)}]);};
p4overthrow=function(){p4ensure(S);if(!p4canOverthrow(S).ok||!useAction())return false;S.pol.ovNext=curYear()+3;var hc=khHeadChar(),hn=hc?hc.name:'the clan head';
  queueModal({title:'⚔️ Challenge the clan head',tag:'Clan',text:'You call out '+hn+' in front of the elders. By old law, whoever is strong enough to win leads the '+cname(S.clan)+'.',choices:[
    {text:'⚔️ Fight for the clan',fn:function(){fight({kind:'duel',rank:'A',title:'👑 Duel for the '+cname(S.clan),enemy:khHeadEnemy(),lethal:false,
      onEnd:function(r){if(r==='win'){khTakeHead(hc);}else{S.clanStanding=clamp(S.clanStanding-15,0,100);log('⚔️ You challenged '+hn+' and lost. The elders will not forget it.','bad');}if(typeof p4refresh==='function')p4refresh();}});}},
    {text:'Back down',fn:function(){S.clanStanding=clamp(S.clanStanding-5,0,100);}}]});return true;};
function khTakeHead(hc){p4givePost('clan_head');var c=khEnsure();c.power=Math.max(c.power,40);
  var acc=S.clanStanding>=60?'The elders bow at once.':S.clanStanding>=30?'The elders accept you, some of them grudgingly.':'Many in the clan refuse to accept you.';
  if(S.clanStanding<30){c.power=Math.max(10,c.power-15);S.clanStanding=clamp(S.clanStanding+10,0,100);}else S.clanStanding=clamp(S.clanStanding+8,0,100);
  if(hc){var n=npc(hc.id);if(!n.mt){n.met=1;n.mt={how:'the duel for the clan',y:curYear()};}n.rel=clamp((n.rel||0)-25,-100,100);}
  log('👑 You defeated '+(hc?hc.name:'the clan head')+' and now lead the '+cname(S.clan)+'. '+acc,'good');}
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
function khTm(){var c=khEnsure();if(!c.tm||c.tm.y!==curYear()){var sx=R()<0.5?'m':'f';c.tm={y:curYear(),name:(typeof nameFor==='function'?nameFor(sx):'A member')+' '+cname(S.clan),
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
 ['heir','👶 Name your heir','Your heir inherits the headship when you die.'],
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
 marry:{fx:'Relation with that clan +25 · Power +5 · you or a relative marries',req:function(){return [['Age 16+',S.age>=16]];},ch:function(){return khMarryOpts().map(function(x){var v=Math.round(S.rel[x]||0);return ['💍 The '+cname(x),'Relation now '+v+' ('+khRelTag(v)[0]+')',x];});}},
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
 coup:{fx:'A lethal S-rank fight. Win: you become Kage. Lose: you lose everything.',req:function(c){return [['Not Kage',S.rank!=='kage'],['Power 70+ (now '+c.power+')',c.power>=70],['Standing 60+ (now '+Math.round(S.clanStanding)+')',S.clanStanding>=60],['In a village',S.village!=='village_none'],['Not tried in 5 years',curYear()>=(c.coupY||0)]];}}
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
    if(a==='feud'){S.rel[t2]=clamp((S.rel[t2]||0)-35,-100,100);cs(4);pw(2);F('yt',5);F('el',-3);line='You declare a feud against the '+cname(t2)+'.';if(typeof feudFight==='function'&&CLAN[t2]){try{feudFight(t2,S.rel[t2]);}catch(e){}}}
    if(a==='absorb'){var ok=R()<0.55+(S.rel[t2]-40)/100;if(ok){c.absorbed.push(t2);pw(18);cs(6);mb(ri(15,25));F('el',-4);line='The '+cname(t2)+' joins your clan. Its members now answer to you.';}else{S.rel[t2]=clamp(S.rel[t2]-10,-100,100);line='The '+cname(t2)+' refuses to give up its name.';}}}
  if(a==='coup'){c.coupY=curYear()+5;khCoup();save();return khModal();}
  if(a==='sealbranch'){c.sealed=1;pw(10);cs(-8);F('br',-25);F('el',8);line='The branch family is branded with the seal. The bloodline is safe; the branch will never forgive you.';}
  if(a==='unseal'){c.sealed=0;pw(-6);cs(6);F('br',30);F('el',-12);line='You lift the seal from the branch family. Grown shinobi weep in the courtyard.';}
  if(a==='transplant'){c.transplant=1;pw(8);cs(-3);F('el',-5);line='Eyes of the fallen are now kept and given to the strongest.';if(S.kg){Object.keys(S.kg).forEach(function(k){if(S.kg[k]&&typeof S.kg[k].mastery==='number')S.kg[k].mastery=Math.min(100,S.kg[k].mastery+5);});}}
  if(a==='notransplant'){c.transplant=0;pw(-4);F('el',6);line='The dead of the '+cname(S.clan)+' keep their eyes again.';}
  if(line)log('👑 '+line,'info');save();khModal(line);}
function khCoup(){var c=khEnsure(),K=(VILLAGES[S.village]||{}).kage||'Kage';
  queueModal({title:'👑 The coup',text:'Your clan surrounds the '+K+'’s tower at dawn. Clan power '+c.power+'/100. There is no turning back.',choices:[
    {text:'⚔️ Storm the tower',fn:function(){var ok=R()<0.25+c.power/200+(S.clanStanding-60)/200;
      fight({kind:'duel',rank:'S',title:'👑 Coup: the '+K+'’s guard',enemy:genEnemy('S'),lethal:true,deathChance:0.2,deathCause:'Killed in a failed coup',
        onEnd:function(r){if(r==='win'&&ok){if(typeof promote==='function')promote('kage','The coup succeeds. You take the seat of '+K+'.');S.villageStanding=20;S.rep=Math.max(S.rep,60);log('👑 The coup succeeds. You are the '+K+' now, though many hate how you got there.','good');}
          else{c.power=Math.max(0,c.power-40);S.clanStanding=clamp(S.clanStanding-25,0,100);S.villageStanding=5;if(p4has(S,'clan_head'))S.posts=S.posts.filter(function(p){return p!=='clan_head';});log('⛓️ The coup fails. You lose the clan headship and are branded a traitor.','bad');}}});}},
    {text:'🏳️ Call it off',fn:function(){c.power=Math.max(0,c.power-5);log('👑 You call the coup off at the last moment.','info');}}]});}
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
    khBar('🏘️ Village trust',S.villageStanding||50,khCol(S.villageStanding||50),'how the village sees your clan')+'<div class="kh-b"><span>👥 Members</span><b>'+c.mem+'</b><small>'+(c.absorbed.length?'incl. the '+c.absorbed.map(cname).join(', '):'shinobi who answer to you')+'</small></div></div>'+
    '<div class="kh-l"><span>💰 Treasury</span><b>'+fmt(c.treasury)+' ryō <small class="muted">(+'+fmt(khIncome())+' a year, '+['light','normal','heavy'][c.tax]+' tax)</small></b></div>'+
    '<div class="kh-l"><span>👛 Your purse</span><b>'+fmt(S.ryo)+' ryō</b></div><div class="wd-b"><button class="chip actchip kh-mini" id="kh-dep"'+(S.ryo>=10000?'':' disabled')+'>Put 10,000 in the treasury</button><button class="chip actchip kh-mini" id="kh-wd"'+(c.treasury>=10000?'':' disabled')+'>Take 10,000 out (elders −2)</button></div>'+
    '<div class="kh-l"><span>👶 Heir</span><b>'+(c.heirName?esc(c.heirName):'<span class="muted">none named</span>')+'</b></div><div class="kh-l"><span>🏗️ Buildings</span><b>'+(bld.join(' · ')||'<span class="muted">none</span>')+'</b></div><div class="kh-l"><span>📜 Laws</span><b>'+(laws.join(' · ')||'<span class="muted">old customs</span>')+'</b></div></div>'+
  (typeof eyCanVault==='function'&&eyCanVault()?(function(){var v=eyClanVault(),n=v&&v.eyes?v.eyes.length:0;return '<div class="card" id="kh-vault-card"><div class="kh-h">👁️ Clan Stored Eyes Vault</div><div class="muted">Preserved bloodline eyes kept in the '+esc(cname(S.clan))+' shrine ('+n+' preserved). As Clan Head you may inspect, jar, or transplant them'+(S.clan==='clan_uchiha'?' — including kin Mangekyō compatible for Eternal Mangekyō':'')+'.</div><button class="btn" id="kh-vault-open" style="margin-top:6px">👁️ Open Stored Eyes Vault ('+n+')</button></div>';})():'')+
  '<div class="card"><div class="kh-h">🎭 Factions</div><div class="kh-g">'+KH_FAC.map(function(x){var v=f[x[0]];return khBar(x[1],v,khCol(v),khMood(v));}).join('')+'</div><small class="muted">Factions below 25 cause trouble every year (challengers, deserters, members leaving). All above 70: the clan grows stronger.</small></div>';
  KH_SEC.forEach(function(s){var ids=s[1].filter(function(a){if(a==='seal_secrets'&&c.locked||a==='unlock_secrets'&&!c.locked)return false;if(a==='sealbranch'&&c.sealed||a==='unseal'&&!c.sealed)return false;if(a==='transplant'&&c.transplant||a==='notransplant'&&!c.transplant)return false;return true;});
    h+='<div class="kh-s">'+s[0]+'</div>'+ids.map(khCard).join('');});
  var rs=khRivals().sort(function(x,y){return Math.abs(S.rel[y]||0)-Math.abs(S.rel[x]||0);}),all=rs.length;if(!khModal.all)rs=rs.slice(0,5);
  h+='<div class="kh-s">🏯 Other clans of your village</div><div class="card"><small class="muted">Each costs 1 action. Absorb needs relation 40+ (the % is the chance they agree).</small>'+(rs.length?rs.map(function(r){var v=Math.round(S.rel[r]||0),t=khRelTag(v),can=c.ap>0;
    return '<div class="kh-r"><div class="kh-rn"><b>'+esc(cname(r))+'</b> <span class="chip '+t[1]+'">'+t[0]+' '+(v>0?'+':'')+v+'</span></div><div class="wd-b">'+
      '<button class="chip actchip" data-rv="peace" data-id="'+r+'"'+(can&&v<60?'':' disabled')+' title="Relation +30, Elders +3">🕊️ Peace</button><button class="chip actchip" data-rv="feud" data-id="'+r+'"'+(can?'':' disabled')+' title="Relation −35, a clan fight, Young +5">🔥 Feud</button>'+
      '<button class="chip actchip" data-rv="absorb" data-id="'+r+'"'+(can&&v>=40?'':' disabled')+' title="Needs relation 40+. Power +18, Members +15-25">🧲 Absorb'+(v>=40?' ('+Math.round(clamp(55+(v-40),0,100))+'%)':'')+'</button><button class="chip actchip" data-rv="marry" data-id="'+r+'"'+(can&&S.age>=16?'':' disabled')+' title="Relation +25, Power +5">💍 Marry</button></div></div>';}).join(''):'<div class="muted">No other clans live in your village.</div>')+(all>5?'<button class="chip actchip kh-mini" id="kh-all">'+(khModal.all?'Show fewer':'Show all '+all+' clans')+'</button>':'')+'</div>';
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
  if(S.age>=30&&R()<(S.clanStanding<40?0.18:0.06)+(f.el<25?0.08:0)){var en=genEnemy('A');en.name='Challenger from the '+cname(S.clan);en.lv=Math.max(S.level+ri(-4,6),20);
    queueModal({title:'⚔️ A challenger',text:en.name+' says you are no longer strong enough to lead and demands a duel by old law.',choices:[{text:'⚔️ Accept',fn:function(){fight({kind:'duel',rank:'A',title:'👑 Defend the headship',enemy:en,lethal:false,onEnd:function(r){if(r==='win'){S.clanStanding=clamp(S.clanStanding+5,0,100);c.power=clamp(c.power+3,0,100);log('👑 You beat the challenger. Your rule stands.','good');}else{S.posts=S.posts.filter(function(p){return p!=='clan_head';});log('👑 You lost the duel and with it the headship.','bad');}}});}},
      {text:'🏳️ Step down',fn:function(){S.posts=S.posts.filter(function(p){return p!=='clan_head';});log('👑 You step down as clan head.','info');}}]});}}
var _chAge=ageUp; ageUp=function(){var a=S&&S.age;var r=_chAge.apply(this,arguments);if(S&&S.alive&&S.age!==a){try{khYear();}catch(e){if(window.SL_DEBUG)throw e;}}return r;};
var _chMenu=menu; menu=function(){_chMenu();var cl=$('m-close');if(!cl||!S||!khIsHead())return;cl.insertAdjacentHTML('beforebegin','<button class="btn" id="m-clan">👑 Clan head powers</button>');$('m-clan').onclick=function(){$('menu').classList.remove('on');khModal();};};
var _chRender=render; render=function(){_chRender();if(HEADLESS||!S||tab!=='ninja'||!khIsHead())return;var m=$('main'),h2=m&&m.querySelector?m.querySelector('h2'):null;if(h2&&!$('ch-card')){var c=khEnsure();h2.insertAdjacentHTML('afterend','<div class="card" id="ch-card"><b>👑 Head of the '+esc(cname(S.clan))+'</b><div class="muted">Clan power '+c.power+' · treasury '+fmt(c.treasury)+' · '+c.ap+'/3 clan actions</div><button class="btn" id="ch-open">Open clan powers</button></div>');$('ch-open').onclick=function(){khModal();};}};
/* the named heir (or, with none named, a child of the clan) inherits the headship when you continue as them */
var _chCont=continueAs; continueAs=function(id,cid){var was=S&&khIsHead(),old=S&&S.ch,clan=S&&S.clan;var r=_chCont.apply(this,arguments);
  try{if(was&&S&&S.clan===clan&&(!old.heir||old.heir===id)){p4ensure(S);S.posts=S.posts||[];if(S.posts.indexOf('clan_head')<0)S.posts.push('clan_head');
    S.ch={treasury:old.treasury||0,grounds:old.grounds,library:old.library,power:old.power,army:0,absorbed:(old.absorbed||[]).slice(),sealed:old.sealed,transplant:old.transplant,locked:old.locked,fac:old.fac,mem:old.mem,tax:old.tax};
    log('👑 As heir you inherit the headship of the '+cname(S.clan)+'.','good');save();}}catch(e){if(window.SL_DEBUG)throw e;}return r;};
try{if(window.P4){P4.overthrow=p4overthrow;if('canOverthrow' in P4)P4.canOverthrow=p4canOverthrow;}}catch(e){}
