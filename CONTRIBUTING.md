# Contributing

## Setup

- Node: see `.nvmrc`. Package manager: pnpm, pinned via `packageManager` in `package.json`.
- `pnpm install`, then `pnpm dev`.

## Conventions

- Run tasks through `turbo run <task>` (root scripts already do); use `--filter=<name>` for one package.
- Install a dependency in the package that uses it (`pnpm add x --filter dashboard`); the root only holds repo tooling (`turbo`, `prettier`).
- Internal deps use `workspace:*`. Shared code goes in `packages/`, never in an app.
- Packages expose entrypoints via `exports`; avoid barrel `index.ts` files.
- No root `tsconfig.json`; each package extends `@workspace/typescript-config`.
- Env files live in each app (`apps/dashboard/.env*`), not the root. Env vars that affect
  builds must be declared in `turbo.json` (`env`/`globalEnv`); `NEXT_PUBLIC_*` is inferred for Next.js.
- App code is feature-based: see `apps/dashboard/features/README.md`. `app/` only composes features; feature boundaries are enforced by ESLint (warnings fail `pnpm lint` via `--max-warnings 0`).
- Extract code into `packages/` only when a second consumer exists, it has a different deploy target, or it is published; otherwise keep it in the app.
- Before pushing: `pnpm check`.

## Tests, commits, CI

- Unit tests use Vitest (`pnpm test`, or `pnpm turbo run test --filter=@workspace/ui`).
- E2E specs (Playwright, `apps/dashboard/e2e`) run with `pnpm --filter dashboard test:e2e` against a running app (`BASE_URL`). The instant navigation gate (`docs/advanced-patterns.md` §1) has no spec in the repo at the moment.
- Commit messages follow Conventional Commits, enforced by commitlint via a husky `commit-msg` hook.
- CI (`.github/workflows/ci.yml`) checks skill parity (`diff`), routing parity (`cmp`), then runs `pnpm turbo run lint typecheck test --affected` and `pnpm turbo run build --affected` in separate steps on a full-history checkout. `typecheck` in `apps/dashboard` and `apps/web` runs `next typegen && tsc --noEmit`.
  `next build` needs `KEYCLOAK_CLIENT_SECRET` to exist; CI sets a placeholder (`ci.yml`).
- Only pnpm is allowed (`only-allow` in `preinstall`).
