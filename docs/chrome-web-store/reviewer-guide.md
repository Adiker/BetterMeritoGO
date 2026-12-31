# Chrome Web Store test instructions for 2.2.2

## Access

BetterMeritoGO is an independent extension for existing students. Full functionality requires an authorized MeritoGO account with an active study context. Optional Moodle tests require a matching signed-in session on moodle2.e-wsb.pl. The publisher cannot create university accounts. No credentials are embedded in the package.

## Review steps

1. Visit https://meritogo.pl/ in a fresh Chrome profile. Select **Nie teraz** to leave the portal unchanged. Reload and select **Zgadzam się i włączam** to allow portal reads.
2. Sign in through the university and open the dashboard. Press **Alt + K** and search for **Plan zajęć**. Previewing a message leaves its status unchanged. Only with disposable test mail, select messages across inbox and archive. A shared ID counts once. After an interrupted batch, check both folders and the remaining count before clicking again. An incomplete index blocks batch changes. Avoid changing real mail.
3. Open **Plan zajęć** to view the week. In **Narzędzia**, switch between the original and customized layout.
4. Sign in at https://moodle2.e-wsb.pl/my/courses.php and return to MeritoGO. Click **Włącz synchronizację Moodle** once. Select **Kursy i terminy**. Reload MeritoGO and verify automatic refresh. If redirected to sign in, complete login in the Moodle tab and retry. The worker rejects redirects and clears stale results on failure. Select **Wyłącz synchronizację** to remove the pairing.
5. In a disposable profile only, open a second portal tab and save a test link in Settings. Check the link on both dashboards. If another authorized test account is available, switch accounts and verify that the link and first archive are absent. In the first tab choose **Ustawienia → Dane i prywatność → Usuń wszystkie dane dodatku** twice. Keep the deleting tab open until confirmation. Close other portal tabs if deletion is blocked. Verify that the dashboard stops in both tabs and the consent prompt reappears after restarting Chrome.

## Implementation

The main-world dashboard uses the signed-in Nuxt client. A separate isolated bridge sends fixed commands to the bundled Moodle service worker. The packaged worker `moodle-worker.js` uses HTTPS and a transient Moodle request key. It stores one pair of hashes in extension local storage. All executable code is packaged. Desktop alerts default to off.

Synthetic tests are available at https://github.com/Adiker/BetterMeritoGO/tree/main/tests with Node.js 26, `npm ci` and `npm test`. They require no university account.
