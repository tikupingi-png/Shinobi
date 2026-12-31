// The second half of the clan sequence. The flood, storm and shark each have a
// different point of view: just above the water, from below the clouds, underwater.
(function(){
  const {sin,cos,PI,exp,abs,sqrt}=Math,T=2*PI;
  const {clip,S,ease,frac,paint,path,veil,shards}=CineBrush;
  const {at,burst,shock,tongue,dart}=CineArms;
  const {pulse,lacquer,gold,leaf}=CineLegacy;
  const {wash,moon,traveller}=CineClans;
  const black='#060916';
  function ripple(c,a,x,y,r,t,color){
    const {ring}=CineInk(c,a);
    at(c,x,y,0,1,.21,()=>{
      for(let i=0;i<5;i++){
        const f=frac(i*.2+t*.38);
        at(c,0,0,i,1,1,()=>ring(0,0,(1+f)*r,color,3+i*.55,0,3.8),1-f);
      }
    });
  }
  CineScenes.dominion=(c,t,a)=>{
    const {glow,line,dot,oval}=CineInk(c,a),R=a.rand,k=S(t/2.75);
    wash(c,a,'#062b3669','#114e44a8');moon(c,a,73,-289,127,'#74dfd4');
    traveller(c,0,121,1.51,t);
    at(c,0,405-435*k,0,1,1,()=>{
      const water=paint(c.createLinearGradient(0,0,0,665),'#50b9c9','#123546','#0e6167','#050c24');
      path(c,'M-1800 57Q-430 -72 0 0T1800 3V1800H-1800Z',water,'#cfffff',5);
      oval(0,33,291,.22,'#bbffff',.76);
      ripple(c,a,0,2,127,t,'#c6fff7');
      for(let j=0;j<90*a.quality;j++){
        const x=frac(R(j)+.026*sin(t*3+j))*1060-530,y=R(j+24)*628;
        line([x,y,x+44,y+6*sin(3*t+j),x+118,y-3],'#b0faff56',2);
      }
      for(let j=5;j>=0;j--){
        const x=[-16,225,-225,31,297,-269][j],y=[298,181,125,81,435,477][j]+8*sin(j+3*t);
        const size=j===0?1.67:.66+R(j)*.42,open=S((t-2.96+.21*j)/.58)*(1-pulse(t,4.4+j*.1,.096));
        ripple(c,a,x,y,88*size,t+j,'#72dada');
        at(c,x,y,0,size,size*open,()=>{
          path(c,'M-96 0Q-2 -86 96 0Q2 78 -96 0Z',black,'#76fff5',3);
          glow(0,-3,81,'#00cfe3',.64);
          dot(0,-3,35,'#9bffe5');dot(9*sin(t*4+j),-3,23,black);dot(-8,-16,8,'#ffffff');
          path(c,'M-89 3Q-43 28 36 28Q-20 50 -89 3','#56ffe2');
        });
      }
    });
  };
  function fork(c,a,x,y,X,Y,i,power){
    const {line}=CineInk(c,a),v=[x,y],R=a.rand;
    for(let j=1;j<=16;j++){
      const u=j/16,q=sin(u*PI)*power;
      const bx=x+(X-x)*u+q*(R(i+j)-.5)*93,by=y+(Y-y)*u+q*(R(i+3*j)-.5)*66;
      v.push(bx,by);
      if(j%5===1)line([bx,by,bx+q*59,by+28*power,bx+q*47,by+48*power,bx+q*98,by+92*power],'#b0bcf2',1.8);
    }
    line(v,'#4e71ff52',19*power);line(v,'#a6daffae',10*power);line(v,'#ffffff',3.6*power);
  }
  CineScenes.sovereign=(c,t,a)=>{
    const {glow,oval}=CineInk(c,a),R=a.rand;
    wash(c,a,'#120d2bdd','#11123a52');
    for(let i=0;i<65*a.quality;i++){
      const y=frac(R(i)+t*1.03)*1580-834;
      const x=R(i+319)*970-485-.14*y;
      c.strokeStyle='#b9ccff68';c.lineWidth=1.5;c.beginPath();c.moveTo(x,y);c.lineTo(x-9,y+68);c.stroke();
    }
    const u=S((t-.35)/3.17),h=1.57+u*1.74,phase=(t-.7)*3.31;
    for(const [i,t0] of [.72,1.67,2.58,3.55].entries()){
      const x=(i%2?1:-1)*(128-14*i),y=76+i*84;
      oval(x,y,314,.31,'#739bff',pulse(t,t0,.49));shock(c,a,t-t0,x,y,'#b5efff');
      if(abs(t-t0)<.19)fork(c,a,-127+i*83,-920,x,y,i+Math.floor(t*22),1.27);
    }
    at(c,0,85+244*u-23*abs(sin(phase)),.06*sin(phase),h,h,()=>{
      traveller(c,0,0,1,t,.51*sin(phase));
      const key=Math.floor(t*12);
      for(const z of [-1,1]){
        fork(c,a,z*14,-193,z*51,-107,key+z,.48);
        fork(c,a,z*37,-124,z*(14+43*sin(phase)),-7,key+3*z,.39);
      }
      glow(0,-159,127,'#5168ee',.77);
      fork(c,a,-87,-375,-10,-145,key,.77);
    });
  };
  CineScenes.volcano=(c,t,a)=>{
    const {dot,glow,oval,chunk,line}=CineInk(c,a),R=a.rand;
    wash(c,a,'#2d090c75','#180909ee');
    for(let i=0;i<61*a.quality;i++){
      const y=R(i)*1284-645,x=R(i+61)*900-450;
      chunk(x,y,16+R(i+87)*31,i,i%2);
    }
    for(const [i,t0] of [.52,1.55,2.56,3.55].entries()){
      const s=.45+i*.22,d=t-t0,z=i%2?-1:1;
      const x=(78+i*17)*z,y=-362+i*184+9*i*i;
      if(d<-.41)continue;
      at(c,x,y,z*.17,z*s,s,()=>{
        const heat=ease(d/.18)*(1-.69*S(d/3.6));
        glow(0,0,289,'#fd310a',heat);
        at(c,0,0,0,1,1,()=>{
          path(c,'M-45 133Q-66 87 -35 29C-18 -9 -105 -46 -63 -105Q-14 -144 62 -87Q96 -59 53 24Q86 178 -8 167Q-29 167 -45 133Z',lacquer(c,68,'#b32c0a','#ffda34','#ff5907','#a1220a'),'#ffcb36',4);
          for(let j=0;j<5;j++)dot(-56+j*32,-143+j*6,24-j*2,'#ffd44a');
          for(let j=0;j<18;j++){
            const l=R(j)*210-81;
            line([-34,l-8,3,l+13,17,l+3,51,l+7],'#9c260b94',2+6*R(j+18));
          }
        },heat);
        for(let j=0;j<6;j++)tongue(c,t+j,cos(j*3)*62,126-j*37,18,heat*(52+R(j)*148),.24,true);
        at(c,0,-542*(1-ease((d+.41)/.41))-429*S((d-.08)/.6),0,1,1,()=>{
          path(c,'M-45 -745L73 -745L56 -191Q107 -71 57 98L27 170L-64 132L-73 -105Z',black,'#ffb355',6);
          for(let j=0;j<7;j++)line([-63,-63-j*36,66,-113-j*36],'#7c3123',17);
        },1-S((d+.05)/.34));
      });
      burst(c,a,d,x,y,'#ff8b1c',.48);
      oval(x,y,224,.8,'#ff8722',pulse(d,0,.24));
    }
    for(let i=0;i<82*a.quality;i++)dot(R(i+50)*925-439,628-1290*frac(R(i)+t*.18),3+R(i)*4,'#ff9437');
  };
  CineScenes.shark=(c,t,a)=>{
    const {dot,line,ring,glow}=CineInk(c,a),R=a.rand;
    const dive=S((t-1.24)/.78);
    wash(c,a,'#00789780','#021022');
    glow(0,-221,729,'#259de1',.58);
    at(c,0,57-95*t,0,1,1,()=>{
      const x=741-782*t;
      at(c,x,0,0,1,1,()=>{
        path(c,'M-194 0Q-95 -38 80 -236Q47 -51 157 6Z',black,'#63cadd',4);
        ripple(c,a,0,-15,184,t,'#efffff');
      });
    },1-dive);
    at(c,0,0,0,1,1,()=>{
      wash(c,a,'#21879e','#01071c');
      for(let j=0;j<8;j++){
        const x=-750+177*j+78*sin(j+t);
        path(c,'M'+x+' -820l77 0 -389 1452Z','#adffff16');
      }
      const k=ease((t-1.78)/1.94),s=.1+.97*k+1.35*S((t-3.49)/.73);
      at(c,-330+330*k,-278+264*k,-.31+.36*k,s,s,()=>{
        path(c,'M-246 89L-625 368L-232 275Q0 412 247 278L649 343L263 81L59 -190L-16 -448L-66 -172Z',black);
        path(c,'M-251 32Q-286 -214 0 -264Q298 -205 247 97Q148 395 0 352Q-232 303 -251 32Z',
          paint(c.createLinearGradient(0,-271,0,248),'#062235','#366b80','#a4bbbc','#254354'),'#0b2b4b',6);
        for(const z of [-1,1]){
          dot(z*210,-76,22,black);dot(z*207,-81,6,'#defffe');
          line([z*36,-120,z*62,-116],black,7);
        }
        for(const z of [-1,1])at(c,0,0,0,z,1,()=>{
          path(c,'M138 -69Q218 -77 246 -118L218 -56ZM168 4L226 -25L238 5L229 32L225 0Z','#021727');
          path(c,'M31 -165Q174 -133 224 -164Q181 -122 31 -165Z','#547b8b');
        });
        at(c,0,29,0,1,.04+.96*S((t-2.76)/.72),()=>{
          path(c,'M-225 30Q-204 -95 0 -92Q216 -95 225 30Q141 266 0 275Q-151 267 -225 30Z','#190f24','#9f5261',14);
          for(const z of [-1,1])for(let i=-8;i<=8;i++){
            const f=i/8,x=i*24,y=z===1?-89+f*f*79:270-182*f*f;
            at(c,x,y,z*.73*f,1,z*(.95+.13*sin(i)),()=>{
              path(c,'M-15 -4L14 -4L2 68Z','#f4e3bf','#37203a',2);
              path(c,'M-11 0L-2 0L1 55Z','#ffffff');
            });
          }
        });
      });
      for(let j=0;j<61*a.quality;j++){
        const y=637-1410*frac(R(j)+t*(.09+.13*R(j+3))),x=876*R(j+6)-437;
        ring(x,y,R(j+2)*14,'#bff8ff75',2);
      }
    },dive);
    if(t>3.64)wash(c,a,'rgba(3,3,14,'+S((t-3.64)/.46)+')','rgba(2,2,9,'+S((t-3.64)/.46)+')');
  };
  CineScenes.wires=(c,t,a)=>{
    const {ring,dot,line,glow}=CineInk(c,a),R=a.rand,d=t-3.39;
    wash(c,a,'#160d31ad','#59375355');moon(c,a,120,-176,214,'#e1a58d');
    const f=S((t-3.06)/.32),tip=147-108*f;
    for(let i=0;i<62*a.quality;i++){
      const v=R(i),u=ease((t-.05-i*.022)/1.31),drop=clip((d-R(i+4)*.22)/.86);
      const x=(R(i+3)-.5)*(961+218*drop)+sin(i+t*2)*37;
      const y=-1420+(938+514*v)*u+drop*drop*1625;
      if(y<-950||y>1060)continue;
      if(!drop)line([-56,tip,x*.45,tip+(y-tip)*.45+149*(1-f),x,y],'#fff4d690',.75+v);
      const r=.11+.33*v*v+.57*drop;
      at(c,x,y,2*i+t*3+d*drop*21,r,r,()=>{
        for(let j=0;j<4;j++)at(c,0,0,j*T/4,1,1,()=>{
          path(c,'M-23 -17Q21 -26 58 -142L37 -30L28 21Z','#192034','#e2edff',2.4);
          path(c,'M-20 -17Q21 -26 58 -142Q37 -36 2 -12Z','#f5fbff');
        });
        dot(0,0,29,black);ring(0,0,19,'#9b95c1',6);ring(0,0,127,'#f8f6ff87',4,0,2.4);
      });
    }
    at(c,-56,tip,.27-.72*f,1,1,()=>{
      path(c,'M-170 840L-107 324Q-81 216 -51 185L-26 35Q-18 -26 28 11L31 204Q133 199 128 298Q201 303 196 389L95 532L152 865Z',
        lacquer(c,152,'#472233','#251527','#aa5140','#3b1940'),'#f7ad8e',6);
      path(c,'M29 207Q13 244 0 310M127 288Q110 276 75 331M-25 46Q4 74 31 50M-39 99Q-14 123 31 105',null,'#3e2032',5);
      for(let j=0;j<6;j++)line([-38,40+11*j,33,58+j*6],'#e8e1de',3);
      glow(0,69,150,'#ffffff',pulse(d,0,.1));
    },1-S((d-.04)/.28));
    burst(c,a,d,-47,62,'#ffded3',.48);
  };
  // The palms sit on concentric curved ribs. Reduce distant tiers first.
  function timber(c,s,detail){
    const dark='#482420';
    at(c,0,0,0,s,s,()=>{
      path(c,'M-31 93L-35 42Q-55 0 -64 -27Q-73 -57 -51 -49L-35 -26L-39 -92Q-37 -110 -24 -103L-18 -53L-19 -116Q-8 -133 -3 -116L0 -56L4 -127Q15 -141 21 -119L23 -55L30 -99Q43 -109 46 -92L43 19L27 48L29 90Z',detail?gold(c):'#c48245',dark,5);
      path(c,'M-42 -12Q-15 -21 19 -3Q-24 -6 -27 33M-31 50L29 50L27 65L-32 65M-55 -41Q-25 -5 -29 14',null,dark,4);
      if(detail)path(c,'M-36 37Q1 48 32 35M-9 -111L-6 -54M13 -121L11 -52M37 -85L35 -51',null,'#fff2a1',3);
    });
  }
  CineScenes.buddha=(c,t,a)=>{
    const {ring,dot,line,glow}=CineInk(c,a),d=t-3.55,u=S(t/3.3),v=ease(d/.78);
    wash(c,a,'#d174291d','#2d130d9d');
    glow(0,-95,630,'#f3a342',.65);
    const zoom=1.97-u*1.14;
    at(c,0,-295+267*u,0,zoom,zoom,()=>{
      const wood=lacquer(c,272,'#38171a','#834525','#f3ba67','#824025','#35151e');
      for(let i=4;i>=0;i--){
        const r=222+i*78,arms=14+Math.round(i*5*a.quality);
        ring(0,0,r,'#5e2713',28);ring(0,0,r,'#ffbd67',5);
        for(let j=-arms;j<=arms;j++)at(c,0,0,j*2.08/arms+.036*sin(t+i),1,1,()=>{
          const h=r+32*sin(j*3+t*2)-113*(1-u);
          line([0,-110,-25,-h*.8,0,-h],'#4c2920',27);line([7,-117,-19,-h*.8,6,-h],'#d49050',9);
          c.translate(0,-h);timber(c,.29+i*.032,false);
        });
      }
      ring(0,-46,190,'#45211c',31);ring(0,-46,188,'#f7ca76',7);
      path(c,'M-192 112Q-185 29 -68 17L-56 -41H59L65 14Q191 42 204 160L284 292H-282Z',wood,'#461d19',7);
      for(let j=0;j<8;j++)at(c,0,j*13,0,1,1,()=>{
        path(c,'M-146 45Q-61 212 129 32Q39 202 -146 45','#53231b','#cf8646',3);
      });
      dot(0,-167,52,'#42211b');
      for(let j=0;j<25;j++)dot(80*cos(j*T/25),-75+83*sin(j*T/25),21,wood);
      path(c,'M-83 -89Q-41 -60 0 -99Q58 -62 80 -89L65 -8Q0 73 -65 -8Z',wood,'#52211c',5);
      for(const z of [-1,1])at(c,0,0,0,z,1,()=>{
        path(c,'M7 -47Q25 -78 62 -51Q32 -65 7 -39M12 -36Q32 -24 58 -43Q32 -16 12 -36M8 -42L17 -14L1 -11', '#351716');
        path(c,'M70 -41Q107 -83 83 11L70 19Z',wood,'#5e2916',4);
        at(c,166,131,z*.16,1,1,()=>timber(c,1.14,true));
      });
      path(c,'M-22 3Q0 -2 23 3Q0 16 -22 3','#622a1e');dot(0,-68,9,'#ffde81');
      glow(0,-68,56,'#ffa52c',.67);
    });
    for(const z of [-1,1])at(c,342*z,110+212*v,z*.27,1,1,()=>timber(c,1.67*v,true));
    for(let i=0;i<32*a.quality;i++)veil(c,912*frac(a.rand(i)+t*.048)-456,308+a.rand(i+23)*125,186,75,'#fff3d4',.37);
    traveller(c,0,421,.24,t);
    shock(c,a,d,0,344,'#ffdda0');
  };
  CineScenes.yellow=(c,t,a)=>{
    const {glow,line,ring}=CineInk(c,a),tex=a.image('kunai'),R=a.rand;
    wash(c,a,'#29170c25','#422d197a');
    // Cut directly to the aftermath at each landing. The point always stays fixed.
    for(const [i,t0] of [.61,1.82,2.73,3.55].entries()){
      const d=t-t0,x=[-204,209,-166,-212][i],y=[-214,-86,18,247][i],z=i===1?-1:1;
      glow(x,y,710,'#ffdf87',pulse(d,0,.067));
      if(d<0)continue;
      const s=.45+i*.213,r=-.51+.27*sin(d*57)*exp(-4*d);
      at(c,x,y,0,s*z,s,()=>{
        for(let j=0;j<9;j++)line([0,0,-38+81*R(j),R(j+23)*165-66,146*R(j)-91,229*R(j+9)-106],black,4);
        at(c,0,0,r,1,1,()=>{
          glow(246,0,372,'#ffcc2a',.48);
          if(tex)c.drawImage(tex,-39,-100,600,200);
          else dart(c,0,0,PI,2);
          ring(488,0,38,'#ffe7a4',2.2);
          path(c,'M-16 0L157 -32L185 -22L154 -28ZM-16 0L161 31L153 26Z','#fff7cd');
        });
      });
      burst(c,a,d,x,y,'#ffdc62',.62);
    }
    for(let i=0;i<12*a.quality;i++)leaf(c,1060*frac(R(i)+.29*t)-530,583-1193*frac(R(i+33)+t*.13),i+t,.6,t*3+i,'#c9801a');
  };
  CineScenes.hundred=(c,t,a)=>{
    const {glow,line}=CineInk(c,a),k=S((t-1.42)/2.11);
    wash(c,a,'#1f0e2e','#5e2a35');
    // A close crop of the brow. The release runs down the skin before the lids lift.
    at(c,0,13+93*(1-k),0,1.3-.3*k,1.3-.3*k,()=>{
      path(c,'M-410 -395Q-20 -671 398 -438L352 336L0 580L-368 308Z',
        lacquer(c,423,'#45152a','#c46b57','#f4ac76','#cd735e','#461727'));
      for(const z of [-1,1])at(c,0,0,0,z,1,()=>{
        path(c,'M12 -511Q186 -361 277 -115L253 -267Q368 -32 251 357Q317 300 368 148L403 426L631 -574L137 -721Z',black,'#6b3b55',6);
        path(c,'M45 154Q182 65 292 122Q158 102 45 177ZM62 199Q162 248 275 168Q153 273 62 199Z',black);
        const j=S((t-3.46)/.51);
        at(c,156,206,-.12,1,j,()=>{
          path(c,'M-92 -4Q5 -85 98 -24Q-6 44 -92 -4Z','#fff2c1',black,7);
          c.beginPath();c.arc(0,-17,33,0,T);c.fillStyle=black;c.fill();
          glow(3,-9,45,'#fb8df8',.8);
        });
        const ink='#340f31';
        for(const [j,pts] of [
          [0,[0,-17,138,-134,143,-332,232,-464]],
          [1,[0,-16,82,8,189,-23,303,64,279,239,185,304,179,560]],
          [2,[31,2,63,74,25,118,36,255,-1,292]],
          [3,[120,-120,246,-114,353,-18]]
        ]){
          const u=S((t-1.44-j*.26)/1.52);
          c.setLineDash([982*u,1580]);
          line(pts,ink,19+j*3);line(pts,'#893c68',4);
          c.setLineDash([]);
        }
      });
      const s=.62+.52*k+.13*pulse(t,3.55,.19);
      at(c,0,-12,0,s,s,()=>{
        path(c,'M0 -88L57 0L0 81L-57 0Z',black,'#ffbafa',5);
        path(c,'M0 -68L40 0L0 61L-40 0Z',lacquer(c,38,'#601a68','#ffb8ff','#7a2bc2'));
        path(c,'M0 -68L40 0L0 -6L-40 0Z','#fff4ff9c');
        glow(0,-9,245,'#e139fa',.36+.55*pulse(t,3.55,.27));
      });
    });
  };
  function seal(c,a,col){
    const {ring,line,dot}=CineInk(c,a);
    ring(0,0,195,col,5);ring(0,0,201,col,2);ring(0,0,117,col,9);
    for(let i=0;i<4;i++)at(c,0,0,i*PI/2,1,1,()=>{
      path(c,'M-42 -154Q-70 -181 -24 -189L-25 -179Q-48 -173 -36 -160L-11 -169L14 -149L37 -171L4 -177L53 -189L50 -154L27 -151L34 -126L12 -138L-4 -155L-27 -126Z',col);
      for(let j=0;j<6;j++)at(c,0,0,.4+j*.145,1,1,()=>{
        line([0,-146,0,-194],col,3+j%2*4);
        dot(0,-136,4,col);
      });
      path(c,'M-21 -10C-147 -91 16 -156 37 -66Q40 -23 -9 -43Q-28 -65 0 -73Q-18 -48 12 -52Q39 -71 0 -89Q-82 -94 -21 -10Z',col);
    });
  }
  CineScenes.altar=(c,t,a)=>{
    const {glow,dot,line}=CineInk(c,a);
    wash(c,a,'#160d1dd9','#331411ec');
    const wood=lacquer(c,288,'#31100e','#97401e','#371923','#86331a','#290d16');
    path(c,'M-393 272H393L280 355L244 729H151L170 388H-170L-151 729H-251L-290 360Z',wood,'#dda35e',4);
    path(c,'M-410 273L-299 149H299L410 273Z',wood,'#e28b52',6);
    for(let i=0;i<4;i++)line([-381,293+i*15,381,293+i*15],i%2?'#9a4321':'#f8bc6f',6);
    path(c,'M-160 -498H160V119Q160 191 234 260H-203Q-160 218 -160 120Z',
      paint(c.createLinearGradient(0,-450,0,236),'#573126','#e4bc7c','#ffd38d','#be7135'),'#e09a47',6);
    for(const z of [-1,1])at(c,0,0,0,z,1,()=>{
      line([151,-480,151,121,174,228],'#942e1d',8);
      for(let j=0;j<3;j++){
        const x=208+57*j,h=65+55*j,y=199+18*j,h0=2.3+z*.13+.04*j;
        c.fillStyle=lacquer(c,351,'#e2af62','#f1eab8','#ffac49');c.fillRect(x-14,y-h,28,h);
        dot(x,y-h,14,'#ffd9a1');line([x,y-h,x,y-h-23],black,4);
        const fire=1-S((t-3.56-.09*j)/.17);
        glow(x,y-h-31,115,'#ff931c',fire*.8);
        tongue(c,t+h0,x,y-h-15,23,(69+9*cos(t*4+j))*fire,.11*sin(t*3),true);
      }
    });
    const overlap=S((t-2.65)/.91);
    for(const z of [-1,1]){
      const u=ease((t-(z<0?.44:1.55))/.85),s=.68+.33*(1-overlap);
      at(c,0,-78+z*153*(1-overlap),(z===1?PI/4:0)+z*(1-u)*2.1,s,s,()=>{
        glow(0,0,341,'#ffac29',.45+.32*pulse(t,3.55,.2));
        seal(c,a,z<0?black:'#a02317');
      },u);
    }
    burst(c,a,t-3.55,0,-78,'#ffc056',.79);
  };
})();
