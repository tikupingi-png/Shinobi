/* Full-screen Kekkei Genkai awakening scenes for the 13 elemental and body bloodlines.
   Painterly tapered-ribbon brushwork, organic silhouettes, and volumetric glow matching eyefx.js.
   3.5 s duration, tap-to-skip, respecting EYEFX.KEY on/off, prefers-reduced-motion, and HEADLESS/SL_AUTO. */
(function(){
  'use strict';
  const {sin,cos,abs,min,max,PI,pow,sqrt,atan2,floor,hypot,exp}=Math, tau=2*PI;
  const clamp=(v,a=0,b=1)=>max(a,min(b,v));
  const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
  const easeOut=x=>1-pow(1-clamp(x),3);
  const rand=i=>{const s=sin(i*127.1+311.7)*43758.5453;return s-floor(s);};

  function radGlow(c,x,y,r0,r1,stops){
    const R=max(1,r1);
    const g=c.createRadialGradient(x,y,r0,x,y,R);
    for(let i=0;i<stops.length;i++)g.addColorStop(stops[i][0],stops[i][1]);
    c.fillStyle=g;
    c.beginPath();c.arc(x,y,R,0,tau);c.fill();
  }

  function stage(c,W,H,bg0,bg1,bg2){
    c.save();
    const bg=c.createRadialGradient(W*.5,H*.4,8,W*.5,H*.48,max(W,H)*.88);
    bg.addColorStop(0,bg0);bg.addColorStop(.52,bg1);bg.addColorStop(1,bg2);
    c.fillStyle=bg;c.fillRect(0,0,W,H);
    const s=min(W/800,H/1040);
    c.translate(W*.5,H*.5);
    c.scale(s,s);
    return {s, hw:max(420,W/(2*s)+16), hh:max(560,H/(2*s)+16)};
  }

  // Smooth tapered polygon along a spine of [x,y] points with custom width(p) function
  function traceTaper(c,pts,wFn){
    const n=pts.length-1;
    if(n<1)return;
    const L=[],R=[];
    for(let i=0;i<=n;i++){
      const p=i/n, a=pts[max(0,i-1)], b=pts[min(n,i+1)];
      const dx=b[0]-a[0], dy=b[1]-a[1], d=hypot(dx,dy)||1;
      const w=wFn(p,i), nx=-dy/d*w, ny=dx/d*w;
      L.push([pts[i][0]+nx,pts[i][1]+ny]);
      R.push([pts[i][0]-nx,pts[i][1]-ny]);
    }
    c.beginPath();
    c.moveTo(L[0][0],L[0][1]);
    for(let i=1;i<=n;i++)c.lineTo(L[i][0],L[i][1]);
    for(let i=n;i>=0;i--)c.lineTo(R[i][0],R[i][1]);
    c.closePath();
  }

  // Painterly multi-pass luminous tapered ribbon (inspired by eyefx.js msBrush)
  function glowRibbon(c,fn,width,hue,sat,alpha,steps,passes){
    if(alpha<.004)return;
    const n=steps||44, pts=[];
    for(let i=0;i<=n;i++)pts.push(fn(i/n));
    const perp=pts.map((pt,i)=>{
      const a=pts[max(0,i-1)],b=pts[min(n,i+1)],dx=b[0]-a[0],dy=b[1]-a[1];
      const r=width*pow(sin(PI*i/n),.68)/(hypot(dx,dy)||1);
      return [-dy*r,dx*r];
    });
    const layers=passes||[[1.55,.11,42],[.85,.24,54],[.42,.52,66],[.14,.9,88]];
    c.save();c.globalCompositeOperation='lighter';
    for(let k=0;k<layers.length;k++){
      const [wm,am,lum]=layers[k];
      c.fillStyle='hsl('+hue+','+sat+'%,'+lum+'%)';
      c.globalAlpha=min(1,alpha*am);
      c.beginPath();
      for(let i=0;i<=n;i++)c.lineTo(pts[i][0]+wm*perp[i][0],pts[i][1]+wm*perp[i][1]);
      for(let i=n;i>=0;i--)c.lineTo(pts[i][0]-wm*perp[i][0],pts[i][1]-wm*perp[i][1]);
      c.closePath();c.fill();
    }
    c.restore();
  }

  // Multi-lobed volumetric soft cloud/mist puff
  function mistPuff(c,x,y,r,rgb0,rgb1,alpha,seed){
    if(alpha<.005||r<1)return;
    for(let k=0;k<4;k++){
      const a=rand(seed+k*7)*tau, d=r*(.18+rand(seed+k*13)*.26);
      const rr=r*(.62+rand(seed+k*19)*.48);
      radGlow(c,x+cos(a)*d,y+sin(a)*d*.78,0,rr,[
        [0,'rgba('+rgb0+','+(alpha*.55)+')'],
        [.48,'rgba('+rgb1+','+(alpha*.24)+')'],
        [1,'rgba('+rgb1+',0)']
      ]);
    }
  }

  // Jagged organic crack / lightning filament
  function jaggedPath(c,x0,y0,x1,y1,segs,amp,seed){
    c.beginPath();c.moveTo(x0,y0);
    const dx=x1-x0, dy=y1-y0, d=hypot(dx,dy)||1, nx=-dy/d, ny=dx/d;
    for(let i=1;i<segs;i++){
      const p=i/segs, j=(rand(seed+i*17)-.5)*2*amp*sin(p*PI);
      c.lineTo(x0+dx*p+nx*j, y0+dy*p+ny*j);
    }
    c.lineTo(x1,y1);
  }

  /* 1. Wood Release (kg_mokuton):
     Gnarled organic twisting roots & tapering timber splines with bark grain, curling vines,
     backlit dappled emerald canopy clusters, volumetric sunbeams & golden-green life spores. */
  function drawMokuton(c,W,H,t){
    const fade=smooth(t/.45), grow=easeOut((t-.1)/1.35), bloom=easeOut((t-.75)/1.35);
    const st=stage(c,W,H,'#123c20','#071d10','#020905'), hw=st.hw, hh=st.hh;

    // Volumetric diagonal golden-emerald sunbeams piercing the canopy
    c.save();c.globalCompositeOperation='lighter';
    for(let b=0;b<5;b++){
      const bx=-280+b*135+sin(t*.4+b)*16;
      const g=c.createLinearGradient(bx,-hh,bx+160,hh*.5);
      g.addColorStop(0,'rgba(175,255,165,'+(.12*bloom)+')');
      g.addColorStop(.55,'rgba(85,220,120,'+(.06*fade)+')');
      g.addColorStop(1,'rgba(0,0,0,0)');
      c.fillStyle=g;
      c.beginPath();c.moveTo(bx-38,-hh);c.lineTo(bx+42,-hh);c.lineTo(bx+240,hh*.6);c.lineTo(bx+95,hh*.6);c.closePath();c.fill();
    }
    c.restore();

    // Soft distant emerald canopy glow
    radGlow(c,0,-150,20,460,[[0,'rgba(120,255,145,'+(.36*bloom)+')'],[.5,'rgba(32,140,68,'+(.2*fade)+')'],[1,'rgba(0,0,0,0)']]);

    // Helper for a gnarled organic root/trunk spline with bark grain & backlit moss rim
    function drawGnarledTrunk(xBase,xTop,yTop,wBase,seed,delay){
      const u=easeOut((t-.08-delay)/1.2);
      if(u<=0)return null;
      const pts=[], n=26;
      for(let i=0;i<=n;i++){
        const p=i/n*u;
        const y=hh-p*(hh-yTop);
        const curve=sin(p*4.2+seed)*42*(1-p*.35)+cos(p*7.5+seed*1.7)*14+sin(t*1.1+seed)*8*p;
        const x=xBase+(xTop-xBase)*pow(p,.85)+curve;
        pts.push([x,y]);
      }
      // Bark body
      traceTaper(c,pts,(p)=>wBase*(1-p*.74)*(0.88+0.16*sin(p*11+seed*3)));
      const bg=c.createLinearGradient(xBase-wBase,0,xTop+wBase,0);
      bg.addColorStop(0,'#170d06');bg.addColorStop(.38,'#3d2513');bg.addColorStop(.72,'#59381d');bg.addColorStop(.92,'#2a1a0d');bg.addColorStop(1,'#66cf84');
      c.fillStyle=bg;c.fill();
      // Bark grain ridges
      c.save();c.clip();
      for(let g=0;g<4;g++){
        c.beginPath();
        const off=(g-1.5)*wBase*.34;
        for(let i=0;i<pts.length;i++){
          const p=i/n, gx=pts[i][0]+off*(1-p*.7)+sin(p*14+g+seed)*4;
          if(i===0)c.moveTo(gx,pts[i][1]);else c.lineTo(gx,pts[i][1]);
        }
        c.strokeStyle=g%2?'rgba(18,10,5,.55)':'rgba(128,84,46,.32)';
        c.lineWidth=2.4;c.stroke();
      }
      c.restore();
      // Sunlit emerald rim
      c.strokeStyle='rgba(125,240,145,'+(.32*bloom)+')';c.lineWidth=1.8;c.stroke();
      return pts[pts.length-1];
    }

    // Back gnarled boughs + foreground twisting main roots
    const trunks=[
      [-265,-160,-230,36,1.1,.08],
      [270,165,-220,34,2.4,.12],
      [-145,-65,-295,46,3.7,.03],
      [150,70,-285,44,5.1,.06],
      [-20,5,-335,54,6.4,0]
    ];
    const tips=[];
    for(let i=0;i<trunks.length;i++){
      const tp=drawGnarledTrunk(trunks[i][0],trunks[i][1],trunks[i][2],trunks[i][3],trunks[i][4],trunks[i][5]);
      if(tp)tips.push(tp);
    }

    // Twisting upper branches & curling organic vines fanning outward into the canopy
    for(let b=0;b<14;b++){
      const u=easeOut((t-.35-b*.04)/.95);
      if(u<=0)continue;
      const side=b%2?1:-1, base=tips[b%max(1,tips.length)]||[0,-220];
      const ang=-PI*.5+side*(.28+rand(b+3)*1.05);
      const len=(95+rand(b+9)*145)*u;
      const pts=[], n=16;
      for(let i=0;i<=n;i++){
        const p=i/n;
        const curl=sin(p*4.5+b)*22*side*p;
        pts.push([base[0]+cos(ang)*len*p+curl, base[1]+sin(ang)*len*p-sin(p*PI)*18]);
      }
      traceTaper(c,pts,(p)=>(11-b*.35)*(1-p*.88)*u);
      c.fillStyle=b%3?'#3b2412':'#29180b';c.fill();
      c.strokeStyle='rgba(120,235,140,'+(.28*bloom)+')';c.lineWidth=1.2;c.stroke();
    }

    // Curling emerald life-vines weaving from the bottom corners
    for(let v=0;v<6;v++){
      const side=v%2?1:-1, u=easeOut((t-.3-v*.07)/1.1);
      if(u<=0)continue;
      glowRibbon(c,(p)=>{
        const q=p*u;
        return [side*(hw*.95-q*(hw*.72+rand(v)*90))+sin(q*6+v)*32, 340-v*55-q*420+cos(q*5+v)*26];
      },5+v*.5,135,80,.45*bloom,32,[[1.5,.12,38],[.7,.35,54],[.25,.8,76]]);
    }

    // Dappled backlit emerald foliage clouds + delicate layered leaves
    if(bloom>0){
      for(let i=0;i<16;i++){
        const a=i*2.399, r=(45+sqrt(i)*58)*bloom;
        const fx=cos(a)*r*1.32, fy=-215+sin(a)*r*.68;
        mistPuff(c,fx,fy,(48+rand(i+4)*42)*bloom,'68,215,105','16,88,42',.48*bloom,i*11);
      }
      for(let i=0;i<78;i++){
        const a=i*2.399+sin(t*.6+i)*.05;
        const rad=(25+sqrt(i)*34)*bloom;
        const lx=cos(a)*rad*1.35, ly=-210+sin(a)*rad*.74;
        const sz=(11+rand(i+5)*18)*bloom;
        c.save();c.translate(lx,ly);c.rotate(a+sin(t*1.5+i)*.14);
        c.beginPath();
        c.moveTo(-sz,0);
        c.bezierCurveTo(-sz*.3,-sz*.58,sz*.45,-sz*.48,sz,0);
        c.bezierCurveTo(sz*.45,sz*.48,-sz*.3,sz*.58,-sz,0);
        c.fillStyle=i%4===0?'rgba(165,255,140,.78)':(i%2?'rgba(52,195,98,.82)':'rgba(22,126,62,.86)');
        c.fill();
        c.beginPath();c.moveTo(-sz*.75,0);c.lineTo(sz*.75,0);
        c.strokeStyle='rgba(220,255,185,.45)';c.lineWidth=1;c.stroke();
        c.restore();
      }
    }

    // Rising golden-green life spores
    c.save();c.globalCompositeOperation='lighter';
    for(let i=0;i<85;i++){
      const u=(rand(i+9)+t*.26)%1;
      const x=(rand(i+21)-.5)*hw*1.9+sin(t*1.8+i)*28;
      const y=hh-u*hh*2;
      const r=1.8+rand(i+3)*4.5, al=sin(u*PI)*fade;
      radGlow(c,x,y,0,r*3.2,[[0,i%3?'rgba(170,255,155,'+(.9*al)+')':'rgba(255,236,145,'+(.95*al)+')'],[1,'rgba(0,0,0,0)']]);
    }
    c.restore();
    c.restore();
  }

  /* 2. Ice Release (kg_ice_release):
     Dendritic frost filigree creeping from all edges, sharp asymmetric faceted crystal ice mirrors
     with prismatic refraction planes & specular glints, cold atmospheric mist & delicate snowflakes. */
  function drawIce(c,W,H,t){
    const fade=smooth(t/.4), frost=easeOut(t/1.15), snap=easeOut((t-.45)/.9);
    const st=stage(c,W,H,'#134473','#071d36','#020813'), hw=st.hw, hh=st.hh;

    // Cold glacial mist
    radGlow(c,0,-120,20,480,[[0,'rgba(175,245,255,'+(.42*snap)+')'],[.52,'rgba(55,165,245,'+(.22*fade)+')'],[1,'rgba(0,0,0,0)']]);
    for(let i=0;i<10;i++){
      const a=i*2.399+t*.15, rr=120+rand(i+2)*220;
      mistPuff(c,cos(a)*rr,-90+sin(a)*rr*.8,110,'165,235,255','40,120,195',.22*fade,i*17);
    }

    // Dendritic frost filigree creeping inward from all four edges (NO flat triangles)
    function drawFrostBranch(x,y,ang,len,depth,alpha){
      if(depth<=0||len<8)return;
      const ex=x+cos(ang)*len, ey=y+sin(ang)*len;
      c.beginPath();c.moveTo(x,y);c.lineTo(ex,ey);
      c.strokeStyle='rgba(205,246,255,'+alpha+')';c.lineWidth=depth*.95;c.lineCap='round';c.stroke();
      const sub=len*.56;
      drawFrostBranch(x+cos(ang)*len*.48,y+sin(ang)*len*.48,ang+.56,sub,depth-1,alpha*.72);
      drawFrostBranch(x+cos(ang)*len*.48,y+sin(ang)*len*.48,ang-.56,sub,depth-1,alpha*.72);
      drawFrostBranch(ex,ey,ang+(rand(x+y)-.5)*.25,len*.58,depth-1,alpha*.75);
    }
    for(let i=0;i<16;i++){
      const edge=i%4, f=.08+rand(i+5)*.84;
      const len=(72+rand(i+11)*70)*frost;
      let x0,y0,ang;
      if(edge===0){x0=(f-.5)*hw*2;y0=-hh;ang=PI*.5+(rand(i)-.5)*.45;}
      else if(edge===1){x0=(f-.5)*hw*2;y0=hh;ang=-PI*.5+(rand(i)-.5)*.45;}
      else if(edge===2){x0=-hw;y0=(f-.5)*hh*2;ang=(rand(i)-.5)*.45;}
      else{x0=hw;y0=(f-.5)*hh*2;ang=PI+(rand(i)-.5)*.45;}
      drawFrostBranch(x0,y0,ang,len,3,.52*frost);
    }

    // Sharp asymmetric faceted crystal ice mirrors (irregular beveled shards with internal facets)
    function drawCrystalMirror(mx,my,w,h,rot,seed,u){
      if(u<=0)return;
      c.save();
      c.translate(mx,my+(1-u)*65+sin(t*1.6+seed)*5);
      c.rotate(rot);
      c.scale(.35+.65*u,.25+.75*u);
      const j=(k)=>(rand(seed+k)-.5);
      const hw0=w*.5, hh0=h*.5;
      const pts=[
        [j(1)*14, -hh0*(1.04+j(2)*.14)],
        [hw0*(.82+j(3)*.22), -hh0*(.58+j(4)*.15)],
        [hw0*(1.05+j(5)*.16), hh0*(.05+j(6)*.22)],
        [hw0*(.74+j(7)*.2), hh0*(.68+j(8)*.14)],
        [j(9)*16, hh0*(1.06+j(10)*.14)],
        [-hw0*(.78+j(11)*.2), hh0*(.62+j(12)*.16)],
        [-hw0*(1.04+j(13)*.16), -hh0*(.06+j(14)*.22)],
        [-hw0*(.76+j(15)*.2), -hh0*(.64+j(16)*.14)]
      ];
      const cx=j(20)*w*.14, cy=j(21)*h*.14;
      // Internal triangular refraction facets
      for(let i=0;i<pts.length;i++){
        const p1=pts[i], p2=pts[(i+1)%pts.length];
        c.beginPath();c.moveTo(cx,cy);c.lineTo(p1[0],p1[1]);c.lineTo(p2[0],p2[1]);c.closePath();
        const shade=.16+((i*37+seed*13)%10)*.045;
        c.fillStyle=i%3===0?'rgba(230,252,255,'+(shade*1.15*u)+')':(i%2?'rgba(98,205,255,'+(shade*.9*u)+')':'rgba(36,130,215,'+(shade*.85*u)+')');
        c.fill();
        c.strokeStyle='rgba(215,248,255,'+(.32*u)+')';c.lineWidth=1;c.stroke();
      }
      // Outer sharp silhouette + clipped specular sheen
      c.beginPath();c.moveTo(pts[0][0],pts[0][1]);
      for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);
      c.closePath();
      c.save();c.clip();
      const sw=((t*1.15+seed*.19)%1.8)-.9;
      c.rotate(-.52);
      const sg=c.createLinearGradient(sw*220-26,0,sw*220+26,0);
      sg.addColorStop(0,'rgba(255,255,255,0)');sg.addColorStop(.5,'rgba(255,255,255,'+(.58*u)+')');sg.addColorStop(1,'rgba(255,255,255,0)');
      c.fillStyle=sg;c.fillRect(sw*220-26,-hh0*2,52,hh0*4);
      c.restore();
      c.strokeStyle='rgba(235,253,255,'+(.92*u)+')';c.lineWidth=2.2;c.stroke();
      // Razor edge glints
      c.save();c.globalCompositeOperation='lighter';
      radGlow(c,pts[0][0],pts[0][1],0,26*u,[[0,'rgba(255,255,255,'+(.9*u)+')'],[.4,'rgba(145,235,255,'+(.4*u)+')'],[1,'rgba(0,0,0,0)']]);
      c.restore();
      c.restore();
    }

    const mirrors=[
      [-238,-55,86,215,-.28,11,0],
      [-128,-145,98,250,-.13,23,.08],
      [0,-180,114,288,0,37,.15],
      [128,-145,98,250,.13,49,.22],
      [238,-55,86,215,.28,61,.29]
    ];
    for(let i=0;i<mirrors.length;i++){
      const m=mirrors[i];
      drawCrystalMirror(m[0],m[1],m[2],m[3],m[4],m[5],easeOut((t-.38-m[6])/.68));
    }

    // Swirling cold aurora ribbons + delicate 6-branched snowflakes & ice glints
    glowRibbon(c,(p)=>[-340+p*680,-125+sin(p*4+t*1.6)*65],16,195,90,.36*snap,40);
    c.save();c.globalCompositeOperation='lighter';
    for(let i=0;i<68;i++){
      const u=(rand(i+3)+t*.16)%1;
      const x=(rand(i+17)-.5)*hw*1.9+sin(t*1.4+i)*24;
      const y=-hh+u*hh*2;
      const r=2.5+rand(i+11)*8, al=sin(u*PI)*.78*fade;
      if(i%3===0){
        c.save();c.translate(x,y);c.rotate(t*.6+i);
        c.strokeStyle='rgba(225,252,255,'+al+')';c.lineWidth=1.2;
        for(let k=0;k<3;k++){
          c.beginPath();c.moveTo(-r,0);c.lineTo(r,0);
          c.moveTo(r*.55,-r*.28);c.lineTo(r*.8,0);c.lineTo(r*.55,r*.28);
          c.stroke();c.rotate(PI/3);
        }
        c.restore();
      }else{
        radGlow(c,x,y,0,r*1.8,[[0,'rgba(240,253,255,'+al+')'],[1,'rgba(120,220,255,0)']]);
      }
    }
    c.restore();
    c.restore();
  }

  /* 3. Lava Release (kg_lava_release):
     ZERO squares/rectangles! Jagged dark basalt fracture network, flowing organic molten magma rivers
     with blazing white-gold cores & deep crimson halos, rising heat haze, slag droplets & floating embers. */
  function drawLava(c,W,H,t){
    const fade=smooth(t/.4), crack=easeOut(t/1.05), surge=easeOut((t-.35)/1.25);
    const st=stage(c,W,H,'#4a1204','#1c0502','#070201'), hw=st.hw, hh=st.hh;

    // Deep rising heat-haze bloom
    radGlow(c,0,-95,25,520,[[0,'rgba(255,155,35,'+(.48*surge)+')'],[.48,'rgba(225,42,8,'+(.3*fade)+')'],[1,'rgba(0,0,0,0)']]);
    for(let i=0;i<10;i++){
      const a=i*2.399+t*.2, rr=80+rand(i+5)*240;
      mistPuff(c,cos(a)*rr,-90+sin(a)*rr*.8-t*18,105,'255,95,20','120,16,5',.26*fade,i*13);
    }

    // Irregular jagged basalt/obsidian fracture network radiating organically across dark rock
    c.save();c.globalCompositeOperation='lighter';
    const fissures=[
      [-hw,-220,-15,-120,11], [hw,-260,30,-110,23],
      [-hw,140,-45,-55,37],   [hw,180,55,-40,49],
      [-180,-hh,-10,-130,61], [210,-hh,40,-125,73],
      [-230,hh*.7,-30,-40,85],[240,hh*.75,35,-30,97]
    ];
    for(let i=0;i<fissures.length;i++){
      const f=fissures[i], u=easeOut((t-.05-i*.05)/.9);
      if(u<=0)continue;
      const ex=f[0]+(f[2]-f[0])*u, ey=f[1]+(f[3]-f[1])*u;
      jaggedPath(c,f[0],f[1],ex,ey,14,32,f[4]);
      c.strokeStyle='rgba(255,48,8,'+(.42*u)+')';c.lineWidth=18;c.lineCap='round';c.stroke();
      c.strokeStyle='rgba(255,150,28,'+(.75*u)+')';c.lineWidth=7;c.stroke();
      c.strokeStyle='rgba(255,245,185,'+(.92*u)+')';c.lineWidth=2.2;c.stroke();
      // Branching micro-veins
      const mx=(f[0]+ex)*.5, my=(f[1]+ey)*.5;
      jaggedPath(c,mx,my,mx+(rand(i+3)-.5)*170*u,my+(rand(i+9)-.5)*150*u,7,18,f[4]+5);
      c.strokeStyle='rgba(255,120,20,'+(.55*u)+')';c.lineWidth=3.5;c.stroke();
      c.strokeStyle='rgba(255,235,165,'+(.7*u)+')';c.lineWidth=1.2;c.stroke();
    }
    c.restore();

    // Organic flowing molten magma rivers (multi-pass painterly ribbons)
    for(let r=0;r<7;r++){
      const u=easeOut((t-.25-r*.07)/1.1);
      if(u<=0)continue;
      const baseY=-275+r*72;
      glowRibbon(c,(p)=>{
        const x=-hw+p*hw*2*u;
        const y=baseY+sin(p*5.2+t*2.4+r*1.3)*52+cos(p*3.1-t*1.8+r)*22;
        return [x,y];
      },19-r*1.2, 16+r*3, 100, .86*u, 46, [[1.8,.16,38],[1.0,.35,50],[.5,.68,62],[.18,.95,88]]);
    }

    // Incandescent molten core & bubbling slag droplets + rising ash/embers
    c.save();c.globalCompositeOperation='lighter';
    radGlow(c,0,-95,0,155*surge,[[0,'rgba(255,250,205,'+(.68*surge)+')'],[.4,'rgba(255,115,20,'+(.42*surge)+')'],[1,'rgba(0,0,0,0)']]);
    for(let i=0;i<110;i++){
      const u=(rand(i+5)+t*.34)%1;
      const x=(rand(i+19)-.5)*hw*1.95+sin(t*2.6+i)*26;
      const y=hh-u*hh*2.1;
      const rr=1.8+rand(i+3)*5.2, al=sin(u*PI)*fade;
      radGlow(c,x,y,0,rr*2.8,[[0,'rgba(255,238,155,'+(.95*al)+')'],[.45,'rgba(255,82,12,'+(.65*al)+')'],[1,'rgba(0,0,0,0)']]);
    }
    c.restore();
    c.restore();
  }

  /* 4. Boil Release (kg_boil_release):
     Layered volumetric billowy steam clouds, pressurized translucent thermal jet ribbons,
     faint acidic teal-white shimmer & rising condensation motes. */
  function drawBoil(c,W,H,t){
    const fade=smooth(t/.4), jet=easeOut((t-.12)/1.05), cloud=easeOut((t-.35)/1.3);
    const st=stage(c,W,H,'#272026','#10171d','#040609'), hw=st.hw, hh=st.hh;
    radGlow(c,0,-105,25,490,[[0,'rgba(255,244,232,'+(.48*cloud)+')'],[.45,'rgba(145,242,232,'+(.25*fade)+')'],[1,'rgba(0,0,0,0)']]);

    // Layered volumetric billowy steam clouds
    for(let i=0;i<22;i++){
      const a=i*2.399+t*.25*(i%2?1:-1);
      const dist=(45+rand(i+8)*250)*cloud;
      const x=cos(a)*dist*1.2, y=-105+sin(a)*dist*.85-t*16;
      const rr=(68+rand(i+15)*78)*cloud;
      mistPuff(c,x,y,rr, i%3===0?'255,228,215':'225,255,248', i%2?'145,230,225':'190,195,215', .42*cloud, i*19);
    }

    // Pressurized translucent thermal jet ribbons blasting outward
    const jets=[-2.65,-2.05,-1.15,-.48,.38,1.12,2.15,2.75];
    for(let i=0;i<jets.length;i++){
      const a=jets[i]+sin(t*2.2+i)*.06, len=(290+rand(i+4)*220)*jet;
      glowRibbon(c,(p)=>{
        const r=18+p*len, wob=sin(p*8-t*7+i)*14*p;
        return [cos(a)*r-sin(a)*wob, -105+sin(a)*r+cos(a)*wob];
      },20+rand(i)*12, i%3===0?18:172, 65, .62*jet, 34);
    }

    // Shimmering thermal wave rings & rising condensation motes
    c.save();c.globalCompositeOperation='lighter';
    for(let k=0;k<5;k++){
      const u=(t*.5+k*.2)%1, r=50+u*370;
      c.beginPath();
      for(let s=0;s<=56;s++){
        const ang=s/56*tau, wob=sin(ang*7+t*8+k)*9*(1-u);
        const px=cos(ang)*(r+wob), py=-105+sin(ang)*(r+wob)*.84;
        if(s===0)c.moveTo(px,py);else c.lineTo(px,py);
      }
      c.closePath();
      c.strokeStyle='rgba(225,255,248,'+((1-u)*.55*jet)+')';c.lineWidth=3*(1-u)+1;c.stroke();
    }
    for(let i=0;i<64;i++){
      const u=(rand(i+13)+t*.36)%1;
      const x=(rand(i+29)-.5)*hw*1.85+sin(t*2.4+i)*22, y=hh-u*hh*2;
      radGlow(c,x,y,0,(2+rand(i)*4)*2.4,[[0,'rgba(245,255,252,'+(sin(u*PI)*.85*fade)+')'],[1,'rgba(140,240,230,0)']]);
    }
    c.restore();
    c.restore();
  }

  /* 5. Sand Release (kg_sand_release):
     Sculpted wind-rippled desert crests with sunlit ridges, backlit golden-amber dust clouds,
     fine tapered wind-swept sand currents & hundreds of streaming micro sand grains. */
  function drawSand(c,W,H,t){
    const fade=smooth(t/.4), swell=easeOut((t-.08)/1.2), swirl=easeOut((t-.32)/1.25);
    const st=stage(c,W,H,'#46290e','#1c0f05','#080402'), hw=st.hw, hh=st.hh;

    // Backlit golden-amber desert dust clouds
    radGlow(c,0,-105,20,480,[[0,'rgba(255,212,125,'+(.42*swirl)+')'],[.55,'rgba(195,122,42,'+(.22*fade)+')'],[1,'rgba(0,0,0,0)']]);
    for(let i=0;i<16;i++){
      const a=i*2.399+t*.28, rr=(55+rand(i+5)*230)*swirl;
      mistPuff(c,cos(a)*rr*1.1,-85+sin(a)*rr*.95,88+rand(i+9)*65,'245,192,108','140,82,28',.3*swirl,i*17);
    }

    // Fine tapered wind-swept sand vortex ribbons (layered shadow + luminous gold)
    for(let w=0;w<14;w++){
      const u=easeOut((t-.2-w*.045)/1.1);
      if(u<=0)continue;
      const side=w%2?1:-1;
      const pts=[], n=38;
      for(let i=0;i<=n;i++){
        const p=i/n*u, ang=p*5.2+t*1.65+w*.72;
        const rr=(320-p*245)*(.58+(w%5)*.11);
        pts.push([cos(ang*side)*rr, 320-p*640+sin(ang)*52]);
      }
      // Sculpted warm-ochre body
      traceTaper(c,pts,(p)=>(13-(w%4)*2)*pow(sin(p*PI),.65)*u);
      const sg=c.createLinearGradient(-260,-280,260,300);
      sg.addColorStop(0,'rgba(145,86,32,'+(.55*u)+')');
      sg.addColorStop(.5,'rgba(236,174,94,'+(.72*u)+')');
      sg.addColorStop(1,'rgba(255,228,162,'+(.68*u)+')');
      c.fillStyle=sg;c.fill();
      // Luminous sunlit wind-edge
      if(w%2===0){
        glowRibbon(c,(p)=>{
          const q=p*u, ang=q*5.2+t*1.65+w*.72, rr=(320-q*245)*(.58+(w%5)*.11);
          return [cos(ang*side)*rr, 320-q*640+sin(ang)*52];
        },7,36,88,.48*u,34);
      }
    }

    // Sculpted wind-rippled desert sand crests at bottom (dark leeward shadow + sunlit golden rim)
    for(let d=0;d<3;d++){
      const yBase=395-d*52*swell;
      const ridge=[];
      for(let s=0;s<=36;s++){
        const p=s/36, x=-hw+p*hw*2;
        const y=yBase+sin(p*3.8+d*1.9+t*.55)*42+sin(p*9.5-d+t*.9)*10;
        ridge.push([x,y]);
      }
      c.beginPath();c.moveTo(-hw,hh);
      for(let i=0;i<ridge.length;i++)c.lineTo(ridge[i][0],ridge[i][1]);
      c.lineTo(hw,hh);c.closePath();
      const dg=c.createLinearGradient(0,yBase-50,0,hh);
      if(d===0){dg.addColorStop(0,'#6e431a');dg.addColorStop(.45,'#38200b');dg.addColorStop(1,'#140a03');}
      else if(d===1){dg.addColorStop(0,'#a6682b');dg.addColorStop(.45,'#573312');dg.addColorStop(1,'#1f1005');}
      else{dg.addColorStop(0,'#d99b4c');dg.addColorStop(.38,'#85501e');dg.addColorStop(1,'#291607');}
      c.fillStyle=dg;c.fill();
      // Backlit golden wind-blown crest rim
      c.beginPath();
      for(let i=0;i<ridge.length;i++){if(i===0)c.moveTo(ridge[i][0],ridge[i][1]);else c.lineTo(ridge[i][0],ridge[i][1]);}
      c.strokeStyle='rgba(255,228,165,'+((.28+d*.18)*swell)+')';c.lineWidth=2.5;c.stroke();
    }

    // 240+ fine micro sand grains streaming along vortex currents
    c.save();c.globalCompositeOperation='lighter';
    for(let i=0;i<240;i++){
      const u=(rand(i+6)+t*(.28+rand(i+11)*.18))%1;
      const ang=i*2.399+t*2.1+u*5.4;
      const rr=28+(1-u*.58)*360*(.6+rand(i+19)*.5);
      const x=cos(ang)*rr, y=310-u*780+sin(ang)*42;
      const r=.9+rand(i+2)*2.4;
      c.beginPath();c.arc(x,y,r,0,tau);
      c.fillStyle=i%3?'rgba(255,224,155,'+(sin(u*PI)*.82*fade)+')':'rgba(255,245,205,'+(sin(u*PI)*.92*fade)+')';
      c.fill();
    }
    c.restore();
    c.restore();
  }

  /* 6. Gold Dust (kg_gold_dust):
     Rich metallic liquid-gold wave currents, champagne specular highlights, dense sparkling metallic
     dust clouds & fine shimmering gold flakes (no blocky chunks). */
  function drawGoldDust(c,W,H,t){
    const fade=smooth(t/.4), wave=easeOut((t-.12)/1.2), glint=easeOut((t-.5)/1.1);
    const st=stage(c,W,H,'#422d06','#181003','#070501'), hw=st.hw, hh=st.hh;
    radGlow(c,0,-105,20,490,[[0,'rgba(255,236,135,'+(.5*glint)+')'],[.5,'rgba(218,158,24,'+(.26*fade)+')'],[1,'rgba(0,0,0,0)']]);

    // Shimmering metallic dust clouds
    for(let i=0;i<16;i++){
      const a=i*2.399+t*.22, rr=(55+rand(i+7)*235)*wave;
      mistPuff(c,cos(a)*rr*1.15,-100+sin(a)*rr*.85,82+rand(i+3)*62,'255,220,95','155,102,12',.32*wave,i*23);
    }

    // Sweeping liquid-gold metallic wave currents (layered bronze + bullion + champagne ribbons)
    for(let w=0;w<9;w++){
      const u=easeOut((t-.12-w*.06)/1.1);
      if(u<=0)continue;
      const yOff=165-w*42;
      glowRibbon(c,(p)=>{
        const x=-hw+p*hw*2*u;
        const crest=sin(p*PI)*210*u;
        const y=yOff-crest+sin(p*6.2+t*2.1+w*.9)*28;
        return [x,y];
      },18-w*1.1, 43+w, 94, .78*u, 44, [[1.6,.14,38],[.9,.32,52],[.45,.66,68],[.15,.95,92]]);
    }

    // Fine shimmering gold flakes & delicate specular star-glints
    c.save();c.globalCompositeOperation='lighter';
    for(let i=0;i<190;i++){
      const u=(rand(i+5)+t*.32)%1;
      const x=-hw+u*hw*2+sin(t*2+i)*18;
      const y=140-sin(u*PI)*260+(rand(i+13)-.5)*340;
      const sz=1.2+rand(i+9)*3.4, tw=.35+.65*abs(sin(t*5+i*2.1));
      c.save();c.translate(x,y);c.rotate(t*2+i);
      c.fillStyle='rgba(255,244,175,'+(sin(u*PI)*tw*fade)+')';
      c.beginPath();c.ellipse(0,0,sz*1.6,sz*.55,0,0,tau);c.fill();
      c.restore();
    }
    for(let i=0;i<18;i++){
      const x=(rand(i+31)-.5)*580, y=-115+(rand(i+41)-.5)*350;
      const p=.35+.65*abs(sin(t*4.2+i*1.7)), r=(12+rand(i+9)*24)*p*glint;
      c.save();c.translate(x,y);
      c.strokeStyle='rgba(255,250,210,'+(.88*p*glint)+')';c.lineWidth=1.6;
      c.beginPath();c.moveTo(-r,0);c.lineTo(r,0);c.moveTo(0,-r);c.lineTo(0,r);c.stroke();
      radGlow(c,0,0,0,r*.65,[[0,'rgba(255,255,230,'+(.9*p*glint)+')'],[1,'rgba(0,0,0,0)']]);
      c.restore();
    }
    c.restore();
    c.restore();
  }

  /* 7. Magnet Release (kg_magnet_release):
     Organic dark ferromagnetic iron-sand plumes sweeping along curved magnetic dipole field lines,
     bristling fine needle filings & crackling pale-violet/indigo electric filaments. */
  function drawMagnet(c,W,H,t){
    const fade=smooth(t/.4), pull=easeOut((t-.15)/1.05), arc=easeOut((t-.45)/1.0);
    const st=stage(c,W,H,'#221542','#0d091d','#040309'), hw=st.hw, hh=st.hh;
    radGlow(c,0,-105,20,470,[[0,'rgba(195,148,255,'+(.42*arc)+')'],[.55,'rgba(98,58,205,'+(.22*fade)+')'],[1,'rgba(0,0,0,0)']]);

    c.save();c.translate(0,-105);
    // Sweeping dark ferromagnetic iron-sand dipole plumes
    for(let loop=0;loop<12;loop++){
      const side=loop%2?1:-1, u=easeOut((t-.15-loop*.04)/1.0);
      if(u<=0)continue;
      const spread=95+(loop>>1)*44;
      const pts=[], n=34;
      for(let i=0;i<=n;i++){
        const p=i/n*u, a=-PI*.5+p*PI;
        const x=side*cos(a)*spread*1.25+sin(p*8+t*2+loop)*7;
        const y=sin(a)*spread*.92;
        pts.push([x,y]);
      }
      traceTaper(c,pts,(p)=>(10-(loop>>1)*1.1)*pow(sin(p*PI),.6)*u);
      c.fillStyle='rgba(20,18,32,'+(.82*u)+')';c.fill();
      c.strokeStyle='rgba(170,145,225,'+(.45*u)+')';c.lineWidth=1.2;c.stroke();
    }

    // Bristling needle-like ferromagnetic filings aligned along curved field lines
    for(let i=0;i<140;i++){
      const a=rand(i+3)*tau, r=(48+rand(i+9)*265)*pull;
      const x=cos(a)*r*1.12, y=sin(a)*r*.9;
      const fieldAng=a+sin(a*2+t*.8)*.55;
      const len=(10+rand(i+15)*26)*pull;
      c.save();c.translate(x,y);c.rotate(fieldAng);
      c.beginPath();c.moveTo(-len*.5,0);c.lineTo(0,-2.2);c.lineTo(len*.65,0);c.lineTo(0,2.2);c.closePath();
      c.fillStyle=i%4===0?'rgba(195,165,245,.75)':'rgba(28,25,44,.9)';c.fill();
      c.restore();
    }

    // Glowing dark-metallic magnetized core
    radGlow(c,0,0,0,66*pull,[[0,'rgba(115,98,165,.9)'],[.5,'rgba(22,18,36,.95)'],[1,'rgba(0,0,0,0)']]);

    // Crackling pale-violet & indigo electric filaments
    c.globalCompositeOperation='lighter';
    for(let i=0;i<12;i++){
      const a=i*(tau/12)+t*.7, r1=38*pull, r2=(170+rand(i+floor(t*12))*170)*arc;
      jaggedPath(c,cos(a)*r1,sin(a)*r1,cos(a+.25)*r2,sin(a+.25)*r2,8,22,i*31+floor(t*14));
      c.strokeStyle='rgba(145,95,255,'+(.45*arc)+')';c.lineWidth=6;c.stroke();
      c.strokeStyle='rgba(235,215,255,'+(.92*arc)+')';c.lineWidth=1.8;c.stroke();
    }
    glowRibbon(c,(p)=>[cos(p*tau+t*1.2)*165*arc,sin(p*tau+t*1.2)*125*arc],6,272,90,.42*arc,44);
    c.restore();
    c.restore();
  }

  /* 8. Shikotsumyaku (kg_shikotsumyaku):
     Sculpted, curved anatomical ivory bone blades & rib-like arcs with warm ivory-to-shadow shading,
     subtle marrow/joint contours, swirling deep crimson-burgundy mist & kinetic speed-streaks. */
  function drawBone(c,W,H,t){
    const fade=smooth(t/.4), bloom=easeOut((t-.14)/1.15), mist=easeOut((t-.35)/1.2);
    const st=stage(c,W,H,'#3b0a17','#17040a','#060103'), hw=st.hw, hh=st.hh;
    radGlow(c,0,-105,20,470,[[0,'rgba(255,215,220,'+(.38*mist)+')'],[.5,'rgba(185,28,62,'+(.28*fade)+')'],[1,'rgba(0,0,0,0)']]);

    // Swirling deep crimson-burgundy mist
    for(let i=0;i<18;i++){
      const a=i*2.399+t*.28, rr=(55+rand(i+4)*235)*mist;
      mistPuff(c,cos(a)*rr*1.12,-105+sin(a)*rr*.88,82+rand(i+7)*65, i%3===0?'255,220,225':'195,35,68', '95,12,30', .34*mist, i*29);
    }

    // Curved anatomical bone blade / rib arc helper
    function drawAnatomicalBone(ang,len,curve,wBase,depthShade,u){
      if(u<=0)return;
      const pts=[], n=22;
      for(let i=0;i<=n;i++){
        const p=i/n*u;
        const r=24+p*len;
        const bend=curve*pow(p,1.45);
        pts.push([cos(ang)*r-sin(ang)*bend, sin(ang)*r+cos(ang)*bend]);
      }
      // Subtle anatomical knuckle bulge near base, tapering to razor tip
      traceTaper(c,pts,(p)=>{
        const knuckle=1+0.28*exp(-pow((p-.16)/.09,2));
        return wBase*knuckle*pow(1-p,.72)*pow(sin(min(1,p*6)*PI*.5),.5);
      });
      const tip=pts[pts.length-1], base=pts[0];
      const bg=c.createLinearGradient(base[0],base[1],tip[0],tip[1]);
      if(depthShade){
        bg.addColorStop(0,'#4f383a');bg.addColorStop(.45,'#b8a597');bg.addColorStop(.85,'#dfd2c3');bg.addColorStop(1,'#f5ede2');
      }else{
        bg.addColorStop(0,'#7a615e');bg.addColorStop(.35,'#e6d8c7');bg.addColorStop(.78,'#fff9f0');bg.addColorStop(1,'#ffffff');
      }
      c.fillStyle=bg;c.fill();
      // Deep shadow rim on concave side & bright ivory ridge along spine
      c.strokeStyle=depthShade?'rgba(90,48,54,.65)':'rgba(255,248,238,.9)';
      c.lineWidth=depthShade?1.4:2;c.stroke();
      c.beginPath();
      for(let i=2;i<pts.length-1;i++){
        if(i===2)c.moveTo(pts[i][0],pts[i][1]);else c.lineTo(pts[i][0],pts[i][1]);
      }
      c.strokeStyle=depthShade?'rgba(255,240,230,.28)':'rgba(148,118,108,.45)';
      c.lineWidth=depthShade?1.2:2.2;c.stroke();
    }

    c.save();c.translate(0,-105);
    // Back layer: sweeping curved rib-like bone arcs
    for(let i=0;i<8;i++){
      const a=i*(tau/8)+.2+t*.14;
      const u=easeOut((t-.18-i*.04)/.9);
      drawAnatomicalBone(a, 185+(i%2)*55, (i%2?1:-1)*72, 16, true, u);
    }
    // Foreground layer: dramatic sweeping asymmetric ivory bone blades
    const fg=[
      [-2.35,285,88,22,0], [-1.52,310,-65,24,.06], [-.72,275,82,21,.12],
      [.08,295,-78,22,.18], [.88,265,75,20,.24], [1.68,280,-85,22,.3], [2.48,260,70,20,.36]
    ];
    for(let i=0;i<fg.length;i++){
      const b=fg[i];
      drawAnatomicalBone(b[0]+t*.18, b[1], b[2], b[3], false, easeOut((t-.14-b[4])/.82));
    }
    // Kinetic crimson-ivory speed streaks spiralling around the bloom
    for(let s=0;s<4;s++){
      glowRibbon(c,(p)=>{
        const ang=s*(tau/4)+p*2.6+t*1.1, rr=65+p*245;
        return [cos(ang)*rr,sin(ang)*rr*.92];
      },6,350,82,.55*bloom,32);
    }
    radGlow(c,0,0,0,58*bloom,[[0,'rgba(255,250,245,'+(.85*bloom)+')'],[.55,'rgba(225,120,140,'+(.38*bloom)+')'],[1,'rgba(0,0,0,0)']]);
    c.restore();

    // Floating bone-dust & crimson embers
    c.save();c.globalCompositeOperation='lighter';
    for(let i=0;i<68;i++){
      const u=(rand(i+8)+t*.3)%1, a=rand(i+3)*tau, rr=40+u*360;
      radGlow(c,cos(a)*rr,-105+sin(a)*rr*.88,0,(1.6+rand(i)*3.2)*2.4,[
        [0,i%3?'rgba(255,245,235,'+(sin(u*PI)*.85*fade)+')':'rgba(255,95,125,'+(sin(u*PI)*.78*fade)+')'],
        [1,'rgba(0,0,0,0)']
      ]);
    }
    c.restore();
    c.restore();
  }

  /* 9. Hydrification (kg_hydrification):
     Fluid organic liquid-water ripples, translucent caustic light webs, merging chrome-aqua tendrils
     & glistening suspended droplets with crisp specular highlights. */
  function drawHydrification(c,W,H,t){
    const fade=smooth(t/.4), flow=easeOut((t-.14)/1.1);
    const st=stage(c,W,H,'#0c4368','#041b2e','#010810'), hw=st.hw, hh=st.hh;
    radGlow(c,0,-105,20,480,[[0,'rgba(125,240,255,'+(.42*flow)+')'],[.55,'rgba(22,140,215,'+(.22*fade)+')'],[1,'rgba(0,0,0,0)']]);

    // Translucent caustic light webs shimmering across the water
    c.save();c.globalCompositeOperation='lighter';
    for(let i=0;i<14;i++){
      const cx=(rand(i+3)-.5)*620+sin(t*1.2+i)*35;
      const cy=-105+(rand(i+11)-.5)*640+cos(t*1.1+i)*28;
      const rx=55+rand(i+17)*85, ry=rx*(.45+rand(i+23)*.35);
      c.beginPath();c.ellipse(cx,cy,rx,ry,t*.25+i,0,tau);
      c.strokeStyle='rgba(145,245,255,'+(.14*fade)+')';c.lineWidth=2.5;c.stroke();
    }
    c.restore();

    // Expanding liquid surface ripples
    for(let k=0;k<6;k++){
      const u=(t*.4+k/6)%1, r=36+u*390;
      c.beginPath();c.ellipse(0,130,r,r*.32,0,0,tau);
      c.strokeStyle='rgba(155,242,255,'+((1-u)*.62*fade)+')';c.lineWidth=4*(1-u)+1;c.stroke();
    }

    // Merging organic chrome-blue water tendrils spiralling into a liquid core
    for(let w=0;w<7;w++){
      const a0=w*(tau/7)+t*.85;
      glowRibbon(c,(p)=>{
        const ang=a0+p*3.1, rr=(275-p*230)*flow;
        return [cos(ang)*rr, -110+sin(ang)*rr*.92+sin(p*6+t*3)*14];
      },14-w*.6, 194, 92, .68*flow, 38);
    }

    // Central fluid dissolving mercury-aqua orb
    c.save();c.translate(0,-110);
    for(let layer=0;layer<3;layer++){
      const rad=(125-layer*26)*flow;
      c.beginPath();
      for(let s=0;s<=64;s++){
        const a=s/64*tau;
        const wob=sin(a*5+t*3.4+layer*1.4)*15+cos(a*3-t*2.3+layer)*11;
        const px=cos(a)*(rad+wob), py=sin(a)*(rad+wob)*1.12;
        if(s===0)c.moveTo(px,py);else c.lineTo(px,py);
      }
      c.closePath();
      const lg=c.createRadialGradient(-36,-44,6,0,0,rad+24);
      lg.addColorStop(0,'rgba(240,254,255,'+(.72-layer*.12)+')');
      lg.addColorStop(.45,'rgba(68,218,255,'+(.42-layer*.08)+')');
      lg.addColorStop(.85,'rgba(16,108,185,'+(.48-layer*.08)+')');
      lg.addColorStop(1,'rgba(190,248,255,'+(.78-layer*.15)+')');
      c.fillStyle=lg;c.fill();
      c.strokeStyle='rgba(225,252,255,'+(.72*flow)+')';c.lineWidth=1.8;c.stroke();
    }
    c.restore();

    // Glistening suspended water droplets with bright crescent specular highlights
    for(let i=0;i<62;i++){
      const u=(rand(i+9)+t*.3)%1;
      const x=(rand(i+21)-.5)*hw*1.75+sin(t*1.9+i)*22, y=hh-u*hh*2;
      const r=(3.5+rand(i+5)*12)*sin(u*PI);
      if(r<.7)continue;
      const dg=c.createRadialGradient(x-r*.3,y-r*.3,r*.1,x,y,r);
      dg.addColorStop(0,'rgba(245,255,255,.78)');dg.addColorStop(.55,'rgba(72,215,255,.42)');dg.addColorStop(1,'rgba(12,95,175,.55)');
      c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=dg;c.fill();
      c.strokeStyle='rgba(225,252,255,.82)';c.lineWidth=1.2;c.stroke();
      c.beginPath();c.arc(x-r*.32,y-r*.32,r*.24,0,tau);c.fillStyle='rgba(255,255,255,.95)';c.fill();
    }
    c.restore();
  }

  /* 10. Tsunami Release (kg_tsunami_release):
     Multi-layered turbulent Hokusai-style curling ocean wave: deep navy-to-turquoise translucent
     wave body, internal current striations, serrated claw-like cresting whitewater foam,
     cascading spray arcs & hundreds of sea-mist droplets exploding outward. */
  function drawTsunami(c,W,H,t){
    const fade=smooth(t/.4), surge=easeOut((t-.08)/1.25), crash=easeOut((t-.5)/1.05);
    const st=stage(c,W,H,'#103475','#061638','#020612'), hw=st.hw, hh=st.hh;
    radGlow(c,30,-150,20,500,[[0,'rgba(120,220,255,'+(.42*crash)+')'],[.5,'rgba(22,88,200,'+(.26*fade)+')'],[1,'rgba(0,0,0,0)']]);

    // Atmospheric ocean storm mist behind the crest
    for(let i=0;i<12;i++){
      const x=-220+rand(i+4)*480, y=-240+rand(i+9)*260;
      mistPuff(c,x,y,95+rand(i)*65,'140,220,255','18,65,155',.24*surge,i*19);
    }

    // Distant dark stormy back swell
    c.beginPath();c.moveTo(-hw,hh);
    for(let s=0;s<=34;s++){
      const p=s/34, x=-hw+p*hw*2;
      const y=195-sin(p*PI)*165*surge+sin(p*6.5+t*2.2)*22+cos(p*11-t*3)*7;
      c.lineTo(x,y);
    }
    c.lineTo(hw,hh);c.closePath();
    const swG=c.createLinearGradient(0,20,0,hh);
    swG.addColorStop(0,'#133a82');swG.addColorStop(.5,'#091f4d');swG.addColorStop(1,'#030b20');
    c.fillStyle=swG;c.fill();

    // Main turbulent Hokusai-style curling Tsunami wave body
    c.save();
    c.beginPath();
    c.moveTo(-hw,hh);
    c.bezierCurveTo(-hw*.92,65,-295,-350,45,-315);
    c.bezierCurveTo(215,-298,295,-170,225,-38);
    c.bezierCurveTo(170,-118,62,-172,-32,-128);
    c.bezierCurveTo(-158,-70,-115,155,105,220);
    c.bezierCurveTo(245,260,340,245,hw,275);
    c.lineTo(hw,hh);
    c.closePath();
    const wg=c.createLinearGradient(-340,-330,220,380);
    wg.addColorStop(0,'#5ce0ff');wg.addColorStop(.22,'#1e7fd4');wg.addColorStop(.55,'#0e3b8a');wg.addColorStop(.85,'#071b4a');wg.addColorStop(1,'#030c24');
    c.fillStyle=wg;c.fill();

    // Clipped internal translucent water-current striations & turquoise backlit under-crest
    c.save();c.clip();
    radGlow(c,30,-190,10,235,[[0,'rgba(115,245,255,'+(.42*surge)+')'],[.6,'rgba(32,155,225,'+(.2*surge)+')'],[1,'rgba(0,0,0,0)']]);
    for(let r=0;r<11;r++){
      const pts=[], n=28;
      for(let i=0;i<=n;i++){
        const p=i/n;
        const x=-hw*.95+r*24+p*(490-r*14);
        const y=380-r*22-sin(p*PI*.88)*(555-r*24)+sin(p*8+t*2.8+r)*9;
        pts.push([x,y]);
      }
      traceTaper(c,pts,(p)=>(6.5-r*.38)*pow(sin(p*PI),.55));
      c.fillStyle=r%2?'rgba(145,240,255,'+(.28*surge)+')':'rgba(8,28,74,'+(.42*surge)+')';
      c.fill();
    }
    c.restore();
    c.restore();

    // Serrated Hokusai claw-like cresting whitewater foam tendrils
    function drawFoamClaw(fx,fy,ang,len,w,seed){
      const pts=[], n=12;
      for(let i=0;i<=n;i++){
        const p=i/n;
        const curve=sin(p*PI*.85)*len*.28*(seed%2?1:-1);
        pts.push([fx+cos(ang)*len*p-sin(ang)*curve, fy+sin(ang)*len*p+cos(ang)*curve]);
      }
      traceTaper(c,pts,(p)=>w*pow(1-p,.82)*(0.75+0.25*sin(p*9)));
      c.fillStyle='rgba(242,252,255,'+(.92*crash)+')';c.fill();
    }

    // Billowing whitewater crest along the curling lip
    for(let i=0;i<24;i++){
      const p=i/23;
      const fx=-135+p*375+sin(t*3.2+i)*8;
      const fy=-305+pow(p,1.65)*265+cos(t*2.8+i)*10;
      const fr=(16+rand(i+3)*24)*crash;
      mistPuff(c,fx,fy,fr*1.6,'255,255,255','175,238,255',.75*crash,i*13);
      if(i%2===0){
        drawFoamClaw(fx,fy, -.35+p*1.65+(rand(i)-.5)*.45, (38+rand(i+9)*54)*crash, (9+rand(i+5)*7)*crash, i);
      }
    }

    // Cascading spray ribbons & 200+ fine sea-mist droplets exploding outward
    for(let k=0;k<5;k++){
      glowRibbon(c,(p)=>{
        const ang=-.55+k*.35+p*.65, r=p*(190+k*38)*crash;
        return [125+cos(ang)*r, -175+sin(ang)*r+p*p*95];
      },7,198,85,.62*crash,28);
    }
    c.save();c.globalCompositeOperation='lighter';
    for(let i=0;i<190;i++){
      const u=(rand(i+11)+t*(.38+rand(i+17)*.22))%1;
      const ang=-1.1+rand(i+4)*2.8, rr=u*(140+rand(i+8)*310)*crash;
      const x=115+cos(ang)*rr, y=-170+sin(ang)*rr+u*u*145;
      const r=1+rand(i+2)*3.6;
      c.beginPath();c.arc(x,y,r,0,tau);
      c.fillStyle=i%3?'rgba(245,253,255,'+((1-u)*.9*crash)+')':'rgba(155,238,255,'+((1-u)*.75*crash)+')';
      c.fill();
    }
    c.restore();
    c.restore();
  }

  /* 11. Vitality Release (kg_vitality_release):
     Organic pulsing emerald-gold chakra meridians/veins radiating like a living heartbeat,
     layered translucent aura petals, warm golden-jade volumetric bloom & gentle rising life-sparks. */
  function drawVitality(c,W,H,t){
    const fade=smooth(t/.4), open=easeOut((t-.1)/1.1);
    const cyc=t%1.05;
    const beat=exp(-pow((cyc-.18)/.09,2))+.65*exp(-pow((cyc-.38)/.08,2));
    const st=stage(c,W,H,'#18421d','#081e0c','#020804'), hw=st.hw, hh=st.hh;
    radGlow(c,0,-105,20,480+beat*55,[[0,'rgba(215,255,145,'+((.5+.22*beat)*open)+')'],[.5,'rgba(52,195,95,'+(.24*fade)+')'],[1,'rgba(0,0,0,0)']]);

    // Organic branching emerald-gold chakra meridians radiating from the living core
    for(let m=0;m<12;m++){
      const a0=m*(tau/12)+sin(t*.4+m)*.08, len=(210+rand(m+5)*135)*open;
      glowRibbon(c,(p)=>{
        const r=p*len*(1+beat*.06), wob=sin(p*5+t*2+m)*22*p;
        return [cos(a0)*r-sin(a0)*wob, -105+sin(a0)*r+cos(a0)*wob];
      },6+beat*2.5, m%2?126:52, 92, .62*open, 30);
    }

    // Layered translucent lotus aura petals pulsing with the heartbeat
    c.save();c.translate(0,-105);c.rotate(t*.2);
    const sc=(1+beat*.1)*open;c.scale(sc,sc);
    for(let i=0;i<12;i++){
      c.save();c.rotate(i*(tau/12));
      const pg=c.createLinearGradient(0,0,0,-175);
      pg.addColorStop(0,i%2?'rgba(145,255,145,.38)':'rgba(255,235,130,.36)');
      pg.addColorStop(1,'rgba(120,255,160,0)');
      c.beginPath();c.moveTo(0,0);c.bezierCurveTo(48,-58,42,-128,0,-175);c.bezierCurveTo(-42,-128,-48,-58,0,0);
      c.fillStyle=pg;c.fill();
      c.strokeStyle=i%2?'rgba(185,255,170,.65)':'rgba(255,245,175,.65)';c.lineWidth=1.6;c.stroke();
      c.restore();
    }
    radGlow(c,0,0,0,82,[[0,'rgba(255,255,232,.95)'],[.48,'rgba(165,255,135,.62)'],[1,'rgba(0,0,0,0)']]);
    c.restore();

    // Expanding soft life rings & rising golden-jade sparks
    c.save();c.globalCompositeOperation='lighter';
    for(let k=0;k<4;k++){
      const u=(t*.45+k*.25)%1, r=48+u*360;
      c.beginPath();c.arc(0,-105,r,0,tau);
      c.strokeStyle=k%2?'rgba(145,255,140,'+((1-u)*.55*open)+')':'rgba(255,232,125,'+((1-u)*.5*open)+')';
      c.lineWidth=4*(1-u)+1;c.stroke();
    }
    for(let i=0;i<85;i++){
      const u=(rand(i+4)+t*.3)%1, x=(rand(i+15)-.5)*hw*1.85+sin(t*2+i)*26, y=hh-u*hh*2;
      radGlow(c,x,y,0,(2+rand(i+9)*4.2)*3,[[0,i%2?'rgba(255,242,150,'+(sin(u*PI)*.92*fade)+')':'rgba(135,255,155,'+(sin(u*PI)*.88*fade)+')'],[1,'rgba(0,0,0,0)']]);
    }
    c.restore();
    c.restore();
  }

  /* 12. Smoke (kg_smoke):
     Soft multi-layered billowing volumetric charcoal-silver smoke plumes with curling turbulent edges,
     moody silver rim-lighting & faint glowing warm cinders drifting through the haze. */
  function drawSmoke(c,W,H,t){
    const fade=smooth(t/.4), billow=easeOut((t-.1)/1.3), part=easeOut((t-.5)/1.2);
    const st=stage(c,W,H,'#272b3a','#11131b','#050608'), hw=st.hw, hh=st.hh;
    radGlow(c,0,-105,15,440,[[0,'rgba(218,228,248,'+(.4*part)+')'],[.55,'rgba(110,120,145,'+(.22*fade)+')'],[1,'rgba(0,0,0,0)']]);

    // Multi-layered volumetric billowing charcoal-silver smoke plumes
    for(let i=0;i<26;i++){
      const side=i%2?1:-1, a=i*2.399+t*.2*side;
      const spread=(55+rand(i+5)*215)*billow+part*70;
      const x=cos(a)*spread*1.2, y=-105+sin(a)*spread*.9-t*15;
      const rr=(65+rand(i+11)*85)*billow;
      mistPuff(c,x,y,rr, i%3===0?'212,220,238':'125,132,152', '52,58,72', .46*billow, i*31);
    }

    // Curling silver rim-lit smoke tendrils
    for(let k=0;k<7;k++){
      const u=easeOut((t-.18-k*.07)/1.15);
      if(u<=0)continue;
      glowRibbon(c,(p)=>{
        const q=p*u, ang=k*(tau/7)+q*3.4+t*.65, rr=28+q*325;
        return [cos(ang)*rr, -105+sin(ang)*rr*.84];
      },16-k*.8, 222, 22, .45*u, 36);
    }

    // Faint glowing warm cinders drifting through the haze
    c.save();c.globalCompositeOperation='lighter';
    for(let i=0;i<46;i++){
      const u=(rand(i+17)+t*.24)%1, x=(rand(i+29)-.5)*hw*1.8+sin(t*1.6+i)*36, y=hh-u*hh*2;
      radGlow(c,x,y,0,(1.8+rand(i+3)*3.4)*3,[[0,'rgba(255,200,140,'+(sin(u*PI)*.8*fade)+')'],[.5,'rgba(255,112,62,'+(sin(u*PI)*.38*fade)+')'],[1,'rgba(0,0,0,0)']]);
    }
    c.restore();
    c.restore();
  }

  /* 13. Kurama Vision (kg_kurama_vision):
     Surreal painterly ink-wash & crimson-violet mirage waves, undulating warped reality ripples,
     delicate floating scarlet petals/ink-bleed wisps & an ethereal glowing iris aura. */
  function drawKuramaVision(c,W,H,t){
    const fade=smooth(t/.4), warp=easeOut((t-.12)/1.15), drift=easeOut((t-.45)/1.1);
    const st=stage(c,W,H,'#420b38','#19051d','#07020a'), hw=st.hw, hh=st.hh;
    radGlow(c,0,-105,20,490,[[0,'rgba(255,95,165,'+(.46*warp)+')'],[.48,'rgba(148,42,225,'+(.28*fade)+')'],[1,'rgba(0,0,0,0)']]);

    // Painterly ink-wash & crimson-violet dream clouds
    for(let i=0;i<16;i++){
      const a=i*2.399+t*.2*(i%2?1:-1), rr=(65+rand(i+5)*230)*warp;
      mistPuff(c,cos(a)*rr*1.15,-105+sin(a)*rr*.88,88+rand(i+11)*68, i%2?'255,75,145':'175,70,255', '68,14,95', .34*warp, i*23);
    }

    // Surreal painterly mirage brush-wave ribbons
    for(let b=0;b<8;b++){
      const a0=b*(tau/8)+t*.42;
      glowRibbon(c,(p)=>{
        const ang=a0+p*2.8, rr=(85+p*250+sin(p*7+t*3+b)*22)*warp;
        return [cos(ang)*rr*1.1, -105+sin(ang)*rr*.86];
      },13-b*.7, b%3===0?335:(b%2?284:32), 92, .62*warp, 38);
    }

    // Undulating warped reality ripples
    c.save();c.translate(0,-105);
    for(let k=0;k<5;k++){
      const u=(t*.42+k/5)%1, r=48+u*355;
      c.beginPath();
      for(let s=0;s<=60;s++){
        const a=s/60*tau, wob=sin(a*6+t*4.5+k*1.3)*15*warp;
        const px=cos(a)*(r+wob), py=sin(a)*(r+wob)*.82;
        if(s===0)c.moveTo(px,py);else c.lineTo(px,py);
      }
      c.closePath();
      c.strokeStyle=k%2?'rgba(255,95,165,'+((1-u)*.62*warp)+')':'rgba(195,115,255,'+((1-u)*.58*warp)+')';
      c.lineWidth=3.5*(1-u)+1;c.stroke();
    }

    // Ethereal glowing painted-world iris aura
    c.beginPath();
    c.moveTo(-115*warp,0);c.bezierCurveTo(-50*warp,-78*warp,50*warp,-78*warp,115*warp,0);
    c.bezierCurveTo(50*warp,78*warp,-50*warp,78*warp,-115*warp,0);
    c.fillStyle='rgba(255,215,240,'+(.2*warp)+')';c.fill();
    c.strokeStyle='rgba(255,155,205,'+(.88*warp)+')';c.lineWidth=2.6;c.stroke();
    radGlow(c,0,0,0,50*warp,[[0,'rgba(255,248,220,.96)'],[.42,'rgba(255,65,135,.84)'],[1,'rgba(140,35,215,0)']]);
    c.restore();

    // Delicate floating scarlet petals & ink-bleed wisps
    for(let i=0;i<36;i++){
      const u=(rand(i+9)+t*.22)%1;
      const x=(rand(i+19)-.5)*hw*1.85+sin(t*1.8+i)*42, y=-hh+u*hh*2;
      const sz=(6+rand(i+5)*11)*drift;
      c.save();c.translate(x,y);c.rotate(t*1.2*(i%2?1:-1)+i);
      c.beginPath();c.moveTo(-sz,0);c.bezierCurveTo(-sz*.2,-sz*.7,sz*.5,-sz*.6,sz,0);c.bezierCurveTo(sz*.5,sz*.6,-sz*.2,sz*.7,-sz,0);
      c.fillStyle=i%3===0?'rgba(255,195,125,'+(sin(u*PI)*.78*fade)+')':'rgba(255,68,128,'+(sin(u*PI)*.82*fade)+')';
      c.fill();
      c.restore();
    }
    c.restore();
  }

  const SCENES={
    kg_mokuton:         {title:'Wood Release',     sub:'Kekkei Genkai awakened',   draw:drawMokuton},
    kg_ice_release:     {title:'Ice Release',      sub:'Kekkei Genkai awakened',   draw:drawIce},
    kg_lava_release:    {title:'Lava Release',     sub:'Kekkei Genkai awakened',   draw:drawLava},
    kg_boil_release:    {title:'Boil Release',     sub:'Kekkei Genkai awakened',   draw:drawBoil},
    kg_sand_release:    {title:'Sand Release',     sub:'Kekkei Genkai awakened',   draw:drawSand},
    kg_gold_dust:       {title:'Gold Dust',        sub:'Kekkei Genkai awakened',   draw:drawGoldDust},
    kg_magnet_release:  {title:'Magnet Release',   sub:'Kekkei Genkai awakened',   draw:drawMagnet},
    kg_shikotsumyaku:   {title:'Shikotsumyaku',    sub:'Dead Bone Pulse awakened', draw:drawBone},
    kg_hydrification:   {title:'Hydrification',    sub:'Kekkei Genkai awakened',   draw:drawHydrification},
    kg_tsunami_release: {title:'Tsunami Release',  sub:'Kekkei Genkai awakened',   draw:drawTsunami},
    kg_vitality_release:{title:'Vitality Release', sub:'Kekkei Genkai awakened',   draw:drawVitality},
    kg_smoke:           {title:'Smoke',            sub:'Kekkei Genkai awakened',   draw:drawSmoke},
    kg_kurama_vision:   {title:'Kurama Vision',    sub:'Kekkei Genkai awakened',   draw:drawKuramaVision}
  };

  function sceneKey(id){
    return (typeof id==='string'&&Object.prototype.hasOwnProperty.call(SCENES,id))?id:'';
  }

  function isOff(){
    const k=(typeof EYEFX!=='undefined'&&EYEFX&&EYEFX.KEY)?EYEFX.KEY:'shindaiEyeFx';
    try{return localStorage.getItem(k)==='off';}catch(e){return false;}
  }

  let activeBox=null;
  function playAwakening(id){
    const key=sceneKey(id);
    if(!key||HEADLESS||window.SL_AUTO)return false;
    if(isOff())return false;
    const reduced=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(activeBox)activeBox.remove();
    const info=SCENES[key];
    const box=document.createElement('div');activeBox=box;
    box.id='kg-awaken-fx';box.setAttribute('role','img');
    box.setAttribute('aria-label',info.title+' awakened');
    box.style.cssText='position:fixed;inset:0;z-index:96;background:#030308;cursor:pointer;transition:opacity .3s';
    const cv=document.createElement('canvas');
    cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block';
    const cap=document.createElement('div');
    cap.style.cssText='position:absolute;left:16px;right:16px;top:66%;text-align:center;color:#fff;opacity:0;transition:opacity .5s;pointer-events:none';
    cap.innerHTML='<b style="display:block;font-size:32px;line-height:1.15;text-shadow:0 0 18px #000,0 2px 6px #000">'+info.title+'</b><span style="display:block;margin-top:6px;font-size:18px;opacity:.82;text-shadow:0 1px 6px #000">'+info.sub+'</span>';
    const skip=document.createElement('button');skip.textContent='Skip  ›';
    skip.style.cssText='position:absolute;right:12px;top:max(10px,env(safe-area-inset-top));padding:12px 18px;font:15px system-ui;color:#eee;background:#1119;border:1px solid #fff4;border-radius:26px';
    box.append(cv,cap,skip);document.body.appendChild(box);
    setTimeout(()=>{cap.style.opacity='1';},reduced?100:1500);
    const dpr=min(2,window.devicePixelRatio||1);
    let raf=0,t0=0,done=false;
    const stop=()=>{if(done)return;done=true;cancelAnimationFrame(raf);box.style.opacity='0';setTimeout(()=>{box.remove();if(activeBox===box)activeBox=null;},300);};
    box.onclick=stop;
    const frame=n=>{
      if(done)return;
      if(!t0)t0=n;
      const t=(n-t0)/1000;
      const w=Math.round(box.clientWidth*dpr),h=Math.round(box.clientHeight*dpr);
      if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}
      const x=cv.getContext('2d');
      try{info.draw(x,w,h,reduced?2.2:t);}catch(e){if(window.SL_DEBUG)console.error(e);return stop();}
      if(t<(reduced?1.8:3.5))raf=requestAnimationFrame(frame);else stop();
    };
    raf=requestAnimationFrame(frame);
    return true;
  }

  // Hook into awaken(id) so awakening any of these 13 bloodlines plays its full-screen scene.
  const prevAwaken=awaken;
  awaken=function(id){
    let had=false;try{had=hasKG(id);}catch(e){}
    const r=prevAwaken.apply(this,arguments);
    try{if(r&&!had&&sceneKey(id))playAwakening(id);}catch(e){if(window.SL_DEBUG)throw e;}
    return r;
  };

  // Bloodline tab replay button for these 13 bloodlines.
  if(typeof bloodShowcase==='function'){
    const prevBloodShowcase=bloodShowcase;
    bloodShowcase=function(id){
      if(sceneKey(id)){
        const nm=(D.kgs&&D.kgs[id]&&D.kgs[id].name)||SCENES[id].title;
        return '<button class="btn" data-kg-awaken="'+esc(id)+'">▶ Show '+esc(nm)+' awakening</button>';
      }
      return prevBloodShowcase.apply(this,arguments);
    };
  }
  if(!HEADLESS&&typeof document!=='undefined'&&document.addEventListener){
    document.addEventListener('click',function(ev){
      const b=ev.target&&ev.target.closest?ev.target.closest('[data-kg-awaken]'):null;
      if(!b||!S)return;
      const id=b.getAttribute('data-kg-awaken');
      if(!sceneKey(id)||!hasKG(id))return;
      if(!playAwakening(id)&&typeof toast==='function'){
        toast('Eye and jutsu animations are off (menu, or your device asks for less motion).');
      }
    });
  }

  const drawMap={};
  Object.keys(SCENES).forEach(k=>{drawMap[k]=SCENES[k].draw;});
  window.SL_KG_AWAKENINGS={
    ids:Object.keys(SCENES),
    sceneKey:sceneKey,
    playAwakening:playAwakening,
    draw:drawMap,
    scenes:SCENES
  };
})();
