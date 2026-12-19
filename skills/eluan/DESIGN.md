---
name: Eluan
description: "Design tokens for apps built with @eluan/core. Token names are the CSS custom properties without the leading dashes."
source: the built-in eluan theme
defaults:
  mode: light
  spacing: standard
  curves: sweeping
  typeset: fluid
colors:
  light:
    container-bg: oklch(1.0000 0.0000 0.00)
    container-bg-alt: oklch(0.9522 0.0070 124.45)
    container-border: oklch(0.9522 0.0070 124.45)
    container-border-alt: oklch(0.8827 0.0165 118.16)
    container-border-inverse: "color-mix(in oklab, oklch(0.5744 0.0466 119.64) 65%, oklch(0.4767 0.0377 119.25))"
    container-fg: oklch(0.3738 0.0284 118.54)
    container-fg-alt: oklch(0.4767 0.0377 119.25)
    container-bg-inverse: oklch(0.3738 0.0284 118.54)
    container-fg-inverse: oklch(1.0000 0.0000 0.00)
    interactive-bg: oklch(1.0000 0.0000 0.00)
    interactive-bg-alt: oklch(0.9868 0.0028 128.49)
    interactive-bg-alt2: oklch(0.9522 0.0070 124.45)
    interactive-bg-disabled: oklch(0.9522 0.0070 124.45)
    interactive-bg-hover: oklch(0.9522 0.0070 124.45)
    interactive-bg-active: oklch(0.6717 0.2205 37.86)
    interactive-bg-inverse: oklch(0.3738 0.0284 118.54)
    interactive-bg-inverse-hover: oklch(0.4767 0.0377 119.25)
    interactive-border: oklch(0.9522 0.0070 124.45)
    interactive-border-alt: oklch(0.8827 0.0165 118.16)
    interactive-border-disabled: oklch(0.9522 0.0070 124.45)
    interactive-fg: oklch(0.3738 0.0284 118.54)
    interactive-fg-alt: "color-mix(in oklab, oklch(0.5744 0.0466 119.64) 65%, oklch(0.4767 0.0377 119.25))"
    interactive-fg-readonly: oklch(0.4767 0.0377 119.25)
    interactive-fg-disabled: oklch(0.7378 0.0385 119.16)
    interactive-fg-active: oklch(1.0000 0.0000 0.00)
    interactive-fg-inverse: oklch(1.0000 0.0000 0.00)
    interactive-accent: oklch(0.6170 0.1069 210.44)
    interactive-bg-raised: oklch(1.0000 0.0000 0.00)
    interactive-bg-raised-hover: oklch(0.9868 0.0028 128.49)
    interactive-bg-well: oklch(0.9522 0.0070 124.45)
    interactive-bg-field: oklch(1.0000 0.0000 0.00)
    interactive-bg-thumb: oklch(1.0000 0.0000 0.00)
    interactive-fg-well: oklch(0.4767 0.0377 119.25)
    interactive-bg-current: oklch(0.9522 0.0070 124.45)
    interactive-bg-selected: "color-mix(in oklab, oklch(0.9522 0.0070 124.45), oklch(0.8827 0.0165 118.16))"
    interactive-fg-selected: oklch(0.3738 0.0284 118.54)
    interactive-border-field: oklch(0.8827 0.0165 118.16)
    interactive-border-focus: "color-mix(in oklab, oklch(0.6170 0.1069 210.44), black 0%)"
    action-primary-bg: oklch(0.6717 0.2205 37.86)
    action-primary-bg-hover: oklch(0.6368 0.2445 31.53)
    action-primary-bg-active: oklch(0.6368 0.2445 31.53)
    action-primary-bg-selected: oklch(0.6368 0.2445 31.53)
    action-primary-bg-disabled: oklch(0.9479 0.0381 69.88)
    action-primary-bg-inverse: oklch(1.0000 0.0000 0.00)
    action-primary-fg: oklch(1.0000 0.0000 0.00)
    action-primary-fg-disabled: oklch(0.7378 0.0385 119.16)
    action-primary-fg-active: oklch(1.0000 0.0000 0.00)
    action-primary-fg-selected: oklch(1.0000 0.0000 0.00)
    action-primary-fg-inverse: oklch(0.6368 0.2445 31.53)
    action-primary-border: "color-mix(in oklab, oklch(0.6717 0.2205 37.86), black 18%)"
    action-secondary-bg: oklch(1.0000 0.0000 0.00)
    action-secondary-fg: "color-mix(in oklab, oklch(0.6717 0.2205 37.86), oklch(0.3738 0.0284 118.54) 45%)"
    action-secondary-border: "color-mix(in oklab, oklch(0.6717 0.2205 37.86), oklch(0.3738 0.0284 118.54) 45%)"
    action-secondary-bg-hover: "color-mix(in oklab, oklch(0.6717 0.2205 37.86) 6%, oklch(1.0000 0.0000 0.00))"
    action-secondary-bg-active: "color-mix(in oklab, oklch(0.6717 0.2205 37.86) 10%, oklch(1.0000 0.0000 0.00))"
    action-tertiary-bg-base: oklch(1.0000 0.0000 0.00)
    action-tertiary-fg: "color-mix(in oklab, oklch(0.6717 0.2205 37.86), oklch(0.3738 0.0284 118.54) 45%)"
    action-tertiary-bg: "color-mix(in oklab, oklch(0.6717 0.2205 37.86) 8%, oklch(1.0000 0.0000 0.00))"
    action-tertiary-bg-hover: "color-mix(in oklab, oklch(0.6717 0.2205 37.86) 12%, oklch(1.0000 0.0000 0.00))"
    action-tertiary-bg-active: "color-mix(in oklab, oklch(0.6717 0.2205 37.86) 16%, oklch(1.0000 0.0000 0.00))"
    action-tertiary-border: "color-mix(in oklab, oklch(0.6717 0.2205 37.86) 24%, transparent)"
    action-tertiary-border-hover: "color-mix(in oklab, oklch(0.6717 0.2205 37.86) 40%, transparent)"
    action-ghost-fg: oklch(0.3738 0.0284 118.54)
    action-ghost-fg-hover: oklch(0.3738 0.0284 118.54)
    action-ghost-bg-hover: oklch(0.9522 0.0070 124.45)
    action-neutral-bg: oklch(0.9522 0.0070 124.45)
    action-neutral-bg-hover: oklch(0.8827 0.0165 118.16)
    action-neutral-fg: oklch(0.3738 0.0284 118.54)
    destructive-solid-bg: oklch(0.5444 0.2234 29.23)
    destructive-solid-bg-hover: oklch(0.4695 0.1927 29.23)
    destructive-solid-bg-active: oklch(0.4062 0.1665 28.83)
    destructive-solid-fg: oklch(1.0000 0.0000 0.00)
    destructive-bg: oklch(0.9691 0.0151 17.42)
    destructive-bg-alt: oklch(0.9322 0.0343 17.78)
    destructive-bg-hover: oklch(0.9322 0.0343 17.78)
    destructive-bg-active: oklch(0.4695 0.1927 29.23)
    destructive-bg-selected: oklch(0.4695 0.1927 29.23)
    destructive-bg-disabled: oklch(0.9522 0.0070 124.45)
    destructive-bg-inverse: oklch(0.4695 0.1927 29.23)
    destructive-border: oklch(0.6280 0.2577 29.23)
    destructive-border-alt: oklch(0.4695 0.1927 29.23)
    destructive-border-disabled: oklch(0.9322 0.0343 17.78)
    destructive-border-inverse: oklch(0.9691 0.0151 17.42)
    destructive-fg: oklch(0.5444 0.2234 29.23)
    destructive-fg-alt: oklch(0.3738 0.0284 118.54)
    destructive-fg-disabled: oklch(0.7378 0.0385 119.16)
    destructive-fg-active: oklch(1.0000 0.0000 0.00)
    destructive-fg-selected: oklch(1.0000 0.0000 0.00)
    destructive-fg-inverse: oklch(0.9691 0.0151 17.42)
    destructive-solid-border: "color-mix(in oklab, oklch(0.5444 0.2234 29.23), black 18%)"
    cautionary-bg: oklch(0.9852 0.0151 90.23)
    cautionary-bg-alt: oklch(0.9601 0.0401 88.20)
    cautionary-bg-inverse: oklch(0.4724 0.1071 42.23)
    cautionary-border: oklch(0.7516 0.1455 61.95)
    cautionary-border-alt: oklch(0.4724 0.1071 42.23)
    cautionary-border-inverse: oklch(0.9852 0.0151 90.23)
    cautionary-fg: oklch(0.5534 0.1277 44.34)
    cautionary-fg-alt: oklch(0.3738 0.0284 118.54)
    cautionary-fg-inverse: oklch(0.9852 0.0151 90.23)
    positive-bg: oklch(0.9796 0.0247 164.47)
    positive-bg-alt: oklch(0.9488 0.0579 162.90)
    positive-bg-inverse: oklch(0.4389 0.0946 163.18)
    positive-border: oklch(0.7780 0.1777 159.41)
    positive-border-alt: oklch(0.4389 0.0946 163.18)
    positive-border-inverse: oklch(0.9796 0.0247 164.47)
    positive-fg: oklch(0.5180 0.1144 161.56)
    positive-fg-alt: oklch(0.3738 0.0284 118.54)
    positive-fg-inverse: oklch(0.9796 0.0247 164.47)
    informative-bg: oklch(0.9705 0.0142 254.60)
    informative-bg-alt: oklch(0.9322 0.0328 256.76)
    informative-bg-inverse: oklch(0.4225 0.2126 267.93)
    informative-border: oklch(0.6102 0.2112 261.20)
    informative-border-alt: oklch(0.4225 0.2126 267.93)
    informative-border-inverse: oklch(0.9705 0.0142 254.60)
    informative-fg: oklch(0.4867 0.2603 266.61)
    informative-fg-alt: oklch(0.3738 0.0284 118.54)
    informative-fg-inverse: oklch(0.9705 0.0142 254.60)
    important-bg: oklch(0.9761 0.0139 304.14)
    important-bg-alt: oklch(0.9453 0.0311 306.20)
    important-bg-inverse: oklch(0.4379 0.2047 302.40)
    important-border: oklch(0.6255 0.2466 302.49)
    important-border-alt: oklch(0.4379 0.2047 302.40)
    important-border-inverse: oklch(0.9761 0.0139 304.14)
    important-fg: oklch(0.4955 0.2482 300.40)
    important-fg-alt: oklch(0.3738 0.0284 118.54)
    important-fg-inverse: oklch(0.9761 0.0139 304.14)
    backgrounds-overlay: oklch(0.2257 0.0152 119.03)
    backgrounds-page: oklch(0.9868 0.0028 128.49)
    dataviz-1-main: oklch(0.6717 0.2205 37.86)
    dataviz-1-tint: oklch(0.9479 0.0381 69.88)
    dataviz-1-shade: oklch(0.4663 0.1768 31.99)
    dataviz-2-main: oklch(0.6102 0.2112 261.20)
    dataviz-2-tint: oklch(0.9322 0.0328 256.76)
    dataviz-2-shade: oklch(0.4225 0.2126 267.93)
    dataviz-3-main: oklch(0.7780 0.1777 159.41)
    dataviz-3-tint: oklch(0.9488 0.0579 162.90)
    dataviz-3-shade: oklch(0.4389 0.0946 163.18)
    dataviz-4-main: oklch(0.6255 0.2466 302.49)
    dataviz-4-tint: oklch(0.9453 0.0311 306.20)
    dataviz-4-shade: oklch(0.4379 0.2047 302.40)
    dataviz-5-main: oklch(0.7516 0.1455 61.95)
    dataviz-5-tint: oklch(0.9601 0.0401 88.20)
    dataviz-5-shade: oklch(0.4724 0.1071 42.23)
    dataviz-6-main: oklch(0.6521 0.2154 2.21)
    dataviz-6-tint: oklch(0.9470 0.0251 352.47)
    dataviz-6-shade: oklch(0.4577 0.1664 8.23)
    dataviz-7-main: oklch(0.8485 0.2093 123.47)
    dataviz-7-tint: oklch(0.9681 0.0792 116.21)
    dataviz-7-shade: oklch(0.4593 0.1121 122.51)
    dataviz-8-main: oklch(0.6823 0.1723 245.16)
    dataviz-8-tint: oklch(0.9483 0.0276 239.65)
    dataviz-8-shade: oklch(0.4439 0.1218 248.78)
  dark:
    container-bg: oklch(0.2982 0.0213 119.11)
    container-bg-alt: "color-mix(in oklab, oklch(0.2982 0.0213 119.11), oklch(0.3738 0.0284 118.54))"
    container-border: "color-mix(in oklab, oklch(0.2982 0.0213 119.11), oklch(0.3738 0.0284 118.54))"
    container-border-alt: "color-mix(in oklab, oklch(0.3738 0.0284 118.54), oklch(0.4767 0.0377 119.25))"
    container-border-inverse: oklch(0.7378 0.0385 119.16)
    container-fg: oklch(0.9522 0.0070 124.45)
    container-fg-alt: oklch(0.8111 0.0267 118.99)
    container-bg-inverse: oklch(0.9522 0.0070 124.45)
    container-fg-inverse: oklch(0.2982 0.0213 119.11)
    interactive-bg: oklch(0.2982 0.0213 119.11)
    interactive-bg-alt: oklch(0.2257 0.0152 119.03)
    interactive-bg-alt2: "color-mix(in oklab, oklch(0.2982 0.0213 119.11), oklch(0.3738 0.0284 118.54))"
    interactive-bg-disabled: oklch(0.3738 0.0284 118.54)
    interactive-bg-hover: oklch(0.3738 0.0284 118.54)
    interactive-bg-active: oklch(0.6717 0.2205 37.86)
    interactive-bg-inverse: oklch(0.9522 0.0070 124.45)
    interactive-bg-inverse-hover: oklch(0.8111 0.0267 118.99)
    interactive-border: "color-mix(in oklab, oklch(0.2982 0.0213 119.11), oklch(0.3738 0.0284 118.54))"
    interactive-border-alt: "color-mix(in oklab, oklch(0.3738 0.0284 118.54), oklch(0.4767 0.0377 119.25))"
    interactive-border-disabled: "color-mix(in oklab, oklch(0.2982 0.0213 119.11), oklch(0.3738 0.0284 118.54))"
    interactive-fg: oklch(0.9522 0.0070 124.45)
    interactive-fg-alt: oklch(0.7378 0.0385 119.16)
    interactive-fg-readonly: oklch(0.8111 0.0267 118.99)
    interactive-fg-disabled: oklch(0.5744 0.0466 119.64)
    interactive-fg-active: oklch(1.0000 0.0000 0.00)
    interactive-fg-inverse: oklch(0.2982 0.0213 119.11)
    interactive-accent: oklch(0.6170 0.1069 210.44)
    interactive-bg-raised: oklch(0.3738 0.0284 118.54)
    interactive-bg-raised-hover: oklch(0.4767 0.0377 119.25)
    interactive-bg-well: "color-mix(in oklab, oklch(0.2257 0.0152 119.03) 78%, black)"
    interactive-bg-field: "color-mix(in oklab, oklch(0.2257 0.0152 119.03) 78%, black)"
    interactive-bg-thumb: oklch(0.9522 0.0070 124.45)
    interactive-fg-well: oklch(0.8111 0.0267 118.99)
    interactive-bg-current: "color-mix(in oklab, oklch(0.2982 0.0213 119.11), oklch(0.3738 0.0284 118.54))"
    interactive-bg-selected: "color-mix(in oklab, oklch(0.3738 0.0284 118.54), oklch(0.4767 0.0377 119.25))"
    interactive-fg-selected: oklch(0.9522 0.0070 124.45)
    interactive-border-field: "color-mix(in oklab, oklch(0.3738 0.0284 118.54), oklch(0.4767 0.0377 119.25))"
    interactive-border-focus: "color-mix(in oklab, oklch(0.6170 0.1069 210.44), black 0%)"
    action-primary-bg: oklch(0.6717 0.2205 37.86)
    action-primary-bg-hover: oklch(0.6368 0.2445 31.53)
    action-primary-bg-active: oklch(0.6368 0.2445 31.53)
    action-primary-bg-selected: oklch(0.6368 0.2445 31.53)
    action-primary-bg-disabled: oklch(0.4063 0.1389 34.11)
    action-primary-bg-inverse: oklch(0.2982 0.0213 119.11)
    action-primary-fg: oklch(1.0000 0.0000 0.00)
    action-primary-fg-disabled: oklch(0.5744 0.0466 119.64)
    action-primary-fg-active: oklch(1.0000 0.0000 0.00)
    action-primary-fg-selected: oklch(1.0000 0.0000 0.00)
    action-primary-fg-inverse: oklch(0.8904 0.0756 64.01)
    action-primary-border: "color-mix(in oklab, oklch(0.6717 0.2205 37.86), black 18%)"
    action-secondary-bg: oklch(0.3738 0.0284 118.54)
    action-secondary-fg: "color-mix(in oklab, oklch(0.6717 0.2205 37.86), oklch(0.9522 0.0070 124.45) 45%)"
    action-secondary-border: "color-mix(in oklab, oklch(0.6717 0.2205 37.86), oklch(0.9522 0.0070 124.45) 45%)"
    action-secondary-bg-hover: "color-mix(in oklab, oklch(0.6717 0.2205 37.86) 6%, oklch(0.3738 0.0284 118.54))"
    action-secondary-bg-active: "color-mix(in oklab, oklch(0.6717 0.2205 37.86) 10%, oklch(0.3738 0.0284 118.54))"
    action-tertiary-bg-base: oklch(0.3738 0.0284 118.54)
    action-tertiary-fg: "color-mix(in oklab, oklch(0.6717 0.2205 37.86), oklch(0.9522 0.0070 124.45) 45%)"
    action-tertiary-bg: "color-mix(in oklab, oklch(0.6717 0.2205 37.86) 8%, oklch(0.3738 0.0284 118.54))"
    action-tertiary-bg-hover: "color-mix(in oklab, oklch(0.6717 0.2205 37.86) 12%, oklch(0.3738 0.0284 118.54))"
    action-tertiary-bg-active: "color-mix(in oklab, oklch(0.6717 0.2205 37.86) 16%, oklch(0.3738 0.0284 118.54))"
    action-tertiary-border: "color-mix(in oklab, oklch(0.6717 0.2205 37.86) 24%, transparent)"
    action-tertiary-border-hover: "color-mix(in oklab, oklch(0.6717 0.2205 37.86) 40%, transparent)"
    action-ghost-fg: oklch(0.9522 0.0070 124.45)
    action-ghost-fg-hover: oklch(0.9522 0.0070 124.45)
    action-ghost-bg-hover: oklch(0.3738 0.0284 118.54)
    action-neutral-bg: oklch(0.3738 0.0284 118.54)
    action-neutral-bg-hover: oklch(0.4767 0.0377 119.25)
    action-neutral-fg: oklch(0.9522 0.0070 124.45)
    destructive-solid-bg: oklch(0.5444 0.2234 29.23)
    destructive-solid-bg-hover: oklch(0.4695 0.1927 29.23)
    destructive-solid-bg-active: oklch(0.4062 0.1665 28.83)
    destructive-solid-fg: oklch(1.0000 0.0000 0.00)
    destructive-bg: oklch(0.2639 0.1083 29.23)
    destructive-bg-alt: oklch(0.4062 0.1665 28.83)
    destructive-bg-hover: oklch(0.4062 0.1665 28.83)
    destructive-bg-active: oklch(0.8751 0.0665 18.51)
    destructive-bg-selected: oklch(0.8751 0.0665 18.51)
    destructive-bg-disabled: oklch(0.3738 0.0284 118.54)
    destructive-bg-inverse: oklch(0.8751 0.0665 18.51)
    destructive-border: oklch(0.6695 0.2182 21.71)
    destructive-border-alt: oklch(0.8751 0.0665 18.51)
    destructive-border-disabled: oklch(0.4062 0.1665 28.83)
    destructive-border-inverse: oklch(0.2639 0.1083 29.23)
    destructive-fg: oklch(0.8751 0.0665 18.51)
    destructive-fg-alt: oklch(0.9522 0.0070 124.45)
    destructive-fg-disabled: oklch(0.5744 0.0466 119.64)
    destructive-fg-active: oklch(0.2982 0.0213 119.11)
    destructive-fg-selected: oklch(0.2982 0.0213 119.11)
    destructive-fg-inverse: oklch(0.2639 0.1083 29.23)
    destructive-solid-border: "color-mix(in oklab, oklch(0.5444 0.2234 29.23), black 18%)"
    cautionary-bg: oklch(0.2758 0.0580 42.34)
    cautionary-bg-alt: oklch(0.4118 0.0860 41.58)
    cautionary-bg-inverse: oklch(0.8686 0.1177 83.38)
    cautionary-border: oklch(0.7516 0.1455 61.95)
    cautionary-border-alt: oklch(0.8686 0.1177 83.38)
    cautionary-border-inverse: oklch(0.2758 0.0580 42.34)
    cautionary-fg: oklch(0.9173 0.0805 86.91)
    cautionary-fg-alt: oklch(0.9522 0.0070 124.45)
    cautionary-fg-inverse: oklch(0.2758 0.0580 42.34)
    positive-bg: oklch(0.2646 0.0515 171.60)
    positive-bg-alt: oklch(0.3827 0.0785 166.91)
    positive-bg-inverse: oklch(0.9488 0.0579 162.90)
    positive-border: oklch(0.7780 0.1777 159.41)
    positive-border-alt: oklch(0.9488 0.0579 162.90)
    positive-border-inverse: oklch(0.2646 0.0515 171.60)
    positive-fg: oklch(0.9052 0.1042 163.78)
    positive-fg-alt: oklch(0.9522 0.0070 124.45)
    positive-fg-inverse: oklch(0.2646 0.0515 171.60)
    informative-bg: oklch(0.2795 0.0978 270.78)
    informative-bg-alt: oklch(0.3775 0.1564 267.71)
    informative-bg-inverse: oklch(0.9322 0.0328 256.76)
    informative-border: oklch(0.6102 0.2112 261.20)
    informative-border-alt: oklch(0.9322 0.0328 256.76)
    informative-border-inverse: oklch(0.2795 0.0978 270.78)
    informative-fg: oklch(0.8800 0.0595 255.47)
    informative-fg-alt: oklch(0.9522 0.0070 124.45)
    informative-fg-inverse: oklch(0.2795 0.0978 270.78)
    important-bg: oklch(0.2898 0.1386 301.20)
    important-bg-alt: oklch(0.3800 0.1656 303.37)
    important-bg-inverse: oklch(0.9453 0.0311 306.20)
    important-border: oklch(0.7125 0.1872 304.45)
    important-border-alt: oklch(0.9453 0.0311 306.20)
    important-border-inverse: oklch(0.2898 0.1386 301.20)
    important-fg: oklch(0.9007 0.0598 304.65)
    important-fg-alt: oklch(0.9522 0.0070 124.45)
    important-fg-inverse: oklch(0.2898 0.1386 301.20)
    backgrounds-overlay: "color-mix(in oklab, oklch(0.2257 0.0152 119.03) 40%, black)"
    backgrounds-page: oklch(0.2257 0.0152 119.03)
    dataviz-1-main: oklch(0.6717 0.2205 37.86)
    dataviz-1-tint: oklch(0.4063 0.1389 34.11)
    dataviz-1-shade: oklch(0.9479 0.0381 69.88)
    dataviz-2-main: oklch(0.6102 0.2112 261.20)
    dataviz-2-tint: oklch(0.3775 0.1564 267.71)
    dataviz-2-shade: oklch(0.9322 0.0328 256.76)
    dataviz-3-main: oklch(0.7780 0.1777 159.41)
    dataviz-3-tint: oklch(0.3827 0.0785 166.91)
    dataviz-3-shade: oklch(0.9488 0.0579 162.90)
    dataviz-4-main: oklch(0.7125 0.1872 304.45)
    dataviz-4-tint: oklch(0.3800 0.1656 303.37)
    dataviz-4-shade: oklch(0.9453 0.0311 306.20)
    dataviz-5-main: oklch(0.7516 0.1455 61.95)
    dataviz-5-tint: oklch(0.4118 0.0860 41.58)
    dataviz-5-shade: oklch(0.8686 0.1177 83.38)
    dataviz-6-main: oklch(0.6521 0.2154 2.21)
    dataviz-6-tint: oklch(0.4086 0.1369 6.37)
    dataviz-6-shade: oklch(0.9470 0.0251 352.47)
    dataviz-7-main: oklch(0.8485 0.2093 123.47)
    dataviz-7-tint: oklch(0.4073 0.0978 121.11)
    dataviz-7-shade: oklch(0.9681 0.0792 116.21)
    dataviz-8-main: oklch(0.6823 0.1723 245.16)
    dataviz-8-tint: oklch(0.3898 0.1005 246.39)
    dataviz-8-shade: oklch(0.9483 0.0276 239.65)
