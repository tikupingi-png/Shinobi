# When a clan is absorbed: a plan

Status: **proposal, 2 January. Nothing of it is built.** The player: absorbing a beaten clan exists already, "but I don't want it because then you just unlock the skill tree of the clan."

**Today.** `twFall(w,k,'absorb')` in `src/tilewar.js` writes the clan into `S.cdp.fus`, the same list a fusion by marriage uses (`src/clandip.js`). Everything in that list opens its whole skill tree to the player and to every heir.

**Decided by the player:** absorbing doesn't unlock the skill tree.

## Proposal: you get people, not a tree

- **Land and people** join you, as now: tiles, fighters, clan strength.
- **They don't like you yet.** They've just lost a war. There's one number for how they live with you (bitter, quiet, at home), and it changes through what you do: whether their elder gets a seat, whether their crest may hang next to yours, who gets sent to the front.
- **Jutsu only from a person.** Once they're at home, one of them may teach you one jutsu, and another one a few years later. At most three in a life, never the S-rank ones and never the secret ones.
- **Blood stays blood.** Their eyes and bloodlines never come to you. A child of a marriage with one of them can have them.
- **Bitter people act:** they leave, they hide somebody, they rise up when you're at war. That's a story with choices, not a dice roll in a list.
- **The next generation** grows up as one clan. An heir finds them at home, or finds the bill.

The same rule is meant for a fusion by marriage, only that it begins friendly.

**Older lives** keep every jutsu and every tree they have. The new rule starts with the next clan that's absorbed.

**Acceptance:** take a compound, absorb the clan, find no new tree, win them over, learn one jutsu from a named person, reload, and go on as the heir.
