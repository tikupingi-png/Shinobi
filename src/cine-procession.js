// Year 66. A bend in the road. Wind, cloth, falling oak leaves and the cat
// all use the same arrested clock. Only the approaching walk continues.
(function(){
  const {sin,cos,PI}=Math,T=2*PI;
  const {S,paint,path,veil}=CineBrush;
  const {at}=CineArms;
  const {lacquer,gold}=CineLegacy;
  const {wash}=CineClans;
  function oakLeaf(c,x,y,r,s,shade){
    at(c,x,y,r,s,s,()=>{
      path(c,'M0 5C-42 -24 -2 -17 -28 -32C-50 -54 -6 -37 -23 -59C-36 -80 -5 -64 -10 -78Q1 -107 14 -75Q11 -66 21 -70C49 -61 7 -39 28 -40C53 -31 14 -16 18 -13Q29 -9 0 5Z',shade,'#ffd582',1.8);
      path(c,'M0 20L1 -78M-21 -31L1 -15L22 -28M-17 -57L1 -37L16 -57',null,'#ffe7a7',2);
    });
  }
  function oak(c,a,f){
    const R=a.rand,{line,dot}=CineInk(c,a);
    path(c,'M-676 169Q-376 72 -336 -204L-412 -595L-466 -991H-189L-221 -437Q-92 -417 37 -583L67 -803L97 -585L629 -884L496 -729L258 -581L520 -523L195 -532Q-7 -318 -218 -331Q-205 97 -91 121L-223 114L-163 176Q-331 117 -493 200Z',
      lacquer(c,420,'#271a1e','#49302b','#1f191c','#382323'),'#d18444',5);
    for(let i=0;i<12;i++){
      const x=-362+11*i;
      line([x-27,-708,x+21,-365,x+3,-145,x+26,37,x+92,125],i%2?'#805336':'#130e1a',2+8*R(i));
    }
    for(let i=0;i<129*a.quality;i++){
      const x=-593+1295*R(i+12),y=-777+406*R(i)+68*sin(x*.016);
      dot(x,y,33+R(i+23)*92,['#433829','#6c4024','#2c3527','#90632c','#252322'][i%5]);
      if(i%3===0)oakLeaf(c,x,y+64,i+.25*sin(f*4+i),.35,'#c38b37');
    }
    path(c,'M-290 -388Q-118 -348 57 -461L161 -458L95 -449Q165 -451 288 -542L174 -449L307 -457Q149 -414 88 -433Q-92 -292 -290 -354Z','#312122');
    for(let i=0;i<92*a.quality;i++){
      const x=R(i)*1010-513,y=-527+126*R(i+31)+53*cos(x*.01);
      oakLeaf(c,x,y,PI+.77*sin(i)+.08*f,.28+.44*R(i+19),['#a15626','#e79936','#685126','#803220'][i%4]);
    }
    for(let j=0;j<21;j++)veil(c,176+cos(j*3)*321,-214+sin(j*3)*202,107,117,'#fbd99d',.12);
  }
  function cat(c,a,f){
    const {dot,line}=CineInk(c,a),k=S((f-.31)/.52);
    at(c,-22,5-27*k,.04,1,1,()=>{
      at(c,44,31,-.42-.65*k,1,1,()=>{
        path(c,'M-37 24Q4 66 66 20C97 -17 32 -77 80 -103C122 -124 151 -73 129 -58Q115 -46 105 -72Q75 -84 95 -32C150 56 26 104 -42 56Z','#efb370','#422025',5);
        path(c,'M77 -37L100 -43L94 -58L73 -55M105 -6L85 -4L90 10L107 8','#a65629');
      });
      path(c,'M-55 71Q-70 5 -34 -12C55 -59 96 -20 81 67Q46 108 -55 71Z','#ffe4b2','#371927',5);
      at(c,-11,-29,-.16+.42*k,1,1,()=>{
        path(c,'M-61 -3L-65 -74L-23 -46Q-5 -54 23 -47L68 -70L61 -16Q88 34 22 49Q-58 58 -72 22Z','#fff2d6','#5e2e28',5);
        path(c,'M-59 -59L-33 -42L-57 -21M59 -58L40 -43L56 -24','#f0997a');
        path(c,'M-43 -41Q-5 -62 44 -42L32 -24L17 -29L6 -7L-9 -29L-28 -18Z','#e48639');
        for(const z of [-1,1]){
          dot(z*32,0,13,'#301d22');dot(z*32+4,-5,4,'#ffffee');
          for(let j=0;j<3;j++)line([z*26,18+j*6,z*92,8+j*16],'#64322c',1.6);
        }
        path(c,'M-8 12H8L0 21Z','#9b453f');path(c,'M-16 27Q-7 32 0 21Q10 32 18 26',null,'#371728',2);
      });
      path(c,'M-56 12Q-15 33 32 9L25 28Q-20 45 -53 24Z','#aa2620');dot(-6,35,12,'#ffc554');
      for(const z of [-1,1])at(c,z*33,73-35*k*(z+1),-.27*z,1,1,()=>{
        path(c,'M-18 -14Q-39 19 1 17Q30 19 19 -19','#fff1d2','#6d4635',3);
        line([-8,16,-7,7],'#754c3d',2);line([3,16,5,8],'#754c3d',2);
      });
    });
  }
  function sedan(c,a,f){
    const {line,dot,ring}=CineInk(c,a),brass=gold(c);
    // Cloth sags between the stays, the long free end lifting with the chair.
    const b=sin(f*4)*25;
    line([-149,220,-149,-628],brass,12);dot(-149,-628,16,'#ffd995');
    at(c,-154,-585,-.08+.045*sin(f*5),1,1,()=>{
      path(c,'M-138 0H0V378Q-41 '+(351+b)+' -55 399L-88 371L-156 '+(399-b)+'Q-104 260 -138 0Z',
        lacquer(c,142,'#481424','#dc5838','#501427'),brass,5);
      ring(-73,186,44,'#ffd886',6);dot(-73,186,24,'#f5c087');
      line([-125,28,-14,28,-14,303],'#ffb054',3);
    });
    path(c,'M-154 -139H154V124H-154Z','#251421',brass,8);
    for(let j=-1;j<=1;j+=2){
      line([j*137,101,j*137,-120],'#b94826',21);
      path(c,'M'+(j*123)+' -113l'+(-j*64)+' 0q'+(-j*6)+' 93 '+(j*58)+' 139l'+(-j*31)+' 64h'+(j*37)+'Z','#ba3722','#d18b4c',3);
    }
    path(c,'M-197 -113Q-71 -118 0 -190Q67 -122 189 -114L164 -88H-162Z','#221622',brass,8);
    dot(0,-191,19,'#ffb351');dot(0,-203,12,'#ad4126');
    line([-177,-113,176,-113],'#aa301c',5);
    path(c,'M-168 71H171L139 177H-131Z','#782222',brass,5);
    cat(c,a,f);
    line([-522,117,512,117],'#24111a',31);line([-522,104,512,104],'#efad62',6);
    for(let j=-3;j<=3;j++)dot(j*41,118,5,'#ffcd72');
    for(let j=-1;j<=1;j+=2)at(c,j*133,154,.25*sin(f*5),1,1,()=>{
      line([0,0,0,88],brass,4);dot(0,51,13,'#ffa73a');
      path(c,'M0 63L-14 145L14 150Z','#cf3821','#ff8443',3);
    });
  }
  CineScenes.procession=(c,t,a)=>{
    const {dot,line}=CineInk(c,a),R=a.rand,f=Math.min(t,1.04);
    wash(c,a,'#3b362c91','#603e32a6');
    veil(c,137,-45,670,550,'#f8cb85',.86);
    path(c,'M0 101Q602 141 338 241Q73 360 1243 748H-1270Q-190 208 191 210Q424 187 0 101Z',
      paint(c.createLinearGradient(0,88,0,735),'#efc787','#8c583f','#281423'));
    oak(c,a,f);
    for(let i=0;i<61*a.quality;i++){
      const x=R(i)*1016-508,y=123+R(i+4)*479;
      line([x,y,x+12+49*R(i+12),y+9*sin(i)],'#63351e88',3);
    }
    for(let i=0;i<79*a.quality;i++)dot(R(i)*970-485+23*f,432-(R(i+22)*906+52*f)%906,1+3*R(i+42),'#ffe9a8');
    // Far enough away that neither version of the traveller gives away an identity.
    const step=t*6.32,h=1.02+.22*t;
    veil(c,239-41*t,131+61*t,67*h,11*h,'#1c1120',.79);
    at(c,247-41*t,132+61*t-6*sin(step)**2,0,h,h,()=>{
      for(const z of [-1,1])at(c,z*9,-59,z*.38*sin(step),1,1,()=>{
        path(c,'M-9 -45L10 -43L9 48L19 55L18 60L-7 60Z','#0b0c13','#583d37',2);
        for(let j=0;j<3;j++)line([-8,29+j*5,9,25+j*5],'#aa957b',2);
      });
      path(c,'M-23 -159Q-28 -206 3 -209Q23 -208 23 -169L36 -148L43 -82L63 -23L6 -44L-2 -67L-15 -39L-56 -37L-31 -126L-44 -153Z','#120f1a','#ffce83',1.8);
      path(c,'M-26 -139L18 -159L-10 -115L-22 -62M0 -190Q19 -178 16 -164L10 -182ZM12 -115L40 -41L19 -62Z','#302331');
    });
    at(c,-174+74*f,249+17*cos(f*6),.046*sin(f*4),1.01,1.01,()=>sedan(c,a,f));
    oakLeaf(c,213-142*f,-393+369*f,.73+f*3.94,1.08,'#d04f20');
    oakLeaf(c,316-31*f,85+341*f,-.2+f*2.7,.77,'#e39727');
  };
})();
