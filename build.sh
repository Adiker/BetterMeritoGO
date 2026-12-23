#!/bin/sh
set -eu
cd "$(dirname "$0")"
{
cat <<'HEADER'
// ==UserScript==
// @name         BetterMeritoGO
// @version      2.1.0
// @match        https://meritogo.pl/*
// @grant        none
// @run-at       document-idle
// @noframes
// ==/UserScript==
(() => {
const style = document.createElement('style');
style.textContent = `
HEADER
cat extension/layout.css
echo '`;
document.head.append(style);
})();'
cat extension/dashboard.js
} > meritogo.user.js
node --check meritogo.user.js
