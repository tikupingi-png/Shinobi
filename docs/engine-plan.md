# One engine for everything

The owner's wish: "There needs to be a massive engine that can do all this stuff and even add onto that."

New content must be data: a new family, beast, clan, bloodline, jutsu, trial, story or world change is added by registering it, without touching the engine.

## Parts (window.ENGINE)
- **Registry:** `ENGINE.define(kind, id, data)`; kinds: story, family, beast, clan, path, technique, bloodline, awakening, price, trial, worldchange. New kinds can be registered with their own schema.
- **Schema check:** every definition is checked when it is registered (unknown people, techniques, conditions, effects, dead ends, years that can't be). The report names the file entry and the mistake. Tests fail on it; in the game a broken entry is left out instead of breaking the life.
- **Conditions:** one language for all content (age, year, village, clan, blood, rank, stats, bond, people alive/here/related, memories, world state), taken from the episode scripts and extensible with `ENGINE.condition(name, fn)`.
- **Effects:** one language as well (bonds, memories, injuries, techniques, bloodlines, money, rank, deaths, offices, log), extensible with `ENGINE.effect(name, fn)`. Everything about people goes through WLEDGER.
- **Moments:** one planner per year decides which scene comes when from all sources (stories, family, clan, awakenings, trials, hunters), with priority, quiet times and no two big things at once. The "This year" board reads it.
- **World changes:** lasting facts ("Nawaki lives") with consequences years later; later content can ask for them and replace known events.
- **Memory:** what people remember is kept with them and with the family line, and passes on to heirs.
- **Inspector:** a hidden page (?debug=1) that lists all content, why something is not available now, and errors that were swallowed.

## How it is built
Grown out of what works (episode.js scripts, world ledger, crisis engine, board), not a rewrite. Existing systems are connected through adapters, so stories, Kurama, the Minato family and quiet years go on working while they are moved over.

The jutsu and clan revamp is the first thing built completely on it, then the Senju family.

## The bar: comparable with the best engines of this kind

Measured against what the best story and life simulation systems do well, not against 3D engines:

1. **Crusader Kings (events in script):** scopes (me, father, rival, "the person who saved me") usable in every condition, effect and text; scripted triggers and effects that content can define and reuse; weights that change with the situation; delayed follow-ups; relations with reasons ("+20 saved my son, -35 broke a promise") that fade or stay.
2. **RimWorld (storyteller):** a director that watches tension and recovery over the years, never piles up disasters, gives weak lives a chance and strong ones a challenge, and has a character that can be set (calm, classic, merciless).
3. **Dwarf Fortress (history):** a queryable history of who did what to whom, when, why and who knows about it. Rumours travel. Texts can refer to it.
4. **Wildermyth (roles):** scenes ask for roles ("somebody who loves you and is jealous"), the engine casts the best fitting real person, and says no if nobody fits.
5. **Ink (writing):** a script format that is pleasant to write: variants, conditions in the line, reusable parts, sequences that don't repeat, text that remembers earlier choices; exact error messages with line numbers.
6. **Storylets (Fallen London):** content in small independent pieces that find each other through qualities, so 1000 pieces are as easy as 10.
7. **Tools:** checker, automatic player that plays all content thousands of times and reports unreachable scenes, dead ends, imbalance and repetition; "why did this happen / why not" for every scene; a time line; content preview for any life.
8. **Robust and fast:** reproducible (same seed, same life), saves that survive content being added or removed, a broken entry never breaks a life, 5000 entries planned in under 5 ms a year on a phone, everything in the browser without libraries.
