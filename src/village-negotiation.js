/* ---------- Warring States village charter & negotiated memberships ---------- */
/* Extends the founding and clan-diplomacy engines. Player may establish a village before year 0; the rest of the world remains in its era. */
var VN_ID='vf_own', VN_AP=4;
function vnIs(s){s=s||S;return !!(s&&s.vf&&s.vf.done&&s.vf.k==='own'&&s.vf.neg&&s.village===VN_ID);}
function vnName(s){return s&&s.vf&&s.vf.n||'Hidden Village';}
function vnRegister(s){
  if(vnIs(s)){var v=s.vf;VILLAGES[VN_ID]={n:vnName(s),s:vnName(s).replace(/gakure$/i,''),kage:v.ttl||'Kage',e:v.g||'🏯'};return true;}return false;
}
function vnState(){var v=vfS();v.treaties=v.treaties||{};if(v.talkYear!==curYear()){v.talkYear=curYear();v.talkAP=VN_AP;}if(v.talkAP==null)v.talkAP=VN_AP;return v;}
function vnEarlyBlock(){if(wsDiverged())return 'The clans rejected village founding for this life.';if(!S||!S.alive)return 'Not alive';var v=vfS();if(v.done)return 'You already made your founding choice.';if(!wsEra())return vfBlock();if(S.age<18)return 'You must be 18+ to found a village.';if(!vfHead())return 'Only the clan head can negotiate a village charter.';return '';}
function vnBlock(){return vnIs(S)?(S.alive&&S.rank==='kage'?'':'Only the village leader may negotiate treaties.'):vnEarlyBlock();}
function vnCandidates(){if(!S)return [];var v=vfS(),home=v.home||S.village;return D.clans.filter(function(c){
  if(c.id===S.clan||c.id==='clanless'||c.id==='clan_otsutsuki'||!CLAN[c.id]||(v.cl||[]).indexOf(c.id)>=0)return false;
  if(typeof cdpFused==='function'&&cdpFused(c.id))return false;
  return (c.villages||[]).some(function(x){return x.id===home;})||(typeof cdpState==='function'&&['ally','vassal','truce'].indexOf(cdpState(c.id))>=0)||(S.rel[c.id]||0)>=15;
}).map(function(c){return c.id;}).sort(function(a,b){return cname(a).localeCompare(cname(b));});}
function vnTerms(t){t=t||{};return {autonomy:clamp(Math.round(Number(t.autonomy)||0),0,2),council:!!t.council,land:!!t.land,protection:!!t.protection,alliance:!!t.alliance,contribution:clamp(Math.round(t.contribution==null?1:Number(t.contribution)||0),0,2)};}
function vnTermsLabel(t){return [ ['Centralized','Shared rule','Clan autonomy'][t.autonomy],t.council?'Council seat':'No guaranteed seat',t.land?'Clan lands protected':'Shared village land',t.protection?'Village protection':'Self-defence',t.alliance?'Mutual alliance':'No mutual pact',['No levy','Standard levy','Major levy'][t.contribution]].join(' · ');}
function vnPreview(c,o){
  var t=vnTerms(o),rel=Math.round(S.rel[c]||0),st=cdpState(c);
  if(vnCandidates().indexOf(c)<0)return {status:'refused',terms:t,reason:'This clan is not available for membership.',score:0};
  var mapWar=false;try{Object.keys(GW_API.clans).forEach(function(k){if(GW_API.clans[k].id===c&&GW_API.rel(k)==='War')mapWar=true;});}catch(e){}
  if(st==='war'||st==='feud'||mapWar)return {status:'refused',terms:t,reason:'Resolve the war or feud through Clan diplomacy before negotiating membership.',score:0};
  var score=rel+(st==='ally'?20:st==='vassal'?14:st==='truce'?4:0)+t.autonomy*9+(t.council?15:0)+(t.land?12:0)+(t.protection?10:0)+(t.alliance?7:0)-t.contribution*10-((rel<0)?8:0);
  var req=35+(cdpPow(c)>=80?8:0),demand=vnTerms(t);
  if(score>=req)return {status:'accepted',terms:t,score:score,reason:'The clan agrees to the charter.'};
  var inc=[['autonomy',2],['council',true],['land',true],['protection',true],['alliance',true],['contribution',0]];
  var delta=[(2-t.autonomy)*9,t.council?0:15,t.land?0:12,t.protection?0:10,t.alliance?0:7,t.contribution*10];
  for(var i=0;i<inc.length&&score<req;i++){if(delta[i]>0){demand[inc[i][0]]=inc[i][1];score+=delta[i];}}
  return score>=req?{status:'counter',terms:t,counter:demand,score:score,reason:'They would join under these revised guarantees.'}:{status:'refused',terms:t,score:score,reason:'Relations are too poor even with generous guarantees.'};
}
function vnMapKeys(c){return Object.keys(GW_API.clans).filter(function(k){return GW_API.clans[k].id===c;});}
function vnRefreshMap(){
  var v=vfS();if(!vnIs(S)||!window.GW_API)return;
  var g=GW_API.build(),keys={};keys[GW_API.mine()]=1;(v.cl||[]).forEach(function(c){vnMapKeys(c).forEach(function(k){keys[k]=1;});});
  var all=g.tiles.filter(function(t){return keys[GW_API.owner(t.id)]&&!(t.lm&&t.lm.cap);}).map(function(t){return t.id;});
  var state=GW_API.ensure();state.vo=state.vo||{};
  // Remove only this village's previous overlay; never touch another faction's territory or clan ownership.
  Object.keys(state.vo).forEach(function(id){if(state.vo[id]===VN_ID)delete state.vo[id];});
  if(!all.length&&v.tile&&g.byId[v.tile])all=[v.tile];
  v.tiles=all;v.tile=v.tile&&all.indexOf(v.tile)>=0?v.tile:(all[0]||null);
  GW_API.found(VN_ID,{n:v.n,g:v.g,c:v.c},all);
}
function vnSyncGov(){
  if(!vnIs(S))return;var v=vfS(),k=kpEnsure(S);if(!k)return;
  (v.cl||[]).forEach(function(c){var r=v.treaties&&v.treaties[c];if(!r||r.status!=='member')return;
    if(r.terms.council){k.seats[c]=1;if(v.seats.indexOf(c)<0)v.seats.push(c);}
  });
  // Guarantee a genuine representative on the standard council for negotiated seats.
  if(typeof cvEnsure==='function'){var z=cvEnsure();if(z){(v.seats||[]).forEach(function(c){if(v.cl.indexOf(c)>=0&&!z.m.some(function(m){return m.role==='clan_head'&&m.cl===c;}))z.m.push(cvMkMember('clan_head',S.village,c,z.m.map(function(m){return m.id;}).filter(Boolean)));});}}
}
function vnMember(c){
  var v=vnState(),r=v.treaties[c];if(!vnIs(S)||!r||r.status!=='accepted')return false;
  v.cl=v.cl||[];v.seats=v.seats||[];v.refused=v.refused||[];
  if(v.cl.indexOf(c)<0)v.cl.push(c);r.status='member';r.joined=curYear();
  v.refused=v.refused.filter(function(x){return x!==c;});
  if(r.terms.council&&v.seats.indexOf(c)<0)v.seats.push(c);
  // A membership treaty replaces outside clan diplomacy with a formal alliance.
  cdpSet(c,'ally',{oath:'village charter'});S.rel[c]=clamp((S.rel[c]||0)+10,-100,100);
  if(window.GW_API){var m=GW_API.ensure();vnMapKeys(c).forEach(function(key){m.rel[key]='Ally';});}
  vnRefreshMap();vnSyncGov();log('🤝 The '+cname(c)+' ratified the '+v.n+' charter. '+vnTermsLabel(r.terms)+'.','good');save();return true;
}
function vnOffer(c,o){
  var why=vnBlock();if(why)return {status:'refused',reason:why};var v=vnState();
  if(v.talkAP<=0)return {status:'refused',reason:'No negotiation actions left this year.'};
  if(v.treaties[c]&&v.treaties[c].status==='member')return {status:'member',reason:'Already a member.'};
  var r=vnPreview(c,o);if(vnCandidates().indexOf(c)<0)return r;
  v.talkAP--;r.year=curYear();v.treaties[c]=r;
  log('📜 '+cname(c)+': '+r.reason,'info');
  if(r.status==='accepted'&&vnIs(S))vnMember(c);
  save();return r;
}
function vnAcceptCounter(c){var why=vnBlock();if(why)return false;var v=vnState(),r=v.treaties[c];if(!r||r.status!=='counter'||!r.counter)return false;
  // Their counteroffer is binding until diplomacy changes. Revalidate before signing.
  var p=vnPreview(c,r.counter);if(p.status!=='accepted')return false;
  r.terms=vnTerms(r.counter);r.status='accepted';r.year=curYear();delete r.counter;log('🤝 Agreed to the '+cname(c)+' counteroffer.','good');if(vnIs(S))vnMember(c);save();return true;}
