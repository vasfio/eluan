import { LayoutDashboard, Settings, Users } from "lucide-react";
import type { ComponentType, ReactNode } from "react";
import { CustomersScreen } from "../screens/CustomersScreen";
import { OverviewScreen } from "../screens/OverviewScreen";
import { SettingsScreen } from "../screens/SettingsScreen";

export type AppRoute = {
  href: string;
  /** One or two words, sentence case. Shown in the sidebar. */
  label: string;
  /** A Lucide icon no other route uses: in the collapsed rail it is all the user sees. */
  icon: ReactNode;
  Screen: ComponentType;
};

// To add a screen: build it from the pieces in ./shared, then add it here.
export const routes: AppRoute[] = [
  { href: "/", label: "Overview", icon: <LayoutDashboard aria-hidden="true" />, Screen: OverviewScreen },
  { href: "/customers", label: "Customers", icon: <Users aria-hidden="true" />, Screen: CustomersScreen },
  { href: "/settings", label: "Settings", icon: <Settings aria-hidden="true" />, Screen: SettingsScreen },
];

/** "/customers/" and "/customers" are the same screen. */
export function normalisePath(pathname: string) {
  const trimmed = pathname.replace(/\/+$/, "");
  return trimmed === "" ? "/" : trimmed;
}

export function findRoute(pathname: string) {
  return routes.find((route) => route.href === pathname);
}
