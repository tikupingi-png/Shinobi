/* Player-led Missing-Nin organizations. All history starts with founding a banner.
   The roster and rival houses are original. No canon characters are moved or killed. */
var OUTCASTS=(function(){
  const codes={
    refuge:['Sanctuary','Shelter people the villages left behind.','The open gate','Recover 4 health each year.',[
      ['A light in the window','A family brings its own door. Their house burned and they want a room where it fits.','Escort the family past the toll guard','Rent the old ferry','Bridge toll guard'],
      ['The displaced clinic','A field surgeon refuses to leave until the last patient can travel.','Hold the courtyard','Send a relief cart','Courtyard sentry'],
      ['No more numbers','The camp registrar has replaced every name with a price. The residents want their ledger back.','Challenge the registrar','Buy out the contracts','Contract keeper']]],
    truth:['Witnesses','Expose the deals that keep border towns at war.','The free press','Erase one extra point of pursuit each year.',[
      ['The silent clerk','Two payrolls list the same patrol on opposite sides of the border. A clerk wants an audience.','Guard the witness','Hire a neutral magistrate','Masked collector'],
      ['The broken plate','A printer kept the original orders, pressed into a sheet of copper.','Recover the printing plate','Fund a second press','Copper court bailiff'],
      ['Three signatures','The commanders will call it a forgery unless all three witnesses speak in public.','Protect the hearing','Book three public halls','Captain of the private guard']]],
    freedom:['Free passage','Open a road where no village controls who can cross.','Road keepers','Earn 3,000 ryō each year from caravan work.',[
      ['The locked pass','Two sisters have been waiting on opposite sides of the gate for thirteen days.','Contest the checkpoint','Charter a mountain guide','Gate warden'],
      ['A rope across the gorge','The bridge washed out. A company claims exclusive rights to the river.','Challenge the ferrymaster','Rebuild the bridge','River champion'],
      ['The road belongs to everyone','The last toll house wants a champion to sign the charter in person.','Win the charter duel','Buy the public easement','Toll house champion']]],
    command:['Independence','Build a force that answers to no Kage.','Independent command','Start organization fights with a 10% shield.',[
      ['The empty barracks','A deserted watchtower overlooks three valleys. A mercenary company is already on its way.','Claim the watchtower','Lease the barracks','Mercenary vanguard'],
      ['The oath','A wandering company offers to train your recruits if you can meet its standard.','Pass the trial by combat','Sponsor the training season','Spear instructor'],
      ['A seat at the table','The neutral towns will recognize a new banner after its leader settles a border dispute.','Win the arbitration duel','Fund a permanent council','Border marshal']]]
  };
  const homes={
    mill:['River mill','Water wheels power the workshop. Earn 1,000 ryō per hideout level each year.'],
    shrine:['Hill shrine','Pilgrims cover your tracks. Pursuit falls by one extra point each year.'],
    cavern:['Basalt cavern','Stone gates give a 5% starting shield per level in organization fights.']
  };
  const people={
    scout:['Rei of the Reeds','Scout','Laying low removes two extra pursuit.'],
    medic:['Ume of the Springs','Medic','Recover 5 health each year.'],
    smith:['Toki the Bellmaker','Armorer','Gain 8% starting shield in organization fights.'],
    courier:['Mugi of the Post Road','Courier','Reduce the cost of peaceful objectives by 25%.'],
    duelist:['Nobu Two Sashes','Duelist','Gain 10% attack for the first three rounds.'],
    steward:['Kiri of the Ferry','Steward','Earn 1,500 ryō each year.']
  };
  const houses=[
    ['Lantern Court','Its couriers close the night crossings.','Iori of the Nine Lamps','B','A chain of ferry stations earns 2,000 ryō each year.',['tq_lib_water_wall','tq_lib_wind_gale_palm']],
    ['Thorn Circle','Its fighters are turning away your recruits.','Sae of the Thorn Ring','A','A training hall grants 8% defense for three rounds.',['tq_lib_earth_mud_wall','tq_rasengan']],
    ['Hollow Crown','Its captain demands that every independent banner swear loyalty.','Ren of the Hollow Crown','S','The network warns you early. Hunter investigations begin at 8 pursuit instead of 6.',['tq_big_ball_rasengan','tq_lib_fire_flame_wall']]
  ];
  const own=(obj,key)=>Object.prototype.hasOwnProperty.call(obj,key);
  const state=()=>S?.rogue?.active?S.rogue.org:null;
  // Only plain data goes in saves. A pending action can be reconstructed without paying twice.
  function tactics(q){
    const h=q.history||{};
    if((h.wins||0)>=(h.treaties||0)+2)return ['fortify','Your last victories have reached the border. Opponents open with a barrier.'];
    if((h.treaties||0)>=(h.wins||0)+2)return ['rush','Opponents expect a negotiation and rush the opening exchange.'];
    if(q.heat>=7)return ['spot','Lookouts have identified your route. Opponents gain evasion for two rounds.'];
    return ['wait','The border houses have yet to agree on a response.'];
  }
  function remember(q,key){const h=q.history||(q.history={});h[key]=(h[key]||0)+1;}
  const has=(q,k)=>q.members.includes(k);
  const cap=q=>q.level*2;
  const heat=(q,x)=>q.heat=clamp(q.heat+x,0,10);
  const threshold=q=>q.rivals[2]==='taken'?8:6;
  function note(q,text,cls){
    q.news=text;
    rgAddLog('🏴 '+q.name+' · '+text,cls||'good');
  }
  function record(q,text){
    if(window.WLEDGER)WLEDGER.recordEvent({type:'rogue_faction',actor:'player',summary:q.name+' · '+text,meta:{code:q.code}});
  }
  function pay(amount){
    if(!S.alive||S.actions<1||!(S.ryo>=amount))return false;
    S.actions--;S.ryo-=amount;return true;
  }
  function found(name,code,home){
    if(!S?.rogue?.active||state()||rgIsWarringStates()||!own(codes,code)||!own(homes,home))return false;
    name=String(name||'').trim().replace(/\s+/g,' ').slice(0,32)||'The Ash Lanterns';
    if(!pay(0))return false;
    const q=S.rogue.org={name,code,home,level:1,year:curYear(),last:curYear(),members:[],rivals:['free','free','free'],stage:0,heat:0,raids:0};
    note(q,'Founded at the '+homes[home][0].toLowerCase()+'. Your pledge is '+codes[code][0]+'.');
    record(q,'Founded under the pledge of '+codes[code][0]+'.');
    save();return true;
  }
  function benefits(q){
    const done=q.stage===3;
    return {
      ryo:(q.home==='mill'?1000*q.level:0)+(has(q,'steward')?1500:0)+(q.rivals[0]==='taken'?2000:0)+(done&&q.code==='freedom'?3000:0),
      heal:(has(q,'medic')?5:0)+(done&&q.code==='refuge'?4:0),
      cool:(q.home==='shrine'?1:0)+(done&&q.code==='truth'?1:0)+q.rivals.filter(x=>x==='pact').length,
      shield:(q.home==='cavern'?5*q.level:0)+(has(q,'smith')?8:0)+(done&&q.code==='command'?10:0)
    };
  }
  function annual(){
    const q=state(),y=curYear();
    if(!q||!S.alive||q.last>=y)return false;
    q.last=y;
    const b=benefits(q);S.ryo+=b.ryo;S.health=Math.min(100,S.health+b.heal);heat(q,-b.cool);
    if(b.ryo||b.heal||b.cool)note(q,'Yearly support · '+fmt(b.ryo)+' ryō · '+b.heal+' health · pursuit '+q.heat+'/10.','info');
    save();return true;
  }
  const oldYear=rgYearTick;
  rgYearTick=RG_API.yearTick=function(){
    const result=oldYear.apply(this,arguments);
    if(S?.alive&&state())annual();
    return result;
  };
  const start=newCombat;
  newCombat=function(spec){
    const c=start.apply(this,arguments),q=state();
    if(!q||!spec.outcast)return c;
    const b=benefits(q),f=c.p,[plan,warning]=tactics(q);
    if(plan==='fortify'){c.e.shield+=Math.round(c.e.maxhp*.09);c.e.shT=Math.max(c.e.shT,3);}
    if(plan==='rush')addMod(c.e,'atk',12,2,'Sudden attack');
    if(plan==='spot')addMod(c.e,'dodge',8,2,'Lookouts');
    if(plan!=='wait')c.log.push(warning);
    if(b.shield){f.shield+=Math.round(f.maxhp*b.shield/100);f.shT=Math.max(f.shT,3);}
    if(has(q,'duelist'))addMod(f,'atk',10,3,people.duelist[0]);
    if(q.rivals[1]==='taken')addMod(f,'def',8,3,houses[1][0]);
    c.log.push('🏴 '+q.name+' · '+q.members.length+' allies · '+b.shield+'% starting shield');
    return c;
  };
  combatAPI.newCombat=newCombat;
  function fightFor(q,title,opponent,rank,win,techs,onLoss,queued){
    const life=S,pending=q.pending;
    let done=false;
    save();
    // A standard choice already advances the modal queue. Only the custom hub needs a close.
    const launch=queued?fight:rgStartFight;
    launch({title,kind:'mission',rank,outcast:true,enemy:rgMakeEnemy(opponent,rank,{techs:techs||null}),noKS:true,lethal:false,
      onEnd:function(res,c){
        if(done||S!==life||state()!==q||!S.alive||pending!==q.pending)return;
        done=true;delete q.pending;
        if(res==='win')remember(q,'wins');
        if(res==='win')win();
        else if(onLoss)onLoss();
        else{heat(q,1);note(q,'The operation stalled. Pursuit +1. Regroup and try again.','bad');}
        if(c)c.log.push('🏴 '+q.news);
        save();
      }});
    return 'fight';
  }
  function standing(q,amount,infamy,pressure){
    const r=S.rogue;
    r.bounty+=amount;r.infamy+=infamy;heat(q,pressure);rgSync(r);
  }
  function objective(q,peaceful,resuming){
    const d=codes[q.code],i=q.stage,item=d[4][i];
    if(!item||q.members.length<i+1||!resuming&&!pay(peaceful?price(q):0))return false;
    function finish(){
      if(peaceful)remember(q,'treaties');
      q.stage++;
      const reward=peaceful?0:3000*(i+1);
      S.ryo+=reward;
      standing(q,peaceful?0:9000*(i+1),peaceful?1:5,peaceful?1:3);
      let text=item[0]+' complete. '+(peaceful?'The agreement holds.':'Earned '+fmt(reward)+' ryō.');
      if(q.stage===3){
        if(!S.titles.includes(d[2]))S.titles.push(d[2]);
        text+=' '+d[2]+' · '+d[3];record(q,text);
      }
      note(q,text);save();return true;
    }
    if(!peaceful)q.pending={kind:'duel',stage:i};
    return peaceful?finish():fightFor(q,item[0],item[4],['C','B','A'][i],finish);
  }
  const price=q=>Math.round([2500,6000,12000][q.stage]*(has(q,'courier')?.75:1));
  function act(key,id){
    const q=state();
    if(!q||!S.alive)return false;
    const resuming=key==='resume',p=q.pending;
    if(resuming){
      if(!p)return false;
      if(p.kind==='hunt'){showHunt(q,p,false);return 'fight';}
      if(p.kind==='duel'&&p.stage===q.stage)return objective(q,false,true);
      if(p.kind!=='challenge')return false;
      key=p.kind;id=p.id;
    }else if(p)return false;
    switch(key){
      case 'recruit':
        if(!own(people,id)||has(q,id)||q.members.length>=cap(q)||!pay(0))return false;
        q.members.push(id);heat(q,1);note(q,people[id][0]+' joins your banner. '+people[id][2]);break;
      case 'upgrade':
        if(q.level>=3||!pay(q.level*4000))return false;
        q.level++;note(q,'Your hideout now houses '+cap(q)+' allies.');break;
      case 'rest':
        if(!q.heat||!pay(0))return false;
        heat(q,has(q,'scout')?-5:-3);note(q,'The trail cools. Pursuit '+q.heat+'/10.');break;
      case 'peace':case 'duel':return objective(q,key==='peace');
      case 'challenge':{
        if(!/^[012]$/.test(String(id))||q.rivals[id]!=='free'||q.stage<=Number(id)||!resuming&&!pay(0))return false;
        q.pending={kind:'challenge',id};
        const rival=houses[id];
        return fightFor(q,rival[0]+' · Leadership challenge',rival[2],rival[3],()=>{
          q.rivals[id]='yielded';standing(q,12000,6,2);
          note(q,rival[0]+' yields. Choose a pact or take command in the Organization tab.');
        },rival[5]);
      }
      case 'take':case 'pact':{
        if(!/^[012]$/.test(String(id))||q.rivals[id]!=='yielded')return false;
        const rival=houses[id],take=key==='take';
        q.rivals[id]=take?'taken':'pact';
        if(take){
          const faction='outcasts_'+id;
          if(!S.rogue.factions.includes(faction))S.rogue.factions.push(faction);
          standing(q,25000,12,3);
        }else{heat(q,-2);remember(q,'treaties');}
        note(q,(take?'Took command of ':'Signed a pact with ')+rival[0]+'. '+(take?rival[4]:'Pursuit drops by one more each year.'));
        record(q,q.news);break;
      }
      default:return false;
    }
    save();return true;
  }
  // Replace only a high-pressure investigation. Other years use the normal hunter rules.
  const hunt=rgTriggerHunterPursuit;
  function pursuit(force){
    const q=state(),r=S?.rogue,y=curYear();
    if(q&&q.pending)return null;
    if(!q||!S.alive||q.heat<threshold(q)||y-r.lastHunterYear<2||force)return hunt.apply(this,arguments);
    const v=r.huntedBy.find(v=>v&&v!=='village_none'&&v!=='none'&&!(r.pacts[v]?.expiresYear>=y));
    if(!v)return hunt.apply(this,arguments);
    r.lastHunterYear=y;
    const index=Math.min(2,q.raids++),tier=['B','A','S'][index],cost=(index+1)*4500;
    const name=vname(v)+' '+['tracker','hunter captain','pursuit commander'][index];
    q.pending={kind:'hunt',name,tier,cost};
    save();return showHunt(q,q.pending,true);
  }
  function showHunt(q,p,queued){
    const {name,tier,cost}=p;
    let settled=false;
    function choose(action){
      if(settled||state()!==q||!S.alive||p!==q.pending)return;
      if(action==='move'&&S.ryo<cost){toast('The treasury changed. Reopen Organization and choose again.');return;}
      settled=true;
      if(action==='fight'){
        return fightFor(q,'Defend '+q.name,name,tier,()=>{
          heat(q,-6);S.ryo+=cost;note(q,'The hunters withdraw. Recovered '+fmt(cost)+' ryō.');
        },null,()=>{heat(q,-2);note(q,'The hunters found a trail. Your allies escaped.','bad');},true);
      }
      delete q.pending;
      if(action==='move'&&S.ryo>=cost){S.ryo-=cost;heat(q,-6);note(q,'The camp moved before dawn.');}
      else{S.health=Math.max(1,S.health-7);heat(q,-3);note(q,'You led the patrol away. Health −7.','bad');}
      save();
    }
    const modal={title:name,tag:tier+' rank · Pursuit '+q.heat+'/10',text:'A black feather hangs above the door. Your lookout has spotted hunters on the road to '+q.name+'.',
      choices:[{text:'Defend the hideout · win '+fmt(cost)+' ryō and lose 6 pursuit',fn:()=>choose('fight')},
        {text:'Draw the patrol away · −7 health, −3 pursuit',fn:()=>choose('divert')}]};
    if(S.ryo>=cost)modal.choices.push({text:'Move the camp · '+fmt(cost)+' ryō, −6 pursuit',fn:()=>choose('move')});
    if(!queued&&!HEADLESS){modalOn=false;$('modal').classList.remove('on');}
    queueModal(modal);return modal;
  }
  rgTriggerHunterPursuit=RG_API.triggerHunters=pursuit;
  const amnesty=rgSeekAmnesty;
  rgSeekAmnesty=RG_API.seekAmnesty=function(){
    const q=state(),result=amnesty.apply(this,arguments);
    if(result&&q){
      S.rogue.factions=S.rogue.factions.filter(k=>!/^outcasts_[012]$/.test(k));
      delete S.rogue.org;
      rgAddLog('🏴 '+q.name+' disbands after the pardon.','info');save();
    }
    return result;
  };
  const status=rgStatusHTML;
  rgStatusHTML=function(r){
    const text=status.apply(this,arguments);
    return state()?'<div class="rg-banner"><b>'+esc(state().name)+'</b> · Pursuit '+state().heat+'/10<br>Amnesty also disbands your organization.</div>'+text:text;
  };
  function button(key,arg,label,disabled,free){
    return '<button class="btn" data-banner="'+key+'|'+arg+'"'+(disabled||!free&&S.actions<1?' disabled':'')+'>'+esc(label)+'</button>';
  }
  function html(){
    const q=state();
    if(!S?.rogue?.active)return '<div class="card">Become a Missing-Nin under Status to found an organization.</div>';
    if(!q){
      return '<div class="rg-banner"><b>Raise your own banner</b><p>Choose your pledge and first hideout. Both choices last until amnesty.</p>'+
        '<label>Organization name<input id="banner-name" maxlength="32" style="width:100%;margin:6px 0;padding:9px" placeholder="The Ash Lanterns"></label></div>'+
        [['Pledge',codes,'code'],['Hideout',homes,'home']].map(([label,choices,key])=>'<fieldset class="card"><legend>'+label+'</legend>'+
          Object.entries(choices).map(([id,d],i)=>'<label style="display:block;padding:7px"><input type="radio" name="banner-'+key+'" value="'+id+'" '+(i?'':'checked')+'> <b>'+d[0]+'</b><br><span class="muted">'+d[1]+(d[3]?' Reward · '+d[3]:'')+'</span></label>').join('')+'</fieldset>').join('')+
        button('found','','Found organization · 1 action')+'<small>'+S.actions+' actions left</small>';
    }
    if(q.pending)return '<div class="rg-banner"><b>'+esc(q.name)+'</b><p>'+esc(q.pending.kind==='hunt'?q.pending.name+' is outside.':'Your last operation is unfinished.')+'</p>'+button('resume','','Resume · no extra action',false,true)+'</div>';
    const b=benefits(q),pledge=codes[q.code],mission=pledge[4][q.stage],space=cap(q)-q.members.length;
    let h='<div class="rg-banner"><b>'+esc(q.name)+'</b> · '+pledge[0]+'<br>Founded '+q.year+' · '+S.actions+' actions · '+fmt(S.ryo)+' ryō<p>'+esc(q.news)+'</p>'+
      '<span class="rg-pill bad">Pursuit '+q.heat+'/10</span><span class="rg-pill">'+['B','A','S'][Math.min(2,q.raids)]+' rank hunters at '+threshold(q)+'</span>'+
      '<p>'+esc(tactics(q)[1])+'</p>'+
      '<p class="muted">Each order costs one activity action. After a challenge, the settlement is free.</p>'+
      (q.heat?button('rest','','Lay low · −'+(has(q,'scout')?5:3)+' pursuit'):'')+'</div>';
    h+='<div class="card"><b>'+pledge[0]+' · '+q.stage+'/3</b>';
    if(mission){
      const lock=q.members.length<q.stage+1;
      h+='<h3>'+mission[0]+'</h3><p>'+mission[1]+'</p>'+(lock?'<p>Recruit '+(q.stage+1)+' allies in total to start.</p>':'')+
        button('duel','',mission[2]+' · '+['C','B','A'][q.stage]+' rank · +3 pursuit',lock)+
        button('peace','',mission[3]+' · '+fmt(price(q))+' ryō · +1 pursuit',lock||S.ryo<price(q));
    }else h+='<p>'+pledge[2]+' · '+pledge[3]+'</p>';
    h+='</div><div class="card"><b>'+homes[q.home][0]+' · Level '+q.level+'/3</b><p>'+homes[q.home][1]+'</p>'+
      '<p>Yearly support · '+fmt(b.ryo)+' ryō, +'+b.heal+' health, −'+b.cool+' pursuit.</p>'+
      (q.level<3?button('upgrade','','Expand by 2 places · '+fmt(q.level*4000)+' ryō',S.ryo<q.level*4000):'')+
      '<h3>Allies · '+q.members.length+'/'+cap(q)+'</h3>';
    for(const [id,p] of Object.entries(people)){
      const hired=has(q,id);
      h+='<p><b>'+p[0]+'</b> · '+p[1]+' '+(hired?'<span class="rg-pill ok">Joined</span>':'')+'<br><small>'+p[2]+'</small></p>'+
        (!hired?button('recruit',id,'Recruit · +1 pursuit',space<=0):'');
    }
    h+='</div><h3>Rival organizations</h3>';
    houses.forEach((v,i)=>{
      const status=q.rivals[i];
      h+='<div class="card"><b>'+v[0]+' · '+v[3]+' rank</b><p>'+v[2]+'</p>';
      if(status==='free')h+='<p>'+v[1]+'</p>'+button('challenge',i,q.stage<=i?'Complete objective '+(i+1)+' first':'Challenge for leadership · +2 pursuit',q.stage<=i);
      else if(status==='yielded')h+='<p>Choose a permanent settlement. '+v[4]+'</p>'+button('take',i,'Take command · +3 pursuit and 25,000 bounty',false,true)+button('pact',i,'Pact · −2 pursuit, then −1 per year',false,true);
      else h+=status==='taken'?'Under your command · '+v[4]:'Allied · −1 pursuit each year';
      h+='</div>';
    });
    return h;
  }
  const draw=rgDraw;
  rgDraw=function(){
    draw.apply(this,arguments);if(HEADLESS)return;
    const box=$('mbox'),tabs=box.querySelector('.rg-tabs'),close=$('rg-close');
    if(!tabs||!close)return;
    tabs.style.gridTemplateColumns='repeat(3,minmax(0,1fr))';
    const tab=document.createElement('button');tab.textContent='🏴 Organization';tab.dataset.rgt='organization';
    tab.onclick=()=>{RG_VIEW.tab='organization';rgDraw();box.scrollTop=0;};tabs.appendChild(tab);
    if(RG_VIEW.tab!=='organization')return;
    tab.className='on';
    const section=document.createElement('section');section.innerHTML=html();box.insertBefore(section,close);
    section.onclick=function(event){
      const b=event.target.closest('[data-banner]');if(!b||b.disabled)return;
      const [key,id]=b.dataset.banner.split('|'),offset=box.scrollTop;
      const read=k=>section.querySelector('input[name="banner-'+k+'"]:checked').value;
      const result=key==='found'?found($('banner-name').value,read('code'),read('home')):act(key,id);
      if(result==='fight')return;
      if(!result)toast('That order is unavailable.');
      rgDraw();box.scrollTop=key==='found'?0:offset;
    };
  };
  return {found,act,annual,state,tactics,benefits,pursuit,html,codes,homes,people,houses};
})();
RG_API.organization=OUTCASTS;
