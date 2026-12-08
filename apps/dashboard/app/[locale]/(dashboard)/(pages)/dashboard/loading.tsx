import { PageHeadSkeleton } from "@/components/shared/page-head-skeleton"
import { TileSkeleton } from "@/components/shared/tile-skeleton"

/** The overview's bento (same sizes as page.tsx's fallbacks); every section below has a loading.tsx of its own. */
export default function Loading() {
  return (
    <>
      <PageHeadSkeleton />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <TileSkeleton
          className="lg:order-2 lg:col-span-5"
          height={310}
          mobile={244}
        />
        <div className="grid grid-cols-1 gap-4 lg:order-1 lg:col-span-12 lg:grid-cols-12">
          <TileSkeleton className="lg:col-span-4" height={507} mobile={525} />
          <TileSkeleton className="lg:col-span-8" height={507} mobile={429} />
        </div>
        <TileSkeleton
          className="lg:order-3 lg:col-span-7"
          height={310}
          mobile={357}
        />
      </div>
    </>
  )
}
