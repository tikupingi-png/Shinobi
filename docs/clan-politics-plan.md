# Clan politics: the clans of your village

Asked for by the player on 31 December: "I kind of want more clan politics."

## What is there already
Inside your own clan: four groups with a voice, votes you can count, grudges, a split, the way to become head (`house.js`, `clanlife.js`, `clanhead.js`). For heads only: feud, truce, marriage, vassals, fusion (`clandip.js`).

## What is missing
The other clans only do something when you press a button. They want nothing, they owe nobody anything, and they never do anything to each other.

## The idea: affairs
Every two or three years two clans of your village get into an **affair**: one concrete thing, with names. It runs over one to three years and ends for good. You're drawn in by what you are: a member, a friend, a guard, the head, the Kage, or the clanless one whom both sides trust because nobody else is asking them.

1. **The well.** Two clans, one well, and it's been running dry on one side only.
2. **The betrothed.** Two clans have promised each other a marriage. The two concerned have other plans, and one of them tells you.
3. **The stolen page.** A clan jutsu has been used by somebody of another clan. Stolen, given, or found out alone?
4. **The empty chair.** The village council has one seat for a clan. Three want it, and all three come to see you.
5. **The two gravestones.** A mission from twenty years ago, two versions of who ran away.
6. **The police.** One clan guards the village and one clan feels guarded. (Uchiha, with the years before the massacre in mind.)
7. **The loan.** A proud clan is broke. Nobody's allowed to know. You do.
8. **The child with the wrong eyes.** A child of one clan awakens the gift of another.

## Rules
- Every clan has a **face**: the real head where canon has one (Hiashi, Fugaku, Shikaku, Chōza, Inoichi, Tsume, Shibi ...), otherwise a named one with a drawn face.
- Every clan **wants one thing**, fears one thing and hides one thing. You find it out by asking, not from a table.
- **Favours**, not points: "the Akimichi owe you for the well". A favour can be called in once, by you or by your heir: a vote, a teacher, a hiding place, soldiers.
- Clans stand in two or three **blocs** in the village council. Affairs move clans between them. The blocs decide who gets the seat, who may read what, and whom the village would rather have as Kage.
- No dice for votes: you see who stands where and why.
- You can do nothing. Then it ends without you, and not always badly.
- What was settled stays: a wall through a garden, a marriage, two families who don't greet each other. Heirs inherit it.
- Nobody of a dead clan speaks. After the massacre there is an empty chair and somebody says something about it.

## Order
1. **Done (31 December, live since 1 January):** faces, wishes, secrets, favours, grudges, pacts and the first three affairs (1, 4, 7), a page in the Clan tab (`src/affairs.js`, `src/affairs-scenes.js`, `tools/smoke-affairs.js`). The famous heads are named on the page, but somebody of their own clan with a drawn face comes to talk, so that nobody from the series says things they never would.
2. **Done (1 January):** affairs 2 (`betrothed`, what keeps the peace isn't a wedding), 3 (`page`, an old man who gives a secret away on Thursdays) and 5 (`stones`, there was a third one on the bridge).
3. **Done (1 January):** affairs 6 (`police`, the Uchiha in Konoha only, and a third notebook) and 8 (`basket`, clans with a gift that one can see, table `SHOW`), and the clans in the vote for the Kage: the vote shows where each of them stands and why (`Vote` asks `AFFAIR.lean` and `AFFAIR.allies`). A favour that's called in is their word, clans that stand together follow each other, and a grudge costs you their vote. If a clan is gone in the middle of an affair, the affair is over (`lost`).

That completes this plan.
