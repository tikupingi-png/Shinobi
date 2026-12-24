/* Stories of people from the series, first batch (docs/character-quests-plan.md): Haku and Zabuza, Madara, Jiraiya.
   Haku: four hiding places, and a trick with a needle that you learn in the third and need in the fourth.
   Madara: a falcon that both of you climbed for. Jiraiya: a book that you are in, and you decide what it says. */
ENGINE.define('story','haku_needle',{title:'The Boy Who Wanted to Be Useful',icon:'❄️',when:'village.kiri',gap:1,w:{H:'haku_yuki'},chapters:[
{id:'barrels',t:'Behind the Fish Barrels',i:'🐟',a:[7,75],yr:[67,70],pr:34,p:'The harbour of Kiri, in the snow',d:'Three men with a list are going from house to house. Behind your barrels somebody’s breathing.',asks:99,when:'here.zabuza_momochi',b:`
# barrels @H
These are the years in Kiri in which it’s better not to have anything in your blood that others haven’t got. Men with lists go from door to door. They call it cleaning.
You’ve only wanted to fetch salted fish. Behind the last barrel sits a child with bare feet in the snow. Long black hair, a girl, you think. [clan.yuki:Then you see the puddle in front of those feet. It’s frozen into needles, and they’re all standing up. You know that. It’s in your family, too.|Then you see the puddle in front of those feet. It’s frozen into needles, and they’re all standing up like the hair on a cat.]
“Please don’t look at it,” whispers the child. “It does that when I’m afraid.”
Outside somebody’s hammering on the door of the shed.
> Take off your coat, and throw it over the child and the puddle => Under the coat it’s so quiet that you wonder if there was ever anybody there. -> men ; rel:haku_yuki+8 ; keep:coat
> Tip a barrel over the puddle => Fish, brine, a dreadful smell. The needles melt under it. “Thank you,” says the child from somewhere under a mackerel. -> men ; rel:haku_yuki+7 ; keep:fish ; happy+1
> “Breathe out. Slowly. Then it’ll lie down.” => [clan.yuki/clan.hozuki/clan.hoshigaki/clan.kaguya:“How do you know that?” “Mine does that, too,” you say.|You’ve got no idea if that’s true. You only say it as if you did.] The child stares at you as if you’d come down from the moon. Breathes out. The needles lie down. -> men ; rel:haku_yuki+9 ; keep:breathed
> Step aside => You’re only one person, and it’s a long list. You look at the wall. -> gone ; keep:aside
# gone
You hear the door, the boots, the barrel. And then you hear something else: a very low humming, like a big blade that’s being swung through fog. After that you don’t hear any boots any more.
When you turn round, the shed’s empty. On the lid of your barrel there’s a needle made of ice, and it’s pointing at you. It isn’t melting.
> Take it home with you => It takes three days until it’s gone. You look at it every evening. -> end ; trauma+5 ; keep:sawneedle ; rel:haku_yuki-4 ; log:In the harbour shed you looked away when they came for a child. Somebody else didn’t.
# men
There are three of them. The one with the list has got a cold. “Anybody here except you?” he asks. “We’re looking for a brat out of the snow country. Eight or so. His own father wanted to kill him, and now the father’s dead, with a house full of ice.”
He sniffs, and looks at the barrels.
> “Only me and the herrings. You’re welcome to count them.” => He looks at you. He looks at the herrings. -> lied / found ; test:intelligence|26
> “I saw something small run down to the pier. Barefoot.” => The footprints outside say otherwise, if anybody looks. You hope for the cold in his nose. -> lied / found ; test:speed|24 ; keep:pier
> [ninja:Show them your headband. “This shed’s already been done.”|Start crying, loudly.] => [ninja:“By whom?” “By me.” He puts a stroke on his list. A list’s got to have strokes.|Nobody likes a crying child. The one with the list looks at the ceiling, as if it were in charge.] -> lied ; keep:bluff
# lied @H
They go. You wait until the snow’s swallowed their steps, and then you wait the same time again.
The child creeps out. “Why did you do that?” he asks. It’s a he, you notice now. He asks it like somebody who wants to know the price. “I’m no use for anything.”
> “You don’t have to be any use for something like that.” => He tilts his head. It’s a completely new thought, and he’s holding it by the edge, as you’d hold somebody else’s cup. -> zabuza ; rel:haku_yuki+8 ; keep:nouse
> “You can help me carry the fish.” => He’s so relieved that it hurts to look at. He carries twice as much as you do. -> zabuza ; rel:haku_yuki+6 ; keep:carried
> “What’s your name?” => “Haku,” he says after a while. “It means white. My mother wanted something that you can’t see in the snow.” -> zabuza ; rel:haku_yuki+7 ; keep:name
# found @H
The one with the list bends down and pulls the barrel away. The puddle rises.
It’s over very quickly. You don’t see it, you only hear it: a low humming, like a big blade in fog. When you open your eyes there are three pairs of boots lying in the snow, and somebody’s wiping a sword on your coat.
> Don’t breathe => “You can go on breathing,” says a hoarse voice. “I’m not on duty.” -> zabuza ; trauma+4 ; keep:sawblood
# zabuza @H
He’s sitting on a barrel, and it’s impossible to say for how long. Bandages up to his nose, no eyebrows, and on his back a sword that’s as long as he is. Zabuza Momochi. Children in Kiri have got to eat up their soup because of him.
“That’s mine,” he says, and he means the child. “I left it here for half an hour.”
And the boy shines. You’ve never seen anybody so glad to belong to somebody.
“He’s my tool,” says Zabuza to you. “Do you understand? You don’t cry over tools, and you don’t wrap them up in coats either.” [coat:He throws you your coat. The boy’s folded it.|He looks at the boy’s bare feet, and then very quickly at the wall.]
> “Tools need shoes in winter, too. Otherwise they rust.” => It’s silent. Then there’s a noise under the bandages, and nobody can prove that it was a laugh. Next week the boy’s wearing boots. They’re far too big. -> needle ; rel:haku_yuki+8 ; rel:zabuza_momochi+10 ; keep:shoes
> “He isn’t a tool.” => “No?” says Zabuza. “Then ask him.” You look at the boy. The boy nods hard. “Please,” he says, “don’t take that away from me.” -> needle ; rel:zabuza_momochi+4 ; keep:argued
> Say nothing. You’ve seen nothing. => “Clever,” says Zabuza. “I’ll remember that.” With him it could mean anything. -> needle ; rel:zabuza_momochi+6 ; keep:silent
# needle @H
They go out into the fog. The boy comes running back once more, and puts something in your hand. It’s a needle, a real one made of steel, as thin as a hair.
“That’s so that you’ve got something from me,” he says. “I haven’t got anything that’s no use, so I took this.”
> Put it in your collar => From that day on you’ve always got it with you. It’s never pricked you. -> end ; keep:gotneedle ; item:Haku’s needle=A steel needle, thin as a hair. He had nothing that was no use, so he gave you this. ; rel:haku_yuki+6 ; tell:haku_yuki={S} hid me behind the barrels. ; tell:zabuza_momochi={S} kept quiet about the boy. ; log:In the harbour of Kiri you hid a boy called Haku, and he gave you a needle for it.
> “Then I’ll give you something as well.” Your scarf. => He asks what it’s for. “Against the cold,” you say. “I don’t get cold,” says Haku. He puts it on, all the same, and doesn’t take it off again that winter. -> end ; keep:gotneedle ; keep:scarf ; item:Haku’s needle=A steel needle, thin as a hair. He had nothing that was no use, so he gave you this. ; rel:haku_yuki+10 ; tell:haku_yuki={S} gave me a scarf that I did not need. I still have it. ; log:In the harbour of Kiri you hid a boy called Haku. You got a needle, and he got a scarf.`},

{id:'chain',t:'The Harbour Chain',i:'⛓️',a:[8,78],yr:[71,71],now:true,pr:90,when:'here.zabuza_momochi',p:'Kiri, in the longest fog of the year',d:'All the bells are ringing. Somebody’s tried to kill the Mizukage. There’s a scratching at your shutter.',b:`
# shutter @H
The bells have been ringing for an hour. The whole harbour’s shut, with the big chain across the mouth, and you can’t see your own hand outside. There’s a scratching at your shutter. [aside:Outside stands somebody that you’ve only seen once, behind a barrel, and only for as long as it takes to look away.|It’s so polite that only one person comes to mind.]
Haku’s [scarf:wearing your scarf. It’s got dark patches, and it isn’t his blood.|grown. He’s got blood on his hands, and it isn’t his.] “I’m sorry to disturb you,” he says. “I need thread, hot water, and a way out of the harbour. He’s still alive. The others aren’t.”
Zabuza’s tried to kill the Mizukage. Zabuza hasn’t managed it.
> Let him in => He counts your exits while he’s wiping his feet. -> choose ; rel:haku_yuki+6 ; keep:letin
> “Why did he do it?” => “Because somebody had to,” says Haku. “He says that it was for money. He always says that.” [clan.yuki/clan.hozuki/clan.hoshigaki/clan.kaguya:You think of the lists. Your name’s been on one of them since last spring.|You think of the lists, and of the houses in your street that are empty now.] -> choose ; keep:reason
> Shut the shutter => You hear him bow. You really do hear it. Then there’s only fog, and the bells. -> end ; keep:shut ; rel:haku_yuki-12 ; trauma+6 ; log:In the night of the bells Haku knocked at your shutter, and you didn’t open it.
# choose @H
You’ve got a sewing box, you’ve got a kettle, and [chunin:you’ve got the watch at the chain tonight. In a quarter of an hour you’re supposed to be there.|you know the man who’s got the watch at the chain tonight. He drinks.] It’s not enough time for everything.
> First the wound => He’s lying in the boathouse among the nets, and he’s taking up all the room. -> sew ; keep:sewed
> First the chain. He’ll have to hold out. => Haku looks at you for a second. He nods. “He can hold out,” he says, more to himself. -> winch
> “You can stay here, Haku. You. I could hide you. Not him.” => He really thinks about it, out of politeness. -> stay
# stay @H
“You’re very kind,” says Haku. “But if I stay here, I’m somebody who’s hiding. If I go with him, I’m somebody that he needs.”
“He’d leave you lying there if it were the other way round.”
“Yes,” says Haku. “He’d say that. And then he’d turn round.” He smiles. “You don’t know him as he is when it’s snowing.”
> “And you? What do YOU need?” => Nobody’s ever asked him that, and there’s no answer in him that he could reach. “Thread,” he says at last. “And hot water.” -> sew ; rel:haku_yuki+9 ; keep:askedneed ; keep:sewed
> Fetch the sewing box => “Thank you,” he says. He says it as if you’d understood something. You’re not sure of that. -> sew ; rel:haku_yuki+4 ; keep:sewed
# sew @H
The Demon of the Mist’s got a hole in his side that you could put your fist in. “If it’s crooked,” he says between his teeth, “I’ll kill you.” Then he sees who it is. “The one with the herrings,” he says, and lays his head back.
Haku’s holding the lamp. It isn’t shaking. But the water in the bowl’s frozen.
> Sew => Your hands remember every sail, every coat, every net. -> sewn / badly ; test:intelligence|34
> “Haku, put your hand on it. Cold. Very cold.” => He understands at once. The bleeding slows down as if somebody had shut a door. “I didn’t know that it could do that,” whispers Haku. “Something good.” -> sewn ; rel:haku_yuki+10 ; keep:coldhand
# sewn @H
Nineteen stitches. Zabuza’s counted. “It’s not crooked,” he says.
Haku’s let out his breath. And Zabuza’s seen it, and says roughly: “Stop standing there like that. Go and see to the boat.” When the boy’s out: “If I don’t come through, tell him that he was a bad tool. Then he won’t cry.”
> “I’ll tell him no such thing.” => He looks at the ceiling for a long time. “No,” he says. “You wouldn’t.” -> winch ; rel:zabuza_momochi+14 ; keep:heardhim
> “He’d cry all the same. You know that.” => “Shut up and tie the knot,” says Zabuza Momochi. His voice isn’t quite as it should be. -> winch ; rel:zabuza_momochi+12 ; keep:heardhim
# badly @H
It’s crooked. It’ll hold for a week, and hurt for a year. Zabuza looks down at it. “I’ve had worse,” he says. “From better people.” That’s as near as he gets to a thank you.
> Wash your hands, and go to the chain => The water in the bowl’s pink, and there’s a thin skin of ice on it. -> winch ; rel:zabuza_momochi+5
# winch @H
The chain hangs on a winch as big as a house, and it screams when it’s moved. Every sentry in Kiri knows that sound. In the fog there are lanterns, a lot of them, and they’re coming nearer in a line.
> Pour lamp oil over the teeth, and turn it slowly, slowly => Link by link. Your arms are burning. The boat’s going under it already. -> out / heard ; test:strength|44
> Send the lanterns the wrong way => You run along the other pier and shout: “HERE! HE’S OVER HERE!” It’s your own village, and you’re lying to it at the top of your voice. -> out / heard ; test:speed|44 ; keep:liedtokiri
> Give the signal. Let them be caught. => One pull at the rope would be enough. It’s your village. It’s your duty. The rope’s in your hand. -> betrayed ; keep:rope
# betrayed @H
You pull. The bell over the winch rings, and all the lanterns turn round at the same time.
The boat’s right underneath you. Haku’s looking up. He isn’t angry. He looks at you like somebody who’s got an answer to an old question.
Then the whole harbour freezes. From one wall to the other, with a crack like a mountain, and over the ice, chain or no chain, runs a boy with a grown man on his back.
> Let go of the rope => They get away. They’d have got away anyway. You’re left with that. -> end ; keep:traitor ; rel:haku_yuki-30 ; rel:zabuza_momochi-30 ; rep+4 ; trauma+8 ; tell:haku_yuki={S} rang the bell. ; log:In the night of the bells you gave Haku and Zabuza away. They got away over the ice.
# heard
It screams. It screams right across the harbour, and the first lantern’s round the corner. [ninja:“What’s going on here?” a captain bellows. You know him.|“You there! Stand still!”]
> Stand in his way with your arms spread out => “The winch’s broken!” you shout. “Help me!” And he, idiot that he is, helps you. With both hands. In the wrong direction. -> out ; keep:helpedbyfool ; happy+3
> Let go, and fight your way through => It’s only one man, and it’s only fog. -> out / hit ; fight:The harbour captain
# hit @H
You’re lying on the planks and can’t get any air. Above you there’s a sword. Then the captain gets very stiff and falls over like a tree, with a needle in his neck.
“He’s only asleep,” says Haku’s voice in the fog. “I know the place. I’ll show you some time.”
> Get up => The chain’s down. You don’t know who did that. -> out ; hp-14 ; keep:savedbyhaku ; rel:haku_yuki+5
# out @H
The boat’s only a dark patch now. Haku’s standing at the back. He can’t call out, so he does something else: he puts his hand into the water, and a thin line of ice runs over the whole harbour back to you, until it’s touching the tip of your shoe.
> Touch it => It’s cold, and then it’s gone. -> end ; keep:helpedflee ; rel:haku_yuki+14 ; rel:zabuza_momochi+10 ; tell:haku_yuki={S} opened the chain. ; tell:zabuza_momochi={S} got us out of the harbour. ; log:In the night of the bells you got Haku and Zabuza out of the harbour of Kiri.
> Lift your hand => You don’t know if he can see it. In Kiri you never know that. -> end ; keep:helpedflee ; rel:haku_yuki+12 ; rel:zabuza_momochi+10 ; tell:haku_yuki={S} waved. I saw it. ; tell:zabuza_momochi={S} got us out of the harbour. ; log:In the night of the bells you got Haku and Zabuza out of the harbour of Kiri.`},

{id:'mask',t:'What You Pick at Dawn',i:'🌿',a:[9,79],yr:[72,74],pr:40,when:'here.zabuza_momochi',p:'A meadow far from Kiri',d:'You’re on the road, a long way from home. In the wet grass somebody’s picking herbs, and there’s a hunter’s mask lying next to them.',b:`
# meadow @H
You’re [ninja:on your way back from a delivery to the coast|travelling with a cart full of dried fish], and you’ve slept badly. The sun isn’t up yet. In the meadow behind the inn somebody’s kneeling in the grass in a pink robe, picking herbs and humming.
Next to the basket there’s a white mask. It’s the kind that the hunters from Kiri wear, those who go after deserters.
[traitor:Then the humming stops. “You rang the bell,” says Haku. He doesn’t get up. “I’ve often thought about it. It was your village. I’d have done it, too, if it had been mine.”|shut:Then the humming stops. “You didn’t open,” says Haku in a friendly voice. “That’s all right. There were a lot of shutters.”|“Good morning,” says Haku without turning round. “You still put your left foot down harder.”]
> ?gotneedle| “I’ve still got your needle.” => He turns round now. His whole face has changed, and it’s still the one from behind the barrels. “You kept it?” he says. “It isn’t even a good one.” -> herbs ; rel:haku_yuki+6
> “Are you hunting deserters now?” => “I’m hunting one,” says Haku. “Every time somebody else finds him, I get there first, I kill him, and I take the body away with me.” He smiles. “He’s been dead four times this year already. It makes him very bad-tempered.” -> herbs ; keep:maskask
> ?traitor/shut| “I’m sorry.” => He puts a stalk in the basket. He thinks about it properly, as he does with everything. “It’s heavy, isn’t it?” he says. “Put it here with the rest.” -> herbs ; rel:haku_yuki+14 ; heal+5 ; keep:sorry
# herbs @H
You help him. This one’s for fever, that one’s against pain, and this one, with the small white flowers, is no use at all. He’s got a whole handful of it.
“Zabuza hasn’t noticed yet,” he says. “I put it in his tea because it smells nice. He says that the tea’s got better.”
> “So you do pick something that’s no use.” => He looks at the flowers in his hand, quite startled, like somebody who’s been caught. -> talk ; rel:haku_yuki+8 ; keep:useless
> “How is he?” => “He talks in his sleep,” says Haku. “He counts. He was in a class once, and he counts them. In the morning he’s always especially rude.” -> talk ; rel:haku_yuki+5
# talk @H
The sun’s coming up. He asks you something, and you notice that he’s been carrying it about with him for a long time.
“Is there somebody that you’d really like to protect?” asks Haku. “I believe that people only get strong then. Truly strong. For the others it’s only practice.”
> “Yes. Somebody at home.” => “Then you know it,” he says, content. “Then I don’t need to explain anything to you.” -> trick ; rel:haku_yuki+6 ; keep:someone
> “You. When you were sitting behind that barrel.” => He doesn’t say anything for a very long time. He sorts all the stalks by length, and then he sorts them again. “But I wasn’t any use to you,” he says at last, quite helplessly. “No,” you say. “None at all.” -> trick ; rel:haku_yuki+14 ; keep:youdid
> “Yes. And who’s protecting you?” => “I’m the one who protects,” says Haku. You leave it standing there in the grass, and he goes round it a few times with his eyes. -> trick ; rel:haku_yuki+8 ; keep:whoprotects
# trick @H
“Come here,” says Haku. “I owe you something. I’ll show you how you kill somebody who’s supposed to stay alive.”
He takes your hand and puts your finger on a place at the side of his neck. There’s a pulse, quick and light like a bird’s. “Here. And here. As thin as a hair, and only so deep. The heart’s then so quiet that nobody can hear it. For a day, sometimes for two. Everybody thinks that you’re dead. If you hit it a hair’s breadth next to it, then they’re right.”
He gives you a needle, and turns his neck towards you.
> Do it. Your hand’s got to know it. => He trusts you completely. That makes it harder, not easier. -> hit / miss ; test:perception|36
> Practise on a melon first => He laughs. You hadn’t known that he could. You kill eleven melons, and with the twelfth he says: “That one’s only asleep.” You eat the others for breakfast. -> hit ; keep:melons ; happy+5
> “No. I’m not going to stick a needle in your neck.” => He lowers his hand. “It would’ve been good if somebody besides me had been able to do it,” he says. -> fire ; keep:refusedtrick
# miss @H
He goes white, and coughs, and there’s frost on his lips. After a few very long breaths he’s back again. “A hair too low,” he says kindly. “Again. Now you know how it feels.”
> Again => This time you shut your eyes, and only listen with your finger. -> hit ; keep:secondtry ; trauma+1
# hit @H
He sinks into the grass like a coat that somebody’s dropped. No breath. No pulse. The birds go on singing. You sit next to him, and it’s the longest hour of your life, until his eyelashes move.
“Did it look real?” asks Haku.
“Too real,” you say.
> “When will I ever need that?” => “I hope never,” says Haku. He wraps three needles in a leaf for you, and that’s the end of the lesson. -> fire ; keep:point ; stat:perception+1 ; rel:haku_yuki+8
# fire @H
In the evening there’s a fire a bit away from the road, and next to it, on a much too small stool, sits Zabuza. [traitor:He’s got his sword across his knees. “I ought to kill you,” he says. “The boy says no. So sit down.”|heardhim:“The one with the herrings,” he growls, and pushes a bowl over to you with his foot. In his language that’s a hug.|“You again,” he says. He doesn’t get up. But he does move his sword, so that there’s room.]
He’s got a new employer, he tells you. A little fat man with a lot of ships. It’s about a bridge.
“That’s not what you left Kiri for,” you say. He spits into the fire. “An army costs money,” says Zabuza. “Then I’ll go back, and finish it.”
Haku’s fallen asleep, sitting up. Without looking, Zabuza takes off his jacket and throws it over him. He notices that you’ve seen it.
> “Tools rust.” => It’s quiet for a long time. “Yes,” says Zabuza. -> end ; keep:sawjacket ; rel:zabuza_momochi+14 ; rel:haku_yuki+4 ; tell:zabuza_momochi={S} saw the thing with the jacket, and kept quiet about it. ; log:In a meadow far from Kiri you met Haku again, and he showed you a place on the neck.
> “Tell him, some time.” => “Tell him what?” asks Zabuza, and his look’s supposed to be the end of it. “You know what,” you say. He turns the meat, although it’s long since done. -> end ; keep:sawjacket ; keep:toldzabuza ; rel:zabuza_momochi+10 ; log:In a meadow far from Kiri you met Haku again. You told Zabuza something that he already knew.
> Say goodbye, and go on your way => In the morning there’s a bunch of herbs on your cart. It’s the ones with the small white flowers. -> end ; rel:haku_yuki+5 ; log:In a meadow far from Kiri you met Haku again, and he gave you flowers that are no use.`},

{id:'bridge',t:'The Unfinished Bridge',i:'🌉',a:[10,80],yr:[75,75],now:true,pr:95,when:'here.zabuza_momochi',p:'The Land of Waves',d:'A small packet has come, without a sender. In it is a needle, and a piece of paper with one sentence on it.',b:`
# packet
“You needn’t help,” it says on the paper. “I’d only like there to be somebody who’s seen me.” Below it there’s a drawing of a bridge that stops in the middle.
You know what it’s about, everybody in the harbours does. In the Land of Waves an old man’s building a bridge, against the will of a shipowner called Gatō. Konoha’s sent people: a jōnin with silver hair, and three children. And Gatō’s hired the Demon of the Mist.
> Leave at once => You get there on the evening before it. -> hut ; keep:early
> First tell somebody where you’re going => It costs you a night. You reach the coast at dawn, and there’s fog on the water that isn’t weather. -> fog ; keep:lateboat
# hut @H
It’s a house in the trees. Zabuza’s lying on a bed, and he’s been dead for a week, in the way that Haku does it. He can move his fingers again.
“I met a boy today, in the forest,” says Haku. He’s boiling water. “He was asleep in the grass because he’d trained until he fell over. I asked him who for. He’s got somebody that he’d like to protect.” He puts the lid on very carefully. “I liked him. I’ll have to kill him tomorrow, I think.”
> “You don’t want to.” => “No,” says Haku. “But nobody’s asked the needle, either.” -> beds ; rel:haku_yuki+5
> “Come away. Tonight. All three of us.” => From the bed comes a dry noise. “And live on what? On herbs?” But he hasn’t said no. He’s looking at the boy’s back. -> beds ; keep:comeaway ; rel:haku_yuki+6
> “And if you were allowed to be no use for once? Only tomorrow?” => He’s forgotten the water. It boils over. “I’ve thought about that,” he says very quietly. “[useless/youdid:Since the meadow|Sometimes, when it’s snowing]. It frightened me.” -> beds ; keep:seed ; rel:haku_yuki+12
# beds
Later Haku’s asleep. You and Zabuza are looking at the same crack in the ceiling.
“Gatō isn’t going to pay,” says Zabuza. “I’ve seen his face. Tomorrow he’ll let us do the work, and afterwards he’ll come with every knife that he can get for little money.” He opens and shuts his hand. “I’ll manage them. With one arm if I’ve got to. But the boy will do something stupid.”
“What?”
“He’ll jump in front of me,” says Zabuza. “I see it every night.”
> [point:“I know the place on the neck. If it comes to that, he’ll drop before he can jump.”|“Where do I have to hit him, so that he drops, and lives?”] => He turns his head. It’s the longest look that you’ve ever had from him. “A hair’s breadth,” says Zabuza. “If you miss, I’ll find you. In this world or in the next one.” After a while: “Do it.” -> fog ; keep:pact ; rel:zabuza_momochi+15
> “Then give him an order. That he’s got to live.” => “I’ve given him a great many orders,” says Zabuza. “He’s only ever broken the one that says that he’s not to care about me.” -> fog ; keep:order ; rel:zabuza_momochi+6
> “Then tell him that he isn’t a tool.” => He doesn’t answer. But in the night you wake up once, and he’s sitting on the edge of the other bed, and he’s got one big hand on the boy’s hair. It’s as if he were holding something down that could blow away. -> fog ; keep:hand ; rel:zabuza_momochi+8
# fog @H
Fog on the bridge. It stops in the middle, there’s only sea after that. You’re crouching behind a pile of planks, and you can see both of them: out there Zabuza and the silver-haired man, and here, quite near, a dome of ice mirrors, and Haku’s in every one of them.
In the middle there are two boys. The dark one’s down already, with needles all over him. The blond one’s standing over him, and something red’s smoking off his skin.
The mirrors break. All of them.
And then the blond boy’s got his fist in front of Haku’s face, and it stops there. The mask falls down in two halves. “You?” says the boy. “From the forest?”
> Look at the dark-haired boy => You see it at once, because you know the place. He isn’t dead. A hair’s breadth, every single time. He never wanted to. -> asks ; keep:sawmercy ; rel:haku_yuki+4
> Go nearer => The wood creaks. Haku knows your step. He doesn’t turn round, but his shoulders do something, as if they’d put a load down. He’s been seen. -> asks ; rel:haku_yuki+6
# asks @H
“Kill me,” Haku says to the boy. He says it quite politely. “I’ve lost. He can’t use me any more. Do you know what it’s like, not to be any use to anybody?”
“That’s not a REASON!” shouts the boy. He’s crying.
And out there in the fog begins a sound like a thousand birds. The silver-haired man’s holding lightning in his hand. Dogs are hanging on to Zabuza’s arms and legs, and he can’t move.
Haku’s lifted his head. You know that look. You know what he’s going to do before he does.
> ?point/pact| The needle. The place on the neck. Now. => A hair’s breadth. Your hand’s got to know it. -> asleep / jumped ; test:perception|58 ; keep:threw
> ?seed/youdid/askedneed| “HAKU! WHO’S GOING TO PICK THE WHITE FLOWERS?” => It’s the stupidest sentence that’s ever been shouted on a battlefield. His foot’s already off the ground. It hesitates. Only for one breath. -> breath ; rel:haku_yuki+10
> Throw yourself at the silver-haired man => You don’t have to win. You’ve only got to be in the way. -> pushed / jumped ; test:speed|46
> Run. Reach him. Hold him. => He’s made of ice and wind. Nobody’s ever held him. -> jumped
# asleep @H
He drops, in the middle of the first step, like a coat that somebody’s let go of. The last mirror’s empty. It cracks from top to bottom.
Zabuza’s seen it. With lightning in front of his chest, and a dog on each arm, he’s seen it, and under the bandages there’s something on his face that nobody in Kiri would believe you.
“Good,” he says. Then, to the silver-haired man: “Now we can.”
> “WAIT!” you shout. “LOOK BEHIND YOU! ALL OF YOU!” => At the end of the bridge there are lanterns. Fifty, a hundred. In front of them stands a little fat man with a stick. -> gato ; keep:hakulives ; rel:zabuza_momochi+12
# breath @H
A breath is all that the blond boy needs. He doesn’t know any jutsu for this. He simply falls round Haku’s legs with his whole weight, and holds on, and howls: “YOU’RE NOT GOING! YOU’RE STAYING HERE!”
Haku could shake him off. Haku’s killed people who were heavier. He’s looking down at that yellow hair, and his hands are hanging there, and don’t know what they’re for.
And the lightning gets there without anybody jumping. Zabuza’s turned himself so that it takes the arm, and not the heart.
> “STOP! LOOK BEHIND YOU!” => At the end of the bridge there are lanterns. Fifty, a hundred. In front of them stands a little fat man with a stick. -> gato ; keep:hakulives ; keep:held ; rel:haku_yuki+10
# pushed @H
You hit him from the side, at full speed. The lightning goes past your ear, past Haku’s hair, and into the stone. It leaves a hole that you could sleep in. The silver-haired man looks at you with one red eye, and he’s got to decide whether you’re an enemy.
“Look at the boy,” you gasp. “Look where he’s standing.”
He looks. Haku’s standing in front of Zabuza with his arms spread out, and his eyes shut. He’s still waiting for it.
> “It’s over. Look behind you.” => At the end of the bridge there are lanterns. Fifty, a hundred. In front of them stands a little fat man with a stick. -> gato ; keep:hakulives ; wound:lightning burns|2|18 ; rel:haku_yuki+12
# jumped @H
?threw| It’s a hair too low. Haku stumbles, his lips go white, and he looks round at you, astonished. But he doesn’t fall. He’s got one mirror left, and from there it’s only one step to Zabuza.
He’s faster than you. He’s always been faster than everybody.
When the fog lifts, he’s standing in front of Zabuza with his arms spread out, and the lightning’s gone through him. He isn’t in pain any more. He’s looking over the silver-haired man’s shoulder, straight at you, and he looks as he did that time in the shed: glad to belong to somebody.
> Look at him. That’s what he asked you for. => You don’t look away. It’s the only thing that he ever wished for himself, and you do it properly. -> gato ; trauma+12 ; keep:hakudead
# gato
“Well, well,” says Gatō. “The Demon of the Mist. A poor little beaten puppy, more like.” [hakudead:He walks up to Haku and pokes him with his stick. “Is that one finished as well?”|He looks at Haku, who’s lying there in the lap of the blond boy. “And that thing’s broken? Saves me a wage.”]
It gets very quiet. The blond boy’s begun to shout at Zabuza. That he can’t just stand there. That Haku gave everything for him. That he can’t really not feel ANYTHING.
“Boy,” says Zabuza. “Not one more word.” The bandages have slipped. He’s crying. He’s doing it badly, like somebody who’s never practised.
“Somebody give me a knife.”
> Give him yours => Both of his arms are useless. He takes it between his teeth. -> hundred ; rel:zabuza_momochi+12 ; keep:gaveknife
> “You’ve got two arms. They’re mine. I’m coming with you.” => He looks you up and down. [sewed/heardhim/sawjacket/pact:“The one with the herrings,” he says.|“I hardly know you,” he says. “Good. Then I needn’t be polite.”] Then he laughs, hoarsely and loudly, and it’s the first time that you’ve heard it. -> together ; keep:withhim ; rel:zabuza_momochi+15
# hundred
He goes through a hundred men like a wind through reeds. He doesn’t stop for any of the blades. You count eight, nine, eleven of them in his back, and he goes on. When he’s standing in front of Gatō, there’s nobody behind the bandages any more except for the demon that they always wanted.
Afterwards he lies on the planks, and there are none of Gatō’s men left who’d want to be paid.
> [hakulives:Carry Haku over to him|Lay Haku down next to him] => It’s begun to snow. In this land, in this month, that never happens. -> snow ; keep:zabuzadead
# together
“Left side,” says Zabuza, and that’s the whole plan.
There are a great many of them. You see teeth, sticks, cheap knives. And you see a man who’s fighting with his feet, his shoulders and his teeth, and who, every time that one of them gets behind you, happens to be standing there already.
> To Gatō. Right through the middle. => It’s only forty steps. -> alive / fell ; fight:Gatō’s hired knives
# alive
Gatō’s got to the edge, where the bridge stops. “I’ll pay you double,” he says. “Triple!”
“You laughed about the boy,” says Zabuza. After that there’s a splash, and a stick with a silver knob that nobody needs any more.
Then his legs give way. He’s got four knives in him. He ought to have eleven. The other seven, you find out later, are more or less in your coat.
> “Sit down. I’ve got thread with me.” => “If it’s crooked,” says Zabuza. “Yes, yes,” you say. It begins to snow. -> snow ; keep:bothlive ; hp-10
# fell
You go down, five steps too early. It’s dark, and there are boots everywhere. Then something heavy falls over you, and stays there. It’s Zabuza. He’s holding himself up on his elbows, and all the knives that were meant for you are looking for him.
“Tell the boy,” he says into your ear. And then he does tell you, after all, all of it, quite fast.
When it gets light, there’s nobody standing there any more. Not even Gatō.
> Crawl out from under him => It’s begun to snow. -> snow ; wound:cuts all over|2|22 ; keep:zabuzadead ; keep:message
# snow
[hakulives:In the afternoon Haku opens his eyes. The first thing that he does is count who’s there.|There are two graves on the hill above the sea, and the big sword’s stuck into one of them. The blond boy’s brought a rice ball, and he’s arguing with the girl about whether you’re allowed to eat it.]
[bothlive:Next to him on the planks lies Zabuza, stitched up like an old sail, and he’s snoring.|]
> ?bothlive&hakulives| “He’s asleep. He’s been holding your sleeve the whole time.” => Haku looks at the big fist round his sleeve. He doesn’t move, all day long, so that it won’t let go. -> after ; save:haku_yuki=Somebody knew the place on his neck, or the right word, on the bridge in the Land of Waves ; save:zabuza_momochi=Stitched up on the bridge in the Land of Waves ; rel:haku_yuki+20 ; rel:zabuza_momochi+10
> ?bothlive&hakudead| Sit down next to Zabuza, who’s sitting next to the grave => He doesn’t speak for three days. On the fourth he asks you which ones they are, the ones with the small white flowers. He plants them himself. Badly. -> end ; kill:haku_yuki=Threw himself in front of Zabuza on the bridge in the Land of Waves ; save:zabuza_momochi=Stitched up on the bridge in the Land of Waves ; end:zabuza ; rel:zabuza_momochi+15 ; trauma+4 ; line:needle=Somebody in our family saw Haku of the ice, and did not look away. ; log:Haku died on the bridge. Zabuza lives, and plants white flowers.
> ?zabuzadead&hakulives| Tell him => He asks only one thing: whether Zabuza was alone. “No,” you say. [message:And then you tell him what you’re supposed to tell him, word for word.|“He cried,” you say. “For you. In front of everybody.”] Haku puts both hands over his mouth. -> after ; save:haku_yuki=Somebody knew the place on his neck, or the right word, on the bridge in the Land of Waves ; kill:zabuza_momochi=Killed Gatō and fell on the bridge in the Land of Waves ; rel:haku_yuki+15 ; trauma+4
> ?zabuzadead&hakudead| Stick the needle into the earth, between the two of them => “I’ve seen you,” you say. It’s only a few words. They’re the ones that he asked for. -> end ; kill:haku_yuki=Threw himself in front of Zabuza on the bridge in the Land of Waves ; kill:zabuza_momochi=Killed Gatō and fell on the bridge in the Land of Waves ; end:grave ; line:needle=Somebody in our family saw Haku of the ice, and did not look away. ; heal+3 ; log:Haku and Zabuza lie on a hill above the sea. You were there, and you didn’t look away.
> Go down to the sea for a moment => The snow’s falling into the water, and it doesn’t make any noise. After a while you go back up. -> snow
# after @H
Weeks later you’re sitting on the finished bridge, with your legs over the edge. They’ve given it a name, it’s after the blond boy. Haku’s next to you. He hasn’t got a mask any more. The two halves are in the sea.
“What am I for, now?” he asks.
[bothlive:Behind you somebody’s swearing at a fishing net. Zabuza’s been trying for a week to mend it with one arm in a sling. It’s the most dangerous net in the Land of Waves.|On the hill the big sword’s stuck in the earth, and somebody hangs flowers on it every morning.]
> “For nothing. You’re just here.” => He tries it out, like boots that are too big. “Just here,” says Haku. He looks at his hands. After a while he puts one of them into the water below him, and out on the sea, for no reason at all, a flower of ice opens. -> end ; end:haku ; rel:haku_yuki+15 ; happy+10 ; heal+8 ; line:needle=Somebody in our family hid Haku of the ice behind fish barrels, and later held him back on a bridge. ; tell:haku_yuki={S} says that I am just here. ; log:Haku lives. He’s learning to be no use.
> “I don’t know. But the old man still needs somebody for his nets.” => “I can do nets,” says Haku quickly. Then he hears himself, and begins to laugh, until he’s got to hold on to the railing. “Tomorrow,” he says. “Today I’m not doing anything.” -> end ; end:haku ; rel:haku_yuki+12 ; happy+8 ; line:needle=Somebody in our family hid Haku of the ice behind fish barrels, and later held him back on a bridge. ; tell:haku_yuki={S} came when I asked for it. ; log:Haku lives. He’s got a hut in the Land of Waves, and a day off.`}
]});

