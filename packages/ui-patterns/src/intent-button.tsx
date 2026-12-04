"use client"

import type { ButtonVariant } from "@workspace/ui/components/hairline/button"

import { actionIcons, type Intent } from "./action-icons"
import { PendingButton, type PendingButtonProps } from "./pending-button"

const VARIANTS: Partial<Record<Intent, ButtonVariant>> = {
  remove: "destructive",
  back: "ghost",
}

/** `PendingButton` with the icon and default variant of a familiar action. Both can be overridden. */
export function IntentButton({
  intent,
  ...props
}: PendingButtonProps & { intent: Intent }) {
  const Icon = actionIcons[intent]
  // size-full: Hairline's icon slot already has the right size for each button size.
  const icon = <Icon aria-hidden className="size-full" />
  return (
    <PendingButton
      variant={VARIANTS[intent]}
      // An icon-only button draws `icon ?? children`, so the same prop serves both.
      icon={icon}
      {...props}
    />
  )
}
