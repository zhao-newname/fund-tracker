# Repository Guidelines

This repository is a Vite + React + TypeScript fund tracker that uses Tailwind CSS and Recharts. Use this guide to keep contributions consistent with the existing structure and tooling.

## Project Structure & Module Organization

- `src/` application code.
- `src/components/` UI building blocks (PascalCase components like `FundDetail.tsx`).
- `src/services/` data access and domain logic (e.g., API and localStorage helpers).
- `src/hooks/`, `src/types/`, `src/utils/` for hooks, types, and shared helpers.
- `src/assets/` and `public/` for static assets.
- Root config: `vite.config.ts`, `tailwind.config.js`, `postcss.config.js`, `eslint.config.js`, `tsconfig*.json`.
- Domain notes: `TRADING_TIME.md`, `VALUATION.md`, `CORRECTION.md` describe trading-time behavior and valuation logic.

## Build, Test, and Development Commands

- `npm install`: install dependencies.
- `npm run dev`: start the Vite dev server (default `http://localhost:5173`).
- `npm run build`: type-check (`tsc -b`) and build production assets.
- `npm run preview`: serve the production build locally.
- `npm run lint`: run ESLint on the codebase.

## Coding Style & Naming Conventions

- TypeScript + React functional components with hooks.
- Follow existing formatting: 2-space indentation, semicolons, and single quotes.
- Prefer Tailwind utility classes in JSX instead of bespoke CSS.
- File naming: components `PascalCase.tsx`, hooks `useSomething.ts`, services `somethingApi.ts` or `storage.ts`, types in `src/types/`.
- ESLint is the primary style gate; fix lint issues before opening a PR.

## Testing Guidelines

- No test runner is configured in this repo yet.
- If you add tests, keep them under `src/` with `*.test.ts(x)` or `*.spec.ts(x)` naming and add an npm script to run them.
- Document any new test requirements in this file.

## Commit & Pull Request Guidelines

- This checkout has no git history, so no established commit convention is visible. Use concise, imperative summaries (or Conventional Commits if you prefer).
- PRs should include: a clear description of changes, rationale, testing run, and screenshots for UI changes.
- Call out any changes that affect data sources, valuation logic, or trading-time behavior.

## Data & Configuration Notes

- The app uses external data sources for fund/stock data; proxy rules live in `vite.config.ts`.
- User state (watchlist/holdings) is stored in `localStorage`; avoid breaking existing keys.
