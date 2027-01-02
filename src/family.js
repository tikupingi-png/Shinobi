/* ---------- marriage, children, next generation (v0.2) ---------- */
function uid(p){return (p||'n')+Math.floor(R()*1e9).toString(36)+Math.floor(R()*1e6).toString(36);}
function traitName(t){return String(t).replace(/_/g,' ');}
function statForTrait(t){var h=0;for(var i=0;i<t.length;i++)h+=t.charCodeAt(i);return STATS[h%STATS.length];}
function addTrait(traits,t,stats){if(traits.indexOf(t)>=0)return;traits.push(t);if(stats)stats[statForTrait(t)]=clamp(stats[statForTrait(t)]+2,0,100);}
/* birth traits and heritable gifts for one bloodline; nParents = how many parents carry it (2 or 1) */
function rollBirthTraits(clanId,traits,nParents,stats,scale){
  var c=CLAN[clanId]; if(!c||!c.fam||clanId==='clanless'&&false)return; var f=c.fam; scale=scale||1;
  (f.traits||[]).forEach(function(t){if(R()<(t.chance||0)*scale)addTrait(traits,t.trait,stats);});
  (f.gifts||[]).forEach(function(g){var p=(nParents>=2?g.both:g.one)*scale;if(R()<p)addTrait(traits,g.key.replace(/_chance$/,''),stats);});
  if(f.house&&f.house.main_chance!=null){addTrait(traits,R()<f.house.main_chance?'main_house':'branch_house',stats);}
}
function famInit(){
  var me='n_'+uid();S.myNode=me;S.tree={};
  S.tree[me]={id:me,name:S.name,clan:S.clan,gen:S.gen,parents:[],spouse:null,kids:[],alive:true,age:S.age,self:true};
  var fa=null,mo=null,sibs=[];
  S.family.forEach(function(f){var id='n_'+uid();f.node=id;S.tree[id]={id:id,name:f.name,clan:S.clan,gen:S.gen-1,parents:[],spouse:null,kids:[me],alive:true,age:f.age};});
  var par=S.family.filter(function(f){return !f.sib;});
  if(par.length===2){S.tree[par[0].node].spouse=par[1].node;S.tree[par[1].node].spouse=par[0].node;}
  var kidIds=[me];S.family.forEach(function(f){if(f.sib){S.tree[f.node].gen=S.gen;S.tree[f.node].parents=par.map(function(p){return p.node;});kidIds.push(f.node);S.tree[f.node].kids=[];}});
  S.tree[me].parents=par.map(function(p){return p.node;});
  par.forEach(function(p){S.tree[p.node].kids=kidIds.slice();});
}
function syncTree(){
  var t=S.tree[S.myNode];if(t){t.age=S.age;t.alive=S.alive;t.rank=rankTitle();t.name=S.name;t.mk=S.mk&&S.mk.u&&MKU.ab[S.mk.u.id]?MKU.ab[S.mk.u.id].n:null;t.kg=Object.keys(S.kg).map(function(k){return D.kgs[k].name;});}
  S.kids.forEach(function(k){var n=S.tree[k.node];if(n){n.age=k.age;n.alive=k.alive;}});
  if(S.partner&&S.partner.node&&S.tree[S.partner.node]){S.tree[S.partner.node].age=S.partner.age;S.tree[S.partner.node].alive=S.partner.alive;}
  S.family.forEach(function(f){if(f.node&&S.tree[f.node]){S.tree[f.node].age=f.age;S.tree[f.node].alive=f.alive;}});
}
/* ----- candidates & partners ----- */
function genCandidate(excl){
  var sx=S.sex==='f'?'m':'f';
  if(typeof pickCanon==='function'){
    var famIds=(S.family||[]).map(function(f){return f.charId;}).filter(Boolean).concat(excl||[]);
    if(S.partner&&S.partner.charId)famIds.push(S.partner.charId);
    var pool=pickCanon({village:S.village,sex:sx,minAge:Math.max(16,S.age-12),maxAge:S.age+12,excludeIds:famIds,count:12});
    var cc=pool.filter(function(x){return x.clan!=='clan_otsutsuki'&&(typeof courtable==='function'?courtable(x):true);})[0]||pool.filter(function(x){return x.clan!=='clan_otsutsuki';})[0]||null;
    if(!cc){
      var wide=pickCanon({sex:sx,minAge:Math.max(16,S.age-15),maxAge:S.age+15,excludeIds:famIds,count:12});
      cc=wide.filter(function(x){return x.clan!=='clan_otsutsuki'&&(typeof courtable==='function'?courtable(x):true);})[0]||wide.filter(function(x){return x.clan!=='clan_otsutsuki';})[0]||null;
    }
    if(cc){
      var cClan=cc.clan&&CLAN[cc.clan]?cc.clan:'clanless',cObj=CLAN[cClan]||CLAN.clanless;
      var cAge=charAgeIn(cc,curYear());if(cAge==null)cAge=clamp(S.age+ri(-3,4),16,60);
      var cSt={};STATS.forEach(function(k){cSt[k]=clamp(ri(25,45)+((cObj.mods||{})[k]||0)+(cAge>20?ri(0,8):0),5,85);});
      var cTraits=[];if(cClan!=='clanless')rollBirthTraits(cClan,cTraits,2,cSt);
      var cBlood={};if(cClan!=='clanless')cBlood[cClan]=100;
      return {id:uid('c'),charId:cc.id,canon:1,sex:sx,name:cc.name,clan:cClan,village:cc.village||S.village,age:cAge,alive:true,blood:cBlood,purity:cClan==='clanless'?0:100,
        stats:cSt,traits:cTraits,kg:(cc.kg||[]).slice(),pers:pickA(['kind','fierce','cheerful','serious','witty','shy','loyal','proud']),rel:0,status:'none'};
    }
  }
  var r=R(),clan;
  var clans=D.clans.filter(function(c){return c.id!=='clanless';});
  if(S.clan==='clanless')clan=r<0.5?'clanless':pickA(clans).id;
  else clan=r<0.3?S.clan:r<0.8?pickA(clans).id:'clanless';
  var c=CLAN[clan],pur=clan==='clanless'?0:(R()<(c.fam.p_both||0.6)?100:60);
  var age=clamp(S.age+ri(-3,4),16,60),st={};
  STATS.forEach(function(k){st[k]=clamp(ri(20,40)+((c.mods||{})[k]||0)+(age>20?ri(0,8):0),5,80);});
  var traits=[];if(clan!=='clanless')rollBirthTraits(clan,traits,pur>=100?2:1,st);
  var kg=[];if(clan!=='clanless')(c.awakening||[]).forEach(function(a){if(!a.kg_id||/mangekyo/.test(a.kg_id)||!D.kgs[a.kg_id])return;if(R()<(a.chance_lifetime||0)*mult(a,pur)*(clan==='clan_senju'?1:1))kg.push(a.kg_id);});
  var sn=clan==='clanless'?'':' '+c.name, vs=c.villages;
  return {id:uid('c'),sex:sx,name:nameFor(sx)+sn,clan:clan,village:clan==='clanless'?S.village:vs[0].id,age:age,alive:true,blood:clan==='clanless'?{}:(function(o){o[clan]=pur;return o;})({}),purity:pur,
    stats:st,traits:traits,kg:kg,pers:pickA(['kind','fierce','cheerful','serious','witty','shy','loyal','proud']),rel:0,status:'none'};
}
function refreshCands(){S.cands=[];var used=[];for(var i=0;i<3;i++){var cd=genCandidate(used);if(cd.charId)used.push(cd.charId);S.cands.push(cd);}}
function hasPartner(){return !!(S.partner&&S.partner.alive);}
function meetCand(i){
  if(hasPartner()){toast('You already have someone');return;} var p=S.cands[+i]; if(!p)return;
  p.status='dating';p.rel=25;S.partner=p;S.cands=[];log('💞 You started seeing '+p.name+'.','good');save();render();
}
function dateAct(){
  if(!hasPartner())return; if(!useRel())return; var p=S.partner;
  p.rel=clamp(p.rel+ri(6,14),0,100);S.happiness=clamp(S.happiness+4,0,100);log('💞 You spent time with '+p.name+'.','good');save();render();
}
function breakUp(){if(!S.partner||S.partner.status!=='dating')return;log('💔 You ended things with '+S.partner.name+'.','bad');S.happiness=clamp(S.happiness-6,0,100);S.partner=null;save();render();}
function marry(free){
  var p=S.partner; if(!r154Ready(p)&&!r154Vow(p))return false; p.status='married'; var cost=free?0:Math.min(S.ryo,3000); S.ryo-=cost;
  var pn=r154Node(p);S.tree[pn].spouse=S.myNode;S.tree[S.myNode].spouse=pn;
  var c=CLAN[S.clan],pc=CLAN[p.clan];
  var range=(S.clan!=='clanless'?c.fam.kids:pc.fam.kids)||[1,3]; p.target=ri(range[0],range[1]);
  if(p.clan!=='clanless'){S.rel[p.clan]=clamp((S.rel[p.clan]||0)+10,-100,100);
    if(c.rival&&c.rival.clan===p.clan){S.rel[p.clan]=clamp(S.rel[p.clan]+15,-100,100);S.rel[S.clan]=clamp((S.rel[S.clan]||0)-12,-100,100);log('Your clan is furious that you married into the '+cname(p.clan)+'.','bad');}}
  S.happiness=clamp(S.happiness+12,0,100);S.rep+=2;
  log('💒 You married '+p.name+' ('+cname(p.clan)+').','good');
  return true;
}
function propose(){
  if(!hasPartner())return; var p=S.partner; if(p.status!=='dating')return;
  if(S.age<18||p.age<18){toast('Both must be 18+');return;}
  if(p.rel<60){toast('Get closer first (bond 60+)');return;} if(!useRel())return;
  if(R()<r154Yes(p)){p.status='engaged';p.engaged=curYear();p.rel=clamp(p.rel+5,0,100);S.happiness=clamp(S.happiness+8,0,100);
    log('💍 '+p.name+' said yes. You are engaged!','good');}
  else{p.rel=clamp(p.rel-12,0,100);log('💔 '+p.name+' said not yet.','bad');}
  save();render();
}
function courtable(x){return (x.gen==='peer generation'||x.gen==='older sibling generation')&&S.age>=16&&!hasPartner()&&x.clan!=='clan_otsutsuki'&&charMeetable(x)&&charAgeIn(x)>=16&&Math.abs(charAgeIn(x)-S.age)<=10;}
function courtChar(id){
  var x=CHAR[id],n=npc(id); if(!courtable(x)){toast('Not available');return;} if(!isMet(x)){toast('You haven’t met '+x.name+' yet.');return;} if(n.rel<30){toast('Befriend '+x.name+' first (bond 30+)');return;} if(!useRel())return;
  var st={};STATS.forEach(function(k){st[k]=clamp(TIER_STAT[x.tier||'C']+ri(-6,6),5,100);});
  var cl=x.clan&&CLAN[x.clan]?x.clan:'clanless';
  S.partner={id:'c_'+id,charId:id,name:x.name,clan:cl,village:x.village||S.village,age:rxAge(x),sex:sexOf(x),role:'Dating',dates:1,since:curYear(),alive:true,blood:cl==='clanless'?{}:(function(o){o[cl]=100;return o;})({}),purity:cl==='clanless'?0:100,stats:st,traits:[],kg:x.kg||[],pers:(x.traits||['proud'])[0],rel:n.rel,status:'dating'};
  S.cands=[];log('💞 '+x.name+' agreed to see you.','good');save();render();
}
/* ----- children ----- */
function normalizeBlood(b){
  var out={},ks=[],tot=0;
  if(!b||typeof b!=='object')return out;
  Object.keys(b).forEach(function(k){
    var v=Math.round(Number(b[k])||0);
    if(v>0){out[k]=v;ks.push(k);tot+=v;}
  });
  if(tot<=100)return out;
  var scaled={},rem=[],sum=0;
  ks.forEach(function(k){
    var exact=out[k]*100/tot,fl=Math.floor(exact);
    scaled[k]=fl;sum+=fl;rem.push({k:k,r:exact-fl});
  });
  rem.sort(function(x,y){return y.r-x.r||(out[y.k]-out[x.k]);});
  for(var i=0;sum<100&&i<rem.length;i++){scaled[rem[i].k]++;sum++;}
  ks.forEach(function(k){if(scaled[k]<=0)delete scaled[k];});
  return scaled;
}
function normalizeSaveBlood(s){
  if(!s||typeof s!=='object')return s;
  if(s.blood&&typeof s.blood==='object'){
    s.blood=normalizeBlood(s.blood);
    if(s.clan&&s.clan!=='clanless'&&s.blood[s.clan]!=null)s.purity=s.blood[s.clan];
  }
  if(s.partner&&s.partner.blood)s.partner.blood=normalizeBlood(s.partner.blood);
  if(Array.isArray(s.kids))s.kids.forEach(function(k){if(k&&k.blood)k.blood=normalizeBlood(k.blood);});
  return s;
}
function computeBlood(a,b){
  var A=normalizeBlood(a),B=normalizeBlood(b);
  var keys={};Object.keys(A).concat(Object.keys(B)).forEach(function(k){keys[k]=1;});
  var raw={},cnts={},tot=0;
  Object.keys(keys).forEach(function(X){
    var va=A[X]||0,vb=B[X]||0;
    var cnt=(va>=50?1:0)+(vb>=50?1:0);
    var v=clamp(Math.round((va+vb)/2),0,100);
    if(v>=15){raw[X]=v;cnts[X]=cnt;tot+=v;}
  });
  var out=tot>100?normalizeBlood(raw):raw;
  return {blood:out,cnt:cnts};
}
function myCarry(){return {blood:S.blood,stats:S.stats,kg:Object.keys(S.kg),clan:S.clan};}
function birth(){
  var P=S.partner,A=myCarry(),B={blood:P.blood,stats:P.stats,kg:P.kg||[]};
  var cb=computeBlood(A.blood,B.blood),blood=cb.blood;
  var keys=Object.keys(blood).sort(function(x,y){return blood[y]-blood[x]||(x===S.clan?-1:1);});
  var primary=keys.length?keys[0]:'clanless';
  if(keys.length>1&&blood[keys[0]]===blood[keys[1]]&&A.blood[S.clan])primary=S.clan; // tie: your own clan
  var eligible={};
  keys.forEach(function(X){var f=CLAN[X].fam,n=cb.cnt[X]||0;if(f&&f.elig){var p=n>=2?f.elig.both:n===1?f.elig.one:f.elig.one*0.5;eligible[X]=R()<p;}});
  var st={},pc=CLAN[primary];
  STATS.forEach(function(k){var avg=(A.stats[k]+B.stats[k])/2;st[k]=clamp(Math.round(30+0.2*(avg-30)+((pc.mods||{})[k]||0)+ri(-8,8)),5,70);});
  var traits=[];
  keys.forEach(function(X){rollBirthTraits(X,traits,cb.cnt[X]||1,st,X===primary?1:0.5);});
  var talents=[];(pc.talents||[]).forEach(function(t){if(R()<(t.chance||0))talents.push(t);});
  var dest=rollDestinyFor(blood,eligible);
  // extra inherited KG potential (db: Gold Dust runs in families; Rinnegan/Tenseigan defaults)
  var pk=A.kg.concat(B.kg);
  function par(id){return (A.kg.indexOf(id)>=0?1:0)+(B.kg.indexOf(id)>=0?1:0);}
  var g=par('kg_gold_dust');if(g&&blood.clan_sabaku&&R()<(g>=2?0.08:0.03))dest.kg_gold_dust={per:0.03,cond:['inherited']};
  var rn=par('kg_rinnegan');if(rn&&blood.clan_otsutsuki&&R()<(rn>=2?0.05:0.02))dest.kg_rinnegan={per:0.01,cond:['inherited']};
  var tn=par('kg_tenseigan');if(tn&&(blood.clan_hyuga||blood.clan_otsutsuki)&&R()<0.02*tn)dest.kg_tenseigan={per:0.01,cond:['inherited']};
  var sn=primary==='clanless'?'':' '+CLAN[primary].name;
  var kid={id:uid('k'),name:pickA(FIRST)+sn,clan:primary,blood:blood,eligible:eligible,age:0,alive:true,stats:st,traits:traits,talents:talents,destiny:dest,
    nature:R()<0.6?S.nature:pickA(['fire','water','wind','earth','lightning']),rel:ri(40,80),born:S.age,from:[S.name,P.name],sex:R()<0.5?'f':'m'};
  kid.name=nameFor(kid.sex)+sn;
  var node='n_'+uid();kid.node=node;S.tree[node]={id:node,name:kid.name,clan:primary,gen:S.gen+1,parents:[S.myNode,P.node],spouse:null,kids:[],alive:true,age:0};
  S.tree[S.myNode].kids.push(node);if(P.node&&S.tree[P.node])S.tree[P.node].kids.push(node);
  if(kid.nzAff==null)kid.nzAff=nzKidRoll(kid,false);
  S.kids.push(kid);
  S.happiness=clamp(S.happiness+10,0,100);
  var bl=keys.map(function(X){return cname(X)+' '+blood[X]+'%'+(eligible[X]===false?' (dormant)':'');}).join(' + ')||'no bloodline';
  log('👶 Your '+PN(kid).son+' '+kid.name+' was born to you and '+P.name+'. Blood: '+bl+'.'+(traits.length?' Traits: '+traits.map(traitName).join(', ')+'.':''),'good');
  return kid;
}
function kidClans(k){var ks=Object.keys(k.blood).filter(function(x){return CLAN[x]&&k.blood[x]>=30;}).sort(function(a,b){return k.blood[b]-k.blood[a];});
  if(!ks.length){var any=Object.keys(k.blood).filter(function(x){return CLAN[x];}).sort(function(a,b){return k.blood[b]-k.blood[a];});return any.length?[any[0]]:['clanless'];}
  return ks;}
