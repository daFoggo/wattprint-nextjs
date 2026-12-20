import { z } from "zod"

/** One inbox row as the notification service sends it (`NotificationRead`): never the payload or an address. */
export const NotificationSchema = z.object({
  id: z.uuid(),
  kind: z.string(),
  title: z.string(),
  body: z.string(),
  target: z.string().nullable(),
  /** Set only for target `wappi`: the conversation Wappi prepared. */
  conversation_id: z.uuid().nullish(),
  created_at: z.iso.datetime({ offset: true }),
  read_at: z.iso.datetime({ offset: true }).nullable(),
})
export type Notification = z.infer<typeof NotificationSchema>
