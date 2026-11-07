# CLAUDE.md

Personal portfolio for Abdulwahid Hussen. Astro 5 static site, TypeScript, plain CSS (Tailwind v4 is
installed for its reset only), GSAP + Lenis for motion. See README.md for the design concept.

## Commands

```bash
npm run dev
npm run build
npm run preview
```

## Rules

- All copy and data live in `src/content.ts`. Never invent achievements, metrics, clients or
  responsibilities. Leave optional fields empty rather than filling them with guesses.
- Design concept is "Surface / System": every visual should work in both layers
  (`html[data-layer="surface" | "system"]`). Use the CSS tokens (`--bg`, `--fg`, `--muted`, `--rule`,
  `--mark`) rather than raw colours.
- Typography: Archivo Variable (display; use `font-stretch` 62–125% expressively), Source Serif 4
  (body), IBM Plex Mono (only for things that are code or system output).
- Motion: one orchestrated hero entrance; everything else responds to user action. Respect
  `prefers-reduced-motion`. Animate transform/opacity/clip-path/font-stretch only.
- No secrets in client code.
