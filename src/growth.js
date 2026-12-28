// Earned experience follows the person across family, team and command roles.
var Growth=window.Growth=(function(){
  // Generated relatives change their family slot on succession. Only resolve by
  // recorded identifiers, never by a matching name or by the actor's current role.
  function member(id){
    if(!id||!S)return;
    const same=f=>f&&(f.id===id||f.charId===id||f.cid===id||f.pid===id||f.growthId===id);
    return S.family?.find(same)||S.kids?.find(same)||(same(S.partner)?S.partner:null);
  }
  function key(x){
    const id=typeof x==='string'?x:x&&(x.charId||x.cid||x.pid||x.growthId||x.id);
    if(!id||CHAR[id]||String(id).startsWith('sim:'))return id;
    const f=member(id);
    return f?.charId||f?.cid||f?.pid||f?.growthId||id;
  }
  function ready(k,f){
    if(!k||k===S.canonId||!WLEDGER.actorStatus(k,S,curYear()).available)return false;
    if(f&&(f.dead||f.alive===false||f.defected||f.missing||f.captive||f.injured||f.exiled))return false;
    if(f&&f.id!==k&&S.ledger?.status?.[f.id]&&!WLEDGER.actorStatus(f.id,S,curYear()).available)return false;
    return !NPCSIM.who(k)||NPCSIM.can(k).ok;
  }
  function empty(){return {xp:0,levels:0,training:0,solo:0,missions:0};}
  function read(x){var k=key(x);return S&&S.growth&&S.growth[k]||empty();}
  function limit(k){return CHAR[k]?({D:8,C:10,B:13,A:17,S:22}[CHAR[k].tier]||12):8;}
  function power(x,base){
    var k=key(x),p=base+read(k).levels*3;
    return CHAR[k]?p:Math.min(145,p);
  }
  function earn(k,amount,y,shared,solo){
    var map=S.growth||(S.growth={}),r=map[k]||(map[k]=empty()),old=r.levels;
    if(shared==='practice')r.practice=(r.practice||0)+1;
    else if(shared)r.missions++;
    else {r.year=y;r.training++;if(solo)r.solo++;}
    r.xp+=amount;r.levels=Math.min(limit(k),Math.floor(r.xp/100));
    if(Growth.promote)Growth.promote(k,r,y);
    // Unnamed clan siblings have no slot in NPCSIM. Children retain the
    // separate academy progression in heirs.js until the next generation.
    if(!CHAR[k]&&!k.startsWith('sim:')&&!NPCSIM.who(k)){
      const f=member(k),jobs=r.missions+r.solo;
      if(f?.sib&&!f.defected&&!f.exiled){
        const promote=rank=>{
          if((RANK_IDX[f.rank]||0)>=(RANK_IDX[rank]||0))return;
          f.rank=rank;r[rank+'Year']=y;
        };
        if(f.age>=10&&jobs>=1)promote('genin');
        if(f.age>=13&&jobs>=3&&r.levels>=2)promote('chunin');
        if(f.age>=17&&jobs>=8&&r.levels>=4)promote('jonin');
      }
    }
    Growth.study(k,r,y);
    return r.levels-old;
  }
  function canPractice(x){
    const k=key(x),f=member(k);
    const age=CHAR[k]?charAgeIn(CHAR[k],curYear()):f?.age;
    return !!(S?.alive&&S.age>=6&&f&&age>=6&&!S.crisis?.active&&
      (!f.sib||S.sibYear!==curYear())&&ready(k,f));
  }
  function practice(x){
    if(!canPractice(x))return 0;
    const k=key(x),f=member(k);
    if(f.sib){
      S.sibYear=curYear();
      f.familyPractice=Math.min(10,(f.familyPractice||0)+2);
    }
    earn(k,35,curYear(),'practice');
    return 35;
  }
  function mission(team,rank,won){
    var seen=Object.create(null),amount=({D:20,C:32,B:50,A:75,S:100}[rank]||50);
    if(!won)amount=Math.ceil(amount/3);
    team.forEach(function(m){
      var k=key(m);
      if(!k||seen[k]||m.dead||m.alive===false||m.retired||m.raw?.gen||m.gen||/^sq_/.test(k))return;
      const f=member(k);
      if(f?.retired||!ready(k,f))return;
      seen[k]=true;
      var up=earn(k,amount,curYear(),true,false);
      log('🥋 '+(m.name||m.n||k)+' · +'+amount+' XP'+(up?' · Level up! +3 power':''),'good');
    });
    return Object.keys(seen);
  }
  function year(){
    var y=curYear(),seen={};
    function train(x){
      var k=key(x);
      if(!k||seen[k]||k===S.canonId||x.dead||x.alive===false||x.retired||x.missing||x.captive||x.injured||read(k).year>=y)return;
      seen[k]=true;
      var p=NPCSIM.who(k),age=p?y-p.born:CHAR[k]?charAgeIn(CHAR[k],y):x.age;
      if(!(age>=7&&age<=68)||!WLEDGER.actorStatus(k,S,y).available)return;
      if(p){
        var status=NPCSIM.can(k,y);
        if(!NPCSIM.alive(k,y)||(!status.ok&&status.st!=='nin'&&status.st!=='exiled'))return;
      }
      var talent=p?p.tal:0.5;
      var solo=age>=10&&(talent>=.8||(y+k.length)%3!==0);
      const plan=S.letters?.plans[k];
      if(plan?.year===y&&plan.field)solo=true;
      var xp=12+Math.round(10*(talent||.5))+(solo?18:0);
      if(plan?.year===y)xp+=plan.xp;
      earn(k,xp,y,false,solo);
    }
    D.chars.forEach(train);
    NPCSIM.trainRoster(y,train);
    NPCSIM.near().forEach(train);
    (S.kids||[]).forEach(train);
    train(S.partner);
    (S.family||[]).forEach(train);
    if(S.team){train(S.team.sensei);(S.team.mates||[]).forEach(train);}
    (S.early&&S.early.school&&S.early.school.rows||[]).forEach(train);
    Object.keys(Object.assign({},S.sim&&S.sim.p,S.growth,S.ledger&&S.ledger.folk)).forEach(function(k){
      if(!seen[k]&&NPCSIM.who(k))train(k);
    });
  }
  function summary(x){
    var k=key(x),r=read(k);
    return r.xp+' XP · '+(r.levels>=limit(k)?'Peak training':(100-r.xp%100)+' XP to next level')+
      ' · '+r.missions+' together · '+r.solo+' solo missions · '+r.training+' years trained'+
      (r.practice?' · '+r.practice+' family drills':'');
  }
  return {key,read,power,year,mission,summary,practice,canPractice};
})();

