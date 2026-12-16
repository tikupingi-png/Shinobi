/* ---------- skill tree screen (v0.2.2): a real tree, root at the bottom, SVG links, detail sheet, all training lives here ---------- */
var TR={sel:null,branch:null,forKey:'',key:'',sx:0,sy:0,fresh:true,focus:false,lay:null};
var T_NW=88,T_ROW=116,T_PADX=40,T_PADTOP=34,T_R=27,T_HUBW=82,T_HUBH=44,T_ROOTR=31,T_SHEETPAD=250;
var TV_NW=90,TV_ROW=112,TV_COLS=4;
function treeViewW(){var w=0;try{var el=typeof document!=='undefined'&&document.getElementById?document.getElementById('main'):null;if(el&&el.clientWidth)w=el.clientWidth;}catch(e){}if(!w&&typeof window!=='undefined'&&window.innerWidth)w=Math.min(window.innerWidth,560);return Math.max(300,Math.round(w||390));}
var T_RL={D:2,C:3,B:4,A:5,S:6};
function trShort(l){return String(l||'').replace(/^Mangekyō:\s*/,'MK · ').replace(/\s*\(DRAFT\)$/,'');}
function trAvg(a){var t=0;a.forEach(function(x){t+=x;});return a.length?t/a.length:0;}
function trNodes(){ // data.js lists each passive twice (no branch + 'passive'); show it once, in the Passives branch
  var seen={},out=[];clanNodes(S.clan).forEach(function(n){if(!nodeVisible(n))return;var i=seen[n.id];if(i==null){seen[n.id]=out.length;out.push(n);}else if(n.branch==='passive')out[i]=n;});return out;}
