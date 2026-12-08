import { PageHeadSkeleton } from "@/components/shared/page-head-skeleton"
import { TileSkeleton } from "@/components/shared/tile-skeleton"

/** The plan, its history and a past plan: one tile under the head. */
export default function Loading() {
  return (
    <>
      <PageHeadSkeleton />
      <TileSkeleton height={286} mobile={445} />
    </>
  )
}