typography:
  families:
    heading: "\"Inter Variable\", \"Inter\", ui-sans-serif, system-ui, sans-serif"
    body: "\"Inter Variable\", \"Inter\", ui-sans-serif, system-ui, sans-serif"
    mono: "\"Paper Mono\", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
  scale:
    step-6:
      size: 41.81px to 68.66px
      lineHeight: "1.2"
      letterSpacing: "-0.03em"
    step-5:
      size: 34.84px to 54.93px
      lineHeight: "1.2"
      letterSpacing: "-0.025em"
    step-4:
      size: 29.03px to 43.95px
      lineHeight: "1.2"
      letterSpacing: "-0.02em"
    step-3:
      size: 24.19px to 35.16px
      lineHeight: "1.2"
      letterSpacing: "-0.015em"
    step-2:
      size: 20.16px to 28.13px
      lineHeight: "1.375"
      letterSpacing: "-0.01em"
    step-1:
      size: 16.8px to 22.5px
      lineHeight: "1.375"
      letterSpacing: 0em
    step-0:
      size: 14px to 18px
      lineHeight: "1.5"
      letterSpacing: 0em
    step-neg1:
      size: 11.67px to 14.4px
      lineHeight: "1.5"
      letterSpacing: 0em
    step-neg2:
      size: 9.72px to 11.52px
      lineHeight: "1.5"
      letterSpacing: 0em
    step-neg3:
      size: 8.1px to 9.22px
      lineHeight: "1.5"
      letterSpacing: 0em
