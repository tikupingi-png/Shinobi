/* ---------- crisis-reasons.js: who has got any business being there ----------
   Some events belong to the whole village: a fox, a war, a man in the sky. Others belong to a handful of people, and a stranger has got no business there.
   For those there is an entry here. ask(def) answers null if this life belongs there: its clan, its family, somebody it is close to, a story it is following, its office.
   Everybody else needs a reason of their own (ways). Whoever has none, or stays at home, isn't there: the night happens without them (crisis.js: unseen),
   and in the morning they hear what everybody hears (heard).
   Whoever is too young for it, or hasn't got a headband yet, isn't there either, whoever they know (doors.js: EVENTS).
     L[id]={who:[ids],near:35,clan:[...],also:fn,text:fn,ways:[{id,t,ok:fn,start:fn(X)}],intro:{way:text},stay:{t,run},heard:fn(end)} */
var REASONS=(function(){
  'use strict';
  var L={};
  function bond(id){return S.npc&&S.npc[id]?Number(S.npc[id].rel)||0:0;}
  function people(){return (S.family||[]).concat(S.kids||[],S.partner?[S.partner]:[]).filter(function(f){return f&&f.alive!==false;});}
  function kin(id){return people().some(function(f){return f.charId===id;});}
  function reading(ev){ // any chapter of a book that leads to this event
    var q=S.quests;if(!q||!window._QUESTS_API||!_QUESTS_API.eventBooks)return false;
    return _QUESTS_API.eventBooks(ev).some(function(b){
      return Object.keys(q.resolved||{}).concat(Object.keys(q.active||{})).some(function(k){return k.indexOf(b+'-')===0;})||!!(q.stories&&q.stories[b]&&Object.keys(q.stories[b]).length);});}
  function pupil(id){var t=S.team&&S.team.sensei;return !!(t&&t.id===id);}
  /* how close this life is to an event: home (family, clan, pupil, reader), friend, or any */
  function close(id){
    var R=L[id]||{},D=DOORS.EVENTS[id]||{},who=(R.who||[]).concat(D.who||[]);
    if((R.clan||[]).concat(D.clan||[]).indexOf(S.clan)>=0||who.some(function(c){return kin(c)||pupil(c);})||reading(id))return 'home';
    return who.some(function(c){return bond(c)>=(R.near||35);})?'friend':'any';}
  function young(id){return DOORS.young(id,S,close(id));}
  function belongs(id){
    var R=L[id];if(!R)return true;
    return S.rank==='kage'||(R.clan||[]).indexOf(S.clan)>=0||(R.who||[]).some(function(c){return kin(c)||bond(c)>=(R.near||35);})||reading(id)||!!(R.also&&R.also());}
  function ask(def){
    if(window.SL_ANYONE)return null; // SL_ANYONE: checks that aren't about this question
    if(young(def.id))return {text:'',ways:[],stay:''}; // nobody asks a child: it happens without them
    var R=L[def.id];if(belongs(def.id))return null;
    return {text:R.text(),ways:R.ways.filter(function(w){return w.ok();}),stay:R.stay&&R.stay.t()||'Go home. It isn’t your business'};}
  function way(id,w){return (L[id]&&L[id].ways||[]).filter(function(x){return x.id===w;})[0]||null;}
  function heard(id,end){var h=DOORS.HEARD[id];return L[id]&&L[id].heard(end)||h&&{title:h[0],text:h[1]}||{title:'What people say',text:'People are talking about it at the market. Everybody knows something different.'};}
  return {young:young,close:close,add:function(id,r){L[id]=r;},list:L,belongs:belongs,ask:ask,way:way,heard:heard,bond:bond,people:people,stay:function(id){var R=L[id];if(R&&R.stay&&R.stay.run)R.stay.run();},intro:function(id,w){return w&&L[id]&&L[id].intro&&L[id].intro[w]||'';}};
})();
window.REASONS=REASONS;
