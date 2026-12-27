/* Hidden Konoha whisper: Tobirama's secret sons (tobirama-rumor.js).
   A rare, optional rumor during early Konoha, once per life.
   It is an unconfirmed tea-house whisper, never a canon claim.
   Window: years 26-32. Sakumo Hatake is born in year 20 and Jiraiya in year 24,
   so both can be young boys while Tobirama (dies 32) can still be watching them.
   Years 4-22 are too early: Jiraiya is not born yet, and Sakumo only from year 20.
   State: S.tobRumor={seen,year,choice,dead}. Does not touch frozen events or character books. */
(function(){
  var FROM=26, TO=32, CHANCE=0.28;
  function st(){if(!S)return null;if(!S.tobRumor||typeof S.tobRumor!=='object')S.tobRumor={};return S.tobRumor;}
  function deadTobirama(y){
    y=y==null?curYear():y;
    try{if(typeof canonAlive==='function')return !canonAlive('char_tobirama_senju',y);}catch(e){if(window.SL_DEBUG)throw e;}
    if(S&&S.killed&&S.killed.char_tobirama_senju!=null&&S.killed.char_tobirama_senju<=y)return true;
    return false;
  }
  function boysHere(y){
    try{
      if(typeof canonAlive==='function')return canonAlive('char_sakumo_hatake',y)&&canonAlive('char_jiraiya',y);
    }catch(e){if(window.SL_DEBUG)throw e;}
    return y>=24;
  }
  function crisisBusy(){
    try{if(window.CRISIS&&typeof CRISIS.active==='function'&&CRISIS.active())return true;}catch(e){if(window.SL_DEBUG)throw e;}
    return !!(S&&S.crisis&&S.crisis.active);
  }
  function eligible(){
    if(!S||!S.alive)return false;
    if(S.village!=='village_konoha')return false;
    if(S.canonId==='char_tobirama_senju')return false;
    if((S.age||0)<6)return false;
    var y=curYear();
    if(y<FROM||y>TO)return false;
    if(!boysHere(y))return false;
    var t=st();
    if(t&&t.seen)return false;
    if(crisisBusy())return false;
    if(window.WS&&typeof WS.active==='function'&&WS.active())return false;
    return true;
  }
  function bump(stat,n){
    if(!S.stats||typeof S.stats!=='object')S.stats={};
    S.stats[stat]=Math.max(0,(S.stats[stat]||0)+n);
  }
  function intro(dead){
    if(dead){
      return 'In a Konoha tea house, the midwives lower their voices. Old Senju whispers still go round: two silver-haired boys, young Sakumo Hatake and young Jiraiya, have the same pale hair and the same crimson marks on their faces. People say the late Tobirama used to watch them from the shadows, and nobody ever wrote down why. It is only a rumor.';
    }
    return 'In a Konoha tea house, an archive clerk leans in over the cups. Midwives and regulars whisper about two silver-haired boys, young Sakumo Hatake and young Jiraiya: the same pale hair, the same crimson marks on their faces. They say Tobirama Senju quietly keeps an eye on both of them from the shadows. Nobody will say it is true. It is only a rumor.';
  }
  function finish(choice,text,kind){
    var t=st();
    t.choice=choice;
    t.done=1;
    log(text,kind||'info');
    try{save();}catch(e){if(window.SL_DEBUG)throw e;}
  }
  function choices(dead){
    var ask=dead
      ? {text:'🗣️ Ask an old Senju what the late Tobirama used to say',fn:function(){
          S.rep=Math.max(0,(S.rep||0)+2);
          finish('ask','You ask an old Senju about the whisper. They look away and say only, "The late Tobirama kept his own counsel." Nobody confirms it, and nobody denies it.','info');
        }}
      : {text:'🧊 Bring it up to Tobirama directly',fn:function(){
          S.rep=Math.max(0,(S.rep||0)+3);
          bump('willpower',1);
          try{if(typeof stAddRel==='function')stAddRel('char_tobirama_senju',2);}catch(e){if(window.SL_DEBUG)throw e;}
          finish('ask','Tobirama gives you an icy, sharp look. He does not deny it. "Focus on your training, shinobi." Then he is already walking away.','info');
        }};
    return [
      {text:'📜 Check the sealed Senju registry',fn:function(){
        bump('intelligence',1);
        bump('perception',1);
        finish('registry','In the sealed Senju registry you find one line of redacted ink, closed with Tobirama\'s personal seal. The names under the ink cannot be read. It proves nothing, and it is hard to forget.','info');
      }},
      ask,
      {text:'🍵 Laugh it off at the tea house',fn:function(){
        S.rep=Math.max(0,(S.rep||0)+4);
        finish('laugh','You laugh the whisper off with the tea-house regulars. They like you for not turning gossip into trouble, and the story stays a story.','good');
      }},
      {text:'🤫 Keep the whisper to yourself',fn:function(){
        finish('keep','You keep the whisper to yourself. Later you write it in your memory of Konoha: two silver-haired boys, and a rumor nobody could prove.','info');
      }}
    ];
  }
  function open(force){
    if(!S||!S.alive)return false;
    var t=st();
    if(t.seen&&!force)return false;
    if(!force&&!eligible())return false;
    var y=curYear();
    var dead=deadTobirama(y);
    t.seen=1;
    t.year=y;
    t.dead=dead?1:0;
    var title=dead?'🗣️ Old Senju whispers':'🗣️ A Konoha whisper';
    queueModal({tag:'Rumor',title:title,text:intro(dead),choices:choices(dead)});
    try{save();}catch(e){if(window.SL_DEBUG)throw e;}
    return true;
  }
  function year(){
    if(!eligible())return false;
    if(R()>=CHANCE)return false;
    return open(false);
  }
  var _age=ageUp;
  ageUp=function(){
    var a=S&&S.age;
    var r=_age.apply(this,arguments);
    if(S&&S.alive&&S.age!==a){
      try{year();}catch(e){if(window.SL_DEBUG)throw e;}
    }
    return r;
  };
  window.TOBIRAMA_RUMOR={
    from:FROM,to:TO,chance:CHANCE,
    state:st,eligible:eligible,dead:deadTobirama,
    open:open,year:year,choices:choices,intro:intro
  };
})();
