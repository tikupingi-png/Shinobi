/* The eight masters (kind `mentor`, apprentice.js). Every one of them has a trial of their own, a technique, and two directions you can take it in (a and b).
   The people are canon. The versions you make yourself are not, and the game says so: they carry your name. */
(function(){
  var K={};
  function M(id,d,s){d.scenes=Object.keys(s).map(function(k){return {id:k,stage:k,t:s[k][0],p:s[k][1],w:k==='alone'?{}:{M:'mentor'},b:s[k][2]};});K[id]=d;}

/* ================= Tobirama Senju: measure it first ================= */
M('tobirama',{title:'Tobirama’s apprentice',icon:'🌊',nm:'Tobirama',who:'tobirama_senju',from:5,stat:'chakra_control',tech:'sg_ftg_mark',
  text:'He writes everything down, and he has no patience for people who guess.',
  a:{t:'Second Footprint',na:'chakra',sh:'flash',aim:'spur'},b:{t:'Standing Water',na:'water',sh:'thread',aim:'hold'}},{
ask:['The Wrong Question','A room full of paper',`
# desk @M
Tobirama doesn’t look up. “How far is it from that door to this table?”
> “Six steps.” => “Whose steps?” he asks. -> steps ; way:a
> Go back and measure it with your belt => It takes a while. He lets it take a while. -> belt ; way:b
> “I came to learn from you, not to count.” => “Then you came for half of it,” says Tobirama. -> steps
# steps
“A shinobi who guesses is lucky until he isn’t,” he says. “I’ve buried the lucky ones. Some of them had my name.”
He holds out a piece of chalk.
> Take it and do it properly -> yes
> Put it back on the table => “A pity,” says Tobirama, and he turns the page. -> end
# belt
“Five belts and a hand,” you say. He walks over, puts his own foot against the table and looks along the floor.
“And a finger,” he says. It’s the friendliest thing anybody has heard from him this week.
> “And a finger.” -> yes
# yes
“Tomorrow, before the sun’s up. Bring something to write with. If I have to tell you a thing twice, you’ll tell it to me the third time.”
> Be there before him => You’re there before him. He looks at the lamp, then at you, and says nothing at all. -> end ; taken ; log:Tobirama Senju took you on. It began with a piece of chalk.`],
one:['Forty Stones','A cold river',`
# river @M
There are forty stones in the river. On each of them Tobirama has drawn the same sign. “One of them is wrong,” he says. “Find it. With your feet.”
> Feel for the odd one, stone by stone => The water’s so cold that you soon can’t feel your feet at all. That’s when you begin to feel the chakra. -> found / wet ; test:chakra_control|32
> Run across, and watch where you slip => You fall in at the nineteenth. Tobirama writes it down. -> found / wet ; test:speed|38
# found
“Nineteen,” you say. “The last line’s too short.” He nods. “I drew it at night. I was tired.” It’s hard to believe, but he seems to have told you about a mistake.
> “What were you tired from?” => He thinks about whether that’s any of your business. “Somebody had a birthday,” he says at last. “It went on.” -> end ; way:a
> Correct the line yourself => He watches your hand and not the stone. “Again,” he says. “Slower.” You draw it until evening. -> end ; way:b
# wet
You climb out blue in the face. He puts his own fur collar round your neck. It’s heavy, and it smells of ink.
“You were looking for the wrong stone,” he says. “Look for the thirty-nine right ones. Then there’s only one left.”
> Go back in => It’s the nineteenth. You find it in the dark. -> end ; way:b ; hp-4
> Draw all forty from memory => On paper you see it at once. “Also a way,” says Tobirama. -> end ; way:a`],
two:['What It Costs','The room of paper, late',`
# night @M
You find a list under the inkwell. Names, and beside each of them a distance. “Eleven steps. Forty steps. Two.”
“That’s how far away I was,” says Tobirama behind you. “Each time.”
> “That’s why you’re making this jutsu.” => He takes the list and doesn’t hide it. “I’m making it so that the number is nothing.” -> talk
> “You can’t be everywhere.” => “Not yet,” he says. -> talk
> Write a name of your own under them => He reads it. He puts down the distance for you, because your hand has stopped. -> talk ; heal+4
# talk
He draws the mark on the edge of the table, and on a kunai, and on the back of your hand with a dry brush.
“You can use this to reach somebody,” he says, “or to keep somebody where they are. I’ve only got time for one. What would you do with it?”
> “Reach them.” => “Then you’ll run a great deal,” says Tobirama. He seems to be pleased. -> end ; way:a ; way:a
> “Keep them there, so that nobody gets that far.” => He looks at you for some time. “You think like somebody who has to defend a wall,” he says. “We’ve got a lot of wall.” -> end ; way:b ; way:b`],
trial:['Two Doors','An empty barracks',`
# hall @M
Two doors at two ends of a long hall. Behind each of them somebody’s going to knock over a jar of ink. “At the same moment,” says Tobirama. “I want both jars whole.”
[tried.1:Last time you were a hand’s width too late. He hasn’t mentioned it.|“And if I can’t?” you ask. “Then we’ll have two stains,” he says.]
> Mark one door and stand at the other -> both / stain ; test:chakra_control|44
> Work out who’s behind the doors => [alive.hashirama_senju:It’s his brother. You can hear him trying to be quiet.|One of them has a cold, and the other’s left-handed. That helps.] -> both / stain ; test:intelligence|44
# both
One jar’s in your left hand. The other one is in your right, and there’s a hall between the places where they fell. You don’t remember the way. There wasn’t one.
[alive.hashirama_senju:“Ha!” shouts Hashirama from behind a door. “I said so!” Tobirama shuts his eyes for a moment.|“Ha!” shouts somebody behind a door. Tobirama shuts his eyes for a moment. “My brother would’ve shouted like that,” he says.]
> Give him the jars => He checks whether they’re full. They are. Then he bows, not deeply, but he does. -> end ; mastered ; log:You were at two doors at once.
# stain
The ink runs over the boards. It’s a very straight line. Tobirama measures it.
“Next year,” he says, “it’ll be shorter.”
> Fetch a cloth => He’s already got one. He’s brought two. -> end ; failed`],
own:['Not Like Me','The river, in summer',`
# river @M
“You’ve copied me for years,” says Tobirama. “You hold your brush the way I do. It doesn’t suit you.” He takes your notes, every page of them, and lays them on the water.
You both watch them float off.
“Now show me what’s left.”
> [leans.a:Everything in you wants to move.|You could also move.] Leave a footprint and step back into it => You’re here, then there, then here before the splash. Tobirama turns his head too late. That’s never happened before. “That isn’t mine,” he says. -> end ; own:a ; log:You left a second footprint in Tobirama’s river.
> [leans.b:You’ve known for a while.|You could also stay.] Draw the mark on the water, and make the water stay => The river stops for three breaths. A trout hangs in it and looks surprised. “That isn’t mine,” says Tobirama, and he writes it down with your name. -> end ; own:b ; log:You made a river stand still, and Tobirama wrote it down.`],
peer:['Six Steps','His room, tidier than before',`
# desk @M
“How far is it from that door to this table?” asks Tobirama. His hair was always white. His hands weren’t always so slow.
> “Nothing at all.” Stand beside him => He hasn’t heard you come. He looks at the door, which is still shut. -> even
> “Try to stop me getting there.” -> beat / even ; test:speed|62
# beat
He’s fast. He’s the fastest there is. You’re sitting in his chair when he gets there.
It’s quiet for a while. “Write it down,” says Tobirama. “With the year.”
> Write it down => He reads it over your shoulder and corrects one word. Not the one with the result. -> end ; peer:beat ; log:You were faster than Tobirama. He had it in writing.
# even
“Good,” says Tobirama. He opens a drawer. In it lies a second piece of chalk, a new one. “There’ll be somebody at your door one day. Somebody who guesses.”
> Take the chalk => “Don’t be too kind,” he says. “But fetch them out of the river.” -> end ; peer:heir ; item:Piece of chalk=From Tobirama’s drawer. For the next one who guesses. ; log:Tobirama gave you the chalk.
> “I’m not ready for that yet.” => “Nobody is. I had you,” he says. It’s possible that it was a joke. -> end ; peer:even`],
alone:['The Last Page','The room of paper, without him',`
# desk
Nobody has touched the room. His notes break off in the middle of a line, and under it he’s left a space, as if somebody else was meant to go on.
[passed.x:You can do what he could teach you. What’s missing is your part.|The mark’s there, all but the last stroke. You’ve seen his hand make it a thousand times.]
> Go on where he stopped, and go fast => You’re at the door before you’ve put the brush down. There’s ink on the handle. -> end ; own:a ; heal+3 ; log:You finished Tobirama’s last page.
> Go on where he stopped, and make it hold => The drop on the end of the brush doesn’t fall. It hangs there for as long as you like. -> end ; own:b ; heal+3 ; log:You finished Tobirama’s last page.`]});

/* ================= Jiraiya: he pretends that it’s easy ================= */
M('jiraiya',{title:'The Toad Sage’s pupil',icon:'🐸',nm:'Jiraiya',who:'jiraiya',from:54,stat:'ninjutsu',tech:'tc_toad_summon',
  text:'He says he doesn’t take pupils any more. He says so every time.',
  a:{t:'Loud Frog, Quiet Knife',na:'mind',sh:'animal',aim:'hold'},b:{t:'Pillar of the Road',na:'body',sh:'wave',aim:'hit'}},{
ask:['He Doesn’t Take Pupils','A noodle stand at the edge of town',`
# stand @M
“No,” says Jiraiya, before you’ve said anything. “I’m a writer. I’ve got a deadline.” There’s an empty page in front of him, and a soup that’s gone cold.
> Sit down and order the same soup => “It’s bad,” he says. “It’s always bad here.” He’s been coming for eleven years. -> soup
> “How does it begin?” Point at the page => “That’s exactly the trouble,” says Jiraiya. -> page
> “You taught others.” => He stirs the soup. “Yes,” he says. “That’s why not.” -> soup
# soup
“I had three once, in the rain,” he says. “I stayed three years. I thought it was enough. I still don’t know if it was.”
> “I’d stay until it is.” -> yes
> “Did you ever go back and ask?” => He doesn’t answer that. But he pushes the empty stool towards you with his foot. -> yes ; way:a
# page
You tell him about the worst day you’ve ever had, just to help him begin. When you’ve finished, he’s written a whole page, and his soup’s been taken away.
“I’ll change the names,” he says.
> “You owe me something for that.” -> yes ; way:b
# yes
“One week,” says Jiraiya. “You carry the bags. If you’re a nuisance, I’ll lose you in a town with a good inn.”
> Pick up the bags => One of them croaks. -> end ; taken ; log:Jiraiya doesn’t take pupils. You carry the bags.`],
one:['The Contract','A hill above the road',`
# hill @M
He rolls out a scroll as long as a street. The names on it are written in blood. The last ones are hard to read, because somebody was crying or because it rained.
“You sign, and then you call. Something will come. Be polite to it, whatever size it is.”
> Sign and call with everything you’ve got -> big / small ; test:ninjutsu|40
> Ask first who these people were => He tells you about every one of them. By the time he’s finished, it’s dark, and you know why one is polite. -> small ; way:a
# big
There’s smoke all the way down the hill. In it stands a toad with a pipe and a bad temper, as tall as your knee. “Who’s that?” he asks. “A mistake,” says Jiraiya, but he’s grinning.
> Bow => “It’s got manners,” says the toad. “Better than you had.” -> end ; way:b
> “I’ve got sweets.” => He takes the whole bag and disappears with it. “That’s how you begin,” says Jiraiya. “With debts.” -> end ; way:a
# small
It’s a toad, and it fits into a teacup. It’s orange. It wants to know if there’s anything to eat.
“Mine was a tadpole,” says Jiraiya. “Don’t tell anyone.”
> Share your supper with it => It sits on your shoulder until morning. You don’t move, so as not to wake it. -> end ; way:a
> Try again, all night => By sunrise there are twenty-six of them, and all of them are hungry. -> end ; way:b ; hp-3`],
two:['The Bathhouse','A town with a good inn',`
# town @M
“Research,” says Jiraiya, and he climbs over a wall. A minute later you hear a scream, and a bucket. He comes back with a bump on his head and an address.
“The man we’re looking for has two guards and he’s staying till noon,” he says. “Everybody looks at the idiot. Nobody looks at what the idiot sees.”
> “You got hit on purpose?” => “The first time, no,” says Jiraiya. -> job ; way:a
> “You could have simply asked at the desk.” => “I could,” he says. “Then he’d know by now.” -> job
# job
It’s your turn. There are the two guards, in front of the stairs, and both of them are bored.
> Be the idiot -> fun / flop ; test:intelligence|42
> Walk up to them and say what you want -> fun / flop ; test:willpower|42
# fun
You’re upstairs before they’ve stopped shaking their heads. The man’s still in his socks. He tells you everything, mostly because he’s in his socks.
> Let him put his shoes on => “That’s the difference,” says Jiraiya later. “Between us and them. It’s sometimes only a pair of shoes.” -> end ; way:a
> Take him along as he is => It’s a long way. By the end even Jiraiya feels sorry for him. -> end ; way:b
# flop
You land in the street, with the desk after you. Jiraiya’s sitting on a wall and eating a pear.
“I’ve been thrown out of better houses,” he says. “It gets warmer in spring.”
> Laugh => You can’t stop for quite a while. Neither can he. The guards come out to see what’s so funny, and that’s when he goes in. -> end ; way:a ; happy+4
> Go back in by the door => They throw you out again. The third time they’re so tired of it that one of them tells you the room. -> end ; way:b ; hp-3`],
trial:['Until Sunset','On something that breathes',`
# head @M
You’re standing on Gamabunta’s head. You called him, and he came, and he’s furious about it. “Stay up there until sunset,” calls Jiraiya from very far below, “and he’ll listen to you for the rest of your life!”
[tried.1:“YOU again,” says Gamabunta.|“I haven’t agreed to that,” says Gamabunta.]
> Hold on -> stay / fly ; test:strength|46
> Tell him about yourself. All afternoon -> stay / fly ; test:willpower|46
> Offer him a drink from Jiraiya’s own flask => It’s the good one. Jiraiya’s shout can be heard for miles. -> stay / fly ; test:intelligence|48
# stay
The sun touches the hills. The big toad’s sitting still. You think he’s asleep, until he says: “You’ve got a small voice. But you mean it.”
> “Thank you, boss.” => “Hmpf,” says Gamabunta. He puts you down so carefully that the grass doesn’t bend. -> end ; mastered ; log:You stayed on Gamabunta’s head until sunset.
# fly
You land in a lake. It’s not the nearest one.
Jiraiya’s holding a towel. “I got as far as that lake, too,” he says. “My first time. Then as far as the other one.”
> “How often did you try?” => He counts the lakes on his fingers, and then he begins again with the thumb. -> end ; failed ; hp-5`],
own:['The Second Book','The bad noodle stand',`
# stand @M
Jiraiya puts a parcel down between the bowls. It’s a book. The hero carries the bags, falls into lakes, and is called like you, except for one letter.
“There’s no last chapter,” he says. “I don’t know how you fight when I’m not looking. Nobody does yet.”
> [leans.a:You know it already.|You try it out.] Show him the noise in front and the knife behind => An enormous frog stares into his soup. It isn’t there. When he looks up, your chopsticks are at his throat. “That’s mean,” says Jiraiya, delighted. “That’s really mean.” -> end ; own:a ; log:Jiraiya looked at the frog. Everybody looks at the frog.
> [leans.b:You know it already.|You try it out.] Show him what you learned from carrying the bags => You put one foot down. The stand jumps, all the bowls jump, and Jiraiya sits in the road with his stool. “My back did that at your age, too,” he says. -> end ; own:b ; log:You put one foot down, and Jiraiya sat in the road.`],
peer:['One Letter Different','Somewhere on the road',`
# road @M
He’s got a grey beard for three days, and a wooden sandal that’s been mended. “I’ve read about you,” says Jiraiya. “Badly written. I’d have done it better.”
“Come on, then,” he says and puts his bag down. “I want to know how it ends.”
> Fight him, and don’t hold back -> beat / even ; fight:Jiraiya|spar|A
> “Let me carry the bag first.” => It’s lighter than it used to be. You notice it, and he notices that you’ve noticed. -> even
# beat
He’s lying in the grass and looking at the sky, and he’s laughing. “Finally,” he says. “Do you know how long I’ve waited to lose to one of mine?”
> Lie down beside him => A small orange toad sits down on his stomach. All three of you look at the clouds. One of them looks like soup. -> end ; peer:beat ; happy+6 ; log:You beat Jiraiya. He’d been waiting for it.
# even
“I’m going to be away for some time,” he says. “If one of those brats comes to the noodle stand and wants to learn from me…”
> “You don’t take pupils any more.” => “Exactly,” says Jiraiya. “So somebody’s got to.” He leaves you the scroll with the names. -> end ; peer:heir ; log:Jiraiya doesn’t take pupils any more. You do.
> “Then they’ll wait until you’re back.” => He scratches his neck. “You’re a nuisance,” he says. “You always were.” He goes a bit more slowly than he has to. -> end ; peer:even`],
alone:['A Page with Soup on It','The noodle stand',`
# stand
The cook has kept a parcel for you. “He said that you’d come and that you’d order the same as always.”
It’s the last chapter, with a soup stain on it. Above it is your name, this time without a wrong letter. [passed.x:“You can do all of it already,” it says.|“About the big toad: he likes you. He told me, and he’ll deny it,” it says.] “So now do it in your own way. I’d have liked to see it.”
> Let everybody look at the frog => The whole street stares at a frog as tall as a house, and nobody sees you cry. That’s what it’s good for as well. -> end ; own:a ; heal+4 ; log:You wrote the last chapter of Jiraiya’s book yourself.
> Put one foot down => All the bowls in the stand jump. The cook doesn’t say a word. He fills them up again, two of them. -> end ; own:b ; heal+4 ; log:You wrote the last chapter of Jiraiya’s book yourself.`]});

/* ================= Tsunade: nobody dies at this table ================= */
M('tsunade',{title:'Tsunade’s apprentice',icon:'🐌',nm:'Tsunade',who:'tsunade_senju',from:52,stat:'strength',tech:'sg_strength',
  text:'She throws things at people who give up. She aims well.',
  a:{t:'Not Today',na:'chakra',sh:'rain',aim:'mend'},b:{t:'One Finger’s Worth',na:'body',sh:'ball',aim:'hit'}},{
ask:['The Bet','A room with cards on the floor',`
# cards @M
“I’ve lost eleven times today,” says Tsunade. “When I win, something terrible happens. So sit down and beat me.”
> Play as well as you can => You win. She breathes out. -> talk ; way:b
> Lose on purpose => She looks at the cards, then at your sleeve. “If you ever lie to me about a wound like that,” she says, “somebody’ll die of it.” -> talk ; way:a
> “I didn’t come to play. I want to learn how to heal.” => “Everybody wants to heal,” says Tsunade. “Nobody wants to carry the buckets.” -> talk ; way:a
# talk
“I’ll tell you how it goes,” she says. “You’ll hold somebody’s hand, and you’ll do everything right, and it won’t be enough. And the next one’s already lying at the door. If you can’t do that, go home. There’s no shame in it.”
> “Who’s lying at the door?” => She puts the cards down. Then she really looks at you. -> yes
> “How do you do it?” => “Badly,” she says. “But I get up.” -> yes
# yes
“Buckets,” says Tsunade. “Hot water, all of them, before six.”
> Carry them => There are thirty. She’s counted on you spilling some. You’ve brought thirty-one. -> end ; taken ; log:Tsunade took you on. It began with thirty buckets.`],
one:['The Fish','A kitchen with a very sharp smell',`
# fish @M
There’s a fish on the board. It isn’t moving. “It’s got four minutes left,” says Tsunade, and she turns over an hourglass.
> Put your hands on it and be careful -> alive / dead ; test:chakra_control|40
> Give it everything at once -> alive / dead ; test:chakra_control|50
# alive
Something knocks against your palm. Then the fish jumps off the board, and across the kitchen, and out into the yard. You both run after it.
> Carry it down to the river => “What are you calling it?” asks Tsunade. She denies later that she asked. -> end ; way:a ; happy+3
> “Next.” => There are fourteen more in the bucket. By evening nine of them are swimming in the bath. -> end ; way:b
# dead
The sand’s run through. It’s only a fish. Your hands are shaking all the same.
Tsunade doesn’t say that it’s only a fish. “What did you feel at the end?” she asks.
> “That it got quiet.” => “Remember that,” she says. “You’ll hear it sooner next time.” She turns the hourglass over again and puts another fish on the board. -> end ; way:a
> “That I was too slow.” => She takes your hands and holds them until they’re still. Her grip hurts a little. “Then we’ll make you strong enough to be slow,” she says. -> end ; way:b`],
two:['Red','A tent below a landslide',`
# tent @M
They dig out a boy with his leg open to the bone. Tsunade’s standing beside you. She isn’t moving. She’s staring at the red on her own hands.
“Tsunade,” you say. She doesn’t hear you.
> Push her out of the light and do it yourself -> held / close ; test:chakra_control|46
> Wipe her hands clean first, then your own => It costs you half a minute. She blinks. “Clamp,” she says. Her voice is almost all right. -> held ; way:a
# held
The boy’ll walk again. He’ll be proud of the scar. Afterwards you find her behind the tent with her back against a water barrel.
“There was somebody I couldn’t hold,” says Tsunade. “My hands remember it. They’re stupid.”
> Sit down beside her => You sit there until the lamps are lit. She doesn’t thank you. She teaches you the clamp with the left hand, too. -> end ; way:a ; way:a
> “They held thirty others this week.” => “Thirty-one,” she says after a while. She’s counted as well. -> end ; way:b
# close
It’s bad for a minute, and then two hands push yours aside. Tsunade’s as white as the sheet, but the hands are quite sure. “Look,” she says between her teeth. “THERE.”
> Look => Afterwards she’s sick behind the tent, and then she asks for the next one. You’ll never again think that brave people aren’t afraid. -> end ; way:b ; way:b`],
trial:['Don’t Get Hit','A field that used to be flat',`
# field @M
“A medic who gets hit can’t help anybody,” says Tsunade. She ties her hair back. “There’s a man under that rock with a broken arm. He’s a volunteer. Get to him, get the rock off him, and I’ll be in your way.”
[tried.1:The craters from last year have got grass in them.|She lifts one finger. The field gets its first crater.]
> Watch her shoulders and not her fist -> rock / crater ; test:perception|48
> Run -> rock / crater ; test:speed|48
# rock
You’re there. The rock’s as big as a cart. You put your chakra where she’s shown you, for exactly as long as a heartbeat, and flick.
The rock’s gone. A little gravel comes down later. “Ow,” says the volunteer. You set his arm while Tsunade’s still looking for the rock.
> “Next.” => She laughs so loudly that the volunteer’s frightened. -> end ; mastered ; log:You flicked a rock over the hill, and then you set an arm.
# crater
You wake up in a hole with a good view of the sky. Tsunade’s face appears in it.
“You looked at the man,” she says. “You were already with him. That’s not the worst mistake.” She gives you a hand.
> Take it => She pulls too hard, and you fly out of the hole. “Sorry,” she says. “Habit.” -> end ; failed ; hp-6`],
own:['Your Own Hands','The kitchen, thirty buckets',`
# kitchen @M
“You do it like me,” says Tsunade. “That’s a compliment, and it’s a problem. You’ve got other hands.” She lays hers against yours. Yours are [leans.a:quieter.|quicker.]
“What do they want to do when nobody tells them anything?”
> Hold them over all the buckets at once => It begins to drip upwards. Every drop finds a scratch, a burn, a sore thumb, all through the house. Somebody next door shouts that his back’s stopped hurting. Tsunade says nothing. She turns round rather quickly. -> end ; own:a ; log:It rained upwards in Tsunade’s kitchen, and nobody was in pain.
> Tap the table with one finger => It isn’t the table that breaks. It’s the floor under it, then the cellar. The table’s still standing there, and there are still cards on it. “THAT’S control,” says Tsunade to the hole. -> end ; own:b ; log:You tapped a table, and the cellar broke.`],
peer:['Who’s Next','A hospital, before six',`
# door @M
Thirty buckets are standing in the corridor. A boy’s carrying the thirty-first. “She said that you started like this,” he pants.
Tsunade’s leaning in the door. She doesn’t look a day older. She looks tired all the same. “Arm-wrestling,” she says. “If I win, you’re taking the night shift for a year.”
> Put your elbow on the table -> beat / even ; test:strength|64
> “I’ll take the night shift anyway.” => She takes her elbow off the table very slowly. -> even
# beat
The table goes, then the wall. When the dust settles, the back of her hand’s lying in the plaster, and she’s looking at it as if it was somebody else’s.
“Best of three,” says Tsunade.
> “You taught me when to stop.” => “I never did,” she says, but she’s grinning. The boy with the bucket has seen everything. By noon the whole village knows. -> end ; peer:beat ; log:You beat Tsunade at arm-wrestling. The wall is being repaired.
# even
“I’m giving you the ward,” she says. “Not because I’m old. Say that I’m old, and you’ll fly.” She presses the key into your hand. “Because last week somebody lay there whom I’d have given up. And you didn’t.”
> Take the key => “Buckets,” you say to the boy. “Hot water.” Tsunade goes home and sleeps for sixteen hours. -> end ; peer:heir ; log:Tsunade gave you the key to the ward.
> “We’ll do it together.” => “Then you get the early shift,” says Tsunade at once. You should’ve seen that coming. -> end ; peer:even`],
alone:['Thirty-One','A corridor with buckets',`
# corridor
On the morning after the funeral you carry the buckets, because you don’t know what else to do. In the kitchen her cards are still lying on the floor. She’d have won that hand. You’re glad she didn’t see it.
[passed.x:Your hands know everything she knew.|There’s one thing she hadn’t shown you yet. But you’ve watched her do it a hundred times, usually to furniture.]
> Hold your hands over the water => It rises, all of it, and it goes looking for whoever’s hurt. It goes all the way down the street. -> end ; own:a ; heal+5 ; log:You carried thirty-one buckets for Tsunade, and then it rained.
> Tap the table => The cellar breaks. The cards stay where they are. “Not a bad hand,” you say out loud. -> end ; own:b ; heal+5 ; log:You carried thirty-one buckets for Tsunade, and then the cellar broke.`]});

/* ================= Might Guy: five hundred ================= */
M('guy',{title:'Guy’s other pupil',icon:'💚',nm:'Guy',who:'might_guy',from:72,stat:'taijutsu',tech:'lib_tai_reverse_lotus',
  text:'He’ll say yes before you’ve finished asking. That’s the dangerous part.',
  a:{t:'Last Lap',na:'body',sh:'flash',aim:'spur'},b:{t:'Heel of Spring',na:'body',sh:'animal',aim:'hit'}},{
ask:['Yes!','The road round the village, dawn',`
# road @M
“YES!” shouts Guy. You haven’t said anything yet. He’s standing on his hands, and there’s a turtle sitting on his foot.
> “I wanted to ask if you…” => “YES!” -> hands
> Stand on your hands, too => He’s so moved that a tear runs up his forehead. -> hands ; way:b
> “What have I just agreed to?” => “Everything!” says Guy. The turtle shuts its eyes. -> hands ; way:a
# hands
“Once round the village!” he says. “On your hands! And if we don’t manage it, five hundred kicks! And if we don’t manage THOSE…”
“He means it,” says the turtle to you, quietly.
> Begin => You manage a third of it. Then you do four hundred kicks. Then you lie on the ground, and he lies down beside you, because one doesn’t let anybody lie there alone. -> yes
> “What if I can’t do any of it?” => Guy puts his feet back on the ground, which he does rarely. “Then you’re exactly right here,” he says, in a quite ordinary voice. “They said that to me, too.” -> yes
# yes
“Tomorrow!” he says. “At five! The day before yesterday would have been better!”
> Be there at five => He’s there already. He’s been there since four, so that he wouldn’t be late for you. -> end ; taken ; log:Might Guy said yes before you’d asked.`],
one:['The Weights','A tree stump behind the training field',`
# stump @M
He puts two grey bands on the stump. The stump breaks.
“You’ll wear these,” says Guy. “In summer, in your sleep and at weddings. You won’t get any faster for a year. You’ll hate me by autumn.”
> Put them on => By autumn you hate him. He brings you plums. -> autumn
> “Do you wear them yourself?” => He pulls up a trouser leg. You’d thought that was his ankle. -> autumn ; way:a
# autumn
In the first snow you’re the last one on the road, as always. A little girl overtakes you with a sledge. Guy’s running beside you, backwards.
> “Why aren’t you ever in a bad mood?” => “I am,” he says. “Every morning, until about ten past five. Then I look who’s come.” -> end ; way:b ; happy+3
> Save your breath and go on => You come home when it’s dark. You’ve got no idea that somebody’s been counting. “Four hundred and twelve days without a break,” says Guy. He’s got it written on the inside of his headband. -> end ; way:a`],
two:['The Eternal Genin','A grave with no flowers on it, only a carrot',`
# grave @M
“My father,” says Guy. “He was a genin for twenty years. People laughed.” He’s speaking so quietly that you have to come closer.
“One day seven of the best swordsmen in the world stood in front of me and my friends. And then my father was there. In that suit.”
> Say nothing => It’s the right thing. He tells you about the eight gates, and what the last one costs. -> gates
> “Did he win?” => “We’re standing here,” says Guy. “So yes.” -> gates
# gates
“I’ll show you how to open them,” he says. “But first you’ll tell me what for. My father had a rule: only to protect something that’s dear to you.”
> “For somebody who can’t run any more.” => Guy nods very often. Then he has to look for his handkerchief, and it’s yours in the end. -> end ; way:a ; way:a
> “For a day on which nobody else gets up.” => “Then you’ll have to get up first,” he says and puts his hand on your head. It’s heavy, and warm. -> end ; way:b ; way:b`],
trial:['Take Them Off','The training field, everybody’s there',`
# field @M
There’s a crowd. Guy’s told everybody. [alive.kakashi_hatake:Kakashi’s leaning on the fence and pretending to read.|Even the baker’s closed his shop.]
“Three minutes!” shouts Guy. “Against me! And you may take them off now!”
[tried.1:The stump from the first day has been standing here in two halves for years. You nod to it.|You pull the bands off your legs and let them drop. The ground shakes. Somebody at the fence says: “Oh.”]
> Up, and up again, faster than he can look -> lotus / down ; test:speed|50
> Open the gate -> lotus / down ; test:willpower|50
# lotus
You kick him up into the sky, and you’re there before him, and for one moment you see the whole village from above. It’s very green. Then you come down, both of you, like a drill.
Guy climbs out of the hole. He has a tooth missing. “AGAIN!” he shouts, beaming.
> “It’s over, sensei. Three minutes.” => He looks at the sun, and he sees that you’re right, and he cries without covering his face. [alive.kakashi_hatake:Kakashi’s turned over two pages at once.|The baker’s crying, too.] -> end ; mastered ; hp-6 ; log:You did the Reverse Lotus, and Might Guy lost a tooth.
# down
You’ve got two minutes and fifty seconds behind you when your legs give out. It’s ten seconds. You’re lying in the grass and counting them.
“Do you know what I like about you?” asks Guy from above. “You’re angry about TEN.”
> “Next year.” => “NEXT YEAR!” he shouts, and the crowd shouts it, too, and somehow it feels as if you’d won. -> end ; failed ; hp-8 ; happy+2`],
own:['The Suit','Five o’clock in the morning',`
# dawn @M
He holds out a parcel. It’s green. It would fit you exactly.
“You don’t have to,” says Guy. For the first time since you’ve known him he’s nervous. “You’ve got your own way of running. I’ve been watching you from behind for a while now. From BEHIND! Show me!”
> [leans.a:That’s easy.|You think about it for a moment.] Run the lap you’ve always run last => The last lap’s the one where everything hurts and it doesn’t matter any more. You begin with it. When you stand in front of him again, his hair’s only just starting to move. -> end ; own:a ; log:You ran the last lap first. Guy’s hair moved later.
> [leans.b:That’s easy.|You think about it for a moment.] Jump like the turtle’s big sister => You come down heel first. There’s a crack, and all the cherry trees along the road drop their blossoms at once. “SPRING!” cries Guy. He stands in it with his arms out. -> end ; own:b ; log:You brought your heel down, and all the cherry trees let go.`],
peer:['Once Round the Village','The road, dawn',`
# road @M
He’s standing on his hands, although the doctor’s forbidden it. The turtle’s got a cushion now.
“You’re late!” shouts Guy. It’s ten to five. “Once round the village! The loser does five hundred of whatever he’s still got!”
> Race him, really race him -> beat / even ; test:speed|64
> Run beside him, backwards => He notices what you’re doing. He doesn’t say anything for almost a hundred metres. -> even
# beat
You’re sitting on the wall at the gate when he comes round the corner. You’re not even out of breath. You try to look as if you were.
“DON’T YOU DARE!” shouts Guy. “I saw that! You WON!” And then he does five hundred, and he counts them out loud, and people open their windows.
> Do them with him => At four hundred and ninety you both slow down, for no particular reason. -> end ; peer:beat ; happy+6 ; log:You won once round the village, and did the five hundred anyway.
# even
You come through the gate at exactly the same time. “My three hundred and first draw,” says Guy happily. [alive.kakashi_hatake:“Kakashi will be jealous.”|“I’m keeping a list.”]
Two children are waiting there. One of them can’t do any ninjutsu, and it hasn’t dared to ask yet. It’s looking at you.
> “YES!” => You didn’t know that you had such a loud voice. Guy lays his hand over his eyes. -> end ; peer:heir ; happy+5 ; log:A child wanted to ask you something. You said yes first.
> Leave it to him => “YES!” shouts Guy. The child falls over backwards. -> end ; peer:even`],
alone:['Five O’Clock','The road, dawn',`
# road
At five you’re standing on the road, because your legs brought you here. The turtle’s sitting on the wall. “He’d be here since four,” it says.
[passed.x:You’ve still got something to finish.|“He wanted to see you do it once,” says the turtle. “The jump. I can tell him.” You take off the weights.]
> Run the last lap first => You’re back before the bands have hit the ground. “Hm,” says the turtle. It wipes its eyes with a very small green handkerchief. -> end ; own:a ; heal+5 ; log:You ran at five, like every morning.
> Bring your heel down => All the cherry trees along the road let go at once. It’s November. Nobody can explain it. -> end ; own:b ; heal+5 ; log:You ran at five, like every morning.`]});

/* ================= Chiyo: ten fingers ================= */
M('chiyo',{title:'Granny Chiyo’s eleventh finger',icon:'🎎',nm:'Chiyo',who:'chiyo',from:52,stat:'intelligence',tech:'sabaku_puppet_squad',
  text:'She plays dead when there are visitors. Her brother’s used to it.',
  a:{t:'Red Thread',na:'chakra',sh:'thread',aim:'hold'},b:{t:'Somebody Else’s Hands',na:'chakra',sh:'thread',aim:'mend'}},{
ask:['She’s Dead','A house by a fish pond',`
# pond @M
Chiyo’s sitting by the pond with her eyes shut. She isn’t breathing. Her brother’s fishing. “She does that,” says Ebizō.
> Wait => It takes forty minutes. Then she says, without opening her eyes: “This one’s got time.” -> work ; way:b
> Hold a feather under her nose => A thread you haven’t seen takes the feather out of your hand and tickles you with it. -> work ; way:a
> “A pity. I’d brought sweet dumplings.” => “What kind?” asks the dead woman. -> work
# work
“What do you want with puppets?” she asks. “They’re made to kill people without getting your sleeves dirty. I was very good at it. I don’t recommend it.”
> “Then teach me what else one can do with them.” => She opens the other eye as well. Nobody’s ever asked her that before. -> yes ; way:b
> “I want to protect more people than I’ve got arms for.” => “Ten fingers,” says Chiyo. “It’s always one too few.” -> yes ; way:a
# yes
She throws a wooden hand into your lap. It’s old, and one finger’s missing. “When it can peel an egg, come back.”
> Take it home => It takes you eighty-three eggs. -> end ; taken ; log:Chiyo took you on. You peeled eighty-three eggs with a wooden hand.`],
one:['The Tea','The house by the pond',`
# tea @M
“Pour me some tea,” says Chiyo. You reach for the pot. “Not you,” she says. “Him.” A puppet’s sitting at the table. Somebody has made it a very kind face, a long time ago.
> Ten threads, and slowly -> cup / lap ; test:chakra_control|42
> Two threads, and trust it with the rest -> cup / lap ; test:intelligence|44
# cup
The puppet pours. It puts the pot down, and turns the handle towards her, which you didn’t do. You’re almost certain that you didn’t do it.
“My grandson made that one,” says Chiyo. “He was seven. He made a father and a mother, so that somebody would hug him.”
> “Where is he now?” => “Making others,” she says. The tea’s getting cold, and she lets it. -> end ; way:b
> Let the puppet lay its hand on hers => She allows it for as long as it takes to drink a cup. Then she says that your third thread’s too slack. -> end ; way:b ; way:a
# lap
The tea’s hot. Chiyo screams, falls over backwards and is dead. You run for her brother.
“She does that,” says Ebizō.
> Go back and pour another one => “A hand’s width higher,” says the dead woman. “And blow on it first.” -> end ; way:a ; happy+3`],
two:['What It Was For','Under the floor',`
# cellar @M
Under the floor there are more of them. They’ve got blades where the ribs should be. All of them are looking at the stairs. “This one took a castle,” says Chiyo. “With this one I went looking for the man who killed my son. I didn’t find him. I found others.”
She says it the way other people talk about the weather. Her hands aren’t doing it that way.
> “Does your grandson know?” => “What should one say to him?” asks Chiyo. She really wants to know. -> choose ; way:b
> Take a blade out of one of them => It’s rusted in. You need the whole evening for it. -> choose ; way:b
> Ask how the castle was done => She shows you with ten teacups. It’s brilliant, and it’s horrible, and you’ll never forget it. -> choose ; way:a
# choose
“There’s a jutsu I invented,” she says. “For that boy with the puppets. It gives somebody a life. It costs one.” She shuts the trapdoor. “I won’t teach you that one. But you can have the threads it hangs on. For what?”
> “To hold on to somebody who’s falling.” => “That’s strong thread,” says Chiyo. “It cuts your own fingers, too.” -> end ; way:a ; way:a
> “To mend somebody with.” => She fetches her glasses for the first time. -> end ; way:b ; way:b`],
trial:['Eleven','The desert, at noon',`
# sand @M
Ten puppets are standing in the sand, and behind each of them there’s an egg. Chiyo’s sitting under an umbrella. “I break the eggs,” she says. “You don’t let me.”
[tried.1:“This time I’ve only brought raw ones,” she adds.|“How many may I use?” you ask. “As many as you’ve got fingers,” she says.]
> One finger for each -> eggs / yolk ; test:chakra_control|50
> Look for her threads and cut them -> eggs / yolk ; test:perception|50
# eggs
It’s quiet. Ten eggs. Chiyo looks at her hands, on which there’s not a thread left. Then she looks at the umbrella, which is being held by a puppet that isn’t hers.
“That’s eleven,” she says.
> “You were in the sun.” => She doesn’t say anything for so long that you’re afraid she’s playing dead again. “Take the squad home with you,” she says then. “They like being talked to.” -> end ; mastered ; log:You protected ten eggs from Chiyo, and her from the sun.
# yolk
There’s egg on everything. There’s egg on the umbrella. “Nine,” says Chiyo. “With nine people out of ten you’d have a medal. And one mother at the door.”
> “Who opens the door to her?” => “You do,” says Chiyo. “Always you. Nobody can pull a thread for that.” She helps you wash the puppets. -> end ; failed`],
own:['The Missing Finger','The pond, evening',`
# pond @M
She gives you the wooden hand from the first day. The finger’s still missing. “I took it off myself,” says Chiyo. “Everybody who learns from me gets it with one gap. I want to see what they put there.”
> A thread, red as a warning => You throw it across the pond. The heron on the other side can’t lift a foot. It isn’t hurt, it’s only very offended. “He’ll stay there until you let him go,” says Chiyo. “I like that he’ll fly again afterwards.” -> end ; own:a ; log:You put a red thread where Chiyo’s puppet had a gap.
> A thread that ends in somebody else’s hand => You tie it to old Ebizō’s stiff fingers. They begin to move. He looks at them, and then he baits his hook by himself, the first time in years. Chiyo goes into the house to fetch something. She doesn’t come out again for a while. -> end ; own:b ; log:You tied a thread to Ebizō’s stiff hand, and he baited his hook.`],
peer:['Dead Again','The house by the pond',`
# pond @M
Chiyo’s sitting by the pond with her eyes shut. She isn’t breathing. Ebizō’s fishing. “This time she’s been doing it since breakfast,” he says.
> Sit down and wait => An hour, two. The shadow of the house reaches the water. “You’ve really got time now,” she says at last. -> even
> Put a thread on her little finger => She puts one on your ear. And then it begins. -> beat / even ; test:chakra_control|64
# beat
There’s a cat’s cradle hanging between the two of you, as big as the garden, and she can’t find the way out. She turns it left, she turns it right. Then she begins to giggle like a girl.
“Eleven fingers,” says Chiyo. “I always said it was one too few.”
> Let her out => “No, no,” she says. “Leave it a while. I want to look at it.” -> end ; peer:beat ; log:You caught Chiyo in her own threads. She wanted to look at them.
# even
“I’m old,” says Chiyo. “I’ve still got something to put right, and it’s going to be expensive. The ones in the cellar need somebody. Not to use them. To take out the blades.”
> “All of them?” => “I kept a list,” she says. It’s long. You begin with the first one that evening, and she holds the lamp. -> end ; peer:heir ; log:Chiyo gave you the cellar, so that you’d take out the blades.
> “Put it right first. I’ll help.” => “Impertinent,” says the old woman contentedly, and she dies again, because there are visitors coming. -> end ; peer:even`],
alone:['She Isn’t Playing','The pond',`
# pond
Chiyo’s chair is empty. Ebizō’s fishing. You both wait for forty minutes all the same.
Then he gives you a box. The wooden hand’s in it, with the gap. [passed.x:“You know what to do, she said,” he says.|“The squad’s yours, she said. She said you’d drop the pot now and then,” he says.]
> Put a red thread in the gap => It reaches across the pond and holds a heron by the foot. Ebizō says that Chiyo’d now say something about the third finger. You tighten it. -> end ; own:a ; heal+4 ; log:You filled the gap in Chiyo’s wooden hand.
> Tie the thread to Ebizō’s stiff hand => He baits his own hook. He looks at it for a long time. “She’d play dead now,” he says. “So that nobody sees her face.” -> end ; own:b ; heal+4 ; log:You filled the gap in Chiyo’s wooden hand.`]});

/* ================= Ōnoki: light and heavy ================= */
M('onoki',{title:'The Fence-Sitter’s apprentice',icon:'🪨',nm:'Ōnoki',who:'onoki_tsuchikage',from:33,stat:'willpower',nature:'earth',tech:'tc_weighted_boulder',
  text:'He’s small, he can fly, and he’s been right since before you were born.',
  a:{t:'Feather Hour',na:'earth',sh:'flash',aim:'spur'},b:{t:'My Grandfather’s Chair',na:'earth',sh:'ball',aim:'hold'}},{
ask:['Down There','A very high terrace',`
# terrace @M
You hear Ōnoki, but you don’t see him. “Up here,” says a voice. He’s floating over the railing with crossed legs and looking down on you. He enjoys it.
“They all want to fly,” he says. “What about you?”
> “I’d first like to know how you get down.” => He floats a bit lower. “That,” says Ōnoki, “is the cleverest thing I’ve heard since the last war.” -> stone ; way:b
> “Yes!” => “Naturally,” he sighs. -> stone ; way:a
> Climb onto the railing, until you’re as high as he is => He climbs a hand higher. You climb onto the lamp. He’s starting to like it. -> stone ; way:a
# stone
He puts a pebble in your hand. It’s an ordinary one. Then he snaps his fingers, and it pulls you down onto your knees.
“That’s what it is to decide something for a whole village,” says Ōnoki. “Hold it until I’ve finished my tea.”
> Hold it => He drinks very slowly. He has a second cup. He has a biscuit. -> yes ; hp-2
> Roll it onto his tea tray => The table breaks. So does the pot. He looks at the puddle, then at you, and his moustache twitches. -> yes
# yes
“Six in the morning,” he says. “You carry my stool. My back’s nobody’s business, and you haven’t seen that I’ve got one.”
> “Seen what?” => “Good,” says Ōnoki. -> end ; taken ; log:Ōnoki took you on. You carry the stool, and you haven’t seen his back.`],
one:['A Grain of Rice','The terrace, six in the morning',`
# rice @M
There’s one grain of rice on the scales. On the other side sits a cat. “Make them the same,” says Ōnoki.
> Make the grain heavier -> even / cat ; test:chakra_control|40
> Make the cat lighter -> even / cat ; test:chakra_control|44
> Take the cat off the scales => “That’s cheating,” he says. He thinks about it. “I solved the business with the Land of Waterfalls like that,” he adds. -> even ; way:b
# even
The scales are standing still. The cat’s washing itself. Ōnoki looks satisfied, but only at the cat.
“My teacher made himself so light once that a shoe was all they found,” he says. “It’s easy to let go of everything. Remember what you weigh.”
> “How do you remember it?” => He points at a small, ugly stone beside his bed. “That was heavy enough for me,” he says. “Back then I meant to do something about the world.” -> end ; way:b
> Ask to try it out from the lowest step => You float a hand above the ground until lunch, and you’ve got a silly grin on your face. He’s seen it. He’s got the same one. -> end ; way:a ; happy+4
# cat
The cat’s hanging from the ceiling, and it’s cross. Ōnoki flies up and gets it. There’s a loud crack in the small of his back. The two of them stay up there.
> Get them both down => “You didn’t hear anything,” says Ōnoki through his teeth. The cat did. -> end ; way:b
> Hold the stool under him => He sits down in the air, very slowly, with great dignity. “I was going to do that anyway,” he says. -> end ; way:a`],
two:['The Wall on the Border','A gorge, evening',`
# gorge @M
On this side there are forty of your people. On the other side are forty others. The bridge in between is just wide enough for one cart. Everybody’s waiting for the old man.
“What do I do?” Ōnoki asks you, quite quietly. “I know what I’ll do. I want to hear what you would.”
> “Make the bridge so heavy that it falls. Then nobody can cross.” -> heavy ; way:b
> “Make yourself light and go over alone.” -> light ; way:a
> “Whatever you like. You’re the one they’re afraid of.” => “That’s what I was afraid of myself,” says Ōnoki. “That you’d say that.” -> light
# heavy
The bridge goes down into the gorge without a sound. You only hear it much later. Both sides stand there and don’t know what they’re here for any more.
“Now they’ll have to build one,” he says. “Together, or not at all. That’ll take years. Years are something quite wonderful.”
> Sit down on the edge with him => On the other side somebody sits down as well. You nod at each other. -> end ; way:b
# light
He floats across, small as he is, with his hands on his back. On the other side they lower their spears, because nobody knows what one does with an old man who comes alone. He talks for half an hour.
“What did you say to them?” you ask later. “That my back hurts,” says Ōnoki. “Their captain’s hurts, too.”
> Laugh => “It isn’t funny,” he says. “It’s politics.” -> end ; way:a ; happy+3`],
trial:['The Boulder','The quarry of Iwa',`
# quarry @M
A boulder as big as a temple hangs over the quarry. Ōnoki’s holding it up there, with one finger. Under it stands his stool.
“I’m letting go of it now,” he says. “It’s an heirloom, the stool.”
[tried.1:It’s a new stool. You know what happened to the old one.|“And if I don’t hold it?” “Then I’ll have to stand,” says Ōnoki.]
> Make the boulder light -> held / splinters ; test:chakra_control|50
> Make yourself heavy, get under it, and stay -> held / splinters ; test:strength|52
# held
It’s dark under the boulder. It’s touching your hair. You’re not breathing. Then it goes up, as slowly as the moon, and there’s the sun again.
Ōnoki flies down, sits on the stool and crosses his legs. “A bit draughty,” he says.
> Put the boulder down beside him, gently => It stands there to this day. Children climb about on it. He’s had your name cut into it, on the back, where you’ll only see it by accident. -> end ; mastered ; log:You held a boulder over Ōnoki’s stool.
# splinters
You’ve jumped aside. That was right. The stool wasn’t able to.
He picks up a leg of it. “My father carved that,” says Ōnoki. He isn’t angry, and that’s worse.
> Build him a new one => It takes you three weeks. It wobbles. He uses it every day, and he puts a folded letter under the short leg. -> end ; failed ; way:b
> “Next year I’ll hold it.” => “Next year I’ll put my hat under it,” he says. -> end ; failed ; way:a`],
own:['What Do You Weigh?','The terrace, the first snow',`
# snow @M
“I’ve told you a hundred times what I think,” says Ōnoki. “I’ve grown quite tired of it. Say something of your own for once. But in stone.”
The snow lies on the railing, and on his hat.
> Take the weight out of a whole hour => For a while you weigh nothing, neither do your feet or your fear. You run along the railing, over the snow, and there isn’t one print in it. Ōnoki holds on to his hat. “An hour!” he shouts. “I only ever get as far as minutes!” -> end ; own:a ; log:You ran over the snow and left no print.
> Think of the heaviest thing you know => It isn’t a mountain. It’s a chair at a table at which somebody’s missing. The guard at the door sits down on the floor, all at once, and he can’t get up, and he doesn’t know why his eyes are wet. “Hm,” says Ōnoki. He takes off his hat. -> end ; own:b ; log:You thought of an empty chair, and nobody could get up.`],
peer:['Higher','The terrace, windy',`
# terrace @M
“You’re late,” says a voice from above. He’s got even smaller. Perhaps he’s only higher up. “My granddaughter says I should stop flying. Come up here and tell her that I’m right.”
> Fly up past him -> beat / even ; test:willpower|64
> Hold out your arm, the way one does to help somebody down from a cart => He looks at the arm for a long time, and then he takes it. -> even
# beat
You’re above the clouds. There’s nothing here, only blue. After a while an old man comes through the white from below, puffing, and he sees you sitting there.
“Nobody’s ever been waiting for me up here,” says Ōnoki.
> Move over => You sit in the air side by side and look down on everybody. It’s very petty, and it’s wonderful. -> end ; peer:beat ; happy+5 ; log:You were waiting above the clouds when Ōnoki got there.
# even
You carry the stool, he carries the stone from beside his bed. He puts it in your hand. It isn’t under any jutsu, and it’s heavy all the same.
“I forgot for forty years what I’d picked it up for,” he says. “Don’t do that.”
> Put it beside your own bed => You look at it every morning. On some days it’s a nuisance. That’s what it’s for. -> end ; peer:heir ; item:Ōnoki’s stone=Small and ugly. It lay beside his bed for a lifetime. ; log:Ōnoki gave you the stone.
> “Keep it. You’ve remembered now.” => He puts it back in his sleeve, a little too quickly. -> end ; peer:even`],
alone:['The Stool','The terrace',`
# terrace
They’ve left the stool standing there. Nobody dares to move it. There’s a letter under the short leg, folded, with your name on it.
“You wobble, too,” it says. “That’s nothing. One puts something under it.” [passed.x:|And on the back is a drawing of the boulder, with an arrow, and the word: HERE.]
> Let go of everything heavy, for an hour => You’re standing on the railing, then above it. Down there the cat’s looking up as though it knew that. -> end ; own:a ; heal+4 ; log:There was a letter under the short leg of Ōnoki’s stool.
> Think of the empty stool => All the guards on the terrace sit down at once. Nobody says anything. It’s as if you’d arranged it. -> end ; own:b ; heal+4 ; log:There was a letter under the short leg of Ōnoki’s stool.`]});

/* ================= The Third Raikage: one finger fewer ================= */
M('raikage',{title:'The Third Raikage’s sparring partner',icon:'⚡',nm:'the Raikage',who:'third_raikage',from:33,stat:'stamina',nature:'lightning',tech:'tc_hell_stab',
  text:'He has never lost a fight, and he’s looking for somebody who can change that.',
  a:{t:'Last One Standing',na:'body',sh:'wave',aim:'guard'},b:{t:'The Fifth Finger',na:'lightning',sh:'blade',aim:'hit'}},{
ask:['Hit Me','A training hall without a roof',`
# hall @M
The hall had a roof until yesterday. The Third Raikage’s standing in the rain with his arms folded. “They say you want something,” he rumbles. “Hit me.”
> With all your strength => You’ve hurt your hand. He looks down to see what it was. -> again ; way:b
> “Why?” => “Because then I’ll know who you are,” he says. “Talking takes too long.” -> again
> Hit him where the old scar is => He takes half a step back. The guards at the door stop talking. -> yes ; way:b
# again
“Again,” says the Raikage.
> Again. And again. Until you can’t lift your arm => It gets dark. He’s stood there the whole time, in the rain, with his arms folded, and he hasn’t yawned once. -> yes ; way:a ; hp-4
> “I’d rather know who YOU are.” => He laughs. A bit of the wall falls down. -> yes
# yes
“I’ve got soldiers who are stronger,” he says. “And I’ve got some who are cleverer. But they all stop when I look at them.” He throws you a towel. It’s as big as a tent.
“You won’t.”
> “No.” => “Good. Tomorrow I’ll hit back,” says the Raikage. -> end ; taken ; log:The Third Raikage told you to hit him, and you didn’t stop.`],
one:['The Mountain Goat','A ridge in the clouds',`
# ridge @M
“Run with me,” says the Raikage. An hour later you’re lying on a ridge, and he comes back, because he’s noticed that he’s alone. A goat’s looking down on you.
“She’s been up here for fourteen winters,” he says. “Lightning hits her now and then. She shakes herself.”
> Get up and hold your hands up into the clouds -> spark / smoke ; test:stamina|42
> Watch how the goat stands -> spark / smoke ; test:perception|42
# spark
It goes in at the hand and out at the foot, and in between there’s you. It’s not even unpleasant. “Ha!” says the Raikage. The goat’s going on eating.
> “Again!” => “That’s my word,” he says, but he looks extremely happy. -> end ; way:b
> Ask what he shakes off when he’s been hit => He looks into the valley, where one can see the roofs of Kumo. “Everything except that,” he says. -> end ; way:a
# smoke
You’re smoking. Your eyebrows have gone. The Raikage takes you under his arm like a loaf of bread and carries you down to the village. He tells everybody on the way that you stood up again.
> Protest => “[she:She|He]’s already complaining again!” he shouts happily into every window. The baker gives you a bun. -> end ; way:a ; hp-4 ; happy+3
> Hang there and look at the sky => From down here he’s only an enormous back. You think that a whole village must feel like this. -> end ; way:a ; way:a ; hp-4`],
two:['The Tailed Beast','A plain with one tree on it',`
# plain @M
He’s got a scar on his chest, and today he tells you where he got it. “The Eight-Tails and I,” he says. “We both fell down. At the same moment. It was a good day.”
He holds up one hand, all the fingers stretched out. “With five I split a rock. With four I split a wall. The fewer I use, the deeper it goes. Why?”
> “Because it all goes to one place.” => “Hm,” he says. “It took me nineteen years to find that out.” -> spear ; way:b
> “Because you have to mean it more.” => He looks at his hand as if it had just told him something new. -> spear ; way:a
# spear
“There’s something that nobody knows,” says the Raikage. “My scar isn’t from the beast. It’s from my own finger. Nothing else gets through.” He says it without any shame. “If you’re the strongest, you’ve only got one enemy left. Look after your own hands.”
> “Who else knows?” => “My son. The beast. You,” he counts, and he needs three fingers for it. -> end ; way:a ; way:a
> Hold your hand beside his => It disappears. “It’ll grow,” he says. He means something else. -> end ; way:b ; way:b`],
trial:['Until I Fall','The hall, with a new roof',`
# hall @M
“The rule’s simple,” says the Raikage. “I stand here. You’ve got four fingers. I want to have to take a step.”
[tried.1:The new roof has got a hole in it already. That was you, last year.|The roof’s new. The carpenter’s standing at the door and praying.]
> All into one point -> step / wall ; test:ninjutsu|52
> Take his blow first, and then give it back -> step / wall ; test:stamina|52
# step
Four fingers, and the thunder comes after them. When you can see again, he’s standing exactly where he stood before.
Then he looks down. There’s a line in the floor, as long as a foot.
“A STEP!” roars the Third Raikage. He lifts you up, right through the new roof.
> “Put me down!” => He carries you through the whole village. The carpenter’s crying. -> end ; mastered ; log:The Third Raikage had to take one step.
# wall
You’re sitting in the wall. It’s a good wall, it’s got your shape now. He pulls you out by the collar and knocks the dust off you, and that hurts almost more.
“Did you close your eyes?” he asks. “Yes.” “Me, too,” says the Raikage. “The first ten times.”
> “How many times was it altogether?” => “I’m still counting,” he says. -> end ; failed ; hp-8`],
own:['One Hand','The ridge in the clouds',`
# ridge @M
The goat’s still there, or it’s her daughter. The Raikage’s sitting on a rock and eating an onion as if it was an apple.
“I’ve got one finger left that I never showed anybody,” he says. “Not even my son. I’m not going to show it to you either. Find out what YOURS does.”
> [leans.a:You think of the roofs down there.|You could also think of the roofs down there.] Stand between the storm and the village => It hits you, and it stops. All of it. In the valley people wonder where the thunder’s got to. He puts his onion down. “I’d like to have somebody like that behind me,” says the Raikage, “just once.” -> end ; own:a ; log:You stood on a ridge, and the storm didn’t get past you.
> [leans.b:You look at your hand.|You could also look at your hand.] Use the finger he won’t talk about => There’s no thunder. That comes only when the cloud’s already in two halves and the sun’s shining through it. “Yes,” he says after quite a while. “That’s the one.” -> end ; own:b ; log:You used the fifth finger, and the cloud was in two halves.`],
peer:['It’s a Good Day','The plain with one tree on it',`
# plain @M
“You’ve kept me waiting,” says the Third Raikage. There’s grey in his beard. He takes off his coat and hangs it on the tree, and the tree bends.
“I’ve never lost,” he says. “It’s a bit boring, to be honest.”
> Fight him, with everything -> beat / even ; fight:third_raikage|spar|S
> Take off your coat as well, and sit down in the grass => He stands there for a while with raised fists. Then he sits down, too, and the plain shakes. -> even
# beat
You’re both lying on your backs. The difference is that you’re the one who gets up again.
He looks at the sky. “So that’s what it looks like from here,” says the Raikage. “It’s quite pretty.”
> Give him your hand => He takes it. You nearly go down again. “Don’t tell my son,” he says. “No. Tell him. Tell EVERYBODY.” -> end ; peer:beat ; log:The Third Raikage lost a fight, for the first time, and found the sky quite pretty.
# even
“If it ever gets serious,” he says and pulls up grass, “if there are too many, and somebody’s got to stay behind so that the others can get home: I’ll stay. That’s settled. And you’ll take them home.”
> “I’d stay with you.” => “I know. That’s why I’m telling you beforehand,” says the Raikage. He’s never spoken so quietly. -> end ; peer:heir ; log:The Third Raikage told you who’d stay behind, and who’d take the others home.
> “Nobody’s staying behind.” => He slaps you on the shoulder, and you’re sitting a bit deeper in the ground than before. -> end ; peer:even`],
alone:['Who Got Home','The plain with one tree on it',`
# plain
The ones who got home tell it over and over again: he stood there, and he sent them away, and when they turned round on the hill, he was still standing.
His coat’s hanging on the tree. [passed.x:Your hand remembers everything.|You hold up your hand. Four fingers. He’d wanted to see that he had to take a step.] The tree’s bending.
> Stand there the way he stood => The wind stops in front of you. Behind you the grass doesn’t move any more. That’s where the others would be. -> end ; own:a ; heal+4 ; log:You stood where the Third Raikage stood.
> Use the finger he never talked about => The cloud opens, and there’s no thunder until you’ve put your hand down. One can see the sky. It’s quite pretty. -> end ; own:b ; heal+4 ; log:You stood where the Third Raikage stood.`]});

/* ================= Mei Terumī: a village that has to learn how to talk ================= */
M('mei',{title:'Mei Terumī’s right hand',icon:'🌫️',nm:'Mei',who:'mei_terumi',from:77,stat:'perception',nature:'water',tech:'lib_water_vortex',
  text:'She smiles when she’s angry. Look at the cups: if they’re steaming, leave.',
  a:{t:'White Morning',na:'mind',sh:'wave',aim:'hold'},b:{t:'Kind Rain',na:'water',sh:'rain',aim:'hit'}},{
ask:['Say It Again','A meeting that’s going badly',`
# table @M
Nine old men are talking at the same time. Mei Terumī’s smiling. The water in her glass has begun to boil.
“And what would you like?” she asks you, very sweetly.
> “To know how you’re keeping so calm.” => One of the old men looks at the glass and moves his chair back. -> out
> “I want to learn from you. But I’ll come back after the fire.” => Something at the corner of her mouth moves that isn’t part of the smile. -> out ; way:a
> Swap her glass for a cold one => She looks at the glass. Then she looks at you for a second, and this time without the smile. -> out ; way:b
# out
Outside in the corridor she leans against the wall. “In this village they used to make children fight to the death to become shinobi,” says Mei. “The ones in there thought it had its good sides. I’d like to melt them. I can’t. I need them to vote.”
> “What do you need me for?” => “To kick me under the table,” she says. -> yes
> “I could hold the door shut while you do it.” => She laughs until she’s got to hold on to the lamp. “Don’t tempt me.” -> yes
# yes
“Tomorrow at eight,” says Mei. “Bring something against headaches.”
> Bring two => She needs one before nine. You need the other one. -> end ; taken ; log:Mei Terumī took you on, so that somebody would kick her under the table.`],
one:['Eyes Shut','The harbour, in the mist',`
# mist @M
You can’t see your own hand. “In the old days this was how we killed,” says Mei’s voice, from the left, or from the right. “I want us to use it for finding people. There are three boats out there. Bring them in.”
> Listen to the oars -> boats / rocks ; test:perception|44
> Feel for the hulls, through the water -> boats / rocks ; test:chakra_control|44
# boats
Three boats. In the last one there’s an old fisherman who’s been swearing for an hour. He falls silent when he sees who’s holding the rope.
“Lady Mizukage,” he stammers. “I didn’t know…” “Go on,” says Mei. “I hadn’t heard the one with the octopus.”
> Ask for the one with the octopus, too => It’s really bad. Mei has to sit down. -> end ; way:b ; happy+4
> Bring him his lamp, and look at his hands => He’s missing two fingers. “The old exam,” he says. Mei stops laughing. She walks him home. -> end ; way:a
# rocks
There’s a crunch. The boat’s sitting on the rocks, and the man in it is up to his waist in water. Mei’s already with him, in all her fine clothes.
“You were too quick,” she says to you over his head. “You wanted to be good. Want to find HIM.”
> Go out again for the other two => This time it takes you half the night, and both of them come in without a scratch. She’s waited on the quay, with wet shoes. -> end ; way:b
> Row him home and mend his boat => It takes you until Thursday. He shows you how one hears rocks. -> end ; way:a`],
two:['The Wedding','A garden full of lanterns',`
# party @M
It’s somebody’s wedding. Somebody’s said something about “too late”, and they weren’t talking about her at all. The punch is steaming.
You kick her under the table.
> Then ask her to dance => She steps on your foot, hard, and it’s not by accident. After the second round the punch is cold again. -> talk ; happy+3
> Then tell her loudly about the octopus => The whole table’s crying with laughter. She’s crying a bit as well, and it’s hard to say why. -> talk ; way:b
> Then go outside with her => She breathes in, and out. The lanterns all go a bit misty. -> talk ; way:a
# talk
“Do you know what’s hard?” asks Mei later, on the steps, with her shoes off. “When I was a girl, they feared us. They respected us because of it. Now I want to be liked, and they think I’m weak. I can melt a warship, and they think I’m weak.”
> “Then let them see nothing. And you see everything.” => “Mist,” she says slowly. “But a friendly one.” -> end ; way:a ; way:a
> “Then be kind. And let it rain once.” => She puts her shoes back on. “Once,” says Mei, “is about right.” -> end ; way:b ; way:b`],
trial:['The Ship That Doesn’t Answer','The open sea, at night',`
# ship @M
A ship without lights is coming towards the harbour. It doesn’t answer. There might be raiders on it. There might be people who’ve fled and don’t dare to say so.
“I’m not going to help you,” says Mei. “You decide. And you’ve got until the breakwater.”
[tried.1:Last year you waited too long, and she had to do it. She didn’t say a word on the way home.|She’s got her hands behind her back, so that you can’t see what they’re doing.]
> Turn the sea round it, so that it can’t get in or out -> ring / breaker ; test:ninjutsu|52
> Go aboard in the mist and count the people breathing -> ring / breaker ; test:perception|52
# ring
The sea’s turning, slowly, like tea in a cup, and the ship’s turning with it. Nobody aboard can aim at anything any more. Then you hear it: a small child being sick, and somebody singing to it.
“Forty,” you say. “Eleven of them are children. Two have got weapons, and they’re more afraid than the others.”
> Let the water go quite flat => They come in by themselves, on a sea like a mirror. Mei takes her hands from behind her back. They’re wet with sweat. “I’d have been too quick,” she says. -> end ; mastered ; rep+3 ; log:You turned the sea round a ship until you knew who was on it.
# breaker
The breakwater comes, and you still don’t know. Then Mei’s there, and the water stands up like a wall. Nobody’s hurt. But eleven children will never forget that wall.
“It isn’t wrong not to be sure,” she says. “It’s only wrong not to say so in time.”
> Carry the children ashore => One of them holds on to your collar until morning. You practise every night after that. -> end ; failed ; way:a`],
own:['Your Weather','The roof of the Mizukage’s house',`
# roof @M
“My mist is mine,” says Mei. “If you do it like me, they’ll say: a small Mei. Nobody ought to be a small anything.” She’s got a cup of tea with her. It isn’t steaming.
“What’s your weather?”
> [leans.a:You know that by now.|You try it out.] A white morning => It comes up between the houses, so softly that nobody’s startled. The people stop. They forget where they were hurrying to, and what they were angry about, until you let them have it back. “They’re just STANDING there,” whispers Mei. “They look so peaceful. It’s terrifying.” -> end ; own:a ; log:You made a white morning over Kiri, and everybody forgot to be angry.
> [leans.b:You know that by now.|You try it out.] A rain that’s kind to those it knows => It falls on the washing and the cats and the fishmonger, and nobody gets wet. In the yard stands an old straw target. There’s not much left of it. Mei holds her hand out over the edge. It stays dry. “It likes me,” she says. -> end ; own:b ; log:You made it rain, and only the straw target got wet.`],
peer:['After Eight','The same table, other old men',`
# table @M
Nine people are talking at the same time. Two of them are women now, and one of them is the fisherman with the eight fingers. Mei’s smiling. Her glass is quite cold.
“You’re late,” she says to you. “I’ve had to kick myself.” Afterwards she takes you down to the harbour. “Just us,” says Mei. “I want to know how good I was. As a teacher.”
> Let your weather meet hers -> beat / even ; test:ninjutsu|64
> “You can see that by the table.” => She thinks about the table. “Damn it,” says Mei and she looks for her handkerchief. -> even
# beat
When the mist lifts, she’s standing up to her knees in the harbour, with her hair down and seaweed on her shoulder. She’s never looked less like a Mizukage.
“Say one word to anybody,” she says. “One.” Then she sits down in the water and laughs until the gulls fly off.
> Sit down beside her => The old fisherman rows past. He takes off his hat to both of you. He’s got a new one with an octopus. -> end ; peer:beat ; happy+5 ; log:Mei Terumī sat in the harbour with seaweed on her shoulder.
# even
“There’s a girl,” says Mei. “Twelve. She hears boats in the mist that nobody else hears. I haven’t got the time, and she’s afraid of me.” She pushes a small bottle over to you. It’s something against headaches. “You’d need this.”
> Take the bottle => “Tomorrow at eight,” you tell the girl. “Bring two of these.” -> end ; peer:heir ; log:Mei Terumī sent you a girl who can hear boats.
> “She isn’t afraid of you. She wants to BE you.” => Mei’s glass steams a little. This time it’s from joy. -> end ; peer:even`],
alone:['The Cold Cup','The Mizukage’s house',`
# room
On her desk stands a cup of tea. It’s cold. It’s never been cold before. Under it lies a note in her large handwriting. “Headache things: second drawer. Old men: be patient. You: finish it.”
[passed.x:You’ve got everything except the last thing.|The sea’s still there, the one you were meant to turn. You go down to the harbour, and it turns.]
> Let it get white outside => The mist comes up out of the harbour, and all over the village people stop and forget for a moment that she’s dead. You let them have a moment longer. -> end ; own:a ; heal+4 ; log:You finished it, as the note under Mei’s cup said.
> Let it rain => It rains on everybody, and nobody gets wet. In the council room nine old men are standing at the window, and for once nobody’s talking. -> end ; own:b ; heal+4 ; log:You finished it, as the note under Mei’s cup said.`]});

  ENGINE.pack('the eight masters',{mentor:K,apart:{border:{title:'On two sides',icon:'🚧',scenes:[{id:'line',t:'The Line on the Map',w:{M:'mentor'},p:'A place that belongs to nobody',b:`
# line @M
There’s a line on the map now, and {master} is standing on the other side of it. Somebody’s brought you a note all the same. It only says when and where.
{^M} is already there. {^M.he}’s come without guards. “If they catch us,” says {M}, “it’ll be worse for you than for me.”
> “Then they mustn’t catch us.” => You agree on a sign, and on a place that changes every time. The next lesson’s in the dark. If somebody sees you, it’ll cost you your good name. -> end ; hidden ; log:You went on learning, across a border.
> “Let’s wait until it’s over.” => “It’s always over some day,” says {M}. {^M.he} doesn’t sound certain. You go home on two different roads. -> end ; pause ; log:A war stands between you and your master.
> “I can’t do this any more. I’m on my side.” => {^M} nods. {^M.he}’d have thought less of you if it had been easy. -> end ; leave ; log:You chose your side, and gave up your master.`}]}}});
})();
