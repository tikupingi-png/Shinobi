/* What the clans of a village have with each other (kind `affair`, affairs.js).
   A and B are in it, C is the third clan. One scene a year; the first one whose `if` holds is next. The last one has affairends: in every way out. */
ENGINE.pack('The clans of your village',{affair:{
well:{title:'Whose Water',icon:'🪣',scenes:[
{id:'buckets',if:'!saidbuckets',w:{A:'clan_a',B:'clan_b'},t:'The Lock',p:'Your own kitchen, before breakfast',b:`
# door @A
{^A} of the {clanA} is standing at your door with two buckets. Both of them are empty. “They’ve sent me to ask you something,” {A.he} says. “Because you’re not one of us, and you’re not one of them either.”
Behind the houses of the {clanA} there’s a well. Behind the houses of the {clanB} it’s the same well. It hasn’t rained for nine [v_suna:months|weeks], and since this morning there’s been a lock on the lid.
> “Whose lock?” => “Theirs,” says {A}. {^A.he} thinks about it. “The lid’s ours.” -> well
> “Not before breakfast.” => {^A} turns one of the buckets upside down and sits on it. {^A.he} watches you eat. You’ve never eaten rice so quickly. -> well
> ?rank.jonin| “You need a Jōnin for a well?” => “We tried it with an uncle,” says {A}. “They’ve got an uncle too.” -> well
# well @B
{^B} of the {clanB} is sitting on the lid with the key on a string round {B.his} neck. {^B.he} looks as if {B.he}’d been there all night. It isn’t a comfortable lid.
“Our great-grandfathers dug it,” says {B}.
“Ours,” says {A}. You can tell that they’ve been saying this to each other since they were six.
> Lie down on the ground and look at the stones -> stones
> “Who’s been drawing water here up to now?” -> five
> Hold out your hand for the key -> key / nokey ; test:willpower|46
# stones
The ring goes down into the dark, stone upon stone. One stone has got the mark of the {clanA} on it. The next one has got the mark of the {clanB}. Then the {clanA} again. All the way down.
Somebody dug from this side and somebody dug from that side, and at the bottom they must have shaken hands.
> Make both of them look => They lie there next to each other on their stomachs. “It could be that they stole every second stone,” says {A} after a while, but {A.he} says it into the well, and it comes back sounding silly. -> five ; keep:marks ; clanbond:a+3 ; clanbond:b+3
> Keep it to yourself for now => You dust off your knees. It’s a good card, and you’ve only got the one. -> five
# key
{^B} looks at your hand. Then {B.he} lifts the string over {B.his} head. It gets caught on an ear, and for a moment nobody’s dignified.
> Open the lid => The air that comes up is so cold that all three of you stop talking. -> five ; keep:opened ; clanbond:a+4
> Put the key in your pocket => “Now it’s mine,” you say, “until I’ve finished thinking.” Neither of them had thought of that. -> five
# nokey
{^B} looks at your hand. Then {B.he} shakes it, politely, and stays where {B.he} is.
> Sit down on the lid as well => It really isn’t comfortable. -> five ; clanbond:b+3
> “I’ll remember that.” => “So will my back,” says {B}. -> five ; clanbond:b-3
# five
It’s gone five by now, and somebody’s coming up each of the two paths. On one there’s an old woman with a jug: Fumi, eighty-one, of the {clanA}. On the other there’s an old man with a jug: Jinzō, of the {clanB}. They see you, and the lid, and the lock, and they both pretend that they’ve taken a wrong turning.
“Every morning,” says Fumi in the end. “For thirty-one years. We talk about the weather.”
“There’s been a lot of weather,” says Jinzō.
Nobody in either of the two houses had any idea.
> “And if the lock stays on?” => “Then I’ll fetch it from the river,” says Jinzō. He’s looking at Fumi and not at the river. -> decide ; keep:jugs
> Fill both of the jugs first => It takes three goes and a hairpin, but there you are. Nobody stops you. -> decide ; keep:jugs ; happy+2
# decide
Now they’re all looking at you. Even the buckets seem to be.
> “It’s everybody’s who’s got a mark down there. One lock, two keys.” => They have to go to the smith together. It’s only four streets. It takes them the whole morning, because each of them wants to walk behind. -> end ; keep:saidbuckets ; keep:shared ; clanbond:a+5 ; clanbond:b+5 ; log:You decided that the {clanA} and the {clanB} share their well.
> “It belongs to the {clanA}.” => {^A} fills both buckets, right up to the rim, and spills half of it on the way home from walking so proudly. {^B} puts the key down on the lid very quietly. -> end ; keep:saidbuckets ; keep:given ; clanowes:a|the well ; clansore:b|the well ; log:You gave the well to the {clanA}.
> “It belongs to the {clanB}.” => {^B} gets up from the lid at last and can’t stand up straight. {^A} takes the two buckets home empty. You can hear them all the way down the street. -> end ; keep:saidbuckets ; keep:given ; clanowes:b|the well ; clansore:a|the well ; log:You gave the well to the {clanB}.
> “It belongs to the village. Take the lid off.” => There’s an outcry, and for the first time it comes from both sides at once, and in the same words. By noon there’s a queue. -> end ; keep:saidbuckets ; keep:lidoff ; clanbond:a-4 ; clanbond:b-4 ; rep+4 ; log:You opened a clan well to the whole village.
> “You’re grown up. Settle it between you.” => They look at each other as if you’d said something indecent. -> end ; keep:saidbuckets ; keep:left ; clanbond:a-3 ; clanbond:b-3`},

{id:'night',if:'saidbuckets',w:{A:'clan_a',B:'clan_b',C:'clan_c'},t:'Somebody at Night',p:'A pear tree, half past two',b:`
# tree @A
It’s rained since then, but the water in the well goes down every night by the breadth of a hand.
[given:Officially only one of the two families draws water there now|lidoff:Officially everybody may draw water there, but only by day|shared:Two keys, one lock, and each side is counting the other’s buckets|Nothing’s been settled, and so they’re both sure who it is]. And so you’re sitting in a pear tree in the middle of the night, next to {A}, who’s brought a blanket, and a club.
“It’s them,” whispers {A}. “I’m not saying it. But it’s them.”
From the next branch up somebody whispers: “I can hear you.” It’s {B}. {^B.he}’s been there since midnight.
> “How long have you two been sitting in the same tree?” => “It’s the only one with a view,” says {B}. There’s a pause. Then the blanket’s passed up a branch. -> thief ; clanbond:a+3 ; clanbond:b+3
> “Shh.” -> thief
# thief @C
Somebody’s coming, without a light, with a yoke and two buckets, and with cloths round {C.his} shoes. It isn’t anybody from either family. It’s {C} of the {clanC}.
{^C.he} fills the buckets and puts the lid back so carefully that it’s almost tender. {^C.he} even wipes the rim.
> Climb down alone -> talk
> Let the other two jump => They land next to each other, which they’d never have managed on purpose. {^C} drops the yoke. The whole street wakes up. -> caught
> Stay up there, and hold on to both of them by the collar -> held / caught ; test:strength|40
# held
{^C} goes. {^A} and {B} are hanging there like washing.
“Why?” hisses {B}.
“Because {C.he} wiped the rim,” you say. “I’d like to know why somebody who steals wipes the rim.”
> Go after {C.him} -> talk ; keep:gentle
# talk @C
{^C} doesn’t run. {^C.he} sets the buckets down. “Ours smells of iron,” {C.he} says. “Since the spring. The little ones have been getting ill from it. We’ve told people that it’s the plums.”
And after a while: “You don’t go to two families that are fighting over a well and tell them that you haven’t got one at all.”
Since {C.he}’s talking now, {C.he} tells you another thing that nobody’s supposed to know: {hideC}.
> “Come by day. I’ll come with you.” -> day ; clansecret:c ; clanbond:c+6
> “Nobody saw you.” => {^C} looks at the pear tree. The pear tree sneezes. -> secret ; clansecret:c
> “You’ll tell them yourself, or I will.” => “Then you do it,” says {C}. “I haven’t got the face for it.” -> caught ; clansecret:c ; clanbond:c-6
# secret
{^A} and {B} have climbed down. They’ve heard everything. Pear trees are like that.
Nobody says anything. Then {A} takes one end of the yoke, and {B} takes the other. “It’s heavy,” says {B}. “That’s all.”
> Walk behind them and don’t say a word => It’s the first time you’ve ever seen the two of them carry anything together. -> morning ; clanowes:c|your silence at the well ; clanpact:a+b
# caught
Now there are lamps in all the windows, and {C}’s standing in the middle of it with wet shoes. “Thief,” somebody calls. {^C} doesn’t contradict them.
> Take one of the buckets and drink out of it, so that everybody can see => “Water,” you say. “I thought it must be gold.” Somebody laughs. One lamp goes out, and then another. -> day ; clanbond:c+10
> “{^C.he}’ll pay for it. By the bucket.” => It’s fair. {^C} pays for every single one, for months, with the exact money. {^C.he} never looks up while {C.he}’s doing it. -> morning ; clansore:c|the night with the lamps ; clanbond:a+4 ; clanbond:b+4
# day
At noon {C} comes up the path with an empty bucket in broad daylight, and half of the village happens to be busy nearby. {^A} and {B} are standing at the well with their arms folded.
“We need water,” says {C}, much too loudly.
> Give {A} a look -> three
> ?marks| “Shall I tell them about the stones?” => It isn’t necessary. {^B} has already gone red. -> three ; clanpact:a+b
> Leave them to it => It takes nearly a minute. You count along. -> three
# three
{^A} takes the bucket out of {C.his} hand and lets it down. “The rope’s got to be pulled evenly,” {A.he} says gruffly, “or it jumps.” It’s the secret of the well. They’ve never told it to anybody.
> “Put a third mark on it.” => {^C} brings the stone in the autumn. It’s a bit too big. They leave it like that. -> morning ; clanowes:c|the third stone ; clanbond:a+5 ; clanbond:b+5 ; keep:third
# morning
It’s getting light. On the rim of the well there are two jugs. One of them’s standing the right way up, and the other’s been standing on its head since February. Jinzō had a cough, and then he didn’t have one any more.
Fumi comes at five all the same. She fills her jug, and sits down, and says that there’ll be wind today, in the direction of the other jug.
> Sit down next to her => “From the east, I’d say,” you tell her. She considers it. “He’d have said west,” she says. “He was always wrong.” -> end ; happy+4 ; standing+3 ; ?third? villagemark:AA, BB and CC draw their water from the same well. One stone’s too big. ; ?!third? villagemark:There are always two jugs on the well between AA and BB, and nobody clears the second one away. ; line:jugs=At the well there are always two jugs. One’s upside down. Leave it like that. ; affairends:shared
> Leave the two of them alone => You go home the long way round, so that the gate doesn’t squeak. -> end ; ?third? villagemark:AA, BB and CC draw their water from the same well. One stone’s too big. ; ?!third? villagemark:There are always two jugs on the well between AA and BB, and nobody clears the second one away. ; affairends:shared`}
]},

chair:{title:'The Empty Chair',icon:'🪑',scenes:[
{id:'dent',if:'!saiddent',w:{A:'clan_a',B:'clan_b',C:'clan_c'},t:'The Dent',p:'Your kitchen, and then half the village',b:`
# kitchen @A
Old Genzaburō sat in the council for thirty-four years. He died on Tuesday, during the business with the drains, and nobody noticed until they counted the hands.
Now his cushion’s free. It’s still got the dent in it. And in your kitchen there are two people who came by different streets so that they wouldn’t meet: {A} of the {clanA}, and {B} of the {clanB}. They’re being so polite to each other that the milk’s in danger.
> “What do you want with it?” -> want
> “He’s been dead for two days.” => They both look into their cups. “He’d have asked who’s next,” says {B} quietly. “He’d have asked it on the Tuesday.” -> want
> [rank.kage:“I could simply decide it, you know.”|“And what have I got to do with it?”] => [rank.kage:“Yes,” says {A}. “That’s why there’s such good cake.” There really is cake|“People listen to you,” says {A}. It doesn’t sound like a compliment. More like a weather report]. -> want
# want @B
The {clanA} would like to {wantA}. The {clanB} would like to {wantB}. You can’t get either of those from a cushion, but it’s never been possible to tell anybody that in time.
“Tomorrow evening they’ll count,” says {B}. “You can go and see two people before then. Three, if nobody offers you tea.”
Everybody’s going to offer you tea.
> “I’ll think about it.” -> rounds
> Eat the cake first -> rounds ; happy+1
# rounds
[seq:Seven hands, or a few more if you’ve got a seat there yourself. You’ve still got time for two visits.|There’s time for one more.|It’s evening. You can hear the bell.]
>* ?askround| The old ones, who knew Genzaburō -> old ; visited
>* ?askround| The soldiers, in their mess -> mess ; visited
>* ?askround| {^C} of the {clanC}, who hasn’t asked for anything -> third ; visited
>* ?askround| Osen, who’s washing his cup -> osen ; visited
> Go to the council -> count
# old
There are three of them. Together they’re two hundred and forty years old, and they’re playing cards for dried beans.
“Genzaburō wanted the drains done,” says one of them. “Every year for thirty-four years. They laughed at him.”
“We laughed too,” says the second one, and puts down his cards.
> “Then they’ll be done.” => They look at each other. One of them pushes a bean over to you. It seems to be binding. -> rounds ; handwon:old ; keep:drains
> Play a round with them => You lose eleven beans. The third one, who hasn’t said a word up to now, says: “That one’s honest. Nobody loses like that on purpose.” -> rounds ; handwon:old
# mess
It smells of leather and burnt onions. “Eleven people sit in there,” says a woman with a scar across her chin, “and do you know how many of them have ever had to carry anybody home?”
You do know. It’s two.
> “Who would you put there?” => Nobody’s ever asked them that. It gets very loud. In the end you’ve got nine names and a burnt onion. -> rounds ; handwon:sold
> Roll up your sleeves and do the onions => It’s better than any speech. You smell of it for two days. -> rounds ; handwon:sold ; keep:onions
# third @C
{^C} is patching a roof and doesn’t come down. “We won’t get the chair,” {C.he} says from up there. “We never do. So what do we get for our hand?”
> “My word. When you need something, you’ll come to me first.” => {^C} takes the nails out of {C.his} mouth. “I’ll come,” {C.he} says. It sounds like a promise from the other side too. -> rounds ; handwon:c ; keep:promisedc
> “Nothing. But I’m holding your ladder.” => {^C} looks down at your hands. The ladder really was slipping. “Hm,” says {C}. -> rounds ; clanbond:c+6
# osen
Osen hasn’t got a clan. She’s brought the council its tea for thirty years. She knows who sleeps, who writes letters, who can’t read and is too proud to say so, and that Genzaburō had been dead since the second pot.
“I closed his eyes,” she says. “They were still talking about the drains.” She’s holding the cup as if it were still warm.
> “Who ought to sit there?” => She laughs. Then she notices that you’ve really asked her, and stops. “Somebody who listens,” she says. “There’s nobody like that in the running.” -> rounds ; handwon:kage ; keep:osen
> “What do they say about me when I’m not there?” => She tells you. It isn’t all bad. It takes one whole pot. -> rounds ; handwon:kage ; xp+40
# count
Everybody’s there. Nobody’s sitting on the free cushion, but everybody’s looking at the dent. You’re asked whom you’d speak for.
> “For {A} of the {clanA}.” -> wona / lostb ; vote:chaira
> “For {B} of the {clanB}.” -> wonb / losta ; vote:chairb
> ?osen| “For Osen. She’s been here for thirty years anyway.” -> wono / losta ; vote:chairosen
> “For nobody. I only knew him a little.” => It’s true, and it’s no help to anybody. They count without you. -> losta
# wona @A
The hands are enough. {^A} walks across the room and sits down, and slides at once into Genzaburō’s dent, which is a good deal wider. {^A.he} sits crooked for the whole evening and doesn’t let it show.
> Nod to {A.him} => {^A} nods back, crookedly. -> end ; keep:saiddent ; chairfor:a ; clanowes:a|the chair ; clanbond:b-8 ; log:You got {A} of the {clanA} into the council.
> “And the first item is the drains.” => Somebody at the back starts to laugh and then doesn’t. {^A} asks for a pen. -> end ; keep:saiddent ; keep:drained ; chairfor:a ; clanowes:a|the chair ; clanbond:b-5 ; rep+3 ; log:You got {A} of the {clanA} into the council.
# wonb @B
The hands are enough. {^B} stays standing in front of the cushion for a while. Then {B.he} turns it over, so that the dent’s underneath. “He can keep that,” {B.he} says, and sits down on the flat side.
> Nod to {B.him} => {^B} nods back. It’s the nod of somebody who keeps accounts. -> end ; keep:saiddent ; chairfor:b ; clanowes:b|the chair ; clanbond:a-8 ; log:You got {B} of the {clanB} into the council.
> “And the first item is the drains.” => “I was afraid of that,” says {B}, and has already got the plan in {B.his} sleeve. -> end ; keep:saiddent ; keep:drained ; chairfor:b ; clanowes:b|the chair ; clanbond:a-5 ; rep+3 ; log:You got {B} of the {clanB} into the council.
# wono
For a moment it’s so quiet that you can hear the kettle. Osen’s standing in the door with the tray. Somebody has to take it out of her hands. Nobody knows how to hold it.
She sits down. She fits the dent exactly.
> Pour the tea yourself => You spill it. “Left hand on the lid,” says Osen, and it’s the first thing that’s ever been written down of what she’s said in here. -> end ; keep:saiddent ; keep:teaseat ; chairfor:none ; rep+6 ; happy+5 ; clanbond:a-4 ; clanbond:b-4 ; log:Osen, who’d brought the tea for thirty years, sits in the council. You spoke for her.
# losta @A
It isn’t enough. The {clanA} have got the longer arms, or the longer list. {^A} sits down, carefully, next to the dent and not in it.
> Congratulate {A.him} => “I know whom you spoke for,” says {A}. “I’d have been disappointed if you’d lied about it.” -> end ; keep:saiddent ; chairfor:a ; clanbond:b+5 ; log:{^A} of the {clanA} has got the free chair in the council.
> Go home => On the way you pass Genzaburō’s house. Somebody’s put a bowl of dried beans outside the door. -> end ; keep:saiddent ; chairfor:a ; log:{^A} of the {clanA} has got the free chair in the council.
# lostb @B
It isn’t enough. {^B} looks more surprised than you do. {^B.he} sits down and gets up again straight away, because {B.he} was sitting on somebody’s spectacles.
> Congratulate {B.him} => “You were against me,” says {B}. “Good. Then I’ll know where to ask when I want the truth.” -> end ; keep:saiddent ; chairfor:b ; clanbond:a+5 ; log:{^B} of the {clanB} has got the free chair in the council.
> Go home => On the way you pass Genzaburō’s house. Somebody’s put a bowl of dried beans outside the door. -> end ; keep:saiddent ; chairfor:b ; log:{^B} of the {clanB} has got the free chair in the council.`},

{id:'word',if:'saiddent&promisedc',w:{C:'clan_c'},t:'“You’ll Come to Me First”',p:'The market, at closing time',b:`
# market @C
{^C} is waiting for you between the empty stalls. {^C.he} isn’t holding any nails today. “I’m coming to you first,” says {C}. “As we said.”
At the end of the row three widows from the lower town have got a stall. They sell soup, one kind, to people who can’t pay for two. The {clanC} want the pitch for a store. It’s coming up in the council tomorrow, and {chairname}’s going to vote the way you say.
> “Why this pitch of all pitches?” => “Because it’s dry,” says {C}. “Ours has flooded twice.” It’s simply the truth. {^C} isn’t a bad person. That’d be easier. -> soup
> “You couldn’t have picked something else?” => “I’ve been waiting for a year,” says {C}. “I haven’t asked for much in my life.” -> soup
# soup
You go and eat a bowl. It’s barley, with a bit of ginger. The eldest of the three won’t take your money. “You’re the one who did that thing with the chair,” she says. “Somebody like that eats for free.”
> Keep your word. The {clanC} get the pitch => The widows pack up in the morning. It doesn’t take them long. The eldest leaves you the ladle. You’d rather she’d shouted. -> end ; clanowes:c|a word that was kept ; rep-4 ; trauma+3 ; item:A soup ladle=Three widows had a stall here. You kept your word to somebody else. ; villagemark:CC have a dry store in the market. The soup’s down by the river now, when it doesn’t rain. ; affairends:kept
> Break it. The stall stays => {^C} listens to the end. “All right,” {C.he} says. Then {C.he} takes something out of {C.his} pocket and gives it to you. It’s a nail. “So that you’ve got something to hold on to,” says {C}, “the next time you promise something.” -> end ; clansore:c|your broken word ; rep+3 ; item:A nail=From somebody who’d believed you. ; villagemark:The three widows still sell their soup in the market. CC walk past it without looking. ; affairends:broken
> “Would you share a roof?” -> roof / drip ; test:intelligence|46
> ?money.5000| Pay for a dry floor in their old store => It costs you 5,000 ryō and a week with a mason who sings. {^C} walks across the new floor in {C.his} socks. “That’s not what I asked for,” says {C}, “but it’s what I needed.” -> end ; ryo-5000 ; clanowes:c|a dry floor ; villagemark:CC have the driest floor in the village. The mason’s still singing about it. ; affairends:paid
# roof
The store at the back, the stall at the front, one roof. The {clanC} carry their sacks past the soup every morning. By the second week they’ve stopped carrying them past.
> Have a bowl with {C} => “It could do with salt,” says {C}. Three widows turn round. {^C} never says it again. -> end ; clanowes:c|the roof in the market ; clanbond:c+8 ; rep+4 ; happy+4 ; villagemark:In the market CC and three widows share one roof. The sacks smell of ginger. ; affairends:roof
# drip
You draw them a plan. It’s a good plan, except that the water runs off the store straight into the soup. {^C} turns the paper round once, and then once more.
> “Then my word counts. You get the pitch.” => {^C} thanks you and doesn’t enjoy it. -> end ; clanowes:c|a word that was kept ; rep-3 ; villagemark:CC have a dry store in the market. The soup’s down by the river now, when it doesn’t rain. ; affairends:kept
> “I can’t do it, {C}. I’m sorry.” => “You tried it with a drawing,” says {C}. “That’s more than most people do.” But {C.he} doesn’t come to you any more. -> end ; clansore:c|your broken word ; villagemark:The three widows still sell their soup in the market. CC walk past it without looking. ; affairends:broken`},

{id:'first',if:'saiddent&!promisedc',w:{A:'clan_a',B:'clan_b'},t:'The Hand Is Heavy',p:'The council house, long after everybody’s gone',b:`
# late
{^chairname} is sitting there alone, with one lamp and thirty-four years of Genzaburō’s notes. Tomorrow there’s a vote about whether the children of the {clanA} and of the {clanB} should start on missions a year earlier. There’s a lot of work, and there aren’t enough people.
“I put my hand up for a drain,” says {chairname}, “and there was a drain. And if I put it up tomorrow?”
> “What do Genzaburō’s notes say?” -> notes
> “What do the two clans say?” -> clans
> “How old were you?” => {^chairname} doesn’t answer for so long that you know the answer. -> clans
# notes
They’re almost all about drains. But in his second year there’s one page where he only wrote: “Voted yes. Six names.” Under it are the six names. He wrote them down again every year on the same day, thirty-odd times, and the writing gets shakier and shakier.
> Leave the page open on the table -> clans ; keep:sixnames
> Close the book => “I’d seen it already,” says {chairname}. -> clans
# clans @A
{^A} and {B} have been waiting outside. They came by different streets again.
“We’ve always gone early,” says {A}. “It’s an honour.”
“My sister went early,” says {B}. That’s all {B.he} says. {^A} looks at {B.him}, and for the first time something in that face gives way.
> “Then vote no. All of you.” -> no / yes ; test:willpower|44
> ?sixnames| Read out the six names => One of them was a {clanA}. One of them was a {clanB}. They were in the same team. Nobody in this room had known that. -> no
> “It’s your vote. I won’t carry it for you.” => {^chairname} nods. “No,” says {chairname}. “But you came.” The next day the hand stays down for a long time, and then it goes up. -> yes
# no
It’s close. Two hands. The children go on learning to climb trees for one more year, and complain about it bitterly.
> Watch them do it => One of them’s hanging upside down from a branch, shouting that it’s unfair. You could listen to it all day. -> end ; rep+4 ; happy+5 ; clanpact:a+b ; villagemark:The children of AA and BB don’t go on missions before their time. They think it’s unfair. ; affairends:children
# yes
It’s decided. They go a year earlier. In the spring four of them walk out of the gate with rucksacks that are too big for them, and one of them turns round and waves.
> Write down the names => Four. You put the paper in the book, with Genzaburō’s. All four of them come back that year. You check. -> end ; clanbond:a+4 ; clanbond:b-4 ; trauma+2 ; villagemark:The children of AA and BB go on missions a year early. Somebody keeps a list. ; affairends:early`}
]},

loan:{title:'The Helmet in the Window',icon:'⛑️',scenes:[
{id:'window',if:'!saidwindow',w:{A:'clan_a',B:'clan_b',C:'clan_c'},t:'Forty Thousand, or Nearest Offer',p:'The pawnbroker’s, on a wet afternoon',b:`
# shop @A
Between a lute without any strings and eleven umbrellas there’s a helmet with the mark of the {clanA} on it. It’s been in three wars. There’s a price on it.
In front of the window {A} of the {clanA} is standing in the rain, looking very hard at the umbrellas.
> “They’re nice umbrellas.” => “Very nice,” says {A}. The water’s running down {A.his} neck. “I’m only looking.” -> truth
> “That’s your helmet.” => “It’s being cleaned,” says {A}. Then the pawnbroker puts a second one next to it. -> truth
> Buy an umbrella and hold it over {A.him} -> truth ; ryo-60 ; clanbond:a+4
# truth
Two bad harvests, a new roof, a wedding that had to look like something. In the spring the {clanB} lent them the money. It’s due at New Year. If they can’t pay, their land by the river goes to the {clanB}, and all of their graves are on it.
“If it gets out, nobody’ll marry us, and nobody’ll vote with us,” says {A}. “The baker’s already asking to see the money first. He said it was a new rule. I was the only one in the shop.”
> ?money.6000| “I’ve got six thousand. Take it.” => {^A} doesn’t want it. You have to put it into {A.his} hood. {^A.he} finds it at home, and doesn’t come out of the house for two days. -> end ; ryo-6000 ; keep:saidwindow ; keep:helped ; clanowes:a|six thousand in a hood ; clansecret:a
> “There’s a purse for the wrestling at the harvest festival, isn’t there?” -> ring
> “I’ll talk to {B}.” -> lender
> “The village ought to know. Then it can help.” => {^A} looks at you as if you’d taken the umbrella away. By evening everybody knows. They do help, some of them. They do it loudly. -> end ; keep:saidwindow ; keep:told ; clansore:a|what you told the village ; rep+2
> “I haven’t seen anything. Only umbrellas.” => {^A} breathes out. “Thank you,” {A.he} says to the lute. -> end ; keep:saidwindow ; keep:quiet ; clanbond:a+5
# ring @C
Eight thousand ryō, and in the final you’ve got {C} of the {clanC}, who’s won it four years running and has already bought a shelf for the cup.
{^A}’s standing in the first row. {^A.he} hasn’t told anybody why {A.he}’s biting {A.his} glove.
> Into the ring -> purse / mud ; fight:C|spar
> Ask {C} for a word first => You tell {C.him} no names, only that it’s about a family. {^C} looks at the shelf in {C.his} mind for a while. “I’m not going to lose on purpose,” {C.he} says. “But I had a very heavy lunch.” -> purse ; clanbond:c+3 ; keep:lunch
# purse
You’ve got sand in your ears and a purse in your hand. {^A} is waiting behind the tent, because {A.he} doesn’t want to be seen, and is seen by at least forty people.
> Give {A.him} the lot => {^A} counts it twice. Not because {A.he} doesn’t trust you. Because it feels so good. -> end ; keep:saidwindow ; keep:helped ; clanowes:a|the purse from the festival ; clansecret:a ; log:You won the wrestling at the harvest festival, and nobody knows what you did with the purse.
> Keep half => “Of course,” says {A} quickly. “It was your ear.” -> end ; ryo+4000 ; keep:saidwindow ; clanbond:a+6
# mud
You’re lying on your back and looking at the sky. {^C}’s face comes into it, and then {C.his} hand. “You wanted that more than I did,” says {C}. “What’s it for?”
> Tell {C.him} => {^C} doesn’t say anything. The next morning the cup’s in the pawnbroker’s window, next to the helmet, and in {A}’s letterbox there’s an envelope without a name. -> end ; keep:saidwindow ; keep:helped ; clanpact:a+c ; clanbond:a+6 ; clanbond:c+8
> “For the glory.” => “It’s smaller than it looks,” says {C}, and pulls you up. -> end ; keep:saidwindow ; clanbond:c+4 ; clanbond:a+3
# lender @B
{^B} doesn’t seem like a moneylender. {^B.he}’s peeling a pear, all in one go, and you daren’t speak until the peel’s come off.
“They used to greet my father with two fingers,” says {B}. “Two. The whole hand cost extra, he used to say. And then they came to me in the spring and took off their shoes at the gate.”
What the {clanB} would really like is to {wantB}. A field with graves on it doesn’t help with that. {^B} knows it, too.
> “Give them a year longer.” -> year / noyear ; test:intelligence|42
> “What if they invited you? Properly. The whole house.” => The peel breaks. “They wouldn’t do that,” says {B}. But {B.he} doesn’t throw the pear away either. -> end ; keep:saidwindow ; keep:invited ; clanbond:b+8
> “Do you want to be the one who dug up their grandmother?” => {^B} puts down the knife. “You’d better go now,” {B.he} says. -> end ; keep:saidwindow ; clanbond:b-8
# year
“Until next winter, then,” says {B}. “And I’d like to be greeted with the whole hand.” {^B.he} cuts the pear in two and gives you the bigger half without noticing it.
> Eat it => It’s a very good pear. -> end ; keep:saidwindow ; keep:helped ; clanbond:b+6 ; clanbond:a+6
# noyear
“That’s what I’d say as well,” says {B}, “in your place.” {^B.he} goes on peeling. It’s a no.
> Go => {^B} calls after you: “Take a pear with you.” You really don’t understand people. -> end ; keep:saidwindow ; clanbond:b+2`},

{id:'graves',if:'saidwindow',w:{A:'clan_a',B:'clan_b'},t:'Third Row, Second from the Left',p:'The land by the river, first frost',b:`
# rope @B
It’s the day. {^B} of the {clanB} is standing between the graves of the {clanA} with a piece of paper, and two men are walking up and down with a measuring rope. They’re trying not to tread on anybody.
{^A}’s standing at the willow. [told:Half of the village has come to watch. Some of them have brought something to eat|There’s nobody else there. {^A.he} asked you not to bring anyone]. 
[helped:{^A.he}’s got a box under {A.his} arm, and it’s heavy|{^A.he}’s got a box under {A.his} arm. You can hear that there isn’t enough in it].
> ?helped| Walk over with {A.him} -> pay
> Read the names while they’re measuring -> stone / moss ; test:perception|38
> “Stop with that rope.” => The two men stop so quickly that it’s clear they’d been hoping for it since breakfast. -> talk
> Stay by the willow. It’s between the two of them -> gone
# pay @A
{^A} counts it out on a flat stone. It takes a long time, with frozen fingers. The last coin rolls away, and {B} puts {B.his} foot on it, and bends down, and gives it back to {A.him}, so that {A.he} can hand it over.
“Paid,” says {B}, and holds out {B.his} hand. {^A} looks at it.
> Look at the river => When you turn round again they’re shaking hands. The whole hand. Neither of them seems to know how you stop. -> end ; clanpact:a+b ; clanowes:a|the day by the river ; clanbond:b+5 ; happy+5 ; villagemark:AA have their land by the river again, and the helmet’s back on its stand. BB get a pear tree every spring, and nobody says what for. ; affairends:paid
# stone
Third row, second from the left, under the moss: KIKU. And below it, smaller: “born a {clanB}”.
You scrape off the rest with your thumbnail. She was married over here ninety years ago. She had seven children. Everybody who’s standing here arguing comes from her.
> Call them both => {^B} takes off {B.his} hat, and then doesn’t know where to put it. “My grandfather had a sister,” says {B} slowly. “We were told that she’d moved away.” -> kiku ; clanpact:a+b
> Tell only {B} => {^B} squats down in front of the stone for a long time. “They’ve looked after it,” {B.he} says. “Look. There are fresh flowers.” -> kiku ; clanbond:b+8
# moss
It’s all moss. You clean three stones and find two uncles and a horse.
> “Give me a moment,” you say to the men with the rope => They give you as many as you like. One of them’s holding your hat. -> talk
# talk @B
“It’s in writing,” says {B}. {^B.he} holds the paper out to you as if you could take it off {B.him}.
[invited:“You said that they’d invite us,” {B.he} says more quietly. “I bought new shoes.”|“They’d have done it to us,” {B.he} says. “They’d have done it with a smile.”]
> ?invited| “Then come. Today. {^A}’s just been going to say so.” => {^A} hadn’t been going to say anything at all. But {A.he} looks at the shoes. “There’s only soup,” says {A}. -> soup
> ?money.8000| Pay the rest yourself => Eight thousand ryō. {^A} says nothing, and {B} says nothing, and the two men roll up the rope at a run. -> end ; ryo-8000 ; clanowes:a|the land by the river ; clanbond:b+3 ; rep+3 ; villagemark:AA still have their land by the river. Somebody paid for it, and they won’t say who. ; affairends:bought
> “Take the field and leave the graves.” -> half / gone ; test:willpower|42
> “A paper’s a paper.” -> gone
# kiku @A
Nobody’s measuring any more. {^A} is telling {B} what’s known about Kiku: that she whistled, that she could count faster than the merchant, and that she cried every year on one particular day and never said why.
“What day?” asks {B}.
It’s {B}’s family’s feast day. They all look at the river for a while.
> “Tear it up.” => {^B} folds the paper into a little boat instead. It gets as far as the bend. “It was a lot of money,” says {B}. “She had seven children. Call it a late wedding present.” -> end ; clanowes:b|great-aunt Kiku ; clanbond:a+10 ; happy+6 ; rep+3 ; villagemark:On Kiku’s day AA and BB eat together by the river. There’s whistling. ; line:kiku=If two families can’t stand each other, read the gravestones first. ; affairends:kiku
> “They’ll pay it back. Slowly.” => They do, in small coins, once a month, and there’s always something to eat with it. After three years nobody’s sure any more who still owes whom. -> end ; clanowes:a|the day by the river ; clanbond:b+8 ; happy+4 ; villagemark:On Kiku’s day AA and BB eat together by the river. There’s whistling. ; affairends:kiku
# soup
It really is only soup. {^B} sits between two aunts who are both deaf in the same ear. {^B.he}’s asked three times whether {B.he}’s eaten enough. {^B.he} tells the one about the pear.
On the way out {B} leaves the paper lying under the bowl. It’s been torn in two, very neatly.
> Pretend you haven’t noticed => “{^B}’s forgotten something!” calls one of the aunts. “No,” says {A}, and has to clear {A.his} throat. -> end ; clanpact:a+b ; clanowes:b|the new shoes ; clanbond:a+8 ; happy+5 ; villagemark:Once a month there’s soup at AA’s house, and somebody from BB always comes in good shoes. ; affairends:soup
# half
{^B} thinks. You can see that {B.he}’s been looking for a way to think for quite some time. “Up to the willow,” {B.he} says at last. “And the gate stays open for them.”
> Shake on it => {^A} loses a field and keeps {A.his} grandparents. On that day it’s a good trade. -> end ; clanbond:a+6 ; clanbond:b+6 ; villagemark:The land by the river belongs to BB now, up to the willow. The gate’s never locked. ; affairends:half
# gone
{^A} hands over the box and the paper, and the keys to the gate. Then {A.he} goes from stone to stone and tells them, one after the other. {^A.he} doesn’t leave anybody out.
{^B}’s standing there with a field that {B.he} won’t be able to sleep in front of.
> Go with {A.him} from stone to stone => It takes until dark. You learn a lot of names. -> end ; clanbond:a+8 ; clanbond:b-3 ; trauma+2 ; villagemark:AA have to ask at the gate when they want to visit their dead. BB always say yes. It doesn’t get any better by that. ; affairends:lost
> Go home => The next day the helmet’s gone from the window. A collector took it. He thought it was pretty. -> end ; clansore:a|the day by the river ; villagemark:AA have to ask at the gate when they want to visit their dead. BB always say yes. It doesn’t get any better by that. ; affairends:lost`}
]},

betrothed:{title:'Two Chests',icon:'💍',scenes:[
{id:'chest',if:'!saidchest',w:{A:'clan_a',B:'clan_b'},t:'The Heavy One',p:'In the street, between two houses',b:`
# street @A
There are two wedding chests standing in the middle of the street. One of them belongs to the {clanA}, and one of them belongs to the {clanB}. {^A} and {B} are standing next to them and can’t agree which one goes in first.
“In eleven days Haruka’s marrying Sōsuke,” says {A}. “Since they were two.”
“They’ve been looking forward to it ever since,” says {B}. Nobody in the street believes that, and that includes the chests.
They need somebody to carry who doesn’t belong to either house. So both of them are looking at you.
> Take the front end of one => It’s a lot heavier than linen. -> lid
> “Which one’s lighter?” => “Ours,” they both say, and it sounds like an insult from both sides. The one that you lift isn’t light at all. -> lid
# lid
You get as far as the storehouse. Then you put it down a bit too hard, and the chest says “ow”.
Under two tablecloths there’s a man of twenty-two with a bag, a loaf of bread and a ticket for the coast road.
“It was supposed to go on the cart tonight,” says Sōsuke of the {clanB}. “With me in it. It was Haruka’s idea. She’s got the better ideas.”
> “And what’s she going to do?” -> haruka
> Shut the lid again and sit on it => “I can hear that you’re thinking,” says the chest after a while. -> haruka
# haruka
Haruka’s sitting on the roof beam. She’s twenty-one, and has been there the whole time. “I’ve passed the exam for the hospital,” she says. “Nobody at home knows. They’d be proud of me, and then they’d say: after the wedding.”
“He’s nice,” she says, and points at the chest. “We’ve known each other for nineteen years. It’s like being in love with a cupboard.”
“Likewise,” says Sōsuke.
Before the two of them were promised to each other, the {clanA} and the {clanB} fought in this street for eleven days. Then two grandmothers sat down, each with a child of two on her lap, and wrote one sentence. Since then nobody’s drawn a knife here.
“If we don’t do it,” says Haruka, “somebody’ll have to think of another reason.”
> Put the chest on the cart => At midnight it goes out through the gate, and the guard says that it’s heavy for linen. “It’s good linen,” you say. -> end ; keep:saidchest ; keep:fled ; log:You put a wedding chest on the cart to the coast, with a groom in it.
> “Then say it to them. I’ll stand next to you.” -> spoke / swallowed ; test:willpower|48
> “Has anybody ever read that sentence?” => They look at each other. Nobody has. It’s in a frame, in the dark, behind the big cupboard of the {clanA}, and everybody knows what it says. -> end ; keep:saidchest ; keep:paperhint ; clanbond:a+2
> “Nineteen years of peace are worth a cupboard.” => Haruka climbs down very slowly. “That’s what I say to myself in the evenings as well,” she says. -> end ; keep:saidchest ; keep:talkedinto
> Go and tell {A} and {B} => They’re polite. They thank you. The next day there’s a guard standing outside two bedrooms. -> end ; keep:saidchest ; keep:guarded ; clanbond:a+5 ; clanbond:b+5 ; happy-3
# spoke
It’s the loudest silence that you’ve ever stood in. Then {A} says: “The hospital?” {^A.he} says it three times, each time a bit differently. The third time it nearly sounds like something nice.
“Eleven days,” says {B}. “You weren’t there. We were.”
The wedding’s been put off for a year. That’s not a no, and it isn’t anything else either.
> Carry the two chests back => Each of them to its own house. They’re both lighter now. -> end ; keep:saidchest ; keep:spokeup ; clanbond:a+3 ; clanbond:b+3 ; happy+4
# swallowed
The four of them are standing in front of each other. Haruka opens her mouth. “We’d like,” she says, “blue lanterns.”
“Blue’s lovely,” says {A}.
> Look at your feet => Sōsuke is looking at them too. They’re quite ordinary feet. -> end ; keep:saidchest ; keep:talkedinto`},

{id:'feast',if:'saidchest',w:{A:'clan_a',B:'clan_b'},t:'The Seating Plan',p:'A yard with a hundred and forty cushions',b:`
# yard @B
A hundred and forty cushions, two sorts of rice wine, and down the middle a path that nobody crosses. On the left are the {clanA}, and on the right are the {clanB}.
[fled:At the front there’s a cushion that nobody’s sitting on. Haruka’s sitting next to it, very straight, and is the only one in the yard who isn’t surprised|spokeup:It’s a year later. At the front Haruka’s sitting in a hospital coat, because she’s come straight from there, and Sōsuke’s asleep|guarded:At the front Haruka and Sōsuke are sitting next to each other like two candles. There’s a guard behind each of them|At the front Haruka and Sōsuke are sitting next to each other. They’re both smiling the way people smile when somebody’s standing on their foot].
?fled| “Where is he?” asks {B}, and you can see all eleven days in {B.his} face.
?!fled| “Well,” says {B}, “shall we?”
On the left somebody’s put a hand inside their sleeve. On the right somebody’s seen it.
At the side there are two people who aren’t listening at all. Tome of the {clanA}, sixty-one, and Gosuke of the {clanB}, sixty-six, have been quarrelling about the seating plan for three months. They’re still at it.
> Fetch the frame from behind the cupboard -> sentence
> Watch the two with the seating plan -> plan
> ?!fled| Let it take its course => Nobody asks whether anybody minds. They forgot that bit last time as well. -> vows
> ?fled| “He’s gone. He was in the chest.” => A hundred and forty people turn round to look at a chest. -> row
# sentence
It’s behind the big cupboard, and there’s nineteen years’ worth of dust on it. You blow. You read it out.
“As long as one of ours and one of yours sit at one table every evening and neither of them gets up before the other’s finished, nobody in this street shall draw a knife.”
It doesn’t say anything about a wedding. It doesn’t even say who.
“They were two years old,” says {A} slowly. “It was the only way to get them to eat.”
> “One of each, every evening. It’ll do if they take turns.” => There’s a list by nightfall. There are arguments about it, because it turns out that some people would like to be on it twice. -> end ; clanpact:a+b ; clanbond:a+6 ; clanbond:b+6 ; happy+6 ; clanowes:a|one sentence behind a cupboard ; villagemark:AA and BB have got a table in the street. Every evening one of each sits down at it, and neither gets up before the other’s finished. ; affairends:table ; log:You read out the sentence that had kept the peace between two clans. It was about supper.
> “Ask those two at the side. They’ve been sitting there for three months anyway.” -> plan
# plan @A
“Your aunt snores,” Gosuke’s saying. “She sits by the gate.” “I’m the aunt,” says Tome. “I know,” says Gosuke.
She crosses something out in his plan. He fills up her cup without looking, and it’s exactly the right amount. Nobody’s noticed. Haruka has, and she’s put a hand over her mouth.
> “Has anybody ever said which two it has to be?” => It gets so quiet that you can hear the lanterns. Tome’s turned red right up to her white hair. “I’ve got a cat,” she says sternly. “I know,” says Gosuke. “Its name’s Mochi.” -> old
> Say nothing. It isn’t your secret => A lantern goes out, and somebody lights it again. When you look round, {B}’s standing up. -> row
# old
They’re married the same evening, since everything’s been paid for. Gosuke’s sash is too short, and Tome’s laughing so much that she has to start her sentence three times.
[fled:In the spring there’s a card from the coast. There’s a fish drawn on it. It’s a bad fish|Haruka carries Sōsuke’s chest to the gate, with him at the other end. They shake hands like two people who’ve won a war].
> Sit down on the free cushion => You’ve got a {clanA} on your left and a {clanB} on your right, and somebody hands a bowl across you without asking who it’s for. -> end ; clanpact:a+b ; clanowes:b|the seating plan ; clanbond:a+6 ; happy+8 ; villagemark:Tome of AA and Gosuke of BB got married, both of them over sixty. They’re still arguing about who sits where. ; affairends:swapped ; log:There was a wedding between the {clanA} and the {clanB}. It was only a different one.
# vows
They say their sentences. They say them well. They’ve had nineteen years to practise. On both sides people breathe out.
Later you find the two of them in the kitchen, sharing what’s left of the cake. “I’ve got night shift on Tuesdays,” says Haruka. “I’ve got a ticket,” says Sōsuke. “It’s good for two years.” Then they both look at you.
> “It’s a big house. It could do with a second door.” => He puts it in himself. He’s quite good at it. -> end ; clanbond:a+5 ; clanbond:b+5 ; villagemark:AA and BB are one family now. The house has got two front doors, and on feast days both of them are open. ; affairends:married ; log:Haruka and Sōsuke got married, and were good friends ever after.
> “I didn’t hear that.” => “You’re very good at that,” says Haruka. She doesn’t say it in an unfriendly way. It stays with you all the same. -> end ; clanbond:a+6 ; clanbond:b+6 ; happy-4 ; villagemark:AA and BB are one family now. Two people eat supper together every evening and are very polite. ; affairends:married ; log:Haruka and Sōsuke got married. You’d known what you knew.
# row
Then it’s all on its feet. The path down the middle’s gone. Somebody’s standing on the rice. You see three knives, and it’s been nineteen years.
> Stand in the middle of it -> middle / cutarm ; test:willpower|50
> Put out the lanterns => A hundred and forty people in the dark don’t know any more who belongs to whom. It’s quiet for a moment. “That’s my foot,” says Tome. “I know,” says Gosuke. Somebody starts to laugh, and it can’t be stopped. -> end ; clanbond:a+3 ; clanbond:b+3 ; villagemark:AA and BB aren’t family after all. But they’ve laughed in the same dark yard, and nobody’s found out who started it. ; affairends:dark ; log:You put out the lanterns at a wedding, and so there was no fight.
# middle
You haven’t got a speech. You’ve just got two arms, and you hold them out. It looks a bit as if you wanted to dance.
“We were eleven days at it then,” says {B} at last, and looks at {B.his} knife as if it belonged to somebody else. “I can’t even tell you what it was about.”
“A cart,” says {A}. “It was standing in the way.”
> Ask who’s going to eat all that rice => All of them, in the end. It takes until three in the morning. -> end ; clanbond:a+5 ; clanbond:b+5 ; rep+3 ; villagemark:The wedding of AA and BB didn’t take place. The feast did. ; affairends:feast ; log:You stood between the {clanA} and the {clanB} with your arms out.
# cutarm
It isn’t meant for you. That doesn’t make it any better. Then there’s blood on the good cushions, and it’s yours, and everybody stops, because that hadn’t been on the plan.
> “Is that enough now?” => It’s enough. They go home by two different gates. The cushions stay outside for three days, in the rain. -> end ; hp-14 ; clanbond:a-3 ; clanbond:b-3 ; villagemark:AA and BB have gone back to walking on different sides of the street. ; affairends:broken ; log:You were hurt at a wedding that didn’t take place.`}
]},

page:{title:'Page Eleven',icon:'📜',scenes:[
{id:'yard',if:'!saidyard',w:{A:'clan_a',B:'clan_b'},t:'The Eleventh Step',p:'The training ground, a lot of people',b:`
# throw @A
It’s only a step. Left foot behind the right, a turn, and then the other one’s lying on the ground and wondering. The {clanA} have been teaching it to their children for two hundred years, and to nobody else.
This morning it was done by Nao. Nao’s eleven and belongs to the {clanB}.
“That’s ours,” says {A}. “It’s on page eleven of our scroll. And since yesterday page eleven’s been missing.”
“She worked it out by herself,” says {B}. “She’s gifted.”
Nao’s standing between them, looking at her left foot as though it had told on her.
> Kneel down next to Nao -> nao
> “I’d like to see the scroll.” -> scroll
> “Show me the step.” => She shows you. You’re lying on your back before you’ve finished nodding. It’s very well done. It’s too well done: nobody works that out from looking. -> nao
# nao
“I didn’t steal it,” says Nao. She says it to the foot. “I can’t say. I promised.”
“Promised who?”
She presses her lips together. There’s a crumb on her collar. It’s from the sort of cake that only old people buy.
> “You don’t have to say. Who bakes that cake?” -> bench / nothing ; test:perception|40
> “All right. Then I’ll look for myself.” -> scroll
> “If you don’t say, you’re a thief.” => She doesn’t say. She’s crying, and she doesn’t say, and you find out that you’d rather have been thrown on your back again. -> end ; keep:saidyard ; clanbond:b-6 ; happy-3
# scroll
The scroll lives in a box, and the box lives in a box. Page eleven’s gone. But it hasn’t been torn out. It’s been cut, along a ruler, by somebody who loved the scroll. And on page ten there’s a ring from a teacup.
> Put your nose to the teacup ring => Barley, and a bit of medicine. -> bench
> “A thief with a ruler?” => {^A} looks at the edge for a long time. “We’ll see at the hearing,” {A.he} says. {^A.he} shuts both of the boxes. -> end ; keep:saidyard ; keep:ruler ; clanbond:a+2
# nothing
“From the shop,” says Nao. That’s probably even true.
> Let her go => She runs off. Left foot, right foot, a turn. She can’t help it. -> end ; keep:saidyard
# bench
Behind the garden of the {clanA} there’s a fence, and in the fence there’s a gap as wide as a child. On the other side there’s a bench. Heizō of the {clanA} is sitting on it. He’s eighty-three, he’s got two cups out, and he’s looking at the gap.
“You’re not Nao,” he says.
His eyes have gone. So she reads him the scroll, and he tells her what the letters leave out. He cut the page out so that she could hold it nearer to the lamp. “I’ve got nine grandchildren,” says Heizō. “They’re all very busy.”
Whoever gives away something from the scroll loses his name. It’s on a board in the hall of the {clanA}. It’s their oldest rule, and he wrote it out fair himself.
> Sit down. There’s a second cup => “Left foot first,” says Heizō. “They always want to start with the right one. That’s because nobody listens to the end.” -> end ; keep:saidyard ; keep:foundhim ; clansecret:a ; happy+3
> “You have to tell them.” => “I do,” says Heizō. “I’d only like to get as far as page fourteen first.” -> end ; keep:saidyard ; keep:foundhim ; clansecret:a
> Take the page back to {A}, without a word about where it was => {^A} holds it up to the light. “The ring’s from a teacup,” says {A} slowly. Then {A.he} puts the page away very quickly, as if {A.he} hadn’t seen anything. -> end ; keep:saidyard ; keep:foundhim ; keep:pageback ; clanbond:a+6`},

{id:'hearing',if:'saidyard',w:{A:'clan_a',B:'clan_b',C:'clan_c'},t:'Left Foot',p:'The hall of the {clanA}',b:`
# hall @C
It’s taken them a year to agree on who sits where. {^C} of the {clanC} is sitting in the middle, because {C.he}’s got nothing to do with it, and would like it to be known.
On the wall there’s the board with the names. In the first row sits Heizō, in his good jacket. Somebody’s buttoned it up wrong for him.
“Did she steal it, was it given to her, or did she find it out by herself?” asks {C}. “For the second one there’s a rule. For the first one there’s a worse one.”
?pageback| Page eleven’s back in the scroll. {^A} hasn’t told anybody since when.
?ruler| {^A} hasn’t said anything about the ruler. {^A.he}’s only looked at all the rulers in the house.
Nao’s twelve now. She’s looking at nobody.
[foundhim:You know the answer, and so you’ve got a stomach ache|You don’t know the answer. You’ve only got the feeling that somebody in this hall does].
> “Let her show it once more.” -> show
> ?foundhim| “She had the best teacher in this hall.” -> teacher
> ?foundhim| “She worked it out by herself. I was there.” -> lie / caughtlie ; test:intelligence|46
> “Burn the page. Then nobody’s got it.” => It’s a just suggestion. It’s only a pity that it’s such a stupid one. -> burn
# show @B
Nao stands in the middle of the hall. Left foot behind the right one. She’s nervous, and she starts with the wrong foot.
“Left, Nao,” says somebody in the first row. “You never listen to the end.”
Nobody says anything after that. Heizō turns his head from side to side. “Is it Thursday?” he asks. “Have I missed it?”
> “It’s Thursday. You’re just in time.” -> teacher
> Sit down next to him and button his jacket up properly => It’s five buttons. It takes as long as it takes. When you look up, {A}’s looking at you, and there’s something in {A.his} face that hadn’t been there before. -> teacher ; clanbond:a+6
# teacher @A
“He broke the rule,” says {A}. {^A.His} voice isn’t working quite right. “He wrote the rule.”
“Nine grandchildren,” says Heizō cheerfully to everybody. “All very busy.”
In the second row somebody of about thirty is looking hard at the floor. Then somebody next to them starts as well.
> “Then change the rule. Who still knows what it was for?” -> changed / kept ; test:intelligence|44
> “Leave the board alone. He’s forgotten it anyway. You won’t.” => {^A} goes to the board and stands in front of it for a long time. Then {A.he} wipes a bit of dust off one of the names, and sits down again. That’s all that’s ever said about it. -> end ; clanowes:a|one name on a board ; clanbond:b+4 ; villagemark:In the hall of AA one name’s a bit cleaner than the others. ; affairends:spared ; log:You spoke up for Heizō of the {clanA}, who’d given a page away.
> “A rule’s a rule.” => {^C} nods, because somebody has to. They take down the little board with his name on it. Heizō thinks that it’s a present, and says thank you. -> end ; clanbond:a-4 ; happy-6 ; villagemark:There’s a gap in the board of AA. Every Thursday a girl from BB climbs through the fence with a cake, and nobody’s seen anything. ; affairends:struck ; log:Heizō’s name was taken down. He said thank you for it.
# changed @A
“So that the others wouldn’t be able to do it,” says {A}. “When we still fought them.”
“When was that?” asks {C}. They have to count.
Heizō’s got to page fourteen by now. He’s explaining it to the whole of the first row, and Nao’s holding his sleeve, so that he doesn’t turn round too far.
> “Thursdays, then. On the bench. For anybody who listens to the end.” => By the third Thursday they need a second bench. Four of the nine are sitting on it. -> end ; clanpact:a+b ; clanowes:b|Nao’s Thursdays ; clanbond:a+8 ; happy+7 ; villagemark:Every Thursday an old man of AA teaches a step that starts with the left foot. Children of BB come as well. They’ve taken the fence down. ; affairends:taught ; log:Heizō of the {clanA} was allowed to teach again.
# kept @A
“What it’s for?” says {A}. “It’s for being kept.” You can see that {A.he} doesn’t like the answer either.
They leave him his name, and they mend the fence. Somebody means it well and does it thoroughly.
> Look at the fence for a while, on a Thursday => There’s a knothole in it at the height of a child. Somebody’s reading aloud on the other side. -> end ; clanbond:a+2 ; clanbond:b+2 ; villagemark:There’s a knothole in the fence of AA. On Thursdays somebody reads aloud through it. ; affairends:knothole ; log:They mended the fence between Nao and Heizō. They overlooked a knothole.
# lie @B
You say it, and you say it well. {^C} writes it down with relief. “Gifted,” {C.he} says.
Nao’s looking at you as if you’d taken something away from her. Heizō claps. He doesn’t know what for. He just likes it when somebody’s praised.
> Look away => From now on everybody expects her to work out the other steps by herself as well. She does. She gets them all from page twelve to fourteen right. -> end ; clanowes:b|a good lie ; clanbond:a+3 ; villagemark:BB have got a girl who works out other people’s secrets all by herself. AA have started hiding their cake. ; affairends:gifted ; log:You swore that Nao had found out the step by herself.
# caughtlie @C
“You were there,” says {C}. “On which day was it?”
You say a day. Nao says another one, at the same moment.
“I see,” says {C}, and crosses something out.
> “It was given to her. By somebody who didn’t mean any harm.” -> teacher ; clanbond:b-3
# burn @A
{^A} holds the page over the candle. It’s old paper, and it burns as if it had been waiting for it. Nao doesn’t make a sound.
“What was on it?” asks Heizō, and lifts his nose. “Something’s burning.”
“Nothing,” says {A}.
“Left foot first,” says Heizō.
> Go outside => There are eleven children in the yard, from five clans, and they’re all doing the step. They’ve been watching through the window. -> end ; clanbond:a-3 ; clanbond:b-3 ; villagemark:AA burned page eleven of their scroll. Since then every child in the village has known what was on it. ; affairends:burned ; log:They burned page eleven. It didn’t help.`}
]},

stones:{title:'Who Ran',icon:'🪦',scenes:[
{id:'word',if:'!saidword',w:{A:'clan_a',B:'clan_b'},t:'Three Letters',p:'Two graves, side by side',b:`
# stone @A
Two gravestones are standing next to each other at the top of the hill. Shirō of the {clanA} and Mitsuo of the {clanB}. It’s the same day on both of them, twenty years ago. They held a bridge, and neither of them came back from it.
Since last night there’s been a word scratched into one of them. RAN.
“We’ve always known it,” says {A}. “Mitsuo ran, and then Shirō was alone.”
“It’s Mitsuo’s stone that they’ve scratched,” says {B}. “It was Shirō who ran. My father said so until he died. He said it at every meal.”
They’ve each got somebody they loved lying there, and for twenty years they’ve been coming on different days.
> Look at the word => It’s been done with a nail, by somebody with a lot of anger and not much practice. The N’s the wrong way round. -> flowers
> “Who told you that?” => “Everybody knows it,” says {A}. “Everybody knows it,” says {B}. It’s the only thing they’ve agreed on for twenty years. -> flowers
# flowers @B
There are flowers lying on both of the stones. They’re fresh, and they’re the same ones.
“Those are ours,” says {A}, “from Tuesday.” {^B} says nothing, because {B.he}’d thought that they were theirs.
> Look at how they’ve been tied -> knot / noknot ; test:perception|40
> Go to the archive and ask for the report -> report
> Clean the stone => It takes you until the evening, with sand and a wet cloth. You can still feel the word with your finger afterwards. But only if you know it’s there. -> end ; keep:saidword ; keep:cleaned ; clanbond:b+6
# knot
It’s the same knot on both, and it’s a funny one. You’ve seen it before. It’s the knot that the {clanC} use to tie up their parcels.
> Keep it to yourself => It’s only a knot. You take it home with you all the same. -> end ; keep:saidword ; keep:knotseen ; log:There were flowers on two graves, tied with a knot of the {clanC}.
# noknot
It’s string. You’ve never been good with string.
> Go to the archive instead -> report
# report
The report’s one page long. “Bridge held until dawn. Shirō, Mitsuo: fallen.” Underneath there’s a third line, and somebody’s put ink over it. It must have been a whole bottle.
“That was there when I took over,” says the woman from the archive. “Squads have three people in them, don’t they?” she says. “I’ve always thought that was odd.”
> Hold it up against the light => You can’t read the name. But you can see how long it is, and that the last thing in the line is a sign that means: came back. -> end ; keep:saidword ; keep:thirdman ; log:There was a third person at the bridge, and somebody’s put ink over the name.
> Put it back => Some things are black for a reason, you tell yourself. You don’t quite believe it on the stairs. -> end ; keep:saidword`},

{id:'night',if:'saidword&!saidnight',w:{C:'clan_c'},t:'Two Bunches of Flowers',p:'The top of the hill, at night',b:`
# hill @C
[knotseen:You’ve followed a knot. That’s why you’re sitting behind a hedge in the middle of the night, feeling foolish.|thirdman:Somebody came back from that bridge. That’s why you’re sitting behind a hedge in the middle of the night, feeling foolish.|There’s been a note under your door. “You’ve been asking,” it says. “Come up after dark.”]
{^C} of the {clanC} comes up the hill without a lamp. {^C.he} doesn’t need one. {^C.he} puts a bunch of flowers on the one stone and a bunch on the other, and moves them about until they’re lying exactly the same.
“I was the youngest,” {C.he} says, without turning round. “I was the third.”
> Sit down in the grass -> bridge
> “So it was you who ran.” => {^C} nods at once. It’s the nod of somebody who’s been waiting twenty years to be asked. -> bridge
# bridge
“There were too many of them. Everybody could see that. Shirō looked at Mitsuo, and then they both looked at me. ‘Somebody’s got to take the message,’ Shirō said. Mitsuo said: ‘Run, you idiot.’”
“There wasn’t any message. I noticed halfway. I’d got a folded piece of paper in my hand, and it was the shopping list.”
“When I got home, the two families were already shouting at each other. I thought: tomorrow. I’ll say it tomorrow. And then it was a week, and then you can’t say that it’s been a week.”
> “What was on the list?” => {^C} doesn’t need to think about it. “Tofu,” {C.he} says. “Lamp oil. Something for Mitsuo’s mother.” {^C.he}’s still got it. {^C.he} shows you. It’s nearly come apart along the folds. -> ask ; clanbond:c+5
> “They’ve hated each other for twenty years because of you.” => “Yes,” says {C}. “I’ve kept count.” -> ask ; clanbond:c-3
# ask
Down in the village a dog’s barking. Soon it’ll be the day again. Both of the families will come up here, one from the left and one from the right, like every year.
> “Tell them. I’ll stand next to you.” -> willtell / cannot ; test:willpower|48
> ?friendof.c| “They told you to run. So go on, run. Up the hill, this time.” => {^C} laughs, and it goes wrong in the middle. “You sound like Mitsuo,” {C.he} says. That settles it. -> willtell
> “I’ll keep it to myself.” => “You don’t have to,” says {C}. And then, after a while: “Thank you.” {^C.he} looks smaller than before. You wonder whether you’ve given {C.him} something or taken it away. -> end ; keep:saidnight ; keep:silent ; clansecret:c ; clanowes:c|your silence
> “If you don’t say it, I shall.” => “Then do,” says {C}, and it sounds nearly hopeful. -> end ; keep:saidnight ; keep:threatened ; clansecret:c ; clanbond:c-4
# willtell
“What does one wear for something like that?” asks {C}.
> “Something you can stand in for a long time.” => {^C} ties the flowers again, although there’s nothing wrong with them. -> end ; keep:saidnight ; keep:willspeak ; clansecret:c ; clanbond:c+6
# cannot
{^C} opens {C.his} mouth, and you can see that it isn’t going to work. It’s too big. It’s been in there for too long, and it’s grown.
> Walk down the hill with {C.him} => You talk about tofu. -> end ; keep:saidnight ; keep:triedtalk ; clansecret:c ; clanbond:c+3`},

{id:'day',if:'saidnight',w:{A:'clan_a',B:'clan_b',C:'clan_c'},t:'What He Said',p:'The top of the hill, on the day',b:`
# crowd @B
The {clanA} are coming up from the left. The {clanB} are coming up from the right. Between the two stones there’s a strip of grass that nobody’s walked on for twenty years. It’s the greenest on the whole hill.
Mitsuo’s mother’s there. She’s eighty-six, and they’ve carried her up on a chair.
?cleaned| The word’s gone from the stone. You have to know where it was.
?silent| You haven’t told anybody. It’s heavier than you’d have thought, and you’ve only been carrying it since the last time.
?threatened| {^C} looks across at you the way people look at the sky before a storm.
?triedtalk| You’ve talked about tofu four times since then. {^C.he}’s got a bit further every time.
{^C} of the {clanC} is standing at the back, [willspeak:in {C.his} best jacket, and is as white as a sheet|by the hedge, where {C.he} always stands. Nobody’s ever wondered why].
> ?willspeak| Nod to {C.him} -> speaks
> ?!willspeak| Look at {C.him} until {C.he} looks back -> speaks / looksdown ; test:willpower|50
> ?!willspeak| “There were three of them.” => Everybody turns round. You’ve got twenty years in your mouth, and they aren’t even yours. -> told
> “Nobody ran.” -> nobody
> Put your own flowers down and go => Halfway down the hill you hear the shouting start. It sounds as if they knew it by heart. -> end ; clanbond:a-2 ; clanbond:b-2 ; happy-4 ; villagemark:AA and BB go up the hill on the same day every year, and come down on different sides. Somebody puts flowers on both of the graves. ; affairends:silence ; log:You knew who’d been on the bridge, and you didn’t say so.
# speaks @C
{^C} walks forward, onto the strip of grass. There’s nowhere else to stand.
“I was the third,” {C.he} says. Then {C.he} tells it. {^C.he} doesn’t leave anything out. Not the paper, not the week.
When {C.he}’s finished, nobody says a word. {^A} has lifted a hand, and doesn’t know what for. The wind’s the only thing that’s moving.
“What did he say?” asks Mitsuo’s mother from her chair. “At the end. My boy.”
“Run, you idiot,” says {C}.
The old woman starts to shake, and everybody reaches for her, and then they see that she’s laughing. “That’s him,” she says. “That’s him. That’s what he always said to the cat.”
> Hold the chair => She’s as light as a bird. {^A}’s on the other side, holding it too. {^B}’s in front. Nobody’s noticed who belongs to whom. -> list
# list @C
{^C} has taken the piece of paper out of {C.his} pocket. “That’s yours,” {C.he} says to Mitsuo’s mother. “There’s something on it for you. He never said what.”
She holds it a long way away from her eyes. “Needles,” she says. “I’d asked him for needles.”
The next morning there are forty packets of them lying outside her door. The whole village must be out of needles.
> Go home with them => Down the middle, over the green strip. By the autumn there’s a path there. -> end ; clanpact:a+b ; clanowes:c|the day on the hill ; clanbond:a+8 ; clanbond:b+8 ; happy+8 ; villagemark:Between two graves of AA and BB there’s a path now. Somebody of CC sits up there on Sundays, and isn’t alone. ; affairends:spoken ; log:{^C} of the {clanC} told them who’d been on the bridge.
# looksdown @C
{^C} looks back. Then {C.he} looks at {C.his} shoes. The moment’s there, and then it’s gone past, like a cart.
> “Nobody ran.” -> nobody
> “There were three of them.” -> told
# told @A
You tell it. You do it as well as you can. But it isn’t your story, and everybody can hear that. By the end they’re all looking at {C}, and {C}’s looking at the grass.
“Twenty years,” says {A}. “Every month I saw you in the street. You always asked how we were.”
“I wanted to know,” says {C}.
> Stay standing next to {C.him} => It takes a long time until the first person goes home. It’s {B}. {^B.he} stops in front of {C}, and straightens {C.his} collar, rather hard, and goes on. -> end ; clanpact:a+b ; clansore:c|what you said on the hill ; clanbond:a+5 ; clanbond:b+5 ; villagemark:AA and BB greet each other again. CC have sent somebody to live with an aunt in the country. ; affairends:told ; log:You told them who’d been on the bridge, because {C} couldn’t.
> Go as well => You’ve done the right thing. You tell yourself so all the way down. -> end ; clanpact:a+b ; clansore:c|what you said on the hill ; clanbond:a+4 ; clanbond:b+4 ; happy-5 ; villagemark:AA and BB greet each other again. Nobody puts flowers on both of the graves any more. ; affairends:told ; log:You told them who’d been on the bridge, and then you left.
# nobody @B
“They both stayed,” you say. “Both of them, until the morning. I know it from somebody who was there.”
“From who?” asks {A}.
“From somebody who was there,” you say. By the hedge somebody’s holding on to a branch.
It’s quiet for a long time. Then {B} looks at the stone, at the place where you can still feel the word. “So we could have come on the same day,” {B.he} says. “All those years.”
> “You’re here on the same day now.” => They stay a bit longer than they usually do. It’s not much. It’s about as long as a cup of tea. -> end ; clanbond:a+7 ; clanbond:b+7 ; clanowes:c|the name you didn’t say ; happy+4 ; villagemark:On both stones of AA and BB it says the same thing now: stayed. Somebody paid the mason, and didn’t give a name. ; affairends:stayed ; log:You told them that nobody had run, and you didn’t tell them how you knew.`}
]},

police:{title:'The Lamp Across the Street',icon:'🏮',scenes:[
{id:'lamp',if:'!saidlamp',w:{A:'clan_a',B:'clan_b'},t:'Two Notebooks',p:'In front of the new police post',b:`
# post @B
The {clanA} are the police. They’ve put up a new post, two chairs and a lamp, and it’s standing exactly opposite the gate of the {clanB}. The lamp burns all night.
“It shines right into my bed,” says {B}. “Who do they think we are?”
Last night somebody threw a stone through the window. It wasn’t a big one. The lamp’s still burning.
“We sit where we’re told to sit,” says {A}, and sweeps up the glass. “Do you think that we asked for this spot?”
> Look at the stone -> stone
> “What do you do in there all night?” -> book
> “Who told you to sit here?” => “There was a paper,” says {A}. “There’s always a paper.” It’s got a stamp on it, and no name. -> book ; keep:lampstamp
# stone
It’s from the garden of the {clanB}. There’s even a bit of moss on it that only grows there. {^A} has seen it too. {^A.he}’s put the stone on the windowsill and has written nothing down.
“If I write it down, somebody has to go over there,” {A.he} says. “With handcuffs. Then it’s something else.”
> “That’s decent of you.” => “It’s less work,” says {A}. -> book ; clanbond:a+4
> Take the stone and put it back in the garden => Grandmother Shizu of the {clanB} is standing behind the gate in her nightdress. “There’s a gap there,” she says sternly, and points. You put it in the gap. -> book ; clanbond:b+4
# book @A
On the table there’s a notebook. In it is everything that the {clanB} have done since spring.
“19:40, grandmother puts cat out. 19:45, grandmother lets cat in. 19:50, cat out.” It goes on like that for eighty pages. The guard at night is called Benjirō. He’s twenty-four, he’s got beautiful handwriting, and nobody’s said a word to him at that window since he started.
Across the street Grandmother Shizu has got a notebook too. “19:41, he waves to the cat,” it says. “20:10, he’s eating rice without anything again.”
> Swap the two notebooks => You do it at noon, when both of them are asleep. In the evening it’s very quiet in the street for a long time. Then you hear somebody laughing, on both sides. At 20:10 there’s a bowl with something in it standing under the window. -> end ; keep:saidlamp ; keep:swapped ; clanbond:a+4 ; clanbond:b+4 ; happy+3
> “Turn the lamp round.” -> turned / notturned ; test:willpower|46
> “Somebody threw a stone. Write it down.” => {^A} writes it down. {^A.he} presses so hard that you can read it on the next three pages as well. -> end ; keep:saidlamp ; keep:reported ; clanbond:b-8 ; clansore:b|the line about the stone
> It’s only a lamp => It’s only a lamp. You see it from your own window, if you lean out far enough. -> end ; keep:saidlamp
# turned
{^A} looks at the lamp, and at the gate. Then {A.he} turns it round, so that it’s shining on the post, and on {A.him}. “Then they can see what we do,” {A.he} says. “Nothing, mostly.”
> Hold the ladder => From across the street you hear a shutter open. -> end ; keep:saidlamp ; keep:lampround ; clanbond:b+6 ; clanbond:a+2
# notturned
“I can’t,” says {A}. “They’d ask why it’s dark there.” “Who’d ask?” you say. {^A} doesn’t answer, and looks up at the roofs for a moment. Only for a moment.
> Look up as well => There’s nothing there. Nothing’s what you’d see. -> end ; keep:saidlamp ; keep:roofs`},

{id:'third',if:'saidlamp',w:{A:'clan_a',B:'clan_b'},t:'The Third Notebook',p:'The attic above the bakery',b:`
# attic @B
The baker’s had his roof mended, and there was a notebook lying under the tiles. He’s brought it to you, because you talk to everybody. It’s bound in grey. There’s no name on it.
“19:40, grandmother puts cat out. 19:41, police guard waves to cat.”
Somebody’s been sitting up here for a year, watching both of them.
{^A} and {B} are standing next to each other under the sloping ceiling. They’ve never stood so close together. {^B} turns a page, and then {B.he} turns it back again.
[swapped:“20:10, bowl,” {B} reads. “They’ve underlined the bowl.”|reported:“Stone reported,” {B} reads. “Progress,” it says next to it. {^B.he} reads it out again, very slowly|lampround:“Lamp turned round,” {B} reads. “Cause unclear. Dangerous.”|“No contact,” {B} reads. “No contact. No contact.” Next to it somebody’s ticked it off every day]
> Turn to the last page -> last
> “So that’s why the post is standing there.” => “So that we’d be angry with you,” says {B}. “So that you would be,” says {A}. They look at each other like two people who’ve been pushed into the same pond. -> last
# last
On the last page there’s only one entry. It’s about you.
“Talks to both sides. Friendly. Keep an eye on.”
“So that’s how it feels,” says {A} quietly. {^A.he} has closed {A.his} own notebook. {^A.he}’d had it in {A.his} hand all the time.
> “Put all three on the table of the council.” -> council / nobody ; test:intelligence|48
> “Burn it. And then have supper together, by the window, with the lamp on.” => “So that they’ve got something to write,” says {B}, and for the first time {B.he} smiles. -> supper
> Put it back under the tiles => You’ve only changed one line. Now it says: “Talks to everybody. Snores.” It’s safer that way, you say to yourself. Nobody contradicts you, and that’s the worst thing about it. -> end ; clanbond:a-3 ; clanbond:b-3 ; happy-4 ; villagemark:The lamp across the street from BB is still burning. AA have stopped asking who told them to light it. ; affairends:tiles ; log:You found a third notebook and put it back.
> “You could write one about them.” -> fourth
# supper
They’ve carried the table out into the street, exactly between the gate and the post. Benjirō’s eating something with something on it. Grandmother Shizu’s telling him that he’s holding his chopsticks like a prisoner.
At nine {A} lifts {A.his} cup towards the roofs. Everybody does. It’s a clear night. Somewhere up there a tile clicks.
[reported:{^A} has torn a page out of the book on the way here. It was the one with the stone|The cat goes out, and comes in, and goes out].
> Lift your cup as well => “21:04,” says Grandmother Shizu. “We’re all waving.” -> end ; clanpact:a+b ; clanowes:a|supper in the street ; clanowes:b|supper in the street ; clanbond:a+6 ; clanbond:b+6 ; happy+7 ; villagemark:Once a month there’s a table standing between the police post and the gate of BB. Everybody lifts their cup to the roofs. ; affairends:supper ; log:The {clanA} and the {clanB} had supper in the street, and waved.
# council
Three notebooks are lying on the long table. Nobody at the long table knows whose the grey one is. They don’t know it very quickly, and all at the same moment.
“Then it’ll do no harm if the post goes away,” you say. “If nobody wanted it.”
It’s gone by Friday. The papers say that it was the damp.
> Fetch Benjirō’s chair => He’s carried it over the street himself. On Thursdays he’s off duty. He’s teaching the cat to wave, and it isn’t getting anywhere. -> end ; clanowes:a|three notebooks ; clanbond:a+6 ; clanbond:b+8 ; rep+4 ; villagemark:The police post of AA opposite the gate of BB is gone. There’s a cat that waits there every evening at 19:41. ; affairends:gone ; log:You put three notebooks on the council’s table.
# nobody
“What grey notebook?” somebody asks. You look at the table. There are two notebooks lying on it.
Nobody’s stood up, nobody’s coughed. Afterwards you can’t even say who was sitting nearest.
> “There were three.” => “Of course,” says somebody kindly. {^A} and {B} walk home with you. They don’t let you walk on the outside. -> end ; clanpact:a+b ; clanbond:a+5 ; clanbond:b+5 ; trauma+1 ; villagemark:AA and BB greet each other, every day, loudly, so that it can be heard on the roofs. ; affairends:vanished ; log:There was a third notebook. Then there wasn’t.
# fourth
It takes the two clans a month. Then they’ve got a notebook of their own. It’s bound in yellow, and they’ve put it up there under the tiles.
“23:15, somebody’s lying on the roof. 23:40, he’s got a cough. 02:00, he’s very young.”
Underneath, in Grandmother Shizu’s writing, it says: “There’s ginger by the chimney.”
> Climb up in the morning => The ginger’s gone. In the yellow notebook there’s a word that hadn’t been there. It’s in very small letters, and it’s “thanks”. -> end ; clanpact:a+b ; clanowes:b|the yellow notebook ; clanbond:a+6 ; clanbond:b+6 ; happy+5 ; villagemark:There’s ginger lying by the chimney of the bakery. AA and BB take turns, and say that they’ve got no idea why. ; affairends:ginger ; log:The {clanA} and the {clanB} wrote a notebook about whoever was writing one about them.`}
]},

basket:{title:'Three Seconds',icon:'🧺',scenes:[
{id:'street',if:'!saidstreet',w:{A:'clan_a',B:'clan_b'},t:'Nothing, a Draught',p:'The market, at noon',b:`
# stall @B
It takes three seconds. Botan’s five, he belongs to the {clanB}, and somebody’s just dropped a stack of pans behind him. He jumps, and {showA}.
Then it’s over. Botan starts to cry because of the pans.
Everybody in the market saw it, and everybody in the market knows who can do that. The {clanA} can. Nobody else can.
“That was a draught,” says {B}.
“That was one of ours,” says {A}.
> Pick up the pans -> sayo
> “How can that be?” => Forty people suddenly find the radishes very interesting. -> sayo
> “Could he do it again?” => {^A} claps {A.his} hands right behind his ear. Nothing happens, except that Botan’s crying louder. “Don’t,” you say, and feel ashamed, because it was your question. -> sayo ; keep:clapped
# sayo
His mother’s got him on her hip already. Sayo’s twenty-four. The boy’s father was a {clanB} and fell two winters ago. She looks at {A}, and at {B}, and last of all at you.
“I don’t know why,” she says. “I swear it. I’ve never so much as had tea with one of them.”
“A gift like that needs somebody who knows it,” says {A}. “He’ll have to come and live with us. It’s the rule.”
“He’s got my brother’s ears,” says {B}. “He isn’t going anywhere.”
> “Nobody’s going anywhere today.” -> today / pulled ; test:willpower|44
> “Ask Botan.” -> ask
> “{^A}’s right. It’s dangerous without a teacher.” => Sayo takes a step back. You hadn’t thought that one step could be so long. -> end ; keep:saidstreet ; keep:forteacher ; clanbond:a+5 ; clanbond:b-4
# ask
Botan thinks about it. He does it with his whole face. “I’d like to be a postman,” he says.
> “That’s settled, then.” => For a while nobody knows how to go on arguing after that. It lasts until the evening. -> end ; keep:saidstreet ; keep:postman ; clanbond:b+3 ; happy+3
# today
They leave. {^A} goes last, and turns round twice. It isn’t the boy that {A.he}’s looking at. It’s his mother.
> Remember that -> end ; keep:saidstreet ; keep:sawlook ; clanbond:b+4
# pulled
They’ve each got hold of a sleeve. It isn’t even hard, they’re both being careful. It’s only that Botan’s standing in between, and {showA}, for a whole minute this time, because he’s so frightened.
> Take his hands out of both of the sleeves => He’s holding on to your trousers and doesn’t let go until it’s dark. They’ve learnt something: it comes when he’s frightened. You don’t like it that they’ve learnt that. -> end ; keep:saidstreet ; keep:frightened ; clanbond:a-2 ; clanbond:b-2`},

{id:'night',if:'saidstreet',w:{A:'clan_a',B:'clan_b'},t:'Forty-One',p:'The kitchen of Sayo of the {clanB}',b:`
# kitchen @B
For a year they’ve been coming on alternate days. The {clanA} bring books. The {clanB} bring cake, and stay in the doorway for as long as the {clanA} are there.
[postman:Botan’s six, and has got a bag. He’s delivering letters that he’s written himself. They all say BOTAN|Botan’s six. He doesn’t play in the market any more. He says that the pans are looking at him].
?frightened| Somebody’s been slamming doors on purpose. Nobody admits it.
Tonight the chest is standing open, because Sayo’s looking for a warm blanket for him. She pulls one out from right at the bottom. It’s small, and blue, and has got a border of little waves.
{^A} drops a cup.
> Pick up the pieces -> blanket
> “You know that blanket.” -> blanket
# blanket @A
“Where did you get that?” asks {A}.
“I was lying in it,” says Sayo. “In the year of the great water. I came floating down in a basket, and got caught on the gate of the {clanB}. They kept me. I’ve always known that.” She looks at {B}. “Only not that they’d never told anybody.”
“We did ask,” says {B}. “We asked a bit quietly.”
{^A} has sat down on the floor, among the pieces.
“There were forty-one of us in the boat,” {A.he} says. “I was the eldest of the children. I was supposed to be holding the basket. On the other side they counted us, and there were forty. My mother asked where it was. I said I didn’t know. I did know. I’d let go of it, because I was cold.”
> Sit down on the floor as well => It’s a while before anybody says anything. Botan gets up, goes round the table in his nightshirt, and gives {A} a letter. It says BOTAN. -> whose ; clansecret:a
> “You were a child.” => “So was she,” says {A}. -> whose ; clansecret:a
# whose
So it’s not the boy. It’s Sayo who’s been living on the wrong side of the street all her life, or on the right one.
{^B} has gone quite white. “We’ve set a place for her for twenty-five years,” {B.he} says. “That counts.”
Sayo folds the blanket. She folds it very small. They’re all waiting for somebody to say a sentence, and they’re all looking at you.
> “She’s got two. That’s one more than most people.” -> two
> “That’s for Sayo to say.” -> hers
> “A rule’s a rule. She’s a {clanA}, and so’s he.” -> rule
> ?friendof.a| “You let go of it once. You can come and hold it now.” => {^A} gives a sort of laugh. Then {A.he} holds out both of {A.his} hands, as if somebody were going to put something in them. Sayo does. It’s the blanket. -> two ; clanbond:a+6
# two
“And where does he sleep?” asks {B}.
“Here,” says Sayo. “And on rest days there.” She’s already got the voice of somebody who’s going to be head of something one day.
They find the basket as well. It’s been hanging in the shed of the {clanB} all this time, with onions in it. It’s the {clanB} who put it in the doorway, and the {clanA} who put a cushion in it. The cat takes it.
> Teach Botan what a postman does when he gets a fright => He breathes out, and counts to three, and then it’s over, and nothing’s happened. “Three seconds,” he says, very pleased. “That’s nothing.” -> end ; clanpact:a+b ; clanowes:a|the basket ; clanbond:a+6 ; clanbond:b+6 ; happy+8 ; villagemark:There’s a basket standing in a doorway of BB, with a cushion from AA. A small postman carries letters to and fro between them. ; affairends:both ; log:Sayo of the {clanB} came floating down in a basket, and the {clanA} had been one short ever since.
# hers
Sayo’s looking at the blanket for a long time.
“I’m a {clanB},” she says. “I learnt to walk in this kitchen.” {^B} has to turn to the wall for a moment. “But somebody’s got to show him how it’s done,” she says to {A}. “So you’ll come on Tuesdays. Not because of the rule. Because you’re the one who knows who was sitting in that boat, and I want to hear all forty.”
> “Forty-one.” => “Forty-one,” says {A}. {^A.he} starts with the ones at the front. It takes until morning, and nobody goes home. -> end ; clanowes:b|one sentence in a kitchen ; clanowes:a|one sentence in a kitchen ; clanbond:a+5 ; clanbond:b+7 ; happy+6 ; villagemark:Every Tuesday somebody from AA sits in a kitchen of BB and tells who was sitting in the boat. ; affairends:tuesdays ; log:Sayo decided for herself which clan she belongs to, and had the other one come on Tuesdays.
# rule @B
It’s true, and it’s in the book, and somebody’s read it out. They pack a small bag for him. There’s a room in the house of the {clanA}, with books.
In the third night he’s standing outside the gate of the {clanB} in his nightshirt, and in the fourth as well. He’s got the blanket with him.
> “Leave the gate open.” => They leave it open. In the morning {A} comes and sits down on the step, and waits until he’s finished breakfast. After a month there’s a cushion on the step. -> end ; clanbond:a-2 ; clanbond:b-4 ; villagemark:The gate of BB isn’t locked at night. Somebody from AA sits on the step in the mornings, and waits until a boy’s finished his breakfast. ; affairends:gate ; log:Botan had to go to the {clanA}. He came back every night.
> Take him back by the hand => He doesn’t cry. He asks how many nights there are. -> end ; clansore:b|a boy in his nightshirt ; clanbond:a+6 ; happy-8 ; villagemark:AA have got one more, and BB have got one less. They’ve both counted. ; affairends:taken ; log:You took Botan back to the {clanA}, in the fourth night.`}
]}
}});
