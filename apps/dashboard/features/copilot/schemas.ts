import { z } from "zod"

import { DEVICE_ADVICE } from "@/config/advice"

// The copilot API's shapes (wattprint-backend app/modules/copilot): the reply and the stream are
// parsed with these on the client too, so a change on either side fails loudly.

/** Data tiering (hồ sơ §4.2): every answer says how its figures were obtained. */
const DataTierSchema = z.enum(["measured", "document", "estimated", "inferred"])
export type DataTier = z.infer<typeof DataTierSchema>

const StepSchema = z.object({
  /** The backend tool behind the step (absent on answers stored before it was sent). */
  tool: z.string().optional(),
  label: z.string(),
  detail: z.string(),
})
type Step = z.infer<typeof StepSchema>

/** A citation: an http(s) page or one of the app's own paths, nothing a link could run. */
const SourceSchema = z.object({
  title: z.string(),
  url: z.string().regex(/^(https?:\/\/|\/(?!\/))/),
})

/** Charts under an answer, built by the backend from the tools' results (never written by the model). */
const WidgetSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("devices"),
    slices: z.array(
      z.object({ id: z.string(), label: z.string(), value: z.number() })
    ),
  }),
  z.object({
    kind: z.literal("compare"),
    period: z.enum(["week", "cycle"]),
    /** `key` is the current period's day (yyyy-mm-dd); `previous` the same day of the period before. */
    data: z.array(
      z.object({ key: z.string(), current: z.number(), previous: z.number() })
    ),
  }),
  z.object({
    kind: z.literal("forecast"),
    used: z.number(),
    /** The next tier's start, or the top of the current one; null in the last tier. */
    limit: z.number().nullable(),
    kwh: z.number(),
    vnd: z.number(),
  }),
  z.object({
    kind: z.literal("weather"),
    temp: z.number(),
    feels: z.number(),
    humidity: z.number(),
  }),
  /** Up to three of the device advice; `id` (`<deviceId>.<key>`) is the plan page's `?add=`. Older plans (a 14-day trial) no longer parse and drop. */
  z.object({
    kind: z.literal("plan"),
    actions: z.array(
      z.object({
        id: z.string(),
        key: z.enum(DEVICE_ADVICE),
        device: z.string(),
        params: z.record(z.string(), z.number()),
        kwh: z.number(),
        vnd: z.number(),
      })
    ),
    kwh: z.number(),
    /** Each action's saving summed; the plan page prices them together. */
    vnd: z.number(),
  }),
  z.object({
    kind: z.literal("peers"),
    you: z.number(),
    median: z.number(),
    days: z.number(),
    homes: z.number(),
  }),
  z.object({
    kind: z.literal("standby"),
    watts: z.array(z.number()),
    kwh: z.number(),
    vnd: z.number().nullable(),
  }),
  z.object({
    kind: z.literal("links"),
    links: z.array(
      z.object({
        key: z.enum(["devices", "bill", "statistics", "settings", "alerts"]),
        href: z.string(),
      })
    ),
  }),
  /** A text2sql result: drawn as `type`, or a table (`columns`, `rows`) when it cannot be drawn as is. */
  z.object({
    kind: z.literal("chart"),
    type: z.enum(["line", "area", "bar", "donut", "kpi", "table"]),
    title: z.string().nullable(),
    labels: z.array(z.string()),
    series: z.array(
      z.object({
        label: z.string(),
        unit: z.string().nullable(),
        values: z.array(z.number().nullable()),
      })
    ),
    columns: z.array(z.string()),
    rows: z.array(z.array(z.union([z.string(), z.number(), z.null()]))),
  }),
  /** An alert Wappi just saved; its card links to the row on the alerts page. `ends_at` stays ISO. */
  z.object({
    kind: z.literal("watch"),
    id: z.string(),
    label: z.string(),
    op: z.enum(["gt", "lt"]),
    threshold: z.number(),
    unit: z.string(),
    value: z.number().nullable(),
    ends_at: z.iso.datetime({ offset: true }),
    /** Set on load when the alerts page lists the watch as over (fired, expired, cancelled). */
    ended: z.boolean().optional(),
  }),
  /** The plan running now; `id` opens its record. `verdict` stays a string: a word this client lacks only loses its badge. */
  z.object({
    kind: z.literal("plan_progress"),
    id: z.string(),
    days_measured: z.number(),
    days_left: z.number(),
    saved_kwh: z.number(),
    saved_vnd: z.number().nullable(),
    verdict: z.string(),
    target_kwh: z.number(),
  }),
])
export type Widget = z.infer<typeof WidgetSchema>

