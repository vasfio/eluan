---
"@eluan/core": patch
---

RichText creates its TipTap editor after mount (`immediatelyRender: false`), so it no longer logs TipTap's SSR warning under server rendering. Until the editor exists the toolbar renders with every button disabled and the editing area keeps its `minHeight`, so nothing shifts when it arrives. RichTextToolbar also renders, disabled, while its `editor` is `null`.
