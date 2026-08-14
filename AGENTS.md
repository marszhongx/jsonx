# Repository Guidelines

## Project Structure & Module Organization

This repository is a small client-side JSON editor built with Vite and native ES modules.

- `src/main.js` wires the editor UI, status messages, formatting, minification, and clipboard actions.
- `src/parser.js` contains the reusable JSON parsing, repair, formatting, and minification functions.
- `src/style.css` defines the application theme and layout.
- `test/parser.test.js` covers parser behavior with Node's built-in test runner.
- `index.html` is the Vite entry page; `vite.config.js` controls the production build; `vercel.json` contains deployment configuration.
- `dist/` is generated output and should not be edited by hand.

Keep reusable data-processing logic out of DOM code so it remains straightforward to test.

## Build, Test, and Development Commands

Install dependencies with `npm install` (or `npm ci` for a clean, lockfile-based install).

- `npm run dev` starts the Vite development server with hot reload.
- `npm test` runs all `test/**/*.test.js` files through `node --test`.
- `npm run build` creates a production bundle in `dist/`.
- `npm run preview` serves the production bundle locally for final verification.

Before submitting changes, run at least `npm test && npm run build`.

## Coding Style & Naming Conventions

Use modern JavaScript with ES module `import`/`export` syntax. Follow the existing style: two-space indentation, semicolons, single quotes in JavaScript, and trailing commas in multiline literals. Use `camelCase` for variables and functions, and choose verb-led function names such as `parseJson` or `setStatus`. Add concise JSDoc to exported utilities when inputs or return shapes are not obvious.

No formatter or linter is currently configured. Match surrounding code and keep UI text consistent with the existing Chinese interface.

## Testing Guidelines

Tests use `node:test` and `node:assert/strict`. Place tests under `test/` and name files `*.test.js`. Write behavior-focused test names and cover valid input, repairable malformed JSON, unrecoverable input, and formatting output. There is no enforced coverage threshold; new parser behavior should include regression tests for both results and flags such as `ok` and `repaired`.

## Commit & Pull Request Guidelines

The current history uses Conventional Commit-style subjects, for example `feat: JSON 编辑器...`. Continue with short prefixes such as `feat:`, `fix:`, `test:`, or `docs:` followed by an imperative summary.

Pull requests should explain the user-visible change, list verification commands, and link related issues. Include screenshots or a short recording for visual UI changes. Keep each PR focused and call out any dependency or deployment configuration changes.
