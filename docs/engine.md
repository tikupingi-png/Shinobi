# The engine: how to add content

Everything new is data. You register it, the engine checks it, the yearly planner brings it, heirs inherit it. You never touch the engine for it.
Every `js` block below is registered and checked by `tools/smoke-engine.js`, so it works as it stands. A whole small clan in under 60 lines: `tools/engine-example.js`.

1 Where it goes · 2 A scene · 3 Conditions · 4 Effects · 5 People, roles, reasons · 6 Deeds and rumours · 7 When a scene comes · 8 The kinds · 9 Building blocks · 10 Heirs · 11 New words and kinds · 12 Tools · 13 Before you hand it in

## 1. Where it goes

1. Write `src/NAME.js` with `ENGINE.pack('NAME', {kind: {id: data}})`, or `ENGINE.define(kind, id, data)` for a single entry.
2. Put `"NAME"` after `"engine-inspect"` in `tools/bundle.py`, and `/*__NAME__*/` after `/*__ENGINE-INSPECT__*/` in `src/game.js`.
3. `bash tools/build.sh`, then `node tools/engine-play.js`: it checks everything, plays every scene hundreds of times and lives whole lives. Mistakes name the entry, the scene, the line and the reason.
4. Open the game with `?debug=1`: all content, why each scene comes or doesn't, a look inside, the time line, swallowed errors.

In the game a broken entry is left out, and so is everything that points at it. The life goes on. Content may be added or taken away while lives are running.

**Names.** An id has small letters, digits and `_`. Names are written short: `uchiha`, `kakashi_hatake`, `sharingan`, `konoha`. The engine adds `clan_`, `char_`, `kg_`, `village_`. Entries may point at each other in any order. Nothing that exists already can be defined again.

**Years** are the game's own: they come from `TL`, `CANON_EV`, `WARS` in `src/game.js` and from `src/eras.js`. Look them up, never guess.

## 2. A scene

```js
ENGINE.define('story', 'kite', {
  title: 'The Kite', when: 'village.konoha', w: {M: 'mate'},
  chapters: [
    {id: 'roof', t: 'On the Academy Roof', i: '🪁', a: [7, 11], d: 'It is stuck. So is {M}.', p: 'Up high', b: `
# roof @M
// the kite is the same one as in the second chapter
{^M} is up on the roof, and so is the kite. “I’ve got it!” {M.he} shouts. “I can’t get down!”
?M.close| You’d know that shout anywhere.
> Climb up => You get there. Now you’re both up. -> both ; bond:M+4
> ?stat.speed.20| Run up the wall => Three steps, and gravity remembers you. -> both / lawn ; test:speed|25
>* Fetch a ladder => There is no ladder. There has never been a ladder. -> roof
# both
You sit there until the sun goes down. It’s [M.close:the best evening of the year|not bad at all].
> Jump together => One, two. {^M} jumps on two. -> end ; keep:jumped ; log:You jumped off the Academy roof with {M}.
# lawn
The grass is softer than it looks. Not by much.
> Wave at the roof -> end ; hp-5 ; log:You fell off the Academy.`},
    {id: 'years', t: 'The Same Roof', a: [14, 60], gap: 3, d: 'Somebody left a kite up there.', b: `
# roof @M
[jumped:“On three this time,” says {M}.|“You never came up,” says {M}.]
> Climb up => It’s lower than you remember. -> end ; bond:M+5 ; line:roof={S} and {M} have a roof of their own.`}]});
```

**Script (`b`)**. The scripts of the episodes are written the same way.

| line | meaning |
|---|---|
| `# name @SLOT` | a scene begins; `@SLOT` shows this person's face. The first one is the start |
| `text` | a paragraph |
| `?cond\| text` | a paragraph that is only there when the condition holds |
| `> label => reaction -> next ; effect ; effect` | a choice. `next` is a scene, or `end`. The reaction may be left out |
| `> label => reaction` | without `->` it goes on with the next scene below |
| `> ?cond\| label …` | a choice that is only there when the condition holds. One choice must always be there |
| `>* label …` | a choice that is gone once you have taken it |
| `-> won / lost ; test:speed\|30` | a try. Stat 30 is an even chance. The button says how likely it is |
| `-> yes / no ; will:50` | your child decides: yes if it trusts you at least that much. The button says so. Only in a `lineage` (section 8) |
| `-> won / lost ; vote:open` | hands are counted. Only in a `house` (section 8) |
| `-> won / lost ; fight:Name` | a real fight. `fight:Name\|spar` for a friendly one, `fight:Name\|\|B` for a rank |
| `; ?cond? effect` `; ?0.3? effect` | an effect with a condition, or with a chance |
| `+ part M` | a reusable part stands here (section 9) |
| `// words` | a note for yourself |

**Text**

| write | get |
|---|---|
| `{S}` `{V}` `{clan}` `{age}` `{nature}` | you, your village, your clan, your age, your nature |
| `{kid}` `{son}` `{bro}` `{kagename}` | boy/girl, son/daughter, brother/sister, today's Kage |
| `{M}` `{M.n}` | “your friend Ren”, just “Ren” |
| `{M.he}` `{M.him}` `{M.his}` `{M.hers}` `{M.himself}` `{M.son}` `{M.bro}` `{M.boy}` `{M.call}` | words for this person |
| `{M~greet}` | a line in this person's own voice (list: `EPISODE.VOICE`) |
| `{^M}` | with a capital. Needed at the start of a sentence |
| `[cond:this\|that]` `[a:x\|b:y\|z]` | one of them |
| `[seq:one\|two\|three]` | a step further each time you come here; stays with the last |
| `[cycle:one\|two]` `[mix:one\|two\|three]` | round and round; shuffled, and none twice before all were there |
| `{q:word}` `{ago:flag}` | something said earlier (`q:word=…`), how long ago a flag was set |
| `{line:key}` `{lineby:key}` | what the family remembers, and whose memory it is |
| `{who:kakashi_hatake}` `{parent}` | how you speak of a person, your father's or mother's first name |
| `{why:M}` `{nameof:saver}` | the strongest reason M has about you, the name of somebody with a name (section 5) |
| `{deed:me.saved.M}` `{since:…}` `{reason:…}` `{rumour}` | history as a sentence, how long ago, why, what people say about you (section 6) |

**Fields of a scene**

| field | meaning |
|---|---|
| `id` `t` `i` `d` `p` `b` | name, title, icon, one line for the card, the place, the script |
| `a` `yr` | from and to: your age, the year |
| `when` | condition |
| `w` | who is in it: `{M: 'mate'}` (section 5) |
| `ages` | how old they have to be: `{M: [6, 12]}` |
| `chance` | share per year, 0 to 1 |
| `gap` | story: years after the chapter before |
| `again` | may come again after so many years (otherwise once in a life) |
| `asks` | how often the card is offered before it goes for good (3) |
| `pr` `weight` | more weight against other scenes: a number, and a list that depends on the life, `[['hurt', 20], ['war', 'x0.5']]` |
| `mood` | `hard` or `soft`: the storyteller decides when it is time for it (section 7) |
| `big` | counts as the big thing of its year. Stories, trials and awakenings do |
| `now` | big, but too urgent to wait for a quiet year |
| `call` | comes only when another scene calls it with `soon:` |
| `auto` | effects for lives nobody watches |
| `miss` | effects when you let it go by |

## 3. Conditions

`&` and, `/` or, `!` not. No brackets: `a&b/c` is (a and b) or c. Numbers below zero get an `m`: `year.m10`.

| condition | true when |
|---|---|
| `age.13` `age.13.17` `year.60` `year.60.62` | from, or from and to |
| `village.konoha` `clan.uchiha` `blood.uchiha` `blood.uchiha.50` | where you live, your clan, blood share in percent (20) |
| `kg.sharingan` `kg.sharingan.2` | bloodline is awake, at least at this stage (0 is the first) |
| `rank.chunin` `level.20` `stat.speed.40` `money.500` `rep.50` `standing.60` | at least. Ranks: see `RANK_IDX` |
| `bond.kakashi_hatake.40` `met.kakashi_hatake` `kin.kakashi_hatake` | bond, you know them, they are family |
| `alive.x` `here.x` `dead.x` | alive; alive, free and well; dead |
| `knows.TECH` `path.ID` `path.ID.2` | a technique, steps taken on a path |
| `trial.ID` `trial.ID.fail` `price.ID` `price.ID.2` | passed or failed, being paid, how far |
| `world.ID` `world.ID.10` | the world has changed like this, for so many years |
| `played.STORY.SCENE` `saw.both` `saw.SCENE.both` | a scene was played; you have been in this part of a script of this entry, in any life-year |
| `jumped` `kite.jumped` | flag of this story, flag of another story |
| `memory.KEY` `knew.kakashi_hatake` | the family remembers it, this person knew your parent |
| `did.me.saved.M` `aware.M.me.robbed.any` `rumour` `lost.saver` | history (section 6), a name whose person is dead |
| `event.kyuubi` `event.kyuubi.ENDING` `fact.a.b` | historical event lived through, fact in the world ledger |
| `kids.2` `gen.2` `partner` `head` `host` `host.kurama` `hurt` | living children, generation, partner, clan head, carrying a beast, injured |
| `quarrel.2` `quarrel.1.2` | your village has a quarrel at this step (1 incident, 2 accusation, 3 closed border, 4 ultimatum), or from and to (`src/quarrel.js`) |
| `cause.child` `victim.ours` `culprit.third` `proof.1` `quarrelled` `quarrelled.war` | what it's about, whose victim (`ours` `theirs`), who really did it (`us` `them` `third`), pieces of proof, a quarrel that ended in the last four years (and how) |
| `settled.3` | you ended a quarrel in the last two years, and it had come to this step |
| `eyepow.foresight` `strain.30` | you have this Mangekyō power and can see (`src/msnew.js`, ids in `MKU_AB`), eye strain from 30 |
| `tense.60` | tension from 60 up (section 7) |
| `art.fire` `jrank.A` `from.suna` `from.uchiha` `nay.young` | only in a `lesson`: the kind and the rank of the jutsu you’re learning, the village or clan it comes from, and why the answer is no: `young` `standing` `vote` (elders), `bond` `foe` `dice` (people), `busy` (sensei) |
| `idea.fire` `idea.blade` `idea.hit` `idea.B` `idea.left` `idea.hurt` `tries.3` | only in an `invention`: what it’s made of (`fire` `water` `wind` `earth` `lightning` `chakra` `body` `mind`), what it looks like (`blade` `ball` `wave` `thread` `animal` `rain` `flash`), what it’s for (`hit` `hold` `guard` `mend` `spur`), its rank, somebody else began it, it went wrong last time; and years of work on it |
| `focus.body` `gifted.nature` `guided.kakashi_hatake` `roadyear.2` `clicked.fight` | only in a `training`: what is being trained (`path` `jutsu` `body` `chakra` `nature`), a talent the player was born with, the master on the road, at least this year of the journey, and whether something clicked after a hard `fight` or after `year`s of the same |
| `flop` | only in a `legend`: the test has failed before |
| `M` `M.close` `M.cold` `M.f` `M.kid` `M.teen` `M.adult` `M.old` … | the person is there; about the person (`EPISODE.PROP`, and section 5) |
| `she` `kage` `student` `genin` `ninja` `chunin` `jonin` `clan` `home` `war` `rich` `orphan` `mourning` `a12` `v_suna` … | short words of the episodes (`EPISODE.BASE`) |

