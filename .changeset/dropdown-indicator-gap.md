---
"@eluan/core": patch
---

DropdownMenuCheckboxItem and DropdownMenuRadioItem keep a `--spacing-sm` gap between the label and the checkbox or radio indicator, the same gap a plain item puts between its icon, label and shortcut. A long label at the menu's minimum width no longer touches the indicator.
