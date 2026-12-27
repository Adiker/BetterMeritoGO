# Chrome Web Store Publication Checklist — BetterMeritoGO

Use this checklist before uploading `dist/bettermeritogo-2.2.0-chrome-web-store.zip` to the Chrome Web Store Developer Dashboard.

## 1. Repository & Code Readiness

- [x] `extension/manifest.json` uses Manifest V3, version `2.2.0`, `minimum_chrome_version: "111"`, `default_locale: "pl"`, localized `description` (<= 132 chars), `homepage_url`, and icons `16`, `32`, `48`, `128`.
- [x] Content scripts run on `https://meritogo.pl/*`. The worker uses `storage` and host access to `https://moodle2.e-wsb.pl/*`.
- [x] Zero remote code, zero `eval()` / `new Function()`, zero analytics/telemetry/ads.
- [x] Clear unofficial branding in manifest descriptions, Settings dialog, icons, and store copy (no university trademarks or official logos).
- [x] Privacy controls verified: `resetIndex()` purges personal dashboard cards on logout/session loss; Settings includes two-step **Usuń wszystkie dane dodatku** button.
- [x] `build.sh` and generated `meritogo.user.js` match `manifest.json` (`name`, `version`, `match`).
- [x] Automated test suite (`npm test`) passes with regression tests.
- [x] Reproducible ZIP package builds and passes automated validation (`npm run package && npm run validate:package`).
- [ ] Check Moodle login, consent, courses and deadlines with a signed-in university account.
- [ ] Changes merged to `main` and pushed to GitHub so `PRIVACY.md` URL is up to date for reviewers.

## 2. Store Listing Assets (All Synthetic Data)

- [x] Store icon `128×128` PNG (`docs/chrome-web-store/assets/store-icon-128.png`, 96×96 artwork + 16 px padding).
- [x] Extension icons `16`, `32`, `48`, `128` PNG bundled inside `extension/icons/`.
- [x] 5 screenshots `1280×800` PNG rendered with 100% fictional Polish student data (`docs/chrome-web-store/assets/screenshot-*.png`).
- [x] Small promotional tile `440×280` PNG (`docs/chrome-web-store/assets/promo-small-440x280.png`).
- [x] Polish and English store descriptions & short descriptions (`docs/chrome-web-store/listing.md`).
- [ ] Optional: Record a 60–90 s unlisted demo video showing the UI on synthetic data and insert link in reviewer notes.

## 3. Chrome Web Store Developer Dashboard Configuration

- [ ] Developer account verified (one-time $5 registration fee paid, 2FA enabled, contact email verified in **Account** tab).
- [ ] Upload `dist/bettermeritogo-2.2.0-chrome-web-store.zip` in **Package**.
- [ ] Fill **Store listing** (Polish default + English localized listing) from `docs/chrome-web-store/listing.md`.
- [ ] Select category **Workflow & Planning**.
- [ ] Upload screenshots and small promo tile from `docs/chrome-web-store/assets/`.
- [ ] Fill **Privacy practices** (Single Purpose, host & `world: "MAIN"` justification, Remote Code = No, Data Usage checkboxes, 3 Limited Use certifications, Privacy Policy URL) from `docs/chrome-web-store/privacy-practices.md`.
- [ ] Paste reviewer instructions (including demo video link) from `docs/chrome-web-store/reviewer-guide.md`.
- [ ] Set **Distribution** visibility (Public, regions: All regions or Poland/EU as desired) and submit for review.

## 4. Post-Approval Follow-up

- [ ] Verify the live Chrome Web Store listing renders icons, screenshots, and localized Polish/English descriptions properly.
- [ ] Install the published extension from Chrome Web Store in a clean Chrome profile and verify behavior on `https://meritogo.pl/`.
- [ ] Update `README.md` and `README.pl.md` installation sections with the live Chrome Web Store link.
- [ ] Create Git tag `v2.2.0` and GitHub Release (only when ready to publish).
