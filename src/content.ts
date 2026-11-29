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
import samuelPhoto from "./assets/testimonials/samuel.png";
import jakobPhoto from "./assets/testimonials/jakob.jpg";
import lakshmiPhoto from "./assets/testimonials/lakshmi.jpg";
import harborLanding from "./assets/projects/harbor/landing.png";
import harborDashboard from "./assets/projects/harbor/dashboard.png";
import harborContact from "./assets/projects/harbor/contact.png";
import harborDeal from "./assets/projects/harbor/deal.png";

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
    // public profile URL (the ?viewMode=1 from the owner's view is dropped)
    upwork: "https://www.upwork.com/freelancers/~010da90a7d8d4920df",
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

export type Shot = { src: ImageMetadata; alt: string };

export type Project = {
  slug: string;
  name: string;
  /** One line, factual. */
  main: string;
  /** Orange-layer joke. */
  alt: string;
  /** A few factual highlights (from the product itself). Optional. */
  highlights?: string[];
  stack: string[];
  link?: string;
  /** Screenshots, first is the hero shot. */
  shots?: Shot[];
  /** How the chapter animates when there are no screenshots. */
  visual?: "fidel" | "chat";
  // TODO(abdulwahid): your role / challenges / outcomes per project
};

export const projects: Project[] = [
  {
    slug: "harbor-crm",
    name: "Harbor CRM",
    main: "A self-hostable CRM that reads your calls, emails and deals, tells you who needs you today, and shows the record behind every word its AI writes.",
    alt: "A CRM that remembers every promise you made, so you can stop pretending you did.",
    highlights: [
      "Every AI sentence cites the calls, emails and tasks it came from; unsourced claims are dropped",
      "Daily briefing ranked by urgency and deal value, plus relationship and deal intelligence",
      "A full CRM: pipeline, campaigns, invoicing, contracts, projects, documents, email",
      "One Docker Compose file to self-host; bring your own OpenAI key or run without AI",
    ],
    stack: ["PostgreSQL", "Docker", "OpenAI", "MCP server"],
    link: "https://harbor-crm.abdulwahidhussen.com",
    shots: [
      { src: harborLanding, alt: "Harbor CRM landing page: a nautical chart where each customer is a buoy, with today's course" },
      { src: harborDashboard, alt: "Harbor CRM dashboard with today's priorities, customers needing attention and overdue commitments" },
      { src: harborContact, alt: "Harbor CRM contact page with an AI relationship summary, each claim linked to its sources" },
      { src: harborDeal, alt: "Harbor CRM opportunity page with deal details and an AI deal-intelligence summary" },
    ],
  },
  {
    slug: "mezgeb",
    name: "Mezgeb AI",
    main: "Document intelligence for Ethiopian workflows: turning paper archives and scanned documents, in Amharic, English or both, into structured, searchable records.",
    alt: "Teaching computers to read Amharic paperwork so humans don’t have to.",
    highlights: [
      "One workflow from raw pages to records: prepare, extract, validate, deliver",
      "Reads mixed Amharic and English forms, tables, stamps and multi-page records",
      "Field rules and consistency checks flag uncertain data for human review",
      "Normalises Ethiopian-calendar dates and exports structured data",
    ],
    stack: [],
    link: "https://www.mezgebai.et/",
    visual: "fidel",
  },
  {
    slug: "work-lens",
    name: "Work Lens",
    main: "An AI workspace that connects GitHub, Google and Slack so teams can search and act without switching tools.",
    alt: "Stop switching tabs. Let the agent switch them for you.",
    stack: ["Next.js", "Python", "MongoDB", "AI agents"],
    link: "https://worklense.com/",
    shots: [{ src: workLensImage, alt: "Work Lens landing page with a chat panel connected to work tools" }],
  },
  {
    slug: "intel-draw",
    name: "Intel Draw",
    main: "Turns written prompts into on-brand visuals for marketing teams.",
    alt: "Type words, get visuals. Sorry, designers.",
    stack: ["Generative AI", "React", "Node.js"],
    link: "https://inteldraw.com/",
    shots: [{ src: intelDrawImage, alt: "Intel Draw product page" }],
  },
  {
    slug: "scrunchy",
    name: "Scrunchy AI",
    main: "A non-toxic living assistant: ask real-life questions, scan ingredient labels and get vetted, cleaner swaps for your home, food and body in minutes instead of hours of research.",
    alt: "Product research, minus the 47 open tabs and the mild panic.",
    highlights: [
      "Straight-to-the-point answers with a simple action plan",
      "Scans food, cosmetics, cleaning products and supplements",
      "Ingredient-by-ingredient ratings: Good, Mindful, Caution, Avoid",
      "3–5 vetted cleaner alternatives with direct buy links",
    ],
    stack: [],
    link: "https://ai.scrunchyliving.com",
    visual: "chat",
  },
];

export type Testimonial = {
  /** Short excerpt shown big. Must be verbatim from `quote`. */
  pull: string;
  /** Full quote, verbatim as the person gave it (includes the pull). */
  quote: string;
  name: string;
  role: string;
  company: string;
  photo?: ImageMetadata;
  /** Shown when there's no photo yet. */
  initials: string;
};

