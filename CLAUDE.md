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
- Design follows minhpham.design's structure: the page is rendered twice (`Sections.astro` with
  variant "main" and "alt"). The orange alt layer is masked to a circle that follows the cursor.
  Every `main` string in content.ts needs an `alt` joke version. Only `main` may make factual claims.
  JS keeps each pair of sections the same height, so keep both variants structurally identical.
- Tokens: `--ink` #0d0d0d, `--sand` #b7ab98, `--orange` #eb5939. Jost (display, uppercase,
  tight tracking), Nunito Sans (body).
- Respect `prefers-reduced-motion`. The orange layer is hidden on touch devices.
- Blog: markdown posts in `src/blog/` (schema in `src/content.config.ts`), pages in
  `src/pages/blog/`, helpers in `src/lib/blog.ts`, behaviour in `src/scripts/blog.ts`.
  Blog pages use `<Chrome page="page" />` and `<Base loader={false}>`.
- No secrets in client code.
