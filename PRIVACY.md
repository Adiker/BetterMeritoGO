# BetterMeritoGO privacy notice

BetterMeritoGO runs in the page context of https://meritogo.pl/. It uses the portal's existing signed-in session and API client to populate search, dashboard cards, the timetable and change history. The extension has no developer-operated backend, analytics or advertising.

Before portal reads, the dashboard asks for consent once per browser profile on meritogo.pl, shared across accounts. **Nie teraz** dismisses the notice until reload. Deleting all add-on data withdraws consent. Moodle and desktop alerts have separate controls.

## Limited Use

BetterMeritoGO complies with the [Chrome Web Store User Data Policy](https://developer.chrome.com/docs/webstore/program-policies/limited-use), including its Limited Use restrictions. Data is used only for the student dashboard and related features described here. The developer does not sell user data, use it for advertising or credit decisions, or receive copies for human review.

## Optional Moodle synchronization

**Włącz synchronizację Moodle** links the current MeritoGO context to the signed-in account on moodle2.e-wsb.pl. While enabled, a visible portal tab requests courses and action deadlines on load and every 30 minutes. Errors trigger a retry after five minutes. These requests may extend your Moodle session. Closing the portal stops polling.

The extension worker or userscript manager requests the Moodle courses page (`/my/courses.php`) and read-only AJAX methods. It uses the Moodle user ID and request verification key in memory. It never saves the key, reads passwords or forwards cookies or the key to MeritoGO. Course and activity names, IDs, types and deadlines are accessible to scripts running on meritogo.pl. Results stay in tab memory and disappear on reload, then repopulate after a successful sync. The reader rejects redirects, including single sign-on. A failed refresh removes the displayed Moodle results. A failed attempt to replace a pairing leaves the previous pairing in storage.

One pair of hashes persists in extension local storage or userscript manager storage until you disable synchronization, replace the pairing or delete all add-on data. Clearing meritogo.pl site data alone leaves this pairing intact. The hashes identify the portal scope and its association with the Moodle account. Hashing does not encrypt data.

The userscript also stores a random revision in GM storage so that a delayed response in another tab cannot restore a canceled pairing. It contains no account or course data. Disabling synchronization or deleting all add-on data removes it.

## What leaves the tab

- Opening the portal can trigger requests for content, mail, contacts, lecturers, study records and timetable data. A manual scan may load additional portal pages in hidden frames. The portal handles these requests just as it handles other visits.
- Previewing mail leaves its read status unchanged. Choosing **Oznacz jako przeczytaną** or **Oznacz jako nieprzeczytaną** sends the selected message ID and requested read status to MeritoGO through the signed-in portal client. Bulk actions send the requested status and only the message IDs that need a change in one request. Selection actions include checked messages even when hidden by filters. Whole-mailbox actions cover all indexed messages in the inbox and archive. After an interrupted batch or a structured receipt, the extension reads both folders again to reconcile the status. It does not automatically repeat the write. MeritoGO stores the new status. Clearing the local index does not undo this action.
- Opening a result or a custom favorite navigates to its destination. Avoid saving links containing credentials, private tokens or temporary access grants.
- Desktop alerts are off by default. Enabling them requests notification permission for the entire site. The browser and operating system receive a category and count, which may appear on the lock screen. With permission and alerts enabled, a signed-in background tab can continue checking for changes. Closing all portal tabs stops checks.
- Exporting a week downloads an ICS copy of your schedule. You control where you save or import it.

## What stays in the browser

| Location | Data and lifetime |
| --- | --- |
| Tab memory | Search terms, filters, selected message IDs, message previews, lecturer and contact results, grade values and scanned page text. Reloading discards this working set. The portal can supply it again. |
| Site IndexedDB | The `meritogo-search-v1` index stores informational page titles, text, links and timestamps. Entries older than 24 hours are pruned when the index opens. |
| Site localStorage, shared across accounts | The consent flag, a random identifier for new consent grants and preferences including the keyboard shortcut, dashboard layout and sorting persist across visits. |
| Site localStorage, scoped by account, study context and language | Favorite references, custom link names and URLs, timetable snapshots including rooms and lecturer names, message IDs, grade comparison hashes and change metadata including review status. Tracking uses a baseline and keeps up to 100 mail and grade events combined and 100 schedule changes over a 30-day window, trimmed during processing. |

From 2.2.1, the extension encrypts the informational cache contents, favorite records, timetable snapshots and change tracking records using AES-256-GCM. A non-exportable key resides in the same site IndexedDB database. Scripts running on meritogo.pl can also use this key. This protection does not isolate data from the portal or other users of your browser profile. Preferences, consent, shortcuts, cache paths, timestamps and scope hashes remain visible. Losing the key makes encrypted records unreadable.

Upgrading from 2.2.1 to 2.2.2 keeps the existing consent flag, encrypted records and Moodle pairing in the same browser profile and extension ID. The earlier database migration discards the version 1 informational cache. Older plaintext records are migrated when their account, study context and language are next used and encrypted storage is available. Unvisited scopes may retain plaintext until then. Use the deletion control below to remove all scopes. If encryption or storage fails, new private records stay in memory. Signing out or removing the extension can leave site data behind.

## Your controls

- **Narzędzia → Wyczyść indeks** clears the current search index and pauses automatic refresh in that tab until a manual scan or reload. Favorites, settings and tracking records remain.
- In **Ustawienia**, remove favorites, disable mail and grade monitoring or clear and disable timetable tracking. Disabling desktop alerts separately stops system notifications. Revoke the site's permission in the browser if desired.
- **Ustawienia → Dane i prywatność → Usuń wszystkie dane dodatku** (two-step confirmation) removes the Moodle pairing, deletes all BetterMeritoGO keys from `localStorage` (preferences, shortcut, favorites, timetable snapshots and notification tracking across scopes) and removes the `meritogo-search-v1` IndexedDB database without signing you out of MeritoGO, disabling the dashboard until you reload and consent again.
  - Withdrawal takes effect immediately. Other open dashboard tabs stop when they receive the change or check consent again. If another connection blocks deletion, keep the deleting tab open and close the other MeritoGO tabs. The dashboard waits for the database result and Moodle response before confirming success.
- To remove all site data including portal cookies and sessions, close portal tabs and clear site data for meritogo.pl in your browser. Delete downloaded calendars and imported events separately.

For questions, open a [GitHub issue](https://github.com/Adiker/BetterMeritoGO/issues) using fictional data. Keep personal details and account information out of public reports.
