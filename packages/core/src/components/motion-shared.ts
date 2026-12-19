import * as stylex from "@stylexjs/stylex"

// ============================================
// Motion recipes
// ============================================
// The one place a duration, curve or keyframe is written in @eluan/core.
// Internal module: not exported from the package. A component picks a recipe
// and composes it with its own styles; it never writes `150ms`, a
// `cubic-bezier()`, or its own `stylex.keyframes`. Durations, curves and
// distances here are `var(--duration-* | --ease-* | --motion-*)` from
// @eluan/tokens' motion.css (the pulse's symmetric ease is the one keyword),
// so reduced motion (`prefers-reduced-motion` or `data-motion`) is handled by
// the tokens and needs no `@media` in a component.
//
// Spec: docs/motion.md. Live: Storybook, Foundations/Motion.
//
// --------------------------------------------
// Picking a recipe
// --------------------------------------------
//   motion.state       colour, background, border, shadow, opacity change
//   motion.press       state + scale to --motion-press-scale on :active
//   motion.slide       state + transform/translate moving inside a well
//   motion.slideWidth  an in-layout panel opening by width (Drawer)
//   motion.bubbleForward / motion.bubbleBack   a pill travelling right / left
//                      in its track, stretching on the way (SegmentedControl,
//                      Tabs; picked by the sliding-indicator hook)
//   motion.bubbleMark  a tick or dot springing in inside its control
//   motion.bubble (+ motion.bubblePress on the pressed control)   a thumb
//                      landing on a spring, stretching while pressed (Switch)
//   motionTravel.*     a free-floating bubble placed by its four edges moving
//                      to a new anchor: the pill's lead/trail split on either
//                      axis (TooltipGroup)
//   motion.pop         floating surface from its trigger (+ motionOrigin.*)
//   motion.tip         tooltip: pop, smaller and quicker (+ motionOrigin.tooltip)
//   motion.riseContent / motion.riseScrim     dialog and its scrim
//   motion.sheetTop | Right | Bottom | Left / motion.sheetScrim
//   motion.collapse    accordion/collapsible content (+ motionHeight.*)
//   motion.swap (+ motion.swapOut when hidden)   icon or label replacing another
//   motion.stagger (+ motionStagger(index))      rows entering in sequence
//   motion.spin / motion.pulse                   loops
//   motion.blink                                 a text caret (keeps blinking when reduced)
//   motion.fadeOutOnly  a surface that appears at once and fades out (ContextMenu)
//   (none)             menu rows, command palette, focus rings, typing: instant
//
// --------------------------------------------
// Rule 1: one transition recipe per element
// --------------------------------------------
// state, press, slide and the bubbles each set the WHOLE transition
// (property, duration and curve lists). StyleX merges by property and the last
// one wins, so two of them on one element would silently drop the first. That
// is why press, slide and the bubbles already include everything state does:
// pick exactly one. (bubblePress sets no transition, only the custom
// properties its child's motion.bubble reads, so it sits beside one.)
//
//   stylex.props(styles.base, motion.press, variantStyles[variant])
//
// Don't set transitionProperty / transitionDuration / transitionTimingFunction
// yourself on an element that has a recipe. If a component needs a property
// the recipes don't cover, add it here, not in the component.
//
// --------------------------------------------
// Rule 2: keyframe recipes key on [data-state]
// --------------------------------------------
// Radix mounts content already open and unmounts on `animationend`, so pop,
// tip, rise, sheet and collapse are keyframe animations on
// `[data-state=open]` / `[data-state=closed]` (Tooltip: `delayed-open`,
// `instant-open`). They animate the individual `scale` and `translate`
// properties, never `transform`, so a component's own transform (a dialog's
// `translate(-50%, -50%)`, Radix popper positioning) is left alone.
// Attribute conditions use the namespace form (`"[data-state=open]": {…}`):
// StyleX's types read a `[data-*]` key inside a per-property object as
// `unknown`, and the style then no longer satisfies `stylex.StyleXStyles`.
//
// --------------------------------------------
// Rule 3: transform-origin and heights come from Radix
// --------------------------------------------
// A floating surface grows from its trigger. Radix publishes the right origin
// per primitive; compose the matching entry from `motionOrigin`, after the
// recipe, and delete any hand-written `[data-side=…]` transformOrigin:
//
//   stylex.props(styles.content, motion.pop, motionOrigin.dropdownMenu)
//
// Collapse likewise takes the Radix content height from `motionHeight`:
//
//   stylex.props(styles.content, motion.collapse, motionHeight.accordion)
//
// --------------------------------------------
// Rule 4: hover sits behind (hover: hover) and (pointer: fine)
// --------------------------------------------
// So a tap on a touch screen doesn't leave a hover colour stuck. StyleX 0.19
// expresses it as a per-property condition: the pseudo-class outside, the
// media query inside, `default: null` so nothing applies without it. Write
// the media query string literally (StyleX can't resolve a constant imported
// from a plain .ts module):
//
//   backgroundColor: {
//     default: "var(--interactive-bg-raised)",
//     ":hover": {
//       default: null,
//       "@media (hover: hover) and (pointer: fine)": "var(--interactive-bg-raised-hover)",
//     },
//   },
//
// StyleX ranks a condition by summing its parts: @media (200) + :hover (130)
// outranks a bare :active (170), so a gated hover would beat the pressed
// colour while the pointer is down. When the same property also has an
// :active value, give :active the same media key as well (default keeps it
// working on touch):
//
//   ":active": {
//     default: "var(--action-secondary-bg-active)",
//     "@media (hover: hover) and (pointer: fine)": "var(--action-secondary-bg-active)",
//   },
//
// The legacy namespace form (`":hover": { backgroundColor: … }`) can't carry
// the media query; convert a property to the form above when you gate it.
// Careful: the two forms compile to DIFFERENT StyleX keys, so they never
// override each other. `":disabled": { opacity: 1 }` in a variant overrides a
// base's `":disabled": { opacity: 0.5 }`, but `opacity: { ":disabled": 1 }`
// does not (both rules land, and source order picks one). When you override a
// condition another style object sets, use the same form it does. Button's
// input variants show this.

