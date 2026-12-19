---
"@eluan/core": minor
---

**Breaking (visual): NavigationMenu's bar is flat.** `NavigationMenuList` no longer draws a background, an `--elevation-1` shadow or its own padding and radius. The bar sits straight on whatever holds it (a Header, the page ground); if it should read as raised, raise that container. Triggers and bar links are unchanged subtle text links, and the dropdown viewport keeps its floating surface (`--container-bg`, `--container-border`, `--elevation-4`).
