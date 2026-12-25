/* ---------- skill tree screen (v0.2.2 + sumi-e ink-tree restyle): a real tree, root at the bottom, SVG links, detail sheet, all training lives here ---------- */
var TR={sel:null,clan:'all',branch:null,forKey:'',key:'',sx:0,sy:0,fresh:true,focus:false,lay:null};
var T_NW=76,T_ROW=74,T_PADX=24,T_PADTOP=32,T_R=25,T_HUBW=104,T_HUBH=24,T_ROOTR=36,T_SHEETPAD=250;
var TV_NW=76,TV_ROW=74,TV_COLS=4;
function treeViewW(){var w=0;try{var el=typeof document!=='undefined'&&document.getElementById?document.getElementById('main'):null;if(el&&el.clientWidth)w=el.clientWidth;}catch(e){}if(!w&&typeof window!=='undefined'&&window.innerWidth)w=Math.min(window.innerWidth,560);return Math.max(300,Math.round(w||390));}
var T_RL={D:2,C:3,B:4,A:5,S:6};
function trShort(l){return String(l||'').replace(/^Mangekyō:\s*/,'MK · ').replace(/\s*\(DRAFT\)$/,'');}
function trAvg(a){var t=0;a.forEach(function(x){t+=x;});return a.length?t/a.length:0;}
function trActiveClans(){
  var cs=typeof playerClans==='function'?playerClans(S):[S.clan];
  if(cs.length>1&&TR.clan&&TR.clan!=='all'&&cs.indexOf(TR.clan)>=0)return [TR.clan];
  return cs;
}
function trNodes(){ // data.js lists each passive twice (no branch + 'passive'); show it once, in the Passives branch
  var cs=typeof playerClans==='function'?playerClans(S):[S.clan];
  var src=(cs.length>1&&TR.clan&&TR.clan!=='all'&&cs.indexOf(TR.clan)>=0)?((CLAN[TR.clan]&&CLAN[TR.clan].nodes)||[]):clanNodes(S.clan);
  var seen={},out=[];src.forEach(function(n){if(!nodeVisible(n))return;var i=seen[n.id];if(i==null){seen[n.id]=out.length;out.push(n);}else if(n.branch==='passive')out[i]=n;});return out;}
