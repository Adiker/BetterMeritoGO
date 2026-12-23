# Contributing to BetterMeritoGO

[Issues](https://github.com/Adiker/BetterMeritoGO/issues) and pull requests are welcome. For bugs, include the browser and extension versions, steps to reproduce, expected behavior and actual behavior. Use fictional messages, grades and schedules. Remove account details, personal links and session data from screenshots and logs.

## Local development

Use Node.js 26, npm and a POSIX shell. From the repository root run

```sh
npm ci
npm test
npm run build
npm run package
npm run validate:package
```

Open `preview.html` for a layout check with sample data. For browser testing, [load the unpacked extension](README.md#installation) and reload both the extension and portal tab after edits. The automated tests run without a university account.

## Pull requests

1. Create a focused branch from `main`. Edit the sources under `extension/`.
2. Add a regression test for behavior changes. Run the commands above and commit any regenerated `meritogo.user.js` alongside the sources.
3. Update both READMEs for user-facing changes and [Privacy](PRIVACY.md) for changes to data handling.
4. Open a pull request against `main`. Explain the user-visible result, how you verified it and any remaining limitations.

The project uses [GPL-3.0-only](LICENSE). Please contribute only material you can share under that license.
