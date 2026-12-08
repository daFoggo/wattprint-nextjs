import { PageHeadSkeleton } from "@/components/shared/page-head-skeleton"
import { DeviceListSkeleton } from "@/features/energy/components/skeletons"

export default function Loading() {
  return (
    <>
      <PageHeadSkeleton />
      <DeviceListSkeleton />
    </>
  )
}
