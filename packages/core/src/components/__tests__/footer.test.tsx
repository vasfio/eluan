import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import {
  Footer,
  FooterBrand,
  FooterLinks,
  FooterCopyright,
  FooterSocial,
  FooterSocialLink,
} from "../footer";

describe("Footer", () => {
  it("renders footer content", () => {
    render(
      <Footer>
        <FooterBrand>Eluan</FooterBrand>
        <FooterLinks>
          <a href="/privacy">Privacy</a>
          <a href="/terms">Terms</a>
        </FooterLinks>
        <FooterCopyright>© 2025 Eluan</FooterCopyright>
      </Footer>
    );
    expect(screen.getByText("Eluan")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Privacy" })).toBeInTheDocument();
    expect(screen.getByText("© 2025 Eluan")).toBeInTheDocument();
  });

  it("renders as footer landmark", () => {
    render(<Footer><FooterCopyright>© 2025</FooterCopyright></Footer>);
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
  });

  it("shows no brand mark unless one is given", () => {
    const { container } = render(
      <Footer>
        <FooterBrand />
        <FooterCopyright>© 2025</FooterCopyright>
      </Footer>
    );
    expect(screen.queryByText("ELUAN")).not.toBeInTheDocument();
    expect(container.querySelector('[aria-hidden="true"]')).toBeNull();
  });

  it("renders social links as plain labelled links, not buttons", () => {
    render(
      <Footer>
        <FooterSocial>
          <FooterSocialLink href="https://example.com" label="GitHub">
            <svg data-testid="icon" width="24" height="24" />
          </FooterSocialLink>
        </FooterSocial>
      </Footer>
    );
    const link = screen.getByRole("link", { name: "GitHub" });
    expect(link.tagName).toBe("A");
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    // The link sizes the icon, whatever size it was drawn at.
    expect(screen.getByTestId("icon")).toHaveAttribute("width", "100%");
  });
});
