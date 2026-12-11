# Authentication

How the dashboard (`apps/dashboard`; `apps/web` is a public landing page with no session) signs users in. The code lives in
`packages/auth` (`@workspace/auth`). Stack, variables and rules: [providers.md](providers.md). Applies to Next.js 16.4 with Cache Components.

## 1. Flow

The dashboard and Android app sign in through Keycloak 26.4.7 using OpenID Connect with authorization code and PKCE. Both use the same gateway and home permissions. Users sign in with email + password on Keycloak's login page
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
2. **Tokens are refreshed in `proxy.ts` only**: Server Components cannot write cookies. Next.js `16-proxy.md` warns against slow data fetching or full session management in proxy; WattPrint keeps authorization in the DAL and only calls Keycloak from proxy when an access token is within 60 s of expiry.
3. **Authorize next to the data** (DAL, Server Actions), not in layouts; `proxy.ts` only redirects optimistically.
4. **Server Actions are public endpoints**: each authenticates and validates its own input.
5. **Dashboard resource reads use the current request.** Use `React.cache` to share a result during a render. Actions
   that call `refresh()` then read the latest backend state. The DAL's `getSession()` uses `"use cache: private"`
   for the session-aware shell. Keep secrets out of cache keys and tags. See [Per-user data](data-fetching.md#52-per-user-data).

## 2. Where things are

In `apps/dashboard/` unless they start with `packages/`:
- `proxy.ts`: `updateSession(request, AUTH_OPTIONS)` from `@workspace/auth/proxy`; `redirectWithSession` keeps refreshed cookies on redirects.
- `config/auth.ts`: `AUTH_OPTIONS` (cookie name `nmb-dashboard-auth`); `lib/auth.ts`: `getAuthProvider()` bound to it.
- `features/auth/actions.ts`: `signInWithGoogleAction`, `signInWithEmailAction`, `startDemoAction`, `viewDemoHomeAction`, `accountAction` (two-factor setup via `CONFIGURE_TOTP` and Google link via `idp_link:google` on Keycloak's page; refused for demo guests), `deleteAccountAction` (accepts an `X-Step-Up` token), `forgotPasswordAction` (public, calls `POST /users/password-reset` with the dashboard secret and visitor IP) and `signOutAction`.
- `features/auth/account-actions.ts`: native account settings mutations behind `requirePermission("account:view")` and the guest guard (`sendStepUpAction`, `verifyStepUpAction`, `reauthAction`, `renameAction`, `requestEmailChangeAction`, `confirmEmailChangeAction`, `changePasswordAction`, `disableTotpAction`, `unlinkGoogleAction`, `endSessionAction`, `endOtherSessionsAction`). `reauthAction` sets the `httpOnly` cookie `wp-after-sign-in=reauth` and redirects through `oauth.start({ reauth: true })` (`prompt=login&max_age=0`) so TOTP users renew `auth_time` for 5 minutes. `app/auth/callback/route.ts` finishes OAuth and clears `wp-after-sign-in`; `app/auth/expired/route.ts` clears a rejected session.
- Refresh-token rotation is on in the realm: `refreshKeycloakTokens` is single-flight per refresh token (in-process; several instances need a shared lock or sticky sessions). A failed refresh is not replayed.
- Sign-out is RP-initiated: `signOutAction` redirects to Keycloak's end-session URL (`id_token_hint`, `post_logout_redirect_uri` = `/sign-in`, registered on the client); cookies are cleared either way. Without an id cookie it falls back to a back-channel logout.
- `features/auth/components`: `GoogleSignInButton`, `EmailSignInButton`, `ForgotPasswordForm`, `SignOutButton`, `StepUpDialog`, `FormError` and the demo-home pickers.
- `lib/http.ts`: `apiFetch` sends the Bearer token to FastAPI (`API_BASE_URL`).
- `packages/auth/src/keycloak/{server,proxy,oidc,jwks,cookies}.ts`: the provider, the proxy refresh, OIDC calls, token verification and cookie names.

| Export | What it gives |
| :--- | :--- |
| `@workspace/auth/config` | `authConfig` (not `server-only`; the proxy reads it) |
| `@workspace/auth/server` | `getAuthProvider(options)` (`server-only`) |
| `@workspace/auth/proxy` | `updateSession(request, options)`, `redirectWithSession(url, session)` |
| `@workspace/auth/permissions` | `can`, `HOME_PERMISSIONS`, `memberKind`, `HomeMember` and the permission types |
| `@workspace/auth/types` | `Session`, `AuthProvider`, `AuthOptions` |

**One cookie per app.** `AuthOptions.cookieName` prefixes the token cookies. A second app picks its own name, because apps share `localhost` in dev.

**Permissions.** `packages/auth/src/permissions.ts` is plain typed data, with no roles in the session. Every signed-in user holds `account:view`. Inside a home the backend names the caller's role (`owner`, `member`, `viewer`) and a member's `detail` (`full`, `daily`); `HOME_PERMISSIONS: Record<MemberKind, HomePermission[]>` copies the backend's matrix (table in `docs/course/web/requirement-map.md`, tested row by row) and `can(member, permission)` reads it. The identity provider's realm roles grant nothing here, so the token's role claims are not read.

Checks come in three layers, each late enough to be trusted: the route (`forbidden()` in the page, for example `/dashboard/settings/members` is the owner's), the data (`requirePermission` for the account; `getMembersToManage` reads the home role again for the owner-only list), and FastAPI, which refuses every write by its own rules. UI and navigation only hide what a role cannot use.

**Guard components.** A `<Can permission>` style wrapper that hides UI by role is a fallback, not a layer: add one only when a new role needs part of a page hidden and the route and data checks above already exist. None exists today because the only role-bound control is the members link, which the server component leaves out for non-owners.

## 3. Account settings

The Hairline UI page at `/dashboard/settings/account` supports renaming, listing and revoking sessions, changing passwords, confirming a new email address by code, turning off TOTP, unlinking Google, and deleting the account. The page starts TOTP setup and Google linking in Keycloak. The dashboard hosts `/forgot-password`, and Keycloak handles the reset link from the email.

Sensitive mutations require a fresh `auth_time` within 300 seconds or an `X-Step-Up` token from a six-digit email code. Users with TOTP reauthenticate in the browser. FastAPI returns HTTP 200 with `sessions_revoked` for password and email changes. The dashboard links to the sessions page if revocation is incomplete.

## 4. FastAPI side

Behind Envoy, `jwt_authn` verifies the same Keycloak access token against the realm JWKS (RS256, `iss`, `aud`, `exp`). The account service (`ext_authz`) then checks `typ=Bearer` and `azp`, creates the profile and returns identity headers the other services trust. Keycloak issues the tokens. The account service uses the confidential client `wattprint-account-admin` for the Keycloak Admin API. See [keycloak.md](https://github.com/daFoggo/wattprint-backend/blob/main/docs/system/auth/keycloak.md).
