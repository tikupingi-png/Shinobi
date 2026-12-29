// The player keeps the correspondence. The ledger owns careers that outlive the reader.
var Letters=window.Letters=(function(){
  const IT='char_itachi_uchiha';
  const flags=()=>S.ledger?.flags||{};
  const box=()=>S.letters??={pending:[],history:[],asked:{},plans:{},seq:0};
  const decision=()=>flags()['crow.anbu']||null;
  const kin=()=>[...(S.family||[]),...(S.kids||[]),S.partner].filter(Boolean);
  const family=id=>kin().find(f=>Growth.key(f)===id);
  function bond(id){
    const r=WLEDGER.relation(id);
    return Math.max(r.friendship,r.trust,family(id)?.rel||0,S.npc?.[id]?.rel||0);
  }
  function change(id,d,reason){
    WLEDGER.relate(id,{trust:d,friendship:d},reason);
    const f=family(id);
    if(f)f.rel=clamp((f.rel||0)+d,0,100);
  }
  function reachable(id){
    if(!id||id===S.canonId||!S.alive||!WLEDGER.actorStatus(id,S).available)return false;
    const f=family(id),y=curYear();
    if(f&&(f.dead||f.alive===false||f.missing||f.captive||f.injured||f.exiled||f.defected))return false;
    if(id===IT&&(y<67||y>=70&&uchihaHome(id,y)!==true||flags()['massacre.in_hiding']))return false;
    if(TL[id]&&(hxAway(id,y)||spExiled(id)))return false;
    return !NPCSIM.who(id)||NPCSIM.can(id,y).ok;
  }
  const questions={
    mask:['A mask without a name','The captain slid a mask across the bench. He asked which hand I write with. They keep a sample in case a letter turns up later. Should I take the post?',
      'Join. Someone inside has to see the orders.','Refuse. Danzō can bury a witness.','Decide without me. I’ll hear you out.'],
    patrol:['The return path','The patrol came back one short. They want a volunteer to trace the last mile before the rain. Would you go?',
      'Take the trail while the tracks are fresh.','Train a second tracker first.','You know that ground better than I do.'],
    teacher:['An empty place','A new recruit keeps turning up at my gate before dawn, asking me to teach. I could give up my own practice for a season.',
      'Teach. Let them see how often you miss.','Keep the dawn hours for yourself.','Ask the recruit what they need.'],
    command:['At the head of the file','The squad wants me up front for the next crossing. Last time I called a halt, two of them kept moving. Should I lead?',
      'Take point and make them repeat the signals.','Drill together before taking command.','Talk it over with them first.'],
    witness:['A second account','The patrol report leaves out the retreat. A scout asked me to put my own name beside theirs. If I do, we’ll both be questioned.',
      'Stand with the scout.','Take the account to a trusted captain in private.','I’ll stand by your decision.'],
    home:['Two places at supper','We haven’t eaten together in a year. I can leave the training ground early this winter if someone else takes the last watch.',
      'Come home. I’ll wait up.','Keep training. We’ll find another night.','What do you want to do?']
  };
  const FAMILY=['home','teacher','patrol','witness','command'],OTHERS=['patrol','command','teacher','witness'];
  const outcomes={
    patrol:['I found the pack caught under a root. We’ll search downstream.','I’ve got someone learning the prints now. We’ll go in pairs.'],
    teacher:['They came back the next morning. I had to get up earlier.','I kept the hour. We’ll meet after drills.'],
    command:['I took point. This time they stopped at my hand.','We’re still working on the halt. Someone else can lead.'],
    witness:['They have both our names now.','The captain heard us separately. The scout kept the original.'],
    home:['Leave the bolt off. I’ll bring rice.','I took the watch. I’ll write again.']
  };
  // What this person has already written. Older saves only know how far they got in the list.
  function sent(id){
    const b=box();
    return b.sent?.[id]||(family(id)?FAMILY:OTHERS).slice(0,(b.plans[id]?.index??-1)+1);
  }
  // Two people never write the same letter within a few years, and nobody writes one twice.
  function next(id){
    const b=box(),y=curYear(),busy=k=>b.pending.some(m=>m.kind===k)||b.recent?.[k]>y-5;
    return (family(id)?FAMILY:OTHERS).find(k=>!sent(id).includes(k)&&!busy(k));
  }
  function send(id,name,kind){
    const b=box(),y=curYear();
    if(b.pending.some(m=>m.id===id)||!reachable(id))return false;
    b.pending.push({id,name,kind,y,key:++b.seq});
    (b.sent??={})[id]=sent(id).concat(kind);
    (b.recent??={})[kind]=y;
    b.asked[id]=y;
    return true;
  }
  function offer(){
    if(decision()||Growth.read(IT).commandYear!=null)return false;
    return send(IT,'Itachi Uchiha','mask');
  }
  function barred(y){
    const f=flags();
    return !!(f['crow.suspended']||S.letters?.pending.some(m=>m.kind==='mask')||
      decision()==='decline'&&!['exposed','removed'].includes(f['crow.outcome'])||
      f['crow.joined']>y);
  }
  function service(id,y,base){
    if(id!==IT)return base;
    if(barred(y))return null;
    const start=flags()['crow.joined']??base?.[0];
    return start==null?base:[start,uchihaHome(id,y)?999:(base?.[1]??70)];
  }
  function year(){
    if(!S?.alive||S.age<5)return;
    const b=box(),y=curYear();
    b.pending=b.pending.filter(m=>!WLEDGER.isDead(m.id,y)&&!family(m.id)?.dead);
    if(y>=67&&y<=69&&(uchihaKin()||family(IT)||bond(IT)>=60))offer();
    if(decision()==='decline'&&!barred(y)&&!flags()['crow.joined']&&reachable(IT)){
      WLEDGER.setFlag('crow.joined',y);
      log('Itachi takes the mask now that Danzō is out of command.','info');
    }
    if(b.last===y||b.pending.filter(m=>reachable(m.id)).length>=4)return;
    const contacts=new Map();
    function add(x){
      const id=Growth.key(x);
      if(!id||id===IT||!x||x.gen||x.raw?.gen||x.dead||x.retired||x.alive===false||/^sq_/.test(id)||b.asked[id]>y-4)return;
      const p=NPCSIM.who(id),age=p?y-p.born:x.age;
      const name=x.name||x.n||CHAR[id]?.name||p?.name;
      if(name&&age>=10&&reachable(id))contacts.set(id,name);
    }
    kin().forEach(add);
    (S.team?.mates||[]).forEach(add);
    if(S.team?.sensei)add(S.team.sensei);
    for(const id of Object.keys(S.npc||{}))if(S.npc[id]?.met&&bond(id)>=60)add({...S.npc[id],id});
    for(const id of Object.keys(S.ledger?.folk||{}))if(bond(id)>=60)add({...S.ledger.folk[id],id});
    for(const [id,name] of [...contacts].sort(([a],[c])=>(b.asked[a]??-999)-(b.asked[c]??-999))){
      const kind=next(id);
      if(kind&&send(id,name,kind)){b.last=y;break;}
    }
  }
  function answer(key,a){
    const b=box(),m=b.pending.find(x=>x.key===key);
    if(!m||![0,1,2].includes(a)||!reachable(m.id))return false;
    const {id,kind}=m,y=curYear(),r=Growth.read(id);
    const broken=window.FamilyLife?.refuses(id)||Object.values(S.ledger?.promises||{}).some(p=>p.to===id&&p.state==='broken'&&!p.repaired);
    const trust=broken?0:bond(id),weight=trust>=60?3:trust>=30?2:1;
    const advice=a===2?0:a===0?weight:-weight;
    const cliff=flags()['cliff.danzo_caught'];
    const evidence=(+flags()['crow.evidence']||0)+(cliff?3:flags()['cliff.danzo_eye']?1:0);
    let yes,reply;
    if(kind==='mask'){
      if(decision())return false;
      yes=2+advice-evidence*2>0;
      WLEDGER.setFlag('crow.anbu',yes?'accept':'decline');
      if(yes)WLEDGER.setFlag('crow.joined',Math.max(68,y));
      reply=yes?'I’ll take the mask. I want to know who signs the orders before they reach our door.':
        cliff?'I sent it back. They arrested Danzō for what he did at the Naka. The men who followed him are still in the unit.':
        evidence?'I turned it down. If those records can disappear, so can the people who kept them.':'I sent it back. You know me well enough to know when I’m walking into a trap.';
    }else{
      const veteran=(r.missions+r.solo)>=4;
      const instinct=kind==='home'?1:kind==='teacher'?(r.levels>=2?1:-2):veteran?2:-2;
      yes=instinct+advice>0;
      const field=yes&&['command','patrol'].includes(kind),visit=yes&&kind==='home';
      b.plans[id]={year:y+1,field,xp:field?10:visit?0:yes?15:25,index:(b.plans[id]?.index??-1)+1};
      reply=outcomes[kind][yes?0:1]+' '+(field?'Next year · field duty and 10 bonus XP.':visit?'Family visit · +5 bond.':'Next year · '+b.plans[id].xp+' bonus XP.');
    }
    const agree=a===2||yes===(a===0);
    if(!agree)reply=(broken?'You gave me your word once. I remember what happened. ':kind==='mask'?(a===0?'I know why you want someone inside. ':'I read your warning twice. '):r.solo+r.missions>=4?'I’ve done enough patrols to make this call. ':'I’m still learning. ')+reply;
    change(id,(agree?2:0)+(kind==='home'&&yes?5:0),questions[kind][0]+' · '+questions[kind][a+2]);
    b.history.unshift({...m,answer:a,reply,year:y});
    b.history.length=Math.min(32,b.history.length);
    b.pending=b.pending.filter(x=>x!==m);
    return true;
  }
  function mail(){return (S?.letters?.pending||[]).filter(m=>reachable(m.id));}
  function notice(){
    const n=mail().length;
    return n?'<button class="btn" data-letters>✉ Private messages · '+n+'</button>':'';
  }
  function panel(){
    return notice()||(S.letters?.history.length?'<button class="btn" data-letters>✉ Read past letters</button>':'');
  }
  function open(){
    if(HEADLESS||document.getElementById('private-letters'))return;
    const d=document.createElement('dialog');
    d.id='private-letters';
    d.style.cssText='margin:auto;max-width:min(92vw,460px);width:100%;max-height:82dvh;overflow:auto;background:var(--card,#fff3db);color:var(--text,#302116);border:1px solid #aa8747;border-radius:12px;padding:14px;box-sizing:border-box;overflow-wrap:anywhere';
    function paint(){
      const history=box().history;
      d.innerHTML='<h3>Private letters</h3><button class="btn" data-close>Close · answer later</button>'+
        (history[0]?'<p><b>'+esc(history[0].name)+'</b> · Year '+history[0].year+'<br>'+esc(history[0].reply)+'</p>':'')+
        mail().map(m=>{
          const q=questions[m.kind];
          return '<section class="card"><b>'+esc(m.name)+' · Year '+m.y+'</b><h4>'+q[0]+'</h4><p>'+
            (m.kind==='mask'&&uchihaKin()==='itachiTwin'?'Two taps on the fold. Your twin’s signal. ':'')+q[1]+'</p>'+
            q.slice(2).map((text,i)=>'<button class="btn" style="min-height:44px;white-space:normal" data-letter="'+m.key+'" data-choice="'+i+'">'+text+'</button>').join('')+'</section>';
        }).join('')+history.map(m=>'<details><summary>'+esc(m.name)+' · '+questions[m.kind][0]+'</summary><p>'+questions[m.kind][1]+'</p><p>You · '+questions[m.kind][2+m.answer]+'</p><p>'+esc(m.reply)+'</p></details>').join('');
    }
    d.onclick=e=>{
      const b=e.target.closest('button');
      if(!b)return;
      if(b.hasAttribute('data-close'))return d.close();
      if(answer(+b.dataset.letter,+b.dataset.choice)){save();paint();d.scrollTop=0;}
    };
    d.onclose=()=>{
      d.remove();
      if(!$('modal').classList.contains('on'))render();
      else document.querySelectorAll('#mbox [data-letters]').forEach(button=>button.outerHTML=notice());
    };
    document.body.appendChild(d);paint();d.showModal();
  }
  if(!HEADLESS)document.addEventListener('click',e=>{if(e.target.closest?.('[data-letters]'))open();});
  return {year,offer,open,decision,service,barred,notice,panel,answer,bond,change};
})();
