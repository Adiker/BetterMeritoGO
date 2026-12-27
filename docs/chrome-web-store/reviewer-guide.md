# Chrome Web Store test instructions

## Access

BetterMeritoGO is an independent extension for existing students. Full functionality requires an authorized MeritoGO account with an active study context. Optional Moodle tests require a matching signed-in session on moodle2.e-wsb.pl. The publisher cannot create university accounts. No credentials are embedded in the package.

## Review steps

1. Visit https://meritogo.pl/ in a fresh Chrome profile. Select **Nie teraz** to leave the portal unchanged. Reload and select **Zgadzam się i włączam** to allow portal reads.
2. Sign in through the university and open the dashboard. Press **Alt + K** and search for **Plan zajęć**. Previewing a message leaves its status unchanged. Avoid using the explicit read/unread buttons on real mail.
3. Open **Plan zajęć** to view the week. In **Narzędzia**, switch between the original and customized layout.
4. Sign in at https://moodle2.e-wsb.pl/my/ and return to MeritoGO. Click **Włącz synchronizację Moodle** once. Select **Kursy i terminy**. Reload MeritoGO and verify automatic refresh. Select **Wyłącz synchronizację** to remove the pairing.
5. In a disposable profile only, choose **Ustawienia → Dane i prywatność → Usuń wszystkie dane dodatku** twice. Reload to verify the consent prompt reappears.

## Implementation

The main-world dashboard uses the signed-in Nuxt client. A separate isolated bridge sends fixed commands to the bundled Moodle service worker. The worker uses HTTPS and a transient Moodle request key. It stores one pair of hashes in extension local storage. All executable code is packaged. Desktop alerts default to off.

Synthetic tests are available at https://github.com/Adiker/BetterMeritoGO/tree/main/tests with Node.js 26, `npm ci` and `npm test`. They require no university account.
