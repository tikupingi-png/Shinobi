// Cost is local to one cast. Never mutate the shared technique database with a player's charge.
function ampSage154(f){return (typeof sgActive154==='function'?sgActive154(f):f.mode&&f.mode.k==='sage'&&!f.mode.gather&&f.mode.t>0)?1.5:1;}
function ampPassive154(f,scale){return scale==='taijutsu'&&f.impact154?1.30:1;}
function ampRate154(c){return c.channel154===2||c.channel154===4?c.channel154:1;}
// A selected boost is optional. Fall back to base cost if it cannot be paid.
function ampPaidRate154(c,f,m){
  var rate=ampRate154(c);
  return ampEligible154(m)&&f.ch>=m.cost*rate?rate:1;
}
function ampScale154(f,rate){
  var efficient=clamp(Number(f.st.chakra_control)||0,0,100)/100;
  return 1+(rate===4?2:rate===2?1:0)*(.5+.3*efficient);
}
function ampEligible154(m){
  return !!(m&&m.cost>0&&m.tid&&!/^tq_wn/.test(m.tid)&&m.fx&&m.fx.some(function(e){return e.k==='d'&&e.p>0;}));
}
// Only direct damage scales with extra chakra. All other effects keep their original values.
function ampDescription154(c,m){
  var f=c.p,rate=ampPaidRate154(c,f,m),i=0;
  var hits=(m.fx||[]).filter(function(e){return e.k==='d';});
  return catDesc(m).replace(/dmg [0-9]+/g,function(original){
    var e=hits[i++];if(!e)return original;
    var stat=f.st[e.s]!=null?f.st[e.s]:f.st.ninjutsu;
    var power=e.p*ampScale154(f,rate)*ampSage154(f)*ampPassive154(f,e.s)*(.6+stat*.008);
    return 'power '+Math.round(power);
  });
}
function ampBar154(c){
  var f=c.p;
  if(!f.moves.some(ampEligible154))return '';
  var r=ampRate154(c);
  return '<div style="display:flex;align-items:center;gap:4px;margin:6px 0;font-size:13px"><span style="flex:1">Chakra per attack</span>'+[1,2,4].map(function(v){
    return '<button class="btn'+(r===v?' pri':'')+'" style="width:auto;padding:9px 10px;font-size:13px" data-spend154="'+v+'" aria-pressed="'+(v===r)+'">'+v+'×'+(v>1?' · +'+Math.round(100*(ampScale154(f,v)-1))+'%':'')+'</button>';
  }).join('')+'</div>';
}
var ampCat154=catItems;
catItems=function(c){
  var groups=ampCat154.apply(this,arguments),rate=ampRate154(c);
  if(rate>1)Object.keys(groups).forEach(function(k){groups[k].forEach(function(it){
    var m=it.x.move;
    if(!ampEligible154(m))return;
    it.x.cost=m.cost*ampPaidRate154(c,c.p,m);
    it.baseSpend=it.ok&&it.x.cost===m.cost;
  });});
  return groups;
};
var ampDo154=doAction;
doAction=function(c,f,o,act){
  if(!f.isP||ampRate154(c)===1||typeof act!=='string'||act.indexOf('t:')!==0||hasSts(f,'seal'))return ampDo154.apply(this,arguments);
  var m=f.moves.find(function(x){return x.id===act;});
  if(!ampEligible154(m))return ampDo154.apply(this,arguments);
  var cost=m.cost,rate=ampPaidRate154(c,f,m);
  if(f.ch<cost){c.log.push('Insufficient chakra.');return;}
  c.channel154=1;
  if(rate===1)return ampDo154.apply(this,arguments);
  try{
    m.cost=cost*rate;
    f.amp154=ampScale154(f,rate);
    c.log.push('Channeled '+m.cost+' chakra into '+m.name+' (+'+Math.round(100*(f.amp154-1))+'% power).');
    return ampDo154.apply(this,arguments);
  }finally{m.cost=cost;delete f.amp154;}
};
combatAPI.doAction=doAction;
var ampTech154=D.techs.tq_sg_strength;
if(ampTech154){
  ampTech154.d='Passive · +30% damage to every taijutsu strike. No activation or chakra cost.';
  ampTech154.c=0; ampTech154.cd=0; ampTech154.p=0; ampTech154.e=[]; ampTech154.g='passive';
  var ampNode154=OPEN_BY_ID.sg_heal_str;
  if(ampNode154)ampNode154.name='Chakra-Enhanced Strength · Passive (+30% taijutsu)';
}
