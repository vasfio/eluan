---
name: NavigationMenu
use_when: A site header needs a row of top-level navigation links, some of which open a panel of further links.
instead_of: Header for a complete site header with a mobile menu; NavigationDrawer for an app's side navigation; Tabs to switch views within a page; DropdownMenu for actions.
source: packages/core/src/components/navigation-menu.tsx
---

# NavigationMenu

## 1. Overview

NavigationMenu is a horizontal row of site navigation: triggers that open panels of links (including multi-column "megamenu" panels) and plain top-level links. It wraps Radix NavigationMenu and renders a `<nav>` landmark. The root adds the shared panel viewport for you. The bar is flat: no fill, no shadow, no ring. It sits straight on the header or page that holds it, and that container is the raised thing if anything is. Triggers and links on it are subtle text links, never buttons; only the dropdown panel floats. `NavigationMenuBarLink` is a plain link that matches a trigger, and `NavigationMenuPanelLink` is a row inside a panel.

## 2. When to use

- A marketing or documentation site header: Products, Solutions, Resources panels plus Pricing and Docs links.
- Navigation where each top-level area has several destinations worth previewing in a panel.

### When not to use

- A complete site header with logo, actions and a phone menu → use [Header](./header.md).
- The main navigation of an app with many sections → use [NavigationDrawer](./navigation-drawer.md).
- Switching between views of the same page → use [Tabs](./tabs.md).
- A list of actions → use [DropdownMenu](./dropdown-menu.md).
- An editor's File/Edit/View commands → use [Menubar](./menubar.md).
- Showing where the page sits in a hierarchy → use [Breadcrumb](./breadcrumb.md).

<!-- REVIEW: choice against Header and NavigationDrawer drafted; docs describe NavigationMenu as "for use in headers and site navigation" without comparing. -->

## 3. Anatomy

1. **Root** (`NavigationMenu`): a `<nav aria-label="Main">` that also renders the panel viewport.
2. **List** (`NavigationMenuList`): the bar. Flat: no background, no shadow, no ring and no padding of its own, items `--spacing-xxs` apart. It takes the surface of whatever holds it.
3. **Item** (`NavigationMenuItem`): one top-level entry, holding a trigger and content, or a single link.
4. **Trigger** (`NavigationMenuTrigger`): a button that opens the item's panel. Quiet text on the bar, never a button shape: `--size-md` tall, `--spacing-sm` inline padding, `--font-size-sm` in muted ink, `--curves-control`, with a chevron that turns up while open.
5. **Bar link** (`NavigationMenuBarLink`): a plain link in the bar that looks exactly like a trigger without the chevron. `active` marks the current page.
6. **Content** (`NavigationMenuContent`): the panel body for one trigger, padded `--spacing-lg`. Put your own layout of links inside.
7. **Panel link** (`NavigationMenuPanelLink`): a full-width row link inside a panel, `--font-size-sm`, with a quiet hover tint.
8. **Link** (`NavigationMenuLink`): the unstyled Radix link, for when you style the anchor yourself. Use `asChild` around your own `<a>` or router link.
9. **Viewport** (`NavigationMenuViewport`): the shared floating panel that shows the open content. `--container-bg` with a `--container-border` border, `--curves-lg` radius and `--elevation-4`, anchored under the left edge of the bar. Rendered by the root; never add one yourself.
10. **Indicator** (`NavigationMenuIndicator`, optional): a small arrow under the open trigger. Place it as the last child of the list.
11. **Trigger style** (`navigationMenuTriggerStyle()`): returns the trigger's class names, for a router link you render through `NavigationMenuLink asChild`. NavigationMenuBarLink applies it for you.

## 4. Variants

NavigationMenu has no variants. Triggers and bar links share one look; only the trigger has a chevron.

## 5. Sizes

NavigationMenu has no size prop. Triggers and bar links are `--size-md` tall (a small control) with `--spacing-sm` inline padding, so they follow the density axis.

## 6. States

| State | Looks like | Notes |
| --- | --- | --- |
| Default | Muted text (`--interactive-fg-alt`) on the bar, no fill | Triggers and bar links alike. |
| Hover | A soft `--interactive-bg-hover` tint and `--interactive-fg` text | Gated behind `(hover: hover) and (pointer: fine)`. Hovering a trigger opens its panel after 200ms. |
| Focus | 1px `--interactive-border-focus` outline, 1px offset, on `:focus-visible` | Never remove or restyle the focus ring. |
| Open | The trigger keeps the hover tint and ink; the chevron rotates 180° | |
| Active | Full ink (`--interactive-fg`) at medium weight, no fill | `active` on NavigationMenuBarLink or NavigationMenuLink; also sets `aria-current="page"`. |
| Disabled | `--interactive-fg-disabled` text and a not-allowed cursor | |

