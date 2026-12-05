# Authentication

How the dashboard (`apps/dashboard`; `apps/web` is a public landing page with no session) signs users in. The code lives in
`packages/auth` (`@workspace/auth`). Stack, variables and rules: [providers.md](providers.md). Applies to Next.js 16.4 with Cache Components.

## 1. Flow

One provider: Keycloak (OIDC, authorization code + PKCE). Users sign in with email + password on Keycloak's login page
(themed by `apps/keycloak-theme`, so it looks like the dashboard) or with Google.

```
/sign-in "Continue with Google" ─ signInWithGoogleAction ─▶ Keycloak (kc_idp_hint=google) ─▶ Google
/sign-in "Sign in with email"   ─ signInWithEmailAction  ─▶ Keycloak login page (WattPrint theme: email + password, Google)
        ◀─ /auth/callback?code&state ─ oauth.exchangeCode ─▶ cookies <name>.{access,refresh,id}
/sign-in "View a demo home" card ─ startDemoAction ─▶ FastAPI POST /demo/homes/{key}/guest (our client secret)
        ◀─ a new guest's tokens (read-only viewer, deleted after 24 h) ─ signInWithTokens (JWKS check) ─▶ same cookies

Browser ─cookie─▶ proxy.ts ─▶ updateSession: verify access token (JWKS), refresh when < 60 s left
                     ▼
   Server Component / Action ─▶ lib/dal.ts (getSession · verifySession · verifySessionFresh · requirePermission)
                     ▼
         apiFetch ─Bearer access token─▶ FastAPI (/api/v1/*)
```

Principles:

1. **No network call to learn who the user is**: the access token is verified locally against cached JWKS (`iss`, `exp`, `typ=Bearer`, `azp` = client id). It does not check `aud`; the backend gateway does.
2. **Tokens are refreshed in `proxy.ts` only**: Server Components cannot write cookies.
3. **Authorize next to the data** (DAL, Server Actions), not in layouts; `proxy.ts` only redirects optimistically.
4. **Server Actions are public endpoints**: each authenticates and validates its own input.
5. **Dashboard resource reads use the current request.** Use `React.cache` to share a result during a render. Actions
   that call `refresh()` then read the latest backend state. The DAL's `getSession()` uses `"use cache: private"`
   for the session-aware shell. Keep secrets out of cache keys and tags. See [Per-user data](data-fetching.md#52-per-user-data).

## 2. Where things are

In `apps/dashboard/` unless they start with `packages/`:
- `proxy.ts`: `updateSession(request, AUTH_OPTIONS)` from `@workspace/auth/proxy`; `redirectWithSession` keeps refreshed cookies on redirects.
- `config/auth.ts`: `AUTH_OPTIONS` (cookie name `nmb-dashboard-auth`); `lib/auth.ts`: `getAuthProvider()` bound to it.
- `features/auth/actions.ts`: `signInWithGoogleAction` and `signInWithEmailAction` (start the flow), `startDemoAction`, `viewDemoHomeAction`, `accountAction` (name, password, two-factor on Keycloak's page via `kc_action`; refused for demo guests; `accountConsoleUrl()` links the account console for sessions), `deleteAccountAction` and `signOutAction`. `app/auth/callback/route.ts` finishes it; `app/auth/expired/route.ts` clears a rejected session.
- Refresh-token rotation is on in the realm: `refreshKeycloakTokens` is single-flight per refresh token (in-process; several instances need a shared lock or sticky sessions). A failed refresh is not replayed.
- Sign-out is RP-initiated: `signOutAction` redirects to Keycloak's end-session URL (`id_token_hint`, `post_logout_redirect_uri` = `/sign-in`, registered on the client); cookies are cleared either way. Without an id cookie it falls back to a back-channel logout.
- `features/auth/components`: `GoogleSignInButton`, `EmailSignInButton`, `SignOutButton`, `FormError` and the demo-home pickers (they hold no logic; the Server Action is a prop).
- `lib/http.ts`: `apiFetch` sends the Bearer token to FastAPI (`API_BASE_URL`).
- `packages/auth/src/keycloak/{server,proxy,oidc,jwks,cookies}.ts`: the provider, the proxy refresh, OIDC calls, token verification and cookie names.

| Export | What it gives |
| :--- | :--- |
| `@workspace/auth/config` | `authConfig` (not `server-only`; the proxy reads it) |
| `@workspace/auth/server` | `getAuthProvider(options)` (`server-only`) |
| `@workspace/auth/proxy` | `updateSession(request, options)`, `redirectWithSession(url, session)` |
| `@workspace/auth/permissions` | `Role`, `hasPermission`, `parseRole`, `isStaff` |
| `@workspace/auth/types` | `Session`, `AuthProvider`, `AuthOptions` |

**One cookie per app.** `AuthOptions.cookieName` prefixes the token cookies. A second app picks its own name, because apps share `localhost` in dev.

**Roles.** `packages/auth/src/permissions.ts` defines `customer` (default and fallback), `editor` and `admin`. No staff area exists, so the app checks only `account:view`, which every role has (`config/navigation.ts`, `requirePermission` in the dashboard pages). Access inside a home (owner, member, viewer) is enforced by FastAPI, not by these roles. The role comes from the token claims `role`, `realm_access.roles` or the client's `resource_access` roles. Any other value becomes `customer`. A role change applies after the token refreshes.

## 3. FastAPI side

Behind Envoy, `jwt_authn` verifies the same Keycloak access token against the realm JWKS (RS256, `iss`, `aud`, `exp`). The account service (`ext_authz`) then checks `typ=Bearer` and `azp`, creates the profile and returns identity headers the other services trust. No service issues tokens. See [keycloak.md](https://github.com/daFoggo/wattprint-backend/blob/main/docs/system/auth/keycloak.md).
