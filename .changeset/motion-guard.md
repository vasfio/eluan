---
"@eluan/core": patch
---

Motion: Carousel's Previous and Next buttons (and arrow keys) jump to the slide instead of scrolling when reduced motion or `data-motion="none"` is on (Embla animates in JS, which the motion tokens can't reach, so it now reads `--motion-slide-duration`). A new guard test fails when a component file writes a raw duration, a curve, its own keyframes or its own transition timing, or when a stylesheet other than `motion.css` declares a transition or animation.
