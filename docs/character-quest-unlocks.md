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

## Authored quest flows

All ten current lead characters have age-gated quests. The eight packs previously using the common layout now open their authored scenes. Itachi retains his authored arc, and Shisui retains his existing hand-written arc with a corrected awakening branch.

| Lead | Example of a quest with an alternate objective or lasting outcome |
| --- | --- |
| Minato | Kannabi Dispatch adapts to ten roles and world states. Qualified shinobi can ask Minato to teach Flying Raijin at the marking board. |
| Kakashi | The Blind Side has a spar, a noncombat observation option, and separate win and loss follow-ups. The Bridge File checks the player's Kannabi involvement. |
| Obito | Support players obtain orders before joining. At Kannabi Bridge, a real battle win opens a rescue choice that updates Obito's survival. |
| Tobirama | The treaty observer decision can supply both reports after the attack. The final escort fight can open an alternate survival outcome. |
| Fugaku | The police arcs require Uchiha membership. A diplomatic route can produce a signed stand-down with enough bond and village standing. |
| Kitsuchi | The column's verified roster changes who you can assign at the last banner. Twilight Crossing reacts to the result of the fight. |
| Hanzō | Decisions about the civilian relief road and evacuees affect which records reach the Rain command. The clash with the three Leaf fighters is told from the Rain side. |
| Killer B | The rhythm spar has its own win and loss scenes. The Cloud handoff signal can be used again when the Yellow Flash appears. |
| Shisui | The Cedar Glade awakening checks the player's own eligible ancestry and bloodline, with a matching counter route or a non-bloodline fallback. |

The journal lists the lead's current age and the chapter's allowed range. Age windows use the game's timeline. A chapter already in progress on the old layout can still finish using its stored scene IDs, subject to the live actor, territory and time rules.

Canon references for Kannabi Bridge and the Cloud encounter are the [official Obito column](https://naruto-official.com/en/news/01_1706) and [official Minato column](https://naruto-official.com/en/news/01_1517). Player decisions and divergent outcomes are authored for Shindai.

Canon references for Itachi's relationship with Shisui and the Uchiha crisis are the [official Itachi column](https://naruto-official.com/en/news/01_1814) and the [official Shisui column](https://naruto-official.com/en/news/01_1625). The player choices and what-if outcomes are original to Shindai.

Run `node tools/check-actor-arcs.cjs` from the repository root to verify unlocks, progression, and selected consequence paths in the bundled game.
