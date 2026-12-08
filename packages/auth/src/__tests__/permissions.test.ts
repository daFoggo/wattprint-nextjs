import { describe, expect, it } from "vitest"

import {
  can,
  HOME_PERMISSIONS,
  memberKind,
  permissionsOf,
  type HomePermission,
  type MemberKind,
} from "../permissions"

describe("memberKind", () => {
  it("splits a member by detail and leaves the other roles alone", () => {
    expect(memberKind({ role: "owner", detail: "full" })).toBe("owner")
    expect(memberKind({ role: "member", detail: "full" })).toBe("member-full")
    expect(memberKind({ role: "member", detail: "daily" })).toBe("member-daily")
    expect(memberKind({ role: "viewer", detail: "full" })).toBe("viewer")
    expect(memberKind({ role: "member" })).toBe("member-daily")
  })
})

// The matrix as a table: one row per permission, one column per kind.
const TABLE: [HomePermission, Record<MemberKind, boolean>][] = [
  [
    "home:view",
    { owner: true, "member-full": true, "member-daily": true, viewer: true },
  ],
  [
    "home:fine-detail",
    { owner: true, "member-full": true, "member-daily": false, viewer: true },
  ],
  [
    "home:write",
    { owner: true, "member-full": true, "member-daily": true, viewer: false },
  ],
  [
    "home:manage",
    { owner: true, "member-full": false, "member-daily": false, viewer: false },
  ],
  [
    "members:manage",
    { owner: true, "member-full": false, "member-daily": false, viewer: false },
  ],
]

describe("home permission matrix", () => {
  it.each(TABLE)("%s", (permission, expected) => {
    for (const kind of Object.keys(expected) as MemberKind[]) {
      expect(HOME_PERMISSIONS[kind].includes(permission), kind).toBe(
        expected[kind]
      )
    }
  })

  it("lists no permission the table does not cover", () => {
    const covered = new Set(TABLE.map(([p]) => p))
    for (const list of Object.values(HOME_PERMISSIONS))
      for (const p of list) expect(covered.has(p)).toBe(true)
  })
})

describe("can", () => {
  it("gives every signed-in user the account, with or without a home", () => {
    expect(can(null, "account:view")).toBe(true)
    expect(can({ role: "viewer", detail: "full" }, "account:view")).toBe(true)
  })

  it("denies a home permission without a home", () => {
    expect(can(null, "home:view")).toBe(false)
  })

  it("lets only the owner manage members", () => {
    expect(can({ role: "owner", detail: "full" }, "members:manage")).toBe(true)
    expect(can({ role: "member", detail: "full" }, "members:manage")).toBe(
      false
    )
    expect(can({ role: "viewer", detail: "full" }, "members:manage")).toBe(
      false
    )
  })
})

describe("permissionsOf", () => {
  it("puts the account first, then the kind's home permissions", () => {
    expect(permissionsOf("viewer")).toEqual([
      "account:view",
      "home:view",
      "home:fine-detail",
    ])
  })
})
