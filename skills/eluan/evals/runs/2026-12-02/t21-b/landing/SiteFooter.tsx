import {
  Footer,
  FooterBottom,
  FooterContent,
  FooterCopyright,
  FooterLink,
  FooterLinks,
  FooterSection,
  FooterTitle,
  VisuallyHidden,
} from "@eluan/core";
import { brand, footer } from "./content";

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <Footer>
      {/* FooterTitle is always an h3; this keeps the footer columns out of the pricing section's outline. */}
      <VisuallyHidden as="h2">{footer.heading}</VisuallyHidden>
      <nav aria-label="Footer">
        <FooterContent>
          {footer.sections.map((section) => (
            <FooterSection key={section.title}>
              <FooterTitle>{section.title}</FooterTitle>
              <FooterLinks>
                {section.links.map((link) => (
                  <FooterLink key={link.label} href={link.href}>
                    {link.label}
                  </FooterLink>
                ))}
              </FooterLinks>
            </FooterSection>
          ))}
        </FooterContent>
      </nav>
      <FooterBottom>
        <FooterCopyright>
          © {year} {brand}. All rights reserved.
        </FooterCopyright>
      </FooterBottom>
    </Footer>
  );
}
