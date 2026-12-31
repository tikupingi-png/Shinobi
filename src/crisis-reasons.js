/* ---------- crisis-reasons.js: who has got any business being there ----------
   Some events belong to the whole village: a fox, a war, a man in the sky. Others belong to a handful of people, and a stranger has got no business there.
   For those there is an entry here. ask(def) answers null if this life belongs there: its clan, its family, somebody it is close to, a story it is following, its office.
   Everybody else needs a reason of their own (ways). Whoever has none, or stays at home, isn't there: the night happens without them (crisis.js: unseen),
   and in the morning they hear what everybody hears (heard).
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
  function belongs(id){
    var R=L[id];if(!R)return true;
    return S.rank==='kage'||(R.clan||[]).indexOf(S.clan)>=0||(R.who||[]).some(function(c){return kin(c)||bond(c)>=(R.near||35);})||reading(id)||!!(R.also&&R.also());}
  function ask(def){
    var R=L[def.id];if(window.SL_ANYONE||belongs(def.id))return null; // SL_ANYONE: checks that aren't about this question
    return {text:R.text(),ways:R.ways.filter(function(w){return w.ok();}),stay:R.stay&&R.stay.t()||'Go home. It isn’t your business'};}
  function way(id,w){return (L[id]&&L[id].ways||[]).filter(function(x){return x.id===w;})[0]||null;}
  function heard(id,end){return L[id]&&L[id].heard(end)||{title:'What people say',text:'People are talking about it at the market. Everybody knows something different.'};}
  return {add:function(id,r){L[id]=r;},list:L,belongs:belongs,ask:ask,way:way,heard:heard,bond:bond,people:people,stay:function(id){var R=L[id];if(R&&R.stay&&R.stay.run)R.stay.run();},intro:function(id,w){return w&&L[id]&&L[id].intro&&L[id].intro[w]||'';}};
})();
window.REASONS=REASONS;
