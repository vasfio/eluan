---
"@eluan/core": patch
---

`eluan check` no longer reports custom properties set to raw colours inside a `[data-theme-custom="…"]` rule, so a generated theme shipped as a static stylesheet yields no findings. Every selector in the rule's list has to name `[data-theme-custom`; `@media` and `@layer` around it, and nested `&[…]` rules inside it, are followed. Normal properties with a raw colour in that block, and custom properties with a raw colour in any other rule, are still reported.
