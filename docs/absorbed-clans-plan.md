# When a clan is absorbed: a plan

Status: **proposal, 2 January. Nothing of it is built.** The player: absorbing a beaten clan exists already, "but I don't want it because then you just unlock the skill tree of the clan."

**Today.** `twFall(w,k,'absorb')` in `src/tilewar.js` writes the clan into `S.cdp.fus`, the same list a fusion by marriage uses (`src/clandip.js`). Everything in that list opens its whole skill tree to the player and to every heir.

**Decided by the player (2 January):** absorbing a clan doesn't change *you*: no skill tree, no jutsu, no trait, no blood. It changes *your children*.

## Proposal: you get people, your children get the rest

- **Land and people** join you, as now: tiles, fighters, clan strength.
- **They don't like you yet.** They've just lost a war. There's one number for how they live with you (bitter, quiet, at home), and it changes through what you do: whether their elder gets a seat, whether their crest may hang next to yours, who gets sent to the front.
- **You stay who you are.** You learn nothing from them. What you get is land, people and the responsibility.
- **Your children grow up among them.** That goes for children born after the absorption, and for those still small (under six) at the time. They play with their children and have one of them as a teacher, and the yearly scenes show it.
  - **No blood of theirs:** the child may learn a few of their jutsu, each from a named person (three at most, no S-rank, nothing secret).
  - **The other parent is one of them:** the child has both bloods. Both trees are open, and their eyes or bloodline may wake up, with the usual chances of a mixed child.
- **How you treat them decides what your children get.** At home: teachers and friends. Bitter: nobody teaches your child, and somebody tells them how the clan was taken.
- **Grandchildren** don't know any more that it was two clans. The crest shows both.
- **Bitter people act:** they leave, they hide somebody, they rise up when you're at war. That's a story with choices, not a dice roll in a list.

The same rule is meant for a fusion by marriage, only that it begins friendly. Technically: `playerClans()` reads `S.cdp.fus` for everybody today. It has to ask when the player was born and whose blood they have.

**Older lives** keep every jutsu and every tree they have. The new rule starts with the next clan that's absorbed.

**Acceptance:** take a compound, absorb the clan, find nothing new for yourself, win them over, have one child with a partner from that clan and one without, reload, and go on as each of them.
