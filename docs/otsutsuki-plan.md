# The Ōtsutsuki: a plan for the rework

Status: **proposal, 2 January. Nothing of it is built.** The player: "We need to rework the otsutsuki", "Plan it first".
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

## Coming down: territory in the Warring States (the player, 2 January)

Today `clan_otsutsuki` is missing from `WS_CL` (src/sengoku.js) and `GW_CL` (src/gmap.js): no land, no seat, no clan wars. That changes for lives in the Warring States.

- **The night they came down.** A new life there begins with a question: where did your family land? You choose one of four places on the map. Each has something good and a neighbour who saw the light in the sky.
- **You start with** a seat and about six tiles, as many as a small clan. Land that belonged to somebody makes that somebody angry. A clan's seat can't be taken like that.
- **The moon** builds a white tower. It's hard to attack, because the puppets stand guard, and it only grows if you conquer or negotiate like everybody else.
- **The sky** plants the God Tree. The land around it gets rich and the tree takes a tile by itself now and then. The neighbours' fields dry up, so they come together against you. You can burn it down: you lose the riches, and they remember that.
- **Everything else is the same as for other clans:** wars, sieges, allies, captured tiles, the map colours, the crest.
- **Year 1, the villages:** the land goes the way it goes for every clan. The tower or the stump stays on the map as a place to visit, and the horns become a secret from then on. In the Warring States everybody knows who you are.
- **Older lives** in the Warring States are asked the same question once. Nobody else's land changes before they've answered.

Acceptance: begin one life for each branch, land, lose and win a tile, reload, go on as the heir, and play across Year 1.

## Many worlds (the player, 2 January: "there needs to be many different worlds")

Read as: worlds the clan travels to, not several versions of history. **To be confirmed by the player.**

- **The door.** Yomotsu Hirasaka opens a door to another world. The sky branch learns it, and the moon finds one old door in the castle. Others only get through as a guest, or by falling in.
- **Kaguya's worlds (canon):** burning lava, ice, endless sand, a mountain land where everything weighs ten times as much, a sea of acid, and the empty one she calls home.
- **Worlds of our own:** one that's been harvested already, with only a stump and a toy lying in the dust. One where the tree's still small and people live who don't know what it is. The moon counts as one, too.
- **Each world has** its own look, a rule in a fight (in the heavy land the fast ones are slow), something you can only get there, and one story.
- **The sky's big question gets bigger:** you can spare this world by planting the tree in another one. Somebody lives there as well.
- You can hold land there, too. It doesn't join the map of the shinobi lands, it has a page of its own.
- No planets, no space travel: it's a door, and behind it there's a different sky.

## Who can be a reincarnation (decided by the player, 2 January)

- Only somebody from a descendant clan. **Indra: Uchiha. Ashura: Senju or Uzumaki.**
- It's decided at birth, by the spin. For any other clan the two souls aren't in the list of chances at all. Spinning another clan afterwards loses the soul.
- The quest to the Sage stays open to every clan. Whoever isn't a reincarnation can still be given the cup of one of the brothers, but never becomes him.
- An Ōtsutsuki isn't a descendant of the brothers: they come from Hamura's side. They're family, not a reincarnation.

## The steps, each one a release

| Step | What | Size |
|---|---|---|
| 1 | **Two Cups.** The way to the Sage of Six Paths, for every clan. The soul of Indra or Ashura in the spin, for their descendants. A gift you can use once a year. An Ōtsutsuki gets lines of their own: he's family. | big, text is drafted |
| 2 | **The clan.** The two branches: two childhoods, two trees, two ways to fight, hidden horns, and land of their own in the Warring States. | big |
| 3 | **The moon's road.** Several chapters up to the moon replace the pop-up: the empty castle, puppets that still lay the table, the war between two families. The Tenseigan at the end. Toneri only in the years when he's alive. **The sky's road:** the tree, the partner and the decision. | big |
| 4 | **Year 81: the moon comes closer.** A time-frozen event after the film. Toneri can be stopped, talked down, or come home with you. | medium |
| 5 | **Kaguya.** The last night of the Fourth War doesn't know her yet. She and Black Zetsu get that night, and only if the war happened. | big |
| 6 | **Many worlds.** The door, two or three worlds first, then more. | big |

## What stays out

- **Open:** does Momoshiki appear himself? The game has no Boruto characters so far (the player's rule). The sky branch works without him, too. No Isshiki and no Kāma either way.
- No space ships, no science. "They came from the sky" is something grandparents say.
- No life in the time of Indra and Ashura (decided by the player).
- Madara, Hashirama, Sasuke and Naruto stay the reincarnations. The player's soul is what the Sage spilled when he poured.
- New fight animations are Codex's work.

## Playable acceptance

Be born an Ōtsutsuki, once for each branch. Keep it secret until a friend sees the horns. Drink three jutsu in one fight (sky), or win one with three puppets (moon), and come to the big question. Save, reload, die, and go on as the heir: the secret and who knows it are still there.