export const testimonialsLabel = "What they said";

export const testimonials: Testimonial[] = [
  {
    pull: "Abdul totally overdelivered!",
    quote:
      "Abdul totally overdelivered! I cannot speak highly enough about the quality of his work, he was always available despite the time difference (recommend connecting with him via Whatsapp), flexibility as the project evolved, and the level of ownership he took to make our vision become a reality. I hope and expect to work with him in the future on the next phase of our project. I cannot recommend him enough.",
    name: "Samuel",
    role: "CEO",
    company: "ScrunchyLiving",
    photo: samuelPhoto,
    initials: "S",
  },
  {
    pull: "Highly skilled developer.",
    quote:
      "Highly skilled developer. Very smart, a critical thinker and problem-solver who anticipates what’s coming before it happens. He has an excellent product mindset. He worked day and night, took ownership, and consistently delivered beyond expectations. It’s rare to find talent that combines engineering skills, product mindset, and discipline. I would recommend him to anyone.",
    name: "Jakob Wredstrøm",
    role: "Founder & CEO",
    company: "Amplitude Ventures",
    photo: jakobPhoto,
    initials: "JW",
  },
  {
    pull: "Fast, reliable, and sharp.",
    quote:
      "I am incredibly satisfied with the work Abdul delivered. It is rare to find a freelancer who combines such deep technical knowledge with this level of efficiency. He understood our requirements immediately, asked the right questions, and executed the vision perfectly with very little guidance needed. His turnaround time is exceptional, and the quality of his work is consistently top-tier. If you are looking for an expert developer who is fast, reliable, and sharp, Abdul is the person to hire. I will definitely be working with him again.",
    name: "Lakshmi Bangularu",
    role: "CTO",
    company: "Welfie",
    photo: lakshmiPhoto,
    initials: "LB",
  },
];

/**
 * Orange-layer versions. These are Abdulwahid's own jokes about himself and are
 * never attributed to the people above.
 */
export const testimonialsAlt = [
  { pull: "I asked nicely. Twice.", by: "Me, about Samuel’s quote" },
  { pull: "Day and night. My sleep disagrees.", by: "Me, about Jakob’s quote" },
  { pull: "Also humble. They forgot that part.", by: "Me, about Lakshmi’s quote" },
];

export const motto = {
  main: { lines: ["Make it", "work, make", "it right"], by: "Kent Beck" },
  alt: { lines: ["Make it", "work, ship", "it Friday"], by: "Me, at 2 a.m." },
};

/* ---------- contact ---------- */
const hello = "Hi Abdulwahid, I found you through your portfolio and I’d like to talk about a project.";
const waNumber = site.social.phone.replace(/[^\d]/g, ""); // 251991290496

export const contactHeading = {
  main: ["Have a project", "in mind?"],
  alt: ["Have a bug", "in mind?"],
};

export type Channel = {
  id: "whatsapp" | "telegram" | "email" | "calendly";
  name: string;
  /** Short action label shown on the tile. */
  action: string;
  /** Orange-layer version of the action label. */
  alt: string;
  href: string;
  handle: string;
};

export const bookingUrl = "https://calendly.com/abdulwahidhussen750";

export const channels: Channel[] = [
  {
    id: "calendly",
    name: "Book a call",
    action: "Schedule on Calendly",
    alt: "Coffee optional",
    href: bookingUrl,
    handle: "calendly.com/abdulwahidhussen750",
  },
  {
    id: "whatsapp",
    name: "WhatsApp",
    action: "Message me",
    alt: "Samuel approved",
    href: `https://wa.me/${waNumber}?text=${encodeURIComponent(hello)}`,
    handle: site.social.phone,
  },
  {
    id: "telegram",
    name: "Telegram",
    action: "Message me",
    alt: "Also fast",
    href: `https://t.me/+${waNumber}`,
    handle: site.social.phone,
  },
  {
    id: "email",
    name: "Email",
    action: "Write to me",
    alt: "For the paper trail",
    href: `mailto:${site.social.email}?subject=${encodeURIComponent("Project inquiry")}&body=${encodeURIComponent(hello + "\n\n")}`,
    handle: site.social.email,
  },
];

export const connect = [
  { label: "GitHub", href: site.social.github, alt: "Where the code lives" },
  { label: "LinkedIn", href: site.social.linkedin, alt: "Serious me" },
  { label: "Ask my agent", href: "#agent", alt: "It knows everything on this page" },
];

/* ---------- used by the contact agent ---------- */
export const roles = [
  { company: "Amplitude Ventures", title: "Generative AI engineer", dates: "2023 – now", summary: "Core AI engine and RAG pipelines on AWS for a content platform used by marketing specialists; three AI products shipped to production." },
  { company: "AIHLPR", title: "AI automation engineer", dates: "2024 – 2025", summary: "Autonomous agents that removed manual data-handling steps, and real-time model integrations for enterprise clients." },
  { company: "Eskalate", title: "Full-stack developer", dates: "2021 – 2024", summary: "Backend for a high-volume restaurant ERP: 50+ REST endpoints in Go, and backend integration lead for a team of six." },
  { company: "MAPFRE", title: "Full-stack engineer", dates: "", summary: "Insurance software." },
];
