/* ---------- Cleanup (cleanup.js, v0.4.8): Tiku: remove doubled features and the old dating system ----------
   Inlined after modes.js (CLEANUP placeholder).
   - The old dating system is gone: no more "people who might be right for you", start dating, dates, propose or break up.
     You marry by proposing to a canon character you are close to (People → Interact → 💍 Propose, bond 60+),
     through a yearly arranged marriage offer from your family, or through clan alliances. Old saves: a partner you were
     dating becomes your spouse.
   - Doubled menu entries removed (they stay where they already are): Family tree + Graveyard (People tab),
     Life timeline + Battle log replay + World map (year bar), Clan head powers (Ninja tab card). */
refreshCands=function(){if(S)S.cands=[];};
function clMigrate(s){s=s||S;if(!s)return;s.cands=[];var p=s.partner;if(p&&p.alive&&p.status==='dating'){var keep=S;S=s;try{marry(true);log('💍 You and '+p.name+' got married.','good');}catch(e){}finally{S=keep;}}}
/* canon romance: one step, a proposal */
try{SOC_ACTS.forEach(function(a){if(a[0]==='court')a[1]='💍 Propose';});}catch(e){}
var _clCourt=courtChar;courtChar=function(id){var x=CHAR[id],n=npc(id);if(!x||!courtable(x)){toast('Not available');return;}if(!isMet(x)){toast('You haven’t met '+x.name+' yet.');return;}
  if((n.rel||0)<60){toast('Get closer first (bond 60+)');return;}
  if(R()<clamp(0.35+n.rel/150,0.3,0.95)){_clCourt.apply(this,arguments);if(S.partner&&S.partner.alive&&S.partner.charId===id&&S.partner.status==='dating')marry(true);save();render();}
  else{n.rel=clamp(n.rel-10,0,100);log('💔 '+x.name+' said not yet.','bad');save();render();}};
try{famAPI.courtChar=courtChar;famAPI.refreshCands=refreshCands;}catch(e){}
/* arranged marriage offers instead of a dating screen */
function clArranged(){if(!S||!S.alive||hasPartner()||S.age<20||S.age>40||R()>0.3)return;var p=genCandidate();p.age=clamp(S.age+ri(-4,3),18,45);
  queueModal({title:'💍 An arranged marriage',text:'Your family has found a match: '+p.name+' of the '+cname(p.clan)+', age '+p.age+', '+(p.pers||'kind')+'.',choices:[
    {text:'💍 Accept',fn:function(){p.rel=40;S.partner=p;marry(true);save();render();}},{text:'✋ Decline',fn:function(){log('You turn down the match.','info');}}]});}
var _clAge=ageUp;ageUp=function(){var a=S&&S.age;try{if(S&&S.partner&&S.partner.alive&&S.partner.status==='dating')clMigrate();}catch(e){}var r=_clAge.apply(this,arguments);if(S&&S.alive&&S.age!==a){try{S.cands=[];clArranged();}catch(e){if(window.SL_DEBUG)throw e;}}return r;};
/* People tab: the partner section shows your spouse only */
var _clFam=famPeopleHTML;famPeopleHTML=function(){if(S){S.cands=[];if(S.partner&&S.partner.alive&&S.partner.status==='dating')clMigrate();}var h=_clFam.apply(this,arguments);
  h=h.replace(/<button class="chip actchip" data-a="(dateact|propose|breakup)">[^<]*<\/button>/g,'');
  var i=h.indexOf('<h3>👶 Children</h3>');if(i>0&&!hasPartner()){var j=h.indexOf('<h3>💍 Partner</h3>');var p=S.partner;
    h=h.slice(0,j)+'<h3>💍 Partner</h3>'+(p&&!p.alive?'<div class="muted">You lost '+esc(p.name)+'.</div>':'')+'<div class="muted">'+(S.age<16?'Too young to marry.':'Not married. Propose to a canon character you are close to (Interact → 💍 Propose), wait for an arranged match from your family, or marry for a clan alliance.')+'</div>'+h.slice(i);}
  return h;};
/* doubled menu entries */
var _clMenu=menu;menu=function(){_clMenu();try{var m=$('menu');if(!m||!m.querySelectorAll)return;Array.prototype.forEach.call(m.querySelectorAll('button'),function(b){if(/Family tree|Graveyard|Life timeline|Battle log replay|World map|Clan head powers/.test(b.textContent||''))b.remove();});}catch(e){}};
