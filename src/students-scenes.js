/* Your own students, and what they make of it (roles and effects: apprentice.js). They don't stay what you made them.
   P is always the student. gen 2: somebody who learned from your father or mother. */
ENGINE.pack('your students',{event:{
  students:{title:'Your student',icon:'🎓',scenes:[
  {id:'wrong',t:'You’re Doing It Wrong',p:'The yard behind your house',w:{P:'changed'},a:[18,90],chance:.45,d:'{^P} is practising, and it doesn’t look like your jutsu any more.',b:`
# yard @P
{^P} hasn’t noticed you. {^P.he}’s doing what you taught {P.him}, but the left hand comes much too late. You’re just about to say so. Then the fence falls over.
“Oh,” says {P}. “I know that it’s wrong. I’ve done it wrong a few hundred times now. It’s better like that.”
> “Show me. Slowly.” => You stand side by side in the yard and do it wrong together. It takes you quite a while to do it as wrong as {P.he} does. -> name ; tie:P+8
> “First the right way. Then your way.” => {^P} sighs and does it the right way. It’s perfect. {^P.he} can do both, and you hadn’t known. -> name ; tie:P+3 ; xp+20
> “That’s not what I taught you.” => “No,” says {P} quietly. {^P.he} puts the fence back up, and the next day {P.he} does it your way. It’s good. It’s just that nobody’s smiling. -> end ; tie:P-8 ; log:You taught {P} to do it properly.
# name
“What’s it called?” you ask. {^P} goes red. It’s got a name already, one can see that.
> “Out with it.” => {^P} says it so quietly that you have to ask twice. It’s a good name. -> end ; pupil:P own ; tie:P+4
> “Tell me when it’s finished.” => Three weeks later there’s a drawing under your door, with all the hand signs and a name at the top. -> end ; pupil:P own ; tie:P+2`},
  {id:'leaves',t:'Somebody Else’s Door',p:'Your kitchen table',w:{P:'restless'},a:[20,90],chance:.22,d:'{^P} has been drinking the same cup of tea for an hour.',b:`
# table @P
“There’s somebody who can do something that you can’t,” says {P}. It’s taken {P.him} the whole cup to get that far. “I’d like to go there. I don’t want you to think…”
> “When do you leave?” => {^P} looks up. It wasn’t the answer {P.he}’d been practising for all night. -> bag ; tie:P+8
> “What can’t I do?” => {^P} tells you. It’s true. You really can’t do that. -> truth
> “After all I’ve done for you?” => {^P} gets smaller on {P.his} chair. “That’s why it’s so hard,” {P.he} says. -> truth ; tie:P-10
# truth
You both look at the tea. It’s your best one. {^P} doesn’t even like tea, it occurs to you.
> “Go. And then come back and show it to me.” -> bag ; tie:P+4
> “Stay one more year. I’ll learn it as well.” => So you learn it, both of you, from a book and with a lot of bruises. You’re worse at it than {P} is, and {P.he}’s never had such a good year. -> end ; tie:P+8 ; stat:willpower+1 ; happy+3 ; log:You learned something new, so that {P} would stay.
# bag
You pack the bag together. You put in too many socks, and {P} takes half of them out again and thinks you haven’t seen it.
> Stand at the door until {P.he}’s round the corner => At the corner {P.he} turns round. Everybody does that. -> end ; pupil:P left ; trauma+2 ; log:You let {P} go to another master.`},
  {id:'duel',t:'I’d Like to Know',p:'The old training field',w:{P:'grown'},a:[24,90],chance:.4,d:'{^P} doesn’t call you sensei today.',b:`
# field @P
{^P}’s taller than you remember, or {P.he}’s standing differently. “I’d like to know,” says {P}. That’s all. You know at once what {P.he} means.
> “Come on, then. No presents.” -> won / lost ; fight:P|spar|A
> “I’d like to know, too.” Let {P.him} begin -> won / lost ; test:ninjutsu|58
> “You’d win. Let’s have breakfast instead.” => “You don’t know that,” says {P}. “I do. I’ve been watching you since you were so big,” you say, and hold your hand at the height of the fence. Breakfast lasts till noon. -> end ; pupil:P won ; tie:P+6 ; happy+3 ; log:You told {P} who’d win, and then you had breakfast.
# won
It was close. It was so close that you’re both lying in the grass and nobody’s laughing yet. “Two more years,” you say to the sky.
“One,” says {P}.
> “One.” => {^P} helps you up. {^P.he}’s careful about it, and you pretend not to notice. -> end ; pupil:P lost ; tie:P+5 ; log:You beat {P}. You both know that it was the last time.
# lost
You’re sitting on the ground, and you’ve got no idea how you got there. {^P}’s standing over you with an expression as if {P.he}’d broken a window.
> Laugh => It begins somewhere in your stomach, and it doesn’t stop. “THAT’S my student!” you shout over the field, although there’s nobody there except a cat. -> end ; pupil:P won ; tie:P+10 ; happy+6 ; rep+3
> “What was that, just now, with the left?” => “You always told me not to do it,” says {P}. -> end ; pupil:P won ; tie:P+6 ; xp+30
> Get up and go home without a word => It takes you a week. Then you’re standing at {P.his} door with a bottle of plum wine and something that’s nearly an apology. -> end ; pupil:P won ; tie:P-3 ; log:{^P} beat you. It took you a week to be proud.`},
  {id:'small',t:'A Small One Behind Them',p:'Your gate',w:{P:'teaching'},a:[30,95],chance:.4,d:'{^P} is at the gate, and {P.he} isn’t alone.',b:`
# gate @P
Behind {P} stands a child with a scraped knee and an enormous headband. “I didn’t want to,” says {P}. “It climbed over my fence.”
“They do that,” you say.
> Ask the child what it’s learned so far => “To carry water,” says the child gloomily. {^P} looks at the sky. You look at {P}. That was your sentence, back then, and your water. -> learn ; happy+4
> Take {P} aside: “Is it any good?” => “It’s hopeless,” whispers {P}, beaming. “It does EVERYTHING wrong. You’ve got to see it.” -> learn ; happy+4
# learn
“What do I do if I make a mistake?” asks {P}, when the child’s chasing the cat. “A big one, I mean. With a person.”
> “You will. Then you say so, and stay.” => {^P} nods for a long time. “You said that to me, too, once,” {P.he} says. You’d forgotten it. {^P.he} hadn’t. -> end ; pupil:P line ; tie:P+8 ; heal+4
> “Send it to me on Thursdays.” => On Thursdays there’s a noise in the yard again. You complain about it to everybody, and on Wednesdays you buy sweets. -> end ; pupil:P line ; tie:P+5 ; happy+5`}]},
  parents_student:{title:'They knew your family',icon:'🎓',when:'gen.2',scenes:[
  {id:'door',t:'The One Who Always Came on Thursdays',p:'Your door',w:{P:'oldstudent'},a:[13,60],chance:.6,d:'{^P} is standing outside. You know the face from an old drawing.',b:`
# door @P
“You’ve got the same way of opening a door,” says {P}. “As if somebody was going to come through it with a bucket.” {^P.he} was a student in this house, before you could walk.
> “What were they like? As a teacher?” => {^P} thinks. “Never satisfied,” {P.he} says. “And they noticed everything. Once I had a fever and didn’t say so. There was soup.” -> story ; heal+4
> “You’re in all the stories.” => “In the one with the fence?” asks {P} anxiously. In that one above all. -> story ; happy+3
# story
[gives.x:“There’s something that belongs to you,” says {P}. “I’ve only been looking after it.” {^P.he} rolls up {P.his} sleeves. “It’s called {parentart}.”|“I’ve got nothing I could give you,” says {P}. “Only the stories.” {^P.he} stays until midnight, and there are a great many of them.]
> ?gives.x| Learn it => {^P} shows it to you the way it was shown to {P.him}, with the same pause before the last sign. “That’s where the soup was,” says {P}. -> end ; pupil:P show ; tie:P+10
> ?gives.x| “Do it once more. I only want to watch.” => {^P} does it once more. For a moment there are three of you in the yard. Then you try it yourself. -> end ; pupil:P show ; tie:P+8 ; heal+5
> Fetch the good cups => You put out one too many. Neither of you puts it back. -> end ; tie:P+6 ; heal+4 ; log:{^P} told you what it was like to learn in this house.`}]}
}});
