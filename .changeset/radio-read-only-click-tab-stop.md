---
"@ui-sdk/core": patch
---

Radio: after a click on an unchecked radio in a `readOnly` group, Tab and Shift+Tab now leave the group, where they could stop on the checked radio first. The same goes for Tabs and other groups whose tab stop returns to the selected item, when a click focuses an item without selecting it, like one whose change is cancelled.
