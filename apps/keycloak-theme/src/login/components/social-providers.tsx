import { kcSanitize } from "keycloakify/lib/kcSanitize"

import { Google } from "@workspace/ui/components/ui/svgs/google"
import { linkButton } from "@workspace/ui-patterns/link-button"

import type { I18n } from "../i18n"
import type { KcContext } from "../KcContext"

type Provider = NonNullable<
  NonNullable<
    Extract<KcContext, { pageId: "login.ftl" }>["social"]
  >["providers"]
>[number]

/** One button per identity provider (today: Google), matching the dashboard sign-in order (social first, then email). */
export function SocialProviders({
  providers,
  i18n,
  showDivider = true,
}: {
  providers: Provider[] | undefined
  i18n: I18n
  showDivider?: boolean
}) {
  if (!providers?.length) return null
  return (
    <div className="flex flex-col gap-4">
      {providers.map((p) => (
        <a
          key={p.alias}
          id={`social-${p.alias}`}
          href={p.loginUrl}
          className={linkButton({
            variant: "outline",
            size: "md",
            className: "w-full",
          })}
        >
          {p.alias === "google" ? (
            <Google aria-hidden className="size-4 shrink-0" />
          ) : null}
          {p.alias === "google" ? (
            i18n.msg("continueWithGoogle")
          ) : (
            <span
              // The provider's display name from the realm, sanitized by keycloakify.
              dangerouslySetInnerHTML={{ __html: kcSanitize(p.displayName) }}
            />
          )}
        </a>
      ))}
      {showDivider ? (
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="h-px flex-1 bg-border" />
          {i18n.msg("orContinueWith")}
          <span className="h-px flex-1 bg-border" />
        </div>
      ) : null}
    </div>
  )
}
