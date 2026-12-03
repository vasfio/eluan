// Pieces every screen shares.
import { Row, Stack, Typography } from "@eluan/core";
import type { ReactNode } from "react";

export function PageHeader({ title, lead, action }: { title: string; lead: string; action?: ReactNode }) {
  return (
    <Row as="header" justify="between" align="start" wrap gap="lg">
      <Stack gap="xs">
        <Typography variant="title" as="h1">{title}</Typography>
        <Typography variant="lead" tone="muted">{lead}</Typography>
      </Stack>
      {action}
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
