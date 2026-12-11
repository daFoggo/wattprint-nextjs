import { z } from "zod"

/** GET /demo/homes: the seeded REFIT homes a visitor can sign in as, with their appliances. */
export const DemoHomesSchema = z.array(
  z.object({
    key: z.string(),
    house: z.number(),
    name: z.string(),
    devices: z.array(z.object({ label: z.string(), name: z.string() })),
  })
)

export type DemoHome = z.infer<typeof DemoHomesSchema>[number]

/** A demo home's key, as the backend names it ("2", "5h"). */
export const DemoKeySchema = z.string().min(1).max(32)

/** POST /demo/homes/{key}/guest: Keycloak tokens of a new guest account, minted for this app's client. */
export const DemoTokensSchema = z.object({
  access_token: z.string(),
  refresh_token: z.string(),
  id_token: z.string(),
  expires_in: z.number(),
  refresh_expires_in: z.number(),
})

export const AccountSchema = z.object({
  email: z.string(),
  email_verified: z.boolean(),
  full_name: z.string().nullable(),
  has_password: z.boolean(),
  totp_enabled: z.boolean(),
  google_linked: z.boolean(),
})
export type Account = z.infer<typeof AccountSchema>

export const UserSchema = z.object({
  id: z.string().uuid(),
  email: z.string(),
  full_name: z.string().nullable(),
  is_active: z.boolean(),
})
export type AccountUser = z.infer<typeof UserSchema>

export const PasswordChangeResultSchema = z.object({
  sessions_revoked: z.boolean(),
})
export const EmailChangeResultSchema = UserSchema.extend(
  PasswordChangeResultSchema.shape
)

export const SessionSchema = z.object({
  id: z.string(),
  ip: z.string(),
  started: z.string(),
  last_access: z.string(),
  clients: z.array(z.string()),
  current: z.boolean(),
})
export type AccountSession = z.infer<typeof SessionSchema>

export const SessionsSchema = z.array(SessionSchema)

export const StepUpPurpose = z.enum([
  "password",
  "email",
  "unlink_google",
  "totp_off",
  "delete",
])
export type StepUpPurpose = z.infer<typeof StepUpPurpose>

export const StepUpTokenSchema = z.object({
  token: z.string(),
  expires_in: z.literal(300),
})
export type StepUpToken = z.infer<typeof StepUpTokenSchema>

export const DeleteResultSchema = z.union([
  z.undefined(),
  z.object({ saga_id: z.string() }),
])

// Request bodies
export const NameBody = z.object({
  full_name: z.string().trim().min(1).max(255),
})
export const StepUpBody = z.object({ purpose: StepUpPurpose })
export const VerifyBody = z.object({
  purpose: StepUpPurpose,
  code: z.string().regex(/^\d{6}$/),
})
export const PasswordBody = z.object({
  new_password: z.string().min(1).max(256),
})
export const EmailBody = z.object({
  new_email: z.string().trim().email().max(320),
})
export const CodeBody = z.object({ code: z.string().regex(/^\d{6}$/) })
export const ResetBody = z.object({ email: z.string().trim().email().max(320) })

/** Step-up proof header (`X-Step-Up`): non-empty, bounded, and free of header-breaking CR/LF. */
export const StepUpHeaderSchema = z
  .string()
  .min(1)
  .max(512)
  .regex(/^[^\r\n]+$/)
  .nullable()

/** Keycloak session id path segment. */
export const SessionIdSchema = z
  .string()
  .regex(/^[^\r\n]+$/)
  .trim()
  .min(1)
  .max(255)
