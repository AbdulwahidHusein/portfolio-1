/**
 * Single source of truth for everything the site says.
 *
 * Rule for this file: only write things that are true and that you're
 * happy to defend in an interview. Optional fields left empty are simply
 * not rendered — nothing on the page is invented to fill a gap.
 *
 * Fields marked `TODO(abdulwahid)` are waiting on details.
 */
import type { ImageMetadata } from "astro";
import profileImage from "./assets/profile.jpg";
import workLensImage from "./assets/projects/work-lens.png";
import intelDrawImage from "./assets/projects/intel-draw.png";

export type ArchNode = { id: string; label: string; col: number; row: number };
export type ArchEdge = [from: string, to: string];

export type Project = {
  slug: string;
  name: string;
  /** One sentence: what problem does it solve, for whom. */
  problem: string;
  /** What you personally did. Rendered only when filled in. */
  contribution?: string;
  /** The hardest engineering problems. Rendered only when filled in. */
  challenges?: string[];
  /** Documented outcomes only. Rendered only when filled in. */
  outcomes?: string[];
  stack: string[];
  link?: string;
  image?: ImageMetadata;
  imageAlt?: string;
  /** Drives the "system" view of the project: a small architecture map. */
  arch?: { nodes: ArchNode[]; edges: ArchEdge[] };
  /** Which typographic specimen to draw when there's no screenshot. */
  specimen?: "fidel" | "shelf";
};

export type Role = {
  company: string;
  title: string;
  /** Display string. Leave empty if unknown — it will be omitted. */
  dates: string;
  link?: string;
  summary: string;
};

export const site = {
  name: "Abdulwahid Hussen",
  nameGeez: "አብዱልዋሂድ ሁሴን", // TODO(abdulwahid): confirm spelling
  role: "Software engineer, AI products and backend systems",
  location: "Addis Ababa, Ethiopia",
  url: "https://abdulwahidhussen.com",
  description:
    "Abdulwahid Hussen is a software engineer in Addis Ababa who designs and builds AI products end to end: the interface, the agents and the backend underneath.",
  keywords: [
    "Abdulwahid Hussen",
    "AI Engineer Ethiopia",
    "Software Engineer Ethiopia",
    "Full Stack Developer Ethiopia",
    "Backend Engineer",
    "AI Agents",
    "System Architect",
    "A2SV",
    "Addis Ababa Developer",
  ],
  image: profileImage,
  social: {
    email: "abdulwahidhussen750@gmail.com",
    github: "https://github.com/AbdulwahidHusein",
    linkedin: "https://linkedin.com/in/abdulwahidhussen",
  },
  /**
   * Optional: URL of a hosted agent (e.g. a LiveKit Agents worker behind a
   * small HTTP token/chat endpoint). When unset, the contact agent answers
   * from this file only and hands off by email.
   */
  agentEndpoint: import.meta.env.PUBLIC_AGENT_ENDPOINT as string | undefined,
};

export const capabilities = [
  {
    id: "products",
    word: "Products",
    line: "AI features people use on a Tuesday, not just in a demo. I care about the screen as much as the model behind it.",
    diagram: "product",
  },
  {
    id: "agents",
    word: "Agents",
    line: "Systems that plan, call tools, check the result and try again, with guardrails and a human in the loop where it matters.",
    diagram: "agent",
  },
  {
    id: "backends",
    word: "Backends",
    line: "APIs, queues and data models that stay boring under load. Mostly Go and Python, on Postgres or Mongo.",
    diagram: "backend",
  },
  {
    id: "architecture",
    word: "Architecture",
    line: "Deciding where things live and how they talk, before anyone writes the code that makes it hard to change.",
    diagram: "architecture",
  },
  {
    id: "fullstack",
    word: "Full stack",
    line: "From the database migration to the button state. Next.js and React on top, whatever the problem needs underneath.",
    diagram: "stack",
  },
] as const;