function vnWithdraw(c){if(vnBlock())return false;var r=vnState().treaties[c];if(!r||r.status==='member')return false;r.status='withdrawn';save();return true;}
var _vnFound=vfFoundOwn;
vfFoundOwn=function(o){
  o=o||{};if(!o.negotiated&&!wsEra())return _vnFound.apply(this,arguments);
  var why=vnEarlyBlock();if(why){toast(why);return false;}var v=vnState();if(!v.ch){toast('You need the daimyō’s charter first.');return false;}
  // Every chosen clan must sign; use the existing founding pipeline for identity, title, charter, and the land hook.
  var accepted=Object.keys(v.treaties).filter(function(c){return v.treaties[c].status==='accepted'&&vnPreview(c,v.treaties[c].terms).status==='accepted';});
  var oldInvite=vfInvite;vfInvite=function(){return accepted.map(function(c){return [c,'yes'];});};
  var ok=false;try{ok=_vnFound({n:o.n,g:o.g,ttl:String(o.ttl||'').replace(/[<>&"]/g,'').slice(0,14)||null,force:true,only:accepted,seats:false,marry:false});}finally{vfInvite=oldInvite;}
  if(!ok)return false;v=vfS();v.neg=1;v.cl=[];v.seats=[];v.refused=[];S.village=VN_ID;vnRegister(S);
  S.rank='kage';if(S.pol){S.pol.seat=null;S.pol.kageFrom=curYear();}p4ensure(S);S.kp=null;S.cv=null;S.world=null;
  accepted.forEach(vnMember);vnRefreshMap();vnSyncGov();save();render();return true;
};
/* Existing ranks, civil government, council, treasury and succession operate on the custom village. Keep the world map era separate. */
var _vnWsOn=wsOn;wsOn=function(){return !vnIs(S)&&_vnWsOn.apply(this,arguments);};WS.active=wsOn;WS.ended=function(){return !wsEra();};
var _vnWsYear=wsYear;wsYear=function(){if(vnIs(S)){if(!wsEra()&&S.ws&&S.ws.end==null)S.ws.end=curYear();return;}return _vnWsYear.apply(this,arguments);};WS.year=wsYear;
var _vnGwWS=gwWS;gwWS=function(){if(GW_API.forceWS!=null)return _vnGwWS.apply(this,arguments);if(vnIs(S)&&wsEra())return true;return _vnGwWS.apply(this,arguments);};GW_API.ws=gwWS;
var _vnGwDisp=gwDisp;gwDisp=function(id){if(vnIs(S)&&wsEra()&&S.gw&&S.gw.vo&&S.gw.vo[id]===VN_ID)return 'v_'+VN_ID;return _vnGwDisp.apply(this,arguments);};GW_API.disp=gwDisp;
var _vnGwMe=gwMe;gwMe=function(){return vnIs(S)?'v_'+VN_ID:_vnGwMe.apply(this,arguments);};
var _vnKpList=kpList;kpList=function(s){s=s||S;if(vnIs(s))return [s.clan].concat(s.vf.cl||[]).filter(function(c,i,a){return c!=='clanless'&&CLAN[c]&&a.indexOf(c)===i;});return _vnKpList.apply(this,arguments);};
var _vnVfYear=vfYear;vfYear=function(){if(!vnIs(S))return _vnVfYear.apply(this,arguments);if(!S.alive)return;
  var v=vnState(),k=kpEnsure(S),income=0,cost=0,departs=[];
  (v.cl||[]).forEach(function(c){var r=v.treaties[c];if(!r||r.status!=='member')return;if(k&&k.clans[c]&&k.clans[c].def){departs.push(c);r.status='departed';return;}
    income+=r.terms.contribution*800;cost+=(r.terms.protection?450:0)+(r.terms.land?150:0);
    if(k&&k.clans[c]&&r.terms.autonomy===2&&R()<0.3)kpAdd(c,1,'Autonomy in the village charter',0);
  });
  departs.forEach(function(c){v.cl=v.cl.filter(function(x){return x!==c;});v.seats=v.seats.filter(function(x){return x!==c;});if(k){delete k.seats[c];}cdpSet(c,'neutral');vnMapKeys(c).forEach(function(key){delete GW_API.ensure().rel[key];});log('🚪 The '+cname(c)+' withdrew from the village charter.','bad');});
  var treasury=typeof cvTr==='function'&&cvTr();if(treasury){treasury.g+=income-cost;}S.ryo+=2000;v.lastTreatyBudget={year:curYear(),income:income,cost:cost};
  vnRefreshMap();vnSyncGov();save();
};
var _vnRemap=remapLife;remapLife=function(s){vnRegister(s);return _vnRemap.apply(this,arguments);};
var _vnCont=continueAs;continueAs=function(){var keep=vnIs(S)?JSON.parse(JSON.stringify(S.vf)):null,ghost=keep?JSON.parse(JSON.stringify(S.gw||{})):null;var r=_vnCont.apply(this,arguments);if(r&&keep&&S){S.vf=keep;S.village=VN_ID;S.gw=ghost;vnRegister(S);vnRefreshMap();vnSyncGov();save();render();}return r;};try{famAPI.continueAs=continueAs;}catch(e){}
/* ---- Existing modal workflow: negotiate before founding, and continue inviting after foundation. ---- */
function vnEditor(c){
  if(HEADLESS)return;var v=vnState(),r=v.treaties[c],t=r&&r.terms||vnTerms({autonomy:1,land:true,protection:true,alliance:true,contribution:1});
  function opt(id,labels,value){return '<label>'+id+'</label><select id="vn-'+id+'">'+labels.map(function(l,i){return '<option value="'+i+'"'+(i===value?' selected':'')+'>'+l+'</option>';}).join('')+'</select>';}
  function check(k,label){return '<label style="display:block;margin:7px 0"><input type="checkbox" id="vn-'+k+'"'+(t[k]?' checked':'')+'> '+label+'</label>';}
  var h='<div class="muted">Relations '+Math.round(S.rel[c]||0)+' · '+esc(cdpState(c))+' · '+v.talkAP+' actions this year</div>'+opt('autonomy',['Central administration','Shared rule','Full clan autonomy'],t.autonomy)+check('council','Guarantee a council seat')+check('land','Protect the clan’s land')+check('protection','Village offers protection')+check('alliance','Mutual defence alliance')+opt('contribution',['No levy','Standard levy','Major levy'],t.contribution);
  queueModal({title:'📜 Treaty with the '+cname(c),html:h,choices:[{text:'Send offer',fn:function(){var read=function(k){return $('vn-'+k).checked;};var a=vnOffer(c,{autonomy:+$('vn-autonomy').value,council:read('council'),land:read('land'),protection:read('protection'),alliance:read('alliance'),contribution:+$('vn-contribution').value});vnResponse(c,a);}},{text:'Back',fn:vnNegotiationModal}]});
}
function vnResponse(c,r){if(HEADLESS)return;var h='<div class="muted">'+esc(r.reason)+'</div>';if(r.terms)h+='<div class="card">Your offer: '+esc(vnTermsLabel(r.terms))+'</div>';if(r.counter)h+='<div class="card">Counteroffer: '+esc(vnTermsLabel(r.counter))+'</div>';
  var choices=[];if(r.status==='counter')choices.push({text:'Accept counteroffer',fn:function(){if(!vnAcceptCounter(c))toast('The counteroffer is no longer available.');vnNegotiationModal();}});
  if(r.status==='refused'||r.status==='counter')choices.push({text:'Revise terms',fn:function(){vnEditor(c);}});
  choices.push({text:'Return to invitations',fn:vnNegotiationModal});queueModal({title:cname(c)+' · '+r.status,html:h,choices:choices});
}
function vnNegotiationModal(){
  if(HEADLESS)return;var v=vnState(),why=vnBlock();if(why){toast(why);return;}
  var cs=vnCandidates(),h='<div class="muted">'+v.talkAP+'/'+VN_AP+' negotiations left this year. Every clan answers separately. Accepted offers become binding membership when the village is founded.</div>';
  cs.forEach(function(c){var r=v.treaties[c],st=r?r.status:'not invited';h+='<div class="card"><b>'+esc(cname(c))+'</b> <span class="chip">'+esc(st)+'</span><div class="muted">Relations '+Math.round(S.rel[c]||0)+(r&&r.terms?' · '+esc(vnTermsLabel(r.terms)):'')+'</div><button class="btn" data-vn-edit="'+esc(c)+'">'+(r&&r.status==='counter'?'Review terms / counteroffer':'Negotiate terms')+'</button>'+(r&&r.status==='counter'?'<button class="btn" data-vn-accept="'+esc(c)+'">Accept counteroffer</button>':'')+(r&&r.status==='accepted'?'<button class="btn" data-vn-withdraw="'+esc(c)+'">Withdraw invitation</button>':'')+'</div>';});
  if(!cs.length)h+='<div class="card muted">No eligible clans. Improve your relations through clan diplomacy.</div>';
  var ch=[];if(!v.done)ch.push({text:'Found village with signed clans',fn:vnIdentityModal});ch.push({text:'Close'});
  queueModal({title:'🤝 Clan invitations & treaties',html:h,choices:ch,bind:function(){['edit','accept','withdraw'].forEach(function(a){Array.prototype.forEach.call($('mbox').querySelectorAll('[data-vn-'+a+']'),function(b){b.onclick=function(){var c=b.getAttribute('data-vn-'+a);if(a==='edit')vnEditor(c);if(a==='accept'){if(!vnAcceptCounter(c))toast('Counteroffer expired.');vnNegotiationModal();}if(a==='withdraw'){vnWithdraw(c);vnNegotiationModal();}nextModal();};});});}});
}
function vnIdentityModal(){
  var v=vnState(),yes=Object.keys(v.treaties).filter(function(c){return v.treaties[c].status==='accepted';});
  var h='<div class="muted">Signed clans: '+esc(yes.map(cname).join(', ')||'None — your own clan will start the village alone.')+'</div><label>Village name</label><input id="vn-name" maxlength="18" placeholder="Kazegakure"><label>Symbol</label><select id="vn-symbol">'+VF_SYM.map(function(g){return '<option>'+g+'</option>';}).join('')+'</select><label>Kage title</label><input id="vn-title" maxlength="14" placeholder="Fūkage">';
  queueModal({title:'🏯 Found your hidden village',html:h,choices:[{text:'Ratify founding charter',fn:function(){vfFoundOwn({n:$('vn-name').value,g:$('vn-symbol').value,ttl:$('vn-title').value,negotiated:true});}},{text:'Back to invitations',fn:vnNegotiationModal}]});
}
function vnOpen(){if(HEADLESS)return;var b=vnBlock();if(b){toast(b);return;}var v=vnState();if(v.done||v.ch){vnNegotiationModal();return;}
  queueModal({title:'📜 Founding charter',text:'Choose how to secure the daimyō’s charter. Afterwards, negotiate individually with the clans.',choices:vfCharterOpts().filter(function(o){return o[2];}).map(function(o){return {text:o[1],fn:function(){if(vfCharter(o[0]))vnNegotiationModal();}};}).concat([{text:'Not now'}])});}
vfOwnModal=vnOpen;
var _vnCard=vfCardHTML;vfCardHTML=function(){
  var v=vfS();if(!v)return '';if(vnIs(S)){var h=_vnCard.apply(this,arguments),m=(v.cl||[]).map(function(c){var r=v.treaties&&v.treaties[c];return '<div class="card"><b>'+esc(cname(c))+'</b><div class="muted">'+esc(r&&r.terms?vnTermsLabel(r.terms):'Member clan')+'</div></div>';}).join('');
    return h+'<div class="card"><b>📜 Village charter</b><div class="muted">Manage the founding agreements; village-wide government, treasury, ranks and council are in Ninja → Ranks & politics.</div>'+(v.lastTreatyBudget?'<div class="muted">Treaty levy '+fmt(v.lastTreatyBudget.income)+' ryō · upkeep '+fmt(v.lastTreatyBudget.cost)+' ryō / year</div>':'')+m+'<button class="btn" data-vn-open>🤝 Invite clans & negotiate</button></div>';}
  if(wsEra()&&!v.done){var b=vnEarlyBlock();return '<div class="card"><b>🏯 Establish a hidden village</b><div class="muted">Create a village during the Warring States, with individual clan treaties and a functioning council.</div><button class="btn" data-vn-open'+(b?' disabled':'')+'>🏯 Found a village'+(b?' · '+esc(b):'')+'</button></div>';}
  return _vnCard.apply(this,arguments);
};
var _vnClan=mnClan;mnClan=function(){var r=_vnClan.apply(this,arguments);try{var b=$('main').querySelector('[data-vn-open]');if(b)b.onclick=function(){if(!modalOn)vnOpen();};}catch(e){}return r;};
VF.foundOwn=vfFoundOwn;VF.year=vfYear;VF.earlyBlock=vnEarlyBlock;VF.negotiation={candidates:vnCandidates,preview:vnPreview,offer:vnOffer,acceptCounter:vnAcceptCounter,withdraw:vnWithdraw,terms:function(c){return vnState().treaties[c]||null;},state:vnState,open:vnOpen,member:vnIs,refreshMap:vnRefreshMap};VF.card=function(){return vfCardHTML();};
