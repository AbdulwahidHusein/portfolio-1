# abdulwahidhussen.com

Personal site of Abdulwahid Hussen. Astro 5, TypeScript, GSAP (+ScrollTrigger), Lenis. No framework runtime.

## The idea

Modelled on the structure of minhpham.design: a dark, typographic page with a second, orange copy of
the whole site layered on top. A circle mask follows the cursor and reveals the orange layer, which says
the honest, self-deprecating version of every line. It's a small dot normally and grows over text.

## Editing content

Everything the site says lives in [`src/content.ts`](src/content.ts): each line has a `main` version
and an `alt` (orange-layer) version. Search for `TODO(abdulwahid)` for what's waiting on real details.


## Writing a blog post

Add a markdown file to `src/blog/`. The file name becomes the URL:
`src/blog/my-new-post.md` → `/blog/my-new-post/`.

```md
---
title: "Your post title"
description: "One or two sentences. Used on the blog index, Google and social cards."
pubDate: 2026-12-01
tags: ["LLMs", "AI Agents"]      # from src/categories.ts; first is the main one
cover: "../assets/blog/cover.png" # optional; otherwise a cover is generated
coverAlt: "What the image shows"
draft: false                       # true = only visible in npm run dev
---

Write normally in markdown: headings, lists, links, tables, quotes, images and
fenced code blocks (with a language, e.g. ```ts) all have their own styling.
```

Each post gets a reading-time estimate, a table of contents (from `##` and `###`
headings), syntax highlighting with copy buttons, share links, previous/next
navigation, BlogPosting + Breadcrumb structured data, Open Graph tags, its own
1200×630 share image (`/og/<slug>.png`, generated at build time), and an entry
in `/rss.xml`, `/llms.txt` and the sitemap. Nothing else needs to change.

SEO tips for posts: put the main search phrase in the title (under ~60
characters reads best in Google) and in the first paragraph, keep the
description to 140–160 characters, use `##` headings that say what each
section answers, and link to related posts or projects.

## SEO

- While `src/blog/` has no published posts, `/blog/` is `noindex` and left out
  of the sitemap (an empty page is thin content). Both switch on automatically
  with the first post.
- Home page: one `h1` (name + headline), real `h2`/`h3` section headings,
  Person + WebSite + ProfilePage JSON-LD. The orange joke layer is
  `aria-hidden` and `data-nosnippet`, so its copy never shows in Google
  snippets.
- Share images are rendered at build time from `src/lib/og.ts`
  (`/og-image.png`, `/og/blog.png`, `/og/<post>.png`).
- `/llms.txt` is generated from `src/content.ts` (Google Search doesn't use it;
  other AI assistants may).
- `vercel.json` redirects to trailing-slash URLs so each page has one address,
  and caches `/_astro/*` assets for a year.
- After deploying: add the site in Google Search Console (the verification file
  is already in `public/`), submit `https://abdulwahidhussen.com/sitemap-index.xml`,
  and do the same in Bing Webmaster Tools.

## Commands

```bash
npm install
npm run dev       # localhost:4321
npm run build     # static output in dist/
npm run preview
```

## Structure

```
src/
  content.ts              all copy (main + alt) and data
  layouts/Base.astro      <head>, SEO, JSON-LD
  components/
    Chrome.astro          loader, logo, nav, social rail
    Sections.astro        every section; rendered twice (main / alt)
    Contact.astro         the contact agent console
  scripts/
    main.ts               loader, cursor mask, layer sync, GSAP animations, Lenis
    agent.ts              contact agent (local knowledge + optional endpoint)
  styles/global.css       tokens + the mask layer
```

## Contact agent

By default the agent is fully static. It answers only from `content.ts`, and its "introduction" flow
drafts an email the visitor sends from their own mail app. No keys, no backend, nothing to leak.

To put a real model behind it, set `PUBLIC_AGENT_ENDPOINT` at build time. The agent will
`POST {endpoint}/chat` with `{ messages: [{ role, content }] }` and expects `{ reply: string }`. If the
endpoint is slow or down it falls back to the local answers.

### Going further with LiveKit Agents (voice)

A natural next step is a voice version: a LiveKit Agents worker (Python) whose system prompt is built from
`public/llms.txt`, plus a tiny token endpoint so the browser can join a room. That needs a server
(LiveKit Cloud or self-hosted, a token function, and an LLM/STT/TTS provider), so it isn't wired in here.

## Security notes

- Never put API keys or bot tokens in client code. Everything in `src/` ships to the browser.
- An earlier version of `astro.config.mjs` contained hidden, obfuscated code appended after a long run of
  whitespace. It has been removed. If you work on this repo, search for `global['!']` in any JS/TS config
  before running `npm install` or `npm run dev`.
