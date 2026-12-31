// The valley, camera and energy pass are shared. Each cast supplies its own moving geometry.
var CineScenes=Object.create(null);
var CineCamera=(function(){
  const clip=x=>Math.max(0,Math.min(1,x)), smooth=x=>clip(x)**2*(3-2*clip(x));
  const rand=i=>{const s=Math.sin(i*12.764+1023.24)*17394.93;return s-Math.floor(s);};
  const openings={firewall:'sasuke',fireblade:'sasuke',firespear:'sasuke',clad:'sasuke',greatfan:'madara',
    guardian:'sasuke',push:'rinnegan',pyre:'itachi',warp:'obito',moon:'itachi',mind:'shisui',rewrite:'s3',
    tear:'hollow',husk:'hollow',endflame:'floating',lifetime:'floating',
    deathday:'lastlove',lovehate:'lastlove',thousandeyes:'ancestors',memorial:'ancestors'};
  const events={
    procession:['The Bend with the Oak','時が止まる',37],
    last:['A Life Remembered','終幕',209],
    crown:['Inauguration','就任',39],
    banners:['War Declared','開戦',19],
    fallen:['The Clan Falls','一族の終焉',352],
    still:['Time Frozen','時が止まる',195]
  };
  const titles={
    firewall:['Kagutsuchi · Wall','炎遁・壁',284],
    fireblade:['Kagutsuchi · Blade','炎遁・刀',339],
    firespear:['Kagutsuchi · Spear','炎遁・槍',16],
    clad:['Kagutsuchi · Around Susanoo','炎遁・須佐能乎',268],
    gust:['Gunbai · Clear the Air','軍配・疾風',178],
    counterfan:['Uchiha Return','団扇返し',36],
    reflectfan:['Uchiha Reflection','うちは返し',5],
    greatfan:['Susanoo · The Great Fan','須佐能乎・軍配',214],
    tear:['Hitoshizuku','一滴',349],
    husk:['Utsusemi','空蝉',192],
    endflame:['Shūen no Hi','終焉の火',6],
    lifetime:['Ukiyo','浮世',332],
    deathday:['Shikizuki','終の傷',40],
    lovehate:['Aizōgan','愛憎眼',350],
    thousandeyes:['Senzogan','先祖眼',354],
    memorial:['Kuyō no Hi','供養の火',20],
    pyre:['Amaterasu','天照',352],
    warp:['Kamui','神威',214],
    moon:['Tsukuyomi','月読',356],
    mind:['Kotoamatsukami','別天神',146],
    rewrite:['Izanagi','伊邪那岐',41],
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
  // The older socket powers use their combat kind as the scene key.
  const legacy={
    severance:['Severance Gaze','断絶',345,'izuna',.11],
    zero_gap:['Zero-Gap','間合い',349,'izuna',.24],
    beastcmd:['Beast Command','尾獣支配',20,'fugaku',-.17],
    foresight:['Foresight','先読み',200,'fugaku',.15],
    mirrorworld:['Mirror World','鏡界',167,'kagami',-.18],
    trueface:['True Face','素顔',179,'kagami',.14],
    blooddebt:['Blood Debt','血の代償',349,'tajima',.2],
    fathershield:['Father’s Shield','父の盾',246,'tajima',-.17],
    record:['Jikan · Record','時間・記録',41,'madara',.15],
    rewind:['Jikan · Rewind','時間・逆転',218,'madara',-.1],
    reality:['Reality Gaze','真実の眼',173,'naori',.14],
    echo_loop:['Echo Loop','反響',326,'naori',.1],
    false_fate:['False Fate','偽りの運命',20,'naka',.18],
    fate_rev:['Fate Reversal','運命逆転',202,'naka',-.13],
    shaper:['Kagutsuchi','加具土命',274,'sasuke',-.2]
  };
  for(const [kind,[name,mark,hue,eye]] of Object.entries(legacy)){
    titles[kind]=[name,mark,hue];openings[kind]=eye;
  }
  // Canonical technique id, caption, brush mark, light hue and signed camera travel.
  const clans={
    court:['tq_nara_living_shadow_court','Living Shadow Court','影法廷',248,.17],
    titan:['tq_akimichi_titan_form','Titan Akimichi','超倍化',22,-.16],
    palms:['tq_hyuga_thousand_palm','Thousand Palm Cascade','千掌',195,.14],
    hive:['tq_aburame_hive_burial','Hive Burial','蟲葬',95,.19],
    wolf:['tq_inuzuka_three_headed_wolf','Three-Headed Wolf','三頭狼',200,-.1],
    petals:['tq_yamanaka_thousand_petals','Thousand Petals','千花弁',330,.1],
    fang:['tq_hatake_white_fang_unbound','White Fang Unbound','白牙',220,.21],
    dunes:['tq_sabaku_great_desert_burial','Great Desert Burial','大砂葬',32,-.24],
    iceage:['tq_yuki_ice_age','Ice Age','氷河期',193,-.09],
    dominion:['tq_hozuki_flood_dominion','Flood Dominion','水界',185,.17],
    sovereign:['tq_yotsuki_storm_sovereign','Storm Sovereign','雷王',225,.13],
    volcano:['tq_terumi_volcano_form','Volcano Form','火山',12,-.14],
    shark:['tq_hoshigaki_shark_sovereign','Shark Sovereign','鮫王',202,.13],
    wires:['tq_fuma_storm_of_a_thousand_blades','Storm of a Thousand Blades','千刃嵐',265,-.16],
    buddha:['tq_senju_true_thousand_hands','True Thousand Hands','真数千手',37,-.21],
    yellow:['tq_namikaze_yellow_flash','Yellow Flash','黄色い閃光',45,.1],
    hundred:['tq_senju_strength_of_hundred','Strength of a Hundred','百豪',309,.12],
    altar:['tq_uzumaki_eight_trigrams_seal','Eight Trigrams Seal','八卦封印',17,-.15]
  };
  for(const [kind,[,name,mark,hue]] of Object.entries(clans))titles[kind]=[name,mark,hue];
  // The squad sequences are single outcomes, not per-technique repeat casts.
  for(const [kind,[,,title,mark]] of Object.entries(CineIII.cfg)){
    if(kind==='Jonin')events[kind]=[title,mark,39];
    if(kind==='Kirin'||kind==='Rasenshuriken')titles[kind]=[title,mark,200];
  }
  const presets={
    Cinematic:{quality:1,cap:2400000,dpr:3},
    Balanced:{quality:.7,cap:1152000,dpr:2},
    Low:{quality:.45,cap:640000,dpr:1.5}
  };
  function details(kind,params={}){
    if(CineAwakening.duration[kind])return {kind,meta:params.meta||{},intro:0,event:true,
      length:CineAwakening.duration[kind],title:CineAwakening.titles[kind]};
    const effect=CineIII.cfg[kind];
    const event=events[kind],repeat=!event&&!!params.repeat,stage=Math.max(1,Math.min(5,params.stage||5));
    const intro=openings[kind]&&!repeat?.8:0;
    const title=event||titles[kind]||[effect[2],effect[3],kind==='Rescue'?153:25],hue=params.hue??title[2];
    return {kind,stage,hue,eye:params.eye||openings[kind]||'sasuke',variant:params.variant,eyePair:params.eyePair,repeat,intro,
      event:!!event,meta:params.meta||{},length:repeat?1.35:effect?effect[0]:event?(kind==='procession'?3:kind==='last'?5.2:4.2):5.2+intro,title:title[0]};
  }
  function load(o){
    if(CineAwakening.duration[o.kind])return CineAwakening.load(o);
    const keys=o.kind==='flash'||o.kind==='yellow'?['ravine','kunai']:['ravine'];
    keys.forEach(castImage);
    const images=keys.map(k=>castImages[k]);
    if(o.intro&&!EYEFX.LOOK[o.eye]&&!/^s[0-3]$/.test(o.eye))for(const e of o.eyePair||[o.eye])images.push(EYEFX.preloadEye(e));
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
    const strength=o.event?smooth((t-.33)/.68)*smooth((o.length-t)/.42):smooth((t-.18)/.42)*smooth((2.72-t)/.55);
    if(strength<=0||o.repeat)return;
    const [,kanji]=(o.event?events:titles)[o.kind],size=Math.min(w/800,h/1140);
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
    c.fillText(o.title,0,0,715);
    if(o.meta.subtitle){
      c.fillStyle='#ffdb9c';c.font='500 28px Georgia,serif';c.fillText(o.meta.subtitle,0,51,714);
    }
    c.restore();
  }

  function paint(c,w,h,o,elapsed,quality){
    const {kind,hue,stage}=o, inEyes=elapsed<o.intro;
    c.resetTransform();c.globalAlpha=1;c.globalCompositeOperation='source-over';c.fillStyle='#010207';c.fillRect(0,0,w,h);
    if(CineAwakening.duration[kind]){CineAwakening.paint(c,w,h,o,elapsed);return [0,0];}
    if(inEyes){
      c.save();EYEFX.draw(c,w,h,{eye:o.eye,eyePair:o.eyePair,jutsu:''},elapsed);c.restore();
      c.fillStyle='rgba(0,0,0,'+smooth((elapsed-.66)/.14)+')';c.fillRect(0,0,w,h);
      return [0,0];
    }
    const t=o.repeat?3.12+elapsed*1.36:elapsed-o.intro;
    const worldTime=kind==='procession'?Math.min(t,1.04):t;
    const d=t-3.55,pulse=o.event?0:Math.exp(-d*d*13),light=smooth(worldTime/1.7);
    const size=Math.min(w/800,h/1160);
    const shake=o.event||d<0?0:Math.exp(-5*d)*(kind==='bomb'?22:10);
    const dolly=o.event?0:(clans[kind]?.[4]??legacy[kind]?.[4]??({firewall:-.13,fireblade:.17,firespear:.21,clad:-.07,gust:-.16,counterfan:.13,reflectfan:.12,greatfan:-.23,tear:.15,husk:-.09,endflame:.22,lifetime:-.16,deathday:.18,lovehate:.09,thousandeyes:-.23,memorial:.15,pyre:.17,warp:.23,moon:.075,mind:-.04,rewrite:-.065,push:-.21,forest:.15,fern:-.19,reaper:.095,chains:-.1,flash:.04,gravity:-.085,bomb:.12,guardian:-.064,edo:.067})[kind])*(smooth(t/3.6)-.5);
    c.save();c.translate(w/2+size*shake*Math.sin(d*127),h/2+size*shake*Math.cos(d*94));
    c.scale(size,size);
    const bg=castImage('ravine'),width=w/size,height=h/size;
    const ground=332+Math.sin((kind==='still'?Math.min(t,1.42):worldTime)*.84)*8;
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
    for(let i=0;i<(o.event?0:quality*125);i++){
      const z=rand(i+90),x=(rand(i)-.5)*Math.max(width,900)+28*Math.sin(i+z*t);
      const y=520-((t*(22+88*z)+rand(i+192)*1500)%1500);
      c.fillStyle='hsla('+hue+',86%,80%,'+(.17+.37*z)*(.5+.5*Math.sin(i+t*4))+')';
      c.fillRect(x,y,1+z*2,1.5+z*3);
    }
    c.restore();
    const zoom=1+dolly-.035*pulse;
    c.scale(zoom,zoom);
    c.save();CineScenes[kind](c,t,{width:width/zoom,height:height/zoom,variant:o.variant,meta:o.meta,quality,stage,hue,rand,image:castImage});c.restore();
    c.restore();
    if(kind!=='procession')caption(c,w,h,o,t);
    const fade=Math.min(smooth((elapsed-o.intro)/(o.repeat?.06:.17)),smooth((o.length-elapsed)/(o.repeat?.19:.45)));
    if(fade<1){c.fillStyle='rgba(0,0,0,'+(1-fade)+')';c.fillRect(0,0,w,h);}
    return [o.event?0:clip(d/.72),kind==='gravity'?Math.sin(clip(t/4.7)*Math.PI):0];
  }
  function create(o,preset='Cinematic'){
    const base=presets[preset]||presets.Cinematic;
    const source=document.createElement('canvas'),out=document.createElement('canvas');
    const ctx=source.getContext('2d',{alpha:false});
    const study=CineIII.cfg[o.kind]&&CineIII.create(o,ctx);
    let pass=null,quality=base.quality;
    if(quality>.45&&!CineAwakening.duration[o.kind])try{pass=energy(out);}catch(e){if(window.SL_DEBUG)console.warn(e);}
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
        let wave=0,gravity=0;
        if(study){
          ctx.resetTransform();ctx.fillStyle='#010207';ctx.fillRect(0,0,source.width,source.height);
          study(t,source.width,source.height,quality,castImage('ravine'));
          if(o.kind==='Kirin'||o.kind==='Rasenshuriken')wave=clip(((o.repeat?3.12+t*1.36:t)-3.55)/.72);
        }else [wave,gravity]=paint(ctx,source.width,source.height,o,t,quality);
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
  return {create,details,load,presets,titles,events,clans};
})();
