---
"@eluan/tokens": minor
"@eluan/core": minor
---

**Breaking: the corner tokens for containers and controls are renamed into the curves scale.** Every corner now comes from one `--curves-*` family: `--curves-xxs` … `--curves-xl` for small parts, `--curves-container` for cards, tables, dialogs and panels, and `--curves-control` for controls. No token in the surface family is left. The old names are removed with no aliases; values are unchanged in every `data-curves` × `data-spacing` combination, and controls are still capsules.

| Old | New |
| --- | --- |
| `--surface-radius` | `--curves-container` |
| `--surface-radius-base` | `--curves-container-base` |
| `--surface-radius-step` | `--curves-container-step` |
| `--control-radius` | `--curves-control` |
| `--control-radius-multiline` | `--curves-control-multiline` |

To migrate, two find-and-replaces cover all five: `--surface-radius` → `--curves-container` and `--control-radius` → `--curves-control`. Every `@eluan/core` component reads the new names, so a custom stylesheet that still reads an old name gets no radius once you upgrade.
