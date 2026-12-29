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
 for(let j=0;j<135;j++){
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
