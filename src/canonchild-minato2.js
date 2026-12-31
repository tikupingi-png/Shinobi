/* ---------- Child of Minato and Kushina, chapters 6 to 10 (canonchild-minato2.js): after the night ----------
   They read what the night left behind: which of your parents came home, who carries the fox, and what you said on the last evening. */
(function(){
'use strict';
var MI='char_minato_namikaze',KU='char_kushina_uzumaki',NA='char_naruto_uzumaki',HI='char_hiruzen_sarutobi',KA='char_kakashi_hatake',JI='char_jiraiya',IR='char_iruka_umino';
var B=EPISODE.BASE;
function past(){return !!(S.crisis&&S.crisis.past&&S.crisis.past.kyuubi)||curYear()>62;}
function nar(){return past()&&CCHILD.here(NA)&&!!CCHILD.fam(NA);}
/* he doesn't count you as his {bro}: you gave him up and never told him, or something broke that nobody has mended */
B.cc_far=function(){var f=CCHILD.fam(NA);return CCHILD.is('stranger')||CCHILD.is('apart')&&!CCHILD.is('told_n')&&!CCHILD.is('mended')||!!f&&f.rel<30;};
/* a chapter nobody came to: he waited, and it shows */
function alone(){var f=CCHILD.fam(NA);if(f)f.rel=Math.max(0,f.rel-12);}
CC_MK.push(
{t:'Four Knocks',i:'🧺',a:[3,10],y:[62,64],same:1,need:nar,after:past,open:function(){return B.cc_two()?'home':B.cc_none()?'gone':'one';},p:'Home',d:'The table is still laid. There is somebody at the door, and there is a noise in the basket.',b:`
# gone @H
It’s morning, and nobody has told you what time it is.
[n_there:You remember it in pieces. Wet grass. Gold light. A hand on your hair. Then somebody carried you, and you don’t know who.|You slept in a cellar, under a curtain, between forty other children.] The kitchen’s still there. Half the street isn’t. The bowls are on the table with their plates on, and there’s dust on the plates.
Somebody knocks. People who knock don’t live here. [H:It’s the old Hokage, the Third. He’s got the hat on again. It’s Dad’s hat.|It’s a woman from the tower with soot on her sleeves and a list in her hand. She puts the list away when she sees you.]
“Are they late?” you ask.
[H:The Third takes the hat off. He sits down on the floor, although there are chairs.|She sits down on the floor, although there are chairs.] “No,” comes the answer, after a while. “They aren’t late, child. They’re not coming.”
> “They always come. Dad said so. He said ALWAYS.” => “He was on his way.” It’s said so quietly that you have to lean forward. “Right up to the end he was on his way to you. I’d swear to that anywhere.” -> baby ; keep:onway ; trauma+6
> Lift the plate off Dad’s bowl => It’s just rice. You don’t know what you expected. You put the plate back on, and you push it straight, so that nothing gets cold. -> baby ; keep:plate ; trauma+6
> ?badbye| “I told Mum I didn’t want him.” => “And what did she do?” You think. “She waved. Enough for two.” “Then she’d understood it,” you’re told. “Mothers hear the other thing. The one underneath.” You cry then. It’s loud, and it takes a long time, and nobody looks at a clock. -> baby ; keep:forgiven ; heal+3
> “Where’s the baby?” => For the first time that morning something in the face opposite you moves. “You’re the first person who’s asked that.” -> baby ; keep:askedbaby ; stat:willpower+1
# one
?cc_m| Your mother’s in bed. She’s never in bed. She’s so white that her hair looks as if it belonged to somebody else, and whenever she turns over, she bites the blanket so that you won’t hear anything.
?cc_m| On the table there’s a bowl with a plate on it. “He’s late,” you say. “Yes,” says your mother. She’s got hold of your wrist. “He’s very late this time, ya know.” Then neither of you can say anything for quite a while.
?cc_f| Your father’s sitting at the table. It’s six o’clock in the morning. He’s never been home so early, and you’d give it back at once.
?cc_f| He’s got soot in his ears, and he’s holding a bundle as if it might go off. In front of him there’s a bowl with a plate on it. It isn’t his. “She said I should tell you,” he begins. He begins it four times. He’s the fastest man in the world, and he can’t get to the end of one sentence.
> Fetch the smallest bowl and push it across the table => It’s the one for salt. The button’s still lying on it. It’s looked at for a long time. “You laid the table for all of us,” you hear, and then you’re held so tightly that the bundle complains. -> baby ; keep:smallbowl ; heal+2 ; trauma+4
> Ask what happened => You’re told. Not everything, but nothing that isn’t true. That’s rare. In the years to come a great many people are going to lower their voices when you walk in, and you’ll always be glad that somebody didn’t. -> baby ; keep:truth6 ; trauma+6 ; stat:willpower+2
> Knock on the pot three times, just in case => [cc_f:Your father’s hand twitches. He’s here. He’s sitting right here. “She always said that I wouldn’t hear it,” he says. “I heard it every time.”|Your mother lets you do it. She listens too. She knows better, and she listens too.] -> baby ; keep:justincase ; trauma+4
# home
It’s six o’clock, and everybody’s home. It’s six in the MORNING, but you don’t want to be petty.
[cc_quiet:Nothing has happened. That’s the whole story. There was a cave with a bed in it, and it was boring, and then there was somebody screaming in it who hadn’t been there before.|Half the street’s gone. There’s a smell of smoke, and people are carrying doors past the window. Your father’s got soot in his ears, and his hands won’t keep still. But he’s got them both with him, and he’s got you, and he keeps counting: one, two, three, four.]
Your mother’s in bed, eating out of the bowls. All of them. “I was HUNGRY, ya know,” she says with her mouth full. Your father’s fallen asleep. He’s standing up. He’s leaning on the pantry door with a nappy on his shoulder.
> “You’re late,” you tell him => He wakes up at once. “Yes,” he says. “Yes, I am. Good morning.” And he gets down on the floor and holds on to you for longer than is comfortable. You let him. He seems to need it. -> baby ; bond:F+4 ; happy+4
> Take the button off the smallest bowl => “It’s for him,” you explain. Your mother puts her chopsticks down. “He can’t eat rice yet.” “I know THAT. It’s so that he knows where he sits.” Now she’s crying into the leeks. Honestly, you can’t do anything right today. -> baby ; bond:M+4 ; keep:smallbowl ; happy+3
> Climb into bed beside your mother => It’s warm there, and full of rice. She lifts the blanket without looking, as if she’d kept the place free. -> baby ; bond:M+5 ; heal+3
# baby @N
So this is him. He’s the size of a loaf. He’s red and creased, and he’s furious.
[cc_na:He’s got three thin lines on each cheek, as if somebody had begun to draw a cat and been called away. Everyone who sees them stops talking for a moment.|He’s got a bit of yellow fluff on his head. It’s standing up at the back.]
?cc_me| You’re hot. You’ve been hot ever since that night, in your tummy, as if you’d swallowed a stove. Everybody else is looking at the basket. [H:The old Hokage isn’t. He’s looking at you.|One or two of them aren’t. They’re looking at you.]
He screams. He’s been at it for hours. They’ve tried milk, and singing, and a rattle, and a very famous medic.
> Give him your finger => He grabs it. He’s got a grip like a crab. He goes on screaming for a moment, out of habit, and then he forgets what it was about. You can’t get your finger back. You need it. You stay sitting there until lunch. -> stairs6 ; bond:N+8 ; keep:finger
> Sing the only song you know, about the leek => It’s a stupid song. He stops in the middle of a scream and looks for you with eyes that can’t see that far yet. [M:“That’s MY song,” says your mother.|It was Mum’s song first. It belongs to three people now.] -> stairs6 ; bond:N+7 ; keep:leeksong
> ?frog| Look in the basket for Frog => Frog’s lying underneath him, with its one eye squashed against his ear. You pull it out and hold it up where he can see it. The screaming stops. There’s a silence, and two people without any teeth look at each other. -> stairs6 ; bond:N+7 ; keep:frogfriend
> Go outside. It’s too loud in here => You sit on the stairs. You can hear him through two doors. He’s got good lungs, you’ll have to give him that. After an hour you catch yourself listening for whether he’s still there. -> stairs6 ; bond:N-4 ; keep:stairs
# stairs6
There’s somebody sitting on the stairs. [K:He’s been there since it got light. He’s a boy of fourteen or so with silver hair that points to one side, and a mask over his nose. You know him. That’s Kakashi, from Dad’s team. He once let you hold his dog.|He’s been there since it got light. It’s a young man in a white mask, one of those who used to be on the roof. He’s taken the mask off. Under it he’s got pimples.]
“They sent me away,” he says to the banister. “Yesterday evening. They said it was too dangerous. I was standing behind a wall of light, and I could SEE it.” His hands are lying on his knees as if they belonged to somebody else. “I wasn’t there again,” he says.
From inside comes a yell. He flinches. [K:He looks at the door with his one eye, the way the cat looks at the bath.|He looks at the door as if the fox were in there.]
You’re {age}. He’s nearly grown up. It’s an odd thing that you’re the one standing on the higher step.
> “Do you want to see him? He’s very ugly.” => He comes as far as the doorway. No further. From there he looks into the basket for a long time. “He’s got Sensei’s hair,” he says, or something like it, very hoarsely. After that there’s somebody on the roof opposite almost every night. You don’t tell anyone. You put a rice ball out on the windowsill sometimes. In the morning it’s gone. -> milk ; keep:guard6 ; bond:K+10
> Sit down next to him and say nothing => He’s cold right through. You move closer until your shoulders touch. You both look at the same bit of banister. After a time he says, “Thanks.” After another time you say, “For what?” He doesn’t know either. -> milk ; keep:sat6 ; bond:K+8 ; heal+2
> “Why didn’t you help them?” => He doesn’t defend himself. He nods, as if you’d told him what time it was. You’d like to have it back at once, but he’s already standing up, and on the step there’s just the place where he was sitting. -> milk ; keep:asked6 ; bond:K-10 ; happy-3
# milk
The first problem is milk.
The second one is what happens to the milk afterwards. Nobody had warned you.
[cc_m:“You hold the top, I’ll hold the bottom,” says your mother from the bed. She can’t sit up by herself, but she can give orders lying down.|cc_f:“I’ve read three books about it,” says your father. He’s holding a nappy like a map of enemy country. “They contradict each other.”|“You hold the top, I’ll hold the bottom,” says Mrs. Okubo. She’s got a clothes peg on her nose. She brought up five, she says, but that was in peacetime.] It takes three people and a towel. At the end all three of them are wet, and the only one who’s dry is lying there and looks satisfied.
Then he’s got the bottle, and all at once it’s quiet. He drinks with his eyes open. He’s looking straight at you. He looks as if he were trying to remember where he knows you from.
> “I’m {S}. That’s your bowl. Don’t touch the knife.” => You’d practised it. It comes out a bit shaky. He listens with his whole forehead. When you’ve finished, he burps, and you decide to take that as a yes. -> decide ; keep:hello6 ; bond:N+6
> Tell him what they were like => You don’t get far. You start with the leaves in the hair, and then you have to stop, and then you do the noise with the wet towel. He jumps. Then he makes a face that nobody’s seen before. “That’s only wind,” somebody says. It isn’t wind. You know what a laugh is. -> decide ; keep:laugh6 ; bond:N+8 ; heal+3
> “You drink too much. That’s got to last for everybody.” => He drinks on and pays no attention to you. He’s got a hand round the bottle and a hand round your sleeve, and he’s clearly planning to keep both. -> decide ; keep:strict6 ; bond:N+3
# decide
?cc_none| “He’s going to a house for small children,” you’re told. “People mustn’t find out whose son he is. [cc_na:There’s something in him that they’re afraid of.|His father had enemies.] It will protect him. He’ll be called Uzumaki, and nobody will ask. And you’ll come to the tower. There’s a room with a view.”
?cc_none| Everybody in the room is big, and everybody’s decided already. You can see it by their shoes.
?!cc_none| It’s the first week. Nobody in this house has slept. [cc_two:Your parents talk to each other in half sentences, and even those are about nappies.|There’s only one grown-up left for two children and all of that sadness, and one isn’t enough.] The dishes are up to the tap. Somebody comes by every hour who means well and wants a cup of tea.
?!cc_none| Nobody’s asked you anything for days. You’re standing in the middle of the kitchen, and people walk round you, like a chair.
> ?cc_none| Hold on to the basket with both hands. “He lives in MY room. I’ve MEASURED it.” => They explain it to you. You don’t let go. They explain it better. You don’t let go better. In the end there’s a cough at the door, and old Mrs. Okubo’s standing there in her nightcap, with a suitcase and nine kilos of wool. “I snore,” she says[told:. She doesn’t look at you. “And I was a silly old woman about your mother’s guest. I’d like to make up for it”|]. “Otherwise I’m free.” -> stone6 ; keep:together okubo ; bond:N+10 ; stat:willpower+3
> ?cc_none| “Will it be warm there?” => “Very warm.” “And do they have the snail book?” There’s a pause that’s a bit too long. So you put the snail in the basket yourself. You let them carry him down the stairs. You’re being sensible. Everybody says so. -> stone6 ; keep:apart snailgiven ; trauma+5
> ?cc_none| “Take him away. If it weren’t for him, they’d be here.” => Nobody contradicts you. That would have been the moment for it. The basket goes down the stairs, and it’s quiet, and it’s exactly as quiet as you’d wanted it. -> stone6 ; keep:apart blamedn ; bond:N-15 ; trauma+8
> ?!cc_none| Take over the night. “I’m awake anyway.” => You’re not allowed to lift him. You’re allowed to sit there and say, “Shh.” You’re good at it. At four in the morning you hear yourself telling him about the hill and the goat. He’s a very good listener if you don’t mind the smell. -> stone6 ; keep:together nightshift ; bond:N+8
> ?!cc_none| Drop a plate. On purpose => It’s wonderfully loud. Everybody turns round. Then somebody at last picks you up, in the middle of all the bits, and says into your neck, “There you are.” You were there the whole time. But it’s good to hear. -> stone6 ; keep:together plate6 ; happy+2
> ?!cc_none| Move out. Under the table, with a blanket => You live there for two days. You’ve got a visitors’ bell. On the second day a hand comes under the tablecloth with a rice ball in it, and doesn’t ask for anything. -> stone6 ; keep:together undertable ; bond:N-2 ; happy+1
# stone6
?cc_two| On Sunday your father takes all of you out on the roof of the tower, because the village wants to see the baby. The whole square’s full. [cc_quiet:People have brought drums.|Many of them have got bandages on, and they’re standing in between heaps of beams. They want to see something that’s whole.]
?cc_two| He holds Naruto up. There’s a roar. Naruto roars back. He’s louder. Then your father bends down and holds you up as well, with the other arm, although you’re much too big for it. For a moment there’s nothing under you but air and hats.
?!cc_two| On Sunday it rains. There’s a new stone with a great many names on it, and the whole village’s standing in front of it in black. You’ve been put right at the front. Your shoes are letting in water.
?!cc_two| When it’s over, they all go past you, one by one, and every one of them bows. You know that from somewhere. You once walked along a corridor under a hat, and forty people bowed to it. They’re not bowing to you now, either.
> ?cc_two| Wave => You wave. Six hundred people wave back. You try it with the other hand. It works with that one too. “Careful,” says your father in your ear. “One gets used to it.” -> night ; keep:wave ; happy+4 ; bond:F+3
> ?cc_two| Hold on to his ear and look only at the baby => He’s got a drop of rain on his nose. He’s squinting at it. Down there everybody’s shouting his name, and he’s only interested in the drop. You like him a bit more for that. -> night ; keep:drop ; bond:N+5
> ?!cc_two| Bow back. To every single one => It takes an hour. Your neck hurts. Near the end the man comes who once gave you a fish. He hasn’t got a fish. He gets down on his knees in the mud and does up your shoe. -> night ; keep:bowed ; stat:willpower+2 ; heal+2
> ?!cc_two| Go up to the stone and look for the letters => You can only read A for certain. It looks like a tent. [cc_f:There’s one in KUSHINA, at the very end.|There’s one in MINATO, in the second half.] You put your finger into it. It fits. You stay standing like that, in a very small tent, until somebody comes to fetch you. -> night ; keep:tent ; heal+4
> ?!cc_two| Run away => Nobody holds you back. You run until there isn’t any black left. You’re sitting under the ramen shop’s counter, and a hand comes down with a bowl. It’s got an egg in it. The hand doesn’t say anything. -> night ; keep:ranaway ; heal+3
# night
Night. The moon’s back, as if nothing had happened.
[apart:You’ve got the room to yourself. You sit on the floor where the basket was. There’s a mark in the dust, a square one.|He’s asleep at last. He sleeps with his fists up, like somebody who’s still got an appointment.]
[cc_two:In the kitchen a chair creaks. Somebody’s washing up very quietly.|The rice pot’s standing on the shelf. You take it down. The squiggles on the bottom are still there. He used good ink.]
> ?!cc_f| Knock three times => You wait. You wait as long as it takes to eat a bowl of rice. It’s only a pot. [apart:You keep your ear against it until it’s warm. Then you put it under the bed, at the very back.|You’re about to put it away when there’s a knock behind you. Then another. Then two more. He’s lying in his basket, and he’s kicking the side, fast asleep. Four. You stay up for a long time to see whether he’ll do it again.] -> end ; keep:fourknocks ; heal+2 ; log:They didn’t come home. My brother did.
> ?cc_f| Knock three times => Bang, wet towel. He’s come from the next room, a distance of four steps. “What’s happened?” “Nothing,” you say. “I only wanted to see.” Behind you there are four little thumps against the basket. He’s kicking in his sleep. “Him too,” says your father. -> end ; keep:fourknocks ; bond:F+5 ; heal+3 ; log:The tenth of October is over. Dad still comes when I knock.
> ?!apart| Put your hand in the basket and leave it there => In the morning your arm’s asleep, and your brother’s got your thumb in his mouth. He’s got no teeth. It still feels as if somebody had signed something. -> end ; bond:N+5 ; heal+3 ; log:I slept on the floor next to a basket. It was my idea.
> ?apart| Lie down in the square in the dust => It’s too small for you. You fit if you make yourself very round. You think about a loaf with yellow fluff in a warm house where nobody knows about the snail’s voice. -> end ; keep:square ; happy-6 ; log:They took my brother to a warm house. I was very sensible about it.`},

{t:'Catch Him',i:'🍜',a:[7,14],y:[64,67],miss:alone,need:nar,after:past,open:function(){return CCHILD.is('apart')?'fence':'road';},p:'Konoha, on fair day',d:'He can run now. Nobody was ready for that.',b:`
# road @N
Naruto can walk now. No, that’s wrong. He’s never walked. He got up one day and he was running, and since then the whole family’s been behind him.
It’s fair day. You’ve got ten ryō, and you’ve got HIM[M:, because your mother has pushed him into your arms and shouted, “Two hours! Don’t LOSE him!”|]. He’s wearing his trousers back to front. He wants to go everywhere at once.
“{S}! {S}! A DUCK!” It’s a hat. “{S}! A HORSE!” It’s Mrs. Okubo.
Over by the river are the others from the Academy. They’ve got a raft. “Come on!” they shout. “But not with the baby!”
> Put him on your shoulders. He’s coming along => He holds on to your ears and steers. You’re the tallest {kid} at the fair. The raft sinks with nine children on it, and he’s the only one who stays dry, because you’re standing on the bottom. -> crowd ; keep:shoulders ; bond:N+7
> “Sit HERE. Don’t MOVE. I’ll be back in a minute.” => He nods. He sits on the box and holds on to it with both hands so that he won’t move by accident. You get five minutes of raft. They’re great minutes. Then you look round, and there’s a box. -> lost ; keep:leftbox ; happy+2
> Tie him to you with a string => He thinks it’s a game. You’re the dog. You were sure that it would be the other way round. -> crowd ; keep:string ; bond:N+4 ; happy+2
# fence @N
Behind the house for small children there’s a yard, and round the yard there’s a fence. In the fence there’s a gap, as wide as a hand.
You aren’t allowed to come here. It was explained to you very kindly. If somebody sees you with him, they’ll put one and one together, and then he won’t be safe. So you just go past sometimes. On Thursdays. And on the other days.
He’s about three. He’s sitting on the ground all by himself, talking to a stone. The others are playing at the far end, and whenever he goes over there, they’re playing somewhere else.
He looks up. He’s got Dad’s hair. It hits you like a door.
“Who’re you?” he asks.
> “Nobody.” => He thinks it over. “Hello, Nobody,” he says, very politely, and pushes his stone through the gap, because one should give a guest something. It’s warm. You’ve still got it. -> fence2 ; keep:nobody ; bond:N+5 ; trauma+3
> “I’m your {bro}.” => It’s out. It’s been out for one second, and the sky’s still up there. “Oh,” says Naruto. He puts his whole arm through the gap, up to the shoulder, and takes hold of your sleeve. “Are we going home now?” -> fence2 ; keep:told_n toldearly ; bond:N+14 ; trauma+3
> Walk on quickly => “BYE!” he calls after you. He always shouts that after everybody. You find out later that he counts them. -> fence2 ; keep:walkedon ; bond:N-5 ; happy-4
# fence2 @N
After that you come more often. You can’t help it. You bring rice balls. You bring a sock with a face on it. [snailgiven:He tells you about a snail that never gives up. It’s his favourite book. The snail’s got a boring voice, he says, because the woman reads it like that. You do the right voice for him through the fence.|You tell him about a snail that never gives up, and you do all the voices.]
Then there’s the fair, and the children from the house are allowed to go, in pairs, on a rope. He’s at the end of the rope. There’s an odd number of them. Nobody’s holding his other hand.
You’re standing on the other side of the street with your friends from the Academy. He’s seen you. He lights up like a lantern shop.
> Cross the street and take his other hand => The woman at the front of the rope opens her mouth. You look at her the way Mum looked at the leek man. She shuts it again. Your friends are staring. Let them. -> crowd ; keep:tookhand ; bond:N+10 ; stat:willpower+2
> Shake your head a tiny bit. Not now => He understands. That’s the terrible thing. He’s three, and he understands it at once, and puts his hand down, and looks in a different direction, so that he won’t give you away. -> crowd ; keep:shook ; bond:N-6 ; happy-6
# lost @N
You’re Dad’s child. You ought to be fast. You run up and down the whole fair, and with every step there’s more crowd and less Naruto.
[thread:Then you see it on the ground. A noodle. Three steps on, another one. Somebody small has gone this way with a leaking bowl. Other people look for footprints. You’ve been told about that.|Then you see it on the ground. A noodle. Three steps on, another one. Somebody small has gone this way with a leaking bowl.]
He’s standing behind the ring-toss stall, and he isn’t alone. [gonji/father_back/covered/gave:It’s Gonji. He’s grown. He’s got a new tooth and your brother on his arm. “Is this yours?” he asks. “He told me I was a horse.”|It’s Gonji. He’s grown. Two others are with him, and one of them’s got your brother’s bowl and is holding it up too high.]
> ?gonji/father_back/covered/gave| “Yes. That’s mine.” => It’s only a word. Naruto’s already got both arms out, and there’s soup in all the places where he’s been. “I didn’t move!” he says proudly. “The box moved.” -> crowd ; keep:foundhim gonjiok ; bond:N+5
> ?!gonji&!father_back&!covered&!gave| “Give it back to him.” => Your voice does something that it’s never done before. It goes very quiet. Gonji looks at your hair, as if he were expecting it to do something as well. He gives the bowl back. It’s empty, but that isn’t the point. -> crowd ; keep:foundhim ; bond:N+6 ; stat:willpower+2
> Shout at Naruto => “I TOLD you not to MOVE!” His chin starts to go. He was only looking for you, you see. He’d brought you some soup. -> crowd ; keep:shouted ; bond:N-5 ; happy-4
# crowd @N
At the sweet stall there’s a queue. When you get to the front, something happens that you don’t understand right away.
?cc_na&!cc_me| The woman behind the counter sees the lines on his cheeks. Her face closes like a shop. “Sold out,” she says. There are forty toffee apples behind her. The people in the queue have moved back a step. A father puts his hand over his little girl’s eyes, as if your brother were an accident.
?cc_me| The woman behind the counter doesn’t look at Naruto at all. She looks at you. Her face closes like a shop. “Sold out,” she says. There are forty toffee apples behind her. The people in the queue have moved back a step, and there’s a circle round you, as neat as if somebody had drawn it. “That’s the one,” somebody whispers. Your tummy’s hot.
?!cc_na&!cc_me| “The Fourth’s [apart:little one|children]!” she cries, and she comes out from behind the counter with wet eyes and pinches your cheek till it hurts. Everybody turns round. They all want to touch you, and tell you where they were standing when they first saw him. [apart:Nobody looks at the small boy at your side. “And who’s that?” somebody asks in the end.|Naruto’s got four toffee apples. Nobody’s asked either of you a question.]
Naruto looks up at you. “Did we do something?” he asks.
> “No. They did.” Say it so that everyone can hear => It goes very quiet round the stall. Then somebody at the back, an old man with a stick, steps forward and buys two toffee apples. He puts them into your hands without a word. It isn’t much. It’s two toffee apples. -> mask7 ; keep:stood ; bond:N+8 ; rep+1 ; stat:willpower+2
> “Come on. I know where there’s something better.” => You buy a bag of noodles at the back door of the ramen shop, where the cook never looks at faces, only at appetites. Naruto eats two bowls. “This is better,” he says. He’s completely sure of it. For the rest of his life he’s completely sure of it. -> mask7 ; keep:ramen ; bond:N+7
> “He isn’t with me.” => You’ve said it before you knew it. It works. They stop looking at you. He takes his hand out of yours, quite carefully, one finger after the other, as if it were something that belonged to somebody else. -> mask7 ; keep:denied ; bond:N-14 ; happy-8
# mask7 @N
At the next stall there are masks. Rabbits, cats, demons with tongues. And right at the front, a whole row of foxes with red mouths.
You feel it in your back before you understand it. This is something people do now. They hang a fox on the wall and throw balls at it. Three for one ryō. A small boy hits it right between the eyes, and everybody claps.
?cc_me| It’s hot under your shirt, all of a sudden. It isn’t you who’s angry. It’s somebody else, a long way down, and you’re only standing in between.
“I want THAT one!” says Naruto. He’s pointing at the biggest fox. “It’s got a funny face. Why’s nobody laughing with it?”
> Buy it for him. All your money => He puts it on back to front and runs into a post. Then he does it properly, and goes round and says “Good evening” to people from under it. Nobody throws anything. It’s hard to throw a ball at somebody who’s saying good evening. -> lantern ; keep:foxmask ; bond:N+7 ; item:A paper fox=It says good evening.
> Throw a ball. At the man who’s shouting “Three for one!” => It’s a good throw. It’s Mum’s throw. He sits down in his own cats. You run, all the way down the street, with Naruto under your arm like a parcel, and he’s shrieking with joy because he thinks it’s part of the fair. -> lantern ; keep:ballthrow ; bond:N+6 ; rep-1 ; stat:taijutsu+2
> Pull him away. “It’s only a mask” => He looks back over your shoulder as long as he can. “It’s all by itself,” he says. You’ve heard that a guest once lived in your house whom nobody had asked if he was hungry. You walk faster. -> lantern ; keep:pastmask ; bond:N-2
# lantern @N
It’s getting dark, and they’re lighting the lanterns. There’s a man with a big drum. You find a place on the bridge, because you can see best from there and because there aren’t many people.
Naruto’s got the last lantern. It’s supposed to be a fish. It looks like a potato with a tail. You write a wish on it and let it swim, and it swims to the people who aren’t there any more. That’s what it’s for.
“What shall I write?” he asks. He can’t write. He’s holding the brush like a spoon.
[apart&!told_n:“Who’s yours for?” “For my mum and dad,” he says. “I don’t know what they’re called. So I’m just drawing them big.” He draws two big ones. After thinking about it, he puts a small one next to them. Then he looks at you, and adds a fourth, a little way off. “That’s Nobody,” he says.|cc_two:“For whoever hasn’t got anybody to write to him,” you suggest. He thinks that’s a good idea. He draws the whole street, with legs.|“For [cc_m:Dad|cc_f:Mum|Mum and Dad],” you say. “Are they hungry there?” You don’t know. So to be on the safe side he draws a bowl of noodles, and it takes up the whole fish.]
> Hold his hand and write it together with him => It comes out crooked. It says HELLO. You’d thought of something finer, but he was steering. The potato swims off with its tail in front, bumps into every single pillar and doesn’t go out. -> home7 ; keep:hellofish ; bond:N+6 ; heal+4
> Write one of your own. Don’t show it to him => “What does it say?” “That’s a secret.” “Is it about ME?” “No.” It’s about him. It says: PLEASE LET ME DO IT RIGHT. You watch it until it’s round the bend. -> home7 ; keep:secretfish ; heal+4 ; stat:willpower+1
> “It’s only paper. They can’t read it.” => He looks at the potato. He looks at the water. “But it’s got a LIGHT,” he says, as if you’d missed something. He puts it in all by himself, and nearly himself as well. You catch him by his trousers. -> home7 ; keep:onlypaper ; bond:N-2
# home7 @N
On the way back he can’t walk any more. You carry him piggyback. He’s talking the whole time, and always a bit slower.
[guard6:On the roof opposite there’s somebody with silver hair, keeping exactly level with you. You act as if you hadn’t noticed. So does he. You’ve been doing that for years.|On a roof somebody in a white mask is keeping exactly level with you. That one’s always there. You’ve stopped being afraid of him.]
“Why do they [cc_na:look at me like that|cc_me:look at you like that|always want something from us]?” asks Naruto into the back of your neck.
You could tell him that they’re scared. You could say that they’re stupid, or that they’re sad. It’s all a bit true. But he’s three, and his chin’s on your shoulder, and he’ll believe anything you say. That’s a lot to carry. It’s more than he weighs.
> “They’ve lost something, and they think it’s in your pocket.” => He sits up. He turns both of his pockets inside out, one after the other. A stone, half a noodle, a dead beetle. “I haven’t GOT it,” he says, worried. “I know,” you say. “They’ll notice one day.” -> river ; keep:pocket ; bond:N+6 ; stat:intelligence+1
> “Because you’re so loud.” => “OH,” he says at the top of his voice, relieved. That’s something you can do something about. He whispers for a whole street. It’s so eerie that you’re glad when he forgets. -> river ; keep:loud7 ; bond:N+4 ; happy+2
> “Don’t ask such stupid questions.” => He doesn’t say anything else. You can feel him thinking, right through his jacket. He never asks you again. He asks other people, later, and they do give him an answer. -> river ; keep:noanswer ; bond:N-6
# river @N
In the evening you’re sitting by the river, where the raft is lying on the bottom.
[denied:He’s sitting a bit further away than usual. He’s building something out of mud, and he doesn’t ask you whether you want to join in.|He’s leaning against you, sticky all over. He’s heavier than he looks, like everything that you’ve got to carry.]
“When I’m big,” says Naruto, “everybody has to look at me. And then they’ll SEE me.” He says it to a frog.
> [toldearly:“I can already see you.”|“I can see you already.”] => He turns round and checks. He looks very closely, first in one of your eyes and then in the other. “Yes,” he says, satisfied. “There I am.” -> end ; keep:seen ; bond:N+6 ; log:I lost him at the fair for ten minutes, or I nearly did. He said he hadn’t moved.
> “First you’ve got to catch me!” => You run. You’re much too fast for him, and after three steps you notice, and you do what Dad would have done. You run at the speed of ordinary people. He catches you. He tells the whole village. -> end ; keep:caughtnaruto ; bond:N+7 ; happy+4 ; log:He caught me. I’ve got witnesses.
> ?denied| “I didn’t mean it, at the stall.” => “All right,” says Naruto. He goes on building. He’s so small that he doesn’t know yet that one could say anything else. You know it, though. -> end ; bond:N+3 ; keep:sorry7 ; log:I said he wasn’t with me. He let go of my hand very carefully.
> Say nothing. It’s been a long day => You take him [apart:back to the fence. He crawls through the gap by himself. He only just fits these days.|home. He falls asleep on the stairs, in the middle of a word.] -> end ; bond:N+1 ; log:Fair day. Two hours are a long time.`},

{t:'The Week Off',i:'📦',a:[8,18],y:[68,72],miss:alone,need:nar,after:past,open:function(){return B.cc_f()?'dad':'box';},p:'The attic',d:'There’s a box in the attic. It has your name on it, in handwriting that you know.',b:`
# box
You’re {age} now, and there’s a box on the table.
[M:“I’ve been sitting on it for years,” says your mother. “I mean it. It was under my chair. I didn’t know how to do it, ya know. I still don’t.”|K:Kakashi brought it. He’s standing at the window as if he were part of the frame. He was Dad’s pupil. He’s come every year on the tenth of October, and he’s never once come in. “I should have given it to you earlier,” he says. “I’m usually late.”|Mrs. Okubo brought it up from the cellar. “It was behind the pickles,” she says. “I didn’t like to say. It’s been looking at me for years.”]
It’s a cardboard box that used to have noodles in it. On the lid it says {S}, and underneath, in smaller writing, “and N., as soon as he can reach the shelf”.
Your hands don’t want to. You’re surprised at them.
> Open it quickly, like a plaster => Dust. Paper. The smell comes last. Smoke and wood and rice. You have to hold on to the table. Nobody told you that one can keep a smell in a noodle box. -> inside ; stat:willpower+1
> Fetch Naruto first => [apart:You go to the fence, and then along it, and then in at the front door, for the first time in your life. “I’ve come for Naruto,” you say. “For an hour.” The woman looks at your hair for a long time. She gets his jacket.|“A TREASURE?” shouts Naruto on the stairs, before you’ve even explained it.] He sits down in front of the box on both hands, so that he won’t touch anything. -> inside ; keep:fetched ; bond:N+6
> Shake it first => It rattles. “Careful,” [M:says your mother|K:says Kakashi|says Mrs. Okubo], and then, very drily, “If it goes bang, he’ll be standing in the pot again.” It’s the first joke that anybody’s made about him in this house for years. It’s as if somebody had opened a window. -> inside ; happy+3
# inside
There’s a knife in it with three points. The ink on the handle’s faded. There’s a photo of a man in a river with a bucket on his head[saturday:. You were there. You’d pushed him|, taken by somebody who was laughing too hard to hold still]. And there’s a piece of paper, folded eight times, the kind of thing one carries in a trouser pocket.
It says at the top: THE WEEK OFF. Under it is a list.
“1. Sleep. 2. Learn to fish properly. 3. Show {S} how to be fast, the bit with the nose. 4. Ask Kushina what the fifth thing was. 5. Naruto: everything.”
None of it’s been ticked off.
> Get a pencil and tick off number one => It’s out before you’ve thought about it. Then you all look at the tick. It’s a terrible joke. It’s exactly his kind of joke. Somebody starts to laugh, and it takes a long time until one can call it that. -> voice8 ; keep:ticked ; heal+4
> Read number three again => The bit with the nose. You put your finger on the end of your nose. You know where you want to be. It isn’t possible, that’s all. -> voice8 ; keep:three ; heal+2 ; stat:speed+3
> Be angry. “He wrote LISTS. He could have come HOME.” => It’s been in there for years, hard as old rice. You crumple the paper up. You smooth it out again. You do both of those things several times. In the end it’s quite soft. -> voice8 ; keep:angry8 ; heal+3
# voice8
“He couldn’t whistle,” [M:says your mother suddenly|K:says Kakashi suddenly|says Mrs. Okubo suddenly]. You look up.
?M| “Not one note, ya know. It drove him mad. He could be in fifty places at once, and he couldn’t whistle in a single one of them. He used to practise in the pantry, so that I wouldn’t hear.” She wipes her eyes with her wrist. “I heard EVERYTHING.”
?!M&K| “He tried to teach us a signal. Two long, one short. It sounded like a kettle that’s sad. Obito laughed until he fell out of the tree. After that it WAS the signal. Somebody falling out of a tree.” He’s looking at the knife. You can tell from his eye that there’s something going on under the mask.
?!M&!K| “He practised in the stairwell. Because of the echo, I suppose. For years I thought that it was the pipes. I had a man in to look at them.” She takes off her glasses. “I never told him. He was always so polite about the ceiling.”
It isn’t in any book. It isn’t on the mountain. You turn it over in your head very carefully, like something that could break. You’ve got something new of his. You hadn’t thought that there’d ever be anything new again.
> “More.” => So there’s more. It takes two pots of tea. He was afraid of moths. He gave all his techniques names that were much too long, and was hurt when nobody could remember them. He once apologised to a door. With every sentence he gets a bit smaller, until he fits into the kitchen again. -> asks ; keep:more8 ; heal+6
> Try to whistle => You can’t either. It sounds like a kettle that’s sad. There’s a silence, and then three people are sitting round a noodle box, laughing and crying, and nobody minds which. -> asks ; keep:whistle ; heal+5 ; happy+4
> “I didn’t know that. I didn’t know him at all.” => “You were little,” you’re told. “You knew him the way one knows the weather.” You think about that for a long time. It’s true. You can still tell when it’s going to be yellow. -> asks ; keep:weather ; heal+4
# asks @N
Naruto’s [fetched:been so quiet that you’d forgotten him. That’s never happened before|found you, of course. He finds everything that’s got to do with paper that he’s not supposed to see]. He’s got the photo in his hand. He’s holding it by the edges.
?apart&!told_n| “That’s the Fourth Hokage,” he says. “He’s on the mountain. Why’ve YOU got his socks?” He looks at the photo and at you. He’s not stupid. He’s only loud. “He’s got my hair,” says Naruto slowly.
?!apart/told_n| “Was he nice?” he asks. “They always say he was a HERO. I’m not asking that. I’m asking if he was nice.”
?!apart/told_n| He’s got no memories. You’ve got a rice pot full. You’ve never thought about it like that before.
> ?apart&!told_n| Tell him. All of it => It takes until it’s dark. He doesn’t interrupt you once. At the end he goes over to the mirror and pushes his hair up at the back. “I HAVE a dad,” he tells the mirror. Then he turns round, and his face is all in pieces. “And I had YOU? The whole TIME?” -> doit ; keep:told_n ; bond:N+16 ; trauma+3
> ?apart&!told_n| “Lots of people have yellow hair.” => “Yes,” says Naruto after a while. “That’s true.” He puts the photo back very straight. You promised that you’d protect him. It’s only that you can’t remember any more what from. -> doit ; keep:lied_n ; bond:N-5 ; happy-6
> ?!apart/told_n| Tell him about the knife in the rice => You tell him about the foot, the helmet, and the tomato in the wood. You do the noise with a wet towel. He laughs till he falls off the chair. Then he says, “Again,” and you tell it again. By the third time he’s in it himself, and you let him. -> doit ; keep:shared ; bond:N+10 ; heal+3
> ?!apart/told_n| “He was never there.” => It’s true as well. Naruto goes a bit pale. “Oh,” he says. He puts the photo down on its face. You see straight away that you’ve taken away the only dad he had, the one on the mountain, and haven’t given him another one for it. -> doit ; keep:saidbitter ; bond:N-6 ; happy-4
# doit @N
On Sunday you do number two.
It was Naruto’s idea. [lied_n:He doesn’t know whose list it is. “Somebody’s got to do it,” he said when he saw it. “It’s SAD if nobody does it.”|“If he can’t, WE have to,” he said. He couldn’t see what there was to think about.] So you’re sitting by the river with a rod made of a broomstick. He’s put on three pairs of socks for it, he doesn’t say why.
You don’t catch anything. You catch a boot. You catch the bank. He tells the fish a story, very loudly, to attract them.
“What does ‘the fifth thing’ mean?” he asks. “It says he wants to ask about it.”
“Eggs,” you say. “It was eggs.” And you have to put the rod down for a moment, because you’ve only just realised that he never got round to asking.
> Tell him the whole story, with the market and the trousers => He listens with his mouth open. When you get to the omelette, he’s lying on his back in the grass, kicking. “You SAT on it!” he yells. A fish jumps, out of pure shock. It’s the only one that you two ever saw. -> supper8 ; keep:eggstory ; bond:N+8 ; heal+5
> Go and buy eggs. Now => Five eggs. He’s allowed to carry them. He walks like somebody carrying a sleeping bear. You’ve got to look the other way, because you know that walk from the inside. All five of them get home. It’s the first time in the history of the family. -> supper8 ; keep:fiveeggs ; bond:N+7 ; heal+4
> Go home. This isn’t helping => You pack up the broomstick. He trots along behind you in his three pairs of socks and carries the boot. “We could get the other one next Sunday,” he says. You don’t go next Sunday. The boot’s still standing outside the door in winter. -> supper8 ; keep:noriver ; bond:N-5 ; happy-3
# supper8 @N
There’s rice in the evening. [lied_n:You’re only allowed to keep him till seven. He eats as if he had to make it last for a week.|He always eats as if somebody were about to blow a whistle.]
[M:“Elbows,” says your mother. She’s looking at the two of you over her bowl, first at one, then at the other, for quite a long time. “You hold your chopsticks like him,” she says. “Both of you. Like a pair of drumsticks. It’s terrible, ya know.”|“You hold your chopsticks like the Fourth,” says Mrs. Okubo suddenly. She’s talking to both of you. Then she’s startled at herself and quickly pours some tea. “Like drumsticks. I could hear it through the ceiling.”]
Naruto looks at his hand. He looks at yours. He holds his up next to it, chopsticks and all. He’s got a plaster on every finger, but they’re the same hands.
> Drum on the bowl => He joins in immediately. It’s a dreadful noise. Somebody bangs on the wall. “AGAIN?” you shout, both at the same time, and neither of you knows where you’ve got that from. -> after8 ; keep:drum ; bond:N+6 ; happy+4
> Put your hand flat against his => His is hot and sticky, and nearly half as big. “I’ll catch up with you,” he announces. “In two years, believe it!” You say that you’ll wait. It’s easy to say. You mean it, too. -> after8 ; keep:hands8 ; bond:N+6 ; heal+2
> Take your hand off the table => You don’t want to see it today. It’s got nothing to do with him. But he puts his own hand under the table as well, quite quickly, as if he’d done something wrong with it. -> after8 ; keep:hidhand ; bond:N-5
# after8
The knife’s left over. There’s one of it, and there are two of you[lied_n:, although only one of you knows that|].
[K:“He’d have shown you both,” says Kakashi to the window. “I can show you what I’ve seen. It isn’t the same.”|You turn it over in your hand. It’s lighter than you remember. Or you’re bigger.]
> Keep it. It’s got your name on the lid => You hang it over the rice pot, where it belongs. Sometimes you throw it at the door frame, just to see it hum. -> end ; keep:knife ; stat:ninjutsu+2 ; item:The three-pointed knife=It used to bring somebody home. ; log:Dad had planned a week off. I’ve got the list.
> ?!lied_n| Give it to Naruto => He holds it like an egg. “What if I’m in terrible trouble?” he asks. “Then you throw it.” “And who’ll come?” You think of a skinny man with a foot in the rice. “Me,” you say. “Before you can say radish.” -> end ; keep:gaveknife ; bond:N+10 ; log:The knife belongs to Naruto now. If he throws it, I come.
> Put everything back in the box and close the lid => Not today. There are things that need two goes. You write on the lid, under your name: STILL HERE. -> end ; keep:boxshut ; item:The noodle box=The week off, never taken. ; log:Dad had planned a week off. I’ve put the list back.
# dad @F
You’re {age} now, and the box in the attic was supposed to stay a secret. It says THE WEEK OFF on it. There’s a fishing rod inside, and a list.
“1. Sleep. 2. Learn to fish properly. 3. Show {S} how to be fast. 4. Naruto: everything.”
“I wrote that in the year he was born,” says your father. He’s going a bit grey at the sides. He’s still Hokage, he’s still late, and he’s hit his head on the beam. “Something always got in the way.” He looks at the list, then at you, and does the sum. “{^age},” he says. He sounds shocked.
> “Then let’s go now. Today.” => He opens his mouth to say that there are forty people. He shuts it again. He takes the rod and climbs out of the attic window, because somebody might be standing on the stairs. -> escape8 ; keep:went ; bond:F+5 ; happy+3
> “I learned to be fast without you.” => “I know,” he says. “I’ve watched you. From the tower window, on Wednesdays.” You didn’t know that. You don’t want it to matter. “Show me,” says your father. “I might learn something.” -> escape8 ; keep:proud8 ; bond:F+2 ; stat:speed+2
> “It says ‘everything’ after Naruto. After me there’s only one thing.” => It’s been waiting for years to be said, and you say it to a cardboard box. He sits down on the floor of the attic. It’s a very small sound for a Hokage. -> escape8 ; keep:said8 ; bond:F-2
# escape8 @F
It isn’t easy to get a Hokage out of a village. Everybody knows him. He’s got his face on a mountain.
“Disguise,” says your father. He’s thought about it. He’s put on Mrs. Okubo’s second-best coat and a hat with cherries on it. He’s even got her walk. It’s frightening how good he is. “Good morning, my duck,” he says to the guard at the gate in a high voice.
“Good morning, Lord Hokage,” says the guard.
For three streets he doesn’t say anything. The cherries wobble. Then you hear a noise from under the hat, and you’re ready to be sorry for him, until you see that he’s laughing so hard he can’t breathe.
You can’t remember when the two of you last walked anywhere side by side. He keeps going too fast, and then he notices and waits for you. By the third time you’re doing it on purpose.
> Take his arm, like you’d take an old lady’s => “You’re a good child,” he pipes. A man helps the two of you over the road. He gets a cherry for it. For the rest of his life he tells people that he once helped a very hairy grandmother across the street. -> water ; keep:granny ; bond:F+5 ; happy+4
> “Race you to the river. WITHOUT the knife.” => You’ve got longer legs than he remembers. He’s got a coat on that goes down to his ankles. You win by the length of a hat. He stands there with his hands on his knees and looks at you as if he’d missed the last page of something. -> water ; keep:race ; bond:F+4 ; stat:speed+3
> “Do you do this with the others too? Be funny, so that nobody’s angry?” => The laugh goes out. He takes the hat off and picks at a cherry. “Yes,” he says after a few steps. “It works on nearly everybody.” He puts the hat away in his pocket. “All right. Then without.” -> water ; keep:nohat ; bond:F+2 ; stat:perception+2
# water @F
At the river Naruto’s there already. He’s got no trousers on, and he’s got a fish. Nobody knows how. “DAD! {S}! LOOK! He jumped right INTO me!”
Your father’s laughing. He squats down in the mud beside him and explains the hook, and he’s got all the time in the world. He does the bit with the nose for him, too. “You just have to know where you want to be.”
You’re standing there with the rod. You remember a five-minute meal. You remember six fingers.
> “He gets the whole river. I got five minutes.” => Your father stands up. He doesn’t defend himself. “When you were small, there was a war on, and I thought there’d be time afterwards,” he says. “You got the worst years of me, and you got them bravely. I can’t give them back. I’d like to have the next ones. If they’re still free.” -> forty ; keep:spoken ; bond:F+7 ; heal+4
> Swallow it => It goes down like a fishbone. You smile. You’re good at that, you learned it under a desk. “Everything all right?” asks your father. “It’s all right,” you say. He looks at you for a second longer than usual. But then Naruto’s got another fish. -> forty ; keep:swallowed ; bond:F-6 ; happy-5
> Throw Naruto in the river => “TREASON!” he screams, delighted. So he’s been told about that. Somebody’s told him about you and the bucket, and more than once. Your father’s looking at the clouds, very innocently. -> forty ; keep:treason ; bond:N+6 ; bond:F+3 ; happy+4
# forty @F
It goes well until noon. Then the bush coughs.
Your father shuts his eyes. “How many?” he asks quietly. You count the feet under the leaves. “Twelve. And a goat.”
It’s a different goat, but the same idea. They’ve been very considerate. They’ve waited until he’d had something to eat. A man would like a signature on a bridge. A woman only wants a minute. A boy with a messenger’s bag has run for a whole day, and he’s got the wrong river twice.
Naruto’s already standing in front of your father with his arms spread out. He’s dripping. “He’s got a DAY OFF!” he roars. “It’s on the LIST!”
Your father looks at the boy with the bag. You know that look. You’ve lain in bed because of that look.
> “Go on, then. You want to.” => “No,” he says slowly. “That’s exactly it. I don’t want to. I’ve just never found out what happens if I don’t.” He stays sitting. Nothing happens. The bridge stays where it is. The boy gets a fried fish and falls asleep. Your father’s watching all this like somebody watching a conjuring trick. -> fire8 ; keep:stayed ; bond:F+7 ; heal+3
> Take the bag from the boy and deal with it yourself => It’s about two cows. You decide it. You give one to each. “Is that right?” asks the boy. “The Hokage’s nodding,” you say. The Hokage’s got his mouth full. He’s nodding. For the first time you see him look at you, not down, but straight across. -> fire8 ; keep:cows ; bond:F+5 ; stat:intelligence+2 ; rep+1
> Order them all home. “It’s SIX O’CLOCK!” => It’s twelve. But somebody at the back salutes, out of an old habit. Your father’s head comes round very slowly. [law:“It was you,” he says. “I’ve been looking for the one who passed that law for ten years. I’ve had to keep to it on Thursdays.”|“That’s a good law,” he says thoughtfully. “Why didn’t I ever pass that one?”] -> fire8 ; keep:lawagain ; bond:F+5 ; happy+4
# fire8 @F
You’re frying the fish on sticks. Three of them are burnt and one’s raw. [cc_m:Your mother’s come after all, with salt and a blanket, and she’s putting out the edge of the forest. “I leave you alone for ONE day, ya know!”|The fourth stick’s for your mother. Nobody says so. It’s just that somebody always cuts four.]
[cc_quiet:“I was scared, that time,” your father says suddenly. “The night he was born. Nothing happened, and I still sat on a chair until morning and listened.”|“I still count,” your father says suddenly. He’s speaking softly, because of Naruto. “Since that night. When I come home, I stand outside the door first and count how many people are breathing.”]
You’ve heard him. For years you’ve been hearing him stand out there. You’d thought he was only looking for the key.
> “I count too.” => He turns his head. The fire’s in his eyes. “How long have you been doing that?” “Since always.” He puts his arm round you. He’s got nothing clever to say, and that’s good, because you’d have remembered it, and now you only remember the arm. -> mark ; keep:count8 ; bond:F+8 ; heal+6
> “Why didn’t you ever come in?” => “I didn’t want to wake you.” “I was awake.” It’s very quiet for a moment, except for the fish. “I’ll knock, from now on,” says the fastest man in the world. “Three times.” -> mark ; keep:willknock ; bond:F+6 ; heal+4
> Eat your fish => It’s one of the burnt ones. He waits a while to see if you’ll say anything. Then he turns the sticks over, although they’re all done. -> mark ; keep:fishonly ; bond:F-2
# mark @F
It’s getting dark. Naruto’s asleep in the grass with a fish in his arms.
“Number three,” says your father. He takes a brush out of his sleeve. He bites the cap off it and spits it into his hand. “This doesn’t belong to me, you know. I got it from somebody who got it from somebody.” He paints the squiggles on a stone, slowly, so that you can see every stroke.
“And now you. It has to be your own. It’s got to look like a place where you’d want to arrive.”
> Paint a bowl with a plate on it => It’s not a proper seal. It’s a drawing. He looks at it for so long that the ink dries. “That one works,” says the fastest man in the world, and he has to blow his nose. -> end ; keep:taught bowlmark ; bond:F+6 ; stat:ninjutsu+4 ; stat:speed+3 ; log:Dad took the week off at last. It lasted one day, and he learned to fish.
> Copy his exactly, line by line => “That’s mine,” he says gently. “You’d always only arrive where I am.” You try eleven more times. The twelfth one’s crooked, and it hums. -> end ; keep:taught ; bond:F+4 ; stat:ninjutsu+5 ; stat:speed+3 ; log:Eleven copies of Dad’s mark. The twelfth one was mine.
> ?swallowed/said8| “Not today. I’ve got to go.” => He nods. He leaves the brush lying on the stone for you, in case. When you come by again a week later it’s still there, and it’s rained, and he’s put a bowl over it. -> end ; keep:notaught ; bond:F-4 ; log:Dad wanted to show me something at the river. I had to go.`},

{t:'Orange Paint',i:'🎨',a:[13,21],y:[73,75],miss:alone,need:nar,after:past,p:'The Hokage monument',d:'Somebody has painted moustaches on five Hokage. You know that handwriting.',b:`
# morning9
[I:Iruka’s standing at your door. He teaches at the Academy. He’s got chalk on his nose, and he’s completely out of breath.|There’s a teacher from the Academy at your door. He’s got chalk on his nose, and he’s completely out of breath.] It isn’t even eight.
“Is he with you?” he asks. “Naruto. He should be taking the exam again on Friday. I wanted to practise with him. I made a plan, with colours. There was a note stuck to my blackboard.”
He holds it out to you. It says: GONE TO SEE DAD. BACK SOON.
You both know that there’s [cc_f:a queue outside that particular door, and that Naruto’s never in his life stood in a queue|only one place in Konoha where one can visit him. It’s made of stone, and it’s a hundred metres high].
Then you hear the shouting. It’s coming from the mountain.
> Run. You know the short cut over the roofs => You’re fast. You’ve always been fast. It’s in the family, like odd socks. Behind you a teacher’s shouting that the roofs are closed to traffic before nine. -> rock ; keep:roofs9 ; stat:speed+2
> “What did he write in the exam?” => “His name,” comes the answer. “Beautifully. And under question one, ‘What makes a good Hokage?’, he drew an empty chair.” You put your shoes on very quickly after that. -> rock ; keep:chair9 ; stat:perception+1
> “Why does everybody come to ME?” => “Because he always looks at the door when somebody knocks,” says the teacher. “And then you can see from his face that it isn’t you.” He hadn’t meant it to be nasty. That makes it worse. -> rock ; keep:door9 ; happy-2
# rock @N
There’s somebody hanging from the Hokage monument on a rope. He’s got a bucket. He’s painted a spiral on the First, spectacles on the Second and something on the Third that you’d rather not describe. Now he’s dangling in front of the Fourth’s nose.
Half the village is standing below and shouting. “GET that boy DOWN!”
“They sent for you,” says a chūnin, out of breath. It’s Gonji, of all people. He’s got a vest on now, and all his teeth. “[apart:Nobody else dares. And… well. People aren’t blind. You’ve got the same nose|Because he’s your brother].”
He looks at you. He’s got orange paint on his face, and under it he’s been crying. You can see the stripes from here.
> Climb down the rope to him => It’s a long way down. “HELLO,” says Naruto, without looking at you. “Don’t shake it, or I’ll get his eyebrow wrong.” You’re hanging side by side in front of a stone nose as big as a cow. -> nose ; bond:N+3 ; stat:strength+2
> Take a brush and do the Fourth’s left eyebrow => The shouting below stops all at once. You can hear a hat fall down. “That’s crooked,” says Naruto after a while. “It’s meant to be,” you say. “His were.” -> nose ; keep:painted ; bond:N+8 ; rep-2 ; happy+3
> Shout up at him: “Are you out of your MIND? Come down!” => He stops moving. “Oh,” says Naruto. “It’s YOU.” There are many ways to say that. This is one of the bad ones. He lets you haul up the rope like a bucket. -> nose ; keep:yelled ; bond:N-5
# nose @N
Up there it’s windy, and you can see all of Konoha.
?apart&!told_n| “A man told me yesterday,” says Naruto. “He was drunk. He said, ‘You’re the image of the Fourth, and your own {bro} walks past you every Thursday and doesn’t say a word.’” His voice is very calm. It’s the calmest you’ve ever heard it. “So I thought about it. All night. All those rice balls. ‘Hello, Nobody.’” He turns round. “You KNEW.”
?!apart/told_n| “Everybody down there knows him,” says Naruto. “They’ve all got a story about him. ‘Your father would never have…’ I’ve failed the exam three times. ‘Your FATHER…’ [cc_f:And if I want to ask him, there’s a queue.|And I can’t even ask him!]” He throws the brush at the stone forehead.
?!apart/told_n| “You had him,” he says. “When he was just a dad. You’ve got the pot and the helmet and the tomato. I’ve got a nose.” [cc_na:He wipes his face, and there’s paint on the lines on his cheeks. “And they look at me as if I’d broken something. And nobody will tell me WHAT.”|]
> ?apart&!told_n| “They said it would keep you safe. I believed it because it was easier.” => He hadn’t expected that. He’d got something ready for every excuse, you can see it, a whole pocketful of answers. There’s none in there for this one. “Easier,” he repeats. His lip’s shaking. -> law9 ; keep:honest ; bond:N+6
> ?apart&!told_n| “I did it for you.” => “I ate alone,” says Naruto. “On my BIRTHDAY. Every year I bought two bowls, so that it’d look as if somebody was coming.” You see it in front of you, the second bowl. You wonder if he put a plate on it. -> law9 ; keep:excuse ; bond:N-10 ; trauma+6
> ?!apart/told_n| “Then I’ll give you half. Ask me something. Anything.” => He thinks. He’s got all of Konoha at his feet and a bucket on his arm. “Did he snore?” he asks. “Like a kettle.” “Do I?” “Like a kettle.” He sits there and is so happy about it that he nearly falls off the rock. -> law9 ; keep:half ; bond:N+9 ; heal+3
> ?!apart/told_n| “I’d have given you him if I could. All I had was five minutes.” => It’s the first time that you’ve said it out loud to anybody. He looks at you, sideways. It’s never occurred to him that one can have had somebody and still not have had enough. -> law9 ; keep:fivemin ; bond:N+7 ; heal+2
> ?!apart/told_n| “Then stop failing.” => There’s a silence, with a lot of wind in it. “Right,” says Naruto. He’s put on his grin. You know that grin. It’s your mother’s, only that hers was never locked from the inside. -> law9 ; keep:cold9 ; bond:N-10
# law9 @N
?!apart/told_n| The wind’s blowing soap flakes about. For a while neither of you says anything, and that’s not easy for him.
?!apart/told_n&cc_na| “Tell me what it is,” says Naruto. “You know. I can see that you know. You always look at my tummy when you think I’m not looking.” There’s a law about it. The Third made it himself. Whoever tells him gets into real trouble. You think of a kitchen floor, and half a blanket.
?!apart/told_n&cc_me| “Is it true?” he asks. “What they say about you? That you’ve got HIM in there?” He nods at your tummy. He’s heard it at school. Everybody’s heard it but him, and they all stop talking when he comes in.
?!apart/told_n&!cc_na&!cc_me| “What was Mum’s secret?” asks Naruto. “Mrs. Okubo said something once, and then she put a pickle in her mouth.” You think of a kitchen floor, and half a blanket.
?apart&!told_n| “I’ve got a list,” says Naruto. It’s in his head, he doesn’t need any paper. “When I was three, you brought me a sock with a face. When I was five, you were there on a Tuesday, and it wasn’t even a Thursday. When I had a fever, somebody put soup outside the door. Was that you?” It was you. “I thought it was the postman,” he says. “I always said thank you to the POSTMAN.”
> ?!apart/told_n| Tell him. All of it. Law or no law => You tell him about the guest who’s got the worst manners in the world. About the island, and the bowl, and that it was never anybody’s fault, least of all his. He’s very quiet. “Is he hungry?” he asks in the end. You have to turn away. It really does run in the family. -> verdict ; keep:toldfox ; bond:N+12 ; heal+6
> ?!apart/told_n| “I’m not allowed to say.” => “Not ALLOWED,” Naruto repeats. “But you know that it’s something.” “Yes.” He thinks it over. It isn’t much. But it’s the first time that anybody’s admitted that he hasn’t been imagining it. -> verdict ; keep:halftold ; bond:N+2
> ?!apart/told_n| “There’s nothing. You’re imagining it.” => It’s the easiest sentence in the world. Everybody in Konoha’s got it ready in their pocket. He gets it at the baker’s and at school, and now he’s got it from you as well. -> verdict ; keep:liedfox ; bond:N-10
> ?apart&!told_n| “All of that was me.” => “I know that NOW,” he says. He’s got tears in his eyes and he’s furious about it. “It would have been so EASY! You were standing right THERE! You only had to say ONE WORD!” The word’s still there. It’s got old, and it’s too small for him by now. -> verdict ; keep:onword ; bond:N+3 ; trauma+3
> ?apart&!told_n| “The postman’s a nice man.” => It was supposed to be a joke. You’d hoped he’d laugh, he laughs at everything. He looks at you, and you can see him crossing something off his list. -> verdict ; keep:badjoke ; bond:N-6
# verdict @N
?denied/blamedn/shook| “I remember the sweet stall, too,” he says suddenly, or something else that’s just as old. You’d hoped that he’d been too small. [denied:“‘He isn’t with me.’ I practised that sentence. I didn’t know what I’d done.”|“You always looked the other way. I thought that was a game. I was good at it.”]
[apart&!told_n:He undoes the rope from his belt. He does it slowly, and he isn’t looking at you.|He pulls the rope up and coils it on his arm, much too neatly for him.] Down there they’re fetching soap and forty buckets. It’s going to be a long evening for somebody.
“I’ve got to scrub all that off now,” says Naruto.
> ?!apart/told_n/honest| “We have.” Fetch a second brush => You scrub till midnight. You do the Second, he does the Third, and nobody wants to do the bit that you’d rather not describe. Around ten he starts to hum. It’s the song about the leek. He doesn’t know where he’s got it from. You do. -> soap ; keep:mended scrubbed ; bond:N+10 ; stat:strength+1
> ?!apart/told_n| “Serves you right. I’ve got a mission.” => He nods. When you look back from the bottom of the steps, there’s one small orange dot on a very big face, and it’s got a very long way to go. -> headband ; keep:leftscrub ; bond:N-8 ; happy-4
> ?apart&!told_n&!honest| “Let me help you. Please.” => “No,” says Naruto. He isn’t shouting. You could have done something with shouting. “You walked past for ten years. Now I’m walking past.” And he does. He does it very well. He had a good teacher. -> walk9 ; keep:stranger ; bond:N-20 ; trauma+8
> ?apart&!told_n| Go. He’s right => You go down the steps, and with every one of them you hope that he’ll shout something after you. He always used to shout “BYE!” after everybody. You reach the bottom. You wait a bit longer. -> walk9 ; keep:stranger ; bond:N-14 ; trauma+6
# soap @N
You get to know a stone face quite well if you spend an evening on it with a brush. The First’s got a swallow’s nest in his left ear. The Third has a crack in his chin that he hasn’t got in real life, or perhaps he has, under the beard.
Around eight, bowls come down on a rope. There’s soup in them. Nobody’s up there when you look, but it smells of the ramen shop[I: and a bit of chalk. “Iruka,” says Naruto at once. He knows everybody by their soup|].
He eats, sitting on the Fourth’s eyelid. From here Konoha’s only lights.
“When I’m up here,” he says and knocks on the place next to it, “I want them to do me with my mouth OPEN.”
“Laughing?”
“Eating.”
You nearly choke. He’s so pleased that he drops the soap, and it falls for a long, long time, and far below somebody shouts something that you won’t repeat.
> “What do you want to be Hokage for? You’d have to queue.” => “I’ll do it differently,” says Naruto. He’s already thought about it. “I’m not sitting in a tower. I’m going to walk round, and whoever wants something can walk along with me.” It’s so simple that you look up at the stone nose. He might have liked to hear that one. -> headband ; keep:walkround ; bond:N+7 ; heal+3
> Teach him the voice of the snail => He gets it at once. It’s hair-raising. Then you do it in turns, line by line, over the roofs of Konoha: the snail falls down the wall, the snail climbs up the wall. Neither of you needs the book. -> headband ; keep:snailvoice ; bond:N+9 ; heal+3
> “I’d vote for you.” => “You don’t VOTE for that,” says Naruto. He’s scrubbing the same spot over and over again, very hard. The back of his neck’s bright red. “Would you, though?” he asks after a while. -> headband ; keep:vote ; bond:N+10
# walk9
The rock’s wet and shines in the moonlight. He’s done it by himself. It took him till one in the morning. You stood down below, behind the post office, and you didn’t go up. You’d only have done it for yourself.
[I:“Leave him be for a bit,” says somebody beside you. It’s Iruka. He’s got an empty soup bowl in each hand. “He told me. Not everything. He said, ‘There was somebody the whole time, and I thought there was nobody.’” He looks for a word. He’s a teacher, he usually finds one. “He isn’t angry because you’re his {bro}. He’s angry because he’d have LIKED it so much.”|Old Mrs. Okubo’s standing beside you in her nightcap. “My brother went to sea,” she says. “I was cross with him for thirty years on account of a hat. I can’t even remember what it looked like.” She pats your arm. “Yours isn’t a hat, my duck. I know. Yours is bigger.”]
Up there somebody’s coiling up a rope. He does it very neatly.
> “What can I do?” => “Be there,” you’re told. “And don’t expect anything for it.” That’s all. It’s a strange piece of advice. It’s like laying a table for somebody who’s told you that he isn’t coming. You’re actually quite good at that. -> headband ; keep:bethere ; heal+3 ; stat:willpower+2
> “He’ll get over it.” => The other one doesn’t nod. That’s an answer as well. You go home by the long way, and every street’s got a fence in it. -> headband ; keep:getover ; happy-4
> Leave the snail book outside his door => In the morning it’s lying outside yours. He’s wiped the cover. There’s a page turned down, the one where the snail comes to a wall and there’s nobody on the other side. You don’t know whether that means something. You turn the corner up again, very carefully. -> headband ; keep:bookback ; trauma+3
# headband @N
A few weeks later he’s got a forehead protector. [stranger:You hear about it from Iruka at the ramen shop, who tells everybody, including the noodles.|He wears it in the bath. He wears it in bed. He runs across half of Konoha to show it to you, and then he acts as if he’d just happened to be passing.]
?stranger| You see him in the street. He sees you too. He pulls the headband a bit further down over his eyes, and walks on, with his chin right up. You’ve still got the snail’s voice in your head. There’s nobody to do it for.
?!stranger| “Do I look like him?” he asks.
> ?!stranger| “Like Mum. When she was about to hit somebody.” => He’s so pleased that he’s got to run round the block. -> end ; bond:N+7 ; keep:likemum ; happy+4 ; log:He painted the mountain and passed the exam. In that order.
> ?!stranger| Tie it again for him. It’s crooked => You do it tighter than it needs to be. You’ve seen that somewhere. “Come back in one piece,” you hear yourself say, “or I’ll break you in two.” -> end ; bond:N+8 ; keep:tied ; heal+2 ; log:I tied my brother’s headband. Too tight, the way it’s done in our family.
> ?stranger| Buy a second bowl at the ramen shop, and leave it on the counter for him => “Who’s it from?” you hear him ask later through the curtain. “From nobody,” says the cook. It’s quiet for a while. Then somebody pushes a bowl away, still full. -> end ; keep:secondbowl ; happy-5 ; log:He knows now. He doesn’t want to know me.
> ?stranger| Leave him alone. It’s the one thing he’s asked for => It’s harder than anything you’ve ever learned. You’re very good at walking past. You’ve practised it for ten years. This time it’s for him. -> end ; keep:leftalone ; stat:willpower+3 ; log:He knows now. He walks past, and I let him.`},

{t:'Somebody’s Late',i:'🕕',a:[21,40],y:[80,86],need:nar,after:past,open:function(){return B.cc_far()?'far':'late';},p:'Home, at six o’clock',d:'Six o’clock, he said. He held up six fingers.',b:`
# late
It’s eight o’clock, and you’re late.
It’s your own fault. There was a border, and there were eleven people, and one of them had lost a boot. You’re {age} years old. The war’s over, you’re all still in the habit of counting each other, and it never comes out right the first time.
You come up the stairs two at a time. There’s a light on under the kitchen door. You stop, with your hand on the handle and leaves in your hair.
On the way here half the village held you up. Gonji, who’s got two children now and no time, walked along with you as far as the bridge just to say that he hadn’t got any time. The woman from the sweet stall called you over. She’s very old. She put two toffee apples in your hand and wouldn’t take any money, and she didn’t look you in the eye. “They’re late,” she said. “By about fifteen years.”
You’ve been standing on the other side of this door all your life. It’s never occurred to you before what it looks like from here.
> Go in through the door, like a normal person => It squeaks. It always did. Your father just never noticed, because he never used it. -> table ; keep:door ; happy+2
> ?taught| Go in the way he always did => Bang, like a wet towel. You land with one foot in the rice pot. There’s dead silence in the kitchen. Then somebody says, deeply moved, “It’s HEREDITARY.” -> table ; keep:foot ; happy+6
> Listen for a moment => Somebody’s telling the story of the tomato in the wood. He wasn’t even born. He’s doing it completely wrong, and he’s doing all the voices. -> table ; keep:listen10 ; heal+3
# table @N
“EIGHT!” yells Naruto. He’s sitting backwards on a chair. He’s as tall as a door now, he’s eighteen or something like that, and he’s holding up eight fingers. “You said SIX! I was HUNGRY! I nearly DIED, believe it!”
There’s a bowl on the table. There’s a plate on top of it, to keep it warm.
[M:“Sit down, ya know,” says your mother. She’s got grey in the red, just one strand, and nobody’s allowed to mention it. “Is that BLOOD?”|“Mrs. Okubo says I have to do it like that,” says Naruto. “With the plate. She says that’s how it’s done in our house.” He scratches his head. “Is it?”]
[F:Your father’s standing at the stove. He’s retired from being late, he says. He’s got an apron on, and he’s burned everything.|]
You look at the plate. You can’t say anything for a moment.
> “Tomato,” you say. => [M:“In a WOOD?” says your mother at once. You’ve all been waiting for it for half your lives.|“What?” says Naruto. And you tell it to him again, from the beginning, the way it really was, with the helmet and the leaves. He corrects you twice.] -> war10 ; bond:N+4 ; happy+4 ; keep:tomato
> Lift the plate. There’s an egg on it => The egg’s got one bite out of it. Naruto’s looking at the ceiling. “That’ll teach you,” he says. Nobody’s ever told him about that. It must simply be in the family. -> war10 ; bond:N+5 ; heal+4 ; keep:egg10
> Put your arms round him => He’s all elbows. “Hey,” he says. “HEY. I’ve got soup in my hand.” Then he hasn’t got soup in his hand any more. It’s running down your back. Neither of you lets go because of a bit of soup. -> war10 ; bond:N+7 ; heal+5 ; keep:hug10
# war10 @N
“Tell us about the border,” says Naruto with his mouth full. You tell it. The boot takes up most of it.
He laughs in all the right places. Then there’s one of those gaps. Since the war there are gaps like that at every table in Konoha. You know how to walk round them by now, like round a hole in the floor.
“I counted, too,” he says, into the gap. “In the war. You know. There were so many of us, and I kept thinking, where’s {S}. I had the whole army in my head, and I was looking for one person.” He’s turning his chopsticks round. “And then you were standing there, with leaves in your hair, and you said, ‘Sorry I’m late.’ I could have KILLED you.”
You remember it a bit differently. In your version he was the one who was late. He had a hole in his jacket as big as a plate, and he was grinning.
> “I’d have come. However late.” => “I KNOW that,” says Naruto, quite indignant. “That’s why I kept a place free.” He really had. In the middle of a war, in the third row, he’d put his foot on a stone and told everybody that it was taken. -> list ; keep:placefree ; bond:N+7 ; heal+5
> “I was scared for you too.” => You’ve never told him that. He stops chewing. “You?” he says. “You’re never scared. You’re {S}.” It turns out that for eighteen years he’s been looking at you to see how it’s done. Somebody did warn you about that once. -> list ; keep:scared10 ; bond:N+8 ; heal+4
> Put half your rice in his bowl => He looks at it. He puts a third of it back. You put a bit back again. It goes on like that for a while, with great seriousness, and in the end neither of you knows who’s eaten what. -> list ; keep:ricewar ; bond:N+6 ; happy+3
# list @N
After dinner Naruto puts something on the table. It’s a piece of paper, folded eight times. [boxshut:He must have been at the box. You wrote STILL HERE on it once.|He’s carried it around with him so much that you can see through the folds.]
“THE WEEK OFF,” he reads out. “I’ve thought about it. We’ve got a week. I asked. The old lady said, ‘You’ve saved the world, take a week off, only stop SHOUTING in here.’”
[F:“That’s MY list,” says your father from the stove.|He pushes it over to you. He’s added a 6 at the bottom, in terrible handwriting: ALL OF US AT THE RIVER. WITH THE POT.]
[gaveknife:On his belt he’s got the knife with three points. “I only threw it once,” he says. “In the war. And you came. I hadn’t even finished saying radish.”|cc_me:“You needn’t bring him anything,” says Naruto and points at your tummy with his chopsticks, quite naturally. “But he can come too. If he behaves.” Deep down in there somebody snorts.|]
> “Tomorrow. At six. In the MORNING.” => “You’ll be late,” says Naruto. You hold up six fingers. He puts his own against them, one after the other. He doesn’t know why that makes you look like that. You’ll tell him. You’ve got a week. -> river10 ; keep:week ; bond:N+6 ; happy+6
> Tick off number five. “Naruto: everything” => “That’s not finished, though!” he protests. You look at him, from the headband down to the odd socks. “No,” you say. “But it’s going well.” -> river10 ; keep:ticked5 ; bond:N+7 ; heal+5
> ?saidbitter/swallowed/angry8| “I was angry with him for so long.” => It gets quiet, but not in a bad way. “Me too,” says Naruto. “I hit the mountain once. It hurts.” [F:Your father’s turned off the stove. He comes over and sits down with you, in the apron. He’s got time.|He shows you the knuckle. It’s crooked. He’s quite proud of it.] -> river10 ; keep:letgo ; bond:N+6 ; heal+8
# river10 @N
Six in the morning. The river’s got its fog on. You’re sitting on the bank with a rod, a frying pan and the rice pot, because that was on the list.
You’re on time. You’re so much on time that the ducks are still asleep.
At ten past six nobody’s there. At twenty past, you’re sitting backwards on a tree stump, glaring at the path. You catch yourself holding up six fingers, all alone in the fog, at a duck.
At half past there’s a crash in the undergrowth. “I’m HERE!” shouts Naruto. He’s got toast in his mouth and one shoe on. “I was on my WAY! There was an old lady with a cart! And then a cat! And then—” He sees your face. He stops, on one leg. “What?” he says. “What is it? Why are you looking like that?”
It’s nothing. It’s only that he’s got leaves in his hair.
[F:“Sorry!” calls somebody behind him, and your father comes out of the bushes with the other shoe. “It was my fault. I knew a short cut.”|He sits down beside you, out of breath, and gives you the half of the toast that’s got less of him on it.]
> Pick them out, one after the other, and lay them in a row => “Oak,” you say. “Oak. Beech.” He keeps still. He never keeps still. “Did she do that?” he asks. “Every time,” you say. There are seven. He puts them in his pocket. -> last ; keep:leaves ; bond:N+8 ; heal+6
> “The bucket goes to whoever’s late.” => He puts it on his head without a word of protest. He wears it with great dignity until noon. He catches eleven fish and a boot. You catch a cold. -> last ; keep:bucket10 ; bond:N+6 ; happy+6
> Fall asleep on his shoulder => You only wanted to shut your eyes. When you wake up, it’s midday, the sun’s shining, and he’s sitting exactly as he was before, quite stiff, with a dead arm and a fish in his lap. “I didn’t move,” he whispers proudly. -> last ; keep:slept10 ; bond:N+8 ; heal+7
# last
Late at night you’re the only one who’s still up. [F&M:Behind three doors three people are snoring, and one of them sounds like a kettle.|Behind the door Naruto’s snoring. Like a kettle.]
You wash up the bowls. You wash up the pot. On the bottom there are still the squiggles, quite faint. You dry carefully round them.
> Paint them again, so that they’ll last => You bite the cap off the brush. Your hand knows the way. When it’s dry, you put the pot back on its shelf, the right way up, where even small people can reach it. -> end ; end:table ; keep:repainted ; happy+6 ; heal+6 ; item:The rice pot=Knock three times. Somebody is always on the way. ; log:I was two hours late. There was a plate on my bowl.
> Knock three times, very softly => From behind the door comes a thump. Then another. Then two more. He’s kicking the wall in his sleep. He’s got no manners. -> end ; end:table ; bond:N+5 ; heal+8 ; item:The rice pot=Knock three times. Somebody is always on the way. ; log:I knocked on the pot three times. My brother answered.
# far
It’s six o’clock, and you’ve laid the table.
You’re {age} years old. The war’s over, and everybody in Konoha’s having somebody to dinner. You wrote a letter. It took you nine days. There were four lines left of it in the end. “Six o’clock. There’s rice. You don’t have to say anything. {S}.”
There’s a bowl on the table with a plate on top of it, to keep it warm.
It’s seven. It’s eight. [M:“Give him time, ya know,” says your mother. She’s gone to bed, so that you won’t have to put on a brave face for her.|You think about how many evenings a small boy can have bought two bowls.]
> Wait => You’re good at that. You’ve been taught by the best. -> years10 ; keep:waited10
> Go down and look for him => You don’t need to look for footprints. He’s standing down in the street under the lamp, with his hands in his pockets, and he’s obviously been there for ages. “I was just passing,” says Naruto. -> lamp10 ; keep:fetched10 ; bond:N+3
# years10
While it gets later, you’ve got time to think. That isn’t always an advantage.
You’ve seen him now and then in all those years. He was polite. That’s the worst thing you can say about Naruto. He shouts at his friends, he hangs round their necks, he steals their dumplings. To you he said “Good morning.”
In the war you once stood back to back for a whole night. You held the left, he held the right. You’d never fought together before, and it went as if you’d been practising since the cradle. At dawn he turned round, and he was beaming, as he always does when something’s gone well. Then he saw who it was.
“Good fight,” he said. And he put the beam away again, like something that he’d taken out of the wrong pocket.
You’ve still got it in front of you. For one second it was meant for you.
> Put a second plate on top of the first => So that it keeps warm longer. It’s nonsense, of course. A plate doesn’t get any warmer by having company. But it’s something to do with your hands. -> step ; keep:twoplates ; heal+2
> Practise what you’re going to say => “Hello. I’m {S}. That’s your bowl.” You stop. You’ve said that before, to somebody without any teeth, or you’d wanted to. Nothing better’s occurred to you since. -> step ; keep:practise ; heal+3
> Blow out one of the two candles, so that it doesn’t look as if you’d been hoping => It looks exactly as if you’d been hoping, and then blown out a candle. You light it again. -> step ; keep:candle ; happy+1
# lamp10 @N
You stand next to each other under the lamp and look up at your window. From down here it looks like anybody’s window. There’s a candle in it.
“Are you expecting somebody?” he asks.
“Yes.”
“Is he late?”
“Three hours. Or eighteen years. It depends on where you start counting.”
He laughs, only a little, and quite against his will. Then he scrapes at the pavement with his shoe. You both watch the shoe. A moth’s flying round the lamp, bumping into it again and again and not learning anything.
“I’ve been round the block,” says Naruto. “Eleven times. The man at the corner thinks I’m a burglar. He told me your lock’s no good.”
> “Ten times would have been enough. The rice was warm then.” => “There’s RICE?” he says, much too fast. He pulls himself together. “I mean, I’ve eaten.” His stomach says something else, loud enough for the moth to hear. You go ahead. You don’t turn round. After a while there are footsteps on the stairs behind you. -> step ; keep:elevenrounds ; bond:N+4
> Walk round the block with him, a twelfth time => Neither of you says anything. The burglar man salutes. It’s a short block, and you both walk as if it were made of eggs. When you’re back at the door, he holds it open for you, and then he can’t think of a reason not to come up. -> step ; keep:twelfth ; bond:N+5 ; heal+3
> “You could have knocked at six.” => “I know,” he says. He says it to the lamp. “I had my hand up. I just didn’t know how one knocks at your place. Everybody’s got their own knock. I never had one here.” -> step ; keep:noknock ; happy-2
# step @N
?waited10| At ten past nine the door squeaks.
He’s so tall. You’ve seen him from a long way off, on people’s shoulders, when they were all shouting his name. He was right, in the end. They did all have to look.
He stops in the doorway. He looks at the bowl. He looks at the plate.
He’s got his good jacket on. It’s buttoned up wrong. He notices that you’ve seen it, and leaves it like that on purpose.
“Iruka said I should come,” says Naruto. “I’m not here because I’m not angry any more. Just so you know.” He says it in a friendly way. He’s become somebody who can say a thing like that in a friendly way. “I’ve forgiven people who did much worse things. I don’t know why it won’t work with you. I think it’s because you were the only one I was waiting for.”
> “You don’t have to.” => “I know,” he says. He comes in. He sits down, not on the chair that you’d pulled out, but on the one beside it. He lifts the plate. “It’s cold,” he says, and he eats it all up. -> eat10 ; keep:cameIn ; bond:N+5
> Tell him about the second plate. The button. All of it => You tell him about the table on the tenth of October, with four places. He listens with his arms folded. At the button his arms come undone. “For ME?” he asks. “I wasn’t even there yet.” “You were expected,” you say. -> eat10 ; keep:button ; bond:N+10 ; heal+4
> “I was a child too, you know!” => “Yes,” says Naruto. “At first.” It’s quite true. The rest of it was ten years long. He looks at the plate once more, and you can see him not sitting down. -> bill10 ; bond:N-6 ; trauma+4
# eat10 @N
He sits down on the edge of the chair, like at the doctor’s. You take the plate off the bowl. It isn’t warm any more. It hasn’t been warm for a long time.
“It’s cold,” you say.
“I like it cold,” says Naruto. It’s a lie, and a very friendly one.
He eats. He looks round while he does it, when he thinks that you won’t notice. He looks at the hook by the door, and at the four nails in the wall, and at the marks on the door frame, where somebody’s been measured every year until there’s suddenly no more pencil. There’s only one name there. He looks at that for a long time.
“How tall was I?” he asks. “At four?”
> Show him with your hand => You don’t have to think about it. Your hand goes to the place by itself, a bit above the table. “How do you know that?” he asks. “I was always on the other side of the road,” you say. “You can see very well from there.” He puts his own hand underneath yours and measures the air. -> pot10 ; keep:airmark ; bond:N+7 ; heal+3
> “I don’t know. I’m sorry.” => He nods. He gets up, stands against the door frame, and holds out the pencil to you over his shoulder. “Then start now,” he says. You have to get a chair. He’s cheating. He’s on tiptoe. -> pot10 ; keep:doorframe ; bond:N+8 ; heal+4
# pot10 @N
Afterwards he stands in front of the shelf and looks at the rice pot. He’s got his hands behind his back, like in a museum.
“What does it say on the bottom?” he asks.
> “It says that he’s on his way.” Give it to him => He takes it in both hands. He turns it over, and he traces the squiggles with his finger. “I’m not coming every week,” he says. “All right.” “Maybe at New Year.” “All right,” you say. You take care not to say it too fast. -> end ; end:road ; keep:gavepot ; bond:N+8 ; heal+4 ; happy+3 ; log:He came at ten past nine. He ate it cold. Maybe at New Year.
> “Knock on it three times.” => He knocks. Nothing happens, of course. He waits all the same, with his head on one side, for longer than anybody would for a joke. “He’s late,” says Naruto. And there it is, crooked and only for a second: Mum’s grin. Then he puts his shoes on. -> end ; end:road ; keep:knock3 ; bond:N+6 ; heal+5 ; log:My brother was here for an hour. He laughed once.
# bill10 @N
“I had a flat when I was six,” says Naruto. He’s leaning on the doorpost. “With a table and one chair. The Third got me that. He was nice, he came on Sundays.” He’s looking at the four places that you’ve got at your table.
“When the milk was off, I didn’t know. I drank it anyway. I thought milk was like that. Somebody has to TELL you that, about milk.”
He isn’t reproaching you. That’s what makes it so hard. He’s just telling you what it was like, in a friendly voice, like somebody describing a country where you’ve never been.
[M:Behind the bedroom door it’s very quiet. Your mother was ill for a long time, and there’s a great deal that nobody told her. She knows it now.|The candle’s dripping on the tablecloth. Neither of you does anything about it.]
> “I should have been there.” => “Yes,” says Naruto. It’s the first thing the two of you have agreed about in years. He pushes himself off the doorpost. He’s got one foot in the kitchen. You don’t dare breathe. Then the foot goes back. “I can’t yet,” he says, almost surprised. “I thought I could.” -> gone10 ; keep:foot10 ; bond:N+4
> “They didn’t let me.” => “No,” he says. “But you’re the {kid} who wanted to run away from the tower with a goat. Everyone still talks about that. You never let anybody stop you from doing anything.” He shrugs. “Only from that.” -> gone10 ; keep:onlythat ; bond:N-3 ; trauma+3
# gone10 @N
“Thanks for the letter,” says Naruto. “It was a good letter.”
He goes down the stairs. Halfway down he stops, and you hold on to the door handle. “BYE!” he calls up. He still shouts it after everybody.
Then it’s quiet, and there’s a bowl on the table with a plate on top of it.
> Put it away. Lay it again tomorrow => Some things don’t get better because you’re sorry. But you know how to keep a bowl warm. You learned it before you could count to eight. -> end ; end:stranger ; happy-4 ; stat:willpower+3 ; log:He came as far as the doorway. I’ll lay the table again tomorrow.
> Eat it yourself => It’s good rice. You eat it all, down to the last grain, and wash up the bowl, and put the plate back in the cupboard with the others. Not every story has a door in it. You tell yourself that you’ve understood that now. -> end ; end:stranger ; trauma+4 ; log:He came as far as the doorway. Not everybody comes in.`}
);
})();
