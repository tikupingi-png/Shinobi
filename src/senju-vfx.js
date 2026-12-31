/* Custom combat animations for the Senju brothers' own moves.
   Kawarama: Volcano Release · Fissure Vent (senju_volcano). Itama: Typhoon Release · Turning Wall (senju_typhoon).
   Both play through the game's existing jutsu cast overlay (EYEFX signature scenes), so the menu switch,
   reduced-motion setting and automatic lives are respected exactly as for every other jutsu animation.
   The brothers own these moves, so the scene also plays when they cast it as the opponent. */
(function(){
  if(typeof signatureKind!=='function'||typeof signatureDraw!=='function'||typeof signatureCast!=='function')return;
  const NAMES={senju_volcano:'Volcano Release · Fissure Vent',senju_typhoon:'Typhoon Release · Turning Wall'};
  const oldKind=signatureKind,oldDraw=signatureDraw,oldCast=signatureCast;
  signatureKind=function(id){return NAMES[id]?id:oldKind(id);};
  // The S-rank-only rule applies ONLY to the new Volcano / Typhoon brother moves.
  // Every jutsu that already had an animation keeps playing exactly as before.
  function brotherIsSRank(id){return brotherRank(id)==='S';}
  function brotherRank(id){
    try{
      const k=id==='senju_volcano'?'char_kawarama_senju':'char_itama_senju';
      const m=window.Growth&&Growth.brother&&Growth.brother(k);
      if(m&&m.tid===id)return m.rank;
    }catch(e){}
    return 'B';
  }
  signatureCast=function(id,playerRank){
    if(NAMES[id]){
      if(playerRank?playerRank!=='S':!brotherIsSRank(id))return;
      if(HEADLESS||window.SL_AUTO)return;
      return EYEFX.play('signature',{signature:id,id:id,jutsu:'',title:NAMES[id]});
    }
    const tech=D.techs[id];
    if(tech&&tech.r==='S'&&oldKind(id)==='guardian'){
      // S-rank Susanoo: drawn as its own signature scene so it carries its own S-rank mark.
      if(HEADLESS||window.SL_AUTO)return;
      return EYEFX.play('signature',{signature:'guardian',id:id,jutsu:'',title:tech.n});
    }
    return oldCast(id);
  };
  signatureDraw=function(c,W,H,o,t){
    if(o.signature==='senju_volcano')drawVolcano(c,W,H,t);
    else if(o.signature==='senju_typhoon')drawTyphoon(c,W,H,t);
    else if(o.signature==='guardian')drawSusanoo(c,W,H,o,t);
    else oldDraw.apply(this,arguments);
    const tech=D.techs[o.id];
    if(NAMES[o.id]||(tech&&tech.r==='S'))drawSRankMark(c,W,H,o.id,t);
  };
  // Opponent casts: the brothers use their move against you.
  const prevDo=doAction;
  doAction=function(c,f,o,act){
    const r=prevDo.apply(this,arguments);
    try{
      if(f&&!f.isP&&typeof act==='string'&&NAMES[act.slice(2)]&&act.indexOf('t:')===0&&f.moves&&f.moves.some(m=>m.id===act&&m.rank==='S'))signatureCast(act.slice(2));
    }catch(e){if(window.SL_DEBUG)throw e;}
    return r;
  };
  try{combatAPI.doAction=doAction;}catch(e){}

  const tau=Math.PI*2,{sin,cos,PI,abs,min,max}=Math;
  const clip=x=>min(1,max(0,x)),ease=x=>1-(1-clip(x))**3,sm=x=>{x=clip(x);return x*x*(3-2*x);};
  const rand=i=>{let v=sin(i*17.918+7.82)*38231;return v-Math.floor(v);};
  function stage(c,W,H,t){
    const s=min(W/800,H/1040);
    c.save();c.setTransform(1,0,0,1,0,0);c.fillStyle='#030308';c.fillRect(0,0,W,H);
    c.translate(W/2,H*.406);c.scale(s,s);c.lineCap='round';c.lineJoin='round';
    c.globalAlpha=clip(t*7)*clip((2.16-t)*3);
    return s;
  }
  function glow(c,x,y,r,col,a){
    if(r<=0||a<=0)return;const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');
    c.save();c.globalAlpha*=clip(a);c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore();
  }
  function poly(c,pts,fill,edge,w){
    c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();
    if(fill){c.fillStyle=fill;c.fill();}if(edge){c.strokeStyle=edge;c.lineWidth=w||1;c.stroke();}
  }

  /* ---------- Volcano Release · Fissure Vent ---------- */
  function drawVolcano(c,W,H,t){
    stage(c,W,H,t);
    const GY=250;                                   // ground line
    const crack=ease((t-.05)/.5);                    // fissure splits open
    const erupt=ease((t-.48)/.42);                   // geyser shoots up
    const settle=sm((t-1.45)/.7);                    // column falls back
    const flash=clip(1-abs(t-.62)*5.5);              // heat flash at the burst
    const shake=t>.5&&t<1.3?sin(t*70)*7*(1-(t-.5)/.8):0;
    c.translate(shake,shake*.5);

    // dark rocky ground
    const ground=c.createLinearGradient(0,GY-10,0,GY+420);
    ground.addColorStop(0,'#1a1110');ground.addColorStop(1,'#070506');
    c.fillStyle=ground;c.fillRect(-600,GY,1200,460);
    c.strokeStyle='rgba(120,80,60,.35)';c.lineWidth=2;c.beginPath();c.moveTo(-600,GY);
    for(let x=-600;x<=600;x+=20)c.lineTo(x,GY+sin(x*.05)*3+rand(x)*3);c.stroke();

    // heat glow under the ground, leaking through the crack
    c.save();c.globalCompositeOperation='lighter';
    glow(c,0,GY,120+260*crack,'rgba(255,90,20,'+(.55*crack)+')',1);
    c.restore();

    // the fissure: a jagged split widening from the centre
    const half=330*crack,open=10+46*crack;
    const lip=(side)=>{const pts=[];for(let i=0;i<=24;i++){const u=i/24,x=(u*2-1)*half;const w=open*(1-abs(u*2-1)**.8)*(.75+.25*rand(i*3+side));pts.push([x,GY+side*w+(rand(i*7+side)-.5)*10*crack]);}return pts;};
    const top=lip(-1),bot=lip(1);
    const magma=c.createLinearGradient(0,GY-open,0,GY+open);
    magma.addColorStop(0,'#ffd36a');magma.addColorStop(.45,'#ff6a14');magma.addColorStop(1,'#b3120c');
    poly(c,top.concat(bot.slice().reverse()),magma,'#3a0c06',3);
    // glowing crack lines running out past the fissure ends
    c.save();c.globalCompositeOperation='lighter';c.lineWidth=3;
    for(const dir of [-1,1])for(let b=0;b<3;b++){
      c.beginPath();let x=dir*half*.9,y=GY;c.moveTo(x,y);
      for(let j=1;j<=6;j++){x+=dir*(18+rand(b*9+j)*26)*crack;y+=(rand(b*13+j*2)-.5)*34+(b-1)*10;c.lineTo(x,y);}
      c.strokeStyle='rgba(255,'+(120+b*30)+',40,'+(.8*crack*(1-settle*.5))+')';c.stroke();
    }
    c.restore();
    // broken rock plates lifted at the lips
    for(let i=0;i<9;i++){
      const x=(i-4)*70*crack+(rand(i)-.5)*20,side=i%2?-1:1,lift=crack*(10+rand(i+4)*22);
      if(!crack)break;
      c.save();c.translate(x,GY+side*open*.9);c.rotate(side*lift*.012*(i%3-1));
      poly(c,[[-34,0],[-20,-14-lift*.4],[14,-18-lift*.5],[36,-2],[22,10],[-18,9]],'#241614','#5a3326',2);
      c.strokeStyle='rgba(255,120,40,'+(.7*crack)+')';c.lineWidth=2;c.beginPath();c.moveTo(-20,-14-lift*.4);c.lineTo(14,-18-lift*.5);c.stroke();
      c.restore();
    }

    // volcanic geyser: layered flame tongues rising from the fissure
    if(erupt>0){
      const hgt=(640*erupt)*(1-.45*settle),wid=70+90*crack;
      c.save();c.globalCompositeOperation='lighter';
      const layers=[['rgba(190,20,10,.55)',1.25,'#ff4a1a'],['rgba(255,90,16,.75)',1,'#ff8a2a'],['rgba(255,170,40,.85)',.7,'#ffc24d'],['rgba(255,240,180,.95)',.38,'#fff6cf']];
      layers.forEach((L,li)=>{
        const w=wid*L[1],hh=hgt*(1-li*.08);
        c.beginPath();c.moveTo(-w,GY+6);
        const N=18;
        for(let i=0;i<=N;i++){const u=i/N,y=GY+6-hh*u,pinch=1-u*.82;const flick=sin(u*9-t*16+li*1.7)*w*.22*u+sin(u*17+t*23+li)*w*.08;c.lineTo(-w*pinch+flick,y);}
        for(let i=N;i>=0;i--){const u=i/N,y=GY+6-hh*u,pinch=1-u*.82;const flick=sin(u*8-t*14+li*2.1)*w*.22*u+sin(u*15-t*21+li)*w*.08;c.lineTo(w*pinch+flick,y);}
        c.closePath();c.fillStyle=L[0];c.fill();
      });
      // bright core at the vent mouth
      glow(c,0,GY-20,160+120*erupt,'rgba(255,220,140,.9)',erupt*(1-settle*.6));
      // smoke and ash rolling off the top
      for(let i=0;i<16;i++){
        const u=rand(i+50),a=t*.6+i;const x=(rand(i+3)-.5)*wid*3.2+sin(a)*30,y=GY-hgt*(.75+u*.35)-settle*40-rand(i+9)*60;
        c.globalCompositeOperation='source-over';
        c.fillStyle='rgba(60,40,36,'+(.28*erupt*(1-settle*.4))+')';c.beginPath();c.arc(x,y,26+rand(i+11)*40,0,tau);c.fill();
      }
      c.restore();
    }

    // hot rock shards thrown up and falling back
    if(t>.5){
      const et=t-.5;
      for(let i=0;i<34;i++){
        const vx=(rand(i+20)-.5)*760,vy=-(520+rand(i+30)*520),g=900;
        const x=vx*et,y=GY-10+vy*et+.5*g*et*et;
        if(y>GY+30)continue;
        const sz=7+rand(i+40)*18,rot=rand(i+60)*tau+et*(rand(i+70)-.5)*14;
        c.save();c.translate(x,y);c.rotate(rot);
        poly(c,[[-sz,-sz*.4],[-sz*.3,-sz],[sz*.8,-sz*.6],[sz,sz*.5],[sz*.1,sz],[-sz*.7,sz*.6]],i%3?'#3a1a12':'#2a1410',i%2?'#ff9a3a':'#ff5a22',2.2);
        c.globalCompositeOperation='lighter';glow(c,0,0,sz*2.2,'rgba(255,110,30,.55)',.8*(1-settle*.5));
        // short motion trail
        c.strokeStyle='rgba(255,150,60,.35)';c.lineWidth=sz*.35;c.beginPath();c.moveTo(0,0);c.lineTo(-vx*.025,-(vy+g*et)*.025);c.stroke();
        c.restore();
      }
    }

    // rising embers
    c.save();c.globalCompositeOperation='lighter';
    for(let i=0;i<90;i++){
      const life=(rand(i+80)+t*.55)%1,start=crack;
      if(!start)break;
      const x=(rand(i+90)-.5)*520*life+sin(t*3+i)*18,y=GY-life*(420+rand(i+100)*380)-20;
      const a=sin(life*PI)*(.9*start)*(1-settle*.3);
      c.fillStyle=i%4?'rgba(255,170,60,'+a+')':'rgba(255,80,30,'+a+')';
      c.beginPath();c.arc(x,y,1.4+rand(i+110)*3.2,0,tau);c.fill();
    }
    c.restore();

    // heat-flash impact
    if(flash>0){
      c.save();c.globalCompositeOperation='lighter';
      glow(c,0,GY-60,520,'rgba(255,236,190,'+flash+')',flash*.95);
      for(let i=0;i<60;i++){
        const a=rand(i+130)*tau,r=60+(1-flash)*420*(.4+rand(i+140)),d=20+rand(i+150)*90;
        c.strokeStyle='rgba(255,200,120,'+(flash*.8)+')';c.lineWidth=1+rand(i)*3;
        c.beginPath();c.moveTo(r*cos(a),GY-40+r*sin(a)*.7);c.lineTo((r+d)*cos(a),GY-40+(r+d)*sin(a)*.7);c.stroke();
      }
      c.restore();
      c.fillStyle='rgba(255,190,120,'+(flash*.28)+')';c.fillRect(-800,-900,1600,1800);
    }
    c.restore();
  }

  /* ---------- Typhoon Release · Turning Wall ---------- */
  function drawTyphoon(c,W,H,t){
    stage(c,W,H,t);
    const spinUp=ease(t/.55);                        // cyclone spins up around the caster
    const surge=ease((t-.7)/.75);                    // wall surges forward (toward the viewer)
    const shock=clip((t-1.25)/.7);                   // gust shockwave
    const fade=1-sm((t-1.8)/.36);
    const grow=1+surge*1.15;                         // forward surge = the funnel grows toward us
    const rot=t*(3.2+surge*4);

    // stormy backdrop streaks
    c.save();c.globalAlpha*=.5*spinUp;
    for(let i=0;i<26;i++){
      const y=-520+i*44+sin(t*2+i)*8,x=((rand(i)*1400+t*(300+rand(i+3)*300))%1500)-750;
      c.strokeStyle=i%3?'rgba(16,140,70,.28)':'rgba(120,230,150,.22)';c.lineWidth=1+rand(i+5)*2;
      c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+90,y-10,x+200,y+4);c.stroke();
    }
    c.restore();

    c.save();c.translate(0,40);c.scale(grow,grow);

    // funnel body: stacked ellipses, wider at the top, twisting
    const top=-470,bot=300,rings=34;
    for(let j=rings;j>=0;j--){
      const u=j/rings,y=top+(bot-top)*u;
      const w=(90+250*(1-u)**1.3)*spinUp*(.92+.08*sin(t*9+j));
      const h=w*.26;
      const off=sin(u*5+rot*.6)*22*(1-u);
      const a=(.10+.22*(1-u))*spinUp*fade;
      c.beginPath();c.ellipse(off,y,w,h,0,0,tau);
      c.fillStyle='rgba('+(8+Math.round(22*(1-u)))+','+(120+Math.round(70*(1-u)))+','+(58+Math.round(36*(1-u)))+','+(Math.min(.62,.16+.5*(1-u*.5))*spinUp*fade)+')';c.fill();
    }
    // solid turning body of the wall
    c.beginPath();
    for(let i=0;i<=40;i++){const u=i/40,y=top+(bot-top)*u,w=(90+250*(1-u)**1.3)*spinUp;const x=w+sin(u*5+rot*.6)*22*(1-u);i?c.lineTo(x,y):c.moveTo(x,y);}
    for(let i=40;i>=0;i--){const u=i/40,y=top+(bot-top)*u,w=(90+250*(1-u)**1.3)*spinUp;c.lineTo(-w+sin(u*5+rot*.6)*22*(1-u),y);}
    c.closePath();
    const body=c.createLinearGradient(-300,0,300,0);
    body.addColorStop(0,'rgba(4,78,36,'+(.75*spinUp*fade)+')');body.addColorStop(.45,'rgba(16,150,72,'+(.6*spinUp*fade)+')');body.addColorStop(.6,'rgba(70,200,110,'+(.55*spinUp*fade)+')');body.addColorStop(1,'rgba(3,64,30,'+(.78*spinUp*fade)+')');
    c.fillStyle=body;c.fill();
    // spiral bands winding around the funnel
    c.save();c.globalCompositeOperation='lighter';
    for(let b=0;b<7;b++){
      c.beginPath();
      for(let i=0;i<=70;i++){
        const u=i/70,y=top+(bot-top)*u,w=(90+250*(1-u)**1.3)*spinUp;
        const a=rot+b*tau/7+u*9;
        const x=cos(a)*w+sin(u*5+rot*.6)*22*(1-u),yy=y+sin(a)*w*.26;
        i?c.lineTo(x,yy):c.moveTo(x,yy);
      }
      c.strokeStyle=b%2?'rgba(214,255,226,'+(.95*spinUp*fade)+')':'rgba(20,190,90,'+(.9*spinUp*fade)+')';
      c.lineWidth=b%2?6:10;c.stroke();
    }
    // front-facing bright edges of the wall
    for(const side of [-1,1]){
      c.beginPath();
      for(let i=0;i<=40;i++){const u=i/40,y=top+(bot-top)*u,w=(90+250*(1-u)**1.3)*spinUp;i?c.lineTo(side*w+sin(u*5+rot*.6)*22*(1-u),y):c.moveTo(side*w,y);}
      c.strokeStyle='rgba(220,255,228,'+(.55*spinUp*fade)+')';c.lineWidth=3;c.stroke();
    }
    c.restore();

    // razor wind-sheer rings slicing around the wall
    c.save();c.globalCompositeOperation='lighter';
    for(let r=0;r<6;r++){
      const u=((r/6)+t*.55)%1,y=bot-(bot-top)*u,w=(90+250*(1-u)**1.3)*spinUp*1.12;
      const a0=rot*1.4+r*1.3;
      c.beginPath();c.ellipse(0,y,w,w*.27,0,a0,a0+PI*1.25);
      c.strokeStyle='rgba(232,255,238,'+(.85*spinUp*fade*(1-u*.4))+')';c.lineWidth=2+3*(1-u);c.stroke();
      c.beginPath();c.ellipse(0,y+6,w*1.04,w*.28,0,a0+PI,a0+PI*1.9);
      c.strokeStyle='rgba(60,230,130,'+(.6*spinUp*fade)+')';c.lineWidth=1.6;c.stroke();
    }
    c.restore();

    // spiraling spray and debris arcs flung outward
    for(let i=0;i<70;i++){
      const u=(rand(i+11)+t*.7)%1,a=i*2.399+rot*1.2+u*3;
      const rr=(120+u*330)*spinUp,x=cos(a)*rr,y=180-u*520+sin(a)*rr*.25;
      c.save();c.translate(x,y);c.rotate(a+PI/2);
      if(i%5===0){ // debris: leaves and grit
        poly(c,[[-9,0],[-2,-4],[9,-1],[3,4]],'rgba(70,150,60,'+(.8*spinUp*fade*(1-u*.5))+')');
      }else{ // spray streaks
        c.strokeStyle=(i%2?'rgba(214,255,224,':'rgba(70,225,130,')+(.75*spinUp*fade*(1-u*.6))+')';
        c.lineWidth=1.5+rand(i+21)*2.5;c.beginPath();c.moveTo(-14-rand(i)*16,0);c.quadraticCurveTo(0,-4,16+rand(i+2)*14,0);c.stroke();
      }
      c.restore();
    }
    // spray at the base, kicked up as it spins
    c.save();c.globalCompositeOperation='lighter';
    for(let i=0;i<40;i++){
      const a=i*tau/40+rot*.8,rr=(150+rand(i+31)*120)*spinUp;
      c.fillStyle='rgba(210,255,222,'+(.5*spinUp*fade)+')';c.beginPath();c.arc(cos(a)*rr,bot-10+sin(a)*rr*.22-rand(i+41)*40*spinUp,2+rand(i+51)*4,0,tau);c.fill();
    }
    glow(c,0,40,260,'rgba(60,220,120,.38)',spinUp*fade);
    c.restore();
    c.restore();

    // clean gust shockwave as the wall surges forward
    if(shock>0){
      const p=ease(shock);
      c.save();c.globalCompositeOperation='lighter';
      for(let k=0;k<3;k++){
        const r=80+p*(520+k*90)-k*60;if(r<=0)continue;
        c.beginPath();c.ellipse(0,60,r,r*.62,0,0,tau);
        c.strokeStyle='rgba(220,255,230,'+((1-p)*.8/(k+1))+')';c.lineWidth=10-k*3-p*5;c.stroke();
      }
      for(let i=0;i<48;i++){
        const a=rand(i+61)*tau,r=120+p*560,d=30+rand(i+71)*120*(1-p);
        c.strokeStyle='rgba(150,245,180,'+((1-p)*.7)+')';c.lineWidth=1.5+rand(i)*2;
        c.beginPath();c.moveTo(r*cos(a),60+r*sin(a)*.62);c.lineTo((r+d)*cos(a),60+(r+d)*sin(a)*.62);c.stroke();
      }
      c.restore();
      c.fillStyle='rgba(190,255,210,'+(clip(1-abs(shock-.08)*6)*.18)+')';c.fillRect(-800,-900,1600,1800);
    }
    // keep the move name readable over the bright wall
    c.save();c.setTransform(1,0,0,1,0,0);
    const cg=c.createLinearGradient(0,H*.56,0,H*.80);
    cg.addColorStop(0,'rgba(3,3,8,0)');cg.addColorStop(.35,'rgba(3,3,8,.62)');cg.addColorStop(.7,'rgba(3,3,8,.62)');cg.addColorStop(1,'rgba(3,3,8,0)');
    c.fillStyle=cg;c.fillRect(0,H*.56,W,H*.24);c.restore();
    c.restore();
  }

  /* ---------- Every S-rank jutsu carries its own mark ----------
     A deterministic signature built from the jutsu id: its own colours, crest shape,
     ring pattern, orbiting shapes and particle style, laid over the base scene.
     Two different S-rank jutsu never get the same combination. */
  function hashId(id){let h=2166136261;for(let i=0;i<id.length;i++){h^=id.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
  function markSpec(id){
    const h=hashId(id);
    return {key:'srank:'+id,hue:h%360,hue2:(h%360+40+((h>>>9)%140))%360,sides:3+((h>>>3)%7),rings:1+((h>>>6)%4),
      orbit:3+((h>>>8)%7),motif:(h>>>11)%8,particle:(h>>>14)%5,spin:(h&1)?1:-1,tilt:((h>>>16)%60-30)*PI/180,
      band:((h>>>18)%3),spokes:5+((h>>>20)%10),seed:h%9973};
  }
  function crestPath(c,sides,r,rot){
    c.beginPath();
    for(let i=0;i<sides*2;i++){
      const rr=i%2?r*.55:r,a=rot+i*PI/sides;
      i?c.lineTo(cos(a)*rr,sin(a)*rr):c.moveTo(cos(a)*rr,sin(a)*rr);
    }
    c.closePath();
  }
  function drawSRankMark(c,W,H,id,t){
    const m=markSpec(id),s=min(W/800,H/1040);
    const appear=ease((t-.25)/.6),out=clip((2.16-t)*3);
    if(appear<=0||out<=0)return;
    const col=(hh,l,a)=>'hsla('+hh+',92%,'+l+'%,'+clip(a)+')';
    c.save();c.setTransform(1,0,0,1,0,0);c.translate(W/2,H*.406);c.scale(s,s);
    c.globalAlpha=appear*out;c.lineCap='round';c.lineJoin='round';
    c.globalCompositeOperation='lighter';
    // colour wash unique to this jutsu, strongest toward the edges
    const wash=c.createRadialGradient(0,0,180,0,0,760);
    wash.addColorStop(0,col(m.hue,55,0));wash.addColorStop(1,col(m.hue,50,.28));
    c.fillStyle=wash;c.fillRect(-900,-1100,1800,2200);
    // crest seal behind the action
    c.save();c.rotate(m.tilt+m.spin*t*.25);
    for(let r=0;r<m.rings;r++){
      const rr=300+r*46;
      c.beginPath();c.arc(0,0,rr,0,tau);c.strokeStyle=col(r%2?m.hue2:m.hue,70,.42);c.lineWidth=r%2?2:4;c.stroke();
      const n=m.spokes*(r+1);
      for(let i=0;i<n;i++){
        const a=i*tau/n;
        c.beginPath();c.moveTo(cos(a)*rr,sin(a)*rr);c.lineTo(cos(a)*(rr+(i%3?10:24)),sin(a)*(rr+(i%3?10:24)));
        c.strokeStyle=col(m.hue2,78,.5);c.lineWidth=i%3?1.5:3;c.stroke();
      }
    }
    if(m.band){
      c.setLineDash(m.band===1?[26,18]:[8,14,30,14]);
      c.beginPath();c.arc(0,0,300+m.rings*46+22,-t*m.spin,tau-t*m.spin);c.strokeStyle=col(m.hue,82,.55);c.lineWidth=5;c.stroke();
      c.setLineDash([]);
    }
    c.restore();
    // orbiting crest shapes
    for(let i=0;i<m.orbit;i++){
      const a=m.spin*t*(.6+m.motif*.08)+i*tau/m.orbit;
      const rr=250+40*sin(t*2+i)+m.motif*9;
      c.save();c.translate(cos(a)*rr,sin(a)*rr*.82);c.rotate(a*2+t);
      const size=26+(m.seed+i*7)%22;
      switch(m.motif){
        case 0: crestPath(c,m.sides,size,0);c.fillStyle=col(m.hue,62,.55);c.fill();c.strokeStyle=col(m.hue2,88,.9);c.lineWidth=2.5;c.stroke();break;
        case 1: c.beginPath();c.arc(0,0,size*.7,0,tau);c.strokeStyle=col(m.hue,75,.85);c.lineWidth=4;c.stroke();c.beginPath();c.arc(0,0,size*.3,0,tau);c.fillStyle=col(m.hue2,85,.8);c.fill();break;
        case 2: c.beginPath();for(let k=0;k<4;k++){c.moveTo(0,0);c.quadraticCurveTo(size*.5,-size*.4,0,-size);c.rotate(PI/2);}c.strokeStyle=col(m.hue2,80,.85);c.lineWidth=3;c.stroke();break;
        case 3: c.fillStyle=col(m.hue,66,.7);c.fillRect(-size*.7,-size*.18,size*1.4,size*.36);c.fillStyle=col(m.hue2,88,.8);c.fillRect(-size*.18,-size*.7,size*.36,size*1.4);break;
        case 4: c.beginPath();c.moveTo(-size,0);c.quadraticCurveTo(0,-size*.9,size,0);c.quadraticCurveTo(0,size*.35,-size,0);c.fillStyle=col(m.hue,70,.6);c.fill();c.strokeStyle=col(m.hue2,90,.8);c.lineWidth=2;c.stroke();break;
        case 5: for(let k=0;k<m.sides;k++){c.rotate(tau/m.sides);c.beginPath();c.moveTo(0,0);c.lineTo(size,0);c.strokeStyle=col(m.hue,78,.8);c.lineWidth=3;c.stroke();c.beginPath();c.arc(size,0,4,0,tau);c.fillStyle=col(m.hue2,90,.9);c.fill();}break;
        case 6: c.beginPath();c.moveTo(0,-size);c.lineTo(size*.8,size*.6);c.lineTo(-size*.8,size*.6);c.closePath();c.strokeStyle=col(m.hue2,84,.9);c.lineWidth=3;c.stroke();c.beginPath();c.moveTo(0,size);c.lineTo(size*.8,-size*.6);c.lineTo(-size*.8,-size*.6);c.closePath();c.strokeStyle=col(m.hue,72,.8);c.lineWidth=3;c.stroke();break;
        default: c.beginPath();c.ellipse(0,0,size,size*.35,0,0,tau);c.strokeStyle=col(m.hue,80,.85);c.lineWidth=3;c.stroke();c.beginPath();c.ellipse(0,0,size*.35,size,0,0,tau);c.strokeStyle=col(m.hue2,86,.7);c.lineWidth=2;c.stroke();
      }
      c.restore();
    }
    // particle style unique to this jutsu
    for(let i=0;i<70;i++){
      const u=(rand(m.seed+i)+t*(.25+m.particle*.08))%1;
      const a=i*2.399+m.spin*t*.5,rr=120+u*560;
      const x=cos(a)*rr,y=sin(a)*rr*.9+(m.particle===2?(u-.5)*300:0);
      const al=sin(u*PI)*.8;
      c.fillStyle=col(i%2?m.hue:m.hue2,80,al);c.strokeStyle=c.fillStyle;
      const z=2+rand(m.seed+i+3)*5;
      if(m.particle===0){c.beginPath();c.arc(x,y,z,0,tau);c.fill();}
      else if(m.particle===1){c.save();c.translate(x,y);c.rotate(a);c.fillRect(-z*2,-z*.35,z*4,z*.7);c.restore();}
      else if(m.particle===2){c.beginPath();c.moveTo(x,y-z*1.6);c.lineTo(x+z,y+z);c.lineTo(x-z,y+z);c.closePath();c.fill();}
      else if(m.particle===3){c.lineWidth=2;c.strokeRect(x-z,y-z,z*2,z*2);}
      else {c.lineWidth=2;c.beginPath();c.moveTo(x-z,y);c.lineTo(x+z,y);c.moveTo(x,y-z);c.lineTo(x,y+z);c.stroke();}
    }
    c.restore();
  }

  /* S-rank Susanoo casts: a ribcage / armoured guardian silhouette, then the jutsu's own mark. */
  function drawSusanoo(c,W,H,o,t){
    stage(c,W,H,t);
    const id=o.id,perfect=/perfect/.test(id),skel=/skeletal/.test(id),blade=/totsuka/.test(id);
    const rise=ease(t/.8),hue=perfect?275:blade?200:skel?262:255;
    c.save();c.translate(0,260*(1-rise));c.globalAlpha*=rise;
    const col=(l,a)=>'hsla('+hue+',90%,'+l+'%,'+a+')';
    glow(c,0,-80,520,col(55,.6),rise*.8);
    // torso ribs
    c.lineWidth=10;c.strokeStyle=col(70,.85);
    for(let i=0;i<6;i++){
      const y=-260+i*70,w=230-i*18;
      c.beginPath();c.moveTo(-w,y);c.quadraticCurveTo(0,y+60,w,y);c.stroke();
    }
    c.beginPath();c.moveTo(0,-330);c.lineTo(0,150);c.lineWidth=16;c.stroke();
    // skull
    c.beginPath();c.ellipse(0,-400,110,90,0,0,tau);c.fillStyle=col(45,.75);c.fill();c.strokeStyle=col(80,.9);c.lineWidth=5;c.stroke();
    for(const sx of [-42,42]){c.beginPath();c.ellipse(sx,-405,26,18,0,0,tau);c.fillStyle='#05030c';c.fill();glow(c,sx,-405,40,col(80,.9),.9);}
    if(!skel){
      // armour plates
      c.fillStyle=col(40,.45);c.strokeStyle=col(78,.8);c.lineWidth=4;
      poly(c,[[-300,-300],[-180,-360],[-150,-120],[-290,-80]],col(38,.55),col(80,.8),4);
      poly(c,[[300,-300],[180,-360],[150,-120],[290,-80]],col(38,.55),col(80,.8),4);
    }
    if(perfect||blade){
      poly(c,[[-330,-340],[-420,-520],[-250,-400]],col(50,.6),col(85,.9),3);
      poly(c,[[330,-340],[420,-520],[250,-400]],col(50,.6),col(85,.9),3);
    }
    if(blade){
      c.save();c.rotate(-.5+sin(t*2)*.05);c.translate(300,-120);
      poly(c,[[-14,260],[14,260],[10,-420],[0,-470],[-10,-420]],'#e8f6ff',col(80,.9),3);
      c.restore();
    }
    c.restore();
    c.restore();
  }

  /* ---------- Kekkei Genkai awakening scenes ----------
     Full-screen, same framing and timing as the existing bloodline awakening scenes (about 3.5 s, tap to skip). */
  const AWAKEN={
    senju_volcano:{title:'Volcano Release',sub:'Kekkei Genkai awakened'},
    senju_typhoon:{title:'Typhoon Release',sub:'Kekkei Genkai awakened'},
    kg_volcano_release:{title:'Volcano Release',sub:'Kekkei Genkai awakened'},
    kg_typhoon_release:{title:'Typhoon Release',sub:'Kekkei Genkai awakened'}
  };
  function awakenKey(id){
    if(typeof id!=='string')return '';
    if(/volcano/.test(id))return 'volcano';
    if(/typhoon/.test(id)&&!/storm|scorch/.test(id))return 'typhoon';
    return '';
  }
  let awakenBox=null;
  function playAwakening(id){
    const key=awakenKey(id);
    if(!key||HEADLESS||window.SL_AUTO)return false;
    try{if(localStorage.getItem('shindaiEyeFx')==='off')return false;}catch(e){}
    const reduced=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(awakenBox)awakenBox.remove();
    const box=document.createElement('div');awakenBox=box;
    box.id='senju-awaken';box.setAttribute('role','img');
    const info=key==='volcano'?AWAKEN.senju_volcano:AWAKEN.senju_typhoon;
    box.setAttribute('aria-label',info.title+' awakened');
    box.style.cssText='position:fixed;inset:0;z-index:96;background:#030308;cursor:pointer;transition:opacity .3s';
    const cv=document.createElement('canvas');cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block';
    const cap=document.createElement('div');
    cap.style.cssText='position:absolute;left:16px;right:16px;top:66%;text-align:center;color:#fff;opacity:0;transition:opacity .5s;pointer-events:none';
    cap.innerHTML='<b style="display:block;font-size:32px;line-height:1.15;text-shadow:0 0 18px #000,0 2px 6px #000">'+info.title+'</b><span style="display:block;margin-top:6px;font-size:18px;opacity:.8">'+info.sub+'</span>';
    const skip=document.createElement('button');skip.textContent='Skip  ›';
    skip.style.cssText='position:absolute;right:12px;top:max(10px,env(safe-area-inset-top));padding:12px 18px;font:15px system-ui;color:#eee;background:#1119;border:1px solid #fff4;border-radius:26px';
    box.append(cv,cap,skip);document.body.appendChild(box);
    setTimeout(()=>{cap.style.opacity='1';},reduced?100:1500);
    const dpr=min(2,window.devicePixelRatio||1);
    let raf=0,t0=0,done=false;
    const stop=()=>{if(done)return;done=true;cancelAnimationFrame(raf);box.style.opacity='0';setTimeout(()=>{box.remove();if(awakenBox===box)awakenBox=null;},300);};
    box.onclick=stop;
    const frame=n=>{if(done)return;if(!t0)t0=n;const t=(n-t0)/1000;
      const w=Math.round(box.clientWidth*dpr),h=Math.round(box.clientHeight*dpr);
      if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}
      const x=cv.getContext('2d');
      try{(key==='volcano'?drawVolcanoAwaken:drawTyphoonAwaken)(x,w,h,reduced?2.2:t);}catch(e){if(window.SL_DEBUG)console.error(e);return stop();}
      if(t<(reduced?1.8:3.5))raf=requestAnimationFrame(frame);else stop();};
    raf=requestAnimationFrame(frame);
    return true;
  }
  function awakenStage(c,W,H){
    const s=min(W/800,H/1040);
    c.setTransform(1,0,0,1,0,0);c.fillStyle='#030308';c.fillRect(0,0,W,H);
    c.translate(W/2,H*.44);c.scale(s,s);c.lineCap='round';c.lineJoin='round';
  }
  function drawVolcanoAwaken(c,W,H,t){
    awakenStage(c,W,H);
    const crack=ease(t/.9),surge=ease((t-.9)/.8),flash=clip(1-abs(t-1.05)*3.2),fade=1-sm((t-3.1)/.4);
    c.globalAlpha=clip(t*4)*fade;
    // dark volcanic ground
    const g=c.createLinearGradient(0,40,0,620);g.addColorStop(0,'#1c100d');g.addColorStop(1,'#060404');
    c.fillStyle=g;c.beginPath();c.moveTo(-700,120);
    for(let x=-700;x<=700;x+=25)c.lineTo(x,120-abs(x)*.08+sin(x*.02)*30+ (x>-160&&x<160?-60*(1-abs(x)/160):0));
    c.lineTo(700,700);c.lineTo(-700,700);c.closePath();c.fill();
    // glowing cracks spreading across the earth
    c.save();c.globalCompositeOperation='lighter';
    glow(c,0,60,200+380*crack,'rgba(255,90,20,'+(.55*crack)+')',1);
    for(let b=0;b<11;b++){
      const a=-PI+b*PI/10+(rand(b)-.5)*.2;let x=0,y=70;
      c.beginPath();c.moveTo(x,y);
      const segs=Math.floor(12*crack);
      for(let j=1;j<=segs;j++){x+=cos(a)*(30+rand(b*7+j)*30)+(rand(b+j)-.5)*30;y+=sin(a)*(18+rand(b*3+j)*22)+(rand(b*5+j)-.5)*20+14;c.lineTo(x,y);}
      c.strokeStyle='rgba(255,'+(90+b*10)+',30,'+(.9*crack)+')';c.lineWidth=2+4*crack*(1-b%3*.2);c.stroke();
      c.strokeStyle='rgba(255,220,140,'+(.7*crack)+')';c.lineWidth=1.5;c.stroke();
    }
    c.restore();
    // magma surge from the crater
    if(surge>0){
      const hgt=620*surge;
      c.save();c.globalCompositeOperation='lighter';
      [[1.2,'rgba(190,25,10,.55)'],[.85,'rgba(255,100,20,.75)'],[.5,'rgba(255,190,60,.85)'],[.24,'rgba(255,245,200,.95)']].forEach((L,li)=>{
        const w=150*L[0];
        c.beginPath();c.moveTo(-w,80);
        for(let i=0;i<=20;i++){const u=i/20;c.lineTo(-w*(1-u*.8)+sin(u*8-t*9+li)*w*.2*u,80-hgt*u*(1-li*.06));}
        for(let i=20;i>=0;i--){const u=i/20;c.lineTo(w*(1-u*.8)+sin(u*7-t*8+li*2)*w*.2*u,80-hgt*u*(1-li*.06));}
        c.closePath();c.fillStyle=L[1];c.fill();
      });
      glow(c,0,40,260,'rgba(255,210,120,.9)',surge);
      c.restore();
      // lava bombs
      const et=t-.9;
      for(let i=0;i<30;i++){
        const vx=(rand(i+5)-.5)*700,vy=-(480+rand(i+15)*420),x=vx*et,y=60+vy*et+450*et*et;
        if(y>300)continue;
        const sz=6+rand(i+25)*14;
        c.save();c.translate(x,y);c.rotate(et*3+i);
        poly(c,[[-sz,-sz*.4],[-sz*.3,-sz],[sz*.8,-sz*.6],[sz,sz*.5],[0,sz],[-sz*.7,sz*.5]],'#3a1a12',i%2?'#ff9a3a':'#ff5a22',2);
        c.restore();
      }
    }
    // rising embers
    c.save();c.globalCompositeOperation='lighter';
    for(let i=0;i<110;i++){
      const u=(rand(i+80)+t*.3)%1;const x=(rand(i+90)-.5)*760+sin(t*2+i)*20,y=300-u*1000;
      c.fillStyle=i%3?'rgba(255,160,50,'+(sin(u*PI)*.9*crack)+')':'rgba(255,80,30,'+(sin(u*PI)*.9*crack)+')';
      c.beginPath();c.arc(x,y,1.5+rand(i+100)*3.5,0,tau);c.fill();
    }
    if(flash>0){glow(c,0,0,700,'rgba(255,230,180,'+flash+')',flash*.9);c.fillStyle='rgba(255,180,110,'+(flash*.25)+')';c.fillRect(-900,-1100,1800,2200);}
    c.restore();
  }
  function drawTyphoonAwaken(c,W,H,t){
    awakenStage(c,W,H);
    const wake=ease(t/.8),spin=ease((t-.6)/1.0),rings=clip((t-1.2)/1.2),fade=1-sm((t-3.1)/.4);
    c.globalAlpha=clip(t*4)*fade;
    const rot=t*3.4;
    // emerald cyclone rising
    c.save();c.translate(0,60);
    const top=-560,bot=330;
    c.beginPath();
    for(let i=0;i<=40;i++){const u=i/40,y=top+(bot-top)*u,w=(70+300*(1-u)**1.25)*spin;i?c.lineTo(w,y):c.moveTo(w,y);}
    for(let i=40;i>=0;i--){const u=i/40,y=top+(bot-top)*u,w=(70+300*(1-u)**1.25)*spin;c.lineTo(-w,y);}
    c.closePath();
    const body=c.createLinearGradient(-320,0,320,0);
    body.addColorStop(0,'rgba(12,110,55,'+(.8*spin)+')');body.addColorStop(.5,'rgba(90,220,130,'+(.62*spin)+')');body.addColorStop(1,'rgba(10,95,48,'+(.82*spin)+')');
    c.fillStyle=body;c.fill();
    c.save();c.globalCompositeOperation='lighter';
    for(let b=0;b<8;b++){
      c.beginPath();
      for(let i=0;i<=70;i++){const u=i/70,y=top+(bot-top)*u,w=(70+300*(1-u)**1.25)*spin;const a=rot+b*tau/8+u*10;i?c.lineTo(cos(a)*w,y+sin(a)*w*.25):c.moveTo(cos(a)*w,y+sin(a)*w*.25);}
      c.strokeStyle=b%2?'rgba(230,255,236,'+(.95*spin)+')':'rgba(50,225,120,'+(.9*spin)+')';c.lineWidth=b%2?6:10;c.stroke();
    }
    c.restore();
    c.restore();
    // awakening eye of the storm: a green cyclone eye opening in the centre
    c.save();c.translate(0,-40);
    const open=wake;
    glow(c,0,0,260,'rgba(70,240,140,.55)',open);
    c.save();c.scale(1,.18+.82*open);
    c.beginPath();c.ellipse(0,0,190,120,0,0,tau);c.fillStyle='#04140a';c.fill();c.lineWidth=6;c.strokeStyle='rgba(190,255,210,'+(.9*open)+')';c.stroke();
    c.save();c.beginPath();c.ellipse(0,0,186,116,0,0,tau);c.clip();
    c.rotate(rot*.8);
    for(let arm=0;arm<3;arm++){
      c.rotate(tau/3);c.beginPath();
      for(let i=0;i<=40;i++){const u=i/40,a=u*5.5,r=14+u*170;i?c.lineTo(cos(a)*r,sin(a)*r*.66):c.moveTo(cos(a)*r,sin(a)*r*.66);}
      c.strokeStyle='rgba(120,255,160,'+(.9*open)+')';c.lineWidth=7;c.stroke();
    }
    c.restore();
    c.beginPath();c.ellipse(0,0,34,26,0,0,tau);c.fillStyle='rgba(225,255,232,'+open+')';c.fill();
    c.restore();
    c.restore();
    // wind rings racing outward
    c.save();c.globalCompositeOperation='lighter';
    for(let k=0;k<4;k++){
      const u=(rings+k*.25)%1;if(rings<=0)break;
      const r=120+u*620;
      c.beginPath();c.ellipse(0,40,r,r*.5,0,0,tau);c.strokeStyle='rgba(200,255,215,'+((1-u)*.75)+')';c.lineWidth=8*(1-u)+1;c.stroke();
    }
    // spiralling leaves and gusts
    for(let i=0;i<80;i++){
      const u=(rand(i+11)+t*.45)%1,a=i*2.399+rot+u*4,rr=(140+u*420)*spin;
      const x=cos(a)*rr,y=220-u*820+sin(a)*rr*.22;
      c.save();c.translate(x,y);c.rotate(a+t*3);
      if(i%4===0)poly(c,[[-12,0],[-3,-6],[12,-1],[4,6]],'rgba(90,190,70,'+(.85*spin*(1-u*.4))+')');
      else{c.strokeStyle=(i%2?'rgba(220,255,228,':'rgba(80,230,135,')+(.8*spin*(1-u*.5))+')';c.lineWidth=2+rand(i)*2;c.beginPath();c.moveTo(-18,0);c.quadraticCurveTo(0,-5,20,0);c.stroke();}
      c.restore();
    }
    c.restore();
  }
  // Play when the player awakens one of these bloodlines.
  const prevAwaken=awaken;
  awaken=function(id){
    let had=false;try{had=hasKG(id);}catch(e){}
    const r=prevAwaken.apply(this,arguments);
    try{if(r&&!had&&awakenKey(id))playAwakening(id);}catch(e){if(window.SL_DEBUG)throw e;}
    return r;
  };

  // Read-only hooks for the smoke test.
  window.SL_SRANK_VFX={
    isSRank:id=>NAMES[id]?brotherIsSRank(id):(!!D.techs[id]&&D.techs[id].r==='S'),
    brotherIsSRank:brotherIsSRank,
    kind:id=>signatureKind(id),
    animKey:function(id){
      if(NAMES[id])return brotherIsSRank(id)?'srank:'+id:'';
      const tech=D.techs[id];
      if(!tech||tech.r!=='S')return '';
      return markSpec(id).key;
    },
    mark:markSpec,
    awakenKey:awakenKey,
    playAwakening:playAwakening,
    drawAwaken:{volcano:drawVolcanoAwaken,typhoon:drawTyphoonAwaken}
  };
})();
