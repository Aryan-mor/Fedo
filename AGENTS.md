# AGENTS.md

Rules for people and AI agents working on Fedo. Electron + Vite, npm. The renderer is TypeScript; `electron/` is JavaScript.

## Before you finish

`npm run lint`, `npm run check-types` and `npm run build` must pass. Do not turn off a rule to make
them pass. The repo has no tests, so also try what you changed in the app (`npm start`).

## Structure

- One file, one job. `app.ts` is already too big: new features go in their own module, and when you
  change a self-contained part of `app.ts`, consider moving it out first (in a separate commit).
- Pure logic (text, matching, colours) lives apart from the DOM and from app state.
- Constants and lists with meaning get a name and one home (`default-settings.ts`, `theme-catalog.ts`).
- Search before you write a helper. The second use of the same code becomes one named function.
- The page talks to Electron only through `window.api`: a new method goes in `preload.js`, its handler
  in `electron/`, its type in `globals.d.ts`, and a stand-in in `shim.ts` if the browser run needs it.

## Code

- Small functions with one job, early returns, clear names. File names in `kebab-case`.
- Never disable a lint rule without a reason: `// eslint-disable-next-line <rule> -- <why>`.
- Comments explain why, not what. Exports shared between files get JSDoc.
- A refactor does not change behaviour. If you spot a bug on the way, report it and fix it separately.

## Types

New renderer code is TypeScript. Import specifiers end in `.js` (`./ui.js` is `ui.ts`).

- `tsconfig.json` checks every renderer module, without strict mode yet.
- `tsconfig.strict.json` lists the strict files, which also get the type-aware lint rules. New pure
  modules go there. When a file becomes clean, add it; never remove one.
- `tsconfig.electron.json` checks the main-process helpers as JavaScript. `electron/main.js` is not
  checked yet.
- No `any`, `@ts-ignore` or `!`. Narrow with a check or a small guard (see `dom.ts`) instead of `as`.
- Ids are branded types in `ids.ts`: create them with its `new…Id()` functions or `XId.parse()`, and
  never pass one kind where another is expected. A new kind of id gets its own brand there.
- Shapes used by more than one module live in `types.ts`, `fedora-types.ts` or `imgedit-types.ts`.
- Do not give a local variable the name of an imported function (`t`, `tr`): it once broke the
  assistant's Accept button.

## Git

Conventional Commits (`feat:`, `fix:`, `refactor:`, `chore:`, `docs:`). Commit `package-lock.json` with
dependency changes. A new `version` in `package.json` pushed to `main` publishes a release.
