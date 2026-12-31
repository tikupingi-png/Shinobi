# The Living Shinobi World

Approved design for three releases. The [implementation checklist](../AI-HANDOFF/CLAUDE-TASK.txt) tracks verification. This document makes no claim that the expansions have shipped.

## What players should experience

A choice made in one story changes who turns up years later, what they want and what an heir can do about it. Preserve familiar history until an actual decision changes it. Build first on alternate history and relationships, then apprenticeships, Akatsuki and clan government, then generations and the four new books.

Use Shisui's cliff as the standard for a personal, playable climax. Count only playable main chapters toward ten. Give a choice a consequence in a later scene, battle or relationship. Avoid routine paperwork, interchangeable dialogue and automatic scaling to player strength. Put routine reports in This Year. Reserve interruptions for decisions, major milestones, personal scenes and urgent warnings.

## Who owns an outcome

- The world ledger owns actor identity, life status and shared outcomes. Respect a recorded rescue over a scheduled death, then respect later actual deaths. Only a recorded resurrection can restore a dead actor. Resolve shared crises once. Books read that outcome and own only their chapter progress and personal choices.
- Use the existing Rain and Pain checks as reference for older Yahiko saves. Resolve the organization's current direction consistently across encounters. A later explicit change of leadership or purpose may change its direction. A calendar date alone cannot. Keep the existing beast system authoritative for ownership and extraction.
- Keep memories tied to the people who experienced or learned about the event. Careers and clan leadership use existing positions and succession systems. A mentor's endorsement cannot create an occupied office. An unavailable person may leave a previously written note but cannot take a new action.
- Reuse the family, training, invention and heir records. Pass on history and consequences while keeping the new player's relationships and learned skills distinct. Loading a save must not replay a crisis, award a duplicate technique or overwrite an earlier choice.

## Playable acceptance cases

1. Rescue Yahiko, save and reload. Reach the Rain and Leaf crises and see the peaceful outcomes. As a host, check that the peaceful organization never hunts you. As a recruit, get a protection or mediation assignment. Repeat without saving him and confirm eligible hostile encounters still work.
2. Break a sibling's promise, see a refusal, repair trust and ask again. Repeat after their death and check that no live request arrives.
3. Learn a signature technique, develop a variation and teach it to an heir. Resolve a disputed clan succession and switch generations. Check who holds office, which version of the technique each person knows and what the family remembers.
4. Reach one crisis from two connected books. Switch objectives, finish once, reload and inspect both journals. Confirm the same survivors, distinct personal endings and no duplicate rewards.

## Akatsuki's direction

src/akatsuki.js owns the answer. `AKA.path()` is `red` (nobody changed it), `peace` (Yahiko was rescued) or `ended` (treaty in the Rain or at the fire, or Nagato gone). Ask it before writing any hunt, recruiter, headline or extraction. The beast system still owns who holds a beast and asks `AKA.taken(year)`. In `peace`, the people the hunt would have killed live on. They do not count as the player's rescues. A recorded death always wins. Yahiko's death after his rescue does not turn Akatsuki.

In `peace` nobody has the beasts, so there is no Ten-Tails and no Great War. Year 79 belongs to the War for the Rain (`src/crisis-rainwar.js`): the masked man comes to Amegakure for Nagato's eyes. The record is `S.wars.ww4 = {out:'prevented', rain:1}`; the results are the ledger flags `rainwar.*`. Later stories should read `rainwar.mask` (`home`, `fell`, `fled`, `none`) before they use Obito, and `rainwar.eyes` before they use Nagato. In a life where Obito came home from Kannabi Bridge, somebody else wears the mask. The five people who die in the Great War (`AKA.GREATWAR`) live on unless a death is recorded. A later story that does so sets `S.arc.f.akaTurn = 'red'`. Membership is `S.arc.f.akatsuki`, leading the road crews is `S.arc.f.akaLead`, and past decisions are `S.arc.f.aka_*`.

