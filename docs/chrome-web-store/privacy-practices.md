# Chrome Web Store — Privacy Practices & Permission Justifications

This document maps directly to the **Privacy practices** tab in the Chrome Web Store Developer Dashboard and reflects the exact runtime behavior of `extension/dashboard.js` and `extension/manifest.json`.

---

## 1. Single Purpose Description

```text
Enhance the MeritoGO student portal (https://meritogo.pl/) with unified local search, a customizable dashboard, weekly timetable view, change history, and explicit mail read/unread controls.
```

---

## 2. Permission & Access Justifications

BetterMeritoGO requests **no** `permissions`, `optional_permissions`, or `host_permissions` in `manifest.json`. It declares a single content script strictly limited to `https://meritogo.pl/*`.

### Host access (`content_scripts.matches`: `https://meritogo.pl/*`)

```text
The extension operates exclusively on https://meritogo.pl/ to inject the search panel, customizable dashboard, weekly timetable dialog, notification center, and layout improvements into the MeritoGO student portal. No other websites or origins are accessed.
```

### Execution world (`content_scripts.world`: `"MAIN"`)

```text
MeritoGO is a Nuxt/Vue single-page application that exposes its authenticated portal client ($user and $api) on the #__nuxt.__vue_app__ DOM property in the page's JavaScript context. Static content_scripts with "world": "MAIN" (requiring Chrome 111+) allow the extension to reuse the portal's existing signed-in Nuxt API client for read-only search/timetable queries and explicit user-triggered mail read/unread actions, without reading credentials, bypassing authentication, or injecting inline scripts. The extension uses no chrome.* extension APIs, no background service worker, and no externally_connectable endpoints, so no privileged extension capabilities are exposed to the page.
```

### Remote code declaration

- **Are you using remote code?** -> **`No, I am not using remote code.`**
- **Rationale:** All JavaScript (`dashboard.js`) and CSS (`layout.css`) are bundled directly inside the submitted ZIP package. The extension never uses `eval()`, `new Function()`, or external `<script>` tags. HTML snippets returned by MeritoGO APIs are stripped to plain text inside an inert `<template>` element before rendering via `textContent`.

### Optional browser site permission (`Notification` Web API — not a manifest permission)

- Desktop notifications are **disabled by default**.
- Only when the user explicitly clicks **Włącz powiadomienia** in Settings does the page call the standard Web `Notification.requestPermission()` API for `https://meritogo.pl/`.
- Notifications contain only a category label and count (never message subjects, bodies, senders, or grade values).

---

## 3. Data Usage Disclosures (Chrome Web Store Privacy Practices)

> **Important note on Chrome Web Store definitions:** Google's Chrome Web Store User Data Policy defines "collection" broadly to include reading, processing, or storing user data locally on the user's device, **even when zero data is transmitted to the developer or any third party**. Therefore, the checkboxes below disclose what data the extension processes locally on `https://meritogo.pl/` while certifying that it is **never** sold, transferred to third parties, or sent to any developer server.

| CWS Data Category | Check? | Accurate explanation (matches code & `PRIVACY.md`) |
| --- | --- | --- |
| **Personally identifiable information** | **Yes** | Reads the signed-in portal user ID and study context ID locally in memory (hashed with SHA-256 to namespace local browser storage keys per account) and displays lecturer/sender names from MeritoGO in search/timetable views. Never leaves `meritogo.pl` or the user's browser. |
| **Health information** | No | Not accessed or processed. |
| **Financial and payment information** | No | Not accessed or processed (only static navigation route links such as `/finances/account` exist in the route list; no payment or account balance API is called). |
| **Authentication information** | No | Never reads, stores, or transmits passwords, cookies, or auth tokens. Reuses the portal's existing signed-in Nuxt client and immediately clears in-memory state when a login/password form or `/login` / `/logout` route appears. |
| **Personal communications** | **Yes** | Reads inbox and archive messages from the signed-in MeritoGO portal client into **tab memory only** for local search, plain-text preview, and explicit mark-read/unread actions. Only opaque message IDs (never subjects or bodies) are stored in `localStorage` for change detection when notification tracking is enabled. |
| **Location** | No | Not accessed or processed. |
| **Web history** | No | Does not collect or track browsing history outside `https://meritogo.pl/`. |
| **User activity** | No | No analytics, click tracking, or telemetry. |
| **Website content** | **Yes** | Reads MeritoGO portal pages, FAQs, knowledge base articles, grades, contacts, and weekly timetable events locally to power search, dashboard cards, ICS calendar export, and change history. Informational pages are cached in site IndexedDB for up to 24 hours; normalized timetable snapshots and grade comparison hashes (never raw grade values or message bodies) are stored locally in `localStorage` unless disabled or cleared by the user. |

---

## 4. Required Certifications

Check all three Limited Use certifications in the Developer Dashboard:

1. `[x]` **I do not sell or transfer user data to third parties, outside of the approved use cases.**
2. `[x]` **I do not use or transfer user data for purposes that are unrelated to my item's single purpose.**
3. `[x]` **I do not use or transfer user data to determine creditworthiness or for lending purposes.**

---

## 5. Privacy Policy URL

- **URL to enter in CWS Dashboard:** `https://github.com/Adiker/BetterMeritoGO/blob/main/PRIVACY.md`
- Ensure `PRIVACY.md` is pushed to the `main` branch and publicly reachable before submitting the extension for review.
