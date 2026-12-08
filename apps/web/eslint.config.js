import {
  appImportBans,
  appSyntaxRule,
  designSyntaxRule,
} from "@workspace/eslint-config/design-system"
import { nextJsConfig } from "@workspace/eslint-config/next-js"

/** @type {import("eslint").Linter.Config[]} */
export default [
  ...nextJsConfig,
  {
    rules: {
      "no-restricted-syntax": appSyntaxRule,
      "no-restricted-imports": ["error", { paths: appImportBans }],
    },
  },
  {
    // global-error replaces the root layout: no messages provider there, so its text is inline (as in apps/dashboard).
    files: ["app/global-error.tsx"],
    rules: { "no-restricted-syntax": designSyntaxRule },
  },
]
