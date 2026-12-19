"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import * as TooltipPrimitive from "@radix-ui/react-tooltip"
import { Slot } from "@radix-ui/react-slot"
import * as stylex from "@stylexjs/stylex"

import { usePortalContainer } from "../providers/portal-container"
import { motion, motionOrigin, motionTravel } from "./motion-shared"
import { VisuallyHidden } from "./visually-hidden"

// The first tooltip waits `delayDuration`; moving to another trigger within
// `skipDelayDuration` of leaving one opens it at once (Radix's `instant-open`,
// which doesn't animate). Radix takes both as numbers of milliseconds.
const TooltipProvider = ({
  delayDuration = 400,
  skipDelayDuration = 300,
  ...props
}: React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Provider>) => (
  <TooltipPrimitive.Provider
    delayDuration={delayDuration}
    skipDelayDuration={skipDelayDuration}
    {...props}
  />
)

const Tooltip = TooltipPrimitive.Root

const TooltipTrigger = TooltipPrimitive.Trigger

export type TooltipContentProps = Omit<
  React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Content>,
  "className" | "style"
> & {
  /**
   * Element to portal into, overriding `PortalContainerProvider`.
   * Defaults to the nearest provider's container, then `document.body`.
   */
  container?: HTMLElement | null
}

// Motion: motion.tip from the trigger (Radix's transform-origin) on
// `delayed-open`; `instant-open` appears without animating.
const styles = stylex.create({
  content: {
    // Inverse in every mode (--container-bg-inverse/--container-fg-inverse, modes.css): ink as
    // the fill, the surface colour as the text. The border takes the fill, so
    // it keeps its width without drawing a second edge.
    backgroundColor: "var(--container-bg-inverse)",
    borderColor: "var(--container-bg-inverse)",
    borderRadius: "var(--curves-md)",
    borderStyle: "solid",
    borderWidth: 1,
    boxShadow: "var(--elevation-2)",
    color: "var(--container-fg-inverse)",
    fontSize: "var(--font-size-sm)",
    overflow: "hidden",
    paddingBlock: "var(--spacing-xs)",
    paddingInline: "var(--spacing-sm)",
    zIndex: 50,
  },
})

const TooltipContent = React.forwardRef<
  React.ElementRef<typeof TooltipPrimitive.Content>,
  TooltipContentProps
>(({ container, sideOffset = 4, ...props }, ref) => {
  const portalContainer = usePortalContainer()
  return (
    <TooltipPrimitive.Portal container={container ?? portalContainer}>
      <TooltipPrimitive.Content
        ref={ref}
        sideOffset={sideOffset}
        {...props}
        {...stylex.props(styles.content, motion.tip, motionOrigin.tooltip)}
      />
    </TooltipPrimitive.Portal>
  )
})
TooltipContent.displayName = TooltipPrimitive.Content.displayName

// ============================================
// TooltipGroup
// ============================================
// Tooltips inside one <TooltipGroup> share ONE bubble. The first tip appears
// as a Tooltip does (waits `delayDuration`, then the small `tip` pop;
// keyboard focus opens at once without the pop, like Radix's
// `instant-open`). Moving the pointer or focus to a neighbouring trigger does
// not close and reopen: the same bubble travels to the new trigger and
// resizes to the new label, bubbling like the Tabs / SegmentedControl pill
// (motionTravel: leading edge on --motion-bubble-lead-duration, --ease-out;
// trailing edge on --motion-bubble-trail-duration, --ease-bubble), while the
// label cross-fades (motion.swap). Leaving the group closes it with the
// normal tip exit. Reduced motion comes from the tokens: the edge durations
// go to 0 (the bubble jumps), swap keeps only its fade; with
// data-motion="none" nothing moves.
//
// Positioning: the bubble is portalled (PortalContainerProvider, else
// document.body) and `position: fixed`, placed by its four edges (left, top,
// right, bottom) in viewport pixels: centred on the active trigger, offset by
// `sideOffset` (4, as TooltipContent), flipped to the opposite side when it
// doesn't fit, and clamped on the cross axis to stay `VIEWPORT_MARGIN` inside
// the viewport. The new label is measured in a hidden copy of the bubble
// before the bubble moves, so the target size is known up front.
//
// Direction: from the old placement's centre to the new one's. Mostly
// horizontal: travel right or left. Mostly vertical: travel down or up.
// Only a change of trigger while open animates: first appearance, a reopen
// while closing, and window resizes place the bubble with no edge timed.
// Edges are CSS transitions, so a fast sweep retargets from wherever the
// bubble is mid-flight.