/** Widgets one by one: one the client cannot read is dropped, never the whole answer. */
const WidgetsSchema = z.array(z.unknown()).transform((items) =>
  items.flatMap((item) => {
    const parsed = WidgetSchema.safeParse(item)
    if (parsed.success) return [parsed.data]
    console.warn(
      "copilot widget dropped",
      (item as { kind?: unknown } | null)?.kind,
      parsed.error.issues
    )
    return []
  })
)

// What Wappi proposes to do in the app (wattprint_common.actions): the card renders `preview`, which the
// server computed, never the model's words.

const TargetSchema = z.object({
  key: z.string(),
  params: z.record(z.string(), z.unknown()).default({}),
})

const ACTION_STATUSES = [
  "proposed",
  "executing",
  "succeeded",
  "failed",
  "cancelled",
  "expired",
  "undone",
] as const
export type ActionStatus = (typeof ACTION_STATUSES)[number]

export const ActionSchema = z.object({
  id: z.string(),
  kind: z.string(),
  status: z.enum(ACTION_STATUSES),
  preview: z.record(z.string(), z.unknown()),
  expires_at: z.iso.datetime({ offset: true }).transform((v) => Date.parse(v)),
  result: z.record(z.string(), z.unknown()).nullish(),
  undo: z.record(z.string(), z.unknown()).nullish(),
  target: TargetSchema.nullish(),
  error: z.string().nullish(),
  provenance: z.record(z.string(), z.unknown()).nullish(),
})
export type Action = z.infer<typeof ActionSchema>

/** Body of confirm, cancel and undo. */
export const ActionResultSchema = z.object({
  id: z.string(),
  status: z.enum(ACTION_STATUSES),
  result: z.record(z.string(), z.unknown()).nullish(),
  undo: z.record(z.string(), z.unknown()).nullish(),
  target: TargetSchema.nullish(),
  error: z.string().nullish(),
  /** A new proposal the result offers (after start_plan: a budget alert); one this client cannot read is dropped. */
  follow_up: ActionSchema.nullish().catch(undefined),
})
export type ActionResult = z.infer<typeof ActionResultSchema>

/** A change only this client can make: open a page, switch the theme or the language. */
export const UiCommandSchema = z.object({
  id: z.string(),
  kind: z.enum(["navigate", "set_theme", "set_language"]),
  target: TargetSchema.nullish(),
  value: z.string().nullish(),
  auto: z.boolean().default(false),
})
export type UiCommand = z.infer<typeof UiCommandSchema>

/** Items one by one, like widgets: one this client cannot read is dropped, never the whole answer. */
const tolerant = <T extends z.ZodType>(item: T) =>
  z
    .array(z.unknown())
    .nullish()
    .transform((items): z.output<T>[] =>
      (items ?? []).flatMap((x) => {
        const parsed = item.safeParse(x)
        return parsed.success ? [parsed.data] : []
      })
    )

/** What left WattPrint for one answer: party and data ids, and how fine the home's figures were. */
const SentSchema = z.object({
  parties: z.array(z.string()),
  data: z.array(z.string()),
  detail: z.enum(["daily", "hourly"]).nullable(),
})
export type Sent = z.infer<typeof SentSchema>

const ReplySchema = z.object({
  intent: z.string(),
  tier: DataTierSchema,
  steps: z.array(StepSchema),
  /** The read-only query behind the figures (text2sql), shown for transparency. */
  sql: z.string().nullable(),
  /** The answer; `[n]` cites `sources[n - 1]`. */
  text: z.string(),
  sources: z.array(SourceSchema),
  widgets: WidgetsSchema,
  followUps: z.array(z.string()),
  /** Absent on answers stored before the backend recorded it. */
  sent: SentSchema.nullish(),
  /** Absent on answers stored before actions existed. */
  actions: tolerant(ActionSchema),
  ui_commands: tolerant(UiCommandSchema),
})
export type Reply = z.infer<typeof ReplySchema>

const timestamp = z.iso
  .datetime({ offset: true })
  .transform((v) => Date.parse(v))

