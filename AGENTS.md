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
  firefox_profile.spec.js  # Core tests (ESM, self-contained lifecycle)
  profile_finder.spec.js   # Finder tests
  cli.spec.js              # CLI tests
  test_helpers.js          # Shared test fixture data (ESM exports)
doc/                       # API documentation source (apidox)
examples/                  # Usage examples
.github/workflows/         # GitHub Actions CI
```

## Build, test and lint commands

| Command | Purpose |
|---------|---------|
| `npm test` | Run full test suite (Vitest) |

The test suite is configured via `vitest.config.mjs`. **Do not add a `setupFiles` entry or mutate globals from setup files** — each spec file manages its own `beforeEach`/`afterEach` lifecycle directly.

## Coding conventions

- **Strict mode**: Not required — this repo uses ESM (`import`/`export`) for all source and test files.
- **Quotes**: Single quotes for strings and object keys.
- **Indentation**: 2 spaces, no tabs.
- **Semicolons**: Always present (standard JS style).
- **Naming**: `camelCase` for variables/functions, `PascalCase` for classes/constructors.
- **Comparison**: `===` / `!==` only.
- **Loop style**: `for-in` loops require `hasOwnProperty` checks.
- **Blocks**: Curly braces required for every block/scope.
- **Modules**: ESM `import`/`export`. Use `.mjs` or `.js` with top-level `import` — no CommonJS `require()` / `module.exports`.

Before committing, run `npx jshint .` to catch style issues early (lints `lib/` and `test/`; the library itself still uses CJS-style `require` internally for compatibility).

## API patterns (historical note)

This library predates modern async/await — **most public APIs are callback-based** with the standard `(err, result)` signature. Examples:

```js
profile.encoded((err, zipBase64) => { … });
profile.addExtension(path, (err, addonDetails) => { … });
```

When adding new features, prefer the callback style to match existing code. If you use promises internally, wrap them with callbacks at the public boundary. The `.d.ts` file is the authoritative API surface — always keep it in sync with your JS changes.

## Test conventions

- Tests use **Vitest** (the runner and assertion library are built-in).
- All spec files (`*.spec.js`) are ESM modules — use `import { describe, it, expect } from 'vitest'`.
- Each spec file is self-contained: it imports what it needs and manages its own `beforeEach`/`afterEach` lifecycle. **Never mutate globals or share mutable state between tests.**
- Shared test fixtures live in `test/test_helpers.js` (exported as named bindings).
- Tests expect a clean `test/dest-dir` before each spec — each spec file handles this cleanup inline.

## CI

- GitHub Actions: runs `npm test` on Node 18, 20, 22 against every push and PR.

## Dependency notes

| Category | Packages |
|----------|----------|
| Runtime | `fs-extra`, `adm-zip`, `minimist`, `archiver`, `xml2js` |
| Dev / Test | `vitest` |
| Tooling | `apidox` (docs) |

Keep the runtime dependency surface minimal. This repo has seen a deliberate dep-stripping effort (see changelog v4.2.0).

## What to be careful about

1. **Callback contracts matter.** Many consumers use this via Selenium; breaking the `(err, …)` callback signature will cause widespread breakage.
2. **The `.d.ts` file is a first-class artifact.** Any change to public methods or their signatures must be mirrored in `lib/firefox_profile.d.ts`.
3. **CLI (lib/cli.js) has no dependencies on the profile class internals** — it just constructs a profile and encodes it, then writes to stdout as a base64 ZIP. Keep this separation.
4. **Profile finder is OS-aware** (`profile_finder.js`). When changing platform detection, test on macOS, Linux, and Windows paths.
