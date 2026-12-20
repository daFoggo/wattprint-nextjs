import { Suspense } from "react"
import { Skeleton } from "@workspace/ui/components/hairline/skeleton"

import { MainHeaderStart } from "@/components/layout/header/main-header-start"
import { Stagger } from "@/components/shared/stagger"
import { CopilotToggle } from "@/features/copilot/components/copilot-entry"

import { HeaderInbox } from "../_components/session-nav"

/** The main column of the dashboard's pages: no header bar, the breadcrumb sits just above the page head and the page
 * scrolls with the document. Wappi's page has its own column ((chat)). */
export default function PagesLayout({
  children,
  crumbs,
}: {
  children: React.ReactNode
  crumbs: React.ReactNode
}) {
  return (
    <main className="flex min-w-0 flex-1 flex-col gap-3 px-4 pt-4 pb-14 sm:px-8 md:pt-8">
      <MainHeaderStart>
        <Suspense fallback={<Skeleton width={160} height={18} />}>
          {crumbs}
        </Suspense>
        {/* A box for ml-auto: the toggle's tooltip wraps the button. */}
        <div className="ml-auto flex shrink-0 items-center gap-1">
          <HeaderInbox />
          <Suspense fallback={null}>
            <CopilotToggle />
          </Suspense>
        </div>
      </MainHeaderStart>
      <Stagger className="flex flex-col gap-8">{children}</Stagger>
    </main>
  )
}
