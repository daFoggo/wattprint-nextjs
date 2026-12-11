import { fileURLToPath } from "node:url"

import { defineConfig } from "vitest/config"

export default defineConfig({
  // Same `@/*` alias as tsconfig.json.
  resolve: { alias: { "@": fileURLToPath(new URL(".", import.meta.url)) } },
  oxc: { jsx: { runtime: "automatic" } },
  test: {
    environment: "node",
    // The rewrites read it when `next.config.ts` is imported.
    env: { DASHBOARD_ORIGIN: "http://dashboard.internal:11092" },
  },
})