export const ConversationSummarySchema = z.object({
  id: z.string(),
  title: z.string().nullable(),
  pinned: z.boolean(),
  updated_at: timestamp,
})

export const ConversationSchema = ConversationSummarySchema.extend({
  messages: z.array(
    z.object({
      id: z.string(),
      role: z.enum(["user", "assistant"]),
      content: z.string(),
      reply: ReplySchema.nullable(),
      feedback: z.enum(["up", "down"]).nullable(),
      created_at: timestamp,
    })
  ),
})

/** One purpose the user agrees to before data leaves WattPrint. */
export const ConsentSchema = z.object({
  purpose: z.enum(["wappi", "voice", "email"]),
  granted: z.boolean(),
})
export type Purpose = z.infer<typeof ConsentSchema>["purpose"]

/** POST /copilot/voice/classify-reply: what a spoken reply means for one card. */
export const ReplyVerdictSchema = z.object({
  label: z.enum(["confirm", "cancel", "modify", "unclear", "needs_tap"]),
  confidence: z.number(),
  modify_hint: z.string().nullish(),
})

export const TranscriptSchema = z.object({
  text: z.string(),
  language: z.string().nullable(),
  duration: z.number().nullable(),
})

/** POST /copilot/chat's server-sent events. */
export const ChatEventSchema = z.discriminatedUnion("event", [
  z.object({
    event: z.literal("meta"),
    data: z.object({ conversation_id: z.string(), message_id: z.string() }),
  }),
  z.object({ event: z.literal("step"), data: StepSchema }),
  z.object({ event: z.literal("token"), data: z.object({ text: z.string() }) }),
  z.object({
    event: z.literal("done"),
    data: z.object({ message_id: z.string(), reply: ReplySchema }),
  }),
  z.object({ event: z.literal("action_proposal"), data: ActionSchema }),
  z.object({ event: z.literal("ui_command"), data: UiCommandSchema }),
  z.object({
    event: z.literal("error"),
    data: z.object({
      code: z.string(),
      message: z.string(),
      reply: ReplySchema.nullable(),
    }),
  }),
])
export type ChatEvent = z.infer<typeof ChatEventSchema>

// Client state of the chat.

export type Phase =
  "thinking" | "working" | "streaming" | "done" | "stopped" | "error"

export type Message =
  | { id: string; role: "user"; text: string }
  | {
      id: string
      role: "assistant"
      phase: Phase
      /** The tool steps so far, then the reply's. */
      steps: Step[]
      /** The words so far, then the reply's text. */
      text: string
      /** Set once the answer is done (stored), or with what the tools found before an error. */
      reply?: Reply
      /** Why there is no answer: the backend's error code. */
      error?: string
      feedback: "up" | "down" | null
      /** What Wappi proposed to do: live from the stream, then the reply's. */
      actions?: Action[]
      /** What this client does for it (open a page, theme, language). */
      uiCommands?: UiCommand[]
      /** True for an answer that just streamed here: its automatic commands run once, a stored one never. */
      fresh?: boolean
      startedAt?: number
      duration?: number
    }

export type Thread = {
  id: string
  title?: string
  updatedAt: number
  pinned?: boolean
  /** Undefined until the conversation is opened and fetched. */
  messages?: Message[]
  /** Its messages could not be fetched. */
  failed?: boolean
}

type Conversation = z.infer<typeof ConversationSchema>

/** A stored conversation as the chat shows it. */
export function toMessages(
  c: Conversation,
  watches: { id: string; status: string }[] = []
): Message[] {
  // A watch the list does not hold (newer than it, or past its 50 rows) stays shown as live.
  const ended = new Set(
    watches
      .filter((w) => w.status !== "active" && w.status !== "broken")
      .map((w) => w.id)
  )
  const withStatus = (reply: Reply): Reply => ({
    ...reply,
    widgets: reply.widgets.map((w) =>
      w.kind === "watch" && ended.has(w.id) ? { ...w, ended: true } : w
    ),
  })
  return c.messages.map((m) =>
    m.role === "user"
      ? { id: m.id, role: "user", text: m.content }
      : {
          id: m.id,
          role: "assistant",
          phase: "done",
          steps: m.reply?.steps ?? [],
          text: m.content,
          reply: m.reply ? withStatus(m.reply) : undefined,
          actions: m.reply?.actions,
          uiCommands: m.reply?.ui_commands,
          feedback: m.feedback,
        }
  )
}
