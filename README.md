# abdulwahidhussen.com

Personal site of Abdulwahid Hussen. Astro 5, TypeScript, GSAP (+ScrollTrigger), Lenis. No framework runtime.

## The idea

Modelled on the structure of minhpham.design: a dark, typographic page with a second, orange copy of
the whole site layered on top. A circle mask follows the cursor and reveals the orange layer, which says
the honest, self-deprecating version of every line. It's a small dot normally and grows over text.

## Editing content

Everything the site says lives in [`src/content.ts`](src/content.ts): each line has a `main` version
and an `alt` (orange-layer) version. Search for `TODO(abdulwahid)` for what's waiting on real details.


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
