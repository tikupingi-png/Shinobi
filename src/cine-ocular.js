// Eye casts open on the actual equipped pattern. Their field effects are independent of combat state.
(function(){
  const {sin,cos,PI,exp,abs,pow,hypot}=Math,T=2*PI;
  const {clip,S,ease,frac,paint,path,veil}=CineBrush;
  function crescent(c,x,y,r,k,col){
    c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,T);
    c.moveTo(x+r*k+r*.89,y);c.arc(x+r*k,y,r*.89,0,T,true);c.fill('evenodd');
  }
  CineScenes.pyre=function(c,t,a){
    const R=a.rand,{glow,oval,dot,fill,line}=CineInk(c,a);
    const v=ease(t*.86),d=t-3.54,pulse=exp(-d*d*20),sun=-230-44*v;
    glow(0,sun,464,'#ff553c',v*.76);
    dot(0,sun,132*v,'#f93e2a');dot(0,sun,126*v,'#16061b');
    c.save();c.globalAlpha=v;
    crescent(c,0,sun,127,.135,'#ffd3a0');c.restore();
    // Flame edges travel uphill at different speeds. A jet splits as the base ignites.
    function tongue(x,y,h,w,i,back){
      const offset=R(i)*T,tip=[],body=[];
      const lean=sin(t*3+i)*.09+sin(t*2.7)*.19;
      const n=a.quality>.65?45:24;
      for(let j=0;j<=n;j++){
        const f=j/n,phase=f*9-t*(4+R(i+5)*3)+offset;
        const u=x+h*f*(lean+.114*sin(phase)+.055*cos(phase*1.89));
        const l=w*(1-f)**.89*(.79+.18*sin(phase*1.73)+.08*cos(phase*4));
        tip.push(u-l,y-f*h);body.unshift(u+l,y-f*h);
      }
      const border=tip.concat(body);
      fill(border,back?'#3c0e35':'#04020b');
      line(tip,back?'#ff3e37':'#ff9b67',back?2.8:1.9);
      line(body,'#be417d',1.8);
      if(!back){
        c.save();c.translate(x*.52,y*.52);c.scale(.48,.48);line(tip,'#682359',4);c.restore();
      }
    }
    const f=clip(t/3.3);
    veil(c,0,290,468*ease(t*.87),87,'#070109',1);
    veil(c,0,452,696*S((t-1.06)/1.39),138,'#06020b',1);
    for(let i=0;i<36;i++){
      const x=(R(i)-.5)*1170,start=.18+abs(x)*.002+R(i+3)*.65,u=ease((t-start)/.6);
      if(u<=0)continue;
      const y=243+R(i+87)*112;
      oval(x,y,128,.29,'#ff2b37',u*.57);
      if(i%3===0)glow(x,y-131,249,'#e31d51',u*.46);
    }
    for(let i=0;i<59;i++){
      const x=(R(i+722)-.5)*1250,front=i>33;
      if(a.quality<.6&&i%3===0)continue;
      const y=front?413+R(i)*88:279+R(i)*44;
      const u=ease((t-.18-abs(x)*.002-R(i+3)*.52-(front?1.32:0))/.79);
      if(!u)continue;
      const k=.74+.15*sin(t*4.4+i)+.1*sin(t*6.7+i*2);
      const h=u*(135+527*R(i+24)+197*f+220*pulse)*(front?.76:1)*k;
      tongue(x,y,h,45+R(i+35)*90,i,!front);
    }
    for(let i=0;i<54*a.quality;i++){
      const k=frac(t*.52+R(i+812)),x=(R(i+123)-.5)*968+101*sin(5*k+i);
      const y=291-940*k,h=sin(k*PI)*(21+R(78+i)*123)*f;
      if(h>1)tongue(x,y,h,Math.min(14,h*.1),i,false);
    }
    // A black front sweeps out past the camera and leaves suspended embers.
    for(let i=0;i<14;i++){
      const k=ease((d+.51-.023*i)/.63),x=(R(i+13)-.5)*1160;
      if(k)tongue(x,828,k*(469+R(i)*478+196*pulse),132,i+74,false);
    }
    for(let i=0;i<191*a.quality;i++){
      const k=frac(R(i)+t*(.22+.42*R(i+23))),x=(R(i+88)-.5)*1040+36*sin(t*3+9*k+i),y=408-k*1037;
      const s=(1+R(i+52)**4*13)*v*sin(k*PI);
      fill([x,y,x+1.5*s,y-1.6*s,x+.44*s,y+.2*s,x+.25*s,y+s],i%4?'#ff8549':'#f9c8b3');
      if(i%16===0)glow(x,y,18,'#ff461e',.83);
    }
    glow(0,39,672,'#ff3846',pulse*.42);
  };

  // Captured chunks follow logarithmic spirals. Pull the landscape itself into the pupil.
  CineScenes.warp=function(c,t,a){
    const R=a.rand,{glow,ring,line,dot,chunk}=CineInk(c,a);
    const dir=a.variant==='kamui_short'?-1:1,open=ease(t/1.82),d=t-3.55,close=ease((d+.21)/.4);
    const size=open*(1-close),center=-28+42*cos(t*1.7),twist=t*.84+close*2;
    const bg=a.image('ravine');
    c.save();c.translate(0,center);c.scale(dir,1);
    if(bg&&size>.001){
      // Concentric annuli turn at increasing angular velocity toward the center.
      const count=Math.floor(12+28*a.quality),rad=519*size;
      for(let i=count;i>0;i--){
        const r=i/count;
        c.save();c.beginPath();c.arc(0,0,r*rad,0,T);c.arc(0,0,Math.max(0,(i-1)/count*rad-1.5),0,T,true);c.clip();
        c.rotate((1-r)**2*(twist+2)*size);
        c.drawImage(bg,-580,-1070-center,1160,1740);c.restore();
      }
      veil(c,0,0,rad,rad,'#020a1e',.59);
    }
    c.save();c.rotate(twist);
    const throat=17+119*size;
    for(let i=0;i<87*a.quality;i++){
      const angle=R(i)*T,n=R(i+93),L=1.36+n*3.1;
      const left=[],right=[];
      for(let j=0;j<=42;j++){
        const u=j/42,k=angle+u*L,r=(throat+(.26+.82*n)*509*u*u)*size;
        const w=(.005+.069*n*n)*sin(PI*u);
        left.push(r*cos(k),r*sin(k));right.unshift(r*cos(k+w),r*sin(k+w));
      }
      fillVane(left,right,i);
    }
    function fillVane(left,right,i){
      c.beginPath();const pts=left.concat(right);
      for(let j=0;j<pts.length;j+=2)c.lineTo(pts[j],pts[j+1]);
      c.fillStyle=['#a2ddff95','#7ccaff37','#101529df','#384470cf'][i%4];c.fill();
    }
    c.restore();
    glow(0,0,357*size,'#67b7ff',.72);dot(0,0,throat*size,'#02040b');
    for(let i=0;i<6;i++)ring(0,0,(throat+2*i)*size,i%2?'#e4faff':'#5493ff',1.8,twist*i,twist*i+2.46);
    for(let i=0;i<97*a.quality;i++){
      const v=1-frac(R(i)+Math.min(t,3.54)*(.2+.26*R(i+23))),r=(throat+645*v*v)*size;
      const theta=R(i+3)*T-6*v+twist;
      if(!size)break;
      chunk(cos(theta)*r,sin(theta)*r,(3+37*R(i+72)**4)*size*Math.min(1,3*v),i-9*v,false);
    }
    const pulse=exp(-d*d*32);
    glow(0,0,285,'#bbfaff',pulse);c.restore();
    for(let i=0;i<65*a.quality&&d>0;i++){
      const u=R(i+9),x=(R(i)-.5)*u*d*813,y=center+sin(i)*d*136+u*d*d*224;
      line([x,y,x+3,y+1+8*u],'#c0faffae',1.3);
    }
  };

  // Seventy-two divisions mark the hours in a single instant. Birds lock in mid-flight.
  CineScenes.moon=function(c,t,a){
    const R=a.rand,{glow,ring,dot,fill,line}=CineInk(c,a),time=Math.min(t,3.54),stop=S((t-3.46)/.1);
    const v=ease(t/2.75),r=72+200*v,y=257-371*v;
    const pulse=exp(-((t-3.56)**2)*72);
    veil(c,0,0,1255,1356,'#24030b',.9);
    glow(0,y,r*1.72,'#ee1227',.84);
    c.save();c.translate(0,y);
    c.beginPath();c.arc(0,0,r,0,T);c.clip();
    c.fillStyle=paint(c.createLinearGradient(0,-r,0,r),'#700516','#ff3a27','#ec0b26','#5d0410');c.fillRect(-r,-r,r*2,r*2);
    for(let i=0;i<80;i++){
      const n=R(i),x=R(i+3)*600-300,y=R(i+55)*600-300;
      veil(c,x,y,5+n*118,4+n*52,'#4e0019',.22);
    }
    const turn=time*.47+((time/3.54)**5)*6.26;
    c.rotate(turn);
    for(let i=0;i<72;i++){
      c.rotate(T/72);
      line([0,r*.986,0,r*(i%6?.958:.887)],'#ffbf8b',i%6?1:3.4);
    }
    const iris=S((t-1.11)/1.62);
    c.globalAlpha=iris;
    for(let i=0;i<3;i++){
      c.rotate(T/3);c.save();c.scale(r/261,r/261);
      path(c,'M-49 14 C-30 -38 115 -167 210 -98 Q135 -130 82 -31 Q28 66 -32 70Z','#1b0110');
      c.restore();
    }
    dot(0,0,47,'#130314');dot(0,0,25,'#fd452c');ring(0,0,r*.72,'#650a1e',3);c.restore();
    // Black reeds, water and a broken reflection below the moon.
    const bottom=233;
    c.fillStyle=paint(c.createLinearGradient(0,bottom,0,672),'#260714','#0a000b','#060718');
    c.fillRect(-a.width,bottom,a.width*2,a.height);
    for(let i=0;i<181*a.quality;i++){
      const z=R(i+5),x=(R(i+38)-.5)*(436+z*400),h=bottom+z*z*446,l=(3+47*R(i+17))*(1+sin(time*6+i)*.44);
      line([x-l,h,x+l,h],abs(x)<124?'#ff3e3586':'#b2234166',1+z*2);
    }
    c.save();c.translate(0,246);
    for(let i=-7;i<8;i++){
      const x=i*122;
      c.save();c.translate(x,0);c.rotate(.06*sin(i));
      const h=93+abs(i)*73+R(i+72)*74;
      fill([-13,0,-12,-h,5,-h-6,9,0],'#0c020d');
      fill([-58,-h+52,51,-h+30,52,-h+49,-58,-h+60],'#0c020d');
      line([-11,-h,-11,-h*.15],'#8c182d',2);c.restore();
    }c.restore();
    // Jointed wings sweep out then fold on the upstroke.
    for(let i=0;i<42*a.quality;i++){
      const z=R(i),q=frac(R(i+11)+time*(.17+.12*z)),x=q*1400-700,h=199-R(i+46)*606+sin(q*7+i)*96;
      const scale=(.21+.84*z**3)*S(time/.6),flap=sin(time*(10+z*3)+i);
      c.save();c.translate(x,h);c.rotate(-.27+.3*cos(q*7+i));c.scale(scale,scale);
      for(const sign of [-1,1]){
        c.save();c.scale(sign,.24+flap);c.rotate(-.26);
        path(c,'M0 4 Q10 -27 36 -21 L64 -38 L50 -22 L57 -24 L41 -13 L47 -13 Q26 -4 17 -8L0 8','#0b010c');c.restore();
      }
      path(c,'M-11 0 Q0 -10 8 -4 L18 -1 L9 1Q3 10 -12 7L-26 13L-23 4Z','#09020d');c.restore();
    }
    if(stop){
      c.save();c.globalAlpha=.91*stop;c.globalCompositeOperation='difference';c.fillStyle='#ff292f';c.fillRect(-a.width,-a.height,2*a.width,2*a.height);c.restore();
    }
    glow(0,0,684,'#fff6dc',pulse*.82);
  };

  // A quiet pulse spreads through the clearing. Each affected butterfly falls into the same rhythm.
  CineScenes.mind=function(c,t,a){
    const {ring,dot,glow,line,fill}=CineInk(c,a),R=a.rand;
    const phase=S((t-.05)/3.45),order=S((t-2.27)/1.29),command=a.variant==='koto_command';
    const beat=exp(-((t-3.55)**2)*39);
    const y=-52;
    veil(c,0,0,871,882,'#001c1a',.6);
    c.save();c.translate(0,y);
    for(let i=0;i<12;i++){
      const v=frac(t*.39+i/12),r=v*690;
      c.save();c.globalAlpha=sin(v*PI)*phase*.74;
      ring(0,0,r,'#65ffb36b',2);
      for(let j=0;j<4;j++)ring(0,0,r+4,'#b5ffbd',1.6,t*.56+i+j*PI/2,t*.56+i+j*PI/2+.63);
      c.restore();
    }
    const irisRadius=179*ease(t/2.65);
    c.save();c.rotate(.3*t+order*1.4);
    glow(0,0,322,'#00ea93',phase*.74);
    dot(0,0,irisRadius,'#032d28');
    for(let i=0;i<152;i++){
      c.rotate(T/152);
      const n=R(i);
      line([0,irisRadius*(.24+n*.38),0,irisRadius*.99],i%4?'#5fed994b':'#ccff9abe',1+n*2);
    }
    c.scale(irisRadius/179,irisRadius/179);
    for(let i=0;i<4;i++){
      c.rotate(PI/2);
      path(c,'M0 -169 Q65 -111 83 -123 Q96 -48 43 -5 L8 55 Q37 -56 0 -169','#001b1a','#adffb5',1.7);
    }
    dot(0,0,51,'#03141a');ring(0,0,50,'#bfeb88',2);dot(0,0,13+26*order,'#deff9c');c.restore();
    // Fine nerve-like branches join the center to the outer flight paths.
    for(let i=0;i<23*a.quality;i++){
      c.save();c.rotate(i*2.39+t*.087);
      const d=(244+R(i+73)*448)*phase;
      c.beginPath();c.moveTo(0,0);c.bezierCurveTo(180,120,145,-185,d,0);
      c.strokeStyle=command?'#81ffab8f':'#9effc346';c.lineWidth=.85+2.7*beat;c.stroke();c.restore();
    }
    for(let i=0;i<37*a.quality;i++){
      const theta=R(i+17)*T+t*(.24+.14*R(i)),n=R(i+312);
      const orbit=219+R(i+47)*202;
      const x=cos(theta)*orbit+(1-order)*92*sin(t*2.9+i),h=sin(theta)*orbit*1.21+(1-order)*89*cos(i+t);
      const scale=(.24+n**3*.83)*ease(t/.72);
      c.save();c.translate(x,h);c.rotate(theta+PI/2+(1-order)*sin(t*3+i));c.scale(scale,scale);
      glow(0,0,64,'#64ff99',.56);
      const f=.17+.83*abs(cos(6*t+i*(1-order)));
      for(const side of [-1,1]){
        c.save();c.scale(side*f,1);
        path(c,'M0 1 Q8 -29 44 -39Q39 -3 25 -2 Q34 12 16 24 L16 36 L7 20Z','#155948','#c7ffbf',2.4);
        path(c,'M4 -2Q25 -26 39 -33 L24 -11ZM7 3L22 4L15 15Z','#95ff99');
        dot(27,-17,4,'#042b29');line([0,0,12,-20],'#eaffba',1.2);
        c.restore();
      }c.restore();
    }
    glow(0,0,94+beat*395,'#ccff93',.76*phase);c.restore();
  };

  // Fragments carry real pieces of the current view. At the end their original edges meet.
  const plates=new WeakMap();
  CineScenes.rewrite=function(c,t,a){
    const R=a.rand,{glow,ring,line,dot}=CineInk(c,a);
    let cv=plates.get(c);
    if(!cv||cv.width!==c.canvas.width||cv.height!==c.canvas.height){
      cv=document.createElement('canvas');cv.width=c.canvas.width;cv.height=c.canvas.height;
      plates.set(c,cv);
    }
    const split=ease((t-.72)/1.21)*(1-S((t-2.33)/1.24)),pulse=exp(-((t-3.54)**2)*41);
    const y=-86;
    const red=S((t-3.48)/.74);
    dot(0,y,197,red>.6?'#a7a5a4':'#c92217');ring(0,y,194,'#13060a',8);ring(0,y,123,'#21090c',5);
    c.save();c.translate(0,y);c.rotate(Math.min(.76,t)*.98+Math.max(0,t-3.54)*.6);dot(0,0,45,'#0e0609');
    for(let i=0;i<3;i++){
      c.rotate(T/3);dot(0,-123,32,'#14080d');path(c,'M-23 -144 Q36 -187 73 -95 Q42 -133 0 -99Z','#14080d');
    }
    c.restore();
    // Fracture the same live image, including airborne dust, without reading pixels back from the GPU.
    if(t>.53&&t<3.86){
      const ctx=cv.getContext('2d',{alpha:false});
      ctx.drawImage(c.canvas,0,0);
      const m=c.getTransform(),w=cv.width,h=cv.height;
      const shade=S((t-.52)/.29)*(1-S((t-3.54)/.31));
      c.save();c.resetTransform();c.fillStyle='#13070c';c.fillRect(0,0,w,h);c.restore();
      const sectors=16;
      function point(i,j){
        i=(i+sectors)%sectors;
        const k=i*T/sectors+(R(22*j+i)-.5)*.23;
        const rad=[0,116,272,492,Math.max(a.width,a.height)*1.5][j]*(.8+R(i*17+j)*.4);
        return [cos(k)*rad,sin(k)*rad+y];
      }
      for(let j=3;j>=0;j--)for(let i=0;i<sectors;i++){
        const corners=[point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1)];
        const x=corners.reduce((n,p)=>n+p[0],0)/4,v=corners.reduce((n,p)=>n+p[1],0)/4;
        const k=i+j*sectors,angle=split*(R(k+33)-.5)*1.72;
        c.save();c.translate(x+split*(x*.91+(R(k)-.5)*180),v+split*((v-y)*.57+R(k+5)*194));
        c.rotate(angle);c.scale(1-.39*split,1);c.translate(-x,-v);
        c.beginPath();for(const p of corners)c.lineTo(...p);c.closePath();
        c.save();c.clip();c.transform(1/m.a,0,0,1/m.d,-m.e/m.a,-m.f/m.d);
        c.drawImage(cv,0,0,w,h);c.restore();
        c.globalAlpha=shade;c.lineWidth=1+R(k+21)*2;c.strokeStyle=i%2?'#ffde98':'#fff4d2';c.stroke();c.restore();
      }
    }
    glow(0,y,330,'#ffb02a',split*.49);
    for(let i=0;i<136*a.quality;i++){
      const radius=R(i)*split*517,theta=i+split*.52;
      if(radius<2)continue;
      line([radius*cos(theta),y+radius*sin(theta),radius*1.12*cos(theta),y+radius*1.12*sin(theta)],'#ffda83c4',R(i)*2);
    }
    glow(0,y,770,'#ffe7a4',pulse);
    // The spent eye closes permanently.
    const shut=S((t-3.73)/.98);
    if(shut){
      c.save();c.translate(0,y);
      for(const sign of [-1,1]){
        c.save();c.scale(1,sign);const h=(1-shut)*a.height;
        path(c,'M-2200 0 Q0 '+(h*2)+' 2200 0V2200H-2200Z','#030308');c.restore();
      }
      c.restore();
    }
  };
})();
