// Cast ownership stays in combat. Playback is optional and cannot change damage, costs or saves.
var Cinematic=window.ShindaiCinema=(function(){
  const ids={
    tq_gunbai_gust:'gust',tq_gunbai_answer:'counterfan',tq_uchiha_return:'reflectfan',tq_gunbai_titan:'greatfan',
    tq_lib_lightning_kirin:'Kirin',tq_wind_rasenshuriken:'Rasenshuriken',
    tq_otsutsuki_almighty_push:'push',tq_senju_deep_forest:'forest',
    tq_uzumaki_reaper_death_seal:'reaper',tq_uzumaki_chakra_chains:'chains',
    tq_kaguya_seedling_fern_dance:'fern',
    tq_senju_flying_thunder_god:'flash',tq_bijuu_bomb:'bomb',
    tq_otsutsuki_planetary_devastation:'gravity',tq_senju_edo_tensei:'edo',tq_sg_edo:'edo',
    'eye:sus':'guardian',tq_uchiha_susanoo_ribcage:'guardian',tq_uchiha_susanoo_skeletal:'guardian',
    tq_uchiha_susanoo_armoured:'guardian',tq_uchiha_susanoo_perfect:'guardian'
  };
  const eyes={enton_wall:'firewall',enton_blade:'fireblade',enton_spear:'firespear',
    amaterasu:'pyre',kamui_long:'warp',kamui_short:'warp',tsukuyomi:'moon',koto_subtle:'mind',koto_command:'mind'};
  function eyeOptions(kind,ab,setId,side,target){
    const eye=setId+(mkuEMS()?'+ems':''),meta={};
    if(kind==='deathday'&&target)meta.faded=!target.lastday;
    if(kind==='memorial')meta.fallen=OWNEYES.fallen({isP:true});
    return {eye,eyePair:side==='I'?null:msEyePair(eye),variant:ab,meta};
  }
  // Combat and Bloodline share one lookup, including powers that predate the camera.
  function eyeScene(id){
    const kind=eyes[id]||MKU_AB[id]?.kind;
    return Object.hasOwn(CineCamera.titles,kind)?kind:null;
  }
  function eyeCast(c,act,ab,setId,side,target,visual){
    if(ab==='susanoo')return cast(c,'eye:sus');
    const kind=eyeScene(ab);
    if(!kind)return msCastVisual(act);
    // A trained form is cast through the eye that supplies the flame. It may be inherited.
    const source=ENTON.act[act]&&ENTON.owns();
    const opts=eyeOptions(kind,ab,source?.set||setId,source?.side||side,target);
    if(visual)Object.assign(opts.meta,visual);
    if(kind==='beastcmd')opts.meta.beast=!!target?.beastK;
    return queue(c,kind,opts);
  }
  // The bloodline card can replay a known power. This never enters the battle queue.
  function previewEye(id){
    const kind=eyeScene(id),source=msOwnedAbilities(S)[id];
    if(!source||!kind)return false;
    const cine=CineCamera.details(kind,eyeOptions(kind,id,source.set,source.side));
    return EYEFX.play('signature',{cine,title:cine.title});
  }
  if(!HEADLESS)document.addEventListener('click',e=>{
    const button=e.target.closest?.('[data-wish-preview]');
    if(!button||!S||EYEFX.busy())return;
    if(!EYEFX.on())return toast('Eye and jutsu animations are off (menu, or your device asks for less motion).');
    previewEye(button.dataset.wishPreview);
  });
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
    const kind=id==='eye:sus'&&ENTON.knows('giant')&&mkuDualMS()?'clad':ids[id];
    if(!kind)return signatureCast(id,rank);
    return queue(c,kind,{},id);
  }
  function queue(c,kind,opts,id){
    if(!c||HEADLESS||window.SL_AUTO||!EYEFX.on())return;
    const played=shown.get(c)||new Set();
    opts.repeat=played.has(kind);
    if(kind==='guardian'||kind==='clad'||kind==='greatfan'){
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
  // The clan strip calls use/free directly. Unlike ordinary jutsu, it has no manualCast.
  function godCast(c,id,k,st,before=st){
    if(HEADLESS||window.SL_AUTO||!c||c.auto0||c.auto||c.spec?.auto||S?.autoCombat||!EYEFX.on())return;
    const played=shown.get(c)||new Set(),kind=CineGod.key(id,k);
    if(!CineScenes[kind]||(k==='h'||k==='k')&&played.has(kind))return;
    const meta={store:before.store,kept:before.kept,pets:st.pets,doze:!!st.doze,original:S?.ot?.e};
    if(id==='sozo'&&k==='a'){
      const text=c.log[c.log.length-1]||'';
      meta.made=/wall where/.test(text)?'wall':/spear out/.test(text)?'spear':/temple bell/.test(text)?'bell':'anvil';
    }
    const cine=CineCamera.details(kind,{eye:id,meta,repeat:played.has(kind),opening:!played.has('god-opening')});
    cine.ended=()=>!!c.over||!!c.auto0;
    if(EYEFX.play('signature',{cine,title:cine.title})){
      played.add(kind);played.add('god-opening');shown.set(c,played);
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
      window.removeEventListener('pagehide',end);window.removeEventListener('resize',size);document.removeEventListener('keydown',escape);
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
      if(o.god&&(o.ended?.()||!b.isConnected||window.SL_AUTO))return end();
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
      if(o.god)window.addEventListener('pagehide',end);
      window.addEventListener('resize',size);document.addEventListener('keydown',escape);
      document.addEventListener('visibilitychange',hidden);
      sound=CineSound.prepare(o);
      Promise.race([ready,new Promise(resolve=>setTimeout(resolve,240))]).then(()=>{
        if(!stopped)frame=requestAnimationFrame(draw);
      },end);
    }catch(e){if(window.SL_DEBUG)console.error(e);end();}
    return end;
  }
  return {mount,cast,godCast,squad,eyeCast,eyeScene,izanagi:()=>queue({},'rewrite',{}),toggle,quality,ids,camera:CineCamera,audio:CineSound};
})();
