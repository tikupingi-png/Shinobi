# Character quest unlocks

The Characters tab lists all ten character questlines across eras, including shinobi you have yet to meet. Tap a locked character to see the meeting, era, date, rank, village and prerequisite chapter requirements. Fugaku's police and clan quests require Uchiha membership. A non-Uchiha player can still unlock Itachi through Shisui. The Available tab lists only chapters your current character can start. Meeting a character in the Academy, on a team, or elsewhere in the game still counts independently of quest progression.

| Arc | Entry milestone | First chapter year |
| --- | --- | --- |
| Obito | Minato 5, **Team Minato** | 57 |
| Kakashi | Obito 7, **Kannabi Bridge**, or Minato 6, **The Kannabi Dispatch** | 59 |
| Itachi | Shisui 5, **Whispers at the Seventh Tatami**, or Fugaku 4, **Eyes on the Windows** | 65 |

Both options in an either-or requirement qualify. Rank, village, date, and character availability still apply. The Kakashi alternate route is available to players who learn about Kannabi through Minato. Obito still requires a team assignment or authorization to support the operation. Chapters already underway can continue from their original start date if other live conditions allow.

## Itachi's authored quests

Each quest has its own scene sequence. Going straight to the instructor, staying behind to help a classmate, sparring, checking sealed orders, and negotiating an accord lead to different choices and outcomes. A completed chapter remains complete after reload.

| Quest | Itachi's age in Shindai | What changes the quest |
| --- | --- | --- |
| The Unanswered Roll | 8–10 | An Academy acquaintance recognizes the player and gets different opening choices. |
| A Quiet Measure | 8–11 | Sparring opens a win or loss response. Watching from the sideline leads to a different drill. |
| A Friend's Introduction | 9–12 | Completing Fugaku's police briefing brings a patrol log to review. Shisui's route starts by the river. |
| Orders Under Seal | 9–13 | Verification at the Hokage's office and holding the courtyard have different follow-ups. |
| Who Watched the Gate | 10–13 | Protect a witness or reconstruct the patrol overlap. |
| Fugaku's Terms | 10–14 | Recruit an observer or propose a review date. |
| One Cup by the River | 11–14 | Shisui's survival, death, and entrusted eye each change the objective. |
| The Report | 11–14 | Redact an unsupported name or trace it back to the source file. |
| Before the Order | 12–15 | Bond 55 and village standing 65 unlock a joint stand-down attempt. An existing accord changes the quest to reviewing the patrols. |
| What the Record Keeps | 12–15 | A surviving accord opens a joint review. Otherwise, decide who can access the testimony. |

Ages use Shindai's timeline and are checked alongside the player's age, rank, village and prior quests. The quest engine supports age conditions for character-specific choices.

The other character packs continue to use their existing scenes. Itachi's authored layout applies when a chapter starts. A saved chapter already using the previous scene IDs can finish its existing route.

Canon references for Itachi's relationship with Shisui and the Uchiha crisis are the [official Itachi column](https://naruto-official.com/en/news/01_1814) and the [official Shisui column](https://naruto-official.com/en/news/01_1625). The player choices and what-if outcomes are original to Shindai.

Run `node tools/check-actor-arcs.cjs` from the repository root to verify unlocks, progression, and selected consequence paths in the bundled game.
