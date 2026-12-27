# BetterMeritoGO architecture

## Runtime and distribution

The Manifest V3 extension runs directly from `extension/` (which contains `manifest.json`, `dashboard.js`, `layout.css`, `_locales/`, and `icons/`). Chrome (version 111+, declared via `minimum_chrome_version`) injects `layout.css` and `dashboard.js` into the top-level MeritoGO page (`all_frames: false`, `run_at: document_idle`). The script runs in the MAIN world to use the portal's Nuxt client (`#__nuxt.__vue_app__`). A separate isolated bridge and service worker provide optional Moodle synchronization. Unpacked installation needs no build.

`build.sh` wraps the same stylesheet in a style element and appends the bridge, Moodle reader and dashboard scripts to produce `meritogo.user.js`. `scripts/package-cws.cjs` (`npm run package`) creates and validates a reproducible Chrome Web Store ZIP archive containing only the runtime files from `extension/`. The two distributions share behavior and site storage. The npm packages are test dependencies only.

## From portal to dashboard

1. **Mount.** After a one-time disclosure and consent per site profile, the script checks the frame and toolbar, creates controls and observes page mutations. `refresh()` locates the dashboard grid or page heading, remounts controls after navigation and restores the original grid during portal editing.
2. **Identify.** `globals()` locates the portal client. `identity()` combines the user ID, active context, study identifier and page language. `connect()` hashes this tuple to namespace persisted data, restores scoped state and opens IndexedDB. Database version 2 drops the regenerable v1 cache. A serialized read/write transaction creates or retrieves a non-exportable AES-256-GCM key. Each encrypted write uses a random 96-bit IV and authenticates its storage slot. Local snapshots migrate on first access per scope. The tab tracks the latest write per slot to ignore stale completions. A storage failure leaves new values in memory. Same-origin scripts can use the key.
3. **Collect.** `capture()` reads rendered content. `update()` and `fetchSection()` use the contents API for informational pages. A manual scan can fall back to an inert frame for allowed routes. `privateSync()` loads private modules separately, so a missing mail client leaves the other modules available. `readFolder()` checks paginated mail against reported totals before replacing results.
4. **Compare.** `studentPlan()` loads the rolling five-week window. `diffPlan()` matches event IDs before falling back to unique time, name and class form combinations. It waits for a second successful observation of a missing future event. The notification center shares schedule history with the timetable and tracks mail and grade changes separately. If a graded subject disappears, its comparison hash survives one successful read in the pending set. A second successful omission triggers a single notice.
5. **Present.** `show()` filters and orders matches. `paintResults()` renders the current batch, `preview()` displays message text and `drawBoard()` uses the latest module data. Only explicit user actions call `$api.messages.patchAs(ids, status)`. The preview passes one ID and either `Read` or `Unread`. The dashboard and mail filters share bulk actions that select and deduplicate IDs needing the requested status change across both complete folders, independently of search and pagination. The session holds selected message IDs in memory across result renders. The first click toggles a message and stores the resulting selection state and row path in the session. Shift-click applies that state to the inclusive range in rendered mail order. Ctrl+Shift starts a separate range and toggles each unique message ID once, skipping the ID already toggled on the first click. Completing a range, clearing the selection or removing the starting row from the results resets the starting point. Select, deselect and invert operate on unique message IDs from the filtered results before pagination. All three preserve selections outside the current results. Selection actions restrict the batch to these IDs, retain the selection on failure and clear it on success. The client checks session ownership before and after the request and applies confirmed changes to any overlapping folder refresh. An ICS download captures one week. Lecturer comparisons are temporary.

## Moodle synchronization

The isolated `bridge.js` content script accepts a small set of commands from the dashboard. Enabling requires a trusted click. The MV3 worker `moodle.js` verifies the sending extension, origin and top frame. It fetches the fixed Moodle dashboard with the existing browser session, parses the JSON configuration without executing the HTML and calls two read methods through Moodle AJAX. The page cannot choose the host, method or arguments. Visible courses use `nextoffset`. Action events use `aftereventid` in pages of 20 because the university site rejected a page size of 100. No activity pages are fetched.

One pairing binds the portal scope to a hash of the scope and Moodle user ID. Replacing it supersedes the previous context. The worker checks session continuity and the binding again after collection. The dashboard rechecks portal ownership before displaying results. The extension listens for storage changes to invalidate other open tabs. The userscript runs the same reader with GM requests and separate GM storage. Each distribution requires its own opt-in.

A visible portal tab checks on load and every 30 minutes, retrying after five minutes on error. Hidden tabs resume when visible. A closed portal does no polling. The tab drops results on failure, account mismatch, reset or opt-out.

## Refresh and lifetime

`sync()` runs on a 30-second timer and on page or visibility changes. Each module has its own freshness checks. Mail normally refreshes every 10 minutes and the timetable, other private modules and informational content every 30 minutes. Hidden tabs skip routine work unless desktop alerts are active. A suspended tab cannot guarantee timely delivery.

`resetIndex()` clears working state, aborts outstanding work where possible and closes the database connection. Session checks guard asynchronous results. The clear-index action also deletes the current scope's IndexedDB rows and pauses automatic updates in that tab. See [Privacy](PRIVACY.md) for retention and deletion controls.

## Verification

- `tests/search.cjs` simulates portal navigation, API responses, search, persistence, notifications and dashboard interactions with jsdom and fake-indexeddb.
- `tests/moodle.cjs` covers the worker and dashboard, pagination, links, search and session checks.
- `tests/plan.cjs` exercises schedule comparisons, persistence, time conflicts and calendar export.
- `preview.html` provides a static layout fixture with sample tiles. It cannot verify authenticated requests, actual portal selectors or browser notification delivery.
