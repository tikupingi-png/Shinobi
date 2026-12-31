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
    if(CineCamera.clans[o.kind]){
      // Material and motion lead the sound. Keep the impact in the short cast.
      switch(o.kind){
        case 'court':
          for(let i=0;i<10;i++)ring(.78+i*.183,.27,132,52,.16);
          air(2.33,1.34,.31,257,.88);strike(3.55,.77);break;
        case 'titan':
          strike(1.51,.7);debris(1.54,.9,28,.46);strike(3.55,1.34);air(3.6,1.51,.43,942);break;
        case 'palms':
          for(let i=0;i<84;i++)air(.54+i*.028,.059,.18,1233+1224*random());
          strike(3.36,.71);debris(3.4,1.1,42,.35);break;
        case 'hive':
          debris(.26,3.54,297,.4);ring(.5,3.38,91,178,.1,.79);strike(3.54,.69);air(4.09,.31,.16,2960);break;
        case 'wolf':
          air(.94,1.4,.4,1733,.36);ring(2.21,1.44,242,65,.21,.56);strike(3.55,1.27);debris(3.56,.94,54,.36);break;
        case 'petals':
          air(.34,3.16,.22,2177,.63,.24);air(3.21,.52,.45,3740,.64);metal(3.55,.96);break;
        case 'fang':
          air(.1,2.77,.12,986,.51);air(3.24,.32,.52,4312,.76);break;
        case 'dunes':
          air(.05,3.74,.34,563,.95);strike(3.55,1.21);air(3.64,1.54,.23,2500);break;
        case 'iceage':
          debris(.47,3,118,.43);for(let i=0;i<7;i++)metal(1.4+.3*i,.43);
          strike(3.55,.76);ring(3.56,1.39,1553,1373,.1);break;
        case 'dominion':
          air(.03,3.52,.46,724,.76);debris(1.24,2.47,90,.33);strike(3.55,.69);ring(4,.3,312,146,.21);break;
        case 'sovereign':
          for(const t of [.72,1.67,2.58,3.55]){air(t,.15,.57,7106);strike(t+.06,t<3?.54:1.41);}
          break;
        case 'volcano':
          for(const t of [.52,1.55,2.56,3.55]){strike(t,t*.35);debris(t,.74,32,.46);}
          air(3.57,1.59,.48,445);break;
        case 'shark':
          air(.1,2.25,.25,198);ring(1.48,2.18,190,42,.25,.68);strike(3.55,1.14);debris(3.57,.71,47,.52);break;
        case 'wires':
          for(let j=0;j<11;j++)metal(.4+j*.21,.48);
          ring(2.91,.56,830,1522,.1,.54);air(3.26,.55,.57,4508,.54);debris(3.54,.92,92,.68);break;
        case 'buddha':
          air(.1,3.7,.43,242,.85);debris(.6,2.7,65,.5);strike(3.55,1.4);ring(3.6,1.53,67,41,.22);break;
        case 'yellow':
          for(const t of [.61,1.82,2.73,3.55]){metal(t);air(t-.12,.21,.35,3580,.5);}
          strike(3.55,.61);break;
        case 'hundred':
          for(const t of [.5,1.67,2.64,3.55]){ring(t,.38,165,47,.36);ring(t+.14,.31,140,51,.24);}
          air(2.16,2.68,.22,1339,.52);break;
        case 'altar':
          ring(.4,2.39,642,452,.12);strike(2.29,.57);ring(2.29,1.22,345,240,.15);strike(3.55,1.1);air(3.6,1,.28,751);break;
      }
    }else if(o.kind==='tomoe1'){
      air(.06,.8,.14,515,.39);air(.74,.26,.23,1179,.58);
      ring(1.05,.72,155,56,.25);air(1.14,1.42,.16,959,.61);ring(2.28,.53,470,349,.1);
    }else if(o.kind==='tomoe2'||o.kind==='tomoe3'){
      air(.14,1.03,.22,1321,.54);ring(.22,.73,140,51,.24);
      ring(1.03,.44,684,o.kind==='tomoe2'?459:617,.12);
    }else if(o.kind==='eternal'){
      air(.06,1.71,.16,770,.4);ring(.29,.56,116,43,.19);
      air(1.48,2.71,.23,326,.78);debris(1.76,1.68,25,.15);
      ring(3.12,.91,152,539,.1,.79);metal(4.05,.49);strike(4.09,.57);
      air(4.11,1.67,.16,1934);ring(4.19,1.58,852,816,.08);
    }else if(o.kind==='severance'){
      air(.16,3.35,.24,369,.72);debris(1.16,1.98,39,.33);
      ring(2.31,1.22,978,2704,.073,.93);air(3.21,.47,.42,4230,.8);
      metal(3.51,1.16);strike(3.55,.98);debris(3.61,.91,47,.59);
    }else if(o.kind==='zero_gap'){
      air(.06,3.66,.47,795,.95);
      for(const at of [.4,1.45,2.1,2.62,3.03,3.29])air(at,.28,.29,2300,.38);
      strike(3.55);metal(3.67);air(3.66,1.15,.42,348);
    }else if(o.kind==='beastcmd'){
      const bound=o.meta.beast!==false;
      ring(.08,3.54,188,42,.31,.48);air(.17,3.81,.42,182,.41);
      if(bound)for(let i=0;i<8;i++)metal(2.43+i*.13,.43);
      strike(3.55,bound?1.32:.76);air(3.65,1.38,.29,281);
    }else if(o.kind==='foresight'){
      air(.07,4.96,.21,1537,.24);debris(.18,4.73,93,.21);
      air(2.85,.79,.43,3684,.81);strike(3.55,.7);debris(3.51,.94,54,.53);
      air(3.85,.44,.49,4490,.3);metal(4.09,.61);
    }else if(o.kind==='mirrorworld'){
      ring(.28,2.41,988,620,.17,.13);
      for(let j=0;j<7;j++)air(1.28+.47*j,.35,.21,960,.59);
      ring(3.04,1.9,393,1573,.14,.27);strike(3.55,.79);metal(3.57,.82);
    }else if(o.kind==='trueface'){
      air(.24,2.84,.32,417,.58);metal(1.23,.46);metal(2.04,.46);
      air(2.49,1.12,.42,3780,.82);strike(3.55);debris(3.57,.88,46,.71);
    }else if(o.kind==='blooddebt'){
      const power=.53+.69*(o.meta.debt??.89);
      for(const at of [.39,1.34,2.11,2.67,3.14]){
        ring(at,.41,126,56,.39);ring(at+.14,.26,112,42,.31);
      }
      air(.33,3.42,.37*power,509,.9);strike(3.55,power);debris(3.62,.91,36,power*.43);
    }else if(o.kind==='fathershield'){
      air(.04,4.96,.33,3220,.31);debris(.03,5,222,.26);
      air(.47,1.42,.29,710,.43);
      for(const at of [2.28,2.88,3.55]){air(at-.31,.34,.23,3640,.81);metal(at,.9);strike(at,.73);}
    }else if(o.kind==='record'||o.kind==='rewind'){
      for(let i=0;i<7;i++){
        const at=.25+i*.5;
        ring(at,.135,1900,520,.19);air(at,.09,.22,2855);
      }
      if(o.kind==='record'){
        air(.86,2.67,.31,775,.58);metal(1.79);metal(3.51,1.23);strike(3.55);
      }else{
        if(o.meta.restored!==0){debris(1.22,.84,36,.83);metal(1.25);}
        air(1.85,1.81,.39,1310,.91);ring(2.32,1.26,182,763,.15,.82);
        strike(3.55,.59);ring(3.56,1.43,643,740,.14);
      }
    }else if(o.kind==='reality'){
      ring(.38,2.92,890,1360,.085,.38);air(1.16,2.39,.33,891,.89);
      for(const at of [2.16,2.79,3.42])metal(at,.75);
      strike(3.55,1.1);debris(3.57,1.34,108,.8);
    }else if(o.kind==='echo_loop'){
      for(const at of [1.15,2.35,3.55]){
        air(at-.85,1.11,.26,512,.69);ring(at,.89,193,810,.17);debris(at,.54,20,.32);
      }
      strike(3.55,o.meta.sealed===false?.6:1);
    }else if(o.kind==='false_fate'){
      air(.15,2.97,.28,427,.64);ring(1.11,2.19,248,1103,.13,.95);
      air(3.06,.53,.44,3880,.7);metal(3.48);strike(3.55,1.21);debris(3.63,.69,41,.59);
    }else if(o.kind==='fate_rev'){
      air(.13,3.02,.37,788,.44);ring(.57,3.14,470,104,.14,.23);
      metal(2.97);air(2.86,.72,.48,3411,.83);strike(3.55);air(3.75,.67,.4,1460,.29);
    }else if(o.kind==='shaper'){
      air(.19,4.66,.48,368,.28);debris(.36,4.27,84,.34);
      for(let i=0;i<5;i++)air(2.17+i*.27,.42,.29,3470,.69);
      strike(3.55,1.26);debris(3.58,.74,55,.73);
    }else if(o.kind==='firewall'){
      air(.22,4.78,.31,415,.36);debris(.39,3.8,58,.38);
      for(const at of [1.73,2.38,2.98,3.55]){air(at-.24,.29,.26,4030,.7);strike(at,.69);debris(at,.52,8,.6);}
    }else if(o.kind==='fireblade'){
      metal(.56,.75);air(.81,2.71,.25,610,.85);debris(1.4,1.8,24,.23);
      air(3.16,.63,.36,3410,.59);metal(3.47,1.43);strike(3.55,.91);debris(3.76,.66,26,.42);
    }else if(o.kind==='firespear'){
      for(const at of [.4,1.03,1.76,2.34,2.88])air(at,.74,.18,633,.64);
      ring(1.86,1.63,84,310,.19,.68);air(2.94,.76,.32,2840,.75);
      strike(3.55,.91+.5*(o.meta.heat??1));air(3.57,1.41,.4,194);debris(3.56,.63,38,.68);
    }else if(o.kind==='gust'){
      air(.02,3.53,.21,272,.72);debris(.38,2.3,25,.32);
      for(const at of [1.23,2.2,3.06])air(at,.95,.4,1320,.52);
      strike(3.55,.7);air(3.58,1.42,.29,2560,.09);
    }else if(o.kind==='counterfan'||o.kind==='reflectfan'){
      air(.06,3.2,.26,278,.7);metal(1,.49);air(1.69,1.53,.33,815,.85);
      if(o.kind==='reflectfan')ring(2.39,1.25,370,76,.27,.39);
      else{metal(2.89,1.2);strike(2.92,.94);}
      strike(3.55,1.21);metal(3.57);air(3.47,.83,.44,1851,.18);
    }else if(o.kind==='tear'){
      ring(.55,1.8,1303,380,.16,.08);air(1.35,1.41,.2,2100,.88);
      strike(2.58,.85);debris(2.58,.69,22,.48);strike(3.55,1.1);air(3.59,1.11,.32,638);
    }else if(o.kind==='husk'){
      air(.35,2.4,.15,1220,.38);air(2.6,.89,.28,4500,.77);
      metal(3.47,1.45);air(3.54,.69,.32,3056,.18);strike(3.84,.7);
    }else if(o.kind==='endflame'){
      air(.1,3.54,.31,511,.95);ring(1.25,2.31,136,51,.18,.7);
      strike(3.55,1.23);debris(3.55,1.36,44,.46);air(3.56,1.61,.48,286);
    }else if(o.kind==='lifetime'){
      air(.05,4.7,.26,1245,.52,.06);debris(.45,2.49,33,.21);
      air(3.32,1.63,.32,3150,.16);ring(3.54,.68,241,50,.24);
    }else if(o.kind==='deathday'){
      for(const at of [.4,1.52,2.42,3.1,3.55]){ring(at,.32,94,47,.27);ring(at+.14,.26,86,52,.16);}
      if(o.meta.faded)air(3.04,1.98,.37,1470,.32);
      else{metal(3.53,.61);strike(3.55,.78);debris(3.55,.46,21,.58);}
    }else if(o.kind==='lovehate'){
      for(const at of [.18,1.03,1.6,2.13,2.6,2.98])air(at,.39,.17,3157,.54);
      air(2.92,.68,.26,650,.94);metal(3.53);strike(3.58,.65);air(3.58,1.1,.24,3800);
    }else if(o.kind==='thousandeyes'){
      for(let j=0;j<9;j++)air(.2+j*.32,.4,.14+j*.009,1000+j*300,.62);
      strike(3.55);debris(3.53,.59,49,.55);metal(3.57,.72);
    }else if(o.kind==='memorial'){
      air(.02,5.1,.32,452,.59);debris(.12,4.4,70,.32);
      for(const at of [3.23,3.55,3.89]){air(at-.21,.32,.28,4120,.63);strike(at,.89);}
    }else if(o.kind==='Kirin'){
      air(.02,5.1,.19,166,.4,.018);
      for(const at of [.61,1.26,1.67,2.81,3.54]){
        air(at,.12,.17,7230);air(at+.04,.67,.28,150);
        debris(at,.22,6,.24);
      }
      ring(1.37,2.12,211,89,.18,.54);air(2.4,1.26,.32,3330,.65);
      strike(3.55,1.43);air(3.63,1.48,.5,119);
    }else if(o.kind==='Rasenshuriken'){
      air(0,3.58,.2,850,.78);
      for(let j=0;j<24;j++){
        const t=.28+Math.sqrt(j/24)*3.1;
        ring(t,.37,174+149*t,313+179*t,.053,.51);air(t,.22,.07,6420,.34);
      }
      air(3.01,.71,.38,2116,.74);strike(3.55,1.27);
      for(let j=0;j<15;j++)air(3.55+.057*j,.19,.15,4700-j*178,.09);
      air(3.67,1.37,.3,962,.19);
    }else if(o.kind==='Firestorm'){
      air(.01,1.29,.29,610,.66);air(.11,1.28,.19,5300,.47);
      strike(1.04);air(.91,1.49,.44,380,.21);debris(1.02,1.31,36,.48);
    }else if(o.kind==='Rescue'){
      air(.04,.77,.21,1160,.67);air(.3,.48,.12,6807,.7);
      metal(.72);strike(.73,.41);debris(.75,.24,7,.34);
      for(const at of [1.32,1.75,2.19]){ring(at,.62,85,494,.081,.31);air(at,.49,.09,4419,.41);}
    }else if(o.kind==='Jonin'){
      air(.09,1.67,.17,4167,.39);air(.24,1.71,.19,387,.54);
      air(1.13,1.21,.19,2392,.69);strike(2.07,.83);metal(2.1,.6);
      ring(2.1,1.77,947,908,.137);air(2.14,.86,.084,7882,.45);
    }else if(o.kind==='last'){
      air(.06,3.8,.18,930,.42);air(.62,.44,.28,4440,.64);
      strike(1.09,.55);metal(1.1,.29);air(1.12,.33,.32,1370);
      for(let j=0;j<14;j++)air(1.27+j*.08,.14,.08,1860);
    }else if(o.kind==='crown'){
      air(0,3.9,.13,2160,.51);air(.81,.8,.2,330,.55);
      ring(1.46,2.1,688,663,.093);ring(1.46,1.56,1583,1579,.04);
    }else if(o.kind==='banners'){
      air(0,4,.28,224,.53);air(.36,.73,.32,960,.59);air(.79,.74,.34,790,.62);
      strike(1.86,1.13);debris(1.89,1.96,47,.56);
    }else if(o.kind==='fallen'){
      air(.01,2.64,.15,372,.64);
      for(let i=0;i<4;i++){strike(.89+i*.37,.34);debris(.9+i*.37,.34,11,.48);}
      air(2.07,1.84,.26,2260,.37);
    }else if(o.kind==='procession'){
      air(.02,1.04,.26,1654,.32);debris(.04,.77,23,.32);
      ring(.18,.61,293,225,.09);air(.81,.23,.17,4923,.68);
      for(const step of [1.32,1.82,2.32]){
        air(step,.21,.23,925);ring(step,.16,122,67,.23);
        debris(step+.03,.17,8,.29);
      }
    }else if(o.kind==='still'){
      air(0,1.38,.22,2492,.27);debris(.02,1.1,30,.24);
      ring(.94,.49,59,490,.16,.96);metal(1.43,.57);ring(1.44,1.88,961,958,.068);
    }else if(o.kind==='pyre'){
      air(.06,3.54,.22,190,.65);
      for(const x of [.28,.75,1.3,1.92,2.52,3.55]){
        air(x,.72,.34,804,.14);debris(x,.61,15,.43);
      }
      strike(3.55,1.26);air(3.51,1.44,.42,420);
    }else if(o.kind==='warp'){
      for(let j=0;j<7;j++){
        const t=.16+j*.46;
        air(t,.63,.24,420+j*202,.53);ring(t,.71,330+j*40,58,.087);
      }
      air(2.44,1.11,.36,325,.94);strike(3.53,.91);ring(3.54,1.53,922,72,.25);
    }else if(o.kind==='moon'){
      for(const x of [.19,1.12,1.93,2.55,3.08,3.48]){
        metal(x,.48);ring(x,.41,473,180,.107);
      }
      air(.12,3.45,.18,189,.8);strike(3.54,.81);ring(3.55,1.27,711,708,.09);
    }else if(o.kind==='mind'){
      air(0,3.55,.14,5150,.47);
      for(let i=0;i<8;i++){air(.18+i*.41,.37,.09,1220,.38);ring(.22+i*.41,.68,834,690,.033);}
      air(2.56,1.01,.26,613,.73);strike(3.56,.65);ring(3.55,1.31,92,55,.15);
    }else if(o.kind==='rewrite'){
      strike(.71,.64);debris(.73,1.1,28,.53);
      for(let i=0;i<10;i++)metal(.78+i*.057,.42);
      air(2.26,1.29,.31,850,.96);strike(3.55,1.09);metal(3.61,.71);ring(3.56,1.23,1412,1381,.045);
    }else if(o.kind==='push'){
      // The compression cuts out completely before the pressure front hits.
      ring(.08,2.52,49,202,.13,.86);air(.11,2.48,.29,320,.8);
      for(let j=0;j<4;j++)air(.54+j*.44,.47,.12,920,.49);
      ring(2.46,.36,2070,1560,.05);
      strike(3.55,1.52);air(3.56,1.48,.57,248,.09);
      ring(3.56,1.25,117,31,.37);debris(3.71,1.21,56,.8);
    }else if(o.kind==='forest'){
      air(.06,3.8,.29,160,.64);
      for(const t of [.38,.75,1.08,1.52,1.8,2.28,2.7,3.18,3.54]){
        ring(t,.32,285,58,.23);air(t,.45,.26,430);debris(t,.32,9,.61);
      }
      air(2.68,.92,.16,2800,.74);strike(3.55,1.11);
      air(3.58,1.42,.25,1800);debris(3.67,1.31,28,.46);
    }else if(o.kind==='chains'){
      for(const t of [.18,.66,1.07,1.53,2.12,2.56,2.9]){
        air(t,.48,.21,1720,.31);
        for(let i=0;i<5;i++)metal(t+.045*i,.36-i*.044);
      }
      ring(2.34,1.17,160,770,.065,.91);air(3.12,.42,.3,530,.85);
      strike(3.54,1.08);metal(3.56,1.42);ring(3.57,1.48,1260,1192,.085);
      metal(3.71,.41);metal(3.84,.22);
    }else if(o.kind==='reaper'){
      air(.04,3.82,.33,108,.62);air(.42,2.8,.12,5400,.32);
      for(let j=0;j<3;j++)ring(.55,3.48,120+j*3,87+j*1.7,.079,.52);
      ring(1.02,2.04,2246,2150,.052);air(1.76,1.83,.38,970,.84);
      ring(3.12,.43,1900,210,.16,.68);strike(3.55,1.03);
      ring(3.57,1.34,518,513,.098);air(3.56,1.45,.29,3100);
    }else if(o.kind==='fern'){
      air(.03,3.71,.23,164,.66);
      for(let j=0;j<8;j++){
        const t=.35+j*.455;
        air(t,.26,.23,3500,.25);ring(t,.23,673,130,.18);
        for(let i=0;i<6;i++)ring(t+.031*i,.085,1600+i*113,279,.109);
        debris(t,.36,11,.52);
      }
      strike(3.55,1.32);air(3.6,.65,.37,2420);debris(3.71,1.16,28,.53);
    }else if(o.kind==='flash'){
      metal(.12,.86);
      for(let i=0;i<5;i++)air(.14+i*.34,.34,.19,1750+i*430,.42);
      air(1.38,.47,.23,1200,.87);strike(1.82,.64);metal(1.82);
      air(2.28,1.23,.22,1800,.95);
      ring(3.47,.12,4350,438,.19);
      strike(3.52);metal(3.55,1.4);air(3.51,.7,.5,4800,.09);
      ring(3.64,1.22,1312,1193,.069);
    }else if(['guardian','clad','greatfan'].includes(o.kind)){
      if(o.kind==='clad'){air(1.1,3.97,.28,530,.41);debris(1.7,2.76,56,.36);}
      if(o.kind==='greatfan'){air(2.7,1.03,.45,815,.74);air(3.54,1.62,.45,157);}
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
