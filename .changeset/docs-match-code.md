---
"@eluan/core": patch
---

Prop docs match what the components do. `Typography`'s `size` reads the `--font-size-*` aliases, which are the same in every density; it no longer claims to follow `data-spacing`. `Button`'s `shape` has no visible effect, since every button is already a capsule; it stays for compatibility.
