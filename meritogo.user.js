// ==UserScript==
// @name         BetterMeritoGO
// @version      2.2.1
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
main.v-main > .v-container:has(.grid__container, .ex-messages-list) {
  max-width: 1920px !important;
  margin-inline: auto;
}
main .grid__container { container-type:inline-size }
#mg-tools {
  display:flex; align-items:center; gap:12px; flex-wrap:wrap;
  padding:12px 0 18px; color:#183358; font:500 15px/1.5 system-ui,sans-serif;
}
#mg-tools input, #mg-tools button {
  box-sizing:border-box; border:1px solid #a2b5cb; border-radius:10px;
  padding:11px 16px; background:white; color:#143462; font:inherit;
}
#mg-tools input { flex:1 1 320px; min-width:0; font-size:16px }
#mg-tools button { cursor:pointer; font-weight:650 }
#mg-tools button:hover { background:#e2eeff }
#mg-tools :focus-visible, .mg-grid :focus-visible {outline:3px solid #1265ce; outline-offset:2px}
#mg-tools output {font-variant-numeric:tabular-nums}
.grid__container .vue-grid-layout.mg-grid {
  display:grid!important; grid-template-columns:repeat(3,minmax(0,1fr));
  height:auto!important; margin:0!important; gap:20px; padding-bottom:24px;
}
.mg-grid > .vue-grid-item:has(.dashboard-widget__container) {
  position:relative!important; inset:auto!important; transform:none!important;
  width:auto!important; min-width:0; height:clamp(440px,51vh,580px)!important;
  transition:none!important; order:4;
}
.mg-grid > .vue-grid-item[data-mg-order="1"] {order:1}
.mg-grid > .vue-grid-item[data-mg-order="2"] {order:2}
.mg-grid > .vue-grid-item[data-mg-order="3"] {order:3}
.mg-grid .dashboard-widget__container {
  border:1px solid #d5e0ee!important; border-radius:16px!important;
  box-shadow:0 3px 10px #12325a0a!important; overflow:hidden;
}
.mg-grid .dashboard-widget__container > .v-card:has(h2) {
  border-bottom:1px solid #e1e9f4; padding-block:16px!important;
}
.mg-grid h2 {font-size:20px!important; color:#102e58!important; line-height:1.35!important}
.mg-grid .dashboard-widget__container > .tw-overflow-hidden {overflow:auto!important; min-height:0}
.mg-grid :is(p,.tw-text-sm,.tw-text-xs,.v-list-item-title,.v-list-item-subtitle) {
  font-size:15px!important; line-height:1.55!important; overflow-wrap:anywhere;
}
.mg-grid .v-list-item {height:auto!important; border-bottom:1px solid #e4ebf3}
.mg-grid .v-list-item:hover {background:#f0f6ff}
.mg-grid .v-list-item :is(.text-overflow-ellipsis,.tw-truncate,.v-list-item-title,.tw-line-clamp-2) {
  white-space:normal!important; -webkit-line-clamp:unset!important; overflow-wrap:anywhere;
}
.mg-grid .v-list-item .tw-line-clamp-2 {color:#465c77!important}
@container (max-width:1180px) {
  .grid__container .vue-grid-layout.mg-grid {grid-template-columns:repeat(2,minmax(0,1fr))}
}
@container (max-width:775px) {
  .grid__container .vue-grid-layout.mg-grid {grid-template-columns:minmax(0,1fr); gap:14px}
  #mg-tools input {flex-basis:100%}
}
.ex-messages-list .list-container > .tw-cursor-pointer {
  font-size:15px!important; line-height:1.5!important; min-width:0;
}
.ex-messages-list .list-container > .tw-cursor-pointer .tw-truncate {
  white-space:normal!important; overflow-wrap:anywhere;
}
.ex-messages-list .list-container > :nth-child(4n+3) .tw-truncate {
  display:-webkit-box; -webkit-box-orient:vertical; -webkit-line-clamp:3;
}
.ex-messages-list .list-container > :nth-child(8n+5 of .tw-cursor-pointer),
.ex-messages-list .list-container > :nth-child(8n+6 of .tw-cursor-pointer),
.ex-messages-list .list-container > :nth-child(8n+7 of .tw-cursor-pointer),
.ex-messages-list .list-container > :nth-child(8n+8 of .tw-cursor-pointer) {background-color:#f5f8fc}
#mg-tools {width:100%; min-width:0; box-sizing:border-box}
#mg-tools [hidden] {display:none!important}
#mg-tools output, #mg-results {flex:1 0 100%;min-width:0;overflow-wrap:anywhere}
#mg-results {max-height:45vh;overflow:auto;background:white;border:1px solid #a2b5cb;border-radius:12px}
#mg-results a {display:block;padding:12px 16px;color:#073d85;text-decoration:none;font-weight:650}
#mg-results a + a {border-top:1px solid #d4dfed}
#mg-results a:is(:hover,:focus) {background:#e8f2ff;outline-offset:-3px}
#mg-results small {display:block;font:400 14px/1.55 system-ui;color:#40546e}
#mg-tools input::placeholder {color:#51647b;opacity:1}
iframe.mg-reader {position:fixed;left:-2000px;top:0;width:1360px;height:900px;opacity:0;pointer-events:none;border:0}
html[data-darkreader-mode]:not([data-darkreader-scheme="light"]) #mg-tools {color-scheme:dark;color:#e3edf8!important}
html[data-darkreader-mode]:not([data-darkreader-scheme="light"]) #mg-tools :is(input,button,#mg-results) {
  color:#edf4ff!important;background:#1a222e!important;border-color:#53657c!important;
  -webkit-text-fill-color:currentColor!important;caret-color:#94caff!important;
}
html[data-darkreader-mode]:not([data-darkreader-scheme="light"]) #mg-tools input::placeholder {
  color:#b6c7dc!important;-webkit-text-fill-color:#b6c7dc!important
}
html[data-darkreader-mode]:not([data-darkreader-scheme="light"]) #mg-tools :is(button:hover,a:hover,a:focus) {background:#273c56!important}
html[data-darkreader-mode]:not([data-darkreader-scheme="light"]) #mg-tools :is(a,button,output) {color:#afd3ff!important;border-color:#41526a!important}
html[data-darkreader-mode]:not([data-darkreader-scheme="light"]) #mg-tools small {color:#d1dbe8!important}
html[data-darkreader-mode]:not([data-darkreader-scheme="light"]) #mg-tools :focus-visible {outline-color:#80baff!important}
html[data-darkreader-mode]:not([data-darkreader-scheme="light"]) .mg-grid h2 {color:#edf4ff!important}
html[data-darkreader-mode]:not([data-darkreader-scheme="light"]) .mg-grid .v-list-item .tw-line-clamp-2 {color:#c7d4e4!important}
html[data-darkreader-mode]:not([data-darkreader-scheme="light"]) .mg-grid .dashboard-widget__container,
html[data-darkreader-mode]:not([data-darkreader-scheme="light"]) .mg-grid .v-list-item,
html[data-darkreader-mode]:not([data-darkreader-scheme="light"]) .mg-grid .dashboard-widget__container > .v-card:has(h2) {border-color:#38485b!important}
html[data-darkreader-mode]:not([data-darkreader-scheme="light"]) .mg-grid .v-list-item:hover,
html[data-darkreader-mode]:not([data-darkreader-scheme="light"]) .ex-messages-list .list-container > .tw-cursor-pointer:nth-child(8n+5),
html[data-darkreader-mode]:not([data-darkreader-scheme="light"]) .ex-messages-list .list-container > .tw-cursor-pointer:nth-child(8n+6),
html[data-darkreader-mode]:not([data-darkreader-scheme="light"]) .ex-messages-list .list-container > .tw-cursor-pointer:nth-child(8n+7),
html[data-darkreader-mode]:not([data-darkreader-scheme="light"]) .ex-messages-list .list-container > .tw-cursor-pointer:nth-child(8n+8) {background-color:#202b39!important}
html[data-darkreader-mode]:not([data-darkreader-scheme="light"]) main .v-field:not(.v-field--disabled) {background-color:#1a222e!important;color:#edf4ff!important}
html[data-darkreader-mode]:not([data-darkreader-scheme="light"]) main .v-field :is(input,textarea,.v-label,.v-select__selection-text) {
  color:#e0eafa!important;caret-color:#94caff!important;-webkit-text-fill-color:currentColor!important
}
html[data-darkreader-mode]:not([data-darkreader-scheme="light"]) main .v-field :is(input,textarea)::placeholder {color:#b6c7dc!important;opacity:1}
html[data-darkreader-mode]:not([data-darkreader-scheme="light"]) main .v-field:not(.v-field--disabled) :is(input,textarea) {
  background-color:transparent!important; color-scheme:dark;
}
html[data-darkreader-mode]:not([data-darkreader-scheme="light"]) main .v-field .v-label {opacity:1!important}
#mg-tools #mg-scope {
  font:inherit; max-width:100%; min-width:0; border:1px solid #a2b5cb;
  background:#fff; color:#143462; padding:11px 12px; border-radius:10px; appearance:auto;
}
html[data-darkreader-mode]:not([data-darkreader-scheme="light"]) #mg-tools #mg-scope {
  background:#1a222e!important;color:#edf4ff!important;border-color:#53657c!important;
}
#mg-tools :is(#mg-mail,#mg-cache) {flex:0 1 auto;font-size:14px}
#mg-options, #mg-filters {
  display:flex; flex:1 0 100%; gap:10px 16px; flex-wrap:wrap; align-items:center;
  font-size:14px; min-width:0;
}
#mg-options label {display:flex; align-items:center; gap:7px; cursor:pointer}
#mg-tools #mg-options :is(button,input,select) {
  font:inherit; border:1px solid #a2b5cb; background:white; color:#143462;
  border-radius:8px; padding:6px 9px; appearance:auto; flex:none;
}
#mg-tools #mg-options input[type=checkbox] {width:17px;height:17px;accent-color:#1265ce}
#mg-tools #mg-results .mg-message {
  display:block; width:100%; text-align:left; white-space:normal; overflow-wrap:anywhere;
  padding:12px 16px; border:0; border-radius:0; border-bottom:1px solid #d4dfed;
}
#mg-results span {display:inline-block;font-size:12px;margin-left:10px;border:1px solid currentColor;padding:0 6px;border-radius:6px}
#mg-tools mark {background:#ffe168!important;color:#221b00!important;-webkit-text-fill-color:#221b00!important;border-radius:3px}
#mg-tools #mg-preview {
  box-sizing:border-box; width:min(740px,94vw); max-height:88dvh; margin:auto; position:fixed; inset:0;
  padding:clamp(16px,3vw,30px); border:1px solid #acbed3; border-radius:16px;
  background:#fff;color:#152e50; overflow-wrap:anywhere; box-shadow:0 20px 70px #001c4250;
}
#mg-preview[open] {display:flex;flex-direction:column;gap:12px}
#mg-preview::backdrop {background:#05172eb0}
#mg-preview > div {display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px}
#mg-preview h2 {font:700 21px/1.3 system-ui}
#mg-preview article {overflow:auto;white-space:pre-wrap;line-height:1.65;font-size:16px;padding:14px 6px 14px 0;border-block:1px solid #8997aa60}
#mg-preview a {color:#0654ad;text-decoration:underline}
#mg-tools :is(#mg-mark-read,#mg-mark-unread) {background:#15569c;color:white;max-width:100%}
#mg-tools :is(#mg-mark-read,#mg-mark-unread):disabled {opacity:.7;cursor:progress}
#mg-tools .mg-read-all {display:flex;flex-wrap:wrap;gap:6px 10px;max-width:100%;margin-block:6px}
#mg-tools .mg-read-all button {max-width:100%;white-space:normal;overflow-wrap:anywhere}
#mg-tools .mg-read-all button:disabled {opacity:.65;cursor:default}
#mg-tools .mg-read-all small {flex-basis:100%;line-height:1.4}
#mg-preview small:empty {display:none}
html[data-darkreader-mode]:not([data-darkreader-scheme="light"]) #mg-tools :is(#mg-preview,#mg-options select,#mg-options input,#mg-options button) {
  color-scheme:dark; background:#1a222e!important;color:#edf4ff!important;border-color:#53657c!important;
}
#mg-tools #mg-results .mg-message:hover {background:#e8f2ff}

/* BetterMeritoGO – search panel */
#mg-tools {
  --mg-surface:#fff; --mg-soft:#f3f7fc; --mg-line:#d5e0ed; --mg-ink:#132e52;
  --mg-muted:#4a607c; --mg-action:#1456ad; --mg-on-action:#fff; --mg-tint:#e7f1ff;
  container:mg / inline-size;
  background:var(--mg-surface); color:var(--mg-ink); padding:16px 18px; margin:10px 0 20px;
  border:1px solid var(--mg-line); border-radius:16px; gap:12px;
  box-shadow:0 4px 16px #163c700a;
}
html[data-darkreader-mode]:not([data-darkreader-scheme="light"]) #mg-tools {
  --mg-surface:#181f29; --mg-soft:#202c3b; --mg-line:#3b4e64; --mg-ink:#edf5ff;
  --mg-muted:#bdcde1; --mg-action:#93c4ff; --mg-on-action:#0e2645; --mg-tint:#243951;
  background:var(--mg-surface)!important;
}
#mg-brand {display:flex;align-items:center;gap:9px;letter-spacing:-.04em;font:750 18px/1.3 system-ui}
#mg-brand::before {
  content:"";width:28px;height:28px;border-radius:9px;
  background:linear-gradient(135deg,#1274eb,#1745a4);
  clip-path:polygon(0 0,100% 0,100% 42%,55% 42%,55% 58%,100% 58%,100% 100%,0 100%);
}
#mg-tools input[type=search] {flex:1 1 270px;background:var(--mg-soft);border-color:var(--mg-line)}
#mg-tools #mg-scope {border-color:var(--mg-line);font-weight:600}
#mg-settings summary {cursor:pointer;color:var(--mg-action);padding:9px 5px}
#mg-settings[open] {flex:1 0 100%;min-width:0}
#mg-settings > div {display:flex;gap:8px;flex-wrap:wrap}
#mg-settings button {font-size:14px;padding:7px 12px}
#mg-options {border-top:1px solid var(--mg-line);padding-top:12px;gap:10px 18px}
#mg-options span:empty {display:none}
#mg-options label {color:var(--mg-muted)}
#mg-tools :is(#mg-mail,#mg-cache) {font-size:13px;color:var(--mg-muted);font-weight:500}
#mg-tools #mg-results {border-color:var(--mg-line);background:var(--mg-surface);max-height:min(56vh,660px);overscroll-behavior:contain}
#mg-results .mg-person {
  display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;
  padding:15px 18px;color:var(--mg-ink);background:var(--mg-surface);
}
#mg-results .mg-person:not(:first-child) {border-top:1px solid var(--mg-line)}
#mg-results .mg-person:is(:hover,:focus-within) {background:var(--mg-soft)}
.mg-person > div:first-child {flex:1 1 240px;min-width:0}
.mg-person strong {font-size:16px;line-height:1.45}
.mg-person small {margin-top:3px}
#mg-results .mg-person > div:first-child a {padding:3px 0;font-size:13px}
#mg-results .mg-actions {display:flex;gap:8px;flex-wrap:wrap}
#mg-tools #mg-results .mg-actions :is(a,button) {
  display:inline-flex;align-items:center;justify-content:center;gap:8px;
  border:1px solid var(--mg-line)!important;border-radius:9px;min-height:40px;
  padding:8px 14px;font:650 14px/1.4 system-ui;
  color:var(--mg-action)!important;background:var(--mg-tint)!important;
}
#mg-tools #mg-results .mg-actions a:first-child {
  color:var(--mg-on-action)!important;background:var(--mg-action)!important;border-color:var(--mg-action)!important;
}
#mg-tools #mg-results .mg-actions a:hover {filter:brightness(.91)}
#mg-tools #mg-results .mg-actions a:focus-visible {outline-offset:2px}
#mg-results .mg-actions button:disabled {opacity:.55;cursor:not-allowed}
#mg-results .mg-actions :is(a,button)::before {
  content:"";width:16px;height:16px;background:currentColor;
  mask:center/contain no-repeat url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round'%3E%3Ccircle cx='12' cy='7' r='4'/%3E%3Cpath d='M4 21v-2a6 6 0 016-6h4a6 6 0 016 6v2'/%3E%3C/svg%3E");
}
#mg-results .mg-actions :is(a,button):last-child::before {
  mask-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round'%3E%3Crect x='3' y='5' width='18' height='16' rx='2'/%3E%3Cpath d='M7 3v4M17 3v4M3 10h18M8 15h3'/%3E%3C/svg%3E");
}
@container mg (max-width:810px) {
  #mg-brand {flex:1 0 100%}
  #mg-tools input[type=search] {flex-basis:100%}
  #mg-tools #mg-scope {flex:1;min-width:0}
}
@container mg (max-width:540px) {
  #mg-results .mg-person {padding:13px}
  .mg-person .mg-actions {width:100%}
  #mg-results .mg-actions > * {flex:1}
  #mg-options label {max-width:100%;flex-wrap:wrap}
  #mg-tools #mg-options select {max-width:100%}
}

/* BetterMeritoGO preferences and favorites */
#mg-tools.mg-no-counts :is(#mg-mail,#mg-cache), #mg-notice:empty {display:none!important}
#mg-tools #mg-favorites[aria-pressed=true], #mg-tools #mg-preferences:hover {
  background:var(--mg-tint)!important;color:var(--mg-action)!important;
}
#mg-tools :is(#mg-preferences,#mg-favorites) {padding:10px 13px;border-color:var(--mg-line);white-space:nowrap}
#mg-tools #mg-results .mg-result {
  display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;
  background:var(--mg-surface);border-bottom:1px solid var(--mg-line);
}
#mg-tools #mg-selection {
  display:flex;flex:1 0 100%;min-width:0;box-sizing:border-box;align-items:center;
  gap:8px;flex-wrap:wrap;padding:10px;border-radius:12px;background:var(--mg-tint);
}
#mg-tools #mg-selection button {max-width:100%;padding:8px 10px;font-size:14px;white-space:normal}
#mg-tools #mg-selection button:disabled {opacity:.6;cursor:default}
#mg-selection small:empty {display:none}
#mg-tools #mg-results .mg-result:has(.mg-select-mail) {grid-template-columns:auto minmax(0,1fr) auto}
#mg-tools #mg-results input.mg-select-mail {
  width:19px;height:19px;margin:10px 0 10px 12px;padding:0;cursor:pointer;accent-color:var(--mg-action);
}
#mg-tools #mg-results .mg-result:has(.mg-select-mail:checked) {background:var(--mg-tint);box-shadow:inset 3px 0 var(--mg-action)}
#mg-tools #mg-results .mg-result:is(:hover,:focus-within) {background:var(--mg-soft)}
#mg-tools #mg-results .mg-result > :is(a,.mg-person,.mg-message) {
  min-width:0;background:transparent!important;border:0!important;
}
#mg-tools #mg-results button.mg-star {
  width:40px;height:40px;padding:0;margin:0 10px 0 0;font:24px/1 system-ui;
  color:var(--mg-muted)!important;border:0!important;background:transparent!important;
}
#mg-tools #mg-results button.mg-star:hover {background:var(--mg-tint)!important}
#mg-tools #mg-results button.mg-star[aria-pressed=true] {color:#ab6000!important}
html[data-darkreader-mode]:not([data-darkreader-scheme="light"]) #mg-tools #mg-results button.mg-star[aria-pressed=true] {color:#ffd26e!important}
#mg-tools.mg-compact #mg-results .mg-result > :is(a,.mg-person,.mg-message) {padding:6px 12px}
#mg-tools.mg-compact #mg-results small {white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:13px}
#mg-tools #mg-panel {
  box-sizing:border-box;position:fixed;inset:0;margin:auto;padding:0;
  width:min(600px,94vw);max-height:88dvh;overflow:auto;overscroll-behavior:contain;
  color:var(--mg-ink)!important;background:var(--mg-surface)!important;
  border:1px solid var(--mg-line);border-radius:18px;box-shadow:0 26px 90px #04163550;
}
#mg-panel::backdrop {background:#061a37a6}
#mg-panel :is(header,section,footer) {padding:18px 24px;display:grid;gap:12px}
#mg-panel header {
  display:flex;align-items:center;justify-content:space-between;font-size:19px;
  position:sticky;top:0;z-index:1;background:var(--mg-surface);border-bottom:1px solid var(--mg-line);
}
#mg-panel section {border-bottom:1px solid var(--mg-line);grid-template-columns:minmax(0,1fr)}
#mg-panel h3 {font:700 17px/1.35 system-ui;color:var(--mg-action);margin:0}
#mg-panel label,#mg-bookmarks>div {display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
#mg-tools #mg-panel :is(select,input,button) {
  appearance:auto;flex:none;box-sizing:border-box;font:500 14px/1.45 system-ui;
  padding:8px 11px;border:1px solid var(--mg-line)!important;border-radius:9px;
  color:var(--mg-ink)!important;background:var(--mg-soft)!important;max-width:100%;
}
#mg-tools #mg-panel input[type=checkbox] {width:19px;height:19px;accent-color:#1963c6}
#mg-tools #mg-panel button:hover {background:var(--mg-tint)!important}
#mg-tools #mg-panel header button {background:var(--mg-action)!important;color:var(--mg-on-action)!important;padding-inline:19px;font-weight:650}
#mg-panel :is(small,.mg-shortcut span) {font-size:13px;color:var(--mg-muted)}
#mg-panel .mg-shortcut {display:flex;gap:8px;align-items:center;flex-wrap:wrap}
#mg-bookmarks {max-height:200px;overflow:auto;overscroll-behavior:contain}
#mg-bookmarks>div {padding:7px 0;border-top:1px solid var(--mg-line)}
#mg-bookmarks span {flex:1;overflow-wrap:anywhere}
#mg-panel footer {background:var(--mg-soft);position:sticky;bottom:0}
@container mg (max-width:540px) {
  #mg-tools :is(#mg-preferences,#mg-favorites) {flex:1 1 auto;padding:8px}
  #mg-tools #mg-results .mg-person {padding:12px 4px 12px 10px}
  #mg-tools #mg-results .mg-actions :is(a,button) {padding:7px;gap:4px;font-size:13px}
  #mg-tools #mg-results button.mg-star {margin-right:3px}
}

