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
 for(let i=0;i<164;i++){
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
const ft=Float32Array.from({length:65536},(_,j)=>R(j)-.5);
function turb(x,y){
 let a=floor(x),b=floor(y),u=x-a,v=y-b;
 u=u*u*(3-2*u);v=v*v*(3-2*v);
 let i=(a+b*256)&65535;
 return lerp(lerp(ft[i],ft[(i+1)&65535],u),lerp(ft[(i+256)&65535],ft[(i+257)&65535],u),v)
}
function column(t,h){
 const w=630,m=864,vol=createCanvas(w,m),g=vol.getContext('2d'),tex=g.createImageData(w,m),rgba=tex.data;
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