// --------------------------------------------
// Transition lists
// --------------------------------------------
// Each list is position-matched: the nth duration and curve belong to the nth
// property.

const STATE_PROPERTIES = "color, background-color, border-color, box-shadow, opacity"
const STATE_DURATIONS =
  "var(--duration-sm), var(--duration-sm), var(--duration-sm), var(--duration-sm), var(--duration-sm)"
const STATE_CURVES =
  "var(--ease-state), var(--ease-state), var(--ease-state), var(--ease-state), var(--ease-state)"

// --------------------------------------------
// Keyframes
// --------------------------------------------
// Only the far end of each move is written: an animation's missing keyframe
// is the element's own resting value, so a scrim fades to whatever opacity
// its component gives it, and a dialog keeps its centring transform.

// pop, tip: from the trigger. --eluan-pop-x / -y are set per [data-side] below.
// Each side sets both, and the recipes set no default: StyleX emits an
// unconditional custom property outside its CSS layers, where it would beat
// the layered [data-side] rules and the shift would never apply.
const popIn = stylex.keyframes({
  from: {
    opacity: 0,
    scale: "var(--motion-pop-scale)",
    translate: "var(--eluan-pop-x, 0px) var(--eluan-pop-y, 0px)",
  },
})

const popOut = stylex.keyframes({
  to: {
    opacity: 0,
    scale: "var(--motion-pop-scale)",
    translate: "var(--eluan-pop-x, 0px) var(--eluan-pop-y, 0px)",
  },
})

// rise: from the centre, no travel.
const riseIn = stylex.keyframes({
  from: { opacity: 0, scale: "var(--motion-pop-scale)" },
})

const riseOut = stylex.keyframes({
  to: { opacity: 0, scale: "var(--motion-pop-scale)" },
})

// Scrims (rise, sheet) and anything else that only fades.
const fadeIn = stylex.keyframes({
  from: { opacity: 0 },
})

const fadeOut = stylex.keyframes({
  to: { opacity: 0 },
})

