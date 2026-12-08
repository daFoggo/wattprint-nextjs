import { Skeleton } from "@workspace/ui/components/hairline/skeleton"

import { TileSkeleton } from "@/components/shared/tile-skeleton"

/** A device's page: its head, the figures strip, then the first row of tiles. */
export default function Loading() {
  return (
    <>
      <div aria-hidden className="flex items-center gap-3">
        <Skeleton shape="circle" width={48} />
        <Skeleton width={200} height={28} />
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Skeleton shape="block" height={96} className="lg:col-span-12" />
        <TileSkeleton height={379} className="lg:col-span-7" />
        <TileSkeleton height={379} className="lg:col-span-5" />
      </div>
    </>
  )
}
