/* Each turn is settled by the crisis clock. No timers or combat objects in the save. */
var NineDefense=window.NineDefense=(function(){
  'use strict';
  var units=[
    {id:'char_shikaku_nara',base:71},
    {id:'char_choza_akimichi',base:74},
    {id:'char_hiashi_hyuga',base:80}
  ];
  var labels={wall:'Hold the wall',hunt:'Intercept the mask',evac:'Clear the shelters'};
  function formation(X,u){
    var id=u.id,front=(X.f.orders||{})[id]||'wall';
    if(X.f.free&&front==='hunt')front='wall';
    var p=Growth.power(id,u.base);
    var wounds=(X.f.wounds||{})[id]||0;
    return {id:id,name:X.name(id),power:Math.max(1,Math.round(p*(1-wounds*.25))),front:front,wounds:wounds};
  }
  function available(X){
    return units.filter(function(u){return X.up(u.id);}).map(function(u){return formation(X,u);});
  }
  function duty(X,id){
    var a=available(X).find(function(v){return v.id===id;});
    return a?labels[a.front]+' · '+a.power+' power'+(a.wounds?' · wounded':''):'';
  }
  function order(X,id,front){
    X.f.orders=X.f.orders||{};X.f.orders[id]=front;
    return X.name(id)+' signals back. '+labels[front]+'.';
  }
  function tick(X){
    var summary={wall:0,evac:0,hunt:0};
    available(X).forEach(function(a){
      summary[a.front]+=a.power;
      if(a.front!=='evac'&&X.m.defence<65&&X.roll()<.25){
        var wounds=X.f.wounds=X.f.wounds||{};
        wounds[a.id]=a.wounds+1;
        if(wounds[a.id]>=2){delete wounds[a.id];X.hurtActor(a.id,a.name+' is carried off the line.');}
        else X.say(a.name+' is limping. Their squad loses a quarter of its strength.','bad');
      }
    });
    if(summary.hunt){var gain=Math.max(1,Math.round(summary.hunt/10));X.add('mask',gain);X.say('The rooftop squad cuts off his escape. Attacker repelled +'+gain+'.');}
    if(summary.evac){var safe=Math.round(summary.evac/35);X.add('civ',safe);X.say('The shelter detail opens another street. People safe +'+safe+'.');}
    return Math.round(summary.wall/70);
  }
  function rescue(X,id){
    if(X.f.rescue)return false;
    var a=available(X).find(function(v){return v.id===id;});
    if(!a)return false;
    X.f.rescue={kind:'send',id:id,power:a.power};
    order(X,id,'evac');return true;
  }
  function respond(X,kind){if(X.f.rescue)return false;X.f.rescue={kind:kind};return true;}
  function result(X,won){
    var f=X.f,r=f.rescue,back=r&&r.kind==='withdraw',story='';
    delete f.rescue;
    if(r){
      var saved=back||(r.kind==='send'?X.up(r.id)&&r.power>=60:won&&X.m.defence>=65);
      X.add('civ',saved?6:-9);
      story=saved?' The last family makes it out before the beams give way.':' The roof comes down before help arrives. The shelter is lost.';
      if(!saved&&r.id)X.hurtActor(r.id,X.name(r.id)+' is caught in the collapse.');
      f.shelterLost=f.shelterLost||!saved;f.shelterSaved=f.shelterSaved||saved;
    }
    if(!won||back){
      f.retreats=(f.retreats||0)+1;
      X.A.cur='evac';
      X.add('defence',back?-4:-10);
      if(!back)X.wound(18);
      return (back?'You break away and reach the shelter.':'Your squad drags you back to the shelter. The line gives way.')+story;
    }
    return story;
  }
  function routes(){
    var choices=[];
    units.forEach(function(u,i){
      Object.keys(labels).forEach(function(front){
        choices.push({id:front+i,t:function(X){return X.name(u.id)+' · '+labels[front];},
          hide:function(X){return !X.up(u.id)||formation(X,u).front===front||front==='hunt'&&X.f.free;},
          ok:function(X){return order(X,u.id,front);}});
      });
    });
    var orders={x:function(X){return 'A runner waits at the foot of the signal tower. Move one squad. Orders stand until changed. Once the mask flees, hunters return to the wall.\n\n'+available(X).map(function(a){return a.name+' · '+duty(X,a.id);}).join('\n');},ch:choices};
    return [
      {id:'orders',i:'🚩',t:'Redirect a squad',place:'Signal relay',at:'*',from:2,to:7,
        why:function(X){return X.rank<3?'Needs Chūnin rank.':!available(X).length?'No squad can answer.':'';},
        stages:Array(5).fill(orders)},
      {id:'subdue',i:'🦊',t:'Face the Nine-Tails alone',place:'In the path of the fox',from:2,to:12,
        why:function(X){return S.level<75?'Needs level 75. No sealing technique required.':'';},
        stages:[{x:'One paw lands on either side of you. Beyond the trees, the road north is empty. Force the fox down and drive it into the wilderness before anyone has to take it inside them.',ch:[
          {id:'overpower',t:'Break its charge and drive it north',fight:{name:'The Nine-Tails',tier:'S',adj:15,lv:95,title:'🦊 Nine tails against one'},
           ok:function(X){var back=X.f.rescue&&X.f.rescue.kind==='withdraw',msg=result(X,true);if(back)return msg;X.f.subdued=1;X.f.free=1;X.m.fox=0;X.pts(12);return 'You turn its head at the last instant. A furrow opens from the gate to the river. The fox stays down until you step aside.'+msg;},
           bad:function(X){return result(X,false);}}]}]},
      {id:'laststand',i:'🔥',t:'Take the fatal blow',place:'The altar',from:10,to:12,at:'*',family:function(){return !HEADLESS||!!window.SL_CRISIS_MANUAL;},
       why:function(X){return !X.f.near||!X.up('char_minato_namikaze')?'Reach Minato first.':'';},
       stages:[{x:'Minato has a way to bind the fox to Naruto. Someone has to stand under the claw while he draws the seal. If you step in, you will die.',ch:[
         {id:'save',t:'Sacrifice your life to save Minato (you die)',final:1,excl:'seal',ok:function(X){X.f.plan='sacrifice';X.f.claw=1;X.kill('Gave your life to shield Minato during the Nine-Tails attack');return 'The last stroke closes around Naruto’s navel. The claw never reaches his father.';}}]}]}
    ];
  }
  return {routes:routes,units:units,duty:duty,tick:tick,result:result,available:available,rescue:rescue,
    withdraw:function(X){return respond(X,'withdraw');},delay:function(X){return respond(X,'delay');}};
})();
