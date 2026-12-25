/* SHINDAI event cinematics. The game has already committed the outcome. */
var MOMENTS=(function(){
'use strict';
let cv,c,territory,active=null;
const labels=[['Bloodline mastery',''],['Annexation',''],['Inheritance','']];
const {cos,sin,PI,pow,abs}=Math,T=2*PI,gold='#efbd6e',milk='#ffedc5',red='#ff5343',blue='#6edce4';
let seed=31;function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>1-(1-clamp(x))**3,sm=x=>clamp(x)**2*(3-2*clamp(x));
function save(x,y,r,k,f){c.save();c.translate(x,y);c.rotate(r);c.scale(k,k);f();c.restore()}
function alpha(a,f){c.save();c.globalAlpha*=clamp(a);f();c.restore()}
function path(d,fill,line,w=1){let p=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(p)}if(line){c.lineWidth=w;c.strokeStyle=line;c.stroke(p)}}
function circ(x,y,r,line,w=1,fill=null,a=0,b=T){if(r<0)return;c.beginPath();c.arc(x,y,r,a,b);if(fill){c.fillStyle=fill;c.fill()}if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke()}}
function ray(x,y,x2,y2,col,w=1){c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function light(x,y,r,col,a){alpha(a,()=>{let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)})}
function text(str,y,size,col,spacing=0,serif=false){c.font=(serif?'':'600 ')+size+'px '+(serif?'"Liberation Serif",serif':'"Liberation Sans",sans-serif');c.textAlign='center';c.letterSpacing=spacing+'px';c.fillStyle=col;c.fillText(str,spacing/2,y,670)}
function leaf(col){path('M0 0 Q-38 -18 -23 -65 Q15 -40 0 0',col);path('M0 0 Q-16 -23 -20 -53',null,'#210f0e',1.8)}
function blossom(x,y,r,col){save(x,y,0,r,()=>{for(let i=0;i<5;i++){c.rotate(T/5);path('M0 0 Q-15 -8 -6 -20 L0 -16 L5 -21 Q15 -10 0 0',col)}circ(0,0,3,null,0,milk)})}
function brush(r,a,b,col,n=19){for(let j=0;j<n;j++){let off=rnd()*20-10;c.beginPath();for(let i=0;i<=100;i++){let p=i/100,q=a+(b-a)*p,rad=r+off*(.08+sin(PI*p)**.6)+sin(q*5+j*.1)*2+rnd()*1.7;c.lineTo(cos(q)*rad,sin(q)*rad)}c.strokeStyle=col;c.lineWidth=.5+2*rnd();c.stroke()}}
function seal(r,t,k,col){save(0,0,t,.96+.04*k,()=>{circ(0,0,r,col,1,null,0,T*k);circ(0,0,r-7,col,2,null,PI,PI+T*k);for(let i=0;i<96;i++){c.rotate(T/96);if(i/96>k)continue;ray(0,r-12,0,r-(i%4?17:24),col,i%4?1:3);if(!(i%12))save(0,r-34,PI/4,1,()=>path('M-3 -3H3V3H-3Z',milk))}})}
function burst(t,col){if(t<=0)return;let p=ease(t/1.35);alpha(1-sm(t/1.4),()=>{for(let i=0;i<130;i++){let a=rnd()*T,r=(45+380*rnd())*p,h=(1-p)*rnd()*130+3;ray(r*cos(a),r*sin(a),(r+h)*cos(a),(r+h)*sin(a),i%4?col:milk,.6+rnd()*2.2)}});light(0,0,560,milk,.8*(1-sm(t/.35)))}
function mountain(t){for(let j=0;j<4;j++){let d='M-430 680';for(let i=-430;i<=430;i+=6){let y=110+j*82+sin(i*.018+j)*29+cos(i*.008+j*2)*56+9*sin(i*.067)+rnd()*10;d+=' L'+i+' '+y}path(d+' L430 680Z',['#273339','#1a242b','#111921','#0c1016'][j])}}
function mastery(t){let p=ease(t/1.22),u=ease((t-1.08)/.63);seal(251,t*.14,p,gold);for(let j=0;j<2;j++){let col=j?blue:red;save(0,0,j*PI+p*4+t*.12,1,()=>{let r=195-150*u;alpha(.62,()=>brush(r,0,PI*p,col));light(-r,0,88,col,.9);circ(-r,0,9,null,0,milk);for(let i=0;i<32;i++){let a=i*.098*p;save(r*cos(a),r*sin(a),a,ease((t-i*.021)/.33)*.35,()=>leaf(col))}})}
 burst(t-1.43,gold);let s=ease((t-1.4)/.6);if(s>0)save(0,0,(1-s)*1.6,s,()=>{light(0,0,213,gold,.57);circ(0,0,146,gold,2,'#130f11');for(let i=0;i<8;i++){c.rotate(PI/4);path('M0 -12 Q-90 -58 0 -133 Q42 -83 0 -12',i%2?'#a13231':'#2b666b',milk,2);path('M0 -17 Q-22 -62 0 -119',null,gold,1.8)}circ(0,0,35,gold,4,'#29130c');blossom(0,0,1.3,milk)})}
