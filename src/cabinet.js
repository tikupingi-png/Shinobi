/* Kage cabinet. Use the existing village treasury, war roster and council.
   An unopened cabinet never starts new events. */
var CABINET=(function(){
  function eligible(){return S&&S.alive&&S.rank==='kage'&&S.village&&S.village!=='village_none';}
  function state(){
    if(!eligible())return null;
    cvEnsure();p4ensure(S);
    var c=S.cabinet;
    if(!c||c.v!==S.village)c=S.cabinet={v:S.village,pressure:0,market:0,school:0,watch:0};
    if(c.y!==curYear()){c.y=curYear();c.orders=2;c.used={};}
    return c;
  }
  function show(title,text,choices){
    queueModal({title:title,tag:'Kage cabinet · '+vname(S.village),text:text,choices:choices});
  }
  function action(text,fn){
    const player=S,year=curYear(),v=S.village;let used=false;
    return {text:text,fn:function(){
      if(used||S!==player||!eligible()||S.village!==v||curYear()!==year)return;
      used=true;return fn();
    }};
  }
  function back(){return action('Back to cabinet',open);}
  function mood(c,n){c.pressure=clamp(c.pressure+n,0,100);}
  function spend(key,cost,delta,fn){
    var c=state();if(!c)return false;
    var t=cvTr();
    if(c.pending||c.used[key]||!c.orders||t.g<cost&&cost>0||key==='train'&&wdFree('chunin')<4||['watch','market','school'].includes(key)&&c[key]>=3){toast('Check your treasury and remaining orders. Each measure can be issued once a year.');return false;}
    c.used[key]=1;c.orders--;c.active=true;t.g-=cost;mood(c,delta);
    var msg=fn(c);log('🏯 '+msg,'info');save();p4refresh();return true;
  }
  function choice(key,label,cost,d,fn){
    return action(label+(cost?' · '+cost+' ryō':'')+(d?' · opposition '+(d>0?'+':'')+d:''),function(){spend(key,cost,d,fn);open();});
  }
  function seats(){
    var c=state();if(!c)return;
    var list=['elder1','elder2','anbu_cmdr','jonin_cmdr','intel_head','med_head'].map(function(id){
      var h=NPCSIM.holder(S.village,id);
      return action(NPCSIM.postName(id)+' · '+(h?h.name:'Vacant'),function(){p4appoint(id);});
    });
    list.push(action('Nominate successor · '+(c.heir?c.heir.n:'Open'),nominate),back());
    show('Council appointments','Each chair can change once per year. A nominee receives four extra votes when you step down. The council still decides.',list);
  }
  function nominate(){
    var c=state();if(!c)return;
    var names=p4people(S,[S.name],6,curYear()).filter(function(g){return !g.id||typeof hxAway!=='function'||!hxAway(g.id,curYear());});
    var list=names.map(function(g){return action(g.n,function(){
      c.heir={n:g.n,id:g.id};save();log('📜 You nominate '+g.n+' to succeed you.','info');open();
    });});
    if(c.heir)list.push(action('Withdraw nomination',function(){delete c.heir;save();open();}));
    show('Succession','Choose an eligible village shinobi to stand at the next handover.',list.concat([back()]));
  }
  var ask=p4askVote;
  p4askVote=function(T){
    var c=S&&S.cabinet,g=c&&c.heir;
    if(g&&c.v===S.village&&T.old&&T.old.player&&T.wh&&!T.cabVote){
      T.cabVote=1;delete c.heir;
      if(!g.id||(!whDead(g,T.y)&&!hxAway(g.id,T.y))){
        var x=T.cands.find(function(a){return a.n===g.n;});
        if(!x){x={id:g.id,n:g.n,t:whTitle(c.v,T.num),v:0};T.cands.push(x);}
        x.v+=P4_W.endorse;
        log('📜 Your nomination brings '+g.n+' four votes.','info');
      }else log('Your nominee is no longer available. The council opens the ballot.','info');
    }
    return ask.apply(this,arguments);
  };
  function works(){
    var c=state();if(!c)return;
    var l=[];
    [['market','Merchant arcade','1,400 ryō income'],['school','Training grounds','4 new genin'],['watch','Gate watch','5 less opposition']].forEach(function(p){
      var k=p[0],n=c[k];if(n>=3)return;
      l.push(choice(k,p[1]+' '+(n+1)+' · '+p[2]+' yearly',6000+3000*n,0,function(){c[k]++;return p[1]+' completed at level '+c[k]+'.';}));
    });
    l.push(choice('draft','Recruit 18 genin',3600,6,function(){wdEnsure().forces.genin+=18;return 'Eighteen recruits report to the academy.';}));
    if(wdFree('chunin')>=4)l.push(choice('train','Transfer 4 free chūnin into ANBU',5600,10,function(){var f=wdEnsure().forces;f.chunin-=4;f.anbu+=4;return 'Four chūnin receive masks.';}));
    l.push(choice('levy','Emergency levy · collect 8,000 ryō',0,28,function(){cvTr().g+=8000;return 'Shopkeepers shut their doors in protest at the levy.';}));
    l.push(choice('hearing','Hear grievances in public',1800,-20,function(){kpList(S).forEach(function(k){kpAdd(k,2,'Public hearings');});return 'Clan representatives return with signed settlements.';}),back());
    show('Public works · '+cvTr().g+' ryō','Permanent levels out of 3 · Arcade '+c.market+' · Grounds '+c.school+' · Watch '+c.watch+'. Each level adds its own yearly benefit. The full tax and budget ledger remains under village government.',l);
  }
  function summit(){
    var q=QUARREL.all(),w=wdEnsure(),l=[];
    Object.keys(q).forEach(function(v){
      if(q[v].s>=2&&SUMMIT.able(v))l.push(action('Convene the five Kage · '+vname(v),function(){if(!SUMMIT.call(v))toast('The summit requires a war action.');}));
    });
    SUMMIT.BIG.forEach(function(v){
      if(v===S.village||w.conq?.[v]||w.rel[v]==null||w.wars.some(function(x){return x.fronts[v]&&!x.fronts[v].done;}))return;
      l.push(action(vname(v)+' · relations '+w.rel[v],function(){
        var x=[choice('envoy','Fund a joint patrol · relations +12',3000,4,function(){w.rel[v]=Math.min(100,w.rel[v]+12);return vname(v)+' agrees to patrol the border together.';})];
        if(w.rel[v]>=15)x.push(choice('envoy','Request trade concessions · relations −10',0,0,function(){w.rel[v]-=10;cvTr().g+=3600;return 'The trade mission to '+vname(v)+' brings back 3,600 ryō.';}));
        show('Talks with '+vname(v),'One bilateral agreement per year. Trade concessions require relations of 15 or more.',x.concat([back()]));
      }));
    });
    show('Diplomatic table','Serious disputes unlock the five Kage summit. Other delegations can negotiate bilateral terms.',l.concat([back()]));
  }
  var gov={trade:'Merchant council · +900 ryō yearly',clans:'Clan assembly · −6 opposition yearly',military:'Military command · +6 genin yearly, +4 opposition'};
  function charter(){
    var c=state();if(!c||!vnIs(S))return;
    var l=Object.keys(gov).map(function(k){return action(gov[k],function(){
      if(c.charterYear===curYear()){toast('The charter was already signed this year.');return;}
      c.gov=k;c.active=true;c.charterYear=curYear();save();log('📜 '+gov[k],'info');open();
    });});
    l.push(action('Change the village crest',function(){show('Village crest','Choose a seal for your village.',Array.from('🌙🌊🦅🌋🌸🐉🌲☀').map(function(g){return action(g,function(){S.vf.g=g;vnRegister(S);save();open();});}).concat([back()]));}),back());
    show('Founding charter',S.vf.g+' '+vname(S.village)+' · '+(gov[c.gov]||'Choose your government')+'. One constitutional change per year.',l);
  }
  var found=vfFoundOwn;
  vfFoundOwn=function(){var ok=found.apply(this,arguments);if(ok&&eligible()&&vnIs(S))charter();return ok;};
  VF.foundOwn=vfFoundOwn;
  // A named officeholder responds to the actual village situation and remembers
  // whether the last petition was funded. Only chairing the meeting opens a docket.
  function petition(){
    const c=state();if(!c||c.pending)return;
    const w=wdEnsure(),t=cvTr();
    if(!c.request||c.request.y!==c.y){
      const urgent=w.wars.some(x=>Object.values(x.fronts||{}).some(f=>!f.done));
      const issue=c.pressure>=40||kpCounts(S).avg<35?'unity':urgent?'defense':t.g<12000?'budget':'clinic';
      const plans={
        unity:['elder1','Clan delegates are leaving the assembly.','Host a reconciliation meeting',1800,'Opposition −12 and all clans +3'],
        defense:['jonin_cmdr','The active front has left gaps in the village guard.','Train six reserve chūnin',2400,'Six chūnin join the reserve'],
        budget:['elder2','The treasury cannot cover a long emergency.','Open the market to traders',0,'Treasury +2,400 ryō'],
        clinic:['med_head','The clinic has a waiting list for field treatment.','Fund a second clinic shift',1600,'Village standing +5']
      };
      const [seat,line,offer,cost,reward]=plans[issue];
      const h=NPCSIM.holder(S.village,seat);
      c.request={y:c.y,issue,seat,line,offer,cost,reward,speaker:h?.name||NPCSIM.postName(seat)};
      save();
    }
    const p=c.request;
    if(p.decision){show('Council record',p.speaker+' · '+p.decision,[back()]);return;}
    const trusted=c.lastVote?.seat===p.seat&&c.lastVote?.accept;
    const choices=[];
    function decide(accept){
      if(state()!==c||c.request!==p||p.decision||c.pending)return;
      const ok=spend('petition',accept?p.cost:0,accept?(p.issue==='unity'?-12:trusted?-6:-3):6,function(){
        if(accept){
          if(p.issue==='defense')w.forces.chunin+=6;
          if(p.issue==='budget')t.g+=2400;
          if(p.issue==='clinic')S.villageStanding=clamp((S.villageStanding??50)+5,0,100);
          if(p.issue==='unity')kpList(S).forEach(id=>kpAdd(id,3,'Cabinet reconciliation'));
        }
        p.decision=accept?p.offer+' approved. '+p.reward+'.':'Petition declined. Opposition +6.';
        c.lastVote={seat:p.seat,accept,y:c.y};return p.speaker+' · '+p.decision;
      });
      if(ok||eligible())open();
    }
    if(c.orders>0&&!c.used.petition){
      if(t.g>=p.cost||!p.cost)choices.push(action(p.offer+' · '+p.cost+' ryō',()=>decide(true)));
      choices.push(action('Decline · opposition +6',()=>decide(false)));
    }
    show(p.speaker+' addresses the cabinet',p.line+' '+p.reward+'. '+(trusted?'The chair remembers your support. ':'')+
      'Approval reduces opposition by '+(p.issue==='unity'?12:trusted?6:3)+'. A decision costs one order. Treasury '+t.g+' ryō.',choices.concat([back()]));
  }
  function open(){
    var c=state();if(!c)return;
    if(c.pending)return crisis(c);
    var l=[action('Council petition'+(c.request?.y===c.y&&c.request.decision?' · decided':''),petition),action('Council, ANBU and succession',seats),action('Treasury, construction and recruitment',works),action('Summits and negotiations',summit)];
    if(vnIs(S))l.push(action('Charter and crest',charter));
    l.push({text:'Close'});
    show('🏯 Kage cabinet',cvTr().g+' ryō · '+c.orders+'/2 orders left this year · Opposition '+c.pressure+'/100. At 45, assassins may strike. At 75, dissidents rebel. Hear grievances to reduce unrest.',l);
  }
  function crisis(c){
    if(!eligible()||S.cabinet!==c||S.village!==c.v)return;
    const pending=c.pending||(c.pending={revolt:c.pressure>=75,y:curYear()});
    save();
    function current(){return eligible()&&S.cabinet===c&&c.v===S.village&&c.pending===pending;}
    var revolt=pending.revolt,t=revolt?'Rebels at the gate':'An assassin in the gallery';
    function resolve(win){
      if(!current())return;delete c.pending;
      c.pressure=win?15:42;
      if(!win){cvTr().g-=Math.min(5000,Math.max(0,cvTr().g));S.villageStanding=Math.max(0,(S.villageStanding??50)-15);}
      log(win?'Your guard secures the council hall.':'The council escapes. Your treasury is raided and standing falls by 15.',win?'good':'bad');save();
    }
    var l=[action(revolt?'Challenge the rebel leader':'Intercept the assassin',function(){
      if(!current())return;
      var e=genEnemy('A',{generic:1});e.name=revolt?'Dissident jōnin':'Masked assassin';
      fight({kind:'duel',rank:'A',title:t,enemy:e,noKS:true,lethal:false,onEnd:function(r){resolve(r==='win');}});
    })];
    if(revolt&&cvTr().g>=7500)l.push(action('Negotiate restitution · 7,500 ryō',function(){if(!current())return;if(cvTr().g<7500)return crisis(c);cvTr().g-=7500;resolve(true);}));
    if(!revolt&&wdFree('anbu')>=4&&NPCSIM.holder(S.village,'anbu_cmdr'))l.push(action('Send your ANBU commander · 4 free agents',function(){if(!current())return;if(wdFree('anbu')<4||!NPCSIM.holder(S.village,'anbu_cmdr'))return crisis(c);resolve(R()<0.8);}));
    l.push(action('Evacuate · lose standing and up to 5,000 ryō',function(){resolve(false);}));
    show(t,revolt?'The opposition has occupied the east gate. Its leader demands repayment before the gates reopen.':'A blade flashes above the public benches. The guard captain signals for orders.',l);
  }
  function year(){
    if(!eligible()||!S.cabinet||!S.cabinet.active||S.cabinet.v!==S.village)return;
    var c=state();if(c.paid===curYear())return;c.paid=curYear();
    var gold=c.market*1400+(c.gov==='trade'?900:0),n=c.school*4+(c.gov==='military'?6:0);
    cvTr().g+=gold;wdEnsure().forces.genin+=n;
    if(gold||n)log('🏯 Cabinet returns · '+gold+' ryō and '+n+' genin.','info');
    mood(c,(cvTr().tax==='high'?9:0)+(kpCounts(S).avg<30?8:0)-5*c.watch+(c.gov==='military'?4:c.gov==='clans'?-6:0));
    if(c.pending||c.pressure>=75||c.pressure>=45&&R()<0.4)crisis(c);
    save();
  }
  var succession=continueAs;
  continueAs=function(){
    var p=S,r=succession.apply(this,arguments);
    if(r&&S!==p&&p.cabinet&&p.cabinet.v===S.village){
      S.cabinet=JSON.parse(JSON.stringify(p.cabinet));
      delete S.cabinet.heir;delete S.cabinet.pending;delete S.cabinet.request;
      save();
    }
    return r;
  };
  famAPI.continueAs=continueAs;
  var previous=politicsYear;politicsYear=function(){var r=previous.apply(this,arguments);year();return r;};
  var screen=p4screenHTML;
  p4screenHTML=function(){
    var h=screen.apply(this,arguments);
    return eligible()?h.replace('<div class="p4-body">','$&<button type="button" class="btn" id="cab-open">🏯 Kage cabinet · Council, treasury and diplomacy</button>'):h;
  };P4.screenHTML=p4screenHTML;
  if(!HEADLESS)document.addEventListener('click',function(e){if(e.target.id==='cab-open'){p4close();open();}});
  return {state:state,open:open,petition:petition,year:year,works:works,crisis:crisis,summit:summit,seats:seats,charter:charter,nominate:nominate};
})();
window.CABINET=CABINET;
