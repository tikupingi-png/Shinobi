// Cinematics III. Shared with the offline exporter. A renderer owns its scratch
// buffers and reads only the effect clock, village snapshot and camera quality.
var CineIII=(function(){
const {PI,sin,cos,sqrt,exp,abs,hypot,floor,max,min,atan2,pow}=Math,T=2*PI;
const cfg={
 Kirin:[5.2,3.55,'Kirin','麒麟','#7ecaff',2.92],
 Rasenshuriken:[5.2,3.55,'Rasenshuriken','風遁・螺旋手裏剣','#78f7ff',2.4],
 Firestorm:[2.4,1.28,'Firestorm','連携・炎嵐','#ffae52',1.22],
 Rescue:[2.8,.72,'Last-Second Rescue','救援','#91ffcd',1.93],
 Jonin:[4,2.1,'Jōnin','上忍','#fed68d',2.76]
};
function makeCanvas(w,h){
 const canvas=document.createElement('canvas');
 canvas.width=w;canvas.height=h;return canvas;
}
function create(o,c,createCanvas=makeCanvas,offline=false){
 const name=o.kind,[len,beat,title,jp,accent]=cfg[name];
 let quality=1;
const clip=x=>max(0,min(1,x)),S=(x,a=0,b=1)=>{let f=clip((x-a)/(b-a));return f*f*(3-2*f)},ease=x=>1-(1-clip(x))**3,fract=x=>x-floor(x),R=x=>fract(sin(53.71*x+16.9)*8712.17),lerp=(a,b,q)=>a+(b-a)*q,gauss=(x,w)=>exp(-((x/w)**2));
const ice='#cbfcff',snow='#fffcf3',gold='#ffd483',white='#ffffff',ink='#050616';
function save(x=0,y=0,r=0,s=1,h=s,a=1){c.save();c.translate(x,y);if(r)c.rotate(r);c.scale(s,h);c.globalAlpha*=clip(a)}
function pop(){c.restore()}
const paint=(g,...list)=>{list.forEach((v,i)=>Array.isArray(v)?g.addColorStop(...v):g.addColorStop(i/(list.length-1),v));return g};
const lin=(x,y,u,v,...ls)=>paint(c.createLinearGradient(x,y,u,v),...ls);
const rad=(x,y,r,...ls)=>paint(c.createRadialGradient(x,y,0,x,y,r),...ls);
function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function finish(p,f,s,w){if(f){c.fillStyle=f;c.fill(p)}if(s&&w>0){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}}
function P(d,f,s,w=1){finish(typeof d==='string'?new Path2D(d):d,f,s,w)}
function line(pts,s,w=1,f){let p=new Path2D();p.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)p.lineTo(pts[i],pts[i+1]);finish(p,f,s,w)}
function dot(x,y,r,col,h=r){if(r<=0||h<=0)return;c.beginPath();c.ellipse(x,y,r,h,0,0,T);c.fillStyle=col;c.fill()}
function glow(x,y,r,col,a=1,h=r){
 if(a<=.001||r<.2||h<=0)return;
 save(x,y,0,1,h/r,a);c.globalCompositeOperation='lighter';
 box(-r,-r,r*2,r*2,rad(0,0,r,col,[.29,col+'83'],[1,col+'00']));pop();
}
function star(x,y,r,col,a=1){
 save(x,y,0,1,1,a);glow(0,0,r,col,.6);glow(0,0,r*2.7,col,.9,5);
 for(let i=0;i<2;i++){c.rotate(PI/2);line([-r,0,0,-r*.055,r,0,0,r*.055],null,0,white)}pop()
}
function ring(x,y,r,sy,color,w=2,angle=0){if(r<=0)return;save(x,y,angle,1,sy);c.beginPath();c.arc(0,0,r,0,T);c.lineWidth=w;c.strokeStyle=color;c.stroke();pop()}
function ribbon(fn,width,fill,N=54){
 let u=[],v=[],p=fn(0);
 for(let i=0;i<=N;i++){const t=i/N,q=fn((i+1)/N),dx=q[0]-p[0],dy=q[1]-p[1],k=width(t)*.5/(hypot(dx,dy)||1);
 u.push(p[0]-dy*k,p[1]+dx*k);v.push([p[0]+dy*k,p[1]-dx*k]);p=q}
 for(let i=v.length-1;i>=0;i--)u.push(...v[i]);line(u,null,0,fill)
}
function blade(fn,w,col,N){ribbon(fn,u=>w*pow(max(0,sin(u*PI)),.72),col,N)}
function bolt(x,y,u,v,w,col,seed,n=5,branches=0){
 const pts=[x,y];
 function fork(x,y,u,v,level,shift){
   if(!level){pts.push(u,v);return}
   const a=R(shift)*.4-.2,b=.3+.4*R(shift+8),m=x+(u-x)*b+(v-y)*a,l=y+(v-y)*b-(u-x)*a;
   if(level>2&&branches&&R(shift+2)<.66)bolt(m,l,m+(u-x)*.47+(v-y)*.34,l+(v-y)*.36-(u-x)*.39,w*.4,col,shift+822,level-1,branches-1);
   fork(x,y,m,l,level-1,shift*2+1);fork(m,l,u,v,level-1,shift*2+2)
 }
 fork(x,y,u,v,n,seed);
 line(pts,col+'1a',w*11);line(pts,col+'62',w*4);line(pts,col,w*1.86);line(pts,white,w*.72)
}
let rock,grain;
function texture(){
 const w=offline?760:192,h=offline?1340:320;
 grain=createCanvas(w,h);
 const a=grain.getContext('2d'),d=a.createImageData(w,h);
 for(let i=0;i<d.data.length;i+=4){const k=R(i)*255;d.data[i]=d.data[i+1]=d.data[i+2]=k;d.data[i+3]=255}
 a.putImageData(d,0,0);
}
function base(t,color,pulse,zoom=1){
 box(-1800,-1600,4500,4800,'#030410');
 save(450,900,0,zoom,zoom,.49+.48*pulse);
 if(rock){
   c.drawImage(rock,-497,-1030,994,1766);
   // Continue the dark landscape beyond the portrait frame on tablets.
   for(const side of [-1,1]){
     save(994*side,0,0,-1,1);c.drawImage(rock,-497,-1030,994,1766);pop()
   }
 }
 c.globalCompositeOperation='overlay';c.globalAlpha=.72;box(-1500,-1200,3000,2400,color);pop();
 glow(450,875,770,color,.12+.17*pulse);
 glow(450,1174,460,color,.07+pulse*.5,55)
}
function rain(t,fac=1){
 save(0,0,0,1,1,fac);
 for(let i=0;i<490*quality;i++){
  const z=R(i),y=fract(t*(.4+z*.91)+R(i+139))*1850-130,x=R(i+522)*1400-150-y*.16;
  const h=12+z**4*74;
  line([x,y,x-h*.16,y+h],i%6?'#88cfff42':'#e0fbff86',.46+z*z*1.8);
 }
 pop();
}
function ash(t,color,k=1,dir=1){
 for(let i=0;i<164*k*quality;i++){
  let z=R(i+24),x=R(i)*1100-100+sin(i+2*t)*28+dir*56*t*z%156,
   y=1540-1670*fract(R(i+289)+t*(.03+.16*z)),r=.5+z**4*3;
  save(x,y,sin(i+t*2)*.7,1,1,.28+.68*sin(i+t*4)**2);dot(0,0,r,color,r*(.5+z*2));
  if(z>.86)glow(0,0,r*5,color,.42);pop()
 }
}
function spray(x,y,d,color,count=146,k=1){
 if(d<0||d>1.8)return;
 for(let i=0;i<count*quality;i++){
  const a=R(i+85)*T,z=R(i+945),f=d*(.73+.54*R(i+221)),speed=k*(120+z**2*1420),r=speed*(1-exp(-f*2.1))*.74;
  let u=x+cos(a)*r,v=y+sin(a)*r*.8+f*f*168;
  save(u,v,a+f*1.4,1,1,(1-S(f,.19,1.25))*(.5+z*.5));
  if(i%4===0){
   const b=2+z**5*20;save(0,0,i+6*tick,b,b);P('M-1 0L-.22 -1L1 -.43L.73 .4L-.7 1Z',ink,color,.074);P('M-1 0L-.22 -1L1 -.43L.13 -.48Z',color);pop()
  }else{
   const h=(8+z*124)*exp(-f*3);
   line([-h,0,1,-1.7*z,6,0,0,2*z],null,0,i%3?color:white);if(z>.69)glow(0,0,12,color,.69)
  }pop()
 }
}
function shock(t,x,y,col){
 if(t<0)return;
 const q=ease(t/1.26);
 save(x,y,0,1,1,1-q);
 for(let i=0;i<48;i++){
   let f=R(i+778)*T,a=R(i)*q*900+q*430;
   save(0,0,f,1,1);line([a*.26,0,a,-R(i+46)*11,a*1.6,0],null,0,i%3?col+'55':white);pop()
 }
 ring(0,0,880*q,1,col,8);ring(0,0,940*q,1,ice,2);pop();
 glow(x,y,1030,col,gauss(t,.26));glow(x,y,590,white,gauss(t,.14));
 spray(x,y,t,col)
}
function label(t){
 const end=name==='Jonin',y=end?1120:1320,alpha=(end?S(t,1.48,2.16):S(t,.09,min(len*.22,.8)))*S(len-t,.02,.4);
 save(450,y,0,1,1,alpha);
 box(-2250,-154,4500,1500,lin(0,-154,0,250,'#06061700','#020211ab','#01010bfa'));
 c.textAlign='center';c.textBaseline='middle';
 const font=' "Noto Serif CJK JP",serif';
 const n=jp.length*18+32;
 for(let side of [-1,1]){save(0,0,0,side,1);
 box(n+19,0,138,1.5,lin(n,0,n+157,0,accent,accent+'00'));line([n-6,0,n+3,-4,n+12,0,n+3,4],null,0,accent);pop()}
 c.fillStyle=accent;c.font='bold 30px'+font;c.fillText([...jp].join(' '),0,0);
 c.fillStyle='#fffcf3';c.font='bold '+(end?97:60)+'px "C059",serif';
 c.fillText(title,0,end?106:74,800);
 if(end){c.font='bold 21px'+font;c.fillStyle=gold;c.fillText([...(o.meta.subtitle||'').toUpperCase()].join(' '),0,200,780)}
 pop();
}
let tick;
function draw(elapsed,W,H,level,background){
 quality=level;rock=background;
 const t=o.repeat?3.12+elapsed*1.36:elapsed;
 tick=t;let d=t-beat,sh=d>0&&name!=='Jonin'?exp(-d*10)*(name==='Rescue'?6:14):0;
 c.save();
 const scale=offline?W/900:min(W/864,H/1512);
 c.translate(W/2,H/2);c.scale(scale,scale);c.translate(-450,-800);
 c.lineCap='round';c.lineJoin='round';

 save(sh*sin(t*93),sh*cos(t*135));
 scenes[name](t,d);pop();
 box(-1800,-1400,4500,4400,rad(450,790,958,'#03020e00',[.54,'#02010a0e'],[1,'#01030ad8']));
 if(offline){if(!grain)texture();save(0,0,0,1,1,.077);c.globalCompositeOperation='overlay';c.drawImage(grain,-floor(t*23)%32,-floor(t*109)%50,968,1668);pop()}
 label(t);
 save(0,0,0,1,1,1-min(S(elapsed+.02,0,o.repeat?.06:.2),S(o.length-elapsed,0,o.repeat||name==='Firestorm'?.19:.36)));box(-1800,-1400,4500,4400,'#02030a');pop();
 c.restore()
}
const scenes={};

function plume(t,side,extent,fade){
 // Wind is cold and laminar. Fire breaks apart in torn boiling curls.
 const fire=side<0;
 const col=fire?'#ff5005':'#59d1ff',edge=fire?'#ffab0c':'#b0efff',core=fire?'#fff79d':'#ffffff';
 const point=(u,off=0)=>{
   const a=1.3*t-1.6+u*7.24;
   const w=309-188*S(u,.1,.79)+104*sin(u*6);
   return [450+side*(w*cos(a)+off),1223-882*u+side*sin(a)*64];
 };
 save(0,0,0,1,1,fade);
 for(let i=0;i<20;i++){let [x,y]=point(i/20*extent);glow(x,y,213,col,fire?.27:.16)}
 function stream(v,j){
   const f=v*extent,w=35*sin(5*f);
   return point(f,sin(f*13+j-t*12)*w*.45+cos(f*21+j-t*19)*9)
 }
 const width=u=>pow(max(.0001,sin(u*PI)),.5)*(.76+.17*sin(u*9+t*8));
 for(let j=0;j<3;j++){
   const h=[186,113,34][j];
   ribbon(u=>stream(u,j),u=>width(u)*h, [col+'ad',edge+'d6',core][j],88)
 }
 for(let i=0;i<164*quality;i++){
   const p=fract(R(i+120)+t*(.68+R(i+44)*.29)),len=.08+R(i+370)*(fire?.22:.4),st=R(i)*2-1;
   let r=(fire?216:196)*st,z=R(i+36);
   const fn=u=>{
     const h=p-u*len;
     let [x,y]=point(extent*h,r*(.53+.25*sin(8*h+13*t+i))*width(h));
     const f=u*10+7*t+i;
     return [x+sin(f)*(fire?18:4)*u,y+cos(f)*(fire?21:3)*u]
   };
   const taper=sin(PI*p);
   blade(fn,(fire?z**3*40:7*z**2+.8)*taper,abs(st)>.68?col+'b9':i%4?edge:core,23)
 }
 const [x,y]=point(extent);
 glow(x,y,190,col,.81);glow(x,y,75,core,.88);
 for(let i=0;i<68;i++){
   const r=R(i+14)*122,q=fract(R(i)+t*1.35);
   const [x,y]=point(q*extent,cos(i)*r*1.7);
   dot(x,y,1+R(i)*3,i%2?edge:core)
 }
 pop();
}

// Periodic, advected turbulence in a rotating column.
const ft=name==='Firestorm'&&Float32Array.from({length:65536},(_,j)=>R(j)-.5);
function turb(x,y){
 let a=floor(x),b=floor(y),u=x-a,v=y-b;
 u=u*u*(3-2*u);v=v*v*(3-2*v);
 let i=(a+b*256)&65535;
 return lerp(lerp(ft[i],ft[(i+1)&65535],u),lerp(ft[(i+256)&65535],ft[(i+257)&65535],u),v)
}
let vol,g,tex;
function column(t,h){
 const w=offline?630:Math.round(165*quality),m=offline?864:Math.round(w*1.37);
 if(!vol||vol.width!==w){
   vol=createCanvas(w,m);g=vol.getContext('2d');tex=g.createImageData(w,m)
 }
 const rgba=tex.data;rgba.fill(0);
 for(let j=0;j<m;j++){
  const y=1-j/m,base=y*9-t*8,p=clip(y*1240/(h||1)),q=S(y,0,.25),r=.18+.44*p**2+.21*(1-q);
  const a=sin(y*11-t*7),f=cos(y*11-t*7);
  for(let i=0;i<w;i++){
   let x=(i-w/2)/w*2;
   let u=(x-.08*a)/r,v=base+u*.36+sin(8*y+x*2-t*3)*.65;
   let z=turb(3*u+t*4,v*.85)+.43*turb(8*u+t*7,v*1.6)+.14*turb(18*u+t*12,v*4);
   let k=u+.46*z;
   const mix=turb(k*4+5*t,base*.71+z)+.51*turb(k*9+5*t,v*1.7)+.18*turb(k*21+12*t,v*4);
   let density=1.38-.63*p-.3*abs(u)-.48*abs(k)+mix*.76+z*.44+.21*sin(1.7*u+27*y+z*2-t*14);
   density-=.74*S(p,.71,1)+.57*S(abs(u),1.12,2.4);
   if(density<-.14)continue;
   const b=(i+j*w)*4,L=clip(density+.04);
   rgba[b]=255*clip(.58+2*L);
   rgba[b+1]=222*pow(L,1.35)+27*clip(L*9)+6;
   rgba[b+2]=255*pow(L,4);
   rgba[b+3]=255*S(density,-.14,.28)*S(y,0,.03)*S(y,1,.93);
  }
 }
 g.putImageData(tex,0,0);c.drawImage(vol,-522,-1240,1044,1240)
}
function inferno(t,d){
 const f=clip((d+.36)/.93),heat=S(d,-.36,-.075)*S(d,1.05,.51),col='#ff5007';
 save(450,1161,0,1,1,heat);
 const height=1282*ease(f);
 glow(0,-441,546,col,.86,881);
 column(t,height);
 for(let i=0;i<23;i++){
   let p=fract(t*.92+R(i)),a=i*2.39+7*t,h=(.26+.73*p)*height,r=127+R(i)*117+188*p**2;
   let fn=u=>[(r+sin(8*u+i-9*t)*22)*cos(a+u*1.47),-h*(1-u*.41)+24*cos(u*6+i+t*4)];
   const w=(13+28*R(i+44))*sin(p*PI);
   blade(fn,w,'#ff44069f');
   blade(fn,w*.37,'#ffca4ab8')
 }
 // Hot air and cold wind wind together on different radii
 for(let j=0;j<40;j++){
   const p=fract(R(j+25)+t*(.64+.24*R(j))),h=p*height;
   const a=t*7.3+j*2.4,r=108+104*R(j+41)+p*p*201;
   const wave=u=>[r*cos(a+3.86*u),-h+sin(a+3.86*u)*r*.23-u*245+sin(12*u+j+9*t)*14];
   const cold=j%5===1;
   blade(wave,(cold?14:12)*R(j+77)*sin(p*PI),cold?(j%3?'#cefcffde':'#72dbffbb'):['#ff5a17','#feac0b','#ff3111','#fff282'][j%4],24)
 }
 glow(0,-143,419,'#ffb400',.8,337);glow(0,-23,512,'#ffc156',1,62);
 for(let i=0;i<54;i++){
  const p=fract(R(i)+t*.98),w=165+R(400+i)*339,a=i+t*10;
  let x=w*cos(a),y=-p*1400;
  save(x,y,.37+cos(a+2)*.94,.19+R(i+50)*.98,undefined,sin(p*PI));
  P('M0 21Q-16 9 -3 -12L-7 -32Q22 6 0 21Z',i%3?'#ff6817':gold);
  P('M0 17Q-5 11 2 -1Q7 6 0 17Z',snow);pop()
 }
 pop()
}
scenes.Firestorm=(t,d)=>{
 const buildup=S(t,0,1.11);
 base(t,'#f05510',.26+.56*gauss(d,.51),1.03+.09*buildup);
 for(let s of [-1,1])glow(450+s*386,867,607,s<0?'#ff4006':'#2bbaff',.38*S(t,1.47,.5),907);
 const v=S(t,1.49,.95);
 if(v>0){plume(t,1,.1+.63*buildup,v);plume(t,-1,.1+.63*buildup,v)}
 inferno(t,d);
 if(d>0){
   glow(450,704,804,'#ffbb6d',gauss(d,.17));
   spray(450,1020,d,'#ffac29',181,1.33);
   ring(450,1154,910*ease(d),.16,'#ffdb3a',22*(1-clip(d)))
 }
 ash(t,'#ffb341',1.47);
};

// The storm animal assembles from branching leaders. Each side has a horn,
// cheek fan, brow and whisker. The jaw opens independently on the descent.
function kirinHead(t,open){
 const rim='#97f9ff',deep='#092981',mid='#136fff',light='#42cdff',navy='#020d34';
 const mask=lin(0,-214,0,124,'#12266a','#0d3dae','#38bdff','#09226b');
 glow(0,-70,500,'#178bff',.92);glow(0,0,287,ice,.65);
 for(let side of [-1,1]){
  save(0,0,0,side,1);
  // Mane filaments peel up from the cheeks in a gale
  for(let i=0;i<42;i++){
   const h=i*1.1,z=R(i),a=R(i+486),w=12+z*38,y=-210+a*316+side*6*sin(t*4+i);
   const fn=u=>[95+u*(240+z*221)+sin(u*7+i+3*t)*32*u,
     y-u*(91+390*(1-a)+z*200)+u*sin(u*11+6*t+h)*42+u*u*39];
   const band=u=>w*pow(max(0,1-u),.7)*(1-.32*cos(u*18+2*t+h));
   ribbon(fn,band,[mid,light,deep,rim,'#2877f5'][i%5],26);
   ribbon(u=>{const [x,v]=fn(u);return [x,v-band(u)*.42]},u=>3*(1-u),ice,30)
  }
  // Electric corona along the mane.
  for(let i=0;i<11;i++){
    const j=i*51+floor(t*8)+side*19;
    save(0,0,0,1,1,.28+.44*R(j+37));
    bolt(121+R(i)*80,8-i*22,360+R(j)*150,-(R(j+25)*156+i*45),.88+R(j+9),light,j,5,1);
    pop()
  }
  // branching antlers with a translucent core
  save(113,-156,-.15+sin(5*t)*.03,1);
  P('M-29 12Q8 -98 79 -148L138 -226L123 -290L173 -242L241 -384L178 -207L276 -276L248 -217L302 -254L231 -173L174 -164L110 -88L195 -110L91 -52L21 48Z',lin(0,-3,83,-228,mid,rim,'#40beff',white),white,4);
  P('M-8 12L61 -66L129 -153L179 -199L153 -151L67 -34L80 -59L8 30Z',deep);
  line([82,-105,174,-179,234,-189,290,-242],ice,5);
  save(-73,-40,-.35+open*.12,.72,.83);P('M-28 32Q58 -133 39 -201L67 -153L139 -307L113 -149L69 -78L131 -90L46 -22L8 45Z',light,white,4);pop();pop();
  P('M110 -124Q172 -202 305 -232L250 -173L287 -174Q218 -128 201 -65L125 -31Z',mask,ice,4);
  P('M152 -94Q187 -164 264 -202L206 -138L219 -139L159 -57Z',navy,rim,2);
  pop();
 }
 P('M-122 5 Q-125 '+(175+open*100)+' 0 '+(200+open*105)+' Q125 '+(175+open*100)+' 122 5Z',navy,light,4);
 save(0,open*113,0,1,1);
 P('M-138 -14L-121 94L-94 177L-58 213L0 237L64 207L120 129L142 -28L0 60Z',mask,rim,5);
 P('M-118 58L-87 162Q0 232 85 162L119 57L0 4Z','#020521','#2d8afc',7);
 for(let side of [-1,1]){
  save(0,0,0,side,1);P('M66 168L98 80L90 147L102 142L80 177Z',white,light,2);
  for(let i=0;i<4;i++){let x=i*16,y=191-24*pow(x/60,2);line([x-9,y,x+2,y-22-R(i)*9,x+9,y],null,0,ice)}
  P('M3 221L82 187L44 223L63 211L20 261L1 300Z',light,rim,2);
  pop()
 }
 pop();
 P('M-129 30L-108 -61H114L122 24L94 111Q0 161 -94 111Z','#030522');
 glow(0,104+open*61,96,'#3151ff',open);
 for(let side of [-1,1]){
  save(0,0,0,side,1);
  P('M95 76L109 115Q109 165 82 192L72 92Z',lin(73,121,114,106,white,rim,light),white,3);
  for(let i=0;i<4;i++)line([i*16,100,10+i*16,145-(i%2)*14,20+i*16,100],null,0,white);
  pop()
 }
 P('M-171 -29L-154 -184L-65 -231L0 -297L78 -229L159 -184L173 -39L110 77L57 111L0 124L-76 97Z',mask,rim,4);
 for(let side of [-1,1]){
  save(0,0,0,side,1);
  // A plate above and below each eye casts a long shadow on the cheek.
  P('M47 -223L74 -128L138 -203L119 -145L154 -178L114 -87L37 -19L19 -111Z',deep,light,3);
  P('M37 -29L69 -72L193 -129L167 -65L186 -73L144 -14L108 -3L52 22Z',navy,light,4);
  P('M94 21L154 -25L247 -64L190 -3L271 -29L180 36L191 44L148 69L204 63L125 109L153 142L92 102L73 56Z',mask,ice,4);
  P('M95 32Q166 5 188 -18L155 23L191 7L139 43L155 43L114 61L120 95L84 47Z',deep);
  P('M16 -61L137 -140L129 -119L235 -190L193 -121L213 -129L164 -98L180 -100L36 -24Z',lin(86,-103,102,-48,light,rim,white),rim,3);
  P('M50 -39Q99 -42 142 -75Q102 -5 60 -19Z',white,'#79efff',4);
  glow(93,-40,63,'#39eaff',.9,37);
  P('M88 -51L99 -56L90 -21Z','#06317b');
  line([62,-28,95,-34,121,-56],ice,1.8);
  P('M17 -111L59 3L92 30L111 95L76 125L-2 102L-3 -86Z',mask);
  P('M15 -87L49 13L87 41L37 29L15 -22L2 -60Z',ice);
  for(let i=0;i<4;i++)P('M'+(21+i*10)+' '+(3+i*11)+'l32 11l-24 0Z',mid);
  // Tendrils carried outwards by the charge
  for(let j=0;j<3;j++){
   let fn=u=>[74+360*u+61*sin(u*6+j*.4)*u,87-u*62+u*100*cos(7*u+t*4+j*.47)+j*12+sin(19*u+2*t)*11*u];
   ribbon(fn,u=>(1-u)*(j?4:9),j?light:white);
   if(!j)ribbon(u=>{let [x,y]=fn(u);return [x,y+6]},u=>3*(1-u),ice)
  }
  pop()
 }
 P('M0 -283L26 -166L0 -81L-24 -166Z','#5ce7ff',ice,3);
 P('M0 -246L8 -163L-1 -124L-10 -163Z',white);
 P('M-68 58L-44 42Q-3 40 0 52Q14 39 52 46L67 66L48 92L0 109L-51 88Z',lin(0,43,0,101,deep,navy),ice,3);
 for(let a of [-1,1]){save(0,0,0,a,1);P('M19 93Q29 62 53 60L45 77Z',light);pop()}
 if(open>.06){
   let y=127+open*36;
   glow(0,y,175,mid,open);glow(0,y,72,rim,open);dot(0,y,21*open,white);
   for(let j=0;j<6;j++){let e=j*1.047+t*3;bolt(0,y,cos(e)*72,y+sin(e)*57,1.8,light,j+floor(t*18),3)}
 }
}
scenes.Kirin=(t,d)=>{
 const blue='#369bff',a=S(t,.26,2.4),l=S(t,1,1.88),fall=S(t,3.09,3.57),burst=gauss(d,.22),strike=gauss(t-.68,.12)+gauss(t-1.29,.08);
 base(t,'#3164ee',clip(.16+a*.27+strike*.24+burst),1.01+t*.013);
 glow(450,403,721,'#3556ff',a*.47+strike*.32);
 const y=390+291*S(t,1.24,2.98)+524*fall;
 save(450,430,0,1,.5,S(t,0,.65)*(1-S(t,3.1,3.74)));
 for(let j=0;j<135*quality;j++){
  const h=R(j)*670+67,b=R(j+740)*T+t*(1.9-h/620);
  blade(u=>[cos(b+u*1.24)*(h-u*56),sin(b+u*1.24)*(h-u*56)+18*cos(u*7+j+t*3)],3+R(j+44)*38,['#06071899','#6588ee25','#23327070','#5987dc45'][j%4],17)
 }
 pop();
 for(let side of [-1,1]){
  save(450,0,0,side,1,.53*strike+a*.38+burst);
  for(let k=0;k<4;k++){
   let j=floor(t*(k?7:13))+k*11+side*35;
   bolt(32,410,222+R(j)*290,k===0?1171:R(j+66)*950,1+R(j+25)*4,blue,j,5,1)
  }pop()
 }
 const charge=S(t,.29,1.24)*(1-S(t,1.35,1.85));
 glow(450,360,540,blue,charge);glow(450,360,121,ice,charge);star(450,360,137,ice,charge);
 const sc=(.23+.72*S(t,1,2.36)+.11*sin(t*2.7)+.13*S(t,2.2,3.1))*(1-.82*fall);
 save(450+sin(t*3)*12,y,.13*sin(t*3),sc,sc,l*(1-S(t,3.48,3.64)));
 kirinHead(t,.04+.16*S(t,1.9,2.35)+.79*S(t,2.53,3.16));pop();
 if(t>2.65&&d<.48){
   const b=S(t,2.65,3.3)*S(d,.48,.12);
   save(0,0,0,1,1,b);
   for(let i=0;i<4;i++)bolt(450,y+160*sc,450+(R(i+25)-.5)*82,1170,3+6*fall,blue,i*71+floor(t*16),6,1);
   pop()
 }
 if(t>3.18){
  const k=S(t,3.2,3.53)*S(t,4.42,3.6);
  save(0,0,0,1,1,k);
  for(let i=0;i<6;i++)bolt(450,1160,450+(R(i)-.5)*170,-65,8+R(i)*29,blue,i+floor(t*20),6,1);
  glow(450,610,204,'#5caaff',1,1210);pop();
  for(let j=0;j<3;j++){let f=clip((d+.03-.07*j)*1.5);if(f>0)ring(450,1160,900*ease(f),.113,ice,22*(1-f))}
  shock(d,450,1150,'#61c5ff')
  if(d>0){
    save(450,1166,0,1,.22,S(d,0,.18)*S(d,1.66,.52));
    for(let i=0;i<26;i++){
      const a=i*2.39,r=(320+R(i)*520)*ease(d*1.94);
      bolt(0,0,r*cos(a),r*sin(a),1.6+4*R(i+3),blue,i+404,5,1)
    }pop();
    glow(450,1168,523,blue,S(d,1.5,.4),129);
  }
 }
 rain(t,.34+.43*S(t,3.3,4.7));ash(t,'#8ce9ff',.72)
};

function autumn(t,i,near){
 let f=fract(R(i+149)+t*(.09+.13*R(i+32))),z=R(i),r=(.11+.72*z*z)*(near?1.79:.76);
 let y=f*1690-80,x=R(i+351)*1440-157-f*424+109*sin(6*f+i);
 save(x,y,i+t*1.83,r,r*cos(4*f+i+2*t),near?.87:.65);
 P('M-54 2Q-22 -13 -14 -21L-15 -15Q2 -24 42 1L12 21L10 15L5 22Q-24 20 -54 2Z',lin(-40,0,45,0,'#702210',i%3?'#d64518':'#fdb739','#ffc249'),gold,.94);
 P('M-48 2Q-14 2 54 3Q27 -4 -48 2Z',gold);
 for(let j=0;j<4;j++)P('M'+(-34+14*j)+' 2l18 -11l-12 11l9 12Z','#fbd66b93');pop()
}
function fabric(t,side,q){
 save(450,704,-.138,side,1);
 for(let j=0;j<2;j++){
   const h=j?171:93;
   const fn=u=>[-92+u*851,(-33+71*j)+(sin(6*u-3*t+j*.5)*79+(j?1:-1)*86)*u+sin(u*2.7)*(j?115:-178)-side*u*u*(367-327*q)];
   ribbon(fn,u=>h*(1.14-u*.67),lin(152,0,677,0,'#000110','#0b1832','#28385b','#010718','#0c1826'));
   for(let i=0;i<18;i++){
     const a=R(i)-.5;
     const band=u=>{let [x,y]=fn(u);return [x,y+(a+sin(7*u+i*.6+t)*.084)*h*(1-u*.65)]};
     blade(band,1+R(i+82)*6,i%2?'#91bcd826':'#0105138f')
   }
   for(let m of [-1,1]){
     const band=u=>{let [x,y]=fn(u);return [x,y+m*(h*.47)*(1.14-u*.67)]};
     blade(band,2.1,'#efca8f')
   }
 }pop()
}
function plate(t){
 // Brushed and worn metal catches a moving line of light
 const g=lin(-208,-114,213,101,'#182134','#708392','#d7e5df','#fdf8db','#788897','#465361','#181e2e','#b4c6bf');
 P('M-416 -84Q-348 -157 -112 -147Q226 -151 430 -82Q354 -23 397 96Q199 161 0 124Q-276 126 -399 96Q-355 -21 -416 -84Z',lin(0,-145,0,145,'#516079','#172237','#060c20','#284361','#0b1221'),gold,2);
 for(let i=0;i<21;i++){
   let x=R(i)*460-237,h=R(i+10)*37;
   P('M'+x+' -139l90 76l-68 -'+h+'Z','#61647b40')
 }
 for(let side of [-1,1]){
 save(0,0,0,side,1);
 P('M243 -119Q353 -88 409 -83L297 -62L348 -51L291 -15L412 87Q353 42 263 70Z',lin(270,-79,393,47,'#314166','#162339',ink,'#203452'));
 P('M288 -38L369 -72L294 -56ZM282 42Q305 49 383 84L293 67Z',metal);
 P('M302 -83Q355 -92 389 -86L320 -84Z','#ffd186aa');
 pop()
 }
 const plate='M-275 -95 Q-271 -115 -249 -116 Q0 -135 249 -116 Q273 -115 275 -95 Q282 11 275 91 Q274 110 252 113 Q0 96 -252 113 Q-276 113 -277 91 Q-283 -6 -275 -95Z';
 save(0,9);P(plate,'#080e13','#080b14',6);pop();
 P(plate,g,lin(-275,-120,275,95,'#fff8cd','#94a6aa','#fffae4',gold,'#2d323f'),6);
 save();c.clip(new Path2D(plate));
 for(let i=0;i<287*quality;i++){
   const x=R(i+589)*580-290,y=R(i)*240-120,h=R(i+52);
   line([x,y,x+129*h*h,y-h*6],i%4?'#070a2514':'#ffffeb4f',.41+R(i)*1.12)
 }
 for(let i=0;i<40;i++){
  const x=R(i+59)*590-275,y=R(i+24)*244-123;line([x,y,x+42*R(i+42),y-23*R(i+42)],'#000e242d',1.8)
 }
 const k=970*S(t,1.92,2.96)-536;
 save(k,0,.39);box(-109,-380,218,760,lin(-109,0,109,0,'#fff9e400','#fffbd4b2','#fff9e400'));box(83,-380,10,760,'#fffbe667');pop();
 pop();
 // The same Leaf mark as the village's headband in the life timeline.
 c.textAlign='center';c.textBaseline='middle';c.font='bold 174px "Noto Serif CJK JP"';
 c.fillStyle='#fbecd0';c.fillText(o.meta.mark||'忍',1,-5);c.fillStyle='#0a1a2a';c.fillText(o.meta.mark||'忍',0,-9);
 for(let side of [-1,1]){
  save(0,0,0,side,1);
  for(let j=0;j<3;j++){
   const y=-72+j*70;
   dot(232,y+3,14,'#323f46');dot(232,y,13,rad(229,y-6,17,'#fff9de','#bcc9c4','#46566a','#131721'));
   dot(228,y-6,2,snow);
  }
  P('M235 96L142 102L-8 95Z','#23374880');
  pop()
 }
 if(t>2.17&&t<2.77)star(k*.86,-119,83,gold,sin((t-2.17)*PI/.60));
}
function enso(t){
 const growth=S(t,.09,1.79);
 save(450,668,-2.63,1,1,growth*4);
 const g=lin(415,0,-411,2,'#754524',gold,'#fedb8a','#ab6933','#fffbbe');
 for(let i=0;i<71*quality;i++){
   const h=349+R(i)*63,b=.76+R(i+911)*.24;
   const fn=u=>{
     const a=u*T*b*growth+R(i+12)*.15;
     let r=h+(19*cos(a*3+1)+7*sin(a*7+i*.17))*(1-u)+12*sin(a*2);
     return [cos(a)*r,sin(a)*r]
   };
   ribbon(fn,u=>(1-u*.89)*(1.5+R(i+32)*14)*(1+.43*sin(u*39+i)),i%9===1?'#522514aa':g,132)
 }
 for(let i=0;i<382*quality;i++){
   const a=R(i+42)*T;if(a>T*growth)continue;
   const r=361+(R(i)-.31)*174;
   save(r*cos(a),r*sin(a),a,1,1,.4+R(i+38)*.6);dot(0,0,.54+R(i+6)*3,gold,R(i+77)**3*9+.5);pop()
 }
 const a=growth*T;
 star(366*cos(a),366*sin(a),102,gold,1-S(t,1.31,1.82));pop()
}
scenes.Jonin=(t,d)=>{
 const q=S(t,.96,2.08),sun=S(t,.19,1.31);
 base(t,'#f89535',.19+sun*.15,1.12-.08*sun);
 box(0,0,900,1600,lin(0,0,0,1600,'#0905159c','#4b160b35','#02030ce6'));
 glow(450,653,688,'#ee9121',.37+.31*gauss(d,.25));
 // Vermilion sun, distant roof and a field of fading gold rays
 save(450,657,0,sun+.0001,undefined,sun);
 dot(0,0,330,lin(0,-333,0,282,'#ef6425','#a82213','#5f1016','#300a1f'));
 for(let i=0;i<117;i++){
   let a=R(i+33)*T,r=662+R(i)*328;
   save(0,0,a-t*.06,1,1,.1+.16*R(i));
   line([286,0,r,-R(i)*9,r,1],null,0,gold);pop()
 }
 save(0,0,0,1,1,.7);c.beginPath();c.arc(0,0,328,0,T);c.clip();if(rock)c.drawImage(rock,-500,-805,1000,1777);
 c.globalCompositeOperation='overlay';box(-380,-400,760,800,'#e9560b');pop();
 for(let side of [1,-1]){
   save(0,0,0,side,1);
   P('M-13 240L-13 -69L69 -69L84 228L102 261L45 262L54 49L-12 49L-12 35L55 35L51 -37L-9 -37Z',ink);
   P('M-4 -87Q160 -87 201 -121L190 -94L145 -75L144 -62L-6 -62Z',ink);
   P('M-4 -89Q159 -90 206 -124L196 -114Q156 -88 -4 -84Z',gold);pop()
 }
 pop();enso(t);
 for(let i=0;i<29;i++)autumn(t,i,false);
 const h=S(t,.66,1.43);
 save(450,695,0,.66+h*.34,.66+h*.34,h);c.translate(-450,-695);
 fabric(t,-1,q);fabric(t,1,q);
 for(let i=0;i<15;i++){
   const a=i*2.4-2*t,r=405+R(i)*81;
   save(450,678,-.33,1,.41);
   blade(u=>[r*cos(a+u*1.9),r*sin(a+u*1.9)],.67+R(i)*4,i%3?'#ffcd6577':gold,42);pop()
 }
 pop();
 const k=.48+q*.5+.036*sin(t*3);
 if(q>0){
   save(450,701-215*(1-q)+sin(t*3)*13,-.39+.29*q,k,k*(.22+.78*q),q);
   plate(t);pop()
 }
 if(d>0){
  save(450,667,0,1,1,1-S(d,.08,.56));ring(0,0,301+459*ease(d),1,gold,2);pop();
  glow(450,700,535,gold,.34*gauss(d,.24));spray(450,716,d,gold,153,.89)
 }
 for(let i=38;i<51;i++)autumn(t,i,true);
 ash(t,gold,1.31);
};

const shadow='#040914',cloth='#101c32',shade='#23334a',metal='#5c7f92',mint='#6bffce',backlit='#92cdf6';
function scarf(t,x,y,size,red){
  save(x,y,0,size,size);
  for(let i=0;i<2;i++){
    const fn=u=>[-u*(466-108*i),sin(10*u-t*6+i*.46)*58*u+24*sin(19*u-t*9)*u*u-u*(125+sin(t*3)*68-i*63)];
    ribbon(fn,u=>(26+i*7)*(1-.45*u+sin(7*u)*.27),red?'#871730':cloth);
    ribbon(u=>{const [x,y]=fn(u);return [x,y-9+3*u]},u=>u*2+2,red?'#fc4053':metal)
  }pop()
}
// Profile faces right. Loose fabric follows the direction of travel.
function profile(x,y,ang,side,size,t,red){
 save(x,y,ang,side*size,size);
 P('M-28 25L-41 -9Q-41 -48 -11 -53Q37 -59 44 -16L41 4L48 16L42 19L36 42L20 48L1 41L-4 60L-35 47Z',cloth,backlit,1.8);
 P('M26 -16L41 -12L40 3L47 15L33 13L20 2Z',red?'#dea68e':'#8ba4b9');
 P('M11 1L41 10L45 22L37 44L25 48L5 39L-7 11Z',shadow,metal,1);
 P('M12 12L37 21L44 20L40 29L30 35Z',shade);
 if(red){
  P('M-38 34Q-58 15 -52 6L-74 19L-57 -14Q-76 -12 -92 -20Q-63 -30 -59 -44L-80 -43Q-56 -51 -47 -68L-49 -83Q-35 -65 -21 -73Q-14 -81 -3 -101L1 -78Q14 -77 33 -94L25 -70Q45 -69 52 -77Q52 -58 43 -50Q56 -42 68 -45L46 -25L59 3L34 -19L19 -15L-3 15L-30 6Z',shadow,backlit,1.3);
  P('M-71 -26L-38 -45L-49 -62L-29 -48L-15 -68L-9 -55L23 -77L7 -54L47 -63L-17 -32Z',shade);
  P('M-39 -22Q-69 -20 -99 7L-46 -15L-74 11Z',shadow)
 }else{
  P('M-47 35Q-68 23 -73 -7Q-64 -1 -57 -10Q-91 -60 -42 -71Q-13 -87 21 -70Q44 -64 60 -34Q32 -46 56 -12Q-15 4 -47 35Z',shadow,backlit,1.6);
  P('M-53 -9Q-100 -30 -112 -64Q-97 -37 -72 -51Q-112 -72 -82 -107Q-79 -73 -25 -60Z',shadow,metal,2);
  P('M-64 -27Q-47 -78 -10 -67Q-31 -66 -38 -48L-5 -59Q-27 -39 -64 -27Z',shade);
  P('M-46 -69Q12 -93 48 -46Q10 -75 -46 -69Z',metal)
 }
 P('M-52 -13Q-31 -25 44 -33L48 -9L-50 13Z',red?'#31546e':'#193042',backlit,1.6);
 P('M7 -23L43 -29L47 -12L10 -5Z',lin(8,-5,48,-31,metal,ice,shade),snow,1);
 P('M21 -4L38 -2L32 2Z',ice);
 line([36,-21,25,-14],ink,2);
 P('M-23 -4L2 -13L-3 19L-12 9L-9 24L-27 21Z',shadow);
 P('M-27 2L-15 11L-22 8Q-15 29 -41 39L-30 18L-58 42L-47 13Z',ink);
 P('M12 -3Q24 6 14 29L9 16L4 29L-3 -7Z',shadow,shade,1);
 P('M20 2Q32 5 38 0L32 6L27 6Z',mint);
 P('M-46 5L-20 28L10 48L41 43L46 65L7 86L-54 55Z',red?'#821d32':cloth,red?'#ff6469':backlit,2);
 P('M-38 17Q12 62 44 48Q26 73 -38 17Z',red?'#cf2842':shade);pop()
}
// Sleeves are attached at both ends so the hand can stay on the shoulder
// while either figure moves.
function sleeve(x,y,u,v,r,color=cloth,wrap=false){
 const h=hypot(u-x,v-y);save(x,y,atan2(v-y,u-x),1);
 P('M-9 '+-r+' Q'+h*.62+' '+(-r*1.21)+' '+(h+9)+' '+(-r*.64)+' L'+(h+15)+' '+(r*.65)+' Q'+(h*.73)+' '+(r*.77)+' '+(h*.68)+' '+(r*1.1)+' L-7 '+(r*.96)+' Q'+(-r*1.4)+' 0 -9 '+-r+'Z',color,metal,1.6);
 P('M0 '+(-r*.85)+'L'+h+' '+(-r*.5)+'L'+(h*.56)+' '+(-r*.28)+'L'+(h*.63)+' 0Z',shade);
 P('M0 0L'+(h*.72)+' '+(.5*r)+'L'+(h*.56)+' '+r+'L-7 '+r+'Z',shadow);
 if(wrap){
    for(let i=0;i<8;i++){
      const a=i/8*h*.76+.14*h,w=(.93-i*.036)*r;
      const drift=sin(i*2)*w*.36;
      P('M'+a+' '+(-w)+'l'+(w*.21+drift)+' '+(w*2)+' l'+(h*.11)+' -1l'+(-w*.26-drift)+' '+(-w*2)+'Z',lin(0,-w,0,w,shade,i%2?metal:'#556e89',cloth));
      line([a,-w,a+w*.25,w],shadow,1.5)
    }
 }
 pop()
}
function sick(t,rise){
 // bent knee and folded trailing leg
 save(681,1070,0,1.14);
 P('M-17 -52L80 -70L127 -39L172 35L218 55L207 83L53 79L-3 47Z',shadow,metal,2);
 P('M118 2L167 24L185 53L168 60L121 26Z',shade);
 sleeve(19,5,-99,-48-82*rise,51,cloth);
 sleeve(-99,-48-82*rise,-134,55,34,shadow,true);
 P('M-119 23L-107 65L-112 88L-196 87L-208 76L-156 41Z',shadow,metal,2);
 P('M-125 50L-177 73L-154 53Z',shade);pop();
 const ang=-.65+.54*rise;
 const x=699,y=1048-55*rise;
 const sx=x+180*sin(ang),sy=y-180*cos(ang);
 save(x,y,ang,1.23);
 P('M-44 -153L-64 -128L-47 -40L-78 27L-6 34L22 23L95 45L63 1L63 -99L30 -165Z',shadow,metal,2);
 P('M-57 -104L-7 -146L34 -139L61 -69L44 -36L-39 -25Z',cloth,shade,2);
 for(let i=0;i<3;i++)P('M-39 '+(-110+i*34)+'l84 -10l11 30l-92 10Z',shade,shadow,2);
 P('M-58 -23L56 -34L62 -13L-65 -1Z',ink,metal,2);
 P('M-58 -23Q14 -27 63 -36L72 -7L32 -24L52 -16Q12 -16 -2 -1L22 -8L-27 12L-7 12L-55 23Z',shadow);
 P('M43 -107L88 -143L109 -132L74 -35L52 -36Z',shadow,metal,2);
 pop();
 const neckX=x+244*sin(ang),neckY=y-244*cos(ang);
 scarf(t,neckX+32,neckY, -.68,false);
 profile(neckX,neckY,-.82+.58*rise,-1,1.21,t,false);
 const ex=sx+116,ey=sy+95;
 sleeve(sx+14,sy,ex,ey,42,cloth);
 sleeve(ex,ey,797,1145-11*rise,26,shadow,true);
 save(60,-11*rise);P('M704 1131L749 1123L766 1146L794 1155L789 1162L715 1161Z',shadow,metal,1.8);
 pop();return [sx,sy]
}
function rescuer(t,x,y,sx,sy,rise){
 const brake=S(t,.43,.85),reach=S(t,.72,1.4),lunge=1-brake;
 save(x,y);
 // rear foot and shin
 sleeve(-7,1,-101,111+76*rise,46,shadow);
 sleeve(-101,111+76*rise,-223,143+76*rise,32,cloth,true);save(0,76*rise);
 P('M-209 113L-214 88L-239 64L-252 72L-260 153L-228 171L-204 162Z',shadow,metal,2);
 pop();
 // front leg
 sleeve(18,16,134,-27,46,shadow);
 sleeve(134,-27,145,123+rise*76,32,cloth,true);save(-20,76*rise);
 P('M143 105L184 95L198 134L237 146L236 162L145 162Z',shadow,backlit,2);
 pop();P('M144 -56L173 -42L162 -14L117 0L99 -22Z',metal,shadow,3);
 const lean=.17+reach*.14-.19*rise-.34*lunge;
 const nx=sin(lean)*248,ny=-cos(lean)*248,shx=sin(lean)*163,shy=-cos(lean)*163;
 save(0,0,lean);
 // split coat tails
 P('M-33 -177Q-121 -148 -164 -51L-261 21L-168 -12L-225 59Q-115 30 -61 14L-98 77L64 32L47 -163Z',lin(0,-153,-12,25,shade,shadow,'#050917'),backlit,2);
 P('M-69 -131L-150 -36L-199 -6L-138 -29L-162 9L-107 -43Z',shade);
 P('M-42 -199L2 -220L66 -179L76 -92L56 -26L-47 -18L-73 -99Z',cloth,metal,2);
 P('M-46 -197L-10 -216L22 -211L66 -141L68 -72L15 -100Z',shade,backlit,1.2);
 for(let i=0;i<3;i++){
   const h=-126+29*i;
   P('M-64 '+h+'l125 13l-2 23l-117 -9Z','#172844',shadow,3)
 }
 P('M-141 28Q-72 -7 -54 -91L-36 13L-65 -7L-49 23L-85 17L-114 29L-92 11Z',cloth);
 P('M-55 -131L-72 -50L-167 29Q-71 -30 -55 -131Z',metal);
 P('M-26 -45L20 -19Q-21 -12 -60 7L-76 21L-34 7L-85 62L-51 49L22 28Z',shadow);
 P('M-56 -28L59 -22L59 -1L-56 -2Z',shadow,metal,2);
 P('M-85 -53L-31 -49L-30 -8L-81 -6Z',shade,ink,4);
 P('M-82 -48L-34 -43L-56 -27Z',metal);pop();
 scarf(t,nx-33,ny-7,1,true);
 profile(nx,ny,.05+reach*.39-.57*rise,1,1.26,t,true);
 // reverse grip parry
 const ex=shx-111,ey=shy-54,hx=ex-23,hy=ey-119+reach*46;
 sleeve(shx-16,shy,ex,ey,43);sleeve(ex,ey,hx,hy,26,shadow,true);
 save(hx,hy,-.4+.88*brake-.38*rise+.16*sin(t*4),1);
 P('M-11 0L-10 -240L0 -288L11 -248L10 0Z',lin(-11,0,11,0,backlit,shade,ice,white),ice,2);
 P('M0 5L0 -284L9 -244L7 0Z',white);
 P('M-33 -27L30 -27L30 -13L-33 -13Z',gold,shadow,2);
 P('M-10 -12L9 -12L9 73L-11 73Z',shadow,metal,3);dot(0,0,21,cloth,28);
 for(let i=0;i<4;i++){let y=i*9-15;P('M-19 '+y+'q7 -4 23 -2l4 4l-3 5l-20 1Z',shade,shadow,2)}
 P('M-4 -9L15 -13L15 0L0 8L-8 7Z',cloth,metal,1);pop();
 // reaching arm
 const extend=reach*(1-S(t,2.13,2.73));
 const px=lerp(shx+118+rise*71,sx-x,extend),py=lerp(shy+55-rise*86,sy-y,extend);
 const ax=shx+(px-shx)*.48-19,ay=shy+(py-shy)*.38+73;
 sleeve(shx,shy,ax,ay,38);
 sleeve(ax,ay,px,py,27,cloth,true);
 save(px,py,.24,1);P('M-19 -17L26 -21L54 -13L45 -7L55 7L42 20L-18 17Z',cloth,mint,2);
 for(let i=0;i<4;i++)line([10,-13+i*8,46,-7+i*7],metal,2);pop();pop();
}
function heal(t,sx,sy){
 let a=S(t,1.16,1.66)*S(t,2.78,2.19);
 if(!a)return;
 save(sx,sy,0,1,1,a);
 glow(0,0,400,'#22ff9d',.56);glow(0,0,119,'#1aff68',1);
 for(let i=0;i<52;i++){
   const f=fract(t*1.11+R(i)),angle=t*(3.45+R(i)*3)+i,r=f*187;
   save(0,0,angle,1,.45+.54*R(119+i),1-f);
   blade(u=>[(r+u*73)*cos(3*u),(r+u*73)*sin(3*u)],1+9*R(i+26),i%3?mint:'#1fff96',34);
   pop()
 }
 glow(0,0,72,ice);star(0,0,35,ice);
 for(let i=0;i<113*quality;i++){
   let f=fract(R(i)+t*(.33+.52*R(i+53))),x=sin(i*9+t*2)*f*282,y=-f*514;
   glow(x,y,12,'#27ff88',1-f);dot(x,y,(1-f)*3.3,ice)
 }
 pop();
}
scenes.Rescue=(t,d)=>{
 const rise=S(t,1.79,2.73),brake=S(t,.12,.76),pulse=gauss(d,.09);
 base(t,'#256d9b',.26+.54*pulse,1.14-t*.038);
 glow(439,737,625,'#41b2ef',.44);glow(378,860,509,mint,.32*S(t,1.36,2));
 rain(t,.42);
 const zoom=1.02+.32*S(t,.92,2.38)+.58*(1-S(t,0,.62));
 save(450-140*(1-brake),1040+92*S(t,1.1,2.5),0,zoom,zoom);c.translate(-450,-1039);
 glow(458,777,600,'#209ef6',.3,427);
 dot(445,1169,428,'#010313ab',20);
 for(let i=0;i<46;i++){
   const k=fract(R(i)+t*.95);
   save(100+R(i+51)*761,1168+R(i+41)*44,0,1,1,1-k);ring(0,0,k*42,.18,backlit,3);pop()
 }
 // crossing trails converge on the block
 for(let i=0;i<76*quality;i++){
  const y=504+R(i)*656,x=185+R(i+70)*864-312*brake;
  save(0,0,0,1,1,gauss(t-.52,.23));line([x,y,x+378,y-69],i%2?'#baf5ff91':'#45d6ff61',R(i+30)*5);pop()
 }
 const [sx,sy]=sick(t,rise);
 const x=291+900*(1-brake)-20*rise,y=1002-155*(1-brake)-76*rise;
 rescuer(t,x,y,sx,sy,rise);
 const fx=267,fy=472;
 if(d<.31){
   save(fx+(d<0?d*737:d*1130),fy+(d<0?d*701:-d*1150),.81+max(d,0)*16,1);
   P('M-246 -2L-64 -17L0 0L-64 17Z','#ff9e65',white,1.5);
   P('M-220 0L-64 17L0 0Z','#ae3a25');
   P('M-33 0L-660 -12L-137 5Z','#ff6f376e');pop()
 }
 glow(fx,fy,320,'#ff912a',pulse);star(fx,fy,144,snow,pulse);spray(fx,fy,d,gold,148,.84);
 heal(t,sx,sy);
 pop();
 ash(t,mint,.47)
};

function vortex(x,y,t,k,burst=0){
  const cyan='#50eaff',blue='#087af3',aqua='#bdfdff';
  save(x,y,0,k,k);glow(0,0,430,blue,.59);glow(0,0,248,cyan,.94);
  // Overlapping wind shear on the surface of an illuminated sphere
  const r=111;
  dot(0,0,r,rad(-17,-34,r*1.41,white,aqua,cyan,'#0977e7','#2f40d2'));
  for(let i=0;i<140*quality;i++){
    const a=R(i)*T+t*(1+R(i+301)*3),angle=R(i+25)*T+12*t*(i%2?1:-1);
    const r=66+R(i+527)*69;
    let h=sin(i*4.5+t*2.7)*.78+.1;
    const fn=u=>{let f=angle+u*(1.9+R(i)*1.24),x=cos(f)*r,y=sin(f)*h*r;
      return [cos(a)*x-sin(a)*y,sin(a)*x+cos(a)*y]};
    blade(fn,1+R(i+461)*6,i%5===0?'#0068d999':i%3?'#ffffffb6':'#b1fdffe3',21)
  }
  glow(-14,-16,112,ice,.8);ring(0,0,111,1,'#ffffffaa',3);glow(0,0,192,cyan,.25,35);
  for(let i=0;i<12;i++){
    const a=R(i)*T+t*(.4+i%4),r=115+38*R(i+9)+burst*86;
    save(0,0,i*3+.4*t,1,.65+R(i)*.35);
    blade(u=>[cos(a+u*5)*r,sin(a+u*5)*r],i%2?3:1.5,ice,43);pop()
  }
  pop()
}
function windDisc(t,q,k,opacity){
  save(0,0,-.66+.23*sin(t*2.8),k,k*(.61+.15*cos(t*4.4)),opacity);
  const a=t*3.1+q*q*3.1+6*S(t,2.65,3.54);
  for(let j=0;j<4;j++){
    save(0,0,a+j*PI/2,1);
    // A widening blade and two contrails cut the revolved plane.
    const tip=474-46*sin(2*t+j*PI/2);
    glow(192,2,317,'#6adaff',.53,79);
    for(let i=0;i<19;i++){
      const n=R(i+j*33),x=tip+R(i*41)*133-108,h=n*88-49;
      blade(u=>[u*x, h+u*u*72-u*u*u*133+18*u*sin(6*u+t*4+i)],R(i+17)*10+1,i%3?'#95ecff74':'#ffffff81',19)
    }
    const p='M0 -88C163 -70 248 38 '+tip+' -74Q297 62 192 61L102 132Q83 56 0 52Z';
    P(p,lin(0,-82,0,115,'#53e1ff80',ice,white,'#8ee9ffcb','#007deeff'),white,3);
    P('M121 105Q214 20 '+(tip-12)+' -65L168 60L109 135Z','#caf7ff');
    P('M42 -67Q227 26 '+tip+' -74Q326 -9 167 15Z','#ffffff');
    P('M147 52L309 12L220 43Z','#309bff');
    for(let i=0;i<6;i++){
      const r=281+R(i+55)*236;
      blade(u=>[r*cos(-u*1.26-.16),r*sin(-u*1.26-.16)],3*R(i)+1,i%2?'#8edbff7d':'#fffdfdbd',22)
    }
    pop()
  }
  pop()
}
scenes.Rasenshuriken=(t,d)=>{
 const blue='#12bbff',charge=S(t,.07,1.31),form=S(t,1.04,2.11),throwing=S(t,2.91,3.56),pulse=gauss(d,.4);
 base(t,'#1ea7c9',.18+.16*charge+.61*pulse,1.09-.078*S(t,1,2.76)+.13*throwing);
 let x=450-86*sin(throwing*PI),y=843-166*S(t,0,1.91)+288*throwing-50*sin(throwing*PI);
 const k=(.084+.94*charge+.07*sin(5*t))*(1+.2*S(t,2.3,2.91)-.89*throwing);
 // low spirals, grit and lifted stone
 save(450,1128,0,1,.19,charge);
 for(let i=0;i<45*quality;i++){
   let r=(131+R(i)*372)*(1+S(t,3.36,4.52)*1.85),f=R(i+25)*T+t*(i%3+2)+throwing*2;
   blade(u=>[cos(f+u*2)*r,sin(f+u*2)*r],2+R(i)*16,i%3?'#77cdff72':'#c6fbffcc',23)
 }pop();
 for(let i=0;i<96*quality;i++){
   const h=fract(.41*t+R(i)),a=i*3+t*4,v=R(i+19)*.9;
   let r=357+150*cos(h*4)+h*110+320*S(t,3.49,4.23);
   save(450+cos(a)*r,1153-h*(457+437*v)+94*sin(a),h*7+i,(1+R(i+8)*11)*charge,undefined,sin(h*PI));
   P('M-1 0L-.22 -1L1 -.43L.73 .4L-.7 1Z',ink,ice,.13);pop()
 }
 save(x,y,0,1,1,1-S(d,.08,.54));
 for(let i=0;i<92*quality;i++){
   let z=R(i+343),a=R(i)*T+t*(2+3*z),start=fract(.92*t+R(i+997));
   let r=78+start*704;
   blade(u=>{const h=a+.48*u,r1=r+u*200;return [cos(h)*r1,sin(h)*r1*(1.32-.55*charge)]},z*3+.5,i%2?'#99e3ff62':'#8de4ff32',12)
 }
 if(form>0)windDisc(t,form,k*form,form*.94);
 vortex(0,0,t,k);pop();
 if(d>-.12){
   const f=clip((d+.12)/.77),r=5+423*ease(f);
   const v=1-S(d,.7,1.54);
   save(x,960-133*f,0,1,1,v);
   dot(0,0,r,rad(-21,-43,r*1.08,'#ebffffee','#4fdaffb9','#d5ffffd6','#77efffd6','#087aff32'));
   vortex(0,0,t,.34+r/178,.18);
   for(let j=0;j<66*quality;j++){
     let a=t*6+R(j)*T,r2=r*(.91+R(429+j)*.5);
     save(0,0,j*.611+t*.36,1,.2+.8*R(j+7));
     blade(u=>[cos(a+u*3)*r2,sin(a+u*3)*r2],1+R(j)*12,j%3?'#bcfcffba':'white',34);pop()
   }pop();
   shock(d,x,y,blue)
 }
 ash(t,ice,.63)
};

return draw;
}
return {cfg,create};
})();
