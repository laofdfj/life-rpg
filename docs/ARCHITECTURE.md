# LIFE RPG architecture (migration target)

## Current runtime
The first migration keeps the existing UI interaction code in `app/js/app.js` so the planner remains runnable while behavior is moved out of the monolithic HTML document. This is transitional.

## Target boundaries
- `core/`: app state, persistence, migrations, event bus
- `modules/tasks/`: task CRUD, scheduling and recurrence
- `modules/habits/`: habit definitions and completion history
- `modules/calendar/`: date navigation and projections
- `modules/rpg/`: XP, levels, coins, crystals and reward rules
- `modules/quests/`: daily/weekly quests
- `modules/achievements/`: conditions and unlocks
- `modules/pet/`: one persistent white Scottish silver-shaded cat, needs and reactions
- `modules/inventory/`: owned items and equipped cosmetics
- `modules/shop/`: purchasable game items
- `modules/statistics/`: derived metrics and charts
- `ui/`: navigation, dialogs, notifications and reusable view components

## Data principles
- Stable IDs for mutable entities.
- Store user-owned records separately from derived statistics.
- Use ISO timestamps and local calendar dates for planner entries.
- XP is progression and must not be spent.
- Coins are the regular shop currency; crystals are scarce.
- Real-life rewards are separate from in-game cosmetic inventory.
- Pet identity/species are fixed; the user may personalize the pet name later.
- Cloud sync stays disabled until LIFE RPG owns its backend.
