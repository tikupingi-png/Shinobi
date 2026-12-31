/* Eye animations, drawn live on a canvas: two eyes open in the dark, light up, the pattern appears and turns.
   EYEFX.play(eye, {title, sub, jutsu}) puts one on the screen (a tap ends it). eye: s0-s3 (Sharingan, tomoe), a Mangekyō set, SET+ems, byakugan, tenseigan, rinnegan, rinne, ketsuryugan.
   jutsu: flames, moon, giant (short version for fights, over the pictures in eyefx/) or '' for the eyes alone. The pictures fit the eyes: 1 unit of theirs is .515 of ours. Off in the menu, for people who want less motion, and in automatic lives. */
/* Each Susanoo stage uses the game's eye animation queue and motion preferences. */
var SUS_STAGE_NAMES=['Ribcage','Skeletal','Humanoid','Armored','Perfect'];
function msEyePair(eye){
  var mk=S&&S.mk;
  if(!mk||!MKU_SETS[eye.replace('+ems','')])return null;
  return ['R','L'].map(function(side){
    var id=mk[side]&&mkuResolveSet(mk[side].set);
    return id?id+(eye.indexOf('+ems')>=0?'+ems':''):eye;
  });
}
function showSusStage(stage){
  stage=Math.max(1,Math.min(5,Math.round(stage)||1));
  var eye=(mkuResolveSet(S.mk.set)||mkuActiveSet()||'sasuke')+(mkuEMS()?'+ems':'');
  return EYEFX.play(eye,{eyePair:msEyePair(eye),title:'Susanoo',sub:SUS_STAGE_NAMES[stage-1],stage:stage,jutsu:'giant'});
}
/* All geometry uses the same coordinates as the existing eye artwork. */
var msHues={itachi:6,sasuke:272,obito:207,shisui:128,madara:222,izuna:345,naori:183,naka:41,fugaku:24,kagami:163,tajima:307,hollow:352,floating:248,lastlove:328,ancestors:18};
function msHue(eye){return msHues[String(eye).split('+')[0]]||272;}
// Hue shift the original sprite once per set. Keep its lightness and shading.
var susTintCache;

var castImages={};
function castImage(key){
 if(typeof Image==='undefined')return null;
 if(!castImages[key]){
  var im=castImages[key]=new Image();
  im.src='eyefx/'+key+'.webp';
 }
 return castImages[key].naturalWidth?castImages[key]:null;
}
function guardianKey(stage){return ({1:'guardian0',2:'guardian1',4:'guardian2'})[stage];}
function guardianCast(c,im,t,hue,stage){
 var p=Math.min(1,Math.max(0,(t-.39)/.56)),k=1-Math.pow(1-p,3);
 if(!p)return;
 c.save();c.translate(455,252+170*(1-k));
 var r=(.66+.34*k)*(1+.018*Math.sin(t*7));
 c.scale(r,r);
 var light='hsla('+hue+',100%,55%,';
 var g=c.createRadialGradient(0,0,20,0,0,590);
 g.addColorStop(0,light+'.46)');g.addColorStop(1,light+'0)');
 c.globalAlpha=k;c.fillStyle=g;c.fillRect(-600,-600,1200,1200);
 c.globalCompositeOperation='lighter';
 for(var i=0;i<58;i++){
  var u=(i*.618+t*(.4+i%7*.06))%1,x=Math.sin(i*31)*409,y=495-930*u,d=45*Math.sin(i+t*6);
  c.fillStyle=light+(.21*Math.sin(Math.PI*u))+')';
  c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+d-53,y-54,x-d,y-125,x+d,y-246);
  c.bezierCurveTo(x-d+25,y-108,x+d+40,y-35,x,y);c.fill();
 }
 c.globalCompositeOperation='source-over';
 var sprite=susArt(im,hue,true);
 c.globalAlpha=k*(stage===1?.83:.97);
 c.drawImage(sprite,-440,-440,880,880);
 c.globalCompositeOperation='source-atop';
 var sweep=c.createLinearGradient(0,510-1250*p,0,697-1250*p);
 sweep.addColorStop(0,'transparent');sweep.addColorStop(.5,'rgba(255,244,221,.34)');sweep.addColorStop(1,'transparent');
 c.fillStyle=sweep;c.fillRect(-450,-450,900,900);
 c.restore();
}
function susArt(image,hue,red){
 if(!image.complete||!image.naturalWidth||(!red&&hue===272))return image;
 if(susTintCache&&susTintCache.image===image&&susTintCache.hue===hue)return susTintCache.canvas;
 var canvas=document.createElement('canvas');canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;
 var x=canvas.getContext('2d');x.drawImage(image,0,0);
 try{
  var pic=x.getImageData(0,0,canvas.width,canvas.height),d=pic.data;
  var tint=[0,8,4].map(function(k){k=(k+hue/30)%12;return (1-Math.max(-1,Math.min(k-3,9-k,1)))/2;});
  for(var i=0;i<d.length;i+=4){
   var lo=Math.min(d[i],d[i+1],d[i+2]),hi=Math.max(d[i],d[i+1],d[i+2]);
   if(red?d[i+1]>d[i+2]+32:d[i]>d[i+2]*1.3)continue;
   for(var j=0;j<3;j++)d[i+j]=lo+(hi-lo)*tint[j];
  }
  x.putImageData(pic,0,0);susTintCache={image:image,hue:hue,canvas:canvas};return canvas;
 }catch(_){return image;}
}
function susanooForm(c,stage,t,p,hue){
 if(stage===4)return;
 var fx=msBrush(c,hue,t,p),sin=Math.sin;
 c.save();c.translate(455,236);
 for(var side of [-1,1]){
  c.save();c.scale(side,1);
  if(stage<4){
   for(let j=0;j<6;j++){
    let reveal=fx.ease((t-j*.055-.08)*2.6);
    if(!reveal)continue;
    fx.ribbon(u=>{
     let v=u*reveal, a=v*2.46-.88;
     return [(356-j*8)*Math.cos(a)+14+j*j*2,120+j*54+Math.sin(a)*(76-j*4)+13*sin(a*2+t*2)+v*v*(94-j*8)+23*sin(v*5+j*.12)];
    },47-j*3,.54*reveal);
   }
   if(stage>=2){
    fx.ribbon(u=>[12+394*u,-60-63*sin(u*3.8)+94*u*u],46,.42);
    fx.ribbon(u=>[19+115*u,-151-44*u+10*sin(3.14*u)],13,.8);
    fx.ribbon(u=>[164-73*u+26*sin(5*u),-180+112*u],14,.49);
   }
   if(stage===3){
    for(let i=0;i<5;i++){
     fx.ribbon(u=>[40+u*394+35*sin(u*6+i*.14),-113-105*sin(4*u)+u*u*380+i*10],37,.16);
     fx.ribbon(u=>[51+338*u,312+9*i-168*u+59*sin(5*u)],29,.14);
    }
   }
  }
  for(let i=0;i<(stage===5?18:7);i++){
   let f=(t*.52+i*.618)%1,xx=240+156*Math.sin(13*i)**2;
   fx.ribbon(u=>[xx+38*sin(6*u+i+t*4)+48*u*sin(11*u+i-t*6),493-(f+u*.36)*(stage===5?1080:820)],23+13*sin(i),.28*sin(f*Math.PI));
  }
  if(stage===5)for(let i=0;i<6;i++)fx.ribbon(u=>[190+u*(300-21*i)+43*sin(6*u+t*3+i*.51)+u*30*sin(16*u-t*4),-7-u*505+i*20+68*sin(u*4)],24,.36);
  c.restore();
 }
 c.restore();
}