Wherever a person of the series can stand in a condition or an effect, a slot (`M`) or a name (`father`, `saver`) can stand, too: `alive.father`, `rel:saver+5`.

## 4. Effects

| effect | does |
|---|---|
| `bond:M+5` `mem:M=text` | bond with somebody in the scene, what they remember |
| `because:M=REASON` `forgive:M=REASON` | a reason to like or hate you, and taking it back (section 5) |
| `rel:kakashi_hatake+5` `trust:kakashi_hatake+5` `tell:kakashi_hatake=text` | bond, trust, memory of people who need not be in the scene |
| `deed:me saved M=why` `secret:me robbed M=why` `spread:robbed` | history, history nobody saw, and letting it out (section 6) |
| `as:M=saver` | from now on this person can be called `saver` everywhere |
| `happy+5` `trauma+5` `heal+5` `hp-10` `wound:burned hands\|2\|15` | mood, a scar on the mind, healing one, health, injury (what, years, health) |
| `xp+30` `ryo-200` `rep+3` `standing+5` `stat:speed+2` `nature:fire` | experience, money, reputation, clan standing, a stat, a nature |
| `learn:TECH` `awaken:BLOOD` `master:BLOOD+10` `step:PATH` | technique, bloodline, its mastery, next step of a path |
| `price:ID` `ease:ID+3` `cure:ID` | begin to pay, push the next step back by years, end it |
| `trial:pass` `trial:fail` | inside a trial |
| `world:ID` `fact:a.b` | change the world, set a fact in the ledger |
| `rank:chunin` `post:clan_head` `title:Kite King` | promotion, lead your clan, title |
| `kill:x=cause` `save:x=why` `away:x=missing\|3\|why` | death, saved from the death that was written, `captive`, `missing` or `injured` for some years |
| `keep:flag` `q:word=text` `log:text` `item:Name=text` `drop:Name` | flag, a saying, the line for the life's log, a thing to keep, lose it |
| `line:key=text` | the family remembers it, for all heirs |
| `soon:story\|kite\|years` | this scene comes first as soon as it can, with the same people |
| `quarrel:-12` `proof:+1` | cool or heat the quarrel of your village, add a piece of proof |
| `contact` `favour` | `{contact}` writes to you first next time, the other Kage owes you a favour |
| `strain:12` `easeeye:10` | using the eyes costs sight (at 100 you go blind), resting them |
| `later:3=EFFECT` `later:2-5=EFFECT` | any effect, in three years, or two to five. The people come along. `later:3=soon:event\|ID\|SCENE` for a scene |
| `teach:4` `botch:the ink ran` | only in a `lesson`: you have the jutsu now, with so many times of practice; or not this year (the text may be left out) |
| `work:2` `slip:1` | only in an `invention`: it moves on by so much, or it goes wrong and is thrown back |
| `grow:2` | only in a `training`: 1 is half a year’s worth of it, 2 a whole year, 3 one and a half |
| `turnback` `letterhome` | only on the road: you go home now, or somebody at home hears from you |
| `learnt` `flunk` | only in the test of a `legend`: you have the S-rank jutsu now, or next year again |
| `act:NAME M` | an effect of your own (section 9) |
| `end:word` `do:hook` | ending of the story (flag `end_word`), a hook in code |
| `die:cause` | you die |

A technique, a death, a rank or an awakening given twice does nothing the second time.

## 5. People, roles, reasons

**Who is in a scene** (`w`). A role: `parent` `mother` `father` `sib` `partner` `kid` `sensei` `mate` `friend` `foe` `lost`. A person: `kakashi_hatake`. A name somebody has got: `saver`. Or a description. `~mate`: if there is one, and then every text about M needs `[M:…]`. The dead, the captive and the missing are never cast. If somebody is gone in the middle of a scene, it ends quietly. If nobody fits, the scene doesn't come.

**By description**: `{from, where, best, ages, maybe}`. `from`: `family` `known` `village` `clan` `anybody`, a role from above, or names. In `where` and `best` the candidate is `X`. The highest `best` wins; otherwise the closest to you. Describe it once as a `role`, and use it like any other:

```js
ENGINE.define('role', 'jealous_friend', {title: 'likes you and can’t stand it', from: 'known', where: 'X.peer&X.bond.20&X.rivalry.30', best: [['X.reason.stole_the_show', 30], ['X.loves', 20], ['X.trust.40', -15]]});
```

