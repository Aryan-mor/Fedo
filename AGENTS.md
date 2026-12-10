# AGENTS.md

Rules for people and AI agents working on Fedo. Electron + Vite, plain JavaScript, npm.

## Before you finish

`npm run lint`, `npm run check-types` and `npm run build` must pass. Do not turn off a rule to make
them pass. The repo has no tests, so also try what you changed in the app (`npm start`).

## Structure

- One file, one job. `app.js` is already too big: new features go in their own module, and when you
  change a self-contained part of `app.js`, consider moving it out first (in a separate commit).
- Pure logic (text, matching, colours) lives apart from the DOM and from app state.
- Constants and lists with meaning get a name and one home (`default-settings.js`, `theme-catalog.js`).
- Search before you write a helper. The second use of the same code becomes one named function.
- The page talks to Electron only through `window.api`: a new method goes in `preload.js`, its handler
  in `electron/`, and a stand-in in `shim.js`.

## Code

- Small functions with one job, early returns, clear names. File names in `kebab-case`.
- Never disable a lint rule without a reason: `// eslint-disable-next-line <rule> -- <why>`.
- Comments explain why, not what. Exports shared between files get JSDoc.
- A refactor does not change behaviour. If you spot a bug on the way, report it and fix it separately.

## Types

JavaScript checked by TypeScript through JSDoc.

- `tsconfig.json` (strict): new pure modules go here.
- `tsconfig.loose.json`: files that pass without strict mode.
- Everything else is not checked yet. When a file becomes clean, add it to a list; never remove one.

## Git

Conventional Commits (`feat:`, `fix:`, `refactor:`, `chore:`, `docs:`). Commit `package-lock.json` with
dependency changes. A new `version` in `package.json` pushed to `main` publishes a release.