// sheet: from an edge. --eluan-sheet-x / -y are set per side below. Under
// reduced motion the travel is 0 and the start opacity 0, so it fades.
const sheetIn = stylex.keyframes({
  from: {
    opacity: "var(--motion-sheet-start-opacity)",
    translate: "var(--eluan-sheet-x, 0px) var(--eluan-sheet-y, 0px)",
  },
})

const sheetOut = stylex.keyframes({
  to: {
    opacity: "var(--motion-sheet-start-opacity)",
    translate: "var(--eluan-sheet-x, 0px) var(--eluan-sheet-y, 0px)",
  },
})

// collapse: the one layout animation. --eluan-collapse-height comes from
// motionHeight (the Radix content-height variable). The clip is part of the
// keyframes, so content is only clipped while it moves: once open it is
// `overflow: visible` again and a focus ring at its edge isn't cut off.
const collapseOpen = stylex.keyframes({
  from: { height: 0, opacity: 0, overflow: "hidden" },
  to: { height: "var(--eluan-collapse-height)", opacity: 1, overflow: "hidden" },
})

const collapseClose = stylex.keyframes({
  from: { height: "var(--eluan-collapse-height)", opacity: 1, overflow: "hidden" },
  to: { height: 0, opacity: 0, overflow: "hidden" },
})

const staggerIn = stylex.keyframes({
  from: { opacity: 0, translate: "0 var(--motion-stagger-travel)" },
})

const spinTurn = stylex.keyframes({
  to: { transform: "rotate(360deg)" },
})

const pulseBreath = stylex.keyframes({
  "50%": { opacity: 0.45 },
})

// blink: a text caret, on most of the time, briefly off.
const caretBlink = stylex.keyframes({
  "0%, 70%, 100%": { opacity: 1 },
  "20%, 50%": { opacity: 0 },
})

// --------------------------------------------
// Recipes
// --------------------------------------------

