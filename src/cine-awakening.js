// The transplant owns the transition. A queued close-up keeps the exact three image
// paths supplied at that instant, even if a different life is loaded before it ends.
var CineAwakening=(function(){
  const {sin,cos,PI}=Math;
  const duration={eternal:6,tomoe1:3,tomoe2:1.5,tomoe3:1.5};
  const titles={eternal:'Eternal Mangekyō',tomoe1:'First tomoe',tomoe2:'Second tomoe',tomoe3:'Third tomoe'};
  const images=new WeakMap();
  function load(o){
    const paths=[o.meta.own,o.meta.donor,o.meta.merged];
    const art=paths.map(src=>{if(!src)return null;const img=new Image();img.src=src;return img;});
    images.set(o,art);
    return Promise.all(art.map(img=>img?.decode().catch(()=>{})));
  }
  function play(kind,meta){
    if(HEADLESS||window.SL_AUTO||!EYEFX.on())return false;
    const cine=CineCamera.details(kind,{meta});
    return EYEFX.play('signature',{cine,title:cine.title});
  }
  function eternal(name,kin){
    if(HEADLESS||!S?.mk||!mkuEMS())return false;
    const id=mkuResolveSet(S.mk.set)||mkuActiveSet(),d=mkuResolveSet(S.mk.donorSet);
    if(!id)return false;
    return play('eternal',{own:mkuImgFor(id),donor:d?mkuImgFor(d):null,
      merged:d?mkuImgFor(id,true):null,name:d?name||MKU_SETS[d].name:'',kin:!!kin});
  }
  const tau=PI*2;
  function tomoe(n){return play('tomoe'+Math.min(3,Math.max(1,n)),{});}
  // The pane of the lit house bends with the curve of the iris. The blink hides the change.
  function child(c,w,h,o,t){
    const n=Number(o.kind.slice(-1)),first=n===1;
    const {at}=CineArms,{path,paint,veil,S,ease}=CineBrush,{dot,ring,line}=CineInk(c,{});
    const scale=Math.min(w/824,h/595),b=first?S((t-.75)/.18)-S((t-.98)/.25):0;
    const move=first?S((t-1.11)/1.34):S((t-.19)/.95);
    const f=first?S((t-.9)/.26):1;
    c.save();c.translate(w/2,h/2);c.scale(scale,scale);
    c.globalAlpha=S(t/.14)*(1-S((t-o.length+.23)/.23));
    veil(c,-6,-2,422,287,'#900e04',.35*f);
    const a=1-b;
    const lid='M-349 38Q-108 '+(128-603*a)+' 348 -24Q110 '+(141+246*a)+' -349 38';
    path(c,lid,paint(c.createLinearGradient(0,-201,0,180),'#301114','#e2c6af','#fff6e3','#e6b6a4'),'#38100c',6);
    c.save();c.clip(new Path2D(lid));
    const k=1+.09*sin(move*PI);
    at(c,-16,-11,0,k,k,()=>{
      dot(0,0,185,'#0e0709');
      at(c,0,0,0,1,1,()=>{
        dot(0,0,179,paint(c.createRadialGradient(0,0,11,0,0,180),'#8e0400','#fe210b','#b10605','#300306'));
        for(let i=0;i<92;i++){
          const r=107+27*cos(i*67);
          line([r*cos(i),r*sin(i),172*cos(i),172*sin(i)],'#49000040',2);
        }
        ring(0,0,106,'#390002',3);ring(0,0,174,'#0c0004',5);
        // Existing marks ease to their new spacing. The last mark buds into two.
        for(let j=0;j<n;j++){
          const start=first?PI:tau*Math.min(j,n-2)/(n-1);
          const turn=-PI/2+start*(1-move)+tau*j*move/n;
          const size=!first&&j===n-1?.34+.66*move:1;
          at(c,0,0,turn,1,1,()=>at(c,106,0,0,size,size,()=>{
            path(c,'M-23 4C-28 -29 17 -31 24 -6C32 19 13 48 -22 52Q1 39 1 23Q-17 26 -23 4Z','#0a0104');
          }));
        }
      },f);
      dot(0,0,39+11*(1-move),'#080107');
      at(c,-53+19*t,-61,-.12,.87,.87,()=>{
        veil(c,0,0,160,119,'#ffb152',.64);
        path(c,'M-85 -45Q-12 -67 75 -48L86 35Q0 23 -91 42Z','#ffdf9c');
        for(const x of [-59,-11,24,55])line([x,-55,x*1.1,39],'#51322d',5);
        path(c,'M-91 -10Q0 -22 80 -13M-91 22Q0 10 82 20',null,'#523029',5);
        path(c,'M-75 48Q-39 -21 42 -26L8 -34Q10 -38 -28 -19L-55 -48 -37 -14 -99 35','#120b0d');
        for(let j=0;j<7;j++)CineLegacy.leaf(c,-62+21*j,-24+16*sin(j+t),j,.28,t+j,'#bb320a');
      },first?1-S((t-.64)/.31):0);
      dot(-93,-93,17,'#fff7e2bb');dot(-60,-104,6,'#fff7e2');
    });
    c.restore();
    path(c,lid,null,'#090106',16);
    c.restore();
  }
  function paint(c,w,h,o,t){
    if(o.kind!=='eternal')return child(c,w,h,o,t);
    const {at}=CineArms,{path,paint,veil,S,ease}=CineBrush;
    const {dot,ring,line}=CineInk(c,{});
    const {name,kin}=o.meta,art=images.get(o)||[];
    const known=!!art[1]?.naturalWidth;
    const lock=S((t-3.74)/.53),join=S((t-1.6)/1.52),arrival=S((t-1.45)/.94);
    const open=S(t/.49)*(known?1:1-S((t-2.55)/.49)+S((t-3.36)/.75));
    const strain=(1-lock)*open,zoom=1+.09*S(t/3.91)+.025*Math.exp(-(((t-4.1)/.11)**2));
    const scale=Math.min(w/878,h/628);
    c.save();c.translate(w/2,h/2);c.scale(scale,scale);
    c.globalAlpha=S(t/.18)*(1-S((t-o.length+.44)/.43));
    function layer(i,turn,opacity,sz=1){
      const im=art[i];
      if(!im?.naturalWidth)return;
      const p=/\/(fugaku|kagami|tajima)\.png/.test(im.src)?33:26;
      at(c,0,0,turn,sz,sz,()=>c.drawImage(im,p,p,512-2*p,512-2*p,-90,-90,180,180),opacity);
    }
    function iris(){
      dot(0,0,92,'#180309');dot(0,0,87,'#ab0c0b');dot(0,0,29,'#080204');
      const spin=2.3*PI*(ease(t/1.82)-1)+PI*S((t-2.24)/1.77);
      const mix=known&&art[2]?.naturalWidth?lock:0;
      if(mix<1)layer(0,spin,1,.99);
      if(known&&mix<1)layer(1,-(1-join)*1.84-(1-S((t-2.24)/1.78))*PI,(.66+.32*Math.exp(-(((t-2.85)/.44)**2)))*arrival*(1-mix),.38+.62*join);
      if(mix)layer(2,0,mix);
      ring(0,0,90,'#0e0103',4);
      // A soft second edge disappears as the pupil settles.
      for(let j=0;j<2;j++)at(c,(j?1:-1)*10*strain,0,0,1,1,()=>layer(0,spin,.16*strain));
    }
    for(const z of [-1,1])at(c,z*231,-38,z*.029,z*zoom,zoom,()=>{
      veil(c,18,-16,220,165,'#990608',.18+.41*lock);
      const lid='M-155 44 Q-82 '+(42-138*open)+' -13 '+(34-128*open)+' Q64 '+(30-115*open)+' 163 '+(11-98*open)+' Q108 '+(29+89*open)+' -155 44Z';
      if(open<.08)return;
      path(c,lid,paint(c.createLinearGradient(0,-95,0,88),'#783131','#fff5dc','#fffcea','#b67760'),'#260103',4);
      c.save();c.clip(new Path2D(lid));
      at(c,0,0,0,1,1,()=>{
        for(let i=0;i<7;i++){
          const y=i*16-68;
          line([142,y,124,y-5,118,y+6,91,y+11,76,y+4],'#a23034',1.8);
          line([-144,y,-126,y+7,-119,y,-108,y+8,-81,y+5],'#821825',1.6);
          line([119,y,110,y-5,106,y-4],'#b43d3c',1);
        }
      },strain*.84);
      at(c,-7,-13,0,z,1,iris);
      veil(c,-49,-48,32,14,'#fffada',.55);
      dot(-46,-51,6,'#ffeadd');dot(-31,-57,2.4,'#fff4cd');
      c.restore();
      path(c,'M-140 25Q-61 -99 124 -105Q-82 -101 -140 25','#330905',null);
    });
    if(known){
      const shown=arrival*(1-S((t-3.76)/.55));
      at(c,0,213,0,1,1,()=>{
        if(kin){
          // A lamp at the door, then the wick goes out.
          const fire=(1-S((t-3.13)/.52))*(.92+.08*cos(t*16));
          veil(c,0,-13,112,92,'#fe6a20',fire*.49);
          path(c,'M-27 4L-20 -53 20 -53 27 4Z','#4a1708','#edb065',2);
          path(c,'M-32 6H32M-31 -53H31M-15 -54Q0 -88 15 -54',null,'#ffb85a',3);
          at(c,0,-2,.12*sin(t*9),1,fire,()=>path(c,'M0 0Q-16 -8 3 -39Q1 -24 9 -14Q15 -4 0 0','#ffedaa','#ffa326',2));
          veil(c,0,-15,29,39,'#ffd77c',fire*.62);
        }
        c.textAlign='center';c.font='italic 38px Georgia, serif';c.fillStyle='#ffe2bb';
        c.fillText(name||'',0,kin?63:0,708);
      },shown);
    }
    c.restore();
  }
  return {duration,titles,load,eternal,tomoe,paint};
})();
