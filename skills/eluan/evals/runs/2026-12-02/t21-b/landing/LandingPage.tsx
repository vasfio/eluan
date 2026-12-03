import type { CSSProperties } from "react";
import { Stack } from "@eluan/core";
import { Features } from "./Features";
import { Hero } from "./Hero";
import { PricingTeaser } from "./PricingTeaser";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

// eluan: composed, no component for a page container.
// Header and Footer centre their content at 80rem; this wrapper keeps the page body on the same
// column. There is no width token, so 80rem is the one raw length on the page.
const pageContainer: CSSProperties = { maxWidth: "80rem", marginInline: "auto" };

// A content page (patterns/page-layout.md): site Header, one main, site Footer, content type ramp.
export function LandingPage() {
  return (
    <>
      <SiteHeader />
      <div style={pageContainer}>
        <Stack as="main" padX="xl" padY="3xl" gap="3xl">
          <Hero />
          <Features />
          <PricingTeaser />
        </Stack>
      </div>
      <SiteFooter />
    </>
  );
}
