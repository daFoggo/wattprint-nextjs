import "server-only"

import { getLocale } from "next-intl/server"
import { io } from "next/cache"
import { headers } from "next/headers"
import { cache } from "react"
// eslint-disable-next-line no-restricted-imports -- redirects to getPathname({ locale }) or /auth/expired (outside [locale]) (docs/internationalization.md)
import { redirect } from "next/navigation"

import { SIGN_IN_PATH } from "@/config/routes"
import { getPathname } from "@/i18n/navigation"

import { getAuthProvider } from "./auth"
import { sessionExpiredPath } from "./dal"
import { env } from "./env"
import { ApiError } from "./errors"
import { apiUrl } from "./url"

type ApiFetchOptions = Omit<RequestInit, "headers"> & {
  /** Bearer token; obtain it from the DAL and pass it in. */
  token?: string
  headers?: Record<string, string>
}

/** Counts the writes of this request: a read made after one is not the read made before it. */
const writes = cache(() => ({ n: 0 }))

/**
 * One request, one read of a path per write count (the same render asks for `/homes/current` more than once).
 * The token is kept in the record and compared, never a cache argument (dashboard-data.md): a read made with another
 * token is fetched again.
 */
const reads = cache(
  () => new Map<string, { token: string | undefined; read: Promise<unknown> }>()
)

function readOnce(path: string, token: string | undefined) {
  const key = `${writes().n}:${path}`
  const held = reads().get(key)
  if (held && held.token === token) return held.read
  const read = fetchJson<unknown>(path, { token })
  reads().set(key, { token, read })
  return read
}

/**
 * Thin fetch wrapper for the backend. Resolves with parsed JSON or throws
 * `ApiError`; it never returns fallback data for failures. A plain GET is read once per
 * request (`React.cache`); any other method counts as a write and makes later reads fetch again.
 * Only feature `server.ts` files may import this module.
 */
export async function apiFetch<T>(
  path: string,
  options: ApiFetchOptions = {}
): Promise<T> {
  const method = (options.method ?? "GET").toUpperCase()
  if (method !== "GET") {
    writes().n++
  } else if (Object.keys(options).every((k) => k === "token")) {
    return (await readOnce(path, options.token)) as T
  }
  return fetchJson<T>(path, options)
}

async function fetchJson<T>(path: string, options: ApiFetchOptions) {
  const res = await apiResponse(path, {
    ...options,
    headers: { Accept: "application/json", ...options.headers },
  })
  if (res.status === 204) {
    return undefined as T
  }
  const text = await res.text()
  if (!text) {
    return undefined as T
  }
  return JSON.parse(text) as T
}

/**
 * The backend's response as it comes (a stream, audio), for a Route Handler to pass on; a failure
 * throws `ApiError` as `apiFetch` does.
 */
export async function apiResponse(
  path: string,
  { token, headers, ...init }: ApiFetchOptions = {}
): Promise<Response> {
  // fetch reads the clock: run it at request time, never while prerendering (a cached session gets here during
  // the prerender; Date.now() there is a blocking route). Resolves at once inside cache scopes and at request time.
  await io()
  let res: Response
  try {
    res = await fetch(apiUrl(env.API_BASE_URL, path), {
      ...init,
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
    })
  } catch (error) {
    throw new ApiError(
      503,
      `Backend service unreachable (${env.API_BASE_URL}). Please verify that FastAPI backend is running on port 21093.`,
      error
    )
  }

  if (!res.ok) {
    // A token the session still holds was rejected: end the session.
    if (res.status === 401 && token) await endRejectedSession()
    const body = await res.json().catch(() => undefined)
    // The backend answers with { detail, code }; `detail` is the message, `code` a stable id (errorCode in ./errors).
    const detail =
      body &&
      typeof body === "object" &&
      "detail" in body &&
      typeof body.detail === "string"
        ? body.detail
        : undefined
    throw new ApiError(
      res.status,
      detail ?? `Request failed with status ${res.status}`,
      body
    )
  }

  return res
}

/**
 * Renders cannot write cookies, so they go through the route that clears the session.
 * A Server Action can only soft-navigate to a page (redirecting it to that route leaves the
 * client stuck on the old UI), so it signs out itself and goes straight to sign-in.
 */
export async function endRejectedSession(): Promise<never> {
  if ((await headers()).has("next-action")) {
    try {
      await (await getAuthProvider()).signOut()
    } catch {
      // Still leave: the proxy cannot refresh a rejected session either.
    }
    redirect(getPathname({ href: SIGN_IN_PATH, locale: await getLocale() }))
  }
  redirect(await sessionExpiredPath())
}
