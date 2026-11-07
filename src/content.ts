/**
 * Single source of truth for everything the site says.
 *
 * The site has two layers of copy: `main` (what everyone reads) and `alt`
 * (the orange layer revealed under the cursor: the honest, self-deprecating
 * version). Only `main` makes factual claims. `alt` is jokes.
 *
 * Rule: never invent achievements, metrics, clients or responsibilities.
 * Fields marked `TODO(abdulwahid)` are waiting on real details.
 */
import type { ImageMetadata } from "astro";
import profileImage from "./assets/profile.jpg";
import workLensImage from "./assets/projects/work-lens.png";
import intelDrawImage from "./assets/projects/intel-draw.png";

type Pair = { main: string; alt: string };

export const site = {
  name: "Abdulwahid Hussen",
  role: "Full-stack & AI engineer",
  location: "Addis Ababa, Ethiopia",
  url: "https://abdulwahidhussen.com",
  description:
    "Abdulwahid Hussen is a full-stack and AI engineer in Addis Ababa who designs and builds AI products end to end: the interface, the agents and the backend underneath.",
  keywords: [
    "Abdulwahid Hussen",
    "AI Engineer Ethiopia",
    "Software Engineer Ethiopia",
    "Full Stack Developer Ethiopia",
    "Backend Engineer",
    "AI Agents",
    "A2SV",
    "Addis Ababa Developer",
  ],
  image: profileImage,
  social: {
    email: "abdulwahidhussen750@gmail.com",
    phone: "+251 991 290 496",
    github: "https://github.com/AbdulwahidHusein",
    linkedin: "https://linkedin.com/in/abdulwahidhussen",
  },
  /** Optional hosted agent endpoint. Unset = agent answers from this file only. */
  agentEndpoint: import.meta.env.PUBLIC_AGENT_ENDPOINT as string | undefined,
};

export const hero = {
  label: "Abdulwahid Hussen",
  /** Lines 2 and 3 are set in orange. Keep both arrays the same length. */
  main: ["Building", "smart", "software", "since", "2021"],
  alt: ["Debugging", "my own", "code", "since", "2021"],
};

export const about: Pair & { mainAccent: string } = {
  main: "I’m a full-stack & AI engineer who turns messy ideas into products people actually use.",
  mainAccent: "full-stack & AI engineer",
  alt: "I’m an engineer who talks to LLMs more than to humans, and somehow it still ships.",
};

export const services = [
  {
    word: "AI products",
    main: "AI features people use every day, not just in a demo. I care about the screen as much as the model.",
    alt: "I add AI to things. Sometimes it even helps.",
  },
  {
    word: "Agents",
    main: "Systems that plan, call tools, check their own work and try again, with a human in the loop where it matters.",
    alt: "Robots that do my chores while I write prompts for more robots.",
  },
  {
    word: "Backend",
    main: "APIs, queues and data models in Go and Python that stay boring under load.",
    alt: "I write endpoints. So many endpoints.",
  },
  {
    word: "Architecture",
    main: "Deciding where things live and how they talk, before it gets expensive to move them.",
    alt: "Boxes and arrows, but with very strong opinions.",
  },
  {
    word: "Full stack",
    main: "From the database migration to the button hover state. React and Next.js on top.",
    alt: "I can break things on both ends of the wire.",
  },
];

export const experience: Pair & { mainAccent: string } = {
  main: "Five years of building production software, from restaurant ERPs to AI workspaces, with some very talented people.",
  mainAccent: "Five years",
  alt: "Five years of shipping, plus a thousand algorithm problems to practise being wrong quickly.",
};

export type HistoryRow = {
  year: string;
  title: string;
  altTitle: string;
  company: string;
  link?: string;
};

