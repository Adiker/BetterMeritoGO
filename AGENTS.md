# Working on BetterMeritoGO

## Scope and Git

- Check `git status` first. Preserve unrelated work and keep each change focused.
- Use a short-lived branch from `main` for proposed changes unless the user specifies another workflow. Commit, push or publish when requested.
- Keep technical documentation and commit messages in English. Use Polish for portal controls. Keep the two README files aligned.

## Project conventions

- Read [ARCHITECTURE.md](ARCHITECTURE.md) before changing synchronization or storage. The runtime uses plain JavaScript and CSS. Keep npm test dependencies out of the extension.
- Edit `extension/dashboard.js` and `extension/layout.css` directly. Regenerate `meritogo.user.js` with `npm run build`. Keep the manifest and userscript header in `build.sh` aligned when changing versions or URL matches.
- Scope styles to extension controls or the intended portal elements. Check both the original grid and the customized dashboard, including narrow screens.
- Treat portal markup and API fields as variable. Render message previews as text. Keep portal reads free of actions that mark mail read or modify student records.
- Preserve account, context and language separation. Recheck session ownership after asynchronous work. Keep private result bodies out of persistent storage. Document changes to retained data in [PRIVACY.md](PRIVACY.md).
- Use synthetic fixtures. Keep real portal data, credentials and personal calendar exports out of commits, test logs and reports.

## Checks

Use Node.js 26. Run `npm ci` on a fresh checkout, then `npm test` and `npm run build` for runtime changes. Inspect the generated diff. For documentation-only edits, check links and examples. Report what you tested and flag any browser behavior you could not verify.
