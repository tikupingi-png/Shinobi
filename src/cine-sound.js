// Short, original foley cues, generated independently of the game's random stream.
// The movie exporter reads this same mono track at 24 kHz.
var CineSound=(function(){
  const rate=24000;
  let context;
  function samples(o){
    const mix=new Float32Array(Math.round(rate*o.length));
    const tau=Math.PI*2,offset=o.repeat?-3.12:o.intro,timeScale=o.repeat?1.36:1;
    let seed=72931;
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    // Filtered air, grinding stone and impacts. A slow attack reverses the pressure envelope.
    function air(t,len,level,cut,rise=.01,hiss=0){
      const k=Math.min(.98,cut*tau/rate),n=Math.ceil(len*rate),at=Math.round((t+offset)*rate/timeScale);
      if(at+n<0||at>=mix.length)return;
      let low=0;
      const amp=level/Math.sqrt(k);
      for(let j=0;j<n&&at+j<mix.length;j++){
        const white=random()*2-1;
        low+=k*(white-low);
        const x=j/n,vol=x<rise?x/rise:((1-x)/(1-rise))**2;
        if(j+at>=0)mix[j+at]+=vol*amp*(low+(white-low)*hiss);
      }
    }
    function ring(t,len,f0,f1,level,rise=.002){
      const n=Math.ceil(len*rate),at=Math.round((t+offset)*rate/timeScale);
      if(at+n<0||at>=mix.length)return;
      let p=0;
      for(let j=0;j<n&&at+j<mix.length;j++){
        const x=j/n,vol=x<rise?x/rise:((1-x)/(1-rise))**3;
        p+=tau/rate*(f1+(f0-f1)*(1-x)**6);
        if(at+j>=0)mix[at+j]+=vol*level*Math.sin(p);
      }
    }
    function strike(t,l=1){
      ring(t,.52,154,43,.42*l);
      air(t,.16,.45*l,1850);air(t,.91,.35*l,225);
      air(t+.018,.46,.16*l,650);
    }
    function metal(t,l=1){
      air(t,.075,.29*l,8200);
      [2100,3180,4342,7563].forEach((f,i)=>ring(t,1.12-.13*i,f*1.04,f,.064*l/(1+i*.7)));
    }
    function debris(t,len,count,l){
      for(let j=0;j<count;j++){
        const x=random(),a=t+x*len;
        const b=l*(.25+.75*random())*(1-x*.65);
        air(a,.026+random()*.14,b*.39,320+5200*random());
        ring(a,.085,180+random()*700,82+random()*80,b*.11);
      }
    }
    if(o.intro)air(-.8,.72,.24,1340,.39);
    if(o.kind==='flash'){
      metal(.12,.86);
      for(let i=0;i<5;i++)air(.14+i*.34,.34,.19,1750+i*430,.42);
      air(1.38,.47,.23,1200,.87);strike(1.82,.64);metal(1.82);
      air(2.28,1.23,.22,1800,.95);
      ring(3.47,.12,4350,438,.19);
      strike(3.52);metal(3.55,1.4);air(3.51,.7,.5,4800,.09);
      ring(3.64,1.22,1312,1193,.069);
    }else if(o.kind==='guardian'){
      for(let j=0;j<5;j++){air(j*.114,.24,.21,1620,.42);ring(j*.114,.24,316,110,.18);}
      strike(.89,.84);air(.33,2.4,.34,220,.49);
      if(o.stage>=4)for(let i=0;i<6;i++){metal(1.84+i*.088,.48);strike(1.84+i*.088,.35);}
      air(2.37,1.12,.29,460,.48);air(3.12,.6,.48,2050,.65);
      strike(3.53,1.43);if(o.stage>=4)metal(3.57);debris(3.63,1,25,.75);
    }else if(o.kind==='bomb'){
      air(.06,2.85,.3,1800,.82);
      for(let j=0;j<18;j++){
        const f=550+random()*840;
        ring(.02+j*.119,.33,f*.44,f,.029,.69);
      }
      ring(.08,2.54,39,133,.18,.91);air(2.38,.28,.31,4410,.1);
      strike(2.95,.74);air(2.92,.47,.54,620,.23);
      strike(3.55,1.72);air(3.58,1.62,.65,162,.072);
      air(3.56,1.33,.25,3120);debris(3.68,1.35,47,.88);
    }else if(o.kind==='gravity'){
      air(0,3.8,.32,135,.81);ring(.09,3.31,172,46,.2,.6);
      for(let j=0;j<4;j++){strike(j*.71+.37,.36+j*.12);debris(j*.71+.39,.74,20,.72);}
      air(2.5,1.12,.38,720,.88);
      strike(3.56,1.51);air(3.54,1.58,.44,210);debris(3.66,1.28,35,.64);
    }else{
      air(0,1.14,.28,4120,.63);air(.28,3.2,.27,281,.65);
      for(const x of [1.09,1.43,1.82]){
        strike(x,.83);debris(x,.61,20,.68);ring(x+.12,.41,282,112,.087);
      }
      for(let i=0;i<4;i++){const t=3.22+i*.11;air(t,.21,.23,4300);ring(t,.26,415,100,.18);}
      air(3.24,1.71,.41,1400,.26);strike(3.64,.81);
      for(let i=0;i<7;i++)air(3.74+.13*i,.15,.13,6500,.26);
    }
    // A few early reflections, then a soft knee to leave headroom on phone speakers.
    for(const [delay,gain] of [[.078,.2],[.139,.12],[.247,.085]]){
      const d=Math.round(delay*rate);
      for(let i=d;i<mix.length;i++)mix[i]+=mix[i-d]*gain;
    }
    for(let i=0;i<mix.length;i++)mix[i]=.81*Math.tanh(mix[i]*1.65)*Math.min(1,i/300,(mix.length-i)/3200);
    return mix;
  }
  function prepare(o){
    try{
      const AC=window.AudioContext||window.webkitAudioContext;
      if(!AC||localStorage.getItem('shindai.intro.sound')==='off')return;
      if(!context||context.state==='closed')context=new AC();
      if(context.state==='suspended')context.resume().catch(()=>{});
      const data=samples(o),buffer=context.createBuffer(1,data.length,rate);
      buffer.getChannelData(0).set(data);
      const source=context.createBufferSource();
      source.buffer=buffer;source.connect(context.destination);
      let active=false;
      return {
        start(){if(context.state==='running'){source.start();active=true;}},
        stop(){if(active)source.stop();source.disconnect();}
      };
    }catch(_){return null;}
  }
  return {samples,prepare};
})();
