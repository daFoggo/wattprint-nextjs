import { PageHeadSkeleton } from "@/components/shared/page-head-skeleton"
import { TileSkeleton } from "@/components/shared/tile-skeleton"

export default function Loading() {
  return (
    <>
      <PageHeadSkeleton />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <TileSkeleton height={313} mobile={412} className="lg:col-span-12" />
        <TileSkeleton height={410} mobile={420} className="lg:col-span-7" />
        <TileSkeleton height={410} mobile={402} className="lg:col-span-5" />
      </div>
    </>
  )
}