export type TooltipGroupSide = "top" | "right" | "bottom" | "left"

export interface TooltipGroupProps {
  children: React.ReactNode
  /** Which side of its trigger the bubble prefers. Flips when it doesn't fit. */
  side?: TooltipGroupSide
  /** Gap between trigger and bubble, in px. Same default as TooltipContent. */
  sideOffset?: number
  /** First open waits this long on the pointer, in ms (TooltipProvider's default). */
  delayDuration?: number
  /** Re-entering the group within this long of it closing opens at once, in ms. */
  skipDelayDuration?: number
  /**
   * How long the bubble waits after the pointer leaves a trigger before it
   * closes, in ms: the grace for crossing the gap to the next trigger. Not a
   * hover grace onto the bubble (the bubble isn't hoverable).
   */
  closeDelay?: number
  /** Element to portal into, overriding PortalContainerProvider. */
  container?: HTMLElement | null
}

export interface TooltipGroupItemProps {
  /** The tooltip text. Keep it short: one line. */
  label: React.ReactNode
  /** The trigger: one element that can hold a ref (Button, a link…). */
  children: React.ReactElement
}

/** Keeps the bubble this far inside the viewport, in px (Radix's collisionPadding analogue). */
const VIEWPORT_MARGIN = 8
/** Leaving label layers kept at most, so a fast sweep can't pile them up. */
const MAX_LEAVING_LAYERS = 2

type Phase = "closed" | "delayed-open" | "instant-open" | "closing"
type Travel = "right" | "left" | "down" | "up"

interface Geometry {
  bottom: number
  centerX: number
  centerY: number
  left: number
  originX: number
  originY: number
  right: number
  side: TooltipGroupSide
  top: number
}

interface Placement {
  geometry: Geometry
  travel: Travel | null
}

interface Layer {
  entering: boolean
  key: number
  label: React.ReactNode
  leaving: boolean
  width: number
}

interface GroupState {
  activeId: string | null
  phase: Phase
}

interface GroupActions {
  blur: (id: string, related: EventTarget | null) => void
  focus: (id: string) => void
  hide: () => void
  pointerDown: () => void
  pointerEnter: (id: string) => void
  pointerLeave: () => void
  register: (id: string, element: HTMLElement | null) => void
  setLabel: (id: string, label: React.ReactNode) => void
  unregister: (id: string) => void
}

interface GroupContextValue {
  actions: GroupActions
  /** The item the bubble currently describes (open, not closing). */
  describedId: string | null
  bubbleId: string
}

const GroupContext = React.createContext<GroupContextValue | null>(null)

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect

// --------------------------------------------
// TooltipGroup styles
// --------------------------------------------
// The bubble wears TooltipContent's own `content` style, so a grouped tip
// looks exactly like a single one (inverse: --container-bg-inverse / --container-fg-inverse).

const groupStyles = stylex.create({
  // Sized by its four edges, so its own content never sizes it: the labels
  // are absolutely positioned layers, clipped by `overflow: hidden` while
  // the bubble resizes under them.
  bubble: {
    boxSizing: "border-box",
    pointerEvents: "none",
    position: "fixed",
  },
  // A hidden copy of the bubble holding the incoming label, read before the
  // bubble moves.
  measurer: {
    left: 0,
    pointerEvents: "none",
    position: "fixed",
    top: 0,
    visibility: "hidden",
  },
  measureLabel: {
    display: "inline-block",
  },
  // A label, centred in the bubble at its own natural width (fixed inline,
  // so it never re-wraps as the bubble stretches around it).
  layer: {
    display: "block",
    left: "50%",
    position: "absolute",
    top: "50%",
    translate: "-50% -50%",
  },
})

