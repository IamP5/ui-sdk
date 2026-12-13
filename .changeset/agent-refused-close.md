---
"@ui-sdk/core": patch
---

An agent's `close` of the one Accordion section that must stay open fails the step instead of passing. So does a `closeAll` that closes nothing while a section is open, an `openAll` of an Accordion that opens one section at a time, and a `selectAll` of a Listbox that takes one value. A step that asks for what is already so still passes.
