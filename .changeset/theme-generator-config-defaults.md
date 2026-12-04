---
"@eluan/theme-generator": patch
---

`minContrast` and `neutralTintRatio` are optional in `generateTheme`, defaulting to 4.5 and 0.04 (the CLI's defaults, now exported as `DEFAULT_MIN_CONTRAST` and `DEFAULT_NEUTRAL_TINT_RATIO`). Leaving `minContrast` out used to fail every contrast check silently and turn all checked text black or white. A config that omits them gives the same theme and input hash as one that passes the defaults. A `minContrast` outside 1 to 21, or not a finite number, now throws.