// --------------------------------------------
// Geometry
// --------------------------------------------

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), Math.max(min, max))
}

const OPPOSITE: Record<TooltipGroupSide, TooltipGroupSide> = {
  bottom: "top",
  left: "right",
  right: "left",
  top: "bottom",
}

function fits(side: TooltipGroupSide, rect: DOMRect, width: number, height: number, offset: number, vw: number, vh: number) {
  const m = VIEWPORT_MARGIN
  if (side === "top") return rect.top - offset - height >= m
  if (side === "bottom") return rect.bottom + offset + height <= vh - m
  if (side === "left") return rect.left - offset - width >= m
  return rect.right + offset + width <= vw - m
}

function place(
  rect: DOMRect,
  width: number,
  height: number,
  preferred: TooltipGroupSide,
  offset: number
): Geometry {
  const root = document.documentElement
  const vw = root.clientWidth
  const vh = root.clientHeight
  const m = VIEWPORT_MARGIN
  const side =
    !fits(preferred, rect, width, height, offset, vw, vh) &&
    fits(OPPOSITE[preferred], rect, width, height, offset, vw, vh)
      ? OPPOSITE[preferred]
      : preferred
  const triggerX = rect.left + rect.width / 2
  const triggerY = rect.top + rect.height / 2
  let left: number
  let top: number
  if (side === "top" || side === "bottom") {
    left = clamp(triggerX - width / 2, m, vw - m - width)
    top = side === "top" ? rect.top - offset - height : rect.bottom + offset
  } else {
    top = clamp(triggerY - height / 2, m, vh - m - height)
    left = side === "left" ? rect.left - offset - width : rect.right + offset
  }
  return {
    bottom: vh - top - height,
    centerX: left + width / 2,
    centerY: top + height / 2,
    left,
    // Grow from the trigger, as Radix's transform-origin does for Tooltip.
    originX: triggerX - left,
    originY: triggerY - top,
    right: vw - left - width,
    side,
    top,
  }
}

function travelBetween(from: Geometry, to: Geometry): Travel {
  const dx = to.centerX - from.centerX
  const dy = to.centerY - from.centerY
  if (Math.abs(dx) >= Math.abs(dy)) return dx >= 0 ? "right" : "left"
  return dy >= 0 ? "down" : "up"
}

function transformOrigin(geometry: Geometry) {
  switch (geometry.side) {
    case "top":
      return `${geometry.originX}px 100%`
    case "bottom":
      return `${geometry.originX}px 0`
    case "left":
      return `100% ${geometry.originY}px`
    case "right":
      return `0 ${geometry.originY}px`
  }
}

// --------------------------------------------
// TooltipGroup
// --------------------------------------------

/**
 * One shared tooltip for a row (or rail) of triggers, usually icon buttons.
 * Every TooltipGroupItem inside it shows its label in the same bubble, which
 * travels between triggers instead of closing and reopening. Renders no
 * element of its own: put it around (or inside) the toolbar. Needs no
 * TooltipProvider.
 */
