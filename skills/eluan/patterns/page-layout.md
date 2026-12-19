---
name: page-layout
---

# Page layout

## When this applies

Laying out any page or screen, and choosing how to show a collection of items. The router sends "Lay out a content page or show a collection" here. For the frame around an app's screens read [app-shell.md](./app-shell.md), and for a screen of figures, charts and tables read [dashboard.md](./dashboard.md); both build on this file.

Lay out with the layout primitives: [Stack](../components/stack.md) for vertical flow, [Row](../components/row.md) for a line, [Grid](../components/grid.md) for columns and [Box](../components/box.md) for padding or a child that takes the remaining space. Their `gap` and `pad` props take `--spacing-*` steps by name, so the page re-flows with `data-spacing` along with its components. Positioning, overflow and fixed widths aren't props: put those on a wrapper element you own.

## Two kinds of page

Decide which kind you're building before you set any text. The two use different type ramps, and mixing them is the most common way a screen goes wrong.

| Kind | What it is | Sits in |
| --- | --- | --- |
| **App screen** | A place to work: dashboards, lists, tables, settings, detail views. Dense, full of controls, visited every day. | An app shell with a [NavigationDrawer](../components/navigation-drawer.md) or a compact [Header](../components/header.md). |
| **Content page** | A place to read: marketing, landing, docs, articles, long-form help. | A site [Header](../components/header.md) and [Footer](../components/footer.md). |

When unsure: if the page has a sidebar, a table, filters or stat tiles, it's an app screen.

### Type ramp

Eluan has two type scales. The default is fluid and grows by a ratio, for reading. The app typeset is pinned to whole pixels (11, 12, 13, 14, 16, 20, 24) with line heights on a 4px grid, for working. An app of app screens pins it once, at the provider:

```tsx
<EluanProvider defaultTypeset="app">
```

On an app screen each variant keeps its role and takes a `size`, which puts headings on the same scale as the controls and tables beside them. Density doesn't change any of these sizes: `data-spacing` moves the room around text, never the text.

| Role | Content page | App screen | App typeset |
| --- | --- | --- | --- |
| Page title | `variant="title" as="h1"` | `variant="title" as="h1" size="xl"` | 20px, semibold |
| Line under the title | `variant="lead"` | `size="sm" tone="muted"` | 13px |
| Section heading | `variant="heading" as="h2"` | `variant="heading" as="h2" size="lg"` | 16px, semibold |
| Card, panel or group heading | `variant="subheading" as="h3"`, or CardTitle | `variant="subheading" as="h3" size="base"` | 14px, semibold |
| Body text | `variant="body"` | `size="sm"` | 13px |
| Meta, timestamps, helper text | `variant="caption" tone="muted"` | `variant="caption" tone="muted"` | 12px |
| A headline figure (a stat) | — | CardTitle in a stat tile, see [dashboard.md](./dashboard.md) | 20px, semibold |

`display` and `lead` are content-page variants. Don't use them on an app screen.

Without the app typeset pinned, the same `size` props still work, on the fluid scale: about 28, 22, 18, 14 and 12 pixels on a desktop. Pin the typeset; an app screen on the fluid scale sets every size between pixels.

On an app screen keep CardTitle for the figure in a stat tile; name any other card with the card heading from the table, placed in CardHeader, which also gives it a real heading element.

## Choosing components

| Situation | Use | Not |
| --- | --- | --- |
| Sections, fields or items one above another | [Stack](../components/stack.md) with a `gap` | margins on the children |
| A title with its actions, a row of buttons | [Row](../components/row.md), `justify="between"` for the ends | a flex spacer `div` |
| Cards or tiles in columns; a main and side column | [Grid](../components/grid.md) with `cols={{ base: 1, m: 2, l: 4 }}` | a Row that wraps: items don't line up |
| Items compared across the same attributes (users, invoices) | [Table](../components/table.md) | a grid of Cards: hard to scan across |
| Items that stand alone and are browsed (projects, plans, articles) | [Card](../components/card.md) in a grid | Table: crams rich content into cells |
| A few plans or options side by side with one recommended | Cards in a row, one primary Button in the recommended Card, the others `secondary` | a Table with Buttons in cells |
| Long secondary content the user may skip (FAQ, advanced settings) | [Accordion](../components/accordion.md) | many headings on one long page |
| One collapsible region | [Collapsible](../components/collapsible.md) | Accordion with one item |
| Settings grouped into sections | headings with [Typography](../components/typography.md), groups in [Fieldset](../components/fieldset.md) or [Card](../components/card.md), [Separator](../components/separator.md) between sections | nested Cards |
| Hierarchical data | [TreeView](../components/tree-view.md) | nested lists you build |
| Scrollable region inside a fixed panel | [ScrollArea](../components/scroll-area.md) | `overflow: auto` with custom scrollbars |
| Media at a fixed ratio | [AspectRatio](../components/aspect-ratio.md) or Image from [Media](../components/media.md) | padding-top hacks |
| Nothing to show yet | [empty-states.md](./empty-states.md) | an empty Table |

## Structure

Every page, top to bottom:

