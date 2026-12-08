import { ThreadSkeleton } from "@/features/copilot/components/copilot-skeleton"

/** Wappi's full page: the page's own column, its plate, and the empty thread. */
export default function Loading() {
  return (
    <main className="flex h-svh min-w-0 flex-1 flex-col gap-3 p-2 md:pl-0">
      <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-3xl border bg-background">
        <ThreadSkeleton wide />
      </section>
    </main>
  )
}
