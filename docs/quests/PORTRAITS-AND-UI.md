# Shindai Quest Selection UI & Real Portrait System

This specification defines the mobile-first (**390×844**) **Quest Board (Quest Selection)** and **Quest Journal** UI, the **Real Character Portrait & Era Banner system**, fallback crests, the **Portrait Asset Manifest** for Lum's batched art pipeline, and the canonical **Quest Object Data Schema** used across all 7 playable timelines.

---

## 1. Design Goals & Mobile-First Layout (390×844)

- **Instant visual recognition:** When a player opens the Quest Board or Quest Journal, every character or mentor quest shows a **real portrait** of the quest giver (for example, `portraits/tobirama-kage.png` on a Tobirama mission, `portraits/shisui-anbu.png` on a Shisui mission, `portraits/tsunade-war.png` on a Tsunade mission). Non-character village, clan, world, or war quests display an **era/landmark/faction banner** (`portraits/banners/<id>.png`).
- **Thumb-friendly on 390×844:** Single-column stacked cards with `12px` horizontal page padding (`366px` card width), minimum `44px` tap targets, sticky category filter pills at top (`All`, `Available`, `Character`, `Main`, `Clan/Village`, `World/War`, `Locked`, `Completed`), and zero horizontal overflow.
- **Zero spoilers:** Locked quests show actionable prerequisites (e.g., *"Reach Age 10"*, *"Meet Shisui Uchiha"*, *"Finish Quest #06"*) and never reveal hidden twists or secret mid-quest awakenings.

---

## 2. Quest Selection Card Anatomy (390×844)

```text
┌──────────────────────────────────────────────────────────┐
│ ┌──────────┐  [CHARACTER · 3/10]           [GOLD SCROLL] │
│ │          │  The River Watch                            │
│ │ 76×92px  │  Tobirama Senju · Trusted Mentor (+42)      │
│ │ Portrait │  📍 Naka River Crossing · ⚡ 15 Energy       │
│ │ [Rank]   │  ─────────────────────────────────────────  │
│ └──────────┘  🎁 45 QC · 180 XP · 900 Ryō · ✦ Technique  │
│ [Status: Alive] [Req: Age 10+ ✓] [Era: KY -18..-4 ✓]     │
└──────────────────────────────────────────────────────────┘
```

### Exact Dimensions & Styling Tokens
| Element | Spec | Notes |
| --- | --- | --- |
| **Card container** | `width: 100%` (`366px` at 390px viewport), `min-height: 124px`, `border-radius: 12px`, `padding: 10px`, `gap: 10px` | Dark ink card (`#151821`) with subtle era-tinted top/left accent border (`1.5px`). |
| **Character Portrait Frame** | `76×92px` (approx `5:6` portrait ratio), `border-radius: 9px`, `object-fit: cover; object-position: 50% 18%` | Framed with rank/tier border: Gold (`#d8a94b`) for Main/Flagship, Crimson (`#c94a4a`) for War/Uchiha/Awakening, Jade (`#4ca87a`) for Clan/Senju/Medical, Slate (`#6d7a94`) for Side/Job. |
| **Landmark/Faction Banner Frame** | `76×92px` cropped square-tall thumbnail on list view; expands to full-width `346×128px` (`16:6`) hero banner inside the Quest Detail modal | Used when `giverId` is `null` (world, war front, village, or neutral landmark quests). |
| **Rank / Difficulty Badge** | `20×20px` pill overlaid at portrait bottom-right (`D`, `C`, `B`, `A`, `S`, or `★` for Awakening/Turning Point) | Uses Shindai's existing rank color tokens. |
| **Availability Scroll Chip** | Top-right badge: **Gold Scroll** (`📜 Ready`) when all prereqs pass; **Gray Scroll** (`🔒 Locked`) when known & locked; **Teal Seal** (`▶ Active`) when in progress; **Jade Check** (`✓ Resolved`) in Journal history | Matches world map scroll markers so map and journal stay synchronized. |
| **Questline & Step Tag** | Compact uppercase pill above title, e.g. `TOBIRAMA · 3/10` or `MAIN ARC · 4/12` | Shows exact sub-quest progress within a 5–10 part character arc. |
| **Giver + Relationship Line** | `<Giver Name> · <Relationship Tier> (<Score>)` + status dot | Status indicator: green dot = Alive & reachable; amber dot = Rival/Hostile or Injured; purple dot = Captured/Missing; gray candle `🕯️` = Deceased (memory/letter/aftermath quest only). |
| **Location & Cost Line** | `📍 <Landmark/Tile>` + `⚡ <Energy>` + travel indicator if off-tile | Tapping the location chip highlights the tile on the map without auto-claiming it. |
| **Reward Preview Strip** | `QC` (Quest Credits), `XP`, `Ryō`, plus icon chips: `✦ Technique`, `⚡ Awakening Eligible`, `🤝 Ally`, `🛡️ Buff/Passive`, `📜 Item` | Secret awakenings show only a subtle `✦ Special Outcome` hint or stay hidden until triggered mid-quest. |
| **Prerequisite Chips (Locked)** | Bottom wrap row of compact pills: green `✓` for met, muted red/gray `✗` for unmet | Actionable only: age, rank, era year window, met character, prior quest ID, or relationship floor. |