1. Header or NavigationDrawer (see [navigation.md](./navigation.md) and [app-shell.md](./app-shell.md)).
2. Optional page Banner.
3. Page heading: Breadcrumb if the page sits two or more levels deep, then the page title, then an optional line under it, with page actions aligned to the end of the title row.
4. Sections, each with a section heading and its content.

Take the title, the line under it and the section headings from the type ramp for the kind of page.

Spacing is the same for both kinds: the page is `<Stack as="main" pad="xl" gap="3xl">`; each section is `<Stack as="section" gap="md">` (heading to content); Cards in a grid are `<Grid gap="lg">`; a page header is `<Row justify="between" wrap gap="lg">`. <!-- REVIEW: the `pad="xl"` gutter matches the Dashboard example in docs/layout.md; `gap="3xl"` between sections and `gap="md"` under a heading are drafted from the scale. -->

A settings screen (eval t03) is an app screen: one column, sections for Profile, Notifications and Billing, each a heading plus a Fieldset or Card; Switches for notification toggles that save immediately; a Separator between sections.

## Rules

1. Decide whether the page is an app screen or a content page first, and take every text style from that ramp. Never mix the two ramps on one page. An app of app screens pins `defaultTypeset="app"` on EluanProvider.
2. Use Stack, Row and Grid for every gap and Box or `pad` for padding, with `--spacing-*` steps. Never put margins on children.
3. Limit reading width for text-heavy pages with a max width on your wrapper. <!-- REVIEW: no max-width token exists; agents will reach for a px value. Consider a container width token. -->
4. Use one `h1` per page and keep heading levels in order.
5. Don't nest Cards inside Cards. Use Separator or headings to divide a Card.
6. Use Table when users compare rows; use Cards when each item is looked at on its own.
7. Put one primary action per section at most.
8. In an existing app, reuse its page header, section and tile pieces before composing new ones. See [app-shell.md](./app-shell.md).

## Example

An app screen: a settings page.

```tsx
import { Card, CardContent, CardHeader, Label, Row, Separator, Stack, Switch, Typography } from "@eluan/core";

export function SettingsScreen() {
  return (
    <Stack as="main" pad="xl" gap="3xl">
      <Stack as="header" gap="xs">
        <Typography variant="title" as="h1" size="xl">Settings</Typography>
        <Typography size="sm" tone="muted">Changes save as you make them.</Typography>
      </Stack>

      <Stack as="section" gap="md" aria-labelledby="notifications-heading">
        <Typography variant="heading" as="h2" size="lg" id="notifications-heading">Notifications</Typography>
        <Card>
          <CardHeader>
            <Typography variant="subheading" as="h3" size="base">Email</Typography>
          </CardHeader>
          <CardContent>
            <Stack gap="md">
              <Row justify="between">
                <Label htmlFor="product-updates">Product updates</Label>
                <Switch id="product-updates" defaultChecked />
              </Row>
              <Separator />
              <Row justify="between">
                <Label htmlFor="weekly-digest">Weekly digest</Label>
                <Switch id="weekly-digest" />
              </Row>
            </Stack>
          </CardContent>
        </Card>
      </Stack>
    </Stack>
  );
}
```

A content page: the top of an article.

```tsx
import { Stack, Typography } from "@eluan/core";

export function ArticleIntro() {
  return (
    <Stack as="main" pad="xl" gap="3xl">
      <Stack as="header" gap="sm">
        <Typography variant="title" as="h1">Moving the billing run to Fridays</Typography>
        <Typography variant="lead">What changes for invoices raised late in the week, and what stays the same.</Typography>
      </Stack>

      <Stack as="section" gap="md" aria-labelledby="what-changes-heading">
        <Typography variant="heading" as="h2" id="what-changes-heading">What changes</Typography>
        <Typography>Invoices approved after Thursday noon now go out with the following week's run.</Typography>
      </Stack>
    </Stack>
  );
}
```

## Dos and don'ts

**Do:** set an app screen's title with `size`, so it sits on the same scale as its controls.

```tsx
<Typography variant="title" as="h1" size="xl">Invoices</Typography>
<Typography size="sm" tone="muted">Every invoice raised this quarter.</Typography>
```

**Don't:** use the content ramp on an app screen. The title and lead tower over the table and filters they introduce.

```tsx
<Typography variant="title" as="h1">Invoices</Typography>
<Typography variant="lead" tone="muted">Every invoice raised this quarter.</Typography>
```

**Do:** pick Table or Card by whether users compare or browse.

**Don't:** build a pricing comparison as three Cards each with a primary Button; give only the recommended plan the primary Button.

**Do:** lay out with Stack, Row and Grid, and wrap them in your own element only for position, overflow or width.

**Don't:** pass `className` or `style` to Card or other components for layout; they're dropped.

## Common agent mistakes

- Using `title`, `lead` and `heading` at their content sizes on a dashboard, next to navigation and tables set four steps smaller.
- Using CardTitle to name a panel on an app screen, which makes the panel's name as large as the page title.
- Adding a screen to an existing app by copying another screen's markup, instead of reusing the app's shared page header and section pieces.
