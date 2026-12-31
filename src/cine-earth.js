/* Ink, gravity and binding seals. All geometry and light are sampled from scene time. */
var CineInk=(function(){
  const {sin,cos,sqrt,PI,pow,abs}=Math,turn=PI*2;
  const clip=x=>Math.min(1,Math.max(0,x)),rise=x=>1-pow(1-clip(x),3);
  const smooth=x=>clip(x)**2*(3-2*clip(x));
  const frac=x=>x-Math.floor(x);
  function ink(c,a){
    const R=a.rand;
    function trace(xy){
      c.beginPath();c.moveTo(xy[0],xy[1]);
      for(let j=2;j<xy.length;j+=2)c.lineTo(xy[j],xy[j+1]);
    }
    function line(xy,col,w=1){trace(xy);c.lineWidth=w;c.strokeStyle=col;c.stroke();}
    function fill(xy,col){trace(xy);c.closePath();c.fillStyle=col;c.fill();}
    function dot(x,y,r,col){if(r<=0)return;c.beginPath();c.arc(x,y,r,0,turn);c.fillStyle=col;c.fill();}
    function ring(x,y,r,col,w=1,b=0,e=turn){
      if(r<=0)return;c.beginPath();c.arc(x,y,r,b,e);c.lineWidth=w;c.strokeStyle=col;c.stroke();
    }
    function glow(x,y,r,color,k){
      if(k<=0||r<=0)return;
      c.save();c.globalAlpha*=clip(k);c.globalCompositeOperation='lighter';
      const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(.28,color+'88');g.addColorStop(1,color+'00');
      c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore();
    }
    function oval(x,y,r,ratio,col,k){
      c.save();c.translate(x,y);c.scale(1,ratio);glow(0,0,r,col,k);c.restore();
    }
    // A six-faceted broken chunk with chipped edges, a dark underside and a narrow rim.
    function chunk(x,y,size,theta,i,jade){
      if(size<.6)return;
      c.save();c.translate(x,y);c.rotate(theta);c.scale(size,size*(.58+R(i+81)*.57));
      const b=-.18-R(i)*.45,z=.65+R(i+13)*.5;
      fill([-1,-.38,b,-.88,.5,-.9,z,.14,.8,.55,-.16,1,-1,.54],'#0a0c17');
      fill([-1,-.38,b,-.88,.5,-.9,.13,-.09,-.45,.26],jade?'#47655a':R(i+51)>.5?'#8597c5':'#515d82');
      fill([.5,-.9,z,.14,.78,.46,-.16,.85,.13,-.09],jade?'#182c27':'#2e3654');
      fill([-1,-.38,b,-.88,.5,-.9,b+.06,-.72],jade?'#9cffe2':'#cfefff');
      if(size>9){
        line([b,-.88,b+.31,-.42,b+.23,-.33,.16,-.1,-.13,.77],'#0c1022',.04);
        fill([.25,.04,.68,-.31,.51,.1,.56,.18,-.04,.74],jade?'#30443e':'#414a67');
        line([-.84,-.35,b,-.63,-.18,-.69],jade?'#82af9c':'#a4bdec',.045);
      }
      c.restore();
    }
    function quake(t,y,jade){
      if(t<=0)return;
      c.save();c.translate(0,y);c.scale(1,.27);
      for(let i=0;i<20;i++){
        c.rotate(turn/20);
        const path=[0,0],n=clip((t-R(i+4)*.36)*2);
        for(let j=1;j<=9;j++){
          const x=j*70*n,v=(R(i*12+j)-.5)*110;
          path.push(x,v);
          if(j%3===0)fill([x,v,x+43,v+10,x+110*n,v+54],'#050915');
        }
        line(path,'#03040b',12);
        line(path,jade?'#5dffcf':'#9699ff',2.4);
      }
      c.restore();
    }
    return {fill,line,ring,dot,glow,oval,chunk,quake};
  }
  // Draw contiguous irregular plates on the front hemisphere once. The joints follow the sphere.
  let globe;
  function globeArt(a){
    if(globe)return globe;
    const cv=document.createElement('canvas');cv.width=cv.height=1080;
    const c=cv.getContext('2d'),{dot,fill,line,ring}=ink(c,a),R=a.rand;
    c.translate(540,540);c.scale(515,515);
    dot(0,0,1,'#111122');
    let prev=[[0,0]];
    const count=21;
    for(let n=1;n<=count;n++){
      const row=[],r=sin(n/count*1.57),N=Math.ceil(6*count*r);
      for(let j=0;j<N;j++){
        const th=(j+.26*sin(n*123+j*44))*turn/N;
        const rad=sin((n+(R(n*200+j)-.5)*.8)/count*1.57)+.009*sin(j*77);
        row.push([cos(th)*rad,sin(th)*rad]);
      }
      for(let j=0;j<N;j++){
        const u=row[j],v=row[(j+1)%N],b=prev[Math.round((j+1)*prev.length/N)%prev.length],d=prev[Math.round(j*prev.length/N)%prev.length];
        const k=R(j+n*800),x=u[0],y=u[1],z=sqrt(Math.max(0,1-x*x-y*y));
        const l=-x*.51-y*.77+z*.55+k*.43;
        const tone=l>1.17?'#b4bfe2':l>.97?'#8497bf':l>.71?'#69799e':l>.35?'#465277':l>.1?'#293151':'#181c39';
        fill([...d,...u,...v,...b],tone);
        if(k>.21)fill([...v,...b,...d,v[0]*.7+b[0]*.3,v[1]*.7+b[1]*.3],'#0b0b213e');
        if(k>.58)line([...d,...u],'#100e275e',.0036);
        if(k>.78&&l>.25)line([...u,...v],'#dae6ff93',.0035);
      }
      prev=row;
    }
    for(let i=0;i<37;i++){
      const th=turn*R(i+48),pos=.95*sqrt(R(i+53));
      c.save();c.translate(cos(th)*pos,sin(th)*pos);c.rotate(th);c.scale(sqrt(1-pos*pos),1);
      const r=.009+.092*R(i+59)**3;
      dot(0,0,r,'#0e122f60');ring(0,0,r,'#dbe1ff58',.004,2.4-th,4.7-th);
      ring(0,0,r*.78,'#b1cef949',.008,.3-th,1.9-th);c.restore();
    }
    for(let i=0;i<12;i++){
      c.rotate(2.4);
      const x0=R(i+388)*.81,y0=(R(i+244)-.5)*.96;
      const path=[x0,y0];
      for(let j=1;j<12;j++){
        const x=x0+j*.059,y=y0+(R(i*144+j)-.45)*.11;
        if(x*x+y*y>=1)break;
        path.push(x,y);
      }
      line(path,'#16142f',.009);if(i%2)line(path,'#948fff',.003);
    }
    return globe=cv;
  }
  CineScenes.gravity=function(c,t,a){
    const R=a.rand,{glow,oval,line,fill,ring,dot,chunk,quake}=ink(c,a);
    const birth=rise(t/.84),build=smooth((t-1.17)/2.45),hit=rise((t-3.52)/.48),pull=smooth((t-3.9)/1.23);
    const x=0,y=245-435*birth+92*build-30*pull;
    const r=(7+44*birth+192*build-17*hit+24*sin(PI*hit))*(1-.23*pull);
    const burst=Math.exp(-((t-3.62)**2)/.027);
    c.save();
    quake(t-.27,350,false);
    oval(0,355,580,.27,'#817eff',.59*(1-pull));
    glow(x,y,r+380,'#7677ff',.62+burst);
    // Fine, tapered inward paths sweeping around the core.
    c.save();c.translate(x,y);
    for(let j=0;j<19*a.quality;j++){
      const q=frac(R(j+500)+t*.7),dist=r+20+(1-q)*510;
      const start=t*1.32+j*2.4;
      c.globalAlpha=sin(q*PI)*.5*birth;
      ring(0,0,dist,'#94baff',j%3?.9:2,start,start+.39);
      ring(0,0,dist+6,'#e1daff',.84,start+.25,start+.79);
    }
    c.restore();
    // Dislodged fragments kick off in perspective before gravity bends them inward.
    const fragments=layer=>{
      const N=layer?61:225;
      for(let i=0;i<N*a.quality;i++){
        const k=i*7+layer*442,start=.31+R(k)*2.12;
        const v=clip((t-start)/(.74+R(k+2)*.61));
        if(v===0||v===1)continue;
        const f=v*v*(2-v),theta=R(k+3)*turn,spin=(1-f)*3.1+theta;
        const ox=sin(theta)*((layer?335:98)+R(k+5)*417);
        const X=(1-f)*ox+f*cos(spin)*r*.91+sin(PI*v)*(layer?181:95)*sin(spin);
        const Y=(1-f)*(344+R(k+1)*(layer?740:238))+f*(y+r*sin(spin)*.92)-sin(v*PI)*R(k+4)*371;
        const s=(layer?14+R(k+6)**3*51:3+R(k+6)**3*23)*(1-.59*f)*rise(v*7)*rise((1-v)*10);
        if(abs(X)>540||Y>865)continue;
        line([X,Y,X*(1+v*.17),Y+v*124],'#c4cffa69',.6+s*.043);
        chunk(X,Y,s,theta+t*(R(i+223)-.5)*9,k,false);
      }
    };
    fragments(0);
    c.save();c.translate(x,y);
    glow(0,0,r*1.8,'#aba3ff',1);
    dot(0,0,r+3,'#ecf7ff');dot(0,0,r,'#060416');
    for(let j=0;j<7;j++){
      const ph=j*3.4+2.7*t;
      ring(0,0,r+5+6*sin(3*t+j),'#edecff',j%3+1,ph,ph+.57);
    }
    const closed=rise((t-1.42)/2.3);
    if(closed>0){
      const size=r*1080/515;
      c.save();c.rotate(.19*(t-4)-.025*sin(t*4));
      c.globalAlpha=closed;
      c.drawImage(globeArt(a),-size/2,-size/2,size,size);
      c.restore();
      const rim=c.createRadialGradient(-r*.21,-r*.19,r*.31,0,0,r);
      rim.addColorStop(0,'#00041a00');rim.addColorStop(.71,'#04062285');rim.addColorStop(.97,'#5149c966');rim.addColorStop(1,'#e5e3ffd9');
      dot(0,0,r,rim);
      for(let j=0;j<94*a.quality;j++){
        const b=t*.22+2.4*j,off=r*(1+R(j+111)*.1);
        chunk(cos(b)*off,sin(b)*off,r*(.008+.062*R(91+j)**3),b+j,j,false);
      }
    }
    if(t<3.6){
      const pupil=r*(1-smooth((t-1.23)/2.26));
      glow(0,0,pupil*1.65,'#975bff',1);
      dot(0,0,pupil,'#03010b');ring(0,0,pupil,'#f8eaff',1.8);
      oval(0,0,pupil*4,.051,'#e3bfff',1-closed);
    }
    c.restore();
    fragments(1);
    for(let i=0;i<165*a.quality;i++){
      const j=frac(R(i+170)+t*.42),b=i+t*.68+j;
      const d=(1-j)*(1-j)*770+r+22;
      const X=sin(b)*d,Y=y+cos(b)*d;
      c.globalAlpha=sin(j*PI);
      if(i%4)dot(X,Y,1.4*R(i)+.4,'#e6f4ff');else chunk(X,Y,4+10*R(i+981),i+t,i,false);
    }
    c.globalAlpha=1;
    if(t>3.52){
      c.save();c.translate(0,y);c.rotate(-.27);c.scale(1,.25);
      for(let i=0;i<6;i++)ring(0,0,234+(t-3.52)*(840-42*i),'#becfff',i?1.9:12);
      c.restore();
      oval(0,y,880,.077,'#e3e1ff',burst);glow(0,y,710,'#c7cafe',burst);
    }
    c.restore();
  };
  CineScenes.edo=function(c,t,a){
    const R=a.rand,{glow,oval,line,fill,ring,dot,chunk,quake}=ink(c,a);
    const lit=rise(t/.84),hit=smooth((t-3.36)/.56);
    const pulse=Math.exp(-((t-3.65)**2)/.024);
    c.save();
    // Brush script is built as tapered ink strokes. No font or device-specific glyphs.
    function curse(k,col){
      for(let j=0;j<6;j++){
        const d=k*7+j,x=(R(d+1)-.5)*15,y=-9+j*3;
        c.save();c.translate(x,y);c.rotate((R(d+4)-.45)*2.8);
        fill([-5,1,-1,-1.7,7,-1,6,.2,9,4,4,.9],col);
        c.restore();
      }
      fill([-2,-9,2,-6,0,9,-3,11,-1,9],col);
    }
    function glyph(r,w,col){
      ring(0,0,r,col,w);
      for(let j=0;j<8;j++){
        const p=j*PI/4;
        ring(0,0,r-w*2,col,1,p+.11,p+.68);
        ring(0,0,r+w*2,col,2,p+.05,p+.47);
      }
    }
    quake(t-.34,339,true);
    oval(0,335,568,.34,'#45ffc4',lit*(.69+.22*sin(t*4)));
    c.save();c.translate(0,333);c.scale(1,.31);
    c.rotate(-.16*t);c.globalAlpha=lit;
    const spread=rise(t/1.3);
    c.scale(spread,spread);
    if(spread>0){
      glyph(425,8,'#04231c');glyph(432,3,'#9bffdd');
      glyph(335,3,'#63ffbb');glyph(213,6,'#001d1a');glyph(201,3,'#a8ffe1');
      for(let j=0;j<64;j++){
        c.rotate(turn/64);
        c.save();c.translate(0,-384);c.scale(1.7,2.4);curse(j,j%4?'#062521':'#d6ffeb');c.restore();
        if(j%8===0){
          line([-22,-335,-19,-278,-56,-255,0,-227,56,-255,19,-278,22,-335],'#a0ffdd',3);
          fill([-12,-335,0,-206,14,-335],'#062c25');
          dot(0,-285,9,'#baffe3');
          fill([-18,-431,0,-502,18,-431],'#0c674f');
        }
      }
      c.rotate(.45*t);glyph(140,4,'#dbfff9');
      for(let j=0;j<4;j++){
        c.rotate(PI*.5);
        line([-106,-106,106,-106,106,106],'#051917',8);
        ring(0,0,125,'#afffe9',7,0,PI*.41);
      }
    }
    c.restore();
    // Tall folds of spectral flame move independently of the doors.
    for(let i=0;i<33*a.quality;i++){
      const v=frac(t*.48+i*.601),x=(R(i+614)-.5)*795,y=329-v*(633+R(i)*371);
      c.save();c.translate(x,y);
      const scale=R(i+112)*.65+.46;
      c.scale(scale,scale);
      c.globalAlpha=clip((t-.58)*1.25)*sin(PI*v)*.62;
      c.globalCompositeOperation='lighter';
      const k=sin(i*21+t*3.1)*69;
      c.beginPath();c.moveTo(0,182);c.bezierCurveTo(-78,-10,k,22,k,-120);
      c.bezierCurveTo(k+49,6,-29,9,10,42);c.quadraticCurveTo(35,93,0,182);
      c.fillStyle='#22ebba85';c.fill();
      glow(2,15,137,'#26c693',.5);
      c.restore();
    }
    function talisman(x,y,th,k,light){
      c.save();c.translate(x,y);c.rotate(th);
      fill([-15,-56,16,-56,16,50,5,45,0,49,-6,44,-14,48],'#a67848');
      fill([-14,-56,15,-56,14,47,5,43,0,48,-7,42,-14,46],'#f4deaa');
      line([-11,40,-11,-53,12,-53,11,40],'#c3593d',1.8);
      ring(0,-39,8,'#ab2f15',2);
      for(let j=0;j<3;j++){
        c.save();c.translate(0,j*20-19);curse(k+j,'#21130e');c.restore();
      }
      dot(0,34,4,'#c22720');
      if(light)glow(0,0,110,'#62ffba',light*.65);
      c.restore();
    }
    function coffin(x,y,z,theta,start,id){
      const u=t-start,up=rise(u/1.16);
      if(u<=0)return;
      const crack=rise((t-3.24-id*.096)/.81);
      const tip=smooth((t-3.44)/1.17);
      const light=clip((t-start-.3)*2);
      oval(x,y+3,z*248,.14,'#02221d',.94);
      c.save();c.translate(x,y);c.scale(z,z);
      c.beginPath();c.rect(-420,-1024,840,1035);c.clip();
      c.translate(sin(u*42)*6*(1-up),691*(1-up)-13*sin(up*PI));
      c.rotate(theta+sin(u*33)*.01*(1-up));
      const d=id===1?-1:1;
      // Insets, brass rails, pegs and wood-grain on the broad timber lid.
      function panel(door){
        const x1=-124,x2=124;
        fill([x1,-652,-81,-685,81,-685,x2,-652,x2,1,x1,1],'#080e10');
        const edge='#7dfbd2';
        line([x1,-3,x1,-652,-81,-685,81,-685,x2,-652,x2,-3],edge,3.8);
        fill([-114,-644,-77,-675,77,-675,114,-644,114,-2,-114,-2],door?'#76472d':'#254a41');
        const wood=c.createLinearGradient(-112,0,112,0);
        wood.addColorStop(0,'#1d2520');wood.addColorStop(.14,'#4e3329');wood.addColorStop(.18,'#351f19');
        wood.addColorStop(.61,'#613727');wood.addColorStop(.88,'#2d1f1b');wood.addColorStop(1,'#47644a');
        c.fillStyle=wood;c.fillRect(-107,-639,214,641);
        for(let j=0;j<106*a.quality;j++){
          const ox=R(j+171)*203-102,oy=R(j+325)*478-602,len=R(j+502)*168;
          fill([ox,oy,ox+1,oy-25,ox+2,oy+len*.5,ox+5,oy+len,ox,oy+len*.24],j%4?'#130d0a85':'#996f4d75');
        }
        for(const s of [-1,1]){
          c.save();c.scale(s,1);
          line([104,0,104,-640,75,-663,0,-663],'#239f83',3);
          line([87,-32,87,-624,63,-648,0,-648],'#bf9865',2);
          fill([107,-598,107,-644,77,-670,33,-670,33,-651,83,-633,86,-598],'#a88651');
          line([90,-613,90,-645,55,-656],'#251b15',5);
          for(let j=0;j<3;j++){
            const Y=-562+j*235;
            c.fillStyle='#16171b';c.fillRect(0,Y-21,125,43);
            c.fillStyle='#3d4132';c.fillRect(0,Y-17,124,27);
            c.fillStyle='#9c8655';c.fillRect(0,Y-17,124,4);
            for(let q=0;q<3;q++){
              const X=108-q*38;dot(X,Y-2,7,'#17130e');dot(X,Y-4,5,'#b69862');dot(X-1,Y-6,2,'#eeefba');
            }
          }
          c.restore();
        }
      }
      fill([-119,-652,-75,-685,18,-721,137,-695,120,-651],'#554834');
      c.save();c.scale(d,1);
      fill([119,-652,155,-684,155,-25,119,1],'#091415');
      line([127,-630,127,-9,150,-23,150,-658],'#61846d',3);
      c.restore();
      panel(false);
      c.fillStyle='#030808';c.fillRect(-111,-642,222,647);
      c.save();c.translate(0,-338);c.scale(.54,1.65);
      glow(0,0,258,'#45ffbf',crack*.96);glow(0,0,120,'#affff0',crack);
      c.restore();
      // The top breaks out towards the viewer before the lid pivots to one side.
      c.save();c.translate(d*(crack*8+tip*66),34*tip);
      c.rotate(d*(.028*crack+.25*tip+sin(54*t)*.009*crack*(1-tip)));
      c.transform(1-.17*tip,-.082*tip*d,0,1+.12*crack-.46*tip,0,0);
      panel(true);
      c.save();c.translate(0,-449);c.rotate(PI/4);
      c.fillStyle='#0c1917';c.fillRect(-62,-62,124,124);
      c.strokeStyle='#d2a968';c.lineWidth=4;c.strokeRect(-59,-59,118,118);
      c.rotate(-PI/4);ring(0,0,47,'#5cdcac',2);
      c.scale(2.4,2.4);curse(438+id,hit?'#9bffe3':'#d5af77');c.restore();
      for(const s of [-1,1]){
        talisman(s*38,-320,.47*s+.052*sin(t*16+id),id+10+s,light*hit);
      }
      talisman(0,-313,.04*sin(t*19+id),id+3,light);
      c.restore();
      if(crack){
        glow(-d*105,-500,190,'#35ffc8',crack);
        oval(0,-598,245,.13,'#cbfff2',pulse+.18*tip);
      }
      c.restore();
      for(let j=0;j<39*a.quality;j++){
        const v=clip((u-.04-R(j+12)*.77)/.86);
        if(!v||v===1)continue;
        chunk(x+z*(R(j)-.5)*(332+321*v),y-sin(PI*v)*225*z*R(j+36),z*(R(j+33)*24+3)*sin(PI*v),j+t*5,j,true);
      }
    }
    coffin(-218,265,.76,-.105,1.09,1);
    coffin(218,265,.78,.105,1.43,2);
    coffin(0,370,1,0,1.82,0);
    // Smoky ink curls and ejected paper charms catch the greenish-white backlight.
    for(let i=0;i<64*a.quality;i++){
      const q=frac(R(i+89)+t*.37);
      const x=(R(i+21)-.5)*773+79*sin(i+q*4),y=362-q*q*260;
      c.save();c.translate(x,y);c.scale(1,.6);
      c.globalAlpha=clip(t-.84)*sin(q*PI)*.22;
      const rad=24+q*117;
      const mist=c.createRadialGradient(0,0,0,0,0,rad);
      mist.addColorStop(0,'#bedbc9');mist.addColorStop(.66,'#77c3b4');mist.addColorStop(1,'#53b39800');
      dot(0,0,rad,mist);c.restore();
    }
    for(let i=0;i<146*a.quality;i++){
      const v=frac(R(i+42)+t*(.22+R(i)*.27)),x=(R(i+182)-.5)*875+sin(4*v+i)*71,y=425-1100*v;
      c.save();c.globalAlpha=sin(v*PI)*lit;
      if(i<14&&t>3.32){
        const f=clip((t-3.32-.46*R(i))/1.66);
        c.translate(sin(i*3.82)*483*f,-322-412*f*(1-R(i+4))+274*sin(i)*f);
        c.scale(sin(f*PI)*cos(i+t*6),sin(f*PI));
        talisman(0,0,i+t*2.7,i,0);
      }else fill([x,y-8,x+2,y,x-5,y+14,x-2,y],'#88ffca');
      c.restore();
    }
    glow(0,-130,755,'#82ffe5',pulse*.57);
    c.restore();
  };
  return ink;
})();
