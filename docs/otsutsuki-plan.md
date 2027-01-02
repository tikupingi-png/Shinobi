# The Ōtsutsuki: a plan for the rework

Status: **proposal, 2 January. Part 1 approved by the player the same day. Of part 1 the eyes, the foundling life and the Shūkon are in the game (`src/godeyes.js`); the two ways to fight, hidden horns and childhoods with the family are next. The land in the Warring States is in the game, too (`src/landing.js`). The Ōtsutsuki outside the Earth are the player's priority: step 2 and the fruits come before the rest of part 1.** The player: "We need to rework the otsutsuki", "Plan it first".
A draft of the Sage's quest (step 1) exists in `src/twocups-scenes.js`. It isn't in the bundle, so it isn't in the game.

## What's wrong today

- They're an ordinary village family with small horns. Nothing in a life feels different from a Hyūga life.
- Most jutsu are made up and weak on character (Celestial Poise, Star Steps, Quiet Pride). Two exist twice (Preta absorption), and one is a "Missile Barrage".
- The jutsu that are really theirs (All-Killing Ash Bones, Eighty Gods Vacuum Attack, Yomotsu Hirasaka) are plain damage numbers.
- The Tenseigan is one pop-up and one fight. The guardian is called Toneri in every year, even in the Warring States, long before he's born.
- Their history in the game is wrong ("fled the Ōtsutsuki Will"). Kaguya and Black Zetsu are never told at all.

## The idea: two branches (the player, 2 January)

Every Ōtsutsuki is born into one of two branches. The spin decides, and the branch stays for life.

| | **The moon** | **The sky** |
|---|---|---|
| Who | Hamura's people. They guard the husk of the Ten-Tails. | The old clan that comes from elsewhere, plants a God Tree and harvests the fruit. Kaguya was one of them, Momoshiki is another. |
| Your family | Came down and hides its horns in a village. They're relatives of the Hyūga. | Two were sent here as a pair. One looks after the tree, the other one is meant to feed it. You find out which one you are. |
| Eyes | Byakugan, then the Tenseigan | Byakugan, then the Rinnegan, by a story and never by dice |
| Jutsu | The green orb, moon puppets, pull and push, Tenseigan chakra mode | Absorbing and giving back, All-Killing Ash Bones, Eighty Gods Vacuum Attack, Yomotsu Hirasaka |
| How they fight | **Puppets of light:** up to three stand around you and take blows or strike. They live on your chakra. | **Thirst:** see below |
| The big question | Do you go back up and keep guarding, or stay down here? | Do you do what you were sent for, or do you turn against your own people, as Kaguya did? |

**Hidden horns** are for both, in the time of the villages: who knows about you is a real question (a teacher, a friend, the Kage, the Hyūga). Being found out changes how people treat you.

Hagoromo's children are no branch of the clan: they became the Uchiha, the Senju and the Uzumaki.

**Rare:** stays at 1 in 100 in the spin.

### Thirst (the sky)

- When the enemy announces a ninjutsu, you can drink it: it does half, and you get a drop. Fists and blades go straight through.
- Three drops are a full cup. Give it back as an attack, or heal.
- A fourth drop is too much: you hurt yourself and lose the cup.
- Strong enemies of this branch do the same to you, and you can see it one round before.

### The tree

One tree for each branch, and a small common trunk. Invented fillers, doubles and the Missile Barrage go. The six paths belong to the Rinnegan. Nobody loses anything learnt. An Ōtsutsuki from an older save chooses a branch once.

## Two ways to be born (the player, 2 January)

"Either you could be stranded on the Naruto Earth, or he could be going from planet to planet."

| | **Stranded** | **Wandering** |
|---|---|---|
| Where | On the Earth, among the shinobi | On a world, with the clan, and every few years on another one |
| Your life | Village, academy, teams, missions, or land of your own in the Warring States | No village, no ranks, no missions. You've got your parents, your partner and the door. |
| Every year | like everybody else, with a secret | The world you're on: its land, what lives there, the tree that's growing, somebody you aren't supposed to like |
| What you decide | who may know | harvest this world, leave it alone, or stay behind for somebody |
| How you get strong | training, missions | the worlds themselves: each one teaches something and costs something |

- **Who:** the sky can be born either way. The moon's people are born on the Earth or up in the castle, and they only wander once they've found the old door.
- **Crossing over:** a wanderer can come down to the Earth at any time and stay. Then the night of the landing comes, and the life goes on as a stranded one. Somebody stranded can find the way out again, late and with effort.
- **The Earth goes on without you.** The years run on there. Whoever comes back after ten years on the heavy world finds people older, dead, or at war.
- **Chosen how:** it's dealt at birth by the spin together with the branch, and a spin can change it. The code lets you pick.
- **Heirs:** a child is born where you are then.

## Always in twos, and the ranks (the player, 2 January)

- **Two are sent to every world.** The lower one is meant to feed the tree, the higher one watches and eats the fruit (canon). Whoever is higher is never sacrificed.
- **At birth** you're dealt a place. Born low: nobody tells you what you're for, you find out. Born high: they tell you early, and the other one is the only friend you have.
- **Ways out:** climb above your partner, feed them, feed yourself, plant nothing, or run away together. Running away is how you end up stranded on the Earth.

**Every rank brings something of its own** (the names are ours, the powers are canon):

