/* Battlecraft. All passive changes belong to this fighter, never to the shared technique or character. */
var BATTLECRAFT=(function(){
  const titles={
    char_hashirama_senju:['Living forest','Every third round roots restore 4% HP unless he is burning.','bind'],
    char_madara_uchiha:['War fan','Every third round prepares a 25% reflection for the next round.','attack'],
    char_minato_namikaze:['Flying mark','Every third round marks his next attack for a guaranteed hit.','move'],
    char_tobirama_senju:['Water formation','After spending chakra, every third round he converts 8% chakra into a barrier.','wall'],
    char_itachi_uchiha:['Crow decoy','The first hit below half health passes through a decoy.','illusion'],
    char_tsunade_senju:['Reserve seal','Once below half health, releases 15% chakra to heal 14% HP.','heal'],
    char_nagato_uzumaki:['Absorption','Every third round drains 6% chakra unless you guard.','bind'],
    char_gaara_kazekage:['Living sand','Sand replaces a broken shield every other round.','wall'],
    char_orochimaru:['Shedding','Once under half health, sheds all wounds that deal damage over time and restores 8% HP.','bind'],
    char_jiraiya:['Toad oil','Every fourth round primes a stronger blow unless you interrupt his preparations with a seal.','attack'],
    char_hiruzen_sarutobi:['Five changes','Every third round restores 10% chakra and clears attack penalties.','boost'],
    char_shisui_uchiha:['Afterimage','Every fourth round creates a decoy that absorbs one hit.','move'],
    char_hanzo_ame:['Venom mist','Every fourth round applies poison unless you guard.','bind'],
    char_kakashi_hatake:['Copy wheel','After seeing a damaging jutsu twice, he can return a weaker copy every third round.','sense'],
    char_naruto_uzumaki:['Second reserve','Once below half health restores 35% chakra and prepares a heavy attack.','attack'],
    char_sasuke_uchiha:['Armor breaker','Every third round breaks half of your shield.','illusion'],
    char_killer_b:['Eight blades','Every third round primes a counter against direct hits.','attack']
  };
  function reserve(f,age,tier,clan){
    const mods=(CLAN[clan]||{}).mods||{};
    const stamina=clamp(f.st.stamina||0,0,100),control=clamp(f.st.chakra_control||0,0,100);
    const trained=.92+control*.0016;
    const rank=({D:.94,C:.98,B:1,A:1.04,S:1.08})[tier]||1;
    const rate=(.65+.35*cbAgeFactor(age))*rank*trained*(1+clamp(mods.chakra_reserve||0,-8,8)/200);
    const fraction=f.ch/Math.max(1,f.maxch);
    f.maxch=Math.max(1,Math.round(f.maxch*rate));
    f.ch=Math.round(f.maxch*fraction);
    // Stamina remains the trainable Health stat. Its combat benefit tapers at the cap.
    f.condition=clamp((.9+.002*stamina)*(.65+.35*cbAgeFactor(age)),.8,1.1);
  }
  function fold(f){
    const byName=new Map(),out=[];
    for(const m of f.moves){
      // Keep different weapons and variant techniques with different functions.
      const k=m.wntl||!m.name?m.id:m.cat+'|'+m.name.toLowerCase().replace(/\s*\((?:lv\.?|level|tier)\s*\d+\)$/i,'').trim();
      const at=byName.get(k);
      if(at==null){byName.set(k,out.length);out.push(m);continue;}
      const old=out[at],a=m.pa?.v||1,b=old.pa?.v||1;
      if(a>b||a===b&&estPower(f,m)>estPower(f,old))out[at]=m;
    }
    f.moves=out;
  }
  const oldPlayer=playerFighter,oldEnemy=enemyFighter,oldFight=newCombat,oldVital=cbVitality;
  cbVitality=function(){
    const v=oldVital(),sta=clamp(S.stats.stamina||0,0,100),age=cbAgeFactor(S.age);
    v.max=Math.round(v.max*(.955+sta*.0009));
    v.hp=Math.round(v.max*(.3+.7*clamp(S.health,0,100)/100));
    v.attack*=.75+.25*age;
    return v;
  };
  playerFighter=function(){
    const f=oldPlayer.apply(this,arguments);
    reserve(f,S.age,CB_RANK_TIER[S.rank],S.clan);fold(f);syncCosts(f);
    return f;
  };
  enemyFighter=function(en){
    const f=oldEnemy.apply(this,arguments),cid=en.cid||en.id,person=CHAR[cid];
    if(!en.beast){
      reserve(f,en.age??(person?charAgeIn(person,curYear()):en.years),en.tier||rankOfLevel(f.lv),person?.clan||en.wsClan||en.clan);
      if(!person)f.moves=f.moves.filter(m=>m.rank!=='S');
      fold(f);
    }
    return f;
  };
  function syncCosts(f){
    (f.eyes||[]).forEach(function(eye){
      const ab=MKU_AB[eye.abId];if(!ab||!eye.eye)return;
      const cc=mkuCost(ab,f,mkuMastered(ab.id));
      eye.eye.stages.forEach(stage=>stage.cc=cc);
    });
  }
  newCombat=function(spec){
    const c=oldFight.apply(this,arguments),f=c.e,en=spec.enemy,id=en.cid||en.id;
    syncCosts(c.p);
    for(const a of [c.p,f])if(a.condition)a.dmgK=(a.dmgK||1)*(.5+.5*a.condition);
    if(!c.spar&&!spec.lesson&&!c.outmatched&&!en.beast){
      // Never let a generated officer gain a Kage's stats by taking a boss title.
      if(!CHAR[id]){
        if(f.maxhp>4700){f.shield=Math.round(f.shield*4700/f.maxhp);f.maxhp=f.hp=f.start=4700;c.ratio=f.maxhp/c.p.maxhp;}
        f.kgAtk=Math.min(f.kgAtk,.42);
      }else if(titles[id]&&f.lv>=45&&c.hard){
        f.legend=id;
        c.log.push('◆ '+titles[id][0]+' · '+titles[id][1]);
      }
    }
    return c;
  };
  const oldAI=aiPick;
  aiPick=function(c,f,o,allowFlee){
    const original=oldAI.apply(this,arguments);
    // Respect scripts, pre-announced actions, player auto-resolve and special eye actions.
    if(!f||f.isP||c.spar||c.outmatched||c.spec?.lesson||f.canonLock||c.plan&&c.inStep||/^(mku|eye):/.test(original))return original;
    const health=f.hp/f.maxhp,chakra=f.ch/f.maxch,exposed=expoOf(o)>1;
    const moves=legal(c,f).map(x=>x.move).filter(m=>m&&!FIGHT_END_COST[m.tid]&&!SL_REAPER[m.tid]);
    const best=filter=>moves.filter(filter).sort((a,b)=>estPower(f,b)-estPower(f,a))[0];
    const hit=best(m=>m.cat==='off'&&m.fx.some(x=>x.k==='d'));
    if(hit&&(exposed||o.hp<.13*o.maxhp)&&!o.phase)return hit.id;
    const heal=best(m=>m.cat==='hea');
    if(health<.36&&heal)return heal.id;
    const wall=best(m=>m.cat==='def');
    if(wall&&!f.shield&&!f.guard&&(o.paMark||o.mode||health<.4)&&f.lastWall!==c.turn-1)return wall.id;
    if(chakra<.19&&!hasSts(f,'drain')&&f.moves.some(m=>m.cost>f.ch&&m.cost<=f.maxch))return 'charge';
    if(o.phase&&chakra<.68)return 'charge';
    if(o.phase&&!f.guard)return 'guard';
    if(o.shield>0||o.guard){
      const counter=best(m=>m.pa?.l.does.includes('through')||frUse(m)==='illusion'||frUse(m)==='bind');
      if(counter)return counter.id;
    }
    if(f.legend&&c.turn%3===0){
      const signature=best(m=>frUse(m)===titles[f.legend][2]&&(m.cat!=='hea'||health<.75));
      if(signature)return signature.id;
    }
    return original;
  };
  const oldDo=doAction;
  doAction=function(c,f,o,act){
    const m=frMove(f,act),ready=m&&moveReady(f,m)&&!hasSts(f,'seal');
    const r=oldDo.apply(this,arguments);
    if(ready&&m.cat==='def'&&(f.isP||!c.itStop&&!c.itMiss)){
      f.lastWall=c.turn;
      // Standing behind a barrier buys time to breathe, even if the barrier is broken.
      if(!hasSts(f,'drain'))f.ch=Math.min(f.maxch,f.ch+Math.round(.025*f.maxch*(f.condition||1)));
    }
    return r;
  };
  const oldEnd=endTurn;
  endTurn=function(c,f,o){
    const r=oldEnd.apply(this,arguments);
    if(!f.legend||!c.turn||f.hp<=0||o.hp<=0||c.over||f.legendTurn===c.turn||hasSts(f,'seal'))return r;
    f.legendTurn=c.turn;
    const third=c.turn%3===0,fourth=c.turn%4===0,low=!f.legendUsed&&f.hp<=f.maxhp*.5;
    const hp=p=>f.hp=Math.min(f.maxhp,f.hp+Math.round(f.maxhp*p));
    const cp=p=>f.ch=clamp(f.ch+Math.round(f.maxch*p),0,f.maxch);
    const wall=p=>{f.shield=Math.max(f.shield,Math.round(f.maxhp*p));f.shT=Math.max(f.shT,2);};
    let msg='';
    switch(f.legend){
      case 'char_hashirama_senju':if(third&&!f.dots.some(d=>d.id==='burn')&&f.hp<f.maxhp){hp(.04);msg='Roots close the wounds.';}break;
      case 'char_madara_uchiha':if(third){f.refl=Math.max(f.refl||0,.25);f.reflT=Math.max(f.reflT||0,1);msg='A fan turns toward you. Watch the reflection.';}break;
      case 'char_minato_namikaze':if(third){f.paMark=2;msg='A kunai lands behind you. Guard now.';}break;
      case 'char_tobirama_senju':if(third&&f.ch>=f.maxch*.08&&!f.shield){cp(-.08);wall(.08);msg='A wall of water rises.';}break;
      case 'char_itachi_uchiha':if(low){f.legendUsed=1;f.phase=1;msg='The silhouette dissolves into crows.';}break;
      case 'char_tsunade_senju':if(low&&f.ch>=f.maxch*.15){f.legendUsed=1;cp(-.15);hp(.14);msg='The forehead seal opens.';}break;
      case 'char_nagato_uzumaki':if(third&&!o.guard){let cost=Math.min(o.ch,Math.round(o.maxch*.06));o.ch-=cost;f.ch=Math.min(f.maxch,f.ch+cost);msg=cost+' chakra absorbed.';}break;
      case 'char_gaara_kazekage':if(c.turn%2===0&&!f.shield){wall(.065);msg='Sand closes the gap.';}break;
      case 'char_orochimaru':if(low){f.legendUsed=1;f.dots=[];hp(.08);msg='A new skin emerges.';}break;
      case 'char_jiraiya':if(fourth){f.paMark=2;msg='The scent of oil fills the air. Guard now.';}break;
      case 'char_hiruzen_sarutobi':if(third){cp(.1);f.mods=f.mods.filter(m=>m.k!=='atk'||m.v>=0);msg='A change of nature restores chakra.';}break;
      case 'char_shisui_uchiha':if(fourth){f.phase=1;msg='An afterimage steps forward.';}break;
      case 'char_hanzo_ame':if(fourth&&!o.guard){dbvStatus(c,f,o,{k:'t',s:'poisoned',c:1,t:2});msg='Poison drifts in.';}break;
      case 'char_kakashi_hatake':if(third&&c.last?.p&&c.paSeen?.['p'+c.last.p.id]>=2){
        const power=ddMovePow(c.last.p);
        if(power){dealDamage(c,f,o,Math.min(basePow(f.lv),power*.45),'ninjutsu');msg='He copies '+c.last.p.name+'.';}
      }break;
      case 'char_naruto_uzumaki':if(low){f.legendUsed=1;cp(.35);f.paMark=2;msg='A second chakra reserve flares up.';}break;
      case 'char_sasuke_uchiha':if(third&&o.shield>0){o.shield=Math.floor(o.shield/2);msg='Your barrier cracks.';}break;
      case 'char_killer_b':if(third){(f.paOn||(f.paOn={})).riposte=1;msg='Blades poised for a counter.';}break;
    }
    if(msg)c.log.push('◆ '+titles[f.legend][0]+' · '+msg);
    return r;
  };
  Object.assign(combatAPI,{newCombat,playerFighter,enemyFighter,aiPick,doAction,dealDamage,legal});
  return {titles,fold,syncCosts};
})();

