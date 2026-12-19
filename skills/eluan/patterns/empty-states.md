---
name: empty-states
---

# Empty states

## When this applies

A view has nothing to show: no projects yet, no search results, a cleared inbox, a filter that matches nothing. The router sends "Show that there's nothing yet" here.

Eluan has no EmptyState component. Compose one from Stack, Typography, an optional Lucide icon in Icon and one Button, once in your app's shared module, and mark it `// eluan: composed, no component for empty state`.

## Choosing components

| Situation | Use | Not |
| --- | --- | --- |
| First use: nothing created yet | heading, one line of explanation, one primary [Button](../components/button.md) that creates the first item | an empty Table with headers |
| No results for a search or filter | heading, a line naming the query, a `secondary` Button to clear filters | a Toast saying "No results" |
| Everything done (cleared inbox) | heading and one line; no action needed | a primary Button with nothing to do |
| Still loading | [Skeleton](../components/skeleton.md), not an empty state | "No items" flashing before data arrives |
| Failed to load | [Banner](../components/banner.md) `variant="destructive"` with a retry action | an empty state that hides the error |

## Structure

A centred column inside the area that would hold the content: `<Stack align="center" gap="sm" pad="3xl">`, with `align="center"` on each line of text.

1. Optional icon, decorative: a Lucide icon in `<Icon size="md" tone="muted">`.
2. Heading: `Typography variant="subheading"` with the right heading level for the page. On an app screen add `size="base"` (see the type ramp in [page-layout.md](./page-layout.md)).
3. One line of text: `Typography tone="muted"`, with `size="sm"` on an app screen.
4. One action, or none, in a `<Box padY="sm">` so it sits a little apart from the text.

<!-- REVIEW: no empty-state source in the repo; structure and spacing are drafted. -->

## Rules

1. Say what's missing and what to do next, in plain words: "No projects yet", "Create a project to get started."
2. Offer one action at most. Make it primary only on first use; use `secondary` for "Clear filters".
3. Keep the empty state inside the region it replaces, so the page's header and navigation stay.
4. Don't use an empty state while data is loading; show Skeleton.
5. Don't add illustrations, colours or fonts that aren't in the theme. A Lucide icon is enough.

## Example

```tsx
// eluan: composed, no component for empty state
import { Box, Button, Icon, Stack, Typography } from "@eluan/core";
import { FolderPlus } from "lucide-react";

export function ProjectsEmptyState({ onCreate }: { onCreate: () => void }) {
  return (
    <Stack align="center" gap="sm" pad="3xl">
      <Icon size="md" tone="muted">
        <FolderPlus aria-hidden="true" />
      </Icon>
      <Typography variant="subheading" as="h2" size="base" align="center">No projects yet</Typography>
      <Typography size="sm" tone="muted" align="center">Create a project to start tracking work.</Typography>
      <Box padY="sm">
        <Button type="button" onClick={onCreate}>Create project</Button>
      </Box>
    </Stack>
  );
}
```

This one sits on an app screen, so its text takes `size`. On a content page, drop `size` from both lines.

## Dos and don'ts

**Do:** give a first-use empty state one clear primary action.

**Don't:** offer three buttons ("Import", "Create", "Learn more") of equal weight.

**Do:** show Skeleton while loading, then the empty state only if the result is empty.

**Don't:** render an empty Table with column headers and no rows.

## Common agent mistakes

- Laying the empty state out with a CSS class or an inline-styled `div` where `Stack align="center"` does it.
- Declaring a separate empty state in each screen instead of one shared piece that takes the icon, text and action.
