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
]}
}});
