# Advanced Data Fetching, Caching & Production Patterns

Production extensions for `apps/dashboard` running on **Next.js 16.4.6** with `cacheComponents: true` and `partialPrefetching: true`.

> The spec `apps/dashboard/e2e/instant.spec.ts` described in §1 is not in the repo, so `test:e2e:instant` has nothing to run. §1 records how the gate works when the spec exists.

Complements [data-fetching.md](data-fetching.md) and [authentication.md](authentication.md).
Sources resolve from `apps/dashboard/node_modules/next/dist/docs/01-app/` (`DOCS/`).

---

## 1. Instant Navigation & Regression Testing (`@next/playwright`)

### 1.1 Mental Model
With Cache Components and Partial Prefetching a client navigation should show the **App Shell + Fallback UI immediately**, while dynamic segments stream in. A default `<Link>` (`prefetch="auto"`) prefetches only the route's App Shell. Under `instant()` a default link is restricted to that shell: it ignores the per-URL page prefetch (`__PAGE__` segments), even when the browser already holds one. Content that depends on `params`/`searchParams` therefore reaches the screen only if the link sets `prefetch={true}` (for a listing that reads `searchParams` that is one uncacheable runtime render per link; for a statically prerendered page it is a cacheable static response). A `[slug]` page that awaits `params` outside `<Suspense>` has an empty shell, so under the lock the navigation does not even commit: every dynamic-segment page must read `params` inside a `<Suspense>` with a sized fallback.
A developer calling `await cookies()`, `await searchParams`, or uncached I/O at the top level of a shared layout or page causes the same "blocking route" regression. `@next/playwright` provides `instant()` to lock this behavior in E2E tests (`DOCS/02-guides/instant-navigation.md`); the gate is `apps/dashboard/e2e/instant.spec.ts`.

### 1.2 Setup
What exists in the repo:
- `@next/playwright` is pinned to the exact Next version (`16.4.6`) in the `apps/dashboard` devDependencies (`pnpm --filter=dashboard add -D -E @next/playwright@<next version>`; keep both in step).
- `apps/dashboard/next.config.ts` sets `experimental.exposeTestingApiInProductionBuild: process.env.EXPOSE_TESTING_API === "1"`. Without the flag the build has no testing API and `instant()` locks nothing.
- `EXPOSE_TESTING_API` is declared in `turbo.json` `build.env`, so a flagged build never reuses a cached unflagged one.
- Scripts in `apps/dashboard/package.json`: `test:e2e` (all specs) and `test:e2e:instant` (`playwright test e2e/instant.spec.ts --workers=1`). The instant file skips itself unless `EXPOSE_TESTING_API=1`, so plain `pnpm test:e2e` never runs it.
- `next dev` does not prefetch, so only a production build can prove instant navigation.

### 1.3 Test Rules
Start each test from a full page load of the source page (visited routes stay mounted in `<Activity>`), scroll the link into view, then click inside `instant()`. Assert only after `waitForURL`; scope locators to `main:visible`; use roles; assert the destination content, not just a skeleton. A test that starts showing a skeleton means a navigation became blocking: fix the app, do not relax the test.

### 1.4 Gate Runbook
The gate is a **local** gate (see 1.6). It needs a production build with the flag, and `next start` must get the flag too (it re-reads `next.config.ts`; without it the server ignores the instant cookie and the canary fails).

Git Bash:
```bash
EXPOSE_TESTING_API=1 pnpm --filter dashboard build
EXPOSE_TESTING_API=1 pnpm --filter dashboard exec next start -p 3100
# second terminal
EXPOSE_TESTING_API=1 BASE_URL=http://localhost:3100 pnpm --filter dashboard test:e2e:instant
```
PowerShell:
```powershell
$env:EXPOSE_TESTING_API="1"; pnpm --filter dashboard build
$env:EXPOSE_TESTING_API="1"; pnpm --filter dashboard exec next start -p 3100
# second terminal
$env:EXPOSE_TESTING_API="1"; $env:BASE_URL="http://localhost:3100"; pnpm --filter dashboard test:e2e:instant
```
- The script pins `--workers=1` itself. The lock is per browser context, and with 7 workers it timed out (observed, not explained); do not override it.
- Afterwards rebuild WITHOUT the flag (`pnpm --filter dashboard build`), so `apps/dashboard/.next` is not left with the testing API.
- **Never set `EXPOSE_TESTING_API` on Vercel or any deploy/CI build.** The flag ships the testing API in the production bundle.
- Keep a canary test (a locked document load shows the shell but not the content): without the flag every other test passes vacuously.

