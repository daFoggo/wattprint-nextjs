<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Monorepo conventions

- pnpm workspace + Turborepo. `apps/*` are runnable, `packages/*` are shared (`@workspace/*`). Do not nest packages.
- Run tasks via `pnpm turbo run <task> [--filter=<pkg>]`; verify with `pnpm check` and `pnpm build` (the sdlc `verify` command does not build: `build` runs in CI or by hand).
- Dependencies go in the package that uses them; root holds only repo tooling. No root `tsconfig.json`.
- Turbopack compiles workspace packages automatically; do not add `transpilePackages` for them.
- Import workspace packages through their `exports` (e.g. `@workspace/ui/components/hairline/button`); do not add tsconfig `paths` for them.
- Cache Components (`cacheComponents` + `partialPrefetching`) are enabled in `apps/dashboard/next.config.ts`. Wrap runtime APIs (`cookies()`, `headers()`, `params`, `searchParams`) in `<Suspense>`; use `"use cache"` + `cacheLife` for cached data.
- See `CONTRIBUTING.md` for details.

# Read the doc before changing the area

The docs in `docs/` are the single source of truth for `apps/dashboard` (the dashboard; `apps/web` is only the landing page). Open the matching one first:

| Working on | Read |
| :--- | :--- |
| Adding a feature end to end (file order, shapes, checklist) | `docs/adding-a-feature.md` |
| Folder layout, feature slices, ESLint boundaries, extracting `packages/` | `docs/project-structure.md` (summary: `apps/dashboard/features/README.md`) |
| Data fetching, caching, mutations, Server Actions | `docs/data-fetching.md` |
| Routes, layouts, parallel and intercepting routes | `docs/routing-and-layouts.md` |
| UI text, languages (vi/en), `[locale]` routing, number/date formatting | `docs/internationalization.md` |
| Auth, sessions, DAL, roles, per-app cookies, `packages/auth` (Keycloak only; env template `apps/dashboard/.env.example`) | `docs/authentication.md` |
| The Keycloak + FastAPI stack: realm, client, Google sign-in, env, seams | `docs/providers.md` |
| Performance, code splitting, lazy loading, Core Web Vitals | `docs/performance-optimization.md` |
| Large uploads, SSE, telemetry, instant-navigation tests | `docs/advanced-patterns.md` |
| Writing any doc, README, report or commit text | `docs/writing-standard.md` |
| UI: theme tokens, typography, spacing, responsive, shadcn component sizes, pixel art, updating shadcn and Hairline UI, patterns, page templates, motion | `docs/design-system.md` |

For a fast decision (which pattern applies) use the skill `.agents/skills/next-mono-base/SKILL.md`; it links back to the docs above.
For any className, layout, theme or motion work use `.agents/skills/design-system/SKILL.md` (no arbitrary Tailwind values; component sizes via props) and `.agents/skills/hairline-ui/SKILL.md` (always prioritize Hairline UI components in `@workspace/ui/components/hairline/*` over shadcn in `@workspace/ui/components/ui/*`; never install Hairline with a bare `shadcn add`).
`.claude/skills/` is a copy of `.agents/skills/` (Claude Code reads it): change a skill in both, then check with `diff -rq --strip-trailing-cr -x impeccable .agents/skills .claude/skills` (`impeccable` differs per provider by design; update it with `npx impeccable update`).

<!-- BEGIN:turborepo-agent-rules -->

# This is NOT the Turborepo you know

Turborepo configuration, task behavior, and CLI commands can vary between installed versions and may differ from your training data. Resolve the `turbo` package from this file's directory or relevant workspace; in monorepos, it may not be visible from the repository root. For example, run `node -p "require.resolve('turbo/package.json')"` from a workspace that depends on `turbo`.

Read `docs/README.md` inside that installed package first, then read the relevant pages from its `docs/` directory before changing Turborepo configuration or commands. Heed deprecation notices. These bundled docs match the installed package version and are available without network access.

This block is written and re-added by `turbo` before repository-scoped commands when an AI agent is detected. In the Turborepo source repository, its template is defined in `crates/turborepo-cli/src/cli/agent_guidance.rs`. Removing the managed block while updates are enabled means a later qualifying invocation will add it again. Set `"agentGuidance": false` in the root `turbo.json` or `turbo.jsonc` to opt out; this does not remove an existing block. Keep the block committed with your work to avoid an uncommitted change on the next agent invocation.
<!-- END:turborepo-agent-rules -->
