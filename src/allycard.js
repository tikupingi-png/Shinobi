/* ---------- allycard.js: Rich Friend/Teammate Character Cards + Jarred Eye Gifting & Transplant ----------
   Part 1 of Ally Unit & Eye Gifting system.
   - Exposes window.getAllyProfile(npcIdOrObj) and window.NPC_CARD for UI, combat bonuses, and Part 2 (Team Missions & Clutch 1vRemaining Battles).
   - State: S.giftedEyes = { [npcKey]: { slots:[...], type, kg, mkSet, label, side, powerBonus, hpBonus, chakraBonus, techniques, giftedYear, fromName } }
     Lazily initialized; 100% backward compatible with older saves. */
(function(){
  var AC_EYE_META={
    sharingan:{type:'sharingan',kg:'kg_sharingan',label:'Sharingan',icon:'👁️',power:18,hp:90,ch:140,bond:15,
      techs:['Sharingan Precognition','Copy Technique','Genjutsu: Sharingan']},
    mangekyo:{type:'mangekyo',kg:'kg_mangekyo_sharingan',label:'Mangekyō Sharingan',icon:'🩸',power:36,hp:180,ch:280,bond:22,
      techs:['Mangekyō Visual Prowess','Sharingan Precognition']},
    ems:{type:'ems',kg:'kg_eternal_mangekyo_sharingan',label:'Eternal Mangekyō Sharingan',icon:'♾️',power:52,hp:280,ch:420,bond:28,
      techs:['Perfect Susanoo','Eternal Visual Mastery']},
    byakugan:{type:'byakugan',kg:'kg_byakugan',label:'Byakugan',icon:'⚪',power:18,hp:100,ch:150,bond:15,
      techs:['360° Byakugan Sight','Gentle Fist Strike','Eight Trigrams Palm']},
    rinnegan:{type:'rinnegan',kg:'kg_rinnegan',label:'Rinnegan',icon:'🌀',power:65,hp:360,ch:550,bond:30,
      techs:['Almighty Push (Shinra Tensei)','Universal Pull','Chibaku Tensei']},
    tenseigan:{type:'tenseigan',kg:'kg_tenseigan',label:'Tenseigan',icon:'💠',power:58,hp:320,ch:500,bond:28,
      techs:['Tenseigan Chakra Mode','Truth-Seeking Orbs','Silver Wheel Reincarnation']},
    ketsuryugan:{type:'ketsuryugan',kg:'kg_ketsuryugan',label:'Ketsuryūgan',icon:'🔴',power:26,hp:140,ch:210,bond:18,
      techs:['Blood Dragon Ascension','Ketsuryūgan Genjutsu','Iron-Blood Control']}
  };

  var AC_NATURES=['Fire','Water','Earth','Wind','Lightning'];
  var AC_CLAN_NAT={
    clan_uchiha:['Fire'],clan_senju:['Water','Earth'],clan_uzumaki:['Wind','Water'],
    clan_hyuga:['Wind'],clan_hatake:['Lightning','Earth'],clan_sarutobi:['Fire','Earth'],
    clan_nara:['Earth','Yin'],clan_akimichi:['Earth'],clan_yamanaka:['Yin'],
    clan_aburame:['Earth'],clan_inuzuka:['Earth'],clan_hozuki:['Water'],
    clan_yuki:['Water','Wind'],clan_kaguya:['Earth'],clan_chinoike:['Fire'],
    clan_kazekage:['Wind','Earth'],clan_kamizuru:['Earth']
  };
  var AC_NAT_TECHS={
    Fire:['Fire Release: Great Fireball','Fire Release: Phoenix Flower'],
    Water:['Water Release: Water Dragon Bullet','Water Release: Water Wall'],
    Earth:['Earth Release: Mud Wall','Earth Release: Headhunter'],
    Wind:['Wind Release: Great Breakthrough','Wind Release: Gale Palm'],
    Lightning:['Lightning Release: Chidori Stream','Lightning Release: Flash Fang'],
    Yin:['Shadow Binding Technique','Genjutsu: Bringer of Darkness']
  };
  var AC_RANK_LABELS={student:'Academy Student',genin:'Genin',chunin:'Chūnin',spjonin:'Special Jōnin',jonin:'Jōnin',anbu:'ANBU',kage:'Kage',srank:'S-Rank'};
  var AC_WS_RANK_LABELS={student:'Battlefield Initiate',genin:'Clan Warrior',chunin:'War Captain',spjonin:'War Captain',jonin:'Clan Heir',anbu:'Clan Heir',kage:'Clan Head',srank:'Clan Legend'};
  var AC_TIER_RANK={D:'Genin',C:'Chūnin',B:'Special Jōnin',A:'Jōnin',S:'S-Rank'};
  var AC_WS_TIER_RANK={D:'Clan Warrior',C:'War Captain',B:'War Captain',A:'Clan Heir',S:'Clan Legend'};
  function acRk(k,fb){var m=(window.WS&&WS.active())?AC_WS_RANK_LABELS:AC_RANK_LABELS;return m[k]||fb||k;}
  function acTr(t,fb){var m=(window.WS&&WS.active())?AC_WS_TIER_RANK:AC_TIER_RANK;return m[t]||fb||'Clan Warrior';}

  function acHash(str){
    var h=2166136261,s=String(str||'npc');
    for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=(h*16777619)>>>0;}
    return h;
  }

  function acStore(){
    if(!S)return {};
    if(!S.giftedEyes||typeof S.giftedEyes!=='object')S.giftedEyes={};
    return S.giftedEyes;
  }

  function acJar(){
    if(!S)return [];
    if(typeof eyS==='function'){var e=eyS();return Array.isArray(e.jar)?e.jar:[];}
    return (S.ey&&Array.isArray(S.ey.jar))?S.ey.jar:[];
  }

  function acResolveSet(x,cid){
    if(typeof mkuResolveSet==='function'){
      var r=mkuResolveSet(x);if(r)return r;
    }
    if(typeof MKU_SETS!=='undefined'&&x&&MKU_SETS[x])return x;
    if(cid&&typeof MKU_OWNER_SET!=='undefined'&&MKU_OWNER_SET[cid])return MKU_OWNER_SET[cid];
    if(cid&&typeof MKU_OWNERS!=='undefined'&&MKU_OWNERS[cid]&&MKU_OWNERS[cid][0])return MKU_OWNERS[cid][0];
    return null;
  }

  function acSpinIcon(setId,cls,isEMS,alt){
    var sid=acResolveSet(setId)||'itachi';
    if(typeof MKU!=='undefined'&&MKU&&typeof MKU.iconHTML==='function'){
      return MKU.iconHTML(sid,cls||'ms-eye-mini',!!isEMS,alt||'Mangekyō Sharingan',true);
    }
    var img=(typeof MKU_SETS!=='undefined'&&MKU_SETS[sid])?((isEMS&&MKU_SETS[sid].emsImg)||MKU_SETS[sid].img):'mangekyo/itachi.png';
    return '<img class="ms-eye-ico '+(cls||'ms-eye-mini')+'" src="'+esc(img)+'" alt="'+esc(alt||'Mangekyō Sharingan')+'" loading="lazy">';
  }

  function acClassifyJarEye(j){
    if(!j||typeof j!=='object')return null;
    var kg=j.kg||'';
    var kgs=Array.isArray(j.kgs)?j.kgs:(kg?[kg]:[]);
    var t=String(j.type||j.kind||'').toLowerCase();
    var isEMS=!!(j.ems||t==='ems'||t==='eternal_mangekyo'||kg==='kg_eternal_mangekyo_sharingan'||kgs.some(function(k){return /eternal_mangekyo/.test(k);}));
    var isMS=!isEMS&&!!(j.ms||t==='mangekyo'||t==='ms'||kg==='kg_mangekyo_sharingan'||kgs.some(function(k){return /mangekyo/.test(k);})||(j.mkSet&&(!kg||/sharingan/.test(kg))));
    var type='sharingan';
    if(isEMS)type='ems';
    else if(isMS)type='mangekyo';
    else if(kg==='kg_rinnegan'||kg==='kg_rinne_sharingan'||t==='rinnegan'||t==='rinne_sharingan'||kgs.indexOf('kg_rinnegan')>=0)type='rinnegan';
    else if(kg==='kg_tenseigan'||t==='tenseigan'||kgs.indexOf('kg_tenseigan')>=0)type='tenseigan';
    else if(kg==='kg_byakugan'||t==='byakugan'||kgs.indexOf('kg_byakugan')>=0)type='byakugan';
    else if(kg==='kg_ketsuryugan'||t==='ketsuryugan'||kgs.indexOf('kg_ketsuryugan')>=0)type='ketsuryugan';
    else if(kg==='kg_sharingan'||t==='sharingan'||kgs.indexOf('kg_sharingan')>=0)type='sharingan';
    else if(AC_EYE_META[t])type=t;

    var meta=AC_EYE_META[type]||AC_EYE_META.sharingan;
    var mkSet=(type==='mangekyo'||type==='ems')?(acResolveSet(j.mkSet||(j.mk&&j.mk.set),j.cid)||'itachi'):null;
    var setObj=(mkSet&&typeof MKU_SETS!=='undefined'&&MKU_SETS[mkSet])?MKU_SETS[mkSet]:null;
    var side=j.side==='R'?'R':j.side==='L'?'L':null;
    var donor=j.from||j.owner||'a fallen shinobi';
    var label=j.label||meta.label;
    if(!j.label&&setObj&&(type==='mangekyo'||type==='ems')){
      label=meta.label+' ('+setObj.name+')';
    }else if(!j.label&&type==='sharingan'&&(j.stage>=3||j.tomoe>=3)){
      label='Sharingan (3-Tomoe)';
    }

    var techs=meta.techs.slice();
    if((type==='mangekyo'||type==='ems')&&setObj&&typeof MKU_AB!=='undefined'){
      var abList=[];
      var abL=MKU_AB[setObj.L],abR=MKU_AB[setObj.R];
      if(type==='ems'){
        if(abL)abList.push(abL.n);
        if(abR&&abR.n!==(abL&&abL.n))abList.push(abR.n);
        abList.push('Perfect Susanoo');
      }else if(side==='R'&&abR){
        abList.push(abR.n);
      }else if(side==='L'&&abL){
        abList.push(abL.n);
      }else{
        if(abL)abList.push(abL.n);
        if(abR&&abR.n!==(abL&&abL.n))abList.push(abR.n);
      }
      if(abList.length)techs=abList;
    }

    return {
      type:type,
      kg:meta.kg,
      mkSet:mkSet,
      side:side,
      donor:donor,
      label:label,
      icon:meta.icon,
      isMS:type==='mangekyo'||type==='ems',
      isEMS:type==='ems',
      powerBonus:meta.power,
      hpBonus:meta.hp,
      chakraBonus:meta.ch,
      bondBonus:meta.bond,
      techniques:techs,
      storedYear:j.y||curYear()
    };
  }

  /* Resolve any target descriptor (key string, canon id, or raw NPC object) to { kind, id, key, cid, obj } */
  function acResolveTarget(input,idOpt){
    if(!S)return null;
    if(typeof input==='string'&&typeof idOpt==='string'){
      return acResolveTarget({kind:input,id:idOpt});
    }
    var kind=null,id=null,obj=null,cid=null;
    if(typeof input==='string'){
      if(input.indexOf(':')>0){
        var p=input.split(':');kind=p[0];id=p.slice(1).join(':');
      }else if(CHAR[input]){
        kind='c';id=input;
      }else{
        // Try matching family, kids, team mates, partner
        var fm=(S.family||[]).filter(function(f){return f.id===input;})[0];
        if(fm){kind='f';id=fm.id;}
        else if(S.partner&&(S.partner.id===input||input==='partner')){kind='p';id=S.partner.id||'partner';}
        else{
          var kd=(S.kids||[]).filter(function(k){return k.id===input;})[0];
          if(kd){kind='k';id=kd.id;}
          else if(S.team&&S.team.sensei&&S.team.sensei.id===input){kind='s';id=input;}
          else if(S.team&&Array.isArray(S.team.mates)){
            var mt=S.team.mates.filter(function(m){return m.id===input;})[0];
            if(mt){kind='m';id=mt.id;}
          }
        }
      }
    }else if(input&&typeof input==='object'){
      if(input.kind&&input.id){kind=input.kind;id=input.id;}
      else if(input.cid&&CHAR[input.cid]){kind='c';id=input.cid;}
      else if(input.id&&CHAR[input.id]){kind='c';id=input.id;}
      else if(input.id&&(S.family||[]).some(function(f){return f.id===input.id;})){kind='f';id=input.id;}
      else if(input.id&&(S.kids||[]).some(function(k){return k.id===input.id;})){kind='k';id=input.id;}
      else if(S.partner&&(input===S.partner||input.status==='married'||input.status==='dating')){kind='p';id=S.partner.id||'partner';}
      else if(S.team&&S.team.sensei&&(input===S.team.sensei||input.id===S.team.sensei.id)){kind='s';id=S.team.sensei.id;}
      else if(S.team&&Array.isArray(S.team.mates)&&input.id){
        var m2=S.team.mates.filter(function(m){return m.id===input.id;})[0];
        if(m2){kind='m';id=m2.id;}
      }
    }
    if(!kind||!id)return null;

    if(kind==='c'){
      obj=CHAR[id]||null;if(!obj)return null;cid=id;
      return {kind:'c',id:id,key:'c:'+id,cid:id,obj:obj};
    }
    if(kind==='f'){
      obj=(S.family||[]).filter(function(f){return f.id===id;})[0]||null;if(!obj)return null;
      cid=(obj.charId&&CHAR[obj.charId])?obj.charId:(obj.cid&&CHAR[obj.cid])?obj.cid:null;
      return {kind:'f',id:id,key:cid?('c:'+cid):('f:'+id),cid:cid,obj:obj};
    }
    if(kind==='p'){
      obj=S.partner||null;if(!obj)return null;
      cid=(obj.charId&&CHAR[obj.charId])?obj.charId:null;
      return {kind:'p',id:obj.id||'partner',key:cid?('c:'+cid):('p:'+(obj.id||'partner')),cid:cid,obj:obj};
    }
    if(kind==='k'){
      obj=(S.kids||[]).filter(function(k){return k.id===id;})[0]||null;if(!obj)return null;
      return {kind:'k',id:id,key:'k:'+id,cid:null,obj:obj};
    }
    if(kind==='s'){
      obj=S.team&&S.team.sensei&&S.team.sensei.id===id?S.team.sensei:null;if(!obj)return null;
      cid=(obj.canon&&CHAR[obj.id])?obj.id:null;
      return {kind:'s',id:id,key:cid?('c:'+cid):('s:'+id),cid:cid,obj:obj};
    }
    if(kind==='m'){
      obj=S.team&&Array.isArray(S.team.mates)?S.team.mates.filter(function(m){return m.id===id;})[0]:null;
      if(!obj)return null;
      cid=(obj.canon&&CHAR[obj.id])?obj.id:null;
      return {kind:'m',id:id,key:cid?('c:'+cid):('m:'+id),cid:cid,obj:obj};
    }
    return null;
  }

  function acGiftedFor(keyOrTarget){
    if(!S||!S.giftedEyes)return null;
    if(typeof keyOrTarget==='string'&&S.giftedEyes[keyOrTarget])return S.giftedEyes[keyOrTarget];
    var t=acResolveTarget(keyOrTarget);
    if(t&&S.giftedEyes[t.key])return S.giftedEyes[t.key];
    if(typeof keyOrTarget==='string'&&S.giftedEyes['c:'+keyOrTarget])return S.giftedEyes['c:'+keyOrTarget];
    return null;
  }

  function acEyeBonus(keyOrTarget){
    var g=acGiftedFor(keyOrTarget);
    if(!g)return {power:0,hp:0,chakra:0,techniques:[],slots:[]};
    return {
      power:g.powerBonus||0,
      hp:g.hpBonus||0,
      chakra:g.chakraBonus||0,
      techniques:Array.isArray(g.techniques)?g.techniques.slice():[],
      slots:Array.isArray(g.slots)?g.slots.slice():[]
    };
  }

  function acDetectNatures(cid,clan,obj,key){
    var out=[];
    function push(n){if(n&&out.indexOf(n)<0)out.push(n);}
    if(obj&&obj.nature){
      var nm=String(obj.nature).replace(/^w/,function(c){return c.toUpperCase();});
      push(nm);
    }
    if(cid&&CHAR[cid]){
      var c=CHAR[cid];
      (c.techs||[]).forEach(function(tid){
        var T=D.techs[tid];if(!T)return;
        var s=((T.el||'')+' '+(T.name||'')).toLowerCase();
        if(/\bfire\b|katon|amaterasu|flame/.test(s))push('Fire');
        if(/\bwater\b|suiton/.test(s))push('Water');
        if(/\bearth\b|doton|mud|stone/.test(s))push('Earth');
        if(/\bwind\b|futon|fūton|rasenshuriken|gale/.test(s))push('Wind');
        if(/\blightning\b|raiton|chidori|raikiri/.test(s))push('Lightning');
        if(/\byin\b|shadow|genjutsu/.test(s)&&out.length<3)push('Yin');
      });
    }
    if(clan&&AC_CLAN_NAT[clan]){
      AC_CLAN_NAT[clan].forEach(function(n){if(out.length<3)push(n);});
    }
    if(!out.length){
      var h=acHash(key);
      push(AC_NATURES[h%AC_NATURES.length]);
      if((h>>>3)%3===0)push(AC_NATURES[((h>>>5)+1)%AC_NATURES.length]);
    }
    return out.slice(0,3);
  }

  function acDetectNaturalEyes(cid,obj,clan){
    var list=[],seen={};
    function add(type,mkSet,isEMS){
      var meta=AC_EYE_META[type];if(!meta)return;
      if(seen[type])return;seen[type]=1;
      var setObj=mkSet&&typeof MKU_SETS!=='undefined'&&MKU_SETS[mkSet];
      var lbl=meta.label+(setObj&&(type==='mangekyo'||type==='ems')?' ('+setObj.name+')':'');
      list.push({type:type,kg:meta.kg,mkSet:mkSet||null,label:lbl,isMS:type==='mangekyo'||type==='ems',isEMS:!!isEMS,natural:true});
    }
    var kgs=[];
    if(cid&&CHAR[cid]&&Array.isArray(CHAR[cid].kg))kgs=kgs.concat(CHAR[cid].kg);
    if(obj&&Array.isArray(obj.kg))kgs=kgs.concat(obj.kg);
    var yr=curYear(),ag=cid&&CHAR[cid]?charAgeIn(CHAR[cid],yr):null;
    var hasNatEMS=cid==='char_madara_uchiha'?FordEyes?.madaraEMS():kgs.indexOf('kg_eternal_mangekyo_sharingan')>=0;
    var hasNatMS=kgs.indexOf('kg_mangekyo_sharingan')>=0||!!(obj&&obj.mk);
    if(cid&&typeof MKU_OWNER_SET!=='undefined'&&MKU_OWNER_SET[cid]&&(ag==null||ag>=17)){
      hasNatMS=true;
    }
    if(hasNatEMS)add('ems',acResolveSet(obj&&obj.mku,cid)||'madara',true);
    else if(hasNatMS)add('mangekyo',acResolveSet(obj&&obj.mku,cid)||'itachi',false);
    else if(kgs.indexOf('kg_sharingan')>=0)add('sharingan',null,false);
    if(kgs.indexOf('kg_rinnegan')>=0||kgs.indexOf('kg_rinne_sharingan')>=0)add('rinnegan',null,false);
    if(kgs.indexOf('kg_tenseigan')>=0)add('tenseigan',null,false);
    if(kgs.indexOf('kg_byakugan')>=0)add('byakugan',null,false);
    if(kgs.indexOf('kg_ketsuryugan')>=0)add('ketsuryugan',null,false);
    return list;
  }

  function acDetectBaseTechs(cid,clan,natures,tier,key){
    var out=[];
    function push(n){if(n&&out.indexOf(n)<0)out.push(n);}
    if(cid&&CHAR[cid]){
      (CHAR[cid].techs||[]).forEach(function(tid){
        if(D.techs[tid]&&D.techs[tid].name)push(D.techs[tid].name);
      });
    }
    if(out.length<3&&clan&&CLAN[clan]&&Array.isArray(CLAN[clan].nodes)){
      var maxRk=tier==='S'||tier==='A'?4:tier==='B'?3:tier==='C'?2:1;
      var rkMap={D:1,C:2,B:3,A:4,S:5};
      CLAN[clan].nodes.forEach(function(nd){
        if(out.length>=3)return;
        if(nd.type==='technique'&&nd.name&&(rkMap[nd.rank]||2)<=maxRk&&!/mangekyo|susanoo/i.test(nd.name)){
          push(nd.name);
        }
      });
    }
    if(out.length<3){
      natures.forEach(function(nat){
        var pool=AC_NAT_TECHS[nat];
        if(pool&&out.length<3)push(pool[acHash(key+nat)%pool.length]);
      });
    }
    if(out.length<2){
      var basics=['Body Flicker Technique','Shadow Clone Technique','Substitution Technique'];
      push(basics[acHash(key)%basics.length]);
    }
    return out.slice(0,4);
  }

  function acComputeProfile(input,idOpt){
    if(!S)return null;
    var t=acResolveTarget(input,idOpt);
    if(!t)return null;
    var yr=curYear(),kind=t.kind,id=t.id,key=t.key,cid=t.cid,o=t.obj;
    var c=cid?CHAR[cid]:null;
    var name=c?c.name:(o.name||'Shinobi');
    var clan=c?(c.clan||'clanless'):(o.clan||(kind==='f'||kind==='k'?S.clan:'clanless'));
    var clanName=clan&&clan!=='clanless'?cname(clan):'No clan';
    var age=c?charAgeIn(c,yr):(typeof o.age==='number'?o.age:(kind==='m'?Math.max(12,S.age):(kind==='s'?Math.max(22,S.age+12):18)));

    var alive=true;
    if(kind==='c'||c){
      alive=canonAlive(cid,yr)&&!(S.killed&&S.killed[cid])&&!(S.npc&&S.npc[cid]&&S.npc[cid].dead);
      if(kind==='f')alive=alive&&!!o.alive;
      if(kind==='p')alive=alive&&!!o.alive;
      if(kind==='m'||kind==='s')alive=alive&&!o.dead;
    }else if(kind==='f'||kind==='p'||kind==='k'){
      alive=!!o.alive&&(typeof o.age!=='number'||o.age>=0);
    }else if(kind==='m'||kind==='s'){
      alive=!o.dead;
    }

    // Tier, Level, Rank, Base Power
    var tier='C',rank='Chūnin',level=18,basePower=30,sta=42,res=42,bond=0,role='';
    if(c){
      tier=c.tier||'C';
      try{if(window.CA&&CA.tier)tier=CA.tier(c,yr)||tier;}catch(e){}
      var fPow=1;try{if(window.CA&&CA.power)fPow=clamp(+CA.power(cid,yr)||1,0.3,1);}catch(e){}
      level=Math.max(1,Math.round((TIER_LV[tier]||20)*fPow));
      rank=acTr(tier);
      try{
        if(window.CA&&CA.title){role=CA.title(c)||c.role||'';}else role=c.role||'';
        if(!(window.WS&&WS.active())){var kv=kageOf(c.village,yr);if(kv&&kv.c&&kv.c.id===c.id)rank='Kage';}
      }catch(e){role=c.role||'';}
      var _prk=typeof acPeerRank==='function'?acPeerRank(cid):null;if(_prk&&_prk!=='student'){rank=acRk(_prk);}else if(age<12){rank=acRk('student');}else if(age<15&&tier==='D'){rank=acRk('genin');}
      sta=Math.round((TIER_STAT[tier]||35)*fPow);res=sta;
      basePower=(window.TM&&typeof TM.pl==='function')?acBasePL({cid:cid}):Math.round((TM_TIER[tier]||35)*fPow);
      bond=(S.npc&&S.npc[cid]&&typeof S.npc[cid].rel==='number')?S.npc[cid].rel:0;
      if(kind==='f'&&typeof o.rel==='number')bond=Math.max(bond,o.rel);
      if(kind==='s')role=(role?role+' · ':'')+'Team Sensei';
      if(kind==='m')role=(role?role+' · ':'')+'Squad Teammate';
    }else if(kind==='s'){
      tier='A';rank=acRk('jonin');level=Math.max(36,Math.round((S.level||10)+18));sta=66;res=68;
      basePower=acBasePL({rank:'jonin'});
      bond=(S.team&&S.team.bonds&&typeof S.team.bonds[id]==='number')?S.team.bonds[id]:25;
      role='Team Sensei';
    }else if(kind==='m'){
      var mrk=S.rank==='kage'?'jonin':(S.rank==='student'?'genin':S.rank||'genin');
      tier=mrk==='jonin'||mrk==='anbu'?'A':mrk==='spjonin'?'B':mrk==='chunin'?'C':'D';
      rank=acRk(mrk,acRk('genin'));
      level=Math.max(4,Math.round((S.level||6)*0.92));sta=TIER_STAT[tier]||32;res=sta;
      basePower=acBasePL({rank:mrk});
      bond=(S.team&&S.team.bonds&&typeof S.team.bonds[id]==='number')?S.team.bonds[id]:(o.rel||20);
      role='Squad Teammate';
    }else if(kind==='p'){
      var pavg=o.stats?Math.round((o.stats.stamina+o.stats.chakra_reserve+o.stats.ninjutsu+o.stats.taijutsu)/4):40;
      tier=pavg>=75?'S':pavg>=60?'A':pavg>=48?'B':pavg>=32?'C':'D';
      rank=o.rank?acRk(o.rank,o.rank):acTr(tier);
      level=Math.max(10,Math.round(age*1.4));sta=(o.stats&&o.stats.stamina)||pavg;res=(o.stats&&o.stats.chakra_reserve)||pavg;
      basePower=acBasePL({tier:tier});
      bond=typeof o.rel==='number'?o.rel:50;
      role=(r154Role(o))+(o.pers?' · '+o.pers:'');
    }else if(kind==='k'){
      var kavg=o.stats?Math.round((o.stats.stamina+o.stats.chakra_reserve+o.stats.ninjutsu+o.stats.taijutsu)/4):30;
      var krk=o.rank||(age<12?'student':age<16?'genin':age<22?'chunin':'jonin');
      tier=age<12?'D':kavg>=65?'A':kavg>=48?'B':'C';
      rank=acRk(krk,acRk('student'));
      level=o.lv||(age<6?1:Math.max(1,1+Math.floor((age-5)*1.8)));
      sta=(o.stats&&o.stats.stamina)||kavg;res=(o.stats&&o.stats.chakra_reserve)||kavg;
      basePower=age<6?6:acBasePL({rank:krk==='student'?'genin':krk});
      if(age<12)basePower=Math.max(6,Math.round(basePower*0.5));
      bond=typeof o.rel==='number'?o.rel:50;
      role='Child · Heir';
    }else{ // family member (parent / sibling)
      var frk=o.rank||(age<12?'student':age<17?'genin':age<26?'chunin':'jonin');
      tier=frk==='kage'?'S':frk==='jonin'||frk==='anbu'?'A':frk==='spjonin'?'B':frk==='chunin'?'C':'D';
      rank=acRk(frk,acRk('chunin'));
      level=age<6?1:Math.max(o.lv||0,4,Math.min(72,Math.round((age-4)*1.35)));
      sta=TIER_STAT[tier]||35;res=sta;
      basePower=age<12?10:acBasePL({rank:frk==='student'?'genin':frk});
      bond=typeof o.rel==='number'?o.rel:45;
      role=o.role||'Family';
    }

    // rank and level of a named person come from the one record of their career (npcsim.js); strength keeps its own sums above
    var sim=(kind==='c'||kind==='m'||kind==='s'||(c&&kind!=='p'))&&window.NPCSIM&&!(window.WS&&WS.active())?NPCSIM.get(cid||id):null;
    var person=cid||id;
    if(sim){rank=sim.rankName;level=sim.lv;}
    else level=cid?level+Growth.read(person).levels:Math.min(44,level+Growth.read(person).levels);
    if(Growth.title && Growth.title(person))role=Growth.title(person);
    basePower=Growth.power(person,basePower);

    var baseHP=typeof hpFor==='function'?hpFor(level,sta):Math.round(120+level*24);
    var baseCh=typeof chFor==='function'?chFor(level,res):Math.round(80+level*16);

    var giftedRec=acGiftedFor(key);
    var giftedSlots=(giftedRec&&Array.isArray(giftedRec.slots))?giftedRec.slots.slice():[];
    var eyePowerBonus=giftedRec?(giftedRec.powerBonus||0):0;
    var eyeHPBonus=giftedRec?(giftedRec.hpBonus||0):0;
    var eyeChBonus=giftedRec?(giftedRec.chakraBonus||0):0;

    var natures=acDetectNatures(cid,clan,o,key);
    try{if(kind==='k'&&o&&typeof nzKid==='function'&&nzKid(o)&&natures.indexOf('Space-time')<0)natures.push('Space-time');}catch(e){}
    var baseTechs=acDetectBaseTechs(cid,clan,natures,tier,key);
    var giftedTechs=(giftedRec&&Array.isArray(giftedRec.techniques))?giftedRec.techniques.slice():[];
    var allTechs=baseTechs.slice();
    giftedTechs.forEach(function(tn){if(allTechs.indexOf(tn)<0)allTechs.push(tn);});

    var naturalEyes=acDetectNaturalEyes(cid,o,clan);
    var eyes=naturalEyes.concat(giftedSlots.map(function(sl){
      return {type:sl.type,kg:sl.kg,mkSet:sl.mkSet||null,side:sl.side||null,label:sl.label,isMS:sl.type==='mangekyo'||sl.type==='ems',isEMS:sl.type==='ems',gifted:true,donor:sl.donor||''};
    }));

    var hasEMS=eyes.some(function(e){return e.isEMS;});
    var hasMS=hasEMS||eyes.some(function(e){return e.isMS;});
    var msEye=eyes.filter(function(e){return e.isEMS;})[0]||eyes.filter(function(e){return e.isMS;})[0]||null;
    var msSet=msEye?(msEye.mkSet||'itachi'):null;
    var msIconHTML=hasMS?acSpinIcon(msSet,'ms-eye-hdr',hasEMS,msEye.label):'';

    return {
      key:key,
      kind:kind,
      id:id,
      cid:cid,
      name:name,
      role:role,
      clan:clan,
      clanName:clanName,
      age:age,
      alive:alive,
      bond:clamp(Math.round(bond),0,100),
      level:level,
      tier:tier,
      rank:rank,
      basePower:basePower,
      eyePowerBonus:eyePowerBonus,
      power:basePower+eyePowerBonus,
      baseHP:baseHP,
      hp:baseHP+eyeHPBonus,
      baseChakra:baseCh,
      chakra:baseCh+eyeChBonus,
      natures:natures,
      baseTechniques:baseTechs,
      giftedTechniques:giftedTechs,
      techniques:allTechs,
      naturalEyes:naturalEyes,
      giftedEyes:giftedSlots,
      eyes:eyes,
      hasMS:hasMS,
      hasEMS:hasEMS,
      msSet:msSet,
      msIconHTML:msIconHTML,
      canGiftEye:!!(S&&S.alive&&alive&&acJar().length>0)
    };
  }

  /* Base PL calculation without recursion when tmPL is wrapped */
  var _origTmPL=typeof tmPL==='function'?tmPL:null;
  function acBasePL(x){
    if(_origTmPL)return _origTmPL(x);
    if(x&&x.tier&&typeof TM_TIER!=='undefined')return TM_TIER[x.tier]||35;
    if(x&&x.rank&&typeof TM_RANK!=='undefined')return TM_RANK[x.rank]||25;
    return 25;
  }

  /* Recompute summary fields on a S.giftedEyes[key] record */
  function acSummarizeGifted(rec){
    var slots=rec.slots||[];
    var pwr=0,hp=0,ch=0,techs=[],hasMSCount=0,top=slots[0]||null;
    slots.forEach(function(sl,idx){
      var mult=idx===0?1:0.5;
      pwr+=Math.round((sl.powerBonus||0)*mult);
      hp+=Math.round((sl.hpBonus||0)*mult);
      ch+=Math.round((sl.chakraBonus||0)*mult);
      if(sl.type==='mangekyo'||sl.type==='ems')hasMSCount++;
      (sl.techniques||[]).forEach(function(tn){if(techs.indexOf(tn)<0)techs.push(tn);});
      if(!top||(sl.powerBonus||0)>(top.powerBonus||0))top=sl;
    });
    if(hasMSCount>=2&&techs.indexOf('Susanoo')<0&&techs.indexOf('Perfect Susanoo')<0){
      techs.push('Susanoo');
      pwr+=12;hp+=80;ch+=120;
    }
    rec.type=top?top.type:'sharingan';
    rec.kg=top?top.kg:'kg_sharingan';
    rec.mkSet=top?top.mkSet:null;
    rec.label=slots.map(function(s){return s.label;}).join(' + ');
    rec.side=top?top.side:'L';
    rec.powerBonus=pwr;
    rec.hpBonus=hp;
    rec.chakraBonus=ch;
    rec.techniques=techs;
    return rec;
  }

  function acNarrative(prof,eyeInfo,isEMSUpgrade){
    var relWord=prof.kind==='m'?'teammate':prof.kind==='s'?'sensei':prof.kind==='p'?'spouse':prof.kind==='k'?'heir':prof.kind==='f'?(prof.role||'kin').toLowerCase():'comrade';
    if(isEMSUpgrade){
      return '♾️ You entrusted '+eyeInfo.donor+'’s '+eyeInfo.label+' to your '+relWord+' '+prof.name+'. The light never faded — their eyes fused into an Eternal Mangekyō Sharingan, binding your destinies together! (+'+eyeInfo.powerBonus+'⚡)';
    }
    if(eyeInfo.type==='mangekyo'||eyeInfo.type==='ems'){
      return '👁️ Like Obito gifting Kakashi on the battlefield, you transplanted '+eyeInfo.donor+'’s '+eyeInfo.label+' into your '+relWord+' '+prof.name+'. Crimson patterns spun to life as '+prof.name+' swore to watch over your back with your gift! (+'+eyeInfo.powerBonus+'⚡)';
    }
    if(eyeInfo.type==='rinnegan'||eyeInfo.type==='tenseigan'){
      return '👁️ You transplanted '+eyeInfo.donor+'’s '+eyeInfo.label+' into your '+relWord+' '+prof.name+'. A transcendent aura rippled outward as '+prof.name+'’s chakra surged to new heights! (+'+eyeInfo.powerBonus+'⚡)';
    }
    return '👁️ You transplanted '+eyeInfo.donor+'’s '+eyeInfo.label+' into your '+relWord+' '+prof.name+'. Their vision sharpened instantly — a permanent gift carried into every battle beside you! (+'+eyeInfo.powerBonus+'⚡)';
  }

  function acBoostBond(t,delta){
    if(!t||!delta)return;
    if(t.cid){
      var n=npc(t.cid);
      n.rel=clamp((n.rel||0)+delta,-100,100);
      n.met=1;
      if(typeof socSet==='function')socSet(n,'happy');
    }
    if(t.kind==='f'&&t.obj){t.obj.rel=clamp((t.obj.rel||0)+delta,-100,100);}
    else if(t.kind==='p'&&t.obj){t.obj.rel=clamp((t.obj.rel||0)+delta,-100,100);}
    else if(t.kind==='k'&&t.obj){t.obj.rel=clamp((t.obj.rel||0)+delta,-100,100);}
    else if((t.kind==='m'||t.kind==='s')&&S.team){
      S.team.bonds=S.team.bonds||{};
      if(!t.cid)S.team.bonds[t.id]=clamp((S.team.bonds[t.id]||0)+delta,0,100);
      if(t.obj&&typeof t.obj.rel==='number')t.obj.rel=clamp(t.obj.rel+delta,0,100);
    }
  }

  function acGiftEye(kind,id,jarIdx){
    if(!S||!S.alive)return {ok:false,reason:'dead_player'};
    var t=acResolveTarget(kind,id);
    if(!t)return {ok:false,reason:'invalid_target'};
    var profBefore=acComputeProfile(t);
    if(!profBefore||!profBefore.alive)return {ok:false,reason:'dead_target'};
    var jar=acJar();
    if(jarIdx<0||jarIdx>=jar.length)return {ok:false,reason:'invalid_jar_index'};

    var rawJar=jar[jarIdx];
    var info=acClassifyJarEye(rawJar);
    if(!info)return {ok:false,reason:'invalid_eye'};

    // Remove the exact eye from S.ey.jar
    jar.splice(jarIdx,1);

    var store=acStore();
    var rec=store[t.key]||{slots:[]};
    if(!Array.isArray(rec.slots))rec.slots=[];

    // Check if gifting MS to an ally who already has natural or gifted MS -> upgrades to EMS!
    var isEMSUpgrade=false;
    if(info.type==='mangekyo'&&profBefore.hasMS&&!profBefore.hasEMS){
      isEMSUpgrade=true;
      var emsMeta=AC_EYE_META.ems;
      var emsSet=info.mkSet||profBefore.msSet||'itachi';
      var setObj=typeof MKU_SETS!=='undefined'&&MKU_SETS[emsSet];
      var emsTechs=emsMeta.techs.slice();
      if(setObj&&typeof MKU_AB!=='undefined'){
        emsTechs=[];
        if(MKU_AB[setObj.L])emsTechs.push(MKU_AB[setObj.L].n);
        if(MKU_AB[setObj.R]&&emsTechs.indexOf(MKU_AB[setObj.R].n)<0)emsTechs.push(MKU_AB[setObj.R].n);
        emsTechs.push('Perfect Susanoo');
      }
      info={
        type:'ems',kg:'kg_eternal_mangekyo_sharingan',mkSet:emsSet,side:'L',donor:info.donor,
        label:'Eternal Mangekyō Sharingan'+(setObj?' ('+setObj.name+')':''),icon:'♾️',
        isMS:true,isEMS:true,powerBonus:emsMeta.power,hpBonus:emsMeta.hp,chakraBonus:emsMeta.ch,
        bondBonus:emsMeta.bond,techniques:emsTechs
      };
    }

    var slotSide=info.side||(rec.slots.length===0?'L':'R');
    var slotEntry={
      id:'ge_'+Date.now().toString(36)+'_'+Math.floor(Math.random()*1e4),
      type:info.type,
      kg:info.kg,
      mkSet:info.mkSet,
      side:slotSide,
      label:info.label,
      donor:info.donor,
      powerBonus:info.powerBonus,
      hpBonus:info.hpBonus,
      chakraBonus:info.chakraBonus,
      techniques:info.techniques.slice(),
      giftedYear:curYear(),
      fromName:S.name
    };

    if(isEMSUpgrade){
      // Replace existing MS slot if present, else push
      var msIdx=-1;
      for(var i=0;i<rec.slots.length;i++){if(rec.slots[i].type==='mangekyo'){msIdx=i;break;}}
      if(msIdx>=0)rec.slots[msIdx]=slotEntry;
      else if(rec.slots.length<2)rec.slots.push(slotEntry);
      else rec.slots[0]=slotEntry;
    }else if(rec.slots.length<2){
      rec.slots.push(slotEntry);
    }else{
      // Replace the weaker slot
      var weakIdx=(rec.slots[0].powerBonus||0)<=(rec.slots[1].powerBonus||0)?0:1;
      slotEntry.side=rec.slots[weakIdx].side||(weakIdx===0?'L':'R');
      rec.slots[weakIdx]=slotEntry;
    }

    rec.giftedYear=curYear();
    rec.fromName=S.name;
    acSummarizeGifted(rec);
    store[t.key]=rec;

    // Sync lightweight marker on NPC record for easy inspection
    try{
      if(t.obj&&typeof t.obj==='object'&&t.kind!=='c')t.obj.giftedEye={type:rec.type,kg:rec.kg,mkSet:rec.mkSet,label:rec.label,powerBonus:rec.powerBonus};
      if(t.cid){var nr=npc(t.cid);nr.giftedEye={type:rec.type,kg:rec.kg,mkSet:rec.mkSet,label:rec.label,powerBonus:rec.powerBonus};}
    }catch(e){}

    acBoostBond(t,info.bondBonus||15);
    var msg=acNarrative(profBefore,info,isEMSUpgrade);
    log(msg,'kg');
    if(typeof tlAdd==='function')tlAdd('👁️ Gifted '+info.label+' to '+profBefore.name+'.','kg');
    save();
    if(!HEADLESS)render();

    var profAfter=acComputeProfile(t);
    return {ok:true,key:t.key,eye:slotEntry,record:rec,profile:profAfter,narrative:msg,emsUpgrade:isEMSUpgrade};
  }

  /* ---------- UI: Rich Character Card HTML ---------- */
  function acCardHTML(prof,opts){
    opts=opts||{};
    if(!prof)return '';
    var eyeRows='';
    if(prof.eyes.length){
      eyeRows=prof.eyes.map(function(e){
        var ico=e.isMS?acSpinIcon(e.mkSet,'ms-eye-mini',e.isEMS,e.label):'<span class="ac-eye-em">'+(AC_EYE_META[e.type]?AC_EYE_META[e.type].icon:'👁️')+'</span>';
        var tag=e.gifted?'<span class="chip ok">transplanted</span>':'<span class="chip">natural</span>';
        return '<div class="ac-eye-row">'+ico+'<div class="ac-eye-txt"><b>'+esc(e.label)+'</b>'+(e.donor?' <span class="muted">· from '+esc(e.donor)+'</span>':'')+' '+tag+'</div></div>';
      }).join('');
    }else{
      eyeRows='<div class="muted" style="font-size:12px">No dōjutsu awakened or transplanted</div>';
    }

    var natHTML=prof.natures.map(function(n){return '<span class="chip ac-nat">'+esc(n)+'</span>';}).join('');
    var techHTML=prof.techniques.map(function(tn){
      var isGifted=prof.giftedTechniques.indexOf(tn)>=0;
      return '<span class="chip '+(isGifted?'ok ac-tech-eye':'ac-tech')+'">'+(isGifted?'👁️ ':'')+esc(tn)+'</span>';
    }).join('');

    var jarCount=acJar().length;
    var giftBtn='';
    if(!opts.hideGiftBtn){
      if(prof.canGiftEye){
        giftBtn='<button class="btn pri ac-gift-btn" data-ac-gift="'+esc(prof.kind)+'|'+esc(prof.id)+'">👁️ Gift / Transplant Eye ('+jarCount+' in jar)</button>';
      }else if(prof.alive&&S&&S.alive&&jarCount===0&&opts.showEmptyHint){
        giftBtn='<div class="muted" style="font-size:12px;margin-top:6px">🫙 Seal an eye in a jar to transplant it to '+esc(prof.name)+'.</div>';
      }
    }

    var hdrIcon=prof.hasMS?'<div class="ac-hdr-ico">'+acSpinIcon(prof.msSet,'ms-eye-hdr',prof.hasEMS,prof.name+' Mangekyō')+'</div>':'';
    var banner=opts.banner?'<div class="ac-banner">'+esc(opts.banner)+'</div>':'';

    var portHTML=(typeof window._portraitHTML==='function')?window._portraitHTML(prof,{size:'lg',dead:!prof.alive}):'';
    return '<div class="ac-card">'+banner+
      '<div class="ac-head">'+portHTML+hdrIcon+'<div class="ac-head-info">'+
        '<div class="ac-name">'+esc(prof.name)+' <span class="chip">'+esc(prof.rank)+'</span> <span class="chip">Lv.'+prof.level+'</span></div>'+
        '<div class="muted" style="font-size:12px">'+esc(prof.role||prof.rank)+' · '+esc(prof.clanName)+' · '+(prof.alive?'age '+prof.age:'deceased')+'</div>'+
      '</div></div>'+
      FamilyLife.profile(prof.cid||prof.id)+
      (prof.alive?'<div class="muted" style="font-size:12px;margin:6px 0">'+Growth.summary(prof.cid||prof.id)+Growth.details(prof.cid||prof.id)+'</div>':'')+
      '<div class="ac-stats">'+
        '<div class="ac-stat"><span class="ac-slbl">Power</span><b class="ac-sval">⚡ '+prof.power+(prof.eyePowerBonus?' <small class="ac-bonus">+'+prof.eyePowerBonus+'</small>':'')+'</b></div>'+
        '<div class="ac-stat"><span class="ac-slbl">HP</span><b class="ac-sval">❤️ '+fmt(prof.hp)+'</b></div>'+
        '<div class="ac-stat"><span class="ac-slbl">Chakra</span><b class="ac-sval">💠 '+fmt(prof.chakra)+'</b></div>'+
        '<div class="ac-stat"><span class="ac-slbl">Bond</span><b class="ac-sval">🤝 '+prof.bond+'</b></div>'+
      '</div>'+
      (window.NPCSIM&&!(window.WS&&WS.active())?NPCSIM.cardHTML(prof.cid||prof.id):'')+
      '<div class="ac-sec"><div class="ac-lbl">Chakra Natures</div><div class="ac-chips">'+natHTML+'</div></div>'+
      '<div class="ac-sec"><div class="ac-lbl">Key Techniques</div><div class="ac-chips">'+techHTML+'</div></div>'+
      '<div class="ac-sec"><div class="ac-lbl">Eyes / Dōjutsu</div>'+eyeRows+'</div>'+
      giftBtn+
    '</div>';
  }

  function acOpenCard(kind,id,opts){
    opts=opts||{};
    var prof=acComputeProfile(kind,id);
    if(!prof)return;
    var html=acCardHTML(prof,{banner:opts.banner,showEmptyHint:true});
    modalOn=false;$('modal').classList.remove('on');modalQ=[];
    queueModal({
      title:'🪪 '+prof.name,
      html:html,
      choices:[{text:'Close'}],
      bind:function(){
        var gb=$('mbox').querySelector('[data-ac-gift]');
        if(gb)gb.onclick=function(){acOpenGiftPicker(kind,id);};
      }
    });
  }

  function acOpenGiftPicker(kind,id){
    var prof=acComputeProfile(kind,id);
    if(!prof||!prof.alive){toast('Only living allies can receive an eye transplant.');return;}
    var jar=acJar();
    if(!jar.length){toast('No eyes in your jars.');return;}

    var rows=jar.map(function(j,i){
      var info=acClassifyJarEye(j);
      if(!info)return '';
      var ico=info.isMS?acSpinIcon(info.mkSet,'ms-eye-hdr',info.isEMS,info.label):'<div class="ac-pick-em">'+info.icon+'</div>';
      var emsHint=(info.type==='mangekyo'&&prof.hasMS&&!prof.hasEMS)?'<div class="ac-ems-hint">♾️ Awakens Eternal Mangekyō Sharingan!</div>':'';
      var pwrPreview=(info.type==='mangekyo'&&prof.hasMS&&!prof.hasEMS)?AC_EYE_META.ems.power:info.powerBonus;
      var hpPreview=(info.type==='mangekyo'&&prof.hasMS&&!prof.hasEMS)?AC_EYE_META.ems.hp:info.hpBonus;
      var chPreview=(info.type==='mangekyo'&&prof.hasMS&&!prof.hasEMS)?AC_EYE_META.ems.ch:info.chakraBonus;
      return '<button class="ac-pick-item" data-ac-idx="'+i+'">'+
        ico+
        '<div class="ac-pick-body">'+
          '<div class="ac-pick-title">'+esc(info.label)+'</div>'+
          '<div class="muted" style="font-size:12px">From '+esc(info.donor)+' (stored Year '+info.storedYear+')</div>'+
          '<div class="ac-pick-stats">+'+pwrPreview+'⚡ Power · +'+hpPreview+' HP · +'+chPreview+' Chakra</div>'+
          '<div class="muted" style="font-size:11px">Grants: '+esc(info.techniques.join(', '))+'</div>'+
          emsHint+
        '</div>'+
      '</button>';
    }).join('');

    var html='<div class="muted" style="margin-bottom:8px">Choose a jarred eye to transplant into <b>'+esc(prof.name)+'</b>. This permanently upgrades their stats, techniques, and combat power, and deepens your bond.</div><div class="ac-pick-list">'+rows+'</div>';

    modalOn=false;$('modal').classList.remove('on');modalQ=[];
    queueModal({
      title:'👁️ Transplant Eye → '+prof.name,
      html:html,
      choices:[{text:'Cancel',fn:function(){acOpenCard(kind,id);}}],
      bind:function(){
        Array.prototype.forEach.call($('mbox').querySelectorAll('[data-ac-idx]'),function(btn){
          btn.onclick=function(){
            var idx=+btn.getAttribute('data-ac-idx');
            var res=acGiftEye(kind,id,idx);
            if(res&&res.ok){
              acOpenCard(kind,id,{banner:'👁️ Transplant complete! '+prof.name+' gained '+res.eye.label+' (+'+res.eye.powerBonus+'⚡).'});
            }
          };
        });
      }
    });
  }

  /* ---------- Hooks into existing UI & combat ---------- */

  // 1. Wrap socMenu so tapping Interact on any canon shinobi or family member shows the Rich Character Card + Gift Eye button right inside the modal!
  if(typeof socMenu==='function'&&!socMenu._ac){
    var _origSocMenu=socMenu;
    socMenu=function(kind,id){
      _origSocMenu.apply(this,arguments);
      try{
        var prof=acComputeProfile(kind,id);
        if(!prof||HEADLESS)return;
        var card=acCardHTML(prof,{showEmptyHint:false});
        var box=$('mbox');
        if(!box)return;
        var sh=box.querySelector('.soc-h');
        if(sh){
          sh.insertAdjacentHTML('afterend',card);
          var gb=box.querySelector('[data-ac-gift]');
          if(gb)gb.onclick=function(){acOpenGiftPicker(kind,id);};
        }
      }catch(e){if(window.SL_DEBUG)throw e;}
    };
    socMenu._ac=1;
  }

  // 2. Wrap peopleTab to add Squad/Team cards, View Card / Gift Eye chips on Partner, Children, Family, and Met Shinobi, plus mini spinning MS badges!
  if(typeof peopleTab==='function'&&!peopleTab._ac){
    var _origPeopleTab=peopleTab;
    peopleTab=function(){
      var h=_origPeopleTab.apply(this,arguments);
      try{
        if(!S)return h;
        var hasJar=S.alive&&acJar().length>0;

        // Add compact Squad / Team section right under People heading if S.team exists
        if(S.team&&(S.team.sensei||(S.team.mates&&S.team.mates.length))){
          var sq='<h3>🥷 Your Squad</h3>';
          var members=[];
          if(S.team.sensei)members.push({kind:'s',id:S.team.sensei.id});
          (S.team.mates||[]).forEach(function(m){members.push({kind:'m',id:m.id});});
          members.forEach(function(mb){
            var pr=acComputeProfile(mb.kind,mb.id);if(!pr)return;
            var ico=pr.hasMS?acSpinIcon(pr.msSet,'ms-eye-mini',pr.hasEMS,pr.name+' Mangekyō')+' ':'';
            var eyeTag=pr.giftedEyes.length?' <span class="chip ok">👁️ '+esc(pr.giftedEyes[0].label)+'</span>':'';
            var _sqP=(typeof window._portraitHTML==='function')?window._portraitHTML(pr,{dead:!pr.alive}):'';
            sq+='<div class="card pcard">'+_sqP+'<div class="grow">'+ico+'<b>'+esc(pr.name)+'</b> <span class="chip">'+esc(pr.rank)+'</span> <span class="chip pl">⚡ '+pr.power+'</span>'+eyeTag+
              '<div class="muted">'+esc(pr.role)+' · Lv.'+pr.level+' · HP '+fmt(pr.hp)+' · Bond '+pr.bond+'</div>'+
              '<div class="ac-row-acts"><button class="chip actchip" data-ac-card="'+esc(mb.kind)+'|'+esc(mb.id)+'">🪪 Card</button>'+
              (hasJar&&pr.alive?'<button class="chip actchip ok" data-ac-gift="'+esc(mb.kind)+'|'+esc(mb.id)+'">👁️ Gift Eye</button>':'')+
              '</div></div></div>';
          });
          h=h.replace('<h3>Family</h3>',sq+'<h3>Family</h3>');
        }

        // Update non-canon family ⚡ chip if gifted eye boosted their power
        h=h.replace(/<span class="chip pl">⚡ \d+<\/span> (<button class="chip actchip" data-a="soc" data-g="f\|([^"]+)">)/g,function(m,btn,fid){
          var fp=acComputeProfile('f',fid);return fp?'<span class="chip pl">⚡ '+fp.power+'</span> '+btn:m;
        });
        // Inject Card + Eye badge + Gift Eye chip next to Interact buttons on canon shinobi & family
        h=h.replace(/(<button class="chip actchip" data-a="soc" data-g="(c|f)\|([^"]+)">💬 Interact<\/button>)/g,function(m,btn,k,id){
          var pr=acComputeProfile(k,id);if(!pr)return m;
          var extra='';
          if(pr.giftedEyes.length){
            var g0=pr.giftedEyes[0];
            var ico=g0.type==='mangekyo'||g0.type==='ems'?acSpinIcon(g0.mkSet,'ms-eye-mini',g0.type==='ems',g0.label)+' ':'👁️ ';
            extra+='<span class="chip ok ac-inline-eye">'+ico+esc(g0.label)+'</span> ';
          }
          extra+=btn+' <button class="chip actchip" data-ac-card="'+k+'|'+esc(id)+'">🪪 Card</button>';
          if(hasJar&&pr.alive)extra+=' <button class="chip actchip ok" data-ac-gift="'+k+'|'+esc(id)+'">👁️ Gift Eye</button>';
          return extra;
        });

        // Partner Card + Gift Eye button
        if(S.partner){
          var pp=acComputeProfile('p',S.partner.id||'partner');
          if(pp){
            var pBtns='<div class="ac-row-acts">';
            if(pp.giftedEyes.length){
              var pg=pp.giftedEyes[0];
              pBtns+='<span class="chip ok ac-inline-eye">'+(pg.type==='mangekyo'||pg.type==='ems'?acSpinIcon(pg.mkSet,'ms-eye-mini',pg.type==='ems',pg.label)+' ':'👁️ ')+esc(pg.label)+'</span>';
            }
            pBtns+='<span class="chip pl">⚡ '+pp.power+'</span><button class="chip actchip" data-ac-card="p|'+esc(pp.id)+'">🪪 Card</button>';
            if(hasJar&&pp.alive)pBtns+='<button class="chip actchip ok" data-ac-gift="p|'+esc(pp.id)+'">👁️ Gift Eye</button>';
            pBtns+='</div>';
            h=h.replace(/(<h3>💍 Partner<\/h3><div class="card pcard">[\s\S]*?)(<\/div><\/div>)/,'$1'+pBtns+'$2');
          }
        }

        // Children / Heirs Card + Gift Eye button
        h=h.replace(/(<button class="chip actchip" style="margin-top:6px" data-a="kidtime" data-g="([^"]+)">spend time \(1⚡\)<\/button>)/g,function(m,btn,kidId){
          var kp=acComputeProfile('k',kidId);if(!kp)return m;
          var extra=btn+' <span class="chip pl">⚡ '+kp.power+'</span> <button class="chip actchip" data-ac-card="k|'+esc(kidId)+'">🪪 Card</button>';
          if(kp.giftedEyes.length){
            var kg0=kp.giftedEyes[0];
            extra+=' <span class="chip ok ac-inline-eye">'+(kg0.type==='mangekyo'||kg0.type==='ems'?acSpinIcon(kg0.mkSet,'ms-eye-mini',kg0.type==='ems',kg0.label)+' ':'👁️ ')+esc(kg0.label)+'</span>';
          }
          if(hasJar&&kp.alive)extra+=' <button class="chip actchip ok" data-ac-gift="k|'+esc(kidId)+'">👁️ Gift Eye</button>';
          return extra;
        });
      }catch(e){if(window.SL_DEBUG)throw e;}
      return h;
    };
    peopleTab._ac=1;
  }

  // 3. Wrap tbCard (Team bonds on Life tab) to add View Card & Gift Eye buttons for sensei and teammates
  if(typeof tbCard==='function'&&!tbCard._ac){
    var _origTbCard=tbCard;
    tbCard=function(){
      var h=_origTbCard.apply(this,arguments);
      try{
        if(!h||!S||!S.team)return h;
        var hasJar=S.alive&&acJar().length>0;
        h=h.replace(/(data-tb="(?:train|talk)" data-id="([sm]):([^"]+)"[^>]*>[^<]+<\/button>)/g,function(m,btn,k,id){
          var pr=acComputeProfile(k,id);if(!pr)return m;
          var extra=btn+'<button class="btn" style="min-height:44px;min-width:44px;padding:6px 10px;margin:3px 3px 0 0;font-size:13px" data-ac-card="'+k+'|'+esc(id)+'">🪪 Card (⚡'+pr.power+')</button>';
          if(hasJar&&pr.alive)extra+='<button class="btn" style="min-height:44px;min-width:44px;padding:6px 10px;margin:3px 3px 0 0;font-size:13px" data-ac-gift="'+k+'|'+esc(id)+'">👁️ Gift Eye</button>';
          return extra;
        });
      }catch(e){if(window.SL_DEBUG)throw e;}
      return h;
    };
    tbCard._ac=1;
    if(window.TeamBond)window.TeamBond.card=tbCard;
  }

  // Delegated click handler for data-ac-card and data-ac-gift buttons anywhere in DOM
  if(typeof document!=='undefined'&&document.addEventListener){
    document.addEventListener('click',function(e){
      var t=e.target&&e.target.closest?e.target.closest('[data-ac-card],[data-ac-gift]'):null;
      if(!t||!S)return;
      var cAttr=t.getAttribute('data-ac-card');
      if(cAttr){var p=cAttr.split('|');acOpenCard(p[0],p[1]);return;}
      var gAttr=t.getAttribute('data-ac-gift');
      if(gAttr){var q=gAttr.split('|');acOpenGiftPicker(q[0],q[1]);return;}
    });
  }

  // 4. Real Combat Power Bonuses: wrap tmPL, tmOurTeam, charFight, stEnemy
  if(typeof tmPL==='function'&&!tmPL._ac){
    var _tmPLWrap=function(x){
      var base=_origTmPL(x);
      if(x&&!x.pl&&(x.cid||x.mateId))base=Growth.power(x.cid||x.mateId,base);
      try{
        if(!S||!S.giftedEyes||!x)return base;
        var bonus=0;
        if(x.allyKey){bonus=acEyeBonus(x.allyKey).power;}
        else if(x.cid){bonus=acEyeBonus('c:'+x.cid).power;}
        else if(x.mateId){bonus=acEyeBonus('m:'+x.mateId).power;}
        return base+bonus;
      }catch(e){return base;}
    };
    _tmPLWrap._ac=1;
    tmPL=_tmPLWrap;
    if(window.TM)window.TM.pl=tmPL;
  }

  if(typeof tmOurTeam==='function'&&!tmOurTeam._ac){
    var _origOurTeam=tmOurTeam;
    tmOurTeam=function(v,size){
      var L=_origOurTeam.apply(this,arguments);
      try{
        if(!S||!S.giftedEyes)return L;
        L.forEach(function(o){
          if(!o)return;
          if(o.cid){
            var b=acEyeBonus('c:'+o.cid).power;
            if(b>0&&!o._acApplied){o.pl=(o.pl||tmPL(o))+0;o._acApplied=1;} // tmPL already includes bonus for cid
          }else if(o.mate&&S.team&&Array.isArray(S.team.mates)){
            var m=S.team.mates.filter(function(x){return x.name===o.n;})[0];
            if(m){
              var key=m.canon?'c:'+m.id:'m:'+m.id;
              var b2=acEyeBonus(key).power;
              if(b2>0&&!o._acApplied){o.allyKey=key;o.pl=(o.pl||25)+b2;o._acApplied=1;}
            }
          }
        });
      }catch(e){}
      return L;
    };
    tmOurTeam._ac=1;
    if(window.TM)window.TM.our=tmOurTeam;
  }

  function acApplyEyeToEnemy(en,cid){
    if(!en||!cid||!S||!S.giftedEyes)return en;
    var g=acGiftedFor('c:'+cid);
    if(!g||!g.powerBonus)return en;
    var lvBoost=Math.max(2,Math.round(g.powerBonus/5));
    var statBoost=Math.max(3,Math.round(g.powerBonus/4));
    en.lv=(en.lv||15)+lvBoost;
    en.base=Math.min(100,(en.base||40)+statBoost);
    en.kg=Array.isArray(en.kg)?en.kg.slice():[];
    (g.slots||[]).forEach(function(sl){
      if(sl.kg&&en.kg.indexOf(sl.kg)<0)en.kg.push(sl.kg);
      if((sl.type==='mangekyo'||sl.type==='ems')&&en.kg.indexOf('kg_sharingan')<0)en.kg.push('kg_sharingan');
      if((sl.type==='mangekyo'||sl.type==='ems')&&!en.mku&&sl.mkSet&&typeof MKU_SETS!=='undefined'&&MKU_SETS[sl.mkSet]){
        var st=MKU_SETS[sl.mkSet];
        en.mku={set:sl.mkSet,L:st.L,R:st.R};
      }
    });
    en.giftedEyeBonus=g.powerBonus;
    return en;
  }

  if(typeof stEnemy==='function'&&!stEnemy._ac){
    var _origStEnemy=stEnemy;
    stEnemy=function(name,cid,tier,lvAdj){
      var en=_origStEnemy.apply(this,arguments);
      try{acApplyEyeToEnemy(en,cid);}catch(e){}
      return en;
    };
    stEnemy._ac=1;
  }

  if(typeof charFight==='function'&&!charFight._ac){
    var _origCharFight=charFight;
    charFight=function(c,n){
      if(!c||!S||!S.giftedEyes||!acGiftedFor('c:'+c.id))return _origCharFight.apply(this,arguments);
      var lv=Math.max(1,TIER_LV[c.tier||'C']),tech=(c.techs||[]).filter(function(t){return D.techs[t];});
      var en=acApplyEyeToEnemy({name:c.name,lv:lv,base:TIER_STAT[c.tier||'C'],techs:tech,kg:(c.kg||[]).slice(),mku:MKU.canon(c.id),cid:c.id},c.id);
      var h=c.hooks||{};
      fight({kind:'duel',rank:c.tier||'C',title:'Spar with '+c.name,enemy:en,spar:true,
        onEnd:function(res){
          if(res==='win'){n.rel=clamp(n.rel+(n.st==='rival'?5:-4),-100,100);S.rep+=2;}
          else if(res==='lose'){n.rel=clamp(n.rel+(n.st==='rival'?2:-2),-100,100);}
          else n.rel=clamp(n.rel-1,-100,100);
          queueModal({title:c.name,text:'“'+(res==='win'?dlgLine(n,'warn',h.warning):dlgLine(n,'praise',h.praise))+'”',choices:[{text:'OK'}]});
        }});
    };
    charFight._ac=1;
  }

  // Export clean shared API for UI + Tum's Part 2 (Team Missions & Clutch 1vRemaining Team Battles)
  window.getAllyProfile=acComputeProfile;
  window.NPC_CARD={
    profile:acComputeProfile,
    open:acOpenCard,
    giftPicker:acOpenGiftPicker,
    giftEye:acGiftEye,
    giftedFor:acGiftedFor,
    eyeBonus:acEyeBonus,
    classifyJarEye:acClassifyJarEye,
    cardHTML:acCardHTML,
    canGift:function(kind,id){var p=acComputeProfile(kind,id);return !!(p&&p.canGiftEye);},
    keyOf:function(input,idOpt){var t=acResolveTarget(input,idOpt);return t?t.key:null;},
    applyToEnemy:acApplyEyeToEnemy,
    EYE_META:AC_EYE_META
  };
})();

