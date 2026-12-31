/* Each path node pairs a silhouette with its own moving foreground. Signature
   scenes use the same timed queue as eye techniques, including tap-to-skip. */
window.PathFX=(function(){
  // RGB accent, then the three authored casts in progression order.
  const plates={
    sharingan:['ff3444','eye:trace','eye:double','eye:reverse'],
    mangekyo_sharingan:['f63655','eye:blind','eye:crow','eclipse:scarlet'],
    eternal_mangekyo_sharingan:['ff5863','eye:focus','eye:cross','eye:sky'],
    mokuton:['76d694','roots:bind','wyrm:leaves','tree:grove'],
    tsunami_release:['60ddff','wave:crush','breaker:sink','fall:tide'],
    vitality_release:['54ffc5','lotus:knit','green:link','diamond:cells'],
    sand_release:['ebae5b','sand:veil','sand:bind','sand:collapse'],
    gold_dust:['ffdb77','needle:gold','ward:goldwall','sand:goldwave'],
    magnet_release:['919fc3','iron:poles','iron:barrage','iron:burial'],
    byakugan:['cdc4ff','eye:nodes','orbit:spin','mandala:points'],
    tenseigan:['62e9ff','orbs:push','jade:armor','orbit:halo'],
    rinnegan:['b89af3','gravity:sink','void:rods','gravity:meteor'],
    kurama_vision:['e74580','inkwash:double','inkwash:drip','eclipse:erase'],
    shikotsumyaku:['ffdeb9','ribs:guard','ivory:bullets','fern:splinters'],
    hydrification:['8ae4ff','wave:scatter','breaker:hammer','wave:bubble'],
    ice_release:['9bfaff','ice:lances','facets:freeze','mirror:snow'],
    lava_release:['ff702e','fire:melt','stone:armor','eruption:fall'],
    boil_release:['b0f592','steam:fog','steam:piston','steam:dome'],
    exp_shirogane:['bff1ff','needle:shards','mirror:guard','facets:shatter'],
    exp_hoshikawa:['96aaff','night:stars','orbs:knot','night:constellation'],
    exp_amakiri:['9af4ff','mirror:prism','beam:split','mirror:spectrum'],
    exp_asagiri:['7aeddf','green:stitch','blue:drops','lotus:dew'],
    exp_tsukishiro:['d2ccff','moon:double','moon:slash','moon:invert'],
    exp_aokawa:['7dcfff','orbit:ripple','wave:reverse','blue:break'],
    exp_tsuchimori:['c18a65','stone:bracer','fist:earth','stone:giant'],
    exp_kisaragi:['ffc65e','chime:echo','chime:shield','chime:break'],
    exp_kurogane:['b1b8c5','stone:plate','dark:column','dark:ridge'],
    exp_misora:['62ffc9','night:aurora','beam:polar','night:curtain'],
    explosion_release:['ffa456','impact:blast','eruption:mines','fire:field'],
    dust_release:['b9f4ed','beam:lance','detachment:core','detachment:erase'],
    storm_release:['70caff','needle:arc','bolt:net','fall:storm'],
    scorch_release:['ff984d','fire:orb','streak:haze','fire:sun'],
    swift_release:['ffdfa0','streak:step','sabre:cut','streak:strikes'],
    crystal_release:['ff75e5','facets:edge','facets:cage','facets:bloom'],
    rinne_sharingan:['ff3c64','portal:step','gravity:invert','moon:meteor'],
    volcano_release:['fc8126','senju_volcano','stone:magma','eruption:caldera'],
    typhoon_release:['85f5dd','senju_typhoon','gale:blade','gale:eye'],
    adamantine_chains:['ffd176','chains:whip','seal:coil','chains:sanctum'],
    heal_bite:['ff9d90','lotus:draw','green:suture','lotus:pool'],
    smoke:['acb8ca','shade:fog','inkwash:coil','shade:vortex'],
    ketsuryugan:['fa3644','eye:focus','inkwash:bind','iron:tide']
  };
  const blank=new Set(['green','iron','void','ivory','night','blue','dark','jade']);
  const prev=signatureDraw;
  function scene(kg,i){
    const row=plates[kg.slice(3)];
    if(!row||!Number.isInteger(i)||i<0||i>2)return null;
    const [base,action]=row[i+1].split(':');
    return {kg,i,base,action,color:'#'+row[0]};
  }
  function play(kg,i,title){
    const p=scene(kg,i);
    if(!p||HEADLESS||window.SL_AUTO)return false;
    const eye=p.base==='eye'&&EYEFX.mine(kg);
    return EYEFX.play('signature',{signature:'pathcast',...p,iris:eye,pair:eye?msEyePair(eye):null,
      title,sub:D.kgs[kg]?.name,jutsu:''});
  }
  signatureDraw=function(c,W,H,o,t){
    if(o.signature!=='pathcast')return prev.apply(this,arguments);
    draw(c,W,H,o,t);
  };
  const {min,max,PI,abs,sin,cos,floor}=Math,tau=2*PI;
  const rnd=i=>{const v=sin(i*137.927+4.16)*56173.41;return v-floor(v);};
  const sat=x=>min(1,max(x,0)),ease=x=>1-(1-sat(x))**3;
  function draw(c,W,H,o,t){
    const {base,action:k,color:q}=o;
    c.save();c.setTransform(1,0,0,1,0,0);
    if(base==='eye'){
      c.save();EYEFX.draw(c,W,H,{eye:o.iris||'s3',eyePair:o.pair,jutsu:''},t);c.restore();
    }else if(!blank.has(base)){
      const id=(base.startsWith('senju_')?base:o.kg+'_'+k);
      prev(c,W,H,{signature:base,id},t);
    }else{c.fillStyle='#03050c';c.fillRect(0,0,W,H);}
    if(!k){c.restore();return;}
    const s=min(W/800,H/1040),u=ease(t*1.65),v=ease((t-.72)*1.6),pop=ease((t-1.08)*1.95);
    c.translate(W/2,H*(base==='eye'?.44:.406));c.scale(s,s);
    c.lineJoin=c.lineCap='round';c.globalAlpha=sat(t*6)*sat((2.16-t)*3);
    const white='#fffcf2';
    function at(x,y,r,z,fn){
      c.save();c.translate(x,y);c.rotate(r);c.scale(z,z);fn();c.restore();
    }
    function fill(col){c.fillStyle=col;c.fill();}
    function line(col,w){c.strokeStyle=col;c.lineWidth=w;c.stroke();}
    function path(d,col,edge,w=1){
      const p=new Path2D(d);
      if(col){c.fillStyle=col;c.fill(p);}
      if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke(p);}
    }
    function trace(n,fn){
      c.beginPath();for(let i=0;i<=n;i++){const [x,y]=fn(i/n);if(i)c.lineTo(x,y);else c.moveTo(x,y);}
    }
    function light(col,w){line(col+'2b',w*6);line(col,w*2);line(white,w*.6);}
    function dot(x,y,r,col){c.beginPath();c.arc(x,y,r,0,tau);fill(col);}
    function glow(x,y,r,col=q){
      const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
      c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
    }
    function glint(x,y,r,col=q){glow(x,y,r*3,col+'68');dot(x,y,r*.2,white);
      at(x,y,.13,r,()=>path('M0 -1Q.05 -.05 1.8 0Q.05 .05 0 1Q-.05 .05 -1.8 0Q-.05 -.05 0 -1',white));}
    function around(n,r,fn){for(let i=0;i<n;i++)at(0,0,r+tau*i/n,1,()=>fn(i));}
    function ring(x,y,r,h,angle,col,w){c.beginPath();c.ellipse(x,y,r,h,angle,0,tau);line(col,w);}
    function ripple(n,squash,rev){
      for(let j=0;j<n;j++){
        const a=(t*.8+j/n)%1,r=20+400*(rev?1-a:a);
        at(0,0,-.17,1,()=>{c.globalAlpha*=sin(a*PI);ring(0,0,r,r*squash,0,q+'60',10);ring(0,0,r,r*squash,0,white,2);});
      }
    }
    if(blank.has(base)){
      glow(0,0,540,q+'36');
      for(let j=1;j<=160;j++)dot(rnd(j)*830-415,rnd(800+j)*940-470-27*t,1+2*rnd(44+j),q+'80');
    }
    if(k==='trace'||k==='double'||k==='blind'||k==='cross'||k==='reverse'||k==='focus'||k==='sky'){
      const focus=k==='focus'||k==='blind';
      const n=k==='double'?2:k==='sky'?17:k==='reverse'?6:4;
      for(let j=0;j<n;j++){
        const x=(j%2?1:-1)*275;
        if(focus){
          at(k==='blind'?0:x,0,t*(j%2?1:-1),1,()=>{
            const r=270-u*168+23*floor(j/2)+pop*135;
            ring(0,0,r,r,0,q+'bc',2);
            around(23,t,()=>{trace(1,b=>[r+b*8,0]);line(white,2);});
          });
        }else{
          const d=(j%2?1:-1)*(k==='reverse'?-1:1);
          trace(54,b=>{
            const a=b*ease(t*1.5-j*.018),x0=1040*(a-.5)*d;
            return [x0,k==='cross'?x0*d*.74+j*16:k==='sky'?23*(j-8)+12*cos(a*6+t):d*(126+27*j+65*sin(a*7+t*3))];
          });light(q,j%3?1:2.4);
        }
      }
    }else if(k==='crow'||k==='leaves'||k==='grove'||k==='splinters'||k==='snow'||k==='shatter'||k==='scatter'){
      for(let j=1;j<=73;j++){
        const a=(rnd(j)+t*.62)%1,x=sin(j*3.1)*(90+415*a),y=450-885*a;
        at(x,y,3*t+j,.28+rnd(j)*.8,()=>{
          c.scale(.2+abs(cos(t*5+j)),1);
          if(k==='crow')path('M-3 -38Q38 -18 13 1L11 -11L8 4L-1 35Q-20 1 -3 -38M-1 47Q-2 4 1 -19','#040510','#a5abbc',1);
          else if(k==='grove'||k==='leaves')path('M0 -22Q-27 -9 0 18Q24 4 0 -22M0 22L2 -12','#427b38','#aff699');
          else if(k==='scatter'||k==='snow')ring(0,0,7,9,0,white,1.8);
          else path('M-7 12L4 -28L8 6L2 15Z',q+'bd',white);
        });
      }
    }else if(['armor','magma','plate','bracer','giant','guard','dome','sanctum','shield'].includes(k)){
      if(['guard','dome','sanctum','shield'].includes(k))ripple(k==='shield'?6:2,k==='dome'?.73:1,true);
      else for(let j=0;j<7;j++){
        // Layered breastplate, bands assemble from opposing sides.
        const g=ease((t-j*.073)*2.1);
        at((j%2?1:-1)*670*(1-g),-199+j*64,0,(1.06-j*.06)*g,()=>{
          const metal=c.createLinearGradient(-230,0,230,0);
          ['#11121b',q,'#131622',q,'#25151c'].forEach((col,i)=>metal.addColorStop(i/4,col));
          path('M-236 -49Q0 21 236 -49L214 29Q0 99 -214 29Z',metal,q,3);
          path('M-216 19Q0 85 216 19',null,white,2);
          for(let l=-4;l<=4;l++)dot(l*45,20-l*l*2,4,q);
        });
      }
    }else if(['stars','constellation','nodes','points','knot','net'].includes(k)){
      const n=k==='points'?64:k==='stars'?14:36;
      const pts=[];
      for(let j=0;j<n;j++){
        const a=j*2.4+t*.6,r=54+270*Math.sqrt(j/n);
        const x=r*cos(a)*u,y=r*sin(a)*u+(k==='constellation'?550*(v-.6):0);
        const g=ease(t*1.8-j/n);
        if(k==='knot'||k==='net'){
          trace(12,b=>[x*b+sin(PI*b)*sin(t*3+j)*74,y*b]);line(q+'ba',2);
        }else if(j){
          const [X,Y]=pts[max(0,j-5)];trace(1,b=>[X+(x-X)*b*g,Y+(y-Y)*b*g]);line(q+'bb',1.8);
        }
        pts.push([x,y]);glint(x,y,13*g);
      }
    }else if(['cells','link','stitch','suture','draw','knit','dew','pool'].includes(k)){
      const side=k==='link'||k==='stitch'||k==='suture';
      at(0,0,side?-1.28:.16,1,()=>{
        for(let j=0;j<2;j++){
          const helix=b=>[103*sin(b*12-5*t+j*PI)*sin(PI*b),600*(b-.5)];
          trace(96,b=>helix(b*u));light(q,3);
          for(let l=0;l<=20*u;l++){
            const [x,y]=helix(l/20);
            trace(1,a=>[x*a,y]);line(q+'a8',3);glint(x,y,8+j*4);
          }
        }
        for(let j=1;j<55;j++){
          const a=(t*.63+rnd(j))%1,x=(rnd(j+144)-.5)*500*(k==='draw'?1-a:1),y=380-760*a;
          dot(x,y,4+10*rnd(j),q+'66');glow(x,y,8,white);
        }
      });
    }else if(['bullets','barrage','drops','lances','gold','shards','rods','column','ridge','lance','polar'].includes(k)){
      const upward=['rods','column','ridge','lances'].includes(k),single=['lance','polar'].includes(k);
      const n=single?1:k==='column'?3:k==='bullets'?10:19;
      at(0,0,upward?0:k==='bullets'?-1.98:-1.19,1,()=>{
        for(let i=0;i<n;i++){
          const r=rnd(i+3),x=n===1?0:640*(i/(n-1)-.5);
          const z=single?1:upward?ease((t-.53*r)*2.8):(t*1.07+r)%1;
          at(x,upward?340:single?680*(1-v)+200:620-1350*z,(k==='rods'?-1:1)*x/1400,upward?z:1,()=>{
            const thick=k==='column'||k==='ridge';
            const w=single?34:thick?74:k==='rods'?9:k==='bullets'?21:11;
            const h=upward?(320+400*r):single?610:k==='bullets'?88:k==='drops'?52:190;
            c.scale(w,h);
            const g=c.createLinearGradient(-1,0,1,0);
            ['#20192d',q,white,q,'#403333'].forEach((col,j)=>g.addColorStop(j/4,col));
            if(k==='bullets'||k==='drops')path('M0 -1C1.4 -1 1 -.4 0 0C-1 -.4 -1.4 -1 0 -1',g);
            else path('M0 -1L1 -.87L.84 0H-.84L-1 -.87Z',thick||k==='rods'?'#0c0d19':g);
            path('M0 -1L-1 -.87L-.84 0L-.46 0L-.52 -.83Z',q+'ab');
            c.scale(1/w,1/h);glint(0,-h,11);
            if(!upward){trace(1,d=>[0,d*420]);light(q,2);}
          });
        }
      });
    }else if(['aurora','curtain','prism','split','spectrum','veil','fog','haze'].includes(k)){
      const mist=k==='fog'||k==='veil'||k==='haze';
      for(let j=0;j<76;j++){
        const d=j/75,x=840*(d-.5),y=158*sin(d*7+t*2)+42*cos(14*d+t);
        if(mist){glow(x,y+163*sin(j),112,q+'32');continue;}
        const col='hsla('+(k==='aurora'||k==='curtain'?127+d*166:d*354)+',99%,73%,';
        trace(36,b=>k==='split'?[x*b*u,-420*b*u]:[x+45*b,y+216-660*b*u+70*sin(4*b+d*5+t)]);
        line(col+'.12)',18);line(col+'.59)',2);
      }
    }else if(['poles','burial','goldwave','goldwall','collapse','tide','sink','crush','fall','burial'].includes(k)){
      const wave=['tide','collapse','goldwave','fall'].includes(k);
      for(let j=0;j<840;j++){
        const a=t*3+rnd(j)*tau,b=rnd(j+99),r=(85+355*b)*(1-v*.57);
        const x=wave?940*(b-.5):k==='goldwall'?380*sin(a):r*sin(a);
        const y=wave?460*rnd(j+4)-227+158*cos(6*b+t*4):k==='poles'?244*cos(a):650*(b-.5)+95*cos(a);
        dot(x,y,1+rnd(j+56)*4,j%7?q+'bc':white);
      }
      if(k==='poles'||k==='burial')ripple(4,.57,true);
    }else if(['bind','coil','whip','vortex','eye','spin','bubble'].includes(k)){
      const chain=o.kg==='kg_adamantine_chains';
      for(let j=0;j<5;j++){
        const curve=a=>{
          const b=j*2+t*4+u*a*6;
          return [(350-j*28)*cos(b),96*sin(b)+j*76-135+(k==='whip'?220*sin(5*a+t*3):0)];
        };
        if(chain)for(let l=0;l<38;l++){
          const [x,y]=curve(l/38),[X,Y]=curve((l+1)/38);
          ring(x,y,24,l%2?7:13,Math.atan2(Y-y,X-x),q,6);
        }else{trace(75,curve);light(q,k==='spin'?4:2);}
      }
    }else if(['blast','mines','field','orb','sun','melt','scarlet','core','caldera','meteor','earth'].includes(k)){
      const n=k==='field'?17:k==='mines'?7:k==='caldera'?11:1;
      for(let j=0;j<n;j++){
        const z=ease((t-.67*j/n)*1.8);
        const x=n===1?0:(rnd(j+23)-.5)*685,y=k==='meteor'?-510+610*v:n===1?0:325-515*rnd(j+6)*z;
        const radius=(n===1?155:42)*z;
        if(!radius)continue;
        glow(x,y,radius*1.9,q+'cd');dot(x,y,radius,k==='scarlet'||k==='meteor'?'#0b070f':q);
        glow(x-radius*.42,y-radius*.4,radius*.72,k==='scarlet'?'#ff23004a':white);
        ring(x,y,radius*1.08,radius*1.08,0,white,2);
        if(k==='mines'||k==='blast'||k==='field')ring(x,y,4*radius,2*radius,.1,q,3);
      }
    }else if(['cut','slash','blade','edge','step','hammer','piston','strikes','storm','arc','erase','drip'].includes(k)){
      const n=k==='strikes'?40:k==='storm'||k==='drip'?23:k==='step'?14:4;
      for(let j=0;j<n;j++){
        const sweep=ease((t-.55*j/n)*2),r=rnd(j);
        at(0,n>5?524*(r-.5):25*j-44,k==='storm'||k==='drip'?1.66:k==='strikes'?j*2.39:k==='erase'?0:-.45,1,()=>{
          trace(42,a=>[1140*(a*sweep-.5),k==='arc'||k==='storm'?58*sin(15*a+j+t*8):k==='erase'?0:103*sin(a*sweep*PI)]);
          light(q,j===0?8:1.75);glint(960*(sweep-.5),0,29);
        });
      }
    }else{
      const inv=k==='invert'||k==='echo';
      ripple(k==='break'?8:4,k==='halo'?.27:k==='ripple'?.54:1,inv);
      if(k==='bloom'||k==='cage'||k==='freeze')around(13,t*.18,i=>{
        c.translate(0,-(330-(k==='bloom'?1-v:v)*150));
        path('M0 -87L31 -20L0 71L-32 0Z',q+'ad',white,2);
        path('M0 -87L11 0L0 71L-32 0Z','#ffffffaa');
      });
    }
    c.restore();
  }
  return {play,draw,scene};
})();
