---
"@eluan/tokens": minor
"@eluan/core": minor
---

Motion. Eluan now has motion tokens, and its components move with them: quick, quiet and physical, with reduced motion handled by the tokens.

**Tokens**

- A new `motion.css` in `@eluan/tokens`, imported by `tokens.css`. Five durations (`--duration-xs` 100ms, `-sm` 150ms, `-md` 200ms, `-lg` 280ms, `-xl` 420ms), five curves (`--ease-out`, `--ease-in-out`, `--ease-sheet`, `--ease-state`, and `--ease-bubble`, a small spring drawn with `linear()` with a `cubic-bezier` fallback) and the amounts every move uses (`--motion-press-scale`, `--motion-pop-scale`, `--motion-shift`, `--motion-stagger` and a few recipe-level ones such as `--motion-slide-duration`, `--motion-bubble-lead-duration`, `--motion-bubble-trail-duration`, `--motion-bubble-stretch` and `--motion-spin-duration`).
- Reduced motion is done by these variables. Under `prefers-reduced-motion: reduce`, or `data-motion="reduced"`, scales and travel go to rest and slides become instant, while fades, colour changes and loops keep running. `data-motion="none"` also takes every duration to near zero.
- The `durations` and `easings` exports carry the new scale (`durations.xs`…`xl`, `easings.out`, `inOut`, `sheet`, `state`, `bubble`, `bubbleSpring`, `linear`). The old keys (`fastest`…`slowest`, `easeIn`, `easeOut`, `easeInOut`) are still there with their old values and are deprecated. A new `motion` export carries the amounts, and `motionPreferences` / `MotionPreference` the values of the new axis.

**Components**

- Raised controls press in: Button, Toggle, ToggleGroup, Pagination and clickable Card.
- The SegmentedControl and Tabs segments bubble: the selected pill stretches towards the new choice, leading edge first, and lands on a small spring. A resize or first paint puts it in place without animating (it used to ease to a new size). Switch thumbs land on the same spring and stretch towards their far side while pressed. Reduced motion makes all of it instant.
- Checkbox ticks and RadioGroup dots spring in from half size on the same curve (`--motion-bubble-mark-scale`) and leave with a quick fade.
- DropdownMenu, Popover, HoverCard, Menubar and the other floating surfaces grow from their trigger and leave faster than they came. Select pops in the same way and closes at once. ContextMenu appears at once and fades out. Menu-row highlights are instant.
- Dialog rises from the centre over a fading scrim; Sheet slides from its edge with a longer, softer curve.
- Accordion and Collapsible content opens in place. Drawer and NavigationDrawer open and close their width over 200ms (was 300ms).
- `FooterStagger` uses the shared stagger timing (280ms per child, 40ms apart, six steps at most). Its `delayMs` prop is deprecated and ignored.
- Stepper's focus ring is a 1px outline instead of a box-shadow ring, so it appears at once.
- Spinner and Skeleton keep running under reduced motion (the spinner turns slower) instead of freezing.
- Hover colours apply only with a mouse or trackpad (`(hover: hover) and (pointer: fine)`), so they don't stick after a tap.
- `data-motion` (and the tokens' reduced motion) does not reach Toast, which keeps Sonner's own animation, or Carousel's scrolling, which Embla drives.
- Tooltip waits 400ms before the first tip (was 200ms), then opens the next at once for 300ms (`skipDelayDuration`). Pass `delayDuration` to `TooltipProvider` to keep the old delay.

**EluanProvider**

- A new `motion` axis: `defaultMotion`, and `motion` / `setMotion` from `useEluanTheme()`, with the values `"system"` (default), `"reduced"` and `"none"`. `"system"` writes no attribute, so the OS setting decides; the others write `data-motion` on the target and are saved like the other axes.

**Breaking for apps that relied on it:** `@eluan/core`'s stylesheet no longer defines the global keyframes `accordion-down`, `accordion-up`, `dropdown-unroll`, `dropdown-roll-up`, `fade-in` and `footerFadeIn`. Nothing in Eluan used them; an app that named them in its own `animation` needs its own keyframes. The stylesheet also no longer has the blanket `prefers-reduced-motion` rule that forced every animation and transition on the page, your own included, to 0.01ms with `!important`. Eluan's components don't need it any more. If your own animations relied on it to go quiet, write them with the `--duration-*`, `--ease-*` and `--motion-*` tokens (movement from `--motion-*` amounts is removed under reduced motion, and they also follow the new `data-motion` setting), or gate them on `prefers-reduced-motion` yourself.

Also note: `CollapsibleContent` and `AccordionContent` now carry a collapse animation that ends at height 0. If you keep the content mounted with `forceMount` and style the closed state yourself (a peek height, say), set `animation: none` on it.

**`eluan check`**

- A new `raw-motion` rule reports a literal duration (`300ms`, `0.2s`) or curve (`cubic-bezier(…)`, `steps(…)`, `ease-in`, `ease-out`, `ease-in-out`) on a `transition` or `animation` property, in stylesheets and in style objects (`transitionDuration: "150ms"`), and names the token to use. `0s`, `ease`, `linear` and token values pass.
- A new `no-transition-all` rule reports `transition: all` and `transitionProperty: "all"`.
- The stylesheet rule that reported every `transition` and `animation` declaration is gone; what was left of it, for `box-shadow`, is now called `no-shadow`.

**Agent skill**

- `foundations/motion.md` is rewritten for the tokens, and the component pages describe their new motion.
