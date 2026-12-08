import { PageHeadSkeleton } from "@/components/shared/page-head-skeleton"
import { TileSkeleton } from "@/components/shared/tile-skeleton"

/** Same sizes as the page's SKELETON table (page.tsx). */
export default function Loading() {
  return (
    <>
      <PageHeadSkeleton />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <TileSkeleton height={298} mobile={618} className="lg:col-span-7" />
        <TileSkeleton height={298} mobile={174} className="lg:col-span-5" />
        <TileSkeleton height={206} mobile={254} className="lg:col-span-12" />
        <TileSkeleton height={287} mobile={267} className="lg:col-span-6" />
        <TileSkeleton height={287} mobile={214} className="lg:col-span-6" />
        <TileSkeleton height={386} mobile={310} className="lg:col-span-8" />
        <TileSkeleton height={386} mobile={378} className="lg:col-span-4" />
      </div>
    </>
  )
}