**Names that work everywhere** in these scripts: `me` `father` `mother` `partner` `sensei` `friend` `rival` `eldest` (your eldest child) `leader` (today's Kage of your village), every `role`, and every name given with `as:`. During a quarrel also the words `{foe}` (the other village) `{foekage}` (its leader) `{victim}` `{spot}` `{cause}`. All but `me` may be nobody: write `[father:…]`.

**Asking about somebody**: `M.bond.40` `M.trust.30` `M.respect.30` `M.loyalty.30` `M.fear.30` `M.rivalry.30` `M.resentment.30` `M.age.12` `M.age.12.20` `M.peer` (same age, nobody under 18 with somebody over) `M.clan.uchiha` `M.village.suna` `M.tier.A` `M.knows.TECH` `M.loves` `M.jealous` `M.reason.ID` `M.did.robbed` (to you) `M.owes` (you saved or helped).

**Reasons**: a value that stays, or fades over `fade` years. It moves the real bond, so the whole game feels it. The same reason twice is only fresh again. `inherit`: the share your heirs find.

```js
ENGINE.pack('reasons', {reason: {
  stole_the_show: {title: 'You stood where {X.he} wanted to stand', value: -12, fade: 6},
  pulled_out: {title: 'You pulled {X.him} out of the river', value: 25, inherit: 0.5}}});
```

## 6. Deeds and rumours

`deed:me saved M=the ice was thin` writes down who, what, to whom, when, where and why. Everybody in the scene knows it, then your village, then others: `fame` is the share per year that it travels on. `secret:` nobody saw it, but it may come out. When it reaches the village, `rep` counts, and people tell it as `rumour`. `reason`: what it means to the one it was done to.
Who: `me` `forebear` (you in an earlier generation) `any`, a slot, a name, a person, a village. Deaths and historical events of the whole game are in there, too: `did.any.killed.father`, `did.me.lived_through`.
Ready to use: `saved` `helped` `taught` `beat` `killed` `betrayed` `robbed` `lied_to` `forgave` `insulted`.

```js
ENGINE.define('deed', 'fished_out', {text: '{A} pulled {B} out of the river', rumour: '{A} jumped into the winter river after {B}, in full armour, they say. There was no armour', fame: 0.6, rep: 3, reason: 'pulled_out'});
ENGINE.define('event', 'river', {title: 'The river', scenes: [
  {id: 'ice', t: 'Thin Ice', a: [8, 60], w: {M: 'mate'}, chance: 0.3, mood: 'hard', d: 'It holds. It holds. It doesn’t.', b: `
# ice
{^M} goes through the ice without a sound.
> Jump in => It’s so cold that you forget your name. You don’t forget {M.his}. -> end ; deed:me fished_out M=the ice was thin ; as:M=drowned ; later:2-6=soon:event|river|thanks ; log:You pulled {M} out of the river.
> Run for a rope => You’re back in a minute. A long one. -> end ; bond:M+3 ; ?0.3? wound:frozen fingers|1|5`},
  {id: 'thanks', t: 'About the River', call: true, w: {D: 'drowned'}, mood: 'soft', d: '{^D} has thought about it.', b: `
# door
{^D} stands in the door. “{deed:me.fished_out.D},” people say. {^since:me.fished_out.D}. [rumour:The version with the armour has reached {D.him}, too.]
> Make tea => You don’t talk about it. That’s how you know. -> end ; bond:D+6
> “{^reason:me.fished_out.D}.” => {^D} laughs, for the first time since. -> end ; bond:D+4 ; heal+3`}]});
```

## 7. When a scene comes

One planner decides once a year. A scene has to fit (age, year, condition, people, chance); then the weightiest one gets the card on “This year”.
One engine scene a year. After a big one, quiet years for big ones. No big scene in a year in which a historical event, a chapter with famous parents or a chapter with the beast is due. Nothing during a crisis, on the run, or while a battle waits.
A card that nobody taps comes back until `asks` is used up. Everything random hangs on the life and the year: the same life makes the same choices, and loading again changes nothing. Leaving a scene and loading a save goes on where you were.

**The storyteller** measures tension from 0 to 100: deaths, injuries, bad health, war, hard scenes push it up, and it falls by about a quarter a year. `mood: 'hard'` scenes wait while it is high, and prefer lives that are doing well. `mood: 'soft'` scenes come when it is high, and to lives that are struggling. Players set it in the menu:

| | big scenes | hard scenes wait above | in the older systems |
|---|---|---|---|
| Calm | every 3 years | 45 | injuries 30 % milder, sudden deaths in the family rarer |
| Classic | every 2 years | 75 | nothing changes |
| Merciless | every year | 92 | injuries 30 % worse, sudden deaths likelier while things go well |

## 8. The kinds

### person
Somebody new. Lives from `born` to `dies`; can be parent, teacher, opponent, and turns up in the village.

```js
ENGINE.define('person', 'riku_tanuma', {name: 'Riku Tanuma', sex: 'm', village: 'konoha', clan: 'tanuma', born: 18, dies: 81, tier: 'B',
  role: 'Kite maker', text: 'Has been on every roof in Konoha. Has paid for most of them.', traits: ['patient'], techs: ['updraft'], hello: 'Mind the string.'});
ENGINE.define('person', 'sayo_tanuma', {name: 'Sayo Tanuma', sex: 'f', village: 'konoha', clan: 'tanuma', born: 20, tier: 'A', role: 'Jōnin', text: 'Lands without a sound. Laughs without a break.'});
```
Also: `blood` (list of bloodlines).

### clan
A new clan gets a place in the creation screen, a tree and a surname. An entry for an existing clan can only add `events`: scenes for everybody in that clan.

```js
ENGINE.define('clan', 'tanuma', {name: 'Tanuma', jp: '田沼', villages: ['village_konoha', 'village_suna'], text: 'Kite makers. They know every wind by its first name.',
  history: 'Their first kite carried a letter over a siege. The second one carried the postman.', mods: {speed: 4, strength: -2}, natures: {wind: 0.8, fire: 0.2}, rival: 'uchiha',
  events: [{id: 'string', t: 'Four Hundred Metres of String', a: [6, 80], again: 9, chance: 0.2, d: 'It has to be untangled by tonight.', b: `
# yard
Four hundred metres of string, and a kitten that has already found it.
> Start at the kitten => You find the end. It’s inside the kitten’s bed. -> end ; standing+2
> Start at the other end => There is no other end. -> end ; happy+3`}]});
```

### bloodline
Never awakens by itself: write an `awakening` for it. `bonus` in fights: `atk` `crit` `hp` `regen` as shares, `dodge` in points.

```js
ENGINE.define('bloodline', 'wind_ear', {name: 'Wind Ear', jp: '風耳', clan: 'tanuma', text: 'You hear a blade before it is drawn.', stages: ['A draught', 'A breeze', 'A storm'], bonus: {dodge: 6, crit: 0.04}});
```

### technique
`use` is one of `attack` `wall` `bind` `illusion` `move` `sense` `heal`. Give it at least one of `power`, `shield`, `heal`, `status`, `buff`. `how: 'taught'` (default) means that somebody has to do `learn:` it; `how: 'tree'` puts it up for skill points. Without `clan` it is open to everybody.

```js
ENGINE.pack('tanuma techniques', {technique: {
  updraft: {name: 'Updraft', rank: 'D', use: 'move', clan: 'tanuma', nature: 'wind', buff: {stat: 'speed', pct: 15, turns: 3}, cost: 10, text: 'One step up where there is no step.'},
  tangle: {name: 'Tangle', rank: 'C', use: 'bind', clan: 'tanuma', power: 30, scale: 'speed', status: {is: 'bound', chance: 0.6, turns: 1}, wait: 3, text: 'Forty metres of string, and all of it round you.'},
  lee: {name: 'In the Lee', rank: 'B', use: 'wall', clan: 'tanuma', blood: 'wind_ear', shield: 90, text: 'There is one spot in every storm where a candle burns.'},
  tea: {name: 'Tea First', rank: 'D', use: 'heal', heal: 25, how: 'tree', text: 'Not really a jutsu. Works all the same.'}}});
```
`status.is`: bound slowed burning poisoned bleeding stagger confused paralysed.

### path
A row of big steps. A step is taken when you know everything in `learn`, or with `step:ID`, which teaches it (if `need` holds). Ask with `path.ID.n`.

```js
ENGINE.define('path', 'kites', {title: 'The Way of the Kite', icon: '🪁', clan: 'tanuma', text: 'Be where the wind already is.', steps: [
  {t: 'Off the ground', x: 'You stand on air for the length of a breath.', learn: ['updraft']},
  {t: 'On the string', x: 'Whatever you catch stays caught.', learn: ['tangle'], need: 'age.10'},
  {t: 'In the storm', x: 'You hear where it is quiet.', learn: ['lee'], need: 'kg.wind_ear&rank.chunin'}]});
```

**A path in the tree of a clan** (`src/paths.js`) has a clan, exactly five steps of the ranks D, C, B, A, S, and three `levels` in every step. Three of them make a clan's tree; a clan without any keeps the tree it has. The first two steps are for everybody, from the third on you walk one path, after four steps a second one, and never a third. The first level is what you can do on the day you learn it; level 2 needs 6 points and level 3 needs 18 (a use in a fight gives 1, up to 3 per fight; practice gives 3; a year gives 1, on your own path 2). Levels never lock the next step: it only wants the one before, and no mastery. Every jutsu that isn't a step of a path gets three levels from `src/alllevels.js` (sentences per use and per nature; numbers from `shape`); it needs no data of its own, and ordinary enemies don't have them.

```js
ENGINE.pack('the long string', {
  technique: {
    knot: {name: 'Tanuma Knot', rank: 'D', use: 'bind', clan: 'tanuma', status: {is: 'slowed', chance: 0.5, turns: 2}, text: 'Every child here can tie it. Nobody can untie it.'},
    old_knot: {name: 'Grandmother’s Knot', rank: 'D', use: 'bind', clan: 'tanuma', status: {is: 'bound', chance: 0.4, turns: 2}, text: 'It gets tighter when you swear.'},
    reel: {name: 'Reel In', rank: 'C', use: 'attack', clan: 'tanuma', power: 60, text: 'They were over there. Now they are here.'},
    cut_line: {name: 'Glass on the Line', rank: 'B', use: 'attack', clan: 'tanuma', power: 170, text: 'Kite fighters glue glass to it. You found another use.'},
    high_wind: {name: 'High Wind', rank: 'A', use: 'attack', clan: 'tanuma', power: 450, text: 'It is always there. You only have to let it down.'},
    letter: {name: 'The Letter over the Wall', rank: 'S', use: 'attack', clan: 'tanuma', power: 1000, text: 'The first kite of the clan carried it. It arrived.'}},
  path: {long_string: {title: 'The Long String', icon: '🪁', clan: 'tanuma', text: 'You let go, and it still comes back.',
    rule: {is: 'creep', x: 'The string gets shorter every round.', say: 'there’s a string round one ankle.'}, steps: [
    {t: 'A knot', art: 'knot', x: 'You learned it on your sister’s shoelaces.', levels: [
      {t: 'One foot', x: 'It slows them down.'},
      {t: 'Both', x: 'And there’s nowhere to jump to.', status: {is: 'bound', chance: 0.5, turns: 2}, with: ['old_knot']},
      {t: 'You pull', x: 'They hit whatever you point them at.', does: ['turn']}]},
    {t: 'Reel in', art: 'reel', x: 'Slowly, so that the line doesn’t tear.', levels: [
      {t: 'Hand over hand', x: 'They land at your feet.'}, {t: 'With a jerk', x: 'Too fast for seals.', does: ['fast']}, {t: 'Round once', x: 'They can’t jump off.', power: 90, does: ['sure']}]},
    {t: 'Glass', art: 'cut_line', x: 'You see it only when the sun’s on it.', levels: [
      {t: 'One cut', x: 'Thin and deep.'}, {t: 'Through the armour', x: 'Glass doesn’t ask.', does: ['through']}, {t: 'It bleeds', x: 'And goes on bleeding.', status: {is: 'bleeding', chance: 0.6, turns: 3}}]},
    {t: 'High wind', art: 'high_wind', x: 'You whistle, and it comes down.', levels: [
      {t: 'It comes', x: 'Whoever’s standing isn’t.'}, {t: 'It tidies up', x: 'Their shields fly off over the roofs.', does: ['snuff']}, {t: 'It carries you', x: 'For three rounds they hit the place where you were.', does: ['read:3']}]},
    {t: 'The letter', art: 'letter', x: 'It got there. That’s all anybody wanted to know.', levels: [
      {t: 'Over the wall', x: 'No wall has ever been high enough.'}, {t: 'Read aloud', x: 'It says what your next blow’s going to do.', does: ['mark']}, {t: 'Signed', x: 'Whoever’s already held gets it in full.', does: ['bare', 'sure']}]}]}}});
```
- `art`: the jutsu of the step, one that exists already or one of your own (`technique`). It keeps its name, its picture and everybody who can teach it. From rank B on it's learned from people like every strong jutsu.
- A level says what's new; everything else stays as in the level before. `use`, `power` (a number, or a list for several hits), `scale`, `shield`, `heal`, `status`, `buff`, `weak`, `cost`, `wait` as in `technique`, and `does`. **A level has to change what the jutsu does.** A level that only hits harder is left out with a message.
- `does`: `sure` `through` `fast` `bare` (more against somebody held) `burst` (more against somebody burning) `first` `end` `turn` (whoever is held hits themselves) `mark` (your next attack lands) `cleanse` `snuff` (takes away their shields and help) `riposte:3` `read:3` `endure` `reflect:40` `echo:80` (copies their last jutsu) `steal:6` `calm:15` `price:5`. A new one: `PATHS.does('name', {x: 'in words', hit: h => …, after: h => …})`. They work the same for you, for a fight that runs by itself, and for enemies (their level decides: a master shows level 3).
- `with`: older jutsu of the clan that belong to this level. They leave the tree, come by themselves with the level, and are the same button in a fight. Whoever could teach one of them can now teach the step. `gift`: a passive that comes with the step. Every jutsu of the old tree should end up as a step, in a `with` or as a `gift`; `tools/smoke-paths.js` looks for forgotten ones.
- `rule`: how somebody fights from the third step on. `is`: `creep` `ahead` `herbs` `seen` `embers` `rebound` `sweat` `draw` `clean`. A new one: `PATHS.rule('name', {blow: (c, me, them) => 1.2})`, with `blow`, `hurt`, `status` or `turn`. Strong enemies and bosses have heard of somebody who walks a path: they come with 10% (bosses 14%) more health, and the log says so.

### story
Chapters in order; `gap` years between them. `w` counts for all chapters. A chapter whose time is over goes by without you: later ones can ask for `miss1`, `miss2`. See section 2. Here a teacher who doesn't take everybody:

```js
ENGINE.define('story', 'tanuma_lesson', {title: 'Riku’s Roof', icon: '🪁', when: 'clan.tanuma', gap: 2, w: {R: 'riku_tanuma'}, chapters: [
  {id: 'no', t: 'No', a: [6, 40], d: 'You ask Riku to teach you.', b: `
# roof @R
“No,” says {R}. He hasn’t turned round.
> Ask why => “Because you came up the stairs.” -> end ; keep:stairs ; tell:riku_tanuma={S} came up the stairs.
> Sit down next to him => He gives you the string to hold. That’s all, for four hours. -> end ; step:kites ; rel:riku_tanuma+5`},
  {id: 'yes', t: 'By the Wall', a: [8, 50], d: 'This time not by the stairs.', b: `
# roof @R
[stairs:“That’s better,” says {R}. You’ve come up the outside.|“You again,” says {R}, and he moves over.]
> Hold out your hand for the string => He gives you the other end. It has a sparrow on it, wondering how that happened. -> end ; learn:updraft ; learn:tangle`},
  {id: 'storm', t: 'Weather', a: [12, 60], when: 'kg.wind_ear', d: 'Everybody goes inside. Riku goes up.', b: `
# roof @R
Rain from the side. {^R} lights a candle, looks at you and waits.
> Find the quiet spot => You step half a pace to the left. The flame stands still. -> end ; learn:lee`}]});
```

### awakening
Scenes in which the blood may stir. `luck` is decided once per life: whether it can happen at all. `who`: a condition for who has it in the blood (otherwise: anybody with a fifth of the clan's blood). At least one choice must do `awaken:`.

```js
ENGINE.define('awakening', 'wind_ear', {blood: 'wind_ear', luck: 0.8, title: 'The wind says something', scenes: [
  {id: 'arrow', t: 'Before the Arrow', a: [9, 60], chance: 0.3, d: 'The forest is much too quiet.', b: `
# path
Somebody breathes in, forty metres away. You shouldn’t be able to hear that.
> Drop => The arrow goes through the place where your hat was. -> end ; awaken:wind_ear ; ryo-20
> Turn round and look => Nothing. Then an arrow. -> end ; wound:a graze on the arm|1|8`}]});
```

### price
What a power costs, year after year. Begins by itself when you have `blood` or `tech`, or `when` holds; or with `price:ID`. `type`: `body` `hunt` `clan`. Steps come `after` years and only once. `scenes` come while you pay. `cure` is a condition that ends it.

```js
ENGINE.define('price', 'wind_ear', {title: 'Too Much Wind', type: 'body', blood: 'wind_ear', starts: 'You sleep badly when it blows.', cure: 'world.quiet_quarter', steps: [
  {after: 3, x: 'You hear the neighbours. All of them.', fx: ['happy-3']},
  {after: 8, x: 'A storm puts you to bed for a week.', fx: ['wound:a splitting head|1|10']}],
  scenes: [{id: 'wool', t: 'Wool', a: [10, 90], d: 'Somebody has knitted you something.', b: `
# hat
It covers both ears. It’s orange. It helps.
> Wear it => People look. You don’t hear what they say, and that’s the point. -> end ; ease:wind_ear+4
> Keep it in your pocket => It helps a little there, too. -> end ; ease:wind_ear+1`}]});
```

### trial
A big scene with `trial:pass` and `trial:fail`. Comes again after `again` years (2) until it is passed. `reward` is a list of effects.

```js
ENGINE.define('trial', 'tanuma_letter', {title: 'The Letter', clan: 'tanuma', when: 'age.12&path.kites.2', again: 3, reward: ['standing+10', 'title:Postman'], scenes: [
  {t: 'The Letter', d: 'It has to get over the wall. You don’t.', b: `
# wall
A kite, a letter, and a guard who has been told about this.
> Wait for the right wind => It comes at four in the morning. -> over / tree ; test:perception|25
> Talk to the guard => He used to have a kite. -> over ; happy+3
# over
The string goes slack. On the other side somebody reads.
> Wind it up => It takes the rest of the night, and you don’t mind. -> end ; trial:pass ; log:Your letter went over the wall.
# tree
The letter is in a tree. The guard reads it. He’s touched.
> Ask for it back => He’d like to finish it first. -> end ; trial:fail`}]});
```

### family
Born to two people who exist. `father` and `mother` must be alive and at least 18 in all `years`. Each chapter needs `yr`. `F` and `M` are the parents, more people in `cast` (they are there while they live, so write `[K:…]` or `?K|`). `chance`: share of ordinary births in this clan and time that turn out to be this one. The family stands in the creation screen by itself. For now only children; brothers, nephews and children taken in come with the Senju family.

```js
ENGINE.define('family', 'tanuma_roof', {title: 'Riku and Sayo', icon: '🪁', village: 'konoha', clan: 'tanuma', years: [44, 58], father: 'riku_tanuma', mother: 'sayo_tanuma', close: 75, chance: 0.1,
  text: 'You grow up on a roof. There is a flat under it, but nobody is ever there.', gifts: {speed: 3}, cast: {K: 'kakashi_hatake'}, born: 'You were born in a storm. Your mother says that it stopped to look.', chapters: [
  {id: 'fly', t: 'Your First Flight', a: [4, 10], yr: [48, 68], d: 'Dad says it’s safe. Mum says it isn’t. Both of them are holding the string.', b: `
# roof @F
You’re tied to the biggest kite in Konoha. Your father counts. Your mother holds his collar.
?K| A boy with a mask is leaning on the chimney. He isn’t watching at all.
> Jump => Four metres. For one breath you see the whole village. -> end ; bond:F+5 ; bond:M+3 ; log:You flew. Four metres.
> Ask Mum to come, too => She ties herself on. Your father stops smiling. -> end ; bond:M+6 ; log:You flew with your mother.`}],
  yearly: [{id: 'soup', t: 'Soup on the Roof', a: [5, 60], again: 5, d: 'Somebody has carried the pot up.', b: `
# pot
The soup has leaves in it. Nobody knows whether they belong there.
> Eat them => They do. -> end ; happy+3
> Ask => Now everybody is unsure. -> end ; happy+2`}]});
```
`chapters`, `yearly` and `born` may be left out: then it is only a couple whose child you can be. `siblings`: `[{id, close, born}]`, people who exist and are born into the family in their year. `blood`: shares per clan, otherwise all from `clan`.

### beast
A story for hosts of one of the nine. `order` are the chapters, `heir` those for somebody who inherits the beast, `fork` the chapter in which it can turn to war, `naming` the one in which it says its name. Kinds of scenes: `ch` chapter, `clue` and `find` (a child host isn't told), `world` a year as a host, `hunt`, `after` (it's gone), `pass`. More words in these scripts: the head of `src/beast.js`. The full model: `src/beast-kurama.js`.

```js
ENGINE.define('beast', 'matatabi', {order: ['c1', 'c2'], heir: ['c2'], fork: 'c2', naming: 'c2',
  pow: ['', 'Scratches close by themselves.', 'Blue fire. It is polite, it asks first.', 'Two tails. You keep knocking things over.', 'Claws.', 'All of it.', 'A ball of blue light and no more hill.'],
  place: {cold: 'A dark house. Two eyes on top of the cupboard.', warm: 'The same house. Somebody has lit the lamps.', war: 'A house with all doors shut.', partner: 'A house with one chair too many. It’s yours.'},
  mood: {cold: 'It watches you. It has time.', warm: 'It sleeps with one eye open. The other one trusts you.', war: 'It doesn’t look at you.', partner: 'It pretends that this was its idea.'},
  talk: {cold: ['“You may sit there,” it says. “Not there. There.”'], warm: ['It tells you about a mouse. It takes three hours. It’s a very good mouse.'], war: ['A door shuts.'], partner: ['“We,” it says, and it looks as surprised as you are.']},
  warYear: ['Everything you touch this year is a little singed.'],
  inner: {fall: {dark: ['Something warm lies down on your chest. It’s very heavy.'], cold: ['“My turn,” says the cat.'], warm: ['“Let me,” it says. “You’re tired.”'], war: ['It doesn’t ask.']},
    argueY: {cold: ['“Good point,” it says, annoyed.']}, argueN: {cold: ['It washes a paw while you talk.']}, holdY: {cold: ['You hold the door shut with your back.']}, holdN: {cold: ['The door opens inwards. You had forgotten that.']},
    deal: {cold: ['“One minute,” it says. “A cat’s minute.”']}, out: {cold: ['You open the door yourself.']},
    callP: ['You think of {n}. The lamp goes on.'], callM: ['You think of {P}. The lamp goes on.'], callN: ['You think of a kitchen with the light on.'],
    outBad: ['Outside something of yours is burning, blue.'], outGood: ['Outside you’re still standing.'],
    back: {dark: 'You wake up with soot on your hands.', cold: '“Next time,” it says and jumps off the cupboard.', warm: 'It makes room for you.', war: 'You push it back, one door at a time.'},
    cost: {dark: 'Your arms hurt, and you don’t know why.', cold: 'It lets go. Its claws do so last.', warm: '“Sorry,” it says. It means it.', war: 'You get out with half your skin.'},
    lost: {dark: 'You wake up in a black circle.', cold: 'You wake up. It purrs.', warm: 'You wake up. It has turned to the wall.', war: 'You wake up, and nobody comes near you.'}},
  scenes: [
    {id: 'f1', kind: 'find', t: 'The Lamp', i: '🕯️', a: [6, 90], d: 'It burns blue when you hold it.', b: `
# lamp
Your mother puts the lamp down very carefully. “We wanted to tell you when you were older,” she says.
> Ask what is in you => “A cat,” she says. “A big one.” -> end ; know:lamp ; log:You learned what you carry.`},
    {id: 'c1', kind: 'ch', t: 'On Top of the Cupboard', i: '🐈', a: [7, 90], pw: 1, d: 'Two eyes, one green and one yellow.', b: `
# house
{^B} looks down at you. “You’re small,” it says. “The one before was taller.”
> Say hello => It blinks, slowly. Cats mean something by that. -> end ; tr+5 ; log:You said hello to {B}.`},
    {id: 'c2', kind: 'ch', t: 'What It’s Called', i: '🐈', a: [12, 90], pw: 2, d: 'It has come down.', b: `
# house
It’s sitting on the floor. That has never happened before.
> Ask for its name => It tells you. Nobody has asked for eighty years. -> end ; name ; tr+15 ; log:You know its name.
> Pull the chain tighter => It climbs back up. -> end ; ch+10 ; log:You pulled the chain.`}]});
```

### worldchange
A lasting fact with consequences years later. Happens with `world:ID`, or by itself as soon as `if` holds. `replaces` silences an event of the calendar (`y` the year, `k` its key in `CANON_EV`) and may tell something else instead. `cancels` calls off historical events (ids in `CRISIS.defs`). `later`: each consequence is decided once. `after` years, `until` how long it waits for `when`, `chance`; it can bring a line `x`, effects `fx` or a whole `scene`. It goes on for your heirs.

```js
ENGINE.define('worldchange', 'quiet_quarter', {title: 'The Quiet Quarter', text: 'One quarter of Konoha has no bells, no dogs and no brass band. {S} asked for it, very quietly.', if: 'price.wind_ear.2&standing.70',
  fx: ['rep+3', 'line:quiet={S} gave Konoha a quarter where you can hear the wind.'], cancels: [], later: [
  {id: 'rent', after: 4, x: 'The Quiet Quarter is so popular that it has become rather loud.', fx: ['ryo+300']},
  {id: 'raid', after: 12, until: 40, when: 'village.konoha', chance: 0.7, x: 'Somebody in the Quiet Quarter heard them coming. Nobody was hurt.', fx: ['rep+5']},
  {id: 'child', after: 25, scene: {t: 'The Girl Who Whispers', d: 'She was born in the Quiet Quarter.', b: `
# lane
“Are you the one with the wind?” she whispers. She has never spoken any louder.
> Teach her to shout => It takes all afternoon. The whole quarter complains. -> end ; happy+6
> Whisper back => You two have a long talk that nobody else ever hears about. -> end ; happy+4`}}]});
```

### lesson
How somebody learns a strong jutsu (rank B, A, S). It never comes by itself: it plays when the player goes and asks (`src/learnways.js`). `way` says for which ways it is: `person` `family` `sensei` `elder` `head` `box` (the clan’s library) `place` (what a clan that is gone has hidden) `scroll` `shelf` (your village’s library) `abroad` `hunt` `alone`, and for heirs `notes` (what the inventor wrote down) and `pupil` (somebody who learned it from the inventor); `half` is a lesson that goes on next year, `no` a refusal. With `by` it belongs to these people alone. Whoever teaches is `w: {T: 'tutor'}`. Words: `{jutsu}`, `{want}` (the age the elders ask for), `{fromv}` (the other village), `{fee}` (what the copy costs). Every way out needs `teach:` or `botch:`, except in `half` and `no`.

```js
ENGINE.define('lesson', 'riku_wind', {title: 'A lesson with Riku', way: ['person'], by: ['riku_tanuma'], scenes: [
  {id: 'pegs', t: 'Forty Clothes Pegs', p: 'His roof', d: 'He says that you won’t need all of them.', w: {T: 'tutor'}, b: `
# roof @T
“Pegs on,” says {T}. Sleeves, trousers, hat. “This is {jutsu}. It takes whatever isn’t held on to.” [art.wind:He licks a finger and holds it up.|“Even without wind,” he says.]
> Hold on to the chimney => Thirty-nine pegs are left. And the chimney. -> end ; teach:4 ; bond:T+4
> Let go => You land in the soup of the family opposite. They were expecting you. -> end ; teach:3 ; bond:T+6 ; hp-3`}]});
ENGINE.define('lesson', 'tanuma_no', {title: 'Not yet', way: ['no'], scenes: [
  {id: 'string', t: 'Too Short for the String', w: {T: 'tutor'}, when: 'nay.young', d: 'They’ve measured you.', b: `
# door @T
“{^jutsu}? When you’re {want},” says {T}. “Until then the kite would be flying you.”
> Stand on tiptoe => {^T} measures again. It’s still a no, but a friendlier one. -> end ; standing+1`}]});
ENGINE.define('lesson', 'tanuma_far', {title: 'From far away', way: ['abroad'], scenes: [
  {id: 'toll', t: 'Paid by the Metre', d: 'Kite string, they thought.', b: `
# toll
“{fee} ryō,” says the woman at the gate of {fromv}. She’s sold {jutsu} as kite string for years. By the metre.
> Unroll it => It’s written on the string, one sign per arm’s length. -> end ; teach:4
> Fly it => Up there it can be read much better, but by everybody. -> end ; botch:Now the whole valley knows it. You don’t.`}]});
```

### invention
A jutsu of your own (`src/invent.js`). The player chooses what it’s made of, what it looks like, what it’s for and its rank; then it takes years. Each year the player may work on it once, and that is one of these scenes. It never comes by itself. `stage` (needed) says when: `idea` (the first year), `trial` (it does something, not always what you want), `flaw` (it went wrong, or something’s missing), `proof` (the last test), `teach` (somebody learns it from you: `w: {T: 'pupil'}`). Every way out needs `work:` (1 to 3) or `slip:` (1 or 2); in `proof` `work:` means that it’s finished, in `teach` that the other one can do it. A `test:` gets harder with the rank by itself. The jutsu needs 4, 6, 8, 10 or 13 steps (D to S). Scenes with `when` and with people come before the others, none twice within 12 years, so every stage needs a few without either.

Words: `{idea}` (“a blade of wind”), `{aim}` (“to hit with”), `{nth}` (“third”, for the year), `{whose}` (who began it, or who invented it), and in `teach` `{jutsu}`, the name the player gave it. What the jutsu does comes from `NATURE`, `SHAPE` and `AIM` in `src/invent.js`: a new shape is one line there. The finished jutsu has three levels like the step of a path, and lies in `S.iv.made`; heirs find it in their tree.

```js
ENGINE.define('invention', 'riku_helps', {title: 'On the roof again', scenes: [
  {id: 'kite', stage: 'trial', t: 'Tied to a Kite', w: {M: 'mate'}, when: 'idea.wind/idea.thread', d: '{^M} says that it needs more string.', b: `
# roof @M
It’s the {nth} year with {idea}, and {M} has tied it to a kite. “{^aim},” {M.he} says, “it first has to come down again.” [tries.4:You’ve heard that one before.]
> Pull -> up / down ; test:perception|42
# up
It comes down exactly when you want it to. The kite doesn’t.
> Do it again => And again. The string holds. -> end ; work:3 ; bond:M+4
# down
It comes down on {M}.
> Untangle {M.him} => The knot in the middle: that’s the mistake. You keep the knot. -> end ; work:1 ; bond:M+3 ; hp-4
> Cut the string => Now nobody will ever know. -> end ; slip:1`},
  {id: 'drawer', stage: 'flaw', t: 'The Last Page', when: 'idea.left&idea.hurt', d: 'There’s a page you hadn’t seen.', b: `
# drawer
On the last page {whose} has written: “Not on the roof.”
> Go down to the yard => It works at once. You could have read that earlier. -> end ; work:2`},
  {id: 'pass', stage: 'teach', t: 'Your Turn', w: {T: 'pupil'}, d: 'You hold the string. {^T} does the rest.', b: `
# yard @T
“{jutsu},” says {T}, and lets go.
> Let go, too => It flies without you. That’s how it should be. -> end ; work:1 ; bond:T+6`}]});
```

### mentor and apart

A master takes you on (`src/apprentice.js`): at least five years, one visit a year, always because the player goes there. `nm` is how people speak of the master, `who` the person, `from` the first year in which they take anybody, `stat` what every year with them trains, `nature` what you need for it (may be left out), `tech` their technique. `a` and `b` are the two versions the player can make of it in the end: `{t: name, na, sh, aim}` with the words of `invention`. Seven scenes, one per `stage`: `ask`, `one`, `two`, `trial` (again next year if it goes wrong), `own`, `peer` (four years later or more), and `alone` for when the master has died in between. In all but `alone` the master is `w: {M: 'mentor'}`. `apart` is the scene for a war between the two of you, for all masters.

| Effect | What |
|---|---|
| `taken` | in `ask`: they take you |
| `way:a` `way:b` | which direction you lean in |
| `mastered` `failed` | the trial: you have the technique, or again next year |
| `own:a` `own:b` | your own version. It becomes a jutsu with three levels, and heirs find it |
| `peer:beat` `peer:heir` `peer:even` | you surpassed them, you carry the art on, or neither |
| `hidden` `pause` `leave` | in `apart`: you meet in secret, you wait, or you give up your master |

Conditions: `leans.a` (you went that way more often), `tried.1` (the trial has gone wrong before), `passed.x` (you have the technique already). Words: `{master}`, `{art}` (their technique), `{mine}` (your version).

**Your own students** can be cast in every scene: `student`, `changed` (knows something from you), `restless` (two years or more with you), `graduate`, `grown` (finished three years ago), `teaching` (old enough for a student), `oldstudent` (learned from the player's parent). `tie:P+5` moves the bond with them. `pupil:P own` (they made something new of it), `pupil:P left`, `pupil:P won` `pupil:P lost` (they fought you), `pupil:P line` (they teach somebody now), `pupil:P show` (they show an heir the parent's jutsu, `gives.x` asks whether they can). Words: `{theirs}` (what they made), `{small}` (whom they teach), `{parentart}` (what they can show).

### cloak

Years in Akatsuki (`src/cloak.js`), one visit a year. Four entries: `red` (the hunters), `blue` (you stand beside the host they come for), `statue` (you are the host), `peace` (Yahiko's side, and what becomes of `red` when somebody stops the hunt). `if` is the condition that makes a scene the next one, and `keep:` in the script marks it as told. A scene with a `host` belongs to one of the four hosts whose hunt can be played. Slots: `cellmate` is the partner, `quarry` the host, also when they're captured.

| Effect | What |
|---|---|
| `mate:kisame` `mates:+5` | who you walk with; the bond with them |
| `esteem:-5` | what the leader thinks of you, 0 to 100. A lie at 5 or less gets you thrown out |
| `catch` `nabbed` `missed` | the host is captured by you, is taken from you, or got away this time |
| `warned` `shield` `loose` | the host lives for good: you gave a warning, you stood in the way, or you cut the chain |
| `drain` | the host dies and the beast is in the statue. A capture nobody settles ends like this at New Year |
| `lead` `heads:konan` `reform` | you lead, somebody else does, nobody hunts any more |
| `crew:Sen` `crewtie:+5` `crewgone` | somebody you took in, the bond, they leave |
| `out:left` | you're out: `left`, `thrown` or `end` |
| `kept` `torn` | in `statue`: you still have your beast, or you don't |

Conditions: `open.kisame` (available for this), `mate.kisame`, `matehere`, `mateback`, `nomate`, `caught`, `nabbedone`, `hunting`, `guarding`, `crewed`, `gone.1` (years since you left), `never`. Word: `{crew}`.

### affair

What the clans of a village have with each other (`src/affairs.js`, texts in `src/affairs-scenes.js`). One scene a year, `if` makes a scene the next one (`keep:said…` marks it as over), three years of rest after an affair. Three clans are drawn for each: `w: {A: 'clan_a', B: 'clan_b', C: 'clan_c'}`, words `{clanA}` `{clanB}` `{clanC}`, `{wantA}` `{wantB}` `{wantC}`, `{hideA}` `{hideB}` `{hideC}` and `{chairname}` (who got the free chair).

`-> won / lost ; vote:chaira` counts hands (`chaira` `chairb` `chairosen`, explained by `AFFAIR.count(matter)`). Conditions: `friendof.a` `askround` (time for another visit). Effects: `clanbond:a+6` `clanowes:a|the well` (a favour) `clansore:b|your broken word` (a grudge, and favours of theirs are gone) `clansecret:c` `clanpact:a+b` `chairfor:a` (or `none`: Osen) `visited` `handwon:old` (`old` `sold` `kage` `a` `b` `c`) `villagemark:AA and BB …` (what stays in the village) `affairends:shared`: needed in every way out of the last scene.

A new affair needs its entry, a line in `CARD` (for the card) and one in `ALONE` (how it ends when nobody goes). Test: `tools/smoke-affairs.js`.

### hearth

The war at home (`src/warhome.js`, texts in `src/warhome-scenes.js`): one street behind the front. One evening every second year of a world war (every year in a short one), `rice` first, `home` when the war's over, the others in any order and never twice in a life. Roles: `street_r` (the rice shop) `street_p` (brings the letters) `street_u` (next door) `street_b` (their boy, 11) `street_f` (born in the enemy's village) `street_k` (the child from the cart).

Conditions: `street.3` `larder.3` (0 to 4, how the street gets on, how much there is to eat) `thiswar.cart` (this evening was in this war) `anotherwar` `lampreal` `returns`, and what became of it: the names in `FACT`, such as `cart_stayed` `bell_saved` `brick_back`. Effects: `street:+1` `larder:-1` `streetmark:a sentence` (stays on the War tab, heirs read it too) `streetend:together` (or `tired` `bitter`) `lessgrudge`. Words: `{enemyv}` `{town}` `{warname}` `{umbrella}`.

A new evening needs a line in `CARD`. Every year supply and morale of your fronts move by 3 for each step away from the middle. Test: `tools/smoke-warhome.js`.

### parley

The peace talks (`src/parley.js`, texts in `src/parley-scenes.js`): three days and two nights in a ferry house. A Kage gets there through the war council (signing ends the war), a jōnin in the last year of a world war if there's a reason to send them (`why()`; the war ends as it's told). `ferry` `kitchen` `names` `barrel` `paper` on five clicks of one year, `after` a letter four years later, for an heir too. Roles: `parley_envoy` `parley_guard` `parley_ferry`.

Three envoys, each needs something else on the sheet: `forlist` `forhill` `fortired` (table `WANT`). Conditions: `theysign` `almostthere` `farapart` `softline` `ahead` `behind` `believed.3` `satbefore` `sentthere` `sentby_street` (or `_friend` `_head` `_name`) `agreed.buffer_zone` (any line of `SHEET`) `wassigned` `unsigned` `theirletter`. Effects: `onsheet:trade` (also `nomoney` `noward`) `believe:+1` `crossout` `giveway` (until they'd sign) `sitdown` `sealit` `breakoff` `tablemark:a sentence` `coolgrudge:20`. Words: `{foev}` `{theirkage}` `{homekage}` `{thehill}` `{thatwar}` `{lostone}` `{soreline}` `{sheet:borders}`.

`score()` decides, without dice: how the war stands, minus what you demand, plus trust, plus what the envoy needs. The terms themselves and the treaty stay in `war-peace.js`. Test: `tools/smoke-parley.js`.

### house

Evenings in the clan hall (`src/house.js`), at most every second year, or the year after for a scene with `hot: true`. Two entries: `table` (one life) and `later` (what an heir finds). `if` is the condition that makes a scene the next one, and `keep:` marks it as told. Slots: `seat_el` `seat_main` `seat_br` `seat_yt` are the four who speak for the elders, the main family, the branch and the young ones; `seat_rebel` would leave, `seat_stays` would not.

`-> yes / no ; vote:open` decides by counting hands, never by dice. The button shows the count beforehand, and `HOUSE.tally(matter)` explains it. Matters: `open` (the scrolls) `match` (the marriage) `me` `eldest` `cousin` `blood` (who follows) `terms` (a settlement) `home` (bringing the others back). What counts: trust, promises, grudges, friends, who may read the scrolls, and every house you married into.

| Effect | What |
|---|---|
| `voice:br+6` `voice:all+3` | somebody trusts you more or less (`el` `main` `br` `yt` `rebel` `stays` `all`) |
| `wrong:br-main\|the scroll` `wrong:br-you\|…` | a grudge, with its reason. Heirs inherit it |
| `amends:br` `amends:old` | their grudges end; `old`: those against your parent |
| `friends:br+yt` | the two pull each other along in every vote |
| `vow:br` `vowkept:br` `vowbroken:br` | a promise. `old`: one of your parent's |
| `calls` | one of the two visits before a vote is used |
| `scrolls:open` `scrolls:shut` `hand` | who may read (one shelf more or less in the library), a second hand for the branch |
| `married` `jilted` | the clan that asked gets a cushion, or goes home offended |
| `follows:you` `follows:br` `heirsit` | who comes after; `heirsit`: your own child |
| `uprising` `truce` `falls:rebel` | war in the clan, its end, a death in it. A war nobody goes to ends in a division |
| `divide` `reunite` | two clans, one clan |

Conditions: `law.open` `sore.br` (a grudge against you) `likes.main` `rebel.br` `evening` (time for a visit) `bitter` (two grudges) `clanwar` `parted.2` (divided for so many years) `carries.blame` `carries.promise` `carries.split` (left by a parent) `oldhead` `mayrun` `wedin` `heirless`. Words: `{headname}` `{house}` (who asks for the marriage) `{split}` `{wish:el}` `{childname}` `{oldwrong}` `{parentname}`.

### lineage

Your family across the generations (`src/lineage.js`), one evening a year. Entries about one child: `wish` (7 to 12), `turn` (13 to 17), `work` (18 to 24), `door` (grown up; slot `child`). Every child has one of seven wishes: `healer` `maker` `quiet` `road` `blade` `seat` `mask`. What you miss is decided without you. Entries for heirs, once a life, at most every second year: `kept` (what the last one left) and `third` (what is left of it one generation later). `if` makes a scene the next one, `hot: true` puts it first. Slots: `child` `creditor` (your parent promised them something) `oldfriend` `avenger` `elderone` (your retired parent).

| Effect | What |
|---|---|
| `calling:wish` `calling:road` `wishes:road` | the child begins its life's work (its own wish, or something else); it wants something else now |
| `stands:with` `stands:alone` `stands:against` | how it was decided. `against` and little trust: the child doesn't come home |
| `notes:cup` | remembered about this child, `noted.cup` asks for it |
| `mark:peace` `unmark:open` | the family carries it on, with the name of who did it |
| `wordkept:yes` `treaties:+20` `foetrust:+20` | your parent's promise, the village that knew your parent, the avenger |
| `says:…` | what people will say about your parent, `{saying}` |
| `learnnew` | you learn what the child made |

Conditions: `wants.road` `calling.road` `stood.against` `noted.cup` `doors.1` `hasnew` for the child; `dreamt.any` (your own wish as a child) `forewas.kage` (`head` `dead` `living`) `owes` `avenged` `handshake` for heirs; `marked.peace` `markedby.peace` (a parent did it) `markedlong.peace` (a grandparent). Words: `{ancestor}` `{grandancestor}` `{promise}` `{treaty}` `{fallen}` `{dream}` `{saying}` `{callname}` `{marker:peace}` `{newjutsu}` `{oldjutsu}`.

A jutsu of the family can change once per life: `INVENT.vary(id, 'na'|'sh'|'aim', value)`. `q.of` is what it came from, `q.to` who learned it from whom, and `INVENT.trace(q)` tells it as a sentence.

### training
A few months away, a journey of one to three years with a master of the series, or the moment when something clicks (`src/training.js`). The training itself is no scene: it’s the plan of the year, with a result in the year’s reports on Life. These scenes never come by themselves. `stage` (needed) says when: `trip` (a short trip; say what it’s for with `when: focus.X`), `leave` (the first morning with the master), `road` (one a year on the road), `back` (coming home), `spark` (something clicks). In `leave`, `road` and `back` the slot `{T: 'guide'}` is the master; `when: guided.NAME` makes it a scene with exactly this one, and then it comes first.

Every scene of a `trip`, a `road` or a `spark` needs a choice with `grow:1` to `grow:3`. What grows is what the trip was for, or what this master is good at. A choice with `turnback` ends the journey, and with `letterhome` the people at home forgive you more easily.

Words: `{roadtime}` (“two years”: how long the journey is).

```js
ENGINE.define('training', 'riku_kites', {title: 'Kites on the coast', scenes: [
  {id: 'wind', stage: 'trip', t: 'Forty Kites at Once', when: 'focus.nature', d: 'Riku’s uncle needs somebody who can hold strings.', b: `
# beach
Each string pulls in another direction. “There’s only ONE wind,” says the uncle. “You’ve got forty opinions about it.”
> Let go of thirty-nine => With the last one you feel it: where it comes from, and where it wants to go. -> end ; grow:3
> Hold on to all of them => For a moment your feet aren’t on the ground any more. For quite a long moment. -> end ; grow:2 ; happy+4`},
  {id: 'string', stage: 'road', t: 'The Same String', when: 'roadyear.2', w: {T: 'guide'}, d: '{^T} has bought a kite.', b: `
# dune @T
“In {roadtime} I’ve never seen you do anything for no reason at all,” says {T} and gives you the string.
> Fly the kite => Until it’s dark. The next morning everything’s easier. -> end ; grow:3 ; bond:T+4
> Ask what you’re supposed to learn from it => {^T} sighs so deeply that the kite climbs. -> end ; grow:2 ; bond:T+2`}]});
```

Who takes the player along comes from the bonds: people of tier A or S they’ve met, at least six years older. What a master is good at is `WHAT` in `src/training.js`, and the years in which the series needs them somewhere else are `ELSE`.

### legend
The story of an S-rank jutsu (`src/legend.js`). A life has few places for them: one as a jōnin, a second from age 26 with reputation 300, three as Kage or from age 34 with reputation 700. The player chooses, then plays one chapter a year. It never comes by itself. `techs`: the jutsu (the first one is the one you learn; they share one place). `text` says what it is, `who` who can do it. `only`: whom it’s for at all, everybody else never sees it. `when`: what you need before you begin, and `lack` says so in words. `toll`: what the price costs in lives nobody plays.

`stage` (needed) is the chapter: `why` (why you want it), `who` (somebody who can do it), `price`, `test`, and `after` (what comes of it; may be left out). Every chapter needs at least one scene that always fits: no `when`, `w`, `yr` or `a`. Scenes with people, years and conditions are preferred when they fit. Every `test` needs one way out with `learnt` (you can do it) and one with `flunk` (next year again, and a little easier). `flop` is true when a test has failed before.

An S-rank jutsu without a story takes two lessons in two different years. The first one is a `lesson` with `way: ['first']`: it’s only a beginning, so it needs neither `teach:` nor `botch:`. The second one is an ordinary lesson; `when: 'jrank.S'` makes one for these alone, and its tests are harder by themselves. To give a jutsu a story, define a `legend` for it; nothing else has to change.

```js
ENGINE.define('legend', 'old_wind', {title: 'The Wind’s Own Name', icon: '🎐', techs: ['lib_wind_vacuum_sphere'], text: 'The wind has a name. If you call it, it comes.', who: 'Riku’s grandmother, on good days', only: 'village.konoha', when: 'stat.perception.40', lack: 'you need perception 40', toll: ['happy-4'], scenes: [
  {id: 'hat', stage: 'why', t: 'The Hat', d: 'It’s gone.', b: `
# hill
The wind has taken your hat. You shout after it, and you notice that you don’t know what it’s called.
> Run after the hat => It’s in the next country by now. -> end ; happy-1`},
  {id: 'granny', stage: 'who', t: 'On Good Days', d: 'Today is one.', b: `
# porch
“I’m not telling you,” says the old woman. “But I can hum it.”
> Hum along => A shutter opens by itself. -> end ; happy+2`},
  {id: 'quiet', stage: 'price', t: 'Very Quiet', d: 'It wants something in return.', b: `
# room
It takes your whistle. You purse your lips, and there’s only air.
> Let it have it => You’ll never whistle again. It can now. -> end ; happy-4`},
  {id: 'call', stage: 'test', t: 'Call It', d: 'Once, and loudly.', b: `
# hill
[flop:It’s the same hill as last year.|A hill, no trees.] You take a breath.
> Call -> comes / still ; test:willpower|60
# comes
It comes, and it’s wearing your hat.
> Say thank you => It bows. The hill is a bit shorter now. -> end ; learnt
# still
Not a leaf moves.
> Go home => You had the second half wrong. -> end ; flunk ; happy-1`}]});
ENGINE.define('lesson', 'tanuma_first', {title: 'Only the string', way: ['first'], scenes: [
  {id: 'string', t: 'Only the String', d: 'The kite comes next year.', b: `
# yard
You get the string. {^jutsu}, they say, begins with the knot.
> Tie it => Three hundred knots by winter, and one of them’s right. -> end ; happy+1`}]});
```

### event
Scenes on their own, without an order: small pieces that find their moment by their conditions. See section 6. `when` counts for all of them.

### summit, seat and term

The table of the five Kage (`src/summit.js`). A summit is called because of a quarrel at step 3 or 4 (`src/quarrel.js`), or by the player as Kage from step 2 on, never twice within 8 years. While it's called, the ladder stands still. If nobody plays it, it's settled in one line at New Year.

**What moves the Kage is what is said.** There are no dice at the table. Every Kage has a number from -3 (on the way out) to 3 (with you), and the strip above the text shows it as a word. An argument they like moves them up, one they hate moves them down, and each argument works once. The opponent signs from 1 on, and at least two others have to be at 0 or better.

`seat`, one per Kage, id is the character without `char_` (`src/summit-kage.js`):

| Field | What |
|---|---|
| `nm!` | how people speak of them: `'Gaara'`, `'the Third Raikage'` |
| `likes!` `hates!` | arguments: `proof` `truth` `people` `gold` `steel` `past` `joke` `quiet` |
| `yes!` `no!` | the answer to each argument in `likes` and in `hates`; `shrug!` is the answer to all the others |
| `aim!` `never!` | the `term` they want, and the one they'll never sign; `aimx!` and `nope!` are the lines for these |
| `x!` `open!` `talk!` `hint!` | how they sit there, their first sentence, how they argue, what others know about them |
| `out!` `sign!` `dirt!` | how they leave, how they sign, what's in the folder about them |
| `any` | 1: for Kage nobody has written about |

In these lines only `{n}` `{he}` `{him}` `{his}` `{himself}` `{victim}` `{spot}` work, with `^` for a capital letter.

`term`, a line in the treaty: `title!`, `icon!`, `x!` (what it says), `price!` (what it costs you), `fx` (every year while the player is Kage).

`summit`: `title!`, `icon`, `role!` (`kage` `envoy` `guard` `spy` `iron`), `scenes!`. `iron` is the summit of the year 79: the same table, another question. The envoy, the guard and the spy are told once in a life; the Kage can sit there again.

```js
ENGINE.pack('one more line for the paper', {term: {
  bridge: {title: 'The bridge', icon: '🌉', x: 'Both villages build the bridge at {spot}, one from each side.', price: 'It has to meet in the middle.'}}});
```

The seats have letters: `F` the opponent, `A` `B` `C` the others, `L` your own Kage when you aren't it, `X` the one you visited last, `D` the one the folder is about.

| Condition | True when |
|---|---|
| `site.ship` | where it takes place: `monastery` `ship` `fort` |
| `nightwalk` `unseen.A` | there's time for another visit; you haven't visited this one |
| `say.proof` | you've got this argument in your hand now (also `say.favour`) |
| `lean.F.1` `lean.F.m1` | this Kage is at 1 (at -1) or better |
| `offer.2` `dealt` `heard.1` | there's a second line to offer; something's in the paper; somebody answered |
| `remembers.F` | this Kage remembers you |
| `trouble.walk` | what goes wrong at noon: `coin` (you bought or forced a vote) `knife` (the quarrel was somebody else's work) `walk` `bridge` |
| `came.treaty` | how it ended: `treaty` `thin` `broken` `war` |
| `facts.lie` | `bought` `folder` `lie` `talking` `danzo` (he wears the eye) `danzo_here` |
| `treaty` `treaty.students` `tornup` `owing` | later: your village has a treaty (about this); one was broken lately; you owe a Kage a promise |

| Effect | What |
|---|---|
| `visit:A` `argue:truth` `argue:own` | go to somebody at night; use an argument, or let your Kage use their own |
| `sway:F+1` `sway:all-1` `foil:all` `foil:F` | move somebody; an attack was stopped, and they remember it |
| `grant:A` `offer:1` `strike` `paper` | promise them their line; put the first one offered into the paper; cross one out; let the clerks write a sensible one |
| `bribe` `folder:use` `folder:burn` | pay the one you're visiting; blackmail, or don't |
| `hush` `blame` | you hid something, and it can come out years later; you said it openly |
| `turn` `settle` | a new page, nobody reacts; sign, or don't |
| `escapes` `allied` | the year 79 only: Danzō leaves; the five hands on the table |
| `honour` `renege` | keep or break the promise that `owing` is about |

| Word | What |
|---|---|
| `{seat:F}` `{seat:F.his}` `{seat:F.v}` `{seat:F.addr}` | the name, a pronoun, the village, how you'd speak to them |
| `{look:F}` `{opens:F}` `{talks:F}` `{wants:F}` `{hint:F}` `{never:F}` `{leaves:F}` `{signs:F}` `{dirt:F}` | the lines of their seat |
| `{memo:F}` | what they remember of you |
| `{heard:1}` | the first answer to what was just said, up to `{heard:4}` |
| `{proofline}` | what the proof shows |
| `{term:F}` `{term:1}` `{termx:1}` `{price:1}` `{deal}` | the line they want; the first one on offer, its text and price; all that's in the paper |
| `{undersign:F}` | how they sign, or don't |
| `{site}` | where it is |
| `{debtor}` `{debt}` `{partnerv}` | later: whom you promised something, and what; the village of the treaty |

A kind of your own can have `enter(m)` (called when a scene of it begins, also in the inspector) and `head(v)` (html above the text), as this one does.

## 9. Building blocks

`rule`: a condition with a name. `act`: effects with a name. `part`: lines of script with a name. `$1` `$2` are what you hand over: `rule` after dots, `act` and `part` after spaces.

```js
ENGINE.pack('blocks', {
  rule: {respected: {if: 'rep.40/rank.jonin/head', say: 'being respected'}, old_friend: {if: '$1.bond.60&$1.age.18&age.18'}},
  act: {thank: {fx: ['bond:$1+5', '?respected? rep+1', 'mem:$1={S} said thank you, and it sounded real.']}},
  part: {weather: {b: `
[mix:It’s raining.|The wind is up to something.|The sun is out, and nobody trusts it.]
> Talk about the weather => {^$1} looks at the sky, then at you. “Yes,” says {$1}. “Weather.” -> end ; happy+1`}},
  event: {bench: {title: 'On the bench', scenes: [{t: 'The Bench', w: {M: 'mate'}, a: [10, 90], again: 4, chance: 0.3, mood: 'soft', weight: [['hurt', 20], ['old_friend.M', 'x1.5']], d: 'There is room for two.', b: `
# bench @M
{^M} moves over. [seq:The bench creaks.|The bench creaks, as always.|You both know which end creaks.]
> Say thank you => It was overdue. -> end ; act:thank M
+ weather M`}]}}});
```

## 10. Heirs

`line:key=text`, changes of the world and deeds go on for ever: the parent of today is `forebear` tomorrow (`did.forebear.robbed.any`), and the village still talks. Whoever remembered your parent (`mem:`, `tell:`) can be asked for with `knew.PERSON`. Reasons with `inherit` pass on, and names given with `as:` if they belong to a person of the series.

```js
ENGINE.define('story', 'kite_heir', {title: 'The Old String', when: 'gen.2&memory.quiet', w: {R: 'riku_tanuma'}, chapters: [
  {id: 'string', t: 'The Old String', a: [8, 30], d: 'Riku has kept something for you.', b: `
# roof @R
[knew.riku_tanuma:“You’ve got {lineby:quiet}’s ears,” says {R}.|“I knew your people,” says {R}.] “Do you know what they say about them? {line:quiet}”
> Take the string => It still smells of rain. -> end ; item:Old string=It has been over the wall. ; happy+5`}]});
```

## 11. New words and new kinds

Only when no existing word will do. These need code, a few lines each.

```js
ENGINE.condition('rainy', {args: 'int', say: a => 'rain in at least ' + a[0] + ' of 10 years', fn: a => ENGINE.roll('rain' + curYear()) * 10 < +a[0]});
ENGINE.effect('soak', {args: 'int', fn: a => { S.health = Math.max(1, S.health - a); return '🌧️ Wet through'; }});
ENGINE.word('weather', {fn: () => ENGINE.test('rainy.5') ? 'rain' : 'sun'});
ENGINE.PERSON.elder = {args: '', fn: p => p.age >= 60};
ENGINE.kind('festival', {title: 'A festival', icon: '🏮', order: 90, chance: 1,
  fields: {title: 'str!', year: 'int!', fx: 'fx', scenes: 'scenes!'},
  scenes: en => en.data.scenes, label: m => m.en.data.title,
  block: en => curYear() === en.data.year ? '' : 'only in year ' + en.data.year,
  year: (en, e, y) => { if (y === en.data.year) log('🏮 ' + en.data.title + '.', 'info'); }});
ENGINE.define('festival', 'lanterns', {title: 'The Night of the Lanterns', year: 70, scenes: [{t: 'Lanterns', w: {K: 'leader'}, when: 'rainy.10', d: 'There is {weather}, of course.', b: `
# street @K
{^K} is holding an umbrella over a lantern, and not over {K.himself}. [K.elder:At that age, too.]
> Hold another one => Two dry lanterns. Two wet people. -> end ; soak:2 ; happy+4`}]});
```

- **Arguments** (`args`), after dots or the colon: `int` `word` `rest`, and names: `clan` `village` `person` `blood` `tech` `stat` `rank` `crisis` `beast` `world` or any kind. `?` means may be left out. In effects also `person=text`, `blood+int`.
- **Fields**: `str` `text` `int` `num` `share` `bool` `map` `list` `years` `ages` `cond` `fx` `weights` `scene` `scenes` `any` `enum:a|b`, all names from above, `list:` in front of any of them, `!` for needed, `{t: type, d: default}` for a default. Your own with `ENGINE.type(name, fn(value, c))`; `c.bad(text)` reports.
- **What a kind can have**: `title` `icon` `order` (set up and asked in this order) `fields` `scene` (more fields for its scenes) `env(en, env)` (more words its scripts know) `check(en, bad, env)` `setup(en)` `scenes(en)` `skip(m, e)` (a quick no for the planner) `block(en, m, e)` (reason why not, or `''`) `label(m)` `chance` `pr` `big` `played(m, e, y)` `missed(m, e, y)` `year(en, e, y)` `heir(en, old, new)`.
- **Asking from code**: `ENGINE.test(cond)` `ENGINE.run([effects])` `ENGINE.deeds.find({a, v, b, since, until, p, known, limit})` `ENGINE.whys(person)` `ENGINE.fate.tension()` `ENGINE.roll(key)`: always the same number for the same life and key. Never use `Math.random` for a decision of the engine.
- **State**: `ENGINE.state()` is `S.en`. Keep small things there under a name of your own.
- **Another system that wants something from the year**: `ENGINE.source(id, {title, cards(), big(year), rows()})`. See `src/engine-inspect.js`: episodes, Kurama, the Minato family, the written books, wars and historical events are connected like this.
- **Errors**: never swallow one in silence. In `src/`, `catch(e)` reports to the inspector by itself; `catch(_)` stays quiet on purpose.

## 12. Tools

- `node tools/engine-play.js` checks everything, plays each scene in many lives through every choice, and lives whole lives. It reports: entries left out, scenes nobody can get to, choices nobody ever sees, tries that nearly always or never work (by the real chance, the one on the button), paths nobody can finish, scenes that crowd out others, scenes that never come and why, repetition. `--with FILE` adds a file that isn't built in yet, `--lives 200` `--plays 100` for more, `--clan uchiha`. Ends with 1 when something is broken.
- `?debug=1`: “This year” (what the planner has), “Time line” (tension, what was drawn, what almost was), “Content” (tap a scene: every reason for and against, and “Look inside”, which plays it on a copy of this life), “World”, “Errors”.
- `node -r ./tools/smoke-shim.js tools/smoke-engine.js index.html`: the engine's own tests, this guide included.

## 13. Before you hand it in

- Funny, warm, exact, plain English, short lines. Nothing copied from the source material. Nothing from Boruto.
- Children stay children. Teens only with teens, and innocent. Never an adult with a minor. Adults: fade to black.
- Every scene can be survived and finished; every choice gets an answer.
- Play it once with `?debug=1` on a narrow screen.
