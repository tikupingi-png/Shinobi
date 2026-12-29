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
 for(let i=0;i<287;i++){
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
 c.fillStyle='#fbecd0';c.fillText('葉',1,-5);c.fillStyle='#0a1a2a';c.fillText('葉',0,-9);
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
 for(let i=0;i<71;i++){
   const h=349+R(i)*63,b=.76+R(i+911)*.24;
   const fn=u=>{
     const a=u*T*b*growth+R(i+12)*.15;
     let r=h+(19*cos(a*3+1)+7*sin(a*7+i*.17))*(1-u)+12*sin(a*2);
     return [cos(a)*r,sin(a)*r]
   };
   ribbon(fn,u=>(1-u*.89)*(1.5+R(i+32)*14)*(1+.43*sin(u*39+i)),i%9===1?'#522514aa':g,132)
 }
 for(let i=0;i<382;i++){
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
 save(0,0,0,1,1,.7);c.beginPath();c.arc(0,0,328,0,T);c.clip();c.drawImage(rock,-500,-805,1000,1777);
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
