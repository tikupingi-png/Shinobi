# Character stories: what's there, what's missing

A working list, taken from the code and the data (`quests/*.json`, `src/charquests*.js`), not from older docs.
**Done** = a story of its own: several chapters, real conversations, choices that change the end, an ending or event of its own.
**Thin** = only one short old quest (250 to 650 words), usually "save X", or a village quest that X happens to be in.
**Missing** = can be met, may be in events, families or duo jutsu, but has no story.

## Done (16)

| who | where |
|---|---|
| Minato, Kakashi, Obito, Shisui, Fugaku, Itachi, Tobirama, Hanzō, Kitsuchi, Killer B, Tsunade | `quests/story-*.json`, each with an event |
| Naruto: The Boy Who Counts Lanterns (Konoha, 67–75) | `src/charquests1.js` |
| Gaara: Good Night (Suna, 67–80 and later), with Ten Steps from Gaara as a side story | `quests/story-gaara_kazekage.json`, `src/charquests1.js` |
| Haku, with Zabuza: The Boy Who Wanted to Be Useful (Kiri, 67–75) | `src/charquests2.js` |
| Madara: The Middle of the River (−12 to 2), Izuna: I Say You’re Wrong (−12 to −2), Naori: Again (−15 to 34), Kawarama: Ready or Not (−21 to 34), Itama: The Bigger Half (−19 to 34), Hashirama: No Helping (−19 to 34), Mito: Later (−19 to 40) | `quests/story-*.json` |
| Kushina: Tomato (Konoha, 45–71) | `quests/story-kushina_uzumaki.json` |
| Sakumo: Only Borrowed (Konoha, 36–75, event Year 55) | `quests/story-sakumo_hatake.json`, `src/crisis-whitefang.js` |
| Sasori, with Chiyo: Who Lets Go First (Suna, 48–90, event Year 57) | `quests/story-sasori.json`, `src/crisis-redsand.js` |
| Rock Lee: The Right Way Up (Konoha, 68–95, event Year 75) | `quests/story-rock_lee.json`, `src/crisis-forest.js` |
| Hinata: Snail Post (Konoha, 67–95, event Year 79) | `quests/story-hinata_hyuga.json`, `src/crisis-pain.js` |
| Shikamaru, with Asuma: Thirty-Nine Pieces (Konoha, 67–95, event Year 78) | `quests/story-shikamaru_nara.json`, `src/crisis-bounty.js` |
| A (Fourth Raikage): Please Use the Door (Kumo, 52–94, event Year 59) | `quests/story-a_yotsuki.json`, `src/crisis-keyhole.js` |
| Mei Terumī: Who’s the Coldest One Here? (Kiri, 54–94, event Year 76), with Ao and Chōjūrō | `quests/story-mei_terumi.json`, `src/crisis-kettle.js` |
| Ōnoki, with Deidara: What Does It Weigh? (Iwa, 62–95, event Year 78) | `quests/story-onoki_tsuchikage.json`, `src/crisis-loud.js` |
| Kisame: Three Sentences, One Lie (Kiri, 54–93, event Year 79) | `quests/story-kisame_hoshigaki.json`, `src/crisis-fourth.js` |
| Rin: And You? (Konoha, 54–95, event Year 60) | `quests/story-rin_nohara.json`, `src/crisis-quiet.js` |
| Temari & Kankurō: That’s Everybody (Suna, 66–97, event Year 76) | `quests/story-temari_kazekage.json`, `src/crisis-vigil.js` |
| Kabuto: The White Card (Konoha, 61–97, event Year 68) | `quests/story-kabuto_yakushi.json`, `src/crisis-blank.js` |
| Yugito: Ten Minutes (Kumo, 55–99, event Year 78) | `quests/story-yugito_nii.json`, `src/crisis-twodoors.js` |
| Iruka: Please Excuse Iruka (Konoha, 57–99, event Year 73) | `quests/story-iruka_umino.json`, `src/crisis-mill.js` |
| Hiruzen and Danzō: I Was Just About To (Konoha, 14–99, event Year 64) | `quests/story-hiruzen_sarutobi.json`, `src/crisis-shortway.js` |
| Kurenai: One Thing Wrong (Konoha, 53–90, event Year 77) | `quests/story-kurenai_yuhi.json`, `src/crisis-wetpaint.js` |
| Madara: One Falcon, Two Nests (Warring States, −18 to 1) | `src/charquests2.js` |
| Jiraiya: Page One Is Always Bad (Konoha, 44–90) | `src/charquests2.js` |

