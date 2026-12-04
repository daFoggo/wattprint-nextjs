"use client"

import { useState } from "react"
import { useFormStatus } from "react-dom"

import {
  Button,
  type ButtonProps,
  type ButtonSize,
} from "@workspace/ui/components/hairline/button"

import { trackPending } from "./pending"

// An icon-only button has no text, so it must be named.
type Named =
  | { size: "icon"; "aria-label": string; children?: React.ReactNode }
  // A string: while pending, Hairline replaces the content with a text label.
  | { size?: Exclude<ButtonSize, "icon">; children: string }

export type PendingButtonProps = Omit<
  ButtonProps,
  "size" | "children" | "onClick"
> &
  Named & {
    /** Return the promise and the button shows it. */
    onClick?: (event: React.MouseEvent<HTMLButtonElement>) => unknown
  }

/**
 * Hairline `Button` that knows when it is busy: while the promise `onClick` returns is open, or, for a submit
 * button, while its form's action runs. `loading` adds a state kept elsewhere (`useTransition`).
 * The label stays; pass `statusLabels.pending` to change it.
 */
export function PendingButton({
  onClick,
  loading,
  statusLabels,
  children,
  ...props
}: PendingButtonProps) {
  const [running, setRunning] = useState(false)
  const form = useFormStatus()
  const label = typeof children === "string" ? children : undefined
  return (
    <Button
      {...props}
      loading={
        loading || running || (props.type === "submit" && form.pending)
      }
      statusLabels={{ pending: label, ...statusLabels }}
      onClick={
        onClick &&
        ((event) => void trackPending(onClick(event), setRunning))
      }
    >
      {children}
    </Button>
  )
}
