import { PageHeadSkeleton } from "@/components/shared/page-head-skeleton"
import { TileSkeleton } from "@/components/shared/tile-skeleton"

export default function Loading() {
  return (
    <>
      <PageHeadSkeleton />
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
        <TileSkeleton height={63} mobile={76} className="lg:col-span-7" />
        <TileSkeleton height={512} mobile={535} className="lg:col-span-5" />
      </div>
    </>
  )
}
