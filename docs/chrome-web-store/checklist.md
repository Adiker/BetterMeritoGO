# BetterMeritoGO 2.2.2 submission checklist

## Verify the candidate

- [ ] On Node.js 26 run `npm ci`, `npm test`, `npm run build`, `git diff --exit-code -- meritogo.user.js`, `npm run package` and `npm run validate:package`. Compare the ZIP digest with the approved CI build. Upload only `dist/bettermeritogo-2.2.2-chrome-web-store.zip` (11 runtime files, manifest at root). Extract the inner ZIP from the Actions artifact first.
- [ ] Check that version 2.2.2 is higher than the version in the publisher dashboard. Verify the two site patterns and storage permission against 2.2.1. The new entry point is `moodle-worker.js`. No additional site access is needed.
- [ ] Use a disposable profile for the [review steps](reviewer-guide.md). For the upgrade, load the v2.2.1 release ZIP unpacked, save a favorite and pair Moodle using test data. Close portal tabs, replace the contents of the same directory with 2.2.2 and reload the extension. Verify the ID, retained consent, preferences, favorite and automatic Moodle refresh. Repeat with a browser restart. Check both layouts, narrow screens, two tabs and deletion after restart.
- [ ] After merge, open the [public policy](https://github.com/Adiker/BetterMeritoGO/blob/main/PRIVACY.md) signed out. Verify it matches this version, including local processing, Moodle data shared with MeritoGO, retention, deletion and Limited Use. Keep prior GitHub releases intact.

## Publisher dashboard

- [ ] In the [Developer Dashboard](https://chrome.google.com/webstore/devconsole), verify account ownership, contact email, two-step verification, registration, trader status and applicable regional declarations. Check for an existing item or draft before creating anything.
- [ ] For an existing item select **Package → Upload New Package**. For a first submission with no item, choose **Add new item**. Check the uploaded version, package warnings and permission changes.
- [ ] Complete **Store listing** with [Polish and English copy](listing.md), support URL, [icon](assets/store-icon-128.png), screenshots 1–4 and [Moodle](assets/screenshot-5-moodle.png). Check the preview and [small promotional tile](assets/promo-small-440x280.png).
- [ ] In **Privacy practices**, review [data categories and justifications](privacy-practices.md), enter the public policy URL and have the publisher verify each certification. Local processing still requires disclosure.
- [ ] Provide [Test instructions](reviewer-guide.md). Arrange authorized test access privately if required. Never submit a student's credentials. Verify visibility, countries and pricing under **Distribution**.
- [ ] Only with publication authorization, choose **Submit for review**. For a separate launch decision disable automatic publishing in the confirmation dialog. Monitor review status and the staged submission deadline. Publish manually within 30 days of approval or resubmit if the draft expires.

Google documentation covers [updates](https://developer.chrome.com/docs/webstore/update), [first publication](https://developer.chrome.com/docs/webstore/publish), [privacy fields](https://developer.chrome.com/docs/webstore/cws-dashboard-privacy), [local data](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq) and [review access](https://developer.chrome.com/docs/webstore/cws-dashboard-test-instructions).
