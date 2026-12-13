import * as React from "react"

import { motion } from "./motion-shared"

// ============================================
// Sliding indicator
// ============================================
// Internal module: not exported from the package. The selected segment of
// SegmentedControl and the selected trigger of Tabs is one element inside the
// track (an `aria-hidden` span, drawn before the triggers) that travels from
// the old selection to the new one.
//
// It is measured from the active trigger and re-measured whenever the
// selection changes (controlled or not: a MutationObserver watches
// `data-state`) or anything changes size (a ResizeObserver on the track and
// every trigger: labels, fonts, density, container width). Until it is
// measured (on the server, before hydration, or while the track has no
// layout) it isn't rendered and the active trigger keeps its own raised
// styling, so the selection always shows.
//
// It is placed by its edges, `left` and `right` (plus `top` and `height`),
// against the track's padding box. Physical edges, which is also right in RTL.
//
// Only a change of selection animates. The hook then reports which way the
// pill travels, and the component picks `motion.bubbleForward` (moving right)
// or `motion.bubbleBack` (moving left): the leading edge leaves first and
// fast, the trailing edge follows on a spring, so the pill stretches in
// flight and lands. On first measurement, and when only sizes change (a
// resize, a font load, density, a full-width track's container), the
// direction is null and the component uses `motion.state`, which times no
// edge: the pill is simply where it should be, and any flight in progress is
// cancelled rather than eased to the new size.

export type IndicatorDirection = "forward" | "back"

export interface IndicatorGeometry {
  height: number
  left: number
  right: number
  top: number
}

export interface SlidingIndicator {
  /** Which way the last selection change moved it; null when it shouldn't animate. */
  direction: IndicatorDirection | null
  geometry: IndicatorGeometry
}

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect

function measureIndicator(
  list: HTMLElement
): { active: HTMLElement; geometry: IndicatorGeometry } | null {
  const active = list.querySelector<HTMLElement>('[role="tab"][data-state="active"]')
  if (!active) return null
  const listRect = list.getBoundingClientRect()
  const activeRect = active.getBoundingClientRect()
  if (activeRect.width === 0 || activeRect.height === 0) return null
  // Undo any transform on an ancestor (a popover or dialog scaling in), so
  // the values are in the track's own pixels.
  const scaleX =
    list.offsetWidth > 0 && Math.abs(listRect.width - list.offsetWidth) >= 1
      ? listRect.width / list.offsetWidth
      : 1
  const scaleY =
    list.offsetHeight > 0 && Math.abs(listRect.height - list.offsetHeight) >= 1
      ? listRect.height / list.offsetHeight
      : 1
  // The absolutely positioned indicator is placed against the padding box,
  // inside the borders.
  const borderRight = Math.max(0, list.offsetWidth - list.clientWidth - list.clientLeft)
  return {
    active,
    geometry: {
      height: activeRect.height / scaleY,
      left: (activeRect.left - listRect.left) / scaleX - list.clientLeft,
      right: (listRect.right - activeRect.right) / scaleX - borderRight,
      top: (activeRect.top - listRect.top) / scaleY - list.clientTop,
    },
  }
}

function sameGeometry(a: IndicatorGeometry, b: IndicatorGeometry) {
  return a.left === b.left && a.right === b.right && a.top === b.top && a.height === b.height
}

function travelDirection(from: IndicatorGeometry, to: IndicatorGeometry): IndicatorDirection {
  if (to.left !== from.left) return to.left > from.left ? "forward" : "back"
  // Same left edge: whichever way the right edge went (a narrower segment to
  // the right of a wider one never shares its left edge, so this is rare).
  return to.right <= from.right ? "forward" : "back"
}

/**
 * Measures the active `[role="tab"]` in `listRef` and reports where the
 * indicator goes, and whether (and which way) it should travel there.
 */
export function useSlidingIndicator(
  listRef: React.RefObject<HTMLElement | null>
): SlidingIndicator | null {
  const [indicator, setIndicator] = React.useState<SlidingIndicator | null>(null)

  useIsomorphicLayoutEffect(() => {
    const list = listRef.current
    if (!list) return

    // The trigger the indicator was last measured on: a different one means
    // the selection changed, the same one means only sizes did.
    let lastActive: HTMLElement | null = null

    const update = () => {
      const measured = measureIndicator(list)
      if (!measured) {
        lastActive = null
        setIndicator(null)
        return
      }
      const selectionChanged = lastActive !== null && measured.active !== lastActive
      lastActive = measured.active
      const { geometry } = measured
      setIndicator((prev) => {
        // Nothing moved: keep the direction, so a re-measure that finds the
        // same place (a ResizeObserver tick right after a selection change)
        // doesn't cancel the flight.
        if (prev && sameGeometry(prev.geometry, geometry)) return prev
        return {
          direction:
            prev && selectionChanged ? travelDirection(prev.geometry, geometry) : null,
          geometry,
        }
      })
    }

    const resizeObserver =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(update) : null
    const observeSizes = () => {
      if (!resizeObserver) return
      resizeObserver.disconnect()
      resizeObserver.observe(list)
      list.querySelectorAll('[role="tab"]').forEach((tab) => resizeObserver.observe(tab))
    }
    const mutationObserver =
      typeof MutationObserver !== "undefined"
        ? new MutationObserver(() => {
            observeSizes()
            update()
          })
        : null

    update()
    observeSizes()
    mutationObserver?.observe(list, {
      attributeFilter: ["data-state"],
      attributes: true,
      childList: true,
      subtree: true,
    })

    return () => {
      resizeObserver?.disconnect()
      mutationObserver?.disconnect()
    }
  }, [listRef])

  return indicator
}

/** The recipe that times the indicator: a bubble while travelling, else none for its edges. */
export function indicatorMotion(direction: IndicatorDirection | null) {
  if (direction === "forward") return motion.bubbleForward
  if (direction === "back") return motion.bubbleBack
  return motion.state
}

/** The indicator's inline geometry and its direction attribute. */
export function indicatorAttributes(indicator: SlidingIndicator) {
  const { geometry } = indicator
  return {
    "data-direction": indicator.direction ?? undefined,
    style: {
      height: geometry.height,
      left: geometry.left,
      right: geometry.right,
      top: geometry.top,
    } satisfies React.CSSProperties,
  }
}
