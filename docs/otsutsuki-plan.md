# The Ōtsutsuki: a plan for the rework

Status: **proposal, 2 January. Nothing of it is built.** The player: "We need to rework the otsutsuki", "Plan it first".
A draft of the Sage's quest (step 1) exists in `src/twocups-scenes.js`. It isn't in the bundle, so it isn't in the game.

## What's wrong today

- They're an ordinary village family with small horns. Nothing in a life feels different from a Hyūga life.
- Most jutsu are made up and weak on character (Celestial Poise, Star Steps, Quiet Pride). Two exist twice (Preta absorption), and one is a "Missile Barrage".
- The jutsu that are really theirs (All-Killing Ash Bones, Eighty Gods Vacuum Attack, Yomotsu Hirasaka) are plain damage numbers.
- The Tenseigan is one pop-up and one fight. The guardian is called Toneri in every year, even in the Warring States, long before he's born.
- Their history in the game is wrong ("fled the Ōtsutsuki Will"). Kaguya and Black Zetsu are never told at all.

## The idea

**They're the people of the moon.** Hagoromo stayed on earth and gave chakra away. His brother Hamura went up with the rest of the clan to guard the husk of the Ten-Tails. In the film the main family and the branch family wiped each other out, and Toneri is the last one. A few came down before that. You're born into that family.

- **Life:** they live in a village under another name. The horns are hidden under a headband, a hat, a haircut. Who knows about you is a real question: a teacher, a friend, the Kage, the Hyūga (who are relatives). Being found out changes how people treat you.
- **Rare:** stays at 1 in 100 in the spin.
- **Two roads for the eyes:** Hamura's (Byakugan, then Tenseigan) or Hagoromo's (Rinnegan, through the Sage). One life walks one of them. Both are stories, no dice.

## How they fight: "Thirst"

A clan rule of their own, like the ones other clans have in `src/clanfight.js`.

- When the enemy announces a ninjutsu, you can drink it: it does half, and you get a drop. Fists and blades go straight through.
- Three drops are a full cup. Let it out as a Truth-Seeking Orb (attack or shield), or heal.
- A fourth drop is too much: you hurt yourself and lose the cup. So you have to choose when to stop.
- Strong Ōtsutsuki enemies do the same to you, and you can see it one round before.

## The tree: three branches instead of a heap

1. **Ash and bone (Kaguya):** All-Killing Ash Bones, Eighty Gods Vacuum Attack, hair needles, Yomotsu Hirasaka (step out of a fight, once). Strong, and every use brings you a little closer to her.
2. **Moon (Hamura):** Byakugan, the green orb, the moon puppets, Tenseigan.
3. **Six Paths (Hagoromo):** only with the Rinnegan. Each path once.

Invented fillers go, and so does the Missile Barrage. Nobody loses anything learnt: older lives keep what they have.

## Who can be a reincarnation (decided by the player, 2 January)

- Only somebody from a descendant clan. **Indra: Uchiha. Ashura: Senju or Uzumaki.**
- It's decided at birth, by the spin. For any other clan the two souls aren't in the list of chances at all. Spinning another clan afterwards loses the soul.
- The quest to the Sage stays open to every clan. Whoever isn't a reincarnation can still be given the cup of one of the brothers, but never becomes him.
- An Ōtsutsuki isn't a descendant of the brothers: they come from Hamura's side. They're family, not a reincarnation.

## The steps, each one a release

| Step | What | Size |
|---|---|---|
| 1 | **Two Cups.** The way to the Sage of Six Paths, for every clan. The soul of Indra or Ashura in the spin, for their descendants. A gift you can use once a year. An Ōtsutsuki gets lines of their own: he's family. | big, text is drafted |
| 2 | **The clan.** Childhood in hiding, the new history, "Thirst", the three branches, the headband that slips. | big |
| 3 | **Hamura's road.** Several chapters up to the moon replace the pop-up: the empty castle, puppets that still lay the table, the war between two families. The Tenseigan at the end. Toneri only in the years when he's alive. | medium |
| 4 | **Year 81: the moon comes closer.** A time-frozen event after the film. Toneri can be stopped, talked down, or come home with you. | medium |
| 5 | **Kaguya.** The last night of the Fourth War doesn't know her yet. She and Black Zetsu get that night, and only if the war happened. | big |

## What stays out

- Nothing and nobody from Boruto (Momoshiki, Isshiki, Kāma).
- No space ships, no science. "They came from the sky" is something grandparents say.
- No life in the time of Indra and Ashura (decided by the player).
- Madara, Hashirama, Sasuke and Naruto stay the reincarnations. The player's soul is what the Sage spilled when he poured.
- New fight animations are Codex's work.

## Playable acceptance

Be born an Ōtsutsuki, keep it secret until a friend sees the horns, drink three jutsu in one fight, and reach either the moon or the Sage. Save, reload, die, and go on as the heir: the secret and who knows it are still there.
