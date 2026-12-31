/* Each half of the cage closes from the spine. Later forms build on its
   joints, with separate pivots for the neck, shield, wrist and crest. */
CineScenes.guardian=function(c,t,a){
  const {sin,cos,PI,exp}=Math,stage=a.stage||5,h=a.hue??272;
  const sat=x=>Math.min(1,Math.max(0,x)),ease=(x,d=.44)=>{
    const y=sat((t-x)/d);return y*y*(3-2*y);
  };
  const beat=(x,d)=>exp(-(((t-x)/d)**2));
  const skull=stage>1?ease(.74,.58):0,flesh=stage>2?ease(1.43,.5):0;
  const armor=stage>3?ease(1.86,.45):0,crown=stage>4?ease(2.36,.63):0;
  const prep=ease(2.88,.5),cut=ease(3.38,.33),recover=ease(3.82,.9);
  const fan=a.variant==='greatfan';
  const slash=stage>=4||fan?cut:0,burst=beat(3.59,.18),fire=beat(1.32,.19)+burst;
  const ink=(light,opacity=1,shift=0)=>'hsla('+(h+shift)+',96%,'+light+'%,'+sat(opacity)+')';
  const rim=ink(83),lit=ink(95),night=ink(7),deep=ink(13),hot='#ffed87';
  function at(x,y,k,r,fn,alpha=1){
    if(alpha<=0||!k)return;
    c.save();c.translate(x,y);if(r)c.rotate(r);c.scale(k,k);c.globalAlpha*=sat(alpha);fn();c.restore();
  }
  function halves(fn){
    for(const s of [-1,1]){c.save();c.scale(s,1);fn(s);c.restore();}
  }
  function line(d,fill,edge,w=1.6){
    const p=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p);}
    if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke(p);}
  }
  function oval(x,y,r,v,fill,edge,w=2){
    c.beginPath();c.ellipse(x,y,r,v,0,0,PI*2);
    if(fill){c.fillStyle=fill;c.fill();}
    if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke();}
  }
  function shade(x,y,dx,dy,lights){
    const g=c.createLinearGradient(x,y,dx,dy);
    lights.forEach((v,i)=>g.addColorStop(i/(lights.length-1),ink(v)));
    return g;
  }
  function flare(x,y,r,v,power,amber=false){
    at(x,y,r,0,()=>{
      c.globalCompositeOperation='lighter';c.scale(1,v/r);
      const g=c.createRadialGradient(0,0,0,0,0,1);
      const color=n=>amber?'rgba(255,132,22,'+n+')':ink(52,n);
      g.addColorStop(0,color(.92));g.addColorStop(.33,color(.45));g.addColorStop(1,color(0));
      c.fillStyle=g;c.fillRect(-1,-1,2,2);
    },power);
  }
  function rivet(x,y,r=5){
    oval(x,y,r,r,deep,rim,1.3);oval(x-1,y-1,r*.48,r*.48,lit);
  }
  function wake(){
    c.globalCompositeOperation='lighter';
    for(let i=0;i<110*a.quality;i++){
      const n=a.rand(i+142),u=(a.rand(i+341)+t*(.33+n*.27))%1;
      const radius=164+188*a.rand(i+811),side=(i%2?1:-1);
      const x=side*(radius*(1-u*.33)+sin(t*3+i*31)*68),y=386-u*(576+skull*361);
      const len=(78+203*n)*(1+fire*.44),d=side*(56+63*sin(t*4+i)),w=n*61;
      at(x,y,1,0,()=>{
        c.beginPath();c.moveTo(0,0);c.bezierCurveTo(w,-len*.3,-d,-len*.62,d,-len);
        c.bezierCurveTo(-d*.8,-len*.47,-w,-len*.61,0,0);
        c.fillStyle=ink(48,.17+.14*fire,i%3?-5:13);c.fill();
        if(i%5===0){c.strokeStyle=ink(79,.5);c.lineWidth=1;c.stroke();}
      },sin(PI*u));
    }
  }
  function wing(){
    for(let j=7;j>=0;j--){
      const k=ease(2.42+.049*j,.55);
      at(86,12,k,-.21+.154*j+.056*sin(t*4+j*.34)-.24*(1-k),()=>{
        const len=(1-j*.047)*(1+.031*sin(t*4+j));
        c.scale(len,len);
        line('M0 22Q95 -281 294 -388 Q340 -415 386 -544 Q385 -347 315 -274 L347 -286 Q262 -124 186 -105 L221 -119 Q113 -7 0 22',
          shade(138,-175,281,-64,[66,28,12,52]),rim,2);
        line('M18 3Q154 -214 276 -304L219 -238L296 -305 Q206 -184 18 3',ink(76,.68));
        line('M0 22Q95 -281 294 -388 Q339 -422 386 -544Q359 -417 282 -362Q148 -266 0 22',ink(90,.83));
        for(let l=0;l<5;l++)at(188+23*l,-195-24*l,1,0,()=>{
          line('M0 0l38 -12l-54 32',null,ink(85,.48),1.25);
        });
      },k*.87);
    }
  }
  function cage(){
    const drift=stage>1?0:188;
    const g=shade(-14,0,14,0,[57,20,36]);
    if(skull)for(let i=0;i<6;i++)at(0,-95+23*i,skull,0,()=>{
      line('M-21 -12Q0 -17 21 -12L16 11L0 15L-16 11Z',g,rim,1.6);
    },skull);
    for(let i=0;i<12;i++){
      const k=ease(.03*(11-i),.18);
      at(0,18+24*i-drift,k,0,()=>line('M-16 -21Q0 -11 16 -21L13 9L0 19L-13 9Z',g,rim),k*.54);
    }
    for(let i=0;i<6;i++){
      const k=ease(.055+(5-i)*.112,stage>1?.36:.74);
      if(!k)continue;
      const radius=([188,223,248,255,247,218][i]+6*cos(t*4+i*.3))*(stage===1?1.13:1);
      const y=20+42*i-drift+(stage===1?i*28:0);
      const thickness=(20+2*i)*(stage===1?1.52:1);
      const bone=shade(0,y-18,0,y+115,[52,28,39,67,38]);
      for(const side of [-1,1]){
        c.save();c.scale(side,1);c.globalAlpha*=k;
        c.beginPath();
        for(const sign of [1,-1]){
          for(let l=0;l<=27;l++){
            const t=k*(sign===1?l:27-l)/27,theta=.054+t*(3.043-i*i*.0024);
            const w=thickness*.5*(1.1-.22*cos(theta))*(1-.18*sin(PI*t));
            const x=(radius-w*sign*sin(theta))*sin(theta),yy=y+59*(1-cos(theta))+w*sign*cos(theta)-21*sin(PI*t);
            if(!l&&sign===1)c.moveTo(x,yy);else c.lineTo(x,yy);
          }
        }
        c.closePath();c.save();c.globalAlpha*=.79;c.fillStyle=bone;c.fill();c.restore();
        c.lineWidth=6;c.strokeStyle=ink(64,.35);c.stroke();c.lineWidth=1.6;c.strokeStyle=lit;c.stroke();
        const ang=.054+k*(3.043-i*i*.0024);
        flare(radius*sin(ang),y+59*(1-cos(ang)),42,72,(1-k)*1.5);
        c.restore();
      }
    }
  }
  function plate(j){
    const k=ease(1.71+(4-j)*.104,.44);
    at(0,21+64*j+108*(1-k),1,0,()=>{
      line('M-238 -88 Q-19 44 238 -88 L213 6Q0 122 -213 6Z',
           shade(-203,-44,172,40,[49,27,17,35,11,45]),rim,2.4);
      line('M-230 -72Q0 51 230 -72 Q0 83 -230 -72',ink(71,.67));
      line('M-215 -9Q0 99 215 -9 L212 7Q0 122 -212 7Z',night,rim,1);
      halves(()=>{
        for(let i=0;i<4;i++)at(48+i*46,22-i*i*3.86,1,-.05-.135*i,()=>{
          line('M-6 -19l6 3l6 -3l-2 34q-3 5 -8 0Z',deep,rim,1.15);
          line('M-4 -9l8 6l-8 7l7 6',null,ink(73),2);
        });
      });
      flare(0,4,311,55,1-k);
    },k);
  }
  function face(){
    const jaw=13*(1-ease(1.48,.4)) + 11*fire;
    const pearl=shade(-123,-85,111,135,[84,39,18,53,21]);
    line('M-91 45C-156 -92 -80 -147 0 -147S156 -92 91 45L61 62L34 111H-34L-61 62Z',
      pearl,rim,3);
    line('M-87 -67 Q-51 -117 6 -121Q-67 -94 -87 -67',ink(89,.7));
    at(0,jaw,1,0,()=>{
      line('M-73 47L-43 113Q0 141 43 113L73 47L0 73Z',deep,rim,2.3);
      halves(()=>{
        for(let j=0;j<4;j++)at(8+14*j,97-j*j*2.7,.95,-.089*j,()=>{
          line('M-6 -12L5 -12L6 8L-6 10Z',pearl,rim,1);
        });
      });
    });
    halves(()=>{
      line('M4 29L15 50 2 52Z',night,rim);
      line('M0 62Q44 63 65 34L59 67Q33 84 0 82',deep,rim,2);
      for(let j=0;j<4;j++)at(8+14*j,73-j*j*1.6,1,-.09*j,()=>{
        line('M-6 -8L5 -10L6 9L-6 9Z',pearl,rim,1);
      });
      line('M12 -26Q37 -31 86 -47L73 5Q43 30 18 18Z',night,rim,1.5);
      if(flesh)at(0,0,1,0,()=>{
        line('M105 -78L62 -31L80 26L37 70L10 67L25 84Q104 55 105 -78',ink(27),ink(89),2);
        for(let j=0;j<5;j++)line('M'+(18+8*j)+' 27q6 8 10 18l12 -14',null,ink(68),1.5);
      },flesh);
      if(armor)at(0,130*(1-armor),1,0,()=>{
        line('M0 37Q64 68 114 -25L99 72L41 136L13 134L0 145Z',
          shade(11,30,83,115,[43,12,33,12]),rim,2);
        line('M0 79L35 75L68 55 L40 95L21 82L0 111Z',night,ink(78),2);
        line('M17 56Q61 48 80 22L49 59Z',ink(79));
        line('M34 129L86 67L69 76Z',ink(65));
      },armor);
      if(armor)at(0,-95*(1-armor),1,0,()=>{
        line('M0 -161Q122 -159 134 -36 L185 65L126 53L96 -19L0 -13',
          shade(50,-140,95,24,[57,13,35,10]),rim,2);
        for(let j=0;j<3;j++)at(106,-43+48*j,1,-.14*j,()=>{
          line('M0 0L45 -13L81 43L19 37Z',pearl,rim);
          line('M18 26L69 35L54 21Z',ink(72));rivet(30,10);
        });
        line('M0 -158Q47 -112 39 -45M0 -158Q85 -115 87 -40',null,ink(79,.72),2);
        line('M0 -78Q90 -43 136 -72L93 -27L0 6',pearl,lit,3);
        line('M0 -58L102 -54L0 -5Z',ink(16));
        at(0,0,.68+.37*crown,.55*(1-crown),()=>{
          line('M0 -39Q78 -43 114 -172Q128 -225 211 -251Q160 -208 160 -143L185 -152Q136 -25 0 -20',
            shade(97,-184,161,-117,[83,50,21,59]),lit,2.8);
          line('M3 -28Q129 -61 136 -146Q129 -52 3 -28',lit);
        });
      },armor);
      at(0,0,1,0,()=>{
        line('M17 -13L74 -30L62 -5 Q46 10 24 0Z',hot,'#fffada',2);
        line('M17 -13L74 -30L62 -15Z','#ffffea');
        flare(42,-9,54,24,.57+fire,true);
        flare(47,-9,44+237*fire,3,fire,true);
      },ease(1.01,.18));
    });
    if(armor)at(0,0,1,0,()=>{
      line('M0 -136Q62 -72 0 -32Q-62 -72 0 -136',night,rim,2);
      line('M0 -116Q31 -79 0 -56Q-31 -79 0 -116',hot);
      line('M0 -28L19 26L0 54L-19 26Z',shade(-17,5,17,2,[59,21,58]),lit);
    },armor);
  }
  function fist(s){
    const cleave=slash*(1-.82*recover),pull=(fan?1:armor)*prep*(1-cut);
    const x=232-(s<0?cleave*282+pull*44:0),y=136+32*sin(3+t*2)-(s<0?pull*69-cleave*66:0);
    const lift=ease(.97,.54);
    at(x+122*(1-lift),y+109*(1-lift),lift,-.21+.3*lift,()=>{
      const bone=shade(-88,0,81,18,[68,31,16,56]);
      if(s>0&&armor){
        at(-32,0,armor,.66*(1-armor)-.11*t,()=>{
          c.scale(.72,1);
          oval(0,0,198,202,shade(-90,-100,130,178,[55,15,37,8]),lit,4);
          for(let j=0;j<3;j++)at(0,0,1,j*2.0944,()=>{
            line('M0 -18C-18 -137 135 -184 166 -63 Q84 -121 0 -18',ink(58),rim,2);
            line('M4 -16Q106 -109 166 -63Q61 -83 4 -16',ink(88));
          });
          for(const r of [30,39,164,188])oval(0,0,r,r,null,rim,2);
          for(let j=0;j<16;j++)at(0,0,1,j*PI/8,()=>rivet(176,0,4));
          oval(0,0,21,21,hot);flare(0,0,78,78,.9,true);
        });
        return;
      }
      if(fan&&s<0){
        const turn=.04+pull*.24-cleave*1.14;
        at(0,0,ease(1.46,.78),turn,()=>CineArms.fan(c,t,a,1-.75*beat(3.49,.18),true));
      }else if(armor){
        const angle=.06+pull*.54-cleave*1.71;
        at(0,0,armor,angle,()=>{
          line('M-10 118L-14 -96L14 -96L10 118Z',night,rim);
          for(let n=0;n<11;n++)line('M-12 '+(n*17-75)+'l22 14',null,ink(71),4);
          c.scale(1,ease(2.26,.68));
          line('M-19 -95Q-22 -489 49 -754L19 -519L19 -95Z',
            shade(-16,-440,28,-430,[99,49,26,91]),lit,4);
          line('M-16 -95Q-18 -504 49 -754Q-6 -445 -7 -95Z',lit);
          line('M-83 -116Q0 -86 83 -116L24 -68H-24Z',bone,lit);
          rivet(0,-94,15);flare(0,-338,46,412,.61);
        });
      }
      for(let j=3;j>=0;j--)at(j*7-13,-48+33*j,1,.04*j,()=>{
        line('M-78 -17C-59 -32 43 -28 60 -14L77 14Q65 26 32 19L-58 17Z',bone,rim,2.1);
        line('M-46 -15L-30 12M29 -19L34 12',null,ink(75),2);
        line('M-36 -14L12 -14L-19 -8Z',lit);
      });
      line('M-62 -64Q-97 -64 -84 -14L-36 17Q-5 19 -15 -10Z',bone,rim,2);
    },lift);
  }
  c.save();
  c.lineJoin='round';c.lineCap='round';
  const push=stage>1?1-ease(.38,1.12):0;
  const tilt=.026*sin(2*t)-.075*slash*(1-recover);
  flare(0,20,530,697,.68*ease(.04)+.35*fire);
  at(0,0,1,0,wake,ease(0));
  at(0,-198*push+15*sin(3*t),1+.38*push+.11*prep-.16*cut+.08*recover,tilt,()=>{
    if(crown)halves(wing);
    if(skull)halves(()=>at(0,0,skull,0,()=>{
      line('M0 37Q153 38 210 -41Q84 -59 63 -127L9 -153Q42 -37 0 37Z',shade(44,-100,21,29,[63,11,45]),rim);
      for(let j=0;j<4;j++)at(37+j*18,-58+j*12,1,0,()=>{
        line('M0 14L-5 -14L13 -12L20 12Z',deep,rim,1.25);
      });
    },skull));
    halves(()=>{
      if(skull)at(0,79*(1-skull),1,0,()=>{
        line('M14 -35Q86 -85 261 -81Q370 -80 321 147L271 212L218 -22L16 1Z',
          shade(87,-81,89,6,[71,32,12]),rim,2.5);
        oval(254,-49,48,44,ink(25),rim,3);rivet(247,-46,17);
      },skull);
    });
    cage();
    if(flesh)halves(()=>{
      for(let i=0;i<15;i++)at(0,23+i*17,flesh,-.35+sin(t*4+i)*.016,()=>{
        line('M0 0 Q148 -68 266 -10 Q145 -18 0 18Z',ink(27,.75),ink(78,.65),1.4);
      },flesh);
    });
    if(stage>=4)for(let i=4;i>=0;i--)plate(i);
    halves(()=>{
      for(let j=0;j<4;j++){
        const k=stage>=4?ease(1.95+j*.077,.51):0;
        at(174+12*j,-81+42*j,k,-.12*j-.26*(1-k),()=>{
          line('M0 -8Q107 -91 191 -19L209 42Q117 1 32 54Z',shade(14,-34,175,12,[65,23,38,12]),rim,2.7);
          line('M11 -4Q103 -81 191 -19Q102 -66 11 -4',lit);
          line('M124 -7L173 4L190 21L143 11Z',ink(64));
          for(let i=0;i<4;i++)rivet(42+31*i,17-10*sin(i*.88));
        },k);
      }
    });
    if(skull)at(-19*sin(t*2),-183+161*(1-skull)+7*sin(t*4)+19*prep,skull,.08*sin(t*2),face,skull);
    if(a.variant==='clad')CineArms.mantle(c,t,a);
    if(skull)halves(fist);
    else if(fan){c.save();c.scale(-1,1);fist(-1);c.restore();}
  },ease(.01,.18));
  if(stage>=4&&!fan&&cut&&!recover){
    at(-239,155,1,.05,()=>{
      c.globalCompositeOperation='lighter';
      for(let i=0;i<7;i++){
        c.beginPath();c.arc(0,0,448+20*i,-2.3+cut*.78,-2.3+2.56*cut);
        c.strokeStyle=ink(96-i*6,.89-i*.075);c.lineWidth=26-i*2.7;c.stroke();
      }
    },burst);
  }
  flare(0,98,819,268,.58*burst);
  c.save();c.globalCompositeOperation='lighter';
  for(let i=0;i<120*a.quality;i++){
    const u=(a.rand(1532+i)+t*(.5+.47*a.rand(776+i)))%1;
    const x=(a.rand(700+i)-.5)*(761+335*burst)+sin(i+t*2)*73,y=390-u*952;
    at(x,y,1,.6*cos(i+t*1.3),()=>line('M0 0L3 -5L-1 -26L-2 -3Z',i%5?rim:hot),sin(PI*u)*ease(0,.35));
  }
  c.restore();c.restore();
};
