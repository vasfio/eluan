import * as React from "react"
import * as stylex from "@stylexjs/stylex"

import { motion, motionStagger } from "./motion-shared"

type FooterVariant = "default" | "modern" | null | undefined
type FooterSize = "sm" | "default" | "lg" | null | undefined

export const footerVariants = (_options?: {
  variant?: FooterVariant
  size?: FooterSize
}) => ""

export interface FooterProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "className" | "style"> {
  variant?: FooterVariant
  size?: FooterSize
  /** Full-bleed brand wordmark rendered at the bottom edge, lower half clipped. */
  wordmark?: string
}

const Footer = React.forwardRef<HTMLElement, FooterProps>(
  ({ variant = "default", size = "default", wordmark, children, ...props }, ref) => {
    const resolvedVariant = variant ?? "default"
    const resolvedSize = size ?? "default"

    return (
      <footer
        ref={ref}
        {...props}
        {...stylex.props(
          styles.footer,
          footerVariantStyles[resolvedVariant],
          footerSizeStyles[resolvedSize],
          wordmark != null && styles.footerClip
        )}
      >
        <div {...stylex.props(styles.container, wordmark != null && styles.containerAbove)}>
          {children}
        </div>
        {wordmark != null && (
          <span aria-hidden="true" {...stylex.props(styles.wordmark)}>
            {wordmark}
          </span>
        )}
      </footer>
    )
  }
)
Footer.displayName = "Footer"

const FooterContent = React.forwardRef<
  HTMLDivElement,
  Omit<React.HTMLAttributes<HTMLDivElement>, "className" | "style">
>((props, ref) => (
  <div
    ref={ref}
    {...props}
    {...stylex.props(styles.content)}
  />
))
FooterContent.displayName = "FooterContent"

const FooterSection = React.forwardRef<
  HTMLDivElement,
  Omit<React.HTMLAttributes<HTMLDivElement>, "className" | "style">
>((props, ref) => (
  <div ref={ref} {...props} {...stylex.props(styles.section)} />
))
FooterSection.displayName = "FooterSection"

const FooterTitle = React.forwardRef<
  HTMLHeadingElement,
  Omit<React.HTMLAttributes<HTMLHeadingElement>, "className" | "style">
>((props, ref) => (
  <h3
    ref={ref}
    {...props}
    {...stylex.props(styles.title)}
  />
))
FooterTitle.displayName = "FooterTitle"

const FooterLinks = React.forwardRef<
  HTMLUListElement,
  Omit<React.HTMLAttributes<HTMLUListElement>, "className" | "style">
>((props, ref) => (
  <ul ref={ref} {...props} {...stylex.props(styles.links)} />
))
FooterLinks.displayName = "FooterLinks"

export interface FooterLinkProps
  extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "className" | "style"> {}

const FooterLink = React.forwardRef<HTMLAnchorElement, FooterLinkProps>(
  ({ children, ...props }, ref) => (
    <li {...stylex.props(styles.linkItem)}>
      <a ref={ref} {...props} {...stylex.props(styles.link, motion.state)}>
        {children}
      </a>
    </li>
  )
)
FooterLink.displayName = "FooterLink"

const FooterBottom = React.forwardRef<
  HTMLDivElement,
  Omit<React.HTMLAttributes<HTMLDivElement>, "className" | "style">
>((props, ref) => (
  <div
    ref={ref}
    {...props}
    {...stylex.props(styles.bottom)}
  />
))
FooterBottom.displayName = "FooterBottom"

const FooterCopyright = React.forwardRef<
  HTMLParagraphElement,
  Omit<React.HTMLAttributes<HTMLParagraphElement>, "className" | "style">
>((props, ref) => (
  <p
    ref={ref}
    {...props}
    {...stylex.props(styles.copyright)}
  />
))
FooterCopyright.displayName = "FooterCopyright"

const FooterSocial = React.forwardRef<
  HTMLDivElement,
  Omit<React.HTMLAttributes<HTMLDivElement>, "className" | "style">
>((props, ref) => (
  <div
    ref={ref}
    {...props}
    {...stylex.props(styles.social)}
  />
))
FooterSocial.displayName = "FooterSocial"

export interface FooterSocialLinkProps
  extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "className" | "style"> {
  label: string
}

// A social link is a small, quiet icon link: no button shape, no fill. The
// icon is sized by the link (16px at standard density, following density),
// whatever size it was drawn at, and takes the muted text colour, inking in
// on hover.
const FooterSocialLink = React.forwardRef<
  HTMLAnchorElement,
  FooterSocialLinkProps
>(({ label, children, ...props }, ref) => (
  <a
    ref={ref}
    aria-label={label}
    {...props}
    {...stylex.props(styles.socialLink, motion.state)}
  >
    <span aria-hidden="true" {...stylex.props(styles.socialIcon)}>
      {React.isValidElement(children)
        ? React.cloneElement(
            children as React.ReactElement<{ width?: string; height?: string }>,
            { width: "100%", height: "100%" }
          )
        : children}
    </span>
  </a>
))
FooterSocialLink.displayName = "FooterSocialLink"

