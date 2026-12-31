# Chrome Web Store — Privacy Practices & Permission Justifications

Publisher review notes for the 2.2.2 MV3 ZIP. Check the live form and [privacy notice](../../PRIVACY.md) before signing. The separate userscript is outside this submission.

---

## 1. Single Purpose Description

```text
Enhance the MeritoGO student portal (https://meritogo.pl/) with unified local search, a customizable dashboard, weekly timetable view, change history, optional Moodle courses and deadlines, and explicit mail read/unread controls.
```

---

## 2. Permission & Access Justifications

Content scripts run only on `https://meritogo.pl/*`. The `storage` permission retains the two hashes needed to remember a single account pairing across reloads. Host access to `https://moodle2.e-wsb.pl/*` lets the worker read the fixed Moodle courses page (`/my/courses.php`) without following redirects and call two fixed AJAX methods after opt-in. The worker returns course and deadline metadata to the MeritoGO tab.

### Execution world (`content_scripts.world`: `"MAIN"`)

```text
MeritoGO is a Nuxt/Vue single-page application that exposes its authenticated portal client ($user and $api) on the #__nuxt.__vue_app__ DOM property in the page's JavaScript context. Static content_scripts with "world": "MAIN" (requiring Chrome 111+) allow the extension to reuse the portal's existing signed-in Nuxt API client for read-only search/timetable queries and explicit user-triggered mail read/unread actions, without reading credentials, bypassing authentication, or injecting inline scripts. An isolated bridge forwards fixed synchronization commands through runtime messaging to the service worker.
```

### Remote code declaration

- **Are you using remote code?** -> **`No, I am not using remote code.`**
- **Rationale:** All JavaScript (`dashboard.js`, `bridge.js`, `moodle-worker.js`) and CSS (`layout.css`) are bundled directly inside the submitted ZIP package. The extension never uses `eval()`, `new Function()`, or external `<script>` tags. HTML snippets returned by MeritoGO APIs are stripped to plain text inside an inert `<template>` element before rendering via `textContent`.

### Optional browser site permission (`Notification` Web API — not a manifest permission)

- Desktop notifications are **disabled by default**.
- Only when the user explicitly clicks **Włącz powiadomienia** in Settings does the page call the standard Web `Notification.requestPermission()` API for `https://meritogo.pl/`.
- Notifications contain only a category label and count (never message subjects, bodies, senders, or grade values).

---

## 3. Data Usage Disclosures (Chrome Web Store Privacy Practices)

> **Important note on Chrome Web Store definitions:** Google's Chrome Web Store User Data Policy defines "collection" broadly to include reading, processing, or storing user data locally on the user's device, **even when zero data is transmitted to the developer or any third party**. Therefore, the checkboxes below disclose what data the extension processes locally on MeritoGO and Moodle. After opt-in, the extension exposes course and deadline metadata to the MeritoGO page. MeritoGO receives explicit status writes and follow-up mailbox reads. Site storage includes consent, a random ID for new grants, preferences and per-account records. Deleting all data withdraws consent across tabs and requests removal of the pairing and site records. No data is sold or sent to a developer server.

| CWS Data Category | Check? | Accurate explanation (matches code & `PRIVACY.md`) |
| --- | --- | --- |
| **Personally identifiable information** | **Yes** | Reads the signed-in portal user ID and study context ID locally in memory (hashed with SHA-256 to namespace local browser storage keys per account) and displays lecturer/sender names from MeritoGO in search/timetable views. A hash binds the Moodle account to the portal scope. |
| **Health information** | No | No dedicated health data source. |
| **Financial and payment information** | No | No payment or balance API. The extension includes a finance navigation link. |
| **Authentication information** | **Yes** | Uses the Moodle request verification key in memory only for same-site AJAX requests. No password collection or persistent token storage. Reuses the portal's existing signed-in Nuxt client and immediately clears in-memory state when a login/password form or `/login` / `/logout` route appears. |
| **Personal communications** | **Yes** | Reads inbox and archive messages from the signed-in MeritoGO portal client into **tab memory only** for local search, plain-text preview, and explicit mark-read/unread actions. Message IDs and change metadata (never subjects or bodies) are stored in `localStorage` for change detection when notification tracking is enabled. |
| **Location** | No | No device geolocation. Timetables may include classroom names. |
| **Web history** | No | No browser history API or visit log. The site index includes portal paths and refresh timestamps. |
| **User activity** | No | No analytics or telemetry. UI controls handle keyboard and mouse input for local features. |
| **Website content** | **Yes** | Imports course and activity names, IDs, types and deadlines into MeritoGO tab memory after opt-in. Reads MeritoGO portal pages, FAQs, knowledge base articles, grades, contacts, and weekly timetable events locally to power search, dashboard cards, ICS calendar export, and change history. Informational pages are encrypted in site IndexedDB and pruned on open after 24 hours; normalized timetable snapshots and grade comparison hashes (never raw grade values or message bodies) are encrypted in site `localStorage` unless disabled or cleared by the user. |

---

Free-form messages, site content and user-entered links can contain sensitive details. The extension processes these as communications or content. Reassess the suggested categories against the current form, including custom links, cached URLs, classroom details and notification preferences.

## 4. Required Certifications

The publisher must review and confirm each applicable certification in the Developer Dashboard before submission.

1. `[ ]` **I do not sell or transfer user data to third parties, outside of the approved use cases.**
2. `[ ]` **I do not use or transfer user data for purposes that are unrelated to my item's single purpose.**
3. `[ ]` **I do not use or transfer user data to determine creditworthiness or for lending purposes.**

---

## 5. Privacy Policy URL

- **URL to enter in CWS Dashboard:** `https://github.com/Adiker/BetterMeritoGO/blob/main/PRIVACY.md`
- Ensure `PRIVACY.md` is pushed to the `main` branch and publicly reachable before submitting the extension for review.