/* v0.5.140 (Tiku): eyes you gifted to a child stay in that child when you Continue as them. They add on top of the child's own
   bloodline, clan trees and space-time affinity (teach.js nzKid), never replace them. */
if(typeof continueAs==='function'){var _acCont=continueAs;continueAs=function(kidId,clanId){
  var rec=S&&S.giftedEyes&&S.giftedEyes['k:'+kidId],k=S&&(S.kids||[]).filter(function(x){return x.id===kidId;})[0];
  var slots=rec&&Array.isArray(rec.slots)?JSON.parse(JSON.stringify(rec.slots)):[];
  var r=_acCont.apply(this,arguments);
  try{if(r&&slots.length&&S&&k&&S.name===k.name&&typeof eyTransplant==='function'){var keep=window.EY_DIRECT;window.EY_DIRECT=true;var got=[];
    try{slots.forEach(function(sl){var t=sl.type,n=sl.donor||sl.fromName||'a donor';
      if(t==='mangekyo'||t==='ems'){var d={n:n,lv:60,kgs:['kg_sharingan','kg_mangekyo_sharingan'],mkSet:sl.mkSet||null,cid:null};
        if(t==='ems'&&!hasKG('kg_mangekyo_sharingan')){eyTransplant('kg_sharingan',n,d,false,null);d=JSON.parse(JSON.stringify(d));}
        if(t==='ems'||!hasKG('kg_mangekyo_sharingan')||!hasKG('kg_eternal_mangekyo_sharingan')){if(eyTransplant('kg_sharingan',n,d,false,null))got.push(sl.label);}}
      else if(sl.kg&&D.kgs[sl.kg]&&!hasKG(sl.kg)){if(eyTransplant(sl.kg,n,{n:n,lv:40,kgs:[sl.kg],cid:null},false,null))got.push(sl.label);}});}
    finally{window.EY_DIRECT=keep;}
    if(got.length){log('👁️ You still carry the eyes your parent gave you: '+got.join(' + ')+'. They add to your own bloodline.','kg');try{save();}catch(e){}}}}catch(e){if(window.SL_DEBUG)throw e;}
  return r;};try{famAPI.continueAs=continueAs;}catch(e){}}
