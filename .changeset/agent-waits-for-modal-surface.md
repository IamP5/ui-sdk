---
"@ui-sdk/core": patch
---

An agent step after one that opens a modal waits until the modal is drawn and the page behind it is inert, so it can't reach what the modal covers while a busy page is still rendering it. A modal that is open and never drawn refuses the step.