| Rank | How you get there | What it brings |
|---|---|---|
| 1 芽 The bud | birth | **an eye of your own**, flying, drinking chakra (Thirst) |
| 2 枝 The branch | your first world | hair needles, the door (Yomotsu Hirasaka) |
| 3 幹 The trunk | a harvest, or a duel for somebody’s place | All-Killing Ash Bones, Eighty Gods Vacuum Attack |
| 4 冠 The crown | several worlds, and the others agree | Rinnegan. Nobody may choose you for the tree any more. |
| 5 神 The divine | maxed out | the full divine technique (Shinjutsu) of your eye |

The moon's people have got ranks of their own, without harvests: guard, puppeteer, keeper of the vessel (Tenseigan), Hamura's voice. At the top they get a divine technique, too.

**Divine techniques (Shinjutsu). The player: "Every Otsutsuki should have their own, if they're maxed out."**

- **Everybody at the top has one, and it's only theirs.** That goes for you, for both branches, and for the others of the clan. In one world no technique exists twice.
- **The eye is there from birth, the full Shinjutsu isn't.** What you've done with your life decides what the great one of your eye turns into: the worlds you harvested or spared, who you lost, how you fight.
- **It isn't inherited.** Your child is born with a different eye.
- **You give it its name.**
- **Much stronger than a Mangekyō, and nearly free (the player):** "it cannot be like Mangekyou Sharingan abilities. Needs to be stronger. And basically didn't have that much cost to use it."
  - A Mangekyō power is a jutsu: one blow, then eye strain and waiting. A Shinjutsu is a **law**: one thing in the world works differently for you, all the time.
  - No seals, no strain, no years of life, hardly any chakra. **They have no weaknesses (decided by the player, 2 January).** What holds you back is that you have to gather the chakra fruits to get any further.
  - Ordinary shinobi can't stand up to it, and that's right. Somebody else at the top can, because they've got a law of their own. So the hard fights at that height are law against law.

**Every Shinjutsu lives in an eye of its own (the player, 2 January: "they should be different dojutsu")**

- **You're born with it (the player: "you start with the dojutsu").** One eye is your own dōjutsu, dealt by the spin, and nobody else in this world has it. The other one is a Byakugan, and can become a Rinnegan or a Tenseigan.
- **Each eye has four abilities, and they open over ten levels** (see the table below).
- Nobody can take it. Out of your head it's an ordinary white eye.
- Every eye needs a picture of its own ("One pair, one pattern"). Opening animations are Codex's work.

**The chakra fruit (the player: "just get insane boost when you eat a chakra fruit")**

- **The biggest jump in the whole game.** Training makes you a little better every year. A fruit makes you somebody else in one night: health, chakra and damage far above any Kage, a new look (horns, a white robe, a mark on the forehead), and your eye opens one step further.
- **There's no upper limit (the player: Shibai ate about fifty, and ascended).** From the fourth on every fruit still makes you stronger, and takes something that makes you a person: you stop sleeping, food has no taste, you don't feel the cold, you forget a name.
  Which fruit opens what is in the table of the ten levels below. With 50 **you can ascend, as Shibai did:** you put your body down like a coat. It's an ending of its own, the rarest in the game. Your heirs find the coat.
- **Fifty don't fit into one ordinary life**, and that's the point. You only get there by wandering, with the slow time at the black hole, and with farms that bear fruit for generations. The game counts them, and remembers each by name.
- **One fruit makes you stronger than any Kage (decided by the player, 2 January).** Any Kage, Hashirama included, with any eye, even a small one. The rest is measured from there (suggestion):
  | Fruits | Who can still stand up to you |
  |---|---|
  | 0 | a strong jōnin, later a Kage |
  | 1 | no Kage alone any more. All five together can, or Hashirama and Madara side by side. |
  | 2 | Might Guy with all eight Gates, for one evening |
  | 3 | **prime Naruto** or **prime Sasuke**, with the power of the Six Paths |
  | 5 | **Naruto and Sasuke together**, and Kaguya |
  | 10 | **Hagoromo**, the Sage of Six Paths himself |
  | 25 and more | only others of the clan, with as many fruits as you |
- **World invasions are a priority for the player** (2 January): this part comes before the small things once the fruits are in.
- **Raiding the Earth, and the great enemies (the player: "the enemies are going to be Prime Naruto, [Ha]goromo even", "I mean if you raid the planet").** The Earth is one of the planets a wanderer can raid, and the best defended of them all. Who lives there quietly isn't attacked by anybody: they only stand up when somebody comes to take the world.
  - **A raid in five steps:** you choose the world and the time, you land, you plant the tree, you hold it until the fruit's ripe, and you take the fruit. The defenders come in waves while it's growing: first scouts, then armies, then the great names of that time. Your partner holds one side, you hold the other.
  - **You can stop at every step:** pull the tree out again, make peace, or leave without the fruit.
  - **Every defender has a reason and a story:**
  - **Who comes depends on when you land (decided by the player: "all of these characters. Ashura, Indra, depends on what time you go there").**

    | When you come to the Earth | Who stands against you |
    |---|---|
    | The time of the tree, about a thousand years before the villages | **Kaguya**, who'd like to keep this world for herself. She was sent here once, like you. |
    | The time of the Sage | **Hagoromo and Hamura**, both alive and young. Later the sons: **Indra** alone, **Ashura** with everybody he's ever helped, or both of them, if you've managed to make them stop quarrelling. |
    | The Warring States | **Hashirama and Madara** side by side, Tobirama, Izuna |
    | The villages, up to Year 78 | the five Kage of that year: Hiruzen in his prime, the Third Raikage, Minato, later Might Guy |
    | From Year 79 | **Naruto and Sasuke** at their best, and everybody who's still alive |

    The strength in the table above holds for all of them. Somebody from the same family comes more than once: whoever has fought Indra and Ashura recognises them in Madara and Hashirama, and in Sasuke and Naruto. They don't know why they dislike you so much.
  - **The time of the tree and the time of the Sage are new.** They aren't a whole life with a village, they're a place you land in as a wanderer, with its own people and its own story. Time only ever runs forwards: who leaves for the black hole comes back later, never earlier.
  - **Naruto talks first**, and means it. He asks what your partner's called. You can answer, and it changes the fight. If he's your friend or your brother, it's the hardest scene in the game.
  - **After his own time Hagoromo is dead**, so he doesn't come walking. He's waiting inside the tree, at the lake, when you reach for the fruit. He fights with all nine beasts' chakra and Truth-Seeking Balls, and he's tired of having to do this to his own family for the second time.
  - **Several stages each**, with jutsu of their own. They learn from what you've shown them, and they've got powers of their own.
  - **Losing isn't always the end:** sealed in a moon of your own, thrown out through the door, or let go. Winning has a price as well: a world without Naruto, and everybody in it knows who did it.
  - **From the other side:** whoever plays a shinobi can stand next to Naruto when an Ōtsutsuki comes.
