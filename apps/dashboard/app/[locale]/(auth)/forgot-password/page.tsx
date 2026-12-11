import type { Metadata } from "next"
import { useTranslations } from "next-intl"
import { getTranslations } from "next-intl/server"

import { forgotPasswordAction } from "@/features/auth/actions"
import { ForgotPasswordForm } from "@/features/auth/components/forgot-password-form"

import {
  AuthAside,
  AuthBody,
  AuthHeader,
  AuthHeading,
  AuthMain,
} from "../_components/auth-frame"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("auth.forgotPassword")
  return { title: t("metaTitle"), robots: { index: false, follow: true } }
}

export default function ForgotPasswordPage() {
  const t = useTranslations("auth.forgotPassword")
  const tSignIn = useTranslations("auth.signIn")
  return (
    <>
      <AuthAside title={tSignIn("pitchTitle")}>
        {tSignIn("pitchBody")}
      </AuthAside>
      <AuthMain>
        <AuthHeader />
        <AuthBody>
          <AuthHeading title={t("title")}>{t("subtitle")}</AuthHeading>
          <ForgotPasswordForm action={forgotPasswordAction} />
        </AuthBody>
      </AuthMain>
    </>
  )
}
