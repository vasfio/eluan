import type { CSSProperties } from "react";
import { Button, Header, Typography } from "@eluan/core";
import { brand, hero, navItems, routes } from "./content";

// The logo link is our own element, so it carries its own reset; the Typography inside sets the colour.
const logoLink: CSSProperties = { color: "inherit", textDecoration: "none" };

export function SiteHeader() {
  return (
    <Header
      logo={
        <a href={routes.home} style={logoLink}>
          <Typography as="span" variant="lead" weight="semibold">
            {brand}
          </Typography>
        </a>
      }
      items={navItems}
      actions={
        <>
          <Button asChild variant="ghost" size="sm">
            <a href={routes.signIn}>Sign in</a>
          </Button>
          <Button asChild size="sm">
            <a href={hero.primaryAction.href}>{hero.primaryAction.label}</a>
          </Button>
        </>
      }
    />
  );
}
