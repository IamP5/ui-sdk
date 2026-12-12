// @vitest-environment jsdom
import { afterEach, expect, test, vi } from "vitest"
import { checkbox } from "../src/components/checkbox/checkbox"
import { popover } from "../src/components/popover/popover"
import { bind } from "../src/foundation/kernel/part"
import { createAgent } from "../src/page/agent/agent"

// Browsers reflect `inert` to the attribute, which a modal sets on the page
// behind it. jsdom doesn't.
Object.defineProperty(HTMLElement.prototype, "inert", {
  configurable: true,
  get(this: HTMLElement) {
    return this.hasAttribute("inert")
  },
  set(this: HTMLElement, value: boolean) {
    this.toggleAttribute("inert", value)
  },
})
HTMLElement.prototype.showPopover ??= function () {}
HTMLElement.prototype.hidePopover ??= function () {}

let cleanups: (() => void)[] = []
afterEach(() => {
  cleanups.forEach((cleanup) => cleanup())
  cleanups = []
  document.body.innerHTML = ""
  vi.useRealTimers()
})

function mount(drawAfter?: number) {
  const main = document.body.appendChild(document.createElement("main"))
  const terms = checkbox({ id: "terms" })
  const label = main.appendChild(document.createElement("label"))
  const box = label.appendChild(document.createElement("button"))
  label.append("Accept the terms")
  const trigger = main.appendChild(document.createElement("button"))
  trigger.textContent = "Share"
  const content = Object.assign(document.createElement("div"), {
    getAnimations: () => [],
  })
  content.setAttribute("aria-label", "Share settings")
  // Like a framework that draws the content a while after its state opens.
  const share = popover({
    id: "share",
    modal: true,
    onOpenChange: (open) => {
      if (open && drawAfter !== undefined) {
        setTimeout(() => {
          document.body.append(content)
          cleanups.push(bind(share.part("content"), content))
        }, drawAfter)
      }
    },
  })
  cleanups.push(
    bind(terms.part("root"), box),
    bind(share.part("trigger"), trigger),
    () => [terms, share].forEach((instance) => instance.destroy())
  )
  return terms
}

const steps = [
  { ref: "Share", action: "setOpen", args: [true] },
  { ref: "Accept the terms", action: "setChecked", args: [true] },
]

test("a step after one that opens a modal waits until it's drawn and the page behind it is inert", async () => {
  vi.useFakeTimers()
  const terms = mount(300)
  const outcome = createAgent().act({ steps })
  await vi.advanceTimersByTimeAsync(2000)
  expect((await outcome).error?.message).toMatch(/is behind/)
  expect(terms.get().checked).toBe(false)
})

test("a step after one that opens a modal that never draws doesn't run", async () => {
  vi.useFakeTimers()
  const terms = mount()
  const outcome = createAgent().act({ steps })
  await vi.advanceTimersByTimeAsync(6000)
  expect((await outcome).error?.message).toMatch(/not on the page yet/)
  expect(terms.get().checked).toBe(false)
})
