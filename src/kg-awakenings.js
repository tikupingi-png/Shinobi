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
     Hashirama's Deep Forest Emergence: tall gnarled ancient trunks erupt straight upward from the ground,
     fork into crooked branches and fine twigs, and bloom into layered emerald canopies under sunlit mist. */
  function drawMokuton(c,W,H,t){
    const fade=smooth(t/.35), split=easeOut(t/.5), bloom=easeOut((t-.62)/1.05);
    const st=stage(c,W,H,'#14301c','#07160c','#020604'), hw=st.hw, hh=st.hh;

    // Deep forest twilight, warming toward the sunlit treeline
    const sky=c.createLinearGradient(0,-hh,0,hh);
    sky.addColorStop(0,'#050d12');sky.addColorStop(.22,'#0a1c1a');sky.addColorStop(.46,'#14361f');
    sky.addColorStop(.7,'#0c2414');sky.addColorStop(1,'#040a05');
    c.fillStyle=sky;c.fillRect(-hw,-hh,hw*2,hh*2);
    radGlow(c,10,-250,10,560,[[0,'rgba(255,222,140,'+(.46*fade)+')'],[.3,'rgba(150,220,110,'+(.30*fade)+')'],[.65,'rgba(40,120,60,'+(.14*fade)+')'],[1,'rgba(0,0,0,0)']]);
    radGlow(c,-30,-420,0,300,[[0,'rgba(255,238,180,'+(.34*fade)+')'],[.5,'rgba(110,200,110,'+(.12*fade)+')'],[1,'rgba(0,0,0,0)']]);
    for(let i=0;i<9;i++){
      const x=-hw+rand(i+3)*hw*2, y=-420+rand(i+8)*300;
      mistPuff(c,x+sin(t*.3+i)*18,y,120+rand(i)*70,'210,240,160','60,140,70',.16*fade,i*29);
    }

    // Diagonal shafts of soft golden light
    c.save();c.globalCompositeOperation='lighter';
    const shafts=[[-300,-70],[ -120,-54],[60,-46],[230,-40],[-420,-36]];
    for(let i=0;i<shafts.length;i++){
      const x0=shafts[i][0], w=shafts[i][1], x1=x0+330, a=(.11+.035*sin(t*.8+i*1.7))*fade;
      const g=c.createLinearGradient(0,-hh,0,420);
      g.addColorStop(0,'rgba(255,232,160,'+(a*1.2)+')');g.addColorStop(.5,'rgba(220,240,150,'+(a*.6)+')');g.addColorStop(1,'rgba(255,220,140,0)');
      c.fillStyle=g;
      c.beginPath();c.moveTo(x0-w*.35,-hh);c.lineTo(x0+w*.35,-hh);c.lineTo(x1+w*1.1,460);c.lineTo(x1-w*1.1,460);c.closePath();c.fill();
    }
    c.restore();

    // Far forest: hazy silhouetted trunks and canopy mass behind the glow
    c.save();c.globalAlpha=.55*fade;
    for(let i=0;i<11;i++){
      const x=-hw+ (i+.5)/11*hw*2 + (rand(i+40)-.5)*40, w=10+rand(i+41)*12;
      c.fillStyle=i%2?'#0a1d12':'#0d2416';
      c.beginPath();c.moveTo(x-w,hh);c.lineTo(x-w*.55,-260-rand(i+42)*160);c.lineTo(x+w*.5,-280-rand(i+43)*140);c.lineTo(x+w,hh);c.closePath();c.fill();
    }
    for(let i=0;i<16;i++){
      const x=-hw+rand(i+60)*hw*2, y=-330-rand(i+61)*170;
      mistPuff(c,x,y,70+rand(i+62)*50,'14,52,28','6,26,14',.7,i*7);
    }
    c.restore();

    // ---------- tree construction ----------
    // A limb is a crooked polyline grown from (x,y) along angle ang (canvas radians), tapering to a tip.
    function limbPts(x,y,ang,len,seed,n){
      const pts=[[x,y]];let a=ang, px=x, py=y;
      for(let i=1;i<=n;i++){
        a+=(rand(seed+i*3.1)-.5)*.34 + sin(i*.9+seed)*.05;
        // gently straighten upward as limbs reach, like real branches
        a+= (-PI/2-a)*.06;
        px+=cos(a)*len/n; py+=sin(a)*len/n;
        pts.push([px,py]);
      }
      return pts;
    }
    function partial(pts,u){
      if(u>=1)return pts;
      const f=u*(pts.length-1), k=floor(f), q=f-k, out=pts.slice(0,k+1);
      if(k<pts.length-1)out.push([pts[k][0]+(pts[k+1][0]-pts[k][0])*q, pts[k][1]+(pts[k+1][1]-pts[k][1])*q]);
      return out;
    }
    function fillLimb(pts,w0,w1,seed,col,bark){
      if(pts.length<2)return;
      traceTaper(c,pts,(p)=> (w0+(w1-w0)*pow(p,.8)) * (1+.10*sin(p*21+seed)+.06*sin(p*47+seed*2)) );
      c.fillStyle=col;c.fill();
      if(!bark)return;
      c.save();c.clip();
      // bark: lit left-facing edge, shadow on the right, vertical fissures and ridges
      const n=pts.length-1;
      for(let b=0;b<5;b++){
        c.beginPath();
        for(let i=0;i<=n;i++){
          const p=i/n, a=pts[max(0,i-1)], d2=pts[min(n,i+1)];
          const dx=d2[0]-a[0], dy=d2[1]-a[1], d=hypot(dx,dy)||1;
          const w=w0+(w1-w0)*p;
          const off=(b-2)*.36*w + sin(p*13+b*1.7+seed)*w*.08;
          const x=pts[i][0]+(-dy/d)*off, y=pts[i][1]+(dx/d)*off;
          if(i===0)c.moveTo(x,y);else c.lineTo(x,y);
        }
        c.strokeStyle=b===1?bark.hi:(b===3?bark.mid:bark.lo);
        c.lineWidth=max(1,w0*(b===1?.22:.14));c.stroke();
      }
      // short broken bark dashes
      for(let k=0;k<Math.round(n*1.6);k++){
        const p=rand(seed+k*5.3), i=min(n-1,floor(p*n));
        const x=pts[i][0]+(rand(seed+k)-.5)*w0*1.4, y=pts[i][1];
        c.beginPath();c.moveTo(x,y);c.lineTo(x+(rand(seed+k*2)-.5)*4,y+8+rand(seed+k*7)*22);
        c.strokeStyle=k%3?bark.lo:bark.hi;c.lineWidth=1.4;c.stroke();
      }
      c.restore();
    }
    function knot(x,y,r,bark){
      c.beginPath();c.ellipse(x,y,r*.7,r,0.2,0,tau);c.fillStyle=bark.lo;c.fill();
      c.beginPath();c.ellipse(x,y,r*.38,r*.6,0.2,0,tau);c.fillStyle=bark.mid;c.fill();
      c.strokeStyle=bark.hi;c.lineWidth=1.2;c.beginPath();c.ellipse(x,y,r*1.05,r*1.4,0.2,PI*.8,PI*1.9);c.stroke();
    }

    const leaves=[];   // collected anchors, drawn after all wood
    const blossoms=[];
    function canopyAnchor(x,y,r,tone,seed){leaves.push([x,y,r,tone,seed]);}

    // Draw one ancient tree. depth: 0 back (silhouette) .. 2 foreground.
    function tree(T){
      const grow=easeOut((t-.05-T.d)/1.05);
      if(grow<=.01)return;
      const bark=T.depth===0?{base:'#0b1209',hi:'rgba(40,60,34,.35)',mid:'rgba(20,30,16,.4)',lo:'rgba(0,0,0,.45)'}
        :T.depth===1?{base:'#2a1b0f',hi:'rgba(150,108,62,.42)',mid:'rgba(92,62,34,.45)',lo:'rgba(12,6,3,.55)'}
        :{base:'#3a2414',hi:'rgba(196,146,86,.55)',mid:'rgba(122,82,44,.5)',lo:'rgba(16,8,4,.6)'};
      const yBase=hh+40, topY=T.top;
      const trunk=limbPts(T.x,yBase,-PI/2+T.lean,yBase-topY,T.seed,26);
      // crooked kinks
      for(let i=1;i<trunk.length;i++){trunk[i][0]+=sin(i*.55+T.seed)*T.w*.22;}
      const grown=partial(trunk,grow);
      // root flare at the base
      if(T.depth>0){
        c.fillStyle=bark.base;
        for(const s of [-1,1]){
          c.beginPath();c.moveTo(T.x+s*T.w*.8,yBase);
          c.quadraticCurveTo(T.x+s*T.w*1.5,hh-30,T.x+s*T.w*(2.3+rand(T.seed+s)*.6),hh+40);
          c.lineTo(T.x,hh+40);c.closePath();c.fill();
        }
      }
      c.save();c.translate(6,8);fillLimb(grown,T.w*1.25,T.w*.34,T.seed,'rgba(0,0,0,.35)',null);c.restore();
      fillLimb(grown,T.w*1.25,T.w*.34,T.seed,bark.base,bark);
      if(T.depth>0){
        for(let k=0;k<3;k++){
          const p=.18+k*.24+rand(T.seed+k)*.08;
          if(p>grow)continue;
          const i=floor(p*(trunk.length-1));
          knot(trunk[i][0]+(k%2?1:-1)*T.w*.35,trunk[i][1],T.w*.26,bark);
        }
        // moss on the shaded lower trunk
        c.save();
        for(let k=0;k<7;k++){
          const p=.05+rand(T.seed+k*3)*.35; if(p>grow)continue;
          const i=floor(p*(trunk.length-1));
          c.beginPath();c.ellipse(trunk[i][0]-T.w*.5+rand(T.seed+k)*T.w*.6,trunk[i][1],T.w*.28,T.w*.5,0,0,tau);
          c.fillStyle='rgba(58,96,40,'+(T.depth===2?.45:.3)+')';c.fill();
        }
        c.restore();
      }
      // primary forks
      const forks=T.forks;
      for(let f=0;f<forks.length;f++){
        const F=forks[f], at=F[0];
        if(grow<at)continue;
        const bu=clamp((grow-at)/.32+.15)*easeOut((t-.25-T.d-f*.05)/.8);
        if(bu<=.02)continue;
        const i=min(trunk.length-1,floor(at*(trunk.length-1)));
        const bx=trunk[i][0], by=trunk[i][1];
        const side=F[1], ang=-PI/2+side*F[2];
        const bp=limbPts(bx,by,ang,F[3],T.seed+f*7.7,12);
        const bg=partial(bp,bu);
        fillLimb(bg,T.w*.52,T.w*.12,T.seed+f,bark.base,T.depth>0?bark:null);
        const tip=bg[bg.length-1];
        // secondary branches and twigs
        const subs=3;
        for(let s=0;s<subs;s++){
          const sp=.45+s*.26, j=min(bp.length-1,floor(sp*(bp.length-1)));
          if(bu<sp)continue;
          const su=clamp((bu-sp)/.4+.2);
          const ss=(s%2?1:-1)*side;
          const sa=ang+ss*(.45+rand(T.seed+f*3+s)*.4);
          const sb=limbPts(bp[j][0],bp[j][1],sa,F[3]*(.42+rand(T.seed+s+f)*.2),T.seed+f*11+s,7);
          const sg=partial(sb,su);
          fillLimb(sg,T.w*.2,T.w*.04,T.seed+s,bark.base,null);
          const st2=sg[sg.length-1];
          for(let tw=0;tw<3;tw++){
            const tu=clamp((su-.4)/.6); if(tu<=0)continue;
            const ta=sa+(tw-1)*(.38+rand(T.seed+tw+s)*.2);
            const tl=F[3]*.2*tu;
            const ex=st2[0]+cos(ta)*tl, ey=st2[1]+sin(ta)*tl;
            c.beginPath();c.moveTo(st2[0],st2[1]);c.quadraticCurveTo(st2[0]+cos(ta+.2)*tl*.5,st2[1]+sin(ta+.2)*tl*.5,ex,ey);
            c.strokeStyle=bark.base;c.lineWidth=max(1.2,T.w*.06);c.lineCap='round';c.stroke();
            if(su>.6)canopyAnchor(ex,ey,F[3]*.30,T.depth,T.seed+f*5+s*3+tw);
          }
          if(su>.6)canopyAnchor(st2[0],st2[1],F[3]*.34,T.depth,T.seed+f*9+s);
        }
        // tip twigs
        for(let tw=0;tw<3;tw++){
          const tu=clamp((bu-.55)/.45); if(tu<=0)continue;
          const ta=ang+(tw-1)*.42;
          const tl=F[3]*.26*tu;
          const ex=tip[0]+cos(ta)*tl, ey=tip[1]+sin(ta)*tl;
          c.beginPath();c.moveTo(tip[0],tip[1]);c.lineTo(ex,ey);
          c.strokeStyle=bark.base;c.lineWidth=max(1.2,T.w*.07);c.stroke();
          if(bu>.75)canopyAnchor(ex,ey,F[3]*.32,T.depth,T.seed+f*13+tw);
        }
        if(bu>.7)canopyAnchor(tip[0],tip[1],F[3]*.42,T.depth,T.seed+f*17);
        if(bu>.7&&f%2===0)blossoms.push([tip[0]+10,tip[1]+14,T.seed+f]);
      }
      // crown at the trunk top
      if(grow>.8){
        const top=trunk[trunk.length-1];
        canopyAnchor(top[0],top[1]-10,T.w*1.9,T.depth,T.seed+31);
        canopyAnchor(top[0]-T.w*1.2,top[1]+40,T.w*1.4,T.depth,T.seed+33);
        canopyAnchor(top[0]+T.w*1.3,top[1]+30,T.w*1.4,T.depth,T.seed+35);
      }
    }

    // Ground splits open with emerald chakra light
    c.save();c.globalCompositeOperation='lighter';
    const cracks=[[-hw,hh-10,-250,hh-70],[-250,hh-70,-60,hh-20],[ -60,hh-20,170,hh-80],[170,hh-80,hw,hh-30],[-140,hh+10,-180,hh-120],[120,hh,90,hh-140]];
    for(let k=0;k<cracks.length;k++){
      const [x0,y0,x1,y1]=cracks[k];
      jaggedPath(c,x0,y0+(1-split)*30,x0+(x1-x0)*split,y0+(y1-y0)*split,9,10,k*5+1);
      c.strokeStyle='rgba(120,255,160,'+(.75*split*(1-.35*bloom))+')';c.lineWidth=5;c.stroke();
      c.strokeStyle='rgba(220,255,200,'+(.8*split*(1-.35*bloom))+')';c.lineWidth=1.6;c.stroke();
    }
    const gg=c.createLinearGradient(0,hh-160,0,hh+20);
    gg.addColorStop(0,'rgba(60,220,110,0)');gg.addColorStop(1,'rgba(80,240,130,'+(.35*split)+')');
    c.fillStyle=gg;c.fillRect(-hw,hh-160,hw*2,180);
    c.restore();

    // fork entries: [attachment 0..1 up the trunk, side -1/1, angle from vertical, length]
    const trees=[
      {x:-372,w:30,top:-470,lean:.03,seed:3.1,d:.10,depth:0,forks:[[.62,-1,.8,150],[.74,1,.7,160],[.88,-1,.5,130]]},
      {x:-150,w:34,top:-560,lean:-.02,seed:5.7,d:.04,depth:0,forks:[[.60,1,.75,170],[.72,-1,.8,160],[.86,1,.45,140]]},
      {x:96,w:32,top:-520,lean:.02,seed:8.2,d:.14,depth:0,forks:[[.64,-1,.7,150],[.78,1,.75,160],[.9,-1,.4,120]]},
      {x:352,w:30,top:-450,lean:-.03,seed:9.9,d:.08,depth:0,forks:[[.62,1,.8,150],[.76,-1,.7,150],[.9,1,.45,120]]},
      {x:-262,w:52,top:-430,lean:-.04,seed:2.3,d:.0,depth:1,forks:[[.55,-1,.85,210],[.66,1,.7,220],[.8,-1,.55,190],[.92,1,.4,160]]},
      {x:214,w:56,top:-470,lean:.04,seed:6.4,d:.06,depth:1,forks:[[.54,1,.85,220],[.66,-1,.75,210],[.8,1,.55,190],[.92,-1,.4,160]]},
      {x:-30,w:70,top:-600,lean:-.01,seed:4.8,d:.0,depth:2,forks:[[.5,-1,.9,250],[.6,1,.8,250],[.72,-1,.6,230],[.84,1,.5,210],[.95,-1,.3,170]]}
    ];
    for(const T of trees) if(T.depth===0) tree(T);
    for(const T of trees) if(T.depth===1) tree(T);
    for(const T of trees) if(T.depth===2) tree(T);

    // ---------- lush layered leaf canopies ----------
    function leaf(x,y,ang,sz,fill,hi){
      c.save();c.translate(x,y);c.rotate(ang);
      c.beginPath();c.moveTo(0,-sz);
      c.bezierCurveTo(sz*.62,-sz*.45,sz*.5,sz*.45,0,sz*.8);
      c.bezierCurveTo(-sz*.5,sz*.45,-sz*.62,-sz*.45,0,-sz);
      c.fillStyle=fill;c.fill();
      if(hi){
        c.beginPath();c.moveTo(0,-sz*.85);c.quadraticCurveTo(sz*.3,-sz*.2,0,sz*.6);
        c.strokeStyle=hi;c.lineWidth=max(.8,sz*.09);c.stroke();
      }
      c.restore();
    }
    if(bloom>0){
      leaves.sort((a,b)=>a[3]-b[3]);
      for(let li=0;li<leaves.length;li++){
        const [cx,cy,r0,depth,seed]=leaves[li];
        const u=clamp(bloom*(1.15-rand(seed)*.25));
        if(u<=.02)continue;
        const r=r0*easeOut(u);
        // shadow mass underneath the cluster
        mistPuff(c,cx,cy+r*.15,r*1.05,depth===0?'10,48,24':'8,40,20',depth===0?'4,20,10':'3,16,8',.55*u,seed*3);
        const n=Math.round(16+r*.28);
        for(let i=0;i<n;i++){
          const a=i*2.399+seed, rr=sqrt((i+.5)/n)*r;
          const lx=cx+cos(a)*rr*1.15, ly=cy+sin(a)*rr*.82+ (1-u)*30;
          const sz=(9+rand(seed+i*1.7)*9)*(0.55+.45*u)*(depth===2?1.15:depth===1?1:.85);
          const la=a+ (rand(seed+i)-.5)*1.6;
          const upper=sin(a)<0 || rr<r*.3;
          const tone=rand(seed*2+i);
          let fill, hi=null;
          if(depth===0){fill=tone<.5?'rgba(18,78,38,.95)':'rgba(28,104,48,.95)';}
          else if(upper&&tone<.45){fill=depth===2?'rgba(168,232,96,.96)':'rgba(120,206,84,.95)';hi='rgba(232,255,170,.7)';}
          else if(tone<.75){fill=depth===2?'rgba(52,168,78,.96)':'rgba(38,140,66,.96)';hi='rgba(170,240,130,.45)';}
          else {fill='rgba(16,92,46,.97)';}
          leaf(lx,ly,la,sz,fill,hi);
        }
      }
      // delicate pale blossoms
      for(let b=0;b<blossoms.length;b++){
        const [bx,by,seed]=blossoms[b], u=clamp((bloom-.35)/.65);
        if(u<=0)continue;
        for(let k=0;k<3;k++){
          const x=bx+(rand(seed+k)-.5)*70, y=by+(rand(seed+k*2)-.5)*50, s=(5+rand(seed+k*3)*3)*u;
          for(let p=0;p<5;p++){
            const a=p/5*tau+seed;
            c.beginPath();c.ellipse(x+cos(a)*s*.8,y+sin(a)*s*.8,s*.62,s*.4,a,0,tau);
            c.fillStyle='rgba(255,226,236,'+(.9*u)+')';c.fill();
          }
          c.beginPath();c.arc(x,y,s*.32,0,tau);c.fillStyle='rgba(255,214,120,'+u+')';c.fill();
        }
      }
    }

    // glowing emerald chakra motes and pollen drifting upward through the sunbeams
    c.save();c.globalCompositeOperation='lighter';
    for(let i=0;i<130;i++){
      const u=(rand(i+9)+t*(.10+rand(i+4)*.08))%1;
      const x=-hw+rand(i+2)*hw*2+sin(t*1.1+i)*22;
      const y=hh-40-u*(hh*2-60);
      const r=1.4+rand(i+3)*3.2;
      const a=sin(u*PI)*fade*(.55+.45*bloom);
      radGlow(c,x,y,0,r*3.2,[[0,i%4?'rgba(170,255,150,'+(.85*a)+')':'rgba(255,232,150,'+(.9*a)+')'],[.4,i%4?'rgba(80,220,110,'+(.35*a)+')':'rgba(240,200,90,'+(.35*a)+')'],[1,'rgba(0,0,0,0)']]);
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
     Colossal crashing ocean surge (Hokusai / anime style): stormy midnight sky, layered full-width swells,
     a towering backlit turquoise breaker whose crest curls over left-to-right and crashes into claw-like
     whitewater, spray and foam, with churning surf across the bottom. */
  function drawTsunami(c,W,H,t){
    const fade=smooth(t/.3), surge=easeOut((t-.02)/1.1), crash=easeOut((t-.45)/.95);
    const st=stage(c,W,H,'#0b2e68','#051230','#01040c'), hw=st.hw, hh=st.hh;
    const X0=-hw, span=hw*2;

    // ---------- stormy midnight-indigo sky ----------
    const sky=c.createLinearGradient(0,-hh,0,hh*.1);
    sky.addColorStop(0,'#02040f');sky.addColorStop(.4,'#070d2c');sky.addColorStop(.75,'#101c4a');sky.addColorStop(1,'#182a5e');
    c.fillStyle=sky;c.fillRect(-hw,-hh,hw*2,hh*2);
    radGlow(c,210,-600,0,360,[[0,'rgba(206,222,255,'+(.40*fade)+')'],[.35,'rgba(110,140,215,'+(.15*fade)+')'],[1,'rgba(0,0,0,0)']]);
    c.beginPath();c.arc(222,-612,44,0,tau);c.fillStyle='rgba(228,236,255,'+(.85*fade)+')';c.fill();
    c.beginPath();c.arc(206,-624,38,0,tau);c.fillStyle='rgba(190,206,240,'+(.25*fade)+')';c.fill();
    for(let i=0;i<14;i++){
      const x=-hw+rand(i+4)*span+t*7, y=-hh+40+rand(i+9)*470;
      mistPuff(c,x,y,120+rand(i+2)*100,'34,44,88','6,10,32',.5*fade,i*19);
    }
    c.save();
    for(let i=0;i<110;i++){
      const x=-hw+rand(i+1)*span, y=-hh+((rand(i+6)*hh*1.3 + t*560)%(hh*1.2));
      c.beginPath();c.moveTo(x,y);c.lineTo(x-10,y+36+rand(i)*22);
      c.strokeStyle='rgba(200,214,240,'+((.07+rand(i+3)*.13)*fade)+')';c.lineWidth=.8+rand(i+8)*.8;c.stroke();
    }
    c.restore();

    // Catmull-Rom through key points -> smooth organic outline
    function spline(keys,n){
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
    function profile(fn,y0,y1,col0,col1){
      c.beginPath();c.moveTo(X0,hh+10);
      for(let s=0;s<=110;s++){const x=X0+s/110*span;c.lineTo(x,fn(x));}
      c.lineTo(hw,hh+10);c.closePath();
      const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,col0);g.addColorStop(1,col1);
      c.fillStyle=g;c.fill();
    }
    function edge(fn,style,lw){
      c.beginPath();
      for(let s=0;s<=110;s++){const x=X0+s/110*span;if(s===0)c.moveTo(x,fn(x));else c.lineTo(x,fn(x));}
      c.strokeStyle=style;c.lineWidth=lw;c.stroke();
    }
    function foamClump(x,y,r,alpha,seed){
      if(alpha<.01||r<1)return;
      for(let k=0;k<5;k++){
        const a=rand(seed+k*3)*tau, d=r*(.15+rand(seed+k*5)*.55);
        const rr=r*(.45+rand(seed+k*7)*.5);
        const px=x+cos(a)*d, py=y+sin(a)*d*.7;
        const g=c.createRadialGradient(px-rr*.25,py-rr*.3,rr*.1,px,py,rr);
        g.addColorStop(0,'rgba(255,255,255,'+(.95*alpha)+')');
        g.addColorStop(.62,'rgba(236,248,255,'+(.8*alpha)+')');
        g.addColorStop(.86,'rgba(190,228,246,'+(.45*alpha)+')');
        g.addColorStop(1,'rgba(150,210,240,0)');
        c.fillStyle=g;c.beginPath();c.arc(px,py,rr,0,tau);c.fill();
      }
    }
    function foamFinger(x,y,ang,len,wid,bend,alpha){
      if(len<2||alpha<.01)return;
      const pts=[], n=12;
      for(let i=0;i<=n;i++){
        const p=i/n, a=ang+bend*p*p;
        const px=(i===0)?x:pts[i-1][0]+cos(a)*len/n, py=(i===0)?y:pts[i-1][1]+sin(a)*len/n;
        pts.push([px,py]);
      }
      traceTaper(c,pts,(p)=>wid*pow(1-p,.8)*(p<.12?.55+p*3.75:1));
      const g=c.createLinearGradient(x,y,pts[n][0],pts[n][1]);
      g.addColorStop(0,'rgba(214,240,252,'+(.8*alpha)+')');g.addColorStop(.45,'rgba(248,253,255,'+alpha+')');g.addColorStop(1,'rgba(255,255,255,'+alpha+')');
      c.fillStyle=g;c.fill();
    }

    // ---------- 1. deep navy background swell ----------
    const back=(x)=>{const p=(x-X0)/span;return -190+(1-surge)*560 + sin(p*tau*1.4+t*.8)*30 + sin(p*tau*3.1-t*.5)*10 - 70*exp(-pow((p-.8)/.15,2))*surge;};
    profile(back,-230,hh,'#143463','#030a1e');
    edge(back,'rgba(130,180,235,'+(.4*fade)+')',2.5);

    // ---------- 2. sapphire mid swell ----------
    const mid=(x)=>{const p=(x-X0)/span;return -60+(1-surge)*600 + sin(p*tau*1.1+2.2-t*.7)*44 + sin(p*tau*2.6+t*.5)*14;};
    profile(mid,-110,hh,'#1d55a0','#051838');
    c.save();
    c.beginPath();c.moveTo(X0,hh+10);for(let s=0;s<=110;s++){const x=X0+s/110*span;c.lineTo(x,mid(x));}c.lineTo(hw,hh+10);c.closePath();c.clip();
    for(let k=0;k<6;k++){
      c.beginPath();
      for(let s=0;s<=110;s++){const x=X0+s/110*span;const y=mid(x)+34+k*30+sin(s*.27+k*1.3)*7;if(s===0)c.moveTo(x,y);else c.lineTo(x,y);}
      c.strokeStyle=k%2?'rgba(110,180,240,.18)':'rgba(8,24,64,.35)';c.lineWidth=3.5;c.stroke();
    }
    c.restore();
    edge(mid,'rgba(160,215,250,'+(.5*fade)+')',3);

    // ---------- 3. the great breaker ----------
    const dy=(1-surge)*700;          // the whole breaker heaves up from below
    const k=crash;                   // lip pitches over as it crashes
    const S=(pts)=>pts.map(p=>[p[0],p[1]+dy]);
    // Outer silhouette: back slope rising from the left, rounded crest, lip curling over to the right and down.
    const outer=S(spline([
      [X0-10, 90],
      [-330, 10],
      [-240, -110],
      [-150, -230],
      [-60, -320],
      [40, -360],
      [140, -340+20*(1-k)],
      [225, -280+40*(1-k)],
      [280, -190+60*(1-k)],
      [290, -110+70*(1-k)],
      [255, -60+60*(1-k)]
    ],90));
    // From the lip tip the underside hooks back left, then the front face sweeps down to the right.
    const under=S(spline([
      [255, -60+60*(1-k)],
      [200, -70+40*(1-k)],
      [150, -110+20*(1-k)],
      [130, -60],
      [150, 20],
      [220, 110],
      [320, 190],
      [hw+10, 250]
    ],60));
    function wavePath(){
      c.beginPath();c.moveTo(X0-10,hh+10);
      for(const p of outer)c.lineTo(p[0],p[1]);
      for(const p of under)c.lineTo(p[0],p[1]);
      c.lineTo(hw+10,hh+10);c.closePath();
    }
    wavePath();
    const wg=c.createLinearGradient(-260,-300,200,hh);
    wg.addColorStop(0,'#8af4fc');wg.addColorStop(.16,'#3ccdec');wg.addColorStop(.4,'#1790c8');wg.addColorStop(.7,'#0b4f92');wg.addColorStop(1,'#04224e');
    c.fillStyle=wg;c.fill();

    // shading, translucency and caustics inside the wave body
    c.save();wavePath();c.clip();
    c.save();c.globalCompositeOperation='lighter';
    radGlow(c,-20,-230+dy,10,400,[[0,'rgba(180,255,255,'+(.42*surge)+')'],[.5,'rgba(60,210,240,'+(.16*surge)+')'],[1,'rgba(0,0,0,0)']]);
    for(let q=0;q<30;q++){
      const x=-hw+rand(q+3)*span, y=-160+dy+rand(q+7)*620;
      c.beginPath();c.ellipse(x+sin(t*1.3+q)*12,y,26+rand(q+2)*70,4+rand(q)*6,sin(q)*.6,0,tau);
      c.strokeStyle='rgba(200,252,255,'+((.08+rand(q+5)*.14)*surge)+')';c.lineWidth=2;c.stroke();
    }
    // flowing currents sweeping up the back toward the crest
    for(let q=0;q<8;q++){
      const off=60+q*52;
      const fl=spline([[X0,-40+off],[-320,-110+off],[-230,-220+off],[-120,-320+off],[0,-360+off],[120,-300+off]],50);
      c.beginPath();fl.forEach((p,i)=>i?c.lineTo(p[0],p[1]+dy):c.moveTo(p[0],p[1]+dy));
      c.strokeStyle=q%3===0?'rgba(210,252,255,'+(.20*surge)+')':'rgba(8,50,110,'+(.22*surge)+')';
      c.lineWidth=q%3===0?2.5:6;c.stroke();
    }
    c.restore();
    // dark underside of the curling lip and shadowed right trough
    const ug=c.createRadialGradient(215,-120+dy,10,215,-120+dy,230);
    ug.addColorStop(0,'rgba(2,14,44,'+(.62*k)+')');ug.addColorStop(1,'rgba(2,14,44,0)');
    c.fillStyle=ug;c.fillRect(-hw,-hh,span,hh*2);
    const rg=c.createLinearGradient(120,0,hw,0);
    rg.addColorStop(0,'rgba(3,18,52,0)');rg.addColorStop(1,'rgba(3,18,52,.5)');
    c.fillStyle=rg;c.fillRect(-hw,-hh,span,hh*2);
    // darker deep water at the base
    const bg2=c.createLinearGradient(0,160,0,hh);
    bg2.addColorStop(0,'rgba(2,16,48,0)');bg2.addColorStop(1,'rgba(2,12,40,.55)');
    c.fillStyle=bg2;c.fillRect(-hw,-hh,span,hh*2);
    c.restore();

    // luminous rim along the crest and lip
    c.beginPath();outer.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));
    c.strokeStyle='rgba(226,254,255,'+(.7*surge)+')';c.lineWidth=4;c.stroke();

    // ---------- whitewater: claw-like breakers ----------
    const foamA=clamp(surge*1.3)*(.3+.7*crash);
    function normalAt(pts,i,outwardSign){
      const a=pts[max(0,i-1)], b=pts[min(pts.length-1,i+1)];
      const dx=b[0]-a[0], dyy=b[1]-a[1], d=hypot(dx,dyy)||1;
      let nx=dyy/d, ny=-dx/d;
      if(ny*outwardSign<0){nx=-nx;ny=-ny;}
      return atan2(ny,nx);
    }
    if(foamA>.02){
      // wind-torn foam streaming back along the rising slope: low frothy streaks hugging the crest, not spikes
      for(let i=0;i<34;i++){
        const p=.12+i/33*.86, idx=floor(p*(outer.length-1)*.55);
        const pt=outer[idx], pn=outer[min(outer.length-1,idx+2)];
        const ta=atan2(pn[1]-pt[1],pn[0]-pt[0])+PI;  // back down the slope
        const len=(30+rand(i+2)*90)*foamA*(.4+p);
        foamFinger(pt[0],pt[1]+2,ta-.18+(rand(i+3)-.5)*.18,len,4+rand(i+4)*6,-.12,(.55+rand(i)*.3)*foamA);
      }
      for(let i=0;i<40;i++){
        const p=.1+rand(i+40)*.88, idx=floor(p*(outer.length-1)*.56);
        foamClump(outer[idx][0]-rand(i)*10,outer[idx][1]-2+rand(i+2)*14,12+rand(i+5)*24*p,.8*foamA,i*7+1);
      }
      // claws flung off the crest and curling lip, bending forward in the direction of the break
      const start=floor(outer.length*.5);
      for(let i=0;i<40;i++){
        const q=i/39, idx=min(outer.length-1,start+floor(q*(outer.length-1-start)));
        const pt=outer[idx];
        const na=normalAt(outer,idx,-1);
        const len=(34+rand(i+6)*90)*foamA*(.7+.5*q);
        foamFinger(pt[0],pt[1],na+.35*q,len,6+rand(i+2)*9,.5,(.85+rand(i)*.15)*foamA);
      }
      for(let i=0;i<44;i++){
        const q=rand(i+60), idx=min(outer.length-1,start+floor(q*(outer.length-1-start)));
        const pt=outer[idx];
        foamClump(pt[0]+(rand(i)-.5)*18,pt[1]-8-rand(i+3)*22,16+rand(i+8)*26,.85*foamA,i*5+3);
      }
      // plunging whitewater pouring from the lip tip
      if(crash>.05){
        const tip=outer[outer.length-1];
        for(let i=0;i<18;i++){
          foamClump(tip[0]+(rand(i+12)-.5)*90,tip[1]+10+rand(i+13)*70*crash,20+rand(i+4)*30,.9*crash,i*9+11);
        }
        for(let i=0;i<20;i++){
          foamFinger(tip[0]+(rand(i+22)-.5)*100,tip[1]+20,PI*.5+(rand(i+23)-.5)*.7,(50+rand(i+24)*130)*crash,5+rand(i)*7,(rand(i+2)-.5)*.6,.85*crash);
        }
        for(let i=0;i<10;i++){
          const p=under[min(under.length-1,floor(rand(i+30)*under.length*.45))];
          foamClump(p[0],p[1]+6,14+rand(i)*18,.7*crash,i*3+41);
        }
      }
    }

    // ---------- scalloped lace-like foam veins down the wave face ----------
    if(crash>.02){
      c.save();wavePath();c.clip();
      for(let v=0;v<8;v++){
        const sx=-hw+50+v*(span-100)/8 + (rand(v+3)-.5)*30;
        const idx=min(outer.length-1,floor(clamp((sx-X0)/(300-X0))*(outer.length-1)*.6));
        const sy=outer[idx][1]+40;
        const len=220+rand(v+5)*240, drift=30+rand(v+8)*70;
        c.beginPath();
        const segs=14;let px=sx, py=sy;c.moveTo(px,py);
        for(let s=1;s<=segs;s++){
          const q=s/segs, nx=sx+drift*q+sin(q*5+v)*12, ny=sy+len*q;
          c.quadraticCurveTo(px-14-rand(v+s)*8,(py+ny)/2,nx,ny);
          px=nx;py=ny;
        }
        c.strokeStyle='rgba(240,253,255,'+((.32+rand(v+2)*.3)*crash)+')';c.lineWidth=2.4+rand(v)*1.8;c.lineCap='round';c.stroke();
        for(let s=1;s<=segs;s+=2){
          const q=s/segs;
          foamClump(sx+drift*q+sin(q*5+v)*12-8,sy+len*q,5+rand(v+s)*6,.6*crash,v*13+s);
        }
      }
      c.restore();
    }

    // ---------- 4. foreground swell ----------
    const front=(x)=>{const p=(x-X0)/span;return 330+(1-surge)*460 + sin(p*tau*1.5+.7+t*1.1)*38 + sin(p*tau*3.3-t*.9)*12;};
    profile(front,310,hh,'#0e4484','#020a1e');
    edge(front,'rgba(150,225,250,'+(.5*fade)+')',3);

    // ---------- churning whitewater surf across the bottom third ----------
    const surf=easeOut((t-.25)/1.0);
    if(surf>0){
      for(let i=0;i<40;i++){
        const x=X0+i/39*span;
        foamClump(x,front(x)+2,16+rand(i+5)*16,.8*surf,i*3+5);
      }
      for(let i=0;i<34;i++){
        const x=X0+rand(i+11)*span, y=front(x)+40+rand(i+13)*(hh-front(x)-20);
        mistPuff(c,x+sin(t*1.2+i)*16,y,40+rand(i+3)*50,'226,246,255','110,190,230',(.30+rand(i)*.22)*surf,i*13);
      }
      for(let i=0;i<36;i++){
        const x=X0+rand(i+31)*span, y=front(x)+50+rand(i+33)*(hh-front(x)-50);
        const len=40+rand(i+35)*90, a=sin(i*1.7)*.4;
        c.save();c.translate(x,y);c.rotate(a);
        c.beginPath();c.moveTo(-len/2,0);
        c.bezierCurveTo(-len*.2,-12-rand(i)*8,len*.2,10+rand(i+1)*8,len/2,-2);
        c.strokeStyle='rgba(244,253,255,'+((.3+rand(i+2)*.35)*surf)+')';c.lineWidth=2.5+rand(i+4)*4;c.lineCap='round';c.stroke();
        c.restore();
      }
      for(let i=0;i<60;i++){
        const x=X0+rand(i+71)*span, y=front(x)+30+rand(i+73)*(hh-front(x)-30);
        foamClump(x,y,6+rand(i+75)*14,.6*surf,i*4+9);
      }
    }

    // ---------- spray droplets & mist bursts ----------
    c.save();
    for(let i=0;i<260;i++){
      const life=(rand(i+11)+t*.5)%1;
      const idx=floor(rand(i+2)*(outer.length-1));
      const x0=outer[idx][0], y0=outer[idx][1];
      const ang=-PI*.95+rand(i+5)*PI*.8;
      const sp=(50+rand(i+8)*320)*life*(.35+.65*crash);
      const x=x0+cos(ang)*sp, y=y0+sin(ang)*sp + life*life*170;
      const r=.9+rand(i)*3.2;
      const a=(1-life*.65)*(.25+.75*crash);
      if(a<=.02)continue;
      c.beginPath();c.arc(x,y,r,0,tau);
      c.fillStyle=i%3?'rgba(255,255,255,'+(.92*a)+')':'rgba(176,242,255,'+(.88*a)+')';c.fill();
    }
    for(let i=0;i<16;i++){
      const idx=floor((.45+rand(i+51)*.55)*(outer.length-1));
      mistPuff(c,outer[idx][0],outer[idx][1]-40-rand(i)*70,50+rand(i+3)*60,'235,250,255','150,220,245',.30*crash,i*23);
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
    if(MOMENTS?.busy?.()||EYEFX.busy()){setTimeout(()=>playAwakening(id),250);return true;}
    const top=typeof HTMLDialogElement==='function';
    const reduced=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(activeBox)activeBox.remove();
    const info=SCENES[key];
    const box=document.createElement(top?'dialog':'div');activeBox=box;
    box.id='kg-awaken-fx';box.setAttribute('role','img');
    box.setAttribute('aria-label',info.title+' awakened');
    box.style.cssText='position:fixed;inset:0;margin:0;padding:0;border:0;width:100%;height:100%;max-width:none;max-height:none;overflow:hidden;z-index:96;background:#030308;cursor:pointer;transition:opacity .3s';
    const cv=document.createElement('canvas');
    cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block';
    const cap=document.createElement('div');
    cap.style.cssText='position:absolute;left:16px;right:16px;top:66%;text-align:center;color:#fff;opacity:0;transition:opacity .5s;pointer-events:none';
    cap.innerHTML='<b style="display:block;font-size:32px;line-height:1.15;text-shadow:0 0 18px #000,0 2px 6px #000">'+info.title+'</b><span style="display:block;margin-top:6px;font-size:18px;opacity:.82;text-shadow:0 1px 6px #000">'+info.sub+'</span>';
    const skip=document.createElement('button');skip.textContent='Skip  ›';
    skip.style.cssText='position:absolute;right:12px;top:max(10px,env(safe-area-inset-top));padding:12px 18px;font:15px system-ui;color:#eee;background:#1119;border:1px solid #fff4;border-radius:26px';
    box.append(cv,cap,skip);document.body.appendChild(box);if(top)box.showModal();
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
