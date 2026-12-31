// The great clan arts. All poses are sampled from film time, including on a short cast.
var CineClans=(function(){
  const {sin,cos,PI,exp,abs,sqrt}=Math,T=2*PI;
  const {clip,S,ease,frac,paint,path,veil,shards}=CineBrush;
  const {at,burst,shock}=CineArms;
  const {pulse,lacquer,gold}=CineLegacy;
  const night='#070813';
  function wash(c,a,top,base,y=-570,end=530){
    c.fillStyle=paint(c.createLinearGradient(0,y,0,end),top,base);
    c.fillRect(-a.width,-a.height,2*a.width,2*a.height);
  }
  function moon(c,a,x,y,r,tint){
    const {glow,dot}=CineInk(c,a);
    glow(x,y,r*2.7,tint,.73);dot(x,y,r,paint(c.createLinearGradient(x,y-r,x,y+r),'#fffddf',tint));
    at(c,x,y,0,r,r,()=>{
      path(c,'M-.84 -.48L-.47 -.55 -.32 -.33 -.41 -.24 -.21 .08 -.43 .04 -.51 .32 -.7 .27 -.94 -.13ZM.41 .68L.09 .48 .38 .39 .44 .23 .71 .18 .77 .36Z','#75497b26');
      path(c,'M-4 -.32Q-1.6 -.58 .32 -.28L-.66 -.21 .55 -.12Q-1 -.24 -4 .22M4 .12Q2 -.12 -.35 .29L.72 .28 .1 .4Q1 .32 4 .56','#251f4366');
    });
  }
  // An anonymous traveller, with separate hem, sash and geta.
  function traveller(c,x,y,s,t,step=0){
    at(c,x,y,0,s,s,()=>{
      for(const z of [-1,1])at(c,12*z,-89,z*step,1,1,()=>{
        path(c,'M-11 0L13 0 7 63 18 81 17 85 -7 85Z',night,'#b4a1a1',1.6);
        path(c,'M-7 54l15 -4m-15 9l15 -4m-15 10l15 -4',null,'#84768a',2);
      });
      path(c,'M-8 -176Q-22 -189 -14 -208Q4 -225 16 -206L17 -191L9 -177L30 -167L44 -97L32 -92L22 -129L39 -65L-4 -74L-12 -103L-20 -71L-47 -78L-26 -128L-37 -97L-48 -100L-32 -164Z',night,'#dfbac0',2);
      path(c,'M-31 -167L-1 -147L25 -164L-5 -137M-29 -123L22 -124L20 -116L-29 -117','#503346');
      at(c,0,-169,-.15+.12*sin(5*t),1,1,()=>{
        path(c,'M20 -8Q-21 -10 -46 -23T-115 -9Q-53 -25 -34 -9T20 4Z','#c04842');
      });
    });
  }
  CineScenes.court=(c,t,a)=>{
    const {glow,line,ring}=CineInk(c,a),k=S((t-2.95)/.64);
    wash(c,a,'#0e0a1bdc','#62469229');moon(c,a,0,-277,147,'#bc99fc');
    at(c,0,180,0,1,.42,()=>{
      glow(0,0,552,'#ceb7ff',.91);
      for(let j=0;j<3;j++)ring(0,0,254+64*j,'#c7bfff80',3);
    });
    function seat(i){
      const theta=i*T/10,x=344*cos(theta),y=180+143*sin(theta);
      const h=S((t-.22-i*.183)/.76),s=.8+.24*sin(theta);
      line([x,y,x*.48,y*.45+101+27*sin(i+t),x*(1-h),180],night,16);
      at(c,x,y,0,s,s*h,()=>{
        path(c,'M-79 0L-59 -11 -52 -116 -24 -144 -18 -164Q-43 -192 0 -231Q37 -195 18 -165L25 -141L54 -113L57 -27L84 -4Z',night,'#a08dce',2);
        path(c,'M-52 -108L-15 -39L-32 -122L1 -90L33 -139L1 -114L-22 -148M-49 -143L-13 -177L0 -222L-27 -186M-28 -44L50 -21L-10 -18','#352854');
        path(c,'M-19 -182l16 5 -4 5ZM20 -182l-16 5 4 5Z','#f3deff');
        glow(0,-177,45,'#9b69f3',.49+k*.49);
        path(c,'M-77 -15L78 -15L71 -2L-69 1Z','#201734','#c6a9ec',1.6);
      });
    }
    for(let i=5;i<10;i++)seat(i);
    traveller(c,0,188,.87,t);
    for(const z of [-1,1])at(c,0,181,0,z,k,()=>{
      path(c,'M-164 18Q-50 13 -25 -86Q-7 -117 35 -119Q-22 -98 -7 -76Q34 -51 34 -80Q49 -52 14 -32L4 3Z',night,'#998cc6',2);
    });
    for(let i=0;i<5;i++)seat(i);
  };
  // Drop the heel while the hand on the tiles is still taking the weight.
  CineScenes.titan=(c,t,a)=>{
    const {line,oval,dot}=CineInk(c,a),d=t-3.55,u=S((t-2.76)/.79);
    wash(c,a,'#691a183b','#fa6d3029');moon(c,a,185,-294,109,'#ffb566');
    const skin=lacquer(c,327,'#6b2825','#ed965c','#692023','#ffb96a');
    at(c,0,-225+69*S((t-.44)/.91),0,1,1,()=>{
      path(c,'M-237 -690L80 -690L60 -226Q179 -168 214 47L-228 16L-305 -159Z',skin,'#2d1220',6);
      for(let i=0;i<5;i++)line([-270,-373+i*28,70,-289+i*18],'#3e2131',19);
    });
    at(c,-130,-178,0,1,1,()=>{
      path(c,'M-280 85H268V359H-280Z','#321821');
      for(let x=-277;x<263;x+=43)for(let y=119;y<251;y+=58){
        c.fillStyle=(x+y)%3?'#ffa452':'#743833';c.fillRect(x,y,33,45);
        line([x+16,y,x+16,y+45],'#612c21',3);
      }
      path(c,'M-255 -76Q0 -29 206 -76Q226 26 334 84Q14 126 -399 82Z','#302533','#e9a365',6);
      for(let x=-300;x<329;x+=21){
        const y=96-x*x*.00018;
        line([x*.61,-55,x,y],'#805254',5);dot(x,y,9,night);dot(x,y,4,'#de9665');
      }
    });
    for(let i=0;i<4;i++)at(c,-304+i*122,-310+100*S((t-.6-i*.12)/.77),-.11+i*.09,1,.85+.15*sin(i),()=>{
      path(c,'M-56 -119Q-75 -14 -44 122Q-36 190 38 151Q68 128 44 -117',skin,'#4e1821',5);
      path(c,'M-32 137L-33 86Q-8 71 24 83L31 137Q-6 153 -32 137Z','#ffba82','#94392b',4);
      path(c,'M-37 51Q-6 38 34 47M-33 57L7 53',null,'#933334',3);
    });
    shards(c,a,t,-90,1.52,'#ffbb6e');
    at(c,120,295-650*(1-u),.23*(u-1),1,1,()=>{
      path(c,'M-82 -960L186 -960L157 -123Q263 -9 167 23H-357Q-411 -44 -258 -76L-116 -156Z','#351924','#ffbe83',6);
      path(c,'M-105 -285L164 -227L155 -151L-117 -164Z','#ffb077');
      path(c,'M-350 -44L-244 -79L-148 -32L-278 -21Z','#fa9964');
      for(let i=0;i<5;i++)line([-96,-322-i*31,173,-264-i*39],'#8c5050',14);
      line([-385,-2,10,-8,191,-2],'#eed196',9);
    });
    c.fillStyle='#15364e';c.fillRect(-a.width,304,a.width*2,a.height);
    oval(0,319,610,.19,'#7ecaff',.78);
    for(let i=0;i<50*a.quality;i++){
      const x=950*frac(i*.612+t*.12)-475,y=317+a.rand(i)*323;
      line([x,y,x+88*cos(i),y-6],'#f4fcff93',2);
    }
    shock(c,a,d,0,316,'#affaff');burst(c,a,d,0,302,'#ddfaff',1.36);
  };
  CineScenes.palms=(c,t,a)=>{
    const {glow,dot,line}=CineInk(c,a),R=a.rand;
    wash(c,a,'#061322bb','#101427ba');
    at(c,0,435,0,3.54,3.54,()=>traveller(c,0,0,1,t));
    for(let i=0;i<84;i++){
      const part=i%4,z=part%2?1:-1,f=Math.floor(i/4)/21;
      const x=z*(part<2?41+51*sin(PI*f):110+58*f),y=-136+f*360;
      const dt=t-.54-i*.028,off=S((t-3.33-i*.013)/.095);
      if(dt<=0)continue;
      if(dt<.15){
        const b=1-ease(dt/.15);
        line([x+z*660*b,y+220*b,x,y],'#cbf9ff',2+6*b);
        glow(x,y,80,'#8cdeff',1-b);
      }
      if(off<1){
        glow(x,y,36,'#56caff',.72*(1-off));dot(x,y,(5+3*sin(f*PI))*(1-off),'#fffdeb');
      }else dot(x,y,4,'#191028');
    }
    for(const z of [-1,1])at(c,z*205,-20+142*sin(t*9+z),z*.42,z*.76,.76,()=>{
      path(c,'M-112 1320L-74 32L-103 -40Q-124 -113 -87 -83L-52 -41L-42 -222Q-28 -244 -19 -221L-17 -267Q-2 -291 9 -266L13 -234Q28 -257 36 -232L40 -175Q58 -197 63 -164L57 11L33 88L108 1310Z',
        lacquer(c,91,'#bafcff','#508bbd','#20263f','#5dbbec'),'#dbffff',5);
      path(c,'M-20 -217L-24 -68M14 -232L10 -81M41 -166L36 -69M-53 -40Q-3 -32 -12 23M-28 -58L28 -37',null,'#1c3556',4);
    },.72*(1-S(t-3.2)));
  };
  function beetle(c,a,x,y,r,s,wing){
    const {dot,line}=CineInk(c,a);
    at(c,x,y,r,s,s,()=>{
      for(const z of [-1,1])at(c,0,0,0,z,1,()=>{
        for(let j=0;j<3;j++)line([7,j*9-8,20,j*11-10,23+5*wing,j*16-14],'#131327',2);
        line([5,-15,13,-29,21,-31],'#b2d288',1.8);
        path(c,'M1 22Q29 19 11 -7L1 -10Z','#17373b','#7bb899',1.6);
        path(c,'M6 -3Q18 7 11 13L9 4Z','#b7d758');
      });
      dot(0,-12,10,night);dot(0,-18,6,'#597b42');dot(-5,-14,2,'#e1ff9d');
    });
  }
  CineScenes.hive=(c,t,a)=>{
    const {dot,glow}=CineInk(c,a),R=a.rand,k=S((t-.45)/2.99);
    glow(0,20,525,'#7cb54d',.54);
    traveller(c,0,260,1.53,t);
    const y=275-418*k;
    at(c,0,271,0,1,k,()=>path(c,'M-329 10C-183 -14 -222 -413 0 -427C251 -434 162 -18 330 10Q0 90 -329 10',night,'#7a914e',6));
    for(let i=0;i<800*a.quality;i++){
      const v=frac(R(i)+t*.22),theta=i*2.39+v*11;
      const x=(260-172*v)*cos(theta)+16*sin(i+t*13),h=281-(281-y)*v+56*sin(theta)*(1-v)+14*sin(23*t+i);
      const s=R(i+3);
      dot(x,h,8+s*14,night);dot(x-4,h-4,2+4*s,i%3?'#355c4e':'#788f46');
    }
    for(let i=0;i<39*a.quality;i++){
      const v=S((t-i*.045)/1.78),r=i*2.4+t*2.4;
      beetle(c,a,(642-471*v)*cos(r),y+168+sin(r)*451*(1-v)+115*cos(i),r,1.6-v*1.14,cos(18*t));
    }
    const u=ease((t-3.54)/1.51);
    glow(0,y-131*u,205*u,'#cbf075',.81);beetle(c,a,17*sin(u*7),y-159*u,.27*sin(8*u),u*3.86,sin(t*16));
  };
  function wolfHead(c,a,x,y,r,s,snarl){
    const {glow,line}=CineInk(c,a);
    at(c,x,y,r,s,s,()=>{
      path(c,'M0 -104L138 -185L115 -41L159 13L131 9L153 74L114 63L101 144L59 108L0 179L-67 118L-104 139L-108 62L-149 81L-130 21L-155 19L-117 -37L-131 -187Z',
        lacquer(c,150,'#345670','#eafcff','#95b2c8','#faffff','#486884'),night,6);
      for(const z of [-1,1])at(c,0,0,0,z,1,()=>{
        path(c,'M59 -85L118 -148L90 -37ZM16 -62L106 -39L71 -29L116 -27L84 12L125 7L77 53L40 42L7 -15L73 14Z','#21304c');
        path(c,'M22 -23L87 -32Q53 3 22 -23Z','#fff2c6',night,5);glow(44,-19,42,'#fac254',.99);
        line([7,-78,9,-38,24,-10],'#506181',4);
        path(c,'M58 25L66 91L84 63L95 114L59 91L21 55Z','#688ea1');
      });
      at(c,0,54,0,1,.46+snarl*.76,()=>{
        path(c,'M-58 -11Q-1 -63 58 -11L36 66Q0 92 -39 65Z','#260e24',night,6);
        for(let i=-3;i<=3;i++)path(c,'M'+(i*14-7)+' -10l14 -1 -7 '+(abs(i)===3?41:19)+'Z','#fffddd');
        path(c,'M-30 65Q-8 12 30 65Q4 76 -30 65','#c43b4d');
      });
      path(c,'M-62 48Q-50 13 -15 -3L13 -3Q47 11 62 48L4 33Z','#cee3e5');
      path(c,'M-33 10Q0 2 33 10L0 40Z',night);
    });
  }
  CineScenes.wolf=(c,t,a)=>{
    const {glow,oval}=CineInk(c,a),d=t-3.55,u=S((t-1.08)/1.1),v=S((t-2.43)/1.12);
    moon(c,a,0,-255,215,'#739cdb');
    at(c,0,-381*u,0,1,1,()=>{
      traveller(c,0,190,.9,t);
      for(const z of [-1,1])at(c,z*225*(1-u),210-165*u,0,-z*.72,.72,()=>{
        path(c,'M-113 -56L-181 -124L-160 -52L-109 -13L-148 20L-124 24L-83 4L-43 -32L70 -19L139 21L172 13L103 -43L114 -90L12 -78Z',night,'#a4d5e5',3);
        wolfHead(c,a,94,-82,.19,.34,0);
      });
    },1-S((t-1.77)/.55));
    glow(0,-203,526,'#e5ffff',pulse(t,2.2,.37));oval(0,300,550,.14,'#81baff',v);
    at(c,0,-269+v*246+28*pulse(t,3.55,.19),0,.46+.54*v,.46+.54*v,()=>{
      path(c,'M-270 267L-206 51L-217 -104L0 -176L211 -95L187 44L261 268L128 271L75 132L0 214L-85 118L-146 273Z','#506688','#d3fdff',7);
      for(const z of [-1,1]){
        for(let j=0;j<3;j++)path(c,'M'+z*(143+j*46)+' 229q48 12 37 53l-32 19 -8 -29Z','#d4e5e3',night,5);
        wolfHead(c,a,z*(127+76*v),-14+12*cos(t*4+z),z*.49,.93,v);
      }
      wolfHead(c,a,0,-94+19*sin(t*4),-.04,1.21,ease((t-3.32)/.4));
    },S((t-1.99)/.46));
    shards(c,a,t,304,3.5,'#cdecff');shock(c,a,d,0,288,'#93b7f4');
  };
  CineScenes.petals=(c,t,a)=>{
    const {glow,line}=CineInk(c,a),d=t-3.55,R=a.rand;
    moon(c,a,-127,-292,152,'#ef92b3');glow(0,64,465,'#bd2671',.58);
    // A silk streamer's lower half falls with the first cut.
    for(const z of [-1,1])at(c,z*127,z===1?408*S(d/1.26):0,.12*sin(t*3)+.33*z*S(d/1.2),1,1,()=>{
      c.beginPath();c.moveTo(-175,84);c.lineTo(175,-56);c.lineTo(175,z*790);c.lineTo(-175,z*790);c.closePath();c.clip();
      c.translate(-z*127,0);
      path(c,'M-91 -600Q-181 -54 -91 89T-171 653L89 653Q146 198 82 29T121 -621Z',lacquer(c,134,'#682544','#cd4554','#66142c','#eb7272','#61283f'),'#ffcd97',6);
      for(let j=-1;j<2;j++)line([j*24,-337,j*31,-171,j*31+29,-87,j*31,201],'#f4af79',3);
    });
    for(let i=0;i<178*a.quality;i++){
      const h=frac(R(i)+t*(.1+.08*R(i+23))),r=R(i+8)*T+t*(1.55+R(i)*.67)+h*3;
      const size=.32+1.15*R(i+9)**3,x=cos(r)*(226+108*sin(i))+85*sin(h*9),y=528-1092*h+106*sin(r);
      at(c,x,y,r+t*2,size,size*(.55+.45*sin(i+t*4)),()=>{
        path(c,'M0 25Q-33 -6 -11 -24L-1 -17L3 -27Q34 -19 0 25',i%3?'#ffd3dd':'#f280a2','#fa94bb',1.4);
        path(c,'M0 23L-6 -10L0 12L11 -14Z','#f178a8');
      });
    }
    at(c,-53+1162*clip(d*2),0,-.38,1,1,()=>{
      path(c,'M-870 5Q-55 -15 780 -1Q47 9 -870 5','#fff5dc','#ff8bb3',3);
    },pulse(d,0,.13));
    burst(c,a,d,0,0,'#ffb2b9',.64);
  };
  CineScenes.fang=(c,t,a)=>{
    const {oval,line}=CineInk(c,a),R=a.rand;
    wash(c,a,'#02040eae','#02030ce8');
    moon(c,a,170,-234,67,'#91a7cf');
    for(let i=0;i<145*a.quality;i++){
      const x=R(i)*1100-550,y=174+R(i+3)*377,h=R(i+17)*229;
      const bend=29*sin(x*.02+t*3)+63*S((t-2.7)/.81);
      line([x,y,x+bend*.23,y-h*.6,x+bend,y-h],'#444d69',2);
      line([x+bend,y-h,x+bend+21,y-h-25],'#747a92',4);
    }
    at(c,0,0,-.32,1,1,()=>{
      const u=ease((t-3.23)/.25);
      c.beginPath();c.rect(-1090,-432,2160*u,864);c.clip();
      oval(0,0,790,.064,'#9ccfff',.74);oval(0,0,730,.012,'#f8feff',1);
      path(c,'M-940 2Q-85 -9 950 0Q-130 9 -940 2','#ffffff');
    },1-S((t-3.56)/.055));
    c.fillStyle='rgba(0,0,0,'+S((t-3.57)/.05)+')';c.fillRect(-a.width,-a.height,2*a.width,2*a.height);
  };
  CineScenes.dunes=(c,t,a)=>{
    const {line,dot}=CineInk(c,a),R=a.rand,k=S((t-2.81)/.87),close=S((t-3.49)/1.07);
    moon(c,a,106,-225,187,'#ffa257');
    function dune(y,w){
      at(c,0,y,0,1,w,()=>{
        path(c,'M-1600 150Q-661 -278 0 -29T1600 -36V1200H-1600Z',
          paint(c.createLinearGradient(0,-187,0,432),'#ffd381','#ad582c','#45182b'),'#ffdf95',5);
        for(let i=0;i<17;i++)at(c,0,i*16,0,1,1,()=>{
          path(c,'M-840 -117Q-510 -220 0 -28T1140 -110',null,'#ffd77d40',2);
        });
      });
    }
    dune(52,.81);traveller(c,0,269,.85,t);
    for(let i=0;i<5;i++){
      const z=i%2?1:-1,u=S((t-.18-i*.24)/1.91);
      at(c,z*(408-i*60)*(1-.46*k),355+782*close,-z*(.04+(.73-i*.13)*k),-z*(.64+i*.035),u*(.87+.22*sin(i)),()=>{
        path(c,'M-81 257Q-152 -217 -90 -410C-38 -758 319 -784 163 -596Q45 -491 106 -319Q193 -145 161 251Z',
          lacquer(c,142,'#63201b','#c17335','#ffcd70','#e28a42','#8d3c28'),'#ffcc7b',4);
        for(let j=0;j<14;j++)at(c,0,0,0,1,1,()=>{
          c.translate(-72+j*9,j*3);
          path(c,'M154 -677C-124 -542 96 -310 8 -24',null,'#fdc5716b',2);
        });
        for(let j=0;j<55*a.quality;j++){
          const v=frac(t*.61+R(j+3));
          dot(109+77*R(j)+22*sin(v*7),-649+v*747,5*R(j+1),'#ffbc5f');
        }
      });
    }
    dune(432-389*close-193*pulse(t,3.69,.36),.59);
    for(let i=0;i<126*a.quality;i++){
      const x=1110*frac(R(i)+t*.29)-555,y=313-339*close+R(i+6)*118;
      line([x,y,x-9-77*R(i+9),y+5],'#ffe5ac87',2);
    }
  };
  CineScenes.iceage=(c,t,a)=>{
    const {glow,line,dot}=CineInk(c,a),R=a.rand,k=S((t-1)/2.52);
    wash(c,a,'#03244270','#3691af55');
    glow(0,120,615,'#75dbff',k);
    for(let i=0;i<21;i++){
      const r=i*2.39,h=ease((t-.38-.056*i)/1.96);
      at(c,0,227,0,1,.28,()=>at(c,0,0,r,h,h,()=>{
        line([0,0,259,0,389,39,926,39],'#d2ffff',4);
        for(let j=1;j<11;j++)line([42*j,0,42*j+82,j%2?-72:72],'#c1f3ff',2);
      }));
    }
    for(let i=0;i<22;i++){
      const x=(R(i)-.5)*986,y=150+9*i,h=ease((t-1.11-R(i+4)*2.46)/.51);
      at(c,x,y,x*.0009,.92,h*(.32+.94*R(i+16)),()=>{
        path(c,'M-58 -53L-30 -316L19 -495L61 -393L85 -124L42 0L-29 2Z',lacquer(c,78,'#448ae4','#b9efffcf','#2684ca9f','#074385'),'#c8faff',3);
        path(c,'M19 -495L7 -348L-30 -316L-53 -95L-12 -282L7 -348L60 -394Z','#ffffffb0');
        path(c,'M-58 -53L8 -348L42 0L3 -183Z','#d4ffff70');
      });
    }
    // A profile in the near dark, its last cloud of breath crystallises mid-air.
    path(c,'M-812 -581L-248 -344Q-134 -247 -158 -165L-103 -93L-145 -83L-129 -47L-147 -34Q-127 19 -166 27L-223 30L-293 326L-760 633Z',night,'#8bd7fc',4);
    const stop=Math.min(t,3.55);
    for(let i=0;i<46*a.quality;i++){
      const u=frac(R(i)+stop*.43),x=-143+375*u,y=-40-123*u+R(i+17)*116*u;
      veil(c,x,y,40+59*u,42,'#e4faff',sin(PI*u)*.26);
      at(c,x,y,i+stop*.37,k,k,()=>{
        for(let j=0;j<3;j++)at(c,0,0,j*PI/3,1,1,()=>line([0,-14,0,14],'#f4ffff',2));
      },S((t-3.13)/.41));
    }
    for(let i=0;i<76*a.quality;i++)dot(R(i+3)*878-439,frac(R(i)+stop*.168)*1240-620,R(i)*5,'#dcffff');
  };
  return {wash,moon,traveller};
})();