export function TooltipGroup({
  children,
  side = "top",
  sideOffset = 4,
  delayDuration = 400,
  skipDelayDuration = 300,
  closeDelay = 120,
  container,
}: TooltipGroupProps) {
  const portalContainer = usePortalContainer()
  const bubbleId = React.useId()

  const [state, setState] = React.useState<GroupState>({ activeId: null, phase: "closed" })
  const [labels, setLabels] = React.useState<Record<string, React.ReactNode>>({})
  const [placement, setPlacement] = React.useState<Placement | null>(null)
  const [layers, setLayers] = React.useState<Layer[]>([])
  const [resizeTick, setResizeTick] = React.useState(0)
  const [mounted, setMounted] = React.useState(false)

  // Read by the event handlers, which must stay stable.
  const stateRef = React.useRef(state)
  const options = React.useRef({ closeDelay, delayDuration, skipDelayDuration })
  useIsomorphicLayoutEffect(() => {
    options.current = { closeDelay, delayDuration, skipDelayDuration }
  })

  const elements = React.useRef(new Map<string, HTMLElement>())
  const openTimer = React.useRef<number | null>(null)
  const closeTimer = React.useRef<number | null>(null)
  const pendingId = React.useRef<string | null>(null)
  const lastClosedAt = React.useRef(Number.NEGATIVE_INFINITY)
  const pointerIsDown = React.useRef(false)
  // The next placement jumps instead of travelling (a reopen while closing).
  const jumpNext = React.useRef(false)
  // The item the bubble was last placed on.
  const placedId = React.useRef<string | null>(null)
  const layerKey = React.useRef(0)

  const measurerRef = React.useRef<HTMLDivElement>(null)
  const measureLabelRef = React.useRef<HTMLSpanElement>(null)

  React.useEffect(() => setMounted(true), [])

  const [actions] = React.useState<GroupActions>(() => {
    const commit = (next: GroupState) => {
      stateRef.current = next
      setState(next)
    }
    const clearOpen = () => {
      if (openTimer.current !== null) window.clearTimeout(openTimer.current)
      openTimer.current = null
      pendingId.current = null
    }
    const clearClose = () => {
      if (closeTimer.current !== null) window.clearTimeout(closeTimer.current)
      closeTimer.current = null
    }
    const isOpen = (phase: Phase) => phase === "delayed-open" || phase === "instant-open"

    const show = (id: string, phase: "delayed-open" | "instant-open") => {
      const current = stateRef.current
      if (current.phase === "closed") {
        commit({ activeId: id, phase })
      } else if (current.phase === "closing") {
        // Caught on its way out: stay, without a second pop, and jump.
        if (current.activeId !== id) jumpNext.current = true
        commit({ activeId: id, phase: "instant-open" })
      } else if (current.activeId !== id) {
        commit({ activeId: id, phase: current.phase })
      }
    }

    const hide = () => {
      clearOpen()
      clearClose()
      const current = stateRef.current
      if (!isOpen(current.phase)) return
      lastClosedAt.current = performance.now()
      commit({ activeId: current.activeId, phase: "closing" })
    }

    return {
      blur: (_id, related) => {
        // Focus moving to another trigger in the group: its focus moves the bubble.
        if (related instanceof HTMLElement) {
          for (const element of elements.current.values()) {
            if (element === related) return
          }
        }
        hide()
      },
      hide,
      focus: (id) => {
        // A click focuses too; Radix doesn't open on that, and neither do we.
        if (pointerIsDown.current) return
        clearOpen()
        clearClose()
        show(id, "instant-open")
      },
      pointerDown: () => {
        pointerIsDown.current = true
        document.addEventListener(
          "pointerup",
          () => {
            pointerIsDown.current = false
          },
          { once: true }
        )
        hide()
      },
      pointerEnter: (id) => {
        clearClose()
        const current = stateRef.current
        if (current.phase !== "closed") {
          show(id, "instant-open")
          return
        }
        if (performance.now() - lastClosedAt.current < options.current.skipDelayDuration) {
          show(id, "instant-open")
          return
        }
        // Still waiting for the first tip: it opens on whichever trigger the
        // pointer is on when the delay runs out.
        pendingId.current = id
        if (openTimer.current === null) {
          openTimer.current = window.setTimeout(() => {
            openTimer.current = null
            const target = pendingId.current
            pendingId.current = null
            if (target !== null) show(target, "delayed-open")
          }, options.current.delayDuration)
        }
      },
      pointerLeave: () => {
        clearClose()
        closeTimer.current = window.setTimeout(hide, options.current.closeDelay)
      },
      register: (id, element) => {
        if (element) elements.current.set(id, element)
        else elements.current.delete(id)
      },
      setLabel: (id, label) => {
        setLabels((prev) => (prev[id] === label ? prev : { ...prev, [id]: label }))
      },
      unregister: (id) => {
        elements.current.delete(id)
        if (pendingId.current === id) clearOpen()
        if (stateRef.current.activeId === id) {
          clearClose()
          lastClosedAt.current = Number.NEGATIVE_INFINITY
          commit({ activeId: null, phase: "closed" })
        }
      },
    }
  })

  // Timers die with the group.
  React.useEffect(
    () => () => {
      if (openTimer.current !== null) window.clearTimeout(openTimer.current)
      if (closeTimer.current !== null) window.clearTimeout(closeTimer.current)
    },
    []
  )

  const open = state.phase === "delayed-open" || state.phase === "instant-open"

  // Escape closes; a scroll under the trigger closes (as Radix Tooltip);
  // a window resize re-places without travelling.
  React.useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") actions.hide()
    }
    const onScroll = (event: Event) => {
      const id = stateRef.current.activeId
      const trigger = id === null ? undefined : elements.current.get(id)
      if (trigger && event.target instanceof Node && event.target.contains(trigger)) actions.hide()
    }
    const onResize = () => setResizeTick((tick) => tick + 1)
    document.addEventListener("keydown", onKeyDown)
    window.addEventListener("scroll", onScroll, { capture: true, passive: true })
    window.addEventListener("resize", onResize)
    return () => {
      document.removeEventListener("keydown", onKeyDown)
      window.removeEventListener("scroll", onScroll, { capture: true })
      window.removeEventListener("resize", onResize)
    }
  }, [open, actions])

  const activeLabel = state.activeId === null ? null : labels[state.activeId]

  // Place the bubble (and swap its label) whenever the active trigger, its
  // label or the viewport changes. Runs before paint, after the hidden
  // measurer has rendered the incoming label.
  useIsomorphicLayoutEffect(() => {
    const activeId = state.activeId
    if (activeId === null) {
      placedId.current = null
      setPlacement(null)
      setLayers([])
      return
    }
    const trigger = elements.current.get(activeId)
    const measurer = measurerRef.current
    const measureLabel = measureLabelRef.current
    if (!trigger || !measurer || !measureLabel) return

    const box = measurer.getBoundingClientRect()
    const labelBox = measureLabel.getBoundingClientRect()
    const geometry = place(trigger.getBoundingClientRect(), box.width, box.height, side, sideOffset)
    const moved = placedId.current !== null && placedId.current !== activeId
    const travels = moved && !jumpNext.current
    jumpNext.current = false
    placedId.current = activeId

    setPlacement((prev) => ({
      geometry,
      travel: travels && prev ? travelBetween(prev.geometry, geometry) : null,
    }))

    const width = Math.ceil(labelBox.width)
    if (travels) {
      const key = ++layerKey.current
      setLayers((prev) => {
        const leaving = prev.map((layer) => ({ ...layer, leaving: true }))
        return [
          ...leaving.slice(-MAX_LEAVING_LAYERS),
          { entering: true, key, label: activeLabel, leaving: false, width },
        ]
      })
    } else if (moved) {
      const key = ++layerKey.current
      setLayers([{ entering: false, key, label: activeLabel, leaving: false, width }])
    } else {
      // Same trigger: a fresh open, a label change or a resize. No fade.
      const key = ++layerKey.current
      setLayers((prev) =>
        prev.length === 0
          ? [{ entering: false, key, label: activeLabel, leaving: false, width }]
          : prev.map((layer) => (layer.leaving ? layer : { ...layer, label: activeLabel, width }))
      )
    }
  }, [state.activeId, activeLabel, resizeTick, side, sideOffset])

  const onBubbleAnimationEnd = (event: React.AnimationEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return
    if (stateRef.current.phase !== "closing") return
    stateRef.current = { activeId: null, phase: "closed" }
    setState(stateRef.current)
  }

  const removeLayer = React.useCallback((key: number) => {
    setLayers((prev) => prev.filter((layer) => layer.key !== key))
  }, [])

  const contextValue = React.useMemo<GroupContextValue>(
    () => ({ actions, bubbleId, describedId: open ? state.activeId : null }),
    [actions, bubbleId, open, state.activeId]
  )

  const target = container ?? portalContainer ?? (mounted ? document.body : null)
  const dataState = state.phase === "closing" ? "closed" : state.phase

  return (
    <GroupContext.Provider value={contextValue}>
      {children}
      {target &&
        state.activeId !== null &&
        createPortal(
          <>
            <div
              aria-hidden="true"
              ref={measurerRef}
              {...stylex.props(styles.content, groupStyles.measurer)}
              style={{ maxWidth: `calc(100vw - ${VIEWPORT_MARGIN * 2}px)` }}
            >
              <span ref={measureLabelRef} {...stylex.props(groupStyles.measureLabel)}>
                {activeLabel}
              </span>
            </div>
            {placement && (
              <div
                id={bubbleId}
                role="tooltip"
                data-state={dataState}
                data-side={placement.geometry.side}
                data-travel={placement.travel ?? undefined}
                onAnimationEnd={onBubbleAnimationEnd}
                {...stylex.props(
                  styles.content,
                  groupStyles.bubble,
                  motion.tip,
                  motionTravel[placement.travel ?? "still"]
                )}
                style={{
                  bottom: placement.geometry.bottom,
                  left: placement.geometry.left,
                  right: placement.geometry.right,
                  top: placement.geometry.top,
                  transformOrigin: transformOrigin(placement.geometry),
                }}
              >
                <VisuallyHidden>{activeLabel}</VisuallyHidden>
                {layers.map((layer) => (
                  <LabelLayer key={layer.key} layer={layer} onGone={removeLayer} />
                ))}
              </div>
            )}
          </>,
          target
        )}
    </GroupContext.Provider>
  )
}

