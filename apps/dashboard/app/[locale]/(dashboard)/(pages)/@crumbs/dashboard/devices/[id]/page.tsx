import { Suspense } from "react"
import { Skeleton } from "@workspace/ui/components/hairline/skeleton"

import { DetailCrumbs } from "../../../../../_components/crumbs"

export default function DeviceCrumbPage({
  params,
}: PageProps<"/[locale]/dashboard/devices/[id]">) {
  return (
    <Suspense fallback={<Skeleton width={160} height={18} />}>
      <DetailCrumbs params={params} section="devices" />
    </Suspense>
  )
}
