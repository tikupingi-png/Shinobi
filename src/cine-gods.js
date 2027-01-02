// Ōtsutsuki. All coordinates and particle paths are functions of time, including on a repeat.
// Combat supplies a snapshot. This module has no access to the live fight, saves or random stream.
var CineGod=(function(){
  const {min,max,sin,cos,abs,pow,exp,sqrt,PI}=Math,T=2*PI;
  const {S,clip,ease,frac,path,paint}=CineBrush;
  const ink='#070c18',ivory='#fff4ce',gold='#ffd27e',ice='#aeeaff';
  const beat=(p,at=.52,width=.07)=>exp(-(((p-at)/width)**2));
  const images=new Map();
  const key=(eye,k)=>'god_'+(k==='k'||k==='h'?'shu':eye)+'_'+k;
  function details(kind,o){
    const [,base,k]=kind.split('_'),eye=o.eye||base,meta=o.meta||{};
    const repeat=!!o.repeat&&base!=='shu',intro=!repeat&&o.opening!==false?1.5:0;
    const duration=k==='h'?4:k==='k'?3:k==='g'?(repeat?1.35:5):(repeat ? .8 :2.5);
    const god=GODEYES.EYES[eye];
    const title=k==='h'?'A forebear':k==='k'?'Take it back':eye==='kokugan'&&k==='g'&&meta.kept?'Throw back':
      GODEYES.BTN[eye][k][0].replace(/^\S+ /,'');
    return {kind,god:true,eye,meta,mark:base==='shu'?'集魂':god.j,title,repeat,intro,length:intro+duration};
  }
  function load(o){
    const ids=o.kind==='god_shu_h'?[o.meta.original,o.eye]:o.intro?[o.eye]:[];
    return Promise.all(ids.filter(id=>GODEYES.IDS.includes(id)).map(id=>{
      if(!images.has(id)){
        const im=new Image();im.src='godeyes/'+id+'.webp';images.set(id,im);
      }
      return images.get(id).decode?.().catch(()=>{});
    }));
  }
  function eyes(c,w,h,id,t){
    const im=images.get(id);
    c.save();
    EYEFX.draw(c,w,h,{eye:'byakugan',eyePair:[im?.naturalWidth?im:'byakugan','byakugan']},t);
    c.restore();
  }
  function frame(c,w,h,o,t,q,rand){
    if(t<o.intro){
      eyes(c,w,h,o.kind==='god_shu_h'?o.meta.original:o.eye,.42+t*.97);
      c.fillStyle='rgba(0,0,0,'+S((t-1.31)/.19)+')';c.fillRect(0,0,w,h);
      return;
    }
    const age=t-o.intro,u=clip(age/(o.length-o.intro)),p=o.repeat ? .29 +.59*u:u;
    const scale=min(w/800,h/1120),v={width:w/scale,height:h/scale,quality:q,meta:o.meta,rand};
    c.save();c.translate(w/2,h/2);c.scale(scale,scale);
    c.lineJoin='round';c.lineCap='round';
    CineScenes[o.kind](c,p,v);
    c.restore();
    if(o.kind==='god_shu_h'){
      if(p>.555)eyes(c,w,h,p<.739?o.meta.original:o.eye,1.51-1.11*beat(p,.739,.043));
      c.fillStyle='rgba(0,0,0,'+beat(p,.555,.033)+')';c.fillRect(0,0,w,h);
    }
    const f=min(S(u/.055),S((1-u)/.09));
    if(f<1){c.fillStyle='rgba(0,0,0,'+(1-f)+')';c.fillRect(0,0,w,h)}
  }
  function foley(o,{air,ring,debris,metal,strike}){
    const [,id,k]=o.kind.split('_'),len=o.length-o.intro;
    const hit=len*(o.repeat ? .39 :.52);
    if(o.intro)ring(-1.26,.98,109,57,.22);
    air(0,len,.18,id==='jiku'?4200:330,.36);
    if(id==='shinju'){
      debris(.02,hit,18,.38);
      if(k==='g'){air(hit,.47,.47,6400);strike(hit,.8+(o.meta.store||0)/240)}
      else ring(hit,.56,157,72,.25);
    }else if(id==='jiku'||id==='jogan'){
      air(hit*.34,hit*.67,.43,1900,.84);ring(hit,.46,920,98,.24);
      if(k==='g'&&id==='jogan')strike(len*.78,.59);
    }else if(id==='nichirin'){
      air(hit-.13,.59,.37,3100,.38);if(k==='g'){metal(hit,.84);debris(hit+.34,1,18,.55)}
    }else if(id==='sozo'&&k==='a'&&o.meta.made==='bell'){
      for(const f of [108,278,430,657])ring(hit,len-hit,f*1.03,f,.21);
    }else if(id==='senri'){
      if(k==='a')for(const s of [.18,.51,.84])air(len*s,.19,.31,1720);
      if(k==='d')metal(hit,.37);
      if(k==='g')for(let j=1;j<=6;j++)air(len*j/7,.18,.27,570);
    }else if(id==='kagan'||id==='shu'){
      air(.06,len*.87,.32,1500,.54);ring(hit,.65,171,94,.22);
    }else if(k==='d'&&id==='sozo'){
      air(hit,.63,.53,4890);debris(hit,len*.33,20,.36);
    }else{
      ring(.04,hit,95,34,.18,.64);strike(hit,.71);debris(hit,len*.3,14,.36);
    }
  }

  // Watercolour, cloth, and cut-paper silhouettes shared by the individual compositions.
  function studio(c,v){
    const {fill,line,dot,ring,glow,oval,chunk}=CineInk(c,v),R=v.rand;
    const P=(d,f,s,w)=>path(c,d,f,s,w);
    const grad=(from,to,...colors)=>paint(c.createLinearGradient(0,from,0,to),...colors);
    function at(x,y,s,r,body,alpha=1,sy=s){
      if(alpha<=0||s===0||sy===0)return;
      c.save();c.translate(x,y);c.rotate(r);c.scale(s,sy);c.globalAlpha*=clip(alpha);
      body();c.restore();
    }
    function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
    function circle(x,y,r,col,a=1){at(x,y,1,0,()=>dot(0,0,r,col),a)}
    function ellipse(x,y,rx,ry,col){at(x,y,rx,0,()=>dot(0,0,1,col),1,ry)}
    function mask(d,body){
      c.save();c.clip(new Path2D(d));body();c.restore();
    }
    function rocks(x,y,time,radius,color=gold,n=56){
      if(time<=0)return;
      for(let i=0;i<n*v.quality;i++){
        const d=clip(time*(.61+R(i+4)*.85)),a=R(i)*T;
        const s=(1-d)*radius*(.006+R(i+54)**5*.05);
        const X=x+d*radius*cos(a),Y=y+d*radius*(sin(a)-.72)+d*d*radius*1.34;
        if(i%3===0)chunk(X,Y,s,a+d*5,i);else dot(X,Y,s*.32,color);
      }
    }
    function spire(x,y,s,col){
      at(x,y,s,0,()=>{
        line([0,-260,0,-128],col,4);
        for(let i=0;i<8;i++)dot(0,-242+i*5,2+i*.55,col);
        for(let i=0;i<5;i++){
          at(0,-165+i*36,.7+i*.15,0,()=>{
            rect(-36,-12,72,48,col);
            P('M-65 -6Q-39 1 0 -37Q40 0 65 -6L54 6L34 11H-34L-54 6Z',col);
            for(let j=-2;j<=2;j++)rect(j*12-3,13,6,9,j%2?'#ffcd839c':'#fca44c82');
          });
        }
      });
    }
    function pine(x,y,s,col=ink){
      at(x,y,s,0,()=>{
        line([0,5,-4,-74,1,-166],col,6);
        for(let i=0;i<14;i++){
          const w=(8+i*2.7)*(.6+R(x+i)*.76),a=-177+i*11;
          fill([0,a-13,w*.54,a+7,w,a+18,5,a+13,-w,a+22,-w*.5,a+9],col);
        }
      });
    }
    function sky(top,edge,sun,x,y,r,t=0){
      rect(-1200,-1300,2400,2600,grad(-810,780,top,edge,edge,ink));
      if(r){
        glow(x,y,r*1.88,sun,.48);dot(x,y,r,sun);
        for(let i=0;i<83;i++){
          const a=i*2.399,b=R(i)*.83*r;
          dot(x+cos(a)*b,y+sin(a)*b,r*.15*R(i+99),'#cc6c4310');
        }
      }
      for(let i=0;i<54;i++){
        const y=-735+R(i+6)*840,x=1220*R(i+52)-610+t*42;
        const a=85+R(i)*284;
        fill([x-a,y,x-45,y-8,x+48,y-8,x+a*.71,y-4,x+38,y+4],i%3?'#fff5dc1c':'#050c2025');
      }
    }
    function ridges(y,col,seed,h){
      const xy=[-1030,1330];
      for(let x=-1030;x<=1030;x+=16){
        xy.push(x,y-h*(.42+.2*sin(x/86+seed)+.16*cos(x/41)+.33*sin(x/182+seed)+R(seed+x)*.1));
      }
      fill(xy.concat([1050,1330]),col);
    }
    function valley(t,top='#0a1937',edge='#8ca9bd',sun='#ffe8b6'){
      sky(top,edge,sun,-156,-292,149,t);
      for(let i=0;i<4;i++)ridges(92+i*60,[top+'57',top+'81',top+'90','#0e1726'][i],i*4,231-i*17);
      for(let i=0;i<32;i++)pine((i%2?1:-1)*(194+R(i)*311),268+R(i+5)*36,.32+R(i+4)*1.48,'#0b1423');
      rect(-1100,276,2200,940,grad(276,795,'#476073','#0d1926','#04070e'));
      for(let i=0;i<128;i++){
        const y=276+R(i)*512,x=R(i+71)*920-460;
        line([x,y,x+8+R(i+39)*114,y+2*sin(12*t+i)],abs(x+182)<103?sun+'56':'#1013206b',.8+R(i*3)*4);
      }
    }
    function blade(x,y,s,a){
      at(x,y,s,a,()=>{
        P('M-156 -8Q68 -3 229 -38L207 -17Q75 7 -156 9Z','#ffeccc','#34293d',2);
        P('M-156 -8Q68 -3 229 -38L188 -22Q42 2 -156 4Z','#899bac');
        rect(-243,-11,94,22,ink);rect(-157,-27,8,54,gold);
        for(let i=0;i<6;i++)line([-239+14*i,-9,-230+14*i,8],'#976442',5);
      });
    }
    // Feet at the origin. The walking stride moves both legs under the coat.
    function figure(x,y,s,a=0,walk=0,light=false){
      at(x,y,s,a,()=>{
        const base=light?'#e6d9bb':'#101426',rim=light?'#fff6d5':'#e7aa68',shade=light?'#7b7682':ink;
        for(const z of [-1,1]){
          const step=sin(walk)*z;
          at(z*14,-94,1,z*.09+step*.38,()=>{
            P('M-19 -6L18 -2L13 43L9 52L11 83Q33 89 29 94L-10 94L-16 51L-20 35Z',ink);
            for(let i=0;i<4;i++)line([-11,62+i*6,10,60+i*6],shade===ink?'#4b4d60':shade,3);
          });
        }
        P('M-14 -218Q-36 -211 -41 -190L-65 -134Q-66 -124 -45 -115L-29 -148L-33 -106Q-39 -73 -63 -41Q-27 -44 -7 -61L3 -103L21 -52Q49 -52 63 -66Q34 -92 31 -117L27 -161L50 -111Q67 -117 71 -129L43 -196Q35 -209 11 -216Z',base,rim,1.8);
        P('M-32 -194L-12 -169L14 -149L-11 -196L34 -173L22 -139L50 -72L19 -91L0 -110L-42 -61L-20 -142Z',shade);
        P('M-29 -146L29 -139L31 -124L-34 -133Z','#8a4533');
        P('M-19 -238Q-27 -266 2 -268Q27 -265 20 -234L14 -210L-13 -212Z',ink,rim,1.7);
        P('M-20 -239Q-33 -240 -34 -222Q-31 -259 -13 -254L12 -254L20 -250L19 -245L-17 -248L-38 -228Z','#474059');
        P('M-38 -122L-49 -77L-25 -107L-34 -87L-3 -126M27 -106L51 -68L38 -72Z',base);
        P('M-36 -193Q-37 -162 -58 -132L-41 -148L-31 -175M42 -183L62 -128L45 -151Z','#66607470');
        line([-27,-89,-18,-120,-12,-108],rim,.8);
        P('M-29 -231L11 -242L32 -219L25 -193L-10 -201L-32 -214Z',base,rim,1.5);
        // Long trailing collar and weighted hem.
        const a=13*sin(walk+.4);
        P('M-12 -219Q-79 '+(-201+a)+' -115 '+(-238+a)+'Q-80 '+(-196+a)+' -15 -206Z',light?'#ba8855':'#ad4934');
        line([-23,-221,5,-216,29,-222],rim,2);
      });
    }
    function palm(x,y,s,angle){
      at(x,y,s,angle,()=>{
        P('M-420 196L-237 58Q-167 4 -78 4L-32 -41L19 -86Q41 -97 39 -71L-14 -11L53 -22L134 -65Q159 -70 150 -49L104 -13L198 -56Q219 -55 205 -36L131 1L196 -16Q224 -10 196 6L76 69Q18 98 -24 104L-263 292Z',grad(-96,145,'#ffecbe','#bb7b55','#412239'),ink,5);
        P('M-167 88Q-30 20 24 56L138 12L77 69Q3 111 -38 100L-110 156Z','#653443');
        P('M-420 93L-131 -6L-50 144L-300 365L-542 330Z','#19243a',gold,3);
        line([-182,16,-94,169,-209,258],'#846642',12);
        line([-12,-8,32,1,107,-13,149,-42],'#784033',4);
        line([2,10,62,18,151,-7],'#784033',3);
        line([-74,16,-32,23,-12,44],'#713a35',4);
      });
    }
    function comet(x,y,r,col,t){
      glow(x,y,r*2.3,col,.72);
      at(x,y,r/100,t,()=>{
        for(let i=0;i<12;i++){
          c.rotate(T/12);
          P('M-45 34Q-132 -29 -4 -115Q-65 -69 12 -51Z',i%3?col+'b4':ivory);
        }
        dot(0,0,56,col);dot(0,0,39,ivory);glow(0,0,87,ivory,.82);
      });
    }
    return {P,grad,at,rect,circle,ellipse,mask,rocks,spire,pine,sky,ridges,valley,blade,figure,palm,comet,fill,line,dot,ring,glow,oval,chunk,R};
  }

  function register(id,k,draw){
    CineScenes[key(id,k)]=(c,p,v)=>draw(c,p,studio(c,v),v);
  }
  // Shinjugan. Tapering roots follow the same channels in both directions.
  function root(b,i,p,up=false){
    const {R,line,fill,glow,dot}=b,z=i%2?1:-1;
    const t=clip(p),x0=70*z,x1=z*(106+R(i+12)*358);
    const spine=[],l=[],r=[];
    for(let j=0;j<=32;j++){
      const u=j/32*t,y=555-u*(661+R(i+1)*388),x=x0+(x1-x0)*sin(3.1*u)+z*65*sin(u*8+i);
      const w=(37+26*R(i+51))*pow(1-u,1.3)*(1+.12*sin(j));
      spine.push(x,y);l.push(x-w,y);r.unshift(x+w,y);
      if(j%6===0&&j>6)line([x,y,x+44*z,y-36,x+77*z,y-133,x+88*z,y-149],'#382425',w*.45);
    }
    fill(l.concat(r),'#2d1f24');line(l,'#ad7747',3);line(spine,'#724535',4);
    if(!up){
      const f=frac(p*1.14+i*.34);
      const n=2*Math.floor(30*(1-f));
      line(spine.slice(n,n+6),'#ffd882',5);glow(spine[n],spine[n+1],53,gold,.78);
      dot(spine[n],spine[n+1],7,ivory);
    }
  }
  register('shinju','a',(c,p,b)=>{
    const {valley,glow,figure,palm,rocks}=b;
    valley(p,'#132122','#8da989','#ffce7e');
    figure(34,220-119*ease(p),1.45,-.08);
    for(let i=0;i<7;i++)root(b,i,2.1*p-.035*i);
    rocks(0,320,p*1.73,435);
    palm(-37,434,.9,-.15);glow(-6,391,260,gold,S((p-.27)/.54));
  });
  register('shinju','d',(c,p,b)=>{
    const {valley,at,P,comet,glow,line,R}=b;
    valley(p,'#17242b','#628b82',ivory);
    const d=ease(p/.66);
    for(const z of [-1,1])at(241*z,291,z*(1+.2*d),z*(-.28-d*.41),()=>{
      P('M-97 511L-65 -232L-108 -308L-60 -405L46 -390L75 -279L118 539Z','#ab7657',ink,6);
      for(let j=0;j<10;j++){
        const x=-97+j*20,y=381-(675+R(j)*151)*ease((p-j*.024)/.51);
        if(j%3===0)P('M'+x+' '+(y+147)+'l-44 -60 12 -52 -20 -99 35 97 -6 47 28 28Z','#583927','#d99053',3);
        P('M'+x+' 390l-5 -82L'+(x+6)+' '+(y+105)+'l-9 -55 20 -56 20 24 -7 49 14 140 -7 580Z',j%3?'#462728':'#713d2e','#da9956',2);
        P('M'+(x+12)+' 388q-20 -151 0 -256t-6 -192L'+(x+9)+' '+(y+86),'','#b87547',3);
        if(j%3===0)for(let k=3;k>0;k--)b.ellipse(x+7,89-45*j,k*3.2,k*9,k%2?'#362122':'#b37b44');
      }
    },1,1.18);
    comet(0,-620+536*ease(p/.59),max(0,140*(1-S((p-.44)/.28))),ice,p*9);
    glow(0,-66,354,gold,beat(p,.58,.13));
  });
  register('shinju','g',(c,p,b,v)=>{
    const {valley,figure,R,line,rocks,glow,oval}=b;
    const energy=clip((v.meta.store??75)/100),rise=ease((p-.41)/.21);
    valley(p,'#100d24','#60405a','#ffc95a');figure(0,207,1.3);
    for(let i=0;i<6;i++)root(b,i,.48*ease(p/.38),true);
    oval(0,235,498,.34,gold,.9*S(p*3));
    glow(0,120,603,'#f8c154',beat(p,.54,.15));
    for(let i=0;i<1+Math.floor(energy*4);i++){
      const delta=i?(i%2?1:-1)*(104+R(i)*485):0,a=[];
      const phase=Math.floor(p*14),width=(i?4:8+17*energy)*(1-S((p-.66)/.33));
      if(!rise||width<.1)continue;
      for(let j=0;j<=64;j++){
        const u=j/64*rise,seed=i*137+j+phase;
        const x=delta*u+96*sin(i*3+13*u)+30*cos(41*u+i)+17*sin(u*95+i)+(R(seed)-.5)*43;
        const y=260-(872+energy*624)*u;
        a.push(x,y);
        if(j%9===4){
          const twig=[x,y],side=j%2?1:-1;
          for(let k=1;k<14;k++)twig.push(x+side*(k*14+R(k+seed)*40),y-13*k+28*sin(k*.6)+R(k+seed+8)*24);
          line(twig,'#ffb73f',width*.29);line(twig,ivory,width*.086);
        }
      }
      line(a,'#ffb43939',width*4.8);line(a,'#ff982d',width*1.8);line(a,ivory,width*.82);
    }
    rocks(0,222,2*(p-.41),459+energy*294);
  });

  function print(b,x,y,s,a,col){
    b.at(x,y,s,a,()=>{
      b.P('M-23 4Q-48 -57 -6 -64Q23 -67 24 -27L17 2Z',col);
      b.P('M-20 13L16 10L18 37Q-8 66 -21 38Z',col);
      for(let j=0;j<5;j++)b.dot(12-j*10,-72+j*j*.8,6-j*.66,col);
    });
  }
  register('jiku','a',(c,p,b)=>{
    const {valley,figure,fill,line,chunk,glow,ellipse}=b;
    valley(p,'#151931','#9f93ad','#ffdc99');
    for(let i=-1;i<20;i++){
      const y=122+i*37;
      fill([-910,y+139,910,y-142,910,y-107,-910,y+173],i%2?'#36242b':'#513632');
    }
    for(let i=-2;i<=2;i++){
      const x=i*212,y=18-i*32;
      line([x,y-52,x,y+128],ink,20);
      line([x,y,x+100,y+22,x+212,y-32],gold,4);
    }
    const change=S((p-.43)/.105);
    const x=-212+414*change,y=316-change*107;
    figure(64,311,1.43,-.07);
    chunk(202-414*change,133+107*change,109,1,7);
    for(const z of [-1,1]){
      const x=z*210;
      ellipse(x,263-z*42,98,17,ink);
      glow(x,66,235,'#c7e9ff',beat(p,.48,.13));
      for(let j=0;j<10;j++){
        const t=clip((p-.31-.012*j)/.32);
        line([x-70+13*j,234-496*t,x-70+13*j,234-242*t],ice,3*sin(t*PI));
      }
    }
    figure(x,y,1.4,.15*sin(change*PI),0,true);
  });
  register('jiku','d',(c,p,b)=>{
    const {rect,grad,R,line,rocks,blade}=b;
    rect(-1200,-1300,2400,2600,grad(-700,650,'#253964','#bbcad1','#688394','#12192f'));
    for(let i=0;i<304;i++){
      const x=R(i)*1010-505,y=R(i+20)*1770-885;
      line([x,y,x+13+R(i+1)*39,y-4],'#3846625c',2);
    }
    print(b,-132,148,2.5,-.36,'#546681');print(b,56,-31,2.85,.19,'#38445e');
    const t=ease((p-.21)/.35);
    blade(-210,-1245+710*t,2.45,1.25);
    rocks(47,-40,(p-.45)*2.34,517,ivory);
    for(let i=0;i<6;i++)b.at(53,-46,1.4+5*ease((p-.48-i*.025)/.42),0,()=>b.ring(0,0,72,ivory,1),p>.48+i*.025?1-S((p-.55)/.43):0,.6+i*.21);
  });
  register('jiku','g',(c,p,b,v)=>{
    const {valley,R,figure,ellipse,glow,line,dot}=b;
    const a=min(.264,p)+max(0,p-.86);
    valley(a,'#021120','#6799b8',ice);
    figure(153,219,1.14,-.27);
    for(let j=0;j<2;j++){
      if(j===1){
        const x=-258+516*S((p-.18)/.77);
        ellipse(x,322,118,17,'#0609159f');figure(x,323,1.66,0,p*17,true);
      }
      for(let i=0;i<(j?42:135)*v.quality;i++){
        const x=R(i+193*j)*1040-520,y=frac(R(i+7)+a*(1.9+R(i)))*1860-930;
        const r=(j?7:2)+R(i+49)**5*11;
        if(p<.265||p>.86)line([x-6,y-100,x,y],ice+'84',1.8);
        else{
          ellipse(x,y,r,1.36*r,'#92d2ea94');dot(x-r*.33,y-r*.56,.32*r,ivory);
          if(j)glow(x,y,r*3.1,ice,.24);
        }
      }
    }
  });

  function fire(b,x,y,s,t){
    const {R,at,P,glow}=b;
    at(x,y,s,0,()=>{
      glow(0,-85,240,'#ff7020',.83);
      for(let i=0;i<22;i++){
        const f=frac(R(i)+t*3),h=1.6-f;
        at(182*(R(i+43)-.5),-118*f,.45+h*R(i),sin(i+t*13)*.32,()=>{
          P('M0 11Q-47 -3 -20 -86Q-7 -61 11 -133C-13 -77 67 -43 25 -4Z',i%3?'#ff8b21':'#f35016');
          P('M-12 5Q-16 -46 7 -73Q-2 -41 22 -21L13 7Z','#ffed82');
        },1-f);
      }
    });
  }
  register('nichirin','a',(c,p,b)=>{
    const {rect,grad,P,at,line,glow}=b;
    rect(-1260,-1300,2520,2600,grad(-531,649,'#130d1c','#652532','#160e20'));
    at(0,0,1,-.38,()=>{
      P('M-224 -1200L204 -980L172 -283L271 268L165 343L151 489L51 517L-36 461L-48 314L-272 276Z','#b17854',ink,9);
      P('M-312 -1100L248 -940L205 -199L292 294L-302 353L-227 -288Z','#1b2537',gold,5);
      for(let j=0;j<7;j++)P('M'+(-215+j*61)+' 262l32 -548 -2 523Z','#394153');
      for(const y of [236,251,300])line([-279,y+35,285,y-17],gold,y===251?5:2);
      for(let i=-4;i<=4;i++)line([i*58-21,285-i*5,i*58,260-i*5,i*58+23,281-i*5],gold,3);
    });
    const lit=S((p-.31)/.36);
    glow(64,118,50+lit*337,'#ff9b37',.91);
    b.dot(64,118,6,ivory);
    fire(b,68,143,1.89*lit,p);
    fire(b,125,108,1.38*S((p-.5)/.45),p*1.4);
  });
  register('nichirin','d',(c,p,b)=>{
    const {rect,grad,line,figure,pine,glow,R,at}=b;
    rect(-1200,-1200,2400,2400,grad(-810,584,'#1e2133','#fae2ad','#a96b40','#241723'));
    for(let j=-9;j<=10;j++){
      const y=j*101;
      for(let k=-3;k<=3;k++){
        const x=241*k+j%2*116;
        line([x,y,x,y+101,x+241,y+101],'#5937249f',5);
        for(let i=0;i<8;i++)line([x+i*23,y+5,x+i*23+26,y+R(i*j)*40],'#6334252b',3);
      }
    }
    const sun=S((p-.28)/.15);
    if(p<.39){figure(-65,310,2.1,-.15);glow(0,-50,760,'#fff5b6',sun)}
    else{
      at(0,30,1,-.16,()=>{pine(264,560,5);figure(-132,341,2.4,-.23);b.blade(93,56,1.4,-1.13)});
      rect(-960,-980,1920,1960,'#e1a34b33');
    }
    at(0,0,1,0,()=>rect(-1200,-1300,2400,2600,'#fffddf'),beat(p,.41,.13));
  });
  register('nichirin','g',(c,p,b)=>{
    const {sky,ridges,spire,line,at,mask,glow}=b;
    const cut=S((p-.48)/.45),y=-40;
    function city(){
      sky('#360e26','#f57936','#fff6a3',-4,-126,262,p);
      ridges(225,'#c13824',3,163);
      for(let i=-5;i<=5;i++)spire(i*132,295,1.12+b.R(i)*2,'#431b2b');
      ridges(362,'#170f1c',7,180);
      for(let i=-2;i<=2;i++)spire(330*i,553,1.23+b.R(i)*1.31,ink);
    }
    mask('M-1200 -248L1200 168V1400H-1200Z',city);
    mask('M-1200 -248L1200 168V-1410H-1200Z',()=>at(245*cut,-118*cut,1,.04*cut,city));
    const a=-872+1744*ease((p-.2)/.26);
    if(a>-869){
      line([-901,y-156,a,y+.1733*a],gold,2+beat(p)*13);
      line([-901,y-156,a,y+.1733*a],ivory,3);
      glow(a,y+.17*a,289,gold,.86);
    }
  });

  // Scale. The horizon stays fixed as the pebble takes up more and more of the sky.
  register('kokugan','a',(c,p,b)=>{
    const {valley,at,spire,rocks,palm,P,grad,fill,R}=b;
    valley(p,'#221831','#e0925b','#ffe7a9');
    for(let i=-3;i<=3;i++)spire(i*155,335,.47+R(i+3)*.51,ink);
    palm(-357,458,1.63,-.52);
    const f=S((p-.21)/.52),y=121-479*sin(PI*clip(p/.83))+79*f;
    at(-128+188*f,y,.044+f*1.05,-.86*(1-f),()=>{
      P('M-453 -75L-286 -258L-220 -237L-153 -391L-121 -346L-34 -494L96 -324L151 -342L267 -171L328 -198L430 -43L171 68L32 46L-149 93Z',grad(-470,93,'#fff0c8','#704c46','#251e2f','#131322'),ink,4);
      P('M-34 -492L-62 -311L-134 -189L-149 -105L-50 -215L-8 -260L28 -70L-7 -318L77 -172L212 -75L88 -317Z','#3c2730');
      P('M-34 -495L-125 -345L-64 -382L-92 -290L-25 -408L42 -358Z','#ffe4b2');
      for(let j=0;j<52;j++){
        const x=R(j)*562-281,y=abs(x)*.79-260+R(j+64)*130;
        fill([x,y,x+13,y+54,x+x*.23,y+106],j%4?'#0c10244d':'#fff1c244');
      }
    });
    rocks(0,262,(p-.64)*3,530);
  });
  register('kokugan','d',(c,p,b)=>{
    const {sky,ridges,at,P,grad,line,rocks,figure,R}=b;
    sky('#110e27','#e17951','#ffe892',-207,-150,153,p);
    ridges(388,'#28192c',6,195);
    figure(-88,271,.58-.44*ease(p/.4),0,0,true);
    const z=ease((p-.08)/.63);
    at(0,-453+465*z,.3+z*.87,.42-z*.56,()=>{
      P('M-152 -1481L173 -1394L133 -374Q319 -169 233 19Q155 157 -51 107Q-184 90 -197 -53Q-233 -157 -143 -361Z',grad(-625,118,'#40354b','#1b1b2b','#100d18'),gold,4);
      P('M-178 -178Q-248 -35 -150 62Q-18 159 158 76Q306 1 199 -190L94 -350Q-20 -392 -127 -326Z','#402a33','#915740',13);
      for(let j=0;j<15;j++){
        const y=-325+j*26,w=100+76*sin(j*.20);
        P('M-'+w+' '+y+'q'+w+' -26 '+2*w+' 5l-7 11q-'+w+' -17 -'+2*w+' -3Z',j%3?'#1e1622':'#22182a');
      }
      for(let i=0;i<9;i++)line([-134,-462-i*35,139,-420-i*35],'#947c69',21);
    });
    for(let i=0;i<90;i++){
      const x=R(i)*1074-537,y=210+R(i+73)*496;
      b.fill([x,y,x+26,y,x+48*sin(i+p),y-136-R(i+46)*140],i%3?ink:'#483039');
    }
    rocks(0,271,(p-.52)*2.6,653);
  });
  register('kokugan','g',(c,p,b,v)=>{
    const {valley,palm,at,comet,ellipse,glow,R,rocks}=b;
    const back=v.meta.kept>0;
    valley(p,'#090d2b','#7064a1',ivory);
    palm(-38,238,1.87,.05);
    const t=back?1-S((p-.41)/.32):S((p-.23)/.44);
    const x=16-101*(1-t),y=-219+t*387;
    if(t<1)comet(x,y,214*(1-t),'#cc6eff',p*7);
    if(back)for(let i=0;i<9;i++){
      const f=clampFlight(p,i);
      if(f>0)comet(x+sin(i*3)*f*512,y-f*399,61*f,i%2?gold:ice,i+p*4);
    }
    at(x,y,1,t*1.15,()=>{
      ellipse(0,0,9+t*8,6,ivory);glow(0,0,92,gold,.78);
      for(let j=0;j<43;j++)b.dot((R(j)-.5)*121,10-frac(R(j+44)+p)*242,R(j+8)*3,gold);
    });
    if(back)rocks(x,y,(p-.52)*2,412,ivory);
  });
  function clampFlight(p,i){return ease((p-.48-i*.012)*3)}

  const objects={
    bell:'M-40 -299Q-72 -401 0 -399Q72 -401 40 -299L21 -299Q50 -364 0 -370Q-50 -364 -21 -299ZM-35 -299Q-174 -283 -185 -107L-213 137L-251 203L-251 225H251V203L213 137L185 -107Q174 -283 35 -299Z',
    anvil:'M-324 -120Q-258 14 -119 23L-85 21Q-19 91 -135 144V188H205V142Q99 101 145 -31H261V-162H-113V-120Z',
    spear:'M-12 -954H12V-44L55 -84L36 42L0 292L-36 42L-55 -84L-12 -44Z',
    wall:'M-378 -306H378V284H-378Z'
  };
  register('sozo','a',(c,p,b,v)=>{
    const {valley,figure,P,mask,rect,grad,line,at,dot,ellipse,ring,rocks}=b;
    valley(p,'#173037','#b7b789',ivory);
    const form=v.meta.made||'bell',fall=pow(clip((p-.21)/.4),2);
    figure(0,302,.72);
    at(0,-349+fall*(form==='wall'?397:438),.84+.16*fall,form==='wall'?-.38*(1-fall):.09*(1-fall),()=>{
      const obj=objects[form];
      c.setLineDash([7160*ease(p/.31),8000]);P(obj,null,ink,13);c.setLineDash([]);
      mask(obj,()=>{
        rect(-500,-1200,1000,1550,grad(-360,272,'#e1c684','#a98547','#322b2f','#66533a','#2a1b22'));
        if(form==='bell'){
          for(let i=0;i<33;i++){
            const x=i%11*28-140,y=-172+Math.floor(i/11)*30;
            dot(x,y,10,'#241d1c');dot(x-2,y-2,7,'#c5a762');
          }
          for(const y of [-197,-87,86,117,166,193]){
            line([-249,y,249,y],ink,12);line([-249,y-4,249,y-4],gold,3);
          }
          ring(0,0,60,gold,7);ring(0,0,50,ink,5);b.spire(0,33,.25,ink);
        }else if(form==='wall'){
          for(let i=-5;i<5;i++){
            line([-386,i*67,386,i*67],ink,10);
            for(let j=-3;j<4;j++){const x=j*161+i%2*81;line([x,i*67,x,i*67+67],ink,9)}
          }
        }else {
          for(let i=0;i<6;i++)b.fill([i*27-130,-416,i*27+47,-452,i*22+296,292],'#ffffff23');
          if(form==='spear')line([0,-149,0,282],gold,6);
        }
        const pen=-480+966*S(p/.43);
        rect(pen,-900,1000,1700,'#e9dbbd');
        for(let i=0;i<52;i++)line([pen-17,-392+13*i,pen+40*b.R(i),-383+13*i],ink,12);
      });
      if(form==='bell')ellipse(0,225,249,18,ink);
    });
    rocks(0,288,(p-.58)*3,569);
  });
  register('sozo','d',(c,p,b,v)=>{
    const {sky,ridges,comet,R,dot,line}=b;
    sky('#19354b','#dbae72','#ffefd7',199,-354,99,p);
    for(let i=0;i<6;i++)ridges(116+i*68,['#ad704a','#955336','#874933','#723531','#492636','#271b27'][i],i,163);
    const x=270-398*ease(p/.8);
    let edge='M0 -930';
    for(let i=0;i<105;i++)edge+='L'+(71*(R(i+3)-.5)+14*sin(p*15+i))+' '+(i*10-565);
    b.mask(edge+'V990H900V-930Z',()=>comet(x,-100,178*(1-S((p-.49)/.29)),gold,11*p));
    for(let i=0;i<975*v.quality;i++){
      const a=R(i)*T,r=154*sqrt(R(i+11)),s=clip((p-.28-R(i+331)*.34)*2.5);
      if(!s)continue;
      const X=-s*(86+R(i+7)*535)+43*sin(i+6*p)*s,Y=-100+r*sin(a)+s*s*537;
      if(i%6)dot(X,Y,1.6+R(i+96)*4.3,i%3?gold:'#fff1d2');
      else line([X,Y,X+6*s,Y-31*s*s],'#cf995c',3);
    }
  });

  function beast(b,ox,time){
    const {P,grad,at,line,dot}=b;
    const fur=grad(-291,5,ox?'#998070':'#edc284',ox?'#43373b':'#955643','#271e2b');
    for(const z of [-1,1])at(0,0,z,0,()=>{
      P('M40 -125L95 -135L83 -7L102 5L40 6L53 -18L31 -94Z',fur,ink,5);
      P('M55 -126L67 -34L80 -1L64 -4Z','#382739');
    },1,1);
    P('M-112 -148Q-151 -290 -34 -292L65 -271Q153 -212 74 -105L31 -48L20 -82L0 -29L-82 -109L-68 -72Z',fur,ink,5);
    at(0,-199,1,.15*sin(time*23),()=>{
      for(const z of [-1,1])at(0,0,z,0,()=>{
        if(ox){
          P('M51 -48Q174 -46 165 -178Q233 -30 62 -2Z',ivory,ink,6);
          P('M81 -48Q185 -58 172 -128Q175 -49 81 -24Z','#c28962');
        }else at(53,-39,1,z===1 ? .37 :-.05,()=>{
          P('M-34 -20L28 -115Q78 -69 52 13L40 1L12 39Z','#96594a',ink,5);
          P('M-7 2L22 -73L32 -3Z','#432638');
        });
      },1,1);
      P('M-96 -41L-42 -105L26 -104L88 -71L92 -19L62 47L25 88L-33 86L-79 32Z',fur,ink,6);
      P('M-52 -71L-5 -41L49 -81L23 -22L45 62L-34 74L-17 -32Z',ox?'#c9ac82':'#ffdba2');
      for(const z of [-1,1])at(0,0,z,0,()=>{
        P('M28 -8L72 -31Q72 3 28 -8Z',gold,ink,6);dot(49,-12,6,ink);
      },1,1);
      if(ox){
        b.ellipse(0,58,60,44,'#c18676');
        for(const z of [-1,1])b.ellipse(26*z,54,10,14,ink);
      }else{
        P('M-41 27Q-7 11 39 29L5 53L-16 51Z',ink);
        line([-43,59,-3,71,35,57],ink,5);
      }
    });
  }
  register('sozo','g',(c,p,b,v)=>{
    b.valley(p,'#253428','#a4a663','#fff1b1');
    const two=v.meta.pets===2;
    b.mask('M-950 -1130H950V303Q0 357 -950 303Z',()=>{
      if(two)b.at(144,775-544*ease((p-.23)/.47),1.37,0,()=>beast(b,true,p));
      b.at(two?-115:0,718-427*ease((p-.1)/.4),two?1.12:1.55,0,()=>beast(b,false,p));
    });
    b.ridges(423,'#29212a',4,106);
    b.rocks(-95,300,(p-.19)*2.3,445);
    if(two)b.rocks(164,301,(p-.3)*2.73,503);
  });

  // Gravity always pulls down. Bend both the ridges and their reflections towards the sink.
  register('tengoku','a',(c,p,b)=>{
    const {rect,grad,sky,ridges,line,figure,R}=b;
    sky('#172039','#738db4','#e0e5e9',93,-322,224,p);
    ridges(234,'#15202a',5,175);
    const v=ease((p-.32)/.43),y=-40+337*v;
    rect(-1100,-40,2200,1290,grad(0,630,'#645770','#292539','#050716'));
    for(let i=0;i<17;i++){
      const left=-48+i*46;
      c.beginPath();c.moveTo(-742,left);
      c.bezierCurveTo(-221,left,-219,left+v*337,0,left+337*v);
      c.bezierCurveTo(219,left+v*337,221,left,742,left);
      c.strokeStyle=i===0?'#c5ceda':'#0c0f1d';c.lineWidth=i===0?9:5;c.stroke();
    }
    for(let i=0;i<15;i++){
      const x=R(i)*510-255;
      line([x,-689+122*R(i+32),x,y-112],ice+'40',2);
    }
    figure(0,y,1.96,.28*v,0,false);
    for(let i=0;i<12;i++){
      const x=R(i)*290-145;
      line([x,y,x*1.1,y+24*v,x*1.3,y+42*v,x*.85,y+128*v],'#090914',5);
    }
    b.rocks(0,y,(p-.45)*3,358,ice);
  });
  register('tengoku','d',(c,p,b)=>{
    const {valley,figure,palm,chunk,at,ring,R,oval}=b;
    valley(p,'#292438','#b5a48a','#fff3c9');
    const t=ease((p-.36)/.47);
    for(let i=0;i<140;i++){
      const a=i*2.39,r=85+R(i+31)*174+(220+R(i)*560)*t;
      chunk(cos(a)*r,-33+sin(a)*r*.69-84*t,3+R(i)**5*55,a+3*t,i);
    }
    figure(104+218*t,108-422*t,1.28-.76*t,1.65*t);
    for(let j=0;j<4;j++)at(-35,3,1,0,()=>{
      ring(0,0,74+ease((p-.33-j*.04)*2)*680,ivory,3);
    },beat(p,.47+j*.055,.12),.44+j*.093);
    oval(-44,42,519,.41,ivory,beat(p,.43,.09));palm(-192,401,1.64,-.67);
  });
  register('tengoku','g',(c,p,b,v)=>{
    const {sky,at,ellipse,figure,line,fill,R,oval}=b;
    const t=S((p-.15)/.73);
    sky('#04091c','#51487c','#c9bcff',-193,-376+203*t,112,p);
    const bend=x=>(492*t)/(1+(x/194)**2);
    for(let j=0;j<14;j++){
      const xy=[-1032,1280];
      for(let x=-1032;x<=1032;x+=12){
        const ridge=j<4?47*sin(x/57+j)+93*sin(x/188-j)+24*R(x+j):0;
        xy.push(x,-139+j*44+ridge+bend(x));
      }
      fill(xy.concat([1032,1280]),['#504473','#413564','#2f2c51','#15192e'][j]||'#090d1c');
      if(j>=4)line(xy,'#7775ad',3);
    }
    for(let i=-6;i<=6;i++){
      const x=i*87*(1-.41*t);
      at(x,bend(x)+48,1,-Math.sign(x)*t*.67,()=>b.spire(0,0,.68+.69*R(i),ink));
    }
    const y=49+bend(0);
    figure(0,y-54,1.52-t,.5*t);
    oval(0,y+42,480,.31,'#af9fff',.74);ellipse(0,y+55,80+224*t,16+51*t,'#000006');
    for(let i=0;i<44*v.quality;i++){
      const a=frac(R(i)+.9*p),x=(R(i+36)-.5)*(1-a)*731;
      b.chunk(x,y-a*-418-439,2+8*R(i+56),i+2*p,i);
    }
  });

  // Jōgan. The quiet spot, a pleat of air and a vertical passage.
  register('jogan','a',(c,p,b)=>{
    const {rect,figure,glow,at,P,line}=b;
    rect(-1100,-1100,2200,2200,'#000208');
    at(0,0,1,0,()=>figure(14,480,3.54,.02),.44);
    const light=beat(p,.59,.117);
    for(let i=0;i<11;i++){
      const a=i*T/11,x=cos(a),y=sin(a);
      line([0,-109,x*79,y*37-109,x*101,y*68-109,x*212,y*253-109],ice+'41',1.8);
    }
    glow(0,-109,102+362*light,ice,.87);
    b.dot(0,-109,9+16*light,ivory);
    const f=ease((p-.14)/.46);
    at(-471+471*f,341-440*f,1.18,.08,()=>{
      P('M-338 552L-218 241L-168 99L-12 0Q15 -4 5 23L-83 128L12 36Q39 23 32 59L-54 175L-38 222L-89 278L-165 309L-197 500Z','#1b3648',ice,4);
      P('M-60 144L-7 136L48 206L4 281L-113 309L-93 244Z',ink,ice,3);
      line([-7,163,14,207,-16,255],ice,3);
    });
    b.oval(0,-109,620,.014,ivory,light);
  });
  function windowSky(b,x,y,t){
    const {mask,sky,ridges,spire}=b;
    b.at(x,y,1,0,()=>{
      sky('#344c8b','#8fe0f4','#fffde8',-75,-119,79,t);
      ridges(106,'#7395ac',7,79);
      spire(39,112,.51,ink);
    });
  }
  register('jogan','d',(c,p,b)=>{
    const {valley,P,mask,comet,glow}=b;
    valley(p,'#0d1226','#46385c','#f8997b');
    const d=269*S((p-.25)/.36)*(1-S((p-.76)/.23));
    const gap='M0 -832C-6 -321 '+(-d*1.49)+' -321 '+(-d)+' 67Q-8 353 0 769Q14 334 '+d+' 17C'+d*1.31+' -352 15 -414 0 -832Z';
    mask(gap,()=>windowSky(b,0,-103,p));
    P(gap,null,ice,6);glow(-d,18,176,ice,.51);
    for(const z of [-1,1])for(let i=1;i<=5;i++){
      const x=z*(d+i*21);
      P('M0 -708Q'+x*1.62+' -261 '+x+' 33Q'+x*.76+' 181 0 677',null,'#9bdefb66',4);
    }
    comet(523-538*S(p/.74),-49,163*(1-S((p-.43)/.28)),gold,p*10);
  });
  register('jogan','g',(c,p,b)=>{
    const {valley,at,mask,figure,ellipse,oval,rocks}=b;
    valley(p,'#1c1730','#667293','#f1b484');
    const scale=ease(p/.32)*(1-S((p-.72)/.18));
    for(const y of [239,-538]){
      oval(0,y,440*scale,.36,ice,.88);
      ellipse(0,y,330*scale,86*scale,ivory);
      at(0,y,scale,0,()=>{
        mask('M-317 0a317 77 0 1 0 634 0a317 77 0 1 0 -634 0',()=>windowSky(b,0,109,p));
      });
    }
    const y=p<.47?236+432*pow(clip((p-.14)/.32),2):-850+1096*pow(clip((p-.47)/.37),1.46);
    mask('M-606 -538H606V245H-606Z',()=>figure(0,y,1.42,p<.47?0:-.51*sin(clip((p-.47)/.37)*PI)));
    rocks(0,244,(p-.8)*4,404,ice);
  });

  register('senri','a',(c,p,b)=>{
    // The identical strike, across three seasons. The tree and distant roof age.
    const {valley,at,P,figure,blade,dot,line,R}=b;
    const n=min(2,Math.floor(p*3)),f=frac(3*p),col=['#d9b677','#e85c2c','#bddae0'][n];
    valley(f,['#065258','#682b24','#142044'][n],col,ivory);
    P('M-306 436Q-213 43 -295 -57L-412 -151Q-167 -85 -213 -360L-178 -164L-38 -266L184 -316L49 -275L-160 -115L-91 234L-64 435Z',ink);
    for(let i=0;i<130;i++){
      const x=R(i+3)*811-444,y=-485+R(i)*280;
      if(n<2)dot(x,y,16+R(i+42)*39,i%3?col:'#52243292');
      dot(x-63*f,y+frac(f*.31+R(i+9))*815,2+R(i+4)*6,col);
    }
    figure(107,236,1.48,-.44*ease(f));
    const a=1.74-2.04*S(f/.68);
    blade(-52,51,2.1,a);
    line([-379,176,347,-102],ivory,32*beat(f,.62));
    at(0,0,1,0,()=>b.rect(-992,-1300,1984,2600,ivory),beat(f,.01,.063)*.6);
  });
  register('senri','d',(c,p,b)=>{
    const {valley,figure,pine,blade,at,dot,line,R}=b;
    valley(0,'#141534','#788999','#f6edbd');
    for(const z of [-1,1])for(let i=0;i<4;i++)pine(z*(310+i*63),327,3+R(i)*1.62);
    figure(0,249,1.86);
    const f=S((p-.21)/.62),a=-1.24+2.32*f;
    at(104,43+f*72,1,0,()=>blade(237*cos(a),237*sin(a),1.5,a));
    for(let i=0;i<80;i++){
      const x=786*R(i)-393,y=947*R(i+6)-557;
      dot(x,y,2.4,'#deebfaae');line([x,y,x,y-22*(1-f)],'#8097b37f',1.6);
    }
  });
  register('senri','g',(c,p,b)=>{
    const {rect,grad,at,figure,dot,R}=b;
    rect(-1100,-1400,2200,2800,grad(-812,693,'#13223c','#7292b4','#d0dfed','#435875'));
    for(let i=0;i<12;i++){
      const f=frac(i/12+.4*p);
      for(const z of [-1,1]){
        const x=z*(254+87*f),y=f*1463-828;
        b.ellipse(x,y,64*f,28*f,'#355377');b.pine(x,y,1.3*f);
      }
    }
    for(let i=0;i<11;i++){
      const y=691-i*114+p*257,x=(i%2?34:-34)*(1+y*.00077);
      const above=S((p-.07*(i-1))/.087);
      at(x,y,1,0,()=>print(b,0,0,.64+y*.00049,i%2 ? .13 :-.11,y<257-721*p?'#e7c576':'#57708a'),above);
    }
    figure(0,429-p*785,1.54-p*.94,0,p*28);
    for(let i=0;i<134;i++)dot(R(i+3)*976-488,frac(R(i)+p*.72)*1730-861,1+R(i+46)*4,ivory);
  });
  // Kagan. A single flowering spray opens into drifting pollen, or breaks at the edge of a blade.
  function blossom(b,x,y,r,t,warm){
    const {at,P,line,dot,R}=b;
    at(x,y,r,t*.28,()=>{
      for(let j=0;j<2;j++)for(let i=0;i<8;i++){
        at(0,0,(1-j*.36)*(.65+.4*t),i*PI/4+j*.48,()=>{
          P('M0 5C-21 -10 -37 -53 -10 -65Q-2 -70 0 -57Q8 -71 15 -61C32 -47 23 -16 0 5Z',
            warm?(j?'#ffde72':'#ec963b'):(j?'#ffede3':'#d78388'),'#ffedbc',1.2);
          P('M0 0L-8 -30L0 -19L4 -48L7 -17Z',warm?'#b3441b96':'#94345493');
        });
      }
      dot(0,0,14,'#862e22');
      for(let i=0;i<27;i++){
        const a=i*2.399,r=9+R(i)*21;
        line([0,0,r*cos(a),r*sin(a)],'#b85f34',1);
        dot(r*cos(a),r*sin(a),2.1,ivory);
      }
    });
  }
  register('kagan','a',(c,p,b,v)=>{
    const {at,ellipse,sky,P,R,glow,dot,grad}=b;
    sky('#060f21','#44524a',ivory,-316,-425,133,p);
    // Closed eye, chin tipping back as the yawn catches.
    const yawn=v.meta.doze?beat(p,.69,.17):.31*beat(p,.51,.05);
    at(385,14,2.1,.07+.22*yawn,()=>{
      P('M-97 -34L-112 -101Q-107 -202 8 -223L219 -203L154 250L-34 235L-10 104Q-105 122 -96 30L-122 17Z',grad(-139,122,'#6d403d','#e9a364','#6c3e3a'),ink,3);
      P('M-79 -68Q-56 -87 -20 -73L-74 -73Z',ink);
      P('M-82 -48Q-70 -36 -26 -51Q-49 -36 -80 -43Z',ink);
      P('M-122 17L-87 16L-98 23Z','#72403a');
      ellipse(-92,47,5+7*yawn,2+24*yawn,'#381e29');
      P('M-157 -29Q-97 -82 -131 -155Q-69 -289 125 -244L163 160L44 124L23 -61L0 28L-37 -85Q-87 -26 -119 -43L-74 -111Z',ink);
      P('M-64 -134Q-5 -199 124 -155Q15 -166 -64 -134Z','#46526a');
      P('M-156 263L-103 119Q-37 149 146 37L189 380L-85 427Z','#1d2634',gold,2);
    });
    P('M-500 556Q-396 329 -213 176L-391 358Z','#354633',gold,2);
    blossom(b,-252,203,2.73,S(p/.4),true);
    blossom(b,-393,394,1.27,S(p/.52),true);
    for(let i=0;i<410*v.quality;i++){
      const s=clip((p-R(i)*.46)*1.8);
      if(!s||s===1)continue;
      const x=-254+s*(416+R(2*i+1)*121)+51*sin(i+6*s),y=202-241*sin(s*2.12)+271*(R(i+77)-.5);
      dot(x,y,1+R(i+15)*6*sin(s*PI),i%4?gold:ivory);
      if(i%11===0)glow(x,y,41,gold,.46);
    }
  });
  register('kagan','d',(c,p,b,v)=>{
    const {sky,P,at,blade,figure,ellipse,R,grad}=b;
    sky('#261c34','#ca7876',ivory,116,-128,273,p);
    P('M-530 -540Q-136 -305 80 -413L272 -615L82 -386L-104 -371L-450 -440Z',ink);
    for(let i=0;i<11;i++)blossom(b,i*61-381,-403+44*sin(i*.51),.31+.4*R(i),p,false);
    ellipse(1,326,211,21,'#31172e6c');
    const f=S((p-.39)/.13);
    at(0,0,1,0,()=>figure(0,322,2.3),1-f);
    const cut=S((p-.29)/.29);
    blade(-797+1785*cut,161-412*cut,2.9,-.34);
    for(let i=0;i<281*v.quality;i++){
      const s=clip((p-.345-.105*R(i))*1.89);
      if(!s)continue;
      const x=(R(i+55)-.5)*155+s*(263+508*cos(i+4*s));
      const y=275-R(i+92)*526+s*387*sin(i)+334*s*s;
      const r=.26+1.6*R(i+15)**3;
      at(x,y,r,6*s+i,()=>{
        P('M-12 -7Q-8 -23 2 -12Q9 -22 14 -9Q15 6 0 18Q-9 12 -12 -7Z',i%3?'#ffe6d4':'#c55169','#ffbd97',1.5);
      },1-S((s-.72)/.28),r*cos(i+s*12));
    }
  });

  // Shūkon. One shoulder under an older hand. No portrait of a particular forebear.
  register('shu','h',(c,p,b)=>{
    const {at,sky,P,figure,glow,grad,line}=b;
    sky('#070914','#44394f','#f4be73',0,-326,281,p);
    const rise=ease(p/.32),rest=ease((p-.16)/.32);
    at(0,(1-rise)*148,1,0,()=>{
      P('M-656 815L-458 -74Q-435 -163 -188 -214Q-189 -555 -28 -581Q137 -581 186 -236L410 -142L616 747Z',grad(-542,600,'#343547','#0e101d','#302334'),gold,4);
      P('M-163 -336Q-85 -515 7 -543Q81 -493 146 -354Q106 -113 0 -95Q-103 -151 -163 -336Z','#02030b');
      for(const z of [-1,1])at(0,0,z,0,()=>{
        P('M-149 -339Q-90 -148 139 144L-1 343L-224 -152Z','#1c1c2d','#906044',3);
        line([-220,-163,-310,74,-546,565],'#654536',5);
      },1,1);
    },rise);
    figure(-28,587,2.14);
    at(113,131-(1-rest)*251,1.4,-.23+.23*rest,()=>{
      P('M326 -218L-22 -62L-65 -41L-110 -28Q-137 -5 -108 0L-62 -11L-9 2L5 46Q21 60 24 31L24 0L37 39Q54 51 51 11L43 -10L63 19Q86 39 71 -16L65 -30L88 -4Q103 1 98 -23L84 -43L326 -78Z',grad(-94,56,'#9b6150','#ffe2a2','#976347'),ink,4);
      P('M79 -144L330 -284L372 12L152 43Z','#24233b',gold,4);
      line([97,-148,172,40],'#896440',10);
    },rise);
    glow(57,126,207,gold,beat(p,.48,.088));
  });
  register('shu','k',(c,p,b,v)=>{
    const {sky,palm,figure,glow,dot,R,line,ellipse}=b;
    sky('#030817','#163e4b',gold,0,0,0,p);
    const t=ease((p-.23)/.61);
    for(let i=0;i<200;i++){
      const x=R(i)*1130-573,y=640-R(i+8)*466;
      line([x,y,x+12,y-78,x+R(i+1)*100,y-153-R(i+4)*196],i%3?'#122730':ink,5);
    }
    ellipse(162,122,165,14,ink);
    figure(168,115,1.68);
    glow(164,-180,426,gold,.85*(1-t));
    palm(-135,316,1.42,.09);
    for(let i=0;i<34;i++){
      const u=ease((p-.24-.19*R(i))/.57),a=i+u*5;
      const x=157-220*u+sin(a)*117*sin(PI*u),y=-194+486*u-241*sin(PI*u);
      line([x,y,x+10,y-34*sin(PI*u)],'#ffb052ac',1+3*R(i));
    }
    const x=157-220*t,y=-194+486*t-241*sin(PI*t);
    glow(x,y,163,gold,1);
    for(let i=0;i<26;i++)dot(x+sin(i*.1+p*17)*i*.38,y-i*3,26-i,i>6?gold:ivory);
  });
  return {key,details,load,paint:frame,foley};
})();
