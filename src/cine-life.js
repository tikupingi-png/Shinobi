// Noncombat scenes read a small snapshot captured after a committed event.
(function(){
  const {sin,cos,PI,exp,abs,sqrt}=Math,T=2*PI;
  const {clip,S,ease,frac,paint,path,veil}=CineBrush;
  const gold='#ffd48b',milk='#fff2ca',ink='#130e17';
  function crest(c,s,y,size,col){
    c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';
    c.font='900 '+size+'px "Yu Mincho","Noto Serif CJK JP",serif';
    c.fillText(s==='spiral'?'渦':s||'忍',0,y,size*1.12);
  }
  function leaves(c,t,a,autumn){
    const R=a.rand;
    for(let i=0;i<64*a.quality;i++){
      const n=R(i),f=frac(R(i+64)+t*(.13+n*.25)),z=(.16+.69*n**4);
      const x=(R(i+32)-.5)*1290+sin(f*9+i)*97,y=f*1490-781;
      c.save();c.translate(x,y);c.rotate(i+7*f);c.scale(z,z*sin(i+f*10));
      path(c,'M-41 -11 Q9 -29 34 8 Q-9 24 -41 -11',autumn?(i%3?'#da5a25':'#ffce67'):'#afcea2');
      path(c,'M-38 -11 Q-2 2 47 11 L-22 -4',gold);c.restore();
    }
  }
  function rain(c,t,a){
    const R=a.rand,{line}=CineInk(c,a);
    for(let i=0;i<461*a.quality;i++){
      const n=R(i+501),u=frac(t*(.67+n*.81)+R(i)),x=(R(i+18)-.5)*1440-235*u,y=2010*u-1050;
      line([x,y,x-5*n,y+39*n],i%3?'#c2e9ff47':'#b9ddff96',.6+n**5*3);
    }
  }
  CineScenes.last=function(c,t,a){
    const {meta,rand:R}=a,{line,dot,ring,oval}=CineInk(c,a);
    const v=clip(t/1.1),after=Math.max(0,t-1.1),memory=ease(after/1.5);
    const y=-628+813*v*v-259*memory;
    const horizon=94-259*memory;
    const bg=a.image('ravine');
    if(bg){
      const size=Math.max(a.height*.5-horizon,780,a.width*.38);
      c.drawImage(bg,-size*1.35,horizon-size*3,2.7*size,4*size);
    }
    c.fillStyle=paint(c.createLinearGradient(0,horizon-150,0,horizon+452),'#060c1c00','#061121ad','#182737f7','#080910');
    c.fillRect(-a.width,horizon-150,2*a.width,a.height+150);
    for(let i=0;i<148;i++){
      const x=(R(i+32)-.5)*1143,h=horizon+R(i+15)*496;
      line([x,h,x+R(i+65)*76,h+1],i%4?'#aabed12a':'#03060a91',1+3*R(i+36));
    }
    veil(c,0,320,976,303,'#08101a',.91);
    oval(0,200-memory*240,492,.33,'#6594ce',.48);
    for(let i=0;i<38*a.quality;i++){
      const u=frac(R(i+43)+t*1.7);
      c.save();c.translate(R(i)*960-480,171+R(i+21)*374-246*memory);c.scale(1,.24);c.globalAlpha=.54*(1-u);
      ring(0,0,41*u,'#d7f0ff',2);c.restore();
    }
    veil(c,0,horizon+141,390,49,'#03060b',S((t-.97)/.2));
    for(let j=0;j<4;j++){
      const k=ease((after-j*.13)/1.52);
      if(!k)continue;
      c.save();c.translate(0,192-254*memory);c.scale(1,.244);c.globalAlpha=1-k;
      ring(0,0,k*638,'#b1daff',5);ring(0,0,k*614,'#fefaff',2);c.restore();
    }
    // The plate and cloth land at different times. Cloth continues to settle in the puddle.
    c.save();c.translate(0,y);c.rotate(.66*(1-v)-.142+.17*exp(-after*12)*sin(after*38));c.scale(1,1-memory*.22);
    for(const s of [-1,1]){
      c.save();c.scale(s,1);
      const h=12-322*(1-ease((t-.52)/1.14))+21*sin(4*t)*exp(-after*2);
      const cloth=paint(c.createLinearGradient(130,0,498,h),'#02040e','#254166','#060e1e','#030620');
      path(c,'M107 -78 Q247 -11 318 '+h+' T585 '+(h-38)+' L416 '+(h+67)+' Q338 '+(h+18)+' 296 '+(h+54)+' Q231 124 102 91Z',cloth,'#39557a',2);
      path(c,'M192 -39 Q361 '+(h+53)+' 424 '+h+' Q305 '+(h+10)+' 192 -39','#a7c7f12a');
      c.restore();
    }
    path(c,'M-211 -92Q0 -112 211 -92L218 91Q0 118 -218 91Z','#0a1125','#395174',4);
    const steel=paint(c.createLinearGradient(-152,-51,178,94),'#425268','#b8cedc','#f5fbff','#718599','#3c4250','#a4becb');
    c.beginPath();c.moveTo(-168,-74);c.quadraticCurveTo(0,-89,168,-74);c.quadraticCurveTo(190,-69,184,54);c.quadraticCurveTo(185,92,-168,75);c.quadraticCurveTo(-198,60,-182,-60);c.closePath();
    c.fillStyle=steel;c.fill();c.strokeStyle='#bac9d3';c.lineWidth=4;c.stroke();
    crest(c,meta.mark,2,114,'#162439');
    for(let i=0;i<43;i++){
      const x=R(i)*285-132,h=R(i+43)*123-62;
      line([x,h,x-31*R(i+15),h+9],'#2d293d52',.8);
    }
    for(const side of [-149,149])for(let h=-43;h<=43;h+=43){
      dot(side,h,8,'#243348');dot(side-1,h-2,6,'#819bac');dot(side-3,h-4,2,milk);
    }c.restore();
    if(after>0)for(let i=0;i<79*a.quality;i++){
      const x=(R(i)-.5)*(366+after*670),h=225-254*memory-after*(184+R(i+65)*572)+1112*after*after;
      if(h>291-memory*241)continue;
      line([x,h,x+5*sin(i),h+R(i+12)*14],'#c1dff2',1+3*R(i+32));
    }
    rain(c,t,a);
    const rows=(meta.rows||[]).slice(0,4);
    if(rows.length){
      c.save();c.globalAlpha=memory;
      veil(c,0,169,643,219,'#01050d',.94);
      c.textBaseline='middle';c.textAlign='center';c.font='29px Georgia,serif';c.shadowColor='#01040c';c.shadowBlur=6;
      rows.forEach((s,i)=>{
        const k=S((after-.7-i*.38)/.46);c.globalAlpha=k;
        c.fillStyle=i===rows.length-1?gold:milk;c.fillText(s,0,56+i*60+17*(1-k),677);
      });c.restore();
    }
  };
  CineScenes.crown=function(c,t,a){
    const {glow,line,ring,dot,fill}=CineInk(c,a),R=a.rand;
    const rise=ease(t/1.61),y=-534+497*rise;
    const color=({風:'#257957',水:'#235fae',土:'#9b542b',雷:'#b79430'})[a.meta.mark]||'#b32221';
    glow(0,-110,590,'#ffb13b',rise*.57);
    c.save();c.translate(0,-95);c.rotate(-.083*t);
    for(let i=0;i<63;i++){
      c.rotate(T/63);c.globalAlpha=rise*(.06+R(i)*.2);
      fill([0,0,18,744+R(i)*301,-23,568],paint(c.createLinearGradient(0,0,0,602),gold,'#ffd98700'));
    }
    c.globalAlpha=rise;ring(0,0,272,gold,2);ring(0,0,260,gold,4);
    for(let i=0;i<12;i++){
      c.rotate(T/12);ring(0,263,7,gold,2);dot(0,263,3,gold);
    }
    c.restore();
    c.save();c.translate(0,y+7*sin(2*t));c.rotate(.17*(1-rise));
    for(const sign of [-1,1]){
      c.save();c.scale(sign,1);
      for(let j=0;j<5;j++){
        const x=sign*38*sin(t*2.7+j*.41)+85+j*27;
        const cloth=paint(c.createLinearGradient(0,0,0,298),'#682e1e','#c1a076','#f7e5c4','#957d61');
        path(c,'M'+(88+j*22)+' -16Q'+(70+33*j)+' 145 '+x+' 271L'+(x+57)+' '+(283-24*sin(j+t*2))+'Q'+(119+j*27)+' 132 '+(131+j*19)+' -22Z',cloth,'#855838',1.6);
      }c.restore();
    }
    path(c,'M-312 -2Q0 145 312 -2Q0 213 -312 -2Z',ink,gold,4);
    path(c,'M-312 -2L-75 -213Q0 -229 75 -213L312 -2Q0 117 -312 -2Z',color,gold,4);
    for(const s of [-1,1]){
      c.save();c.scale(s,1);
      path(c,'M71 -205 L304 -3 Q196 33 113 37Z',paint(c.createLinearGradient(90,0,283,0),'#1c071990','#ffdf9212','#22061593'));
      for(let j=0;j<25;j++)line([77,-205,114+j*7.7,34-j*.98],'#ffda8840',1.2);
      c.restore();
    }
    path(c,'M-76 -211Q0 -222 76 -211L135 41Q0 72 -135 41Z',paint(c.createLinearGradient(-118,0,133,0),'#be965d',milk,'#ffffe9','#d0b18a'),gold,4);
    crest(c,a.meta.mark||'火',-72,143,color);
    path(c,'M-309 -1 Q0 116 309 -1 Q0 148 -309 -1',gold);
    c.restore();leaves(c,t,a,true);
  };

  CineScenes.banners=function(c,t,a){
    const R=a.rand,{glow,line,dot,ring,fill}=CineInk(c,a),d=t-1.86;
    const surge=exp(-d*d*32);
    veil(c,0,85,1200,1007,'#100a19',.77);
    glow(0,-153,469,'#ff6a30',.51);
    // Ink races out from the center seam, spreading into the weave of both flags.
    for(let i=0;i<42*a.quality;i++){
      const n=R(i),h=ease((t-.05-.39*n)/1.07);
      c.save();c.rotate(i*2.39);
      fill([0,0,60,70,-3,h*(355+443*n),-63,79],paint(c.createLinearGradient(0,0,0,601),i%3?'#1a1117c8':'#8c331d73','#17040500'));c.restore();
    }
    for(const s of [-1,1]){
      const enter=ease((t-(s<0?.08:.36))/1.27);
      c.save();c.translate(s*(150+448*(1-enter)),-270+114*(1-enter));c.rotate(s*(.19+.23*(1-enter)+.025*sin(4*t)));
      const mark=s<0?a.meta.mark:a.meta.enemy;
      const bg=s<0?'#ab1726':'#223e64';
      line([0,-102,0,772],'#190e15',18);line([-5,-102,-5,772],gold,3);
      fill([-13,-94,0,-143,13,-94,0,-68],gold);
      line([-144,-13,144,-13],ink,16);line([-144,-16,144,-16],gold,2);
      for(const x of [-146,146])dot(x,-12,7,gold);
      const f=u=>s*(39*sin(u*6.4-t*5.7)+18*sin(u*11-t*3.4))*u;
      const points=[];
      for(let j=0;j<=42;j++)points.push([-110+f(j/42),j*441/42]);
      for(let j=0;j<=38;j++){
        const x=j*220/38-110,h=374+abs(x)*.66-R(j+39)*41;
        points.push([x+f(h/441),h]);
      }
      for(let j=42;j>=0;j--)points.push([110+f(j/42),j*441/42]);
      c.save();c.beginPath();for(const p of points)c.lineTo(...p);c.closePath();c.clip();
      c.fillStyle=bg;c.fillRect(-182,0,364,459);
      for(let i=0;i<84;i++){
        const h=i*5.4,u=h/441;
        c.fillStyle='rgba(6,4,16,'+(.34+.22*cos(u*9-t*3))+')';c.fillRect(-180,h,360,5.7);
        for(const x of [-98,98])line([x+f(u),h,x+f(u+.013),h+6],gold,2);
      }
      c.save();c.translate(f(.36),164);
      ring(0,0,78,gold,3);ring(0,0,71,gold,1);
      crest(c,mark,0,102,milk);c.restore();
      for(let j=0;j<7;j++){
        const h=291+j*11;
        line([f(h/441)-16,h,f(h/441)+16,h],gold,j===3?4:1);
      }
      c.fillStyle=paint(c.createLinearGradient(-113,0,106,0),'#10091c96','#fff5dc27','#10061061','#fff8ef29','#170d2390');c.fillRect(-181,0,362,454);
      c.restore();c.restore();
    }
    for(let i=0;i<84*a.quality;i++){
      const u=frac(R(i)+t*(.18+R(i+26)*.36)),x=(R(i+58)-.5)*(231+797*u)+43*sin(i+u*7),h=453-1042*u;
      const w=2+8*R(i+61)**3;
      fill([x,h,x-w,h+17,x+5,h-3,x+3*w,h-57*w*.13],i%2?'#ff602cec':'#ffd177c7');
    }
    for(let i=0;i<19;i++){
      const x=sin(i*5.9)*504,u=ease((t-.54-R(i)*.6)/.83);
      const h=219+R(i)*95;
      c.save();c.translate(x,421);c.scale(1,u*(.35+.6*R(i+22)));
      const bend=sin(i+t*7)*62;
      path(c,'M-79 0 C-45 -73 39 -88 -18 -123 Q-90 -169 '+bend+' '+(-h)+' Q-34 -183 30 -126 Q65 -86 84 0Z',paint(c.createLinearGradient(0,0,0,-h),'#ffb62800','#ed4817a9','#fe582600'));
      c.restore();
    }
    if(d>0){
      const crack=[];
      for(let j=0;j<46;j++){
        const x=R(j)*45-22,y=-624+j*28;
        crack.push(x,y);glow(x,y,58,'#ff491d',.51);
      }
      line(crack,gold,2+surge*7);
    }
    glow(0,13,513,'#ffaf3d',surge*.69);
  };
  CineScenes.fallen=function(c,t,a){
    const R=a.rand,{dot,ring,line,fill,glow}=CineInk(c,a);
    const breakAt=S((t-.8)/1.29),drift=S((t-1.88)/2.13);
    veil(c,0,0,998,992,'#15040d',.87);
    glow(0,-50,442,'#d92519',.54*(1-drift));
    c.save();c.translate(0,-61);
    for(let i=0;i<8;i++){
      const x=(i-3.5)*117,h=-360+128*R(i);
      line([x,-878,x,h],ink,3);
      const light=1-S((t-.67-R(i+4)*1.62)/.48);
      c.save();c.translate(x,h);c.rotate(.06*sin(3*t+i));
      path(c,'M-16 -23Q-32 0 -16 29H16Q32 0 16 -23Z',light>.1?'#8f2220':'#1f1314',ink,3);
      glow(0,0,82,'#f1570e',light);glow(0,0,30,'#ffd57f',light);
      for(let j=-2;j<3;j++)line([-20,j*9,20,j*9],ink,1.3);
      line([-16,28,16,28],ink,6);line([-16,-24,16,-24],ink,5);c.restore();
    }
    // Cracks share edge vertices. Each fragment separates under gravity and turns to ash.
    function coord(i,j){
      const k=(i+15)%15,r=[0,119,330][j]*(.81+.34*R(k+18*j)),v=k*T/15+.24*R(k+j);
      return [cos(v)*r,sin(v)*r];
    }
    for(let i=0;i<15;i++)for(let j=0;j<2;j++){
      const k=j*19+i,v=clip((t-1.78-R(k)*.71)/1.43);
      const points=[coord(i,j),coord(i+1,j),coord(i+1,j+1),coord(i,j+1)];
      c.save();c.globalAlpha=1-S(v);
      c.translate((R(k+9)-.5)*(8*breakAt+532*v),v*v*661+5*breakAt*R(k+72));c.rotate(v*(R(k+2)-.5)*2);
      c.beginPath();for(const p of points)c.lineTo(...p);c.closePath();c.clip();
      ring(0,0,242,'#ab7949',3);ring(0,0,249,gold,1);
      dot(0,-35,182,milk);
      path(c,'M-180 -25A181 181 0 1 1 180 -25 Q0 -142 -180 -25Z','#be1917');
      path(c,'M-181 -25 Q0 -143 181 -25 L180 -3 Q0 -114 -180 -3Z',ink);
      path(c,'M-27 79 L27 79 L27 218 L-27 218Z',milk);
      if(breakAt>0)line(points.flat(),gold,breakAt*1.9);c.restore();
    }
    for(let i=0;i<280*a.quality;i++){
      const u=S((t-1.59-R(i)*1.06)/1.75);
      if(!u)continue;
      c.save();c.translate(158*cos(i*24)+u*(R(i+45)-.32)*970,170*sin(i*.7)-u*(320+R(i)*576));
      c.rotate(i+9*u);c.globalAlpha=sin(u*PI);
      const w=1+R(i+39)*11;fill([0,w,-w,-w,w,-w*.5],i%4?'#ec5a3b':milk);c.restore();
    }
    c.restore();
  };
  CineScenes.still=function(c,t,a){
    const {ring,dot,fill,line,glow}=CineInk(c,a),R=a.rand;
    // The camera continues past the stopped drops, giving each depth plane different parallax.
    const time=Math.min(t,1.43),hold=S((t-1.36)/.12),drift=S((t-1.43)/2.98);
    const pulse=exp(-((t-1.43)**2)*35);
    veil(c,0,0,1177,955,'#031925',.53);
    c.save();c.translate(0,-76);c.rotate(time*2.5);
    c.globalAlpha=.41+.28*hold;
    for(const r of [196,205,252,268])ring(0,0,r,'#adf7ff',1.8);
    for(let i=0;i<60;i++){
      c.rotate(T/60);line([0,209,0,i%5===0?250:225],i%5===0?milk:'#8acfec',i%5===0?5:1.6);
    }
    c.rotate(-time*5);
    fill([-8,13,0,-183,8,13],gold);fill([-10,7,118,-97,9,13],milk);dot(0,0,14,gold);
    c.restore();
    rain(c,time,a);
    for(let i=0;i<112*a.quality;i++){
      const z=R(i),f=frac(R(i+96)+time*(.54+.62*z)),w=1+16*z**5;
      const x=(R(i+44)-.5)*1174-155*f+drift*264*z*z,y=f*1680-859+drift*z*46;
      c.save();c.translate(x,y);c.rotate(.25);c.scale(w,w);
      if(i%7===1){
        c.rotate(i+time*8);
        path(c,'M-2 -1 L-3 -4 L2 -2 L4 1 L0 2Z','#212c40','#93c1cf',.12);
        path(c,'M-2 -1L-3 -4 L1 -2 L-.2 .7Z','#405970');
      }else{
        path(c,'M0 -3Q2 1 0 1Q-2 1 0 -3',paint(c.createLinearGradient(-1,0,1,0),'#bbfaffbf','#16688360','#e2ffffbd'),'#c8f9ff',.07);
        dot(.27,-.52,.17,'#ecffff');
      }
      c.restore();
    }
    c.save();c.translate(-67*drift,0);leaves(c,time,a,false);c.restore();
    glow(0,-76,382,'#84e8ff',pulse);
    if(hold)ring(0,-76,42+590*ease((t-1.43)/1.1),'#d0f7ff9a',1.5);
  };
})();
