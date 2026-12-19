---
name: app-shell
---

# App shell

## When this applies

Scaffolding an app, or adding a screen to one that exists. The shell is the frame every screen shares: the navigation, the content column, and the small pieces each screen is built from. The router sends "Scaffold an app or add a screen to one" here.

Every screen inside a shell is an app screen: take its text from the app-screen ramp in [page-layout.md](./page-layout.md).

Eluan ships the navigation and the layout primitives. The page header, section and region states below are app-level: compose them once in your app and reuse them. Mark each `// eluan: composed, no component for {intent}`.

## Choosing components

| Situation | Use | Not |
| --- | --- | --- |
| An app with several sections the user moves between all day | [NavigationDrawer](../components/navigation-drawer.md) inside `NavigationDrawerLayout` | a sidebar built from Sheet, Drawer or your own `aside` |
| A small app with two to four destinations | [Header](../components/header.md) with `items` | NavigationDrawer: a rail for three links wastes the width |
| The scrolling column that holds each screen | `<Stack as="main" pad="xl" gap="3xl">` | a `div` with padding you wrote |
| A screen's title, description and actions | a page header you compose once (see Structure) | a different title block on each screen |
| A titled block of a screen | a section you compose once: `Stack as="section"` with a section heading | Cards used only to draw boxes round sections |
| A region is loading | [Skeleton](../components/skeleton.md) shaped like the content | a Spinner centred in the page, or an empty state that flashes first |
| A region failed to load | [Banner](../components/banner.md) `variant="destructive"` `position="inline"` with a retry Button | a Toast, or nothing |
| A region has nothing yet | [empty-states.md](./empty-states.md) | an empty Table |
| Views of one thing inside a screen | [Tabs](../components/tabs.md) | more NavigationDrawer items |

## Structure

**The shell**, outside in:

0. `<EluanProvider defaultTypeset="app">` at the app's root, which pins the whole-pixel app type scale for every screen.
1. A full-height wrapper: `<Box height="screen">`. NavigationDrawerLayout fills its parent, so the parent needs a bounded height.
2. `NavigationDrawerLayout` with your sidebar: a NavigationDrawerHeader for the app name, NavigationDrawerContent with the items, and a NavigationDrawerFooter for the account, help and sign out.
3. One `<Stack as="main" pad="xl" gap="3xl">` as the layout's child. Every screen renders inside it, so no screen sets its own page padding or section spacing.

NavigationDrawerLayout draws the shell as one ground: the sidebar, the bar and the content all sit straight on the page colour, with no line between them. The cards in the content are what mark where content starts. Don't add a background, border or shadow to any of it; see [look.md](../foundations/look.md).

**A screen**, top to bottom, as direct children of that `main`:

1. Page header: the title (`variant="title" as="h1" size="xl"`), an optional one-line description (`size="sm" tone="muted"`), and page actions at the end of the row.
2. Optional page Banner, for something wrong with the whole screen.
3. Controls that scope the whole screen, if any (see [dashboard.md](./dashboard.md)).
4. Sections: each a `Stack as="section" gap="md"` with a section heading (`variant="heading" as="h2" size="lg"`), tied to the section by `aria-labelledby`.

**A region's states.** Any region that loads data shows exactly one of four things, checked in this order: the error, the skeleton, the empty state, the content. Decide all four when you build the region, not when a bug report arrives.

**Where the pieces live.** Put the composed pieces (page header, section, region states, and anything else two screens share) in one module of your app. A screen imports them; it never re-declares them.

### Adding a screen to an existing app

1. Read the shell and one existing screen first. Find the module with the shared pieces.
2. Build the new screen from those pieces. If a second screen needs something only one screen has, move it to the shared module rather than copying it.
3. Check the shared pieces against this skill before you rely on them: the type ramp, tokens, no `className` on Eluan components. If one breaks a rule, fix the shared piece so every screen gets the fix. Don't copy the mistake into a new screen, and don't fork a corrected copy for yours.
4. Add the screen to the navigation with its own icon, and mark it current.

## Rules

1. Use one primary navigation: NavigationDrawer or Header, never both.
2. Put page padding and section spacing on the shell's `main`, once. Screens add none.
3. Give every screen exactly one page header, built from the same composed piece.
4. Take all text from the app-screen ramp. Don't use `display` or `lead`, and don't use `title` or `heading` without `size`.
5. Give every region that loads data all four states: error, loading, empty, content.
6. Navigate with real links: `NavigationDrawerItem asChild` around your router's link, with `active` and `aria-current="page"` on the current one, and an `aria-label` so the collapsed rail has names.
7. Keep shared composed pieces in one module. Don't declare a page header, a tile or a table helper inside a screen file.
8. Don't draw a Card round a whole section just to separate it. The section heading and the spacing do that.
9. Leave surfaces on their default elevation, which is flat. Don't pass `elevation="none"` to make cards "cleaner" (that is the outline, for a drop zone or a placeholder), and don't raise every card with `elevation="sm"`.