export const motion = stylex.create({
  /**
   * Colour, background, border, shadow and opacity changes: hover, selected,
   * checked, invalid. `--duration-sm`, `--ease-state`. Fades survive reduced
   * motion. Focus rings and outlines are deliberately left instant.
   */
  state: {
    transitionDuration: STATE_DURATIONS,
    transitionProperty: STATE_PROPERTIES,
    transitionTimingFunction: STATE_CURVES,
  },

  /**
   * A raised control giving under the finger: `state`, plus `scale` to
   * `--motion-press-scale` while `:active`. Down in `--duration-xs`, back up in
   * `--duration-sm`, `--ease-out`. Uses the `scale` property, so a component's
   * own `transform` is untouched. Includes `state`: don't add both.
   * Disabled controls don't press (`:active` never matches with
   * `pointer-events: none`; plain `:disabled` elements are excluded too).
   */
  press: {
    scale: {
      default: null,
      ":active:not(:disabled)": "var(--motion-press-scale)",
    },
    transitionDuration: {
      default: `${STATE_DURATIONS}, var(--duration-sm)`,
      ":active": `${STATE_DURATIONS}, var(--duration-xs)`,
    },
    transitionProperty: `${STATE_PROPERTIES}, scale`,
    transitionTimingFunction: `${STATE_CURVES}, var(--ease-out)`,
  },

  /**
   * A fill, chevron or indicator moving into place (Progress, Video's progress
   * fill, chevrons): `state`, plus `transform` and `translate` over
   * `--motion-slide-duration` (md, instant under reduced motion), `--ease-in-out`. The component sets the transform;
   * this only times it. Includes `state`: don't add both.
   */
  slide: {
    transitionDuration: `${STATE_DURATIONS}, var(--motion-slide-duration), var(--motion-slide-duration)`,
    transitionProperty: `${STATE_PROPERTIES}, transform, translate`,
    transitionTimingFunction: `${STATE_CURVES}, var(--ease-in-out), var(--ease-in-out)`,
  },

  /**
   * An in-layout panel opening and closing by `width` (Drawer's inline
   * panel), so the content beside it reclaims the space as it moves. `slide`'s
   * timing: `--motion-slide-duration` (md, instant under reduced motion),
   * `--ease-in-out`. A layout animation: use it only where the neighbours
   * must reflow, never for a surface that could translate instead.
   */
  slideWidth: {
    transitionDuration: "var(--motion-slide-duration)",
    transitionProperty: "width",
    transitionTimingFunction: "var(--ease-in-out)",
  },

  /**
   * A pill travelling RIGHT inside its track to a segment of any size
   * (SegmentedControl, Tabs): `state`, plus the pill's edges. The component
   * places it by `left` and `right`, never by a translate and a width, so the
   * capsule's radius and shadow stay crisp, and times the two edges apart so
   * it stretches in flight and lands:
   *
   * - the leading edge (`right`) leaves first and fast:
   *   `--motion-bubble-lead-duration` (md), `--ease-out`, no overshoot, so it
   *   never passes its target towards the track wall;
   * - the trailing edge (`left`) follows on `--motion-bubble-trail-duration`
   *   (xl), `--ease-bubble`. Its spring overshoots towards the leading edge:
   *   the pill is briefly a little narrower than its final width, inside the
   *   track by construction;
   * - `top` and `height` move with the leading edge.
   *
   * All instant under reduced motion. Use only while the selection changes:
   * on first paint and on a resize, use `state`, which times no edge, so the
   * pill is simply where it should be. Includes `state`: don't add both.
   */
  bubbleForward: {
    transitionDuration: `${STATE_DURATIONS}, var(--motion-bubble-trail-duration), var(--motion-bubble-lead-duration), var(--motion-bubble-lead-duration), var(--motion-bubble-lead-duration)`,
    transitionProperty: `${STATE_PROPERTIES}, left, right, top, height`,
    transitionTimingFunction: `${STATE_CURVES}, var(--ease-bubble), var(--ease-out), var(--ease-out), var(--ease-out)`,
  },

  /**
   * A pill travelling LEFT: `bubbleForward` mirrored. `left` leads
   * (`--motion-bubble-lead-duration`, `--ease-out`), `right` trails
   * (`--motion-bubble-trail-duration`, `--ease-bubble`).
   */
  bubbleBack: {
    transitionDuration: `${STATE_DURATIONS}, var(--motion-bubble-lead-duration), var(--motion-bubble-trail-duration), var(--motion-bubble-lead-duration), var(--motion-bubble-lead-duration)`,
    transitionProperty: `${STATE_PROPERTIES}, left, right, top, height`,
    transitionTimingFunction: `${STATE_CURVES}, var(--ease-out), var(--ease-bubble), var(--ease-out), var(--ease-out)`,
  },

  /**
   * A thumb landing on a spring (Switch): `state`, plus `transform` over
   * `--motion-bubble-trail-duration` (xl), `--ease-bubble`. The component sets
   * the transform; this only times it. The spring overshoots its target by
   * about 9% of the travel, which must fit in the padding around the thumb.
   *
   * It also times the press stretch: compose `bubblePress` on the control
   * that is pressed, and the thumb grows by `--eluan-bubble-stretch`
   * (`--motion-bubble-stretch` while pressed, otherwise unset: read it as
   * `var(--eluan-bubble-stretch, 0px)`) in `width`, with `translate` to keep
   * the far edge anchored, over `--duration-xs` down and `--duration-sm` up,
   * `--ease-out`. Instant and unstretched under reduced motion. Includes
   * `state`: don't add both.
   */
  bubble: {
    transitionDuration: `${STATE_DURATIONS}, var(--motion-bubble-trail-duration), var(--eluan-bubble-press-duration, var(--duration-sm)), var(--eluan-bubble-press-duration, var(--duration-sm))`,
    transitionProperty: `${STATE_PROPERTIES}, transform, translate, width`,
    transitionTimingFunction: `${STATE_CURVES}, var(--ease-bubble), var(--ease-out), var(--ease-out)`,
  },

  /**
   * A mark arriving inside its control (Checkbox tick, RadioGroup dot): it
   * fades in over `--duration-sm` and springs up from
   * `--motion-bubble-mark-scale` on `--ease-bubble` over
   * `--motion-bubble-trail-duration`. Leaving, it just shrinks and fades over
   * `--duration-sm`: nothing bounces on the way out. Put it on the element
   * that carries `data-state` and keep it mounted (`forceMount`). Under
   * reduced motion the scale is 1 and the spring instant, so it only fades.
   */
  bubbleMark: {
    transitionDuration: "var(--duration-sm), var(--motion-bubble-trail-duration)",
    transitionProperty: "opacity, scale",
    transitionTimingFunction: "var(--ease-out), var(--ease-bubble)",
    "[data-state=unchecked]": {
      opacity: 0,
      scale: "var(--motion-bubble-mark-scale)",
      transitionDuration: "var(--duration-sm), var(--duration-sm)",
      transitionTimingFunction: "var(--ease-out), var(--ease-out)",
    },
  },

  /**
   * On the control whose child has `bubble` (the Switch root): while it is
   * pressed (`:active`, not disabled) it hands the child the stretch,
   * `--motion-bubble-stretch`, and the press-down duration, `--duration-xs`.
   * No default value: StyleX emits an unconditional custom property outside
   * its CSS layers, where it would beat this conditional one, so the child
   * reads both with a fallback instead. Sets no transition.
   */
  bubblePress: {
    "--eluan-bubble-press-duration": {
      default: null,
      ":active:not(:disabled)": "var(--duration-xs)",
    },
    "--eluan-bubble-stretch": {
      default: null,
      ":active:not(:disabled)": "var(--motion-bubble-stretch)",
    },
  },

  /**
   * A floating surface anchored to a trigger (menu, popover, select, hover
   * card). Opens from `--motion-pop-scale` and `--motion-shift` towards the
   * trigger's side, with a fade: `--duration-md` in, `--duration-sm` out,
   * `--ease-out`. Compose `motionOrigin.<primitive>` after it.
   */
  pop: {
    animationDuration: "var(--duration-md)",
    animationFillMode: "both",
    animationTimingFunction: "var(--ease-out)",
    "[data-state=open]": { animationName: popIn },
    "[data-state=closed]": { animationDuration: "var(--duration-sm)", animationName: popOut },
    "[data-side=top]": { "--eluan-pop-x": "0px", "--eluan-pop-y": "var(--motion-shift)" },
    "[data-side=bottom]": { "--eluan-pop-x": "0px", "--eluan-pop-y": "calc(var(--motion-shift) * -1)" },
    "[data-side=left]": { "--eluan-pop-x": "var(--motion-shift)", "--eluan-pop-y": "0px" },
    "[data-side=right]": { "--eluan-pop-x": "calc(var(--motion-shift) * -1)", "--eluan-pop-y": "0px" },
  },

  /**
   * A tooltip: pop, quicker. `--duration-sm` in, `--duration-xs` out. Radix
   * Tooltip's `instant-open` (moving between triggers after the first tip) does
   * not animate. Compose `motionOrigin.tooltip` after it.
   */
  tip: {
    animationDuration: "var(--duration-sm)",
    animationFillMode: "both",
    animationTimingFunction: "var(--ease-out)",
    "[data-state=delayed-open]": { animationName: popIn },
    "[data-state=closed]": { animationDuration: "var(--duration-xs)", animationName: popOut },
    "[data-side=top]": { "--eluan-pop-x": "0px", "--eluan-pop-y": "var(--motion-shift)" },
    "[data-side=bottom]": { "--eluan-pop-x": "0px", "--eluan-pop-y": "calc(var(--motion-shift) * -1)" },
    "[data-side=left]": { "--eluan-pop-x": "var(--motion-shift)", "--eluan-pop-y": "0px" },
    "[data-side=right]": { "--eluan-pop-x": "calc(var(--motion-shift) * -1)", "--eluan-pop-y": "0px" },
  },

  /**
   * Dialog content: scales up from `--motion-pop-scale` at the centre with a
   * fade. `--duration-lg` in, `--duration-md` out, `--ease-out`. Uses the
   * `scale` property, so a `translate(-50%, -50%)` centring transform stays.
   */
  riseContent: {
    animationDuration: "var(--duration-lg)",
    animationFillMode: "both",
    animationTimingFunction: "var(--ease-out)",
    "[data-state=open]": { animationName: riseIn },
    "[data-state=closed]": { animationDuration: "var(--duration-md)", animationName: riseOut },
  },

  /** The scrim behind a dialog: fades with `riseContent`'s timing. */
  riseScrim: {
    animationDuration: "var(--duration-lg)",
    animationFillMode: "both",
    animationTimingFunction: "var(--ease-state)",
    "[data-state=open]": { animationName: fadeIn },
    "[data-state=closed]": { animationDuration: "var(--duration-md)", animationName: fadeOut },
  },

  /**
   * A sheet entering from the top edge. All four sides: `--duration-xl` in,
   * `--duration-lg` out, `--ease-sheet`, travelling `--motion-sheet-travel`
   * (its own height or width). Reduced motion turns it into a fade.
   */
  sheetTop: {
    "--eluan-sheet-x": "0px",
    "--eluan-sheet-y": "calc(var(--motion-sheet-travel) * -1)",
    animationDuration: "var(--duration-xl)",
    animationFillMode: "both",
    animationTimingFunction: "var(--ease-sheet)",
    "[data-state=open]": { animationName: sheetIn },
    "[data-state=closed]": { animationDuration: "var(--duration-lg)", animationName: sheetOut },
  },
  /** A sheet entering from the right edge. See `sheetTop`. */
  sheetRight: {
    "--eluan-sheet-x": "var(--motion-sheet-travel)",
    "--eluan-sheet-y": "0px",
    animationDuration: "var(--duration-xl)",
    animationFillMode: "both",
    animationTimingFunction: "var(--ease-sheet)",
    "[data-state=open]": { animationName: sheetIn },
    "[data-state=closed]": { animationDuration: "var(--duration-lg)", animationName: sheetOut },
  },
  /** A sheet entering from the bottom edge. See `sheetTop`. */
  sheetBottom: {
    "--eluan-sheet-x": "0px",
    "--eluan-sheet-y": "var(--motion-sheet-travel)",
    animationDuration: "var(--duration-xl)",
    animationFillMode: "both",
    animationTimingFunction: "var(--ease-sheet)",
    "[data-state=open]": { animationName: sheetIn },
    "[data-state=closed]": { animationDuration: "var(--duration-lg)", animationName: sheetOut },
  },
  /** A sheet entering from the left edge. See `sheetTop`. */
  sheetLeft: {
    "--eluan-sheet-x": "calc(var(--motion-sheet-travel) * -1)",
    "--eluan-sheet-y": "0px",
    animationDuration: "var(--duration-xl)",
    animationFillMode: "both",
    animationTimingFunction: "var(--ease-sheet)",
    "[data-state=open]": { animationName: sheetIn },
    "[data-state=closed]": { animationDuration: "var(--duration-lg)", animationName: sheetOut },
  },

  /** The scrim behind a sheet or drawer: fades with the sheet's timing. */
  sheetScrim: {
    animationDuration: "var(--duration-xl)",
    animationFillMode: "both",
    animationTimingFunction: "var(--ease-state)",
    "[data-state=open]": { animationName: fadeIn },
    "[data-state=closed]": { animationDuration: "var(--duration-lg)", animationName: fadeOut },
  },

  /**
   * A surface that appears at once and only fades as it leaves (ContextMenu,
   * which opens at the pointer). Nothing on `[data-state=open]`; on
   * `[data-state=closed]` a fade over `--duration-xs`, `--ease-out`, so Radix
   * still waits for `animationend` before unmounting.
   */
  fadeOutOnly: {
    animationFillMode: "both",
    animationTimingFunction: "var(--ease-out)",
    "[data-state=closed]": { animationDuration: "var(--duration-xs)", animationName: fadeOut },
  },

  /**
   * Accordion or collapsible content opening in place: height from 0 to the
   * Radix content height, text fading with it. Open over
   * `--motion-collapse-open-duration` (lg), close over
   * `--motion-collapse-close-duration` (md), `--ease-out`; both near zero under
   * reduced motion. Compose `motionHeight.<primitive>`.
   *
   * Opening fills backwards only. Radix measures the content height once, when
   * it opens; a forwards fill would pin the content at that height for as long
   * as it stays open, and anything that grows afterwards (a nested branch, a
   * nested accordion, late content) would be cut off. Closing fills forwards
   * so nothing flashes back before Radix unmounts it.
   */
  collapse: {
    animationDuration: "var(--motion-collapse-open-duration)",
    animationFillMode: "backwards",
    animationTimingFunction: "var(--ease-out)",
    "[data-state=open]": { animationName: collapseOpen },
    "[data-state=closed]": {
      animationDuration: "var(--motion-collapse-close-duration)",
      animationFillMode: "both",
      animationName: collapseClose,
    },
  },

  /**
   * One icon or label replacing another in the same spot (copy → copied,
   * show → hide). Put `swap` on both layers and add `swapOut` to whichever is
   * hidden: it fades, scales to `--motion-swap-scale` and blurs by
   * `--motion-swap-blur`. `--duration-sm`, `--ease-out`.
   */
  swap: {
    transitionDuration: "var(--duration-sm), var(--duration-sm), var(--duration-sm)",
    transitionProperty: "opacity, scale, filter",
    transitionTimingFunction: "var(--ease-out), var(--ease-out), var(--ease-out)",
  },
  /** The hidden layer of a `swap`. */
  swapOut: {
    filter: "blur(var(--motion-swap-blur))",
    opacity: 0,
    scale: "var(--motion-swap-scale)",
  },

  /**
   * A row entering as part of a sequence: rises `--motion-stagger-travel` and
   * fades in over `--duration-lg`, `--ease-out`. Add `motionStagger(index)`
   * for its delay. For first-run and empty-to-full moments only, never for
   * something opened many times a day.
   */
  stagger: {
    animationDuration: "var(--duration-lg)",
    animationFillMode: "both",
    animationName: staggerIn,
    animationTimingFunction: "var(--ease-out)",
  },

  /**
   * A spinner turning: one turn per `--motion-spin-duration`, linear, forever.
   * Keeps turning (slower) under reduced motion and `data-motion="none"`.
   */
  spin: {
    animationDuration: "var(--motion-spin-duration)",
    animationIterationCount: "infinite",
    animationName: spinTurn,
    animationTimingFunction: "linear",
  },

  /** A skeleton breathing: opacity down and back over `--motion-pulse-duration`. */
  pulse: {
    animationDuration: "var(--motion-pulse-duration)",
    animationIterationCount: "infinite",
    animationName: pulseBreath,
    animationTimingFunction: "ease-in-out",
  },

  /**
   * A text caret blinking (InputOTP's fake caret): one blink per
   * `--motion-blink-duration`, linear, forever. A state indicator (where the
   * next character goes), not decoration, so it keeps blinking under reduced
   * motion and `data-motion="none"`, like the pulse.
   */
  blink: {
    animationDuration: "var(--motion-blink-duration)",
    animationIterationCount: "infinite",
    animationName: caretBlink,
    animationTimingFunction: "linear",
  },
})

