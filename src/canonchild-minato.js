/* ---------- Child of Minato and Kushina (canonchild-minato.js): data and chapters 1 to 5, up to the evening of the tenth of October ----------
   Scenes are original to Shindai. In such a life the two are four years older than elsewhere, so that a child of five can have grown-up parents. */
(function(){
'use strict';
var MI='char_minato_namikaze',KU='char_kushina_uzumaki',NA='char_naruto_uzumaki',HI='char_hiruzen_sarutobi',KA='char_kakashi_hatake',JI='char_jiraiya',IR='char_iruka_umino',KON='village_konoha';
var B=EPISODE.BASE;
function W(k){return !!(S&&S.ledger&&S.ledger.flags&&S.ledger.flags['kyuubi.'+k]);}
B.cc_f=function(){return CCHILD.here(MI);};B.cc_m=function(){return CCHILD.here(KU);};
B.cc_none=function(){return !B.cc_f()&&!B.cc_m();};B.cc_two=function(){return B.cc_f()&&B.cc_m();};
B.cc_me=function(){return !!(S.jin&&S.jin.k==='kurama');};B.cc_na=function(){return bjWho('kurama',curYear()).cid===NA;};
B.cc_quiet=function(){return !W('attack');};B.cc_red=function(){return !!(S.cc&&S.cc.look==='mother');};B.cc_big=function(){return S.by<=57;};
B.cc_hat=function(){var k=kageOf(KON,curYear());return !!(k&&k.c&&k.c.id===MI);};
var both=function(){return B.cc_two();},before=function(){return !!(S.crisis&&S.crisis.past&&S.crisis.past.kyuubi)||curYear()>62;};
var eps=[
{t:'The Bowl Under the Plate',i:'🍚',a:[3,9],y:[55,62],same:1,gone:before,need:both,p:'The kitchen, after dark',d:'Dad said six o’clock. It is not six o’clock any more.',b:`
# table @M
Dad said six o’clock. He said it this morning with his mouth full, and he held up six fingers, so that you’d both know what he meant.
It’s eight. There’s a bowl on the table with a plate on top of it, to keep it warm. There’s always a bowl with a plate on top of it. For a long time you thought that was what fathers looked like.
“He’s the fastest man in the world, ya know,” says your mother. She’s sitting backwards on a chair and glaring at the door. “It was in the newspaper. THE FASTEST MAN IN THE WORLD. And where is he? Not HERE!”
> Lift the plate and look under it => Rice, with an egg on it. The egg looks back. “Don’t touch, that’s his,” says your mother. Then she looks at the clock. “Eat the egg,” she says. “That’ll teach him.” -> knife ; bond:M+3 ; keep:egg
> “Where is he?” => “At the border.” She waves her chopsticks at the window. “Some people over there don’t like some people over here. Your father runs back and forth in between until they all get dizzy.” It’s the best explanation of the war that you’ll ever get. -> knife ; stat:intelligence+1
> Sit down in front of the door like a guard dog => You growl once, to practise. “Good,” says your mother. “If he comes in, bite him.” She means it as a joke. You make a note of it. -> knife ; keep:guard ; happy+1
# knife @M
Over the rice pot there’s a shelf, and on the shelf there’s a funny knife. It has three points and paper round the handle, with squiggles on it. You aren’t allowed to touch it. You know that very well. You’ve been told eleven times.
“If somebody’s in terrible trouble,” she once explained, “you throw that one. And then your father’s there. Before you can say radish.”
You think about it. You’re hungry. It’s eight o’clock. There’s an empty chair, and it’s his, and the cat’s begun to look at it. That’s terrible trouble.
Your mother has gone out on the landing to shout at the neighbour’s cat, which has started it.
> Put the knife in the rice pot and shut the lid => It doesn’t fit until you take some rice out. You put the rice somewhere else. Mostly in your sleeve. You shut the lid. “Radish,” you say. -> flash ; keep:pot
> Throw it, the way you’re supposed to => It flies about as far as your own foot. It stands in the floorboards and hums. “Radish,” you say, and take your toes away. -> flash ; keep:throw ; stat:speed+1
> Leave it where it is. Rules are rules => You sit on your hands. Your mother comes back in. She looks at the clock. She looks at you, and at the knife. “You know what?” she says. “I’M in terrible trouble.” And she drops it into the rice pot. -> flash ; keep:mumdid ; bond:M+4
# flash @F
There’s a bang like a wet towel. The whole kitchen is yellow for a moment, and then there’s a man in it.
[throw:He’s standing on one leg, because the knife is where his other foot wants to go.|He’s standing with one foot in the rice pot.] He has leaves in his hair and soot on his nose. In one hand he’s got a knife. In the other hand he’s got somebody else’s helmet.
“WHERE?” says your father. He looks left. He looks right. He looks at the ceiling. “How MANY?”
“One,” says your mother from the doorway. She says it very softly. It’s much worse than shouting. “One child. Two hours. And you’re standing in the RICE, ya know.”
> “It’s eight o’clock,” you say => He goes pale. People say he once stood in front of a thousand men on his own. “It is,” says the fastest man in the world. “Oh dear.” -> five ; bond:F+2
> Run at him and hold on to his leg => There’s rice all the way up it. It’s still the best leg there is. It’s shaking a little. You decide not to tell anybody. -> five ; bond:F+6
> Shout “DAD’S LATE!” as loud as you can => From the floor below, somebody knocks on the ceiling with a broom. “AGAIN?” calls old Mrs. Okubo. -> five ; happy+2 ; bond:M+2
> Turn your back on him. Say nothing => You’re very good at it. He walks round you, and you turn. He walks round you the other way, and you turn. He could be faster than you. He doesn’t even try. -> five ; bond:F-4 ; keep:back
# five @F
“I’ve got five minutes,” says your father. He takes his foot out of the pot and looks for a place to put it. “There are eleven people in a wood, and they’re waiting for me to come back.”
“Who are they fighting?” asks your mother.
“At the moment, nobody. I took the captain’s helmet with me. I think they’re all looking for it.”
Five minutes is a lot. He sits down and eats[egg:. He looks for the egg for a while, and then he looks at you, and then he stops looking for the egg|]. Your mother picks the leaves out of his hair and lays them on the table in a row. “Oak,” she says. “Oak. Beech. Is that BLOOD?”
“Tomato,” says your father. “In a WOOD?” “It was a very unlucky tomato.”
> Fetch the book about the brave snail => He does all the voices. The snail sounds exactly like the Third Hokage. He reads so fast that he’s three pages ahead of the pictures, and you have to make him go back and do it again like a person. -> pot2 ; keep:snail ; bond:F+4
> Put the helmet on => It’s dark in there, and it smells of somebody else. “I’m the ENEMY!” you shout. He laughs. Then he stops, and takes it off your head very carefully with both hands, and puts it on his own, back to front. “No,” he says. “I am. Look, I can’t even see.” -> pot2 ; keep:helmet ; bond:F+3
> “Teach me how to be fast!” => “Everybody thinks it’s the feet,” he says. “It isn’t. You just have to know where you want to be.” He puts one finger on the end of your nose. “I always know where I want to be.” -> pot2 ; keep:nose ; stat:speed+1 ; bond:F+3
> “Stay here. The eleven can go home as well.” => He looks at your mother. Your mother looks at the leaves. “I’d be no good here tonight,” he says at last. “I’d sit on this chair and count to eleven, over and over.” It isn’t a nice answer. But he’s given it to you as if you were big. -> pot2 ; keep:stay ; bond:F+1
# pot2 @F
Then he turns the rice pot over, bites off the cap of his brush, and paints something on the bottom of it. Squiggles, like the ones on the knife. Rice falls on his sandals. Nobody mentions it.
“There,” he says. “That’s my place now. You don’t have to throw anything. If it’s six o’clock and I’m not here, you knock on it.”
“And then you’ll come?”
He’s honest. That’s the awful thing about him. “Then I’ll know that it’s six o’clock,” he says.
Your mother ties his headband tighter than it needs to be. “You come back in one piece,” she says, “or I’ll BREAK you in two, ya know!”
> Knock on the pot at once. Three times => He’s already gone. Bang, wet towel. “What’s happened?” “I was just trying it out.” He thinks about it. “It works,” he says seriously. He kisses you on the head, and then there’s only the kitchen. -> late ; keep:knock ; happy+2
> “Promise that you’ll be on time.” => He gets down on one knee to do it properly. “I promise that I’ll always be on my way,” he says. You’re already in bed when you notice that it isn’t the same thing. -> late ; keep:promise
> Give him the helmet back. “He’ll have a cold head.” => Your father turns the helmet round in his hands. He looks at you for one of his last ten seconds, and that’s expensive. “I’ll tell him who thought of that,” he says. -> late ; keep:kind ; bond:F+4
> ?back| Still say nothing => He waits. He waits a whole one of his five minutes, crouching, with his face right in front of your back. Then he says, “All right,” to the back, and there’s a bang. You wish you’d turned round about one second earlier. -> late ; keep:cold ; bond:F-3 ; happy-2
# late
In the night you wake up, because somebody is being quiet. People who live in a kitchen make a noise. Only somebody who’s come home late is as quiet as that.
He’s sitting at the table in the dark with his boots on, eating cold rice from the bowl. Your mother is asleep opposite him with her cheek on the table. He’s put his cloak over her.
You can hear him counting under his breath. He gets as far as eleven. Then he picks up the plate, very slowly, so that it won’t clink.
> Climb on his knee => He smells of smoke and wood and rice. “You’re supposed to be asleep,” he whispers. “So are you,” you whisper. He’s got no answer to that. By the time you think of another good one, it’s morning, and you’re in bed, and you’ve got a cloak. -> end ; bond:F+5 ; heal+2 ; log:Dad was two hours late. All eleven came home.
> Go back to bed and pretend => You lie there and listen. He washes up the bowl. He washes up the pot. He walks around it for a while, because he can’t find a dry place for the squiggles. It’s the best noise you know. -> end ; happy+4 ; log:Dad was two hours late, and washed up in the dark.
> Hold up eight fingers in the doorway => He looks at the eight fingers. He holds up six, and folds down two of yours with his other hand, one after the other. “I’m working on it,” he whispers. -> end ; bond:F+3 ; keep:eight ; log:Six fingers were promised. It took eight.`},

{t:'A Very Red Tomato',i:'🍅',a:[3,9],y:[59,62],same:1,gone:before,need:both,p:'The market street',d:'Your mother needs five things from the market. She has forgotten two of them already.',b:`
# market @M
Your mother needs five things from the market. She counts them on your fingers, because hers are full of bags. “Rice, leeks, salt, ink. And… ya know. The other thing.”
You’re allowed to carry the eggs. That makes six things, but nobody’s counting.
It’s easy not to lose her. Her hair goes down to her knees, and it’s so red that the tomatoes look ill beside it. [cc_red:You’ve got it too. When the two of you walk through a crowd, it looks like a fire with a smaller fire following it.|Yours is as yellow as your father’s. When the two of you walk through a crowd, people say you look like an egg.]
“FORTY for a leek?” she shouts. The whole street ducks. “Does it SING?”
> Tell the man that she hits people => “Only on Thursdays,” says your mother. “What’s today?” asks the leek man. She smiles at him. You get three leeks for thirty and a carrot for being honest. -> lost ; keep:thursday ; bond:M+3
> Hold up the leek and make it sing => You’ve got a high voice and only one song. Two old women stop to listen. The leek man gives in after the second verse, on condition that there isn’t a third. -> lost ; happy+3
> Hold the eggs. Hold the eggs. Hold the eggs => It’s a responsible job. You walk like somebody carrying a sleeping bear. You’re so careful that you look at nothing but eggs for a whole street, and that’s how it happens. -> lost ; keep:eggs ; stat:perception+1
# lost
You look up, and there’s no red anywhere.
Instead there are three boys sitting on a wall. The biggest is called Gonji. He’s about eight, he’s got a tooth missing, and he’s bored. You can’t have worse luck than that.
“Look,” says Gonji. “[cc_red:A tomato|A duckling].” The other two laugh, because that’s their job. He jumps down and takes hold of your hair, not even very hard, just to see what will happen. “Does it come OFF?”
> Bite him => He tastes of dust. He yells so loudly that a dog starts barking in the next street. Then he pushes you, and you sit down on the eggs. -> scene ; keep:bit ; stat:taijutsu+1
> Hold out the eggs. “Take one. They’re good.” => Gonji stares at the basket. This isn’t in the rules. “What for?” he asks. “You look hungry.” He goes red up to his ears. He really is, you see. His hand has already let go of you, but one of the others gives you a push, because somebody has to, and you sit down on the eggs. -> scene ; keep:gave
> “My dad’s the fastest man in the world!” => “MINE’S at the front,” says Gonji. “He’s been there for two years. He’s not coming fast at all.” His voice has gone funny. He gives you a push so that nobody will notice, and you sit down on the eggs. -> scene ; keep:boast
> Keep quiet and look at your shoes => They’re good shoes. You look at them very hard. After a while he lets go, because it’s no fun, and gives you a push instead. You sit down on the eggs. -> scene ; keep:quietone
# scene @M
It goes dark. That’s because somebody is standing between you and the sun.
You’ve seen your mother angry. You’ve never seen her hair do THAT. It’s lifted up off her back in nine long strands, and the strands are swaying, although there’s no wind.
“Who,” says your mother, “sat my child on the EGGS?”
The other two boys are already in a different part of the village. Gonji can’t run. He’s holding on to the wall with both hands, and his lip is shaking.
> “He did!” => “I see,” says your mother. She bends down until their noses nearly touch. Gonji shuts his eyes. “BOO,” says your mother. He falls over backwards. It’s very funny. A bit later it isn’t so funny, when you see him wiping his face with his cap behind the well. -> hair ; keep:told_on ; bond:M+1
> “Nobody. I slipped.” => It’s the worst lie in the history of the market. There’s a handprint on your shirt. Your mother looks at you for a long time. The nine strands sink down again, one by one. “Slipped,” she says. “Hm.” Gonji looks at you as if you’d just grown wings. -> hair ; keep:covered ; bond:M+3
> “His dad hasn’t come home for two years.” => The hair falls down all at once. She squats on the ground, in the egg, and she asks him what his father’s name is. She remembers it, too. You can see her putting it somewhere. “I’ll ask mine,” she says. “Mine gets around.” -> hair ; keep:asked ; bond:M+4
# hair @M
You sit on the edge of the fountain, and she wipes egg off your trousers with the sleeve of her good coat.
“They used to call me Tomato,” she says. “When I was new here. I had a round face, and I talked funny, and nobody was from where I was from.”
“What did you do?”
“I hit them. All of them. In alphabetical order.” She looks pleased for a moment. “It was GREAT. It didn’t help at all, ya know.”
> “What did help?” => “Somebody found one of my hairs.” She’s got quite quiet, for her. “I was in trouble once. Real trouble, on a road, at night. I pulled out hairs and dropped them behind me. Everyone else was looking for footprints. One skinny boy came along behind with a fistful of red hair and said it was the prettiest thing he’d ever seen.” She blows her nose. “And that’s why you’ve got such a silly father.” -> island ; keep:thread ; bond:M+4
> “I’d like to hit them in alphabetical order too.” => “You can’t read yet.” “Then teach me.” She laughs so hard that she nearly falls into the fountain. On the way home you learn A. It looks like a tent. -> island ; keep:abc ; stat:intelligence+2
> ?cc_red| “I don’t want red hair any more.” => She doesn’t say, “But it’s beautiful.” Everybody else would have said that. She plaits one strand of hers together with one of yours, so tight that you can’t tell which is which. “Then I’ll have it,” she says. “You can carry it for me till you’re big.” -> island ; keep:plait ; bond:M+5
> ?!cc_red| “Why haven’t I got red hair?” => “Because your father was quicker. He’s always quicker.” She pulls out one of her own, a very long one, and ties it round your wrist with four knots. “There. Now you have.” -> island ; keep:plait ; bond:M+5
# island @M
You still need ink. The ink seller is so old that he and his stool have grown together. He’s got a big shell on his counter, and he looks at your mother’s hair before he looks at her.
“Uzushio,” he says.
Your mother stops shouting. She hadn’t even begun. “Yes,” she says.
“I used to sell there. When it was still there.” He pushes the shell across to you. If you hold it to your ear, there’s somebody in it, breathing.
That’s where she comes from, she tells you. It was an island with whirlpools all round it. The people there had red hair and lived to be a hundred out of pure stubbornness. And they could tie a knot in anything, in the wind, or in a storm, or in a monster. The others were afraid of that. So one day they all came at once, with ships.
“And then?” “And then it was very quiet there,” says your mother. “And I’d been sent here already. With one bag, ya know.”
> “Then we’ll go there and build it up again.” => “With what?” You show her what you’ve got: three leeks and a shoelace. She inspects it all very seriously. “That’s more than they had when they started,” she says. -> fifth ; keep:rebuild ; bond:M+3 ; stat:willpower+1
> Listen to the shell for a long time => It isn’t the sea. It’s a whole lot of people who are asleep. You tell her that. She takes the shell and listens too, and stands there in the middle of the market with her eyes shut until somebody bumps into her. -> fifth ; keep:shell ; bond:M+4
> “Teach me to tie a knot in a monster.” => “Later,” says your mother quickly. She puts a hand on her tummy, as if she’d got a stitch. But she shows you how to do one in a leek. It holds. You could tow a cart with it. -> fifth ; keep:leekknot ; stat:intelligence+2
# fifth @M
You’ve got rice, leeks, salt and ink. You’ve got no eggs. Your mother stands in the middle of the street with her eyes shut, looking for the fifth thing.
Gonji is still behind the well.
“You could go over there,” says your mother without opening her eyes. “Or not. I didn’t know what to do at your age either. I only know what I DID.”
> Go over and give him the carrot => He looks at it from all sides, in case there’s something wrong with it. “I’ve got a loose tooth,” he says finally. “I can’t.” So you eat the front half and he sucks the back half. It isn’t a friendship. It’s a carrot. -> home ; keep:gonji ; happy+2
> Go over and push him => He sits down in the puddle. You’re even now. You wait to feel great about it. You’re still waiting at bedtime. -> home ; keep:gonji_foe ; happy-2
> Stay with your mother => She takes your hand and doesn’t say anything about it. At the corner you look round. He’s looking too. -> home
# home @F
[covered:Your mother carries you the last part of the way, although you’re much too big, and tells you that lying is wrong. She says it in a very proud voice.|Your mother carries you the last part of the way, although you’re much too big for it.]
Your father’s home before six. It’s so unusual that you both stop in the doorway and look at him.
“I had a free minute,” he says. He’s holding a frying pan. “I thought I’d make an omelette. Did you bring the eggs?”
Your mother opens her mouth. “EGGS!” she yells. “THAT was the fifth thing!”
> Turn round and show him the back of your trousers => He looks at it for a long time, like a map. “Well,” says your father, “it’s all there.” -> end ; happy+4 ; bond:F+3 ; log:We went to market for five things and wore the fifth one home.
> Laugh until you get the hiccups => You’re all sitting on the kitchen floor. It’s nothing. It’s a Tuesday, and there’s nothing for dinner but leeks. You’ll look for this evening later on, in every pocket. -> end ; happy+5 ; heal+2 ; log:Leeks for dinner. The best evening of the year.
> Tell him about the boys on the wall => He listens with his whole face. “What was the father’s name?” he asks in the end, and your mother tells him, and for a while the two of them look at each other over your head. In spring a thin man gets off a cart at the gate, and Gonji runs right through a fence. -> end ; keep:father_back ; rep+1 ; log:Gonji’s father was on somebody’s list. Then he was on a cart home.`},

{t:'The Rude Guest',i:'🌙',a:[3,9],y:[60,62],same:1,gone:before,need:both,p:'Home, in the middle of the night',d:'Somebody in this house is growling. It isn’t the cat, and it isn’t you.',b:`
# growl
You wake up because somebody’s growling.
It isn’t the cat. You’ve asked the cat. It isn’t Dad, he’s away, and he snores more like a kettle.
You lie there and listen. It’s a very low growl. You don’t hear it with your ears so much as with your tummy. Then it stops, and a voice in the kitchen says quite clearly, “No. No. NO. You can shout as much as you like, ya know. I’m having my tea.”
> Go and look => You take the wooden spoon with you. It lives under your pillow for cases like this. -> tea ; keep:spoon ; stat:willpower+1
> Crawl along the wall in the dark, like a ninja => You knock over the umbrella stand, the umbrella and a bucket that has been standing there since spring. “Come in, great ninja,” says your mother’s voice. -> tea ; happy+1
> Pull the blanket over your head, then go anyway => You count to three. You can count further than that, but you don’t want to know what comes at four. You take the blanket with you. -> tea ; keep:blanket
# tea @M
Your mother’s sitting on the kitchen floor with her back against the stove. There’s a cup beside her. Her shirt’s been pulled up a bit, because she’s hot, and on her tummy there’s a drawing. A big black curl, like a snail’s house, with writing all round it. It’s moving. Very slowly, the way ink moves in water.
She pulls the shirt down fast. But your mother isn’t good at secrets. Her whole face joins in.
“That was my stomach,” she says. “Leeks.”
Leeks don’t growl like that. You’ve eaten many leeks.
> “Who are you talking to?” => She opens her mouth to tell a lie. You can see it coming, a big one with feathers on. Then she shuts it again. “Oh, BOTHER,” says your mother. “Come here.” -> guest ; keep:asked3 ; bond:M+3
> Put your ear against her tummy => It’s hot in there, like a stove door. Something a long, long way down turns round and notices you. Your mother lifts you away at once. Her hands are cold. “Not so close,” she says. And then, “Oh, BOTHER. Come here.” -> guest ; keep:ear ; stat:perception+1
> Offer the tummy the wooden spoon => “What’s that for?” “So that he can hit somebody.” Your mother looks at the spoon. She laughs, and halfway through, it turns into something else, and she wipes her nose on her arm. “Oh, BOTHER,” she says. “Come here.” -> guest ; keep:spoon2 ; bond:M+4
# guest @M
You get half the blanket and half the tea.
“I’ve got a guest,” says your mother. “He lives in there. I didn’t invite him, and he didn’t ask to come. Somebody has to have him, and I’m from a family that’s good at it. We’re tough. We’re like old boots, ya know.”
“Is he nice?”
“He’s HORRIBLE. He’s got the worst manners in the world. He’s been shut up for a very long time, and he’s so angry about it that he’s forgotten how to do anything else.” She drinks. “Tonight there’s no moon. Then he’s loudest. Then I sit here, so that he doesn’t wake you two.”
> “Is he hungry?” => Your mother’s cup stops in the air. She’s been carrying him since she was a child. She’s listened to him every night. “I’ve never asked,” she says slowly. In the silence it’s suddenly so quiet in there that you’d think somebody was listening. -> bread ; keep:hungry ; stat:willpower+1
> “Does Dad know?” => “Dad knows. The old Hokage knows. A few people with very serious faces know. And now you.” She counts on her fingers and finds that you’re the first one who’s been told because of a noise in the kitchen. -> bread ; keep:trusted ; bond:M+3
> “He should go AWAY.” => “If he goes away, he takes the roof with him. And the house. And the street.” She says it as if it were about a cousin. “And me,” she says, but that’s so quiet that you only remember it years later. -> bread ; keep:away
# bread @M
“This is the biggest secret in our house,” says your mother. “It’s even bigger than who broke the blue bowl. You mustn’t tell anybody. Not Mrs. Okubo. Not the cat. If the wrong person hears it, somebody could come and take him. And I’m attached to him. In the stupidest possible way.”
She holds out her little finger. It’s rough, and there’s ink on it.
> Hook your finger into hers => “Now it’s three of us,” she says. Far down there’s a snort. “FOUR,” says your mother, and rolls her eyes. -> bath ; keep:swore ; bond:M+4
> “What do I get for it?” => You bargain until the tea’s cold. The price is one song leek every Saturday, and she has to do the growl for you. She does the growl. It’s so good that the cat leaves the house for two days. -> bath ; keep:swore bargain ; happy+3
> “I’m bad at secrets.” => “I know,” she says. “You get that from me.” She doesn’t pull the finger back. “Then be bad at it for as long as you can.” -> bath ; keep:warned
# bath @M
On Saturday everybody on your street goes to the bathhouse. It’s the best day of the week. There’s steam, there’s a plug that you can pull, and Mrs. Okubo sings.
Your mother always stops at the door. “I’ve got a cold,” she says. She’s had a cold every Saturday since you were born. You’d never thought anything of it.
Today you do. You look at her shirt, and at the place where the curl is.
“Always a cold, that one,” says a woman with a towel round her head, rather loudly. “Thinks she’s too good for us, I dare say. Or she’s hiding something.” The others giggle. Your mother’s ears turn red. Her hair moves, just a tiny bit, at the bottom.
It’s strange. She could throw all of them over the roof, one after the other, tub and all. And she’s standing there with your towel in her hands and doesn’t know what to say.
> Sneeze as loudly as you can. “I’VE got it too! It’s VERY catching!” => You sneeze on the woman with the towel. You sneeze on the soap. In half a minute there’s nobody left in the doorway. Your mother carries you home under her arm and laughs so much that she has to stop twice. That evening you have a bath in the soup pan, both of you, with your feet. -> drawing ; keep:sneeze ; bond:M+6 ; happy+3
> Stay outside with her on the steps => “Go on in,” she says. “They’ve got the plug.” You shake your head. You love that plug. She knows it. So the two of you sit on the steps in the steam that comes out from under the door, and you get half warm. -> drawing ; keep:steps ; bond:M+5
> Go in without her. You like the bath => It’s nice in there. You pull the plug. Afterwards you see her through the steam, standing on the other side of the street, waiting with your jacket. She’s hopping from one foot to the other because it’s cold. She waves. -> drawing ; keep:wentin ; happy+2
# drawing
The next day you’re drawing. You draw your family, because everybody draws their family. A yellow one with long legs. A red one with a very big mouth. You. And because you’re a fair person, you give the guest a place too. He gets a lot of teeth, and next to him a bowl, so that he’s got something as well.
It’s the best picture that you’ve ever made. It’s a pity to have it and not to show it to anyone. Downstairs Mrs. Okubo is sweeping the steps, and she always says “Oh, how LOVELY” about everything.
> Burn it in the stove => It curls up from the edges. The guest goes last. You look at him till the end, so that he isn’t alone. -> after ; keep:kept ; stat:willpower+2
> Give it to your mother, and only to her => She looks at it. She looks for so long that you begin to explain it to her. “I can see who it is,” she says. She’s looking at the bowl. That evening it’s gone, and you never find out where. -> after ; keep:kept picture ; bond:M+5
> Run downstairs. Mrs. Okubo has to see this => “Oh, how LOVELY,” says Mrs. Okubo. “And who’s that with all the teeth?” It feels wonderful, for as long as it takes to say one sentence. “That’s Mum’s guest. He lives in her tummy. But it’s a SECRET.” Mrs. Okubo stops sweeping. -> after ; keep:told ; bond:M-6
# after @M
?kept| It’s a new kind of feeling to know something that nobody else on the street knows. It’s as if you’d got a stone in your shoe, but a nice one.
?kept| In the evening your mother’s frying leeks. She says nothing at all about it. She just puts four bowls on the table, looks at the fourth, coughs, and puts it away again.
?told| In the evening there’s somebody on the roof. You can hear the tiles. When your mother opens the window, two people in white masks are standing there, and one of them has your picture in his hand.
?told| She talks to them for a long time. She doesn’t shout once. That’s how you know how bad it is. From then on there’s always somebody on the roof, and Mrs. Okubo doesn’t say hello any more, but looks at your mother’s apron.
?told| “It was mine,” your mother says at your bedside. She isn’t angry. She only looks tired. “It was the one thing that was mine to tell, ya know. And you gave it away.”
> ?kept| Knock on the table. Two short knocks, for the guest => Your mother freezes. Nothing happens. “He says you’re cheeky,” she says after a while. It’s impossible to tell whether she’s joking. -> end ; keep:knocked ; happy+3 ; log:Mum has a guest. I’m not allowed to say who.
> ?kept| Eat your leeks and wink at her => She winks back. She can’t do it with one eye. She winks with both, and it looks as if she’d got soap in them. -> end ; bond:M+3 ; log:Mum has a guest. I’m not allowed to say who.
> ?told| “I’m sorry.” => “I know you are.” She pulls the blanket up to your chin. She’s kind about it, and it’s real, and all the same she never again talks to him when you can hear it. You’ve lost something there. You’d like to go and look for it, but you don’t know which room it’s in. -> end ; keep:sorry ; bond:M+3 ; happy-4 ; log:I told a secret that wasn’t mine.
> ?told| “You should have hidden it better!” => It comes out loud and hot. Your mother gets up. At the door she stops. “Yes,” she says. “I should have.” That’s all. You’d give a lot if she’d only shouted. -> end ; bond:M-5 ; happy-6 ; keep:blamed ; log:I told a secret, and then I was angry with the wrong person.`},

{t:'The Hat',i:'🎩',a:[3,9],y:[61,62],same:1,gone:before,need:function(){return both()&&B.cc_hat();},p:'The Hokage’s tower',d:'Dad has a new hat. It’s bigger than you are, and it has eaten your birthday.',b:`
# hat @F
Your father has got a hat now. It’s red and white, and it’s so wide that he gets stuck in the pantry door. It means that he’s the Fourth Hokage. It means that he looks after everybody.
At first that was wonderful. People bowed to you in the street. A man gave you a fish.
Then came your birthday. “Six o’clock,” he said that morning, with six fingers. “I’m HOKAGE. If I say that I’m going home, who’s going to stop me?”
There was cake. There was a bowl with a plate on it. You knocked on the pot three times at six, three times at seven, and at eight you went to bed with your shoes on.
It’s the morning after. The chair’s empty again. His other cloak is hanging on the door, and it looks as if it were sorry.
> Go and get him => Your mother’s asleep over the cake. You put on your sandals, on the right feet for once, and take a slice with you in your bare hand. It’s evidence. -> tower ; keep:cake ; stat:willpower+1
> Go and steal the hat => If there’s no hat, there’s no Hokage. You can’t understand why nobody’s ever thought of that. -> tower ; keep:thief ; happy+2
# tower
The Hokage’s tower has two guards at the door. They’re looking for enemies. Enemies are bigger. You walk in between them and somebody’s goat.
Upstairs there’s a queue right down the corridor. There are forty people in it, and every one of them only wants a minute. A woman wants her bridge back. A man wants the goat to stop. An old general wants to tell somebody about one particular hill.
You know some of them. The man at the front is the one who gave you the fish. He isn’t smiling today. He’s been standing here since breakfast, and he’s practising a sentence, over and over, with his lips.
You crawl along between the legs. It’s an advantage in life to be small. Then you’re under a desk, and in front of you there are two feet in blue sandals. They’ve got odd socks on, one green and one with ducks.
> Untie his sandals and tie them together => It takes a while. You only know one knot, but you do it nine times. -> under ; keep:knots
> Pull his trouser leg => The foot jumps. A yellow head comes down beside the desk, upside down. The eyes get very big. “One moment, please,” says the head to the queue. -> under ; keep:pulled
> Listen for a bit => “Of course,” says his voice up there. “No, of course. I’ll come and look at it myself.” He says it to the bridge, and to the goat, and to the hill. He’s got such a kind voice. You used to think that it was only for you. -> under ; keep:listened ; bond:F-1
# under @F
“I was going to come,” says your father under the desk. He’s climbed in with you. He’s folded up like a deckchair, and the hat’s stuck outside. “I had my cloak on. Then a messenger came in, and it was a boy, he was maybe fifteen, and he’d run for two days. I couldn’t say to him that it was six o’clock.”
[cake:You hold out the slice of cake. It’s been under a desk, between forty pairs of legs and in your fist. He eats all of it. He even eats the bit with the hair on.|]
Outside somebody clears his throat. It’s the hill.
> “You look after everybody except me.” => He’s fast. He’s dodged spears and lightning and once a whole wall. He just sits there and lets that one hit him. “Yes,” he says. “This week, yes.” -> hall ; keep:everyone ; bond:F+1
> “It’s all right.” => It isn’t. He knows it, and you know it. But he looks so relieved that you nearly believe it yourself. You’ll do that quite often in your life, and you’ve learned it here. -> hall ; keep:allright ; bond:F+2 ; happy-2
> “I HATE that hat.” => “Me too,” he whispers at once. “It itches. And I can’t look up in it. I keep walking into birds.” You don’t want to laugh. It gets out through your nose. -> hall ; keep:hatehat ; bond:F+3
> “I don’t want you for a dad any more.” => It’s very quiet under the desk. “I understand,” he says at last. He doesn’t say it like a grown-up. He says it like somebody who’s been left behind on a road. Then somebody outside calls for the Hokage, and he bumps his head on the way out. -> hall ; keep:cruel ; bond:F-10
# hall
While he’s standing up there and talking to the hill, the hat’s lying on the floor beside the desk. All alone.
You put it on. It’s dark, and it smells of him, and it goes down to your knees. You can only see the floor. So you walk along the floor and out through the side door, and into the corridor.
Forty people stop talking.
Then forty people bow. They’re bowing to the hat. You can see it by the shoes.
> “EVERYBODY GOES HOME AT SIX!” => It booms wonderfully in there. There’s a silence. “Is that… an order?” asks somebody. “YES,” says the hat. The old general salutes. A woman at the back starts to clap. It’s still the most popular law that the Fourth Hokage ever made. -> law ; keep:law ; rep+1 ; happy+4
> “The goat’s allowed to stay.” => “THANK you,” says a voice. “That’s OUTRAGEOUS,” says another. You turn to the bridge. “And she gets a bridge.” It’s quite easy, actually. You don’t know why he takes so long over it. -> law ; keep:goat ; happy+3
> Stand still. It’s heavy => It’s not just a hat. You stand there with forty people breathing round you, and each of them wants something, and you feel it pressing down on your head right through the straw. You’re very small. Dad’s bigger. But perhaps not all that much. -> law ; keep:heavy ; bond:F+4 ; stat:intelligence+2
# law @F
Somebody lifts the hat off you. The light’s very bright. Your father’s squatting there in odd socks, and behind him the whole corridor is pretending to look at the ceiling.
“Forty people,” he says. “If I say yes to all of them, it’s dark. If I say no to one, it’s always the one who’s run for two days.” He turns the hat round in his hands. “You’re the only one who never gets into the queue. So I never see you standing there. That’s not your mistake.”
He isn’t making a joke. He really wants to know what he should do. That’s frightening. It’s also a bit nice.
> “Then I’ll get into the queue.” => And you do. You go right to the back, behind the goat. It takes two hours. When it’s your turn, he’s standing up. “Name?” he asks. “{S},” you say. “I want Saturday.” He writes it on his own hand, and he doesn’t wash it off until Sunday. -> saturday ; keep:saturday ; bond:F+7
> “You have to say no to somebody who isn’t me.” => He nods slowly. Then he stands up, and goes along the corridor, and says no to the hill. It’s a very polite no. The general is so surprised that he goes home and is nice to his wife. -> saturday ; keep:saturday no ; bond:F+5
> ?cruel/everyone| Say nothing, and walk home alone => He takes one step after you. Then the boy who’d run for two days comes out of the side room and asks where he should go now. You hear your father stop. You hear it very clearly. -> alone ; keep:walked ; bond:F-6 ; happy-5
# saturday @F
On Saturday he’s there. You’ve had a bad feeling about it since Thursday, but he’s there, in his oldest shirt, without a hat.
You go to the river. He’s supposed to be able to do everything, and he can’t fish. He falls in. He falls in so slowly that he’s got time to say, “Oh.” The whole Leaf Village could be attacked just then, and nobody would know where to find him, apart from the forty people behind that bush, who have all just happened to come by.
“Best Hokage’s hat I’ve ever had,” he says, and puts the bucket on his head.
> Push him in again => “TREASON!” shouts the Fourth Hokage, under water. -> end ; happy+6 ; bond:F+4 ; log:Dad missed my birthday. I got a Saturday for it, and a wet Hokage.
> Fall asleep on his back on the way home => You aren’t asleep. You just don’t want to walk, and you don’t want it to stop. He knows. He goes the long way round, on foot, at the speed of ordinary people. -> end ; bond:F+5 ; heal+3 ; keep:longway ; log:The fastest man in the world took the long way home.
# alone @M
Your mother finds you on the stairs, next to the cat.
She doesn’t ask. She sits down, and because there isn’t room, she sits half on the cat. “I shout at him,” she says after a while. “That’s MY way. Then it’s out, and I can like him again. But if you never let it out, ya know, it goes hard. Like old rice.”
He comes home at ten past nine. He stops outside your door. You see his feet in the crack under it, two shadows, for a long time.
> Open the door => You don’t say anything, and neither does he. He sits down on the floor against your bed. In the morning he’s still there, with a crick in his neck and the pattern of your carpet on his cheek. -> end ; bond:F+7 ; keep:opened ; log:I was angry with Dad for a whole day. Then I opened the door.
> Turn over to the wall => The feet stay until you’ve counted to a hundred. When you look again, there’s only light in the crack. It’s a small thing. You have hundreds of evenings left to make up for it. You think. -> end ; bond:F-4 ; keep:shut ; happy-3 ; log:Dad stood outside my door. I turned over to the wall.`},

{t:'Six O’Clock on the Tenth',i:'🍥',a:[3,9],y:[62,62],same:1,gone:before,need:both,p:'Home, in the year of the baby',d:'Your mother has swallowed a melon. That’s one explanation. The other one is worse.',b:`
# melon @M
Your mother’s as round as a rice pot. She can’t see her feet any more, and she blames the feet.
“That’s your brother in there,” she says and puts your hand on the place. Something kicks it. Hard.
“He’s got no manners,” you say.
“He’s got company,” says your mother. She winks at you with both eyes. [told:Then she remembers that you two don’t talk about that any more, and looks out of the window.|You’re the only one in the room who gets it.]
Everybody’s asking you whether you’re looking forward to it. They all do it in the same voice, as if you were a small dog.
> Shout “HELLO! I LIVE HERE TOO!” at the tummy => There’s a pause. Then he kicks three times. “He’s knocking,” you say. “As if I were a pot,” says your mother. -> names ; keep:hello ; happy+2
> “Where’s he going to SLEEP?” => “In your room.” You go and measure it. There’s room for him if he sleeps standing up. You tell her so. She writes it down for him, very seriously. -> names ; keep:room
> “Can’t we get a goat instead?” => “I asked,” says your mother. “Too late, ya know.” But she tells everybody about it, and for weeks strange people ask you in the street how the goat’s coming along. -> names ; keep:goatjoke ; happy+1
> “You’ve already got ME.” => She stops laughing. She takes your whole face in her hands. “Listen,” she says. “I don’t cut it in half. I get a second one. That’s how it works. I don’t know who invented it.” You’d like to believe that. You ask to see it in writing. -> names ; keep:jealous ; bond:M+3
# names @J
?J| There’s a visitor, and he takes up the whole kitchen. He’s got white hair down to his belt and wooden shoes, and he kisses your mother’s hand and gets a dish-cloth in the face for it. That’s Jiraiya. He was Dad’s teacher. He writes books.
?!J| On the table there’s a book that Dad’s old teacher wrote. He’s got a toad on the cover, and Dad has read it so often that it falls open by itself.
“The hero in it never gives up,” says your father. He’s here at midday. He’s holding a spoon and looking at your mother’s tummy as if it were a sunrise. “He’s called Naruto. We thought, if you agree…”
[J:“I got that name while I was eating SOUP,” says Jiraiya in horror. “It’s the pink thing that swims on top! You can’t call a child after a TOPPING!”|You know that word. It’s the pink swirly thing that swims on top of the soup.]
Everybody’s looking at you now. You’re being asked. It doesn’t happen often.
> “Naruto’s good. Then everyone’ll be pleased when he comes.” => Your father’s spoon stops. “Because of the soup,” you explain. “Oh,” says your father. He has to go and look for something in the pantry for a while. -> present ; keep:named ; bond:F+4 ; bond:M+3
> “Call him Snail.” => [snail:“Like in the book,” says your father at once, and you see that he’d actually do it.|“That’s his middle name,” says your father at once, without so much as a smile.] Your mother puts her foot down. She can’t see where, but she puts it down. -> present ; keep:snailname ; happy+3
> “I don’t care what he’s called.” => It’s quiet for a moment. “That’s all right,” says your father. “You don’t have to know that yet.” It would have been easier if he’d told you off. -> present ; keep:dontcare ; bond:F-1
# present
It’s October. The basket’s been standing in your room for a week. There’s nobody in it. You’ve tried it out, you still fit if you put your legs over the edge.
Everyone has put something in there for him. Mrs. Okubo has knitted something, nobody knows what. Your father’s put in the brave snail. So now there’s a gap on your shelf.
You stand in front of the basket. You’ve asked everybody what a brother does. Your father said, “He looks at you to see how it’s done.” Your mother said, “He breaks your things and then he hits anybody else who tries it, ya know.” Mrs. Okubo said that hers had gone to sea and still owed her a hat.
Nobody’s said what YOU’RE supposed to do. You’ve got a wooden frog in your hand. It’s called Frog. It’s got one eye, and you’ve had it since always.
> Put Frog in the basket => You go away. You come back and say goodbye again. You explain to Frog that it isn’t for ever, just until the new one can manage alone. You’re very brave about it until bedtime. -> tenth ; keep:frog ; happy-1 ; stat:willpower+2
> Lend him Frog. With a contract => You draw the contract yourself. One frog, one baby, and an arrow that goes back to you. Your father signs as a witness. “It’s watertight,” he says. -> tenth ; keep:frog contract ; stat:intelligence+1 ; happy+1
> Take the snail back out and hide it under your pillow => It was yours first. Nobody notices. That’s what makes it so horrible: you lie on top of it, and it’s hard, and nobody notices. -> tenth ; keep:tooksnail
# tenth @M
On the tenth of October your mother’s got her coat on. There’s a bag by the door, and an old midwife beside it who looks at the clock as if it owed her money.
“It’s just for two days,” says your mother. “It’s a place that I’m not allowed to tell you about. It’s boring there. It’s a cave with a bed in it.” She claps her hand over her mouth. “BOTHER.”
Mrs. Okubo from downstairs is going to look after you. She’s brought her knitting. She’ll be asleep by eight.
Your mother gets down on her knees to do up your button. It takes her three goes, and then she can’t get up again. So you’re the same height, for once. “Now,” she says. “What do I get to take with me?”
> A hug, right round the melon => It’s hard to get your arms round. You need the whole kitchen for it. She holds on for longer than usual, and she smells of leeks and ink. “That’ll keep,” she says into your hair. “That’ll keep for two days, ya know. Easily.” -> six ; keep:hug ; bond:M+6
> “Bring him back quickly. I want to show him the pot.” => “As fast as I can,” says your mother. “And I’m married to the fastest man in the world. Something must have rubbed off.” -> six ; keep:showpot ; bond:M+4
> “I don’t want him. Leave him there.” => Something goes over her face, quite quickly. Then she kisses you on both eyes. “Tell him that yourself,” she says. “In two days. LOUD.” You don’t wave. She waves enough for two, right down to the corner. -> six ; keep:badbye ; bond:M-2 ; happy-3
> ?ear/hungry/spoon2| Knock twice on the melon, lower down. “And you behave.” => The midwife drops her glasses. Your mother has gone quite stiff. She’s listening inwards. “Well?” you ask. “He says he’s never behaved in his life,” says your mother slowly. “But he heard you.” -> six ; keep:behave ; bond:M+5
# six @F
Your father’s the last to go. He’s got the cloak on, the one with the flames. The hat’s staying here.
“I’m bringing them both home,” he says. “Mum and Naruto. And then I’m taking a week off. I’ve told forty people. I said it to the goat.”
“What time?”
You both know what’s coming. [shut/walked:Things aren’t quite right between you two since the matter with the hat. He holds up his hand all the same.|He holds up his hand.] Five fingers, and a thumb from the other one.
“Six o’clock,” says your father.
> Hold up six fingers as well => You put your fingers against his, one after the other. They’re all there. Bang, wet towel. A bit of yellow hangs in the air for a moment, and then it’s gone too. -> wait ; keep:six ; bond:F+4
> “You’re always late anyway.” => “Yes,” says your father. He’s still smiling, but he’s smiling a bit lower down. “But I always come.” Bang. You wanted to say something else, straight afterwards. You save it for later. -> wait ; keep:lateword ; bond:F-2
> “Take the frog with you. It’s for luck.” => He puts it in his chest pocket, with its one eye looking out. “Now nothing can happen,” he says to it. Bang. -> wait ; keep:frogdad ; bond:F+5
# wait
You lay the table. It takes a long time, because you’re doing it properly.
A bowl for Dad, with a plate on it. A bowl for Mum, with a plate on it. Then you think for a bit, and you get the smallest bowl out of the cupboard, the one for salt, and put it at the end. You look for a plate that’s small enough. You use a button.
Then you sit there with your hands in your lap, like on a feast day. You practise what you’re going to say to him. “Hello. I’m {S}. That’s your bowl. Don’t touch the knife.” It’s a good beginning, you think. It’s got everything in it.
It strikes six. It strikes seven. It strikes eight. Mrs. Okubo’s asleep in the chair with her mouth open. Outside, all the dogs in Konoha have started barking at once.
> Knock on the pot three times => It’s cold. You listen with your ear against the metal. For the first time in your life you’ve got the feeling that it isn’t true that he’s on his way. -> end ; keep:knock10 ; log:The tenth of October. I laid the table for four.
> Sit down in front of the door and wait => You’ve got the wooden spoon with you. Whoever comes in through that door is going to be told what time it is. -> end ; keep:door10 ; log:The tenth of October. I laid the table for four.
> Climb on the chair and look out of the window => There’s a light over the hills, where there isn’t a street. It’s red. It’s a very pretty red, and it’s getting bigger. -> end ; keep:window10 ; log:The tenth of October. I laid the table for four.`}
];
window.CC_MK=eps;
CCHILD.couple('minato_kushina',{title:'Minato and Kushina',icon:'⚡',village:KON,clan:'clan_namikaze',clans:['clan_uzumaki'],blood:{clan_namikaze:50,clan_uzumaki:50},by:[55,59],chance:0.06,
  blurb:'A legendary father who is never home on time, and a loud, warm mother with a secret. You are born in Konoha as a Namikaze, with Uzumaki blood, a few years before your little brother Naruto. You may take after either of them. In this life your parents are four years older than history says. The night of the tenth of October is still coming.',
  year:function(y){return 'Year '+y+' · you are '+['zero','one','two','three','four','five','six','seven'][62-y]+' on the night of the Nine-Tails';},
  tl:{char_minato_namikaze:[34,62],char_kushina_uzumaki:[34,62]},father:{id:MI,rel:75},mother:{id:KU,rel:82},gifts:{speed:6,chakra_reserve:8},
  sibs:[{id:NA,by:62,rel:60,born:'Your brother Naruto was born on the tenth of October.'}],
  birth:function(l){return l==='mother'?'⚡ A lot of red hair and a very loud voice: you take after Kushina. Minato was going to be there at six. He came at eight, with leaves in his hair.':'⚡ Yellow hair that stands up at the back: you take after Minato. He was going to be there at six. He came at eight, with leaves in his hair.';},
  night:{year:62,id:'kyuubi',i:'🌙',t:'It is after nine',d:'The tenth of October. Three bowls, two plates and a button. Nobody has come home.',b:'Stay up'},
  cast:{F:MI,M:KU,N:NA,K:KA,H:HI,J:JI,I:IR},
  thread:{i:'🍚',eps:eps}});
})();
