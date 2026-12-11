import type { Metadata } from "next"
import { Suspense } from "react"
import { useTranslations } from "next-intl"
import { getTranslations } from "next-intl/server"

import { FORGOT_PASSWORD_PATH } from "@/config/routes"
import { FormError } from "@/features/auth/components/form-error"
import { EmailSignInButton } from "@/features/auth/components/email-sign-in-button"
import { GoogleSignInButton } from "@/features/auth/components/google-sign-in-button"
import {
  DemoHomesButton,
  DemoHomesDialog,
} from "@/features/auth/components/demo-homes-dialog"
import { getDemoHomes } from "@/features/auth/queries"
import { Link } from "@/i18n/navigation"

import {
  startDemoAction,
  signInWithEmailAction,
  signInWithGoogleAction,
} from "@/features/auth/actions"

import {
  AuthAside,
  AuthBody,
  AuthHeader,
  AuthHeading,
  AuthMain,
} from "../_components/auth-frame"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("auth.signIn")
  // A sign-in form has nothing to rank; the landing is the page to index.
  return { title: t("metaTitle"), robots: { index: false, follow: true } }
}

async function OAuthError({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const { error } = await searchParams
  if (!error) return null
  const t = await getTranslations("auth.signIn")
  return <FormError message={t("failed")} />
}

/** Only when the backend has a seeded demo home (it reads the database, so it streams in). */
async function DemoHomes() {
  const homes = await getDemoHomes()
  if (homes.length === 0) return null
  return <DemoHomesDialog homes={homes} action={startDemoAction} />
}

export default function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const t = useTranslations("auth.signIn")
  return (
    <>
      <AuthAside title={t("pitchTitle")}>{t("pitchBody")}</AuthAside>
      <AuthMain>
        <AuthHeader />
        <AuthBody>
          <AuthHeading title={t("title")}>{t("subtitle")}</AuthHeading>
          <div className="flex flex-col gap-4">
            <Suspense>
              <OAuthError searchParams={searchParams} />
            </Suspense>
            <GoogleSignInButton action={signInWithGoogleAction} />
            <div className="flex flex-col gap-2">
              <EmailSignInButton action={signInWithEmailAction} />
              <div className="text-right">
                <Link
                  href={FORGOT_PASSWORD_PATH}
                  className="text-xs text-muted-foreground underline underline-offset-4 transition-colors duration-150 hover:text-foreground"
                >
                  {t("forgot")}
                </Link>
              </div>
            </div>
            <Suspense fallback={<DemoHomesButton />}>
              <DemoHomes />
            </Suspense>
          </div>
        </AuthBody>
      </AuthMain>
    </>
  )
}