export interface FooterBrandProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "className" | "style"> {
  /**
   * Oversized brand lettering. Opt-in: with neither `text` nor children the
   * brand renders nothing (it used to default to "ELUAN").
   */
  text?: string
}

const FooterBrand = React.forwardRef<HTMLDivElement, FooterBrandProps>(
  ({ text, children, ...props }, ref) => {
    if (children == null && !text) return null
    return (
      <div ref={ref} {...props} {...stylex.props(styles.brand)}>
        {children ?? <span {...stylex.props(styles.brandText)}>{text}</span>}
      </div>
    )
  }
)
FooterBrand.displayName = "FooterBrand"

const FooterModernLink = React.forwardRef<HTMLAnchorElement, FooterLinkProps>(
  ({ children, ...props }, ref) => (
    <li {...stylex.props(styles.linkItem)}>
      <a ref={ref} {...props} {...stylex.props(styles.link, motion.state)}>
        {children}
      </a>
    </li>
  )
)
FooterModernLink.displayName = "FooterModernLink"

/** @deprecated Identical to FooterSocialLink; use that. */
const FooterModernSocialLink = FooterSocialLink

export interface FooterStaggerProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "className" | "style"> {
  /**
   * @deprecated Ignored. The gap between columns is the `--motion-stagger`
   * token (zero under reduced motion), shared by every staggered entrance
   * in Eluan.
   */
  delayMs?: number
}

// Columns enter with motion.stagger: each rises --motion-stagger-travel and
// fades in over --duration-lg, --motion-stagger apart (six at most). It runs
// once, when the grid mounts.
const FooterStagger = React.forwardRef<HTMLDivElement, FooterStaggerProps>(
  // `delayMs` is pulled out so it doesn't reach the DOM.
  ({ delayMs: _delayMs, children, ...props }, ref) => {
    const items = React.Children.toArray(children)
    return (
      <div ref={ref} {...props} {...stylex.props(styles.stagger)}>
        {items.map((child, i) => (
          <div key={i} {...stylex.props(motion.stagger, motionStagger(i))}>
            {child}
          </div>
        ))}
      </div>
    )
  }
)
FooterStagger.displayName = "FooterStagger"

