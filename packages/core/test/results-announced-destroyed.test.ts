import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import { autocomplete } from "../src/components/autocomplete/autocomplete"
import { combobox } from "../src/components/combobox/combobox"
import { command } from "../src/components/command/command"
import { select } from "../src/components/select/select"
import { selectSearch } from "../src/components/select/select-parts"
import { setAnnouncer } from "../src/foundation/platform/announce"

const announcements: string[] = []
beforeEach(() => {
  vi.useFakeTimers()
  setAnnouncer((text) => announcements.push(text))
})
afterEach(() => {
  announcements.length = 0
  setAnnouncer(undefined)
  vi.useRealTimers()
})

const items = ["new-file", "new-folder", "print"]
const options = { id: "s", items, defaultOpen: true }

const searches = {
  command() {
    const instance = command({
      id: "s",
      items: items.map((value) => ({ value, label: value })),
    })
    instance.api.setQuery("new")
    return instance
  },
  combobox() {
    const instance = combobox(options)
    instance.api.setQuery("new")
    return instance
  },
  autocomplete() {
    const instance = autocomplete(options)
    instance.api.setValue("new")
    return instance
  },
  select() {
    const instance = select(options)
    instance.use(selectSearch)
    instance.api.internal.store.set({ searchable: true })
    instance.api.setQuery("new")
    return instance
  },
}

describe.each(Object.entries(searches))("a searched %s", (_, search) => {
  test("says how many items match once typing pauses", () => {
    search()
    vi.advanceTimersByTime(1000)
    expect(announcements).toEqual(["2 results"])
  })

  test("says nothing once it leaves the page", () => {
    const instance = search()
    vi.advanceTimersByTime(50)
    instance.destroy()
    vi.advanceTimersByTime(1000)
    expect(announcements).toEqual([])
  })
})
