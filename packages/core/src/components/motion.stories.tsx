import * as React from "react"
import * as stylex from "@stylexjs/stylex"
import type { Meta, StoryObj } from "@storybook/react"
import { PortalContainerProvider } from "../providers/portal-container"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./accordion"
import { Button } from "./button"
import { CodeBlock } from "./code-block"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./dropdown-menu"
import { Popover, PopoverContent, PopoverTrigger } from "./popover"
import { SegmentedControl, SegmentedControlItem } from "./segmented-control"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "./sheet"
import { Skeleton } from "./skeleton"
import { Spinner } from "./spinner"
import { Switch } from "./switch"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./tooltip"
import { Typography } from "./typography"

// Foundations/Motion: the tokens and every recipe, on the real components.
// Built from docs/motion/specimen.html. Story-only styles read the motion
// tokens like app code would; nothing here writes a duration or a curve.

type MotionSetting = "system" | "reduced" | "none"

const meta: Meta = {
  title: "Foundations/Motion",
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component: `
Quick, quiet, physical. Raised controls press in, thumbs and segments slide inside their wells, floating surfaces arrive from their trigger, sheets slide in from an edge, and flat things don't move.

Every duration, curve and distance is a token in \`@eluan/tokens\` (\`--duration-*\`, \`--ease-*\`, \`--motion-*\`), and reduced motion is handled by the tokens. Use the **Motion** control at the top of the page to set \`data-motion\` on this page: *System* follows your OS setting, *Reduced* removes movement and keeps fades, *None* takes every duration to near zero.

Spec: \`docs/motion.md\`.
        `,
      },
    },
  },
}

export default meta
type Story = StoryObj<typeof meta>

// --------------------------------------------
// Story-only motion
// --------------------------------------------

const staggerIn = stylex.keyframes({
  from: { opacity: 0, translate: "0 var(--motion-stagger-travel)" },
})

