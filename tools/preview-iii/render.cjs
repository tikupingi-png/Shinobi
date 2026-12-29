/* SHINDAI • Cinematics III. Offline only. All motion is deterministic in seconds. */
const {createCanvas,loadImage,Path2D}=require('@napi-rs/canvas');
const fs=require('node:fs'),path=require('node:path');
const {PI,sin,cos,sqrt,exp,abs,hypot,floor,max,min,atan2,pow}=Math,T=2*PI;
const cfg={
 Kirin:[5.2,3.55,'Kirin','麒麟','#7ecaff',2.92],
 Rasenshuriken:[5.2,3.55,'Rasenshuriken','風遁・螺旋手裏剣','#78f7ff',2.4],
 Firestorm:[2.4,1.28,'Firestorm','連携・炎嵐','#ffae52',1.22],
 Rescue:[2.8,.72,'Last-Second Rescue','救援','#91ffcd',1.93],
 Jonin:[4,2.1,'Jōnin','上忍','#fed68d',2.76]
};
const [name,mode,...times]=process.argv.slice(2),[len,beat,title,jp,accent,hero]=cfg[name];
const out=process.env.OUT||'.',W=+(process.env.WIDTH||1080),H=Math.round(W*16/9),canvas=createCanvas(W,H),c=canvas.getContext('2d');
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
async function setup(){
 rock=await loadImage(path.join(__dirname,'../../eyefx/ravine.webp'));
 grain=createCanvas(760,1340);const a=grain.getContext('2d'),d=a.createImageData(grain.width,grain.height);
 for(let i=0;i<d.data.length;i+=4){let k=R(i)*255;d.data.set([k,k,k,255],i)}a.putImageData(d,0,0);
}
function base(t,color,pulse,zoom=1){
 box(-200,-200,1300,2000,'#030410');
 save(450,900,0,zoom,zoom,.49+.48*pulse);
 c.drawImage(rock,-497,-1030,994,1766);
 c.globalCompositeOperation='overlay';c.globalAlpha=.72;box(-600,-1100,1200,2200,color);pop();
 glow(450,875,770,color,.12+.17*pulse);
 glow(450,1174,460,color,.07+pulse*.5,55)
}
function rain(t,fac=1){
 save(0,0,0,1,1,fac);
 for(let i=0;i<490;i++){
  const z=R(i),y=fract(t*(.4+z*.91)+R(i+139))*1850-130,x=R(i+522)*1400-150-y*.16;
  const h=12+z**4*74;
  line([x,y,x-h*.16,y+h],i%6?'#88cfff42':'#e0fbff86',.46+z*z*1.8);
 }
 pop();
}
function ash(t,color,k=1,dir=1){
 for(let i=0;i<164*k;i++){
  let z=R(i+24),x=R(i)*1100-100+sin(i+2*t)*28+dir*56*t*z%156,
   y=1540-1670*fract(R(i+289)+t*(.03+.16*z)),r=.5+z**4*3;
  save(x,y,sin(i+t*2)*.7,1,1,.28+.68*sin(i+t*4)**2);dot(0,0,r,color,r*(.5+z*2));
  if(z>.86)glow(0,0,r*5,color,.42);pop()
 }
}
function spray(x,y,d,color,count=146,k=1){
 if(d<0||d>1.8)return;
 for(let i=0;i<count;i++){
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
 box(-500,-154,1000,710,lin(0,-154,0,250,'#06061700','#020211ab','#01010bfa'));
 c.textAlign='center';c.textBaseline='middle';
 const font=' "Noto Serif CJK JP",serif';
 const n=jp.length*18+32;
 for(let side of [-1,1]){save(0,0,0,side,1);
 box(n+19,0,138,1.5,lin(n,0,n+157,0,accent,accent+'00'));line([n-6,0,n+3,-4,n+12,0,n+3,4],null,0,accent);pop()}
 c.fillStyle=accent;c.font='bold 30px'+font;c.fillText([...jp].join(' '),0,0);
 c.fillStyle='#fffcf3';c.font='bold '+(end?97:60)+'px "C059",serif';
 c.fillText(title,0,end?106:74,800);
 if(end){c.font='bold 21px'+font;c.fillStyle=gold;c.fillText('K O N O H A G A K U R E',0,200)}
 pop();
}
let tick;
function draw(t){
 tick=t;let d=t-beat,sh=d>0&&name!=='Jonin'?exp(-d*10)*(name==='Rescue'?6:14):0;
 c.save();c.scale(W/900,H/1600);c.lineCap='round';c.lineJoin='round';
 box(0,0,900,1600,'#01030a');
 save(sh*sin(t*93),sh*cos(t*135));
 scenes[name](t,d);pop();
 box(0,0,900,1600,rad(450,790,958,'#03020e00',[.54,'#02010a0e'],[1,'#01030ad8']));
 save(0,0,0,1,1,.077);c.globalCompositeOperation='overlay';c.drawImage(grain,-floor(t*23)%32,-floor(t*109)%50,968,1668);pop();
 label(t);
 save(0,0,0,1,1,1-min(S(t+.02,0,.2),S(len-t,0,name==='Firestorm'?.19:.36)));box(0,0,900,1600,'#02030a');pop();
 c.restore()
}
const scenes={};