- **Ways to a fruit (the player: "you can also get fruits other ways").** All of them began on a God Tree once, and somebody was given to it.

  | Way | How | What it brings with it |
  |---|---|---|
  | **Raid** | take a world, plant, hold it, harvest | the defenders of that world |
  | **Steal** | from the tree of another pair, before they pick it | they come after you, for years |
  | **Win it** | beat an Ōtsutsuki who's carrying one | their partner remembers your face |
  | **A reward** | rise in rank at the black hole, and the elders give you one | you owe them, and they'll ask |
  | **Inherit** | from a parent, a partner or a teacher who kept theirs for you | it's only there once they're gone |
  | **Find** | on a dead world there's sometimes one left, on a half rotten tree | it's old: the boost is the same, but you dream what the tree has seen |
  | **A conquered world** | keep the world instead of emptying it, and let one tree after another grow there | the people who live under you |
  | **Your own dimension** | hide a Ten-Tails or a tree behind your door, as Isshiki did | it has to be fed, and nobody may find it |
  | **The garden** | only with the God Tree eye | an Ōtsutsuki for each fruit |

  Never in a shop, never for money, never out of the spin.

  **Farming (the player: "if you conquered one world, you can use it to farm unlimited fruit, or Isshiki also had a God Tree in his other dimension").** There's no limit to how many fruits you can grow. What it takes is time and an Ōtsutsuki for each of them.

  | | A conquered world | Your own dimension | The garden (only Shinjugan) |
  |---|---|---|---|
  | From when | the first world you've beaten | the 3rd fruit, when you've got a door of your own | the 1st fruit |
  | Trees at once | one for each world you hold | one | up to three |
  | How fast | normal | slow, there's no planet feeding it | twice as fast |
  | What you look after | the people: a governor, taxes, mercy or fear. They can rise up, and their sages look for a way to burn the tree. | the Ten-Tails: it gets hungry, and it gets stronger than you'd like | the trees, every year |
  | Who comes | rebels, and other pairs who want the world | only somebody who finds the door | thieves of the clan |

  - You can hold several worlds and so build a realm of your own. Your heirs inherit it, together with everybody who hates it.
  - You can set a world free again. They remember that as well.
- **With the God Tree eye (Shinjugan)** seeds grow twice as fast, and from the first fruit on you've got a garden of your own: no planet dies for it, but every fruit still needs an Ōtsutsuki who's given to the tree (the player, 2 January). Details in [the eyes](otsutsuki-eyes.md).
- **The moon's people** don't eat fruit, they've got the vessel in the castle, where the eyes of all their dead are kept (canon). It gives the same jump, and asks for your own eyes one day.
- **Stranded on the Earth:** you can plant a tree here as well. Everybody will see it, and everybody will come.
- **You can go without.** A life with no fruit at all is possible and gets its own ending. It's weaker, and there's nobody missing at the table.
- **Who else eats:** a fruit can be stolen, shared with the partner or given to a child. In your hand it lasts a year.

**What the great eyes have in common** (looked up, 2 January)

| Eye | Sees | Does |
|---|---|---|
| Rinnegan | chakra, barriers, through the eyes of its creatures | push and pull, absorb, summon, take souls, raise the dead, every nature |
| Tenseigan | like the Byakugan | push and pull, a chakra mode with Truth-Seeking Balls, a golem, moves the moon |
| Senrigan (Ada) | every place, and the past back to your birth | nothing in a fight |
| Jōgan | chakra, weak spots, doors between worlds before they open | opens doors, wakes up by itself when there's danger |
| Kokugan (Isshiki) | how much life is left in somebody | shrinks things, keeps them in a place without time, black cubes, a door |

So a great eye isn't one trick. It **sees** something, it has an **attack**, a **defence** or a way to move, and a **great one**. Ours are built in the same way (the player: "the ability should be pretty similar, there should be stronger ones and worse ones").

**The eyes: six of ours and three from the story (the player, 2 January: no fillers)**