The indicator arrow is filled with `--container-bg-alt` while the panel is `--container-bg`, so it reads as a separate grey chip rather than part of the panel. Leave the indicator out unless you need it. <!-- REVIEW: source finding (navigation-menu.tsx indicatorArrow), not listed in the fix plan; W8 also notes its inline shadow literal. -->

## 7. Content guidelines

- Label triggers and top-level links with one or two nouns: "Products", "Resources", "Pricing".
- Use sentence case.
- In panels, give each link a short title and, for megamenus, a one-line description of the destination.
- Group panel links under small headings when a panel has more than one column.
- Keep a trigger's panel to links. Put one promotional card at most beside them.

| Do | Don't |
| --- | --- |
| Pricing | See our pricing plans |
| Resources | More |
| Integrations: connect Slack, GitHub and Linear | Click to learn about integrations |

## 8. Rules

1. Put a plain top-level link in the bar with `NavigationMenuBarLink`, never a Button. It matches the triggers exactly; don't restyle it.
2. Put links inside panels with `NavigationMenuPanelLink`. For a router link, wrap it: `<NavigationMenuLink asChild><Link className={navigationMenuTriggerStyle()} /></NavigationMenuLink>` in the bar. Never pass `className` or `style` to the Eluan parts themselves.
3. The bar is flat and takes its container's surface. Put it in a [Header](./header.md) or straight on the page; if the bar should read as raised, raise the container, not the menu. Don't wrap triggers or links in raised, filled or bordered shapes.
4. Never render `NavigationMenuViewport`; the root already does.
5. Mark the current page with `active` on the bar or panel link. It sets `aria-current="page"` and shows the link in full ink at medium weight.
6. Give the root an `aria-label` when the page has more than one `<nav>`, for example `aria-label="Primary"`.
7. Leave `orientation` horizontal. The list is always laid out as a row; `vertical` changes only the arrow keys.
8. Pair it with a phone layout. NavigationMenu has no mobile menu; use [Header](./header.md) or a [Sheet](./sheet.md) below 768px. <!-- REVIEW: drafted; source only switches the panel to full width below 768px. -->

## 9. Dos and don'ts

**Do:** put a plain link in the bar with NavigationMenuBarLink.

```tsx
<NavigationMenuItem>
  <NavigationMenuBarLink href="/pricing">Pricing</NavigationMenuBarLink>
</NavigationMenuItem>
```

**Don't:** use a Button, or a bare anchor outside the menu's link.

```tsx
<NavigationMenuItem>
  <Button variant="ghost" onClick={() => (window.location.href = "/pricing")}>
    Pricing
  </Button>
</NavigationMenuItem>
```

**Do:** mark the current page with `active`.

```tsx
<NavigationMenuBarLink href="/docs" active>
  Docs
</NavigationMenuBarLink>
```

**Don't:** fake the current page with a filled or raised shape.

```tsx
<NavigationMenuItem>
  <Button variant="tertiary" asChild>
    <a href="/docs">Docs</a>
  </Button>
</NavigationMenuItem>
```

## 10. Accessibility

- Role: the root is a `navigation` landmark named "Main" by default. Triggers are buttons with `aria-expanded` and `aria-controls`; links are links.
- Label: triggers and links are named by their text. Override the landmark name with `aria-label` when there are several navs.
- Keyboard: Tab moves through triggers and top-level links. Enter or Space toggles a panel. ArrowLeft and ArrowRight move between top-level items, Home and End jump to the ends, and ArrowDown moves focus into an open panel. Escape closes the panel and returns focus to its trigger.
- Focus: a panel doesn't trap focus; tabbing past its last link moves on through the page. Selecting a link closes the panel.
- Current page: `active` on NavigationMenuBarLink, NavigationMenuPanelLink or NavigationMenuLink adds `aria-current="page"`.
- Contrast: handled by the theme. Don't override colours. Focus shows as the `--interactive-border-focus` outline, distinct from the hover tint.

## 11. Behaviour

- Positioning: the viewport opens under the list, aligned to its left edge, `--spacing-xs` below. It sizes to the open panel's content at 768px and up.
- Responsive: below 768px the viewport and panels stretch to full width. There is no collapsed or mobile menu.
- Overflow and truncation: set your panel layout's width yourself (a grid or column inside the content). Nothing truncates.
- Hover timing: panels open 200ms after the pointer enters a trigger (`delayDuration`); moving between triggers within 300ms skips the delay (`skipDelayDuration`).
- Motion: the viewport pops down from the menu bar over 200ms and leaves in 150ms (only the fade under reduced motion). Moving between items swaps the panel and resizes the viewport at once, without sliding. Trigger and link colours change over 150ms and the chevron turns over 200ms. Don't add more.

