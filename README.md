# LIFE RPG

Standalone life-planning game for Windows, Android and the web.

## Current status
Phase 1 migrates selected working code from the separate Gothic Planner repository. Gothic Planner is not modified.

- Weekly planning, dated tasks, task bank and categories
- XP tracking, personal rewards and purchase history (legacy economy, to be redesigned)
- Achievements and year overview
- Editable profile avatar and cover image
- Local persistence and JSON backup/restore
- PWA shell, Electron desktop wrapper and Capacitor Android wrapper

The current UI is a temporary functional baseline. Visual redesign and the new RPG economy are subsequent work.

## Run locally
Requires Node.js 20+.
```bash
npm install
npm start
```
Browser preview: serve the `app` directory over HTTP, e.g. `npx http-server app`.

Windows installer: `npm run dist:win`

Android: `npm run android:init` then `npm run android:prepare`.

## Data
LIFE RPG uses its own localStorage namespace: `life_rpg_v1`. It does not read or write Gothic Planner's localStorage key. Use Settings → Restore from file to import a Gothic Planner JSON backup. Keep a separate backup before importing.

Cloud sync is disabled until a dedicated LIFE RPG backend is configured.
