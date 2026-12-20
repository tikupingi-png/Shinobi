// Family records outrank the provisional birth roll. Death never changes ancestry.
function clanRepair(s){
  if(s.pol&&!s.pol.birthChecked){cbBirth(s);s.pol.birthChecked=true;}
  if(!s.clan||s.clan==='clanless'||!s.pol)return;
  var tree=s.tree||{},me=tree[s.myNode],f=typeof WS_FAM!=='undefined'&&WS_FAM[s.clan],w=typeof WS_CL!=='undefined'&&WS_CL[s.clan];
  var ids=(f?[f.fa].concat(f.sib):[]).concat(w?w[4].map(function(a){return a[0];}):[]);
  var parents=(s.family||[]).filter(function(a){return a&&!a.sib&&(/^(f_father|f_mother)$/.test(a.id)||/^(father|mother)$/i.test(a.role));});
  (me&&me.parents||[]).forEach(function(k){if(tree[k]&&!parents.some(function(p){return p.node===k;}))parents.push(tree[k]);});
  var direct=parents.some(function(p){
    var t=tree[p.node]||p,id=p.charId||t.charId;
    if(!id&&(p.clan||t.clan)&& (p.clan||t.clan)!==s.clan)return false;
    return (t.clan===s.clan&&(t.p4h||t.p4mf))||ids.some(function(k){return id?k===id:CHAR[k]&&CHAR[k].name===p.name;});
  });
  var traits=s.traits||[];
  if(direct||traits.indexOf('main_house')>=0)s.pol.mf=true;
  else if(traits.indexOf('branch_house')>=0)s.pol.mf=false;
  if(direct&&traits.indexOf('branch_house')>=0)s.traits=traits.map(function(k){return k==='branch_house'?'main_house':k;});
  if(me&&s.pol.mf)me.p4mf=1;else if(me)delete me.p4mf;
}
function cbBook(){
  var books=S.clanBooks||(S.clanBooks={}),k=S.myNode+'/'+S.clan;
  if(!books[k]){
    var seed=0;for(var i=0;i<k.length;i++)seed=(seed*31+k.charCodeAt(i))>>>0;
    books[k]={seed:seed,pop:920+seed%161,used:{},bonds:{},votes:0,born:curYear()};
  }
  return books[k];
}
function cbLiving(id){
  return id!==S.canonId&&!(S.passed&&S.passed[id]!=null&&S.passed[id]<=curYear())&&CHAR[id]&&CHAR[id].clan===S.clan&&!(S.killed&&S.killed[id]!=null)&&
    (canonAlive(id,curYear())||S.saved&&S.saved[id]!=null)&&
    !(S.family||[]).some(function(p){return p.charId===id&&p.alive===false;});
}
var cbOriginalHead=khHeadChar;
khHeadChar=function(){
  var b=cbBook(),id=wsOn()&&wsHeadId(S.clan);
  if(id&&cbLiving(id))b.head=id;
  if(b.head==='local')return null;
  if(b.head&&cbLiving(b.head))return CHAR[b.head];
  var c=cbOriginalHead();
  b.head=c&&cbLiving(c.id)?c.id:'local';
  return CHAR[b.head]||null;
};
function cbLocal(){return ['Rei','Hajime','Akari','Fumi','Tetsu'][cbBook().seed%5]+' '+cname(S.clan);}
function cbLeader(){return khIsHead()?S.name:(khHeadChar()||{}).name||cbLocal();}
function cbRows(){
  var b=cbBook(),rows=[],seen=new Set(),cl=cname(S.clan),head=cbLeader();
  function add(id,name,role,age,ref){
    if(!name||seen.has(name)||rows.length>=50)return;
    seen.add(name);
    rows.push({id:id,name:name,role:role,age:age,ref:ref,bond:ref?ref.rel||0:b.bonds[id]||0});
  }
  add('self',S.name+' '+cl,khIsHead()?'You · Clan head':'You',S.age);
  (S.family||[]).forEach(function(p){
    var n=S.tree&&S.tree[p.node];
    if(!p.alive||p.charId&&S.passed&&S.passed[p.charId]!=null&&S.passed[p.charId]<=curYear()||p.charId&&(!CHAR[p.charId]||CHAR[p.charId].clan!==S.clan||S.killed&&S.killed[p.charId]!=null))return;
    if(!p.charId&&!(n&&n.clan===S.clan||p.name.endsWith(' '+cl)))return;
    add(p.charId||p.id,p.name,p.role+(p.name===head&&!khIsHead()?' · Clan head':''),p.age,p);
  });
  function canon(c,role){add(c.id,c.name,role,charAgeIn(c,curYear()),(S.npc||{})[c.id]);}
  if(!khIsHead()){
    var hc=khHeadChar();
    if(hc)canon(hc,'Clan head');else add('local',head,'Clan head',45+curYear()-b.born);
  }
  D.chars.filter(function(c){return cbLiving(c.id);}).sort(function(a,c){return +!!S.npc[c.id]- +!!S.npc[a.id];}).forEach(function(c){canon(c,c.role||'Shinobi');});
  var names='Ren Nao Kei Sora Hana Koji Yui Kenta Miki Riku Nori Isao Aya Natsu Jun Yuki Chiyo Masao Aki Rin Daiki Eri Shin Yumi Hiro Mika Taro Ken Mei Haru Akira Misaki Izumi Ryo Minori Sho Kaede Kaito Yoko Yuta Nami Tadashi Kiyo Rina Yoshi Risa Mori Yori Saki Asuka Hina Kumi Kyo Mio Toma Shun Emi Aoi Yuji Hotaru'.split(' ');
  for(var i=0;rows.length<50;i++){
    var role=['Mentor','Medic','Elder','Scout','Guard','Artisan'][i%6];
    add('r'+i,(names[i]||'House '+i)+' '+cl,role,(role==='Elder'?58:19)+(b.seed+i*13)%22+curYear()-b.born);
  }
  return rows;
}
var cbPage='Members',cbPages=['Members','Chronicle','Succession'];
function cbPerk(r){
  if(r.role==='Medic')return ['care','Rest at clinic · +15 health'];
  if(r.role==='Elder')return ['elder','Ask for advice · +3 standing'];
  if(r.role==='Artisan')return ['aid','Collect supplies · +150 ryō'];
  return ['train','Train together · +'+(r.bond>=30?100:60)+' XP'];
}
function cbAct(id){
  if(!S.alive||S.age<6||!S.clan||S.clan==='clanless')return false;
  var b=cbBook(),y=curYear(),msg;
  if(id==='duel')return p4overthrow();
  if(id==='vote'){
    if(khIsHead()||b.used.vote===y||b.votes>=12||(S.age<12&&(RANK_IDX[S.rank]||0)<2)||S.clanStanding<40||!useAction())return false;
    b.used.vote=y;b.votes++;S.clanStanding=clamp(S.clanStanding+2,0,100);
    msg='An elder endorsed you. Clan standing +2.';
  }else{
    var r=cbRows().find(function(a){return a.id===id;});
    if(!r||id==='self')return false;
    var a=cbPerk(r),k=a[0];
    if(b.used[k]===y||k==='care'&&S.health>=100)return false;
    b.used[k]=y;
    if(k==='care')S.health=Math.min(100,S.health+15);
    if(k==='aid')S.ryo+=150;
    if(k==='elder')S.clanStanding=clamp(S.clanStanding+3,0,100);
    if(k==='train')gainXP(r.bond>=30?100:60,'Clan training');
    var ref=r.ref||(CHAR[id]?npc(id):null);
    if(ref)ref.rel=Math.min(100,r.bond+6);else b.bonds[id]=Math.min(100,r.bond+6);
    if(CHAR[id]){var contact=npc(id);contact.met=1;contact.rel=ref.rel;}
    msg=r.name+' · '+a[1]+' · Bond '+Math.min(100,r.bond+6);
  }
  b.last=msg;log(msg,'good');save();render();return true;
}
function cbHTML(){
  p4ensure(S);
  var b=cbBook(),suc=cbPage==='Succession',t=suc?'indigo':'navy',yr=curYear();
  var h='<style>.cbnav,.cbgrid{display:flex;gap:5px;text-align:center}.cbnav button,.cbgrid>*{flex:1;min-width:0}.cbnav button{font-size:13px;padding:10px 0}.cbpanel{margin:8px 0 14px;border:1px solid #617c98;border-radius:16px;overflow:hidden;color:#f6f7ff;background:#0c1a2c;line-height:1.45}.cbpanel button{color:#fff;background:#254365;border:1px solid #88add3;border-radius:9px;padding:11px;width:100%;font:inherit;margin:5px 0}.cbpanel button:disabled{opacity:.6}.cbpanel summary{cursor:pointer;padding:12px 0}.cbpanel details,.cbline{border-top:1px solid #ffffff36}.cbline{padding:10px 0}.cbpanel small{color:#c6d6ec}.cbnum{font:bold 23px Georgia,serif;display:block}.cbgrid>div{background:#ffffff0b;padding:10px 2px;border-radius:8px}.cbpanel svg{display:block;margin:auto}</style><div class="cbnav">'+cbPages.map(function(x){return '<button class="btn '+(x===cbPage?'pri':'')+'" data-cb-page="'+x+'">'+x+'</button>';}).join('')+'</div>';
  if(cbPage==='Chronicle')return h+clanChronicleHTML();
  h+='<section class="cbpanel" style="'+(suc?'background:#17142e;border-color:#9784cb':'')+'">'+clanVista(t)+'<div style="padding:0 14px 14px"><div style="text-align:center;position:relative;margin:-25px 0 14px">'+clanCrest(t)+'<div style="font:bold 25px Georgia,serif;margin:6px">'+esc(cname(S.clan))+(suc?' succession':' Clan')+'</div>'+ (S.pol.mf?'Main family':'Branch family')+' · '+esc(S.name)+'</div>';
  if(b.last)h+='<p>'+esc(b.last)+'</p>';
  if(suc){
    var check=p4canOverthrow(S),head=khIsHead();
    h+='<div class="cbline"><small>CLAN HEAD</small><br><b>'+esc(cbLeader())+'</b></div><div class="cbgrid"><div><small>Elder support</small><b class="cbnum">'+b.votes+' / 12</b></div><div><small>Clan standing</small><b class="cbnum">'+Math.round(S.clanStanding)+'</b></div></div>';
    if(!head){
      h+='<p>'+(S.pol.mf?'Eligible for inheritance from age 18 when the head steps down. Each endorsement adds 1 percentage point to the annual chance.':'Branch family members can challenge the head from age 16.')+'</p><b>Duel requirements</b>'+check.parts.slice(2).map(function(x){return '<div class="cbline">'+(x.ok?'✓ ':'○ ')+esc(x.t)+'</div>';}).join('')+'<small>Endorsement · Age 12+, 40 standing, 1 action each year. Gain 2 standing.</small><button data-cb-act="vote" '+(!S.alive||S.age<12||S.clanStanding<40||!S.actions||b.used.vote===yr||b.votes>=12?'disabled':'')+'>Seek endorsement</button><button data-cb-act="duel" '+(!S.alive||!S.actions||!check.ok?'disabled':'')+'>Request duel · 1 action</button>';
    }else h+='<p>You lead the clan. Open clan powers below to govern.</p>';
  }else{
    var rows=cbRows();
    h+='<div class="cbgrid"><div><b class="cbnum">~'+b.pop+'</b><small>Population</small></div><div><b class="cbnum" id="cbcount">'+rows.length+'</b><small>Named members</small></div></div><p><small>Open a member to interact. Each benefit is available once a year from age 6.</small></p><input id="cbsearch" type="search" placeholder="Search by name or role" aria-label="Search members" style="box-sizing:border-box;width:100%;padding:11px;background:#172b44;color:white;border:1px solid #7990ab;border-radius:9px;font-size:16px"><div style="max-height:420px;overflow:auto">'+rows.map(function(r){
      var a=cbPerk(r),used=b.used[a[0]]===yr;
      return '<details data-cb-row="'+esc(r.name+' '+r.role)+'"><summary><b>'+esc(r.name)+'</b> · <small>'+esc(r.role)+'</small></summary>Age '+esc(r.age)+(r.id==='self'?' · '+esc(rankTitle()):' · Bond '+r.bond+'<button data-cb-act="'+esc(r.id)+'" '+(!S.alive||S.age<6||used||a[0]==='care'&&S.health>=100?'disabled':'')+'>'+(used?'Available next year':a[1])+'</button>')+'</details>';
    }).join('')+'</div>';
  }
  return h+'</div></section>';
}
var cbPrev=mnClanHTML;
mnClanHTML=function(){return (S.clan&&S.clan!=='clanless'&&CLAN[S.clan]?cbHTML():'')+cbPrev();};
if(typeof document!=='undefined'&&document.addEventListener){
  document.addEventListener('input',function(e){
    if(e.target.id!=='cbsearch')return;
    var q=e.target.value.toLowerCase().trim(),n=0;
    document.querySelectorAll('[data-cb-row]').forEach(function(r){r.hidden=!r.getAttribute('data-cb-row').toLowerCase().includes(q);if(!r.hidden)n++;});
    $('cbcount').textContent=n;
  });
  document.addEventListener('click',function(e){
    var el=e.target.closest&&e.target.closest('[data-cb-page],[data-cb-act]');
    if(!el||el.disabled||modalOn)return;
    var page=el.getAttribute('data-cb-page');
    if(cbPages.indexOf(page)>=0){cbPage=page;render();}
    else if(cbAct(el.getAttribute('data-cb-act'))&&el.getAttribute('data-cb-act')==='duel'){save();}
  });
}
// The mixed-heritage pass can rename a parent after earlyBirth has logged them.
function cbBirth(s){
  if(!s||!Array.isArray(s.family)||!Array.isArray(s.log))return;
  var fa=s.family.find(function(p){return p.id==='f_father';}),mo=s.family.find(function(p){return p.id==='f_mother';});
  if(!fa||!mo||!fa.name||!mo.name)return;
  var entry=s.log.find(function(l){return l.a===0&&typeof l.t==='string'&&l.t.startsWith('👨‍👩‍👧 You were born in ')&&l.t.includes(' Your parents are ');});
  if(entry)entry.t=entry.t.replace(/ Your parents are .*?\.(?= You have |$)/,function(){return ' Your parents are '+fa.name+' and '+mo.name+'.';});
}
var cbStart=newLife;
newLife=function(){
  var result=cbStart.apply(this,arguments);
  if(S){cbBirth(S);clanRepair(S);if(!HEADLESS){save();render();}}
  return result;
};
