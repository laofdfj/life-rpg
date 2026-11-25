# Gothic Planner → LIFE RPG migration

## Source baseline
The initial migration uses selected working code from `laofdfj/gothic-planner`, especially the existing calendar/task/reward/achievement interactions, profile image handling, and Electron/Capacitor build setup. The source repository is not modified.

## Included in phase 1
- Weekly calendar and dated task lists
- Task bank, categories, filtering and sorting
- XP tracking and existing personal reward flow (temporary legacy economy)
- Purchase history and savings goal
- Year overview and achievements
- Editable profile avatar and cover
- Local JSON backup and restore
- Electron desktop wrapper and Capacitor Android configuration

## Isolation changes
- New Electron app ID: `com.liferpg.app`
- New Android app ID: `com.liferpg.app`
- New localStorage key: `life_rpg_v1`
- Supabase client and old Gothic Planner project credentials removed
- New PWA cache namespace: `life-rpg-v1`
- New app metadata, package name and build workflows

LIFE RPG does not auto-read Gothic Planner localStorage. This prevents the products from sharing browser state.

## Importing a Gothic Planner backup
In LIFE RPG open Settings → Restore from file and select a JSON backup exported by Gothic Planner. The current importer accepts the old wrapper format `{ app, version, savedAt, data }` as well as the unwrapped data object. Expected data contains `days`, `bank`, `rewards` and `purchases`.

Always export a fresh backup first. Import replaces current LIFE RPG data after confirmation.

## Deferred
1. Split the migrated single-file interaction logic into domain modules.
2. Introduce the canonical LIFE RPG task/habit/quest data model.
3. Separate XP, coins and crystals; personal rewards must not spend XP.
4. Add the fixed white Scottish silver-shaded cat pet and inventory.
5. Configure a dedicated LIFE RPG backend and sync.
6. Replace temporary inherited visuals and placeholder artwork with the agreed hybrid art direction.
