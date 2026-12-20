/* ---------- v0.3.0 characters & relationships: faces + emotions on every card, 16 interactions (romance only with the opposite sex,
   platonic with anyone), canon characters often born as your parents or siblings, clan marriage alliances create a real spouse. ---------- */
var SOC_ACTS=[ // k, label, kinds (c=canon, f=family, r=romance), cost: 'rel' | 'train' | 'none'
  ['talk','💬 Talk','cf'],['meal','🍜 Share a meal','cf'],['gift','🎁 Give a gift','cf'],['train','🏋 Train together','cf'],['fight','⚔️ Spar','c'],['advice','🧠 Ask for advice','cf'],
  ['compliment','🙌 Compliment','cf'],['favour','🆘 Ask a favour','cf'],['prank','😜 Prank','cf'],['apologize','🕊️ Apologize','cf'],['insult','😤 Insult','cf'],
  ['befriend','🤝 Befriend','c'],['rival','🔥 Declare rival','c'],['flirt','💘 Flirt','r'],['court','💞 Ask out','r'],['kill','🗡️ Duel to the death','c']];
var SOC_MEAL=200,SOC_GIFT=1000;
function socEmo(rel,o){o=o||{};var y=curYear();if(o.emo&&o.emo.y===y)return o.emo.e;return faceEmo(rel,{dead:o.dead});}
function socSet(o,e){o.emo={e:e,y:curYear()};}
function socEmoChip(e){return '<span class="chip emo emo-'+e+'">'+FACE_EMO_LABEL[e]+'</span>';}
function socRomanceOK(x){return typeof courtable==='function'&&courtable(x);}
function socFam(id){return S.family.filter(function(f){return f.id===id;})[0];}
function socMenu(kind,id){ // kind 'c' canon char id, 'f' family member id
  var who=kind==='c'?CHAR[id]:socFam(id);if(!who)return;
  var _deadKey=kind==='c'?id:(who.charId||who.id);
  if((kind==='f'&&!who.alive)||(window.WLEDGER&&window.WLEDGER.isDead(_deadKey))){
    var _drec=window.WLEDGER?window.WLEDGER.getDeath(_deadKey):null;
    var _dp=(typeof window._portraitHTML==='function')?window._portraitHTML(who,{size:'md',dead:true}):'';
    var _dh='<div class="soc-h">'+_dp+'<div><b>'+esc(who.name)+'</b><div class="muted">🕯️ Deceased'+(_drec&&_drec.year!=null?' · Year '+_drec.year:'')+(_drec&&_drec.cause?' · '+esc(_drec.cause):'')+'</div></div></div><div class="muted" style="margin-top:8px">The dead do not answer. Their passing is recorded permanently in the world ledger.</div>';
    queueModal({title:'🕯️ '+who.name,html:_dh,choices:[{text:'Close'}]});
    return;
  }
  var n=kind==='c'?npc(id):who,rel=n.rel||0,e=socEmo(rel,n);
  var acts=SOC_ACTS.filter(function(a){if(a[2].indexOf(kind)>=0)return true;if(a[2]==='r'&&kind==='c'&&socRomanceOK(who))return true;return false;});
  acts=acts.filter(function(a){if(a[0]==='kill')return !!(window.KS&&KS.canDuel(who));if(a[0]==='apologize')return rel<10;if(a[0]==='befriend')return n.st!=='friend';if(a[0]==='rival')return n.st!=='rival';return true;});
  var _sp=(typeof window._portraitHTML==='function')?window._portraitHTML(who,{size:'md',dead:kind==='f'&&!who.alive}):'';
  var _wlRx=window.WLEDGER?window.WLEDGER.getReactionsFor(kind==='c'?id:(who.charId||who.id)):[];
  var _wlVen=S&&S.ledger&&S.ledger.vendettas&&S.ledger.vendettas[kind==='c'?id:(who.charId||who.id)];
  var _wlBox=(_wlVen&&_wlVen.active||_wlRx.length)?('<div class="card" style="margin:6px 0;padding:8px;border-color:rgba(217,83,79,.4);font-size:12px">'+(_wlVen&&_wlVen.active?'<div style="color:var(--bad);font-weight:700">🩸 Active Vendetta: '+esc(_wlVen.reason)+'</div>':'')+(_wlRx.length?'<div class="muted" style="margin-top:2px">“'+esc(_wlRx[_wlRx.length-1].line)+'”</div>':'')+'</div>'):'';
  var h='<div class="soc-h">'+_sp+'<div><b>'+esc(who.name)+'</b><div class="muted">'+esc(kind==='c'?(who.role||''):who.role)+' · age '+(kind==='c'?charAgeIn(who,curYear()):who.age)+'</div>'+socEmoChip(e)+(n.st?'<span class="chip">'+esc(n.st)+'</span>':'')+relBar(rel)+'</div></div>'+_wlBox+
    '<div class="muted" style="margin:6px 0">💬 '+relLeft()+' talks · 🏋 '+trainLeft()+' training left this year · '+fmt(S.ryo)+' ryō</div><div class="soc-g">'+
    acts.map(function(a){var dis=socCost(a[0])==='rel'&&relLeft()<=0||socCost(a[0])==='train'&&trainLeft()<=0||a[0]==='gift'&&S.ryo<SOC_GIFT||a[0]==='meal'&&S.ryo<SOC_MEAL;
      return '<button class="btn soc-b" data-soc="'+a[0]+'"'+(dis?' disabled':'')+'>'+a[1]+(a[0]==='gift'?'<small>'+fmt(SOC_GIFT)+' ryō</small>':a[0]==='meal'?'<small>'+SOC_MEAL+' ryō</small>':'')+'</button>';}).join('')+'</div>';
  queueModal({title:'💬 '+who.name,html:h,choices:[{text:'Close'}],bind:function(){Array.prototype.forEach.call($('mbox').querySelectorAll('[data-soc]'),function(b){b.onclick=function(){var a=b.getAttribute('data-soc');modalOn=false;$('modal').classList.remove('on');modalQ=[];socAct(kind,id,a);};});}});
}
function socCost(a){return a==='train'?'train':(a==='fight'||a==='kill'||a==='court')?'none':'rel';}
function socAct(kind,id,a){
  if(!S||!S.alive)return;
  var _who0=kind==='c'?CHAR[id]:socFam(id);
  if(_who0&&((kind==='f'&&!_who0.alive)||(window.WLEDGER&&window.WLEDGER.isDead(kind==='c'?id:(_who0.charId||_who0.id))))){toast(_who0.name+' is deceased.');return;}
  if(kind==='c'&&['talk','train','fight','kill','befriend','rival'].indexOf(a)>=0){var n0=npc(id);charAct(id,a);if(a==='talk'||a==='befriend')socSet(n0,n0.rel>=30?'happy':'neutral');if(a==='rival')socSet(n0,'angry');return;}
  if(kind==='c'&&a==='court'){courtChar(id);return;}
  var who=kind==='c'?CHAR[id]:socFam(id);if(!who)return;var n=kind==='c'?npc(id):who,nm=who.name.split(' ')[0],line='',hk=(kind==='c'&&who.hooks)||{};
  if(kind==='c'&&!charMeetable(who)){toast(who.name+' is not around this year.');return;}
  if(kind==='f'&&!who.alive)return;
  if(socCost(a)==='train'){if(!useTrain())return;}else if(socCost(a)==='rel'){if(!useRel())return;}
  function add(lo,hi){n.rel=clamp((n.rel||0)+ri(lo,hi),-100,100);}
  if(kind==='f'&&a==='talk'){add(3,8);socSet(n,'happy');line=pickA(['You talked for hours. '+nm+' smiled more than usual.','You caught up with '+nm+' over tea.',''+nm+' told you old stories about the clan.']);}
  if(kind==='f'&&a==='train'){var k=pickA(['ninjutsu','taijutsu','chakra_control','speed']);S.stats[k]=clamp(S.stats[k]+ri(1,3),0,100);add(3,6);socSet(n,'happy');line=nm+' drilled you hard. Your '+STAT_LABEL[k]+' improved.';}
  if(a==='meal'){S.ryo-=SOC_MEAL;add(4,9);S.happiness=clamp(S.happiness+2,0,100);socSet(n,'happy');line='You shared a bowl of ramen with '+nm+'.';}
  if(a==='gift'){S.ryo-=SOC_GIFT;add(8,15);socSet(n,'happy');line=nm+' accepted your gift'+(n.rel>50?' with a warm smile.':'.');}
  if(a==='advice'){add(2,5);socSet(n,'neutral');if(R()<0.5){S.stats.intelligence=clamp(S.stats.intelligence+1,0,100);line=nm+'’s advice stuck with you (+1 Intelligence).';}else{gainXP(20+S.level*2,'advice');line=nm+' shared what they learned the hard way.';}if(hk.praise&&R()<0.5)line='“'+dlgLine(n,'praise',hk.praise)+'”';}
  if(a==='compliment'){if(R()<0.85){add(3,6);socSet(n,'happy');line=nm+' looked pleased.';}else{add(-3,-1);socSet(n,'neutral');line=nm+' did not believe a word of it.';}}
  if(a==='favour'){if((n.rel||0)>=40){var g=pickA(['ryo','rep','mastery']);if(g==='ryo'){var r=ri(800,3000);S.ryo+=r;line=nm+' lent you '+fmt(r)+' ryō.';}else if(g==='rep'){S.rep+=2;line=nm+' put in a good word for you (+2 reputation).';}else{var mk=pickA(Object.keys(mtEnsure()).filter(function(k){return k.indexOf('eye:')<0;}));mtAdd(mk,25);line=nm+' showed you a trick ('+mtName(mk)+' mastery +25).';}add(-5,-2);socSet(n,'neutral');}
    else{add(-6,-2);socSet(n,'angry');line=nm+' refused. You are not that close.';}}
  if(a==='prank'){if((n.rel||0)>=30&&R()<0.7){add(3,7);socSet(n,'happy');line=nm+' laughed it off and swore revenge.';}else{add(-12,-5);socSet(n,'angry');line=nm+' was not amused.';}}
  if(a==='apologize'){add(5,15);socSet(n,'neutral');line=nm+' accepted your apology'+(n.rel<0?', a little stiffly.':'.');}
  if(a==='insult'){add(-20,-10);socSet(n,'angry');S.stats.willpower=clamp(S.stats.willpower+1,0,100);line=nm+' glared at you.'+(hk.conflict?' “'+dlgLine(n,'warn',hk.conflict)+'”':'');}
  if(a==='flirt'){if(S.sex===sexOf(who)){toast('Romance is only with the opposite sex here.');return;}if(R()<0.45+(n.rel||0)/200){add(5,10);n.crush=1;socSet(n,'happy');line=nm+' blushed.';}else{add(-4,-1);socSet(n,'neutral');line=nm+' changed the subject.';}}
  log((kind==='c'?'👥 ':'🏠 ')+line.replace(/^“|”$/g,''),/refused|not amused|glared|did not/.test(line)?'bad':'info');
  save();render();
  var _ap=(typeof window._portraitHTML==='function')?window._portraitHTML(who,{size:'md',dead:kind==='f'&&!who.alive}):'';
  if(line)queueModal({title:who.name,html:'<div class="soc-h">'+_ap+'<div class="mt" style="margin:0">'+esc(line)+'</div></div>',choices:[{text:'OK'}]});
}
/* romance is only with the opposite sex (platonic options stay open to anyone) */
var _socCourtable=courtable; courtable=function(x){return !!x&&sexOf(x)!==S.sex&&_socCourtable(x);};
/* family grief: when someone in the family dies, the rest of the family is sad that year */
var _socFD=famDeath; famDeath=function(f){var r=_socFD.apply(this,arguments);try{S.family.forEach(function(o){if(o!==f&&o.alive)socSet(o,'sad');});if(S.partner&&S.partner.alive)socSet(S.partner,'sad');S.griefY=curYear();}catch(e){}return r;};
/* ----- canon characters as your family ----- */
function socCanonFamily(){
  if(!S||S.clan==='clanless'||S.flags.canonFam!=null)return;S.flags.canonFam=0;var by=S.by,pool=D.chars.filter(function(c){return c.clan===S.clan&&c.cls==='canon'&&charMeetable(c,by);});
  function age(c){return charAgeIn(c,by);}
  var dads=pool.filter(function(c){return sexOf(c)==='m'&&age(c)>=20&&age(c)<=45;}),moms=pool.filter(function(c){return sexOf(c)==='f'&&age(c)>=19&&age(c)<=42;});
  var sibs=pool.filter(function(c){var a=age(c);return a>=1&&a<=12;});
  var used=0;
  function put(f,c,role){f.charId=c.id;f.name=c.name;f.sex=sexOf(c);f.age=age(c);if(f.born){delete f.born;}f.canon=1;if(role)f.role=role;var nd=f.node&&S.tree[f.node];if(nd){nd.name=c.name;nd.age=f.age;}
    var n=npc(c.id);n.met=1;n.st='family';n.rel=Math.max(n.rel||0,60);n.mt={how:'family',y:by};used++;}
  if(dads.length){var d=pickA(dads),fa=socFam('f_father');if(fa)put(fa,d);}
  if(moms.length){var m=pickA(moms),mo=socFam('f_mother');if(mo)put(mo,m);}
  if(sibs.length){var s=pickA(sibs),sx=sexOf(s),ex=S.family.filter(function(f){return f.sib&&f.age>0&&!f.canon;})[0];
    if(ex)put(ex,s,'Older '+PN({sex:sx}).bro);else{var id='f_sibc',nf={id:id,sex:sx,name:s.name,role:'Older '+PN({sex:sx}).bro,age:age(s),alive:true,rel:ri(50,85),sib:true};S.family.push(nf);
      var nid='n_'+uid();nf.node=nid;S.tree[nid]={id:nid,name:s.name,clan:S.clan,gen:S.gen,parents:(S.tree[S.myNode].parents||[]).slice(),spouse:null,kids:[],alive:true,age:nf.age};
      (S.tree[S.myNode].parents||[]).forEach(function(p){if(S.tree[p])S.tree[p].kids.push(nid);});put(nf,s);}}
  S.flags.canonFam=used;
  if(used)log('👪 Your family: '+S.family.filter(function(f){return f.canon;}).map(function(f){return f.role+' '+f.name;}).join(', ')+'.','info');
}
var _socNL=newLife; newLife=function(o){var r=_socNL.apply(this,arguments);try{socCanonFamily();save();render();}catch(e){}return r;};
/* ----- clan marriage alliance (Kage court) creates a real, visible spouse ----- */
function socAllianceSpouse(cl){
  var c=CLAN[cl];if(!c)return;var sx=S.sex==='f'?'m':'f';
  if(r154Alliance(cl)){S.partner.alliance=cl;marry(true);if(S.partner.node&&S.tree[S.partner.node]){S.tree[S.partner.node].charId=S.partner.charId;S.tree[S.partner.node].sex=S.partner.sex;}if(typeof rxSync==='function')rxSync();return S.partner.name;}
  if(S.age>=18&&(!hasPartner()||S.partner.status!=='married')){
    if(S.partner&&S.partner.alive&&S.partner.status==='dating'){r154End('dating');}
    var famIds=(S.family||[]).map(function(f){return f.charId;}).filter(Boolean);
    var gap=(typeof RX_GAP==='number'?RX_GAP:20);
    var cc=typeof pickCanon==='function'?(pickCanon({clan:cl,sex:sx,minAge:Math.max(18,S.age-15),maxAge:S.age+15,excludeIds:famIds})||pickCanon({clan:cl,sex:sx,minAge:Math.max(18,S.age-gap),maxAge:S.age+gap,excludeIds:famIds})):null;
    var p=genCandidate();p.clan=cl;p.sex=sx;p.name=cc?cc.name:(nameFor(sx)+' '+c.name);if(cc){p.charId=cc.id;p.canon=1;p.kg=(cc.kg||[]).slice();}else{delete p.charId;delete p.canon;}p.village=(cc&&cc.village)||(c.villages[0]||{}).id||S.village;p.blood={};p.blood[cl]=100;p.purity=100;p.age=(cc&&charAgeIn(cc,curYear()))||clamp(S.age+ri(-6,3),18,Math.max(60,S.age+3));p.rel=Math.max(60,cc&&S.npc&&S.npc[cc.id]?S.npc[cc.id].rel||60:60);p.dates=1;p.since=curYear();p.status='dating';p.pers=pickA(['dutiful','proud','gentle','reserved','fierce']);p.alliance=cl;
    S.partner=p;S.cands=[];marry(true);if(p.node&&S.tree[p.node]){S.tree[p.node].charId=p.charId;S.tree[p.node].sex=p.sex;}if(typeof rxSync==='function')rxSync();log('💍 For the alliance you married '+p.name+' of the '+c.name+' clan. You can find them under People → Partner and in your family tree.','good');return p.name;}
  var rel=S.kids.filter(function(k){return k.alive&&k.age>=18&&!k.spouse;})[0]||S.family.filter(function(f){return f.alive&&f.sib&&f.age>=18&&!f.spouse;})[0];
  if(rel){var sx2=sexOf(rel)==='f'?'m':'f',famIds2=(S.family||[]).map(function(f){return f.charId;}).filter(Boolean);
    var cc2=typeof pickCanon==='function'?(pickCanon({clan:cl,sex:sx2,minAge:Math.max(18,rel.age-12),maxAge:rel.age+12,excludeIds:famIds2})||pickCanon({clan:cl,sex:sx2,minAge:18,excludeIds:famIds2})):null;
    var sp=cc2?cc2.name:(nameFor(sx2)+' '+c.name);rel.spouse={name:sp,clan:cl,sex:sx2,charId:cc2?cc2.id:null,canon:cc2?1:0};
    var nd=rel.node&&S.tree[rel.node];if(nd){var sid='n_'+uid();S.tree[sid]={id:sid,name:sp,clan:cl,gen:nd.gen,parents:[],spouse:rel.node,kids:[],alive:true,age:cc2?charAgeIn(cc2,curYear()):Math.max(18,rel.age+ri(-3,3))};nd.spouse=sid;}
    log('💍 For the alliance, your '+(rel.role?rel.role.toLowerCase():PN(rel).son)+' '+rel.name+' married '+sp+' of the '+c.name+' clan.','good');return sp;}
  log('💍 The '+c.name+' clan accepted the alliance; a match will be arranged when someone in your family comes of age.','info');S.flags.allianceDue=cl;return null;}
if(typeof kpAct==='function'){var _socKP=kpAct;kpAct=function(id,act){var before=S?S.ryo:0;var r=_socKP.apply(this,arguments);try{if(act==='marry'&&S&&S.ryo<before)socAllianceSpouse(id);}catch(e){}return r;};}
/* ----- People tab: faces, emotions and one Interact button per person ----- */
function socCardFace(kind,o){var rel=o.rel||0,e=socEmo(rel,o);var pTarget=kind==='c'?(CHAR[o.cid]||o.cid):o;var face=(typeof window._portraitHTML==='function')?window._portraitHTML(pTarget,{dead:o.alive===false}):'';return {face:face,chip:o.alive===false?'':socEmoChip(e)};}
