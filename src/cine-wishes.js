// The four wishes. Positions are functions of scene time, including on an impact-only cast.
(function(){
  const {sin,cos,PI,exp,pow,abs,sqrt}=Math,T=2*PI;
  const {clip,S,ease,frac,paint,path,veil}=CineBrush;
  const pulse=(t,at,width)=>exp(-(((t-at)/width)**2));
  function sparks(c,a,t,x,y,col){
    const R=a.rand,{line}=CineInk(c,a);
    for(let i=0;i<120*a.quality;i++){
      const d=t-R(i+12)*.15;
      if(d<0||d>1.3)continue;
      const th=R(i)*T,r=105+R(i+68)*780,v=r*cos(th),w=r*sin(th)-240;
      const X=x+d*v,Y=y+d*w+390*d*d;
      line([X,Y,X+.026*v,Y+.026*(w+780*d)],i%4?col:'#fff8e4',.8+R(i+43)*3);
    }
  }
  function cut(c,a,t,x,y,theta,col){
    if(t<0||t>.76)return;
    const {oval}=CineInk(c,a);
    c.save();c.translate(x,y);c.rotate(theta);c.globalAlpha*=1-S((t-.1)/.66);
    const reach=1050*ease(t/.26);
    oval(0,0,reach,.07,col,.9);
    c.translate(-490,0);
    path(c,'M0 64 Q'+reach*.49+' -48 '+reach+' 2 Q'+reach*.43+' -9 0 64','#fff9de',col,2);
    c.restore();
  }

  // A falling droplet cracks the curved shell. The ember left inside detonates again.
  CineScenes.tear=(c,t,a)=>{
    const {glow,oval,dot,ring,line,fill}=CineInk(c,a),R=a.rand;
    const hit=2.58,d=t-hit,y=-332+367*pow(clip((t-.41)/2.17),3),burst=t-3.55;
    c.save();c.translate(0,35);c.scale(1,.38);c.rotate(.06*t);
    const fade=1-S(d/1.26);
    c.globalAlpha=fade*S(t/.62);
    for(const r of [224,237,327,331])ring(0,0,r,'#adfaff',2.4);
    for(let j=0;j<20;j++){
      c.rotate(T/20);
      for(let k=0;k<6;k++){line([0,317,0,k?307:292],'#ffffffb9',2);c.rotate(T/120);}
      c.rotate(-T/20);
      line([-15,265,0,244,16,265,0,285,-15,265],'#cff6ff',3);
      if(j%2===0)dot(0,265,5,'#fffada');
    }
    c.restore();
    for(let i=0;i<34;i++){
      const th=i*T/34,next=(i+1)*T/34,r=356+R(i+16)*28;
      const v=Math.max(d-.14*R(i),0),q=49+R(i+11)*85;
      c.save();c.translate(cos(th)*v*480,35+sin(th)*v*350+v*v*500-v*242);
      c.scale(1,.38);c.rotate(v*(R(i+9)-.5)*2);c.globalAlpha=.72*S(t/.54)*(1-S(v/1.22));
      const p=[0,0,q*cos(th+.2),q*sin(th+.2),r*cos(th),r*sin(th),r*cos(next),r*sin(next),q*cos(next+.2),q*sin(next),0,0];
      fill(p,paint(c.createLinearGradient(0,0,r*cos(th),r*sin(th)),'#d7faff','#69acda51','#7babee33','#82faff99'));
      line(p,d>0?'#d8fcff':'#83dfff80',d>0?3:1.5);c.restore();
    }
    if(d<0){
      const size=S(t/.62)*(.92+.054*sin(t*8));
      c.save();c.translate(0,y);c.scale(size,size);
      glow(0,-12,162,'#ff1544',.78);
      for(let i=0;i<43*a.quality;i++){
        const w=frac(R(i)+t*.65);dot(sin(i+w*4)*39*w,-w*365,4*(1-w),'#ffbd79');
      }
      path(c,'M0 -155 C8 -88 59 -44 47 5 C29 67 -43 53 -49 1 C-54 -38 -15 -73 0 -155Z',
        paint(c.createRadialGradient(-12,10,1,1,-7,68),'#fff8cd','#ff8123','#b30227','#3e001f'),'#ffb46f',3);
      path(c,'M-5 -81 Q-40 -32 -37 -5 Q-22 -35 -5 -81','#ffead9');
      c.restore();
    }else{
      const k=pulse(t,hit,.17)+pulse(t,3.55,.29);
      glow(0,35,147+392*k,'#ff3230',1);oval(0,35,695,.085,'#ffaa44',k);
      for(const dt of [d,burst]){
        if(dt<0)continue;
        c.save();c.translate(0,35);c.scale(1,.48);c.globalAlpha=1-S(dt/1.04);
        for(let i=0;i<4;i++)ring(0,0,ease(dt)*(567-i*41),'#fff0bd',5-i);c.restore();
        sparks(c,a,dt,0,35,'#ff6c45');
      }
      const rad=23+100*k+10*sin(t*15);
      for(let i=0;i<16;i++){
        c.save();c.translate(0,35);c.rotate(i*2.39+t*1.6);c.scale(rad/80,rad/80);
        path(c,'M-15 0 Q-88 -77 50 -148 Q-18 -81 18 2','#ff531c77');c.restore();
      }
      dot(0,35,rad*.69,'#fff6b8');
    }
  };

  // Utsusemi. An empty cicada shell, with veined wings. The incoming arc reverses.
  CineScenes.husk=(c,t,a)=>{
    const {glow,line,oval}=CineInk(c,a);
    const d=t-3.47,spread=S((t-.45)/1.31),impact=pulse(t,3.47,.15);
    glow(0,-40,470,'#42dfff',.39+impact*.61);
    for(let i=2;i>=0;i--){
      c.save();c.translate(i*ease(t/1.26)*(-106+32*sin(t*1.5)),18*sin(2*t)-70+i*26);
      c.globalAlpha=(i?.23/i:1)*S(t/.55)*(1-S((d-.4)/1.1));
      c.scale(.92,.92);
      for(const side of [-1,1]){
        c.save();c.scale(side,1);
        for(let j=1;j>=0;j--){
          c.save();c.rotate(-(j?.31:.82)*spread-.08*sin(t*3)-impact*.61);c.scale(j?.78:1,j?.83:1);
          const edge='M32 -46 C139 -66 216 27 188 219 Q178 327 122 345 C40 253 95 120 32 -46Z';
          path(c,edge,paint(c.createLinearGradient(40,-45,181,274),'#bffeef81','#468fd432','#bdfeef52','#3395ed33'),'#adffff',3);
          path(c,'M33 -43 Q166 75 123 334 M72 -22 Q217 102 153 318 M80 65 L132 44 L147 -1 M105 129 L159 103 L190 131 M115 193 L168 161 L188 200 M115 244 L163 219 L178 260 M102 161 L79 140 M120 285 L155 267 L163 305',null,'#b2f3ffb0',2);
          c.restore();
        }
        path(c,'M0 -120 C82 -143 85 -38 53 20 Q86 154 0 232','#081626','#88f7ff',4);
        path(c,'M16 -118 Q33 -195 121 -206 M23 -45 L109 -109 L184 -130 M51 3 L142 135 L211 166',null,'#b3ecfe',3);
        path(c,'M15 -79 Q48 -123 64 -89 Q50 -54 15 -79','#cfffff');
        c.restore();
      }
      for(let j=0;j<7;j++){
        const w=58-j*j*1.15,y=25+j*28;
        line([-w,y,0,y+26,w,y],'#65cdda',3);
      }
      path(c,'M0 -121 L13 -40 L-6 -15 L6 24 L0 218',null,'#fefbd5',4+impact*10);
      c.restore();
    }
    const b=d<=0?-1:1,x=1440*Math.min(1,d*d*2.4);
    c.save();c.translate(x,-80+d*140);c.rotate(.2);
    oval(0,0,320,.82,d<0?'#ff3e16':'#89ffff',.5);
    c.scale(b,1);path(c,'M-96 -273 Q164 -15 -96 259 Q88 0 -96 -273',d<0?'#ffcb71':'#92fff1','#ffffff',4);
    c.restore();
    sparks(c,a,d,0,-80,'#baffff');cut(c,a,d,0,-80,-.21,'#93ffff');
  };

  // The mark drains blue currents inwards. Its negative space becomes fire.
  CineScenes.endflame=(c,t,a)=>{
    const {glow,dot,ring}=CineInk(c,a),R=a.rand;
    const d=t-3.55,fire=ease((t-2.85)/.98);
    glow(0,-24,480,'#ff210a',.61+fire*.37);
    for(let j=0;j<24*a.quality;j++){
      const h=frac(R(j)+t*(.33+.13*R(j+100))),r=135+730*(1-h);
      c.save();c.rotate(j*2.4+t*.6+h*2);c.globalAlpha=sin(h*PI)*(1-S(d/.28));
      const col=j%3?'#7ceaff':'#f6fff7';
      path(c,'M'+r+' 0 q90 10 150 280 q-86 -246 -150 -280',col);
      dot(r,0,5,col);c.restore();
    }
    for(let i=0;i<32*a.quality;i++){
      const h=frac(i*.618+t*.7),x=(R(i)-.5)*597;
      c.save();c.translate(x,235-h*465);c.scale(.66+R(i),fire*(.4+sin(h*PI))*R(i+7)*1.6);c.rotate(sin(t*6+i)*.25);
      path(c,'M0 71 Q-78 3 -26 -108 Q-16 -23 -10 -78 C-40 -197 90 -194 32 -347 C121 -193 25 -181 58 -98 Q104 -11 0 71Z',
        paint(c.createLinearGradient(0,-338,0,70),'#08020b00','#110311','#090411','#ff350500'),'#fc402e88',2);c.restore();
    }
    c.save();c.translate(0,-24);c.rotate(ease(t/3.5)*5.66+.6*S(d));
    const s=ease(t/1.44)*(1+ease(d/.73)*.57);
    c.scale(s,s);
    for(let j=0;j<3;j++)ring(0,0,207+9*j,'#ff9651',2,1.1*j,1.1*j+3.99);
    path(c,'M-7 74 C-148 124 -206 -51 -103 -131 C43 -241 239 -96 168 85 Q118 202 -75 185 C88 148 126 27 40 -28 Q46 49 -7 74Z',
      paint(c.createLinearGradient(0,-145,0,190),'#06000d','#200614','#040007'),'#ff6833',5);
    ring(-48,-35,53,'#ff331e',3);glow(-48,-35,66,'#ff2115',1);dot(-48,-35,13,'#fffbbb');
    c.restore();sparks(c,a,d,0,-20,'#ff5525');
  };

  // One life passes under a moon. Every flower is attached to a branch until autumn.
  CineScenes.lifetime=(c,t,a)=>{
    const {glow,dot,ring,line}=CineInk(c,a),R=a.rand;
    const fall=S((t-2.37)/1.07),wind=ease((t-3.28)/1.75);
    glow(45,-104,536,'#ffb380',.51);
    dot(45,-104,241,paint(c.createLinearGradient(0,-336,0,144),'#fff9e6','#ffceaa','#ed6276'));
    ring(45,-104,254,'#ffb59b',1.8);
    for(let i=0;i<60;i++){
      const b=i*T/60,r=262+(i%5?7:22);
      line([45+257*cos(b),-104+257*sin(b),45+r*cos(b),-104+r*sin(b)],i<t*18?'#fffddb':'#ce6962',2);
    }
    for(let j=0;j<7;j++){
      const x=-330+R(j)*417+t*31,y=-210+R(j+26)*420;
      veil(c,x,y,340,9+R(j+79)*23,'#fff1c4',.51);
    }
    // A tapered, jointed bough with two unequal offshoots. Seeds do not depend on frame order.
    function branch(x,y,th,len,w,depth,id){
      const k=ease((t-(6-depth)*.22)/.86);
      if(!k)return;
      const b=th+(R(id+5)-.5)*.49+.04*sin(t*3+id)*(6-depth)/6;
      const X=x+cos(b)*len*k,Y=y+sin(b)*len*k,mx=x+cos(th)*len*k*.58,my=y+sin(th)*len*k*.58;
      c.beginPath();c.moveTo(x-w*sin(th),y+w*cos(th));c.quadraticCurveTo(mx-w*.9*sin(th),my+w*.9*cos(th),X-w*.53*sin(b),Y+w*.53*cos(b));
      c.lineTo(X+w*.53*sin(b),Y-w*.53*cos(b));c.quadraticCurveTo(mx+w*.9*sin(th),my-w*.9*cos(th),x+w*sin(th),y-w*cos(th));
      c.fillStyle='#1b0e1a';c.fill();
      line([x-w*.81*sin(th),y+w*.81*cos(th),mx-w*.64*sin(th),my+w*.64*cos(th),X,Y],'#ae5760',.7+w*.046);
      if(depth){
        const sign=id%2?-1:1;
        branch(X,Y,b+.23*sign,len*.8,w*.64,depth-1,id*2);
        branch(X,Y,b-.68*sign,len*(.63+.2*R(id+70)),w*.52,depth-1,id*2+1);
      }
      if(depth>2)return;
      for(let j=0;j<2+3*a.quality;j++){
        const key=7*id+j,h=R(key),u=Math.max(0,t-3.03-h*.88);
        const size=(5+R(key+38)*11)*S((t-1.11-h*.69)/.59);
        if(!size)continue;
        c.save();c.translate(X+(R(key+180)-.5)*61+u*(79+h*305)+wind*24*sin(t*4+id),
          Y+(R(key+87)-.5)*52+u*(24+R(key+10)*134)+u*u*122);
        c.rotate(key+u*5);c.scale(size*(.6+.4*cos(u*8)),size);
        path(c,'M0 0 Q-1 -1.02 -.19 -1.43 L0 -1.24 L.23 -1.44 Q1 -.9 0 0',fall>h?(j%2?'#ff8b38':'#ffdd87'):(j%2?'#ffa1bb':'#fff3ed'));
        c.restore();
      }
    }
    branch(-81,287,-1.23,163,36,6,1);
    branch(-68,218,-2.16,127,16,5,129);
    path(c,'M-414 336 Q-319 301 -224 316 Q-38 208 89 295 Q154 267 421 338 L412 367 L-412 368Z','#100b19');
    for(let j=0;j<9;j++)veil(c,150*sin(j+t*.34),334+j*5,350,2.4,'#ffcc99',.67);
  };

  // A porcelain mask takes the mark of the last day. A long-lived target ages intact.
  CineScenes.deathday=(c,t,a)=>{
    const {glow,line,dot}=CineInk(c,a),R=a.rand;
    const old=a.meta.faded,d=t-3.55,p=pulse(t,3.55,.19),open=S((t-2.18)/1.33);
    c.save();c.translate(0,-8+sin(t*2)*9+(old?ease(d)*69:0));c.rotate(-.08+.08*sin(t*1.35));
    const s=.68+.32*ease(t/1.82);c.scale(s,s);
    glow(0,-45,361,old?'#ffbc62':'#fb2631',.49+.43*p);
    for(let i=0;i<2;i++){
      const side=i*2-1;
      c.save();c.scale(side,1);
      path(c,'M-2 -255 C72 -255 156 -216 156 -99 Q149 29 92 130 Q51 201 -2 205',
        paint(c.createLinearGradient(-7,-80,163,0),'#ffedcb','#cba786',i?'#42293b':'#553e42','#170d18'));
      path(c,'M20 -73 Q84 -124 138 -84 Q92 -107 20 -73 M20 -34 Q72 -70 125 -58 Q76 -5 20 -34','#251221');
      path(c,'M126 -51 Q100 4 91 58 Q87 3 48 -8 Q95 -9 126 -51','#901326');
      path(c,'M3 62 L30 57 L7 76 M-3 116 Q41 103 58 111 Q38 136 -3 133','#48212b');
      path(c,'M-2 -160 Q57 -145 103 -164 Q76 -133 -2 -132 M-1 -191 Q37 -184 64 -196 Q51 -180 -1 -178','#8b5a4766');
      if(!old)glow(74,-44,50,'#ff3e10',.1+.85*open);
      c.restore();
    }
    if(!old){
      const scar='M74 -231 L50 -133 L58 -110 L-11 -5 L8 17 L-42 71 L-28 92 L-71 161 M52 -123 L-8 -103 L-47 -135 M-39 67 L-93 58 L-105 27 M-4 5 L58 42 L71 37 L110 79';
      c.save();c.beginPath();c.rect(-240,-260,480,464*open);c.clip();
      for(const [color,w] of [['#aa000d88',19],['#ff1a11',8],['#fff7b2',3]])path(c,scar,null,color,w+p*4);
      c.restore();cut(c,a,d,0,0,-1.16,'#ff3b32');sparks(c,a,d,0,0,'#ff5533');
    }else{
      for(let j=0;j<12;j++){
        const y=-94+j*4;
        for(const z of [-1,1])line([z*86,y,z*117,y-12,z*133,y-8],'rgba(62,34,26,'+open*.55+')',1.5);
      }
    }
    c.restore();
    for(let i=0;i<290*a.quality;i++){
      const x=(R(i)-.5)*760,y=frac(t*(old?.65:.21)+R(i+37))*1132-576;
      if(old||abs(x)>167)dot(x,y,1+2*R(i+5),'#ffe090b0');
    }
  };

  // A silk thread between two folded cranes changes hands, then snaps back.
  CineScenes.lovehate=(c,t,a)=>{
    const {fill,line,glow}=CineInk(c,a),d=t-3.55,turn=ease((t-2.52)/.96);
    glow(0,-90,503,'#e81b48',.42);const cutAt=ease(d/.74);
    const x=139+86*(1-ease(t/1.52))+107*cutAt,y=-51+27*sin(t*3);
    c.save();c.globalAlpha=1-cutAt;
    for(let j=0;j<3;j++){
      const thread=[];
      for(let i=0;i<=80;i++){
        const f=i/80,th=f*T*(2+turn)+t*3+j*.31;
        thread.push((f-.5)*x*2+sin(th)*sin(f*PI)*64,y+sin(f*PI)*(121+sin(th)*92+91*cutAt));
      }
      line(thread,'#e90028',9);line(thread,'#ffc4ac',2);
    }
    c.restore();
    for(const z of [-1,1]){
      const dark=z===1&&turn>.55;
      const paper=dark?['#191021','#552033','#090918','#a72b45']:['#fff4d8','#dfbdaf','#994959','#fffdfa'];
      c.save();c.translate(x*z,y+z*13);c.scale(-z,1);c.rotate(-.15+sin(t*3+z)*.11+cutAt*.6*z);
      glow(0,-30,218,dark?'#ff001c':'#ff964a',.51);
      const flap=.68+sin(t*6+z*.2)*.34;
      const fold=(p,i)=>{fill(p,paper[i]);line(p.concat(p.slice(0,2)),dark?'#f3434f':'#ffead2',1.4);};
      fold([-60,12,-133,-157*flap,18,-9],1);
      fold([-53,0,-176,-103,-89,20],2);fold([-89,20,-28,-18,42,19,-40,47],0);
      fold([-48,12,39,20,-28,51],2);
      fold([22,17,75,-90,79,-53,51,26],0);fold([75,-90,123,-57,79,-53],1);
      fold([22,17,78,-55,51,26],1);
      fold([-72,13,-12,-215*flap,17,23],3);fold([-12,-215*flap,-11,-11,17,23],1);
      c.restore();
    }
    cut(c,a,d,0,-15,.52,'#ff0028');sparks(c,a,d,6,-41,'#ed1f47');
    for(let j=0;j<66*a.quality;j++){
      if(d<0)break;
      const X=140-d*730*a.rand(j),Y=-38+d*(a.rand(j+101)-.5)*828;
      fill([X,Y,X+25*cos(j),Y+17*sin(t*3+j),X+39,Y+8],j%2?'#10071f':'#ff3151');
    }
  };

  // Peripheral eyes open in waves. The last blink breaks a reflection over the central iris.
  CineScenes.thousandeyes=(c,t,a)=>{
    const {glow,dot,ring,line,fill}=CineInk(c,a),R=a.rand,d=t-3.55;
    function eye(x,y,r,b,at,big){
      const k=ease((t-at)/.34)*(1-pulse(t,3.21,.097));
      if(k<.005)return;
      c.save();c.translate(x,y);c.rotate(b);c.scale(r/100,r/100*k);
      if(big)glow(0,0,155,'#e90c21',.65);
      const shape='M-105 -19 Q-11 -62 105 -19 Q6 72 -105 -19Z';
      path(c,shape,big?'#fff5dc':'#fe8c83','#440016',5);
      c.clip(new Path2D(shape));
      c.translate(10*sin(t*4)*(1-S(t/3)), -3);
      dot(0,0,39,'#1a0017');dot(0,0,36,'#ff111b');
      if(big){
        for(let i=0;i<94;i++){
          const h=T*i/94,r=15+11*R(i);
          line([r*cos(h),r*sin(h),36*cos(h),36*sin(h)],'#58001977',.6);
        }
        ring(0,0,23,'#76000d',1);
        c.save();c.rotate(t*2.7+ease(d)*2);
        for(let i=0;i<3;i++){c.rotate(T/3);path(c,'M23 -5 C32 -2 29 10 18 12 Q25 8 22 5 C15 5 15 -6 23 -5','#14000a');}
        c.restore();
      }
      dot(0,0,big?10:17,'#0e0010');dot(-10,-13,4,'#fffada');c.restore();
    }
    for(let i=0;i<8;i++){
      const n=7+2*i;
      for(let j=0;j<n;j++){
        const th=T*j/n+i*.34+t*(i%2?.054:-.049),r=177+i*71+ease(d)*134;
        eye(r*cos(th),r*sin(th)*1.26,53-i*2.3,.26*sin(th*2),i*.25+.39*R(j+i*37),false);
      }
    }
    eye(0,0,188+ease(d/.71)*155,0,2.14,true);
    for(let i=0;i<21;i++){
      const b=T*i/21,r=170+183*R(i),h=S((t-2.67)/.79);
      c.save();c.rotate(b);c.translate(ease(d/1.26)*(430+R(i)*350),0);c.rotate(i*d*ease(d)*.15);
      c.globalAlpha=h*(1-S(d/1.3));
      const p=[34,0,153,-11,r,0,r+25,r*.31,153,43,34,10,34,0];
      fill(p,'#9bdef51a');line(p,'#ffe8da9c',1.8);c.restore();
    }
    sparks(c,a,d,0,0,'#ffd7bc');
  };

  // Each additional light comes from the same count combat used. Three separate strikes.
  CineScenes.memorial=(c,t,a)=>{
    const {glow,oval,dot}=CineInk(c,a),R=a.rand;
    const count=3+(a.meta.fallen??6);
    for(let j=count-1;j>=0;j--){
      const side=j%2?1:-1,row=Math.ceil(j/2),k=ease((t-.08*(count-j))/1.51);
      if(!k)continue;
      c.save();c.translate(side*(row*94-row*row*6)+13*sin(t+j),-12-row*51+340*(1-k));
      const s=(1.34-row*.129)*k;
      c.scale(s,s);glow(0,0,246,'#ff4800',.87);
      for(let i=0;i<8;i++){
        const v=frac(t*.92+i*.32+j*.67);
        c.save();c.translate((R(i+j*8)-.5)*216,175-v*274);c.rotate(sin(t*4+i)*.26);
        c.scale(.41+R(i),sin(v*PI));
        path(c,'M-27 21 C-75 -94 43 -93 2 -219 Q63 -127 19 -84 Q82 -99 38 32Z',
          paint(c.createLinearGradient(0,-201,0,15),'#ff3a00','#ff9e1b','#ff430000'));c.restore();
      }
      path(c,'M-129 237 Q-141 149 -98 35 L-39 4 Q-86 -72 -17 -103 Q51 -124 53 -61 L42 5 L99 35 Q128 64 122 238',
        paint(c.createLinearGradient(0,-100,0,216),'#120812','#230918','#56061900'));
      for(const z of [-1,1]){
        c.save();c.scale(z,1);
        path(c,'M7 -44 L33 -51 Q23 -35 7 -44','#fff2ab');glow(20,-44,27,'#ff4200',.93);
        path(c,'M0 22 L57 -6 L43 42 L23 52 L49 25 L52 3Z','#af2729');c.restore();
      }
      c.restore();
    }
    for(let j=0;j<3;j++){
      const d=t-[3.23,3.55,3.89][j];
      cut(c,a,d+.07,0,32*j,[.59,-.76,-.07][j],'#ff8125');
      sparks(c,a,d,0,32*j,'#ff8919');
      oval(0,48,380,.59,'#ffbe64',pulse(d,0,.088));
    }
    for(let i=0;i<100*a.quality;i++){
      const h=frac(R(i)+t*(.22+R(i+60)*.28)),x=(R(i+8)-.5)*690+38*sin(i+h*6);
      dot(x,312-h*821,4*sin(h*PI),i%2?'#ff6023':'#fff097');
    }
  };
})();
