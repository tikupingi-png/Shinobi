/* Blaze Release: Kagutsuchi (docs/mangekyo-awakening-plan.md). Whoever has Amaterasu can learn to shape it.
   Amaterasu lights the fire, the wall and Susanoo keep it burning, the blade hits harder on whoever burns, and the spear spends it.
   It's an extra to both eyes and never takes the place of one. */
var ENTON=(function(){
'use strict';
const BR='enton',MS='kg_mangekyo_sharingan';
const STEPS=[
  {id:'out',n:'Kagutsuchi: Go Out',rank:'B',eye:0,x:'Black flames on you, or on somebody beside you, go out at the end of the round for 6% chakra and 5 eye strain each. Your own fire no longer spreads to houses.',
    t:'Black fire burns for seven days, whatever it touches. Everybody knows that.\n\nYou look at the burning branch and don’t look away. You ask it to stop. Then you tell it to.\n\nIt’s the first time you’ve ever seen it go out.'},
  {id:'wall',n:'Kagutsuchi: Wall',rank:'B',eye:15,x:'New power: a wall of black fire. A strong shield for 3 rounds, and whoever hits you catches fire.',
    ab:{n:'Kagutsuchi: Wall',kind:'enton_wall',pw:0,cp:12,hp:2,vs:16,cd:4,d:'A shield of black fire for 3 rounds. Whoever strikes you starts to burn.'},
    t:'Fire wants to go up. You make it stand still.\n\nIt’s like holding a dog that has seen a cat. After a minute your eye is running. But on this side of it the grass is still green.'},
  {id:'blade',n:'Kagutsuchi: Blade',rank:'A',eye:30,x:'New power: a blade of black fire. Goes through guard and shield, and hits 40% harder if they’re already burning.',
    ab:{n:'Kagutsuchi: Blade',kind:'enton_blade',pw:2150,cp:13,hp:3,vs:18,cd:3,d:'A blade of black fire that no guard and no shield stops. +40% against somebody who’s already burning.'},
    t:'You pull at the fire until it’s long and thin, and then you close your hand around the end that isn’t burning. There is one. You had to make it yourself.\n\nThe training post falls over in two halves. It takes a moment to notice.'},
  {id:'spear',n:'Kagutsuchi: Spear',rank:'A',eye:45,x:'New power: all the black fire on the enemy runs together into one thrust. Everything that was still going to burn hits at once.',
    ab:{n:'Kagutsuchi: Spear',kind:'enton_spear',pw:1900,cp:15,hp:4,vs:22,cd:5,d:'Calls all the black fire on the enemy together into one thrust. The more was still going to burn, the harder it hits. The fire is spent.'},
    t:'It was burning all over the rock, a little here and a little there. You call it, and it comes. All of it, to one place.\n\nAfterwards there’s a hole through the rock. You can see the river on the other side.'},
  {id:'giant',n:'Kagutsuchi: Around Susanoo',rank:'S',eye:60,x:'Whenever you call Susanoo it wears black fire for 4 rounds: its blows set the enemy on fire, and so does touching it. Costs 12 more eye strain. Needs both Mangekyō eyes.',
    t:'Susanoo has always been cold. You notice that now, because it isn’t any more.\n\nThe fire climbs up its ribs and lies down on its shoulders like a coat. You stand inside, and it doesn’t burn you. It knows whose it is.'}];
const nodes=STEPS.map((s,i)=>({id:'st_enton_'+s.id,type:'technique',name:s.n,rank:s.rank,branch:BR,requires:i?['st_enton_'+STEPS[i-1].id]:[],requirements:{min_level:1,min_stats:{},kekkei_genkai:[MS]},sp_cost:0,u:1,enton:i+1,effects:[{text:s.x}]}));
const byId=Object.fromEntries(nodes.map(n=>[n.id,n]));
const LABEL='⚫ Kagutsuchi';
CLAN.clan_uchiha.branches[BR]=LABEL;CLAN.clan_uchiha.nodes.push(...nodes);

/* The three powers can be looked up like every eye power, but aren't in any list: no eye holds them, so none can be drawn, inherited or stolen. */
const ACT={};
STEPS.forEach((s,i)=>{if(!s.ab)return;const id='enton_'+s.id;
  Object.defineProperty(MKU_AB,id,{value:Object.assign({id,set:'sasuke',side:'I',scale:'ninjutsu',story:'',fallout:'Eye strain.'},s.ab),enumerable:false});
  ACT['eye:e'+(i+1)]=id;EYEFX.JUTSU[id]='kagutsuchi';});

const owns=()=>{const o=S&&S.mk?msOwnedAbilities(S):{};return o.amaterasu||o.kagutsuchi||null;};
const root=()=>msOwnedAbilities(S).amaterasu?'amaterasu':'kagutsuchi';
const knows=k=>!!(S&&S.learned&&S.learned['st_enton_'+k]&&owns());

/* ==== the tree ==== */
const oldVisible=nodeVisible;
nodeVisible=function(n){return n&&n.enton?!!owns():oldVisible.apply(this,arguments);};
const oldBlock=nodeBlock;
nodeBlock=function(n){
  if(!n||!n.enton)return oldBlock.apply(this,arguments);
  if(S.learned[n.id])return 'learned';
  if(!owns())return 'Requires Amaterasu in your Mangekyō eyes';
  const b=oldBlock.apply(this,arguments);if(b)return b;
  const m=mkuMastery(),need=STEPS[n.enton-1].eye;
  if(m<need)return 'Mangekyō mastery '+need+' (now '+m+'). Use your eyes in fights or train them';
  return n.enton===5&&!mkuDualMS()?'Needs both Mangekyō eyes':null;
};
const oldBranches=myBranches;
myBranches=function(){const b=oldBranches.apply(this,arguments);if(owns())b[BR]=LABEL;else delete b[BR];return b;};
const guest=()=>S&&S.mk&&playerClans(S).indexOf('clan_uchiha')<0&&owns();
const oldNodes=clanNodes;
clanNodes=function(cid){const r=oldNodes.apply(this,arguments);return S&&cid===S.clan&&guest()&&!r.some(n=>n.enton)?r.concat(nodes):r;};
const oldFind=findNode;
findNode=function(id){return oldFind.apply(this,arguments)||(byId[id]&&guest()?byId[id]:null);};
const oldLearn=learn;
learn=function(id){const had=S&&S.learned[id],r=oldLearn.apply(this,arguments);if(r&&!had&&byId[id])tell(byId[id].enton-1);return r;};
function tell(i){const s=STEPS[i];tlAdd('⚫ '+s.n,'kg');queueModal({title:'⚫ '+s.n,text:s.t+'\n\n'+s.x,choices:[{text:'Continue'}]});}
/* Sasuke's pair already knows how to put it out. */
const oldSync=msSyncRanks;
msSyncRanks=function(){const r=oldSync.apply(this,arguments);if(S&&S.mk&&S.learned){const o=msOwnedAbilities(S);if(o.amaterasu&&o.kagutsuchi)S.learned.st_enton_out=1;}return r;};

/* ==== in a fight ==== */
const strain=(f,n)=>{if(!mkuEMS())f.strain=Math.min(120,(f.strain||0)+n);};
const oldEyes=mkuEyes;
mkuEyes=function(){
  const L=oldEyes.apply(this,arguments);if(!L)return L;
  const own=owns();if(!own)return L;
  // They're as strong as the fire they're made of, so they show its level.
  const lv='Lv. '+Math.max(1,msTreeTier(root()));
  Object.keys(ACT).forEach(a=>{if(!knows(ACT[a].slice(6)))return;const x=mkuMakeAction(a,MKU_AB[ACT[a]],own.set,'I',false);x.eye.stages.forEach(s=>{s.name=lv;});L.push(x);});
  return L;
};
MKU.eyes=mkuEyes;
const black=d=>d.id==='black_flame';
function light(o,f,t,k){
  const had=o.dots.find(black),pct=Math.min(.2,Math.max(.05,350*k/Math.max(1,o.maxhp)))*ampSage154(f);
  if(had){had.t=Math.max(had.t,t);had.pct=Math.max(had.pct,pct);return;}
  if(o.dots.length>=3)o.dots.shift();
  o.dots.push({id:'black_flame',pct,t,ic:'⚫',lab:'black flames'});
}
/* What is still going to burn, as damage. Never more than a third of a life. */
const fuel=o=>Math.min(o.maxhp/3,o.dots.filter(black).reduce((n,d)=>n+d.pct*o.maxhp*d.t,0));
const DO={
  enton_wall(c,f,o,b){const sv=Math.round(f.maxhp*(b.emsPeak?.34:b.sig?.3:.25));f.shield+=sv;f.shT=Math.max(f.shT||0,3);f.blaze=3;return '+'+sv+' shield of black fire. Whoever touches it burns';},
  enton_blade(c,f,o,b,hit,visual){const on=o.dots.some(d=>black(d)||/burn/.test(d.lab||''));visual.heat=on?1:0;hit(on?1.4:1);return on?'the fire on '+(o.isP?'you':o.name)+' leans towards the blade':'no guard holds';},
  enton_spear(c,f,o,b,hit,visual){const x=fuel(o);visual.heat=Math.min(1,3*x/Math.max(1,o.maxhp));o.dots=o.dots.filter(d=>!black(d));hit(1);
    if(x<1)return 'there’s no black fire to call. It’s only a thin one';
    const d=Math.min(o.hp,Math.round(x*1.15));o.hp-=d;return 'all the black fire runs together: '+d+' more, and it’s spent';}
};
const oldFire=mkuFire;
mkuFire=function(c,f,o,a,stg,mast,pl,side){
  const k=a&&DO[a.kind];if(!k)return oldFire.apply(this,arguments);
  const b=msTreeBonus(root()),pw=(a.pw||0)*(1+.12*(stg||0))*b.dmg,txt=[],visual={};
  const said=k(c,f,o,b,m=>{const sh=o.shield,gd=o.guard;o.shield=0;o.guard=0;const x=dealDamage(c,f,o,Math.max(1,Math.round(pw*m)),'ninjutsu',true);o.shield=sh;o.guard=gd;txt.push(x.dodged?'dodged':x.dmg+' damage');},visual);
  c.log.push('⚫ You use '+a.n+' — '+txt.concat(said).join(', ')+'.');
  return visual;
};
MKU.fire=mkuFire;
const oldUse=mkuUseSocket;
mkuUseSocket=function(c,f,o,act){
  if(ACT[act]&&!knows(ACT[act].slice(6)))return;
  const r=oldUse.apply(this,arguments);
  if(act==='eye:sus'&&f.isP&&mkuDualMS()&&knows('giant')){f.blaze=f.clad=4;strain(f,12);if(o.hp>0)light(o,f,3,.8);c.log.push('⚫ Black fire climbs up Susanoo’s ribs and stays there.');}
  return r;
};
MKU.useSocket=mkuUseSocket;
const oldHit=dealDamage;
dealDamage=function(c,f,o){
  const r=oldHit.apply(this,arguments);
  if(r&&!r.dodged&&f&&o&&f!==o&&f.hp>0&&o.hp>0){
    if(o.blaze>0&&!f.dots.some(black)){light(f,o,2,.7);c.log.push('⚫ '+(f.isP?'You touch':f.name+' touches')+' the black fire, and it stays on '+(f.isP?'you':'them')+'.');}
    if(f.clad>0)light(o,f,3,.8);
  }
  return r;
};
const oldEnd=endTurn;
endTurn=function(c,f){
  if(knows('out')){
    const mine=c.p&&c.mates?c.mates(c.p):[];
    if((f===c.p||mine.indexOf(f)>=0)&&f.dots.some(black)){const cost=Math.round(c.p.maxch*.06);
      if(c.p.ch>=cost){c.p.ch-=cost;strain(c.p,5);f.dots=f.dots.filter(d=>!black(d));c.log.push('⚫ You look at the black fire on '+(f.isP?'your sleeve':f.name)+' until it goes out.');}}
  }
  const r=oldEnd.apply(this,arguments);
  if(f.blaze>0)f.blaze--;if(f.clad>0)f.clad--;
  return r;
};
Object.assign(combatAPI,{dealDamage});
return {steps:STEPS,nodes,act:ACT,owns,knows,light,fuel};
})();
window.ENTON=ENTON;
