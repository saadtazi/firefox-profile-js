# firefox-profile-js — Agent Guide

This repository is the [firefox-profile](https://www.npmjs.com/package/firefox-profile) NPM package: a Node.js library for building Firefox profile configurations used by Selenium and related tools.

## Codebase anatomy

```
lib/
  firefox_profile.js    # Main FirefoxProfile class + Finder export
  firefox_profile.d.ts  # TypeScript type definitions (authoritative API surface)
  cli.js                # CLI entry point (minimist-based)
  profile_finder.js     # ProfileFinder for locating OS-specific Firefox profiles
test/
  firefox_profile.js    # Core tests
  profile_finder.js     # Finder tests
  cli.js                # CLI tests
  require.js            # Global test setup (chai + sinon expectations)
  before.js             # beforeEach cleanup / tmp-dir fixture
  test_profiles.js      # Shared test fixture data
doc/                    # API documentation source (apidox)
examples/               # Usage examples
.github/workflows/      # GitHub Actions CI
```

## Build, test and lint commands

| Command | Purpose |
|---------|---------|
| `npm test` | Run full test suite (Mocha + mochacov) |
| `grunt travis` | Alias for `npm test` — what CI runs |
| `grunt mochacov:coverage` | Generate HTML coverage report (`coverage/coverage.html`) |
| `grunt docs` | Regenerate API docs in `doc/` |

The test harness is configured via `test/require.js` (global chai/sinon setup) and `test/before.js` (shared `beforeEach` fixture). **Always leave these files' structure intact when refactoring tests.**

## Coding conventions

- **Strict mode**: Every file starts with `'use strict';`.
- **Quotes**: Single quotes for strings and object keys.
- **Indentation**: 2 spaces, no tabs.
- **Semicolons**: Always present (standard JS style).
- **Naming**: `camelCase` for variables/functions, `PascalCase` for classes/constructors.
- **Comparison**: `===` / `!==` only (eqeqeq enforced).
- **Loop style**: `for-in` loops require `hasOwnProperty` checks (jshint `forin: false`).
- **Blocks**: Curly braces required for every block/scope (`curly: true`).
- **Modules**: CommonJS `require()` / `module.exports` only. No ESM.

These are enforced by `.jshintrc` and `.prettierrc`. Before committing, prefer running `npx jshint .` to catch style issues early.

## API patterns (historical note)

This library predates modern async/await — **most public APIs are callback-based** with the standard `(err, result)` signature. Examples:

```js
profile.encoded((err, zipBase64) => { … });
profile.addExtension(path, (err, addonDetails) => { … });
```

When adding new features, prefer the callback style to match existing code. If you use promises internally, wrap them with callbacks at the public boundary. The `.d.ts` file is the authoritative API surface — always keep it in sync with your JS changes.

## Test conventions

- Tests use **Mocha** + **Chai** (expect style) + **Sinon** (spies/stubs/mocks).
- Chai plugins are loaded globally: `sinon-chai`, `chai-fs`, `chai-as-promised`.
- Test fixtures live in `test/test_profiles.js` and the `test/dest-dir` / `test/empty-profile` directories.
- Tests expect a clean `test/dest-dir` before each spec (see `test/before.js`).

## CI

- GitHub Actions: runs `npm test` on Node 18, 20, 22 against every push and PR.
- Travis CI is still present (`build/test`) for legacy coverage but GHA is the primary pipeline.

## Dependency notes

| Category | Packages |
|----------|----------|
| Runtime | `fs-extra`, `adm-zip`, `minimist`, `archiver`, `xml2js` |
| Dev / Test | `grunt`, `mocha`, `chai`, `sinon`, `wd` |
| Tooling | `mochacov`, `apidox` (docs) |

Keep the runtime dependency surface minimal. This repo has seen a deliberate dep-stripping effort (see changelog v4.2.0).

## What to be careful about

1. **Callback contracts matter.** Many consumers use this via Selenium; breaking the `(err, …)` callback signature will cause widespread breakage.
2. **The `.d.ts` file is a first-class artifact.** Any change to public methods or their signatures must be mirrored in `lib/firefox_profile.d.ts`.
3. **CLI (lib/cli.js) has no dependencies on the profile class internals** — it just constructs a profile and encodes it, then writes to stdout as a base64 ZIP. Keep this separation.
4. **Profile finder is OS-aware** (`profile_finder.js`). When changing platform detection, test on macOS, Linux, and Windows paths.
