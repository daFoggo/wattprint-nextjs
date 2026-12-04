import { cn } from "@workspace/ui/lib/utils"

/**
 * A hand-made dashboard tile in the shell of the Hairline cards beside it (design system §8, "Dashboard tiles are
 * Hairline cards"): `rounded-3xl border bg-background`, their padding, and their header (title, a muted line, an action).
 */
export function Tile({
  title,
  description,
  action,
  className,
  side,
  children,
}: {
  title: string
  description?: React.ReactNode
  action?: React.ReactNode
  className?: string
  /** Settings pages: the header stands left of the content when wide, like Hairline's SettingsForm sections. */
  side?: boolean
  children: React.ReactNode
}) {
  const header = (
    <header
      className={cn(
        "flex flex-wrap items-start justify-between gap-3",
        side && "@xl:w-45 @xl:shrink-0 @xl:flex-col @xl:justify-start"
      )}
    >
      <div className="flex min-w-0 flex-col gap-0.5">
        <h2 className="text-sm font-medium">{title}</h2>
        {description ? (
          <p className="text-xs text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {action}
    </header>
  )
  return (
    <section
      className={cn(
        "flex min-w-0 flex-col gap-5 rounded-3xl border bg-background p-4 md:p-5",
        side && "@container",
        className
      )}
    >
      {side ? (
        // The columns of Hairline's SettingsForm, which stands between these tiles on the Home tab.
        <div className="flex min-w-0 flex-col gap-4 @xl:flex-row @xl:gap-8">
          {header}
          <div className="flex min-w-0 flex-1 flex-col gap-5">{children}</div>
        </div>
      ) : (
        <>
          {header}
          {children}
        </>
      )}
    </section>
  )
}