var EYEFX=(function(){
  var KG={kg_byakugan:'byakugan',kg_tenseigan:'tenseigan',kg_rinnegan:'rinnegan',kg_rinne_sharingan:'rinne',kg_ketsuryugan:'ketsuryugan'},
    LOOK={byakugan:['#f4f2fb','#d9d3ee','#cfc6f2'],tenseigan:['#fbfeff','#62c8ee','#6fdcff'],rinnegan:['#b7a4da','#b7a4da','#b28cff'],rinne:['#d3261a','#d3261a','#ff2a18'],ketsuryugan:['#2c0407','#c8101c','#ff1a28']},
    JUTSU={amaterasu:'flames',kagutsuchi:'flames',tsukuyomi:'moon',susanoo:'giant'},
    KEY='shindaiEyeFx',Q=[],cur=null,IMG={},ART={flames:[490,1125],giant:[490,1125],moon:[400,370]};
  function clip(x){return x<0?0:x>1?1:x;}
  function ease(x){x=clip(x);return x*x*(3-2*x);}
  function bez(p,u){var v=1-u,a=v*v*v,b=3*v*v*u,c=3*v*u*u,d=u*u*u;return [a*p[0]+b*p[2]+c*p[4]+d*p[6],a*p[1]+b*p[3]+c*p[5]+d*p[7]];}
  function line(ps){var o=[];ps.forEach(function(p,k){for(var i=k?1:0;i<=14;i++)o.push(bez(p,i/14));});return o;}
  var TOP=line([[25,187,85,186,150,184,196,196],[196,196,245,212,285,250,313,296]]),LOW=line([[25,187,38,250,78,312,140,314],[140,314,195,315,255,308,313,296]]),IX=157,IY=252,IR=63;
  /* the opening of the eye: k = 0 shut, 1 open */
  function lids(c,k){c.beginPath();TOP.forEach(function(p,i){var q=LOW[i],x=q[0]+(p[0]-q[0])*k,y=q[1]+(p[1]-q[1])*k;if(i)c.lineTo(x,y);else c.moveTo(x,y);});for(var i=LOW.length-1;i>=0;i--)c.lineTo(LOW[i][0],LOW[i][1]);c.closePath();}
  function disc(c,x,y,r,f){c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=f;c.fill();}
  function ring(c,r,w,col){c.beginPath();c.arc(0,0,r,0,7);c.lineWidth=w;c.strokeStyle=col;c.stroke();}
  function tomoe(c,r,n,R0,z){for(var i=0;i<n;i++){c.save();c.rotate(i*Math.PI*2/n-Math.PI/2);c.translate(R0,0);disc(c,0,0,z,'#0a0000');c.beginPath();c.moveTo(z,0);c.quadraticCurveTo(z*1.15,z*1.9,-z*.9,z*2.15);c.quadraticCurveTo(z*.1,z*1.2,-z*.35,z*.6);c.fillStyle='#0a0000';c.fill();c.restore();}}
  function art(f){if(!IMG['/'+f]){var im=IMG['/'+f]=new Image();im.src='eyefx/'+f+'.webp';}return IMG['/'+f];}
  function picture(id){var ems=/\+ems$/.test(id),src=mkuImgFor(id.replace('+ems',''),ems);if(!IMG[src]){var im=IMG[src]=new Image();im.src=src;}return IMG[src];} // by picture: another life has other eyes
  function layered(id){var b=id.replace('+ems','');return b!==id&&!!(MKU_SETS[b]?.own||mkuMerged(b));}
  function preloadEye(id){
    if(layered(id))picture(id.slice(0,-4));
    return picture(id);
  }
  /* the pattern, middle at 0,0: a = how far it has appeared, turn = angle, t = time */
  function iris(c,eye,a,turn,t,fast){var r=IR,k,i;
    if(/^s\d$/.test(eye)){disc(c,0,0,r,'#ff1a08');c.globalAlpha=a;ring(c,r-1.5,3,'#1a0000');ring(c,r*.56,2.2,'rgba(20,0,0,.75)');disc(c,0,0,r*.17,'#0a0000');c.rotate(turn+(eye==='s1'?2.3:0));tomoe(c,r,+eye.charAt(1),r*.56,r*.135);return;}
    if(eye==='byakugan'){k=c.createRadialGradient(0,0,4,0,0,r);k.addColorStop(0,'#f3efff');k.addColorStop(.75,'#d6cfee');k.addColorStop(1,'#a79cc9');disc(c,0,0,r,k);c.globalAlpha=a;ring(c,r*.4,2,'rgba(120,108,160,.65)');for(i=0;i<36;i++){c.save();c.rotate(i*Math.PI/18);c.fillStyle='rgba(130,118,170,.35)';c.fillRect(r*.45,-.6,r*.45,1.2);c.restore();}return;}
    if(eye==='tenseigan'){ // a blossom of light: two rings of pale petals, a small inner one, a glowing middle
      k=c.createRadialGradient(0,0,4,0,0,r);k.addColorStop(0,'#c9f3ff');k.addColorStop(.55,'#62c8ee');k.addColorStop(.86,'#5fb4d2');k.addColorStop(1,'#56808f');disc(c,0,0,r,k);ring(c,r-1.6,3.4,'#2b3d45');c.globalAlpha=a;c.rotate(turn);
      var petal=function(n,off,r0,r1,w,fill,line){for(i=0;i<n;i++){c.save();c.rotate((i+off)*Math.PI*2/n-Math.PI/2);c.beginPath();c.moveTo(r0,0);c.bezierCurveTo(r0+(r1-r0)*.35,-w,r0+(r1-r0)*.72,-w,r1,0);c.bezierCurveTo(r0+(r1-r0)*.72,w,r0+(r1-r0)*.35,w,r0,0);if(fill){c.fillStyle=fill;c.fill();}c.lineWidth=1.1;c.strokeStyle=line;c.stroke();c.restore();}};
      petal(12,.5,r*.2,r*.84,r*.15,'rgba(190,244,236,.62)','rgba(225,255,250,.7)');petal(12,0,r*.2,r*.87,r*.15,'rgba(206,250,240,.8)','rgba(235,255,252,.85)');petal(12,.5,r*.2,r*.6,r*.09,'rgba(120,190,245,.55)','rgba(240,255,255,.75)');petal(12,0,r*.2,r*.52,r*.075,'rgba(150,160,255,.6)','#ffffff');
      k=c.createRadialGradient(0,0,0,0,0,r*.25);k.addColorStop(0,'#c4f6ff');k.addColorStop(.6,'#8fe3f7');k.addColorStop(1,'#58a9c4');disc(c,0,0,r*.22,k);return;}
    if(eye==='rinnegan'||eye==='rinne'){c.globalAlpha=a;for(i=1;i<8;i++)ring(c,i*r*.42+Math.sin(t*3-i*.7)*1.6,3,eye==='rinne'?'#1c0000':'#33264d');disc(c,0,0,r*.13,'#0b0614');if(eye==='rinne'){c.rotate(turn);[.84,1.26,1.68].forEach(function(q,j){c.save();c.rotate(j*.7);tomoe(c,r,3,r*q,r*.13);c.restore();});}return;}
    if(eye==='ketsuryugan'){k=c.createRadialGradient(0,0,2,0,0,r);k.addColorStop(0,'#ff5a4a');k.addColorStop(.5,'#c8101c');k.addColorStop(1,'#5a0208');disc(c,0,0,r,k);c.globalAlpha=a;ring(c,r*.62,2,'rgba(40,0,0,.7)');c.beginPath();c.ellipse(0,0,r*.13,r*.5,0,0,7);c.fillStyle='#120000';c.fill();return;}
    disc(c,0,0,r,'#ff1a08');c.globalAlpha=a;c.rotate(turn);
    var im=picture(eye),base=eye.replace('+ems','');
    // Keep the original pattern visible while the second layer turns into place.
    if(layered(eye)){
      var original=picture(base),phase=ease(fast?(t-.32)/.23:(t-1.25)/.87);
      if(!im.naturalWidth)im=original;
      else if(phase<1&&original.naturalWidth){
        c.drawImage(original,26,26,460,460,-r,-r,2*r,2*r);
        c.rotate((1-phase)*Math.PI*.38);
        c.globalAlpha=a*phase;
      }
    }
    if(im.complete&&im.naturalWidth){
      var pad=/^(fugaku|kagami|tajima)(\+ems)?$/.test(eye)&&!/eternal\//.test(im.src)?33:26;
      c.drawImage(im,pad,pad,512-2*pad,512-2*pad,-r,-r,2*r,2*r);
    }else{ring(c,r-1,2,'#170006');disc(c,0,0,r*.17,'#120006');tomoe(c,r,3,r*.56,r*.135);}if(/ems/.test(eye)){c.globalAlpha=a*.8;ring(c,r*.98,3,'#ffd9a0');}}
  var VEIN=[[[25,187],[-6,170],[-22,176],[-50,150],[-74,152]],[[22,192],[-10,200],[-30,190],[-62,206]],[[40,172],[24,140],[4,132],[-8,104],[-34,92]],[[30,205],[4,226],[-8,250],[-36,258]],[[70,168],[62,130],[74,110],[60,78]],[[-22,176],[-34,196],[-56,186]],[[4,132],[22,108],[18,84]]];
  function veins(c,g){if(g<=0)return;c.lineCap='round';VEIN.forEach(function(v,j){var n=(v.length-1)*clip(g*1.3-j*.05);for(var i=0;i<n;i++){var f=clip(n-i),p=v[i],q=v[i+1];c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f);c.lineWidth=5.5-i;c.strokeStyle='rgba(176,160,205,.62)';c.stroke();}});}
  /* one picture at time t; fast: the short version */
  function draw(c,W,H,o,t){
    if(o.signature==='flash')castImage("kunai");
    if(o.signature)return signatureDraw(c,W,H,o,t);
    var eye=o.eye,L=LOOK[eye]||['#fff','#ff1a08','#ff1a08'],f=o.jutsu,q0=f!=null,z=q0?.12:.45,s=Math.min(W/960,H/(f?1500:560),1.25*(W>1500?2:1)),
      op=clip((t-z)/(q0?.16:.3)),open=op<1?ease(op):1,gl=op<=0?0:Math.max(.16,1-(t-z)/(q0?.7:1.7)),a=ease((t-z-(q0?.1:.35))/(q0?.2:.7)),w=t-z-(q0?.3:1.25),
      turn=w<=0?0:q0?w*w*9:Math.PI*2*(ease(w/.55)+(w>1?ease((w-1)/.45)*2:0)),live=!/^(byakugan|rinnegan|ketsuryugan)$/.test(eye);
    c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.fillStyle='#000';c.fillRect(0,0,W,H);
    if(o.ford){
      c.save();c.translate(W/2,H*.44);c.scale(s,s);
      // Three signal beats reflected on the water under the eyes.
      for(let j=0;j<3;j++){
        const a=t-.36*j;
        if(a<=0||a>2.6)continue;
        c.globalAlpha=Math.sin(a*Math.PI/2.6);
        c.strokeStyle=j===2?'#ee382c':'#7899ad';
        for(let i=0;i<5;i++){
          const r=28+195*a+i*6;
          c.lineWidth=2/(1+i);
          c.beginPath();c.ellipse(0,193,r,r*.18,0,0,Math.PI*2);c.stroke();
        }
      }
      c.restore();
    }
    c.translate(W/2,H*.44);c.scale(s,s);if(f&&t>z+.35){c.translate(Math.sin(t*90)*3,Math.cos(t*77)*3);}c.translate(-455,-240);
    var st=o.stage||4,key=f==='giant'&&guardianKey(st),sprite=key&&castImage(key);
    if(sprite&&t>.49){
      guardianCast(c,sprite,t,msHue(eye),st);
      front(c,f,t-z,msHue(eye));
      c.globalAlpha=clip((1.9-t)/.19);
      c.fillStyle='black';c.globalAlpha=1-c.globalAlpha;c.fillRect(-2000,-2000,4000,4000);return;
    }
    if(f&&!sprite)back(c,f,t-z,st,msHue(eye));
    for(var side=0;side<2;side++){c.save();if(side){c.translate(910,0);c.scale(-1,1);}
      if(eye==='byakugan')veins(c,ease((t-z-.35)/.8));
      if(open>0){
        c.save();c.globalAlpha=gl;c.shadowColor=L[0]==='#fff'?'#ffffff':L[2];c.shadowBlur=(30+50*gl)*s;lids(c,open);c.fillStyle=L[0];c.fill();c.restore();
        lids(c,open);c.fillStyle=L[0];c.fill();
        c.save();lids(c,open);c.clip();c.translate(IX,IY);if(side)c.scale(-1,1);iris(c,o.eyePair&&o.eyePair[side]||eye,a,live?turn:0,t,q0);c.restore();
        c.save();lids(c,open);c.clip();c.beginPath();TOP.forEach(function(p,i){if(i)c.lineTo(p[0],p[1]);else c.moveTo(p[0],p[1]);});c.lineWidth=44;c.strokeStyle='rgba(20,8,12,.3)';c.stroke();c.restore();
        c.save();c.globalCompositeOperation='lighter';var g=c.createRadialGradient(IX,IY,IR*.3,IX,IY,IR*2.3),q=L[2];g.addColorStop(0,q);g.addColorStop(1,'rgba(0,0,0,0)');c.globalAlpha=gl*.75*open;c.fillStyle=g;c.fillRect(IX-160,IY-160,320,320);c.restore();
        c.beginPath();TOP.forEach(function(p,i){var q=LOW[i],x=q[0]+(p[0]-q[0])*open,y=q[1]+(p[1]-q[1])*open;if(i)c.lineTo(x,y);else c.moveTo(x,y);});c.lineWidth=5;c.lineJoin='round';c.strokeStyle='#050000';c.stroke();
        if(o.blood&&t>z+1.1&&!side){var h=ease((t-z-1.1)/1.8)*118,b=ease((t-z-1.1)/.6);c.fillStyle='#7d0c12';c.beginPath();c.moveTo(98-30*b,300);c.quadraticCurveTo(130,322,200-30*(1-b),312);c.quadraticCurveTo(160,328,146,330);c.quadraticCurveTo(143,312+h*.6,146,312+h);c.arc(137,312+h,9*b,0,Math.PI);c.quadraticCurveTo(131,312+h*.6,126,328);c.quadraticCurveTo(104,322,98-30*b,300);c.fill();c.fillStyle='rgba(255,190,190,.7)';c.beginPath();c.ellipse(134,310+h,1.8,5*b,0,0,7);c.fill();}}
      c.restore();}
    if(f)front(c,f,t-z,msHue(eye));}
  function rnd(i){var x=Math.sin(i*127.1)*43758.5453;return x-Math.floor(x);}
  /* a picture lies behind the eyes; wave: how much it flickers, more towards the top of its lower half */
  function lay(c,f,p,wave,t,hue){var im=f==='giant'?susArt(art(f),hue):art(f),W=ART[f][0]*U,H=ART[f][1]*U,x=(5-15.7)*U,y=187-467*U;if(!im.width||im.complete===false)return;var n=wave?90:1,sh=(im.naturalHeight||im.height)/n;c.save(); // nothing is behind it yet: painted solid, then dimmed, so the strips leave no lines
    for(var i=0;i<n;i++){var v=i/n,k=wave*clip((v-.42)*6)*clip((.8-v)*5);c.drawImage(im,0,i*sh,im.naturalWidth||im.width,sh,x+Math.sin(t*7-v*34)*k,y+v*H,W,H/n+(n>1?2.5:0));}if(p<1){c.globalAlpha=1-p;c.fillStyle='#000';c.fillRect(x-40,y-40,W+80,H+80);}c.restore();}
  var U=1/.515;
  function sparks(c,t,n,col){c.save();c.globalCompositeOperation='lighter';c.lineCap='round';for(var i=0;i<n;i++){var u=(t*(.35+rnd(i)*.5)+rnd(i+40))%1,x=-20+rnd(i+80)*950+Math.sin(t*3+i)*22,y=900-u*1150;c.globalAlpha=Math.sin(u*Math.PI)*.9;c.strokeStyle=col;c.lineWidth=2+rnd(i+7)*4;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.sin(t*3+i)*6,y+8+rnd(i)*16);c.stroke();}c.restore();}
  function back(c,f,t,stage,hue){if(newMSCast(f,c,t))return;var p=ease((t-.15)/.45);if(p<=0)return;
    if(f==='flames')lay(c,f,p,16,t);
    if(f==='giant'&&stage>=2){c.save();c.translate(455,900);c.scale(.9+.1*p,.9+.1*p);c.translate(-455,-900+(1-p)*120);lay(c,f,p*(stage===2?.29:stage===3?.63:1)*(.91+.09*Math.sin(t*6)),3,t,hue);c.restore();}
    if(f==='giant')susanooForm(c,stage,t,p,hue);
    if(f==='moon'){var im=art(f),r=(.72+.28*p)*(1+.012*Math.sin(t*5)),W=ART.moon[0]*U,H=ART.moon[1]*U,cy=187+(275-467)*U+(1-p)*190;if(im.complete&&im.naturalWidth){c.save();c.globalAlpha=p;c.globalCompositeOperation='lighter';c.drawImage(im,455-W*r/2,cy-H*r/2,W*r,H*r);c.restore();}}}
  function front(c,f,t,hue){if(t<.3)return;if(f==='flames')sparks(c,t,34,'#ff7a2a');if(f==='giant')sparks(c,t,22,'hsl('+hue+',92%,72%)');}
  /* on the screen: in the top layer, so that no quest, crisis or pop-up covers it */
  var ONTOP=typeof HTMLDialogElement==='function';
  function on(){if(HEADLESS||window.SL_AUTO&&!window.SL_EYEFX)return false;try{if(localStorage.getItem(KEY)==='off')return false;}catch(e){}return !(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches);}
  function play(eye,o){o=Object.assign({},o,{eye:eye});if(!eye||!on()||Q.length>2)return false;Q.push(o);if(!cur)next();return true;}
  function next(){
    // Another full-screen scene is running: the eyes wait their turn instead of opening underneath it.
    if(Q.length&&typeof MOMENTS!=='undefined'&&MOMENTS?.busy?.()){cur=cur||{};setTimeout(next,250);return;}
    var o=Q.shift();if(!o){cur=null;if(typeof MOMENTS!=='undefined')MOMENTS?.resume?.();return;}
    if(o.cine){
      cur=document.createElement(o.cine.event&&ONTOP?'dialog':'div');cur.id='eyefx';
      return Cinematic.mount(cur,o.cine,next);
    }
    var b=document.createElement(ONTOP?'dialog':'div'),c=document.createElement('canvas'),x,t0=0,len=o.signature?2.16:o.jutsu!=null?(o.jutsu?1.9:1.4):3.5,done=false,dpr=Math.min(2,window.devicePixelRatio||1);cur=b;b.id='eyefx';b.setAttribute('role','img');b.setAttribute('aria-label',o.title||'Eyes');b.appendChild(c);
    var cap=document.createElement('div');cap.className='efx-cap'+(o.jutsu!=null?' fast':'');cap.innerHTML='<b>'+esc(o.title||'')+'</b>'+(o.sub?'<span>'+esc(o.sub)+'</span>':'');b.appendChild(cap);
    document.body.appendChild(b);if(ONTOP){b.oncancel=function(e){e.preventDefault();end();};b.showModal();}c.width=Math.round(b.clientWidth*dpr);c.height=Math.round(b.clientHeight*dpr);x=c.getContext('2d');if(!o.signature&&!LOOK[o.eye]&&!/^s\d$/.test(o.eye))preloadEye(o.eye);if(o.eyePair)o.eyePair.forEach(preloadEye);if(ART[o.jutsu])art(o.jutsu);
    function end(){if(done)return;done=true;b.classList.add('out');setTimeout(function(){b.remove();next();},220);}
    b.onclick=function(e){e.stopPropagation();end();};setTimeout(end,len*1000+1500); // a sleeping tab never leaves it standing
    function frame(n){if(done)return;if(!t0)t0=n;var t=(n-t0)/1000;try{draw(x,c.width,c.height,o,t);}catch(e){if(window.SL_DEBUG)console.error(e);return end();}if(t>len)return end();requestAnimationFrame(frame);}
    requestAnimationFrame(frame);}
  /* which eyes somebody has right now */
  function mine(id){if(id==='kg_sharingan')return 's'+Math.min(3,kgStage('kg_sharingan'));if(id==='kg_mangekyo_sharingan'||id==='kg_eternal_mangekyo_sharingan'){var q=S.mk&&mkuResolveSet(S.mk.set)||'itachi';return q+(id==='kg_eternal_mangekyo_sharingan'?'+ems':'');}return KG[id];}
  function show(id){
    if(id==='kg_sharingan')return CineAwakening.tomoe(kgStage(id));
    if(id==='kg_eternal_mangekyo_sharingan')return CineAwakening.eternal();
    if(id==='kg_mangekyo_sharingan'&&FordEyes?.awakening())return play('izuna',{title:'The Last Signal',sub:'Mangekyō · Izuna',ford:true,blood:true,eyePair:msEyePair('izuna')});
    var k=D.kgs[id],e=mine(id);return !!(k&&e)&&play(e,{eyePair:msEyePair(e),title:/mangekyo/.test(id)?k.name:k.name,sub:/mangekyo/.test(id)?(MKU_SETS[e.replace('+ems','')]||{}).name:((k.stages||[])[kgStage(id)]||{}).name,blood:id==='kg_mangekyo_sharingan'});}
  return {preloadEye:preloadEye,play:play,draw:draw,show:show,mine:mine,on:on,JUTSU:JUTSU,KEY:KEY,LOOK:LOOK,busy:function(){return !!cur;}};})();
