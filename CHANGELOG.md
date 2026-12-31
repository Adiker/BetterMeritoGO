# Changelog

All notable changes to BetterMeritoGO are documented in this file.

## [2.2.2] — Release candidate / Kandydat do wydania

- Read the Moodle courses page directly to avoid a dashboard redirect. Keep automatic redirects disabled. A new worker filename prevents Chrome from reusing the previous worker during an unpacked upgrade.
- Recheck account ownership on folder errors, block inconsistent batches and reconcile interrupted mail changes before a manual retry.
- Stop stale Moodle pairing requests and preserve the previous pairing on failure.
- Withdraw consent across tabs, isolate account caches and wait for deletion to finish before reporting success.

### Polski

- Dodatek pobiera stronę kursów Moodle bezpośrednio. Automatyczne przekierowania pozostają zablokowane. Zmiana nazwy pliku workera zapobiega użyciu poprzedniej wersji przy aktualizacji rozpakowanego rozszerzenia.
- Po błędzie folderu dodatek ponownie sprawdza konto. Blokuje operacje grupowe przy niespójnych danych i sprawdza stan poczty przed ponowieniem przerwanej zmiany.
- Spóźnione odpowiedzi Moodle nie przywracają anulowanego powiązania. Nieudana zmiana zachowuje poprzednie powiązanie.
- Wycofanie zgody obejmuje wszystkie karty. Dodatek oddziela dane kont i potwierdza usunięcie dopiero po zakończeniu operacji.

## [2.2.1] — 2026-12-27

- Ask for consent before reading portal data and stop the dashboard when local data is deleted.
- Encrypt local search content, favorites, schedule and tracking records. Migrate legacy records on first use per scope.
- Update Chrome Web Store descriptions, privacy disclosures, review instructions and Moodle screenshot.

## [2.2.0] — 2026-12-27

- Added opt-in automatic Moodle synchronization, a dashboard card and searchable tab-local results. The extension uses local storage for the account pairing and host access to moodle2.e-wsb.pl for read-only requests.

## [2.1.0] — Chrome Web Store Release Candidate

### Added
- **Explicit mail read/unread actions and multi-selection:** Mark individual messages from the local preview, select multiple messages across queries, folders, and pages (checkboxes, `Ctrl`-click, `Shift`-click range, `Ctrl+Shift`-click range inversion, `Ctrl+A`, select/deselect/invert matching buttons), or update all indexed mail across inbox and archive with session ownership checks.
- **One-place local data wipe:** Added **Ustawienia → Dane i prywatność → Usuń wszystkie dane dodatku** with a two-step confirmation to clear all extension `localStorage` keys (`bettermeritogo.*`, `mg-search-shortcut-v1`) and the `meritogo-search-v1` IndexedDB store without signing out of MeritoGO.
- **Chrome Web Store packaging and metadata:** Added original 16, 32, 48, and 128 px PNG icons, localized Polish and English manifest descriptions (`_locales/pl`, `_locales/en`), `minimum_chrome_version: "111"`, `homepage_url`, explicit `run_at` / `all_frames`, reproducible ZIP packaging and validation (`npm run package`, `npm run validate:package`), CI artifact upload, and publication materials under `docs/chrome-web-store/`.

### Fixed & Improved
- **Session-loss & logout isolation:** Reordered `resetIndex()` so personal dashboard cards (`#mg-cards`) and favorites are purged immediately from the DOM when a session ends or changes, preventing stale cards or preview closures from lingering.
- **Hidden iframe scan safety:** Wrapped frame polling in `try/catch` and abort immediately on cross-origin errors or `/login` / `/logout` / password-form redirects.
- **Cross-tab storage clearing:** Handled full `localStorage.clear()` (`storage` events with `key === null`) for timetable snapshots, preferences, and keyboard shortcut state.
- **Stability & resource cleanup:** Cleared timeout timers inside `identity()`, cleared temporary `<template>` content after `plainText()`, reused in-memory `currentPlan` lecturer cache when tracking is disabled, added defensive checks for variable portal API payloads, and cleaned up active tasks/DB handles on non-bfcache `pagehide`.
- **Accessibility:** Added `aria-haspopup="dialog"` on Settings and Timetable buttons, focused dialog close controls when opening Timetable and Notification Center, and preserved keyboard focus inside `#mg-board` during background page mutations.

## [2.0.2]

### Fixed
- Improved timetable event matching when simultaneous classes arrive in a different order.
- Added two-read confirmation for omitted graded subjects before raising a missing-subject notice.
- Isolated private module synchronization so a missing mail client does not block contacts, lecturers, grades, or timetable updates.

## [2.0.1]

### Added
- Customizable dashboard ("Mój pulpit"), optional desktop notifications, bilingual documentation (`README.md` / `README.pl.md`), privacy notice (`PRIVACY.md`), architecture overview (`ARCHITECTURE.md`), and GitHub Actions CI.
