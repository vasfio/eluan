import {
  Box,
  NavigationDrawerContent,
  NavigationDrawerGroup,
  NavigationDrawerHeader,
  NavigationDrawerItem,
  NavigationDrawerLayout,
  Stack,
  Typography,
} from "@eluan/core";
import type { ReactNode } from "react";
import { routes } from "./routes";

function Sidebar({ pathname }: { pathname: string }) {
  return (
    <>
      <NavigationDrawerHeader>
        <Typography variant="label" weight="semibold">
          Ledger
        </Typography>
      </NavigationDrawerHeader>
      <NavigationDrawerContent>
        <nav aria-label="Main">
          <NavigationDrawerGroup>
            {routes.map(({ href, label, icon }) => {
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
        </nav>
      </NavigationDrawerContent>
    </>
  );
}

/**
 * The frame every screen shares. The `main` here owns the page padding and the
 * gap between a screen's parts, so screens render fragments and add neither.
 */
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
