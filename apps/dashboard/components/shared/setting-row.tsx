/** One setting: what it is (icon, name, one line) and its control. Rows sit in a `divide-y` list. */
export function SettingRow({
  icon: Icon,
  title,
  titleId,
  hint,
  children,
}: {
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>
  title: string
  /** For a control labelled by the row's name. */
  titleId?: string
  hint?: string
  children: React.ReactNode
}) {
  return (
    <li className="flex flex-wrap items-center gap-3 py-4 first:pt-0 last:pb-0">
      <Icon aria-hidden className="size-5 shrink-0 text-muted-foreground" />
      <div className="flex min-w-48 flex-1 flex-col gap-0.5">
        <h3 id={titleId} className="text-sm font-medium">
          {title}
        </h3>
        {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
      </div>
      {children}
    </li>
  )
}
