/* ---------- "This year" (board.js, v0.5.207): the Life screen starts with what you can do now, not with old news ----------
   Up to five cards, most important first; a tap takes you straight there. Below them what happened this year. The whole life is one tap away.
   Nothing is stored in the save: everything is read from the game each time. Prefix bd*, api window.BOARD. */
var BD={full:false,y:null};
function bdName(id){return CHAR[id]?CHAR[id].name.split(' ')[0]:'';}
function bdQuests(){var A=window._QUESTS_API,L=[],s;if(!A||!S.quests)return L;
  Object.keys(S.quests.active||{}).forEach(function(id){var d=A.getQuest(id);if(d)L.push({i:'▶️',t:d.title,d:(bdName(d.storyActor)?bdName(d.storyActor)+' · ':'')+'you are in the middle of it',b:'Continue',p:90,g:'q|'+id});});
  try{s=A.allQuests();}catch(e){s=[];}
  var R0=s.filter(function(d){return d.written&&!d.eventId&&A.statusOf(d,S)==='ready';}).map(function(d){var n=S.npc&&S.npc[d.storyActor],r=n&&n.rel||0;return {i:d.friction==='break'?'✂':'📖',t:d.title,d:(bdName(d.storyActor)||'Story')+(d.step?' · chapter '+d.step:'')+(d.yearMax===curYear()?' · only this year':''),b:'Play',p:(d.friction==='break'?84:d.step>1||d.friction?70:50)+Math.min(9,r/12)+(d.yearMax===curYear()?12:0),g:'q|'+d.id};});
  R0.sort(function(a,b){return b.p-a.p;});L=L.concat(R0.slice(0,3));
  if(window.FRICTION)Object.keys(S.quests.friction||{}).forEach(function(k){var c=S.quests.friction[k],b=FRICTION.book(k);if(b&&c.broken&&c.broken.y===curYear())L.push({i:'✂',t:b.name+' · Broken off',d:FRICTION.reason(k,S),b:'Journal',p:75,g:'j|characters'});});return L;}
function bdWar(){if(typeof wtWars!=='function'||!wtCanAct()||S.village==='village_none')return [];var W=wtWars();if(!W.length)return [];
  var p=window.AO&&AO.pending(),post=wtPost();
  if(p){var w=wtWar(p.k);if(w&&post&&window.WARROAD&&window.FRONTB&&!HEADLESS&&WARROAD.step()<3)return [{i:'📜',t:'War mission '+(WARROAD.step()+1)+' of 3',d:wtFrontName(post.war,post.v)+' · '+bdCmd(post)+'then the big battle',b:'To your orders',p:95,g:'battle'}];if(w)return [{i:'🔥',t:'Battle at the '+wtFrontName(w,p.v),d:'Both armies are waiting. It’s this year or never.',b:'Go there',p:95,g:'battle'}];}
  if(!post)return [{i:'⚔️',t:W[0].n,d:'You have not reported to a front yet.',b:'Choose a front',p:60,g:'tab|war'}];
  var ap=wtS().ap;return ap>0?[{i:'⚔️',t:'You serve at the '+wtFrontName(post.war,post.v),d:bdCmd(post)+ap+' war action'+(ap===1?'':'s')+' left',b:'To the front',p:55,g:'tab|war'}]:[];}
function bdFriend(){if(!window.DUO)return [];var w=DUO.friends().filter(function(f){return !DUO.block(f.k);})[0];if(!w)return [];
  return [{i:'🤝',t:w.name.split(' ')[0]+' would try something with you',d:'Learn a combo jutsu together',b:'Go along',p:48,g:'duo|'+w.k}];}
