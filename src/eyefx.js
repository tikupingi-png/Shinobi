/* Eye animations, drawn live on a canvas: two eyes open in the dark, light up, the pattern appears and turns.
   EYEFX.play(eye, {title, sub, jutsu}) puts one on the screen (a tap ends it). eye: s0-s3 (Sharingan, tomoe), a Mangekyō set, SET+ems, byakugan, tenseigan, rinnegan, rinne, ketsuryugan.
   jutsu: flames, moon, giant (short version for fights, over the pictures in eyefx/) or '' for the eyes alone. The pictures fit the eyes: 1 unit of theirs is .515 of ours. Off in the menu, for people who want less motion, and in automatic lives. */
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
    disc(c,0,0,r,'#ff1a08');c.globalAlpha=a;c.rotate(turn);var im=picture(eye);if(im.complete&&im.naturalWidth)c.drawImage(im,-r,-r,2*r,2*r);if(/ems/.test(eye)){c.globalAlpha=a*.8;ring(c,r*.98,3,'#ffd9a0');}}
  var VEIN=[[[25,187],[-6,170],[-22,176],[-50,150],[-74,152]],[[22,192],[-10,200],[-30,190],[-62,206]],[[40,172],[24,140],[4,132],[-8,104],[-34,92]],[[30,205],[4,226],[-8,250],[-36,258]],[[70,168],[62,130],[74,110],[60,78]],[[-22,176],[-34,196],[-56,186]],[[4,132],[22,108],[18,84]]];
  function veins(c,g){if(g<=0)return;c.lineCap='round';VEIN.forEach(function(v,j){var n=(v.length-1)*clip(g*1.3-j*.05);for(var i=0;i<n;i++){var f=clip(n-i),p=v[i],q=v[i+1];c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f);c.lineWidth=5.5-i;c.strokeStyle='rgba(176,160,205,.62)';c.stroke();}});}
  /* one picture at time t; fast: the short version */
  function draw(c,W,H,o,t){
    var eye=o.eye,L=LOOK[eye]||['#fff','#ff1a08','#ff1a08'],f=o.jutsu,q0=f!=null,z=q0?.12:.45,s=Math.min(W/960,H/(f?1500:560),1.25*(W>1500?2:1)),
      op=clip((t-z)/(q0?.16:.3)),open=op<1?ease(op):1,gl=op<=0?0:Math.max(.16,1-(t-z)/(q0?.7:1.7)),a=ease((t-z-(q0?.1:.35))/(q0?.2:.7)),w=t-z-(q0?.3:1.25),
      turn=w<=0?0:q0?w*w*9:Math.PI*2*(ease(w/.55)+(w>1?ease((w-1)/.45)*2:0)),live=!/^(byakugan|rinnegan|ketsuryugan)$/.test(eye);
    c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.fillStyle='#000';c.fillRect(0,0,W,H);
    c.translate(W/2,H*.44);c.scale(s,s);if(f&&t>z+.35){c.translate(Math.sin(t*90)*3,Math.cos(t*77)*3);}c.translate(-455,-240);
    if(f)back(c,f,t-z);
    for(var side=0;side<2;side++){c.save();if(side){c.translate(910,0);c.scale(-1,1);}
      if(eye==='byakugan')veins(c,ease((t-z-.35)/.8));
      if(open>0){
        c.save();c.globalAlpha=gl;c.shadowColor=L[0]==='#fff'?'#ffffff':L[2];c.shadowBlur=(30+50*gl)*s;lids(c,open);c.fillStyle=L[0];c.fill();c.restore();
        lids(c,open);c.fillStyle=L[0];c.fill();
        c.save();lids(c,open);c.clip();c.translate(IX,IY);if(side)c.scale(-1,1);iris(c,eye,a,live?turn:0,t);c.restore();
        c.save();lids(c,open);c.clip();c.beginPath();TOP.forEach(function(p,i){if(i)c.lineTo(p[0],p[1]);else c.moveTo(p[0],p[1]);});c.lineWidth=44;c.strokeStyle='rgba(20,8,12,.3)';c.stroke();c.restore();
        c.save();c.globalCompositeOperation='lighter';var g=c.createRadialGradient(IX,IY,IR*.3,IX,IY,IR*2.3),q=L[2];g.addColorStop(0,q);g.addColorStop(1,'rgba(0,0,0,0)');c.globalAlpha=gl*.75*open;c.fillStyle=g;c.fillRect(IX-160,IY-160,320,320);c.restore();
        c.beginPath();TOP.forEach(function(p,i){var q=LOW[i],x=q[0]+(p[0]-q[0])*open,y=q[1]+(p[1]-q[1])*open;if(i)c.lineTo(x,y);else c.moveTo(x,y);});c.lineWidth=5;c.lineJoin='round';c.strokeStyle='#050000';c.stroke();
        if(o.blood&&t>z+1.1&&!side){var h=ease((t-z-1.1)/1.8)*118,b=ease((t-z-1.1)/.6);c.fillStyle='#7d0c12';c.beginPath();c.moveTo(98-30*b,300);c.quadraticCurveTo(130,322,200-30*(1-b),312);c.quadraticCurveTo(160,328,146,330);c.quadraticCurveTo(143,312+h*.6,146,312+h);c.arc(137,312+h,9*b,0,Math.PI);c.quadraticCurveTo(131,312+h*.6,126,328);c.quadraticCurveTo(104,322,98-30*b,300);c.fill();c.fillStyle='rgba(255,190,190,.7)';c.beginPath();c.ellipse(134,310+h,1.8,5*b,0,0,7);c.fill();}}
      c.restore();}
    if(f)front(c,f,t-z);}
  function rnd(i){var x=Math.sin(i*127.1)*43758.5453;return x-Math.floor(x);}
  /* a picture lies behind the eyes; wave: how much it flickers, more towards the top of its lower half */
  function lay(c,f,p,wave,t){var im=art(f),W=ART[f][0]*U,H=ART[f][1]*U,x=(5-15.7)*U,y=187-467*U;if(!im.complete||!im.naturalWidth)return;var n=wave?90:1,sh=im.naturalHeight/n;c.save(); // nothing is behind it yet: painted solid, then dimmed, so the strips leave no lines
    for(var i=0;i<n;i++){var v=i/n,k=wave*clip((v-.42)*6)*clip((.8-v)*5);c.drawImage(im,0,i*sh,im.naturalWidth,sh,x+Math.sin(t*7-v*34)*k,y+v*H,W,H/n+(n>1?2.5:0));}if(p<1){c.globalAlpha=1-p;c.fillStyle='#000';c.fillRect(x-40,y-40,W+80,H+80);}c.restore();}
  var U=1/.515;
  function sparks(c,t,n,col){c.save();c.globalCompositeOperation='lighter';c.lineCap='round';for(var i=0;i<n;i++){var u=(t*(.35+rnd(i)*.5)+rnd(i+40))%1,x=-20+rnd(i+80)*950+Math.sin(t*3+i)*22,y=900-u*1150;c.globalAlpha=Math.sin(u*Math.PI)*.9;c.strokeStyle=col;c.lineWidth=2+rnd(i+7)*4;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.sin(t*3+i)*6,y+8+rnd(i)*16);c.stroke();}c.restore();}
  function back(c,f,t){var p=ease((t-.15)/.45);if(p<=0)return;
    if(f==='flames')lay(c,f,p,16,t);
    if(f==='giant'){c.save();c.translate(455,900);c.scale(.9+.1*p,.9+.1*p);c.translate(-455,-900+(1-p)*120);lay(c,f,p*(.86+.14*Math.sin(t*9)),5,t);c.restore();}
    if(f==='moon'){var im=art(f),r=(.72+.28*p)*(1+.012*Math.sin(t*5)),W=ART.moon[0]*U,H=ART.moon[1]*U,cy=187+(275-467)*U+(1-p)*190;if(im.complete&&im.naturalWidth){c.save();c.globalAlpha=p;c.globalCompositeOperation='lighter';c.drawImage(im,455-W*r/2,cy-H*r/2,W*r,H*r);c.restore();}}}
  function front(c,f,t){if(t<.3)return;if(f==='flames')sparks(c,t,34,'#ff7a2a');if(f==='giant')sparks(c,t,22,'#b070ff');}
  /* on the screen */
  function on(){if(HEADLESS||window.SL_AUTO&&!window.SL_EYEFX)return false;try{if(localStorage.getItem(KEY)==='off')return false;}catch(e){}return !(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches);}
  function play(eye,o){o=Object.assign({},o,{eye:eye});if(!eye||!on()||Q.length>2)return false;Q.push(o);if(!cur)next();return true;}
  function next(){var o=Q.shift();if(!o){cur=null;return;}
    var b=document.createElement('div'),c=document.createElement('canvas'),x,t0=0,len=o.jutsu!=null?(o.jutsu?1.9:1.4):3.5,done=false,dpr=Math.min(2,window.devicePixelRatio||1);cur=b;b.id='eyefx';b.setAttribute('role','img');b.setAttribute('aria-label',o.title||'Eyes');b.appendChild(c);
    var cap=document.createElement('div');cap.className='efx-cap'+(o.jutsu!=null?' fast':'');cap.innerHTML='<b>'+esc(o.title||'')+'</b>'+(o.sub?'<span>'+esc(o.sub)+'</span>':'');b.appendChild(cap);
    document.body.appendChild(b);c.width=Math.round(b.clientWidth*dpr);c.height=Math.round(b.clientHeight*dpr);x=c.getContext('2d');if(!LOOK[o.eye]&&!/^s\d$/.test(o.eye))picture(o.eye);if(o.jutsu)art(o.jutsu);
    function end(){if(done)return;done=true;b.classList.add('out');setTimeout(function(){b.remove();next();},220);}
    b.onclick=function(e){e.stopPropagation();end();};setTimeout(end,len*1000+1500); // a sleeping tab never leaves it standing
    function frame(n){if(done)return;if(!t0)t0=n;var t=(n-t0)/1000;try{draw(x,c.width,c.height,o,t);}catch(e){if(window.SL_DEBUG)console.error(e);return end();}if(t>len)return end();requestAnimationFrame(frame);}
    requestAnimationFrame(frame);}
  /* which eyes somebody has right now */
  function mine(id){if(id==='kg_sharingan')return 's'+Math.min(3,kgStage('kg_sharingan'));if(id==='kg_mangekyo_sharingan'||id==='kg_eternal_mangekyo_sharingan'){var q=S.mk&&mkuResolveSet(S.mk.set)||'itachi';return q+(id==='kg_eternal_mangekyo_sharingan'?'+ems':'');}return KG[id];}
  function show(id){var k=D.kgs[id],e=mine(id);return !!(k&&e)&&play(e,{title:/mangekyo/.test(id)?k.name:k.name,sub:/mangekyo/.test(id)?(MKU_SETS[e.replace('+ems','')]||{}).name:((k.stages||[])[kgStage(id)]||{}).name,blood:id==='kg_mangekyo_sharingan'});}
  return {play:play,draw:draw,show:show,mine:mine,on:on,JUTSU:JUTSU,KEY:KEY,LOOK:LOOK,busy:function(){return !!cur;}};})();
