// The same combat queue owns timing, reduced motion and tap-to-skip for all five scenes.
window.FoundingFX=(function(){
  const titles={volcano:'Fissure Vent',typhoon:'Turning Wall',wood:'The Living Rampart',seal:'The Tide Seal',brothers:'Sons of the Senju'};
  const subs={volcano:'Volcano Release',typhoon:'Typhoon Release',wood:'Wood Release',seal:'Uzumaki sealing art',brothers:'The river crossing'};
  const actors=['hashirama_senju','tobirama_senju','kawarama_senju','itama_senju'].map(n=>'char_'+n);
  function play(key,age){
    if(!Object.hasOwn(titles,key)||HEADLESS||window.SL_AUTO||!EYEFX.on()||!S)return false;
    const id=actors[key==='typhoon'?3:2],year=curYear();
    const living=key==='brothers'?actors.map(a=>canonAlive(a,year)&&!WLEDGER.isDead(a,year)):[];
    return EYEFX.play('signature',{signature:'founding',id:key,jutsu:'',title:titles[key],sub:subs[key],
      mature:(age??(year-TL[id][0]))>=14,living});
  }
  const prior=signatureDraw;
  signatureDraw=function(c,W,H,o,t){
    if(o.signature!=='founding')return prior.apply(this,arguments);
    draw(c,W,H,o,t);
  };
  function draw(c,W,H,o,t){
    const {sin,cos,PI}=Math,tau=PI*2,k=o.id;
    const rnd=i=>{const f=sin(i*513.711+5.23)*13725.76;return f-Math.floor(f)};
    const clip=u=>Math.max(0,Math.min(1,u)),grow=u=>1-(1-clip(u))**3;
    const tint={volcano:'#d03915',typhoon:'#338cba',wood:'#46ac77',seal:'#b53330',brothers:'#5d4cb1'}[k];
    const scale=Math.min(W/750,H/980);
    function at(x,y,r,z,fn){c.save();c.translate(x,y);c.rotate(r);c.scale(z,z);fn();c.restore();}
    function stroke(col,w){c.strokeStyle=col;c.lineWidth=w;c.stroke();}
    function fill(col){c.fillStyle=col;c.fill();}
    function dot(x,y,r,col){c.beginPath();c.arc(x,y,r,0,tau);fill(col);}
    function glow(x,y,r,col){
      let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
      c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
    }
    function leaf(x,y,r,z,col){
      at(x,y,r,z,()=>{c.beginPath();c.moveTo(-14,0);c.bezierCurveTo(-3,-8,7,-5,16,0);c.bezierCurveTo(6,0,-1,10,-14,0);fill(col);c.lineTo(9,0);stroke('#112d3640',1);});
    }
    c.save();c.fillStyle='#050910';c.fillRect(0,0,W,H);
    c.translate(W/2,H*.47);c.scale(scale,scale);c.lineJoin=c.lineCap='round';
    const wide=W/scale/2,high=H/scale,burst=clip((t-.53)/.92);
    glow(0,-45,730,tint+'70');
    // Distant ridges, cut in layers, with suspended dust.
    for(let i=0;i<4;i++){
      c.beginPath();c.moveTo(-wide,high);
      for(let x=-wide;x<wide+18;x+=16)c.lineTo(x,135+i*60-Math.abs(x)*.28+43*sin(i*8+x*.013)+23*rnd(Math.round(x)+i));
      c.lineTo(wide+18,high);fill(['#1d243985','#171d2cc0','#101622','#080c14'][i]);
    }
    for(let i=0;i<100;i++)dot((rnd(i+119)*2-1)*wide+20*sin(i+t),rnd(i)*1050-500-t*22,1+rnd(i*2),'#f8ebd040');
    if(k==='volcano'){
      const z=o.mature?1:.73;
      at(0,195,0,z,()=>{
        glow(0,0,410,'#ff440099');
        for(let i=0;i<17;i++){
          let x=0,y=0,a=i*2.39;
          c.beginPath();c.moveTo(0,0);
          for(let j=0;j<20*grow(t*1.52-i*.022);j++){
            x+=cos(a)*25+28*(rnd(i*40+j)-.5);y+=sin(a)*10+12*(rnd(i+j*8)-.5);c.lineTo(x,y);
          }
          stroke('#601e14',11);stroke('#ff611c',5);stroke('#ffe892',1.8);
        }
        // Tapered lava jets curl into the pressure column at staggered times.
        for(let i=0;i<26;i++){
          const u=clip((t-.41-.37*rnd(i))/1.32),h=4*u*(1-u)*(260+372*rnd(i+5)),x=(rnd(i+66)-.5)*460*u;
          if(h<=0)continue;
          const s=36+40*rnd(i*5);
          c.beginPath();c.moveTo(-s,0);c.bezierCurveTo(-s*.3,-h*.35,x-26*sin(i),-h*.67,x,-h);
          c.bezierCurveTo(x+14,-h*.6,s*.5,-h*.44,s,0);fill(['#af1c10','#ff5511','#ffa91f','#fff096'][i%4]);
        }
        glow(0,-45,210,'#ffdb3bfa');
        for(let i=1;i<=180;i++){
          const u=t-.53-rnd(i)*.45;if(u<0)continue;
          const x=(rnd(i+82)-.5)*880*u,y=u*(820*u-420-1130*rnd(i*3));
          const size=(i%7===1?10:1.6)*(1+rnd(i+31));
          if(i%7!==1){dot(x,y,size,'#ffe499');continue;}
          at(x,y,i+u*5,size,()=>{c.beginPath();c.moveTo(-1,-.4);c.lineTo(-.2,-1);c.lineTo(1,-.6);c.lineTo(.65,.6);c.lineTo(-.6,.9);c.closePath();fill('#301619');stroke('#fb6925',.12);c.lineTo(.65,.6);stroke('#a7341b',.09);});
        }
      });
    }else if(k==='typhoon'){
      const rise=grow(t*1.55),rad=(o.mature?1:.72)*rise;
      glow(0,20,385,'#66d1eb75');
      // Elliptical wraps around the axis, tapering into an advancing gust.
      for(let i=0;i<64;i++){
        const f=i/63,y=240-f*520*rise,r=rad*(111+210*f*f+38*sin(f*6+2*t)+burst*130);
        const a=t*(6+4*rnd(i))+i*3.4;
        const point=j=>{let b=a+j*.12;return [cos(b)*r+60*sin(f*6+t*3),y+sin(b)*r*.25-j*1.2]};
        c.beginPath();c.moveTo(...point(0));
        for(let j=1;j<=27;j++)c.lineTo(...point(j));
        stroke(i%2?'#9aeaff52':'#56aeba55',7+rnd(i)*21);
        stroke(i%3?'#dffbffd9':'#58ffe1cc',1+rnd(i)*3);
        if(i%3===0)leaf(...point(27),a,1+rnd(i),'#6fb89b');
      }
      for(let i=0;i<7;i++){
        const u=clip((t-.08*i)/1.17),x=90+650*(u-.56)**2*5,y=-210+i*66+680*Math.max(0,u-.53);
        at(x,y-.8*x*.1,Math.PI-3.1*grow((u-.49)*2),.93,()=>{
          c.beginPath();c.moveTo(34,0);c.lineTo(-9,-7);c.lineTo(-1,0);c.lineTo(-9,7);c.closePath();fill('#b6d2e8');stroke('#071625',2);
          c.moveTo(-3,0);c.lineTo(-41,0);stroke('#17212b',5);c.beginPath();c.arc(-44,0,6,0,tau);stroke('#8da7c0',2);
        });
      }
    }else if(k==='wood'){
      glow(0,-99,378,'#68e38966');
      for(let i=0;i<13;i++){
        const x=(i-6)*55,seed=rnd(i+5),height=(425+153*seed)*grow(t*.93-.04*Math.abs(i-6));
        for(let j=0;j<22;j++){
          const u=j/22,v=(j+1)/22;
          function pt(f){return [x*(1-.52*f)+48*sin(f*6+i+t*.4)+80*f*f*cos(i),258-f*height];}
          const [a,b]=pt(u),[d,e]=pt(v);
          if(!height)continue;
          c.beginPath();c.moveTo(a,b);c.lineTo(d,e);
          stroke('#1b1d19',57-52*u);stroke('#68432a',52-48*u);stroke('#986b3c',24-21*u);
          c.beginPath();c.moveTo(a-12*(1-u),b);c.lineTo(d-12*(1-v),e);stroke('#ecc886',5-4*u);
          if(j%5===3){
            let h=grow((t-u*.8-.35)*2.5),w=(j%2?1:-1)*97*h;
            c.beginPath();c.moveTo(a,b);c.quadraticCurveTo(a+w,b-12,a+w,b-92*h);stroke('#805e30',11*(1-u)+3);
            for(let l=0;l<14;l++)leaf(a+w+57*h*sin(l*5),b-h*(90+38*cos(l*3)),l+t*.5,h*(1+rnd(l)),['#305c32','#6e9a47','#b6cb6e'][l%3]);
          }
        }
      }
    }else if(k==='seal'){
      const u=grow(t*1.35);
      glow(0,0,390,'#ed573fba');dot(0,0,249*u,'#f3d9ae');
      for(let j=0;j<6;j++){
        const a=j*tau/6+.08*sin(t*4);
        at(0,0,a,1,()=>{
          for(let i=0;i<20;i++){
            const x=150+i*27+360*(1-u),y=20*sin(i*.43+t*4)*(1-burst);
            c.beginPath();c.ellipse(x,y,19,i%2?4:11,.25*cos(i*.43+t*4),0,tau);
            stroke('#743926',9);stroke('#ffae28',6);stroke('#fff3bc',2.4);
          }
        });
      }
      at(0,0,-t*.5,u,()=>{
        for(const r of [244,234,184,179,93]){
          c.beginPath();c.arc(0,0,r,0,tau*grow(t-.12));stroke('#451a1a',r%2?4:7);
        }
        for(let j=0;j<42*grow(t-.12);j++)at(0,0,j*tau/42,1,()=>{
          c.beginPath();c.moveTo(196,-9);c.lineTo(218,-9);c.lineTo(218,7);c.lineTo(207,7);c.lineTo(207,-3);stroke('#401b17',4);
          if(j%2)c.moveTo(225,-12),c.lineTo(225,11),stroke('#401b17',3);
        });
        for(let j=0;j<4;j++)at(0,0,j*PI/2,1,()=>{
          c.beginPath();c.moveTo(96,-44);c.bezierCurveTo(169,30,162,-96,124,-79);c.quadraticCurveTo(97,-58,139,-40);c.lineTo(139,35);stroke('#471918',9);
        });
        c.beginPath();for(let i=0;i<160*grow(t-.29);i++)c.lineTo(i*.52*cos(i*.11),i*.52*sin(i*.11));stroke('#631616',12);
      });
      glow(0,0,195,'#ffb541'+Math.floor(burst*195).toString(16).padStart(2,'0'));
    }else{
      const names=['Hashirama','Tobirama','Kawarama','Itama'];
      for(let i=0;i<4;i++){
        const x=(i-1.5)*166,col=['#96e891','#6dbbff','#ff8236','#8df2f0'][i],alive=o.living[i];
        at(x,115-18*sin(t+i),0,grow(t*1.8-.2*i),()=>{
          c.beginPath();c.ellipse(0,0,69,14,0,0,tau);stroke(alive?col:'#90827a',2);
          c.fillStyle=alive?'#fff5d8':'#a39587';c.font='22px Georgia,serif';c.textAlign='center';c.fillText(names[i],0,58);
          if(!alive){leaf(0,-6,.12,2,'#9b7955');return;}
          glow(0,-87,148,col+'70');
          for(let j=0;j<15;j++){
            const h=156+93*rnd(j)+32*sin(t*6+j),w=33+j*2;
            c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-w,-65,w*sin(t*4+i),-118,50*sin(t*2+i+j*.05),-h);
            c.bezierCurveTo(34*cos(t*5+j),-121,w,-36,0,0);fill(col+'2b');stroke(col+'91',1);
          }
          glow(0,-46,71,'#ffffffcd');
        });
      }
    }
    c.fillStyle='rgba(3,5,11,'+clip(Math.max(1-t/.13,(t-1.9)/.26))+')';
    c.fillRect(-wide,-high,wide*2,high*2);c.restore();
  }
  return {play};
})();