## 12. API

<!-- api:start -->
### NavigationMenu

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string` | | Controlled value of the open item (`""` when none). |
| `defaultValue` | `string` | | Initially open item when uncontrolled. |
| `onValueChange` | `(value: string) => void` | | Called when a panel opens or closes. |
| `delayDuration` | `number` | `200` | Hover delay before a panel opens, in ms. |
| `skipDelayDuration` | `number` | `300` | Window in which moving to another trigger opens it at once, in ms. |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | Arrow-key direction only; the layout stays a row. |
| `aria-label` | `string` | `"Main"` | Name of the navigation landmark. |
| `...props` | Radix `NavigationMenu.Root` props without `className`, `style` | | `dir`. |

### NavigationMenuList, NavigationMenuItem

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` (Item) | `string` | generated | Identifies the item for the root `value`. |
| `...props` | Radix `List` / `Item` props | | `className` and `style` are omitted from List. Item is the re-exported Radix part. |

### NavigationMenuTrigger, NavigationMenuContent

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `disabled` (Trigger) | `boolean` | `false` | Prevents opening. |
| `forceMount` (Content) | `true` | | Keeps the panel mounted when closed. |
| `...props` | Radix `Trigger` / `Content` props without `className`, `style` | | `onEscapeKeyDown`, `onPointerDownOutside` on Content. |

### NavigationMenuLink

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `asChild` | `boolean` | `false` | Renders your anchor or router link with the link behaviour. |
| `active` | `boolean` | `false` | Marks the current page: adds `aria-current="page"`. |
| `onSelect` | `(event: Event) => void` | | Called on selection; `event.preventDefault()` keeps the panel open. |
| `...props` | Radix `NavigationMenu.Link` props | | Re-exported, unstyled Radix part; renders an `<a>` without `asChild`. |

### NavigationMenuBarLink, NavigationMenuPanelLink

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `active` | `boolean` | `false` | Marks the current page: full ink at medium weight, and `aria-current="page"`. |
| `asChild` | `boolean` | `false` | Renders your router link with the styles and link behaviour. |
| `...props` | Radix `NavigationMenu.Link` props without `className`, `style` | | `href`, `onSelect`. Renders an `<a>`. |

### NavigationMenuIndicator, NavigationMenuViewport

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `forceMount` | `true` | | Keeps the part mounted. |
| `...props` | Radix `Indicator` / `Viewport` props without `className`, `style` | | The root renders the viewport; don't render it yourself. |

### navigationMenuTriggerStyle

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `navigationMenuTriggerStyle()` | `() => string` | | Returns the trigger's class names for a router link in the bar. Prefer NavigationMenuBarLink. |
<!-- api:end -->

## 13. Examples

```tsx
import {
  NavigationMenu,
  NavigationMenuBarLink,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuList,
  NavigationMenuPanelLink,
  NavigationMenuTrigger,
} from "@eluan/core";

const products = [
  { href: "/analytics", title: "Analytics" },
  { href: "/automation", title: "Automation" },
  { href: "/integrations", title: "Integrations" },
];

export function SiteNavigation({ pathname }: { pathname: string }) {
  return (
    <NavigationMenu aria-label="Primary">
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Products</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul style={{ display: "grid", gap: "var(--spacing-xxs)", width: "max-content", margin: 0, padding: 0, listStyle: "none" }}>
              {products.map((product) => (
                <li key={product.href}>
                  <NavigationMenuPanelLink href={product.href} active={pathname === product.href}>
                    {product.title}
                  </NavigationMenuPanelLink>
                </li>
              ))}
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuBarLink href="/pricing" active={pathname === "/pricing"}>
            Pricing
          </NavigationMenuBarLink>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuBarLink href="/docs" active={pathname.startsWith("/docs")}>
            Docs
          </NavigationMenuBarLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
}
```

## 14. Related components

- [Header](./header.md): a full site header with logo, actions and a mobile menu.
- [NavigationDrawer](./navigation-drawer.md): side navigation for apps.
- [Breadcrumb](./breadcrumb.md): the current page's place in the hierarchy.
- [Tabs](./tabs.md): views within one page, not destinations.
- [DropdownMenu](./dropdown-menu.md): actions, not navigation.
- See [navigation patterns](../patterns/navigation.md).

## 15. Common agent mistakes

_Filled from evals._
