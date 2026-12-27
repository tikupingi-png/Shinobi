# Four lives at the founding

## Playing the books

Open Quest Journal → Characters. A Senju or Uchiha born in Year −26 can play all four books. Uzumaki can enter directly too. Other clans need a connection to the subject. Start early. The boys' first chapters last one year each.

| Book | First chapter | Last chapter opens | A decision to try |
| --- | --- | --- | --- |
| Kawarama · The Mountain Beneath Us | −19 | 0 | Find the culvert before the ambush. Share the road cut with the Uchiha mason to open a rescue route for Itama. |
| Itama · Where the Wind Turns | −16 | 0 | Learn the crossing. Lay down your blade at the smokehouse and try the same offer on Kawarama’s pass. |
| Hashirama · A Place Without Graves | −14 | 2 | Send the six rowers in Year −3. Their chart opens the low-water cut for Mito. |
| Mito · The Red Thread | −10 | 2 | Mark the shore before Year −2. Ask for fighters under island command. |

Kawarama distinguishes his rescuer from the clan. Itama can negotiate with both watches. The civil war changes who came home and which guarantees he can ask for. Death closes a living character’s book permanently. The surviving brother can finish his. A recorded rescue never cancels a later death.

Mito keeps her own command on every route. The existing partner record controls private scenes. Kin take precedence. With Mito as your partner, the military option lets you defend Uzushio while keeping Hashirama’s friendship. Only a full guarantee supplies a relief crew. As their child born in −2 or 0, play the two parents' books from age six. Each chapter opens a year later. You inherit the result of the pact and cannot replay a battle before your birth.

## State and verification

The four JSON packs own scenes and choices. The quest engine stores completed chapters and per-book memories under S.quests and mirrors kept choices to story.canon-<actor>.<key> in the world ledger. Missing choices in old saves confer no advantage. Derive dates per life even when packs are cached.

The original battlefields own results, deaths, rescue identities and treaty terms. See [ledger keys](warring-ledger-keys.md). The adapters in src/founding-links.js apply a 12-point opening advantage once per prepared ambush or coastal defense. A running or resolved event never restarts. Story effects play after a choice commits and have no authority over history.

Run bash tools/build.sh, node tools/check-founding.js, python tools/check-founding-mobile.py and python tools/check-founding-fx.py from the repository root. Check both ambushes, save and reload after accepting a chapter, then complete a joint defense with Mito. Repeat as the founders’ child. The journal must show family scenes with no invitation to the old battlefield.
