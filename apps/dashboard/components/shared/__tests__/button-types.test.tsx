import { it } from "vitest"

import { IntentButton } from "../intent-button"

// `tsc` is the test: the line under @ts-expect-error must not compile.
const label = "Remove"

it("icon-only buttons require aria-label (type check)", () => {
  // @ts-expect-error missing aria-label
  void (<IntentButton intent="remove" size="icon" />)
  void (<IntentButton intent="remove" size="icon" aria-label={label} />)
})
