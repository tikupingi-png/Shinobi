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
 for(let i=0;i<113;i++){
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
 for(let i=0;i<76;i++){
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