spacing:
  density-step: "0"
  xxs: 2px
  xs: 4px
  sm: 6px
  md: 10px
  lg: 14px
  xl: 18px
  2xl: 20px
  3xl: 32px
  4xl: 64px
sizes:
  xxs: 14px
  xs: 18px
  sm: 22px
  md: 28px
  lg: 36px
  xl: 44px
  2xl: 56px
  3xl: 80px
  4xl: 120px
rounded:
  control: 999px
  container: 20px
  xxs: 2px
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 999px
duration:
  xs: 100ms
  sm: 150ms
  md: 200ms
  lg: 280ms
  xl: 420ms
ease:
  out: "cubic-bezier(0.23, 1, 0.32, 1)"
  in-out: "cubic-bezier(0.77, 0, 0.175, 1)"
  sheet: "cubic-bezier(0.32, 0.72, 0, 1)"
  state: ease
  bubble: "cubic-bezier(0.34, 1.4, 0.64, 1)"
---

# Eluan

Generated by `scripts/skills/export-design-md.mjs`; don't edit by hand. Run `pnpm skills:build` to refresh it.

## How to read these tokens

- Every key under `colors`, `spacing`, `sizes`, `rounded`, `duration` and `ease` is a CSS custom property: `container-bg` is `var(--container-bg)`. Use the custom property in code, never the resolved value.
- Colours are semantic. Pair a background with the foreground of the same family and state (`container-bg` with `container-fg`). Contrast between pairs is checked when a theme is generated, so don't change one side of a pair.
- `spacing`, `sizes` and `rounded` show the default density (`standard`) and corner style (`sweeping`). Keys under `rounded` drop the `curves-` prefix: `rounded.container` is `var(--curves-container)`, the card and dialog radius, and `rounded.control` is `var(--curves-control)`, a capsule in every corner style. `EluanProvider`'s `defaultSpacing` and `defaultCurves` change them app-wide.
- Type sizes are fluid between 480px and 1024px viewports. Always apply a step's size, line height and letter spacing together, or use the `Typography` component.
- The look is fixed: cards are flat, controls are raised capsules, fields are recessed, and the primary button is the one accent-lit thing. Depth and corner roles are in `foundations/look.md`, `elevation.md` and `radius.md`. Never write a shadow. Components bring their own motion; motion you write takes its timing from `duration` and `ease` (`var(--duration-md)`, `var(--ease-out)`) and its distances from the `--motion-*` amounts, and moves only transform and opacity, so reduced motion applies (`foundations/motion.md`).

## Rationale

Eluan themes through three layers of custom properties: primitives, modes (light, dim, dark) and the semantic theme layer components read. `eluan` is the only built-in theme: concrete greys with a blaze orange accent. Brand themes are generated from one to three accent colours and a grey with `@eluan/theme-generator` and registered with `createTheme`; they supply the grey ramp and the accent, and the look stays the same. The generator controls colour only. Density, corner style and type scale are Provider settings, so one product can switch them without a new theme.

See `SKILL.md` for which component to use, and `foundations/` for the rules behind each token group.
