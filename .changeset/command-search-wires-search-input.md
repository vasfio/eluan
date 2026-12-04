---
"@eluan/core": patch
---

`CommandSearch` now behaves like `SearchInput`. It dropped `onValueChange`, so a controlled `value` made the field read-only, and `onSearch`, `onClear`, `loading`, `showClearButton`, `searchOnEnter` and `debounceMs` did nothing. It now shares SearchInput's implementation: controlled and uncontrolled use both work, Enter runs `onSearch`, Escape clears. The ⌘ hint shows while the field is empty; once it has a value the clear button (or the spinner while `loading`) takes its place.
