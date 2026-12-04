---
"@eluan/core": patch
---

SheetContent stacks its children in a column instead of grid rows that shared the panel height. In a left or right sheet the header and body sit at the top and SheetFooter is pinned to the bottom, and a panel taller than the viewport scrolls. Top and bottom sheets stay as tall as their content.