/* Weekly timetable */
#mg-tools #mg-plan-button {
  background:var(--mg-action)!important;color:var(--mg-on-action)!important;
  border-color:var(--mg-action)!important; white-space:nowrap;
}
#mg-tools #mg-next {
  flex:1 0 100%;min-width:0;text-align:left;background:var(--mg-tint)!important;
  border:0;border-left:4px solid var(--mg-action);color:var(--mg-action)!important;
  font-size:14px;overflow-wrap:anywhere;white-space:normal;
}
#mg-tools #mg-plan {
  position:fixed;inset:0;margin:auto;box-sizing:border-box;
  width:min(940px,96vw);height:min(820px,91dvh);max-height:92dvh;
  border-radius:18px;border:1px solid var(--mg-line);
  background:var(--mg-surface)!important;color:var(--mg-ink)!important;
  padding:0;box-shadow:0 24px 80px #00163552;overflow:auto;overscroll-behavior:contain;
}
#mg-plan::backdrop {background:#06172ab0}
#mg-plan[open] {display:flex;flex-direction:column}
#mg-plan :is(header,.mg-week-nav,.mg-compare) {
  display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:12px 20px;
}
#mg-plan header {border-bottom:1px solid var(--mg-line);position:sticky;top:0;background:var(--mg-surface);z-index:1}
#mg-plan header strong {margin-right:auto;font-size:20px}
#mg-plan > small {padding:10px 20px 0;color:var(--mg-muted)}
#mg-tools #mg-plan :is(button,input) {
  padding:8px 12px;border-color:var(--mg-line)!important;background:var(--mg-soft)!important;
  font:600 14px/1.45 system-ui;color:var(--mg-ink)!important;
}
#mg-tools #mg-plan button:disabled {opacity:.45;cursor:default}
#mg-tools #mg-plan button:enabled:hover {color:var(--mg-action)!important;background:var(--mg-tint)!important}
#mg-plan .mg-week-nav strong {min-width:176px;text-align:center}
#mg-plan .mg-week-nav button:last-child {margin-left:auto}
#mg-plan .mg-compare {padding-top:0;border-bottom:1px solid var(--mg-line)}
#mg-plan .mg-compare small:not(:empty) {flex-basis:100%}
#mg-plan .mg-compare small:empty {display:none}
#mg-agenda {overflow:auto;min-height:180px;flex:1;background:var(--mg-soft);padding:16px 20px}
#mg-agenda section {background:var(--mg-surface);border:1px solid var(--mg-line);border-radius:14px;padding:14px 18px;display:grid;gap:10px;margin-bottom:12px}
#mg-agenda section > a {font-weight:750;color:var(--mg-action);text-decoration:none;width:fit-content}
#mg-agenda section > a:first-letter {text-transform:uppercase}
#mg-agenda section > a:hover {text-decoration:underline}
#mg-agenda .mg-lesson {display:grid;grid-template-columns:125px 1fr;align-items:start;padding:9px 14px;gap:4px 12px;border-inline-start:4px solid;border-radius:5px;background:var(--mg-soft);overflow-wrap:anywhere}
#mg-agenda .mg-lesson time {font-variant-numeric:tabular-nums;font-weight:650}
#mg-agenda .mg-lesson :is(small,b) {display:block}
#mg-agenda small {color:var(--mg-muted);font-size:14px}
#mg-agenda .mg-lesson b {color:#b43d15;font-size:14px}
html[data-darkreader-mode] #mg-agenda .mg-lesson b {color:#ffb791!important}
#mg-agenda .mg-inactive strong {text-decoration:line-through}
#mg-agenda .mg-other {background:var(--mg-tint);border-inline-start-style:dashed}
#mg-agenda section > small {font-size:13px;font-weight:600}
#mg-agenda > p {margin:12px 0}
@media (max-width:620px) {
  #mg-plan :is(header,.mg-week-nav,.mg-compare),#mg-agenda {padding:10px}
  #mg-plan header strong {flex-basis:100%}
  #mg-agenda section {padding:10px}
  #mg-agenda .mg-lesson {grid-template-columns:minmax(0,1fr)}
  #mg-tools #mg-plan button {padding:7px 8px}
  #mg-plan .mg-week-nav strong {min-width:0;font-size:14px}
}

/* Search and local notification history */
#mg-query {position:relative;flex:1 1 270px;min-width:0}
#mg-tools #mg-query input {width:100%;padding-right:46px}
#mg-query input::-webkit-search-cancel-button {display:none}
#mg-tools #mg-query button {
  position:absolute;right:6px;top:50%;transform:translateY(-50%);
  width:34px;height:34px;padding:0;border:0;border-radius:50%;
  font:500 24px/1 system-ui;color:var(--mg-action)!important;background:transparent!important;
}
#mg-tools #mg-query button:hover {background:var(--mg-tint)!important}
@container mg (max-width:810px) {#mg-query {flex-basis:100%}}
#mg-tools #mg-center {
  position:fixed;inset:0;margin:auto;box-sizing:border-box;padding:0;
  width:min(770px,96vw);height:min(720px,90dvh);max-height:92dvh;
  border:1px solid var(--mg-line);border-radius:18px;overflow:hidden;
  color:var(--mg-ink)!important;background:var(--mg-surface)!important;
  box-shadow:0 24px 80px #00163552;
}
#mg-center::backdrop {background:#06172ab0}
#mg-center[open] {display:flex;flex-direction:column}
#mg-center :is(header,footer,.mg-sources),#mg-feed section,#mg-feed section div:last-child {
  display:flex;align-items:center;gap:8px;flex-wrap:wrap;
}
#mg-center :is(header,footer,.mg-sources),#mg-feed section,#mg-feed > p {padding:14px 20px}
#mg-center header {border-bottom:1px solid var(--mg-line)}
#mg-center header strong {margin-right:auto;font-size:20px;letter-spacing:-.03em}
#mg-center small {color:var(--mg-muted);font:500 13px/1.45 system-ui}
#mg-center > small {padding:0 20px 14px}
#mg-center footer {border-top:1px solid var(--mg-line);justify-content:space-between}
#mg-tools #mg-center :is(button,a) {
  font:600 14px/1.4 system-ui;padding:8px 11px;text-decoration:none;
  background:var(--mg-soft)!important;color:var(--mg-ink)!important;
  border:1px solid var(--mg-line);border-radius:10px;
}
#mg-tools #mg-center button:disabled {opacity:.55;cursor:default}
#mg-tools #mg-center :is(button:enabled:hover,a:hover) {background:var(--mg-tint)!important}
#mg-tools #mg-center button[aria-pressed=true],#mg-tools #mg-bell.mg-new {
  background:var(--mg-action)!important;color:var(--mg-on-action)!important;
}
#mg-center .mg-sources button:last-child {margin-left:auto}
#mg-feed {overflow:auto;overscroll-behavior:contain;flex:1;border-top:1px solid var(--mg-line)}
#mg-feed section {border-bottom:1px solid var(--mg-line);gap:12px}
#mg-feed section.mg-new {background:var(--mg-tint)!important;box-shadow:inset 4px 0 var(--mg-action)}
#mg-feed section.mg-new small {color:var(--mg-action);font-weight:700}
#mg-feed section div:first-child {flex:1 1 280px;overflow-wrap:anywhere}
#mg-feed strong {display:block;margin:4px 0;font-size:16px}
#mg-feed p {margin:0;font:400 14px/1.5 system-ui;color:var(--mg-muted)}
@media(max-height:520px) {#mg-tools #mg-center {display:block;overflow:auto}#mg-tools #mg-center:not([open]) {display:none}}

/* Personal dashboard */
.grid__container:has(#mg-board:not([hidden])) .vue-grid-layout.mg-university-hidden {display:none!important}
#mg-board {flex:1 0 100%;min-width:0;margin-top:6px;border-top:1px solid var(--mg-line)}
#mg-board .mg-board-head,#mg-cards article > div:first-child {
  display:flex;align-items:center;gap:8px;flex-wrap:wrap;
}
#mg-board .mg-board-head {padding:18px 0 14px}
#mg-board .mg-board-head strong {font:720 21px/1.35 system-ui;letter-spacing:-.03em}
#mg-board strong {margin-right:auto;overflow-wrap:anywhere}
#mg-tools #mg-board button {
  font:600 14px/1.45 system-ui;padding:7px 11px;border:1px solid var(--mg-line)!important;
  color:var(--mg-action)!important;background:var(--mg-surface)!important;
}
#mg-tools #mg-board .mg-board-head button:last-child {
  background:var(--mg-action)!important;color:var(--mg-on-action)!important;
}
#mg-cards {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
#mg-cards article {
  min-width:0;box-sizing:border-box;overflow-wrap:anywhere;
  border:1px solid var(--mg-line);border-radius:16px;padding:14px 18px;
  background:var(--mg-soft)!important;color:var(--mg-ink)!important;
}
#mg-cards article.mg-wide {grid-column:1/-1}
#mg-cards article[data-card=day] {background:linear-gradient(115deg,var(--mg-tint),var(--mg-soft))!important}
#mg-cards article > div:first-child {margin-bottom:10px;font-size:17px}
#mg-cards article > div:first-child > strong {display:flex;align-items:center;gap:9px}
#mg-cards article > div:first-child > strong::before {
  content:"";width:5px;height:18px;background:var(--mg-action);border-radius:4px;
}
#mg-cards [data-card=inbox] > div:first-child > strong::before {background:#0baf99}
#mg-cards [data-card=changes] > div:first-child > strong::before {background:#9774ed}
#mg-cards [data-card=saved] > div:first-child > strong::before {background:#e5a436}
#mg-cards small {display:block;font:500 14px/1.5 system-ui;color:var(--mg-muted);overflow-wrap:anywhere}
#mg-cards .mg-stats {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-bottom:12px}
#mg-cards .mg-stats > div {background:var(--mg-surface);border:1px solid var(--mg-line);border-radius:12px;padding:10px 15px}
#mg-cards .mg-stats strong {font:720 26px/1.2 system-ui;color:var(--mg-action)}
#mg-tools #mg-board #mg-cards .mg-card-line {
  display:block;width:100%;text-align:left;text-decoration:none;padding:10px 4px;
  font:500 15px/1.45 system-ui;color:var(--mg-ink)!important;box-sizing:border-box;
  background:transparent!important;border:none!important;border-top:1px solid var(--mg-line)!important;border-radius:0;
}
#mg-tools #mg-board #mg-cards :is(button,a).mg-card-line:hover,#mg-tools #mg-board button:hover {background:var(--mg-tint)!important}
#mg-panel .mg-desktop-actions,#mg-card-editor > div {display:flex;gap:8px;align-items:center;flex-wrap:wrap}
#mg-card-editor > div {padding:7px 0;border-top:1px solid var(--mg-line);font-size:14px}
#mg-card-editor label:first-child {margin-right:auto;flex:1 1 155px}
#mg-tools #mg-panel button:disabled {opacity:.5;cursor:default}
#mg-tools #mg-panel button.mg-danger {
  background:#b42318!important;color:#fff!important;border-color:#b42318!important;
}
html[data-darkreader-mode]:not([data-darkreader-scheme="light"]) #mg-tools #mg-panel button.mg-danger {
  background:#d94a38!important;color:#fff!important;border-color:#d94a38!important;
}
@container mg (min-width:750px) {#mg-cards article.mg-wide .mg-stats {grid-template-columns:repeat(4,minmax(0,1fr))}}
@container mg (max-width:740px) {
  #mg-cards {grid-template-columns:minmax(0,1fr)}
  #mg-board .mg-board-head strong {flex-basis:100%}
  #mg-cards article {padding:12px}
  #mg-cards .mg-stats > div {padding:10px}
}

#mg-result-header {flex:1 0 100%;min-width:0;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
#mg-tools #mg-result-header output {flex:1 1 120px}
#mg-tools #mg-result-header button {
  display:inline-flex;align-items:center;gap:9px;padding:7px 12px;
  color:var(--mg-action)!important;background:var(--mg-soft)!important;
  border:1px solid var(--mg-line)!important;font:600 14px/1.4 system-ui;
  max-width:100%;white-space:normal;overflow-wrap:anywhere;
}
#mg-tools #mg-result-header button:disabled {opacity:.65;cursor:default}
#mg-tools #mg-result-header button:enabled:hover {background:var(--mg-tint)!important}
#mg-collapse::after {
  content:"";width:7px;height:7px;border-right:2px solid currentColor;
  border-bottom:2px solid currentColor;transform:translateY(-2px) rotate(45deg);
}
#mg-collapse[aria-expanded=true]::after {transform:translateY(2px) rotate(225deg)}
#mg-tools #mg-moodle-status:not(:empty) {flex:1 0 100%;overflow-wrap:anywhere}
#mg-tools #mg-moodle-status:empty {display:none}
#mg-tools .mg-moodle-actions {display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
#mg-tools #mg-cards [data-card=moodle] .mg-card-line {overflow-wrap:anywhere}