export const projects: Project[] = [
  {
    slug: "work-lens",
    name: "Work Lens",
    problem:
      "An AI workspace that plugs into the tools a team already uses, so people can search and act across GitHub, Google and Slack without switching between an assistant and their work.",
    // TODO(abdulwahid): contribution, challenges, outcomes
    stack: ["Next.js", "Python", "MongoDB", "AI agents"],
    link: "https://worklense.com/",
    image: workLensImage,
    imageAlt: "Work Lens landing page with a chat panel connected to GitHub, Google Drive, Slack and Notion icons",
    arch: {
      nodes: [
        { id: "ui", label: "Next.js app", col: 0, row: 1 },
        { id: "agent", label: "Agent service (Python)", col: 1, row: 1 },
        { id: "db", label: "MongoDB", col: 1, row: 2 },
        { id: "gh", label: "GitHub", col: 2, row: 0 },
        { id: "gg", label: "Google", col: 2, row: 1 },
        { id: "sl", label: "Slack", col: 2, row: 2 },
      ],
      edges: [
        ["ui", "agent"],
        ["agent", "db"],
        ["agent", "gh"],
        ["agent", "gg"],
        ["agent", "sl"],
      ],
    },
  },
  {
    slug: "mezgeb",
    name: "Mezgeb AI",
    problem:
      "Document digitisation and document intelligence for Ethiopian institutions: getting paper records, often in Amharic, into a form that can be searched and used.",
    // TODO(abdulwahid): contribution, challenges, outcomes, stack, link, screenshot
    stack: [],
    specimen: "fidel",
  },
  {
    slug: "intel-draw",
    name: "Intel Draw",
    problem:
      "Turns written prompts into on-brand visuals for marketing teams, with collaboration and export built in.",
    // TODO(abdulwahid): contribution, challenges, outcomes
    stack: ["Generative AI", "React", "Node.js"],
    link: "https://inteldraw.com/",
    image: intelDrawImage,
    imageAlt: "Intel Draw product page",
    // TODO(abdulwahid): confirm this map; it's drawn from the stack listed above.
    arch: {
      nodes: [
        { id: "ui", label: "React editor", col: 0, row: 1 },
        { id: "api", label: "Node.js API", col: 1, row: 1 },
        { id: "gen", label: "Generative model", col: 2, row: 0 },
        { id: "collab", label: "Collaboration", col: 2, row: 1 },
        { id: "exp", label: "Export", col: 2, row: 2 },
      ],
      edges: [
        ["ui", "api"],
        ["api", "gen"],
        ["api", "collab"],
        ["api", "exp"],
      ],
    },
  },
  {
    slug: "scrunchy",
    name: "Scrunchy AI",
    problem: "Product research and intelligence.",
    // TODO(abdulwahid): everything else
    stack: [],
    specimen: "shelf",
  },
];

/** Chronological by start date. */
export const roles: Role[] = [
  {
    company: "Eskalate",
    title: "Full-stack developer",
    dates: "2021 – 2024",
    link: "https://eskalate.io/",
    summary:
      "Backend for a high-volume restaurant ERP: 50+ REST endpoints in Go, and backend integration lead for a team of six.",
  },
  {
    company: "Amplitude Ventures",
    title: "Generative AI engineer",
    dates: "2023 – now",
    link: "http://amplitude.ventures/",
    summary:
      "Core AI engine for a content platform used by marketing specialists; RAG pipelines on AWS and three AI products shipped to production.",
  },
  {
    company: "AIHLPR",
    title: "AI automation engineer",
    dates: "2024 – 2025",
    link: "https://aihlpr.com/",
    summary:
      "Autonomous agents that removed manual data-handling steps, and real-time model integrations for enterprise clients.",
  },
  {
    company: "MAPFRE",
    title: "Full-stack engineer",
    dates: "", // TODO(abdulwahid)
    summary: "Insurance software.", // TODO(abdulwahid)
  },
];

export const about = {
  paragraphs: [
    // TODO(abdulwahid): draft copy in your voice. Rewrite freely; add the personal stuff only you know.
    "I studied software engineering at Adama Science and Technology University and trained at A2SV, Africa to Silicon Valley, where I worked through more than a thousand algorithm problems. That habit stuck: I like it when a hard problem turns out to have a simple shape.",
    "These days the problems are less tidy. A model that's right 90% of the time is a product decision, not just an engineering one. So I spend as much time on what the user sees, and what happens when the model is wrong, as I do on the pipeline.",
  ],
  facts: [
    { k: "Based in", v: "Addis Ababa" },
    { k: "Studied", v: "Software engineering, ASTU" },
    { k: "Trained at", v: "A2SV" },
    { k: "Writes", v: "Go, Python, TypeScript" },
  ],
};
