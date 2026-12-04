import { IconMail } from "@tabler/icons-react"
import { useTranslations } from "next-intl"

import { PendingButton } from "@workspace/ui-patterns/pending-button"

/** Email + password: the Server Action opens Keycloak's login page (WattPrint theme, apps/keycloak-theme). */
export function EmailSignInButton({ action }: { action: () => Promise<void> }) {
  const t = useTranslations("auth.signIn")
  return (
    <form action={action}>
      <PendingButton
        type="submit"
        className="w-full"
        icon={<IconMail aria-hidden className="size-full" />}
      >
        {t("email")}
      </PendingButton>
    </form>
  )
}
