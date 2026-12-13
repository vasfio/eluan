# @eluan/core

> Accessible, themeable React UI components and marketing patterns — built on Radix UI primitives, StyleX, and Eluan tokens.

Part of the [Eluan](https://github.com/vasfio/eluan) design system.

## Install

```bash
npm install @eluan/core @eluan/tokens
yarn add @eluan/core @eluan/tokens
pnpm add @eluan/core @eluan/tokens
bun add @eluan/core @eluan/tokens
```

## Use

```tsx
// Import once at the entry of your app.
// styles.css bundles every token layer — no separate @eluan/tokens/css import needed.
import "@eluan/core/styles.css"

import { Button, EluanProvider } from "@eluan/core"

export default function App() {
  return (
    <EluanProvider defaultTheme="eluan">
      <Button>Hello</Button>
    </EluanProvider>
  )
}
```

Import an individual component entry when you want a narrower module:

```tsx
import { Button } from "@eluan/core/button"
```

## Theming

See the [theming guide](https://github.com/vasfio/eluan/blob/main/docs/theming.md) for `EluanProvider` setup, `useEluanTheme()`, and how to define a custom theme via `createTheme()`.

`eluan` is the only built-in theme and the default: concrete greys with blaze orange as the accent. A custom theme changes colour and fonts only. The look (flat cards on a paper ground, raised capsule controls, one lit primary button, recessed fields) is the same in every theme.

The provider drives five independent axes — `theme`, `mode`, `spacing`, `curves`, and `typeset` — and re-exports the token helpers so you don't need a second import:

```tsx
import { useEluanTheme, typeset, resolveTypesetSize } from "@eluan/core"

const { mode, setMode, typeset: pin, setTypeset } = useEluanTheme()
```

The defaults are `defaultTheme="eluan"`, `defaultSpacing="standard"`, `defaultCurves="sweeping"` and `defaultTypeset="auto"`; the mode follows the OS until you set one. `spacing` changes spacing and control sizes, not text size. `curves` rounds surfaces (cards, tables, dialogs); controls are always capsules. `typeset` is `"auto"` (fluid), `"app"` (a whole-pixel scale for app screens) or `"small"` / `"medium"` / `"large"` (one column of the fluid scale).

## Typography

Type sizes come from a fluid 10-step scale that resizes with the viewport. `Typography` applies a step's size, line height, and letter spacing together:

```tsx
import { Typography } from "@eluan/core"

<Typography variant="display">Ships fast</Typography>
<Typography variant="body">Body copy, fluid between 480px and 1024px.</Typography>
<Typography variant="caption" tone="muted">Footnote</Typography>
```

See [the typeset axis](https://github.com/vasfio/eluan/blob/main/docs/theming.md#the-typeset-axis) for the step table and the `data-typeset` pinning attribute, including `app`, the whole-pixel scale for app screens.

## Layout

`Stack`, `Row`, `Grid` and `Box` lay pages out from spacing tokens, so there's no utility framework to add and the layout re-flows with the spacing density:

```tsx
import { Button, Grid, Row, Stack, Typography } from "@eluan/core"

<Stack as="main" gap="2xl" pad="xl">
  <Row justify="between">
    <Typography variant="title" size="xl" as="h1">Dashboard</Typography>
    <Button>New project</Button>
  </Row>
  <Grid cols={{ base: 1, m: 2, l: 4 }} gap="lg">{cards}</Grid>
</Stack>
```

The same primitives hold a child's size (`shrink={false}`), fill a height (`height`, `minHeight`), pin overlays (`position`, `inset`) and clip or scroll (`overflow`). `Icon` sizes lucide icons to a size token and colours them with Typography's tones, and `VisuallyHidden` hides text from view but not from screen readers. See [the layout guide](https://github.com/vasfio/eluan/blob/main/docs/layout.md), including how to migrate from a utility framework.

## Using Eluan with agents

`@eluan/core` ships an agent skill: guidance that tells coding agents which component to use for a task, how to lay out an app screen or a content page, the rules each component follows, and which tokens to use. Install it into your project:

```bash
npx @eluan/core skill install        # add --app for an app of dashboards, tables and settings
```

That copies the skill to `.claude/skills/eluan` and adds a short block to `CLAUDE.md` (and to `AGENTS.md` if you keep one) telling agents to read it before they touch interface code. Commit both: a skill that only sits in `node_modules` is never read. Run the command again after upgrading `@eluan/core`; `npx @eluan/core skill status` says whether the installed copy is current.

Check interface code against the rules a pattern match can prove (raw colours and lengths, literal durations and curves on transitions and animations, `transition: all`, `className` on Eluan components, arithmetic on tokens, hand-sized icons, and with `--app` the app-screen type ramp):

```bash
npx @eluan/core check src
```

## What's included

Components span layout (`Stack`, `Row`, `Grid`, `Box`, `Card`, `Sheet`, `Drawer`), typography (`Typography`), forms (`Input`, `Select`, `Checkbox`, `RadioGroup`, `Switch`, `Slider`, etc.), data display (`Table`, `Tree View`, `Calendar`), navigation (`Tabs`, `Breadcrumb`, `Command`, `NavigationDrawer`), feedback (`Toast`, `Banner`, `Progress`), and overlays (`Dialog`, `Popover`, `Tooltip`, `ContextMenu`).

Full component list: see [Storybook](https://github.com/vasfio/eluan) or the source under `src/components/`.

## Security

`RichText` emits raw, unsanitized HTML through its `onValueChange` callback
(`editor.getHTML()`). Before persisting that HTML or rendering it back into the
DOM (for example via `dangerouslySetInnerHTML`), sanitize it with a library such
as [DOMPurify](https://github.com/cure53/DOMPurify). Only pass trusted/sanitized
HTML into the `value` prop.

## License

MIT