| Eye | Like | Sees | Attack | Defence or movement | The great one |
|---|---|---|---|---|---|
| **DIVINE** | | | | | |
| **Shinjugan** 神樹眼, God Tree | Rinnegan | chakra like roots in the ground | roots drink chakra, and it comes back as lightning, anywhere | bark that swallows ninjutsu | Tenju Kōrin: a God Tree out of the sky, and one bolt of everything it's drunk |
| **Jikūgan** 時空眼, space and time | Kokugan | doors, and the last ten seconds | cuts the space somebody's standing in | a step to anywhere you can see | time stands still for one round |
| **Nichiringan** 日輪眼, sun wheel | Tenseigan | heat, through walls and lies | light as sharp as a blade | chakra mode: a golden cloak, flying, six orbs | a small sun |
| **Sōzōgan** 創造眼, creation | Hagoromo | what anything's made of | makes heavy things out of nothing | takes a jutsu apart | an animal that fights beside you; later the whole land, built anew |
| *Kokugan* 黒眼 | story | how much life is left | things get tiny and come down huge | shrink the jutsu that flies at you | the black cubes |
| **GREAT**, each twice as likely | | | | | |
| **Tengokugan** 天獄眼, sky prison | Rinnegan | the weight of everything | crushes with gravity | pushes everything away | pulls down a star |
| *Senrigan* 千里眼 | story | every place, and the past | finds the weak spot of anybody you've watched | nobody can surprise you | you know the whole fight before it starts |
| *Jōgan* 淨眼 | story | chakra, weak spots, doors | strikes the one weak point | wakes up by itself before an ambush | opens a door |
| **SMALL**, four times as likely | | | | | |
| **Kagan** 花眼, flowers | God Tree | what's growing, and what's ill | pollen that makes you sleepy | heals a little every round | a field of flowers heals your whole side |

**Ten levels for every eye (the player: "there needs to be many levels")**

Every level adds a ring to the pattern of the eye, so you can see how far somebody is. (The player named Isshiki's eye as the model. In the story the Kokugan gains more spokes as it develops, much like the tomoe of a Sharingan; that's seen with Kawaki, who has it from Isshiki.)

| Level | How you get there | What's new | Example: Nichiringan, the sun | Model: Kokugan, Isshiki |
|---|---|---|---| --- |
| 1 | birth | it **sees** | you see warmth through a wall | you see how long somebody's got left, as a flame |
| 2 | childhood, a first time that scares you | the **attack**, small | a spark of light that burns | small things shrink: a kunai, a stone |
| 3 | from about fifteen, training | the **defence** | a flash that blinds them, and you're gone | shrink yourself, and the blow goes over you |
| 4 | a real fight, or a loss | all three at double strength. The most you can reach without a fruit. | a blade of light | shrink a fireball in mid-air |
| 5 | 1st fruit | the **great one**. Stronger than any Kage and any Mangekyō. | a small sun | **Daikokuten:** what you've shrunk waits in a place without time, and falls down full size |
| 6 | 2nd fruit | a **chakra mode** of its own | a golden cloak, and you fly | black rods and cubes, wherever you look |
| 7 | 3rd fruit | the third eye on the forehead, and a **joint jutsu** with the second eye | sun and moon at once: an eclipse | a door to your own world, and you take the enemy along |
| 8 | 5th fruit | **the full Shinjutsu**: attack and defence every round, without a limit | it doesn't get dark where you are | shrink and drop every round, as many as you like |
| 9 | 10th fruit | a **second Shinjutsu**, one of the clan's old ones | Shibai's storm as well | a second Shinjutsu |
| 10 | 25th fruit | it works on a **whole country** instead of one enemy | day and night happen when you say so | a house, a wall, a whole fortress fits in your pocket |
| beyond | 50th fruit | you can **ascend** | the eye stays behind, in the coat | the eye stays behind, in the coat |

**The skill trees of all eyes are in [The eyes of the Ōtsutsuki](otsutsuki-eyes.md).** Where the short table above says something different, the tree counts.

**Shinjugan 神樹眼, the God Tree eye, level by level** (the player, 2 January: increased chakra reserves, and the chakra can be turned into lightning, wherever you want)

*Its heart is the **Store**: everything the roots drink goes into it. The store is used up in a fight, but a small part stays for good, and your chakra reserves grow with it all your life.*

| Level | New | In the game |
|---|---|---|
| 1 | You see chakra in people like roots in the ground. | how much they've got left, and their nature |
| 2 | **Root:** one comes up under somebody and drinks. | damage, and their chakra goes into your store |
| 3 | **Bark:** a wall that swallows a ninjutsu. | half the damage, and the jutsu goes into the store |
| 4 | **Lightning out of the store.** You turn what you've drunk into lightning. It comes from wherever a root of yours is: under them, behind them, out of a wall. | the more in the store, the stronger. Can't be dodged where a root's already holding somebody. |
| 5, 1st fruit | **Grove:** a wood out of nowhere. | three roots at once, every one drinks. Your reserves double for good. |
| 6, 2nd fruit | **The tree's cloak:** bark like armour, lightning in the branches. | chakra mode: it grows back every round, and who strikes you gets a shock |
| 7, 3rd fruit | **Cocoons** hang from the branches. Joint jutsu with the Rinnegan: push them into the tree. | takes a weaker enemy out of the fight, and they feed you as long as they hang |
| 8, 5th fruit | **The whole ground is yours.** | every round everybody feeds you. Lightning anywhere on the field, without a limit. |
| 9, 10th fruit | **The garden comes with you.** | one of your own trees stands in the fight and drinks with you |
| 10, 25th fruit | **Tenju Kōrin 天樹降臨, Descent of the Heavenly Tree.** You plant the seed in the sky. A God Tree grows upside down out of the clouds, its roots hang over the battlefield and pull everybody up. When it blooms, all the chakra it has drunk comes down as one single bolt of lightning. | once in a fight, over a whole country. The weak sleep, the strong are still standing, with nothing left. In a war it decides a battle, and the land remembers it. |