Membership is played in `src/cloak.js` (state `S.ck`). `S.ck.h` records once what became of Yugito, Rōshi, Han and Utakata. If the player stops the hunt by year 77 (ledger flag `cloak.early`), the path is `peace` although Yahiko is dead, so ask for him before you use him. A later reform sets `rain.peace`.

Run tools/smoke-akatsuki.js and tools/smoke-cloak.js after touching any of this.

Clan government is played in `src/house.js` (state `S.hs`): four voices, grudges with reasons, promises, friends, one law about the scrolls, and divisions. The head's seat is still the post `clan_head` from `src/clanhead.js`; a head the clan voted for who isn't you is `S.hs.hn`. Run tools/smoke-house.js.

The next generation is `src/lineage.js` (state `S.ln`): each child's wish, decision and work, the forebears `S.ln.an` with what they promised, whom they knew and which offices they held, and the family's marks `S.ln.m` with who made them. Children of the series keep their own stories. The heir gets a parent's promise as a question at the door, never as an open promise in the ledger. Run tools/smoke-lineage.js.

## Survivors

`src/survivors.js` holds what rescued people want afterwards. Add an entry to its list instead of a new module. A first scene asks for a decision and stores it with `set(key, value)` as ledger flag `sv.key`. A later scene requires that flag and reads its value. `past(id)` is true for somebody who is alive past their canon death and available now, so the dead, captive and missing never start a scene. Give a decision an effect in a later crisis through `help(crisis, fn)`. Run `tools/smoke-survivors.js`.

## Offices and headlines

Ask `kageOf(village, year)` who rules, never a fixed name. Terms come from `kageTerms`. A rescued Kage who should stay in office gets a line in `KAGE_REIGN`; one who hands over alive needs none. Yearly headlines pass a last check in `src/survivors.js`: a sentence in which a dead person acts is removed, and "X becomes the Nth Kage" follows `kageOf`. `tools/smoke-outcomes.js` covers both.

## Friends and family

`src/bonds.js` holds six friendships across Konoha, Suna, Kumo, Kiri and Iwa. Each has a plan the friend follows, a promise, a quarrel, a way back and an ending. State belongs to the life (`S.bo`), decisions that change the world are ledger flags (`bo.*`). Whoever is hurt refuses to teach and to fight in a pair, and the character card names the one thing that would mend it. A failed attempt may be repeated.

`src/kin-scenes.js` adds conversations to the family visits of `family-life.js`: parents, siblings, twins and partners each have their own, and the children of Fugaku and Mikoto get one evening each that depends on whose twin they are. A relative who is dead, missing or away starts no conversation.

### Friends across borders

People keeps the inbox above its tabs. Life and squad battles still let you answer or wait. Trusted contacts from other villages can write about a shared crossing. Kagami, Pakura, Darui, Temari, Chōjūrō and Kurotsuchi each have their own letter. Completing a friendly encounter can qualify them even below 60 bond. An active enemy front suspends delivery from that village, and a broken friendship pauses contact. Check availability again before accepting a reply.

S.letters stores the sender's village, correspondence and advice in this life. Growth consumes the next year's field or training plan. A lesson remembers the choice the friend actually made, even when the message leaves the short history. NPCSIM.ties owns the friendship between two NPCs. Both must be available, still friends and able to act on the relevant turn. The crisis records the intervention in its own flags. No new crisis or separate attack is created.

At Year 78 befriend Temari from another village. Try three snaps, then compare the long scrape in a separate life. At Pain's attack, Shikamaru can help the market evacuate or keep the enemy from learning where to look. Advice delivered in Year 79 is too late. Without a letter the friends still act on their own. Kagami and Tobirama can cover the escape in Year 32. In the alternate Year 79, Kurotsuchi and Akatsuchi can protect the dam or move people to safety. Try again with one friend missing, then reload during the crisis and check the meters.

Run tools/smoke-friend-letters.js on the bundle and tools/check-friend-letters.js against a local HTTP server on port 3101 or APP_URL.
