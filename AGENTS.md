# Repository Guidelines

## Project Structure & Module Organization
`src/` contains the application code. Use `src/app/` for routing, auth, and shared shell components, `src/features/` for domain modules such as `inventory`, `finance`, and `pos`, and `src/core/` for cross-cutting APIs, hooks, services, types, and utilities. Shared styling lives in `src/styles/`, static assets in `public/`, and database SQL and seed files in `supabase/`. Root-level scripts such as `apply-seed.js` and `verify-db.js` are for local data setup and diagnostics.

## Build, Test, and Development Commands
Run `npm install` once to install dependencies. Use `npm run dev` to start the Vite dev server, `npm run build` to produce a production bundle, and `npm test` to launch Vitest. For focused work, run `npx vitest run src/test/ApiSmoke.test.ts` or `npx vitest --ui` when you need interactive debugging.

## Coding Style & Naming Conventions
This project uses strict TypeScript and the `@/*` path alias for imports from `src/`. Match the existing style: 2-space indentation, semicolons, single quotes, and React function components in PascalCase (`LoginScreen.tsx`). Keep feature APIs and hooks descriptive (`inventoryApi.ts`, `useFinancePage.ts`), and place feature-specific UI under that feature’s folder instead of `src/app/`. Prefer small, typed modules over large mixed-responsibility files.

## Testing Guidelines
Vitest runs in `jsdom` with Testing Library and MSW configured in `src/test/setup.ts`. Place unit and component tests beside source files using `*.test.ts` or `*.spec.tsx`; keep cross-feature integration coverage in `src/test/`. Add or update tests for route changes, RTK Query flows, and role-based behavior. Run `npm test` before opening a PR.

## Commit & Pull Request Guidelines
Recent history follows short Conventional Commit prefixes such as `feat:` and `fix:`. Keep commits focused and imperative, for example `fix: handle login role dropdown state`. PRs should include a concise summary, linked issue or task, test notes, and screenshots for UI changes. Call out any required backend or `.env` changes explicitly.

## Security & Configuration Tips
Keep secrets in `.env`; do not commit credentials. `VITE_API_URL` must point to the active API environment. When touching auth or refresh logic, verify the memory-only token flow still works and avoid persisting sensitive tokens to storage.
