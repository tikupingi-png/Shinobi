# Shindai — development roadmap

Status: product decisions recorded from the 62-question planning interview; not a claim that the features have shipped. The final round's single C was interpreted as applying to all seven questions, consistent with the earlier answers. Extraneous characters after completed rounds were ignored.

## Progress

| Stage | State | Notes |
| --- | --- | --- |
| 1 World Engine | Partly done (v0.5.186) | World flags, character status (dead, captive, missing, injured), relationship facets and promises live in `src/world-ledger.js`. Since v0.5.191 it also holds the feelings of people without a canon id, and ANBU, squads and teams write to it. Older systems do not all write to it yet. |
| 2 Quest Engine 2.0 | Partly done (v0.5.186) | Consequence quests (`registerConsequences`) open and close with world flags. Existing questlines are not converted. |
| 3 Historical Event Engine | Done for one event (v0.5.186) | `src/crisis.js`. Events are data plus rules; it has only been proven with the Nine-Tails. |
| 4 Nine-Tails Event | Done (v0.5.186) | `src/crisis-kyuubi.js`. Lives outside Konoha and children under 6 keep the short canon version. |
| 5 Jutsu & Bloodlines | In progress | |
| 6 NPC Simulation | Done (v0.5.191) | `src/npcsim.js`. Careers, posts, ties and yearly lives of named people; ANBU, squads, Genin and war teams, votes and successions use them. The Warring States era keeps its own clan system. |
| 7 Academy, Family & Clans | In progress | |
| 8 to 12 | Not started | |

## Release order

Approved revised sequence:

1. **World Engine:** persistent memory, actor statuses, shared relationships, family identity and historical conditions. Establish authoritative state and regression tests.
2. **Quest Engine 2.0:** dynamic eligibility, branching, timing, cross-character prerequisites and lasting consequences.
3. **Historical Event Engine:** frozen annual time, internal crisis clock, concurrent NPC activities, exclusive routes and alternative outcomes.
4. **Nine-Tails Event:** first complete playable milestone exercising the three engines together. Test divergent outcomes, reloads and NPC availability before scaling content.
5. **Jutsu & Bloodlines:** inheritance, awakenings, upgrades, passives, combat balance and summoning/Sage Mode.
6. **NPC Simulation:** independent training, promotions, relationships, alliances and political careers.
7. **Academy, Family & Clans:** persistent classmates, correct graduation/team placement, family interactions, clan politics and benefits.
8. **Travel & Exploration:** accessible map destinations, historical locations, discoveries and hidden quests.
9. **Character Quest Expansion:** grow from 10 leads / 100 chapters toward 50 leads / at least 500 authored chapters, introducing and testing each connected arc rather than generating filler.
10. **Warfare & Diplomacy:** autonomous armies, village founding, territorial conquest and negotiations.
11. **Historical Event Expansion:** additional historical and alternate-history crises across all seven timelines.
12. **Release Polish:** balancing, optimization, bug fixes and comprehensive playtesting.

Throughout all updates: improve the interface of the affected systems, integrate world chronicle entries, run regression tests, release separately to GitHub and report progress regularly. Preserve the existing map design and avoid unrelated redesigns. No delivery dates are promised.

## Historical Crisis Mode (1–13)

- Freeze the annual clock and regular gameplay while a major fictional historical crisis is active. Use an internal action clock and phases; NPCs progress even when the player is elsewhere.
- Routes depend on age, rank, strength, location, clan, team, prior quests and relationships. Responsibilities reflect standing and authority.
- Time spent on one route has an opportunity cost. Mobility abilities can increase access when appropriate; do not allow completing every route automatically.
- Prior choices can prevent, replace or radically change a crisis. Never force a historical outcome contradicted by the current world.
- NPC outcomes use strength, relationships, previous events and world conditions. Provide live status updates and allow changing objectives with time/progress costs.
- Learned skills unlock distinct combat, rescue, travel, negotiation and other story solutions.
- Resolve the central crisis before concluding; show an aftermath with lasting rewards, changes to politics, relationships and the chronicle. Rewards reflect contributions rather than simply quest completion.
- Support major historical events, wars, clan conflicts, political crises and player-created turning points. Event size varies with importance; not every scenario needs dozens of routes.
- First target: the Nine-Tails crisis in the existing fictional setting, with competing and overlapping character routes for village defense, protection, evacuation, leadership and diplomacy. Integrate the existing character records and quests rather than duplicating them. Alternate outcomes and game-original scenes are authored for Shindai.
- Dashboard: event phase and remaining time, defense and civilian safety, relevant actor status, available objectives, ongoing NPC activities and irreversible choices.

## Shared world and quest engine (14–19)

- Record every meaningful action with stable actor IDs: encounters, promises, relationships, battles, imprisonment, deaths, families, learned abilities, politics and territory.
- Use one shared relationship record in quests and ordinary interactions. Evaluate friendship, trust, respect, loyalty, fear, rivalry and resentment according to personality, standing and shared history.
- NPCs progress independently through training, ranks, relationships, alliances and historical developments.
- Check actor existence, age, status, availability, relationships, team, location, time, world conditions and prerequisites both before starting and while resuming a quest.
- If a required actor or world condition changes, cancel, postpone, rewrite or unlock an explicitly authored consequence route. No automatic arbitrary replacement of named characters.
- Eligible mentors can teach known techniques outside quests if trust, permission and accomplishments justify it.

## Character questlines (20–26)