function trBranches(nodes){
  var present={},order=[];nodes.forEach(function(n){present[n.branch||'other']=1;});
  trActiveClans().forEach(function(cid){
    var c=CLAN[cid];if(!c||!c.branches)return;
    Object.keys(c.branches).forEach(function(b){if(present[b]&&b!=='passive'&&b!=='other'&&order.indexOf(b)<0)order.push(b);});
  });
  Object.keys(present).forEach(function(b){if(order.indexOf(b)<0&&b!=='passive'&&b!=='other')order.push(b);});
  if(present.other)order.push('other'); if(present.passive)order.push('passive');
  return order;
}
function trLabel(b){
  if(b==='other')return 'Other';
  var cs=trActiveClans(),allCs=typeof playerClans==='function'?playerClans(S):[S.clan];
  for(var i=0;i<cs.length;i++){var c=CLAN[cs[i]];if(c&&c.branches&&c.branches[b])return c.branches[b];}
  for(var j=0;j<allCs.length;j++){var c2=CLAN[allCs[j]];if(c2&&c2.branches&&c2.branches[b])return c2.branches[b];}
  return OPEN_BR[b]||b;
}
// Layered organic tree layout. Root row 0 at the bottom; in All mode branches pair left & right along boughs for dense mobile viewing.
function treeLayout(filter){
  var all=trNodes(),brs=trBranches(all),byId={},layer={},stack={};
  all.forEach(function(n){byId[n.id]=n;});
  var use=(filter&&filter!=='all'&&brs.indexOf(filter)>=0)?[filter]:brs,pas=use.filter(function(b){return b.indexOf(PATHS.PRE)===0;});use=use.filter(function(b){return pas.indexOf(b)<0;});
  function L(n){if(layer[n.id]!=null)return layer[n.id];if(stack[n.id])return T_RL[n.rank]||2;stack[n.id]=1;
    var l=T_RL[n.rank]||2;(n.requires||[]).forEach(function(r){var p=byId[r];if(p)l=Math.max(l,L(p)+1);});stack[n.id]=0;return layer[n.id]=l;}
  all.forEach(L);
  var VW=treeViewW(),pos={},hubs=[],curRow=1.08;
  var fullCols=Math.max(2,Math.min(4,Math.floor((VW-12)/TV_NW)));
  var weaveFull=[-0.23,0.21,-0.18,0.24,-0.11,0.19,-0.25,0.14];
  var weaveSide=[0.24,-0.18,0.28,-0.15,0.22,-0.20];
  function placeBranch(b,centerX,spanW,maxCols,startRow,side){
    var ns=all.filter(function(n){return (n.branch||'other')===b;});
    var have=ns.filter(function(n){return S.learned[n.id];}).length;
    var open=ns.some(function(n){return !nodeBlock(n);});
    hubs.push({id:'hub:'+b,b:b,x:centerX,row:startRow,count:ns.length,have:have,open:open,side:side||0});
    var byL={};ns.forEach(function(n){(byL[layer[n.id]]=byL[layer[n.id]]||[]).push(n);});
    var r=startRow+0.12,step=0;
    var minX=side>0?(Math.round(VW/2)+T_NW/2+2):(T_NW/2+6);
    var maxX=side<0?(Math.round(VW/2)-T_NW/2-2):(VW-T_NW/2-6);
    Object.keys(byL).map(Number).sort(function(p,q){return p-q;}).forEach(function(l){
      var arr=byL[l].slice().sort(function(p,q){
        var pa=(p.requires||[]).filter(function(id){return pos[id];}).map(function(id){return pos[id].x;});
        var qa=(q.requires||[]).filter(function(id){return pos[id];}).map(function(id){return pos[id].x;});
        return (pa.length?trAvg(pa):centerX)-(qa.length?trAvg(qa):centerX);
      });
      for(var i=0;i<arr.length;i+=maxCols){
        var chunk=arr.slice(i,i+maxCols);
        r+=(chunk.length===1&&!side)?0.86:0.96;
        step++;
        var spacing=0,sway=0;
        if(chunk.length===1){
          sway=side?(weaveSide[(step-1)%weaveSide.length]*spanW*0.52*side):(weaveFull[(step-1)%weaveFull.length]*spanW);
        }else if(chunk.length===2){
          spacing=side?Math.min(Math.max(78,spanW*0.48),90):Math.min(Math.max(118,spanW*0.44),168);
          sway=side?0:((step%2?1:-1)*14);
        }else{
          spacing=Math.min(Math.max(78,(spanW-22)/chunk.length),102);
        }
        chunk.forEach(function(n,k){
          var x=centerX+(k-(chunk.length-1)/2)*spacing+sway;
          x=Math.max(minX,Math.min(maxX,x));
          var rOff=0;
          if(chunk.length===2)rOff=(k===0?-0.08:0.08)*(side?side:(step%2?1:-1));
          else if(chunk.length>=3)rOff=-0.08*Math.abs(k-(chunk.length-1)/2);
          pos[n.id]={x:Math.round(x),row:r+rOff,n:n};
        });
      }
    });
    return Math.max(startRow+0.6,r);
  }
  /* the paths of a clan (paths.js): side by side, five steps each, right above the roots */
  for(var pi=0;pi<pas.length;pi+=3){var tri=pas.slice(pi,pi+3),top=curRow;tri.forEach(function(b,k){var cx=Math.round(VW*(k+.5)/tri.length),ns=all.filter(function(n){return n.branch===b;}).sort(function(p,q){return PATHS.own(p).i-PATHS.own(q).i;}),lean=tri.length===3?(k-1)*4:0;
      hubs.push({id:'hub:'+b,b:b,x:cx,row:curRow,count:ns.length,have:ns.filter(function(n){return S.learned[n.id];}).length,open:ns.some(function(n){return !nodeBlock(n);}),side:0,pa:pi?2:1});
      ns.forEach(function(n,i){var w=tri.length===1?(i%2?1:-1)*46:(i%2?1:-1)*7+lean;pos[n.id]={x:Math.max(44,Math.min(VW-44,Math.round(cx+w))),row:curRow+.98+i*1.08,n:n};top=Math.max(top,curRow+.98+i*1.08);});});curRow=top+1;}
  if(use.length>1&&VW>=340){
    var halfW=(VW-16)/2,cxL=8+halfW/2,cxR=VW-8-halfW/2;
    for(var bi=0;bi<use.length;bi+=2){
      if(bi+1<use.length){
        var endL=placeBranch(use[bi],Math.round(cxL),halfW,2,curRow,-1);
        var endR=placeBranch(use[bi+1],Math.round(cxR),halfW,2,curRow+0.12,1);
        curRow=Math.max(endL,endR)+0.95;
      }else{
        var endC=placeBranch(use[bi],Math.round(VW/2),VW-16,fullCols,curRow,0);
        curRow=endC+0.95;
      }
    }
  }else{
    use.forEach(function(b){
      var endC=placeBranch(b,Math.round(VW/2),VW-16,fullCols,curRow,0);
      curRow=endC+0.95;
    });
  }
  var maxRow=Math.max(2.5,curRow-0.55);
  var W=VW,H=Math.round(T_PADTOP+maxRow*TV_ROW+T_ROOTR*2+34+(TR.sel?T_SHEETPAD:12));
  function Y(r){return Math.round(T_PADTOP+(maxRow-r)*TV_ROW+T_R+8);}
  var root={id:'root',x:Math.round(VW/2),y:Y(0)};
  hubs.forEach(function(h){h.y=Y(h.row);});
  var nodes=[];Object.keys(pos).forEach(function(id){var p=pos[id];p.y=Y(p.row);p.id=id;nodes.push(p);});
  var edges=[];
  hubs.forEach(function(h,idx){
    var isBase=pas.length?h.pa===1:(use.length>1&&VW>=340)?idx<2:idx===0;
    var ax=root.x,ay=isBase?(root.y-T_ROOTR-6):(h.y+T_HUBH/2+44);
    edges.push({a:isBase?'root':'trunk',b:h.id,ax:ax,ay:ay,bx:h.x,by:h.y+T_HUBH/2,kind:'hub',hub:h});
  });
  var hubOf={};hubs.forEach(function(h){hubOf[h.b]=h;});
  nodes.forEach(function(p){var n=p.n,b=n.branch||'other',par=(n.requires||[]).filter(function(r){return pos[r];}),inb=par.filter(function(r){return (byId[r].branch||'other')===b;});
    par.forEach(function(r){var q=pos[r];edges.push({a:r,b:n.id,ax:q.x,ay:q.y-T_R+2,bx:p.x,by:p.y+T_R-2,kind:'req'});});
    if(!inb.length){var h=hubOf[b];if(h)edges.push({a:h.id,b:n.id,ax:h.x,ay:h.y-T_HUBH/2,bx:p.x,by:p.y+T_R-2,kind:'hub',hub:h});}
  });
  return {W:Math.round(W),H:Math.round(H),root:root,hubs:hubs,nodes:nodes,edges:edges,branches:brs,rows:Math.ceil(maxRow)+1,pos:pos};
}
function trState(n){var bl=nodeBlock(n);return bl==='learned'?'have':!bl?'open':'lock';}
function trEdgeState(e,lay){
  if((e.a==='root'||e.a==='trunk')&&e.hub){return e.hub.have?'lit':e.hub.open?'open':'dim';}
  var pl=(e.a==='root'||String(e.a).indexOf('hub:')===0)?true:!!S.learned[e.a],ch=lay.pos[e.b]?lay.pos[e.b].n:null;
  if(!ch){return 'dim';}
  if(pl&&S.learned[e.b])return 'lit'; if(pl&&!nodeBlock(ch))return 'open'; if(pl)return 'near'; return 'dim';
}
function trTag(n){
  var r=n.requirements||{},b=n.branch||'';
  if(b.indexOf('mangekyo_ab_')===0)return n.msTier===(n.msAb==='susanoo'?5:4)?'EMS':'MK';
  if(b.indexOf('mangekyo_u_')===0)return 'MK'; // p2e
  if((r.kekkei_genkai||[]).length||r.kg)return 'KG'; if((r.events||[]).length)return 'EV'; return '';
}
var T_LOCK='<svg class="tn-lock" viewBox="0 0 14 16" width="13" height="15" aria-hidden="true"><path d="M4.2 7V5a2.8 2.8 0 0 1 5.6 0v2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><rect x="2.2" y="7" width="9.6" height="7.4" rx="1.8" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="7" cy="10.4" r="1.1" fill="currentColor"/></svg>';
var T_SWORDS='<svg class="st-ico" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M2.5 13.5l3-3M13.5 13.5l-3-3M4 2.5l8 8-1.4 1.4-8-8V2.5H4zM12 2.5l-8 8 1.4 1.4 8-8V2.5H12z" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/></svg>';
var T_EL_KANJI={fire:'火',water:'水',lightning:'雷',wind:'風',earth:'土'};
function trNodeGlyph(n,st){
  if(st==='lock')return T_LOCK;
  if(n.msAb&&typeof msTreeIconHTML==='function')return msTreeIconHTML(n.msAb,'ms-eye-node');
  var el=typeof natNodeEl==='function'?natNodeEl(n):null;
  if(el&&T_EL_KANJI[el])return '<span class="tn-k">'+T_EL_KANJI[el]+'</span>';
  var b=String(n.branch||'').toLowerCase(),nm=String(n.name||'').toLowerCase();
  if(b.indexOf('mangekyo')>=0||b.indexOf('sharingan')>=0)return '<span class="tn-k">写</span>';
  if(b.indexOf('byakugan')>=0||b.indexOf('gentle')>=0)return '<span class="tn-k">白</span>';
  if(b.indexOf('rinnegan')>=0)return '<span class="tn-k">輪</span>';
  if(b.indexOf('tai')>=0||nm.indexOf('fist')>=0||nm.indexOf('kick')>=0)return '<span class="tn-k">体</span>';
  if(b.indexOf('gen')>=0||nm.indexOf('illusion')>=0)return '<span class="tn-k">幻</span>';
  if(b.indexOf('med')>=0||nm.indexOf('heal')>=0)return '<span class="tn-k">医</span>';
  if(b.indexOf('seal')>=0||b.indexOf('fuin')>=0||nm.indexOf('seal')>=0)return '<span class="tn-k">封</span>';
  if(b.indexOf('sens')>=0)return '<span class="tn-k">感</span>';
  if(b.indexOf('insect')>=0||b.indexOf('bug')>=0)return '<span class="tn-k">蟲</span>';
  if(b.indexOf('shadow')>=0)return '<span class="tn-k">影</span>';
  if(b.indexOf('puppet')>=0)return '<span class="tn-k">傀</span>';
  if(b.indexOf('mind')>=0)return '<span class="tn-k">心</span>';
  if(b.indexOf('wood')>=0||b.indexOf('mokuton')>=0)return '<span class="tn-k">木</span>';
  if(b.indexOf('ice')>=0)return '<span class="tn-k">氷</span>';
  if(b.indexOf('sand')>=0||b.indexOf('magnet')>=0)return '<span class="tn-k">砂</span>';
  if(b.indexOf('dog')>=0||b.indexOf('fang')>=0)return '<span class="tn-k">牙</span>';
  if(b.indexOf('expan')>=0)return '<span class="tn-k">倍</span>';
  if(n.type==='passive')return '<span class="tn-k">極</span>';
  return '<span class="tn-r">'+n.rank+'</span>';
}
function trNodeHTML(p){
  var n=p.n,st=trState(n),tag=trTag(n),glyph=trNodeGlyph(n,st),mb=st==='lock'?mtBlock(n):null,lvs=mb?'<em class="tn-lv">M'+mtNeed(n)+'</em>':'';
  var badge=st==='have'?'<i class="tn-b">'+n.rank+'</i>':st==='open'?'<i class="tn-b">+</i>':'';
  var rOff=st==='lock'?18:st==='open'?23:25;
  return '<button class="tn st-'+st+(n.type==='passive'?' pv':'')+(TR.sel===n.id?' sel':'')+'" data-nid="'+esc(n.id)+'" style="left:'+Math.round(p.x-T_NW/2)+'px;top:'+Math.round(p.y-rOff)+'px" title="'+esc(st==='lock'?(nodeBlock(n)||''):'')+'" aria-label="'+esc(n.name+', '+n.rank+'-rank, '+(st==='have'?'unlocked':st==='open'?'available':'locked'))+'">'+
    '<span class="tn-c">'+glyph+badge+lvs+(tag?'<u class="tn-g">'+tag+'</u>':'')+PATHS.pips(n)+((S.prac&&S.prac[n.id]&&!PATHS.step(n))?'<s class="tn-s">'+'★'.repeat(Math.min(5,Math.floor(S.prac[n.id]/2)))+'</s>':'')+'</span><span class="tn-l">'+esc(PATHS.own(n)?PATHS.short(PATHS.own(n)):n.name)+'</span></button>';
}
function trInkTreeSVG(){
  // Fixed-aspect 390x430 lush sumi-e bonsai ink tree anchored to the visible viewport (full crown + gnarled trunk + roots always visible)
  var W=390,H=430;
  var out='<svg class="st-ink-svg" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs>'+
    '<radialGradient id="inkHalo" cx="50%" cy="46%" r="54%"><stop offset="0%" stop-color="#766248" stop-opacity=".78"/><stop offset="44%" stop-color="#433628" stop-opacity=".52"/><stop offset="78%" stop-color="#1f1913" stop-opacity=".22"/><stop offset="100%" stop-color="#0d0b09" stop-opacity="0"/></radialGradient>'+
    '<radialGradient id="inkRootGlow" cx="50%" cy="88%" r="46%"><stop offset="0%" stop-color="#5a4732" stop-opacity=".58"/><stop offset="65%" stop-color="#261e16" stop-opacity=".24"/><stop offset="100%" stop-color="#0d0b09" stop-opacity="0"/></radialGradient>'+
    '</defs><g class="st-ink-tree">';
  // Warm parchment-ink aura behind the bonsai crown and root so the black ink silhouette pops dramatically
  out+='<ellipse cx="195" cy="185" rx="210" ry="185" fill="url(#inkHalo)"/>';
  out+='<ellipse cx="195" cy="378" rx="180" ry="86" fill="url(#inkRootGlow)"/>';
  // Back layer of soft ink-wash foliage clouds for lush depth across the upper & side canopy
  var backClouds=[
    [195,58,108,0.68,13],[102,82,88,0.64,14],[288,80,90,0.64,15],
    [48,148,80,0.60,11],[342,144,82,0.60,12],[54,228,72,0.52,16],[338,220,74,0.52,17]
  ];
  backClouds.forEach(function(c){out+=trFoliageCluster(c[0],c[1],c[2],c[3],c[4],1);});
  // Gnarled twisted roots anchoring around the bottom Training Ground emblem
  out+='<path d="M168 362 C154 388 116 400 48 418 C96 413 136 406 166 394 C150 407 124 419 92 428 C138 420 170 408 188 400 L204 400 C224 408 256 422 306 428 C272 418 244 406 226 394 C256 406 294 413 346 418 C280 400 242 388 224 362 Z" fill="#060504" opacity=".97"/>';
  out+='<path d="M178 384 C142 398 104 403 64 406 M214 384 C250 398 288 403 330 406 M186 392 C164 408 144 418 120 424 M206 392 C228 408 250 418 276 424" fill="none" stroke="#221a13" stroke-width="1.5" stroke-linecap="round" opacity=".58"/>';
  // Thick crooked gnarled sumi-e bonsai trunk rising from bottom center into the canopy
  out+='<path d="M169 382 C164 344 152 310 165 274 C176 244 200 218 193 180 C188 152 175 128 184 96 L202 94 C196 124 212 150 214 182 C216 218 202 248 210 278 C218 312 226 346 222 382 Z" fill="#050404" opacity=".98"/>';
  // Dry-brush bark texture streaks
  out+='<path d="M178 366 C172 328 164 294 176 258 C186 228 202 200 198 166" fill="none" stroke="#2c231a" stroke-width="2" stroke-linecap="round" opacity=".62"/>';
  out+='<path d="M210 362 C212 324 204 290 198 256 C194 226 206 196 204 162" fill="none" stroke="#261d15" stroke-width="1.5" stroke-linecap="round" opacity=".54"/>';
  // Sweeping gnarled primary & secondary ink boughs reaching wide left, right, and into the upper crown
  var boughs=[
    // Lower-left bonsai bough + twigs
    ['M172 312 C134 300 94 282 40 256',12.5,0.96],
    ['M118 292 C92 268 68 248 32 226',6.2,0.92],
    ['M82 276 C58 274 36 268 14 258',4.0,0.88],
    // Lower-right bonsai bough + twigs
    ['M214 302 C254 290 294 270 350 244',12.0,0.96],
    ['M270 282 C296 258 320 238 358 216',6.0,0.92],
    ['M306 266 C330 264 352 258 376 248',3.8,0.88],
    // Mid-left sweeping bough + forks
    ['M182 238 C136 218 88 200 22 168',10.5,0.96],
    ['M130 214 C102 184 74 160 36 130',5.6,0.92],
    ['M80 192 C56 172 38 156 12 140',3.6,0.86],
    // Mid-right sweeping bough + forks
    ['M208 226 C254 206 302 188 368 156',10.0,0.96],
    ['M260 202 C290 172 316 148 354 118',5.4,0.92],
    ['M312 180 C334 160 354 144 380 130',3.5,0.86],
    // Upper crown forks
    ['M190 162 C152 130 112 108 58 78',8.0,0.94],
    ['M144 126 C126 98 106 76 82 50',4.4,0.88],
    ['M202 154 C240 122 280 100 334 72',7.8,0.94],
    ['M248 118 C268 92 288 70 312 46',4.3,0.88],
    ['M194 120 C186 86 174 56 154 28',5.6,0.92],
    ['M198 118 C208 84 224 54 248 28',5.4,0.92]
  ];
  boughs.forEach(function(b){
    out+='<path d="'+b[0]+'" fill="none" stroke="#060504" stroke-width="'+b[1]+'" stroke-linecap="round" stroke-linejoin="round" opacity="'+b[2]+'"/>';
  });
  // Dense, lush, unmistakable sumi-e bonsai foliage crown pads filling the upper & side canopy
  var pads=[
    // Full upper crown (100% visible inside mobile viewport!)
    [195,28,88,0.94,31],[118,46,78,0.90,32],[274,44,80,0.90,33],
    [60,82,72,0.88,34],[332,78,74,0.88,35],[194,86,82,0.84,36],
    // Mid-upper lush canopy pads
    [40,144,72,0.90,41],[124,130,66,0.80,42],[268,126,68,0.80,43],[350,138,74,0.90,44],
    // Mid-lower bough pads
    [38,206,66,0.86,51],[112,196,54,0.72,52],[282,192,56,0.72,53],[352,200,68,0.86,54],
    // Lower bonsai shelf pads
    [54,264,62,0.82,61],[338,254,64,0.82,62]
  ];
  pads.forEach(function(p){out+=trFoliageCluster(p[0],p[1],p[2],p[3],p[4],0);});
  out+='</g></svg>';
  return out;
}
function trFoliageCluster(cx,cy,r,op,seed,soft){
  // Painterly sumi-e ink-wash foliage pad: ragged brush silhouette + dark ink core + crisp leaf tufts & ink flecks
  var pts=[],N=18;
  for(var i=0;i<N;i++){
    var a=(i/N)*Math.PI*2;
    var j=0.62+0.48*((Math.sin(i*2.9+seed*1.7)+1)/2);
    var rx=r*j*(i%3===0?1.22:0.92),ry=r*0.54*j*(i%2===0?1.16:0.82);
    pts.push(Math.round(cx+Math.cos(a)*rx)+','+Math.round(cy+Math.sin(a)*ry));
  }
  var out='<path d="M'+pts.join(' L')+' Z" fill="'+(soft?'#17130f':'#0f0c0a')+'" opacity="'+(op*(soft?0.78:0.86)).toFixed(2)+'"/>';
  if(!soft){
    var pts2=[];
    for(var m=0;m<12;m++){
      var a2=(m/12)*Math.PI*2+0.28;
      var j2=0.54+0.38*((Math.cos(m*3.3+seed*2.1)+1)/2);
      pts2.push(Math.round(cx+Math.cos(a2)*r*0.74*j2)+','+Math.round(cy+Math.sin(a2)*r*0.38*j2));
    }
    out+='<path d="M'+pts2.join(' L')+' Z" fill="#060404" opacity="'+op.toFixed(2)+'"/>';
    // Jagged sumi-e leaf brush tufts & ink flecks around the pad rim
    for(var f=0;f<7;f++){
      var fa=(f*0.92+seed*0.73),fd=r*(0.78+0.28*((f*3+seed)%3)*0.5);
      var fx=Math.round(cx+Math.cos(fa)*fd),fy=Math.round(cy+Math.sin(fa)*fd*0.54);
      var fr=(1.3+(f%3)*0.85).toFixed(1);
      out+='<circle cx="'+fx+'" cy="'+fy+'" r="'+fr+'" fill="#090706" opacity="'+(op*0.78).toFixed(2)+'"/>';
    }
  }
  return out;
}
function trRootSealSVG(){
  var glyphs=['忍','印','火','水','雷','風','土','道'],txt='',ticks='';
  for(var i=0;i<24;i++){
    var a=(i/24)*Math.PI*2,r1=46.5,r2=(i%3===0)?50:48.5;
    ticks+='<line x1="'+(52+Math.cos(a)*r1).toFixed(1)+'" y1="'+(52+Math.sin(a)*r1).toFixed(1)+'" x2="'+(52+Math.cos(a)*r2).toFixed(1)+'" y2="'+(52+Math.sin(a)*r2).toFixed(1)+'" stroke="#d9b05a" stroke-width="'+(i%3===0?'1.1':'0.7')+'" opacity=".75"/>';
  }
  for(var g=0;g<glyphs.length;g++){
    var ga=(g/glyphs.length)*Math.PI*2-Math.PI/2,gx=52+Math.cos(ga)*41.8,gy=52+Math.sin(ga)*41.8;
    txt+='<text x="'+gx.toFixed(1)+'" y="'+gy.toFixed(1)+'" text-anchor="middle" dominant-baseline="central" fill="#f0cb74" font-size="6.8" font-family="serif" opacity=".92">'+glyphs[g]+'</text>';
  }
  return '<svg class="root-seal" viewBox="0 0 104 104" width="96" height="96" aria-hidden="true">'+
    '<defs><radialGradient id="rsGlow" cx="50%" cy="50%" r="50%"><stop offset="55%" stop-color="#e04426" stop-opacity=".42"/><stop offset="85%" stop-color="#d4a94e" stop-opacity=".18"/><stop offset="100%" stop-color="#000" stop-opacity="0"/></radialGradient></defs>'+
    '<circle cx="52" cy="52" r="51" fill="url(#rsGlow)"/>'+
    '<circle cx="52" cy="52" r="46.5" fill="none" stroke="#c99b44" stroke-width="1.1" opacity=".88"/>'+
    '<circle cx="52" cy="52" r="37" fill="none" stroke="#e8c36c" stroke-width="1.2" stroke-dasharray="3 2.5" opacity=".82"/>'+
    ticks+txt+'</svg>';
}
function trBuild(){
  var allCs=typeof playerClans==='function'?playerClans(S):[S.clan];
  var key=allCs.join(',')+'|'+S.born+'|'+S.gen;
  if(TR.forKey!==key){TR.forKey=key;TR.clan='all';TR.branch=null;TR.sel=null;TR.key='';}
  if(allCs.length<=1||(TR.clan!=='all'&&allCs.indexOf(TR.clan)<0))TR.clan='all';
  if(!TR.branch){var a=treeLayout('all');
    if(a.W<=1300)TR.branch='all';
    else{var bs=a.branches,best=null;bs.forEach(function(b){if(best)return;if(clanNodes(S.clan).some(function(n){return (n.branch||'other')===b&&nodeVisible(n)&&!nodeBlock(n)&&n.type!=='passive';}))best=b;});TR.branch=best||bs[0]||'all';}}
  return treeLayout(TR.branch);
}
function reqRows(n){
  var r=n.requirements||{},rows=[],c=CLAN[S.clan];
  if(n.type!=='passive'){var mk=mtTrack(n),mm=mtGet(mk);rows.push({ok:mm.lv>=mtNeed(n),t:mtName(mk).replace(/^\S+ /,'')+' mastery '+mtNeed(n)+' (now '+mm.lv+')'});}
  if(n.open){var ri_=techRankMin(n.rank);rows.push({ok:RANK_IDX[S.rank]>=ri_,t:rankLabel(ri_)+' rank or higher'});} // p2d: clan jutsu show no rank requirement
  if(!n.open&&n.rank==='S'&&typeof S.clanStanding==='number')rows.push({ok:S.clanStanding>=CLAN_S_STANDING,t:'Clan standing '+CLAN_S_STANDING+'+ (now '+Math.round(S.clanStanding)+')'});
  var pw=PATHS.why(n);if(PATHS.own(n)&&!S.learned[n.id]&&pw)rows.push({ok:false,t:pw});
  if(!PATHS.own(n))(n.requires||[]).forEach(function(id){var p=findNode(id);rows.push({ok:!!S.learned[id],t:'Requires '+(p?p.name:id),nid:(p&&nodeVisible(p))?id:null});});
  famMissing(n).forEach(function(m){if((n.requires||[]).indexOf(m.node.id)>=0)return;rows.push({ok:false,t:'Requires '+m.name+' (base jutsu)',nid:m.node.id});});
  (r.kekkei_genkai||[]).concat(r.kg?[r.kg]:[]).forEach(function(k){rows.push({ok:hasKG(k),t:'Awaken '+(D.kgs[k]?D.kgs[k].name:k)});});
  (r.events||[]).forEach(function(id){var ev=null,cs=typeof playerClans==='function'?playerClans(S):[S.clan];for(var ci=0;ci<cs.length&&!ev;ci++){var cl=CLAN[cs[ci]];if(cl&&cl.events)ev=cl.events.filter(function(e){return e.id===id;})[0];}rows.push({ok:!!S.done[id],t:'Clan event: '+(ev?ev.name:id)});});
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
    var kgs=Object.keys(S.kg).filter(function(k){return !usesClanMastery(k)&&k.indexOf('mangekyo')<0;});
    if(kgs.length||S.mk){h+='<div class="sh-sub">Bloodline training</div>';
      kgs.forEach(function(k){h+='<div class="sh-s"><span>'+esc(D.kgs[k].name)+'</span><div class="tbar"><i style="width:'+clamp(S.kg[k].mastery,0,100)+'%"></i></div><b>'+S.kg[k].mastery+'</b><button class="stbtn sm" data-a="tkg" data-g="'+k+'"'+(trainLeft()<=0||!S.alive?' disabled':'')+'>Train</button></div>';});
      if(S.mk)h+='<div class="sh-s"><span>Mangekyō</span><div class="tbar"><i style="width:'+clamp(S.mk.u?S.mk.u.m||0:0,0,100)+'%"></i></div><b>'+Math.round(S.strain)+'/100 strain</b><button class="stbtn sm" data-a="tkg" data-g="mk"'+(trainLeft()<=0||!S.alive?' disabled':'')+'>Train</button></div>';}
    mtEnsure();var mtk=MT_KEYS.filter(function(k){return k.length>5||k==='tai'||k==='gen'||k==='clan'||natList(S).indexOf(k)>=0;}).concat(Object.keys(S.mast).filter(function(k){return k.indexOf('eye:')===0;}));
    h+='<div class="sh-sub">Jutsu mastery <a data-a="mtall" class="muted" style="float:right">all tracks ›</a></div>'+mtk.map(function(k){var m=S.mast[k];return '<div class="sh-s"><span>'+mtLabel(k)+'</span><div class="tbar"><i style="width:'+mtPct(k)+'%"></i></div><b>Lv '+m.lv+'</b><button class="stbtn sm" data-a="tmt" data-g="'+k+'"'+(trainLeft()<=0||S.age<4||!S.alive||m.lv>=5?' disabled':'')+'>Train</button></div>';}).join('');
    return h+'</div>';
  }
  var n=findNode(TR.sel);if(!n)return '';
  var st=trState(n),bl=nodeBlock(n),rows=reqRows(n),tag=trTag(n),prac=(S.prac&&S.prac[n.id])||0;
  var msIco=(n.msAb&&typeof msTreeIconHTML==='function')?msTreeIconHTML(n.msAb,'ms-eye-sheet'):'';
  h+='<div class="sh-h">'+(msIco||'<span class="sh-rk st-'+st+'">'+n.rank+'</span>')+'<div><b>'+esc(n.name)+'</b><div class="muted">'+esc(trLabel(n.branch||'other'))+' · '+(n.type==='passive'?'passive':'technique')+' · '+(st==='have'?'<span class="ok">Unlocked</span>':st==='open'?'<span class="av">Available</span>':'Locked')+(n.open?' · <span class="av">Open to everyone</span>':'')+(tag?' · '+({KG:'Kekkei Genkai gated',EV:'Clan event gated',MK:'Mangekyō branch',EMS:'Inherited (Eternal Mangekyō)'})[tag]:'')+'</div></div></div>';
  var pa=PATHS.html(n);h+=pa||trDesc(n);
  if(!pa||st!=='have')h+='<div class="sh-sub">Requirements</div><div class="sh-req">'+rows.map(function(r){return '<div class="'+(r.ok?'ok':'no')+'">'+(r.ok?'✓':'✗')+' '+(r.nid?'<a data-nid="'+esc(r.nid)+'">'+esc(r.t)+'</a>':esc(r.t))+'</div>';}).join('')+'</div>';
  if(LW.shows(n))h+=LW.html(n);
  else if(S.alive){
    if(st==='have')h+='<div class="sh-act"><button class="stbtn pri" data-a="prac" data-g="'+n.id+'"'+(trainLeft()<=0||S.age<4?' disabled':'')+'>Train · 1 🏋 ('+trainLeft()+' left)</button><span class="muted">Practised '+prac+'× · +'+STAT_LABEL[pracStat(n)]+'</span></div>';
    else if(!bl)h+='<div class="sh-act"><button class="stbtn pri" data-a="learn" data-g="'+n.id+'">'+(n.type==='passive'?'Learn':'✋ Learn')+'</button></div>';
    else h+='<div class="sh-act"><button class="stbtn" disabled>Locked · '+esc(bl)+'</button></div>';
  }
  return h+'</div>';
}
function treeTab(){
  var c=CLAN[S.clan],lay=trBuild();TR.lay=lay;
  var all=trNodes();
  var opts='<option value="all"'+(TR.branch==='all'?' selected':'')+'>Branch: All</option>'+lay.branches.map(function(b){var ns=all.filter(function(n){return (n.branch||'other')===b;}),have=ns.filter(function(n){return S.learned[n.id];}).length,can=ns.some(function(n){return !nodeBlock(n);});
    return '<option value="'+esc(b)+'"'+(TR.branch===b?' selected':'')+(can?' class="can"':'')+'>Branch: '+esc(trShort(trLabel(b)))+' '+have+'/'+ns.length+'</option>';}).join('');
  var natChip='';
  if(typeof natList==='function'&&typeof natCap==='function'&&typeof natText==='function'&&S&&S.nat){
    var nl=natList(S),ico=typeof natIconSVG==='function'?natIconSVG(nl[0]):'';
    natChip='<div class="muted nat-chip">'+ico+'<span>Chakra natures: <b>'+natText(S)+'</b> ('+nl.length+'/'+natCap(S)+')</span></div>';
  }
  var msHdrIco=(TR.branch&&TR.branch.indexOf('mangekyo_ab_')===0&&typeof msTreeIconHTML==='function')?msTreeIconHTML(TR.branch,'ms-eye-hub')+' ':'';
  var allCs=typeof playerClans==='function'?playerClans(S):[S.clan],actCs=trActiveClans();
  var titleTxt=actCs.length>1?(actCs.map(function(id){return CLAN[id].name;}).join(' + ')+' skill trees'):(CLAN[actCs[0]].name+' skill tree');
  var clanSw='';
  if(allCs.length>1){
    clanSw='<div class="st-clans" role="tablist" aria-label="Bloodline skill trees">'+
      '<button class="st-cbtn'+(TR.clan==='all'?' on':'')+'" data-tclan="all">All ('+allCs.map(function(id){return esc(CLAN[id].name);}).join(' + ')+')</button>'+
      allCs.map(function(id){return '<button class="st-cbtn'+(TR.clan===id?' on':'')+'" data-tclan="'+esc(id)+'">'+esc(CLAN[id].name)+'</button>';}).join('')+
    '</div>';
  }
  var h='<div class="st-top"><div class="st-top-l"><div class="st-title">'+msHdrIco+esc(titleTxt)+'</div>'+clanSw+
    '<div class="st-pick"><select class="st-sel" id="st-branch" aria-label="Branch filter">'+opts+'</select></div>'+natChip+'</div>'+
    '<div class="st-top-r">'+(typeof libBarHTML==='function'&&!TR.lib?libBarHTML():'')+LW.bar()+
    '<div class="st-pts"><span>'+T_SWORDS+'<em class="st-pts-t">Training <b>'+trainLeft()+'</b>/'+PROG.trainPts+'</em></span></div></div></div>';
  h+=PATHS.bar();
  var svg='<svg class="st-svg" width="'+lay.W+'" height="'+lay.H+'" viewBox="0 0 '+lay.W+' '+lay.H+'"><defs>'+
    '<filter id="glow" filterUnits="userSpaceOnUse" x="-40" y="-40" width="'+(lay.W+80)+'" height="'+(lay.H+80)+'"><feGaussianBlur stdDeviation="2.8" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>'+
    '</defs>';
  var order={dim:0,near:1,open:2,lit:3},eh=[[],[],[],[]];
  lay.edges.forEach(function(e){
    var st=trEdgeState(e,lay),dx=e.bx-e.ax,dy=e.by-e.ay;
    var bow=Math.abs(dx)<18?((Math.round(e.ay/30)%2===0?1:-1)*22):0;
    var c1x=Math.round(e.ax+dx*0.14+bow),c1y=Math.round(e.ay+dy*0.56);
    var c2x=Math.round(e.bx-dx*0.14-bow*0.65),c2y=Math.round(e.by-dy*0.44);
    var d='M'+Math.round(e.ax)+' '+Math.round(e.ay)+' C'+c1x+' '+c1y+' '+c2x+' '+c2y+' '+Math.round(e.bx)+' '+Math.round(e.by);
    if(st==='lit'||st==='open')eh[order[st]].push('<path class="e-glow-'+st+'" d="'+d+'"/>');
    eh[order[st]].push('<path class="e-'+st+(e.kind==='hub'?' e-hub':'')+'" d="'+d+'"/>');
  });
  svg+=eh[0].concat(eh[1],eh[2],eh[3]).join('')+'</svg>';
  var nodesH='<button class="tn tr-root'+(TR.sel==='root'?' sel':'')+'" data-root="1" style="left:'+Math.round(lay.root.x-52)+'px;top:'+Math.round(lay.root.y-48)+'px" aria-label="Training Ground"><span class="root-wrap">'+trRootSealSVG()+'<span class="tn-c root"><span class="tn-r">'+esc((c.jp||'忍').charAt(0))+'</span></span></span><span class="tn-l">Training Ground</span></button>';
  lay.hubs.forEach(function(hb){var hIco=(hb.b.indexOf('mangekyo_ab_')===0&&typeof msTreeIconHTML==='function')?msTreeIconHTML(hb.b,'ms-eye-hub'):'';nodesH+='<button class="th'+(hb.pa?' pa':'')+PATHS.mark(hb.b)+(hb.have?' have':hb.open?' open':'')+(hIco?' th-ms':'')+'" data-hub="'+esc(hb.b)+'" style="left:'+Math.round(hb.x-T_HUBW/2)+'px;top:'+Math.round(hb.y-T_HUBH/2)+'px;width:'+T_HUBW+'px">'+hIco+'<span>'+esc(trShort(trLabel(hb.b)))+'</span></button>';});
  lay.nodes.forEach(function(p){nodesH+=trNodeHTML(p);});
  var lockLg='<svg class="lg-lock" viewBox="0 0 14 16" width="10" height="11" aria-hidden="true"><path d="M4.2 7V5a2.8 2.8 0 0 1 5.6 0v2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><rect x="2.2" y="7" width="9.6" height="7.4" rx="1.8" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>';
  h+='<div class="st-wrap"><div class="st-bg" aria-hidden="true">'+trInkTreeSVG()+'</div><div class="st-view" id="st-view"><div class="st-canvas" style="width:'+lay.W+'px;height:'+lay.H+'px">'+svg+nodesH+'</div></div>'+
    '<div class="st-legend"><span>'+lockLg+'Locked</span><span><i class="lg open"></i>Available</span><span><i class="lg have"></i>Unlocked</span><span class="muted">Tap a node · scroll up and down</span></div>'+trSheet()+'</div>';
  return h;
}
function skillsTab(){return TR.lib?libraryTab():treeTab();} // p2d: Library button sits inline on the tree title line (was a full row above it)
function treeSelect(id){TR.sel=(TR.sel===id)?null:id;TR.focus=!!TR.sel;render();}
function treeBind(){
  var v=$('st-view');if(!v||!TR.lay)return;var lay=TR.lay,key=S.clan+'|'+TR.branch;
  if(TR.key!==key){TR.key=key;TR.fresh=true;}
  var vh=v.clientHeight||360;
  function scrollToRoot(){
    var sh=v.scrollHeight||lay.H,ch=v.clientHeight||vh;
    v.scrollTop=Math.max(0,sh-ch);
    TR.sy=v.scrollTop;
  }
  if(TR.fresh){
    scrollToRoot();
    TR.fresh=false;
    if(typeof requestAnimationFrame==='function')requestAnimationFrame(scrollToRoot);
  }else{v.scrollTop=TR.sy;}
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
    if(t.getAttribute('data-hub')){var b=t.getAttribute('data-hub');if(TR.branch==='all'){TR.branch=b;TR.sel=null;TR.sx=TR.sy=0;TR.fresh=true;render();}return;}
    treeSelect(t.getAttribute('data-nid'));
  };
  var sel=$('st-branch');if(sel)sel.onchange=function(){TR.branch=sel.value;TR.sel=null;TR.sx=TR.sy=0;TR.fresh=true;render();};
  Array.prototype.forEach.call($('main').querySelectorAll('[data-tclan]'),function(b){b.onclick=function(){TR.clan=b.getAttribute('data-tclan')||'all';TR.branch='all';TR.sel=null;TR.sx=TR.sy=0;TR.fresh=true;render();};});
  Array.prototype.forEach.call($('main').querySelectorAll('.st-x'),function(b){b.onclick=function(){TR.sel=null;render();};});
  Array.prototype.forEach.call($('main').querySelectorAll('.sh-req a'),function(a){a.onclick=function(){TR.sel=a.getAttribute('data-nid');TR.focus=true;render();};});
}
function treeAction(a,g){
  if(libAction(a,g))return;
  if(a==='prac')practise(g); if(a==='tstat')train(g); if(a==='tkg')trainKG(g);
}
