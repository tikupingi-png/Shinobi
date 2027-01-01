/* The war at home (kind `hearth`, warhome.js). One street, six people: R the rice shop, P the letters, U next door, B their boy, F born in the enemy's village, K came on a cart.
   Any evening can come after any other (except `rice`, always first, and `home`, always last), so a scene asks with `thiswar.cart` whether another one was in this war. */
ENGINE.pack('The war at home',{hearth:{
athome:{title:'The war at home',icon:'🏠',scenes:[
{id:'rice',w:{R:'street_r',U:'street_u',B:'street_b'},t:'Twelve People, Nine Bags',p:'Outside the rice shop',b:`
# queue @R
There are twelve people outside {R}’s shop, and there are nine bags of rice. Everybody’s counted. Nobody’s said so, because then it would be true.
There’s a notice on the door. From today everybody gets a card with little squares on it, and {R} has to cut them off with scissors. The scissors are on a string. {^R} looks at them as if they’d been rude.
?kage| It’s your name at the bottom of the notice. They let you through, all the way to the front. You’ve never been so sorry to be first in a queue.
?anotherwar| The older ones have brought something to sit on. They’ve done this before.
> Go to the back of the queue => That makes thirteen people. -> count
> Count the bags again => Nine. You did it slowly, in case that helped. -> count
# count
“I can give nine people a bag,” {R} says to the ceiling. “Or I can give everybody a bit less than a bag. Then they’re all hungry, and they all say it was me.”
Right at the front there’s a young man with marching orders sticking out of his pocket. Right at the back there’s {U} from next door, and {U.his} {B.boy} {B}, who’s holding the sack open already.
> “A bit less. For everybody.” => {^R} gets out the small scales, the ones for tea. It takes an hour and a half, and nobody goes home. They all want to see that it’s fair, and then they all want to see that it’s fair for the others. -> floor ; keep:shared ; street:+1
> “The ones who are going to the front first.” => The young man goes red, takes his bag and leaves. At the corner he turns round, comes back, and pours half of it into {B}’s sack. Then he runs, as if he’d stolen something. -> floor ; keep:soldiers ; street:-1 ; larder:+1
> “{^B} can have mine.” => {^B} looks at {U}. {^U} looks at you. “It’s only rice,” you say, and your stomach says something else, quite loudly. -> floor ; keep:gave ; hp-4 ; street:+1
> ?kage| “Open the tower’s own stores.” => There’s silence in the tower, and then there’s a man with a list who asks whether you know what’s on it. You do. You’ll be eating barley, all of you, up to the top floor. -> floor ; keep:stores ; ryo-3000 ; larder:+1 ; street:+1
# floor
When the shop’s empty, {R} doesn’t shut it. {^R.he} looks up the street, and down the street, and then at [age.14:you|you, because children are always there when nobody’s looking].
“There are four bags under my floor,” {R.he} says. “Since the spring. I’ve been hungry once before. I only wanted to know that they were there.”
> “Leave them there. For the winter, for all of us.” => {^R} nods for a long time. “Good,” {R.he} says. “Now there are two of us who can’t sleep.” -> end ; keep:cellar ; larder:+1 ; streetmark:Four bags of rice lie under a floor, and two people know about them. ; log:You kept the secret of the four bags under the floor of the rice shop.
> “They’re going on the counter tomorrow.” => “I’ll say that a cart came,” says {R}. “Say it was you.” “Then I’d have to be somebody who does that sort of thing,” says {R}. In the morning there are four bags on the counter, and {R.he} doesn’t look at anybody all day. -> end ; keep:counter ; street:+1 ; streetmark:A cart came in the night, says {R}. Nobody saw any cart. ; log:The rice from under the floor went on the counter.
> “I’ll have to report that.” => {^R} unties the scissors and puts them in your hand. “Then you’d better do the cutting,” {R.he} says. The bags are fetched in the morning. Nobody in the street ever finds out where to. -> end ; keep:reported ; rep+3 ; street:-1 ; streetmark:The rice shop was searched. Somebody had talked. ; log:You reported the rice under the shop floor.
> “What four bags?” => “Exactly,” says {R}, and gives you a radish. It’s the best radish you’ve ever had, and it lies in your stomach like a stone. -> end ; keep:silent ; larder:-1 ; streetmark:The rice shop has run out. The mice there are fat. ; log:You took a radish and forgot about four bags of rice.`},
{id:'cart',if:'!thiswar.whistle&!lamp_away',w:{K:'street_k',F:'street_f',R:'street_r'},t:'The Door',p:'Your street, towards evening',b:`
# cart @K
In the middle of your street there’s a handcart, and on the cart there are a stove, a hen and a door. There’s no house. Only the door.
“That’s ours,” says the {K.boy} who’s sitting on top of it all. “The house was near {town}. It isn’t any more.”
{^K.his} grandmother’s standing next to it, as straight as if somebody had asked for her papers. Somebody has, four times since this morning. All of them have sent her on to the next street.
> “Why the door?” => “I’d only just painted it,” says the grandmother. -> shutters
> Give the hen something => The hen takes it out of your fingers and doesn’t say thank you. “She’s called Captain,” says {K}. “She was the first to run.” -> shutters
# shutters
There are six houses, and at six houses the shutter has just moved a bit. Nobody’s come out.
“There’s plenty of room at the school,” calls one shutter.
“There’s more in the next street,” calls another.
“What does the next street say?” asks {K}. You know what the next street says.
> “You’re staying with us.” => [age.14:It’s full in your house now. You sleep on the floor, next to the stove, next to the other stove.|You’ve asked nobody. You work out on the way in how you’ll explain it. In the end you don’t have to. Somebody at home just puts out two more bowls and looks at you in a new way.] -> night ; keep:tookin ; larder:-1 ; street:+1
> Knock at every door until one opens -> opened / closed ; test:willpower|42
> “The school’s dry, at least.” => The grandmother nods. She’s got used to nodding. The cart goes round the corner, and the last thing you see of it is the hen, looking back. -> end ; keep:school ; street:-1 ; streetmark:A cart with a door on it went through the street and didn’t stop. ; log:You sent a family from {town} on to the school.
> ?kage| “There are eleven guest rooms in the tower. None of them’s got a hen.” => It’s the first time in years that anybody’s laughed on the third floor. The envoys have to double up. One of them complains, and is given a broom. -> night ; keep:guests ; ryo-1500 ; street:+1
# opened
At the first house nobody’s at home, and nobody says so himself. At the fourth one you hold your foot in the door. At the fifth it’s opened before you’ve knocked.
“I’ve got a shop with a back room and no rice in it,” says {R}. “That’s the good thing about having no rice.”
> Push the cart round to the back => It fits through the yard with one finger to spare. The stove’s hot by seven. -> night ; keep:roomfound ; street:+1
> “Thank you.” => “For what?” says {R}. “They’re paying with eggs.” The hen looks at {R.him}. She’s heard that. -> night ; keep:roomfound ; street:+1
# closed
Nobody’s at home in six houses whose shutters have just moved. At the last door somebody does say something. {^F} says it, and {F.he} says it through the wood: “If I let strangers in, they’ll say I’ve called them.” {^F} was born in {enemyv}. You’d forgotten. {^F.he} hasn’t.
> “Then you’re staying with us.” => You don’t even know where yourself yet. The grandmother lifts one end of the stove, and you lift the other. She’s stronger than you are. -> night ; keep:tookin ; larder:-1
> Take them to the school => It’s dry there, at least. You carry the door. It’s heavier than you’d thought, and you’re ashamed all the way. -> end ; keep:school ; streetmark:Six doors, and nobody was at home. ; log:Nobody in your street had room for a family from {town}.
# night @K
{^K} can’t sleep. It’s too quiet, {K.he} says. In the end you find out what’s missing: at home the door used to creak.
> Hang it up => There isn’t a doorway for it, so you hang it between the stove and the beds, in the middle of the room. It doesn’t lead anywhere. They all knock before they go through. -> end ; keep:door ; happy+4 ; streetmark:There’s a door in the middle of a room, and everybody knocks. ; log:You hung up a door that had lost its house.
> Creak => You do the door, and {K} says when it’s right. “Higher. No. Yes.” By the third night you’re so good at it that the cat next door comes to be let in. -> end ; keep:creaked ; happy+3 ; streetmark:The family from {town} has stayed. ; log:You learnt to creak like a door, for a child from {town}.`},
{id:'leave',if:'!thiswar.string&!brick_gone',w:{U:'street_u',B:'street_b'},t:'Three Days',p:'The roof next door',b:`
# roof @B
Kazu from next door has come home from the front. He’s got three days. {^U}’s used up the sugar, and {B} has told everybody in the street twice.
It’s two in the morning now, and {B} is standing at your window in {B.his} nightshirt. “He isn’t in his bed,” {B} whispers. “He isn’t under it, either. He was under it yesterday.”
Kazu’s on the roof. He’s sitting with his back against the chimney, where you can see the whole street and nobody can get behind you.
> Climb up and sit down next to him => He’s heard you from the second rung on. He’s known who it was from the third. -> chimney
> Send {B} back to bed first => “Is he all right?” asks {B}. “He’s looking at the stars,” you say. “There aren’t any,” says {B}, but {B.he} goes. -> chimney
# chimney
“It’s the bed,” says Kazu. “It’s so soft. I keep thinking I’m falling.” He’s [age.20:a good deal younger than you|older than you, and at the moment he doesn’t look it].
Down in the kitchen somebody drops a lid. By the time it’s stopped ringing, he’s lying flat on the tiles. He gets up again, slowly, and dusts off his knees as if that had been the idea.
“At home they think I’m thin,” he says. “They all ask whether I’m eating enough.”
> “What ought they to ask?” => He thinks about it until the clock strikes. “Nothing,” he says. “But they could ask it sitting up here.” -> dawn ; keep:asked
> Tell him what’s happened in the street => You tell him about the hen that got into the council, and who’s not speaking to whom because of a ladder. He laughs in the wrong places, and then in the right ones. -> dawn ; keep:gossip ; happy+2
> ?ninja| Say nothing. You know it => You know it. You show him how to lie down on a roof so that you can’t roll off. He shows you his way. Yours is better. His is quicker to get up from. -> dawn ; keep:knewit
> ?kage| “I sent you there.” => “Yes,” says Kazu. There’s no anger in it. It’s worse than that: he looks at you to see whether you’re sleeping either. -> dawn ; keep:owned ; trauma+2
# dawn
The sky’s going grey behind the wall. “Don’t tell them,” says Kazu. “Not {B}. {^B.he} thinks it’s like in the picture on {B.his} wall.”
> “I won’t tell anybody.” => He nods. On the third day he goes off down the street with his bag, and he waves without turning round. {^U} waves for a good while longer. -> end ; keep:kept ; streetmark:Kazu was home for three days. He didn’t sleep in his bed. ; log:You sat on a roof with Kazu from next door.
> “You should tell {U.him} yourself. {^U.he}’s been standing at the foot of the ladder for an hour.” => He looks down. {^U} is standing there with a blanket and pretending to look for the cat. {^U.he} hasn’t got a cat. In the end there are three of you up there, and it’s the first night that he’s slept. -> end ; keep:told ; street:+1 ; streetmark:Three people sat on a roof, and one of them slept at last. ; log:You got Kazu’s family up on the roof with him.
> “Don’t go back.” => “And who goes instead?” asks Kazu, quite kindly. “There’s always somebody in the list after you. I’ve met mine. He’s got a little sister.” -> end ; keep:begged ; happy-2 ; streetmark:Kazu was home for three days, and then he went back. ; log:You asked Kazu not to go back. He went.`},
{id:'string',if:'!brick_gone',w:{P:'street_p',U:'street_u',B:'street_b'},t:'The Black String',p:'Your doorstep',b:`
# step @P
{^P} brings the letters. If the string round them’s white, everything’s all right. Nobody in {V} looks {P.him} in the face any more. They look at the string.
This evening {P.he}’s sitting on your step with {P.his} shoes off.
“There’s one left,” says {P}. “It’s for next door. I’ve been past the house four times. {^U} waved to me. Every time.”
> “Is it certain?” => “I’ve wondered that as well,” says {P}. “In two years they’ve been wrong twice. One of those was the other way round.” -> shoes
> Sit down => The step’s still warm from the day. {^P} moves over a bit, and the bag moves with {P.him}. -> shoes
# shoes
“Before the war I brought seed catalogues,” says {P}. “People used to run to meet me.”
In the house next door somebody’s setting the table. You can hear that there are four bowls. They still set one for Kazu.[thiswar.leave: He was here for three days. You sat on that roof.|]
> “We’ll go together.” => {^P} puts {P.his} shoes back on. It takes {P.him} a long time. They’ve only got one lace each. -> door ; keep:together
> “Give it to me.” => It weighs nothing. That’s the worst thing about it. “Thank you,” says {P}, and doesn’t go home. {^P.he} stays and waits at the corner, in case you need somebody. -> door ; keep:alone
> “Tomorrow. Let {U.him} have this evening.” => {^P} looks at you for a long time. Then {P.he} puts the letter back in the bag, right at the bottom. -> morning ; keep:lastnight
# morning
Through the wall you could hear {U} singing over the washing-up. It wasn’t a good song, and {U.he} only knew half of it. {^U.he} sang that half three times.
It’s the morning now. “I don’t know whether we gave {U.him} something,” says {P}, “or took something away.”
> Go next door => You go together. Neither of you could say who went first. -> door
# door @U
{^U} opens the door and sees you, and wipes {U.his} hands. “I’ve just put the soup on,” {U.he} says, very quickly. “It’s far too much, you can—”
Then {U.he} sees the string. {^U.he} goes back to the stove and turns the soup down. Not off. Down.
> Say his name => “Kazu,” you say, and there isn’t any more to the sentence. -> stairs
> Hold out the letter => {^U} doesn’t open it. {^U.he} puts it on the shelf between the salt and the matches, as if it might come in useful. -> stairs
> ?kage| “I sent him there.” => “Yes,” says {U}. It’s quiet for so long that you can hear the soup. “Sit down,” {U.he} says then. “You look as if you hadn’t eaten, either.” -> stairs ; keep:saidit ; trauma+3
# stairs @B
{^B} comes down the stairs. “Who is it?” {B.he} asks. “Is it post?”
[lastnight:“You knew it yesterday,” {U} says to you. “Yes,” you say. “I was singing,” says {U}.|Nobody answers, and so {B.he} knows.] The soup boils over in the end. You’re the one who takes it off.
> Stay until it’s light => Nobody says much. Some time after three {B} falls asleep on your shoulder, and you don’t move your arm until the morning. It takes until noon before you can feel it again. -> end ; keep:stayed ; trauma+2 ; street:+1 ; streetmark:There’s a letter on a shelf between the salt and the matches. ; log:Kazu from next door has fallen. You stayed until it was light.
> Fetch the street => You only tell one house. By eleven there are nine people in the kitchen, and seven pots. Nobody knows what to say, so they all do the washing-up, one after another, the same bowls. -> end ; keep:fetched ; street:+1 ; larder:-1 ; streetmark:Seven pots stood outside one door. ; log:Kazu from next door has fallen. The street came.
> Leave them alone with it => You close the door as quietly as you can close a door. It’s the loudest thing you’ve ever done. -> end ; keep:left ; streetmark:In one house they still set four places. ; log:Kazu from next door has fallen.`},
{id:'brick',w:{B:'street_b',U:'street_u'},t:'The Brick',p:'In front of the gate',b:`
# queue @B
They’re taking carriers for the front. You have to be fourteen. There’s a table, a man with a list, and a line on the gatepost at the height of a fourteen-year-old.
{^B} from next door is standing in the queue. {^B.he}’s eleven, and {B.he}’s grown a good bit since yesterday. {^B.he}’s standing on a brick.
?thiswar.string| {^B.he}’s wearing Kazu’s shoes, with paper in the toes.
> “That’s a good brick.” => “Go away,” says {B} without moving {B.his} lips. -> sums
> Get into the queue behind {B.him} => “You’re pushing,” says {B}. “You’re wobbling,” you say. -> sums
> Tell the man with the list => “I’ve only got a list,” says the man. “I haven’t got an eye for ages.” He does look, though, and then he sees the brick, and then he looks at the sky for a bit. “Next,” he says. {^B} doesn’t look at you. -> home ; keep:told
# sums
“If I go, they get a card with twelve more squares on it,” whispers {B}. “Every week. I’ve worked it out.”
[thiswar.string:“And then there’ll be somebody out there again from our house.”|“Kazu’s only got ten.”] There are three people in front of {B.him}.
> “And who holds the sack open?” -> home / gone ; test:willpower|48 ; keep:spoke
> Pull the brick away => It’s very quick. {^B}’s eleven again, and the whole queue’s seen it. Somebody laughs. You wish that somebody hadn’t. -> home ; keep:kicked
> “You can have my squares.” => “All of them?” “Six,” you say. {^B} does sums. {^B.he} does them with {B.his} fingers, behind {B.his} back. “Seven,” says {B}, and gets down. -> home ; keep:squares ; larder:-1 ; street:+1
> Let {B.him} go => You say nothing. You look at the line on the gatepost, and at {B}, and it fits exactly. -> gone ; keep:let
# home @U
You take {B.him} home. {^B} carries the brick. {^U} sees the two of you coming, and sees the brick, and has to hold on to the gate for a moment.
“[told:{^B.he}’s not speaking to me|{^B.he}’s grown],” you say.
> “Put the brick where we can see it.” => It’s standing next to the front door. Every month {B} gets up on it, and they make a line on the doorpost, the real one, without the brick. -> end ; keep:boystays ; street:+1 ; streetmark:Next to one door there’s a brick, and on the post there are lines. ; log:{^B} from next door wanted to go to the front. You took {B.him} home.
> Let the two of them alone => You can hear it through the wall, first loud and then quiet, and then somebody’s putting water on. -> end ; keep:boystays ; streetmark:A boy’s size was wrong by one brick. ; log:{^B} from next door wanted to go to the front. You took {B.him} home.
# gone
“Fourteen?” asks the man with the list. “Fourteen,” says {B}, and it’s the deepest voice {B.he}’s got.
They put a frame on {B.his} back that’s nearly as tall as {B.he} is, and give {B.him} a number. {^B.he} waves with {B.his} whole arm. The brick’s still standing there, with nobody on it.
> Take the brick home to {U} => {^U} holds it in {U.his} lap the whole evening, as if it might still be warm. -> end ; keep:boygone ; street:-1 ; larder:+1 ; trauma+3 ; streetmark:There are twelve more squares on a card, and nobody in that house is hungry. ; log:{^B} from next door went to the front at eleven, standing on a brick.
> Leave it there => The next one in the queue’s rather small, too. -> end ; keep:boygone ; keep:brickleft ; street:-2 ; larder:+1 ; trauma+2 ; streetmark:By the gate there’s a brick that’s never left standing there for long. ; log:{^B} from next door went to the front at eleven, standing on a brick.`},
{id:'lamp',w:{F:'street_f',R:'street_r'},t:'Three Times at Eleven',p:'Under a window',b:`
# crowd @R
Every night at eleven there’s a light in {F}’s window. On, off. On, off. On, off. Then it’s dark.
{^F} has been living here for thirty years and mends {umbrella}s. {^F.he} was born in {enemyv}. Everybody had forgotten that, {F} as well. Now everybody remembers it at once.
Five people are standing under the window with sticks. One of them’s {R}, and {R.he}’s still got the scissors on. “That’s a signal,” says somebody who’s never seen one.
> “One of us goes up. Without a stick.” => Nobody wants to. So it’s you. -> stairs
> “Give me one night.” -> watched / slept ; test:perception|45
> Let them go up => You don’t say yes. You only don’t say no, and it turns out that that’s enough. -> mob
# watched
You lie on the roof opposite, and at eleven the light’s there. On, off. On, off. On, off.
?lampreal| And then, a long way out, behind the wall, where there ought to be nothing but dark: on, off. On, off. On, off.
?!lampreal| You look out over the wall for an answer, and there’s none. Then you look down. Across the yard, behind a small window, a child’s hand comes up and waves. Then it’s dark there too.
> Go up to {F} => The stairs smell of glue and wet silk. -> stairs ; keep:watched
# slept
You lie on the roof opposite, and you lie very comfortably. When you wake up it’s light, and there are five people with sticks standing underneath you, and now they’re six.
> Go up now, before they do => You take the stairs three at a time. -> stairs
> Let them go up => You’ve had your night, they say. You have. -> mob
# stairs @F
There are {umbrella}s hanging from the ceiling, all of them open. {^F}’s sitting underneath with the lamp on {F.his} knees.
?!lampreal| “It’s for the little one across the yard,” says {F}. “Alone every night. The parents are both on the late shift, making kunai. Three times means: still here. I didn’t think that I ought to ask anybody.”
?lampreal| “My daughter lives in {enemyv},” says {F}. {^F.he} doesn’t even try to hide it. “They’ve written to me that she’s got a room with a lovely view. And bars. I’m to tell them when the carts leave.” {^F.he} turns the lamp round. “I tell them wrong. Every second time. I haven’t the courage for more.”
> ?!lampreal| “At eleven I’ll be there as well.” => The next evening there are lights in four windows at eleven. On, off. On, off. On, off. {^R}’s comes too late, because {R.he} had to find the matches first. -> end ; keep:lights ; street:+1 ; happy+5 ; streetmark:At eleven the whole street says good night to one child. ; log:You found out what the light in {F}’s window was for.
> ?!lampreal| Go down and tell them => You tell it exactly as it was. It gets very quiet under the window. Somebody puts a stick in the water barrel, as if it had always been meant to go there. -> end ; keep:cleared ; street:+1 ; streetmark:Five sticks have been standing in the water barrel since the winter. ; log:You found out what the light in {F}’s window was for.
> ?lampreal| “From now on, tell them wrong every time. I’ll tell you how.” => It’s a good lie. You need three evenings for it, and a map in a lining. On the other side they send forty men to a bridge that no cart ever crosses. -> end ; keep:doubled ; larder:+2 ; rep+4 ; streetmark:Since the winter the carts have been getting through. Nobody knows why. ; log:{^F}’s light lied to {enemyv}, three times every night.
> ?lampreal| “I have to hand you over.” => {^F} nods, and first {F.he} finishes the {umbrella}. It’s yours. You’d brought it in two weeks ago and forgotten it. -> end ; keep:handed ; rep+5 ; street:-1 ; trauma+2 ; streetmark:Nobody in the street mends {umbrella}s any more. ; log:You handed {F} over. {^F.he} finished your {umbrella} first.
> ?lampreal| “You were gone when I came up.” => “I’ve lived here for thirty years,” says {F}. “Where would I go?” But {F.he} gets {F.his} coat. {^F.he} leaves the lamp behind, and it isn’t lit again. -> end ; keep:fled ; larder:-1 ; streetmark:One window’s been dark since the winter. ; log:You let {F} go.
# mob
It’s over quickly. There’s the sound of a window, and then the {umbrella}s come down into the street, one after another, open, like big slow birds.
?!lampreal| {^F} doesn’t say anything at all. Across the yard, behind a small window, somebody’s begun to cry, and doesn’t stop. “Who’s going to do the light now?” calls a child’s voice. Then everybody knows what it was for.
?lampreal| In the handle of one of them there’s a list, with the days on which the carts leave. So they were right. Nobody looks as if they liked it. {^F}’s sitting on the kerb. “They’ve got my daughter,” {F.he} says to the kerb.
> Pick up the {umbrella}s => You’re the only one, and then you aren’t. {^R} picks up the last one. {^R.he} can’t get it shut. -> end ; keep:mobbed ; street:-1 ; streetmark:Everybody in the street’s got something from that night they don’t like to put up. ; log:The street went up to {F} with sticks, and you let it.
> Go home => [v_suna:The sun’s terrible the next day.|It rains the next day.] Nobody puts anything up. -> end ; keep:mobbed ; street:-2 ; trauma+2 ; streetmark:There was a night with {umbrella}s that nobody talks about. ; log:The street went up to {F} with sticks, and you went home.`},
{id:'bell',w:{R:'street_r',P:'street_p'},t:'Three Hundred and Eighty Kunai',p:'The fire tower',b:`
# tower @P
The bell’s to come down. It weighs three hundred and eighty kunai. Somebody’s worked it out and chalked it on.
It’s rung for every fire and for every wedding. It rang on the day when you were born. It wasn’t for you, there was a fire at the dyer’s, but [age.14:at home they’ve never admitted it|at home they say it was for you].
“A bell’s no use if there’s nobody left to hear it,” says the man with the cart. “That’s what they told me to say.”
?kage| The order’s yours. The man with the cart knows that, and he’s looking at his shoes.
> Ring it once more => Of course the whole village comes running with buckets. They stand there, and there’s no fire, and nobody goes home. -> kettles ; keep:rang ; happy+2
> “Does it have to be this metal?” => The man looks at his list. “It says: three hundred and eighty,” he says slowly. “It doesn’t say of what.” -> kettles
> Help to carry it down => It takes eight people. It hums the whole time, very quietly, as if it were thinking about something else. -> end ; keep:bellgone ; rep+2 ; streetmark:The fire tower’s empty. When there’s a fire, somebody shouts. ; log:You helped to carry the bell down.
# kettles @R
{^R} comes up the steps and puts something down in front of the cart with a clang. It’s the scales, the big ones.
“That’s nine,” says {R}. “I’ve still got the small ones.”
Behind {R.him} there’s {P} with a bent letter box. Then there’s nobody for a while.
> ?street.3| Wait => You don’t have to wait long. They’ve got pans, and hinges, and a bath. A very old man brings the sword that he was never allowed to talk about. By midnight the man with the cart’s run out of chalk. Four hundred and six. “What do I do with the twenty-six?” he asks. “Frying pans,” says {P}. -> end ; keep:bellsaved ; street:+1 ; streetmark:The bell’s still hanging. The street’s been eating with its fingers since then. ; log:The street gave its pots so that the bell could stay.
> ?!street.3| Go from door to door -> enough / short ; test:willpower|52
> Put down the best thing you’ve got => [ninja:It’s a good blade. It knows your hand.|It’s the lid of the big pot. You’ll be in trouble at home.] “Eleven,” says the man with the cart, and he writes it down neatly, and it isn’t enough by a long way. But you’ve begun it. -> end ; ?street.2? keep:bellsaved ; ?!street.2? keep:bellgone ; happy+2 ; streetmark:There was a night when they weighed the village’s pots. ; log:You put the best thing you had on the scales, for a bell.
> “It’s only a bell.” => {^R} picks the scales up again. “Yes,” says {R}. “That’s what I said about the rice.” -> end ; keep:bellgone ; street:-1 ; streetmark:The fire tower’s empty. Nobody looks up there. ; log:The bell was melted down.
# enough
You’re hoarse by eleven. They don’t like each other at the moment, but it turns out that they all like the bell. Three hundred and eighty-one. The one is a spoon.
> Give the spoon back => It belongs to a little girl. She’d stood in the queue for an hour with it. -> end ; keep:bellsaved ; street:+1 ; streetmark:The bell’s still hanging, for three hundred and eighty and a spoon. ; log:You went from door to door for a bell.
# short
Two hundred and twelve. At most of the doors they say that they’ve got nothing left themselves, and at most of them it’s true.
> Help to carry it down => It hums the whole way. The pots come along as well. Nobody asks for them back. -> end ; keep:bellgone ; streetmark:The fire tower’s empty, and so are the kitchens. ; log:You went from door to door for a bell. It wasn’t enough.`},
{id:'whistle',w:{K:'street_k',U:'street_u'},t:'Number Forty-One',p:'The school roof',b:`
# roof @U
The school roof leaks[v_suna: sand], and there’s a prisoner from {enemyv} mending it. He’s got forty-one on his back. He’s so thin that the number goes round the sides.
He’s whistling. Everybody in the street knows the tune. It’s the one that they all sing the little ones to sleep with.
“He’s got no right to that,” says {U}. {^U} says it very quietly.
> “Ask him where he’s got it from.” => “From my mother,” says Forty-One from the roof. He’s got good ears. “Where did you get it?” “From mine,” says {U}, before {U.he} can stop {U.himself}. -> stone ; keep:askedhim
> Listen to the end => He whistles it with a little turn in the last line that isn’t in yours. It’s better with the turn. You’re rather annoyed about it. -> stone
# stone
A stone flies. It isn’t a big one. It hits him on the shoulder, and a tile slides off the roof and breaks.
[thiswar.cart:{^K} is standing there with {K.his} hand still in the air. “Our house,” {K} says. “Our house was all right until they came.”|A child’s standing there with {K.his} hand still in the air. It’s {K}, from the corner. “My father isn’t coming back,” {K} says.]
Forty-One looks at the child, and at the tile. “I was a cook,” he says.
> Stand between them => You stand there, and nobody knows whether the next stone’s going to come. It doesn’t. {^K} drops it. It falls on {K.his} own foot, and then {K.he} can cry at last. -> bread ; keep:between ; street:+1
> Give {K} the broken tile to hold => “He’ll need that again,” you say. {^K} holds on to the tile for a quarter of an hour, with both hands, and in the end {K.he} passes it up. Forty-One says thank you. {^K} says nothing, but {K.he} stays. -> bread ; keep:tile
> Look the other way => A second one flies, and a third. After that there’s no more whistling. -> end ; keep:stones ; street:-1 ; trauma+1 ; streetmark:The school roof’s tight. Nobody asks who mended it. ; log:They threw stones at a prisoner, and you looked the other way.
# bread
At noon the guard eats. Forty-One doesn’t. Whoever feeds a prisoner loses the card for a week: it’s on the notice, just under the bit about the scissors.
?kage| The notice is yours.
> Give him half of yours => He eats it so slowly that you can’t watch. “Needs salt,” he says at the end, and then he’s frightened of himself. You lose your card for a week. Every morning there’s something outside your door, and nobody’s done it. -> end ; keep:fed ; larder:-1 ; street:+1 ; lessgrudge ; streetmark:Prisoner Forty-One ate somebody’s bread, and said that it needed salt. ; log:You shared your bread with prisoner Forty-One from {enemyv}.
> “You were a cook? Prove it.” => They let him down from the roof for an hour. He makes soup out of what the street’s got, and that’s nearly nothing. The guard has three bowls and sees nothing that’s against the rules. -> end ; keep:cooked ; larder:+1 ; street:+1 ; lessgrudge ; streetmark:There’s a soup in the street that’s called Forty-One. ; log:Prisoner Forty-One cooked for your street.
> ?kage| Cross out the line on the notice => You do it with the pencil that’s hanging there for the squares. Within a week they’ve copied it in two other streets, without asking. -> end ; keep:crossed ; rep+4 ; street:+1 ; lessgrudge ; streetmark:There’s a line on the notice that the Kage crossed out in pencil. ; log:You crossed out the line about feeding prisoners.
> Tell him what’s on the notice => “I can read,” says Forty-One, without any anger in it. He goes back up. In the afternoon [v_suna:there’s a sandstorm|it rains], and it doesn’t come through any more. -> end ; keep:hungry ; streetmark:The school roof’s tight. Forty-One mended it, hungry. ; log:You kept to the notice. Prisoner Forty-One went hungry.`},
{id:'home',w:{R:'street_r',P:'street_p',U:'street_u',F:'street_f',K:'street_k',B:'street_b'},t:'The Tables',p:'Your street. The war’s over',b:`
# tables @P
[bell_saved:You know that it’s over because the bell’s ringing, and there isn’t any fire.|You know that it’s over because somebody’s banging on a saucepan, and doesn’t stop.] {^P} comes down the street with an empty bag, and turns it inside out so that they can all see it.
Then somebody carries a table out into the street, and somebody else puts theirs next to it. They aren’t the same height. They never are.
?anotherwar| “Was it like this last time?” asks somebody. “The tables were longer,” somebody says.
> Carry yours out as well => It gets stuck in the door, as always. -> who
> Count the chairs => There are too many. Everybody sees it, and nobody takes one away. -> who
# who @R
{^R} puts a bag of rice on the table, a whole one. [cellar_kept:“The last of four,” says {R}, looking at you. You’re both going to sleep tonight.|“That was for the winter,” says {R}. “There isn’t going to be that kind of winter.”]
?cart_stayed| {^K} comes through the crowd with a hen under {K.his} arm. Captain’s too old to run away now. “Grandmother says that we’re going back to look,” says {K}. “And then she says we’re coming home.” {^K.he} means here.
?cart_gone| The cart with the door on it never came by again. Somebody says that they’ve seen that door in {town}, standing in a field, and that there’s a house behind it again. You’d like that to be true.
?string_done| There’s a place laid for Kazu. {^U}’s done it {U.himself}. {^U.he}’s even put the salt next to it, because he always asked for the salt.
?leave_only| Kazu’s there. He’s sitting where he can see the whole street, with his back to the wall. He’s eating. {^U} doesn’t take {U.his} eyes off him for a moment.
?brick_home| {^B}’s had to fold up {B.his} legs to get them under the table. They measured {B.him} this morning. {^B.he} doesn’t need the brick.
?brick_back| {^B}’s back. {^B.he}’s grown a hand’s breadth, and {B.he} sits there like an old man, and {B.he} eats with {B.his} arm round the bowl. {^U} has put a brick next to {B.his} chair. “To put your feet on,” says {U}.
?brick_lost| {^B} isn’t back. They sent home the frame that {B.he} carried on {B.his} back, with the number on it. {^U}’s standing at the gate and looking at how high the line on the post is.
?lamp_friend| {^F}’s hung {umbrella}s up across the street, all of them open, in every colour that {F.he}’s got. [v_suna:There’s shade down the whole street, and nobody has to go in.|When it starts raining, nobody has to go in.]
?lamp_away| There’s a window without a light in it. Somebody’s left a broken {umbrella} on the step, as if somebody might still mend it.
?lamp_mob| {^F}’s sitting at the very end of the table. There’s an empty chair next to {F.him}, and another one. In the end {R} sits down in it, and says nothing, and passes {F.him} the rice.
?whistle_kind| Somebody’s whistling at the end of the street. It’s got a little turn in the last line. Forty-One’s going home tomorrow, and he’s salted the soup.
> Say the names => You don’t need a list. Somebody says one, and then somebody else says one. It takes a long time, and the rice gets cold, and nobody minds. -> after ; keep:names ; heal+4
> Eat => It’s rice. It’s only rice. You’ve never eaten so much and talked so little. -> after ; keep:ate ; hp+10
> Take down the notice => It’s been hanging there for so long that there’s a pale patch on the wall behind it. {^R} cuts the string, and throws the scissors a surprisingly long way. -> after ; keep:notice ; happy+4
# after
It gets dark, and nobody goes in. At eleven everybody looks up, out of habit.
?street.3| Somebody’s put all the tables so close together that you can’t tell any more which one’s yours.
?!street.3&street.2| There are gaps between the tables. You could push them together. They’re all tired.
?!street.2| There are four tables, and four conversations, and each of them stops when somebody gets up.
> ?street.3| “We’ll do this every year.” => And you do. In the third year nobody can remember whose idea it was. {^R} says that it was {R.his}. -> end ; streetend:together ; happy+8 ; rep+3 ; streetmark:After {warname} they put the tables out, and since then they’ve done it every year. ; line:tables=“In our street they put the tables out once a year, and there’s always one chair too many.” ; log:The war’s over. Your street put its tables together.
> ?!street.3&street.2| Push two of them together => It’s two, out of nine. But in the morning they’re still standing like that. -> end ; streetend:tired ; happy+4 ; streetmark:After {warname} there were nine tables in the street, and two of them stood together. ; log:The war’s over. Your street was tired, and it was there.
> ?!street.2| Put out the lanterns => You go from table to table. Some of them thank you. Most of them have gone in already. -> end ; streetend:bitter ; streetmark:After {warname} everybody in the street carried in their own table. ; log:The war’s over. In your street they’ve all gone in.
> Stay sitting there until it’s light => [street.3:You aren’t alone. There are eleven of you, and a hen.|You’re the last one. Somebody’s left you a blanket, without a word.] -> end ; ?street.3? streetend:together ; ?!street.3&street.2? streetend:tired ; ?!street.2? streetend:bitter ; happy+3 ; streetmark:After {warname} somebody sat outside until it got light. ; log:The war’s over. You sat in the street until it got light.`}
]}}});