// One label inside the bubble. An incoming one starts as motion.swapOut and
// flips to visible after its first style is computed, so the swap
// transition runs; a leaving one goes back to swapOut and is removed when
// its fade ends.
function LabelLayer({ layer, onGone }: { layer: Layer; onGone: (key: number) => void }) {
  const ref = React.useRef<HTMLSpanElement>(null)
  const [entered, setEntered] = React.useState(!layer.entering)

  useIsomorphicLayoutEffect(() => {
    if (entered) return
    // Commit the hidden style before showing, so the change transitions.
    ref.current?.getBoundingClientRect()
    setEntered(true)
  }, [entered])

  const hidden = layer.leaving || !entered
  return (
    <span
      aria-hidden="true"
      ref={ref}
      data-leaving={layer.leaving ? "" : undefined}
      onTransitionEnd={(event) => {
        if (event.target !== event.currentTarget) return
        if (layer.leaving && event.propertyName === "opacity") onGone(layer.key)
      }}
      {...stylex.props(groupStyles.layer, motion.swap, hidden && motion.swapOut)}
      style={{ width: layer.width }}
    >
      {layer.label}
    </span>
  )
}

// --------------------------------------------
// TooltipGroupItem
// --------------------------------------------

/**
 * A trigger in a TooltipGroup. Wraps exactly one element (Radix Slot), which
 * gets the pointer, focus and `aria-describedby` wiring.
 */
