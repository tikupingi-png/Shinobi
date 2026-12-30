/* Evenings in the clan hall (kind `house`, house.js).
   table: the four cushions, and what they fight about in one life. later: what an heir finds. The first scene whose `if` holds is the next one.
   E speaks for the elders, M for the main family, B for the branch, Y for the young ones. R would go, O would stay. */
ENGINE.pack('Your clan decides',{house:{
table:{title:'The clan hall',icon:'🏯',scenes:[
{id:'night',if:'clanwar',hot:true,w:{R:'seat_rebel',O:'seat_stays'},t:'The Courtyard',p:'Your clan’s own ground, after midnight',b:`
# yard
There’s a bucket chain, because the archive’s burning. Half of the people in it have got swords on. They pass the buckets on to each other, and then they remember, and step apart.
{^R} is standing on one side of the well, and {O} on the other. They learned to swim together. You can see that both of them are looking for a reason not to be first.
> Stand on the edge of the well, between them -> hush / rush ; test:willpower|52
> Go to {R.him}, and draw => “You, then,” {R.he} says. {^R.he} sounds almost glad that it isn’t {O}. -> beaten / thrown ; fight:R||A
> Go to {O.him}, and draw => “I taught you where to put your feet,” {O.he} says. “Look at where they are now.” -> turned / thrown ; fight:O||A
> First the fire => You take a bucket out of the hands of a man who’d been about to hit somebody with it. -> fire
# fire
Fire doesn’t care who’s the main family. In an hour the roof’s gone and most of the scrolls are lying in the grass, wet, and everybody’s black in the face. You can’t tell any more who belongs to whom.
“So,” says {R}. {^R.he} coughs. “Where were we?”
> “In the bucket chain. Get back in it.” => Somebody laughs, much too loudly, and then a lot of them do. -> table
> “At the end,” you say. “Take your half, and go.” -> gate
# hush
You don’t shout. You read out names. Everybody who’s standing in this yard, one after the other, and whose child they are, and who carried whom home from which mission. It takes a long time.
By the fortieth name nobody’s holding a sword any more, only their own elbows.
> Go on to the very last name -> table
> “And now decide whether you want to be on one stone or on two.” -> table ; rep+3
# rush
You’re in the middle of a sentence when somebody at the back throws the first stone. It isn’t even a good one. After that nobody hears you.
You wake up with your head in somebody’s lap. There’s one dead man under the plum tree, with a blanket over him, and nobody’s fighting now.
> Ask who it is => It’s {R}. They tell you which of the two sides it was, and nobody can say whether it was meant. -> after ; falls:rebel ; hp-15 ; trauma+4
# beaten
{^R} is on {R.his} knees at the well, and your blade’s at {R.his} throat. It’s so quiet that you can hear the fire.
“Do it,” {R.he} says. “Then at least one of us was right.”
> Put the sword away. Hold out your hand => {^R.he} looks at it for a long while. {^R.his} own is shaking when {R.he} takes it. -> table ; voice:rebel+12
> Do it => It’s done in a second. Behind you a child’s voice asks what that was. -> after ; falls:rebel ; rep-8 ; trauma+8 ; wrong:rebel-you|the night at the well
> “Go. With everybody who wants to. Before it gets light.” -> gate
# turned
{^O} has lost {O.his} sword in the well. You can hear it hit the bottom.
“Well,” {O.he} says to {R}, over your shoulder. “It seems you’ve got somebody.” {^O.he} sits down on the edge, all at once, like an old person.
> “Both of you’ve got me. That’s why you’re going to talk now.” -> table ; voice:stays-6
> “Then you’ll give them what they asked for.” => {^O.he} nods. {^O.he} won’t forgive you for it. {^O.he}’ll keep to it all the same. -> after ; truce ; scrolls:open ; hand ; voice:rebel+15 ; wrong:stays-you|the sword in the well
# thrown
You’re lying on your back, and the sky’s full of sparks. It’s a pretty picture, really. A sandal’s standing on your wrist.
“Stay down,” says a voice. “Please.”
> Stay down => It goes on without you until the morning. At the end there are carts at the gate, and nobody says goodbye. -> gone ; hp-20
> Get up => It’s a stupid thing to do. You stand there swaying, with no weapon, and simply don’t get out of the way. In the end somebody begins to cry, and it isn’t you. -> table ; hp-30 ; stat:willpower+2
# table
At dawn there’s a table in the middle of the burnt yard. Nobody knows who carried it out. {^R} is sitting at one end and {O} at the other, with bandages and no tea.
“One thing each,” says {R}. “And afterwards nobody ever says the word ‘branch’ as if it was a smell.”
> A second hand for the branch, and open scrolls => {^O} signs it with the wrong hand, because the right one’s broken. It still counts. -> after ; truce ; hand ; scrolls:open ; voice:all+4 ; standing+8 ; log:You ended a war in your own clan’s courtyard.
> Everything as it was, but the dead go on one stone => It’s little. But it’s the first thing that both of them say yes to. -> after ; truce ; voice:all+2 ; standing+4 ; log:You ended a war in your own clan’s courtyard.
> “I’ve got nothing for you. Go in peace.” -> gate
# gate
They leave when it gets light. Eleven carts, two goats, a grandmother on a chair who’s facing backwards so that she can look at the house.
{^R} stops in front of you.
> “The gate stays open.” => “Then oil it,” says {R}. “It squeaks.” That’s all. -> gone ; voice:rebel+10
> Say nothing => {^R.he} waits a moment longer than {R.he} has to. -> gone
# gone
They build on the other side of the river. In the evening you can see their windows, and they can see yours.
> Count the windows => Nineteen. Then you go and shut the gate. No, you leave it. You don’t know. -> end ; divide ; standing-4 ; keep:saidcrack ; log:Your clan split in two.
# after
In the morning everybody sweeps. It’s the only thing that anybody can think of.
> Take a broom => You find a button, a tooth and the clan’s seal, which has a crack in it now. -> end ; truce ; keep:saidcrack`},

{id:'crack',if:'saidfield&bitter&!parted.0&!saidcrack',hot:true,w:{R:'seat_rebel',O:'seat_stays',E:'seat_el'},t:'Empty Cushions',p:'The clan hall, in the morning',b:`
# hall @O
Half of the cushions are empty. On each of them lies a headband with your clan’s crest on it, neatly folded. {^R} did that. {^R.he}’s always been tidy.
“They’re in the barn,” says {O}. “Packing. Or sharpening. From here it sounds the same.”
> Go over to the barn, alone -> barn
> Ask {E} whether this has happened before => “Twice,” says {E}. “The first time we talked. The second time we’ve got a very big graveyard.” -> barn ; calls
# barn @R
It’s warm in here, and there are a lot of people. Somebody’s rocking a baby with one foot and tying up arrows with both hands.
“Don’t,” says {R}. “I know what you’re going to say, and it’s going to be nice, and then nothing will change.” {^R.he} has made a list. It’s short, and it’s clean, and {R.he}’s been carrying it for years.
[rebel.br:The branch wants its own hand at the table, and the scrolls.|rebel.main:The main family wants its old place back, and nobody else’s fingers on the scrolls.|The elders want to be asked. Nothing else. It’s in three different places on the list.]
> Read it out loud, all of it, slowly => It gets quiet in the barn. You don’t think anybody’s ever read it to them before. -> deal ; voice:rebel+8
> “What would you take off it, if you had to?” => {^R.he} takes the brush and strikes out two lines. It costs {R.him} something. -> deal ; keep:haggled
> “You’re not going anywhere.” => “Ah,” says {R}, and folds up the list again. “There it is.” -> steel
# deal @O
You carry the list across the yard. {^O} reads it standing up.
“If we give them that,” {O.he} says, “what are we then?” It isn’t a trick. {^O.he}’d really like to know.
> Put it to the vote -> settled / refused ; vote:terms
> Go round to the others first => You sit in three kitchens, and everywhere there’s soup. You talk about people and not about lines on a list. -> deal2 ; voice:all+6
> “Then let them go. In peace, and with what’s theirs.” -> goodbye
# deal2
It’s evening when you’re back in the hall. They’ve lit the lamps. On the empty cushions the headbands are still lying.
> Now the vote -> settled / refused ; vote:terms
> “Let them go. In peace.” -> goodbye
# settled
You carry the headbands back to the barn yourself, all of them, over your arm like washing. {^R} takes {R.his}. {^R.he} doesn’t put it on yet. But {R.he} sends the children to unharness the goats.
> “Tomorrow at breakfast,” you say. “Your cushion.” => “It’s got a hole in it,” says {R}. “We’ll see to that as well.” -> end ; amends:all ; hand ; scrolls:open ; voice:rebel+15 ; standing+8 ; keep:saidcrack ; log:You kept your clan together with a list and three kitchens.
# refused
The hands are counted twice. It isn’t enough. {^R} was standing at the back, and you saw {R.him} count along.
When you turn round, the door’s open and it’s snowing in, or it’s ash.
> Run after {R.him} => {^R.he} doesn’t stop. “You tried,” {R.he} says over {R.his} shoulder. “Tell them that I said that.” -> goodbye
> Send for swords -> steel
# goodbye @R
It’s done like a wedding, only the other way round. Everything gets counted and shared out. Pots, fields, the bell. Nobody wants the bell, and then both of them want it.
“The scrolls,” says {R}.
> Have them copied. Each side gets all of them => It takes forty people nine nights. They sit side by side while they do it, and on the last night somebody brings plum wine. -> end ; divide ; scrolls:open ; voice:rebel+18 ; keep:saidcrack ; keep:copied ; log:Your clan parted in peace, with two copies of everything.
> “They stay here.” => {^R} nods as if {R.he} had known it. At the river {R.he} turns round once. -> end ; divide ; wrong:rebel-you|the scrolls you kept ; voice:rebel-10 ; keep:saidcrack ; log:Your clan split in two.
# steel @O
{^O} has the gates closed. It’s a sound that you know from drills. This time nobody’s laughing.
“By tomorrow,” says {O}, “everybody will have to stand somewhere.” {^O.he} looks at you as if {O.he} was sorry.
> “Then I’ll stand in the middle.” => “There’s only a well there,” says {O}. -> end ; uprising ; standing-3
> “I know where.” -> end ; uprising`},

{id:'river',if:'parted.2&!saidriver',w:{R:'seat_rebel',O:'seat_stays'},t:'The Other Bank',p:'A river, two villages with one name',b:`
# bank @R
They’ve built well over there. There’s a smithy, and washing, and a school with a crooked bell. On the wall there’s your crest, only that it’s been painted the wrong way round.
{^R} is standing in the river with {R.his} trousers rolled up, mending a fish trap. “If you’ve come to count us: forty-six. And one on the way.”
> Take your shoes off, and hold the other end => The water’s icy. You mend two traps before either of you says anything important. -> talk ; voice:rebel+8
> “Your crest’s the wrong way round.” => “No,” says {R}. “We’re only standing on the other side.” -> talk
> “You owe us a bell.” => “Come and get it,” says {R}. {^R.he} puts the fish trap down. -> bell
# talk @R
“Last month,” says {R}, “two of our little ones swam over. Yours gave them rice cakes and sent them back. Nobody told me. I heard it from the rice cakes.”
[copied:“And the scrolls are dry,” {R.he} adds. “I wanted you to know that.”]
> “Come home. All of you.” -> ask
> “Then let’s build a bridge. Only a bridge.” => You argue for an hour about who pays for the middle. -> bridge
> “Stay over there. It’s quieter.” => {^R} laughs, and it hurts {R.him}. “It is, isn’t it?” -> end ; keep:saidriver ; voice:rebel-4
# ask @O
“Home,” says {O} in the hall. It’s the first time in years that nobody’s correcting the word. “And whose cushions do they sit on?”
> Put it to the vote -> home / notyet ; vote:home
> Leave it at the bridge -> bridge
# home
They come across in the evening, because of the goats, who won’t go through water in daylight. Nobody’s prepared a speech. Somebody’s prepared soup.
{^R} hangs up the old bell. It’s cracked. It’s always been cracked, that’s how everybody knows it.
> Ring it => Both banks come running. Then they notice that there’s only one now. -> end ; reunite ; standing+10 ; rep+4 ; happy+8 ; keep:saidriver ; log:You brought the two halves of your clan together again.
# notyet
Too few hands. You row across yourself to say so. {^R} listens and goes on splitting wood.
“Next time,” {R.he} says, “ask the ones who swam.”
> “They’re eight.” “Exactly.” => On the way back you find a rice cake in the boat. -> end ; keep:saidriver ; voice:rebel+4 ; friends:br+yt
# bridge
It isn’t a handsome bridge. The two halves don’t quite meet in the middle, and there’s a step there that everybody trips over.
> Be the first to trip => {^R} is the second. After that it counts as open. -> end ; keep:saidriver ; keep:bridge ; voice:rebel+10 ; standing+3 ; log:You built a bridge between the two halves of your clan.
# bell @R
“To the first fall,” says {R}, up to {R.his} knees in the river. “And whoever’s wet has to listen.”
> Come on, then -> dry / wet ; fight:R||A
# dry
{^R} sits in the river up to {R.his} chest and has to listen. {^R.he} does it properly, too.
> “I miss you all. That’s the whole message.” => A fish swims past between you. “It could’ve been shorter,” says {R}. -> talk ; voice:rebel+10
> “The bell.” => You get it. It’s heavy, and it’s cracked, and it sounds wrong on your side. -> end ; keep:saidriver ; wrong:rebel-you|the bell
# wet
The river’s colder from below. {^R} pulls you out by the collar.
“You’ve got to listen now,” {R.he} says. “We sing at your side of the river on feast days. So that you hear it. That’s all. I only wanted somebody to know.”
> Listen -> talk ; voice:rebel+6 ; hp-6`},

{id:'seat',if:'!saidseat',w:{E:'seat_el',M:'seat_main',B:'seat_br',Y:'seat_yt'},t:'Four Cushions',p:'Your clan’s hall, once a year',b:`
# hall
Everybody who counts is sitting on four cushions, and everybody else stands. You’ve been called in this year for the first time[head:, and you’re the head, which only means that you’re the last to get tea]. By the wall there’s room for one more.
{^E} is asleep, or that’s what {E.he} would like you to think. {^M} has a list. {^B} is sitting so that {B.he} can see the door. {^Y} is sitting on {Y.his} hands to keep them still.
> Sit down next to {E} -> elder
> Sit down next to {M} -> main
> Sit down next to {B} -> branch
> Sit down next to {Y} -> young
# elder @E
“I count,” {E} murmurs without opening {E.his} eyes. “Who sighs. Who looks at whom. You learn more than from the words.” What {E.he} wants is no secret: to {wish:el}.
> Count along => Seven sighs. Four of them were {M}’s. “Good,” says {E}. -> matter ; voice:el+12
> “And who counts you?” => One eye opens. It’s a very lively eye. -> matter ; voice:el+7 ; voice:yt+3
# main @M
“We need to {wish:main},” says {M}, and {M.he} taps the list. “It isn’t greed. Somebody’s got to be the one who’s to blame. That’s what a main family’s for.”
> “What does it cost you?” => {^M} looks up. Perhaps nobody’s ever asked {M.him} that. “Sleep,” {M.he} says. -> matter ; voice:main+12
> “And if somebody else would like to be to blame for once?” => “Then I’d like to see their list,” says {M}, but {M.he} moves over a bit. -> matter ; voice:main+5 ; voice:br+5
# branch @B
“You’re in the draught there,” says {B}. “That’s why it’s ours.” {^B.he} would like to {wish:br}. {^B.he} has said so every year. This is the ninth. {^B.he} says it exactly as politely as the first time.
[clan.hyuga:Under {B.his} headband there’s a green line that nobody at the other cushions looks at.]
> Change places with {B.him} => It’s really cold there. {^B} doesn’t say thank you. But {B.he} pours your tea before {B.his} own. -> matter ; voice:br+12
> “Why do you go on asking?” => “Because it’s written down,” says {B}. “One day somebody’s going to read nine years in a row.” -> matter ; voice:br+8
# young @Y
“They never ask us anything,” {Y} whispers. “Last year I said something, and somebody closed the window.” All {Y.he} wants is to {wish:yt}.
> Open the window => It’s only a window. {^Y} looks at you as if you’d moved a mountain. -> matter ; voice:yt+12
> “Say it again. I’ll cough if they close it.” => You cough twice. It works once. -> matter ; voice:yt+9 ; voice:el-2
# matter
At the end it’s about something tiny: the plum tree in the yard. It’s old, and its roots are lifting the main family’s floor. The branch’s children live on its plums.
Everybody looks at you. It isn’t about the tree.
> “It stays. Lift the floor instead.” => {^B} breathes out. {^M} writes something down, and presses too hard. -> end ; voice:br+6 ; voice:yt+3 ; voice:main-4 ; keep:saidseat ; keep:tree
> “It goes. But everybody gets a cutting.” => By evening there are nine flowerpots outside nine doors. -> end ; voice:main+5 ; voice:el+3 ; voice:br-2 ; keep:saidseat
> “Who planted it?” => Nobody knows. They argue about it until midnight, and laugh, and forget to vote. -> end ; voice:all+3 ; happy+3 ; keep:saidseat`},

{id:'scroll',if:'saidseat&!saidscroll',w:{E:'seat_el',M:'seat_main',B:'seat_br',Y:'seat_yt'},t:'The Girl Who Read Backwards',p:'The scroll room, and four kitchens',b:`
# door
Her name’s Suzu. She’s nine, she’s from the branch family, and she cleans the windows of the scroll room. From outside. For a year she’s been reading the clan’s most secret jutsu through the glass, in mirror writing, one line a week.
This morning she did it in the yard. Without a teacher and without a mistake, only the wrong way round.
> “Show me.” => She does it with her left hand. The puddle in front of her jumps, and so does the gardener. She says sorry to both of them. -> rounds
> “How did you know which way round it goes?” => “I didn’t,” says Suzu. “I did it both ways until one didn’t hurt.” -> rounds
# rounds
[seq:Tonight the four of them decide what’s to become of her. And behind that there’s the bigger question: who may read? You’ve got time for two visits before the lamps are lit.|There’s still time for one more visit.|The lamps are lit. They’re waiting.]
>* ?evening| {^E}, who wrote the rule -> elder ; calls
>* ?evening| {^M}, whose family has the key -> main ; calls
>* ?evening| {^B}, who’s Suzu’s uncle or aunt, as everybody is there -> branch ; calls
>* ?evening| {^Y}, who’s already painted a banner -> young ; calls
> Into the hall -> hall
# elder @E
“I wrote that rule,” says {E}, “the week I buried my brother. He’d taught himself the third form out of a book. He got as far as the second line.” {^E.he} pours two cups and drinks neither.
> “Then somebody has to stand next to them while they read.” => It takes {E.him} a long time to answer. “That,” {E.he} says, “isn’t in my rule. No.” -> rounds ; voice:el+10 ; keep:beside
> “She’s nine, and she’s better than he was.” => The cup’s put down very gently. -> rounds ; voice:el-6 ; voice:yt+4
> “What was his name?” => “Isamu.” Nobody’s said it in this house for forty years. -> rounds ; voice:el+13
# main @M
{^M} has the key on a ribbon round {M.his} neck. There’s a green mark on {M.his} skin where it lies. “If everybody can do it,” {M.he} says, “then what do they need us for?”
> “To be the ones who gave it to them.” => {^M} turns the key over and over. -> rounds ; voice:main+10
> “Is that a question for me, or for you?” => {^M.he} doesn’t see you to the door. But the light in {M.his} room’s on for a long time. -> rounds ; voice:main+4
> “I’ll stand by you on the marriage question. Stand by me on this.” => {^M} knows a trade when {M.he} sees one. -> rounds ; vow:main
# branch @B
Suzu’s sitting under the table and drawing. {^B} is mending a sandal, very thoroughly.
“If they forbid it,” {B.he} says, “she’ll still know it. You can’t shut a window that somebody’s already looked through. You can only make her sorry that she did.”
> “I’ll vote for her. Whatever it costs.” => {^B} pulls the thread tight. “People say that,” {B.he} says. “But I’m going to remember it.” -> rounds ; vow:br
> Look at what she’s drawing => It’s the hall, with four cushions. There’s a fifth one, and it’s got a cat on it. -> rounds ; voice:br+8 ; happy+2
# young @Y
The banner says LET US REA. Then they ran out of cloth.
“We’re all going to stand up,” says {Y}. “In the middle of it. Is that good?”
> “It’s better if you sit down. On their cushions.” => {^Y} stares at you, and then {Y.he} starts to grin. -> rounds ; voice:yt+12 ; voice:el-3
> “Don’t shout. Read something out.” => They practise until it gets dark. They’re surprisingly good. -> rounds ; voice:yt+7 ; voice:el+4
# hall
Four cushions, and Suzu in the middle on the bare floor. She’s washed her hands. You can see up to where.
“So,” says {headname}. “Who’s for it that everybody in this clan may read?”
> Raise your hand -> open / closed ; vote:open
> “She may. Only her. It stays between us.” => It’s the sort of answer that everybody can sleep with. Except Suzu, perhaps. -> only
> Keep your hand down => It isn’t even close. {^B} doesn’t look at the others while they’re being counted. {^B.he} looks at you. -> closed ; voice:br-10 ; voice:main+6 ; voice:el+5
# open
{^E} counts the hands, and then {E.he} counts them again, slowly, out loud. Then {E.he} takes the key off its ribbon and gives it to Suzu, because she’s nearest.
“Tomorrow,” {E.he} says. “And somebody stands next to you.”
> Go with her => She isn’t interested in the secret ones. She wants to know what’s in the thinnest. It’s a recipe for pickles. -> end ; scrolls:open ; voice:br+8 ; voice:yt+6 ; wrong:main-br|the key ; standing+4 ; xp+40 ; keep:saidscroll ; log:In your clan everybody may read now, because of a girl who cleaned windows.
> [beside:“Next to her,” you say to {E}. “You.”|“Who’s going to stand next to her?”] => {^E} grumbles all the way to the scroll room. You can hear the two of them until midnight. One’s correcting the other, and it isn’t always {E}. -> end ; scrolls:open ; voice:el+8 ; voice:br+8 ; friends:el+br ; standing+4 ; keep:saidscroll ; log:In your clan everybody may read now, because of a girl who cleaned windows.
# closed
The window of the scroll room’s painted over in white. Suzu holds the bucket. Nobody told her to. She’s only used to the bucket being hers.
> Teach her yourself, at night, behind the mill => She’s never once late. In winter you see a second pair of footprints in the snow. It’s {B}’s. {^B.he} only stood there and watched. -> end ; scrolls:shut ; voice:br+12 ; keep:saidscroll ; keep:mill ; wrong:br-main|the white window ; xp+30
> Say nothing => In spring somebody’s scratched a hole in the paint. It’s as big as a nine-year-old’s eye. -> end ; scrolls:shut ; wrong:br-main|the white window ; vowkept:main ; keep:saidscroll ; ?sore.br? voice:br-5
> Tell {B}: “I tried.” => “Yes,” says {B}. “I counted.” -> end ; scrolls:shut ; wrong:br-main|the white window ; keep:saidscroll
# only
Suzu gets her own shelf, and she isn’t allowed to tell anybody what’s on it. She’s nine. She’s got eleven cousins.
> Leave it at that => After a week she stops playing with them. It’s simpler that way, she says. {^B} brings you the banner back, folded up. -> end ; scrolls:shut ; voice:el+4 ; voice:main+4 ; wrong:br-you|Suzu’s shelf ; keep:saidscroll`},

{id:'match',if:'saidscroll&!saidmatch',w:{E:'seat_el',M:'seat_main',B:'seat_br',Y:'seat_yt'},t:'The Go-Between',p:'The hall, with far too many cakes',b:`
# cakes @M
The {house} have sent a go-between, forty rice cakes and a son. He’s called Akio, he’s twenty-four, and he’s looking at his feet. {^M}’s niece Hanae is twenty-three. She’s looking at the window.
“Their cushion next to ours,” says {M}. “In bad years that’s worth more than a wall.” It’s true, too. That’s the trouble with it.
> Talk to Hanae -> hanae
> Talk to Akio -> akio
> Eat a cake first => It’s excellent. That makes it even harder. -> rounds
# hanae
She’s in the stable. It isn’t a secret, not really. The man who’s brushing the other side of the same horse is called Doi, and he’s from the branch family.
“Three years,” says Hanae. “We were going to say it at New Year. Every New Year.”
> “Then say it tonight. In the hall.” => They look at each other over the horse. Neither of them breathes. The horse does. -> rounds ; keep:brave
> “Do you know what this marriage is worth to the clan?” => “Yes,” says Hanae. “I did the sums myself. That’s what I do.” She sounds as if she’d been up all night with them. -> rounds ; keep:sums
# akio
“I’m very honoured,” says Akio to his feet. Then he says, more quietly, “I’m terrified of horses. She keeps talking about horses.”
> “What would you like, if nobody asked your father?” => It bursts out of him. Bees. He’d like to keep bees. He talks about it for half an hour, and he’s a different person. -> rounds ; keep:bees
> “She’s talking about them so that you’ll leave.” => He thinks about it. You’ve never seen anybody so relieved to be disliked. -> rounds ; keep:bees
# rounds
[seq:Before the evening you can still go and see somebody. Twice, if you hurry.|One more visit’s possible.|It’s time. The cakes are nearly gone.]
>* ?evening| {^E}, who’s arranged sixty marriages -> elder ; calls
>* ?evening| {^B}, who knows about the stable -> branch ; calls
>* ?evening| {^Y}, who’s furious -> young ; calls
>* ?evening| {^M}, over the list -> main ; calls
> Into the hall -> hall
# elder @E
“Sixty,” says {E}. “Forty-one of them good.” {^E.he} looks at the empty place next to {E.him}. “Mine was one of the sixty. It turned into one of the forty-one in the ninth year.”
> “And if it takes her nine years?” => “Then it’s nine years,” says {E}, but {E.he} doesn’t say it fast. -> rounds ; voice:el+7
> “What about the nineteen?” => {^E.he} knows every single name. You hadn’t expected that. Neither had {E.he}, perhaps. -> rounds ; voice:el+11 ; keep:nineteen
# branch @B
“If they run away,” says {B}, “it’ll be our fault. If she marries the boy with the cakes, it’ll be our Doi who’s got to hold the horses at the wedding.”
> “I won’t let anybody blame your family.” => {^B} looks at you for a while. “Say it in there as well,” {B.he} says. -> rounds ; vow:br
> “Tell Doi to come in by the front door tonight.” => “In those boots?” But {B.he} goes. -> rounds ; voice:br+8 ; keep:brave
# young @Y
“And in two years it’s me,” says {Y}. “With somebody’s cousin. Because of a wall!”
> “Then let’s make it a rule: nobody’s married off who hasn’t said yes.” => {^Y} writes it on {Y.his} arm at once, so that it can’t get lost. -> rounds ; voice:yt+12 ; keep:rule
> “Sometimes it’s a good wall.” => {^Y} doesn’t slam the door. {^Y.he} closes it so quietly that it’s worse. -> rounds ; voice:yt-6 ; voice:main+3
# main @M
“I know about the horse,” says {M}. “I’m not blind. Do you think I like this?” The list’s lying in front of {M.him}, and Hanae’s name has been written, struck out and written again.
> “There’s got to be another way to get their cushion.” => “Find me one by tonight,” says {M}, and {M.he} means it. -> rounds ; voice:main+9 ; keep:other
> “Then do it, and look her in the eye.” => {^M} puts the brush away. -> rounds ; voice:main+3
# hall
Both families are sitting there in their best clothes. You can hear forty people not eating the last cake.
“Who’s for the marriage?” asks {headname}.
> Raise your hand -> wedding / none ; vote:match
> ?bees| “Trade instead. Their bees, our clover, and Akio comes to live here. Unmarried.” => There’s a silence. Then the go-between asks, very carefully, how much clover. -> trade
> ?brave| Look at the door, and cough => The door opens. Doi’s in clean boots. They’re somebody else’s, and they’re much too big. Hanae gets up. -> stood
> Keep your hand down -> none ; voice:main-6 ; voice:br+4
# wedding
It’s a beautiful wedding. Hanae’s sums were right to the last coin. Doi holds the horses.
> Dance with Hanae => “In nine years, {E} says,” she tells you. She’s smiling, and she’s counting. -> end ; married ; voice:main+10 ; wrong:br-main|Hanae and Doi ; ?rule? voice:yt-6 ; keep:saidmatch ; vowkept:main ; vowbroken:br ; log:Your clan has a new ally, and Hanae did the sums herself.
> Go to the stable => You brush the other side of the horse. Neither of you says anything. That’s all right. -> end ; married ; voice:br+6 ; voice:main+6 ; wrong:br-main|Hanae and Doi ; keep:saidmatch ; vowkept:main ; log:Your clan has a new ally, and Hanae did the sums herself.
# none
The go-between packs up. He leaves the last cake. It’s the most insulting thing you’ve ever seen anybody do with a cake.
{^M} watches the carriage until it’s out of sight. “In a bad year,” {M.he} says, “you’ll remember this one.”
> “Then in a bad year we’ll need each other.” => {^M} doesn’t answer. In the stable somebody’s laughing and crying at the same time. -> end ; jilted ; voice:yt+8 ; voice:br+6 ; wrong:main-br|the lost alliance ; vowbroken:main ; keep:saidmatch ; log:You let Hanae choose. The other clan took its cakes home.
# trade
Akio moves in with eleven hives and one suitcase. By autumn he’s got four pupils, and not one of them’s been stung more than twice. His father calls it an embassy. Your clan calls it Akio.
> Eat honey => {^M} strikes Hanae’s name off the list, properly this time, and the ribbon round {M.his} neck suddenly looks lighter. -> end ; married ; voice:main+6 ; voice:yt+8 ; voice:br+4 ; ?rule? friends:main+yt ; vowkept:br ; keep:saidmatch ; standing+5 ; log:Your clan won an ally with bees instead of a bride.
# stood
“This is Doi,” says Hanae to the whole hall. “He’s been holding the other side of the horse for three years.”
{^M} has gone white. The go-between’s stopped chewing. Everybody’s looking at you now.
> “Then they’ve already decided. We only have to be polite about it.” -> polite / shame ; test:intelligence|46
> Get up, and stand next to them => It’s only three steps. {^Y} is there before you’ve finished the second. Then {B}. -> shame ; voice:br+8 ; voice:yt+8
# polite
You talk about old friendship, about clover, about how the cakes were the best that this hall’s ever seen. At the end the go-between bows to Hanae. Nobody’s lost face, and you’ve got no idea how you did that.
> Sit down before your knees give way => “Forty-two,” {E} says next to you. “I’m counting that one.” -> end ; voice:el+8 ; voice:yt+8 ; friends:main+br ; amends:br ; keep:saidmatch ; standing+6 ; log:Hanae married the man who held the other side of the horse.
# shame
The {house} leave without a word. {^M} waits until the hall’s empty.
“She could’ve told me,” {M.he} says. “I’d have shouted. And then I’d have found something else.” That’s what really hurts {M.him}.
> “Tell her that. Today.” => You see them in the stable in the evening. It’s crowded there now, with three of them and the horse. -> end ; jilted ; voice:main+8 ; voice:br+6 ; keep:saidmatch ; log:Hanae married the man who held the other side of the horse.
> Leave {M.him} alone => It’s the wrong thing. You’ll know that later. -> end ; jilted ; wrong:main-br|the evening with the cakes ; keep:saidmatch ; log:Hanae married the man who held the other side of the horse.`},

{id:'field',if:'saidmatch&!saidfield',w:{E:'seat_el',M:'seat_main',B:'seat_br',Y:'seat_yt'},t:'Eleven Names',p:'The clan’s graveyard, under wet leaves',b:`
# stone @B
{^B} takes you to the clan’s stone. Nineteen names, all from one night at a ford, long before you were born. {^B.he} runs {B.his} hand over it as if {B.he} was looking for something.
“Thirty went,” {B.he} says. “I’ve got my grandmother’s list. The other eleven were from the branch. They wrote that there wasn’t enough room.” The back of the stone is completely bare.
> Read the list => Eleven names in shaky handwriting. The last one’s only “the little one with the drum”. -> rounds
> “Who decided that?” => {^B} looks over to the house where the elders live. There’s a light on. -> rounds ; keep:knewwho
# rounds
[seq:Somebody in this clan has to know what happened at the ford. You’ve got two evenings.|One more evening.|Tomorrow’s the day of the dead. Everybody will be standing at the stone.]
>* ?evening| {^E}, whose light’s on -> elder ; calls
>* ?evening| {^M}, whose grandfather was in command -> main ; calls
>* ?evening| {^Y}, who can carve -> young ; calls
> The day of the dead -> day
# elder @E
“I was the drum,” says {E}.
That’s all for a long time. The kettle boils dry. “They sent the branch across first, to see how deep it was. I was six. I drummed so that they’d keep in step. I’m on that list because I didn’t come home that night. I came home four days later. By then the stone was finished.”
> “Why did you never say anything?” => “They were so glad that one had come back. Then they gave me a cushion. Do you know how soft it is?” -> rounds ; keep:drum ; voice:el+6
> Fill the kettle again, and stay => At some point {E.he} drums on the table, very softly, with two fingers. {^E.he} still knows it. -> rounds ; keep:drum ; voice:el+12
# main @M
{^M} has the order. It’s been lying in {M.his} desk ever since {M.he} got the desk. BRANCH FIRST. It’s {M.his} grandfather’s hand, there’s no doubt about it.
“I’ve wanted to burn it eleven times,” says {M}. “I counted. I thought that was funny, in a way.”
> “Give it to me.” => It’s only paper. {^M.he} holds on to it a moment too long. -> rounds ; keep:order ; voice:main-3
> “Bring it with you tomorrow. Yourself.” => {^M} doesn’t say yes. {^M} doesn’t say no either. -> rounds ; keep:himself ; voice:main+6
> “Burn it. It won’t bring back anybody.” => The paper curls up. {^M} doesn’t look relieved. {^M.he} looks like somebody who’s got to carry it in {M.his} head now. -> rounds ; keep:burnt ; voice:main+8
# young @Y
“Eleven names?” {^Y} is already looking for {Y.his} chisel. “I only need a night. But if I do it without asking, they’ll throw me out.”
> “I’ll hold the lamp.” => You hold the lamp until four in the morning. {^Y} hums while {Y.he} carves. In the end it’s got ten names, and an empty space. -> rounds ; keep:carved ; voice:yt+12 ; voice:br+6
> “Wait for tomorrow. It’s got to be everybody.” => {^Y} puts the chisel into {Y.his} belt. Just in case. -> rounds ; voice:yt+4
# day
Everybody’s standing in the drizzle with a candle. {^M} reads the nineteen names. {^B} is moving {B.his} lips, and you can see that {B.he}’s got eleven more.
> ?drum| Look at {E}. Only look -> drummed / silent ; test:willpower|44
> ?order| Read out the order => BRANCH FIRST. It’s two words. You wouldn’t have thought that they’d take so long. -> read
> ?himself| Wait. {^M} is putting {M.his} hand into {M.his} sleeve -> himself
> ?carved| Turn the lantern so that it lights up the back => Somebody gasps. Then everybody walks round the stone, one after the other, as if it was a house that they’d only ever seen from the front. -> read ; voice:yt+4
> Say the eleven names -> read ; voice:br+8
> Let {M} finish. It isn’t the right day => {^B} blows out {B.his} candle. {^B.he} doesn’t light it again. -> end ; wrong:br-you|the day you kept quiet ; wrong:br-main|the eleven at the ford ; voice:main+5 ; keep:saidfield
# drummed @E
{^E} steps out of the row. {^E.he} takes the stick that {E.he} walks with, and {E.he} drums on the stone. One, two, one, two, the way you’d help thirty people to keep in step in the dark.
Then {E.he} says the names. All eleven. At the last one {E.he} says {E.his} own.
> Carry on where the drum stops => Everybody does. It sounds like rain. {^M} is crying and doesn’t bother to hide it. -> end ; amends:br ; friends:el+br ; voice:all+5 ; standing+8 ; happy+4 ; keep:saidfield ; log:Eleven names came back on to your clan’s stone.
# silent @E
{^E} looks back at you. {^E.he} shakes {E.his} head, very slightly. {^E.he} can’t.
> Then say it yourself => It’s your voice, and it’s {E.his} story. {^E.he} leaves before you’ve finished. Everybody’s heard it now. -> read ; wrong:el-you|the drum
> Let it be => In the evening there’s a drum lying on the stone. Nobody knows whose it is. {^B} does. -> end ; voice:el+6 ; amends:br ; keep:saidfield
# himself @M
{^M}’s hands are shaking so much that the paper’s rustling. “My grandfather,” {M.he} says. Then {M.he} has to start again. “It’s in my family’s handwriting. I’ve known it for nineteen years.”
{^M.he} kneels down in the mud, in front of {B}, in {M.his} good clothes.
> Say nothing. It isn’t yours => {^B} stands there for a long time. Then {B.he} holds {B.his} candle down to {M.him}, because {M.his} own has gone out. -> end ; amends:br ; friends:main+br ; voice:all+6 ; standing+8 ; happy+4 ; keep:saidfield ; log:Eleven names came back on to your clan’s stone.
# read
It’s out. {^M} stands there like somebody whose house has no front any more. The branch has moved closer together. Nobody’s looking at anybody.
“And now?” asks {B}.
> “Now they’re carved in. On the front.” => {^M} hands {Y} the chisel {M.himself}. {^M.he}’ll pay for it, too. {^M.he} won’t say good morning to you until summer. -> end ; amends:br ; voice:br+10 ; voice:yt+5 ; wrong:main-you|the day at the stone ; standing+3 ; keep:saidfield ; log:Eleven names came back on to your clan’s stone.
> “Now it’s known. That has to be enough.” => It isn’t enough. Everybody goes home by a different path. -> end ; wrong:br-main|the eleven at the ford ; wrong:main-you|the day at the stone ; keep:saidfield`},

{id:'chair',if:'saidfield&!head&!saidchair&!clanwar',w:{E:'seat_el',M:'seat_main',B:'seat_br',Y:'seat_yt'},t:'Who Comes After',p:'The hall, a cold night',b:`
# news @E
[oldhead:“{headname} is well,” says {E}. “That’s exactly why we’re doing it now. You settle that sort of thing while everybody can still laugh about it.”|“{headname} can’t get up the stairs any more,” says {E}. “This morning I was asked to bring the seal down. So.”] The clan’s seal is standing on the floor in the middle. Nobody’s sitting near it.
{^M} wants it for the main family, as always. {^B} wants it too, and that’s never happened before.
> “What does {headname} say?” => “‘Not the one who wants it most,’” says {E}. “Now look round, and tell me who that is.” -> rounds
> Look at the seal => It’s smaller than you’d thought. The handle’s worn down by two hundred years of thumbs. -> rounds
# rounds
[seq:Three days until the vote. That’s enough for two proper conversations.|Time for one more.|The hall’s full. They’re standing right out into the yard.]
>* ?evening| {^M}, who’s practising a speech -> main ; calls
>* ?evening| {^B}, who hasn’t told anybody why -> branch ; calls
>* ?evening| {^E}, who’ll count the hands -> elder ; calls
>* ?evening| {^Y}, who’s got one vote and forty friends -> young ; calls
> To the vote -> vote
# main @M
“‘Honoured cousins,’” says {M} to the mirror. Then {M.he} sees you. “I’ve been learning it since I was seven. Nobody ever asked me whether I wanted to. Isn’t that funny? I do, though. I think.”
> “I’ll stand behind you, if you stand in front of all of us.” => {^M} says it over quietly to {M.himself}. It goes into the speech. -> rounds ; voice:main+12
> “Then listen: give the branch a second hand. Say it first.” => {^M.he} swallows. “Before the vote?” “Before the vote.” -> rounds ; voice:main+4 ; voice:br+6 ; keep:hand
> ?mayrun| “I’m going to stand too.” => {^M} straightens {M.his} collar. “Good,” {M.he} says. “Then I’ll have to be better.” -> rounds ; voice:main+6
# branch @B
“I don’t want it,” says {B}. “I want it to be possible. Do you see the difference?” {^B.he} has washed {B.his} one good jacket. It’s hanging over the stove.
> “It’s possible. I’ll prove it to you.” => {^B} turns the jacket round so that the other sleeve dries as well. -> rounds ; vow:br
> “Somebody who doesn’t want it is just what they’re looking for.” => “Don’t say that,” says {B}, and {B.he} looks frightened for the first time since you’ve known {B.him}. -> rounds ; voice:br+10
> ?mayrun| “What if I stood, for both sides?” => {^B} thinks about it properly. “Then I could go home,” {B.he} says. -> rounds ; voice:br+9 ; keep:both
# elder @E
“I’ve seen four of them come and three of them go,” says {E}. “The best one was afraid. She used to be sick before every meeting. Nobody knew except me and the bucket.”
> “What did she do that the others didn’t?” => “She asked who wasn’t in the room.” -> rounds ; voice:el+9 ; keep:room
> “Who would you like?” => “I count,” says {E}. “It’s the only thing they still trust me with.” But {E.he} winks. -> rounds ; voice:el+7
# young @Y
“We’ve got a list of questions,” says {Y}. “For all of them. Number one: when did you last change your mind?”
> “Last week. About you.” => {^Y} writes that down, word for word, and {Y.his} ears go red. -> rounds ; voice:yt+12
> “Read out number seven.” => “‘Would you go first through a river?’” says {Y}. {^Y.he} has understood something about that stone. -> rounds ; voice:yt+7 ; voice:br+4
# vote
[hand:{^M} speaks first. “Before you count: from today the branch has two hands. Whoever wins.” It’s so quiet that you can hear {B} blink.|{^M} speaks, and {B} speaks, and both of them are better than you’d expected.] Then {E} asks who else.
> ?mayrun| “I do.” -> me / notme ; vote:me ; ?hand? hand
> “I’m for {M}.” -> theirs / upset ; vote:eldest ; ?hand? hand
> “I’m for {B}.” -> branchwins / mainwins ; vote:cousin ; ?hand? hand
# me @E
{^E} counts out loud, and then {E.he} picks up the seal and puts it into your hands. It’s warm. {^E.he}’s been sitting on it, {E.he} says, it was a cold evening.
[oldhead:“When {headname} has had enough,” {E.he} says. “Three years, I’d say. Learn the names of the goats until then.”|“From now on you get your tea last,” {E.he} says.]
> [room:“Who isn’t in the room?”|“Thank you.” It’s all that you can think of] => [room:{^E} stands still. Then {E.he} opens the door to the yard, where the rest of them have been waiting in the cold.|“That’ll do for today,” says {E}.] -> end ; follows:you ; voice:all+3 ; ?both? friends:main+br ; vowkept:br ; keep:saidchair ; standing+6 ; log:Your clan voted for you.
# notme
It isn’t enough. You help to stack the cushions afterwards, so as to have something to do.
{^M} is holding the seal as if it might bite. “You were good,” {M.he} says. “I’d have voted for you, if I hadn’t been me.”
> “Then use me.” => {^M.he} does, too, from the very next morning. -> end ; follows:main ; voice:main+12 ; keep:saidchair ; log:The clan voted, and it wasn’t you.
> Go home without a word => At your back the door’s standing open for a long time. -> end ; follows:main ; wrong:main-you|the empty handshake ; keep:saidchair ; log:The clan voted, and it wasn’t you.
# theirs
{^M} gives the speech that {M.he}’s known since {M.he} was seven. In the middle {M.he} leaves out a whole page. It’s the best part.
> Clap => {^B} claps, too. Slowly, but {B.he} does. -> end ; follows:main ; voice:main+12 ; ?hand? friends:main+br ; ?!hand? wrong:br-main|the vote for the seal ; vowbroken:br ; keep:saidchair ; standing+3 ; log:You helped the main family to keep the seal.
# upset
You’re on the wrong side. By one hand or by five, it’s the same thing. {^B} is standing there with the seal and looks as if somebody had given {B.him} a baby.
> Congratulate {B.him} => “You were against me,” says {B}. “Good. Then I know that you mean it.” -> end ; follows:br ; voice:br+5 ; wrong:main-br|the vote for the seal ; keep:saidchair ; log:For the first time your clan chose somebody from the branch.
# branchwins
Somebody at the back begins to cry, quite loudly. It’s an old woman in an apron. She was the one who wrote down the eleven names again, every winter, so that they wouldn’t fade.
{^B} doesn’t sit down on the good cushion. {^B.he} carries it over to her.
> Hold the door open. It’s about to get full in here => They come in with their shoes on, and for once nobody says anything. -> end ; follows:br ; voice:br+15 ; voice:yt+6 ; ?!hand? wrong:main-br|the vote for the seal ; vowkept:br ; keep:saidchair ; standing+3 ; log:For the first time your clan chose somebody from the branch.
# mainwins
{^B} nods while it’s being counted, as if {B.he} was checking a bill. It’s correct. {^B.he} puts on {B.his} good jacket and goes out.
> Go after {B.him} => “It was possible,” {B.he} says out there in the snow. “For about two minutes. That was more than ever before.” -> end ; follows:main ; voice:br+10 ; wrong:br-main|the vote for the seal ; vowkept:br ; keep:saidchair ; log:Somebody from the branch stood for the seal and lost.
> Stay in the hall => {^M} is looking for you. You were against {M.him}, and now {M.he}’s got to shake your hand. -> end ; follows:main ; wrong:br-main|the vote for the seal ; voice:main-4 ; keep:saidchair ; log:Somebody from the branch stood for the seal and lost.`},

{id:'cradle',if:'saidfield&head&!saidcradle&!clanwar',w:{E:'seat_el',M:'seat_main',B:'seat_br',Y:'seat_yt'},t:'Behind Your Back',p:'Your own hall, through a thin wall',b:`
# wall
You only wanted to fetch your gloves. Through the wall you can hear all four of them talking about who’s going to sit in your place one day.
“By blood,” says {M}. “{childname}. It’s always been like that.” “By vote,” says {B}. “It’s never been like that. That’s why.”
> Go in => It’s as quiet as a mousehole. {^Y} has got {Y.his} mouth full. -> rounds
> Go on listening => “And if we simply asked?” says {Y}. Nobody says anything for a moment. “Who?” asks {E}. “{childname}?” It’s clear that it hadn’t occurred to any of them. -> rounds ; keep:overheard
# rounds
[seq:So it’s got to be decided. You’re the head. You could just say it. But you’ve seen what happens to things that get just said in this house.|There’s time for one more conversation.|They’re sitting there. All of them have put on something clean.]
>* ?evening| {^M}, who’s for blood -> main ; calls
>* ?evening| {^B}, who’s for hands -> branch ; calls
>* ?evening| {^Y}, who’d ask -> young ; calls
>* ?evening| {^E}, who’s seen it go wrong -> elder ; calls
> Into the hall -> hall
# main @M
“A child that grows up next to the seal knows what it weighs,” says {M}. “A vote only knows what somebody promised it.”
> “And if the child doesn’t want it?” => “I was that child,” says {M}. It slips out of {M.him}. -> rounds ; voice:main+11
> “I’ll think about it.” => {^M} knows what that means. {^M.he}’s been using the sentence for years. -> rounds ; voice:main-3
# branch @B
“I’ve got nothing against {childname},” says {B}. “I’ve got something against it being raining and nobody being allowed to say so.”
> “Then say it when it rains. I’ll open the window.” => It isn’t a law. But {B.he} takes it with {B.him}. -> rounds ; voice:br+10
> “You’ll get your vote. My word on it.” => {^B} gives you {B.his} hand on it, very formally. It’s got flour on it. -> rounds ; vow:br
# young @Y
“I did ask,” says {Y}. “In secret.” {^Y.he} looks round. [heirless:“Your cousin says that nobody’s asked him anything since his own wedding.”|“{childname} says: ‘Only if I’m allowed to be bad at it for the first year.’”]
> “That’s the best answer I’ve ever heard.” => “That’s what I thought!” says {Y}. -> rounds ; voice:yt+11 ; keep:overheard
> “Next time ask me first.” => {^Y} salutes, crookedly. -> rounds ; voice:yt+3 ; voice:el+3
# elder @E
{^E} counts on {E.his} fingers. Who was too young. Who was too vain. Who died on a Tuesday, without having told anybody where the key was.
> “Where is the key, actually?” => There’s a pause. Then the two of you spend half the night looking for it. It’s in the rice. -> rounds ; voice:el+12
> “What would you do?” => “Get old,” says {E}. “It saves a lot of decisions.” -> rounds ; voice:el+6
# hall
Nobody’s pretending any more. The seal’s lying in the middle.
> “{childname}. Who’s for it?” -> blood / nobody ; vote:blood
> “Let the clan choose. I’ll stick to it, whoever it is.” -> choice
> ?overheard| “{childname}, for one year. Then you vote whether it was any good.” => They look at each other. It’s neither the one thing nor the other. {^E} starts to smile. -> trial
# blood
The hands go up, and there are enough of them. In the doorway somebody’s been standing the whole time in socks.
> Beckon {childname} over => The seal needs two hands. “It’s cold,” says {childname}. “It gets warmer,” you say. -> end ; heirsit ; voice:main+8 ; wrong:br-you|the vote about blood ; vowbroken:br ; keep:saidcradle ; standing+3 ; log:Your clan agreed that your own blood comes after you.
# nobody
Too few. It’s very polite, and very clear. {^M} is the only one who looks at you.
> “Then vote. For whoever you like.” -> choice
> “I didn’t ask for permission.” => You name {childname}. It’s your right. {^E} writes it down, and presses so hard that the brush splits. -> end ; heirsit ; voice:all-6 ; wrong:br-you|the vote about blood ; wrong:el-you|the split brush ; keep:saidcradle ; log:You named your heir against the clan’s vote.
# choice
It takes until midnight. People stand up who’ve never stood up before, and they say who they’d follow, and why. You don’t say anything. It’s harder than any fight.
> It’s {B} => It’s {B}. {^B.he} asks for it to be counted again. {^M} counts it {M.himself}, and it’s still {B}. -> end ; follows:br ; vowkept:br ; voice:br+14 ; voice:yt+8 ; ?!likes.main? wrong:main-you|the seal you gave away ; keep:saidcradle ; standing+6 ; rep+3 ; log:You let your clan choose who comes after you.
> It’s {M}, by a hair => It’s {M}. “By a hair,” {M.he} says, very pale. “I’ll think of that hair every day.” -> end ; follows:main ; vowkept:br ; voice:main+10 ; voice:br+4 ; keep:saidcradle ; standing+6 ; rep+3 ; log:You let your clan choose who comes after you.
# trial
It’s a terrible year, and a wonderful one. The goats get counted wrong. A feud gets settled because somebody simply asked both sides what they’d like for dinner.
Then they vote again. This time nobody has to count.
> Give {childname} the seal to hold => “I was bad at it, though,” says {childname}. “Only until the summer,” says {B}. -> end ; heirsit ; voice:all+6 ; friends:br+yt ; vowkept:br ; keep:saidcradle ; standing+8 ; happy+5 ; log:Your heir was allowed to be bad at it for a year, and then the clan said yes.`},

{id:'feast',if:'!bitter&!clanwar&!parted.0&!saidfeast&saidchair/!bitter&!clanwar&!parted.0&!saidfeast&saidcradle',w:{E:'seat_el',M:'seat_main',B:'seat_br',Y:'seat_yt'},t:'A Longer Table',p:'The yard, first warm evening',b:`
# yard
For two hundred years this clan’s eaten in two rooms. Tonight somebody’s carried both of the tables outside and pushed them together. There’s a step in the middle where they don’t fit. The soup has to be passed across it with care.
[tree:The plum tree’s in blossom. The floor of the main house is still crooked, and people have got used to it.|There are nine flowerpots on nine doorsteps, and all nine of them are in blossom.]
> Sit down at the step => Then you’re in charge of the soup. It’s the most important post in the whole clan. -> talk
> Go and help in the kitchen => {^M} is washing up. {^M.he} has never done it before. You can hear that. -> talk ; voice:main+4
# talk
{^E} is asleep, for real this time, with {E.his} head on {B}’s shoulder. {^B} hasn’t moved for half an hour. {^Y} is telling a story that gets less true with every sentence.
[wedin:Their in-laws have brought cakes. Nobody’s left the last one lying there.]
> “Every year?” => “Every year,” says {M} from the kitchen, and drops something. -> end ; voice:all+6 ; standing+6 ; happy+10 ; heal+5 ; friends:main+br ; keep:saidfeast ; line:hall=We carried two tables out into the yard and pushed them together. There was a step in the middle. ; log:Your clan has eaten at one table ever since.
> Say nothing. Pass the soup on => Not a drop. -> end ; voice:all+5 ; standing+5 ; happy+10 ; heal+8 ; keep:saidfeast ; line:hall=We carried two tables out into the yard and pushed them together. There was a step in the middle. ; log:Your clan has eaten at one table ever since.`}
]},

later:{title:'What your parent left',icon:'🪨',scenes:[
{id:'blame',if:'carries.blame&!saidblame',w:{E:'seat_el',Y:'seat_yt'},t:'You’ve Got the Same Chin',p:'Your own front door',b:`
# door
There’s a woman at the door with an umbrella, and she doesn’t open it, although it’s raining. “You’ve got the same chin,” she says. Then she says what she’s come for: {oldwrong}.
It was {parentname}’s doing. You weren’t there. You’ve got the chin, though.
> “Come in. You’re getting wet.” -> kitchen
> “I’m not {parentname}.” => “No,” she says. “{parentname} would’ve closed the door by now.” She waits. -> kitchen
> Close the door => You can see the umbrella through the paper for a long time. It never opens. -> end ; keep:saidblame ; voice:el-3 ; voice:yt-5
# kitchen
She sits right on the edge of the chair. She’s brought something wrapped in a cloth. It’s a whole life’s worth of anger, and it’s been kept very tidy.
> Listen to the end => It takes two pots. At the end she’s surprised that there isn’t any more of it. -> after
> “What would you like me to do?” => She’s never thought about that. You can see it. “Nobody’s ever got as far as that,” she says. -> after ; keep:asked
> “I’ve got their diary. Would you like to know why?” => There’s only one line about it. “I was wrong, and I couldn’t think of how to say it.” She reads it four times. -> after ; keep:diary
# after
Outside it’s stopped raining. She gets up.
> [asked:“I’ll say it in the hall, in front of everybody”|“I’m sorry. For the chin, too”] => She laughs. It’s a short, rusty sound. She leaves the umbrella with you. She says she won’t be needing it. -> end ; amends:old ; voice:all+5 ; standing+5 ; keep:saidblame ; item:The umbrella that never opened=It belonged to somebody who was angry with your parent. ; log:You put right something that your parent had left behind.
> “We’re even now.” => She looks at you for a while. “The chin,” she says, “and the rest as well.” -> end ; keep:saidblame ; voice:all-3 ; wrong:br-you|the same as before`},

{id:'owed',if:'carries.promise&!saidowed',w:{B:'seat_br',M:'seat_main'},t:'An Old Promise',p:'The gate, early',b:`
# gate
Somebody’s sitting on your wall with a piece of paper that’s been folded so often that it’s turned into cloth. “{parentname} gave us {parentname}’s word,” he says. “My mother said that a word’s inherited. Like a nose.”
He isn’t rude. He’d only like to know.
> “What was it about?” => A hand at the right moment, a door, a vote. He doesn’t know exactly. “That you’re on our side,” he says. “Once. When it counts.” -> what
> “I never promised anything.” => “No,” he says. “That’s why I’m asking and not taking.” -> what
# what
He’s come because of a field that both families have been using, and now both of them have got children. The papers are on the main family’s side. The promise is on his.
> Keep the promise. Give them the field from your own land => It’s a good field. You’d wanted to build there. In summer there’s a melon outside your door with nothing written on it. -> end ; vowkept:old ; voice:br+14 ; voice:all+3 ; ryo-4000 ; rep+3 ; keep:saidowed ; log:You kept a promise that your parent had given.
> Bring both families to the same table -> both / neither ; test:intelligence|44
> “It died with {parentname}.” => He folds up the paper again, very carefully, along all of the old lines. -> end ; vowbroken:old ; keep:saidowed
# both
Four hours, three pots of tea, one overturned chair. Then somebody draws a line through the field with a stick, crooked, round a molehill. Nobody wants to disturb the mole.
> “{parentname} would’ve liked that.” => He gives you the paper. “Then this is yours again,” he says. -> end ; vowkept:old ; voice:br+10 ; voice:main+8 ; standing+5 ; keep:saidowed ; log:You kept a promise that your parent had given.
# neither
They shout at each other until the baby wakes up, and then they shout more quietly. In the end you’ve got to decide it yourself after all.
> Give them your own field => He doesn’t know where to look. “A nose,” he says at last. “I said so.” -> end ; vowkept:old ; voice:br+10 ; ryo-4000 ; keep:saidowed ; log:You kept a promise that your parent had given.
> Leave it to the papers => The papers are right. That’s the only good thing that you can say about them. -> end ; vowbroken:old ; voice:main+5 ; keep:saidowed`},

{id:'roof',if:'carries.split&parted.2&!saidroof',w:{R:'seat_rebel'},t:'Two Roofs',p:'The river that you grew up next to',b:`
# water
As a child you were told: over there, those are the others. They’ve got your name. They’ve got your nose. On feast days you can hear them singing, and it’s the same song, only that they’ve got another second verse.
On the other bank somebody your age is skipping stones. One of them lands at your feet.
> Throw it back => It gets lost in the middle. The other one laughs. Then you try it together, from both sides, until two stones meet. It takes all afternoon. -> name
> Sing the second verse. Yours => There’s a pause. Then theirs comes back, and it fits underneath, as if it had been one song all along. -> name
> Go home. Those are the others => In the evening the stone’s in your pocket all the same. -> end ; keep:saidroof ; keep:stone
# name @R
Later {R} is sitting on the bank, much older than in the stories. “So you’re {parentname}’s,” {R.he} says. “Did {parentname} ever tell you who carried whose bed out of the house?”
> “No. You tell me.” => It’s another story than the one that you know. Not the opposite. Only the other half. -> ask ; voice:rebel+12
> “That we didn’t oil the gate.” => {^R} is silent. Then {R.he} laughs until {R.he} has to hold on to something. “That was mine! I said that!” -> ask ; voice:rebel+15
# ask
“We’re too old to come back,” says {R}. “We’d have to be right about something. But you two over there, with your stones…”
> “Then they’ll come. And you’ll come along to look after them.” -> home / not ; vote:home
> “Let’s leave it at the singing.” => You sing it every feast day from then on, both verses at once. Travellers think it’s an old custom. -> end ; keep:saidroof ; voice:rebel+8 ; happy+5 ; line:river=On feast days we sang both verses at once, one from each bank. ; log:The two halves of your clan sing together again.
# home
The hall says yes. It says it with so many hands that somebody knocks over a lamp.
They come across in one afternoon. {^R} is the last. In front of the gate {R.he} stops, takes a small can of oil out of {R.his} sleeve, and does the hinges first.
> Hold the gate for {R.him} => It doesn’t squeak. Everybody’s listening for it. -> end ; reunite ; standing+10 ; rep+5 ; happy+8 ; keep:saidroof ; line:river=The others came home. The first thing they did was to oil the gate. ; log:You brought back the half of your clan that your parent had lost.
# not
The hall says no, but only just, and it isn’t the old ones who say it loudest.
> Go to the river all the same => Somebody’s already there with a pocketful of stones. -> end ; keep:saidroof ; voice:rebel+8 ; friends:br+yt`}
]}
}});