- **A limit for the reserves:** each enemy only makes them grow once, so nobody can get strong by beating the same weak bandit a hundred times.
- **Out of a fight:** a field that's been eaten dry, a tree you can hide somebody in, lightning on a clear day as a sign to your partner.

- Levels 1 to 4 come through your life and training, so everybody's got something to do before the first fruit.
- Between two levels the eye also gets better with practice, a little every year, like other jutsu.
- Small eyes need less practice for each level. Strong enemies of the clan have levels, too, and you can see them.

- **A weak eye isn't a lost life.** The small ones grow quicker with every fruit. A small eye with five fruits beats a divine one with none.
- **Measure for the strength:** without a fruit a small eye is worth about as much as three tomoe, a great one as an Eternal Mangekyō, and a divine one stands above all of them. From the first fruit on even a small one is stronger than any Mangekyō, as the player asked. None of them strains or goes blind.
- **The second eye.** It starts as a Byakugan. The sky can turn it into a Rinnegan, the moon into a Tenseigan. Some pairs fit especially well and get one joint technique: Tengokugan with Rinnegan, Nichiringan with Tenseigan, Shinjugan with Rinnegan.
- **One of each in a world.** If you've got the Jōgan, nobody you meet has.

**Divine techniques from the story** (these come with the tenth fruit)

| Name | Whose eye | The law |
| --- | --- | --- |
| Reflection | Daemon | whoever strikes you, strikes themselves |
| The far eye (Senrigan 千里眼) | Ada | you see everything that's happened since you were born |
| Enchantment | Ada | nobody can raise a hand against you (a crush, never courting or marriage) |
| Small (Kokugan 黒眼) | Isshiki | things get as small as dust and come down again as big as houses |
| Bands | Code | you're there at once |
| Through time | Koji Kashin | you see how the next rounds end |
| Storm | Shibai | a wave of your hand, and there's a storm over the country |
| Omnipotence | Shibai | something in the world has always been different |

These belong to somebody already. They come from Shibai, a player only gets one if their life fits it unusually well.

## The black hole: where the clan lives (the player, 2 January)

- In the middle of all the worlds there's a hole that swallows light. That's our galaxy's black hole, and the clan's seat stands on its edge. 
- **Time runs slowly there.** One year at the edge is five on the Earth. Every visit costs you the people you left behind, and that's the real price of a rank.
- **What's there:** the hall where the pairs are put together, the market where worlds are given out, the trunk of the first tree, and the empty robe that Shibai left when he didn't need a body any more.
- **Who's there:** Momoshiki and Kinshiki as a pair (Kinshiki is the lower one, and knows it), and others of our own. Nobody's friendly for nothing.
- **What you can do:** ask for a world, change your partner, fight for a rank, steal a seed, speak for the Earth, or break with them all.

## People of our own, and who you can court (the player, 2 January: "OC characters like Tsuki Princess, that you can court")

All of them are ours, with their own names, faces and stories. Nobody's a prize: each one wants something, can say no, can leave, and can die.

| Who | Where | What they're like | What stands between you |
|---|---|---|---|
| **Tsukihime, the Moon Princess** | the castle on the moon | The last one who still lays the table with the puppets, for forty people who aren't coming. Polite, funny without noticing, has never met rain. | If she leaves, nobody guards the vessel. You stay up there, she comes down, or you see each other once a month, when the moon's full. |
| **Hoshimaru** | the black hole | Hands out the worlds in the market and knows what every one of them costs. Gambles with people who cheat, because it's more honest. | His list has your name on it, as food for a tree. He hasn't told you. |
| **Akane** | the desert world | Grew up on a world that was marked for harvest. Builds wells in a desert and doesn't believe in you. | You were sent to plant the tree there. |
| **Shirogane** | wandering | Was the lower one of a pair, and ran. Sleeps with one eye open, cooks terribly. | Somebody's been sent to bring them back. It may be your partner. |
| **Lady Kasa** | the black hole | High rank, second fruit, hasn't laughed for three hundred years of other people's time. You make her laugh by mistake. | Every evening with her costs a year on the Earth. |
| **Your partner** | always with you | The one you were sent out with. Dealt at birth: name, face and character. | One of you is meant to feed the tree. Courting only if you meet as adults; if you grew up together, they're family. |

**More of the clan (the player finds the pictures).** In the story the clan's names come from fairy tales (Momoshiki from Momotarō, Isshiki from Issun-bōshi), so ours do, too. If a player is born with somebody's eye, that person gets another one.