/* a quiet year has one episode of your own (episode.js); it waits here */
/* born to people of the series: the next chapter of that story, before everything else (canonchild.js) */
function bdChild(){var c=window.CCHILD&&CCHILD.card();return c?[c]:[];}
function bdEpisode(){if(window.CCHILD&&CCHILD.running()||TRAIN.away())return [];var c=window.EPISODE&&EPISODE.card();return c?[c]:[];}
/* a host's story with the beast (beast.js) */
function bdBeast(){var c=window.BEAST&&BEAST.card();return c?[c]:[];}
function bdRank(){var n=nextRankInfo();if(!n)return [];var o=n.parts.filter(function(p){return !p.ok;});
  if(S.rank==='child'||S.rank==='student')return [{i:'🏫',t:S.rank==='child'?'Childhood':'The Academy',d:n.text,b:S.rank==='child'?'Your family':'To class',p:40,g:S.rank==='child'?'tab|people':'tab|ninja'}];
  return o.length?[{i:'⭐',t:n.text.split(':')[0],d:'Still missing: '+o.map(function(p){return p.t;}).join(' · '),b:'Missions',p:30,g:'tab|ninja'}]:[];}
function bdFree(){var L=[];if((S.actions||0)>0&&(RANK_IDX[S.rank]||0)>=2)L.push(['📜 '+S.actions+' mission'+(S.actions===1?'':'s'),'tab|ninja']);if(S.age>=5)L.push(['🏋 '+TRAIN.names(),'tr|open']);if(relLeft()>0)L.push(['💬 '+relLeft()+' visits','tab|people']);return L;}
/* everything that wants something from this year; the planner of the engine asks these, one after the other, and sorts the cards */
var BD_SRC=[['book',bdQuests],['war',bdWar],['child',bdChild],['beast',bdBeast],['episode',bdEpisode],['friend',bdFriend],['rank',bdRank]];
function bdCards(){return ENGINE.plan().cards.slice(0,5);}
function bdGo(g){var p=String(g).split('|');if(modalOn)return;
  if(p[0]==='q')window._QUESTS_API.openQuest(p.slice(1).join('|'));else if(p[0]==='battle')AO.offer();else if(p[0]==='duo')DUO.train(p.slice(1).join('|'));
  else if(p[0]==='cc')CCHILD.open();else if(p[0]==='ep'){if(p[1]==='album')EPISODE.album();else EPISODE.open();}
  else if(p[0]==='bk')BEAST.open();else if(p[0]==='en')ENGINE.open();else if(p[0]==='iv')INVENT.open();else if(p[0]==='lg')LEGEND.open();else if(p[0]==='tr'){if(p[1]==='go')TRAIN.act();else TRAIN.open();}else if(p[0]==='ck')CLOAK.click(p[1]);else if(p[0]==='hs')HOUSE.click(p[1]);else if(p[0]==='wh')HEARTH.click(p[1]);else if(p[0]==='pt')PARLEY.click(p[1]);else if(p[0]==='af')AFFAIR.click(p.slice(1).join('|'));else if(p[0]==='ln')LINEAGE.click(p[1]);else if(p[0]==='ap')APPR.click(p.slice(1).join('|'));
  else if(p[0]==='tab'){tab=p[1];setTab();render();}else if(p[0]==='full'){BD.full=!BD.full;render();}else if(p[0]==='j')window._QUESTS_API.openJournal(p[1]);}
function bdHTML(){var C=bdCards(),F=bdFree();
  return '<div class="bd"><h3 class="bd-h">This year</h3>'+(C.length?C.map(function(c){return '<button class="bd-c" data-bd="'+esc(c.g)+'"><span class="bd-i">'+c.i+'</span><span class="bd-t"><b>'+esc(c.t)+'</b><small>'+esc(c.d)+'</small></span><span class="bd-b">'+esc(c.b)+'</span></button>';}).join(''):'<div class="card muted">A quiet year so far. Visit somebody, or let time pass.</div>')+
    (F.length?'<div class="bd-f"><span class="muted">Still free:</span>'+F.map(function(f){return '<button class="chip actchip" data-bd="'+f[1]+'">'+f[0]+'</button>';}).join('')+'</div>':'')+'</div>';}