const styles = stylex.create({
  page: {
    backgroundColor: "var(--shell-ground)",
    color: "var(--container-fg)",
    display: "flex",
    flexDirection: "column",
    gap: "var(--spacing-3xl)",
    minHeight: "100vh",
    padding: "var(--spacing-2xl)",
  },
  bar: {
    alignItems: "center",
    backgroundColor: "var(--surface-bg)",
    borderColor: "var(--surface-border)",
    borderRadius: "var(--surface-radius)",
    borderStyle: "solid",
    borderWidth: 1,
    display: "flex",
    flexWrap: "wrap",
    gap: "var(--spacing-lg)",
    justifyContent: "space-between",
    padding: "var(--spacing-lg) var(--spacing-xl)",
    position: "sticky",
    top: "var(--spacing-md)",
    zIndex: 1,
  },
  section: {
    display: "flex",
    flexDirection: "column",
    gap: "var(--spacing-lg)",
  },
  grid: {
    display: "grid",
    gap: "var(--spacing-lg)",
    gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 22rem), 1fr))",
  },
  card: {
    backgroundColor: "var(--surface-bg)",
    borderColor: "var(--surface-border)",
    borderRadius: "var(--surface-radius)",
    borderStyle: "solid",
    borderWidth: 1,
    display: "flex",
    flexDirection: "column",
    gap: "var(--spacing-lg)",
    padding: "var(--spacing-xl)",
  },
  headRow: {
    alignItems: "center",
    display: "flex",
    gap: "var(--spacing-md)",
    justifyContent: "space-between",
  },
  stage: {
    alignItems: "center",
    display: "flex",
    flexGrow: 1,
    flexWrap: "wrap",
    gap: "var(--spacing-md)",
    justifyContent: "center",
    minHeight: "var(--size-4xl)",
    paddingBlock: "var(--spacing-lg)",
  },
  stageColumn: {
    flexDirection: "column",
  },
  stageTop: {
    alignItems: "stretch",
    justifyContent: "flex-start",
  },
  spec: {
    color: "var(--container-fg-alt)",
    fontFamily: "var(--font-mono)",
    fontSize: "var(--font-size-xs)",
    lineHeight: "var(--line-height-xs)",
  },
  field: {
    alignItems: "center",
    display: "inline-flex",
    fontSize: "var(--font-size-sm)",
    gap: "var(--spacing-sm)",
  },

  // Races: a dot crosses its track when the race is on.
  race: {
    display: "grid",
    gap: "var(--spacing-sm) var(--spacing-lg)",
    gridTemplateColumns: "minmax(9rem, auto) 1fr",
  },
  raceName: {
    fontFamily: "var(--font-mono)",
    fontSize: "var(--font-size-xs)",
  },
  raceUse: {
    color: "var(--container-fg-alt)",
    fontSize: "var(--font-size-xs)",
    gridColumn: "1 / -1",
    marginTop: "calc(var(--spacing-xs) * -1)",
  },
  track: {
    alignSelf: "center",
    backgroundColor: "var(--control-well-bg)",
    borderRadius: "var(--control-radius)",
    boxShadow: "var(--control-well-shadow)",
    height: "var(--size-xxs)",
    position: "relative",
  },
  rail: {
    height: "100%",
    width: "calc(100% - var(--size-xxs))",
  },
  mover: {
    height: "100%",
    transitionProperty: "translate",
    translate: "0 0",
    width: "100%",
  },
  moverGo: {
    translate: "100% 0",
  },
  timing: (duration: string, curve: string) => ({
    transitionDuration: duration,
    transitionTimingFunction: curve,
  }),
  dot: {
    backgroundColor: "var(--action-primary-bg)",
    borderRadius: "var(--radius-radius-full)",
    height: "var(--size-xxs)",
    width: "var(--size-xxs)",
  },

  amounts: {
    borderCollapse: "collapse",
    fontSize: "var(--font-size-sm)",
    width: "100%",
  },
  cell: {
    borderBottomColor: "var(--surface-border)",
    borderBottomStyle: "solid",
    borderBottomWidth: 1,
    paddingBlock: "var(--spacing-sm)",
    paddingInlineEnd: "var(--spacing-lg)",
    textAlign: "start",
    verticalAlign: "top",
  },
  mono: {
    fontFamily: "var(--font-mono)",
    fontSize: "var(--font-size-xs)",
    whiteSpace: "nowrap",
  },

  // Stagger: the recipe, written with the tokens as an app would.
  list: {
    display: "flex",
    flexDirection: "column",
    gap: "var(--spacing-xs)",
    listStyle: "none",
    margin: 0,
    padding: 0,
    width: "100%",
  },
  row: {
    animationDuration: "var(--duration-lg)",
    animationFillMode: "both",
    animationName: staggerIn,
    animationTimingFunction: "var(--ease-out)",
    backgroundColor: "var(--backgrounds-secondary)",
    borderRadius: "var(--curves-md)",
    display: "flex",
    fontSize: "var(--font-size-sm)",
    justifyContent: "space-between",
    padding: "var(--spacing-sm) var(--spacing-md)",
  },
  rowDelay: (index: number) => ({
    animationDelay: `calc(${Math.min(index, 5)} * var(--motion-stagger))`,
  }),
  muted: {
    color: "var(--container-fg-alt)",
  },
  skeletons: {
    display: "grid",
    gap: "var(--spacing-sm)",
    width: "min(100%, 12rem)",
  },
})

// --------------------------------------------
// Parts
// --------------------------------------------

const DURATIONS = [
  ["--duration-xs", "press down, small things leaving"],
  ["--duration-sm", "hover and colour, press release, tooltips, ticks"],
  ["--duration-md", "menus, popovers, selects, thumbs and segments"],
  ["--duration-lg", "dialogs, accordions, list entrances"],
  ["--duration-xl", "sheets and drawers only"],
] as const

const CURVES = [
  ["--ease-out", "entering, leaving, pressing"],
  ["--ease-in-out", "moving while on screen"],
  ["--ease-sheet", "sheets and drawers"],
  ["--ease-state", "colour changes"],
  ["--ease-bubble", "a pill or thumb landing in its well: a spring, one small rebound"],
] as const

const AMOUNTS = [
  ["--motion-press-scale", "How far a raised control gives when pressed."],
  ["--motion-pop-scale", "The size a floating surface starts from. Never from nothing."],
  ["--motion-shift", "How far a floating surface travels from its trigger."],
  ["--motion-stagger", "The gap between rows entering in sequence. Six rows at most."],
  ["--motion-stagger-travel", "How far a staggered row rises as it enters."],
  ["--motion-slide-duration", "A fill, chevron or panel sliding into place."],
  ["--motion-bubble-lead-duration", "A pill's leading edge leaving for the new segment."],
  ["--motion-bubble-trail-duration", "Its trailing edge following on the spring, and a switch thumb landing."],
  ["--motion-bubble-stretch", "How far a switch thumb stretches towards its far side while pressed."],
  ["--motion-spin-duration", "One turn of a spinner."],
  ["--motion-pulse-duration", "One breath of a skeleton."],
] as const

