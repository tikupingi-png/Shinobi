/* The hand is already saved by SPIN. This strip only illustrates that hand. */
window.SPINFX=(function(){
  'use strict';
  const inks={common:'#abb2be',uncommon:'#4c9be8',rare:'#b46cf0',legendary:'#f0c45a'};
  const headings={clan:['一族','Your clan'],kin:['家族','Your parents'],inner:['宿命','What sleeps in you']};
  const eyes={clan_uchiha:'s3',clan_hyuga:'byakugan',clan_otsutsuki:'tenseigan'};
  const {min,max,sin,cos,PI}=Math, tau=2*PI;
  const clamp=x=>max(0,min(1,x)), ease=x=>1-(1-clamp(x))**3;
  const smooth=x=>clamp(x)**2*(3-2*clamp(x));
  const gold='#f0c45a',ivory='#fff0c9',night='#081322';
  const serif='Georgia,"Times New Roman",serif';
  const brush='"Yu Mincho","Hiragino Mincho ProN","Noto Serif CJK JP",serif';
  const cw=114,ch=202,pitch=124;
  let active,lastEnd=-Infinity,sequence=0;

  // Stable speckles, paper fibres and ridgelines. Never touch the game's random stream.
  function grain(i){const f=sin(i*143.71+91.43)*47237.18;return f-Math.floor(f)}
  function layer(w,h,d=1){
    const c=document.createElement('canvas');
    c.width=Math.ceil(w*d);c.height=Math.ceil(h*d);c.lang='ja';
    const g=c.getContext('2d');g.scale(d,d);return g;
  }
  function stopColors(fill,colors){
    colors.forEach((v,i)=>fill.addColorStop(i/(colors.length-1),v));
    return fill;
  }
  function wash(g,y,h,...colors){return stopColors(g.createLinearGradient(0,y,0,y+h),colors)}
  function glow(g,x,y,r,color){
    g.fillStyle=stopColors(g.createRadialGradient(x,y,0,x,y,r),[color,color.slice(0,7)+'00']);
    g.fillRect(x-r,y-r,r*2,r*2);
  }
  function dot(g,x,y,r,col){
    g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,tau);g.fill();
  }
  function line(g,xy,col,width=1,solid=false){
    g.beginPath();g.moveTo(xy[0],xy[1]);
    for(let i=2;i<xy.length;i+=2)g.lineTo(xy[i],xy[i+1]);
    if(solid){g.fillStyle=col;g.fill()}
    else {g.strokeStyle=col;g.lineWidth=width;g.stroke()}
  }
  function diamond(g,x,y,r,col){line(g,[x,y-r,x+r,y,x,y+r,x-r,y],col,0,true)}
  function lettering(g,word,x,y,size,color,face=serif,space=0,limit=999){
    g.font='bold '+size+'px '+face;g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';
    if(!space){g.fillText(word,x,y,limit);return}
    const letters=Array.from(word),widths=letters.map(s=>g.measureText(s).width);
    x-=(widths.reduce((a,b)=>a+b,0)+space*(letters.length-1))/2;
    letters.forEach((s,i)=>{g.fillText(s,x+widths[i]/2,y);x+=space+widths[i]});
  }
  function ridge(g,w,y,amp,seed,color){
    const h=[];
    for(let x=-2;x<=w+3;x+=2){
      const a=x/w;
      h.push(x,y-amp*(.3+.22*sin(8*a+seed)+.16*cos(17*a+seed*3)+
        .084*cos(39*a+seed)+.06*grain(x+seed)+.04*sin(76*a)));
    }
    line(g,[...h,w+3,y+amp+2,-2,y+amp+2],color,0,true);
  }
  // Bristled, tapered arcs. A few coarse strands escape the main stroke.
  function sweep(g,r,start,span,color,weight){
    for(let j=0;j<20;j++){
      const n=j<12?1:.36,edge=grain(j)*weight*2-weight;
      const pts=[],len=span*(.88+.12*grain(j+2));
      for(let k=0;k<=64;k++){
        const f=k/64,a=start+len*f;
        const rad=r+edge*(.23+sin(f*3))+.36*sin(f*19)+.54*grain(j*64+k);
        pts.push(rad*cos(a),rad*sin(a));
      }
      line(g,pts,color,n*weight*(j<12 ? .39 :.18));
    }
  }
  function pine(g,x,y,h,col){
    line(g,[x,y,x+.03*h,y-h],col,h*.029);
    for(let j=1;j<=16;j++){
      const f=j/20,b=y-h+f*h,w=h*(.04+f*.23)*(.58+grain(j+x)*.54);
      line(g,[x,b-h*.12,x+w,b+4*grain(j),x,b-1,x-w,b+3*grain(-j)],col,0,true);
    }
  }
  function pagoda(g,x,y,size){
    g.save();g.translate(x,y);g.scale(size,size);
    const col='#101b2b';
    line(g,[0,-130,0,-74],col,1.3);
    for(let i=0;i<6;i++)dot(g,0,-111+i*3,1+i*.36,col);
    for(let i=0;i<4;i++){
      const a=-75+i*22,w=27+i*5;
      g.fillStyle=col;g.fillRect(-w*.54,a-3,1.08*w,24);
      g.beginPath();g.moveTo(-w,a-3);g.quadraticCurveTo(-w*.72,a+2,0,a-17);
      g.quadraticCurveTo(w*.72,a+2,w,a-3);g.lineTo(w-7,a+4);g.lineTo(7-w,a+4);g.fill();
      for(let j=-2;j<3;j++){g.fillStyle=j%2?'#eeb879':'#a4784b';g.fillRect(j*5-1,a+6,2,4)}
    }
    g.restore();
  }
  // A single painted night plate. All the tiny details stay off the frame path.
  function nightPlate(w,h,d){
    const g=layer(w,h,d);
    g.fillStyle=wash(g,0,h,'#030815','#132337','#263b54','#47617a','#152437','#050912');
    g.fillRect(0,0,w,h);
    const mx=w*.156,my=h*.145,r=min(w,h)*.081;
    glow(g,mx,my,r*3.1,'#e7cb8242');
    dot(g,mx,my,r,'#ebd3a4');
    for(let i=1;i<=360;i++){
      const a=grain(i)*tau,b=grain(2*i)*r*.9;
      dot(g,mx+cos(a)*b,my+sin(a)*b,r*.11*grain(4*i),'#a066281a');
    }
    for(let i=1;i<=180;i++){
      const x=w*grain(3*i),y=h*.44*grain(i+17);
      dot(g,x,y,.21+grain(i)**5*.76,'#ffe9b695');
    }
    for(let j=0;j<21;j++){
      const x=grain(j)*w,y=(j%3===0 ? .17 :.31+.025*(j%12))*h+grain(j+7)*14;
      for(let i=0;i<7;i++){
        const l=w*(.12+grain(j*7+i)*.44);
        line(g,[x-l,y+i*1.6,x,y-1+i,x+l*.4,y+i*1.2],i%3?'#29395180':'#859ab341',1+grain(i)*3);
      }
    }
    ridge(g,w,h*.648,130,6,'#283f59');ridge(g,w,h*.677,95,13,'#192e46');
    g.fillStyle=wash(g,h*.652,h*.36,'#576479','#28374b','#08111e','#040713');
    g.fillRect(0,h*.652,w,h*.36);
    for(let i=0;i<310;i++){
      const a=grain(i),x=grain(i+1)*w,y=h*(.653+a*.26);
      line(g,[x,y,x+grain(i*4)*41,y],Math.abs(x-mx)<24+48*a?'#e4be7c49':'#0a1d3466',grain(i)*1.48);
    }
    pagoda(g,w*.86,h*.698,min(1,w/505));
    for(let side=0;side<2;side++){
      g.save();if(side){g.translate(w,0);g.scale(-1,1)}
      for(let i=0;i<55;i++){
        const x=grain(4*i)*w*.45,y=h*(.69+x/w*.19+.016*sin(x*.047));
        pine(g,x,y,12+grain(i)*h*(.125-x/w*.238),'#101d30');
      }
      line(g,[-2,h*.67,w*.29,h*.718,w*.53,h*.778,-2,h*.746],'#101d30',0,true);
      for(let i=0;i<26;i++){
        const x=grain(i+side)*w*.32;
        pine(g,x,h*.93,14+h*(.12+grain(i+9)*.26)*(.88-2.22*x/w),'#080f1c');
      }
      g.restore();
    }
    g.fillStyle=wash(g,h*.77,h*.23,'#060d1800','#060d18ec','#030713');
    g.fillRect(0,h*.77,w,h*.23);
    return g.canvas;
  }
  function crest(item){
    const g=layer(82,90,3);
    const word=item.kanji||item.name.slice(0,1);
    // Keep family emblems (some are multi-codepoint pictographs) in a single stamp.
    if(!/^[ぁ-鿿]{2,}$/.test(word))lettering(g,word,41,46,53,night,brush,0,66);
    else {
      const n=word.length,step=78/n;
      for(let i=0;i<n;i++)lettering(g,word[i],41,8+step*(i+.48),min(36,step),night,brush);
    }
    g.globalCompositeOperation='source-in';g.fillStyle='#111423';g.fillRect(0,0,82,90);
    return g.canvas;
  }
  function card(item,d,blank=false){
    const g=layer(cw,ch,d),color=inks[item.tier],hue=item.tier==='common'?'#d8dcdf':color;
    const seed=Array.from(item.id).reduce((a,c)=>a+c.charCodeAt(0),0);
    g.fillStyle=night;g.fillRect(0,0,cw,ch);
    g.fillStyle=wash(g,3,155,'#efd4ab','#fff3d4','#eedbb4',hue);
    g.fillRect(3,3,cw-6,ch-6);
    g.fillStyle=color+'3f';g.fillRect(3,3,cw-6,124);
    for(let i=0;i<560;i++){
      const x=4+grain(i+seed)*105,y=3+grain(i*4)*145;
      line(g,[x,y,x+.5+grain(i)*4,y+grain(i)-.6],i%3?'#5c40231e':'#fffee445',.55);
    }
    for(let row=0;row<5;row++)for(let col=-1;col<7;col++){
      for(let r=3;r<=10;r+=3){
        g.strokeStyle='#4b392928';g.lineWidth=.5;g.beginPath();
        g.arc(col*18+row%2*9,8+row*6,r,PI,tau);g.stroke();
      }
    }
    g.save();g.translate(57,75);g.rotate(-.07);
    dot(g,0,0,41,'#fff5d5cb');
    sweep(g,39,-1.34,6.52,color,3.8);
    sweep(g,44,-2.62,3.93,'#4435269b',.86);
    g.restore();
    for(let i=0;i<27;i++){
      const a=i*2.39,r=40+grain(i)*10;
      dot(g,57+cos(a)*r,75+sin(a)*r,grain(i)*1.24,color);
    }
    if(!blank)g.drawImage(crest(item),16,29,82,90);
    // Small vermilion publisher's seal on the paper.
    g.fillStyle='#9e342b';g.fillRect(87,94,10,14);
    lettering(g,'忍',92,101,8,'#fff2c7',brush);
    ridge(g,cw,137,29,seed,color+'99');
    ridge(g,cw,146,34,seed+7,'#253347b0');
    ridge(g,cw,153,29,seed+9,'#0d1627');
    g.fillStyle=wash(g,136,68,'#0d162700','#0b1425','#060b17');
    g.fillRect(0,136,cw,66);
    g.strokeStyle=wash(g,0,ch,color,'#fff0c4',color);g.lineWidth=2.2;
    g.strokeRect(1.3,1.3,cw-2.6,ch-2.6);
    g.lineWidth=.55;g.strokeRect(4.5,4.5,cw-9,ch-9);
    for(const x of [6,108])for(const y of [6,196]){
      const a=x===6?1:-1,b=y===6?1:-1;
      line(g,[x,y+12*b,x+4*a,y+12*b,x+4*a,y+4*b,x+12*a,y+4*b,x+12*a,y],color,1);
      diamond(g,x,y,2,ivory);
    }
    // Typeset the real name. Break a long pair of parents at the conjunction.
    const name=item.name;
    const parts=name.length>12?name.split(' '):[];
    if(parts.length>1){
      let j=1;
      while(j<parts.length-1&&parts.slice(0,j).join(' ').length<name.length*.37)j++;
      lettering(g,parts.slice(0,j).join(' '),57,150,13.4,ivory,serif,0,94);
      lettering(g,parts.slice(j).join(' '),57,164,13.4,ivory,serif,0,94);
    }else lettering(g,name,57,157,17,ivory,serif,0,98);
    line(g,[23,175,91,175],color+'96',.6);diamond(g,57,175,2,hue);
    lettering(g,item.tier.toUpperCase(),57,185,8.5,hue,serif,1.1);
    return g.canvas;
  }

  // The result always occupies the same stop. Vary only the surrounding illustrations.
  function strip(o,count,serial){
    let pool=o.items.filter(x=>x.id!==o.result.id);
    if(!pool.length)pool=[o.result];
    const slots=[],offset=serial*7+o.result.id.length;
    for(let i=0;i<count+12;i++)slots[i]=pool[(i+offset)%pool.length];
    const end=count+5;
    slots[end]=o.result;
    const special=pool.filter(x=>x.tier==='rare'||x.tier==='legendary');
    if(special.length&&serial%3===1){
      const near=special[serial%special.length],index=end+(serial%2?-1:1);
      if(slots[2*index-end].id!==near.id)slots[index]=near;
    }
    return slots;
  }
  function timing(tier,short){
    const land=short ? .83 :{common:3,uncommon:2.86,rare:2.67,legendary:2.94}[tier];
    const length=short?1.2:land+({common:.4,uncommon:.6,rare:.79,legendary:1.93}[tier]);
    const count=short?7:19,power=short?2.16:2.68;
    const ticks=[];
    for(let i=1;i<count;i++)ticks.push(land*(1-(1-i/count)**(1/power)));
    return {land,length,count,power,ticks,split:tier==='legendary'?land+(short ? .045 :.5):0};
  }
  function marker(g,y,side,alpha){
    g.save();g.translate(0,y);g.scale(1,side);g.globalAlpha*=alpha;
    for(const sign of [-1,1]){
      g.save();g.scale(sign,1);
      line(g,[8,-11,48,-11,95,-10,145,-11],gold+'ad',.8);
      diamond(g,35,-11,2.1,ivory);
      g.restore();
    }
    line(g,[-9,-16,0,-24,9,-16,0,4],night,0,true);
    line(g,[-9,-16,0,-24,9,-16,0,4,-9,-16],gold,1.3);
    diamond(g,0,-14,4.3,gold);g.restore();
  }

  // Gold joins run through the paper. Release the two torn pieces from the centre.
  const tear=[4,0,-7,26,4,43,-5,62,7,78,-7,104,4,128,-3,142,7,151,-4,177,1,202];
  function splitPaper(g,paper,t){
    const open=ease((t-.085)/.32);
    g.save();g.translate(0,-ch/2);
    for(const side of [-1,1]){
      g.save();g.translate(side*137*open,52*open);g.rotate(side*.36*open);g.globalAlpha*=1-open;
      g.beginPath();g.moveTo(side*60,-2);
      for(let i=0;i<tear.length;i+=2)g.lineTo(tear[i],tear[i+1]);
      g.lineTo(side*60,ch+2);g.clip();
      g.drawImage(paper,-57,0,cw,ch);
      if(t>=0){
        g.shadowColor=gold;g.shadowBlur=9;
        const n=2+2*Math.floor(clamp(t/.1)*10);
        line(g,tear.slice(0,n),'#ffd23f',5);
        line(g,tear.slice(0,n),'#fffddc',1.8);
        if(n>8)line(g,[7,78,side*14,71,side*18,74,side*48,50],'#ffe27c',1.3);
        if(n>12)line(g,[4,128,side*19,118,side*50,130],'#ffeaaa',1.1);
      }
      g.restore();
    }
    g.restore();
  }

  // The only legendary family today. Tuples are x, y and brush pressure.
  // Lift the tip between strokes. Use the actual supplied glyph for all other signs.
  const calligraphy=[
    [[29,16,1.3],[49,15,1.1],[52,14.4,2.4]],
    [[41,8,4],[40.6,17,3.8],[39,22,3.5],[35,27,2.1],[28,31,.1]],
    [[41,16,1],[44,23,2.4],[49,28,4],[54,29,.1]],
    [[34,34,3],[32,38,2],[28,41,.1]],[[33,36,1.2],[40,36,1.8]],[[35,37,1],[37,40,2]],
    [[44,34,3],[42,38,2],[39,41,.2]],[[44,36,1],[53,35,1.9]],[[46,36,1],[49,40,2]],
    [[32,42,3],[32,57,2.8]],[[32,42,1.4],[50,41,1.3],[50,55,3.5],[49,57,2.2],[45,55,.1]],
    [[35,45,1.1],[46,44.7,1.4]],[[37,48,2.4],[37,54,2.5]],
    [[37,48,1.2],[44,47.6,1.4],[44,53,2.9]],[[37,52,1.4],[44,52,1]],
    [[29,67,1.3],[47,66.4,1.1],[52,65.6,2.3]],
    [[41,60,3.9],[40.6,75,3.6],[40.8,84,2],[40.6,86,.2]],
    [[40,67,3],[37,73,3.7],[33,77,2.2],[27,81,.1]],
    [[41,66,.9],[44,72,2.6],[49,77,4.1],[54,79,.1]]
  ];
  function writeFamily(g,t){
    const duration=calligraphy.reduce((v,s)=>v+s.length,0);
    let time=t*duration;
    for(const stroke of calligraphy){
      const progress=clamp(time/stroke.length)*(stroke.length-1);
      const left=[],right=[];
      for(let j=1;j<=Math.ceil(progress);j++){
        const [x,y,a]=stroke[j-1],[u,v,b]=stroke[j];
        const f=clamp(progress-j+1),dx=u-x,dy=v-y,len=Math.hypot(dx,dy);
        for(const k of [0,f]){
          const r=(a+(b-a)*k)/2;
          const px=x+k*dx,py=y+k*dy;
          left.push(px-r*dy/len,py+r*dx/len);
          right.unshift(px+r*dy/len,py-r*dx/len);
          if(k===f&&j>=progress&&time<stroke.length)dot(g,px,py,r+.23,'#32211d');
        }
      }
      if(left.length)line(g,left.concat(right),'#121421',0,true);
      time-=stroke.length;
      if(time<=0)break;
    }
  }

  function paintSign(g,sign,t){
    // Wipe through the actual given glyphs in uneven passes of a wet brush.
    if(sign.word==='大筒木'){
      g.save();g.translate(-41,-74);writeFamily(g,t);g.restore();return;
    }
    const letters=/^[ぁ-鿿]+$/.test(sign.word)?sign.word.length:1;
    g.save();g.translate(-41,-72);g.beginPath();
    for(let i=0;i<letters;i++){
      const y=90*i/letters,h=90/letters;
      const x=clamp(t*letters-i)*114-15;
      g.moveTo(-1,y);g.lineTo(x-7,y);
      for(let j=0;j<=16;j++)g.lineTo(x+grain(j)*9-j*.68,y+j*h/16);
      g.lineTo(-1,y+h);
    }
    g.clip();g.drawImage(sign.image,0,0,82,90);g.restore();
  }

  function burst(g,t,color,legend,extent){
    const p=ease(t/.45),fade=1-clamp(t/1.26);
    g.save();g.globalAlpha*=fade;
    glow(g,0,0,extent*.87,color+'cb');
    for(let i=0;i<52;i++){
      const a=i*2.399,r=extent*(.48+grain(i)*.56)*p,w=.009+grain(i+24)**4*.09;
      line(g,[0,0,cos(a)*r,sin(a)*r,cos(a+w)*r*.79,sin(a+w)*r*.79],i%2?color+'45':'#fff9dc29',0,true);
    }
    if(legend){
      g.save();g.rotate(1.4*p);
      sweep(g,103+55*p,-.38,6.8*p,gold+'c9',5);
      g.restore();
    }
    for(let i=0;i<88;i++){
      const a=i*2.39,r=(72+grain(i)*extent)*ease(t/(.42+grain(i)*.83));
      const x=r*cos(a),y=r*sin(a)+t*t*62;
      diamond(g,x,y,(i%7===1?3.4:1.9)*(.39+grain(i)),i%3?color:ivory);
    }
    g.restore();
  }
  function scene(canvas,o,clock,short,serial){
    const g=canvas.getContext('2d',{alpha:true}),list=strip(o,clock.count,serial);
    const tier=o.result.tier,color=inks[tier],legend=tier==='legendary';
    const end=clock.count+5,cache=new Map(),head=headings[o.kind];
    const eye=o.kind==='clan'&&eyes[o.result.id];
    const gaze=eye&&typeof EYEFX!=='undefined'&&EYEFX.on()?layer(960,560):null;
    let W,H,scale,sky,award,open,sign,quality=1;
    function size(){
      const w=canvas.clientWidth||innerWidth,h=canvas.clientHeight||innerHeight;
      const ratio=min(2,window.devicePixelRatio||1,Math.sqrt(1400000*quality/(w*h)));
      canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
      scale=min(canvas.width/390,canvas.height/666,ratio*1.41);
      W=canvas.width/scale;H=canvas.height/scale;
      sky=nightPlate(W,H,min(scale,1.65));
    }
    function sprite(i){
      if(i===end)return award;
      const item=list[i];
      if(!cache.has(item))cache.set(item,card(item,1.7));
      return cache.get(item);
    }
    size();
    award=card(o.result,min(3,scale*1.5));
    if(legend){
      open=card(o.result,min(3,scale*1.5),true);
      sign={word:o.result.kanji,image:crest(o.result)};
    }
    function backdrop(t,impact){
      const lock=legend&&impact<0&&t>=clock.land?clock.land:t;
      g.drawImage(sky,-W/2,-H/2,W,H);
      // A few long strands pick up moonlight below the cards.
      for(let j=0;j<8;j++){
        g.beginPath();g.moveTo(-W/2,H*.195+j*4);
        g.bezierCurveTo(-W*.2,H*.31+17*sin(lock*1.8+j*.14),W*.27,H*.11+j*5,W/2,H*.225-j*2);
        g.strokeStyle=j%3?'#ffd79044':'#e5bf7280';g.lineWidth=j===3?1.23:.55;g.stroke();
      }
      for(let i=0;i<46;i++){
        const y=H/2-((grain(i)*H+lock*(12+grain(i+8)*24))%H);
        diamond(g,(grain(i+5)-.5)*W+8*cos(i+lock*2),y,.7+grain(i+7),i%4?'#f8ce7e88':'#fff1c8');
      }
      const top=-min(H*.307,273);
      for(const s of [-1,1]){
        line(g,[34*s,top,82*s,top],gold+'bf',.86);
        diamond(g,s*34,top,2.4,gold);
      }
      lettering(g,head[0],0,top,15,gold,brush,6);
      g.shadowColor=night;g.shadowBlur=6;
      lettering(g,head[1],0,top+36,29,ivory,serif,0,W-50);
      g.shadowBlur=0;
      lettering(g,'Tap to skip',0,min(H*.404,H/2-45),14,'#e1d5bc');
    }
    function draw(t){
      const age=t-clock.land;
      const progress=clamp(t/clock.land);
      const travel=clock.count*(1-progress)**clock.power;
      const at=end-travel;
      const impact=legend?t-clock.split:age-(tier==='rare'?(short ? .05 :.115):0);
      const dt=impact*(short?3.5:1);
      const shake=legend&&dt>.07?6*Math.exp(-8*(dt-.07)):0;
      const grow=ease((legend?dt-.075:dt)/.28);
      const fall=ease((legend?dt-.07:dt)/.35);
      const lift=ease(t/(short ? .07 :.18));
      const W2=W/2,H2=H/2;
      g.setTransform(scale,0,0,scale,canvas.width/2,canvas.height/2);
      g.clearRect(-W2-1,-H2-1,W+2,H+2);
      g.save();
      g.globalAlpha=clamp(t/.11)*smooth((clock.length-t)/.088);
      backdrop(t,impact);
      g.translate(shake*sin(dt*154),shake*cos(dt*97));
      if(tier==='rare'&&age>=0&&impact<0){
        g.fillStyle='#02020b';g.fillRect(-W2,-H2,W,H);
        g.restore();return;
      }
      if(dt>0){
        if(tier==='common'){
          glow(g,0,0,244,'#fff6dfdd');
        }else if(tier==='uncommon'){
          const r=80+ease(dt/.43)*118;
          glow(g,0,0,r+70,color+'9b');
          g.save();g.rotate(dt*2);sweep(g,r,-1,6.83,color,4);
          sweep(g,r+8,1,6.85,'#e7fcff99',1);g.restore();
        }else burst(g,dt,color,legend,min(W*.85,H*.53));
        if(gaze&&(!legend||dt>.15)){
          const phase=legend?dt-.15:dt;
          EYEFX.draw(gaze,960,560,{eye},.46+min(1.7,phase*3));
          const width=min(646,W*1.08);
          g.save();g.globalAlpha*=smooth(phase/.14);
          g.fillStyle=wash(g,-156,224,'#03071400','#030714bd','#030714e9','#030714bd','#03071400');
          g.fillRect(-W2,-156,W,224);
          g.globalCompositeOperation='screen';
          g.drawImage(gaze.canvas,-width/2,-width*280/960-44,width,width*560/960);g.restore();
        }
      }
      const visible=Math.ceil(W2/pitch)+1;
      const trail=clamp((clock.count*clock.power/clock.land*(1-progress)**(clock.power-1)-3)/10);
      g.save();g.scale(1,.26+.74*lift);
      const distance=ch/2+12;
      g.save();g.globalAlpha*=1-fall;
      for(const s of [-1,1])line(g,[-W2,s*distance,W2,s*distance],'#e9c27a6e',.85);
      g.restore();
      for(let i=max(0,Math.floor(at)-visible);fall<1&&i<=min(list.length-1,Math.ceil(at)+visible);i++){
        const delta=i-at,x=delta*pitch;
        if(Math.abs(x)>W2+cw||i===end&&age>=0)continue;
        const focus=1-clamp(Math.abs(delta)),zoom=.917+.083*focus;
        g.save();
        g.translate(x,fall*(197+grain(i)*91)+4*(1-focus));
        g.rotate(fall*(x>0 ? .46 :-.46));g.scale(zoom,zoom);
        g.globalAlpha*=(1-fall)*(.78+.22*focus);
        const pic=sprite(i);
        g.drawImage(pic,-cw/2,-ch/2,cw,ch);
        if(trail>.02){
          g.globalAlpha*=trail*.26;
          for(const k of [1,-1,2,-2])g.drawImage(pic,trail*k*6-cw/2,-ch/2,cw,ch);
        }
        g.restore();
      }
      const fade=stopColors(g.createLinearGradient(-W2,0,W2,0),['#040a16c6','#050c1800','#050c1800','#050c1800','#040a16c6']);
      g.save();g.globalAlpha*=1-fall;g.fillStyle=fade;g.fillRect(-W2,-distance,W,distance*2);g.restore();
      marker(g,-distance,1,1-fall);marker(g,distance,-1,1-fall);
      if(age>=0){
        const zoom=1+.51*grow+.044*sin(grow*PI);
        g.scale(zoom,zoom);
        if(legend&&dt>=0){
          g.drawImage(open,-cw/2,-ch/2,cw,ch);
          paintSign(g,sign,clamp((dt-.18)/(short ? .54 : .81)));
          if(dt<.41)splitPaper(g,award,dt);
        }else g.drawImage(award,-cw/2,-ch/2,cw,ch);
      }
      g.restore();
      if(age>=0&&!canvas.dataset.landed)canvas.dataset.landed=o.result.id;
      if(dt>=0&&dt<.19){
        g.fillStyle=tier==='common'?ivory:color;
        g.globalAlpha*=(1-dt/.19)**2*(tier==='common' ? .38 :.23);
        g.fillRect(-W2,-H2,W,H);
      }
      g.restore();
    }
    return {draw,size,reduce(){if(quality===1&&canvas.width*canvas.height>865000){quality=.56;size()}}};
  }

  function play(o){
    if(active)active();
    const pressed=performance.now(),short=pressed-lastEnd<1500;
    let finished=false,raf,timer,film,sound,box,observer;
    const cleanup=[];
    function listen(el,name,fn,opts){
      el.addEventListener(name,fn,opts);
      cleanup.push(()=>el.removeEventListener(name,fn,opts));
    }
    function finish(){
      if(finished)return;
      finished=true;active=null;lastEnd=performance.now();
      cancelAnimationFrame(raf);clearTimeout(timer);
      observer?.disconnect();
      cleanup.forEach(f=>f());
      try{sound?.stop()}catch(_){}
      if(box?.open)box.close?.();
      box?.remove();
      film=sound=observer=box=null;
      o.done();
    }
    function skip(e){e.preventDefault();e.stopPropagation();finish()}
    function resize(){try{film.size()}catch(_){finish()}}
    try{
      active=finish;
      if(!o.host.isConnected||document.hidden||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
        finish();return;
      }
      const clock=timing(o.result.tier,short);
      const cv=document.createElement('canvas'),page=o.host.closest('#create');
      box=document.createElement('dialog');box.id='shindai-spin';
      box.setAttribute('aria-label',headings[o.kind][1]+'. Tap to skip');
      box.style.cssText='position:fixed;inset:0;max-height:none;max-width:none;width:100%;height:100%;height:100dvh;margin:0;padding:0;border:0;background:transparent;overflow:hidden;touch-action:none;overscroll-behavior:none;cursor:pointer;z-index:2147483647';
      cv.style.cssText='width:100%;height:100%;display:block';cv.lang='ja';
      box.appendChild(cv);document.body.appendChild(box);
      if(box.showModal)box.showModal();else box.setAttribute('open','');
      // Keep any pre-existing inline scroll settings intact, including per-axis rules.
      const lock=document.createElement('style');
      lock.textContent='html,body{overflow:hidden!important;overscroll-behavior:none!important}';
      box.appendChild(lock);
      listen(box,'click',skip);listen(box,'cancel',skip);
      listen(box,'close',finish);listen(window,'pagehide',finish);
      listen(document,'visibilitychange',()=>{if(document.hidden)finish()});
      listen(window,'resize',resize);
      listen(cv,'contextlost',finish);
      listen(box,'keydown',e=>{if(['Escape','Enter',' '].includes(e.key))skip(e)});
      observer=new MutationObserver(()=>{
        if(!finished&&(!o.host.isConnected||!box.isConnected||!cv.isConnected||page?.hidden||page?.style.display==='none'))finish();
      });
      observer.observe(document.body,{subtree:true,childList:true});
      if(page)observer.observe(page,{attributes:true,attributeFilter:['hidden','style']});
      const details={kind:'spin',intro:0,length:clock.length,meta:clock};
      sound=CineSound.prepare(details);
      film=scene(cv,o,clock,short,++sequence);
      let start,previous,slow=0;
      function frame(now){
        if(finished)return;
        try{
          if(start===undefined){start=now;previous=now;sound?.start()}
          if(now-previous>30&&++slow===4)film.reduce();
          previous=now;
          const t=(now-start)/1000;
          if(t>=clock.length||!o.host.isConnected)return finish();
          film.draw(t);
          raf=requestAnimationFrame(frame);
        }catch(_){finish()}
      }
      // If rAF stalls, still give the form back within the promised time.
      const budget=short?1200:o.result.tier==='legendary'?5000:3500;
      timer=setTimeout(finish,min(clock.length*1000+25,budget-(performance.now()-pressed)));
      raf=requestAnimationFrame(frame);
    }catch(_){finish()}
  }
  return {play};
})();
