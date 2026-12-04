import { cn } from "@workspace/ui/lib/utils"

/** The one layout of error, not-found and forbidden: heading, one line, then the actions. */
export function StatusPage({
  as: Tag = "main",
  eyebrow,
  title,
  description,
  className,
  children,
}: {
  as?: "main" | "div"
  eyebrow?: string
  title: string
  description: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <Tag
      className={cn(
        "flex flex-col items-center justify-center gap-5 p-6 text-center",
        Tag === "main" && "min-h-svh",
        className
      )}
    >
      {eyebrow ? (
        <span className="text-xs font-medium tracking-widest uppercase">
          {eyebrow}
        </span>
      ) : null}
      <h1 className="text-4xl leading-tight font-medium tracking-tight max-sm:text-3xl">
        {title}
      </h1>
      <p className="max-w-md text-muted-foreground">{description}</p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        {children}
      </div>
    </Tag>
  )
}
