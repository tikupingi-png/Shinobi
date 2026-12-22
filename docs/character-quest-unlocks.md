# Character quest unlocks

The Characters tab shows eligible-era stories for shinobi the player has met and gives a reason for locked entries. The Available tab lists chapters that can start now. Meeting a character in the Academy, on a team, or elsewhere in the game still counts independently of quest progression.

| Arc | Entry milestone | First chapter year |
| --- | --- | --- |
| Obito | Minato 5, **Team Minato** | 57 |
| Kakashi | Obito 7, **Kannabi Bridge**, or Minato 6, **The Kannabi Dispatch** | 59 |
| Itachi | Shisui 5, **Whispers at the Seventh Tatami**, or Fugaku 4, **Eyes on the Windows** | 65 |

Both options in an either-or requirement qualify. Rank, village, date, and character availability still apply. The Kakashi alternate route is available to players who learn about Kannabi through Minato. Obito still requires a team assignment or authorization to support the operation. Chapters already underway can continue from their original start date if other live conditions allow.

## Itachi's arc

1. **The Unanswered Roll** — Recognize an Academy classmate or handle a training-yard dispute.
2. **A Quiet Measure** — Spar with Itachi and review the outcome.
3. **A Friend's Introduction** — Share what you know or follow up on the police report.
4. **Orders Under Seal** — Verify who authorized the assignment.
5. **Who Watched the Gate** — Reconcile witness accounts.
6. **Fugaku's Terms** — Test the terms of a council proposal.
7. **One Cup by the River** — Respond to Shisui's death, his entrusted eye, or his survival in hiding if your save recorded it.
8. **The Report** — Review the evidence before it goes to the Hokage.
9. **Before the Order** — Try to secure a stand-down with bond 55 and village standing 65, or mediate a dispute over an accord already in place.
10. **What the Record Keeps** — Choose who gets access to the record or who tracks the commitments after an accord.

The selected version is saved when the player makes the chapter's main decision. Its ending remains consistent if the game reloads or political conditions change before the reward screen.

Run `node tools/check-actor-arcs.cjs` from the repository root to verify the unlock alternatives, chapter progression, and selected consequence paths in the bundled game.
