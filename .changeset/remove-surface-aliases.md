---
"@eluan/tokens": minor
"@eluan/core": patch
---

**Breaking: `--surface-bg`, `--surface-border` and `--surface-shadow` are removed.** They were leftover aliases from the old multi-look system and only pointed at `--container-bg`, `--container-border` and `none`. Card and Fieldset now read `--container-bg` and `--container-border` directly (a flat card's shadow is `none`), and `--interactive-bg-current` points at `--container-border`. If you overrode one of the three, override `--container-bg` or `--container-border` instead (note those also colour other surfaces); if you read one, read the container token. The corner radius that used to sit beside them has moved into the curves scale as `--curves-container` (see the curves rename changeset).
