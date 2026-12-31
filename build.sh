#!/bin/sh
set -eu
cd "$(dirname "$0")"
{
cat <<'HEADER'
// ==UserScript==
// @name         BetterMeritoGO
// @version      2.2.2
// @match        https://meritogo.pl/*
// @connect      moodle2.e-wsb.pl
// @grant        GM_xmlhttpRequest
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_deleteValue
// @grant        GM_addValueChangeListener
// @grant        unsafeWindow
// @run-at       document-idle
// @noframes
// ==/UserScript==
(() => {
if (location.hostname !== "meritogo.pl") return;
const style = document.createElement('style');
style.textContent = `
HEADER
cat extension/layout.css
echo '`;
document.head.append(style);
})();'
cat extension/bridge.js
cat extension/moodle-worker.js
cat extension/dashboard.js
} > meritogo.user.js
node --check meritogo.user.js