// Tapered bands with soft edges, sampled on continuously moving curves.
function msBrush(c,hue,t,opacity){
 const {sin,cos,PI,min,max}=Math;
 const ease=v=>(v=min(1,max(0,v)),v*v*(3-2*v));
 function ribbon(fn,width,alpha){
  if(alpha<.002)return;
  const pts=[],n=88;
  for(let i=0;i<=n;i++)pts.push(fn(i/n));
  const perp=pts.map(([x,y],i)=>{
   const a=pts[max(0,i-1)],b=pts[min(n,i+1)],dx=b[0]-a[0],dy=b[1]-a[1];
   const r=width*Math.pow(sin(PI*i/n),.7)/(Math.hypot(dx,dy)||1);
   return [-dy*r,dx*r];
  });
  c.save();c.globalCompositeOperation='lighter';
  for(let [w,k,l] of [[1.45,.08,44],[.8,.18,52],[.45,.47,58],[.12,.87,85]]){
   c.fillStyle='hsl('+hue+',100%,'+l+'%)';c.globalAlpha=min(1,opacity*alpha*k);
   c.beginPath();
   for(let a of [1,-1])for(let j=0;j<=n;j++){
    const i=a===1?j:n-j;
    c.lineTo(pts[i][0]+a*w*perp[i][0],pts[i][1]+a*w*perp[i][1]);
   }
   c.closePath();c.fill();
  }
  c.restore();
 }
 function glow(x,y,r,a){
  c.save();c.globalCompositeOperation='lighter';c.globalAlpha=min(1,a*opacity);
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'hsl('+hue+',100%,75%)');g.addColorStop(.24,'hsl('+hue+',100%,44%)');g.addColorStop(1,'transparent');
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore();
 }
 return {ribbon,glow,ease};
}
function newMSCast(id,c,t){
 if(!Object.prototype.hasOwnProperty.call(newMSCast.ids,id))return false;
 const {PI,sin,cos,pow,exp}=Math,tau=2*PI;
 const hue=newMSCast.hues[id],{ribbon:r,glow,ease}=msBrush(c,hue,t,1);
 const p=ease((t-.05)/.52),burst=exp(-((t-.69)**2)/.024),out=ease((1.85-t)/.55);
 const polar=(a,d,y=1)=>[d*cos(a),d*sin(a)*y];
 c.save();c.translate(455,477);
 glow(0,-6,318,.19*p+.35*burst);
 if(id==='kamui_long'||id==='kamui_short'){
  const long=id==='kamui_long';
  c.translate(long?0:170*sin(t*4),-75);
  for(let j=0;j<12;j++)r(u=>{
   let v=u*p,theta=(long?1:-1)*(tau*j/12+t*4+v*v*8);
   return polar(theta,24+v*v*(long?430:299),long?1:.71);
  },j%2?13:32,.75*p);
  c.beginPath();c.arc(0,0,35*p,0,tau);c.fillStyle='black';c.fill();
 }else if(id==='koto_subtle'||id==='koto_command'){
  const command=id==='koto_command';
  for(let j=0;j<11;j++)r(u=>{
   let a=t*.84+j*tau/11+sin(u*tau)*.34,rad=240*sin(PI*u)*p;
   return command?[380*(j/5-1)*cos(u*2.4+t*.6)+45*sin(u*6+t*3),u*846-622]:polar(a,rad,.79);
  },command?7:15,p*.78);
  glow(0,0,91,p);
 }else if(id==='jikan_record'||id==='jikan_rewind'||id==='foresight'){
  let dir=id==='jikan_rewind'?-1:1;
  for(let j=0;j<5;j++)r(u=>{
   let a=j*1.77+dir*t*(j%2?2:4)+u*4.9*p;
   return polar(a,(144+j*17)*p,id==='foresight'?.36+.08*j:1);
  },7,p*.88);
  for(let j=0;j<45;j++){
   let a=tau*j/45+t*dir*.45,[x,y]=polar(a,201*p,id==='foresight'?.65:1);
   glow(x,y,j%5?5:12,p*.8);
  }
  let angle=dir*(t*2+ease((t-.5)*3)*3.1);
  if(id!=='foresight')for(let j=0;j<2;j++)r(u=>polar(angle*(j?1:.24),u*(j?196:126)*p),9,p);
  else for(let j=0;j<3;j++)r(u=>[420*(u-.5),(-1+j)*54+72*sin(u*PI*2+t*3)],8,p*.9);
 }else if(id==='beast_command'||id==='kagutsuchi'){
  for(let side of [-1,1]){
   c.save();c.scale(side,1);
   if(id==='beast_command'){
    r(u=>[38+u*237,49-110*u+38*sin(PI*u)],36,p);
    glow(143,25,74,p);
    for(let j=0;j<4;j++)r(u=>[22+u*242,-6-128*u+j*11+45*sin(4*u)],6,p*.64);
   }
   for(let j=0;j<9;j++)r(u=>[30+39*j+u*32+u*33*sin(8*u-5*t+j),182-u*p*(190+215*sin(j+1)**2)],id==='kagutsuchi'?26:12,.62*p);
   c.restore();
  }
 }else if(id==='severance_gaze'||id==='zero_gap'||id==='false_fate'){
  const speed=id==='zero_gap',fate=id==='false_fate';
  c.rotate(speed?-.11:-.54);
  for(let j=0;j<(speed?22:9);j++){
   let v=ease((t-.22-j*.012)*3.4),dy=sin(j*27)*(speed?156:62);
   r(u=>[-685+u*1360*v,dy+sin(u*4+j*.13+t*3)*(fate?82:36)+(fate?49*sin(11*u+j+t*3):0)],j===0?22:6,p*(j?.52:1));
  }
  glow((ease((t-.21)*2.5)-.5)*1040,0,126,p);
 }else if(id==='reality_gaze'||id==='true_face'){
  for(let j=0;j<17;j++){
   let a=j*2.4,v=ease((t-.4-.09*sin(j))*1.65);
   r(u=>polar(a+.18*sin(8*u+j)+v*.41,34+p*(58+u*151)+v*(90+169*sin(j)**2)),j%3?6:15,p*(1-v*.64));
  }
  for(let s of [-1,1])r(u=>[s*(u*185),72*sin(u*PI)*sin(t*3)-u*94],13,p);
 }else if(id==='echo_loop'||id==='mirror_world'){
  for(let j=0;j<6;j++)r(u=>{
   let a=t*2+u*tau*p+j*.57;
   return id==='echo_loop'?[318*sin(a),120*sin(2*a+j*.19)]:[(j%2?-1:1)*(158+118*cos(a)),181*sin(a+t*.3+j*.26)];
  },12,p*.74);
 }else if(id==='blood_debt'){
  for(let j=0;j<19;j++)r(u=>polar(j*2.4+u*1.77+t*.7,(22+u*(185+86*sin(j*4+t)))*p),16,p*.74);
  glow(0,0,106,p*(.6+.3*sin(t*10)));
 }else{
  for(let j=0;j<11;j++)r(u=>{
   let a=u*5.2*p+j*2.4+t*(j%2?1:-1);
   return id==='father_shield'?polar(a,185+33*sin(3*a+t+j*.23),.9):[300*cos(a),136*sin(2*a+t+j*.24)];
  },9,.61*p);
 }
 for(let j=0;j<68;j++){
  const a=j*2.4,v=(t*.59+j*.618)%1,[x,y]=polar(a+.34*v,74+415*v);
  glow(x,y-67,2+6*(j%4)/3,.8*p*sin(v*PI)*out);
 }
 c.restore();return true;
}
newMSCast.hues={kagutsuchi:286,kamui_long:216,kamui_short:191,koto_subtle:154,koto_command:119,jikan_record:45,jikan_rewind:193,reality_gaze:205,echo_loop:277,false_fate:355,fate_reversal:41,severance_gaze:350,zero_gap:22,beast_command:9,foresight:45,mirror_world:184,true_face:274,blood_debt:350,father_shield:211};
newMSCast.ids=Object.fromEntries(Object.keys(newMSCast.hues).map(k=>[k,k]));

