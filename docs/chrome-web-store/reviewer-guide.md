# Chrome Web Store — Reviewer Instructions

Paste or adapt the text below into the **Test instructions** / **Notes for reviewers** field in the Chrome Web Store Developer Dashboard (under **Privacy practices -> Justification / Testing instructions**).

---

## Copy-paste text for Chrome Web Store Reviewer

```text
BetterMeritoGO is an unofficial, open-source (GPL-3.0-only) usability extension exclusively for the MeritoGO university student portal (https://meritogo.pl/). It has no backend server, no analytics, no remote code, and requests zero Chrome API permissions.

1. Authentication limitation (closed university portal):
https://meritogo.pl/ is a closed student portal operated by WSB Merito University. Access requires an active university student enrollment, so we cannot create or share a synthetic student account on the live portal without violating university IT rules.

To help you verify all functionality cleanly and transparently:
- Demo video (unlisted screencast showing the extension running on synthetic mock data / real portal layout): [INSERT UNLISTED VIDEO URL BEFORE SUBMISSION]
- Full unminified source code & automated jsdom + fake-indexeddb test suite: https://github.com/Adiker/BetterMeritoGO
- Static local layout preview (no login required): open preview.html from the repository in Chrome to see the dashboard layout, search bar, settings modal, and responsive grid.

2. How the extension works on https://meritogo.pl/:
- The extension injects one CSS file (layout.css) and one plain JS content script (dashboard.js) into the top frame of https://meritogo.pl/* using "world": "MAIN" (minimum_chrome_version: 111).
- Why "world": "MAIN" is needed: MeritoGO is a Nuxt/Vue SPA whose authenticated API client lives on #__nuxt.__vue_app__.config.globalProperties.$nuxt ($user and $api). Running in the MAIN world allows reusing the user's already signed-in portal client without touching credentials or tokens. Because the extension has no service worker and uses no chrome.* APIs, no privileged extension APIs are exposed to the page.
- On login/logout pages or when a password input is present, the extension immediately resets its working state and removes its toolbar from the DOM.
- All data processing stays local in the browser:
  * Message previews, contacts, lecturers, and grade values stay in tab memory only.
  * Public/informational portal pages (FAQ, knowledge base) are cached in site IndexedDB ("meritogo-search-v1") with 24-hour pruning.
  * Preferences, pinned references, normalized weekly timetable snapshots, and opaque notification tracking IDs/hashes are stored in site localStorage, scoped per SHA-256 hash of (userId, study context, language).
  * Mail read/unread status is NEVER modified on preview; $api.messages.patchAs() is called only when the user explicitly clicks a mark-read or mark-unread button.
  * Settings -> "Dane i prywatność" -> "Usuń wszystkie dane dodatku" provides a two-step control to delete all extension localStorage keys and IndexedDB records without signing out of MeritoGO.

3. Verification without portal credentials:
- Load the submitted ZIP in Chrome 111+ and inspect manifest.json, layout.css, and dashboard.js (all code is human-readable and unminified).
- Navigate to https://meritogo.pl/ — on the unauthenticated login page, confirm that the extension stays inactive and does not inject UI or make requests.
- To verify automated behavior locally: run `npm ci && npm test` in Node.js 26 from the repository root (exercises search, mail preview/selection/mark-read, timetable diffing & ICS export, notifications, session isolation, and data deletion using synthetic fixtures).
```

---

## Maintainer Action Note Before Submitting

Google Chrome Web Store reviewers frequently reject extensions whose core UI is behind authentication if they cannot observe the live UI at all. Before clicking **Submit for review**:

1. Record a **60–90 second unlisted YouTube / Google Drive video** demonstrating the extension's UI (you can record either using synthetic mock fixtures in Chrome or with all personal student data blurred/redacted — **never expose real personal emails, grades, or student IDs**).
2. Paste that video URL into the `[INSERT UNLISTED VIDEO URL BEFORE SUBMISSION]` placeholder above.
3. Verify that `https://github.com/Adiker/BetterMeritoGO/blob/main/PRIVACY.md` is live on `main` and accessible without login.
