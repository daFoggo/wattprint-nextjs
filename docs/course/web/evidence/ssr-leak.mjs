// SSR state-leak experiment: two requests rendered on one server process, one module-level store vs one store per request.
// Run: node docs/course/web/evidence/ssr-leak.mjs   (from the repo root; resolves packages from apps/dashboard)
import { createRequire } from "node:module"
import { pathToFileURL } from "node:url"

const req = createRequire(new URL("../../../../apps/dashboard/package.json", import.meta.url))
const imp = (name) => import(pathToFileURL(req.resolve(name)).href)
const { createStore } = await imp("zustand/vanilla")
const { useStore } = await imp("zustand")
const React = req("react")
const { renderToString } = req("react-dom/server")

const make = () => createStore((set) => ({ threads: [], setThreads: (threads) => set({ threads }) }))
const Page = ({ store }) => {
  const threads = useStore(store, (s) => s.threads)
  return React.createElement("p", null, `threads: [${threads.join(",")}]`)
}
const render = (store) => renderToString(React.createElement(Page, { store }))
const tick = () => new Promise((r) => setTimeout(r, 0))

// A request writes its user's data, awaits I/O, then renders. Bob's request runs in between.
async function request(user, getStore) {
  getStore().getState().setThreads([`${user}-chat`])
  await tick()
  return render(getStore())
}

const shared = make() // what `const store = createStore(...)` at module level does
const leaky = await Promise.all([
  request("alice", () => shared),
  request("bob", () => shared),
])
// request() leaves the store untouched for a late reader: render a third visitor who wrote nothing.
const leakyThird = render(shared)

const perRequest = await Promise.all([
  (async () => { const s = make(); return request("alice", () => s) })(),
  (async () => { const s = make(); return request("bob", () => s) })(),
])
const freshThird = render(make())

console.log("module-level store: renderToString alice", leaky[0], "bob", leaky[1], "third", leakyThird)
console.log("module-level store: getState() read by the third visitor =", JSON.stringify(shared.getState().threads))
console.log("store per request:   renderToString alice", perRequest[0], "bob", perRequest[1], "third", freshThird)
console.log("store per request:   getState() read by the third visitor =", JSON.stringify(make().getState().threads))