Object.assign(EYEFX.JUTSU,newMSCast.ids);
EYEFX.procedural=Object.freeze(Object.keys(newMSCast.ids));
window.EYEFX=EYEFX;
// Manual casts only. Visual randomness is independent of the combat RNG.
function signatureKind(id){
  var tech=D.techs[id];if(!tech)return '';
  if((typeof SL_FTG!=='undefined'&&SL_FTG.includes(id))||/ftg_|flying_thunder|yellow_flash|marked_kunai|guiding_thunder/.test(id))return 'flash';
  if(/susanoo/.test(id))return 'guardian';
  if(/bijuu_bomb|jin_ten/.test(id))return 'bomb';
  if(/planetary_devastation|chibaku/.test(id))return 'gravity';
  if(/kirin|thunder_dragon/.test(id))return 'storm';
  if(/rasen/.test(id)&&tech.r==='S')return 'spiral';
  if(/true_thousand_hands/.test(id))return 'grove';
  if(/reaper_death_seal|reaper_pact/.test(id))return 'reaper';
  // Match authored actions across ranks before broad elemental fallbacks.
  if(id.startsWith('tq_kaguya_')){
    const move=id.slice('tq_kaguya_'.length);
    return ({bone_blade:'ivoryBlade',knuckle_spike:'knuckles',rib_guard:'ribs',
      willow_dance:'willow',larch_dance:'larch',camellia_dance:'camellia',
      clematis_dance:'clematis',bone_forest:'marrow',seedling_fern_dance:'fern',
      war_oath_finish:'fist',last_march:'reach'})[move]||'mandala';
  }
  if(/edo_tensei|sg_edo/.test(id))return 'summon';
  if(/puppet|marionette/.test(id))return 'strings';
  if(/chakra_chains|uzu_chain/.test(id))return 'chains';
  if(/^tq_(uzumaki|shimura)_.*seal/.test(id)&&!/reverse_four/.test(id))return /barrier|cage/.test(id)?'ward':'seal';
  if(id.startsWith('tq_yuki_'))return /mirror|blizzard/.test(id)?'mirror':/needle/.test(id)?'needle':/wall|prison/.test(id)?'ward':'ice';
  if(id.startsWith('tq_crystal_'))return /dragon/.test(id)?'wyrm':/shuriken/.test(id)?'star':/mirror/.test(id)?'mirror':/needle/.test(id)?'needle':'facets';
  if(id.startsWith('tq_sabaku_sand_'))return /shield|fortress|dome|skin/.test(id)?'ward':/needle/.test(id)?'volley':/sense/.test(id)?'mandala':'sand';
  if(tech.r!=='S')return '';
  // Match authored actions before loose words like "gate", "ash", or "ice".
  const action=[
    [/edo_tensei|sg_edo/,'summon'],[/puppet|chikamatsu.*art_s/,'strings'],
    [/strength_of_hundred/,'diamond'],[/reverse_four/,'reverse'],[/gate|akaiwa.*art_s/,'portal'],
    [/wn_fan|gunbai|basho/,'fan'],[/wn_staff/,'staff'],[/wn_scythe/,'scythe'],
    [/wn_senbon|sw_nui/,'needle'],[/fuma/,'star'],[/wn_gaunt|fist|lariat|crusher|cj_tai/,'fist'],
    [/wn_kusa|uzu_chain/,'chains'],[/wn_kunai/,'volley'],
    [/wn_tanto|wn_katana|wn_nodachi|wn_chakra|wnu_|sw_(kubi|shibuki|hira|kiba)|hatake_dynamic/,'sabre'],
    [/golden_wheel|split_second_flash|swift_|nz_thousand_step|cj_wind_wind/,'streak'],
    [/chinoike|jin_gyuki|jin_saiken|clanless_waking|iburi_smoke/,'inkwash'],
    [/jin_kokuo|fire_water/,'steam'],[/jin_matatabi/,'claw'],[/jin_isobu/,'roots'],
    [/jin_kurama|nara_.*hands|thousand_palm/,'reach'],[/jin_shukaku|vacuum_sphere/,'spiral'],
    [/tenseigan_orbs|seeking_ball|scorch_murder/,'orbs'],[/exp_suzumori.*art_s|glassbell/,'chime'],
    [/dust_(primitive|great_cube)/,'detachment'],[/earth_dome|ishikawa.*support|tsuchimori.*support|kurogane.*support|akaiwa.*support|takamine.*support/,'ward'],
    [/blizzard|crystal|shirogane|ice_mirrors|frozen_instant/,'mirror'],
    [/shark|sw_same/,'shark'],[/tsu_dominion|waterfall|rainfall|earth_fire/,'fall'],
    [/jin_songoku|magma_golem|volcano|clay|explosion_|_ash$/,'eruption'],
    [/tr_nara|nara_shadow|living_shadow|shadow_of|soul_removal|king_of_hell/,'shade'],
    [/inuzuka|white_fang|daytime_tiger|lightning_hound|cj_lightning_lightning/,'fang'],
    [/lightning_dragon|cj_water_water|cj_fire_fire/,'wyrm'],
    [/yamanaka_thousand|exp_hagoromo|exp_kurobane/,'petalfall'],
    [/hive|kamizuru|aburame/,'swarm'],[/moon|rinne_sharingan|infinite_corridor/,'moon'],
    [/five_element|grand_professor|nara_war|cj_duo|dual_fusion/,'confluence'],
    [/gd_sovereign|magnet|iron_sand|gold_dust/,'magnet'],[/rotation/,'orbit'],
    [/wood_golem|wood_release|verdant|hashirama/,'tree'],
    [/hyuga_perfect_form|secret_hand|last_march/,'reach'],[/tenseigan_mode|kisaragi/,'orbit'],
    [/chikamatsu.*support|tsukishiro|celestial_sovereign|kaguya_will/,'moon'],
    [/kazahana|amakiri|legend_of_the_copy/,'mirror'],[/hoshikawa|misora|sazanami.*support/,'orbs'],
    [/asagiri|mizukage_poise/,'fall'],[/living_canvas|forgotten_name/,'inkwash'],
    [/crimson_dream|twilight|dusk_warden/,'petalfall'],[/_tide|tsunami|flood|heaven_wave|tidal_colossus/,'breaker'],
    [/storm_tempest|storm_typhoon|purple_lightning|blazing_thunderbolt/,'beam']
  ];
  const match=action.find(pair=>pair[0].test(id));
  if(match)return match[1];
  const label=(id+' '+tech.n).replaceAll('_',' ');
  const styles=[
    [/wn gaunt|crusher|lariat/i,"impact"],[/wn (tanto|katana|nodachi|staff)/i,"blade"],[/thousand step/i,"gale"],[/living canvas|secret hand/i,"eclipse"],[/rainfall/i,"wave"],[/dragon pulse/i,"fire"],[/professor/i,"mandala"],
    [/chain|bind|stitch/i,"chains"],
    [/senbon|needle|kunai|fuma|barrage/i,'volley'],
    [/seal|gate|edo|barrier|pact|marionette|puppet/i,'seal'],
    [/heal|reviv|vigor|longevity|strength of hundred|vital|spring|restor|evergreen|garden|bloom|vit overflow|nobody dies/i,'lotus'],
    [/ice |crystal|frost|glacier|blizzard|frozen|yuki|white horizon|prism/i,'ice'],
    [/hive|insect|venom|butterfly|petals|feather|chomei|parliament/i,'wings'],
    [/hoshigaki|tsunami|waterfall|shark|tide|torr|sea |flood|wave|river|ocean|ripple|maelstrom|fleet|whirlpool|isobu|water release/i,'wave'],
    [/shukaku|\bsand|sabaku|desert|dune/i,'sand'],
    [/wood|tree|forest|verdant/i,'roots'],
    [/lightning|thunder|storm |lariat|yotsuki|swift|godspeed/i,'bolt'],
    [/inferno|blazing|scorch|lava|fire |magma|volcano|ember|explosion|ash |matatabi|songoku|jin kurama/i,'fire'],
    [/wind |cyclone|whirl|breeze|gale|tornado|rotation|fan |basho/i,'gale'],
    [/earth|mountain|clay|basalt|dust|foundation|fortress|quake/i,'stone'],
    [/water /i,'wave'],
    [/shadow|dream|mind|izanami|gaze|sight|mirror|illusion|forgotten|smoke|twilight|soul|haze|yuhi|gen |rinne|already seen/i,'eclipse'],
    [/wolf|fang|tiger|claw|hound|inuzuka/i,'claw'],
    [/^tq (wn|sw)|blade|cut|slash|edge|scythe|sword/i,'blade'],
    [/ball|orbs|bijuu|jin /i,'bomb'],
    [/trigrams|hyuga|palm|tens|wheel|moon|sage|chakra|resonance|celestial|star|sky|mode/i,'mandala'],
    [/charge|fist|form|tai |titan|punch|kick|strike|bullet|rush|crusher/i,'impact']
  ];
  return (styles.find(pair=>pair[0].test(label))||[null,tech.p?'rift':'mandala'])[1];

}
function signatureCast(id){
  if(HEADLESS||window.SL_AUTO)return;
  var kind=signatureKind(id);
  if(kind==='guardian')return showSusStage(/skeletal/.test(id)?2:/perfect/.test(id)?5:4);
  if(kind)EYEFX.play('signature',{signature:kind,id:id,jutsu:'',title:D.techs[id].n});
}
function signatureDraw(c,W,H,o,t){
  const k=o.signature,id=o.id,tau=Math.PI*2,s=Math.min(W/800,H/1040),clip=x=>Math.min(1,Math.max(0,x)),ease=x=>1-(1-clip(x))**3;
  const rand=i=>{let v=Math.sin(i*17.918+7.82)*38231;return v-Math.floor(v);};
  const hues={flash:43,bomb:281,gravity:248,storm:212,spiral:192,grove:146,seal:26,blade:38,rift:179,chains:42,lotus:152,ice:190,stone:37,roots:133,sand:39,fire:14,wave:207,gale:164,mandala:48,eclipse:275,wings:302,claw:354,bolt:/purple/.test(id)?276:217,volley:210,impact:25};
  Object.assign(hues,{summon:166,strings:353,diamond:290,reverse:354,portal:16,reaper:204,fan:173,staff:39,scythe:348,needle:192,star:225,fist:21,sabre:208,streak:47,inkwash:260,steam:189,reach:35,orbs:248,chime:41,detachment:176,ward:33,mirror:193,shark:192,fall:210,eruption:19,shade:267,fang:188,wyrm:202,petalfall:329,swarm:129,moon:357,confluence:53,magnet:40,orbit:195,tree:144});
  let seed=0;for(const letter of id)seed=(seed*31+letter.charCodeAt(0))>>>0;
  const phase=rand(seed%65536),dir=seed%2?1:-1;
  const tone=/^tq_kaguya_/.test(id)?348:/^tq_yuki_/.test(id)?191:/^tq_sabaku_sand_/.test(id)?38:/lava|songoku|explosion|fire_fire|earth_fire|jin_kurama/.test(id)?15:/matatabi|isobu|tsu_dominion/.test(id)?209:/shukaku|kokuo/.test(id)?39:/bijuu_rasengan/.test(id)?275:/saiken/.test(id)?98:/chinoike/.test(id)?353:/kamizuru/.test(id)?46:/iron_sand|nara/.test(id)?225:/shibuki|yuhi|kusa_|crystal/.test(id)?335:/hatake|chokuto/.test(id)?271:hues[k];
  const hue=(tone??(k==='beam'?226:201))+(k==='flash'?0:Math.round((phase-.5)*24));
  const color=(l,a=1)=>'hsla('+hue+',98%,'+l+'%,'+clip(a)+')';
  const flash=clip(1-Math.abs(t-1.28)*6),charge=ease(t/.86),release=ease((t-1.21)/.62);
  function line(path,col,width){c.beginPath();path();c.strokeStyle=col;c.lineWidth=width;c.stroke();}
  function ring(r,col,width=1){line(()=>c.arc(0,0,r,0,tau),col,width);}
  function glow(x,y,r,col,a){
    var g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(.24,color(57,a));g.addColorStop(1,color(35,0));c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
  }
  function path(d,fill,edge,width=1){
    const p=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(p);}if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke(p);}
  }
  function seal(radius,phase){
    c.save();c.rotate(phase);c.scale(radius/200,radius/200);
    [118,124,165,170,193,201].forEach((r,i)=>ring(r,color(i%2?70:92,.76),i%2?2:.9));
    for(let i=0;i<64;i++){
      c.rotate(tau/64);
      line(()=>{c.moveTo(0,172);c.lineTo(0,i%4?181:194);},color(78),i%4?1:3);
      if(i%2)continue;
      path('M-8 154V136H6V146H-2M-3 158H9V151M-3 131V140',null,color(82,.85),2);
      if(i%8===0)path('M0 94L-9 111L0 126L9 111Z',color(67),'#fffce2');
    }
    for(let j=0;j<6;j++){c.rotate(tau/6);path('M-87 51Q0 24 87 51 L0 -104Z',null,color(71,.46),1.2);}
    c.restore();
  }
  function knife(){
    var blade=castImage('kunai');
    if(blade){c.drawImage(blade,-300,-100,600,200);return;}
    // Faceted steel, chased ferrule, wrapped grip and open pommel.
    const steel=c.createLinearGradient(0,-45,0,45);
    ['#fff8ce','#737680','#1c2231','#eee3bf','#484956','#131623'].forEach((v,i)=>steel.addColorStop(i/5,v));
    path('M-238 0L-46 -41Q-23 -38 3 -13L5 13Q-26 39 -46 41Z',steel,'#ffecb3',2);
    path('M-238 0L-44 -33L-7 -4Z','#252b35');path('M-238 0L-44 32L-7 4Z','#aab0b6');
    path('M-238 0L-41 -4L9 0L-41 5Z','#fff7d1');
    path('M-177 -7L-46 -25L-25 -13M-155 10L-46 26L-25 13',null,'#f4b65b',1.8);
    for(let i=0;i<7;i++){c.save();c.translate(-43-i*11,-14+i*.98);c.scale(1-i*.07,1-i*.07);path('M-4 0L0 -5L4 0L0 5Z',null,'#fff2a1',1.5);c.restore();}
    path('M0 -12L151 -12L151 12L0 12Z','#16121a','#ffde90',2);
    for(let x=14;x<140;x+=12){
      c.save();c.translate(x,0);path('M-5 -11L6 -11L-3 11H-14Z','#5d3840','#9c6251');path('M0 -6L5 0L0 6L-5 0Z','#f1b859');c.restore();
    }
    path('M-7 -17L-2 -34L6 -30L13 0L6 30L-2 34L-7 17Z',steel,'#ffc554',2);
    c.save();c.translate(174,0);ring(23,'#d59a39',11);ring(26,'#fff7bd',2);ring(19,'#41220e',2);c.restore();
  }
  c.save();c.setTransform(1,0,0,1,0,0);c.fillStyle='#030308';c.fillRect(0,0,W,H);c.translate(W/2,H*.406);c.scale(s,s);
  c.lineCap='round';c.lineJoin='round';c.globalAlpha=clip(t*7)*clip((2.16-t)*3);
  glow(0,0,520,color(44,.35),.17);
  for(let i=0;i<115;i++){
    let a=rand(i)*tau,r=80+((rand(i+40)*430+t*65)%430);
    let x=r*Math.cos(a),y=r*Math.sin(a);
    c.fillStyle=color(82,.12+.45*rand(i+5));c.beginPath();c.arc(x,y,.4+rand(i+2)*2,0,tau);c.fill();
  }
  const {sin,cos,PI}=Math;
  const growth=ease((t-.05)/(.65+phase*.31)),spin=dir*(t*.45+release*1.35);
  function around(n,angle,fn){
    for(let i=0;i<n;i++){c.save();c.rotate(angle+tau*i/n);fn(i);c.restore();}
  }
  function ink(d,opacity=.44){
    path(d,color(44,opacity),color(72,.66),2);
    path(d,null,color(54,.13),9);
  }
  function filament(d,w=2){path(d,null,color(51,.25),w*5);path(d,null,color(91,.95),w);}
  function petal(){
    ink('M0 0 Q-89 -93 0 -234 Q90 -108 0 0Z');
    path('M0 0 Q-47 -96 0 -234 Q-11 -95 0 0',color(77,.46));
    for(let j=1;j<6;j++)path('M0 '+(-j*29)+' q35 -22 31 -55',null,color(89,.42),1);
  }
  function crescent(){
    ink('M-341 98 C-189 -295 224 -293 371 -26 C182 -264 -172 -177 -341 98Z');
    filament('M-333 94 Q-81 -312 339 -55');
  }
  // Kinetic cut-ins are in weapon / actor coordinates. The pose moves along
  // the strike arc independently of its trail, with a delayed release.
  const sweep=ease((t-.72)/.56),tier=Number(id.match(/_([234])$/)?.[1])||3;
  function pose(x,y,a,z,fn){
    c.save();c.translate(x,y);c.rotate(a);c.scale(z,z);fn();c.restore();
  }
  function lens(x,y,rx,ry,col,angle=0){
    c.beginPath();c.ellipse(x,y,rx,ry,angle,0,tau);c.fillStyle=col;c.fill();
  }
  function coil(r,pitch,col,w,angle=0){
    line(()=>c.ellipse(0,0,r,r*pitch,angle,0,tau),col,w);
  }
  function metal(d,length){
    let g=c.createLinearGradient(-length,0,0,0);
    ['#93b7c9','#27344d','#e9ffff','#556884','#14172c','#8da4bc'].forEach((col,i)=>g.addColorStop(i/5,col));
    path(d,g,color(90),2.3);
    c.save();c.clip(new Path2D(d));c.translate((-1.4+(t*1.35)%1.9)*length,0);
    path('M-72 -220 L-26 -220 L77 220 L43 220Z','#ffffffac');c.restore();
  }
  function handle(length,rad){
    path('M0 '+(-rad)+'h'+length+' v'+rad*2+'H0Z','#101320',color(66),2);
    for(let i=8;i<length-4;i+=14)pose(i,0,0,1,()=>{
      path('M-8 0L0 -'+rad+'L8 0L0 '+rad+'Z',color(28),color(72),1.4);
      path('M-3 0L0 -5L3 0L0 5Z','#fff2bc');
    });
  }
  function palm(){
    ink('M-39 202 C-35 132 -14 89 -33 32 Q-76 -8 -84 -52 Q-80 -66 -68 -52 L-43 -17 L-45 -103 Q-41 -125 -28 -105 L-17 -40 L-15 -134 Q-8 -149 2 -134 L8 -45 L17 -117 Q24 -128 33 -113 L28 -37 L50 -83 Q60 -95 67 -77 Q52 -6 33 25 C22 86 43 148 43 202Z',.84);
    path('M-41 -20Q-2 0 -18 44M-30 -17 Q-4 -28 29 -15M-7 12Q18 7 28 -4M-20 76Q-1 67 21 75',null,color(89,.7),2);
  }
  function styleCut(){
    if(k==='summon'){
      const count=/sg_edo/.test(id)?1:3;
      pose(0,253,0,1,()=>{c.scale(1,.27);seal(386*charge,spin);glow(0,0,258,color(92),.7);});
      for(let j=count-1;j>=0;j--){
        const x=j===0?0:j===1?-221:221,u=ease((t-j*.1)/.8);
        c.save();c.beginPath();c.rect(-450,-520,900,785);c.clip();
        pose(x,491*(1-u)+12+j*12,.036*x/200,j?.72:1,()=>{
          // Wooden sarcophagus, paper ward and a second sliding lid.
          path('M-98 242L-128 -149L-85 -251H85L128 -149L98 242Z','#191522','#c6a271',6);
          for(let side of [-1,1])pose(0,0,0,1,()=>{
            c.scale(side,1);path('M-92 231L-118 -146L-80 -238H0',null,color(67),2.5);
            path('M-103 -119L-71 -169L-30 -184L0 -176L0 232H-83Z','#050411');
          });
          glow(0,-95,179,color(79,.8),.42);
          path('M-84 223 Q-51 170 -79 3 L-42 -34 Q-90 -157 0 -176 Q90 -157 42 -34L80 3Q51 173 84 223Z','#0a0c17');
          for(let side of [-1,1])glow(18*side,-83,9+22*sweep,'#ffffff',.9);
          let open=ease((t-.68-.08*j)/.83);
          pose(134*open,143*open,.27*open,1,()=>{
            c.globalAlpha*=1-.88*open;
            path('M-93 236L-122 -146L-83 -245H83L122 -146L93 236Z','#33202a','#aa7950',4);
            for(let m=-4;m<=4;m++)path('M'+m*21+' -188 q'+17*sin(m)+' 113 0 227 t-6 190',null,'#855537',1.8);
            path('M-21 -135L23 -143L29 37L-17 42Z','#ecdbb9','#d5aa80');
            for(let m=0;m<4;m++)pose(3,-110+m*39,m*.07,.76,()=>path('M-18 2L8 -11L2 12Q-15 19 -13 7L11 7M-2 -18L14 -15',null,'#561c23',4));
          });
        });
        c.restore();
      }
      for(let j=0;j<68;j++){
        const u=(rand(j)+t*.62)%1;
        pose(373*sin(21*j)+u*56,295-662*u,t*4+j,1,()=>{c.globalAlpha*=sin(u*PI);path('M-6 8L-11 -7L9 -4L13 6Z',color(84));});
      }
    }else if(k==='strings'){
      let n=/puppets/.test(id)?27:10;
      for(let j=n-1;j>=0;j--){
        let u=(j+1)/n,x=j?sin(j*2.4)*365*Math.sqrt(u):0,y=j?cos(j*2.4)*297*Math.sqrt(u):21;
        pose(x*(1+release),y-226*(1-growth)+24*sin(j+t*5),.2*sin(j+t*3),j?.25+.28*(1-u):1,()=>{
          for(let side of [-1,1])pose(0,0,0,1,()=>{
            c.scale(side,1);path('M0 -66 Q77 -91 138 172Q83 128 0 163','#630d22',color(66),2);
            let hand=99+58*cos(t*6+j+side);
            filament('M19 -111L-32 -1607M131 '+hand+'L204 -1620',1.25);
            path('M35 -34Q114 -127 131 '+hand,null,'#d59d63',13);
            lens(131,hand,12,16,'#ffe7ca');
          });
          lens(0,-89,49,59,'#f3d9b6');path('M-39 -98L-9 -87 M9 -87L39 -98M-24 -57Q0 -68 24 -57',null,'#291126',9);
        });
      }
    }else if(k==='reaper'){
      pose(0,-64*(1-release),0,.87+.08*sin(t*4),()=>{
        for(let side of [-1,1])pose(0,0,0,1,()=>{
          c.scale(side,1);
          for(let j=0;j<17;j++){
            let d=194+j*12+sin(5*t+j*.3)*27;
            path('M-16 -227 Q'+d+' -360 '+(d-84)+' 0 T'+d+' 338 Q127 224 66 -32 Z',color(63,.11),color(86,.34),1);
          }
          path('M0 -234 Q195 -243 143 -42L161 -64Q160 20 85 48L64 134Q37 167 0 170','#dacdab','#55405b',4);
          path('M52 -169Q136 -241 147 -333Q189 -193 98 -121Z','#d4a467','#ffebc5',3);
          path('M10 -21Q28 -92 126 -89Q97 -11 10 -21Z','#210d24');
          glow(63,-49,36,'white',.9);
          path('M0 10L32 32L0 34M0 61Q47 64 101 31L53 114L0 124','#2e1632');
          path('M37 69L35 155L74 57Z','#fff6da');
          for(let j=0;j<3;j++)path('M12 '+(-183+j*15)+'L65 '+(-155+j*15),null,'#683a46',4);
        });
      });
      pose(-211+404*sweep,225-182*sweep,-.46,1,()=>{metal('M-315 -16Q-180 -44 0 -17V14Q-239 9 -315 -16Z',315);handle(144,13);});
    }else if(k==='portal'){
      const n=/hundred/.test(id)?13:/ancestor/.test(id)?5:3;
      for(let j=n;j>0;j--){
        let u=(j-t*1.8+n)%n;
        pose(0,60+u*5,spin*.07,1.27/(1+u*.48),()=>{
          c.globalAlpha*=.97-u/n*.68;
          path('M-192 243L-170 -183M192 243L170 -183M-251 -109H251',null,color(33),34);
          path('M-187 243L-165 -183M187 243L165 -183M-251 -96H251',null,color(80),3);
          path('M-307 -244 Q0 -179 307 -244L272 -195Q0 -140 -272 -195Z','#150f1d',color(80),4);
          path('M-169 -124Q0 -20 169 -124',null,'#fedb8a',6);
          for(let m=-2;m<=2;m++)pose(m*63,-76-m*m*5,sin(t*6+m)*.29,1,()=>path('M-8 0L5 0L-3 19L13 17L6 54L1 28L-17 27Z','#fff7ce'));
        });
      }
    }else if(k==='reverse'||k==='diamond'){
      if(k==='diamond'){
        for(let s of [-1,1])pose(0,0,0,1,()=>{
          c.scale(s,1);for(let j=0;j<5;j++){
            let n=ease((t-j*.07)/.7);
            pose(0,0,j*.63-1.08,n,()=>ink('M0 0L120 -19L187 7L308 -26L358 19L303 -6L176 34L112 8Z'));
          }
        });
        path('M0 -186L92 0L0 186L-92 0Z','#310656','#ffdefa',5);glow(0,0,146,'white',.88);
      }else{
        seal(335,-spin);around(4,spin,()=>{c.translate(0,-230+release*210);seal(93,t*2);});
        lens(0,0,48+sweep*209,48+sweep*209,'#07040b');
        ring(48+sweep*209,color(88),5);
      }
    }else return false;
    return true;
  }
  function weaponCut(){
    if(k==='sabre'||k==='staff'||k==='scythe'){
      const short=/tanto/.test(id),wide=/nodachi|sw_|ishigami/.test(id),staff=k==='staff',sickle=k==='scythe';
      const pierce=/a1/.test(id)&&short||/kusanagi/.test(id),spinHit=staff&&/a0/.test(id)||sickle&&/a1/.test(id);
      const angle=dir*(spinHit?t*(3+tier*.49):pierce?.43:(wide?-.4:-1.42)+(wide?1.98:2.35)*sweep+.31*release);
      const pivot=pierce?308-377*sweep:0;
      pose(pivot,0,angle,1,()=>{
        if(pierce){
          for(let j=0;j<21;j++)path('M-235 0Q-63 '+(rand(j)*110-55)+' 603 '+(130*sin(j+t*6)),null,color(72,.43),2);
        }else{
          for(let j=0;j<19;j++){
            let r=300+rand(j)*72;
            line(()=>c.arc(0,0,r,PI,PI-dir*(.56+rand(j)*2),dir>0),color(72,.28),1+rand(j)*6);
          }
        }
        if(staff){
          metal('M-335 -19H335V19H-335Z',340);
          pose(-143,0,0,1,()=>handle(286,20));
          for(let side of [-1,1])pose(314*side,0,0,1,()=>{
            path('M-28 -27H28V27H-28Z','#9a5324','#fff4ac',3);glow(0,0,118,'#fff2a1',.84);
          });
        }else if(sickle){
          pose(-184,0,0,1,()=>handle(509,12));
          metal('M-224 41Q-226 -271 160 -249Q-172 -193 -111 57Z',242);
          filament('M-111 57Q-166 -189 160 -249');
          path('M-230 44Q-229 -180 1 -239',null,'#f64052',7);
        }else{
          c.translate(100,0);
          c.scale(short?.76:1,wide?2.45:1.28);
          metal('M-461 -61Q-277 -22 0 -19L0 12Q-411 10 -461 -61Z',461);
          path('M-460 -61Q-325 -20 0 -9V10Q-342 -9 -460 -61Z','#eefbffbe');
          filament('M-460 -60Q-389 5 0 12',2);
          c.scale(1,wide?.49:1);handle(short?128:191,12);
          lens(1,-2,14,54,'#221b19');coil(62,.23,'#f4c070',4,PI/2);
          for(let j=0;j<8;j++)lens(-45-j*22,-4-j*1.7,2,2,'#0d2442');
          glow(-378,-30,73,'white',.74);
        }
      });
      if(/chakra|chokuto|kiba/.test(id))pose(pivot,0,angle,1,()=>{
        for(let j=0;j<7;j++){
          let d='M100 0';
          for(let i=0;i<17;i++)d+=' L'+(97-i*(29+9*sweep))+' '+(sin(i*4+j+t*15)*35+rand(i+j)*21);
          filament(d,1.3);
        }
      });
      if(/flurry|katana_a1|tanto_a0|shichi/.test(id)){
        for(let j=0;j<tier*4;j++)pose(0,(rand(j)-.5)*414,rand(j+1)*PI,ease((t-.05*j)*3),()=>{
          filament('M-407 0Q17 -34 395 0',1+rand(j)*2);
        });
      }
    }else if(k==='fan'){
      pose(0,289,dir*(.49-sweep*.95),1,()=>{
        if(/gunbai/.test(id)){
          pose(0,19,-PI/2,.83,()=>handle(218,23));
          path('M0 0C-160 0 -246 -98 -162 -274C-284 -603 278 -604 162 -274C256 -60 86 0 0 0Z','#3c2342','#f9d99f',7);
          for(let j of [-384,-167])pose(0,j,0,1,()=>{ring(89,color(79),3);seal(61,spin*3);});
        }else{
          let n=24,u=.16+growth*1.12;
          for(let j=-n;j<n;j++){
            let a=u*j/n,b=u*(j+1)/n;
            path('M0 0L'+(440*sin(a))+' '+(-440*cos(a))+'L'+(440*sin(b))+' '+(-440*cos(b))+'Z',j%2?'#ded2ab':'#fff3cb','#704534',1);
          }
          for(let j=-1;j<=1;j++)pose(0,0,j*u*.63,1,()=>{
            c.translate(0,-328);lens(0,0,53,53,color(28));ring(41,'#ffe9b6',3);
          });
        }
        for(let j=0;j<tier*3;j++)line(()=>c.arc(0,0,361+((j*47+t*330)%269),PI+.32,6),color(85,.48),1+j%4);
      });
    }else if(k==='star'||k==='needle'){
      if(k==='star'){
        function star(){
          around(4,spin*6,()=>metal('M-45 0Q-173 -102 -114 -226Q-104 -98 42 -37L36 18Z',140));
          lens(0,0,53,53,'#0e1323');ring(52,'#d7eaff',4);ring(27,'#8796b7',4);
        }
        for(let j=8;j>=0;j--)pose(j?290*cos(j*2.39+spin):0,j?290*sin(j*2.39+spin):0,j,j?.21:1.12+release*.44,star);
      }else if(/sw_nui/.test(id)){
        for(let j=-4;j<=4;j++)filament('M-245 '+j*67+' Q0 '+(j*77+sweep*131)+' 245 '+j*67+' Q316 '+(j*67+55)+' -245 '+(j*67+67),1.25);
        pose(16,-80,spin,1,()=>{metal('M-345 0L214 -8Q298 0 214 8Z',345);lens(222,0,14,3,'#161528');});
      }else for(let j=0;j<18*tier;j++){
        let u=(rand(j)+t*.76)%1;
        pose(726*(rand(j+4)-.5),-424+u*871,/a1/.test(id)?1.5+cos(j+t)*1.23:1.05,.36+.65*rand(j+7),()=>{
          path('M-210 0L0 -3L79 0L0 3Z','#bbc8db','#f9ffff',1.2);
          path('M-368 0H-84',null,color(74,.36),2);
        });
      }
    }else if(k==='fist'){
      let n=/lariat|pincer|cj_tai/.test(id)?2:/a0/.test(id)?tier:1;
      for(let j=n-1;j>=0;j--){
        const u=ease((t-.12*j)/.91);
        pose((j%2?1:-1)*(n>1?132:0),j*61+300*(1-u),dir*.37-.6*sweep,(.45+.73*u)*(n>1?.66:1),()=>{
          path('M-119 306Q-104 134 -171 -2L-110 -140L149 -92L146 115L98 290','#411f26',color(74),5);
          for(let m=-2;m<2;m++)pose(m*76+35,Math.abs(m)*16-69,m*.13,1,()=>{
            ink('M-39 47Q-54 -99 -23 -111Q27 -123 39 -87L38 44Q23 70 -39 47Z',.95);
            path('M-24 -35Q9 -28 28 -37 M-12 -27L17 -23',null,color(90),3);
          });
          ink('M-154 114Q-219 5 -118 -4Q-9 -23 20 24Q13 64 -69 51L-82 109Z',.96);
          for(let m=0;m<3;m++)coil(190+89*m,.76,color(87,.7),3);
        });
      }
    }else if(k==='streak'){
      for(let j=0;j<5;j++)pose((j%2?1:-1)*(1-ease((t-j*.12)/.5))*524,j*75-162,-.52+sin(j)*.41,1,()=>{
        crescent();glow(-311,69,69,'white',.82);
      });
    }else return false;
    return true;
  }
  function spiritCut(){
    if(k==='beam'){
      const n=/tempest/.test(id)?13:/typhoon/.test(id)?6:4;
      for(let j=0;j<n;j++){
        let y=sin(j*3.4+t*6)*393;
        filament('M-453 '+(y*.41)+' Q-148 '+y+' 0 0 T468 '+(y*.69),j?2:8);
      }
      glow(0,0,160,'white',.85);
    }else if(k==='breaker'){
      for(let j=0;j<6;j++)pose(120*(sweep-.5)+j*31,-177+j*81+sin(j+t*4)*35,0,1,()=>{
        c.scale(dir*(.7+phase*.6),.83);
        path('M-723 196Q-385 184 -290 -38C-244 -171 20 -248 78 -43Q-16 -138 -51 -64C-162 153 261 88 712 130L712 390H-730Z',color(17),color(88),5);
        for(let l=0;l<11;l++)path('M-401 150Q-246 '+(-247+l*8)+' 16 -123',null,color(72,.36),2);
        for(let l=0;l<40;l++)lens(35+rand(l)*122,-83+sin(t*3+l)*57,rand(l)*6,rand(l)*9,color(91,.77));
      });
    }else if(k==='fang'||k==='wyrm'||k==='shark'){
      const count=/twin|water_water|fire_fire|_lightning_lightning/.test(id)?2:/three_headed/.test(id)?3:1;
      for(let j=count-1;j>=0;j--){
        const x=(j-(count-1)*.5)*246;
        if(k==='shark'){
          pose(390*(1-growth)-330*release,63*sin(t*4),-.27+.45*sin(t*4),1,()=>{
            path('M-341 47Q-323 -59 -69 -68L32 -204L27 -64Q160 -38 212 17Q301 9 328 -106L318 66L363 139L215 57Q41 110 -26 81L37 184L-121 94L-257 113L-214 63Z','#16506c',color(82),4);
            path('M-313 51Q-94 15 153 68L-39 85L-121 73L-257 113L-209 66Z','#d7ecf7');
            for(let i=0;i<8;i++)path('M'+(-303+i*12)+' 53l8 24 6 -23Z','white');
            for(let i=0;i<5;i++)path('M'+(-133+i*12)+' 0q-9 24 4 41',null,'#021422',4);
            glow(-248,20,29,'#fff',.87);
            for(let m=0;m<9;m++)path('M-299 47Q33 '+(-73-11*m)+' 503 '+(41+sin(t+m)*92),null,color(89,.43),2);
          });
        }else pose(x,86*sweep-49+j*14,.15*sin(t*3+j),(.88+.43*release)*(count>1?.59:1),()=>{
          for(let side of [-1,1])pose(0,0,0,1,()=>{
            c.scale(side,1);
            for(let m=0;m<14;m++){
              let bend=66*sin(m*.41+4*t);
              path('M71 121Q261 '+(-52+m*6)+' '+(204+m*9+bend)+' -353Q211 -128 92 -86Z',color(58,.09),color(81,.4),1.2);
            }
            path('M0 -98L101 -166L177 -272Q204 -133 162 -73L235 -44L171 -18L196 4L114 79L38 163L0 179','#0b1725',color(82),3);
            path('M9 -29Q82 -106 156 -39L105 -21L140 -13L53 38L58 83L5 79',color(42),color(77),2);
            path('M28 -8L112 -36Q72 16 28 -8Z','#ffffea');
            path('M1 43Q47 27 53 49L0 82M31 108L66 91L33 156Z','#ecf6ff');
            glow(67,-15,46,'white',.91);
            if(k==='wyrm'){
              ink('M25 -55Q42 -176 18 -279L67 -219L79 -319Q137 -188 92 -116Z');
              for(let m=0;m<6;m++)path('M29 79Q162 '+(211+m*7)+' 255 '+(91+58*sin(t*4+m*.4)),null,color(86,.8),2);
            }
          });
        });
      }
    }else if(k==='inkwash'||k==='shade'||k==='steam'){
      for(let j=0;j<20;j++){
        let u=(rand(j)+t*.51)%1;
        let x=370*sin(j*27),b=93*sin(j*2+t*4);
        pose(x,443-u*518,spin*.19,.46+rand(j),()=>{
          c.globalAlpha*=sin(PI*u);
          if(k==='steam'){
            for(let m=0;m<6;m++)lens(b*.35*sin(m+u*5),-m*74,38+m*14,71,color(87,.12));
          }else{
            path('M-21 330 C-240 -97 '+b+' -76 '+b+' -399 Q108 -126 21 38L41 330Z',k==='shade'?'#080711':color(25,.8),color(73),2);
            if(k==='shade')pose(b,-398,.08*sin(j+t),.47,palm);
            else for(let m=0;m<9;m++)lens(b+78*sin(j+m),-427+175*rand(j+m),9*rand(m+1),28*rand(m+1),color(79,.63),b*.01);
          }
        });
      }
    }else if(k==='reach'){
      around(/kurama/.test(id)?9:16,spin,()=>{
        c.translate(0,-201-59*sweep);c.scale(.79,1.08);palm();
      });glow(0,0,220,'white',.9);
    }else if(k==='orbs'||k==='confluence'||k==='orbit'){
      let n=k==='confluence'?5:/scorch/.test(id)?4:9;
      for(let j=0;j<n;j++){
        let a=t*3+tau*j/n,r=k==='orbit'?273:255-193*sweep+351*release;
        const tone=k==='confluence'?[17,51,124,206,277][j]:hue;
        pose(0,0,a,1,()=>{
          if(k==='orbit'){
            coil(291,.4,color(66,.45),4,a);filament('M220 -184 Q357 3 186 195',3);
          }else{
            let col='hsl('+tone+',96%,69%)';
            line(()=>c.arc(0,0,r,-.64,0),col,2);
            glow(r,0,95,col,.36);lens(r,0,45,45,k==='orbs'&&!/scorch/.test(id)?'#040411':col);
            lens(r-16,-11,11,7,'#fdfdffba');
          }
        });
      }
      if(k==='orbit')pose(0,0,.24,.89,palm);
    }else if(k==='chime'){
      for(let j=-4;j<=4;j++)pose(j*82,-420,sin(t*4+j)*.11,j?.87:1.28,()=>{
        let y=372-115*sin(j*2);
        filament('M0 0V'+y,1.8);
        c.translate(0,y);
        path('M-68 43Q-56 34 -43 -28Q0 -96 43 -28Q56 34 68 43Z','#a67b2f','#fff7a6',3);
        lens(0,42,66,15,'#2c1f1b');lens(0,47,14,16,'#ffe399');
        for(let l=0;l<3;l++)coil(54+((t*162+l*45)%135),.4,color(85,.66),1.4);
      });
    }else if(k==='detachment'){
      for(let j=0;j<3;j++){
        let pts=[],a=spin*(j+1),size=119+49*j+57*release;
        for(let i=0;i<8;i++){
          let x=(i&1?1:-1)*size,y=(i&2?1:-1)*size,z=(i&4?1:-1)*size;
          pts.push([cos(a)*x-sin(a)*z,y*.77+(.39*sin(a)*x+.39*cos(a)*z)]);
        }
        for(let i=0;i<8;i++)for(let m of [1,2,4])if(!(i&m))filament('M'+pts[i]+'L'+pts[i|m],1.7);
      }
      glow(0,0,176,'white',.98);
    }else if(k==='ward'||k==='mirror'){
      around(k==='ward'?8:12,spin,i=>{
        c.translate(0,-243+86*sweep-192*release);c.scale(1,.83+.17*cos(t*6+i));
        path('M-80 -74L0 -179L80 -74L52 76L0 117L-52 76Z',color(26,.91),color(81),3);
        path('M-69 -68L0 -141L68 -68L0 80Z',color(68,.36),color(84),1.5);
        if(k==='mirror')path('M-58 -54L9 -127L40 -94L-39 21Z','#ffffffa8');
        else path('M0 83V-139 M-52 -47L0 -10L52 -47',null,color(90),4);
      });
      if(k==='mirror')glow(0,0,95,'white',.67);
    }else if(k==='fall'||k==='eruption'){
      for(let j=0;j<143;j++){
        let u=(rand(j)+(k==='fall'?1.3:.68)*t)%1,x=(rand(j+1)-.5)*800;
        if(k==='fall'){
          let y=-560+u*927,d=43+rand(j+2)*141;
          pose(x,y,/earth_fire|asagiri/.test(id)?.28:.03*sin(t*5+j),1,()=>{
            path('M-2 0L0 -'+d+'L7 0Z',color(74,.69));lens(0,0,4,8,color(92,.84));
          });
        }else{
          let y=270-620*4*u*(1-u)*rand(j+3);
          pose(x*u,y,j+u*11,rand(j+8),()=>{
            path('M-11 0L-3 -18L25 -7L22 11L-8 9Z','#5d1a19','#ffb451',3);
            glow(0,0,33,'#fff1c8',.52);
          });
        }
      }
      pose(0,277,0,1,()=>{for(let j=0;j<10;j++)coil((220*t+37*j)%382,.23,color(82,.59),3);});
    }else if(k==='petalfall'||k==='swarm'||k==='magnet'){
      for(let j=0;j<145;j++){
        let u=(rand(j)+t*.38)%1,a=j*2.39+spin*2,r=97+289*u;
        pose(k==='petalfall'?371*sin(a):r*cos(a),k==='petalfall'?u*871-435:r*sin(a),a+t*4,.36+rand(j+14),()=>{
          if(k==='swarm'){
            lens(0,0,8,15,color(71));
            for(let m of [-1,1])lens(m*10,-8,6,9+8*sin(j+t*22),color(89,.77),m*.76);
          }else if(k==='magnet'){
            c.rotate(-t*4);path('M-126 0L0 -8L28 0L0 8Z',color(39),color(81),1.3);
          }else path('M0 0Q-26 -21 -7 -37L0 -28L8 -38Q28 -16 0 0Z',color(79),color(90));
        });
      }
    }else if(k==='moon'){
      lens(0,0,210,210,color(24));
      for(let j=1;j<=4;j++)pose(0,0,0,j*.25,()=>{ring(210,color(81),4);around(3,spin*j,()=>{lens(0,210,19,19,'#09051c');path('M0 191Q40 197 33 164Q59 233 0 229','#09051c');});});
      for(let j=0;j<15;j++)pose(0,146+j*13,0,1,()=>lens(sin(t+j*2)*223,0,293,15,'#090919a1'));
      glow(0,0,89,color(97),.62);
    }else if(k==='tree'){
      // Reentrant branch drawing keeps the root stationary in the wind.
      function branch(depth,n){
        let length=63+26*depth;
        if(!depth){pose(0,0,sin(n+t),.35,petal);return;}
        path('M0 0Q-15 '+(-length*.45)+' 0 '+(-length),null,color(21),depth*14);
        path('M0 0Q-15 '+(-length*.45)+' 0 '+(-length),null,color(72),depth*2);
        for(let s of [-1,1])pose(0,-length,s*(.42+.18*sin(t*3+n)),.96,()=>branch(depth-1,n*3+s));
      }
      pose(0,278,spin*.05,1,()=>branch(5,7));
    }else return false;
    return true;
  }
  // Hard enamel over a narrow, warm core. Cache the outlines across all spears in this frame.
  function marrowCut(){
    const shaft=new Path2D('M-28 17 Q-45 0 -19 -28 C-8 -110 -41 -177 0 -364 Q8 -300 21 -215 Q27 -169 14 -75 Q10 -34 26 -18 Q41 9 20 17 Q1 9 -28 17Z');
    const ridge=new Path2D('M0 -357 Q-11 -180 -5 -89 Q1 -38 -14 -16 Q14 -31 8 -109 Q6 -236 0 -357');
    function ivory(){
      let g=c.createLinearGradient(-30,0,29,0);
      ['#493447','#987379','#edd4b8','#ffffed','#eee3d7','#9e8593','#493447'].forEach((v,j)=>g.addColorStop(j/6,v));
      return g;
    }
    function spike(x,y,a,w,h){
      if(h<=.002)return;
      pose(x,y,a,1,()=>{
        c.scale(w,h);c.fillStyle=ivory();c.fill(shaft);c.strokeStyle='#fff4d8';c.lineWidth=1.6;c.stroke(shaft);
        c.fillStyle='#88585f65';c.fill(ridge);
        if(w>.46)path('M-19 -13Q-5 -20 -10 -99 M-12 -152Q-16 -224 -2 -313 M16 -174L11 -81 M-21 -4 Q-3 -16 21 1',null,'#fffada',2);
      });
    }
    function cage(u){
      glow(0,-35,365,'#ffb07955',.2);
      for(let j=0;j<11;j++)pose(0,-244+j*43,0,.68+.23*sin(j*.32),()=>{
        c.globalAlpha*=.78*ease(u-j*.078);
        path('M-28 -27 Q0 -15 28 -27 L23 -7 Q60 -17 54 -4 L22 11 L30 23 Q0 35 -30 23 L-22 11 L-54 -4 Q-60 -17 -23 -7Z',ivory(),'#eec6a9',2);
        path('M-15 -12L0 15L15 -12Q0 0 -15 -12','#65384688');
      });
      for(let j=0;j<5;j++)for(let side of [-1,1]){
        const v=ease(u-j*.22),span=.74+.32*sin(j*.84);
        pose(0,-221+j*87,0,1,()=>{
          c.scale(side*span,.87);c.globalAlpha*=v;
          path('M15 -8C116 -79 277 -34 290 50Q254 9 202 12 Q88 -10 17 18Z','#715663','#d8b8ac',2);
          c.translate(100*(1-v),0);c.rotate((v-1)*.25);
          const tip=31+8*(j-2)**2;
          const rib='M235 -34 C371 5 300 119 '+tip+' '+(96-12*j)+' Q'+(tip+21)+' '+(60-12*j)+' 130 '+(57-11*j)+' C283 36 286 10 235 -34Z';
          let g=c.createLinearGradient(0,-32,0,107-6*j);
          ['#624250','#c6a9a0','#fff4dc','#ccb2aa','#856270'].forEach((v,i)=>g.addColorStop(i/4,v));
          path(rib,g,'#f9eee2',2);
          path('M258 -14 Q371 53 '+(tip+28)+' '+(75-12*j),null,'#fff9e6aa',2.5);
        });
      }
    }
    if(k==='ribs'){cage(2.4*t);return;}
    if(k==='fern'||k==='marrow'){
      const rows=k==='fern'?9:6;
      for(let j=0;j<rows;j++){
        const d=(j+1)/rows,n=31-j*2;
        for(let i=0;i<n;i++){
          let q=i+36*j,x=((i+rand(q))/n-.5)*960;
          const u=ease((t-d*.84-rand(q+8)*.21)/.39);
          c.save();c.globalAlpha*=.23+.77*d;
          let h=k==='fern'?.44+d*.46:.71+d;
          spike(x,-155+d*530+rand(q+4)*38,(rand(q+9)-.5)*(k==='fern'?.43:.88),.17+d*d*.93,(.6+rand(q+45)*.7)*u*h);
          c.restore();
        }
      }
      return;
    }
    if(k==='larch'||k==='knuckles'){
      if(k==='larch'){
        for(let j=0;j<3;j++)around(13-j*3,j*1.41+t*.09,i=>spike(0,-13,0,1-.16*j,(1.13-.29*j)*ease((t-.21*j-rand(i)*.27)/.49)));
      }else for(let j=-1;j<=1;j++)spike(65*j,245-193*sweep,j*.18,.91,growth*(.7-.18*Math.abs(j)));
      return;
    }
    if(k==='clematis'){
      // Reorient each vertebra along the travelling bend in the whip.
      for(let i=0;i<34;i++){
        const v=i/33,b=v*8-t*5,dx=186*cos(b)*8;
        pose(186*sin(b)-110+release*107,344-v*713,Math.atan2(dx,713),ease(t*2-v)*.87,()=>{
          path('M-17 11L-42 -16L-13 -6L-7 -26L8 -26L13 -6L42 -16L17 11L0 19Z',ivory(),'#e8cdb5',1.6);
          lens(0,0,7,9,'#744451');
        });
      }
      pose(145,311-146*release,.23,1,()=>{
        spike(0,0,0,3.8,1.37*sweep);
        for(let i=0;i<10;i++){
          const v=(i+t*7%1)/10,r=87*(1-v);
          pose(0,-478*v*sweep,0,sweep,()=>coil(r,.24,'#86646a',5,-.35));
        }
      });return;
    }
    if(k==='willow'){c.save();c.globalAlpha*=.58;cage(2*t);c.restore();}
    const n=k==='camellia'?5:k==='willow'?4:1;
    for(let i=0;i<n;i++){
      let u=clip((t-i*.244)/.76);
      if(!u)continue;
      c.save();
      if(n===1)spike(-119+release*134,310-release*217,.38+.73*release,1.91,growth*1.72);
      else{
        const willow=k==='willow';
        c.rotate(i*2.35);
        c.globalAlpha*=Math.sin(PI*u);
        if(willow){
          c.rotate(-1.3+u*2.6);
          path('M0 -318Q-335 -303 -325 93 Q-265 -249 0 -290Z','#fff2ddbb');
          for(let j=-1;j<=1;j++)spike(j*48,147,j*.17,.73,1.14);
        }else{
          path('M-450 30Q-15 -25 449 -8Q-45 1 -450 30Z','#fffdfa');
          spike(-643+u*942,0,PI/2-.06,.82,1.3);
        }
      }
      c.restore();
    }
  }
  c.save();
  c.scale(.16+.84*growth,.16+.84*growth);
  // Vary the approach, tempo and follow-through even between weapon ranks.
  const arc=(phase-.5)*.51;
  c.rotate(arc*(1-growth+release)+dir*.07*sin(t*(tier+1)+phase*tau));
  c.translate(arc*(1-growth)*380,arc*112*release);
  if(/wn_/.test(id))c.scale(.75+tier*.067,.75+tier*.067);
  if(['ivoryBlade','knuckles','ribs','willow','larch','clematis','camellia','marrow','fern'].includes(k)){
    c.restore();marrowCut();
  }else if(k==='facets'){
    const shell=/prison|armour|six_red/.test(id),n=shell?6:/shard/.test(id)?1:13;
    around(n,n===1?.4:spin*.46,i=>{
      const r=shell?288-152*release:84+167*release;
      c.translate(0,n===1?150:-r);c.scale(1,n===1?1.7:1);
      path('M0 -234L63 -57L47 53L0 87L-47 53L-63 -57Z',color(33,.83),color(91),3);
      path('M0 -231L-12 -37L-62 -57Z M-12 -37L46 53L0 86Z',color(83,.79));
      filament('M0 -233L-12 -37L63 -57M-12 -37L0 86');
    });c.restore();
  }else if(styleCut()||weaponCut()||spiritCut()){
    c.restore();
  }else if(['lotus','mandala','eclipse','wings','ice','stone','roots','sand','wave','fire','gale','bolt','claw','impact','chains','volley','blade'].includes(k)){
    glow(0,0,350,color(68,.56),.23);
    if(k==='lotus'||k==='mandala'){
      if(k==='mandala'){seal(315,spin);c.scale(.79,.79);}
      for(let j=0;j<3;j++){
        c.save();let z=(1-j*.25)*(.85+.31*growth+.08*sin(4*t+j)+release*.32);
        c.scale(z,z);around(7+seed%5,spin*(j%2?-1:1)+j,petal);c.restore();
      }
      glow(0,0,123,'white',.87);
    }else if(k==='eclipse'){
      c.rotate(spin*.18);c.scale(1,.22+.78*growth);
      for(let j=0;j<9;j++){
        c.save();c.rotate(j*.32+spin);c.scale(1+j*.047,.67);
        line(()=>c.arc(0,0,195,t+j,t+j+4),color(68,.56),2);c.restore();
      }
      ink('M-374 0 Q-23 -309 374 0 Q28 317 -374 0Z');
      c.fillStyle='#070317';c.beginPath();c.arc(0,0,145,0,tau);c.fill();
      around(80,spin*2,i=>{let l=35+rand(i)*56;path('M0 -139 l4 '+l,null,color(65,.78),2);});
      ring(142,color(92),3);ring(53,color(66),2);glow(-45,-68,34,'white',.68);
    }else if(k==='wings'){
      for(let j=24;j>=0;j--){
        c.save();let a=j*2.4+spin,r=j?(110+rand(j)*265)*(1+release):0;
        c.translate(r*cos(a),r*sin(a));c.rotate(j?sin(a):0);
        let z=j?.08+.14*rand(j):1;
        c.scale(z,z);for(let side of [-1,1]){
          c.save();c.scale(side*(.62+.38*cos(t*12+j)),1);
          ink('M0 0 C56 -130 370 -302 308 -117 Q290 -35 157 6 C307 74 105 264 0 0Z',.68);
          for(let l=0;l<8;l++)path('M0 0 Q129 -46 '+(285-l*16)+' '+(-166+l*43),null,color(88,.66),2);
          c.restore();
        }c.restore();
      }
    }else if(k==='sand'){
      for(let j=0;j<8;j++){
        c.save();let side=j%2?1:-1;c.scale(side,1);c.translate((1-growth)*380,-68+j*43-107*release);
        let d='M-438 88 C-330 -165 -139 '+(-301+j*23)+' 76 -168 Q-54 -189 16 -89 C135 63 226 66 440 -2 L445 185H-440Z';
        let g=c.createLinearGradient(0,-201,0,124);g.addColorStop(0,'#ffecaf');g.addColorStop(.21,'#be7631');g.addColorStop(.68,'#48200f');g.addColorStop(1,'#130807');
        path(d,g,'#ffcd79',2);
        for(let l=0;l<9;l++){
          c.translate(0,4);path('M-414 78 Q-268 -194 -27 -159',null,color(89,.28),1.2);
        }
        for(let l=0;l<96;l++){
          let u=(rand(l+j*97)+t*.7)%1;
          c.fillStyle=color(65+rand(l)*30,1-u);
          c.beginPath();c.arc(-295+u*533,-120-142*sin(u*PI)+rand(l)*105-43*u,rand(l+9)*3,0,tau);c.fill();
        }c.restore();
      }
    }else if(k==='stone'){
      for(let j=0;j<13;j++){
        c.save();let x=(j%2?1:-1)*Math.floor((j+1)/2)*53;
        c.translate(x,320);c.scale(.65+rand(j)*.41,(.91+rand(j+1)*.34-Math.abs(x)*.0019)*ease((t-j*.025)/.77)+.001);
        let rock='M-96 0L-112 -237 -89 -281 -94 -325 -52 -395 -46 -476 -6 -542 16 -528 29 -451 69 -407 54 -334 96 -312 100 0Z';
        path(rock,'#592e1c','#ffbe71',2);
        path('M-6 -542L16 -528 29 -451 69 -407 21 -380 -24 -242 7 -432Z','#f1a762');
        path('M-6 -542L-46 -476 -52 -395 -94 -325 -25 -387Z','#a8653d');
        for(let m=0;m<14;m++){
          let y=-374+rand(j*16+m)*310;
          path('M-72 '+y+' l42 -22 22 7 69 -28 -52 38 -34 -8Z',color(14,.64));
        }
        c.restore();
      }
    }else if(k==='ice'||k==='roots'){


      for(let j=-6;j<=6;j++){
        c.save();let a=j*.185,h=(475-29*Math.abs(j)+rand(j+20)*115)*ease((t-.04*Math.abs(j))/.76);
        c.translate(0,270);c.rotate(a+sin(t*3+j)*.035);c.scale(k==='stone'?1.5:.94,h/490+.001);
        if(k==='roots'){
          ink('M-65 0 C135 -190 -126 -320 28 -546 C-24 -327 157 -241 51 0Z',.94);
          for(let l=0;l<8;l++){c.translate(6,0);path('M-29 0 C89 -246 -70 -322 0 -463',null,color(82,.62),2);}
          {c.translate(-30,-301);c.rotate(-.8);c.scale(.34,.82);petal();}
        }else{
          let tip=k==='ice'?-515:-373;
          ink('M-55 0 L-49 -332 L0 '+tip+' L53 -322 L57 0Z',.85);
          path('M0 '+tip+' L-15 -273 L-55 0 L-49 -332Z',color(87,.7));
          filament('M-49 -332 L-15 -273 L53 -322 M-15 -273 L12 0',1.3);
          for(let m=0;m<8;m++)path('M-47 '+(-rand(j*8+m)*287)+' l74 -61',null,color(95,.36),1);
        }c.restore();
      }
    }else if(k==='wave'||k==='fire'||k==='gale'){
      let n=k==='fire'?10:k==='wave'?4:7;
      around(n,spin*(k==='gale'?3:1),i=>{
        c.rotate(.1*sin(i+t*5));let z=.78+.22*sin(i*8+t*4)+.11*rand(i)+release*.62;c.scale(z,z);
        if(k==='fire'){
          let bend=67*sin(i+8*t);
          ink('M-77 -44 Q-119 -174 -20 -264 Q-28 -204 4 -203 Q58 -282 '+bend+' -409 C178 -250 4 -157 38 -89Z',.65);
          path('M-47 -72 Q-61 -163 15 -216 Q-7 -164 41 -111Z','#ffcd57');
        }else{
          ink('M-102 5 C-397 -273 139 -481 245 -229 C163 -318 -16 -234 54 -151 C-33 -219 -153 -116 -102 5Z');
          for(let j=0;j<22;j++){
            c.rotate(.008);path('M-99 0 Q-246 '+(-239-j*6)+' 117 -297',null,color(86,.14+.32*rand(j)),1.6);
          }
          if(k==='wave')filament('M-123 -263 C-21 -401 155 -296 189 -231 C98 -296 74 -186 20 -206 Q60 -234 17 -242');
        }
        for(let l=0;l<36;l++){let u=(rand(i*55+l)+t*.46)%1;
          c.fillStyle=color(90,1-u);c.beginPath();c.arc(159+u*204,-229+rand(l)*73-u*92,(k==='sand'?2:5)*rand(l),0,tau);c.fill();}
      });
      if(k==='fire'){glow(0,0,240,'#ffec93',.95);glow(0,0,100,'white',.9);}
    }else if(k==='bolt'){
      around(9,spin,i=>{
        let d='M0 0';for(let j=1;j<=16;j++){
          let x=sin(j*.8+i+t*9)*30+rand(j*7+i)*49,y=-j*25;
          d+=' L'+x+' '+y;if(j%4===0)path('M'+x+' '+y+' l42 -21 -7 -12 47 -64',null,color(78,.76),1.6);
        }filament(d,i%3?1.4:4);
      });glow(0,0,180,'white',.92);
    }else if(k==='chains'){
      let snake=/a0/.test(id),circle=/a1/.test(id);
      around(snake?2:circle?4:5,spin,i=>{
        for(let j=0;j<17;j++){
          c.save();let u=j+t*5%1;
          if(circle){c.rotate(u*.098);c.translate(0,-283+release*146);c.rotate(PI/2);}
          else{let width=snake?115:41;c.translate(width*sin(u*.4+t),-26*u);c.rotate(Math.atan(width*.4*cos(u*.4+t)/26));}
          c.scale(.58+.41*cos(j*PI+t*6),1);
          line(()=>c.ellipse(0,0,14,24,0,0,tau),color(45),9);line(()=>c.ellipse(0,0,13,23,0,0,tau),color(93),3);c.restore();
        }
      });
    }else if(k==='volley'){
      around(8+tier*3,spin,i=>{
        let u=(rand(i)+t*.66)%1;
        if(/a0/.test(id)){c.rotate(-spin-i*tau/(8+tier*3));c.translate(-389+778*rand(i+11),-441+893*u);c.rotate(PI+.27);}
        else{c.translate(0,-388*u);c.rotate(.43);}
        c.scale(.53+u,.53+u);
        path('M0 -123 L-15 -24 L0 0 L15 -24Z','#20243a',color(82),2);
        path('M0 -123 L-15 -24 L0 0Z','#e7efff');filament('M0 0V47');c.translate(0,53);ring(8,color(81),3);
      });
    }else if(k==='impact'){
      around(45,spin,i=>{let y=-(110+rand(i)*186)*(1+release);path('M0 '+y+' l-6 -116 16 -75Z',color(81,.67));});
      for(let j=0;j<6;j++)ring(14+280*((j/6+t*1.3)%1),color(83,.52),2);
      glow(0,0,282,'white',.96);
    }else{
      let n=k==='claw'?3:2+seed%5;
      for(let i=0;i<n;i++){
        c.save();let u=ease((t-.09*i)/.5);c.rotate(k==='claw'?-.72:spin+i*2.4);
        c.translate(500*(1-u),k==='claw'?40+i*72:76);c.globalAlpha*=u;crescent();c.restore();
      }
    }
    c.restore();
  }else if(k==='flash'||k==='seal'){
    c.restore();

    c.save();c.globalAlpha*=ease((t-.18)/.48)*(1-release*.65);
    seal(217+release*150,-t*.47);
    c.restore();
    if(k==='flash'){
      const u=ease((t-.03)/.73),v=ease((t-1.21)/.44);
      c.save();c.translate((1-u)*620-v*810,(u-1)*280+v*240);c.rotate(-.43+(1-u)*5.9+v*.45);
      for(let j=0;j<23;j++){
        let y=rand(j)*40-20;
        line(()=>{c.moveTo(-168,0);c.quadraticCurveTo(172,y*2,580,y+Math.sin(j+t*9)*30);},color(73,(1-u+flash)*.48),1+rand(j)*3);
      }
      glow(0,0,237,color(78,.65),.23);knife();c.restore();
      if(t>1.3&&t<1.97){
        c.save();c.globalAlpha*=Math.sin((t-1.3)/.67*Math.PI);c.rotate(.52);c.scale(-.8,.8);knife();c.restore();
      }
    }else{c.save();c.rotate(t*1.6);seal(110,-t*3);c.restore();}
  }else if(k==='grove'){c.restore();
    for(let i=0;i<46;i++){
      let a=(i%23-11)*.13,u=ease((t-.017*Math.abs(i%23-11)-.22*Math.floor(i/23))/.8);
      c.save();c.translate(0,158);c.rotate(a);c.translate(0,-(i<23?350:231)*u);c.scale(.44+u*.36,u+.001);
      path('M-16 150Q-9 68 -21 16L-34 -11Q-36 -23 -25 -15L-15 -4L-19 -47Q-18 -58 -12 -51L-7 -20L-8 -60Q-4 -69 0 -60L3 -21L6 -54Q13 -60 13 -48L12 -14L18 -40Q27 -43 23 -26L16 17L21 151Z','#133028',color(76),2);
      path('M-13 8Q0 -5 11 8M-10 14L-5 136M0 22L5 115',null,color(60,.7),2);c.restore();
    }
    glow(0,48,155,'#fffed0',.75);
  }else if(k==='storm'){c.restore();
    // Lightning crawls along connected branches behind the descending beast.
    function arc(x,y,X,Y,seed,weight){
      const dx=X-x,dy=Y-y,d=Math.hypot(dx,dy),epoch=Math.floor(t*9);
      let pts=[[x,y],[X,Y]];
      for(let p=0;p<6;p++){
        let next=[];
        for(let i=1;i<pts.length;i++){
          let a=pts[i-1],b=pts[i],f=(rand(i*73+seed+epoch*57+p*83)-.5)*.57;
          next.push(a,[(a[0]+b[0])/2-(b[1]-a[1])*f,(a[1]+b[1])/2+(b[0]-a[0])*f]);
        }
        next.push(pts[pts.length-1]);pts=next;
      }
      const run=()=>{for(const pt of pts)c.lineTo(...pt);};
      line(run,color(48,.17),weight*8);line(run,color(63,.65),weight*2.7);line(run,'#e6fcff',weight);
      if(weight>1.3)for(let j=1;j<=3;j++){
        let [a,b]=pts[j*14],v=Math.atan2(dy,dx)+(j%2?1:-1)*(.5+rand(seed+j)*.5);
        arc(a,b,a+d*.27*Math.cos(v),b+d*.27*Math.sin(v),seed+j*133,.84);
      }
    }
    for(let i=0;i<7;i++){
      let a=i*2.39+t*.24;
      arc(60*Math.cos(a),60*Math.sin(a),550*Math.cos(a),560*Math.sin(a),i*37,1.3+rand(i+8)*2);
    }
    c.save();c.translate(0,-320*(1-charge)+release*180);c.scale(.65+charge*.38+release,.65+charge*.38+release);
    c.shadowColor='#307aff';c.shadowBlur=s*19;
    for(let side of [-1,1]){
      c.save();c.scale(side,1);
      path('M0 -105 Q42 -134 92 -228 L74 -131 L157 -198 Q124 -128 88 -95 L200 -151 L129 -65 L206 -88 L139 -8 L179 2 L100 57 L115 74 L56 77 L38 122 L0 149','#06152e','#62dfff',3);
      path('M14 -66 Q91 -176 68 -274 Q118 -193 74 -103 L132 -150 Q92 -63 24 -41Z','#2e75b6','#c2faff',3);
      path('M10 -31 L118 -85 L85 -37 L140 -47 L75 15 L88 54 L48 39 L37 91 L0 110','#0b2850','#499def',2);
      path('M18 1 Q50 -31 99 -36 Q68 16 18 1Z','#bbfcff','white',2.4);
      path('M51 -13 L58 -21 L54 -1Z','#062341');
      path('M139 -96 Q125 -62 93 -41 M177 -58 L101 -4 L150 -13 L88 31 M30 19 L60 28 L18 51 M3 66 Q43 54 42 79 L29 102 L7 94',null,'#65bfff',2.5);
      path('M9 99 L24 111 L19 131Z','#fff');
      for(let j=0;j<7;j++){
        let a=Math.sin(t*7+j*.81);
        path('M28 66 Q'+(111+j*12)+' '+(95+a*30)+' '+(212+j*14)+' '+(-12+j*23+a*47),null,color(77,.9-j*.095),2-j*.19);
      }
      glow(51,-11,48,'#ecffff',.56);c.restore();
    }
    c.restore();
  }else{c.restore();
    let radius=(k==='gravity'?115:/mini/.test(id)?54:/ultra|jin_ten/.test(id)?175:97)*charge*(1+release*1.6)+1;
    c.save();c.rotate(t*1.3);
    if(/planetary|tarengan|sage_rasen|jin_ten/.test(id))around(/tarengan/.test(id)?11:3,t*2,i=>{
      c.translate(radius*2,0);glow(0,0,radius*.98,'white',.88);ring(radius*.39,color(93),3);
    });
    if(k==='spiral'&&/shuriken/.test(id))for(let j=0;j<4;j++){
      c.rotate(tau/4);path('M-48 18Q-78 -92 24 -326Q-2 -147 87 -42Z',color(82,.75),'#fff',3);
    }
    for(let j=0;j<66;j++){
      let a=rand(j)*tau,r=radius+((rand(j+6)*390+400-t*182%390)%390),x=r*Math.cos(a),y=r*Math.sin(a);
      if(k==='gravity'){
        c.save();c.translate(x,y);c.rotate(a-t*3);let g=(.2+rand(j+18))*1.6;c.scale(g,g);
        path('M-12 -7L-1 -13L15 -4L7 9L-4 11Z','#1d1928',color(69,.8));path('M-12 -7L-1 -13L15 -4L1 -1Z','#8c82ac');c.restore();
      }else if(k==='bomb')glow(x,y,10+rand(j+3)*11,j%3?'#98ceff':'#ff538d',.5);
      else line(()=>c.arc(0,0,r,a,a+.18),color(80,.35),1.5);
    }
    glow(0,0,radius*2.5,color(86,1),.84);
    let core=c.createRadialGradient(-radius*.3,-radius*.38,0,0,0,radius);
    core.addColorStop(0,k==='spiral'?'white':color(42));core.addColorStop(.78,k==='spiral'?color(60):'#090515');core.addColorStop(1,color(92));
    c.fillStyle=core;c.beginPath();c.arc(0,0,radius,0,tau);c.fill();
    for(let j=0;j<36;j++){c.rotate(2.4);line(()=>c.ellipse(0,0,radius*(1.04+rand(j)*.34),radius*(.21+rand(j+6)*.8),t*Math.sin(j),t*6+j,t*6+j+2.6),color(88,.48),1.15);}
    c.restore();
  }
  if(t>1.18){
    c.globalCompositeOperation='lighter';
    glow(0,0,1+flash*505,color(98,flash),flash*.8);
    for(let i=0;i<85;i++){
      let a=rand(i)*tau,r=release*(128+rand(i+9)*500),d=2+rand(i+2)*65;
      line(()=>{c.moveTo(r*Math.cos(a),r*Math.sin(a));c.lineTo((r+d)*Math.cos(a),(r+d)*Math.sin(a));},color(80,(1-release)*.92),1+rand(i)*2);
    }
    c.rotate(-.32);c.scale(1,.024);glow(0,0,1200,color(96,flash),.8*flash);
  }
  c.restore();
}

