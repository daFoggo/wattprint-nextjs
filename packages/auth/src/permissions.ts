/**
 * Who may do what, as pure data. Two layers, both enforced again by FastAPI (the UI and the DAL only fail early):
 * - the account: every signed-in user holds `account:view` (the identity provider's realm roles grant nothing here);
 * - the home: the backend names the caller's role in the home (`owner`, `member`, `viewer`) and, for a member, how
 *   finely they see (`detail`). The matrix mirrors `get_writable_membership`, `get_detailed_membership` and the
 *   `home_owner_required` checks in wattprint-fastapi (services/core and services/account `dependencies.py`).
 */
export const HOME_ROLES = ["owner", "member", "viewer"] as const
export type HomeRole = (typeof HOME_ROLES)[number]

export const DETAILS = ["full", "daily"] as const
export type Detail = (typeof DETAILS)[number]

/** What the backend says about the caller in their home. A member without `detail` is treated as `daily` (least privilege). */
export type HomeMember = { role: HomeRole; detail?: Detail }

export type AccountPermission = "account:view"

export type HomePermission =
  /** Read the home's figures, finest level the member's `detail` allows. */
  | "home:view"
  /** Figures finer than a day (backend `detail_restricted`). */
  | "home:fine-detail"
  /** Change the home's shared state: devices, alerts, plan (backend `home_read_only`). */
  | "home:write"
  /** Edit the home's profile and its AI detail (backend `home_owner_required`). */
  | "home:manage"
  /** Invite, set the detail of and remove members (backend `home_owner_required`). */
  | "members:manage"

export type Permission = AccountPermission | HomePermission

/** The four columns of the matrix: a member's detail splits one role in two. */
export type MemberKind = "owner" | "member-full" | "member-daily" | "viewer"

const OWNER: readonly HomePermission[] = [
  "home:view",
  "home:fine-detail",
  "home:write",
  "home:manage",
  "members:manage",
]

export const HOME_PERMISSIONS: Record<MemberKind, readonly HomePermission[]> = {
  owner: OWNER,
  "member-full": ["home:view", "home:fine-detail", "home:write"],
  "member-daily": ["home:view", "home:write"],
  viewer: ["home:view", "home:fine-detail"],
}

export function memberKind({ role, detail }: HomeMember): MemberKind {
  if (role === "member")
    return detail === "full" ? "member-full" : "member-daily"
  return role
}

/** A signed-in user holds every account permission; a home permission needs the home role (`null`: no home). */
export function can(
  member: HomeMember | null,
  permission: Permission
): boolean {
  if (permission === "account:view") return true
  return member
    ? HOME_PERMISSIONS[memberKind(member)].includes(permission)
    : false
}

/** Every permission a kind holds, for a UI that lists them. */
export function permissionsOf(kind: MemberKind): readonly Permission[] {
  return ["account:view", ...HOME_PERMISSIONS[kind]]
}