### 1.5 Rules
Add things only when data asks for them: a failing instant test or a measured cost.
- **Default `<Link>`** first. It is enough when the destination shell is useful (static header, fallback).
- Listings that read `searchParams` are not eagerly prefetched: each prefetch is an uncacheable runtime render (`Next-Router-Prefetch: 2`, `private, no-store`).
- **`navigation()`** and **`"use cache: remote"`** only after a failing instant test or a measured server cost shows the need.
- Before and after any prefetch change, count prefetch requests at idle, after scrolling and after hovering.

### 1.6 CI Decision
The gate stays a local gate. CI (`.github/workflows/ci.yml`) runs `pnpm turbo run lint typecheck test --affected`, then `pnpm turbo run build --affected`, and has no e2e job: it has no backend, while the spec needs seeded data and a flagged build that must never be deployed.

---

## 2. Large File & Media Uploads (Presigned URL Architecture)

### 2.1 Constraints
- Next.js Server Actions have a default body limit (`serverActions.bodySizeLimit: '1mb'`).
- Streaming large payloads (10 MB – 1 GB+) through Node.js or serverless instances exhausts memory, blocks the event loop, and causes timeout failures.

### 2.2 The Presigned Direct Upload Pattern
To preserve high performance and keep the DAL boundaries clean:
Pattern only: `apps/dashboard` has no upload feature yet, so the call names below are placeholders.

| Step | From to | Call | What happens |
| :--- | :--- | :--- | :--- |
| 1. Request upload ticket | Client Component to Server Action | `getUploadTicketAction({ filename, mimeType, size })` | The action runs `verifySession()`, checks authorization, and enforces MIME type and max size with Zod. |
| 2. Sign | Server Action to Cloud Storage (S3 / R2) | presigned PUT URL, TTL 5 minutes | Storage returns `{ uploadUrl, fileKey }`; the action passes both to the client. |
| 3. Upload | Client Component to Cloud Storage | `fetch` with `PUT`, raw file binary | The file never passes through Next.js. Storage answers `200 OK`. |
| 4. Confirm | Client Component to Server Action to backend | `confirmUploadAction({ fileKey })` | The action runs `verifySession()`, saves the asset metadata, calls `updateTag("profile:avatar")` and returns `{ success: true }`. |

---

## 3. Real-time Streaming & Live Data (SSE & Channels)

### 3.1 Server-Sent Events (SSE) Route Handler
When a feature requires live updates without installing heavy client libraries, Server-Sent Events (SSE) can be implemented in a Route Handler.

> [!NOTE]
> **Why `connection()` here instead of `io()`?**
> In normal Server Components and queries, the repo rule is **prefer `io()` from `next/cache`** because `io()` allows prefetching and works inside `"use cache: private"`. The DAL's `getSession` is `"use cache: private"`, so the reads after it stay in the App Shell. The clock is read once per request in `getOverview` (`features/energy/queries.ts`) after `await io()` (data-fetching §1).
> However, an SSE Route Handler is one of the rare legitimate use cases for `connection()` from `next/server`: you **must wait for a real user request** and **deliberately block prefetching** (`DOCS/03-api-reference/04-functions/io.md`). You never want a `<Link>` hover or prefetch to trigger an open, persistent event stream and leak server connections.

```ts
// apps/dashboard/app/api/live-events/route.ts
import { connection } from 'next/server'
import { verifySession } from '@/lib/dal'

export async function GET(request: Request) {
  // 1. Wait for real user request & block any prefetch
  await connection()

  // 2. Authorize
  const session = await verifySession()
  if (!session) {
    return new Response('Unauthorized', { status: 401 })
  }

  // 3. Create readable stream
  const encoder = new TextEncoder()
  const stream = new ReadableStream({
    start(controller) {
      const interval = setInterval(() => {
        const payload = `data: ${JSON.stringify({ timestamp: Date.now() })}\n\n`
        controller.enqueue(encoder.encode(payload))
      }, 3000)

      request.signal.addEventListener('abort', () => {
        clearInterval(interval)
        controller.close()
      })
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
    },
  })
}
```

