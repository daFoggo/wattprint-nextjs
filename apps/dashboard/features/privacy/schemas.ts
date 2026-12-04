import { z } from "zod"

/** GET /homes/current/privacy: what is kept of the home's use, for how long, since when. */
export const PrivacySchema = z.object({
  levels: z.array(
    z.object({
      level: z.enum(["raw", "1m", "1h", "1d"]),
      /** Null: nothing drops it. */
      keep_days: z.number().int().nullable(),
      /** Null: nothing stored. */
      oldest: z.iso.date().nullable(),
    })
  ),
  erased_before: z.iso.date().nullable(),
  can_erase: z.boolean(),
})
export type Privacy = z.infer<typeof PrivacySchema>

/** The two fields of GET /homes/current this page needs. */
export const AiHomeSchema = z.object({
  role: z.enum(["owner", "member", "viewer"]),
  ai_detail_effective: z.enum(["daily", "hourly"]),
})
export type AiDetail = z.infer<typeof AiHomeSchema>["ai_detail_effective"]

/** GET /homes/current/members: the household, owner first; addresses come to the owner only. */
export const MembersSchema = z.array(
  z.object({
    user_id: z.uuid(),
    name: z.string().nullable(),
    email: z.string().nullable(),
    role: z.enum(["owner", "member"]),
    detail: z.enum(["full", "daily"]),
  })
)
export type Member = z.infer<typeof MembersSchema>[number]

export const InviteSchema = z.object({ code: z.string() })

export const ConsentsSchema = z.array(
  z.object({
    purpose: z.enum(["wappi", "voice", "email"]),
    granted: z.boolean(),
  })
)

export const OutboundSchema = z.array(
  z.object({
    created_at: z.iso.datetime({ offset: true }),
    party: z.string(),
    purpose: z.string(),
    data: z.array(z.string()),
    detail: z.string().nullable(),
  })
)
export type Outbound = z.infer<typeof OutboundSchema>

/*
 * "Download my data": every field the backend's answer has today, nothing it may add without us deciding.
 * GET /users/me, /users/me/preferences, /users/me/consents and /homes/current.
 */
const Detail = z.enum(["full", "daily"])
const aiDetail = {
  detail: Detail,
  ai_detail: z.enum(["daily", "hourly"]).nullable(),
  ai_detail_effective: z.enum(["daily", "hourly"]),
}
export const ExportProfileSchema = z.object({
  id: z.uuid(),
  email: z.string(),
  full_name: z.string().nullable(),
  is_active: z.boolean(),
  roles: z.array(z.string()),
})
export const ExportPreferencesSchema = z.object({
  notify_anomaly: z.boolean(),
  notify_tier: z.boolean(),
  weekly_summary: z.boolean(),
})
export const ExportConsentsSchema = z.array(
  ConsentsSchema.element.extend({
    version: z.string().nullable(),
    at: z.iso.datetime({ offset: true, local: true }).nullable(),
    current_version: z.string(),
  })
)
export const ExportHomeSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  home_type: z.string().nullable(),
  floor_area_m2: z.union([z.string(), z.number()]).nullable(),
  occupants: z.number().int().nullable(),
  billing_cycle_day: z.number().int(),
  province_code: z.string().nullable(),
  role: AiHomeSchema.shape.role,
  ...aiDetail,
})

// Asia/Ho_Chi_Minh has no DST.
const ICT = 7 * 3_600_000

/** One line per local day, receiver, kinds of data and detail, with how many calls: newest first, as they came. */
export function groupOutbound(rows: Outbound) {
  const groups = new Map<
    string,
    {
      day: string
      party: string
      data: string[]
      detail: string | null
      count: number
    }
  >()
  for (const { created_at, party, data, detail } of rows) {
    const day = new Date(Date.parse(created_at) + ICT)
      .toISOString()
      .slice(0, 10)
    const key = JSON.stringify([day, party, data, detail])
    const group = groups.get(key)
    if (group) group.count++
    else groups.set(key, { day, party, data, detail, count: 1 })
  }
  return [...groups.values()]
}
