// Black flame and the war fan. A short cast can enter at any point in the swing.
var CineArms=(function(){
  const {sin,cos,PI,exp,abs,atan2}=Math,T=2*PI;
  const {clip,ease,S,frac,paint,path,veil}=CineBrush;
  const pulse=(t,at,d)=>exp(-(((t-at)/d)**2));
  function at(c,x,y,angle,w,h,draw,opacity=1){
    if(opacity<=0||!w||!h)return;
    c.save();c.translate(x,y);c.rotate(angle);c.scale(w,h);c.globalAlpha*=clip(opacity);
    draw();c.restore();
  }
  // Two independently moving edges, a reverse curl and a trailing coal.
  function tongue(c,time,x,y,w,len,angle,hot=false){
    if(len<2)return;
    const k=sin(time*7.3),b=cos(time*5.4),l=sin(time*3.1);
    at(c,x,y,angle,w/50,len/180,()=>{
      const red=hot?'#ff9637':'#ce71ff';
      c.beginPath();c.moveTo(0,8);
      c.bezierCurveTo(-43,-14,-13+16*b,-74,-31+13*k,-93);
      c.quadraticCurveTo(-12+22*b,-86,-8,-65);
      c.bezierCurveTo(13,-97,-43*k,-129,26*l,-180);
      c.bezierCurveTo(-20*l,-144,67*k,-100,9,-45);
      c.quadraticCurveTo(29,-55,25+14*b,-81);
      c.quadraticCurveTo(44+11*b,-7,0,8);
      c.fillStyle=hot?'#e0430e':'#070312';c.fill();
      c.strokeStyle=hot?'#ffcd79':'#cd80ffb3';c.lineWidth=1.2;c.stroke();
      c.beginPath();c.moveTo(-2,3);c.bezierCurveTo(-19,-24,24*k,-48,5*l,-94);
      c.bezierCurveTo(38*k,-36,12,-20,-2,3);
      c.fillStyle=hot?'#ffce57':'#391750';c.fill();
      const f=frac(time);c.fillStyle=red;c.globalAlpha*=sin(f*PI);
      c.beginPath();c.ellipse(31*l,-186-52*f,3,11,k*.43,0,T);c.fill();
    });
  }
  function burst(c,a,elapsed,x,y,col,scale=1){
    if(elapsed<0||elapsed>1.3)return;
    const R=a.rand,{line,glow}=CineInk(c,a);
    glow(x,y,319*scale,col,pulse(elapsed,0,.12));
    for(let i=0;i<80*a.quality;i++){
      const d=elapsed-.08*R(i+61);if(d<=0)continue;
      const r=(160+R(i+17)*725)*scale,th=T*R(i),vx=r*cos(th),vy=r*sin(th)-235;
      const X=x+d*vx,Y=y+d*vy+428*d*d;
      line([X,Y,X+.038*vx,Y+.038*(vy+856*d)],i%3?col:'#fff9cf',.8+3*R(i+780));
    }
  }
  function shock(c,a,d,x,y,col){
    if(d<0||d>1.4)return;
    const {ring,oval}=CineInk(c,a);
    at(c,x,y,-.15,1,.46,()=>{
      for(let j=0;j<12;j++){
        const f=ease((d-.025*j)/1.21);
        if(f)ring(0,0,62+f*835,j%3?col:'#fff8eb',14*(1-f)+1,2.4*j,2.4*j+2.99);
      }
    },1-S(d/1.1));
    oval(x,y,745,.09,col,pulse(d,.12,.19));
  }
  function dart(c,x,y,r,s){
    at(c,x,y,r,s,s,()=>{
      path(c,'M0 0 L-81 -17 -111 0 -81 17Z',paint(c.createLinearGradient(0,-17,0,17),'#fbfffb','#3d4859','#0d0a1c','#ccc9da'),'#f7f1cf',1.8);
      path(c,'M0 0L-81 -17 -73 -4 -108 0Z','#f1f3fc');
      path(c,'M-108 -5H-167V5H-108Z','#450f1d','#da8555');
      for(let j=0;j<6;j++)path(c,'M'+(-110-j*9)+' -5 l-7 10',null,'#ffc399',2);
      path(c,'M-167 0a12 12 0 1 1 -24 0a12 12 0 1 1 24 0',null,'#d7c6ae',5);
    });
  }
  // Light plays along three concentric arcs as the wall closes. Each dart breaks at contact.
  CineScenes.firewall=(c,t,a)=>{
    const {glow,oval,ring}=CineInk(c,a),R=a.rand;
    const high=S(t/1.62),beat=pulse(t,3.55,.21);
    oval(0,196,486,.45,'#a120fa',high);glow(0,0,483,'#8e39f4',.41+beat*.4);
    for(const z of [-1,1]){
      at(c,0,183,0,1,.33,()=>{
        for(let i=0;i<5;i++)ring(0,0,284+i*8,i%2?'#1e043e':'#e0beff',4,z>0?0:PI,(z>0?0:PI)+PI*ease(t/.72));
      });
      const n=Math.ceil(12+13*a.quality);
      for(let j=0;j<n;j++){
        const th=PI*j/(n-1)+.035*sin(t*4+j),x=307*cos(th);
        const f=high*S((t-.47*abs(cos(th)))/.89);
        const h=f*(232+155*R(j+37)+142*sin(th)+65*beat);
        tongue(c,t+j*12+z,x,187+z*sin(th)*94,117+R(j)*45,h,.18*cos(th)+.11*sin(t*4+j));
      }
      if(z<0)veil(c,0,72,351,295,'#130925',.91);
    }
    for(const [j,when] of [1.73,2.38,2.98,3.55].entries()){
      const z=j%2?1:-1,d=t-when,x=z*[209,172,46,7][j],y=[67,-109,-145,27][j];
      if(d<0&&d>-.72)dart(c,x-z*d*1270,y+d*810,atan2(810,-z*1270),1.2);
      burst(c,a,d,x,y,'#ffc86b',j===3?1.12:.59);
    }
    shock(c,a,t-3.55,0,151,'#cd79ff');
  };

  function grip(c,a){
    const {line,fill,dot}=CineInk(c,a);
    path(c,'M-16 9H16L13 176H-13Z','#1d1025','#ffbf6b',2);
    for(let j=0;j<8;j++){
      const y=24+18*j;
      fill([-13,y,0,y-8,13,y,0,y+7],'#ae6c42');
      line([-14,y-6,13,y+8],'#f4d6ae',2);
    }
    path(c,'M-68 -6 Q0 5 68 -6 L46 12 L14 16 H-14 L-46 12Z',
      paint(c.createLinearGradient(-61,0,61,0),'#ffd488','#734120','#fff2c4','#d6944b','#35112c'),'#fdd796',2);
    dot(0,6,9,'#861d30');dot(-2,4,4,'#ffb378');
  }
  CineScenes.fireblade=(c,t,a)=>{
    const {glow,line,ring,oval}=CineInk(c,a),heat=a.meta.heat??1;
    const d=t-3.55,k=S((t-3.28)/.56),length=ease((t-.39)/1.49);
    glow(0,-48,440,'#df284e',.38+heat*.28);
    // Two halves part after the stroke, revealing the valley between them.
    for(const z of [-1,1]){
      const f=ease(Math.max(0,d-.07)/1.37);
      at(c,z*154*f,z*390*f,-.61+z*.91*f,1,.86,()=>{
        const b=z>0?0:PI;
        c.beginPath();c.arc(0,0,181,b,b+PI);c.closePath();c.clip();
        c.fillStyle=paint(c.createLinearGradient(-147,-130,114,169),'#826684','#201b3e','#322951','#0b0c1e');c.fillRect(-182,-182,364,364);
        for(let j=0;j<12;j++)line([-181,j*34-187,181,j*34-187],'#cda17666',2);
        for(const r of [38,59,135,156,176])ring(0,0,r,'#e1b992',r===176?8:2);
        for(let j=0;j<24;j++){
          c.rotate(T/24);line([0,72,9,119,0,129,-9,119,0,72],'#f0d7b6',1.5);
        }
        if(d>0)line([-178,0,178,0],'#fffcc6',11);
      },S(t/.53)*(1-f*.94));
    }
    at(c,-171+318*k,241-150*k,.57-.48*S(t/3)+1.15*k,1,1,()=>{
      grip(c,a);
      at(c,0,-6,0,1,length,()=>{
        for(let j=0;j<23*a.quality;j++){
          const v=j/(23*a.quality);
          tongue(c,t+j*2.7,-9+59*v*v,-v*486,49+heat*49,(72+heat*87)*(1-.61*v)*(.81+.4*sin(j+5*t)),-.43-.12*cos(j*2.7+t*6));
        }
        path(c,'M-22 0Q-16 -339 30 -493L77 -578Q35 -352 20 0Z',
          paint(c.createLinearGradient(-24,0,40,0),'#eed2ff','#520c58','#07000f','#270722','#ff5088'),'#fcc9fe',3);
        path(c,'M13 0Q24 -346 77 -578Q35 -352 20 0','#fffde8');
        for(let j=0;j<8;j++)line([-6+j*.7,-23-13*j,4+j*.7,-31-13*j],'#ffa15e',2);
      });
    });
    at(c,0,0,-.61,1,1,()=>{
      oval(0,0,803,.09,'#f32981',pulse(d,0,.17));
      if(abs(d)<.21)path(c,'M-670 17 Q-65 -24 659 -6 Q-21 -3 -670 17','#fff5d9');
    });
    burst(c,a,d,0,0,'#ff633a',.73+.47*heat);
  };

  // Flame drains from the marks on the rock. With no remaining fuel the thrust stays narrow.
  CineScenes.firespear=(c,t,a)=>{
    const {oval,glow,line,ring,chunk}=CineInk(c,a),R=a.rand,d=t-3.55;
    const heat=a.meta.heat??1,reach=ease((t-3.26)/.54),gather=S((t-.7)/2.28);
    const pulseAt=pulse(d,.03,.19);
    glow(30,-43,443,'#ff371d',.41+heat*.17+pulseAt*.45);
    at(c,71,-94,-.83,1,.77,()=>{
      for(let j=0;j<23;j++){
        const th=j*T/23,v=ease((d-R(j)*.09)/1.3);
        at(c,cos(th)*679*v,sin(th)*805*v,th+(R(j)-.5)*v,1,1,()=>{
          path(c,'M0 0L188 0L194 33L184 54Z',paint(c.createLinearGradient(0,0,188,30),'#100920','#533337','#140f20'),'#d2825e',1.3);
          line([11,1,78,18,87,9,109,14,145,4,181,0],'#ff7135',1+2*heat);
        },1-v*.9);
      }
      for(const r of [148,156,183])ring(0,0,r,'#ffc079',2,5*d,5*d+T*(1-reach));
    });
    for(let j=0;j<12;j++){
      const h=clip(gather*(1.34-j*.028)),b=T*j/12+3*h,r=218*(1-h);
      const x=71-262*h+r*cos(b),y=-94+350*h+r*sin(b);
      if(h<1&&heat>0)tongue(c,t+j,x,y,73*heat,(136+57*sin(j))*heat,b+PI);
    }
    at(c,-231+reach*584,321-802*reach,.625,1,S(t/1.53)*(.7+.3*reach),()=>{
      const size=S(t/1.4)*(.37+.62*heat+.36*gather);
      oval(0,20,115*size,4,'#ff572a',.91);
      at(c,0,0,0,size,1,()=>{
        for(let j=0;j<17*a.quality;j++)tongue(c,t+j,22*sin(j),j*27,62,171*heat,PI+.34*cos(t*4+j));
        path(c,'M0 -244 Q12 -98 68 -21 L23 -38 L5 604 L-16 -27 L-64 4 Q-19 -91 0 -244Z','#100819','#ff7636',4);
        path(c,'M0 -244 Q12 -98 68 -21 L11 -62 L4 210Z','#ffdbc1');
        path(c,'M-8 -134Q-1 -85 -38 -30L-14 -44Z','#f53222');
      });
    });
    if(d>0)for(let i=0;i<24*a.quality;i++)chunk(71+d*(R(i)-.5)*1587,-94-808*R(i+57)*d+d*d*816,8+14*R(i+23),i+d*9,i%2);
    shock(c,a,d,72,-94,'#ff9149');burst(c,a,d,72,-94,'#ff762e',.56+heat);
  };

  function mantle(c,t,a){
    const {glow}=CineInk(c,a);
    for(const z of [-1,1]){
      for(let j=0;j<11;j++){
        const m=S((t-.62-j*.133)/.78),u=j/10;
        if(!m)continue;
        const x=z*(193+60*sin(u*PI)+24*cos(7*t+j)),y=292-u*(a.stage===1?396:367);
        if(j%3===0)glow(x,y,86,'#f046ac',.54*m);
        tongue(c,t+z+j,x,y,78,(110+53*u)*m*(1+.37*pulse(t,3.48,.21)),z*.39);
      }
    }
    // The mantle crests over the pauldrons even at full armor.
    for(const z of [-1,1])for(let i=0;i<8;i++){
      const m=S((t-1.68-i*.073)/.56);
      const x=z*(113+i*27),y=(a.stage===1?4:-66)+i*4+10*cos(3*t+i);
      if(m)tongue(c,t+i*3.23*z,x,y,73+24*sin(5*t+i),(146+77*sin(3*t+z*i))*m,z*(.19+i*.04));
    }
  }
  CineScenes.clad=(c,t,a)=>CineScenes.guardian(c,t,{...a,variant:'clad'});

  // Pivot at the wrap. The wrist turns the two lacquered faces through a thin brass edge.
  const contour='M0 -512 C121 -514 151 -424 108 -359 C80 -315 143 -296 143 -226 C143 -149 72 -121 0 -107 C-72 -121 -143 -149 -143 -226 C-143 -296 -80 -315 -108 -359 C-151 -424 -121 -514 0 -512Z';
  function fan(c,t,a,foreshortening=1,giant=false){
    const {line,dot,ring}=CineInk(c,a),dark=giant||foreshortening<0;
    const gold=paint(c.createLinearGradient(-135,0,131,0),'#9d5730','#fff0ad','#ad6b3b','#fff7cc','#9a522e');
    // Free end lags behind the swing.
    const lash=-.32+.36*sin(4*t)+1.2*pulse(t,3.8,.33);
    at(c,0,108,lash,1,1,()=>{
      ring(0,7,13,gold,5);
      for(const z of [-1,1])at(c,0,17,.3*z+.21*cos(t*5+z),z,1,()=>{
        path(c,'M-7 0C11 33 -39 39 -66 103Q-35 76 -16 74L-22 67C12 43 23 18 7 0Z',
          paint(c.createLinearGradient(0,0,0,100),'#650b16','#fe4e36','#9f1829'),'#f87c4d',1.7);
        path(c,'M0 6C11 33 -18 40 -48 82',null,'#ffb485',1.6);
      });
    });
    path(c,'M-13 111V-163H13V111Z',paint(c.createLinearGradient(-13,0,13,0),'#060609','#583634','#161122'),'#e5af62',2);
    for(let i=0;i<16;i++)line([-12,91-i*12,12,79-i*12],'#bb7946',3);
    for(const y of [-107,-93,98,110])line([-17,y,17,y],gold,7);
    at(c,0,0,0,Math.max(.055,abs(foreshortening)),1,()=>{
      path(c,contour,'#17101c',gold,7);
      at(c,0,-12,0,.92,.962,()=>{
        const base=dark?['#0a0a17','#3b3e50','#111122','#03040d']:['#9b6643','#ffe8b1','#fff7db','#bc7946'];
        path(c,contour,paint(c.createLinearGradient(-113,-430,139,-172),...base),gold,2.7);
        c.clip(new Path2D(contour));
        for(let i=0;i<38;i++){
          const x=(i-19)*10;
          line([x,-519,x*.86,-342,x*1.25,-218,0,-81],dark?'#f7eece16':'#36151318',1.3);
        }
        for(const z of [-1,1])at(c,0,0,0,z,1,()=>{
          path(c,'M9 -487Q114 -459 79 -369C76 -430 59 -455 9 -487M9 -141Q126 -180 112 -252Q95 -191 9 -141',
            dark?'#c98645':'#63332a');
          path(c,'M7 -371Q11 -335 97 -298Q31 -320 7 -290',gold);
          // Three red, hand-shaped drops curl around the two halves of the spine.
          for(const [x,y,r] of [[43,-412,-.42],[53,-337,.57],[67,-233,1.08]]){
            at(c,x,y,r,.96,.96,()=>{
              path(c,'M11 16C-17 37 -39 -16 -3 -20Q9 -22 5 -51C20 -36 32 -1 11 16Z',
                paint(c.createLinearGradient(18,-23,-9,16),'#460b1b','#a40324','#ff4436'),dark?'#ffc972':'#240b19',3);
              path(c,'M-14 -7Q-12 -15 -3 -14L-11 -5Z','#ffc7a6');
            });
          }
        });
        path(c,'M0 -508L11 -382L5 -326L15 -219L9 -111H-9L-15 -219L-5 -326L-11 -382Z','#331422',gold,2.7);
        for(const y of [-461,-406,-357,-282,-228,-187,-155]){
          ring(0,y,7,'#3b1a16',4);dot(0,y,6,gold);dot(-2,y-2,2,'#ffffe4');
        }
        const shine=sin(2.94*t)*280;
        c.fillStyle=paint(c.createLinearGradient(shine-110,-312,shine+63,-257),'#fff7da00','#fff7da09','#ffefbc73','#ffffff00');
        c.fillRect(-145,-520,290,430);
      });
    });
  }

  // The leading edge moves first. A wider wake lifts leaves from the ground a little later.
  function wind(c,a,d,col){
    if(d<-.17)return;
    const R=a.rand;
    for(let j=0;j<26*a.quality;j++){
      const u=ease((d+.17-R(j+5)*.51)/1.07);
      if(!u||u===1)continue;
      at(c,-812+1580*u,185-495*R(j+64)+92*sin(u*5+j),-.38+.53*R(j+89),1,.25+R(j),()=>{
        path(c,'M-707 -64Q-274 57 142 -14Q-201 76 -707 -64',j%3?col:'#fffde5');
      },sin(u*PI)*.83);
    }
    for(let i=0;i<58*a.quality;i++){
      const f=clip((d+.15-R(i)*.45)/1.48);
      if(!f||f===1)continue;
      const x=-488+R(i+77)*635+1154*f,y=255-529*R(i+88)-241*f+103*sin(i+8*f);
      at(c,x,y,11*f+i,.73+R(i+59),cos(15*f+i),()=>{
        path(c,'M-22 0Q-7 -22 23 -6Q3 14 -22 0',i%3?'#7fb889':'#df8835','#fde4ab');
        path(c,'M-26 1L12 -4',null,'#423821',1.3);
      });
    }
  }
  CineScenes.gust=(c,t,a)=>{
    const d=t-3.55,u=S((d+.37)/.72),R=a.rand;
    for(let j=0;j<19;j++){
      const x=R(j)*877-452,h=1-S((d+.32-x*.00052)/.38);
      if(h>0){
        veil(c,x+81*sin(j+t)+309*(1-h),223-493*frac(j*.41+t*.22),231,184,'#827479',.53*h);
        tongue(c,t+j,x,288+R(j+111)*85,94,(132+159*R(j+24))*h,.12+1.4*(1-h),true);
      }
    }
    at(c,86-205*u,337-78*S(t/1.3),-.27-.3*S((t-1.6)/1.4)+1.91*u+.08*cos(t*3),1.2,1.2,
       ()=>fan(c,t,a,cos(u*PI)),S(t/.94));
    wind(c,a,d,'#9bfff2');shock(c,a,d,0,92,'#54f5d9');
  };
  CineScenes.counterfan=(c,t,a)=>{
    const {glow,ring}=CineInk(c,a);
    const d=t-3.55,u=S((d+.17)/.43),lock=S((t-.8)/1.48),jolt=pulse(t,2.82,.14);
    const x=-67-31*jolt,y=-61+11*sin(3*t);
    glow(x,y,460,'#ffa341',.34+.42*lock);
    at(c,x,y,.13+.68*(1-lock)-.86*u,1.35,1.35,()=>{
      c.translate(0,300);fan(c,t,a,cos(PI*u));
    },S(t/.81));
    // The point stops on the lacquer. A counter stroke sends it tumbling away.
    const e=clip((t-2.04)/.76),f=ease(d/.95);
    if(e>0)dart(c,x+30+791*(1-e)+754*f,y-46-263*(1-e)+112*f,PI-.32+7*f,1.72);
    burst(c,a,t-2.8,x+30,y-46,'#ffc156',.58);
    for(let i=0;i<4;i++){
      const p=clip((t-2.79-i*.05)/.72);
      if(p>0&&p<1)ring(x+30,y-46,162*p,'#ffca73',6*(1-p));
    }
    burst(c,a,d,x,y,'#ffad38');shock(c,a,d,x,y,'#ffcc7b');
  };

  function vortex(c,t,a,x,y,r,out){
    const {glow,dot}=CineInk(c,a);
    if(r<=0)return;
    const col=out?'#ff3e1a':'#48cdff',rim=out?'#ff9b37':'#a0f4ff';
    glow(x,y,r*2.7,col,.96);
    at(c,x,y,t*(out?-7:4),r/110,r/110,()=>{
      for(let j=0;j<9;j++){
        c.rotate(T/9);
        at(c,0,0,.07*cos(t*11+j),1+.2*sin(t*9+j),1,()=>{
          path(c,'M-13 0C-148 -60 -66 -165 87 -144C-49 -143 -84 -68 -5 -29Z',col,rim,1.7);
          path(c,'M0 -16Q-129 -114 41 -135Q-99 -127 0 -37',rim);
        });
      }
      dot(0,0,61,rim);dot(0,0,43,'#fffbe6');
    });
  }
  CineScenes.reflectfan=(c,t,a)=>{
    const d=t-3.55,approach=S((t-.68)/1.87),fold=S((t-2.46)/.51),release=ease(d/1.52);
    const x=46-39*fold,y=-48+37*fold;
    at(c,x,y,.29-.37*approach+.21*pulse(t,2.61,.3),1.24,1.24,()=>{
      c.translate(0,302);fan(c,t,a,-1+.89*S((d+.09)/.54));
    },S(t/.79));
    vortex(c,t,a,x-547*(1-approach),y-252*(1-approach),112*approach*(1-fold),false);
    at(c,0,0,0,1,1,()=>vortex(c,t,a,x,y,91*S((t-2.87)/.67)+926*release,true),1-S((d-.18)/.59));
    burst(c,a,t-2.58,x,y,'#83ecff',.61);
    shock(c,a,d,x,y,'#ff815e');burst(c,a,d,x,y,'#ff6339');
  };
  CineScenes.greatfan=(c,t,a)=>{
    CineScenes.guardian(c,t,{...a,variant:'greatfan'});
    const d=t-3.55;
    wind(c,a,d,'#a5e3ff');
    shock(c,a,d,19,62,'#6db8ff');
    CineBrush.shards(c,a,t,263,3.52,'#c9eeff');
  };
  return {fan,mantle,at,tongue,burst,shock,dart};
})();
