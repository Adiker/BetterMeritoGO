# Chrome Web Store submission

## Release preparation

- [ ] Run `npm ci`, `npm test`, `npm run build`, `npm run package` and `npm run validate:package` on Node.js 26. Check the generated diff and upload only the versioned extension ZIP from `dist/`.
- [ ] Verify first use, decline, reload, search, timetable, Moodle opt-in and withdrawal on desktop and narrow screens in a clean Chrome profile. Check upgrade from 2.2.0 and both dashboard layouts.
- [ ] Publish the matching [privacy notice](../../PRIVACY.md) and review instructions. Verify the public policy URL anonymously, including the Limited Use statement and retention details.
- [ ] Check the release commit and CI artifact match the candidate. Keep the existing GitHub v2.2.0 release intact.

## Developer Dashboard

- [ ] Verify developer registration, email, two-step verification, publisher identity and any required trader and regional declarations. Check item ownership and version before upload.
- [ ] Use [listing](listing.md) for Polish and English descriptions, homepage and support. Check the store preview. Use [the icon](assets/store-icon-128.png), screenshots 1–4 and [Moodle](assets/screenshot-5-moodle.png). The [small promotional tile](assets/promo-small-440x280.png) is available separately.
- [ ] Review [privacy practices](privacy-practices.md) against the actual form. Enter the public privacy URL, justify site access and storage, and confirm the certifications as publisher.
- [ ] Add [test instructions](reviewer-guide.md). If reviewer access is required, arrange an authorized test account privately. Never provide a student's credentials. A synthetic demonstration video can supplement the instructions.
- [ ] Confirm visibility, pricing and distribution countries, resolve dashboard warnings, then submit for review when authorized.

See [publishing](https://developer.chrome.com/docs/webstore/publish), [listing](https://developer.chrome.com/docs/webstore/cws-dashboard-listing) and [review access](https://developer.chrome.com/docs/webstore/cws-dashboard-test-instructions).
