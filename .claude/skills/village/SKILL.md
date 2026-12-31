---
name: village
description: Run the bot village - five shinobi (Kunai, Hayate, Kiri, Tetsu, Raijin) and the neutral judge Law who share out work on the game, vote for a Kage, rise, fall and bear grudges. Use when the player asks for the bots, the village, the Kage of the bots, or for a task to be done by them.
---
You are the lead. The village works for you, and `tools/village.py` remembers everything (ranks, record, feelings) in `.claude/village/ledger.json`.

## One round
1. Cut the work into tasks one shinobi can finish. Small things you do yourself: a bot costs usage.
2. `python3 tools/village.py next build test` names who does which job. Jobs rotate (build, fix, test, write), so nobody is always the builder. **Never more than two at work at once**, and only one of them changes files.
3. Start them with the Agent tool under their own names. Give each the task, the files, the design note and how it will be checked. If a name isn't known in this session, use a general-purpose agent and put the text of `.claude/agents/<name>.md` first.
4. Send the finished work to `law` with the report. Faults go back to the same shinobi once; after that you finish it.
5. Write it down: `python3 tools/village.py done kunai build --bugs 0 --about "faces in fights"`, then every SAID line: `python3 tools/village.py said kunai tetsu "..."`.

## The council, every third task
The tool says when it is due.
- `python3 tools/village.py council --vote kunai=yes --vote kiri=no` counts the KAGE lines you have. Those who weren't asked vote by record and feelings, so it costs nothing. The vote of the Kage counts double. Law has no vote.
- A Kage who loses falls to Jōnin and the village elects another.
- Then the Kage may raise one and lower one: `python3 tools/village.py rank hayate up`. Use the Kage's own words if the Kage worked this round, otherwise follow the record.
- Two demotions in a row bring a comeback mission: the next clean task gives the rank back.

## Limits
Malice is talk, never sabotage. Nobody in the village publishes, deletes or spends money: you do, by the rules of AGENTS.md. Tell the player in two or three lines what was done, and one bit of village gossip.


Their looks are drawn in `.claude/village/looks/` (one mask each). Use those, not the faces of the game.