function castle(x,y,s,col){save(x,y,0,s,()=>{for(let i=0;i<3;i++){save(0,-i*35,0,1-i*.17,()=>{path('M-43 0V-38H43V0Z','#141a1d',col,2);for(let j=-3;j<4;j++)ray(j*10,-24,j*10,-7,col,4);path('M-72 -40Q-35 -31 0 -74 Q35 -31 72 -40Q52 -25 0 -26Q-52 -25 -72 -40','#181115',col,3)})}ray(0,-119,0,-160,col,3);path('M1 -159Q16 -164 35 -155L26 -139L1 -141Z',col)})}
function conquest(t){let p=sm((t-.36)/1.46);save(0,0,-.08*(1-p),.9+.1*p,()=>{let d='M-304 -56L-234 -98L-255 -174L-145 -229L-30 -201L44 -236L103 -166L209 -182L190 -95L306 -26L244 37L268 144L129 139L87 215L23 171L-68 234L-142 146L-247 153L-227 60Z';path(d,'#622729',gold,4);c.save();c.clip(new Path2D(d));let r=120+p*470;circ(-170,50,r,milk,4,territory);light(-169,50,r,blue,.42);for(let i=0;i<190;i++){let X=rnd()*600-300,Y=rnd()*480-240;save(X,Y,0,.5+rnd()*.6,()=>path('M-11 0L0 -16L11 0M-4 -9L0 -6L4 -9',null,'#0e2426',1.6))}
 for(let i=0;i<24;i++){let a=i/24;ray(-153+285*a,50-78*a+21*sin(a*T),-148+285*a,49-78*a+21*sin(a*T),milk,3)}
 alpha(1-sm((t-1)/.4),()=>path('M-30 -201L-72 -108L-15 -53L-52 29L15 97L-68 234',null,milk,5));c.restore();castle(-150,55,.8,milk);castle(140,-34,.84,p>.52?milk:'#ff977d');if(t>1.22)save(140,-38,0,1,()=>{burst(t-1.22,gold);seal(97,-t*.5,ease((t-1.22)/.5),gold)})})}
function legacy(t){let p=ease((t-.08)/1.36),w=225*p;save(0,0,-.22*(1-p),1,()=>{let g=c.createLinearGradient(-w,0,w,0);['#95552e','#ebc286','#ffe4aa','#efca95','#9c6238'].forEach((a,i)=>g.addColorStop(i/4,a));c.fillStyle=g;c.fillRect(-w,-191,2*w,382);c.save();c.beginPath();c.rect(-w,-190,2*w,380);c.clip();for(let i=0;i<2200;i++){let x=rnd()*500-250,y=rnd()*400-200;ray(x,y,x+rnd()*11,y,'#75421927',.8)}
for(let j of [-1,1]){ray(-220,j*171,220,j*171,'#7c3d2c',3);ray(-220,j*162,220,j*162,'#7c3d2c');for(let i=0;i<16;i++){let y=i*16-112;ray(j*149,y,j*(163+rnd()*45),y,'#674537',2)}} 
let q=ease((t-.78)/1.2);function grow(x,y,a,l,n){let X=x+cos(a)*l*q,Y=y+sin(a)*l*q;ray(x,y,X,Y,'#361d19',n*2);if(n>1){grow(X,Y,a-.26-rnd()*.48,l*.69,n-1);grow(X,Y,a+.31+rnd()*.45,l*.71,n-1)}else alpha(sm((t-1.4)*2),()=>blossom(X,Y,.26+rnd()*.26,'#ae3536'))}
grow(0,119,-PI/2,80,6);c.restore();
for(let j of [-1,1]){let X=j*w;ray(X,-219,X,219,'#42211c',31);ray(X,-195,X,195,'#973a2b',30);ray(X-6,-191,X-6,191,'#ec9862',5);for(let a of [-1,1])ray(X,a*190,X,a*173,gold,32)}
if(t>1.85)save(104,88,-.25,1+2*(1-ease((t-1.85)/.32)),()=>{alpha(ease((t-1.85)/.27),()=>{circ(0,0,43,'#a5221c',5);circ(0,0,36,'#a5221c',2);blossom(0,0,1.42,'#aa271c')})});if(t>2.12)save(104,88,0,.49,()=>burst(t-2.12,gold));})}
function frame(j,t){seed=123;c.fillStyle='#080b11';c.fillRect(0,0,720,1080);c.lineCap='round';save(360,465,0,1,()=>{light(0,-50,560,'#30535b',.58);mountain(t);alpha(.23,()=>{for(let i=0;i<19;i++){let y=-330+i*30;path('M-400 '+y+'q220 -45 390 0t420 0',null,'#7eb0a7',.5)}})
 for(let i=0;i<120;i++){let x=rnd()*760-380,y=(rnd()*1200-t*70+1200)%1200-520;alpha(.15+.65*rnd(),()=>circ(x+sin(i+t)*10,y,rnd()*2,null,0,gold))}
 text('S H I N D A I',-360,22,gold,5);ray(-72,-330,72,-330,gold,1);
 save(0,0,0,.93+.07*t/3,()=>[mastery,conquest,legacy][j](t));
 alpha(ease((t-.4)/.75),()=>{text(labels[j][0],370+25*(1-ease((t-.4)/.7)),62,milk,0,true);text(labels[j][1],431,18,gold,5);ray(-142,482,142,482,'#7f633d');save(0,482,PI/4,1,()=>path('M-6 -6H6V6H-6Z',gold))})});
 alpha(1-sm(t/.23)+sm((t-2.86)/.34),()=>{c.fillStyle='#050609';c.fillRect(0,0,720,1080)})}

