// Special attacks. All motion is a function of scene time, including debris and brush scatter.
(function(){
 const {PI,sin,cos,pow}=Math,T=2*PI;
 const clamp=x=>Math.max(0,Math.min(1,x)),out=x=>1-(1-clamp(x))**3;
 function tools(c){
   function pose(x,y,r=0,s=1,h=s,alpha=1){
     c.save();c.translate(x,y);c.rotate(r);c.scale(s,h);c.globalAlpha*=clamp(alpha);
   }
   function glow(x,y,r,col,a){
     if(r<=0||a<=0)return;
     pose(x,y,0,1,1,a);
     c.globalCompositeOperation='lighter';
     const g=c.createRadialGradient(0,0,0,0,0,r);
     g.addColorStop(0,col);g.addColorStop(.25,col+'88');g.addColorStop(1,col+'00');
     c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);c.restore();
   }
   function path(d,col){c.fillStyle=col;c.fill(new Path2D(d));}
   function oval(x,y,r,h,col,w=0,start=0,end=T){
     c.beginPath();c.ellipse(x,y,r,h,0,start,end);
     if(w){c.lineWidth=w;c.strokeStyle=col;c.stroke();}
     else {c.fillStyle=col;c.fill();}
   }
   function star(x,y,r,col){
     glow(x,y,r*1.45,col,.42);
     pose(x,y,0,r);c.fillStyle='#fffffc';c.beginPath();
     c.moveTo(-1.6,0);c.quadraticCurveTo(0,.034,0,-.8);c.quadraticCurveTo(0,.034,1.6,0);
     c.quadraticCurveTo(0,-.034,0,.8);c.quadraticCurveTo(0,-.034,-1.6,0);c.fill();c.restore();
   }
   function streak(x,y,l,h,col){
     c.beginPath();c.moveTo(x,y);c.lineTo(x+l*.23,y-h);c.lineTo(x+l,y);
     c.lineTo(x+l*.23,y+h);c.fillStyle=col;c.fill();
   }
   return {pose,glow,path,oval,star,streak};
 }

 // Tapered sumi ink around a triple spiral. Negative cuts keep the seal legible under strong bloom.
 const scripts=[
   'M-12 0Q-5 -7 13 -4L1 -1L0 6L20 4Q13 10 5 10Q18 19 23 14L18 24Q7 22 0 11Q-2 26 -20 29L-5 11L-21 13L-14 8L-5 7L-4 0Z',
   'M-16 -2L-10 -4L-8 22L5 20L-13 30ZM-5 -2L17 -6L16 -2L2 0L4 10Q19 3 19 10L5 15L6 21L15 25L6 28L-1 26L0 4Z',
   'M-16 0L-8 2L-12 6L-18 4ZM-13 23L-6 7L-8 25L-15 29ZM-5 0Q14 -9 19 -1L6 1L4 6L16 4L9 10Q13 20 24 27L12 25L5 14Q5 23 -6 28L1 11L-6 10L0 8L1 1Z'
 ];
 const ink=i=>typeof scripts[i]==='string'?(scripts[i]=new Path2D(scripts[i])):scripts[i];

 CineScenes.flash=function(c,t,a){
   const {pose,glow,path,oval,star,streak}=tools(c),R=a.rand,tex=a.image('kunai');
   const p=out((t-1.82)/.62),z=out((t-3.52)/.51),d=t-3.52;
   function blade(x,y,angle,s,roll,alpha){
     pose(x,y,angle,s,roll*s,alpha);
     glow(-72,0,307,'#ffb541',.39);
     if(tex)c.drawImage(tex,-300,-100,600,200);
     else{
       path('M-282 0L-90 -32Q-63 -63 -116 -98Q-24 -64 -28 0Q-24 64 -116 98Q-63 63 -90 32Z','#1e2130');
       path('M-282 0L-90 -32L-60 -18ZM-282 0L-90 32L-60 18Z','#e7efff');
       c.fillStyle='#ffcb70';c.fillRect(-26,-27,197,54);
       oval(231,0,35,35,'#201e27',26);
       for(let j=0;j<4;j++){pose(10+42*j,-11);c.fillStyle='#24160b';c.fill(ink(j%3));c.restore();}
     }
     path('M-283 0L-92 -31L-64 -21L-92 -28ZM-284 0L-84 30L-71 20L-89 27Z','#fffad3');
     path('M-116 -98Q-42 -67 -29 -3Q-53 -73 -116 -98Z','#ffe79a');
     oval(231,3,44,44,'#ffcb71',2,3.55,5.25);
     const u=(t*1.65)%1;
     star(-273+190*u,-27*u,36*sin(PI*u),'#fffbc8');
     c.restore();
   }
   function seal(y,scale,aspect,alpha,progress){
     pose(0,y,0,scale,scale*aspect,alpha);
     glow(0,0,485,'#ff8e14',.68);
     oval(0,0,269,269,'#120903c9');
     for(let i=0;i<8;i++){
       let r=[65,71,143,148,212,217,264,270][i],start=t*.26+i;
       oval(0,0,r,r,i%2?'#ff8a17':'#fff79a',i%3?2:5,start,start+T*progress);
     }
     for(let i=0;i<3;i++){
       pose(0,0,i*T/3-t*.49);
       path('M-8 -14C19 -85 112 -54 134 0C86 -40 33 -42 12 -14Q58 -18 50 18Q44 -4 0 0Z','#ffe786');
       c.restore();
     }
     for(let i=0;i<96*progress;i++){
       pose(0,0,i*T/96+t*.22);
       streak(271,0,8+R(i)*25+(i%8?0:68),1+R(i+80)*3,'#ffcd56');
       if(!(i%4)){
         pose(0,165,Math.PI,1+R(i)*.27,-1);c.fillStyle='#ffe793';c.fill(ink(i%3));c.restore();
         if(!(i%8)){
           path('M0 221L15 239L0 260L-15 239Z','#ffb127');
           path('M0 227L6 239L0 249L-6 239Z','#180903');
         }
       }
       if(!(i%2)){c.fillStyle='#ffe696';c.fillRect(225,0,i%4?21:8,2);}
       c.restore();
     }
     c.restore();
   }
   function flight(u,k){
     const x=out(u/.64),cut=clamp((u-1.25)/.57),q=cut**3;
     const ang=-.46-(1-x)*5.85+.22*sin(u*1.94)-q*7.42;
     const s=.45+.77*x+.17*u-.84*q;
     const roll=.75+.25*cos(u*5.45);
     blade((x-1)*485+q*65,-95-235*(1-x)+153*q,ang,s,roll,k);
   }
   if(t<1.82){
     const sc=.58+.5*out(t/.68);
     seal(-77,sc,1,.6*clamp(t*4),out(t/1.3));
     for(let i=0;i<5;i++){
       pose(0,-65,.29+i*.11,1,1,.6*clamp((1.1-t)*2));
       streak(-900,340*R(i)-168,1420,2,'#ffd04f');c.restore();
     }
     if(t<.68||t>1.41)for(let i=4;i>0;i--)flight(Math.max(0,t-i*.032),.12);
     flight(t,1);
   }else{
     // The point stays pinned to its mark as the haft settles.
     const y=275,engage=clamp((t-1.82)*14),back=clamp((t-1.93)*3);
     seal(y,1.52*p,.225,.95*(1-z),p);
     seal(-56,.48+.58*back,1,back*(1-z),out((t-2.1)/1.07));
     for(let i=0;i<92*a.quality;i++){
       const v=clamp((t-1.82-R(i)*.16)/(.9+R(i+4))),angle=R(i+11)*T;
       const x=sin(angle)*out(v)*490;
       pose(x,y-760*v*(1-v)*(1+R(i+3))+cos(angle)*58,angle+v*4,1,1,(1-v)**2);
       streak(0,0,2+R(i+88)*17,1+R(i+44)*5,'#ffcd60');c.restore();
     }
     glow(0,y,470,'#ffbd23',1-p+z*.55);
     pose(0,y,-.19+.075*(1-p)*sin(t*57),1,1,1-z);
     blade(0,-254,-PI/2,.9,1,engage);c.restore();
     for(let i=0;i<4;i++){
       const u=(t-2.51-.22*i)/.33;
       if(u<=0||u>=1)continue;
       pose(0,-60,1.3+i*2.37,1,1,sin(u*PI));
       glow(260,0,222,'#ffac1d',.87);star(260,0,58,'#ffde63');
       streak(-920,0,1180,4,'#ffffe9');c.restore();
     }
     if(t>3.14){
       pose(0,-34,-.88,1,1,out((t-3.14)*3)*clamp((4.8-t)*1.9));
       for(let i=0;i<50*a.quality;i++){
         const yy=(R(i+52)-.5)*(40+850*z);
         streak(-1300+R(i+81)*700+z*840,yy,1190,1+R(i+31)*3,i%4?'#ffe595':'#fff');
       }
       const w=2+80*(1-z)*out(d*28);
       streak(-1300,0,3450,w*1.7,'#ff8e18');
       streak(-1300,0,3450,w,'#fff6ac');
       star(-420+z*1680,0,160,'#ffe16a');c.restore();
     }
     if(d>0){
       glow(0,0,1400,'#ffcb51',2*(1-z));
       const u=out(d/.49);
       for(let i=4;i>=0;i--){
         const v=u-i*.04-.02*d*d;
         blade(620*(1-v),-760*(1-v)-50+95*d,-.44-.19*d,1.62-.15*d,1,i?.14*(1-u):1);
       }
     }
   }
   for(let i=0;i<145*a.quality;i++){
     const x=R(i+40)*940-470,y=730-((R(i)*1500+t*(80+R(i)*228))%1500);
     pose(x,y,.41,1,1,.4+.4*sin(i+t*3));
     streak(0,0,4+10*R(i+33),.75+R(i)*2,'#ffdf79');c.restore();
   }
 };

 CineScenes.bomb=function(c,t,a){
   const {pose,glow,path,oval,star,streak}=tools(c),R=a.rand;
   const charge=out(t/2.39),squeeze=out((t-2.37)/.48),launch=clamp((t-2.94)/.61)**.6;
   const y=-95+80*squeeze+150*launch, r=(4+198*charge-124*squeeze)*(1-.84*launch);
   const d=t-3.55,blast=out(d/.97),after=clamp((d-.7)/.85);
   const cols=['#ff1674','#3495ff','#b644ff','#fb6dcc'];
   function rad(x,y,r,stops){
     const g=c.createRadialGradient(x,y,0,x,y,r);stops.forEach(([s,v])=>g.addColorStop(s,v));return g;
   }
   function shards(x,y,dist,s,angle){
     pose(x,y,angle,s);
     path('M-16 -7L-4 -14L10 -10L17 -2L13 5L-9 10Z','#0e0716');
     path('M-16 -7L-4 -14L10 -10L-6 -4L-9 10Z',dist?'#ff8b38':'#a255df');
     path('M-16 -7L-4 -14L10 -10L-4 -11Z',dist?'#fffbd3':'#e2cbff');c.restore();
   }
   function mote(i,k,fore){
     const u=(R(i+71)+t*.6+.32*squeeze)%1;
     const near=(i%2?1:-1)*cos(u*5.7+i);
     if((near>0)!==fore)return;
     const angle=i%2?2.45:-.7;
     const hand=i%3?1:-1;
     const theta=z=>angle+hand*z*z*4.9+R(i)*3.1+t*.9;
     const position=z=>{
       const b=r*.95+780*(1-z)**1.5,h=theta(z);
       return [b*cos(h),b*sin(h)*(.86+.4*R(i+350))+y];
     };
     const [x1,y1]=position(u),[x2,y2]=position(u-.09),[xm,ym]=position(u-.045);
     const rr=(.6+R(i+23)**4*13)*(1.27+.32*near);
     pose(0,0,0,1,1,clamp((1-u)*13)*clamp(t*5)*(1-squeeze));
     const g=c.createLinearGradient(x2,y2,x1,y1);
     g.addColorStop(0,k+'00');g.addColorStop(1,k+'ff');
     c.beginPath();c.moveTo(x2,y2);c.quadraticCurveTo(2*xm-(x1+x2)/2,2*ym-(y1+y2)/2,x1,y1);c.lineWidth=rr*.7;c.strokeStyle=g;c.stroke();
     if(rr>5)glow(x1,y1,rr*4,k,.74);
     oval(x1,y1,rr,rr,k);
     oval(x1-.12*rr,y1-.16*rr,rr*.67,rr*.67,i%2?'#ffffff':'#32195f');
     c.restore();
   }
   function orb(){
     pose(0,y,-.29,r/180,r/180);
     glow(0,0,410,'#6932fd',1);glow(-99,-60,270,'#ff196e',.78);
     glow(104,62,270,'#0076ff',1);
     oval(0,0,182,182,'#feecff',4);
     oval(0,0,180,180,rad(20,-12,208,[[0,'#000002'],[.46,'#050410'],[.66,'#24073b'],[.83,'#431466'],[.92,'#ae30be'],[1,'#eedafa']]));
     c.save();c.clip();
     for(let j=0;j<52*a.quality;j++){
       const angle=R(j+100)*T+(j%2?1:-1)*(t*(.55+R(j))+.88*squeeze);
       const radius=120+R(j)*104;
       pose(0,0,angle,1,1,.15+R(j+140)*.51);
       c.translate(0,radius);
       c.fillStyle=j%3?'#1e0a37':cols[j%4];c.beginPath();
       c.moveTo(-137,-82);c.bezierCurveTo(-75,-5,8,2,114,-53);
       c.quadraticCurveTo(0,42+21*sin(j+t*4),-137,-82);c.fill();c.restore();
     }
     oval(0,-16,144,133,rad(0,-18,149,[[0,'#030108'],[.52,'#030108fc'],[1,'#0b082000']]));
     for(let j=0;j<94*a.quality;j++){
       let v=(R(j)+t*.25)%1,theta=j*2.39+v*3.1;
       let radius=22+v*147;oval(radius*cos(theta),radius*sin(theta),1.3*v,1.3*v,'#eed5ff');
     }
     c.restore();
     // Thin, broken streams race across the front of the sphere in perspective.
     for(let j=0;j<10;j++){
       const ph=t*(1.9+R(j)*2)+j+.73*squeeze;
       pose(0,0,t*.32+sin(j)*.68+j,1,1,j%3?.83:.42);
       for(let i=0;i<5;i++){
         const end=ph+i*.29,rr=196+R(j+10)*72;
         oval(0,0,rr,rr*(.21+R(j)*.72),i===4?'#fff2fd':cols[j%4],i*.69+.25,end-.32,end);
       }
       c.restore();
     }
     star(-100+30*sin(t*4),-161,32,'#ff42ae');star(128,126,56,'#488dff');
     c.restore();
   }
   // Gathering chakra pulls material off the floor before it can become a projectile.
   if(d<0){
     glow(0,312,435,'#8316fe',charge*.48);
     for(let i=0;i<64*a.quality;i++){
       let u=clamp((t-R(i+300)*1.8)/1.8),x=R(i)*980-490;
       shards(x*(1-u*.47)*(1+launch*2),330+R(i+57)*130-pow(u,2)*470+330*launch,0,(.13+R(i+50)**4*1.74)*(1-launch),2*u+i);
     }
     if(squeeze<1)for(let i=0;i<155*a.quality;i++)mote(i,cols[i%2],false);
     if(launch>0){
       pose(0,151,.19);
       for(let j=0;j<54*a.quality;j++){
         const x=R(j)*1190-595;
         c.beginPath();c.moveTo(0,-12);c.lineTo(x,720);c.lineTo(x+R(j+39)*31,720);
         c.fillStyle=j%3?'#d645f6ac':'#fecdffec';c.fill();
       }
       c.restore();
     }
     orb();
     if(squeeze<1)for(let i=0;i<155*a.quality;i++)mote(i,cols[i%2],true);
     if(t>2.37&&t<2.94){
       const u=(t-2.37)/.57;pose(0,y,-.1,1,1,sin(u*PI));
       glow(0,0,500,'#ae42ff',.55);
       streak(-900,0,3400,4,'#ffc6ff');star(78,0,116,'#ff5ad8');
       oval(0,0,550-466*u,550-466*u,'#edc0ff',2);c.restore();
     }
   }
   if(t>2.94&&d<.21){
     for(let j=0;j<6;j++){
       const u=clamp((t-2.94-j*.075)/.36);
       pose(0,153-150*u,.23,1,.79,sin(u*PI));
       oval(0,0,800*u,800*u,'#ce76ff',13);
       oval(0,0,800*u+12,800*u+12,'#fcf2ff',3);c.restore();
     }
   }
   if(d<0)return;
   pose(0,145,0,1,1,1-after*after);
   glow(0,0,1570,'#f1cbff',3*(1-blast));
   glow(0,0,825,'#ff316a',1);
   for(let j=0;j<128*a.quality;j++){
     const ph=R(j)*T,spread=blast*(350+R(j+110)*800);
     pose(0,0,ph,1,1,1-after);
     streak(0,0,spread,2+R(j+53)**4*63,j%3?'#fb69d5':'#fff8dd');c.restore();
   }
   // Scalloped cloud silhouettes in the lee of the expanding front.
   for(let layer=0;layer<3;layer++){
     for(let j=0;j<17;j++){
       const i=j+layer*17,v=out((d-R(i+67)*.32)/(.59+R(i+91)*.54));
       if(!v)continue;
       const theta=PI+j*PI/16,dist=v*(370-layer*110+R(i)*136);
       const radius=(58+R(i+170)*87)*v;
       pose(dist*cos(theta),dist*sin(theta)-d*75,theta+PI/2+sin(i)*d*.36,radius);
       const hot=['#b0388b','#ff4e3c','#ffc84c'][layer];
       path('M-1 .36Q-1.6 -.1 -1 -.48Q-.79 -1.02 -.36 -.87Q.05 -1.37 .55 -.94Q1.27 -.85 1 -.24Q1.55 .13 .74 .73L0 2Z',after>.45?'#3c1530':hot);
       path('M-1.13 -.16Q-.9 -.55 -.57 -.44Q-.5 -.72 .1 -.57Q.67 -.92 .72 -.26Q1 .06 .76 .51Q.4 .19 .2 .64Q-.47 -.07 -1.13 -.16','#320f31');
       path('M-.94 .38Q-.54 -.38 -.29 -.09Q-.17 -.5 .28 -.09Q.79 -.28 1 .35L.58 1.25L-.48 1.19Z',['#7b203b','#ff7a28','#fff293'][layer]);c.restore();
     }
   }
   glow(0,-76,607,'#ff9b37',1.33-after);
   glow(0,-128,380,'#ffffac',1-after);
   for(let j=0;j<5;j++){
     const u=out((d-j*.13)/.96);
     pose(0,100,.05*j-.12,1,.14+.03*j,1-u);
     oval(0,0,1280*u,1280*u,'#ffffc8',28);c.restore();
   }
   for(let j=0;j<176*a.quality;j++){
     const ph=PI*R(j+85),v=out((d-.2*R(j))/.96);
     const x=cos(ph)*v*(280+R(j+10)*510),yy=100-sin(ph)*v*(320+R(j+208)*921)+d*d*295;
     if(j%5===0)shards(x,yy,1,.33+v*R(j)**3*2.5,ph+d*3);
     else{pose(x,yy,-ph,1,1,1-after);streak(0,0,16+R(j)*40,1.65,'#ffce87');c.restore();}
   }
   c.restore();
 };
})();
