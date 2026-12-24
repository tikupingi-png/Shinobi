/* ---------- alllevels.js: every jutsu has three levels ----------
   The steps of a path have levels somebody wrote by hand (paths-data.js). Everything else, in every clan and for everybody, gets them from here:
   level 2: you do it cleaner (cheaper, or a round less of rest), level 3: it can do something it couldn't before. Levels never lock anything.
   They grow the same way: fights, practice and years. PATHS.auto asks this module for a jutsu it has no step for. */
(function(){
'use strict';
var OFF=/^(mangekyo|dojutsu)$/,K=[1,1.12,1.25],PATH={id:'all',clan:'',title:'Levels',icon:'',rule:null,steps:[]},C={};
/* second level: the same thing with less effort */
var TWO={
 attack:[['Without the extra step','You used to need a run-up. Now you don’t.'],['Half the breath','You’ve stopped shouting the name first. It saves more breath than you’d think.'],['It sits','Your hands know it now. Your head can look at something else.']],
 bind:[['One loop less','You used to tie three knots. One is enough, if it’s the right one.'],['Quieter hands','They only notice it when they want to leave.']],
 wall:[['It stands at once','No wobbling, no second try. It’s just there.'],['Thinner, and stronger','You used to make it thick because you were afraid. That was a waste.']],
 heal:[['Warm hands','It used to sting. Now people stop flinching when you reach out.'],['Fewer words','You don’t have to count aloud any more.']],
 move:[['Lighter feet','You leave no print where you started.'],['Before you think','Your feet have understood it. They don’t ask any more.']],
 boost:[['A shorter breath','One breath in, and it’s there.'],['No trembling after','Your knees used to pay for it. They’ve stopped complaining.']],
 sense:[['Less noise','You’ve learned what you don’t have to listen to.'],['With your eyes open','You don’t have to stand still for it any more.']],
 illusion:[['Fewer colours','A good dream needs only one thing that’s right.'],['A door they open themselves','You’ve stopped pushing. You only leave it ajar.']]};
/* third level: what it can do that it couldn't before. Blows go by what they're made of */
var NAT={
 fire:['burst','It finds the embers','Whoever’s already burning burns twice.'],
 water:['snuff','It washes everything off','What they’d put round themselves lies on the ground, wet.'],
 wind:['through','Under the guard','There’s always a gap. Wind doesn’t have to look for it.'],
 earth:['bare','No way to step aside','Whoever’s stuck gets the whole mountain.'],
 lightning:['fast','Before the last seal','Their fingers let go before they know why.'],
 taijutsu:['mark','And then the other hand','The first one is only there so that the second one lands.'],
 genjutsu:['snuff','They let go of it themselves','You didn’t take anything away from them. They only think so.'],
 plain:['sure','There’s no wrong side','They’ve moved. It has moved, too.']};
var THREE={
 bind:['sure','Nowhere to jump','It was already there when they started to run.'],
 wall:['riposte:2','A wall with an opinion','Whoever hits it gets one back.'],
 heal:['cleanse','Down to the bottom','It doesn’t only close the wound. It takes out what was in it.'],
 move:['mark','You’re already behind them','They turn round. That’s the mistake.'],
 boost:['calm:10','It gives something back','You come out of it with more than you went in with.'],
 sense:['read:2','You know the next one','It’s as if they’d told you beforehand.'],
 illusion:['snuff','They forget what they had','Shield, courage, plan: all still there. They can’t find it.']};

function step(t){
  var T=D.techs[t],m;if(C[t]!==undefined&&C[t].T===T)return C[t].s;
  m=T&&!OFF.test(T.t)&&!T.wnl&&!/^tq_wn/.test(t)&&'DCBAS'.indexOf(T.r)>=0?mkMove(t):null;var s=null;
  if(m&&m.fx.some(function(e){return 'dshbxt'.indexOf(e.k)>=0;})){
    var u=FR.use(m),two=TWO[u]||TWO.attack,h=EPISODE.hash(t),A=two[h%two.length],B=THREE[u]||NAT[T.na]||NAT[T.t]||NAT.plain,rest=m.cd>1;
    s={path:PATH,auto:1,i:0,t:t,node:'',name:T.n,rank:T.r,x:'',folds:[],levels:[
      {t:'As you learned it',x:'',fx:m.fx,does:[]},
      {t:A[0],x:A[1],fx:m.fx,does:[],less:rest?'rest':'cost'},
      {t:B[1],x:B[2],fx:m.fx,does:[B[0]],less:rest?'rest':'cost'}]};}
  C[t]={T:T,s:s};return s;}
/* the same move at a level: every number grows a little */
function shape(m,v){
  var k=K[v-1],q={};q.fx=m.fx.map(function(e){var y={},i;for(i in e)y[i]=e[i];
    if(e.k==='d')y.p=Math.round(e.p*k);else if(e.k==='t'){if(e.c!=null&&e.c<.95)y.c=Math.min(.95,e.c+(v-1)*.05);}else if(typeof e.v==='number'&&'shbx'.indexOf(e.k)>=0)y.v=Math.round(e.v*k*10)/10;return y;});
  q.cost=m.cost;q.cd=m.cd;if(v>1){if(m.cd>1)q.cd=m.cd-1;else q.cost=Math.round(m.cost*.85);}return q;}
PATHS.auto({step:step,shape:shape});
})();
