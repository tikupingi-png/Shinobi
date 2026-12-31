/* A household on the river. Everyone, including the little sister, has a
   normal family entry. The younger child's ambition survives in the album. */
(function(){
'use strict';
var E=EPISODE,C=CCHILD,M='char_madara_uchiha',I='char_izuna_uchiha',H='char_hashirama_senju';
function ours(){return !!(S&&S.cc&&S.cc.pair==='madara');}
function kin(id){return ours()&&(S.family||[]).find(function(f){return f.id===id&&f.alive&&f.age>=0;});}
var family=makeFamily;
makeFamily=function(){
  var r=family.apply(this,arguments);
  if(ours()&&!S.family.some(function(f){return f.id==='f_mada_sis';}))
    S.family.push({id:'f_mada_sis',name:'Yura Uchiha',age:-2,born:2,sex:'f',role:'Younger sister',sib:true,alive:true,rel:60});
  return r;
};
E.BASE.md_sis=function(){return !!kin('f_mada_sis');};
E.BASE.md_mum=function(){return !!kin('f_mother');};
E.BASE.md_close=function(){var f=kin('f_mada_sis');return !!f&&f.rel>=70;};
E.BASE.md_earned=function(){var f=kin('f_father');return !!f&&f.rel>=70;};
[['sis','f_mada_sis',8],['rival','f_mada_sis',-9],['mum','f_mother',6],['strict','f_mother',-4]].forEach(function(a){
 E.hook('md_'+a[0],function(){var f=kin(a[1]);if(!f)return '';f.rel=clamp(f.rel+a[2],0,100);return f.name.split(' ')[0]+' '+(a[2]>0?'+':'')+a[2];});
});
E.hook('md_ford',function(){
 if(!ours()||!canonAlive(I)||WLEDGER.isDead(I)||lgSaved(I))return '';
 if(S.crisis?.past?.ford)return '';
 (S.ford??={}).warning=true;return 'Your warning reaches the scouts. The ford will be watched in year −3.';
});
E.hook('md_return',function(){
 if(!ours()||!kin('f_father')||!canonAlive(M)||WLEDGER.isDead(M)||lgSaved(M))return '';
 stSave(M);twBond(H,8);WLEDGER.setFlag('family.madara.return',true);
 return 'Madara stays beyond the year of the valley.';
});
E.hook('md_school',function(){
 if(!ours())return '';
 var f=kin('f_mada_sis'),t=f&&f.rel>=70?'Founder of the Two Fans school':'Keeper of the river school';
 S.titles=S.titles||[];if(!S.titles.includes(t))S.titles.push(t);return t;
});
function ch(from,to,t,p,d,b){return {y:[from,to],a:[3,100],same:1,t:t,p:p,d:d,b:b};}
C.couple('madara',{title:'Madara',icon:'🪭',village:'village_konoha',clan:'clan_uchiha',blood:{clan_uchiha:100},by:[-11,-9],chance:0,preVillage:true,
 blurb:'Before the village, there was a house with a red gate. Grow up with your younger sister Yura under the eyes of Madara and his brother Izuna. Who gets to decide what you inherit?',
 year:function(y){return 'Year '+y+' · age '+(-3-y)+' at the ford · '+(1-y)+' at the valley';},
 father:{id:M,rel:62},mother:{id:null,rel:80},sibs:[],cast:{F:M,U:I,H:H},gifts:{willpower:6,ninjutsu:5},
 birth:function(){return '🪭 Madara cuts a notch in the red gatepost at the height of your head. The carpenter has to crouch to see it.';},
 thread:{i:'🪭',eps:[
ch(-8,-6,'Higher than the latch','The red gate','Two little marks have appeared on the wood.',`
# height @F
Dad holds a ruler over your hair. “Feet flat.” Yura watches from the doorstep with an expression of terrible concentration. The moment he looks away she stands on the cat.
He catches her before the cat can object. “What do you two intend to be when you’re tall enough?”
> “Taller than you.” => He measures himself. He cheats a little. You saw. -> rule ; keep:tall ; bond:F+5
> Put Yura on your shoulders => Your father puts the ruler across both heads. “That counts as one very peculiar ninja.” -> rule ; keep:pair ; do:md_sis
# rule
[md_mum:Your mother adds a line above his. “That’s my record. I had a broom.”|There is one more mark above all the others.] You want to know what the top line is for.
> Call it the height of the next clan head => Yura starts practising on a stool. -> end ; keep:nexthead ; stat:willpower+1
> Ask Dad to carry you up to it => For a little while the whole camp fits inside your hand. -> end ; bond:F+5 ; keep:carried
`),
ch(-7,-5,'The little general','The practice yard','Your uncle has put a toddler in command.',`
# general @U
Izuna gives you a wooden fan. Yura gets a ladle and the right to decide when you can use the fan. Immediately she orders you to put it down.
“Your father used to do that,” Uncle says. “Then he’d sit on it.”
> Obey the order => She climbs onto your back and points the ladle at the trees. “Charge.” -> march ; keep:listen ; do:md_sis ; bond:U+4
> Take command yourself => Yura goes into opposition. She takes the entire mess tent with her. -> march ; keep:command ; do:md_rival ; stat:willpower+1
# march @U
“Your orders are to bring the pot of soup home hot.” Izuna has placed himself and a long stick between you and the kitchen.
> Offer Uncle a share => He turns the stick into a carrying pole. You learn the knot he uses. -> end ; keep:knot ; stat:intelligence+1
> Run a decoy past the gate => The sound of the ladle on the fence brings the whole camp running. The soup gets home. -> end ; keep:noise ; stat:speed+1
`),
ch(-6,-4,'The breath between','A charcoal pit','Dad has asked you to blow out a fire.',`
# coal @F
“Anyone can burn the target. Leave one blade of grass standing in front of it.”
He shows you with a single coal. The leaf of grass bends toward his hand. A line of fire runs around it and meets on the other side.
> Watch the moment he stops breathing => The flame parts where your pulse slows. He folds his arms to hide a smile. -> wind ; keep:breath ; stat:chakra_control+2 ; bond:F+4
> Try to match the size of his flame => You lose both eyebrows. “Excellent,” Dad says. “You can stop glaring at me for a month.” -> wind ; keep:blaze ; stat:ninjutsu+2
# wind
Yura has drawn a map in the ash. Little arrows show where the wind changes. She wants her name on the lesson too.
> Tell Dad how she did it => He kneels beside her. She corrects two of his arrows. -> end ; keep:map ; do:md_sis ; bond:F+4
> Memorize it before the wind changes => [md_mum:Your mother hands you the broom. “Every last arrow.”|There is ash in your hair for a week.] -> end ; stat:perception+2 ; do:md_rival
`),
ch(-4,-4,'Where the lanterns go','The river lookout','A second line of lights moves beneath the first.',`
# watch @U
Uncle has left his sandals on the bank to dry. Across the ford each red lantern has a reflection. Halfway down the line one reflection walks against the current.
Yura whispers, “Do they always do that?”
> ?map| Trace the current on Yura’s map => There is a footpath underwater. Somebody has marked it for an ambush. -> warn
> ?listen&knot/listen&noise| Follow her signal and run the alarm => You do exactly what she says. This time nobody laughs at the little general. -> warn
> Bring the sandals indoors => Izuna will need them in the morning. You put them by the fire. -> end ; keep:dry ; bond:U+4
# warn @F
“Are you certain?” says Dad. “If I sound the alarm, every outpost moves.”
> Stand by your sister’s word => By dawn a patrol has found the hidden marks. The orders change before the crossing. -> end ; keep:ford ; do:md_ford ; do:md_sis
> Tell him you only saw a light => He sends a single scout. The river takes the lanterns before the scout returns. -> end ; keep:doubt ; stat:perception+1
`),
ch(-2,-1,'A second shadow','Under the eaves','There are two cups on the step.',`
# shadow @F
[U:Izuna is talking with his mouth full about the crossing. Dad keeps interrupting to offer him more food.|Dad pours tea into both cups. One turns cold.] He asks if you would ever let Yura take your place in a fight.
> “She’d win.” => His hand stops halfway to the second cup. “He used to say that about me.” -> shade ; bond:F+5 ; do:md_sis
> “I decide where she stands.” => “Try telling her that.” He sounds tired. -> shade ; keep:order ; bond:F-3
# shade
[md_mum:Your mother takes you aside. “What if he asks you to choose between them?”|The house goes quiet.] Yura is carving a second fan to match yours.
> Carve your initials on each other’s handles => The wood slips. The two cuts join in the middle. -> end ; keep:promise ; do:md_sis ; do:md_mum
> Keep one handle blank => One day you want to decide whose name belongs there. -> end ; keep:blank ; do:md_strict
`),
ch(0,0,'The shortest speech','The first council','A chair has been carried out of the hall.',`
# seat @F
The village has a name now. Outside the meeting hall your father is trying to fit a chair through the door sideways. “They don’t need it,” he says.
[nexthead:You used to think being in charge was a matter of height.|You remember looking down on the whole camp from his shoulders.]
> Carry the other end back inside => Nobody speaks. You leave the chair at the table. -> seat2 ; keep:stay ; bond:F+5
> Tell him you want that seat one day => “Then learn who built it.” He takes you to the carpenter. -> seat2 ; keep:ambition ; stat:willpower+2
> Ask Hashirama for a hearing => [H:He orders a second chair for you.|The clerk puts your name down.] -> seat2 ; keep:hear ; bond:H+5
# seat2
Yura has written a speech. All seven words of it. “Can we go home and eat together?”
> Read her speech exactly => There is a little laughter. Eventually your father joins in. -> end ; keep:speech ; bond:F+5 ; do:md_sis
> Ask for a vote on the next patrol => By dusk you have three votes. One is your father’s. -> end ; keep:votes ; rep+3
`),
ch(0,0,'The pack under the bed','Before dawn','One pair of sandals is missing.',`
# pack
Dad left his wooden fan behind. A note lies under it. “Look after her.” [md_sis:Yura is already dressed. “He left me the same note.”|Your hand closes around the handle.]
There are fresh tracks toward the valley.
> ?md_sis&promise&speech&md_earned| Take both notes to the gate together => You catch him before the road turns. He reads his own words twice. -> wait
> ?stay&ford/md_earned&hear| Ask for one more council before he leaves => You find him on the ridge, counting the lights in the village. -> wait
> Follow the tracks alone => A patrol cuts you off. By the time the road opens, the rain has filled his footprints. -> end ; keep:follow ; trauma+4
> Stay with the family => You spend the morning mending the red gate. -> end ; keep:home ; do:md_mum
# wait @F
“What would you have me do when they refuse me again?”
> “Come home angry. We have room.” => He sits down in the mud. After a while he hands you the pack. -> end ; do:md_return ; keep:return ; heal+5
> “Go. But leave the fan with me.” => He bows as if to another commander. The path turns out of sight. -> end ; keep:ambition ; stat:willpower+2
`),
ch(3,8,'The inheritance','The courtyard','Two sealed cases. One name left blank.',`
# cases
[F:Dad breaks the seals himself. “Choose with your eyes open.”|The executor reads your father’s instructions twice.] One case holds the household seal. The other holds the practice fan, its rim black with soot.
[md_sis:Yura reaches for the seal. “I want to lead the patrol.”|Someone has left a ladle on the empty seat.]
> ?md_sis| Give Yura the seal and take the fan => [md_close:She presses her forehead against yours.|She checks the seal for a trick.] You carry the old lessons home. -> mark ; keep:fan ; do:md_sis ; stat:ninjutsu+2
> Take responsibility for the household => [md_sis:Yura calls you Chief for the rest of the week. It isn’t a compliment.|The key ring is surprisingly heavy.] -> mark ; keep:seal ; do:md_rival ; rep+4
> Open a school with the proceeds of the estate => [md_mum:Your mother names a price for the roof before the executor can object.|The carpenter still remembers you.] -> mark ; keep:school ; do:md_mum ; stat:intelligence+2
# mark
You find a child's charcoal drawing of a ladder inside the case.
> Frame it over the door => The lowest rung is exactly the height of your head on the day you were born. -> end ; item:Charcoal ladder=The first mark on the gate. ; happy+3
> Add the names of the rest of the family => The ink spreads. There is still room at the top. -> end ; do:md_sis ; heal+3
`),
ch(10,18,'A contest of fans','The district yard','A crowd has gathered at the gate.',`
# contest
[md_sis:Yura has put her name forward to train the new patrol. An instructor demands a demonstration against your household.|A young instructor wants to challenge the old ways.] A blade of grass stands in front of the wooden target.
> Enter the ring => The wind shifts just as you step across the line. -> win / loss ; fight:District instructor|spar|B
> ?breath&map| Recreate the lesson together => You take the breath. [md_sis:Yura calls the wind.|A student calls the wind.] The grass bends. The target falls. -> win
> Give the students the floor => They invent a game in which the grass wins. -> loss ; keep:pupils
# win
The instructor holds up the single green blade. There is a roar from the gate.
> Share the credit => [md_sis:Your sister accepts the appointment with a nod.|The apprentices carry the target home.] -> end ; keep:shared ; do:md_sis ; rep+4
> Challenge the district for another match => Your name goes on a slate. There is a queue behind it. -> end ; keep:champion ; stat:taijutsu+2
# loss
The instructor holds out a hand. He has ash where his eyebrows used to be.
> Ask him to stay for supper => [md_sis:Yura hands him the ladle.|Someone passes the soup.] -> end ; do:md_sis ; happy+4
`),
ch(22,45,'The top line','The old street','The carpenter wants to replace a gatepost.',`
# post
[F:Your father insists the post has another winter in it. The carpenter leans against it. It falls over.|The post gives way at the first touch. On the inside is a row of marks you never saw.] One notch for every year Dad stood by the gate watching you come home.
[md_close:Yura runs her hand along the grain. “Shall we let him win for once?”|md_sis:Your sister waits on the far side of the road.|The yard is quiet.]
> Lift it onto your shoulders => [pair:For a moment you are one very peculiar ninja again.|The weight surprises you.] -> last ; do:md_sis
> Find the smallest mark => The carpenter has to crouch to see it. -> last
# last
[school:The pupils are waiting at the new gate.|seal:You have the authority to decide.|You turn the practice fan over in your hand.] The carpenter sharpens a pencil.
> Make a threshold for the school => [md_close:Two crossed fans hang over the new door.|Every child walks over the marks on the way in.] -> end ; end:school ; do:md_school ; rep+5 ; log:The gatepost became a school threshold.
> Keep it in the family => The shortest child in the yard has the honour of making the next mark. -> end ; end:home ; happy+8 ; log:There was room for another name.
> ?ambition/seal/champion| Make a bench for the council => You leave it beside the table. This time it seats six. -> end ; end:council ; rep+8 ; log:You made room at the table.
`)]}});
})();
