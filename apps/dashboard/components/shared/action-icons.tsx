// No "use client": Server Components render these in links.
import {
  IconArrowLeft,
  IconDownload,
  IconExternalLink,
  IconLogout,
  IconPlus,
  IconRefresh,
  IconSettings,
  IconTrash,
  IconUserPlus,
} from "@tabler/icons-react"

/** One icon per familiar action. Links take theirs from here; buttons use `IntentButton`. */
export const actionIcons = {
  add: IconPlus,
  remove: IconTrash,
  download: IconDownload,
  external: IconExternalLink,
  signOut: IconLogout,
  settings: IconSettings,
  invite: IconUserPlus,
  back: IconArrowLeft,
  retry: IconRefresh,
}

export type Intent = keyof typeof actionIcons
