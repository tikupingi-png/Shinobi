/* Four family lives. Event choices and memories belong to the existing CCHILD
   ledger. The year windows keep the children on their own historical clocks. */
(function(){
'use strict';
var E=EPISODE,C=CCHILD,H='char_hashirama_senju',T='char_tobirama_senju',I='char_izuna_uchiha',U='char_fugaku_uchiha',M='char_mikoto_uchiha',
 A='char_itachi_uchiha',B='char_sasuke_uchiha',SH='char_shisui_uchiha',MA='char_madara_uchiha';
function chapter(from,to,t,p,d,b){
  return {a:[3,100],y:[from,to],same:1,t:t,p:p,d:d,b:b};
}
function register(id,o,eps){
  var bl={};bl[o.clan]=100;
  if(o.mother){o.cast.M=o.mother;if(o.mother!==M){bl[o.clan]=50;bl.clan_uzumaki=50;}}
  o.cast.F=o.father;
  C.couple(id,{title:o.title,icon:o.icon,blurb:o.blurb,village:'village_konoha',clan:o.clan,blood:bl,by:o.by,alternate:o.alternate,chance:0,
    preVillage:o.by[0]<0,year:o.year||function(y){return 'Year '+y+' · age '+(o.pivot-y)+' '+o.when;},
    father:{id:o.father,rel:o.rel},mother:{id:o.mother||null,rel:78},gifts:o.gifts,sibs:o.sibs||[],cast:o.cast,
    birth:function(){return o.icon+' '+o.birth;},thread:{i:o.icon,eps:eps}});
}
function intervene(id,reason){
  var f=C.fam(id);if(!f||!f.alive||WLEDGER.isDead(id)||!canonAlive(id))return 'The message came too late.';
  if(lgSaved(id))return f.name+' is already safe.';
  stSave(id);WLEDGER.recordEvent({type:'family',summary:reason,meta:{saved:id},dedupKey:'legend_'+id},{silent:true});
  return f.name+' will live beyond the year you feared.';
}
E.hook('lg_roots',function(){return intervene(H,'The field hospital receives a living cell sample in time to treat Hashirama.');});
E.hook('lg_ford',function(){
 if(!C.here(I)||S.crisis?.past?.ford)return 'The warning comes too late.';
 (S.ford??={}).warning=true;
 return 'Izuna sends a scout ahead. Watch for his signal at the ford in year −3.';
});
for(const role of ['oldest','itachiTwin','older','sasukeTwin','younger'])E.BASE['sibling_'+role]=()=>uchihaKin()===role;
E.BASE.lg_older=function(){return S.age>=9;};
// Give the family a head start, but the live crisis still determines who returns.
function aid(key,pair,fn){
 var def=CRISIS.defs[key],begin=def.begin;
 def.begin=function(X){begin.call(this,X);if(C.on()&&C.pair().id===pair)fn(X);};
}
aid('decoy','tobirama',function(X){
 if(C.is('map')){X.add('lead',18);X.say('The scouts open your waterproof map. A shallow crossing buys them an hour.');}
 if(C.is('knots')){X.add('squad',12);X.say('A cord knotted at home holds the column together in the fog.');}
});
aid('massacre','fugaku_mikoto',function(X){
 if(C.is('table')){X.add('wait',18);X.say('The elders are still reading the petition that you put under the tea tray.');}
 if(C.is('alleys')){X.add('safe',14);X.say('The children know the back way to the river. They practiced it as a game.');}
 if(C.is('oath')){X.add('wait',-6);X.say('The clan takes your warning for a call to arms. A runner slips out early.');}
});

register('hashirama_mito',{title:'Hashirama and Mito',icon:'🌳',father:H,mother:'char_mito_uzumaki',rel:79,clan:'clan_senju',by:[-2,0],year:y=>'Year '+y+' · age '+(-y)+' at the founding · '+(26-y)+' when Hashirama falls ill',cast:{T:T},gifts:{stamina:6,chakra_reserve:7},
 blurb:'Grow up in a village still learning to be a village. Your father can grow a forest. Your mother knows exactly what it costs him.',
 birth:'Hashirama grows a cradle from a branch. By morning the branch has grown through the roof. Mito keeps the branch.'},[
chapter(1,5,'The house on the wrong street','A half-built lane','Your father has moved the front door again.',`
# home @F
The wall smells of pears. There is a leaf coming out of the hinge. Dad is outside, knocking politely where the door used to be.
“I thought the sun ought to get into your room first,” he calls through the wood.
> Draw him a door in charcoal => He ducks through the black outline. For years you can tell exactly how tall he was. -> hinge ; keep:door ; bond:F+4
> Tell him you would like a window instead => Sunlight falls into your lap. Three carpenters across the road start clapping very slowly. -> hinge ; keep:window ; stat:intelligence+1
# hinge @M
Mum passes you a little brass key. “Our first one. Which house does it open?”
The builders have put up so many doors that nobody remembers.
> Tie a red string through it => She offers her wrist. The two of you spend the afternoon attached. -> end ; item:First key=A red string runs through the bow. ; keep:key ; bond:M+4
> Give it to the last family still outside => They have a lock by sunset. Dad sleeps on the step waiting to see if it works. -> end ; keep:gift ; rep+2
`),
chapter(5,9,'The smallest seal','Mito’s sewing room','There is a very dangerous moth in the house.',`
# thread @M
“Perfectly ordinary,” says Mum. “Until it eats that corner of the treaty.” She gives you a brush with one hair.
The moth has chosen the line where the two clans swore to stop fighting.
> Close a circle of ink around it => You feel a tug in your wrist when the moth hits the line. Your first seal holds for three breaths. -> thread2 ; stat:chakra_control+2 ; keep:ring
> Let it walk onto your finger => It sits perfectly still. Mum changes brushes. Now she is painting the two of you. -> thread2 ; bond:M+5
# thread2
A tiny white patch of paper goes over the hole. “What word was there?”
> “Children.” => She adds it in the margin. You watch her carry it to the council herself. -> end ; keep:children ; rep+1
> “Tomorrow.” => “We keep putting things off until then.” Her hand rests over yours on the brush. -> end ; bond:M+4
`),
chapter(8,12,'Three ugly trees','West training field','A training post has begun to flower.',`
# field @F
Your father has planted three crooked saplings. “One grew from my hand. One grew from a seed. One I bought because the lady selling it was cold.”
You have been trying all morning to make wood come out of your palm. So far you have produced sweat.
> Look under the roots => Only the bought tree has a loop of twine. It is cutting into the bark. -> root ; keep:root ; stat:perception+2
> Ask whether he is disappointed => “Horribly. I paid for a plum tree. These are all pears.” He leaves his muddy hand in yours. -> root ; bond:F+6
# root @F
“Pick the tree that needs you.” [root:You already know which.|The leaves of one have started to curl.]
> Loosen the twine with a thread of chakra => A strand at a time, until you can feel water moving underneath. -> end ; stat:chakra_control+2 ; keep:sap
> Do it with a knife => He snorts. “Took me six years to think of that.” -> end ; stat:speed+1 ; bond:F+2
`),
chapter(11,15,'A chair for nobody','Council gallery','An empty seat has a vote.',`
# bench @T
Your uncle has laid out votes in black and white stones. At the end is one empty chair. On the back, under fresh varnish, you can make out the mark of a fan.
“Your father insists somebody sit here and disagree with him.”
> Take the seat => Three heads turn. The chair squeaks for what seems like a whole winter. -> case ; keep:seat ; stat:willpower+1
> Fetch a child from the street => She puts both feet on the desk. Your uncle gives her a pen. -> case ; rep+2
# case
The motion is to close the western gate after dark. The last ferry arrives half an hour later.
> Draw a lamp on the ferry schedule => Your uncle writes the price of oil beside it. The vote changes by one. -> end ; keep:lamp ; stat:intelligence+1
> Offer to take the first watch => By midnight you know the names of everyone who works the late shift. -> end ; rep+3
`),
chapter(14,18,'What comes through the gate','The last ferry','Somebody has cut the mooring rope.',`
# crossing
[lamp:In the lamplight you see the severed rope.|]The ferry swings broadside. A masked raider rides the loose rope towards the passengers. The ferryman has one good arm and needs both.
> Intercept the raider => You plant both feet on the rail. -> won / lost ; fight:Ferry raider|mission|C
> Brace the rope with your shoulder => The boat comes around slowly. Behind you, someone else takes the blow. -> lost ; hp-3
# won
The passengers haul you in. A medic is trying to keep a case of glass slides dry.
> Carry the case to the hospital => The medic shows you how to keep a leaf alive between two panes. -> end ; keep:glass ; stat:chakra_control+1
> Ride back with the ferryman => He teaches you the channel by the feel of the water through the hull. -> end ; stat:perception+2
# lost
You wash up on the mud bank. The ferryman is counting heads. He starts again when he gets to you.
> Help with the count => There are enough. Your knees give way. -> end ; heal+3
`),
chapter(18,22,'A small lie','The back stairs','Your father has forgotten how to climb stairs.',`
# stairs @F
There is a chair on every landing. Dad says they are for visitors. Halfway up he sits on each one.
“Don’t tell your mother.” Downstairs a chair scrapes. She has been listening.
> Ask him to show you his hands => The cuts close as you watch. The fingertips stay grey. -> stairs2 ; keep:hands ; bond:F+3
> Sit on the next step => He stops pretending to look at the view. For once you walk home slower than he does. -> stairs2 ; bond:F+5
# stairs2 @M
“The hospital needs something to compare with the sick cells. Something that grew before he got tired.”
> Look for a sprout on your old house => [door:The charcoal line is still there.|A square of sunshine lies on the floor.] A green thread curls beneath the hinge. -> end ; keep:sample ; stat:perception+1
> Keep his confidence => You hear the chairs being moved closer together that night. -> end ; keep:silence ; bond:F+4
`),
chapter(23,25,'The journey of a leaf','Field hospital','They need a living sample before sunrise.',`
# rush
The ward is quiet. [sample:The sprout from the hinge shivers in a wet cloth.|You bring a cutting from the oldest tree in the yard.] A medic asks if you can keep a single cell alive on the way across the flooded valley.
> ?sample&glass/sample&sap| Prepare the sample yourself => The two panes slide into place. One green point keeps moving between them. -> save
> Take the high road through the blockade => A mercenary steps out where the road narrows. -> save / rest ; fight:Blockade captain|mission|A
> Spend the night at the bedside => You count each breath until you fall asleep. -> rest
# save
The medic turns the slide towards the lamp. “Alive. We can work with this.”
> Give the ward permission to proceed => The first sign of recovery is a root forcing its way up through a very expensive floor. -> end ; keep:cure ; do:lg_roots ; bond:F+6
# rest
The road closes before a second sample can get through.
> Write down the procedure => The next team will know where the hours went. -> end ; stat:intelligence+2 ; keep:journal
`),
chapter(27,30,'Clear the office','The tower','The next Hokage needs a desk.',`
# office
[F:Your father is supposed to be resting. There is fresh mud on the windowsill.|Nobody has watered the little trees since the funeral.] Somebody has labelled a drawer UNFINISHED. It contains every petition the council turned down.
> Take the drawer home => You find a ferry timetable nestled between two plans for hospitals. -> work ; keep:desk
> Carry it to the public steps => A line forms before you can get the drawer open. -> work ; rep+2
# work
The first request is for a door wide enough for a stretcher.
> Take measurements yourself => You find charcoal in the pencil tray. The wall remembers your hand. -> end ; keep:builder ; stat:intelligence+1
> Teach the clerk to hear appeals => He brings another drawer out from under his coat. -> end ; rep+3
`),
chapter(31,35,'The bottom drawer','Academy steps','A pupil is carrying a tree in a soup pot.',`
# pot
The pupil cannot make the seedling grow with chakra and has decided that this disqualifies her from the Academy.
“Did you ever make one grow?”
> Tell her about the three ugly trees => She searches for string under the roots before you can finish. -> walk ; keep:teacher
> Tell her about the ferryman => By the end she is making waves in the soup pot. -> walk ; stat:willpower+1
# walk
She wants to know whether the First Hokage ever failed a test.
> Show her the drawer => The two of you carry it between you. -> end ; rep+3
> Hand her the brush => “Set him one.” She spends an hour composing an impossible question about fractions. -> end ; happy+4
`),
chapter(38,60,'The right street','Your first home','A new family has bought the house.',`
# keys
[key:You untie a faded string from the brass key.|The new owner has kept the first key.] A leaf is coming out of the hinge again. [F:An older man outside is pretending he has never seen this door.|On the other side of the door you can almost hear a patient knock.]
> Knock where the wall used to be => A small voice inside tells you to use the window. -> part
> Oil the hinge one last time => Inside, someone is teaching a child to count to three. -> part
# part
[teacher:Your old pupil has brought a tree in a soup pot.|The builders ask where to plant the new pear tree.]
> Plant it beside the public road => In autumn the first fruit goes to a family waiting for a house. -> end ; end:road ; rep+6 ; log:You left a tree for the next family.
> Save a cutting for home => By morning it has grown through your roof. You keep the branch. -> end ; end:home ; happy+8 ; log:You kept the branch.
`)]);

register('tobirama',{title:'Tobirama',icon:'🌊',clan:'clan_senju',by:[9,11],pivot:32,when:'at the peace talks',father:T,rel:61,cast:{H:H,R:'char_hiruzen_sarutobi'},gifts:{intelligence:6,chakra_control:6},
 blurb:'Your father measures everything, including how long he can stay for breakfast. Your mother keeps the ferry books. One day both sets of figures matter.',
 birth:'Your mother enters three names in the ferry register. Tobirama corrects the number of fares to two. You travel free.'},[
chapter(12,16,'Forty seconds','The washstand','Dad has timed you putting your socks on.',`
# socks @F
“Forty seconds.” Your father writes it down. “A pursuer would catch you.”
He tries it himself. He is still wearing his sandals. You decide to see how long it takes him to notice.
> Start counting aloud => At thirty he looks down. His ears turn a little pink. -> slate ; keep:count ; bond:F+4
> Help him with the buckle => “A teammate,” he concedes, “changes the calculation.” -> slate ; keep:team ; bond:F+3
# slate
He offers you the chalk. “What shall we measure tomorrow?”
> How long you stay for breakfast => He sets the alarm ten minutes earlier. -> end ; keep:breakfast ; happy+3
> How far we can run together => At sunrise there are two pairs of socks waiting by the door. -> end ; stat:speed+1
`),
chapter(15,18,'A teaspoon of river','The landing','Your first lesson is to spill nothing.',`
# spoon @F
One teaspoon. A whole river to replace it. Dad watches you cross a rocking plank.
“Make the water stick to the spoon.” He puts his hands behind his back. “You can stop glaring. That part is optional.”
> Steady it with chakra => You feel the surface bend and hold. -> cup ; keep:water ; stat:chakra_control+2
> Freeze your wrist => The water leaps up your nose. The second try goes better. -> cup ; stat:willpower+1
# cup
He tips his own spoon into an empty cup. It is the only water he has gathered in an hour.
> Give him yours too => “There. Enough for tea.” One swallow each. -> end ; bond:F+5
> Ask to go again => He agrees. Long after sunset both of you are still at it. -> end ; stat:ninjutsu+2
`),
chapter(18,21,'The ferry book','A desk under the stairs','One man crosses the river twice in a minute.',`
# book
Your mother hands you the passenger list. “Your father swears he paid both times. Where did he get off?”
You remember a black mark under the seat. The same mark is on his desk upstairs.
> Copy it on a scrap of paper => The paper stays where it is. The book falls open at a page marked Returning. -> mark ; keep:mark ; stat:intelligence+1
> Wait by the seat => You blink. You have missed him. There is warm tea in your hand. -> mark ; stat:perception+2
# mark @F
“Anyone can imagine arriving,” he says. “Tell me what you would do if you found somebody standing there.”
> Mark a second landing => He draws a small circle around your answer. -> end ; keep:backup ; stat:intelligence+2
> Wait for the passenger to move => “Good. People matter more than speed.” -> end ; bond:F+4
`),
chapter(20,24,'The extra place','A bench by the Academy','A student has eaten your lunch.',`
# bench
Hiruzen has a fish bone caught in his teeth. He denies ever having seen a fish. You offer him a mirror.
“Your father said to wait for him here. I was hungry.”
> Split the remaining rice => He gives you half the fish back, wrapped in a test paper. -> paper ; keep:share ; bond:R+6
> Challenge him for the last plum => He bows with infuriating politeness. -> plum / paper ; fight:Academy sparring partner|spar|C
# plum
Your opponent rolls off the bench. The plum rolls after him.
> Divide it anyway => A good story for lunch tomorrow. -> paper ; stat:taijutsu+2 ; bond:R+3
# paper
On the back of the paper he has written a list of questions he is afraid to ask your father.
> Add your own and sign both names => “Does he ever say he’s scared?” -> end ; keep:ask ; bond:R+5
> Slip it under the office door unsigned => Next week the whole class gets a lecture on fear. -> end ; rep+2
`),
chapter(23,26,'The locked shelf','Research annex','A forbidden page has your handwriting on it.',`
# lab @F
On the shelf you find a copy of your childhood exercise. Somebody has replaced the word passenger with the word body.
“The dead have no say in how we use them,” your father says. “That is why this door was locked.”
> Demand a second lock => The next morning you find a locksmith waiting outside. -> limit ; keep:lock ; bond:F-3
> Ask how to undo the technique => He brings you a blank sheet. “That would be worth knowing.” -> limit ; keep:release ; stat:intelligence+2
# limit
In the margin he has drawn the outline of a hand. He has counted all five fingers twice.
> Keep only the counterseal => You burn the working notes and memorize the release. -> end ; stat:chakra_control+2 ; keep:counter
> Return the sheet => It goes into the cabinet with the other things he wishes he had never begun. -> end ; bond:F+4
`),
chapter(27,30,'A very wet map','Upstream of the mill','Your father has washed all the roads away.',`
# river @F
“Rain,” he explains, pouring a second bucket over the map. “What survives it?”
[water:You feel the pull of each drop as it slides off the page.|The ink runs over his knuckles.]
> Press the route into waxed cloth => A crease travels from the bridge to a hidden ford. -> road ; keep:map ; stat:perception+2
> Memorize it => Close your eyes and the river is still there. -> road ; stat:intelligence+2
# road
He points at the bridge. “It’s gone. Your last teammate can’t swim.”
> Mark the cord at arm’s length => “Good. No one lets go until everybody is across.” -> end ; keep:knots ; bond:F+3
> Practice carrying a passenger => You take turns. He complains that you have grown. -> end ; stat:strength+2
`),
chapter(30,31,'Departure board','The south gate','One line on the board has no return time.',`
# gate @F
Your father has chalked in the departure of the delegation to the Land of Lightning.
[breakfast:He stayed for breakfast today. You know why now.|He keeps rubbing one thumb clean with the other.]
> Ask who gets left behind if the mission fails => “The person responsible for getting everyone else home.” -> gate2 ; keep:question
> Put the chalk into his hand => He writes “late” in the empty space. -> gate2 ; bond:F+4
# gate2
He inspects the cord round his pack. The knot slips at one touch.
> ?backup| Slip in a second landing diagram => He studies the reserve route, then nods. -> end ; keep:map ; bond:F+3
> Tie a knot for each person going => He counts again and makes you add one for him. -> end ; keep:knots
> Tell him you will wait => “Then wait somewhere warm.” -> end ; happy+2
`),
chapter(33,36,'Last crossing','The ferry office','There is one outstanding fare.',`
# fare
[F:Dad stands at the window, looking through his pockets for exact change.|Your mother has left a line open for a passenger who never made it home.]
[knots:Under the desk you find a length of cord. Every knot is still there.|The boat bumps the boards.]
> Close the register => The weight of the cover startles you. -> account ; keep:closed
> Leave the line open => [F:“Pay me tomorrow.”|You need a little more time.] -> account ; keep:open
# account
A child on the bank calls for the boat. Her purse has a hole in it.
> Pay her fare => It comes to exactly the amount outstanding. -> end ; rep+3
> Ask her to help with the ropes => She works her way across. Next time she brings a friend. -> end ; stat:willpower+1
`),
chapter(36,41,'Delete the last line','The annex','An apprentice requests access to the locked shelf.',`
# permit
The application is perfect. The last line reads, “On failure I accept sole responsibility.”
[ask:For a second you remember how hard it was to sign two names.|The apprentice is trying to look older than she is.]
> Add your own name => She lets out a breath. -> permit2 ; keep:mentor
> Ask who might be hurt => She begins a fresh list. It goes to three pages. -> permit2 ; stat:intelligence+1
# permit2
“Who signed his first application?” she asks.
> Open a school for counterseals => [counter:The first lesson is already in your hands.|You ask for a year to prepare.] -> end ; keep:school ; rep+3
> Seal the shelf for good => You hang the key above the ferry desk. -> end ; keep:shut ; heal+4
`),
chapter(43,70,'Forty-one','A small kitchen','A child is struggling with a buckle.',`
# timer
A clock ticks on the washstand. [count:You know exactly how long this should take.|You can hear somebody counting in the hall.]
A little voice says, “You’re watching. I can’t do it if you’re watching.”
> Stop the clock => In the quiet, the buckle clicks. -> kitchen
> Take your own shoes off => You lose the race by a second. -> kitchen
# kitchen
[F:Your father is at the table, his watch face down.|The watch rests beside the empty chair.] The kettle boils.
> Take as long as you like over breakfast => The hands of the clock stay perfectly still. -> end ; end:time ; happy+8 ; log:You gave the family a morning without a clock.
> Walk the child to class => [school:Today you teach the release.|You carry the satchel.] At the gate you wait until the child turns to wave. -> end ; end:teacher ; rep+6 ; log:You taught the journey home first.
`)]);

register('izuna',{title:'Izuna',icon:'🪶',father:I,rel:81,clan:'clan_uchiha',by:[-9,-8],pivot:-3,when:'at the battle of the ford',cast:{U:MA},gifts:{speed:5,perception:5},
 alternate:{by:[-19,-15],tl:{
   char_izuna_uchiha:[-37,-3],char_madara_uchiha:[-40,1],char_tajima_uchiha:[-62,-6],
   char_hashirama_senju:[-40,26],char_tobirama_senju:[-36,32],char_butsuma_senju:[-62,-6]
 },blurb:'Alternate timeline · The brothers and their Senju rivals were born a decade earlier. You can take the field at the ford or help from camp.'},
 year:y=>'Year '+y+' · age '+(-3-y)+' at the ford · '+(y<=-15?'Battlefield or camp':'Camp signals'),
 blurb:'Original timeline · Before the villages, your family runs messages by kite. Your uncle Madara never misses a signal. You have a few short years to learn them all.',
 birth:'Your father inks a little fan on the tail of a kite. By nightfall every outpost knows you have arrived.'},[
chapter(-6,-5,'A crow with string','The camp behind the cedars','Somebody has stolen the sky.',`
# kite @F
The sky has got caught up a tree. Dad is underneath it, tugging a string. “You asked for a crow,” he says. “This is a very good crow. It never needs feeding.”
The paper bird has one blue wing and a pair of alarmingly familiar eyebrows.
> “It looks like Uncle!” => Dad lies down in the grass and laughs until the string slips through his fingers. -> tail ; keep:crow ; bond:F+5
> ?!lg_older| Climb onto his shoulders => You can see the river glinting between the tents. -> tail ; stat:perception+1
> ?lg_older| Take the high branch and cut the line => From the crown you can see both banks of the river. -> tail ; stat:perception+1
# tail
Madara returns the string with three knots in it. “If the river rises, pull three times.”
> Try it now => Your uncle turns round at once, halfway up the hill. -> end ; keep:three ; bond:U+4
> Put the knots against your cheek => Rough, smooth, rough. You could find them in the dark. -> end ; keep:feel ; happy+2
`),
chapter(-5,-4,'Red means rain','A watch fire','A lookout has made a mistake.',`
# rain @U
Madara holds up two strips of cloth. One means rain. One means the ford is watched. In the firelight they look exactly alike.
“Good,” he says when you tell him. “I was beginning to think it was only me.”
> Cut a notch in the dangerous one => “Which way round?” You cut both ends. -> cloth ; keep:notch ; stat:intelligence+1
> Ask for a bell instead => He rummages through the tack and finds a tiny brass one. -> cloth ; keep:bell ; bond:U+3
# cloth @F
[lg_older:Your watch is ending. Dad comes to take over.|Your father has come to fetch you.] He holds the strips behind his back and lets you choose a hand.
> Show him the new signal => He makes the other lookouts learn it before bed. -> end ; keep:taught ; bond:F+5
> Keep it between you and Uncle => You see a rare smile in the dying fire. -> end ; bond:U+6
`),
chapter(-4,-4,'Upstream','Home camp','There is a light under the water.',`
# ford
Your father’s patrol will leave at dawn. Under the ford, a square of paper shines blue each time the water parts. [lg_older:Your squad is still asleep.|Your mother is boiling bandages.] Nobody else looks up.
> ?taught&notch/taught&bell| Fly the warning from the cooking tent => The signal you showed Dad goes up over the pots. -> turn
> ?three/feel| Pull the cord three times => [three:Your uncle turns round as he did that first day.|Your fingers find the knots.] He sees where you point. -> turn
> Fetch the nearest sentry => He sees only the moon. By morning your father’s sandals are gone. -> late
# turn
The patrol waits. Dad kneels to show you what a transport mark looks like. It is the shape under the water.
> Make him promise to take another road => He scratches a second crossing on your map. “If I see that mark again, we turn.” -> end ; keep:warning ; do:lg_ford ; bond:F+6
# late
The kettle has boiled dry. A grown-up lifts you down from the fence.
> Wait where he can see you => For the first time, your mother lets you sit up all night. -> end ; keep:watch ; trauma+3
`),
chapter(-2,-1,'The spare sandal','A wet afternoon','Uncle is sewing leather.',`
# sandal
[F:Dad limps when he thinks nobody is looking. He keeps wearing through the left sole.|Your mother brings down the sandals that came back without him.]
[U:Madara has put six stitches in the wrong place.|There are six crooked stitches in the leather.]
> Unpick the stitches => A folded slip of paper falls out. -> name ; stat:perception+1
> Put the pair on => Your toes find a slip of paper. Dad’s letters are larger than you remembered. -> name ; happy+1
# name
On one side, a list of the men from the patrol. On the other, the names of their children.
> Learn every name => At the next camp you know who needs a place at the fire. -> end ; keep:names ; rep+3
> Save the list in the kite => The crow flies a little crooked from then on. -> end ; keep:list
`),
chapter(-1,1,'The other bank','On a gravel bar','A child waves the wrong colour.',`
# flag
A Senju child stands across the water. A length of red cloth twists round a stick. [notch:There are no notches in the ends.|There is no bell.] The child has a torn sleeve.
> Wave back => A second child comes out of the reeds. Then a third. -> bank ; keep:wave
> Fetch an adult => Your mother sets her basket down. “All right. You hold the bandages.” -> bank ; keep:bandage
# bank
One of them has a fishhook through a cuff. You have a pair of scissors.
> Send the scissors over by string => They send back a silver fish made of paper. -> end ; keep:fish ; item:Silver fish=A promise across the river.
> Cut a new patch from the signal cloth => They wear your warning safely home. -> end ; rep+2
`),
chapter(1,4,'The blank square','On the green','Someone has drawn a settlement on a blanket.',`
# map
[lg_older:The patrol leaders ask you to lay out the roads.|The grown-ups are moving little houses made of bark around on the blanket.] A space by the river is still empty.
[F:Your father puts one finger on the space. “Yours.”|Your mother passes you the piece Dad carved for you.]
> Set a school between the two banks => The little houses all face the same way for a moment. -> bridge ; keep:school
> Build a shelter beside the ford => [names:You know who to put there.|It has room for children from both sides.] -> bridge ; keep:shelter
# bridge
An elder complains that the map makes it too easy to cross.
> Fetch the silver thread from the kite => You lace the edges together. “Then give us a bridge.” -> end ; keep:bridge ; rep+3
> Roll the blanket up => You carry the whole settlement under one arm. -> end ; stat:strength+1
`),
chapter(5,9,'Smoke without a fire','The old practice ground','You have one match left.',`
# spark
[F:Dad holds out his ring finger. “Stop the flame just here.”|The lesson in Dad’s field book ends with a drawing of a hand. A ring marks where the flame should stop.]
Your first breath produces a cloud of grey smoke and a very offended beetle.
> Try with less chakra => The flame stands still like a little flag. -> heel ; stat:chakra_control+2
> Try a moving target => A falling leaf turns to ash before it lands. -> heel ; stat:ninjutsu+2
# heel
Somebody steps on a twig behind you. The young scouts have been watching from the fence.
> Show them the false starts => It takes all afternoon. The beetle leaves. -> end ; keep:tutor ; rep+3
> Challenge the quickest scout => Two shadows overlap. -> pass / trip ; fight:Quick-footed scout|spar|C
# pass
You stop a finger’s width from the scout’s hand.
> Bow => For an instant you know exactly why Dad drew that ring. -> end ; stat:speed+2
# trip
Your heel finds an old tent peg.
> Ask for the trick => Your opponent puts the peg back for tomorrow. -> end ; stat:perception+1
`),
chapter(10,14,'The family version','The records room','Two pages tell different stories.',`
# ink
[F:The official record says your father died at the ford. He is outside looking for his reading glasses.|The official record says your father died alone. An old ferryman has come to say he held his hand.]
In the margin is the name of the person who wrote it. Someone from your own clan.
> Take testimony under oath => The ink takes an age to dry. -> ink2 ; keep:witness ; stat:willpower+1
> Ask for a private account => You take down every hesitation as carefully as every word. -> ink2 ; keep:private
# ink2
“Who gets to read this?”
> Give a copy to both families => The first reply begins, “We remember the water too.” -> end ; keep:shared ; rep+4
> Keep it at home => You tuck it into the sandal with the crooked stitches. -> end ; happy+3
`),
chapter(15,22,'A place on the bank','Where the river turns','A stranger knows your kite.',`
# visit
[fish:The stranger folds a silver fish from the wrapper of your lunch.|The stranger shows you an old scar where a fishhook caught a sleeve.] “Do your people still use the crossing?”
The river has moved. The embankment is beginning to give.
> Cut loose the flood gates => The water tears a new channel through the gravel. -> repairs ; stat:strength+2
> Organise a bucket line => Four old enemies, then twenty, then so many that the bank is warm with feet. -> repairs ; rep+3
# repairs
A strip of red cloth floats past. You both reach for it.
> Tie it on the new marker => You tie a knot each. A third goes to the next traveller. -> end ; keep:marker
> Give it to the stranger => They carry it home in a pocket over their heart. -> end ; heal+4
`),
chapter(25,49,'The third knot','A tent above the river','There is a crow in the pear tree.',`
# crow
A paper bird has caught by one wing in the branches. [crow:The eyebrows are unmistakable.|The blue paper is new.]
[F:Your father laughs from somewhere behind you.|You catch yourself listening for your father’s laugh.]
> Climb up and cut the string => A dozen children cheer from the far bank. -> fly
> Call for a longer ladder => Half the camp arrives to argue about the angle. -> fly
# fly
[shared:The children know both accounts of the crossing.|They ask what happened at the ford.] In your hand are the two ends of the string.
> Teach them the signal => Years later three tugs will still bring somebody running. -> end ; end:watch ; rep+6 ; log:You taught both banks the warning.
> Show them how to draw the eyebrows => On the next windy day thirty Madaras rise above the river. -> end ; end:sky ; happy+8 ; log:You gave the children the sky.
`)]);

register('fugaku_mikoto',{title:'Fugaku and Mikoto',icon:'🏮',father:U,mother:M,rel:60,clan:'clan_uchiha',by:[56,63],cast:{I:A,SAS:B,H:SH},gifts:{genjutsu:5,perception:5},
 blurb:'Three children, one police household. Train with Itachi, look after one another and decide what to do when the adults stop speaking freely.',
 year:function(y){return 'Year '+y+' · '+(y<57?'Oldest child':y===57?'Itachi’s twin':y<62?'Between Itachi and Sasuke':y===62?'Sasuke’s twin':'Youngest child')+' · age '+(70-y)+' on the night of the clan';},
 sibs:[{id:A,by:57,born:'Your brother Itachi is here. He refuses to let go of your sleeve.'},{id:B,by:62,born:'Your brother Sasuke is here. He has opinions about the temperature of the bath.'}],
 birth:'Mikoto asks for a clean towel. Fugaku comes back with a stack of eleven, sorted by size.'},[
chapter(59,66,'The red half','Beside the laundry','The crest has run in the wash.',`
# wash @M
One sleeve of Dad’s uniform is pink. “A very distinguished colour,” your mother says. “Shall we let him find out at work?”
[I.older:Itachi is tall enough to reach the clothesline without standing on the tub.|Itachi has dragged the tub under the line. It wobbles.]
> Hide the sleeve in your shirt => Itachi takes the other sleeve. For six steps the two of you are the chief of police. -> shirt ; bond:I+5 ; keep:chief
> Ask Mum for a needle => Your first stitch goes through her cuff. “Then I shall have to stay here with you.” -> shirt ; bond:M+4 ; keep:stitch
# shirt @F
Your father fills the doorway. He inspects the damage.
> Tell him you did it => “Did you, now?” The corner of his mouth gives him away. -> end ; bond:F+5 ; keep:truth
> Salute => He salutes back with the pink arm. Itachi hiccups trying to keep quiet. -> end ; happy+4
`),
chapter(62,67,'The wide target','Practice yard','Itachi has drawn a circle around the shed.',`
# aim @I
“Hit anywhere inside that.” You protest that the whole shed will count. “It will. I’ve seen you throw.”
He hands you a wooden kunai. “Try watching the shadow. The real one always goes first.”
> Wait until he moves => The kunai lands in the shadow of his foot. He looks pleased, then very serious. -> show ; stat:perception+2 ; bond:I+3
> Hit the shed => A broom falls out. A second broom falls on top of it. “Very thorough.” -> show ; stat:taijutsu+1
# show @H
Shisui leans round the corner holding a third broom. “Anyone want to know how I got behind you?”
> Watch him do it again => The trick is the pause before the first step. -> end ; stat:speed+2 ; bond:H+5 ; keep:pause
> Make both of them help sweep => Your mother finds three perfect circles in the dust. -> end ; bond:I+4 ; bond:H+4
`),
chapter(64,68,'The shortcut','The back alleys','Sasuke insists on leading.',`
# race @SAS
[SAS.older:Your brother says being older means he knows the way.|Sasuke has decided that today he gets to be eldest.] The path he has picked ends in somebody’s kitchen.
The cook hands out two dumplings and points you towards the river.
> Make a game of finding every way out => Behind the dye shop is a gate with a latch even a small child can reach. -> chase ; keep:alleys ; bond:SAS+5
> Take the main street and count the patrols => Every second pair has been posted twice. You remember their faces. -> chase ; keep:patrols ; stat:perception+2
# chase
“Bet I can get home first.”
> Run beside him => At the doorstep you contrive a tie. He spends dinner demanding a rematch. -> end ; bond:SAS+5
> Teach him Shisui’s first step => [pause:He vanishes on the third try.|He falls over. So do you.] -> end ; stat:speed+1 ; keep:step
`),
chapter(66,68,'An extra cup','Under the floorboards','A meeting is being held under your bedroom.',`
# floor @F
Through a crack in the floor you see your father setting out cups. You hear “coup” and “by the end of summer” and then, very clearly, your own name.
Your mother finds you lying flat on the boards.
> Ask her who the empty cup is for => “Someone from the tower, if they ever come.” -> letter ; bond:M+4 ; keep:cup
> Walk down and ask Dad what he wants => “A street you can live on.” You tell him you already have one. -> letter ; bond:F-3 ; stat:willpower+1
# letter @M
She lays three clean sheets before you. “Choose your words before somebody chooses them for you.”
> Ask the elders and the village to sit together => She slides the petition beneath the tea tray. -> end ; keep:table ; bond:M+3
> Warn the clan about the patrols => Dad asks you to leave the room. When you do, he calls the guard. -> end ; keep:oath ; bond:F+5
> Take a warning to the tower => You learn which door stays open after dark. -> end ; keep:report ; rep+3
`),
chapter(68,69,'Before the lamps','The veranda','Itachi is folding and unfolding a towel.',`
# porch @I
[sibling_oldest:“I used to let you take the blame because you were the eldest. I can’t ask that of you again.”|sibling_itachiTwin:“Remember how we used to swap places at supper? I wish we could swap for five minutes tonight. I want to know what you see.”|sibling_older:“If he asks, tell him yourself. I know how often I’ve made you carry words between us.”|sibling_sasukeTwin:“Sasuke says you two tell each other everything. I’m counting on it.”|sibling_younger:“They sent you to bed. Good. That means no one will look for you out here.”]
[H:Shisui has left a wet footprint on the veranda.|There is only one pair of sandals at the door.] Itachi folds the towel once more. “If I asked you to take Sasuke away for a while, would you ask me why?”
> “Every step of the way.” => He looks up for the first time. “Good.” -> towel ; keep:ask ; bond:I+5
> “Only if you came too.” => He folds the towel into a square so small it almost disappears. -> towel ; keep:stay ; bond:I+3
# towel
[chief:For a second you remember how it felt to share a uniform.|He puts the towel in your hands.] Behind you, someone is lighting the lamps.
> Show the neighbourhood children the river path => The smallest ones rehearse the latch until they can lift it in the dark. -> end ; keep:alleys ; bond:SAS+4
> Ask Itachi to carry a petition => He reads it twice and slips it into his sleeve. -> end ; keep:table ; bond:I+4
> Keep watch by the door => The first warning will be yours to give. -> end ; keep:watch ; stat:perception+2
`),
chapter(71,73,'Count the towels','The morning wash','You make a mistake with the number of people.',`
# count
[F:Your father is hanging out a uniform with a pink cuff.|The hook for the police uniform has pulled loose.] [M:Mum puts a cloth in your hand. “One corner each.”|You have to fold the big sheets on your own.]
[alleys:A child on the street lifts an imaginary latch as a greeting.|The path down to the river is quiet.] Sasuke is counting the towels. He keeps getting a different number.
> Count with him => You take it slowly. A name for each one. -> wash2 ; bond:SAS+6 ; keep:counted
> Let him be angry => “There ought to be more,” he says. You let him finish. -> wash2 ; stat:willpower+1
# wash2
There is a single red thread running through the white.
> Mend the loose hem => [stitch:This time you miss the cuff.|Your fingers remember the motion.] -> end ; heal+5 ; keep:mend
> Wear the thread around your wrist => The colour stains your skin. -> end ; keep:thread ; stat:willpower+1
`),
chapter(73,76,'A rematch','Practice yard','There is fresh paint on the shed.',`
# rematch
[SAS:Sasuke holds out a wooden kunai. “Same rules?”|A small hand has left a wooden kunai under the eaves.] Somebody has shrunk Itachi’s circle down to the size of a coin.
> Accept the yard challenge => A training partner steps into the circle. -> win / lose ; fight:District challenger|spar|B
> Widen the circle for the youngest pupils => The first throw knocks over a broom. -> lose ; keep:pupils
# win
The coin drops out of the paint. A quiet voice says, “Again.”
> Give away the coin => The next challenger pockets it before you can change your mind. -> end ; bond:SAS+5 ; stat:taijutsu+2
# lose
You stand among the brooms, surprised to find yourself laughing.
> Take the first turn sweeping => Soon there are three circles in the dust again. -> end ; bond:SAS+4 ; heal+3
`),
chapter(76,79,'The other copy','Police archives','Your handwriting turns up in a report.',`
# files
[table:The petition has two sets of thumbprints.|oath:The watch list is marked in Dad’s hand.|report:Someone kept the warning you left at the tower.|A sheet from the tea tray is folded between reports.]
The clerk will let you take one copy. There is a name in the margin that never appeared in the public account.
> Ask for the witnesses first => You spend the evening knocking on doors. -> copy ; keep:witness ; stat:intelligence+1
> Take it straight to the family => [I:Itachi takes a long time to turn the page.|You put a copy in an envelope for Itachi.] -> copy ; bond:I+4
# copy
A line at the bottom reads “To be destroyed after reading.”
> Keep it under seal for the children => The wax takes the shape of the fan. -> end ; keep:record ; stat:chakra_control+1
> Read the names aloud on the steps => The clerk listens from the open window. -> end ; keep:public ; rep+3
`),
chapter(80,85,'The spare key','An empty kitchen','Someone has left a note on the table.',`
# note
[SAS:Your brother has written three words. “Is it safe?”|You recognize Sasuke’s old handwriting. “Is it safe?”]
You try six replies before you realize you are writing on the back of a ferry schedule.
> “You can come back.” => You put the address at the bottom, just in case. -> key ; keep:invite ; bond:SAS+6
> “I don’t know. I’ll come with you.” => You pack the smallest bag you own. -> key ; keep:walk ; bond:SAS+6
# key
[F:Dad still keeps a key under the pot.|A key lies under a broken pot.] It still turns.
> Make a copy => You wrap it in a towel and keep it for the next visit. -> end ; keep:copy ; heal+4
> Leave the door unlocked => You spend the evening within earshot of the gate. -> end ; rep+2
`),
chapter(86,110,'Three places','The old street','A child wants to know why the sleeve is pink.',`
# sleeve
There is a uniform in a glass case. The label is long and very serious. A child points at the pink cuff.
[truth:You remember taking the blame.|You remember Dad raising his hand in salute.] For the first time in years, it seems possible to tell the story all the way through.
> Start with the wash => By the time you get to the eleven towels the child is in stitches. -> last
> Start with the three children => [counted:You give each one a name.|You draw three circles.] The child asks which one is you. -> last
# last
[public:The names you read aloud are on a plaque outside.|record:The sealed copy is in your pocket.|The clerk brings you a blank label.] There is room beneath the uniform for a few words.
> “This is where we learned to stand together.” => You open the old practice yard to anyone who can hold a broom. -> end ; end:yard ; rep+6 ; log:The family yard became a school.
> “This belonged to our dad.” => Underneath you sign three names, in birth order. -> end ; end:family ; happy+8 ; log:Three names under the fan.
`)]);
})();