ENGINE.define('story','madara_falcon',{title:'One Falcon, Two Nests',icon:'🦅',when:'year.m18.m5',gap:2,w:{M:'madara_uchiha'},chapters:[
{id:'cliff',t:'The Same Nest',i:'🪺',a:[7,60],yr:[-18,-8],pr:34,asks:99,p:'A cliff on the border',d:'You’ve been climbing since dawn, because of a falcon’s nest. Somebody else is coming up from the other side.',b:`
# cliff @M
It’s the time in which a child learns to count by the graves. But on this cliff there’s a falcon’s nest, and whoever’s got a falcon gets news a day earlier than everybody else. So you’re climbing.
Your hand reaches over the last edge. Another hand reaches over it from the other side at the same moment. After that comes a lot of black hair, and under it a very annoyed face.
[clan.uchiha:It’s Madara. He’s Tajima’s son, and he’s supposed to be on watch, just like you.|clan.senju:He’s got a fan on his collar. An Uchiha. You’ve learned what you’ve got to do now, long before you learned how to read.|He’s got a fan on his collar. An Uchiha. Your people make a wide circle round that sign.]
“I was here first,” says Madara Uchiha.
> “You’ve got moss in your hair.” => He reaches up. There really is moss. While he’s busy with it, you pull yourself up over the edge. -> nest ; rel:madara_uchiha+5 ; happy+2
> “By a finger. Which finger do you want to keep?” => His eyes narrow. Then he laughs, a short, surprised bark. “That was good,” he says. “I’ll use that.” -> nest ; rel:madara_uchiha+6 ; keep:bold
> Reach for your knife => He’s already got his. So there you both hang, each with one hand on the rock and the other one on a blade, forty metres above the ground. After a while your arms get tired. “This is stupid,” says Madara. -> nest ; keep:knives
# nest @M
In the nest there’s one single chick. Ugly, grey, with a beak that’s too big. Next to it are two empty shells, and there’s no mother anywhere. There’s an arrow in the bush below.
“One,” says Madara. “And two of us.”
He’s sat down on the edge so that he can see you and has the rock behind him. You notice that. When you move round him to get a better look at the chick, he turns with you, the whole time.
> “Why do you keep turning round?” => “I can’t have anybody behind me,” he says. “Then I can’t do anything. I can’t think. I can’t even...” He goes red up to his ears. “Never mind what.” -> back ; rel:madara_uchiha+5 ; keep:knowsback
> “Who gets it?” => “Whoever it goes to,” says Madara. He whistles. You whistle, too. The chick looks from one to the other, falls over, and is sick on both of you. -> back ; happy+3 ; keep:sick
> Feed it => You’ve got dried meat, he’s got the patience. You chew, he holds. For something like this you need four hands, it turns out. -> back ; rel:madara_uchiha+7 ; keep:fed
# back @M
“I had brothers,” says Madara, without your having asked. He says it to the chick. “Four. Now I’ve got one. Izuna. If anything happens to him, I’ll set the world on fire.”
He isn’t boasting. It sounds like somebody telling you what the weather’s going to be like.
> Tell him about somebody you’ve lost => You tell him. He listens with his whole face. When you’ve finished he says the name once, so that he’s got it right. -> split ; rel:madara_uchiha+9 ; keep:toldlost ; heal+3
> “Burning doesn’t bring anybody back.” => “No,” says Madara. “But it’s warm.” You’ll often think of that later. -> split ; rel:madara_uchiha+3 ; keep:warm
> “Then take good care of him.” => “I never sleep before he does,” he says, as if that were the most natural thing in the world. -> split ; rel:madara_uchiha+6 ; keep:care
# split @M
In the end you agree on something that no clan would ever sign: it’ll have two nests. One month here, one month there. It’ll learn to fly between you. And nobody at home will ever hear about it.
“It needs a name,” says Madara.
> “Moss.” => He looks at you for a long time to see if you mean it. The chick makes a noise. “It’s agreed,” says Madara with dignity. -> end ; q:falcon=Moss ; keep:shared ; rel:madara_uchiha+8 ; tell:madara_uchiha={S} climbed for the same falcon. We called it Moss. ; log:On a cliff on the border you and Madara found a falcon chick, and shared it.
> “Truce.” => It’s a word that you both only know from old people. “It won’t last, with that name,” says Madara. But he says it to the chick, very quietly, to see if it’ll listen. It does. -> end ; q:falcon=Truce ; keep:shared ; rel:madara_uchiha+8 ; tell:madara_uchiha={S} climbed for the same falcon, and called it Truce. ; log:On a cliff on the border you and Madara found a falcon chick, and called it Truce.
> “You have it. All of it. I’ll only visit.” => He can’t cope with that. All the way down he’s looking for the catch. “I’m calling it Debt, then,” he shouts up to you from below. “So that I don’t forget!” -> end ; q:falcon=Debt ; keep:shared ; keep:gave ; rel:madara_uchiha+14 ; tell:madara_uchiha={S} left me the falcon. I still owe something for it. ; log:On a cliff on the border you left Madara a falcon chick.`},

{id:'letter',t:'What It Had on Its Leg',i:'🪶',a:[9,62],yr:[-14,-4],pr:36,p:'A camp, the night before a battle',d:'The falcon’s come at the wrong time, and with something on its leg that isn’t for you.',b:`
# camp
[q.falcon:{q:falcon}’s grown into something that other birds go round. For years it’s been flying between two camps which only ever send each other arrows. It’s brought you feathers, a tooth, once half a rice cake. Madara’s letters are very short. “It eats too much at your place,” he wrote in spring.|A falcon’s landed on your tent. You’ve never seen it before, but it’s used to people.]
Tonight it isn’t your month. It’s got a red thread on its leg, and a strip of paper that’s rolled up very tightly. Tomorrow there’s going to be a battle down in the valley.
> Read it => ‘Ford at first light. Izuna in front with nine. The rest come through the wood when they’re in the water.’ It’s his handwriting. It’s not for you. The bird’s simply flown to its other nest out of habit. -> know ; keep:read
> Give the bird something to eat first => It eats as if it hadn’t seen anything for days. The strip of paper comes loose by itself, and there it lies. ‘Ford at first light. Izuna in front with nine.’ You haven’t read it. It’s read itself to you. -> know ; keep:read
> Send it on without reading it => It looks at you, offended. Then it flies off into the dark towards the wood. That night you don’t sleep, because now you know that there’s something to know. -> dawn ; keep:unread ; rel:madara_uchiha+4
# know
[clan.uchiha:It’s your own side. But the paper was meant to go to the men in the wood, and they don’t know anything now. Without them Izuna will be standing in the water at first light with nine people against all the others.|So you know where they’ll come from. You know who’ll be in front. With this strip of paper the battle could be over by breakfast.]
You think of a boy on a cliff. ‘If anything happens to him, I’ll set the world on fire.’
> [clan.uchiha:Run to the wood yourself|Take the paper to your people] => [clan.uchiha:It’s eleven miles, at night, through other people’s sentries.|Your commander reads it, and claps you on the shoulder so hard that you nearly fall over. “Good bird,” he says.] -> dawn ; keep:gavepaper ; rep+3
> Go down to the ford. Alone, now, in the dark. => There’s fog on the water. On the other bank somebody’s sitting on a stone, with his back to a rock. -> ford ; keep:wentford
> Burn it, and say nothing to anybody => It’s a very small flame. Nobody’s going to thank you for it, and nobody’s going to find out. -> dawn ; keep:burned ; trauma+2
# ford @M
“You’ve read it,” says Madara. He’s not shouting. He’s got his hand on his sword.
Next to him a second one’s getting up out of the fog, slimmer, with a long plait. “Is that the one with the bird?” asks Izuna. “I’ve always imagined you taller.”
> “Take your brother out of the front row tomorrow.” => It’s got very quiet. “Why are you telling me that?” asks Madara. “Because otherwise it’ll get warm,” you say. He’s understood. You can see it. -> izuna ; rel:madara_uchiha+14 ; keep:warned
> Give the paper back to him, folded => He takes it. He looks at the fold, and at your hands. “You could have won tomorrow with that,” he says. “Yes,” you say. -> izuna ; rel:madara_uchiha+12 ; keep:gaveback
> “Neither of you comes to the ford, and neither do we. Then nobody drowns.” => Izuna laughs. Madara doesn’t. He’s looking at the water as if he could see something there that isn’t allowed to be there. “You’re talking like Hashirama,” he says, and it’s the first time that you’ve heard him say that name without spitting. -> izuna ; rel:madara_uchiha+10 ; keep:nobody
# izuna @M
Izuna’s got a gourd of something hot with him, and he pours three cups. He talks for all of you. That his brother once fell into a dung heap because he was watching a buzzard. That he practises looking dangerous in front of puddles.
“Izuna,” says Madara.
“And he’s got an entire box with your letters,” says Izuna. “There are nine. He knows them by heart.”
> “Mine are in a boot.” => For a moment three people are sitting at a ford and laughing, very quietly, because on both sides there are sentries who’d kill them for it. You think: we’ll never get older than this. -> dawn ; rel:madara_uchiha+8 ; rel:izuna_uchiha+12 ; happy+6 ; keep:threecups
> Drink up, and go before it gets light => “Don’t stand in front tomorrow,” Izuna calls softly after you. You could have said the same to him. -> dawn ; rel:izuna_uchiha+8 ; keep:threecups
# dawn @M
First light. Fog, horns, and then the sound that you never get used to, when two rows run into each other.
[gavepaper:They’ve been waiting for it. It’s going exactly as it said on the paper, and it’s terrible.|nobody:It’s smaller than it was supposed to be. Somebody’s given the wrong order in the wood, and then somebody else did it on your side. Nobody’s ever found out who.|warned:Izuna isn’t in the front row. He’s swearing at his brother from the third.|It’s a battle like all the others. That’s what’s so bad about it.]
And then he’s standing in front of you, up to his knees in the river, with red eyes, and all round you people are fighting who mustn’t see that you know each other.
> Fight him. For real, so that everybody believes it. => He understands at once. It’s the best fight of your life, and not one of the blows is meant. At the end you’re both lying in the water, out of breath, and he says without moving his lips: “Your left side’s still open.” -> end / end ; test:strength|36 ; keep:sham ; rel:madara_uchiha+12 ; stat:strength+1 ; tell:madara_uchiha={S} stood in front of me in the river, and we both fell down. ; log:You and Madara fought in the river, and only the two of you knew that it was a play.
> Turn your back to him, and go for somebody else => You feel his look between your shoulder blades for the whole of the way. He could. He doesn’t. You’re the only person in the world who knows what it means to him when somebody’s got their back to him. -> end ; keep:turnedback ; rel:madara_uchiha+14 ; tell:madara_uchiha={S} turned a back to me, in the middle of a battle. ; log:In the middle of a battle you turned your back to Madara, and nothing happened to you.
> ?read| Tell him what you did with his letter => [gavepaper&!clan.uchiha:“It was me. The paper.” It’s not his eyes that change. It’s everything else. “Izuna’s got it in the leg,” he says. “He’s alive. That’s why you are, too.” Then he’s gone.|You’ve got to shout it, and all the same nobody hears it except for him. “I know,” he shouts back. “You left grease on the bird!” It’s the wrong place to laugh. You both do, and then the next row’s there, and carries you apart.] -> end ; keep:confessed ; ?gavepaper&!clan.uchiha? rel:madara_uchiha-15 ; ?gavepaper&!clan.uchiha? trauma+6 ; ?!gavepaper? rel:madara_uchiha+8 ; tell:madara_uchiha={S} read my letter, and told me so. ; log:The falcon brought you a letter that wasn’t yours, and you told Madara so to his face.`},

{id:'room',t:'A Room Without a Lamp',i:'🕯️',a:[10,64],yr:[-3,-1],when:'dead.izuna_uchiha',now:true,pr:60,mood:'hard',p:'The camp of the Uchiha',d:'The falcon’s sitting on your window sill, and there’s nothing on its leg. It won’t go away.',b:`
# sill
Everybody’s heard about it. Izuna Uchiha’s dead. It was a blade of the Senju, faster than anybody can see. On the last evening he gave his brother his eyes.
The falcon’s sitting on your window sill. No thread, no paper. It’s ruffled, and it hasn’t eaten. It looks at you, flies a few metres, and comes back again.
> Follow it => [clan.uchiha:It isn’t far. Nobody at the fire dares to go into that house. They look up when you walk past them, and one of them shakes his head.|It’s the camp of the Uchiha. The sentries lift their spears, and then they see the bird, and what it’s doing. It’s sitting down on your shoulder. An old man with one arm says: “Let them through. Somebody’s got to.”] -> room
> Send it back with a feather of your own on its leg => It’s the only thing that you’ve got. It flies. You never find out if it arrived. -> end ; keep:sentfeather ; rel:madara_uchiha+3 ; trauma+3 ; log:When Izuna was dead you sent Madara a feather.
# room @M
It’s dark in there. He’s sitting on the floor in the middle of the room, and for the first time since you’ve known him there’s no wall behind him. He’s got a bandage over his eyes.
“Stay in front of me,” he says. “Or don’t. It doesn’t matter any more.”
[threecups:There are three cups on the floor. One of them’s lying on its side.|There’s a box next to him. It’s full of small, folded papers.]
> Sit down behind him, back to back => He goes stiff as a board. You feel how he stops breathing. You stay sitting there, and don’t do anything at all. It takes a very long time. Then a weight comes against your shoulder blades, bit by bit, until he’s leaning there. -> brother ; rel:madara_uchiha+20 ; keep:backtoback
> Sit down in front of him, where he can hear you => “You breathe loudly,” he says after a while. “Izuna did that, too.” -> brother ; rel:madara_uchiha+10
> Light a lamp => “What for?” he asks. “For me,” you say. “I can’t see you otherwise.” He makes a sound that could be anything. -> brother ; rel:madara_uchiha+8 ; keep:lamp
# brother @M
“They want to make peace,” says Madara. “Hashirama. He was standing there with tears in his eyes, and he put out his hand. Over my brother.” You can hear how he’s swallowing. “Izuna said: don’t believe them. It was the last thing he said to me. And I’ve got his eyes in my head now. Do you know what I see when I shut them? Him. When I open them, everything that he won’t see any more.”
> “What do you want? Not Izuna. You.” => “I’m not used to that question,” says Madara. After that comes nothing for a long time. “A place where nobody’s brother’s got to die,” he says. “We’d thought that up once. By a river. We were children.” -> hope ; rel:madara_uchiha+10 ; keep:river
> “He said it because he was dying. He was afraid for you.” => “Do you think that I don’t know that?” he shouts. The lamp, or the dark, or something trembles. Then, quite small: “If I believe Hashirama, I leave Izuna alone.” -> hope ; rel:madara_uchiha+7 ; keep:fear
> ?warm| “Now it’s going to get warm. Is it?” => He remembers. He’s got every word in there that was ever said to him. “Yes,” says Madara. “I’ve already thought about where I’d begin.” But he doesn’t get up. -> hope ; rel:madara_uchiha+6 ; keep:fire
> “Then don’t make peace. Nobody can ask that of you.” => “No,” he says slowly. “Nobody can.” It sounds like a door, but you don’t know if it’s opening or shutting. -> hope ; keep:nopeace ; rel:madara_uchiha+4
# hope @M
Outside, the bird’s screaming. He holds out his arm, without the glove, and it comes in through the window and sits down on his bare skin. It hurts him. You can see that it does him good.
“Tell me what it looks like,” he says. “I’ve got the bandage for three more days.”
> Tell him exactly how it looks => The torn feather on the left. The yellow ring round the eye. That it’s got fat, because it’s being fed in two places. You talk until it’s light. At one point he laughs, and is frightened by it. -> end ; keep:described ; rel:madara_uchiha+12 ; heal+3 ; tell:madara_uchiha={S} was my eyes for one night. ; log:After Izuna’s death you sat with Madara in the dark, and told him what the falcon looked like.
> “Like somebody who’s come back, although nobody was holding it.” => He strokes the feathers with one finger, the wrong way and then the right way. “That’s rare,” says Madara. -> end ; keep:cameback ; rel:madara_uchiha+10 ; tell:madara_uchiha={S} came, when nobody else dared to. ; log:After Izuna’s death you went to Madara, when nobody else dared to.`},

{id:'leaf',t:'The Name for All of It',i:'🍃',a:[12,68],yr:[0,1],now:true,pr:90,gap:1,when:'dead.izuna_uchiha&here.hashirama_senju',p:'The cliff over the new village',d:'Down there they’re building houses. The falcon’s circling over the cliff, and somebody’s standing up there with a bundle.',b:`
# cliff @M
It’s the same cliff. The nest’s long gone. But down where there used to be a border you can see roofs, a street, smoke from kitchens. Uchiha and Senju are carrying the same beam, and are arguing about which way round it goes.
Madara’s standing up there, in his travelling clothes. The falcon’s on his arm. [described/cameback:He heard you coming a long time ago, and he’s left you standing behind him. That’s how you know that he’s been expecting you.|He turns round, so that he’s got the rock behind him. He still does that.]
“I gave it its name,” he says. “Did you know that? I picked up a leaf, it had a hole in it, and I looked through it. And there was all of it. Now I’m the only one who still only sees the hole.”
> “You want to leave.” => “They’ve made Hashirama their Hokage,” says Madara. “They looked past me when they were counting. It wasn’t even meant badly. That’s what’s bad about it.” -> why ; keep:leaving
> Look at the village with him for a while => “The one with the blue door,” he says, “has got four children. They’re all still alive.” He says it as if he were reading out a miracle. Then he picks up his bundle. -> why ; rel:madara_uchiha+6 ; keep:bluedoor
# why @M
“It won’t last,” he says. “They’re only being good because they’re tired. Give them ten years. Give them a drought. Then somebody will put an Uchiha up against a wall, and will say that it was for the village.” [clan.uchiha:He looks at you. “I asked our people to come with me. All of them. Not one stood up. You weren’t there. So I’m asking you.”|“I told my own people. Not one stood up. They want to go on eating.”]
You’d like to say that he’s wrong. [year.0.0:The paint on the gate isn’t even dry yet.|You’ve seen how some people go quiet when somebody with a fan on their back comes into a shop.]
> “You’re right. That’s why you’ve got to stay.” => He opens his mouth, and there’s nothing in it. For a moment you can see the boy with moss in his hair. “Who else would notice it?” you ask. -> stay ; rel:madara_uchiha+10 ; keep:needed
> “And Izuna? Would he have come with you?” => It’s the only blow in all these years that’s really hit him. “Izuna would have had a blue door,” he says after a long time. -> stay ; rel:madara_uchiha+6 ; keep:izunadoor
> [clan.uchiha:“I’m not coming with you. I live here.”|“Then go. But don’t come back with fire.”] => “No,” says Madara. “I thought so.” He’s not even angry. He was hoping only a little, and he’s ashamed even of that. -> fly ; keep:letgo
# stay @M
He’s put the bundle down. It’s standing there between the two of you like a third person.
“You’ve got one evening,” says Madara. “Till the falcon’s back. Then I’m going, or I’m not going.” He lets it fly. It goes up in circles, and it’s gone.
> Fetch Hashirama up here => You run. You find him on a roof, with nails in his mouth. He understands from your face, and comes as he is, barefoot. -> three ; keep:fetched
> Take Madara down there. In at the blue door. => He doesn’t want to. You simply hold it open for him until he’s got no choice. -> door ; keep:took
> ?backtoback/turnedback| Turn your back to him, and sit down on the ground => He knows what that means. He’s the only one who does. After a while he sits down as well, his back to yours, and you’re both looking in different directions. “There’s nothing behind me now,” says Madara. “Only you.” “Yes,” you say. “That’s what a village is supposed to be.” -> night ; rel:madara_uchiha+20 ; keep:lastback
# three @M
“You’re leaving,” says Hashirama. He takes the nails out of his mouth.
“You’re crying,” says Madara. “You always cry.”
“I’m doing it for both of us!”
They’re standing opposite each other, these two who’ve moved mountains out of anger, and they don’t know what to do with their hands. You realise that nobody’s ever done this job: standing next to them.
> “Tell him about the Hokage thing. Out loud.” => Madara tells him, through his teeth. Hashirama goes quite pale. “I thought that you didn’t want it,” he says. “I’d have asked you. Every day I thought that you didn’t want it.” It’s too late, and it’s the truth, and they both know both of those. -> night ; keep:spoke ; rel:madara_uchiha+12 ; rel:hashirama_senju+12
> Put a flat stone in each one’s hand => You’ve heard about the river. Everybody has. There isn’t a river up here, only the drop, and the evening. They throw all the same. Hashirama’s stone goes further. “You cheated,” says Madara. For a moment they’re both eleven. -> night ; keep:stones ; rel:madara_uchiha+15 ; rel:hashirama_senju+10 ; happy+5
# door @M
Behind the blue door lives a Senju woman with an Uchiha man, and four children. They all go white when they see who’s ducking his head to get in under the beam. Then the smallest one asks if the hair’s real.
He’s got to sit down. There’s soup. He’s sitting there with his back to the open door, in front of everybody, and you’re the only one who sees how much that’s costing him, and that he’s doing it.
> Sit down between him and the door => He notices. He doesn’t turn round. He asks if there’s any more soup. -> night ; keep:guarded ; rel:madara_uchiha+16
> Let the child pull his hair => “It’s real,” says Madara Uchiha, bent over, with tears in his eyes. It’s only from the pulling. Of course. -> night ; rel:madara_uchiha+12 ; happy+5
# night @M
The falcon’s come back. It’s late, the lamps are on down there, and it’s sitting on the bundle and cleaning itself.
“It was a good evening,” says Madara. You already know from the way that he says it. “That’s exactly why. If I stay, I’ll spoil it for them. I know myself. I’d stand at that gate every night, counting who’s looking at us in what way. And one day I’d be right.”
He shoulders the bundle.
> “Then stay until morning. Go when it’s light, and not like a thief.” => He thinks it over. Then he puts it down again. You both sit up there until the sun’s on the roofs. In the morning, he goes down the main street, right through the middle, and the woman with the blue door gives him a loaf of bread to take with him. Nobody’ll be able to say later that he went without anybody saying goodbye. -> fly ; keep:daylight ; rel:madara_uchiha+15
> “I’ll walk part of the way with you.” => It’s a long way. You talk about nothing at all: about birds, about knots, about how Izuna once ate a candle. At the old ford he stops. -> fly ; keep:walked ; rel:madara_uchiha+12
> Draw your weapon. You won’t let him go. => “Your left side,” says Madara sadly. It doesn’t take long. When you wake up, there’s a coat over you, and it isn’t yours. -> fly ; keep:foughthim ; hp-20 ; rel:madara_uchiha+4
# fly @M
[foughthim:The bird’s sitting next to you on the coat. He’s left it with you.|He takes the leather strap off the falcon’s leg. “It’s got to choose now,” he says. “There aren’t two camps any more.” It looks from one to the other, as it did on the first day. This time it isn’t sick on anybody.]
Soon people will be telling each other about a valley, a fight that split the mountains, and how Hashirama came home alone. [daylight/walked/lastback:You’ll know something else as well.|You’ll always ask yourself what you should have said.]
> Hold out your arm => It comes to you. He nods, as if a sum had come out right. “Good,” says Madara. “Then something of mine lives here.” He goes, and he turns round once. He’s never done that before without there being a danger. -> last ; keep:keptbird ; end:friend
> “Go with him. He’s got nobody.” => You say it to the bird. It understands, or it only sees something move. High up there there’s a dark point over a dark point, for a long time. -> last ; keep:sentbird ; end:alone ; rel:madara_uchiha+10
# last
[keptbird:The falcon lives for another eleven years. It hates everybody except for you. One autumn, long after the fight in the valley, when Madara’s name’s been carved into a stone, it flies off, and comes back the next morning. It’s got a red thread on its leg.|One autumn, long after the fight in the valley, when Madara’s name’s been carved into a stone, there’s an old falcon sitting on your window sill. It’s got a red thread on its leg.]
There’s no message. Only a leaf. Somebody’s made a small hole in it.
> Look through it => You see a street, a gate, a blue door. All of it. -> end ; heal+6 ; line:falcon=Somebody in our family shared a falcon with Madara Uchiha, and never told anybody where the leaf came from. ; item:The leaf with the hole=You can see a whole village through it. ; tell:madara_uchiha={S} was the last one that I turned round for. ; log:Madara left. Years later a falcon brought you a leaf with a hole in it.
> Burn it, before anybody asks => It’s a very small flame. [burned:You’ve burned something for him once before.|It smells of autumn.] Nobody finds out from you that there might be somebody still alive out there. -> end ; trauma+2 ; keep:hidleaf ; line:falcon=Somebody in our family shared a falcon with Madara Uchiha, and took a secret about it to the grave. ; log:Madara left. Years later something came that you burned.`}
]});