### Quest Detail & Active Decision Modal
- Tapping any quest card opens a **full-width modal** (`max-width: 374px`) with:
  1. **Hero Portrait / Banner Header:** `112×136px` crisp portrait on the left (or `350×130px` wide banner for non-character quests) with an era-tinted vignette, giver title, current canon/save status, and quote/hook line.
  2. **Scene Narration & Live State:** Current beat text, witnesses present, and active injuries/buffs.
  3. **Consequential Decision Buttons:** 2–4 choices per beat (5–10 beats across the quest), each `min-height: 48px`, clearly tagging stat/skill checks or relationship stakes when appropriate without spoiling hidden twists.
  4. **Mid-Quest Awakening Interruption Overlay:** When a mid-quest awakening triggers (e.g., Sharingan awakening during Shisui's Root/ANBU ambush), the modal transitions into a crimson/gold awakening card with bespoke flavor text (*"it feels like thousands of small animals crawling behind your eyes..."*), unlocks the ability immediately in `S`, and dynamically adds or replaces the next scene's choices!

---

## 3. Dynamic Portrait Rules & Era Variants

Many canon characters span multiple decades in Shindai's `TL` calendar (KY -30 through KY 80+). The UI resolves a quest's portrait through `resolveQuestPortrait(quest, S)`:

1. **Explicit Quest Override:** If `quest.portrait` names a specific era variant (e.g., `portraits/kakashi-anbu.png`), use it.
2. **Dynamic Age/Role Resolver:** If `quest.portrait` uses a base ID (e.g., `portraits/hiruzen.png`) and `portraitVariants` are defined, resolve by `curYear()` and world-state flags:
   - **Hiruzen Sarutobi (`char_hiruzen_sarutobi`, KY 5–74):** `hiruzen-young.png` (age < 25, Founding/WW1), `hiruzen-prime.png` (age 25–54, WW1–WW3), `hiruzen-kage.png` (age 55+, Massacre/Naruto era).
   - **Tobirama Senju (`char_tobirama_senju`, KY -26–32):** `tobirama-ws.png` (KY < 0, Warring States armor), `tobirama-kage.png` (KY >= 0, Konoha forehead protector / Second Hokage fur-collar armor).
   - **Hashirama Senju (`char_hashirama_senju`, KY -30–26):** `hashirama-ws.png` (KY < 0), `hashirama-kage.png` (KY >= 0).
   - **Madara Uchiha (`char_madara_uchiha`, KY -30–1+):** `madara-ws.png` (KY < 0), `madara-valley.png` (KY >= 0, Final Valley / rogue).
   - **Danzō Shimura (`char_danzo_shimura`, KY 8–78):** `danzo-young.png` (KY < 32), `danzo-root.png` (KY >= 32, bandaged eye & Root robes).
   - **Kakashi Hatake (`char_kakashi_hatake`, KY 48–999):** `kakashi-kid.png` (KY < 61), `kakashi-anbu.png` (KY 61–71), `kakashi-jonin.png` (KY >= 72).
   - **Obito Uchiha (`char_obito_uchiha`, KY 48–60+):** `obito-genin.png` (KY <= 60 before Kannabi), `obito-masked.png` (KY >= 61 if masked-man arc active).
   - **Shisui Uchiha (`char_shisui_uchiha`, KY 52–69+):** `shisui-young.png` (KY < 64), `shisui-anbu.png` (KY >= 64).
   - **Itachi Uchiha (`char_itachi_uchiha`, KY 57–78):** `itachi-kid.png` (KY < 67), `itachi-anbu.png` (KY 67–70), `itachi-akatsuki.png` (KY >= 71 if defected; stays `itachi-anbu.png` in alt-history peace).
   - **Jiraiya / Tsunade / Orochimaru (born KY 24–25):** `-war.png` / `-konoha.png` during WW1–WW2; `jiraiya-sage.png`, `tsunade-kage.png`, `orochimaru-rogue.png` in later eras.
   - **Naruto / Sasuke / Sakura / Gaara (born KY 62):** `-genin.png` (age < 15), `-sage.png` / `-rogue.png` / `-shippuden.png` (age 15+).
3. **Deceased / Memory Filter:** When a character is dead in the current save and the quest is an aftermath/letter/memory scene, apply CSS `filter: grayscale(0.65) sepia(0.25)` plus a small `🕯️` badge in the top-left corner of the portrait frame.
4. **Clean Fallback Crests (Zero Broken Images):** Every `<img>` attaches an `onerror` handler that swaps cleanly to an inline SVG crest based on `fallbackCrest`:
   - Clan mon (Uchiha fan, Senju emblem, Uzumaki spiral, Hyūga crest, Nara/Akimichi/Yamanaka/Sarutobi/Hatake mon).
   - Village emblem (Konoha, Suna, Kiri, Iwa, Kumo, Ame, Uzushio, Oto).
   - Category scroll glyph (Gold Main Scroll, Crimson War Blades, Jade Medicine Leaf, Slate Coin Pouch).

---

## 4. Official Art Direction & Budget Guidelines (Locked In by Tiku — for Lum)

**Approved Portrait Source Standard (Real Anime Screenshots):**
- **Source & Colors:** Per Tiku's visual sign-off, character quest portraits use **real anime screenshots** (sourced from Narutopedia in original anime colors, with **no AI generation and no dark/desaturating color filters**), cropped to `256×308` (5:6 aspect ratio, `50% 18%` face focal point) in PNG + WebP (`portraits/<id>.png` / `.webp`).
- **Card Framing:** The dark high-contrast quest card UI frame, border rank tint, and subtle status badges provide the moody Shindai aesthetic around the crisp original anime portraits.

**Optional Fallback / Banner Visual Direction ("Dark Final Valley Aura" — for custom landmark banners only):**
Every character quest portrait across all 7 timelines follows the **dark, high-contrast, glowing-aura anime close-up** standard approved by Tiku:
- **Palette & Atmosphere:** Desaturated dark rain, drifting smoke, wet stone, and deep shadow tones (`#090c12` to `#1b2130`) with **very high contrast** and crushed blacks so portraits melt seamlessly into Shindai's dark ink cards without bright edges or white boxes.
- **Framing & Intensity:** Intense dramatic anime close-up / tight bust framing (e.g., Hashirama activating Sage Mode, Madara's sideways Sharingan glare through rain, Tobirama's cold stare with water mist, Shisui's crimson eyes in shadow). Eyes positioned at ~38% from top, strong rim lighting cutting through rain/smoke.
- **Selective Glowing Accents (Color Pop):** Keep skin, hair, armor, and weather desaturated/moody so **glowing eyes and signature chakra accents** pop sharply off the dark frame:
  - **Uchiha / Rinnegan:** Blazing crimson-red Sharingan / Mangekyō / Rinnegan iris glow + faint crimson embers.
  - **Susanoo / Water / Space-Time (Tobirama, Madara, Kisame, Kakashi):** Electric cobalt/cyan chakra aura & rain sheen.
  - **Sage Mode / Wood / Medical (Hashirama, Tsunade, Jiraiya, Mito, Naruto):** Sharp Sage eye-markings, luminous emerald-gold Wood/Byakugō/Sage glow.
  - **Fire / Lightning / Sand (Minato, Raikage, Itachi, Gaara):** Selective hot amber-orange flame sparks, crackling cyan-white lightning arcs, or shadowed gold-sand dust.
- **Format & Size Budget:** `256×256` (or `256×308` for 5:6 portraits; `512×192` for landmark banners) **WebP** with PNG path convention (`portraits/<id>.png` or `.webp` resolved via asset helper), target **18–35 KB per portrait** (~2.5–3.5 MB total for the full set).
- **Batching Priority:**
  - **Batch 1 (MVP — 18 portraits):** Tobirama (`-ws`, `-kage`), Hashirama (`-ws`, `-kage`), Madara (`-ws`, `-valley`), Izuna, Mito, Shisui (`-anbu`), Itachi (`-anbu`), Hiruzen (`-kage`), Danzō (`-root`), Jiraiya (`-war`), Tsunade (`-war`), Orochimaru (`-konoha`), Minato, Kakashi (`-anbu`, `-jonin`), Naruto (`-genin`).
  - **Batch 2 (Core Cast — 34 portraits):** Remaining flagship character questline givers across all 7 timelines.
  - **Batch 3 (Supporting Cast & 28 Landmark Banners):** Secondary Kage, Seven Swordsmen, Akatsuki, Warring States elders, and era banners.

---

## 5. Complete Portrait Asset Manifest

Every `portraits/...` path referenced across all 7 timeline blueprints (`01-warring-states.md` through `07-naruto-era.md`) is registered below.

### 5A. Character Portraits (`portraits/<id>.png`)

#### Warring States & Founding Cast
| File | Character | Era / Look |
| --- | --- | --- |
| `portraits/hashirama-ws.png` | Hashirama Senju | Warring States red lamellar armor, long dark hair |
| `portraits/hashirama-kage.png` | Hashirama Senju | First Hokage robes & Konoha headband |
| `portraits/tobirama-ws.png` | Tobirama Senju | Warring States blue armor, silver hair, red facial markings |
| `portraits/tobirama-kage.png` | Tobirama Senju | Second Hokage fur-collar blue armor & happuri |
| `portraits/madara-ws.png` | Madara Uchiha | Warring States red armor, Sharingan, war fan |
| `portraits/madara-valley.png` | Madara Uchiha | Final Valley rogue look, EMS, wind-swept hair |
| `portraits/izuna.png` | Izuna Uchiha | High-collared Uchiha tunic, sword hilt, Sharingan |
| `portraits/mito.png` | Mito Uzumaki | Crimson hair in buns, Byakugō diamond, Uzushio/Senju robes |
| `portraits/butsuma.png` | Butsuma Senju | Scarred Senju clan head, heavy lamellar war armor |
| `portraits/tajima.png` | Tajima Uchiha | Stern Uchiha clan head, dark armor, tantō |
| `portraits/hikaku.png` | Hikaku Uchiha | Veteran Uchiha tactician, high-collar clan coat |
| `portraits/ashina.png` | Ashina Uzumaki | Bearded Uzushio elder, sealing scrolls at waist |
| `portraits/naori.png` | Naori Uchiha | Calm Uchiha kunoichi, Sharingan, Izanami lore |
| `portraits/naka.png` | Naka Uchiha | Proud Uchiha warrior, Mangekyō ambition |
| `portraits/reto.png` | Reto (First Kazekage) | Desert robes, sun-bleached veil, gold-sand aura |
| `portraits/byakuren.png` | Byakuren (First Mizukage) | Elder Kiri robes, mist-blue scarf |
| `portraits/ishikawa.png` | Ishikawa (First Tsuchikage) | Aged Iwa stone-cloak, stern brow |
| `portraits/first-raikage.png` | A (First Raikage) | Broad-shouldered Kumo armor, lightning sash |
| `portraits/kakuzu.png` | Kakuzu (Taki assassin) | Masked Taki shinobi, dark threads |

#### First & Second Shinobi World War Cast
| File | Character | Era / Look |
| --- | --- | --- |
| `portraits/hiruzen-young.png` | Hiruzen Sarutobi | Young Konoha prodigy, dark combat gear |
| `portraits/hiruzen-prime.png` | Hiruzen Sarutobi | Prime Third Hokage, battle armor & Enma staff |
| `portraits/hiruzen-kage.png` | Hiruzen Sarutobi | Elder Third Hokage, white-and-red Kage robes |
| `portraits/danzo-young.png` | Danzō Shimura | Young Escort Unit shinobi, X-scar on chin |
| `portraits/danzo-root.png` | Danzō Shimura | Bandaged right eye, dark Root robes, cane |
| `portraits/kagami.png` | Kagami Uchiha | Tobirama's Escort Unit armor, calm eyes |
| `portraits/homura.png` | Homura Mitokado | Konoha councilor / Escort Unit veteran |
| `portraits/koharu.png` | Koharu Utatane | Konoha councilor / Escort Unit kunoichi |
| `portraits/torifu.png` | Torifu Akimichi | Escort Unit Akimichi armor, broad grin |
| `portraits/mu.png` | Mū (Second Tsuchikage) | Bandaged mummy-wrap, Dust Release aura |
| `portraits/gengetsu.png` | Gengetsu Hōzuki | Second Mizukage, striped coat, smug grin |
| `portraits/onoki.png` | Ōnoki (Third Tsuchikage) | Iwa cloak, floating stone dust |
| `portraits/shamon.png` | Shamon (Second Kazekage) | Suna puppet-master robes, desert scarf |
| `portraits/third-kazekage.png` | Third Kazekage | Iron Sand dark-violet cloak |
| `portraits/second-raikage.png` | Second Raikage | Kumo diplomat/warrior armor |
| `portraits/third-raikage.png` | Third Raikage | Lightning-scarred torso, unstoppable aura |
| `portraits/kinkaku.png` | Kinkaku & Ginkaku | Horned Kumo renegades, Six Paths fan/gourd |
| `portraits/sakumo.png` | Sakumo Hatake | Konoha White Fang, white-chakra short blade |
| `portraits/chiyo.png` | Chiyo | Suna puppet master & poison specialist |
| `portraits/ebizo.png` | Ebizō | Suna elder strategist |
| `portraits/hanzo.png` | Hanzō of the Salamander | Respirator mask, kusarigama, rain cloak |
| `portraits/jiraiya-war.png` | Jiraiya | Second War flak jacket, spiky white hair |
| `portraits/jiraiya-sage.png` | Jiraiya | Red haori, Toad Sage scroll on back |
| `portraits/tsunade-war.png` | Tsunade | Second War medical-nin flak jacket, blonde pigtails |
| `portraits/tsunade-kage.png` | Tsunade | Fifth Hokage green haori, Byakugō seal |
| `portraits/orochimaru-konoha.png` | Orochimaru | Konoha Jōnin armor, golden snake eyes |
| `portraits/orochimaru-rogue.png` | Orochimaru | Sound/rogue robes, purple rope belt |
| `portraits/dan-kato.png` | Dan Katō | Konoha Jōnin, long silver-blue hair, warm smile |
| `portraits/nawaki.png` | Nawaki Senju | Young Genin, First Hokage's necklace |
| `portraits/yahiko.png` | Yahiko | Ame orphan / early Akatsuki red-cloud cloak |
| `portraits/nagato.png` | Nagato / Pain | Ame orphan Rinnegan / Deva Path piercings |
| `portraits/konan.png` | Konan | Origami flower in hair, rain cloak |

#### Third War, Uchiha Massacre & Naruto Era Cast
| File | Character | Era / Look |
| --- | --- | --- |
| `portraits/minato.png` | Minato Namikaze | Fourth Hokage white flame cloak, flying-rai-jin kunai |
| `portraits/kushina.png` | Kushina Uzumaki | Flowing crimson hair, chakra chains aura |
| `portraits/fugaku.png` | Fugaku Uchiha | Uchiha Police Force captain, stern Sharingan |
| `portraits/mikoto.png` | Mikoto Uchiha | Gentle Uchiha kunoichi, dark clan kimono |
| `portraits/kakashi-kid.png` | Kakashi Hatake | Young Jōnin, mask, White Fang tantō |
| `portraits/kakashi-anbu.png` | Kakashi Hatake | ANBU vest, hound mask pushed to side |
| `portraits/kakashi-jonin.png` | Kakashi Hatake | Konoha Jōnin vest, slanted headband |
| `portraits/obito-genin.png` | Obito Uchiha | Orange goggles, blue Uchiha jacket |
| `portraits/obito-masked.png` | Masked Man (Obito) | Spiral/tiger mask, dark cloak, lone Sharingan |
| `portraits/rin.png` | Rin Nohara | Purple cheek marks, medical pouch |
| `portraits/might-guy.png` | Might Guy | Green jumpsuit, flak jacket, thumbs-up grin |
| `portraits/shisui-young.png` | Shisui Uchiha | Teenage prodigy, short curly hair, tantō |
| `portraits/shisui-anbu.png` | Shisui Uchiha | Elite Uchiha/ANBU cloak, crimson Mangekyō glow |
| `portraits/itachi-kid.png` | Itachi Uchiha | Academy/Genin prodigy, quiet gaze |
| `portraits/itachi-anbu.png` | Itachi Uchiha | ANBU captain vest, stress lines, Sharingan |
| `portraits/itachi-akatsuki.png` | Itachi Uchiha | Akatsuki black-and-red cloud cloak |
| `portraits/izumi.png` | Izumi Uchiha | Warm Uchiha kunoichi, Sharingan |
| `portraits/yamato.png` | Tenzo / Yamato | ANBU Root / Wood Release happuri |
| `portraits/anko.png` | Anko Mitarashi | Mesh top, tan trench coat, snake seal |
| `portraits/ibiki.png` | Ibiki Morino | Scarred T&I captain, black bandana |
| `portraits/iruka.png` | Iruka Umino | Academy sensei, nose scar, warm smile |
| `portraits/asuma.png` | Asuma Sarutobi | Chakra blades, beard, Guardian sash |
| `portraits/kurenai.png` | Kurenai Yūhi | Crimson eyes, genjutsu bandage-wrap sleeves |
| `portraits/shikaku.png` | Shikaku Nara | Jōnin Commander, scarred cheek, tactical gaze |
| `portraits/hiashi.png` | Hiashi Hyūga | Hyūga clan head, white kimono, Byakugan |
| `portraits/a-fourth.png` | A (Fourth Raikage) | Lightning cloak, gold wrist-weights |
| `portraits/killer-b.png` | Killer B | Sunglasses, seven swords, Eight-Tails aura |
| `portraits/yagura.png` | Yagura Karatachi | Fourth Mizukage, hooked coral staff |
| `portraits/mei.png` | Mei Terumī | Fifth Mizukage, auburn hair, lava/boil mist |
| `portraits/kisame.png` | Kisame Hoshigaki | Shark-skinned swordsman, Samehada |
| `portraits/zabuza.png` | Zabuza Momochi | Bandaged jaw, Executioner's Blade |
| `portraits/haku.png` | Haku Yuki | Hunter-nin mask, ice senbon |
| `portraits/pakura.png` | Pakura | Scorch Release Suna heroine |
| `portraits/sasori.png` | Sasori | Red-haired puppet master / Akatsuki cloak |
| `portraits/deidara.png` | Deidara | Blonde bangs, clay pouch, eye scope |
| `portraits/kabuto.png` | Kabuto Yakushi | Glasses, silver ponytail, medical scalpel |
| `portraits/kimimaro.png` | Kimimaro | Sound Five leader, bone-dance stance |
| `portraits/naruto-genin.png` | Naruto Uzumaki | Orange jacket, Konoha headband, grin |
| `portraits/naruto-sage.png` | Naruto Uzumaki | Red-and-black Sage cloak, golden eyes |
| `portraits/sasuke-genin.png` | Sasuke Uchiha | Blue Uchiha shirt, Sharingan |
| `portraits/sasuke-rogue.png` | Sasuke Uchiha | White open collar, Chokutō blade |
| `portraits/sakura.png` | Sakura Haruno | Pink hair, medical gloves, fierce resolve |
| `portraits/rock-lee.png` | Rock Lee | Green jumpsuit, bandaged fists, Eight Gates aura |
| `portraits/neji.png` | Neji Hyūga | Long dark hair, Byakugan, Gentle Fist stance |
| `portraits/hinata.png` | Hinata Hyūga | Lavender jacket, Byakugan, Twin Lion aura |
| `portraits/shikamaru.png` | Shikamaru Nara | Spiky ponytail, shadow-stitch pose |
| `portraits/gaara.png` | Gaara | Sand gourd, crimson forehead kanji, Kazekage cloak |
| `portraits/temari.png` | Temari | Giant folding iron fan, Suna headband |
| `portraits/rasa.png` | Rasa (Fourth Kazekage) | Gold Dust cloak, austere gaze |

### 5B. Landmark, Faction & World Banners (`portraits/banners/<id>.png`)

| File | Subject | Used For |
| --- | --- | --- |
| `portraits/banners/naka-river.png` | Naka River Crossing | Warring States childhood meetings, river watches, memorials |
| `portraits/banners/clan-council.png` | Clan Elders Hall | Clan politics, oaths, feuds, succession, marriage pacts |
| `portraits/banners/market-road.png` | Border Market & Caravan Road | Escorts, smuggling, merchants, neutral jobs |
| `portraits/banners/field-infirmary.png` | Field Infirmary Tent | Medical triage, poison cures, recovery aftermath |
| `portraits/banners/neutral-hall.png` | Neutral Arbitration Hall | Treaties, hostage exchanges, truces |
| `portraits/banners/final-valley.png` | Valley of the End | Founding duel, Hashirama/Madara climax, Naruto/Sasuke echo |
| `portraits/banners/konoha-gates.png` | Konoha Main Gates | Village defense, patrols, departures, returns |
| `portraits/banners/kage-summit.png` | Five Kage Summit Chamber | Diplomatic summits, Tailed Beast treaties, war declarations |
| `portraits/banners/uzushio-coast.png` | Uzushiogakure Whirlpool Coast | Uzumaki alliances, sealing archives, Uzushio defense/rescue |
| `portraits/banners/academy-courtyard.png` | Shinobi Academy Courtyard | Founding of the Academy, early graduation, youth trials |
| `portraits/banners/war-camp.png` | Frontline War Camp | Logistics, raids, war councils across WW1–WW3 |
| `portraits/banners/rain-front.png` | Amegakure Rain Front | Endless rain towers, WW2 trenches, Ame orphans |
| `portraits/banners/kannabi-bridge.png` | Kannabi Bridge Gorge | WW3 sabotage, Iwa supply lines, squad rescues |
| `portraits/banners/blood-mist.png` | Blood Mist Shore (Kiri) | Mist graduation trials, civil war, bloodline purges |
| `portraits/banners/kiri-swords.png` | Seven Swordsmen Armory | Mist blade duels, weapon recovery |
| `portraits/banners/suna-desert.png` | Sunagakure Wind Gorge | Desert caravans, puppet workshops, Kazekage politics |
| `portraits/banners/iwa-gorge.png` | Iwagakure Stone Canyon | Earth-wall sieges, border skirmishes |
| `portraits/banners/kumo-peaks.png` | Kumogakure Cloud Peaks | Lightning summits, Jinchūriki training, Kinkaku raids |
| `portraits/banners/uchiha-compound.png` | Uchiha District & Police HQ | Patrols, surveillance, clan meetings, Night of the Massacre |
| `portraits/banners/naka-shrine.png` | Naka Shrine Stone Tablet | Secret clan lore, Mangekyō secrets, coup council |
| `portraits/banners/root-vault.png` | Root Underground Headquarters | Black ops, cursed tongue seals, counter-intelligence |
| `portraits/banners/anbu-hq.png` | ANBU Black Ops Command | Mask trials, assassination/escort ops, double-agent hunts |
| `portraits/banners/kyuubi-night.png` | Nine-Tails Attack Night | KY 62 siege, evacuation, barrier defense |
| `portraits/banners/bijuu-seal.png` | Tailed Beast Sealing Chamber | Jinchūriki rituals, capture/protection, sealing mastery |
| `portraits/banners/great-naruto-bridge.png` | Land of Waves Bridge | Escort missions, mist ambushes, civilian defense |
| `portraits/banners/forest-of-death.png` | Training Ground 44 | Chūnin survival trials, scroll hunts, Orochimaru ambush |
| `portraits/banners/chunin-arena.png` | Chūnin Finals Arena | Tournament matches, Konoha Crush invasion |
| `portraits/banners/akatsuki-shrine.png` | Akatsuki Rain/Cave Sanctum | Rogue-nin bounties, Jinchūriki hunts, Pain's assault |

---

## 6. Canonical Quest Object Data Schema

Every quest in Shindai (core quests 01–100 and character sub-quests) compiles to one uniform JS object shape in `src/quests/<timeline>.js`:

```js
{
  id: "mass_014",                       // Unique ID: <timeline>_<3-digit> or <timeline>_<char>_<step>
  num: 14,                              // 1..100 for core timeline quests; null for sub-quests
  timeline: "mass",                     // "ws" | "found" | "ww1" | "ww2" | "war3" | "mass" | "naruto"
  category: "character",                // "main" | "character" | "clan" | "village" | "world" | "side" | "aftermath"
  rank: "A",                            // "D" | "C" | "B" | "A" | "S"
  title: "Ambush on the Training Ridge",
  questline: { id: "shisui_arc", label: "Shisui Uchiha", step: 4, total: 10 }, // or null
  giverId: "char_shisui_uchiha",        // Canon TL id or null for board/landmark quests
  portrait: "portraits/shisui-anbu.png",// Exact portrait/banner path from manifest
  fallbackCrest: "clan_uchiha",         // SVG crest key if image fails to load
  location: { tileId: "konoha_ridge", label: "Training Ridge", energyCost: 15 },
  prereqs: {
    years: [66, 69],                    // Konoha Year window [minY, maxY]
    minAge: 10,
    maxAge: 28,
    minRank: "genin",                   // Rank key ("child"|"student"|"genin"|"chunin"|"jonin"|"anbu"|"kage")
    village: "village_konoha",          // Optional village filter
    clan: null,                         // Optional clan filter (null = any clan)
    met: ["char_shisui_uchiha"],        // Character IDs player must have met
    minRel: { char_shisui_uchiha: 25 }, // Minimum relationship score
    completedQuests: ["mass_013"],      // Required prior quest IDs
    requiredFlags: [],                  // World/save flags
    blockedByFlags: ["shisui_dead"],    // Prevents living encounter if actor died
    actorsAlive: ["char_shisui_uchiha"] // Verified against current save state
  },
  scenes: [                             // 5 to 10 consequential decision beats
    {
      id: "s1",
      text: "...",
      choices: [
        { id: "c1", label: "...", check: { stat: "spd", dc: 45 }, setsFlags: [], relDelta: {}, next: "s2" }
      ]
    }
  ],
  midQuestAwakenings: [                 // Dynamic mid-quest unlocks that mutate the active quest!
    {
      id: "awk_sharingan_first_kill",
      triggerScene: "s3",
      triggerChoice: "kill_anbu_attacker",
      condition: { clan: "clan_uchiha", notHas: "sharingan_1t" },
      grant: { bloodlineStage: "sharingan_1t", buff: "crimson_clarity" },
      modalTitle: "Crimson Awakening",
      modalText: "As the masked attacker falls, a searing pulse surges behind your brow—it feels like thousands of small animals crawling behind your eyes. The world slows to razor-sharp clarity.",
      injectScene: "s4_awakened"        // Immediately branches the remainder of the quest!
    }
  ],
  outcomes: [
    { id: "saved_together", label: "Broke the Root ambush with Shisui", setsFlags: ["shisui_ambush_survived"], unlocks: ["mass_015"] },
    { id: "fled_wounded", label: "Retreated wounded", setsFlags: ["root_marked_player"], unlocks: ["mass_046"] }
  ],
  rewards: {
    questCredits: 65,
    xp: 260,
    ryo: 1400,
    rep: 8,
    items: [],
    techniques: [],
    buffs: []
  },
  followUps: ["mass_015", "mass_046"],
  onceOnly: true
}
```

### Single-Owner Story Beat Rule
When a quest is implemented for a canon or era beat (e.g., Tobirama's sacrifice, Hanzō's Sannin naming, Kannabi Bridge, Shisui's ambush), its `id` is registered in `S.quests.ownedBeats` so legacy age-up events in `src/eras.js` or `src/story.js` do not replay the same beat twice.
