# Character quests and frozen time

## Decisions for all future updates

Use Shisui's “A Jar of Noes” and the night at the cliff as the reference for personal stakes, remembered choices and a playable climax. Preserve the existing handcrafted books. Work in groups of five connected characters and review each individually. The goal for every journal character is ten playable main chapters. Epilogues, optional training and aftermath cards are extra. Keep a standalone aftermath hidden until unlocked.

Write each scene around a specific person and relationship. Give the player frequent opportunities to act, fight, investigate or rescue. Cut routine paperwork, fee collection and repeated choice templates. A meaningful choice changes what someone does later, what the player can attempt, or who survives. Track that consequence across books and years. Show why a path is closed when a character is gone.

Most stories culminate in a frozen-time event. Pause the calendar, offer tactical alternatives, allow withdrawal, and carry wounds, resources and earlier choices into subsequent encounters. Major battlefield events should have two to four connected fights on a combat route. Use actual combat, character portraits, expressive dialogue and distinct atmospheric locations. Abilities, clan, rank, strength and relationships should open credible alternatives. Respect permanent failure. No compulsory victory or resurrection to restore the usual timeline.

Follow established history until the player's actions change it. Use the existing world ledger for actor state, quest memories for personal decisions, and crisis history for the shared resolution. Consult them before scheduling scenes, selecting leaders or announcing news. Record each shared result once. Save and resume without repeating outcomes or rewards.

## Who may walk into a story

Decided by the player on 2 January ("I'm 8 and randomly involved with Orochimaru's defection"). One table answers it: `src/doors.js`.

- **Books:** every chapter has a minimum age, and a headband (`g`) or chūnin rank (`c`) where the story leaves the village or sheds blood. They're played in the village they're set in. `ABROAD` lists the exceptions; the player has to know the person first. Family of that person may come three years earlier where no headband is needed.
- **Events:** `EVENTS` has an age for anybody, for a friend and for the home of the person (family, clan, pupil, reader of the book). Whoever is too young hears about it the next morning. `crisis-ways.js` still decides who has a reason to be there. Attacks on the whole village are open to everybody (`OPEN`).
- **What comes after** (`AFT-`): for whoever was there. `NEAR` lists those that also suit somebody close to the person. An heir wasn't there.
- **Teachers and classmates** (`early.js`): only people who live in the village in that year.
- A chapter that's already begun may always be finished.

A new book, event or follow-up needs its row in this table. `tools/check-quest-doors.cjs` fails without it.

Playable: born in Konoha in Year 55, play to Year 63. Orochimaru's escape is only news, and the book of A says that it takes place in Kumo.

## First group — The Rain and the Leaf

Jiraiya can be rescued and his intelligence can reach home independently. His pupil can take a separate Mount Myōboku route using the existing contract and Sage progress. Nagato may abandon the invasion or die before it. Konan's trust opens negotiations. Naruto responds to loss or survival. Keep Tsunade's existing book and let her command the defense if available. A prevented assault changes all connected stories, including news and casualties.

## Release review

Play all ten chapters on a compatible timeline. Follow a costly alternate choice to its later effect. Test death, rescue, retreat, prevention, an existing save and a reload mid-event. Verify mobile navigation, artwork, choice visibility, and unique rewards. Check the actual built page for duplicate character cards or inaccessible chapters. Report which paths remain untested.

See [Legendary families and frozen time](legendary-families.md) for age selection, shared crisis outcomes and family-specific decisions.

## The snowed-in inn and Mangekyō

Chapter four uses the same ancestry test for Shisui's reaction and the reward. A player aged six or older with Uchiha clan membership or at least 20% Uchiha blood can break dormancy here even without a Sharingan destiny. A first eye opens with one tomoe, one advances to two, and stronger eyes stay intact. Otherwise use an eligible inherited release from destiny or the Hyūga Byakugan. Reflexes are the fallback. Preserve completed AWK-01 outcomes. Try a seven-year-old with 25% Uchiha ancestry, strike from the beam, then reload at the snow scene.

Separate from the inn, the yearly three-tomoe loss check is 55%, or 80% for a marked story shock. The battlefield comrade check is 70%. These rolls never guarantee an awakening.
