# Living Shinobi Progression and the Nine-Tails attack

Approved design. See AI-HANDOFF/01-SHIPPED.txt for the implementation record.

## Living Shinobi Progression

The player reported that Itachi stopped getting stronger after missions together while playing as his twin. Every recurring shinobi should earn XP for participating in shared missions and develop independently through training and missions. Give canon characters individual paths. Keep ordinary fighters below the legendary tier. A loyal or cleared Itachi can earn Jōnin, lead ANBU and compete for Hokage when the seat opens. He must earn each step. Respect deaths, exile and existing leadership.

Use one persistent progression record per character ID in the saved world. Resolve family and squad references to that ID. Apply mission credit once on resolution and independent growth once per year. Profiles, combat and battlefield assignments should read the same earned strength. Preserve existing lives and prior choices. Check the age and tier calculation in src/allycard.js and Itachi’s career cap in src/npcsim.js.

Play as Itachi’s twin, take him on a mission and compare XP before and after. Reload without duplicating credit. Repeat through a level gain and verify his next fight uses it. Leave him home for a year and verify independent progress. Test a loyal, exiled and deceased Itachi against the same vacancy.

## Legendary Battlefields

Start with the existing Year 62 Nine-Tails attack. Divide attention between the masked man and the village. Allies on unattended fronts act according to their strength, wounds and orders. When someone calls for help mid-fight, allow immediate withdrawal, sending an available ally, or risking a delay to finish the fight. Defeat forces retreat and changes the outcome. Player death requires a deliberate, clearly identified sacrifice.

Everyone can learn when the masked man becomes solid. Specialists get an earlier warning. Overwhelming strength alone can subdue Kurama and end the attack. Preserve existing prevention, rescue, sealing and family routes.

The active crisis owns front assignments, wounds, alerts, pending combat and the attack clock. The world ledger and crisis history own the single final result. Test all three emergency responses, a reload during an alert, specialist and ordinary timing, defeat, sacrifice and a strength-only victory. Check the resulting host, survivors and later news agree.

## Initial balance settings

These are adjustable implementation choices. S.growth stores cumulative XP and earned promotions by actor ID. Each 100 XP adds one level and three base power until the actor reaches their ceiling. Ordinary fighters have eight earned levels at most and NPCSIM caps them at level 44. Canon ceilings follow tier. Existing lives start recording from their next mission or year. Past missions have no reliable participant list.

Chūnin and above redirect one squad per moment. First wounds reduce strength by a quarter and second wounds remove a squad from duty. A shelter rescue needs 60 power when delegated. Delaying requires a win with at least 65% defences. Use a compact choice panel inside the duel. From level 75, a direct win against Kurama leaves the beast wild without a host. Check the following year's news as well as the beast screen.

## World roster

Every persistent shinobi can develop before meeting the player. S.growth tracks generated cohorts across all registered villages, named fighters, household and recurring contacts. Missing-nin train independently but cannot earn village promotions while away. Temporary opponents without permanent IDs have no saved career. Allow earned promotions independently while keeping major story outcomes separate. Earned Chūnin and Jōnin ranks feed real command vacancies and experienced commanders can enter succession ballots. Rank does not remove the ordinary fighter level cap.

Play a year, inspect an unfamiliar village fighter, recruit them for missions and reload after a promotion. Check the same rank and one training credit for that year. Run tools/check-world-growth.js.

## NPC training and abilities

S.growth keeps training, awakening, signature and host milestones by actor. Derive elemental moves and stat bonuses from the same actor for profiles and combat. One generated cohort slot per birth year in smaller villages limits save growth. Keep anonymous one-off enemies out. A promotion alone cannot rewrite a crisis. Respect death, loss of eligibility and host transfers.

First supported inheritance paths are Uchiha, Hyūga, Kaguya and Yuki. A recorded close loss after Sharingan can unlock Mangekyō. An eligible host trains only with the currently recorded beast. Signatures are personal two-hit variants. Verify the Training & career section on a phone, then face the trained actor in combat and check chakra cost and cooldown. Run tools/check-paths.js on the bundle.