function trBranches(nodes){
  var c=CLAN[S.clan],present={};nodes.forEach(function(n){present[n.branch||'other']=1;});
  var order=Object.keys(c.branches).filter(function(b){return present[b]&&b!=='passive'&&b!=='other';});
  Object.keys(present).forEach(function(b){if(order.indexOf(b)<0&&b!=='passive'&&b!=='other')order.push(b);});
  if(present.other)order.push('other'); if(present.passive)order.push('passive');
  return order;
}
function trLabel(b){var c=CLAN[S.clan];return b==='other'?'Other':(c.branches[b]||OPEN_BR[b]||b);}
// Layered layout. Rows = rank layers (deeper when prerequisites chain), columns = branches. Root row 0 at the bottom, branch hubs on row 1.
function treeLayout(filter){
  var all=trNodes(),brs=trBranches(all),byId={},layer={},stack={};
  all.forEach(function(n){byId[n.id]=n;});
  var use=(filter&&filter!=='all'&&brs.indexOf(filter)>=0)?[filter]:brs;
  function L(n){if(layer[n.id]!=null)return layer[n.id];if(stack[n.id])return T_RL[n.rank]||2;stack[n.id]=1;
    var l=T_RL[n.rank]||2;(n.requires||[]).forEach(function(r){var p=byId[r];if(p)l=Math.max(l,L(p)+1);});stack[n.id]=0;return layer[n.id]=l;}
  all.forEach(L);
  var shown={};all.forEach(function(n){if(use.indexOf(n.branch||'other')>=0)shown[n.id]=1;});
  /* ph1c: vertical-only, centred layout. Canvas is exactly the viewport width; root in the middle; branches stacked bottom-up, each node row wrapping to at most TV_COLS columns, centred. */
  var VW=treeViewW(),cols=Math.max(2,Math.min(4,Math.floor((VW-8)/TV_NW))),pos={},hubs=[],row=1,maxRow=1;
  function cx(k,cnt){return VW/2+(k-(cnt-1)/2)*TV_NW;}
  use.forEach(function(b){
    var ns=all.filter(function(n){return (n.branch||'other')===b;});
    row++; hubs.push({id:'hub:'+b,b:b,x:VW/2,row:row,count:ns.length,have:ns.filter(function(n){return S.learned[n.id];}).length});
    var byL={};ns.forEach(function(n){(byL[layer[n.id]]=byL[layer[n.id]]||[]).push(n);});
    Object.keys(byL).map(Number).sort(function(p,q){return p-q;}).forEach(function(l){
      var arr=byL[l].slice().sort(function(p,q){ // keep children near their parents' order
        function px(n){var ps=(n.requires||[]).filter(function(r){return pos[r];}).map(function(r){return pos[r].x;});return ps.length?trAvg(ps):VW/2;}
        return px(p)-px(q);});
      for(var i=0;i<arr.length;i+=cols){row++;var chunk=arr.slice(i,i+cols);
        chunk.forEach(function(n,k){pos[n.id]={x:cx(k,chunk.length),row:row,n:n};});}
    });
    row++; // gap between branches
  });
  maxRow=row;
  var R_=maxRow+1,W=VW,H=T_PADTOP+(R_-1)*TV_ROW+T_R*2+46+(TR.sel?T_SHEETPAD:24);
  function Y(r){return T_PADTOP+(R_-1-r)*TV_ROW+T_ROOTR;}
  var root={id:'root',x:VW/2,y:Y(0)};
  hubs.forEach(function(h){h.y=Y(h.row);});
  var nodes=[];Object.keys(pos).forEach(function(id){var p=pos[id];p.y=Y(p.row);p.id=id;nodes.push(p);});
  var edges=[];
  hubs.forEach(function(h){edges.push({a:'root',b:h.id,ax:root.x,ay:root.y-T_ROOTR,bx:h.x,by:h.y+T_HUBH/2,kind:'hub'});});
  var hubOf={};hubs.forEach(function(h){hubOf[h.b]=h;});
  nodes.forEach(function(p){var n=p.n,b=n.branch||'other',par=(n.requires||[]).filter(function(r){return pos[r];}),inb=par.filter(function(r){return (byId[r].branch||'other')===b;});
    par.forEach(function(r){var q=pos[r];edges.push({a:r,b:n.id,ax:q.x,ay:q.y-T_R,bx:p.x,by:p.y+T_R,kind:'req'});});
    if(!inb.length){var h=hubOf[b];edges.push({a:h.id,b:n.id,ax:h.x,ay:h.y-T_HUBH/2,bx:p.x,by:p.y+T_R,kind:'hub'});}
  });
  return {W:Math.round(W),H:Math.round(H),root:root,hubs:hubs,nodes:nodes,edges:edges,branches:brs,rows:R_,pos:pos};
}
function trState(n){var bl=nodeBlock(n);return bl==='learned'?'have':!bl?'open':'lock';}
function trEdgeState(e,lay){
  var pl=(e.a==='root'||String(e.a).indexOf('hub:')===0)?true:!!S.learned[e.a],ch=lay.pos[e.b]?lay.pos[e.b].n:null;
  if(!ch){return 'dim';} // hub edge
  if(pl&&S.learned[e.b])return 'lit'; if(pl&&!nodeBlock(ch))return 'open'; if(pl)return 'near'; return 'dim';
}
function trTag(n){
  var r=n.requirements||{},b=n.branch||'';
  if(b.indexOf('mangekyo_u_')===0)return 'MK'; // p2e
  if(b.indexOf('mangekyo_')===0){return (S.mk&&('mk_'+b.slice(9))!==S.mk.pair)?'EMS':'MK';}
  if((r.kekkei_genkai||[]).length||r.kg)return 'KG'; if((r.events||[]).length)return 'EV'; return '';
}
var T_LOCK='<svg viewBox="0 0 12 14" width="11" height="12"><rect x="1.5" y="6" width="9" height="7" rx="1.5" fill="currentColor"/><path d="M3.5 6V4.2a2.5 2.5 0 0 1 5 0V6" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';
function trNodeHTML(p){
  var n=p.n,st=trState(n),tag=trTag(n),badge=st==='have'?'✓':st==='open'?'+':T_LOCK,mb=st==='lock'?mtBlock(n):null,lvs=mb?'<em class="tn-lv">M'+mtNeed(n)+'</em>':'';
  return '<button class="tn st-'+st+(n.type==='passive'?' pv':'')+(TR.sel===n.id?' sel':'')+'" data-nid="'+esc(n.id)+'" style="left:'+Math.round(p.x-T_NW/2)+'px;top:'+Math.round(p.y-T_R)+'px" title="'+esc(st==='lock'?(nodeBlock(n)||''):'')+'" aria-label="'+esc(n.name+', '+n.rank+'-rank, '+(st==='have'?'unlocked':st==='open'?'available':'locked'))+'">'+
    '<span class="tn-c"><span class="tn-r">'+n.rank+'</span><i class="tn-b">'+badge+'</i>'+lvs+(tag?'<u class="tn-g">'+tag+'</u>':'')+((S.prac&&S.prac[n.id])?'<s class="tn-s">'+'★'.repeat(Math.min(5,Math.floor(S.prac[n.id]/2)))+'</s>':'')+'</span><span class="tn-l">'+esc(n.name)+'</span></button>';
}
function trBuild(){
  var key=S.clan+'|'+S.born+'|'+S.gen;
  if(TR.forKey!==key){TR.forKey=key;TR.branch=null;TR.sel=null;TR.key='';}
  if(!TR.branch){var a=treeLayout('all');
    if(a.W<=1300)TR.branch='all';
    else{var bs=a.branches,best=null;bs.forEach(function(b){if(best)return;if(clanNodes(S.clan).some(function(n){return (n.branch||'other')===b&&nodeVisible(n)&&!nodeBlock(n)&&n.type!=='passive';}))best=b;});TR.branch=best||bs[0]||'all';}}
  return treeLayout(TR.branch);
}
function reqRows(n){
  var r=n.requirements||{},rows=[],c=CLAN[S.clan];
  if(n.type!=='passive'){var mk=mtTrack(n),mm=mtGet(mk);rows.push({ok:mm.lv>=mtNeed(n),t:mtName(mk).replace(/^\S+ /,'')+' mastery '+mtNeed(n)+' (now '+mm.lv+')'});}
  if(n.open){var ri_=techRankMin(n.rank);rows.push({ok:RANK_IDX[S.rank]>=ri_,t:RANKS[ri_]+' rank or higher'});} // p2d: clan jutsu show no rank requirement
  if(!n.open&&n.rank==='S'&&typeof S.clanStanding==='number')rows.push({ok:S.clanStanding>=CLAN_S_STANDING,t:'Clan standing '+CLAN_S_STANDING+'+ (now '+Math.round(S.clanStanding)+')'});
  (n.requires||[]).forEach(function(id){var p=findNode(id);rows.push({ok:!!S.learned[id],t:'Requires '+(p?p.name:id),nid:(p&&nodeVisible(p))?id:null});});
  famMissing(n).forEach(function(m){if((n.requires||[]).indexOf(m.node.id)>=0)return;rows.push({ok:false,t:'Requires '+m.name+' (base jutsu)',nid:m.node.id});});
  (r.kekkei_genkai||[]).concat(r.kg?[r.kg]:[]).forEach(function(k){rows.push({ok:hasKG(k),t:'Awaken '+(D.kgs[k]?D.kgs[k].name:k)});});
  (r.events||[]).forEach(function(id){var ev=(c.events||[]).filter(function(e){return e.id===id;})[0];rows.push({ok:!!S.done[id],t:'Clan event: '+(ev?ev.name:id)});});
  return rows;
}
function trDesc(n){
  var parts=[];if((n.rank==='A'||n.rank==='S')&&(n.technique_ids||[])[0]&&D.techs[n.technique_ids[0]])parts.push('<div class="sh-art">'+jutsuArt(n.technique_ids[0],{w:'100%'})+'</div>');
  (n.technique_ids||[]).slice(0,3).forEach(function(t){var T=D.techs[t];if(!T)return;
    parts.push('<div class="sh-t"><b>'+esc(T.n)+'</b> <span class="chip">'+esc(T.t)+'</span>'+(T.c!=null?'<span class="chip">⚡ '+T.c+' chakra</span>':'')+(T.cd?'<span class="chip">⏱ '+T.cd+' turn cd</span>':'')+(T.p?'<span class="chip">💥 '+T.p+'</span>':'')+'<div class="muted">'+esc(T.d||'')+'</div></div>');});
  var fx=(n.effects||[]).map(function(e){return e.stat?STAT_LABEL[e.stat]+' +'+e.value:(e.text||e.value||'');}).filter(Boolean).join('; ');
  if(fx)parts.push('<div class="sh-t"><span class="chip">'+(n.type==='passive'?'passive':'bonus')+'</span><div class="muted">'+esc(fx)+'</div></div>');
  return parts.join('')||'<div class="muted">No description.</div>';
}
function pracStat(n){
  var T=D.techs[(n.technique_ids||[])[0]];
  if(T&&(T.t==='ninjutsu'||T.t==='taijutsu'||T.t==='genjutsu'))return T.t;
  var e=(n.effects||[]).filter(function(x){return x.stat&&S.stats[x.stat]!=null;})[0];
  if(e)return e.stat; if(T&&T.t==='sensory')return 'perception'; return 'chakra_control';
}
function practise(id){
  var n=findNode(id);if(!n||!S.learned[id])return;if(!useTrain())return;
  var st=pracStat(n),g=S.stats[st]<50?ri(1,2):S.stats[st]<80?1:ri(0,1);
  S.stats[st]=clamp(S.stats[st]+g,0,100);S.prac=S.prac||{};S.prac[id]=Math.min(10,(S.prac[id]||0)+1);
  if(hasKG('kg_sharingan')&&n.branch==='sharingan')addMastery('kg_sharingan',2);
  gainXP(10+S.level,'practising '+n.name);
  if(R()<0.03){injure('pulled muscle',1,5);log('You pushed too hard practising and pulled a muscle.','bad');}
  log('Practised '+n.name+': '+STAT_LABEL[st]+' +'+g+'.');save();render();
}
function trSheet(){
  if(!TR.sel)return '';
  var h='<div id="st-sheet" class="st-sheet"><button class="st-x" data-x="1" aria-label="Close">✕</button>';
  if(TR.sel==='root'){
    h+='<div class="sh-h"><span class="sh-crest">'+esc((CLAN[S.clan].jp||'忍').charAt(0))+'</span><div><b>Training Ground</b><div class="muted">Training happens only here. 🏋 '+trainLeft()+'/'+PROG.trainPts+' points left this year · never uses mission energy</div></div></div>';
    h+='<div class="sh-stats">'+SHOWN_STATS.map(function(k){var v=S.stats[k];return '<div class="sh-s"><span>'+STAT_LABEL[k]+'</span><div class="tbar"><i style="width:'+clamp(v,0,100)+'%"></i></div><b>'+v+'</b><button class="stbtn sm" data-a="tstat" data-g="'+k+'"'+(trainLeft()<=0||S.age<4||!S.alive?' disabled':'')+'>Train</button></div>';}).join('')+'</div>';
    var kgs=Object.keys(S.kg).filter(function(k){return k.indexOf('mangekyo')<0;});
    if(kgs.length||S.mk){h+='<div class="sh-sub">Bloodline training</div>';
      kgs.forEach(function(k){h+='<div class="sh-s"><span>'+esc(D.kgs[k].name)+'</span><div class="tbar"><i style="width:'+clamp(S.kg[k].mastery,0,100)+'%"></i></div><b>'+S.kg[k].mastery+'</b><button class="stbtn sm" data-a="tkg" data-g="'+k+'"'+(trainLeft()<=0||!S.alive?' disabled':'')+'>Train</button></div>';});
      if(S.mk)h+='<div class="sh-s"><span>Mangekyō</span><div class="tbar"><i style="width:'+clamp(S.mk.m[0]/2+S.mk.m[1]/2,0,100)+'%"></i></div><b>'+Math.round(S.strain)+'/100 strain</b><button class="stbtn sm" data-a="tkg" data-g="mk"'+(trainLeft()<=0||!S.alive?' disabled':'')+'>Train</button></div>';}
    mtEnsure();var mtk=MT_KEYS.filter(function(k){return k.length>5||k==='tai'||k==='gen'||k==='clan'||natList(S).indexOf(k)>=0;}).concat(Object.keys(S.mast).filter(function(k){return k.indexOf('eye:')===0;}));
    h+='<div class="sh-sub">Jutsu mastery <a data-a="mtall" class="muted" style="float:right">all tracks ›</a></div>'+mtk.map(function(k){var m=S.mast[k];return '<div class="sh-s"><span>'+esc(mtName(k))+'</span><div class="tbar"><i style="width:'+mtPct(k)+'%"></i></div><b>Lv '+m.lv+'</b><button class="stbtn sm" data-a="tmt" data-g="'+k+'"'+(trainLeft()<=0||S.age<4||!S.alive||m.lv>=5?' disabled':'')+'>Train</button></div>';}).join('');
    return h+'</div>';
  }
  var n=findNode(TR.sel);if(!n)return '';
  var st=trState(n),bl=nodeBlock(n),rows=reqRows(n),tag=trTag(n),prac=(S.prac&&S.prac[n.id])||0;
  h+='<div class="sh-h"><span class="sh-rk st-'+st+'">'+n.rank+'</span><div><b>'+esc(n.name)+'</b><div class="muted">'+esc(trLabel(n.branch||'other'))+' · '+(n.type==='passive'?'passive':'technique')+' · '+(st==='have'?'<span class="ok">Unlocked</span>':st==='open'?'<span class="av">Available</span>':'Locked')+(n.open?' · <span class="av">Open to everyone</span>':'')+(tag?' · '+({KG:'Kekkei Genkai gated',EV:'Clan event gated',MK:'Mangekyō branch',EMS:'Inherited (Eternal Mangekyō)'})[tag]:'')+'</div></div></div>';
  h+=trDesc(n);
  h+='<div class="sh-sub">Requirements</div><div class="sh-req">'+rows.map(function(r){return '<div class="'+(r.ok?'ok':'no')+'">'+(r.ok?'✓':'✗')+' '+(r.nid?'<a data-nid="'+esc(r.nid)+'">'+esc(r.t)+'</a>':esc(r.t))+'</div>';}).join('')+'</div>';
  if(S.alive){
    if(st==='have')h+='<div class="sh-act"><button class="stbtn pri" data-a="prac" data-g="'+n.id+'"'+(trainLeft()<=0||S.age<4?' disabled':'')+'>Train · 1 🏋 ('+trainLeft()+' left)</button><span class="muted">Practised '+prac+'× · +'+STAT_LABEL[pracStat(n)]+'</span></div>';
    else if(!bl)h+='<div class="sh-act"><button class="stbtn pri" data-a="learn" data-g="'+n.id+'">'+(n.type==='passive'?'Learn':(mtTech(n)&&mtTech(n).t==='taijutsu'?'👊 Learn · timing combo':'✋ Learn · hand seals'))+'</button></div>';
    else h+='<div class="sh-act"><button class="stbtn" disabled>Locked · '+esc(bl)+'</button></div>';
  }
  return h+'</div>';
}
function treeTab(){
  var c=CLAN[S.clan],lay=trBuild();TR.lay=lay;
  var all=trNodes();
  /* v0.2.13: one compact header line. Title, branch <select> (replaces the wrapped filter chips), Training chip right-aligned. */
  var opts='<option value="all"'+(TR.branch==='all'?' selected':'')+'>Branch: All</option>'+lay.branches.map(function(b){var ns=all.filter(function(n){return (n.branch||'other')===b;}),have=ns.filter(function(n){return S.learned[n.id];}).length,can=ns.some(function(n){return !nodeBlock(n);});
    return '<option value="'+esc(b)+'"'+(TR.branch===b?' selected':'')+(can?' class="can"':'')+'>Branch: '+esc(trShort(trLabel(b)))+' '+have+'/'+ns.length+'</option>';}).join('');
  var h='<div class="st-top"><div class="st-title">🌀 '+esc(c.name)+' skill tree</div>'+(typeof libBarHTML==='function'&&!TR.lib?libBarHTML():'')+ /* p2d: compact Library button inline on the title line */
    '<div class="st-pick"><select class="st-sel" id="st-branch" aria-label="Branch filter">'+opts+'</select>'+
    '<div class="st-pts"><span>🏋 Training <b>'+trainLeft()+'</b>/'+PROG.trainPts+'</span></div></div></div>';
  var svg='<svg class="st-svg" width="'+lay.W+'" height="'+lay.H+'" viewBox="0 0 '+lay.W+' '+lay.H+'"><defs><filter id="glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>';
  var order={dim:0,near:1,open:2,lit:3},eh=[[],[],[],[]];
  lay.edges.forEach(function(e){var st=trEdgeState(e,lay),my=(e.ay+e.by)/2;eh[order[st]].push('<path class="e-'+st+(e.kind==='hub'?' e-hub':'')+'" d="M'+Math.round(e.ax)+' '+Math.round(e.ay)+' C'+Math.round(e.ax)+' '+Math.round(my)+' '+Math.round(e.bx)+' '+Math.round(my)+' '+Math.round(e.bx)+' '+Math.round(e.by)+'"/>');});
  svg+=eh[0].concat(eh[1],eh[2],eh[3]).join('')+'</svg>';
  var nodesH='<button class="tn tr-root'+(TR.sel==='root'?' sel':'')+'" data-root="1" style="left:'+Math.round(lay.root.x-T_NW/2)+'px;top:'+Math.round(lay.root.y-T_ROOTR)+'px" aria-label="Training Ground"><span class="tn-c root"><span class="tn-r">'+esc((c.jp||'忍').charAt(0))+'</span></span><span class="tn-l">Training Ground</span></button>';
  lay.hubs.forEach(function(hb){nodesH+='<button class="th'+(hb.have?' have':'')+'" data-hub="'+esc(hb.b)+'" style="left:'+Math.round(hb.x-T_HUBW/2)+'px;top:'+Math.round(hb.y-T_HUBH/2)+'px;width:'+T_HUBW+'px">'+esc(trShort(trLabel(hb.b)))+'</button>';});
  lay.nodes.forEach(function(p){nodesH+=trNodeHTML(p);});
  h+='<div class="st-wrap"><div class="st-view" id="st-view"><div class="st-canvas" style="width:'+lay.W+'px;height:'+lay.H+'px">'+svg+nodesH+'</div></div>'+
    '<div class="st-legend"><span><i class="lg lock"></i>Locked</span><span><i class="lg open"></i>Available</span><span><i class="lg have"></i>Unlocked</span><span class="muted">Tap a node · scroll up and down</span></div>'+trSheet()+'</div>';
  return h;
}
function skillsTab(){return TR.lib?libraryTab():treeTab();} // p2d: Library button sits inline on the tree title line (was a full row above it)
function treeSelect(id){TR.sel=(TR.sel===id)?null:id;TR.focus=!!TR.sel;render();}
function treeBind(){
  var v=$('st-view');if(!v||!TR.lay)return;var lay=TR.lay,key=S.clan+'|'+TR.branch;
  if(TR.key!==key){TR.key=key;TR.fresh=true;}
  var vw=v.clientWidth||360,vh=v.clientHeight||360;
  if(TR.fresh){v.scrollTop=Math.max(0,lay.H-vh-(TR.sel?0:0));TR.fresh=false;}
  else{v.scrollTop=TR.sy;}
  if(TR.focus&&TR.sel){var p=TR.sel==='root'?lay.root:lay.pos[TR.sel];if(p){v.scrollTop=Math.max(0,Math.round(p.y-vh*0.28));}TR.focus=false;}
  TR.sx=v.scrollLeft;TR.sy=v.scrollTop;
  v.scrollLeft=0;v.onscroll=function(){TR.sy=v.scrollTop;};
  var drag=null;
  v.onpointerdown=function(e){if(e.pointerType!=='mouse')return;drag={x:e.clientX,y:e.clientY,sx:v.scrollLeft,sy:v.scrollTop,m:false};};
  v.onpointermove=function(e){if(!drag)return;var dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>5)drag.m=true;if(drag.m){v.scrollTop=drag.sy-dy;}};
  v.onpointerup=v.onpointerleave=function(){setTimeout(function(){drag=null;},0);};
  v.onclick=function(e){
    if(drag&&drag.m)return; var t=e.target&&e.target.closest?e.target.closest('[data-nid],[data-hub],[data-root]'):null;if(!t)return;
    if(t.getAttribute('data-root'))return treeSelect('root');
    if(t.getAttribute('data-hub')){var b=t.getAttribute('data-hub');if(TR.branch==='all'){TR.branch=b;TR.sel=null;TR.sx=TR.sy=0;render();}return;}
    treeSelect(t.getAttribute('data-nid'));
  };
  var sel=$('st-branch');if(sel)sel.onchange=function(){TR.branch=sel.value;TR.sel=null;TR.sx=TR.sy=0;TR.fresh=true;render();};
  Array.prototype.forEach.call($('main').querySelectorAll('.st-x'),function(b){b.onclick=function(){TR.sel=null;render();};});
  Array.prototype.forEach.call($('main').querySelectorAll('.sh-req a'),function(a){a.onclick=function(){TR.sel=a.getAttribute('data-nid');TR.focus=true;render();};});
}
function treeAction(a,g){
  if(libAction(a,g))return;
  if(a==='prac')practise(g); if(a==='tstat')train(g); if(a==='tkg')trainKG(g);
}
