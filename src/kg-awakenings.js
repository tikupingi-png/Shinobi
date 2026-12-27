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
     Hashirama Deep Forest Emergence: massive coiling interlocking gnarled roots and sweeping branches,
     bark ridges, emerald chakra ribbons, lush leaf bursts, golden-green life motes from a bright core. */
  function drawMokuton(c,W,H,t){
    const fade=smooth(t/.4), bloom=easeOut((t-.4)/1.15);
    const st=stage(c,W,H,'#0c3218','#05150a','#010502'), hw=st.hw, hh=st.hh;
    radGlow(c,0,-90,6,540,[[0,'rgba(70,190,100,'+(.2*fade)+')'],[1,'rgba(0,0,0,0)']]);
    radGlow(c,0,-120,0,160*bloom+20,[[0,'rgba(226,255,176,'+(.75*bloom)+')'],[.35,'rgba(80,220,110,'+(.32*bloom)+')'],[1,'rgba(0,0,0,0)']]);

    function curve(keys,u,n){
      const pts=[], m=keys.length-1;
      for(let i=0;i<=n;i++){
        const f=i/n*u*m, k=min(m-1,floor(f)), q=f-k;
        const p0=keys[max(0,k-1)], p1=keys[k], p2=keys[min(m,k+1)], p3=keys[min(m,k+2)];
        const q2=q*q, q3=q2*q;
        pts.push([
          .5*((2*p1[0])+(-p0[0]+p2[0])*q+(2*p0[0]-5*p1[0]+4*p2[0]-p3[0])*q2+(-p0[0]+3*p1[0]-3*p2[0]+p3[0])*q3),
          .5*((2*p1[1])+(-p0[1]+p2[1])*q+(2*p0[1]-5*p1[1]+4*p2[1]-p3[1])*q2+(-p0[1]+3*p1[1]-3*p2[1]+p3[1])*q3)
        ]);
      }
      return pts;
    }
    function root(keys,thick,seed,u){
      if(u<=0.03)return null;
      const pts=curve(keys,u,50);
      const wAt=(p)=>thick*(p<.06?.4+p*10:1)*(1-pow(p,1.35)*.78)*(0.88+0.16*sin(p*12+seed)+0.1*exp(-pow((p-.4)/.08,2)));
      c.save();c.translate(9,13);traceTaper(c,pts,wAt);c.fillStyle='rgba(0,0,0,.5)';c.fill();c.restore();
      traceTaper(c,pts,wAt);
      const g=c.createLinearGradient(-thick, -80, thick, 80);
      g.addColorStop(0,'#1a0e07');g.addColorStop(.25,'#5a381c');g.addColorStop(.48,'#8a5830');g.addColorStop(.7,'#3e2614');g.addColorStop(1,'#140b06');
      c.fillStyle=g;c.fill();
      c.save();c.clip();
      for(let b=0;b<4;b++){
        c.beginPath();
        for(let i=0;i<pts.length;i++){
          const p=i/(pts.length-1);
          const prev=pts[max(0,i-1)], next=pts[min(pts.length-1,i+1)];
          const dx=next[0]-prev[0], dy=next[1]-prev[1], d=hypot(dx,dy)||1;
          const off=(b-1.5)*thick*.2+sin(p*14+b+seed)*4;
          const x=pts[i][0]+(-dy/d)*off, y=pts[i][1]+(dx/d)*off;
          if(i===0)c.moveTo(x,y);else c.lineTo(x,y);
        }
        c.strokeStyle=b===1?'rgba(214,164,100,.3)':'rgba(18,9,4,.4)';
        c.lineWidth=2.4;c.stroke();
      }
      c.restore();
      return pts[pts.length-1];
    }

    // Crossing, coiling roots: diagonals and hooks, not one arch
    const specs=[
      {keys:[[-hw-30,260],[-300,120],[-180,-40],[-40,-180],[140,-120],[260,20],[180,160],[40,80],[-60,-20],[40,-140]], thick:70, seed:1.2, d:0},
      {keys:[[hw+40,340],[300,200],[340,20],[200,-140],[20,-220],[-160,-80],[-240,80],[-80,160],[60,40]], thick:66, seed:2.6, d:.05},
      {keys:[[-hw-20,-80],[-260,-200],[-80,-320],[120,-280],[280,-140],[200,20],[40,-40],[-80,-160],[20,-40]], thick:54, seed:4.1, d:.1},
      {keys:[[-200,hh+20],[-260,420],[-140,240],[-40,300],[80,160],[40,20],[-40,-80],[80,-40]], thick:58, seed:5.5, d:.12},
      {keys:[[240,hh+10],[300,400],[180,260],[80,320],[-20,180],[60,40],[160,-40],[80,-120]], thick:52, seed:6.9, d:.16},
      {keys:[[hw+20,-40],[280,-160],[120,-40],[40,80],[-80,20],[-180,140],[-60,220],[80,140]], thick:44, seed:8.3, d:.2},
      {keys:[[-hw+10,420],[-220,300],[-300,80],[-160,-20],[-40,60],[40,-40]], thick:42, seed:9.4, d:.18}
    ];
    const tips=[];
    for(const s of specs){
      const tip=root(s.keys,s.thick,s.seed,easeOut((t-.02-s.d)/1.1));
      if(tip)tips.push(tip);
    }

    for(let b=0;b<12;b++){
      const u=easeOut((t-.36-b*.04)/.8);
      if(u<=0||!tips.length)continue;
      const base=tips[b%tips.length];
      const side=b%2?1:-1;
      const ang=-.6+side*(.5+rand(b+3)*1.2);
      const len=(80+rand(b+4)*130)*u;
      const pts=curve([base,[base[0]+cos(ang)*len*.45,base[1]+sin(ang)*len*.4-16],[base[0]+cos(ang)*len*.8-side*24,base[1]+sin(ang)*len*.7],[base[0]+cos(ang+side*.4)*len,base[1]+sin(ang)*len*.75-30]],1,14);
      traceTaper(c,pts,(p)=>(13-b*.3)*(1-p*.88)*u);
      c.fillStyle='#4a2e18';c.fill();
    }

    for(let v=0;v<5;v++){
      const u=easeOut((t-.25-v*.05)/1);
      if(u<=0)continue;
      const side=v%2?1:-1;
      glowRibbon(c,(p)=>{
        const q=p*u;
        return [side*(-280+q*520)+sin(q*5+v)*55, 160-q*380+cos(q*3.4+v)*60];
      },15,130,72,.3*bloom,34,[[1.8,.07,30],[.9,.16,46],[.4,.34,60],[.12,.65,78]]);
    }

    if(bloom>0){
      const clusters=[[-190,-170],[20,-250],[190,-150],[-80,-40],[140,-20],[-230,-20],[60,-150],[230,-40],[-140,40],[0,-80]];
      for(let ci=0;ci<clusters.length;ci++){
        const cx=clusters[ci][0], cy=clusters[ci][1];
        mistPuff(c,cx,cy,(58+rand(ci)*26)*bloom,'26,120,56','7,46,24',.42*bloom,ci*13);
        for(let i=0;i<15;i++){
          const a=i*2.399+ci, rr=(10+sqrt(i)*17)*bloom;
          const sz=(11+rand(ci*19+i)*14)*bloom;
          c.save();c.translate(cx+cos(a)*rr*1.3, cy+sin(a)*rr);c.rotate(a);
          c.beginPath();c.moveTo(-sz,0);c.bezierCurveTo(-sz*.2,-sz*.75,sz*.55,-sz*.5,sz,0);c.bezierCurveTo(sz*.4,sz*.55,-sz*.3,sz*.6,-sz,0);
          const tone=(i+ci)%4;
          c.fillStyle=tone===0?'rgba(186,255,142,.9)':tone===1?'rgba(62,198,92,.92)':tone===2?'rgba(20,112,52,.94)':'rgba(110,220,100,.84)';
          c.fill();c.restore();
        }
      }
    }
    c.save();c.globalCompositeOperation='lighter';
    for(let i=0;i<100;i++){
      const u=(rand(i+9)+t*.25)%1, a=rand(i+2)*tau, rr=14+u*(150+rand(i+5)*300);
      radGlow(c,cos(a)*rr,-110+sin(a)*rr*.8,0,(1.5+rand(i+3)*3.6)*3,[[0,i%3?'rgba(180,255,150,'+(sin(u*PI)*.9*fade)+')':'rgba(255,230,130,'+(sin(u*PI)*.94*fade)+')'],[1,'rgba(0,0,0,0)']]);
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
     Massive multi-layered ocean tsunami surging across the whole width: midnight-navy foreground swell,
     translucent turquoise barrel curling left to right, frothy whitewater along the lip, cyan current ribbons,
     mist and droplets exploding across the screen. */
  function drawTsunami(c,W,H,t){
    const fade=smooth(t/.35), surge=easeOut((t-.02)/1.05), crash=easeOut((t-.18)/1.0);
    const st=stage(c,W,H,'#0b2e68','#051230','#01040c'), hw=st.hw, hh=st.hh;

    function sea(yBase,amp,top,bot,ph){
      c.beginPath();c.moveTo(-hw,hh);
      for(let s=0;s<=48;s++){
        const p=s/48, x=-hw+p*hw*2;
        c.lineTo(x, yBase+sin(p*5+ph+t*1.2)*amp+sin(p*11-t)*6);
      }
      c.lineTo(hw,hh);c.closePath();
      const g=c.createLinearGradient(0,yBase-40,0,hh);
      g.addColorStop(0,top);g.addColorStop(1,bot);c.fillStyle=g;c.fill();
    }
    sea(40,16,'#154888','#031028',0);

    function smoothKeys(keys,n){
      const pts=[], m=keys.length-1;
      for(let i=0;i<=n;i++){
        const f=i/n*m, k=min(m-1,floor(f)), q=f-k;
        const p0=keys[max(0,k-1)], p1=keys[k], p2=keys[min(m,k+1)], p3=keys[min(m,k+2)];
        const q2=q*q, q3=q2*q;
        pts.push([
          .5*((2*p1[0])+(-p0[0]+p2[0])*q+(2*p0[0]-5*p1[0]+4*p2[0]-p3[0])*q2+(-p0[0]+3*p1[0]-3*p2[0]+p3[0])*q3),
          .5*((2*p1[1])+(-p0[1]+p2[1])*q+(2*p0[1]-5*p1[1]+4*p2[1]-p3[1])*q2+(-p0[1]+3*p1[1]-3*p2[1]+p3[1])*q3)
        ]);
      }
      return pts;
    }

    // Centerline of the breaking wave, rising from the left and hooking over to the right.
    const keys=[
      [-hw-20, 260],
      [-hw*.72, 80],
      [-250, -80-80*surge],
      [-80, -220-70*surge],
      [90, -280-40*surge],
      [230, -230-20*surge],
      [320, -120],
      [330, -10],
      [270, 55],
      [200, 20],
      [195, -50],
      [245, -95],
      [290, -40]
    ];
    const pts=smoothKeys(keys, 80);
    const grown=pts.slice(0, max(3, Math.floor(pts.length*max(.08,surge))));

    traceTaper(c,grown,(p)=>{
      const thick=118*(1-p*.28)*surge;
      return thick;
    });
    const g=c.createLinearGradient(-280,-280,260,160);
    g.addColorStop(0,'#8ef6ff');
    g.addColorStop(.22,'#2fbee6');
    g.addColorStop(.5,'#1274b2');
    g.addColorStop(.78,'#0a3a74');
    g.addColorStop(1,'#062040');
    c.fillStyle=g;c.fill();

    // water continuing to the right and across the base so the wave spans the width
    c.beginPath();
    c.moveTo(-hw, 250);
    c.bezierCurveTo(-200, 180, 40, 150, 220, 170);
    c.bezierCurveTo(320, 185, 390, 200, hw, 210);
    c.lineTo(hw, 360);
    c.lineTo(-hw, 360);
    c.closePath();
    const base=c.createLinearGradient(0,150,0,360);
    base.addColorStop(0,'#0e4a86');base.addColorStop(1,'#062044');
    c.fillStyle=base;c.fill();

    sea(310,18,'#0a2a60','#01040b',1.5);

    // frothy whitewater along the crest, soft foam rather than spikes
    for(let i=0;i<46;i++){
      const p=.06+i/45*.92;
      const idx=min(grown.length-1, Math.floor(p*(grown.length-1)));
      const prev=grown[max(0,idx-1)], next=grown[min(grown.length-1,idx+1)];
      const dx=next[0]-prev[0], dy=next[1]-prev[1], d=hypot(dx,dy)||1;
      const fx=grown[idx][0]+(-dy/d)*(62+sin(i)*8), fy=grown[idx][1]+(dx/d)*(62+cos(i)*6);
      mistPuff(c,fx,fy,(18+rand(i+2)*22)*crash,'255,255,255','190,240,255',.8*crash,i*6);
      mistPuff(c,fx+sin(i*2)*10,fy+8,(10+rand(i+5)*12)*crash,'235,252,255','120,210,240',.45*crash,i*11);
    }

    c.save();c.globalCompositeOperation='lighter';
    for(let i=0;i<180;i++){
      const u=(rand(i+11)+t*.4)%1;
      const idx=min(grown.length-1, Math.floor(rand(i+2)*(grown.length-1)));
      const ang=-1.4+rand(i+5)*2.6, rr=u*(40+rand(i+8)*220)*crash;
      c.beginPath();c.arc(grown[idx][0]+cos(ang)*rr, grown[idx][1]+sin(ang)*rr, .8+rand(i)*3, 0, tau);
      c.fillStyle='rgba(245,253,255,'+((1-u)*.85*crash)+')';c.fill();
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
