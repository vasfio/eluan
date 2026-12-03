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
import { FileText, LayoutDashboard, Settings } from "lucide-react";
import type { ReactNode } from "react";

const destinations = [
  { href: "/", label: "Overview", icon: <LayoutDashboard aria-hidden="true" /> },
  { href: "/invoices", label: "Invoices", icon: <FileText aria-hidden="true" /> },
  { href: "/settings", label: "Settings", icon: <Settings aria-hidden="true" /> },
];

export function Shell({ pathname, children }: { pathname: string; children: ReactNode }) {
  return (
    <Box height="screen">
      <NavigationDrawerLayout
        sidebar={
          <>
            <NavigationDrawerHeader>
              <Typography variant="label" weight="semibold">Ledger</Typography>
            </NavigationDrawerHeader>
            <NavigationDrawerContent>
              <NavigationDrawerGroup>
                {destinations.map(({ href, label, icon }) => (
                  <NavigationDrawerItem
                    key={href}
                    asChild
                    icon={icon}
                    active={pathname === href}
                    aria-current={pathname === href ? "page" : undefined}
                    aria-label={label}
                  >
                    <a href={href}>{label}</a>
                  </NavigationDrawerItem>
                ))}
              </NavigationDrawerGroup>
            </NavigationDrawerContent>
          </>
        }
      >
        <Stack as="main" pad="xl" gap="3xl">
          {children}
        </Stack>
      </NavigationDrawerLayout>
    </Box>
  );
}
