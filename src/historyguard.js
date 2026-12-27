/* A record of life is different from availability for a meeting. Keep memory,
   genealogy, enemy encounters abroad and reanimation queries separate. */
var HISTORY_GUARD=(function(){
  'use strict';
  const originalAlive=canonAlive,meet=charMeetable,field=fieldAvailable,away=hxAway;
  const idOf=x=>x?.id||x, year=y=>y??curYear();
  function before(date,y){if(date?.saved===true)date=date.year;return date!=null&&date<=y;}
  function accord(){return !!(S?.arc?.prev?.[70]||S?.arc?.f?.uchihaSafe||S?.ledger?.flags?.['world.uchiha_accord']);}
  function death(id,y){
    return before(S?.hx?.dead?.[id],y)||before(S?.passed?.[id],y)||before(S?.killed?.[id],y)||!!WLEDGER.isDead(id,y);
  }
  canonAlive=function(x,y){
    const id=idOf(x),t=TL[id];y=year(y);
    if(!S||!t)return originalAlive(x,y);
    if(y<t[0]||before(S?.hx?.dead?.[id],y)||before(S?.passed?.[id],y))return false;
    // The old rescue fallback ignored the actual date of a later death.
    if(y>t[1]&&S.saved?.[id]!=null)return before(S.saved[id],y)&&y<=t[0]+85&&!death(id,y);
    return originalAlive(id,y);
  };
  hxAway=function(id,y){
    const home=uchihaHome(id,year(y));if(home!=null)return !home;
    if(accord()&&(id==='char_itachi_uchiha'||id==='char_sasuke_uchiha'))return false;
    return away(id,y);
  };
  function present(x,y,local){
    const id=idOf(x);y=year(y);
    if(!S||!id)return false;
    if(id===S.canonId)return false;
    if(local!==false&&hxAway(id,y))return false;
    if(y===curYear()&&S.npc?.[id]?.away)return false;
    return WLEDGER.actorStatus(id,S,y).available;
  }
  charMeetable=function(x,y){return meet(x,y)&&present(x,y);};
  fieldAvailable=function(id){return field(id)&&present(id);};
  const choose=pickCanon;
  pickCanon=function(opts){
    if(!S||opts?.preferAlive===false)return choose(opts);
    const y=year(opts?.year),skip=(opts?.excludeIds||[]).slice();
    // Exclude before random selection, so one unavailable actor doesn't discard an entire party.
    const unavailable=new Set([...Object.keys(HX_AWAY),...Object.keys(S.ledger?.status||{}),
      ...Object.keys(S.npc||{}).filter(id=>{const n=S.npc[id];return n&&(n.captive||n.missing||n.away);}),...(S.captives||[]).map(p=>p?.cid||p?.id)]);
    for(const id of unavailable)if(TL[id]&&!present(id,y))skip.push(id);
    return choose({...opts,excludeIds:skip});
  };
  const teacher=tcCanTeach,duel=ksCanDuel,team=tbAlive,war=wfAlive,fighter=wFighter;
  tcCanTeach=function(id){
    if(TL[id]&&curYear()<TL[id][0])return 'has not been born yet';
    if(TL[id]&&canonAlive(id)&&!present(id))return 'is unavailable to teach right now';
    return teacher.apply(this,arguments);
  };
  ksCanDuel=function(x){return duel.apply(this,arguments)&&(!x?.id||present(x.id));};
  tbAlive=function(p){
    const r=team.apply(this,arguments);
    return r.ok&&p?.canon&&!present(p.id)?{ok:false,why:'away or unavailable'}:r;
  };
  wfAlive=function(f,y){
    if(!f?.cid||!TL[f.cid])return war.apply(this,arguments);
    // A rescued shinobi can outlive the fixed end of the original war roster.
    return present(f.cid,y)&&!wfKilled(f,y);
  };
  wFighter=function(id,y){return fighter.apply(this,arguments)&&present(id,y);};
  const news=erNewsYear;
  const survivors={26:['char_hashirama_senju','Hashirama Senju'],32:['char_tobirama_senju','Tobirama Senju'],
    65:['char_hizashi_hyuga','Hizashi Hyūga'],69:['char_shisui_uchiha','Shisui Uchiha']};
  erNewsYear=function(y){
    const n=news.apply(this,arguments);
    if(!S||!n)return n;
    const person=survivors[y];
    if(person){
      const [id,name]=person;
      if(death(id,y-1))return null;
      if(before(S.saved?.[id],y)&&canonAlive(id,y)&&/dies|gives his life|killed|dead/.test(n))return name+' survives. The village amends its public record.';
      if(death(id,y)&&/survive|survived/.test(n))return null;
    }
    if(y===76&&/Sasuke Uchiha leaves/.test(n)&&(uchihaHome('char_sasuke_uchiha',y)||!canonAlive('char_sasuke_uchiha',y)))return n.replace(' Sasuke Uchiha leaves the village.','');
    if(accord()&&((y===63&&/moved to the edge/.test(n))||(y===76&&/Sasuke Uchiha leaves/.test(n))))return null;
    if((y===56||y===64)&&S.cv?.cp?.mist==='end'&&/bloody|kill each other|fight to the death/i.test(n))return null;
    if(y===80&&['prevented','defeat'].includes(S.wars?.ww4?.out)&&/lasting alliance/.test(n))return null;
    return n;
  };
  const api=window.ShinobiLife;
  if(api)Object.assign(api,{canonAlive,charMeetable,pickCanon});
  return {present,death,accord};
})();
window.HISTORY_GUARD=HISTORY_GUARD;