### 3.2 Revalidating Server Components from Real-time Events
When a real-time event arrives on the client (via SSE), instead of keeping parallel state in React state:
1. Call `router.refresh()`.
2. Next.js re-executes the route's Server Components in the background.
3. React reconciles and updates the DOM in-place without losing client state (form inputs, focus, scroll position).

In `apps/dashboard`, two Route Handlers use this SSE pattern with `await connection()` and `requireApiPermission("account:view")`:
- `POST /api/copilot/chat` streams Wappi's answer, including optional `action_proposal` and `ui_command` events (unknown or unreadable optional events are skipped so they never break the answer).
- `GET /api/copilot/actions/[id]/events` proxies one action's `action_result` stream after a `409 action_running` response. `CopilotProvider` reads the first valid `action_result` via `actionResultEvent` (`features/copilot/stream.ts`), applies it to the card, and calls `router.refresh()` so the alerts or plan page updates.

---

## 4. Observability, Background Tasks & Error Telemetry

### 4.1 Non-blocking Work with `after()`
`after()` (from `next/server`) schedules asynchronous work to run **after** the response stream has completed (`DOCS/03-api-reference/04-functions/after.md`).
Use it for audit logs, analytics, and notification dispatch without delaying the user's paint:

```ts
// features/<domain>/actions.ts
'use server'
import { after } from 'next/server'
import { verifySession } from '@/lib/dal'
import { refresh } from 'next/cache'

export async function updateItemAction(itemId: string, note: string) {
  const session = await verifySession()

  // 1. Critical path: write to DB
  await patchItem(session.accessToken, itemId, { note })
  refresh()

  // 2. Non-blocking: background telemetry & audit log
  after(async () => {
    await sendAuditLog({
      userId: session.userId,
      action: 'item.update',
      itemId,
      timestamp: Date.now(),
    })
  })

  return { success: true }
}
```

### 4.2 Centralized Server Error Tracking with `instrumentation.ts`
Next.js 16 provides the `onRequestError` export in `instrumentation.ts` to capture unhandled errors across Server Components, Route Handlers, Server Actions, and Proxy (`DOCS/03-api-reference/03-file-conventions/instrumentation.md`):

```ts
// apps/dashboard/instrumentation.ts
import type { Instrumentation } from "next"

export function register() {
  // Can initialize APM or OpenTelemetry tracer here if needed.
}

export const onRequestError: Instrumentation.onRequestError = async (
  err,
  request,
  context
) => {
  const errorMessage = err instanceof Error ? err.message : String(err)
  const digest =
    typeof err === "object" && err !== null && "digest" in err
      ? String((err as { digest?: unknown }).digest)
      : undefined

  // Filter out normal Next.js control-flow and prerender bail-out throws
  if (
    errorMessage.includes("NEXT_REDIRECT") ||
    errorMessage.includes("NEXT_NOT_FOUND") ||
    digest === "DYNAMIC_SERVER_USAGE" ||
    digest === "HANGING_PROMISE_REJECTION"
  ) {
    return
  }

  const payload = {
    message: errorMessage,
    digest,
    path: request.path,
    method: request.method,
    routeType: context.routeType, // 'render' | 'route' | 'action' | 'proxy'
    routerKind: context.routerKind, // 'App Router' | 'Pages Router'
    timestamp: performance.now(),
  }

  console.error("[SERVER_ERROR]", JSON.stringify(payload))
}
```

---

## 5. Production Architecture Checklist

- [ ] **E2E Regressions**: High-value flows (e.g. Dashboard, Case Lists) have `@next/playwright` `instant()` test coverage.
- [ ] **File Uploads**: Files larger than 1 MB bypass Server Actions and use presigned direct-to-storage URLs.
- [ ] **Live Data**: SSE handlers call `await connection()` and coordinate with `router.refresh()`.
- [ ] **Telemetry**: Server Actions offload audit logs to `after()`; server crashes are captured in `instrumentation.ts` via `onRequestError`.