/** The curves race slowly enough for their shape to show. */
const CURVE_RACE_DURATION = "calc(var(--duration-xl) * 1.5)"

function Runner({ go, duration, curve }: { go: boolean; duration: string; curve: string }) {
  return (
    <div {...stylex.props(styles.track)}>
      <div {...stylex.props(styles.rail)}>
        <div {...stylex.props(styles.mover, styles.timing(duration, curve), go && styles.moverGo)}>
          <div {...stylex.props(styles.dot)} />
        </div>
      </div>
    </div>
  )
}

function Race({ title, children }: { title: string; children: (go: boolean) => React.ReactNode }) {
  const [go, setGo] = React.useState(false)
  return (
    <div {...stylex.props(styles.card)}>
      <div {...stylex.props(styles.headRow)}>
        <Typography variant="subheading" as="h3" size="base">
          {title}
        </Typography>
        <Button size="sm" variant="secondary" onClick={() => setGo((value) => !value)}>
          {go ? "Back" : "Play"}
        </Button>
      </div>
      <div {...stylex.props(styles.race)}>{children(go)}</div>
    </div>
  )
}

function Demo({
  title,
  description,
  spec,
  stage,
  children,
}: {
  title: string
  description: string
  spec: string
  stage?: stylex.StyleXStyles
  children: React.ReactNode
}) {
  return (
    <div {...stylex.props(styles.card)}>
      <div>
        <Typography variant="subheading" as="h3" size="base">
          {title}
        </Typography>
        <Typography variant="body" size="sm" tone="muted">
          {description}
        </Typography>
      </div>
      <div {...stylex.props(styles.stage, stage)}>{children}</div>
      <div {...stylex.props(styles.spec)}>{spec}</div>
    </div>
  )
}

function Section({ title, lead, children }: { title: string; lead: string; children: React.ReactNode }) {
  return (
    <section {...stylex.props(styles.section)}>
      <div>
        <Typography variant="heading" as="h2" size="lg">
          {title}
        </Typography>
        <Typography variant="body" tone="muted">
          {lead}
        </Typography>
      </div>
      {children}
    </section>
  )
}

/** The token's value as resolved on the story root, so the motion setting shows. */
function useResolved(root: React.RefObject<HTMLElement | null>, names: readonly string[], key: string) {
  const [values, setValues] = React.useState<Record<string, string>>({})
  React.useEffect(() => {
    const el = root.current
    if (!el) return
    const style = getComputedStyle(el)
    setValues(Object.fromEntries(names.map((name) => [name, style.getPropertyValue(name).trim()])))
  }, [root, names, key])
  return values
}

const EXPENSES = [
  ["Rent", "NT$ 28,000"],
  ["Groceries", "NT$ 6,420"],
  ["Transport", "NT$ 1,880"],
  ["Surf wax", "NT$ 350"],
  ["Coffee", "NT$ 2,140"],
] as const

const AMOUNT_NAMES = AMOUNTS.map(([name]) => name)

// --------------------------------------------
// The page
// --------------------------------------------

