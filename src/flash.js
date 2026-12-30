/* The flash (docs/mangekyo-awakening-plan.md, 3). Once in a life the eyes of a gifted Uchiha open for one breath, long before their time, when a blow would kill.
   Nobody can call it or repeat it. It shows which pair is coming; the real awakening still has its own scene. State: S.flash={y,age,set,kin,open,told}. */
var FLASH=(function(){
'use strict';
const SH='kg_sharingan',MS='kg_mangekyo_sharingan',CAUSE=/^(Killed|Died of wounds|Fell )/;
const BREATH={
  itachi:'It’s their weapon that’s burning. The fire is black and makes no sound. They let go of it, and it goes on burning on the ground, on nothing.',
  sasuke:'Something black stands up in front of you like a wall. It’s fire. It leans towards them, as if it wanted to know who they are.',
  obito:'The blow goes through. Not past you. Through, the way a hand goes through smoke. You look down at yourself, and for a moment you aren’t quite there.',
  shisui:'No, you think. Only that. And they stop, and look at their own hand as if somebody had asked it a question.',
  madara:'You’ve died. You’re quite sure of it. And then you’re standing one step further to the left, and the blow is still on its way.',
  naori:'They strike. And strike again. The same blow, at the same empty place beside you, three times, and don’t notice.',
  naka:'You see it hit. You also see it miss. Both of them happened. Then there’s only one left, and in that one you’re alive.',
  izuna:'You were in front of them. Now you’re behind them. You look for the bit in between, and there isn’t one.',
  fugaku:'You see the blow, whole, from beginning to end. Then it comes. By that time you’ve long since stopped standing there.',
  kagami:'It hits somebody who looks exactly like you. They break, like a mirror, without a word. You’re standing next to the pieces.',
  tajima:'Somebody big is standing in front of you with his back to you. He smells of smoke and of tea. When you blink, there’s nobody there, and the blow is spent.',
  hollow:'You step aside. The rest of you stays where it is and takes the blow, and falls down like a coat off a hook.',
  floating:'Their arm sinks. They look round like somebody who’s come into a room and has forgotten what for.',
  lastlove:'There’s a thin line on them, under the skin. You look at it. They see you looking, and go pale, and take a step back. They couldn’t have said why.',
  ancestors:'Somebody pulls you back by the collar. Then a second hand, and a third. There are a lot of them. Behind you there’s only a wall.'};
/* Two tomoe, and gifted: born with the eye for it, or with the second tomoe while still a child. */
const early=()=>S.flashEarly||(S.talents||[]).some(t=>/Prodigy|Sharp Eyed/.test(t.name||''));
function can(){return !!(S&&S.alive&&!S.flash&&playerClans(S).indexOf('clan_uchiha')>=0&&S.age>=6&&kgStage(SH)>=2&&early()&&!S.mk&&!hasKG(MS)&&!hasKG('kg_rinnegan')&&!S.blind&&!(S.ey&&(S.ey.stolen||S.ey.izNo))&&!(S.eyeTaken&&S.eyeTaken[SH]));}
const live=()=>!HEADLESS&&!window.SL_AUTO;
function strike(){
  let kin=null;MSNEW.kin().some(k=>R()<k.p&&(kin=k));
  S.flash={y:curYear(),age:S.age,set:kin?kin.s:pickA(MKU_SET_IDS),kin:kin?{n:kin.n,r:kin.r}:null,open:1};
  S.health=8;S.strain=Math.max(S.strain||0,60);S.actions=Math.max(0,(S.actions||0)-2);injure('burning eyes',1,0);
  tlAdd('👁️ A blow should have killed you. It didn’t. Nobody can say why.','kg');
  log('👁️ For one breath your eyes were somebody else’s. You ought to be dead. Two of this year’s free days go by in bed, and your Sharingan stays shut until next year.','kg');
  if(live()){modalQ.unshift(scene());if(!modalOn)nextModal();}else delete S.flash.open;
  save();
}
/* whoever you'd tell: a parent, else the teacher */
function ear(){
  const p=(S.family||[]).filter(f=>f.alive&&/^(mother|father)$/i.test(f.role||'')).sort((a,b)=>(b.rel||0)-(a.rel||0))[0];if(p)return {n:p.name,x:p};
  const t=S.team&&S.team.sensei;return t&&t.name&&(!t.id||canonAlive(t.id))?{n:t.name,x:t}:null;
}
function done(text,told){if(!S.flash)return;delete S.flash.open;if(told)S.flash.told=told;save();queueModal({title:'👁️ Days later',text,choices:[{text:'Close your eyes'}]});}
function scene(){
  const f=S.flash,e=ear(),n=e&&e.n.split(' ')[0];
  return {title:'👁️ One breath',html:['You see it coming, and it’s too late to do anything about it. You know that quite calmly. You think of something silly, of the window at home that you left open.',BREATH[f.set]||BREATH.obito,
     'It lasts one breath. Then your knees give way, and something warm runs down your face. You try to do it again. You don’t even know what it was.'].map((t,i)=>'<p>'+esc(t)+'</p>'+(i===1?'<div class="fl-eyes">'+mkuEyeIconHTML(f.set,'fl-eye',false,'').repeat(2)+'</div>':'')).join(''),
    choices:(e?[{text:'Tell '+n+' what you saw',fn(){if(typeof e.x.rel==='number')e.x.rel=clamp(e.x.rel+8,0,100);
        done(n+' sits by your bed and listens to the end. Then gets up, shuts the door, and sits down again.\n\n“Who else knows?”\n\n“Nobody.”\n\n“Good,” says '+n+'. And after a while: “Were you frightened?”\n\nYou nod. '+n+' stays until you’re asleep.',e.n);}}]:[]).concat([
      {text:'“I was lucky.”',fn(){done('Everybody says it: you were lucky. After the third day you say it yourself.\n\nYou can’t read for a week. The letters swim. You tell them you’ve got a headache.');}},
      {text:'Try to do it again, alone',fn(){S.strain=Math.min(95,(S.strain||0)+8);done('You stand in front of the mirror at night and stare until your eyes water. Tomoe. Only tomoe, the ones you know.\n\nOnce you think you see something else behind them, very far back. Then the candle goes out.');}}])};
}
const oldDie=die;
die=function(cause){if(CAUSE.test(String(cause||''))&&can()){strike();return;}return oldDie.apply(this,arguments);};
const oldFinish=finish;
finish=function(c){const r=oldFinish.apply(this,arguments);if(c&&c.died&&S&&S.alive&&S.flash&&S.flash.open)c.died=false;return r;};
/* a page that was closed in the middle of the scene shows it again; and it's noted who had two tomoe as a child */
const oldRender=render;
render=function(){const r=oldRender.apply(this,arguments);
  if(S&&S.alive){if(!S.flashEarly&&S.age<=14&&kgStage(SH)>=2)S.flashEarly=1;if(S.flash&&S.flash.open&&live()&&!modalOn&&!modalQ.length)queueModal(scene());}
  return r;};
const oldFighter=playerFighter;
playerFighter=function(){const f=oldFighter.apply(this,arguments);if(S.flash&&S.flash.y===curYear()&&f.sharingan&&!S.mk){f.sharingan=0;f.dodge-=2;}return f;};
combatAPI.playerFighter=playerFighter;
/* the pair you saw is the pair you get */
const oldAssign=assignMangekyo;
assignMangekyo=function(why){
  const f=S&&S.flash;
  if(!f||!f.set||!MKU_SETS[f.set]||window.SL_FORCE_MKU||(window.FordEyes&&FordEyes.awakening()))return oldAssign.apply(this,arguments);
  S.mk={};mkuSetSockets(f.set,'both');msSusSync(true);msSyncRanks();
  if(!live()){log('🩸 Your Mangekyō Sharingan awakened: '+MKU_SETS[f.set].name+'. You had seen it once before, at '+f.age+'.','kg');return;}
  const k=S.lastShock&&S.lastShock.id===MS&&S.lastShock.year===curYear()?S.lastShock:null;
  S.mk.ask={who:k&&k.who||why||'',why:String(why||''),kin:f.kin,flash:f.age,told:f.told||''};save();setTimeout(OWNEYES.open,0);
};
return {can,strike,scene,BREATH};
})();
window.FLASH=FLASH;
