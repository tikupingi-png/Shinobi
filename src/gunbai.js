/* The Gunbai (docs/mangekyo-awakening-plan.md). The fan techniques of the Uchiha need a Gunbai, any Gunbai.
   With Madara's in your hands they're all stronger, and it's the only one Susanoo can swing.
   A stance (Reflection, Return) holds until your next action. */
var GUNBAI=(function(){
'use strict';
const BOOST=1.25,T={};
const add=(key,name,rank,branch,requires,level,d)=>{
  const t='tq_gunbai_'+key,id='st_gunbai_'+key;
  D.techs[t]=Object.assign({n:name,r:rank,t:'taijutsu',na:null,cl:'simulator-original',g:'off',o:1,x:1,p:0},d);
  CLAN.clan_uchiha.nodes.push({id,type:'technique',name,rank,branch,technique_ids:[t],requires,requirements:Object.assign({min_level:level,min_stats:{}},key==='titan'?{kekkei_genkai:['kg_mangekyo_sharingan']}:{}),sp_cost:0,u:1});
  if(typeof CLAN_TECH!=='undefined')CLAN_TECH[t]='clan_uchiha';
};
add('gust','Gunbai: Clear the Air','B','blade_and_fan',['st_tr_uchiha_uchiha_gunbai_sweep'],35,{na:'wind',t:'ninjutsu',c:85,cd:3,p:360,e:[{k:'d',p:360,s:'ninjutsu'}],use:'attack',
  d:'One swing, and the air is empty. Blows away smoke, puts out ordinary fire on you and your side, and wakes you all from genjutsu. Black fire doesn’t care.'});
add('answer','Uchiha Return','A','blade_and_fan',['st_uchiha_gunbai_guard'],50,{c:130,cd:4,e:[{k:'s',v:420,t:2}],g:'def',use:'wall',
  d:'You wait behind the fan. The next blow loses more than half its force, and the other side of the fan is already on its way back.'});
add('titan','Susanoo: The Great Fan','S','blade_and_fan',['st_uchiha_return'],1,{t:'ninjutsu',c:320,cd:6,p:2700,e:[{k:'d',p:2700,s:'ninjutsu'},{k:'t',s:'knocked_back',c:.8,t:2}],use:'attack',
  d:'Susanoo closes its hand around Madara’s Gunbai and swings it once. Goes through every shield. Needs both Mangekyō eyes and Madara’s Gunbai in your hands, and costs 20 eye strain.'});
const FAN=['tq_uchiha_gunbai_guard','tq_uchiha_gunbai_flourish','tq_tr_uchiha_uchiha_gunbai_sweep','tq_uchiha_return','tq_gunbai_gust','tq_gunbai_answer','tq_gunbai_titan'];
FAN.forEach(t=>{T[t]=1;if(D.techs[t])D.techs[t].d+=' (Needs a Gunbai.)';});
['madara_uchiha','izuna_uchiha','fugaku_uchiha','kagami_uchiha'].forEach((p,i)=>{const K=TC_KNOW['char_'+p]=TC_KNOW['char_'+p]||[];['tq_gunbai_gust','tq_gunbai_answer'].forEach(t=>{if((i<3||t==='tq_gunbai_gust')&&K.indexOf(t)<0)K.push(t);});});
const pool=l=>l.filter(id=>!/^tq_gunbai_/.test(id));
const oldPool=techPool;techPool=function(){return pool(oldPool.apply(this,arguments));};
const oldSup=supPool;supPool=function(){return pool(oldSup.apply(this,arguments));};

/* ==== whose fan is it ==== */
const isOne=it=>!!it&&(it.u==='gunbai'||!!it.gb||it.t==='fan'&&/gunbai|uchiha-style/i.test(it.n||''));
const have=()=>!!(S&&S.wn&&(S.wn.own||[]).some(isOne));
const madara=()=>{const e=S&&S.wn&&wnEq();return !!(e&&e.u==='gunbai');};
const nodes=()=>CLAN.clan_uchiha.nodes.filter(n=>T[(n.technique_ids||[])[0]]);
let busy=false;
/* Whoever knows a fan technique gets one plain Gunbai, once. Older lives, too: nobody loses what they had learned. */
function first(){
  if(busy||!S||!S.wn||S.wn.gb1||!S.learned||!nodes().some(n=>S.learned[n.id]))return;
  busy=true;try{S.wn.gb1=1;if(!have()){const it=wnMake('fan',1,{n:'Plain Gunbai',from:'the Uchiha armoury'});it.gb=1;S.wn.own.push(it);
    log('🪭 You get a Gunbai of your own from the Uchiha armoury. It’s taller than you are. Carrying it is enough for the fan techniques.','good');}}finally{busy=false;}
}
const oldS=wnS;wnS=function(){const w=oldS.apply(this,arguments);first();return w;};WNAPI.ensure=wnS;
const oldGrant=grantNode;grantNode=function(){const r=oldGrant.apply(this,arguments);if(S)wnS();return r;};
const oldShop=wnShop;wnShop=function(){const s=oldShop.apply(this,arguments);((s&&s.it)||[]).forEach(x=>{if(x.t==='fan'&&/^Uchiha-style/.test(x.n))x.n='Uchiha Gunbai';});return s;};WNAPI.shop=wnShop;
const oldBlock=nodeBlock;
nodeBlock=function(n){
  if(n&&n.id==='st_gunbai_titan'&&!S.learned[n.id]){if(!(S.wn&&S.wn.own.some(x=>x.u==='gunbai')))return 'Requires Madara’s Gunbai';if(!mkuDualMS())return 'Needs both Mangekyō eyes';}
  return oldBlock.apply(this,arguments);
};

/* What the numbers in the fight list don't say. */
const SAY={tq_uchiha_return:'throws the next jutsu back',tq_gunbai_answer:'holds the next blow and hits back',tq_gunbai_gust:'clears smoke, fire and genjutsu',tq_gunbai_titan:'breaks shields · 20 eye strain'};
const oldDesc=catDesc;catDesc=function(m){const d=String(oldDesc.apply(this,arguments)||'').replace(/knocked_back/g,'knocks back');return m&&SAY[m.tid]?d+(d?' · ':'')+SAY[m.tid]:d;};

/* ==== in a fight ==== */
const oldFighter=playerFighter;
playerFighter=function(){
  const f=oldFighter.apply(this,arguments),any=have(),big=madara()&&!f.wnBroken;f.gbBig=big;
  f.moves=f.moves.filter(m=>!T[m.tid]||any&&(m.tid!=='tq_gunbai_titan'||big));
  if(big)f.moves=f.moves.map(m=>!T[m.tid]||m.tid==='tq_gunbai_titan'?m:Object.assign({},m,{desc:m.desc+' Madara’s Gunbai: 25% stronger.',fx:m.fx.map(e=>e.k==='d'?Object.assign({},e,{p:Math.round(e.p*BOOST)}):e.k==='s'?Object.assign({},e,{v:Math.round(e.v*BOOST)}):e)}));
  return f;
};
combatAPI.playerFighter=playerFighter;
const oldLegal=legal;
legal=function(c,f){return oldLegal.apply(this,arguments).filter(x=>x.id!=='t:tq_gunbai_titan'||mkuDualMS()&&!S.blind&&(mkuEMS()||(f.strain||0)<100));};
combatAPI.legal=legal;
const wake=f=>{const n=(f.dots||[]).length+(f.sts||[]).length;f.dots=(f.dots||[]).filter(d=>d.id==='black_flame'||!(/burn/.test((d.id||'')+(d.lab||''))||!d.id&&!d.lab));f.sts=(f.sts||[]).filter(s=>!(STS[s.id]&&STS[s.id].gen)&&s.k!=='blind');return n>f.dots.length+f.sts.length;};
function gust(c,f,o){
  const side=[f].concat(c.mates&&c.mates(f)||[]).filter((x,i,a)=>x&&x.hp>0&&a.indexOf(x)===i),w=side.filter(wake),smoke=(o.mods||[]).some(m=>m.v>0&&(m.k==='dodgeTmp'||m.k==='dodge'))||o.mir>0;
  (o.mods||[]).forEach(m=>{if(m.v>0&&m.k==='dodgeTmp')o.dodge-=m.v;});o.mods=(o.mods||[]).filter(m=>!(m.v>0&&(m.k==='dodgeTmp'||m.k==='dodge')));o.mir=0;
  if(w.length)c.log.push('🪭 The wind takes it off '+w.map(x=>x.isP?'you':x.name).join(' and ')+'.');
  if(smoke)c.log.push('🪭 The smoke is gone. There '+o.name+' stands.');
}
const oldAct=doAction;
doAction=function(c,f,o,act){
  const me=f&&f.isP;if(me){f.gbBack=f.gbWait=0;}
  let sh=0;const titan=me&&act==='t:tq_gunbai_titan';
  if(titan){sh=o.shield;o.shield=0;}
  const r=oldAct.apply(this,arguments);
  if(titan){o.shield=0;if(!mkuEMS())f.strain=Math.min(120,(f.strain||0)+20);if(sh>0)c.log.push('🪭 '+o.name+'’s shield is lying in the next valley.');}
  if(me&&act==='t:tq_uchiha_return'){f.gbBack=f.gbBig?BOOST:1;c.log.push('🪭 You turn the fan towards '+o.name+'. The next jutsu goes home.');}
  if(me&&act==='t:tq_gunbai_answer'){f.gbWait=f.gbBig?BOOST:1;c.log.push('🪭 You stand behind the fan and wait.');}
  if(me&&act==='t:tq_gunbai_gust')gust(c,f,o);
  if(o&&o.gbHot){o.gbHot=o.gbBack=0;} // one jutsu, however many blows it has
  return r;
};
combatAPI.doAction=doAction;
const oldHit=dealDamage;
dealDamage=function(c,f,o,pw,type){
  if(!o||!f||f===o||o.gbIn||!(o.gbBack||o.gbWait))return oldHit.apply(this,arguments);
  if(o.gbBack&&type==='ninjutsu'){
    // What it would have done, without anything happening to you.
    const keep={hp:o.hp,shield:o.shield,refl:o.refl,fore:o.fore,blaze:o.blaze,phase:o.phase};o.gbIn=1;o.hp=1e12;o.shield=0;o.refl=0;o.blaze=0;o.phase=0;
    let r;try{r=oldHit.call(this,c,f,o,pw,type,true);}finally{Object.assign(o,keep);o.gbIn=0;}
    const back=Math.min(f.hp,Math.round(Math.min(f.maxhp*.35,(r.dmg||0)+(r.abs||0))*o.gbBack));f.hp-=back;
    c.log.push('🪭 The fan swallows '+(o.gbHot?'the rest of it':'the jutsu')+' and gives it back. '+f.name+' takes '+back+'.');o.gbHot=1;
    return {dmg:0,dodged:true,phased:true};
  }
  if(o.gbWait){
    const k=o.gbWait;o.gbWait=0;const r=oldHit.call(this,c,f,o,pw*.4,type,true);
    if(o.hp>0&&f.hp>0){o.gbIn=1;try{const x=oldHit.call(this,c,o,f,560*k,'taijutsu',true);c.log.push('🪭 '+f.name+' hits the fan. The fan hits back for '+x.dmg+'.');}finally{o.gbIn=0;}}
    return r;
  }
  return oldHit.apply(this,arguments);
};
combatAPI.dealDamage=dealDamage;
return {techs:Object.keys(T),have,madara,isOne,first,BOOST};
})();
window.GUNBAI=GUNBAI;
