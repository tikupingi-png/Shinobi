/* Timed war fronts. Existing mid-event saves keep their original scripts and routes. */
var FRONT_CAMPAIGN=(function(){
  'use strict';
  var fields={
    wells:['The Dry Line','Dunes','Water for the column','Cut off the dune patrol','Drive the ambushers off the well','Break the siege at the cistern'],
    strings:['The Puppet Screen','Caravan road','Supply wagons','Break the decoy screen','Follow the wires to the puppet master'],
    stair:['Last Stand on the Cliff','Cliff fortress','Wounded evacuated','Silence the ridge skirmishers','Stop the climbers at the stair','Defend the last stretcher from the siege captain'],
    under:['Breach Below','Tunnels','Squad extracted','Fight through the tunnellers','Break the rear ambush at the air shaft'],
    kites:['Lightning Ridge','Mountains','Beacons secured','Fight for the ridge','Drive the lightning squad back','Take the summit'],
    bell:['Before the Alarm','Prison roofs','Prisoners rescued','Cut through the roof patrol','Stop the warden at the bell tower'],
    lamps:['Fogbound','Harbour','Boats escorted','Silence the scouts at the pier','Ambush the divers in the reef','Destroy the blockade'],
    tide:['The Red Tide','Beach','Supply line severed','Clear the landing','Breach the sea wall','Break the supply escort','Defeat the coastal commander'],
    pumps:['The Broken Sluice','Flooded streets','Families evacuated','Fight across the canal','Drive the saboteurs off the footbridge','Take back the pump house'],
    masks:['Poison Wind','Rain district','Medics protected','Intercept the masked patrol','Break the poison cordon','Defend the field hospital'],
    forest:['Canopy Ambush','Deep forest','Escape route secured','Sweep the branches','Fight through the vine traps','Block the enemy pursuit','Defeat the commander in the clearing'],
    rice:['Three Bridges','Rice terraces','Reinforcements blocked','Break the first picket','Stop the convoy on the bridge','Drive the escort back across the river'],
    swap:['The Broken Truce','Exchange ground','Prisoners escorted','Expose the hidden archers','Repel the ambush on the return column'],
    inn:['Blue Door Siege','Backstreets','Defenders relieved','Storm the alley barricade','Clear the rooftops','Hold the courtyard'],
    letter:['Through the Lines','River road','Dispatch delivered','Ambush the interceptors','Cut through the pursuit at the ford'],
    wall:['Hold the Inner Gate','Village ramparts','Shelters defended','Repel the ladder teams','Push back the breach squad','Fight across the shelter road','Stand against the assault commander'],
    embers:['Ashfall','Village rooftops','Districts defended','Intercept the fire squad','Chase the saboteurs across the roofs','Capture the square']
  };
  var orders=[
    ['strike','⚔️','Press the attack','+22% attack for 3 turns. The enemy hits 12% harder.'],
    ['hold','🛡️','Hold formation','Your squad shields 14% of your maximum HP.'],
    ['flank','💨','Flank','Spend 10% of max chakra to break their guard and cut defense by 24% for 4 turns.'],
    ['rally','🩹','Call the medic','Once per battle. Recover 22% HP and 18% chakra. The enemy gains a turn of cover.'],
    ['retreat','↩','Withdraw the squad','End the battle now. Concede ground and keep your surviving squad together.']
  ];
  function op(){var a=CRISIS.active();return a&&a.f.operation;}
  function action(a){return a.pend&&a.pend.c.replace(/[0-9]+$/,'');}
  function resources(o){
    return o.vitals?'❤️ '+o.vitals.hp+' / '+o.vitals.maxhp+' HP · 🔵 '+o.vitals.ch+' / '+o.vitals.maxch+' chakra':'HP, chakra and cooldowns carry between fights.';
  }
  function opponent(a,i){
    var o=a.f.operation,role=i===o.total-1?'e':i===o.total-2&&i>0?'g':null,
        foe=role&&a.f.cast[role],rank=(RANK_IDX[S.rank]||0)<3?['D','C','C','B']:['C','B','B','A'];
    var tier=rank[i===o.total-1?3:i],cid=foe&&foe.id&&CHAR[foe.id]&&WLEDGER.actorStatus(foe.id).available?foe.id:null;
    if(cid&&TIER_LV[foe.tier])tier=foe.tier;
    return {name:foe?foe.n:i?'Breach specialist':'Advance scout',cid:cid,tier:tier,lv:TIER_LV[tier]};
  }
  function view(a){
    var o=a.f.operation,d=fields[a.id.slice(6)],i=a.t,foe=opponent(a,i),team=a.f.cast;
    var h='<section class="cr" aria-label="Battlefield"><div class="cr-h"><small>'+esc(d[1])+' · '+esc(a.f.wn)+' · Year '+a.y+'</small><h2>⚔️ '+esc(d[0])+'</h2>'+
      '<div class="cr-c" aria-label="Wave progress">'+Array.from({length:o.total},function(_,n){return '<i class="'+(n<i?'on':n===i?'now':'')+'"></i>';}).join('')+'</div>'+
      '<b>Wave '+(i+1)+' of '+o.total+' · '+esc(d[i+3])+'</b><p>'+esc(foe.name)+' · '+esc(vname(a.f.v))+' · '+foe.tier+' rank</p><small>'+esc(resources(o))+'</small></div>';
    if(a.pend)return h+'<button class="btn pri" data-cr="fight">⚔️ Resume the fight</button></section>';
    h+='<div class="card"><b>'+esc(team.a.n)+'</b> · '+esc(o.report)+'<br><small>'+esc(d[2])+' · '+Math.round(a.m.goal)+'% · Formation '+Math.round(a.m.line)+'%</small></div><h3>Battle orders</h3>';
    orders.forEach(function(row){
      var why=blocked(o,row[0]);
      h+='<button class="btn cr-r" data-cr="order" data-r="battleline" data-order="'+row[0]+i+'"'+(why?' disabled':'')+'><span class="cr-i">'+row[1]+'</span><div class="grow">'+row[2]+'<small>'+esc(why||row[3])+'</small></div></button>';
    });
    h+='<details class="card"><summary>Battle log · '+esc(team.b.n)+' on the flank</summary>';
    return h+a.log.slice(-10).reverse().map(function(l){return '<p>'+esc(l.x)+'</p>';}).join('')+'</details></section>';
  }
  function blocked(o,key){
    if(key==='rally'&&o.med)return 'The medical team has already moved out.';
    if(key==='flank'&&o.vitals&&o.vitals.ch<Math.ceil(.1*o.vitals.maxch))return 'Not enough chakra to flank.';
    return '';
  }
  function install(id){
    var old=CRISIS.defs[id],d=fields[id.slice(6)],n=d.length-3,original=old.begin;
    function outcome(X,order,won){
      var o=X.f.operation,i=X.t;
      if(order==='retreat'||o.fled){
        o.retreat=true;X.f.over=1;X.add('line',-22);
        return 'You give the signal and pull back behind the reserve line.';
      }
      if(!won){
        X.f.over=1;o.defeat=true;X.add('line',-47);
        if(!o.combat)X.wound(7);
        var ally=X.f.cast.b;
        if(ally&&X.m.line<35){
          X.f.st.b='hurt';X.f.why.b='Wounded during the withdrawal';
          if(ally.id)X.hurtActor(ally.id,ally.n+' is injured covering your retreat.');
        }
        return 'The enemy breaks through. '+X.f.cast.a.n+' gets the squad clear.';
      }
      o.wins++;o.prev=order;
      X.pts(order==='strike'?3:2);
      X.add('goal',100/n);X.add('line',order==='hold'?12:order==='strike'?-12:order==='rally'?-9:-4);
      if(order==='rally')o.med=1;
      if(i===n-1){X.f.eb=1;X.f.over=1;}
      o.report={strike:'Their formation is broken. We can push straight through.',hold:'We held. The next wave will hit our shield line.',flank:'We’re behind their screen. They have no cover.',rally:'Medics falling back. We’re on our own now.'}[order];
      return d[i+3]+' — secured. '+o.report;
    }
    function order(row,i){
      var key=row[0],option={id:key+i,t:row[2],why:function(X){return blocked(X.f.operation,key);},
        ok:function(X){return outcome(X,key,true);},bad:function(X){return outcome(X,key,false);}};
      if(key!=='retreat')option.fight={
        get name(){return opponent(CRISIS.active(),i).name;},get cid(){return opponent(CRISIS.active(),i).cid;},
        get tier(){return opponent(CRISIS.active(),i).tier;},get lv(){return TIER_LV[this.tier];},
        title:d[i+3]+' · '+row[2]+' ('+(i+1)+'/'+n+')'};
      return option;
    }
    var route={id:'battleline',t:d[0],i:'⚔️',from:0,to:n,at:'near',place:d[1],stages:d.slice(3).map(function(x,i){
      return {x:x,who:function(){return null;},ch:orders.map(function(row){return order(row,i);})};
    })};
    // Definition getters retain old saves until the operation already in progress is resolved.
    var def=Object.create(old);
    Object.defineProperties(def,{
      routes:{get:function(){return op()?[route]:old.routes;}},
      len:{get:function(){return op()?n:old.len;}},
      title:{get:function(){return op()?'⚔️ '+d[0]:old.title;}},
      phases:{get:function(){return op()?d.slice(3).map(function(x,i){return {from:i,n:x,x:x};}):old.phases;}},
      words:{get:function(){return op()?{open:'Give battle orders'}:old.words;}}
    });
    def.begin=function(X){
      original(X);
      var team=X.f.cast;
      X.f.operation={total:n,wins:0,report:'Contact! '+team.b.n+' has the flank. We need your orders.'};
      X.A.log=[];X.m.goal=0;X.m.line=76;X.say(d[3]+'. '+team.a.n+' signals from cover.');
    };
    def.intro=function(X){return X.f.operation?d[1]+' · '+X.f.wn+'\n\n'+d[3]+'. '+X.f.cast.e.n+' has committed reserves. '+X.f.cast.a.n+' takes point and '+X.f.cast.b.n+' covers the flank.\n\n'+n+' linked fights. '+resources(X.f.operation)+' You may withdraw between waves.':old.intro(X);};
    def.tick=function(t,X){if(!X.f.operation)return old.tick(t,X);if(t+1>=n)X.f.over=1;};
    def.resolve=function(X){
      var o=X.f.operation;if(!o)return old.resolve(X);
      var won=!X.A.absent&&!o.retreat&&!o.defeat&&o.wins===o.total;
      X.f.win=won?1:0;X.f.over=1;
      X.f.mem=(won?'Victory':o.retreat?'Withdrawal':'Defeat')+' at '+d[0]+' · '+o.wins+' of '+n+' positions secured.';
      var lines=[X.f.mem,won?d[2]+'. '+X.f.cast.e.n+' gives the order to fall back.':o.retreat?'Your squad withdraws. The enemy takes the ground you left.':'The assault has stalled. Survivors fall back to the reserve line.'];
      if(X.f.st.b==='hurt')lines.push(X.f.cast.b.n+' was wounded covering the withdrawal.');
      return {id:won?'held':o.retreat?'retreat':'routed',title:X.f.mem,text:lines};
    };
    CRISIS.register(def);
  }
  FRONTB.ids.forEach(install);
  var start=newCombat;
  newCombat=function(spec){
    var a=CRISIS.active(),o=a&&a.f.operation,key=o&&action(a);
    if(!key||!spec.noKS||spec.kind!=='duel'||a.pend.r!=='battleline')return start.apply(this,arguments);
    var end=spec.onEnd,c=start.apply(this,arguments),p=c.p,e=c.e,v=o.vitals;
    if(v){
      p.hp=Math.min(p.maxhp,Math.max(1,v.hp));
      p.ch=Math.min(p.maxch,Math.max(0,v.ch));
      p.cds=Object.assign({},v.cds);
      p.shield=v.shield||0;p.shT=v.shT||0;
    }
    if(key==='strike'){addMod(p,'atk',22,3,'Press');addMod(e,'atk',12,3,'Counterfire');}
    if(key==='hold'){p.shield+=Math.round(.14*p.maxhp);p.shT=Math.max(p.shT||0,3);}
    if(key==='flank'){p.ch=Math.max(0,p.ch-Math.ceil(.1*p.maxch));e.shield=0;e.guard=0;addMod(e,'def',-24,4,'Exposed');}
    if(key==='rally'){p.hp=Math.min(p.maxhp,p.hp+Math.round(.22*p.maxhp));p.ch=Math.min(p.maxch,p.ch+Math.round(.18*p.maxch));e.guard=.45;}
    p.start=p.hp;
    c.log.push('Wave '+(a.t+1)+' of '+o.total+' · '+resources(o));
    spec.onEnd=function(res,finished){
      if(a!==CRISIS.active()||!a.pend)return;
      o.combat=1;o.fled=res==='flee';
      o.vitals={hp:p.hp,maxhp:p.maxhp,ch:p.ch,maxch:p.maxch,cds:Object.assign({},p.cds),shield:p.shield,shT:p.shT};
      return end(res,finished);
    };
    return c;
  };
  return {view:view};
})();
