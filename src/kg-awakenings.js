/* Full-screen Kekkei Genkai awakening scenes for the 13 elemental and body bloodlines.
   Matches the 3.5 s framing, skip control, motion preference, and EYEFX on/off setting. */
(function(){
  'use strict';
  const {sin,cos,abs,min,max,PI,pow,sqrt,atan2,floor}=Math, tau=2*PI;
  const clamp=(v,a=0,b=1)=>max(a,min(b,v));
  const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
  const easeOut=x=>1-pow(1-clamp(x),3);
  const rand=i=>{const s=sin(i*127.1+311.7)*43758.5453;return s-floor(s);};

  function poly(c,pts,fill,stroke,lw){
    c.beginPath();
    c.moveTo(pts[0][0],pts[0][1]);
    for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);
    c.closePath();
    if(fill){c.fillStyle=fill;c.fill();}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=lw||2;c.stroke();}
  }

  function radGlow(c,x,y,r0,r1,stops){
    const g=c.createRadialGradient(x,y,r0,x,y,max(1,r1));
    for(let i=0;i<stops.length;i++)g.addColorStop(stops[i][0],stops[i][1]);
    c.fillStyle=g;
    c.beginPath();c.arc(x,y,max(1,r1),0,tau);c.fill();
  }

  function stage(c,W,H,bg0,bg1,bg2){
    c.save();
    const bg=c.createRadialGradient(W*.5,H*.42,10,W*.5,H*.48,max(W,H)*.85);
    bg.addColorStop(0,bg0);bg.addColorStop(.55,bg1);bg.addColorStop(1,bg2);
    c.fillStyle=bg;c.fillRect(0,0,W,H);
    const s=min(W/800,H/1040);
    c.translate(W*.5,H*.5);
    c.scale(s,s);
    return {s, hw:max(420,W/(2*s)+12), hh:max(560,H/(2*s)+12)};
  }

  /* 1. Wood Release (kg_mokuton): erupting dark-bark roots, twisting timber pillars, blooming emerald canopy & golden-green life motes */
  function drawMokuton(c,W,H,t){
    const fade=smooth(t/.45), rise=easeOut((t-.15)/1.4), bloom=easeOut((t-.85)/1.3);
    const st=stage(c,W,H,'#0e331b','#06180d','#020704'), hh=st.hh;
    radGlow(c,0,-120,20,440,[[0,'rgba(110,255,145,'+(.42*bloom)+')'],[.55,'rgba(32,140,68,'+(.22*fade)+')'],[1,'rgba(0,0,0,0)']]);

    // Twisting timber pillars erupting from below
    const pillars=[
      {x:-240,tx:-110,w:56,d:0},
      {x:240,tx:115,w:54,d:.08},
      {x:-95,tx:-28,w:72,d:.04},
      {x:100,tx:32,w:68,d:.12},
      {x:0,tx:0,w:88,d:.02}
    ];
    for(let i=0;i<pillars.length;i++){
      const p=pillars[i], u=easeOut((t-.12-p.d)/1.15);
      if(u<=0)continue;
      const topY=hh-u*(hh+270), midY=hh-u*(hh*.62);
      const sway=sin(t*1.6+i*1.3)*14*u;
      c.save();
      c.beginPath();
      c.moveTo(p.x-p.w*.65,hh);
      c.bezierCurveTo(p.x-p.w*.35+sway,midY,p.tx-p.w*.4-sway,topY+140,p.tx-p.w*.18+sway*.5,topY);
      c.lineTo(p.tx+p.w*.18+sway*.5,topY);
      c.bezierCurveTo(p.tx+p.w*.4-sway,topY+140,p.x+p.w*.35+sway,midY,p.x+p.w*.65,hh);
      c.closePath();
      const bark=c.createLinearGradient(p.x-p.w,0,p.x+p.w,0);
      bark.addColorStop(0,'#1e1209');bark.addColorStop(.45,'#4a2f1a');bark.addColorStop(.8,'#2e1c0e');bark.addColorStop(1,'#63c87d');
      c.fillStyle=bark;c.fill();
      c.strokeStyle='rgba(120,235,140,'+(.35*bloom)+')';c.lineWidth=2.2;c.stroke();
      c.restore();
    }

    // Coiling foreground roots from screen edges
    for(let r=0;r<10;r++){
      const side=r%2?1:-1, u=easeOut((t-.2-r*.05)/.95);
      if(u<=0)continue;
      const sy=460-r*48, ex=side*(60+rand(r+2)*180)*u, ey=140-r*38+sin(t*2+r)*12;
      c.beginPath();
      c.moveTo(side*430,sy);
      c.bezierCurveTo(side*260,sy-60,side*(180-r*8),ey+80,ex,ey);
      c.strokeStyle=r%3?'#3b2413':'#54341c';
      c.lineWidth=(16-r*.9)*u;c.lineCap='round';c.stroke();
      c.strokeStyle='rgba(110,235,135,'+(.38*bloom)+')';c.lineWidth=2;c.stroke();
    }

    // Blooming emerald canopy & stylized leaves
    if(bloom>0){
      c.save();
      for(let i=0;i<26;i++){
        const a=i*2.399+sin(t*.7+i)*.06;
        const rad=(35+sqrt(i)*48)*bloom;
        const lx=cos(a)*rad*1.25, ly=-175+sin(a)*rad*.78;
        const sz=(22+rand(i+5)*26)*bloom;
        c.save();c.translate(lx,ly);c.rotate(a+sin(t*1.8+i)*.15);
        c.beginPath();
        c.moveTo(-sz,0);c.quadraticCurveTo(0,-sz*.65,sz,0);c.quadraticCurveTo(0,sz*.65,-sz,0);
        c.fillStyle=i%3===0?'rgba(145,255,130,.78)':(i%2?'rgba(45,185,92,.85)':'rgba(24,132,64,.88)');
        c.fill();
        c.strokeStyle='rgba(215,255,175,.55)';c.lineWidth=1.4;c.stroke();
        c.restore();
      }
      c.restore();
    }

    // Life-chakra rings & rising golden-green motes
    c.save();c.globalCompositeOperation='lighter';
    for(let k=0;k<3;k++){
      const u=(t*.4+k*.33)%1;
      const rr=70+u*320;
      c.beginPath();c.arc(0,-120,rr,0,tau);
      c.strokeStyle='rgba(150,255,155,'+((1-u)*.45*bloom)+')';c.lineWidth=3*(1-u)+1;c.stroke();
    }
    for(let i=0;i<68;i++){
      const u=(rand(i+9)+t*.28)%1;
      const x=(rand(i+21)-.5)*720+sin(t*2+i)*26;
      const y=480-u*960;
      const r=2.5+rand(i+3)*5.5;
      radGlow(c,x,y,0,r*3,[[0,i%3?'rgba(175,255,150,'+(.9*sin(u*PI)*fade)+')':'rgba(255,235,140,'+(.95*sin(u*PI)*fade)+')'],[1,'rgba(0,0,0,0)']]);
    }
    c.restore();
    c.restore();
  }

  /* 2. Ice Release (kg_ice_release): creeping edge frost, snapping crystalline ice mirrors & shimmering snowflakes */
  function drawIce(c,W,H,t){
    const fade=smooth(t/.4), frost=easeOut(t/1.1), snap=easeOut((t-.55)/.85);
    const st=stage(c,W,H,'#123c66','#07192e','#020711'), hw=st.hw, hh=st.hh;
    radGlow(c,0,-100,20,460,[[0,'rgba(175,245,255,'+(.38*snap)+')'],[.6,'rgba(60,175,255,'+(.18*fade)+')'],[1,'rgba(0,0,0,0)']]);

    // Jagged frost creeping inward from all four edges
    c.save();
    for(let i=0;i<24;i++){
      const edge=i%4, f=rand(i+7);
      const len=(90+rand(i+19)*150)*frost;
      let x0,y0,ang;
      if(edge===0){x0=(f-.5)*hw*2;y0=-hh;ang=PI*.5+(rand(i)-.5)*.45;}
      else if(edge===1){x0=(f-.5)*hw*2;y0=hh;ang=-PI*.5+(rand(i)-.5)*.45;}
      else if(edge===2){x0=-hw;y0=(f-.5)*hh*2;ang=(rand(i)-.5)*.45;}
      else{x0=hw;y0=(f-.5)*hh*2;ang=PI+(rand(i)-.5)*.45;}
      c.save();c.translate(x0,y0);c.rotate(ang);
      poly(c,[[0,-18],[len,0],[0,18]],'rgba(160,235,255,'+(.22*frost)+')','rgba(230,252,255,'+(.65*frost)+')',1.5);
      c.restore();
    }
    c.restore();

    // Crystalline Ice Mirrors snapping into a dramatic semicircle
    const mirrors=[
      {x:-235,y:-75,w:92,h:210,rot:-.24,d:0},
      {x:-125,y:-155,w:102,h:235,rot:-.11,d:.09},
      {x:0,y:-185,w:116,h:265,rot:0,d:.16},
      {x:125,y:-155,w:102,h:235,rot:.11,d:.23},
      {x:235,y:-75,w:92,h:210,rot:.24,d:.3}
    ];
    for(let i=0;i<mirrors.length;i++){
      const m=mirrors[i], u=easeOut((t-.45-m.d)/.65);
      if(u<=0)continue;
      c.save();
      c.translate(m.x,m.y+(1-u)*75+sin(t*1.8+i)*5);
      c.rotate(m.rot);
      c.scale(.3+.7*u,.2+.8*u);
      const hw=m.w*.5, hh=m.h*.5;
      const pts=[[0,-hh],[hw,-hh*.68],[hw,hh*.68],[0,hh],[-hw,hh*.68],[-hw,-hh*.68]];
      const mg=c.createLinearGradient(-hw,-hh,hw,hh);
      mg.addColorStop(0,'rgba(235,252,255,'+(.55*u)+')');
      mg.addColorStop(.45,'rgba(110,210,255,'+(.28*u)+')');
      mg.addColorStop(.8,'rgba(200,245,255,'+(.48*u)+')');
      mg.addColorStop(1,'rgba(70,170,240,'+(.24*u)+')');
      poly(c,pts,mg,'rgba(225,250,255,'+(.92*u)+')',2.6);
      // Specular sheen sweep
      const sw=((t*1.4+i*.25)%1.6)-.8;
      c.save();c.clip();
      c.fillStyle='rgba(255,255,255,'+(.42*u)+')';
      c.rotate(-.45);
      c.fillRect(sw*220-16,-hh*1.5,32,hh*3);
      c.restore();
      c.restore();
    }

    // 6-pointed snowflakes & frost sparkles
    c.save();c.globalCompositeOperation='lighter';
    for(let i=0;i<52;i++){
      const u=(rand(i+3)+t*.18)%1;
      const x=(rand(i+17)-.5)*760+sin(t*1.5+i)*22;
      const y=-540+u*1080;
      const r=3+rand(i+11)*8;
      const al=sin(u*PI)*(.75*fade);
      c.save();c.translate(x,y);c.rotate(t*.8+i);
      c.strokeStyle='rgba(220,250,255,'+al+')';c.lineWidth=1.4;
      for(let k=0;k<3;k++){
        c.beginPath();c.moveTo(-r,0);c.lineTo(r,0);c.stroke();c.rotate(PI/3);
      }
      c.restore();
    }
    c.restore();
    c.restore();
  }

  /* 3. Lava Release (kg_lava_release): cracked obsidian crust & surging scarlet-amber magma ribbons (distinct from Volcano's vertical pillar) */
  function drawLava(c,W,H,t){
    const fade=smooth(t/.4), crack=easeOut(t/1.0), surge=easeOut((t-.45)/1.25);
    stage(c,W,H,'#3b0d04','#190503','#070202');
    radGlow(c,0,-80,30,480,[[0,'rgba(255,155,35,'+(.52*surge)+')'],[.5,'rgba(235,45,10,'+(.32*fade)+')'],[1,'rgba(0,0,0,0)']]);

    // Fractured obsidian plates separating with incandescent magma fissures
    const plates=[
      [[-360,-420],[-60,-380],[-110,-120],[-380,-160]],
      [[360,-420],[70,-370],[115,-110],[380,-170]],
      [[-370,-110],[-130,-70],[-150,180],[-390,140]],
      [[370,-110],[130,-60],[160,180],[390,140]],
      [[-140,-340],[135,-330],[95,-145],[-105,-145]]
    ];
    for(let i=0;i<plates.length;i++){
      const pts=plates[i], dx=(i%2?1:-1)*22*crack, dy=(i<2?-20:14)*crack;
      c.save();c.translate(dx,dy);
      poly(c,pts,'rgba(20,14,14,'+(.88*fade)+')','rgba(255,120,25,'+(.95*crack)+')',4);
      c.restore();
    }

    // Surging molten scarlet-amber magma ribbons coiling across the stage
    c.save();c.globalCompositeOperation='lighter';
    for(let r=0;r<7;r++){
      const u=easeOut((t-.35-r*.08)/1.1);
      if(u<=0)continue;
      const baseY=-240+r*62;
      c.beginPath();
      for(let s=0;s<=32;s++){
        const p=s/32, x=-420+p*840*u;
        const y=baseY+sin(p*5.5+t*3.2+r*1.2)*44+cos(p*3-t*2+r)*18;
        if(s===0)c.moveTo(x,y);else c.lineTo(x,y);
      }
      c.strokeStyle='rgba(255,52,12,'+(.55*u)+')';c.lineWidth=26-r*1.8;c.lineCap='round';c.stroke();
      c.strokeStyle='rgba(255,170,38,'+(.82*u)+')';c.lineWidth=11-r*.7;c.stroke();
      c.strokeStyle='rgba(255,245,180,'+(.88*u)+')';c.lineWidth=3.5;c.stroke();
    }

    // Glowing magma droplets & drifting embers
    for(let i=0;i<72;i++){
      const u=(rand(i+5)+t*.36)%1;
      const x=(rand(i+19)-.5)*760+sin(t*3+i)*24;
      const y=460-u*960;
      const rr=2.5+rand(i+3)*6;
      radGlow(c,x,y,0,rr*2.8,[[0,'rgba(255,230,130,'+(.95*sin(u*PI)*fade)+')'],[.5,'rgba(255,80,15,'+(.65*sin(u*PI)*fade)+')'],[1,'rgba(0,0,0,0)']]);
    }
    c.restore();
    c.restore();
  }

  /* 4. Boil Release (kg_boil_release): pressurized white-hot steam jets, billowing translucent vapor clouds & shimmering thermal rings */
  function drawBoil(c,W,H,t){
    const fade=smooth(t/.4), jet=easeOut((t-.15)/1.0), cloud=easeOut((t-.45)/1.3);
    stage(c,W,H,'#2a1c20','#11151b','#040609');
    radGlow(c,0,-100,25,470,[[0,'rgba(255,240,225,'+(.48*cloud)+')'],[.45,'rgba(155,240,235,'+(.24*fade)+')'],[1,'rgba(0,0,0,0)']]);

    // Pressurized diagonal steam jets blasting across the frame
    c.save();c.globalCompositeOperation='lighter';
    const jets=[-2.6,-2.1,-1.0,-.5,.4,1.1,2.2,2.7];
    for(let i=0;i<jets.length;i++){
      const a=jets[i]+sin(t*2.4+i)*.05;
      const len=(260+rand(i+4)*240)*jet;
      c.save();c.translate(0,-105);c.rotate(a);
      const jg=c.createLinearGradient(0,0,len,0);
      jg.addColorStop(0,'rgba(255,255,255,'+(.72*jet)+')');
      jg.addColorStop(.5,'rgba(190,250,245,'+(.42*jet)+')');
      jg.addColorStop(1,'rgba(255,175,150,0)');
      poly(c,[[0,-7],[len,-36-rand(i)*18],[len,36+rand(i)*18],[0,7]],jg);
      c.restore();
    }
    c.restore();

    // Billowing translucent vapor clouds
    for(let i=0;i<24;i++){
      const a=i*2.399+t*.28*(i%2?1:-1);
      const dist=(50+rand(i+8)*230)*cloud;
      const x=cos(a)*dist*1.2, y=-105+sin(a)*dist*.82-t*14;
      const rr=(65+rand(i+15)*85)*cloud;
      radGlow(c,x,y,0,rr,[
        [0,i%3===0?'rgba(255,220,205,'+(.32*cloud)+')':'rgba(225,255,250,'+(.36*cloud)+')'],
        [.6,'rgba(175,235,235,'+(.15*cloud)+')'],
        [1,'rgba(0,0,0,0)']
      ]);
    }

    // Shimmering thermal pressure rings
    c.save();c.globalCompositeOperation='lighter';
    for(let k=0;k<5;k++){
      const u=(t*.55+k*.2)%1;
      const r=55+u*360;
      c.beginPath();
      for(let s=0;s<=48;s++){
        const ang=s/48*tau, wob=sin(ang*8+t*9+k)*7*(1-u);
        const px=cos(ang)*(r+wob), py=-105+sin(ang)*(r+wob)*.85;
        if(s===0)c.moveTo(px,py);else c.lineTo(px,py);
      }
      c.closePath();
      c.strokeStyle='rgba(235,255,250,'+((1-u)*.65*jet)+')';c.lineWidth=3.5*(1-u)+1;c.stroke();
    }
    // Hot hiss sparks
    for(let i=0;i<44;i++){
      const u=(rand(i+13)+t*.42)%1;
      const ang=rand(i+2)*tau, rr=40+u*380;
      const x=cos(ang)*rr, y=-105+sin(ang)*rr*.8;
      c.beginPath();c.arc(x,y,2+rand(i)*3.5,0,tau);
      c.fillStyle='rgba(255,245,230,'+(sin(u*PI)*.8*fade)+')';c.fill();
    }
    c.restore();
    c.restore();
  }

  /* 5. Sand Release (kg_sand_release): sweeping golden desert dunes & curling sand waves swirling upward in dust ribbons */
  function drawSand(c,W,H,t){
    const fade=smooth(t/.4), swell=easeOut((t-.1)/1.2), swirl=easeOut((t-.4)/1.2);
    const st=stage(c,W,H,'#3d240d','#1c1006','#080502'), hw=st.hw, hh=st.hh;
    radGlow(c,0,-110,20,450,[[0,'rgba(255,205,115,'+(.36*swirl)+')'],[.6,'rgba(195,125,45,'+(.2*fade)+')'],[1,'rgba(0,0,0,0)']]);

    // Sweeping desert dunes rising at bottom
    for(let d=0;d<3;d++){
      const yBase=380-d*55*swell;
      c.beginPath();c.moveTo(-hw,hh);
      for(let s=0;s<=28;s++){
        const p=s/28, x=-hw+p*hw*2;
        const y=yBase+sin(p*4.5+d*1.7+t*.7)*38+cos(p*2.2-t*.4)*20;
        c.lineTo(x,y);
      }
      c.lineTo(hw,hh);c.closePath();
      const dg=c.createLinearGradient(0,yBase-40,0,hh);
      if(d===0){dg.addColorStop(0,'#6e471e');dg.addColorStop(1,'#291708');}
      else if(d===1){dg.addColorStop(0,'#a86d30');dg.addColorStop(1,'#472a0f');}
      else{dg.addColorStop(0,'#dba054');dg.addColorStop(1,'#6e4418');}
      c.fillStyle=dg;
      c.fill();
    }

    // Billowing golden sand haze behind the vortex
    for(let i=0;i<14;i++){
      const a=i*2.399+t*.4, rr=(50+rand(i+5)*190)*swirl;
      radGlow(c,cos(a)*rr,-70+sin(a)*rr*1.1,0,90+rand(i+9)*75,[[0,'rgba(245,190,105,'+(.22*swirl)+')'],[1,'rgba(0,0,0,0)']]);
    }
    // Curling golden sand waves & S-curve dust ribbons swirling upward
    for(let w=0;w<8;w++){
      const u=easeOut((t-.25-w*.07)/1.15);
      if(u<=0)continue;
      const side=w%2?1:-1;
      c.beginPath();
      for(let s=0;s<=40;s++){
        const p=s/40*u;
        const ang=p*4.6+t*1.9+w*.8;
        const rr=(290-p*210)*(0.72+w*.05);
        const x=cos(ang*side)*rr, y=260-p*560+sin(ang)*55;
        if(s===0)c.moveTo(x,y);else c.lineTo(x,y);
      }
      c.strokeStyle=w%2?'rgba(236,170,95,'+(.72*u)+')':'rgba(255,214,135,'+(.68*u)+')';
      c.lineWidth=18-w*1.4;c.lineCap='round';c.stroke();
      c.strokeStyle='rgba(255,240,195,'+(.5*u)+')';c.lineWidth=3;c.stroke();
    }

    // Swirling sand grains
    c.save();c.globalCompositeOperation='lighter';
    for(let i=0;i<110;i++){
      const u=(rand(i+6)+t*.35)%1;
      const ang=i*2.399+t*2.4+u*5;
      const rr=40+(1-u*.55)*340;
      const x=cos(ang)*rr, y=260-u*680+sin(ang)*40;
      c.beginPath();c.arc(x,y,1.5+rand(i+2)*3,0,tau);
      c.fillStyle='rgba(255,222,150,'+(sin(u*PI)*.85*fade)+')';c.fill();
    }
    c.restore();
    c.restore();
  }

  /* 6. Gold Dust (kg_gold_dust): heavy metallic gold-dust torrent & gleaming polygonal gold shards lifting into a radiant wave */
  function drawGoldDust(c,W,H,t){
    const fade=smooth(t/.4), wave=easeOut((t-.15)/1.2), glint=easeOut((t-.6)/1.1);
    stage(c,W,H,'#3a2906','#181003','#070501');
    radGlow(c,0,-105,20,470,[[0,'rgba(255,232,120,'+(.52*glint)+')'],[.5,'rgba(218,158,24,'+(.28*fade)+')'],[1,'rgba(0,0,0,0)']]);

    // Heavy metallic gold-dust torrent wave
    for(let layer=0;layer<5;layer++){
      const u=easeOut((t-.15-layer*.08)/1.1);
      if(u<=0)continue;
      c.beginPath();
      for(let s=0;s<=36;s++){
        const p=s/36, x=-420+p*840;
        const crest=sin(p*PI)*240*u;
        const y=260-crest-layer*28+sin(p*7+t*2.5+layer)*20;
        if(s===0)c.moveTo(x,y);else c.lineTo(x,y);
      }
      const gg=c.createLinearGradient(-360,-200,360,260);
      gg.addColorStop(0,'rgba(165,112,15,'+(.75*u)+')');
      gg.addColorStop(.5,'rgba(255,218,75,'+(.9*u)+')');
      gg.addColorStop(1,'rgba(255,248,190,'+(.82*u)+')');
      c.strokeStyle=gg;c.lineWidth=34-layer*4;c.lineCap='round';c.stroke();
    }

    // Gleaming polygonal gold shards lifting upward
    for(let i=0;i<28;i++){
      const u=easeOut((t-.35-rand(i+2)*.4)/.9);
      if(u<=0)continue;
      const x=(rand(i+11)-.5)*640;
      const y=240-u*(220+rand(i+7)*360)+sin(t*2+i)*10;
      const sz=(12+rand(i+5)*22)*u;
      c.save();c.translate(x,y);c.rotate(t*.7*(i%2?1:-1)+i);
      const pts=[[0,-sz],[sz*.68,-sz*.2],[sz*.42,sz*.8],[-sz*.52,sz*.6],[-sz*.72,-sz*.25]];
      const fg=c.createLinearGradient(-sz,-sz,sz,sz);
      fg.addColorStop(0,'#fff8cc');fg.addColorStop(.5,'#ffca28');fg.addColorStop(1,'#8c5c08');
      poly(c,pts,fg,'rgba(255,250,210,.9)',1.8);
      c.restore();
    }

    // Radiant star-flares & metallic dust
    c.save();c.globalCompositeOperation='lighter';
    for(let i=0;i<14;i++){
      const x=(rand(i+31)-.5)*560, y=-110+(rand(i+41)-.5)*360;
      const p=.4+.6*abs(sin(t*3.8+i*1.7));
      const r=(14+rand(i+9)*26)*p*glint;
      c.save();c.translate(x,y);
      c.strokeStyle='rgba(255,248,195,'+(.85*p*glint)+')';c.lineWidth=2;
      c.beginPath();c.moveTo(-r,0);c.lineTo(r,0);c.moveTo(0,-r);c.lineTo(0,r);c.stroke();
      radGlow(c,0,0,0,r*.7,[[0,'rgba(255,255,220,'+(.9*p*glint)+')'],[1,'rgba(0,0,0,0)']]);
      c.restore();
    }
    c.restore();
    c.restore();
  }

  /* 7. Magnet Release (kg_magnet_release): jagged dark iron-sand spikes & pale-violet electromagnetic arc rings snapping into lock */
  function drawMagnet(c,W,H,t){
    const fade=smooth(t/.4), spike=easeOut((t-.18)/1.0), lock=easeOut((t-.55)/1.0);
    stage(c,W,H,'#21143d','#0d091c','#040309');
    radGlow(c,0,-100,20,450,[[0,'rgba(198,145,255,'+(.42*lock)+')'],[.55,'rgba(105,65,205,'+(.22*fade)+')'],[1,'rgba(0,0,0,0)']]);

    // Snapping electromagnetic geometric rings
    c.save();c.translate(0,-105);
    for(let k=0;k<4;k++){
      const u=easeOut((t-.35-k*.1)/.85);
      if(u<=0)continue;
      const r=95+k*68, sides=6+k%2*2;
      const rot=t*(k%2?.55:-.45)+k*.4;
      c.save();c.rotate(rot);
      const pts=[];
      for(let s=0;s<sides;s++){const a=s/sides*tau;pts.push([cos(a)*r*u,sin(a)*r*u]);}
      poly(c,pts,null,'rgba(215,175,255,'+(.72*u)+')',2.4);
      c.restore();
    }

    // Jagged dark iron-sand spikes erupting radially from magnetized core
    for(let i=0;i<20;i++){
      const a=i/20*tau+sin(t*.8)*.08;
      const len=(110+rand(i+5)*180)*spike;
      const base=16+rand(i+9)*14;
      c.save();c.rotate(a);
      poly(c,[[38,-base],[38+len,0],[38,base]],'#161420','rgba(175,155,215,'+(.75*spike)+')',1.8);
      poly(c,[[38,-base*.35],[38+len*.88,0],[38,0]],'#2e2b42');
      c.restore();
    }

    // Central magnetized iron-sand sphere
    const coreG=c.createRadialGradient(-18,-18,6,0,0,58*spike+1);
    coreG.addColorStop(0,'#6c638c');coreG.addColorStop(.5,'#1d1a2c');coreG.addColorStop(1,'#090810');
    c.beginPath();c.arc(0,0,56*spike+1,0,tau);c.fillStyle=coreG;c.fill();
    c.strokeStyle='rgba(225,185,255,'+(.9*lock)+')';c.lineWidth=3;c.stroke();

    // Crackling pale-violet electromagnetic arcs
    c.globalCompositeOperation='lighter';
    for(let i=0;i<10;i++){
      const a=i/10*tau+t*1.2;
      const r1=65*spike, r2=(180+rand(i+floor(t*14))*150)*lock;
      c.beginPath();c.moveTo(cos(a)*r1,sin(a)*r1);
      for(let s=1;s<=5;s++){
        const p=s/5, rr=r1+(r2-r1)*p;
        const jit=(rand(i*17+s+floor(t*16))-.5)*.28;
        c.lineTo(cos(a+jit)*rr,sin(a+jit)*rr);
      }
      c.strokeStyle='rgba(225,190,255,'+(.85*lock)+')';c.lineWidth=2.2;c.stroke();
    }
    c.restore();
    c.restore();
  }

  /* 8. Shikotsumyaku (kg_shikotsumyaku): sharp ivory bone blades erupting in a spiral bloom with pale crimson-white mist */
  function drawBone(c,W,H,t){
    const fade=smooth(t/.4), bloom=easeOut((t-.18)/1.1), mist=easeOut((t-.45)/1.2);
    stage(c,W,H,'#350b16','#16050a','#070204');
    radGlow(c,0,-105,25,460,[[0,'rgba(255,220,225,'+(.4*mist)+')'],[.5,'rgba(195,35,70,'+(.26*fade)+')'],[1,'rgba(0,0,0,0)']]);

    // Pale crimson-white mist behind the bone bloom
    for(let i=0;i<14;i++){
      const a=i*2.399+t*.25, rr=(60+rand(i+4)*220)*mist;
      radGlow(c,cos(a)*rr,-105+sin(a)*rr*.8,0,90+rand(i)*60,[
        [0,i%2?'rgba(255,235,235,'+(.22*mist)+')':'rgba(215,55,85,'+(.2*mist)+')'],
        [1,'rgba(0,0,0,0)']
      ]);
    }

    // Sharp ivory bone blades erupting in a spiral bloom
    c.save();c.translate(0,-105);
    const blades=18;
    for(let i=0;i<blades;i++){
      const u=easeOut((t-.15-i*.035)/.85);
      if(u<=0)continue;
      const a=i*(tau/blades)+t*.22+sin(i*.7)*.1;
      const len=(170+(i%3)*75)*u;
      const bw=16+(i%2)*8;
      c.save();c.rotate(a);
      // Curved ivory bone blade
      c.beginPath();
      c.moveTo(22,-bw*.7);
      c.quadraticCurveTo(len*.55,-bw*.95,len,0);
      c.quadraticCurveTo(len*.52,bw*.55,22,bw*.7);
      c.closePath();
      const bg=c.createLinearGradient(20,-bw,len,bw);
      bg.addColorStop(0,'#a69585');bg.addColorStop(.45,'#f5ecdf');bg.addColorStop(.85,'#fffaf2');bg.addColorStop(1,'#d9cbb8');
      c.fillStyle=bg;c.fill();
      c.strokeStyle='rgba(255,245,235,.85)';c.lineWidth=1.8;c.stroke();
      // Central bone ridge
      c.beginPath();c.moveTo(28,0);c.lineTo(len*.88,0);
      c.strokeStyle='rgba(145,120,105,.55)';c.lineWidth=1.5;c.stroke();
      c.restore();
    }
    // Central bone crest core
    radGlow(c,0,0,0,75*bloom,[[0,'rgba(255,250,245,'+(.92*bloom)+')'],[.55,'rgba(240,180,190,'+(.45*bloom)+')'],[1,'rgba(0,0,0,0)']]);
    c.restore();

    // Floating ivory bone-dust sparks
    c.save();c.globalCompositeOperation='lighter';
    for(let i=0;i<50;i++){
      const u=(rand(i+8)+t*.3)%1;
      const a=rand(i+3)*tau, rr=40+u*360;
      c.beginPath();c.arc(cos(a)*rr,-105+sin(a)*rr*.85,1.8+rand(i)*3,0,tau);
      c.fillStyle=i%3?'rgba(255,245,235,'+(sin(u*PI)*.85*fade)+')':'rgba(255,110,135,'+(sin(u*PI)*.7*fade)+')';
      c.fill();
    }
    c.restore();
    c.restore();
  }

  /* 9. Hydrification (kg_hydrification): rippling translucent liquid-water rings, rising droplets & fluid chrome-blue dissolve */
  function drawHydrification(c,W,H,t){
    const fade=smooth(t/.4), flow=easeOut((t-.15)/1.1);
    stage(c,W,H,'#0b3b5c','#041a2b','#01080f');
    radGlow(c,0,-100,20,450,[[0,'rgba(120,235,255,'+(.42*flow)+')'],[.55,'rgba(25,145,215,'+(.22*fade)+')'],[1,'rgba(0,0,0,0)']]);

    // Rippling translucent liquid-water rings
    for(let k=0;k<6;k++){
      const u=(t*.42+k/6)%1;
      const r=40+u*380;
      c.beginPath();c.ellipse(0,110,r,r*.36,0,0,tau);
      c.strokeStyle='rgba(145,240,255,'+((1-u)*.65*fade)+')';
      c.lineWidth=4.5*(1-u)+1;c.stroke();
    }

    // Fluid chrome-blue dissolving orb / liquid column
    c.save();c.translate(0,-115);
    for(let layer=0;layer<3;layer++){
      const rad=(135-layer*28)*flow;
      c.beginPath();
      for(let s=0;s<=64;s++){
        const a=s/64*tau;
        const wob=sin(a*5+t*3.6+layer*1.4)*14+cos(a*3-t*2.4+layer)*10;
        const px=cos(a)*(rad+wob), py=sin(a)*(rad+wob)*1.12;
        if(s===0)c.moveTo(px,py);else c.lineTo(px,py);
      }
      c.closePath();
      const lg=c.createRadialGradient(-35,-45,8,0,0,rad+24);
      lg.addColorStop(0,'rgba(235,253,255,'+(.72-layer*.12)+')');
      lg.addColorStop(.45,'rgba(68,215,255,'+(.45-layer*.08)+')');
      lg.addColorStop(.85,'rgba(18,110,185,'+(.52-layer*.08)+')');
      lg.addColorStop(1,'rgba(175,245,255,'+(.78-layer*.15)+')');
      c.fillStyle=lg;c.fill();
      c.strokeStyle='rgba(220,252,255,'+(.75*flow)+')';c.lineWidth=2.2;c.stroke();
    }
    c.restore();

    // Rising glossy water droplets with white specular highlights
    for(let i=0;i<42;i++){
      const u=(rand(i+9)+t*.32)%1;
      const x=(rand(i+21)-.5)*640+sin(t*2+i)*18;
      const y=380-u*860;
      const r=(4+rand(i+5)*12)*sin(u*PI);
      if(r<.6)continue;
      c.beginPath();c.arc(x,y,r,0,tau);
      c.fillStyle='rgba(95,225,255,.45)';c.fill();
      c.strokeStyle='rgba(220,252,255,.85)';c.lineWidth=1.4;c.stroke();
      c.beginPath();c.arc(x-r*.32,y-r*.32,r*.28,0,tau);
      c.fillStyle='rgba(255,255,255,.92)';c.fill();
    }
    c.restore();
  }

  /* 10. Tsunami Release (kg_tsunami_release): towering deep-indigo ocean wave cresting and crashing with bright white seafoam spray */
  function drawTsunami(c,W,H,t){
    const fade=smooth(t/.4), surge=easeOut((t-.1)/1.25), crash=easeOut((t-.65)/1.0);
    const st=stage(c,W,H,'#0f2d68','#061433','#020612'), hw=st.hw, hh=st.hh;
    radGlow(c,40,-140,20,470,[[0,'rgba(120,210,255,'+(.4*crash)+')'],[.55,'rgba(24,85,195,'+(.26*fade)+')'],[1,'rgba(0,0,0,0)']]);

    // Back ocean swell
    c.beginPath();c.moveTo(-hw,hh);
    for(let s=0;s<=30;s++){
      const p=s/30, x=-hw+p*hw*2;
      const y=210-sin(p*PI)*160*surge+sin(p*6+t*2.4)*18;
      c.lineTo(x,y);
    }
    c.lineTo(hw,hh);c.closePath();
    c.fillStyle='#0b2357';c.fill();

    // Towering curling Tsunami wave (sweeping from left-bottom up and curling over center-right)
    c.save();
    const wx=-hw;
    c.beginPath();
    c.moveTo(wx,hh);
    c.bezierCurveTo(-360,80,-260,-340,65,-290);
    c.bezierCurveTo(235,-265,285,-145,205,-40);
    c.bezierCurveTo(155,-110,60,-155,-35,-120);
    c.bezierCurveTo(-155,-75,-120,160,115,215);
    c.lineTo(hw,270);c.lineTo(hw,hh);
    c.closePath();
    const wg=c.createLinearGradient(-320,-320,240,340);
    wg.addColorStop(0,'#4fc8ff');wg.addColorStop(.32,'#1962bd');wg.addColorStop(.72,'#0c2a6b');wg.addColorStop(1,'#051230');
    c.fillStyle=wg;c.fill();
    c.strokeStyle='rgba(195,245,255,'+(.88*surge)+')';c.lineWidth=4;c.stroke();

    // Inner turquoise curl ribbons
    for(let r=0;r<4;r++){
      c.beginPath();
      c.moveTo(-340+r*35,340-r*30);
      c.bezierCurveTo(-240+r*30,-20+r*20,-150+r*25,-235+r*28,110-r*18,-215+r*32);
      c.strokeStyle='rgba(115,225,255,'+((.55-r*.1)*surge)+')';c.lineWidth=8-r*1.5;c.lineCap='round';c.stroke();
    }
    c.restore();

    // Bright white seafoam crest & crashing spray bursts
    c.save();c.globalCompositeOperation='lighter';
    for(let i=0;i<22;i++){
      const p=i/21;
      const fx=-80+p*320+sin(t*4+i)*12;
      const fy=-285+pow(p,1.6)*245+cos(t*3.5+i)*14;
      const fr=(14+rand(i+3)*24)*crash;
      radGlow(c,fx,fy,0,fr*1.8,[[0,'rgba(255,255,255,'+(.92*crash)+')'],[.55,'rgba(195,245,255,'+(.5*crash)+')'],[1,'rgba(0,0,0,0)']]);
    }
    for(let i=0;i<75;i++){
      const u=(rand(i+11)+t*.5)%1;
      const ang=-.6+rand(i+4)*2.4;
      const rr=u*(180+rand(i+8)*260)*crash;
      const x=150+cos(ang)*rr, y=-130+sin(ang)*rr+u*u*120;
      c.beginPath();c.arc(x,y,2+rand(i+2)*4.5,0,tau);
      c.fillStyle='rgba(235,252,255,'+((1-u)*.9*crash)+')';c.fill();
    }
    c.restore();
    c.restore();
  }

  /* 11. Vitality Release (kg_vitality_release): warm emerald-gold heartbeat pulse, expanding life-force rings & rising light sparks */
  function drawVitality(c,W,H,t){
    const fade=smooth(t/.4), open=easeOut((t-.12)/1.1);
    // Double-beat lub-dub heartbeat envelope
    const cyc=t%1.05;
    const beat=Math.exp(-pow((cyc-.18)/.09,2))+0.65*Math.exp(-pow((cyc-.38)/.08,2));
    stage(c,W,H,'#163b1b','#081c0c','#020804');
    radGlow(c,0,-105,20,460+beat*55,[[0,'rgba(210,255,140,'+((.48+.24*beat)*open)+')'],[.5,'rgba(55,195,95,'+(.24*fade)+')'],[1,'rgba(0,0,0,0)']]);

    // Expanding life-force rings
    c.save();c.globalCompositeOperation='lighter';
    for(let k=0;k<5;k++){
      const u=(t*.48+k*.2)%1;
      const r=45+u*360;
      c.beginPath();c.arc(0,-105,r,0,tau);
      c.strokeStyle=k%2?'rgba(145,255,135,'+((1-u)*.7*open)+')':'rgba(255,230,120,'+((1-u)*.65*open)+')';
      c.lineWidth=5*(1-u)+1;c.stroke();
    }

    // Radiant lotus / life-filament petals pulsing with the heartbeat
    c.save();c.translate(0,-105);c.rotate(t*.25);
    const sc=(1+beat*.12)*open;
    c.scale(sc,sc);
    for(let i=0;i<12;i++){
      c.save();c.rotate(i*(tau/12));
      c.beginPath();
      c.moveTo(0,0);c.quadraticCurveTo(46,-78,0,-168);c.quadraticCurveTo(-46,-78,0,0);
      c.fillStyle=i%2?'rgba(120,255,145,.28)':'rgba(255,228,125,.26)';c.fill();
      c.strokeStyle=i%2?'rgba(180,255,165,.78)':'rgba(255,245,175,.78)';c.lineWidth=2;c.stroke();
      c.restore();
    }
    radGlow(c,0,0,0,78,[[0,'rgba(255,255,230,.95)'],[.5,'rgba(170,255,135,.65)'],[1,'rgba(0,0,0,0)']]);
    c.restore();

    // Rising golden-emerald healing sparks
    for(let i=0;i<70;i++){
      const u=(rand(i+4)+t*.32)%1;
      const x=(rand(i+15)-.5)*700+sin(t*2.2+i)*24;
      const y=460-u*940;
      const r=2.5+rand(i+9)*5;
      radGlow(c,x,y,0,r*3,[[0,i%2?'rgba(255,240,145,'+(sin(u*PI)*.95*fade)+')':'rgba(135,255,155,'+(sin(u*PI)*.9*fade)+')'],[1,'rgba(0,0,0,0)']]);
    }
    c.restore();
    c.restore();
  }

  /* 12. Smoke (kg_smoke): dense curling silver-charcoal smoke plumes & drifting faint ember wisps parting from center */
  function drawSmoke(c,W,H,t){
    const fade=smooth(t/.4), billow=easeOut((t-.1)/1.3), part=easeOut((t-.6)/1.2);
    stage(c,W,H,'#252936','#11131a','#050608');
    radGlow(c,0,-105,15,420,[[0,'rgba(215,225,245,'+(.38*part)+')'],[.55,'rgba(110,120,145,'+(.22*fade)+')'],[1,'rgba(0,0,0,0)']]);

    // Dense curling silver-charcoal smoke plumes parting outward from center
    for(let i=0;i<30;i++){
      const side=i%2?1:-1;
      const a=i*2.399+t*.22*side;
      const spread=(55+rand(i+5)*210)*billow+part*75;
      const x=cos(a)*spread*1.18, y=-105+sin(a)*spread*.88-t*16;
      const rr=(62+rand(i+11)*92)*billow;
      const shade=i%3===0?'205,212,228':(i%2?'135,142,160':'72,78,94');
      radGlow(c,x,y,0,rr,[
        [0,'rgba('+shade+','+(.42*billow)+')'],
        [.55,'rgba('+shade+','+(.18*billow)+')'],
        [1,'rgba(0,0,0,0)']
      ]);
    }

    // Curling silver smoke tendrils spiralling out
    for(let k=0;k<6;k++){
      const u=easeOut((t-.2-k*.08)/1.1);
      if(u<=0)continue;
      c.beginPath();
      for(let s=0;s<=34;s++){
        const p=s/34*u, ang=k*(tau/6)+p*3.2+t*.8;
        const rr=25+p*310;
        const x=cos(ang)*rr, y=-105+sin(ang)*rr*.82;
        if(s===0)c.moveTo(x,y);else c.lineTo(x,y);
      }
      c.strokeStyle='rgba(215,222,240,'+(.38*u)+')';c.lineWidth=18-k*1.5;c.lineCap='round';c.stroke();
    }

    // Faint warm ember wisps drifting through the silver haze
    c.save();c.globalCompositeOperation='lighter';
    for(let i=0;i<36;i++){
      const u=(rand(i+17)+t*.26)%1;
      const x=(rand(i+29)-.5)*660+sin(t*1.8+i)*35;
      const y=420-u*860;
      const r=2+rand(i+3)*3.8;
      radGlow(c,x,y,0,r*3.2,[[0,'rgba(255,195,135,'+(sin(u*PI)*.78*fade)+')'],[.5,'rgba(255,115,65,'+(sin(u*PI)*.38*fade)+')'],[1,'rgba(0,0,0,0)']]);
    }
    c.restore();
    c.restore();
  }

  /* 13. Kurama Vision (kg_kurama_vision): shimmering crimson-violet mirage ripples, fractured illusion glass shards & hallucinatory painted-world glow */
  function drawKuramaVision(c,W,H,t){
    const fade=smooth(t/.4), warp=easeOut((t-.15)/1.1), shatter=easeOut((t-.55)/1.0);
    stage(c,W,H,'#3d0b34','#19051c','#07020a');
    radGlow(c,0,-105,20,470,[[0,'rgba(255,95,165,'+(.46*warp)+')'],[.48,'rgba(150,45,225,'+(.28*fade)+')'],[1,'rgba(0,0,0,0)']]);

    // Shimmering crimson-violet mirage ripples
    c.save();c.translate(0,-105);
    for(let k=0;k<6;k++){
      const u=(t*.45+k/6)%1;
      const r=45+u*350;
      c.beginPath();
      for(let s=0;s<=56;s++){
        const a=s/56*tau;
        const wob=sin(a*6+t*5+k*1.3)*14*warp;
        const px=cos(a)*(r+wob), py=sin(a)*(r+wob)*.84;
        if(s===0)c.moveTo(px,py);else c.lineTo(px,py);
      }
      c.closePath();
      c.strokeStyle=k%2?'rgba(255,85,155,'+((1-u)*.72*warp)+')':'rgba(195,110,255,'+((1-u)*.68*warp)+')';
      c.lineWidth=4*(1-u)+1.2;c.stroke();
    }

    // Hallucinatory painted-world brush-swirl strokes
    for(let b=0;b<5;b++){
      const a0=b*(tau/5)+t*.5;
      c.beginPath();c.arc(0,0,125+b*24,a0,a0+1.55*warp);
      c.strokeStyle=b%2?'rgba(255,190,105,'+(.45*warp)+')':'rgba(255,70,130,'+(.5*warp)+')';
      c.lineWidth=14-b*1.6;c.lineCap='round';c.stroke();
    }

    // Fractured illusion glass shards floating & reflecting alternate hues
    for(let i=0;i<22;i++){
      const a=i*2.399+t*.2*(i%2?1:-1);
      const dist=(75+rand(i+5)*240)*shatter;
      const x=cos(a)*dist*1.12, y=sin(a)*dist*.88;
      const sz=(18+rand(i+11)*32)*shatter;
      c.save();c.translate(x,y);c.rotate(a+t*.6*(i%2?1:-1));
      const pts=[[0,-sz],[sz*.72,-sz*.1],[sz*.25,sz*.85],[-sz*.68,sz*.35]];
      const col=i%3===0?'rgba(255,85,155,.42)':(i%2?'rgba(185,95,255,.38)':'rgba(255,215,120,.36)');
      poly(c,pts,col,'rgba(255,230,245,.88)',1.8);
      c.restore();
    }

    // Hypnotic painted-eye mirage core
    c.beginPath();
    c.moveTo(-105*warp,0);c.quadraticCurveTo(0,-72*warp,105*warp,0);c.quadraticCurveTo(0,72*warp,-105*warp,0);
    c.fillStyle='rgba(255,220,240,'+(.22*warp)+')';c.fill();
    c.strokeStyle='rgba(255,140,195,'+(.9*warp)+')';c.lineWidth=3;c.stroke();
    radGlow(c,0,0,0,46*warp,[[0,'rgba(255,245,210,.95)'],[.45,'rgba(255,65,135,.85)'],[1,'rgba(140,35,215,0)']]);
    c.restore();
    c.restore();
  }

  const SCENES={
    kg_mokuton:        {title:'Wood Release',      sub:'Kekkei Genkai awakened', draw:drawMokuton},
    kg_ice_release:    {title:'Ice Release',       sub:'Kekkei Genkai awakened', draw:drawIce},
    kg_lava_release:   {title:'Lava Release',      sub:'Kekkei Genkai awakened', draw:drawLava},
    kg_boil_release:   {title:'Boil Release',      sub:'Kekkei Genkai awakened', draw:drawBoil},
    kg_sand_release:   {title:'Sand Release',      sub:'Kekkei Genkai awakened', draw:drawSand},
    kg_gold_dust:      {title:'Gold Dust',         sub:'Kekkei Genkai awakened', draw:drawGoldDust},
    kg_magnet_release: {title:'Magnet Release',    sub:'Kekkei Genkai awakened', draw:drawMagnet},
    kg_shikotsumyaku:  {title:'Shikotsumyaku',     sub:'Dead Bone Pulse awakened', draw:drawBone},
    kg_hydrification:  {title:'Hydrification',     sub:'Kekkei Genkai awakened', draw:drawHydrification},
    kg_tsunami_release:{title:'Tsunami Release',   sub:'Kekkei Genkai awakened', draw:drawTsunami},
    kg_vitality_release:{title:'Vitality Release', sub:'Kekkei Genkai awakened', draw:drawVitality},
    kg_smoke:          {title:'Smoke',             sub:'Kekkei Genkai awakened', draw:drawSmoke},
    kg_kurama_vision:  {title:'Kurama Vision',     sub:'Kekkei Genkai awakened', draw:drawKuramaVision}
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
