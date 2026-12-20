---
paths:
  - "apps/dashboard/features/**/*.ts"
  - "apps/dashboard/lib/**/*.ts"
---

# Dashboard data: rules an agent must not miss

Source of truth: docs/adding-a-feature.md §1–4, §8 and docs/data-fetching.md §4–5, §8. ESLint already checks boundaries, `server-only`, `use server`, `cacheLife` and barrels.

- A failed backend request throws (`apiFetch` → `ApiError`); it never becomes `[]`, `null` or fallback data.
  Exception: the public demo homes (`features/auth/queries.ts` `getDemoHomes`) become `[]`, logged, so an outage hides only the demo button and picker (spec docs/work/2026-11-23-demo-view in the backend repo).
  Exception: a stored chat's watch statuses (`app/api/copilot/conversations/[id]/route.ts`) become `[]`,
  logged: they only mark ended watch widgets, so their outage must not stop the chat from opening.
  Exception: away periods (`features/energy/queries.ts` `getAwayPeriods`) become `[]`,
  logged: they only draw shaded bands on energy history charts and swap the Overview bill tile's vs-usual chip for an away label, so a missing or failed away request must never show an error state.
  Exception: the sidebar's unread notification count (`features/notifications/queries.ts` `getUnreadCount`) becomes 0,
  logged: it only decorates the inbox link, so the notification service being down must not break the sidebar.
- `server.ts` parses every response with the Zod DTO and returns only the fields the UI needs. Unknown endpoint: read the OpenAPI export (`wattprint-fastapi/services/core/scripts/export_openapi.py`; the gateway does not serve `/openapi.json`), never guess.
- Authorize next to the data (`requirePermission` / `verifySession` in the query or action), never in a layout.
- Actions are public endpoints: authorize → Zod-validate → write → `refresh()` → `redirect`.
- Per-user data stays fresh: `React.cache` for render dedupe (docs/data-fetching.md §5.2). `apiFetch` (`lib/http.ts`) dedupes plain `GET` requests once per request using `React.cache` keyed on write count and path (comparing the token inside the per-request record; non-`GET` calls invalidate later reads). Never pass a token, email or other secret as a cache argument or tag; use stable ids.
- Prefer `io()` over `connection()`; read the clock once after `await io()` (`getOverview` in `features/energy/queries.ts`), never a bare `new Date()` in a cached scope.
- New logic in schemas/server/actions gets a Vitest case in `features/<name>/__tests__/` (`vi.mock("server-only", () => ({}))`).
