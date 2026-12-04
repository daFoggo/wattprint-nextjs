/** Marks pending while `result` is a promise. Rejections pass through (Next reads a redirect from one). */
export function trackPending(
  result: unknown,
  setPending: (pending: boolean) => void
): Promise<void> | undefined {
  if (typeof (result as PromiseLike<unknown> | undefined)?.then !== "function")
    return
  setPending(true)
  return Promise.resolve(result as PromiseLike<unknown>)
    .then(() => {})
    .finally(() => setPending(false))
}
