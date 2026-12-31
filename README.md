# BetterMeritoGO

**English** · [Polski](README.pl.md)

BetterMeritoGO is an unofficial browser extension for [MeritoGO](https://meritogo.pl/). Search your inbox and university resources, check your next class and see what changed since your last visit. The interface is in Polish.

**Version 2.2.2** opens the Moodle courses page directly, checks mail before a retry and withdraws consent across tabs. For a manual upgrade from 2.2.1, replace the contents of the same extension folder, reload the extension and refresh every portal tab. Existing consent, preferences, encrypted favorites and the Moodle pairing are retained. Do not uninstall first.

On first use, review the data notice on MeritoGO and select **Zgadzam się i włączam** to start. **Nie teraz** leaves the extension inactive. Clearing all add-on data withdraws consent.

## What you can do

| Feature | How it helps |
| --- | --- |
| Dashboard | Choose which cards to show, reorder them and see today's classes, unread mail and recent changes at a glance. |
| Search | Press **Alt + K** to search messages, lecturers, contacts, grades, classes, FAQs and knowledge base articles. Skip Polish accents or enable typo tolerance. |
| Mail | Filter your inbox and archive by date, priority or read status. Previewing leaves the read status unchanged. Ctrl-click a message to toggle its selection without opening the preview. Shift-click the first and last message to select or deselect a range. Start on a checked message to deselect. Hold Ctrl+Shift for both clicks to invert the range. Press Ctrl+A in the results to select all matching messages across pages. You can also deselect them or invert the selection. Mark a single message, your selection or all indexed mail as read or unread. |
| Timetable | Browse this week and the next four, spot gaps and overlaps, compare a lecturer's schedule and export the displayed week as an ICS file. |
| Notifications | Review new messages, grade updates and timetable changes in one place. Optional desktop alerts work while a signed-in portal tab stays open. |
| Favorites | Star results or add your own HTTPS links for quick access from the dashboard. |

## Retrying a mail update

If a batch is interrupted, the dashboard checks both folders again. Review the counts before retrying. For a selection, the next click sends only selected messages still needing the change. If a selected message has disappeared, clear the selection and select again. Incomplete or conflicting folder data blocks batch actions.

## Moodle

Sign in to [Moodle](https://moodle2.e-wsb.pl/my/courses.php) and select **Włącz synchronizację Moodle** once on the MeritoGO dashboard or under **Narzędzia**. The extension loads visible courses and the next 30 days of assignment deadlines and quiz closures on page load and every 30 minutes while the tab is visible. Search with **Alt + K** or select **Kursy i terminy**. If your session expires, sign in again and return to MeritoGO.

The browser remembers one account pairing. Results stay in tab memory and are visible to scripts on meritogo.pl. **Wyłącz synchronizację** removes the pairing and results.

A failed replacement leaves the current pairing intact. The userscript requires Web Locks to create a pairing. Without support for GM value change notifications, reload other tabs after disconnecting.

## Installation

1. [Download the source ZIP](https://github.com/Adiker/BetterMeritoGO/archive/refs/heads/main.zip) and extract it to a folder you can keep.
2. Open `chrome://extensions/` in Chrome or `brave://extensions/` in Brave. Enable **Developer mode**.
3. Click **Load unpacked** and select the extracted **`extension/`** folder containing `manifest.json`.
4. Open or reload [MeritoGO](https://meritogo.pl/) and sign in. Choose **Dostosuj pulpit** to arrange your dashboard.

To update, replace the files in the same folder, reload the extension and refresh the portal tab. If you use the [userscript](meritogo.user.js) instead, your manager must support `unsafeWindow`, GM storage and `GM_xmlhttpRequest` with access to moodle2.e-wsb.pl. Enable only one version at a time.

## Data and privacy

BetterMeritoGO uses your existing portal session with no developer-operated backend, analytics or ads. Some data, including favorites and timetable history, can remain in the browser after sign-out and is accessible to scripts on meritogo.pl. You can delete all local extension data at any time via **Ustawienia → Dane i prywatność → Usuń wszystkie dane dodatku** (clearing meritogo.pl site data alone leaves the Moodle pairing intact). See [Privacy](PRIVACY.md) for storage details and controls.

Deleting all data withdraws consent across tabs. Keep the deleting tab open until you see the result. If deletion is blocked, close the other MeritoGO tabs.

## Contributing

Issues and pull requests are welcome. Please use fictional examples in reports. See the [contribution guide](CONTRIBUTING.md) for local setup and tests.

[Changelog](CHANGELOG.md) · [Architecture](ARCHITECTURE.md) · [Detailed guide in Polish](docs/guide.pl.md) · [GPL-3.0-only](LICENSE)
