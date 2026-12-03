// Copy, links and prices for the landing page.
// Everything here is placeholder: confirm routes, plan names and prices before publishing.

import type { NavItem } from "@eluan/core";
import { BellRing, FileText, Wallet, type LucideIcon } from "lucide-react";

export const brand = "Ledger";

export const routes = {
  home: "/",
  signIn: "/sign-in",
  signUp: "/sign-up",
  pricing: "/pricing",
  featuresSection: "#features",
  pricingSection: "#pricing",
};

export const navItems: NavItem[] = [
  { label: "Features", href: routes.featuresSection },
  { label: "Pricing", href: routes.pricingSection },
];

export const hero = {
  title: "Get paid without the paperwork",
  lead: "Ledger is invoicing for small studios. Build an invoice in minutes, send it, and let reminders do the chasing.",
  primaryAction: { label: "Get started", href: routes.signUp },
  secondaryAction: { label: "See pricing", href: routes.pricingSection },
  preview: {
    label: "Example Ledger invoice for Harbour Coffee Co., marked paid, totalling $7,400.00",
    title: "Invoice 0042",
    client: "Harbour Coffee Co. · Brand refresh",
    status: "Paid",
    lines: [
      { label: "Discovery workshop", amount: "$1,200.00" },
      { label: "Identity design", amount: "$4,800.00" },
      { label: "Packaging artwork", amount: "$1,400.00" },
    ],
    totalLabel: "Total",
    total: "$7,400.00",
  },
};

export type Feature = { icon: LucideIcon; title: string; body: string };

export const features: { heading: string; items: Feature[] } = {
  heading: "Built for small studios",
  items: [
    {
      icon: FileText,
      title: "Invoices in minutes",
      body: "Start from a saved client and your usual rates, add line items, and send a clean invoice as a link or a PDF.",
    },
    {
      icon: BellRing,
      title: "Reminders that send themselves",
      body: "Ledger follows up before and after the due date, so nobody in the studio has to write the awkward email.",
    },
    {
      icon: Wallet,
      title: "Every invoice in one place",
      body: "See what is paid, pending and overdue across all your clients, and know what is coming in this month.",
    },
  ],
};

export type Plan = {
  name: string;
  description: string;
  price: string;
  period: string;
  href: string;
  recommended: boolean;
};

export const pricing: { heading: string; allPlans: { label: string; href: string }; recommendedLabel: string; plans: Plan[] } = {
  heading: "Choose a plan",
  allPlans: { label: "Compare all plans", href: routes.pricing },
  recommendedLabel: "Recommended",
  plans: [
    {
      name: "Solo",
      description: "For one person sending a few invoices a month.",
      price: "$12",
      period: "per month",
      href: `${routes.signUp}?plan=solo`,
      recommended: false,
    },
    {
      name: "Studio",
      description: "For a studio of up to ten sharing its clients.",
      price: "$29",
      period: "per month",
      href: `${routes.signUp}?plan=studio`,
      recommended: true,
    },
    {
      name: "Studio Plus",
      description: "For a larger team that needs roles and approvals.",
      price: "$59",
      period: "per month",
      href: `${routes.signUp}?plan=studio-plus`,
      recommended: false,
    },
  ],
};

export const footer = {
  heading: "Site links",
  sections: [
    {
      title: "Product",
      links: [
        { label: "Features", href: routes.featuresSection },
        { label: "Pricing", href: routes.pricingSection },
      ],
    },
    {
      title: "Company",
      links: [
        { label: "About", href: "/about" },
        { label: "Contact", href: "/contact" },
      ],
    },
    {
      title: "Legal",
      links: [
        { label: "Privacy", href: "/privacy" },
        { label: "Terms", href: "/terms" },
      ],
    },
  ],
};