// --------------------------------------------
// Free-floating bubble travel (TooltipGroup)
// --------------------------------------------
// bubbleForward / bubbleBack place a pill by left / right / top / height in a
// track. A free-floating bubble (TooltipGroup's shared tooltip) also travels
// vertically, so it is placed by all four edges, and the recipe picks which
// edge leads on either axis. Same tokens, same split as the pill: the leading
// edge on --motion-bubble-lead-duration + --ease-out, the trailing edge on
// --motion-bubble-trail-duration + --ease-bubble, the cross-axis edges with
// the leading edge. Order everywhere: left, right, top, bottom. All instant
// under reduced motion (the edge durations go to 0, so the bubble jumps).
const EDGES = "left, right, top, bottom"
const EDGE_LEAD = "var(--motion-bubble-lead-duration)"
const EDGE_TRAIL = "var(--motion-bubble-trail-duration)"
const EDGE_LEAD_CURVE = "var(--ease-out)"
const EDGE_TRAIL_CURVE = "var(--ease-bubble)"

/**
 * How a free-floating bubble placed by its four edges travels to a new
 * anchor (TooltipGroup). `still` times no edge (first placement, a reopen, a
 * resize); `right`, `left`, `down` and `up` lead with the edge in the
 * direction of travel. One per element, and nothing else that sets a
 * transition beside it (rule 1).
 */
