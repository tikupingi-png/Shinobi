// The valley, camera and energy pass are shared. Each cast supplies its own moving geometry.
var CineScenes=Object.create(null);
var CineCamera=(function(){
  const clip=x=>Math.max(0,Math.min(1,x)), smooth=x=>clip(x)**2*(3-2*clip(x));
  const rand=i=>{const s=Math.sin(i*12.764+1023.24)*17394.93;return s-Math.floor(s);};
  const titles={
    push:['Almighty Push','神羅天征',267],
    forest:['Deep Forest Emergence','樹界降誕',142],
    reaper:['Reaper Death Seal','屍鬼封尽',206],
    chains:['Adamantine Sealing Chains','金剛封鎖',37],
    fern:['Dance of the Seedling Fern','早蕨の舞',358],
    flash:['Flying Thunder God','飛雷神の術',43],
    guardian:['Susanoo','須佐能乎',272],
    bomb:['Tailed Beast Bomb','尾獣玉',275],
    gravity:['Chibaku Tensei','地爆天星',232],
    edo:['Edo Tensei','穢土転生',165]
  };
  const presets={
    Cinematic:{quality:1,cap:2400000,dpr:3},
    Balanced:{quality:.7,cap:1152000,dpr:2},
    Low:{quality:.45,cap:640000,dpr:1.5}
  };
  function details(kind,params={}){
    const repeat=!!params.repeat,stage=Math.max(1,Math.min(5,params.stage||5));
    const intro=(kind==='guardian'||kind==='push')&&!repeat?.8:0;
    const hue=params.hue??titles[kind][2];
    return {kind,stage,hue,eye:kind==='push'?'rinnegan':params.eye||'sasuke',eyePair:params.eyePair,repeat,intro,
      length:repeat?1.35:5.2+intro,title:titles[kind][0]};
  }
  function load(o){
    const keys=o.kind==='flash'?['ravine','kunai']:['ravine'];
    keys.forEach(castImage);
    const images=keys.map(k=>castImages[k]);
    if(o.intro&&o.kind==='guardian')for(const e of o.eyePair||[o.eye])images.push(EYEFX.preloadEye(e));
    return Promise.all(images.map(im=>im?.decode?.().catch(()=>{})));
  }

  // Full-screen GPU pass. Work in physical screen space so rings stay round on tablets.
  function energy(canvas){
    const gl=canvas.getContext('webgl',{antialias:false,alpha:false,depth:false,stencil:false,powerPreference:'default'});
    if(!gl)return null;
    const prog=gl.createProgram();
    function attach(type,src){
      const s=gl.createShader(type);
      gl.shaderSource(s,src);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(prog,s);gl.deleteShader(s);
    }
    attach(gl.VERTEX_SHADER,'attribute vec2 p;varying vec2 uv;void main(){uv=(p+1.)*.5;gl_Position=vec4(p,0.,1.);}');
    attach(gl.FRAGMENT_SHADER,`
    precision highp float;
    varying vec2 uv;
    uniform sampler2D frame;
    uniform vec2 extent;
    uniform float t,impact,well,detail;
    vec3 bright(vec2 p){return max(texture2D(frame,p).rgb-.44,0.);}
    void main(){
      vec2 q=(uv-.5)*extent;
      float r=length(q);
      vec2 dir=q/max(.001,r);
      float band=(r-impact*1.14)*14.;
      float w=exp(-band*band)*max(0.,1.-impact)*smoothstep(0.,.04,impact);
      float warp=well*.04/(1.+r*r*22.)-w*.024;
      vec2 p=uv+dir*warp/extent;
      vec3 ink=texture2D(frame,p).rgb;
      vec2 split=dir*(w*.008+abs(warp)*.08)/extent;
      ink.rb=vec2(texture2D(frame,p+split).r,texture2D(frame,p-split).b);
      vec2 a=vec2(.004,0.)/extent,b=vec2(0.,.004)/extent;
      vec3 glow=(bright(p+a)+bright(p-a)+bright(p+b)+bright(p-b))*.115;
      if(detail>.85){
        a*=3.7;b*=3.7;
        glow+=(bright(p+a+b)+bright(p-a+b)+bright(p+a-b)+bright(p-a-b))*.056;
      }
      float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))+floor(t*18.)*.032));
      vec3 color=ink+glow*(1.-ink)*.83+vec3(w*.055);
      color*=1.-.56*smoothstep(.35,.76,length(uv-.5));
      gl_FragColor=vec4(color+(grain-.5)*min(.029,dot(color,vec3(.16))),1.);
    }`);
    gl.linkProgram(prog);
    if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    const v=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,v);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    const pos=gl.getAttribLocation(prog,'p');gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
    const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
    for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
    for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
    const [extent,time,hit,well,detail]=['extent','t','impact','well','detail'].map(k=>gl.getUniformLocation(prog,k));
    return {
      draw(source,t,impact,gravity,quality){
        if(gl.isContextLost())return false;
        const w=source.width,h=source.height,k=Math.min(w,h);
        gl.viewport(0,0,w,h);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);
        gl.uniform2f(extent,w/k,h/k);gl.uniform1f(time,t);gl.uniform1f(hit,impact);
        gl.uniform1f(well,gravity);gl.uniform1f(detail,quality);
        gl.drawArrays(gl.TRIANGLES,0,3);
        return true;
      },
      free(){
        gl.deleteTexture(tex);gl.deleteProgram(prog);gl.deleteBuffer(v);
        // Release the context immediately on phones with a small limit on active canvases.
        if(!gl.isContextLost())gl.getExtension('WEBGL_lose_context')?.loseContext();
      }
    };
  }
  function caption(c,w,h,o,t){
    const strength=smooth((t-.18)/.42)*smooth((2.72-t)/.55);
    if(strength<=0||o.repeat)return;
    const [,kanji]=titles[o.kind],size=Math.min(w/800,h/1140);
    c.save();c.translate(w/2,h*.865);c.scale(size,size);
    c.textAlign='center';c.textBaseline='middle';c.globalAlpha=strength;
    const warm='#f4d395';
    c.shadowColor='#03040a';c.shadowBlur=8*size;
    c.font='600 25px "Noto Serif CJK JP","Yu Mincho",serif';
    c.fillStyle=warm;
    [...kanji].forEach((ch,i)=>c.fillText(ch,(i-(kanji.length-1)/2)*35,-59));
    for(const d of [-1,1]){
      const x=d*(kanji.length*17.5+17);
      const g=c.createLinearGradient(x,0,x+137*d,0);
      g.addColorStop(0,warm);g.addColorStop(1,'#e5af6800');c.fillStyle=g;
      c.fillRect(x,-60,137*d*strength,1.4);
    }
    c.fillStyle='#fffae9';c.font='bold 49px Georgia,"Times New Roman",serif';
    c.fillText(o.title,0,0,715);c.restore();
  }

  function paint(c,w,h,o,elapsed,quality){
    const {kind,hue,stage}=o, inEyes=elapsed<o.intro;
    c.resetTransform();c.globalAlpha=1;c.globalCompositeOperation='source-over';c.fillStyle='#010207';c.fillRect(0,0,w,h);
    if(inEyes){
      c.save();EYEFX.draw(c,w,h,{eye:o.eye,eyePair:o.eyePair,jutsu:''},elapsed);c.restore();
      c.fillStyle='rgba(0,0,0,'+smooth((elapsed-.66)/.14)+')';c.fillRect(0,0,w,h);
      return [0,0];
    }
    const t=o.repeat?3.12+elapsed*1.36:elapsed-o.intro;
    const d=t-3.55,pulse=Math.exp(-d*d*13),light=smooth(t/1.7);
    const size=Math.min(w/800,h/1160);
    const shake=d<0?0:Math.exp(-5*d)*(kind==='bomb'?22:10);
    const dolly=({push:-.21,forest:.15,fern:-.19,reaper:.095,chains:-.1,flash:.04,gravity:-.085,bomb:.12,guardian:-.064,edo:.067})[kind]*(smooth(t/3.6)-.5);
    c.save();c.translate(w/2+size*shake*Math.sin(d*127),h/2+size*shake*Math.cos(d*94));
    c.scale(size,size);
    const bg=castImage('ravine'),width=w/size,height=h/size;
    const ground=332+Math.sin(t*.84)*8;
    if(bg){
      const bh=Math.max(1.84*width,(height*.5-ground)*4.12,(height*.5+ground)*1.42,1570)*(1.02+dolly*.36);
      const bw=bh*bg.naturalWidth/bg.naturalHeight;
      c.save();
      c.globalAlpha=.35+light*.23+pulse*.41;
      c.drawImage(bg,-bw/2,ground-bh*.75,bw,bh);
      c.globalCompositeOperation='overlay';
      c.fillStyle='hsl('+hue+',90%,53%)';c.globalAlpha=.56*light+.35*pulse;
      c.fillRect(-width,-height,width*2,height*2);c.restore();
    }
    c.save();c.globalCompositeOperation='lighter';
    const mist=c.createRadialGradient(0,80,5,0,80,650);
    mist.addColorStop(0,'hsla('+hue+',94%,54%,'+(.105*light+pulse*.21)+')');mist.addColorStop(1,'transparent');
    c.fillStyle=mist;c.fillRect(-700,-670,1400,1450);
    // Warm shafts of ash catch the changing light, with deeper drifts moving more slowly.
    for(let i=0;i<quality*125;i++){
      const z=rand(i+90),x=(rand(i)-.5)*Math.max(width,900)+28*Math.sin(i+z*t);
      const y=520-((t*(22+88*z)+rand(i+192)*1500)%1500);
      c.fillStyle='hsla('+hue+',86%,80%,'+(.17+.37*z)*(.5+.5*Math.sin(i+t*4))+')';
      c.fillRect(x,y,1+z*2,1.5+z*3);
    }
    c.restore();
    const zoom=1+dolly-.035*pulse;
    c.scale(zoom,zoom);
    c.save();CineScenes[kind](c,t,{width:width/zoom,height:height/zoom,quality,stage,hue,rand,image:castImage});c.restore();
    c.restore();
    caption(c,w,h,o,t);
    const fade=Math.min(smooth((elapsed-o.intro)/(o.repeat?.06:.17)),smooth((o.length-elapsed)/(o.repeat?.19:.45)));
    if(fade<1){c.fillStyle='rgba(0,0,0,'+(1-fade)+')';c.fillRect(0,0,w,h);}
    return [clip(d/.72),kind==='gravity'?Math.sin(clip(t/4.7)*Math.PI):0];
  }
  function create(o,preset='Cinematic'){
    const base=presets[preset]||presets.Cinematic;
    const source=document.createElement('canvas'),out=document.createElement('canvas');
    const ctx=source.getContext('2d',{alpha:false});
    let pass=null,quality=base.quality;
    if(quality>.45)try{pass=energy(out);}catch(e){if(window.SL_DEBUG)console.warn(e);}
    const initial=pass?out:source;
    function fallback(){
      if(!pass)return;
      const old=pass;pass=null;old.free();
      if(out.isConnected)out.replaceWith(source);
    }
    out.addEventListener('webglcontextlost',fallback);
    function size(w,h,dpr=window.devicePixelRatio||1){
      const s=Math.min(dpr,base.dpr,Math.sqrt(base.cap/(w*h)))*quality/base.quality;
      for(const canvas of [out,source]){
        canvas.width=Math.max(1,Math.round(w*s));canvas.height=Math.max(1,Math.round(h*s));
      }
    }
    return {
      get canvas(){return pass?out:source;},
      get gpu(){return !!pass;},
      get quality(){return quality;},
      size,
      reduce(w,h){
        if(quality<=.45)return;
        quality=quality>.7?.7:.45;
        if(quality<=.45)fallback();
        size(w,h);
      },
      draw(t){
        const [wave,gravity]=paint(ctx,source.width,source.height,o,t,quality);
        if(pass)try{
          if(!pass.draw(source,t,wave,gravity,quality))fallback();
        }catch(e){fallback();}
        return pass?out:source;
      },
      free(){
        out.removeEventListener('webglcontextlost',fallback);
        if(pass)pass.free();pass=null;
        initial.width=source.width=1;
      }
    };
  }
  return {create,details,load,presets,titles};
})();
