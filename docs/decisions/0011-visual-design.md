# 0011: Visual design

- **Status:** Accepted
- **Date:** 2027-01-01
- **Decider:** Project owner

## Context

The app had only the Next.js starter page. Every later screen needs the same colors, font, and header, so we chose them before building the first real page (#33). The look has to work with Tailwind CSS and free fonts, and let movie posters stand out.

## Options considered

**Theme**

| Option | Main downside |
|---|---|
| **Dark only** | Harder to read for some people, especially in bright rooms |
| Light and dark | Every color and screen must be designed and checked twice |

**Style:** eight combinations of color, font, and name were compared in a mockup. The fonts were Geist, Archivo, DM Serif Display, Manrope, Space Grotesk, Sora, Instrument Serif, and Anton. Sora was chosen.

**Accent color:** eleven colors were tried with Sora. The final four were:

| Option | Main downside |
|---|---|
| Amber | Close to IMDb's yellow |
| Orange | One of the colors in Letterboxd's logo |
| **Red-orange** | Close to the red used for errors |
| Red | Looks like Netflix, and hard to tell apart from errors |

## Decision

**Dark only, with a red-orange accent and the Sora font.**

| Use | Color |
|---|---|
| Background | `#0a0a0a` |
| Surface (cards, fields) | `#1c1c1c` |
| Border | `#404040` |
| Muted text | `#a1a1a1` |
| Text | `#f5f5f5` |
| Accent (links, buttons, focus outline) | `#ff5a36` |

- **Font:** Sora for everything. Headings are bold.
- **Name:** "Cinedex" in bold, with "Cine" in the text color and "dex" in the accent color.
- **Logo and tab icon:** a red-orange square with rounded corners and a dark "C".
- **Header:** the name on the left, linking to the home page; the logo on the right; a thin gray line below. It spans the full window, while page content is centered with a maximum width of 1152px.

## Consequences

- Colors and the font are defined once, in `app/globals.css` and `app/layout.tsx`. Pages use those names instead of their own color values.
- The site stays dark even when the device is set to light. Light mode is in the backlog.
- Text on an accent background is dark (`#0a0a0a`), not white, so it's easy to read.
- Error messages need an icon and clear wording, not only color, because the accent is close to red.
- The header has no tabs until there are screens to open. Tabs and the sign-in button come with accounts in `v2027.2.0`, and the logo on the right may have to move to make room.
