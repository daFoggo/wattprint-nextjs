# Base extraction: independent audit (2026-12-12)

Two read-only reviewers. Nothing was changed. Paths relative to `wattprint-nextjs`.

## Owner answers (interview round 1-2)

- Public base + docs + design system + component lib, English, long-term maintenance.
- UI lib distribution: shadcn-style registry (copy-paste), not npm.
- Aesthetic: stock shadcn, clean and neutral.
- Components from other sources (Hairline, animate-ui, React Bits): rewrite to shadcn standard on a shared logic/primitive layer, no per-source one-off parts.
- New project in a new folder under `D:\Dev_Projects`; name to be proposed; owner sends the prompt later.
- Scope: apps/web, auth, keycloak-theme, dashboard (permission-based route structure only, no domain UI), docs.
- Auth: JWT-based like FastAPI (most common), plus every login method Keycloak supports.
- Skills: drop impeccable (+ agents) and hairline-ui; keep find-skills and vn-law-check; design-system skill rewritten later, not now.
- Priority now: clean the base first. Design system, registry and cookbook come after.
- Docs site: Fumadocs on Next.js. Laws of UX and UI patterns need live visual demos, like the shadcn site.
- Name: Claude proposes first.
- Primitive (Base UI vs Radix): not answered. Default: Base UI, matching shadcn base-nova.

## UI layer

Installed shadcn files are already stock base-nova (only `input-group.tsx:17` differs). The "worse than demo" feeling has two causes:

1. `packages/ui/src/styles/globals.css:286-294` zeroes every `--shadow-*`. Overlays lose elevation.
2. `globals.css:392-394` forces `backdrop-filter:none`. Dialog/sheet overlays are a 10% tint only.
3. Tokens drift from neutral: `--card` #f5f5f5 (upstream white), `--foreground` #262626, `--primary` and `--ring` brand green, alpha `--accent/--border/--input`, dark bg #191919.
4. Hairline and shadcn mixed: 248 Hairline imports vs 6 shadcn. Pill buttons, hardcoded radii and px type sizes, 8 disabled opacities, ring-2 offset vs ring-3, h-9 vs h-8, lucide vs tabler.
5. `packages/ui/hairline/patch.mjs` is 2,156 lines (127 patches). This is the patching cost.
6. Hairline hardcodes Tailwind status colours with `dark:` pairs, against the doc's own rule.
7. `linkButton` copies Hairline Button and drifted; base-nova `Button render={<Link/>}` replaces it.
8. Leftovers: `@animate-ui` registry in `components.json:21`, `motion` used by one file, 57 of 63 shadcn files unused.
9. Doc contradictions: "stock tokens" vs custom `brand-field*`; "add a variant" vs "never edit vendored"; text-xs minimum vs 11px; three row hover rules; two selected states. Missing: size scale, focus/disabled standard, elevation scale, one icon lib, placement rule for `ui-patterns` vs `features/`.

Clean reinstall: `base-nova`, `neutral`, `cssVariables`, tabler, fresh `globals.css` from `shadcn init`, change only primary (+ chart) for brand, no shadow/blur overrides, radius 0.625rem. Own library built only from shadcn parts with `cva` + `data-slot` + `render`.

## Architecture and base readiness

1. "Multi auth provider" does not exist: `packages/auth/src/config.ts:9` accepts only `keycloak`; seam returns Keycloak code directly; `Session.calendar` and role matrix leak domain data. Fix: generic OIDC provider (discovery URL) + registry keyed by `AUTH_PROVIDER`.
2. Backend 401 in `/api` route handlers redirects (`lib/http.ts:181`) instead of returning JSON.
3. Internal API address leaks to the browser (`lib/http.ts:174`, `app/api/copilot/respond.ts:10`).
4. No timeouts on Keycloak code exchange, userinfo, logout (`oidc.ts:94,186,219`).
5. Dockerfile single-stage, root, copies `docs/course`; compose uses host networking and WattPrint names.
6. Agent config drift: `opencode.json:5` dead path; principles only in CLAUDE.md; `skills-lock.json` locks 3 of 8 skills.
7. `next-mono-base` skill drifted from docs (version, broken anchors, wrong `advanced-patterns.md` section).
8. CI thin: no `permissions:`, tag-pinned actions, no e2e, prettier not enforced, missing e2e spec.
9. Minor: pkce cookie name mismatch on sign-out (`keycloak/server.ts:144`), `isExpectedError` matches text, dead `ruleOf`/`getErrorMessage`, no HSTS/Permissions-Policy, `CONTRIBUTING.md:13` contradiction, i18n/CSP/env duplicated across apps, unpinned `npx -y awwwards-mcp`, hardcoded "WattPrint" metadata.

Solid, keep: DAL with `"use cache: private"`, `apiFetch` throws, `ActionResult`, lint boundaries, proxy refresh handling, per-state PKCE cookie, `azp`/`typ` checks, Zod env.

Keep/clean/delete lists and skill triage: see the reviewer report summary in the session; the delete set is `features/{billing,copilot,energy,insight,plan,weather,home,privacy}`, Wappi/avatar code, landing components, `docs/{course,work,handoff.md,debt.md}`, `PRODUCT.md`, `.impeccable/`.

## Skills

Keep and clean: `next-mono-base` (rename), `vercel-react-best-practices`, `shadcn`, `.claude/rules/*`, `sdlc.json`, `REVIEW.md`, `AGENTS.md`. Drop: `find-skills`, `vn-law-check` (optional pack), `PRODUCT.md`, awwwards MCP, `hallmark` plugin, `hairline-ui`. Rewrite `design-system`. `impeccable` and its agents: decide. `.claude/skills` is a 3.3 MB hand copy of `.agents/skills`: keep one source, generate the other.
