# CLAUDE.md

@AGENTS.md

`AGENTS.md` (imported above) holds the project rules, including TypeScript and lint. For Claude Code:

- Follow its TypeScript and lint rules in every change, also in files that are not strict yet.
- Before saying a task is done, run `npm run lint`, `npm run check-types` and `npm run build`, and
  report the real result.
- Do not edit `eslint.config.mjs` or a `tsconfig*.json` to make a check pass. Ask first.