export const motionTravel = stylex.create({
  still: {
    transitionProperty: "none",
  },
  // Moving right: `right` leads, `left` trails.
  right: {
    transitionDuration: `${EDGE_TRAIL}, ${EDGE_LEAD}, ${EDGE_LEAD}, ${EDGE_LEAD}`,
    transitionProperty: EDGES,
    transitionTimingFunction: `${EDGE_TRAIL_CURVE}, ${EDGE_LEAD_CURVE}, ${EDGE_LEAD_CURVE}, ${EDGE_LEAD_CURVE}`,
  },
  // Moving left: `left` leads, `right` trails.
  left: {
    transitionDuration: `${EDGE_LEAD}, ${EDGE_TRAIL}, ${EDGE_LEAD}, ${EDGE_LEAD}`,
    transitionProperty: EDGES,
    transitionTimingFunction: `${EDGE_LEAD_CURVE}, ${EDGE_TRAIL_CURVE}, ${EDGE_LEAD_CURVE}, ${EDGE_LEAD_CURVE}`,
  },
  // Moving down: `bottom` leads, `top` trails.
  down: {
    transitionDuration: `${EDGE_LEAD}, ${EDGE_LEAD}, ${EDGE_TRAIL}, ${EDGE_LEAD}`,
    transitionProperty: EDGES,
    transitionTimingFunction: `${EDGE_LEAD_CURVE}, ${EDGE_LEAD_CURVE}, ${EDGE_TRAIL_CURVE}, ${EDGE_LEAD_CURVE}`,
  },
  // Moving up: `top` leads, `bottom` trails.
  up: {
    transitionDuration: `${EDGE_LEAD}, ${EDGE_LEAD}, ${EDGE_LEAD}, ${EDGE_TRAIL}`,
    transitionProperty: EDGES,
    transitionTimingFunction: `${EDGE_LEAD_CURVE}, ${EDGE_LEAD_CURVE}, ${EDGE_LEAD_CURVE}, ${EDGE_TRAIL_CURVE}`,
  },
})