function MotionPage() {
  const root = React.useRef<HTMLDivElement>(null)
  const [setting, setSetting] = React.useState<MotionSetting>("system")
  const [replay, setReplay] = React.useState(0)
  const [osReduced, setOsReduced] = React.useState(false)
  const resolved = useResolved(root, AMOUNT_NAMES, setting)

  React.useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)")
    const update = () => setOsReduced(query.matches)
    update()
    query.addEventListener("change", update)
    return () => query.removeEventListener("change", update)
  }, [])

  return (
    <div
      ref={root}
      data-motion={setting === "system" ? undefined : setting}
      {...stylex.props(styles.page)}
    >
      {/* Overlays portal into the story root, so they follow its data-motion. */}
      <PortalContainerProvider container={root}>
        <TooltipProvider>
          <div {...stylex.props(styles.bar)}>
            <div>
              <Typography variant="title" as="h1" size="xl">
                Motion
              </Typography>
              <Typography variant="body" size="sm" tone="muted">
                Quick, quiet, physical. Motion follows the material.
              </Typography>
            </div>
            <div {...stylex.props(styles.field)}>
              <Typography variant="label" as="span" size="sm">
                Motion
              </Typography>
              <SegmentedControl
                size="sm"
                value={setting}
                onValueChange={(value) => setSetting(value as MotionSetting)}
              >
                <SegmentedControlItem value="system">System{osReduced ? " (reduced)" : ""}</SegmentedControlItem>
                <SegmentedControlItem value="reduced">Reduced</SegmentedControlItem>
                <SegmentedControlItem value="none">None</SegmentedControlItem>
              </SegmentedControl>
            </div>
          </div>

          <Section title="Tokens" lead="Five durations, five curves and a handful of amounts. Components never write a number of their own.">
            <div {...stylex.props(styles.grid)}>
              <Race title="Duration">
                {(go) =>
                  DURATIONS.map(([name, use]) => (
                    <React.Fragment key={name}>
                      <div {...stylex.props(styles.raceName)}>{name}</div>
                      <Runner go={go} duration={`var(${name})`} curve="var(--ease-out)" />
                      <div {...stylex.props(styles.raceUse)}>{use}</div>
                    </React.Fragment>
                  ))
                }
              </Race>
              <Race title="Curves">
                {(go) => (
                  <>
                    {CURVES.map(([name, use]) => (
                      <React.Fragment key={name}>
                        <div {...stylex.props(styles.raceName)}>{name}</div>
                        <Runner go={go} duration={CURVE_RACE_DURATION} curve={`var(${name})`} />
                        <div {...stylex.props(styles.raceUse)}>{use}</div>
                      </React.Fragment>
                    ))}
                    <div {...stylex.props(styles.raceName)}>linear</div>
                    <Runner go={go} duration={CURVE_RACE_DURATION} curve="linear" />
                    <div {...stylex.props(styles.raceUse)}>
                      spinners and progress only. Nothing eases in: a slow start reads as lag.
                    </div>
                  </>
                )}
              </Race>
            </div>
            <div {...stylex.props(styles.card)}>
              <table {...stylex.props(styles.amounts)}>
                <thead>
                  <tr>
                    <th {...stylex.props(styles.cell)}>Amount</th>
                    <th {...stylex.props(styles.cell)}>Here, now</th>
                    <th {...stylex.props(styles.cell)}>What it is</th>
                  </tr>
                </thead>
                <tbody>
                  {AMOUNTS.map(([name, use]) => (
                    <tr key={name}>
                      <td {...stylex.props(styles.cell, styles.mono)}>{name}</td>
                      <td {...stylex.props(styles.cell, styles.mono)}>{resolved[name] ?? ""}</td>
                      <td {...stylex.props(styles.cell)}>{use}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>

          <Section title="Recipes" lead="Ten named moves. Every component takes one of them, or none.">
            <div {...stylex.props(styles.grid)}>
              <Demo
                title="Press"
                description="Raised controls give under the finger. Down is faster than up."
                spec="scale --motion-press-scale · xs down, sm up · --ease-out"
              >
                <Button>Save changes</Button>
                <Button variant="secondary">Cancel</Button>
                <Button variant="ghost">Skip</Button>
              </Demo>

              <Demo
                title="Slide"
                description="Inside a well, the thumb or segment travels; it doesn't blink from place to place. The segment and the switch thumb bubble: the segment stretches towards the new choice, its leading edge first, and lands on a spring; the thumb stretches while pressed and lands the same way."
                spec="bubble: lead --motion-bubble-lead-duration (md) · --ease-out, trail --motion-bubble-trail-duration (xl) · --ease-bubble · stretch --motion-bubble-stretch"
                stage={styles.stageColumn}
              >
                <SegmentedControl defaultValue="day">
                  <SegmentedControlItem value="day">Day</SegmentedControlItem>
                  <SegmentedControlItem value="week">Week</SegmentedControlItem>
                  <SegmentedControlItem value="month">Month</SegmentedControlItem>
                </SegmentedControl>
                <label {...stylex.props(styles.field)}>
                  <Switch defaultChecked aria-label="Notify me" />
                  Notify me
                </label>
              </Demo>

              <Demo
                title="Pop"
                description="Menus and popovers grow from their trigger and leave faster than they came. Rows highlight instantly."
                spec="--motion-pop-scale + --motion-shift + fade · md in, sm out · --ease-out"
              >
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="secondary">Options</Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem>Rename</DropdownMenuItem>
                    <DropdownMenuItem>Duplicate</DropdownMenuItem>
                    <DropdownMenuItem>Move to…</DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem>Archive</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="secondary">Details</Button>
                  </PopoverTrigger>
                  <PopoverContent>
                    <Typography variant="body" size="sm">
                      Order #4821 left the warehouse on 12 March.
                    </Typography>
                  </PopoverContent>
                </Popover>
              </Demo>

              <Demo
                title="Tip"
                description="The first tooltip waits, then the next follow the pointer at once, with no animation."
                spec="400ms delay, 300ms skip · sm in, xs out · --ease-out"
              >
                {[
                  ["B", "Bold"],
                  ["I", "Italic"],
                  ["U", "Underline"],
                  ["S", "Strikethrough"],
                ].map(([letter, label]) => (
                  <Tooltip key={label}>
                    <TooltipTrigger asChild>
                      <Button size="icon" variant="secondary" aria-label={label}>
                        {letter}
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>{label}</TooltipContent>
                  </Tooltip>
                ))}
              </Demo>

              <Demo
                title="Rise"
                description="A dialog comes up from the centre while the page dims behind it. One move leads; the scrim supports."
                spec="--motion-pop-scale + fade · lg in, md out · --ease-out"
              >
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="secondary">Delete project…</Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Delete “Lazeance”?</DialogTitle>
                      <DialogDescription>Its pages and files go too. You can't undo this.</DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                      <Button variant="destructive">Delete</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </Demo>

              <Demo
                title="Sheet"
                description="The one long move in the system. Fast off the edge, a long soft landing."
                spec="--motion-sheet-travel · xl in, lg out · --ease-sheet"
              >
                <Sheet>
                  <SheetTrigger asChild>
                    <Button variant="secondary">Edit details</Button>
                  </SheetTrigger>
                  <SheetContent>
                    <SheetHeader>
                      <SheetTitle>Edit details</SheetTitle>
                      <SheetDescription>Under reduced motion the sheet fades instead of sliding.</SheetDescription>
                    </SheetHeader>
                    <SheetFooter>
                      <Button>Save</Button>
                    </SheetFooter>
                  </SheetContent>
                </Sheet>
              </Demo>

              <Demo
                title="Collapse"
                description="Content opens in place and pushes what's below it. The only move allowed to change layout."
                spec="height + fade · lg open, md close · --ease-out"
                stage={styles.stageTop}
              >
                <Accordion type="single" collapsible defaultValue="shipping">
                  <AccordionItem value="shipping">
                    <AccordionTrigger>Shipping</AccordionTrigger>
                    <AccordionContent>
                      Order #4821 left the warehouse on 12 March and arrives in three to five days.
                    </AccordionContent>
                  </AccordionItem>
                  <AccordionItem value="returns">
                    <AccordionTrigger>Returns</AccordionTrigger>
                    <AccordionContent>Send anything back within 30 days. We email a label as soon as you ask.</AccordionContent>
                  </AccordionItem>
                  <AccordionItem value="payment">
                    <AccordionTrigger>Payment</AccordionTrigger>
                    <AccordionContent>Charged to the card ending 6411 when the order ships.</AccordionContent>
                  </AccordionItem>
                </Accordion>
              </Demo>

              <Demo
                title="Stagger"
                description="When a view arrives, its rows follow one another. For entrances only, never for something opened fifty times a day."
                spec="--motion-stagger-travel + fade · lg · --ease-out · --motion-stagger apart"
                stage={styles.stageColumn}
              >
                <ul key={replay} {...stylex.props(styles.list)}>
                  {EXPENSES.map(([name, amount], index) => (
                    <li key={name} {...stylex.props(styles.row, styles.rowDelay(index))}>
                      <span>{name}</span>
                      <span {...stylex.props(styles.muted)}>{amount}</span>
                    </li>
                  ))}
                </ul>
                <Button size="sm" variant="secondary" onClick={() => setReplay((count) => count + 1)}>
                  Replay
                </Button>
              </Demo>

              <Demo
                title="Swap"
                description="One icon replaces another in the same spot. A touch of blur hides the crossing. Press copy."
                spec="fade + --motion-swap-scale + --motion-swap-blur · sm · --ease-out"
                stage={styles.stageTop}
              >
                <CodeBlock code="pnpm add @eluan/core" language="bash" showCopyButton />
              </Demo>

              <Demo
                title="Loop"
                description="Waiting. The only motion that runs unasked, and it keeps running under reduced motion: a frozen spinner says nothing."
                spec="--motion-spin-duration, linear · --motion-pulse-duration"
              >
                <Spinner size="lg" />
                <div {...stylex.props(styles.skeletons)}>
                  <Skeleton width="70%" />
                  <Skeleton width="100%" />
                  <Skeleton width="85%" />
                </div>
              </Demo>
            </div>
          </Section>
        </TooltipProvider>
      </PortalContainerProvider>
    </div>
  )
}

export const Overview: Story = {
  render: () => <MotionPage />,
}
