/* The peace talks (kind `parley`, parley.js). N the envoy of the other side, G the young guard from your own village, O who owns the ferry house.
   Three envoys: `forlist` has somebody on your list of prisoners, `forhill` left people lying on a hill, `fortired` was sent because it has never worked.
   `onsheet:` writes a line of the treaty, `believe:` is what N thinks of you. At the end `theysign`, `almostthere` or `farapart`. */
ENGINE.pack('The peace talks',{parley:{
table:{title:'The peace talks',icon:'🕊️',scenes:[
{id:'ferry',w:{N:'parley_envoy',G:'parley_guard',O:'parley_ferry'},t:'The Short Leg',p:'A ferry house, in the middle of the river',b:`
# river @O
In the middle of the river there’s a house on posts. It belongs to neither bank, and that’s why it’s the only one for miles that’s still standing.
?!satbefore| “Your village owes me for three hundred and eleven crossings,” says {O}, who runs it. “Theirs owes me for three hundred and six. I’ve written it all down. Weapons go in the barrel.”
?satbefore| “You again,” says {O}. “It’s three hundred and forty by now. Weapons go in the barrel.”
?kage| You’re {homekage}. The barrel doesn’t mind.
?sentthere&sentby_street| At home they’ve sent you because somebody in your street comes from over there, and because you once behaved decently to somebody from over there. It’s the shortest list of reasons you’ve ever been given.
?sentthere&sentby_friend| At home they’ve sent you because you know somebody over there, and like them. Nobody said it as if it were a good thing.
?sentthere&sentby_head| At home they’ve sent you because you read what you sign. Apparently that narrowed it down.
?sentthere&sentby_name| At home they’ve sent you because people have heard of you, over there as well. Nobody’s told you what exactly they’ve heard.
{^G}’s come along to look after you. {^G.he} puts {G.his} weapons in the barrel one by one, and hasn’t said a word since the bank. {^G.his} brother fell near {thehill}.
> Put yours in as well => It takes a while. {^O} counts under {O.his} breath. “Thirty-one altogether,” {O.he} says. “I want thirty-one going out again.” -> table
> ?kage| Put your hat in on top => {^O} takes it out again and hangs it on a nail. “That’s not a weapon,” {O.he} says. “It only gets people killed.” Somebody on the other side of the room laughs, and then pretends to have a cough. -> table ; believe:+1
> “Is the barrel really necessary?” => “The last ones asked that as well,” says {O}, and looks at the floor. There’s a place where the boards are darker than the rest. -> table
# table @N
The table’s got four legs, and one of them’s too short. On the other side of it sits {N} from {foev}.
?forlist| {^N}’s got ink on {N.his} fingers and has brought seven pencils, all of them exactly the same length. {^N.he}’s run the stores over there for thirty years. Nobody’s ever asked {N.him} to end a war before.
?forhill| {^N}’s young for this. There’s mud on {N.his} boots that hasn’t had time to dry, and {N.he}’s got a map under {N.his} arm that {N.he} doesn’t put down.
?fortired| {^N}’s brought {N.his} own cushion. “This is my fifth war to end,” {N.he} says. “The cushion’s from the second. None of them came to anything.”
?satbefore| “You haven’t slept,” says {N}. “Nor have you,” you say. That’s the friendliest thing that’s been said between your villages since the last time.
When {N} leans on the table, your side goes up. When you lean on it, {N.his} side does.
> Fold up your speech and push it under the leg => It’s the speech that they gave you to take along. {^N} bends down, reads the first line of it upside down, and pushes {N.his} own in on top. The table stands. -> map ; believe:+1 ; keep:speeches
> “Which side would you rather have?” => {^N} gets up, walks round the table, sits down next to you and looks out at the river for a bit. “You’ve got the better view,” {N.he} says. Then {N.he} goes back, because there are people watching from both banks. -> map ; believe:+1
> Lean on it => So the whole first hour slopes towards {N}. Your tea gets there before you do. {^N} moves {N.his} papers, and doesn’t say anything about it, and writes something down. -> map ; believe:-1
# map @N
Then there’s the map. Somebody’s drawn the border on it in red, and rubbed it out, and drawn it again, so often that the paper’s as thin as an onion skin.
“Here,” says {N}, and puts a finger down near {thehill}.
?forlist| “I don’t mind where it goes,” {N.he} says. “I ought to. It’s number one on my list. What I’m here for is number two.”
?forhill| The finger stays there for longer than it would have to. It isn’t on the name. It’s on the hill next to it.
?fortired| “This is where we’ll fall out,” {N.he} says. “It’s always the map. I’ve brought a book for afterwards.”
> “It goes back to where it was before the war.” => {^N} measures it with two fingers. “Then it was all for nothing,” {N.he} says. “Yes,” you say. That goes on the sheet too, in other words. -> dusk ; onsheet:status_quo
> ?!behind| “You’re standing on our fields. You leave them.” => “Some of us are lying in them,” says {N}. “How do they leave?” For a while nobody writes anything. Then {N} does. -> dusk ; onsheet:return_occupied ; believe:-1
> “Nobody gets it. No soldiers, not yours and not ours. Sheep, if you like.” => “Whose sheep?” asks {N}. You talk about sheep for an hour and a half. It’s the best hour and a half of the day. -> dusk ; onsheet:buffer_zone ; believe:+1
> “Keep the hill. And the fields behind it.” => It’s gone very quiet. {^G}, by the door, has turned white. “Write that down quickly,” says {N}, “before one of us wakes up.” -> dusk ; onsheet:cede_borderlands ; believe:+1
# dusk @O
In the evening there’s one black line on the map instead of the red ones. Both sides sleep in the same room, with a paper wall down the middle. {^O} puts out the lamp.
“Somebody over there snores,” {G} says in the dark.
“Somebody over here as well,” says a voice from the other side of the wall.
> Try to sleep => It works, for about an hour. -> end ; log:You sat down with {N} from {foev} in a ferry house, to talk about ending {thatwar}.`},

{id:'kitchen',w:{N:'parley_envoy',O:'parley_ferry'},t:'Pickled Radish',p:'The kitchen, at night',b:`
# stove @N
There’s a light on in the kitchen. {^N}’s sitting there in {N.his} socks with a pot of pickled radish, eating it with {N.his} fingers. One of the socks has a hole in it.
“If anybody asks, I’m not here,” says {N}.
“Nor am I,” you say.
?forlist| Next to the pot there’s a sheet with names on it. One of them’s been underlined so often that the pencil’s nearly gone through.
?forhill| The map’s lying next to the pot. There are small crosses on the hill, in pencil, very close together.
?fortired| Next to the pot there’s a letter, and it starts with “We regret”. “I always write it on the first night,” says {N}. “Then I’ve got the rest of the time to myself.”
> Sit down and take a radish => It’s so sour that you’ve both got tears in your eyes. It’s very practical. You’ve both got a reason for them. -> secret ; believe:+1
> Read the paper while {N} looks for a lid -> glance / caught ; test:intelligence|55
> “What are you really here for?” => {^N} chews for a long time. -> secret
# glance @N
You only need a second. You’ve had practice.
?forlist| The name’s {lostone}. It’s the only line on the whole sheet where the writing isn’t straight.
?forhill| There are thirty-one crosses. Under them, very small, it says: my fault.
?fortired| Under “We regret” there’s a second sentence, crossed out: “This time I nearly thought.”
{^N} comes back with a lid that doesn’t fit.
> Say nothing about it, and hold the pot => The lid belongs to another pot. You look for that one together. -> end ; keep:hasread ; keep:read_it
> “I’ve read it. I’m sorry.” => {^N} puts the lid down on the sheet, as if that were any use now. “Then I needn’t explain it,” {N.he} says after a bit. “That’s the part I’d been dreading.” -> end ; keep:hasread ; believe:+1
# caught @N
“It’s the wrong way up for you,” says {N}, and turns the sheet round so that you can read it. That’s a lot worse. -> secret ; believe:-1
> Read it, since it’s there now => You’d rather have been shouted at. -> secret ; believe:-1
> Look at the ceiling => There’s a spider up there. It’s minding its own business. -> secret ; believe:-1
# secret @N
?forlist| “{lostone},” says {N}. “He’s seventeen. I’m all he’s got, and he’s all I have. Either he’s on your list or he isn’t on any. I’ve crossed out other people’s children for thirty years, with a ruler. I didn’t want to come here. I asked to.”
?forhill| “I took them up there,” says {N}. “Thirty-one. It was the wrong hill. The right one’s the next one along, you can see it from the top. If it’s yours afterwards, somebody’s going to plough it. I’d do the same. It’s good soil.”
?fortired| “They sent me because I’ve never once brought anything home,” says {N}. “There are people over there who’d like this to go wrong, and I’m how they make sure. Nobody’s asked me whether I’d like it to.”
{^N.he} pushes the pot across to you.
> Tell {N.him} about somebody you’ve lost => You say a name that you haven’t said aloud since the spring. “That isn’t in my papers,” says {N}. “No,” you say. {^N.he} moves the lamp a bit, so that it isn’t shining in your face. -> end ; keep:hasread ; believe:+1
> “I could help you with that. If you helped me.” => {^N} stops chewing. “There it is,” {N.he} says. {^N.he} isn’t even angry. “I’d wondered which night it would be.” -> end ; keep:hasread ; keep:pressed ; believe:-1
> Say nothing, and wash up the pot => {^N} does the drying. In the morning {O} wants to know who’s put it in the wrong cupboard. Nobody in the whole house has been in the kitchen. -> end ; keep:hasread ; believe:+1`},

{id:'names',w:{N:'parley_envoy',G:'parley_guard'},t:'Two Lists',p:'The second day',b:`
# lists @N
On the second day there are two lists on the table, yours and theirs. Somebody’s ruled them with two different rulers. Otherwise they look just the same.
“We’ll read them out,” says {N}. “Aloud. I always insist on that. People behave better afterwards.”
You read the names of theirs that you’ve got. {^N} reads the names of yours. {^N.he} gets one of them wrong, and {G} says it right, from the door, without having been asked.
?forlist&hasread| At number eleven you get to {lostone}. {^N} isn’t looking at you. {^N.he}’s looking at {N.his} pencils.
?forlist&!hasread| At number eleven, at a name like any other, one of the seven pencils breaks.
?forhill| {^N} reads like somebody who knows the names of {N.his} own people by heart and can’t stop doing it with yours.
?fortired| {^N}’s put away the book that {N.he} brought for afterwards.
?pressed| “I suppose you’ve got a price ready,” {N.he} says at the end. “From the kitchen.”
> Put down the last page => It takes a moment until somebody breathes in. -> deal
>* ?forlist&hasread| “{lostone}’s well. That isn’t for the sheet.” => {^N} puts the broken pencil down next to the others, so that they’re all in line again. “Does he eat?” {N.he} asks. “Like a horse,” you say. {^N} nods several times, very fast. -> lists ; believe:+1 ; keep:saidwell
>* ?forlist&!saidwell| “There’s nobody here called {lostone}.” => “You read him out a minute ago,” says {N}. “Number eleven.” {^N.he} says it quite calmly. “I can count. It’s the one thing I can do.” -> lists ; believe:-2
# deal @N
Now the two lists are lying one on top of the other, and between them there’s enough room for one sentence.
> “All of them. Yours for ours.” => “All,” repeats {N}, and writes it down. It’s the shortest word on the sheet. [forlist:Then {N.he} has to go outside for a moment. The river’s very loud out there.|By the door, {G}’s lips are moving. {^G.he}’s counting who’ll be back.] -> end ; onsheet:all_for_all ; believe:+1 ; log:You and {N} agreed that all the prisoners go home.
> “Those with a rank first. The others when it’s calmed down.” => {^N} reads out the others once more, only their ages this time. “Seventeen. Eighteen. Seventeen.” “Write it down,” you say. {^N.he} does. {^N.he} presses quite hard. -> end ; onsheet:selective ; log:You and {N} agreed that the prisoners with a rank go home first.
> “They’ve got their price.” => {^N} names the price of a chūnin without having to look it up. That’s how you find out that over there they’ve got a list for that, too. -> end ; onsheet:ransom ; believe:-1 ; log:You and {N} agreed on a price for the prisoners.
> “They stay where they are until the rest of it has been kept.” => “Then so do yours,” says {N}. Two lists go back into two folders. {^G} opens the door, and stands outside in the rain until it’s dark. -> end ; onsheet:hold ; believe:-1 ; log:You and {N} left the prisoners where they were.`},

{id:'barrel',w:{N:'parley_envoy',G:'parley_guard',O:'parley_ferry'},t:'Thirty',p:'The second night',b:`
# count @O
“Thirty,” says {O}. It’s the middle of the night, and {O.he}’s standing next to your bed with a lantern. “There were thirty-one. I’ve counted them twice. There’s a kunai gone, and it’s one of yours.”
{^G}’s blanket is lying there, very neatly folded. {^G} isn’t under it.
> Go and look for {G}, alone => The boards creak at every step. You know now why {O} never mends them. -> hall
> Wake {N} first => “One of mine’s walking about with a knife,” you say through the paper wall. It’s quiet for a while. “Thank you,” says the wall. Then somebody pushes a chest of drawers in front of it. -> hall ; believe:+1 ; keep:warned
> “You’ve counted wrong.” => {^O} holds the lantern up to your face, and then down to the dark boards. “That’s what the last ones said,” {O.he} says. Something falls over on the other side of the wall. -> cut ; believe:-1
# hall @G
{^G}’s standing outside {N}’s door. {^G.He}’s got the kunai in the hand that {G.he} writes with. {^G.he} isn’t crying. {^G.he}’s just breathing as if it were work.
“My brother was nineteen,” says {G}. “And you eat radishes with them.”
> “Give it to me. Please.” -> gave / cut ; test:willpower|55
> Stand in front of the door and say nothing => It takes a quarter of an hour, and that’s very long. At some point {G.his} hand gets tired, before {G.he} does. -> gave
> ?agreed.all_for_all| “There’s a whole list of people who only come home if {N} wakes up tomorrow.” => {^G} looks at the door. {^G.His} lips are moving again. {^G.he} gets as far as the fourth name. -> gave
> Take it off {G.him} -> gave / cut ; test:taijutsu|60
# gave @O
The kunai drops back into the barrel. It sounds like a coin in a well. “Thirty-one,” says {O}, and goes to bed.
{^G}’s still standing there. “What happens to me now?” {G.he} asks.
> “Tomorrow you carry the sheet. You, and nobody else.” => {^G} thinks it’s a punishment. {^G.he}’s quite a bit older before {G.he} finds out what it was. -> end ; keep:gcarries ; log:On the second night {G} took a kunai out of the barrel, and put it back.
> “You go to bed. At home we’ll talk about it.” => “What’ll you say?” asks {G}. “That you were out looking for the toilet,” you say. -> end ; log:On the second night {G} took a kunai out of the barrel, and put it back.
> Tell {N} about it in the morning => “I know,” says {N}. “The walls are made of paper.” {^N.he} butters a piece of bread, slowly, and then gives it to {G}. -> end ; believe:+1 ; log:On the second night {G} took a kunai out of the barrel, and put it back.
# cut @N
It isn’t a big wound. It’s {N}’s left hand. {^N}’s sitting on the floor in {N.his} socks, looking at it as if it had been delivered to the wrong house. {^G}’s sitting opposite, and the kunai’s lying between them, and neither of them’s picking it up.
> “That was one of ours. So it was me.” => {^N} lets you bandage it. You aren’t good at it. “I cut myself peeling radishes,” {N} says at last, loudly, for the wall. “In the dark. Silly of me.” -> end ; believe:+1 ; keep:covered ; log:{^N} was hurt on the second night, and told everybody that it was the radishes.
> “It was an accident.” => “Yes,” says {N}. “It nearly always is.” {^N.he} does the bandage {N.himself}, with {N.his} teeth. -> end ; believe:-2 ; keep:bled ; log:{^N} was hurt on the second night of the talks, and you called it an accident.
> Send {G} away, before it gets light => {^O} rows {G.him} over {O.himself}. {^G} sits in the boat with {G.his} back to you and {G.his} hands on {G.his} knees, like somebody having a photograph taken. -> end ; keep:bled ; keep:sentoff ; log:{^N} was hurt on the second night of the talks. You sent {G} home.`},

{id:'paper',w:{N:'parley_envoy',G:'parley_guard',O:'parley_ferry'},t:'What It Says',p:'The third day',b:`
# money @N
On the third day it’s about money.
?covered| {^N}’s holding {N.his} tea in the wrong hand. Whenever somebody looks at the bandage, {N.he} says “radishes”.
?bled| {^N}’s bandage is white and very clean, and {N.he}’s put that hand on the table, in the middle, where everybody can see it.
?sentoff| There’s nobody standing by the door today.
“Who’s paying for what’s broken?” {N} reads from the sheet. Everybody looks at the table leg.
> “Nobody. There isn’t that much money.” => {^N} looks at the sum that somebody’s given {N.him} to take along, and folds down the corner of the page that it’s on. -> ward ; onsheet:nomoney
> “We open the roads. Let people sell each other things again.” => “What have you got that we’d want?” asks {N}. You think about it. “Pickled radish,” you say. {^N.he} writes it down. -> ward ; onsheet:trade
> ?!behind| “You are. Rice and timber, for one year.” => {^N} does the sum in {N.his} head, and then does it again with {N.his} fingers under the table. “For one year,” {N.he} says. “It’ll be a thin one.” -> ward ; onsheet:modest
> ?ahead| “You are. For all of it.” => {^N} writes the sum down. It’s got so many noughts that {N.he} has to turn the sheet sideways. “Somebody who hasn’t been born yet is going to pay for this,” {N.he} says. “I hope they’ve got a good memory. Or I hope they haven’t.” -> ward ; onsheet:heavy ; believe:-1
# ward @N
“And who vouches for it?” asks {N}. It’s the last line, and it’s the oldest one.
> “We don’t attack each other. One sentence, and nothing underneath it in small writing.” => [fortired:{^N} reads the sentence three times. “At home they bet on this one,” {N.he} says. “That I’d never get it.” {^N.He} has to borrow a pencil, because {N.his} own has gone for a walk under the table.|{^N} looks for the catch. {^N.he} even turns the sheet over. There’s nothing on the back.] -> sheet ; onsheet:nonaggression_seal
> “Somebody from a good family, from each side. As a guest.” => “And if somebody breaks it?” asks {N}. You both look at the word “guest”. It’s well chosen. It doesn’t help. -> sheet ; onsheet:ward_exchange
> ?!behind| “{^theirkage} does, in person. In ink.” => {^N} looks at you as if you’d asked for the moon, and by tomorrow, and wrapped. -> sheet ; onsheet:kage_surety ; believe:-1
> “Nobody. Either we keep it or we don’t.” => “That’s the first thing anybody’s said here that I know to be true,” says {N}. -> sheet ; onsheet:noward
# sheet @N
Then the sheet’s finished. {^N} reads it out, so that nobody can say later that they hadn’t heard.
“{sheet:borders} {sheet:prisoners} {sheet:reparations} {sheet:hostages}”
It’s taken three days, and it fits on one side.
> Push it across the table => The table stays where it is. -> weighed
>* ?softline| Cross out {soreline} yourself, first => You do it before {N} can say anything. {^N.he} had {N.his} finger in the air already, and now {N.he} doesn’t know what to do with it. -> sheet ; crossout ; believe:+1
# weighed @N
?theysign| {^N} reads it once more, without a sound. Then {N.he} takes {theirkage}’s seal out of a box that’s been lined with a sock. So that’s where the other one is. [fortired:“I’ll have to go home and say that it’s worked,” {N.he} says. “I haven’t prepared anything.”|“I’ll be shouted at,” {N.he} says. “But only for a year or two.”]
?almostthere| {^N} gets as far as {soreline}, and puts a finger on it. “I can carry everything else home,” {N.he} says. “Not that. They’d send me straight back, and the next time they’d send somebody else.”
?farapart| {^N} folds the sheet once, and then again, and pushes it back to you. “With this I needn’t even get off the ferry at the other end,” {N.he} says.
> ?theysign| Put your seal next to it => The two seals overlap a bit. It looks as if they were holding on to each other. -> sealed ; sealit
> ?almostthere| Cross it out => You cross it out. {^N} crosses something out as well, on {N.his} own piece of paper, and you’ll never find out what it was. -> sealed ; giveway ; sealit
> ?farapart| “Sit down again. Please.” -> sat / leaves ; test:intelligence|65
> ?!theysign| “It stays in.” => “Yes,” says {N}. “I thought so.” {^N.he} puts the cap back on the ink very carefully, as if that were the important thing now. -> leaves
> Get up and go => You leave the sheet lying there. Nobody calls you back. You’d listened out for it. -> leaves
# sat @N
{^N}’s got {N.his} coat on already. {^N.he} looks at the river, at the coat, at you. Then {N.he} sits down again, with the coat on.
“Tell me which line you’d rather have,” {N.he} says, “and I’ll tell you which one I need.”
> Pick up the pencil => It takes until the evening. {^O} brings tea three times and writes it down each time. -> sealed ; sitdown ; giveway ; sealit
> “They’re all lines I’d rather have.” => {^N} nods, and does up the top button. -> leaves
# sealed @O
“That’ll be six hundred and seventeen crossings,” says {O}, before the wax is cold. “And thirty-one weapons out of the barrel again. In that order.”
> Pay your half => {^N} pays the other half. You’ve both counted it wrong, both of you in {O}’s favour. {^O} doesn’t correct you. -> jetty ; ryo-600
> “Can we put that on the sheet?” => It’s point five, at the very bottom, in {O}’s own writing. Years later it’s the only one that’s been kept to the letter. -> jetty
# jetty @N
?speeches| The speeches are still under the table leg. “Leave them there,” says {N}. “They’ve never been so much use.”
?forlist&agreed.all_for_all| Four days later there’s a thin boy standing on the other bank with a blanket round him. {^N} walks along the jetty. Then {N.he} isn’t walking any more. You hadn’t known that {N.he} could run.
?forlist&!agreed.all_for_all| {^N} sharpens all seven pencils before {N.he} goes. {^N.he} doesn’t ask about number eleven again.
?forhill&agreed.buffer_zone| “I’m going up there first,” says {N}. “I’ll tell them that nobody’s coming. Then I’ll go home.”
?forhill&agreed.cede_borderlands| “I’m going up there first,” says {N}. “I’ll tell them they can stay.”
?forhill&!agreed.buffer_zone&!agreed.cede_borderlands| {^N} leaves you the map. “There are thirty-one crosses on it,” {N.he} says. “If somebody has to plough there, then please not too deep.”
?fortired| {^N} forgets {N.his} cushion. {^O} runs after {N.him} with it. “Keep it,” {N} calls from the boat. “I’m giving up.”
?gcarries| {^G} carries the sheet off the ferry, in both hands, like something that could spill.
> Go home => [kage:On the bank they’re standing in rows and want to know what it says. You tell them. It doesn’t take long. Then somebody at the back sits down on the ground and laughs, and can’t stop.|At home they read the sheet, and then they read it again. “What’s this about crossings?” somebody asks. You say that it’s the most important part.] -> end ; happy+10 ; tablemark:In a ferry house there’s a table that doesn’t wobble any more. ; log:You and {N} from {foev} signed a treaty at the end of {thatwar}.
# leaves @O
{^O} hands out the weapons, one after the other, and counts aloud. {^N}’s standing on the ferry already, with {N.his} back to the house.
“I’ve had the barrel for twenty years,” {O} says to nobody in particular. “It’s never once been empty for longer than a winter.”
> Go home => The sheet’s still lying on the table. In the evening {O} turns it over and writes the crossings on the back. -> end ; breakoff ; happy-6 ; tablemark:In a ferry house there’s a sheet that nobody signed. There are crossings written on the back. ; log:The talks with {N} from {foev} came to nothing.`},

{id:'after',w:{N:'parley_envoy',O:'parley_ferry'},t:'Brown Paper',p:'A letter, a bit damp',b:`
# letter @O
It’s from {O}, from the ferry house. {^O.he} writes the way {O.he} talks.
?theirletter| It’s addressed to somebody who doesn’t live here any more. You open it anyway. You’re the one who’s left to read it.
?wassigned| “The table’s still standing. {^N}’s coming on the first of the month, for the radish. There’d be room in the boat. It costs the same as always.”
?unsigned| “{^N} from {foev} fell in the autumn, near {thehill}. {^N.he}’d left something here. It’s in the way. I haven’t got anybody else I could write to.”
> ?wassigned| Go there => The river’s lower than it was. You can see how long the posts are. -> again
> ?unsigned| Go and fetch it => It takes two days to get there. All the way you wonder what you’d say if somebody asked you what for. -> things
> Put the letter away => You read it again on three evenings. Then you know it by heart, and you don’t need to any more. -> end ; log:{^O} wrote to you from the ferry house. You didn’t go.
# again @N
{^N}’s sitting on your side of the table, because of the view. [theirletter:{^N.he} looks at you for a long time. “You’ve got the same way of leaning on a table,” {N.he} says.|{^N.he}’s grown older. You’d meant to say so, but {N.he} says it first, about you.]
?forlist&agreed.all_for_all| {lostone}’s with {N.him}, and he carries the bags. He’s grown a moustache. It’s a very bad one. {^N} looks at it as though it were a sunrise.
?forlist&agreed.hold| There are six pencils on the table. “He came in the second winter,” says {N}. “He’s well. He doesn’t like it when somebody reads aloud.”
?forlist&!agreed.all_for_all&!agreed.hold| “He came with the last ones,” says {N}. “He’d counted how many were fetched before him. He told me the number. He says it quite often.”
?forhill&agreed.buffer_zone| “There are sheep up there,” says {N}. “Nobody knows whose. They’re just there. They lie down between the stones in the evening, as if somebody had asked them to.”
?forhill&agreed.cede_borderlands| “We’ve put a stone up,” says {N}. “On the back there’s room for yours. I’ve left it blank. I didn’t know the names. Have you got them?” You’ve got them.
?forhill&!agreed.buffer_zone&!agreed.cede_borderlands| “They’ve ploughed it,” says {N}. “There’s barley on it now. Good barley.” {^N.he} turns {N.his} cup round. “They weren’t even your people. It was some of ours who’d bought it.”
?fortired| “They wanted to send me to another one,” says {N}. “As the one who can do it. I said I’d only go if they brought this table.” {^N.he} knocks on it. “So now there are four strong men who hate me.”
?agreed.heavy| “We’re still paying,” {N} says, without looking up. “My neighbour’s boy has started asking what for.”
?agreed.ward_exchange| The guest from your village sends a letter along. Half of it’s in a dialect that you don’t understand. That’s the half with the jokes in it.
?agreed.trade| On the bank there are eleven carts waiting for the ferry, and they’re all swearing at each other, in two dialects, about whose turn it is. {^O}’s never looked so happy.
> Get the radishes => It’s the same pot. The lid still doesn’t fit. You sit there until you can’t see the other bank any more, and then it could be anybody’s. -> end ; happy+12 ; coolgrudge:25 ; tablemark:Once a year two people who were enemies eat pickled radish on a river. ; log:You met {N} from {foev} at the ferry house again.
> “Does it hold?” => {^N} leans on the table with both elbows. It holds. “I don’t know about the rest,” {N.he} says. “But this does.” -> end ; happy+10 ; coolgrudge:20 ; log:You met {N} from {foev} at the ferry house again. The table still stands.
# things @O
?forlist| It’s the seven pencils. {^O}’s tied a string round them. They’re all still the same length.
?forhill| It’s the map. In one corner, on the next hill along, somebody’s drawn a thirty-second cross, a bit bigger than the others, and written a question mark next to it.
?fortired| It’s the cushion. “{^N.he} said that {N.he} wouldn’t need it any more,” says {O}. “{^N.he} meant something else by it.”
“There was no bill open,” says {O}. “{^N.he}’d paid for both of you. I only noticed afterwards.”
> Take it home => It’s in your house now, and you don’t quite know where to put it. So you put it where you can see it. -> end ; happy-4 ; tablemark:Something in your house belonged to somebody from {foev}. ; log:You fetched what {N} from {foev} had left at the ferry house.
> “Leave it here. In case there’s another one.” => {^O} puts it back on the chair on the other side. “There’s always another one,” {O.he} says. Then {O.he} wipes the table, both halves. -> end ; log:You left {N}’s things at the ferry house, for the next one.`}
]}}});
