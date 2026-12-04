import type { ClassKey } from "keycloakify/login"

import { linkButton } from "@workspace/ui-patterns/link-button"

/**
 * Tailwind for the pages keycloakify renders itself (error, info, expired link, update password, account linking,
 * OTP...), so they match the custom login page without ejecting each one. Patternfly is off (doUseDefaultCss=false).
 */
const input =
  "h-9 min-w-0 w-full rounded-xl bg-background px-3 text-sm text-foreground shadow-[inset_0_0_0_1px_var(--border)] outline-none transition-shadow focus-visible:shadow-[inset_0_0_0_1px_var(--ring)] aria-invalid:shadow-[inset_0_0_0_1px_var(--color-red-500)]"

export const classes = {
  kcFormClass: "flex flex-col gap-4",
  kcFormGroupClass: "flex flex-col gap-1.5",
  kcLabelWrapperClass: "",
  kcLabelClass: "text-sm font-medium",
  kcInputWrapperClass: "",
  kcInputClass: input,
  kcTextareaClass: input,
  kcInputGroup: "flex items-center gap-2",
  // Keycloakify sets aria-label (showPassword/hidePassword) on this button; styles.css draws the eye icon.
  kcFormPasswordVisibilityButtonClass:
    "inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-xl text-muted-foreground ring-1 ring-border ring-inset transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:outline-none",
  kcFormPasswordVisibilityIconShow: "kc-eye",
  kcFormPasswordVisibilityIconHide: "kc-eye-off",
  kcInputErrorMessageClass: "text-sm text-red-600 dark:text-red-400",
  kcInputHelperTextBeforeClass: "text-xs text-muted-foreground",
  kcInputHelperTextAfterClass: "text-xs text-muted-foreground",
  kcFormOptionsClass: "text-sm",
  kcFormOptionsWrapperClass:
    "text-sm text-muted-foreground [&_a]:underline [&_a]:underline-offset-4 hover:[&_a]:text-foreground",
  kcFormSettingClass: "flex items-center justify-between gap-3",
  kcFormButtonsClass: "flex flex-col gap-3 pt-2",
  kcButtonClass: linkButton({
    variant: "outline",
    size: "md",
    // Keycloakify disables submit until the form is valid (e.g. password policy): show it.
    className: "disabled:pointer-events-none disabled:opacity-50",
  }),
  kcButtonPrimaryClass:
    "bg-primary text-primary-foreground ring-0 hover:bg-primary/90",
  kcButtonDefaultClass:
    "bg-transparent text-muted-foreground ring-0 hover:bg-accent hover:text-foreground",
  kcButtonBlockClass: "w-full",
  kcButtonLargeClass: "",
  kcCheckboxInputClass: "mr-2 size-4 align-middle accent-primary",
  kcInputClassCheckbox: "flex items-center gap-2",
  kcInputClassCheckboxInput: "size-4 accent-primary",
  kcInputClassCheckboxLabel: "text-sm",
  kcInputClassRadio: "flex items-center gap-2",
  kcInputClassRadioInput: "size-4 accent-primary",
  kcInputClassRadioLabel: "text-sm",
  kcSrOnlyClass: "sr-only",
} satisfies { [key in ClassKey]?: string }
