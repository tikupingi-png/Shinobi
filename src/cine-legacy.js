// The eight eyes of Izuna, Fugaku, Kagami and Tajima. No state survives a frame.
var CineLegacy=(function(){
  const {sin,cos,PI,exp,abs,sqrt}=Math,T=2*PI;
  const {clip,S,ease,frac,paint,path,veil}=CineBrush;
  const {at,burst,shock,dart}=CineArms;
  const pulse=(t,center,d)=>exp(-(((t-center)/d)**2));
  function lacquer(c,r,...tones){return paint(c.createLinearGradient(-r,0,r,0),...tones);}
  const gold=c=>lacquer(c,127,'#733116','#ffc473','#fff6bd','#d88844','#592420');
  function slash(c,a,t,angle,col){
    const {oval}=CineInk(c,a);
    at(c,0,0,angle,ease((t+.19)/.19),1,()=>{
      oval(0,0,950,.085,col,pulse(t,0,.24));
      path(c,'M-665 62Q-64 -27 724 -38 Q-149 -3 -665 62','#ffffe9',col,3);
      path(c,'M-503 75 Q-172 21 370 -13 Q-38 5 -503 75',col);
    },1-S((t-.05)/.32));
  }
  function leaf(c,x,y,theta,size,t,col){
    at(c,x,y,theta,size,size*cos(t),()=>{
      path(c,'M0 0L-17 -2 -32 -16 -12 -12 -23 -40 -6 -23 0 -57 7 -23 24 -41 12 -13 33 -16 17 -2Z',col,'#ffb869',1.3);
      path(c,'M1 22L0 -47M-18 -32L0 -4 18 -32',null,'#ffd393',1.6);
    });
  }
  // Opposing twists in a straw rope part on a diagonal. Loose fibers spring back.
  CineScenes.severance=(c,t,a)=>{
    const {glow,line}=CineInk(c,a),d=t-3.55,u=clip(d/1.26),R=a.rand;
    glow(0,-12,431,'#df164c',.48);
    for(const z of [-1,1]){
      const f=ease(u);
      at(c,156*z*f,z*(99*f+351*u*u),z*.63*f+.033*sin(t*3),1,z,()=>{
        c.beginPath();c.moveTo(-510,256*z);c.lineTo(510,-256*z);c.lineTo(510,930);c.lineTo(-510,930);c.clip();
        for(let j=12;j>=-2;j--)at(c,0,j*54-15,.04*sin(t*4+j),1,z,()=>{
          path(c,'M-78 -17C-59 -70 36 -53 68 -13Q94 11 67 54Q40 22 -41 24Q-90 21 -78 -17Z',
            lacquer(c,78,'#301523','#b9673c','#f5cd80','#88412c','#261021'),'#3b1223',3);
          for(let k=0;k<8;k++)at(c,0,k*6,0,1,1,()=>{
            path(c,'M-72 -20Q-38 -56 32 -26Q62 -16 75 13',null,k%2?'#5e2824a1':'#fff0c480',1.45);
          });
        });
        for(let i=0;i<6;i++)line([-91,153+i*8,89,145+i*8],i%2?'#f24c38':'#711029',9);
        line([-93,153,92,145],'#ffca65',5);line([-92,198,92,190],'#ffca65',5);
        for(let i=0;i<3;i++)at(c,z*67,167+i*6,z*(-.65-.19*i+.09*sin(4*t+i)),1,1,()=>{
          path(c,'M0 0H44V85H9V158H-24V64H0Z',i%2?'#c45337':'#ffedc1','#6b3429',2);
          path(c,'M0 64L43 84 9 84Z','#8d533d');
        });
        if(d>0)line([-106,53*z,106,-53*z],'#fffab0',14);
      });
      if(d>0)for(let i=0;i<37*a.quality;i++){
        const x=R(i)*155-78,k=R(i+32)*196;
        line([x+154*z*f,-.5*x+z*99*f,x+z*f*(k-61),-.5*x+z*(250*u*u-21*f)],i%2?'#f4af58':'#ffdd9e',2);
      }
    }
    const cut=S((t-1.6)/1.59);
    at(c,0,0,-.4636,1,1,()=>line([-616,7,616,7],'#ff164f',2),cut*(1-S(d/.33)));
    slash(c,a,d,-.4636,'#ff164f');burst(c,a,d,0,0,'#ff8536',.79);
  };

  function gate(c,a){
    const {line,dot}=CineInk(c,a);
    for(const z of [-1,1]){
      at(c,165*z,0,.043*z,1,1,()=>{
        path(c,'M-13 -246H13L18 163H-18Z',lacquer(c,17,'#400f16','#f8421a','#9d1817','#34061a'),'#ff8b43',2);
        path(c,'M-20 95H20V164H-20Z','#170e1b','#ef7e4c');
        for(const y of [-222,-137,97,145])line([-19,y,19,y],'#ffc062',4);
      });
      line([z*163,158,z*204,544],'#ffad77',4);
    }
    path(c,'M-251 -253Q-16 -226 251 -253L239 -219Q0 -198 -238 -219Z','#a81b13','#ff6f32',3);
    path(c,'M-272 -276Q0 -228 272 -276L259 -250Q0 -208 -259 -250Z','#140e1b','#ffb464',3);
    path(c,'M-213 -163H213V-139H-213Z','#c12617','#ff8440',3);
    path(c,'M-27 -220H27V-147H-27Z','#2e0d1e','#ffc278',3);
    for(const x of [-14,14])dot(x,-204,3,'#ffcf76');
  }
  CineScenes.zero_gap=(c,t,a)=>{
    const {line,glow}=CineInk(c,a),d=t-3.55,R=a.rand;
    const run=.65*t+4*S((t-1.1)/2.45)+5*ease((d+.1)/.56);
    glow(0,-52,315,'#fb291b',.8);
    for(let i=10;i>=0;i--){
      const z=frac(1-run)+i;
      at(c,0,-56+41/(z+.51),-.055*sin(run),1.53/(z+.26),1.53/(z+.26),()=>gate(c,a),
        (1-z/12)*(1-S((d+.06+z*.035)/.68)));
    }
    for(let j=0;j<93*a.quality;j++){
      const b=R(j)*T,f=frac(R(j+14)+.13*run),r=40+509*f*f;
      const k=r*(1.09+.68*S((t-1.88)/1.61));
      if(j%9===0)leaf(c,r*cos(b),r*sin(b)-48,b+t,f*1.1,4*t+j,'#ce2512');
      else line([r*cos(b),r*sin(b)-48,k*cos(b),k*sin(b)-48],j%4?'#ff8a506c':'#ffe6b4',1+f*2);
    }
    slash(c,a,d,.61,'#ff1a4a');slash(c,a,d-.12,-.89,'#ff9b38');
    shock(c,a,d,0,-56,'#ffa357');
  };

  // A pair of slit pupils looms over the cliff. Only a beast or its host is bound.
  CineScenes.beastcmd=(c,t,a)=>{
    const {glow,ring,line,dot}=CineInk(c,a),bound=a.meta.beast!==false;
    const d=t-3.55,arrive=ease(t/2.31),R=a.rand,close=S((d+.15)/.55);
    const scale=(bound?1:.62)*(.64+.36*arrive);
    at(c,0,bound?-45:-194,.025*sin(2*t),scale,scale,()=>{
      veil(c,0,13,580,358,'#190514',.98);
      for(const z of [-1,1])at(c,0,0,0,z,1,()=>{
        for(let j=0;j<39*a.quality;j++){
          const y=R(j)*326-184;
          at(c,47+R(j+71)*205,y,-.55+.24*sin(j+t*3),.45+R(j),.25+R(j+42)*.7,()=>{
            path(c,'M0 0Q41 -34 231 -51Q167 -18 261 -20Q61 37 0 0',j%3?'#5d1013':'#9e1d0a','#e54314',1.2);
          },.57);
        }
        const shut=bound?.14*close:.92*close;
        at(c,0,0,-.14,1,S((t-.2)/1.19)*(1-shut),()=>{
          const lid='M30 7Q162 -41 331 -108C311 67 122 131 30 7Z';
          path(c,lid,paint(c.createLinearGradient(177,-90,242,80),'#e81000','#ffcf59','#fc4611'),'#190616',17);
          c.clip(new Path2D(lid));
          at(c,177+19*cos(t*2)*(1-arrive),0,.05,1-.6*close,1,()=>{
            path(c,'M0 -92Q54 -28 0 106Q-50 9 0 -92','#120417','#fe3815',8);
            dot(-11,-17,9,'#fff9ce');
          });
        });
        glow(191,-26,182,'#fe3504',.41+.38*pulse(d,0,.18));
        path(c,'M21 -18Q165 -61 357 -155L306 -100Q209 -49 21 -18','#180412');
      });
      if(bound){
        const lock=S((t-2.37)/1.16);
        for(let j=0;j<6;j++)at(c,0,0,j*T/6+.22,1,1,()=>{
          for(let i=0;i<9;i++){
            const x=92+54*i+533*(1-lock);
            line([x,0,x+59,0],'#641828',14);
            at(c,x,0,0,1,i%2?.28:1,()=>{
              path(c,'M-8 -14H32A14 14 0 0 1 32 14H-8A14 14 0 0 1 -8 -14Z',null,'#ffe479',6);
            });
          }
        });
        at(c,0,0,(1-lock)*3,lock,lock,()=>{
          dot(0,0,112,'#390412');
          for(const r of [76,87,108])ring(0,0,r,'#ffd271',4);
          c.fillStyle='#ffe8a6';c.font='bold 86px serif';c.textAlign='center';c.fillText('封',0,29);
        });
      }
    },arrive*(bound?1:1-S(d/.67)));
    burst(c,a,d,0,-46,'#ff7629',bound?1.26:.45);shock(c,a,d,0,190,'#fe5621');
  };

  // The fish has already turned before the blade arrives. Its spine bends all the way to the tail.
  function koi(c,a,t,ink){
    const {line,dot,ring}=CineInk(c,a);
    const curve=v=>51*sin(6*t-5*v)*v*v;
    const radius=v=>9+47*sin(PI*Math.pow(v,.65))*(1-v*.42);
    const edge=(z,i)=>[curve(i/30)+z*radius(i/30),-151+i*9.3];
    for(const z of [-1,1]){
      at(c,curve(.96),110,.42*sin(6*t-5),z,1,()=>{
        path(c,'M0 -18 Q16 0 56 96Q18 92 0 56Z',ink,'#fff1c1',2);
        for(let k=0;k<5;k++)line([0,2,11+9*k,66+6*k],'#ffcd7199',2);
      });
      at(c,32*z,-59,.22*z*cos(5*t),z,1,()=>{
        path(c,'M0 0Q54 -3 69 70Q17 66 0 26Z',ink,'#ffe3bd',2);
        for(let k=1;k<7;k++)line([1,4,10+8*k,43+3*k],'#ffd28d',1.6);
      });
    }
    c.save();c.beginPath();c.moveTo(-11,-149);c.quadraticCurveTo(0,-159,11,-149);
    for(let i=1;i<=30;i++)c.lineTo(...edge(1,i));
    for(let i=30;i>=0;i--)c.lineTo(...edge(-1,i));
    c.closePath();c.fillStyle=lacquer(c,51,'#d05413','#ffda86','#fffae5','#df9134');c.fill();
    c.clip();
    for(let k=0;k<6;k++)dot(34*cos(k*8)+curve(k/6),k*45-132,20+14*sin(k*2),ink);
    for(let j=0;j<15;j++)for(let i=-3;i<=3;i++)
      ring(curve((j+6)/20)+i*17+(j%2)*8,j*14-75,10,'#7f482665',1.4,.15,3.01);
    c.restore();
    for(const z of [-1,1]){
      dot(29*z,-121,7,'#210f0e');dot(29*z-2,-123,2,'#fff7dd');
      path(c,'M'+17*z+' -139q'+(52*z)+' -29 '+63*z+' -1',null,'#ffe8b0',3);
    }
  }
  CineScenes.foresight=(c,t,a)=>{
    const {ring,glow}=CineInk(c,a),d=t-3.55,R=a.rand;
    veil(c,0,0,615,690,'#073953',.88);
    for(let i=0;i<23*a.quality;i++){
      const f=frac(.55*t+R(i)),x=R(i+71)*840-420,y=R(i+175)*963-440;
      at(c,x,y,.16,1,.65,()=>ring(0,0,103*f,'#91eefa',2),.36*(1-f));
    }
    for(const j of [3,2,1,0]){
      const u=t-2+j*.25,turn=S((u-.61)/.89);
      const x=-86+93*sin(1.43*u)+244*turn,y=296-179*u-324*S((u-1.5)/1.5);
      at(c,x,y,.36*cos(u)+1.15*sin(PI*turn),1.19,1.19,()=>koi(c,a,u,'#ec3d0c'),
        j?.17*(1-S((t-3.14)/.4)):1);
    }
    const y=998*Math.min(0,d);
    if(d<.13)dart(c,-y*.55,y,2.074,1.9);
    glow(0,0,307,'#4fc3ff',pulse(d,.05,.22));
    shock(c,a,d,0,0,'#6be8ff');
    for(let j=0;j<5;j++)if(d>0)ring(0,0,(263+39*j)*ease(d/1.52),'#ccf6ff',1.7);
    if(d>.15&&d<1.46)dart(c,397-884*(d-.15),268-690*(d-.15),-2.49,1.63);
  };

  function magpie(c,t,a){
    const {dot}=CineInk(c,a);
    for(const z of [-1,1])at(c,0,0,0,z,1,()=>{
      path(c,'M-6 28L36 139L3 123Z','#091c38','#88f6dc',2);
      at(c,14,0,.12+.59*cos(t*7),1,.8+.22*sin(t*7),()=>{
        for(let i=8;i>=0;i--)at(c,0,5,i*.134,1-i*.045,1,()=>{
          path(c,'M-12 0Q82 -36 188 -121Q133 -4 9 23Z',
            lacquer(c,152,'#1c4963','#073144','#101731'),'#77ddcb',2);
          path(c,'M26 -4Q87 -34 150 -83Q86 -15 26 6','#c7fff2');
        });
        path(c,'M-8 -19L109 -75Q80 13 0 34Z','#08162b','#34c8ae',3);
        path(c,'M12 -19L92 -63Q61 -4 12 -5','#bdfaf0');
      });
    });
    path(c,'M-24 -35Q-18 -89 24 -61L35 -36 17 -38Q49 12 0 72Q-42 5 -24 -35',
      lacquer(c,25,'#06314d','#111628','#266d88'),'#adfffe',2);
    dot(10,-48,5,'#ffffb3');
  }
  CineScenes.mirrorworld=(c,t,a)=>{
    const {glow,ring,line,dot}=CineInk(c,a),d=t-3.55,u=ease((d+.23)/1.01);
    glow(0,-29,520,'#1dccb0',.63);
    const open=S((t-.05)/1.1);
    at(c,0,-28,0,.74*open,1,()=>{
      dot(0,0,276,lacquer(c,260,'#072636','#1f8d8a','#063845','#272947'));
      for(const r of [244,253,272,281])ring(0,0,r,gold(c),4);
      for(let j=0;j<36;j++){
        c.rotate(T/36);line([0,256,7,264,0,270,-7,264,0,256],'#ffe2ac',2);
      }
      c.beginPath();c.arc(0,0,241,0,T);c.clip();
      const f=frac(.38*t);
      path(c,'M-222 255L127 -297 181 -303 -174 256 M-152 270L188 -272 209 -269 -132 272','#cfffff40');
      for(let j=0;j<5;j++)ring(0,0,236*frac(f+j*.2),'#a7fff960',2);
      at(c,0,0,.06,1.08,1.08,()=>magpie(c,t,a),.68*(1-u));
    });
    for(const z of [-1,1]){
      const x=z*(180*u+12*sin(2*t)),y=-14-119*u+43*sin(3*t+z)*u;
      at(c,x,y,z*.45*u,1+.12*u,1+.12*u,()=>magpie(c,t+z*.24*u,a),S((t-1.6)/1.3));
    }
    burst(c,a,d,0,-25,'#79ffec');
    if(d>0)at(c,0,-28,0,.74,1,()=>ring(0,0,248*ease(d/1.07),'#b2fffb',8),1-S(d/1.07));
  };

  function foxHalf(c){
    const ivory=paint(c.createLinearGradient(-5,-181,129,131),'#f2dca6','#fffcdf','#e3c9b5','#977879');
    path(c,'M-1 -147Q39 -146 64 -132Q102 -197 169 -232Q172 -112 143 -70C181 79 87 85 48 158Q33 192 -1 192Z',
      ivory,'#5d3529',3);
    path(c,'M86 -121L149 -195Q151 -112 132 -86Z M139 -27C128 -5 102 35 41 37Q83 73 139 -27Z M115 34Q82 65 45 67Q83 83 115 34Z','#ac1223');
    path(c,'M29 4Q65 -48 139 -64Q99 -1 29 4Z','#1b0e1a','#a52b2a',4);
    path(c,'M48 -6Q76 -43 119 -49L87 -26 83 -42 76 -19Z','#ffba43');
    path(c,'M14 -81Q53 -152 94 -65Q50 -104 14 -81 M6 -138L26 -104 6 -51Z','#b0111c');
    path(c,'M0 -12Q24 61 48 88L23 85Q16 110 0 109Z','#dcc1a1');
    path(c,'M-2 86Q14 78 30 88L0 110Z M0 133Q20 137 47 120Q32 149 0 144Z','#17081c');
  }
  CineScenes.trueface=(c,t,a)=>{
    const {glow,ring,dot}=CineInk(c,a),d=t-3.55,breaks=ease((d+.07)/1.28);
    glow(0,-1,415,'#42d5db',.61);
    for(let i=0;i<2;i++)at(c,0,0,t*(i?1:-1),1,.94,()=>{
      for(let j=0;j<14;j++)ring(0,0,253+i*25,j%2?'#f7dd9c':'#62ffee',i?2:6,j*T/14,j*T/14+.37);
    },.7);
    dot(0,0,92,'#071424');ring(0,0,90,'#fff2c7',6);
    for(let i=0;i<8;i++)at(c,0,0,i*PI/4+t*.71,1,1,()=>{
      path(c,'M0 0L-16 -57 0 -151 16 -57Z','#d4fff0','#27a29a',3);
    });
    glow(0,0,91,'#5fffee',1);
    for(const z of [-1,1]){
      for(let j=2;j>=0;j--){
        const fade=j?S((t-1.12)/1.91):0;
        const x=j*118*(1-fade)+346*breaks;
        at(c,z*x,-173*(1-S(t/1.27))+19*sin(3*t)+394*breaks**3,(.08*sin(t*2)+z*1.2*breaks),z*1.29,1.29,()=>foxHalf(c),
          (j?.21*(1-fade):1)*S(t/.59)*(1-.93*breaks));
      }
    }
    slash(c,a,d,PI/2,'#44e8e2');burst(c,a,d,0,0,'#69f9eb');
  };

  // Each paid wound feeds a petal. The last ring explodes into red lacquer and gold dust.
  CineScenes.blooddebt=(c,t,a)=>{
    const {glow,dot,line}=CineInk(c,a),d=t-3.55,R=a.rand;
    const debt=a.meta.debt??.89,charge=S(t/3.36),size=.42+.65*debt;
    glow(0,0,639,'#c4002a',.28+.58*charge*size);
    for(let j=0;j<(29+87*debt)*a.quality;j++){
      const p=frac(t*.51+R(j)),th=T*R(j+37)+.73*p,r=53+(1-p)*578;
      at(c,r*cos(th),r*sin(th),th,1,1,()=>{
        path(c,'M-8 0Q-5 -14 14 -4L74 0L14 4Q-4 14 -8 0','#e6122f','#ff9573',1.3);
      },sin(p*PI)*(1-S(d/.28)));
    }
    for(let layer=4;layer>=0;layer--){
      const n=7+layer*2,spread=ease((t-.51*layer)/1.26),angle=t*(layer%2?.2:-.13);
      for(let j=0;j<n;j++){
        const th=T*j/n+angle,u=clip((d-R(j+layer*76)*.23)/1.19);
        const r=(287+R(j+67)*811)*u;
        const k=spread*size*(.35+.19*layer)*(1+.37*pulse(d,0,.22));
        at(c,r*cos(th),r*sin(th)+312*u*u,th+1.57+u*5,k,k,()=>{
          path(c,'M0 4C-19 -58 -132 -158 -53 -203Q-23 -223 4 -196Q64 -229 76 -168Q90 -112 0 4',
            paint(c.createLinearGradient(-51,-206,9,-30),'#ff8762','#cc0027','#6c041d','#1b0711'),'#ff835b',2);
          for(const z of [-1,1])path(c,'M0 0q'+(-9*z)+' -99 '+43*z+' -182',null,'#ffb26469',2);
        },1-u);
      }
    }
    for(let j=0;j<33;j++){
      const r=charge*(11+R(j)*53)*size;
      const x=cos(j*8)*r,y=sin(j*8)*r;
      line([0,0,x,y],'#ffb25d',1.6);dot(x,y,3,'#ffeb99');
    }
    burst(c,a,d,0,0,'#ff471f',size);shock(c,a,d,0,0,'#f92625');
  };

  // A paper parasol over the last burning lantern. Its ribs carry each impact to the rim.
  CineScenes.fathershield=(c,t,a)=>{
    const {glow,dot,ring,line,oval}=CineInk(c,a),d=t-3.55,R=a.rand;
    const wide=ease((t-.39)/1.48),y=-158-57*wide+18*pulse(d,0,.12);
    for(let j=0;j<175*a.quality;j++){
      const x=R(j)*1014-502,h=frac(t*(1.71+R(j+51))+.37*j)*1378-691;
      if(h<-69||abs(x)>347*wide)line([x,h,x-11,h+49],'#bcdeff9e',1+R(j+27));
    }
    at(c,0,-43,.12*sin(t*3)+.09*pulse(d,.11,.21),1,1,()=>{
      line([0,-113,0,85],'#eda454',4);
      glow(0,158,279,'#ff3a09',.85);
      at(c,0,158,0,.81,1,()=>{
        dot(0,0,102,lacquer(c,99,'#8e1015','#ff8a2a','#ffec7f','#ff8a2a','#8e1015'));
        for(let i=-6;i<=6;i++){
          const w=sqrt(102**2-(i*15)**2);
          line([-w,i*15,w,i*15],'#7a1d1b99',2);
        }
        for(const z of [-1,1])line([-55,z*94,55,z*94],'#200d20',18);
        for(let i=0;i<9;i++)line([0,98,i*4-15,143+8*sin(i)],'#d63117',4);
        ring(0,0,27,'#700f27',6);dot(0,0,14,'#93212b');
      });
    });
    const spread=.09+.91*wide;
    at(c,0,y,0,spread,1,()=>{
      const point=th=>[343*cos(th),131+103*(1-wide)+73*sin(th)];
      for(let i=0;i<40;i++){
        const a0=i*T/40-t*.13,b=a0+T/40;
        const [x0,y0]=point(a0),[x1,y1]=point(b);
        c.beginPath();c.moveTo(0,0);c.lineTo(x0,y0);c.quadraticCurveTo((x0+x1)/2,(y0+y1)/2-12,x1,y1);c.closePath();
        c.fillStyle=paint(c.createLinearGradient(0,0,x0,y0),'#27091e','#b60c2e',i%2?'#f34c37':'#c92232','#710923');
        c.fill();c.strokeStyle='#ffb362';c.lineWidth=1.6;c.stroke();
        dot(x0,y0,4,'#ffe390');
      }
      oval(0,1,28,.65,'#ffed91',1);line([0,0,0,-31],'#ffba65',9);
    });
    for(const [j,when] of [2.28,2.88,3.55].entries()){
      const x=[-157,151,-27][j],h=t-when,dy=-211+abs(x)*.53,z=j%2?1:-1;
      if(h>-.64&&h<1.26)dart(c,x+z*abs(h)*476,dy+(h<0?h*875:-539*h+506*h*h),PI/2+z*(.51+Math.max(0,h)*6),1.35);
      burst(c,a,h,x,dy,'#ffd164',.48);
    }
    shock(c,a,d,0,y+115,'#a5eaff');
  };
  return {pulse,leaf,slash,lacquer,gold};
})();