/* the moment it awakens, and every new tomoe */
var _efAwaken=awaken;awaken=function(id){var had=hasKG(id),r=_efAwaken.apply(this,arguments);try{if(!had&&hasKG(id)&&!(id==='kg_mangekyo_sharingan'&&S.mk?.ask))EYEFX.show(id);}catch(e){if(window.SL_DEBUG)throw e;}return r;};
var _efMastery=addMastery;addMastery=function(id){var a=hasKG(id)?kgStage(id):-1,r=_efMastery.apply(this,arguments);try{if(id==='kg_sharingan'&&a>=0)for(let stage=a+1;stage<=Math.min(3,kgStage(id));stage++)CineAwakening.tomoe(stage);}catch(e){if(window.SL_DEBUG)throw e;}return r;};
/* in a fight: first the eye, then what it does; each only once a fight. And the button in the bloodline tab */
if(!HEADLESS&&document.addEventListener)document.addEventListener('click',function(ev){
  var b=ev.target&&ev.target.closest?ev.target.closest('[data-eyefx]'):null;if(!b||!S)return;
  try{if(b.hasAttribute('data-eyefx')){if(!EYEFX.show(b.getAttribute('data-eyefx')))toast('Eye and jutsu animations are off (menu, or your device asks for less motion).');return;}
    }catch(e){if(window.SL_DEBUG)throw e;}},true);
var _efMenu=menu;menu=function(){_efMenu.apply(this,arguments);var c=$('m-close');if(!c||!c.parentNode||!c.parentNode.insertBefore)return;
  var settings=document.createElement('button');settings.className='btn';settings.id='m-cinematic';
  Cinematic.toggle(settings);c.parentNode.insertBefore(settings,c);
  var b=document.createElement('button');b.className='btn';b.id='m-eyefx';function off(){try{return localStorage.getItem(EYEFX.KEY)==='off';}catch(e){return false;}}
  function say(){b.innerHTML='<span>👁️ Eye and jutsu animations: '+(off()?'Off':'On')+'</span>';}say();c.parentNode.insertBefore(b,c);b.onclick=function(){try{localStorage.setItem(EYEFX.KEY,off()?'on':'off');}catch(e){}say();};};
