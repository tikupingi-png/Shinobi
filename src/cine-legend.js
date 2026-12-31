// Cinematics II. Scene time is absolute so a short cast can enter in the middle of a move.
var CineBrush=(function(){
  const {sin,cos,PI,exp,pow,abs,sqrt,hypot}=Math,T=2*PI;
  const clip=x=>Math.max(0,Math.min(1,x)),S=x=>clip(x)**2*(3-2*clip(x));
  const ease=x=>1-pow(1-clip(x),3),frac=x=>x-Math.floor(x);
  function paint(g,...cols){cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g;}
  function path(c,d,col,edge,w=1){
    const p=new Path2D(d);
    if(col){c.fillStyle=col;c.fill(p);}
    if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke(p);}
  }
  function veil(c,x,y,rx,ry,col,opacity){
    if(opacity<=0||rx<=0||ry<=0)return;
    c.save();c.translate(x,y);c.scale(rx,ry);c.globalAlpha*=clip(opacity);
    c.fillStyle=paint(c.createRadialGradient(0,0,0,0,0,1),col,col+'99',col+'00');
    c.fillRect(-1,-1,2,2);c.restore();
  }
  function shards(c,a,t,y,start,color){
    const {chunk,line}=CineInk(c,a),R=a.rand;
    for(let i=0;i<92*a.quality;i++){
      const v=t-start-R(i+19)*.36;
      if(v<0||v>1.3)continue;
      const x=(R(i+3)-.5)*(180+v*1260),h=y-v*(220+R(i)*940)+v*v*900;
      if(h>y+40)continue;
      const size=1+R(i+107)**4*13;
      if(size>4)chunk(x,h,size,i+v*8,i%2);
      else line([x,h,x+x*.045,h+v*24],color,size);
    }
  }

  // Pull the loose scree into suspension. Hold it completely still, then blow it out past the lens.
  CineScenes.push=function(c,t,a){
    const {glow,ring,oval,line,chunk,fill}=CineInk(c,a),R=a.rand;
    const d=t-3.55,u=clip(d),charge=S(t/2.5),lock=S((t-2.23)/.48),clock=Math.min(2.7,t);
    const y=95-146*charge, blast=ease(u*1.14),r=17+157*charge-141*lock+blast*1110;
    const far=Math.max(850,a.width*.68);
    c.fillStyle='rgba(10,4,27,'+(.34*lock*(1-blast))+')';c.fillRect(-far,-a.height,far*2,a.height*2);
    oval(0,310,380+charge*188,.25,'#9063ff',.5*charge);
    // Opposite light on the two sides of the pressure boundary.
    const ball=c.createRadialGradient(0,y,r*.04,0,y,r);
    ball.addColorStop(0,'#e1ddff14');ball.addColorStop(.68,'#49198310');
    ball.addColorStop(.89,'#7b51d667');ball.addColorStop(.968,'#d7ccff92');ball.addColorStop(1,'#edeaffef');
    c.save();c.globalAlpha=clip(t*2)*(1-S(u*1.55));
    c.beginPath();c.arc(0,y,r,0,T);c.fillStyle=ball;c.fill();
    for(let j=0;j<5;j++){
      const k=frac(clock*.74+j*.2);
      const radius=d>0?r*(1-.073*j):r+300*(1-k)*(1-lock);
      c.globalAlpha=clip(t)*sin(k*PI)*(1-S(u*1.6));
      ring(0,y,radius,'#beafff',1.8);
      for(let m=0;m<7;m++){
        const theta=R(j*12+m)*T+clock*(j%2?1:-1)*.52;
        ring(0,y,radius+4,'#edeaff',1+4*k,theta,theta+R(m+j)*.68);
      }
    }
    c.restore();
    if(d>0){
      c.save();c.translate(0,320);c.scale(1,.29);
      c.globalAlpha=ease(u*3);
      for(let j=0;j<90;j++){
        c.rotate(T/90);
        const inner=136+R(j)*114,outer=inner+336*blast;
        fill([inner,0,outer,0,outer,outer*.086,inner*1.14,inner*.085],'#0a071ab5');
        fill([inner,0,inner*1.15,inner*.087,outer*.98,0],j%4?'#5c526eaa':'#9380b591');
      }
      c.restore();
      for(let i=0;i<60*a.quality;i++){
        const s=R(i),v=clip((d-.11-.43*s)*.76);
        if(!v)continue;
        chunk((i%2?-1:1)*(96+350*R(123+i)+v*181),346+210*s-310*sin(v*PI)*R(i+44),4+14*s,i+8*v,i%9===1);
      }
    }
    // Cut wedges in the air as the dome reaches the ground.
    for(let j=0;j<4;j++){
      const v=clip((d+.03-j*.064)*1.17);
      if(!v)continue;
      const front=1600*v**.78;
      c.save();c.translate(0,304);c.scale(1,.26);
      c.globalAlpha=(1-v)**1.4;
      ring(0,0,front,'#faf6ff',6+18*v);
      for(let i=0;i<67*a.quality;i++){
        const h=front*(.14+.43*R(i+j));
        c.rotate(T/67);
        fill([front*.94,0,front+20,h*.11,front+h,-h*.19,front+12,-h*.03],i%3?'#ac96e777':'#f6fcffe0');
      }
      c.restore();
    }
    for(let i=0;i<150*a.quality;i++){
      const angle=R(i+10)*T,z=R(i*17),lift=ease((clock-.68*R(i+35))*.58);
      const speed=(.44+1.6*z),drift=angle+clock*.31;
      const radius=(165+R(83+i)*405)*(1-.33*lock)+u*speed*1230;
      const h=304+z*85;
      const x=cos(drift)*radius,yy=h+lift*(y-h+sin(drift)*radius*.97)+u*u*255;
      const b=2+(z**4)*32;
      if(abs(x)>far+60||abs(yy)>a.height*.6)continue;
      if(d>0)line([x*.57,y+(yy-y)*.57,x,yy],i%3?'#a582ee90':'#eeeaffce',1+z*2);
      chunk(x,yy,b*(1+u*1.5),i+clock*z+u*9,i%7===1);
    }
    if(d>0)for(let i=0;i<82*a.quality;i++){
      const v=clip((d-.32*R(i+92))*.7),x=(i%2?1:-1)*v*(240+R(i)*1400),h=318-v*R(i+8)*395;
      veil(c,x,h,32+v*210,13+v*154,i%3?'#b9b2df':'#fff4fa',.34*sin(PI*v));
    }
    c.save();c.translate(0,y);
    for(let i=0;i<140*a.quality;i++){
      const j=i*4.529,rad=(1-frac(clock*.54+R(i+53)))*502+23;
      const l=(1-lock)*charge*(14+R(i)*73)+blast*335;
      const w=rad+blast*420;
      fill([cos(j)*w,sin(j)*w,cos(j+.004)*(w+l),sin(j+.004)*(w+l),cos(j+.008)*(w+l),sin(j+.008)*(w+l)],'#f5edff96');
    }
    c.restore();
    glow(0,y,308,'#754cff',.53*charge*(1-blast));
    glow(0,y,45+118*(charge-lock)+blast*600,'#f8f6ff',1-S(u*1.63));
    oval(0,y,410,.016+blast*.21,'#eee4ff',lock*(1-S(u*2.7)));
    glow(0,y,920,'#cebaff',exp(-d*d*74)*.87);
  };

  // The cambium follows the tangent of each growing root. Bark folds run along its length.
  CineScenes.forest=function(c,t,a){
    const R=a.rand,{glow,oval,fill,line,quake}=CineInk(c,a);
    const sun=S(t/.8),hit=S((t-3.32)/.3),wind=sin(2.4*t);
    const leaf=(x,y,size,rot,color)=>{
      c.save();c.translate(x,y);c.rotate(rot);c.scale(size,size);
      c.fillStyle=color;c.beginPath();c.moveTo(0,0);c.bezierCurveTo(.4,-.54,.79,-.17,1.3,0);
      c.bezierCurveTo(.64,.02,.52,.48,0,0);c.fill();
      if(size>9)line([0,0,.98,-.024],'#ecffbf8a',.038);
      c.restore();
    };
    function sprig(x,y,k,id){
      if(k<.1)return;
      for(let j=0;j<12*a.quality+4;j++){
        const i=j*173+id*332,theta=R(i)*T;
        leaf(x+cos(theta)*k*R(i+51)*1.8,y+sin(theta)*k*R(i+7)*.91,k*(.36+R(i+2)),theta+.17*sin(t*4+i),['#092e27','#11684c','#488848','#a6cf60','#18422a'][j%5]);
      }
    }
    const bark=['#190f18','#33221e','#6d4023','#975735','#c18846','#edbd71','#8fe384'];
    function grow(pts,w,start,duration,id,far){
      const k=S((t-start)/duration);
      if(!k)return;
      const [x0,y0,x1,y1,x2,y2,x3,y3]=pts;
      const n=Math.max(5,Math.round((far?14:35)*(.65+.35*a.quality)*k));
      const data=[];
      for(let i=0;i<=n;i++){
        const u=k*i/n,l=1-u;
        const x=x0*l*l*l+3*x1*l*l*u+3*x2*l*u*u+x3*u*u*u;
        const y=y0*l*l*l+3*y1*l*l*u+3*y2*l*u*u+y3*u*u*u;
        const dx=(x1-x0)*l*l+2*(x2-x1)*l*u+(x3-x2)*u*u;
        const dy=(y1-y0)*l*l+2*(y2-y1)*l*u+(y3-y2)*u*u;
        const width=w*pow(Math.max(0,1-u),.48)*(.91+.08*sin(32*u+id)+.034*sin(u*58))*ease((k-u)*5);
        const f=width/Math.max(1,hypot(dx,dy));
        data.push([x,y,-dy*f,dx*f,u]);
      }
      const stripe=(side,wave,reverse)=>{
        for(let i=0;i<=n;i++){
          const [x,y,dx,dy,u]=data[reverse?n-i:i];
          const v=side+wave*sin(id+u*12+side*7)+wave*.36*sin(32*u+side);
          c.lineTo(x+dx*v,y+dy*v);
        }
      };
      function band(b,e,col,wave=0){
        c.beginPath();stripe(b,wave,false);stripe(e,wave,true);c.closePath();c.fillStyle=col;c.fill();
      }
      const s=x0<0?1:-1;
      band(-1.04,1.04,far?'#0c2920':bark[0]);
      band(-.84,.85,far?'#164732':bark[1],.072);
      if(far)band(.32*s,.89*s,'#467948',.057);
      else{
        band(-.58*s,.94*s,bark[2],.067);
        band(-.18*s,.82*s,bark[3],.09);
        band(.16*s,.64*s,bark[4],.14);
        band(.82*s,.99*s,bark[5],.04);
        band(.952*s,1.03*s,bark[6],.019);
        for(let j=0;j<19*a.quality;j++){
          const pos=R(id*97+j)*1.72-.86;
          band(pos,pos+.01+R(j+71)*.045,j%3?'#1f0e12a6':'#ffce7469',.093);
        }
        for(let j=2;j<n-1;j+=4){
          const [x,y,dx,dy]=data[j],p=(j%3-1)*.52;
          c.save();c.translate(x+p*dx,y+p*dy);c.rotate(Math.atan2(dy,dx));
          const m=hypot(dx,dy)*.26;c.scale(m,m);
          path(c,'M-.44 2Q-1 -.8 0 -2Q1 .5 -.44 2M0 .6Q-.26 0 0 -.5Q.25 0 0 .6','#441e1690','#efae5caa',.10);c.restore();
        }
      }
      const end=data[n];
      if(k>.25)sprig(end[0],end[1],(far?29:19)*S((k-.25)/.75),id);
    }
    glow(0,-172,527,'#65ff85',sun*.54);
    for(let i=0;i<15;i++){
      const x=(i-7)*81,dx=x*.34+R(i)*220-110,y=-205-R(i+4)*496;
      c.save();c.globalAlpha=.44+.34*R(i);
      grow([x,264,x-45,67,x+dx*.6,-50,x+dx,y],21+R(3+i)*31,.18+.85*R(i+71),1.39,i,true);
      if(t>1.16){
        grow([x+dx*.51-15,-59,x+64,-214,x-29,y*.42,x+dx*.5-108,y*.96],11,1.23+R(i)*.53,.81,i+97,true);
        sprig(x+dx*.65,y+88,S((t-1.42-R(i))/.6)*78,i+7);
      }
      c.restore();
    }
    c.save();c.globalCompositeOperation='lighter';
    for(let i=0;i<6;i++){
      const x=86+i*71+28*wind+R(i)*62;
      c.fillStyle=paint(c.createLinearGradient(0,-630,0,284),'#d0ff8d00','#d0ff8d28','#d4ff8200');
      c.beginPath();c.moveTo(x,-645);c.lineTo(x-485,320);c.lineTo(x-387,310);c.lineTo(x+24,-647);c.fill();
    }c.restore();
    oval(0,285,536,.21,'#8eff86',sun*.57);quake(t-.14,320,true);
    // Paired trunks form a vaulted canopy, then the lower limbs close around the clearing.
    for(const s of [-1,1]){
      c.save();c.scale(s,1);
      const dt=s===1?0:.21;
      grow([588,465,5,96,588,-196,56+s*117,-684],104,.52+dt,1.57,6+s);
      grow([307,14,204,-180,76,-195,-185,-416+s*66],34,1.16+dt,1.01,12+s);
      grow([307,-34,375,-214,20,-434,74,-544],30,1.36+dt,1.17,32+s);
      for(let j=0;j<12;j++)sprig(327-j*21,-278-j*22+55*R(j+4*s),S((t-1.39-.09*j)/.7)*(39+R(j)*45),j+s*43);
      grow([598,365,45,330,322,-129,-156,-152],71,1.28+dt,1.26,13+s);
      grow([248,245,104,219,263,-88,101,-232],21,1.84+dt,1.25,28+s);
      c.restore();
    }
    glow(0,49,250,'#a4ff65',.38+.44*hit);
    // A twist from opposing sides makes the binding visible in the short version too.
    for(const s of [1,-1]){
      c.save();c.scale(s,1);const dt=s>0?0:.24;
      grow([587,397,301,497,-269,69-113*hit,126,-97+s*59],92,2.1+dt,1.59,48+s);
      grow([452,426,-301,275,208,27,-171,-12-60*hit],45,2.43+dt,1.31,55+s);
      grow([552,506,185,512,-404,48,69,34-90*hit],43,2.69+dt,1.17,72+s);
      c.restore();
    }
    shards(c,a,t,342,.54,'#b3ed8c');shards(c,a,t,369,3.37,'#eade83');
    for(let i=0;i<148*a.quality;i++){
      const q=frac(t*(.14+.15*R(i))+R(i+44)),x=(R(i+57)-.5)*1050+117*sin(q*9+i)+100*wind;
      leaf(x,1370*q-750,(4+R(i+14)**4*27)*sun,i+t*4,i%4?'#80b34b':'#e6f785');
    }
    glow(0,133,481,'#e0ff7b',.5*exp(-((t-3.55)**2)*44));
  };

  // Ivory lances. Use curved sides, hollow collars and longitudinal grooves, never branches.
  CineScenes.fern=function(c,t,a){
    const R=a.rand,{glow,oval,fill,line,chunk}=CineInk(c,a);
    const shock=exp(-((t-3.55)**2)*29),lift=S(t/1.26);
    const moon=-281-23*lift;
    glow(0,moon,355,'#dd2a43',lift*.66);
    c.save();c.globalAlpha=.89*lift;c.translate(0,moon);
    c.beginPath();c.arc(0,0,131,0,T);c.clip();
    c.fillStyle=paint(c.createLinearGradient(0,-131,0,131),'#ffa284','#eb3437','#6a132e');
    c.fillRect(-134,-134,268,268);
    for(let i=0;i<36;i++){
      const x=R(i)*350-193+23*t,y=196*R(i+35)-64;
      veil(c,x,y,60+86*R(i+7),1+R(i+9)*12,'#320b25',.24);
    }
    c.restore();
    // Seams of light race across the ground before the front of each wave.
    c.save();c.beginPath();c.rect(-1300,184,2600,1250);c.clip();c.translate(0,235);c.scale(1,.38);
    for(let i=0;i<29;i++){
      const len=ease((t-.05-R(i)*.56)/.89);c.rotate(T/29);
      const points=[0,0];
      for(let j=1;j<=12;j++)points.push(j*84*len,(R(i*17+j)-.5)*102*len);
      line(points,'#150c17',13);line(points,'#ff553a',4);line(points,'#ffddac',1);
    }
    c.restore();
    // Keep an identical point of origin for each shaft. Only the exposed height changes.
    function lance(x,y,h,w,angle,id,growth,z){
      const size=h*growth;
      if(size<2)return;
      c.save();c.translate(x,y);c.rotate(angle);
      c.scale(w,-size);
      const offset=R(id)>.5?1:-1;
      c.scale(offset,1);
      const skin=paint(c.createLinearGradient(-1,0,1,0),'#482638','#af6960','#fff0c8','#ffffed','#eee5d9','#aa9baf','#4b405e','#20162c');
      path(c,'M-1.03 0 C-.83 .125 -1 .16 -.72 .28 C-.56 .42 -.84 .58 .62 1 C.5 .76 .51 .41 .81 .26 Q1.15 .2 .9 .14 L1.16 0Z',skin);
      path(c,'M.62 1Q.1 .48 .23 .32Q.19 .24 .76 .16L.58 .06L1.16 0L.9 .14Q1.15 .2 .81 .26C.51 .41 .5 .76 .62 1','#422a4b8c');
      path(c,'M-.77 .05Q-.35 .25 -.55 .27Q-.55 .59 .62 1Q-.63 .69 -.68 .32L-.95 .17Z','#fffbdbbe');
      path(c,'M-.85 .14Q-.58 .19 -.38 .15Q.06 .09 .84 .21Q.23 .09 .15 .10L.54 .02L-.35 .125Z','#644153');
      path(c,'M-.96 .17Q-.32 .22 .04 .17L-.42 .17L-.87 .067Z','#fff2c7');
      if(w>12&&a.quality>.5){
        for(let i=0;i<6;i++){
          const v=.39*R(id+10*i)-.24;
          fill([v,.17+R(i)*.17,v-.045,.38,.35+v*.45,.81,v+.05,.42],i%2?'#ffffffb5':'#602b443a');
        }
        path(c,'M.07 .24Q-.32 .31 -.16 .35Q.03 .34 .07 .24M.23 .17Q.03 .222 .08 .246Q.27 .218 .23 .17','#42223c8c');
        path(c,'M-.61 .32L-.44 .39L-.49 .44L-.18 .58L-.42 .44L-.37 .39Z','#69354394');
      }
      path(c,'M-1.03 0 C-.83 .125 -1 .16 -.72 .28 C-.56 .42 -.84 .58 .62 1 C.5 .76 .51 .41 .81 .26 Q1.15 .2 .9 .14 L1.16 0Z',paint(c.createLinearGradient(0,0,0,1),'#17091cfe','#490c2245','#9a372600','#ffffd126'));
      if(z<.8){
        c.globalAlpha=clip(.7-z*.83);
        path(c,'M-1.03 0 C-.83 .125 -1 .16 -.72 .28 C-.56 .42 -.84 .58 .62 1 C.5 .76 .51 .41 .81 .26 Q1.15 .2 .9 .14 L1.16 0Z','#3c1126');
      }
      c.restore();
    }
    oval(0,245,575,.34,'#eb4024',.36*lift);
    for(let row=0;row<8;row++){
      const z=row/7,base=241+352*z**2,qty=row<4?29:row<6?17:9;
      for(let j=0;j<qty;j++){
        const i=301+row*43+j,x=(j-(qty-1)/2+R(i)*.77-.37)*(row<4?39:row<6?73:142);
        if(row===7&&j===4||a.quality<.6&&row<4&&j%3===0)continue;
        const y=base+R(i+98)*(13+z*38),start=.34+.455*row+.17*R(i-45);
        const v=t-start;
        if(v<0)continue;
        const height=(172+622*z)*(row===7?1.32:1)*(.57+.67*R(i+55))*(1+.18*sin(i)),w=6+z*z*51+10*R(i+27);
        const theta=.12*sin(i*7)+x/1700+(R(i+3)-.5)*.24;
        const rise=ease(v/(.16+.2*z));
        const ejected=clip(v*2.7);
        if(v<.36){
          const tip=x+sin(theta)*height*rise;
          line([x,y,tip,y-height*rise*1.14],'#fff4cd93',1+w*.13);
          if(row>3)glow(tip,y-cos(theta)*height*rise,52,'#ff7152',1-ejected);
        }
        lance(x,y,height,w*rise,theta,i,rise,z);
        if(row>=5){
          for(let m=-3;m<=3;m++){
            const l=R(i*12+m);
            chunk(x+w*m*.37,y-6+l*18,4+w*l*.42,i+m,false);
          }
        }
        if(v<.81&&row>=2){
          const k=R(i+31);
          chunk(x+v*(k-.5)*311,y-v*(198+367*k)+v*v*710,2+14*k*z,i+7*v,false);
        }
      }
      if(t>.34+.455*row)veil(c,0,base,780,24+z*37,'#260f1b',.81);
    }
    shards(c,a,t,428,3.38,'#ffae84');
    for(let i=0;i<112*a.quality;i++){
      const v=frac(.31*t+R(i)),x=(R(i+46)-.5)*970+sin(v*3+i)*52,y=492-934*v;
      c.save();c.translate(x,y);c.rotate(t*2+i);
      const w=(2+9*R(i+28))*lift*sin(v*PI);fill([-w,-.3*w,.7*w,-.24*w,w,.6*w],i%2?'#fff5cd':'#ed7556');c.restore();
    }
    glow(0,86,605,'#ff8971',shock*.67);
  };

  // Concentric ink strokes, with a different rhythm on the inner and outer tracks.
  function wheel(c,a,x,y,r,squash,phase,amount,bright,shade){
    if(amount<=0)return;
    const {ring,line,fill}=CineInk(c,a);
    c.save();c.translate(x,y);c.scale(r/240,r*squash/240);c.rotate(phase);
    for(const [rad,w] of [[238,2],[232,5],[222,1],[176,3],[169,1],[149,2],[101,3]]){
      ring(0,0,rad,bright,w,0,T*clip(amount));
    }
    for(let i=0;i<48*amount;i++){
      const n=a.rand(i+73);
      c.rotate(T/48);
      line([0,179,0,i%4?184:218],bright,i%4?2:4);
      fill([4,194,12,190,19,193+19*n,12,196,10,208,3,214],shade);
      line([6,214,11,205+7*n,14,192,21,195],bright,2);
      line([4,197,17,192+n*14],bright,2);
      if(i%4===0){
        ring(0,126,16,bright,3);ring(0,126,10,shade,2);
        line([-5,134,0,119,4,125,1,128,6,131],bright,2);
        ring(0,0,157,bright,5,.052,.39);
      }
    }
    const spiral=[];
    for(let j=0;j<93*amount;j++){
      spiral.push(j*cos(j*.194+phase),j*sin(j*.194+phase));
    }
    if(spiral.length>2)line(spiral,bright,4);
    c.restore();
  }

  // Lacquered spirit mask. The lower jaw pivots open as the two currents of light converge.
  CineScenes.reaper=function(c,t,a){
    const R=a.rand,{glow,ring,line,fill,dot,oval}=CineInk(c,a);
    const appear=S((t-.21)/1.21),take=S((t-1.42)/1.91),hit=S((t-3.44)/.16);
    const pulse=exp(-((t-3.57)**2)*35),shut=ease((t-3.5)/.26),fade=S((t-4.1)/1.18);
    const y=-148-127*(1-appear)+48*take-50*shut+9*sin(t*3.1);
    const j=take*(1-shut),mouth=y+98+28*j;
    veil(c,0,-12,700,765,'#060617',.92);
    glow(0,y,418,'#6485ff',appear*.46);
    // Folds of cold vapor follow the cheek and split into separate strands.
    for(let i=0;i<42*a.quality;i++){
      const k=i%2?1:-1,z=R(i),v=frac(t*.23+R(i+417));
      veil(c,k*(98+z*305+55*sin(i+t*2)),424-950*v,60+z*130,16+z*124,'#bee9ff',.105*sin(v*PI));
    }
    c.save();c.globalAlpha=.77*appear;
    wheel(c,a,0,y,305+19*take,1,-t*.21,appear,'#a5eaff','#3958ac');
    c.restore();
    // A fan of windblown, splitting paper ribbons behind the ceramic surface.
    for(let i=0;i<76*a.quality;i++){
      const sign=i%2?1:-1,n=R(i+16),h=R(i*8+32),u=i*21+t*(1.9+n);
      c.save();c.translate(0,y);c.scale(sign,1);
      const points=[],side=[];
      for(let m=0;m<=16;m++){
        const f=m/16,x=58+f*(109+208*n)+f*sin(f*8+u)*(19+44*h);
        const yy=-116+f*(216+422*h)-71*sin(f*5+n)+sin(u+f*10)*26*f;
        const w=(.6+22*n**3)*(1-f)**.7;
        points.push(x,yy);side.unshift(x+w,yy+w*.26);
      }
      c.globalAlpha=appear*(.26+.54*h)*(1-fade);
      fill(points.concat(side),i%4?'#a7d2f4':'#e3fbff');c.restore();
    }
    c.save();c.translate(0,y);c.scale(.7+.3*appear,.68+.32*appear);
    c.globalAlpha=appear*(1-fade);c.rotate(.057*sin(1.6*t));
    const ink='#0b0a1e',light='#e8faff',gold='#ffd083';
    const porcelain=paint(c.createLinearGradient(-137,0,134,0),'#414579','#9fafd5','#fcfeff','#b0c8e5','#656395');
    const deep=paint(c.createLinearGradient(0,-29,0,167),'#34335b','#110b1f','#09051a');
    path(c,'M0 -169 C116 -172 166 -84 115 26 Q122 64 83 92 L69 153 Q0 209 -69 153 L-83 92 Q-122 64 -115 26 C-166 -84 -116 -172 0 -169Z',porcelain,ink,5);
    path(c,'M-79 51 Q0 76 79 51 L64 137 L0 174 L-64 137Z',deep);
    c.save();c.translate(0,41*j);
    path(c,'M-77 87 Q0 162 77 87 L66 139 Q0 207 -66 139Z',porcelain,ink,4);
    path(c,'M-62 137Q0 165 62 137L0 178Z','#57567a');
    for(let i=-3;i<=3;i++){
      const h=123-2*i*i;
      path(c,'M'+(i*14-6)+' '+h+'l4 -15l8 13l-2 8l-10 0Z',light,'#4e4060',2);
    }
    c.restore();
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      // Tarnished gold on the inside rim of the horns.
      const horn=paint(c.createLinearGradient(58,-110,194,-282),'#19152c','#272039','#665578','#ede0bb');
      path(c,'M54 -115 C82 -160 165 -156 193 -300 C214 -166 153 -96 111 -76 Q74 -72 54 -115Z',horn,ink,5);
      path(c,'M56 -113 C100 -156 157 -151 193 -300 Q175 -149 72 -104Z',gold);
      for(let i=0;i<7;i++){
        c.save();c.translate(96+i*13,-118-i*6-i*i*1.62);c.rotate(.64-i*.049);c.scale(1-i*.083,1-i*.105);
        path(c,'M-27 -12 Q-8 7 28 8 Q-9 13 -27 -12',i%3?'#928795':gold);c.restore();
      }
      path(c,'M14 -46 Q28 -126 108 -81 L145 -112 L119 -44 L139 -61 L88 12 L33 17Z','#333050');
      path(c,'M11 -34 C31 -85 115 -63 158 -123 C136 -36 84 -59 17 2Z',porcelain,ink,3);
      path(c,'M12 -19 L31 -4 Q72 -17 104 -37 C88 16 28 49 12 -19Z',ink);
      path(c,'M21 -8 Q79 -21 96 -29 Q67 10 34 8Z',gold);
      c.save();c.translate(54,-6);c.scale(1,.28+.72*S((t-1.02)/.33));
      dot(0,0,9,'#fffae8');glow(0,0,46,'#ff922f',.82);c.restore();
      path(c,'M111 -17 C94 33 60 19 39 44 L72 44 L98 73 L115 36 L88 40Z','#57618a');
      path(c,'M111 2 Q79 24 61 29 L92 27 L98 47Z',light);
      path(c,'M87 7 L74 38 L84 55 L60 66 L75 52 L66 37Z','#9a233d');
      path(c,'M0 -26 L26 32 L46 37 Q36 55 0 42Z',porcelain);
      path(c,'M8 36 Q13 20 34 34Z',ink);
      path(c,'M0 43 Q50 48 81 59 L65 82 Q47 67 0 71Z',porcelain,ink,3);
      path(c,'M42 67 Q45 108 70 123 Q60 89 69 70Z',light,'#423649',2);
      path(c,'M4 71 L14 90 L23 71 L35 88 L43 69Z','#f3e7d3','#504556',2);
      path(c,'M0 -146 Q9 -105 60 -109 L28 -77 L0 -28 L10 -94Z','#952740');
      path(c,'M117 28 L131 94 L148 148 L137 157 L120 92Z',gold);
      ring(130,92,10,gold,4);c.restore();
    }
    path(c,'M0 -139 L21 -101 L0 -54 L-21 -101Z',ink,gold,3);
    path(c,'M0 -127 L9 -102 L0 -65 L-9 -102Z','#f1faff');
    glow(0,-99,54,'#8485ff',.62);c.restore();
    const seal=ease(t/1.94);
    oval(0,315,441,.36,'#74dcff',seal*.4);
    wheel(c,a,0,315,320+28*sin(t*2)-94*hit,.32,t*.58,seal,'#b1eaff','#5486da');
    // Soul fire peels up from the seal. Trails lag behind the head of each current.
    for(let i=0;i<2;i++){
      const sign=i?1:-1;
      const front=clip((t-1.33-i*.32)/(2.2-i*.32)),back=ease((t-3.17)/.46);
      if(!front||back>=front)continue;
      for(let k=0;k<14*a.quality;k++){
        const left=[],right=[];
        for(let l=0;l<=32;l++){
          const v=back+(front-back)*l/32,bend=sin(v*PI);
          const x=sign*((1-v)*145+bend*(72*sin(8*v-4*t+k*.076)+k*3)),yy=319+(mouth-319)*v;
          const w=(1.8+12*R(k+21))*sin(PI*l/32)*(k===0?2:.38);
          left.push(x-w,yy);right.unshift(x+w,yy);
        }
        fill(left.concat(right),k===0?'#ecffff':i?'#9782fdbf':'#a2edffae');
      }
      const xx=sign*((1-front)*145+sin(front*PI)*72*sin(8*front-4*t));
      glow(xx,319+(mouth-319)*front,89,'#8de6ff',.84);
    }
    glow(0,mouth,305,'#b8ffff',pulse);
    if(hit){
      const size=262*ease((t-3.48)/.54);
      c.save();c.globalAlpha=hit*(1-fade);
      wheel(c,a,0,mouth,size,1,-.32+shut*.33,1,'#ffba98','#f24930');c.restore();
      glow(0,mouth,272,'#e62924',(1-fade)*.5);
    }
  };

  // Lay each link at a fixed distance along the moving curve. Alternating links turn edge-on.
  CineScenes.chains=function(c,t,a){
    const R=a.rand,{glow,oval,line,fill,ring}=CineInk(c,a);
    const d=t-3.54,pulse=exp(-d*d*42),snap=S((t-3.09)/.46),bind=S((t-1.09)/1.92);
    const recoil=d>0?exp(-6*d)*sin(26*d):0;
    const reach=Math.max(635,a.width*.57),light=ease(t*1.6);
    c.lineJoin='round';c.lineCap='round';
    veil(c,0,0,777,689,'#191020',.63);
    oval(0,311,484,.21,'#ffaa30',light*.34);
    wheel(c,a,0,311,315,.26,-t*.54,ease(t*.82),'#ffbd50','#b95726');
    const core=141-45*bind+8*sin(t*4.18)-41*snap+recoil*14;
    const z=light*core;
    // The target is a rotating mass of chakra, with a bright edge boiling off into the chains.
    c.save();c.translate(0,-29);c.rotate(-t*1.4);
    glow(0,0,z*2.7,'#ff6308',.59);
    for(let i=0;i<36*a.quality;i++){
      const n=R(i),j=t*n+R(59+i)*T;
      ring(0,0,z*(1+.69*n),'#ef953981',n*2+.6,j,j+.27+n*.92);
    }
    for(let i=0;i<23;i++){
      c.rotate(T/23);
      const h=1.42+.5*sin(t*5+i*4);
      c.save();c.scale(z,z);
      path(c,'M.78 -.18 Q1.28 .08 '+h+' .82 Q1.05 .31 .74 .25Z',i%3?'#fb852380':'#fff2878c');c.restore();
    }
    if(z>.01){
      c.fillStyle=paint(c.createRadialGradient(0,0,0,0,0,z),'#10081c','#260c1c','#661e22','#ffae2c','#ffffc5');
      c.beginPath();c.arc(0,0,z,0,T);c.fill();
      ring(0,0,z*.92,'#ffef9f',2);
    }
    c.restore();
    function chain(id,start,duration,step,curve){
      const progress=ease((t-start)/duration);
      if(!progress)return;
      const origin=curve(0),pathPts=[...origin];
      let total=0,last=origin,at=step*.5;
      const links=[];
      for(let j=1;j<=110;j++){
        const [x,y]=curve(j/110*progress),dx=x-last[0],dy=y-last[1],l=hypot(dx,dy);
        while(at<=total+l&&l>0){
          const u=(at-total)/l;
          links.push([last[0]+u*dx,last[1]+u*dy,Math.atan2(dy,dx)]);
          at+=step;
        }
        total+=l;last=[x,y];pathPts.push(x,y);
      }
      line(pathPts,'#f5781724',step*1.5);line(pathPts,'#ffb9003d',step*.95);
      const scale=step/34;
      const gold=paint(c.createLinearGradient(0,-15,0,16),'#a34c0b','#fff7a4','#ffcb43','#e87913','#86400d','#ffcc53');
      // Build the gradient in local metal space, independent of the link's screen position.
      for(let k=0;k<links.length;k++){
        const [x,y,theta]=links[k];
        if(abs(x)>a.width*.55+60||abs(y)>a.height*.56+60)continue;
        c.save();c.translate(x,y);c.rotate(theta);c.scale(scale,scale);
        const turn=.24+.39*sin(4*t+k*.47+id)+.4*recoil;
        const ry=3+9*abs(cos(turn+PI*.5*k));
        const l=Math.max(ry,6);
        c.beginPath();c.arc(22-ry,0,ry,-PI/2,PI/2);c.arc(ry-22,0,ry,PI/2,PI*1.5);c.closePath();
        c.strokeStyle='#4b1b06';c.lineWidth=11;c.stroke();
        c.strokeStyle=gold;c.lineWidth=7.8;c.stroke();
        c.strokeStyle='#ffe16b';c.lineWidth=2.7;c.stroke();
        if(ry>7&&a.quality>.55){
          c.beginPath();c.moveTo(-21,0);c.quadraticCurveTo(-20,-l,2-l,-l);
          c.lineTo(12,-l);c.strokeStyle='#fffee2';c.lineWidth=2.4;c.stroke();
          line([-8,ry,4,ry],'#fff4b7',1.8);
        }
        c.restore();
      }
      if(progress<.97&&links.length){
        c.save();c.translate(...last);c.rotate(links[links.length-1][2]);c.scale(scale,scale);
        fill([-26,0,-12,-21,68,0,-12,21],'#ffb31e');
        fill([-26,0,68,0,-12,21],'#9c4016');
        line([-26,0,-12,-21,68,0,-12,21,-26,0],'#ffface',3);glow(50,0,97,'#ffcc39',.74);c.restore();
      }
      // A bead of drained energy travels back toward the free end.
      const k=Math.floor((1-frac(t*1.37+id*.43))*links.length);
      if(links[k]){
        const [x,y]=links[k];glow(x,y,66,'#ffac29',.85);oval(x,y,70,.045,'#fff291',.88);
      }
    }
    for(let j=0;j<2;j++){
      const side=j?1:-1;
      chain(j,.16+j*.46,1.53,24,u=>{
        const theta=u*8.6+side*.4+.61*t;
        const v=1-.54*bind;
        return [side*((1-u)*reach+sin(theta)*308*v*(1-u**6)),-468+780*u+cos(theta)*99*v*(1-u**6)];
      });
    }
    for(let j=0;j<3;j++){
      chain(2+j,1.07+j*.42,1.42,30+j*2,u=>{
        const x=(u-.5)*reach*2*(j%2?1:-1);
        const wave=sin(u*9+j*2+t*3)*137*(1-snap)+recoil*26;
        return [x,(j-1)*(.35*x+81)-41+wave];
      });
    }
    for(let j=0;j<2;j++){
      const s=j?1:-1;
      chain(j+6,2.38+j*.25,1.22,47,u=>{
        const x=(u-.5)*2*reach;
        return [s*x,-27+x*.87+(1-snap)*236*sin(u*6+5*t+j*2)+recoil*44*sin(u*10+j)];
      });
    }
    for(let i=0;i<134*a.quality;i++){
      const v=frac(t*.47+R(i)),theta=R(i+76)*T,rad=v*(400+620*pulse),x=rad*cos(theta),y=rad*sin(theta)-29;
      line([x,y,x+cos(theta)*(3+v*13),y+sin(theta)*(3+v*13)],i%3?'#ffc137c9':'#fff4bc',R(i+42)*2.1+.4);
    }
    glow(0,-29,569,'#ffab25',pulse);
    if(snap){
      const radius=118*ease((t-3.1)/.63);
      c.save();c.globalAlpha=snap;
      c.beginPath();c.arc(0,-29,radius,0,T);c.fillStyle='#280f0deb';c.fill();
      wheel(c,a,0,-29,radius,1,.42+recoil*.35,1,'#ffda51','#fab12b');
      glow(0,-29,165,'#fa7912',.47);
      oval(0,-29,412,.04,'#ffea91',pulse);c.restore();
    }
  };
  return {clip,S,ease,frac,paint,path,veil,wheel,shards};
})();
