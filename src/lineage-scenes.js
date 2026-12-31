/* Your family across the generations (kind `lineage`, lineage.js).
   wish: what a child wants. turn: the decision, with or without you. work: what became of it. door: they come home, or they don't.
   kept: what an heir finds. third: what is left of it one generation later. K is the child. `will:50`: K decides, by its trust in you. */
ENGINE.pack('Your family',{lineage:{
wish:{title:'Your child',icon:'💭',scenes:[
{id:'healer',if:'wants.healer',t:'The Hospital under the Bed',i:'🌿',w:{K:'child'},p:'Your child’s room, by candlelight',b:`
# bed @K
There are eleven matchboxes under {K}’s bed, each with a bit of wool in it. In the first one there’s a beetle with a splint.
“Don’t breathe so loudly,” says {K}. “Number four’s only just gone to sleep.”
> Lie down on the floor and breathe quietly -> round
> “What’s wrong with number four?” => “She’s sad,” says {K}. “There’s nothing to be seen. That’s the hardest kind.” -> round ; bond:K+3
> “Beetles don’t belong in the house” => {^K} looks at you as if you’d said that about people. -> box
# box
“Where are they supposed to go, then?” {K.he} asks. {^K.he} isn’t being cheeky. {^K.he} really wants to know who’s responsible.
> “All right. Until they’re well.” -> round
> Carry the matchboxes outside => You find them again in the morning, in the kitchen, behind the rice. There are twelve now. -> end ; bond:K-5 ; notes:secret ; log:{^K} runs a hospital for beetles, and you aren’t supposed to know.
# round
You do the rounds together. {^K} has a list. Seven of them have got well and flown off. For two of them there’s a line through the number, and beside it, in very small writing, what {K.he}’d do differently.
> Read what it says beside the two lines => “Not so tight.” And beside the other: “Nothing. I stayed with him.” -> end ; bond:K+7 ; notes:list ; log:You did the rounds with {K}, from bed to bed, on your stomach.
> Show {K.him} how to tie a real splint => It takes you three tries, because the patient has six legs. {^K} only needs one. -> end ; bond:K+6 ; notes:taught ; log:You and {K} put a beetle’s leg in a splint.`},
{id:'maker',if:'wants.maker',t:'Forty-One Pieces',i:'🖋️',w:{K:'child'},p:'The kitchen floor',b:`
# floor @K
It used to be your alarm clock. Now it’s forty-one pieces, laid out on the floor by size.
“I wanted to know where it keeps the time,” says {K}. {^K.he} holds up a spring. “I think it’s in here. But it doesn’t like coming out.”
> Sit down on the floor -> together
> “And how do I get up tomorrow?” => “I’ll wake you,” says {K}. {^K.he} does, too. At four. {^K.he}’s been awake all night to be on time. -> together ; bond:K+3
> “Put that back together. Now.” => It takes until midnight. It runs again, and it’s faster than before. By how much, nobody can work out. -> end ; bond:K-3 ; notes:alone ; log:Since {K} mended the clock, the day has twenty-six hours in it.
# together
You put it together, the two of you. At the end it ticks, and there are three pieces left on the floor.
You look at each other.
> “It evidently didn’t need them” => {^K} keeps the three pieces in a tin. {^K.he} writes on it: NOT NECESSARY. It’s going to get very full, that tin. -> end ; bond:K+7 ; notes:tin ; log:You and {K} built a clock with three pieces fewer.
> “Then we do it again” => You find the place for two of them. The third one doesn’t belong to the clock at all. You’ve no idea what it belongs to. The next day the door handle comes off. -> end ; bond:K+6 ; notes:handle ; log:{^K} takes things apart. You’ve hidden the kettle.`},
{id:'quiet',if:'wants.quiet',t:'Something in the Jar',i:'🍞',w:{K:'child'},p:'Your child’s room',b:`
# jar @K
There’s a smell. You follow it as far as {K}’s bed, and under it stands a jar with a cloth over it. Something grey is bubbling in it.
“That’s Grandpa,” says {K}. “He needs flour every day. I’ve had him since the winter.”
> “Why’s he called Grandpa?” => “Because he’s old, and he puffs.” -> dough ; bond:K+3
> Smell it -> dough
> “You’re supposed to be practising throwing” => “I’ve practised,” says {K}. The board in the yard hasn’t got a single hole in it. -> board
# board
“I always throw next to it,” says {K} softly. “On purpose. The teacher thinks I can’t aim.”
> “And why next to it?” => {^K} shrugs. “What did the board do?” -> dough ; notes:aim ; bond:K+4
> “That stops now” => It does stop. From then on {K} hits. Every time, right in the middle, and with a face like somebody swallowing medicine. -> end ; bond:K-6 ; notes:forced ; log:{^K} hits the middle of the target every time now. {^K.he} hates it.
# dough
Out of a spoonful of Grandpa, some flour and a whole afternoon you get something round. It isn’t bread yet. It’s a very good stone.
{^K} breaks it in two on the edge of the table, and gives you the bigger half.
> Eat all of it => It takes you an hour and one tooth. “Next time more water,” says {K}, and writes it down. -> end ; bond:K+8 ; notes:ate ; happy+3 ; log:You ate the first bread that {K} ever made. All of it.
> Take a piece to the neighbour as well => She says thank you very politely. She uses it to hold her door open, for years. -> end ; bond:K+5 ; notes:door ; log:{^K} baked a doorstop.`},
{id:'road',if:'wants.road',t:'As Far as the River',i:'🧭',w:{K:'child'},p:'The village gate, late',b:`
# gate @K
The guard at the gate has got your child by the hood. “Third time this month,” he says. “Today it was the river.”
{^K} is wet as far as the knees, and beaming. “It goes on,” says {K.he}. “Behind the river. It just goes on!”
> “What’s there, then?” => A dog, a mill, a man with a wooden leg, and a hill with something behind it. {^K} counts it all off on {K.his} fingers. -> map ; bond:K+3
> Take {K.him} home without a word => The whole way back {K.he} walks half a step behind you, so that you don’t see {K.him} drawing. -> map
> “You don’t go out of that gate alone again” => “When does one get to be old enough, then?” asks {K}. You say a number. {^K} writes it on the wall over {K.his} bed. -> end ; bond:K-4 ; notes:number ; log:There’s a number on the wall over {K}’s bed. {^K.he} crosses out the days.
# map
On the back of {K.his} arithmetic book {K.he}’s drawn a map. The village is very small on it, a dot with a smoke cloud. The river’s thick and blue. After that the paper stops.
“Then I need more paper,” says {K}.
> Stick another sheet on -> hill
> Draw in a place you know => You draw a pass you once spent a night on. {^K} wants to know what one could hear there. Nobody’s ever asked you that. -> end ; bond:K+7 ; notes:pass ; log:You and {K} are drawing a map of everything.
# hill
On Sunday you go with {K.him} as far as the hill. Behind it there’s another hill.
You were afraid {K.he}’d be disappointed.
> Look at {K.his} face => {^K.he} looks as if somebody had given {K.him} a present, with another present inside. -> end ; bond:K+8 ; notes:hill ; happy+3 ; log:Behind the hill there’s another hill. {^K} has never been so happy.`},
{id:'blade',if:'wants.blade',t:'Two Hundred and Twelve',i:'⚔️',w:{K:'child'},p:'The yard, before breakfast',b:`
# yard @K
You wake up because something is hitting the fence. It’s been hitting it for a while. {^K} is standing outside in {K.his} nightclothes, with bloody knuckles.
“Two hundred and twelve,” says {K}. “Somebody in my class did two hundred.”
> Fetch a bucket of cold water -> hands
> “Your thumb’s in the wrong place” => {^K} looks at {K.his} thumb. Then at you. “Why didn’t you say so at ONE?” -> hands ; bond:K+3 ; notes:thumb
> “And if somebody does two hundred and thirteen?” => {^K} is already back at the fence. -> hands
# hands
{^K.He} holds {K.his} hands in the bucket and doesn’t pull a face. You can see that {K.he}’s practised that, too.
“When am I strong enough?” asks {K}.
> “What for?” => {^K} has to think about it. It surprises {K.him} that there’s an answer to that at all. -> end ; bond:K+6 ; notes:whatfor ; log:You asked {K} what {K.he} wants to be strong for. {^K.he}’s still thinking.
> “When you can stop at two hundred and eleven” => {^K} thinks that’s the stupidest thing you’ve ever said. {^K.he} thinks about it for a week. -> end ; bond:K+5 ; notes:stop ; log:{^K} did 212 blows, because somebody else did 200.
> “Never. Come on, I’ll show you” => You go on until it’s time for school. The fence doesn’t survive it. -> end ; bond:K+7 ; notes:more ; stat:taijutsu+1 ; log:You and {K} knocked the fence down before breakfast.`},
{id:'seat',if:'wants.seat',t:'The Treaty of the Back Yard',i:'📜',w:{K:'child'},p:'The back yard, under a sheet',b:`
# sheet @K
Nine children are sitting under your best sheet. There’s been a war in the street since Tuesday, about the swing. {^K} has put on your coat and is sitting in the middle.
“You can’t come in,” {K.he} tells you. “We’re just getting to the mornings.”
> Wait outside -> paper
> “That’s my coat” => “I know,” says {K}. “It helps.” -> paper
> Pull the sheet away => Nine children blink. The swing war lasts until the autumn. -> end ; bond:K-6 ; notes:sheet ; log:You broke up the peace talks in the back yard. There was still war in the street in October.
# paper
After an hour a piece of paper’s pushed out from under the sheet. Everybody gets a morning. The fat boy from number six, whom nobody wanted to have there, gets two, “because otherwise he’ll never sign”.
“Was that cheating?” asks {K} in the evening.
> “No. That was clever” => {^K} nods. {^K.he}’d thought so. {^K.he} only wanted to hear somebody say it. -> end ; bond:K+6 ; notes:clever ; log:{^K} ended the swing war with a piece of paper.
> “Did you tell the others about it?” => No. {^K} lies awake half the night. In the morning {K.he} calls everybody back under the sheet and tells them. It holds all the same. -> end ; bond:K+7 ; notes:honest ; log:{^K} told them about the second morning. The treaty held.`},
{id:'mask',if:'wants.mask',t:'Who Sits Where',i:'🎭',w:{K:'child'},p:'The noodle stand at the corner',b:`
# stand @K
“The man in brown isn’t eating,” says {K} behind {K.his} noodles. {^K.he} doesn’t point. “He’s ordered twice. And he always sits so that he can see the shoemaker’s door.”
You’ve sat here every Friday for a year, and you’ve never noticed the man in brown.
> Keep eating. “Since when?” -> friday
> Turn round => He’s gone. There are coins on the counter, exactly the right amount. “Now he knows,” says {K}. {^K.he} isn’t angry. {^K.he}’s making a note. -> end ; bond:K+2 ; notes:turned ; log:{^K} sees who isn’t eating. You turned round.
> “One doesn’t spy on people” => “I’m not spying,” says {K}. “I’m only here. Nobody asks what I see.” It sounds like something {K.he}’s been wanting to say for a long time. -> friday ; bond:K+3
# friday
“Since the second Friday.” {^K} has got it all in {K.his} head: the man, the door, the light on the first floor that goes on afterwards.
The next day the police pick somebody up. It says in the report that a neighbour noticed something.
> “That was you” => “It says a neighbour,” says {K}, and is very satisfied. -> end ; bond:K+6 ; notes:neighbour ; log:The police caught a thief because of a child with noodles. That isn’t in the report.
> “Weren’t you frightened?” => {^K} pushes {K.his} bowl over to you. It’s still full. “I haven’t eaten anything since the second Friday, either,” says {K}. -> end ; bond:K+8 ; notes:bowl ; log:{^K} sees everything. It costs {K.him} {K.his} appetite.`}]},

turn:{title:'Your child decides',icon:'🚪',scenes:[
{id:'healer',if:'wants.healer',t:'The Wrong Leg',i:'🌿',w:{K:'child'},p:'The hospital, back stairs',b:`
# stairs @K
{^K} was supposed to be fighting in a tournament today. Your seat was in the third row. Now you’ve found {K.him} on the hospital’s back stairs, with somebody else’s blood on {K.his} sleeves.
“I broke his leg,” says {K}. “In the first round. I heard it. And then I couldn’t stop myself, I set it. Everybody was shouting that I should go on fighting.”
> “And how is the leg?” => “Straight,” says {K}. For a moment {K.he} looks like somebody who’s won. -> ask ; bond:K+4
> “You forfeited” => “Yes,” says {K}. “I’d do it again at once.” -> ask
# ask
“They’d take me here. Tomorrow. But then I’d be off my team.” {^K} looks at the stairs. “I’ve already said yes. I wanted you to hear it from me[noted.secret:, not to find it behind the rice].”
> “Then go and wash your hands. They’ll need you clean.” => {^K} hugs you, sleeves and all. The coat’s ruined. -> end ; stands:with ; bond:K+8 ; log:{^K} left {K.his} team for the hospital.
> “First finish what you’ve started. Then the hospital.” -> later / now ; will:55
> “I’ve raised a fighter, not a bandage” => {^K} stands up. “You did raise me,” says {K}. “I wonder where I’ve got it from, then.” The door to the ward swings to and fro for a long time. -> end ; stands:against ; bond:K-14 ; log:{^K} went to the hospital without your blessing.
# later
“Until the exam in spring,” says {K}, after a while. “Because it’s you who’s asking. And because Riku can’t carry anybody.”
In spring {K.he} passes. {^K.he} takes off the vest the same evening and hangs it over your chair.
> Hang it in the cupboard => One never knows. {^K.he} puts it on again three times in {K.his} life, and each time it’s to carry somebody out of something. -> end ; stands:with ; bond:K+5 ; stat:willpower+1 ; log:{^K} finished with {K.his} team first, and then went to the hospital.
# now
“You’d say that in the spring, too,” says {K}. “There’s always something one has to finish first.” {^K.He} isn’t even angry. {^K.he}’s only got no time left.
> Let {K.him} go => You sit on the stairs for a while. A nurse asks if you’re waiting for somebody. -> end ; stands:alone ; bond:K-3 ; log:{^K} went to the hospital at once.`},
{id:'maker',if:'wants.maker',t:'The Hole in the Roof',i:'🖋️',w:{K:'child'},p:'What’s left of the shed',b:`
# shed @K
There’s sky where the shed’s roof was. {^K} is sitting underneath, with no eyebrows, and writing.
“It worked,” says {K}. “Only upwards.”
On the paper there’s a seal you’ve never seen before. It’s wrong in four places, and it’s beautiful.
> Look for the four places together -> talk ; bond:K+5
> “Were you alone in here?” => “I’d sent the cat out,” says {K}. {^K.he} really thought of that. {^K.he} didn’t think of {K.himself}. -> talk
# talk
“The archive’s looking for somebody,” says {K}. “One gets a table and a key, and nobody asks where one’s been at night. The Academy says I’m too young. You could sign.”
> Sign => They give {K.him} the table right at the back, under a stone ceiling. Somebody has told them about the shed. -> end ; stands:with ; bond:K+8 ; log:You signed, and {K} got a key to the archive.
> “When you can tell me what went wrong” -> knows / guess ; will:50
> “No more seals in my house” => {^K} nods. There are no more seals in your house. There are some under the bridge, in the old mill, and one day there’s no old mill. -> end ; stands:against ; bond:K-12 ; notes:mill ; log:{^K} isn’t allowed to write seals at home. The old mill has burned down.
# knows
{^K} takes a week. Then {K.he} puts eleven pages in front of you, and on the last one there’s only one sentence: “I didn’t ask anybody, because I was afraid of being told no.”
> Sign underneath => You sign the last page. Later you see it hanging over {K.his} table, framed. -> end ; stands:with ; bond:K+7 ; notes:pages ; log:{^K} wrote eleven pages about a hole in the roof. You signed the last one.
# guess
“I know what went wrong,” says {K}. “I need a table that isn’t in a shed.” The next day somebody else’s signature is on the form. The writing’s very like yours.
> Say nothing => You practise your signature that evening. {^K.His}’s is better. -> end ; stands:alone ; bond:K+1 ; notes:forged ; log:Somebody signed for {K} in your name. You let it stand.
> Take the form back to the archive => They keep {K.him} all the same. {^K} doesn’t speak to you until New Year. -> end ; stands:against ; bond:K-10 ; log:You reported {K}’s forged signature. The archive kept {K.him}.`},
{id:'quiet',if:'wants.quiet',t:'A Kunai on the Table',i:'🍞',w:{K:'child'},p:'The examination hall',b:`
# hall @K
They’ve sent for you, because nobody knows what to do. {^K} is sitting in the examination hall. Everybody else has gone. The kunai’s still lying on the table in front of {K.him}, exactly as they put it there four hours ago.
“{^K.He} won’t pick it up,” says the examiner. “{^K.he} isn’t being rude. {^K.he} just won’t.”
> Sit down in the empty seat beside {K.him} -> seat
> “Pick it up, and then we’ll go home” -> up / down ; will:70
# up
{^K} picks it up. {^K.he} holds it for as long as it takes the examiner to write PASSED. Then {K.he} puts it down again, very carefully, and looks at {K.his} hand.
“That was for you,” {K.he} says. “I haven’t got another one like that.”
> “I know” => You carry the headband home for {K.him}. Neither of you knows where to put it. -> end ; stands:alone ; bond:K-4 ; notes:passed ; log:{^K} passed the exam, once, for you.
# down
“No,” says {K}. It’s the first time {K.he}’s ever said it to you, and {K.he} says it as gently as if {K.he} were putting something down that could break.
> Sit down -> seat
# seat
It’s a very small chair. From down here the hall looks different.
“If I pick it up, then I can do it,” says {K}. “I know I can. [noted.forced:I always hit the middle.|I’m quite good, you know.] And then somebody’ll send me somewhere. I don’t want anybody to be dead because I’m good at something.”
> “Then leave it there” => You get up. {^K} gets up. The examiner asks what he’s supposed to write. “That {K.he} was here for four hours,” you say, “and that nobody could make {K.him}.” -> end ; stands:with ; bond:K+10 ; notes:left ; log:{^K} left the kunai on the table. You both went home.
> “And who’ll protect you?” => {^K} thinks about it honestly. “You did,” {K.he} says, “up to now. And I’ll make sure you get something to eat.” It’s a fair offer. -> end ; stands:with ; bond:K+7 ; log:{^K} isn’t going to be a shinobi. You’ve come to an agreement about supper.
> “In this family everybody has worn one” => {^K} looks at the kunai, and then at the headband on your forehead. “I know,” {K.he} says. “I counted who’s still there.” {^K.he} walks home by {K.himself}. -> end ; stands:against ; bond:K-15 ; log:{^K} left the kunai on the table, and you there with it.`},
{id:'road',if:'wants.road',t:'The Number on the Wall',i:'🧭',w:{K:'child'},p:'Your child’s room, five in the morning',b:`
# room @K
The bed’s made. That alone is suspicious. {^K} is sitting on it with a rucksack on {K.his} knees, and {K.his} boots are already done up.
“There’s a caravan,” says {K}. “It leaves at six. I was going to write you a letter, but I didn’t get past ‘Dear’.”
[noted.number:On the wall all the days are crossed out. It’s the number you said yourself.|]
> “Where to?” => “I don’t know,” says {K}, and beams like somebody who’s wet as far as the knees. -> pack ; bond:K+3
> Take the rucksack off {K.his} knees -> pack
> “You’re staying here” -> stays / goes ; will:65
# pack
You unpack it. Four books, a stone, no socks. {^K} watches you pack it again, properly this time, and doesn’t say anything, and you can hear {K.him} understanding what that means.
> Put your own compass in, right at the bottom => Months later there’s a parcel with sand in it, and a note: “Found it. In the desert. I sat down and cried, and then I knew which way was north.” -> end ; stands:with ; bond:K+10 ; notes:compass ; log:{^K} left with the caravan at six. You packed the socks.
> “A letter from every place. Even if it’s only ‘Dear’.” => There are forty-three letters in the end. On eleven of them it really only says “Dear”. -> end ; stands:with ; bond:K+8 ; notes:letters ; log:{^K} left with the caravan. {^K.he} writes.
# stays
{^K} listens to the caravan going by, until the last bell. Then {K.he} takes off {K.his} boots.
“One more year,” says {K}. “Because you’re frightened. Not because I am.”
> “Yes,” you say. “I’m frightened.” => Nobody’s ever said that to {K.him}. You spend the year walking to every place that’s a day away. In the spring you take {K.him} to the gate yourself. -> end ; stands:with ; bond:K+8 ; heal+3 ; log:{^K} stayed for one more year, because you were frightened. Then you took {K.him} to the gate.
# goes
“I wasn’t asking,” says {K}. {^K.he} gives you a kiss on the forehead, as if you were the child, and climbs out of the window. The door would have been open.
> Run to the gate => You get there when the last cart’s going through. {^K} is sitting on the back with {K.his} legs dangling. {^K.he} waves until you can’t see {K.him} any more, and probably longer. -> end ; stands:alone ; bond:K+2 ; log:{^K} climbed out of the window and went with the caravan.
> Shut the window => It’s cold in the room. The bed stays made. -> end ; stands:against ; bond:K-12 ; log:{^K} climbed out of the window. You shut it.`},
{id:'blade',if:'wants.blade',t:'Somebody Else’s Teeth',i:'⚔️',w:{K:'child'},p:'The police station',b:`
# cell @K
“Four against one,” says the policeman. He sounds impressed, and he’s trying not to. “The four are in the hospital.”
{^K} is sitting on the bench in the cell. There’s a tooth in {K.his} hand. It isn’t one of {K.his}.
> “Whose is that?” => “I don’t know,” says {K}. {^K.he} looks at it. “I stopped knowing who was who.” -> why ; notes:lost
> “What did they do?” => “They said I was only strong because of you.” -> why
# why
“I’d won already,” says {K}. “After the second one. I noticed it. And I went on, because it felt so good.” {^K.he} looks up. “[noted.whatfor:You asked me once what for. I think it was for that.|I want to join the assault corps. They need somebody like that.]”
> Go into the cell and shut the door behind you -> bench
> “Outside. In the yard. Now.” -> fair / hard ; fight:K|spar|B
> “Then you’re not my child” => {^K} nods slowly, as if {K.he}’d been expecting it. “Good,” says {K}. “Then nobody can say it any more.” {^K.he} signs up the same evening, under {K.his} first name only. -> end ; stands:against ; bond:K-18 ; log:{^K} signed up with the assault corps. {^K.he} left out {K.his} surname.
# bench
You sit there until it’s light. You tell {K.him} about a time when you didn’t stop, either. You’ve never told anybody.
> “It doesn’t go away. One gets quicker at noticing.” => “How quick are you?” asks {K}. “By the second one,” you say. “On good days.” {^K} puts the tooth on the windowsill. In the morning {K.he} takes it to the hospital, together with an apology that doesn’t contain the word “but”. -> end ; stands:with ; bond:K+10 ; notes:tooth ; heal+4 ; log:You spent a night in a cell with {K}, on the right side of the door.
# fair
You win, just. {^K} is lying on {K.his} back in the yard of the police station and laughing with a bloody mouth.
“You stopped,” {K.he} says. “I was wide open, and you stopped.”
> “That’s the difficult part. The rest’s only arms.” => {^K.he} joins the assault corps. The first thing {K.he}’s known for is that {K.his} enemies wake up again. -> end ; stands:with ; bond:K+8 ; notes:stops ; log:You showed {K} where to stop.
# hard
{^K} is standing over you with {K.his} fist up. Everything’s very quiet. The policeman has dropped his cup.
The fist doesn’t come.
> “There,” you say from the ground. “That’s how it goes.” => {^K} helps you up. {^K.His} hand’s shaking, and yours is, too. -> end ; stands:with ; bond:K+8 ; notes:stops ; hp-8 ; log:{^K} is stronger than you are now, and {K.he} knows where to stop.`},
{id:'seat',if:'wants.seat',t:'A Speech in the Wrong Room',i:'📜',w:{K:'child'},p:'The council chamber',b:`
# room @K
They only wanted {K.him} to serve the tea. Now {K} is standing in front of the council with the pot in {K.his} hand, and has been talking for six minutes.
It’s about the orphans’ winter money. {^K.he} knows how much it is per head. {^K.he} knows it better than the man whose job it is.
> Stay by the door and listen -> after
> Clear your throat => {^K} hears it. {^K.he} goes red, and gets louder. -> after ; bond:K-2
# after
At the end nobody says anything. Then the oldest of them holds out his cup, and {K} pours. That’s all. On Monday it’s in the minutes that the winter money goes up.
“They want me in the secretary’s office,” says {K} on the way home. “It’s the lowest desk there is. I’d never be a jōnin.”
> “From the lowest desk one sees everybody’s shoes” => {^K} laughs. {^K.he}’s remembering it. Years later {K.he} says it to somebody else and doesn’t mention who it’s from. -> end ; stands:with ; bond:K+8 ; notes:shoes ; log:{^K} spilled no tea and changed the winter money.
> “They’ll use you until you stop being inconvenient” -> careful / proud ; will:50
> “You made us look ridiculous” => “I made us look at something,” says {K}. {^K.he} walks on the other side of the street for the rest of the way. -> end ; stands:against ; bond:K-13 ; log:{^K} went to the council’s lowest desk. You thought it was ridiculous.
# careful
“I know,” says {K}. “That’s why I need somebody who tells me when I’ve stopped.” {^K.he} looks at you from the side. “Every New Year. Be honest.”
> “Every New Year” => You keep it up for as long as you both live. Twice you have to say yes. {^K.he} doesn’t speak to you for a week, both times, and then {K.he} changes something. -> end ; stands:with ; bond:K+10 ; notes:newyear ; log:Every New Year {K} asks you if {K.he}’s still inconvenient.
# proud
“You think I’m stupid,” says {K}. “No,” you say. “I think they’re clever.” But {K.he}’s already gone on ahead.
> Let {K.him} go on ahead => {^K.he}’s right, by the way. And so are you. It takes ten years until you both know it. -> end ; stands:alone ; bond:K-3 ; log:{^K} went to the council’s lowest desk.`},
{id:'mask',if:'wants.mask',t:'A Chair That’s Still Warm',i:'🎭',w:{K:'child'},p:'Your own kitchen, at night',b:`
# kitchen @K
Somebody’s been sitting in your kitchen. The chair’s warm. There’s a cup on the table, washed, but in the wrong place.
{^K} is standing at the window in the dark. “They asked me,” {K.he} says. “I’m not allowed to tell you who. So I’m telling you that I’m not allowed to tell you.”
> Put the cup back in its place => “A porcelain face,” you say. “And no name.” {^K} doesn’t say anything. It’s the first thing they teach one. -> say
> “How did he drink his tea?” => “She,” says {K}, and bites {K.his} lip. Then you both have to laugh, and it’s the last time you ever catch {K.him} out. -> say ; bond:K+4
# say
“I’m good at it,” says {K}. “I see what’s going to happen, and then I have to watch it. If I went there, I could be standing in the right place beforehand.”
> “Then learn one more thing: how to come home” => You agree on a sign. If {K.he}’s been there, a cup stands in the wrong place. {^K.he} never says a word about anything. But the cup moves. -> end ; stands:with ; bond:K+9 ; notes:cup ; log:You and {K} have a cup that moves.
> “Not while I’m alive” -> waits / gone ; will:75
> “They eat children like you” => “I know,” says {K}. “I looked it up.” In the morning the room’s empty. In the drawer there’s a certificate saying that {K} is travelling in the south for {K.his} health. It’s got a real stamp. -> end ; stands:against ; bond:K-10 ; log:{^K} is in the south for {K.his} health. That’s what it says on the paper.
# waits
{^K} looks at you for a long time. {^K.he} sees everything, and this too. “All right,” {K.he} says. “Then I’ll wait. But you’ll have to do something in return. You’ll have to stay alive for it.”
> “That’s blackmail” => “Yes,” says {K}. “I’m good at it.” Two years later you’re the one who puts the cup on the table and says: “Tell her she can come back.” -> end ; stands:with ; bond:K+9 ; notes:cup ; hp+5 ; log:{^K} waited, because you asked. Then you put the cup out yourself.
# gone
“I thought you’d say that,” says {K}. “I only wanted to have asked.” You look at the cup for one second. When you look up, the window’s open, and the curtain isn’t even moving.
> Leave the window open => It stays open the whole summer. Now and then a cup is standing in the wrong place. -> end ; stands:alone ; bond:K+1 ; notes:cup ; log:{^K} went where one has no name. The window stays open.`}]},

work:{title:'What became of it',icon:'🏠',scenes:[
{id:'healer',if:'wants.healer',t:'Number Twelve',i:'🌿',w:{K:'child'},p:'The hospital, ward two, night',b:`
# ward @K
There are eleven beds on ward two. {^K} does the rounds with a list. {^K.he} doesn’t notice you at first. In front of the last bed {K.he} stands for a long time, and then draws a line through a number.
[noted.list:You know what’s written beside it, very small. You don’t have to read it.|Beside it {K.he} writes something, very small.]
> Wait until {K.he} looks up -> tea
> Go up to {K.him} => {^K} doesn’t start. {^K.he} only leans against you, for as long as it takes to breathe in and out. Then somebody calls. -> tea ; bond:K+4
# tea
At four in the morning {K.he} has a break of nine minutes. [stood.against:“You’ve never been here before,” says {K}. {^K.he} says it like somebody reading out a temperature.|“You’ve got nine minutes,” says {K}. “Eight.”]
> ?stood.against| “I was wrong about the bandage” => {^K} drinks {K.his} tea. {^K.he} takes all of the nine minutes for the answer. “I kept the coat,” {K.he} says then. “The one from the tournament. I thought, one day {S}’ll want it back.” -> end ; stands:with ; calling:healer ; bond:K+18 ; heal+5 ; log:You told {K} that you’d been wrong, at four in the morning, on ward two.
> “Show me your list” => There are seven hundred and forty names on it. For most of them there’s only a tick. {^K} knows all of them. -> end ; calling:healer ; bond:K+7 ; log:{^K} has a ward of {K.his} own.
> “Come home. You’re making yourself ill.” -> rest / stays ; will:60
# rest
{^K} looks at the list. Then {K.he} gives it to the nurse. “Number four’s only sad,” {K.he} says. “Somebody ought to sit with her.”
{^K.he} sleeps for sixteen hours on your sofa, with {K.his} shoes on.
> Take off {K.his} shoes => From now on {K.he} comes on Sundays. The hospital doesn’t collapse. That was new to {K.him}. -> end ; calling:healer ; bond:K+9 ; notes:sundays ; log:{^K} sleeps on your sofa on Sundays.
# stays
“If I sit down now, I shan’t get up again,” says {K}, and gets up. There’s half a minute left.
> Sit down with number four => You stay until it’s light. She tells you about her garden. {^K} walks past twice and says nothing, and the second time {K.he} puts a blanket over your knees. -> end ; calling:healer ; bond:K+6 ; log:You sat with number four on {K}’s ward.`},
{id:'maker',if:'wants.maker',t:'Not Necessary',i:'🖋️',w:{K:'child'},p:'The archive, under a stone ceiling',b:`
# table @K
“Don’t touch the blue one,” says {K} without looking up. “And not the one beside it, either. In fact, put your hands in your pockets.”
It looks as if somebody had taken a library apart to see where it keeps the words. [noted.tin:On the shelf there’s a tin. NOT NECESSARY. It’s full.|]
> Hands in your pockets -> seal
> Touch the blue one => It’s only ink. Your finger stays blue until the summer. “There’s always somebody,” says {K} happily, and makes a mark on a list. -> seal ; bond:K+3
# seal
“I’ve worked something out,” says {K}. “I want to show you before I show it to anybody. If it’s good, then they’ll want to have it. For the war. If it isn’t good, then I’ll need a new ceiling.”
> “What does it do, if nobody’s fighting?” => {^K} stares at you. Then {K.he} crosses out half the page and writes something new underneath, very fast. You sit there for another two hours. {^K.he}’s forgotten you. You haven’t been this happy in a long time. -> end ; calling:maker ; bond:K+9 ; notes:peace ; happy+4 ; log:{^K} is inventing something that isn’t for the war.
> “Show me” => It’s so bright that you see your own bones. The ceiling holds. “Good, isn’t it?” says {K} in the dark. -> end ; calling:maker ; bond:K+7 ; stat:ninjutsu+1 ; log:{^K} showed you something before anybody else. You’ve got your eyebrows back.
> ?stood.against| “I should have given you the shed” => “I’d have blown it up, too,” says {K}. {^K.he} pushes a chair over to you with {K.his} foot. There’s dust on it. It’s been standing there for years, beside {K.his}. -> end ; stands:with ; calling:maker ; bond:K+17 ; log:There’s been a chair for you beside {K}’s table for years.`},
{id:'quiet',if:'wants.quiet',t:'The Shop at the Corner',i:'🍞',w:{K:'child'},p:'A new shop, before it opens',b:`
# shop @K
There’s no sign over the door yet. Inside it’s warm. On the shelf behind the counter there’s a jar with a cloth over it, and it’s bubbling.
“He’s older than some genin now,” says {K}. “Every loaf in here’s got a bit of Grandpa in it.”
> “What’ll you call it?” -> sign
> Buy the first loaf => {^K} won’t take any money. You leave it under the plate. In the evening it’s in your coat pocket, wrapped in paper, with a roll. -> sign ; bond:K+4
# sign
{^K} turns the empty sign over in {K.his} hands. “People say it’s a shame,” says {K}. “With that name. They ask what they say to it at home.”
> Paint the sign yourself: your family’s name, in big letters => It’s crooked. In the first week people come because of the name. After that they come because of the rolls, and one day somebody asks you in the street whether you’re related to the baker. -> end ; calling:quiet ; stands:with ; bond:K+12 ; happy+5 ; log:Your family’s name is over a bakery. You painted it yourself.
> “What do YOU say to it?” => “That nobody’s ever died of my rolls,” says {K}. {^K.he} thinks. “Nearly nobody. There was the first one.” [noted.ate:You hold your jaw. It still hurts when the weather changes.|] -> end ; calling:quiet ; bond:K+8 ; log:{^K} has opened a bakery.
> Say that it is a shame => {^K} goes on polishing the counter. “We open at six,” {K.he} says. “For everybody. For you, too.” -> end ; calling:quiet ; stands:against ; bond:K-9 ; log:{^K} has opened a bakery. You weren’t there at six.
> ?stood.against| “I counted, too,” you say. “Who’s still there.” => {^K} puts the cloth down. “And?” {^K.he} asks. “You’re right,” you say. It’s warm, and it smells good, and neither of you says anything for a long time. -> end ; calling:quiet ; stands:with ; bond:K+20 ; heal+6 ; log:You told {K} that {K.he}’d been right about the kunai.`},
{id:'road',if:'wants.road',t:'A Stranger with Your Nose',i:'🧭',w:{K:'child'},p:'The village gate, at noon',b:`
# gate @K
There’s somebody at the gate in a coat from another country. The guard wants to see papers. The stranger’s got seven different ones, and all of them are real.
“You’ve gone grey,” says {K}. {^K.he}’s got a scar over the eyebrow and laughs with teeth that you know.
> Hug {K.him} -> bench
> “Your socks?” => {^K} pulls up a trouser leg. There’s hardly any sock left, but it’s the same one. -> bench ; bond:K+5
# bench
[noted.compass:{^K.he} puts your compass on the table. The glass has a crack in it. “It’s been in the sea,” says {K}. “Twice.”|{^K} empties {K.his} pockets on to the table: a shell, a tooth, a button with a coat of arms.] [noted.letters:You put the forty-three letters beside it.|]
“I’m not staying,” says {K} quickly. “I only wanted to say it at once, so that you don’t have to wait for it the whole evening.”
> “Then tell it quickly” => It isn’t quick. {^K} knows people everywhere: a customs officer in Suna who’ll look the other way, a cook in Kiri who hears everything. At some point you notice that it’s a net, and that your village is hanging in it. -> end ; calling:road ; bond:K+8 ; log:{^K} was home for one night. {^K.he} knows somebody everywhere.
> “You could stay for once” -> winter / off ; will:70
> ?stood.against| Open the window in {K.his} room => You haven’t opened it since. It sticks. You need a shoulder, and then two, and suddenly {K} is standing beside you and pushing. -> end ; stands:with ; calling:road ; bond:K+16 ; heal+4 ; log:You and {K} got the window open again.
# winter
{^K} stays for the winter. {^K.he} mends the gutter and tells the neighbours’ children lies about the sea. In March there’s a rucksack in the hall. You packed it.
> “Behind the hill there’s another hill” => “I checked,” says {K}. “You’re right.” -> end ; calling:road ; bond:K+10 ; notes:winters ; happy+4 ; log:{^K} spends the winters at home.
# off
“I could,” says {K}. “But then I’d be somebody who’s staying because of you. And you’d notice.” {^K.he} leaves you the shell.
> Hold it to your ear => One can hear what it was like there. Nobody but {K} ever wanted to know that. -> end ; calling:road ; bond:K+4 ; log:{^K} went on. {^K.he} left you a shell.`},
{id:'blade',if:'wants.blade',t:'The One They Send First',i:'⚔️',w:{K:'child'},p:'A field with too much smoke',b:`
# field @K
They’ve called you because {K} won’t come back. It’s been over for an hour. {^K.he}’s still standing at the front, alone, with {K.his} back to everybody, in case somebody else comes.
> Go and stand beside {K.him} -> front
> Shout {K.his} name => {^K.he} lifts one hand. “In a moment.” That’s what {K.he} said an hour ago, too. -> front
# front
From close up you can see that {K.he}’s been hit in three places. [noted.stops:In front of {K.him} seven men are lying in the grass. All of them are breathing.|In front of {K.him} there are seven men lying in the grass. You don’t look too closely.]
“If I turn round, it’s over,” says {K}. “And then I’m just somebody whose arm hurts.”
> Turn round first => After a while you hear {K.him} do it, too. {^K.he} leans on you, all of {K.his} weight, and it’s a lot. -> end ; calling:blade ; bond:K+9 ; log:You stood at the front with {K} until {K.he} could turn round.
> “[noted.whatfor:Have you found out what for?|How many was that?]” => [noted.whatfor:“So that the others are allowed to be frightened,” says {K}. {^K.he}’s had the answer for years. {^K.he} was only waiting for you to ask again.|“I don’t count any more,” says {K}. {^K.he} looks at {K.his} knuckles. “Since the fence.”] -> end ; calling:blade ; bond:K+8 ; log:They send {K} first. Now you know why {K.he} goes.
> ?stood.against| “Come, my child” => {^K} still doesn’t turn round. But {K.his} shoulders are shaking. “Say it again,” {K.he} says. You say it all the way home. -> end ; stands:with ; calling:blade ; bond:K+20 ; heal+5 ; log:You called {K} your child again, in front of everybody.
> Give {K.him} an order to come back => {^K.he} obeys. {^K.he}’s a very good soldier. You realise that you’d rather have had an argument. -> end ; calling:blade ; bond:K-2 ; log:{^K} came back from the front, because it was an order.`},
{id:'seat',if:'wants.seat',t:'Your Name Is on the List',i:'📜',w:{K:'child'},p:'The secretary’s office, after hours',b:`
# office @K
{^K} no longer has the lowest desk. There’s a list on it, and {K} has put {K.his} hand flat over the lower half before you came in.
“It’s about who still gets money from the village for old injuries,” says {K}. “We have to cut a third. I made the rules myself, so that it’s fair.” {^K.he} takes {K.his} hand away. “You’re out.”
> “Are the rules fair?” => “Yes,” says {K} miserably. “I’ve worked it through nine times.” -> choose ; bond:K+5
> “Then change them” -> choose
# choose
[noted.newyear:It isn’t New Year yet. {^K} asks all the same: “Am I still inconvenient?”|It’s so quiet that you can hear the ink drying.]
> “Cross me out” => {^K} does it. The line isn’t quite straight. The next day it’s all over the office that {K} crossed out {K.his} own family, and nobody argues with the list. -> end ; calling:seat ; bond:K+12 ; ryo-400 ; rep+4 ; notes:fair ; log:{^K} crossed your name off the list. You asked {K.him} to.
> “Everybody does it once” -> bends / holds ; will:80
> ?stood.against| “This doesn’t look ridiculous” => {^K} doesn’t look up. “No,” {K.he} says. A drop falls on the list, and {K.he} blots it very carefully with the sleeve. “It’s taken you nine years.” -> end ; stands:with ; calling:seat ; bond:K+17 ; log:It took you nine years to say it. {^K} had counted.
# bends
{^K} writes your name back in. {^K.he} does it because it’s you, and you both know it. Nobody ever finds out.
From that day on {K} never asks you again if {K.he}’s still inconvenient.
> Take the money => It’s four hundred ryō a year. You’ve never had more expensive money. -> end ; calling:seat ; bond:K-5 ; ryo+400 ; notes:bent ; trauma+3 ; log:{^K} bent a rule for you.
# holds
“No,” says {K}. “Not even once.” {^K.he}’s white in the face. “You taught me that, by the way. I don’t know if you still remember.”
> You do remember => You go home without the money and rather proud. In the evening there’s a bag of coal in front of your door. Paid for by {K.himself}, there’s a receipt. -> end ; calling:seat ; bond:K+8 ; notes:fair ; log:{^K} didn’t bend the rule for you. {^K.he} sent coal.`},
{id:'mask',if:'wants.mask',t:'The Cup',i:'🎭',w:{K:'child'},p:'Your kitchen, half past three',b:`
# kitchen @K
A noise. You go downstairs. There’s nobody in the kitchen. [noted.cup:But all the cups are standing in the wrong place. All of them.|But there’s blood on the windowsill, wiped up, only not quite.]
Under the table there’s somebody with a white face, and the face has a crack in it.
> Lie down on the floor beside {K.him} -> under
> “Take that thing off” => “I can’t,” says {K}’s voice. “If I take it off, then it was me.” -> under
# under
You mustn’t ask. {^K} mustn’t say. So for a long time you both look at the underside of the table. Somebody once drew a snail there. It was {K}, at four.
“I was standing in the right place beforehand,” says the mask at last. “It happened all the same.”
> “How many did you get out?” => A long silence. “Nine,” says {K}. “There were ten.” You count up to nine, out loud, slowly, and then again, until {K.he}’s asleep. -> end ; calling:mask ; bond:K+11 ; notes:nine ; log:Somebody slept under your kitchen table. You never saw a face.
> Take the mask off {K.him} yourself => Underneath there’s only your child. {^K.he} looks at you as if {K.he}’d been away for years. Perhaps {K.he} was. -> end ; calling:mask ; bond:K+9 ; heal+3 ; log:You took something off somebody. That’s all that can be said about it.
> ?stood.against| “In the south for your health, then” => Something under the mask snorts. It turns into a laugh, and then into something else. “The climate’s dreadful,” says {K}. -> end ; stands:with ; calling:mask ; bond:K+17 ; log:{^K} is back from the south.
> “Leave it. Come home, for good.” -> home / back ; will:85
# home
The mask lies on the table until it’s light. Then {K} puts it on the stove, and it makes a small noise, like a cup.
“And what do I do now?” asks {K}. “I can’t do anything else.”
> “You can see who isn’t eating” => {^K.he} starts in the kitchen of the orphanage. Nobody there ever has to say that they’re hungry. -> end ; calling:quiet ; stands:with ; bond:K+10 ; log:{^K} has come home for good. {^K.he} sees who isn’t eating.
# back
“Somebody has to stand there,” says {K}, and gets up. {^K.he} puts the cups back, every one of them in its place. All but one.
> Leave that one where it is -> end ; calling:mask ; bond:K+5 ; log:One cup in your kitchen stands in the wrong place, and nobody’s to touch it.`}]},

door:{title:'Grown up',icon:'🚪',scenes:[
{id:'new',if:'hasnew',t:'Better Than Yours',i:'🧬',w:{K:'child'},p:'The yard behind your house',b:`
# yard @K
“Stand over there,” says {K}. “No, further away.” {^K.he}’s got the look you know from the shed roof. “It’s {oldjutsu}. I’ve only changed one thing.”
It’s called {newjutsu}. It’s what you know, and then in the middle it does something you’d never have thought of in all your life.
> “Do it again. Slowly.” => {^K} does it again. Slowly. And again. {^K.he} takes your wrist and turns it a little further to the left, exactly as somebody once did with yours. -> learn ; bond:K+4
> “The old one was good enough” => “The old one was good,” says {K}. “It’s still there. I haven’t taken it away from you.” -> learn
# learn
It gets dark. Your fingers hurt. You’re the worst pupil {K}’s ever had, and {K.he} tells you so.
> Go on until you can do it => And there it is. It’s got your hands and {K}’s idea. “Now it’s ours,” says {K}. -> end ; learnnew ; bond:K+8 ; happy+5 ; log:{^K} taught you {newjutsu}. It was made out of {oldjutsu}.
> “Keep this one for yourself” => {^K} thinks about it. “I’ll write it down for the next ones,” {K.he} says. “With your name at the top, and mine underneath.” -> end ; bond:K+6 ; log:{^K} made {newjutsu} out of {oldjutsu}. Your name’s at the top.`},
{id:'cold',if:'stood.against&!doors.2',t:'The Other Side of the Street',i:'🚪',w:{K:'child'},p:'The market',b:`
# market @K
You see {K.him} first. {^K.he}’s standing at the fish stall, and {K.he}’s got your way of not trusting fish. You haven’t spoken since you said it.
{^K.he} looks up. The street’s four steps wide.
> Go over there -> four
> Wait to see if {K.he} comes -> comes / passes ; will:40
# comes
{^K.he} comes. {^K.he} stops in the middle of the street, with carts on both sides.
“This is half,” says {K}.
> Go the other half -> four
# passes
{^K} pays for {K.his} fish. {^K.he} nods to you, the way one nods to somebody from the same street, and goes.
> Buy the same fish => It’s bad. {^K.he} noticed, and bought it all the same, because the woman at the stall has got three children. You hear that later. -> end ; bond:K+2 ; log:You saw {K} at the market. {^K.he} nodded.
# four
Now you’re standing in front of each other, and neither of you has prepared anything.
> “I said something back then. It was wrong.” => “Which bit?” asks {K}. {^K.he} means it. You go through the whole conversation once more, sentence by sentence, in the middle of the market, and you take back about half of it. {^K} takes back two. -> end ; stands:with ; bond:K+18 ; heal+5 ; log:You took it back, in the middle of the market. {^K} took something back, too.
> “You look thin” => “I look like you,” says {K}. It’s a beginning. {^K.he} takes half the fish out of the paper and gives it to you. -> end ; bond:K+8 ; log:{^K} gave you half a fish.
> “Have you come to your senses?” => {^K} looks at you for a long time. “I had hoped it was the fish,” {K.he} says, “that smelled like that.” -> end ; bond:K-8 ; log:You and {K} met at the market. It didn’t help.`},
{id:'visit',if:'!stood.against&!doors.1',t:'The Old Bed',i:'🏠',w:{K:'child'},p:'The room that used to be your child’s',b:`
# room @K
{^K} is standing in {K.his} old room and hitting {K.his} head on the lamp. {^K.he}’s been hitting {K.his} head on it for years. Nobody ever hangs it higher.
“You’ve kept everything,” says {K}. [noted.number:The number’s still on the wall.|][noted.list:In the drawer there’s a matchbox with some wool in it.|][noted.neighbour:On the windowsill there’s a noodle bowl.|]
> “I wanted to clear up” => “Since when?” asks {K}. “For eleven years,” you say. -> talk ; bond:K+3
> Sit down on the bed beside {K.him} -> talk
# talk
It creaks. You’re both far too heavy for it.
“Did you ever wish that I’d turned out differently?” asks {K}. {^K.he} looks at the lamp while {K.he}’s asking.
> “Yes. Once. For about a week.” => “Which week?” asks {K} at once. You tell {K.him}. {^K.he} nods. “I did, too,” {K.he} says. “The same one.” -> end ; bond:K+10 ; notes:honest ; heal+4 ; log:You and {K} each once wished for somebody else. It was the same week.
> “Hang the lamp higher, then you’ll know” => {^K} stands up and unhooks it. On the wall behind it there’s a pencil mark for every year. The last one’s just below the hook. You couldn’t reach any higher. -> end ; bond:K+9 ; happy+5 ; log:Behind the lamp in {K}’s room there are pencil marks.
> “No” => “That was quick,” says {K}. {^K.he} doesn’t believe you. But {K.he}’s glad that you didn’t need to think about it. -> end ; bond:K+5 ; log:{^K} was home. {^K.he} hit {K.his} head on the lamp.`},
{id:'later',if:'!stood.against&doors.1&!doors.2',t:'Who Carries Whom',i:'🧺',w:{K:'child'},p:'The steps up to the shrine',b:`
# steps @K
There are two hundred steps. At a hundred and forty you’re suddenly very interested in the view.
“I need a rest,” says {K}. {^K.he} isn’t even breathing hard.
> “You’re lying” => “Yes,” says {K}. {^K.he} sits down all the same. -> sit ; bond:K+4
> Sit down gratefully -> sit
# sit
From here one can see the whole village. {^K} shows you where {K.he} fell out of a tree. You didn’t know about that. {^K} counts up eleven more things you didn’t know about.
“And now you,” says {K}.
> Tell {K.him} something nobody knows => It’s about the time before {K.he} was born, and it isn’t to your credit. {^K} listens to all of it. “I’d always thought you’d come into the world like that,” {K.he} says. “Finished.” -> end ; bond:K+10 ; heal+6 ; mark:told ; log:You told {K} something on the steps to the shrine that nobody else knows.
> “When I can’t manage the steps any more” => “Then I’ll carry you,” says {K}. “I’ve already tried it out. With a sack of rice. You’re about a sack and a half.” -> end ; bond:K+8 ; happy+5 ; log:{^K} has worked out how much you weigh in rice.`}]},

kept:{title:'What’s left of them',icon:'🗝️',scenes:[
{id:'mine',if:'dreamt.any&age.14.45',t:'What You Wanted Once',i:'💭',p:'Your old hiding place',b:`
# box
You find the box when you’re looking for something else. It’s got your childhood in it. It smells of dust and apples. Back then you wanted {dream}. You’d have bitten anybody who said that it would pass.
[dreamt.quiet:There’s a dry grey crust in a jar. With a bit of water it might even come to life again.|][dreamt.blade:There’s a splinter from a fence.|][dreamt.road:There’s a map in there. After the river the paper stops.|][dreamt.maker:There are three pieces of a clock.|][dreamt.healer:There’s a matchbox with wool in it.|][dreamt.seat:There’s a treaty about a swing. Nine people signed it.|][dreamt.mask:There’s a list of who sat where, every Friday.|]
> “It hasn’t passed” => You put the box on the shelf, where everybody can see it. In your next free hour you begin, badly, and very happily. -> end ; mark:dream ; happy+8 ; stat:willpower+2 ; log:You found the box again. It hasn’t passed.
> Put it back. You’ve become somebody else. => You’ve become somebody quite good, actually. But you put it back so that one of the next ones will find it. -> end ; heal+4 ; xp+60 ; log:You found your old box, and hid it again for somebody else.
> ?forewas.living| Take it to {ancestor} => {^ancestor} takes one thing after the other out of the box, without a word. “I always thought somebody had talked you out of it,” {ancestor} says at last. “I only never found out who.” It gets very late. -> end ; happy+5 ; heal+5 ; log:You showed {ancestor} the box.`},
{id:'word',if:'owes',hot:true,t:'Somebody Else’s Word',i:'🎗️',w:{C:'creditor'},p:'Your front door',b:`
# door @C
{^C} is standing in front of your door and isn’t sure if {C.he} should have knocked.
“It’s about {ancestor},” says {C}. “There was something. {promise}. That was the agreement.” {^C.he} raises both hands. “You don’t owe me anything. I only wanted to have said it out loud to somebody with that name.”
> “Come in. What exactly was said?” => {^C} remembers every word. You realise that {C.he} has been carrying this about for years, very carefully, like a full bowl. -> table
> “Why now?” => “Because I heard you laugh in the street,” says {C}. “I turned round. I thought it was {ancestor}.” -> table ; bond:C+3
# table
The tea gets cold while you’re thinking. {^C} doesn’t hurry you. {^C.he}’s had practice at waiting.
> “Then I’ll do it” => It takes you the whole autumn. When it’s done, {C} says nothing at all, but bows, much too low, and it isn’t only meant for you. -> end ; wordkept:yes ; rep+3 ; standing+3 ; mark:word ; log:You kept a promise that {ancestor} had given.
> “I can’t do that. But I can do something else.” => You offer something smaller, and you say honestly that it’s smaller. {^C} thinks about it, and then you shake hands. It’s a new agreement. It’s got your name on it. -> end ; wordkept:yes ; bond:C+2 ; log:You made something new out of {ancestor}’s old promise.
> “{^ancestor}’s promises were {ancestor}’s” => “Yes,” says {C}. “That’s what I told myself on the way here, too.” {^C.he} shuts the garden gate very quietly. -> end ; wordkept:no ; mark:nowforgotten ; log:Somebody came because of an old promise. You sent {C.him} away.`},
{id:'feud',if:'avenged&age.16',hot:true,t:'“Are You the Child?”',i:'🗡️',w:{F:'avenger'},p:'The northern bridge, in fog',b:`
# bridge @F
{^F} is sitting on the railing. {^F.he}’s been sitting there every evening for a week, they say, and asking everybody who crosses for your surname.
“{fallen},” says {F}. {^F.he} watches your face, to see if the name does anything there. “I was learning to read when {ancestor} came home from that mission. I’d got as far as my own name. Nobody was there any more to show it to.”
> “Tell me about it” -> tell
> “That wasn’t me” => “No,” says {F}. “But {ancestor}’s [forewas.living:got old and has you to stand in front|dead, and I’ve learned nothing else].” -> steel
> Say what you do know => [forewas.living:You heard it once through a wall. |In {ancestor}’s things there’s a page that breaks off in the middle. ]You repeat it word for word. It isn’t an excuse. {^F} didn’t know that anybody had lost sleep over it. -> tell ; foetrust:+10
# tell
{^F} talks for a long time. It’s only small things. A song with the wrong words. A pair of gloves. You notice that nobody has ever asked {F.him}.
Then it’s quiet, and {F.his} hand’s still on the hilt.
> “What do you need?” -> need
> Put your weapon down on the planks -> lays / steel ; test:willpower|45
> “It was war” => “It’s always war,” says {F}, and slides off the railing. -> steel
# lays
It’s a very loud noise. {^F} looks at the blade between you. {^F.he} could do it now. You can both see how easy it’d be.
“I’d imagined it differently,” says {F}. {^F.he} sounds terribly tired.
> “How?” -> need
# need
{^F} doesn’t know. {^F.he}’s known for years what {F.he} wanted to do. Nobody’s ever asked what for.
> “{fallen}’s name should be on a stone. In our village, too.” => It costs you half a year and a lot of closed doors. When it’s standing there, {F} puts a pair of gloves on it. -> end ; foetrust:+60 ; mark:peace ; rep+4 ; heal+3 ; log:{fallen}’s name is on a stone now. {^F} put gloves on it.
> “Come and eat something first” => It’s the strangest supper of your life. {^F} eats three bowls. Before {F.he} goes, {F.he} says: “I’m not forgiving anybody.” And after a pause: “Is there any more of the pickled stuff?” -> end ; foetrust:+45 ; mark:peace ; happy+3 ; log:{^F} came to kill you and ate three bowls.
# steel
{^F.he}’s good. {^F.he}’s practised every day for this one evening, and one can see it.
> Fight -> above / below ; fight:F||B
> Turn round and walk away => {^F} could throw. You count your steps. At nineteen you’re still alive. Behind you somebody’s shouting that it isn’t over. -> end ; mark:open ; log:You turned your back on {F} on the northern bridge. It isn’t over.
# above
{^F} is lying on the planks. The river’s making a noise underneath, as if nothing had happened.
“Now you’re just like {ancestor},” {F.he} says.
> “No” => You give {F.him} {F.his} blade back, handle first. {^F} doesn’t know what to do with it. You’re already on the other side when {F.he} calls out: “I haven’t thanked you!” It sounds like a threat. -> end ; foetrust:+35 ; mark:peace ; rep+2 ; log:You beat {F} on the northern bridge and gave {F.him} {F.his} blade back.
> Finish it => Afterwards there’s a letter in {F.his} pocket. It’s addressed to a child. -> end ; mark:blood ; trauma+12 ; log:You killed {F} on the northern bridge. {^F.he} had a child.
# below
Now {F}’s blade is at your throat, and it’s trembling.
“Say the name,” says {F}.
> Say the name => You say it. {^F.he} makes you say it again, louder, so that it’s heard on both banks. Then {F.he} lets go of you. “So,” says {F}. “Now two people know it.” -> end ; foetrust:+30 ; mark:peace ; hp-12 ; log:You lost to {F}, and said a name out loud.`},
{id:'friend',if:'age.14',t:'The Same Bench',i:'🍵',w:{O:'oldfriend'},p:'A bench with a view of the training ground',b:`
# bench @O
{^O} has kept a place on the bench free. It takes you a while to understand that it’s for you.
“{^ancestor} always sat there,” says {O}. “And always complained about the splinters. Nobody ever did anything about them.”
> Sit down -> tell
> “What was {ancestor} like?” => “Which one?” says {O}. “There were about four of them. One for the village, one for home, one for me, and one that was only there at three in the morning.” -> tell ; bond:O+4
# tell
{^O} tells you about a mission that isn’t in any report. It isn’t a heroic story. Somebody falls into a well in it, twice.
You’ve never heard that laugh from {O} before. You’ve got the feeling it’s been in a drawer.
> “Can you teach me something that {ancestor} learned from you?” => {^O} looks at your hands. “You’ll complain about the splinters, too,” {O.he} says. That’s a yes. -> end ; bond:O+16 ; trust:O+12 ; xp+80 ; log:{^O} kept a place on the bench free for you.
> “I’d like to know the one from three in the morning” => {^O} is quiet for so long that you think you’ve gone too far. Then {O.he} tells you. You both sit there until the lamps go on. -> end ; bond:O+14 ; heal+6 ; mark:bench ; log:{^O} told you who {ancestor} was at three in the morning.
> “I’m not {ancestor}” => “No,” says {O}, and is startled. “No. Forgive me.” {^O.he} moves over a bit, and starts again from the beginning: “And what’s your name?” -> end ; bond:O+10 ; happy+4 ; log:{^O} asked you what your name was. That was right.`},
{id:'office',if:'forewas.kage&age.18/forewas.head&age.18',t:'The Drawer',i:'🗝️',p:'An office that isn’t yours',b:`
# desk
There’s a drawer in the big desk that nobody can open. They’ve called you because the lock’s got your family’s blood in it. You put your thumb on it, and it clicks.
There’s only one sheet in there. {^ancestor} once signed something that nobody was supposed to know about: a patrol was called back, and four people from the outer farms weren’t warned. Underneath it says: “It would have been forty.”
> Read it again -> what
> “Who’s seen this?” => “You,” says the clerk. He’s looking at the ceiling. He’s got a family from the outer farms. -> what
# what
Outside, somebody’s sweeping the steps. It sounds like every other morning.
> Read it out, in the market square => It takes four minutes. For a year people cross the street when they see you. Then an old woman from the farms puts a basket of plums in front of your door. “At last,” she says. -> end ; mark:truth ; rep-6 ; heal+5 ; standing-3 ; says:signed something once that cost four lives, and left it for a child to say so ; log:You read {ancestor}’s paper aloud in the market square.
> Go to the four families, and only to them => Four doors, four kitchens. In one of them somebody throws a cup at you. In another one somebody says thank you. You’d been less afraid of the cup. -> end ; mark:truth ; heal+3 ; log:You went to four families with one of {ancestor}’s papers.
> Burn it => It burns very quickly. The clerk’s stopped looking at the ceiling. He’s looking at you now. -> end ; mark:burned ; trauma+4 ; standing+3 ; log:There was a paper in {ancestor}’s drawer. There isn’t any more.`},
{id:'treaty',if:'handshake&age.17',t:'Only with That Hand',i:'🤝',p:'The border, a table in a tent',b:`
# tent
The envoy from {treaty} has got a white beard and very good manners, and he’s refusing to sign.
“We had an understanding with {ancestor},” he says. “Not with a village. Villages change their minds every four years. {^ancestor} once stood in the rain with me for a whole night because the key to the tent had been lost.”
> “Then we’ll stand in the rain” => It isn’t raining. You go out all the same. After an hour he’s laughing. After three he isn’t laughing any more, and starts talking. -> hand
> “What did {ancestor} promise you?” => “Nothing,” says the old man. “That was the good thing about it.” -> hand
# hand
“You’ve got the same hands,” says the envoy. “But I don’t yet know what they do.”
> “Test me on something small” => He gives you a letter which you’re not to open, and forgets, very obviously, to seal it. You bring it back after a month, unread, with a tea stain on it that you apologise for. -> end ; treaties:+25 ; rep+3 ; mark:hand ; log:{treaty} trusts you with letters now. You didn’t read it.
> “My hands don’t do what {ancestor}’s did” => You tell him what you’d do differently. He doesn’t like all of it. He signs for one year instead of ten. “Then come again,” he says. “In person.” -> end ; treaties:+15 ; standing+3 ; log:{treaty} signed for a year. You’re to come in person.
> “Then don’t sign” => He puts the cap back on his pen. He’s very polite about it. -> end ; treaties:-15 ; log:{treaty} had only ever shaken hands with {ancestor}.`},
{id:'elder',if:'forewas.living&age.18',t:'“In My Day”',i:'🍵',w:{P:'elderone'},p:'Your parent’s kitchen',b:`
# kitchen @P
“I’ve heard how you’re doing it,” says {P}. {^P.he} puts a cup down in front of you, rather hard. “In my day we’d have done that differently.”
You’ve got a job. You’ve got your own scars. And in this kitchen you’re suddenly nine.
> “How would you have done it?” => {^P} opens {P.his} mouth and shuts it again. {^P.he} hadn’t expected that. {^P.he} thinks about it for so long that the tea gets cold. “Worse,” {P.he} says then. -> cup ; bond:P+6
> “It isn’t your day any more” -> hurt
# hurt
It’s out before you’ve thought about it. {^P} turns to the stove.
“No,” says {P.he}. “I noticed that when I couldn’t get the lid off the jam.”
> Open the jam => You both look at the jar. {^P.he}’d loosened it, of course, {P.he} says. -> cup ; bond:P+5
> Go => You’re already at the corner when you notice that you’ve still got the cup in your hand. -> end ; bond:P-6 ; log:You had an argument with {P} about whose day it is.
# cup
“I don’t want to be asked about everything,” says {P}. “Only now and then. So that I know that I’m still in there somewhere.”
> “Every first of the month. Bring your worst advice.” => It becomes a fixed appointment. The advice is really dreadful. About every third time it’s exactly what you needed. -> end ; bond:P+10 ; mark:advice ; happy+5 ; stat:willpower+1 ; log:On the first of the month {P} gives you bad advice.
> “You’re in there everywhere. That’s the trouble.” => {^P} laughs until {P.he} has to sit down. That’s the nicest thing you’ve ever said to {P.him}, {P.he} claims. -> end ; bond:P+9 ; heal+4 ; log:{^P} is in there everywhere. You told {P.him} so.`},
{id:'book',if:'forewas.dead&age.16',t:'Three Lines',i:'📖',p:'The village archive',b:`
# clerk
The archivist is writing the new village chronicle, and {ancestor} gets three lines. “More than most people,” she says. “I’ve got two versions here. In one of them your parent was a hero. The other one’s from people who were there.”
She pushes the pen over to you. She isn’t supposed to do that.
> Read the second version -> second
> “What did you see yourself?” => “I was six,” says the archivist. “{^ancestor} lifted me on to a wall so that I could see the lanterns. That isn’t in either of them.” -> second
# second
It’s shorter. It’s got people in it who were left behind, a quarrel over an order, and a night when nobody knew where {ancestor} was.
It’s also got the sentence: “Came back for the donkey.”
> Write down what was good => You’ve got a nice hand. The three lines shine a bit. When the children read it out at school, they sit up straight. -> end ; says:was a hero, and nobody who served there can remember it any other way ; rep+4 ; mark:gilded ; log:You wrote three nice lines about {ancestor}.
> Write down what was true => There’s an order in it that shouldn’t have been given, and the people who stayed behind, by name. And the donkey. -> end ; says:gave one bad order, lost four people, and came back for the donkey ; heal+5 ; mark:honest ; log:In the chronicle it says what {ancestor} was really like. There’s a donkey in it.
> Write about the lanterns => The archivist reads it, and has to look out of the window. “That’s no history,” she says. She doesn’t cross it out. -> end ; says:lifted a child on to a wall so that it could see the lanterns ; happy+4 ; mark:lanterns ; log:There are three lines about {ancestor} in the chronicle, and they’re about lanterns.
> Leave it blank => “Three empty lines?” asks the archivist. “Then people will have to ask,” you say. -> end ; says:… and then there are three empty lines ; mark:blank ; log:{^ancestor} has three empty lines in the chronicle.`},
{id:'kitchen',if:'marked.truth&kids.1/markedby.told&kids.1/marked.blood&kids.1',t:'“Is That True?”',i:'❓',p:'At home, supper',b:`
# supper
“Is that true about {ancestor}?” your child asks, with a full mouth. “At school they’re saying it.”
Everybody at the table stops chewing. You could still say that it’s time for bed.
> “Some of it. Ask me.” => It’s a long evening. The questions are very exact. At the end your child says: “So one can be nice and still do something like that.” You don’t know if that’s a question. -> end ; mark:asked ; heal+6 ; log:Your child asked about {ancestor}. You answered everything.
> “I’ll tell you when you’re older” => “How old?” You say a number. You see it being written down. It runs in the family. -> end ; mark:postponed ; log:Your child asked about {ancestor}. You named a number.
> “People talk a lot” => Your child nods and goes on eating. {^ancestor} isn’t mentioned at your table again. You notice that you’ve made something smaller, and it wasn’t the story. -> end ; mark:hushed ; trauma+2 ; log:At your table nobody asks about {ancestor} any more.`}]},

third:{title:'The third time',icon:'🌉',scenes:[
{id:'again',if:'markedby.peace/markedby.blood/markedby.open',hot:true,t:'The Bridge Again',i:'🌉',p:'The northern bridge',b:`
# bridge
[marked.peace:Two people are waiting for you on the northern bridge: an old one with gloves on, and a child who’s pushing a stone about with a shoe.|][!marked.peace&marked.blood:Somebody your age is sitting on the railing of the northern bridge, with a letter that’s been unfolded so often that it’s nearly four pieces.|][!marked.peace&!marked.blood:Somebody’s sitting on the railing of the northern bridge. It’s an old person now, with an old blade.]
[marked.peace:“{marker:peace} once stopped here,” says the old one. “I tell everybody about it. I wanted to see if there’s still somebody there who knows it.”|][!marked.peace&marked.blood:“{marker:blood} killed my parent here,” says the stranger. “I was four. I can’t even be properly angry. I only wanted to see the place.”|][!marked.peace&!marked.blood:“{marker:open} turned round and went,” says the old one. “I’ve been shouting after that back for thirty years.”]
> ?marked.peace| “I know every word of it” => You tell it together, taking turns. The child stops pushing the stone. In {marker:peace}’s version there were two bowls, in this one there are three. -> peace
> ?!marked.peace| “I can’t undo it” -> sorry / hard ; test:willpower|40
> Look over the railing with them => The river’s making the same noise as ever. You both look down for so long that it begins to be something you’ve got in common. -> sorry
# peace
“When I’m gone,” says the old one, “the little one here won’t know any of you.” The child holds out a hand. There’s a stone in it. It’s meant as a present, quite clearly.
> Give something back => You give the child something out of your pocket, it isn’t even worth anything. Twenty years later it’s lying on a negotiating table, and nobody but the two of you knows why it’s suddenly so easy. -> end ; mark:friends ; rep+6 ; happy+8 ; log:On the northern bridge you got a stone from a child. The third generation has begun well.
# sorry
It gets dark. Nobody’s drawn anything.
“What do we do with it now?” asks the other one.
> “We stop. The two of us, now, here.” => You shake hands on it. It’s a very ordinary handshake, a bit cold. Three generations were needed for it. -> end ; unmark:blood ; unmark:open ; mark:peace ; mark:friends ; rep+5 ; heal+10 ; log:It’s over. You shook hands on it on the northern bridge.
> “We tell it to the next ones properly” => You write it down, both of you on the same sheet, one line each. Then you tear it in two, and each of you takes the other’s half. -> end ; unmark:open ; mark:peace ; heal+7 ; rep+3 ; log:You’ve got half a sheet of paper from the northern bridge.
# hard
“No,” says the other one. “You can’t.” You can hear that it’s about to tip over.
> Say nothing. Stay standing there. => You don’t defend yourself and you don’t go. It’s about the hardest thing you’ve ever done with your feet. At some point somebody’s crying, and it isn’t only the other one. -> sorry
> Go => One less person’s ever going to cross that bridge without looking round. -> end ; mark:open ; trauma+3 ; log:It still isn’t over on the northern bridge.`},
{id:'stone',if:'markedby.gilded/markedby.honest/markedby.lanterns/markedby.blank/markedby.burned/markedby.truth',t:'What They Say',i:'🪨',p:'The memorial stone, a school class',b:`
# class
A school class is standing in front of the stone. The teacher’s telling them about your family. “And {grandancestor},” she says, “{saying}.”
[markedby.gilded:One of the boys says: “My grandpa served there. He says it differently.”|][markedby.honest:A girl puts up her hand. “Why did they write that down, if it was bad?”|][markedby.lanterns:All the children look up, as if there were lanterns there.|][markedby.blank:“And why are they empty?” ask eleven children at once.|][markedby.burned:At the back there’s an old clerk. He’s looking at you, and then at the ceiling, only that there isn’t one here.|]
> Step forward. “I’m from that family.” -> tell
> Stay at the back and listen => The teacher has got two things wrong. One of them is nicer than the truth. You let her keep that one. -> end ; happy+4 ; log:You listened to a school class hearing about {grandancestor}.
# tell
Twenty-three faces turn round.
> Tell them what really happened => You leave nothing out, and you find words that children can carry. Afterwards it’s very quiet. Then one of them asks: “And the donkey?” Everybody always asks about the donkey. -> end ; rep+4 ; heal+6 ; mark:taught ; log:You told a school class what {grandancestor} was really like.
> ?markedby.burned| “There was a paper once” => The old clerk sits down on the steps. He’s been waiting for that sentence for two generations. You say what was on it, as far as anybody still knows. -> end ; unmark:burned ; mark:truth ; rep-2 ; heal+9 ; log:There was a paper once. Now everybody knows it.
> “What would you write about yourselves? Three lines each.” => They sit down in the grass and write. It takes the rest of the lesson. In one of them it says: “I’m here.” That’s all. You’ve never read a better one. -> end ; happy+7 ; log:Twenty-three children wrote three lines about themselves.`}]}
}});
