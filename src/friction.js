/* ---------- Friction: not everybody likes everybody ----------
   How a book character stands to THIS player (chemistry), what a wrong word costs, when they have had enough
   (the break), and what comes after it: an attempt to mend it, or an ending as rivals.
   The words are in quests/story-*.json under `friction`; quests.js asks here at six places. */
(function(){
  const LIMIT={slow:32,normal:40,quick:48,never:30},GAIN={slow:.6,normal:1,quick:1.25,never:.3},HURT={slow:1.25,normal:1,quick:.85,never:1.25};
  const books={}; // key -> {fr, name, id, rules}
  const Q=()=>window._QUESTS_API;
  const year=s=>curYear(s);
  function register(b){if(b?.friction)books[b.key]={key:b.key,fr:b.friction,name:b.name,id:b.actorId,rules:b.rules,village:b.village};}
  const book=k=>books[k];
  const blank=()=>({strain:0,heard:0,flat:0,hurt:0,said:{},tries:0});
  const peek=(k,s)=>s?.quests?.friction?.[k]||blank();
  const state=(k,s)=>((s.quests.friction??={})[k]??=blank());
  /* A small fixed personal part per life. Lives without a seed (older saves, tests) have none: 0.5 means nothing special. */
  function luck(s,key,salt){
    const seed=s.quests?.chem;if(seed==null)return .5;
    let h=2166136261;for(const c of seed+'|'+key+'|'+salt){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}
    h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;h=Math.imul(h,3266489909);h^=h>>>16;
    return (h>>>0)/4294967296;
  }
  /* ---- what this person can know about you ---- */
  const LOVED=/^(family|friend|best_friend|spouse|lover|brother|sister|sibling|father|mother|parent|son|daughter|child|cousin|student|teacher|sensei|mentor|teammate|team|partner|love|wife|husband)/;
  function loved(id){const c=typeof CHAR!=='undefined'&&CHAR[id],own=Object.values(books).find(b=>b.id===id)?.fr.loved||[];return [...new Set([...(c?.rels||[]).filter(r=>LOVED.test(String(r.type).toLowerCase())).map(r=>r.t),...own])];}
  function slain(id,s){ // somebody they loved, dead by your hand
    const by=k=>s.killed?.[k]!=null||s.ledger?.deaths?.[k]?.killer==='player';
    return loved(id).find(by)||null;
  }
  function facts(k,s){
    const b=books[k],n=Q().actorInfo(b.id,s),t=new Set([s.clan,s.village]),c=peek(k,s);
    const add=(x,yes)=>{if(yes)t.add(x);};
    const age=s.age||0,his=n.age??age,L=s.ledger||{};
    const away=s.village!==b.rules.home,rogue=!!((s.rogue&&(s.rogue===true||s.rogue.on||s.rogue.active))||s.flags?.rogue||s.rank==='missing'||s.village==='rogue');
    add('foreign',away);add('rogue',rogue);add('kage',s.rank==='kage');add('officer',(RANK_IDX[s.rank]??0)>=4);add('anbu',!!s.anbu||s.rank==='anbu');
    add('war',away&&s===S&&typeof wtWars==='function'&&wtWars().some(w=>w.fronts?.includes(b.rules.home)&&w.fronts?.includes(s.village)));
    add('child',age<11);add('younger',age<=his-6);add('older',age>=his+6);add('peer',Math.abs(age-his)<=3);
    add('kin',n.family||s.partner?.charId===b.id&&s.partner.alive!==false);add('team',n.teammate||n.classmate);
    add('killer',Object.keys(s.killed||{}).length>=3);add('blood',!!slain(b.id,s));
    add('admired',(s.rep||0)>=60);add('shady',(s.rep||0)<0);add('head',!!s.posts?.includes?.('clan_head'));
    add('prodigy',age<=15&&(RANK_IDX[s.rank]??0)>=4||age<=11&&RANK_IDX[s.rank]===3);
    const pr=Object.values(L.promises||{});add('oathbreaker',pr.some(p=>p?.state==='broken'));add('trueword',pr.filter(p=>p?.state==='kept').length>1&&!pr.some(p=>p?.state==='broken'));
    // whom they talk to: somebody close to them has broken with you, or stands by you
    const near=new Set([...loved(b.id),...Object.values(b.rules.cast||{})]);
    add('warned',!!warner(k,s,near));
    add('vouched',[...near].some(id=>{const m=s.npc?.[id];return m?.met&&(m.rel||0)>=60;}));
    const all=c.heard+c.flat+c.hurt;add('heard',all>=8&&c.heard/all>=.66);add('deaf',all>=8&&c.heard/all<=.25);
    return t;
  }
  function warner(k,s,near=new Set([...loved(books[k].id),...Object.values(books[k].rules.cast||{})])){
    const o=Object.keys(books).find(o=>o!==k&&near.has(books[o].id)&&peek(o,s).broken&&peek(o,s).broken.cause!=='never'&&!peek(o,s).mended);return o?books[o].name:'';
  }
  /* What counts with everybody, on top of what the book itself says about its hero. */
  const COMMON=[
    {if:'blood',by:-4,never:.3,say:(k,s)=>books[k].name+' knows whose blood is on your hands. Somebody told it with a name and a date.'},
    {if:'warned',by:-2,never:.04,say:(k,s)=>warner(k,s)+' has broken with you, and people talk. '+books[k].name+' has heard one side of it, and it wasn’t yours.'},
    {if:'vouched&!blood&!warned',by:1}];
  const holds=(expr,t)=>!expr||expr.split('|').some(g=>g.split('&').every(k=>k[0]==='!'?!t.has(k.slice(1)):t.has(k)));
  function of(k,s){
    const b=books[k];if(!b||!s?.quests)return {pace:'normal',line:''};
    const t=facts(k,s),c=peek(k,s),f=b.fr,kin=t.has('kin');
    const hits=[...COMMON,...(f.traits||[])].filter(r=>holds(r.if,t));
    const own=luck(s,k,'warm'),seeded=s.quests.chem!=null;
    let score=hits.reduce((a,r)=>a+(r.by||0),0)+(own<.18?-1.5:own>.82?1.5:0)+(kin?1.5:t.has('team')?.5:0)+(t.has('heard')?1:0)-(t.has('deaf')?1:0);
    const odds=Math.min(.5,Math.max(.04,f.never+hits.reduce((a,r)=>a+(r.never||0),0))*(t.has('team')?.6:1));
    const never=!kin&&!c.mended&&(c.never??(seeded&&luck(s,k,'never')<odds));
    const pace=never?'never':score<=-1.5?'slow':score>=1.5?'quick':'normal';
    const top=hits.filter(r=>r.say&&(pace==='quick'?r.by>0:r.by<0)).sort((a,b)=>Math.abs(b.by)-Math.abs(a.by))[0];
    const said=top&&(typeof top.say==='function'?top.say(k,s):top.say);
    let line='';
    if(c.mended)line=f.line.mended;
    else if(pace==='never')line=((said?said+' ':'')+f.line.never).trim();
    else if(pace!=='normal')line=said||(pace==='slow'&&t.has('deaf')?f.line.deaf:'')||f.line[pace];
    return {pace,line,never,odds,score,family:kin,facts:t};
  }
  /* ---- during a chapter ---- */
  function limit(k,s,o=of(k,s)){return LIMIT[o.pace]+(o.family?24:0)+(o.facts?.has('team')?6:0);}
  function gain(d,s,ch,raw){
    if(!books[d.arcId]||d.friction||!raw)return raw;
    const o=of(d.arcId,s),c=state(d.arcId,s);
    if(raw<0){
      const cost=Math.max(1,Math.round(-raw*HURT[o.pace]*(o.family?.8:1)));
      c.strain+=cost;c.fresh=true;
      if(raw<=-6)(c.log??=[]).push({k:ch.keep?.[0]||'',step:d.step,y:year(s)});
      for(const id of ch.tell||[]){
        const n=s.npc?.[id];if(!n?.met||n.dead||n.alive===false)continue;
        window.WLEDGER?.relate(id,{friendship:-4,trust:-4},'Heard from '+d.storyName+' what you did',s);
      }
      return -cost;
    }
    const up=Math.max(1,Math.round(raw*GAIN[o.pace]));
    return o.never?Math.max(0,Math.min(up,30-Q().actorInfo(d.storyActor,s).bond)):up;
  }
  function spoke(d,s,ch,scene){ // whether you hear each other
    if(!books[d.arcId]||d.friction||!ch.bond)return;
    const c=state(d.arcId,s),best=Math.max(...(scene?.choices||[ch]).map(x=>x.bond||0));
    if((scene?.choices||[]).length<2)return;
    c[ch.bond<=-6?'hurt':ch.bond===best?'heard':'flat']++;
  }
  function opening(d,s,x){ // said once, when a chapter opens: what they have not forgotten, or how they look at you
    const b=books[d.arcId];if(!b||d.friction||!x.has('present'))return '';
    const c=state(d.arcId,s),f=b.fr,out=[];
    const e=(f.echo||[]).find(([k,from,,when])=>x.has(k)&&x.has(when)&&!c.said[k]&&d.step>=from&&!(c.log||[]).some(l=>l.k===k&&l.step===d.step));
    if(e){c.said[e[0]]=d.step;out.push(e[2]);}
    else{
      const o=of(d.arcId,s),t=o.pace==='quick'?f.warm:o.pace==='normal'?null:f.cool,hit=t?.[d.step];
      if(hit)out.push(hit);
    }
    return out.map(x.render).join('\n\n');
  }
  function doors(d,s,x,sceneId){return (books[d.arcId]?.fr.doors||[]).filter(r=>r.step===d.step&&r.scene===sceneId&&!d.friction&&x.has(r.if));}
  /* ---- the break ---- */
  function after(d,s,ch,present){
    const b=books[d.arcId];if(!b)return;
    const c=state(d.arcId,s),y=year(s);
    if(d.friction==='break'){
      const cause=c.due?.cause||'sore';delete c.due;c.broken={y,cause,step:c.at||0,how:ch.id};settle(d.arcId,s,cause);return;
    }
    if(d.friction==='mend'){
      if(ch.mend){c.mended=y;delete c.broken;delete c.never;c.strain=Math.round(LIMIT.normal/3);c.never=false;lift(b.id,s,30);}
      else{c.tries++;c.broken.next=y+2;if(c.tries<(b.fr.mend.tries||1))delete s.quests.resolved[d.id];}
      return;
    }
    if(d.friction==='rival'){c.rival=y;return;}
    const o=of(d.arcId,s);
    if(c.never==null)c.never=!!o.never;
    c.at=d.step;
    if(c.fresh)delete c.fresh;else c.strain=Math.max(0,c.strain-4);
    if(!present||c.due||c.broken)return;
    const bond=Q().actorInfo(b.id,s).bond;
    const cause=o.facts.has('blood')?'blood':ch.breaks&&!o.family?'breaks':c.strain>=limit(d.arcId,s,o)?'sore':bond<=-25&&s.village===b.rules.home?'sore':o.never&&d.step>=(b.fr.at||4)?'never':'';
    if(cause)c.due={cause,y};
  }
  function lift(id,s,to){const b=Q().actorInfo(id,s).bond;if(b<to)window.WLEDGER?.relate(id,{friendship:to-b,trust:8},'You made up',s);for(const f of s.family||[])if(f.charId===id&&f.alive!==false)f.rel=Math.max(f.rel||0,to);}
  function settle(k,s,cause){ // events read the bond: whoever broke with you will not come running any more
    const b=books[k],n=Q().actorInfo(b.id,s),to=n.family?15:cause==='blood'?-40:cause==='never'?12:4;
    if(n.bond>to)window.WLEDGER?.relate(b.id,{friendship:to-n.bond,trust:-40,resentment:cause==='never'?4:20},'It’s over between you',s);
    for(const f of s.family||[])if(f.charId===b.id&&f.alive!==false)f.rel=Math.min(f.rel||0,to);
    const rec=s.npc?.[n.key];if(rec&&!n.family&&s.partner?.charId!==b.id)rec.st=cause==='blood'?'enemy':'rival';
    for(const id of new Set(Object.values(b.rules.cast||{}))){const m=s.npc?.[id];if(m?.met&&!m.dead&&m.alive!==false&&cause!=='never')window.WLEDGER?.relate(id,{friendship:-3},'Heard that '+b.name+' has broken with you',s);}
  }
  function mendable(k,s){const c=peek(k,s),b=books[k];return !!(c.broken&&b.fr.mend&&!['never','blood'].includes(c.broken.cause)&&c.tries<(b.fr.mend.tries||1));}
  /* Why one of the extra scenes is not open. '' means that it is. */
  function sceneLock(d,s){
    const k=d.arcId,c=peek(k,s),b=books[k],y=year(s);
    if(!b)return 'Unavailable.';
    if(d.friction==='break')return c.due?'':'There is nothing to settle.';
    if(!c.broken)return 'You are on speaking terms.';
    if(d.friction==='mend'){
      if(!mendable(k,s))return 'It can’t be mended.';
      const at=c.broken.next||c.broken.y+(b.fr.mend.after||1);
      return y<at?'Too soon. Give it time, at least until year '+at+'.':'';
    }
    if(mendable(k,s))return 'It isn’t settled yet.';
    return y<=c.broken.y?'Too soon.':'';
  }
  /* Why the chapters of the book are shut. */
  function lock(d,s){
    if(d.friction||!books[d.arcId])return '';
    const c=peek(d.arcId,s),b=books[d.arcId];
    if(c.due)return b.name+' wants a word with you. Read “'+b.fr.break.title+'” first.';
    if(c.broken)return reason(d.arcId,s);
    return '';
  }
  const gone=(b,s)=>!!(Q().actorInfo(b.id,s).dead||['missing','dead'].includes(window.WLEDGER?.actorStatus(b.id,s,year(s))?.state));
  function reason(k,s){
    const c=peek(k,s),b=books[k],f=b.fr;if(!c.broken)return '';
    const why=c.broken.cause==='blood'?b.name+' knows whose blood is on your hands. There’s nothing left to say.':c.broken.cause==='never'?f.gone.never:f.gone.sore;
    const dead=gone(b,s);
    return 'Broken off in year '+c.broken.y+'. '+why+(c.rival||dead?'':mendable(k,s)?' Perhaps it can be mended, in time.':b.fr.rival&&c.broken.cause!=='blood'?' You’ll run into each other again.':'');
  }
  const broken=(k,s)=>!!peek(k,s).broken,due=(k,s)=>!!peek(k,s).due,mended=(k,s)=>!!peek(k,s).mended;
  function tidy(s){ // a last word that nobody can say any more
    if(!s?.quests?.friction)return;
    for(const k of Object.keys(s.quests.friction)){
      const c=s.quests.friction[k],b=books[k];if(!b)continue;
      if(c.due&&gone(b,s)){c.broken={y:year(s),cause:c.due.cause,step:c.at||0,how:'unsaid'};delete c.due;for(const x of ['break','mend','rival'])delete s.quests.active['AFT-FRI-'+k.slice(6)+'-'+x];}
    }
  }
  function scenes(b){ // the extra scenes of a book, as written chapters without a number
    const f=b.friction;if(!f)return [];
    return ['break','mend','rival'].filter(k=>f[k]).map(k=>({id:'AFT-FRI-'+b.key.slice(6)+'-'+k,arcId:b.key,category:'character_arc',friction:k,
      title:b.name+' · '+f[k].title,storyName:b.name,storyActor:b.actorId,portrait:b.actorId,landmark:f[k].landmark,premise:f[k].premise,
      historyV2:true,minAge:6,written:b.rules,scenes:f[k].scenes}));
  }
  if(typeof newLife==='function'){
    const make=newLife;
    newLife=function(){const r=make.apply(this,arguments);if(S?.quests&&!HEADLESS)S.quests.chem??=Math.floor(Math.random()*1e9);return r;};
  }
  window.FRICTION={register,book,books,of,facts,state,peek,limit,gain,spoke,opening,doors,after,sceneLock,lock,reason,broken,due,mended,mendable,tidy,scenes,luck,slain};
})();