const styles = stylex.create({
  footer: {
    width: "100%",
  },
  footerClip: {
    overflow: "hidden",
    position: "relative",
  },
  footerDefault: {
    backgroundColor: "var(--container-bg)",
    borderColor: "var(--container-border-alt)",
    borderStyle: "solid",
    borderWidth: 0,
    borderTopWidth: 1,
    color: "var(--container-fg)",
    // The muted ink for titles, the copyright and social icons.
    "--eluan-footer-muted": "var(--container-fg-alt)",
  },
  footerModern: {
    backgroundColor: "var(--container-fg)",
    color: "var(--container-fg-inverse)",
    // --container-fg-alt is a dark grey that vanishes on this dark fill: mix
    // the footer's own ink toward its fill instead, so muted text stays
    // legible in every mode.
    "--eluan-footer-muted":
      "color-mix(in oklab, var(--container-fg-inverse) 65%, var(--container-fg))",
  },
  container: {
    boxSizing: "border-box",
    marginInline: "auto",
    maxWidth: "80rem",
    paddingInline: "var(--spacing-md)",
    width: "100%",
  },
  containerAbove: {
    // Extra clearance below the content so the social row / copyright sit well
    // clear of the full-bleed wordmark anchored to the bottom edge.
    paddingBottom: "var(--spacing-2xl)",
    position: "relative",
    zIndex: 1,
  },
  wordmark: {
    bottom: 0,
    color: "var(--container-bg-alt)",
    fontFamily: "var(--font-heading)",
    fontSize: "clamp(4rem, 30vw, 22rem)",
    fontWeight: 600,
    left: 0,
    letterSpacing: "-0.04em",
    lineHeight: 0.8,
    margin: 0,
    pointerEvents: "none",
    position: "absolute",
    right: 0,
    textAlign: "center",
    transform: "translateY(50%)",
    userSelect: "none",
    whiteSpace: "nowrap",
    zIndex: 0,
  },
  // Columns sit --spacing-xl apart; when they wrap, a row of sections sits
  // --spacing-3xl below the one above, so every section title has clear room
  // over it (well over the room between a title and its own links).
  content: {
    columnGap: "var(--spacing-xl)",
    display: "grid",
    rowGap: "var(--spacing-3xl)",
    gridTemplateColumns: {
      default: "1fr",
      "@media (min-width: 768px)": "repeat(2, minmax(0, 1fr))",
      "@media (min-width: 1024px)": "repeat(4, minmax(0, 1fr))",
    },
  },
  // A title sits close to its own links and far from anything above it.
  section: {
    display: "flex",
    flexDirection: "column",
    gap: "var(--spacing-sm)",
  },
  title: {
    color: "var(--eluan-footer-muted, var(--container-fg-alt))",
    fontFamily: "var(--font-heading)",
    fontSize: "var(--font-size-sm)",
    fontWeight: 400,
    lineHeight: "var(--line-height-sm)",
    marginBlock: 0,
  },
  link: {
    color: "inherit",
    cursor: "pointer",
    fontSize: "var(--font-size-sm)",
    // Fades on a (gated) hover, with motion.state.
    opacity: {
      default: 1,
      ":hover": {
        default: null,
        "@media (hover: hover) and (pointer: fine)": 0.7,
      },
    },
    textDecorationLine: "underline",
    ":focus-visible": {
      outlineColor: "var(--interactive-border-focus)",
      outlineOffset: "2px",
      outlineStyle: "solid",
      outlineWidth: "1px",
    },
  },
  links: {
    display: "flex",
    flexDirection: "column",
    gap: "var(--spacing-sm)",
    listStyle: "none",
    marginBlock: 0,
    paddingInlineStart: 0,
  },
  linkItem: {
    display: "flex",
  },
  bottom: {
    alignItems: "center",
    borderColor: "var(--container-border-alt)",
    borderStyle: "solid",
    borderWidth: 0,
    borderTopWidth: 1,
    display: "flex",
    flexDirection: {
      default: "column",
      "@media (min-width: 768px)": "row",
    },
    gap: "var(--spacing-md)",
    justifyContent: "space-between",
    marginTop: "var(--spacing-3xl)",
    paddingTop: "var(--spacing-xl)",
  },
  copyright: {
    color: "var(--eluan-footer-muted, var(--container-fg-alt))",
    fontSize: "var(--font-size-sm)",
    marginBlock: 0,
  },
  social: {
    alignItems: "center",
    display: "flex",
    gap: "var(--spacing-sm)",
  },
  // A small hit area around the icon (padding), pulled back by the same
  // amount so the icons line up with the text edge.
  socialLink: {
    alignItems: "center",
    borderRadius: "var(--curves-control)",
    color: {
      default: "var(--eluan-footer-muted, var(--container-fg-alt))",
      ":hover": {
        default: null,
        "@media (hover: hover) and (pointer: fine)": "inherit",
      },
    },
    cursor: "pointer",
    display: "inline-flex",
    justifyContent: "center",
    margin: "calc(var(--spacing-xs) * -1)",
    padding: "var(--spacing-xs)",
    ":focus-visible": {
      outlineColor: "var(--interactive-border-focus)",
      outlineOffset: 0,
      outlineStyle: "solid",
      outlineWidth: "1px",
    },
  },
  socialIcon: {
    display: "flex",
    flexShrink: 0,
    // Midway between --size-xxs and --size-xs: 14 / 16 / 18px across the
    // densities.
    height: "calc((var(--size-xxs) + var(--size-xs)) / 2)",
    width: "calc((var(--size-xxs) + var(--size-xs)) / 2)",
  },
  brand: {
    borderBottomColor: "var(--container-border-alt)",
    borderBottomStyle: "solid",
    borderBottomWidth: 1,
    // Clear room between the rule and the section titles below it.
    marginBottom: "var(--spacing-3xl)",
    overflow: "hidden",
    paddingBottom: "var(--spacing-xl)",
    userSelect: "none",
  },
  brandText: {
    color: "var(--container-border-alt)",
    display: "block",
    fontFamily: "var(--font-heading)",
    fontSize: "clamp(3rem, 10vw, 8rem)",
    fontWeight: 800,
    letterSpacing: "-0.05em",
    lineHeight: 1,
    textTransform: "uppercase",
  },
  stagger: {
    columnGap: "var(--spacing-xl)",
    display: "grid",
    rowGap: "var(--spacing-3xl)",
    gridTemplateColumns: {
      default: "1fr",
      "@media (min-width: 768px)": "repeat(2, minmax(0, 1fr))",
      "@media (min-width: 1024px)": "repeat(4, minmax(0, 1fr))",
    },
  },
})

const footerVariantStyles = {
  default: styles.footerDefault,
  modern: styles.footerModern,
}

const footerSizeStyles = stylex.create({
  sm: {
    paddingBlock: "var(--spacing-xl)",
  },
  default: {
    paddingBlock: "var(--spacing-3xl)",
  },
  lg: {
    paddingBlock: "calc(var(--spacing-3xl) * 1.5)",
  },
})

export {
  Footer,
  FooterContent,
  FooterSection,
  FooterTitle,
  FooterLinks,
  FooterLink,
  FooterBottom,
  FooterCopyright,
  FooterSocial,
  FooterSocialLink,
  FooterBrand,
  FooterModernLink,
  FooterModernSocialLink,
  FooterStagger,
}
