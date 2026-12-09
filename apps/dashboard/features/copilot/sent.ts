/** The message key of a backend id: "home numbers" → "homeNumbers". */
export const sentKey = (id: string) =>
  id.replace(/ (\w)/g, (_, c: string) => c.toUpperCase())

/**
 * The `copilot.sent` key that words a logged id. A party this build does not know (an old row from a provider since
 * removed) reads as the former provider; an unknown kind of data has no key and is shown as it is: never hidden.
 */
export const sentLabelKey = (
  group: "parties" | "kinds",
  id: string,
  has: (key: string) => boolean
) => {
  const key = `${group}.${sentKey(id)}`
  if (has(key)) return key
  return group === "parties" ? "parties.former" : undefined
}
