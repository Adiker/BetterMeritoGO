# BetterMeritoGO architecture

## Runtime and distribution

The Manifest V3 extension runs directly from `extension/`. Chrome injects `layout.css` and `dashboard.js` into the top-level MeritoGO page. The script runs in the MAIN world to use the portal's Nuxt client. There is no background worker, extension storage service or build step for this installation.

`build.sh` wraps the same stylesheet in a style element and appends the dashboard script to produce `meritogo.user.js`. The two distributions share behavior and site storage. The npm packages are test dependencies only.

## From portal to dashboard

1. **Mount.** The script checks the frame and toolbar, creates controls and observes page mutations. `refresh()` locates the dashboard grid or page heading, remounts controls after navigation and restores the original grid during portal editing.
2. **Identify.** `globals()` locates the portal client. `identity()` combines the user ID, active context, study identifier and page language. `connect()` hashes this tuple to namespace persisted data, restores scoped state and opens IndexedDB. Hashing separates keys without encrypting values.
3. **Collect.** `capture()` reads rendered content. `update()` and `fetchSection()` use the contents API for informational pages. A manual scan can fall back to an inert frame for allowed routes. `privateSync()` loads private modules separately, so a missing mail client leaves the other modules available. `readFolder()` checks paginated mail against reported totals before replacing results.
4. **Compare.** `studentPlan()` loads the rolling five-week window. `diffPlan()` matches event IDs before falling back to unique time, name and class form combinations. It waits for a second successful observation of a missing future event. The notification center shares schedule history with the timetable and tracks mail and grade changes separately. If a graded subject disappears, its comparison hash survives one successful read in the pending set. A second successful omission triggers a single notice.
5. **Present.** `show()` filters and orders matches. `paintResults()` renders the current batch, `preview()` displays message text and `drawBoard()` uses the latest module data. An ICS download captures one week. Lecturer comparisons are temporary.

## Refresh and lifetime

`sync()` runs on a 30-second timer and on page or visibility changes. Each module has its own freshness checks. Mail normally refreshes every 10 minutes and the timetable, other private modules and informational content every 30 minutes. Hidden tabs skip routine work unless desktop alerts are active. A suspended tab cannot guarantee timely delivery.

`resetIndex()` clears working state, aborts outstanding work where possible and closes the database connection. Session checks guard asynchronous results. The clear-index action also deletes the current scope's IndexedDB rows and pauses automatic updates in that tab. See [Privacy](PRIVACY.md) for retention and deletion controls.

## Verification

- `tests/search.cjs` simulates portal navigation, API responses, search, persistence, notifications and dashboard interactions with jsdom and fake-indexeddb.
- `tests/plan.cjs` exercises schedule comparisons, persistence, time conflicts and calendar export.
- `preview.html` provides a static layout fixture with sample tiles. It cannot verify authenticated requests, actual portal selectors or browser notification delivery.
