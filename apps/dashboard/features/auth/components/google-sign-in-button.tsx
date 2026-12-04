import { useTranslations } from "next-intl"

import { PendingButton } from "@workspace/ui-patterns/pending-button"
import { Google } from "@workspace/ui/components/ui/svgs/google"

/**
 * Google, one click: the Server Action starts the Keycloak flow with `kc_idp_hint=google`.
 * Neutral (`outline`), not brand green: Google's multicolour mark belongs on a plain surface.
 */
export function GoogleSignInButton({
  action,
}: {
  action: () => Promise<void>
}) {
  const t = useTranslations("auth.signIn")
  return (
    <form action={action}>
      <PendingButton
        type="submit"
        variant="outline"
        className="w-full"
        icon={<Google aria-hidden className="size-full" />}
      >
        {t("google")}
      </PendingButton>
    </form>
  )
}