function kidAct(id){var k=S.kids.filter(function(x){return x.id===id;})[0];if(!k||!k.alive||!FamilyLife.available(k)||!useRel())return;
  k.rel=clamp(k.rel+ri(4,9),0,100);S.happiness=clamp(S.happiness+3,0,100);if(k.age>=4){var s=pickA(STATS);k.stats[s]=clamp(k.stats[s]+ri(1,2),0,70);}
  log('👨‍👧 You spent time with '+k.name+'.','good');save();render();}
/* ----- yearly ----- */
function famYear(){
  S.kids.forEach(function(k){if(!k.alive)return;k.age++;if(k.age>=5&&R()<0.7){var s=pickA(STATS);k.stats[s]=clamp(k.stats[s]+1,0,70);}
    if(R()<0.002){var gone=function(){k.alive=false;S.happiness=clamp(S.happiness-25,0,100);S.trauma=Math.max(S.trauma,80);log('🕯️ Your child '+k.name+' died young.','bad');};if(!MSNEW.shield(k.name,'child',gone))gone();}});
  var p=S.partner;
  if(p&&p.alive){
    p.age++;var dp=p.charId&&TL[p.charId]?0:p.age>70?0.08:p.age>55?0.02:0.003+(S.age>14?0.004:0);
    if(R()<dp){p.alive=false;p.status='widowed';S.happiness=clamp(S.happiness-ri(15,30),0,100);S.trauma=Math.max(S.trauma,Math.max(50,p.rel));log('🕯️ '+p.name+' died'+(p.age>60?' of old age.':' on duty.'),'bad');}
    else if(p.status==='dating'){p.rel=clamp(p.rel-ri(2,6),0,100);if(p.rel<8){log('💔 '+p.name+' drifted away.','bad');S.partner=null;}}
    else if(p.status==='engaged')p.rel=clamp(p.rel+ri(-2,3),0,100);
    else if(p.status==='married'){p.rel=clamp(p.rel+ri(-3,4),0,100);if(p.rel>60)S.happiness=clamp(S.happiness+2,0,100);
      if(S.age>=18&&S.age<=48&&p.age>=18&&p.age<=48&&S.kids.length<(p.target||0)&&R()<(S.kids.length===0?0.4:0.3))birth();}
  }
  if(S.age>=16&&!hasPartner())refreshCands();else if(hasPartner())S.cands=[];
  syncTree();
}
function famOnDeath(){syncTree();}
/* ----- continue as child ----- */
function continueAs(kidId,clanId){
  var old=S,k=old.kids.filter(function(x){return x.id===kidId;})[0]; if(!k||!k.alive||WLEDGER.isDead(k,curYear()))return false;
  clanId=clanId||kidClans(k)[0]; var cl=CLAN[clanId];
  var vil=cl.villages.some(function(v){return v.id===old.village;})||clanId==='clanless'||clanId==='clan_otsutsuki'?old.village:cl.villages[0].id;
  var N=baseState(k.name,clanId,vil);if(old.ws&&old.ws.on)N.ws=JSON.parse(JSON.stringify(old.ws));else if(wsDiverged(old))N.ws={on:1,endless:true};
  N.sex=sexOf(k);N.age=k.age;N.by=curYear(old)-k.age;N.gen=old.gen+1;N.lineage=old.lineage;N.tree=old.tree;N.myNode=k.node;
  N.stats=JSON.parse(JSON.stringify(k.stats));N.blood=normalizeBlood(k.blood);N.eligible=k.eligible;N.destiny=k.destiny;N.traits=k.traits.slice();N.talents=k.talents.slice();N.nature=k.nature;
  N.purity=N.blood[clanId]||0;
  N.level=N.age<6?1:1+Math.floor((N.age-5)*2);N.sp=0;N.pv=3;N.tp=PROG.trainPts;
  if(N.age>=RANK_RULES.genin.age){N.rank='genin';N.sp+=3;}else if(N.age>=6)N.rank='student';
  Object.keys(old.rel).forEach(function(r){N.rel[r]=Math.round(old.rel[r]/2);});N.rel[clanId]=Math.max(30,N.rel[clanId]||0);N.rel[vil]=Math.max(20,N.rel[vil]||0);
  // The heir can contact the family's acquaintances. Do not copy trust, promises,
  // friendship, sibling status or the deceased parent's personal meeting story.
  for(const [id,n] of Object.entries(old.npc||{})){
    if(n.mt&&CHAR[id]&&canonAlive(id,curYear(old))&&!WLEDGER.isDead(id,curYear(old),old))
      N.npc[id]={rel:0,met:1,st:'',mt:{how:'through your family',y:curYear(old)}};
  }
  N.ryo=Math.floor(old.ryo/2);N.rep=Math.floor(old.rep/4);N.flags={legacy:1};N.trauma=N.age>=8?60:0;
  N.autoCombat=old.autoCombat;
  var whOld=old.wh?JSON.parse(JSON.stringify(old.wh)):null;
  var psn=old.clan==='clanless'?'':' '+CLAN[old.clan].name;
  N.family.push({id:'f_p1',growthId:old.canonId||old.growthId||old.myNode,name:old.name,sex:sexOf(old),role:sexOf(old)==='f'?'Mother':'Father',age:old.age,alive:!!chLiving,rel:ri(60,95),mk:old.mk?true:undefined,mku:old.mk&&old.mk.u?old.mk.u.id:undefined,node:old.myNode});
  var other154=r154Parent(old,k);if(other154)N.family.push({id:'f_p2',growthId:Growth.key(other154),name:other154.name,sex:sexOf(other154),role:sexOf(other154)==='f'?'Mother':'Father',age:other154.age,alive:!!other154.alive,rel:ri(60,95),node:other154.node,charId:other154.charId,clan:other154.clan});
  old.kids.forEach(function(s){if(s.id===k.id||!s.alive)return;N.family.push({id:'f_'+s.id,growthId:Growth.key(s),name:s.name,sex:sexOf(s),role:(s.age>=k.age?'Older ':'Younger ')+PN(s).bro,age:s.age,alive:true,rel:ri(40,90),sib:true,node:s.node});});
  S=fixTimeline(N);
  if(window.INVENT)INVENT.carry(old,S);
  try{if(whOld&&!S.wh)S.wh=whOld;if(window.P4&&P4.wh)P4.wh.carry(old,S);}catch(e){window.__whErr=e;}   // v0.2.26: world history carries over to the heir
  log('Generation '+N.gen+': you are '+k.name+', child of '+old.name+(other154?' and '+other154.name:'')+'. You are '+N.age+' years old.','info');
  var bl=Object.keys(N.blood).map(function(X){return cname(X)+' '+N.blood[X]+'%'+(N.eligible[X]===false?' (dormant)':'');}).join(' + ');
  var pc=typeof playerClans==='function'?playerClans(N):[clanId];log('Bloodline: '+(bl||'none')+'. You unlock the '+(pc.length>1?pc.map(cname).join(' & ')+' skill trees':cname(clanId)+' tree')+'.','info');
  if(N.traits.length)log('Inherited traits: '+N.traits.map(traitName).join(', ')+'.','good');
  if(Object.keys(N.destiny).length)log('You feel a power waiting in your blood…','kg');
  if(old.mk)log('Your parent carried a Mangekyō'+(old.mk.u&&MKU.ab[old.mk.u.id]?' ('+MKU.ab[old.mk.u.id].n+')':'')+'.','info');
  syncTree();save();
  if(!HEADLESS){modalQ=[];modalOn=false;$('modal').classList.remove('on');render();}
  return true;
}
function migrateV1(o){
  o.v=2;o.gen=1;o.lineage='L'+Math.floor(R()*1e9).toString(36);o.partner=null;o.kids=[];o.cands=[];o.tree={};o.autoCombat=false;o.combats={w:0,l:0,f:0};o.traits=o.traits||[];o.eligible={};
  o.blood={};if(o.clan!=='clanless')o.blood[o.clan]=o.purity||60;
  var keep=S;S=o;o.family.forEach(function(f){if(f.age<0&&f.born==null)f.born=-f.age;});famInit();S=keep;return o;
}
/* ----- views ----- */
function personLine(n){return '<b>'+esc(n.name)+'</b> <span class="muted">'+(n.clan?esc(cname(n.clan)):'')+' · '+(n.alive===false?'† '+n.age:'age '+n.age)+(n.rank?' · '+esc(n.rank):'')+(n.mk?' · Mangekyō':'')+'</span>';}
/* treeHTML / showTree moved to qol.js (drawn family tree) */
function showGrave(){
  var g=[];try{g=JSON.parse(localStorage.getItem(GRAVE_KEY)||'[]');}catch(e){}
  var h=g.length?g.map(function(s){return '<div class="card"><b>'+esc(s.name)+'</b> <span class="chip">gen '+(s.gen||1)+'</span><div class="muted">'+esc(s.clan)+' · '+esc(s.rank)+' · died at '+s.age+' · '+esc(s.cause||'')+(s.mk?' · '+esc(s.mk):'')+(s.kg&&s.kg.length?' · '+esc(s.kg.join(', ')):'')+'</div></div>';}).join(''):'<div class="muted">No one has died yet.</div>';
  var fam='';if(S){fam='<h3>Your family</h3>'+S.family.filter(function(f){return !f.alive;}).map(function(f){return '<div class="muted">† '+esc(f.name)+' ('+esc(f.role)+', '+f.age+')</div>';}).join('')+S.kids.filter(function(k){return !k.alive;}).map(function(k){return '<div class="muted">† '+esc(k.name)+' ('+PN(k).son+', '+k.age+')</div>';}).join('');}
  queueModal({title:'🪦 Graveyard',html:'<h3>Past lives</h3>'+h+fam,choices:[{text:'Close'}]});
}
function bloodChips(bl,el){return Object.keys(bl).map(function(X){return '<span class="chip '+(el&&el[X]===false?'no':'ok')+'">'+esc(cname(X))+' '+bl[X]+'%'+(el&&el[X]===false?' dormant':'')+'</span>';}).join('')||'<span class="chip">no bloodline</span>';}
function famPeopleHTML(){
  var h='',p=S.partner;
  h+='<h3>💍 Partner</h3>';
  if(p){var _pp=(typeof window._portraitHTML==='function')?window._portraitHTML(p,{dead:!p.alive}):'';h+='<div class="card pcard">'+_pp+'<div class="grow"><b>'+esc(p.name)+'</b> <span class="chip '+(p.status==='married'?'ok':p.status==='widowed'?'no':'')+'">'+p.status+'</span><div class="muted">'+esc(cname(p.clan))+' · age '+p.age+' · '+esc(p.pers||'')+(p.alive?'':' · deceased')+'</div>'+bloodChips(p.blood)+(p.kg&&p.kg.length?p.kg.map(function(k){return '<span class="chip d">'+esc(D.kgs[k]?D.kgs[k].name:k)+'</span>';}).join(''):'')+(p.traits&&p.traits.length?'<div class="muted">'+esc(p.traits.map(traitName).join(', '))+'</div>':'')+relBar(p.rel)+
    FamilyLife.card(p)+(S.alive&&p.alive&&FamilyLife.available(p)?'<div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:7px">'+(p.status==='dating'?'<button class="chip actchip" data-a="dateact">date (1⚡)</button><button class="chip actchip" data-a="propose">propose 💍</button><button class="chip actchip" data-a="breakup">break up</button>':p.status==='married'?'<span class="muted">Target family size: '+(p.target||0)+'</span>':'')+'</div>':'')+(p.alliance?'<div class="muted">💍 Marriage alliance with the '+esc(cname(p.alliance))+'</div>':'')+'</div></div>';}
  if(!hasPartner()){
    if(S.age<16)h+='<div class="muted">Too young to date (16+).</div>';
    else{if(!p||p.status==='widowed'){}
      h+='<div class="muted" style="margin-bottom:6px">'+(p&&!p.alive?'You lost '+esc(p.name)+'. ':'')+'People who might be right for you this year:</div>';
      S.cands.forEach(function(c,i){h+='<div class="card"><b>'+esc(c.name)+'</b> <span class="muted">'+esc(cname(c.clan))+' · age '+c.age+' · '+esc(c.pers)+'</span><div>'+bloodChips(c.blood)+(c.kg.map(function(k){return '<span class="chip d">'+esc(D.kgs[k]?D.kgs[k].name:k)+'</span>';}).join(''))+'</div><button class="chip actchip" style="margin-top:6px" data-a="meet" data-g="'+i+'">start dating</button></div>';});}
  }
  h+='<h3>👶 Children</h3>';
  if(!S.kids.length)h+='<div class="muted">No children yet.'+(S.partner&&S.partner.alive&&S.partner.status==='married'?' You are married; children may come.':S.age>=18?' You can try for a child with an adult partner.':'')+'</div>';
  S.kids.forEach(function(k){var _kp=(typeof window._portraitHTML==='function')?window._portraitHTML(k,{dead:!k.alive}):'';h+='<div class="card pcard">'+_kp+'<div class="grow"><b>'+esc(k.name)+'</b> <span class="muted">'+PN(k).sym+' '+(k.alive?'age '+k.age:'† '+k.age)+' · with '+esc(k.from[1])+'</span><div>'+bloodChips(k.blood,k.eligible)+'</div>'+(k.traits.length?'<div class="muted">'+esc(k.traits.map(traitName).join(', '))+'</div>':'')+
    (Object.keys(k.destiny).length?'<div class="muted">Potential: '+Object.keys(k.destiny).map(function(x){return esc(D.kgs[x].name);}).join(', ')+' <i>(hidden until it awakens)</i></div>':'')+relBar(k.rel)+FamilyLife.card(k)+(S.alive&&k.alive&&FamilyLife.available(k)?'<button class="chip actchip" style="margin-top:6px" data-a="kidtime" data-g="'+k.id+'">spend time (1⚡)</button>':'')+(k.spouse?'<div class="muted">⚭ married to '+esc(k.spouse.name)+'</div>':'')+'</div></div>';});
  h+='<div style="display:flex;gap:6px;margin:8px 0"><button class="btn" data-a="tree" style="margin:0">🌳 Family tree</button><button class="btn" data-a="grave" style="margin:0">🪦 Graveyard</button></div>';
  return h;
}
function famBind(a,g){
  if(a==='meet')meetCand(g); if(a==='dateact')dateAct(); if(a==='propose')propose(); if(a==='breakup')breakUp(); if(a==='kidtime')kidAct(g);
  if(a==='tree')showTree(); if(a==='grave')showGrave();
}
var famAPI={genCandidate:genCandidate,refreshCands:refreshCands,meet:meetCand,dateAct:dateAct,propose:propose,breakUp:breakUp,birth:birth,computeBlood:computeBlood,normalizeBlood:normalizeBlood,normalizeSaveBlood:normalizeSaveBlood,kidClans:kidClans,treeHTML:treeHTML,marry:marry,courtChar:courtChar,courtable:courtable,migrateV1:migrateV1,
  forceMarry:function(i){if(hasPartner()||S.age<18)return;var p=S.cands[i||0]||genCandidate();if(!r154Eligible(p)){p=genCandidate(D.chars.map(function(c){return c.id;}));p.age=S.age;}p.status='dating';p.dates=1;p.rel=80;p.age=Math.max(p.age,18);S.partner=p;S.cands=[];marry(true);},famYear:famYear,showTree:showTree,showGrave:showGrave};