export function TooltipGroupItem({ label, children }: TooltipGroupItemProps) {
  const group = React.useContext(GroupContext)
  if (!group) throw new Error("TooltipGroupItem must be used inside a TooltipGroup")
  const { actions, bubbleId, describedId } = group
  const id = React.useId()

  useIsomorphicLayoutEffect(() => {
    actions.setLabel(id, label)
  }, [actions, id, label])

  React.useEffect(() => () => actions.unregister(id), [actions, id])

  const ref = React.useCallback(
    (element: HTMLElement | null) => actions.register(id, element),
    [actions, id]
  )

  return (
    <Slot
      ref={ref}
      aria-describedby={describedId === id ? bubbleId : undefined}
      data-tooltip-active={describedId === id ? "" : undefined}
      onPointerMove={(event: React.PointerEvent) => {
        // Touch doesn't open a tooltip (Radix Tooltip ignores touch too).
        if (event.pointerType === "touch") return
        actions.pointerEnter(id)
      }}
      onPointerLeave={(event: React.PointerEvent) => {
        if (event.pointerType === "touch") return
        actions.pointerLeave()
      }}
      onPointerDown={() => actions.pointerDown()}
      onFocus={() => actions.focus(id)}
      onBlur={(event: React.FocusEvent) => actions.blur(id, event.relatedTarget)}
    >
      {children}
    </Slot>
  )
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider }

export type TooltipProps = React.ComponentProps<typeof Tooltip>