- Target 50 character leads with at least 10 authored chapters each, plus optional follow-ups. Distinct scenes and meaningful decisions; no repetitive jobs disguised as story chapters. Existing quest roster is documented in character-quest-unlocks.md.
- Shared prerequisites, chapter timing, branch conditions, character status and cross-arc links govern availability. Multiple eligible quests can be started within the same year; missed windows can produce consequences or alternate quests.
- Show currently living relevant characters, including locked routes with requirements. Preserve past characters and completed routes in history. Available lists only startable chapters.
- Hidden encounters can depend on exploration, heritage, skills, relationships and world conditions.
- Use world-based difficulty, communicate risks and include noncombat or other accessible approaches where appropriate.
- Character story pages include a branching chapter tree, relationship meters, timeline, shared memories, known abilities, prerequisites and decision history.

## Bloodlines, awakenings and inheritance (27–33)

- Eligibility uses both parents, ancestry and rarity, not the quest giver's clan. Use bloodline-specific conditions, significant events, training and prior ability state to resolve awakenings.
- Unlock matching narrative and ability branches only after a genuine eligible awakening; offer a non-bloodline fallback. Never award an unrelated bloodline due to hardcoded quest dialogue.
- Branching bloodline trees, mastery requirements, advanced forms and quest-exclusive techniques. Different advanced forms may have distinct strengths, limits and progression.
- Rare learned techniques require qualified instruction, authorized research/scrolls or significant achievements.
- One shared clan mastery, not separate mastery for every bloodline or character. Individual jutsu upgrades remain separate.

## Warfare and diplomacy (34–40)

- Factions independently develop wars, alliances, resources and territorial disputes.
- Assign commanders, squads and powerhouses to abstract map operations, with optional player participation.
- Strategic connected territories and visible headquarters matter; remaining territory can transfer through surrender or negotiations.
- Defenders are drawn from actual available faction members, with stronger defenders on important locations; unavailable/deceased/prisoner actors cannot reappear as defenders.
- Peace includes borders, compensation, alliances, prisoner exchanges, independence, trade and surrender terms.
- Warring States village founding includes clan negotiation, institutional choices and leadership appointments.
- Add a command dashboard linked to the existing map, with headquarters, armies, commanders, alliances and operations; preserve map art and layout.

## Jutsu, combat and summoning (41–47)

- Power depends on relevant stats, chakra investment, mastery, affinities and transformations.
- Three upgrades with specialization choices, not just damage increases.
- Distinguish permanent and conditional passives, transformations and temporary buffs.
- Creative technique research uses eligible natures, mastery, effects, power, chakra cost and cooldowns, subject to balance limits.
- Fictional opponents use their own techniques, personality, experience and known game-state information.
- Combat categories include nature releases, bloodlines, taijutsu, genjutsu, summons and transformations; favorites and sorting.
- Summoning contracts and trials support distinct Sage Mode paths, mastery stages and unique effects. Full activation target: 50% damage increase; test stacking and resource limits.

## Academy, family, clan and leadership (48–55)

- Persistent classmates, teachers, friendships, rivals, performance, exams and early graduation with immediate correct Genin team assignment. One authoritative rank state for all tabs.
- Family trees respect established ancestry, parentage and generation; no impossible sibling/parent combinations.
- Family interactions evolve, including mentorship, inherited abilities and succession.
- Approximately 50 visible persistent named members per large clan, with a larger simulated population appropriate to its size.
- Clan-specific succession, council factions, votes, family influence and leadership eligibility. Council members have individual attitudes and can be persuaded.
- Clan benefits include bonuses, mentors, stipends, libraries, contracts, resources, privileges and political influence.
- Village careers include merit-based appointments, elections, succession, council roles and reforms.

## Travel, exploration, interface and release process (56–62)

- Travel costs depend on distance, terrain, borders, diplomacy and transportation abilities. Event travel uses the internal clock, not the age clock.
- Mark historical locations, quest destinations, sanctuaries, ruins and compounds on the existing map; update landmarks with the world.
- Exploration discovers hidden stories, techniques, contracts and secrets based on eligibility and circumstances.
- Consistent dedicated layouts for quests, academy, combat, clan, wars and historical events. Preserve working themes, improve consistency and add a light Japanese ink-wash theme.
- World chronicle records major events, alternate history, leadership changes, wars, treaties and achievements; retain the life journal.
- Release individual features after the shared engine and regression checks.

## Release acceptance checks

- Freeze age and disable unrelated actions throughout crisis mode, including after reload. Internal phases and active routes persist. No soft-lock when all optional routes become unavailable.
- Simultaneous events resolve once; changing routes consumes the intended time; actor consequences remain consistent after reload.
- Dead or imprisoned characters cannot appear in incompatible quests, encounters or defensive rosters. Rescue or release changes availability only through recorded state transitions.
- Repeat visits cannot duplicate one-time rewards. Branch choices use current eligibility; incompatible choices are hidden or explained.
- Validate chapter IDs, prerequisites, age windows, branch targets and alternate paths. Test late entry, missed windows, existing acquaintances and changed affiliations.
- Test inherited bloodlines against unrelated characters, existing awakenings and no-bloodline fallback; test rank consistency after graduation.
- Test map navigation, normal gameplay and each existing theme after each separate release. Preserve the current map and avoid unapproved additions.
- Report what is implemented and tested, what is pending and known limitations with each release. No claim of 500 completed chapters until actual authored, integrated chapters are counted.
