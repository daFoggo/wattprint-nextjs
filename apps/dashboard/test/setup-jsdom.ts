// jsdom has no matchMedia, Element.animate, observers or modal <dialog>; Hairline's motion needs them. Node tests skip this.
if (typeof window !== "undefined") {
  class Observer {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  Element.prototype.animate ??= (() => ({
    cancel() {},
    finished: Promise.resolve(),
  })) as unknown as typeof Element.prototype.animate
  globalThis.ResizeObserver ??= Observer
  globalThis.IntersectionObserver ??= Observer as never
  window.matchMedia ??= ((query: string) => ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia
  // Modal dialogs: only the open state matters to a test.
  HTMLDialogElement.prototype.showModal ??= function () {
    this.setAttribute("open", "")
  }
  HTMLDialogElement.prototype.close ??= function () {
    this.removeAttribute("open")
    this.dispatchEvent(new Event("close"))
  }
}