// Derived loadouts keep generated cohorts compact. Store only earned milestones.
(function(G){
  const paths={
    fire:['fire_flame_bullet','fire_running_fire','fire_great_dragon_fire'],
    water:['water_spray','water_whip','water_vortex'],
    wind:['wind_breath','wind_blade','wind_cutter'],
    earth:['earth_pebble','earth_spikes','earth_rampart'],
    lightning:['lightning_spark','lightning_needle','lightning_ball']
  };
  const inherit={
    uchiha:['Sharingan','uchiha_sharingan_foresight'],
    hyuga:['Byakugan','hyuga_chakra_strike'],
    kaguya:['Bone Pulse','kaguya_bone_blade'],
    yuki:['Ice Release','yuki_ice_needles']
  };
  function hash(k){let h=17;for(const c of k)h=(Math.imul(h,31)+c.charCodeAt(0))>>>0;return h;}
  function host(k){
    if(!CHAR[k]||typeof BJ_D==='undefined')return '';
    return Object.keys(BJ_D).find(b=>bjWho(b).cid===k)||'';
  }
  function eyesGone(k){
    const n=S.npc?.[k],st=S.ledger?.status?.[k];
    return n?.blind||n?.eyesTaken||st?.blind||st?.lost||S.ford?.eyeOwner&&k==='char_izuna_uchiha';
  }
  function clan(k){return (CHAR[k]?.clan||NPCSIM.who(k)?.clan||'').replace(/^clan_/,'');}
  G.study=function(k,r,y){
    if(r.levels<1)return;
    const c=clan(k),p=NPCSIM.who(k);
    if(inherit[c]&&!eyesGone(k)&&r.awoke==null&&r.levels>=2&&r.solo+r.missions>=3&&
        (CHAR[k]||p?.tal>.72))r.awoke=y;
    if(c==='uchiha'&&r.awoke!=null&&!eyesGone(k)&&r.levels>=5&&r.msYear==null){
      const lost=NPCSIM.ties(k,y).find(t=>{
        const d=WLEDGER.getDeath(t.id);
        return t.kind!=='rival'&&d&&d.year>=Math.max(t.since,r.awoke)&&d.year<=y;
      });
      if(lost){r.msYear=y;r.loss=lost.id;}
    }
    if(r.levels>=5&&r.solo+r.missions>=8&&r.signature==null)r.signature=y;
    const b=host(k);
    if(b){if(r.beast!==b){r.beast=b;r.bond=0;}r.bond=Math.min(100,r.bond+5);}
  };
  // The brothers own these moves. Never add them to the random jutsu pool.
  function brother(k){
    const vent=k==='char_kawarama_senju';
    if(!vent&&k!=='char_itama_senju')return null;
    const age=curYear()-TL[k][0];
    if(age<6||!canonAlive(k,curYear())||WLEDGER.isDead(k,curYear()))return null;
    return releaseMove(vent,age>=14,age>=16&&G.read(k).levels>=6);
  }
  G.senjuMove=function(id,stage){
    const m=releaseMove(id==='kg_volcano_release',stage>=2,stage>=4);
    if(stage===1||stage===3)m.fx[0].p+=12;
    return m;
  };
  function releaseMove(vent,grown,master){
    const tid=vent?'senju_volcano':'senju_typhoon';
    return {tid,id:'t:'+tid,el:vent?'earth':'wind',rank:master?'S':grown?'B':'C',cost:master?42:grown?25:14,cd:3,cat:'off',
      name:vent?'Volcano Release · Fissure Vent':'Typhoon Release · Turning Wall',
      desc:vent?'Earth and Fire. A vent opens under the attacker and throws hot rock upward.':'Wind. A rotating front diverts strikes and drives the attacker back.',
      fx:vent?[{k:'d',p:master?135:grown?94:51,s:'ninjutsu'},{k:'t',s:'stun',c:grown?.55:.32,t:1}]:
        [{k:'d',p:master?98:grown?68:38,s:'ninjutsu'},{k:'s',v:master?300:grown?190:65,t:2},{k:'b',st:'speed',v:grown?36:18,t:2}]};
  }
  G.brother=brother;
  function path(k){
    k=G.key(k);
    const r=G.read(k),h=hash(k),c=clan(k),native=CHAR[k]?.techs||[];
    const el=brother(k)?.el||({uchiha:'fire',yuki:'water',sarutobi:'fire'})[c]||
      native.map(i=>D.techs[i]?.el).find(e=>paths[e])||Object.keys(paths)[h%5];
    const moves=paths[el].slice(0,Math.min(3,Math.ceil(r.levels/2))).map(t=>'tq_lib_'+t);
    let gift='';
    if(inherit[c]&&r.awoke!=null&&!eyesGone(k)){
      gift=inherit[c][0];moves.push('tq_'+inherit[c][1]);
      if(r.msYear!=null){gift='Mangekyō Sharingan';moves.push('tq_uchiha_mind_rend');}
      if(c==='yuki'&&r.levels>=6)moves.push('tq_yuki_crystal_mirrors');
    }
    const bond=r.beast&&host(k)===r.beast?r.bond:0;
    if(bond>=80)moves.push('tq_bijuu_bomb');
    const spec=['taijutsu','ninjutsu','genjutsu'][h%3],stats={};
    for(const a of ['taijutsu','ninjutsu','genjutsu','stamina','chakra_reserve'])
      stats[a]=Math.floor(r.levels*(a===spec?1:.5))+(a==='chakra_reserve'?Math.floor(bond/10):0);
    const signature=r.signature==null?'':el.toUpperCase()+' · '+['Hollow','Silver','Dawn','Silent','Split','Crimson'][h%6]+' '+['Heron','Fang','Spiral','Tide','Crescent','Viper','Lotus'][Math.floor(h/7)%7];
    return {moves:moves.filter(t=>D.techs[t]),gift,signature,stats,bond,spec,el,mastery:Math.min(3,1+Math.floor(r.levels/3))};
  }
  G.path=path;
  G.prepare=function(k,en){
    const r=G.read(k);if(!r.levels)return en;
    const p=path(k),bias={...en.statBias},stats=en.stats&&{...en.stats};
    for(const a in p.stats){bias[a]=(bias[a]||0)+p.stats[a];if(stats?.[a]!=null)stats[a]=Math.min(100,stats[a]+p.stats[a]);}
    return {...en,stats,statBias:bias,lv:Math.max(en.lv||1,NPCSIM.get(k)?.lv||1)};
  };
  G.equip=function(k,f){
    const own=brother(k);if(own)f.moves.unshift(own);
    if(!G.read(k).levels)return;
    const p=path(k);
    for(const tid of p.moves){
      if(!CHAR[k]&&D.techs[tid].r==='S')continue;
      const m=mkMove(tid);if(!m)continue;
      m.cost=Math.max(1,m.cost-2*(p.mastery-1));
      m.fx=m.fx.map(x=>x.k==='d'?{...x,p:Math.round(x.p*(1+.05*(p.mastery-1)))}:x);
      const idx=f.moves.findIndex(a=>a.tid===tid);
      if(idx>=0)f.moves[idx]=m;else f.moves.push(m);
    }
    if(p.signature){
      const m=mkMove(p.moves[0]);if(!m)return;
      m.name=p.signature;m.id='t:signature:'+k;m.cd=4;m.cost+=6;
      m.fx=[{k:'d',p:CHAR[k]?98:72,s:p.spec},{k:'d',p:22,s:'ninjutsu'}];
      f.moves.unshift(m);
    }
  };
  G.details=function(k){
    k=G.key(k);
    const r=G.read(k),own=brother(k);if(!r.xp&&!own)return '';
    const p=path(k),g=NPCSIM.get(k),a=NPCSIM.can(k),rank=g?.rank;
    const goal=g&&!g.alive?'Deceased':g&&!a.ok?a.why:rank==='genin'?'Earn Chūnin':rank==='chunin'||rank==='spjonin'?'Earn Jōnin':r.signature==null?'Develop a signature technique':'Master '+p.el+' release';
    const rows=[own&&own.name,own&&own.desc,(g?[g.rankName,g.title].filter(Boolean).join(' · '):'')+' · '+r.xp+' XP',
      'Goal · '+goal,Object.entries(p.stats).map(([s,n])=>s.replace('_',' ')+' +'+n).join(' · '),
      ...p.moves.map(t=>D.techs[t].n+' · Lv '+p.mastery),
      p.gift&&p.gift+' · Year '+(r.msYear??r.awoke),p.signature&&p.signature+' · Year '+r.signature,
      p.bond>0&&r.beast+' bond · '+p.bond+'/100',
      ...['chuninYear','joninYear','commandYear'].filter(t=>r[t]!=null).map(t=>r[t]+' · '+t.replace('Year',''))];
    return '<details style="margin:8px 0;overflow-wrap:anywhere"><summary>Training & career · '+esc(p.el)+'</summary>'+rows.filter(Boolean).map(t=>'<div style="padding:4px 0">'+esc(t)+'</div>').join('')+'</details>';
  };
})(Growth);