/** Newest first. */
export const history: HistoryRow[] = [
  {
    year: "Now",
    title: "Generative AI Engineer",
    altTitle: "Professional prompt whisperer",
    company: "Amplitude Ventures",
    link: "http://amplitude.ventures/",
  },
  {
    year: "2024",
    title: "AI Automation Engineer",
    altTitle: "Agent babysitter",
    company: "AIHLPR",
    link: "https://aihlpr.com/",
  },
  {
    year: "2023",
    title: "Data Structures & Algorithms",
    altTitle: "Competitive LeetCode grinder",
    company: "A2SV, Africa to Silicon Valley",
  },
  {
    year: "2022",
    title: "B.Sc. Software Engineering",
    altTitle: "Student who already had a job",
    company: "Adama Science and Technology University",
  },
  {
    year: "2021",
    title: "Full-Stack Developer",
    altTitle: "Endpoint factory worker",
    company: "Eskalate",
    link: "https://eskalate.io/",
  },
  {
    year: "—", // TODO(abdulwahid): MAPFRE dates and title
    title: "Full-Stack Engineer",
    altTitle: "Insurance for my insurance code",
    company: "MAPFRE",
  },
];

export const workIntro: Pair = {
  main: "Products I’ve helped design, build and ship, from the first prompt to production.",
  alt: "Some have real users. Some have one very loyal user: me.",
};

export type Project = {
  name: string;
  main: string;
  alt: string;
  stack: string[];
  link?: string;
  image?: ImageMetadata;
  imageAlt?: string;
  // TODO(abdulwahid): contribution / challenges / outcomes for case-study pages
};

export const projects: Project[] = [
  {
    name: "Work Lens",
    main: "An AI workspace that connects GitHub, Google and Slack so teams can search and act without switching tools.",
    alt: "Stop switching tabs. Let the agent switch them for you.",
    stack: ["Next.js", "Python", "MongoDB", "AI agents"],
    link: "https://worklense.com/",
    image: workLensImage,
    imageAlt: "Work Lens landing page",
  },
  {
    name: "Mezgeb AI",
    main: "Document digitisation and document intelligence for Ethiopian institutions.",
    alt: "Teaching computers to read Amharic paperwork so humans don’t have to.",
    stack: [],
  },
  {
    name: "Intel Draw",
    main: "Turns written prompts into on-brand visuals for marketing teams.",
    alt: "Type words, get visuals. Sorry, designers.",
    stack: ["Generative AI", "React", "Node.js"],
    link: "https://inteldraw.com/",
    image: intelDrawImage,
    imageAlt: "Intel Draw product page",
  },
  {
    name: "Scrunchy AI",
    main: "Product research and intelligence.",
    alt: "Product research, minus the 47 open tabs.",
    stack: [],
  },
];

export const motto = {
  main: { lines: ["Make it", "work, make", "it right"], by: "Kent Beck" },
  alt: { lines: ["Make it", "work, ship", "it Friday"], by: "Me, at 2 a.m." },
};

export const connect = [
  { label: "GitHub", href: site.social.github, alt: "Where the code lives" },
  { label: "LinkedIn", href: site.social.linkedin, alt: "Serious me" },
  { label: "Email", href: `mailto:${site.social.email}`, alt: "Fastest way to reach me" },
  { label: "Work Lens", href: "https://worklense.com/", alt: "My favourite child" },
  { label: "Intel Draw", href: "https://inteldraw.com/", alt: "My other favourite child" },
  { label: "Ask my agent", href: "#agent", alt: "It knows everything on this page" },
];

/* ---------- used by the contact agent ---------- */
export const roles = [
  { company: "Amplitude Ventures", title: "Generative AI engineer", dates: "2023 – now", summary: "Core AI engine and RAG pipelines on AWS for a content platform used by marketing specialists; three AI products shipped to production." },
  { company: "AIHLPR", title: "AI automation engineer", dates: "2024 – 2025", summary: "Autonomous agents that removed manual data-handling steps, and real-time model integrations for enterprise clients." },
  { company: "Eskalate", title: "Full-stack developer", dates: "2021 – 2024", summary: "Backend for a high-volume restaurant ERP: 50+ REST endpoints in Go, and backend integration lead for a team of six." },
  { company: "MAPFRE", title: "Full-stack engineer", dates: "", summary: "Insurance software." },
];