ENGINE.define('story','jiraiya_book',{title:'Page One Is Always Bad',icon:'📖',when:'village.konoha',gap:2,chapters:[
{id:'first',t:'A Hero Who’s Much Too Handsome',i:'✒️',a:[10,70],yr:[44,60],when:'war',pr:28,asks:99,auto:['q:hero=the Heron'],w:{J:'jiraiya'},p:'A tent behind the front, in the rain',d:'In the next tent somebody’s reading aloud. It’s awful, and it’s about a hero.',b:`
# tent @J
It’s been raining for six days. [ninja:You’re waiting behind the front, with wet feet, for somebody to tell you where to go.|You’ve come along with the supply carts, with wet feet, because everybody who can carry something is needed.] In the tent next door somebody’s reading aloud to himself.
“‘...and the hero, whose jaw was like a cliff and whose hair was like a waterfall, knew no fear, and laughed.’” It’s quiet. “‘Loudly’,” adds the voice.
> Laugh => It just slips out. The tent flap flies open. A big man with a white mane’s standing there, and red lines run down his face, and he’s got ink on his nose. “Which part?” asks Jiraiya, one of the three that everybody’s talking about. “Which part was funny?” -> page ; rel:jiraiya+4 ; keep:laughed
> “Nobody’s got a jaw like a cliff.” => “I have,” says a deep voice. A big man with a white mane comes out into the rain and shows you from the side. You think about it. “More like a dam,” you say. -> page ; rel:jiraiya+6 ; keep:dam
> Pull the blanket over your head => It doesn’t help. He comes in. He sits down on your feet. “You’re awake,” says Jiraiya. “Good. I need somebody who’s honest and can’t run away.” -> page
# page @J
It’s his book. It’s going to be the best one ever written, he says. He’s got one page. He’s had it for two years.
“Something’s wrong with it,” he says. “I’ve asked the others. Tsunade threw it in the river, and Orochimaru corrected the commas.” He looks at the page as you’d look at a sick animal. “What’s missing?”
> “He isn’t afraid. Nobody believes that.” => He doesn’t say anything. It’s the first time that it’s been quiet in this tent. “But I don’t know how that goes,” he says then. “I only ever write that they laugh.” And, more quietly: “I do that myself, too.” -> fear ; rel:jiraiya+8 ; keep:sawthrough
> “Nothing happens to him. He just stands there and shines.” => “He’s still got to come to that!” “Then begin there.” He tears the page in half, very slowly, and hands you the lower part as if it were a medal. -> fear ; rel:jiraiya+6 ; keep:half
> “A joke that’s really funny.” => He tells you eleven of them. You laugh at one. It’s the one that he’d thought up by mistake. He writes that down. -> fear ; rel:jiraiya+6 ; happy+4
# fear @J
“Then you tell me,” says Jiraiya. The rain’s drumming. He’s got the pen in his hand and for once he’s keeping his mouth shut. “What are you afraid of? I don’t mean spiders. I mean at night.”
> “That somebody will have forgotten me.” => He doesn’t write it down at once. He looks at you first. “That’s a good one,” he says hoarsely. “That’s an expensive one.” -> name ; q:fear=being forgotten ; rel:jiraiya+7
> “That I’ll be the only one who’s left.” => “Yes,” says Jiraiya, and he looks at the wall of the tent, and there’s nothing there to see. In the end he does write it down. The ink’s run a little. It’s the rain, he says. -> name ; q:fear=being the last one left ; rel:jiraiya+8
> “That I’ll run away when it matters.” => “I’ve done that,” says Jiraiya. He says it so lightly that you nearly don’t notice. “You can come back again, you know. They don’t tell you that.” -> name ; q:fear=running away when it matters ; rel:jiraiya+8
> “Spiders.” => He laughs so loudly that a sentry falls off his box. He writes it down, too. “Every hero needs one thing that’s embarrassing,” he says. -> name ; q:fear=spiders ; rel:jiraiya+7 ; happy+3
# name @J
He’s been writing for an hour. Now there’s somebody else in the story. They come in on page one, with wet feet, and tell the hero that his jaw’s ridiculous.
“You’re in it now,” says Jiraiya. “That’s what comes of talking. You need a name. I never take the real ones. The real ones die on me.”
> “The Heron. It’s always got wet feet.” => “The Heron,” he says, and tastes it. “Stands about. Says little. Sees everything.” He underlines it twice. -> noise ; q:hero=the Heron ; rel:jiraiya+4
> “Soup.” It’s what you’ve just been thinking about. => “SOUP,” cries Jiraiya, enchanted. “A tragic name! Nobody’s ever going to forget that!” -> noise ; q:hero=Soup ; happy+4 ; rel:jiraiya+5
> “Nobody.” => He looks up. “That’s a dangerous name,” he says. “With that you can say: Nobody came to help me. And then it’s true, and it’s a comfort.” You hadn’t thought of it like that. -> noise ; q:hero=Nobody ; rel:jiraiya+6
# noise @J
He lifts his head. The rain sounds different. In between there are steps, and they’re trying to sound like rain.
“Four,” whispers Jiraiya. “They want the maps. They think that everybody’s asleep.” He’s blown the ink dry. He’s stopped being funny from one moment to the next, and it’s as if somebody had taken off a mask, or put one on. “What does [q.hero:{q:hero}|the Heron] do now?”
> “Kick over the kettle. Loudly.” => It’s the oldest trick in the world: look, here’s somebody clumsy. All four of them look over to you. That’s all that he needs. -> frogs / cut ; test:intelligence|30
> “Go round the outside, through the water.” => The cold takes your breath away. You’re behind the last of them, up to your chest in the ditch, and he’s breathing just as you are. -> frogs / cut ; test:speed|30
> “Stay lying there, and shake.” => You really do shake. It’s the truth. One of them bends over you, and he’s so young that he says “sorry”. Behind him something very large says “ribbit”. -> frogs ; keep:shook
# cut @J
It goes wrong, as it does. Something hot’s on your arm, a lamp goes out, somebody shouts. Then the tent’s suddenly much fuller than it was, and most of it’s toad.
> Hold on to your arm => “{^S}!” shouts Jiraiya, and not the other name. He’s forgotten that he never uses the real ones. -> frogs ; wound:a cut on the arm|1|12 ; rel:jiraiya+5 ; keep:realname
# frogs @J
Afterwards there are four boys sitting in the mud, tied together, and a toad as big as a cow is looking after them. They’re crying. Jiraiya gives them the soup that was meant for you both.
“They’re fifteen,” he says when you’re back in the tent. “That doesn’t get into the book, or nobody will want to read it.” He doesn’t write for a while.
> “Then it’s got to go in.” => He looks at you. He’s got a very long night behind him, and a very long life in front of him. Then he takes a new sheet. ‘It was raining’, he writes, ‘and nobody was laughing.’ “Damn it,” says Jiraiya. “That’s good.” -> end ; keep:honestbook ; rel:jiraiya+12 ; xp+30 ; tell:jiraiya={S} told me what page one was missing. ; log:In a tent behind the front Jiraiya wrote you into his book, as [q.hero:{q:hero}|the Heron].
> “Put in that they got soup.” => “Do you think that anybody wants to read that?” “I would,” you say. He writes it down. It’ll be the only passage that nobody ever wants to have changed. -> end ; keep:soup ; rel:jiraiya+10 ; happy+3 ; tell:jiraiya={S} wanted the soup in the book. ; log:In a tent behind the front Jiraiya wrote you into his book, as [q.hero:{q:hero}|the Heron].`},

{id:'burned',t:'The Page He Burned',i:'🔥',a:[12,78],yr:[62,68],when:'dead.minato_namikaze',pr:32,w:{J:'jiraiya'},mood:'hard',p:'The memorial stone in Konoha, at night',d:'There’s a fire burning in front of the memorial stone. Nobody’s allowed to make a fire there.',b:`
# fire @J
He’s sitting on the ground in front of the stone where the names are. He’s got a bottle, and a small fire, and he’s putting paper on it, page by page.
“Go home,” says Jiraiya. Then he looks up. “Oh. It’s you. [q.hero:{^q:hero}|The Heron].” He moves over. “With wet feet, as always.”
You read what’s on the topmost page before it goes brown. It’s about a pupil with yellow hair who understands everything at once.
> Pull the page out of the fire => You burn your fingers. He lets you do it, and looks on, as if it were happening a long way off. -> talk ; keep:savedpage ; hp-4 ; rel:jiraiya+8
> Sit down, and hand him the next one => He hesitates. He’d expected you to stop him. Without that it’s suddenly much harder. -> talk ; rel:jiraiya+6 ; keep:handed
> “It’s against the rules to make a fire here.” => “I know the man who made that rule,” says Jiraiya. “He’s on the stone as well. Fourth from the bottom.” -> talk
# talk @J
“I named a hero after somebody I knew,” he says, “and then he named his son after my hero. Because of a book that sold forty copies. My mother bought ten.” He drinks. “A year ago he sat here and asked me if that’s all right with me. Now he’s dead. And she’s dead. And I was away, doing research. I’m always away.”
There’s somebody he isn’t talking about. You wait. He doesn’t go on.
> “And the boy?” => The bottle stops halfway. “He’s being looked after,” says Jiraiya. He says it to the bottle. -> boy ; keep:asked
> “You couldn’t have done anything.” => “That’s what I always write,” he says. “‘He couldn’t have done anything.’ Do you know what that’s good for? For turning over the page.” -> boy ; rel:jiraiya+3
# boy @J
“I’m his godfather,” Jiraiya says finally. “It’s funny, isn’t it? He’s lying in some cot in a house that smells of cabbage, with a thing in his belly that everybody’s afraid of. And I’m sitting here with a bottle.”
“You could go to him.”
“I’m on the trail of something. Out there. It’s important, there are people in black coats. It’s REALLY important.” He hears himself. “I’m good at it. Finding something important.”
> “You’re running away.” => It’s very quiet. The fire crackles. [q.fear:“I told you, back then in the tent,” he says at last, “that you can come back again. I didn’t tell you how long it can take.”|“Yes,” says Jiraiya. Simply that. He looks ten years older, and more honest.] -> decide ; rel:jiraiya+6 ; keep:toldtruth
> Shout at him => You shout everything at him. About cabbage. About a bottle. About a child who hasn’t got anybody, and a grown man with a toad as big as a house who’s hiding from a cot. Somewhere a window opens. He’s taken every word like rain. “Are you finished?” he asks. “No,” you say. “Good,” says Jiraiya. -> decide ; rel:jiraiya+3 ; keep:shouted ; happy-2
> “I’ll come with you. Now, right away. Only to have a look.” => “It’s the middle of the night.” “Then he won’t see you,” you say. “That ought to suit you.” -> window ; keep:went ; rel:jiraiya+8
# decide @J
He pokes about in the ashes. “What would [q.hero:{q:hero}|the Heron] do?” he asks. It’s supposed to be a joke. It doesn’t get that far.
> “Go to a window. Only to a window.” => He stands up. It takes two attempts. -> window ; keep:went
> “I don’t know. That’s your book.” => “Yes,” says Jiraiya. “Unfortunately.” In the morning he’s gone, as always. But on the sill of a house that smells of cabbage there’s a wooden toad, carved in one night, and it’s got a terrible jaw. -> end ; keep:woodtoad ; rel:jiraiya+4 ; tell:jiraiya={S} sat with me at the stone. ; log:You found Jiraiya at the memorial stone, burning his book.
# window @J
It’s a window on the ground floor. Behind it there’s a night light, and a row of cots. In the last one, a bit apart from the others, [year.62.63:something very small’s waving its fists about in its sleep, as if it were having an argument.|somebody with yellow hair’s asleep, upside down, with his feet on the pillow.]
Jiraiya’s put his hand on the glass. His hand’s bigger than the child.
“He’s got her face,” he says. “Poor devil. And his hair.” And after a long time: “If I pick him up now, I won’t ever let go of him again. And then nobody will be looking for the ones in the black coats. And they’ll come for HIM.”
You don’t know if that’s true, or if it’s only a very good sentence.
> “Then promise him a year in which you’ll come back.” => He breathes on the glass. With one finger he writes a number on it, back to front, so that you can read it from the inside. “When he’s old enough to laugh at me,” says Jiraiya. In the morning it’s gone. But you both saw it. -> end ; keep:promise ; rel:jiraiya+14 ; tell:jiraiya={S} went to the window with me. ; log:You went with Jiraiya to a window, and he promised somebody asleep that he’d come back.
> Knock on the glass => You simply do it. The child wakes up, sees a huge face with red stripes and a white mane, and instead of crying it begins to laugh. It laughs until the night nurse comes. You’re both already lying in the hedge. Jiraiya’s holding his hand over his eyes. “Damn you,” he says. “Damn you, {S}.” -> end ; keep:promise ; keep:heardlaugh ; rel:jiraiya+16 ; happy+6 ; tell:jiraiya={S} knocked. I heard him laugh. ; log:You went with Jiraiya to a window, and you knocked. The child laughed.
> “I’ll look in on him now and then. While you’re away.” => He can’t say anything. He gives you the page with the scorched edge. “Then you’ll need that,” he says. “In case he asks what they were like.” -> end ; keep:promise ; keep:savedpage ; rel:jiraiya+15 ; rel:naruto_uzumaki+8 ; tell:jiraiya={S} said that somebody would look in on the boy. ; log:You promised Jiraiya that you’d look in on a child with yellow hair.`},

{id:'forger',t:'The Wrong Last Volume',i:'🕵️',a:[12,82],yr:[69,76],pr:26,w:{J:'jiraiya'},p:'A bookshop in Konoha',d:'Somebody’s written the end of Jiraiya’s story, and it wasn’t Jiraiya.',b:`
# shop @J
There’s a queue in front of the bookshop. In front of the queue there’s a big man in a false beard, over his own hair, which everybody knows.
“Not a word,” hisses Jiraiya. He pushes a thin book into your hand. ‘The Last Volume’, it says on it, and underneath, his name. “It’s selling like hot cakes. It’s got four stars out of five. I DIDN’T WRITE IT.”
You turn to the last page. There [q.hero:{q:hero}|the Heron] dies, on a hill, in the evening sun.
> “I die?!” => “You die BEAUTIFULLY,” says Jiraiya in despair. “I cried! That’s what’s so mean about it!” -> trail ; rel:jiraiya+5 ; happy+3
> “It’s good.” => He looks as if you’d hit him with a fish. “It’s... The commas are wrong,” he says. A while later: “Page forty’s quite good.” -> trail ; rel:jiraiya+3 ; keep:saidgood
> “What are we going to do?” => “WE,” says Jiraiya, and straightens the beard. “I like that. We’re going to find him. And then I’ll do terrible things to him with a red pencil.” -> trail ; rel:jiraiya+6
# trail @J
The bookseller doesn’t know anything. The books are simply there in the morning, in a box, on the step. The box smells of something.
> Smell it => Soy, sesame, starch. And lamp oil, the cheap kind that you get when somebody’s not supposed to notice that the lamp’s been on. -> bath / laundry ; test:perception|34
> Lie in wait at night with Jiraiya => He can’t lie in wait. He whispers. He rustles. He tells you the plot of volume seven. At half past three a very small cart comes round the corner. -> laundry ; rel:jiraiya+6 ; keep:night
> Look at the mistakes => Every ‘because’ is spelled wrong, in the same way each time. “Nobody spells it like that,” says Jiraiya. “Except for anybody who learned it from volume one. The printer made that mistake.” So it’s somebody who learned to read from his book. He’s got to sit down for a moment. -> laundry ; keep:learnedtoread ; rel:jiraiya+8
# bath @J
The smell leads you to the bath house. That’s a problem. There’s a picture of Jiraiya hanging at the entrance, with a line through it. Underneath it says FOR LIFE.
“That was research,” he says with dignity. The owner’s already coming out, with a broom.
> Run => She’s seventy, and fast. You’re over three walls, he loses the beard and a sandal, and at the end you’re both sitting in a yard among sheets that have been hung out to dry. They smell of starch. And of lamp oil. -> laundry ; happy+6 ; rel:jiraiya+6
> “He’s with me. He’ll keep his eyes shut.” => She ties a towel round his head, and leads him through the entire building by the ear. In the yard at the back there are sheets hanging on the line. They smell of starch. And of lamp oil. -> laundry ; happy+7 ; rel:jiraiya+4
# laundry @J
It’s the room behind the laundry. There’s a hand press, ink, paper up to the ceiling. In the middle of it all sits a girl with a plait, about eleven. She’s got a pencil behind each ear. She doesn’t even jump.
“You’ve taken long enough,” she says. “I’ve been sending you letters for two years. When’s the last volume coming? You never answered. So I had to do it.”
Jiraiya’s got the red pencil in his hand. He’s holding it like a spoon.
> “Why does [q.hero:{q:hero}|the Heron] have to die?” => She presses her lips together. “Because my brother was like that,” she says. “With the wet feet and everything. And he only got a letter from the office. Two lines.” She points to the last page. “I thought that somebody like that ought to get an ENDING.” -> ending ; keep:brother
> “What’s your name?” => “Shiori.” She looks at him, and not at you. “I wanted you to come and complain. I’d thought: if I do it badly enough, he’ll come. But then it turned out well.” -> ending ; rel:jiraiya+3 ; keep:shiori
# ending @J
Nobody says anything for a while. In the next room the water’s dripping out of the sheets.
“I can’t write it,” says Jiraiya then. “The last volume. I’ve tried. I always stop before it.” He turns the pencil round in his fingers. “When I write the end, then it’s the end. All the people I’ve put in there are still walking about as long as I don’t.”
“That’s not fair,” says Shiori. “To us.”
> “She’s right. Whoever begins has got to finish.” => He’s quiet for a long time. “I hate it,” says Jiraiya, “when somebody shorter than me is right.” -> deal ; keep:mustend ; rel:jiraiya+6
> “Couldn’t there be an end in which somebody comes home?” => They both look at you: the old man and the girl. “Nobody would believe that,” they say at the same time. Then they look at each other. “Or would they?” -> deal ; keep:homeend ; rel:jiraiya+9
> “[q.hero:{^q:hero}|The Heron] is me, by the way. And I’m not dead.” => She looks at you. Then at your feet. They’re wet, of course, you’ve been through three gardens. She begins to cry, and to laugh, and she gets a pencil stuck in her plait. -> deal ; keep:reveal ; rel:jiraiya+10 ; happy+5
# deal @J
He sits down on a laundry basket. It breaks. From down there he does business.
“You’re going to stop printing it,” says Jiraiya. “For that you get to read every new page before the publisher does. You’re allowed to cross things out.” He swallows. “Three. Three things per page.”
“Ten,” says Shiori.
> “Five. And she gets a proper lamp.” => They shake hands on it. She’s got ink on hers, he’s got ink on his, and afterwards nobody can say whose is whose. On the way home he’s humming. -> end ; keep:pupil ; rel:jiraiya+10 ; happy+4 ; ryo-150 ; tell:jiraiya={S} negotiated for the girl, and against me. ; log:You and Jiraiya looked for a forger, and found a girl who only wanted an ending.
> “Ten. You need it.” => “TRAITOR,” cries Jiraiya. He’s beaming all over his face. -> end ; keep:pupil ; rel:jiraiya+8 ; happy+5 ; tell:jiraiya={S} said that I need it. ; log:You and Jiraiya looked for a forger, and found a girl who only wanted an ending.`},

{id:'rain',t:'The Evening Before the Rain',i:'🌧️',a:[14,86],yr:[78,78],now:true,pr:95,gap:1,w:{J:'jiraiya'},p:'A bench in Konoha, and later the rain',d:'He’s got a clean shirt on, and he’s paid all his debts. That’s how you know that something’s wrong.',b:`
# bench @J
He’s sitting on the bench by the river, in a clean shirt. He’s given the bath house back its towels. All of them. He’s paid for his drinks in three bars.
“I’m only going for a short trip,” says Jiraiya. “To the Land of Rain. There’s somebody at the top there, and nobody’s ever seen him. He calls himself Pain, and thinks he’s a god. I’d just like to look at him from the side.”
Next to him on the bench there’s a parcel. It’s the manuscript. It’s tied up with string, very tidily.
[promise:“I was there for him, for the boy, wasn’t I?” he says suddenly. “Two and a half years. He laughed at me every day.”|“The boy can do things now that I can’t,” he says. “I was allowed to see that.”]
> “You’re saying goodbye.” => “I’m buying us an ice cream,” says Jiraiya. He breaks it in the middle. You know that he does that. He gives you the bigger half. -> parcel ; rel:jiraiya+5
> “You never pay your debts.” => “No,” he says. “Stupid, isn’t it? I’ve given myself away there.” He looks at the water. -> parcel ; rel:jiraiya+6 ; keep:sawit
# parcel @J
“There’s one page missing,” he says, and taps on the parcel. “The last one. It’s in there, but it’s blank. I’ve sat in front of it for a year. [pupil:Shiori’s crossed out eleven beginnings. She’s merciless.|I’m no good at it.]”
He puts it on your knees. It’s heavier than you’d thought.
“If I don’t have the time,” says Jiraiya lightly, “then you do it. You’re in it from page one.”
> “Do it yourself. When you’re back.” => “That’s what Tsunade said, too,” he says. “She’s bet that I won’t come back. She always loses her bets. I’m relying on that.” -> choice ; rel:jiraiya+4 ; keep:tsunadebet
> Look for the place with your fear in it => It’s on page one. ‘[q.hero:{^q:hero}|The Heron] was afraid of [q.fear:{q:fear}|a good many things]’, it says, ‘and came all the same.’ You read it twice. You’ve never known that he saw it like that. -> choice ; keep:readit ; rel:jiraiya+6 ; heal+3
# choice @J
The sun’s going down. Somewhere behind the houses a boy with yellow hair’s shouting because of noodles.
If you let him go now, he’ll go. That’s what he’s good at.
> ?ninja| “I’m coming with you.” => “No.” “I’m in it from page one,” you say. “You can’t just leave me out in the last chapter. Shiori would cross it out.” He looks for an answer, for as long as it takes to eat half an ice cream. -> lake ; keep:along ; rel:jiraiya+10
> “Then I want three things. For each page three.” => He’s got to laugh. “Go on,” he says. “One: you go in only to look. Two: you come out as soon as it gets clever. Three: you take somebody along who’s got a clear head.” -> three ; keep:threethings
> Say goodbye properly. As he deserves. => He’s run away from it so often. This time he stays sitting there. -> farewell ; keep:goodbye
# three @J
“The third one,” says Jiraiya, “is a dirty trick. I haven’t got anybody like that.”
You simply go on looking at him.
> “An old toad with eyebrows. He’ll do.” => He grumbles. In the evening he bites his thumb and calls not one but two of them, a whole old married couple, before he’s even over the border, and not only when it’s too late. They quarrel the entire way. And they see things that he’d have overlooked. -> news ; keep:toads ; rel:jiraiya+6
> ?ninja| “Me.” => “I was afraid of that,” says Jiraiya. He’s happy about it, you can see it by his ears. -> lake ; keep:along ; rel:jiraiya+8
# farewell @J
You don’t talk about anything important. You talk about a tent, about a jaw like a dam, about four boys with soup. [heardlaugh:About a window, and how somebody laughed.|soup:“They write to me, you know,” he says. “Those four. One’s got a restaurant.”|He does the voices, all of them. He’s got better at that than at writing.]
Then he gets up, and he’s very big against the light.
“How does it sound?” asks Jiraiya. “‘And he went, and didn’t turn round.’”
> “Like the first page. Nobody believes that.” => He laughs, goes, and after ten steps he does turn round. He waves with both arms like an idiot. That’s how you’ll remember him. -> news ; rel:jiraiya+12 ; keep:waved ; heal+3
> Hug him => He pats you on the back, much too hard. Then he stops patting, and just holds on. -> news ; rel:jiraiya+14 ; keep:hugged
# lake @J
The Land of Rain is a town full of pipes, standing in a lake. It’s never stopped raining here. You go in through the drains, in the belly of a toad, and it’s exactly as it sounds.
And then there they are. Six of them, with the same orange hair, the same ringed eyes, and black metal in their faces. Jiraiya’s known the eyes before you have. “I taught him to fish,” he says without any voice. “He was so big.”
He’s lost an arm before you’ve understood that there are six of them that think with one head. He’s leaning on the wall of a big pipe, he’s breathing wrongly, and he’s grinning.
“I’ve found out what’s wrong with them,” whispers Jiraiya. “I’ve only got to have one more look. You go. Take it to Tsunade.” He’s pushing you towards the water. He’s doing what heroes do in bad books.
> “You’ve told me that you can come back again. Then do it.” => It’s his own sentence. He looks at you, and the grin’s gone, and there’s a tired old man underneath who’d like to go home. -> pull ; rel:jiraiya+10 ; keep:hisown
> Take the message. Obey. => He writes it on your back with a finger, because there isn’t any paper: numbers, a riddle, a joke. Then he pushes you into the water. The last thing that you see is his back, and it’s as wide as a door. -> news ; keep:carried ; trauma+10 ; rel:jiraiya+10
> Hit him over the head, and drag him => He’s very heavy. And very surprised. -> pull ; keep:hithim
# pull @J
You’ve got him under the arm that he’s still got. Behind you the wall’s coming down. They’re walking on the water, all six of them, not even fast. They’ve got time. They’re gods.
> Dive, right down to the bottom, and hold on to him => There’s a current down there that goes into the drains. Your chest’s bursting. He’s pressing something into your hand. It’s his sandal, you find out later. He wanted you to have something. -> shore / alone ; test:strength|42
> “KETTLE!” => He remembers. It’s the oldest trick in the world. You make a noise like a whole army, over there, and he’s here. -> shore / alone ; test:intelligence|42
> Turn round, and hold them up => One of them. You’ve only got to manage one of them. -> shore / alone ; fight:One of the six
# alone @J
You come up on the other bank. You’re holding a hand. Then you notice that it’s been letting go of you, finger by finger, the whole time, and that it isn’t the water that did that.
He’s given you a push. From down there. With everything that he had left.
> Wait until morning => There are frogs on the bank, thousands of them. None of them makes a sound. -> news ; trauma+14 ; keep:carried ; keep:nearlysaved
# shore @J
You’re both lying in the reeds. It’s raining. Everything hurts, and it’s wonderful. He’s grey in the face, and he’s got one arm, and he’s breathing.
“That,” says Jiraiya after a very long time, “was completely unbelievable. No publisher would take that.”
“Shut up,” you say, and cry.
“[q.hero:{^q:hero}|The Heron],” he says, and shuts his eyes, “gets a raise.”
> Carry him home => It’s four days. He tells you volume eight on the way, and you’ve only got the strength left to say “no” now and then. At the gate there’s a woman with two blonde plaits, who’s lost a bet. She doesn’t say anything. She hits him, on the good side, and then doesn’t let go of him any more. -> end ; save:jiraiya=Somebody went with him into the rain, and did not let go ; keep:homecome ; end:home ; rel:jiraiya+25 ; rel:tsunade_senju+15 ; rep+10 ; happy+10 ; tell:jiraiya={S} came along into the last chapter. ; log:You brought Jiraiya home out of the Land of Rain. He’s got one arm less, and a last chapter too many.
# news
You wait. [carried:You’ve delivered what he wrote on your back. They’re puzzling over it, behind closed doors.|You catch yourself listening for a loud voice, in the evenings by the river.] It rains for once in Konoha as well.
> ?toads| Go to the gate => On the ninth day two very old toads come down the road, and they’re quarrelling. “I TOLD him to stay on this side of the pipe!” “You told him LEFT!” Between them they’re dragging something on a leaf, with a white mane, and one arm, and it’s snoring. -> end ; save:jiraiya=He took the old toads along from the start, and they pulled him out ; keep:homecome ; end:home ; rel:jiraiya+15 ; happy+10 ; tell:jiraiya={S} wanted three things from me. The third one saved my life. ; log:Jiraiya came back from the Land of Rain on a leaf, because he’d taken somebody along.
> ?!toads| Go to the gate, every evening => On the ninth day an old toad’s sitting there, alone, with his hat in his hands. He doesn’t have to say anything. A bit further on there’s a boy with yellow hair on a bench, and an ice cream’s melting in his hand. He’s broken it in the middle. -> bench2
> Sit down in front of the blank page => You sit there until your lamp goes out. It’s still blank. -> news
# bench2
There’s room on the bench. There’s half an ice cream, and nobody who’s going to eat it.
> Sit down next to Naruto, and eat the other half => You don’t say anything, both of you. It’s melon. It tastes of salt. After a long time he asks: “What was he like, when he was young?” So you tell him about a tent, and about a jaw. -> end ; kill:jiraiya=Fell in the Land of Rain, against somebody he had once taught ; keep:mourned ; end:gone ; rel:naruto_uzumaki+15 ; trauma+6 ; heal+4 ; log:Jiraiya didn’t come back from the Land of Rain. You ate the other half of an ice cream.
> Go home, and put the parcel on the table => You don’t untie it. Not yet. -> end ; kill:jiraiya=Fell in the Land of Rain, against somebody he had once taught ; keep:mourned ; end:gone ; trauma+10 ; log:Jiraiya didn’t come back from the Land of Rain. On your table there’s a book without an end.`},

{id:'last',t:'The Last Page',i:'📕',a:[14,95],yr:[79,90],gap:1,pr:45,p:'A table, a lamp, and a blank page',d:'The whole book is finished, except for one page.',b:`
# table
It’s been lying on your table for a good while now: three hundred pages, tied up with string. [alive.jiraiya:Its author’s lying on your sofa, with his feet over the end, and is eating your pears with the only hand that he’s got left. “I can’t write with the left one,” he claims. You’ve seen him write with it.|You’ve dusted round it. You’ve moved house with your eyes. Tonight you’ve untied it.]
[pupil:Shiori’s come. She’s grown up, nearly, and she’s still got a pencil behind each ear. She’s sharpened them all.|It’s quiet. The lamp hums a little.]
Page one: a tent, rain, wet feet. Somebody laughs at the wrong place. You read all night.
> Read on, right up to the blank page => Somebody runs away, and comes back. Somebody stands at a window. Four boys get soup. You’d forgotten how much of it was true. -> page
> ?savedpage| Put the scorched page back where it belongs => It fits in between page two hundred and eleven and two hundred and twelve. The edge is brown. You can still smell the fire. ‘He understood everything at once’, it says there, ‘apart from the fact that he’d be missed.’ -> page ; heal+5 ; keep:pageback
# page
And there it is. It’s white. It’s been white since before you got grey hair, or a scar, or whatever it is that you’ve got from all these years.
[alive.jiraiya:“Well?” asks Jiraiya from the sofa. He’s stopped chewing. He’s actually nervous.|You’ve got the pen in your hand. You hear a voice, much too loud: ‘What’s missing?’]
How does it end?
> “[q.hero:{^q:hero}|The Heron] came home, and there was soup.” => It’s one line. You look at it for a long time. [honestbook/soup:Then you remember where it comes from, and you know that it’s the right one.|It isn’t clever. It’s only true.] -> publisher ; keep:endhome ; q:last=And there was soup
> “[q.hero:{^q:hero}|The Heron] was still afraid, and went out all the same, and the door stayed open.” => The pen scratches. Outside it’s beginning to get light. You leave the last full stop off. He’d have liked that. -> publisher ; keep:enddoor ; q:last=And the door stayed open
> “And somebody laughed. Loudly.” => It’s his very first sentence, from his very first page, the bad one. Now it’s in the right place. It was never a bad sentence, only much too early. -> publisher ; keep:endlaugh ; q:last=And somebody laughed. Loudly ; happy+4
> Leave it blank. Write only: “for you” => Whoever reads it will have to do it themselves. There’ll be complaints. -> publisher ; keep:endblank ; q:last=For you
# publisher
The publisher comes at noon, a tidy little man with a tidy little bag. He reads the page. He takes his glasses off, and puts them on again.
“It’s very moving,” he says. “But people want a battle. Couldn’t the hero win at the end? I’d pay three times as much.” He’s already got a sheet with him. On it somebody’s had a jaw like a cliff drawn for them, and is laughing. Loudly.
> “He did win. Read it again.” => He reads it again. It takes longer this time. Then he asks if he might have a glass of water. -> read ; keep:stoodfirm ; rep+2
> ?pupil| Look at Shiori => She takes one of her pencils from behind her ear, and crosses out his sheet, from top to bottom, very neatly. “Three things per page,” she says. “That was the first one.” -> read ; happy+4 ; keep:shiorired
> “Give me the money, and print yours. But both of them. Side by side.” => There are two editions that year. Of the one with the battle a great many are still lying about. -> read ; ryo+3000 ; keep:twoeditions
# read
In spring there’s a queue in front of the bookshop, right down to the river. On the cover there are two names.
[alive.jiraiya:He’s sitting there with a real pen, and he’s signing, with his left hand, and is flirting with nobody at all, because Tsunade’s standing behind him.|There’s an empty chair at the table, and somebody’s put a glass of sake and half an ice cream in front of it.]
[here.naruto_uzumaki:Right at the front stands Naruto. He’s been there since four in the morning. He only reads the last page, standing up, with his lips moving. Then he shuts it, and holds the book in front of his face for quite a while.|Right at the front there’s a boy who’s reading while he’s walking. He bumps into a post, says sorry to it, and goes on reading.]
> “Don’t you want to begin at the beginning?” => [here.naruto_uzumaki:“I know the beginning,” comes from behind the book. “He read it to me every night. I always fell asleep.” He wipes his nose. “‘{q:last}’,” he says. “Yes. That’s how it’s got to be.”|“I always start at the end,” says the boy. “Then I’m not so scared.” You think that somebody would have written that down.] -> end ; keep:printed ; end:printed ; rep+8 ; happy+8 ; heal+8 ; ryo+3000 ; line:book=Somebody in our family is in Jiraiya’s last book from page one, and wrote the last page. ; item:The last volume=Two names on the cover. The first page is bad, and has to be. ; log:Jiraiya’s book has an end, and you wrote it.
> Go home quietly, before anybody asks you to sign => On your doorstep there’s a very small toad, with a coin in its mouth, and a slip of paper: ‘First copy. Reserved.’ It pays, takes its book, and hops off with it. It’ll need all night for the way. -> end ; keep:printed ; end:printed ; rep+4 ; happy+8 ; heal+10 ; ryo+3000 ; line:book=Somebody in our family is in Jiraiya’s last book from page one, and wrote the last page. ; item:The last volume=Two names on the cover. The first page is bad, and has to be. ; log:Jiraiya’s book has an end, and a toad has the first copy.`}
]});