## Example

A shell, its shared pieces and one screen. `pathname` comes from your router; the links are plain anchors here so the example stands alone.

```tsx
// eluan: composed, no component for page header, section or region states
import {
  Banner,
  Box,
  Button,
  NavigationDrawerContent,
  NavigationDrawerGroup,
  NavigationDrawerHeader,
  NavigationDrawerItem,
  NavigationDrawerLayout,
  Row,
  Skeleton,
  Stack,
  Typography,
  VisuallyHidden,
} from "@eluan/core";
import { FileText, LayoutDashboard, Settings, Users } from "lucide-react";
import type { ReactNode } from "react";

const destinations = [
  { href: "/", label: "Overview", icon: <LayoutDashboard aria-hidden="true" /> },
  { href: "/invoices", label: "Invoices", icon: <FileText aria-hidden="true" /> },
  { href: "/customers", label: "Customers", icon: <Users aria-hidden="true" /> },
  { href: "/settings", label: "Settings", icon: <Settings aria-hidden="true" /> },
];

function Sidebar({ pathname }: { pathname: string }) {
  return (
    <>
      <NavigationDrawerHeader>
        <Typography variant="label" weight="semibold">Ledger</Typography>
      </NavigationDrawerHeader>
      <NavigationDrawerContent>
        <NavigationDrawerGroup>
          {destinations.map(({ href, label, icon }) => {
            const current = pathname === href;
            return (
              <NavigationDrawerItem
                key={href}
                asChild
                icon={icon}
                active={current}
                aria-current={current ? "page" : undefined}
                aria-label={label}
              >
                <a href={href}>{label}</a>
              </NavigationDrawerItem>
            );
          })}
        </NavigationDrawerGroup>
      </NavigationDrawerContent>
    </>
  );
}

export function AppShell({ pathname, children }: { pathname: string; children: ReactNode }) {
  return (
    <Box height="screen">
      <NavigationDrawerLayout sidebar={<Sidebar pathname={pathname} />}>
        <Stack as="main" pad="xl" gap="3xl">
          {children}
        </Stack>
      </NavigationDrawerLayout>
    </Box>
  );
}

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <Row as="header" justify="between" align="start" wrap gap="lg">
      <Stack gap="xs">
        <Typography variant="title" as="h1" size="xl">{title}</Typography>
        {description && <Typography size="sm" tone="muted">{description}</Typography>}
      </Stack>
      {actions}
    </Row>
  );
}

export function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <Stack as="section" gap="md" aria-labelledby={id}>
      <Typography variant="heading" as="h2" size="lg" id={id}>{title}</Typography>
      {children}
    </Stack>
  );
}

export function RegionLoading() {
  return (
    <Stack gap="sm" aria-busy="true">
      <VisuallyHidden>Loading</VisuallyHidden>
      <Skeleton width="40%" />
      <Skeleton width="90%" />
      <Skeleton width="75%" />
    </Stack>
  );
}

export function RegionError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <Banner
      variant="destructive"
      position="inline"
      role="alert"
      action={<Button type="button" size="sm" variant="secondary" onClick={onRetry}>Try again</Button>}
    >
      {message}
    </Banner>
  );
}

export function CustomersScreen({ pathname }: { pathname: string }) {
  return (
    <AppShell pathname={pathname}>
      <PageHeader
        title="Customers"
        description="Everyone you have invoiced this year."
        actions={<Button type="button">Add customer</Button>}
      />
      <Section id="recent-heading" title="Recently active">
        <RegionLoading />
      </Section>
    </AppShell>
  );
}
```

## Dos and don'ts

**Do:** let the shell own the page padding and the gap between sections.

**Don't:** wrap each screen in its own padded `div`, so screens drift apart by a few pixels.

**Do:** give a failed region a Banner with a retry, and keep the rest of the screen working.

**Don't:** replace the whole screen with an error, or leave a skeleton up forever when the request failed.

**Do:** fix a shared piece that breaks a rule, once, for every screen.

**Don't:** copy an existing screen's markup into a new file and carry its mistakes along.

## Common agent mistakes

- Building a new screen by copying the nearest existing one without reading this skill, so the copy inherits every drift in the original.
- Declaring `Tile`, `Numeric` or `PageHeader` again inside each screen file instead of importing the shared one.
- Forgetting the bounded height round NavigationDrawerLayout, so the sidebar collapses to the height of its content.
- Shipping only the content state of a region, with no skeleton, error or empty state.
