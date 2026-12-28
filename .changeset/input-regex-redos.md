---
"@eluan/core": patch
---

`EmailInput` and `NumberInput` no longer slow down on long pasted input. Both
checked the value with a pattern that could match the same text many ways, so
a long near-miss (tens of thousands of digits followed by a letter, or a long
`a@a.a.a…` string with a second `@`) took seconds to reject and froze the
page. `NumberInput` now uses a pattern with one way to match, and `EmailInput`
checks the address with index lookups. Each accepts and rejects exactly what it
did before.