// Bucket the existing life log. Keep old saves readable and history chronological.
function bdReports(){
  const titles={progress:'Your progress',people:'People you know',village:'Village',world:'World'};
  const rows={progress:new Map(),people:new Map(),village:new Map(),world:new Map()};
  const names=(S.family||[]).concat(S.kids||[],S.partner||[]).map(f=>f.name).filter(Boolean);
  for(const id of Object.keys(S.npc||{}))if(S.npc[id]?.mt&&CHAR[id])names.push(CHAR[id].name);
  function category(t){
    if(/^(🌍|📰)|world news/i.test(t))return 'world';
    if(/friendship|relationship|your (mother|father|brother|sister|child|partner|teammate)\b/i.test(t)||names.some(n=>t.includes(n)))return 'people';
    if(/\b(council|village|war|kage|front|ANBU|regiment|army|treaty|clan head)\b/i.test(t))return 'village';
    return 'progress';
  }
  const seen=new Set();
  function add(t,key){
    const group=rows[key]||rows[category(t)],row=group.get(t);
    if(row)row.count++;
    else group.set(t,{count:1});
    seen.add(t.replace(/^\S+ (?:Year -?\d+: )?/u,''));
  }
  for(const e of S.log)if(e.a===S.age&&e.t)add(String(e.t),e.group);
  for(const t of worldLines(curYear())){
    if(!t||seen.has(t.replace(/^\S+ /u,'')))continue;
    add(t,t.startsWith('🏛')?'village':names.some(n=>t.includes(n))?'people':'world');
  }
  return Object.keys(rows).map(k=>{
    const group=rows[k];
    if(!group.size)return '';
    const items=Array.from(group).reverse();
    return '<details class="card year-report" data-report="'+k+'"><summary style="cursor:pointer;min-height:44px;line-height:1.5;padding:10px 0"><b>'+titles[k]+'</b> · '+items.length+'</summary>'+
      items.map(([t,r])=>'<p style="white-space:pre-line;overflow-wrap:anywhere">'+logHTML(t)+(r.count>1?' <b>×'+r.count+'</b>':'')+'</p>').join('')+'</details>';
  }).join('');
}
/* called after the Life tab has drawn its log */
function bdApply(m){if(!S||!m||m.querySelector('.bd,.bd-full'))return;var ev=Array.prototype.slice.call(m.querySelectorAll('.ev')),bar=document.createElement('div');bar.className='journal-links bd-l';
  var alive=S.alive&&!BD.full;
  bar.innerHTML='<button data-bd="j|active">Active quests</button><button data-bd="j|available">Available quests</button>'+(S.alive?'<button data-bd="full">'+(BD.full?'This year':'My whole life')+'</button>':'')+(window.EPISODE&&EPISODE.state().log.length?'<button data-bd="ep|album">🎬 My episodes</button>':'');
  if(!alive){bar.classList.add('bd-full');m.prepend(bar);m.scrollTop=m.scrollHeight;}
  else{var reports=bdReports();ev.forEach(e=>e.remove());
    var top=document.createElement('div');top.innerHTML=bdHTML()+reports;
    while(top.lastChild)m.prepend(top.lastChild);m.appendChild(bar);m.scrollTop=0;}
  Array.prototype.forEach.call(m.querySelectorAll('[data-bd]'),function(b){b.onclick=function(){bdGo(b.getAttribute('data-bd'));if(!modalOn&&typeof nextModal==='function')nextModal();};});}
window.BOARD={cards:bdCards,free:bdFree,html:bdHTML,go:bdGo};

function bdCmd(p){try{var r=window.FRONTLINE&&FRONTLINE.roster(p.war.k,p.v);return r&&r.us.cmd?'👑 '+(r.us.cmd.me?'You command':r.us.cmd.n+' commands')+' · ':'';}catch(e){if(window.SL_DEBUG)throw e;return '';}}