window.EYEFX=EYEFX;
/* the moment it awakens, and every new tomoe */
var _efAwaken=awaken;awaken=function(id){var had=hasKG(id),r=_efAwaken.apply(this,arguments);try{if(!had&&hasKG(id))EYEFX.show(id);}catch(e){if(window.SL_DEBUG)throw e;}return r;};
var _efMastery=addMastery;addMastery=function(id){var a=hasKG(id)?kgStage(id):-1,r=_efMastery.apply(this,arguments);try{if(id==='kg_sharingan'&&a>=0&&kgStage(id)>a)EYEFX.show(id);}catch(e){if(window.SL_DEBUG)throw e;}return r;};
/* in a fight: first the eye, then what it does; each only once a fight. And the button in the bloodline tab */
var efSeen={},_efRun=runCombat;runCombat=function(){efSeen={};return _efRun.apply(this,arguments);};
function efUse(a){ // what a button of the fight shows, or null
  var ab=a==='eye:R'?S.mk&&S.mk.R&&S.mk.R.ab:a==='eye:L'||a==='eye:u'?S.mk&&S.mk.L&&S.mk.L.ab:a==='eye:sus'?'susanoo':null;
  if(ab&&MKU_AB[ab])return {k:ab,eye:EYEFX.mine(hasKG('kg_eternal_mangekyo_sharingan')?'kg_eternal_mangekyo_sharingan':'kg_mangekyo_sharingan'),title:MKU_AB[ab].n,jutsu:EYEFX.JUTSU[ab]||''};
  return null;}
