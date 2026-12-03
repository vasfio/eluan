---
"@eluan/tokens": patch
"@eluan/core": patch
"@eluan/theme-generator": patch
---

Tinted greys keep their tint where two of them are mixed. The tokens mixed colours with `color-mix(in oklch, …)`, and a browser drops the hue of a low-chroma colour given as hex in that space, so a generated theme's dark hairlines, dim surfaces and quiet fills drifted toward pink. Every mix is now `color-mix(in oklab, …)`, and the generator resolves mixes the same way. The built-in theme looks the same.
