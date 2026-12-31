// Memory, illusion, fate and flame. These scenes also enter directly at the impact on repeats.
(function(){
  const {sin,cos,PI,exp,abs,sqrt}=Math,T=2*PI;
  const {clip,S,ease,frac,paint,path,veil}=CineBrush;
  const {at,burst,shock,dart,tongue}=CineArms;
  const {pulse,leaf,slash,lacquer,gold}=CineLegacy;

  function dial(c,t,a,col,r){
    const {ring,line,dot}=CineInk(c,a);
    at(c,0,0,t,r/276,r/276,()=>{
      for(const size of [203,213,251,264,271])ring(0,0,size,col,size===264?6:1.75);
      for(let j=0;j<60;j++){
        c.rotate(T/60);
        line([0,250,0,j%5?234:216],col,j%5?1.8:5);
        if(j%5===0){
          line([-12,232,0,213,12,232,0,250,-12,232],col,2);
          dot(0,231,3,'#fffae7');
        }
      }
      for(let j=0;j<3;j++){
        c.rotate(T/3);ring(0,-95,103,col,2);ring(0,-95,92,col,1);
      }
    });
  }
  function star(c,a,x,y,t,w){
    const {dot,ring,line}=CineInk(c,a);
    at(c,x,y,t,w,w,()=>{
      for(let j=0;j<4;j++){
        c.rotate(PI/2);
        path(c,'M-27 4L-23 -37 7 -117Q15 -35 33 -21L34 14Z',lacquer(c,33,'#f8f2d3','#686d85','#111528','#040919'),'#ffe8ba',1.8);
        path(c,'M7 -117L0 -29L31 -20L8 -52Z','#fffdee');
        line([-11,-51,0,-34,-10,-20],'#e9b46b',2);
      }
      dot(0,0,20,'#170d24');ring(0,0,21,gold(c),6);ring(0,0,11,'#ffdfa1',3);
    });
  }
  CineScenes.record=(c,t,a)=>{
    const {glow,line,ring}=CineInk(c,a),d=t-3.55,u=clip(d/1.12);
    const stopped=1.77*ease(t/2.95)+.11*sin(t*2.9)*(1-S(t/2.95));
    glow(0,-24,465,'#ff8b23',.54);
    at(c,0,-24,0,1,.92,()=>dial(c,stopped-2.27*u,a,'#fbd185',264+184*u),S(t/.53)*(1-u));
    // Capture a trail of successive positions and follow the real point through the copies.
    let prev;
    for(let i=8;i>=0;i--){
      const v=clip((t-.155*i)/2.69),x=604*v-581+794*u,y=307-792*v*(1-v)-307*v-392*u;
      if(prev)line([...prev,x,y],'#ffda87',2);
      prev=[x,y];
      at(c,0,0,0,1,1,()=>{
        if(i)ring(x,y,69-i*4,'#ffdf95',3);
        star(c,a,x,y,17*v+9*u,1.48-i*.133);
      },i?.43*(1-S((d+.24+i*.04)/.28)):1);
    }
    const pin=S((t-1.42)/1.44);
    at(c,22,-16,.18,1,1,()=>{
      for(let j=0;j<6;j++){
        c.rotate(T/6);
        path(c,'M-13 195L0 171L13 195 M0 196L0 312',null,'#ffefb8',3);
      }
    },pin*(1-S(d/.31)));
    slash(c,a,d,-.42,'#ff912f');burst(c,a,d,21,-24,'#ffca44');
  };

  // One painted vessel. Voronoi pieces are clipped from the same glaze so the branch
  // and the gold repairs meet exactly when the last opposing blow is unwound.
  const porcelain='M-81 -207Q-89 -202 -75 -187Q-31 -128 -113 -80C-203 -18 -146 100 -78 158L-83 178H83L78 158C146 100 203 -18 113 -80Q31 -128 75 -187Q89 -202 81 -207Z';
  function pottery(){
    const tile=document.createElement('canvas');tile.width=736;tile.height=880;
    const c=tile.getContext('2d');c.scale(2,2);c.translate(184,220);
    path(c,porcelain,lacquer(c,159,'#305279','#acccdb','#fffdf1','#d8e6e9','#587198'),'#fbf2cc',4);
    c.clip(new Path2D(porcelain));
    for(const z of [-1,1])for(let j=0;j<6;j++)at(c,0,0,0,z,1,()=>{
      const y=95+j*13;
      path(c,'M-4 '+y+'q45 -23 87 -2t96 0v34h-184Z',j%2?'#54779b':'#224381','#bddeea',2);
    });
    path(c,'M-143 134Q-111 34 -43 34Q0 24 11 -69Q13 17 -38 47C-90 59 -84 121 -143 134M-58 41Q-5 -4 96 12L169 -52 112 13L145 1Q63 44 24 12Q-15 9 -58 41','#19335b');
    for(let j=0;j<7;j++){
      const x=-126+j*43;
      at(c,x,0,0,1,1,()=>path(c,'M-57 -41Q-42 -71 0 -45Q28 -86 58 -45M-57 -34Q-42 -64 0 -38Q28 -79 58 -38',null,'#47648e',2));
    }
    for(let j=0;j<27;j++){
      const x=42+77*sin(j*6.8),y=-5+39*cos(j*3.13);
      at(c,x,y,j,1,1,()=>{
        for(let i=0;i<5;i++){c.rotate(T/5);path(c,'M0 0Q-11 -7 -3 -12L0 -10L4 -12Q11 -7 0 0',j%2?'#a13430':'#bb6a58');}
      });
    }
    for(const y of [-199,-183,-110,-101,151,163,174]){
      c.fillStyle=y%2?'#12386f':'#e9ad5e';c.fillRect(-120,y,240,6);
    }
    return tile;
  }
  let glaze;
  function cells(R){
    const centers=Array.from({length:24},(_,j)=>[(R(j+74)-.5)*308,R(j+111)*377-206]);
    return centers.map(([x,y],j)=>{
      let pts=[[-160,-212],[160,-212],[160,182],[-160,182]];
      for(let i=0;i<centers.length;i++){
        if(i===j)continue;
        const [u,v]=centers[i],D=([p,q])=>(p-(x+u)/2)*(u-x)+(q-(y+v)/2)*(v-y);
        const inside=[];
        for(let m=0;m<pts.length;m++){
          const a=pts[m],b=pts[(m+1)%pts.length],l=D(a),r=D(b);
          if(l<=0)inside.push(a);
          if((l<=0)!==(r<=0))inside.push(a.map((p,k)=>p+l/(l-r)*(b[k]-p)));
        }
        pts=inside;
      }
      const cell=new Path2D();for(const [p,q] of pts)cell.lineTo(p,q);cell.closePath();
      return {x,y,cell};
    });
  }
  let pieces;
  CineScenes.rewind=(c,t,a)=>{
    const {glow,oval}=CineInk(c,a),R=a.rand,d=t-3.55;
    const healed=a.meta.restored!==0;
    const spread=healed?ease((t-1.23)/1.01)*(1-S((t-2.28)/1.27)):0;
    const back=t-2*Math.max(0,t-2.28),y=45-223*(1-S(t/1.28))-46*S((t-2.35)/1.3);
    const k=1+.09*sin(t*1.6);
    at(c,0,0,0,1,1,()=>dial(c,.3*back,a,'#9ccfff',287),.6);
    oval(0,258,283,.15,'#58aafa',.78);
    glow(0,0,410,'#85c5ff',.27+.54*pulse(d,0,.3));
    if(!glaze){glaze=pottery();pieces=cells(R);}
    at(c,0,y,.19*(1-S(t/1.24)),k,k,()=>{
      if(!spread)c.drawImage(glaze,-184,-220,368,440);
      if(spread||healed&&d>=0)for(const [j,{x,y,cell}] of pieces.entries()){
        const dx=(x*1.11+94*R(j)-48),dy=y*.88+102*R(j+73)-95;
        at(c,x+dx*spread,y+dy*spread,(R(j+141)-.5)*3*spread,1,1,()=>{
          c.translate(-x,-y);
          if(spread){c.clip(cell);c.drawImage(glaze,-184,-220,368,440);}
          c.clip(new Path2D(porcelain));
          c.strokeStyle=d>0?'#d99228':'#ffc45c';c.lineWidth=spread?5:3;c.stroke(cell);
          if(d>0){c.lineWidth=1.5;c.strokeStyle='#ffed9a';c.stroke(cell);}
        });
      }
    });
    if(healed){
      burst(c,a,t-1.23,0,147,'#fff0c7',.5);
      burst(c,a,d,0,16,'#ffe9a8',.58);
    }
  };

  // A glass cage refracts the sky. The two halves of each wing beat out of phase.
  function butterfly(c,a,t){
    const {line,dot}=CineInk(c,a);
    for(const z of [-1,1])at(c,0,0,0,z*(.66+.32*sin(9*t)),1,()=>{
      path(c,'M0 -7Q78 -138 176 -107Q173 21 68 13Q144 23 84 127Q13 93 0 13Z','#080c24','#9bfffa',3);
      for(let i=0;i<6;i++)at(c,0,0,.153*i-.72,1-i*.05,1,()=>{
        path(c,'M18 0Q93 -21 164 -8Q125 11 18 0',i%2?'#11d7cc':'#40a1f2');
        dot(174,1,5,'#ffe8b1');
      });
      for(let i=0;i<5;i++)at(c,0,10,.23*i+.04,1,1,()=>{
        path(c,'M11 3Q40 -7 96 7Q63 23 11 3',i%2?'#a588ef':'#72fdda');
        dot(103,14,4,'#fffbe0');
      });
      line([0,-14,12,-42,28,-52],'#ffdea4',2);
    });
    path(c,'M0 -24Q16 -18 0 51Q-16 -18 0 -24','#ffeaba');
  }
  CineScenes.reality=(c,t,a)=>{
    const {glow,line,fill}=CineInk(c,a),R=a.rand,d=t-3.55;
    const u=ease(d/1.5),guarded=a.meta.guarded!==false;
    glow(0,-36,386,'#00ebd4',.63);
    at(c,76*sin(3*u),-26-320*u*u,.24*sin(5*t),1+u,1+u,()=>butterfly(c,a,t));
    const n=guarded?14:7;
    // Moving reflections reveal the wing through the front face.
    const facet=paint(c.createLinearGradient(-170,-127,129,156),'#effff4','#1970a6','#55d4fd','#283674');
    for(let j=0;j<n;j++){
      const th=j*T/n+.39*t,z=sin(th),f=ease((d-R(j)*.12)/1.26),width=62+23*z;
      const x=229*cos(th)+584*f*cos(th),y=46*sin(th)+745*f*sin(th);
      at(c,x,y,.13*cos(th)+f*3*cos(j),width/60,(.81+.34*R(j))*S((t-.31*R(j))/.93),()=>{
        fill([-62,-132,4,-262,56,-99,32,104,-16,247,-61,103],facet);
        fill([-62,-132,4,-262,-15,-24,-61,103],'#bffefa9a');
        fill([-15,-24,-62,-132,4,-262,56,-99],'#def7ff57');
        fill([4,-262,56,-99,-15,-24],'#619fec');
        fill([-61,103,-15,-24,-16,247],'#57e5e3');
        fill([56,-99,32,104,-15,-24],'#2bb3ce');
        line([-62,-132,4,-262,56,-99,32,104,-16,247,-61,103,-62,-132],'#ddffef',3);
        line([4,-262,-15,-24,-16,247],'#a2ffe4',2);
        line([-62,-132,-15,-24,56,-99],'#e8ffff',1.8);
        const flash=pulse(cos(th*2+t),.08,.12);
        glow(4,-262,66,'#c7ffff',flash);
        if(flash>.1)path(c,'M4 -335L7 -267L48 -262L7 -259L4 -187L1 -259L-38 -262L1 -267Z','#ffffff');
      },(guarded?.73:.29)*(.79-.27*z)*(1-f*.86));
    }
    burst(c,a,d,0,-34,'#cfffff',guarded?1.25:.52);
  };

  CineScenes.echo_loop=(c,t,a)=>{
    const {glow,dot,ring,line}=CineInk(c,a),R=a.rand;
    const d=t-3.55,closed=a.meta.sealed!==false;
    const cycle=frac((t+.05)/1.2),u=closed&&d>0?1:cycle;
    const close=closed?S((d+.13)/.42):0;
    const y=91-377*(1-u)**1.4;
    glow(0,-126,323,'#ff4a53',.68);
    dot(0,-126,153,paint(c.createLinearGradient(0,-279,0,27),'#fff5cf','#f73542','#70051e'));
    for(const z of [-1,1])at(c,z*345,-107,0,z,.91,()=>{
      path(c,'M112 -249Q72 -74 -112 -43L-207 -97L-277 -98L-220 -90L-176 -48L-308 -1L-159 -33Q-86 -19 -9 -55L66 8L0 -73L124 -129Z','#150a22');
      for(let j=0;j<17;j++){
        const x=-296+R(j+22)*259;
        leaf(c,x,-16+x*.12+39*sin(j),j,.36+R(j)*.44,j+.4*t,'#9e0821');
      }
    });
    at(c,0,161,0,1,.59,()=>dot(0,0,151,'#ea354571'));
    for(let j=0;j<56*a.quality;j++){
      const x=204*R(j)-106,h=77+R(j+103)*218;
      line([x,h,x+76*sin(2*t+j),h],'#ff8885a9',2);
    }
    for(let i=0;i<3;i++){
      const r=frac((t+.05)/1.2+i*.33);
      at(c,0,104,0,1,.31,()=>ring(0,0,330*r,'#ffdbbd',4),1-r);
    }
    leaf(c,98*sin(T*u),y,t*2,2.1,cos(5*t),'#ff501b');
    at(c,0,-69,0,1,1,()=>{
      for(let j=0;j<8;j++){
        const sweep=(.32+.55*u+.13*close)*T;
        const b=t*.66+j*.045+.28;
        ring(0,0,251+j*4,j%3?'#19091a':'#ffc088',j%3?7:2,b,b+sweep);
      }
    },S(t/.38));
    burst(c,a,d,0,98,'#ff7538',closed?.77:.32);
  };

  // The head of the arrow passes through the plates. The armor stays on its laces.
  function armor(c,a){
    const {dot,ring,line}=CineInk(c,a);
    for(let i=7;i>=0;i--)at(c,0,-203+i*46,0,.91+.11*sin(i*.88),1,()=>{
      path(c,'M-195 -28Q0 24 195 -28L179 39Q0 87 -179 39Z',
        lacquer(c,192,'#290d19','#574458','#130e24','#453652','#150818'),'#e5a453',3);
      path(c,'M-191 -16Q0 38 191 -16M-184 24Q0 77 184 24',null,'#ae5f35',2);
      for(let j=-5;j<=5;j++){
        const x=32*j,h=37-i*.41-x*x/1499;
        dot(x,h,7,'#10071b');ring(x,h,7,'#c38d57',2);
        if(i<7){
          line([x-6,h,x+4,h+24],'#870818',9);
          line([x-5,h,x+5,h+25],'#ff5532',3);
        }
      }
    });
    for(const z of [-1,1])at(c,0,-194,0,z,1,()=>{
      path(c,'M0 -43Q116 -59 214 -156L195 -51Q75 -1 0 0Z',gold(c),'#f8cea4',2);
      path(c,'M79 -21L151 -54L190 -107Q112 -50 79 -49Z','#240c17');
    });
    dot(0,-242,44,gold(c));ring(0,-242,32,'#321124',4);dot(0,-242,23,'#b3121f');
  }
  function arrow(c,a){
    const {line}=CineInk(c,a);
    line([-387,0,-54,0],'#29101b',13);line([-390,-4,-57,-4],'#ffdb8c',5);
    for(let j=0;j<7;j++)line([-74-j*4,-8,-72-j*4,8],'#ef3624',3);
    for(const z of [-1,1])at(c,0,0,0,1,z,()=>{
      path(c,'M0 0L-87 -35L-62 0Z',z>0?'#b46929':'#fff4bf','#ffcd57',3);
      path(c,'M-249 -6L-312 -41H-388L-353 -6Z','#a50c16','#ffca90',2);
      for(let i=0;i<7;i++)line([-272-12*i,-9,-314-12*i,-38],'#ffc885',2);
    });
  }
  CineScenes.false_fate=(c,t,a)=>{
    const {glow,oval}=CineInk(c,a),d=t-3.55,u=clip((d+.22)/.44);
    const x=-171+35*sin(t*3)-324*(1-S(t/1.53))+473*u+690*ease((d-.22)/.89);
    const theta=-.72;
    glow(0,-17,411,'#f77c14',.5);
    const gap=142*(1-S(d/1.42)*.88);
    at(c,44+56*sin(d*21)*pulse(d,0,.22),-25,.18*sin(t*1.1),gap/142,1,()=>armor(c,a),S(t/.8));
    at(c,0,0,theta,1,1,()=>{
      // A section disappears behind the lacing until the head emerges.
      if(x>-gap*.5){
        c.beginPath();c.rect(-1800,-580,1800-gap*.5,1160);c.rect(gap*.42,-580,1800,1160);c.clip();
      }
      oval(x-159,0,449,.13,'#ffb328',.68);
      for(let i=0;i<3;i++)at(c,x-71,0,0,.16,.71,()=>{
        const {ring}=CineInk(c,a);
        ring(0,0,74+i*25,'#ffc25a',5,t*4+i,t*4+i+4.57);
      });
      at(c,x,0,0,1.35,1.35,()=>arrow(c,a));
    });
    for(const z of [-1,1])glow(z*gap*.36,-z*gap*.32,100,'#ffa72f',pulse(d,.09*z,.25));
    slash(c,a,d,theta,'#ffc54f');burst(c,a,d,19,-34,'#ff964a');
  };

  function hook(c,a,t){
    const {dot,ring,line}=CineInk(c,a);
    path(c,'M0 -183C222 -165 301 78 112 205C178 130 188 63 137 44Q209 30 134 -42C217 -85 71 -126 0 -99Z',
      paint(c.createLinearGradient(-34,-199,226,181),'#2d294e','#8fc4eb','#e9ffff','#3e4679','#091d58'),'#d5ffff',3);
    path(c,'M25 -177C255 -131 238 85 112 205C306 77 212 -159 25 -177','#ffffff');
    path(c,'M31 -161Q122 -128 145 -59L98 -105Q58 -111 31 -102Z','#193667');
    path(c,'M67 -143Q222 -71 154 126Q259 -74 67 -143Z','#132b53','#76bdff',1.6);
    path(c,'M121 190Q164 145 181 94Q167 157 121 190Z','#000b2e');
    for(let i=0;i<8;i++){
      const b=i*.16-.54;
      dot(39+156*cos(b),10+142*sin(b),3,'#ffc760');
    }
    ring(15,-139,38,'#eead61',14);
    dot(15,-139,29,'#14223c');
    at(c,15,-139,t,1,1,()=>{
      for(let i=0;i<4;i++){c.rotate(PI/2);path(c,'M0 -27L9 0L0 27L-9 0Z','#f4e3a9');}
    });
    for(let i=0;i<9;i++){
      const b=i*.16;
      line([70+130*sin(b),-137*cos(b),69+136*sin(b),-147*cos(b)],'#2b6093',3);
    }
  }
  CineScenes.fate_rev=(c,t,a)=>{
    const {glow,oval,ring}=CineInk(c,a),d=t-3.55,turn=ease((d+.16)/.49);
    const theta=2.2*t-6*ease((d+.04)/1.39);
    glow(0,0,445,'#4779ff',.76);
    const k=1.25*ease(t/1.31);
    at(c,0,0,theta,k,k,()=>{
      for(const z of [1,-1])at(c,0,0,z*1.57,1,1,()=>{
        hook(c,a,t);ring(0,0,255,'#8bd3ff',4,.06,2.77);
        for(let i=0;i<8;i++)ring(0,0,260+4*i,i%2?'#ffffff':'#709cff',1,.4*i,.4*i+.51);
      });
    });
    // The incoming point recoils along the same path and catches the light on its return.
    const x=697*(1-S((t-1.81)/1.6))+1131*S((d+.03)/1.04);
    at(c,x,-x*.45,-.43+PI*(1-turn),1.22,1.22,()=>{
      oval(-120,0,340,.12,turn?'#88cfff':'#ff7514',.83);
      dart(c,0,0,0,1.67);
    });
    burst(c,a,d,0,0,'#83deff');slash(c,a,d+.07,-.43,'#5ca4ff');
  };

  // Kagutsuchi shapes the original radial spines and leaves a burning counter-shield.
  CineScenes.shaper=(c,t,a)=>{
    const {glow,ring,dot}=CineInk(c,a),R=a.rand,d=t-3.55,heat=a.meta.heat??1;
    const spin=.39*t+1.26*ease((d+.4)/1.43),extend=S((d+.37)/.37)-.93*S(d/.81);
    const core=137*ease(t/1.15);
    glow(0,0,510,'#d72cff',.28+.32*heat);
    for(let i=0;i<23;i++){
      const th=T*i/23+spin,reach=1-S((t-1.37-i*.032)/1.16);
      const x=cos(th)*(117+396*reach),y=sin(th)*(117+396*reach);
      at(c,x,y,th+1.57,1,S((t-.75*R(i))/.94),()=>{
        const h=125+R(i+61)*93+extend*(271+heat*84);
        at(c,0,0,.24*(1-extend),.75,h/241,()=>{
          path(c,'M-44 66Q4 -42 -26 -113Q-9 -115 0 -84L16 -241C83 -99 23 -73 41 -24L52 -49Q67 17 26 86Z',
            lacquer(c,53,'#86378c','#0c0316','#01000b','#420731'),'#e981ff',2.4);
          path(c,'M16 -241Q27 -159 11 -99Q55 -176 16 -241','#ffdcf4');
        });
        if(heat||i%2===0)tongue(c,t+i,-17,-43,69,141+107*heat,.57);
      });
    }
    dot(0,0,core,'#0e0216');
    for(let j=0;j<4;j++)ring(0,0,core+j*4,j%2?'#c16bff':'#fe98da',2);
    at(c,0,0,-spin*2,S(t/.94),S(t/.94),()=>{
      for(let j=0;j<3;j++){
        c.rotate(T/3);
        path(c,'M0 12C-92 -7 -97 -94 -16 -112Q-66 -74 0 -41Q40 -19 0 12','#cd1d54','#ff564a',2);
      }
    });
    glow(0,0,78,'#ff5679',.64);
    burst(c,a,d,0,0,'#fb4568',.59+.42*heat);
    if(d>0){
      const size=289*ease(d/.81);
      ring(0,0,size,'#da75ff',5);
      for(let i=0;i<33*a.quality;i++){
        const th=i*T/(33*a.quality)+spin;
        tongue(c,t+i,cos(th)*size,sin(th)*size,91,159*ease(d/.7),th+2.6);
      }
    }
  };
})();
