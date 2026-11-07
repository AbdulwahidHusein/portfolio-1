# abdulwahidhussen.com

Personal site of Abdulwahid Hussen. Astro 5, TypeScript, GSAP, Lenis. No framework runtime, no WebGL.

## The idea: Surface / System

Every part of the site has two layers. **Surface** is the product a person sees: light, editorial, warm.
**System** is the machinery underneath: dark "X-ray film", architecture, code. Visitors can

- move a lens over the hero and project images to see through to the system layer, or
- flip the whole site with the switch in the header (or press **S**).

The choice is remembered per browser (localStorage).

## Editing content

Everything the site says lives in [`src/content.ts`](src/content.ts). Optional project fields
(`contribution`, `challenges`, `outcomes`) render only when filled in. Search for `TODO(abdulwahid)`
to find what's waiting on real details.

Project architecture maps (the System view of a project) are defined by `arch.nodes` / `arch.edges`
on a 3×3 grid.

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
  content.ts              all copy and data
  layouts/Base.astro      <head>, SEO, JSON-LD, layer restore
  components/
    Header.astro          nav + Surface/System switch
    Hero.astro            headline with lens (surface text / system code)
    Capabilities.astro    "What I build": width-axis type + line diagrams
    Diagram.astro         the five capability diagrams (SVG)
    Work.astro            project spreads with lens → architecture
    ArchMap.astro         small architecture map renderer
    Experience.astro      overlap ruler + roles
    About.astro
    Contact.astro         the contact agent UI
    Footer.astro
  scripts/
    main.ts               layer switch, lenses, hero entrance, caps, Lenis
    agent.ts              contact agent (local knowledge + optional endpoint)
  styles/global.css       tokens, type scale, lens + layer system
```

## Motion rules

- One orchestrated moment: the hero entrance, which ends with the lens sweeping the headline once to
  teach the interaction.
- Everything else responds to the visitor (lens, capability activation, layer switch).
- Only transform, opacity, clip-path and font-stretch are animated.
- `prefers-reduced-motion`: no entrance, no lens tweening, no smooth scroll, no travelling dots.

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
