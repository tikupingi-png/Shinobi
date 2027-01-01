# Clans, skill tree, jutsu and bloodlines: the revamp

Decided with the owner in an interview of twelve questions (after v0.5.211).

## The rules
1. **Learning:** strong jutsu come from people and deeds: a teacher, a scroll, a clan elder, a mission, an invention, each with a small scene. Skill points only pay for basics and upgrades.
2. **Tree:** few, strong choices. Each clan has three paths of about five big steps. One or two can be finished in a life, so two Uchiha play differently.
3. **Awakening:** playable moments. Each bloodline has its own trigger scenes from your life. It is not certain that it ever happens.
4. **Price of a bloodline:** the body pays (blindness, illness, exhaustion; can be treated or delayed); you are hunted for it (thieves, villages, Orochimaru, Danzō); the clan has a say (caged bird seal, marriages, secrets).
5. **Inventing:** your own jutsu, over several years: nature, shape, purpose; tests, failures, injuries. It carries your name and can be passed on.
6. **In a fight:** jutsu work against each other. Read the enemy and answer. Each jutsu has a clear use.
7. **No loadout limit:** everything you know is there in a fight, sorted by type, favourites at the top.
8. **The clan:** elders decide who learns what and can say no; each clan has its own trial; secrets can be given to outsiders, married into or stolen, and the clan reacts; as head or inventor you add your own path, which your heirs find in the tree.
9. **Without a clan:** faster and wider learning, more teachers, and one thing can be mastered completely.
10. **Mixed blood:** both bloodlines can awaken and can even be combined into something new.

## The order
1. The system for everybody: learning, tree, fight screen, counters.
2. Then clan by clan, each in its own release: Uchiha, Senju and Uzumaki, Hyūga. The other clans follow; until then they use the new screen with their existing techniques sorted into paths.

## More decisions (after looking at Zenkai RP)

- Every clan fights by its own rules. Nara: the shadow creeps closer every round. Puppet users: the puppet fights for you. Hyūga: you close the chakra points one by one.
- Jutsu grow in levels that change what they do. Nara: one enemy stands still, then several, then you move them. You master one level before the next.
- Stealing goes both ways: you can steal a clan's art, others can hunt you for yours. You have to know the secret, you start at the first level, S-rank can't be stolen, and the clan never forgives.
- S-rank jutsu are few and chosen: about one as a jōnin, three as Kage or legend. Each is a big story.
- Clanless people have arts of their own: Eight Gates, the sword, medicine.
- The clans of the anime come first, our own inventions later, with our own names and stories.
- Eye animations: two eyes open in the dark, then the pattern. The jutsu pictures (`eyefx/`) come from the owner's own art; the first ones, drawn in code, were turned down. New pictures in the same look, never drawn in code. The Mokuton and Tsunami clips were tried and turned down: don't use them.

## Three new Mangekyō (interview, 24 December)