/**
 * Where a floating surface grows from: the Radix transform-origin variable for
 * each primitive, which points at the trigger. Compose after `motion.pop` or
 * `motion.tip`.
 */
export const motionOrigin = stylex.create({
  dropdownMenu: { transformOrigin: "var(--radix-dropdown-menu-content-transform-origin)" },
  hoverCard: { transformOrigin: "var(--radix-hover-card-content-transform-origin)" },
  menubar: { transformOrigin: "var(--radix-menubar-content-transform-origin)" },
  // Radix NavigationMenu publishes no origin variable and no [data-side] on
  // its viewport, which always hangs below the menu bar: grow from its top
  // edge and travel down from the bar, as `[data-side=bottom]` would.
  navigationMenuViewport: {
    "--eluan-pop-y": "calc(var(--motion-shift) * -1)",
    transformOrigin: "top center",
  },
  popover: { transformOrigin: "var(--radix-popover-content-transform-origin)" },
  select: { transformOrigin: "var(--radix-select-content-transform-origin)" },
  tooltip: { transformOrigin: "var(--radix-tooltip-content-transform-origin)" },
})

/**
 * The height a collapse opens to: the Radix content-height variable for each
 * primitive. Compose after `motion.collapse`.
 */
export const motionHeight = stylex.create({
  accordion: { "--eluan-collapse-height": "var(--radix-accordion-content-height)" },
  collapsible: { "--eluan-collapse-height": "var(--radix-collapsible-content-height)" },
})

/** Rows after the sixth arrive with the sixth. */
const STAGGER_MAX_INDEX = 5

const staggerDelay = stylex.create({
  delay: (index: number) => ({
    animationDelay: `calc(${index} * var(--motion-stagger))`,
  }),
})

/**
 * The delay for the row at `index` (0-based) in a `motion.stagger` sequence:
 * `index × --motion-stagger`, capped at six rows.
 *
 *   rows.map((row, i) => (
 *     <li key={row.id} {...stylex.props(styles.row, motion.stagger, motionStagger(i))} />
 *   ))
 */
export function motionStagger(index: number) {
  return staggerDelay.delay(Math.min(Math.max(index, 0), STAGGER_MAX_INDEX))
}
