/* ---------- skill tree screen (v0.2.2 + sumi-e ink-tree restyle): a real tree, root at the bottom, SVG links, detail sheet, all training lives here ---------- */
var TR={sel:null,branch:null,forKey:'',key:'',sx:0,sy:0,fresh:true,focus:false,lay:null};
var T_NW=76,T_ROW=82,T_PADX=24,T_PADTOP=36,T_R=25,T_HUBW=104,T_HUBH=24,T_ROOTR=36,T_SHEETPAD=250;
var TV_NW=76,TV_ROW=82,TV_COLS=4;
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
// Layered organic tree layout. Root row 0 at the bottom; in All mode branches pair left & right along boughs for dense mobile viewing.
function treeLayout(filter){
  var all=trNodes(),brs=trBranches(all),byId={},layer={},stack={};
  all.forEach(function(n){byId[n.id]=n;});
  var use=(filter&&filter!=='all'&&brs.indexOf(filter)>=0)?[filter]:brs;
  function L(n){if(layer[n.id]!=null)return layer[n.id];if(stack[n.id])return T_RL[n.rank]||2;stack[n.id]=1;
    var l=T_RL[n.rank]||2;(n.requires||[]).forEach(function(r){var p=byId[r];if(p)l=Math.max(l,L(p)+1);});stack[n.id]=0;return layer[n.id]=l;}
  all.forEach(L);
  var VW=treeViewW(),pos={},hubs=[],curRow=1.08;
  var fullCols=Math.max(2,Math.min(4,Math.floor((VW-12)/TV_NW)));
  function placeBranch(b,centerX,spanW,maxCols,startRow,side){
    var ns=all.filter(function(n){return (n.branch||'other')===b;});
    var have=ns.filter(function(n){return S.learned[n.id];}).length;
    var open=ns.some(function(n){return !nodeBlock(n);});
    hubs.push({id:'hub:'+b,b:b,x:centerX,row:startRow,count:ns.length,have:have,open:open,side:side||0});
    var byL={};ns.forEach(function(n){(byL[layer[n.id]]=byL[layer[n.id]]||[]).push(n);});
    var r=startRow-0.12,step=0;
    Object.keys(byL).map(Number).sort(function(p,q){return p-q;}).forEach(function(l){
      var arr=byL[l].slice().sort(function(p,q){
        var pa=(p.requires||[]).filter(function(id){return pos[id];}).map(function(id){return pos[id].x;});
        var qa=(q.requires||[]).filter(function(id){return pos[id];}).map(function(id){return pos[id].x;});
        return (pa.length?trAvg(pa):centerX)-(qa.length?trAvg(qa):centerX);
      });
      for(var i=0;i<arr.length;i+=maxCols){
        r+=1; step++;
        var chunk=arr.slice(i,i+maxCols);
        var spacing=chunk.length>1?Math.min(Math.max(76,spanW/chunk.length),94):0;
        var sway=(chunk.length===1&&side)?((step%2?1:-1)*10*side):0;
        chunk.forEach(function(n,k){
          var x=centerX+(k-(chunk.length-1)/2)*spacing+sway;
          x=Math.max(T_NW/2+4,Math.min(VW-T_NW/2-4,x));
          pos[n.id]={x:Math.round(x),row:r,n:n};
        });
      }
    });
    return Math.max(startRow+0.6,r);
  }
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
  var W=VW,H=Math.round(T_PADTOP+maxRow*TV_ROW+T_ROOTR*2+46+(TR.sel?T_SHEETPAD:16));
  function Y(r){return Math.round(T_PADTOP+(maxRow-r)*TV_ROW+T_R+8);}
  var root={id:'root',x:Math.round(VW/2),y:Y(0)};
  hubs.forEach(function(h){h.y=Y(h.row);});
  var nodes=[];Object.keys(pos).forEach(function(id){var p=pos[id];p.y=Y(p.row);p.id=id;nodes.push(p);});
  var edges=[];
  hubs.forEach(function(h,idx){
    var isBase=(use.length>1&&VW>=340)?idx<2:idx===0;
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
  if(b.indexOf('mangekyo_u_')===0)return 'MK'; // p2e
  if(b.indexOf('mangekyo_')===0){return (S.mk&&('mk_'+b.slice(9))!==S.mk.pair)?'EMS':'MK';}
  if((r.kekkei_genkai||[]).length||r.kg)return 'KG'; if((r.events||[]).length)return 'EV'; return '';
}
var T_LOCK='<svg class="tn-lock" viewBox="0 0 14 16" width="13" height="15" aria-hidden="true"><path d="M4.2 7V5a2.8 2.8 0 0 1 5.6 0v2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><rect x="2.2" y="7" width="9.6" height="7.4" rx="1.8" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="7" cy="10.4" r="1.1" fill="currentColor"/></svg>';
var T_SWORDS='<svg class="st-ico" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M2.5 13.5l3-3M13.5 13.5l-3-3M4 2.5l8 8-1.4 1.4-8-8V2.5H4zM12 2.5l-8 8 1.4 1.4 8-8V2.5H12z" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/></svg>';
var T_EL_KANJI={fire:'火',water:'水',lightning:'雷',wind:'風',earth:'土'};
function trNodeGlyph(n,st){
  if(st==='lock')return T_LOCK;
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
    '<span class="tn-c">'+glyph+badge+lvs+(tag?'<u class="tn-g">'+tag+'</u>':'')+((S.prac&&S.prac[n.id])?'<s class="tn-s">'+'★'.repeat(Math.min(5,Math.floor(S.prac[n.id]/2)))+'</s>':'')+'</span><span class="tn-l">'+esc(n.name)+'</span></button>';
}
function trInkTreeSVG(lay){
  var W=lay.W,H=lay.H,rx=lay.root.x,ry=lay.root.y;
  var out='<g class="st-ink-tree" aria-hidden="true">';
  // Warm parchment-ink glow pools behind the lower & upper canopy so dark sumi-e ink silhouettes pop sharply
  for(var hy=ry-190;hy>40;hy-=380){
    out+='<ellipse cx="'+rx+'" cy="'+Math.round(hy)+'" rx="'+Math.round(W*0.54)+'" ry="220" fill="url(#inkHalo)"/>';
  }
  // Twisted gnarled roots anchoring around the root emblem
  out+='<path d="M'+(rx-26)+' '+(ry-24)+' C'+(rx-40)+' '+(ry+8)+' '+(rx-82)+' '+(ry+18)+' '+(rx-136)+' '+(ry+36)+' C'+(rx-92)+' '+(ry+32)+' '+(rx-56)+' '+(ry+26)+' '+(rx-30)+' '+(ry+14)+' C'+(rx-44)+' '+(ry+28)+' '+(rx-68)+' '+(ry+42)+' '+(rx-98)+' '+(ry+52)+' C'+(rx-52)+' '+(ry+44)+' '+(rx-22)+' '+(ry+30)+' '+(rx-6)+' '+(ry+22)+' L'+(rx+8)+' '+(ry+22)+' C'+(rx+26)+' '+(ry+32)+' '+(rx+56)+' '+(ry+46)+' '+(rx+106)+' '+(ry+54)+' C'+(rx+74)+' '+(ry+40)+' '+(rx+48)+' '+(ry+26)+' '+(rx+32)+' '+(ry+14)+' C'+(rx+58)+' '+(ry+26)+' '+(rx+96)+' '+(ry+32)+' '+(rx+142)+' '+(ry+38)+' C'+(rx+88)+' '+(ry+16)+' '+(rx+44)+' '+(ry+6)+' '+(rx+26)+' '+(ry-24)+' Z" fill="#090706" opacity=".95"/>';
  // Gnarled crooked sumi-e trunk rising up through the canopy
  var topY=Math.max(48,Math.round(T_PADTOP+24));
  var segs=Math.max(3,Math.round((ry-topY)/145));
  var tx=rx,ty=ry+4;
  var trunkL=['M'+(rx-22)+' '+(ry+8)],trunkR=[];
  for(var s=1;s<=segs;s++){
    var f=s/segs,ny=Math.round(ry-(ry-topY)*f);
    var lean=(s%2===1?-1:1)*Math.round(12*(1-f*0.35));
    var nx=rx+lean,hw=Math.max(4,Math.round(21*(1-f*0.76)));
    var cy1=Math.round((ty+ny)/2+14),cy2=Math.round((ty+ny)/2-14);
    trunkL.push('C'+(tx-hw-5)+' '+cy1+' '+(nx-hw-3)+' '+cy2+' '+(nx-hw)+' '+ny);
    trunkR.unshift('C'+(nx+hw+3)+' '+cy2+' '+(tx+hw+5)+' '+cy1+' '+(tx+hw)+' '+ty);
    // Primary crooked boughs reaching left and right at each tier
    var reachL=Math.round(W*(0.36+0.12*(s%2))),reachR=Math.round(W*(0.36+0.12*((s+1)%2)));
    var byL=Math.max(26,ny-28-(s%2)*18),byR=Math.max(26,ny-22-((s+1)%2)*20);
    var bw=Math.max(3.5,Math.round(11*(1-f*0.52)));
    // Left gnarled bough + secondary twig
    out+='<path d="M'+(nx-hw+2)+' '+(ny+10)+' C'+(nx-reachL*0.36)+' '+(ny+2)+' '+(nx-reachL*0.66)+' '+(byL+22)+' '+(nx-reachL)+' '+byL+'" fill="none" stroke="#090706" stroke-width="'+bw+'" stroke-linecap="round" opacity=".92"/>';
    out+='<path d="M'+Math.round(nx-reachL*0.52)+' '+Math.round((ny+byL)/2+8)+' C'+Math.round(nx-reachL*0.68)+' '+Math.round(byL-12)+' '+Math.round(nx-reachL*0.82)+' '+Math.round(byL-22)+' '+Math.round(nx-reachL*0.92)+' '+Math.round(byL-34)+'" fill="none" stroke="#0b0908" stroke-width="'+Math.max(2,bw*0.48).toFixed(1)+'" stroke-linecap="round" opacity=".86"/>';
    // Right gnarled bough + secondary twig
    out+='<path d="M'+(nx+hw-2)+' '+(ny+12)+' C'+(nx+reachR*0.36)+' '+(ny+4)+' '+(nx+reachR*0.68)+' '+(byR+24)+' '+(nx+reachR)+' '+byR+'" fill="none" stroke="#090706" stroke-width="'+bw+'" stroke-linecap="round" opacity=".92"/>';
    out+='<path d="M'+Math.round(nx+reachR*0.48)+' '+Math.round((ny+byR)/2+10)+' C'+Math.round(nx+reachR*0.66)+' '+Math.round(byR-10)+' '+Math.round(nx+reachR*0.80)+' '+Math.round(byR-22)+' '+Math.round(nx+reachR*0.90)+' '+Math.round(byR-32)+'" fill="none" stroke="#0b0908" stroke-width="'+Math.max(2,bw*0.48).toFixed(1)+'" stroke-linecap="round" opacity=".86"/>';
    // Crisp jagged painterly sumi-e ink-wash foliage clusters (no blurry ovals)
    out+=trFoliageCluster(Math.round(nx-reachL*0.76),Math.round(byL-6),58+((s*13)%18),0.84,s*3+1);
    out+=trFoliageCluster(Math.round(nx+reachR*0.74),Math.round(byR-4),56+((s*17)%18),0.82,s*3+2);
    out+=trFoliageCluster(Math.round(nx+(s%2?-26:28)),Math.round(ny-26),48+((s*11)%16),0.56,s*3+3);
    tx=nx;ty=ny;
  }
  out+='<path d="'+trunkL.join(' ')+' L'+(tx+4)+' '+ty+' '+trunkR.join(' ')+' Z" fill="#080606" opacity=".96"/>';
  // Subtle dry-brush bark texture lines on lower trunk
  out+='<path d="M'+(rx-6)+' '+(ry-12)+' C'+(rx-10)+' '+(ry-62)+' '+(rx-4)+' '+(ry-110)+' '+(rx-9)+' '+(ry-162)+'" fill="none" stroke="#241c15" stroke-width="1.4" stroke-linecap="round" opacity=".65"/>';
  out+='<path d="M'+(rx+7)+' '+(ry-18)+' C'+(rx+11)+' '+(ry-68)+' '+(rx+5)+' '+(ry-122)+' '+(rx+8)+' '+(ry-174)+'" fill="none" stroke="#211913" stroke-width="1.2" stroke-linecap="round" opacity=".55"/>';
  // Crown foliage at the very top
  out+=trFoliageCluster(rx,topY+4,72,0.88,91);
  out+=trFoliageCluster(rx-66,topY+24,52,0.70,92);
  out+=trFoliageCluster(rx+68,topY+20,54,0.72,93);
  out+='</g>';
  return out;
}
function trFoliageCluster(cx,cy,r,op,seed){
  // Multi-layered jagged sumi-e ink brush strokes + ink flecks
  var pts=[],N=14;
  for(var i=0;i<N;i++){
    var a=(i/N)*Math.PI*2;
    var j=0.66+0.44*((Math.sin(i*2.7+seed*1.9)+1)/2);
    var rx=r*j*(i%3===0?1.18:0.94),ry=r*0.58*j*(i%2===0?1.12:0.86);
    pts.push(Math.round(cx+Math.cos(a)*rx)+','+Math.round(cy+Math.sin(a)*ry));
  }
  var d='M'+pts[0];
  for(var k=1;k<pts.length;k++)d+=' L'+pts[k];
  d+=' Z';
  // Inner darker brush core + subtle outer ink-wash layer + crisp flecks
  var pts2=[];
  for(var m=0;m<10;m++){
    var a2=(m/10)*Math.PI*2+0.35;
    var j2=0.52+0.35*((Math.cos(m*3.1+seed*2.3)+1)/2);
    pts2.push(Math.round(cx+Math.cos(a2)*r*0.72*j2)+','+Math.round(cy+Math.sin(a2)*r*0.42*j2));
  }
  var flecks='';
  for(var f=0;f<5;f++){
    var fa=(f*1.31+seed*0.7),fd=r*(0.82+0.26*(f%3));
    flecks+='<circle cx="'+Math.round(cx+Math.cos(fa)*fd)+'" cy="'+Math.round(cy+Math.sin(fa)*fd*0.58)+'" r="'+(1.1+(f%2)*0.9).toFixed(1)+'" fill="#0b0908" opacity="'+(op*0.75).toFixed(2)+'"/>';
  }
  return '<path d="'+d+'" fill="#110e0c" opacity="'+(op*0.78).toFixed(2)+'"/><path d="M'+pts2.join(' L')+' Z" fill="#070505" opacity="'+op.toFixed(2)+'"/>'+flecks;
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
    h+='<div class="sh-sub">Jutsu mastery <a data-a="mtall" class="muted" style="float:right">all tracks ›</a></div>'+mtk.map(function(k){var m=S.mast[k];return '<div class="sh-s"><span>'+mtLabel(k)+'</span><div class="tbar"><i style="width:'+mtPct(k)+'%"></i></div><b>Lv '+m.lv+'</b><button class="stbtn sm" data-a="tmt" data-g="'+k+'"'+(trainLeft()<=0||S.age<4||!S.alive||m.lv>=5?' disabled':'')+'>Train</button></div>';}).join('');
    return h+'</div>';
  }
  var n=findNode(TR.sel);if(!n)return '';
  var st=trState(n),bl=nodeBlock(n),rows=reqRows(n),tag=trTag(n),prac=(S.prac&&S.prac[n.id])||0;
  h+='<div class="sh-h"><span class="sh-rk st-'+st+'">'+n.rank+'</span><div><b>'+esc(n.name)+'</b><div class="muted">'+esc(trLabel(n.branch||'other'))+' · '+(n.type==='passive'?'passive':'technique')+' · '+(st==='have'?'<span class="ok">Unlocked</span>':st==='open'?'<span class="av">Available</span>':'Locked')+(n.open?' · <span class="av">Open to everyone</span>':'')+(tag?' · '+({KG:'Kekkei Genkai gated',EV:'Clan event gated',MK:'Mangekyō branch',EMS:'Inherited (Eternal Mangekyō)'})[tag]:'')+'</div></div></div>';
  h+=trDesc(n);
  h+='<div class="sh-sub">Requirements</div><div class="sh-req">'+rows.map(function(r){return '<div class="'+(r.ok?'ok':'no')+'">'+(r.ok?'✓':'✗')+' '+(r.nid?'<a data-nid="'+esc(r.nid)+'">'+esc(r.t)+'</a>':esc(r.t))+'</div>';}).join('')+'</div>';
  if(S.alive){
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
  var h='<div class="st-top"><div class="st-top-l"><div class="st-title">'+esc(c.name)+' skill tree</div>'+
    '<div class="st-pick"><select class="st-sel" id="st-branch" aria-label="Branch filter">'+opts+'</select></div>'+natChip+'</div>'+
    '<div class="st-top-r">'+(typeof libBarHTML==='function'&&!TR.lib?libBarHTML():'')+
    '<div class="st-pts"><span>'+T_SWORDS+'<em class="st-pts-t">Training <b>'+trainLeft()+'</b>/'+PROG.trainPts+'</em></span></div></div></div>';
  var svg='<svg class="st-svg" width="'+lay.W+'" height="'+lay.H+'" viewBox="0 0 '+lay.W+' '+lay.H+'"><defs>'+
    '<filter id="glow" filterUnits="userSpaceOnUse" x="-40" y="-40" width="'+(lay.W+80)+'" height="'+(lay.H+80)+'"><feGaussianBlur stdDeviation="2.8" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>'+
    '<radialGradient id="inkHalo" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#4e4132" stop-opacity=".72"/><stop offset="52%" stop-color="#2c241c" stop-opacity=".42"/><stop offset="100%" stop-color="#0e0c0a" stop-opacity="0"/></radialGradient>'+
    '</defs>'+trInkTreeSVG(lay);
  var order={dim:0,near:1,open:2,lit:3},eh=[[],[],[],[]];
  lay.edges.forEach(function(e){
    var st=trEdgeState(e,lay),dx=e.bx-e.ax,dy=e.by-e.ay;
    var bow=Math.abs(dx)<6?((e.ay%2===0?1:-1)*8):0;
    var c1x=Math.round(e.ax+dx*0.18+bow),c1y=Math.round(e.ay+dy*0.48);
    var c2x=Math.round(e.bx-dx*0.18-bow*0.5),c2y=Math.round(e.by-dy*0.42);
    var d='M'+Math.round(e.ax)+' '+Math.round(e.ay)+' C'+c1x+' '+c1y+' '+c2x+' '+c2y+' '+Math.round(e.bx)+' '+Math.round(e.by);
    if(st==='lit'||st==='open')eh[order[st]].push('<path class="e-glow-'+st+'" d="'+d+'"/>');
    eh[order[st]].push('<path class="e-'+st+(e.kind==='hub'?' e-hub':'')+'" d="'+d+'"/>');
  });
  svg+=eh[0].concat(eh[1],eh[2],eh[3]).join('')+'</svg>';
  var nodesH='<button class="tn tr-root'+(TR.sel==='root'?' sel':'')+'" data-root="1" style="left:'+Math.round(lay.root.x-52)+'px;top:'+Math.round(lay.root.y-48)+'px" aria-label="Training Ground"><span class="root-wrap">'+trRootSealSVG()+'<span class="tn-c root"><span class="tn-r">'+esc((c.jp||'忍').charAt(0))+'</span></span></span><span class="tn-l">Training Ground</span></button>';
  lay.hubs.forEach(function(hb){nodesH+='<button class="th'+(hb.have?' have':hb.open?' open':'')+'" data-hub="'+esc(hb.b)+'" style="left:'+Math.round(hb.x-T_HUBW/2)+'px;top:'+Math.round(hb.y-T_HUBH/2)+'px;width:'+T_HUBW+'px">'+esc(trShort(trLabel(hb.b)))+'</button>';});
  lay.nodes.forEach(function(p){nodesH+=trNodeHTML(p);});
  var lockLg='<svg class="lg-lock" viewBox="0 0 14 16" width="10" height="11" aria-hidden="true"><path d="M4.2 7V5a2.8 2.8 0 0 1 5.6 0v2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><rect x="2.2" y="7" width="9.6" height="7.4" rx="1.8" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>';
  h+='<div class="st-wrap"><div class="st-view" id="st-view"><div class="st-canvas" style="width:'+lay.W+'px;height:'+lay.H+'px">'+svg+nodesH+'</div></div>'+
    '<div class="st-legend"><span>'+lockLg+'Locked</span><span><i class="lg open"></i>Available</span><span><i class="lg have"></i>Unlocked</span><span class="muted">Tap a node · scroll up and down</span></div>'+trSheet()+'</div>';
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