#mg-consent {
  position:fixed; z-index:2147483647; bottom:16px; left:50%; transform:translateX(-50%);
  width:min(580px,94vw); max-height:90vh; overflow:auto; box-sizing:border-box;
  background:white; color:#183358; padding:20px; border:1px solid #a2b5cb;
  border-radius:14px; box-shadow:0 6px 30px #10294840; font:15px/1.5 system-ui,sans-serif;
}
#mg-consent strong { font-size:18px }
#mg-consent p { margin:10px 0 }
#mg-consent a { color:#164e98; display:block; text-decoration:underline }
#mg-consent button {
  background:#174c95; color:white; cursor:pointer; padding:10px 14px; font:inherit;
  border:1px solid #174c95; border-radius:8px; margin:12px 8px 0 0;
}
#mg-consent button:last-child { background:white; color:#174c95 }
`;
document.head.append(style);
})();
// The page can request a refresh but cannot supply a URL, a Moodle method or credentials.
function connectMoodle(send) {
  'use strict';
  let enabling=false, consent=false, generation=0, lastChange;
  try { consent=localStorage.getItem('bettermeritogo.consent.v1')==='yes'; } catch { /* tab only */ }
  window.addEventListener('storage',e=>{
    if (e.key!==null && e.key!=='bettermeritogo.consent.v1') return;
    consent=e.newValue==='yes';
    if (!consent) {
      enabling=false;
      generation++;
    }
  });
  window.addEventListener('click',event=>{
    if (event.isTrusted && event.target.matches?.('#mg-consent button:first-of-type')) consent=true;
    enabling=event.isTrusted && !!event.target.closest?.('button[data-mg-moodle-enable]');
    if (enabling) setTimeout(()=>{enabling=false;},0);
  },true);
  window.addEventListener('bmg-moodle',async event=>{
    const {op,scope,id}=event.detail||{};
    if (!['enable','disable','wipe','sync'].includes(op) || typeof id!=='string') return;
    if (op!=='wipe' && (typeof scope!=='string' || !/^[a-f0-9]{64}$/.test(scope))) return;
    if (op==='wipe') consent=false;
    const reading=op==='enable' || op==='sync';
    if (reading && !consent) return;
    if (op==='enable' && !enabling) return;
    enabling=false;
    if (op!=='sync') generation++;
    const version=generation, previous=lastChange;
    let result;
    try { result=await send({op,scope}); }
    catch { result={state:'error'}; }
    // The local enable itself can cause a storage notification before its reply.
    const replaced=lastChange!==previous && !(op==='enable' && lastChange.scope===scope);
    if (reading && (!consent || version!==generation || replaced)) result={state:'off'};
    window.dispatchEvent(new CustomEvent('bmg-moodle-result',{detail:{id,...result}}));
  });
  function changed(pair) {
    lastChange={scope:pair?.split('.')[0]};
    window.dispatchEvent(new Event('bmg-moodle-changed'));
  }
  if (typeof GM_xmlhttpRequest!=='function') {
    chrome.storage.onChanged.addListener((changes,area)=>{
      if (area==='local' && changes.moodlePair) changed(changes.moodlePair.newValue);
    });
  } else if (typeof GM_addValueChangeListener==='function') {
    GM_addValueChangeListener('moodlePair',(_key,_previous,current,remote)=>{
      if (remote) changed(current);
    });
  }
}
if (typeof GM_xmlhttpRequest!=='function') connectMoodle(msg=>chrome.runtime.sendMessage(msg));
// Fixed, read-only Moodle transport. Only the extension worker or userscript sandbox runs this code.
(() => {
  'use strict';
  const base='https://moodle2.e-wsb.pl';
  const userscript=typeof GM_xmlhttpRequest==='function';
  const key='moodlePair', revisionKey='moodleRevision';
  const revision=()=>GM_getValue(revisionKey,'');
  const getPair=async()=>userscript?GM_getValue(key,''):(await chrome.storage.local.get(key))[key]||'';
  const savePair=async value=>{
    if (userscript) return value?GM_setValue(key,value):GM_deleteValue(key);
    return value?chrome.storage.local.set({[key]:value}):chrome.storage.local.remove(key);
  };
  async function request(path,{signal,stamp},body) {
    const url=base+path;
    const method=body?'POST':'GET',headers=body?{'Content-Type':'application/json'}:{};
    if ((userscript && await revision()!==stamp) || signal.aborted) throw Error();
    if (userscript) return new Promise((resolve,reject)=>{
      const req=GM_xmlhttpRequest({url,method,headers,data:body,redirect:'error',timeout:15000,
        onload:r=>r.status===200 && (!r.finalUrl || r.finalUrl===url)?resolve(r.responseText):reject(Error()),
        onerror:reject,onabort:reject,ontimeout:reject});
      signal.addEventListener('abort',()=>{reject(Error());req?.abort?.();},{once:true});
    });
    const res=await fetch(url,{method,headers,body,credentials:'include',redirect:'error',cache:'no-store',signal});
    if (!res.ok) throw Error();
    return res.text();
  }
  const login=Symbol();
  async function account(job) {
    // The signed-in /my/ route redirects. Keep redirects disabled, including SSO.
    const html=await request('/my/courses.php',job);
    // Read only the JSON configuration. Never execute dashboard HTML or forward it to MeritoGO.
    const raw=html.match(/\bM\.cfg\s*=\s*(\{[^\n]*?\})\s*;/)?.[1];
    if (!raw) throw login;
    const cfg=JSON.parse(raw);
    if (!Number.isSafeInteger(cfg.userId) || cfg.userId<1 || typeof cfg.sesskey!=='string' ||
        !/^[a-zA-Z0-9]+$/.test(cfg.sesskey) || cfg.wwwroot!==base) throw login;
    return {user:cfg.userId,token:cfg.sesskey};
  }
  function positive(value) {
    if (typeof value==='string' && /^[1-9]\d*$/.test(value)) value=Number(value);
    if (!Number.isSafeInteger(value) || value<=0) throw Error();
    return value;
  }
  function label(value) {
    if (typeof value!=='string' || !value.trim() || value.length>500) throw Error();
    return value;
  }
  async function collect(auth,job) {
    async function read(methodname,args) {
      const text=await request('/lib/ajax/service.php?sesskey='+encodeURIComponent(auth.token)+'&info='+methodname,
        job,JSON.stringify([{index:0,methodname,args}]));
      const answers=JSON.parse(text);
      if (!Array.isArray(answers) || answers.length!==1 || answers[0]?.error!==false || !answers[0].data) throw Error();
      return answers[0].data;
    }
    const rows=[], courseLimit=100;
    let offset=0;
    for (let page=0; ; page++) {
      if (page>=50) throw Error();
      const {courses,nextoffset}=await read('core_course_get_enrolled_courses_by_timeline_classification',
        {classification:'all',limit:courseLimit,offset});
      if (!Array.isArray(courses) || courses.length>courseLimit) throw Error();
      if (!courses.length) break;
      for (const c of courses) rows.push({kind:'course',id:positive(c.id),name:label(c.fullname)});
      if (!Number.isSafeInteger(nextoffset) || nextoffset<=offset) throw Error();
      offset=nextoffset;
    }
    const from=Math.floor(Date.now()/1000), to=from+30*86400;
    let after=0;
    // The university timeline rejects 100. Follow Moodle's default page size.
    const pageSize=20, cursors=new Set();
    for (let page=0; ; page++) {
      if (page>=50) throw Error();
      const {events}=await read('core_calendar_get_action_events_by_timesort',
        {timesortfrom:from,timesortto:to,aftereventid:after,limitnum:pageSize});
      if (!Array.isArray(events) || events.length>pageSize) throw Error();
      for (const event of events) {
        if (!event || typeof event!=='object' || Array.isArray(event)) throw Error();
        const {modulename:kind,eventtype:type}=event;
        if (!(kind==='assign' && ['due','extension'].includes(type)) &&
            !(kind==='quiz' && type==='close')) continue;
        const time=positive(event.timesort);
        if (time<from || time>to) throw Error();
        rows.push({kind,id:positive(event.instance),name:label(event.name),
          course:event.course==null?'':label(event.course.fullname),time:time*1000});
      }
      if (events.length<pageSize) break;
      after=positive(events.at(-1).id);
      if (cursors.has(after)) throw Error();
      cursors.add(after);
    }
    return rows;
  }
  // Only snapshots and commits hold the lock. A slow Moodle response must never
  // block an opt-out. MV3 has one worker, GM has one sandbox per portal tab.
  const locks=userscript && globalThis.navigator?.locks;
  let tail=Promise.resolve();
  function locked(work) {
    if (locks) return locks.request('bettermeritogo.moodle',work);
    const result=tail.then(work);
    tail=result.catch(()=>{});
    return result;
  }
  async function snapshot(op,scope) {
    const pair=await getPair();
    let stamp;
    if (userscript) {
      // A different tab can cancel a pending first enable or re-enable
      // exactly the same pair. The pair alone cannot detect either case.
      stamp=await revision();
      if (op==='enable' || (locks && !stamp && pair.startsWith(scope+'.'))) {
        stamp=crypto.randomUUID();
        await GM_setValue(revisionKey,stamp);
      }
    }
    return {pair,stamp};
  }
  const pending=new Map();
  let generation=0;
  const off={state:'off'};
  async function handle({op,scope}) {
    if (op!=='wipe' && (typeof scope!=='string' || !/^[a-f0-9]{64}$/.test(scope) ||
        !['enable','disable','sync'].includes(op))) return off;
    // A tab-local queue cannot safely commit a new GM pairing across tabs.
    // Keep withdrawal available even if the browser lacks Web Locks.
    if (userscript && !locks && op==='enable') return {state:'error'};
    if (op!=='sync') {
      generation++;
      for (const job of pending.values()) job.controller.abort();
      pending.clear();
    }
    if (op==='wipe' || op==='disable') return locked(async()=>{
      if (op==='wipe' || (await getPair()).startsWith(scope+'.')) await savePair('');
      if (userscript) await GM_deleteValue(revisionKey);
      return off;
    });
    const id=op+scope;
    if (pending.has(id)) return pending.get(id).promise;
    const version=generation;
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),25000);
    async function run() {
      const {pair,stamp}=await locked(()=>snapshot(op,scope));
      const job={signal:controller.signal,stamp};
      const enabled=pair.startsWith(scope+'.');
      if (version!==generation || (!enabled && op!=='enable')) return off;
      let binding,result;
      try {
        const auth=await account(job);
        const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(scope+':'+auth.user));
        binding=scope+'.'+Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('');
        if (enabled && pair!==binding) result={state:'changed',enabled};
        else {
          const rows=await collect(auth,job);
          const current=await account(job);
          result=current.user===auth.user && current.token===auth.token
            ?{state:'ok',enabled:true,rows}:{state:'changed',enabled};
        }
      } catch (error) { result={state:error===login?'login':'error',enabled}; }
      if (version!==generation) return off;
      const currentPair=async expected=>await getPair()===expected &&
        (!userscript || await revision()===stamp);
      const saved=await locked(async()=>{
        if (!await currentPair(pair) || version!==generation) return off;
        if (controller.signal.aborted) result={state:'error',enabled};
        if (result.state==='ok' && !enabled) await savePair(binding);
        else if (userscript && !pair && op==='enable') await GM_deleteValue(revisionKey);
        return result;
      });
      // A withdrawal may already be queued behind a slow storage write.
      if (userscript && saved.state==='ok' && !await locked(()=>currentPair(binding))) return off;
      return version===generation?saved:off;
    }
    const promise=run().finally(()=>{
      clearTimeout(timer);
      if (generation===version) pending.delete(id);
    });
    pending.set(id,{controller,promise});
    return promise;
  }
  if (userscript) {
    connectMoodle(handle);
  } else {
    chrome.runtime.onMessage.addListener((msg,sender,reply)=>{
      if (sender.id!==chrome.runtime.id || sender.frameId!==0 || sender.origin!=='https://meritogo.pl') return;
      handle(msg).then(reply,()=>reply({state:'error'}));
      return true;
    });
  }
})();
(function startDashboard(tabOnly) {
  'use strict';
  if (location.hostname === 'moodle2.e-wsb.pl' || window !== top || document.querySelector('#mg-tools')) return;
  const site = location.hostname === 'meritogo.pl';
  const fold = text => text.toLowerCase().normalize('NFD')
    .replace(/\p{M}/gu, '').replaceAll('ł', 'l');
  const clean = text => (text || '').replace(/\s+/g,' ').trim();
  const make = (tag, text = '') => {
    const node = document.createElement(tag);
    node.textContent = text;
    if (tag === 'button') node.type = 'button';
    return node;
  };
  const consentKey='bettermeritogo.consent.v1', grantKey='bettermeritogo.consent.id';
  // Serialize localStorage read/modify/write across portal tabs. Never hold
  // this lock during encryption or portal reads.
  function storageLock(action) {
    return navigator.locks ? navigator.locks.request('bettermeritogo.storage',action) : action();
  }
  let grant,revoked=false;
  function consented() {
    if (revoked) return false;
    if (!site || tabOnly) return true;
    try { return localStorage.getItem(consentKey)==='yes' && localStorage.getItem(grantKey)===grant; }
    catch { return false; }
  }
  function saveSetting(key,value) {
    return storageLock(()=>{
      if (tabOnly || !consented()) throw Error('storage unavailable');
      localStorage.setItem(key,value);
    });
  }
  function privacyLink() {
    const link=make('a','Polityka prywatności');
    link.href='https://github.com/Adiker/BetterMeritoGO/blob/main/PRIVACY.md';
    link.target='_blank';
    link.rel='noopener noreferrer';
    return link;
  }
  if (site && !tabOnly) {
    try { grant=localStorage.getItem(grantKey); } catch { /* ask in this tab */ }
    if (!consented()) {
      if (document.getElementById('mg-consent')) return;
      const box=make('section');
      box.id='mg-consent';
      box.setAttribute('aria-labelledby','mg-consent-title');
      const title=make('strong','Włączyć BetterMeritoGO w tej przeglądarce?');
      title.id='mg-consent-title';
      const agree=make('button','Zgadzam się i włączam');
      const decline=make('button','Nie teraz');
      box.append(title,
        make('p','Do wyszukiwania, pulpitu i wykrywania zmian dodatek automatycznie odczytuje przez sesję MeritoGO dane konta, pocztę, kontakty, oceny, plan i treści portalu. Lokalnie zapisuje ustawienia, indeks stron, ulubione, plan i historię zmian. Skrypty MeritoGO mają dostęp do danych. Autor ich nie otrzymuje.'),
        make('p','Opcjonalna synchronizacja pobiera kursy i terminy przez sesję Moodle i udostępnia je stronie MeritoGO. Zgodę dla wszystkich kont w tej przeglądarce możesz wycofać w Ustawieniach, usuwając dane dodatku.'),
        privacyLink(),agree,decline);
      agree.onclick=async e=>{
        if (!e.isTrusted || agree.disabled) return;
        agree.disabled=decline.disabled=true;
        let temporary=false;
        try {
          await storageLock(()=>{
            if (localStorage.getItem(consentKey)==='yes') return;
            // Keep legacy "yes" valid, but distinguish a new grant from the
            // one a suspended tab saw before deletion.
            localStorage.setItem(grantKey,crypto.randomUUID());
            localStorage.setItem(consentKey,'yes');
          });
        } catch { temporary=true; }
        box.remove();
        startDashboard(temporary);
      };
      decline.onclick=()=>box.remove();
      document.body.append(box);
      return;
    }
  }
  const bar = make('div');
  bar.id = 'mg-tools';
  bar.setAttribute('role','search');
  const brand = make('strong','BetterMeritoGO');
  brand.id = 'mg-brand';
  bar.append(brand);
  bar.setAttribute('aria-label','BetterMeritoGO');
  const field = make('input');
  field.type = 'search';
  field.placeholder = 'Szukaj w MeritoGO…  (Alt + K)';
  field.setAttribute('aria-label','Szukaj w MeritoGO');
  const scan = make('button','Przeszukaj podstrony');
  const toggle = make('button');
  const status = make('output');
  const resultHeader=make('div'), foldResults=make('button');
  resultHeader.id='mg-result-header';
  foldResults.id='mg-collapse';
  const selectMatches=make('button'), deselectMatches=make('button');
  selectMatches.id='mg-select-matches';
  selectMatches.setAttribute('aria-keyshortcuts','Control+A');
  selectMatches.title='Ctrl+A · Dodaj do zaznaczenia także wiadomości poza widoczną stroną. Wcześniejsze zaznaczenia pozostaną.';
  deselectMatches.id='mg-deselect-matches';
  deselectMatches.title='Odznacz pasujące wiadomości ze wszystkich stron. Pozostałe zaznaczenia pozostaną bez zmian.';
  const invertMatches=make('button');
  invertMatches.id='mg-invert-matches';
  invertMatches.title='Odwróć zaznaczenie pasujących wiadomości na wszystkich stronach wyników. Pozostałe zaznaczenia pozostaną bez zmian.';
  selectMatches.hidden=deselectMatches.hidden=invertMatches.hidden=true;
  resultHeader.append(status,selectMatches,deselectMatches,invertMatches,foldResults);
  const results = make('div');
  results.id = 'mg-results';
  field.setAttribute('aria-controls',results.id);
  foldResults.setAttribute('aria-controls',results.id);
  let collapsed=false;
  function paintResults() {
    const expanded=matches.length>0 && !collapsed;
    if (results.hidden===expanded) {
      results.hidden=!expanded;
      updateSelection(session);
    }
    foldResults.hidden=!matches.length;
    foldResults.setAttribute('aria-expanded',String(expanded));
    const label=collapsed?'Rozwiń wyniki':'Zwiń wyniki';
    if (foldResults.textContent!==label) foldResults.textContent=label;
  }
  foldResults.onclick=()=>{
    collapsed=!collapsed;
    prefs.foldResults=collapsed;
    savePrefs();
    paintResults();
  };
  const queryBox=make('div'), clearQuery=make('button','×');
  queryBox.id='mg-query';
  clearQuery.title='Wyczyść frazę';
  clearQuery.setAttribute('aria-label',clearQuery.title);
  clearQuery.onclick=()=>{field.value='';show();field.focus();};
  queryBox.append(field,clearQuery);
  bar.append(queryBox, scan, toggle, resultHeader, results);

  // Private modules are tab-local and never passed to the IndexedDB writer.
  const folders = {
    inbox: ['Odebrane','getInboxMessages','/messages/inbox'],
    archive: ['Archiwum','getInboxArchives','/messages/inbox/archive']
  };
  const sets = new Map();
  const scope = make('select');
  scope.id = 'mg-scope';
  scope.setAttribute('aria-label','Zakres wyszukiwania');
  for (const [value,label] of Object.entries({
    all:'Całe MeritoGO',favorites:'Ulubione',mail:'Wszystkie wiadomości',inbox:'Odebrane',archive:'Archiwum',
    schedule:'Plan zajęć',people:'Wykładowcy',contacts:'Kontakty',grades:'Oceny i przedmioty',moodle:'Moodle'
  })) {
    const option = make('option',label);
    option.value = value;
    scope.append(option);
  }
  scope.hidden = !site;
  bar.insertBefore(scope,scan);
  const mailbox = make('output');
  mailbox.id = 'mg-mail';
  mailbox.hidden = true;
  bar.insertBefore(mailbox,results);
  scope.onchange = () => {
    collapsed=false;
    prefs.last=scope.value;
    sort.value=prefs.sorts[scope.value] || 'rank';
    savePrefs();
    revision++;
    limit = prefs.page;
    results.scrollTop = 0;
    show();
    field.focus();
  };
  function* searchable() {
    const filter = scope.value;
    if (filter === 'favorites') { yield* pinnedItems(); return; }
    if (filter === 'all') { yield* index.values(); yield* customLinks(); }
    for (const [kind,rows] of sets) {
      if (filter === 'all' || filter === kind || (filter === 'mail' && folders[kind])) yield* rows;
    }
  }
  const plain = document.createElement('template');
  function plainText(value) {
    if (typeof value !== 'string') return '';
    plain.innerHTML = value;
    for (const el of plain.content.querySelectorAll('script,style,iframe')) el.remove();
    for (const el of plain.content.querySelectorAll('p,br,div,li,td')) el.after('\n');
    const text = plain.content.textContent.replace(/[^\S\n]+/g,' ').replace(/\n{3,}/g,'\n\n').trim();
    plain.content.replaceChildren();
    return text;
  }
  function record(path,title,body,meta='') {
    title = clean(title);
    body = clean(body);
    return {path,title,body,meta,key:fold(title),text:fold(body+' '+meta)};
  }
  function isoDay(date) {
    return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
  }
  function message(kind,m) {
    // Keep opaque string IDs and the portal's wire type. Selection uses the same
    // key for e.g. 42 and "42", including across page and folder boundaries.
    const id=m?.id;
    if (typeof id==='string' ? !id || id.trim()!==id || id==='0' :
        !Number.isSafeInteger(id) || id<=0) throw Error('invalid message ID');
    const [label,,url] = folders[kind];
    const date = String(m.sentAt||'').slice(0,10);
    const sender = clean(m.remoteSenderName || m.sender || '');
    const important = m.urgent===true || m.urgent===1 || m.urgent==='1';
    const meta = [label,sender,date.split('-').reverse().join('.'),important?'Pilne':''].filter(Boolean).join(' · ');
    const content = plainText(m.content);
    const row = record(url+'?message-id='+encodeURIComponent(id),m.title || '(bez tematu)',content,meta);
    row.preview = content;
    row.messageId = id;
    row.mailMeta = meta;
    setRead(row,m.read===true || m.read===1 || m.read==='1');
    row.urgent = important;
    row.day = date;
    row.sender = sender;
    row.pin='message:'+id;
    row.text += ' '+date;
    row.time = Date.parse(m.sentAt) || 0;
    return row;
  }
  function setRead(row,read) {
    row.read = read;
    row.meta = row.mailMeta+' · '+(read?'Przeczytana':'Nieprzeczytana');
  }
  async function limited(promise,controller) {
    let timer,abort;
    try {
      return await Promise.race([promise,new Promise((_,reject)=>{
        if (controller) {
          abort=()=>reject(Error('cancelled'));
          controller.signal.addEventListener('abort',abort,{once:true});
        }
        timer = setTimeout(()=>{controller?.abort();reject(Error('timeout'));},15000);
      })]);
    } finally {
      clearTimeout(timer);
      controller?.signal.removeEventListener('abort',abort);
    }
  }
  function pageNumber(value) {
    return typeof value==='string' && /^\d+$/.test(value) ? Number(value) : value;
  }
  async function readFolder(s,kind,ctrl) {
    const [,method] = folders[kind];
    const api = globals()?.$api?.messages;
    if (typeof api?.[method] !== 'function') throw Error('mail unavailable');
    const rows = new Map();
    let total;
    for (let page=1; ; page++) {
      if (session !== s || s.paused || ctrl.signal.aborted) throw Error('cancelled');
      const {data,meta} = await limited(api[method]({}, {page,itemsPerPage:50},ctrl),ctrl);
      if (ctrl.signal.aborted) throw Error('cancelled');
      const n = pageNumber(meta?.serverItemsLength);
      if (!Array.isArray(data) || !Number.isSafeInteger(n) || n<0 ||
          pageNumber(meta?.options?.page)!==page || (total!==undefined && n!==total)) throw Error('pagination');
      total = n;
      const before = rows.size;
      for (const m of data) {
        const row=message(kind,m);
        if (rows.has(row.pin)) throw Error('duplicate message ID');
        rows.set(row.pin,row);
      }
      if (rows.size===total) return [...rows.values()].sort((a,b)=>b.time-a.time);
      if (rows.size===before || rows.size>total) throw Error('incomplete');
    }
  }
  async function privateModule(kind) {
    const api = globals().$api;
    if (kind==='people') {
      const response = await limited(api.officeHours.getLecturersList());
      const list = response?.data;
      if (!Array.isArray(list)) throw Error('invalid lecturers');
      return list.filter(Boolean).map(p=>{
        // The profile uses userId. lecturerId belongs to the calendar.
        const id = String(p.userId ?? '').trim();
        const calendarId = String(p.lecturerId ?? '').trim();
        const profile = id ? '/user/lecturer?id='+encodeURIComponent(id) : '';
        const calendar = calendarId ? '/calendar?lecturerId='+encodeURIComponent(calendarId) : '';
        const team = clean(p.teachingTeamName);
        return {
          ...record(profile || '/lecturers-list',p.fullName,
            [team,p.scientificFieldName].filter(Boolean).join(' · '),'Wykładowca'),
          profile,calendar,team,
          surname:clean([p.surname,p.name].filter(Boolean).join(' ')) || clean(p.fullName)
        };
      });
    }
    if (kind==='contacts') {
      const data = await limited(api.contact.getContacts());
      return [record('/study/contact','Adresy i kontakty',article('/study/contact',data).body)];
    }
    const {activeContext} = await limited(globals().$user.getUserData());
    if (activeContext.type!=='student') return [];
    if (kind==='grades') {
      if (!activeContext.didactic?.id) throw Error('missing grade context');
      const data = await limited(api.grades.getGrades(activeContext.didactic.id));
      if (!Array.isArray(data)) throw Error('invalid grades');
      const rows = [];
      const label = v => typeof v==='string' ? v : v?.name || v?.title || '';
      for (const term of data) for (const sub of term?.subjects || []) {
        if (!sub) continue;
        const name = [sub.name,sub.subjectName,sub.subject,sub.class].map(label).find(v=>typeof v==='string' && v.trim());
        const values = [], marks=[], display=[];
        for (const form of sub.forms || []) {
          values.push(label(form?.studyForm),label(form?.passForm));
          for (const grade of form?.grades || []) {
            const value=typeof grade?.gradeValue==='number'?String(grade.gradeValue):label(grade?.gradeValue);
            values.push(value,grade?.gradeDate);
            if (value) {
              marks.push(JSON.stringify([label(form?.studyForm),label(form?.passForm),value,grade?.gradeDate]));
              display.push(value);
            }
          }
        }
        let text = values.filter(Boolean).join(' · ');
        if (!name) {
          try { text = article('/study/history',sub).body; }
          catch { continue; }
        }
        const semester = typeof term.semester==='number' ? ' · semestr '+term.semester : '';
        const row=record('/study/history',name || text.slice(0,90),text,'Oceny i przedmioty'+semester);
        row.gradeDisplay=display.join(', ');
        if (marks.length) row.gradeHash=await digest(marks.sort());
        row.pin='subject:'+await digest([term.id,term.semester,sub.id,name]);
        rows.push(row);
      }
      return rows;
    }
    return [];
  }
  function privateStatus(s) {
    const labels = Object.entries(folders).map(([kind,[label]])=>
      label+': '+(sets.get(kind)?.length ?? '…')+(s.errors.has(kind)?' (błąd odczytu)':''));
    labels.push(s.loadingMail?'Pobieranie poczty…':mailComplete(s)?'Pełny indeks poczty':'Niepełny indeks poczty');
    const issues = [...s.errors].filter(k=>!folders[k]).map(k=>scope.querySelector('[value="'+k+'"]').textContent);
    if (issues.length) labels.push('Niedostępne: '+issues.join(', '));
    mailbox.textContent = labels.join(' · ');
    mailbox.hidden = false;
  }
  function refreshMail(s) {
    if (s.loadingMail) return s.loadingMail;
    const generation=s.generation, started=Date.now();
    const ctrl=s.controller=new AbortController();
    const current=()=>currentSession(s,generation) && !s.paused;
    const active=()=>current() && !ctrl.signal.aborted;
    const fresh=new Map();
    s.readDuringSync=new Map();
    s.rangeStart=null;
    async function collect() {
      for (const kind of Object.keys(folders)) {
        let rows;
        try { rows=await readFolder(s,kind,ctrl); }
        catch { /* A missing folder still requires an ownership check. */ }
        if (!active() || !await owns(s,generation) || !active()) return;
        if (rows) fresh.set(kind,rows);
      }
      return true;
    }
    function reconcile() {
      // Reconcile changes made after either folder request began. A moved
      // message may be present twice, but cannot have two different states.
      const states=new Map();
      for (const rows of fresh.values()) for (const row of rows) {
        if (s.readDuringSync.has(row.pin)) setRead(row,s.readDuringSync.get(row.pin));
        if (states.has(row.pin) && states.get(row.pin)!==row.read) return false;
        states.set(row.pin,row.read);
      }
      return true;
    }
    s.loadingMail=collect().catch(()=>false).then(valid=>{
      // Apply confirmations in the same turn that publishes the new index.
      if (!valid || !active() || !reconcile()) fresh.clear();
      s.loadingMail=null;
      s.readDuringSync=null;
      if (!current()) return;
      const complete=fresh.size===Object.keys(folders).length;
      // Never combine a new inbox with a previous archive (or vice versa).
      // On the first load the available folder is still useful for browsing.
      const publish=complete || !sets.has('inbox') && !sets.has('archive');
      for (const kind of Object.keys(folders)) {
        if (fresh.has(kind)) s.errors.delete(kind);
        else s.errors.add(kind);
        s.dates.set(kind,Date.now()+(complete?600000:120000));
        if (publish && fresh.has(kind)) sets.set(kind,fresh.get(kind));
      }
      if (complete) recordChanges('mail',started);
      if (publish) { revision++; show(); }
      privateStatus(s);
      updateReadAll();
      renderCenter();
    });
    privateStatus(s);
    updateReadAll();
    return s.loadingMail;
  }
  async function privateSync(s,force=false,alertsOnly=false) {
    if (s.busy || !globals()?.$api || s.paused || session!==s) return;
    s.busy = true;
    const generation = s.generation;
    s.errors ??= new Set();
    s.dates ??= new Map();
    const started=Date.now();
    const mailDue=force || Object.keys(folders).some(k=>started>=(s.dates.get(k)||0));
    const modules=alertsOnly?['grades']:['contacts','people','grades'];
    try {
      if (mailDue) await refreshMail(s);
      for (const kind of modules) {
        if (s.paused || !currentSession(s,generation)) break;
        if (!force && started<(s.dates.get(kind)||0)) continue;
        privateStatus(s);
        try {
          const rows = await privateModule(kind);
          if (!await owns(s,generation)) break;
          sets.set(kind,rows);
          s.errors.delete(kind);
          if (kind==='grades') recordChanges('grades',started);
          s.dates.set(kind,Date.now()+ttl);
          revision++;
          show();
        } catch {
          if (s.generation!==generation || s.paused) break;
          s.errors.add(kind);
          s.dates.set(kind,Date.now()+120000);
        }
        if (session===s && !s.paused) privateStatus(s);
      }
    } finally {
      s.busy = false;
      if (session===s) { updateReadAll(); renderCenter(); }
    }
  }
  const routes = {
    '/messages/inbox/archive':'Archiwum wiadomości',
    '/':'Pulpit', '/calendar':'Kalendarz i plan zajęć',
    '/messages/inbox':'Wiadomości – skrzynka odbiorcza',
    '/study/history':'Oceny i przebieg studiów • Realizacja programu',
    '/study/internships/history':'Praktyki', '/study/contact':'Adresy i kontakty',
    '/finances/account':'Płatności i świadczenia', '/user/study-tracks':'Studia i mLegitymacja',
    '/eod/forms':'Podania i wnioski', '/e-file':'Twoja eTeczka',
    '/eod/paper-applications':'Podania papierowe', '/knowledge-base':'Baza wiedzy',
    '/careers-office/events':'Wydarzenia', '/faq':'FAQ • Najczęstsze pytania',
    '/lecturers-list':'Wykładowcy', '/normative-acts':'Zasady i regulaminy',
    '/student-okd/student-surveys':'Ocena kadry dydaktycznej • Lista ankiet',
    '/page/studia-w-uniwersytecie-merito':'Studia w Uniwersytecie Merito',
    '/page/program-studiow-wprowadzenie-ects':'Program studiów • ECTS',
    '/page/praktyki-3':'Praktyki zawodowe','/page/zakonczenie-studiow-0':'Zakończenie studiów',
    '/page/plan-zajec-6':'Plan zajęć','/page/e-learning-1':'E-learning',
    '/page/platnosci-0':'Płatności','/page/swiadczenia-poznan':'Świadczenia'
  };
  const index = new Map();
  const loaded = new Map();
  let revision = 0;
  const base = site ? location.origin : 'https://meritogo.pl';
  function put(path, title, body = '') {
    const old = index.get(path);
    title = routes[path] || old?.title || clean(title).slice(0,120);
    if (!title) return;
    body = clean(body).slice(0,100000) || old?.body || '';
    if (old?.title === title && old.body === body) return;
    revision++;
    index.set(path,{path,title,body,key:fold(title),text:fold(body)});
  }
  for (const [path,title] of Object.entries(routes)) put(path,title);
  function collect(doc) {
    for (const a of doc.links) {
      if (a.closest('#mg-tools') || a.origin !== base || a.hasAttribute('download')) continue;
      const path = a.pathname + a.search;
      if (!/^\/[\w/-]+/.test(path) || /logout|signout|delete|token|login|auth|download/i.test(path)) continue;
      if (path.startsWith('/finances/')) continue;
      const label = clean(a.textContent);
      if (!label || /^(zobacz więcej|przejdź)$/i.test(label)) continue;
      if (/^\/messages\//.test(path) && !Object.hasOwn(routes,path)) continue;
      put(path,label.replace(/^Przejdź do strony /i,''));
    }
  }
  function capture(doc,path) {
    const main = doc.querySelector('main');
    if (!main) return;
    if (/^\/finances(?:[/?]|$)/i.test(path)) return;
    collect(doc);
    if (path.startsWith('/messages/')) return;
    const heading = main.querySelector('h1');
    const text = [];
    // Exclude the search UI, navigation, hidden controls and form values.
    const walker = doc.createTreeWalker(main,NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const el = walker.currentNode.parentElement;
      if (!el || el.closest('#mg-tools,script,style,nav,aside,form,textarea,[hidden],[aria-hidden=true]')) continue;
      if (walker.currentNode.data.trim() && el.getClientRects().length) text.push(walker.currentNode.data);
    }
    put(path,heading?.textContent || doc.title,text.join(' '));
  }
  // Search controls. Message filters only apply to the three mail scopes.
  const tools = make('div');
  tools.id = 'mg-options';
  bar.insertBefore(tools,resultHeader);
  const filters = make('div');
  filters.id = 'mg-filters';
  function control(parent,title,choices) {
    const label = make('label',title+' ');
    const node = make(choices ? 'select' : 'input');
    if (choices) for (const [value,name] of Object.entries(choices)) {
      const option = make('option',name);
      option.value = value;
      node.append(option);
    }
    else node.type = 'date';
    label.append(node);
    parent.append(label);
    node.onchange = rerun;
    return node;
  }
  const sort = control(tools,'Sortuj',{
    rank:'Trafność',az:'Nazwa A–Z',za:'Nazwa Z–A',desc:'Najnowsze',asc:'Najstarsze',
    team:'Zespół dydaktyczny',sender:'Nadawca A–Z',unread:'Nieprzeczytane najpierw',urgent:'Pilne najpierw'
  });
  sort.id = 'mg-sort';
  const collator = new Intl.Collator('pl',{numeric:true,sensitivity:'base'});
  const byName = (a,b)=>collator.compare(a.surname || a.title,b.surname || b.title) ||
    collator.compare(a.title,b.title);
  function sortOptions() {
    const people = scope.value==='people';
    for (const option of sort.options) {
      const mode=option.value;
      if (mode==='az' || mode==='za') {
        const name = people ? 'Nazwisko' : 'Nazwa';
        const text = name+(mode==='az'?' A–Z':' Z–A');
        if (option.textContent!==text) option.textContent=text;
      }
      option.hidden = option.disabled =
        (mode==='team' && !people) ||
        (['sender','unread','urgent'].includes(mode) && !inMail()) ||
        (['asc','desc'].includes(mode) && !inMail() && !['all','schedule','moodle'].includes(scope.value));
    }
    if (sort.selectedOptions[0]?.disabled) sort.value='rank';
  }
  function compare(a,b) {
    const left=a.item, right=b.item, x=left.time, y=right.time;
    switch (sort.value) {
      case 'az': return byName(left,right);
      case 'za': return byName(right,left);
      case 'team':
      case 'sender': {
        const l=left[sort.value], r=right[sort.value];
        return Number(!l)-Number(!r) || collator.compare(l||'',r||'') ||
          (sort.value==='team'?byName(left,right):y-x);
      }
      case 'unread': return Number(left.read)-Number(right.read) || y-x;
      case 'urgent': return Number(right.urgent)-Number(left.urgent) || y-x;
      case 'asc':
      case 'desc':
        if (!!x!==!!y) return x?-1:1;
        if (x && y && x!==y) return sort.value==='asc'?x-y:y-x;
    }
    return Number(a.approximate)-Number(b.approximate) || b.rank-a.rank || (y||0)-(x||0);
  }
  const fuzzy = control(tools,'Literówki');
  fuzzy.type = 'checkbox';
  fuzzy.checked = true;
  const shortcut = make('button');
  const restoreKey = make('button','Przywróć Alt + K');
  const hint = make('span');
  hint.setAttribute('role','status');
  tools.append(shortcut,restoreKey,hint,filters);
  const state = control(filters,'Stan',{all:'Wszystkie',unread:'Nieprzeczytane',read:'Przeczytane'});
  const urgent = control(filters,'Tylko pilne');
  urgent.type = 'checkbox';
  const from = control(filters,'Od');
  const to = control(filters,'Do');
  const clearFilters = make('button','Wyczyść filtry');
  function readAllControl() {
    const box=make('div'), read=make('button'), unread=make('button'), status=make('small');
    box.className='mg-read-all';
    box.hidden=true;
    status.setAttribute('role','status');
    read.onclick=()=>markBatch(true);
    unread.onclick=()=>markBatch(false);
    box.append(read,unread,status);
    return {box,read,unread,status};
  }
  const filterReadAll=readAllControl(), boardReadAll=readAllControl();
  filters.append(clearFilters,filterReadAll.box);
  const inMail = () => ['mail','inbox','archive'].includes(scope.value);
  function rerun() {
    revision++;
    limit = prefs.page;
    results.scrollTop = 0;
    show();
  }
  function resetFilters() {
    state.value = 'all';
    urgent.checked = false;
    from.value = to.value = '';
  }
  clearFilters.onclick = () => { resetFilters(); rerun(); };
  function accepts(item) {
    return (!urgent.checked || item.urgent) &&
      (state.value==='all' || item.read===(state.value==='read')) &&
      (!from.value || item.day>=from.value) && (!to.value || item.day<=to.value);
  }

  const keyName = 'mg-search-shortcut-v1';
  const defaultKey = 'Alt + K';
  let hotkey = defaultKey, recording = false;
  const validKey = /^(?:(?:Ctrl|Alt|Meta) \+ )+(?:Shift \+ )?[A-Z0-9]$/;
  try {
    const saved = localStorage.getItem(keyName);
    if (saved && validKey.test(saved)) hotkey = saved;
  } catch { /* storage disabled */ }
  function paintKey() {
    shortcut.textContent = recording ? 'Naciśnij kombinację…' : 'Skrót: '+hotkey;
    field.placeholder = 'Szukaj w MeritoGO…  ('+hotkey+')';
    restoreKey.hidden = hotkey===defaultKey || recording;
  }
  async function saveKey(value) {
    recording = false;
    hotkey = value;
    hint.textContent = '';
    try { await saveSetting(keyName,value); }
    catch { hint.textContent = 'Skrót działa tylko w tej karcie.'; }
    paintKey();
  }
  paintKey();
  restoreKey.onclick = () => saveKey(defaultKey);
  shortcut.onclick = () => {
    recording = !recording;
    hint.textContent = recording ? 'Ctrl, Alt lub Meta + litera lub cyfra. Esc anuluje.' : '';
    paintKey();
  };
  shortcut.onblur = () => {
    if (recording) { recording = false; hint.textContent = ''; paintKey(); }
  };
  document.addEventListener('keydown',e=>{
    if (revoked) return;
    if (!bar.isConnected || e.isComposing || e.getModifierState?.('AltGraph')) return;
    const key = [e.ctrlKey && 'Ctrl', e.altKey && 'Alt', e.metaKey && 'Meta',
      e.shiftKey && 'Shift',e.code.replace(/^(Key|Digit)/,'')].filter(Boolean).join(' + ');
    if (recording) {
      if (e.key==='Tab') return;
      e.preventDefault();
      e.stopPropagation();
      if (e.key==='Escape') { recording=false; hint.textContent=''; paintKey(); }
      else if (validKey.test(key)) saveKey(key);
      return;
    }
    if (key==='Ctrl + A' && !e.defaultPrevented && !results.hidden && matchingMail.size) {
      const target=e.target;
      const inResults=results.contains(target) || resultHeader.contains(target) ||
        selection.contains(target) || filters.contains(target);
      const editing=target.isContentEditable || target.closest?.('textarea,input:not([type=checkbox]),[contenteditable],[role=textbox]');
      const context=target===document || target===document.body || inResults || target===field;
      if (context && (!editing || (target===field && !field.value)) &&
          !document.querySelector('dialog[open],[aria-modal=true]:not([hidden])')) {
        e.preventDefault();
        e.stopPropagation();
        if (!e.repeat && !selectMatches.disabled) selectMatches.click();
        return;
      }
    }
    if (key===hotkey) {
      if (center.open) center.close();
      if (plan.open) plan.close();
      if (drawer.open) drawer.close();
      e.preventDefault();
      e.stopPropagation();
      closePreview();
      field.focus();
      field.select();
    }
  },true);

  // Match a single insertion, deletion, substitution or adjacent transposition.
  function near(a,b) {
    if (Math.abs(a.length-b.length)>1) return false;
    let i=0;
    while (i<a.length && a[i]===b[i]) i++;
    if (a.length!==b.length) return a.length>b.length ?
      a.slice(i+1)===b.slice(i) : a.slice(i)===b.slice(i+1);
    return a.slice(i+1)===b.slice(i+1) ||
      (a[i]===b[i+1] && a[i+1]===b[i] && a.slice(i+2)===b.slice(i+2));
  }
  function matchRow(item,words) {
    let rank = 0, pos = -1, approximate = false;
    const terms = [];
    for (let word of words) {
      if (!item.key.includes(word) && !item.text.includes(word)) {
        if (!fuzzy.checked || !/^[a-z]{5,32}$/.test(word)) return;
        item.tokens ??= [...new Set((item.key+' '+item.text).match(/[a-z]{4,}/g))];
        word = item.tokens.find(token=>near(word,token));
        if (!word) return;
        approximate = true;
      }
      terms.push(word);
      if (item.key.includes(word)) rank++;
      if (pos<0) pos=item.text.indexOf(word);
    }
    if (terms.length>1) terms.push(terms.join(' '));
    return {item,rank,approximate,terms,pos:pos>=item.body.length?0:Math.max(0,pos)};
  }
  // Map folded offsets back to the original string, including combining marks.
  function highlight(node,text,terms) {
    if (!terms.length) { node.textContent=text; return node; }
    const normalized = fold(text);
    const ranges = [];
    for (const word of new Set(terms)) {
      for (let i=normalized.indexOf(word);i>=0;i=normalized.indexOf(word,i+word.length))
        ranges.push([i,i+word.length]);
    }
    ranges.sort((a,b)=>a[0]-b[0] || b[1]-a[1]);
    let offsets;
    if (normalized.length!==text.length) {
      offsets=[];
      let i=0;
      for (const char of text) {
        for (let j=0;j<fold(char).length;j++) offsets.push(i);
        i+=char.length;
      }
      offsets.push(i);
    }
    let end=0;
    for (const [a,b] of ranges) {
      const start = offsets ? offsets[a] : a;
      const stop = offsets ? offsets[b] : b;
      if (stop<=end) continue;
      if (start>end) node.append(text.slice(end,start));
      node.append(make('mark',text.slice(Math.max(start,end),stop)));
      end=stop;
    }
    node.append(text.slice(end));
    return node;
  }
  const dialog = make('dialog');
  dialog.id = 'mg-preview';
  dialog.setAttribute('aria-labelledby','mg-subject');
  bar.append(dialog);
  function closePreview() {
    if (dialog.open) dialog.close();
    dialog.replaceChildren();
  }
  dialog.oncancel = e=>{ e.preventDefault(); closePreview(); };
  const selection=make('div'), selectionCount=make('strong'), selectionStatus=make('small');
  const selectRead=make('button'), selectUnread=make('button'), deselect=make('button','Wyczyść zaznaczenie');
  selection.id='mg-selection';
  selection.hidden=true;
  selectionStatus.setAttribute('role','status');
  selectionCount.setAttribute('aria-live','polite');
  selection.append(selectionCount,selectRead,selectUnread,deselect,selectionStatus);
  bar.insertBefore(selection,results);
  selectRead.onclick=()=>markBatch(true,true);
  selectUnread.onclick=()=>markBatch(false,true);
  deselect.onclick=()=>{
    if (!session || session.pendingReads.size) return;
    clearMailSelection(session);
    session.selectionStatus='';
    updateReadAll();
  };
  // Collect IDs before pagination, including mail in mixed search results.
  const matchingMail=new Set();
  selectMatches.onclick=()=>setMatchingSelection('select');
  deselectMatches.onclick=()=>setMatchingSelection('deselect');
  invertMatches.onclick=()=>setMatchingSelection('invert');
  function setMatchingSelection(action) {
    const s=session;
    if (!mailComplete(s) || s.pendingReads.size) return;
    s.rangeStart=null;
    for (const pin of matchingMail) {
      const checked=action==='invert' ? !s.selected.has(pin) : action==='select';
      if (checked) s.selected.add(pin);
      else s.selected.delete(pin);
    }
    s.selectionStatus='';
    updateReadAll();
  }
  function updateSelectMatches(s) {
    let checked=0;
    if (s?.selected.size) {
      for (const pin of matchingMail) if (s.selected.has(pin)) checked++;
    }
    const busy=!mailComplete(s) || !!s.pendingReads.size;
    selectMatches.hidden=deselectMatches.hidden=invertMatches.hidden=!matchingMail.size;
    invertMatches.disabled=busy;
    invertMatches.textContent='Odwróć zaznaczenie ('+matchingMail.size+')';
    selectMatches.disabled=busy || checked===matchingMail.size;
    deselectMatches.disabled=busy || !checked;
    selectMatches.textContent='Zaznacz wszystkie pasujące wiadomości ('+matchingMail.size+')';
    deselectMatches.textContent='Odznacz wszystkie pasujące wiadomości ('+checked+')';
  }
  function clearMailSelection(s) {
    s.selected.clear();
    s.rangeStart=null;
  }
  function selectMessage(s,check,{shiftKey,ctrlKey}) {
    if (s!==session || !mailComplete(s) || s.pendingReads.size) return;
    const path=check.dataset.path;
    const invert=shiftKey && ctrlKey;
    // A Ctrl+Shift pair starts independently of the last ordinary checkbox click.
    const anchor=shiftKey && s.rangeStart?.invert===invert && s.rangeStart;
    const rows=[...results.querySelectorAll('.mg-select-mail')];
    const end=rows.indexOf(check);
    if (end<0) return;
    const start=anchor ? rows.findIndex(row=>row.dataset.path===anchor.path) : -1;
    if (start>=0 && (invert || start!==end)) {
      const pins=new Set(rows.slice(Math.min(start,end),Math.max(start,end)+1).map(row=>row.value));
      // The first click already toggled this ID, including any duplicate rows.
      if (invert) pins.delete(rows[start].value);
      for (const pin of pins) {
        const select=invert ? !s.selected.has(pin) : anchor.select;
        if (select) s.selected.add(pin);
        else s.selected.delete(pin);
      }
      s.rangeStart=null;
    } else {
      const select=!s.selected.has(check.value);
      if (select) s.selected.add(check.value);
      else s.selected.delete(check.value);
      s.rangeStart={path,select,invert};
    }
    s.selectionStatus='';
    updateReadAll();
  }
  function messageCheckbox(item) {
    const check=make('input');
    check.type='checkbox';
    check.className='mg-select-mail';
    check.setAttribute('aria-label','Zaznacz wiadomość – '+item.title+' · '+item.mailMeta);
    check.value=item.pin;
    check.dataset.path=item.path;
    check.title='Shift + kliknięcie zaznacza lub odznacza zakres. Ctrl + Shift + kliknięcie odwraca zaznaczenie zakresu.';
    const s=session;
    check.onclick=event=>selectMessage(s,check,event);
    return check;
  }
  function updateSelection(s,items) {
    updateSelectMatches(s);
    const selected=s?.selected;
    const busy=!!s?.pendingReads.size;
    const available=mailComplete(s);
    const visible=new Set();
    let hasStart=false;
    for (const check of results.querySelectorAll('.mg-select-mail')) {
      check.checked=!!selected?.has(check.value);
      check.disabled=busy || !available;
      if (check.checked && !results.hidden) visible.add(check.value);
      if (check.dataset.path===s?.rangeStart?.path) hasStart=true;
    }
    if (s && !hasStart) s.rangeStart=null;
    const count=selected?.size||0;
    selection.hidden=!count && !s?.selectionStatus;
    selectionCount.hidden=selectRead.hidden=selectUnread.hidden=deselect.hidden=!count;
    selectionStatus.textContent=s?.selectionStatus || '';
    if (!count) return;
    selectionCount.textContent='Zaznaczono: '+count+(count>visible.size?' (poza widokiem: '+(count-visible.size)+')':'');
    if (!items) items=messagesByStatus();
    const missing=missingSelection(s,items);
    if (!available) selectionStatus.textContent=s.loadingMail?'Pobieranie poczty…':'Wymagany pełny odczyt obu folderów.';
    else if (missing) selectionStatus.textContent='Brak części zaznaczonych wiadomości. Odśwież pocztę lub wyczyść zaznaczenie.';
    for (const [button,rows,label] of [[selectRead,items.unread,'przeczytane'],[selectUnread,items.read,'nieprzeczytane']]) {
      let total=0;
      for (const pin of selected) if (rows.has(pin)) total++;
      button.textContent='Oznacz zaznaczone jako '+label+' ('+total+')';
      button.disabled=!available || missing || busy || !total;
    }
    deselect.disabled=busy;
  }
  function messagesByStatus() {
    const read=new Map(), unread=new Map();
    for (const kind of Object.keys(folders)) {
      for (const row of sets.get(kind)||[]) {
        const group=row.read?read:unread;
        if (!group.has(row.pin)) group.set(row.pin,row);
      }
    }
    return {read,unread};
  }
  function missingSelection(s,items) {
    for (const pin of s.selected) if (!items.read.has(pin) && !items.unread.has(pin)) return true;
    return false;
  }
  function mailComplete(s) {
    return s && !s.paused && !s.loadingMail && !s.controller?.signal.aborted &&
      Object.keys(folders).every(kind=>sets.has(kind) && !s.errors.has(kind));
  }
  function updateReadAll() {
    const s=session;
    const complete=mailComplete(s);
    const items=messagesByStatus();
    updateSelection(s,items);
    const disabled=!complete || !!s.pendingReads.size || !!s.selected.size;
    for (const {box,read,unread,status} of [filterReadAll,boardReadAll]) {
      box.hidden=!items.read.size && !items.unread.size && !s?.bulkStatus;
      // Keep both actions in place so a second click cannot reverse the first.
      read.disabled=disabled || !items.unread.size;
      unread.disabled=disabled || !items.read.size;
      read.textContent='Oznacz wszystkie jako przeczytane ('+items.unread.size+')';
      unread.textContent='Oznacz wszystkie jako nieprzeczytane ('+items.read.size+')';
      status.textContent=!complete?(s?.loadingMail?'Pobieranie poczty…':'Wymagany pełny odczyt obu folderów.'):
        s.selected.size?'Wyczyść zaznaczenie, aby zmienić status całej poczty.':s.bulkStatus || 'Odebrane i archiwum, niezależnie od filtrów.';
    }
  }
  async function markBatch(read,selectedOnly=false) {
    const s=session;
    if (!mailComplete(s) || s.pendingReads.size || selectedOnly!==!!s.selected.size) return;
    const groups=messagesByStatus();
    const items=groups[read?'unread':'read'];
    if (selectedOnly) {
      if (missingSelection(s,groups)) return;
      for (const pin of items.keys()) if (!s.selected.has(pin)) items.delete(pin);
    }
    if (!items.size) return;
    const generation=s.generation;
    const feedback=selectedOnly?'selectionStatus':'bulkStatus';
    s[feedback]='Zapisywanie…';
    let result;
    try {
      await requestRead(s,items,read,true);
      if (selectedOnly && session===s && generation===s.generation) clearMailSelection(s);
      result=(read?'Oznaczono jako przeczytane: ':'Oznaczono jako nieprzeczytane: ')+items.size+'.';
    } catch {
      result='Nie udało się potwierdzić zmiany. Spróbuj ponownie.';
    }
    if (session!==s || s.paused || s.generation!==generation) return;
    s[feedback]=result;
    updateReadAll();
    setTimeout(()=>{
      if (session===s && s[feedback]===result) {
        s[feedback]='';
        updateReadAll();
      }
    },6000);
  }
  function requestRead(s,items,read,batch=false) {
    const request=saveReadStatus(s,items,read,batch).finally(()=>{
      for (const pin of items.keys()) {
        if (s.pendingReads.get(pin)===request) s.pendingReads.delete(pin);
      }
      if (session===s) updateReadAll();
    });
    for (const pin of items.keys()) s.pendingReads.set(pin,request);
    updateReadAll();
    return request;
  }
  async function saveReadStatus(s,items,read,batch) {
    const generation=s.generation, snapshot=s.controller;
    const current = ()=>currentSession(s,generation) && !s.paused;
    // The identity check can yield to a refresh. Never expand or replay a
    // click against a different snapshot, including an old open preview.
    if (await identity()!==s.key || !current() || !mailComplete(s) || snapshot!==s.controller)
      throw Error('mail changed');
    const candidates=messagesByStatus()[read?'unread':'read'];
    const ids=[];
    for (const pin of items.keys()) {
      if (!candidates.has(pin)) throw Error('stale message');
      ids.push(candidates.get(pin).messageId);
    }
    const api = globals()?.$api?.messages;
    let response,failed=false;
    try { response=await limited(api.patchAs(ids,read?'Read':'Unread')); }
    catch (error) {
      // Even an aborted batch may have committed some IDs before the
      // connection closed. A retry can itself be a one-message batch.
      if (!batch) throw error;
      failed=true;
    }
    if (await identity()!==s.key || !current()) throw Error('session changed');
    // The client normally resolves without a payload. A rejected batch may
    // have changed some IDs, and structured receipts have no known schema.
    // Read back both folders after any overlapping scan, never retry a write.
    if (failed || response!==undefined && response!==true) {
      if (s.loadingMail) await s.loadingMail;
      if (!current() || await identity()!==s.key || !current()) throw Error('session changed');
      await refreshMail(s);
      if (!current() || !mailComplete(s) || failed) throw Error('unconfirmed write');
      const confirmed=messagesByStatus()[read?'read':'unread'];
      for (const pin of items.keys()) if (!confirmed.has(pin)) throw Error('partial write');
      return read;
    }
    for (const [pin,item] of items) {
      s.readDuringSync?.set(pin,read);
      setRead(item,read);
    }
    for (const kind of Object.keys(folders)) {
      for (const row of sets.get(kind)||[]) if (items.has(row.pin)) setRead(row,read);
    }
    revision++;
    show();
    drawBoard();
    return read;
  }
  function preview(item,terms) {
    // No API calls, live HTML, external images or navigation from the preview button.
    const head = make('div');
    const close = make('button','Zamknij');
    close.onclick = closePreview;
    head.append(make('strong','Podgląd wiadomości'),close);
    const subject = highlight(make('h2'),item.title,terms);
    subject.id = 'mg-subject';
    const body = highlight(make('article'),item.preview || 'Brak tekstu w danych listy.',terms);
    const open = make('a','Otwórz w MeritoGO ↗');
    open.href=base+item.path;
    open.target='_blank';
    open.rel='noopener';
    const meta = highlight(make('p'),item.meta,terms);
    const actions = make('div');
    const status = make('small');
    status.setAttribute('role','status');
    dialog.replaceChildren(head,subject,meta,body,actions,status);
    const s = session;
    if (s && !s.paused) {
      if (!item.read) status.textContent='Otwarcie w portalu może oznaczyć wiadomość jako przeczytaną.';
      const mark = make('button');
      function updateAction() {
        mark.id=item.read?'mg-mark-unread':'mg-mark-read';
        mark.textContent=item.read?'Oznacz jako nieprzeczytaną':'Oznacz jako przeczytaną';
      }
      updateAction();
      actions.append(mark);
      // Reopening a preview joins the pending operation without sending it again.
      const pending = s.pendingReads;
      async function display(request) {
        mark.disabled=true;
        status.textContent='Zapisywanie…';
        try {
          const read=await request;
          if (session!==s || !dialog.contains(mark)) return;
          setRead(item,read);
          meta.replaceChildren();
          highlight(meta,item.meta,terms);
          updateAction();
          status.textContent=read?'Oznaczono jako przeczytaną.':'Oznaczono jako nieprzeczytaną. Otwarcie w portalu może zmienić ten status.';
        } catch {
          status.textContent='Nie udało się potwierdzić zmiany. Spróbuj ponownie lub otwórz wiadomość w MeritoGO.';
        } finally {
          mark.disabled=false;
        }
      }
      mark.onclick=()=>{
        if (session!==s || s.paused || mark.disabled) return;
        void display(requestRead(s,new Map([[item.pin,item]]),!item.read));
      };
      if (pending.has(item.pin)) void display(pending.get(item.pin));
    }
    actions.append(open);
    dialog.showModal();
    body.scrollTop=0;
    close.focus();
  }
  function personResult(item,terms,approximate) {
    const row = make('div');
    row.className='mg-person';
    const details=make('div');
    const title=highlight(make('strong'),item.title,terms);
    details.append(title);
    if (approximate) details.append(make('span','Podobny wynik'));
    if (item.body) details.append(highlight(make('small'),item.body,terms));
    const actions=make('div');
    actions.className='mg-actions';
    for (const [label,path] of [['Profil',item.profile],['Kalendarz',item.calendar]]) {
      const action=make(path?'a':'button',label);
      action.setAttribute('aria-label',label+' – '+item.title);
      if (path) {
        action.href=base+path;
        action.target='_blank';
        action.rel='noopener';
        action.title=label+' – '+item.title+' (nowa karta)';
      } else {
        action.disabled=true;
        action.title='Brak identyfikatora w MeritoGO';
      }
      actions.append(action);
    }
    if (!item.profile) {
      const fallback=make('a','Lista wykładowców');
      fallback.href=base+'/lecturers-list';
      fallback.target='_blank';
      fallback.rel='noopener';
      details.append(fallback);
    }
    row.append(details,actions);
    return row;
  }
  let progress = '', running = false, original = false;
  let lastQuery, lastRevision, matches = [], limit = 20;
  const more = make('button','Pokaż więcej');
  more.onclick = () => { limit += prefs.page; show(true); };
  function show(force = false) {
    clearQuery.hidden=!field.value;
    const query = clean(fold(field.value));
    const labelPins='★ Ulubione · '+pins.size;
    if (favorites.textContent!==labelPins) favorites.textContent=labelPins;
    favorites.setAttribute('aria-pressed',String(scope.value==='favorites'));
    const changed = query !== lastQuery || lastRevision !== revision;
    const words = query ? query.split(' ') : [];
    if (query !== lastQuery) { limit = prefs.page; results.scrollTop = 0; }
    if (changed) {
      lastQuery = query;
      lastRevision = revision;
      matches = [];
      matchingMail.clear();
      if (query || (scope.value !== 'all' && scope.value !== '')) for (const item of searchable()) {
        if (inMail() && !accepts(item)) continue;
        const match = matchRow(item,words);
        if (!match) continue;
        matches.push(match);
        if (item.preview!==undefined) matchingMail.add(item.pin);
      }
      updateSelectMatches(session);
      sortOptions();
      matches.sort(compare);
    }
    filters.hidden = !inMail();
    const invalid = inMail() && from.value && to.value && from.value>to.value;
    const label = [invalid?'Data początkowa jest późniejsza niż końcowa.':
      query || scope.value!=='all' ? (matches.length ? 'Wyniki: '+matches.length : scope.value==='favorites' && !query ? (pins.size?'Ulubione nie są jeszcze dostępne w indeksie.':'Dodaj wyniki gwiazdką lub własny link w ustawieniach.') : 'Brak wyników') : '', progress].filter(Boolean).join(' · ');
    if (status.textContent !== label) status.textContent = label;
    resultHeader.hidden = !label;
    paintResults();
    if (!changed && !force) return;
    const shown = matches.slice(0,limit);
    const signature = JSON.stringify([!!pinKey,query,matches.length>limit,...shown.map(({item,pos,terms})=>[pins.has(identify(item)),item.path,item.calendar,item.title,item.meta,terms,item.body.slice(Math.max(0,pos-55),pos+115),item.body.length])]);
    if (signature === previous) return;
    previous = signature;
    const list = document.createDocumentFragment();
    for (const {item,pos,terms,approximate} of shown) {
      if (item.profile!==undefined) {
        list.append(withStar(item,personResult(item,terms,approximate)));
        continue;
      }
      const mail = item.preview!==undefined;
      const link = highlight(make(mail?'button':'a'),item.title,terms);
      if (mail) {
        link.className = 'mg-message';
        link.title='Ctrl + kliknięcie zaznacza lub odznacza wiadomość bez otwierania podglądu.';
        const s=session;
        link.onclick=event=>{
          if (event.ctrlKey || event.shiftKey) selectMessage(s,link.parentElement.querySelector('.mg-select-mail'),event);
          else preview(item,terms);
        };
        link.append(make('span','Podgląd'));
      } else {
        link.target = '_blank';
        link.rel = 'noopener';
        link.title = 'Otwórz w nowej karcie';
        link.href = item.external ? item.path : base + item.path;
      }
      if (approximate) link.append(make('span','Podobny wynik'));
      if (item.meta) link.append(highlight(make('small'),item.meta,terms));
      if (item.body) link.append(highlight(make('small'),(pos>55?'…':'') + item.body.slice(Math.max(0,pos-55),pos+115) + (item.body.length>pos+115?'…':''),terms));
      list.append(withStar(item,link));
    }
    if (matches.length > limit) list.append(more);
    results.replaceChildren(list);
    updateSelection(session);
  }
  let previous;
  // Nuxt supplies the same API client and active context as the portal.
  function globals() {
    const page=typeof unsafeWindow==='undefined'?window:unsafeWindow;
    const props = page.document.querySelector('#__nuxt')?.__vue_app__?.config?.globalProperties;
    return props?.$nuxt || props;
  }
  const apiPath = /^\/(?:knowledge-base(?:\?category=([\w-]+))?|faq|page(?:\?id=([\da-f-]{36})|\/([\w-]+)))$/i;
  const ttl = 30 * 60_000, retention = 24 * 60 * 60_000;
  let session, checking = false, manual = false;
  const apiDates = new Map();
  const badge = make('output');
  badge.id = 'mg-cache';
  const clear = make('button','Wyczyść indeks');
  clear.hidden = true;
  const settings = make('details');
  settings.id='mg-settings';
  const panel=make('div');
  panel.append(scan,toggle,clear);
  settings.append(make('summary','Narzędzia'),panel);
  bar.insertBefore(settings,tools);
  scan.addEventListener('click',()=>{settings.open=true;});
  bar.insertBefore(badge,results);
  bar.append(badge,mailbox);
  // Preferences belong to this browser profile. Pins are scoped to a portal account.
  const prefKey = 'bettermeritogo.preferences.v1';
  const cardNames={day:'Podsumowanie dnia',agenda:'Dzisiejsze zajęcia',inbox:'Nieprzeczytane wiadomości',changes:'Co nowego',saved:'Ulubione',moodle:'Moodle'};
  const defaults = () => ({foldResults:false,board:true,university:true,desktop:false,push_mail:true,push_grades:true,push_plan:true,
    order:Object.keys(cardNames),hiddenCards:[],wide:['day'],start:'last',last:'all',page:20,monitor:true,tracking:true,compact:false,original:false,
    fuzzy:true,counts:true,sorts:{}});
  // One non-exportable browser key. Bind ciphertext to its storage slot.
  async function storageKey(s) {
    const candidate=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);
    return new Promise((resolve,reject)=>{
      const tx=begin(s,'keys','readwrite');
      const store=tx.objectStore('keys');
      const req=store.get('local');
      req.onsuccess=()=>{
        if (!currentSession(s)) tx.abort();
        else if (!req.result) store.add(candidate,'local');
      };
      tx.oncomplete=()=>resolve(req.result || candidate);
      tx.onabort=()=>reject(tx.error);
    });
  }
  function params(slot,iv) {
    return {name:'AES-GCM',iv,additionalData:new TextEncoder().encode(slot)};
  }
  async function seal(s,slot,value) {
    const iv=crypto.getRandomValues(new Uint8Array(12));
    const data=new TextEncoder().encode(JSON.stringify(value));
    const bytes=await crypto.subtle.encrypt(params(slot,iv),s.secret,data);
    return {iv,bytes};
  }
  async function unseal(s,slot,{iv,bytes}) {
    const data=await crypto.subtle.decrypt(params(slot,iv),s.secret,bytes);
    return JSON.parse(new TextDecoder().decode(data));
  }
  const privateData=new Map();
  function forget(key) {
    privateData.delete(key);
    if (!tabOnly && consented()) localStorage.removeItem(key);
  }
  async function persist(key,value,original) {
    const s=session;
    if (!currentSession(s)) return;
    const generation=s.generation;
    // Compare against the version we actually read, even if a storage
    // event from another tab is still queued.
    const entry={value,raw:original===undefined?privateData.get(key)?.raw:original};
    privateData.set(key,entry);
    const latest=()=>currentSession(s,generation) && privateData.get(key)===entry;
    try {
      if (!s.secret) throw Error('key unavailable');
      if (entry.raw===undefined) entry.raw=localStorage.getItem(key);
      const {iv,bytes}=await seal(s,key,value);
      if (!latest() || !await owns(s,generation)) return;
      const encode=buf=>btoa(Array.from(new Uint8Array(buf),n=>String.fromCharCode(n)).join(''));
      const encoded=JSON.stringify({iv:encode(iv),bytes:encode(bytes)});
      const changed=await storageLock(()=>{
        if (!latest()) return;
        if (localStorage.getItem(key)!==entry.raw) return true;
        localStorage.setItem(key,encoded);
        entry.raw=encoded;
      });
      // During initial migration no storage listener owns this slot yet.
      if (changed && latest()) return hydrate(s,key);
      return latest();
    } catch {
      if (!latest()) return;
      if (key===planKey) memoryOnly=true;
      if (key===logKey) logMemory=true;
      feedback.textContent=notice.textContent='Nie udało się zapisać zaszyfrowanych danych. Zmiany tylko w tej karcie.';
      return true;
    }
  }
  async function hydrate(s,key) {
    const previous=privateData.get(key),generation=s.generation;
    const latest=()=>currentSession(s,generation) && privateData.get(key)===previous;
    try {
      while (latest()) {
        const raw=tabOnly?null:localStorage.getItem(key);
        const saved=JSON.parse(raw);
        if (saved && !Object.hasOwn(saved,'iv') && !Object.hasOwn(saved,'bytes'))
          return persist(key,saved,raw);
        const decode=str=>Uint8Array.from(atob(str),ch=>ch.charCodeAt(0));
        const value=saved && await unseal(s,key,{iv:decode(saved.iv),bytes:decode(saved.bytes)});
        if (!latest()) return;
        if (!tabOnly && localStorage.getItem(key)!==raw) continue;
        privateData.set(key,{value,raw});
        return true;
      }
    } catch {
      if (latest()) notice.textContent='Nie udało się odczytać lokalnych danych.';
    }
  }
  function readLocal(key,fallback) {
    if (key!==prefKey) return privateData.get(key)?.value ?? fallback;
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
  }
  const known = (select,value) => [...select.options].some(o=>o.value===value);
  function preferences() {
    const data = readLocal(prefKey,{});
    const p = defaults();
    if (known(scope,data.start)) p.start=data.start;
    if (known(scope,data.last)) p.last=data.last;
    if ([10,20,50,100].includes(data.page)) p.page=data.page;
    for (const key of ['order','hiddenCards','wide']) {
      if (!Array.isArray(data[key])) continue;
      const valid=data[key].filter(k=>typeof k==='string' && Object.hasOwn(cardNames,k));
      p[key]=[...new Set(key==='order'?valid.concat(p.order):valid)];
    }
    for (const name of ['foldResults','board','university','desktop','push_mail','push_grades','push_plan','compact','original','fuzzy','counts','tracking','monitor'])
      if (typeof data[name]==='boolean') p[name]=data[name];
    for (const [name,value] of Object.entries(data.sorts || {}))
      if (known(scope,name) && known(sort,value)) p.sorts[name]=value;
    return p;
  }
  let prefs=preferences(), pins=new Map(), pinKey='', returnScope='all';
  const prefButton=make('button','Ustawienia');
  prefButton.id='mg-preferences';
  prefButton.setAttribute('aria-haspopup','dialog');
  const favorites=make('button');
  favorites.id='mg-favorites';
  favorites.hidden=!site;
  const notice=make('small');
  notice.setAttribute('role','status');
  notice.id='mg-notice';
  bar.insertBefore(favorites,settings);
  bar.insertBefore(prefButton,settings);
  bar.insertBefore(notice,results);
  const drawer=make('dialog');
  drawer.id='mg-panel';
  drawer.setAttribute('aria-labelledby','mg-panel-title');
  bar.append(drawer);
  const head=make('header');
  const title=make('strong','BetterMeritoGO · Ustawienia');
  title.id='mg-panel-title';
  const done=make('button','Gotowe');
  done.onclick=()=>{resetClearAll();drawer.close();};
  head.append(title,done);
  drawer.append(head);
  function section(title) {
    const box=make('section');
    box.append(make('h3',title));
    drawer.append(box);
    return box;
  }
  const searchPrefs=section('Wyszukiwanie');
  const start=control(searchPrefs,'Zakres po otwarciu',Object.fromEntries([
    ['last','Ostatnio używany'],...[...scope.options].map(o=>[o.value,o.textContent])
  ]));
  start.id='mg-start';
  const size=control(searchPrefs,'Wyników na raz',{10:'10',20:'20',50:'50',100:'100'});
  size.id='mg-size';
  const order=control(searchPrefs,'Sortowanie w bieżącym zakresie',{});
  order.id='mg-order';
  function checkbox(parent,name,label) {
    const input=control(parent,label);
    input.type='checkbox';
    input.id='mg-pref-'+name;
    input.onchange=()=>{
      prefs[name]=input.checked;
      savePrefs();
      applyPrefs();
    };
    return input;
  }
  const spelling=checkbox(searchPrefs,'fuzzy','Uwzględniaj literówki');
  const shortcutBox=make('div');
  shortcutBox.className='mg-shortcut';
  shortcutBox.append(shortcut,restoreKey,hint);
  searchPrefs.append(shortcutBox);
  const appearance=section('Wygląd');
  const compact=checkbox(appearance,'compact','Kompaktowe wyniki');
  const counts=checkbox(appearance,'counts','Pokaż liczniki synchronizacji');
  const layout=checkbox(appearance,'original','Oryginalny układ pulpitu MeritoGO');
  const bookmarks=section('Ulubione');
  const linkName=make('input'), linkUrl=make('input'), add=make('button','Dodaj link');
  linkName.placeholder='Nazwa, np. Moodle';
  linkUrl.placeholder='https://…';
  linkName.setAttribute('aria-label','Nazwa odnośnika');
  linkUrl.setAttribute('aria-label','Adres HTTPS');
  linkName.maxLength=80;
  linkUrl.type='url';
  linkUrl.maxLength=2048;
  const bookmarkList=make('div');
  bookmarkList.id='mg-bookmarks';
  bookmarks.append(make('small','Gwiazdka przy wyniku dodaje go do ulubionych. Własne linki zapisuj bez danych logowania i tokenów.'),linkName,linkUrl,add,bookmarkList);
  const privacy=section('Dane i prywatność');
  const clearAll=make('button','Usuń wszystkie dane dodatku');
  clearAll.id='mg-clear-all';
  let confirmClearAll=false;
  function resetClearAll() {
    confirmClearAll=false;
    clearAll.textContent='Usuń wszystkie dane dodatku';
    clearAll.classList.remove('mg-danger');
  }
  privacy.append(
    make('small','BetterMeritoGO to nieoficjalny dodatek działający lokalnie w przeglądarce bez zewnętrznego serwera. Poniższy przycisk usuwa preferencje, skrót, ulubione, plan, historię i indeks tego dodatku bez wylogowywania z MeritoGO.'),
    privacyLink(),clearAll
  );
  const footer=make('footer');
  const reset=make('button','Przywróć ustawienia domyślne');
  const feedback=make('small','Zmiany zapisują się automatycznie w tej przeglądarce.');
  feedback.setAttribute('role','status');
  footer.append(reset,feedback);
  drawer.append(footer);

  async function storeLocal(key,value) {
    try {
      await saveSetting(key,JSON.stringify(value));
      if (drawer.open) feedback.textContent='Zapisano w tej przeglądarce.';
    } catch {
      feedback.textContent=notice.textContent='Brak miejsca lub dostępu do pamięci. Zmiany tylko w tej karcie.';
    }
  }
  function savePrefs() { storeLocal(prefKey,prefs); }
  function applyPrefs() {
    if (tracking.checked && !prefs.tracking) erasePlan();
    if (session?.ready && session.scope && (!prefs.monitor || monitor.checked!==prefs.monitor)) loadLog(session);
    monitor.checked=prefs.monitor;
    tracking.checked=prefs.tracking;
    renderCenter();
    original=prefs.original;
    editCards();
    paintDesktop();
    fuzzy.checked=spelling.checked=prefs.fuzzy;
    compact.checked=prefs.compact;
    layout.checked=prefs.original;
    counts.checked=prefs.counts;
    start.value=prefs.start;
    size.value=String(prefs.page);
    bar.classList.toggle('mg-compact',prefs.compact);
    bar.classList.toggle('mg-no-counts',!prefs.counts);
    sort.value=prefs.sorts[scope.value] || 'rank';
    sortOptions();
    limit=prefs.page;
    revision++;
    refresh();
  }
  function showOptions() {
    order.replaceChildren(...[...sort.options].filter(o=>!o.disabled).map(o=>o.cloneNode(true)));
    order.value=sort.value;
    order.parentElement.firstChild.textContent='Sortuj · '+scope.selectedOptions[0].textContent+' ';
    bookmarkControls();
  }
  prefButton.onclick=()=>{
    settings.open=false;
    resetClearAll();
    showOptions();
    paintDesktop();
    drawer.showModal();
    drawer.scrollTop=0;
    done.focus();
  };
  drawer.onclose=()=>{recording=false;paintKey();hint.textContent='';resetClearAll();};
  reset.onclick=()=>{
    prefs=defaults();
    collapsed=false;
    saveKey(defaultKey);
    resetFilters();
    scope.value='all';
    savePrefs();
    applyPrefs();
    showOptions();
    feedback.textContent='Przywrócono ustawienia. Ulubione pozostały bez zmian.';
  };
  start.onchange=()=>{prefs.start=start.value;savePrefs();};
  size.onchange=()=>{prefs.page=Number(size.value);savePrefs();rerun();};
  order.onchange=()=>{sort.value=order.value;sort.onchange();};
  sort.onchange=()=>{prefs.sorts[scope.value]=sort.value;savePrefs();rerun();};
  fuzzy.onchange=()=>{prefs.fuzzy=spelling.checked=fuzzy.checked;savePrefs();rerun();};
  favorites.onclick=()=>{
    if (scope.value==='favorites') scope.value=returnScope;
    else {returnScope=scope.value;scope.value='favorites';}
    field.value='';
    scope.onchange();
  };
  function https(value) {
    try {
      const url=new URL(value);
      if (url.protocol==='https:' && !url.username && !url.password) return url.href;
    } catch { /* invalid address */ }
    return '';
  }
  function readPins() {
    pins=new Map();
    if (!pinKey) return;
    const saved=readLocal(pinKey,[]);
    if (!Array.isArray(saved)) return;
    for (const pin of saved) {
      if (typeof pin?.id!=='string') continue;
      if (pin.id.startsWith('link:')) {
        const url=https(pin.url);
        if (!url || typeof pin.name!=='string') continue;
        pins.set(pin.id,{id:pin.id,name:pin.name.slice(0,80),url});
      } else pins.set(pin.id,{id:pin.id});
    }
  }
  function identify(item) {
    if (item.pin) return item.pin;
    if (item.profile!==undefined) return item.profile || item.calendar;
    return item.path;
  }
  function* customLinks() {
    for (const pin of pins.values()) if (pin.url)
      yield {...record(pin.url,pin.name,new URL(pin.url).hostname,'Własny link'),external:true,pin:pin.id};
  }
  function* pinnedItems() {
    const found=new Map();
    function take(item) {
      const id=identify(item);
      if (pins.has(id)) found.set(id,item);
    }
    for (const item of index.values()) take(item);
    for (const rows of sets.values()) for (const row of rows) take(row);
    for (const item of customLinks()) take(item);
    for (const id of pins.keys()) if (found.has(id)) yield found.get(id);
  }
  function bookmarkControls() {
    linkName.disabled=linkUrl.disabled=add.disabled=!pinKey;
    bookmarkList.replaceChildren();
    if (!pinKey) {bookmarkList.textContent='Ulubione wymagają aktywnego konta MeritoGO.';return;}
    const names=new Map([...pinnedItems()].map(item=>[identify(item),item.title]));
    for (const id of pins.keys()) {
      const row=make('div');
      const remove=make('button','Usuń');
      remove.onclick=()=>changePin(id);
      row.append(make('span',names.get(id)||'Pozycja poza bieżącym indeksem'),remove);
      bookmarkList.append(row);
    }
  }
  function changePin(id,pin) {
    if (!pinKey || !id) return;
    if (pin) pins.set(id,pin);
    else pins.delete(id);
    void persist(pinKey,[...pins.values()]);
    drawBoard();
    revision++;
    show();
    if (drawer.open) bookmarkControls();
  }
  add.onclick=()=>{
    const url=https(linkUrl.value),name=clean(linkName.value);
    if (!url || !name) {feedback.textContent='Podaj nazwę i poprawny adres HTTPS.';return;}
    const id='link:'+url;
    changePin(id,{id,url,name});
    linkName.value=linkUrl.value='';
  };
  function withStar(item,element) {
    const id=identify(item);
    const row=make('div');
    row.className='mg-result';
    if (item.preview!==undefined) row.append(messageCheckbox(item));
    row.append(element);
    if (item.moodle || !id || !pinKey) return row;
    const active=pins.has(id);
    const star=make('button',active?'★':'☆');
    star.className='mg-star';
    star.setAttribute('aria-pressed',String(active));
    star.title=(active?'Usuń z ulubionych':'Dodaj do ulubionych')+' – '+item.title;
    star.setAttribute('aria-label',star.title);
    star.onclick=()=>{
      const scroll=results.scrollTop;
      const pos=[...results.querySelectorAll('.mg-star')].indexOf(star);
      changePin(id,active?null:{id});
      results.scrollTop=scroll;
      (results.querySelectorAll('.mg-star')[pos] || favorites).focus({preventScroll:true});
    };
    row.append(star);
    return row;
  }
  window.addEventListener('storage',async e=>{
    if (revoked) return;
    if (e.key===null || (e.key===consentKey && e.newValue!=='yes') || !consented()) {
      deactivate('Wyłączono BetterMeritoGO w tej przeglądarce.');
      return;
    }
    if (session && e.key && [pinKey,logKey,planKey].includes(e.key)) {
      const s=session,generation=s.generation;
      if (!await hydrate(s,e.key) || !await owns(s,generation)) return;
    }
    if (pinKey && (e.key===pinKey)) {
      readPins(); revision++; show(); drawBoard();
      if (drawer.open) bookmarkControls();
    }
    if (logKey && (e.key===logKey)) {readLog();renderCenter();}
    if (planKey && (e.key===planKey)) { snapshot=storedPlan(); renderPlan(); }
    if (e.key===prefKey) {
      prefs=preferences();
      applyPrefs();
      if (drawer.open) showOptions();
    }
    if (e.key===keyName) {
      hotkey=e.newValue && validKey.test(e.newValue)?e.newValue:defaultKey;
      paintKey();
    }
  });
  // Weekly timetable. Only normalized student events enter the local snapshot.
  const planButton=make('button','Plan zajęć');
  planButton.id='mg-plan-button';
  planButton.setAttribute('aria-haspopup','dialog');
  const nextLesson=make('button');
  nextLesson.id='mg-next';
  nextLesson.hidden=true;
  const plan=make('dialog');
  plan.id='mg-plan';
  plan.setAttribute('aria-label','Plan zajęć BetterMeritoGO');
  bar.insertBefore(planButton,favorites);
  bar.insertBefore(nextLesson,resultHeader);
  bar.append(plan);
  const planHeader=make('header'), weekTitle=make('strong'), planStatus=make('small');
  const controls=make('div'), compareBox=make('div'), agenda=make('div');
  controls.className='mg-week-nav';
  compareBox.className='mg-compare';
  agenda.id='mg-agenda';
  const action=(text,fn)=>{
    const btn=make('button',text);
    btn.onclick=fn;
    return btn;
  };
  const historyButton=action('Zmiany',()=>{
    historyView=!historyView;
    if (historyView && snapshot) {
      snapshot.seen=snapshot.updated;
      persistPlan();
    }
    renderPlan();
  });
  const refreshPlan=action('Odśwież',()=>void checkPlan(true));
  const exportPlan=action('Eksport ICS',downloadWeek);
  const prevWeek=action('←',()=>moveWeek(-1)), nextWeek=action('→',()=>moveWeek(1));
  prevWeek.setAttribute('aria-label','Poprzedni tydzień');
  nextWeek.setAttribute('aria-label','Następny tydzień');
  const todayButton=action('Dziś',()=>{week=monday(Date.now());clearTeacher();});
  const planClose=action('Zamknij',()=>plan.close());
  planHeader.append(make('strong','Plan zajęć'),historyButton,refreshPlan,exportPlan,planClose);
  controls.append(prevWeek,weekTitle,nextWeek,todayButton);
  const person=make('input'), candidates=make('datalist');
  candidates.id='mg-teachers';
  person.type='search';
  person.placeholder='Nazwisko wykładowcy…';
  person.setAttribute('aria-label','Porównaj z planem wykładowcy');
  person.setAttribute('list',candidates.id);
  const compareNote=make('small');
  const compareButton=action('Porównaj',compareTeacher);
  const stopCompare=action('Usuń porównanie',clearTeacher);
  stopCompare.hidden=true;
  compareBox.append(person,candidates,compareButton,stopCompare,compareNote);
  planStatus.setAttribute('role','status');
  plan.append(planHeader,planStatus,controls,compareBox,agenda);
  const tracking=checkbox(appearance,'tracking','Zapisuj plan i wykrywaj zmiany na tym urządzeniu');
  const forgetPlan=action('Usuń historię i zapis planu',()=>{
    erasePlan();
    renderPlan();
    feedback.textContent='Usunięto zapis planu. Następny odczyt będzie punktem odniesienia.';
  });
  appearance.append(make('small','Plan, sale i prowadzący są zapisywani lokalnie dla bieżącego konta. Wyłączenie usuwa zapis. Historia obejmuje do 100 zmian z 30 dni.'),forgetPlan);
  tracking.onchange=()=>{
    prefs.tracking=tracking.checked;
    savePrefs();
    if (!prefs.tracking) erasePlan();
    else if (currentPlan) commitPlan(currentPlan);
    renderPlan();
  };
  let snapshot=null,currentPlan=null,planKey='',week=0,historyView=false,planProblem='',memoryOnly=false;
  let compareRows=[],compareSeq=0,comparisonName='';
  const dayMs=86400000;
  function midnight(value) {const d=new Date(value);return d.setHours(0,0,0,0);}
  function shift(value,n) {const d=new Date(value);return d.setDate(d.getDate()+n);}
  function monday(value) {return shift(midnight(value),-((new Date(value).getDay()+6)%7));}
  const dateLabel=value=>new Date(value).toLocaleDateString('pl-PL',{day:'numeric',month:'short'});
  const clock=value=>new Date(value).toLocaleTimeString('pl-PL',{hour:'2-digit',minute:'2-digit'});
  const duration=ms=>{
    const mins=Math.max(0,Math.ceil(ms/60000));
    return [mins>=1440?Math.floor(mins/1440)+' d':'',mins>=60?Math.floor(mins%1440/60)+' godz.':'',mins%60?mins%60+' min':''].filter(Boolean).join(' ') || '0 min';
  };
  const inactive=e=>['moveTo','moveToWithoutDate','cancelled','canceled'].includes(e.status);
  const statusLabel=e=>({moveTo:'Przeniesiono',moveToWithoutDate:'Przeniesiono bez terminu',moveFrom:'Nowy termin',
    cancelled:'Odwołano',canceled:'Odwołano'})[e.status] || '';
  const timeRange=e=>e.allDay?'Cały dzień':clock(e.start)+'–'+clock(e.end);
  const when=e=>dateLabel(e.start)+' · '+timeRange(e);
  const details=e=>[e.form,e.online?'Online':'',e.room,e.teacher,statusLabel(e)].filter(Boolean).join(' · ');
  function normalizeLesson(e) {
    const start=+new Date(e?.start), end=+new Date(e?.end);
    if (!e?.name || !Number.isFinite(start) || !Number.isFinite(end) || end<=start) throw Error('Invalid event');
    const room=(Array.isArray(e.rooms)?e.rooms:[]).map(r=>typeof r==='string'?r:r?.name).filter(Boolean).join(', ');
    const lecturers=Array.isArray(e.lecturer)?e.lecturer:Array.isArray(e.lecturers)?e.lecturers:[];
    const teacher=lecturers.map(p=>p?.fullName).filter(Boolean).sort().join(', ');
    return {id:String(e.id || ''),name:clean(e.name),start,end,form:clean(e.classFormShortName),
      status:String(e.status||''),allDay:!!e.allDay,room:room || clean(e.localization?.address),
      online:!!e.isOnline,teacher};
  }
  async function studentPlan(s,force) {
    const from=monday(Date.now()),until=shift(from,35);
    const api=globals().$api.classSchedule;
    const result=await limited(api.getStudentEvents({start:isoDay(new Date(from)),end:isoDay(new Date(until))}));
    const events=result?.events;
    if (!Array.isArray(events)) throw Error('Missing schedule');
    const items=[],rows=[],sources=[];
    for (const e of events) {
      const lesson=normalizeLesson(e);
      if (lesson.start<from || lesson.start>=until) continue;
      items.push(lesson);
      sources.push(e);
      const day=isoDay(new Date(lesson.start));
      const text=article('/calendar',[e.name,e.description,e.tooltip,e.rooms,e.localization,e.groups]).body;
      rows.push({...record('/calendar?date='+day,e.name,text,day+' · '+timeRange(lesson)),
        time:lesson.start,pin:'event:'+await digest(e.id || [e.name,e.start])});
    }
    // The list may omit lecturers. Read permitted details with bounded concurrency.
    let cursor=0;
    async function enrich() {
      while (cursor<items.length && session===s && !s.paused) {
        const pos=cursor++, lesson=items[pos];
        const e=sources[pos];
        if (!lesson.id || lesson.teacher || inactive(lesson) || !e?.hasPermissionToGetDetails?.()) continue;
        const saved=(snapshot || currentPlan)?.items.find(i=>i.id===lesson.id && i.start===lesson.start);
        if (!force && saved?.teacher && Date.now()-saved.teacherAt<ttl) {
          lesson.teacher=saved.teacher;
          lesson.teacherAt=saved.teacherAt;
          continue;
        }
        try {
          const info=await limited(api.getEventDetails(e.id));
          lesson.teacher=(Array.isArray(info?.lecturer)?info.lecturer:[]).map(p=>p?.fullName).filter(Boolean).sort().join(', ');
          lesson.teacherAt=Date.now();
        } catch { break; }
      }
    }
    await Promise.all([enrich(),enrich()]);
    items.forEach((item,i)=>{
      if (!item.teacher) return;
      rows[i].body+=' · '+item.teacher;
      rows[i].text+=' '+fold(item.teacher);
    });
    return {from,until,items:items.sort((a,b)=>a.start-b.start),rows};
  }
  function diffPlan(old,now) {
    const changes=[],missing=[];
    const prior=[...old.items,...(old.missing||[])];
    const remaining=new Set(prior);
    const inRange=(item,range)=>item.start>=range.from && item.start<range.until;
    const unique=(list,test)=>{const found=list.filter(test);return found.length===1?found[0]:null;};
    const unmatched=new Set(now.items);
    function pair(before,after) {
      remaining.delete(before);
      unmatched.delete(after);
      const fields=[];
      if (before.start!==after.start || before.end!==after.end || before.allDay!==after.allDay)
        fields.push(when(before)+' → '+when(after));
      if (!after.teacher && before.teacher) after.teacher=before.teacher;
      for (const [k,label] of [['room','Sala'],['teacher','Prowadzący'],['form','Forma'],['name','Nazwa']]) {
        if (before[k]!==after[k] && (k!=='teacher'||before.teacher))
          fields.push(label+' '+(before[k]||'—')+' → '+(after[k]||'—'));
      }
      if (before.online!==after.online) fields.push(after.online?'Przejście na zajęcia online':'Przejście na zajęcia stacjonarne');
      if (before.status!==after.status) fields.push(statusLabel(after)||after.status||'Przywrócono termin');
      if (fields.length) changes.push({title:after.name,when:when(after),text:fields.join(' · ')});
    }
    // Reserve ID matches before a renamed ID can claim a parallel class.
    for (const item of unmatched) {
      if (!item.id) continue;
      const prev=unique([...remaining],p=>p.start===item.start && p.id===item.id);
      if (prev) pair(prev,item);
    }
    for (const item of unmatched) {
      const same=p=>p.id && p.id===item.id;
      const prev=unique(prior,same);
      if (prev && remaining.has(prev) && unique(now.items,same)) pair(prev,item);
    }
    for (const item of unmatched) {
      const same=p=>p.start===item.start && p.name===item.name && p.form===item.form;
      const prev=unique([...remaining],same);
      if (prev && unique([...unmatched],same)) pair(prev,item);
      else if (inRange(item,old)) changes.push({title:item.name,when:when(item),text:'Nowy wpis · '+details(item)});
    }
    for (const prev of remaining) {
      if (!inRange(prev,now) || prev.end<Date.now()) continue;
      if ((old.missing||[]).includes(prev))
        changes.push({title:prev.name,when:when(prev),text:'Brak w dwóch kolejnych odczytach. Sprawdź w MeritoGO.'});
      else missing.push(prev);
    }
    return {changes,missing};
  }
  function persistPlan() {
    if (!planKey || !prefs.tracking || !snapshot) return;
    memoryOnly=false;
    void persist(planKey,snapshot);
  }
  function erasePlan() {
    if (planKey) try {forget(planKey);} catch {memoryOnly=true;}
    snapshot=null;
    historyView=false;
  }
  function storedPlan() {
    const saved=planKey && prefs.tracking && readLocal(planKey,null);
    return saved && Array.isArray(saved.items) && Array.isArray(saved.history) &&
      saved.updated>Date.now()-30*dayMs ? saved:null;
  }
  function commitPlan(now) {
    currentPlan=now;
    if (!prefs.tracking) return;
    const stored=storedPlan();
    if (stored && (!snapshot || stored.updated>snapshot.updated)) snapshot=stored;
    const old=snapshot;
    const {changes,missing}=old?diffPlan(old,now):{changes:[],missing:[]};
    const history=changes.map(change=>({...change,at:now.updated})).concat(old?.history||[])
      .filter(c=>c.at>Date.now()-30*dayMs).slice(0,100);
    snapshot={...now,history,missing,seen:historyView?now.updated:old?.seen||0};
    persistPlan();
    notifyDesktop('plan',changes.length);
  }
  async function checkPlan(force=false) {
    const s=session;
    if (!s?.ready || s.paused || s.planBusy || (!force && Date.now()<s.planNext)) return;
    const generation=s.generation;
    s.planBusy=true;
    refreshPlan.disabled=true;
    planProblem='';
    renderPlan();
    try {
      const user=await limited(globals().$user.getUserData());
      if (!currentSession(s,generation) || userKey(user)!==s.key) return;
      if (user.activeContext?.type!=='student') {s.planNext=Infinity; planProblem='Plan wymaga kontekstu studenta.';return;}
      const {from,until,items,rows}=await studentPlan(s,force);
      if (!await owns(s,generation)) return;
      commitPlan({from,until,items,updated:Date.now()});
      sets.set('schedule',rows);
      s.planNext=Date.now()+ttl;
      revision++;show();
    } catch {
      if (currentSession(s,generation)) {
        s.planNext=Date.now()+120000;
        planProblem='Nie udało się odświeżyć planu. Zachowano poprzednie dane.';
      }
    } finally {
      s.planBusy=false;
      if (session===s) {refreshPlan.disabled=false;renderPlan();}
    }
  }
  function planData() {return currentPlan || snapshot;}
  function weekly(items) {return items.filter(e=>e.start>=week && e.start<shift(week,7));}
  function moveWeek(direction) {week=shift(week,7*direction);clearTeacher();}
  function clearTeacher() {
    compareSeq++;
    compareRows=[];
    comparisonName=compareNote.textContent=person.value='';
    candidates.replaceChildren();
    stopCompare.hidden=true;
    compareButton.disabled=false;
    renderPlan();
  }
  let choices=new Map();
  person.oninput=()=>{
    const query=fold(person.value.trim());
    candidates.replaceChildren();
    if (choices.has(person.value)) return;
    choices=new Map();
    if (query.length<2) return;
    for (const p of sets.get('people')||[]) {
      if (!p.calendar || !p.key.includes(query)) continue;
      let name=p.title+(p.team?' · '+p.team:'');
      if (choices.has(name)) name+=' · '+(choices.size+1);
      choices.set(name,p);
      const option=make('option');
      option.value=name;
      candidates.append(option);
      if (choices.size>=20) break;
    }
  };
  async function compareTeacher() {
    const p=choices.get(person.value);
    if (!p) {compareNote.textContent='Wpisz co najmniej 2 litery i wybierz osobę z listy.';return;}
    const seq=++compareSeq;
    const s=session;
    compareButton.disabled=true;
    compareNote.textContent='Pobieranie…';
    try {
      const lecturerId=new URL(p.calendar,base).searchParams.get('lecturerId');
      const {events}=await limited(globals().$api.classSchedule.getLecturerEventsByLecturerId({
        lecturerId,start:isoDay(new Date(week)),end:isoDay(new Date(shift(week,7)))
      }));
      if (await identity()!==s.key || session!==s || seq!==compareSeq) return;
      compareRows=weekly(events.map(normalizeLesson));
      comparisonName=p.title;
      compareNote.textContent=p.title+' · wydarzenia: '+compareRows.length;
      stopCompare.hidden=false;
      renderPlan();
    } catch {if (seq===compareSeq) compareNote.textContent='Nie udało się odczytać kalendarza wykładowcy.';}
    finally {if (seq===compareSeq) compareButton.disabled=false;}
  }
  function updateNext() {
    const now=Date.now();
    const item=planData()?.items.find(e=>e.end>now && !inactive(e) && !e.allDay);
    nextLesson.hidden=!item || (!board.hidden && !prefs.hiddenCards.includes('day'));
    if (!item) return;
    const text=(item.start<=now?'Trwa · do '+clock(item.end):'Za '+duration(item.start-now))+
      '  ·  '+item.name+'  ·  '+when(item)+(item.online?' · Online':item.room?' · '+item.room:'');
    if (nextLesson.textContent!==text) nextLesson.textContent=text;
    nextLesson.onclick=()=>openPlan(monday(item.start));
  }
  planButton.hidden=!site;
  function openPlan(requested) {
    historyView=false;
    week=requested;
    clearTeacher();
    plan.showModal();
    planClose.focus();
    if (!currentPlan) void checkPlan();
  }
  planButton.onclick=()=>openPlan(monday(Date.now()));
  plan.onclose=()=>{historyView=false;clearTeacher();};
  function colorFor(name) {
    let n=0;
    for (const ch of name) n=(n*31+ch.codePointAt(0))%360;
    return 'hsl('+n+' 70% 53%)';
  }
  function renderPlan() {
    const data=planData();
    const history=snapshot?.history||[];
    renderCenter();
    const unread=history.filter(c=>!c.seen && c.at>snapshot.seen).length;
    planButton.textContent='Plan zajęć'+(unread?' · '+unread:'');
    updateNext();
    historyButton.textContent=historyView?'Wróć do planu':'Zmiany ('+history.length+')';
    controls.hidden=compareBox.hidden=historyView;
    exportPlan.hidden=historyView;
    historyButton.hidden=!prefs.tracking;
    const updated=data?'Odczyt '+new Date(data.updated).toLocaleString('pl-PL'):'';
    planStatus.textContent=[session?.planBusy?'Aktualizacja…':planProblem || updated || 'Oczekiwanie na plan…',
      memoryOnly?'Zapis niedostępny · tylko w tej karcie':'',
      snapshot?.missing?.length?'Do potwierdzenia: '+snapshot.missing.length:''].filter(Boolean).join(' · ');
    agenda.replaceChildren();
    if (historyView) {
      if (!history.length) agenda.append(make('p','Brak wykrytych zmian. Pierwszy odczyt jest punktem odniesienia.'));
      for (const change of history) {
        const row=make('section');
        row.append(make('small','Wykryto '+new Date(change.at).toLocaleString('pl-PL')),make('strong',change.title+' · '+change.when),make('p',change.text));
        agenda.append(row);
      }
      return;
    }
    const last=shift(week,6);
    weekTitle.textContent=dateLabel(week)+' – '+dateLabel(last)+' '+new Date(last).getFullYear();
    prevWeek.disabled=!data || week<=data.from;
    nextWeek.disabled=!data || shift(week,7)>=data.until;
    const own=weekly(data?.items||[]);
    exportPlan.disabled=!own.some(e=>!inactive(e));
    if (!data) return;
    const merged=[...own,...compareRows.map(e=>({...e,other:true}))].sort((a,b)=>a.start-b.start);
    if (!merged.length) {
      agenda.append(make('p','Brak zajęć w tym tygodniu.'));
      const upcoming=data.items.find(e=>e.start>=shift(week,7) && !inactive(e));
      if (upcoming) agenda.append(action('Najbliższe zajęcia · '+when(upcoming),()=>{week=monday(upcoming.start);clearTeacher();}));
    }
    for (let day=week;day<=last;day=shift(day,1)) {
      const list=merged.filter(e=>midnight(e.start)===day);
      if (!list.length) continue;
      const section=make('section');
      const heading=make('a',new Date(day).toLocaleDateString('pl-PL',{weekday:'long',day:'numeric',month:'long'}));
      heading.href=base+'/calendar?date='+isoDay(new Date(day));
      heading.target='_blank';heading.rel='noopener';
      section.append(heading);
      let end=0;
      const active=list.filter(e=>!inactive(e) && !e.allDay);
      const overlaps=(a,b)=>a!==b && a.start<b.end && b.start<a.end;
      for (const item of list) {
        const row=make('div');
        row.className='mg-lesson';
        row.style.borderInlineStartColor=colorFor(item.name);
        const description=make('div');
        description.append(make('strong',item.name),make('small',details(item)));
        if (inactive(item)) row.classList.add('mg-inactive');
        else if (!item.other && !item.allDay) {
          if (end && end<item.start) section.append(make('small','Przerwa · '+duration(item.start-end)));
          if (active.some(e=>!e.other && overlaps(e,item))) description.append(make('b','Kolizja zajęć'));
          end=Math.max(end,item.end);
        }
        if (item.other) {
          row.classList.add('mg-other');
          description.prepend(make('small',comparisonName));
          if (!inactive(item) && !item.allDay && active.some(e=>!e.other && overlaps(e,item)))
            description.append(make('b','Wspólny termin'));
        }
        row.append(make('time',timeRange(item)),description);
        section.append(row);
      }
      agenda.append(section);
    }
  }
  function calendarFile(items) {
    const escape=value=>value.replace(/\\/g,'\\\\').replace(/\r\n?|\n/g,'\\n').replace(/[;,]/g,'\\$&');
    const stamp=t=>new Date(t).toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
    const day=t=>isoDay(new Date(t)).replaceAll('-','');
    const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//BetterMeritoGO//Plan 1.8//PL','CALSCALE:GREGORIAN'];
    for (const e of items.filter(e=>!inactive(e))) {
      lines.push('BEGIN:VEVENT','UID:'+encodeURIComponent(e.id || e.name+'-'+e.start)+'@bettermeritogo.local','DTSTAMP:'+stamp(Date.now()),
        e.allDay?'DTSTART;VALUE=DATE:'+day(e.start):'DTSTART:'+stamp(e.start),
        e.allDay?'DTEND;VALUE=DATE:'+day(shift(midnight(e.end-1),1)):'DTEND:'+stamp(e.end),
        'SUMMARY:'+escape(e.name),'LOCATION:'+escape(e.online?'Online':e.room),'DESCRIPTION:'+escape(details(e)),'END:VEVENT');
    }
    lines.push('END:VCALENDAR');
    const encoder=new TextEncoder();
    return lines.map(line=>{
      let value='',size=0;
      for (const ch of line) {
        const bytes=encoder.encode(ch).length;
        if (size+bytes>75) {value+='\r\n ';size=1;}
        value+=ch;size+=bytes;
      }
      return value;
    }).join('\r\n')+'\r\n';
  }
  function downloadWeek() {
    const content=calendarFile(weekly(planData().items));
    const a=make('a');
    a.href=URL.createObjectURL(new Blob([content],{type:'text/calendar;charset=utf-8'}));
    a.download='BetterMeritoGO-'+isoDay(new Date(week))+'.ics';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  }
  // The plan keeps its own history. Mail and grades store references only.
  const center=make('dialog'), feed=make('div'), sourceFilters=make('div'), syncNote=make('small');
  center.id='mg-center';
  center.setAttribute('aria-label','Centrum powiadomień');
  feed.id='mg-feed';
  sourceFilters.className='mg-sources';
  const bell=action('Powiadomienia',()=>{
    center.showModal();
    renderCenter();
    feed.scrollTop=0;
    centerClose.focus();
  });
  bell.id='mg-bell';
  bell.setAttribute('aria-haspopup','dialog');
  bar.insertBefore(bell,planButton);
  bar.append(center);
  const sources={all:'Wszystkie',mail:'Wiadomości',grades:'Oceny',plan:'Plan'};
  let source='all',onlyNew=false,logKey='',logMemory=false,log={events:[]};
  const sourceButtons=Object.entries(sources).map(([key,label])=>{
    const button=action(label,()=>{source=key;renderCenter();feed.scrollTop=0;});
    button.value=key;
    return button;
  });
  const only=action('Tylko nowe',()=>{onlyNew=!onlyNew;renderCenter();feed.scrollTop=0;});
  sourceFilters.append(...sourceButtons,only);
  const refreshLog=action('Odśwież',()=>{
    if (!session?.ready || session.paused) return;
    void privateSync(session,true,true);
    void checkPlan(true);
    renderCenter();
  });
  const seenAll=action('Oznacz widoczne jako przejrzane',()=>markSeen(visibleEvents()));
  const heading=make('header'), bottom=make('footer');
  const centerClose=action('Zamknij',()=>center.close());
  heading.append(make('strong','Centrum powiadomień'),refreshLog,centerClose);
  bottom.append(seenAll,make('small','Status dotyczy tylko dodatku. Historia z ostatnich 30 dni.'));
  center.append(heading,sourceFilters,syncNote,feed,bottom);
  const logSettings=section('Powiadomienia');
  drawer.insertBefore(logSettings,privacy);
  const monitor=checkbox(logSettings,'monitor','Wykrywaj nowe wiadomości i zmiany ocen');
  logSettings.append(make('small','Wyłączenie usuwa lokalną historię poczty i ocen bieżącego konta. Plan ma osobne ustawienie.'));
  function readLog() {
    const saved=logKey && prefs.monitor && readLocal(logKey,null);
    log=saved && Array.isArray(saved.events)?saved:{events:[]};
    log.events=log.events.filter(e=>e && ['mail','grades'].includes(e.kind) && e.at>Date.now()-30*dayMs).slice(0,100);
    logMemory=false;
  }
  function loadLog(s) {
    logKey='bettermeritogo.notifications.'+s.scope;
    readLog();
    if (!prefs.monitor) try {forget(logKey);} catch {logMemory=true;}
    renderCenter();
  }
  function saveLog() {
    if (!logKey || !prefs.monitor) return;
    logMemory=false;
    void persist(logKey,log);
  }
  function recordChanges(kind,started) {
    if (!logKey || !prefs.monitor) return;
    if (!logMemory) readLog();
    const previous=log[kind];
    if (previous?.at>started) return;
    const at=Date.now(), added=[];
    if (kind==='mail') {
      if (!sets.has('inbox') || !sets.has('archive')) return;
      const known=new Set(Array.isArray(previous?.ids)?previous.ids:[]);
      const ids=new Set();
      for (const folder of ['inbox','archive']) for (const row of sets.get(folder)) {
        if (previous && !known.has(row.pin) && !ids.has(row.pin))
          added.push({kind,at,pin:row.pin,label:'Nowa wiadomość'});
        ids.add(row.pin);
      }
      log.mail={at,ids:[...ids]};
    } else {
      if (!sets.has('grades')) return;
      const marks={};
      const missing={...previous?.marks};
      const pending={...previous?.missing};
      for (const row of sets.get('grades')) {
        const before=missing[row.pin] ?? pending[row.pin];
        delete missing[row.pin];
        delete pending[row.pin];
        if (row.gradeHash) marks[row.pin]=row.gradeHash;
        if (previous && before!==row.gradeHash)
          added.push({kind,at,pin:row.pin,label:!before?'Nowa ocena':row.gradeHash?'Zmiana ocen':'Usunięto ocenę'});
      }
      // An omitted subject needs two successful reads. An explicit empty grade list does not.
      for (const pin of Object.keys(pending)) {
        added.push({kind,at,pin,label:'Brak przedmiotu w dwóch odczytach'});
      }
      log.grades={at,marks,missing};
    }
    log.events=added.concat(log.events).filter(e=>e.at>at-30*dayMs).slice(0,100);
    saveLog();
    notifyDesktop(kind,added.length);
    renderCenter();
  }
  function events() {
    const planEvents=(snapshot?.history||[]).map(change=>({
      kind:'plan',at:change.at,seen:change.seen || change.at<=snapshot.seen,change
    }));
    return log.events.concat(planEvents).filter(e=>e.at>Date.now()-30*dayMs).sort((a,b)=>b.at-a.at);
  }
  function visibleEvents(list=events()) {
    return list.filter(e=>(source==='all'||e.kind===source) && (!onlyNew || !e.seen));
  }
  function markSeen(rows) {
    let changedPlan=false,changedLog=false;
    for (const entry of rows) {
      if (entry.seen) continue;
      if (entry.kind==='plan') {entry.change.seen=true;changedPlan=true;}
      else {entry.seen=true;changedLog=true;}
    }
    if (changedPlan) persistPlan();
    if (changedLog) saveLog();
    renderPlan();
  }
  function renderCenter() {
    const list=events(), count=list.filter(e=>!e.seen).length;
    bell.textContent='Powiadomienia'+(count?' · '+count:'');
    bell.classList.toggle('mg-new',count>0);
    drawBoard();
    if (!center.open) return;
    for (const button of sourceButtons) {
      const key=button.value;
      const n=list.filter(e=>!e.seen && (key==='all'||key===e.kind)).length;
      button.textContent=sources[key]+(n?' · '+n:'');
      button.setAttribute('aria-pressed',String(key===source));
    }
    only.setAttribute('aria-pressed',String(onlyNew));
    refreshLog.disabled=!session?.ready || session.paused || session.busy || session.planBusy;
    const errors=session?.errors;
    const stamp=at=>at?new Date(at).toLocaleString('pl-PL',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):'oczekiwanie';
    syncNote.textContent=[session?.busy || session?.planBusy?'Odświeżanie…':'',
      prefs.monitor?'Poczta · '+(errors?.has('inbox')||errors?.has('archive')?'błąd odczytu':stamp(log.mail?.at)):'Poczta i oceny wyłączone',
      prefs.monitor?'Oceny · '+(errors?.has('grades')?'błąd odczytu':stamp(log.grades?.at)):'',
      prefs.tracking?'Plan · '+(planProblem||stamp(snapshot?.updated)):'Plan wyłączony',
      logMemory||memoryOnly?'Zapis niedostępny · tylko w tej karcie':''].filter(Boolean).join('   /   ');
    const rows=visibleEvents(list);
    seenAll.disabled=!rows.some(e=>!e.seen);
    const lookup=new Map();
    for (const key of ['archive','inbox','grades']) for (const row of sets.get(key)||[]) lookup.set(row.pin,row);
    const content=document.createDocumentFragment();
    if (!rows.length) content.append(make('p',list.length?'Brak powiadomień dla wybranych filtrów.':
      'Brak zmian. Pierwszy odczyt każdego źródła ustala stan początkowy.'));
    for (const entry of rows) {
      const {kind,change,at,seen}=entry;
      const row=make('section'), details=make('div'), actions=make('div');
      row.classList.toggle('mg-new',!seen);
      const item=lookup.get(entry.pin);
      details.append(make('small',(seen?'':'Nowe · ')+(change?'Zmiana planu':entry.label)+' · '+stamp(at)),
        make('strong',change?.title || item?.title || sources[kind]),
        make('p',change?change.when+' · '+change.text:!item?'Pozycja niedostępna w bieżącym indeksie.':
          kind==='mail'?item.meta:'Aktualne oceny · '+(item.gradeDisplay || 'brak')));
      if (kind==='mail' && item) actions.append(action('Podgląd',()=>preview(item,[])));
      if (kind==='grades') {
        const link=make('a','Oceny ↗');
        link.href=base+'/study/history';
        link.target='_blank';
        link.rel='noopener';
        actions.append(link);
      }
      if (!seen) actions.append(action('Przejrzane',()=>markSeen([entry])));
      row.append(details,actions);
      content.append(row);
    }
    feed.replaceChildren(content);
  }
  // Desktop notices are opt-in. The OS receives only a category and count.
  const desktop=section('Powiadomienia systemowe');
  drawer.insertBefore(desktop,searchPrefs);
  const desktopStatus=make('small');
  desktopStatus.setAttribute('role','status');
  const permitted=()=>window.Notification?.permission==='granted';
  const desktopActive=()=>prefs.desktop && permitted();
  const switchDesktop=action('Włącz powiadomienia',async()=>{
    if (prefs.desktop) prefs.desktop=false;
    else {
      try {
        if (!permitted()) await Notification.requestPermission();
        if (!consented()) return;
        prefs.desktop=permitted();
      } catch {desktopStatus.textContent='Przeglądarka nie udostępniła powiadomień.';return;}
    }
    savePrefs();
    paintDesktop();
  });
  switchDesktop.id='mg-desktop';
  const testDesktop=action('Wyślij test',()=>notifyDesktop('test',1));
  testDesktop.id='mg-test-desktop';
  const desktopButtons=make('div');
  desktopButtons.className='mg-desktop-actions';
  desktopButtons.append(switchDesktop,testDesktop);
  desktop.append(make('small','Wymaga zgody dla meritogo.pl i otwartej karty z aktywną sesją. W tle sprawdzamy pocztę, oceny i plan. Komunikaty zawierają tylko kategorię i liczbę zmian.'),desktopButtons,desktopStatus);
  const desktopSources=['mail','grades','plan'].map(key=>checkbox(desktop,'push_'+key,sources[key]));
  function paintDesktop() {
    const blocked=window.Notification?.permission==='denied';
    switchDesktop.disabled=!prefs.desktop && (!window.Notification || blocked);
    switchDesktop.textContent=prefs.desktop?'Wyłącz powiadomienia':'Włącz powiadomienia';
    testDesktop.disabled=!desktopActive();
    desktopStatus.textContent=!window.Notification?'Brak obsługi powiadomień.':blocked?
      'Zablokowane. Zezwól na powiadomienia w ustawieniach witryny meritogo.pl.':
      desktopActive()?'Włączone · kliknięcie komunikatu otwiera centrum.':
      prefs.desktop?'Brak zgody. Wyłącz i włącz ponownie, aby zapytać o dostęp.':'Wyłączone';
    for (const input of desktopSources) input.checked=prefs[input.id.slice(8)];
  }
  function notifyDesktop(kind,count) {
    const test=kind==='test';
    if (!consented() || !count || !desktopActive() || (!test && !prefs['push_'+kind])) return;
    const owner=session;
    try {
      const note=new Notification('BetterMeritoGO',{
        body:test?'Powiadomienie testowe · połączenie działa.':sources[kind]+' · liczba nowych zdarzeń: '+count,
        tag:'bettermeritogo-'+owner?.scope+'-'+kind
      });
      note.onclick=()=>{
        note.close();
        if (owner!==session || !bar.isConnected) return;
        window.focus();
        source=test?'all':kind;
        onlyNew=false;
        if (!center.open) bell.click();
        else renderCenter();
      };
      note.onerror=()=>{desktopStatus.textContent='Nie udało się wyświetlić powiadomienia. Sprawdź ustawienia przeglądarki i systemu.';};
      if (test) desktopStatus.textContent='Przekazano test przeglądarce. Sprawdź powiadomienia systemowe.';
    } catch {desktopStatus.textContent='Nie udało się utworzyć powiadomienia.';}
  }

  const board=make('section'),cards=make('div'),boardHead=make('div'),dayHeading=make('strong');
  board.id='mg-board';
  board.hidden=true;
  board.setAttribute('aria-label','Mój pulpit');
  cards.id='mg-cards';
  boardHead.className='mg-board-head';
  const customize=section('Mój pulpit');
  drawer.insertBefore(customize,desktop);
  const enabledBoard=checkbox(customize,'board','Pokaż mój pulpit');
  const university=checkbox(customize,'university','Pokaż też kafelki uczelni');
  const editor=make('div');
  editor.id='mg-card-editor';
  customize.append(make('small','Wybierz widoczne kafelki. Strzałki zmieniają kolejność, a szeroki kafelek zajmuje cały wiersz.'),editor);
  const editBoard=action('Dostosuj pulpit',()=>{
    prefButton.click();
    drawer.scrollTop=0;
    enabledBoard.focus();
  });
  const universityButton=action('',()=>{
    prefs.university=!prefs.university;
    savePrefs();
    applyPrefs();
  });
  boardHead.append(dayHeading,universityButton,editBoard);
  board.append(boardHead,cards);
  bar.append(board);
  function editCards() {
    enabledBoard.checked=prefs.board;
    university.checked=prefs.university;
    editor.replaceChildren();
    for (const [i,key] of prefs.order.entries()) {
      const line=make('div');
      const visible=control(line,cardNames[key]),wide=control(line,'Szeroki');
      visible.type=wide.type='checkbox';
      visible.checked=!prefs.hiddenCards.includes(key);
      wide.checked=prefs.wide.includes(key);
      wide.setAttribute('aria-label','Szeroki · '+cardNames[key]);
      const change=(name,add)=>{
        prefs[name]=prefs[name].filter(k=>k!==key);
        if (add) prefs[name].push(key);
        savePrefs();
        drawBoard();
        updateNext();
      };
      visible.onchange=()=>change('hiddenCards',!visible.checked);
      wide.onchange=()=>change('wide',wide.checked);
      for (const delta of [-1,1]) {
        const pos=i+delta;
        const move=action(delta<0?'↑':'↓',()=>{
          [prefs.order[i],prefs.order[pos]]=[prefs.order[pos],key];
          savePrefs();
          editCards();
          drawBoard();
          editor.children[pos].querySelector('button:enabled')?.focus();
        });
        move.disabled=!prefs.order[pos];
        move.setAttribute('aria-label',cardNames[key]+(delta<0?' wyżej':' niżej'));
        line.append(move);
      }
      editor.append(line);
    }
  }
  // The worker retains only the account binding. Imported results live in this tab.
  const moodleOrigin='https://moodle2.e-wsb.pl';
  const refreshMoodle=()=>requestMoodle(session?.moodleEnabled?'sync':'enable');
  const disableMoodle=()=>requestMoodle('disable');
  const moodleButton=action(moodleLabel(),refreshMoodle);
  moodleButton.setAttribute('data-mg-moodle-enable','');
  const moodleClear=action('Wyłącz synchronizację Moodle',disableMoodle);
  function loginLink() {
    const link=make('a','Otwórz Moodle');
    link.href=moodleOrigin+'/my/courses.php';
    link.target='_blank';
    link.rel='noopener noreferrer';
    return link;
  }
  const moodleLogin=loginLink();
  const moodleStatus=make('span');
  moodleStatus.setAttribute('role','status');
  moodleStatus.id='mg-moodle-status';
  moodleLogin.hidden=moodleClear.hidden=true;
  moodleButton.hidden=!site;
  if (site) panel.append(make('small','Po włączeniu kursy i terminy z Moodle będą dostępne dla strony MeritoGO. Widoczna karta odświeża je co 30 minut. Powiązanie kont pozostaje w przeglądarce do wyłączenia synchronizacji.'));
  panel.append(moodleButton,moodleClear,moodleLogin,moodleStatus);
  let moodleJob=null;
  function moodleRows(rows) {
    if (!Array.isArray(rows) || rows.length>10000) throw Error();
    const unique=new Map();
    for (const row of rows) {
      const {kind,id,time}=row;
      const name=plainText(row.name), course=plainText(row.course);
      if (!Number.isSafeInteger(id) || id<1 || typeof name!=='string' || !clean(name) ||
          name.length>500 || !['course','assign','quiz'].includes(kind)) throw Error();
      const lesson=kind==='course';
      if (!lesson && (!Number.isSafeInteger(time) || time<=0 || time>8640000000000000 ||
          typeof course!=='string' || course.length>500)) throw Error();
      const path=moodleOrigin+(lesson?'/course/':'/mod/'+kind+'/')+'view.php?id='+id;
      const label=lesson?'Kurs':kind==='quiz'?'Quiz':'Zadanie';
      const meta=['Moodle',label,lesson?'':course,lesson?'':dateLabel(time)+' · '+clock(time)].filter(Boolean).join(' · ');
      unique.set(path,{...record(path,name,'',meta),external:true,moodle:true,time:lesson?0:time});
    }
    return [...unique.values()].sort((a,b)=>(a.time||Infinity)-(b.time||Infinity)||byName(a,b));
  }
  function stopMoodle() {
    if (moodleJob) {
      clearTimeout(moodleJob.timer);
      moodleJob=null;
    }
    moodleButton.disabled=false;
  }
  function moodleLabel(s) {
    return s?.moodleEnabled?'Odśwież Moodle':'Włącz synchronizację Moodle';
  }
  function paintMoodle() {
    moodleButton.textContent=moodleLabel(session);
    moodleButton.toggleAttribute('data-mg-moodle-enable',!session?.moodleEnabled);
    moodleClear.hidden=!session?.moodleEnabled;
    moodleLogin.hidden=!session?.moodleLogin;
    revision++;
    show();
    drawBoard();
  }
  function requestMoodle(op) {
    const s=session;
    if (!s?.scope || s.paused || !s.ready || (moodleJob && op!=='disable')) return;
    stopMoodle();
    const id=crypto.randomUUID();
    moodleJob={id,s,op,timer:setTimeout(()=>finishMoodle({id,state:'error'}),30000)};
    moodleButton.disabled=true;
    if (op!=='sync' || s.moodleEnabled) moodleStatus.textContent=op==='disable'?'Wyłączanie synchronizacji…':'Sprawdzanie Moodle…';
    drawBoard();
    window.dispatchEvent(new CustomEvent('bmg-moodle',{detail:{op,id,scope:s.scope}}));
  }
  window.addEventListener('bmg-moodle-changed',()=>{
    if (!session || ['enable','disable'].includes(moodleJob?.op)) return;
    stopMoodle();
    session.moodleNext=0;
    session.moodleEnabled=session.moodleLogin=false;
    sets.delete('moodle');
    moodleStatus.textContent='';
    paintMoodle();
    void sync();
  });
  window.addEventListener('bmg-moodle-result',event=>void finishMoodle(event.detail));
  async function finishMoodle(data) {
    const job=moodleJob;
    if (!job || job.id!==data?.id || job.finishing) return;
    job.finishing=true;
    const {s,op}=job;
    const key=await identity().catch(()=>null);
    if (job!==moodleJob) return;
    stopMoodle();
    if (s!==session || s.paused) return;
    if (s.key!==key || !bar.isConnected) {
      sets.delete('moodle');
      moodleStatus.textContent='';
      s.moodleNext=0;
      paintMoodle();
      return;
    }
    let state=data.state;
    if (state==='ok') {
      try { sets.set('moodle',moodleRows(data.rows)); }
      catch { state='error'; }
    }
    if (state!=='ok') sets.delete('moodle');
    s.moodleEnabled=state==='off'?false:data.enabled??s.moodleEnabled;
    s.moodleLogin=state==='login' || state==='changed';
    s.moodleNext=Date.now()+(['ok','off'].includes(state)?ttl:5*60000);
    if (state==='ok') {
      const rows=sets.get('moodle'), count=rows.filter(row=>row.time).length;
      moodleStatus.textContent='Kursy: '+(rows.length-count)+' · Terminy: '+count+' · Synchronizacja '+dateLabel(Date.now())+' o '+clock(Date.now());
    } else if (state==='off') {
      if (op!=='sync' || s.moodleEnabled) moodleStatus.textContent=op==='disable'?'Synchronizacja Moodle wyłączona.':'';
    } else if (state==='login') {
      moodleStatus.textContent='Sprawdź logowanie do Moodle i wróć do tej karty.';
    } else if (state==='changed') {
      moodleStatus.textContent='Zmieniono konto Moodle. Przywróć poprzednie konto lub wyłącz synchronizację i połącz ponownie.';
    } else moodleStatus.textContent='Nie udało się odświeżyć Moodle. Sprawdź logowanie do Moodle, połączenie i dostęp dodatku do witryny.';
    paintMoodle();
  }
  function checkMoodle(s) {
    if (!moodleJob && s.ready && !s.paused && !document.hidden && Date.now()>=(s.moodleNext||0))
      requestMoodle('sync');
  }
  document.addEventListener('visibilitychange',()=>{
    if (!document.hidden && session?.moodleLogin && session.moodleEnabled) session.moodleNext=0;
  });
  function drawBoard() {
    if (board.hidden) return;
    const now=Date.now(), start=midnight(now), end=shift(start,1);
    const data=planData(), valid=data && start>=data.from && start<data.until;
    const lessons=valid?data.items.filter(e=>!inactive(e) && e.end>start):[];
    const today=lessons.filter(e=>e.start<end);
    const next=lessons.find(e=>e.end>now && !e.allDay);
    const inbox=sets.get('inbox'), unread=inbox?.filter(m=>!m.read);
    const pending=events().filter(e=>!e.seen);
    const date=new Date(now).toLocaleDateString('pl-PL',{weekday:'long',day:'numeric',month:'long'});
    dayHeading.textContent='Mój pulpit · '+date;
    universityButton.textContent=prefs.university?'Ukryj kafelki uczelni':'Pokaż kafelki uczelni';
    const fragment=document.createDocumentFragment();
    for (const key of prefs.order) {
      if (prefs.hiddenCards.includes(key)) continue;
      const card=make('article'), head=make('div');
      card.dataset.card=key;
      card.classList.toggle('mg-wide',prefs.wide.includes(key));
      head.append(make('strong',cardNames[key]));
      card.append(head);
      const note=text=>card.append(make('small',text));
      function line(title,subtitle,fn,url) {
        const row=fn?action('',fn):make(url?'a':'div');
        row.className='mg-card-line';
        if (url) {row.href=url;row.target='_blank';row.rel='noopener';}
        row.append(make('strong',title));
        if (subtitle) row.append(make('small',subtitle));
        card.append(row);
      }
      if (key==='day') {
        head.append(action('Plan zajęć',()=>openPlan(monday(next?.start??now))));
        const stats=make('div');
        stats.className='mg-stats';
        for (const [label,value] of [['Zajęcia dziś',valid?today.length:'…'],['Nieprzeczytane',unread?.length??'…'],
          ['Nowe oceny i zmiany',pending.filter(e=>e.kind==='grades').length],['Zmiany planu',pending.filter(e=>e.kind==='plan').length]]) {
          const stat=make('div');
          stat.append(make('strong',String(value)),make('small',label));
          stats.append(stat);
        }
        card.append(stats);
        if (next) line((next.start<=now?'Teraz':'Za '+duration(next.start-now))+' · '+next.name,
          [when(next),details(next)].filter(Boolean).join(' · '),()=>openPlan(monday(next.start)));
        else note(valid?'Brak kolejnych zajęć w pobranym planie.':'Oczekiwanie na plan zajęć…');
        if (planProblem) note(planProblem);
      } else if (key==='agenda') {
        head.append(action('Cały tydzień',()=>openPlan(monday(now))));
        if (!today.length) note(!valid?planProblem||'Pobieranie planu…':'Dziś nie masz zaplanowanych zajęć.');
        for (const lesson of today) line(timeRange(lesson)+' · '+lesson.name,
          [lesson.end<=now?'Zakończono':lesson.start<=now?'W trakcie':'',details(lesson)].filter(Boolean).join(' · '));
      } else if (key==='inbox') {
        head.append(action('Skrzynka',()=>{field.value='';scope.value='inbox';scope.onchange();field.focus();}));
        if (session?.errors?.has('inbox')) note('Błąd odczytu skrzynki.');
        else if (!unread?.length) note(inbox?'Brak nieprzeczytanych wiadomości.':'Pobieranie wiadomości…');
        for (const item of unread?.slice(0,3)||[]) line(item.title,item.sender,()=>preview(item,[]));
        card.append(boardReadAll.box);
      } else if (key==='changes') {
        head.append(action('Centrum',()=>{source='all';onlyNew=false;bell.click();}));
        if (!pending.length) note('Brak nowych powiadomień.');
        for (const item of pending.slice(0,4)) line(item.label||item.change.title,
          sources[item.kind]+' · '+dateLabel(item.at)+' · '+clock(item.at),()=>{source=item.kind;onlyNew=true;bell.click();});
      } else if (key==='moodle') {
        const rows=sets.get('moodle');
        const load=action(moodleLabel(session),refreshMoodle);
        load.toggleAttribute('data-mg-moodle-enable',!session?.moodleEnabled);
        load.disabled=!!moodleJob || !session?.ready || session.paused;
        head.append(load);
        note(moodleStatus.textContent || 'Włącz automatyczne pobieranie kursów i terminów na 30 dni z aktualnego konta Moodle. Wyniki będą dostępne dla skryptów MeritoGO.');
        if (session?.moodleLogin) card.append(loginLink());
        if (rows) {
          const upcoming=rows.filter(item=>item.time>=now);
          if (!upcoming.length) note('Brak nadchodzących terminów w pobranych danych.');
          for (const item of upcoming.slice(0,3)) line(item.title,item.meta,null,item.path);
          const controls=make('div');
          controls.className='mg-moodle-actions';
          controls.append(action('Kursy i terminy',()=>{field.value='';scope.value='moodle';scope.onchange();}));
          card.append(controls);
        }
        if (session?.moodleEnabled) card.append(action('Wyłącz synchronizację',disableMoodle));
      } else if (key==='saved') {
        head.append(action('Wszystkie',()=>{field.value='';scope.value='favorites';scope.onchange();field.focus();}));
        const saved=pins.size?[...pinnedItems()].slice(0,5):[];
        if (!saved.length) note(pins.size?'Brak zapisanych pozycji w aktualnym indeksie.':'Dodaj wyniki gwiazdką lub własne linki w ustawieniach.');
        for (const item of saved) line(item.title,'',item.preview!==undefined?()=>preview(item,[]):null,
          item.preview!==undefined?null:item.external?item.path:base+item.path);
      }
      fragment.append(card);
    }
    if (!fragment.childNodes.length) fragment.append(make('small','Wybierz kafelki w ustawieniach pulpitu.'));
    cards.replaceChildren(fragment);
  }
  function info(text) { badge.textContent = text; badge.hidden = !text; }
  info('');
  function currentSession(s,generation=s?.generation) {
    return !!s && session===s && generation===s.generation && consented();
  }
  async function owns(s,generation) {
    if (!currentSession(s,generation)) return false;
    const key=await identity().catch(()=>null);
    if (!currentSession(s,generation)) return false;
    if (key===s.key) return true;
    resetIndex();
    return false;
  }
  function track(s,tx) {
    s.transactions.add(tx);
    const done=()=>s.transactions.delete(tx);
    tx.addEventListener('complete',done);
    tx.addEventListener('abort',done);
    return tx;
  }
  function begin(s,store,mode) {
    if (!currentSession(s)) throw Error('session changed');
    return track(s,s.db.transaction(store,mode));
  }
  function closeDb(s) {
    // close() alone lets outstanding readwrite transactions commit.
    for (const tx of s.transactions) {
      try { tx.abort(); } catch { /* already committing or finished */ }
    }
    s.db?.close();
    s.db=null;
  }
  function openDb(s) {
    return new Promise((resolve,reject) => {
      const request = indexedDB.open('meritogo-search-v1',2);
      let blocked=false;
      request.onupgradeneeded = () => {
        if (blocked || !currentSession(s)) { request.transaction.abort(); return; }
        track(s,request.transaction);
        const db=request.result;
        if (db.objectStoreNames.contains('sections')) db.deleteObjectStore('sections');
        db.createObjectStore('sections',{keyPath:['scope','path']});
        db.createObjectStore('keys');
      };
      request.onerror = () => reject(request.error);
      request.onblocked = () => { blocked=true; reject(Error('blocked')); };
      request.onsuccess = () => {
        const db=request.result;
        if (blocked || !currentSession(s)) { db.close(); reject(Error('session changed')); return; }
        s.db=db;
        db.onversionchange = event => {
          closeDb(s);
          if (session===s && event.newVersion===null) deactivate('Wyłączono BetterMeritoGO w tej przeglądarce.');
        };
        resolve();
      };
    });
  }
  function transaction(s,mode,action) {
    return new Promise((resolve,reject) => {
      const tx = begin(s,'sections',mode);
      const req = action(tx.objectStore('sections'));
      tx.oncomplete = () => resolve(req?.result);
      tx.onabort = () => reject(tx.error);
    });
  }
  function resetIndex(keepPrivate=false) {
    if (center.open) center.close();
    feed.replaceChildren();
    source='all';
    onlyNew=false;
    logKey='';
    readLog();
    if (plan.open) plan.close();
    choices.clear();
    currentPlan=snapshot=null;
    planKey=planProblem='';
    session?.controller?.abort();
    if (drawer.open) drawer.close();
    bookmarkList.replaceChildren();
    linkName.value=linkUrl.value=pinKey='';
    pins.clear();
    closePreview();
    resetFilters();
    sets.clear();
    stopMoodle();
    moodleStatus.textContent='';
    moodleClear.hidden=moodleLogin.hidden=true;
    moodleButton.textContent=moodleLabel();
    moodleButton.setAttribute('data-mg-moodle-enable','');
    cards.replaceChildren();
    mailbox.hidden = true;
    mailbox.textContent = '';
    scope.value = 'all';
    if (session && !keepPrivate) closeDb(session);
    session = null;
    if (!keepPrivate) privateData.clear();
    stop();
    apiDates.clear();
    loaded.clear();
    index.clear();
    for (const [url,title] of Object.entries(routes)) put(url,title);
    matches = [];
    matchingMail.clear();
    previous = undefined;
    field.value = progress = '';
    notice.textContent = '';
    results.replaceChildren();
    clear.hidden = true;
    info('');
    refreshPlan.disabled=false;
    clearTeacher();
    updateReadAll();
    show();
  }
  function userKey(data) {
    const context=data?.activeContext;
    if (!data?.userId || !context?.id) return null;
    return JSON.stringify([data.userId,context.id,context.sots?.id,document.documentElement.lang]);
  }
  async function identity() {
    if (!consented()) return null;
    const user = globals()?.$user;
    if (!user?.getUserData) return null;
    let timer;
    try {
      const data = await Promise.race([user.getUserData(),new Promise(resolve=>{timer=setTimeout(resolve,1500);})]);
      return consented()?userKey(data):null;
    } finally { clearTimeout(timer); }
  }
  function readableText(text) {
    return clean(text.replace(/\bUiContents\w+\b/g,' ')
      .replace(/(?:^|\s)(?=[\w-]{20,}(?:\s|$))(?=[\w-]*\d)(?=[\w-]*[A-Z])(?=[\w-]*[a-z])[\w-]+(?=\s|$)/g,' '));
  }
  function restore(row) {
    put(row.path,row.title,readableText(row.body));
    for (const [url,label] of row.links) if (apiPath.test(url)) put(url,label);
    apiDates.set(row.path,row.time);
    loaded.set(row.path,row.time);
  }
  async function digest(value) {
    return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(value)))))
      .map(n=>n.toString(16).padStart(2,'0')).join('');
  }
  async function connect(key) {
    if (session) resetIndex();
    const s = session = {key, next:0, paused:false, ready:false, generation:Symbol(), transactions:new Set(), pendingReads:new Map(), selected:new Set()};
    const articles=[];
    try {
      s.scope = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key))))
        .map(n=>n.toString(16).padStart(2,'0')).join('');
      if (!currentSession(s)) return;
      if (!tabOnly) try {
        await openDb(s);
        s.secret=await storageKey(s);
      } catch { closeDb(s); /* No plaintext fallback. */ }
      if (!currentSession(s)) return;
      await Promise.all(['notifications','plan','pins'].map(name=>hydrate(s,'bettermeritogo.'+name+'.'+s.scope)));
      if (!currentSession(s)) return;
      const rows = s.db ? await transaction(s,'readwrite',store=>{
        const cursor = store.openCursor();
        cursor.onsuccess = () => {
          const c = cursor.result;
          if (!c) return;
          if (c.value.time < Date.now()-retention) c.delete();
          c.continue();
        };
        return store.getAll(IDBKeyRange.bound([s.scope,''],[s.scope,'\uffff']));
      }) : [];
      if (!currentSession(s)) return;
      for (const row of rows) if (row.time >= Date.now()-retention && apiPath.test(row.path)) {
        try {
          const article=await unseal(s,s.scope+row.path,row);
          if (!currentSession(s)) return;
          articles.push(article);
        } catch { /* Refetch a damaged cache entry. */ }
      }
    } catch {
      closeDb(s);
    }
    // A portal switch may have happened during migration or cache decryption.
    // Publish the scoped state only after the final ownership check.
    if (!await owns(s,s.generation)) return;
    for (const article of articles) restore(article);
    if (s.scope) {
      loadLog(s);
      planKey='bettermeritogo.plan.'+s.scope;
      snapshot=storedPlan();
      renderPlan();
      pinKey='bettermeritogo.pins.'+s.scope;
      readPins();
      revision++;
      show();
    }
    s.ready = true;
    clear.hidden = false;
    refresh();
  }
  // Convert content widgets to plain text without loading embedded resources.
  function article(path,data) {
    const chunks = [], links = new Map();
    const template = document.createElement('template');
    function visit(value,depth=0) {
      if (depth>18 || value == null) return;
      if (typeof value === 'string') {
        template.innerHTML = value;
        for (const e of template.content.querySelectorAll('script,style,iframe')) e.remove();
        for (const e of template.content.querySelectorAll('br,p,li,div,h2,h3')) e.after(' ');
        chunks.push(template.content.textContent);
      } else if (Array.isArray(value)) {
        for (const child of value) visit(child,depth+1);
      } else if (typeof value === 'object') {
        if (typeof value.url === 'string' && typeof value.title === 'string') {
          try {
            const url = new URL(value.url,base);
            const target = url.pathname + url.search;
            if (url.origin === base && apiPath.test(target)) links.set(target,clean(value.title));
          } catch { /* malformed link */ }
        }
        for (const [name,child] of Object.entries(value)) {
          if (!/^(id|url|src|href|type|path|icon|widget_id|class|style|uuid|color|image|file|token)$/i.test(name)) visit(child,depth+1);
        }
      }
    }
    visit(data);
    const body = readableText(chunks.join(' ')).slice(0,100000);
    if (!body) throw Error('empty');
    return {path,title:clean(data.title || index.get(path)?.title || path),body,links:[...links],time:Date.now()};
  }
  async function fetchSection(s,path) {
    const match = apiPath.exec(path);
    const client = globals()?.$api?.contents;
    if (!match || !client || !currentSession(s) || s.paused) return false;
    const generation=s.generation;
    let timer;
    try {
      const request = path === '/faq' ? client.getFaqList() :
        path === '/knowledge-base' ? client.getKnowledgeBaseList() :
        match[1] ? client.getKnowledgeBaseItemCategories(match[1]) :
        client.getContent(match[2] || match[3]);
      const data = await Promise.race([request,new Promise((_,reject)=>{
        timer = setTimeout(()=>reject(Error('timeout')),10000);
      })]);
      if (!await owns(s,generation)) return false;
      const row = article(path,data);
      restore(row);
      if (s.db) {
        try {
          const sealed=await seal(s,s.scope+path,row);
          if (!await owns(s,generation)) return false;
          await transaction(s,'readwrite',store=>store.put({...sealed,scope:s.scope,path,time:row.time}));
        }
        catch { if (currentSession(s,generation)) closeDb(s); }
      }
      return currentSession(s,generation);
    } catch { return false; }
    finally { clearTimeout(timer); }
  }
  async function update(s) {
    const generation=s.generation;
    const seen = new Set();
    let errors = 0;
    async function worker() {
      while (currentSession(s,generation) && !s.paused && !manual && errors < 3 && !document.hidden) {
        const path = ['/knowledge-base','/faq',...index.keys()].find(url=>
          apiPath.test(url) && !seen.has(url) && Date.now()-(apiDates.get(url)||0)>=ttl);
        if (!path) break;
        seen.add(path);
        if (!await fetchSection(s,path)) errors++;
        if (!currentSession(s,generation) || s.paused) return;
        info('Aktualizacja indeksu · '+apiDates.size+' stron');
        show();
      }
    }
    await Promise.all([worker(),worker()]);
    if (!currentSession(s,generation) || s.paused) return;
    s.next = Date.now() + (errors ? 300000 : 60000);
    drawBoard();
    info((s.db?'Indeks lokalny':'Indeks w pamięci')+' · '+apiDates.size+' stron'+
      (errors?' · nie udało się odczytać: '+errors:''));
  }
  async function sync() {
    if (revoked || !site) return;
    if (!consented()) { deactivate('Wyłączono BetterMeritoGO w tej przeglądarce.'); return; }
    if (checking || (document.hidden && !desktopActive()) || !bar.isConnected) return;
    try {
      checking = true;
      let key;
      try { key=await identity(); }
      finally { checking=false; }
      if (!consented() || !bar.isConnected) return;
      if (!key) {
        if (session) resetIndex();
        info('Brak kontekstu API · dostępny odczyt ręczny');
        return;
      }
      if (session?.key !== key) await connect(key);
      const s = session;
      if (!currentSession(s) || s.key!==key || !s.ready || s.paused) return;
      checkMoodle(s);
      void checkPlan();
      void privateSync(s,false,document.hidden);
      if (!document.hidden && !s.autoJob && !manual && Date.now()>=s.next) {
        s.autoJob=update(s).finally(()=>{s.autoJob=null;});
        void s.autoJob.catch(()=>{if (currentSession(s)) info('Błąd aktualizacji indeksu');});
      }
    } catch { info('Indeks niedostępny · dostępny odczyt ręczny'); }
  }
  clear.onclick = async () => {
    const s = session;
    if (!currentSession(s) || !s.ready) return;
    s.paused = true;
    s.controller?.abort();
    s.generation = Symbol();
    s.bulkStatus='';
    s.pendingReads.clear();
    clearMailSelection(s);
    s.selectionStatus='';
    s.dates?.clear();
    stop();
    try {
      if (s.db) await transaction(s,'readwrite',store=>store.delete(IDBKeyRange.bound([s.scope,''],[s.scope,'\uffff'])));
      if (!currentSession(s)) return;
      resetIndex(true);
      session = s;
      if (s.scope) {loadLog(s);planKey='bettermeritogo.plan.'+s.scope; snapshot=storedPlan(); s.planNext=0; pinKey='bettermeritogo.pins.'+s.scope;readPins();revision++;}
      refresh();
      info('Indeks wyczyszczony · odświeżanie wstrzymane do ponownego skanowania lub przeładowania');
    } catch { info('Nie udało się usunąć indeksu'); }
  };
  function deactivate(message) {
    if (!revoked) {
      revoked=true;
      resetIndex();
    }
    bar.remove();
    document.querySelectorAll('.vue-grid-layout.mg-university-hidden,.vue-grid-layout.mg-grid')
      .forEach(grid=>grid.classList.remove('mg-university-hidden','mg-grid'));
    const status=make('p',message+' Odśwież stronę, aby ponownie włączyć dodatek.');
    status.id='mg-consent';
    status.setAttribute('role','status');
    document.body.append(status);
    setTimeout(()=>status.remove(),10000);
  }
  clearAll.onclick = async () => {
    if (!consented()) return;
    if (!confirmClearAll) {
      confirmClearAll = true;
      clearAll.textContent = 'Potwierdź usunięcie wszystkich danych';
      clearAll.classList.add('mg-danger');
      feedback.textContent = 'Kliknij ponownie, aby usunąć wszystkie zapisane dane dodatku z tej przeglądarki.';
      return;
    }
    resetClearAll();
    revoked=true;
    resetIndex();
    const progress=make('p','Usuwanie danych dodatku…');
    progress.setAttribute('role','status');
    bar.replaceChildren(progress);
    // Signal other tabs before waiting for the bridge or any database work.
    let failed=false;
    try { localStorage.removeItem(consentKey); } catch { failed=true; }
    const wiped=new Promise(resolve=>{
      const wipeId=crypto.randomUUID();
      const finish=ok=>{
        clearTimeout(timer);
        window.removeEventListener('bmg-moodle-result',receive);
        resolve(ok);
      };
      const receive=e=>{if (e.detail?.id===wipeId) finish(e.detail.state==='off');};
      const timer=setTimeout(()=>finish(false),2500);
      window.addEventListener('bmg-moodle-result',receive);
      window.dispatchEvent(new CustomEvent('bmg-moodle',{detail:{op:'wipe',id:wipeId}}));
    }).catch(()=>false);
    const ours=k=>k===keyName || k.startsWith('bettermeritogo.');
    async function erase() {
      try {
        for (const k of Object.keys(localStorage)) if (ours(k)) {
          try { localStorage.removeItem(k); } catch { failed=true; }
        }
      } catch { failed=true; }
      // Deletion waits for connections and erases both stores. "blocked"
      // is a progress event, not the result of the request.
      try {
        await new Promise((resolve,reject)=>{
          const req=indexedDB.deleteDatabase('meritogo-search-v1');
          req.onblocked=()=>{progress.textContent='Usuwanie danych w toku. Zamknij pozostałe karty MeritoGO.';};
          req.onsuccess=()=>resolve();
          req.onerror=()=>reject(req.error);
        });
      } catch { failed=true; }
      if (!await wiped) failed=true;
      try { if (Object.keys(localStorage).some(ours)) failed=true; }
      catch { failed=true; }
    }
    try { await storageLock(erase); }
    catch { failed=true; await erase(); }
    deactivate(failed ?
      'Część danych mogła pozostać w pamięci przeglądarki. Wyczyść dane witryny meritogo.pl i sprawdź powiązanie Moodle.' :
      'Usunięto wszystkie lokalne dane dodatku.');
  };
  // Only informational pages persist. Never open individual messages or actions.
  const readable = path => (Object.hasOwn(routes,path) && !path.startsWith('/finances/')) ||
    /^\/(knowledge-base\?category=[\w-]+|page\?id=[\da-f-]{36}|page\/[\w-]+)$/i.test(path);
  const pending = new Set();
  function stop() {
    running = false;
    for (const cancel of pending) cancel();
  }
  function load(path) {
    const frame = make('iframe');
    frame.className = 'mg-reader';
    frame.tabIndex = -1;
    frame.inert = true;
    frame.setAttribute('aria-hidden','true');
    return new Promise(resolve => {
      let last, stableSince;
      const finish = ok => {
        clearInterval(timer);
        clearTimeout(deadline);
        pending.delete(cancel);
        frame.remove();
        resolve(ok);
      };
      const cancel = () => finish(false);
      pending.add(cancel);
      const deadline = setTimeout(cancel,12000);
      const timer = setInterval(() => {
        try {
          const doc = frame.contentDocument;
          if (!doc) return;
          if (doc.querySelector('input[type=password]') || /^\/(login|logout)(\/|$)/.test(doc.location.pathname)) {
            finish(false);
            return;
          }
          if (doc.location.pathname + doc.location.search !== path) return;
          const main = doc.querySelector('main');
          if (!main?.querySelector('h1') || main.querySelector('[aria-busy=true],.v-skeleton-loader__bone,.v-progress-linear--active:has(.v-progress-linear__indeterminate)')) {
            last = undefined;
            return;
          }
          // textContent avoids forcing layout during the stability check.
          const value = main.textContent;
          if (value !== last) { last = value; stableSince = Date.now(); return; }
          if (Date.now() - stableSince < 400) return;
          capture(doc,path);
          loaded.set(path,Date.now());
          finish(true);
        } catch { finish(false); }
      },100);
      frame.src = base + path;
      document.body.append(frame);
    });
  }
  scan.onclick = async event => {
    if (!consented()) return;
    if (manual) { stop(); return; }
    running = manual = true;
    if (session?.ready) {
      session.paused = false;
      void checkPlan(event.shiftKey);
      void privateSync(session,event.shiftKey);
    }
    scan.textContent = 'Zatrzymaj';
    if (session?.autoJob) await session.autoJob;
    if (event.shiftKey) loaded.clear();
    const seen = new Set([location.pathname+location.search]);
    const fresh = new Set([...loaded].filter(([url,time])=>Date.now()-time < (apiDates.has(url)?ttl:600000)).map(([url])=>url));
    let ok = 0, failed = 0;
    async function worker() {
      while (running && (ok || failed < 3)) {
        const queue = [...index.keys()].filter(path => !seen.has(path) && !fresh.has(path) && readable(path) && !path.startsWith('/messages/'));
        if (!queue.length) return;
        const terms = fold(field.value).match(/\S+/g) || [];
        const path = (terms.length && queue.find(url=>terms.every(term=>index.get(url).key.includes(term)))) ||
          queue.find(url=>url==='/knowledge-base' || url==='/faq') || queue[0];
        seen.add(path);
        progress = 'Odczytano: '+ok+' · w kolejce: '+(queue.length-1)+' · z pamięci: '+fresh.size;
        show();
        const direct = session?.ready && apiPath.test(path) && await fetchSection(session,path);
        if (!running) break;
        if (direct || await load(path)) ok++;
        else if (running) failed++;
      }
    }
    await Promise.all([worker(),worker()]);
    progress = (running ? 'Odczytano stron: ' : 'Zatrzymano · odczytano stron: ') + ok + ' · z pamięci: '+fresh.size + (failed ? ' · nie udało się: '+failed : '');
    running = false;
    manual = false;
    scan.textContent = 'Przeszukaj podstrony';
    show();
  };
  scan.title = 'Shift + kliknięcie odświeża również strony z pamięci';
  field.oninput = () => {collapsed=false;show();};
  field.onkeydown = e => {
    if (e.key === 'Escape') { e.preventDefault(); resetFilters(); field.value = ''; scope.value = 'all'; revision++; show(); }
    if (!e.isComposing && e.key === 'Enter' && results.firstChild) { e.preventDefault();
      if (collapsed) {collapsed=false;paintResults();return;}
      const first = results.firstElementChild;
      first.querySelector('a,.mg-message')?.click(); }
  };
  toggle.onclick = () => { prefs.original=!original; savePrefs(); applyPrefs(); };
  let path;
  function refresh() {
    if (revoked) return;
    const main = document.querySelector('main');
    const grid = main?.querySelector('.grid__container .vue-grid-layout');
    const anchor = grid || main?.querySelector('h1');
    const current = location.pathname + location.search;
    if (document.querySelector('input[type=password]') || /^\/(login|logout)(\/|$)/.test(location.pathname)) {
      resetIndex();
      bar.remove();
      return;
    }
    if (!anchor || (site && !document.querySelector('a[href*="/messages/inbox"],a[href*="/knowledge-base"]'))) {
      bar.remove();
      return;
    }
    const moved = current !== path || !bar.isConnected;
    if (moved) {
      if (center.open) center.close();
      if (plan.open) plan.close();
      recording=false; paintKey(); closePreview(); resetFilters();
      if (drawer.open) drawer.close();
      path=current;
      collapsed=prefs.foldResults;
      field.value='';
      scope.value=site ? (prefs.start==='last'?prefs.last:prefs.start) : 'all';
      sort.value=prefs.sorts[scope.value] || 'rank';
      revision++;
    }
    if (grid ? grid.previousElementSibling !== bar : anchor.nextElementSibling !== bar) {
      if (grid) grid.before(bar);
      else anchor.after(bar);
    }
    const tiles = [...(grid?.children || [])].filter(el=>el.querySelector('.dashboard-widget__container'));
    const editing = tiles.some(el=>!el.classList.contains('dashboard__tile--closed'));
    const active = !original && !editing && tiles.length>0;
    board.hidden=!site || !prefs.board || original || editing || (!grid && location.pathname!=='/');
    grid?.classList.toggle('mg-university-hidden',!board.hidden && !prefs.university);
    if (moved || !board.contains(document.activeElement)) drawBoard();
    updateNext();
    grid?.classList.toggle('mg-grid',active);
    toggle.hidden = !tiles.length || editing;
    toggle.textContent = active ? 'Oryginalny układ' : 'Czytelny układ';
    scan.hidden = !site;
    for (const tile of tiles) {
      const title = tile.querySelector('h2')?.textContent.trim();
      tile.dataset.mgOrder = String(['Plan zajęć','Wiadomości','Ważne terminy'].indexOf(title)+1);
    }
    capture(document,site ? current : '/');
    if (moved) void sync();
    show();
  }
  let timer;
  if (document.body) new MutationObserver(changes => {
    if (timer || !changes.some(c=>!bar.contains(c.target) &&
      !(c.target === document.body && [...c.addedNodes,...c.removedNodes].every(n=>n.classList?.contains('mg-reader'))) &&
      (c.type !== 'attributes' || c.target.matches('.vue-grid-item')))) return;
    timer = setTimeout(()=>{timer = null; refresh();},300);
  }).observe(document.body,{subtree:true,childList:true,characterData:true,attributeFilter:['class']});
  if (site) {
    setInterval(sync,30000);
    setInterval(()=>{updateNext();if (!document.hidden && !board.contains(document.activeElement)) drawBoard();},30000);
    document.addEventListener('visibilitychange',sync);
    window.addEventListener('pageshow',sync);
    window.addEventListener('pagehide',e=>{
      stop();
      if (!e.persisted) { revoked=true; resetIndex(); }
    });
  }
  applyPrefs();
})();
