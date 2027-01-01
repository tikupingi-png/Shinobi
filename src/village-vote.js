// The council owns membership. Only a snapshot of the current ballot lives here.
var Vote=window.Vote=(function(){
  const IT='char_itachi_uchiha';
  const pledge=()=>S.ledger?.flags?.['crow.support'];
  function state(){return VLEAD.ensureState(S).succ;}
  function snapshot(t){
    const council=cvEnsure(), old=t.old||{};
    const eligible=NPCSIM.candidates(S.village,'kage',{year:t.y});
    for(const p of eligible){
      if(p.id===IT||['anbu_cmdr','jonin_cmdr'].includes(p.post))t.cands.push({id:p.id,n:p.name,t:t.K,v:0});
    }
    const seen=new Set([old.id,old.n].filter(Boolean));
    t.cands=t.cands.filter(c=>{
      if(c.id===IT&&!eligible.some(p=>p.id===IT))return false;
      if(seen.has(c.n)||c.id&&seen.has(c.id))return false;
      if(c.id&&!c.me&&(whDead(c,t.y)||hxAway(c.id,t.y)||VLEAD.isDisplacedCanonKage(c.id,S.village,t.y)))return false;
      seen.add(c.n);if(c.id)seen.add(c.id);
      return true;
    });
    t.crow=t.cands.some(c=>c.id===IT);
    if(!t.cands.length)t.cands.push({id:null,n:p4npc(S),t:t.K,v:0});
    t.members=council.m.filter(m=>m.role!=='kage'&&m.n!==old.n&&(!m.cid||
      (m.cid!==old.id&&!whDead({id:m.cid},t.y)&&!hxAway(m.cid,t.y)))).map(m=>{
        const famous=CHAR[m.cid]?.tier==='S';
        return {name:m.n,role:cvRoleName(m),w:P4_W[m.role]+(famous?1:0),legend:famous,
          clan:m.cl,f:m.f,op:m.op,roll:t.cands.map(()=>ri(0,35)),trust:ri(0,35)};
      });
    const nominee=NPCSIM.candidates(S.village,'intel_head',{year:t.y}).find(p=>!p.post&&p.id!==old.id);
    if(nominee)t.offer={id:nominee.id,n:nominee.name};
  }
  function begin(t){
    const u=state();if(u.open&&u.ballot)return;
    snapshot(t);
    Object.assign(u,{open:1,done:0,y:t.y,why:t.verb==='died'?'death':t.verb==='stepped down'?'retired':'removed',
      ballot:t,camp:0,back:null,deals:[],declined:0});
    if(window.SL_VOTE_MANUAL)return;
    if(HEADLESS||window.SL_AUTO||!S.alive)return finish(null);
    save();open();
  }
  function finish(pick){
    const u=state(),t=u.ballot;
    if(!u.open||!t||t.done)return;
    u.back=pick&&(pick.id||pick.n);
    p4resolve(t,pick);
    if(t.offer&&u.deals.includes('post')&&S.rank==='kage'){
      const key='succession:'+S.village+':'+t.y+':'+S.pol.succ;
      WLEDGER.promise(key,t.offer.id,'Appoint '+t.offer.n+' to lead Intelligence.',S);
      const kept=NPCSIM.appoint(S.village,'intel_head',t.offer.id);
      WLEDGER.settlePromise(key,!!kept,S);
      if(!kept)p4fx({v:-8});
      log(kept?t.offer.n+' takes command of Intelligence.':'The appointment fell through. Village standing −8.',kept?'good':'bad');
    }
    if(!HEADLESS){save();p4rerender();}
  }
  function view(){
    const u=state(),t=u.ballot;
    if(!u.open||!t)return null;
    const choices=[];
    function action(text,fn){
      choices.push({text,fn:()=>{
        if(state().ballot!==t||t.done)return;
        fn();
        if(u.open&&!window.SL_VOTE_MANUAL){save();open();}
      }});
    }
    if(!t.stand&&!u.declined&&S.alive&&!t.old.player&&p4canKage(S).ok&&t.y>=(S.pol.noOffer??-Infinity)){
      action('Stand as candidate',()=>{t.stand=true;t.cands.push({me:1,id:'me',n:S.name,t:t.K,v:0});});
      action('Do not stand · hear the candidates',()=>{u.declined=1;});
    }else{
      if(t.stand){
        const it=t.cands.find(c=>c.id===IT);
        if(it){
          action('Withdraw and endorse Itachi',()=>{
            t.cands=t.cands.filter(c=>!c.me);
            t.stand=false;u.declined=1;t.yielded=true;
            finish(it);
          });
          if(!t.appeal)action('Ask Itachi to withdraw and endorse you',()=>{
            if(pledge()==='back'||u.deals.length||Letters.bond(IT)<70||FamilyLife.refuses(IT)){
              t.appeal=pledge()==='back'?'“You said you’d back me. I’m staying in.”':u.deals.length?'“You’ve already sold part of the office.”':'“I trust my record. Let the council compare us.”';
              return;
            }
            const i=t.cands.indexOf(it);
            t.cands.splice(i,1);t.members.forEach(m=>m.roll.splice(i,1));
            t.endorsed=true;t.appeal='“You have my support. Leave the appointments open.”';
          });
        }
        if(!u.camp){
          action('Speak to the council · appeal to undecided voters',()=>{u.camp=1;});
          if(S.ryo>=3000)action('Fund village repairs · 3,000 ryō',()=>{S.ryo-=3000;p4fx({v:3});u.camp=2;});
        }
        if(!u.deals.length){
          const ally=t.members.find(m=>m.clan===S.clan&&m.clan!=='clanless');
          if(ally&&S.clanStanding>=50)action('Call in clan support · −10 clan standing',()=>{p4fx({c:-10});u.deals.push('clan');});
          const f=t.members[0]?.f;
          if(f&&!S.cv.owe)action('Owe the '+CV_FAC[f][1]+' a council vote',()=>{S.cv.owe=f;u.f=f;u.deals.push('favour');});
          if(t.offer)action('Promise Intelligence to '+t.offer.n+' if elected · replace its head',()=>u.deals.push('post'));
        }
      }
      // what the clans owe you: as many as you like, each of them once
      if(t.stand||p4playerWeight(S))[...new Set(t.members.map(m=>m.clan))].forEach(k=>{
        const i=S.af&&AFFAIR.on()?S.af.fav.findIndex(f=>f.c===k):-1;
        if(i>=0&&S.af.vt[k]!==curYear())action('🎗️ Call in what the '+cname(k)+' owe you · they vote as you do',()=>AFFAIR.call(i,'vote'));
      });
      if(p4playerWeight(S))t.cands.forEach(c=>action(c.me?'Vote for yourself':'Vote for '+c.n,()=>finish(c)));
      action('Let the council decide',()=>finish(null));
    }
    return {title:'Jōnin council succession',tag:'Year '+t.y+' · '+t.K,
      text:t.old.n+' '+t.verb+'. Candidates: '+t.cands.map(c=>c.n).join(', ')+'. Your vote carries '+p4playerWeight(S)+'.'+
        (t.appeal?' Itachi: '+t.appeal:t.crow?' Itachi campaigns on his record in command.':'')+
        (u.camp?' Campaign: '+(u.camp===1?'speech':'repairs')+'.':'')+(u.deals.length?' Deal: '+u.deals[0]+'.':''),
      html:'<style>#mbox:has([data-succession-view]) .btn{min-height:44px;white-space:normal;overflow-wrap:anywhere}</style><div data-succession-view>'+stands(t,u)+'</div>',choices};
  }
  function open(){const m=view();if(m)queueModal(m);}
  // who stands where, and why: shown before you decide
  function stands(t,u){
    const me=t.cands.find(c=>c.me)||null,L=(t.members||[]).filter(m=>m.clan&&m.clan!=='clanless'&&CLAN[m.clan]);
    if(!L.length)return '';
    return '<div class="card" style="margin-top:10px"><b>Where the clans stand</b>'+L.map(m=>{
      const x=choice(t,m,me,u);
      return '<p style="margin:6px 0;overflow-wrap:anywhere">'+esc(cname(m.clan))+' · '+esc(m.name)+' → <b>'+esc(x.winner.me?'you':x.winner.n)+'</b> <small class="muted">'+esc(x.reason)+'</small></p>';
    }).join('')+'</div>';
  }
  // one member, one choice. Nothing is rolled here: the leanings were drawn when the seat fell free
  function choice(t,m,pick,u){
    const deals=u?u.deals:[];
    let best=-Infinity,winner,reason,grudge=false;
      t.cands.forEach((c,i)=>{
        const same=m.clan&&m.clan!=='clanless'&&m.clan===(c.me?S.clan:CHAR[c.id]?.clan);
        let score=(m.roll[i]||0)+(c.canon?(t.crow||t.stand||pick&&!pick.canon?15:45):0);
        let why=c.canon?'continuity':'service record';
        if(c.id===IT){score+=18;why='ANBU command record';}
        if(same){score+=7;why='clan ties';}
        if(c.me){
          score=m.trust+(m.op-50)*.3+(S.villageStanding-80)*.35+(S.rep-80)*.15+(p4lead(S)?4:0)+(same?7:0)+(window.KP?.voteMod?.(S)||0)*100;
          why='standing';
          if(t.endorsed&&!deals.length){score+=12;why='Itachi’s endorsement';}
          if(u&&u.camp){score+=u.camp===1?8:12;why=u.camp===1?'speech':'repairs';}
          if((same&&deals.includes('clan'))||(deals.includes('favour')&&m.f===u.f)||(deals.includes('post')&&m.f==='hawk')){score+=35;why='deal';}
          const l=AFFAIR.lean(m.clan,pick&&!pick.me?2:1);if(l){score+=l.n;if(l.n>=8)why=l.why;grudge=l.n<=-8;}
        }else{
          if(c===pick){score+=8;why='your backing';const l=AFFAIR.lean(m.clan);if(l){score+=l.n;why=l.why;}}
          if(!same&&AFFAIR.allies(m.clan,CHAR[c.id]?.clan)){score+=7;if(why==='service record')why='allied clans';}
        }
        if(score>best){best=score;winner=c;reason=why;}
      });
    if(grudge&&!winner.me)reason='an old grudge against you';
    return {winner,reason};
  }
  function tally(t,pick){
    const u=state();
    if(!t.members)snapshot(t);
    const rows=t.rows=[];
    function add(name,w,c,why){c.v+=w;rows.push(name+' · '+w+' → '+c.n+' · '+why);}
    for(const c of t.cands)if(c.v)rows.push('Nomination · '+c.v+' → '+c.n);
    const active=u.ballot===t, deals=active?u.deals:[];
    if(t.crow&&active&&S.alive&&!WLEDGER.isDead(IT,t.y)){
      const backing=pick?.id===IT;
      const d=backing?(t.yielded?9:5):pledge()==='back'?-12:t.endorsed&&deals.length?-8:t.stand&&u.camp===2?3:0;
      if(d){
        Letters.change(IT,d,backing?'You backed my candidacy.':d<0?'I remember what you promised before the vote.':'You paid for the village repairs.');
        rows.push('Itachi · bond '+(d>0?'+':'')+d);
      }
    }
    for(const m of t.members){
      const x=choice(t,m,pick,active?u:null);
      add(m.name,m.w,x.winner,m.role+(m.legend?' + legend':'')+' · '+x.reason);
    }
    if(pick&&S.alive&&p4playerWeight(S)&&t.cands.includes(pick))add('You',p4playerWeight(S),pick,'ballot');
    u.rows=rows;u.result=p4tallyText(t.cands);u.y=t.y;u.open=0;u.done=1;delete u.ballot;
  }
  function details(t){
    return '<details data-succession-view><summary style="line-height:44px">How the council voted</summary>'+
      (t.rows||[]).map(r=>'<p style="overflow-wrap:anywhere">'+esc(r)+'</p>').join('')+'</details>';
  }
  function panel(s){
    const u=s.vlead?.succ;
    if(u?.open&&u.ballot)return '<button class="btn" data-vlead-act="ballot">Resume council vote</button>';
    return u?.result?'<div class="card" data-succession-view><b>Jōnin council succession · '+u.y+'</b><p>'+esc(u.result)+'</p>'+details(u)+'</div>':'';
  }
  VLEAD.registerAction('ballot',open);
  for(const tab of ['overview','succession'])VLEAD.registerSection(tab,'ballot',{render:panel});
  return {begin,view,open,tally,details};
})();