function play(index,subtitle){
 if(HEADLESS||window.SL_AUTO||!EYEFX.on()||!labels[index])return;
 const host=document.createElement('dialog');
 try{
   if(active)active();
   labels[index][1]=String(subtitle).toUpperCase();
   territory=index===1?gwClan(gwMe()).c||'#19666a':'#19666a';
   host.id='shindai-moment';host.setAttribute('aria-label',labels[index].join(' · '));
   host.style.cssText='position:fixed;inset:0;margin:0;padding:0;border:0;border-radius:0;width:100%;height:100%;max-width:none;max-height:none;background:#050609;overflow:hidden;color:#ffedc5;z-index:2147483647;touch-action:manipulation';
   cv=document.createElement('canvas');cv.width=720;cv.height=1080;
   cv.style.cssText='position:absolute;inset:0;margin:auto;width:min(100vw,66.66vh);height:auto;max-height:100%;object-fit:contain;pointer-events:none';
   c=cv.getContext('2d');if(!c)return;
   const skip=document.createElement('button');skip.textContent='Skip  ›';
   skip.style.cssText='position:absolute;right:14px;top:max(12px,env(safe-area-inset-top));border:1px solid #edc58860;background:#110d09aa;color:#ffedc5;border-radius:25px;padding:10px 18px;font:14px sans-serif;min-height:44px';
   host.append(cv,skip);
   let raf,timer,last=-100,start;
   function stop(){
     if(active!==stop)return;
     active=null;clearTimeout(timer);cancelAnimationFrame(raf);host.remove();cv=c=null;
   }
   function draw(now){
     if(active!==stop)return;
     if(start==null)start=now;
     if(now-start>=3200)return stop();
     if(now-last>=1000/32){
       try{frame(index,(now-start)/1000);}catch(e){stop();SLERR(e,'moments');return;}
       last=now;
     }
     raf=requestAnimationFrame(draw);
   }
   active=stop;host.addEventListener('click',e=>{e.stopPropagation();stop();});
   host.addEventListener('cancel',stop);host.addEventListener('close',stop);
   document.body.appendChild(host);host.showModal();timer=setTimeout(stop,3500);raf=requestAnimationFrame(draw);
 }catch(e){if(host.isConnected)host.remove();if(active)active();SLERR(e,'moments');}
}
const fate=wtConqFate;
wtConqFate=function(v,how){
 const owner=wtConq()[v],mine=owner&&owner.by===S.village;
 const result=fate.apply(this,arguments);
 if(mine&&how==='annex'&&owner.how==='annex')play(1,vname(v));
 return result;
};
WT.conqFate=wtConqFate;
const nextLife=continueAs;
continueAs=function(){
 const old=S,r=nextLife.apply(this,arguments);
 if(r&&S!==old&&S.alive)play(2,'Generation '+S.gen+' · '+S.name);
 return r;
};
famAPI.continueAs=continueAs;
return {mastered:name=>play(0,name)};
})();
