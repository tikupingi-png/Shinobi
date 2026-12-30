// Cast ownership stays in combat. Playback is optional and cannot change damage, costs or saves.
var Cinematic=window.ShindaiCinema=(function(){
  const ids={
    tq_lib_lightning_kirin:'Kirin',tq_wind_rasenshuriken:'Rasenshuriken',
    tq_otsutsuki_almighty_push:'push',tq_senju_deep_forest:'forest',
    tq_uzumaki_reaper_death_seal:'reaper',tq_uzumaki_chakra_chains:'chains',
    tq_kaguya_seedling_fern_dance:'fern',
    tq_senju_flying_thunder_god:'flash',tq_bijuu_bomb:'bomb',
    tq_otsutsuki_planetary_devastation:'gravity',tq_senju_edo_tensei:'edo',tq_sg_edo:'edo',
    'eye:sus':'guardian',tq_uchiha_susanoo_ribcage:'guardian',tq_uchiha_susanoo_skeletal:'guardian',
    tq_uchiha_susanoo_armoured:'guardian',tq_uchiha_susanoo_perfect:'guardian'
  };
  const eyes={amaterasu:'pyre',kamui_long:'warp',kamui_short:'warp',tsukuyomi:'moon',koto_subtle:'mind',koto_command:'mind'};
  // These powers use the same scene names as their combat effect kinds.
  function eyeCast(c,act,ab,setId,side,target){
    if(ab==='susanoo')return cast(c,'eye:sus');
    const power=MKU_AB[ab];
    const kind=eyes[ab]||(power&&MKU_SETS[power.set]?.own&&power.kind);
    if(!kind||!CineCamera.titles[kind])return msCastVisual(act);
    const eye=setId+(mkuEMS()?'+ems':''),meta={};
    if(kind==='deathday')meta.faded=!target?.lastday;
    if(kind==='memorial')meta.fallen=OWNEYES.fallen(c.p);
    return queue(c,kind,{eye,eyePair:side==='I'?null:msEyePair(eye),variant:ab,meta});
  }
  const tiers={tq_uchiha_susanoo_ribcage:1,tq_uchiha_susanoo_skeletal:2,tq_uchiha_susanoo_armoured:4,tq_uchiha_susanoo_perfect:5};
  const shown=new WeakMap(),key='shindai.cinema';
  function quality(){
    try{const x=localStorage.getItem(key);if(Object.hasOwn(CineCamera.presets,x))return x;}catch(_){}
    return 'Cinematic';
  }
  function toggle(b){
    const labels=Object.keys(CineCamera.presets);
    let value=quality();
    function label(){b.textContent='Animation quality · '+value+(value==='Cinematic'?' (adaptive)':'');}
    label();b.onclick=()=>{
      value=labels[(labels.indexOf(value)+1)%labels.length];
      try{localStorage.setItem(key,value);}catch(_){}
      label();
    };
  }
  function cast(c,id,rank){
    const kind=ids[id];
    if(!kind)return signatureCast(id,rank);
    return queue(c,kind,{},id);
  }
  function queue(c,kind,opts,id){
    if(!c||HEADLESS||window.SL_AUTO||!EYEFX.on())return;
    const played=shown.get(c)||new Set();
    opts.repeat=played.has(kind);
    if(kind==='guardian'){
      opts.eye=(mkuActiveSet()||'sasuke')+(mkuEMS()?'+ems':'');
      opts.eyePair=msEyePair(opts.eye);
      opts.hue=msHue(opts.eye);
      opts.stage=tiers[id]||msTreeTier('susanoo')||1;
    }
    const scene=CineCamera.details(kind,opts);
    if(EYEFX.play('signature',{cine:scene,title:scene.title})){
      played.add(kind);shown.set(c,played);
    }
  }
  function squad(b,kind){
    if(!b||b.auto||HEADLESS||window.SL_AUTO||!EYEFX.on())return;
    const cine=CineCamera.details(kind);
    return EYEFX.play('signature',{cine,title:cine.title});
  }
  function mount(b,o,next){
    let renderer,stopped=false,frame=0,started=null,previous=0,count=0,spent=0,sound;
    const button=document.createElement('button');
    b.className='cine';b.setAttribute('role','dialog');
    b.setAttribute('aria-label',[o.title,o.meta.subtitle].filter(Boolean).join(' · '));
    button.className='cine-skip';button.textContent='Skip  ›';
    b.appendChild(button);document.body.appendChild(b);
    const safety=setTimeout(end,1000*o.length+1700);
    function size(){renderer.size(b.clientWidth,b.clientHeight);}
    function end(){
      if(stopped)return;
      stopped=true;clearTimeout(safety);cancelAnimationFrame(frame);
      window.removeEventListener('resize',size);document.removeEventListener('keydown',escape);
      document.removeEventListener('visibilitychange',hidden);
      sound?.stop();b.classList.add('out');
      function cleanup(){renderer?.free();b.remove();next();}
      if(o.event)cleanup();else setTimeout(cleanup,160);
    }
    function escape(e){if(e.key==='Escape')end();}
    function hidden(){if(document.hidden)end();}
    b.onclick=e=>{e.stopPropagation();end();};
    function draw(now){
      if(stopped)return;
      if(started==null){started=previous=now;sound?.start();}
      const t=(now-started)/1000;
      if(t>=o.length||!EYEFX.on())return end();
      try{
        renderer.draw(t);
        if(t>o.intro+.07){
          spent+=now-previous;
          if(++count===12||count>=3&&spent>count*48){
            if(spent>count*22)renderer.reduce(b.clientWidth,b.clientHeight);
            count=spent=0;
          }
        }
        previous=now;frame=requestAnimationFrame(draw);
      }catch(e){if(window.SL_DEBUG)console.error(e);end();}
    }
    try{
      if(o.event){b.oncancel=end;b.onclose=end;b.showModal();}
      const ready=CineCamera.load(o);
      renderer=CineCamera.create(o,quality());
      b.insertBefore(renderer.canvas,button);size();
      window.addEventListener('resize',size);document.addEventListener('keydown',escape);
      document.addEventListener('visibilitychange',hidden);
      sound=CineSound.prepare(o);
      Promise.race([ready,new Promise(resolve=>setTimeout(resolve,240))]).then(()=>{
        if(!stopped)frame=requestAnimationFrame(draw);
      },end);
    }catch(e){if(window.SL_DEBUG)console.error(e);end();}
    return end;
  }
  return {mount,cast,squad,eyeCast,izanagi:()=>queue({},'rewrite',{}),toggle,quality,ids,camera:CineCamera,audio:CineSound};
})();
