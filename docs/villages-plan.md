# Villages, summits, wars: the plan

Decided with the owner of the game on 24 December. The ladder came before the new jutsu system, because clan secrets and stealing need villages that react.

## Decisions

- A conflict between two villages grows step by step: incident, accusation, closed border, ultimatum, war. At every step you or others can stop it or make it worse. Villages remember for decades.
- A Kage summit has several rounds at the table (demand, offer, threaten, give in), a night before with secret talks, blackmail and bought votes, and it can go wrong. You can be there as Kage, guard, envoy or spy.
- Wars: fronts that move and places that change hands, you command from a higher rank on, the war is felt at home, and it has a real ending with peace talks that lead to the next conflict.
- After this: the jutsu system (`jutsu-clan-plan.md`).

- Negotiations are story points: scenes with people who want something, remember what you said, and can be hurt, bluffed or won over. Never a menu with percentages. What is agreed there has consequences for years.

## Order (24 December)

1. The jutsu system (`jutsu-clan-plan.md`), with the three new Mangekyō. 2. The Kage summit with real negotiations. 3. All character quests that are still missing. 4. The other jinchūriki, one by one. 5. The better wars, war at home, peace.

Changed by the owner on 24 December: the family lives move up, one between each big update, starting with the Senju sibling (`family-lives-plan.md`). No Sakura story until they ask.

## The small step after the ladder (from a review, 24 December): DONE in 0.5.223

- "How we got here" on the villages page: incident, proof (what, where it came from, what it shows), steps, who stepped in, how it ended.
- Preventing a war pays: something different at each step (a name, a favour a Kage owes you), not only fewer points of heat.
- After a quarrel ends, a quiet time between the same two villages before the next one can begin.
- One tap from the bar to the scene that's waiting.

## Releases

1. **The ladder.** LIVE since 0.5.218 (`src/quarrel.js`). Replaces "relations below -55, then a warning, then war". One quarrel per pair of villages, with a cause that has a name, a place and a year. What you can do depends on your rank.
2. **The summit.** LIVE since 0.5.226 (`src/summit.js`, `summit-kage.js`, `summit-scenes.js`, `docs/engine.md` section 8). Called because of a real quarrel. The five Kage have aims of their own. The summit of the year 79 stays what it is in the story, but gets the same table. Still open: a second story for envoy, guard and spy, and peace talks at this table (release 4).
3. **The war.** Places instead of one bar, supplies, orders, losses with names.
4. **War at home and the peace.** The war at home is LIVE (`src/warhome.js`, 1 January): nine evenings in one street. The peace talks are LIVE too (`src/parley.js`, 1 January): three days in a ferry house instead of a menu. Hunger, refugees, traitors, funerals; peace talks at the summit table; debts and grudges that become the next cause.

## Rules

- The great wars of the calendar stay where they are. While one is going on, ladders stand still.
- Every step happens to people: a dead courier has a name and somebody who misses them.
- A life in which nobody clicks must come out about as warlike as before. Measure it.