| Name | From the tale of | Who | Eye | Look |
|---|---|---|---|---|
| **Okinashiki** | the bamboo cutter (Okina) | head of the clan. Calm, polite, never had to raise his voice. | Shūkon | old, long white beard, horns like a crown, white and gold |
| **Hanashiki** | the old man who made dead trees bloom | gardens lovingly, and the garden eats people | Shinjugan | about 30, pale pink hair, horns like branches |
| **Jakushiki** | the Amanojaku, who says the opposite | the rival. Says no to everything, also to orders. | Kokugan | about 25, short black hair, one broken horn |
| **Orishiki** and **Hikoshiki** | Tanabata, the weaver and the herdsman | a couple, sent to two ends of the sky. They see each other one night a year, and you can help or report them. | Jōgan (she sees every door between them and isn't allowed to open one), Jikūgan | silver hair and threads; dark skin, white hair, cloak of stars |
| **Onishiki** | the oni of Momotarō | the clan's fighter. Loves strong enemies, won't kill weak ones. | Tengokugan | a giant, red-brown, two thick horns, scars |
| **Suzushiki** | the sparrow with the cut tongue | somebody took her voice. Talks with her hands, and knows everybody's name. | Senrigan | about 22, brown hair, feathers, a scarf over the mouth |
| **Miyuki** | a suitor of Princess Kaguya | the moon's last guard. Strict, and terribly bad at lying. | Nichiringan | about 28, white ponytail, armour, spear |
| **Tama** (a suggestion) | Tamausagi, the rabbit in the moon | a girl of 15 from the moon family who was found in a village, like the player. Headband, very long white hair, pale violet eyes. **Never courtable: she's a friend, a team-mate or a little sister.** | Kagan | the player's picture, `portraits/otsu-tama.webp` (the sheet says 15–16 years, so she can't be Tsukihime). Her crest, a crescent with an eye, would suit the moon family |

Looks of the others: Tsukihime a grown woman with long pale blue hair in a bun with two pins, flat horns like a headband, a crescent on her forehead, ringed eyes, white robe with a tomoe (the player's picture, `portraits/otsu-tsukihime.webp`; fan art signed Kuniriri, the name stays on it). Akane tanned, red-brown hair, headscarf, no horns. Hoshimaru messy dark blue hair, gold earrings, horns like a fork. Shirogane short silver hair, a scar over one eye, horns filed down. Lady Kasa about 30, pale blue hair tied back, two brown horns, a red third eye, white robe with a violet sash (the player's picture, `portraits/otsu-kasa.webp`).

- **Everybody here can be courted by any player**, men and women alike, and every one of them can also just be a friend, a rival or an enemy.
- **Rule of the game:** they're all grown-ups, in looks and in years, and can only be courted by a grown-up. It fades to black.
- **Courting is a story of several steps**, not a bar that fills up: meet, a favour, a quarrel, the thing that stands between you, and an answer.
- **Children** with them have the blood of the clan and an eye of their own. A child of Tsukihime belongs to the moon and the sky, or to the moon and the Earth.
- **Tsukihime and Toneri:** he's the last of the other family, the one that won the old war. They live in the same empty castle, lay two tables and haven't spoken for years. In Year 81 she's the one who can tell you how to talk to him.
- **To check before building:** the existing quests "Echoes of Hamura" and "Journey to the Moon" (docs/quests.md). Her story has to join them, not repeat them.
- Not for the clan only: a shinobi can meet Tsukihime on the moon's road or in Year 81, and Shirogane on the Earth.

## Coming down: territory in the Warring States (the player, 2 January)

Today `clan_otsutsuki` is missing from `WS_CL` (src/sengoku.js) and `GW_CL` (src/gmap.js): no land, no seat, no clan wars. That changes for lives in the Warring States.

- **The night they came down.** A new life there begins with a question: where did your family land? You choose one of four places on the map. Each has something good and a neighbour who saw the light in the sky.
- **You start with** a seat and about six tiles, as many as a small clan. Land that belonged to somebody makes that somebody angry. A clan's seat can't be taken like that.
- **The moon** builds a white tower. It's hard to attack, because the puppets stand guard, and it only grows if you conquer or negotiate like everybody else.
- **The sky** plants the God Tree. The land around it gets rich and the tree takes a tile by itself now and then. The neighbours' fields dry up, so they come together against you. You can burn it down: you lose the riches, and they remember that.
- **Everything else is the same as for other clans:** wars, sieges, allies, captured tiles, the map colours, the crest.
- **Year 1, the villages:** the land goes the way it goes for every clan. The tower or the stump stays on the map as a place to visit, and the horns become a secret from then on. In the Warring States everybody knows who you are.
- **Older lives** in the Warring States are asked the same question once. Nobody else's land changes before they've answered.

**Built on 2 January** (`src/landing.js`, state `S.ot.ld`, test `tools/smoke-landing.js`). The land is ordinary land with the owner `_me` in `S.gw.own`, so wars, sieges and raids needed nothing new. Scenes: three for the tree, three for the tower (`SCENES`).

Acceptance: begin one life for each branch, land, lose and win a tile, reload, go on as the heir, and play across Year 1.

## Many worlds (the player, 2 January)

"There needs to be many different worlds", and "we take it so the Naruto Earth is the same Earth as normal Earth."

**The Earth is our Earth, and the moon is our moon.** The other worlds have no names of planets and no invented ones either (the player, 2 January: "you don't randomly name it. They're just going to be worlds."). They're called what they are. Five of them are Kaguya's (canon).

| World | What it's like | Rule in a fight |
|---|---|---|
| The fire world | burning stone on one side, a night that never ends on the other | stay in the light or in the dark, each costs something |
| The acid world | a sea of acid under yellow clouds | shields melt |
| The desert world | endless red sand | no water, chakra comes back slowly |
| The heavy world | everything weighs many times as much. The biggest God Tree stood here. | the fast ones are slow |
| The ice world | ice, and a ring across the whole sky | who stands still freezes |
| The moon | Hamura's castle | puppets never get tired |

- **How you get there:** through a door (Yomotsu Hirasaka), never by ship. The sky branch learns it. The moon finds one old door in the castle. Others only get through as a guest, or by falling in.
- **What people know:** nobody says "planet". Grandparents say the clan came down from the sky.
- **Each world has** its own look, its rule in a fight, something you can only get there, and one story. On one of them there's only a stump left, and a toy lying in the dust.
- **The sky's big question gets bigger:** you can spare the Earth by planting the tree in another world. Somebody lives there as well.
- You can hold land there, too. It doesn't join the map of the shinobi lands, it has a page of its own.

**Who lives there (the player, 2 January)**

- **Every world has its own people**, with villages, kingdoms, quarrels and festivals. No machines, nothing modern.
- **Every world has sage animals.** They were there long before the Ōtsutsuki, like the toads, snakes and slugs on the Earth. They know the power of nature (senjutsu) and teach it to very few people. Those are the heroes you meet on a raid.
- **People only have chakra where an Ōtsutsuki has had children with them**, as Kaguya did. A tree alone gives nobody chakra. So if you have a family there, their grandchildren will be the first with jutsu of their own, and one day perhaps the first who beat you.

| World | The people | The sage animals | Their heroes | If the animals submit |
|---|---|---|---|---|
| **The desert world** | well builders, caravans, a queen without a palace (Akane's home) | **scorpions** as big as houses, older than the sand | sages who turn into a sandstorm | you walk through any storm, and a sting that no medic knows |
| **The heavy world** | small, strong, slow to anger. Everything they build is low and round. | **tortoises** with a hill on their back | sages nobody can push over | a shell for your whole side. They carry a village. |
| **The ice world** | hunters under the ring, who sing so as not to lose each other | **white wolves** | sages who freeze chakra while it's still in you | a pack that finds anybody, on any world |
| **The acid world** | people on rafts of glass, who never let a fire go out | **rays** that fly above the clouds | sages who breathe out what kills others | you can fly with your whole army |
| **The fire world** | two peoples, one for each side, who only meet on the border | **salamanders** in the lava | sages who can't be burnt | fire that no water puts out |
| **The Earth** | the shinobi | toads, snakes, slugs | Jiraiya, Naruto, Hashirama, and whoever else has learnt it by then | see below |

**Making the sage animals submit (the player: "you can also make these sage animals submit")**

| How | What you have to do | What you get |
|---|---|---|
| **By strength** | beat their elder in single combat | they serve you, as long as you're stronger. They wait for the day you aren't. |
| **By respect** | pass the test they give their own sages, and lose something on the way | a contract, like with the toads. They teach you senjutsu, and they also tell you when you're wrong. |
| **By the eye** | force your will on them | it's quick, and they fight without thinking. Whoever gets free first tells all the others. |

**They're your summons then, and insanely powerful (the player)**

- **The measure:** an ordinary one is as strong as Gamabunta. The **elder** of each world is stronger than the Nine-Tails, and grows with your fruits. Nobody on the Earth has ever seen anything like them.
- **No blood and no contract scroll:** you open a door, and it's standing there. The ground knows it before you do.
- The elder fights beside you for the whole fight, with moves of its own, and you can ride it. In a war it decides a battle on its own.

| World | The elder | In a fight | The great one, once |
|---|---|---|---|
| Desert | **the great scorpion** nobody's seen the end of | a sting that goes through every armour and shield; digs itself in and comes up under them | the whole land is a sandstorm for three rounds. Only you can see. |
| Heavy | **the great tortoise** with a mountain on its back | takes every blow for your whole side; each step throws everybody down | it drops what it's been carrying for ten thousand years |
| Ice | **the great wolf**, mother of the pack | her wolves strike as often as there are enemies; frozen chakra can't be used | the ice of the ring comes down out of the sky |
| Acid | **the great ray**, as wide as a town | nobody on the ground can reach you; acid rain eats armour, walls and barriers | everything that's been built by hands is gone |
| Fire | **the great salamander** that lives on both sides | burns in the light, freezes in the dark, every round the other way round | both at the same time, everywhere |

- **All together:** who holds all five can call them at once, one time in a life. That's meant for Hagoromo, or for another Ōtsutsuki with as many fruits as you.
- **They have a will.** An elder won by respect speaks with you, comes unasked when you're dying, and may say no once. One won by force does everything, and turns on you in the first fight you're losing.

- **Once they've submitted,** the sages of that world have nobody to teach them any more, and the defence falls apart. Your farm is safe, until somebody learns it secretly.
- They fight next to you as summons, on every world. One contract per world, all of them can be held at once.
- **On the Earth** it's harder: the toads' elder has seen you coming in a dream, the snakes want to know what you're paying, and the slug is in so many places that she's never quite beaten.
- Heirs inherit a contract that was won by respect. One that was won by strength has to be won again.

- First release: the moon and two worlds (the desert and the heavy one). The others follow.

## Who can be a reincarnation (decided by the player, 2 January)

- Only somebody from a descendant clan. **Indra: Uchiha. Ashura: Senju or Uzumaki.**
- It's decided at birth, by the spin. For any other clan the two souls aren't in the list of chances at all. Spinning another clan afterwards loses the soul.
- The quest to the Sage stays open to every clan. Whoever isn't a reincarnation can still be given the cup of one of the brothers, but never becomes him.
- An Ōtsutsuki isn't a descendant of the brothers: they come from Hamura's side. They're family, not a reincarnation.

## The steps, each one a release

| Step | What | Size |
|---|---|---|
| 1 | **The clan on the Earth (stranded).** The two branches: two childhoods, two trees, two ways to fight, hidden horns, and land of their own in the Warring States. | big |
| 2 ✓ | **The wanderer** (built on 2 January, see the end). A life without a village: the partner, Akane, Shirogane, the door, ranks 1 to 3, the moon, the desert world and the heavy world, harvest or spare, coming down to the Earth. | very big |
| 2b | **The black hole.** The clan's seat, ranks 4 and 5, the divine techniques, Momoshiki, Hoshimaru, Lady Kasa. | big |
| 3 | **The moon's road.** Several chapters in the castle replace the pop-up, with Tsukihime: the puppets that still lay the table, the war between two families, the Tenseigan at the end. Toneri only in the years when he's alive. **The sky's road:** the tree, the partner and the decision. | big |
| 4 | **Two Cups.** The way to the Sage of Six Paths, for every clan. The soul of Indra or Ashura in the spin, for their descendants. A gift you can use once a year. | big, text is drafted |
| 5 | **Year 81: the moon comes closer.** A time-frozen event after the film. Toneri can be stopped, talked down, or come home with you. | medium |
| 6 | **Kaguya.** The last night of the Fourth War doesn't know her yet. She and Black Zetsu get that night, and only if the war happened. | big |
| 7 | **The other worlds.** | medium |

## What stays out

- From Boruto only what belongs to this clan: Shibai, Momoshiki, Kinshiki and the divine techniques. Ada, Daemon, Code and Koji Kashin show where a technique is known from, they don't appear. Isshiki's power is in, he himself isn't. The same goes for the Senrigan and the Jōgan: you can be born with them, nobody from Boruto comes along. No Boruto villagers, no Kara, no Kāma, no machines.
- No space ships, no science, nothing modern. The Earth is ours, but the time is the shinobi’s.
- No life in the time of Indra and Ashura (decided by the player).
- Madara, Hashirama, Sasuke and Naruto stay the reincarnations. The player's soul is what the Sage spilled when he poured.
- New fight animations are Codex's work.

## Playable acceptance

Be born an Ōtsutsuki, once for each branch and each way. Two lives that reach the top in different ways end with different divine techniques. Keep it secret until a friend sees the horns. Drink three jutsu in one fight (sky), or win one with three puppets (moon), and come to the big question. Save, reload, die, and go on as the heir: the secret and who knows it are still there.

## What's built (2 January)

`src/godeyes.js`, state `S.ot` (see the head of the file), test `tools/smoke-godeyes.js` (also measures the balance: `HP=2` is an equal with twice the health).

- **With the family or found.** No village: you grow up with the clan. One of the five villages: you're a foundling without any family (the player: "you can be stranded from the main family, though", "then maybe through different stuff he or she finds out about it"). Nobody says the word Ōtsutsuki to you before the truth.
- **Clues** (`CLUES`): eight, from different places. Three of them, at least two years apart, the third from twelve on; the truth from fourteen on. A new clue is one entry.
- **Shūkon** only for foundlings (one in five) and their heirs, beside the eye, not instead of it.
- **An eye** is one entry in `EYES` (texts, grade, weight, paths), `BTN`, `USE` and `SIGHT`, and a picture `godeyes/<id>.webp`.
- **The two from the story** (`jogan`, `senri`) have small scenes of their own outside fights (`TALES`, each once in a life, at least three years apart, `S.ot.n`). People are taken with whoever has the Senrigan: flowers and red faces from eighteen on, never courting, marriage or children. Their pictures are drawn by `tools/story-eyes.cjs`, the other seven are the player's. Sōzōgan has small scenes as well.
- **Playable:** choose Ōtsutsuki and Konoha, play to fourteen, read the stone, win a fight against somebody stronger from sixteen on, choose a path, use all the buttons, reload, go on as an heir.

**Outside the Earth, built on 2 January** (`src/wander.js`, scenes in `src/wander-scenes.js`, state `S.ot.w` and `S.ot.fr`, test `tools/smoke-wander.js [index.html] [lives] [lives|rest]`, the two halves can run side by side).

- **A year out there** runs instead of `ageUp`, so nothing from the Earth reaches you while its calendar goes on. The module is the last one before `ENGINE.seal()`, because it has to wrap everything else.
- **Born there** (village `otsu_out`) or through the door from the Earth: you know who you are, sixteen, eye at level 3, not a Kage, no child under sixteen, no war or crisis at home.
- **The tree:** planted from sixteen, three waves, ripe in the fourth year, and only with two grown-ups. Ways to the fruit: the partner, one of three thieves. Ways out: burn it, talk (after three scenes with the people), run away together if you're the lower one and the bond is 60 or more.
- **How strong a fruit is:** `GV` in wander.js. With one you beat Hashirama in about six rounds, and you don't get tired. In the test, in auto-resolve with nothing but thrown kunai: 0 of 14 without a fruit, 11 of 14 with one, and 0 of 14 against somebody who's eaten three (`enemy.god`).
- **The three portraits:** Lady Kasa puts the pairs together and gives the ranks, Tsukihime lives on the moon, Tama (15, never courtable) lives there with her.
- **A new world** is an entry in `WSC.W`, `land`, `ppl`, `ani`, `plant`, `talk`, `empty`, `burn`, a line in every `wave`, and a picture in `sky()`.
- **Not built yet:** the black hole with ranks 4 and 5, levels 6 to 10, an invasion of the Earth, courting, more worlds, an heir of somebody who lives out there (heirs begin on the Earth).
- **Playable:** choose Ōtsutsuki and “Out there, among the worlds”. At fourteen choose the desert, visit Akane three times, plant the tree, talk in the third year. Or hold it to the end and decide who it's for.
