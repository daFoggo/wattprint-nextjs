# lib/

App infrastructure, not tied to one feature. Server-only modules start with `import "server-only"`.

- `env.ts` / `env.public.ts`: validated env (server-only / browser-safe).
- `http.ts`: backend `fetch` wrapper (only feature `server.ts` files import it). Plain `GET` calls dedupe once per
  request with `React.cache` keyed on write count and path (the token sits inside the per-request record and is
  compared, never used as a cache key). Any non-`GET` call increments the write count so later reads fetch again. A
  `401` on a token ends the session (`endRejectedSession`).
- `price.ts`: `cyclePrice`, VND per kWh of the running cycle (bill money over bill kWh); bill, alerts, device and
  room money all price by it.
- `errors.ts`: `ApiError`, `isExpectedDataError` (backend `4xx`: return from actions as a value), `ruleOf`, `getErrorMessage`.
- `dal.ts`: Data Access Layer: `getSession` (`"use cache: private"`, one read per request), `verifySession`,
  `refreshSessionClaims` (after a write that changes a token claim). Call next to the data.
- `settled-actions.ts`: browser-only store (`useSyncExternalStore`) that carries a settled Wappi action from the chat
  card to `WatchList` and `PlanSettled` while the page refresh lands, then drops it once the page lists it. The server
  snapshot is empty, and `CopilotProvider` clears it on user change.
- `auth.ts`: `getAuthProvider()`, the `@workspace/auth` provider bound to this app's cookie (`config/auth.ts`).
  **Keycloak only** (`AUTH_PROVIDER=keycloak`, docs/providers.md). The adapter
  (`keycloak/`), the auth env (`@workspace/auth/config`) and the proxy refresh
  (`@workspace/auth/proxy`, the **only** place that refreshes tokens) live in `packages/auth`.