- Fugaku: Beast Command (a tailed beast or a summon stands still or fights for him for a moment, costs a lot of sight) and Foresight: for three rounds he dodges almost everything, and every dodge is followed by a counter-attack. Outside fights: visions with a price. Every few years a piece of the future, a death, a coup, a war; you can try to stop it, it costs sight, and sometimes you cause exactly what you saw. Pattern: the one from the anime.
- Kagami: Mirror World (a mirror image fights beside him for three rounds and copies the enemy's last jutsu) and True Face (ends genjutsu, transformations and lies; in stories it shows who is a spy). Patterns chosen by the owner: Kagami A (three hand mirrors), Tajima B (drum of war).
- Tajima: Blood Debt (gives every wound of this fight back in one blow: weak at the start, terrible at the end). Father's Shield: he takes a deadly hit meant for his child or companion, at the cost of sight, and it feeds Blood Debt.
- They are in the draw like the others. Their children and relatives, and people with their transplanted eyes, have a much higher chance for exactly this one.

## Villages, summits, wars

Wanted: conflicts between villages that feel real, Kage summits, better wars. Still to be worked out with the owner of the game.

**Done in 0.5.224:** paths with levels for Nara, Uchiha and people without a clan (`src/paths.js`, `src/paths-data.js`, format in `docs/engine.md`). The other clans keep their tree until their own update.

**Done in 0.5.225:** inventing your own jutsu over several years (`src/invent.js`, `src/invent-scenes.js`). Still open: clan powers as material, with the clan updates.

## S-rank jutsu (built 24 December, live since 1 January)

`src/legend.js` (rules and screen), `src/legend-scenes.js` (sixteen stories, 113 scenes), the kind `legend` in `docs/engine.md`, test `tools/smoke-srank2.js`. State: `S.few`.

- **Places:** one as a jōnin, a second from age 26 with reputation 300, three as Kage or from age 34 with reputation 700. Eyes, tailed beasts, named swords and modes don't need one.
- **With a story:** why, somebody who can do it, the price, the test, afterwards. One chapter a year; the test can fail. **All others:** two lessons in two different years, level 45.
- **In a fight:** 50% stronger and ready a round sooner. Strong enemies grow with it (`HF.legend`): with three of them a boss fight takes about as long as before (12 rounds then, 13 now).
- **Old lives** keep everything they know. Whoever has more than three gets a smaller bonus for each, and can't choose a new one.
- **No side doors:** gifts, scrolls, the Sharingan and the notes of the dead (`src/legacy-notes.js`) respect the places. The S-rank art of an apprenticeship fills one.

## Training: the new system (interview, 24 December)

**Done, 31 December:** `src/training.js`, `src/training-scenes.js`, the kind `training` in `docs/engine.md`. Levels need `l*(l+1)*.45` points; the last one comes after about forty years. S-rank enemies and bosses grow with the three best trainings (`HF.train` in `src/hardfoe.js`), so they stay about as hard as before.

Why: three trainings a year pay for stats, mastery, practice, teaching and children, and the new tree asked for level 2 before every next step.

- **Unlocking:** a step only wants the one before it. Levels make a jutsu stronger, they never lock anything. Done for the three paths in 0.5.227; the same has to happen in the old trees of the other clans and with the mastery stars (M2, M3, M5).
- **A plan for the year** instead of three points: you pick what you're working on (a path, a jutsu, your body, chakra, a nature). It grows by itself all year. One focus as a child, two as genin, three from jōnin on. A few extra sessions stay for special things (teaching, your children).
- **What makes it faster:** training trips, real fights (hard fights and bosses most of all), and talent.
- **Trips:** short ones (a few months) often; one or two long journeys (1 to 3 years with a master) in a life, with scenes on the road and big gains, while life at home goes on without you.
- **Talent:** chosen at the start, like the clan. One or two things you learn faster.
- **Feel:** mostly one tap with a clear result, now and then a small scene or a breakthrough.
- **Balance:** faster all the way, a whole life long; strong enemies get a bit harder with it.

## What the dead leave behind: notes (interview, 24 December)

Why: when somebody died, everything they could have taught was lost, even for their own children (Minato and the Flying Thunder God, Kushina and the chains).

- **Who finds them:** the family (children, siblings, their heirs), close friends and pupils, trusted ninja of the village (jōnin and up, the locked archive, with the Hokage's permission), and thieves: notes can be stolen, sold and fought over, yours too.
- **How:** a moment of its own when you're ready (a box from Kakashi, a seal only your blood opens). After that the notes stay in your tree.
- **Bloodlines:** the notes help to awaken the power, if you've got the blood, and teach the strong jutsu afterwards.
- **Learning from them:** slower than from a living teacher, but possible: a few tries over one to three years. People who knew the dead can help with a page.

## Clan fights

**Built:** Nara, Uchiha, Akimichi, and since 1 January the Hyūga (chakra points, sixty-four palms) and the puppet users (`src/clanfight.js`, test `tools/smoke-clanfight.js`). Puppets have got one rule under two ids: `chikamatsu`, and `sabaku` for a player of the Kazekage's family who has learnt them. Chiyo, Sasori and Kankurō have them as enemies. The other clans are still open.

- **What the player sees:** one strip right under the two fighters, at most one for you and one for the enemy. A name, a row of dots, one sentence, the buttons. The first time there are two sentences of explanation instead (`S.cf.s` remembers it).
- **When it's on:** only in a fight you play yourself. It needs the enemy's plan (`c.plan`, `src/intent.js`), and it's off in auto-resolve, in lessons, when you're outmatched, and in headless runs unless a test sets `SL_CLANFIGHT`.
- **Who has it:** your own clan first, then the rest of your blood. An enemy has it when they're known, or tier A or S, and belong to the clan. Ordinary enemies don't.
- **Rules for a rule:** never "immune", strong ones only get away sooner. The enemy's version is shown at least a round before it bites and there's a way to fight back. Fight-ending jutsu (`FIGHT_END`) are never read, copied or turned round.
- **Balance:** the test plays 240 fights for each clan against an enemy of the same level, blows evened out, with the same health or a fifth more. There, using the rule has to be worth 5 to 20 points of 100 against ignoring it, and never more than 90 wins. Against tougher ones Nara gets more out of it (about 22 to 26 points when the enemy has one and a half times to twice the health). Ordinary enemies, not evened out, are beaten over 90 times of 100 in many fights, and were before the rules.

**The next clan is one entry.** `CLANFIGHT.rule('hyuga', {…})` at the end of the file, with the clan's id without `clan_`:

| Field | What it does |
|---|---|
| `ready(c,side)` | may it start? `side` is `'p'` (you) or `'e'` (the enemy) |
| `start(c,side)` | the state: plain data only, a fight can be saved |
| `intro {p,e}` | the two sentences for the first time; `{n}` is the enemy's name |
| `view(c,st)` | the strip: `t` title, `bar` (`K.dots`), `say`, `hot`, `b` buttons `{k,t,s,off,free}` |
| `use(c,st,k)` | a button, as the action of the round. `K.lose(c)` takes the enemy's turn |
| `free(c,st,k)` | a button that doesn't take a round |
| `meet(c,st,f,o,act,m)` | somebody acts; return `true` when you've dealt with it |
| `after(c,st,r)` | after the round: `r.me`, `r.foe` (move and use), `r.p`, `r.e` (damage taken) |
| `turn`, `plan`, `text`, `foiled`, `slip`, `mark`, `bound`, `end` | change an action, the enemy's plan and its words, the chance to slip away, warn on a jutsu, block the other buttons, collect the price |

Both sides use the same entry: look at `st.side`. A line that can come up every round needs at least four variants (`K.pick`). Then add the clan to `KNOW` and `EVEN` in the test.