/* Extend the same cast queue. The original S-rank scenes take priority. */
(function(){
  const oldKind=signatureKind,oldDraw=signatureDraw,oldCast=signatureCast;
  const colors={suture:158,vault:214,contract:42,binding:8,lance:198};
  signatureKind=function(id){
    const special=oldKind(id);
    if(special)return special;
    if(/^tq_summon154_/.test(id))return 'contract';
    const m=D.techs[id];
    if(!m||m.g==='passive'||m.t==='mangekyo')return '';
    if(/summon|ninken|_enma/.test(id))return 'contract';
    if(m.g==='hea'||/mystical_palm|_heal_|healing|medical/.test(id))return 'suture';
    if(/barrier|_wall|dome|rampart|_ward\b/.test(id)||m.g==='def'&&m.r==='A')return 'vault';
    if(/seal|fuinjutsu/.test(id)||m.t==='fuinjutsu')return 'binding';
    if(/rasen/.test(id))return 'spiral';
    if(/chidori|lightning_blade|hell_stab|air_palm|vacuum_palm|laser|spear|lightning_cut|water_bullet|piercing/.test(id))return 'lance';
    if(m.r==='A'&&m.g==='off')return ({fire:'fire',water:'wave',wind:'gale',earth:'stone',lightning:'bolt'})[m.na]||'';
    return '';
  };
  signatureCast=function(id){
    const key=id.replace(/^tq_summon154_/,'');
    if(key!==id&&Paths154[key]){
      if(!HEADLESS&&!window.SL_AUTO)return EYEFX.play('signature',{signature:'contract',id,jutsu:'',title:Paths154[key][3],sub:Paths154[key][0]+' summon'});
      return;
    }
    return oldCast(id);
  };
  signatureDraw=function(c,W,H,o,t){
    const kind=o.signature,id=o.id;
    if(!(kind in colors))return oldDraw.apply(this,arguments);
    const tau=Math.PI*2,{sin,cos}=Math,scale=Math.min(W/800,H/1050);
    const hash=faceHash(id)>>>0,seed=i=>((Math.imul(i+1,2654435761)^hash)>>>0)/4294967296;
    const hue=(/fire|lava/.test(id)?20:/earth|sand/.test(id)?41:/wind/.test(id)?162:colors[kind])+hash%23-11;
    const color=(l,a=1)=>'hsla('+hue+',95%,'+l+'%,'+a+')';
    const clamp01=x=>Math.min(1,Math.max(0,x)),ease=x=>1-(1-clamp01(x))**3;
    const rise=ease((t-.05)/.7),burst=ease((t-.88)/.56);
    const group=(x,y,r,s,fn)=>{c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);fn();c.restore();};
    function poly(points,width,stroke,fill){
      c.beginPath();for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
      if(fill){c.closePath();c.fillStyle=fill;c.fill();}
      if(width){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
    }
    function loop(n,offset,fn){for(let i=0;i<n;i++)group(0,0,i*tau/n+offset,1,()=>fn(i));}
    function ring(r,w,alpha){c.beginPath();c.arc(0,0,r,0,tau);c.strokeStyle=color(82,alpha);c.lineWidth=w;c.stroke();}
    function glow(x,y,r,alpha){
      const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color(91,alpha));g.addColorStop(.21,color(58,.55*alpha));g.addColorStop(1,color(29,0));
      c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
    }
    c.save();c.setTransform(1,0,0,1,0,0);c.fillStyle='#03040a';c.fillRect(0,0,W,H);
    c.translate(W/2,H*.41);c.scale(scale,scale);c.globalAlpha=clamp01(t*6)*clamp01((2.16-t)*3);
    glow(0,0,565,.45);
    for(let i=0;i<96;i++){
      const a=seed(i)*tau,r=(seed(i+150)*481+104*t)%490;
      c.fillStyle=color(85,.23+seed(i+8)*.53);c.fillRect(cos(a)*r,sin(a)*r,2+i%4,2+i%4);
    }
    c.shadowBlur=8;c.shadowColor=color(55);c.lineJoin='round';
    if(kind==='suture'){
      const count=7+hash%4;
      for(let j=0;j<count;j++){
        const x=(j-(count-1)/2)*51,p=ease((t-.07*j)/.55);
        group(x,24*sin(j*.92),.22,1,()=>{
          poly([0,-260,-12,-30*(1-p),0,260,12,30*(1-p)],1,color(64,.6),color(43,.32));
          poly([-25,-120*(1-p),25,120*(1-p)],4,color(89));
          glow(0,-232+464*p,58,1);
        });
      }
      group(0,0,0,burst,()=>{
        glow(0,0,258,.99);ring(157,3,.75);
        loop(4,0,()=>poly([-28,0,-28,103,28,103,28,0],0,null,color(94)));
      });
    }else if(kind==='vault'){
      const radius=60+hash%11;
      for(let x=-3;x<=3;x++)for(let y=-3;y<=3;y++){
        const X=x*1.5*radius,Y=(y+(x%2)*.5)*1.732*radius,d=Math.hypot(X,Y);
        if(d>330)continue;
        const p=ease((t-d*.0016)/.33),shock=Math.exp(-Math.pow((t-1.08-d*.0015)/.14,2));
        group(X,Y+75*(1-p),0,p,()=>{
          const pts=[];for(let n=0;n<6;n++)pts.push((radius-3)*cos(n*tau/6),(radius-3)*sin(n*tau/6));
          poly(pts,2+3*shock,color(86,.93),color(41+shock*47,.45+shock*.5));
          poly(pts.slice(0,8),2,color(77),color(84,.12));
        });
      }
      group(0,0,0,burst,()=>ring(392,5,1-burst));
    }else if(kind==='binding'||kind==='contract'){
      const summon=kind==='contract',n=summon?6:4+hash%5;
      group(0,summon?91:0,0,.12+.88*rise,()=>{
        if(summon)c.scale(1,.48);
        ring(283,5,.9);ring(268,2,.8);ring(183,4,.85);
        loop(48,t*.46,j=>poly([189,0,245,0,245,13,215,13,215,6],j%4?2:6,color(88)));
        loop(n,-t*.58,j=>{
          const x=summon?141:323-225*burst;
          poly([x,0,x+68,17,x+107,0,x+68,-17],3,color(95),color(48,.52));
          glow(x,0,51,1);
        });
      });
      if(summon){
        for(let i=0;i<24;i++)glow((seed(i)*2-1)*278,118-(118+seed(i+3)*295)*burst,94,.8*(1-burst));
        group(0,-85*burst,0,burst,()=>{
          if(/hound|cat|ninken/.test(id)){
            glow(0,0,140,1);for(let n=-1.5;n<=1.5;n++)glow(74*n,25*n*n-123,63,1);
          }else if(/deer/.test(id)){
            for(let s of [-1,1])for(let n=0;n<4;n++)poly([0,44,s*(83+n*37),-66,s*(64+n*48),-158-n*27],8,color(92));
          }else if(/hawk|beetle/.test(id)){
            for(let s of [-1,1])for(let n=0;n<7;n++)poly([0,26,s*(225-n*16),-219+n*38,s*(47+n*7),0],3,color(95),color(57,.46));
          }else{
            for(let s of [-1,1])poly([s*22,-4,s*139,-82,s*103,-14,s*61,2],4,color(98),color(56));
            loop(n,0,j=>poly([6,0,11,-45,0,-76,-11,-45],3,color(98),color(66,.42)));
          }
        });
      }else{glow(0,0,124,.95);ring(350*(1-burst)+8,9,.68);}
    }else{
      group(0,0,-.55+.18*seed(1),1,()=>{
        const x=-300+1020*burst;
        for(let j=0;j<11;j++){
          const a=seed(j)*445-220;
          poly([-611,a,-410,a*.56,x-156,a*.09,x,0],j%3?2:6,color(86,.84));
        }
        glow(x,0,211,rise);
        poly([x-990,0,x-125,-49*rise,x+132,0,x-125,49*rise],3,color(88),color(72,.64));
        poly([x-590,0,x-69,-12,x+138,0,x-69,12],0,null,'white');
      });
    }
    c.restore();
  };
})();
