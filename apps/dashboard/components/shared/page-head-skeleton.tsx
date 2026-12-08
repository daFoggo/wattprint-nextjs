import { Skeleton } from "@workspace/ui/components/hairline/skeleton"

/** PageHead's title and description at their line heights (loading.tsx files; the page itself is not there yet). */
export function PageHeadSkeleton() {
  return (
    <div aria-hidden className="flex flex-col gap-2">
      <Skeleton width={240} height={36} />
      <div className="flex h-6 items-center">
        <Skeleton width={360} height={14} />
      </div>
    </div>
  )
}