Itachi has a second event since 31 December: `src/crisis-procession.js`, Konoha Year 66 (the Daimyō’s escort, the masked man, the Sharingan). Chapter 4 of his book follows it. A third one, with Shisui: `src/crisis-blindside.js`, Konoha Year 67 (Mukai Kohinata).

## Next, in this order

1. **Batch 2** is done, Kushina (“Tomato”) was the last one. So are the founders' books, Mito was the last of those.
2. **Batch 3:** Sakumo (“Only Borrowed”), Sasori with Chiyo (“Who Lets Go First”), Rock Lee (“The Right Way Up”), Hinata (“Snail Post”) and Neji (“One Degree”) are done.
3. **Batch 4 (done):** Shikamaru with Asuma (“Thirty-Nine Pieces”), A (“Please Use the Door”), Mei (“Who’s the Coldest One Here?”), Ōnoki with Deidara (“What Does It Weigh?”) and Kisame (“Three Sentences, One Lie”)
4. **Batch 5 (next):** Rin (“And You?”) and Temari & Kankurō (“That’s Everybody”), Kabuto (“The White Card”), Yugito (“Ten Minutes”), Iruka (“Please Excuse Iruka”), Hiruzen and Danzō (“I Was Just About To”) and Kurenai (“One Thing Wrong”) are done. Next: Kimimaro
5. **After that:** Kimimaro, Karin and Suigetsu, Pakura, Rasa, Mū, Yamato, Anko, and the rest of the lists below

Sakura: on hold, by the owner's wish. Don't build it until they ask.

## Thin (33)

- **Konoha:** Kagami, Nawaki, Dan, Hizashi, Hayate, Asuma, Shikaku and Inoichi (Orochimaru is done: “Good Question”)
- **Warring States:** Butsuma, Tajima, Ashina
- **Suna:** Rasa, Pakura (Chiyo and the Third Kazekage have big parts in Sasori's book)
- **Kiri:** Gengetsu, Mangetsu, Kimimaro
- **Iwa, Kumo, Ame:** Mū, Third Raikage (Nagato and Konan are done)

(Yahiko has an old quest as well. By the user's wish his death gets no event.)

## Missing (43)

- **Konoha:** Sakura, Chōji, Ino, Kiba, Shino, Yamato, Anko, Ibiki, Konohamaru, Mikoto, Izumi, Hiashi, Chōza, Shibi, Tsume, Hana, Yakumo, Homura and Koharu
- **Suna:** Baki, Maki, Yashamaru
- **Kiri:** Suigetsu, Yagura, Utakata, Ao, Chōjūrō
- **Iwa:** Kurotsuchi, Akatsuchi, Rōshi, Han, Gari
- **Kumo:** Darui, Samui, Omoi, Karui, C, Mabui
- **Without a village:** Karin, Hidan, Kakuzu, Jūzō

(Might Guy has his ten chapters. The S-rank story of the Eight Gates has to fit to them when it comes.)

## Rules for the next ones

- Find one thing that only this story has (a falcon, a line on a roof, a blank page), and hang the chapters on it. Look at the five above so that nothing comes twice.
- The first chapter gets `asks:99`: whoever says "later" a few times mustn't lose the whole story.
- Don't use `kill:` on somebody who's in the scene (`w`) before the very last choice: the scene breaks off as soon as they're dead.
- Something said with `q:word=` is only there if that choice was made: write `[q.word:{q:word}|something else]`.
- Test: `tools/smoke-charquests1.js` plays every ending, and 20 whole lives for each story.