if(!HEADLESS&&document.addEventListener)document.addEventListener('click',function(ev){
  var b=ev.target&&ev.target.closest?ev.target.closest('[data-cb],[data-eyefx]'):null;if(!b||!S)return;
  try{if(b.hasAttribute('data-eyefx')){if(!EYEFX.show(b.getAttribute('data-eyefx')))toast('Eye animations are off (menu, or your device asks for less motion).');return;}
    var u=efUse(b.getAttribute('data-cb'));if(!u||efSeen[u.k])return;efSeen[u.k]=1;EYEFX.play(u.eye,u);}catch(e){if(window.SL_DEBUG)throw e;}},true);
var _efMenu=menu;menu=function(){_efMenu.apply(this,arguments);var c=$('m-close');if(!c||!c.parentNode||!c.parentNode.insertBefore)return;
  var b=document.createElement('button');b.className='btn';b.id='m-eyefx';function off(){try{return localStorage.getItem(EYEFX.KEY)==='off';}catch(e){return false;}}
  function say(){b.innerHTML='<span>👁️ Eye animations: '+(off()?'Off':'On')+'</span>';}say();c.parentNode.insertBefore(b,c);b.onclick=function(){try{localStorage.setItem(EYEFX.KEY,off()?'on':'off');}catch(e){}say();};};
