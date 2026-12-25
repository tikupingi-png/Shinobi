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
var msHues={itachi:6,sasuke:272,obito:207,shisui:128,madara:222,izuna:345,naori:183,naka:41,fugaku:24,kagami:163,tajima:307};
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
  function picture(id){var ems=/\+ems$/.test(id),set=id.replace('+ems','');if(!IMG[id]){var im=IMG[id]=new Image();im.src=mkuImgFor(set,ems);}return IMG[id];}
  /* the pattern, middle at 0,0: a = how far it has appeared, turn = angle, t = time */
  function iris(c,eye,a,turn,t){var r=IR,k,i;
    if(/^s\d$/.test(eye)){disc(c,0,0,r,'#ff1a08');c.globalAlpha=a;ring(c,r-1.5,3,'#1a0000');ring(c,r*.56,2.2,'rgba(20,0,0,.75)');disc(c,0,0,r*.17,'#0a0000');c.rotate(turn);tomoe(c,r,+eye.charAt(1),r*.56,r*.135);return;}
    if(eye==='byakugan'){k=c.createRadialGradient(0,0,4,0,0,r);k.addColorStop(0,'#f3efff');k.addColorStop(.75,'#d6cfee');k.addColorStop(1,'#a79cc9');disc(c,0,0,r,k);c.globalAlpha=a;ring(c,r*.4,2,'rgba(120,108,160,.65)');for(i=0;i<36;i++){c.save();c.rotate(i*Math.PI/18);c.fillStyle='rgba(130,118,170,.35)';c.fillRect(r*.45,-.6,r*.45,1.2);c.restore();}return;}
    if(eye==='tenseigan'){ // a blossom of light: two rings of pale petals, a small inner one, a glowing middle
      k=c.createRadialGradient(0,0,4,0,0,r);k.addColorStop(0,'#c9f3ff');k.addColorStop(.55,'#62c8ee');k.addColorStop(.86,'#5fb4d2');k.addColorStop(1,'#56808f');disc(c,0,0,r,k);ring(c,r-1.6,3.4,'#2b3d45');c.globalAlpha=a;c.rotate(turn);
      var petal=function(n,off,r0,r1,w,fill,line){for(i=0;i<n;i++){c.save();c.rotate((i+off)*Math.PI*2/n-Math.PI/2);c.beginPath();c.moveTo(r0,0);c.bezierCurveTo(r0+(r1-r0)*.35,-w,r0+(r1-r0)*.72,-w,r1,0);c.bezierCurveTo(r0+(r1-r0)*.72,w,r0+(r1-r0)*.35,w,r0,0);if(fill){c.fillStyle=fill;c.fill();}c.lineWidth=1.1;c.strokeStyle=line;c.stroke();c.restore();}};
      petal(12,.5,r*.2,r*.84,r*.15,'rgba(190,244,236,.62)','rgba(225,255,250,.7)');petal(12,0,r*.2,r*.87,r*.15,'rgba(206,250,240,.8)','rgba(235,255,252,.85)');petal(12,.5,r*.2,r*.6,r*.09,'rgba(120,190,245,.55)','rgba(240,255,255,.75)');petal(12,0,r*.2,r*.52,r*.075,'rgba(150,160,255,.6)','#ffffff');
      k=c.createRadialGradient(0,0,0,0,0,r*.25);k.addColorStop(0,'#c4f6ff');k.addColorStop(.6,'#8fe3f7');k.addColorStop(1,'#58a9c4');disc(c,0,0,r*.22,k);return;}
    if(eye==='rinnegan'||eye==='rinne'){c.globalAlpha=a;for(i=1;i<8;i++)ring(c,i*r*.42+Math.sin(t*3-i*.7)*1.6,3,eye==='rinne'?'#1c0000':'#33264d');disc(c,0,0,r*.13,'#0b0614');if(eye==='rinne'){c.rotate(turn);[.84,1.26,1.68].forEach(function(q,j){c.save();c.rotate(j*.7);tomoe(c,r,3,r*q,r*.13);c.restore();});}return;}
    if(eye==='ketsuryugan'){k=c.createRadialGradient(0,0,2,0,0,r);k.addColorStop(0,'#ff5a4a');k.addColorStop(.5,'#c8101c');k.addColorStop(1,'#5a0208');disc(c,0,0,r,k);c.globalAlpha=a;ring(c,r*.62,2,'rgba(40,0,0,.7)');c.beginPath();c.ellipse(0,0,r*.13,r*.5,0,0,7);c.fillStyle='#120000';c.fill();return;}
    disc(c,0,0,r,'#ff1a08');c.globalAlpha=a;c.rotate(turn);var im=picture(eye);if(im.complete&&im.naturalWidth){
      var pad=/^(fugaku|kagami|tajima)(\+ems)?$/.test(eye)?33:26;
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
        c.save();lids(c,open);c.clip();c.translate(IX,IY);if(side)c.scale(-1,1);iris(c,o.eyePair&&o.eyePair[side]||eye,a,live?turn:0,t);c.restore();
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
  /* on the screen */
  function on(){if(HEADLESS||window.SL_AUTO&&!window.SL_EYEFX)return false;try{if(localStorage.getItem(KEY)==='off')return false;}catch(e){}return !(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches);}
  function play(eye,o){o=Object.assign({},o,{eye:eye});if(!eye||!on()||Q.length>2)return false;Q.push(o);if(!cur)next();return true;}
  function next(){var o=Q.shift();if(!o){cur=null;return;}
    var b=document.createElement('div'),c=document.createElement('canvas'),x,t0=0,len=o.signature?2.16:o.jutsu!=null?(o.jutsu?1.9:1.4):3.5,done=false,dpr=Math.min(2,window.devicePixelRatio||1);cur=b;b.id='eyefx';b.setAttribute('role','img');b.setAttribute('aria-label',o.title||'Eyes');b.appendChild(c);
    var cap=document.createElement('div');cap.className='efx-cap'+(o.jutsu!=null?' fast':'');cap.innerHTML='<b>'+esc(o.title||'')+'</b>'+(o.sub?'<span>'+esc(o.sub)+'</span>':'');b.appendChild(cap);
    document.body.appendChild(b);c.width=Math.round(b.clientWidth*dpr);c.height=Math.round(b.clientHeight*dpr);x=c.getContext('2d');if(!o.signature&&!LOOK[o.eye]&&!/^s\d$/.test(o.eye))picture(o.eye);if(o.eyePair)o.eyePair.forEach(picture);if(ART[o.jutsu])art(o.jutsu);
    function end(){if(done)return;done=true;b.classList.add('out');setTimeout(function(){b.remove();next();},220);}
    b.onclick=function(e){e.stopPropagation();end();};setTimeout(end,len*1000+1500); // a sleeping tab never leaves it standing
    function frame(n){if(done)return;if(!t0)t0=n;var t=(n-t0)/1000;try{draw(x,c.width,c.height,o,t);}catch(e){if(window.SL_DEBUG)console.error(e);return end();}if(t>len)return end();requestAnimationFrame(frame);}
    requestAnimationFrame(frame);}
  /* which eyes somebody has right now */
  function mine(id){if(id==='kg_sharingan')return 's'+Math.min(3,kgStage('kg_sharingan'));if(id==='kg_mangekyo_sharingan'||id==='kg_eternal_mangekyo_sharingan'){var q=S.mk&&mkuResolveSet(S.mk.set)||'itachi';return q+(id==='kg_eternal_mangekyo_sharingan'?'+ems':'');}return KG[id];}
  function show(id){var k=D.kgs[id],e=mine(id);return !!(k&&e)&&play(e,{eyePair:msEyePair(e),title:/mangekyo/.test(id)?k.name:k.name,sub:/mangekyo/.test(id)?(MKU_SETS[e.replace('+ems','')]||{}).name:((k.stages||[])[kgStage(id)]||{}).name,blood:id==='kg_mangekyo_sharingan'});}
  return {play:play,draw:draw,show:show,mine:mine,on:on,JUTSU:JUTSU,KEY:KEY,LOOK:LOOK,busy:function(){return !!cur;}};})();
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
  if(/true_thousand_hands|tsu_dominion/.test(id))return 'grove';
  if(/reaper_death_seal|reaper_pact/.test(id))return 'seal';
  if(tech.r!=='S')return '';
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
    [/wood|tree|bone|willow|forest|verdant/i,'roots'],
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
  const hue=/lava|songoku|kurama|explosion/.test(id)?15:/matatabi|isobu/.test(id)?209:/shukaku|kokuo/.test(id)?39:/bijuu_rasengan/.test(id)?275:hues[k];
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
  let seed=0;for(const letter of id)seed=(seed*31+letter.charCodeAt(0))>>>0;
  const phase=rand(seed%65536),dir=seed%2?1:-1;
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
  c.save();
  c.scale(.16+.84*growth,.16+.84*growth);
  if(['lotus','mandala','eclipse','wings','ice','stone','roots','sand','wave','fire','gale','bolt','claw','impact','chains','volley','blade'].includes(k)){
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

      let bone=/bone|kaguya/.test(id);
      for(let j=-6;j<=6;j++){
        c.save();let a=j*.185,h=(475-29*Math.abs(j)+rand(j+20)*115)*ease((t-.04*Math.abs(j))/.76);
        c.translate(0,270);c.rotate(a+sin(t*3+j)*.035);c.scale(k==='stone'?1.5:.94,h/490+.001);
        if(k==='roots'){
          ink('M-65 0 C135 -190 -126 -320 28 -546 C-24 -327 157 -241 51 0Z',.94);
          for(let l=0;l<8;l++){c.translate(6,0);path('M-29 0 C89 -246 -70 -322 0 -463',null,color(82,.62),2);}
          if(!bone){c.translate(-30,-301);c.rotate(-.8);c.scale(.34,.82);petal();}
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
      around(5,spin,i=>{
        for(let j=0;j<17;j++){
          c.save();let u=j+t*5%1;c.translate(41*sin(u*.4+t),-26*u);c.rotate(.56*cos(u*.4+t));c.scale(.58+.41*cos(j*PI+t*6),1);
          line(()=>c.ellipse(0,0,14,24,0,0,tau),color(45),9);line(()=>c.ellipse(0,0,13,23,0,0,tau),color(93),3);c.restore();
        }
      });
    }else if(k==='volley'){
      around(13+seed%6,spin,i=>{
        let u=(rand(i)+t*.66)%1;c.translate(0,-388*u);c.rotate(.43);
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
    let radius=(k==='gravity'?115:97)*charge*(1+release*1.6)+1;
    c.save();c.rotate(t*1.3);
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
var _efAwaken=awaken;awaken=function(id){var had=hasKG(id),r=_efAwaken.apply(this,arguments);try{if(!had&&hasKG(id))EYEFX.show(id);}catch(e){if(window.SL_DEBUG)throw e;}return r;};
var _efMastery=addMastery;addMastery=function(id){var a=hasKG(id)?kgStage(id):-1,r=_efMastery.apply(this,arguments);try{if(id==='kg_sharingan'&&a>=0&&kgStage(id)>a)EYEFX.show(id);}catch(e){if(window.SL_DEBUG)throw e;}return r;};
/* in a fight: first the eye, then what it does; each only once a fight. And the button in the bloodline tab */
if(!HEADLESS&&document.addEventListener)document.addEventListener('click',function(ev){
  var b=ev.target&&ev.target.closest?ev.target.closest('[data-cb],[data-eyefx]'):null;if(!b||!S)return;
  try{if(b.hasAttribute('data-eyefx')){if(!EYEFX.show(b.getAttribute('data-eyefx')))toast('Eye and jutsu animations are off (menu, or your device asks for less motion).');return;}
    var act=b.getAttribute('data-cb');if(act&&act.startsWith('eye:')&&!b.disabled)msCastVisual(act);}catch(e){if(window.SL_DEBUG)throw e;}},true);
var _efMenu=menu;menu=function(){_efMenu.apply(this,arguments);var c=$('m-close');if(!c||!c.parentNode||!c.parentNode.insertBefore)return;
  var b=document.createElement('button');b.className='btn';b.id='m-eyefx';function off(){try{return localStorage.getItem(EYEFX.KEY)==='off';}catch(e){return false;}}
  function say(){b.innerHTML='<span>👁️ Eye and jutsu animations: '+(off()?'Off':'On')+'</span>';}say();c.parentNode.insertBefore(b,c);b.onclick=function(){try{localStorage.setItem(EYEFX.KEY,off()?'on':'off');}catch(e){}say();};};
